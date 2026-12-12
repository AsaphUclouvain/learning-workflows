/* =====================================================================
   FLOWS CONFIG: the default flows of the site, one entry per flow.

   This file is the source of truth. The page draws every flow from it.
   You can also edit flows in the page (the Edit tab): those edits are
   saved in your browser, and "Download config file" there gives you a
   new version of this file to commit.

   ---------------------------------------------------------------------
   A FLOW
     id           short unique name, used in the address: #flow/<id>
     name         title shown on the tab and the home card
     status       "confirmed" (your agreed flow) or "draft" (suggestion)
     summary      one line shown on the home card
     steps        the boxes, see below
     connections  the arrows between boxes, see below

   A STEP (a box)
     id           short name, unique inside the flow; connections use it
     title        text in the box
     type         start | step | decision | resource | deep-dive |
                  solution | ai | go-to-flow | end
                  (decision boxes are drawn as hexagons, start and end
                  as dark pills)
     category     colour and icon: start | understand | think | decide |
                  plan | code | check | lookup | ai | link
     column       left | middle | right
     row          0, 1, 2 ... from the top. Steps are numbered by row,
                  then column. Two steps can't share a column and row.
     -- optional --
     mine         true: a step you described ("your step" tag)
     suggestion   true: a step I suggested (dashed border)
     minutes      suggested timer length
     why          the main explanation in the step panel
     how          list of how-to points
     whatItTellsYou  list: what this step can tell you about your reasoning
     example      one worked example
     watchOut     a warning box
     ownershipNote   an "Ownership, not authorship" warning box
     resources    list of resource ids from the Resources tab
                  (course, docs, shallow, deep, video, book, paper, code,
                  human, ai, explain)
     examplesPopup   "ai" or "explain": the (i) popup with tool examples
     opensFlow    id of another flow, shown as an "Open ... flow" button

   A CONNECTION (an arrow)
     from, to     step ids
     kind         then (grey) | yes (green, works / yes) |
                  no (red dashed, fails / no) | loop (grey dotted, loop back)
     -- optional --
     label        short text on the arrow ("yes", "not yet")
     why          why this leads on, shown when you tap the arrow
     whatItTellsYou  what taking this outcome can tell you

   The order of steps and connections is kept as written. The order of
   connections decides how loop-back arrows share the side lanes.
   ===================================================================== */

