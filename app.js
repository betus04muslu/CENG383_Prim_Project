// app.js - the frame of the app: language, stage tabs, graph drawing, questions.
// It contains no algorithm: everything about Prim is in prim-core.js.

// ---------- language ----------
let lang = "en";
// T("English", "Türkçe") returns the text in the chosen language
function T(en, tr) {
  return lang === "tr" ? tr : en;
}

// ---------- small helper to create page elements ----------
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const name in props) {
    if (name === "html") node.innerHTML = props[name];
    else if (name.startsWith("on")) node.addEventListener(name.slice(2), props[name]);
    else if (name in node) node[name] = props[name];
    else node.setAttribute(name, props[name]);
  }
  node.append(...children);
  return node;
}

// ---------- the store map ----------
// Our own graph: 10 stores and 17 roads, with a different cost for every road.
const MAP_TEXT = `10 17
0 1 11
0 2 10
1 2 4
1 3 7
1 5 2
2 5 17
2 4 3
3 5 6
3 7 13
5 7 5
5 6 16
4 6 14
4 8 8
6 8 15
6 9 1
7 9 9
8 9 12`;
const MAP = parseGraph(MAP_TEXT); // parseGraph is in prim-core.js
MAP.adj = buildAdj(MAP.n, MAP.edges);

// x, y = place on the screen; up = the name is written above the circle
const STORES = [
  { en: "Books", tr: "Kitap", x: 65, y: 230 },
  { en: "Shoes", tr: "Ayakkabı", x: 215, y: 80, up: true },
  { en: "Toys", tr: "Oyuncak", x: 215, y: 380 },
  { en: "Phones", tr: "Telefon", x: 395, y: 80, up: true },
  { en: "Clothes", tr: "Giyim", x: 395, y: 380 },
  { en: "Food", tr: "Gıda", x: 395, y: 230 },
  { en: "Garden", tr: "Bahçe", x: 580, y: 230, up: true },
  { en: "Sports", tr: "Spor", x: 580, y: 80, up: true },
  { en: "Furniture", tr: "Mobilya", x: 580, y: 380 },
  { en: "Cosmetics", tr: "Kozmetik", x: 735, y: 230 },
];
function storeName(v) {
  return v + " " + T(STORES[v].en, STORES[v].tr);
}

// ---------- drawing a graph ----------
// g = { n, edges }, places = [{x, y, en, tr, up}]
// options: weights, nodeClass(v), edgeClass(i), onNode(v), onEdge(i), width, height, label
function drawGraph(box, g, places, options) {
  // remember which item had the keyboard focus, because we draw everything again
  const active = box.contains(document.activeElement) ? document.activeElement.id : null;
  const parts = [];
  const prefix = options.id;

  g.edges.forEach(([u, v, w], i) => {
    const a = places[u], b = places[v];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const click = options.onEdge
      ? `tabindex="0" role="button" aria-label="${T("Road", "Yol")} ${u}-${v}${options.weights ? ", " + T("cost", "maliyet") + " " + w : ""}" ` +
        `aria-pressed="${options.edgeClass(i) !== ""}"` : "";
    const line = `x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"`;
    parts.push(
      `<g id="${prefix}-e${i}" class="edge ${options.edgeClass ? options.edgeClass(i) : ""} ${options.onEdge ? "clickable" : ""}" ${click}>` +
      `<line ${line}/>` + (options.onEdge ? `<line class="hit" ${line}/>` : "") +
      (options.weights ? `<rect x="${mx - 18}" y="${my - 14}" width="36" height="28" rx="6"/><text x="${mx}" y="${my + 6}">${w}</text>` : "") +
      `</g>`);
  });
  for (let v = 0; v < g.n; v++) {
    const p = places[v];
    const click = options.onNode
      ? `tabindex="0" role="button" aria-label="${T("Store", "Mağaza")} ${v} ${T(p.en, p.tr)}" aria-pressed="${options.nodeClass(v) !== ""}"` : "";
    parts.push(
      `<g id="${prefix}-v${v}" class="node ${options.nodeClass ? options.nodeClass(v) : ""} ${options.onNode ? "clickable" : ""}" ${click}>` +
      `<circle cx="${p.x}" cy="${p.y}" r="24"/><text class="num" x="${p.x}" y="${p.y + 7}">${v}</text>` +
      (p.en ? `<text class="name" x="${p.x}" y="${p.up ? p.y - 35 : p.y + 46}">${T(p.en, p.tr)}</text>` : "") +
      `</g>`);
  }
  box.innerHTML =
    `<svg viewBox="0 0 ${options.width || 800} ${options.height || 460}" role="group" aria-label="${options.label}">${parts.join("")}</svg>`;

  // mouse click, Enter or Space on a road or a store
  function connect(id, action) {
    const item = box.querySelector("#" + id);
    item.addEventListener("click", action);
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        action();
      }
    });
  }
  if (options.onEdge) g.edges.forEach((_, i) => connect(prefix + "-e" + i, () => options.onEdge(i)));
  if (options.onNode) for (let v = 0; v < g.n; v++) connect(prefix + "-v" + v, () => options.onNode(v));
  if (active) {
    const again = box.querySelector("#" + active);
    if (again) again.focus();
  }
}

