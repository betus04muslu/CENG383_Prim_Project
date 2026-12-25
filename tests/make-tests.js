// make-tests.js - writes the test graphs T2-T10 from Appendix A of the handout
// Run: node tests/make-tests.js
const fs = require("fs");
const path = require("path");

// T2-T8: copied from the handout ("n m" first, then "u v w" lines)
const small = {
  T2: [
    "5 7",
    "0 1 2",
    "0 2 6",
    "1 2 3",
    "1 3 8",
    "2 3 5",
    "2 4 7",
    "3 4 9",
  ],
  T3: [
    "10 18",
    "0 1 7",
    "0 2 4",
    "0 3 9",
    "1 3 3",
    "2 3 6",
    "1 4 12",
    "3 4 5",
    "3 5 8",
    "2 5 13",
    "4 6 10",
    "5 6 2",
    "4 7 14",
    "6 7 11",
    "6 8 15",
    "5 8 16",
    "7 9 1",
    "8 9 17",
    "6 9 18",
  ],
  T4: [
    "5 8",
    "0 1 9",
    "0 2 5",
    "0 3 2",
    "1 3 6",
    "1 4 5",
    "2 3 4",
    "2 4 5",
    "3 4 4",
  ],
  T5: [
    "1 0",
  ],
  T6: [
    "6 6",
    "0 1 3",
    "1 2 1",
    "0 2 2",
    "3 4 4",
    "4 5 6",
    "3 5 5",
  ],
  T7: [
    "4 5",
    "0 1 1",
    "1 2 1",
    "2 3 1",
    "3 0 1",
    "0 2 1",
  ],
  T8: [
    "4 5",
    "0 1 -2",
    "1 2 3",
    "2 3 -1",
    "0 3 4",
    "0 2 0",
  ],
};

// T9 and T10: generated with the rule in the handout.
// For every i and every step d: if j = i + d < n, add edge i j w
// with w = ((i + 1) * (j + 3)) mod M + 1
function generate(n, steps, M) {
  const lines = [];
  for (let i = 0; i < n; i++) {
    for (const d of steps) {
      const j = i + d;
      if (j < n) {
        const w = (((i + 1) * (j + 3)) % M) + 1;
        lines.push(i + " " + j + " " + w);
      }
    }
  }
  return [n + " " + lines.length, ...lines];
}

function save(name, lines) {
  fs.writeFileSync(path.join(__dirname, name + ".txt"), lines.join("\n") + "\n");
  console.log(name + ".txt written, first line: " + lines[0]);
}

for (const name in small) save(name, small[name]);
save("T9", generate(1000, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 101));
save("T10", generate(100000, [1, 7], 1009));
