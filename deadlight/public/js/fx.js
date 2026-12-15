// ============================================================
// DEADLIGHT — Effets. Particules lumineuses, explosions avec flash, onde de choc, débris, étincelles et poussière.
// ============================================================
(function () {
  const T = THREE;
  const PVS = `attribute vec3 aCol; attribute float aSize; attribute float aA; uniform float uScale; varying vec3 vC; varying float vA;
    void main(){ vC = aCol; vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uScale / max(0.5, -mv.z), 1.0, 96.0); }`;
  const PFS = `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a * 1.6; gl_FragColor = vec4(vC * a * vA, 1.0); }`;

  function FX(scene) {
    this.scene = scene; this.n = 1400; this.head = 0; this.time = 0; const n = this.n;
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3); this.size = new Float32Array(n); this.alpha = new Float32Array(n); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.drag = new Float32Array(n); this.grav = new Float32Array(n);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("aCol", new T.BufferAttribute(this.col, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("aSize", new T.BufferAttribute(this.size, 1).setUsage(T.DynamicDrawUsage)); g.setAttribute("aA", new T.BufferAttribute(this.alpha, 1).setUsage(T.DynamicDrawUsage));
    this.mat = new T.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    this.pts = new T.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 6; scene.add(this.pts);
    for (let i = 0; i < n; i++) this.pos[i * 3 + 1] = -999;
    // anneaux, piliers de lumière et éclairs
    this.shapes = []; this.debris = []; this.dhead = 0;
    this.ringGeo = new T.RingGeometry(0.82, 1, 48); this.pillarGeo = new T.CylinderGeometry(1, 1, 1, 24, 1, true); this.flashTex = DLBike.radialTex(0.2); this.boxGeo = new T.BoxGeometry(1, 1, 1); this.wheelGeo = new T.TorusGeometry(0.42, 0.13, 8, 18); this.helmGeo = new T.SphereGeometry(0.3, 10, 8); this.floorGeo = new T.PlaneGeometry(1, 1); this.timers = [];
    for (let i = 0; i < 72; i++) { const m = new T.Mesh(this.boxGeo, new T.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; scene.add(m); this.debris.push({ m, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, life: 0, max: 1, s: 1 }); }
  }
  FX.prototype.p = function (x, y, z, vx, vy, vz, c, size, life, drag, grav) {
    const i = this.head; this.head = (this.head + 1) % this.n; const o = i * 3;
    this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z; this.vel[o] = vx; this.vel[o + 1] = vy; this.vel[o + 2] = vz; this.col[o] = c.r; this.col[o + 1] = c.g; this.col[o + 2] = c.b;
    this.size[i] = size; this.life[i] = this.max[i] = life; this.drag[i] = drag === undefined ? 0.6 : drag; this.grav[i] = grav === undefined ? 14 : grav; this.alpha[i] = 1;
  };
  FX.prototype.shape = function (m, life, f) { this.scene.add(m); this.shapes.push({ m, t: 0, life, f }); };
  FX.prototype.burst = function (x, y, z, hex, count, speed) {
    const c = new T.Color(hex), w = c.clone().lerp(new T.Color(1, 1, 1), 0.7);
    for (let k = 0; k < count; k++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.3 - 0.1, s = speed * (0.25 + Math.random() * 0.9); this.p(x, y + 0.7, z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s * 0.8 + 3, Math.sin(a) * Math.cos(e) * s, Math.random() < 0.35 ? w : c, 1.2 + Math.random() * 1.8, 0.5 + Math.random() * 1.1); }
  };
  // explosion d'une moto, flash blanc, boule de lumière, onde de choc, pilier, débris et gerbe d'étincelles
  FX.prototype.explode = function (x, y, z, hex, big) {
    const c = new T.Color(hex), w = c.clone().lerp(new T.Color(1, 1, 1), 0.75);
    this.burst(x, y, z, hex, big ? 140 : 90, big ? 30 : 24);
    for (let k = 0; k < 26; k++) { const a = Math.random() * Math.PI * 2, s = 6 + Math.random() * 10; this.p(x, y + 0.9, z, Math.cos(a) * s, 2 + Math.random() * 5, Math.sin(a) * s, w, 6 + Math.random() * 7, 0.35 + Math.random() * 0.35, 2.2, 0); }
    const fl = new T.Sprite(new T.SpriteMaterial({ map: this.flashTex, color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); fl.position.set(x, y + 1.2, z); fl.scale.setScalar(4); this.shape(fl, 0.4, (m, k) => { m.scale.setScalar(3 + k * 15); m.material.opacity = Math.pow(1 - k, 2) * 0.85; });
    const gl = new T.Sprite(new T.SpriteMaterial({ map: this.flashTex, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); gl.position.set(x, y + 1.5, z); this.shape(gl, 1.2, (m, k) => { m.scale.setScalar(7 + k * 16); m.material.opacity = Math.pow(1 - k, 1.4) * 0.6; });
    const ring = new T.Mesh(this.ringGeo, new T.MeshBasicMaterial({ color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.15, z); this.shape(ring, 0.9, (m, k) => { m.scale.setScalar(1 + k * (big ? 46 : 36)); m.material.opacity = Math.pow(1 - k, 1.4); });
    const ring2 = new T.Mesh(this.ringGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring2.rotation.x = -Math.PI / 2; ring2.position.set(x, y + 0.2, z); this.shape(ring2, 0.55, (m, k) => { m.scale.setScalar(1 + k * 22); m.material.opacity = Math.pow(1 - k, 2) * 0.8; });
    const pil = new T.Mesh(this.pillarGeo, new T.MeshBasicMaterial({ color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); pil.position.set(x, y, z); this.shape(pil, 1.1, (m, k) => { const r = 1.2 + k * 3.2; m.scale.set(r, 3 + k * 38, r); m.position.y = y + (3 + k * 38) / 2; m.material.opacity = Math.pow(1 - k, 1.8) * 0.55; });
    // la moto se disloque, plaques de carénage, deux roues et le casque du pilote
    const chunk = (geo, k, sc, power) => {
      const d = this.debris[this.dhead]; this.dhead = (this.dhead + 1) % this.debris.length; const a = Math.random() * Math.PI * 2, s = (7 + Math.random() * 14) * power;
      d.m.geometry = geo; d.m.visible = true; d.m.position.set(x, y + 1, z); d.m.material.color.copy(k % 3 === 0 ? c.clone().lerp(new T.Color(1, 1, 1), 0.4) : c); d.s = sc;
      if (geo === this.boxGeo) d.m.scale.set(sc * (1 + Math.random() * 2.4), sc * 0.5, sc); else d.m.scale.setScalar(sc);
      d.vx = Math.cos(a) * s; d.vz = Math.sin(a) * s; d.vy = (7 + Math.random() * 12) * power; d.rx = (Math.random() - 0.5) * 16; d.ry = (Math.random() - 0.5) * 16; d.rz = (Math.random() - 0.5) * 16; d.life = d.max = 1.6 + Math.random() * 1.2;
    };
    for (let k = 0; k < 14; k++) chunk(this.boxGeo, k, 0.18 + Math.random() * 0.4, 1);
    for (let k = 0; k < 4; k++) chunk(this.boxGeo, k, 0.5 + Math.random() * 0.3, 0.8);
    chunk(this.wheelGeo, 1, 1, 0.9); chunk(this.wheelGeo, 1, 1, 1.1); chunk(this.helmGeo, 0, 1.2, 1.2);
    // braises qui montent, comme une fumée lumineuse
    const dim = c.clone().multiplyScalar(0.55);
    for (let k = 0; k < 26; k++) { const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 5; this.p(x, y + 0.8, z, Math.cos(a) * s, 3 + Math.random() * 6, Math.sin(a) * s, dim, 3 + Math.random() * 4, 1.4 + Math.random() * 1.4, 1.2, -5); }
    // trace de brûlure sur le sol, qui s'estompe lentement
    const sc = new T.Mesh(this.floorGeo, new T.MeshBasicMaterial({ map: this.flashTex, color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); sc.rotation.x = -Math.PI / 2; sc.position.set(x, y + 0.06, z);
    this.shape(sc, 4, (m, k) => { m.scale.setScalar(11 + k * 3); m.material.opacity = Math.pow(1 - k, 1.5) * 0.4; });
    // deux petites explosions en cascade, juste après la première
    [0.12, 0.26].forEach((dl, n) => this.timers.push({ at: this.time + dl, fn: () => {
      const ox = x + (Math.random() - 0.5) * 3, oz = z + (Math.random() - 0.5) * 3, oy = y + 0.6 + Math.random();
      this.burst(ox, oy - 0.7, oz, hex, 34, 16);
      const f2 = new T.Sprite(new T.SpriteMaterial({ map: this.flashTex, color: n ? c : 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); f2.position.set(ox, oy, oz);
      this.shape(f2, 0.55, (m, k) => { m.scale.setScalar(5 + k * 16); m.material.opacity = Math.pow(1 - k, 1.5); });
      const r2 = new T.Mesh(this.ringGeo, new T.MeshBasicMaterial({ color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); r2.rotation.x = -Math.PI / 2; r2.position.set(ox, y + 0.25, oz);
      this.shape(r2, 0.6, (m, k) => { m.scale.setScalar(1 + k * 14); m.material.opacity = Math.pow(1 - k, 1.6) * 0.8; });
    } }));
  };
  FX.prototype.sparks = function (x, y, z, hex, dirx, dirz) {
    const c = new T.Color(hex).lerp(new T.Color(1, 1, 1), 0.5);
    for (let k = 0; k < 3; k++) { const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 6; this.p(x, y + 0.5, z, (dirx || 0) * 4 + Math.cos(a) * s, 2 + Math.random() * 4, (dirz || 0) * 4 + Math.sin(a) * s, c, 0.9 + Math.random(), 0.3 + Math.random() * 0.4); }
  };
  FX.prototype.dust = function (x, y, z, hex) {
    const c = new T.Color(hex); const ring = new T.Mesh(this.ringGeo, new T.MeshBasicMaterial({ color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.1, z); this.shape(ring, 0.5, (m, k) => { m.scale.setScalar(1 + k * 7); m.material.opacity = Math.pow(1 - k, 1.5) * 0.6; });
    for (let k = 0; k < 10; k++) { const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 5; this.p(x, y + 0.2, z, Math.cos(a) * s, 1 + Math.random() * 2, Math.sin(a) * s, c, 1 + Math.random(), 0.4 + Math.random() * 0.3, 2.5, 4); }
  };
  FX.prototype.update = function (dt, scale) {
    this.time += dt; this.mat.uniforms.uScale.value = scale || 600; const g = Math.exp;
    for (let i = this.timers.length - 1; i >= 0; i--) if (this.time >= this.timers[i].at) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); }
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.pos[i * 3 + 1] = -999; this.alpha[i] = 0; continue; }
      this.life[i] -= dt; const o = i * 3, dk = g(-this.drag[i] * dt); this.vel[o] *= dk; this.vel[o + 2] *= dk; this.vel[o + 1] = this.vel[o + 1] * dk - this.grav[i] * dt;
      this.pos[o] += this.vel[o] * dt; this.pos[o + 1] += this.vel[o + 1] * dt; this.pos[o + 2] += this.vel[o + 2] * dt;
      if (this.pos[o + 1] < 0.05) { this.pos[o + 1] = 0.05; this.vel[o + 1] *= -0.3; }
      this.alpha[i] = Math.max(0, this.life[i] / this.max[i]);
    }
    const a = this.pts.geometry.attributes; a.position.needsUpdate = true; a.aCol.needsUpdate = true; a.aSize.needsUpdate = true; a.aA.needsUpdate = true;
    for (let i = this.shapes.length - 1; i >= 0; i--) { const s = this.shapes[i]; s.t += dt; const k = s.t / s.life; if (k >= 1) { this.scene.remove(s.m); if (s.m.material) s.m.material.dispose(); this.shapes.splice(i, 1); continue; } s.f(s.m, k); }
    this.debris.forEach((d) => {
      if (d.life <= 0) return; d.life -= dt; if (d.life <= 0) { d.m.visible = false; return; }
      d.vy -= 30 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt; if (d.m.position.y < 0.2) { d.m.position.y = 0.2; d.vy *= -0.35; d.vx *= 0.7; d.vz *= 0.7; d.rx *= 0.6; d.ry *= 0.6; d.rz *= 0.6; }
      d.m.rotation.x += d.rx * dt; d.m.rotation.y += d.ry * dt; d.m.rotation.z += d.rz * dt; const k = Math.min(1, d.life / (d.max * 0.4)); if (d.m.geometry === this.boxGeo) { d.m.scale.y = d.s * 0.5 * (0.2 + 0.8 * k); } else d.m.scale.setScalar(d.s * (0.2 + 0.8 * k));
    });
  };
  FX.prototype.dispose = function () {
    this.scene.remove(this.pts); this.pts.geometry.dispose(); this.mat.dispose(); this.shapes.forEach((s) => { this.scene.remove(s.m); if (s.m.material) s.m.material.dispose(); }); this.shapes = [];
    this.debris.forEach((d) => { this.scene.remove(d.m); d.m.material.dispose(); }); this.ringGeo.dispose(); this.pillarGeo.dispose(); this.boxGeo.dispose(); this.wheelGeo.dispose(); this.helmGeo.dispose(); this.floorGeo.dispose(); this.flashTex.dispose();
  };
  window.DLFX = { FX };
})();
