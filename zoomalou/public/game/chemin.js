// ============================================================
// ZOOMALOU, le rallye en pleine nature (partagé serveur et client)
// Le paysage existe d'abord. Des collines, des vallons, des montagnes. Une piste le traverse ensuite, posée à même le sol.
// Elle suit la pente du terrain, penche avec lui, se creuse d'ornières. Pas de barrière, pas de remblai, pas de route en l'air.
// La hauteur du sol sort d'une seule fonction, ground(), qui sert à la suspension, aux arbres et à l'image. On roule sur ce qu'on voit.
// Cette fonction n'utilise que des opérations exactes, pour que le serveur et tous les navigateurs trouvent la même chose.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./track.js"));
  else root.ZoomChemin = factory(root.ZoomTrack);
})(typeof window !== "undefined" ? window : globalThis, function (Track) {
  const STEP = Track.STEP, SURF = Track.SURF, FLAG = Track.FLAG, OBS_IDS = Track.OBS_IDS;
  const mulberry32 = Track.mulberry32, hashSeed = Track.hashSeed;
  const HARD = 60; // au delà de cette distance du bord, une limite invisible. La voiture y est déjà presque arrêtée
  const G = 12.5; // gravité du rallye, un peu plus forte que la vraie pour que les sauts restent nerveux
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  // réglages de chaque zone
  // hills hauteur des grandes collines, des vallons et des buttes. ridge pour des crêtes. rough irrégularité du sol sous les roues
  // R rayon des virages, th angle, straight lignes droites, hair part d'épingles, w demi largeur de la piste, gm pente maximale
  // par kilomètre, crest bosses à sauter, dip cuvettes, whoop séries de vagues, mud fosses de boue, puddle flaques, ford ruisseaux, root racines et branches, log troncs, isle arbre au milieu, rock rochers sur la piste
  const ZN = {
    foret: { surf: SURF.DIRT, hills: [30, 13, 3.0], ridge: 0, rough: 1.0, R: [36, 135], th: [0.45, 2.0], straight: [12, 46], pStraight: 0.12, hair: 0.12, w: [4.1, 5.0], vw: [1.0, 1.8], gm: 0.17, crest: 3.4, dip: 2.2, whoop: 1.0, fork: 1.15, pont: 0.4, ditch: 1.1, step: 0.8, bowl: 1.6, mud: 2.2, puddle: 5, ford: 0.8, root: 9, log: 3.6, isle: 2.0, rock: 1.6, tree: 1.25 },
    campagne: { surf: SURF.DIRT, hills: [26, 9, 1.4], ridge: 0, rough: 0.62, R: [48, 200], th: [0.4, 1.7], straight: [22, 90], pStraight: 0.18, hair: 0.06, w: [4.4, 5.4], vw: [1.2, 2.2], gm: 0.12, crest: 3.0, dip: 1.6, whoop: 0.8, fork: 1.05, pont: 0.35, ditch: 1.3, step: 0.6, bowl: 1.4, mud: 1.2, puddle: 4, ford: 0.4, root: 0, log: 0, isle: 0.7, rock: 0.3, bale: 1.8, tree: 0.16 },
    montagne: { surf: SURF.GRAVEL, hills: [92, 30, 5.0], ridge: 1, rough: 0.95, R: [33, 125], th: [0.6, 2.2], straight: [10, 42], pStraight: 0.1, hair: 0.26, w: [4.2, 5.1], vw: [0.8, 1.6], gm: 0.21, crest: 2.8, dip: 1.6, whoop: 0.7, fork: 0.8, pont: 0.8, ditch: 0.4, step: 1.3, bowl: 2.0, mud: 0, puddle: 1, ford: 0.4, root: 0.8, log: 0.4, isle: 0.2, rock: 3.4, tree: 0.3 },
    falaise: { surf: SURF.GRAVEL, hills: [34, 9, 1.6], ridge: 0, rough: 0.6, R: [54, 170], th: [0.4, 1.5], straight: [16, 56], pStraight: 0.16, hair: 0, w: [4.3, 5.0], vw: [0.7, 1.2], gm: 0.13, crest: 1.4, dip: 1.0, whoop: 0.3, fork: 1.5, pont: 0.8, ditch: 0, step: 0.8, bowl: 0, mud: 0, puddle: 1, ford: 0, root: 0, log: 0, isle: 0, rock: 1.4, cliff: true, cpEvery: 105, tree: 0.2 },
    neige: { surf: SURF.SNOW, hills: [62, 20, 3.4], ridge: 0.5, rough: 0.78, R: [42, 165], th: [0.45, 1.9], straight: [14, 56], pStraight: 0.14, hair: 0.13, w: [4.4, 5.4], vw: [1.2, 2.0], gm: 0.17, crest: 3.0, dip: 1.8, whoop: 0.8, fork: 1.0, pont: 0.5, ditch: 0.6, step: 1.1, bowl: 1.9, mud: 0, puddle: 0, ford: 0, root: 0, log: 1.0, isle: 0.8, rock: 0.8, ice: 1.3, tree: 0.7 },
  };
  const ZIDS = ["foret", "campagne", "montagne", "falaise", "neige"];
  const VOID_DEPTH = 58, WALL_H = 24;
  // zones voisines. On passe d'une zone à une autre seulement si c'est logique
  const ADJ = { foret: ["campagne", "montagne"], campagne: ["foret", "montagne", "falaise"], montagne: ["foret", "campagne", "falaise", "neige"], falaise: ["campagne", "montagne"], neige: ["montagne"] };
  const LENGTHS = [1000, 1600, 2400, 3600, 5200];
  const ZCOUNT = [1, 2, 3, 4, 5];
  // ce qui pousse ou traîne. kind, rayon solide, hauteur solide, sorte de choc
  const PK = [
    { id: "pin", r: 0.42, h: 14, ob: "arbre" }, { id: "feuillu", r: 0.5, h: 12, ob: "arbre" }, { id: "rocher", r: 1.0, h: 1.3, ob: "caillou" }, { id: "souche", r: 0.55, h: 0.8, ob: "tronc" }, { id: "meule", r: 0.95, h: 1.5, ob: "haie" },
    { id: "couche", r: 0.5, h: 1.0, ob: "tronc" }, { id: "mort", r: 0.36, h: 9, ob: "arbre" }, { id: "piquet", r: 0.14, h: 1.2, ob: "arbre" }, { id: "buisson", r: 0, h: 0, ob: "" },
  ];
  const K = {}; PK.forEach((p, i) => { K[p.id] = i; });

  const rdN = (d) => (a) => Array.from(a, (v) => +v.toFixed(d)), rd2 = rdN(2), rd3 = rdN(3), rd4 = rdN(4);
  function box(arr, hw, passes) { // moyenne glissante, garde la longueur
    const n = arr.length; let a = Float64Array.from(arr);
    for (let p = 0; p < passes; p++) {
      const b = new Float64Array(n); const pre = new Float64Array(n + 1); for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
      for (let i = 0; i < n; i++) { const lo = Math.max(0, i - hw), hi = Math.min(n - 1, i + hw); b[i] = (pre[hi + 1] - pre[lo]) / (hi - lo + 1); }
      a = b;
    }
    return a;
  }
  // bruit de valeur à deux dimensions, entre 0 et 1
  function hash2(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn2(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // ---------- le paysage ----------
  // collines d'amplitudes a1, a2, a3 et part de crêtes rg
  function relief(x, z, s, a1, a2, a3, rg) {
    const n1 = vn2(x * 0.00245 + 11.3, z * 0.00245 - 4.7, s); let h = (n1 - 0.5) * a1;
    if (rg > 0.01) { let q = 2 * vn2(x * 0.0036 - 7.1, z * 0.0036 + 2.9, s + 3) - 1; q = 1 - (q < 0 ? -q : q); h += (q * q - 0.35) * a1 * 0.55 * rg; }
    h += (vn2(x * 0.0074 + 3.1, z * 0.0074 + 8.8, s + 1) - 0.5) * a2 * 2 * 0.72; h += (vn2(x * 0.0215, z * 0.0215, s + 2) - 0.5) * a3 * 2;
    return h;
  }
  const _g = new Float64Array(6);
  // lecture d'une grille grossière qui dit partout la force du relief et les grands dénivelés de falaise
  function grid(c, x, z) {
    const g = c.g; let fx = (x - g.x) / g.s, fz = (z - g.z) / g.s; fx = clamp(fx, 0, g.w - 1.001); fz = clamp(fz, 0, g.h - 1.001); const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j; const a = (j * g.w + i) * 6, b = a + 6, e = a + g.w * 6, f = e + 6, D = g.d;
    for (let k = 0; k < 6; k++) _g[k] = (D[a + k] * (1 - u) + D[b + k] * u) * (1 - v) + (D[e + k] * (1 - u) + D[f + k] * u) * v;
    return _g;
  }
  // terrain nu, sans la piste. Canaux de la grille, a1 a2 a3 crêtes vide paroi
  function hills(c, x, z) { const g = grid(c, x, z); return relief(x, z, c.seed, g[0], g[1], g[2], g[3]) + g[5] * WALL_H; }
  // irrégularités du sol, entre 4 et 20 m de long
  const lumps = (c, x, z) => (vn2(x * 0.105, z * 0.105, c.seed + 7) - 0.5) * 0.52 + (vn2(x * 0.27, z * 0.27, c.seed + 8) - 0.5) * 0.17;

  // ---------- embranchements, ravins et pontons ----------
  // Un embranchement est une seconde piste décrite par son écart ub à la piste principale. a et b sont les indices où elle quitte puis rejoint la route.
  // Un ponton est un plancher de planches au dessus du sol. g0 et g1 bornent le trou, uh est sa demi largeur, y la hauteur du plancher à chaque indice
  function branchAt(tr, idx) { const L = tr.brs; if (!L) return null; for (let k = 0; k < L.length; k++) if (idx > L[k].a && idx < L[k].b) return L[k]; return null; }
  const at1 = (a, f) => { let i = Math.floor(f); if (i < 0) i = 0; if (i > a.length - 2) i = a.length - 2; const t = f - i; return a[i] + (a[i + 1] - a[i]) * t; };
  // distance au milieu de l'embranchement, mesurée en travers de lui. 99 quand il n'y en a pas
  function branchU(tr, idx, u) { const B = branchAt(tr, idx); if (!B) return 99; const f = idx - B.a; const d = (u - at1(B.u, f)) * at1(B.c, f); return d < 0 ? -d : d; }
  // de combien on est sorti de la route la plus proche, zéro ou moins quand on est dessus. w vaut le bord de la bande roulante
  function outAt(tr, idx, u, w) { const au = (u < 0 ? -u : u) - w; const B = branchAt(tr, idx); if (!B) return au; const f = idx - B.a; const d = (u - at1(B.u, f)) * at1(B.c, f); const e = (d < 0 ? -d : d) - B.w - B.vw * (w > tr.w[Math.max(0, Math.min(tr.n - 1, Math.round(idx)))] + 0.05 ? 1 : 0); return e < au ? e : au; }
  // le plancher sous un point, ou null. o reçoit la hauteur, l'écart au milieu et la demi largeur
  // in0 et in1, faux tant que le plancher touche encore la route de ce côté, donc sans garde-corps
  const _dk = { in0: -1, in1: 1, y: 0, d: 0, hw: 0, p: null, gap: false };
  function deckAt(tr, idx, u) {
    const L = tr.ponts; if (!L || !L.length) return null; for (let k = 0; k < L.length; k++) { const p = L[k]; if (idx < p.a || idx > p.b) continue; let d = u; if (p.br >= 0) { const B = tr.brs[p.br], f = idx - B.a; d = (u - at1(B.u, f)) * at1(B.c, f); } if (d > p.hw + 1.2 || d < -p.hw - 1.2) continue; _dk.y = at1(p.y, (idx - p.a) * 4); _dk.d = d; _dk.hw = p.hw; _dk.p = p; _dk.gap = idx > p.g0 && idx < p.g1; _dk.in0 = -1; _dk.in1 = 1; if (p.br >= 0) { const B = tr.brs[p.br], ub = at1(B.u, idx - B.a), c = at1(B.c, idx - B.a); if ((ub < 0 ? -ub : ub) * c < tr.w[Math.floor(idx)] * c + p.hw + 0.5) { if (ub > 0) _dk.in0 = 0; else _dk.in1 = 0; } } return _dk; } return null;
  }
  function pontNear(tr, idx) { const L = tr.ponts; if (!L) return null; for (let k = 0; k < L.length; k++) if (idx > L[k].a - 4 && idx < L[k].b + 4) return L[k]; return null; }

  const bkCache = new WeakMap();
  function buckets(tr, key, size) { let m = bkCache.get(tr); if (!m) { m = {}; bkCache.set(tr, m); } if (m[key]) return m[key]; const b = new Map(); (tr[key] || []).forEach((p) => { const k = Math.floor(p.i / size); let l = b.get(k); if (!l) { l = []; b.set(k, l); } l.push(p); }); m[key] = b; return b; }

  // hauteur du sol au point x z, dont la projection sur la piste est l'indice idx et l'écart latéral u
  // yc, la hauteur de la voiture. Avec elle on roule sur les pontons, mais pas quand on est déjà tombé dessous
  function ground(tr, idx, u, x, z, yc) {
    const h = soil(tr, idx, u, x, z); if (yc === undefined || !tr.ponts || !tr.ponts.length) return h;
    const d = deckAt(tr, idx, u); if (!d || d.gap || d.d > d.hw + 0.9 || d.d < -d.hw - 0.9 || yc < d.y - 1.25) return h; return h > d.y ? h : d.y;
  }
  function soil(tr, idx, u, x, z) {
    const c = tr.chemin; let i = Math.floor(idx); if (i < 0) i = 0; if (i > tr.n - 2) i = tr.n - 2; let t = idx - i; if (t < 0) t = 0; else if (t > 1) t = 1; const q = 1 - t, j = i + 1;
    const w = tr.w[i] * q + tr.w[j] * t, y = tr.y[i] * q + tr.y[j] * t, ro = c.ro[i] * q + c.ro[j] * t, ti = c.tilt[i] * q + c.tilt[j] * t;
    const au = u < 0 ? -u : u; const lim = w + 3; const uc = u > lim ? lim : u < -lim ? -lim : u;
    // la piste. Dévers, deux ornières douces, talus arrondi au bord
    const rel = au / w; let h = y + ti * uc; const lp = lumps(c, x, z);
    const off = sm((au - w * 0.8) / 6);
    h += lp * ro * (1 + 1.5 * off);
    if (rel < 1.1) { const a = (au - 0.95) / 0.62; const a2 = a * a; if (a2 < 1) { const k = 1 - a2; h -= c.rut[i] * k * k; } }
    const d = au - w - 0.4;
    if (d > 0) {
      const H = hills(c, x, z); const gap = H - y; const ag = gap < 0 ? -gap : gap; const L = Math.min(46, 9 + ag * 2.3); const k = sm(d / L);
      h = h * (1 - k) + (H + lp * 2.5 * ro) * k;
      const berm = d < 2.4 ? d / 1.2 : 0; if (berm > 0) { const bb = berm > 1 ? 2 - berm : berm; h += c.berm[i] * sm(bb); }
      const B = branchAt(tr, idx); let bw = 0, by = 0; if (B && !B.deck) { const f = idx - B.a, bu = at1(B.u, f), bd0 = (u - bu) * at1(B.c, f), bd = bd0 < 0 ? -bd0 : bd0; const e = bd - B.w - 0.3; bw = (1 - sm(e / 9)) * sm(d / 3.2); if (bw > 0) { by = at1(B.y, f) + lp * ro * (1 + 1.2 * sm(e / 5 + 0.3)); if (bd < B.w * 1.1) { const a = (bd - 0.95) / 0.62, a2 = a * a; if (a2 < 1) { const k3 = 1 - a2; by -= (0.05 + 0.09 * B.mud) * k3 * k3; } } if (e > 0 && e < 2.4) { const bb = e / 1.2; by += 0.14 * sm(bb > 1 ? 2 - bb : bb); } h = h * (1 - bw) + by * bw; } }
      if (c.vm) {
        const vs = c.vs[i], side = u > 0 ? 1 : -1; const vm = c.vm[i] * q + c.vm[j] * t; const gg = grid(c, x, z); const far = sm((d - 14) / 60);
        const mm = (vs === side ? vm : 0) * (1 - far) + gg[4] * far * (vs === -side ? 0 : 1);
        if (mm > 0.002) { const p = 0.78 * sm((d - 0.3) / 3.4) + 0.22 * sm((d - 3) / 26); h -= VOID_DEPTH * mm * p; }
        if (vs === -side && vm > 0.002) h += WALL_H * vm * (1 - far) * sm((d - 0.8) / 11) * (0.8 + 0.4 * vn2(x * 0.05, z * 0.05, c.seed + 9)) * (1 - 0.6 * gg[5]);
      }
    }
    // ruisseaux. Ils creusent leur lit de part et d'autre de la piste
    const F = tr.fords; for (let f = 0; f < F.length; f++) { const o = F[f]; const dx = x - o.x, dz = z - o.z; const ds = dx * o.tx + dz * o.tz; if (ds > 7 || ds < -7) continue; const lat = dx * o.rx + dz * o.rz; const la = lat < 0 ? -lat : lat; if (la > 60) continue; const r = ds / 7, k = 1 - r * r; const dep = la < w ? 0.42 : 0.42 + 0.55 * sm((la - w) / 4); h -= dep * k * k * (1 - sm((la - 40) / 20)); }
    // ravins sous les pontons et fossés à sauter
    const RV = tr.ravins; if (RV) for (let f = 0; f < RV.length; f++) { const o = RV[f]; const dx = x - o.x, dz = z - o.z; let ds = dx * o.tx + dz * o.tz; if (ds < 0) ds = -ds; if (ds > o.w + o.s) continue; const lat = dx * o.rx + dz * o.rz, la = lat < 0 ? -lat : lat; if (la > o.L + o.F) continue; const k = 1 - sm((ds - o.w) / o.s); h -= o.D * k * (1 - sm((la - o.L) / o.F)) * (0.86 + 0.28 * vn2(x * 0.06, z * 0.06, c.seed + 11)); }
    // flaques, le sol se creuse sous l'eau
    if (tr.puddles.length && au < w + 2) { const b = buckets(tr, "puddles", 8), k0 = Math.floor(i / 8); for (let k = k0 - 1; k <= k0 + 1; k++) { const l = b.get(k); if (!l) continue; for (let e = 0; e < l.length; e++) { const o = l[e]; const dx = x - o.x, dz = z - o.z, R2 = o.r * o.r * 1.7, d2 = dx * dx + dz * dz; if (d2 >= R2) continue; const m = 1 - d2 / R2; h -= 0.17 * m * m * (3 - 2 * m); } } }
    // racines et branches au sol
    if (tr.ridges.length && au < w + 3) { const b = buckets(tr, "ridges", 8), k0 = Math.floor(i / 8); for (let k = k0 - 1; k <= k0 + 1; k++) { const l = b.get(k); if (!l) continue; for (let e = 0; e < l.length; e++) { const o = l[e]; const dx = x - o.x, dz = z - o.z; const ds = (dx * o.nx + dz * o.nz) / o.hw; if (ds > 1 || ds < -1) continue; const la = dx * -o.nz + dz * o.nx; if (la > o.len || la < -o.len) continue; const m = 1 - ds * ds; h += o.h * m * m; } } }
    return h;
  }
  // vrai quand il n'y a plus de sol praticable, dans le vide d'une falaise
  function voidAt(tr, idx, u) {
    const c = tr.chemin; if (!c.vm) return false; let i = Math.floor(idx); if (i < 0) i = 0; if (i > tr.n - 1) i = tr.n - 1; if (c.vm[i] < 0.45 || (u > 0 ? 1 : -1) !== c.vs[i]) return false;
    if ((u < 0 ? -u : u) - tr.w[i] <= 1.9) return false; const B = branchAt(tr, idx); if (B && !B.deck && branchU(tr, idx, u) < B.w + 2) return false; return true;
  }
  function edgeAt(tr, idx) { const e = tr.chemin.edge; let i = Math.floor(idx); if (i < 0) i = 0; if (i > tr.n - 2) i = tr.n - 2; let t = idx - i; if (t < 0) t = 0; else if (t > 1) t = 1; return e[i] + (e[i + 1] - e[i]) * t; }

  // 0 rien, 1 flaque d'eau, 2 flaque de boue
  function puddleAt(tr, x, z, idx) {
    if (!tr.puddles || !tr.puddles.length) return 0; const b = buckets(tr, "puddles", 8); const k0 = Math.floor(idx / 8);
    for (let k = k0 - 1; k <= k0 + 1; k++) { const l = b.get(k); if (!l) continue; for (let q = 0; q < l.length; q++) { const p = l[q]; const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz < p.r * p.r) return p.k + 1; } }
    return 0;
  }
  const _gs = { ph: null, d: 0, edge: 0, verge: false, pud: 0 };
  function groundState(tr, idx, u, x, z, air) {
    const i = Math.max(0, Math.min(tr.n - 1, Math.round(idx))); const o = _gs; o.ph = tr.zphys[tr.zn[i]]; o.edge = edgeAt(tr, idx); let au = u < 0 ? -u : u; o.br = null; const w0 = tr.w[i]; const B = branchAt(tr, idx); if (B) { const bd = branchU(tr, idx, u); if (bd - B.w < au - w0) { o.br = B; au = bd; o.edge = B.w + B.vw; o.d = au > o.edge ? au - o.edge : 0; o.verge = au > B.w + 0.3; o.pud = air ? 0 : puddleAt(tr, x, z, idx); return o; } } o.d = au > o.edge ? au - o.edge : 0; o.verge = au > w0 + 0.3; o.pud = air ? 0 : puddleAt(tr, x, z, idx); return o;
  }

  // ---------- la piste ----------
  function pickZones(rng, allowed, count) {
    const seq = []; let cur = allowed[Math.floor(rng() * allowed.length)]; seq.push(cur);
    while (seq.length < count) {
      let opts = (ADJ[cur] || []).filter((z) => allowed.includes(z)); if (!opts.length) opts = allowed.filter((z) => z !== cur); if (!opts.length) break;
      const prev = seq.length > 1 ? seq[seq.length - 2] : null; const fresh = opts.filter((z) => z !== prev); if (fresh.length && rng() < 0.75) opts = fresh;
      cur = opts[Math.floor(rng() * opts.length)]; seq.push(cur);
    }
    return seq;
  }

  function build(spec, attempt, force) {
    const rng = mulberry32(hashSeed(spec.seed + "nat" + attempt)); const R = (a, b) => a + (b - a) * rng(); const RR = (r) => R(r[0], r[1]);
    const size = clamp(Math.round(spec.size || 2), 1, 5); const dif = clamp(spec.difficulty || 3, 1, 5); const hk = [0.3, 0.65, 1, 1.4][clamp(spec.hills == null ? 2 : spec.hills, 0, 3)];
    const haz = ({ peu: 0.5, moyen: 1, beaucoup: 1.7 })[spec.elements] || 0.55 + 0.15 * dif; const Rk = [1.35, 1.18, 1, 0.88, 0.78][dif - 1]; const wk = [1.16, 1.08, 1, 0.95, 0.9][dif - 1];
    const seedN = hashSeed(spec.seed + "relief" + attempt) & 0xffff;
    // un tracé dessiné à la main garde sa forme, tout le reste est fabriqué
    let base = null; if (spec.trace) { try { base = Track.generate(Object.assign({}, spec, { rally: false, biome: "megapole", features: {} })); } catch (e) { base = null; } }
    const len = base ? base.length : LENGTHS[size - 1]; const n = base ? base.n : Math.round(len / STEP) + 1;
    const allowed = (Array.isArray(spec.zones) ? spec.zones : ZIDS).filter((z) => ZN[z]); const al = allowed.length ? allowed : ZIDS;
    const zc = base ? clamp(Math.round(len / 800), 1, 5) : ZCOUNT[size - 1]; const seq = pickZones(rng, al, al.length === 1 ? 1 : Math.max(zc, size >= 1 && al.length > 1 ? 2 : 1));
    const wts = seq.map(() => R(0.75, 1.3)); const wsum = wts.reduce((a, b) => a + b, 0); const zones = []; let acc = 0;
    seq.forEach((id, k) => { const a = k === 0 ? 0 : acc; acc = k === seq.length - 1 ? n - 1 : Math.min(n - 1, acc + Math.round((wts[k] / wsum) * (n - 1))); zones.push({ id, a, b: k === seq.length - 1 ? n - 1 : acc - 1 }); });
    const zn = new Uint8Array(n); zones.forEach((z, k) => { for (let i = z.a; i <= z.b; i++) zn[i] = k; });
    const zp = (i) => ZN[zones[zn[Math.max(0, Math.min(n - 1, i))]].id];

    // ----- plan. À chaque virage on compare plusieurs suites possibles et on garde celle qui épouse le mieux la pente -----
    let H = new Float64Array(n), X = new Float64Array(n), Z = new Float64Array(n); const plans = [];
    if (base) { for (let i = 0; i < n; i++) { X[i] = base.x[i]; Z[i] = base.z[i]; H[i] = base.h[i]; } }
    else {
      const hp = (x, z, q) => { const h = q.hills; return relief(x, z, seedN, h[0] * hk, h[1] * hk, h[2], q.ridge); };
      // places des embranchements, une boucle de la route qu'une seconde piste coupe ou contourne
      zones.forEach((zz, zk) => { const z = ZN[zz.id], Lz = (zz.b - zz.a) * STEP; let cnt = Math.floor(Lz / 1000 * z.fork * (0.55 + 0.45 * haz) * R(0.8, 1.2) + rng()); if (!cnt && Lz > 420 && (z.cliff || (zk === zones.length - 1 && !plans.length))) cnt = 1; const dz = rng() < 0.5 ? 1 : -1; let t = zz.a + (zk ? 22 : 46); for (let q = 0; q < cnt; q++) { const type = z.cliff ? "ponton" : rng() < 0.42 ? "ile" : "coupe"; const Rad = R(82, 112), th = type === "ile" ? R(0.4, 0.5) : R(0.52, 0.66); const L4 = Math.round(Rad * th / STEP); t += Math.round(R(4, Math.max(8, (zz.b - zz.a) / cnt - 4 * L4 - 60))); if (t + 4 * L4 + 26 > Math.min(zz.b, n - 60)) break; plans.push({ t, type, k: (z.cliff ? dz : rng() < 0.5 ? 1 : -1) / Rad, L4, zk }); t += 4 * L4 + 30; } });
      // places des ravins à franchir sur un ponton, une courte ligne droite glissée entre deux embranchements. Il y en a toujours au moins un
      { let made = 0; const LP = 52; const spot = (zz, zk, type) => { const LP = type ? 36 : 52; for (let q = 0; q < 24; q++) { const t = Math.round(R(zz.a + (zk ? 16 : 50), Math.min(zz.b, n - 60) - LP - 14)); if (t < 50 || t + LP > n - 60 || t < zz.a) continue; if (plans.some((p) => t < p.t + (p.L4 ? 4 * p.L4 : p.type === "pont" ? 52 : 36) + (type ? 20 : 30) && t + LP + (type || !p.L4 && p.type !== "pont" ? 20 : 30) > p.t)) continue; plans.push({ t, type: type || "pont", L4: 0, zk }); if (!type) made++; return true; } return false; };
        zones.forEach((zz, zk) => { const z = ZN[zz.id]; let c = Math.floor((zz.b - zz.a) * STEP / 1000 * z.pont * (0.6 + 0.4 * haz) * R(0.8, 1.2) + rng() * 0.8); while (c-- > 0) spot(zz, zk); }); if (!made) { const o = zones.map((zz, k) => k).sort((a, b) => ZN[zones[b].id].pont - ZN[zones[a].id].pont); for (const k of o) if (spot(zones[k], k)) break; }
        zones.forEach((zz, zk) => { const z = ZN[zz.id]; ["ditch", "step"].forEach((ty) => { if (!z[ty]) return; let c = Math.floor((zz.b - zz.a) * STEP / 1000 * z[ty] * (0.5 + 0.5 * haz) * R(0.8, 1.2) + rng() * 0.9); while (c-- > 0) spot(zz, zk, ty); }); }); }
      const kap = new Float64Array(n); H[0] = R(0, 6.283); const A0 = H[0]; let i = 26; let dirLast = rng() < 0.5 ? 1 : -1; let cx = Math.sin(H[0]) * 26 * STEP, cz = Math.cos(H[0]) * 26 * STEP, ch = H[0];
      while (i < n - 26) {
        const pl = plans.find((p) => !p.done && i >= p.t - 10); if (pl) { pl.done = true; const zz = zones[pl.zk]; if (pl.type === "pont") { if (i + 52 < n - 50 && i + 46 < zz.b && i >= zz.a) { pl.c = i + 25; for (let q = 0; q < 50; q++) { cx += Math.sin(ch) * STEP; cz += Math.cos(ch) * STEP; } i += 50; } continue; } if (!pl.L4) { if (i + 40 < n - 50 && i + 32 < zz.b && i >= zz.a) { pl.c = i + 12; for (let q = 0; q < 34; q++) { cx += Math.sin(ch) * STEP; cz += Math.cos(ch) * STEP; } i += 34; } continue; } const e = i + 4 * pl.L4; if (e + 14 < Math.min(zz.b, n - 50) && i >= zz.a) { pl.a = i; pl.b = e; for (let q = i; q < e; q++) { const s = Math.floor((q - i) / pl.L4); const k = s === 1 || s === 2 ? -pl.k : pl.k; kap[q] = k; ch += k * STEP; cx += Math.sin(ch) * STEP; cz += Math.cos(ch) * STEP; } i = e; const L = 7; for (let q = 0; q < L; q++) { cx += Math.sin(ch) * STEP; cz += Math.cos(ch) * STEP; } i += L; continue; } }
        const z = zp(i); const cands = []; const nc = z.ridge ? 7 : 5;
        for (let q = 0; q < nc; q++) {
          if (rng() < z.pStraight) { const L = Math.round(RR(z.straight) / STEP); cands.push({ L, k: 0, dir: 0 }); continue; }
          const hair = rng() < z.hair * (0.6 + 0.15 * dif); const Rad = (hair ? R(24, 34) : Math.exp(R(Math.log(z.R[0] * Rk), Math.log(z.R[1] * Rk)))); const th = hair ? R(1.7, 2.7) : RR(z.th) * (0.85 + 0.05 * dif);
          let dir = rng() < 0.7 ? -dirLast : dirLast; const off = ch - A0; if (Math.abs(off + dir * th) > 1.95) dir = off > 0 ? -1 : 1; if (Math.abs(off + dir * th) > 2.4) { cands.push({ L: Math.max(3, Math.round(Rad * 0.6 / STEP)), k: dir / Rad, dir }); continue; }
          cands.push({ L: Math.max(3, Math.round((Rad * th) / STEP)), k: dir / Rad, dir });
        }
        let best = null, bc = 1e9;
        cands.forEach((c) => { let x = cx, zz = cz, h = ch, cost = rng() * 0.5; let y0 = hp(x, zz, z); const m = Math.min(60, c.L + 22); for (let q = 1; q <= m; q++) { h += (q <= c.L ? c.k : 0) * STEP; x += Math.sin(h) * STEP; zz += Math.cos(h) * STEP; if (q % 6 === 0) { const y1 = hp(x, zz, z); const g = Math.abs(y1 - y0) / 12; cost += Math.max(0, g - z.gm * 0.7) * 9; y0 = y1; } } cost += Math.max(0, Math.abs(h - A0) - 1.2) * 0.8; if (cost < bc) { bc = cost; best = c; } });
        for (let q = 0; q < best.L && i + q < n - 26; q++) { kap[i + q] = best.k; ch += best.k * STEP; cx += Math.sin(ch) * STEP; cz += Math.cos(ch) * STEP; }
        i += best.L; if (best.dir) dirLast = best.dir;
      }
      const ks0 = box(kap, 6, 2); for (let q = 0; q < n - 1; q++) { H[q + 1] = H[q] + ks0[q] * STEP; X[q + 1] = X[q] + Math.sin((H[q] + H[q + 1]) / 2) * STEP; Z[q + 1] = Z[q] + Math.cos((H[q] + H[q + 1]) / 2) * STEP; }
      if (!force) { // la piste ne repasse pas près d'elle-même
        const cell = 80, g = new Map(); let bad = false;
        for (let q = 0; q < n && !bad; q++) {
          const gx = Math.floor(X[q] / cell), gz = Math.floor(Z[q] / cell);
          for (let a = -1; a <= 1 && !bad; a++) for (let b = -1; b <= 1 && !bad; b++) { const l = g.get((gx + a) + "," + (gz + b)); if (l) for (let w = 0; w < l.length; w++) { const j = l[w]; if (q - j > 60 && Math.hypot(X[q] - X[j], Z[q] - Z[j]) < 74) { bad = true; break; } } }
          const key = gx + "," + gz; let l = g.get(key); if (!l) { l = []; g.set(key, l); } l.push(q);
        }
        if (bad) return null;
      }
    }
    for (let q = 0; q < n; q++) { X[q] = +X[q].toFixed(2); Z[q] = +Z[q].toFixed(2); H[q] = +H[q].toFixed(4); }
    const ks = new Float64Array(n); for (let q = 1; q < n - 1; q++) { let d = H[q + 1] - H[q - 1]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; ks[q] = d / (2 * STEP); }

    // ----- côté du vide de chaque falaise -----
    const vs = new Int8Array(n), vm = new Float64Array(n); let anyCliff = false;
    zones.forEach((zz) => { if (!ZN[zz.id].cliff) return; anyCliff = true; let sg = rng() < 0.5 ? 1 : -1; const pf = plans.find((p) => p.a != null && ZN[zones[p.zk].id] === ZN[zz.id] && p.a >= zz.a && p.b <= zz.b); if (pf) sg = pf.k > 0 ? 1 : -1; const ramp = Math.max(8, Math.min(42, Math.floor((zz.b - zz.a) / 3))); for (let q = zz.a; q <= zz.b; q++) { vs[q] = sg; vm[q] = +sm(Math.min((q - zz.a) / ramp, (zz.b - q) / ramp, 1)).toFixed(3); } });

    // ----- grille du relief. Chaque case mélange les zones voisines, donc on change de pays en douceur -----
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let q = 0; q < n; q++) { x0 = Math.min(x0, X[q]); x1 = Math.max(x1, X[q]); z0 = Math.min(z0, Z[q]); z1 = Math.max(z1, Z[q]); }
    const CS = 48, M = 420; const gw = Math.ceil((x1 - x0 + 2 * M) / CS) + 2, gh = Math.ceil((z1 - z0 + 2 * M) / CS) + 2; const gd = new Float64Array(gw * gh * 6); const gx0 = +(x0 - M).toFixed(1), gz0 = +(z0 - M).toFixed(1);
    { const vv = new Float64Array(gw * gh), ww = new Float64Array(gw * gh);
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const x = gx0 + i * CS, z = gz0 + j * CS; let sw = 0, s0 = 0, s1 = 0, s2 = 0, s3 = 0, best = 1e18, bi = 0;
        for (let q = 0; q < n; q += 6) { const dx = x - X[q], dz = z - Z[q], d2 = dx * dx + dz * dz; if (d2 < best) { best = d2; bi = q; } const w = 1 / (900 + d2); const w2 = w * w * w; const zq = ZN[zones[zn[q]].id]; sw += w2; s0 += w2 * zq.hills[0]; s1 += w2 * zq.hills[1]; s2 += w2 * zq.hills[2]; s3 += w2 * zq.ridge; }
        const k = (j * gw + i) * 6; gd[k] = s0 / sw * hk; gd[k + 1] = s1 / sw * hk; gd[k + 2] = s2 / sw; gd[k + 3] = s3 / sw;
        if (anyCliff && vs[bi]) { const u = (x - X[bi]) * -Math.cos(H[bi]) + (z - Z[bi]) * Math.sin(H[bi]); const end = (bi === 0 || bi >= n - 7); if (!end) { if (u * vs[bi] > 0) vv[j * gw + i] = vm[bi]; else ww[j * gw + i] = vm[bi]; } }
      }
      if (anyCliff) for (let p = 0; p < 2; p++) [vv, ww].forEach((a) => { const b = a.slice(); for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) { const k = j * gw + i; a[k] = (4 * b[k] + 2 * (b[k - 1] + b[k + 1] + b[k - gw] + b[k + gw]) + b[k - gw - 1] + b[k - gw + 1] + b[k + gw - 1] + b[k + gw + 1]) / 16; } });
      for (let k = 0; k < gw * gh; k++) { gd[k * 6 + 4] = vv[k]; gd[k * 6 + 5] = ww[k]; } for (let k = 0; k < gd.length; k++) gd[k] = +gd[k].toFixed(3); }
    const ch = { seed: seedN, hard: HARD, g: { x: gx0, z: gz0, s: CS, w: gw, h: gh, d: gd }, vm: anyCliff ? vm : null, vs: anyCliff ? vs : null, vd: VOID_DEPTH };

    // ----- largeur -----
    const Wr = new Float64Array(n), Vr = new Float64Array(n); { let cw = RR(zp(0).w), cv = RR(zp(0).vw), tw = cw, tv = cv; for (let q = 0; q < n; q++) { if (q % 28 === 0) { const z = zp(q); tw = RR(z.w) * wk; tv = RR(z.vw); } cw += (tw - cw) * 0.05; cv += (tv - cv) * 0.05; Wr[q] = cw + Math.min(0.9, Math.abs(ks[q]) * 26); Vr[q] = cv; } }

    // ----- hauteur. La piste suit le terrain, lissée comme par des années de passages, et penche avec lui -----
    const Yh = new Float64Array(n); for (let q = 0; q < n; q++) Yh[q] = hills(ch, X[q], Z[q]);
    let Y = box(Yh, 7, 2);
    { const gm = new Float64Array(n); for (let q = 0; q < n; q++) gm[q] = zp(q).gm * (0.8 + 0.2 * hk) * STEP; const gs = box(gm, 12, 1);
      for (let p = 0; p < 6; p++) { const f = Y.slice(), b = Y.slice(); for (let q = 1; q < n; q++) f[q] = clamp(f[q], f[q - 1] - gs[q], f[q - 1] + gs[q]); for (let q = n - 2; q >= 0; q--) b[q] = clamp(b[q], b[q + 1] - gs[q], b[q + 1] + gs[q]); for (let q = 0; q < n; q++) Y[q] = (f[q] + b[q]) / 2; }
      Y = box(Y, 4, 2); }
    for (let q = 0; q < 26; q++) Y[q] = lerp(Y[26], Y[q], sm((q - 12) / 14)); for (let q = n - 24; q < n; q++) Y[q] = Y[n - 25];
    const tl = new Float64Array(n); for (let q = 0; q < n; q++) { const rx = -Math.cos(H[q]), rz = Math.sin(H[q]); const s = (hills(ch, X[q] + rx * 5, Z[q] + rz * 5) - hills(ch, X[q] - rx * 5, Z[q] - rz * 5)) / 10; const bank = clamp(ks[q] * 2.4, -0.085, 0.085); // virage relevé par l'usure, l'extérieur monte
      const zz = zp(q); tl[q] = clamp(s * 0.55, -0.11, 0.11) * (zz.cliff ? 0.3 : 1) + bank; if (vm[q] > 0.3) tl[q] = clamp(tl[q], -0.05, 0.05); }
    const bowls = []; zones.forEach((zz) => { const z = ZN[zz.id]; if (!z.bowl) return; let q = zz.a + 20; while (q < zz.b - 12 && q < n - 50) { if (Math.abs(ks[q]) < 1 / 62) { q++; continue; } let e = q; const s = ks[q] > 0 ? 1 : -1; while (e < zz.b && ks[e] * s > 1 / 75) e++; const pf = plans.some((p) => p.a != null && e > p.a - 6 && q < p.b + 6); if (e - q >= 11 && !pf && rng() < Math.min(0.85, z.bowl * 0.4)) { const A = R(0.2, 0.29); for (let p = Math.max(1, q - 5); p <= Math.min(n - 2, e + 5); p++) tl[p] = s * A * sm(Math.min((p - q + 6) / 9, (e + 6 - p) / 9)) + tl[p] * 0.3; bowls.push([q, e]); } q = e + 1; } });
    const tilt = box(tl, 6, 2); for (let q = 0; q < n; q++) tilt[q] *= sm((q - 14) / 20) * sm((n - 10 - q) / 20);

    // ----- places prises, pour ne pas empiler les difficultés -----
    const used = new Uint8Array(n); const mark = (a, b, pad) => { for (let q = Math.max(0, a - pad); q <= Math.min(n - 1, b + pad); q++) used[q] = 1; }; const isFree = (a, b) => { if (a < 44 || b > n - 40) return false; for (let q = a; q <= b; q++) if (used[q]) return false; return true; };
    const maxK = (a, b) => { let m = 0; for (let q = Math.max(0, a); q <= Math.min(n - 1, b); q++) m = Math.max(m, Math.abs(ks[q])); return m; };
    const each = (zz, perKm, fn) => { const cnt = Math.round(((zz.b - zz.a) * STEP / 1000) * perKm * R(0.75, 1.25) + rng() * 0.4); for (let b = 0; b < cnt; b++) for (let tryN = 0; tryN < 70; tryN++) { if (fn(Math.round(R(zz.a + 14, zz.b - 14)))) break; } };
    const SF = new Uint8Array(n); for (let q = 0; q < n; q++) SF[q] = zp(q).surf; const FL = new Int32Array(n); for (let q = 0; q < n; q++) FL[q] |= FLAG.VERGE;
    const ro = new Float64Array(n), rut = new Float64Array(n), berm = new Float64Array(n), mud = new Float64Array(n); for (let q = 0; q < n; q++) { const z = zp(q); ro[q] = z.rough * (0.78 + 0.11 * dif); rut[q] = z.surf === SURF.DIRT ? 0.055 : z.surf === SURF.SNOW ? 0.05 : 0.03; berm[q] = z.surf === SURF.SNOW ? 0.32 : 0.16; }

    // ----- embranchements. La seconde piste est tracée dans le plan, puis rapportée à la piste principale, indice par indice -----
    const brs = [], ponts = [], ravins = [];
    plans.forEach((p) => { if (p.a == null) return; const a = p.a - 5, b = p.b + 5; const ax = X[a], az = Z[a], bx = X[b], bz = Z[b]; const D = Math.hypot(bx - ax, bz - az), M = 260; const pts = [];
      if (p.type === "ile") { const nx = (bx - ax) / D, nz = (bz - az) / D; for (let q = a; q <= b; q++) { const dx = X[q] - ax, dz = Z[q] - az, al = dx * nx + dz * nz; pts.push([ax + 2 * al * nx - dx, az + 2 * al * nz - dz]); } }
      else { const m0x = Math.sin(H[a]) * D, m0z = Math.cos(H[a]) * D, m1x = Math.sin(H[b]) * D, m1z = Math.cos(H[b]) * D; for (let e = 0; e <= M; e++) { const t = e / M, t2 = t * t, t3 = t2 * t; const h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2; pts.push([h0 * ax + h1 * m0x + h2 * bx + h3 * m1x, h0 * az + h1 * m0z + h2 * bz + h3 * m1z]); } }
      // à chaque indice, là où la normale de la piste coupe la seconde piste
      const U = new Float64Array(b - a + 1), CO = new Float64Array(b - a + 1); let k = 0, ok = true; for (let q = a; q <= b; q++) { const tx = Math.sin(H[q]), tz = Math.cos(H[q]); let s1 = 0; while (k < pts.length - 2) { s1 = (pts[k + 1][0] - X[q]) * tx + (pts[k + 1][1] - Z[q]) * tz; if (s1 >= 0) break; k++; } const s0 = (pts[k][0] - X[q]) * tx + (pts[k][1] - Z[q]) * tz; s1 = (pts[k + 1][0] - X[q]) * tx + (pts[k + 1][1] - Z[q]) * tz; const t = clamp(s1 - s0 > 1e-6 ? -s0 / (s1 - s0) : 0, 0, 1); const px = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pz = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t; U[q - a] = (px - X[q]) * -Math.cos(H[q]) + (pz - Z[q]) * Math.sin(H[q]); const ex = pts[k + 1][0] - pts[k][0], ez = pts[k + 1][1] - pts[k][1]; CO[q - a] = clamp((ex * tx + ez * tz) / Math.max(1e-6, Math.hypot(ex, ez)), 0.3, 1); if (Math.abs(U[q - a]) > 66) ok = false; if (k > 0 && k < pts.length) k = Math.max(0, k - 1); }
      if (!ok) return; U[0] = 0; U[U.length - 1] = 0; let peak = 0; for (let q = 0; q < U.length; q++) peak = Math.max(peak, Math.abs(U[q])); if (peak < 11) return;
      const w = p.type === "ile" ? R(3.9, 4.4) * wk : p.type === "ponton" ? 3.3 : R(3.5, 3.9) * wk; const near = (q) => sm((Math.abs(U[q]) - 5) / 9);
      const yy = new Float64Array(U.length); for (let q = 0; q < U.length; q++) { const i = a + q; yy[q] = hills(ch, X[i] - Math.cos(H[i]) * U[q], Z[i] + Math.sin(H[i]) * U[q]); } let ys = box(yy, 7, 2);
      const mainY = (q) => Y[a + q] + clamp(U[q], -Wr[a + q] - 3, Wr[a + q] + 3) * tilt[a + q];
      if (p.type === "ponton") { let q0 = 0, q1 = U.length - 1; while (Math.abs(U[q0]) < 7) q0++; while (Math.abs(U[q1]) < 7) q1--; const y0 = mainY(q0), y1 = mainY(q1); for (let q = q0; q <= q1; q++) ys[q] = lerp(y0, y1, (q - q0) / (q1 - q0)); for (let q = 0; q < U.length; q++) if (q < q0 || q > q1) ys[q] = mainY(q); }
      else { for (let q = 0; q < U.length; q++) ys[q] = lerp(mainY(q), ys[q], near(q)); const g = 0.17 * STEP; for (let e = 0; e < 5; e++) { for (let q = 1; q < U.length; q++) if (near(q) > 0) ys[q] = clamp(ys[q], ys[q - 1] - g, ys[q - 1] + g); for (let q = U.length - 2; q >= 0; q--) if (near(q) > 0) ys[q] = clamp(ys[q], ys[q + 1] - g, ys[q + 1] + g); } ys = box(ys, 3, 2); for (let q = 0; q < U.length; q++) ys[q] = lerp(mainY(q), ys[q], near(q)); }
      const zid = zones[p.zk].id; const B = { a, b, type: p.type, u: rd2(U), c: rd4(CO), y: null, w: +w.toFixed(2), vw: 1.1, surf: zp(p.a).surf, mud: 0, deck: p.type === "ponton" ? 1 : 0, lo: null, hi: null }; const mid = Math.round(U.length / 2);
      // la coupe est plus courte mais cabossée. Une belle bosse à sauter, des vagues ou de la boue
      if (p.type === "coupe") { const A = R(0.95, 1.45) * (0.75 + 0.1 * dif), L = 6; for (let q = -L; q <= L; q++) { const t = q / L, k2 = 1 - t * t; ys[mid - 4 + q] += A * k2 * k2 * (1 + 0.25 * t); } if (zid === "foret" || zid === "campagne") { B.surf = SURF.MUD; B.mud = 0.8; } else for (let q = 0; q < 14; q++) { const j = mid + 12 + q; if (j < U.length - 14) ys[j] += 0.26 * (0.5 - 0.5 * Math.cos(2 * Math.PI * q / 5)); } }
      if (p.type === "ile" && rng() < 0.6) { const A = R(0.8, 1.2) * (0.75 + 0.1 * dif), L = 8; for (let q = -L; q <= L; q++) { const t = q / L, k2 = 1 - t * t; ys[mid + q] += A * k2 * k2; } }
      B.y = rd3(ys); brs.push(B); mark(a, b, 8);
      // le ponton du bord du vide, avec son trou
      if (p.type === "ponton") { let q0 = 0, q1 = U.length - 1; while (Math.abs(U[q0]) < 1.5) q0++; while (Math.abs(U[q1]) < 1.5) q1--; addPont(brs.length - 1, a + q0, a + q1, (q) => at1(B.y, q - a), (q) => STEP * Math.max(0.35, 1 - U[clamp(Math.round(q - a), 0, U.length - 1)] * ks[clamp(Math.round(q), 0, n - 1)]) / CO[clamp(Math.round(q - a), 0, U.length - 1)], 3.3, true); }
    });
    // un plancher de a à b. ds donne la longueur vraie d'un indice à l'endroit q. Le bout avant le trou se relève, l'autre bord est un peu plus bas
    function addPont(br, a, b, yOf, ds, hw, gap) {
      const N = (b - a) * 4, y = new Float64Array(N + 2), S = new Float64Array(N + 2); for (let e = 1; e <= N + 1; e++) S[e] = S[e - 1] + ds(a + (e - 0.5) / 4) / 4; const tot = S[N], cS = tot * (br >= 0 ? R(0.44, 0.52) : 0.5); const G0 = gap ? R(8, 10) + 0.5 * dif : 0; const A = gap ? 0.85 + 0.05 * dif : 0.95; let g0 = -1, g1 = -1;
      for (let e = 0; e <= N + 1; e++) { let v = yOf(a + e / 4) + 0.06; const s = S[e]; if (gap) { const l = s - (cS - G0 / 2), r = s - (cS + G0 / 2); if (l <= 0) { const k = clamp(1 + l / 8.5, 0, 1); v += A * k * k; } else if (r < 0) v += A; else { const k = clamp(1 - r / 7, 0, 1); v += -0.12 * k * k; } if (l > 0 && g0 < 0) g0 = a + e / 4 - 0.12; if (r >= 0 && g1 < 0) g1 = a + e / 4 - 0.12; } else { const k = 1 - Math.abs(s - cS) / (tot * 0.5); v += A * sm(k * 1.15); } y[e] = v; }
      ponts.push({ a, b, br, hw, y: rd3(y), g0: gap ? +g0.toFixed(3) : 1e9, g1: gap ? +g1.toFixed(3) : 1e9, G: +G0.toFixed(2) });
    }

    // ruisseaux d'abord, la piste descend dans leur lit
    const fords = [];
    zones.forEach((zz) => { const z = ZN[zz.id]; each(zz, z.ford, (c) => { if (!isFree(c - 14, c + 14) || maxK(c - 12, c + 12) > 1 / 120 || Math.abs(Y[c + 12] - Y[c - 12]) > 2.6) return false; mark(c - 12, c + 12, 10); const m = Math.min(Y[c - 12], Y[c + 12], Y[c]); for (let q = c - 16; q <= c + 16; q++) Y[q] = lerp(Y[q], m - 0.35, sm(1.25 - Math.abs(q - c) / 13)); const L = 3; for (let q = c - L; q <= c + L; q++) SF[q] = SURF.WATER; fords.push({ i: c, a: c - L, b: c + L, x: X[c], z: Z[c], tx: +Math.sin(H[c]).toFixed(5), tz: +Math.cos(H[c]).toFixed(5), rx: +(-Math.cos(H[c])).toFixed(5), rz: +Math.sin(H[c]).toFixed(5) }); return true; }); });
    // ----- difficultés plantées sur la piste. Il reste toujours un passage -----
    const props = [], logs = [], ridges = [], lane = new Map(); const W2 = Wr.slice(); const ROT = () => +R(0, 6.283).toFixed(2);
    const pt = (i, u) => [+(X[i] - Math.cos(H[i]) * u).toFixed(2), +(Z[i] + Math.sin(H[i]) * u).toFixed(2)];
    const feats = []; const cut = (c, w, s, D, L, F) => ravins.push({ i: c, x: X[c], z: Z[c], tx: +Math.sin(H[c]).toFixed(5), tz: +Math.cos(H[c]).toFixed(5), rx: +(-Math.cos(H[c])).toFixed(5), rz: +Math.sin(H[c]).toFixed(5), w, s, D, L, F });
    // un ravin barre la piste. On le passe sur un ponton de planches, le plus souvent percé d'un trou au milieu
    { const doPont = (c) => { mark(c - 16, c + 20, 10); const y0 = Y[c - 11], y1 = Y[c + 11]; for (let q = c - 14; q <= c + 14; q++) { const v = lerp(y0, y1, clamp((q - c + 11) / 22, 0, 1)); Y[q] = lerp(Y[q], v, sm((15 - Math.abs(q - c)) / 5)); tilt[q] *= clamp((Math.abs(q - c) - 9) / 6, 0, 1); }
      cut(c, 9.5, 6.5, 15, 44, 30); for (let q = c - 14; q <= c + 14; q++) W2[q] = lerp(W2[q], 3.9, sm(1.6 - Math.abs(q - c) / 9)); addPont(-1, c - 9, c + 9, (q) => at1(Y, q), () => STEP, 3.7, rng() < 0.8); return true; }; plans.forEach((p) => { if (p.c && p.type === "pont") doPont(p.c); }); if (base) zones.forEach((zz) => { const z = ZN[zz.id]; each(zz, z.pont, (c) => (!isFree(c - 24, c + 24) || maxK(c - 22, c + 22) > 1 / 150 ? false : doPont(c))); }); }
    // un fossé à sauter, avec sa lèvre. Le rater secoue, rien de plus
    { const doDitch = (c) => { if (!isFree(c - 10, c + 12) || Y[c + 8] - Y[c - 6] > 1.8 || Y[c + 8] - Y[c - 6] < -3) return false; mark(c - 9, c + 10, 8); const A = 0.42 + 0.06 * dif; for (let q = -7; q <= 0; q++) { const k = 1 + q / 7; Y[c - 1 + q] += A * k * k; } Y[c] += A * 0.75; Y[c + 1] += A * 0.2; cut(c, 0.9, 1.5, 1.15, 16, 10); feats.push({ i: c, k: "ditch", A: 1.15 }); return true; };
      // une marche. Le sol monte doucement puis s'arrête net, on s'envole et on se pose dans la pente
      const doStep = (c) => { if (!isFree(c - 12, c + 18) || Y[c + 16] - Y[c - 12] > 2.6) return false; mark(c - 14, c + 16, 6); const A = R(1.5, 2.3) * (0.76 + 0.08 * dif); for (let q = -20; q <= 15; q++) { const v = q <= 0 ? sm((q + 20) / 20) * (0.8 + 0.2 * clamp((q + 5) / 5, 0, 1)) : q === 1 ? 0.62 : q === 2 ? 0.44 : 0.44 * (1 - sm((q - 2) / 13)); Y[c + q] += A * v; } feats.push({ i: c, k: "step", A: +A.toFixed(2) }); return true; }; plans.forEach((p) => { if (p.c && p.type === "ditch") doDitch(p.c); else if (p.c && p.type === "step") { if (!doStep(p.c)) doDitch(p.c); } }); if (base) zones.forEach((zz) => { const z = ZN[zz.id]; each(zz, z.ditch, (c) => maxK(c - 9, c + 12) < 1 / 90 && doDitch(c)); each(zz, z.step, (c) => maxK(c - 9, c + 18) < 1 / 90 && doStep(c)); }); }
    const setLane = (c, lo, hi, before, after) => { for (let q = c - before; q <= c + after; q++) { if (q < 0 || q >= n) continue; const e = lane.get(q) || [-99, 99]; lane.set(q, [Math.max(e[0], lo), Math.min(e[1], hi)]); } };
    zones.forEach((zz) => { const z = ZN[zz.id];
      // un gros tronc tombé en travers, il barre un peu moins de la moitié du passage
      each(zz, z.log * haz, (c) => { if (!isFree(c - 16, c + 10) || maxK(c - 18, c + 4) > 1 / 75) return false; mark(c - 4, c + 4, 12); const sd = rng() < 0.5 ? 1 : -1; const w = Wr[c]; const rad = R(0.5, 0.78); const uTip = sd * R(-0.35, 0.9), uFar = sd * (w + R(3.5, 7)); const yaw = R(-0.3, 0.3); const hx = Math.sin(H[c] + Math.PI / 2 + yaw), hz = Math.cos(H[c] + Math.PI / 2 + yaw); const uc = (uTip + uFar) / 2, L = Math.abs(uFar - uTip) / Math.cos(yaw); const p = pt(c, uc); logs.push({ i: c, x: p[0], z: p[1], a: +(H[c] + Math.PI / 2 + yaw).toFixed(3), len: +L.toFixed(2), rad: +rad.toFixed(2), u: +uc.toFixed(2) });
        const cnt = Math.max(3, Math.round(L / 0.8)); for (let q = 0; q < cnt; q++) { const t = (q + 0.5) / cnt - 0.5; props.push([K.couche, +(p[0] + hx * L * t).toFixed(2), +(p[1] + hz * L * t).toFixed(2), +rad.toFixed(2), 0, c, 2]); }
        const free = uTip - sd * (rad + 1.1 + 0.4); if (sd > 0) setLane(c, -99, free, 16, 5); else setLane(c, free, 99, 16, 5); return true; });
      // un arbre resté debout au milieu, la piste passe de chaque côté
      each(zz, z.isle * haz, (c) => { if (!isFree(c - 20, c + 20) || maxK(c - 18, c + 18) > 1 / 90) return false; mark(c - 12, c + 12, 8); const u = R(-0.7, 0.7); for (let q = c - 20; q <= c + 20; q++) W2[q] += 2.5 * sm(1.3 - Math.abs(q - c) / 16); const p = pt(c, u); const kind = zz.id === "campagne" ? K.feuillu : rng() < 0.55 ? K.pin : K.feuillu; props.push([zz.id === "neige" ? K.pin : kind, p[0], p[1], +R(1.05, 1.35).toFixed(2), ROT(), c, 1]); const side = rng() < 0.5 ? 1 : -1; if (side > 0) setLane(c, u + 2.15, 99, 13, 6); else setLane(c, -99, u - 2.15, 13, 6); return true; });
      // rochers, souches et meules posés sur un bord de la piste
      const lone = (per, kinds, s0, s1) => each(zz, per * haz, (c) => { if (!isFree(c - 10, c + 6) || maxK(c - 16, c + 2) > 1 / 48) return false; mark(c - 2, c + 2, 7); const sd = rng() < 0.5 ? 1 : -1; const w = Wr[c]; const u = sd * R(w * 0.3, w * 0.85); const k = kinds[Math.floor(rng() * kinds.length)]; const s = R(s0, s1); const p = pt(c, u); props.push([K[k], p[0], p[1], +s.toFixed(2), ROT(), c, 1]); const r = PK[K[k]].r * s + 1.1 + 0.45; if (sd > 0) setLane(c, -99, u - r, 11, 4); else setLane(c, u + r, 99, 11, 4); return true; });
      if (z.rock) lone(z.rock, zz.id === "foret" ? ["souche", "souche", "rocher"] : ["rocher"], 0.8, 1.35); if (z.bale) lone(z.bale, ["meule"], 0.95, 1.1);
      // racines et branches à passer dessus, la suspension travaille
      if (z.root) each(zz, z.root * haz, (c) => { if (c < 40 || c > n - 40) return false; const u = R(-Wr[c] * 0.7, Wr[c] * 0.7), p = pt(c, u), a = H[c] + R(-0.5, 0.5); ridges.push({ i: c, x: p[0], z: p[1], nx: +Math.sin(a).toFixed(4), nz: +Math.cos(a).toFixed(4), len: +R(1.6, 4.2).toFixed(2), h: +R(0.09, 0.19).toFixed(3), hw: +R(0.5, 0.85).toFixed(2) }); return true; });
    });
    // bosses à sauter, cuvettes, vagues. Ce sont des mouvements du terrain, pas des tremplins
    zones.forEach((zz) => { const z = ZN[zz.id]; const hd = 0.75 + 0.1 * dif;
      each(zz, z.crest * 0.7 * haz, (c) => { const L = Math.round(R(8, 13)); if (!isFree(c - L, c + L + 9) || maxK(c - 4, c + 20) > 1 / 75 || Y[c + 16] - Y[c] < -1.9 || Y[c] - Y[c - 10] > 2.2) return false; const A = R(0.75, 1.5) * hd; for (let q = -L; q <= L; q++) { const t = q / L; const k = 1 - t * t; Y[c + q] += A * k * k * (1 + 0.25 * t); } mark(c - L, c + L, 9); feats.push({ i: c, k: "crest", A: +A.toFixed(2) }); return true; });
      each(zz, z.dip * haz, (c) => { const L = Math.round(R(7, 11)); if (!isFree(c - L, c + L)) return false; const A = R(0.5, 0.95) * hd; for (let q = -L; q <= L; q++) { const k = 1 - (q / L) * (q / L); Y[c + q] -= A * k * k; } mark(c - L, c + L, 5); feats.push({ i: c, k: "dip", A: +A.toFixed(2) }); return true; });
      each(zz, z.whoop * haz, (c) => { const nb = 4 + Math.floor(rng() * 4), lam = Math.round(R(5, 7)); if (!isFree(c - 4, c + nb * lam + 4) || maxK(c, c + nb * lam) > 1 / 70) return false; const A = R(0.2, 0.34) * hd; for (let q = 0; q < nb * lam; q++) { const e = Math.min(1, q / lam, (nb * lam - q) / lam); Y[c + q] += A * e * (0.5 - 0.5 * Math.cos(2 * Math.PI * q / lam)); } mark(c, c + nb * lam, 6); feats.push({ i: c, k: "whoop", A: +A.toFixed(2) }); return true; });
    });
    // fosses de boue, le sol se creuse et devient mou
    zones.forEach((zz) => { const z = ZN[zz.id]; if (z.mud) each(zz, z.mud * haz, (c) => { const L = Math.round(R(8, 19)); if (!isFree(c - 3, c + L + 3)) return false; mark(c, c + L, 4); for (let q = c - 5; q <= c + L + 5; q++) { const e = sm(Math.min((q - c + 5) / 7, (c + L + 5 - q) / 7)); mud[q] = Math.max(mud[q], e); Y[q] -= 0.16 * e; ro[q] *= 1 + 0.75 * e; rut[q] += 0.09 * e; } for (let q = c; q <= c + L; q++) SF[q] = SURF.MUD; return true; });
      if (z.ice) each(zz, z.ice * haz, (c) => { const L = Math.round(R(6, 13)); if (!isFree(c - 4, c + L + 4)) return false; mark(c, c + L, 6); for (let q = c; q <= c + L; q++) { SF[q] = SURF.ICE; ro[q] *= 0.35; } return true; }); });

    const Wv = box(W2, 3, 2), Vv = box(Vr, 6, 2); const edge = new Float64Array(n); const rd = (a, d) => Array.from(a, (v) => +v.toFixed(d)); for (let q = 0; q < n; q++) edge[q] = +(Wv[q] + Vv[q]).toFixed(2);

    // ----- flaques -----
    const puddles = [];
    zones.forEach((zz) => { const z = ZN[zz.id]; if (z.puddle) each(zz, z.puddle * (0.6 + 0.4 * haz), (c) => { if (c < 40 || c > n - 40 || SF[c] === SURF.WATER) return false; const w = Wv[c]; const r = R(1.2, 2.7); const u = R(-w + 1, w - 1); const p = pt(c, u); const k = SF[c] === SURF.MUD || (zz.id === "foret" && rng() < 0.4) ? 1 : 0; puddles.push({ i: c, x: p[0], z: p[1], r: +r.toFixed(2), u: +u.toFixed(2), k }); return true; }); });
    puddles.sort((a, b) => a.i - b.i); ridges.sort((a, b) => a.i - b.i);

    const Yr = rd(Y, 3);
    const tr = {
      version: 5, rally: true, chemin: Object.assign(ch, { edge, tilt: rd(tilt, 4), ro: rd(ro, 3), rut: rd(rut, 3), berm: rd(berm, 3), mud: rd(mud, 2) }), spec: Object.assign({}, spec), biome: zones[0].id, name: "", trace: null,
      n, step: STEP, length: (n - 1) * STEP, gravity: G, airG: G, x: Array.from(X), z: Array.from(Z), y: Yr, h: Array.from(H), w: rd(Wv, 2), surf: Array.from(SF), flags: Array.from(FL), cps: [], groundY: 0, decor: [],
      mags: [], gaps: [], kicks: [], obs: [], lanes: [], stats: {}, corners: [], crosses: [], forks: [], towers: [], pads: [], movers: [], tunnels: [], rings: [], vw: rd(Vv, 2), bank: null, cuts: [], xings: [], vergeK: "herbe",
      start: { x: X[2], z: Z[2], y: Yr[2], h: H[2], idx: 2 }, zones, zn: Array.from(zn), zphys: zones.map((z) => Object.assign({}, (Track.BIOMES[z.id] || {}).phys || {})), puddles, logs, fords, ridges, feats, props, brs, ponts, ravins, bowls: bowls.length,
    };
    let minY = 1e9; for (let q = 0; q < n; q++) minY = Math.min(minY, Yr[q]); tr.groundY = +(minY - (anyCliff ? 95 : 70)).toFixed(2);
    { const nm = NAMES[zones.length > 1 ? zones[0].id + ">" + zones[zones.length - 1].id : zones[0].id] || NAMES[zones[Math.floor(zones.length / 2)].id]; tr.name = base && spec.trace.name ? String(spec.trace.name).slice(0, 24) : nm[Math.floor(rng() * nm.length)]; }

    // ----- points de contrôle -----
    { const every = [120, 140, 160, 180, 200][size - 1]; let cps = []; for (let q = every; q < n - 40; q += every) cps.push(q); const must = zones.slice(1).map((z) => z.a + 6); cps = cps.filter((c) => !must.some((m) => Math.abs(m - c) < 45)); must.forEach((m) => { if (m > 5 && m < n - 60) cps.push(m); });
      zones.forEach((zz) => { const ce = ZN[zz.id].cpEvery; if (!ce) return; for (let q = zz.a + ce; q < zz.b - 50; q += ce) if (q < n - 40) cps.push(q); });
      // jamais juste devant un obstacle, on repart toujours la voie libre
      // juste avant chaque ponton, avec de quoi reprendre de l'élan, et jamais au milieu d'un embranchement
      const own = []; ponts.forEach((p) => { const at = (p.br >= 0 ? brs[p.br].a : p.a) - 26; if (at > 30) own.push(at); }); const block = brs.map((B) => [B.a - 8, B.b + 4]).concat(ponts.filter((p) => p.br < 0).map((p) => [p.a - 25, p.b + 4]));
      cps = cps.map((c) => { const k = block.find((e) => c >= e[0] && c <= e[1]); return k ? k[0] - 2 : c; }).filter((c) => c > 30);
      cps = cps.map((c) => { let k = c; while (k < c + 24 && used[k + 6]) k++; return Math.min(k, n - 41); }); cps = Array.from(new Set(cps)).sort((a, b) => a - b); const keep = []; cps.forEach((c) => { if (block.some((e) => c >= e[0] && c <= e[1])) return; if (!keep.length || c - keep[keep.length - 1] >= 40) keep.push(c); }); own.forEach((c) => { for (let q = keep.length - 1; q >= 0; q--) if (Math.abs(keep[q] - c) < 30) keep.splice(q, 1); keep.push(c); }); keep.sort((a, b) => a - b); tr.cps = keep; }

    // ----- couloirs des pilotes automatiques -----
    { ponts.forEach((p) => { if (p.br < 0) for (let q = Math.floor(p.a) - 6; q <= p.b + 2; q++) setLane(q, -p.hw + 1.7, p.hw - 1.7, 0, 0); });
      for (let q = 0; q < n; q++) if (vm[q] > 0.3) { const s = Wv[q] - 2.3; setLane(q, vs[q] < 0 ? -s : -99, vs[q] > 0 ? s : 99, 0, 0); }
      const ks2 = Array.from(lane.keys()).sort((a, b) => a - b); let cur = null; ks2.forEach((q) => { const w = tr.w[q] - 1.35; let lo = Math.max(-w, lane.get(q)[0]), hi = Math.min(w, lane.get(q)[1]); if (lo > hi) { const m = (lo + hi) / 2; lo = hi = clamp(m, -w - 0.4, w + 0.4); } if (!cur || q !== cur.a + cur.lo.length) { cur = { a: q, lo: [], hi: [] }; tr.lanes.push(cur); } cur.lo.push(+lo.toFixed(2)); cur.hi.push(+hi.toFixed(2)); }); }

    plant(tr, rng, zones, ks);
    hydrate(tr);
    tr.stats = { forks: brs.length, ponts: ponts.length, trous: ponts.filter((p) => p.G > 0).length, ditches: feats.filter((f) => f.k === "ditch").length, steps: feats.filter((f) => f.k === "step").length, bowls: bowls.length, cross: 0, movers: 0, tunnels: 0, rings: 0, verge: 0, banks: 0, xings: 0, cuts: 0, tubes: 0, doubles: 0, loops: 0, rolls: 0, walls: 0, ceilings: 0, fords: fords.length, puddles: puddles.length, logs: logs.length, crests: feats.filter((f) => f.k === "crest").length, whoops: feats.filter((f) => f.k === "whoop").length, zones: zones.length };
    return tr;
  }
  const NAMES = {
    foret: ["Spéciale des Sapins", "Chemin du Bûcheron", "Le Sous-bois", "Sentier du Renard"], campagne: ["Chemin de la Ferme", "Les Grands Prés", "Spéciale des Meules"], montagne: ["Col des Aigles", "Les Lacets", "Spéciale de la Crête"], falaise: ["Le Bord du Vide", "Chemin de la Corniche"], neige: ["Col Blanc", "Descente Poudreuse", "La Trace Blanche"],
  };

  // ---------- ce qui pousse au bord de la piste et arrête vraiment la voiture ----------
  // seuls les objets proches sont ici. La forêt plus lointaine est semée par l'affichage, on ne peut pas l'atteindre à une vitesse qui compte
  const NEAR = 15;
  function plant(tr, rng, zones, ks) {
    const n = tr.n, R = (a, b) => a + (b - a) * rng(); const last = []; const P = tr.props; const c = tr.chemin; const clear = (i, u) => branchU(tr, i, u) > ((branchAt(tr, i) || {}).w || 0) + 2.3 && !tr.ponts.some((p) => p.br < 0 && i > p.a - 2 && i < p.b + 2);
    const put = (k, i, u, s, sp) => { const x = +(tr.x[i] - Math.cos(tr.h[i]) * u).toFixed(2), z = +(tr.z[i] + Math.sin(tr.h[i]) * u).toFixed(2); for (let q = last.length - 1; q >= 0 && q > last.length - 60; q--) { const dx = last[q][0] - x, dz = last[q][1] - z; if (dx * dx + dz * dz < sp * sp) return; } last.push([x, z]); P.push([K[k], x, z, +s.toFixed(2), +R(0, 6.283).toFixed(2), i, 0]); };
    const KIND = { foret: ["pin", "pin", "feuillu", "feuillu", "pin", "souche", "buisson", "buisson", "rocher", "mort"], campagne: ["feuillu", "feuillu", "buisson", "buisson", "buisson", "rocher"], montagne: ["rocher", "rocher", "pin", "pin", "buisson", "mort", "rocher"], falaise: ["rocher", "pin", "buisson", "rocher", "mort"], neige: ["pin", "pin", "pin", "pin", "rocher", "mort", "souche"] };
    zones.forEach((zz) => { const z = ZN[zz.id]; const ks2 = KIND[zz.id];
      for (let i = zz.a; i <= zz.b; i++) for (let side = -1; side <= 1; side += 2) {
        if (i < 4 || i > n - 4) continue; const cl = vn2(tr.x[i] * 0.021 + side * 9, tr.z[i] * 0.021, c.seed + 20); const dens = z.tree * (zz.id === "foret" || zz.id === "neige" ? 0.55 + 0.9 * cl : cl > 0.55 ? 1.8 : 0.45);
        const p = dens * 0.92; let m = Math.floor(p + rng()); while (m-- > 0) { const d = 1.0 + Math.pow(rng(), 0.85) * (NEAR - 1); const u = side * (tr.chemin.edge[i] + d); if (c.vm && ((c.vs[i] === side && c.vm[i] > 0.04) || (c.vm[i] > 0.12 && d > 1.8))) continue; if (i < 16 && d < 5) continue; if (Math.abs(ks[i]) > 1 / 40 && (ks[i] > 0 ? -1 : 1) === side && d > 11) continue; if (!clear(i, u)) continue; let k = ks2[Math.floor(rng() * ks2.length)]; if (d < 2.4 && (k === "pin" || k === "feuillu") && rng() < 0.35) k = "buisson"; put(k, i, u, k === "rocher" ? R(0.6, 1.7) : R(0.75, 1.3), k === "buisson" ? 1.3 : 2.5); }
      }
      // une vieille clôture de pré, de temps en temps, en retrait
      if (zz.id === "campagne") { let q = zz.a + 10; while (q < zz.b - 20) { const run = Math.round(R(18, 60)); const side = rng() < 0.5 ? 1 : -1; const off = R(3, 6.5); if (rng() < 0.55) for (let i = q; i < Math.min(zz.b - 4, q + run); i += 2) { if (rng() < 0.08) continue; const u = side * (tr.chemin.edge[i] + off); if (!clear(i, u)) continue; P.push([K.piquet, +(tr.x[i] - Math.cos(tr.h[i]) * u).toFixed(2), +(tr.z[i] + Math.sin(tr.h[i]) * u).toFixed(2), 1, +tr.h[i].toFixed(2), i, i + 2 < Math.min(zz.b - 4, q + run) ? 3 : 4]); } q += run + Math.round(R(20, 70)); } }
    });
  }
  // des rochers et des buissons au creux des virages serrés, pour que couper se tente sans devenir la règle
  // objets solides à partir de la liste compacte, refaits à l'identique chez chaque joueur
  function hydrate(tr) {
    const c = tr.chemin; ["edge", "tilt", "ro", "rut", "berm", "mud", "vm", "vs"].forEach((k) => { if (c[k] && !ArrayBuffer.isView(c[k])) c[k] = Float64Array.from(c[k]); }); if (!ArrayBuffer.isView(c.g.d)) c.g.d = Float64Array.from(c.g.d); if (!tr.brs) { tr.brs = []; tr.ponts = []; tr.ravins = []; }
    tr.obs = []; tr.props.forEach((p) => { const k = PK[p[0]]; if (!k.r) return; const i = p[5]; const u = (p[1] - tr.x[i]) * -Math.cos(tr.h[i]) + (p[2] - tr.z[i]) * Math.sin(tr.h[i]); const r = p[0] === K.couche ? p[3] : k.r * p[3]; tr.obs.push({ x: p[1], z: p[2], y: +(ground(tr, i, u, p[1], p[2]) - (p[0] === K.couche ? 0.1 : 0)).toFixed(2), r: +r.toFixed(2), h: p[0] === K.couche ? +(p[3] * 1.7).toFixed(2) : k.h * (k.h < 3 ? p[3] : 1), t: OBS_IDS.indexOf(k.ob), i, u: +u.toFixed(2), inv: 1, soft: k.id === "meule" ? 0.45 : k.id === "piquet" ? 0.12 : 1 }); });
    return tr;
  }
  // version légère pour l'envoi aux joueurs
  function pack(tr) {
    const o = Object.assign({}, tr); delete o.spec; delete o.obs; const plain = (a) => (ArrayBuffer.isView(a) ? Array.from(a) : a); const c = Object.assign({}, tr.chemin); Object.keys(c).forEach((k) => { c[k] = plain(c[k]); }); c.g = Object.assign({}, c.g, { d: plain(c.g.d) }); o.chemin = c; return o;
  }

  function generate(spec) {
    if (spec.trace) return build(spec, 0, true);
    for (let a = 0; a < 40; a++) { const t = build(spec, a, false); if (t) return t; }
    return build(spec, 99, true);
  }
  return { soil, branchAt, branchU, outAt, deckAt, pontNear, at1, generate, ground, hills, grid, hydrate, pack, edgeAt, groundState, puddleAt, voidAt, vn2, ZN, ZIDS, ADJ, HARD, LENGTHS, PK, K, G, NEAR, VOID_DEPTH };
});
