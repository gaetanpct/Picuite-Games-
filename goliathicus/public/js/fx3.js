// ============================================================
// GOLIATHICUS — Effets visuels 3D : particules lumineuses, ondes de choc, étiquettes flottantes, petites animations
// ============================================================
(function () {
  if (typeof THREE === "undefined") return;
  const T = THREE;

  // texture ronde et douce partagée par toutes les particules
  function softTexture() {
    const S = 64, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d");
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const t = new T.CanvasTexture(cv); return t;
  }

  const VS = `attribute float aSize; attribute vec4 aCol; varying vec4 vCol; uniform float uScale;
void main(){ vCol = aCol; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = aSize * uScale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`;
  const FS = `uniform sampler2D uMap; varying vec4 vCol;
void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vCol.rgb, vCol.a * t.a); if (gl_FragColor.a < 0.01) discard; }`;

  function Particles(max) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max);
    this.life = new Float32Array(max); this.maxLife = new Float32Array(max); this.s0 = new Float32Array(max); this.s1 = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.c0 = new Float32Array(max * 3); this.c1 = new Float32Array(max * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute("aCol", new T.BufferAttribute(this.col, 4).setUsage(T.DynamicDrawUsage));
    geo.setAttribute("aSize", new T.BufferAttribute(this.size, 1).setUsage(T.DynamicDrawUsage));
    geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
    this.geo = geo;
    this.mat = new T.ShaderMaterial({ uniforms: { uMap: { value: softTexture() }, uScale: { value: 600 } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    this.points = new T.Points(geo, this.mat); this.points.frustumCulled = false;
    // seconde couche, non additive, pour la fumée et la poussière
    this.soft = null;
  }
  const _c = new T.Color();
  // o { x,y,z, n, speed, spread, up, life, size, size2, col, col2, grav, drag, jitter }
  Particles.prototype.burst = function (o) {
    const n = o.n || 12;
    _c.set(o.col || 0xffffff); const r0 = _c.r, g0 = _c.g, b0 = _c.b; _c.set(o.col2 || o.col || 0xffffff); const r1 = _c.r, g1 = _c.g, b1 = _c.b;
    for (let k = 0; k < n; k++) {
      if (this.n >= this.max) return;
      const i = this.n++;
      const a = Math.random() * Math.PI * 2, e = (Math.random() - 0.5) * (o.spread == null ? 1 : o.spread), sp = (o.speed == null ? 2 : o.speed) * (0.4 + Math.random() * 0.8);
      const jit = o.jitter || 0;
      this.pos[i * 3] = o.x + (Math.random() - 0.5) * jit; this.pos[i * 3 + 1] = o.y + (Math.random() - 0.5) * jit * 0.6; this.pos[i * 3 + 2] = o.z + (Math.random() - 0.5) * jit;
      this.vel[i * 3] = Math.cos(a) * sp * Math.cos(e); this.vel[i * 3 + 1] = Math.sin(e) * sp + (o.up || 0) * (0.5 + Math.random()); this.vel[i * 3 + 2] = Math.sin(a) * sp * Math.cos(e);
      this.maxLife[i] = this.life[i] = (o.life || 0.9) * (0.6 + Math.random() * 0.8);
      this.s0[i] = (o.size || 0.3) * (0.7 + Math.random() * 0.6); this.s1[i] = (o.size2 == null ? 0 : o.size2);
      this.grav[i] = o.grav == null ? 0 : o.grav; this.drag[i] = o.drag == null ? 1.5 : o.drag;
      this.c0[i * 3] = r0; this.c0[i * 3 + 1] = g0; this.c0[i * 3 + 2] = b0; this.c1[i * 3] = r1; this.c1[i * 3 + 1] = g1; this.c1[i * 3 + 2] = b1;
    }
  };
  Particles.prototype.update = function (dt) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) { // on remplace par le dernier
        const l = --this.n; if (i !== l) this.copy(l, i); continue;
      }
      const k = 1 - this.life[i] / this.maxLife[i];
      const dr = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i * 3] *= dr; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * dr - this.grav[i] * dt; this.vel[i * 3 + 2] *= dr;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.col[i * 4] = this.c0[i * 3] + (this.c1[i * 3] - this.c0[i * 3]) * k; this.col[i * 4 + 1] = this.c0[i * 3 + 1] + (this.c1[i * 3 + 1] - this.c0[i * 3 + 1]) * k; this.col[i * 4 + 2] = this.c0[i * 3 + 2] + (this.c1[i * 3 + 2] - this.c0[i * 3 + 2]) * k;
      this.col[i * 4 + 3] = Math.min(1, (1 - k) * 1.6) * Math.min(1, k * 14 + 0.2);
      this.size[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * k;
      i++;
    }
    // les emplacements libres ne se dessinent pas
    for (let j = this.n; j < this.max && this.size[j] !== 0; j++) { this.size[j] = 0; this.col[j * 4 + 3] = 0; }
    const g = this.geo.attributes; g.position.needsUpdate = g.aCol.needsUpdate = g.aSize.needsUpdate = true;
    this.geo.setDrawRange(0, Math.max(this.n, 1));
  };
  Particles.prototype.copy = function (a, b) {
    for (let k = 0; k < 3; k++) { this.pos[b * 3 + k] = this.pos[a * 3 + k]; this.vel[b * 3 + k] = this.vel[a * 3 + k]; this.c0[b * 3 + k] = this.c0[a * 3 + k]; this.c1[b * 3 + k] = this.c1[a * 3 + k]; }
    for (let k = 0; k < 4; k++) this.col[b * 4 + k] = this.col[a * 4 + k];
    this.size[b] = this.size[a]; this.life[b] = this.life[a]; this.maxLife[b] = this.maxLife[a]; this.s0[b] = this.s0[a]; this.s1[b] = this.s1[a]; this.grav[b] = this.grav[a]; this.drag[b] = this.drag[a];
  };
  Particles.prototype.clear = function () { this.n = 0; };

  // ---------- étiquettes (émoji ou texte) sous forme de sprites ----------
  const labelCache = {};
  function labelMaterial(text, opts) {
    opts = opts || {};
    const key = text + "|" + (opts.bg || "") + "|" + (opts.fg || "") + "|" + (opts.font || "") + "|" + (opts.flat ? "f" : "");
    if (labelCache[key]) return labelCache[key];
    const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d");
    if (opts.bg) {
      const gr = g.createRadialGradient(S / 2, S / 2 - 8, 6, S / 2, S / 2, S / 2); gr.addColorStop(0, opts.bg2 || opts.bg); gr.addColorStop(1, opts.bg);
      g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2); g.fill();
      g.lineWidth = opts.ring2 ? 14 : 8; g.strokeStyle = opts.ring2 || opts.ring || "#fff7d6"; g.stroke();
      if (opts.ring2) { g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 15, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = opts.ring || "#fff7d6"; g.stroke(); }
    }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = opts.font || "78px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    if (opts.fg) g.fillStyle = opts.fg;
    if (opts.stroke) { g.lineWidth = 9; g.strokeStyle = opts.stroke; g.strokeText(text, S / 2, S / 2 + 6); }
    g.fillText(text, S / 2, S / 2 + (opts.bg ? 6 : 8));
    const tx = new T.CanvasTexture(cv); if (T.SRGBColorSpace) tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 2;
    const m = new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: opts.depthTest !== false, fog: false, toneMapped: !opts.flat });
    return (labelCache[key] = m);
  }
  function label(text, size, opts) { const s = new T.Sprite(labelMaterial(text, opts)); s.scale.set(size, size, 1); return s; }

  // ---------- petite file d'animations ----------
  function Anims() { this.list = []; }
  // fn(p, dt) avec p de 0 à 1, rend true pour continuer. onEnd appelé à la fin.
  Anims.prototype.add = function (dur, fn, onEnd, delay) { this.list.push({ t: -(delay || 0), dur, fn, onEnd }); };
  Anims.prototype.update = function (dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const a = this.list[i]; a.t += dt; if (a.t < 0) continue;
      const p = Math.min(1, a.t / a.dur); a.fn(p, dt);
      if (p >= 1) { this.list.splice(i, 1); if (a.onEnd) a.onEnd(); }
    }
  };
  Anims.prototype.clear = function () { this.list.length = 0; };

  const ease = { out: (t) => 1 - Math.pow(1 - t, 3), inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };

  window.GoliathFx = { Particles, Anims, label, labelMaterial, ease, softTexture };
})();