// ---------- looking at a set of chosen roads ----------
// Returns the groups of connected stores and the roads that are part of a cycle.
function inspectRoads(n, edges, chosen) {
  // the group of every vertex when only the roads in "list" are used
  function groupsWith(list) {
    const group = Array.from({ length: n }, (_, v) => v);
    for (const i of list) {
      const from = group[edges[i][0]], to = group[edges[i][1]];
      if (from !== to) {
        for (let v = 0; v < n; v++) if (group[v] === from) group[v] = to;
      }
    }
    return group;
  }
  const list = [...chosen];
  const groupCount = new Set(groupsWith(list)).size;
  // a road is in a cycle if its two ends stay connected without it
  const cycle = new Set(list.filter((i) => {
    const group = groupsWith(list.filter((other) => other !== i));
    return group[edges[i][0]] === group[edges[i][1]];
  }));
  const cost = list.reduce((sum, i) => sum + edges[i][2], 0);
  return { groupCount, cycle, cost, isTree: groupCount === 1 && cycle.size === 0 };
}

// ---------- checks (questions) ----------
const tries = {};         // tries[checkId] = number of wrong answers before the right one
const passed = new Set(); // checkIds that are answered correctly
function record(id, ok) {
  if (passed.has(id)) return;
  if (!(id in tries)) tries[id] = 0;
  if (ok) passed.add(id);
  else tries[id]++;
  updateFrame();
}

function showFeedback(box, ok, text) {
  box.className = "feedback " + (ok ? "good" : "bad");
  box.textContent = (ok ? "✓ " : "✗ ") + text;
  box.scrollIntoView({ block: "nearest" }); // do not leave it behind the bottom bar
}

// A multiple-choice question. Every option has its own explanation ("why").
const chosenOption = {};
function choiceQuestion(id, question, options) {
  const message = el("div", { className: "feedback", role: "status" });
  const list = el("div", { className: "options" });
  function show() {
    const i = chosenOption[id];
    if (i !== undefined) showFeedback(message, options[i].ok, options[i].why);
    [...list.children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  }
  options.forEach((option, i) => {
    list.append(el("button", {
      type: "button",
      textContent: option.text,
      onclick: () => {
        chosenOption[id] = i;
        record(id, option.ok);
        if (STAGES[current].afterAnswer) STAGES[current].afterAnswer(); // redraws the result table
        show();
      },
    }));
  });
  show();
  return el("div", {}, el("p", { html: question }), list, message);
}

// ---------- stages ----------
const STAGES = []; // filled in stages.js: { title: [en, tr], checks: [ids], render(box) }
let current = 0;
// Opening index.html#all unlocks every stage (for the teacher and for testing).
const unlockAll = location.hash === "#all";

function stageDone(i) {
  return STAGES[i].checks.every((id) => passed.has(id));
}
function stageOpen(i) {
  for (let k = 0; k < i; k++) if (!stageDone(k)) return unlockAll;
  return true;
}

function updateFrame() {
  const tabs = document.getElementById("tabs");
  tabs.replaceChildren(...STAGES.map((stage, i) => {
    const tab = el("button", {
      type: "button",
      textContent: (stageDone(i) ? "✓ " : "") + (i + 1) + ". " + T(...stage.title),
      disabled: !stageOpen(i),
      onclick: () => goTo(i),
    });
    if (i === current) tab.setAttribute("aria-current", "step");
    return tab;
  }));
  const last = current === STAGES.length - 1;
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  prev.textContent = T("← Previous stage", "← Önceki aşama");
  prev.disabled = current === 0;
  next.textContent = T("Next stage →", "Sonraki aşama →");
  next.disabled = last || !stageOpen(current + 1);
  document.getElementById("hint").textContent = stageDone(current)
    ? T("Stage complete.", "Aşama tamamlandı.")
    : T("Finish the check to continue.", "Devam etmek için soruyu tamamla.");
  document.getElementById("lang").textContent = T("Türkçe", "English");
  document.documentElement.lang = lang;
}

function renderStage() {
  const box = document.getElementById("stage");
  box.classList.toggle("wide", STAGES[current].wide === true);
  box.replaceChildren(el("h2", { textContent: (current + 1) + ". " + T(...STAGES[current].title) }));
  STAGES[current].render(box);
  updateFrame();
}
function goTo(i) {
  current = i;
  renderStage();
  window.scrollTo(0, 0);
  document.getElementById("stage").focus();
}

function start() {
  document.getElementById("lang").onclick = () => { lang = lang === "en" ? "tr" : "en"; renderStage(); };
  document.getElementById("prev").onclick = () => goTo(current - 1);
  document.getElementById("next").onclick = () => goTo(current + 1);
  renderStage();
}
