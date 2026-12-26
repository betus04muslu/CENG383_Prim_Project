// stages.js - the teaching stages: text, pictures and checks.

function para(en, tr) {
  return el("p", { html: T(en, tr) });
}
function heading(en, tr) {
  return el("h3", { textContent: T(en, tr) });
}
function checkBox(...children) {
  return el("section", { className: "check" }, heading("Check yourself", "Kendini dene"), ...children);
}

// ==================== Stage 1: Graphs ====================
{
  let looking = null;          // the store the learner is looking at
  const picked = new Set();    // answer of the check
  let answer = null;           // last feedback: { ok, en, tr }
  const TARGET = 5;            // the check asks for the neighbours of this store

  STAGES.push({
    title: ["Graphs", "Graf nedir?"],
    checks: ["s1-neighbours"],
    render(box) {
      box.append(
        para(`An online shop has ${MAP.n} stores. Trucks carry products between them on delivery roads. This is the map:`,
             `Bir internet alışveriş sitesinin ${MAP.n} mağazası var. Kamyonlar ürünleri teslimat yollarıyla mağazalar arasında taşıyor. Harita şöyle:`),
        para("Click a store to see its roads. (Keyboard: Tab to move, Enter to choose.)",
             "Yollarını görmek için bir mağazaya tıkla. (Klavye: Tab ile gez, Enter ile seç.)"));

      const map = el("div", { className: "map" });
      const info = el("p", { className: "info", role: "status" });
      function drawMap() {
        drawGraph(map, MAP, STORES, {
          id: "s1map", label: T("Map of the stores", "Mağaza haritası"),
          nodeClass: (v) => (v === looking ? "focus" : ""),
          edgeClass: (i) => (MAP.edges[i][0] === looking || MAP.edges[i][1] === looking ? "on" : ""),
          onNode: (v) => { looking = v; drawMap(); },
        });
        if (looking !== null) {
          const names = MAP.adj[looking].map(([v]) => storeName(v)).join(", ");
          info.textContent = T(
            `Store ${storeName(looking)} has ${MAP.adj[looking].length} roads. They go to: ${names}.`,
            `${storeName(looking)} mağazasının ${MAP.adj[looking].length} yolu var. Gittiği yerler: ${names}.`);
        }
      }
      drawMap();
      box.append(map, info,
        heading("This picture is a graph", "Bu resim bir graftır"),
        para("Forget the trucks for a moment. Only points and lines are left. That is a <span class='key'>graph</span>:",
             "Kamyonları bir an unut. Geriye sadece noktalar ve çizgiler kalır. Buna <span class='key'>graf (graph)</span> denir:"),
        el("ul", { html: T(
          `<li>Each point is a <span class='key'>vertex</span>. Here: a store. We have ${MAP.n} vertices, numbered 0 to ${MAP.n - 1}.</li>
           <li>Each line is an <span class='key'>edge</span>. Here: a road between two stores. We have ${MAP.edges.length} edges.</li>
           <li>Two vertices joined by an edge are <span class='key'>neighbours</span>.</li>`,
          `<li>Her nokta bir <span class='key'>düğümdür (vertex)</span>. Burada: bir mağaza. ${MAP.n} düğümümüz var, numaraları 0, 1, 2, ..., ${MAP.n - 1}.</li>
           <li>Her çizgi bir <span class='key'>kenardır (edge)</span>. Burada: iki mağaza arasındaki yol. ${MAP.edges.length} kenarımız var.</li>
           <li>Aralarında kenar olan iki düğüm <span class='key'>komşudur (neighbours)</span>.</li>`) }),
        para("The same idea fits cities and roads, computers and cables, or people and friendships. A road can be used in both directions.",
             "Aynı fikir şehirler ve yollar, bilgisayarlar ve kablolar ya da insanlar ve arkadaşlıklar için de geçerli. Bir yol iki yönde de kullanılabilir."));

      // the check
      const checkMap = el("div", { className: "map" });
      const message = el("div", { className: "feedback", role: "status" });
      function drawCheck() {
        drawGraph(checkMap, MAP, STORES, {
          id: "s1check", label: T("Choose the neighbours", "Komşuları seç"),
          nodeClass: (v) => (v === TARGET ? "focus" : picked.has(v) ? "on" : ""),
          onNode: (v) => {
            if (v === TARGET) return;
            if (picked.has(v)) picked.delete(v); else picked.add(v);
            answer = null;
            drawCheck();
          },
        });
        message.textContent = "";
        if (answer) showFeedback(message, answer.ok, T(answer.en, answer.tr));
      }
      function test() {
        const right = new Set(MAP.adj[TARGET].map(([v]) => v));
        const extra = [...picked].filter((v) => !right.has(v));
        const missing = [...right].filter((v) => !picked.has(v));
        if (extra.length > 0) {
          answer = { ok: false,
            en: `Store ${extra[0]} is not a neighbour: there is no direct line between ${TARGET} and ${extra[0]}. You would have to pass through another store.`,
            tr: `${extra[0]} numaralı mağaza komşu değil: ${TARGET} ile ${extra[0]} arasında doğrudan çizgi yok. Başka bir mağazadan geçmen gerekir.` };
        } else if (missing.length > 0) {
          answer = { ok: false,
            en: `Not complete yet: ${missing.length} more to find. Follow every line that starts at store ${TARGET}.`,
            tr: `Henüz tamam değil: ${missing.length} komşu daha var. ${TARGET} numaralı mağazadan çıkan her çizgiyi takip et.` };
        } else {
          answer = { ok: true,
            en: `Right! Store ${TARGET} has ${right.size} edges, so it has ${right.size} neighbours.`,
            tr: `Doğru! ${TARGET} numaralı mağazanın ${right.size} kenarı var, yani ${right.size} komşusu var.` };
        }
        record("s1-neighbours", answer.ok);
        drawCheck();
      }
      drawCheck();
      box.append(checkBox(
        para(`Choose <b>all neighbours</b> of the dark store, ${storeName(TARGET)}. Then press Check.`,
             `Koyu renkli mağazanın (${storeName(TARGET)}) <b>bütün komşularını</b> seç. Sonra Kontrol et'e bas.`),
        checkMap,
        el("button", { type: "button", className: "primary", textContent: T("Check", "Kontrol et"), onclick: test }),
        message));
    },
  });
}

