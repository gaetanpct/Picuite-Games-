// ============================================================
// GOLIATHICUS — Plateau 3D
// Même interface que l'ancien plateau (Board.init, render, playCombat…), mais tout est dessiné en 3D avec Three.js.
// Caméra libre (rotation, zoom), figurines, terrains en volume, duels animés. Si la 3D est impossible, l'ancien plateau reste en place.
// ============================================================
(function () {
  if (typeof THREE === "undefined" || !window.GoliathFigs || !window.GoliathWorld || !window.Board) return;
  const T = THREE;
  const { $, el } = UI;
  const { PIECES, HOUSES } = GoliathPieces;
  const Figs = GoliathFigs, World = GoliathWorld, Fx = GoliathFx;
  const Classic = window.Board;
  const K = (r, c) => r + "," + c;

  // ---------- test de disponibilité ----------
  function probe() {
    try { const c = document.createElement("canvas"); const gl = c.getContext("webgl2") || c.getContext("webgl"); if (!gl) return false; const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); return true; } catch (e) { return false; }
  }
  if (!probe() || /[?&]classic=1/.test(location.search)) return;

  // ---------- qualité ----------
  const PROFILES = {
    high: { dpr: 2, shadow: 2048, detail: 1, parts: 900 },
    mid: { dpr: 1.5, shadow: 1024, detail: 1, parts: 600 },
    low: { dpr: 1, shadow: 0, detail: 0, parts: 300 },
  };
  let qualityPref = "auto"; try { qualityPref = localStorage.getItem("goliath.quality") || "auto"; } catch (e) { /* stockage refusé */ }
  let qualityNow = qualityPref === "auto" ? "mid" : qualityPref;
  let autoStep = 0;
  // cadrage du plateau au départ. Le calcul de base fait tenir toutes les cases du plateau à l'écran avec une petite marge. Serré colle au plateau, Normal laisse un peu d'air, Large laisse de la marge tout autour
  const FRAMES = { serre: 1, normal: 1.06, large: 1.3 };
  const FNAMES = { serre: "Serré", normal: "Normal", large: "Large" };
  let framingPref = "normal"; try { const f = localStorage.getItem("goliath.framing"); if (f && FRAMES[f]) framingPref = f; } catch (e) { /* stockage refusé */ }
  const frameK = () => FRAMES[framingPref] || 1;

  // ---------- état ----------
  let zone, wrapEl, canvas, renderer, scene, camera, lights, sky, board = null, fx, anims, ctrlEl;
  let onCellClick = null, onPieceHover = null;
  let vt = null, current = null, sig = "", speed = 1, ready = false, failed = false;
  const pieces = new Map(); const locks = new Map();
  let marksGroup, tmpGroup, hoverMat, hoverMesh;
  let inv = {};
  let t0 = performance.now(), last = performance.now(), clock = 0;
  let shake = 0;
  const cam = { theta: 0, phi: 1.05, dist: 12, tx: 0, ty: 0, tz: 0, g: { theta: 0, phi: 1.05, dist: 12, tx: 0, ty: 0, tz: 0 }, fit: 12, user: false, topView: false };
  const MARK_MATS = {};
  let warpKeys = {};
  let perf = { frames: 0, acc: 0 };

  function mkSolid(color, op) { return new T.MeshBasicMaterial({ color, transparent: true, opacity: op == null ? 0.8 : op, depthWrite: false, side: T.DoubleSide, fog: false }); }
  function mkAdd(color, op) { return new T.MeshBasicMaterial({ color, transparent: true, opacity: op == null ? 0.6 : op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); }

  // ---------- mise en route ----------
  function build() {
    canvas = document.createElement("canvas"); canvas.className = "b3d-canvas";
    zone.insertBefore(canvas, zone.firstChild);
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    if (T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.fog = new T.FogExp2(0x7b5a96, 0.0105);
    camera = new T.PerspectiveCamera(34, 1, 0.1, 700);
    lights = World.buildLights(scene);
    sky = World.buildSky(scene, PROFILES[qualityNow]);
    fx = new Fx.Particles(PROFILES.high.parts); scene.add(fx.points);
    anims = new Fx.Anims();
    marksGroup = new T.Group(); scene.add(marksGroup);
    tmpGroup = new T.Group(); scene.add(tmpGroup);
    hoverMat = mkAdd(0xffffff, 0.16); hoverMesh = new T.Mesh(new T.PlaneGeometry(0.96, 0.96), hoverMat); hoverMesh.rotation.x = -Math.PI / 2; hoverMesh.position.y = 0.03; hoverMesh.visible = false; hoverMesh.renderOrder = 3; scene.add(hoverMesh);
    MARK_MATS.move = mkSolid(0x1fbf5a, 0.9); MARK_MATS.moveDisc = mkSolid(0x7dffa8, 0.55); MARK_MATS.attack = mkSolid(0xe8262a, 0.9); MARK_MATS.attackDisc = mkSolid(0xff4a4a, 0.34);
    MARK_MATS.setup = mkSolid(0xffc83a, 0.22); MARK_MATS.select = mkAdd(0xffffff, 0.9); MARK_MATS.generic = mkAdd(0xffffff, 0.6);
    MARK_MATS.fog = new T.MeshBasicMaterial({ color: 0xd9c6ec, transparent: true, opacity: 0.94, depthWrite: true, fog: false });
    MARK_MATS.fogTop = new T.MeshBasicMaterial({ color: 0xe9e1f6, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
    applyQuality();
    new ResizeObserver(resize).observe(zone); window.addEventListener("resize", resize);
    bindInput(); buildControls();
    ready = true; resize();
    requestAnimationFrame(frame);
  }

  function applyQuality() {
    const P = PROFILES[qualityNow];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, P.dpr));
    renderer.shadowMap.enabled = P.shadow > 0; lights.sun.castShadow = P.shadow > 0;
    if (P.shadow > 0) lights.fit(Math.max(5, (board ? Math.max(board.rows, board.cols) : 10) * 0.62), P.shadow);
    scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    resize();
  }

  function resize() {
    if (!renderer || !zone) return;
    const w = zone.clientWidth, h = zone.clientHeight; if (w < 10 || h < 10) return;
    renderer.setSize(w, h, false); canvas.style.width = w + "px"; canvas.style.height = h + "px";
    camera.aspect = w / h; camera.updateProjectionMatrix();
    computeFit();
  }

  // Cadrage. On projette les vrais coins de toutes les cases (et la hauteur des figurines) dans la vue, puis on cherche la distance la plus courte qui garde tout le plateau à l'écran. Ça marche pour toute taille de fenêtre, tout nombre de joueurs et les deux vues
  const fitCam = new T.PerspectiveCamera(34, 1, 0.1, 700), fitV = new T.Vector3();
  function boardPoints() {
    const pts = [];
    Object.keys(board.cell).forEach((k) => {
      const c = board.cell[k], h = board.heights[k] || 0;
      for (let i = 0; i < 4; i++) { const x = c.x + (i & 1 ? 0.5 : -0.5), z = c.z + (i & 2 ? 0.5 : -0.5); pts.push(x, h - 0.35, z, x, h + 1.25, z); }
    });
    return pts;
  }
  function fitView(phi, w, h, k) {
    const pts = boardPoints(); fitCam.fov = camera.fov; fitCam.aspect = camera.aspect; fitCam.updateProjectionMatrix();
    const sp = Math.sin(phi), cp = Math.cos(phi);
    const px = Math.max(10, Math.min(58, w * 0.05)), py = 12;
    const sx = 1 - (2 * px) / w, sy = 1 - (2 * py) / h;
    const ext = (d) => {
      fitCam.position.set(0, cp * d + 0.2, sp * d); fitCam.lookAt(0, 0.1, 0); fitCam.updateMatrixWorld(true);
      let xm = 0, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i += 3) { fitV.set(pts[i], pts[i + 1], pts[i + 2]).project(fitCam); const ax = Math.abs(fitV.x); if (ax > xm) xm = ax; if (fitV.y < y0) y0 = fitV.y; if (fitV.y > y1) y1 = fitV.y; }
      return { xm, y0, y1 };
    };
    // le plateau est recentré en hauteur par un simple décalage de l'image, donc seule sa hauteur compte
    const ok = (d) => { const e = ext(d); return e.xm <= sx && (e.y1 - e.y0) / 2 <= sy; };
    let lo = 3, hi = 160;
    for (let it = 0; it < 22; it++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    const e = ext(hi * k); const shift = ((e.y0 + e.y1) / 2) * h / 2;
    return { d: hi, shift: Math.max(-h * 0.25, Math.min(h * 0.25, shift)) };
  }

  function computeFit() {
    if (!board) return;
    const half = Math.max(board.cols, board.rows) / 2;
    const fov = camera.fov * Math.PI / 180, asp = camera.aspect;
    const hf = 2 * Math.atan(Math.tan(fov / 2) * asp);
    const dh = ((board.cols + 1.6) / 2) / Math.tan(hf / 2);
    const tilt = Math.cos(cam.topView ? 0.1 : 1.05);
    const dv = ((board.rows * (0.35 + 0.65 * (1 - tilt * 0.4)) + 2.2) / 2) / Math.tan(fov / 2);
    // ancien calcul, gardé pour le zoom des duels et la limite de dézoom
    cam.fitOld = Math.max(dh * 0.93, dv * 0.9, half * 1.1);
    const w = zone ? zone.clientWidth : 0, h = zone ? zone.clientHeight : 0;
    if (w >= 10 && h >= 10) {
      const r = fitView(cam.topView ? 0.12 : 1.05, w, h, frameK()); cam.fit = r.d;
      // décalage vertical de l'image, qui laisse le plateau tourner autour de son vrai centre
      camera.setViewOffset(w, h, 0, -Math.round(r.shift), w, h);
    } else { cam.fit = cam.fitOld; camera.clearViewOffset(); }
    if (!cam.user) cam.g.dist = cam.fit * frameK();
    cam.minD = Math.max(3.5, half * 0.55); cam.maxD = Math.max(cam.fit, cam.fitOld) * 3.2;
  }

  // ---------- plateau ----------
  function mySide(state) { const arm = state.board.arms[state.you]; return arm ? arm.side : "bottom"; }

  function buildTiles(state) {
    if (board) { scene.remove(board.group); board.free(); board = null; }
    const b = state.board; const P = PROFILES[qualityNow];
    const arms = b.arms.map((arm) => ({ seat: arm.seat, cells: arm.cells, house: state.players[arm.seat].house, dead: !!state.players[arm.seat].eliminated }));
    board = World.buildBoard({ rows: b.rows, cols: b.cols, terrain: b.terrain, vt, arms, relics: b.relics || [], portals: b.portals || [], ruins: b.ruins || [], quality: P });
    board.rows = vt.rows; board.cols = vt.cols;
    scene.add(board.group);
    inv = {};
    for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) { if (b.terrain[r][c] === "void") continue; const v = vt.map(r, c); inv[K(v.r, v.c)] = { r, c }; }
    if (P.shadow > 0) lights.fit(Math.max(5, Math.max(vt.rows, vt.cols) * 0.62), P.shadow);
    cam.user = false; cam.g.theta = 0; cam.g.phi = cam.topView ? 0.12 : 1.05; computeFit(); cam.g.dist = cam.fit * frameK(); cam.g.tx = cam.g.tz = cam.g.ty = 0;
    if (!cam.inited) { cam.inited = true; cam.theta = cam.g.theta; cam.phi = cam.g.phi; cam.dist = cam.g.dist * 1.25; cam.theta = 0.5; }
    pieces.forEach((r) => { scene.remove(r.anchor); }); pieces.clear();
  }

  const cellPos = (r, c) => { const v = vt.map(r, c); const k = board.cell[K(r, c)]; return k ? { x: k.x, z: k.z, y: board.heights[K(r, c)] || 0 } : { x: v.c - (vt.cols - 1) / 2, z: v.r - (vt.rows - 1) / 2, y: 0 }; };

  function render(view) {
    if (failed) return Classic.render(view);
    const state = view.state;
    const newSig = [state.board.rows, state.board.cols, mySide(state), JSON.stringify(state.board.terrain), JSON.stringify(state.board.portals || []), (state.board.ruins || []).length, state.players.map((p) => p.house + (p.eliminated ? "x" : "")).join(""), (state.board.relics || []).length, qualityNow].join("|");
    vt = GoliathBoards.viewTransform(state.board, mySide(state));
    current = { view, state };
    if (newSig !== sig) { sig = newSig; buildTiles(state); }
    syncPieces(view); syncMarks(view);
    const cur = state.players[state.current];
    if (board) board.setTurn(state.current, state.phase === "playing" && cur && !cur.eliminated);
    zone.classList.toggle("is-myturn", state.phase === "playing" && state.current === state.you);
    if (cur) { const h = HOUSES[cur.house % HOUSES.length]; zone.style.setProperty("--turnc", h.color); }
  }

  // ---------- pièces ----------
  function isMineP(p, state) { return state.players[p.owner].team === state.players[state.you].team; }

  // Pastille de puissance. Fond sombre, gros chiffre blanc très contrasté, anneau à la couleur de la maison. Sa taille à l'écran reste lisible même quand on voit tout le plateau (voir sizeRank)
  function rankLabel(type, grow, house) {
    const d = PIECES[type]; if (!d || d.id === "oeuf") return null;
    const H = HOUSES[house % HOUSES.length];
    if (d.bomb) return Fx.label("💣", 0.5, { depthTest: false, flat: true });
    return Fx.label(String(d.rank + (grow || 0)), 0.5, { bg: "#2a1740", bg2: "#46286a", ring: H.light, ring2: H.color, fg: "#ffffff", stroke: "#12091f", font: "bold 88px Fredoka, 'Segoe UI', sans-serif", depthTest: false, flat: true });
  }
  // Taille de la pastille. Elle vaut un peu moins que la moitié d une case, mais jamais moins de 26 pixels ni plus de 46 à l écran
  const RANK_MIN_PX = 26, RANK_MAX_PX = 46;
  const _rp = new T.Vector3();
  function sizeRank(rec) {
    const s = rec.rank; if (!s) return;
    const sc = Math.max(0.05, rec.anchor.scale.x);
    const L = camera.position.distanceTo(rec.anchor.position);
    const hpx = Math.max(200, zone ? zone.clientHeight : 600);
    const perPx = (2 * L * Math.tan(camera.fov * Math.PI / 360)) / hpx; // taille d'un pixel en unités du monde à cette distance
    const cellPx = 1 / perPx;
    const px = Math.max(Math.min(RANK_MIN_PX, cellPx * 0.8), Math.min(RANK_MAX_PX, cellPx * 0.46)); // sur un petit écran, jamais plus grande qu'une case
    const size = px * perPx;
    s.scale.set(size / sc, size / sc, 1);
    const off = 0.5 - size * 0.46; // reste dans le coin avant droit de la case
    s.position.set(off / sc, Math.max(0.3, size * 0.5) / sc, off / sc);
  }

  function applyModel(rec, type, house, grow) {
    if (rec.grp) rec.anchor.remove(rec.grp);
    rec.grp = Figs.make(type, house); rec.grp.scale.setScalar(0.94); rec.anchor.add(rec.grp);
    rec.body = rec.grp.userData.body; rec.body.userData.rec = rec;
    rec.height = (rec.body.geometry.boundingBox ? rec.body.geometry.boundingBox.max.y : 1) * 0.94;
    rec.type = type; rec.house = house; rec.grow = grow || 0; rec.fl = (Figs.FLOATERS[type] || 0);
    if (rec.rank) { rec.anchor.remove(rec.rank); rec.rank = null; }
    if (type) { const s = rankLabel(type, grow, house); if (s) { s.renderOrder = 20; rec.anchor.add(s); rec.rank = s; sizeRank(rec); } }
  }

  function makeRec(p, state) {
    const rec = { id: p.id, anchor: new T.Group(), flags: {} };
    scene.add(rec.anchor);
    const house = state.players[p.owner].house;
    applyModel(rec, p.type, house, p.grow);
    const cp = cellPos(p.r, p.c); rec.x = rec.tx = cp.x; rec.z = rec.tz = cp.z; rec.y = rec.ty = cp.y; rec.hop = 0;
    const cx = 0, cz = 0; rec.yaw = rec.tyaw = Math.atan2(cx - cp.x, cz - cp.z) + Math.PI * 0 ;
    rec.yaw = rec.tyaw = Math.atan2(-cp.x, -cp.z);
    rec.phase = Math.random() * 6.28; rec.born = clock; rec.scaleIn = 0;
    rec.anchor.position.set(rec.x, rec.y, rec.z);
    return rec;
  }

  function setBadge(rec, key, text, size, dy, dx) {
    const f = rec.flags;
    if (!text) { if (f[key]) { rec.anchor.remove(f[key]); f[key] = null; } return; }
    if (f[key] && f[key].userData.text === text) return;
    if (f[key]) rec.anchor.remove(f[key]);
    const s = Fx.label(text, size, { depthTest: false }); s.userData.text = text; s.userData.dy = dy; s.userData.dx = dx || 0; s.renderOrder = 21; rec.anchor.add(s); f[key] = s;
  }

  function syncPieces(view) {
    const state = view.state; const seen = new Set(); const now = Date.now();
    const ringInfo = [];
    state.pieces.forEach((p) => {
      seen.add(p.id);
      const house = state.players[p.owner].house; const mine = isMineP(p, state);
      let rec = pieces.get(p.id);
      if (!rec) { rec = makeRec(p, state); pieces.set(p.id, rec); }
      else if (rec.type !== p.type || rec.house !== house || rec.grow !== (p.grow || 0)) {
        const reveal = !rec.type && p.type; applyModel(rec, p.type, house, p.grow);
        if (reveal) { rec.pop = clock; burst(rec.x, rec.y + 0.5, rec.z, { n: 14, col: 0xfff3b0, col2: 0xffffff, speed: 1.5, up: 1, size: 0.3, life: 0.7 }); }
      }
      const cp = cellPos(p.r, p.c);
      const lockEnd = locks.get(p.id); const locked = !!(lockEnd && lockEnd > now);
      const moved = Math.abs(cp.x - rec.tx) > 0.01 || Math.abs(cp.z - rec.tz) > 0.01;
      if (moved) {
        const key = K(p.r, p.c);
        if (locked || rec.born === clock) { rec.x = cp.x; rec.z = cp.z; rec.mv = null; }
        else if (warpKeys[key] && warpKeys[key] > now) { rec.mv = { kind: "warp", t: 0, dur: 0.5 * speed, fx: rec.x, fz: rec.z, tx: cp.x, tz: cp.z }; delete warpKeys[key]; }
        else {
          const d = Math.hypot(cp.x - rec.x, cp.z - rec.z); const dur = (0.2 + 0.12 * Math.sqrt(Math.max(1, d))) * speed;
          rec.mv = { kind: "walk", t: 0, dur, fx: rec.x, fz: rec.z, fy: rec.y, tx: cp.x, tz: cp.z, hop: Math.min(0.28, 0.12 + d * 0.05) };
          rec.tyaw = Math.atan2(cp.x - rec.x, cp.z - rec.z);
        }
        rec.tx = cp.x; rec.tz = cp.z;
      }
      rec.ty = cp.y;
      rec.anchor.visible = !locked; rec.locked = locked; rec.cellKey = K(p.r, p.c);
      rec.selected = view.selectedId === p.id; rec.target = !!(view.targetIds && view.targetIds.has(p.id)); rec.picked = !!(view.pickedIds && view.pickedIds.has(p.id));
      rec.sleep = p.frozen > 0; rec.mine = mine;
      setBadge(rec, "sleep", rec.sleep ? "💤" : null, 0.36, 0.3, 0.2);
      setBadge(rec, "eye", p.secret ? "👁️" : null, 0.3, 0.2, -0.3);
      setBadge(rec, "boot", (!p.type && p.moved) ? "👣" : null, 0.26, 0.12, -0.3);
    });
    pieces.forEach((rec, id) => {
      if (seen.has(id)) return;
      pieces.delete(id);
      const anchor = rec.anchor; const sc = anchor.scale.x; const was = anchor.visible;
      if (!was) { scene.remove(anchor); return; }
      anims.add(0.3 * speed, (p) => { anchor.scale.setScalar(sc * (1 - p)); }, () => scene.remove(anchor));
    });
  }

  // ---------- marques ----------
  const RING = new T.RingGeometry(0.34, 0.46, 32), RING2 = new T.RingGeometry(0.4, 0.5, 28), DISC = new T.CircleGeometry(0.24, 24), QUAD = new T.PlaneGeometry(0.94, 0.94), FRAME = (() => { const g = new T.RingGeometry(0.42, 0.5, 4, 1, Math.PI / 4); return g; })();
  function flat(geo, mat, x, y, z, ro) { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = ro || 5; marksGroup.add(m); return m; }
  const markCache = [];

  function syncMarks(view) {
    const state = view.state;
    while (marksGroup.children.length) { const m = marksGroup.children.pop(); if (m.isSprite) m.material = null; }
    const at = (r, c) => cellPos(r, c);
    // brouillard
    if (state.fogActive && state.visible) {
      const vis = new Set(state.visible); const b = state.board;
      for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) {
        if (b.terrain[r][c] === "void" || vis.has(K(r, c))) continue;
        const p = at(r, c); const g = new T.Group(); g.position.set(p.x, 0, p.z);
        const a = new T.Mesh(FOGBLOB, MARK_MATS.fog); a.position.set(0, 0.5, 0); a.scale.set(1.05, 1.05, 1.05); g.add(a);
        const bb = new T.Mesh(FOGBLOB, MARK_MATS.fogTop); bb.position.set(((r * 7 + c * 3) % 5 - 2) * 0.06, 0.85, ((r * 5 + c * 11) % 5 - 2) * 0.06); bb.scale.set(0.8, 0.6, 0.8); g.add(bb);
        g.userData.fog = (r * 13 + c * 7) % 10; marksGroup.add(g);
      }
    }
    // placement
    if (state.phase === "setup" && state.mySetupCells) {
      state.mySetupCells.forEach(([r, c]) => { const p = at(r, c); flat(QUAD, MARK_MATS.setup, p.x, 0.035, p.z, 4); });
      if (view.setupSelected) { const p = at(view.setupSelected.r, view.setupSelected.c); flat(RING2, MARK_MATS.select, p.x, 0.05, p.z, 6).userData.pulse = 1; }
    }
    // derniers coups
    (view.lastMoves || []).forEach((m) => {
      const H = HOUSES[state.players[m.seat].house % HOUSES.length];
      const mat = mkTemp(H.color, m.latest ? 0.55 : 0.32);
      [m.from, m.to].forEach((x, i) => { const p = at(x.r, x.c); flat(i ? QUAD : FRAME_GEO, mat, p.x, 0.04, p.z, 4); });
      const a = at(m.from.r, m.from.c), z = at(m.to.r, m.to.c); const len = Math.hypot(z.x - a.x, z.z - a.z);
      if (len > 0.1) { const line = new T.Mesh(new T.PlaneGeometry(len, 0.07), mat); line.rotation.x = -Math.PI / 2; line.rotation.z = Math.atan2(-(z.z - a.z), z.x - a.x); line.position.set((a.x + z.x) / 2, 0.045, (a.z + z.z) / 2); line.renderOrder = 4; marksGroup.add(line); }
    });
    // traces de pas
    (state.board.prints || []).forEach((pr) => { const p = at(pr.r, pr.c); const s = Fx.label("👣", 0.34, { depthTest: true }); s.material = s.material.clone(); s.material.opacity = 0.35; s.position.set(p.x, 0.1, p.z); marksGroup.add(s); });
    // cases jouables, attaques et marques libres
    (view.marks || []).forEach((m) => {
      const p = at(m.r, m.c);
      if (m.kind === "attack") { flat(RING, MARK_MATS.attack, p.x, 0.06, p.z, 6).userData.pulse = 1; flat(QUAD, MARK_MATS.attackDisc, p.x, 0.045, p.z, 5); const s = Fx.label("⚔️", 0.42, { depthTest: false }); s.position.set(p.x, 1.35, p.z); s.renderOrder = 22; s.userData.bob = 1; marksGroup.add(s); }
      else if (m.kind === "move") { flat(DISC, MARK_MATS.moveDisc, p.x, 0.06, p.z, 6); flat(RING, MARK_MATS.move, p.x, 0.05, p.z, 5); }
      else flat(RING2, MARK_MATS.generic, p.x, 0.06, p.z, 6);
    });
  }
  const FOGBLOB = new T.IcosahedronGeometry(0.58, 1);
  const FRAME_GEO = new T.RingGeometry(0.38, 0.5, 4, 1, Math.PI / 4);
  const tempMats = {};
  function mkTemp(color, op) { const k = color + op; return tempMats[k] || (tempMats[k] = mkAdd(color, op)); }

  // ---------- caméra et entrées ----------
  const ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
  function pickAt(cx, cy) {
    if (!board || !vt) return null;
    const rect = canvas.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const meshes = []; pieces.forEach((r) => { if (r.anchor.visible && r.body) meshes.push(r.body); });
    const hits = ray.intersectObjects(meshes, false);
    let vr, vc;
    if (hits.length) { const rec = hits[0].object.userData.rec; const k = board.cell[rec.cellKey]; if (k) { vr = k.vr; vc = k.vc; } }
    if (vr === undefined) {
      if (!ray.ray.intersectPlane(plane, hitP)) return null;
      vc = Math.round(hitP.x + (vt.cols - 1) / 2); vr = Math.round(hitP.z + (vt.rows - 1) / 2);
    }
    return inv[K(vr, vc)] ? { g: inv[K(vr, vc)], vr, vc } : null;
  }

  function bindInput() {
    const ptrs = new Map(); let dragged = false, down = null, pinch0 = 0, pdist0 = 0, ang0 = 0;
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) { dragged = false; down = { x: e.clientX, y: e.clientY, btn: e.button }; }
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pdist0 = Math.hypot(a.x - b.x, a.y - b.y); pinch0 = cam.g.dist; ang0 = Math.atan2(b.y - a.y, b.x - a.x); dragged = true; }
    });
    canvas.addEventListener("pointermove", (e) => {
      const p = ptrs.get(e.pointerId);
      if (p) {
        const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        if (ptrs.size === 1) {
          if (!dragged && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) dragged = true;
          if (dragged) { cam.user = true; cam.g.theta -= dx * 0.0065; cam.g.phi = Math.max(0.1, Math.min(1.28, cam.g.phi + dy * 0.0052)); hoverMesh.visible = false; if (onPieceHover) onPieceHover(null); }
        } else if (ptrs.size === 2) {
          const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); cam.user = true;
          cam.g.dist = Math.max(cam.minD, Math.min(cam.maxD, pinch0 * pdist0 / Math.max(20, d)));
          const ang = Math.atan2(b.y - a.y, b.x - a.x); cam.g.theta -= (ang - ang0) * 0.9; ang0 = ang;
        }
      } else if (e.pointerType === "mouse") hover(e);
    });
    const end = (e) => {
      const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId);
      if (had && !dragged && ptrs.size === 0 && down && e.type === "pointerup" && down.btn === 0) { const pk = pickAt(e.clientX, e.clientY); if (pk && onCellClick) onCellClick(pk.g.r, pk.g.c, e); }
      if (ptrs.size === 0) down = null;
    };
    canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
    canvas.addEventListener("pointerleave", () => { hoverMesh.visible = false; if (onPieceHover) onPieceHover(null); });
    canvas.addEventListener("wheel", (e) => { e.preventDefault(); cam.user = true; cam.g.dist = Math.max(cam.minD, Math.min(cam.maxD, cam.g.dist * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    canvas.addEventListener("dblclick", () => resetView());
  }
  let lastHoverKey = "";
  function hover(e) {
    const pk = pickAt(e.clientX, e.clientY);
    if (!pk) { hoverMesh.visible = false; if (lastHoverKey) { lastHoverKey = ""; if (onPieceHover) onPieceHover(null); } canvas.style.cursor = "grab"; return; }
    const k = board.cell[K(pk.g.r, pk.g.c)]; if (k) { hoverMesh.position.set(k.x, 0.05, k.z); hoverMesh.visible = true; }
    const key = K(pk.g.r, pk.g.c); if (key !== lastHoverKey) { lastHoverKey = key; if (onPieceHover) onPieceHover(pk.g); }
    canvas.style.cursor = "pointer";
  }

  function resetView() { cam.user = false; cam.g.theta = 0; cam.g.phi = cam.topView ? 0.12 : 1.05; cam.g.tx = cam.g.tz = cam.g.ty = 0; computeFit(); cam.g.dist = cam.fit * frameK(); }
  function setTopView(on) { cam.topView = on; resetView(); const b = ctrlEl && ctrlEl.querySelector("[data-act=top]"); if (b) b.classList.toggle("is-on", on); }

  function buildControls() {
    ctrlEl = el("div", { class: "b3d-ctrl" }, [
      el("button", { class: "b3d-btn", "data-act": "reset", title: "Recentrer la vue (double clic sur le plateau)", text: "🎯" }),
      el("button", { class: "b3d-btn", "data-act": "top", title: "Vue de dessus ou vue inclinée", text: "🗺️" }),
      el("button", { class: "b3d-btn", "data-act": "turn", title: "Faire tourner la vue d'un quart de tour", text: "🔄" }),
      el("button", { class: "b3d-btn", "data-act": "frame", title: "Cadrage du plateau", text: "🔭" }),
      el("button", { class: "b3d-btn b3d-btn--q", "data-act": "q", title: "Qualité des graphismes", text: "✨" }),
    ]);
    ctrlEl.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const a = b.dataset.act;
      if (a === "reset") resetView(); else if (a === "top") setTopView(!cam.topView);
      else if (a === "turn") { cam.user = true; cam.g.theta += Math.PI / 2; }
      else if (a === "frame") { const order = ["serre", "normal", "large"]; framingPref = order[(order.indexOf(framingPref) + 1) % order.length]; try { localStorage.setItem("goliath.framing", framingPref); } catch (e2) { /* ok */ } cam.user = false; computeFit(); cam.g.dist = cam.fit * frameK(); updateFLabel(); if (UI && UI.toast) UI.toast("🔭 Cadrage " + FNAMES[framingPref].toLowerCase()); }
      else if (a === "q") { const order = ["auto", "high", "mid", "low"]; qualityPref = order[(order.indexOf(qualityPref) + 1) % order.length]; try { localStorage.setItem("goliath.quality", qualityPref); } catch (e2) { /* ok */ } setQuality(qualityPref, true); }
    });
    zone.appendChild(ctrlEl); updateQLabel(); updateFLabel();
  }
  function updateFLabel() { const b = ctrlEl && ctrlEl.querySelector("[data-act=frame]"); if (b) b.title = "Cadrage du plateau, " + FNAMES[framingPref] + " (clique pour changer, la molette dézoome encore plus)"; }
  const QNAMES = { auto: "Automatique", high: "Élevée", mid: "Moyenne", low: "Simple" };
  function updateQLabel() { const b = ctrlEl && ctrlEl.querySelector("[data-act=q]"); if (b) b.title = "Qualité des graphismes, " + QNAMES[qualityPref] + " (clique pour changer)"; }
  function setQuality(pref, announce) {
    qualityPref = pref; qualityNow = pref === "auto" ? "mid" : pref; autoStep = 0; perf = { frames: 0, acc: 0 };
    applyQuality(); sig = ""; if (current) render(current.view); updateQLabel();
    if (announce) UI.toast("✨ Graphismes " + QNAMES[pref].toLowerCase(), "info");
  }

  // ---------- boucle ----------
  const _v = new T.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    if (failed || !ready) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden || !zone.offsetParent || zone.clientWidth < 10) return;
    clock += dt;
    // qualité automatique
    if (qualityPref === "auto" && autoStep < 2) {
      if (clock > 2.5) { perf.frames++; perf.acc += dt; }
      if (perf.frames >= 70) { const avg = perf.acc / perf.frames; perf.frames = 0; perf.acc = 0; if (avg > 0.036) { autoStep++; qualityNow = autoStep === 1 ? "low" : "low"; applyQuality(); sig = ""; if (current) render(current.view); UI.toast("⚙️ Graphismes simplifiés pour garder la fluidité. Le bouton ✨ permet de les changer.", "info"); } else if (clock > 6) autoStep = 2; }
    }
    // caméra
    const k = 1 - Math.pow(0.0009, dt);
    cam.theta += (cam.g.theta - cam.theta) * k; cam.phi += (cam.g.phi - cam.phi) * k; cam.dist += (cam.g.dist - cam.dist) * k;
    cam.tx += (cam.g.tx - cam.tx) * k; cam.ty += (cam.g.ty - cam.ty) * k; cam.tz += (cam.g.tz - cam.tz) * k;
    const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
    camera.position.set(cam.tx + Math.sin(cam.theta) * sp * cam.dist, cam.ty + cp * cam.dist + 0.2, cam.tz + Math.cos(cam.theta) * sp * cam.dist);
    if (shake > 0.001) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; shake *= Math.pow(0.02, dt); }
    camera.lookAt(cam.tx, cam.ty + 0.1, cam.tz);
    // le brouillard s'éclaircit quand on dézoome, pour que le plateau reste net
    if (scene.fog && scene.fog.density != null) scene.fog.density = 0.0105 * Math.min(1, ((cam.fitOld || cam.fit) * 1.3) / Math.max(1, cam.dist));
    // monde
    U_time(clock);
    if (board) { board.update(clock, dt, fx); board.pulse(clock); }
    sky.update(clock, dt);
    updatePieces(dt);
    marksGroup.children.forEach((m) => { if (m.userData.bob) { m.position.y = 1.3 + Math.sin(clock * 4) * 0.06; } if (m.userData.fog !== undefined) { m.position.y = Math.sin(clock * 0.8 + m.userData.fog) * 0.04; } });
    const pu = 0.5 + 0.5 * Math.sin(clock * 5);
    MARK_MATS.move.opacity = 0.65 + pu * 0.3; MARK_MATS.moveDisc.opacity = 0.35 + pu * 0.3; MARK_MATS.attack.opacity = 0.7 + pu * 0.3; MARK_MATS.attackDisc.opacity = 0.2 + pu * 0.2; MARK_MATS.select.opacity = 0.6 + pu * 0.4; MARK_MATS.setup.opacity = 0.14 + pu * 0.16;
    anims.update(dt); fx.update(dt);
    fx.mat.uniforms.uScale.value = renderer.domElement.height * 0.6 * 1;
    renderer.render(scene, camera);
  }
  function U_time(t) { World.uniforms.uTime.value = t; }

  function updatePieces(dt) {
    pieces.forEach((rec) => {
      if (!rec.anchor.visible && !rec.locked) return;
      let x = rec.x, z = rec.z, hop = 0, sc = 1;
      if (rec.mv) {
        const m = rec.mv; m.t += dt; const p = Math.min(1, m.t / m.dur);
        if (m.kind === "walk") { const e = Fx.ease.inOut(p); x = m.fx + (m.tx - m.fx) * e; z = m.fz + (m.tz - m.fz) * e; hop = Math.sin(Math.PI * p) * m.hop; if (p < 1 && Math.random() < dt * 14) fx.burst({ x, y: rec.y + 0.05, z, n: 1, speed: 0.2, up: 0.3, life: 0.5, size: 0.14, size2: 0.02, col: 0xe8dcc0, col2: 0xe8dcc0, drag: 1 }); }
        else { x = p < 0.5 ? m.fx : m.tx; z = p < 0.5 ? m.fz : m.tz; sc = Math.abs(Math.cos(Math.PI * p)); sc = Math.max(0.02, p < 0.5 ? 1 - p * 2 : (p - 0.5) * 2); if (p > 0.45 && !m.burst) { m.burst = 1; burst(m.tx, rec.ty + 0.4, m.tz, { n: 18, col: 0xb89cff, col2: 0xffffff, speed: 1.4, up: 1.2, size: 0.28, life: 0.8 }); } }
        if (p >= 1) { rec.x = m.tx; rec.z = m.tz; rec.mv = null; x = rec.x; z = rec.z; }
      }
      rec.x = rec.mv ? rec.x : x;
      // hauteur : posée, soulevée si sélectionnée, flottante pour certaines pièces
      const lift = rec.selected ? 0.2 + Math.sin(clock * 4) * 0.025 : 0;
      rec.y += (rec.ty - rec.y) * Math.min(1, dt * 12);
      const bob = Math.sin(clock * 2 + rec.phase) * (0.012 + rec.fl * 0.35) + rec.fl;
      const age = clock - rec.born; const grow = Math.min(1, age / 0.35); const popk = rec.pop ? Math.max(0, 1 - (clock - rec.pop) / 0.4) : 0;
      sc *= Fx.ease.back(grow) * (1 + popk * 0.25) * (rec.selected ? 1.06 : 1);
      rec.anchor.position.set(x, rec.y + hop + lift + bob, z); rec.anchor.scale.setScalar(Math.max(0.01, sc));
      // orientation douce
      let dy = rec.tyaw - rec.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); rec.yaw += dy * Math.min(1, dt * 10);
      rec.grp.rotation.y = rec.yaw + (rec.selected ? Math.sin(clock * 2) * 0.15 : 0) + (rec.sleep ? 0 : 0);
      rec.grp.rotation.z = rec.sleep ? 0.12 : 0;
      // pastilles flottantes
      for (const key in rec.flags) { const s = rec.flags[key]; if (!s) continue; s.position.set(s.userData.dx * 1 || 0, rec.height * 0.94 + s.userData.dy + Math.sin(clock * 2.4 + rec.phase) * 0.03, 0); if (key === "boot") s.position.set(-0.3, 0.3, 0.3); if (key === "eye") s.position.set(-0.3, rec.height * 0.6, 0.2); }
      sizeRank(rec);
      // anneaux de sélection et de ciblage
      if ((rec.selected || rec.target || rec.picked) && !rec.ring) { rec.ring = new T.Mesh(RING2, mkAdd(0xffffff, 0.9)); rec.ring.rotation.x = -Math.PI / 2; rec.ring.renderOrder = 6; rec.ringHolder = new T.Group(); rec.ringHolder.add(rec.ring); scene.add(rec.ringHolder); }
      if (rec.ring) {
        const on = rec.selected || rec.target || rec.picked; rec.ring.visible = on && rec.anchor.visible;
        if (on) { const H = HOUSES[rec.house % HOUSES.length]; rec.ring.material.color.set(rec.picked ? 0xffffff : rec.target ? 0xffd34a : H.light); rec.ring.material.opacity = 0.6 + 0.35 * Math.sin(clock * 6); rec.ringHolder.position.set(x, rec.y + 0.04, z); const s = rec.selected ? 1.15 : 1; rec.ring.scale.setScalar(s * (1 + 0.05 * Math.sin(clock * 6))); }
      }
      if (rec.sleep && Math.random() < dt * 1.2) fx.burst({ x: x + 0.2, y: rec.y + rec.height, z, n: 1, speed: 0.1, up: 0.5, life: 1.3, size: 0.3, col: 0x9ec8ff, col2: 0xffffff, drag: 0.3 });
    });
  }

  function burst(x, y, z, o) { o.x = x; o.y = y; o.z = z; fx.burst(o); }

  // ---------- animations de jeu ----------
  function setSpeed(s) { speed = s; document.body.classList.toggle("slow-mode", s > 1); }
  function lockPieces(ids, ms) { const end = Date.now() + ms; ids.forEach((id) => { locks.set(id, end); const r = pieces.get(id); if (r) { r.anchor.visible = false; r.locked = true; } }); }

  function ringWave(x, y, z, col, size, dur, thick) {
    const m = new T.Mesh(new T.RingGeometry(0.85, 1, 40), mkAdd(col, 0.9)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 7; scene.add(m);
    anims.add(dur * speed, (p) => { const s = 0.2 + p * size; m.scale.setScalar(s); m.material.opacity = (1 - p) * 0.9; }, () => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
  }
  function flashSphere(x, y, z, col, size, dur) {
    const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), mkAdd(col, 0.9)); m.position.set(x, y, z); m.renderOrder = 8; scene.add(m);
    anims.add(dur * speed, (p) => { m.scale.setScalar(0.15 + p * size); m.material.opacity = (1 - p) * 0.85; }, () => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
  }
  function float(r, c, text, size) {
    const p = cellPos(r, c); const s = Fx.label(text, size || 0.7, { depthTest: false }); s.position.set(p.x, 0.9, p.z); s.renderOrder = 30; scene.add(s);
    s.material = s.material.clone();
    anims.add(1.3 * speed, (k) => { s.position.y = 0.9 + k * 0.9; s.material.opacity = k < 0.7 ? 1 : (1 - k) / 0.3; s.scale.setScalar((size || 0.7) * (0.8 + Math.min(1, k * 4) * 0.25)); }, () => { scene.remove(s); s.material.dispose(); });
  }
  function puff(r, c, text, cls) { if (!board || !vt) return; float(r, c, text, cls === "puff--small" ? 0.55 : 0.8); const p = cellPos(r, c); burst(p.x, 0.5, p.z, { n: 8, col: 0xffe9a0, col2: 0xffffff, speed: 1.2, up: 0.8, size: 0.22, life: 0.6 }); }

  function ghost(owner, type, r, c, state, hidden) {
    const house = state.players[owner].house; const p = cellPos(r, c);
    const rec = { anchor: new T.Group(), flags: {} }; rec.grp = Figs.make(hidden ? null : type, house); rec.grp.scale.setScalar(0.98); rec.anchor.add(rec.grp); rec.anchor.position.set(p.x, p.y, p.z);
    rec.type = hidden ? null : type; rec.house = house; rec.owner = owner; rec.rtype = type; rec.body = rec.grp.userData.body;
    rec.height = (rec.body.geometry.boundingBox ? rec.body.geometry.boundingBox.max.y : 1);
    tmpGroup.add(rec.anchor); return rec;
  }
  function swapFace(rec, type) { rec.anchor.remove(rec.grp); rec.grp = Figs.make(type, rec.house); rec.grp.scale.setScalar(0.98); rec.anchor.add(rec.grp); rec.type = type; rec.body = rec.grp.userData.body; rec.height = rec.body.geometry.boundingBox ? rec.body.geometry.boundingBox.max.y : 1; }

  let focusState = null, focusCount = 0;
  function focusOn(x, z, mul) {
    if (!focusState) focusState = { theta: cam.g.theta, phi: cam.g.phi, dist: cam.g.dist, tx: cam.g.tx, tz: cam.g.tz, ty: cam.g.ty, user: cam.user };
    focusCount++;
    cam.g.tx = x * 0.7; cam.g.tz = z * 0.7; cam.g.dist = Math.max(cam.minD, (cam.fitOld || cam.fit) * mul); cam.g.phi = Math.min(focusState.phi, 0.95);
    let done = false;
    return () => {
      if (done) return; done = true; focusCount = Math.max(0, focusCount - 1);
      if (focusCount === 0 && focusState) { const f = focusState; focusState = null; Object.assign(cam.g, { theta: f.theta, phi: f.phi, dist: f.dist, tx: f.tx, tz: f.tz, ty: f.ty }); cam.user = f.user; }
    };
  }

  const DEATH = { tarte: "splat", dragon: "fire", phenix: "fire", golem: "crumble", troll: "crumble", fantome: "fade", reflet: "fade", chauvesouris: "fade", escargot: "melt", bouffon: "spin", oeuf: "crack" };
  function die(rec, kind, dir) {
    const a = rec.anchor; const p0 = a.position.clone(); const col = (HOUSES[rec.house % HOUSES.length]).color;
    const sm = (o) => { o.x = p0.x; o.z = p0.z; o.y = (o.y == null ? p0.y + 0.4 : o.y); fx.burst(o); };
    if (kind === "boom") {
      flashSphere(p0.x, p0.y + 0.5, p0.z, 0xffa13a, 2.6, 0.55); flashSphere(p0.x, p0.y + 0.5, p0.z, 0xfff1b0, 1.3, 0.35); ringWave(p0.x, p0.y + 0.05, p0.z, 0xffc15a, 3.2, 0.6);
      sm({ n: 60, col: 0xffb347, col2: 0x7a2a10, speed: 4.5, up: 2.5, size: 0.5, size2: 0.05, life: 0.9, grav: 4, spread: 1.6 }); sm({ n: 24, col: 0x444444, col2: 0x222222, speed: 2, up: 1.5, size: 0.7, size2: 0.2, life: 1.2, grav: -0.3 });
      anims.add(0.35 * speed, (k) => { a.scale.setScalar(Math.max(0.01, 1 - k)); a.position.y = p0.y + k * 0.8; a.rotation.y += 0.3; }, () => { a.visible = false; });
    } else if (kind === "splat") {
      sm({ n: 40, col: 0xff4a4a, col2: 0xffd34a, speed: 3, up: 1.4, size: 0.34, life: 0.9, grav: 5 }); ringWave(p0.x, p0.y + 0.05, p0.z, 0xffb347, 1.8, 0.5);
      anims.add(0.4 * speed, (k) => { a.scale.set(1 + k * 0.6, Math.max(0.02, 1 - k), 1 + k * 0.6); }, () => { a.visible = false; });
    } else if (kind === "fire") {
      anims.add(0.9 * speed, (k, dt) => { a.scale.setScalar(Math.max(0.01, 1 - k * 0.9)); a.position.y = p0.y - k * 0.05; fx.burst({ x: p0.x, y: p0.y + 0.2 + k * 0.4, z: p0.z, n: 3, col: 0xff8a2a, col2: 0xff2a1a, speed: 0.5, up: 1.6, size: 0.4, size2: 0.05, life: 0.7, spread: 0.5, jitter: 0.4, drag: 0.5 }); }, () => { a.visible = false; });
    } else if (kind === "crumble") {
      sm({ n: 36, col: 0xb9b4a8, col2: 0x6e6a63, speed: 2.2, up: 1.4, size: 0.34, size2: 0.12, life: 1.1, grav: 6, jitter: 0.5 }); ringWave(p0.x, p0.y + 0.05, p0.z, 0xd8d2c4, 1.6, 0.5);
      anims.add(0.55 * speed, (k) => { a.scale.set(1, Math.max(0.02, 1 - k * k), 1); a.position.y = p0.y - k * 0.1; a.rotation.z = Math.sin(k * 30) * 0.06 * (1 - k); }, () => { a.visible = false; });
    } else if (kind === "fade") {
      sm({ n: 26, col: 0xcfe9ff, col2: 0xffffff, speed: 1.4, up: 1.4, size: 0.3, life: 1.1, grav: -1 });
      anims.add(0.7 * speed, (k) => { a.scale.setScalar(Math.max(0.01, 1 - k)); a.position.y = p0.y + k * 0.9; a.rotation.y += 0.2; }, () => { a.visible = false; });
    } else if (kind === "melt") {
      sm({ n: 22, col: 0x9bd44a, col2: 0x4c8a2a, speed: 1.6, up: 0.8, size: 0.3, life: 0.9, grav: 3 });
      anims.add(0.7 * speed, (k) => { a.scale.set(1 + k * 0.9, Math.max(0.02, 1 - k), 1 + k * 0.9); }, () => { a.visible = false; });
    } else if (kind === "spin") {
      sm({ n: 36, col: 0xffd34a, col2: 0xff4aa0, speed: 3, up: 2.4, size: 0.28, life: 1.0, grav: 4 });
      anims.add(0.8 * speed, (k) => { a.rotation.y += 0.45; a.position.y = p0.y + Math.sin(k * Math.PI) * 1.0; a.scale.setScalar(Math.max(0.01, 1 - k * k)); }, () => { a.visible = false; });
    } else if (kind === "crack") {
      sm({ n: 40, col: 0x7fe3cf, col2: 0xffe9a0, speed: 3.2, up: 2.2, size: 0.34, life: 1.0, grav: 5 }); flashSphere(p0.x, p0.y + 0.5, p0.z, 0xfff3b0, 1.6, 0.5); ringWave(p0.x, p0.y + 0.05, p0.z, 0xfff3b0, 2.4, 0.6);
      anims.add(0.45 * speed, (k) => { a.rotation.z = Math.sin(k * 40) * 0.2 * (1 - k); a.scale.setScalar(Math.max(0.01, 1 - k * k)); }, () => { a.visible = false; });
    } else {
      sm({ n: 22, col: 0xffe2a0, col2: 0xff8a3a, speed: 2.6, up: 1.8, size: 0.3, life: 0.8, grav: 4 }); ringWave(p0.x, p0.y + 0.05, p0.z, 0xffd34a, 1.5, 0.45);
      const dx = dir ? dir.x : 0, dz = dir ? dir.z : 0;
      anims.add(0.6 * speed, (k) => { a.position.set(p0.x + dx * k * 0.9, p0.y + Math.sin(k * Math.PI) * 0.7, p0.z + dz * k * 0.9); a.rotation.x = k * 5; a.rotation.z = k * 3; a.scale.setScalar(Math.max(0.01, 1 - k * k)); }, () => { a.visible = false; });
    }
  }

  // Duel : les deux figurines se rejoignent, se dévoilent, s'affrontent, puis le perdant disparaît à sa façon.
  function playCombat(ev, state) {
    if (failed) return Classic.playCombat(ev, state);
    if (!vt || !board) return 0;
    const a = ev.attacker, d = ev.defender; const total = Math.round(3200 * speed);
    const S = (ms) => ms * speed;
    lockPieces([a.id, d.id], total);
    const pa = cellPos(a.from.r, a.from.c), pd = cellPos(d.at.r, d.at.c);
    const mineA = state.players[a.owner].team === state.players[state.you].team, mineD = state.players[d.owner].team === state.players[state.you].team;
    const ga = ghost(a.owner, a.type, a.from.r, a.from.c, state, true), gd = ghost(d.owner, d.type, d.at.r, d.at.c, state, true);
    const dir = new T.Vector3(pa.x - pd.x, 0, pa.z - pd.z); const len = Math.max(0.01, dir.length()); dir.multiplyScalar(1 / len);
    const meet = 0.62;
    const sA = new T.Vector3(pa.x, pa.y, pa.z), eA = new T.Vector3(pd.x + dir.x * meet, pd.y, pd.z + dir.z * meet);
    const sD = new T.Vector3(pd.x, pd.y, pd.z), eD = new T.Vector3(pd.x - dir.x * 0.18, pd.y, pd.z - dir.z * 0.18);
    ga.yaw = Math.atan2(-dir.x, -dir.z); gd.yaw = Math.atan2(dir.x, dir.z); ga.grp.rotation.y = ga.yaw; gd.grp.rotation.y = gd.yaw;
    const mid = { x: (pa.x + pd.x) / 2, z: (pa.z + pd.z) / 2 };
    const restore = focusOn(mid.x, mid.z, 0.7, S(3000));
    const big = ev.result === "exploded" || ev.result === "blast";
    const loseA = ["exploded", "defWins", "ratGuard", "tie", "blast"].includes(ev.result);
    const loseD = ["defused", "flag", "ratKing", "attWins", "tie", "blast"].includes(ev.result);
    const lung = (rec, from, to, dur, delay, arc) => anims.add(dur, (p) => { const e = Fx.ease.inOut(p); rec.anchor.position.set(from.x + (to.x - from.x) * e, from.y + Math.sin(Math.PI * p) * arc, from.z + (to.z - from.z) * e); }, null, delay);
    lung(ga, sA, eA, S(700) / 1000, S(60) / 1000, 0.35);
    lung(gd, sD, eD, S(500) / 1000, S(200) / 1000, 0.1);
    // attente nerveuse puis choc
    anims.add(S(260) / 1000, (p) => { ga.grp.rotation.x = -Math.sin(p * Math.PI) * 0.12; gd.grp.rotation.x = Math.sin(p * Math.PI) * 0.1; }, null, S(640) / 1000);
    const hit = () => {
      swapFace(ga, a.type); if (d.type) swapFace(gd, d.type);
      UI.Sound[big ? "boom" : "clash"]();
      const cx = (eA.x + eD.x) / 2, cz = (eA.z + eD.z) / 2, cy = pd.y + 0.55;
      flashSphere(cx, cy, cz, big ? 0xffb347 : 0xffffff, big ? 2.0 : 0.9, 0.35); ringWave(cx, pd.y + 0.06, cz, big ? 0xffb347 : 0xfff3b0, big ? 3.2 : 2.2, 0.55);
      burst(cx, cy, cz, { n: big ? 50 : 30, col: 0xfff3b0, col2: 0xffa13a, speed: big ? 4.5 : 3.2, up: 1.6, size: 0.4, size2: 0.04, life: 0.8, grav: 3, spread: 1.4 });
      shake = big ? 0.5 : 0.28;
      const popK = (rec) => anims.add(0.3 * speed, (p) => { rec.grp.scale.setScalar(0.98 * (1 + Math.sin(p * Math.PI) * 0.35)); });
      popK(ga); popK(gd);
      (ev.splash || []).forEach((x) => { const p = cellPos(x.at.r, x.at.c); flashSphere(p.x, 0.5, p.z, 0xffa13a, 1.4, 0.45); burst(p.x, 0.4, p.z, { n: 24, col: 0xffb347, col2: 0x7a2a10, speed: 2.6, up: 1.6, size: 0.4, life: 0.8, grav: 3 }); });
    };
    setTimeout(hit, S(900));
    // à chaque coup, les deux pièces se bousculent un peu
    anims.add(S(900) / 1000, (p) => { const j = Math.sin(p * 60) * 0.025 * (1 - p); ga.anchor.position.x = eA.x + dir.x * j; gd.anchor.position.x = eD.x - dir.x * j; }, null, S(980) / 1000);
    setTimeout(() => {
      const away = (rec, sgn) => ({ x: dir.x * sgn, z: dir.z * sgn });
      if (loseA) die(ga, big ? "boom" : DEATH[a.type] || "crunch", away(ga, 1));
      if (loseD) die(gd, big ? "boom" : DEATH[d.type] || "crunch", away(gd, -1));
      const win = (rec) => anims.add(0.5 * speed, (p) => { rec.anchor.position.y = (pd.y) + Math.sin(p * Math.PI) * 0.35; });
      if (!loseA) { win(ga); burst(ga.anchor.position.x, 0.9, ga.anchor.position.z, { n: 18, col: 0xffe9a0, col2: 0xffffff, speed: 1.6, up: 1.4, size: 0.26, life: 0.9, grav: -0.5 }); }
      if (!loseD) { win(gd); burst(gd.anchor.position.x, 0.9, gd.anchor.position.z, { n: 18, col: 0xffe9a0, col2: 0xffffff, speed: 1.6, up: 1.4, size: 0.26, life: 0.9, grav: -0.5 }); }
      if (ev.result === "defused") float(d.at.r, d.at.c, "🔧", 0.6);
      if (ev.jester) { float(d.at.r, d.at.c, "🤡", 0.6); burst(pd.x, 0.8, pd.z, { n: 30, col: 0xff4aa0, col2: 0x4ad0ff, speed: 3, up: 2, size: 0.26, life: 1, grav: 4 }); }
      (ev.rebirth || []).forEach((x) => { float(x.to.r, x.to.c, "🐦‍🔥", 0.6); const p = cellPos(x.to.r, x.to.c); flashSphere(p.x, 0.5, p.z, 0xff8a2a, 1.8, 0.6); burst(p.x, 0.4, p.z, { n: 30, col: 0xffd34a, col2: 0xff3a1a, speed: 2.4, up: 3, size: 0.4, life: 1.1, grav: -1 }); });
    }, S(2000));
    setTimeout(() => { restore(); ringWave(pd.x, pd.y + 0.06, pd.z, 0xffffff, 1.5, 0.6); }, S(3050));
    setTimeout(() => { tmpGroup.remove(ga.anchor); tmpGroup.remove(gd.anchor); }, S(3150));
    setTimeout(() => { if (current) syncPieces(current.view); }, total + 30);
    return total;
  }

  function playPower(ev, state) {
    if (failed) return Classic.playPower(ev, state);
    if (!vt || !board) return;
    const fxAt = (r, c, col, col2, icon) => { const p = cellPos(r, c); ringWave(p.x, p.y + 0.06, p.z, col, 2.2, 0.7); burst(p.x, 0.5, p.z, { n: 26, col, col2, speed: 1.8, up: 2, size: 0.3, life: 1, grav: -0.5 }); if (icon) float(r, c, icon, 0.6); };
    if (ev.power === "theatre" && ev.swap) ev.swap.forEach((x) => fxAt(x.r, x.c, 0xc29bff, 0xffffff, "🎭"));
    if (ev.power === "sieste" && ev.target) fxAt(ev.target.r, ev.target.c, 0x7fb4ff, 0xffffff, "😴");
    if (ev.power === "longuevue" && ev.target) { fxAt(ev.target.r, ev.target.c, 0xffd34a, 0xffffff, "🔭"); const p = cellPos(ev.target.r, ev.target.c); const beam = new T.Mesh(new T.CylinderGeometry(0.2, 0.4, 6, 14, 1, true), mkAdd(0xffe9a0, 0.4)); beam.position.set(p.x, 3, p.z); scene.add(beam); anims.add(0.9 * speed, (k) => { beam.material.opacity = (1 - k) * 0.5; }, () => { scene.remove(beam); beam.geometry.dispose(); }); }
    if (ev.power === "ruee") { shake = 0.12; }
    UI.Sound.power();
  }

  const CHAOS_COL = { boue: [0x8a5a2a, 0x4a2f14], melange: [0xc29bff, 0xffffff], tarte: [0xe3b05c, 0xcf3b3b], fete: [0xff4aa0, 0x4ad0ff], pont: [0x9ad7ff, 0xffffff], sieste: [0x7fb4ff, 0xffffff], escargots: [0xa6c64a, 0xffe56a], oubli: [0xffd34a, 0xffffff], brouillard: [0xe9e1f6, 0xffffff] };
  function playChaos(ev) {
    if (failed) return Classic.playChaos(ev);
    shake = 0.4; const cols = CHAOS_COL[ev.chaos] || [0xffffff, 0xffd34a];
    const ico = (GoliathPieces.CHAOS_EVENTS[ev.chaos] || {}).icon || "🌀";
    (ev.cells || []).forEach((x) => { const p = cellPos(x.r, x.c); ringWave(p.x, p.y + 0.06, p.z, cols[0], 2.4, 0.8); burst(p.x, 0.4, p.z, { n: 30, col: cols[0], col2: cols[1], speed: 2, up: 2.4, size: 0.34, life: 1.1, grav: ev.chaos === "fete" ? 3 : 0.5 }); float(x.r, x.c, ico, 0.7); });
    if (!(ev.cells || []).length) { burst(0, 1, 0, { n: 60, col: cols[0], col2: cols[1], speed: 4, up: 3, size: 0.4, life: 1.3, grav: 1 }); }
    UI.Sound.chaos();
  }
  function playTeleport(ev) {
    if (failed) return Classic.playTeleport(ev);
    if (!vt || !ev.via || !board) return;
    warpKeys[K(ev.to.r, ev.to.c)] = Date.now() + 1500;
    [ev.via, ev.to].forEach((x, i) => { setTimeout(() => { const p = cellPos(x.r, x.c); ringWave(p.x, 0.12, p.z, 0xb89cff, 1.8, 0.6); burst(p.x, 0.3, p.z, { n: 24, col: 0xb89cff, col2: 0xffffff, speed: 1.2, up: 2.6, size: 0.3, life: 0.9, grav: -1 }); }, i * 260 * speed); });
  }

  // ---------- interface publique ----------
  function init(opts) {
    onCellClick = opts.onCell; onPieceHover = opts.onHover;
    zone = $("#board-zone"); wrapEl = $("#board-wrap");
    try {
      if (!ready) build();
      document.body.classList.add("is3d"); if (wrapEl) wrapEl.classList.add("hidden");
    } catch (e) {
      console.warn("3D indisponible, retour au plateau classique", e); failed = true; document.body.classList.remove("is3d"); if (wrapEl) wrapEl.classList.remove("hidden");
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      Classic.init(opts); return;
    }
  }
  function fallbackAll(fn, ...a) { return Classic[fn](...a); }

  // les figurines modélisées se chargent après coup, les pièces déjà posées prennent alors leur nouveau modèle
  window.addEventListener("goliath-figs-ready", () => {
    if (!Figs.hasAI) return;
    pieces.forEach((r) => { if (r.type && r.grp && !r.grp.userData.ai && Figs.hasAI(r.type)) applyModel(r, r.type, r.house, r.grow); });
  });

  window.BoardClassic = Classic;
  window.Board = {
    init, render, playCombat, playPower, playChaos, playTeleport, lockPieces, setSpeed, puff,
    pixelOfPiece: () => null, relayout: () => { resize(); },
    is3d: true,
    setQuality,
  };
  window.Board3D = { scene: () => scene, camera: () => camera, cam, debug: () => ({ pieces, board }) };
})();
