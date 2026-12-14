/* ============ Learned sync: a Cloudflare Worker ============
   The Learned page can't commit to GitHub by itself: a public page can't keep
   a token secret. This Worker keeps it. It reads and writes one JSON file in
   the repo, {"learned": [note, ...]}, through the GitHub contents API.

     GET  /notes   ->  {notes, sha}                   anyone (the repo is public)
     POST /notes   {passphrase, op, ...} -> {notes, sha}
          op "check"                      only checks the passphrase
          op "add"     note               a new note (its id must be new)
          op "update"  note               same id: new md, tag, link
          op "delete"  id                 already gone counts as done
          op "import"  notes              merged by id (new added, same id replaced)

   Every change is applied to the latest file, then committed with that
   file's sha. If another save landed in between, GitHub refuses the sha and
   the change is applied again to the newer file (up to 4 tries), so two
   devices never overwrite each other's notes.

   Settings (wrangler.toml [vars], or Settings > Variables in the dashboard):
     REPO             owner/name                 AsaphUclouvain/learning-workflows
     BRANCH           branch to commit to        main
     FILE             path of the notes file     data/learned.json
     ALLOWED_ORIGINS  pages allowed to call it, comma separated
     GITHUB_API       only for local tests       https://api.github.com
   Secrets (wrangler secret put, or "Secret" type in the dashboard):
     GITHUB_TOKEN     fine-grained token: this repo only, Contents read and write
     PASSPHRASE       what you type in the Learned page to save
   One file with no imports, so it can be pasted in the dashboard editor. */

const LIMITS = { md: 20000, tag: 60, link: 2000, notes: 5000 };
const TRIES = 4;

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: cors ? 204 : 403, headers: cors || {} });
    const url = new URL(request.url);
    if (url.pathname !== "/notes") return reply({ error: "Not found." }, 404, cors);
    try {
      if (request.method === "GET") {
        const f = await readFile(env);
        return reply({ notes: f.notes, sha: f.sha }, 200, cors);
      }
      if (request.method !== "POST") return reply({ error: "Use GET or POST." }, 405, cors);
      if (!cors) return reply({ error: "This page isn't allowed to save notes." }, 403, null);
      let body;
      try { body = await request.json(); } catch (e) { return reply({ error: "The request isn't valid JSON." }, 400, cors); }
      if (!isObj(body)) return reply({ error: "The request must be an object." }, 400, cors);
      if (!env.PASSPHRASE || !env.GITHUB_TOKEN) return reply({ error: "The Worker is missing its PASSPHRASE or GITHUB_TOKEN secret." }, 500, cors);
      if (!(await samePass(body.passphrase, env.PASSPHRASE))) {
        await new Promise(r => setTimeout(r, 800)); // slows guessing a little
        return reply({ error: "Wrong passphrase." }, 401, cors);
      }
      if (body.op === "check") return reply({ ok: true }, 200, cors);
      const change = toChange(body);
      if (change.error) return reply({ error: change.error }, 400, cors);
      return reply(await commitChange(env, change), 200, cors);
    } catch (e) {
      return reply({ error: e.message || "Something went wrong." }, e.status || 502, cors);
    }
  }
};

/* ---- the request: which change, checked ---- */
function toChange(b) {
  const now = new Date().toISOString();
  if (b.op === "add") {
    const P = noteProblems(b.note, "The note");
    return P.length ? { error: P.join(" ") } : { op: "add", note: cleanNote(b.note), now };
  }
  if (b.op === "update") {
    const P = noteProblems(b.note, "The note", true);
    return P.length ? { error: P.join(" ") } : { op: "update", note: cleanNote(b.note), now };
  }
  if (b.op === "delete") return isStr(b.id) && b.id ? { op: "delete", id: b.id, now } : { error: "Say which note to delete (id)." };
  if (b.op === "import") {
    if (!Array.isArray(b.notes) || !b.notes.length) return { error: "notes must be a list with at least one note." };
    const P = [], seen = new Set();
    b.notes.forEach((n, i) => {
      P.push(...noteProblems(n, `Note ${i + 1}`));
      if (isObj(n) && isStr(n.id)) { if (seen.has(n.id)) P.push(`Note ${i + 1}: the id "${n.id}" is used twice.`); seen.add(n.id); }
    });
    return P.length ? { error: P.slice(0, 10).join(" ") } : { op: "import", notes: b.notes.map(cleanNote), now };
  }
  return { error: "op must be check, add, update, delete or import." };
}