// ==================== Stage 2: Weights and spanning trees ====================
{
  const chosen = new Set(); // roads chosen by the learner
  let answer = null;

  // three small examples with 4 stores
  const SMALL_PLACES = [{ x: 60, y: 60 }, { x: 240, y: 60 }, { x: 60, y: 190 }, { x: 240, y: 190 }];
  const SMALL = [
    { edges: [[0, 1, 0], [0, 2, 0], [2, 3, 0]],
      en: "<b>Spanning tree.</b> All 4 stores are connected and there is no cycle.",
      tr: "<b>Kapsayan ağaç.</b> 4 mağazanın hepsi bağlı ve döngü yok." },
    { edges: [[0, 1, 0], [0, 2, 0], [2, 3, 0], [1, 3, 0]],
      en: "<b>Not a tree.</b> The roads make a cycle: you can drive in a circle. One road is wasted.",
      tr: "<b>Ağaç değil.</b> Yollar bir döngü yapıyor: daire çizip başa dönebilirsin. Bir yol boşa gitmiş." },
    { edges: [[0, 1, 0], [2, 3, 0]],
      en: "<b>Not spanning.</b> There are two separate groups. No truck can go from 0 to 2.",
      tr: "<b>Kapsamıyor.</b> İki ayrı grup var. Hiçbir kamyon 0'dan 2'ye gidemez." },
  ];

  STAGES.push({
    title: ["Weights and spanning trees", "Ağırlık ve kapsayan ağaç"],
    checks: ["s2-build", "s2-count"],
    render(box) {
      box.append(
        para("Keeping a road open costs money. The number on each road is its cost. In a graph this number is called the <span class='key'>weight</span> of the edge.",
             "Bir yolu açık tutmak para ister. Her yolun üstündeki sayı onun maliyetidir. Grafta bu sayıya kenarın <span class='key'>ağırlığı (weight)</span> denir."),
        para(`We do not need all ${MAP.edges.length} roads. We only need every store to be reachable from every other store, maybe by passing through other stores.`,
             `${MAP.edges.length} yolun hepsine ihtiyacımız yok. Her mağazadan diğer her mağazaya, gerekirse başka mağazalardan geçerek, gidebilmek yeterli.`),
        heading("Spanning tree", "Kapsayan ağaç"),
        para("A <span class='key'>spanning tree</span> is a set of edges that connects <b>every</b> vertex and has <b>no cycle</b>. A cycle is a way that comes back to its start without using a road twice.",
             "<span class='key'>Kapsayan ağaç (spanning tree)</span>, <b>her</b> düğümü birbirine bağlayan ve <b>döngüsü olmayan</b> bir kenar kümesidir. Döngü (cycle), aynı yolu iki kez kullanmadan başladığı yere dönen yoldur."));

      const row = el("div", { className: "three" });
      SMALL.forEach((example, k) => {
        const g = { n: 4, edges: example.edges };
        const { cycle } = inspectRoads(4, g.edges, g.edges.keys());
        const map = el("div", { className: "map" });
        drawGraph(map, g, SMALL_PLACES, {
          id: "s2small" + k, width: 300, height: 250, label: T("Example", "Örnek") + " " + (k + 1),
          edgeClass: (i) => (cycle.has(i) ? "bad" : "on"),
        });
        row.append(el("div", {}, map, el("p", { html: T(example.en, example.tr) })));
      });
      box.append(row,
        heading("Why exactly n − 1 edges?", "Neden tam n − 1 kenar?"),
        para("Start with one store and no roads. Each new road brings in exactly one new store. So 2 stores need 1 road, 3 stores need 2 roads, and <b>n stores need n − 1 roads</b>. With fewer roads some store is left out. One road more always makes a cycle.",
             "Bir mağaza ve sıfır yolla başla. Her yeni yol tam bir yeni mağaza ekler. Yani 2 mağazaya 1 yol, 3 mağazaya 2 yol, <b>n mağazaya n − 1 yol</b> gerekir. Daha az yol olursa bir mağaza dışarıda kalır. Bir yol fazlası her zaman döngü yapar."));

      // check 1: build any spanning tree
      const map = el("div", { className: "map" });
      const status = el("p", { className: "info", role: "status" });
      const message = el("div", { className: "feedback", role: "status" });
      function draw() {
        const now = inspectRoads(MAP.n, MAP.edges, chosen);
        drawGraph(map, MAP, STORES, {
          id: "s2build", weights: true, label: T("Build a spanning tree", "Kapsayan ağaç kur"),
          edgeClass: (i) => (now.cycle.has(i) ? "bad" : chosen.has(i) ? "on" : ""),
          onEdge: (i) => {
            if (chosen.has(i)) chosen.delete(i); else chosen.add(i);
            answer = null;
            draw();
          },
        });
        status.textContent = T(
          `Roads: ${chosen.size}. Separate groups of stores: ${now.groupCount}. Cycle: ${now.cycle.size > 0 ? "yes (dashed orange)" : "no"}. Total cost: ${now.cost}.`,
          `Yol: ${chosen.size}. Ayrı mağaza grubu: ${now.groupCount}. Döngü: ${now.cycle.size > 0 ? "var (kesikli turuncu)" : "yok"}. Toplam maliyet: ${now.cost}.`);
        message.textContent = "";
        if (answer) showFeedback(message, answer.ok, T(answer.en, answer.tr));
      }
      function test() {
        const now = inspectRoads(MAP.n, MAP.edges, chosen);
        if (now.cycle.size > 0) {
          answer = { ok: false,
            en: "There is a cycle. Remove one of the dashed orange roads: the stores stay connected without it.",
            tr: "Bir döngü var. Kesikli turuncu yollardan birini kaldır: mağazalar onsuz da bağlı kalır." };
        } else if (now.groupCount > 1) {
          answer = { ok: false,
            en: `The stores are still in ${now.groupCount} separate groups. Add a road that joins two groups.`,
            tr: `Mağazalar hâlâ ${now.groupCount} ayrı grupta. İki grubu birleştiren bir yol ekle.` };
        } else {
          answer = { ok: true,
            en: `This is a spanning tree: ${MAP.n} stores, ${chosen.size} roads, no cycle. Its total cost is ${now.cost}. Could it be cheaper? That is the next stage.`,
            tr: `Bu bir kapsayan ağaç: ${MAP.n} mağaza, ${chosen.size} yol, döngü yok. Toplam maliyeti ${now.cost}. Daha ucuzu olabilir mi? Sonraki aşamada göreceğiz.` };
        }
        record("s2-build", answer.ok);
        draw();
      }
      draw();
      box.append(checkBox(
        para("<b>1.</b> Click roads to build <b>any</b> spanning tree. The cost is not important yet. Click a road again to remove it.",
             "<b>1.</b> Yollara tıklayarak <b>herhangi bir</b> kapsayan ağaç kur. Maliyet şimdilik önemli değil. Kaldırmak için yola tekrar tıkla."),
        map, status,
        el("div", { className: "row" },
          el("button", { type: "button", className: "primary", textContent: T("Check", "Kontrol et"), onclick: test }),
          el("button", { type: "button", textContent: T("Clear", "Temizle"), onclick: () => { chosen.clear(); answer = null; draw(); } })),
        message,
        el("hr"),
        choiceQuestion("s2-count",
          T("<b>2.</b> Another shop has <b>15 stores</b>. How many roads does its spanning tree have?",
            "<b>2.</b> Başka bir sitenin <b>15 mağazası</b> var. Kapsayan ağacında kaç yol olur?"),
          [
            { text: "15", ok: false, why: T("With 15 roads and 15 stores there is always a cycle. The first store needs no road.",
                                            "15 mağaza ve 15 yol varsa mutlaka döngü olur. İlk mağaza için yol gerekmez.") },
            { text: "14", ok: true, why: T("Right: n − 1 = 15 − 1 = 14.", "Doğru: n − 1 = 15 − 1 = 14.") },
            { text: "17", ok: false, why: T("17 is the number of all roads on our map, not the roads of a tree. Use n − 1.",
                                            "17, bizim haritadaki bütün yolların sayısı, ağacın yol sayısı değil. n − 1 kullan.") },
            { text: T("It depends on the costs", "Maliyetlere bağlı"), ok: false,
              why: T("Costs change which roads we choose, not how many. The number is always n − 1.",
                     "Maliyetler hangi yolları seçeceğimizi değiştirir, kaç tane seçeceğimizi değil. Sayı her zaman n − 1'dir.") },
          ])));
    },
  });
}

