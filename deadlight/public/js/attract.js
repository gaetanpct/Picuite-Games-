// ============================================================
// DEADLIGHT — Décor vivant de l'accueil et du salon. Une vraie arène, des motos qui roulent en boucle avec leurs traînées,
// une caméra de cinéma qui change de plan, et de temps en temps une explosion. Rien n'est joué pour de vrai, aucune connexion n'est utilisée.
// Il se coupe tout seul dès que la partie commence, et ne démarre pas en mode compatibilité.
// ============================================================
(function () {
  const T = THREE; const S = DLSim, Ar = DLArenas, SC = DLScene, GL = DLGL, B = DLBike, FXM = DLFX;
  const COLS = ["#18e6ff", "#ff2ea8", "#4dff6a", "#ff8a1f", "#a35bff", "#ffe53d"];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  let A = null;

  // une boucle lisse, à vitesse constante, qui évite les blocs de l'arène
  function makeLoop(ar, rnd, avoid) {
    for (let tries = 0; tries < 80; tries++) {
      const a = 22 + rnd() * (ar.hx - 36), b = 18 + rnd() * (ar.hz - 32), cx = (rnd() - 0.5) * 14, cz = (rnd() - 0.5) * 14, n = 3 + rnd() * 2.2, dir = rnd() < 0.5 ? 1 : -1, rot = (rnd() - 0.5) * 0.5;
      const N = 360, pts = []; let len = 0;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * Math.PI * 2 * dir; const c = Math.cos(t), s = Math.sin(t); const ex = 2 / n; let x = a * Math.sign(c) * Math.pow(Math.abs(c), ex), z = b * Math.sign(s) * Math.pow(Math.abs(s), ex);
        const xr = x * Math.cos(rot) - z * Math.sin(rot) + cx, zr = x * Math.sin(rot) + z * Math.cos(rot) + cz; pts.push([xr, zr]); if (i) len += Math.hypot(xr - pts[i - 1][0], zr - pts[i - 1][1]);
      }
      let ok = true;
      for (let i = 0; i < pts.length && ok; i += 4) {
        const [x, z] = pts[i]; if (Math.abs(x) > ar.hx - 10 || Math.abs(z) > ar.hz - 10) { ok = false; break; }
        for (const sf of ar.surfaces) { if (sf.t === "box" && sf.bot > 0.5) continue; if (Math.abs(x - sf.x) < sf.w / 2 + 4 && Math.abs(z - sf.z) < sf.d / 2 + 4) { ok = false; break; } }
      }
      if (!ok) continue; if (avoid.some((o) => Math.abs(o.a - a) < 12 && Math.abs(o.b - b) < 10)) continue;
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { a, b, pts, cum, len: cum[cum.length - 1] };
    }
    return null;
  }
  function at(loop, s) {
    s = ((s % loop.len) + loop.len) % loop.len; const c = loop.cum; let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    const k = (s - c[lo]) / Math.max(1e-6, c[hi] - c[lo]); const p = loop.pts[lo], q = loop.pts[hi]; return { x: p[0] + (q[0] - p[0]) * k, z: p[1] + (q[1] - p[1]) * k, h: Math.atan2(q[1] - p[1], q[0] - p[0]) };
  }

  function start(opt) {
    opt = opt || {}; if (A) stop();
    const canvas = opt.canvas; if (!canvas) return false; const quality = opt.quality || "high";
    let renderer;
    try { renderer = window.PicuiteGL ? PicuiteGL.create(T, canvas, quality === "low" ? "low" : "high") : new T.WebGLRenderer({ canvas, antialias: false, alpha: false }); } catch (e) { return false; }
    if (!renderer) return false; renderer.setClearColor(0x03050f, 1); renderer.outputEncoding = T.LinearEncoding;
    const scene = new T.Scene(); scene.fog = new T.FogExp2(0x07112b, 0.0034);
    const amb = new T.AmbientLight(0x8fa0d8, 0.95), key = new T.DirectionalLight(0xdde8ff, 0.8), rim = new T.DirectionalLight(0xff55cc, 0.55); key.position.set(0.3, 1, 0.5); rim.position.set(-0.6, 0.4, -0.8); scene.add(amb, key, rim);
    const cam = new T.PerspectiveCamera(58, 1, 0.4, 2600); cam.layers.enable(1);
    const post = new GL.Post(renderer, quality); if (quality === "low") post.ok = false;
    const refl = new GL.Refl(renderer, quality); if (quality === "low" || !post.ok) refl.ok = false;
    A = { canvas, renderer, scene, cam, post, refl, rim, quality, t: 0, shot: 0, shotT: 0, arenaIdx: 0, ids: opt.arenas && opt.arenas.length ? opt.arenas : Ar.IDS.slice(), cur: new T.Vector3(0, 12, 60), look: new T.Vector3(), bikes: [], manual: !!opt.manual, raf: 0, last: performance.now(), seed: opt.seed || (Date.now() % 9973), pr: opt.pixelRatio || 1, frozenCam: null };
    A.arenaIdx = opt.arenaId ? Math.max(0, A.ids.indexOf(opt.arenaId)) : Math.floor(rng(A.seed)() * A.ids.length);
    buildArena(); resize(); window.addEventListener("resize", resize);
    if (!A.manual) loop();
    return true;
  }
  function buildArena() {
    const a = A; clearArena(); const ar = Ar.byId(a.ids[a.arenaIdx]); a.ar = ar; const pal = ar.pal;
    a.arenaObj = SC.build(ar, a.quality); a.scene.add(a.arenaObj.group); a.scene.fog.color.setHex(pal.fog); a.renderer.setClearColor(pal.sky1, 1); a.rim.color.setHex(pal.accent);
    if (a.quality !== "low") B.makeEnv(a.renderer, a.scene, 0, 6, 0); else B.env.map = null;
    a.fx = new FXM.FX(a.scene); const rnd = rng(a.seed + a.arenaIdx * 31); a.rnd = rnd; a.loops = []; a.bikes = [];
    const n = a.quality === "high" ? 6 : 5;
    for (let i = 0; i < n; i++) {
      const lp = makeLoop(ar, rnd, a.loops); if (!lp) continue; a.loops.push(lp);
      const hex = COLS[i % COLS.length]; const spd = 34 + rnd() * 14; const bike = new B.Bike(a.scene, hex), trail = new B.Trail(a.scene, hex);
      a.bikes.push({ loop: lp, s: rnd() * lp.len, spd, hex, bike, trail, pts: [], lastP: -9, alive: true, respawn: 0, prevH: null, w: 0, x: 0, z: 0, h: 0 });
    }
    a.nextBoom = 6 + rnd() * 6; a.shot = 0; a.shotT = 0; a.focus = 0;
    const sunny = ar.id === "desert"; a.post.par.bloom = a.post.ok ? (a.quality === "high" ? 0.8 : 0.7) * (sunny ? 0.72 : 1) : 0; a.post.par.thr = sunny ? 0.86 : 0.66; a.post.par.vig = 0.4; a.post.par.ab = 0.004;
    GL.U.uFogC.value.setHex(pal.fog);
  }
  function clearArena() {
    const a = A; if (!a) return;
    if (a.arenaObj) { a.scene.remove(a.arenaObj.group); SC.dispose(a.arenaObj); a.arenaObj = null; }
    (a.bikes || []).forEach((b) => { b.bike.dispose(a.scene); b.trail.dispose(a.scene); }); a.bikes = []; if (a.fx) { a.fx.dispose(); a.fx = null; }
  }
  function resize() {
    if (!A) return; const w = A.canvas.clientWidth || window.innerWidth, h = A.canvas.clientHeight || window.innerHeight; const pr = Math.min(window.devicePixelRatio || 1, A.pr);
    A.renderer.setPixelRatio(pr); A.renderer.setSize(w, h, false); A.cam.aspect = w / h; A.cam.updateProjectionMatrix(); A.post.resize(w, h, A.renderer.getPixelRatio()); A.refl.resize(w, h, A.renderer.getPixelRatio());
    A.pxScale = h * A.renderer.getPixelRatio() * 0.5 / Math.tan(A.cam.fov * Math.PI / 360);
  }
  // plans de caméra, derrière une moto, de côté, puis un grand tour de l'arène
  function shotPose(a, k, tt) {
    const b = a.bikes[a.focus % Math.max(1, a.bikes.length)]; const ar = a.ar; const pos = new T.Vector3(), look = new T.Vector3();
    if (!b) { pos.set(0, 40, ar.hz * 1.2); look.set(0, 4, 0); return { pos, look, fov: 58 }; }
    const fx = Math.cos(b.h), fz = Math.sin(b.h);
    if (k === 0) { pos.set(b.x - fx * 13, 5.2, b.z - fz * 13); look.set(b.x + fx * 10, 1.6, b.z + fz * 10); return { pos, look, fov: 60 }; }
    if (k === 1) { pos.set(b.x - fz * 20 - fx * 4, 3.4, b.z + fx * 20 - fz * 4); look.set(b.x + fx * 6, 1.2, b.z + fz * 6); return { pos, look, fov: 48 }; }
    if (k === 2) { const R = Math.max(ar.hx, ar.hz) * 0.78, an = tt * 0.12; pos.set(Math.cos(an) * R, 34, Math.sin(an) * R * 0.85); look.set(0, 3, 0); return { pos, look, fov: 56 }; }
    pos.set(b.x + fx * 22 + fz * 8, 2.6, b.z + fz * 22 - fx * 8); look.set(b.x, 1.4, b.z); return { pos, look, fov: 52 };
  }
  function step(dt) {
    const a = A; if (!a) return; dt = Math.min(dt, 0.05); a.t += dt; a.shotT += dt; GL.U.uTime.value = a.t % 3600; const tick = a.t * 60; const life = 300;
    a.bikes.forEach((b) => {
      if (!b.alive) { b.respawn -= dt; if (b.respawn <= 0) { b.alive = true; b.pts = []; b.lastP = -9; } else { b.trail.update(b.pts, null, tick, life); return; } }
      b.s += b.spd * dt; const p = at(b.loop, b.s); const ph = b.prevH === null ? p.h : b.prevH; let dh = p.h - ph; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; b.w += (clamp(dh / Math.max(dt, 1e-3), -3, 3) - b.w) * Math.min(1, dt * 8); b.prevH = p.h;
      b.x = p.x; b.z = p.z; b.h = p.h;
      if (b.s - b.lastP > 2.2 || b.lastP < 0) { b.lastP = b.s; b.pts.push({ x: p.x, y: 0, z: p.z, tk: tick }); while (b.pts.length && tick - b.pts[0].tk > life) b.pts.shift(); }
      b.bike.set({ x: p.x, y: 0, z: p.z, h: p.h, w: b.w, air: false, vy: 0, vyg: 0, sp: b.spd, bst: 0 }, dt, true); b.trail.update(b.pts, { x: p.x, y: 0, z: p.z }, tick, life);
    });
    // une explosion de temps en temps
    a.nextBoom -= dt; if (a.nextBoom <= 0 && a.bikes.length > 2) { a.nextBoom = 9 + a.rnd() * 8; const v = a.bikes[Math.floor(a.rnd() * a.bikes.length)]; if (v.alive) { v.alive = false; v.respawn = 5; v.bike.set({ x: v.x, y: 0, z: v.z, h: v.h, w: 0, air: false, vy: 0, vyg: 0, sp: 0, bst: 0 }, 0.016, false); a.fx.explode(v.x, 0, v.z, v.hex, false); } }
    a.fx.update(dt, (a.pxScale || 600) * 0.9);
    // caméra
    if (a.shotT > 7.5 && !a.frozenCam) { a.shotT = 0; a.shot = (a.shot + 1) % 4; if (a.shot === 0 || a.shot === 3) a.focus = (a.focus + 1) % Math.max(1, a.bikes.length); a.shotCount = (a.shotCount || 0) + 1; if (a.shotCount % 6 === 0 && a.ids.length > 1) { a.arenaIdx = (a.arenaIdx + 1) % a.ids.length; buildArena(); } }
    const pose = a.frozenCam || shotPose(a, a.shot, a.t); const k = a.frozenCam ? 1 : Math.min(1, dt * 2.6);
    a.cur.lerp(pose.pos, k); a.look.lerp(pose.look, a.frozenCam ? 1 : Math.min(1, dt * 3.4)); a.cam.position.copy(a.cur); a.cam.lookAt(a.look);
    if (Math.abs(a.cam.fov - pose.fov) > 0.05) { a.cam.fov += (pose.fov - a.cam.fov) * Math.min(1, dt * 3); a.cam.updateProjectionMatrix(); }
    GL.U.uFocus.value.copy(a.look);
  }
  function draw() {
    const a = A; if (!a) return; const rf = a.refl; if (!a.post.ok) rf.off = true;
    const ar = a.renderer.__auto; if (ar && ar.scale < 0.64 && !rf.off) { rf.low = (rf.low || 0) + 1; if (rf.low > 200) rf.off = true; } else rf.low = 0;
    rf.run(a.scene, a.cam, a.arenaObj ? a.arenaObj.floor : null); a.post.render(a.scene, a.cam, a.t % 100);
  }
  function loop() {
    if (!A) return; A.raf = requestAnimationFrame(loop); const now = performance.now(); const dt = (now - A.last) / 1000; A.last = now;
    if (document.hidden) return;
    const run = () => { step(dt); draw(); }; if (window.PicuiteGL && PicuiteGL.frame) PicuiteGL.frame(run); else run();
  }
  function stop() {
    if (!A) return; const a = A; A = null; cancelAnimationFrame(a.raf); window.removeEventListener("resize", resize);
    try { A = a; clearArena(); A = null; a.post.dispose(); a.refl.dispose(); a.renderer.dispose(); const ext = a.renderer.getContext().getExtension("WEBGL_lose_context"); if (ext) ext.loseContext(); } catch (e) { /* tant pis */ }
  }
  // pour les tests, avancer à la main, figer une caméra et lire l'état
  window.DLAttract = { start, stop, step: (dt) => { step(dt); }, draw, resize, get on() { return !!A; }, get state() { return A; }, freezeCam(p, l, fov) { if (!A) return; A.frozenCam = p ? { pos: new T.Vector3(p[0], p[1], p[2]), look: new T.Vector3(l[0], l[1], l[2]), fov: fov || 58 } : null; }, setArena(id) { if (!A) return; const i = A.ids.indexOf(id); if (i >= 0) { A.arenaIdx = i; buildArena(); } } };
})();