/* The same rules as learnedProblems in the page, plus size limits. For update, created may be left out. */
function noteProblems(n, w, forUpdate) {
  if (!isObj(n)) return [`${w} must be an object.`];
  const P = [];
  if (!isStr(n.id) || !n.id || n.id.length > 80) P.push(`${w} needs an id (up to 80 characters).`);
  if (!isStr(n.md) || !n.md.trim()) P.push(`${w} needs its text in md.`);
  else if (n.md.length > LIMITS.md) P.push(`${w} is longer than ${LIMITS.md} characters.`);
  if (n.tag != null && !(isStr(n.tag) && n.tag.length <= LIMITS.tag)) P.push(`${w}: tag must be text, up to ${LIMITS.tag} characters.`);
  if (n.link != null && n.link !== "" && !(isStr(n.link) && n.link.length <= LIMITS.link && /^https?:\/\/\S+$/i.test(n.link))) P.push(`${w}: link must start with http:// or https://.`);
  if (!(forUpdate && n.created == null) && !isDate(n.created)) P.push(`${w}: created must be a date.`);
  if (n.updated != null && !isDate(n.updated)) P.push(`${w}: updated must be a date.`);
  return P;
}
/* Only the known fields, empty ones left out */
function cleanNote(n) {
  const o = { id: n.id, md: n.md };
  if (isStr(n.tag) && n.tag.trim()) o.tag = n.tag.trim();
  if (isStr(n.link) && n.link.trim()) o.link = n.link.trim();
  if (n.created != null) o.created = n.created;
  if (n.updated != null) o.updated = n.updated;
  return o;
}

