// ============================================================
// DEADLIGHT — Les arènes (données partagées entre le serveur, les bots et le navigateur)
// Une arène est un rectangle de 2*hx par 2*hz avec des surfaces. Une surface est soit un bloc (plateforme, mur, pilier, pont quand le dessous est dégagé),
// soit une rampe qui monte dans une direction. Les arènes sont grandes, une moto met une dizaine de secondes à les traverser.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.DLArenas = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  const r1 = (v) => Math.round(v * 10) / 10;
  const box = (x, z, w, d, top, bot, k) => ({ t: "box", x, z, w, d, top, bot: bot || 0, k: k || "" });
  const ramp = (x, z, w, d, dir, top, k) => ({ t: "ramp", x, z, w, d, dir, top, bot: 0, k: k || "" });
  // un pont le long de x, centré en (cx, cz), de longueur len et de largeur wid, avec une rampe à chaque bout
  const bridgeX = (cx, cz, len, wid, top, rl, th) => [box(cx, cz, len, wid, top, top - (th || 1.3), "pont"), ramp(cx - len / 2 - rl / 2, cz, rl, wid, "+x", top, "acces"), ramp(cx + len / 2 + rl / 2, cz, rl, wid, "-x", top, "acces")];
  const bridgeZ = (cx, cz, len, wid, top, rl, th) => [box(cx, cz, wid, len, top, top - (th || 1.3), "pont"), ramp(cx, cz - len / 2 - rl / 2, wid, rl, "+z", top, "acces"), ramp(cx, cz + len / 2 + rl / 2, wid, rl, "-z", top, "acces")];
  const four = (f) => { const o = []; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => { const r = f(sx, sz); if (r) [].concat(r).forEach((s) => o.push(s)); }); return o; };
  const flat = (a) => [].concat.apply([], a);

  const LIST = [];
  function add(a) { LIST.push(a); }

  // ---------------------------------------------------------------------------
  // 1. Le port. Quatre parcs à conteneurs, un quai central avec quatre rampes, deux ponts de grue, un chemin de ronde dégagé.
  const port = [];
  four((sx, sz) => {
    for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c += 2) port.push(box(sx * 82 + c * 17, sz * 56 + r * 17, 22, 6.5, 3.6, 0, "conteneur"));
  });
  port.push(box(0, 0, 50, 34, 4.6, 0, "quai"), ramp(-25 - 9, 0, 18, 16, "+x", 4.6, "acces"), ramp(25 + 9, 0, 18, 16, "-x", 4.6, "acces"), ramp(0, -17 - 11, 16, 22, "+z", 4.6, "acces"), ramp(0, 17 + 11, 16, 22, "-z", 4.6, "acces"));
  port.push(...bridgeZ(-41, 0, 74, 11, 7.2, 30), ...bridgeZ(41, 0, 74, 11, 7.2, 30));
  [[-114, -20], [-114, 20], [114, -20], [114, 20], [-14, -92], [14, -92], [-14, 92], [14, 92]].forEach(([x, z]) => port.push(box(x, z, 5, 5, 11, 0, "pylone")));
  [[-60, 88], [60, -88], [-60, -88], [60, 88]].forEach(([x, z]) => port.push(box(x, z, 26, 2, 1.5, 0, "barriere")));
  add({ id: "port", name: "Le port", blurb: "Des parcs à conteneurs, un quai central avec ses rampes et deux ponts de grue. Un chemin de ronde dégagé fait le tour.", hx: 150, hz: 108,
    pal: { sky0: 0x02040f, sky1: 0x0c2a5c, fog: 0x07183a, floor: 0x050a18, grid: 0x1f9bff, edge: 0x2ee6ff, accent: 0xff2e93, block: 0x0b1633, win1: 0x35e8ff, win2: 0xff4fa8, glow: 0x2ee6ff, bloom: 1.0 },
    sky: "port", surfaces: port });

  // ---------------------------------------------------------------------------
  // 2. Les toits. Quatre terrasses hautes reliées par quatre ponts forment une boucle en l'air, avec une place centrale et ses tremplins en dessous.
  const toits = [];
  four((sx, sz) => {
    toits.push(box(sx * 62, sz * 62, 64, 64, 6.2, 0, "terrasse"));
    toits.push(ramp(sx * 107, sz * 62, 26, 15, sx > 0 ? "-x" : "+x", 6.2, "acces"));
    toits.push(ramp(sx * 62, sz * 107, 15, 26, sz > 0 ? "-z" : "+z", 6.2, "acces"));
    toits.push(box(sx * 74, sz * 74, 8, 8, 9, 0, "tourelle"));
  });
  toits.push(box(0, -62, 60, 12, 6.2, 4.9, "pont"), box(0, 62, 60, 12, 6.2, 4.9, "pont"), box(-62, 0, 12, 60, 6.2, 4.9, "pont"), box(62, 0, 12, 60, 6.2, 4.9, "pont"));
  toits.push(box(0, 0, 22, 22, 3.4, 0, "fontaine"), ramp(-11 - 7, 0, 14, 12, "+x", 3.4, "acces"), ramp(11 + 7, 0, 14, 12, "-x", 3.4, "acces"), ramp(0, -11 - 7, 12, 14, "+z", 3.4, "acces"), ramp(0, 11 + 7, 12, 14, "-z", 3.4, "acces"));
  [[-22, -22], [22, -22], [-22, 22], [22, 22]].forEach(([x, z]) => toits.push(box(x, z, 5, 5, 8, 0, "clim")));
  [[0, -112], [0, 112], [-112, 0], [112, 0]].forEach(([x, z]) => toits.push(box(x, z, 5, 5, 8, 0, "clim")));
  add({ id: "toits", name: "Les toits", blurb: "Quatre terrasses reliées par des ponts forment une boucle en l'air. En bas, la place centrale cache ses tremplins.", hx: 132, hz: 132,
    pal: { sky0: 0x0a0220, sky1: 0x4a0f66, fog: 0x1a0640, floor: 0x0a0418, grid: 0xc04bff, edge: 0xff4bd8, accent: 0x38f2ff, block: 0x1a0c3c, win1: 0xff6ae0, win2: 0x58f0ff, glow: 0xff4bd8, bloom: 1.05 },
    sky: "ville", surfaces: toits });

  // ---------------------------------------------------------------------------
  // 3. Néon désert. Très ouvert, des bosses de dunes pour décoller, des monolithes, un canyon étroit et une grande mesa avec ses rampes.
  const desert = [];
  desert.push(box(0, 0, 54, 34, 7.5, 0, "mesa"), ramp(-27 - 20, 0, 40, 18, "+x", 7.5, "acces"), ramp(27 + 20, 0, 40, 18, "-x", 7.5, "acces"));
  const dune = (x, z, along) => along === "x" ? [ramp(x - 12, z, 24, 30, "+x", 3.6, "dune"), ramp(x + 12, z, 24, 30, "-x", 3.6, "dune")] : [ramp(x, z - 12, 30, 24, "+z", 3.6, "dune"), ramp(x, z + 12, 30, 24, "-z", 3.6, "dune")];
  [[-92, -62, "x"], [92, 62, "x"], [-92, 62, "z"], [92, -62, "z"], [0, -80, "x"], [0, 80, "x"]].forEach(([x, z, a]) => desert.push.apply(desert, dune(x, z, a)));
  [[-50, -50], [50, 50], [-50, 50], [50, -50], [-130, 0], [130, 0], [-38, -96], [38, 96], [-38, 96], [38, -96], [-120, 90], [120, -90], [-120, -90], [120, 90]].forEach(([x, z]) => desert.push(box(x, z, 7, 7, 15, 0, "monolithe")));
  // canyon étroit, deux longs murs
  desert.push(box(-105, 8, 60, 4, 6, 0, "falaise"), box(-105, 26, 60, 4, 6, 0, "falaise"));
  desert.push(box(105, -8, 60, 4, 6, 0, "falaise"), box(105, -26, 60, 4, 6, 0, "falaise"));
  [[-40, 0, 2], [40, 0, 2]].forEach(([x, z]) => desert.push(box(x, z + 40, 2, 20, 1.5, 0, "barriere"), box(x, z - 40, 2, 20, 1.5, 0, "barriere")));
  add({ id: "desert", name: "Néon désert", blurb: "Un immense espace ouvert, des dunes pour décoller, un canyon étroit et une grande mesa au centre.", hx: 176, hz: 118,
    pal: { sky0: 0x12031c, sky1: 0xff5a1e, fog: 0x3a0f2e, floor: 0x160820, grid: 0xff8a1a, edge: 0xffd23d, accent: 0x2effc8, block: 0x2a0f2e, win1: 0xffc23d, win2: 0xff3d9a, glow: 0xffd23d, bloom: 1.1 },
    sky: "desert", surfaces: desert });

  // ---------------------------------------------------------------------------
  // 4. L'usine. Deux murs de couloirs décalés, un réacteur central avec rampes, deux passerelles hautes et des machines.
  const usine = [];
  // rangée nord à z = -36, ouvertures en x = -90 et 40 ; rangée sud à z = 36, ouvertures en x = -40 et 90
  const rowN = [[-140, -103], [-77, 27], [53, 140]], rowS = [[-140, -53], [-27, 77], [103, 140]];
  rowN.forEach(([a, b]) => usine.push(box((a + b) / 2, -36, b - a, 4, 6.5, 0, "mur")));
  rowS.forEach(([a, b]) => usine.push(box((a + b) / 2, 36, b - a, 4, 6.5, 0, "mur")));
  usine.push(box(0, 0, 40, 28, 5.2, 0, "reacteur"), ramp(-20 - 11, 0, 22, 16, "+x", 5.2, "acces"), ramp(20 + 11, 0, 22, 16, "-x", 5.2, "acces"));
  usine.push.apply(usine, bridgeZ(-74, 0, 100, 12, 10.4, 40, 1.4));
  usine.push.apply(usine, bridgeZ(74, 0, 100, 12, 10.4, 40, 1.4));
  [[-110, 66], [-60, 80], [30, 70], [96, 68], [-100, -70], [-30, -78], [60, -66], [118, -78], [-26, 22], [26, -22]].forEach(([x, z]) => usine.push(box(x, z, 10, 10, 5, 0, "machine")));
  [[-120, 0, 24], [120, 0, 24]].forEach(([x, z, l]) => usine.push(box(x, z, 3, l, 1.5, 0, "convoyeur")));
  add({ id: "usine", name: "L'usine", blurb: "Deux murs aux ouvertures décalées forcent à zigzaguer, un réacteur central lance des rampes et deux passerelles passent au-dessus.", hx: 142, hz: 102,
    pal: { sky0: 0x020808, sky1: 0x0d3a2a, fog: 0x08241c, floor: 0x050f0d, grid: 0x25ff9a, edge: 0xc6ff2e, accent: 0xff6a2e, block: 0x0b2420, win1: 0xc6ff2e, win2: 0xff8a3a, glow: 0x25ff9a, bloom: 1.0 },
    sky: "usine", surfaces: usine });

  // ---------------------------------------------------------------------------
  // 5. L'autoroute. Longue arène, une route haute le long de l'axe, un échangeur qui passe encore plus haut, des bretelles sur les côtés.
  const auto = [];
  auto.push(box(0, 0, 230, 14, 6, 4.7, "route"), ramp(-115 - 17, 0, 34, 14, "+x", 6, "acces"), ramp(115 + 17, 0, 34, 14, "-x", 6, "acces"));
  auto.push(box(0, 0, 14, 72, 12.2, 10.9, "echangeur"), ramp(0, -36 - 21, 14, 42, "+z", 12.2, "acces"), ramp(0, 36 + 21, 14, 42, "-z", 12.2, "acces"));
  // bretelles latérales qui rejoignent la route haute
  [[-72, 1], [-72, -1], [72, 1], [72, -1]].forEach(([x, s]) => auto.push(ramp(x, s * 30, 14, 46, s > 0 ? "-z" : "+z", 6, "bretelle")));
  // piliers sous la route
  [-100, -70, -40, 40, 70, 100].forEach((x) => auto.push(box(x, 0, 5, 5, 4.7, 0, "pilier")));
  // glissières et obstacles au sol
  [[-130, 46, 30], [130, -46, 30], [-130, -46, 30], [130, 46, 30], [-40, 52, 22], [40, -52, 22], [-40, -52, 22], [40, 52, 22]].forEach(([x, z, l]) => auto.push(box(x, z, l, 2, 1.5, 0, "glissiere")));
  [[-165, 0], [165, 0], [-96, 60], [96, -60], [-96, -60], [96, 60]].forEach(([x, z]) => auto.push(box(x, z, 7, 7, 9, 0, "panneau")));
  add({ id: "autoroute", name: "L'autoroute", blurb: "Une route haute traverse l'arène, un échangeur passe encore au-dessus et des bretelles permettent de la rejoindre.", hx: 192, hz: 80,
    pal: { sky0: 0x02040e, sky1: 0x3a0a22, fog: 0x14081e, floor: 0x070812, grid: 0xff2e5a, edge: 0xff5a78, accent: 0x2e9bff, block: 0x151228, win1: 0xff5a7a, win2: 0x7ab8ff, glow: 0xff2e5a, bloom: 1.0 },
    sky: "ville", surfaces: auto });

  // ---------------------------------------------------------------------------
  // 6. Le parc. Un plateau central, un cercle de monolithes, des tremplins en diagonale, des haies à sauter et une passerelle haute.
  const parc = [];
  parc.push(box(0, 0, 46, 46, 4.2, 0, "plateau"), ramp(-23 - 11, 0, 22, 16, "+x", 4.2, "acces"), ramp(23 + 11, 0, 22, 16, "-x", 4.2, "acces"), ramp(0, -23 - 11, 16, 22, "+z", 4.2, "acces"), ramp(0, 23 + 11, 16, 22, "-z", 4.2, "acces"));
  parc.push.apply(parc, bridgeX(0, 0, 100, 10, 9.4, 44));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26; const x = r1(Math.cos(a) * 70), z = r1(Math.sin(a) * 70); if (Math.abs(z) < 9 && Math.abs(x) < 130) continue; parc.push(box(x, z, 6, 6, 11, 0, "monolithe")); }
  four((sx, sz) => { parc.push(ramp(sx * 104, sz * 74, 26, 16, sx > 0 ? "-x" : "+x", 5.4, "tremplin")); parc.push(box(sx * 62, sz * 100, 30, 2, 1.5, 0, "haie")); parc.push(box(sx * 116, sz * 34, 2, 28, 1.5, 0, "haie")); parc.push(box(sx * 28, sz * 76, 8, 8, 6, 0, "kiosque")); });
  add({ id: "parc", name: "Le parc", blurb: "Un plateau central, un cercle de monolithes, des tremplins en diagonale et une passerelle haute au-dessus de tout.", hx: 148, hz: 118,
    pal: { sky0: 0x020f18, sky1: 0x0a4a4a, fog: 0x07262c, floor: 0x04141b, grid: 0x2effe0, edge: 0x7aff2e, accent: 0xff2ea8, block: 0x0a2830, win1: 0x7aff2e, win2: 0xff5ac8, glow: 0x2effe0, bloom: 1.0 },
    sky: "parc", surfaces: parc });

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
  // distance libre en ligne droite depuis (x, z) dans la direction h, jusqu'à 90 unités
  function run(ar, x, z, h) {
    const dx = Math.cos(h), dz = Math.sin(h);
    for (let d = 2; d <= 90; d += 2) {
      const px = x + dx * d, pz = z + dz * d;
      if (Math.abs(px) > ar.hx - 5 || Math.abs(pz) > ar.hz - 5) return d;
      for (const s of ar.surfaces) { if (s.t === "ramp") continue; if (s.bot > 2.2 || s.top <= 0.5) continue; if (Math.abs(px - s.x) < s.w / 2 + 1.5 && Math.abs(pz - s.z) < s.d / 2 + 1.5) return d; }
    }
    return 90;
  }
  // positions de départ, sur une ellipse, tournées en tourbillon vers le centre. Un balayage évite les surfaces.
  function spawns(ar, n) {
    const out = []; const free = (x, z) => ar.surfaces.every((s) => Math.abs(x - s.x) > s.w / 2 + 6 || Math.abs(z - s.z) > s.d / 2 + 6);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.PI / n; let k = 0.86, x, z;
      for (; k > 0.4; k -= 0.01) { x = Math.cos(a) * ar.hx * k; z = Math.sin(a) * ar.hz * k; if (free(x, z)) break; }
      // cap de départ, on prend le tourbillon le plus fort qui laisse au moins 75 unités libres devant la moto
      const base = Math.atan2(-z, -x); let bh = base + 0.95, bd = -1;
      for (const off of [0.95, 0.7, 0.45, 0.2, 0, -0.2, -0.45, -0.7, -0.95]) {
        const h = base + off; const d = run(ar, x, z, h);
        if (d >= 75) { bh = h; bd = d; break; } if (d > bd) { bd = d; bh = h; }
      }
      out.push({ x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, h: bh });
    }
    return out;
  }
  return { LIST, IDS, byId, surfH, spawns };
});