// ==================== Stage 3: The MST problem ====================
// How many different spanning trees does a graph have? (Kirchhoff's theorem:
// the determinant of the Laplacian matrix without its last row and column.)
function countSpanningTrees(n, edges) {
  const a = Array.from({ length: n - 1 }, () => new Array(n - 1).fill(0));
  for (const [u, v] of edges) {
    if (u < n - 1) a[u][u]++;
    if (v < n - 1) a[v][v]++;
    if (u < n - 1 && v < n - 1) { a[u][v]--; a[v][u]--; }
  }
  let det = 1;
  for (let c = 0; c < n - 1; c++) {
    let p = c;
    for (let r = c + 1; r < n - 1; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-9) return 0;
    if (p !== c) { [a[p], a[c]] = [a[c], a[p]]; det = -det; }
    det *= a[c][c];
    for (let r = c + 1; r < n - 1; r++) {
      const f = a[r][c] / a[c][c];
      for (let k = c; k < n - 1; k++) a[r][k] -= f * a[c][k];
    }
  }
  return Math.round(det);
}

// The roads of the MST in the order in which Prim adds them (starting at store 0).
const MST = prim(MAP.n, MAP.adj, 0); // prim is in prim-core.js
function edgeIndex(u, v) {
  return MAP.edges.findIndex(([a, b]) => (a === u && b === v) || (a === v && b === u));
}
const MST_ORDER = MST.treeEdges.map(([u, v]) => edgeIndex(u, v));

