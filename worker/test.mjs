/* Tests for the sync Worker against a fake GitHub contents API, no network.
   Run: node worker/test.mjs */
import worker from "./learned-sync.js";

const ORIGIN = "https://asaphuclouvain.github.io";
const env = { GITHUB_TOKEN: "t", PASSPHRASE: "correct horse", REPO: "me/site", BRANCH: "main", FILE: "data/learned.json", ALLOWED_ORIGINS: ORIGIN, GITHUB_API: "https://gh.test" };

/* The fake repo: one file, its sha changes on every write. beforePut runs once before a PUT is judged (a save from another device). */
const gh = { text: null, sha: null, n: 0, puts: 0, messages: [], beforePut: null };
const b64 = s => Buffer.from(s, "utf8").toString("base64");
function write(text) { gh.text = text; gh.sha = "sha" + ++gh.n; }
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url), m = init.method || "GET";
  if (init.headers.Authorization !== "Bearer t") return Response.json({ message: "Bad credentials" }, { status: 401 });
  if (u.pathname !== "/repos/me/site/contents/data/learned.json") return Response.json({ message: "Not Found" }, { status: 404 });
  if (m === "GET") return gh.text == null ? Response.json({ message: "Not Found" }, { status: 404 }) : Response.json({ sha: gh.sha, encoding: "base64", content: b64(gh.text).replace(/(.{60})/g, "$1\n") });
  if (m === "PUT") {
    gh.puts++;
    if (gh.beforePut) { const f = gh.beforePut; gh.beforePut = null; f(); }
    const b = JSON.parse(init.body);
    if (b.branch !== "main") return Response.json({ message: "bad branch" }, { status: 422 });
    if (gh.text != null && b.sha !== gh.sha) return Response.json({ message: "is at " + gh.sha + " but expected " + b.sha }, { status: 409 });
    if (gh.text == null && b.sha) return Response.json({ message: "no file" }, { status: 422 });
    write(Buffer.from(b.content, "base64").toString("utf8")); gh.messages.push(b.message);
    return Response.json({ content: { sha: gh.sha } }, { status: 200 });
  }
  return new Response("", { status: 405 });
};

