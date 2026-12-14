/* =====================================================================
   SITE CONFIG: the header, the home page texts, the flow banners and the
   sources at the bottom.

   You can also edit this in the page (the JSON box at the bottom of Home):
   that copy is saved in your browser and starts filled with what is shown now.

   Text values can hold **bold** and links: [text](https://...).

     pageTitle      the browser tab title
     title, kicker, updated, lede   the header
     home.stuck     the big "I'm stuck" link (it opens the first step of
                    home.stuckFlow)
     home.flowsHeading               heading above the flow cards
     home.notesHeading, home.notes   heading and bullet points under them
     flowBanner.confirmed / .draft   the line above a confirmed / draft flow
     footer         the line before the export / import buttons
     sources        heading and bullet points at the bottom
     learned        heading and intro of the Learned page, and workerUrl:
                    the address of the sync Worker (worker/README.md), used
                    on every device that hasn't set its own in Sync settings.
                    The notes themselves are in data/learned.json.
     editor         heading and intro of the JSON box on Home
   ===================================================================== */

const SITE_CONFIG = {
  "pageTitle": "How I work",
  "title": "How I work: learning and problem-solving flows",
  "kicker": "Personal workflows, v1 to grow with you",
  "updated": "Saved Nov 28, 2026, 9:40am",
  "lede": "When you're stuck, open the matching flow: every failure has a next step, and nothing here is a dead end.",
  "home": {
    "stuck": "I'm stuck → find my next step",
    "stuckFlow": "stuck",
    "flowsHeading": "Flows",
    "notesHeading": "Still to discuss with you",
    "notes": [
      "Flows marked **draft** are my suggestions. Tell me what you do now and I'll change them to fit your way, not replace it.",
      "Every timer is a suggested default. Change it in the step's panel; your changes stay saved in this browser."
    ]
  },
  "flowBanner": {
    "confirmed": "**Your confirmed flow.** Steps you described are marked \"your step\"; anything I added is marked \"suggestion\" with a dashed border.",
    "draft": "**Draft for us to discuss.** These are my suggestions, not your agreed workflow. Tell me what you do now and I'll adapt it. Timers are editable defaults."
  },
  "footer": "Your edits (timers, notes, resource lists, pages, flows) are saved in this browser only. Synced Learned notes are in the repo.",
  "sources": {
    "heading": "Sources and where to verify",
    "items": [
      "[Dunlosky et al. 2013, Improving Students' Learning With Effective Learning Techniques](https://doi.org/10.1177/1529100612453266), Psychological Science in the Public Interest",
      "[Gollwitzer and Sheeran 2006, implementation intentions meta-analysis](https://doi.org/10.1016/S0065-2601(06)38002-1)",
      "[James Clear, Atomic Habits](https://jamesclear.com/atomic-habits); [Cal Newport, Deep Work](https://calnewport.com/deep-work-rules-for-focused-success-in-a-distracted-world/)",
      "[OSTEP](https://pages.cs.wisc.edu/~remzi/OSTEP/), [Linux man pages](https://man7.org/linux/man-pages/), [MIT 6.1810 and xv6](https://pdos.csail.mit.edu/6.1810/), [Dafny reference](https://dafny.org/latest/DafnyRef/DafnyRef)",
      "Documentation discovery: [DevDocs](https://devdocs.io/) and [Pygame API reference](https://www.pygame.org/docs/).",
      "Git lessons: [git fetch](https://git-scm.com/docs/git-fetch), [git merge](https://git-scm.com/docs/git-merge), and [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). The extra types test and refactor are team conventions, not mandatory types in that specification.",
      "Daily quote: [Quotable API (community mirror)](https://api.quotable.kurokeita.dev/api/quotes/random)"
    ]
  },
  "learned": {"heading": "Learned", "intro": "Things you picked up on the spot: a JavaScript quirk, a SQL trick, an idea worth keeping. Write in markdown, add a tag and the link you learned it from.", "workerUrl": ""},
  "editor": {"heading": "Edit the site texts", "intro": "Change the header, these home page texts, the flow banners and the sources here. Saved in this browser."}
};
