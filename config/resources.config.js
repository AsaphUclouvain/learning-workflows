/* =====================================================================
   RESOURCES CONFIG: everything on the Resources page.

   The page draws its sections in this order. You can also edit this in the
   page (the JSON box at the bottom of Resources): that copy is saved in your
   browser and starts filled with what is shown now.

   A SECTION
     heading      the section title
     intro        optional line under the heading
     layout       "cards" or "table"
     hidden       true: not shown on the page (its cards can still be used
                  by flow steps, for example by the examples popups)

   layout "cards"
     showTitles   false: cards don't show their title (default true)
     fields       which card values to show, in order, and how:
                    key    the card value to show
                    label  bold text before it ("When:"), optional
                    note   grey text after the label, optional
                    muted  true: grey text
                    type   "links": the value is a list of {name, url, note}
     cards        the cards. Add or remove as many as you like:
                    id     optional, unique. Flow steps refer to it in
                           "resources" and "examplesPopup"
                    title  the card title (and its name in flow steps)
                    any other value you name in fields (when, use, links...)
                    popupNote  the line under the examples popup on a step

   layout "table"
     columns      the column headings
     rows         list of rows, each a list of cells. A cell that is a
                  web address is shown as a link with linkText
     linkText     the text of those links

   editor         heading and intro of the JSON box on the page
   ===================================================================== */

