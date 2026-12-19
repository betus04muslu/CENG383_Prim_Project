// prim.js - step 2: read the graph and build an adjacency list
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

// Adjacency list: adj[u] = list of [neighbour, weight]
const adj = [];
for (let i = 0; i < n; i++) {
  adj.push([]);
}
for (const [u, v, w] of edges) {
  adj[u].push([v, w]); // edge u -> v
  adj[v].push([u, w]); // the graph is undirected, so also v -> u
}

console.log("neighbours of 0:", adj[0]);
console.log("neighbours of 3:", adj[3]);
console.log("neighbours of 4:", adj[4]);