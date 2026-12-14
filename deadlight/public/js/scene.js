// ============================================================
// DEADLIGHT — Décor 3D des arènes, ciel, sol néon, bâtiments, rampes. Rien n'est chargé depuis l'extérieur.
// ============================================================
(function () {
  const T = THREE; const Ar = DLArenas;
  const col = (n) => new T.Color(n);

  function gridTexture(c, size, lines) {
    const cv = document.createElement("canvas"); cv.width = cv.height = size; const x = cv.getContext("2d");
    x.fillStyle = "#04070f"; x.fillRect(0, 0, size, size);
    const g = "#" + new T.Color(c).getHexString();
    x.strokeStyle = g; x.lineWidth = 3; x.globalAlpha = 0.9; x.strokeRect(1.5, 1.5, size - 3, size - 3);
    x.globalAlpha = 0.28; x.lineWidth = 1.5; const st = size / lines; for (let i = 1; i < lines; i++) { x.beginPath(); x.moveTo(i * st, 0); x.lineTo(i * st, size); x.moveTo(0, i * st); x.lineTo(size, i * st); x.stroke(); }
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function windowTexture(c1, c2) {
    const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const x = cv.getContext("2d");
    x.fillStyle = "#070a18"; x.fillRect(0, 0, 128, 256);
    for (let r = 0; r < 32; r++) for (let q = 0; q < 8; q++) { const on = Math.random() < 0.38; if (!on) continue; x.fillStyle = Math.random() < 0.7 ? c1 : c2; x.globalAlpha = 0.35 + Math.random() * 0.6; x.fillRect(q * 16 + 3, r * 8 + 2, 10, 4); }
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  // rampe, un prisme triangulaire. dir donne le côté haut
  function rampGeo(s) {
    const w = s.w, d = s.d, h = s.top; const g = new T.BufferGeometry();
    const hw = w / 2, hd = d / 2;
    // sommets du bas et du haut selon la direction
    let hi = (x, z) => 0;
    if (s.dir === "+x") hi = (x) => (x > 0 ? h : 0); else if (s.dir === "-x") hi = (x) => (x < 0 ? h : 0);
    else if (s.dir === "+z") hi = (x, z) => (z > 0 ? h : 0); else hi = (x, z) => (z < 0 ? h : 0);
    const P = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]; const v = []; const idx = [];
    P.forEach(([x, z]) => v.push(x, 0, z)); P.forEach(([x, z]) => v.push(x, hi(x, z), z));
    const f = (a, b, c, d2) => { idx.push(a, b, c, a, c, d2); };
    f(0, 1, 2, 3); f(7, 6, 5, 4); f(0, 4, 5, 1); f(1, 5, 6, 2); f(2, 6, 7, 3); f(3, 7, 4, 0);
    g.setIndex(idx); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  }
  function build(ar, quality) {
    const pal = ar.pal; const group = new T.Group(); const disposables = [];
    const W = ar.hx * 2, D = ar.hz * 2;
    // sol
    const ft = gridTexture(pal.grid, 256, 8); ft.repeat.set(W / 10, D / 10); disposables.push(ft);
    const floor = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshBasicMaterial({ map: ft, color: 0xffffff })); floor.rotation.x = -Math.PI / 2; group.add(floor);
    // sol étendu, très sombre, avec brume
    const far = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.MeshBasicMaterial({ color: pal.floor })); far.rotation.x = -Math.PI / 2; far.position.y = -0.05; group.add(far);
    // murs lumineux autour de l'arène
    const wallMat = new T.MeshBasicMaterial({ color: pal.edge, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
    [[0, -ar.hz, W, 0], [0, ar.hz, W, 0], [-ar.hx, 0, D, Math.PI / 2], [ar.hx, 0, D, Math.PI / 2]].forEach(([x, z, l, r]) => {
      const m = new T.Mesh(new T.PlaneGeometry(l, 7), wallMat); m.position.set(x, 3.5, z); m.rotation.y = r; group.add(m);
      const ln = new T.Mesh(new T.BoxGeometry(l, 0.25, 0.25), new T.MeshBasicMaterial({ color: pal.edge })); ln.position.set(x, 0.12, z); ln.rotation.y = r; group.add(ln);
      const ln2 = ln.clone(); ln2.position.y = 7; group.add(ln2);
    });
    // surfaces
    const blockMat = new T.MeshLambertMaterial({ color: col(pal.block).multiplyScalar(0.55), emissive: col(pal.block).multiplyScalar(0.35) });
    const edgeMat = new T.LineBasicMaterial({ color: pal.edge }); const accMat = new T.LineBasicMaterial({ color: pal.accent });
    ar.surfaces.forEach((s, k) => {
      if (s.t === "box") {
        const h = s.top - s.bot; const g = new T.BoxGeometry(s.w, h, s.d); const m = new T.Mesh(g, blockMat); m.position.set(s.x, s.bot + h / 2, s.z); group.add(m);
        const e = new T.LineSegments(new T.EdgesGeometry(g), s.top > 3.5 || s.bot > 0 ? accMat : edgeMat); e.position.copy(m.position); group.add(e);
        // un liseré lumineux au sommet pour qu'on devine la hauteur
        const top = new T.Mesh(new T.PlaneGeometry(s.w - 0.3, s.d - 0.3), new T.MeshBasicMaterial({ color: pal.glow, transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false })); top.rotation.x = -Math.PI / 2; top.position.set(s.x, s.top + 0.03, s.z); group.add(top);
      } else {
        const g = rampGeo(s); const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: pal.block, emissive: col(pal.accent).multiplyScalar(0.28), side: T.DoubleSide })); m.position.set(s.x, 0, s.z); group.add(m);
        const e = new T.LineSegments(new T.EdgesGeometry(g, 5), accMat); e.position.set(s.x, 0, s.z); group.add(e);
        // chevrons au sol pour montrer le sens de la montée
        const ar2 = new T.Mesh(new T.PlaneGeometry(s.dir[1] === "x" ? s.w * 0.5 : s.w * 0.5, s.dir[1] === "x" ? s.d * 0.5 : s.d * 0.5), new T.MeshBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.0 })); void ar2;
      }
    });
    // bâtiments lointains
    const wt = windowTexture("#" + col(pal.edge).getHexString(), "#" + col(pal.accent).getHexString()); disposables.push(wt);
    const rng = (() => { let a = 12345 + ar.hx * 7 + ar.hz; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
    const n = quality === "low" ? 40 : 90;
    for (let i = 0; i < n; i++) {
      const ang = rng() * Math.PI * 2; const r = Math.max(ar.hx, ar.hz) + 40 + rng() * 170; const w = 10 + rng() * 22, d = 10 + rng() * 22, h = 25 + rng() * 110 * (ar.skyline === "dunes" ? 0.4 : 1);
      const tex = wt.clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(h / 22)));
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ map: tex, color: 0x7d8296 })); m.position.set(Math.cos(ang) * r * 1.0, h / 2 - 1, Math.sin(ang) * r * 0.9); group.add(m);
      const cap = new T.Mesh(new T.BoxGeometry(w + 0.6, 0.5, d + 0.6), new T.MeshBasicMaterial({ color: Math.random() < 0.5 ? pal.edge : pal.accent })); cap.position.set(m.position.x, h - 0.7, m.position.z); group.add(cap);
    }
    // étoiles
    const sp = new Float32Array(300 * 3); for (let i = 0; i < 300; i++) { const a = rng() * Math.PI * 2, e = 0.15 + rng() * 1.2; const R = 520; sp[i * 3] = Math.cos(a) * Math.cos(e) * R; sp[i * 3 + 1] = Math.sin(e) * R * 0.7 + 30; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3)); group.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false })));
    return { group, disposables };
  }
  function dispose(obj) {
    obj.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } });
    obj.disposables.forEach((t) => t.dispose());
  }
  window.DLScene = { build, dispose };
})();
