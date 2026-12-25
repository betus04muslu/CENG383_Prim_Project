// heap-test.js - checks that MinHeap gives the pairs back from small to large
const { MinHeap } = require("../prim-core.js");

const heap = new MinHeap();
heap.push([7, 4]);
heap.push([3, 2]);
heap.push([9, 5]);
heap.push([4, 1]);
heap.push([3, 6]);

const result = [];
while (heap.size() > 0) {
  const [key, vertex] = heap.pop();
  result.push("(" + key + "," + vertex + ")");
}

const got = result.join(" ");
const expected = "(3,2) (3,6) (4,1) (7,4) (9,5)";
console.log("got:     ", got);
console.log("expected:", expected);
console.log(got === expected ? "PASS" : "FAIL");
