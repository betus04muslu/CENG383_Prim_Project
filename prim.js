// prim.js - step 1: read a graph file in the course format
const fs = require("fs");

const fileName = process.argv[2];
const text = fs.readFileSync(fileName, "utf8");
const numbers = text.trim().split(/\s+/).map(Number);

const n = numbers[0];
const m = numbers[1];

const edges = [];
for (let i = 0; i < m; i++) {
  const u = numbers[2 + 3 * i];
  const v = numbers[3 + 3 * i];
  const w = numbers[4 + 3 * i];
  edges.push([u, v, w]);
}

console.log("n =", n, "m =", m);
console.log("edges read:", edges.length);
console.log("first edge:", edges[0]);