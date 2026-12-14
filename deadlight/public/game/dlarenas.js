// ============================================================
// DEADLIGHT — Les arènes (données partagées entre le serveur, les bots et le navigateur)
// Une arène est un rectangle avec des surfaces. Une surface est soit un bloc (plateforme, mur, pilier,
// pont quand le dessous est dégagé), soit une rampe qui monte dans une direction.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.DLArenas = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  const box = (x, z, w, d, top, bot) => ({ t: "box", x, z, w, d, top, bot: bot || 0 });
  const ramp = (x, z, w, d, dir, top) => ({ t: "ramp", x, z, w, d, dir, top, bot: 0 });
  const mir4 = (f) => { const out = []; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => f(sx, sz, out)); return out; };

  const LIST = [];
  function add(a) { LIST.push(a); }

  // 1. Le port, des conteneurs, une grande plateforme centrale et deux rampes
  add({ id: "port", name: "Le port", blurb: "Des piles de conteneurs, une grande plateforme centrale et deux rampes pour prendre de la hauteur.", hx: 80, hz: 58,
    pal: { sky: 0x050a1e, fog: 0x07112b, floor: 0x070d1f, grid: 0x1b8cff, edge: 0x2ee6ff, accent: 0xff2e93, block: 0x101c3d, glow: 0x2ee6ff }, skyline: "port",
    surfaces: [].concat(
      mir4((sx, sz, o) => { o.push(box(sx * 32, sz * 20, 18, 6, 3.2)); }),
      [box(0, 40, 26, 6, 3.2), box(0, -40, 26, 6, 3.2), box(58, 0, 6, 22, 3.2), box(-58, 0, 6, 22, 3.2),
        box(0, 0, 24, 24, 4), ramp(19, 0, 14, 10, "-x", 4), ramp(-19, 0, 14, 10, "+x", 4)]) });

  // 2. Les toits, quatre plateformes reliées par des ponts, il faut passer dessus ou dessous
  add({ id: "toits", name: "Les toits", blurb: "Quatre terrasses reliées par des ponts. On peut rouler dessus comme en dessous.", hx: 72, hz: 72,
    pal: { sky: 0x0a0420, fog: 0x12063a, floor: 0x0b0620, grid: 0xb54bff, edge: 0xff4bd8, accent: 0x38f2ff, block: 0x1d0f45, glow: 0xff4bd8 }, skyline: "ville",
    surfaces: [].concat(
      mir4((sx, sz, o) => { o.push(box(sx * 35, sz * 35, 24, 24, 5)); o.push(ramp(sx * 54, sz * 35, 14, 10, sx > 0 ? "-x" : "+x", 5)); }),
      [box(0, -35, 46, 8, 5, 4.2), box(0, 35, 46, 8, 5, 4.2), box(-35, 0, 8, 46, 5, 4.2), box(35, 0, 8, 46, 5, 4.2), box(0, 0, 10, 10, 7)]) });

  // 3. Néon désert, très ouvert, avec des tremplins pour voler au-dessus des traînées
  add({ id: "desert", name: "Néon désert", blurb: "Un grand espace ouvert, quelques piliers et des tremplins pour sauter par-dessus les traînées.", hx: 88, hz: 62,
    pal: { sky: 0x1a0620, fog: 0x2a0a2c, floor: 0x1a0a22, grid: 0xff7a1a, edge: 0xffd23d, accent: 0x2effc8, block: 0x331238, glow: 0xffd23d }, skyline: "dunes",
    surfaces: [].concat(
      mir4((sx, sz, o) => { o.push(box(sx * 40, sz * 24, 5, 5, 8)); o.push(ramp(sx * 62, sz * 36, 12, 9, sx > 0 ? "-x" : "+x", 3)); o.push(ramp(sx * 18, sz * 44, 9, 12, sz > 0 ? "-z" : "+z", 3)); }),
      [box(0, 0, 8, 8, 8), ramp(-14, 0, 14, 8, "+x", 3), ramp(14, 0, 14, 8, "-x", 3)]) });

  // 4. L'usine, des couloirs et des passages étroits
  add({ id: "usine", name: "L'usine", blurb: "De longs murs forment des couloirs, avec des passages étroits et une plateforme au centre.", hx: 76, hz: 60,
    pal: { sky: 0x050f10, fog: 0x08181a, floor: 0x061214, grid: 0x25ff9a, edge: 0xc6ff2e, accent: 0xff6a2e, block: 0x0e2a2a, glow: 0x25ff9a }, skyline: "usine",
    surfaces: [].concat(
      [box(-26, -26, 4, 40, 5), box(26, 26, 4, 40, 5), box(-26, 40, 4, 12, 5), box(26, -40, 4, 12, 5), box(0, -32, 30, 4, 5), box(0, 32, 30, 4, 5),
        box(-52, 0, 4, 30, 5), box(52, 0, 4, 30, 5), box(0, 0, 18, 18, 4.5), ramp(-14, 0, 10, 9, "+x", 4.5), ramp(14, 0, 10, 9, "-x", 4.5),
        box(-44, -40, 12, 4, 1.8), box(44, 40, 12, 4, 1.8)]) });

  // 5. L'autoroute suspendue, longue arène avec une route surélevée
  add({ id: "autoroute", name: "L'autoroute", blurb: "Une route surélevée traverse l'arène, avec des rampes aux deux bouts et des piliers dessous.", hx: 104, hz: 44,
    pal: { sky: 0x040818, fog: 0x08102a, floor: 0x060b1c, grid: 0xff2e5a, edge: 0xffffff, accent: 0x2e9bff, block: 0x151d3a, glow: 0xff2e5a }, skyline: "ville",
    surfaces: [].concat(
      [box(0, 0, 120, 12, 6, 5.2), ramp(69, 0, 18, 12, "-x", 6), ramp(-69, 0, 18, 12, "+x", 6)],
      [-45, -15, 15, 45].map((x) => box(x, 0, 4, 4, 5.2)),
      [box(-30, 26, 8, 4, 1.8), box(30, -26, 8, 4, 1.8), box(0, 30, 10, 4, 1.8), box(0, -30, 10, 4, 1.8), box(-62, 30, 6, 6, 4), box(62, -30, 6, 6, 4)]) });

  // 6. Le parc futuriste, un cercle de piliers, une plateforme centrale et des tremplins en diagonale
  add({ id: "parc", name: "Le parc", blurb: "Un cercle de piliers, un dôme central et des tremplins en diagonale. Facile à comprendre, difficile à dominer.", hx: 70, hz: 70,
    pal: { sky: 0x03121c, fog: 0x061c2c, floor: 0x04141f, grid: 0x2effe0, edge: 0x7aff2e, accent: 0xff2ea8, block: 0x0b2e3d, glow: 0x2effe0 }, skyline: "parc",
    surfaces: [].concat(
      [0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * Math.PI * 2 + 0.3; return box(Math.round(Math.cos(a) * 30), Math.round(Math.sin(a) * 30), 5, 5, 7); }),
      [box(0, 0, 20, 20, 3), ramp(0, 15, 10, 10, "-z", 3), ramp(0, -15, 10, 10, "+z", 3), ramp(15, 0, 10, 10, "-x", 3), ramp(-15, 0, 10, 10, "+x", 3)],
      mir4((sx, sz, o) => { o.push(ramp(sx * 48, sz * 48, 12, 8, sx > 0 ? "-x" : "+x", 3.2)); o.push(box(sx * 50, sz * 20, 14, 2, 1.6)); })) });

  const IDS = LIST.map((a) => a.id);
  const byId = (id) => LIST.find((a) => a.id === id) || LIST[0];

  // hauteur d'une surface à un point
  function surfH(s, x, z) {
    if (s.t === "box") return s.top;
    const lx = x - s.x, lz = z - s.z; let k;
    if (s.dir === "+x") k = (lx + s.w / 2) / s.w; else if (s.dir === "-x") k = (s.w / 2 - lx) / s.w;
    else if (s.dir === "+z") k = (lz + s.d / 2) / s.d; else k = (s.d / 2 - lz) / s.d;
    return s.top * Math.max(0, Math.min(1, k));
  }
  // positions de départ, sur une ellipse, tournées vers le centre. Un balayage évite les surfaces.
  function spawns(ar, n) {
    const out = []; const free = (x, z) => ar.surfaces.every((s) => Math.abs(x - s.x) > s.w / 2 + 4 || Math.abs(z - s.z) > s.d / 2 + 4);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.PI / n; let k = 0.9, x, z;
      for (; k > 0.5; k -= 0.02) { x = Math.cos(a) * ar.hx * k; z = Math.sin(a) * ar.hz * k; if (free(x, z)) break; }
      out.push({ x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, h: Math.atan2(-z, -x) + 0.95 });
    }
    return out;
  }
  return { LIST, IDS, byId, surfH, spawns };
});