{
  const chosen = new Set();
  let answer = null;
  let best = null;      // cost of the cheapest tree the learner has found
  let validTries = 0;   // how many answers were real spanning trees

  STAGES.push({
    title: ["The MST problem", "MST problemi"],
    checks: ["s3-find", "s3-meaning"],
    render(box) {
      const count = countSpanningTrees(MAP.n, MAP.edges);
      box.append(
        para("One map has many spanning trees, and they do not cost the same. The shop wants the cheapest one.",
             "Bir haritanın birçok kapsayan ağacı vardır ve maliyetleri aynı değildir. Site en ucuzunu istiyor."),
        para("The spanning tree with the smallest total weight is called the <span class='key'>minimum spanning tree (MST)</span>.",
             "Toplam ağırlığı en küçük olan kapsayan ağaca <span class='key'>minimum kapsayan ağaç (minimum spanning tree, MST)</span> denir."));

      const map = el("div", { className: "map" });
      const status = el("p", { className: "info", role: "status" });
      const message = el("div", { className: "feedback", role: "status" });
      const showButton = el("button", {
        type: "button",
        textContent: T("Show me the cheapest", "En ucuzunu göster"),
        onclick: () => {
          chosen.clear();
          MST_ORDER.forEach((i) => chosen.add(i));
          answer = { ok: true,
            en: `This is the MST. It costs ${MST.total}. Finding it by hand was hard. In the next stage you will learn a rule that finds it every time.`,
            tr: `MST bu. Maliyeti ${MST.total}. Elle bulmak zordu. Sonraki aşamada onu her seferinde bulan bir kural öğreneceksin.` };
          record("s3-find", true);
          draw();
        },
      });
      function draw() {
        const now = inspectRoads(MAP.n, MAP.edges, chosen);
        drawGraph(map, MAP, STORES, {
          id: "s3find", weights: true, label: T("Find the cheapest tree", "En ucuz ağacı bul"),
          edgeClass: (i) => (now.cycle.has(i) ? "bad" : chosen.has(i) ? "on" : ""),
          onEdge: (i) => {
            if (chosen.has(i)) chosen.delete(i); else chosen.add(i);
            answer = null;
            draw();
          },
        });
        status.textContent = T(
          `Roads: ${chosen.size} of ${MAP.n - 1}. Separate groups: ${now.groupCount}. Total cost: ${now.cost}. Your best tree: ${best === null ? "none yet" : best}.`,
          `Yol: ${chosen.size} / ${MAP.n - 1}. Ayrı grup: ${now.groupCount}. Toplam maliyet: ${now.cost}. En iyi ağacın: ${best === null ? "henüz yok" : best}.`);
        showButton.hidden = validTries < 2 || passed.has("s3-find");
        message.textContent = "";
        if (answer) showFeedback(message, answer.ok, T(answer.en, answer.tr));
      }
      function test() {
        const now = inspectRoads(MAP.n, MAP.edges, chosen);
        if (!now.isTree) {
          answer = { ok: false,
            en: now.cycle.size > 0
              ? "This is not a spanning tree: it has a cycle (dashed orange)."
              : `This is not a spanning tree yet: the stores are in ${now.groupCount} separate groups.`,
            tr: now.cycle.size > 0
              ? "Bu bir kapsayan ağaç değil: döngüsü var (kesikli turuncu)."
              : `Bu henüz bir kapsayan ağaç değil: mağazalar ${now.groupCount} ayrı grupta.` };
        } else {
          validTries++;
          if (best === null || now.cost < best) best = now.cost;
          if (now.cost === MST.total) {
            answer = { ok: true,
              en: `You found the cheapest one! It costs ${now.cost}. But how could you be sure without our help? You would have to compare it with all the others.`,
              tr: `En ucuzunu buldun! Maliyeti ${now.cost}. Peki biz söylemesek nasıl emin olacaktın? Bütün diğer ağaçlarla karşılaştırman gerekirdi.` };
          } else {
            answer = { ok: false,
              en: `A correct spanning tree, and it costs ${now.cost}. But there is one that is ${now.cost - MST.total} cheaper. Try to replace an expensive road with a cheaper one.`,
              tr: `Doğru bir kapsayan ağaç, maliyeti ${now.cost}. Ama ${now.cost - MST.total} daha ucuzu var. Pahalı bir yolu daha ucuzuyla değiştirmeyi dene.` };
          }
        }
        record("s3-find", answer.ok);
        draw();
      }
      draw();
      box.append(checkBox(
        para("<b>1.</b> Try it by hand: build the <b>cheapest</b> spanning tree you can. After two correct trees you may ask for the answer.",
             "<b>1.</b> Elle dene: kurabildiğin <b>en ucuz</b> kapsayan ağacı kur. İki doğru ağaçtan sonra cevabı isteyebilirsin."),
        map, status,
        el("div", { className: "row" },
          el("button", { type: "button", className: "primary", textContent: T("Check", "Kontrol et"), onclick: test }),
          el("button", { type: "button", textContent: T("Clear", "Temizle"), onclick: () => { chosen.clear(); answer = null; draw(); } }),
          showButton),
        message,
        el("hr"),
        choiceQuestion("s3-meaning",
          T("<b>2.</b> Which sentence about the MST is true?", "<b>2.</b> MST hakkında hangi cümle doğrudur?"),
          [
            { text: T("It gives the shortest way between every two stores.", "Her iki mağaza arasındaki en kısa yolu verir."), ok: false,
              why: T("No. It makes the total of all chosen roads small. The way between two stores in the tree can be longer than another way on the map.",
                     "Hayır. Seçilen yolların toplamını küçültür. Ağaçta iki mağaza arasındaki yol, haritadaki başka bir yoldan uzun olabilir.") },
            { text: T("It always uses the n − 1 cheapest roads.", "Her zaman en ucuz n − 1 yolu kullanır."), ok: false,
              why: T("No. The cheapest roads together can make a cycle and leave a store out. You will see this in the next stage.",
                     "Hayır. En ucuz yollar birlikte döngü yapıp bir mağazayı dışarıda bırakabilir. Bunu sonraki aşamada göreceksin.") },
            { text: T("It connects all stores with the smallest total cost.", "Bütün mağazaları en küçük toplam maliyetle bağlar."), ok: true,
              why: T("Right: all vertices connected, no cycle, smallest total weight.", "Doğru: bütün düğümler bağlı, döngü yok, toplam ağırlık en küçük.") },
          ])),
        heading("Why is guessing hard?", "Tahmin etmek neden zor?"),
        para(`This small map already has <b>${count.toLocaleString("en")}</b> different spanning trees. With every new store the number grows very fast, so nobody can check them all. We need a rule.`,
             `Bu küçük haritanın bile <b>${count.toLocaleString("tr")}</b> farklı kapsayan ağacı var. Her yeni mağazayla bu sayı çok hızlı büyür, hepsine tek tek bakılamaz. Bir kurala ihtiyacımız var.`));
    },
  });
}

// ==================== Stage 4: Prim's idea ====================
// Wrong rule: always go from the LAST store to its nearest store that is not visited yet.
function nearestNeighbourRule(n, adj, start) {
  const visited = new Set([start]);
  const roads = [];
  let last = start, cost = 0;
  while (true) {
    let next = null;
    for (const [v, w] of adj[last]) {
      if (!visited.has(v) && (next === null || w < next[1])) next = [v, w];
    }
    if (next === null) break;
    roads.push(edgeIndex(last, next[0]));
    cost += next[1];
    last = next[0];
    visited.add(last);
  }
  return { roads, cost, order: [...visited] };
}

