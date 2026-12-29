// ============================================================
// DEADLIGHT — Les arènes (données partagées entre le serveur, les bots et le navigateur)
// Une arène est un rectangle de 2*hx par 2*hz avec des surfaces. Une surface est soit un bloc (plateforme, mur, pilier, pont quand le dessous est dégagé),
// soit une rampe qui monte dans une direction. Les arènes sont compactes et épurées, une moto met quelques secondes à les traverser.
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
  // Six arènes épurées. Peu d'éléments, un sol net, pour que tout se joue à l'esquive et aux coups bas.
  // 1. Le port. Un quai central avec deux rampes et quatre conteneurs.
  const port = [box(0, 0, 30, 20, 4, 0, "quai"), ramp(-15 - 8, 0, 16, 14, "+x", 4, "acces"), ramp(15 + 8, 0, 16, 14, "-x", 4, "acces")];
  four((sx, sz) => port.push(box(sx * 56, sz * 36, 22, 6, 3.6, 0, "conteneur")));
  add({ id: "port", name: "Le port", blurb: "Un quai central avec deux rampes et quatre conteneurs. Du sol net pour foncer.", hx: 104, hz: 72,
    pal: { sky0: 0x02040f, sky1: 0x0c2a5c, fog: 0x07183a, floor: 0x050a18, grid: 0x1f9bff, edge: 0x2ee6ff, accent: 0xff2e93, block: 0x0b1633, win1: 0x35e8ff, win2: 0xff4fa8, glow: 0x2ee6ff, bloom: 1.0 },
    sky: "port", surfaces: port });

  // 2. Les toits. Une terrasse centrale avec deux rampes et quatre tourelles.
  const toits = [box(0, 0, 34, 34, 5, 0, "terrasse"), ramp(-17 - 9, 0, 18, 16, "+x", 5, "acces"), ramp(17 + 9, 0, 18, 16, "-x", 5, "acces")];
  four((sx, sz) => toits.push(box(sx * 60, sz * 58, 8, 8, 9, 0, "tourelle")));
  add({ id: "toits", name: "Les toits", blurb: "Une terrasse centrale avec ses rampes, quatre tourelles dans les coins et beaucoup de place.", hx: 96, hz: 90,
    pal: { sky0: 0x0a0220, sky1: 0x4a0f66, fog: 0x1a0640, floor: 0x0a0418, grid: 0xc04bff, edge: 0xff4bd8, accent: 0x38f2ff, block: 0x1a0c3c, win1: 0xff6ae0, win2: 0x58f0ff, glow: 0xff4bd8, bloom: 1.05 },
    sky: "ville", surfaces: toits });

  // 3. Néon désert. Une mesa, deux tremplins et trois monolithes.
  const desert = [box(0, 0, 30, 22, 6, 0, "mesa"), ramp(-15 - 11, 0, 22, 14, "+x", 6, "acces"), ramp(15 + 11, 0, 22, 14, "-x", 6, "acces"), ramp(-68, -34, 24, 24, "+x", 3.6, "dune"), ramp(68, 34, 24, 24, "-x", 3.6, "dune")];
  [[-50, 40], [50, -40], [0, -56]].forEach(([x, z]) => desert.push(box(x, z, 7, 7, 14, 0, "monolithe")));
  add({ id: "desert", name: "Néon désert", blurb: "Un grand espace ouvert, une mesa au centre, deux dunes pour décoller et trois monolithes.", hx: 116, hz: 80,
    pal: { sky0: 0x12031c, sky1: 0xff5a1e, fog: 0x3a0f2e, floor: 0x160820, grid: 0xff8a1a, edge: 0xffd23d, accent: 0x2effc8, block: 0x2a0f2e, win1: 0xffc23d, win2: 0xff3d9a, glow: 0xffd23d, bloom: 1.1 },
    sky: "desert", surfaces: desert });

  // 4. L'usine. Deux murs aux ouvertures décalées, un réacteur central.
  const usine = [box(-45, -24, 90, 4, 6.5, 0, "mur"), box(45, 24, 90, 4, 6.5, 0, "mur"), box(0, 0, 20, 14, 5, 0, "reacteur"), ramp(-10 - 7, 0, 14, 12, "+x", 5, "acces"), ramp(10 + 7, 0, 14, 12, "-x", 5, "acces")];
  [[-60, 48], [60, -48]].forEach(([x, z]) => usine.push(box(x, z, 10, 10, 5, 0, "machine")));
  add({ id: "usine", name: "L'usine", blurb: "Deux murs aux ouvertures décalées pour passer de l'autre côté, un réacteur au milieu et deux machines.", hx: 104, hz: 74,
    pal: { sky0: 0x020808, sky1: 0x0d3a2a, fog: 0x08241c, floor: 0x050f0d, grid: 0x25ff9a, edge: 0xc6ff2e, accent: 0xff6a2e, block: 0x0b2420, win1: 0xc6ff2e, win2: 0xff8a3a, glow: 0x25ff9a, bloom: 1.0 },
    sky: "usine", surfaces: usine });

  // 5. L'autoroute. Une route haute au milieu, deux rampes, quatre panneaux.
  const auto = [box(0, 0, 100, 10, 5.5, 4.2, "route"), ramp(-50 - 14, 0, 28, 10, "+x", 5.5, "acces"), ramp(50 + 14, 0, 28, 10, "-x", 5.5, "acces")];
  four((sx, sz) => auto.push(box(sx * 74, sz * 34, 6, 6, 8, 0, "panneau")));
  add({ id: "autoroute", name: "L'autoroute", blurb: "Une longue arène, une route haute au centre, quatre panneaux dans les coins.", hx: 128, hz: 58,
    pal: { sky0: 0x02040e, sky1: 0x3a0a22, fog: 0x14081e, floor: 0x070812, grid: 0xff2e5a, edge: 0xff5a78, accent: 0x2e9bff, block: 0x151228, win1: 0xff5a7a, win2: 0x7ab8ff, glow: 0xff2e5a, bloom: 1.0 },
    sky: "ville", surfaces: auto });

  // 6. Le parc. Un plateau central avec deux rampes, quatre monolithes.
  const parc = [box(0, 0, 30, 30, 4, 0, "plateau"), ramp(-15 - 8, 0, 16, 14, "+x", 4, "acces"), ramp(15 + 8, 0, 16, 14, "-x", 4, "acces")];
  four((sx, sz) => parc.push(box(sx * 62, sz * 46, 6, 6, 11, 0, "monolithe")));
  add({ id: "parc", name: "Le parc", blurb: "Un plateau central, quatre monolithes dans les coins et un sol dégagé.", hx: 108, hz: 82,
    pal: { sky0: 0x020f18, sky1: 0x0a4a4a, fog: 0x07262c, floor: 0x04141b, grid: 0x2effe0, edge: 0x7aff2e, accent: 0xff2ea8, block: 0x0a2830, win1: 0x7aff2e, win2: 0xff5ac8, glow: 0x2effe0, bloom: 1.0 },
    sky: "parc", surfaces: parc });


  // ---------------------------------------------------------------------------
  // Cinq arènes de plus. Les trois premières jouent sur le calme et l'adresse, les trois dernières sur le spectacle, avec des tremplins, des ponts à deux étages et une pyramide.
  // Un vrai looping est impossible avec cette physique, qui ne connaît que le sol, les blocs et les rampes dans quatre directions. Les tremplins et la pyramide en sont le plus proche.
  // 7. Le grand vide. Presque rien, quatre piliers, pour les duels purs.
  const vide = [];
  four((sx, sz) => vide.push(box(sx * 44, sz * 28, 4, 4, 10, 0, "pilier")));
  add({ id: "vide", name: "Le grand vide", blurb: "Presque rien, quatre piliers perdus dans un immense sol dégagé. Tout se joue sur les traînées.", hx: 112, hz: 80, style: "calme",
    pal: { sky0: 0x01020a, sky1: 0x1a1f4a, fog: 0x0a0c26, floor: 0x04050f, grid: 0x8c9bff, edge: 0xe8ecff, accent: 0xa07bff, block: 0x10132e, win1: 0xdfe6ff, win2: 0xa89bff, glow: 0xc4ccff, bloom: 1.1 },
    sky: "vide", surfaces: vide });

  // 8. La forêt de pylônes. Douze piliers en quinconce, on slalome.
  const pyl = [];
  [-60, -20, 20, 60].forEach((x, i) => [-40, 0, 40].forEach((z) => pyl.push(box(x, z + (i % 2 ? 20 : 0) - (i % 2 ? 0 : 0), 5, 5, 12, 0, "pylone"))));
  add({ id: "pylones", name: "La forêt de pylônes", blurb: "Une dizaine de piliers en quinconce. On slalome, on se cache, et on piège les autres derrière.", hx: 108, hz: 84, style: "calme",
    pal: { sky0: 0x0a0602, sky1: 0x4a3306, fog: 0x241a05, floor: 0x0e0a03, grid: 0xffc21a, edge: 0xfff0a0, accent: 0xff4040, block: 0x241b08, win1: 0xffe066, win2: 0xff6b4a, glow: 0xffc21a, bloom: 1.0 },
    sky: "pylones", surfaces: pyl });

  // 9. Le carrefour. Deux ponts qui se croisent à deux hauteurs différentes et quatre tremplins dans les coins.
  const carre = bridgeX(0, 0, 76, 12, 4.5, 20, 1.3).concat(bridgeZ(0, 0, 56, 12, 9, 26, 1.3));
  four((sx, sz) => carre.push(ramp(sx * 74, sz * 46, 18, 12, sx > 0 ? "-x" : "+x", 3.5, "tremplin")));
  add({ id: "carrefour", name: "Le carrefour", blurb: "Deux ponts qui se croisent à deux hauteurs, des tremplins dans les coins. On passe dessus, dessous, en l'air.", hx: 100, hz: 72, style: "arcade",
    spots: [{ x: -26, z: 0, y: 4.5 }, { x: 26, z: 0, y: 4.5 }, { x: 0, z: -18, y: 9 }, { x: 0, z: 18, y: 9 }],
    pal: { sky0: 0x020612, sky1: 0x12306a, fog: 0x0a1a44, floor: 0x040a1c, grid: 0x5b8bff, edge: 0xffffff, accent: 0xff9f1a, block: 0x0c1738, win1: 0xffffff, win2: 0xffb347, glow: 0x7aa2ff, bloom: 1.15 },
    sky: "carrefour", surfaces: carre });

  // 10. Le grand huit. Deux couloirs de tremplins qui s'enchaînent, chacun dans un sens, pour voler d'un bout à l'autre.
  const huit = [];
  [[-75, 4], [-17, 5], [43, 6]].forEach(([x, top]) => { huit.push(ramp(x, -30, 18, 14, "+x", top, "tremplin")); huit.push(ramp(-x, 30, 18, 14, "-x", top, "tremplin")); });
  add({ id: "grandhuit", name: "Le grand huit", blurb: "Deux couloirs de tremplins qui s'enchaînent, un dans chaque sens. Chaque saut dure plus d'une seconde en l'air.", hx: 112, hz: 76, style: "arcade",
    spots: [{ x: -34, z: -30, y: 0 }, { x: 22, z: -30, y: 0 }, { x: 34, z: 30, y: 0 }, { x: -22, z: 30, y: 0 }],
    pal: { sky0: 0x0a0316, sky1: 0x4a0f4a, fog: 0x1e0730, floor: 0x0a0414, grid: 0xff3d8a, edge: 0xffe14d, accent: 0x3dffb0, block: 0x1c0a2e, win1: 0xffe14d, win2: 0x3dffb0, glow: 0xff3d8a, bloom: 1.1 },
    sky: "grandhuit", surfaces: huit });

  // 11. La pyramide. Deux étages, des rampes sur les quatre faces. On monte, on traverse le sommet, on saute depuis le haut.
  const pyra = [box(0, 0, 40, 40, 3.5, 0, "centre"), box(0, 0, 18, 18, 7, 0, "centre"),
    ramp(27, 0, 36, 14, "-x", 7, "acces"), ramp(-27, 0, 36, 14, "+x", 7, "acces"), ramp(0, -29, 14, 18, "+z", 3.5, "acces"), ramp(0, 29, 14, 18, "-z", 3.5, "acces")];
  four((sx, sz) => pyra.push(box(sx * 62, sz * 46, 6, 6, 8, 0, "monolithe")));
  add({ id: "pyramide", name: "La pyramide", blurb: "Une pyramide à deux étages avec des rampes sur chaque face. Le sommet est le meilleur point de départ pour sauter.", hx: 104, hz: 76, style: "arcade",
    spots: [{ x: 0, z: 0, y: 7 }, { x: -13, z: -13, y: 3.5 }, { x: 13, z: 13, y: 3.5 }],
    pal: { sky0: 0x03121a, sky1: 0x0f5a66, fog: 0x0a3a44, floor: 0x061a20, grid: 0xffd23d, edge: 0xfff0a0, accent: 0x2affe6, block: 0x0f2e36, win1: 0xffd23d, win2: 0x2affe6, glow: 0xffd23d, bloom: 1.05 },
    sky: "pyramide", surfaces: pyra });

  // style de chaque arène, calme pour l'adresse, mixte, arcade pour le spectacle
  const STYLE = { port: "calme", toits: "calme", desert: "mixte", usine: "mixte", autoroute: "mixte", parc: "calme" };
  LIST.forEach((a) => { if (!a.style) a.style = STYLE[a.id] || "mixte"; if (!a.spots) a.spots = []; });

  const IDS = LIST.map((a) => a.id);
  const byId = (id) => LIST.find((a) => a.id === id) || LIST[0];


  // ---------- tailles et vitesse de base d'une manche ----------
  // Les petites arènes et les grandes gardent le même décor. Les éléments qui ne sont pas au centre (conteneurs, piliers, tremplins, murs) s'écartent ou se rapprochent avec la taille, le centre ne bouge pas.
  const SIZE = { petite: 0.72, moyenne: 1, grande: 1.55 };
  const SAT = new Set(["conteneur", "tourelle", "monolithe", "panneau", "machine", "dune", "mur", "pilier", "pylone", "tremplin", "borne"]);
  const CACHE = new Map();
  // une copie de l'arène pour une manche. sz est l'identifiant de taille, vm le facteur de vitesse de base, que la physique lit sur l'arène.
  function forRound(id, sz, vm) {
    const key = id + "|" + (sz || "moyenne") + "|" + (vm || 1); let c = CACHE.get(key); if (c) return c;
    const a = byId(id); const sc = SIZE[sz] || 1;
    const surfaces = a.surfaces.map((s) => { if (sc === 1 || !SAT.has(s.k)) return s; const o = Object.assign({}, s); o.x = r1(s.x * sc); o.z = r1(s.z * sc); if (s.k === "mur") o.w = r1(s.w * sc); return o; });
    const spots = (a.spots || []).map((p) => (sc === 1 || p.y > 0.1 ? p : { x: r1(p.x * sc), z: r1(p.z * sc), y: p.y }));
    c = Object.assign({}, a, { hx: r1(a.hx * sc), hz: r1(a.hz * sc), surfaces, spots, vm: vm || 1, sz: sz || "moyenne" });
    CACHE.set(key, c); return c;
  }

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
  return { LIST, IDS, byId, forRound, SIZE, surfH, spawns };
});
