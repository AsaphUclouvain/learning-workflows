/* =====================================================================
   GROW CONFIG: everything on the Grow page.

   You can also edit this in the page (the JSON box at the bottom of Grow):
   that copy is saved in your browser and starts filled with what is shown now.

   Text values can hold **bold** and links: [text](https://...).
   [text](https://... "source") shows the link as a small source badge.

   A SECTION
     heading      the section title
     intro        optional line under the heading
     then one of:
     cards        list of cards:
                    title       the bold title
                    badge       optional small tag after the title
                    badgeStyle  "high" (green), "moderate" (grey dashed)
                                or "low" (red)
                    text        the card text
                    note        grey text (used for your own reminders)
     list         list of bullet points
     notes        true: your own notes box, saved in this browser
                  (placeholder: optional hint text inside the box)

   editor         heading and intro of the JSON box on the page
   ===================================================================== */

const GROW_CONFIG = {
  "sections": [
    {
      "heading": "Techniques with research behind them",
      "intro": "Ratings from a review of 10 learning techniques [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\").",
      "cards": [
        {"title": "Practice testing", "badge": "high utility", "badgeStyle": "high", "text": "Test yourself with recall from memory, not rereading. Recall formats beat recognition formats. [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\")"},
        {"title": "Distributed practice", "badge": "high utility", "badgeStyle": "high", "text": "Spread sessions over days instead of cramming. [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\")"},
        {"title": "Self-explanation", "badge": "moderate utility", "badgeStyle": "moderate", "text": "Explain each step and how it links to what you know. [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\")"},
        {"title": "Elaborative interrogation", "badge": "moderate utility", "badgeStyle": "moderate", "text": "Ask \"why is this true?\" about each fact. [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\")"},
        {"title": "Interleaved practice", "badge": "moderate utility", "badgeStyle": "moderate", "text": "Mix problem types in one session, best once you have basic competence. [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\")"},
        {"title": "Rereading, highlighting, summarizing", "badge": "low utility", "badgeStyle": "low", "text": "Fine as support, weak as your main method. [Dunlosky 2013](https://doi.org/10.1177/1529100612453266 \"source\")"},
        {"title": "If-then plans", "badge": "meta-analysis", "badgeStyle": "high", "text": "\"If it's 7 a.m. Sunday, then I open the OS exercises.\" 94 studies, medium-to-large effect on reaching goals (d = 0.65). [Gollwitzer and Sheeran 2006](https://doi.org/10.1016/S0065-2601(06)38002-1 \"source\")"}
      ]
    },
    {
      "heading": "From authors (opinion, not research)",
      "cards": [
        {"title": "Systems over goals", "badge": "author view", "badgeStyle": "moderate", "text": "\"You do not rise to the level of your goals. You fall to the level of your systems.\" James Clear, [Atomic Habits](https://jamesclear.com/atomic-habits)"},
        {"title": "Deep work", "badge": "author view", "badgeStyle": "moderate", "text": "\"Professional activities performed in a state of distraction-free concentration that push your cognitive capabilities to their limit.\" Cal Newport, [Deep Work](https://calnewport.com/deep-work-rules-for-focused-success-in-a-distracted-world/)"}
      ]
    },
    {
      "heading": "Reminders in your own words",
      "cards": [
        {"title": "A complete system means not fearing failure", "note": "You said it: you know exactly what to do, even if you fail."},
        {"title": "A working implementation is a win", "note": "From your LeetCode flow."},
        {"title": "Keep your own reasoning", "note": "Archive your solution even when better ones exist. It helps later."},
        {"title": "Exploring examples counts as trying", "note": "Opening a solution after that is a legitimate next step."}
      ]
    },
    {
      "heading": "Optional: good places to pause",
      "intro": "Suggestions only. None of the flows require a stop: in good shape you can do it all in one day.",
      "list": [
        "After your brute force works, before optimizing.",
        "After writing your hypotheses, so you can pick them up later.",
        "Before the AI optimization talk, if you want a fresh look at your idea.",
        "Before a long deep dive, when time is short."
      ]
    },
    {
      "heading": "My notes from books",
      "intro": "Add techniques from your self-development books here, with the book and page.",
      "notes": true
    }
  ],
  "editor": {"heading": "Edit this page", "intro": "Change the headings, cards and lists of this page here. Saved in this browser."}
};