{
  let shown = 0;                // how many roads the example shows
  const ROUNDS = [3, 6];        // the check starts after 3 roads, then after 6 roads
  let round = 0;
  let answer = null;

  // The tree after the first k roads of Prim: its stores and its candidate roads
  function treeAfter(k) {
    const roads = new Set(MST_ORDER.slice(0, k));
    const stores = new Set([0]);
    for (const i of roads) { stores.add(MAP.edges[i][0]); stores.add(MAP.edges[i][1]); }
    const candidates = new Set();
    MAP.edges.forEach(([u, v], i) => { if (stores.has(u) !== stores.has(v)) candidates.add(i); });
    return { roads, stores, candidates };
  }

  STAGES.push({
    title: ["Prim's idea", "Prim'in fikri"],
    checks: ["s4-next"],
    render(box) {
      box.append(
        para("Prim's algorithm does not guess. It grows <b>one tree</b> from a start store:",
             "Prim algoritması tahmin etmez. Bir başlangıç mağazasından <b>tek bir ağaç</b> büyütür:"),
        el("ol", { html: T(
          `<li>Put the start store in the tree.</li>
           <li>Look at all roads with one end <b>in</b> the tree and one end <b>outside</b>. These are the <span class='key'>candidate edges</span>.</li>
           <li>Add the <b>cheapest</b> candidate. Its outside store joins the tree.</li>
           <li>Repeat until every store is in the tree.</li>`,
          `<li>Başlangıç mağazasını ağaca koy.</li>
           <li>Bir ucu ağacın <b>içinde</b>, bir ucu <b>dışında</b> olan bütün yollara bak. Bunlar <span class='key'>aday kenarlardır (candidate edges)</span>.</li>
           <li><b>En ucuz</b> adayı ekle. Dışarıdaki mağazası ağaca katılır.</li>
           <li>Bütün mağazalar ağaca girene kadar tekrarla.</li>`) }));

      // small example with a button
      const map = el("div", { className: "map" });
      const info = el("p", { className: "info", role: "status" });
      const moreButton = el("button", {
        type: "button", className: "primary",
        onclick: () => { shown = shown === MAP.n - 1 ? 0 : shown + 1; drawExample(); },
      });
      function drawExample() {
        const now = treeAfter(shown);
        drawGraph(map, MAP, STORES, {
          id: "s4idea", weights: true, label: T("The tree grows", "Ağaç büyüyor"),
          nodeClass: (v) => (now.stores.has(v) ? "on" : ""),
          edgeClass: (i) => (now.roads.has(i) ? "on" : now.candidates.has(i) ? "cand" : ""),
        });
        if (shown < MAP.n - 1) {
          const costs = [...now.candidates].map((i) => MAP.edges[i][2]).sort((a, b) => a - b);
          info.textContent = T(
            `Stores in the tree: ${now.stores.size}. Candidates (dotted green) cost ${costs.join(", ")}. The cheapest is ${costs[0]}.`,
            `Ağaçtaki mağaza: ${now.stores.size}. Adayların (noktalı yeşil) maliyeti: ${costs.join(", ")}. En ucuzu ${costs[0]}.`);
        } else {
          info.textContent = T(`All stores are in the tree. Total cost: ${MST.total}.`, `Bütün mağazalar ağaçta. Toplam maliyet: ${MST.total}.`);
        }
        moreButton.textContent = shown === MAP.n - 1 ? T("Start again", "Baştan başla") : T("Add the cheapest candidate", "En ucuz adayı ekle");
      }
      drawExample();
      box.append(map, info, el("div", { className: "row" }, moreButton),
        heading("Why is this safe?", "Bu neden güvenli?"),
        para("Some road must join the tree to the outside, or the outside stores are never reached. Suppose somebody uses a more expensive road there. Take the cheapest candidate, and remove a more expensive road that crosses from the tree to the outside in the cycle this makes: everything is still connected and the total is smaller. So choosing the cheapest candidate is never a mistake.",
             "Ağacı dışarıya bağlayan bir yol mutlaka olmalı, yoksa dışarıdaki mağazalara hiç ulaşılamaz. Diyelim biri orada daha pahalı bir yol kullandı. En ucuz adayı ekle, oluşan döngüde ağaçtan dışarı çıkan daha pahalı yolu çıkar: herkes hâlâ bağlı ve toplam daha küçük. Yani en ucuz adayı seçmek hiçbir zaman hata değildir."));

      // two wrong rules, both computed from the map
      const cheapest = MAP.edges.map((_, i) => i).sort((a, b) => MAP.edges[a][2] - MAP.edges[b][2]).slice(0, MAP.n - 1);
      const bad = inspectRoads(MAP.n, MAP.edges, cheapest);
      const used = new Set(cheapest.flatMap((i) => MAP.edges[i].slice(0, 2)));
      const leftOut = STORES.map((_, v) => v).filter((v) => !used.has(v));
      const mapA = el("div", { className: "map" });
      drawGraph(mapA, MAP, STORES, {
        id: "s4wrongA", weights: true, label: T("Wrong rule 1", "Yanlış kural 1"),
        edgeClass: (i) => (bad.cycle.has(i) ? "bad" : cheapest.includes(i) ? "on" : ""),
      });
      const near = nearestNeighbourRule(MAP.n, MAP.adj, 0);
      const mapB = el("div", { className: "map" });
      drawGraph(mapB, MAP, STORES, {
        id: "s4wrongB", weights: true, label: T("Wrong rule 2", "Yanlış kural 2"),
        edgeClass: (i) => (near.roads.includes(i) ? "on" : ""),
      });
      box.append(
        heading("Two rules that look good but are wrong", "İyi görünen ama yanlış olan iki kural"),
        para(`<b>Wrong rule 1: "Sort the roads by cost and take the ${MAP.n - 1} cheapest."</b>`,
             `<b>Yanlış kural 1: "Yolları ucuzdan pahalıya sırala, en ucuz ${MAP.n - 1} yolu al."</b>`),
        mapA,
        para(`The total is only ${bad.cost}, less than ${MST.total}. But it is not a spanning tree: the dashed orange roads make a cycle, and store ${leftOut.map(storeName).join(", ")} is not connected. The rule never asks whether a road is useful.`,
             `Toplam sadece ${bad.cost}, yani ${MST.total} değerinden az. Ama bu bir kapsayan ağaç değil: kesikli turuncu yollar döngü yapıyor ve ${leftOut.map(storeName).join(", ")} mağazası bağlı değil. Bu kural bir yolun işe yarayıp yaramadığını hiç sormuyor.`),
        para(`<b>Wrong rule 2: "From the last store, always go to its nearest new store."</b>`,
             `<b>Yanlış kural 2: "Son eklenen mağazadan hep en yakın yeni mağazaya git."</b>`),
        mapB,
        para(`Order: ${near.order.join(" → ")}. The total is ${near.cost}, but the MST costs only ${MST.total}. This rule looks only at the last store. Prim looks at the roads of <b>all</b> stores in the tree.`,
             `Sıra: ${near.order.join(" → ")}. Toplam ${near.cost}, oysa MST sadece ${MST.total}. Bu kural yalnızca son mağazaya bakar. Prim ise ağaçtaki <b>bütün</b> mağazaların yollarına bakar.`));

      // the check: click the road that Prim adds next
      const checkMap = el("div", { className: "map" });
      const task = el("p");
      const message = el("div", { className: "feedback", role: "status" });
      const nextButton = el("button", {
        type: "button", textContent: T("Second question", "İkinci soru"),
        onclick: () => { round = 1; answer = null; drawCheck(); },
      });
      function drawCheck() {
        const now = treeAfter(ROUNDS[round]);
        const solved = answer !== null && answer.ok;
        task.innerHTML = T(
          `<b>Question ${round + 1} of ${ROUNDS.length}.</b> The blue stores are in the tree. Click the road that Prim adds next.`,
          `<b>Soru ${round + 1} / ${ROUNDS.length}.</b> Mavi mağazalar ağaçta. Prim'in şimdi ekleyeceği yola tıkla.`);
        drawGraph(checkMap, MAP, STORES, {
          id: "s4check", weights: true, label: T("Choose the next road", "Sıradaki yolu seç"),
          nodeClass: (v) => (now.stores.has(v) ? "on" : ""),
          edgeClass: (i) => (now.roads.has(i) || (solved && i === answer.road) ? "on" : answer && i === answer.road ? "bad" : ""),
          onEdge: (i) => { if (!solved) judge(i, now); },
        });
        nextButton.hidden = !(solved && round === 0);
        message.textContent = "";
        if (answer) showFeedback(message, answer.ok, T(answer.en, answer.tr));
      }
      function judge(i, now) {
        const [u, v, w] = MAP.edges[i];
        const right = MST_ORDER[ROUNDS[round]];
        if (now.roads.has(i)) {
          answer = { ok: false, road: null, en: "This road is already in the tree.", tr: "Bu yol zaten ağaçta." };
        } else if (now.stores.has(u) && now.stores.has(v)) {
          answer = { ok: false, road: i,
            en: `Both ends (${u} and ${v}) are already in the tree. This road would make a cycle and reach no new store.`,
            tr: `İki ucu da (${u} ve ${v}) zaten ağaçta. Bu yol döngü yapar ve yeni bir mağazaya ulaşmaz.` };
        } else if (!now.candidates.has(i)) {
          answer = { ok: false, road: i,
            en: `Neither ${u} nor ${v} is in the tree. The new road must start from a blue store, even if this one is cheap.`,
            tr: `Ne ${u} ne de ${v} ağaçta. Ucuz bile olsa olmaz, yeni yol mavi bir mağazadan çıkmalı.` };
        } else if (i !== right) {
          answer = { ok: false, road: i,
            en: `This road leaves the tree, but it costs ${w}. There is a cheaper road that leaves the tree. Look at all blue stores.`,
            tr: `Bu yol ağaçtan çıkıyor ama maliyeti ${w}. Ağaçtan çıkan daha ucuz bir yol var. Bütün mavi mağazalara bak.` };
        } else {
          answer = { ok: true, road: i,
            en: `Right! ${u}-${v} costs ${w}. It is the cheapest road that leaves the tree.`,
            tr: `Doğru! ${u}-${v} yolunun maliyeti ${w}. Ağaçtan çıkan en ucuz yol bu.` };
        }
        if (!answer.ok || round === ROUNDS.length - 1) record("s4-next", answer.ok);
        drawCheck();
      }
      drawCheck();
      box.append(checkBox(task, checkMap, message, el("div", { className: "row" }, nextButton)));
    },
  });
}

