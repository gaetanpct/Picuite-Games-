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
