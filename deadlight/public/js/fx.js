// ============================================================
// DEADLIGHT — Effets. Particules lumineuses, explosions avec flash, onde de choc, débris, étincelles et poussière.
// ============================================================
(function () {
  const T = THREE;
  const PVS = `attribute vec3 aCol; attribute float aSize; attribute float aA; uniform float uScale; varying vec3 vC; varying float vA;
    void main(){ vC = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vA = aA * (0.25 + 0.75 * smoothstep(2.5, 16.0, -mv.z)); gl_PointSize = clamp(aSize * uScale / max(0.5, -mv.z), 1.0, 72.0); }`;
  const PFS = `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a * 1.05; gl_FragColor = vec4(vC * a * vA, 1.0); }`;

  function FX(scene) {
    this.scene = scene; this.n = 1400; this.head = 0; this.time = 0; const n = this.n;
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3); this.size = new Float32Array(n); this.alpha = new Float32Array(n); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.drag = new Float32Array(n); this.grav = new Float32Array(n);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("aCol", new T.BufferAttribute(this.col, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("aSize", new T.BufferAttribute(this.size, 1).setUsage(T.DynamicDrawUsage)); g.setAttribute("aA", new T.BufferAttribute(this.alpha, 1).setUsage(T.DynamicDrawUsage));
    this.mat = new T.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    this.pts = new T.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 6; scene.add(this.pts);
    for (let i = 0; i < n; i++) this.pos[i * 3 + 1] = -999;
    // étincelles en traits, une ligne dont la queue suit la vitesse, comme dans une vraie gerbe
    this.sn = 300; this.shd = 0; this.sp = new Float32Array(this.sn * 6); this.sc = new Float32Array(this.sn * 6); this.sv = new Float32Array(this.sn * 3); this.sl = new Float32Array(this.sn); this.sm = new Float32Array(this.sn); this.sk = new Float32Array(this.sn * 3);
    for (let i = 0; i < this.sn; i++) { this.sp[i * 6 + 1] = -999; this.sp[i * 6 + 4] = -999; }
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(this.sp, 3).setUsage(T.DynamicDrawUsage)); sg.setAttribute("color", new T.BufferAttribute(this.sc, 3).setUsage(T.DynamicDrawUsage));
    this.lines = new T.LineSegments(sg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); this.lines.frustumCulled = false; this.lines.renderOrder = 6; scene.add(this.lines);
    // anneaux, piliers de lumière et éclairs
    this.shapes = []; this.debris = []; this.dhead = 0;
    this.ringGeo = new T.RingGeometry(0.82, 1, 48); this.ringThin = new T.RingGeometry(0.955, 1, 72); this.pillarGeo = new T.CylinderGeometry(1, 1, 1, 24, 1, true); this.flashTex = DLBike.radialTex(0.2); this.boxGeo = new T.BoxGeometry(1, 1, 1); this.wheelGeo = new T.TorusGeometry(0.42, 0.13, 8, 18); this.helmGeo = new T.SphereGeometry(0.3, 10, 8); this.floorGeo = new T.PlaneGeometry(1, 1); this.timers = [];
    for (let i = 0; i < 72; i++) { const m = new T.Mesh(this.boxGeo, new T.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; scene.add(m); this.debris.push({ m, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, life: 0, max: 1, s: 1 }); }
  }
  FX.prototype.p = function (x, y, z, vx, vy, vz, c, size, life, drag, grav) {
    const i = this.head; this.head = (this.head + 1) % this.n; const o = i * 3;
    this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z; this.vel[o] = vx; this.vel[o + 1] = vy; this.vel[o + 2] = vz; this.col[o] = c.r; this.col[o + 1] = c.g; this.col[o + 2] = c.b;
    this.size[i] = size; this.life[i] = this.max[i] = life; this.drag[i] = drag === undefined ? 0.6 : drag; this.grav[i] = grav === undefined ? 14 : grav; this.alpha[i] = 1;
  };
  FX.prototype.streak = function (x, y, z, vx, vy, vz, c, life) {
    const i = this.shd; this.shd = (this.shd + 1) % this.sn; this.sp[i * 6] = x; this.sp[i * 6 + 1] = y; this.sp[i * 6 + 2] = z; this.sv[i * 3] = vx; this.sv[i * 3 + 1] = vy; this.sv[i * 3 + 2] = vz;
    this.sk[i * 3] = c.r; this.sk[i * 3 + 1] = c.g; this.sk[i * 3 + 2] = c.b; this.sl[i] = this.sm[i] = life;
  };
  FX.prototype.shape = function (m, life, f) { if (m.rotation && Math.abs(m.rotation.x + Math.PI / 2) < 0.01 && m.isMesh) m.layers.set(1); this.scene.add(m); this.shapes.push({ m, t: 0, life, f }); };
  FX.prototype.burst = function (x, y, z, hex, count, speed) {
    const c = new T.Color(hex), w = c.clone().lerp(new T.Color(1, 1, 1), 0.7);
    for (let k = 0; k < count; k++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.3 - 0.1, s = speed * (0.25 + Math.random() * 0.9); this.p(x, y + 0.7, z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s * 0.8 + 3, Math.sin(a) * Math.cos(e) * s, Math.random() < 0.2 ? w : c, 0.9 + Math.random() * 1.5, 0.5 + Math.random() * 1.1); }
  };
  // explosion d'une moto, flash blanc, boule de lumière, onde de choc, pilier, débris et gerbe d'étincelles
  FX.prototype.explode = function (x, y, z, hex, big) {
    const c = new T.Color(hex), w = c.clone().lerp(new T.Color(1, 1, 1), 0.75);
    this.burst(x, y, z, hex, big ? 80 : 54, big ? 30 : 24);
    for (let k = 0; k < 14; k++) { const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 9; this.p(x, y + 0.9, z, Math.cos(a) * s, 2 + Math.random() * 5, Math.sin(a) * s, w, 2.6 + Math.random() * 3, 0.3 + Math.random() * 0.3, 2.2, 0); }
    // gerbe d'étincelles en traits, une partie vers le haut, une partie à ras du sol avec l'onde de choc
    for (let k = 0; k < (big ? 120 : 90); k++) { const a = Math.random() * Math.PI * 2, e = 0.15 + Math.random() * 1.1, sp = 16 + Math.random() * 34; this.streak(x, y + 0.9, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp * 0.95 + 4, Math.sin(a) * Math.cos(e) * sp, Math.random() < 0.4 ? w : c, 0.5 + Math.random() * 0.9); }
    for (let k = 0; k < 44; k++) { const a = (k / 44) * Math.PI * 2 + Math.random() * 0.1, sp = 34 + Math.random() * 18; this.streak(x, y + 0.3, z, Math.cos(a) * sp, 1.5 + Math.random() * 3, Math.sin(a) * sp, w, 0.35 + Math.random() * 0.3); }
    const fl = new T.Sprite(new T.SpriteMaterial({ map: this.flashTex, color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); fl.position.set(x, y + 1.2, z); fl.scale.setScalar(3); this.shape(fl, 0.3, (m, k) => { m.scale.setScalar(2.5 + k * 9); m.material.opacity = Math.pow(1 - k, 2) * 0.75; });
    const gl = new T.Sprite(new T.SpriteMaterial({ map: this.flashTex, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); gl.position.set(x, y + 1.5, z); this.shape(gl, 1.1, (m, k) => { m.scale.setScalar(4 + k * 8); m.material.opacity = Math.pow(1 - k, 1.8) * 0.3; });
    const ring = new T.Mesh(this.ringThin, new T.MeshBasicMaterial({ color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.15, z); this.shape(ring, 0.9, (m, k) => { m.scale.setScalar(1 + k * (big ? 52 : 40)); m.material.opacity = Math.pow(1 - k, 1.2) * 1.2; });
    const ring2 = new T.Mesh(this.ringGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring2.rotation.x = -Math.PI / 2; ring2.position.set(x, y + 0.2, z); this.shape(ring2, 0.55, (m, k) => { m.scale.setScalar(1 + k * 22); m.material.opacity = Math.pow(1 - k, 2) * 0.45; });
    const pil = new T.Mesh(this.pillarGeo, new T.MeshBasicMaterial({ color: hex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); pil.position.set(x, y, z); this.shape(pil, 1.1, (m, k) => { const r = 0.9 + k * 1.6; m.scale.set(r, 3 + k * 30, r); m.position.y = y + (3 + k * 30) / 2; m.material.opacity = Math.pow(1 - k, 2.4) * 0.2; });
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
      this.burst(ox, oy - 0.7, oz, hex, 18, 16);
      const f2 = new T.Sprite(new T.SpriteMaterial({ map: this.flashTex, color: n ? c : 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); f2.position.set(ox, oy, oz);
      this.shape(f2, 0.5, (m, k) => { m.scale.setScalar(3 + k * 9); m.material.opacity = Math.pow(1 - k, 1.5) * 0.8; });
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
    // étincelles en traits
    { const sp = this.sp, sc = this.sc, sv = this.sv, sk = this.sk; const dk = Math.exp(-0.9 * dt);
      for (let i = 0; i < this.sn; i++) {
        const o = i * 6;
        if (this.sl[i] <= 0) { sp[o + 1] = sp[o + 4] = -999; continue; }
        this.sl[i] -= dt; const j = i * 3; sv[j] *= dk; sv[j + 2] *= dk; sv[j + 1] = sv[j + 1] * dk - 26 * dt;
        sp[o] += sv[j] * dt; sp[o + 1] += sv[j + 1] * dt; sp[o + 2] += sv[j + 2] * dt;
        if (sp[o + 1] < 0.05) { sp[o + 1] = 0.05; sv[j + 1] *= -0.3; sv[j] *= 0.8; sv[j + 2] *= 0.8; }
        const l = 0.05; sp[o + 3] = sp[o] - sv[j] * l; sp[o + 4] = sp[o + 1] - sv[j + 1] * l; sp[o + 5] = sp[o + 2] - sv[j + 2] * l; if (sp[o + 4] < 0.02) sp[o + 4] = 0.02;
        const f = Math.max(0, this.sl[i] / this.sm[i]); const hd = f, tl = f * f * 0.12;
        sc[o] = sk[j] * hd; sc[o + 1] = sk[j + 1] * hd; sc[o + 2] = sk[j + 2] * hd; sc[o + 3] = sk[j] * tl; sc[o + 4] = sk[j + 1] * tl; sc[o + 5] = sk[j + 2] * tl;
      }
      // rien n'est envoyé à la carte graphique, ni dessiné, tant qu'il n'y a pas d'étincelle en vie
      let on = 0; for (let i = 0; i < this.sn; i++) if (this.sl[i] > 0) { on = 1; break; } this.lines.visible = !!on; if (on) { const la = this.lines.geometry.attributes; la.position.needsUpdate = true; la.color.needsUpdate = true; } }
    let live = 0; for (let i = 0; i < this.n; i++) if (this.life[i] > 0) { live = 1; break; } this.pts.visible = !!live;
    if (live) { const a = this.pts.geometry.attributes; a.position.needsUpdate = true; a.aCol.needsUpdate = true; a.aSize.needsUpdate = true; a.aA.needsUpdate = true; }
    for (let i = this.shapes.length - 1; i >= 0; i--) { const s = this.shapes[i]; s.t += dt; const k = s.t / s.life; if (k >= 1) { this.scene.remove(s.m); if (s.m.material) s.m.material.dispose(); this.shapes.splice(i, 1); continue; } s.f(s.m, k); }
    this.debris.forEach((d) => {
      if (d.life <= 0) return; d.life -= dt; if (d.life <= 0) { d.m.visible = false; return; }
      d.vy -= 30 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt; if (d.m.position.y < 0.2) { d.m.position.y = 0.2; d.vy *= -0.35; d.vx *= 0.7; d.vz *= 0.7; d.rx *= 0.6; d.ry *= 0.6; d.rz *= 0.6; }
      d.m.rotation.x += d.rx * dt; d.m.rotation.y += d.ry * dt; d.m.rotation.z += d.rz * dt; const k = Math.min(1, d.life / (d.max * 0.4)); if (d.m.geometry === this.boxGeo) { d.m.scale.y = d.s * 0.5 * (0.2 + 0.8 * k); } else d.m.scale.setScalar(d.s * (0.2 + 0.8 * k));
    });
  };
  FX.prototype.dispose = function () {
    this.scene.remove(this.pts); this.pts.geometry.dispose(); this.mat.dispose(); this.scene.remove(this.lines); this.lines.geometry.dispose(); this.lines.material.dispose(); this.ringThin.dispose(); this.shapes.forEach((s) => { this.scene.remove(s.m); if (s.m.material) s.m.material.dispose(); }); this.shapes = [];
    this.debris.forEach((d) => { this.scene.remove(d.m); d.m.material.dispose(); }); this.ringGeo.dispose(); this.pillarGeo.dispose(); this.boxGeo.dispose(); this.wheelGeo.dispose(); this.helmGeo.dispose(); this.floorGeo.dispose(); this.flashTex.dispose();
  };
  window.DLFX = { FX };
})();