// ==================== Stage 5: Prim step by step ====================
// The code panel shows the real source of prim(), so it can never differ from the
// code that runs. The marks (@take ...) say which lines belong to which step.
const PRIM_LINES = prim.toString().split(/\r?\n/)
  .filter((line) => !/^\s*step\(/.test(line)) // hide the calls of the step recorder
  .map((line) => ({
    marks: (line.match(/@\w+/g) || []).map((mark) => mark.slice(1)),
    text: line.replace(/\s*@\w+/g, "").replace(/\s*\/\/\s*$/, ""),
  }));

// The lines of the inner function growTree (from its first line to its closing bracket)
const GROW_FROM = PRIM_LINES.findIndex((line) => line.text.includes("function growTree"));
const GROW_TO = PRIM_LINES.findIndex((line, i) => i > GROW_FROM && line.text === "  }");
const GROW_LINES = PRIM_LINES.slice(GROW_FROM, GROW_TO + 1);

function codePanel(lines, type) {
  return el("div", { className: "code", role: "region", "aria-label": T("Code", "Kod"), tabIndex: 0 },
    ...lines.map((line) => el("div", {
      className: line.marks.includes(type) ? "now" : "",
      textContent: line.text.replace(/^ {2}/, "") || " ",
    })));
}

// Draw the map for one recorded step
function drawStep(box, state, options) {
  const tree = new Set(state.treeEdges.map(([u, v]) => edgeIndex(u, v)));
  drawGraph(box, MAP, STORES, {
    weights: true,
    nodeClass: (v) => (v === options.hint ? "pick" : state.inTree[v] ? "on" : ""),
    edgeClass: (i) => {
      const [u, v] = MAP.edges[i];
      return tree.has(i) ? "on" : state.inTree[u] !== state.inTree[v] ? "cand" : "";
    },
    ...options,
  });
}

// Table with the key of every store. "before" = the previous step (to mark new values).
function keyTable(state, before) {
  const head = el("tr", {}, el("th", { textContent: T("Store", "Mağaza") }));
  const keys = el("tr", {}, el("th", { textContent: "key" }));
  const from = el("tr", {}, el("th", { textContent: T("from", "nereden") }));
  for (let v = 0; v < MAP.n; v++) {
    const isNew = before && before.key[v] !== state.key[v];
    head.append(el("th", { textContent: v, className: state.inTree[v] ? "in" : "" }));
    keys.append(el("td", {
      textContent: state.inTree[v] ? "✓" : state.key[v] === Infinity ? "∞" : state.key[v],
      className: isNew ? "new" : "",
    }));
    from.append(el("td", { textContent: state.parent[v] === -1 ? "–" : state.parent[v] }));
  }
  return el("table", { className: "keys" }, head, keys, from);
}

function queueView(state) {
  const box = el("div", { className: "queue" });
  for (const [k, v] of state.queue) {
    const old = state.inTree[v] || k > state.key[v];
    box.append(el("span", {
      className: old ? "old" : "",
      textContent: `(${k}, ${v})` + (old ? T(" old", " eski") : ""),
    }));
  }
  if (state.queue.length === 0) box.append(T("empty", "boş"));
  return box;
}

function startSelect(value, onChange) {
  const select = el("select", { onchange: () => onChange(Number(select.value)) },
    ...STORES.map((_, v) => el("option", { value: v, textContent: storeName(v) })));
  select.value = value;
  return el("label", {}, T("Start store: ", "Başlangıç mağazası: "), select);
}

{
  // step-by-step mode
  let start = 0;
  let steps = recordSteps(MAP.n, MAP.adj, start);
  let at = 0;
  const totals = {}; // totals[start] = total cost, for every start store that was run to the end

  // learner-driven mode
  let myStart = 3;
  let mySteps = null;  // the "look" steps: the state after each store was added
  let myAt = 0;
  let wrongHere = 0;   // wrong picks in the current step
  let wrongAll = 0;
  let answer = null;
  function restartMine() {
    mySteps = recordSteps(MAP.n, MAP.adj, myStart).filter((state) => state.type === "look");
    myAt = 0; wrongHere = 0; wrongAll = 0; answer = null;
  }
  restartMine();

  // One sentence for every step
  function explainStep(state, before) {
    const { type, u, k } = state;
    if (type === "start") {
      return T(`<b>Start.</b> The tree is empty. Store ${storeName(u)} gets key 0 and goes into the queue as (0, ${u}).`,
               `<b>Başlangıç.</b> Ağaç boş. ${storeName(u)} mağazasının key değeri 0 olur ve kuyruğa (0, ${u}) olarak girer.`);
    }
    if (type === "take" && state.parent[u] === -1) {
      return T(`<b>Take the smallest.</b> (0, ${u}) leaves the queue. Store ${storeName(u)} is the first store in the tree. No road is needed.`,
               `<b>En küçüğü al.</b> (0, ${u}) kuyruktan çıkar. ${storeName(u)} ağaçtaki ilk mağaza. Yol gerekmez.`);
    }
    if (type === "take") {
      return T(`<b>Take the smallest.</b> (${k}, ${u}) leaves the queue. Store ${storeName(u)} is not in the tree yet, so road ${state.parent[u]}-${u} is added. Its cost is ${k}.`,
               `<b>En küçüğü al.</b> (${k}, ${u}) kuyruktan çıkar. ${storeName(u)} henüz ağaçta değil, bu yüzden ${state.parent[u]}-${u} yolu eklenir. Maliyeti ${k}.`);
    }
    if (type === "skip") {
      return T(`<b>Skip.</b> (${k}, ${u}) leaves the queue, but store ${storeName(u)} is already in the tree. This is an old entry: a cheaper road to ${u} was found later. Nothing changes.`,
               `<b>Atla.</b> (${k}, ${u}) kuyruktan çıkar ama ${storeName(u)} zaten ağaçta. Bu eski bir kayıt: ${u} için sonradan daha ucuz bir yol bulunmuştu. Hiçbir şey değişmez.`);
    }
    const changed = state.key.map((_, v) => v).filter((v) => before.key[v] !== state.key[v]);
    if (changed.length === 0) {
      return T(`<b>Look at the neighbours of ${storeName(u)}.</b> No key gets smaller, so nothing goes into the queue.`,
               `<b>${storeName(u)} mağazasının komşularına bak.</b> Hiçbir key küçülmüyor, kuyruğa bir şey girmez.`);
    }
    const list = changed.map((v) => `${v}: ${before.key[v] === Infinity ? "∞" : before.key[v]} → ${state.key[v]}`).join(", ");
    return T(`<b>Look at the neighbours of ${storeName(u)}.</b> These keys get smaller: ${list}. The new pairs go into the queue.`,
             `<b>${storeName(u)} mağazasının komşularına bak.</b> Şu key değerleri küçülür: ${list}. Yeni çiftler kuyruğa girer.`);
  }

  STAGES.push({
    title: ["Prim step by step", "Adım adım Prim"],
    wide: true,
    checks: ["s5-choose"],
    render(box) {
      box.append(
        para("How does a program find the cheapest candidate quickly? It remembers two things:",
             "Bir program en ucuz adayı nasıl hızlı bulur? İki şeyi aklında tutar:"),
        el("ul", { html: T(
          `<li><span class='key'>key</span> of an outside store: the cost of its cheapest road to the tree. ∞ means there is no road to the tree yet.</li>
           <li><span class='key'>Priority queue</span>: a waiting line of (key, store) pairs. The pair with the smallest key always leaves first.</li>`,
          `<li>Dışarıdaki bir mağazanın <span class='key'>key</span> değeri: onu ağaca bağlayan en ucuz yolun maliyeti. ∞, ağaca henüz yolu yok demektir.</li>
           <li><span class='key'>Öncelik kuyruğu (priority queue)</span>: (key, mağaza) çiftlerinin bekleme sırası. Key değeri en küçük olan çift her zaman ilk çıkar.</li>`) }));

      // ----- step-by-step mode -----
      const map = el("div", { className: "map" });
      const text = el("div", { className: "explain", role: "status" });
      const count = el("span");
      const backButton = el("button", { type: "button", textContent: T("◀ Back", "◀ Geri (Back)"), onclick: () => { at--; draw(); } });
      const nextButton = el("button", { type: "button", className: "primary", textContent: T("Next ▶", "İleri (Next) ▶"), onclick: () => { at++; draw(); } });
      const againButton = el("button", { type: "button", textContent: T("Restart", "Baştan"), onclick: () => { at = 0; draw(); } });
      const keysBox = el("div"), queueBox = el("div"), codeBox = el("div"), totalsBox = el("p", { className: "info" });
      function draw() {
        const state = steps[at], before = steps[at - 1];
        const last = at === steps.length - 1;
        if (last) totals[start] = state.total;
        drawStep(map, state, { id: "s5map", label: T("The map in this step", "Bu adımda harita") });
        text.innerHTML = explainStep(state, before) +
          (last ? T(` <b>The queue is empty: finished.</b>`, ` <b>Kuyruk boş: bitti.</b>`) : "");
        count.textContent = T(`Step ${at + 1} of ${steps.length}. Total cost: ${state.total}`,
                              `Adım ${at + 1} / ${steps.length}. Toplam maliyet: ${state.total}`);
        backButton.disabled = at === 0;
        nextButton.disabled = last;
        keysBox.replaceChildren(keyTable(state, before));
        queueBox.replaceChildren(queueView(state));
        const code = codePanel(GROW_LINES, state.type);
        codeBox.replaceChildren(code);
        // scroll inside the code panel so that the running lines are visible
        const firstLine = code.querySelector(".now");
        code.scrollTop = firstLine.offsetTop - 30;
        const done = Object.keys(totals);
        totalsBox.textContent = done.length === 0 ? "" :
          T("Finished runs: ", "Biten denemeler: ") +
          done.map((s) => T(`start ${s} → total ${totals[s]}`, `başlangıç ${s} → toplam ${totals[s]}`)).join("; ") + ". " +
          (done.length > 1 ? T("The start changes the order, not the total.", "Başlangıç sırayı değiştirir, toplamı değiştirmez.")
                           : T("Try another start store. Does the total change?", "Başka bir başlangıç dene. Toplam değişiyor mu?"));
      }
      box.append(
        heading("Watch the algorithm", "Algoritmayı izle"),
        el("div", { className: "row" },
          startSelect(start, (v) => { start = v; steps = recordSteps(MAP.n, MAP.adj, start); at = 0; draw(); })),
        el("div", { className: "player" },
          el("div", {}, el("div", { className: "row" }, backButton, nextButton, againButton, count), text, map, totalsBox),
          el("div", {},
            el("div", { className: "small-title", textContent: T("Priority queue (key, store), smallest first", "Öncelik kuyruğu (key, mağaza), en küçük başta") }), queueBox,
            el("div", { className: "small-title", textContent: T("Keys (✓ = in the tree)", "Key değerleri (✓ = ağaçta)") }), keysBox,
            el("div", { className: "small-title", textContent: T("Code that runs in this step", "Bu adımda çalışan kod") }), codeBox)));
      draw();

      // ----- learner-driven mode (this is the check) -----
      const myMap = el("div", { className: "map" });
      const myInfo = el("p", { className: "info", role: "status" });
      const myKeys = el("div");
      const message = el("div", { className: "feedback", role: "status" });
      function drawMine() {
        const state = mySteps[myAt];
        const finished = myAt === mySteps.length - 1;
        const right = finished ? null : mySteps[myAt + 1].u;
        drawStep(myMap, state, {
          id: "s5mine", label: T("Choose the next store", "Sıradaki mağazayı seç"),
          hint: wrongHere >= 2 ? right : null,
          onNode: finished ? undefined : (v) => { pick(v, state, right); },
        });
        myKeys.replaceChildren(keyTable(state, null));
        myInfo.textContent = T(
          `Stores in the tree: ${myAt + 1} of ${MAP.n}. Total cost: ${state.total}. Wrong picks: ${wrongAll}.`,
          `Ağaçtaki mağaza: ${myAt + 1} / ${MAP.n}. Toplam maliyet: ${state.total}. Yanlış seçim: ${wrongAll}.`);
        message.textContent = "";
        if (answer) showFeedback(message, answer.ok, T(answer.en, answer.tr));
      }
      function pick(v, state, right) {
        const best = state.key[right];
        if (v === right) {
          const next = mySteps[myAt + 1];
          myAt++;
          wrongHere = 0;
          answer = { ok: true,
            en: `Right! Store ${v} has the smallest key, ${best}. Road ${next.parent[v]}-${v} joins the tree.`,
            tr: `Doğru! En küçük key ${best} ile ${v} numaralı mağazada. ${next.parent[v]}-${v} yolu ağaca katıldı.` };
          if (myAt === mySteps.length - 1) {
            answer.en += ` All stores are connected. Total: ${next.total}. You ran Prim's algorithm yourself!`;
            answer.tr += ` Bütün mağazalar bağlandı. Toplam: ${next.total}. Prim algoritmasını kendin çalıştırdın!`;
            record("s5-choose", true);
          }
        } else if (!state.inTree[v] && state.key[v] === best) {
          answer = { ok: true,
            en: `Store ${v} has the same key, so it is also correct. Our program takes the smaller number first: choose store ${right}.`,
            tr: `${v} numaralı mağazanın key değeri aynı, yani o da doğru. Programımız küçük numarayı önce alır: ${right} numaralı mağazayı seç.` };
        } else {
          wrongHere++;
          wrongAll++;
          if (state.inTree[v]) {
            answer = { ok: false,
              en: `Store ${v} is already in the tree. Choose a white store.`,
              tr: `${v} numaralı mağaza zaten ağaçta. Beyaz bir mağaza seç.` };
          } else if (state.key[v] === Infinity) {
            answer = { ok: false,
              en: `Store ${v} has no road to the tree yet, so its key is ∞. Follow the dotted green roads.`,
              tr: `${v} numaralı mağazanın ağaca henüz yolu yok, bu yüzden key değeri ∞. Noktalı yeşil yolları takip et.` };
          } else {
            answer = { ok: false,
              en: `Store ${v} can join, but it costs ${state.key[v]} (road ${state.parent[v]}-${v}). Another store has a smaller key.`,
              tr: `${v} numaralı mağaza katılabilir ama maliyeti ${state.key[v]} (${state.parent[v]}-${v} yolu). Key değeri daha küçük olan bir mağaza var.` };
          }
          if (wrongHere >= 2) {
            answer.en += ` The right store is ${right}: its key is ${best}, the smallest one. Click it to go on.`;
            answer.tr += ` Doğru mağaza ${right}: key değeri ${best}, en küçüğü bu. Devam etmek için ona tıkla.`;
          }
          record("s5-choose", false);
        }
        drawMine();
      }
      drawMine();
      box.append(checkBox(
        para("Now <b>you</b> are Prim. Click the store that joins the tree next, until all stores are connected. The queue is hidden, because its first pair would tell you the answer.",
             "Şimdi Prim <b>sensin</b>. Bütün mağazalar bağlanana kadar, ağaca sıradaki katılacak mağazaya tıkla. Kuyruk gizli, çünkü ilk çifti sana cevabı söylerdi."),
        el("div", { className: "row" },
          startSelect(myStart, (v) => { myStart = v; restartMine(); drawMine(); }),
          el("button", { type: "button", textContent: T("Restart", "Baştan"), onclick: () => { restartMine(); drawMine(); } })),
        myMap, message, myInfo, myKeys));
    },
  });
}