const RESOURCES_CONFIG = {
  "sections": [
    {
      "heading": "Which resource, when",
      "intro": "Course material first for coursework. Depth goes up as you go down the list.",
      "layout": "cards",
      "fields": [
        {
          "key": "when",
          "label": "When:"
        },
        {
          "key": "use",
          "muted": true
        },
        {
          "key": "links",
          "type": "links"
        }
      ],
      "cards": [
        {
          "id": "course",
          "title": "Course material",
          "when": "First, always, for coursework: slides, lecture, course exercises.",
          "use": "It defines what the exam expects. Other sources must agree with it.",
          "links": []
        },
        {
          "id": "docs",
          "title": "Official docs and discovery",
          "when": "Remembered session advice: DevDocs.io, focused API lookups and site-specific searches.",
          "use": "Name the operation, input and output. Try DevDocs for indexed documentation or the official reference; use site:pygame.org/docs plus the operation when search is unhelpful. Check the relevant version, arguments and return value, then test one hypothesis.",
          "links": [
            {
              "name": "DevDocs — documentation browser",
              "url": "https://devdocs.io/"
            },
            {
              "name": "Pygame docs",
              "url": "https://www.pygame.org/docs/"
            },
            {
              "name": "Dafny reference",
              "url": "https://dafny.org/latest/DafnyRef/DafnyRef"
            }
          ]
        },
        {
          "id": "shallow",
          "title": "Article, shallow",
          "when": "Rushed, orienting, or a second explanation of one idea.",
          "use": "Short intro or tutorial: one mental model, then back to your own example.",
          "links": []
        },
        {
          "id": "deep",
          "title": "Article, deep dive",
          "when": "Basics already work and you want internals or trade-offs.",
          "use": "Long-form posts, design write-ups, engineering blogs.",
          "links": []
        },
        {
          "id": "video",
          "title": "Video",
          "when": "The idea is a process you need to see move: scheduling timelines, tree rotations.",
          "use": "One video at a time. Pause and predict the next step before it is shown.",
          "links": []
        },
        {
          "id": "book",
          "title": "Book (deep dive only)",
          "when": "After the fundamentals, when you have time. Your preference: not your route to fundamentals under deadline pressure.",
          "use": "Read the one chapter that matches the topic, not cover to cover.",
          "links": [
            {
              "name": "OSTEP (free, by chapter)",
              "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/"
            }
          ]
        },
        {
          "id": "paper",
          "title": "Scientific paper",
          "when": "Research topics, the original idea behind a technique, or checking a claim.",
          "use": "Abstract, figures, conclusion first; full read only if it still matters.",
          "links": [
            {
              "name": "arXiv",
              "url": "https://arxiv.org"
            },
            {
              "name": "Google Scholar",
              "url": "https://scholar.google.com"
            }
          ]
        },
        {
          "id": "code",
          "title": "Real code",
          "when": "Docs lack examples, or you want to see how others really use it.",
          "use": "The library's own examples and tests, then real repos. Read to learn, don't paste.",
          "links": []
        },
        {
          "id": "human",
          "title": "People",
          "when": "Course questions, or after your own attempt and one AI round.",
          "use": "Teacher, classmates (like Simon), your teammate. Bring your written attempt.",
          "links": []
        }
      ]
    },
    {
      "heading": "AI: when, for what, limits",
      "layout": "cards",
      "showTitles": false,
      "fields": [
        {
          "key": "when",
          "label": "When:"
        },
        {
          "key": "use",
          "label": "For:"
        },
        {
          "key": "limits",
          "label": "Limits:"
        },
        {
          "key": "tools",
          "type": "links",
          "label": "Examples",
          "note": "(alphabetical, not ranked):"
        }
      ],
      "cards": [
        {
          "id": "ai",
          "title": "AI assistant",
          "when": "After your own attempt, never before it.",
          "use": "Explain a concept from your slides, quiz you, review your reasoning, give ONE hint, decode an error, push your own idea further.",
          "limits": "No full solution before you try. Check claims against course material. Stop after about 10 minutes per question and go back to your own work. Never keep code you can't explain.",
          "tools": [
            {
              "name": "ChatGPT",
              "url": "https://chatgpt.com",
              "note": "general chat, explanations, review"
            },
            {
              "name": "Claude",
              "url": "https://claude.ai",
              "note": "general chat, explanations, review"
            },
            {
              "name": "Gemini",
              "url": "https://gemini.google.com",
              "note": "general chat, explanations, review"
            },
            {
              "name": "NotebookLM",
              "url": "https://notebooklm.google.com",
              "note": "answers from documents you upload, like your slides"
            }
          ],
          "popupNote": "Alphabetical, not ranked: features change, check them yourself."
        }
      ]
    },
    {
      "heading": "Operating Systems map",
      "layout": "table",
      "columns": [
        "Need",
        "Go to",
        "When or link"
      ],
      "linkText": "open",
      "rows": [
        [
          "Exam scope, definitions",
          "Course slides and lecture",
          "Always first"
        ],
        [
          "Second explanation of one idea",
          "Shallow article or one lecture video",
          "When the slides don't click"
        ],
        [
          "How a call really behaves",
          "man pages, e.g. fork(2), plus a tiny C test",
          "https://man7.org/linux/man-pages/man2/fork.2.html"
        ],
        [
          "Deep dive on a topic",
          "OSTEP chapter",
          "https://pages.cs.wisc.edu/~remzi/OSTEP/"
        ],
        [
          "Kernel internals",
          "MIT 6.1810 and xv6",
          "https://pdos.csail.mit.edu/6.1810/"
        ],
        [
          "Original design ideas",
          "Classic papers on the topic",
          "https://scholar.google.com"
        ],
        [
          "Quiz yourself on slides",
          "AI with your slides as source",
          "After your own attempt"
        ]
      ]
    },
    {
      "heading": "Used only by the examples popups on flow steps",
      "layout": "cards",
      "hidden": true,
      "fields": [
        {
          "key": "when",
          "label": "When:"
        },
        {
          "key": "use",
          "muted": true
        }
      ],
      "cards": [
        {
          "id": "explain",
          "title": "Solution or explanation",
          "when": "Your own examples, redraws and rereading didn't unlock it. That exploration counts as a real attempt.",
          "use": "Progressive reveal: take the first key idea, close the source, try to derive the rest.",
          "tools": [
            {
              "name": "Written solution or editorial",
              "note": "read one paragraph, then close it"
            },
            {
              "name": "Video walkthrough",
              "note": "pause after the key insight"
            },
            {
              "name": "Code example",
              "note": "read to understand, don't copy"
            },
            {
              "name": "AI, targeted",
              "note": "ask about one step you don't get"
            }
          ],
          "popupNote": "Any of these can be the spark."
        }
      ]
    }
  ],
  "editor": {
    "heading": "Edit these lists",
    "intro": "Change tools, links, guidelines, headings and labels here. Saved in this browser."
  }
};