const FLOWS_CONFIG = [
{
  id: "leet",
  name: "LeetCode problem",
  status: "confirmed",
  summary: "Your sequence: read, hypothesize, examples, pattern or simulate, push your own idea.",
  steps: [
    {
      id: "l0",
      title: "New LeetCode problem",
      type: "start",
      category: "start",
      column: "middle",
      row: 0,
      mine: true,
      why: "Your confirmed flow. It is continuous: you can do it all in one day or spread it out. Pausing is a scheduling choice, see Grow."
    },
    {
      id: "l1",
      title: "Description → Examples → Constraints",
      type: "step",
      category: "understand",
      column: "middle",
      row: 1,
      mine: true,
      why: "In this order. Don't skip the constraints: input size tells you how efficient the final solution must be, not whether you may code a slower first version.",
      how: [
        "Read the description",
        "Walk through the given examples",
        "Read the constraints"
      ],
      whatItTellsYou: [
        "If a given example surprises you, your reading of the statement and the problem differ somewhere. Note where: it's the first place to recheck if something fails later.",
        "The constraints give a target for the final solution. They say nothing yet about whether your idea is right."
      ]
    },
    {
      id: "l2",
      title: "Write first hypotheses",
      type: "step",
      category: "think",
      column: "middle",
      row: 2,
      mine: true,
      why: "Get your first thoughts on paper before anything else shapes them.",
      whatItTellsYou: [
        "Your first hypotheses show what you think the problem is about before anything shapes it. Comparing them with your final solution later shows which instincts held up."
      ]
    },
    {
      id: "l3",
      title: "Make my own examples",
      type: "step",
      category: "think",
      column: "middle",
      row: 3,
      mine: true,
      why: "One or more personal examples until you're confident in your reasoning.",
      how: [
        "Small, normal case",
        "Edge cases: empty, one element, all equal"
      ],
      whatItTellsYou: [
        "An example whose answer you can't predict points to the part you don't understand yet.",
        "An example that breaks a hypothesis tells you which hypothesis to drop or change, and why."
      ]
    },
    {
      id: "l4",
      title: "Confident in my reasoning?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 4,
      mine: true,
      why: "If not, make another example.",
      whatItTellsYou: [
        "Yes can mean you can explain why each answer is what it is, not just reproduce it.",
        "Not yet means there's a specific gap. Try to name it in one sentence before the next example, so that example targets it."
      ]
    },
    {
      id: "l5",
      title: "Pattern, simulate, or nothing?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 5,
      mine: true,
      why: "Three possibilities: you recognize a known pattern, you can simulate your own idea, or you have no intuition yet.",
      whatItTellsYou: [
        "Pattern can mean you've met this structure before, or that this problem's structure was straightforward to you. You may not know which, and either is fine.",
        "Simulate means you have a concrete procedure, even if it isn't efficient yet.",
        "Nothing means your examples haven't exposed the structure yet. That's information about the examples, not about you."
      ]
    },
    {
      id: "l6a",
      title: "Build on the pattern",
      type: "step",
      category: "think",
      column: "left",
      row: 6,
      mine: true,
      why: "A familiar pattern is a head start: adapt it to this problem.",
      whatItTellsYou: [
        "Recognizing it may mean you saw a similar structure before, or that this problem was simply clear to you.",
        "Check that the pattern's assumptions really hold here (sorted input, no negatives, unique values...). A near match can hide a difference that only a test will show."
      ]
    },
    {
      id: "l6b",
      title: "Simulate my own idea",
      type: "step",
      category: "think",
      column: "middle",
      row: 6,
      mine: true,
      why: "Run your idea by hand on your examples. It may already be efficient, or it may be brute force.",
      whatItTellsYou: [
        "If your hand run gives the right answers, you have a working procedure worth coding.",
        "If the hand run gets long on bigger examples, the part you keep repeating is where an optimization would come from later."
      ]
    },
    {
      id: "l6c",
      title: "More or larger examples",
      type: "step",
      category: "think",
      column: "right",
      row: 6,
      mine: true,
      why: "No pattern and no way to simulate yet. New or bigger examples can reveal a pattern or make simulation possible.",
      how: [
        "Then go back to the three-way check",
        "If examples stop adding anything, move on instead of looping"
      ],
      whatItTellsYou: [
        "An example that changes your view shows which feature of the input matters.",
        "If new examples add nothing, the difficulty is probably how the input is represented or understood, not the amount of data."
      ]
    },
    {
      id: "l6r",
      title: "Redraw the same example",
      type: "step",
      category: "think",
      column: "right",
      row: 7,
      mine: true,
      why: "Your examples may be enough but badly represented. Different from adding examples: same example, better picture.",
      how: [
        "Use an established model: recursion tree, table, pointer diagram, timeline",
        "The test: does it give you intuition you can simulate? A prettier drawing isn't the goal"
      ],
      whatItTellsYou: [
        "If the new picture gives you something to simulate, the obstacle was likely the representation.",
        "If it doesn't, the gap may be in what the statement asks, or a missing idea."
      ],
      example: "A recursion tree drawn level by level often shows repeated subproblems you couldn't see in a list of calls."
    },
    {
      id: "l6d",
      title: "Re-read and clarify the description",
      type: "step",
      category: "understand",
      column: "right",
      row: 8,
      mine: true,
      why: "Maybe the statement itself is the problem. Re-read it and reassess.",
      whatItTellsYou: [
        "Finding a misread detail can explain why earlier steps didn't click: you may have been solving a slightly different problem.",
        "Finding nothing new suggests the gap is a missing idea, which makes a source a fair next step."
      ]
    },
    {
      id: "l6e",
      title: "Solution or explanation",
      type: "solution",
      category: "lookup",
      column: "right",
      row: 9,
      mine: true,
      why: "Your fallback. The examples, redraws and rereading before this count as a real attempt. Use the source to find a spark, then go back and solve it yourself.",
      how: [
        "Suggested: progressive reveal. Take the first key idea, close it, try the rest",
        "Watch how the source handles examples and update your own thinking",
        "Unlocked when it gives you intuition to spot the pattern or simulate"
      ],
      whatItTellsYou: [
        "The idea that unlocks it shows the exact piece that was missing: a technique, a property of the input, or a way of looking at it. Name it in your archive."
      ],
      examplesPopup: "explain"
    },
    {
      id: "l6x",
      title: "No clear model: why?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 10,
      mine: true,
      why: "Rereading the same lines without it clicking is a signal to diagnose. It doesn't prove the source is bad or that you can't do it.",
      whatItTellsYou: [
        "If you can point to a term or step the source takes for granted, a prerequisite is likely missing.",
        "If you understand every piece but not how they connect, the source's way of explaining may not suit you."
      ]
    },
    {
      id: "l6p",
      title: "Learn the missing prerequisite",
      type: "step",
      category: "understand",
      column: "right",
      row: 11,
      mine: true,
      why: "A connected detour: identify the prerequisite, learn it (Concept flow), then revisit the explanation.",
      whatItTellsYou: [
        "The prerequisite you had to learn is now a gap you can name, and it may unlock other problems too."
      ],
      opensFlow: "concept"
    },
    {
      id: "l6s",
      title: "Another source or targeted AI",
      type: "ai",
      category: "ai",
      column: "right",
      row: 12,
      mine: true,
      why: "The representation didn't suit you. Try another explanation, or ask AI about the exact step you don't get.",
      how: [
        "Purposeful switch, not endless browsing"
      ],
      whatItTellsYou: [
        "If another explanation clicks, the first one's style didn't fit you. Note which style works, so you pick it first next time."
      ],
      examplesPopup: "ai"
    },
    {
      id: "l7",
      title: "Efficient enough?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 9,
      mine: true,
      why: "Your version is correct on your tests. Now compare its time and space costs with the constraints. Brute force is useful even when it needs optimization.",
      whatItTellsYou: [
        "Yes: your first idea already fits the input sizes, so optimizing is optional.",
        "No: you have a correct baseline, and the part that repeats work shows where an improvement has to come from."
      ]
    },
    {
      id: "l8",
      title: "Code and test a first working version",
      type: "step",
      category: "code",
      column: "left",
      row: 7,
      mine: true,
      why: "Code your idea, including brute force. Establish correctness on your examples and edge cases before optimizing. A working brute-force version is a useful baseline, not trash.",
      how: [
        "Run the code on your examples and edge cases",
        "For each input, compare the output with the answer you worked out by hand from the statement",
        "Estimate time and space; a time-limit result is performance feedback, not a wrong answer"
      ],
      whatItTellsYou: [
        "Passing your cases means your idea and your code agree on those inputs. That's evidence, not proof: inputs you didn't try can still fail."
      ]
    },
    {
      id: "l8c",
      title: "Correct on my tests?",
      type: "decision",
      category: "decide",
      column: "left",
      row: 8,
      mine: true,
      why: "Only correctness here: does every output match the expected answer? Speed is the next question.",
      whatItTellsYou: [
        "Yes: on the inputs you tried, your idea works as you coded it.",
        "No: a wrong output is a counterexample. It's the most precise information you can get, because it points at one input where something breaks."
      ]
    },
    {
      id: "l8w",
      title: "Trace a failing case",
      type: "step",
      category: "check",
      column: "left",
      row: 9,
      mine: true,
      why: "Don't change code at random. Take the failing input and find where the program and your reasoning part ways.",
      how: [
        "Shrink it to the smallest input that still fails",
        "Write the expected answer by hand from the statement, then check it against the official examples",
        "Run your idea by hand on it, then print the code's state step by step",
        "Find the first step where the code and your hand trace differ"
      ],
      whatItTellsYou: [
        "The first point where the code's state differs from your hand trace is where your understanding and the program split.",
        "If your hand trace is already wrong, the issue is in the idea or the reading, not the code."
      ]
    },
    {
      id: "l8d",
      title: "Where does it go wrong?",
      type: "decision",
      category: "decide",
      column: "left",
      row: 10,
      mine: true,
      why: "Use the trace to tell three kinds of failure apart. Each points back to a different step. If you can't tell yet, shrink the case further.",
      how: [
        "Misread problem: your expected answer disagrees with the statement or the official examples",
        "Idea or assumption fails: your hand run of the idea gives the wrong answer too",
        "Implementation bug: your hand run is right, but the code differs at a specific line"
      ],
      whatItTellsYou: [
        "The kind of failure tells you which step to revisit, not how good you are: the reading, the idea, or the code.",
        "Each counterexample you trace is worth a line in your archive: it's exactly the case your first reasoning missed."
      ],
      example: "Two Sum with nums = [3, 3], target 6. If your hand run finds no pair because it skips repeated values, your idea assumes distinct values: an idea problem. If your hand run gives indices 0 and 1 but the code returns [0, 0], the code stores each number before looking for its complement, so it pairs the first 3 with itself: a bug. If you expected the values [3, 3] instead of their indices, the statement was misread."
    },
    {
      id: "l8o",
      title: "Code and test the optimized version",
      type: "step",
      category: "code",
      column: "left",
      row: 14,
      mine: true,
      why: "Implement the improvement, then compare its results with your working baseline on small cases. Re-check edge cases and complexity; keep the first version and its reasoning.",
      whatItTellsYou: [
        "If the optimized version and the baseline agree on many inputs, the optimization likely kept the meaning.",
        "An input where they differ is a counterexample: trace it like any other failure."
      ]
    },
    {
      id: "l8s",
      title: "Check edges and complexity",
      type: "step",
      category: "check",
      column: "left",
      row: 15,
      suggestion: true,
      why: "Suggested support, not part of your confirmed sequence. Passing your examples doesn't prove it's correct.",
      how: [
        "Run your edge-case examples",
        "Check time and space against the constraints"
      ],
      whatItTellsYou: [
        "Edge cases that pass confirm the boundaries you thought about.",
        "One that fails is a specific gap: trace it before you archive."
      ]
    },
    {
      id: "l9",
      title: "Optimize on my own first",
      type: "step",
      category: "think",
      column: "middle",
      row: 10,
      mine: true,
      why: "Your first version works on the tested cases. Use its bottlenecks to guide improvements before asking anyone. Brute force is a foundation you can compare against, not discarded work.",
      whatItTellsYou: [
        "The bottleneck you find shows what your idea recomputes or rescans, which is the thing to remember or avoid."
      ]
    },
    {
      id: "l10",
      title: "Optimized it?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 11,
      mine: true,
      whatItTellsYou: [
        "Yes: you pushed your own idea past its bottleneck.",
        "No: you now know exactly where you got stuck, which turns a vague request for help into one precise question."
      ]
    },
    {
      id: "l12",
      title: "AI pushes MY idea further",
      type: "ai",
      category: "ai",
      column: "middle",
      row: 12,
      mine: true,
      why: "Discuss optimization with AI while keeping your original idea and pushing it to its limits, not replacing it.",
      whatItTellsYou: [
        "If the push works, the missing piece was usually a technique or data structure you can now name."
      ],
      example: "Ask: what's the bottleneck in my approach, and can my idea avoid it?",
      examplesPopup: "ai"
    },
    {
      id: "l13",
      title: "Efficient enough now?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 13,
      mine: true,
      why: "If yes, keep your idea. Looking at other answers is optional.",
      whatItTellsYou: [
        "Still too slow can mean the missing piece is a different approach rather than a tweak. Other solutions can show which."
      ]
    },
    {
      id: "l15",
      title: "Optional: other solutions",
      type: "step",
      category: "lookup",
      column: "middle",
      row: 14,
      mine: true,
      why: "Optional, not a required next step. Your own reasoning stays archived either way.",
      whatItTellsYou: [
        "Comparing shows which technique another solution uses that yours didn't. That's something to learn, not proof your reasoning was wrong."
      ]
    },
    {
      id: "l14",
      title: "Archive my solution and reasoning",
      type: "step",
      category: "plan",
      column: "middle",
      row: 16,
      mine: true,
      why: "Keep it even if other solutions exist: it helps later.",
      whatItTellsYou: [
        "Writing down where you got stuck and what unlocked it shows which steps you'd repeat and which you'd skip next time."
      ],
      example: "Trapping Rain Water: prefix maxima and suffix maxima. Water at i = min(leftMax[i], rightMax[i]) - height[i]. For [0,1,0,2,1,0,1,3,2,1,2,1] this gives 6 (checked by running it). Note: maxima, not sums."
    },
    {
      id: "l16",
      title: "Done: idea kept",
      type: "end",
      category: "start",
      column: "middle",
      row: 17,
      mine: true
    }
  ],
  connections: [
    {
      from: "l0",
      to: "l1",
      kind: "then",
      why: "Start with the problem as written, before any idea of your own forms. The statement is the only fixed ground you have."
    },
    {
      from: "l1",
      to: "l2",
      kind: "then",
      why: "With the task, the examples and the input sizes in your head, write what you think straight away. The constraints help you anticipate performance needs; they do not forbid coding a brute-force baseline first."
    },
    {
      from: "l2",
      to: "l3",
      kind: "then",
      why: "Hypotheses are only guesses until something tests them. Your own examples are that test: build inputs that would break or confirm what you just wrote."
    },
    {
      from: "l3",
      to: "l4",
      kind: "then",
      why: "After each example, stop and ask honestly whether you now see why the answer is what it is. The examples exist to build that confidence, not to fill a quota."
    },
    {
      from: "l4",
      to: "l3",
      kind: "loop",
      label: "not yet",
      why: "Not yet confident: the reasoning still has a gap, so make another example aimed at the part you can't explain. Each new example should target the doubt.",
      whatItTellsYou: "There's still a part of the answer you can't explain yet. That gap is what the next example should aim at."
    },
    {
      from: "l4",
      to: "l5",
      kind: "yes",
      label: "yes",
      why: "Confident in the reasoning: now you know what the problem really asks, so you can judge which way in you have.",
      whatItTellsYou: "You can explain why the answers are what they are, so your model of the problem is probably sound enough to choose a way in."
    },
    {
      from: "l5",
      to: "l6a",
      kind: "yes",
      label: "pattern",
      why: "Your examples reminded you of a known pattern. That recognition is the input for the next step: you start from the pattern instead of from zero.",
      whatItTellsYou: "You may have seen this structure before, or its structure was simply clear to you. Both are good starts; the tests will show whether the match is exact."
    },
    {
      from: "l5",
      to: "l6b",
      kind: "yes",
      label: "simulate",
      why: "No known pattern, but you have an idea you can run by hand. Simulating it on the examples you just made shows whether it works and how much work it does.",
      whatItTellsYou: "You have a concrete procedure of your own. Whether it's fast is a later question."
    },
    {
      from: "l5",
      to: "l6c",
      kind: "no",
      label: "nothing",
      why: "No pattern and nothing to simulate: the examples you have aren't showing enough yet. More or larger ones are the cheapest way to get new information.",
      whatItTellsYou: "Your current examples don't expose the structure yet. That's about the examples, not about you."
    },
    {
      from: "l6c",
      to: "l5",
      kind: "loop",
      label: "re-check",
      why: "The new examples may have shown a pattern or made an idea runnable. Go back and ask the pattern-or-simulate question again with what you now see."
    },
    {
      from: "l6c",
      to: "l6r",
      kind: "no",
      label: "no help",
      why: "More examples didn't help, so the number of examples isn't the problem. Try a better picture of the same one: a table, a graph, indices drawn above the array.",
      whatItTellsYou: "The amount of data wasn't the obstacle, so the way it's drawn or understood probably is."
    },
    {
      from: "l6r",
      to: "l5",
      kind: "loop",
      label: "re-check",
      why: "A better drawing can make a pattern visible that the old one hid. Re-check whether you now recognize one or can simulate."
    },
    {
      from: "l6r",
      to: "l6d",
      kind: "no",
      label: "still stuck",
      why: "Even a better picture didn't help: maybe the gap is in what you think the problem asks. Go back to the statement itself.",
      whatItTellsYou: "A better picture didn't help, so the gap may be in what you think the problem asks."
    },
    {
      from: "l6d",
      to: "l5",
      kind: "loop",
      label: "re-check",
      why: "A misread detail, once fixed, often unlocks the problem. Go back to the pattern-or-simulate question with the corrected understanding.",
      whatItTellsYou: "A detail you'd misread may explain why the earlier steps didn't click."
    },
    {
      from: "l6d",
      to: "l6e",
      kind: "no",
      label: "still nothing",
      why: "You have made examples, redrawn them and reread the statement. That is a real attempt, so a solution or explanation is now a fair fallback, not giving up.",
      whatItTellsYou: "Your reading seems right and you still have no way in, which suggests a missing idea rather than a misunderstanding."
    },
    {
      from: "l6e",
      to: "l5",
      kind: "loop",
      label: "unlocked",
      why: "The source gave you the key idea. Return to your own path, pattern or simulate, so you rebuild the solution yourself instead of copying it.",
      whatItTellsYou: "The source supplied one missing piece. Naming it tells you what to look for next time."
    },
    {
      from: "l6e",
      to: "l6x",
      kind: "no",
      label: "no model",
      why: "You read the explanation and still have no clear model. Before rereading again, find out why it doesn't land.",
      whatItTellsYou: "The explanation didn't land. That's about the fit between you and this source, or a prerequisite, not a verdict on your ability."
    },
    {
      from: "l6x",
      to: "l6p",
      kind: "no",
      label: "prerequisite",
      why: "It doesn't land because something it assumes is missing. Learning that one prerequisite is the shortest way to make the explanation readable.",
      whatItTellsYou: "You can point to something the source takes for granted, so the gap is likely a specific prerequisite."
    },
    {
      from: "l6x",
      to: "l6s",
      kind: "no",
      label: "unclear source",
      why: "You know the prerequisites, but this source explains it in a way that doesn't suit you. A different source, or one targeted question, changes the explanation instead of you.",
      whatItTellsYou: "You follow the pieces but not how they connect, so the explanation's style may be what doesn't fit."
    },
    {
      from: "l6p",
      to: "l6e",
      kind: "loop",
      label: "revisit",
      why: "With the prerequisite learned, the same explanation should now read differently. Go back to it."
    },
    {
      from: "l6s",
      to: "l6e",
      kind: "loop",
      label: "retry",
      why: "With a clearer explanation of the stuck step, go back to the solution and read it through again."
    },
    {
      from: "l6a",
      to: "l8",
      kind: "then",
      why: "Adapt the pattern, then code and test a first working version. Recognizing a pattern does not replace checking your implementation."
    },
    {
      from: "l6b",
      to: "l8",
      kind: "then",
      why: "Turn your simulation into runnable code, including brute force. Test that it produces the expected results before improving its performance."
    },
    {
      from: "l8",
      to: "l8c",
      kind: "then",
      why: "You have outputs for your examples and edge cases. Check correctness first, on its own, before any question of speed."
    },
    {
      from: "l8c",
      to: "l7",
      kind: "yes",
      label: "correct",
      why: "Every output matches, so you have a working baseline. Now look at time and space against the constraints. You didn't need an efficient idea before you were allowed to code.",
      whatItTellsYou: "On the inputs you tried, your idea and your code agree. Inputs you didn't try can still fail, so the final edge checks stay."
    },
    {
      from: "l8c",
      to: "l8w",
      kind: "no",
      label: "wrong output",
      why: "A wrong output is a counterexample. Instead of editing code at random, trace it to find where the program and your reasoning split.",
      whatItTellsYou: "Something in the reading, the idea or the code doesn't hold for this input. The trace will show which; a wrong output alone doesn't."
    },
    {
      from: "l8w",
      to: "l8d",
      kind: "then",
      why: "With the first point of difference found, decide what kind of failure it is. That decides which step you go back to."
    },
    {
      from: "l8d",
      to: "l8",
      kind: "loop",
      label: "bug",
      why: "Your hand trace was right but the code wasn't: fix the specific line, then rerun all your tests, not just the failing one.",
      whatItTellsYou: "Your reasoning held on this input; the translation into code didn't. The idea stays."
    },
    {
      from: "l8d",
      to: "l5",
      kind: "loop",
      label: "idea fails",
      why: "Your idea gives the wrong answer even by hand. Keep the counterexample and go back to the pattern-or-simulate question with it.",
      whatItTellsYou: "An assumption in your idea doesn't hold for this input. The counterexample shows which one, so the next idea can avoid it."
    },
    {
      from: "l8d",
      to: "l6d",
      kind: "loop",
      label: "misread",
      why: "Your expected answer disagreed with the statement, so the misunderstanding started in the reading. Re-read with the counterexample in hand.",
      whatItTellsYou: "You were solving a slightly different problem from the one asked. That also explains why the code looked right to you."
    },
    {
      from: "l7",
      to: "l8s",
      kind: "yes",
      label: "efficient",
      why: "The working version already fits the constraints, so optimization is optional. Make the final checks before archiving.",
      whatItTellsYou: "Your first idea already fits the input sizes."
    },
    {
      from: "l7",
      to: "l9",
      kind: "no",
      label: "brute",
      why: "It works but it's brute force: correct, too slow for the input size. You keep it as the base and improve on it.",
      whatItTellsYou: "Your idea is correct but repeats work somewhere. That repeated work is your optimization target."
    },
    {
      from: "l9",
      to: "l10",
      kind: "then",
      why: "After your own attempt at optimizing, check honestly whether it now fits the constraints."
    },
    {
      from: "l10",
      to: "l8o",
      kind: "loop",
      label: "yes",
      why: "You found an improvement yourself. Code it and test it against your first working version.",
      whatItTellsYou: "You pushed your own idea past its bottleneck."
    },
    {
      from: "l10",
      to: "l12",
      kind: "no",
      label: "no",
      why: "Your own optimization ran out. Bring your idea to AI so it pushes that idea further, instead of handing you a different one.",
      whatItTellsYou: "You know exactly where your optimization stops, which makes one precise question possible."
    },
    {
      from: "l12",
      to: "l13",
      kind: "then",
      why: "With AI's push, check the constraints again: is your idea efficient enough now?"
    },
    {
      from: "l13",
      to: "l8o",
      kind: "loop",
      label: "yes",
      why: "Your improved idea now fits the constraints. Code and test the optimized version while keeping the baseline.",
      whatItTellsYou: "With the push, your own idea now fits. The missing piece is something you can name for the archive."
    },
    {
      from: "l13",
      to: "l15",
      kind: "no",
      label: "no",
      why: "Your idea still isn't efficient enough. Look at other solutions, while your own reasoning stays saved.",
      whatItTellsYou: "The fix may need a different approach rather than a tweak of yours. Seeing one is learning, not losing your idea."
    },
    {
      from: "l8o",
      to: "l8s",
      kind: "then",
      why: "The optimized code still needs final edge-case and complexity checks. Compare it with the baseline to catch regressions."
    },
    {
      from: "l8o",
      to: "l8w",
      kind: "no",
      label: "differs from baseline",
      why: "The optimized version gives a different answer from your baseline on some input. That input is a counterexample: trace it.",
      whatItTellsYou: "The optimization changed what the code computes for some input, not just how fast."
    },
    {
      from: "l8s",
      to: "l14",
      kind: "yes",
      label: "pass",
      why: "With the edge cases passing and complexity checked, the solution is finished. Save it together with the reasoning that led to it.",
      whatItTellsYou: "The boundaries you thought about hold."
    },
    {
      from: "l8s",
      to: "l8w",
      kind: "no",
      label: "edge fails",
      why: "An edge case fails. Trace it before archiving, the same way as any wrong output.",
      whatItTellsYou: "There's a boundary your reasoning or your code didn't cover yet."
    },
    {
      from: "l15",
      to: "l14",
      kind: "then",
      why: "Whatever you learned from the other solutions, archive your own reasoning beside it. Your path is what helps you next time."
    },
    {
      from: "l14",
      to: "l16",
      kind: "then",
      why: "Archived: the problem is done and your idea is kept."
    }
  ]
},

{
  id: "prog",
  name: "Programming protocol",
  status: "confirmed",
  summary: "Your way: discuss how it fits together, plan in plain language, then code with AI.",
  steps: [
    {
      id: "g0",
      title: "New project or feature",
      type: "start",
      category: "start",
      column: "middle",
      row: 0,
      mine: true,
      why: "Your confirmed protocol for projects, especially big AI-assisted ones. LeetCode has its own flow.",
      opensFlow: "leet"
    },
    {
      id: "g1",
      title: "Discuss how it works together",
      type: "step",
      category: "think",
      column: "middle",
      row: 1,
      mine: true,
      why: "Before any code: talk through how the parts connect, like with a human collaborator."
    },
    {
      id: "g2",
      title: "Flow or text?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 2,
      mine: true
    },
    {
      id: "g3a",
      title: "Draw the flow",
      type: "step",
      category: "plan",
      column: "left",
      row: 3,
      mine: true
    },
    {
      id: "g3b",
      title: "Pseudocode in plain language",
      type: "step",
      category: "plan",
      column: "middle",
      row: 3,
      mine: true,
      why: "Usually your choice: natural-language instructions that the code will follow."
    },
    {
      id: "g4",
      title: "List every case and edge case",
      type: "step",
      category: "check",
      column: "middle",
      row: 4,
      mine: true,
      why: "Be exhaustive: each possibility the plan must handle.",
      how: [
        "Suggestion: turn each case into a test or a done criterion"
      ]
    },
    {
      id: "g5",
      title: "Look for better techniques",
      type: "resource",
      category: "lookup",
      column: "middle",
      row: 5,
      mine: true,
      why: "Stay open to better approaches found online. For API lookups, use the documentation sequence in New technology: input and output, official reference, focused checks, then a tiny test. Return here with what you verified.",
      resources: ["docs","code","deep","paper"],
      opensFlow: "tech"
    },
    {
      id: "g6",
      title: "Better approach found?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 6,
      mine: true
    },
    {
      id: "g7",
      title: "Write the code with AI",
      type: "ai",
      category: "code",
      column: "middle",
      row: 7,
      mine: true,
      why: "The plan and the case list are the instructions.",
      example: "The graphic engine needs box sizes and wall offsets: take them from the blue-maze prototype you already wrote, don't derive them again.",
      watchOut: "Don't rewrite the same logic twice. When you've already worked something out, refer back to it and reuse it instead of rebuilding it from scratch.",
      examplesPopup: "ai"
    },
    {
      id: "g8",
      title: "Review code against the plan",
      type: "step",
      category: "check",
      column: "middle",
      row: 8,
      suggestion: true,
      why: "Suggestion: run each case from your list, then review the code, deeper where the risk is higher.",
      how: [
        "Check the design, the interfaces and the critical logic against your plan",
        "Prove behaviour with your cases and tests, not by rereading"
      ],
      ownershipNote: "You don't have to write every line yourself or read every single line to own the code. Owning it means you understand the design, the interfaces and the critical logic, and you check the behaviour with tests and targeted review. Reusing code that fits is legitimate. Match the depth of review to the risk: look closest at security and sign-in, data handling, and critical logic you don't know well. When you reuse code, check its licence, where it comes from, and what it depends on."
    },
    {
      id: "g9",
      title: "Matches plan, cases pass?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 9,
      suggestion: true
    },
    {
      id: "g10",
      title: "Commit one coherent change",
      type: "step",
      category: "plan",
      column: "middle",
      row: 10,
      suggestion: true,
      why: "Session lessons, corrected: name a commit for what changed, not for the activity that led to it. The one-coherent-change step remains a suggested workflow, not a rule you explicitly adopted.",
      how: [
        "Renaming internal variables without changing behaviour is refactoring. Adding or changing tests is test work; merely running tests is not",
        "Use one conventional type. For a combined change: refactor(mlx): unify variable names and add tests. Pick the main purpose; mention the rest in the description",
        "A test's required image belongs alongside that test. Do not separate it just because it is binary. For an asset-only change: test(mlx): add image fixture",
        "docs is for documentation changes, including documentation images; an image used by a test is a test fixture, not documentation",
        "Suggested option: split changes with git add -p when they form independent, runnable commits. No need to force a split for tightly coupled changes",
        "Session workflow: on your wrapper branch, run git fetch origin, then git merge origin/mlx-string-put. Merge may require conflict resolution; test the combined result before pushing"
      ],
      whatItTellsYou: [
        "Fetch downloads commits and file contents into Git's database and updates remote-tracking references; it does not alter your working files",
        "origin/mlx-string-put is a local remote-tracking reference. Merging it uses the downloaded commits; origin/ does not trigger another download",
        "No local branch named mlx-string-put is needed to merge that reference into your current branch",
        "Correction to the earlier advice: refactor does not mean tests passed, and required test images do not need separate commits. Renaming public functions or parameters can change an interface; check callers before calling it behaviour-preserving"
      ],
      example: "git fetch origin\ngit merge origin/mlx-string-put"
    },
    {
      id: "g11",
      title: "Feature done",
      type: "end",
      category: "start",
      column: "middle",
      row: 11
    },
    {
      id: "g12",
      title: "Where is the mismatch?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 10,
      suggestion: true
    },
    {
      id: "g13",
      title: "Fix code to follow the plan",
      type: "step",
      category: "code",
      column: "right",
      row: 11,
      suggestion: true
    }
  ],
  connections: [
    {
      from: "g0",
      to: "g1",
      kind: "then",
      why: "A new project or feature starts with a conversation, not code. Nothing is decided yet, so this is the cheapest moment to get the structure right."
    },
    {
      from: "g1",
      to: "g2",
      kind: "then",
      why: "The discussion gave you a shared picture of how the parts connect. Before it fades, it has to become something explicit, so choose its form."
    },
    {
      from: "g2",
      to: "g3a",
      kind: "then",
      label: "flow",
      why: "The agreed structure is mostly about how parts connect and data moves, so drawing it captures it best."
    },
    {
      from: "g2",
      to: "g3b",
      kind: "then",
      label: "text",
      why: "The agreed logic is mostly about steps and order, so write it as plain-language pseudocode. This turns a conversation that is easy to misremember into a plan that you, a teammate or AI can follow and check line by line, before any code exists."
    },
    {
      from: "g3a",
      to: "g4",
      kind: "then",
      why: "The drawing shows the normal path. Now list every case it must handle, including the unusual ones the drawing doesn't show."
    },
    {
      from: "g3b",
      to: "g4",
      kind: "then",
      why: "The pseudocode describes the normal path. Listing every case and edge case shows where it is incomplete, and the list becomes the test you'll check the code against."
    },
    {
      from: "g4",
      to: "g5",
      kind: "then",
      why: "Now you know exactly what the plan must handle, so you can judge whether a better technique exists for it."
    },
    {
      from: "g5",
      to: "g6",
      kind: "then",
      why: "Decide whether what you found is really better for this plan and these cases."
    },
    {
      from: "g6",
      to: "g1",
      kind: "loop",
      label: "yes: rediscuss",
      why: "A better approach changes how the parts fit together, so the plan is out of date. Rediscuss the structure instead of patching the old plan."
    },
    {
      from: "g6",
      to: "g7",
      kind: "yes",
      label: "no",
      why: "Nothing better found: the plan and the case list are final. They become the instructions for writing the code with AI."
    },
    {
      from: "g7",
      to: "g8",
      kind: "then",
      why: "Code exists now, written to your plan. Check it against the plan and the case list you wrote before the code, not against what the code happens to do."
    },
    {
      from: "g8",
      to: "g9",
      kind: "then",
      why: "After running the cases and reviewing the critical parts, decide: does the code follow the plan, and do the cases pass?"
    },
    {
      from: "g9",
      to: "g10",
      kind: "yes",
      label: "yes",
      why: "Yes: the change is verified. Commit it as one coherent change so the history matches the plan."
    },
    {
      from: "g10",
      to: "g11",
      kind: "then",
      why: "Committed and tracked: the feature is done."
    },
    {
      from: "g9",
      to: "g12",
      kind: "no",
      label: "no",
      why: "Something doesn't match. Before changing anything, find out whether the plan or the code is wrong."
    },
    {
      from: "g12",
      to: "g3b",
      kind: "loop",
      label: "plan wrong",
      why: "The plan itself was wrong or incomplete. Fix the pseudocode first, so the plan stays the source of truth, then follow it down again."
    },
    {
      from: "g12",
      to: "g13",
      kind: "no",
      label: "code wrong",
      why: "The plan is right and the code strayed from it. Fix the code to follow the plan."
    },
    {
      from: "g13",
      to: "g8",
      kind: "loop",
      label: "recheck",
      why: "After the fix, review against the plan and run the cases again: a fix can break something else."
    }
  ]
},

{
  id: "stuck",
  name: "I'm stuck",
  status: "draft",
  summary: "Find out what kind of stuck it is and route to the right flow.",
  steps: [
    {
      id: "s0",
      title: "I'm stuck",
      type: "start",
      category: "start",
      column: "middle",
      row: 0,
      why: "Name the kind of stuck. Each kind has its own next step."
    },
    {
      id: "s1",
      title: "Tired or foggy?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 1
    },
    {
      id: "e1",
      title: "Energy check",
      type: "step",
      category: "think",
      column: "left",
      row: 2,
      minutes: 5,
      why: "Water, food, a short walk away from the screen."
    },
    {
      id: "e2",
      title: "Better after the break?",
      type: "decision",
      category: "decide",
      column: "left",
      row: 3
    },
    {
      id: "e3",
      title: "Light task or stop for now",
      type: "end",
      category: "start",
      column: "left",
      row: 4,
      why: "A planned choice, not a failure: switch to something light, or end the session."
    },
    {
      id: "s2",
      title: "Do I understand the task?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 2
    },
    {
      id: "u1",
      title: "Write the exact gap",
      type: "step",
      category: "understand",
      column: "middle",
      row: 3,
      minutes: 5,
      why: "The sentence or symbol where understanding breaks."
    },
    {
      id: "u2",
      title: "Open the Concept flow",
      type: "go-to-flow",
      category: "link",
      column: "middle",
      row: 4,
      opensFlow: "concept"
    },
    {
      id: "s3",
      title: "Do I have an idea?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 3
    },
    {
      id: "b1",
      title: "Make examples (LeetCode flow)",
      type: "go-to-flow",
      category: "link",
      column: "right",
      row: 4,
      why: "No idea yet: your examples step is the way in.",
      opensFlow: "leet"
    },
    {
      id: "k1",
      title: "Shrink the failing case",
      type: "step",
      category: "check",
      column: "right",
      row: 5,
      minutes: 15,
      why: "Smallest input that fails. Predict, run, compare."
    },
    {
      id: "k2",
      title: "Ask one targeted question",
      type: "ai",
      category: "ai",
      column: "right",
      row: 6,
      minutes: 10,
      why: "Show your attempt and ask about one step.",
      examplesPopup: "ai"
    }
  ],
  connections: [
    {
      from: "s0",
      to: "s1",
      kind: "then",
      why: "Being stuck has different causes. Rule out the simplest first: your energy."
    },
    {
      from: "s1",
      to: "e1",
      kind: "then",
      label: "yes",
      why: "You're tired or foggy, so more effort now gives little. Fix the body first."
    },
    {
      from: "s1",
      to: "s2",
      kind: "yes",
      label: "no",
      why: "Your energy is fine, so the problem is the work itself. Check whether you understand the task."
    },
    {
      from: "e1",
      to: "e2",
      kind: "then",
      why: "After water, food or a walk, check honestly whether your head is clearer."
    },
    {
      from: "e2",
      to: "s1",
      kind: "loop",
      label: "yes",
      why: "Better after the break: start the diagnosis again with a fresh head."
    },
    {
      from: "e2",
      to: "e3",
      kind: "no",
      label: "no",
      why: "Still foggy after a break: continuing would cost more than it gives. Switch to something light or stop, as a planned choice."
    },
    {
      from: "s2",
      to: "u1",
      kind: "no",
      label: "no",
      why: "You don't understand the task yet. Pin down exactly where understanding breaks, so you know what to learn."
    },
    {
      from: "u1",
      to: "u2",
      kind: "then",
      why: "With the exact gap written down, the Concept flow has a precise target: you learn that one thing, not the whole topic again."
    },
    {
      from: "s2",
      to: "s3",
      kind: "yes",
      label: "yes",
      why: "You understand the task. The question now is whether you have a way to solve it."
    },
    {
      from: "s3",
      to: "b1",
      kind: "no",
      label: "no",
      why: "No idea yet: examples are how ideas appear. Go to the examples step of the LeetCode flow."
    },
    {
      from: "s3",
      to: "k1",
      kind: "no",
      label: "it fails",
      why: "You have an idea but it fails. Make the failure small enough to see clearly."
    },
    {
      from: "k1",
      to: "k2",
      kind: "no",
      label: "still fails",
      why: "Even the smallest failing case still fails and you can't see why. Now you have a precise question: show your attempt and ask about that one step."
    },
    {
      from: "k2",
      to: "k1",
      kind: "loop",
      label: "retry",
      why: "With the answer to your question, shrink and test again to confirm the fix really works."
    }
  ]
},

{
  id: "tech",
  name: "New technology",
  status: "draft",
  summary: "Pick the right depth, then learn by a small experiment.",
  steps: [
    {
      id: "t0",
      title: "New technology",
      type: "start",
      category: "start",
      column: "middle",
      row: 0,
      example: "Example: Pygame for the maze wrapper."
    },
    {
      id: "t1",
      title: "Define the job",
      type: "step",
      category: "plan",
      column: "middle",
      row: 1,
      minutes: 10,
      why: "One sentence on what you need it for, plus the 3 to 5 capabilities you need. This bounds the research.",
      example: "Pygame: open a window, draw pixels or images, handle keys, run a loop with an FPS clock."
    },
    {
      id: "t2",
      title: "How deep do I need it?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 2
    },
    {
      id: "t3a",
      title: "Shallow: quickstart",
      type: "resource",
      category: "lookup",
      column: "left",
      row: 3,
      minutes: 30,
      why: "Deadline, or you just need it to work.",
      resources: ["docs","shallow"]
    },
    {
      id: "t3b",
      title: "Mental model: docs + video",
      type: "resource",
      category: "lookup",
      column: "middle",
      row: 3,
      minutes: 45,
      why: "You'll use it a lot and need to know how it thinks.",
      resources: ["docs","video"]
    },
    {
      id: "t3c",
      title: "Deep dive (not when rushed)",
      type: "deep-dive",
      category: "lookup",
      column: "right",
      row: 3,
      minutes: 90,
      why: "Only after the fundamentals work. Per your preference, books aren't the route under deadline.",
      resources: ["book","deep","paper"]
    },
    {
      id: "td1",
      title: "Name the input and output",
      type: "step",
      category: "think",
      column: "middle",
      row: 4,
      mine: true,
      why: "Start with the operation you need, not the whole manual. This gives the lookup a concrete target.",
      how: [
        "Write the input, expected output and behaviour that matters",
        "Look up one operation at a time"
      ],
      example: "Load an image: file path → Pygame Surface."
    },
    {
      id: "td2",
      title: "Find the API: DevDocs or focused search",
      type: "resource",
      category: "lookup",
      column: "middle",
      row: 5,
      mine: true,
      why: "Remembered advice from our wrapper sessions: use DevDocs.io for documentation discovery, targeted API lookups and site-specific searches. Search one operation, not the entire manual. These are recalled tips, not a new mandatory sequence.",
      how: [
        "DevDocs.io: look for the library's indexed reference; if it isn't available, use the official documentation directly",
        "Name the object and operation, with the input and expected output; you don't need to know the method name",
        "If internal search is unhelpful, use site: immediately followed by the official domain or path, then your search terms",
        "Check the candidate's arguments, return value and caveats, then run a tiny test",
        "New suggestion: check that the documentation version matches the library version installed in your project"
      ],
      example: "Need to load an image? Search the library and operation. For a focused web search: site:pygame.org/docs image load. For pixel conversion: site:pygame.org/docs Surface convert RGB pixel format.",
      resources: ["docs"]
    },
    {
      id: "td3",
      title: "Check the candidate's contract",
      type: "step",
      category: "think",
      column: "middle",
      row: 6,
      mine: true,
      why: "Check its arguments, return type and the behaviour your feature needs. A familiar name is a candidate, not proof.",
      how: [
        "Read relevant caveats and requirements",
        "If it doesn't fit, search another candidate instead of forcing it"
      ],
      example: "Does image.load accept a path and return a Surface? Does it preserve the transparency I need?"
    },
    {
      id: "t4",
      title: "Run a tiny targeted test",
      type: "step",
      category: "code",
      column: "middle",
      row: 7,
      mine: true,
      minutes: 30,
      why: "Test the specific hypothesis before integrating. Predict the result, run the smallest useful example and compare it with your requirements.",
      how: [
        "A passing small test supports these checks, not every possible behaviour",
        "Prior API familiarity can make finding a candidate faster; verification still matters"
      ],
      example: "Load a tiny PNG; check dimensions, a known pixel colour and transparency."
    },
    {
      id: "t5",
      title: "Matched my prediction?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 8
    },
    {
      id: "t6",
      title: "Integrate + short note",
      type: "step",
      category: "code",
      column: "middle",
      row: 9,
      why: "Move it into the project. Write 5 lines: what it does, the gotcha."
    },
    {
      id: "t9",
      title: "It does the job",
      type: "end",
      category: "start",
      column: "middle",
      row: 10
    },
    {
      id: "t7",
      title: "Debug ladder",
      type: "resource",
      category: "check",
      column: "right",
      row: 9,
      minutes: 20,
      how: [
        "Read the exact error",
        "Check the reference page for that call",
        "Docs lack examples? The library's own examples, tests, real repos",
        "Shrink to the smallest failing case"
      ],
      resources: ["docs","code"]
    },
    {
      id: "t8",
      title: "Fixed?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 10
    },
    {
      id: "t8b",
      title: "Targeted AI question",
      type: "ai",
      category: "ai",
      column: "right",
      row: 11,
      minutes: 10,
      why: "Ask about the concept or error, not for the code.",
      examplesPopup: "ai"
    }
  ],
  connections: [
    {
      from: "t0",
      to: "t1",
      kind: "then",
      why: "A new technology can absorb any amount of time. Start by saying what you need it for."
    },
    {
      from: "t1",
      to: "t2",
      kind: "then",
      why: "Knowing the job and the capabilities you need tells you how deep you have to go. Choose the depth."
    },
    {
      from: "t2",
      to: "t3a",
      kind: "then",
      label: "use it now",
      why: "You just need to use it now, so a quickstart is enough."
    },
    {
      from: "t2",
      to: "t3b",
      kind: "then",
      label: "model",
      why: "You'll use it a lot, so you need to know how it thinks: docs and a good video."
    },
    {
      from: "t2",
      to: "t3c",
      kind: "then",
      label: "internals",
      why: "You need its internals, and there's no deadline: a deep dive."
    },
    {
      from: "t3a",
      to: "td1",
      kind: "then"
    },
    {
      from: "t3b",
      to: "td1",
      kind: "then"
    },
    {
      from: "t3c",
      to: "td1",
      kind: "then"
    },
    {
      from: "td1",
      to: "td2",
      kind: "then",
      label: "target defined"
    },
    {
      from: "td2",
      to: "td3",
      kind: "then",
      label: "candidate found"
    },
    {
      from: "td3",
      to: "td2",
      kind: "loop",
      label: "doesn't fit"
    },
    {
      from: "td3",
      to: "t4",
      kind: "yes",
      label: "looks suitable"
    },
    {
      from: "t4",
      to: "t5",
      kind: "then",
      why: "You wrote down a prediction before running it. Compare it with what actually happened."
    },
    {
      from: "t5",
      to: "t6",
      kind: "yes",
      label: "yes",
      why: "Prediction matched: your model is right enough to use. Move it into the project and write the short note."
    },
    {
      from: "t6",
      to: "t9",
      kind: "then",
      why: "Integrated and noted: it does the job."
    },
    {
      from: "t5",
      to: "t7",
      kind: "no",
      label: "no",
      why: "Prediction failed: your model is wrong somewhere. Find where with the debug ladder."
    },
    {
      from: "t7",
      to: "t8",
      kind: "then",
      why: "After climbing the ladder, check whether you found and fixed the cause."
    },
    {
      from: "t8",
      to: "t4",
      kind: "loop",
      label: "yes",
      why: "Fixed: run a new experiment to confirm your corrected model."
    },
    {
      from: "t8",
      to: "t8b",
      kind: "no",
      label: "no",
      why: "Not fixed: ask AI one targeted question about the concept or the error."
    },
    {
      from: "t8b",
      to: "t4",
      kind: "loop",
      label: "retry",
      why: "With the answer, run the experiment again and predict first."
    }
  ]
},

{
  id: "read",
  name: "Technical reading",
  status: "confirmed",
  summary: "Your way: quick scan, build the gaps in the wild phase, then read the book section by section for depth.",
  steps: [
    {
      id: "b0",
      title: "Technical book or topic",
      type: "start",
      category: "start",
      column: "middle",
      row: 0,
      mine: true,
      why: "Your flow for learning from a technical book. The book is where you go for depth, after you've built what it assumes. It works for programming and for topics without code, like networking.",
      example: "Example: a networking or operating-systems book."
    },
    {
      id: "b1",
      title: "Quick scan of the book",
      type: "step",
      category: "understand",
      column: "middle",
      row: 1,
      mine: true,
      why: "Skim the contents, the sections you need and the concepts they rely on. Keep it short: you want a map, not a first read.",
      how: [
        "Contents and chapter intros for the sections you need",
        "Note the terms and ideas the book assumes you already know",
        "Suggestion: set a short time limit before you start, so the scan doesn't turn into reading"
      ],
      whatItTellsYou: [
        "Terms the book uses without explaining them are the prerequisites it assumes."
      ]
    },
    {
      id: "b2",
      title: "Ready for my sections?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 2,
      mine: true,
      why: "Judge against the sections you actually need, not the whole book or the whole field.",
      whatItTellsYou: [
        "Ready means the concepts these sections assume are ones you can already use.",
        "Gaps means you can point to specific concepts the sections assume. That's a list to work on, not a sign the book is beyond you."
      ]
    },
    {
      id: "b3",
      title: "Name the specific gaps",
      type: "step",
      category: "understand",
      column: "middle",
      row: 3,
      mine: true,
      why: "Write down the exact fundamentals these sections need and you don't have yet. Only what this book needs, not everything related to it.",
      how: [
        "One line per gap: the term or idea, and where the book needs it",
        "Suggestion: if the list gets long, start with what the first section needs"
      ],
      whatItTellsYou: [
        "A gap you can name in one line is one you can look up. If you can only say 'I don't get it', the scan needs one more look."
      ]
    },
    {
      id: "b4",
      title: "Wild phase: which way in?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 4,
      mine: true,
      why: "The wild phase: you build the fundamentals yourself, outside the book. There are two paths and you can combine them. You usually start with courses, because they know how to approach the topic.",
      how: [
        "Course or university materials: your usual first choice",
        "Deep dive with AI: the most complete for you, because you can stop at whatever you don't know",
        "Both: when a course misses a piece, discuss that piece with AI"
      ]
    },
    {
      id: "b5a",
      title: "Course or university materials",
      type: "resource",
      category: "lookup",
      column: "left",
      row: 5,
      mine: true,
      why: "Look for an online class or a university's course pages: notes, slides and exercises. Any university that covers it well is fine, not only the famous ones.",
      how: [
        "Course notes, slides and exercise sheets",
        "Video or visual explanations when they help",
        "Online platforms made for practising this concept"
      ],
      resources: ["course","video"]
    },
    {
      id: "b5b",
      title: "Deep dive with AI",
      type: "ai",
      category: "ai",
      column: "right",
      row: 5,
      mine: true,
      why: "Discuss the topic with AI and solve exercises as you go. A video keeps going whatever you know; with AI you can stop and say: I don't know that, let's discuss it first.",
      how: [
        "Start from your gap list, and from course material if you found some",
        "Ask for an explanation at your level, then an exercise",
        "Suggestion: check key claims against a course or the book"
      ],
      examplesPopup: "ai"
    },
    {
      id: "b6",
      title: "Experiment and solve exercises",
      type: "step",
      category: "think",
      column: "middle",
      row: 6,
      mine: true,
      why: "Practise the concept in an environment that fits the topic. A code sandbox is only for programming topics.",
      how: [
        "Programming: a sandbox or a small throwaway program",
        "Networking and other topics without code: draw the flows and diagrams on paper",
        "Online platforms and exercises made for the concept"
      ]
    },
    {
      id: "b7",
      title: "Comfortable enough for my sections?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 7,
      mine: true,
      why: "Enough means you can follow the sections you picked, not that you've mastered every prerequisite. This keeps preparation from becoming endless.",
      how: [
        "Suggestion: reread the first page of the section. If you don't stop at every term, go"
      ],
      whatItTellsYou: [
        "Yes: the wild phase gave you what these sections assume.",
        "Not yet: one specific point still doesn't click. That's what pause and pivot is for."
      ]
    },
    {
      id: "b7x",
      title: "Pause and pivot",
      type: "ai",
      category: "ai",
      column: "left",
      row: 8,
      mine: true,
      why: "Stop at the exact term or step that doesn't click, discuss it at your level, then go back to the material and the exercises.",
      how: [
        "Name the one thing that doesn't click",
        "Discuss only that, then return",
        "Suggestion: if the same point keeps coming back, try another explanation, like a course page or a video"
      ],
      examplesPopup: "ai"
    },
    {
      id: "b8",
      title: "Read my sections, at my pace",
      type: "deep-dive",
      category: "lookup",
      column: "middle",
      row: 8,
      mine: true,
      why: "Back to the book for depth. Read the sections you need at your own rhythm. The goal is to get what you need from each section, not to finish the book.",
      whatItTellsYou: [
        "A section that reads without constant stops means the wild phase covered what it assumes."
      ],
      resources: ["book"]
    },
    {
      id: "b9",
      title: "Take what matters from it",
      type: "step",
      category: "plan",
      column: "middle",
      row: 9,
      mine: true,
      why: "Pull out what you came for. Keep notes on new or interesting ideas, as you already do.",
      how: [
        "Suggestion: check you got it by explaining the section's main idea in your own words, or using it on an example"
      ]
    },
    {
      id: "b10",
      title: "Section done: what next?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 10,
      mine: true,
      why: "Work section by section. Trying to complete the whole book is the trap you described.",
      whatItTellsYou: [
        "Another section: you know which part of the book you need next.",
        "Done: you got what you came for, even if the book has more."
      ]
    },
    {
      id: "b11",
      title: "Optional: recognised certificate",
      type: "step",
      category: "check",
      column: "left",
      row: 11,
      mine: true,
      why: "Only if the concept matters for a real goal, like a promotion at work. It's never a condition for being done."
    },
    {
      id: "b12",
      title: "Got what I came for",
      type: "end",
      category: "start",
      column: "middle",
      row: 12,
      mine: true
    }
  ],
  connections: [
    {
      from: "b0",
      to: "b1",
      kind: "then",
      why: "Before reading, get a quick map of what the book covers and what it assumes."
    },
    {
      from: "b1",
      to: "b2",
      kind: "then",
      why: "With the map, compare what your sections assume with what you already know."
    },
    {
      from: "b2",
      to: "b8",
      kind: "yes",
      label: "ready",
      why: "Your sections assume nothing you're missing, so skip the wild phase and go straight to reading.",
      whatItTellsYou: "What these sections assume, you already have. The wild phase would only delay the reading."
    },
    {
      from: "b2",
      to: "b3",
      kind: "no",
      label: "gaps",
      why: "The scan showed concepts these sections assume. Write them down before you look for material.",
      whatItTellsYou: "These sections assume specific things you don't have yet. That's about this book's starting point, not your ability."
    },
    {
      from: "b3",
      to: "b4",
      kind: "then",
      why: "With a short list of gaps, choose how to build them: course materials, an AI dive, or both."
    },
    {
      from: "b4",
      to: "b5a",
      kind: "then",
      label: "course first",
      why: "Your usual first choice: a course already knows how to approach the topic and in what order."
    },
    {
      from: "b4",
      to: "b5b",
      kind: "then",
      label: "AI dive",
      why: "When there's no good course, or you want it at your level from the start, go straight to an AI dive."
    },
    {
      from: "b5a",
      to: "b5b",
      kind: "then",
      label: "combine",
      why: "Combine: when the course skips something you don't know, discuss that piece with AI, then go back to the course."
    },
    {
      from: "b5a",
      to: "b6",
      kind: "then",
      why: "With the course material, practise: do its exercises and try the concept yourself."
    },
    {
      from: "b5b",
      to: "b6",
      kind: "then",
      why: "Turn the discussion into practice: exercises and experiments as you go."
    },
    {
      from: "b6",
      to: "b7",
      kind: "then",
      why: "After practising, check whether you know enough to follow the sections you picked."
    },
    {
      from: "b7",
      to: "b8",
      kind: "yes",
      label: "comfortable",
      why: "You're comfortable enough with what these sections assume. Go back to the book.",
      whatItTellsYou: "The wild phase gave you what these sections need. More preparation now would delay the depth you came for."
    },
    {
      from: "b7",
      to: "b7x",
      kind: "no",
      label: "doesn't click",
      why: "One point still doesn't click. Stop on that exact point instead of pushing through it.",
      whatItTellsYou: "There's one specific point missing, not the whole topic. Naming it makes the fix short."
    },
    {
      from: "b7x",
      to: "b6",
      kind: "loop",
      label: "back to it",
      why: "With that point cleared, go back to the material and the exercises where you stopped."
    },
    {
      from: "b8",
      to: "b9",
      kind: "then",
      why: "As you read, pull out what the section gives you."
    },
    {
      from: "b8",
      to: "b3",
      kind: "loop",
      label: "missing piece",
      why: "Suggestion: a section assumes something you don't have yet. Add it to the gap list, fill only that gap, then come back to the section.",
      whatItTellsYou: "The scan missed one thing this section assumes. That's normal: some prerequisites only show up when you read closely."
    },
    {
      from: "b9",
      to: "b10",
      kind: "then",
      why: "With the section's value taken, decide whether you need another one."
    },
    {
      from: "b10",
      to: "b8",
      kind: "loop",
      label: "next section",
      why: "You need another section: read it the same way, at your pace.",
      whatItTellsYou: "You know which part of the book you need next."
    },
    {
      from: "b10",
      to: "b12",
      kind: "yes",
      label: "done",
      why: "You got what you came for. Stop, even if the book has more pages.",
      whatItTellsYou: "You took what you needed. The rest of the book stays there for later."
    },
    {
      from: "b10",
      to: "b11",
      kind: "then",
      label: "optional",
      why: "Only if this concept matters for a career goal: a recognised certificate can show it. Optional."
    },
    {
      from: "b11",
      to: "b12",
      kind: "then",
      why: "Certificate or not, you have the depth you came for."
    }
  ]
},

{
  id: "concept",
  name: "New concept",
  status: "draft",
  summary: "Course material first, own words, own example, explain it aloud.",
  steps: [
    {
      id: "c0",
      title: "New concept or topic",
      type: "start",
      category: "start",
      column: "middle",
      row: 0
    },
    {
      id: "c1",
      title: "Course material first",
      type: "resource",
      category: "lookup",
      column: "middle",
      row: 1,
      minutes: 20,
      why: "Skim headings, definitions, theorems. What question does this concept answer?",
      resources: ["course"]
    },
    {
      id: "c2",
      title: "Definitions in my words",
      type: "step",
      category: "understand",
      column: "middle",
      row: 2,
      minutes: 20,
      why: "Define every symbol. Ask why each condition is there."
    },
    {
      id: "c3",
      title: "Tiny example by hand",
      type: "step",
      category: "think",
      column: "middle",
      row: 3,
      minutes: 20,
      why: "Draw it. A small diagram beats rereading."
    },
    {
      id: "c4",
      title: "Explain it aloud, no notes",
      type: "step",
      category: "think",
      column: "middle",
      row: 4,
      minutes: 10,
      why: "Self-explanation. Doubles as interview practice."
    },
    {
      id: "c5",
      title: "Explain + solve a basic one?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 5
    },
    {
      id: "c6",
      title: "Self-test later, spaced",
      type: "step",
      category: "check",
      column: "middle",
      row: 6,
      why: "Recall from memory on a later day, not rereading."
    },
    {
      id: "c7",
      title: "Go to exercises",
      type: "go-to-flow",
      category: "link",
      column: "middle",
      row: 7,
      opensFlow: "leet"
    },
    {
      id: "g1x",
      title: "Locate the gap",
      type: "step",
      category: "understand",
      column: "right",
      row: 6,
      minutes: 5,
      why: "Write the exact sentence where it breaks."
    },
    {
      id: "g2x",
      title: "What's missing?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 7
    },
    {
      id: "g3x",
      title: "Learn the prerequisite",
      type: "step",
      category: "understand",
      column: "middle",
      row: 8,
      why: "Go back one level, then return."
    },
    {
      id: "g4x",
      title: "Second explanation",
      type: "resource",
      category: "lookup",
      column: "right",
      row: 8,
      minutes: 20,
      why: "A shallow article or one video. For research topics, a review paper's introduction.",
      resources: ["shallow","video","paper"]
    },
    {
      id: "g5x",
      title: "AI explains from my slides",
      type: "ai",
      category: "ai",
      column: "right",
      row: 9,
      minutes: 10,
      why: "Give your slides as the source and your own explanation to check.",
      examplesPopup: "ai"
    }
  ],
  connections: [
    {
      from: "c0",
      to: "c1",
      kind: "then",
      why: "Start from the course material, because it defines the concept the way your exam will."
    },
    {
      from: "c1",
      to: "c2",
      kind: "then",
      why: "You have the course's definitions. Rewrite them in your own words: that is where gaps show."
    },
    {
      from: "c2",
      to: "c3",
      kind: "then",
      why: "Definitions in your words are still abstract. A tiny example by hand shows whether they work on something real."
    },
    {
      from: "c3",
      to: "c4",
      kind: "then",
      why: "With definitions and an example, try to explain it aloud with no notes. That shows whether you understand it or only recognize it."
    },
    {
      from: "c4",
      to: "c5",
      kind: "then",
      why: "Check both signs: you can explain it, and you can solve a basic exercise."
    },
    {
      from: "c5",
      to: "c6",
      kind: "yes",
      label: "yes",
      why: "Yes to both: it works today. Spaced self-tests check that it stays."
    },
    {
      from: "c6",
      to: "c7",
      kind: "then",
      why: "Recall works on a later day: you're ready for the exercises."
    },
    {
      from: "c5",
      to: "g1x",
      kind: "no",
      label: "no",
      why: "Not yet: find the exact sentence where your explanation or the exercise breaks."
    },
    {
      from: "g1x",
      to: "g2x",
      kind: "then",
      why: "With the gap located, decide what kind of thing is missing."
    },
    {
      from: "g2x",
      to: "g3x",
      kind: "no",
      label: "prerequisite",
      why: "It relies on something you don't know yet. Go back one level."
    },
    {
      from: "g2x",
      to: "g4x",
      kind: "no",
      label: "intuition",
      why: "You know the parts but lack the intuition. A second explanation from another angle can give it."
    },
    {
      from: "g3x",
      to: "c2",
      kind: "loop",
      label: "return",
      why: "With the prerequisite in place, rewrite the definitions in your words again."
    },
    {
      from: "g4x",
      to: "c4",
      kind: "loop",
      label: "retry",
      why: "With the new angle, try explaining aloud again."
    },
    {
      from: "g4x",
      to: "g5x",
      kind: "no",
      label: "still stuck",
      why: "Still stuck: give AI your slides and your own explanation, so it corrects you from your course's source."
    },
    {
      from: "g5x",
      to: "c4",
      kind: "loop",
      label: "retry",
      why: "Corrected, try explaining aloud again without notes."
    }
  ]
},

{
  id: "proof",
  name: "Program proof",
  status: "draft",
  summary: "Spec, structure, invariant or induction, check every obligation.",
  steps: [
    {
      id: "p0",
      title: "Proof exercise",
      type: "start",
      category: "start",
      column: "middle",
      row: 0
    },
    {
      id: "p1",
      title: "Spec in my words",
      type: "step",
      category: "understand",
      column: "middle",
      row: 1,
      minutes: 10,
      why: "Pre and postcondition, tested on 2 concrete inputs.",
      resources: ["course"]
    },
    {
      id: "p2",
      title: "Shape of the code?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 2
    },
    {
      id: "p3",
      title: "Find the loop invariant",
      type: "step",
      category: "think",
      column: "left",
      row: 3,
      minutes: 20,
      why: "Generalize the postcondition (replace n by i). Trace a table of values."
    },
    {
      id: "p4",
      title: "Induction: base, IH, step",
      type: "step",
      category: "think",
      column: "middle",
      row: 3,
      minutes: 20
    },
    {
      id: "p5",
      title: "Work backwards (wp)",
      type: "step",
      category: "think",
      column: "right",
      row: 3,
      minutes: 15
    },
    {
      id: "p6",
      title: "Check every obligation",
      type: "step",
      category: "check",
      column: "middle",
      row: 4,
      how: [
        "Holds initially",
        "Maintained by the body",
        "Exit + invariant ⇒ post",
        "A variant for termination"
      ]
    },
    {
      id: "p7",
      title: "Holds? Dafny verifies?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 5
    },
    {
      id: "p8",
      title: "Write it clean",
      type: "step",
      category: "code",
      column: "middle",
      row: 6,
      why: "Plus one line on why it works."
    },
    {
      id: "p9",
      title: "Proved",
      type: "end",
      category: "start",
      column: "middle",
      row: 7
    },
    {
      id: "f1",
      title: "Which obligation fails?",
      type: "resource",
      category: "check",
      column: "right",
      row: 6,
      why: "Read the Dafny error. Add asserts to locate it.",
      resources: ["docs"]
    },
    {
      id: "f2",
      title: "Invariant false or weak?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 7
    },
    {
      id: "f4",
      title: "Strengthen it",
      type: "step",
      category: "think",
      column: "middle",
      row: 8,
      why: "Add the missing fact, often bounds."
    },
    {
      id: "f3",
      title: "Trace a run, fix it",
      type: "step",
      category: "check",
      column: "right",
      row: 8
    },
    {
      id: "f5",
      title: "Ask: is my invariant right?",
      type: "ai",
      category: "ai",
      column: "right",
      row: 9,
      minutes: 10,
      why: "A check of your invariant, not a full proof.",
      examplesPopup: "ai"
    }
  ],
  connections: [
    {
      from: "p0",
      to: "p1",
      kind: "then",
      why: "A proof is about a specification, so make sure you know exactly what is promised first."
    },
    {
      from: "p1",
      to: "p2",
      kind: "then",
      why: "With the spec clear and tested on inputs, look at the shape of the code. It decides the proof technique."
    },
    {
      from: "p2",
      to: "p3",
      kind: "then",
      label: "loop",
      why: "A loop: the proof hinges on a loop invariant."
    },
    {
      from: "p2",
      to: "p4",
      kind: "then",
      label: "recursion",
      why: "Recursion: the proof follows the recursion by induction."
    },
    {
      from: "p2",
      to: "p5",
      kind: "then",
      label: "straight",
      why: "Straight-line code: work backwards from the postcondition."
    },
    {
      from: "p3",
      to: "p6",
      kind: "then",
      why: "With a candidate invariant, check each proof obligation it creates."
    },
    {
      from: "p4",
      to: "p6",
      kind: "then",
      why: "With base case, hypothesis and step written, check that each obligation really holds."
    },
    {
      from: "p5",
      to: "p6",
      kind: "then",
      why: "With the weakest precondition computed, check that it follows from what you're given."
    },
    {
      from: "p6",
      to: "p7",
      kind: "then",
      why: "Check the result: does every obligation hold, and does Dafny verify it?"
    },
    {
      from: "p7",
      to: "p8",
      kind: "yes",
      label: "yes",
      why: "Verified: write it cleanly, with one line on why it works."
    },
    {
      from: "p8",
      to: "p9",
      kind: "then",
      why: "Written up: proved."
    },
    {
      from: "p7",
      to: "f1",
      kind: "no",
      label: "no",
      why: "It doesn't verify. Find which obligation fails before changing anything."
    },
    {
      from: "f1",
      to: "f2",
      kind: "then",
      why: "With the failing obligation located, decide whether the invariant is false or just too weak."
    },
    {
      from: "f2",
      to: "f4",
      kind: "no",
      label: "weak",
      why: "True but too weak: it doesn't carry enough information. Add the missing fact."
    },
    {
      from: "f2",
      to: "f3",
      kind: "no",
      label: "false",
      why: "False: some run breaks it. Trace a run to see where, and fix it."
    },
    {
      from: "f4",
      to: "p6",
      kind: "loop",
      label: "recheck",
      why: "Strengthened: check every obligation again, since the new fact must also be maintained."
    },
    {
      from: "f3",
      to: "p6",
      kind: "loop",
      label: "recheck",
      why: "Fixed: check every obligation again."
    },
    {
      from: "f3",
      to: "f5",
      kind: "no",
      label: "still fails",
      why: "Still failing after tracing: ask AI to check your invariant, not to write the proof."
    },
    {
      from: "f5",
      to: "p6",
      kind: "loop",
      label: "recheck",
      why: "With the check done, go back through the obligations yourself."
    }
  ]
},

{
  id: "manga",
  name: "Manga panel",
  status: "confirmed",
  summary: "Your process: sketch, check the feeling, polish details, map shadows in pencil, then ink.",
  steps: [
    {
      id: "m0",
      title: "Draw a rough sketch",
      type: "start",
      category: "start",
      column: "middle",
      row: 0,
      mine: true,
      why: "Sketch how you see the panel first. This rough graph captures the whole picture before you judge it. Start with your own attempt, not with references."
    },
    {
      id: "m1",
      title: "Does it convey my emotion?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 1,
      mine: true,
      why: "Does the whole picture express what you want to feel? This check comes before polishing hands, clothes or other small parts."
    },
    {
      id: "m2",
      title: "References, videos or self-pose",
      type: "resource",
      category: "lookup",
      column: "right",
      row: 2,
      mine: true,
      why: "If the rough sketch does not satisfy you, seek support for what is missing, then sketch again.",
      how: [
        "Look for a suitable visual reference online",
        "Use a video or tutorial if the technique is unclear",
        "If no reference fits the specific pose, pose yourself and make your own reference"
      ]
    },
    {
      id: "m3",
      title: "Do any details need polish?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 3,
      mine: true,
      why: "The emotion already works: keep the overall shape and composition. Judge only whether a specific part needs improvement. Polishing is not mandatory."
    },
    {
      id: "m4",
      title: "Try myself or look around",
      type: "step",
      category: "think",
      column: "right",
      row: 4,
      mine: true,
      why: "Try improving the chosen detail directly, or observe something around the room. Keep the overall picture and emotion that already work.",
      how: [
        "This can be clothes, hands, furniture or a prop",
        "For example: a computer, cup, headphones, book or camera"
      ]
    },
    {
      id: "m4a",
      title: "Enough to draw it better?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 5,
      mine: true,
      why: "Can your own attempt or a nearby object show you how to improve this specific detail? If not, find an online reference."
    },
    {
      id: "m4b",
      title: "Find online references",
      type: "resource",
      category: "lookup",
      column: "middle",
      row: 6,
      mine: true,
      why: "Look for a reference for the particular object or detail you cannot improve yet, especially when it is not available around you."
    },
    {
      id: "m4c",
      title: "Draw the improved detail",
      type: "step",
      category: "think",
      column: "right",
      row: 7,
      mine: true,
      why: "Use your own understanding, your surroundings or the online reference to redraw the detail in the sketch. Preserve its place in the successful whole picture."
    },
    {
      id: "m4d",
      title: "Satisfied with the details?",
      type: "decision",
      category: "decide",
      column: "right",
      row: 8,
      mine: true,
      why: "If something is still not good enough, repeat the polishing loop for that detail or another one. When satisfied, the pencil sketch is ready for mapping shadow areas before inking."
    },
    {
      id: "mshadow",
      title: "Map shadow areas",
      type: "step",
      category: "think",
      column: "middle",
      row: 9,
      mine: true,
      why: "Still using pencil, mark the areas you will render in ink. Plan solid-black shadows and areas of lighter, hatched shading to give the drawing volume and 3D depth.",
      how: [
        "Mark the shadow areas to fill with solid black ink",
        "Mark partial-shadow areas with lines as guides for hatching",
        "This is pencil planning: the inking comes next"
      ]
    },
    {
      id: "m5",
      title: "Inking",
      type: "end",
      category: "start",
      column: "middle",
      row: 10,
      mine: true,
      why: "Ink the completed pencil drawing using your shadow map: fill the planned solid-black areas and render the lighter shaded areas with hatching. Preserve the feeling and details established in the sketch."
    }
  ],
  connections: [
    {
      from: "m0",
      to: "m1",
      kind: "then",
      why: "Your own rough sketch comes first. Now judge whether the whole picture conveys the emotion you intended, not whether every detail is polished."
    },
    {
      from: "m1",
      to: "m2",
      kind: "no",
      label: "not yet",
      why: "The feeling is not there yet. References, tutorials or your own pose can help you work out what the next sketch needs; more detail alone is not the goal."
    },
    {
      from: "m2",
      to: "m0",
      kind: "loop",
      label: "sketch again",
      why: "Use what the reference or technique revealed to redraw your rough sketch, then check its emotion again."
    },
    {
      from: "m1",
      to: "m3",
      kind: "yes",
      label: "yes: keep shape",
      why: "The intended emotion comes through. Keep the overall shape and composition; only now consider whether individual details need attention."
    },
    {
      from: "m3",
      to: "m4",
      kind: "yes",
      label: "yes",
      why: "A particular part needs improvement. Work on that part, using a focused reference when needed, without replacing the successful whole picture."
    },
    {
      from: "m3",
      to: "mshadow",
      kind: "then",
      label: "no polish needed",
      why: "No detail needs polishing. Keep the successful pencil sketch and map its shadow areas; there is no compulsory detail-polishing pass."
    },
    {
      from: "m4",
      to: "m4a",
      kind: "then",
      why: "First try the detail yourself or look at something in the room. Decide whether that gives you enough to draw it better."
    },
    {
      from: "m4a",
      to: "m4c",
      kind: "yes",
      label: "yes",
      why: "Your own attempt or observation is enough: draw the improved detail without an unnecessary online search."
    },
    {
      from: "m4a",
      to: "m4b",
      kind: "no",
      label: "need reference",
      why: "You still need help with the detail, or the object is not around you. Find a focused reference online."
    },
    {
      from: "m4b",
      to: "m4c",
      kind: "then",
      why: "Bring the reference back into the drawing: use it to improve the particular detail in your sketch."
    },
    {
      from: "m4c",
      to: "m4d",
      kind: "then",
      why: "After drawing the improved detail, judge whether the details now satisfy you while the whole picture still conveys the emotion."
    },
    {
      from: "m4d",
      to: "m4",
      kind: "loop",
      label: "not yet",
      why: "Not satisfied yet: repeat the polishing loop for this detail or another one, starting with your own attempt or observation."
    },
    {
      from: "m4d",
      to: "mshadow",
      kind: "yes",
      label: "yes",
      why: "Satisfied: the pencil sketch has the feeling and details you want. Before inking, mark where solid black and lighter hatched shading will go."
    },
    {
      from: "mshadow",
      to: "m5",
      kind: "then",
      why: "The pencil shadow map now distinguishes solid-black fills from lighter hatched areas. Use that plan during inking to give the drawing depth."
    }
  ]
},

{
  id: "os",
  name: "Operating Systems",
  status: "draft",
  summary: "Slides, then hands-on with man pages, deep dives only with time.",
  steps: [
    {
      id: "o0",
      title: "OS topic, e.g. fork",
      type: "start",
      category: "start",
      column: "middle",
      row: 0
    },
    {
      id: "o1",
      title: "Course slides + lecture",
      type: "resource",
      category: "lookup",
      column: "middle",
      row: 1,
      minutes: 45,
      resources: ["course"]
    },
    {
      id: "o2",
      title: "Slides clear enough?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 2
    },
    {
      id: "o3",
      title: "Second explanation",
      type: "resource",
      category: "lookup",
      column: "right",
      row: 3,
      minutes: 30,
      resources: ["shallow","video"]
    },
    {
      id: "o4",
      title: "man page + tiny C test",
      type: "step",
      category: "code",
      column: "middle",
      row: 4,
      minutes: 30,
      why: "Predict the output first.",
      example: "fork(2) and wait(2): how many lines does the program print, in what order?",
      resources: ["code"]
    },
    {
      id: "o5",
      title: "Course exercises",
      type: "step",
      category: "check",
      column: "middle",
      row: 5,
      minutes: 45,
      resources: ["course"]
    },
    {
      id: "o6",
      title: "Can I solve them?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 6
    },
    {
      id: "o7",
      title: "AI quizzes me on slides",
      type: "ai",
      category: "ai",
      column: "right",
      row: 7,
      minutes: 15,
      examplesPopup: "ai"
    },
    {
      id: "o8",
      title: "Time and curiosity left?",
      type: "decision",
      category: "decide",
      column: "middle",
      row: 7
    },
    {
      id: "o10",
      title: "Deep dive: OSTEP, xv6",
      type: "deep-dive",
      category: "lookup",
      column: "left",
      row: 8,
      minutes: 60,
      why: "After the fundamentals, not under deadline.",
      resources: ["book","paper"]
    },
    {
      id: "o9",
      title: "Topic done",
      type: "end",
      category: "start",
      column: "middle",
      row: 8
    }
  ],
  connections: [
    {
      from: "o0",
      to: "o1",
      kind: "then",
      why: "Start with the course slides and lecture, because they set what you need to know."
    },
    {
      from: "o1",
      to: "o2",
      kind: "then",
      why: "After the slides, judge whether they were clear enough to try things."
    },
    {
      from: "o2",
      to: "o4",
      kind: "yes",
      label: "yes",
      why: "Clear enough: confirm it hands-on with the man page and a tiny C test."
    },
    {
      from: "o2",
      to: "o3",
      kind: "no",
      label: "no",
      why: "Not clear: a second explanation first, so the hands-on test has something to confirm."
    },
    {
      from: "o3",
      to: "o4",
      kind: "then",
      why: "With the second explanation, test it: predict, then run a tiny C program."
    },
    {
      from: "o4",
      to: "o5",
      kind: "then",
      why: "The behaviour is confirmed on a real system. Now apply it to the course exercises."
    },
    {
      from: "o5",
      to: "o6",
      kind: "then",
      why: "Check whether you can actually solve them."
    },
    {
      from: "o6",
      to: "o8",
      kind: "yes",
      label: "yes",
      why: "You can: the course part is covered. Decide whether you have time for more."
    },
    {
      from: "o6",
      to: "o7",
      kind: "no",
      label: "no",
      why: "You can't yet: have AI quiz you on the slides to find which part is missing."
    },
    {
      from: "o7",
      to: "o5",
      kind: "loop",
      label: "retry",
      why: "With the gap found, try the exercises again."
    },
    {
      from: "o8",
      to: "o9",
      kind: "then",
      label: "no",
      why: "No time or curiosity left: the course part is done, so stop here."
    },
    {
      from: "o8",
      to: "o10",
      kind: "yes",
      label: "yes",
      why: "Time and curiosity left: go deeper with OSTEP or xv6."
    },
    {
      from: "o10",
      to: "o9",
      kind: "then",
      why: "After the deep dive: topic done."
    }
  ]
}
];
