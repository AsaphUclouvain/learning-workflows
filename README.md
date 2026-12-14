# How I work: learning and problem-solving flows

A personal site that maps how I approach programming problems, new technologies, technical reading, research, drawing and self-improvement, as branching diagrams with explanations for each step and connection.

Live: https://asaphuclouvain.github.io/learning-workflows/

## Where the content lives

Nothing on the pages is hard-coded. Every page is drawn from a config file, and each file starts with a guide to its fields:

| File | What it holds |
| --- | --- |
| `config/flows.config.js` | Every flow: its steps (boxes) and connections (arrows) |
| `config/resources.config.js` | The Resources page: sections, headings, field labels, cards, the table |
| `config/grow.config.js` | The Grow page: sections, cards, lists, the notes box |
| `config/site.config.js` | Header, home page texts, flow banners, footer, sources |

## Editing in the page

- **Flows:** the Edit tab has plain input fields to change a flow, add or remove steps and connections, or build a new flow from scratch. A **Fields / JSON** switch next to the flow picker lets you edit the current flow as JSON instead; it goes through the same checks and the same Save. Below the form, all flows are also editable as JSON.
- **Resources, Grow, site texts:** each has a JSON box at the bottom of its page (site texts are on Home), filled with what the page shows now.
- **Learned:** the Learned tab is a quick-capture box for things you learn on the spot. Type markdown, add a tag (language or topic) and an optional source link, then Save (or Ctrl + Enter). Notes are kept as raw markdown and drawn as HTML; filter them by tag or search them. With sync set up, notes are saved to `data/learned.json` in this repo through a small Cloudflare Worker that holds the GitHub token, so every device sees the same notes; see [worker/README.md](worker/README.md) to set it up. Without it, notes stay in that browser. **Export / Import notes JSON** on that page moves just the notes (`{"learned": [...]}`).
- **Import / export flow JSON:** on Home. A flow JSON file holds one flow, a list of flows, or `{"flows": [...]}`, in the same shape as `config/flows.config.js`. Try `examples/flow.example.json`.

Edits are saved in the browser's localStorage, so they stay on that browser only. To make them the site's defaults, use **Download config file** on the Edit tab (or copy a page's JSON) and replace the matching file in `config/`. **Export edits / Import edits** in the footer move all edits between browsers.

## Code layout

No build step: classic scripts loaded in order by `index.html`, sharing one scope.

- `css/site.css`: all styles
- `js/state.js`: saved edits (localStorage) and small helpers
- `js/model.js`: checks flows and turns the config shape into the shape the diagram code draws
- `js/content.js`: Resources, Grow and site content, with their checks
- `js/jsoneditor.js`: the reusable JSON box
- `js/router.js`: `#view/args` routing; pages register with `registerView(name, render)`
- `js/diagram.js`, `js/panel.js`, `js/story.js`, `js/tooltip.js`, `js/timer.js`: the flow page parts
- `js/flowio.js`: flow JSON import / export, config file download
- `js/markdown.js`: markdown to safe HTML (`mdHTML`)
- `js/learnedsync.js`: where Learned notes come from and how changes reach the sync Worker
- `data/learned.json`: the synced Learned notes (written by the Worker, one commit per change)
- `worker/`: the Cloudflare Worker that commits Learned notes, its tests (`node worker/test.mjs`) and setup steps
- `js/vendor/`: local copies of [marked](https://github.com/markedjs/marked) 18.4.1 (MIT) and [DOMPurify](https://github.com/cure53/DOMPurify) 3.5.1 (Apache 2.0 / MPL 2.0), unchanged
- `js/views/*.js`: one file per page (home, flow, resources, grow, learned, edit)
- `js/main.js`: start-up

To add a page: add `<section class="wf-view wf-sec" id="v-<name>" hidden>` and a nav link with `data-v="<name>"` to `index.html`, write `js/views/<name>.js` that calls `registerView("<name>", render)`, and load it before `js/main.js`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```
