# Decisions

## D1. Content lives in config files, not in the code

**What:** every flow, and all the text of the Resources, Grow and home pages, moved out of `index.html` into `config/*.config.js`, one file per page, each with a field guide at the top. The pages are drawn from these files.

**Why:** your routines change often, unlike a system design. Changing a flow or a card should mean editing data, not code.

**Rejected:**
- *Hard-coded flows with a separate edit layer:* two sources of truth that drift.
- *`.json` files loaded with `fetch`:* fetch is blocked when `index.html` is opened straight from disk, and JSON can't hold the field guide as comments. A `.js` file that assigns one object works both ways.
- *A database or backend:* not needed for one person's site, and it adds hosting cost.

## D2. Readable field names in the config, compact shape inside the code

**What:** the config uses names like `title`, `column: "left"`, `kind: "yes"`, `why`. `js/model.js` checks each flow and converts it to the compact shape the diagram code already used (`t`, `c: 0`, `ok`), plus the arrow explanations kept beside each connection instead of in separate lookup tables.

**Why:** the config is what you read and edit; the drawing code stayed unchanged, so the diagrams render exactly as before (checked on all 9 flows, 137 steps and 177 connections).

**Rejected:** rewriting the drawing code to read the long names directly: a large change with no benefit to you and a real risk of layout regressions.

## D3. Every flow is checked before it is drawn or saved

**What:** a flow with a missing step, an arrow to a step that doesn't exist, two steps in one cell or a wrong type is refused with a sentence that names the flow, the step and the problem. The editor and import won't save it; a broken config file shows the problems on Home and leaves out only the broken flows.

**Why:** with hand-edited data, a typo should give a clear message, not a blank diagram.

**Rejected:** silently skipping bad steps: the flow would look complete while missing parts.

## D4. In-page editing: plain input fields for flows, a JSON box for the rest

**What:** the Edit tab is a simple form (a card per step and per connection, Save / Discard / Reset / Download config file). Resources, Grow and the site texts each get a JSON box at the bottom of their page, filled with what the page shows now. Edits are saved in localStorage; the config files stay the defaults.

**Why:** you asked for lightweight editing, not a visual editor. Flows have a fixed shape that suits fields; the page texts are freer in shape, and as a developer you're fine editing them as JSON.

**Rejected:**
- *Drag-and-drop diagram editor:* much more code for something you said you don't need.
- *Saving straight to the repo from the page:* it would need a GitHub token in the browser. Download config file and a commit is safer.

## D5. Edits apply as a draft, saved on Save

**What:** form changes go into a draft and the site keeps the last saved version until you press Save. Renaming a step id updates the connections that use it; removing a step removes its connections.

**Why:** half-typed changes (an id while you type it) would otherwise break the flow you're looking at.

**Rejected:** saving on every keystroke.

## D6. Flow JSON import and export on Home

**What:** Import accepts one flow, a list, or `{"flows": [...]}` in the config shape, checks it, asks before replacing a flow with the same id, and opens the imported flow. Export saves all flows; the Edit tab can export one.

**Why:** the same shape everywhere (config, editor, import) means one set of checks and one thing to learn.

## D7. Resources cards are listed, not fixed keys

**What:** the Resources page is a list of sections; each card section names its fields and labels and holds any number of cards. Cards with an `id` can be used by flow steps (resource lists and the examples popups). Edits saved in the old `{id: {...}}` format are carried over.

**Why:** you asked to add and remove cards and change headings and labels without code.

**Rejected:** keeping the nine fixed keys with a separate list for new ones.

## D8. One file per part, pages register themselves

**What:** the 1,000-line `index.html` was split into `css/site.css`, `js/*.js` and `js/views/<page>.js`. Each page calls `registerView(name, render)`; the router only knows the registry.

**Why:** adding a page means adding one file and one section, without touching the router.

**Rejected:** ES modules. They don't load when `index.html` is opened from disk, and the site has no build step.

## D9. No thick one-sided borders

**What:** removed every thick decorative border (left, top or bottom) on the banner, flow cards, step panel, next-step and connection blocks, warnings, examples and the step list; the active flow tab uses a light tint instead of a thick underline. Kinds of connection keep their colour through a thin full border, dashed for "fails" and dotted for "loop".

**Why:** you asked for them gone.

## D10. One flow as JSON on the Edit tab, behind a Fields / JSON switch

**What:** a **Fields / JSON** switch beside the flow picker shows the current flow either as the form or as one JSON box. **Apply** (or Ctrl + Enter) checks the box with the same checks as the rest of the site (plus "id already used by another flow") and puts the flow in the same draft the form edits. **Save**, **Download config file**, changing flow, adding a flow and switching back to Fields apply the box first, and stop with the problems listed when it doesn't pass, so typed JSON is never lost or saved half-checked. Changing the flow's id here also updates other flows' `opensFlow` links, as the form does. The all-flows JSON box at the bottom stays.

