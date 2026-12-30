// ============================================================
// DEADLIGHT — Outils graphiques partagés. Brouillard commun, fusion de géométries, et post-traitement avec halo lumineux (bloom).
// Tout est écrit ici, rien n'est chargé depuis l'extérieur. Si le navigateur refuse le post-traitement, le jeu s'affiche sans halo.
// ============================================================
(function () {
  const T = THREE;
  // valeurs partagées par tous les matériaux maison
  const U = { uTime: { value: 0 }, uFogC: { value: new T.Color(0x07112b) }, uFogD: { value: 0.0034 }, uFocus: { value: new T.Vector3() } };
  // reflexion du sol, partagee entre le sol et la passe miroir
  const RU = { tRefl: { value: null }, uReflM: { value: new T.Matrix4() }, uReflK: { value: 0 } };

  const HASH = `float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash31(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }`;
  const FOG_VS_DECL = `varying vec3 vWorld;`;
  const FOG_VS_BODY = `vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz;`;
  const FOG_FS_DECL = `varying vec3 vWorld;
#define vDist length(vWorld - cameraPosition)
 uniform float uTime; uniform vec3 uFogC; uniform float uFogD; uniform vec3 uFocus;
float fogK(){ float x = vDist * uFogD; return 1.0 - exp(-x * x); }`;

  // fusionne une liste de pièces { geo, m (matrice), c (couleur) } en une seule géométrie non indexée, avec couleurs par sommet
  function merge(parts) {
    let n = 0; const gs = parts.map((p) => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; n += g.attributes.position.count; return g; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    const v = new T.Vector3(), nm = new T.Matrix3();
    parts.forEach((p, k) => {
      const g = gs[k]; const pa = g.attributes.position, na = g.attributes.normal; const m = p.m || new T.Matrix4(); nm.getNormalMatrix(m); const c = p.c ? new T.Color(p.c) : new T.Color(1, 1, 1);
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i).applyMatrix4(m); pos[(o + i) * 3] = v.x; pos[(o + i) * 3 + 1] = v.y; pos[(o + i) * 3 + 2] = v.z;
        if (na) { v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor[(o + i) * 3] = v.x; nor[(o + i) * 3 + 1] = v.y; nor[(o + i) * 3 + 2] = v.z; }
        col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b;
      }
      o += pa.count; if (g !== p.geo) g.dispose();
    });
    const out = new T.BufferGeometry(); out.setAttribute("position", new T.BufferAttribute(pos, 3)); out.setAttribute("normal", new T.BufferAttribute(nor, 3)); out.setAttribute("color", new T.BufferAttribute(col, 3)); return out;
  }
  const mat4 = (x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new T.Matrix4(); m.compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz)); return m; };

  // ---------- post-traitement ----------
  const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  function Post(renderer, quality) {
    this.r = renderer; this.ok = false; this.q = quality; this.size = [0, 0];
    try {
      const gl2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
      const base = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: T.UnsignedByteType, depthBuffer: false, stencilBuffer: false };
      this.rt = new T.WebGLRenderTarget(4, 4, Object.assign({}, base, { depthBuffer: true, samples: gl2 ? (quality === "high" ? 4 : 0) : 0 }));
      this.lv = [0, 1, 2].map(() => ({ a: new T.WebGLRenderTarget(4, 4, base), b: new T.WebGLRenderTarget(4, 4, base) }));
      const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial()); quad.frustumCulled = false; this.quad = quad; this.sc = new T.Scene(); this.sc.add(quad); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const mk = (fs, uni) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: uni, depthTest: false, depthWrite: false });
      this.mBright = mk(`varying vec2 vUv; uniform sampler2D t; uniform float thr; void main(){ vec3 c = texture2D(t, vUv).rgb; float m = max(c.r, max(c.g, c.b)); float k = smoothstep(thr, thr + 0.28, m); gl_FragColor = vec4(c * k, 1.0); }`, { t: { value: null }, thr: { value: 0.62 } });
      this.mCopy = mk(`varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); }`, { t: { value: null } });
      this.mBlur = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.2270270270;
        c += (texture2D(t, vUv + d * 1.3846153846).rgb + texture2D(t, vUv - d * 1.3846153846).rgb) * 0.3162162162;
        c += (texture2D(t, vUv + d * 3.2307692308).rgb + texture2D(t, vUv - d * 3.2307692308).rgb) * 0.0702702703; gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, d: { value: new T.Vector2() } });
      this.mStreak = mk(`varying vec2 vUv; uniform sampler2D t; void main(){ vec3 s = vec3(0.0); for (int i = -6; i <= 6; i++) { float f = float(i); s += texture2D(t, vUv + vec2(f * 0.011, 0.0)).rgb * (1.0 - abs(f) / 7.0); } gl_FragColor = vec4(s / 8.0, 1.0); }`, { t: { value: null } });
      this.mComp = mk(`varying vec2 vUv; uniform sampler2D tS, t1, t2, t3, t4; uniform float uBloom, uVig, uAb, uRad, uDead, uTime, uFlash; uniform vec2 uRes;
        float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        void main(){
          vec2 d = vUv - 0.5; float r2 = dot(d, d);
          float ab = uAb * r2; vec3 c;
          c.r = texture2D(tS, vUv + d * ab).r; c.g = texture2D(tS, vUv).g; c.b = texture2D(tS, vUv - d * ab).b;
          if (uRad > 0.002) { vec3 acc = c; for (int i = 1; i < 5; i++) { acc += texture2D(tS, vUv - d * uRad * 0.045 * float(i)).rgb; } c = mix(c, acc * 0.2, clamp(r2 * 5.0, 0.0, 0.9)); }
          vec3 b = texture2D(t1, vUv).rgb * 0.55 + texture2D(t2, vUv).rgb * 0.75 + texture2D(t3, vUv).rgb * 1.0;
          c += b * uBloom * (1.0 - 0.62 * smoothstep(0.45, 1.0, dot(c, vec3(0.299, 0.587, 0.114))));
          // halo horizontal de type cinéma, très doux, qui étire les lumières les plus vives
          c += texture2D(t4, vUv).rgb * 8.0 * vec3(0.5, 0.8, 1.0) * 0.07 * uBloom;
          vec3 hi = max(c - 0.8, 0.0); c = min(c, vec3(0.8)) + 0.2 * (1.0 - exp(-hi / 0.2)); c = c + (c * c * (3.0 - 2.0 * c) - c) * 0.2;
          c *= 1.0 - uVig * smoothstep(0.18, 0.62, r2 * 1.6);
          float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(c * vec3(0.95, 0.985, 1.06), c * vec3(1.04, 1.0, 0.97), smoothstep(0.15, 0.7, l)); c = mix(c, vec3(l) * vec3(1.0, 0.55, 0.5), uDead);
          c += uFlash * vec3(1.0, 0.95, 0.9);
          c += (h21(vUv * uRes + fract(uTime) * 37.0) - 0.5) / 160.0;
          gl_FragColor = vec4(c, 1.0); }`, { tS: { value: null }, t1: { value: null }, t2: { value: null }, t3: { value: null }, t4: { value: null }, uBloom: { value: 0.9 }, uVig: { value: 0.35 }, uAb: { value: 0.0 }, uRad: { value: 0 }, uDead: { value: 0 }, uTime: { value: 0 }, uFlash: { value: 0 }, uRes: { value: new T.Vector2(1, 1) } });
      this.ok = true;
    } catch (e) { this.ok = false; this.err = e; }
    this.par = { bloom: 0.9, vig: 0.35, ab: 0, rad: 0, dead: 0, flash: 0, thr: 0.62 };
  }
  Post.prototype.resize = function (w, h, pr) {
    if (!this.ok) return; const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr)); if (W === this.size[0] && H === this.size[1]) return; this.size = [W, H];
    this.rt.setSize(W, H); let lw = W, lh = H;
    this.lv.forEach((l) => { lw = Math.max(2, Math.floor(lw / 2)); lh = Math.max(2, Math.floor(lh / 2)); l.a.setSize(lw, lh); l.b.setSize(lw, lh); l.w = lw; l.h = lh; });
    this.mComp.uniforms.uRes.value.set(W, H);
  };
  Post.prototype.pass = function (mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.sc, this.cam); };
  // dessine la scène avec ses effets. En cas d'échec le jeu bascule seul sur l'affichage direct.
  Post.prototype.render = function (scene, cam, time) {
    if (!this.ok) { this.r.setRenderTarget(null); this.r.render(scene, cam); return; }
    try {
      const r = this.r, P = this.par;
      r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
      this.mBright.uniforms.t.value = this.rt.texture; this.mBright.uniforms.thr.value = P.thr; this.pass(this.mBright, this.lv[0].a);
      for (let i = 0; i < 3; i++) {
        const l = this.lv[i];
        if (i > 0) { this.mCopy.uniforms.t.value = this.lv[i - 1].a.texture; this.pass(this.mCopy, l.a); }
        for (let k = 0; k < (i ? 2 : 1); k++) {
          this.mBlur.uniforms.t.value = l.a.texture; this.mBlur.uniforms.d.value.set(1.5 / l.w, 0); this.pass(this.mBlur, l.b);
          this.mBlur.uniforms.t.value = l.b.texture; this.mBlur.uniforms.d.value.set(0, 1.5 / l.h); this.pass(this.mBlur, l.a);
        }
      }
      { const l = this.lv[2]; this.mStreak.uniforms.t.value = l.a.texture; this.pass(this.mStreak, l.b); }
      const u = this.mComp.uniforms; u.t4.value = this.lv[2].b.texture; u.tS.value = this.rt.texture; u.t1.value = this.lv[0].a.texture; u.t2.value = this.lv[1].a.texture; u.t3.value = this.lv[2].a.texture;
      u.uBloom.value = P.bloom; u.uVig.value = P.vig; u.uAb.value = P.ab; u.uRad.value = P.rad; u.uDead.value = P.dead; u.uFlash.value = P.flash; u.uTime.value = time || 0;
      this.pass(this.mComp, null);
    } catch (e) { this.ok = false; this.err = e; try { this.r.setRenderTarget(null); } catch (e2) {} }
  };
  Post.prototype.dispose = function () { if (!this.rt) return; this.rt.dispose(); this.lv.forEach((l) => { l.a.dispose(); l.b.dispose(); }); [this.mBright, this.mCopy, this.mBlur, this.mStreak, this.mComp].forEach((m) => m && m.dispose()); this.quad.geometry.dispose(); };

  // ---------- reflexion du sol ----------
  // Une camera miroir sous le sol dessine le decor a l'envers dans une petite texture, que le sol relit avec un effet de brillance plus fort aux angles rasants.
  // Les objets posés a plat sur le sol (lueurs, anneaux) sont sur la couche 1, que la camera miroir ne voit pas, pour ne pas etre comptes deux fois.
  function Refl(renderer, quality) {
    this.r = renderer; this.ok = false; this.off = false; this.k = 0; this.scale = quality === "high" ? 0.5 : 0.34; this.size = [0, 0];
    try {
      this.rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: T.UnsignedByteType, depthBuffer: true, stencilBuffer: false });
      this.cam = new T.PerspectiveCamera(); this.tm = new T.Matrix4(); this.v1 = new T.Vector3(); this.v2 = new T.Vector3(); this.v3 = new T.Vector3(); this.pl = new T.Plane(); this.q = new T.Vector4(); this.cp = new T.Vector4();
      RU.tRefl.value = this.rt.texture; this.ok = true;
    } catch (e) { this.ok = false; this.err = e; }
  }
  Refl.prototype.resize = function (w, h, pr) {
    if (!this.ok) return; const W = Math.max(8, Math.floor(w * pr * this.scale)), H = Math.max(8, Math.floor(h * pr * this.scale)); if (W === this.size[0] && H === this.size[1]) return; this.size = [W, H]; this.rt.setSize(W, H);
  };
  // dessine la reflexion pour cette image. Rend faux si elle n'a pas pu etre faite, le sol retombe alors sur son aspect mat.
  Refl.prototype.run = function (scene, cam, floor) {
    const want = this.ok && !this.off && !!floor && cam.position.y > 0.3;
    this.k += ((want ? 1 : 0) - this.k) * 0.25; if (!want && this.k < 0.01) this.k = 0; RU.uReflK.value = this.k; if (!want) return false;
    try {
      RU.tRefl.value = this.rt.texture;
      const r = this.r, vc = this.cam, p = this.v1, d = this.v2, u = this.v3;
      cam.updateMatrixWorld(); p.setFromMatrixPosition(cam.matrixWorld); d.set(0, 0, -1).transformDirection(cam.matrixWorld); u.set(0, 1, 0).transformDirection(cam.matrixWorld);
      vc.position.set(p.x, -p.y, p.z); vc.up.set(u.x, -u.y, u.z); vc.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z);
      vc.fov = cam.fov; vc.aspect = cam.aspect; vc.near = cam.near; vc.far = cam.far; vc.updateProjectionMatrix(); vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
      // matrice de lecture dans la texture, calculee avant la coupe oblique
      this.tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); this.tm.multiply(vc.projectionMatrix); this.tm.multiply(vc.matrixWorldInverse); RU.uReflM.value.copy(this.tm);
      // coupe oblique, tout ce qui est sous le sol disparait de la reflexion
      this.pl.set(new T.Vector3(0, 1, 0), 0); this.pl.applyMatrix4(vc.matrixWorldInverse); const c = this.cp.set(this.pl.normal.x, this.pl.normal.y, this.pl.normal.z, this.pl.constant);
      const pm = vc.projectionMatrix, e = pm.elements, q = this.q; q.x = (Math.sign(c.x) + e[8]) / e[0]; q.y = (Math.sign(c.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14];
      c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1 - 0.003; e[14] = c.w;
      const keep = r.getRenderTarget(); floor.visible = false; r.setRenderTarget(this.rt); r.clear(); r.render(scene, vc); floor.visible = true; r.setRenderTarget(keep);
      return true;
    } catch (e) { this.ok = false; this.err = e; try { floor.visible = true; this.r.setRenderTarget(null); } catch (e2) {} RU.uReflK.value = 0; return false; }
  };
  Refl.prototype.dispose = function () { if (this.rt) { if (RU.tRefl.value === this.rt.texture) { RU.tRefl.value = null; RU.uReflK.value = 0; } this.rt.dispose(); } };

  window.DLGL = { U, RU, HASH, FOG_VS_DECL, FOG_VS_BODY, FOG_FS_DECL, merge, mat4, Post, Refl };
})();
