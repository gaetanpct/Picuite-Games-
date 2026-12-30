// ============================================================
// DEADLIGHT — Les motos, leurs pilotes et les murs de lumière qu'elles laissent derrière elles.
// La moto est dessinée par le code, avec ses roues lumineuses, ses lignes néon et son pilote couché sur le réservoir.
// ============================================================
(function () {
  const T = THREE; const P = DLSim.P; const G = DLGL; const U = G.U;
  const MAXPTS = 200; // cinq secondes de traînée au plus, à vingt points par seconde, avec de la marge
  const clampv = (v, a, b) => (v < a ? a : v > b ? b : v);

  function radialTex(soft) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(soft || 0.3, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(cv); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t;
  }
  function beamTex() {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const x = cv.getContext("2d");
    const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.35, "rgba(255,255,255,0.3)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 54); x.lineTo(256, 0); x.lineTo(256, 128); x.lineTo(0, 74); x.closePath(); x.fill();
    const m = x.createLinearGradient(0, 0, 0, 128); // adoucit les bords
    x.globalCompositeOperation = "destination-in"; m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(0.5, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = m; x.fillRect(0, 0, 256, 128);
    const t = new T.CanvasTexture(cv); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t;
  }
  const TEX = { glow: null, beam: null };
  // environnement de l'arène, une photo de tout le décor prise depuis le milieu, que le métal de la moto reflète. Elle est refaite à chaque arène.
  const ENV = { map: null };
  function makeEnv(renderer, scene, x, y, z) {
    try {
      if (ENV.map) { ENV.map.dispose(); ENV.map = null; }
      const RU = DLGL.RU; const k = RU.uReflK.value; RU.uReflK.value = 0;
      const rt = new T.WebGLCubeRenderTarget(128, { type: T.UnsignedByteType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
      const cc = new T.CubeCamera(1, 2600, rt); cc.position.set(x || 0, y || 5, z || 0); scene.add(cc); cc.update(renderer, scene); scene.remove(cc);
      const pm = new T.PMREMGenerator(renderer); ENV.map = pm.fromCubemap(rt.texture).texture; pm.dispose(); rt.dispose(); RU.uReflK.value = k;
      renderer.setRenderTarget(null);
    } catch (e) { ENV.map = null; }
    return ENV.map;
  }

  // ---------- la moto et son pilote ----------
  function bikeParts() {
    const dark = [], neon = [];
    const SUIT = 0x1a2238, METAL = 0x3b4668, TIRE = 0x06070c;
    // carénage, un profil extrudé aux courbes douces
    const sh = new T.Shape(); sh.moveTo(-1.1, 0.5); sh.quadraticCurveTo(-1.38, 0.86, -0.9, 1.03); sh.quadraticCurveTo(-0.2, 1.1, 0.35, 1.22); sh.quadraticCurveTo(0.95, 1.22, 1.3, 0.78); sh.quadraticCurveTo(1.46, 0.58, 1.15, 0.48); sh.lineTo(-0.3, 0.4); sh.quadraticCurveTo(-0.9, 0.38, -1.1, 0.5);
    const fair = new T.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.09, bevelSegments: 3, curveSegments: 10 }); fair.translate(0, 0, -0.18);
    dark.push({ geo: fair, m: G.mat4(), c: METAL });
    // sous-caisse sombre et bras oscillant
    dark.push({ geo: new T.BoxGeometry(1.5, 0.14, 0.5), m: G.mat4(0.05, 0.36, 0), c: 0x0a0d18 });
    [-1, 1].forEach((s) => { dark.push({ geo: new T.BoxGeometry(1.15, 0.06, 0.07), m: G.mat4(-0.6, 0.55, s * 0.27, 0, 0, 0.0), c: METAL }); const fk = new T.CylinderGeometry(0.035, 0.035, 0.95, 6); dark.push({ geo: fk, m: G.mat4(1.1, 0.88, s * 0.2, 0, 0, 0.32), c: 0x2a3350 }); });
    // pilote couché vers l'avant
    const torso = new T.CapsuleGeometry(0.2, 0.46, 4, 8); dark.push({ geo: torso, m: G.mat4(0.12, 1.42, 0, 0, 0, -1.12), c: SUIT });
    const helm = new T.SphereGeometry(0.2, 14, 10); dark.push({ geo: helm, m: G.mat4(0.62, 1.55, 0, 0, 0, 0, 1.12, 0.95, 0.95), c: 0x0b0e1a });
    [-1, 1].forEach((s) => {
      const arm = new T.CapsuleGeometry(0.07, 0.5, 3, 6); dark.push({ geo: arm, m: G.mat4(0.62, 1.3, s * 0.27, 0, 0, -1.05), c: SUIT });
      const leg = new T.CapsuleGeometry(0.09, 0.52, 3, 6); dark.push({ geo: leg, m: G.mat4(-0.3, 0.92, s * 0.26, 0, 0, 0.85), c: SUIT });
      const bar = new T.CylinderGeometry(0.03, 0.03, 0.28, 6); dark.push({ geo: bar, m: G.mat4(0.86, 1.15, s * 0.3, Math.PI / 2, 0, 0), c: 0x2a3350 });
    });
    // lignes néon sur le carénage, le pilote et l'arrière
    const tube = (pts, z, r) => { const cu = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, z))); return new T.TubeGeometry(cu, 28, r, 5, false); };
    [-1, 1].forEach((s) => {
      neon.push({ geo: tube([[-1.28, 0.74], [-0.95, 1.06], [-0.3, 1.14], [0.3, 1.27], [0.9, 1.26], [1.32, 0.86]], s * 0.285, 0.026), m: G.mat4(), c: 1 });
      neon.push({ geo: tube([[-1.05, 0.5], [-0.2, 0.43], [0.5, 0.45], [1.2, 0.52]], s * 0.285, 0.022), m: G.mat4(), c: 1 });
      neon.push({ geo: tube([[-0.25, 1.1], [0.15, 1.55], [0.5, 1.68]], s * 0.2, 0.02), m: G.mat4(), c: 1 });
    });
    neon.push({ geo: new T.BoxGeometry(0.1, 0.1, 0.5), m: G.mat4(-1.42, 0.82, 0, 0, 0, 0.5), c: 1 });
    neon.push({ geo: new T.BoxGeometry(0.1, 0.16, 0.36), m: G.mat4(1.43, 0.66, 0), c: 0xffffff });
    neon.push({ geo: new T.BoxGeometry(0.14, 0.09, 0.3), m: G.mat4(0.78, 1.6, 0), c: 0xffffff });
    return { dark, neon };
  }
  function wheelParts(wide) {
    const tire = new T.TorusGeometry(0.42, 0.13, 8, 26); const dark = [{ geo: tire, m: G.mat4(0, 0, 0, 0, 0, 0, 1, 1, wide ? 1.55 : 1), c: 0x06070c }];
    const neon = [{ geo: new T.TorusGeometry(0.4, 0.034, 6, 28), m: G.mat4(0, 0, wide ? 0.13 : 0.1), c: 1 }, { geo: new T.TorusGeometry(0.4, 0.034, 6, 28), m: G.mat4(0, 0, wide ? -0.13 : -0.1), c: 1 }, { geo: new T.CylinderGeometry(0.07, 0.07, 0.3, 8), m: G.mat4(0, 0, 0, Math.PI / 2, 0, 0), c: 1 }];
    for (let i = 0; i < 3; i++) neon.push({ geo: new T.BoxGeometry(0.78, 0.035, 0.035), m: G.mat4(0, 0, 0, 0, 0, i * Math.PI / 3), c: 1 });
    return { dark, neon };
  }

  function Bike(scene, hex) {
    this.color = new T.Color(hex); this.g = new T.Group(); this.lean = 0; this.pitch = 0; this.spin = 0; this.flick = Math.random() * 10; this.scene = scene;
    if (!TEX.glow) { TEX.glow = radialTex(0.25); TEX.beam = beamTex(); }
    const C = this.color; const bright = C.clone().lerp(new T.Color(1, 1, 1), 0.25);
    const tint = (parts) => parts.map((p) => ({ geo: p.geo, m: p.m, c: p.c === 1 ? bright : new T.Color(p.c).lerp(C, 0.16) }));
    const bp = bikeParts(); const body = new T.Group();
    const dm = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.72, roughness: 0.3, envMap: ENV.map, envMapIntensity: 1.35, emissive: C.clone().multiplyScalar(0.06) });
    // un liseré de lumière sur les bords de la carrosserie, comme si les néons de la moto l'éclairaient de près
    dm.onBeforeCompile = (sh) => { sh.uniforms.rimC = { value: bright }; sh.fragmentShader = "uniform vec3 rimC;\n" + sh.fragmentShader.replace("#include <output_fragment>", "{ float rm = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6); outgoingLight += rimC * rm * 0.62; }\n#include <output_fragment>"); }; dm.customProgramCacheKey = () => "dlrim"; const nm = new T.MeshBasicMaterial({ vertexColors: true });
    const dg = G.merge(tint(bp.dark)), ng = G.merge(tint(bp.neon)); this.geos = [dg, ng];
    body.add(new T.Mesh(dg, dm), new T.Mesh(ng, nm));
    this.wheels = [];
    [[1.05, true], [-1.0, false]].forEach(([x, f]) => {
      const w = new T.Group(); const wp = wheelParts(!f); const wd = G.merge(tint(wp.dark)), wn = G.merge(tint(wp.neon)); this.geos.push(wd, wn);
      w.add(new T.Mesh(wd, new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.3, roughness: 0.62, envMap: ENV.map, envMapIntensity: 0.9 })), new T.Mesh(wn, nm));
      const disc = new T.Mesh(new T.CircleGeometry(0.4, 28), new T.MeshBasicMaterial({ color: C, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); w.add(disc); this.geos.push(disc.geometry);
      w.position.set(x, 0.55, 0); body.add(w); this.wheels.push(w);
    });
    this.body = body; this.g.add(body); this.dm = dm; this.nm = nm;
    // faisceau du phare, lueur sous la moto et flamme de boost, dans le repère de la moto mais sans l'inclinaison
    this.fx = new T.Group();
    const beam = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: TEX.beam, color: C.clone().lerp(new T.Color(1, 1, 1), 0.55), transparent: true, opacity: 0.4, blending: T.AdditiveBlending, depthWrite: false })); beam.rotation.x = -Math.PI / 2; beam.layers.set(1); beam.scale.set(20, 7, 1); beam.position.set(11.8, 0.07, 0); beam.renderOrder = 2; this.beam = beam; this.fx.add(beam);
    const under = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: TEX.glow, color: C, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false })); under.rotation.x = -Math.PI / 2; under.layers.set(1); under.scale.set(7.5, 4.6, 1); under.position.set(0, 0.06, 0); under.renderOrder = 2; this.under = under; this.fx.add(under);
    const flame = new T.Mesh(new T.ConeGeometry(0.3, 2.6, 10, 1, true), new T.MeshBasicMaterial({ color: C.clone().lerp(new T.Color(1, 1, 1), 0.5), transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); flame.rotation.z = Math.PI / 2; flame.position.set(-2.9, 0.62, 0); flame.visible = false; this.flame = flame; this.fx.add(flame);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: TEX.glow, color: C, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.8 })); halo.scale.set(3.2, 3.2, 1); halo.position.set(0, 0.9, 0); halo.material.opacity = 0.0; halo.visible = false; this.halo = halo; this.fx.add(halo);
    this.g.add(this.fx); this.mats = [dm, nm, beam.material, under.material, flame.material, halo.material]; this.geos.push(beam.geometry, under.geometry, flame.geometry);
    // matières de la moto qui deviennent translucides en mode fantôme
    this.fade = []; body.traverse((o) => { if (o.material && this.fade.indexOf(o.material) < 0) this.fade.push(o.material); }); this.ghost = false;
    // bulle du bouclier
    const sg = new T.SphereGeometry(1, 22, 14); const sm = new T.MeshBasicMaterial({ color: 0x2ee6ff, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    this.shield = new T.Mesh(sg, sm); this.shield.scale.set(2.3, 1.55, 1.35); this.shield.position.set(0, 0.95, 0); this.shield.visible = false; this.g.add(this.shield); this.geos.push(sg); this.mats.push(sm);
    scene.add(this.g);
  }
  Bike.prototype.set = function (s, dt, show, speedLines) {
    this.g.visible = show !== false; if (!this.g.visible) return;
    this.g.position.set(s.x, s.y, s.z); this.g.rotation.y = -s.h;
    const tl = clampv(-s.w * 0.2, -0.78, 0.78) * (s.air ? 0.4 : 1);
    this.lean += (tl - this.lean) * Math.min(1, dt * 9);
    const tp = s.air ? clampv(-s.vy * 0.028, -0.5, 0.5) : clampv(-(s.vyg || 0) * 0.02, -0.34, 0.34);
    this.pitch += (tp - this.pitch) * Math.min(1, dt * 8);
    // la moto s'incline autour de son axe, le faisceau et la lueur restent à plat sur le sol
    this.body.rotation.x = this.lean; this.body.rotation.z = this.pitch;
    this.spin += s.sp * dt / 0.55; this.wheels.forEach((w) => { w.rotation.z = -this.spin; });
    this.flick += dt; const bo = s.bst > 0; this.flame.visible = bo; if (bo) { this.flame.scale.set(1 + 0.35 * Math.sin(this.flick * 70), 1 + 0.2 * Math.sin(this.flick * 53), 1); }
     this.beam.scale.set(bo ? 30 : 22, bo ? 9 : 8, 1); this.beam.material.opacity = s.air ? 0.1 : bo ? 0.6 : 0.4;
    this.under.material.opacity = s.air ? 0.3 : 0.7; this.under.scale.set(7.5 + (bo ? 2 : 0), 4.6, 1);
    // fantôme, la moto devient translucide et clignote quand il reste moins d'une seconde. Bouclier, une bulle qui respire.
    const gh = s.gh > 0; if (gh !== this.ghost) { this.ghost = gh; this.fade.forEach((m) => { m.transparent = gh; m.opacity = 1; m.needsUpdate = true; }); }
    if (gh) { const o = s.gh < 1 ? (Math.sin(this.flick * 26) > 0 ? 0.55 : 0.16) : 0.3 + 0.06 * Math.sin(this.flick * 9); this.fade.forEach((m) => { m.opacity = o; }); }
    const sh = s.sh > 0; this.shield.visible = sh; if (sh) { const k = 1 + 0.04 * Math.sin(this.flick * 6); this.shield.scale.set(2.3 * k, 1.55 * k, 1.35 * k); this.shield.material.opacity = 0.16 + 0.07 * Math.sin(this.flick * 5); }
    void speedLines;
  };
  Bike.prototype.dispose = function (scene) {
    scene.remove(this.g); this.geos.forEach((g) => g.dispose()); this.mats.forEach((m) => m.dispose()); this.g.traverse((o) => { if (o.material && o.material.dispose) o.material.dispose(); });
  };

  // ---------- le mur de lumière ----------
  const TR_VS = `${G.FOG_VS_DECL} attribute vec3 aT; varying vec3 vT; void main(){ ${G.FOG_VS_BODY} vT = aT; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const TR_FS = `${G.FOG_FS_DECL} uniform vec3 uCol; uniform vec3 uHot; varying vec3 vT;
    void main(){
      float v = vT.y; float fade = vT.z; float s = vT.x;
      float rimB = pow(1.0 - v, 7.0), rimT = pow(v, 9.0);
      // plasma, des filaments qui montent et ondulent dans le mur
      float w1 = sin(s * 1.7 - uTime * 2.6 + sin(s * 0.6 + uTime) * 1.6), w2 = sin(s * 2.9 + uTime * 3.4 + v * 4.0); float fil = pow(1.0 - abs(v - 0.5 - 0.3 * w1), 14.0) * 0.34 + pow(1.0 - abs(v - 0.46 - 0.22 * w2), 20.0) * 0.26;
      float body = 0.11 + 0.04 * sin(s * 0.9 - uTime * 3.0) + fil * smoothstep(90.0, 20.0, vDist);
      float diag = smoothstep(0.07, 0.0, abs(fract(s / 2.4 + v * 0.8) - 0.5)) * 0.12;
      float pulse = pow(0.5 + 0.5 * sin(s * 0.28 - uTime * 7.0), 8.0) * 0.28 * (0.4 + v);
      vec3 c = uCol * (body + diag + pulse + rimB * 0.8) + uHot * (rimT * 1.05 + rimB * 0.12);
      c *= fade * (1.0 - fogK()) * (0.3 + 0.7 * smoothstep(1.0, 11.0, vDist)); gl_FragColor = vec4(c, 1.0); }`;
  const TF_VS = `${G.FOG_VS_DECL} attribute vec2 aT; varying vec2 vT; void main(){ ${G.FOG_VS_BODY} vT = aT; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const TF_FS = `${G.FOG_FS_DECL} uniform vec3 uCol; varying vec2 vT;
    void main(){ float a = 1.0 - abs(vT.x); a = a * a * a; float core = pow(1.0 - abs(vT.x), 12.0); vec3 c = uCol * (a * 0.32 + core * 0.3) * vT.y; c *= (1.0 - fogK()); gl_FragColor = vec4(c, 1.0); }`;

  function Trail(scene, hex) {
    this.scene = scene; this.color = new T.Color(hex); this.hot = this.color.clone().lerp(new T.Color(1, 1, 1), 0.6);
    const mkGeo = (rows, comps) => {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(MAXPTS * rows * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("aT", new T.BufferAttribute(new Float32Array(MAXPTS * rows * comps), comps).setUsage(T.DynamicDrawUsage));
      const idx = []; for (let i = 0; i < MAXPTS - 1; i++) for (let r = 0; r < rows - 1; r++) { const a = i * rows + r, b = (i + 1) * rows + r; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      g.setIndex(idx); g.setDrawRange(0, 0); return g;
    };
    const common = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false };
    const u = (extra) => Object.assign({ uTime: U.uTime, uFogC: U.uFogC, uFogD: U.uFogD, uFocus: U.uFocus }, extra);
    this.wall = new T.Mesh(mkGeo(3, 3), new T.ShaderMaterial(Object.assign({ vertexShader: TR_VS, fragmentShader: TR_FS, uniforms: u({ uCol: { value: this.color }, uHot: { value: this.hot } }) }, common)));
    this.flow = new T.Mesh(mkGeo(3, 2), new T.ShaderMaterial(Object.assign({ vertexShader: TF_VS, fragmentShader: TF_FS, uniforms: u({ uCol: { value: this.color } }) }, common)));
    [this.wall, this.flow].forEach((m) => { m.frustumCulled = false; m.renderOrder = 3; scene.add(m); }); this.flow.layers.set(1); this.n = 0;
  }
  // pts, liste de {x,z,y,tk}. head, position de la moto. now, pas courant. life, durée en pas.
  Trail.prototype.update = function (pts, head, now, life) {
    const fade = 100; let q = 0, s = 0, px = 0, pz = 0, first = true; const hw = 1.5;
    const wp = this.wall.geometry.attributes.position.array, wt = this.wall.geometry.attributes.aT.array, fp = this.flow.geometry.attributes.position.array, ft = this.flow.geometry.attributes.aT.array;
    const push = (x, y, z, f, dx, dz) => {
      if (q >= MAXPTS) return; if (!first) s += Math.hypot(x - px, z - pz); first = false; px = x; pz = z; const h = P.TH * (0.25 + 0.75 * f); const o = q * 9, o2 = q * 6;
      wp[o] = x; wp[o + 1] = y + 0.05; wp[o + 2] = z; wp[o + 3] = x; wp[o + 4] = y + 0.05 + h * 0.5; wp[o + 5] = z; wp[o + 6] = x; wp[o + 7] = y + 0.05 + h; wp[o + 8] = z;
      wt[o] = s; wt[o + 1] = 0; wt[o + 2] = f; wt[o + 3] = s; wt[o + 4] = 0.5; wt[o + 5] = f; wt[o + 6] = s; wt[o + 7] = 1; wt[o + 8] = f;
      const nx = -dz, nz = dx; const k = q * 9; const yy = y + 0.04;
      fp[k] = x + nx * hw; fp[k + 1] = yy; fp[k + 2] = z + nz * hw; fp[k + 3] = x; fp[k + 4] = yy; fp[k + 5] = z; fp[k + 6] = x - nx * hw; fp[k + 7] = yy; fp[k + 8] = z - nz * hw;
      ft[o2] = -1; ft[o2 + 1] = f; ft[o2 + 2] = 0; ft[o2 + 3] = f; ft[o2 + 4] = 1; ft[o2 + 5] = f; q++;
    };
    let ldx = 1, ldz = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]; const left = life - (now - p.tk); if (left <= 0) continue; const nx = pts[i + 1] || head; if (nx) { const dx = nx.x - p.x, dz = nx.z - p.z, l = Math.hypot(dx, dz) || 1; ldx = dx / l; ldz = dz / l; }
      push(p.x, p.y, p.z, Math.min(1, left / fade), ldx, ldz);
    }
    if (head && pts.length) push(head.x, head.y, head.z, 1, ldx, ldz);
    // on n'envoie à la carte graphique que la partie utilisée des tableaux
    [this.wall, this.flow].forEach((m) => { const A = m.geometry.attributes; [A.position, A.aT].forEach((a) => { a.updateRange.count = q * 3 * a.itemSize; a.needsUpdate = q > 0; }); m.visible = q > 1; });
    const dr = Math.max(0, q - 1) * 12; this.wall.geometry.setDrawRange(0, dr); this.flow.geometry.setDrawRange(0, dr); this.n = q;
  };
  Trail.prototype.dispose = function (scene) { [this.wall, this.flow].forEach((m) => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); };

  // ---------- gomme brûlée ----------
  // Quand une moto tourne fort, atterrit ou part en turbo, ses roues laissent au sol une trace incandescente qui refroidit en trois secondes. Toutes les traces tiennent dans un seul dessin.
  const BN = 900;
  function Burn(scene) {
    const g = new T.BufferGeometry(); this.pos = new Float32Array(BN * 12); this.dat = new Float32Array(BN * 16); this.col = new Float32Array(BN * 12); this.head = 0; this.lo = 1e9; this.hi = -1; this.last = {};
    const ix = new Uint16Array(BN * 6); for (let i = 0; i < BN; i++) { const a = i * 4; ix.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], i * 6); }
    [["position", this.pos, 3], ["aD", this.dat, 4], ["aCol", this.col, 3]].forEach(([k, a, z]) => g.setAttribute(k, new T.BufferAttribute(a, z).setUsage(T.DynamicDrawUsage))); g.setIndex(new T.BufferAttribute(ix, 1)); g.setDrawRange(0, 0);
    // aD, bord du ruban de -1 à 1, distance parcourue, heure de naissance, intensité
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: { uTime: U.uTime, uFogC: U.uFogC, uFogD: U.uFogD, uFocus: U.uFocus }, extensions: { derivatives: true },
      vertexShader: `${G.FOG_VS_DECL} attribute vec4 aD; attribute vec3 aCol; varying vec4 vD; varying vec3 vC; void main(){ ${G.FOG_VS_BODY} vD = aD; vC = aCol; gl_Position = projectionMatrix * viewMatrix * wp; gl_Position.z -= 0.00004 * gl_Position.w; }`,
      fragmentShader: `${G.FOG_FS_DECL} varying vec4 vD; varying vec3 vC; void main(){ float a = uTime - vD.z; if (a < 0.0 || a > 3.2) discard; float e = 1.0 - abs(vD.x); float edge = smoothstep(0.0, 0.3, e); float tr = 0.55 + 0.45 * step(0.3, fract(vD.y * 3.2 + abs(vD.x) * 0.5)) * step(0.16, abs(fract(vD.x * 1.5 + 0.5) - 0.5) * 2.0);
        float hot = exp(-a * 5.0), warm = exp(-a * 1.15); vec3 c = mix(vC, vec3(1.0, 0.92, 0.8), hot * 0.8) * (hot * 1.1 + warm * 0.5); gl_FragColor = vec4(c * edge * tr * vD.w * (1.0 - smoothstep(2.3, 3.2, a)) * (1.0 - fogK()), 1.0); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.layers.set(1); scene.add(this.m); this.scene = scene;
  }
  // k, intensité de 0 à 1
  Burn.prototype.lay = function (id, d, color, k) {
    const t = U.uTime.value, L = this.last[id] || (this.last[id] = [null, null]); if (k < 0.05 || d.air) { L[0] = L[1] = null; return; }
    const fx = Math.cos(d.h), fz = Math.sin(d.h);
    [-1.0, 1.05].forEach((o, w) => {
      const x = d.x + fx * o, z = d.z + fz * o, y = d.y + 0.05, q = L[w]; if (!q) { L[w] = { x, z, y, v: 0, k: 0 }; return; } const mx = x - q.x, mz = z - q.z, ml = Math.hypot(mx, mz); if (ml < 0.55) return; if (ml > 6) { L[w] = null; return; }
      const hw = w ? 0.13 : 0.2, ux = -mz / ml * hw, uz = mx / ml * hw; const e = { x, z, y, v: q.v + ml, k: k * (w ? 0.6 : 1), l: [x - ux, y, z - uz], r: [x + ux, y, z + uz] }; if (!q.l) { q.l = [q.x - ux, q.y, q.z - uz]; q.r = [q.x + ux, q.y, q.z + uz]; }
      const s = this.head % BN; this.head++; this.lo = Math.min(this.lo, s); this.hi = Math.max(this.hi, s); [q.l, q.r, e.l, e.r].forEach((P0, j) => { this.pos.set(P0, s * 12 + j * 3); const f = j < 2 ? q : e; this.dat.set([j % 2 ? 1 : -1, f.v, t, f.k], s * 16 + j * 4); this.col.set([color.r, color.g, color.b], s * 12 + j * 3); }); L[w] = e;
    });
  };
  Burn.prototype.flush = function () { if (this.hi < 0) return; const n = this.hi - this.lo + 1, g = this.m.geometry; [["position", 12], ["aD", 16], ["aCol", 12]].forEach(([k, z]) => { const a = g.attributes[k]; a.updateRange.offset = this.lo * z; a.updateRange.count = n * z; a.needsUpdate = true; }); g.setDrawRange(0, Math.min(this.head, BN) * 6); this.lo = 1e9; this.hi = -1; };
  Burn.prototype.dispose = function () { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); };

  window.DLBike = { Burn, Bike, Trail, radialTex, makeEnv, env: ENV };
})();
