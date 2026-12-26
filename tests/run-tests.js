// run-tests.js - runs prim.js on every test graph and compares with the expected output
// Run: node tests/run-tests.js   (the output is also saved in tests/results.txt)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

// Expected output for each test (T1-T10 from the handout)
const expected = {
  T1: "weight 24 edges 6 connected yes",
  T2: "weight 17 edges 4 connected yes",
  T3: "weight 55 edges 9 connected yes",
  T4: "weight 15 edges 4 connected yes",
  T5: "weight 0 edges 0 connected yes",
  T6: "weight 12 edges 4 connected no",
  T7: "weight 3 edges 3 connected yes",
  T8: "weight -3 edges 3 connected yes",
  T9: "weight 6995 edges 999 connected yes",
  T10: "weight 26733205 edges 99999 connected yes",
  // our own tests (see make-tests.js for the reason of each)
  T11: "weight 48 edges 9 connected yes",
  T12: "weight 9 edges 3 connected yes",
};

const primFile = path.join(__dirname, "..", "prim.js");
const lines = [];
let passed = 0;
const names = Object.keys(expected);

for (const name of names) {
  const graphFile = path.join(__dirname, name + ".txt");
  const begin = Date.now();
  let output;
  try {
    output = execFileSync(process.execPath, [primFile, graphFile], { encoding: "utf8" }).trim();
  } catch (error) {
    output = "ERROR (is " + name + ".txt in the tests folder?)";
  }
  const ms = Date.now() - begin;
  const ok = output === expected[name];
  if (ok) passed++;
  lines.push((ok ? "PASS " : "FAIL ") + name.padEnd(4) + output + "  (" + ms + " ms)");
  if (!ok) lines.push("     expected: " + expected[name]);
}

lines.push(passed + " of " + names.length + " tests passed");
console.log(lines.join("\n"));
fs.writeFileSync(path.join(__dirname, "results.txt"), lines.join("\n") + "\n");