const call = (method, body, origin = ORIGIN, path = "/notes") => worker.fetch(new Request("https://w.test" + path, { method, headers: { ...(origin ? { Origin: origin } : {}), ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
const post = body => call("POST", { passphrase: "correct horse", ...body });
const repoNotes = () => JSON.parse(gh.text).learned;
const note = (id, md, extra = {}) => ({ id, md, created: "2026-12-14T22:00:00.000Z", ...extra });

let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) pass++; else { fail++; console.log("FAIL", name, info ?? ""); } }

// GET with no file yet
let r = await call("GET"); let d = await r.json();
check("GET with no file gives an empty list", r.status === 200 && Array.isArray(d.notes) && d.notes.length === 0, d);
check("GET answers CORS for the site", r.headers.get("Access-Control-Allow-Origin") === ORIGIN);
check("GET is never cached", r.headers.get("Cache-Control") === "no-store");

// CORS preflight
r = await call("OPTIONS");
check("preflight from the site: 204", r.status === 204 && r.headers.get("Access-Control-Allow-Methods").includes("POST"));
r = await call("OPTIONS", null, "https://evil.example");
check("preflight from another site: 403, no CORS header", r.status === 403 && !r.headers.get("Access-Control-Allow-Origin"));
r = await call("POST", { passphrase: "correct horse", op: "check" }, "https://evil.example");
check("POST from another site refused", r.status === 403);

// passphrase
r = await call("POST", { passphrase: "wrong", op: "check" }); d = await r.json();
check("wrong passphrase: 401", r.status === 401 && d.error === "Wrong passphrase.", d);
r = await call("POST", { op: "check" });
check("no passphrase: 401", r.status === 401);
r = await post({ op: "check" }); d = await r.json();
check("right passphrase: check ok", r.status === 200 && d.ok === true);
check("check commits nothing", gh.puts === 0);

// add creates the file
r = await post({ op: "add", note: note("a", "# Café\n**true** in JS — ünïcode ✓", { tag: " JavaScript ", link: "https://developer.mozilla.org/" }) }); d = await r.json();
check("add creates the file", r.status === 200 && gh.text != null && repoNotes().length === 1, d);
check("add keeps UTF-8 text intact", repoNotes()[0].md === "# Café\n**true** in JS — ünïcode ✓");
check("add trims the tag", repoNotes()[0].tag === "JavaScript");
check("add answers with the new list", d.notes.length === 1 && d.notes[0].id === "a");
check("commit message names the note", gh.messages.at(-1) === 'Learned: add "Café"', gh.messages.at(-1));
check("file is {learned: [...]}, pretty", gh.text.startsWith('{\n  "learned": [') && gh.text.endsWith("\n"));

r = await post({ op: "add", note: note("b", "SQL: NULL = NULL is unknown", { tag: "SQL" }) });
check("second add goes first (newest first)", repoNotes()[0].id === "b" && repoNotes().length === 2);

r = await post({ op: "add", note: note("b", "again") });
check("add with a used id: 409", r.status === 409);

// bad notes
for (const [name, n] of [["no md", note("c", "  ")], ["bad link", note("c", "x", { link: "javascript:alert(1)" })], ["bad date", { id: "c", md: "x", created: "never" }], ["too long", note("c", "x".repeat(20001))], ["not an object", "hi"]]) {
  r = await post({ op: "add", note: n });
  check("add refused: " + name, r.status === 400);
}
r = await post({ op: "rename" });
check("unknown op: 400", r.status === 400);

// update
const before = gh.puts;
r = await post({ op: "update", note: { id: "a", md: "edited", tag: "JS", created: "1999-01-01T00:00:00Z" } }); d = await r.json();
const a = repoNotes().find(n => n.id === "a");
check("update changes md and tag", r.status === 200 && a.md === "edited" && a.tag === "JS", d);
check("update keeps the repo's created date", a.created === "2026-12-14T22:00:00.000Z");
check("update sets updated", typeof a.updated === "string" && !isNaN(Date.parse(a.updated)));
check("update without link removes the link", a.link === undefined);
check("update is one commit", gh.puts === before + 1);
r = await post({ op: "update", note: { id: "zz", md: "x" } });
check("update of a missing note: 404", r.status === 404);

// conflict: another device saves between our read and our write
gh.beforePut = () => { const L = repoNotes(); L.unshift(note("other", "from the phone")); write(JSON.stringify({ learned: L })); };
r = await post({ op: "add", note: note("c", "from the laptop") }); d = await r.json();
check("after a conflict the save is retried and lands", r.status === 200, d);
check("after a conflict both notes are kept", ["c", "other", "b", "a"].every(id => repoNotes().some(n => n.id === id)), repoNotes().map(n => n.id));
check("answer holds the merged list", d.notes.length === 4);

// conflict every time: gives up with a clear error
const always = () => { write(gh.text); gh.beforePut = always; };
gh.beforePut = always;
r = await post({ op: "add", note: note("d", "never lands") }); d = await r.json();
gh.beforePut = null;
check("endless conflicts: gives up with 502 and a message", r.status === 502 && /GitHub refused/.test(d.error), d);
check("endless conflicts: note not saved", !repoNotes().some(n => n.id === "d"));

// delete
let puts = gh.puts;
r = await post({ op: "delete", id: "b" });
check("delete removes the note", r.status === 200 && !repoNotes().some(n => n.id === "b"));
check("delete commit message", gh.messages.at(-1).startsWith("Learned: delete"));
puts = gh.puts;
r = await post({ op: "delete", id: "b" });
check("delete of a note already gone: ok, no commit", r.status === 200 && gh.puts === puts);

// import merges by id
r = await post({ op: "import", notes: [note("a", "replaced by import"), note("e", "new from import"), note("f", "another")] }); d = await r.json();
check("import replaces same id and adds new", r.status === 200 && repoNotes().find(n => n.id === "a").md === "replaced by import" && repoNotes().some(n => n.id === "e") && repoNotes().some(n => n.id === "f"), d);
check("import commit message counts notes", gh.messages.at(-1) === "Learned: upload 3 notes");
r = await post({ op: "import", notes: [note("g", "x"), note("g", "y")] });
check("import with a repeated id: 400", r.status === 400);
r = await post({ op: "import", notes: [] });
check("import of nothing: 400", r.status === 400);

// GET reads what was written
r = await call("GET"); d = await r.json();
check("GET returns the file's notes and sha", d.notes.length === repoNotes().length && d.sha === gh.sha);
r = await call("GET", null, null);
check("GET with no Origin still works, without CORS header", r.status === 200 && !r.headers.get("Access-Control-Allow-Origin"));

// misconfiguration and bad input
r = await call("GET", null, ORIGIN, "/other");
check("other paths: 404", r.status === 404);
r = await worker.fetch(new Request("https://w.test/notes", { method: "POST", headers: { Origin: ORIGIN }, body: "{not json" }), env);
check("invalid JSON body: 400", r.status === 400);
r = await worker.fetch(new Request("https://w.test/notes", { method: "POST", headers: { Origin: ORIGIN }, body: JSON.stringify({ passphrase: "correct horse", op: "check" }) }), { ...env, GITHUB_TOKEN: "" });
check("missing secret: 500 with a message", r.status === 500 && /GITHUB_TOKEN/.test((await r.json()).error));
r = await worker.fetch(new Request("https://w.test/notes", { headers: { Origin: ORIGIN } }), { ...env, GITHUB_TOKEN: "expired" }); d = await r.json();
check("bad token: 502 that says the token is wrong", r.status === 502 && /GITHUB_TOKEN/.test(d.error), d);
write("not json");
r = await call("GET"); d = await r.json();
check("broken file in the repo: clear error", r.status === 500 && /isn't valid JSON/.test(d.error), d);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
