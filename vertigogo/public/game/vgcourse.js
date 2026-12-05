// ============================================================
// VERTIGOGO — Génération du parcours à partir d'une graine (partagé client, serveur et tests)
// Le parcours est un immense assemblage d'objets réels empilés dans le vide, façon Only Up.
// Voitures retournées, troncs couchés, meubles dressés, tuyaux penchés, bonbons géants, bateaux suspendus.
// Chaque objet garde des collisions fidèles à sa forme et à sa pose, chaque saut est calibré sur le vrai contrôleur,
// puis le serveur vérifie toute la route et les chemins de traverse avec un pilote automatique.
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(require("./vgsim.js"), require("./vgprops.js"), require("./vgpieces.js")); else root.VgCourse = factory(root.VgSim, root.VgProps, root.VgPieces); })(typeof self !== "undefined" ? self : this, function (S, PR, PC) {
  const THEMES = ["rue", "foret", "chantier", "maison", "usine", "bonbons", "montagne", "ciel", "espace"];
  const NAMES = ["La rue en vrac", "La forêt renversée", "Le chantier géant", "La maison en l'air", "La zone industrielle", "Le pays des bonbons", "La montagne", "Les îles du ciel", "L'espace"];
  const ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const BLURBS = [
    "Des voitures retournées, des camions couchés sur le flanc et des maisons à l'envers empilées au-dessus du vide.",
    "Des troncs couchés à longer, des arbres penchés qui servent de rampe, des rochers et des champignons qui font rebondir.",
    "Des poutres d'acier, des palettes qui cèdent sous les pieds, des charges suspendues qui se balancent et une grue à gravir.",
    "Des canapés dressés, des frigos couchés, des lits trampolines et des tables à l'envers, tout le mobilier vole.",
    "Des tuyaux géants à longer, des cuves, des tapis roulants, des plateformes tournantes et des barres qui balaient.",
    "Des donuts, des pizzas penchées, des cupcakes rebondissants, des sucettes et des gaufres qui s'effritent.",
    "Des pitons rocheux à escalader, des colonnes en ruine, des pentes glissantes et des stalactites qui tombent.",
    "Des îles qui dérivent, des bateaux pendus dans le ciel, des nuages qui font rebondir et un avion à traverser.",
    "Une gravité plus faible, des modules de base lunaire, des panneaux solaires et des débris qui flottent.",
  ];
  const DIFF = {
    facile: { gap: 0.58, wall: 2.1, crumble: 0.85, per: 6.2, zoneBonus: 0.06, alt: 0.86 },
    normal: { gap: 0.7, wall: 2.35, crumble: 0.65, per: 5.2, zoneBonus: 0.08, alt: 0.9 },
    difficile: { gap: 0.82, wall: 2.55, crumble: 0.5, per: 4.2, zoneBonus: 0.08, alt: 0.93 },
  };
  // situations de jeu de chaque univers, avec leur poids
  const WEIGHTS = [
    { hop: 6, fork: 2, stack: 3, climb: 2, beam: 2, tilt: 2, pegs: 1, swing: 1, turn: 1, slide: 1, tower: 1 },
    { hop: 4, fork: 2, beam: 4, tilt: 3, tpl: 1, climb: 2, stack: 1, turn: 1, pegs: 1 },
    { hop: 3, fork: 2, beam: 3, tilt: 2, crumble: 2, swing: 2, lift: 1, tpl: 2, climb: 2, tower: 2, pegs: 1 },
    { hop: 4, fork: 2, stack: 3, tower: 2, bounce: 2, beam: 2, climb: 2, tilt: 1, pegs: 1, turn: 1 },
    { hop: 3, fork: 2, beam: 3, spin: 2, tpl: 2, sweep: 2, climb: 2, tilt: 2, lift: 1, pegs: 1 },
    { hop: 4, fork: 2, bounce: 3, pegs: 2, crumble: 2, spin: 1, tilt: 2, stack: 2, tpl: 1, slide: 1 },
    { hop: 3, fork: 2, climb: 3, pegs: 2, drops: 2, slide: 2, tpl: 1, tilt: 1, turn: 1, stack: 1 },
    { hop: 3, fork: 2, drift: 3, bounce: 2, swing: 2, tpl: 1, lift: 1, beam: 1, turn: 1 },
    { hop: 3, fork: 2, drift: 3, lift: 1, spin: 1, tilt: 1, tpl: 1 },
  ];
  // structures construites par le code, déjà éprouvées, rangées par univers
  const TPLS = [[], ["arbre", "champi", "souche"], ["grue", "echafaudage", "poutre"], [], ["tapis", "tuyau", "engrenage"], ["trampoline", "cubes", "toupie"], ["pont_planches", "igloo", "bloc_glace"], ["avion", "nuage_saut"], ["satellite", "fusee", "asteroide"]];
  // objets qui servent de grand repos en début de zone
  const RESTS = [["bld_a", "bld_d", "garage", "house3", "house5"], ["hill", "bushy", "isle"], ["pallet", "frame_low"], ["table_long", "table_round"], ["tanks", "tanks2", "padl"], ["pizza", "cake", "plate"], ["rocks", "hill"], ["isle"], ["padl", "module"]];

  // ---------- hasard ----------
  function hash(str) { let h = 1779033703 ^ String(str).length; const s = String(str); for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; }
  function rng(seed) { let a = typeof seed === "number" ? seed >>> 0 : hash(seed); return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- enveloppe des sauts, mesurée sur le vrai contrôleur ----------
  let ENV = null;
  function trial(gap, dy, run) {
    const A = { x0: -6, x1: 0, y0: -1, y1: 0, z0: -2, z1: 2, k: "solid" }, B = { x0: gap, x1: gap + 40, y0: -1 + dy, y1: dy, z0: -2, z1: 2, k: "solid" };
    const W = S.makeWorld({ boxes: [A, B] }); const P = S.newPlayer(-run, 0, 0, 0); P.fx = 1; P.fz = 0; P.noGrab = true; let j = false;
    for (let i = 0; i < 300; i++) { W.t = i * S.DT; S.prepare(W); if (P.x > -0.02) j = true; S.stepPlayer(W, P, { mx: 1, mz: 0, jump: j }, []); if (P.st === "ground" && P.on === 1) return P.x > gap + 0.3; if (P.y < dy - 8) return false; }
    return false;
  }
  // enveloppe mesurée une fois pour toutes sur le contrôleur, écrite en dur pour que chaque appareil génère exactement le même parcours
  function envelope() { if (!ENV) ENV = { dys: [-4, -2, -1, 0, 0.5, 1, 1.4, 1.8], gaps: [6.5, 5.6, 5.1, 4.4, 4.0, 3.5, 2.9, 0] }; return ENV; }
  function measureEnvelope() { const dys = [-4, -2, -1, 0, 0.5, 1, 1.4, 1.8]; const E = { dys, gaps: [] }; dys.forEach((dy) => { let m = 0; for (let g = 0.5; g < 9; g += 0.1) { if (trial(g, dy, 2.5)) m = g; else if (g > m + 1.2) break; } E.gaps.push(m); }); return E; }
  function maxGap(dy) { const E = envelope(); if (dy <= E.dys[0]) return E.gaps[0]; for (let i = 1; i < E.dys.length; i++) if (dy <= E.dys[i]) { const k = (dy - E.dys[i - 1]) / (E.dys[i] - E.dys[i - 1]); return E.gaps[i - 1] + (E.gaps[i] - E.gaps[i - 1]) * k; } return E.gaps[E.gaps.length - 1] * 0.5; }

  // ---------- calculs identiques sur tous les navigateurs ----------
  // les fonctions trigonométriques peuvent différer d'un moteur à l'autre au dernier chiffre, on arrondit leurs résultats
  const R9 = (v) => Math.round(v * 1e9) / 1e9;
  const dcos = (a) => R9(Math.cos(a)), dsin = (a) => R9(Math.sin(a)), dtan = (a) => R9(Math.tan(a)), datan2 = (y, x) => R9(Math.atan2(y, x)), dhyp = (x, y) => Math.sqrt(x * x + y * y);
  // ---------- outils de géométrie ----------
  const DIR36 = [[1,0],[0.984807753012208,0.17364817766693],[0.939692620785908,0.342020143325669],[0.866025403784439,0.5],[0.766044443118978,0.642787609686539],[0.642787609686539,0.766044443118978],[0.5,0.866025403784439],[0.342020143325669,0.939692620785908],[0.17364817766693,0.984807753012208],[0,1],[-0.17364817766693,0.984807753012208],[-0.342020143325668,0.939692620785908],[-0.5,0.866025403784439],[-0.642787609686539,0.766044443118978],[-0.766044443118978,0.642787609686539],[-0.866025403784438,0.5],[-0.939692620785908,0.342020143325669],[-0.984807753012208,0.17364817766693],[-1,0],[-0.984807753012208,-0.17364817766693],[-0.939692620785908,-0.342020143325669],[-0.866025403784439,-0.5],[-0.766044443118978,-0.642787609686539],[-0.642787609686539,-0.766044443118978],[-0.5,-0.866025403784438],[-0.342020143325669,-0.939692620785908],[-0.17364817766693,-0.984807753012208],[0,-1],[0.17364817766693,-0.984807753012208],[0.342020143325669,-0.939692620785908],[0.499999999999999,-0.866025403784439],[0.642787609686539,-0.766044443118978],[0.766044443118978,-0.64278760968654],[0.866025403784439,-0.5],[0.939692620785908,-0.342020143325669],[0.984807753012208,-0.17364817766693]];
  const rectGap = (a, b) => dhyp(Math.max(0, Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1)), Math.max(0, Math.max(a.z0, b.z0) - Math.min(a.z1, b.z1)));
  const ctr = (r) => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
  // longueur d'élan disponible sur un rectangle dans une direction
  const runLen = (r, hx, hz) => 2 * Math.min(Math.abs(hx) > 1e-3 ? (r.x1 - r.x0) / 2 / Math.abs(hx) : 99, Math.abs(hz) > 1e-3 ? (r.z1 - r.z0) / 2 / Math.abs(hz) : 99);

  function generate(opts) {
    opts = opts || {}; const seed = opts.seed == null ? 1 : opts.seed; const salt = opts.salt | 0; const diffName = DIFF[opts.diff] ? opts.diff : "normal"; const D = DIFF[diffName];
    const nzReq = [4, 6, 8].includes(opts.zones | 0) ? opts.zones | 0 : 6; const base = String(seed) + "|" + nzReq + "|" + diffName + "|" + salt + "|" + (opts.pool ? opts.pool.join("") : "") + "|v2" + (opts.bazar ? "|bazar" : ""); let R = rng(hash(base));
    // chaque étape a son propre tirage, une étape remplacée ne change pas les choix des suivantes
    const reseed = (tag) => { R = rng(hash(base + "#" + tag)); };
    const pick = (lo, hi) => lo + (hi - lo) * R(); const ri = (lo, hi) => Math.floor(pick(lo, hi + 1)); const sgn = () => (R() < 0.5 ? -1 : 1); const one = (a) => a[Math.floor(R() * a.length)];
    let pool = Array.from(new Set((opts.pool && opts.pool.length ? opts.pool : ORDER).map(Number).filter((v) => v >= 0 && v < THEMES.length))).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)); if (!pool.length) pool = ORDER.slice();
    let ids; if (pool.length <= nzReq) ids = pool.slice(); else { const keep = new Set([pool[0], pool[pool.length - 1]]); while (keep.size < nzReq) keep.add(pool[ri(1, pool.length - 2)]); ids = pool.filter((v) => keep.has(v)); }
    const nz = ids.length;
    const C = { v: 2, boxes: [], sweeps: [], drops: [], nodes: [], zones: [], objs: [], alts: [], cables: [], seed, opts: { seed, salt, diff: diffName, zones: nzReq, pool: opts.pool || null, skip: opts.skip || [], bazar: !!opts.bazar } };
    const BAZ = !!opts.bazar;
    const skipSet = new Set(opts.skip || []); let stepNo = 0; const boxes = C.boxes;
    const HZ = nz <= 3 ? 42 : nz === 4 ? 38 : nz <= 6 ? 31 : 26; const RAD = 14 + ri(0, 4);
    const gapF = (z) => Math.min(0.86, D.gap + D.zoneBonus * (z / Math.max(1, nz - 1)));
    const sg = (dy, frac) => Math.max(0.4, maxGap(dy) * frac);
    let zoneIdx = 0, curMod = "start";

    // ---------- grille d'accélération pour les conflits ----------
    const GC = 6, grid = new Map();
    const cells = (b, m) => { const out = []; for (let gx = Math.floor((b.x0 - m) / GC); gx <= Math.floor((b.x1 + m) / GC); gx++) for (let gz = Math.floor((b.z0 - m) / GC); gz <= Math.floor((b.z1 + m) / GC); gz++) out.push(gx * 4096 + gz); return out; };
    function gridAdd(b) { cells(reach(b), 0).forEach((k) => { let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(b.i); }); }
    function gridTrim(n) { grid.forEach((a) => { while (a.length && a[a.length - 1] >= n) a.pop(); }); }
    function reach(b) { const o = { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: b.z0, z1: b.z1 }; if (b.mv) { const a = b.mv.amp; const ax = b.mv.ax; if (ax === "x" || ax === "cx") { o.x0 -= a; o.x1 += a; } if (ax === "y" || ax === "cx" || ax === "cz") { o.y0 -= a; o.y1 += a; } if (ax === "z" || ax === "cz") { o.z0 -= a; o.z1 += a; } } return o; }
    // une boîte nouvelle ne doit pas gêner l'existant, de la place pour la tête au-dessus et en dessous
    function conflict(list, ignore) {
      for (const b of list) {
        const r = reach(b); const seen = new Set();
        for (const k of cells(r, 0.6)) { const a = grid.get(k); if (!a) continue; for (const i of a) { if (seen.has(i)) continue; seen.add(i); const e0 = boxes[i]; if (ignore && ignore(e0)) continue; const e = reach(e0); if (r.x1 + 0.5 > e.x0 && r.x0 - 0.5 < e.x1 && r.z1 + 0.5 > e.z0 && r.z0 - 0.5 < e.z1 && r.y1 + 3.0 > e.y0 && r.y0 - 4.4 < e.y1) return true; } }
      }
      return false;
    }
    // marges réduites pour les chemins de traverse, qui frôlent volontairement la route principale
    function conflictSoft(list, ignore) {
      for (const b of list) { const r = reach(b); const seen = new Set(); for (const k of cells(r, 0.4)) { const a = grid.get(k); if (!a) continue; for (const i of a) { if (seen.has(i)) continue; seen.add(i); const e0 = boxes[i]; if (ignore && ignore(e0)) continue; const e = reach(e0); if (r.x1 + 0.3 > e.x0 && r.x0 - 0.3 < e.x1 && r.z1 + 0.3 > e.z0 && r.z0 - 0.3 < e.z1 && r.y1 + 2.3 > e.y0 && r.y0 - 2.4 < e.y1) return true; } } }
      return false;
    }
    function commitBox(b, isNode) { if (b.mod == null) b.mod = curMod; if (b.step == null) b.step = stepNo; if (b.zone == null) b.zone = zoneIdx; b.i = boxes.length; boxes.push(b); gridAdd(b); if (isNode) C.nodes.push(b.i); return b; }

    // l'objet précédent n'est pas soumis aux marges, mais rien ne doit le traverser ni occuper la place de la tête
    const inter = (a, b, m) => a.x1 > b.x0 + m && a.x0 < b.x1 - m && a.z1 > b.z0 + m && a.z0 < b.z1 - m && a.y1 > b.y0 + m && a.y0 < b.y1 - m;
    function prevOk(list, surf, objId, headCur) {
      const oi = objId != null ? objId : lastObj; if (oi < 0 || !C.objs[oi]) return true; const o = C.objs[oi]; const pb = []; for (let i = o.b0; i < o.b0 + o.nb; i++) if (boxes[i]) pb.push(reach(boxes[i]));
      const hv = headCur && cur ? { x0: cur.x0 + 0.05, x1: cur.x1 - 0.05, z0: cur.z0 + 0.05, z1: cur.z1 - 0.05, y0: cur.y + 0.05, y1: cur.y + 2.2 } : null;
      const nv = surf ? { x0: surf.x0 + 0.05, x1: surf.x1 - 0.05, z0: surf.z0 + 0.05, z1: surf.z1 - 0.05, y0: surf.y1 + 0.05, y1: surf.y1 + 2.2 } : null;
      for (const b0 of list) { const b = reach(b0); for (const q of pb) if (inter(b, q, 0.02)) return false; if (hv && inter(b, hv, 0)) return false; }
      if (nv) for (const q of pb) if (inter(q, nv, 0)) return false;
      return true;
    }
    // trajectoire libre entre deux dessus : rien ne dépasse sur le trajet du saut ni juste au-dessus de la tête
    function pathClear(A, ya, B, yb, extra, skip) {
      const cx = (r) => [Math.max(r.x0, Math.min(r.x1, 0)), 0]; void cx;
      const pa = [Math.max(A.x0, Math.min(A.x1, (B.x0 + B.x1) / 2)), Math.max(A.z0, Math.min(A.z1, (B.z0 + B.z1) / 2))];
      const pb = [Math.max(B.x0, Math.min(B.x1, pa[0])), Math.max(B.z0, Math.min(B.z1, pa[1]))];
      const pa2 = [Math.max(A.x0, Math.min(A.x1, pb[0])), Math.max(A.z0, Math.min(A.z1, pb[1]))];
      const dx = pb[0] - pa2[0], dz = pb[1] - pa2[1], dl = dhyp(dx, dz) || 1; const ux = dx / dl, uz = dz / dl; const top = Math.max(ya, yb);
      const pts = []; const n = Math.max(3, Math.ceil(dl / 0.35)); for (let i = -2; i <= n + 2; i++) { const f = i / n; const x = pa2[0] + dx * f, z = pa2[1] + dz * f; const fc = Math.max(0, Math.min(1, f)); let y;
        if (yb >= ya) y = fc < 0.35 ? ya + (top - ya) * (fc / 0.35) : top; else y = fc > 0.75 ? ya + (yb - ya) * ((fc - 0.75) / 0.25) : ya; if (i < 0) y = ya; if (i > n) y = yb;
        pts.push([x + (i < 0 ? -ux * 0.15 : i > n ? ux * 0.15 : 0), z + (i < 0 ? -uz * 0.15 : i > n ? uz * 0.15 : 0), y, fc > 0.15 && fc < 0.85 ? 2.4 : 1.9]); }
      const test = (b) => { if (skip && skip(b)) return false; if (b.surf && (b.y1 <= Math.max(ya, yb) + 0.03) && ((b.x0 === A.x0 && b.z0 === A.z0) || (b.x0 === B.x0 && b.z0 === B.z0))) return false; const r = reach(b); for (const p of pts) { if (p[0] > r.x0 - 0.34 && p[0] < r.x1 + 0.34 && p[1] > r.z0 - 0.34 && p[1] < r.z1 + 0.34 && r.y1 > p[2] + 0.06 && r.y0 < p[2] + p[3]) return true; } return false; };
      const bb = { x0: Math.min(pa2[0], pb[0]) - 1, x1: Math.max(pa2[0], pb[0]) + 1, z0: Math.min(pa2[1], pb[1]) - 1, z1: Math.max(pa2[1], pb[1]) + 1 }; const seen = new Set();
      for (const k of cells(bb, 0.6)) { const a = grid.get(k); if (!a) continue; for (const i of a) { if (seen.has(i)) continue; seen.add(i); if (test(boxes[i])) return false; } }
      if (extra) for (const b of extra) if (test(b)) return false;
      return true;
    }
    // ---------- état du curseur ----------
    // cur, rectangle de départ du prochain saut {x0,x1,z0,z1,y}, h la direction de marche
    let cur = null, hx = 1, hz = 0, lastBox = null, lastObj = -1;
    const snap = () => ({ cur, hx, hz, lastBox, lastObj, nb: boxes.length, nn: C.nodes.length, no: C.objs.length, ns: C.sweeps.length, nd: C.drops.length, nc: C.cables.length });
    const restore = (s) => { cur = s.cur; hx = s.hx; hz = s.hz; lastBox = s.lastBox; lastObj = s.lastObj; boxes.length = s.nb; gridTrim(s.nb); C.nodes.length = s.nn; C.objs.length = s.no; C.sweeps.length = s.ns; C.drops.length = s.nd; C.cables.length = s.nc; };
    function adopt(b) { cur = { x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: b.y1 }; lastBox = b; }

    // ---------- choix des objets ----------
    const U = () => ids[zoneIdx];
    const recent = [];
    function choose(tag, filt) {
      // grand bazar : souvent n'importe quel objet de la bibliothèque entière, et on évite de répéter les derniers
      const all = BAZ && R() < 0.45; let c = (all ? PC.L.concat(PC.BZL) : PC.inU(U(), BAZ)).filter((d) => (!tag || d.tags.indexOf(tag) >= 0) && (!filt || filt(d))); if (!c.length) c = PC.inU(U(), BAZ).filter((d) => (!tag || d.tags.indexOf(tag) >= 0) && (!filt || filt(d))); if (!c.length) return null;
      const ws = c.map((d) => (recent.indexOf(d.id) >= 0 ? (BAZ ? 0.02 : 0.15) : 1)); let tot = ws.reduce((a, b) => a + b, 0), r = R() * tot;
      for (let i = 0; i < c.length; i++) { r -= ws[i]; if (r <= 0) { recent.push(c[i].id); if (recent.length > (BAZ ? 40 : 6)) recent.shift(); return c[i]; } } return c[c.length - 1];
    }
    const posesOf = (d, set) => d.p.split("").filter((c) => set.indexOf(c) >= 0);
    // une instance posée avec son dessus pour la route
    function inst(d, codes, mode, minW) {
      const cs = posesOf(d, codes || "ubsnf"); if (!cs.length) return null; const code = one(cs); const q = ri(0, 3); const P = PC.pose(d, code, pick(0.9, 1.12), q);
      const t = PC.bestTop(P, minW || 1.0, 1.4, mode || (R() < 0.5 ? "big" : "high")); if (!t) return null; return { P, t };
    }
    function instTry(tags, codes, mode, minW) { for (let k = 0; k < 6; k++) { const d = choose(tags[k % tags.length]) || choose("plat"); const I = d && inst(d, codes, mode, minW); if (I) return I; } return null; }
    // boîtes du monde pour une instance posée à l'origine (ox, oy, oz) = centre du dessous
    function worldOf(I, ox, oy, oz, o) {
      o = o || {}; const d = I.P.def; const t = I.t; const k = o.k || d.k || "solid"; const out = [];
      const surf = { x0: ox + t.x0, x1: ox + t.x1, z0: oz + t.z0, z1: oz + t.z1, y0: oy + t.y - 0.3, y1: oy + t.y + 0.02, k: "solid", surf: 1, w: Math.min(t.x1 - t.x0, t.z1 - t.z0), d: Math.max(t.x1 - t.x0, t.z1 - t.z0) };
      if (k === "crumble" || o.mv || k === "spin" || o.bl) { // un seul bloc, l'objet entier tombe, bouge ou tourne avec son dessus
        surf.y0 = oy + Math.max(0, t.y - Math.min(t.y, 1.4)); surf.k = k === "crumble" ? "crumble" : k === "spin" ? "spin" : "solid";
        if (o.bl) { surf.k = "blink"; surf.bl = o.bl; }
        if (k === "crumble") surf.cr = { delay: D.crumble + 0.25, back: 4.2 }; if (k === "spin") surf.spin = sgn() * pick(0.55, 0.9) * (diffName === "facile" ? 0.75 : diffName === "difficile" ? 1.2 : 1); if (o.mv) surf.mv = o.mv; if (k === "spring") { surf.k = "spring"; surf.sv = o.sv || 17.5; }
        out.push(surf); return { boxes: out, surf };
      }
      I.P.boxes.forEach((b) => { if (b[3] > t.y - 0.02 && b[0] + ox >= surf.x0 - 0.01 && b[1] + ox <= surf.x1 + 0.01 && b[4] + oz >= surf.z0 - 0.01 && b[5] + oz <= surf.z1 + 0.01 && b[2] > t.y - 0.6) return; out.push({ x0: ox + b[0], x1: ox + b[1], y0: oy + b[2], y1: oy + b[3], z0: oz + b[4], z1: oz + b[5], k: "solid" }); });
      if (k === "spring") { surf.k = "spring"; surf.sv = o.sv || 17.5; } else if (k === "ice") surf.k = "ice";
      out.push(surf); return { boxes: out, surf };
    }
    function commitPiece(I, ox, oy, oz, W, extra) {
      const id = C.objs.length; const b0 = boxes.length; W.boxes.forEach((b) => { b.obj = id; commitBox(b, b === W.surf && !(extra && extra.noNode)); });
      const P = I.P; const o = Object.assign({ t: "pc", id: P.def.id, m: P.def.m, src: PC.srcOf(P.def.m), s: P.s, e: P.e, q: P.q, c: P.c, off: P.off, px: ox, py: oy, pz: oz, zone: zoneIdx, b0, nb: W.boxes.length, sb: W.surf.i }, extra || {});
      if (W.surf.mv) o.mv = W.surf.mv; if (W.surf.bl) o.bl = W.surf.bl; if (W.surf.k === "crumble") o.cru = 1; if (W.surf.k === "spin") o.spin = W.surf.spin;
      C.objs.push(o); lastObj = id; return o;
    }
    // position de l'objet pour un écart bord à bord donné, dans la direction de marche, avec un décalage latéral
    function solve(I, gap, dy, lat, dir) {
      const dx = dir ? dir[0] : hx, dz = dir ? dir[1] : hz; const nx = -dz, nz = dx; const c0 = ctr(cur); const t = I.t; const tw = (t.x1 - t.x0) / 2, td = (t.z1 - t.z0) / 2; let tt = 0, rr = null;
      for (; tt < 40; tt += 0.1) { const cx = c0[0] + dx * tt + nx * lat, cz = c0[1] + dz * tt + nz * lat; rr = { x0: cx - tw, x1: cx + tw, z0: cz - td, z1: cz + td }; if (rectGap(rr, cur) >= gap) break; }
      const ox = (rr.x0 + rr.x1) / 2 - (t.x0 + t.x1) / 2, oz = (rr.z0 + rr.z1) / 2 - (t.z0 + t.z1) / 2, oy = cur.y + dy - t.y; return [ox, oy, oz];
    }
    const runF = () => Math.min(1, 0.52 + runLen(cur, hx, hz) / 5);
    const notLast = (e) => e.obj != null && e.obj === lastObj;
    // pose un objet devant, renvoie l'objet ou null
    function hopWith(I, gap, dy, lat, o) {
      o = o || {}; const [ox, oy, oz] = solve(I, gap * (o.noRun ? 1 : runF()), dy, lat, o.dir); const W = worldOf(I, ox, oy, oz, o);
      if (conflict(W.boxes, o.ignore || notLast) || !prevOk(W.boxes, W.surf, null, true) || (!o.noPath && !pathClear(cur, cur.y, W.surf, W.surf.y1, W.boxes, o.ignore))) return null; const ob = commitPiece(I, ox, oy, oz, W, o.extra); adopt(W.surf); return ob;
    }

    // ---------- rampes : objets penchés, ou posés à plat avec un angle quelconque ----------
    function rampPiece(d, base, a, len0, opt) {
      opt = opt || {}; const sc = pick(0.92, 1.1); let P = PC.pose(d, base, sc, 0); if (P.size[0] < P.size[2]) P = PC.pose(d, base, sc, 1);
      const L = P.size[0], wid = P.size[2], th = Math.min(P.size[1], 2.6); const len = L * dcos(a);
      return { P, L, len, wid, th, hh: P.size[1] };
    }
    // place une rampe dont le bas (ou le haut si descente) touche presque le rectangle courant
    function placeRamp(d, base, a, rise, o) {
      o = o || {}; const RP = rampPiece(d, base, a); const ux = hx * rise, uz = hz * rise; // sens de la montée
      const c0 = ctr(cur); const g0 = o.g0 != null ? o.g0 : pick(0.2, 0.55); const edge = runLen(cur, hx, hz) / 2; const along = edge + g0 + RP.len / 2; const lat = o.lat || 0;
      const cx = c0[0] + hx * along - hz * lat, cz = c0[1] + hz * along + hx * lat;
      const startH = cur.y + (o.dy0 != null ? o.dy0 : pick(-0.1, 0.25)); const hc = startH + (RP.len / 2) * dtan(a) * rise; // le bout proche est à startH
      const ca = Math.abs(hx), sa = Math.abs(hz); const ex = RP.len / 2 * ca + RP.wid / 2 * sa + 0.05, ez = RP.len / 2 * sa + RP.wid / 2 * ca + 0.05;
      const yLo = hc - (RP.len / 2) * dtan(a), yHi = hc + (RP.len / 2) * dtan(a);
      const b = { x0: cx - ex, x1: cx + ex, z0: cz - ez, z1: cz + ez, y0: yLo - RP.th, y1: yHi, k: "ramp", w: RP.wid, d: RP.len, rp: { cx, cz, ux, uz, len: RP.len, wid: RP.wid, hc, a0: a, oa: 0, per: 5, ph: 0, th: RP.th, steep: a > S.STEEP } };
      if (conflict([b], o.ignore || notLast) || !prevOk([b], null, null, true)) return null;
      const id = C.objs.length; b.obj = id; commitBox(b, true);
      C.objs.push({ t: "pc", id: d.id, m: d.m, src: PC.srcOf(d.m), s: RP.P.s, e: RP.P.e, q: RP.P.q, c: RP.P.c, off: RP.P.off, hh: RP.hh, ramp: { cx, cz, hc, ry: datan2(-uz, ux), a }, px: cx, py: hc, pz: cz, zone: zoneIdx, b0: b.i, nb: 1, sb: b.i }); lastObj = id;
      // départ du saut suivant, au bout de la rampe
      const exX = cx + hx * (RP.len / 2 - 0.7), exZ = cz + hz * (RP.len / 2 - 0.7); const hEnd = hc + (RP.len / 2 - 0.7) * dtan(a) * rise; const q = Math.min(RP.wid, 1.4) / 2;
      cur = { x0: exX - q, x1: exX + q, z0: exZ - q, z1: exZ + q, y: hEnd }; lastBox = b; keepDir = true; return b;
    }
    // objet plat posé avec un angle quelconque, une dalle orientée
    function placeSlab(d, gap, dy, lat) {
      const yaw = datan2(hz, hx) + pick(-0.7, 0.7); const ux = dcos(yaw), uz = dsin(yaw); const RP = rampPiece(d, "u", 0);
      const ca = Math.abs(ux), sa = Math.abs(uz); const ex = RP.len / 2 * ca + RP.wid / 2 * sa, ez = RP.len / 2 * sa + RP.wid / 2 * ca;
      const inner = Math.min(RP.len, RP.wid) / (ca + sa) / 2; const fake = { t: { x0: -ex, x1: ex, z0: -ez, z1: ez, y: 0 } };
      const [ox, , oz] = solve(fake, gap * runF(), dy, lat); const top = cur.y + dy; const hc = top;
      const b = { x0: ox - ex, x1: ox + ex, z0: oz - ez, z1: oz + ez, y0: top - RP.th, y1: top, k: "ramp", w: RP.wid, d: RP.len, rp: { cx: ox, cz: oz, ux, uz, len: RP.len, wid: RP.wid, hc, a0: 0, oa: 0, per: 5, ph: 0, th: RP.th, steep: false } };
      if (conflict([b], notLast) || !prevOk([b], b, null, true)) return null; const id = C.objs.length; b.obj = id; commitBox(b, true);
      C.objs.push({ t: "pc", id: d.id, m: d.m, src: PC.srcOf(d.m), s: RP.P.s, e: RP.P.e, q: RP.P.q, c: RP.P.c, off: RP.P.off, hh: RP.hh, ramp: { cx: ox, cz: oz, hc, ry: datan2(-uz, ux), a: 0 }, px: ox, py: hc, pz: oz, zone: zoneIdx, b0: b.i, nb: 1, sb: b.i }); lastObj = id;
      cur = { x0: ox - inner, x1: ox + inner, z0: oz - inner, z1: oz + inner, y: top }; lastBox = b; return b;
    }

    // ---------- direction de marche, une spirale libre autour de l'axe de la tour ----------
    function steer(sharp) {
      const c = ctr(cur); const r = dhyp(c[0], c[1]) || 1; const tx = -c[1] / r, tz = c[0] / r; const k = (r - RAD) / 7;
      let dx = tx - (c[0] / r) * k, dz = tz - (c[1] / r) * k; const l = dhyp(dx, dz) || 1; dx /= l; dz /= l;
      let a = datan2(dz, dx) + pick(-0.55, 0.55); if (sharp) a = datan2(hz, hx) + sgn() * pick(1.2, 1.9);
      const cur0 = datan2(hz, hx); let da = a - cur0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; if (!sharp) da = Math.max(-0.9, Math.min(0.9, da));
      // direction arrondie à dix degrés, une petite différence de position ne change pas la suite
      // table écrite en dur, identique sur tous les navigateurs
      const qi = ((Math.round((cur0 + da) / (Math.PI / 18)) % 36) + 36) % 36; hx = DIR36[qi][0]; hz = DIR36[qi][1];
    }
    const snapDir = () => { if (Math.abs(hx) >= Math.abs(hz)) { hx = Math.sign(hx) || 1; hz = 0; } else { hz = Math.sign(hz) || 1; hx = 0; } };

    // ---------- situations de jeu ----------
    const MODS = {};
    // un saut simple vers un objet posé dans une pose choisie
    MODS.hop = function (z) {
      const big = R() < 0.18; const d = choose(big ? "big" : "plat") || choose("plat"); if (!d) return false;
      if (d.p.indexOf("o") >= 0 && R() < 0.35) { const dy = pick(-0.4, 0.9); return !!placeSlab(d, sg(dy, gapF(z)) * pick(0.55, 0.9), dy, pick(-0.8, 0.8)); }
      const I = inst(d, "ubsnf"); if (!I) return false; const dy = pick(-0.6, 1.25); return !!hopWith(I, sg(dy, gapF(z)) * pick(0.5, 0.92), dy, pick(-0.9, 0.9));
    };
    // un objet haut dont on agrippe le rebord
    MODS.climb = function (z) {
      const d = choose("tall") || choose("plat"); const I = d && inst(d, "ubsn", "high", 1.2); if (!I) return false; const dy = pick(1.6, D.wall);
      return !!hopWith(I, pick(0.15, 0.6), dy, pick(-0.6, 0.6), { noRun: true });
    };
    // un objet posé en travers sur un autre, on monte de l'un à l'autre
    MODS.stack = function (z) {
      if (!MODS.hop(z)) return false; const A = lastBox, Aobj = lastObj; if (A.k !== "solid" || A.mv) return true; const at = { x0: A.x0, x1: A.x1, z0: A.z0, z1: A.z1 };
      for (let k = 0; k < 6; k++) {
        const d = choose("plat", (q) => !q.k); const I = d && inst(d, "ubsnf", "high"); if (!I) continue; const P = I.P; if (P.size[0] > (at.x1 - at.x0) + 2.2 || P.size[2] > (at.z1 - at.z0) + 2.2) continue;
        const rise = I.t.y; if (rise < 0.45 || rise > 1.05) continue;
        // posé sur A, décalé vers l'avant pour laisser une marche
        const sx = pick(0.25, 0.6) * Math.sign(hx || 1) * (Math.abs(hx) > 0.3 ? 1 : 0), sz = pick(0.25, 0.6) * Math.sign(hz || 1) * (Math.abs(hz) > 0.3 ? 1 : 0);
        const ox = (at.x0 + at.x1) / 2 + sx * (at.x1 - at.x0) / 2, oz = (at.z0 + at.z1) / 2 + sz * (at.z1 - at.z0) / 2, oy = A.y1;
        const W = worldOf(I, ox, oy, oz); if (rectGap(W.surf, at) > 0 && false) continue;
        // il faut garder une marche libre sur A
        if (!stripOk(at, W)) continue;
        if (conflict(W.boxes, (e) => e.obj === Aobj) || !prevOk(W.boxes, W.surf, Aobj, false) || !pathClear(at, A.y1, W.surf, W.surf.y1, W.boxes.filter((b) => b.y1 > W.surf.y1 + 0.05))) continue; commitPiece(I, ox, oy, oz, W, { on: Aobj }); adopt(W.surf); return true;
      }
      return true;
    };
    // petite tour d'objets empilés
    // il reste sur A une bande libre assez large, à côté de l'objet posé dessus, pour prendre appui et sauter
    function stripOk(at, W) {
      let fx0 = 1e9, fx1 = -1e9, fz0 = 1e9, fz1 = -1e9; W.boxes.forEach((b) => { if (b.y0 > W.surf.y1 + 0.5) return; fx0 = Math.min(fx0, b.x0); fx1 = Math.max(fx1, b.x1); fz0 = Math.min(fz0, b.z0); fz1 = Math.max(fz1, b.z1); });
      const strips = [[fx0 - at.x0, at.z1 - at.z0], [at.x1 - fx1, at.z1 - at.z0], [fz0 - at.z0, at.x1 - at.x0], [at.z1 - fz1, at.x1 - at.x0]];
      return strips.some((q) => q[0] >= 1.1 && q[1] >= 1.4 && q[0] * q[1] >= 2.6) && W.surf.x1 - W.surf.x0 >= 1.1 && W.surf.z1 - W.surf.z0 >= 1.1;
    }
    MODS.tower = function (z) { if (!MODS.stack(z)) return false; const s0 = snap(); if (!stackOn(z)) restore(s0); return true; };
    function stackOn(z) {
      const A = lastBox, Aobj = lastObj; if (A.k !== "solid" || A.mv) return false; const at = { x0: A.x0, x1: A.x1, z0: A.z0, z1: A.z1 };
      for (let k = 0; k < 6; k++) {
        const d = choose("plat", (q) => !q.k); const I = d && inst(d, "ubsnf", "high"); if (!I) continue; const P = I.P; if (P.size[0] > (at.x1 - at.x0) + 2 || P.size[2] > (at.z1 - at.z0) + 2) continue; const rise = I.t.y; if (rise < 0.45 || rise > 1.05) continue;
        const ox = (at.x0 + at.x1) / 2 + pick(-0.3, 0.3) * (at.x1 - at.x0), oz = (at.z0 + at.z1) / 2 + pick(-0.3, 0.3) * (at.z1 - at.z0), oy = A.y1; const W = worldOf(I, ox, oy, oz);
        if (!stripOk(at, W)) continue;
        if (conflict(W.boxes, (e) => e.obj === Aobj) || !prevOk(W.boxes, W.surf, Aobj, false) || !pathClear(at, A.y1, W.surf, W.surf.y1, W.boxes.filter((b) => b.y1 > W.surf.y1 + 0.05))) continue; commitPiece(I, ox, oy, oz, W, { on: Aobj }); adopt(W.surf); return true;
      }
      return false;
    }
    // poutre, tronc, tuyau ou véhicule couché qu'on longe
    MODS.beam = function (z) {
      const d = choose("beam"); if (!d) return false; const cs = posesOf(d, "sfu"); if (!cs.length) return false; const code = one(cs); const sc = pick(0.95, 1.12);
      snapDir(); const along = Math.abs(hx) > 0.5 ? 0 : 2; let P = PC.pose(d, code, sc, 0); if ((P.size[0] >= P.size[2]) !== (along === 0)) P = PC.pose(d, code, sc, 1);
      if (R() < 0.5) P = PC.pose(d, code, sc, P.q + 2);
      const t = PC.bestTop(P, 0.8, 1.2, "big"); if (!t || t.l < 2.4) return false; const dy = pick(-0.4, 0.8);
      return !!hopWith({ P, t }, sg(dy, gapF(z)) * pick(0.45, 0.75), dy, pick(-0.3, 0.3));
    };
    // objet penché qui sert de rampe pour monter
    MODS.tilt = function (z) {
      const d = choose(null, (q) => /[tT]/.test(q.p)); if (!d) return false; const base = d.p.indexOf("T") >= 0 && (d.p.indexOf("t") < 0 || R() < 0.5) ? "s" : "u";
      steer(); const a = pick(0.16, 0.34); if (!placeRamp(d, base, a, 1)) return false; return true;
    };
    // pente raide qui fait glisser vers l'objet suivant, plus bas
    MODS.slide = function (z) {
      const d = choose(null, (q) => /[tT]/.test(q.p)); if (!d) return false; const base = d.p.indexOf("t") >= 0 ? "u" : "s";
      const a = pick(0.48, 0.6); if (!placeRamp(d, base, a, -1, { g0: pick(0.15, 0.4), dy0: pick(0.4, 1.0) })) return false;
      // le bas de la pente donne directement sur un objet
      const e = choose("plat"); const I = e && inst(e, "ubs", "big", 1.6); if (!I) return false; return !!hopWith(I, pick(0.4, 0.9), pick(-0.7, -0.1), pick(-0.3, 0.3), { noRun: true });
    };
    // une suite de poteaux étroits
    MODS.pegs = function (z) {
      const n = ri(3, 5); for (let i = 0; i < n; i++) { const d = choose("peg"); const I = d && inst(d, "nus", "high", 0.85); if (!I) return false; const dy = pick(-0.1, 0.5); if (!hopWith(I, pick(0.8, 1.5) * Math.min(1, gapF(z) + 0.25), dy, pick(-0.5, 0.5))) return false; }
      return MODS.hop(z);
    };
    // un objet qui fait rebondir très haut
    MODS.bounce = function (z) {
      const d = choose(null, (q) => q.k === "spring"); if (!d) return false; const I = inst(d, "u", "big"); if (!I) return false; const dy = pick(0, 0.6);
      if (!hopWith(I, sg(dy, gapF(z)) * pick(0.4, 0.65), dy, pick(-0.5, 0.5))) return false;
      const e = choose("plat") || choose("rest"); const J = e && inst(e, "ubs", "big", 1.8); if (!J) return false; const dy2 = pick(2.6, 3.9);
      return !!hopWith(J, pick(1.2, 2.6) + (dy2 - 2.6) * 0.3, dy2, pick(-0.7, 0.7), { noRun: true });
    };
    // une charge suspendue qui se balance, puis l'arrivée
    function moverLike(z, ax) {
      snapDir(); const d = choose("plat", (q) => q.tags.indexOf("big") < 0); const I = d && inst(d, "ubs", "big", 1.6); if (!I) return false;
      const amp = pick(1.6, 2.5), dm = Math.abs(hx) > 0.5 ? I.t.x1 - I.t.x0 : I.t.z1 - I.t.z0; const g1 = sg(0, gapF(z) * 0.62); const neutral = g1 + amp;
      const mv = { ax: ax || (Math.abs(hx) > 0.5 ? "x" : "z"), amp, per: D.per * pick(0.95, 1.25), ph: R() };
      if (mv.ax === "y") { const ob = hopWith(I, g1, amp, 0, { mv, noRun: true, extra: { lift: 1 } }); if (!ob) return false; const e = choose("plat"); const J = e && inst(e, "ubs", "big", 1.6); if (!J) return false; cur = Object.assign({}, cur, { y: cur.y + amp + 0.35 }); return !!hopWith(J, g1, 0, 0, { noRun: true }); }
      const ob = hopWith(I, neutral, pick(0, 0.5), 0, { mv, noRun: true, extra: { hang: 1 } }); if (!ob) return false; C.cables.push({ o: C.objs.length - 1 });
      // l'arrivée, au-delà de toute la course de la charge
      const e = choose("plat"); const J = e && inst(e, "ubs", "big", 1.6); if (!J) return false; const savedCur = cur; cur = Object.assign({}, cur); if (Math.abs(hx) > 0.5) { cur.x0 += hx * amp; cur.x1 += hx * amp; } else { cur.z0 += hz * amp; cur.z1 += hz * amp; } void savedCur; void dm;
      return !!hopWith(J, g1, pick(-0.2, 0.3), pick(-0.4, 0.4), { noRun: true, ignore: (q) => q.obj === lastObj });
    }
    MODS.swing = function (z) { return moverLike(z); };
    MODS.lift = function (z) { return moverLike(z, "y"); };
    // îles et débris qui dérivent doucement
    MODS.drift = function (z) {
      const n = ri(2, 3); for (let i = 0; i < n; i++) { const d = choose("plat", (q) => q.tags.indexOf("big") < 0); const I = d && inst(d, "ubs", "big", 1.6); if (!I) return false; const dy = pick(0.1, 0.9);
        const mv = { ax: R() < 0.5 ? "y" : (Math.abs(hx) > Math.abs(hz) ? "z" : "x"), amp: pick(0.45, 0.85), per: pick(4.5, 6.5), ph: R() };
        if (!hopWith(I, sg(dy, gapF(z)) * pick(0.42, 0.62), dy, pick(-0.6, 0.6), { mv, extra: { drift: 1 } })) return false; }
      return true;
    };
    // objets qui cèdent sous le poids
    MODS.crumble = function (z) { const n = ri(2, 4); for (let i = 0; i < n; i++) { const d = choose(null, (q) => q.k === "crumble"); const I = d && inst(d, "u", "big"); if (!I) return false; const dy = pick(0, 0.6); if (!hopWith(I, sg(dy, gapF(z)) * pick(0.42, 0.66), dy, pick(-0.4, 0.4))) return false; } return true; };
    // un objet rond qui tourne sur lui-même
    MODS.spin = function (z) {
      const d = choose(null, (q) => ["plate", "pizza", "pad", "padl", "tanks", "tanks2", "cake", "isle", "table_round"].indexOf(q.id) >= 0); const I = d && inst(d, "u", "big", 2.6); if (!I) return false; const dy = pick(0, 0.5);
      if (!hopWith(I, sg(dy, gapF(z)) * pick(0.5, 0.75), dy, pick(-0.4, 0.4), { k: "spin" })) return false; return MODS.hop(z);
    };
    // une barre qui balaie un grand objet plat
    MODS.sweep = function (z) {
      const d = choose("rest") || choose("plat"); const I = d && inst(d, "u", "big", 4.6); if (!I) return false; const dy = pick(0, 0.5); if (!hopWith(I, sg(dy, gapF(z) * 0.7), dy, 0)) return false;
      const b = lastBox; const sz = Math.min(b.x1 - b.x0, b.z1 - b.z0); C.sweeps.push({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, y: b.y1, len: Math.min(2.9, sz / 2 - 0.2), w: sgn() * (diffName === "facile" ? 1.0 : diffName === "normal" ? 1.3 : 1.65), ph: R() * 6.28, h: 0.55, th: 0.17, i: C.sweeps.length, box: b.i });
      return MODS.hop(z);
    };
    // stalactites qui tombent sur une plateforme glacée
    MODS.drops = function (z) {
      const d = choose("rest") || choose("plat"); const I = d && inst(d, "u", "big", 4.4); if (!I) return false; const dy = pick(0, 0.5); if (!hopWith(I, sg(dy, gapF(z) * 0.7), dy, 0, { k: "solid" })) return false;
      // les pointes tombent sur les côtés, le milieu reste un passage à bien choisir
      const b = lastBox; const ax = Math.abs(hx) >= Math.abs(hz); const k = ri(1, 2); for (let q = 0; q < k; q++) { const side = q ? -1 : sgn(); const along = pick(-0.3, 0.3); const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, hx2 = (b.x1 - b.x0) / 2, hz2 = (b.z1 - b.z0) / 2;
        C.drops.push({ x: ax ? cx + along * hx2 : cx + side * (hx2 - 0.55), z: ax ? cz + side * (hz2 - 0.55) : cz + along * hz2, y: b.y1, h: 6, per: pick(2.6, 3.6), ph: R(), r: 0.5, box: b.i }); }
      return MODS.hop(z);
    };
    // deux chemins : un détour facile sur le côté, et tout droit un objet étroit, plus loin, qui fait gagner du temps
    const noAlt = opts.noAlt || []; let altId = 0;
    MODS.fork = function (z) {
      const A = cur, Ab = lastBox, st0 = snap(); const fail = () => { restore(st0); return false; };
      const I2 = instTry(["peg", "plat"], "ubsnf", "high", 0.85); if (!I2) return fail("i2");
      const dy2 = pick(0.2, 0.8); const g2 = sg(dy2, Math.min(0.9, gapF(z) + 0.14)) * pick(0.93, 1.0); const p2 = solve(I2, g2 * runF(), dy2, 0); const W2 = worldOf(I2, p2[0], p2[1], p2[2]);
      if (conflict(W2.boxes, notLast)) return fail("c2"); if (!prevOk(W2.boxes, W2.surf, null, true)) return fail("p2"); if (!pathClear(A, A.y, W2.surf, W2.surf.y1, W2.boxes)) return fail("pc2");
      const id = altId++; const keep = noAlt.indexOf(id) < 0; let o2 = null; curMod = "alt"; if (keep) { o2 = commitPiece(I2, p2[0], p2[1], p2[2], W2, { noNode: true, alt: id }); W2.surf.nonode = 1; W2.surf.alt = id; }
      const r2 = { x0: W2.surf.x0, x1: W2.surf.x1, z0: W2.surf.z0, z1: W2.surf.z1, y: W2.surf.y1 }; curMod = "fork";
      // C, l'arrivée commune, droit devant après l'objet étroit
      cur = r2; const IC = instTry(["plat", "rest"], "ubsn", "big", 1.6); if (!IC) return fail("ic"); const dyC = pick(0.2, 0.7); const pc = solve(IC, sg(dyC, gapF(z)) * pick(0.72, 0.86), dyC, 0); const WC = worldOf(IC, pc[0], pc[1], pc[2]);
      // B1, le détour sur le côté, à mi-chemin entre A et C
      const ca = ctr(A), cc = ctr(WC.surf); const nx = -hz, nz = hx; const I1 = instTry(["plat"], "ubsn", "big", 1.4); if (!I1) return fail("i1"); const side = sgn(); let W1 = null, p1 = null;
      for (const L of [3.2, 3.8, 4.4, 2.7, 5, 2.3, 5.6, -3.2, -3.8, -4.4, -2.7, -5]) { const mx = (ca[0] + cc[0]) / 2 + nx * side * L, mz = (ca[1] + cc[1]) / 2 + nz * side * L, my = (A.y + WC.surf.y1) / 2 + pick(-0.1, 0.2);
        const q = [mx - (I1.t.x0 + I1.t.x1) / 2, my - I1.t.y, mz - (I1.t.z0 + I1.t.z1) / 2]; const W = worldOf(I1, q[0], q[1], q[2]); const ga = rectGap(A, W.surf), gc = rectGap(W.surf, WC.surf), dya = W.surf.y1 - A.y, dyc = WC.surf.y1 - W.surf.y1;
        if (ga < 0.5 || gc < 0.5 || ga > maxGap(dya) * 0.8 || gc > maxGap(dyc) * 0.8 || dya > 1.25 || dyc > 1.25) continue; if (rectGap(W.surf, r2) < 1.2) continue;
        cur = A; if (conflict(W.boxes, (e) => e.obj === Ab.obj || (o2 && e.obj === C.objs.indexOf(o2))) || !prevOk(W.boxes, W.surf, null, true) || !pathClear(A, A.y, W.surf, W.surf.y1, W.boxes)) continue; W1 = W; p1 = q; break; }
      if (!W1) return fail("w1");
      cur = A; commitPiece(I1, p1[0], p1[1], p1[2], W1); const o1 = lastObj; adopt(W1.surf);
      const ign = (e) => e.obj === o1 || (o2 && e.obj === C.objs.indexOf(o2)); if (conflict(WC.boxes, ign) || !prevOk(WC.boxes, WC.surf, o1, false) || !pathClear(W1.surf, W1.surf.y1, WC.surf, WC.surf.y1, WC.boxes) || !pathClear(r2, r2.y, WC.surf, WC.surf.y1, WC.boxes)) return fail("wc");
      commitPiece(IC, pc[0], pc[1], pc[2], WC); adopt(WC.surf);
      if (keep) C.alts.push({ id, from: Ab.i, to: WC.surf.i, pads: [W2.surf.i], zone: zoneIdx }); return true;
    };
    // objets qui apparaissent et disparaissent en rythme, il faut sauter au bon moment
    MODS.blink = function (z) {
      const n = ri(2, 3); const per = pick(3.0, 3.6) * (diffName === "facile" ? 1.15 : diffName === "difficile" ? 0.9 : 1); const ph0 = R();
      for (let i = 0; i < n; i++) { const d = choose("plat", (q) => !q.k && q.tags.indexOf("big") < 0); const I = d && inst(d, "ub", "big", 1.6); if (!I) return false; const dy = pick(0, 0.45);
        if (!hopWith(I, sg(dy, gapF(z)) * pick(0.42, 0.62), dy, pick(-0.4, 0.4), { bl: { per, on: 0.62, ph: (ph0 + i * 0.3) % 1 } })) return false; }
      return MODS.hop(z);
    };
    // un objet qui tourne sur un grand cercle vertical, comme une nacelle de grande roue
    MODS.wheel = function (z) {
      snapDir(); const d = choose("plat", (q) => !q.k && q.tags.indexOf("big") < 0); const I = d && inst(d, "ub", "big", 1.8); if (!I) return false;
      const amp = pick(1.8, 2.5); const g1 = sg(0, gapF(z) * 0.6); const mv = { ax: Math.abs(hx) > 0.5 ? "cx" : "cz", amp, per: pick(6.5, 8) * (diffName === "facile" ? 1.15 : diffName === "difficile" ? 0.9 : 1), ph: R() };
      if (!hopWith(I, g1 + amp, pick(0, 0.4), 0, { mv, noRun: true, extra: { wheel: 1 } })) return false;
      const e = choose("plat"); const J = e && inst(e, "ubs", "big", 1.6); if (!J) return false; cur = Object.assign({}, cur); if (Math.abs(hx) > 0.5) { cur.x0 += hx * amp; cur.x1 += hx * amp; } else { cur.z0 += hz * amp; cur.z1 += hz * amp; }
      return !!hopWith(J, g1, pick(-0.2, 0.3), pick(-0.3, 0.3), { noRun: true, ignore: (q) => q.obj === lastObj });
    };
    // un virage sec, l'objet suivant n'est pas devant, il faut regarder autour
    MODS.turn = function (z) { steer(true); const ok = MODS.hop(z); return ok; };
    // les grandes structures construites par le code
    MODS.tpl = function (z) {
      const list = TPLS[U()]; if (!list || !list.length) return false; const T = PR.byId(one(list)); if (!T) return false; snapDir(); return placeTpl(T, z);
    };
    function placeTpl(T, z) {
      const f = pick(0.95, 1.12); const Lr = PR.layout(T, f); const E = Lr.boxes[Lr.route[0]]; const fv = [hx, hz], nv = [-hz, hx];
      const dy = pick(-0.2, 0.6); const g = Math.max(0.5, sg(dy, gapF(z)) * pick(0.5, 0.85)) * runF(); const lat = pick(-0.6, 0.6); const c0 = ctr(cur); const ld = runLen(cur, hx, hz);
      const farF = (c0[0] + fv[0] * ld / 2) * fv[0] + (c0[1] + fv[1] * ld / 2) * fv[1]; const cN = c0[0] * nv[0] + c0[1] * nv[1];
      const pf = farF + g - E.u0, pn = cN + lat - (E.v0 + E.v1) / 2, py = cur.y + dy - E.y1;
      const wb = Lr.boxes.map((b) => {
        const xs = [], zs = []; [[b.u0, b.v0], [b.u1, b.v0], [b.u0, b.v1], [b.u1, b.v1]].forEach((q) => { xs.push(fv[0] * (pf + q[0]) + nv[0] * (pn + q[1])); zs.push(fv[1] * (pf + q[0]) + nv[1] * (pn + q[1])); });
        const w = { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), z0: Math.min.apply(null, zs), z1: Math.max.apply(null, zs), y0: py + b.y0, y1: py + b.y1, k: b.k || "solid", zone: zoneIdx, w: Math.abs(b.v1 - b.v0), d: Math.abs(b.u1 - b.u0) };
        if (b.sv) w.sv = b.sv; if (b.mv) w.mv = Object.assign({}, b.mv, { ph: R() }); if (b.spin) w.spin = b.spin * (R() < 0.5 ? -1 : 1); if (b.cv) { const s2 = R() < 0.5 ? -1 : 1; w.cv = [fv[0] * 2.3 * s2, fv[1] * 2.3 * s2]; w.cvs = s2; } if (b.node === false) w.nonode = 1; return w;
      });
      if (conflict(wb, notLast) || !prevOk(wb, null, null, true)) return false;
      const id = C.objs.length; const base = boxes.length; wb.forEach((w) => { w.obj = id; commitBox(w, false); }); Lr.route.forEach((k) => C.nodes.push(base + k));
      const ang = datan2(-fv[1], fv[0]); C.objs.push({ t: T.id, proc: T.proc || null, style: T.style || null, b0: base, nb: wb.length, px: fv[0] * pf + nv[0] * pn, py, pz: fv[1] * pf + nv[1] * pn, ang, f, zone: zoneIdx, parts: Lr.parts }); lastObj = id;
      adopt(boxes[base + Lr.route[Lr.route.length - 1]]); keepDir = true; return true;
    }
    // grand repos de début et de fin de zone
    function restPiece(z, first) {
      const list = RESTS[U()].map((id) => PC.BY[id]).filter(Boolean);
      for (let k = 0; k < 10; k++) {
        const d = one(list); const I = inst(d, d.p.indexOf("u") >= 0 ? "u" : d.p.replace(/[tTo]/g, ""), "big", 3.6); if (!I || I.t.a < 14) continue;
        if (first) { const ox = -RAD, oz = 0; const W = worldOf(I, ox, -I.t.y, oz, { k: "solid" }); commitPiece(I, ox, -I.t.y, oz, W, { rest: 1 }); adopt(W.surf); W.surf.role = "start"; return W.surf; }
        const dy = pick(0.3, 0.8); const ob = hopWith(I, sg(dy, gapF(z)) * pick(0.55, 0.8), dy, pick(-0.5, 0.5), { k: "solid", extra: { rest: 1 } }); if (ob) { lastBox.role = "rest"; return lastBox; }
      }
      // repli, une grande île
      const I = { P: PC.pose(PC.BY.isle, "u", 1.05, 0) }; I.t = PC.bestTop(I.P, 3, 10, "big");
      if (first) { const W = worldOf(I, -RAD, -I.t.y, 0, { k: "solid" }); commitPiece(I, -RAD, -I.t.y, 0, W, { rest: 1 }); adopt(W.surf); W.surf.role = "start"; return W.surf; }
      for (let k = 0; k < 8; k++) { const dy = pick(0.2, 0.9); const ob = hopWith(I, sg(dy, 0.6), dy, pick(-1, 1), { k: "solid", extra: { rest: 1 } }); if (ob) { lastBox.role = "rest"; return lastBox; } steer(); }
      return null;
    }

    // repli sûr, une petite île plate droit devant, à distance facile
    function safeStep(z) {
      curMod = "repli"; const I = { P: PC.pose(PC.BY.isle_s, "u", 0.9, 0) }; I.t = PC.bestTop(I.P, 1, 2, "big");
      // d'abord un objet bien plat de l'univers, posé à l'endroit
      const onRamp = lastBox && lastBox.k === "ramp";
      for (let k = 0; k < 8; k++) { const d = choose("flat") || choose("rest"); if (!d) break; const cs = posesOf(d, "ubs"); if (!cs.length) continue; const P = PC.pose(d, cs[0], 1, ri(0, 3)); const t = PC.bestTop(P, 2.0, 5, "big"); if (!t) continue; if (!onRamp) snapDir(); const dy = 0.4; if (hopWith({ P, t }, sg(dy, 0.45), dy, 0, { k: "solid" })) return true; if (k > 3) steer(); }
      for (let k = 0; k < 14; k++) { if (!onRamp || k > 3) snapDir(); const dy = k < 6 ? 0.5 : 0.9; if (hopWith(I, sg(dy, 0.45), dy, 0, { k: "solid" })) return true; steer(k > 2); }
      const [ox, oy, oz] = solve(I, sg(1, 0.45), 1, 0); const W = worldOf(I, ox, oy, oz); commitPiece(I, ox, oy, oz, W); adopt(W.surf); return true;
    }
    // ---------- départ ----------
    zoneIdx = 0; hx = 0; hz = -1;
    const startB = restPiece(0, true); C.start = { x: (startB.x0 + startB.x1) / 2, y: startB.y1, z: (startB.z0 + startB.z1) / 2, ry: datan2(hx, hz) }; C.startBox = startB.i;
    C.zones.push({ i: 0, id: ids[0], theme: THEMES[ids[0]], name: NAMES[ids[0]], blurb: BLURBS[ids[0]], y0: 0, y1: 0, rest: startB.i, cps: [] });
    let lastMod = ""; const fails = {}; let keepDir = false;
    const BAZW = { hop: 4, stack: 2, tower: 2, climb: 2, beam: 2, tilt: 2, slide: 1, pegs: 2, bounce: 2, swing: 2, lift: 1, drift: 1, crumble: 2, spin: 1, sweep: 1, drops: 1, turn: 1, fork: 2, tpl: 1, blink: 2, wheel: 2 };
    function weightedPick(z) {
      const w = BAZ ? Object.assign({}, BAZW, WEIGHTS[ids[z]]) : WEIGHTS[ids[z]]; let tot = 0; const eff = {};
      for (const k in w) { eff[k] = w[k] * (k === lastMod && k !== "hop" ? 0.3 : 1) * ((k === "bounce" || k === "lift") && (lastMod === "bounce" || lastMod === "lift" || lastMod === "swing") ? 0 : 1) * (fails[k] > 6 ? 0.2 : 1); tot += eff[k]; }
      let r = R() * tot; for (const k in eff) { r -= eff[k]; if (r <= 0) return k; } return "hop";
    }
    let guard = 0;
    for (let z = 0; z < nz; z++) {
      zoneIdx = z; const zc = C.zones[z] || (C.zones[z] = { i: z, id: ids[z], theme: THEMES[ids[z]], name: NAMES[ids[z]], blurb: BLURBS[ids[z]], y0: cur.y, y1: cur.y, rest: lastBox.i, cps: [] });
      if (z > 0) { stepNo++; reseed(stepNo); curMod = "rest"; steer(); const rb = skipSet.has(stepNo) ? null : restPiece(z, false); if (rb) { rb.zone = z; zc.rest = rb.i; } else { safeStep(z); zc.rest = lastBox.i; } }
      zc.y0 = cur.y; let cpDone = false;
      while (guard++ < 4000) {
        const climbed = cur.y - zc.y0; if (climbed >= HZ) { zc.y1 = cur.y; zc.restEnd = lastBox.i; break; }
        stepNo++; reseed(stepNo); if (keepDir) keepDir = false; else steer(); if (skipSet.has(stepNo)) { safeStep(z); continue; } const st0 = snap(); let ok = false, tries = 0;
        while (!ok && tries++ < 10) { const name = tries > 7 ? "hop" : weightedPick(z); curMod = name; try { ok = MODS[name](z); } catch (e) { ok = false; } if (ok) lastMod = name; else { fails[name] = (fails[name] || 0) + 1; restore(st0); if (tries % 3 === 0) steer(); } }
        if (ok && !cpDone && climbed > HZ * 0.45 && lastBox && lastBox.k === "solid" && (lastBox.w || 0) >= 2.4 && !lastBox.mv) { cpDone = true; lastBox.cp = true; zc.cps.push(lastBox.i); }
        if (!ok) safeStep(z);
      }
    }
    // sommet
    zoneIdx = nz - 1; stepNo++; reseed(stepNo); curMod = "summit"; steer(); let top = null; if (skipSet.has(stepNo)) snapDir();
    for (let k = 0; k < 12 && !top; k++) { const I = { P: PC.pose(PC.BY.padl, "u", 1.25, 0) }; I.t = PC.bestTop(I.P, 3, 10, "big"); const dy = 0.8; const ob = hopWith(I, Math.min(sg(dy, 0.7), 3), dy, 0, { k: "solid", extra: { summit: 1 } }); if (ob) top = lastBox; else steer(k > 4); }
    if (!top) { const I = { P: PC.pose(PC.BY.padl, "u", 1.25, 0) }; I.t = PC.bestTop(I.P, 3, 10, "big"); const [ox, oy, oz] = solve(I, 2, 0.8, 0); const W = worldOf(I, ox, oy, oz); commitPiece(I, ox, oy, oz, W, { summit: 1 }); adopt(W.surf); top = W.surf; }
    top.role = "summit"; C.summit = top.i; C.summitTop = top.y1; C.height = top.y1; C.center = { cx: 0, cz: 0 }; C.half = RAD;
    C.zones.forEach((zz) => { zz.cx = 0; zz.cz = 0; if (!zz.y1) zz.y1 = zz.y0 + HZ; }); C.zones[nz - 1].y1 = top.y1;
    C.cps = []; C.zones.forEach((zz, i) => { if (i > 0) C.cps.push(zz.rest); zz.cps.forEach((c) => C.cps.push(c)); }); C.cps.sort((a, b) => boxes[a].y1 - boxes[b].y1);

    // ---------- couloirs de saut de la route, rien ne doit s'y glisser ----------
    const corridors = []; for (let k = 0; k + 1 < C.nodes.length; k++) { const a = boxes[C.nodes[k]], b = boxes[C.nodes[k + 1]]; const ca = ctr(a), cb = ctr(b); for (let s = 0; s <= 6; s++) { const f = s / 6; const x = ca[0] + (cb[0] - ca[0]) * f, z = ca[1] + (cb[1] - ca[1]) * f, y = a.y1 + (b.y1 - a.y1) * f; corridors.push({ x0: x - 1.2, x1: x + 1.2, z0: z - 1.2, z1: z + 1.2, y0: y - 0.6, y1: y + 2.8 }); } }
    const hitsCorr = (list) => list.some((b) => corridors.some((c) => b.x1 > c.x0 && b.x0 < c.x1 && b.z1 > c.z0 && b.z0 < c.z1 && b.y1 > c.y0 && b.y0 < c.y1));

    // ---------- objets d'appui sous la route, pour l'impression d'un grand assemblage ----------
    const ROUTE_OBJ = C.objs.length; let nSup = 0;
    for (let oi = 0; oi < ROUTE_OBJ && nSup < 140; oi++) {
      reseed("sup" + oi); const o = C.objs[oi]; if (o.t !== "pc" || o.ramp || o.mv || o.cru || o.rest || R() > 0.42) continue; zoneIdx = o.zone; const base = boxes[o.sb];
      const d = choose("plat") || choose("big"); if (!d) continue; const cs = posesOf(d, "ubsn"); if (!cs.length) continue; const P = PC.pose(d, one(cs), pick(0.9, 1.2), ri(0, 3));
      // sous l'objet, en contact, un peu décalé
      let y0 = Infinity; for (let k = 0; k < o.nb; k++) y0 = Math.min(y0, boxes[o.b0 + k].y0);
      const ox = (base.x0 + base.x1) / 2 + pick(-0.4, 0.4) * (base.x1 - base.x0), oz = (base.z0 + base.z1) / 2 + pick(-0.4, 0.4) * (base.z1 - base.z0), oy = y0 - P.size[1] + 0.02;
      const W = { boxes: P.boxes.map((b) => ({ x0: ox + b[0], x1: ox + b[1], y0: oy + b[2], y1: oy + b[3], z0: oz + b[4], z1: oz + b[5], k: "solid", sup: 1 })) };
      if (conflict(W.boxes, (e) => e.obj === oi) || hitsCorr(W.boxes)) continue;
      const id = C.objs.length; W.boxes.forEach((b) => { b.obj = id; curMod = "appui"; commitBox(b, false); });
      C.objs.push({ t: "pc", id: d.id, m: d.m, src: PC.srcOf(d.m), s: P.s, e: P.e, q: P.q, c: P.c, off: P.off, px: ox, py: oy, pz: oz, zone: o.zone, b0: W.boxes[0].i, nb: W.boxes.length, sup: 1 }); nSup++;
    }

    // ---------- raccourcis secrets, une colonne de plots cachés qui saute une bonne partie d'un étage ----------
    C.secrets = []; const noSc = opts.noSc || []; let scId = 0; const nN = C.nodes.length;
    for (let z = 0; z < nz && scId < 4; z++) {
      let made = false; reseed("sec" + z);
      const zn = []; for (let k = 1; k < nN - 4; k++) if (boxes[C.nodes[k]].zone === z) zn.push(k);
      for (let tries = 0; tries < 60 && !made && zn.length; tries++) {
        const ka = zn[ri(0, zn.length - 1)]; const A = boxes[C.nodes[ka]]; if (A.zone !== z || A.k !== "solid" || (A.w || 0) < 1.8 || A.mv) continue;
        let kb = -1; for (let k = ka + 8; k < nN - 1; k++) { const B = boxes[C.nodes[k]]; const dyB = B.y1 - A.y1; if (dyB < 9) continue; if (dyB > 19) break; if (B.k !== "solid" || B.mv) continue; const dh = dhyp((B.x0 + B.x1) / 2 - (A.x0 + A.x1) / 2, (B.z0 + B.z1) / 2 - (A.z0 + A.z1) / 2); if (dh < 15 && dh > 3) { kb = k; break; } }
        if (kb < 0) continue; const B = boxes[C.nodes[kb]];
        const ax = (A.x0 + A.x1) / 2, az = (A.z0 + A.z1) / 2, bx = (B.x0 + B.x1) / 2, bz = (B.z0 + B.z1) / 2; const dyB = B.y1 - A.y1;
        const dx = bx - ax, dz = bz - az, dl = dhyp(dx, dz) || 1, ux = dx / dl, uz = dz / dl;
        const tEdge = Math.min(Math.abs(ux) > 1e-3 ? (A.x1 - A.x0) / 2 / Math.abs(ux) : 99, Math.abs(uz) > 1e-3 ? (A.z1 - A.z0) / 2 / Math.abs(uz) : 99);
        const p0x = ax + ux * (tEdge + 0.82), p0z = az + uz * (tEdge + 0.82);
        const nh = Math.max(2, Math.ceil((dyB - 0.2) / 4.6)); const step = (dyB - 0.2) / nh; const tB = Math.min(Math.abs(ux) > 1e-3 ? (B.x1 - B.x0) / 2 / Math.abs(ux) : 99, Math.abs(uz) > 1e-3 ? (B.z1 - B.z0) / 2 / Math.abs(uz) : 99); const endX = bx - ux * (tB + 1.3), endZ = bz - uz * (tB + 1.3); const pads = [];
        for (let k = 0; k < nh; k++) { const fr = nh > 1 ? k / (nh - 1) : 0; const px = p0x + (endX - p0x) * fr, pz = p0z + (endZ - p0z) * fr; const tp = A.y1 + 0.2 + step * k; pads.push({ x0: px - 0.8, x1: px + 0.8, z0: pz - 0.8, z1: pz + 0.8, y0: tp - 0.35, y1: tp, k: "spring", sv: 17.5, zone: A.zone, w: 1.6, d: 1.6, look: "secret", sc: scId, nonode: 1 }); }
        if (dhyp(endX - p0x, endZ - p0z) / Math.max(1, nh - 1) > 3.4) continue;
        const colFree = (p, k) => { const tp = (k + 1 < pads.length ? pads[k + 1].y1 : B.y1) + 1.95; const big = { x0: p.x0 - 0.22, x1: p.x1 + 0.22, z0: p.z0 - 0.22, z1: p.z1 + 0.22 }; for (const c of cells(big, 0)) { const a = grid.get(c); if (!a) continue; for (const q of a) { const e = boxes[q]; if (e === A) continue; const r = reach(e); if (big.x1 > r.x0 && big.x0 < r.x1 && big.z1 > r.z0 && big.z0 < r.z1 && tp > r.y0 && p.y0 - 0.6 < r.y1) return false; } } return true; };
        if (!pads.every(colFree)) continue; if (noSc.indexOf(scId) < 0) { curMod = "secret"; pads.forEach((p) => commitBox(p, false)); C.secrets.push({ id: scId, from: A.i, to: B.i, pads: pads.map((p) => p.i), x: ax + (dx / dl) * 1.0, y: A.y1, z: az + (dz / dl) * 1.0, zone: A.zone }); }
        made = true; scId++;
      }
    }
    boxes.forEach((b) => { b.th = b.y1 - b.y0; });
    C.grav = C.zones.map((zz) => ({ y0: zz.y0 - 1, y1: zz.y1 + 4, g: zz.theme === "espace" ? 0.62 : 1 })).filter((q) => q.g !== 1);
    return C;
  }

  function zoneAt(C, y) { let z = 0; for (let i = 0; i < C.zones.length; i++) if (y >= C.zones[i].y0 - 1.5) z = i; return z; }
  function netFor(C, bestY) { let r = C.startBox; for (let i = 0; i < C.zones.length; i++) { if (bestY >= C.boxes[C.zones[i].rest].y1 - 0.5) r = C.zones[i].rest; } return r; }

  // empreinte du parcours, pour vérifier que chaque joueur a bien le même
  function fingerprint(C) { let h = 2166136261 >>> 0; const add = (v) => { const q = Math.round(v * 1000) | 0; h = Math.imul(h ^ (q & 0xffff), 16777619) >>> 0; h = Math.imul(h ^ (q >>> 16 & 0xffff), 16777619) >>> 0; }; C.boxes.forEach((b) => { add(b.x0); add(b.x1); add(b.y0); add(b.y1); add(b.z0); add(b.z1); }); add(C.nodes.length); add(C.objs.length); return h.toString(36) + "-" + C.boxes.length; }
  return { ORDER, THEMES, NAMES, BLURBS, DIFF, generate, maxGap, envelope, measureEnvelope, rng, hash, zoneAt, netFor, trial, fingerprint };
});
