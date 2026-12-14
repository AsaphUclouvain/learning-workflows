# Learned sync Worker

The Learned page saves notes to `data/learned.json` in this repo, so every device sees the same notes. A page on GitHub Pages can't commit by itself: anyone can read its code, so it can't hold a GitHub token. This Cloudflare Worker holds the token and makes the commits. The page sends it a note and your passphrase; the Worker checks the passphrase, then commits.

```
Learned page ──(note + passphrase)──> Worker ──(GitHub token)──> data/learned.json on main
     <──────────── the new list of notes ─────┘
```

- `GET /notes`: the notes in the repo, read straight from GitHub (no Pages delay). No passphrase needed: the repo is public anyway.
- `POST /notes` with `{passphrase, op, ...}`: `check`, `add` (`note`), `update` (`note`), `delete` (`id`), `import` (`notes`, merged by id). Each change is one commit, applied to the latest file. If another device saved in between, GitHub refuses the old version and the Worker applies the change again to the new one (up to 4 tries), so no note is lost.
- Only the pages in `ALLOWED_ORIGINS` can save. A wrong passphrase waits almost a second before answering, to slow guessing.

It costs nothing on Cloudflare's free plan (Workers Free: 100,000 requests a day).

## Set it up (about 10 minutes, once)

### 1. A GitHub token that can only write this repo

GitHub > Settings > Developer settings > Personal access tokens > **Fine-grained tokens** > Generate new token.

- Repository access: **Only select repositories** > `learning-workflows`
- Permissions > Repository permissions > **Contents: Read and write** (Metadata: Read-only is added by itself)
- Pick an expiry. When it expires, saving says so; make a new token and repeat step 3's `GITHUB_TOKEN` line.

Copy the token (`github_pat_...`). Don't put it anywhere in the repo.

### 2. Choose a passphrase

A few words nobody would guess. It's what you type in the Learned page to save.

### 3. Deploy the Worker

With Node installed, from this `worker/` folder:

```sh
npx wrangler login                       # opens Cloudflare in the browser (free account)
npx wrangler deploy                      # prints the address: https://learned-sync.<you>.workers.dev
npx wrangler secret put GITHUB_TOKEN     # paste the token
npx wrangler secret put PASSPHRASE       # type the passphrase
```

No terminal? In the Cloudflare dashboard: Workers & Pages > Create > Worker > "Hello World" > Deploy, then **Edit code**, replace everything with `learned-sync.js` and Deploy. Under Settings > Variables and Secrets add `GITHUB_TOKEN` and `PASSPHRASE` as **Secret**, and `ALLOWED_ORIGINS` = `https://asaphuclouvain.github.io` as Text (`REPO`, `BRANCH` and `FILE` default to this repo, `main` and `data/learned.json`).

Check it: open `https://learned-sync.<you>.workers.dev/notes` in the browser. You should see `{"notes":[...],"sha":...}`.

### 4. Connect the page

Either, on each device: Learned tab > **Sync settings** > the Worker address and the passphrase > **Save and check**. It should say "Connected: the passphrase works."

Or once for every device: put the address in `learned.workerUrl` in `config/site.config.js` and push. Then each device only needs the passphrase. (The address isn't secret; the passphrase is what protects saving.)

### 5. Move notes you already have

Notes written before sync are still only in that browser. The Learned page shows "N notes are only in this browser" with **Upload to the repo**. Do it once on each browser that has notes.

## Good to know

- **The notes are public:** the repo is public, so anyone can read `data/learned.json`. Don't write secrets in notes.
- **Each save is a commit** on `main` (`Learned: add "<first line>"`), so the history keeps every version, and a deleted note can be found again there.
- **GitHub Pages rebuilds** after each save. The page doesn't wait for it: it reads notes from the Worker. Only when the Worker can't be reached does it fall back to the copy Pages serves, which can be a few minutes behind.
- **If the Worker can't be reached** when you save, the note stays in the box (and as a draft in the browser). "Keep it in this browser for now" puts it in the list as "only in this browser"; upload it later.
- **Changing the passphrase:** `npx wrangler secret put PASSPHRASE` again, then type the new one in Sync settings on each device.
- **Remember the passphrase** saves it in that browser's local storage (never in Export edits). Untick it on a shared computer; then the page asks once per visit.

## Test it locally

`node test.mjs` runs 49 checks of the Worker against a fake GitHub (no network, no account): CORS, passphrase, add, edit, delete, import, a save landing between another device's read and write, bad tokens and a broken file.

To run the real Worker locally, put the secrets in `worker/.dev.vars` (ignored by git):

```
GITHUB_TOKEN=github_pat_...
PASSPHRASE=your passphrase
```

then `npx wrangler dev` (it listens on `http://localhost:8787`), serve the site with `python3 -m http.server 8000`, and set the Worker address in Sync settings to `http://localhost:8787`. This writes to the real repo.
