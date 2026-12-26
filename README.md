# Betül's Shopping System

An app that teaches minimum spanning trees and Prim's algorithm to a beginner.
An online shop has 10 stores and wants to connect them with the cheapest delivery roads.

CENG383 Project, Çankaya University, December 2026.

**Team:** Betül Muslu (202311054), working alone

## Run the app

No installation is needed. Double-click `index.html`, or open it in Google Chrome.

The app has six stages. The next stage opens when the check of the current stage is solved.
To open all stages at once (for the teacher), add `#all` to the address:

    file:///C:/CENG383_Prim_Project/index.html#all

The button at the top right changes the language (English / Turkish).
Everything also works with the keyboard: Tab to move, Enter or Space to choose.

## Test mode (without the user interface)

Needs [Node.js](https://nodejs.org). In the project folder:

    node prim.js tests/T1.txt

Output:

    weight 24 edges 6 connected yes

## Run all tests

    node tests/run-tests.js

This runs T1-T10 from the handout and our own tests T11 and T12, and saves the
output in `tests/results.txt`.

The graph files are already in `tests/`. To write T2-T12 again: `node tests/make-tests.js`.
The priority queue has its own small test: `node tests/heap-test.js`.

## Files

| File | What it does |
|---|---|
| `prim-core.js` | The Prim core: `MinHeap`, `parseGraph`, `buildAdj`, `prim`, `recordSteps`. No screen code. |
| `prim.js` | Test mode: reads a graph file and prints one line |
| `index.html`, `style.css` | The page and its look |
| `app.js` | Language, stage tabs, drawing of graphs, questions |
| `stages.js` | The six teaching stages |
| `tests/` | Graph files, test programs and `results.txt` |
| `evidence/` | Screenshots for the prompt log and the report |

Every result in the app comes from `prim()` in `prim-core.js`.

## AI tools used

- **Claude (claude.ai), Claude Opus 5.5 and Claude Opus 5.6:** code, teaching text, tests and debugging
- **ChatGPT:** one question about a graph concept

The prompt log and the links to the conversations are in the report.

## Libraries

No external libraries. The colours are based on the Okabe-Ito palette, which is made for colour-blind readers.
