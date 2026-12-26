// prim-core.js - the algorithm part of the project (no screen code here)

// MinHeap: a priority queue of [key, vertex] pairs.
// The pair with the smallest key is always at items[0].
class MinHeap {
  constructor() {
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  // true if pair a must come out before pair b
  // (smaller key first; if the keys are equal, smaller vertex first)
  less(a, b) {
    if (a[0] !== b[0]) return a[0] < b[0];
    return a[1] < b[1];
  }

  swap(i, j) {
    const temp = this.items[i];
    this.items[i] = this.items[j];
    this.items[j] = temp;
  }

  // Add a pair at the end, then move it up while it is smaller than its parent.
  push(pair) {
    this.items.push(pair);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.less(this.items[i], this.items[parent])) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  // Remove and return the smallest pair.
  // The last pair goes to the top, then moves down to its place.
  pop() {
    const smallest = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let min = i;
        if (left < this.items.length && this.less(this.items[left], this.items[min])) min = left;
        if (right < this.items.length && this.less(this.items[right], this.items[min])) min = right;
        if (min === i) break;
        this.swap(i, min);
        i = min;
      }
    }
    return smallest;
  }
}

// Read a graph in the course format: "n m", then m lines "u v w".
function parseGraph(text) {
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
  return { n, edges };
}

// Adjacency list: adj[u] = list of [neighbour, weight]
function buildAdj(n, edges) {
  const adj = [];
  for (let i = 0; i < n; i++) {
    adj.push([]);
  }
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]); // edge u -> v
    adj[v].push([u, w]); // the graph is undirected, so also v -> u
  }
  return adj;
}

// Prim's algorithm with a priority queue.
// key[v]    = weight of the cheapest known edge from the tree to v
// parent[v] = the tree vertex at the other end of that edge
// onStep    = optional function; the app uses it to see every step.
// The marks @start, @take, @skip and @look tell the app which lines
// belong to which step, so it can highlight them.
function prim(n, adj, start = 0, onStep = null) {
  const inTree = new Array(n).fill(false);
  const key = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);
  const treeEdges = [];
  let total = 0;
  let components = 0;
  let pq = null;

  // Step recorder: gives a copy of the current state to onStep.
  function step(type, u, k) {
    if (onStep === null) return;
    onStep({
      type, u, k, total,
      inTree: [...inTree], key: [...key], parent: [...parent], treeEdges: [...treeEdges],
      queue: [...pq.items].sort((a, b) => (pq.less(a, b) ? -1 : 1)),
    });
  }

  // Grow one tree from vertex s.
  function growTree(s) {
    components++;
    pq = new MinHeap(); // @start
    key[s] = 0; // @start
    pq.push([0, s]); // @start
    step("start", s, 0);

    while (pq.size() > 0) {
      const [k, u] = pq.pop(); // @take @skip
      if (inTree[u]) { // @skip
        step("skip", u, k);
        continue; // stale entry: u is already in the tree @skip
      }

      inTree[u] = true; // @take
      if (parent[u] !== -1) { // @take
        treeEdges.push([parent[u], u, k]); // @take
        total += k; // @take
      }
      step("take", u, k);

      for (const [v, w] of adj[u]) { // @look
        if (!inTree[v] && w < key[v]) { // @look
          key[v] = w; // @look
          parent[v] = u; // @look
          pq.push([w, v]); // @look
        }
      }
      step("look", u, k);
    }
  }

  if (n > 0) growTree(start);
  // Vertices that were not reached are in another component:
  // grow a new tree there (minimum spanning forest).
  for (let s = 0; s < n; s++) {
    if (!inTree[s]) growTree(s);
  }

  return { total, treeEdges, connected: components <= 1 };
}

// Run Prim and return the list of all its steps.
function recordSteps(n, adj, start) {
  const steps = [];
  prim(n, adj, start, (state) => steps.push(state));
  return steps;
}

// Node.js needs this line to share the code with other files.
if (typeof module !== "undefined") {
  module.exports = { MinHeap, parseGraph, buildAdj, prim, recordSteps };
}
