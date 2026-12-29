// ============================================================
// RICHISSIME DESTINY — La courbe de vie
// La courbe de fortune d'une vie, avec des repères numérotés posés dessus (grands choix, seuils de fortune,
// chutes brutales, coups de théâtre, épreuves) et la légende qui les raconte. C'est la lecture principale
// d'une vie au moment de voter. Aucune bibliothèque.
// ============================================================
(function () {
  const RD = window.RD;
  const h = RD.h;
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach((k) => n.setAttribute(k, attrs[k]));
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const flog = (v) => Math.sign(v) * Math.log10(1 + Math.abs(v) / 1000);
  const COL = { seuil: "#2a9d8f", gain: "#2a9d8f", perte: "#d62828", choix: "#3a6ea5", vie: "#9b5de5", epreuve: "#8d5a2b", carriere: "#e07a1f" };
  const KIND_LABEL = { seuil: "Cap de fortune", gain: "Coup de théâtre", perte: "Chute brutale", choix: "Grand choix", vie: "Vie de cœur", epreuve: "Épreuve", carriere: "Carrière" };
  const PHASES = [[0, 18, "Enfance"], [18, 30, "Jeunesse"], [30, 62, "Vie active"], [62, 200, "Retraite"]];
  RD.curveKinds = KIND_LABEL;

  function drawCurve(f, opt) {
    const log = !!opt.log;
    const fn = log ? flog : (v) => v;
    // sur un petit écran le dessin est plus étroit et plus haut, pour que les textes restent lisibles
    const narrow = window.innerWidth < 600;
    const W = narrow ? 420 : 760, H = narrow ? 460 : (opt.height || 400), L = narrow ? 52 : 62, R = narrow ? 14 : 22, T = 30, B = 36;
    const svg = sv("svg", { viewBox: "0 0 " + W + " " + H, class: "chart lifecurve", role: "img", "aria-label": "La fortune de " + f.name + " tout au long de sa vie, avec les grands moments" });
    const wh = f.wealth.length ? f.wealth : [{ age: 0, net: 0 }];
    let minA = wh[0].age, maxA = wh[wh.length - 1].age, minV = 0, maxV = 5000;
    wh.forEach((p) => { minV = Math.min(minV, p.net); maxV = Math.max(maxV, p.net); });
    if (maxA <= minA) maxA = minA + 1;
    const lo = fn(minV), hi = fn(maxV) * 1.08;
    const X = (a) => L + ((a - minA) / (maxA - minA)) * (W - L - R);
    const Y = (v) => T + (1 - (fn(v) - lo) / (hi - lo || 1)) * (H - T - B);

    // les grandes périodes de la vie, en bandes très légères
    PHASES.forEach((ph, i) => {
      const a = Math.max(ph[0], minA), b = Math.min(ph[1], maxA);
      if (b <= a) return;
      if (i % 2 === 0) svg.appendChild(sv("rect", { x: X(a), y: T, width: X(b) - X(a), height: H - T - B, fill: "rgba(20,33,61,.045)" }));
      svg.appendChild(sv("text", { x: (X(a) + X(b)) / 2, y: T - 12, "text-anchor": "middle", style: "font-size:11px;fill:#7a7258;font-weight:700" }, ph[2]));
    });

    // l'axe des fortunes
    let ticks;
    if (log) ticks = [-1e6, -1e5, -1e4, 0, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10].filter((v) => fn(v) >= lo - 0.01 && fn(v) <= hi + 0.01);
    else {
      const span = hi - lo, raw = span / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw) || raw;
      ticks = []; for (let v = Math.ceil(lo / st) * st; v <= hi + st * 0.01; v += st) ticks.push(Math.abs(v) < st / 1000 ? 0 : v);
    }
    ticks.forEach((v) => {
      svg.appendChild(sv("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v === 0 ? "#14213d" : "#d9cfb3", "stroke-width": v === 0 ? 1.6 : 1, "stroke-dasharray": v === 0 ? "" : "3 4" }));
      svg.appendChild(sv("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end" }, RD.moneyShort(v)));
    });
    const step = Math.max(5, Math.ceil((maxA - minA) / 8 / 5) * 5);
    for (let a = Math.ceil(minA / step) * step; a <= maxA; a += step) {
      svg.appendChild(sv("line", { x1: X(a), x2: X(a), y1: T, y2: H - B, stroke: "#eee6cf", "stroke-width": 1 }));
      svg.appendChild(sv("text", { x: X(a), y: H - B + 16, "text-anchor": "middle" }, a + " ans"));
    }
    // les caps de fortune, en traits dorés
    [1e5, 1e6, 1e7, 1e8, 1e9].forEach((v) => {
      if (v > maxV) return;
      svg.appendChild(sv("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: "#c9a227", "stroke-width": 1.2, "stroke-dasharray": "6 5", opacity: ".75" }));
      svg.appendChild(sv("text", { x: W - R - 4, y: Y(v) - 4, "text-anchor": "end", style: "font-size:11px;fill:#9a7b12;font-weight:700" }, "cap " + RD.moneyShort(v)));
    });

    // l'aire et la courbe
    const pts = wh.map((p) => [X(p.age), Y(p.net)]);
    const z = Y(0);
    svg.appendChild(sv("path", { d: "M" + pts[0][0].toFixed(1) + " " + z.toFixed(1) + " " + pts.map((q) => "L" + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ") + " L" + pts[pts.length - 1][0].toFixed(1) + " " + z.toFixed(1) + " Z", fill: "rgba(58,110,165,.10)", stroke: "none" }));
    svg.appendChild(sv("path", { d: pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" "), fill: "none", stroke: "#14213d", "stroke-width": 3.4, "stroke-linejoin": "round", "stroke-linecap": "round" }));

    // les chutes et les envolées en couleur sur la courbe
    f.curve.marks.forEach((m) => {
      if (m.kind !== "perte" && m.kind !== "gain") return;
      const i = wh.findIndex((p) => p.age >= m.age);
      if (i <= 0) return;
      svg.appendChild(sv("path", { d: "M" + pts[i - 1][0].toFixed(1) + " " + pts[i - 1][1].toFixed(1) + " L" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1), fill: "none", stroke: COL[m.kind], "stroke-width": 5.5, "stroke-linecap": "round", opacity: ".9" }));
    });

    // le sommet
    const peak = wh.reduce((a, b) => (b.net > a.net ? b : a), wh[0]);
    const last = wh[wh.length - 1];
    if (peak.net > 0 && peak.age !== last.age) {
      svg.appendChild(sv("circle", { cx: X(peak.age), cy: Y(peak.net), r: 8, fill: "none", stroke: "#c9a227", "stroke-width": 3 }));
      svg.appendChild(sv("text", { x: X(peak.age), y: Y(peak.net) - 14, "text-anchor": "middle", style: "font-size:12px;font-weight:800;fill:#7a5d00;paint-order:stroke;stroke:#fffaf0;stroke-width:4px" }, "⭐ Sommet " + RD.moneyShort(peak.net)));
    }

    // les repères numérotés, écartés les uns des autres pour rester lisibles
    const placed = [];
    const nodes = [];
    f.curve.marks.forEach((m) => {
      const x = X(m.age), y0 = Y(m.y);
      let y = y0, dy = 0;
      const tries = [0, -28, 28, -56, 56, -84, 84];
      for (const t of tries) {
        const yy = Math.min(H - B - 12, Math.max(T + 6, y0 + t));
        if (!placed.some((q) => Math.hypot(q.x - x, q.y - yy) < 25)) { y = yy; dy = yy - y0; break; }
        y = yy; dy = yy - y0;
      }
      placed.push({ x, y });
      const g = sv("g", { class: "lcm", "data-n": String(m.n), tabindex: "0" });
      if (Math.abs(dy) > 2) g.appendChild(sv("line", { x1: x, y1: y0, x2: x, y2: y, stroke: COL[m.kind] || "#14213d", "stroke-width": 1.6, "stroke-dasharray": "3 3" }));
      g.appendChild(sv("circle", { cx: x, cy: y0, r: 3.6, fill: "#fff", stroke: COL[m.kind] || "#14213d", "stroke-width": 2 }));
      g.appendChild(sv("circle", { cx: x, cy: y, r: m.big ? 13 : 11.5, fill: COL[m.kind] || "#14213d", stroke: "#fff", "stroke-width": 2.2 }));
      g.appendChild(sv("text", { x, y: y + 4.5, "text-anchor": "middle", style: "font-size:12.5px;font-weight:800;fill:#fff" }, String(m.n)));
      const tt = sv("title", {}, m.age + " ans, " + m.text); g.appendChild(tt);
      nodes.push(g);
    });
    nodes.forEach((g) => svg.appendChild(g));

    // la fin de la vie
    const ex = X(last.age), ey = Y(last.net);
    svg.appendChild(sv("circle", { cx: ex, cy: ey, r: 6.5, fill: "#14213d", stroke: "#fff", "stroke-width": 2 }));
    const up = ey > T + 40;
    svg.appendChild(sv("text", { x: ex - 4, y: ey + (up ? 22 : -14), "text-anchor": "end", style: "font-size:12px;font-weight:800;fill:#14213d;paint-order:stroke;stroke:#fffaf0;stroke-width:4px" }, (f.survivor ? "🏁 " : "🪦 ") + "Fin " + RD.moneyShort(last.net)));
    return svg;
  }

  // la boîte complète, avec bascule d'échelle, phrase de lecture, chiffres clés et légende numérotée
  RD.lifeCurve = function (f) {
    const m = f.money;
    const wrap = h("div.lifecurve");
    const peakBig = m.peak >= 1000000 || m.low < -50000;
    let log = peakBig;
    const boxFig = h("div.lcfig");
    const legend = h("div.lcleg");
    f.curve.marks.forEach((k) => {
      legend.appendChild(h("div.lcrow" + (k.big ? ".big" : ""), { "data-n": String(k.n) },
        h("span.lcbadge", { style: { background: COL[k.kind] || "#14213d" } }, String(k.n)),
        h("span.lcage", k.age + " ans"),
        h("span.lctxt", k.ic + " " + k.text),
        h("span.lckind", { style: { color: COL[k.kind] || "#14213d" } }, KIND_LABEL[k.kind] || ""),
        h("span.lcval", RD.moneyShort(k.y))));
    });
    const draw = () => {
      RD.clear(boxFig);
      boxFig.appendChild(h("div.chartbar",
        h("button.btn.small.light", { type: "button", title: log ? "Revenir à l'échelle normale" : "Les petites fortunes redeviennent lisibles à côté des grandes", on: { click: () => { log = !log; draw(); } } }, log ? "Échelle normale" : "Échelle lisible")));
      const svg = drawCurve(f, { log, height: 400 });
      boxFig.appendChild(h("div", { style: { background: "#fff", borderRadius: "12px", padding: "4px" } }, svg));
      // survol d'un repère ou d'une ligne de la légende
      const hot = (n, on) => {
        svg.querySelectorAll('.lcm[data-n="' + n + '"]').forEach((g) => g.classList.toggle("hot", on));
        legend.querySelectorAll('.lcrow[data-n="' + n + '"]').forEach((r) => r.classList.toggle("hot", on));
      };
      svg.querySelectorAll(".lcm").forEach((g) => {
        const n = g.getAttribute("data-n");
        g.addEventListener("mouseenter", () => hot(n, true)); g.addEventListener("mouseleave", () => hot(n, false));
        g.addEventListener("focus", () => hot(n, true)); g.addEventListener("blur", () => hot(n, false));
        g.addEventListener("click", () => { const r = legend.querySelector('.lcrow[data-n="' + n + '"]'); if (r && r.scrollIntoView) r.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
      });
      legend.querySelectorAll(".lcrow").forEach((r) => {
        const n = r.getAttribute("data-n");
        r.addEventListener("mouseenter", () => hot(n, true)); r.addEventListener("mouseleave", () => hot(n, false));
      });
    };
    draw();
    const figs = h("div.lckeys",
      h("div.lckey" + (m.net >= 0 ? ".good" : ".bad"), h("div.k", "Fortune finale"), h("div.v", RD.money(m.net)), h("div.s", "à " + f.age + " ans")),
      h("div.lckey", h("div.k", "Sommet atteint"), h("div.v", RD.money(m.peak)), h("div.s", "à " + m.peakAge + " ans")),
      h("div.lckey" + (m.low < 0 ? ".bad" : ""), h("div.k", "Pire moment"), h("div.v", RD.money(m.low)), h("div.s", "à " + m.lowAge + " ans")));
    wrap.appendChild(h("p.lcstory", f.curve.story));
    wrap.appendChild(figs);
    wrap.appendChild(boxFig);
    wrap.appendChild(h("h4", { style: { margin: "10px 0 4px" } }, "Ce qui a fait la courbe"));
    wrap.appendChild(f.curve.marks.length ? legend : h("p.small.muted", "Une vie sans grand coup d'éclat, la courbe parle d'elle-même."));
    return wrap;
  };
})();