/* The change applied to a list of notes. Returns the new list and a commit message, or throws. */
function applyChange(notes, c) {
  const L = notes.slice(), at = id => L.findIndex(n => n.id === id);
  if (c.op === "add") {
    if (at(c.note.id) >= 0) throw httpError(409, "A note with this id is already saved. Reload the notes.");
    L.unshift(c.note);
    return { notes: L, message: `Learned: add "${title(c.note.md)}"` };
  }
  if (c.op === "update") {
    const i = at(c.note.id);
    if (i < 0) throw httpError(404, "This note isn't in the repo any more (deleted on another device?).");
    const n = { id: L[i].id, md: c.note.md, created: L[i].created, updated: c.now };
    if (c.note.tag) n.tag = c.note.tag;
    if (c.note.link) n.link = c.note.link;
    L[i] = n;
    return { notes: L, message: `Learned: edit "${title(n.md)}"` };
  }
  if (c.op === "delete") {
    const i = at(c.id);
    if (i < 0) return { notes: L, message: null }; // already gone: nothing to commit
    const [gone] = L.splice(i, 1);
    return { notes: L, message: `Learned: delete "${title(gone.md)}"` };
  }
  if (c.op === "import") {
    for (const n of c.notes) { const i = at(n.id); if (i >= 0) L[i] = n; else L.push(n); }
    if (L.length > LIMITS.notes) throw httpError(413, `That would be more than ${LIMITS.notes} notes.`);
    return { notes: L, message: `Learned: upload ${c.notes.length} note${c.notes.length === 1 ? "" : "s"}` };
  }
  throw httpError(400, "Unknown change.");
}
const title = md => (md.split("\n").find(l => l.trim()) || "").replace(/^[#>*\-\s]+/, "").slice(0, 60);

/* Read the latest file, apply the change, commit with its sha; on a sha conflict, read again and redo. */
async function commitChange(env, change) {
  for (let t = 1; ; t++) {
    const f = await readFile(env);
    const r = applyChange(f.notes, change);
    if (!r.message) return { notes: f.notes, sha: f.sha };
    const res = await gh(env, contentsPath(env), {
      method: "PUT",
      body: JSON.stringify({ message: r.message, content: toBase64(JSON.stringify({ learned: r.notes }, null, 2) + "\n"), branch: env.BRANCH || "main", ...(f.sha ? { sha: f.sha } : {}) })
    });
    if (res.ok) { const d = await res.json(); return { notes: r.notes, sha: d.content && d.content.sha }; }
    // 409: the sha is no longer the file's; 422 without sha: the file was created meanwhile
    if ((res.status === 409 || res.status === 422) && t < TRIES) continue;
    throw await ghError(res, "save the notes");
  }
}

async function readFile(env) {
  const res = await gh(env, contentsPath(env) + "?ref=" + encodeURIComponent(env.BRANCH || "main"));
  if (res.status === 404) return { notes: [], sha: null }; // no file yet: the first save creates it
  if (!res.ok) throw await ghError(res, "read the notes");
  const d = await res.json();
  let text;
  if (d.content && d.encoding === "base64") text = fromBase64(d.content);
  else { // over 1 MB the contents API leaves content out; the blob API still has it
    const b = await gh(env, `/repos/${repo(env)}/git/blobs/${d.sha}`);
    if (!b.ok) throw await ghError(b, "read the notes");
    text = fromBase64((await b.json()).content);
  }
  let data;
  try { data = JSON.parse(text); } catch (e) { throw httpError(500, `${env.FILE || "data/learned.json"} in the repo isn't valid JSON. Fix it on GitHub first.`); }
  const notes = Array.isArray(data) ? data : data && data.learned;
  if (!Array.isArray(notes)) throw httpError(500, `${env.FILE || "data/learned.json"} must hold {"learned": [...]}.`);
  return { notes, sha: d.sha };
}

/* ---- GitHub ---- */
const repo = env => env.REPO || "AsaphUclouvain/learning-workflows";
const contentsPath = env => `/repos/${repo(env)}/contents/${(env.FILE || "data/learned.json").split("/").map(encodeURIComponent).join("/")}`;
function gh(env, path, init = {}) {
  return fetch((env.GITHUB_API || "https://api.github.com") + path, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "learning-workflows-learned-sync",
      ...(init.body ? { "Content-Type": "application/json" } : {})
    }
  });
}
async function ghError(res, doing) {
  let detail = "";
  try { detail = (await res.json()).message || ""; } catch (e) {}
  const hint = res.status === 401 ? " The GITHUB_TOKEN secret is wrong or expired."
    : res.status === 403 || res.status === 404 ? " Check that GITHUB_TOKEN can read and write Contents on " + "the repo." : "";
  return httpError(502, `GitHub refused to ${doing} (${res.status}${detail ? ": " + detail : ""}).${hint}`);
}

/* ---- small helpers ---- */
function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "https://asaphuclouvain.github.io").split(",").map(s => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}
function reply(data, status, cors) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...(cors || { Vary: "Origin" }) } });
}
function httpError(status, message) { const e = new Error(message); e.status = status; return e; }
/* Compares SHA-256 digests in constant time, so the answer time doesn't leak how much of the passphrase was right */
async function samePass(given, real) {
  if (!isStr(given) || !given) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([given, real].map(s => crypto.subtle.digest("SHA-256", enc.encode(s))));
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromBase64(b64) {
  const s = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
function isStr(x) { return typeof x === "string"; }
function isDate(x) { return isStr(x) && !isNaN(Date.parse(x)); }

export { applyChange, toChange, noteProblems }; // for worker/test.mjs