**Why:** you asked to edit a flow as JSON as well as with fields. One draft for both means the form, the JSON box, the bottom box and browser storage can't disagree.

**Rejected:** the JSON box beside the form in two columns (too narrow for both on a laptop, and impossible on a phone); applying on every keystroke (half-typed JSON is always invalid, so the box would shout while you type); a separate Save for the JSON box (two ways to save the same draft).


## D11. A Learned tab for quick notes, kept as raw markdown

**What:** a sixth tab, **Learned**, between Grow and Edit. At the top, one capture box: a markdown text area (with a Write / Preview switch), a tag field that suggests the tags you already use, and an optional source link. Save or Ctrl + Enter adds the note and keeps the tag for the next one. Below, the notes, newest first, drawn as HTML, with tag chips (`#learned/<tag>`), a search over the note's words, and Edit / Delete on each. Notes live in `ED.learned` as `{id, md, tag?, link?, created, updated?}`, so Export / Import edits in the footer carry them; the page also has its own **Export / Import notes JSON** (`{"learned": [...]}`, merged by id, checked first like flows). The page heading and intro are `learned` in `config/site.config.js`.

**Why:** you wanted to write down a JavaScript or SQL insight in seconds, with titles and formatting, and to keep it. Raw markdown is what you type and what you'd want back in an export; HTML is only how it looks. The capture box is built once, so a half-typed note survives switching tag filters.

**Rejected:**
- *Storing the rendered HTML:* the note couldn't be edited as you wrote it, and the HTML would freeze today's rendering.
- *Notes in a config file like the flows:* these are written daily, on the spot; a commit per note is too slow. Export gives a file when you want one.
- *Loading marked from a CDN:* the page must work opened from disk and offline, so marked and DOMPurify are local copies in `js/vendor/`.
- *marked without a sanitizer:* an imported notes file could carry a script or an `onerror` handler. DOMPurify removes them (checked: an `<img onerror>`, a `<script>` and a `javascript:` link all stripped).
- *Searching the raw markdown:* "true in JS" wouldn't find `**true** in JS`. The search reads the note's words without the markdown symbols.

## D12. One problem-list helper

**What:** `problemList` moved from `js/views/edit.js` to `js/state.js`; the JSON boxes and the Learned import use it too, instead of their own copy of the same list markup. The JSON boxes now show up to 15 problems instead of 12, with the same "Fix these first" heading as the Edit tab.

**Why:** three copies of one message would drift.

## D13. Learned notes synced through the repo, committed by a Cloudflare Worker

**What:** shared Learned notes live in `data/learned.json` (`{"learned": [...]}`) on `main`. A Cloudflare Worker (`worker/learned-sync.js`) holds a fine-grained GitHub token (this repo only, Contents read and write) as a secret and commits each change: add, edit, delete, or upload a batch (merged by id). Saving needs a passphrase, checked against another Worker secret; only `ALLOWED_ORIGINS` may call it. Each change is applied to the latest file and committed with its sha; if another device saved in between, the Worker reads again and redoes the change (up to 4 tries). The page reads notes from the Worker (`GET /notes`, straight from GitHub), falls back to the `data/learned.json` Pages serves, then to the last list kept in this browser, and says which one it shows. Notes in `ED.learned` are now the ones kept only in this browser (older notes, imports, a save that failed and you chose to keep); they're marked and have an **Upload to the repo** button. The box is also kept as a draft in localStorage. The Worker address is `learned.workerUrl` in the site config or per browser in Sync settings; the passphrase is per browser (remembered only if you tick it) under its own key, never in Export edits.

**Why:** you wanted notes typed on the phone to show on the laptop. Building the page from JSON in the repo keeps the site static on GitHub Pages and the notes versioned in git, with no database or account system. A browser can't keep a token secret, so something in between has to; a Worker is one file, and free for this use. Reading through the Worker avoids waiting for Pages to rebuild after each save.

**Rejected:**
- *A token typed into the page and kept in localStorage:* any script on the page, or anyone with the device, gets write access to the repo, and it would have to be typed on each device anyway.
- *A GitHub Action triggered by a form:* triggering it (repository_dispatch) needs a token too, so it moves the problem without solving it; it's also slower.
- *A hosted database with logins (Supabase, Firebase):* an account system and a second source of truth for a one-person notes page; the notes wouldn't be in the repo.
- *The page sending the whole notes file on each save:* two devices would overwrite each other. The Worker gets one change at a time and applies it to the latest file.
- *Waiting for GitHub Pages after each save:* a few minutes per note. The Worker's answer already holds the new list.
- *Sharing one checking function between the page and the Worker:* the page is classic scripts with no build step and the Worker is a module; the Worker's checks (`noteProblems`) repeat the page's `learnedProblems` rules, plus size limits, and the Worker can't trust the page anyway.
- *Making the Worker private for reading too:* the repo is public, so the notes are readable on GitHub anyway; a read passphrase would only add a step.
