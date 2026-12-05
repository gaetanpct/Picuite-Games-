// ============================================================
// GRAND LARGUE — Les voiliers, leurs voiles, leur spi et leur sillage
// ============================================================
(function () {
  const T = THREE; const S = GlSim; const SC = GlScene; const TAU = Math.PI * 2;
  const MAST_Z = 0.55, MAST_H = 9.2, BOOM_Y = 1.35, BOOM_L = 3.3;

  // coque fabriquée à partir de sections, de l'arrière (z négatif) à l'étrave (z positif)
  function hullGeo(color) {
    const st = []; const N = 13;
    for (let i = 0; i <= N; i++) {
      const u = i / N; const z = -3.2 + u * 6.6;
      const w = 1.18 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.38 + u * 0.68)), 0.75) * (u > 0.94 ? (1 - u) / 0.06 * 0.25 + 0.02 : 1);
      const sheer = 0.62 + Math.pow(u, 3) * 0.28; const keel = -0.62 * Math.sin(Math.PI * Math.min(1, 0.3 + u * 0.75)) - 0.08;
      st.push({ z, w: Math.max(0.02, w), sheer, keel });
    }
    const pos = [], col = []; const L = (h) => new T.Color(h).convertSRGBToLinear(); const cW = L(0xf7f5ef), cS = L(color), cB = L(0x24324a), cD = L(0xd8b48a), cT = L(0x9c7550);
    const ring = (s) => [[s.w, s.sheer], [s.w * 1.0, s.sheer - 0.18], [s.w * 0.97, 0.05], [s.w * 0.78, -0.22], [s.w * 0.4, s.keel * 0.85], [0, s.keel]];
    const cOf = (y, k) => (k <= 1 && y > s0y ? cS : y < -0.1 ? cB : cW); let s0y = 0;
    for (let i = 0; i < N; i++) {
      const A = ring(st[i]), Bq = ring(st[i + 1]);
      for (let k = 0; k < A.length - 1; k++) for (const sg of [1, -1]) {
        const p = [[sg * A[k][0], A[k][1], st[i].z], [sg * Bq[k][0], Bq[k][1], st[i + 1].z], [sg * A[k + 1][0], A[k + 1][1], st[i].z], [sg * Bq[k + 1][0], Bq[k + 1][1], st[i + 1].z]];
        const yc = (p[0][1] + p[3][1]) / 2; s0y = st[i].sheer - 0.2; const c = k === 0 ? cS : yc < -0.12 ? cB : cW;
        const tri = sg > 0 ? [[0, 1, 2], [1, 3, 2]] : [[0, 2, 1], [1, 2, 3]];
        tri.forEach((t) => t.forEach((q) => { pos.push(p[q][0], p[q][1], p[q][2]); col.push(c.r, c.g, c.b); }));
      }
      // pont en teck
      const a = st[i], b = st[i + 1];
      [[[-a.w, a.sheer, a.z], [-b.w, b.sheer, b.z], [a.w, a.sheer, a.z]], [[a.w, a.sheer, a.z], [-b.w, b.sheer, b.z], [b.w, b.sheer, b.z]]].forEach((t) => t.forEach((q) => { pos.push(q[0], q[1], q[2]); const c = (i > 2 && i < 7) ? cT : cD; col.push(c.r, c.g, c.b); }));
    }
    // tableau arrière
    const R0 = ring(st[0]); for (let k = 0; k < R0.length - 1; k++) { [[R0[k][0], R0[k][1]], [R0[k + 1][0], R0[k + 1][1]], [-R0[k][0], R0[k][1]], [-R0[k][0], R0[k][1]], [R0[k + 1][0], R0[k + 1][1]], [-R0[k + 1][0], R0[k + 1][1]]].forEach((q) => { pos.push(q[0], q[1], st[0].z); col.push(cW.r, cW.g, cW.b); }); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }

  // voile triangulaire en grille, déformée à chaque image
  function sailGeo(nu, nv) {
    const pos = new Float32Array((nu + 1) * (nv + 1) * 3); const idx = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(idx);
    const uv = new Float32Array((nu + 1) * (nv + 1) * 2); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { uv[(j * (nu + 1) + i) * 2] = i / nu; uv[(j * (nu + 1) + i) * 2 + 1] = j / nv; }
    g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.userData = { nu, nv }; return g;
  }
  // toiles peintes, coutures, bande de couleur et numéro de voile
  function sailTex(kind, color, num, night) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d");
    const cloth = night ? "#d4dae6" : "#fbfaf6";
    if (kind === "spi") {
      const cols = [color, "#ffffff", color, shade(color, -0.18)];
      for (let i = 0; i < 8; i++) { x.fillStyle = cols[i % 4]; x.fillRect(0, i * 64, 256, 64); }
      x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(0, 300); x.lineTo(256, 230); x.lineTo(256, 270); x.lineTo(0, 340); x.fill();
      x.strokeStyle = "rgba(0,0,0,0.08)"; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * 25.6, 0); x.lineTo(i * 25.6, 512); x.stroke(); }
    } else {
      x.fillStyle = cloth; x.fillRect(0, 0, 256, 512);
      x.strokeStyle = "rgba(60,70,90,0.12)"; x.lineWidth = 2; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 42 + 6); x.lineTo(256, i * 42 - 6); x.stroke(); }
      if (kind === "main") {
        x.fillStyle = color; x.fillRect(0, 0, 256, 34); x.fillRect(0, 430, 256, 22);
        // étoile symétrique, lisible des deux côtés de la voile
        const cx = 92, cy = 296, R1 = 46, R2 = 19; x.fillStyle = color; x.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? R2 : R1; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill();
      } else { x.fillStyle = color; x.fillRect(0, 0, 256, 14); }
    }
    const t = new T.CanvasTexture(c); t.anisotropy = 4; t.encoding = T.sRGBEncoding; return t;
  }
  function shade(hex, k) { const c = new T.Color(hex); c.offsetHSL(0, 0, k); return "#" + c.getHexString(); }

  // étiquette au-dessus du mât
  function label(text, color) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 72; const x = c.getContext("2d");
    x.font = "600 34px Fredoka, sans-serif"; const w = Math.min(244, x.measureText(text).width + 34);
    x.fillStyle = "rgba(10,25,45,0.62)"; const r = 22; const x0 = 128 - w / 2; x.beginPath(); x.moveTo(x0 + r, 8); x.arcTo(x0 + w, 8, x0 + w, 64, r); x.arcTo(x0 + w, 64, x0, 64, r); x.arcTo(x0, 64, x0, 8, r); x.arcTo(x0, 8, x0 + w, 8, r); x.fill();
    x.fillStyle = color; x.beginPath(); x.arc(x0 + 20, 36, 8, 0, TAU); x.fill();
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 128 + 8, 37);
    const lt = new T.CanvasTexture(c); lt.encoding = T.sRGBEncoding; const sp = new T.Sprite(new T.SpriteMaterial({ map: lt, transparent: true, depthWrite: false, depthTest: false, fog: false })); sp.scale.set(7.2, 2.0, 1); sp.renderOrder = 10; return sp;
  }

  // ---------- un voilier ----------
  function BoatView(scene, opts) {
    this.scene = scene; this.color = opts.color; this.me = !!opts.me; this.night = !!opts.night;
    const root = this.root = new T.Group(); const tilt = this.tilt = new T.Group(); root.add(tilt);
    const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const hull = new T.Mesh(hullGeo(opts.color), mat); hull.castShadow = true; tilt.add(hull);
    const B = new SC.Builder();
    B.add(new T.BoxGeometry(1.45, 0.12, 1.9), 0x6b4f37, SC.M4(0, 0.6, -1.75));
    B.add(new T.BoxGeometry(1.5, 0.42, 1.9), 0xf2f2ee, SC.M4(0, 0.86, 0.1));
    B.add(new T.BoxGeometry(1.52, 0.12, 1.2), 0x2b3a4c, SC.M4(0, 0.92, 0.1));
    B.add(new T.BoxGeometry(1.2, 0.08, 1.7), 0xe4e4df, SC.M4(0, 1.1, 0.1));
    B.add(new T.BoxGeometry(0.06, 0.9, 0.06), 0x8a8f98, SC.M4(0, 1.1, -3.05));
    B.add(new T.CylinderGeometry(0.075, 0.09, MAST_H, 6), 0xdcdfe4, SC.M4(0, MAST_H / 2 + 0.5, MAST_Z));
    B.add(new T.CylinderGeometry(0.02, 0.02, 9.2, 3), 0x444a55, SC.M4(0, 5.0, 1.95, 0, 1, 1, 1, -0.33));
    B.add(new T.BoxGeometry(0.06, 0.6, 0.6), 0x22262c, SC.M4(0, -0.9, 0.2));
    const deco = B.mesh(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })); deco.castShadow = true; tilt.add(deco);
    // bôme et grand-voile, tournent autour du mât
    const boomG = this.boomG = new T.Group(); boomG.position.set(0, 0, MAST_Z); tilt.add(boomG);
    const boom = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, BOOM_L, 5), new T.MeshLambertMaterial({ color: 0xcfd3da })); boom.rotation.x = Math.PI / 2; boom.position.set(0, BOOM_Y, -BOOM_L / 2); boomG.add(boom);
    this.main = new T.Mesh(sailGeo(6, 10), new T.MeshLambertMaterial({ map: sailTex("main", opts.color, opts.num || 1, this.night), side: T.DoubleSide })); this.main.castShadow = true; boomG.add(this.main);
    this.jib = new T.Mesh(sailGeo(5, 8), new T.MeshLambertMaterial({ map: sailTex("jib", opts.color, 0, this.night), side: T.DoubleSide })); this.jib.castShadow = true; tilt.add(this.jib);
    // spi, une grande bulle aux couleurs du joueur
    this.spiG = sailGeo(10, 10); this.spi = new T.Mesh(this.spiG, new T.MeshLambertMaterial({ map: sailTex("spi", opts.color, 0, this.night), side: T.DoubleSide })); this.spi.castShadow = true; tilt.add(this.spi); this.spi.visible = false;
    // étiquette
    if (opts.name) { this.tag = label(opts.name, opts.color); this.tag.position.set(0, MAST_H + 3.2, 0); root.add(this.tag); }
    // anneau sous mon bateau
    if (this.me) { const ring = new T.Mesh(new T.RingGeometry(3.6, 4.1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.15; root.add(ring); this.ring = ring; }
    scene.add(root);
    // sillage, deux bandes d'écume qui s'écartent derrière le bateau
    this.trail = []; this.trailT = 0; const NW = 50; this.NW = NW;
    const wg = new T.BufferGeometry(); wg.setAttribute("position", new T.BufferAttribute(new Float32Array(NW * 3 * 3), 3)); wg.setAttribute("wk", new T.BufferAttribute(new Float32Array(NW * 3 * 2), 2));
    const wi = []; for (let i = 0; i < NW - 1; i++) { const a = i * 3, b = a + 3; wi.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); } wg.setIndex(wi);
    this.wake = new T.Mesh(wg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCol: { value: new T.Color(this.night ? 0x7ff4ff : 0xffffff) }, uGlow: { value: this.night ? 1 : 0 }, uT: { value: 0 } },
      vertexShader: "attribute vec2 wk; varying vec2 vK; varying vec2 vP; void main(){ vK = wk; vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 uCol; uniform float uGlow; uniform float uT; varying vec2 vK; varying vec2 vP; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);} void main(){ float a = abs(vK.x); float age = clamp(vK.y, 0.0, 1.0); float edge = smoothstep(0.7, 0.94, a) * (1.0 - smoothstep(0.94, 1.0, a)); float core = (1.0 - smoothstep(0.0, 0.28, a)) * (1.0 - smoothstep(0.0, 0.3, age)); float n = vn(vP * 0.8 + uT * 0.4) * 0.55 + vn(vP * 2.6 - uT * 0.2) * 0.45; float f = (edge * 0.9 + core * 0.95) * smoothstep(0.32, 0.72, n + 0.12 - age * 0.25); float al = f * pow(1.0 - age, 1.4) * 0.8; gl_FragColor = vec4(uCol * (1.0 + uGlow * 0.5), al * (0.75 + uGlow * 0.1)); }",
      blending: this.night ? T.AdditiveBlending : T.NormalBlending }));
    this.wake.frustumCulled = false; this.wake.renderOrder = 2; scene.add(this.wake);
    this.sailA = 0; this.flap = 0; this.spiS = 0; this.t = Math.random() * 10;
  }
  // état visuel, s = { x, z, h, v, heel, spi, rud, twa, side, luff, broach, kn }
  BoatView.prototype.update = function (s, dt, time, wf, amp, camPos) {
    this.t += dt;
    const y = S.waveH(s.x, s.z, time, wf, amp); const fx = Math.sin(s.h), fz = Math.cos(s.h);
    const yb = S.waveH(s.x + fx * 2.6, s.z + fz * 2.6, time, wf, amp), ys = S.waveH(s.x - fx * 2.6, s.z - fz * 2.6, time, wf, amp);
    const yl = S.waveH(s.x + fz * 1.1, s.z - fx * 1.1, time, wf, amp), yr = S.waveH(s.x - fz * 1.1, s.z + fx * 1.1, time, wf, amp);
    this.root.position.set(s.x, y * 0.85 + 0.05, s.z); this.root.rotation.set(0, s.h, 0);
    this.tilt.rotation.set(-Math.atan2(yb - ys, 5.2) * 0.8 - Math.min(0.06, s.v * 0.004), 0, -(s.heel || 0) * 0.9 + Math.atan2(yl - yr, 2.2) * 0.5);
    // angle de la grand-voile, ouverte au portant, bordée au près, côté sous le vent
    const twa = s.twa == null ? 90 : s.twa; const side = s.side || 1;
    const luffing = twa < S.BOAT.NOGO || s.brake;
    let target = -(luffing ? 0.05 : S.clamp((twa - 32) / 140, 0.08, 1) * 1.42) * side;
    if (s.brake && twa >= S.BOAT.NOGO) target = -1.45 * side;
    this.sailA += (target - this.sailA) * (1 - Math.exp(-dt * (Math.abs(target - this.sailA) > 1.2 ? 2.2 : 4)));
    this.boomG.rotation.y = this.sailA;
    this.flap += ((luffing ? 1 : 0) - this.flap) * (1 - Math.exp(-dt * 5));
    const camber = (0.55 + Math.min(0.5, (s.kn || 12) / 30)) * (1 - this.flap) * (this.sailA <= 0 ? 1 : -1);
    // grand-voile
    { const g = this.main.geometry; const { nu, nv } = g.userData; const P = g.attributes.position;
      for (let j = 0; j <= nv; j++) { const v = j / nv; const yy = BOOM_Y + v * (MAST_H - 0.6 - BOOM_Y + 0.5); const len = BOOM_L * (1 - v * 0.9);
        for (let i = 0; i <= nu; i++) { const u = i / nu; const fl = this.flap * Math.sin(this.t * 17 + u * 6 + v * 4) * 0.35 * u; const bulge = Math.sin(Math.PI * u) * camber * len * 0.16 + fl;
          P.setXYZ(j * (nu + 1) + i, bulge, yy + u * 0.12, -u * len); } }
      P.needsUpdate = true; g.computeVertexNormals(); }
    // foc, son point d'écoute suit la grand-voile
    { const g = this.jib.geometry; const { nu, nv } = g.userData; const P = g.attributes.position; const ja = -this.sailA * 0.62;
      const tack = [0, 0.75, 3.05], head = [0, MAST_H * 0.86, MAST_Z + 0.08]; const clew = [Math.sin(ja) * 2.4, 0.95, 3.05 - Math.cos(ja) * 2.55];
      for (let j = 0; j <= nv; j++) { const v = j / nv; const lx = tack[0] + (head[0] - tack[0]) * v, ly = tack[1] + (head[1] - tack[1]) * v, lz = tack[2] + (head[2] - tack[2]) * v;
        const ex = clew[0] + (head[0] - clew[0]) * v, ey = clew[1] + (head[1] - clew[1]) * v, ez = clew[2] + (head[2] - clew[2]) * v;
        for (let i = 0; i <= nu; i++) { const u = i / nu; const fl = this.flap * Math.sin(this.t * 19 + u * 5 + v * 3) * 0.3 * u; const b = Math.sin(Math.PI * u) * camber * 0.45 * (1 - v) + fl;
          P.setXYZ(j * (nu + 1) + i, lx + (ex - lx) * u + b, ly + (ey - ly) * u, lz + (ez - lz) * u); } }
      P.needsUpdate = true; g.computeVertexNormals(); }
    // spi
    this.spiS += ((s.spi || 0) - this.spiS) * (1 - Math.exp(-dt * 6));
    const sp = this.spiS; this.spi.visible = sp > 0.02; this.jib.visible = sp < 0.85;
    if (this.spi.visible) {
      const g = this.spiG; const { nu, nv } = g.userData; const P = g.attributes.position; const sw = side * 0.35 * (twa < 150 ? 1 : 0.4); const coll = s.broach ? 0.55 : 1;
      for (let j = 0; j <= nv; j++) { const v = j / nv; for (let i = 0; i <= nu; i++) { const u = i / nu; const a = (u - 0.5) * Math.PI * 1.15;
        const R = 2.75 * Math.sin(Math.PI * (0.08 + v * 0.84)) * (0.5 + 0.5 * sp) * coll; const H = 1.3 + v * (MAST_H - 0.7) * sp;
        const fl = (s.broach ? Math.sin(this.t * 14 + u * 7) * 0.4 : 0);
        P.setXYZ(j * (nu + 1) + i, Math.sin(a) * R + sw * R, H, 3.4 + Math.cos(a) * R * 0.95 * (0.35 + 0.65 * sp) + fl); } }
      P.needsUpdate = true; g.computeVertexNormals();
    }
    // sillage
    this.trailT += dt; if (this.trailT > 0.1) { this.trailT = 0; this.trail.unshift({ x: s.x - fx * 3.0, z: s.z - fz * 3.0, h: s.h, v: s.v }); if (this.trail.length > this.NW) this.trail.pop(); }
    const P = this.wake.geometry.attributes.position, K = this.wake.geometry.attributes.wk; const n = this.NW; this.wake.material.uniforms.uT.value = time;
    for (let i = 0; i < n; i++) {
      const p = i === 0 ? { x: s.x - fx * 2.6, z: s.z - fz * 2.6, h: s.h, v: s.v } : this.trail[Math.min(i - 1, this.trail.length - 1)] || { x: s.x, z: s.z, h: s.h, v: 0 };
      const age = i / (n - 1); const sp = Math.min(1, p.v / 7); const w = 1.1 + age * 7.5 * sp; const qx = Math.cos(p.h), qz = -Math.sin(p.h); const yy = 0.25 + S.waveH(p.x, p.z, time, wf, amp) * 0.85;
      P.setXYZ(i * 3, p.x + qx * w, yy, p.z + qz * w); P.setXYZ(i * 3 + 1, p.x, yy, p.z); P.setXYZ(i * 3 + 2, p.x - qx * w, yy, p.z - qz * w);
      const ag = age + (1 - sp) * 0.6; K.setXY(i * 3, 1, ag); K.setXY(i * 3 + 1, 0, ag); K.setXY(i * 3 + 2, -1, ag);
    }
    P.needsUpdate = true; K.needsUpdate = true;
    if (this.ring) this.ring.material.opacity = 0.18 + 0.12 * Math.sin(this.t * 3);
    if (this.tag && camPos) { const d = Math.hypot(camPos.x - s.x, camPos.z - s.z); const k = S.clamp(d / 45, 1, 4.5); this.tag.scale.set(7.2 * k, 2.0 * k, 1); this.tag.position.y = MAST_H + 2 + k * 1.2; }
  };
  BoatView.prototype.setLabel = function (text) { if (!this.tag) return; const old = this.tag; this.tag = label(text, this.color); this.tag.position.copy(old.position); this.root.add(this.tag); this.root.remove(old); old.material.map.dispose(); old.material.dispose(); };
  BoatView.prototype.dispose = function () {
    [this.root, this.wake].forEach((o) => { this.scene.remove(o); o.traverse((c) => { if (c.geometry) c.geometry.dispose(); if (c.material) { if (c.material.map) c.material.map.dispose(); c.material.dispose(); } }); });
  };
  window.GlBoats = { BoatView };
})();
