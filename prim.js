// prim.js - test mode: node prim.js <file>
const fs = require("fs");
const { parseGraph, buildAdj, prim } = require("./prim-core.js");

const fileName = process.argv[2];
if (!fileName) {
  console.log("Usage: node prim.js <graph file>");
  process.exit(1);
}

const { n, edges } = parseGraph(fs.readFileSync(fileName, "utf8"));
const result = prim(n, buildAdj(n, edges), 0);

console.log(
  "weight " + result.total +
  " edges " + result.treeEdges.length +
  " connected " + (result.connected ? "yes" : "no")
);
