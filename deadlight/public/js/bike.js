// ============================================================
// DEADLIGHT — Motos, pilotes, traînées lumineuses et effets
// ============================================================
(function () {
  const T = THREE; const P = DLSim.P;
  const MAXPTS = 760;

  function neonMat(c, op) { return new T.MeshBasicMaterial({ color: c, transparent: op !== undefined, opacity: op === undefined ? 1 : op }); }
  function glowTex() {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64; const x = cv.getContext("2d"); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(cv);
  }
  const GLOW = { tex: null };

  // ---------- la moto et son pilote ----------
  function Bike(scene, hex) {
    this.color = new T.Color(hex); this.g = new T.Group(); this.lean = 0; this.pitch = 0; this.spin = 0;
    const body = new T.Group();
    const dark = new T.MeshLambertMaterial({ color: 0x10131f, emissive: 0x05060c });
    const acc = neonMat(this.color);
    const frame = new T.Mesh(new T.BoxGeometry(1.5, 0.28, 0.46), dark); frame.position.set(-0.05, 0.62, 0); body.add(frame);
    const tank = new T.Mesh(new T.BoxGeometry(0.8, 0.36, 0.5), new T.MeshLambertMaterial({ color: this.color, emissive: this.color.clone().multiplyScalar(0.55) })); tank.position.set(0.12, 0.86, 0); body.add(tank);
    const nose = new T.Mesh(new T.BoxGeometry(0.55, 0.22, 0.36), dark); nose.position.set(0.82, 0.78, 0); nose.rotation.z = -0.35; body.add(nose);
    const tail = new T.Mesh(new T.BoxGeometry(0.62, 0.2, 0.4), dark); tail.position.set(-0.85, 0.82, 0); tail.rotation.z = 0.25; body.add(tail);
    const stripe = new T.Mesh(new T.BoxGeometry(1.7, 0.05, 0.08), acc); stripe.position.set(-0.02, 0.5, 0.25); body.add(stripe); const stripe2 = stripe.clone(); stripe2.position.z = -0.25; body.add(stripe2);
    this.wheels = [];
    [[0.98, 0.42], [-0.92, 0.42]].forEach(([x, y]) => {
      const w = new T.Group(); const tire = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.26, 18), new T.MeshLambertMaterial({ color: 0x07080d })); tire.rotation.x = Math.PI / 2; w.add(tire);
      const ring = new T.Mesh(new T.TorusGeometry(0.4, 0.045, 6, 24), acc); w.add(ring); const ring2 = ring.clone(); ring2.position.z = 0.0; w.add(ring2);
      const spoke = new T.Mesh(new T.BoxGeometry(0.76, 0.05, 0.05), acc); w.add(spoke);
      w.position.set(x, y, 0); body.add(w); this.wheels.push(w);
    });
    const fork = new T.Mesh(new T.BoxGeometry(0.08, 0.7, 0.08), dark); fork.position.set(0.9, 0.7, 0); fork.rotation.z = -0.3; body.add(fork);
    // pilote penché en avant
    const rider = new T.Group();
    const torso = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 0.74, 8), new T.MeshLambertMaterial({ color: 0x1a1d2c, emissive: this.color.clone().multiplyScalar(0.18) })); torso.position.set(0, 0.0, 0); torso.rotation.z = -0.9; rider.add(torso);
    const helmet = new T.Mesh(new T.SphereGeometry(0.24, 12, 10), new T.MeshLambertMaterial({ color: 0x0c0e18, emissive: this.color.clone().multiplyScalar(0.3) })); helmet.position.set(0.38, 0.3, 0); rider.add(helmet);
    const visor = new T.Mesh(new T.BoxGeometry(0.12, 0.1, 0.34), acc); visor.position.set(0.55, 0.32, 0); rider.add(visor);
    const arm = new T.Mesh(new T.BoxGeometry(0.62, 0.1, 0.1), dark); arm.position.set(0.42, 0.05, 0.22); arm.rotation.z = -0.35; rider.add(arm); const arm2 = arm.clone(); arm2.position.z = -0.22; rider.add(arm2);
    rider.position.set(-0.15, 1.12, 0); body.add(rider);
    // feu avant et lueur
    if (!GLOW.tex) GLOW.tex = glowTex();
    const light = new T.Sprite(new T.SpriteMaterial({ map: GLOW.tex, color: this.color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.9 })); light.scale.set(3.6, 3.6, 1); light.position.set(0.2, 0.7, 0); body.add(light);
    this.glow = light; this.body = body; body.scale.setScalar(1.55); this.g.add(body);
    // l'avant de la moto pointe vers +x local, le cap est appliqué par rotation y
    scene.add(this.g);
  }
  Bike.prototype.set = function (s, dt, show) {
    this.g.visible = show !== false;
    this.g.position.set(s.x, s.y, s.z);
    this.g.rotation.y = -s.h;
    const tl = clampv(-s.w * 0.16, -0.62, 0.62) * (s.air ? 0.4 : 1);
    this.lean += (tl - this.lean) * Math.min(1, dt * 10);
    const tp = s.air ? clampv(-s.vy * 0.025, -0.45, 0.45) : clampv(-(s.vyg || 0) * 0.02, -0.3, 0.3);
    this.pitch += (tp - this.pitch) * Math.min(1, dt * 8);
    this.body.rotation.x = this.lean; this.body.rotation.z = this.pitch;
    this.spin += s.sp * dt / 0.42; this.wheels.forEach((w) => { w.rotation.z = -this.spin; });
    this.glow.scale.setScalar(s.bst > 0 ? 6 : 3.6);
  };
  Bike.prototype.dispose = function (scene) { scene.remove(this.g); this.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map && o.material.map !== GLOW.tex) o.material.map.dispose(); o.material.dispose(); } }); };
  const clampv = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ---------- la traînée, un ruban vertical dont la hauteur suit les sauts ----------
  function Trail(scene, hex) {
    this.color = new T.Color(hex); const hot = this.color.clone().lerp(new T.Color(0xffffff), 0.55);
    const mk = (additive) => {
      const geo = new T.BufferGeometry(); const pos = new Float32Array(MAXPTS * 2 * 3); const colr = new Float32Array(MAXPTS * 2 * 3);
      geo.setAttribute("position", new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute("color", new T.BufferAttribute(colr, 3).setUsage(T.DynamicDrawUsage));
      const idx = []; for (let i = 0; i < MAXPTS - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      geo.setIndex(idx); geo.setDrawRange(0, 0);
      const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: additive ? 0.32 : 0.86, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending });
      const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return m;
    };
    this.core = mk(false); this.halo = mk(true); this.hot = hot; this.n = 0;
  }
  // pts, liste de {x,z,y,tk}. head, position de la moto. age, pas courant de référence. life, durée en pas.
  Trail.prototype.update = function (pts, head, now, life) {
    const fade = 90; let n = 0; const c = this.color, h = this.hot;
    const wr = (m, grow, k) => {
      const pa = m.geometry.attributes.position.array, ca = m.geometry.attributes.color.array; let q = 0;
      const push = (x, y, z, f) => {
        const th = P.TH * f * grow; pa[q * 6] = x; pa[q * 6 + 1] = y + 0.04; pa[q * 6 + 2] = z; pa[q * 6 + 3] = x; pa[q * 6 + 4] = y + 0.04 + th; pa[q * 6 + 5] = z;
        ca[q * 6] = c.r * k; ca[q * 6 + 1] = c.g * k; ca[q * 6 + 2] = c.b * k; ca[q * 6 + 3] = h.r * k; ca[q * 6 + 4] = h.g * k; ca[q * 6 + 5] = h.b * k; q++;
      };
      for (let i = 0; i < pts.length && q < MAXPTS - 2; i++) { const p = pts[i]; const left = life - (now - p.tk); if (left <= 0) continue; push(p.x, p.y, p.z, Math.min(1, left / fade)); }
      if (head && pts.length) push(head.x, head.y, head.z, 1);
      m.geometry.attributes.position.needsUpdate = true; m.geometry.attributes.color.needsUpdate = true; m.geometry.setDrawRange(0, Math.max(0, q - 1) * 6); n = q;
    };
    wr(this.core, 1, 1); wr(this.halo, 1.35, 0.9); this.n = n;
  };
  Trail.prototype.dispose = function (scene) { [this.core, this.halo].forEach((m) => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); };

  // ---------- particules, explosions et étincelles ----------
  function FX(scene) {
    this.scene = scene; this.n = 480; const g = new T.BufferGeometry();
    this.pos = new Float32Array(this.n * 3); this.col = new Float32Array(this.n * 3); this.vel = new Float32Array(this.n * 3); this.life = new Float32Array(this.n); this.max = new Float32Array(this.n);
    g.setAttribute("position", new T.BufferAttribute(this.pos, 3)); g.setAttribute("color", new T.BufferAttribute(this.col, 3));
    this.pts = new T.Points(g, new T.PointsMaterial({ size: 0.9, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.pts.frustumCulled = false; scene.add(this.pts); this.head = 0;
    for (let i = 0; i < this.n; i++) this.pos[i * 3 + 1] = -999;
    this.rings = [];
  }
  FX.prototype.burst = function (x, y, z, hex, count, speed) {
    const c = new T.Color(hex);
    for (let k = 0; k < count; k++) {
      const i = this.head; this.head = (this.head + 1) % this.n;
      const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2, s = speed * (0.35 + Math.random() * 0.85);
      this.pos[i * 3] = x; this.pos[i * 3 + 1] = y + 0.6; this.pos[i * 3 + 2] = z;
      this.vel[i * 3] = Math.cos(a) * Math.cos(e) * s; this.vel[i * 3 + 1] = Math.sin(e) * s * 0.9 + 3; this.vel[i * 3 + 2] = Math.sin(a) * Math.cos(e) * s;
      const w = Math.random() < 0.3 ? 1 : 0; this.col[i * 3] = c.r + (1 - c.r) * w; this.col[i * 3 + 1] = c.g + (1 - c.g) * w; this.col[i * 3 + 2] = c.b + (1 - c.b) * w;
      this.life[i] = this.max[i] = 0.6 + Math.random() * 0.9;
    }
    // un anneau qui s'étend
    const ring = new T.Mesh(new T.RingGeometry(0.6, 1, 32), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, Math.max(0.1, y + 0.2), z); this.scene.add(ring); this.rings.push({ m: ring, t: 0 });
  };
  FX.prototype.sparks = function (x, y, z, hex) { this.burst(x, y, z, hex, 6, 7); const r = this.rings.pop(); if (r) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); } };
  FX.prototype.update = function (dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.pos[i * 3 + 1] = -999; continue; }
      this.life[i] -= dt; this.vel[i * 3 + 1] -= 16 * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.pos[i * 3 + 1] < 0.05) { this.pos[i * 3 + 1] = 0.05; this.vel[i * 3 + 1] *= -0.35; }
      const k = Math.max(0, this.life[i] / this.max[i]); this.col[i * 3] *= 0.985; this.col[i * 3 + 1] *= 0.985; this.col[i * 3 + 2] *= 0.985; void k;
    }
    this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true;
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.t += dt; const k = r.t / 0.7; r.m.scale.setScalar(1 + k * 16); r.m.material.opacity = Math.max(0, 0.9 * (1 - k)); if (k >= 1) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.rings.splice(i, 1); } }
  };
  FX.prototype.dispose = function () { this.scene.remove(this.pts); this.pts.geometry.dispose(); this.pts.material.dispose(); this.rings.forEach((r) => { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); }); this.rings = []; };

  window.DLBike = { Bike, Trail, FX };
})();
