// ============================================================
// GOLIATHICUS — Décor 3D de l'accueil : une petite île flottante avec les figurines des quatre maisons
// ============================================================
(function () {
  if (typeof THREE === "undefined" || !window.GoliathFigs || !window.GoliathWorld || !window.Board || !window.Board.is3d) return;
  const T = THREE; const Figs = GoliathFigs, World = GoliathWorld, Fx = GoliathFx;
  const host = document.querySelector("#screen-home .sky"); if (!host) return;
  let renderer, scene, camera, canvas, ok = false;
  try {
    canvas = document.createElement("canvas"); canvas.className = "home3d-canvas"; host.insertBefore(canvas, host.firstChild);
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
    if (T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    scene = new T.Scene(); scene.fog = new T.FogExp2(0x7b5a96, 0.012);
    camera = new T.PerspectiveCamera(34, 1, 0.1, 700);
    World.buildLights(scene); const sky = World.buildSky(scene, { detail: 1 });
    // île : 7 x 7 avec un lac, un pont, une forêt, une colline
    const N = 7; const terrain = []; for (let r = 0; r < N; r++) { terrain.push([]); for (let c = 0; c < N; c++) terrain[r].push("plain"); }
    [[1, 5], [2, 5], [3, 5]].forEach(([r, c]) => (terrain[r][c] = "lake")); terrain[2][5] = "bridge"; terrain[1][1] = "forest"; terrain[1][2] = "forest"; terrain[2][1] = "forest"; terrain[4][1] = "hill"; terrain[5][4] = "marsh"; terrain[0][0] = "void"; terrain[6][6] = "void"; terrain[0][6] = "void";
    const vt = { rows: N, cols: N, map: (r, c) => ({ r, c }) };
    const board = World.buildBoard({ rows: N, cols: N, terrain, vt, arms: [], relics: [], portals: [], ruins: [[5, 1]], quality: { detail: 1 } });
    scene.add(board.group);
    const cp = (r, c) => ({ x: c - (N - 1) / 2, z: r - (N - 1) / 2 });
    const cast = [["dragon", 0, 3, 3], ["roi", 1, 4, 3], ["sorcier", 2, 3, 4], ["chevalier", 3, 2, 4], ["rat", 0, 5, 3], ["oeuf", 1, 5, 2], ["lutin", 2, 3, 2], ["tarte", 3, 4, 4], ["troll", 1, 3, 5], ["archere", 2, 4, 1], ["phenix", 3, 2, 2]];
    const figs = [];
    cast.forEach(([type, house, r, c], i) => {
      const g = Figs.make(type, house); const p = cp(r, c); const y = terrain[r][c] === "hill" ? 0.2 : 0;
      const a = new T.Group(); a.add(g); a.position.set(p.x, y, p.z); g.rotation.y = Math.atan2(-p.x, -p.z) + (i % 3 - 1) * 0.5; scene.add(a);
      figs.push({ a, g, y, ph: i * 1.3, fl: (Figs.FLOATERS[type] || 0), type, house });
    });
    // les figurines modélisées se chargent après coup, celles de l'île sont alors remplacées
    window.addEventListener("goliath-figs-ready", () => {
      if (!Figs.hasAI) return;
      figs.forEach((f) => { if (f.g.userData.ai || !Figs.hasAI(f.type)) return; const ry = f.g.rotation.y; f.a.remove(f.g); f.g = Figs.make(f.type, f.house); f.g.rotation.y = ry; f.a.add(f.g); });
    });
    ok = true;
    let t = 0, last = performance.now();
    function size() { const w = host.clientWidth, h = host.clientHeight; if (w < 10) return; renderer.setSize(w, h, false); canvas.style.width = w + "px"; canvas.style.height = h + "px"; camera.aspect = w / h; camera.updateProjectionMatrix(); const wide = w / h > 1.25; if (wide) camera.setViewOffset(w, h, -w * 0.2, h * 0.02, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
    new ResizeObserver(size).observe(host); size();
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden || !host.offsetParent || host.clientWidth < 10) return;
      t += dt; World.uniforms.uTime.value = t;
      const wide = camera.aspect > 1.25; const th = 0.55 + Math.sin(t * 0.18) * 0.35; const d = wide ? 15 : 17;
      camera.position.set(Math.sin(th) * d * 0.9, wide ? 6.4 : 7.6, Math.cos(th) * d * 0.9); camera.lookAt(0, wide ? 0.2 : -0.5, 0);
      figs.forEach((f) => { f.a.position.y = f.y + f.fl + Math.sin(t * 2 + f.ph) * (0.015 + f.fl * 0.3); });
      board.update(t, dt, null); sky.update(t, dt);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    document.body.classList.add("home3d");
  } catch (e) {
    console.warn("Accueil 3D indisponible", e); document.body.classList.remove("home3d"); if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }
})();
