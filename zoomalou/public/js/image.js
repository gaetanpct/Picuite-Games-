// ============================================================
// ZOOMALOU — La chaîne d'image
// La scène est dessinée une fois, le halo est calculé sur une toute petite copie, puis une seule passe finale pose
// le halo, le flou de vitesse, le lissage des bords, la netteté et les couleurs de film. Avant, chacun relisait tout l'écran.
// ============================================================
(function () {
  const T = THREE;
  const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const quad = new T.BufferGeometry(); quad.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); quad.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  // ce qui dépasse le seuil de lumière, moyenné sur 16 pixels pour qu'un petit point brillant ne scintille pas
  const BRIGHT = "uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv; vec3 b(vec2 o){ vec3 c = min(texture2D(t, vUv + o * px).rgb, vec3(64.0)); float v = dot(c, vec3(0.299, 0.587, 0.114)); return min(c, vec3(1.0)) * smoothstep(th, th + 0.01, v); } void main(){ gl_FragColor = vec4((b(vec2(-1.0, -1.0)) + b(vec2(1.0, -1.0)) + b(vec2(-1.0, 1.0)) + b(vec2(1.0, 1.0))) * 0.25, 1.0); }";
  const DOWN = "uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0; c += texture2D(t, vUv + vec2(-px.x, -px.y)).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb + texture2D(t, vUv + px).rgb; gl_FragColor = vec4(c * 0.125, 1.0); }";
  const UP = "uniform sampler2D t, own; uniform vec2 px; uniform float a, k; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv + vec2(-px.x * 2.0, 0.0)).rgb + texture2D(t, vUv + vec2(px.x * 2.0, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, -px.y * 2.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y * 2.0)).rgb; c += 2.0 * (texture2D(t, vUv + vec2(-px.x, px.y)).rgb + texture2D(t, vUv + px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - px).rgb); gl_FragColor = vec4(c / 12.0 * k + texture2D(own, vUv).rgb * a, 1.0); }";
  const FINAL = `uniform sampler2D tDiffuse, tB; uniform float exposure, aa, amount, bs, sharp; uniform vec2 px; uniform vec3 tint; varying vec2 vUv;
vec3 aces(vec3 x){ x *= exposure; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 oetf(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 sq(vec3 c){ return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 at(vec2 u){ return sq(texture2D(tDiffuse, u).rgb); }
float lu(vec3 c){ return sqrt(dot(c, vec3(0.299, 0.587, 0.114))); }
void main(){
  vec3 m = at(vUv); vec2 dc = vUv - vec2(0.5, 0.55); float mb = amount * smoothstep(0.22, 0.8, length(dc));
  if (mb > 0.05) {
    vec2 s = dc * mb * 0.012; for (int i = 1; i < 6; i++) m += at(vUv - s * float(i)); m /= 6.0;
  } else if (aa > 0.5) {
    vec3 cA = at(vUv + vec2(-px.x, -px.y)), cB = at(vUv + vec2(px.x, -px.y)), cC = at(vUv + vec2(-px.x, px.y)), cD = at(vUv + vec2(px.x, px.y));
    float lM = lu(m), lA = lu(cA), lB = lu(cB), lC = lu(cC), lD = lu(cD);
    float mn = min(lM, min(min(lA, lB), min(lC, lD))), mx = max(lM, max(max(lA, lB), max(lC, lD)));
    if (mx - mn > max(0.03, mx * 0.09)) {
      vec2 d = vec2(-((lA + lB) - (lC + lD)), (lA + lC) - (lB + lD)); float q = max((lA + lB + lC + lD) * 0.03125, 0.0078); d = clamp(d / (min(abs(d.x), abs(d.y)) + q), -8.0, 8.0) * px;
      vec3 a = 0.5 * (at(vUv - d * 0.1667) + at(vUv + d * 0.1667)); vec3 b = a * 0.5 + 0.25 * (at(vUv - d * 0.5) + at(vUv + d * 0.5)); float l = lu(b); m = (l < mn || l > mx) ? a : b;
    } else if (sharp > 0.0) { m = clamp(m + (m - 0.25 * (cA + cB + cC + cD)) * sharp, min(m, min(min(cA, cB), min(cC, cD))), max(m, max(max(cA, cB), max(cC, cD)))); }
  }
  m = m / max(1.0 - max(m.r, max(m.g, m.b)), 0.002);
  if (bs > 0.0) m += texture2D(tB, vUv).rgb * bs;
  vec3 c = aces(m * tint); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.08); c = clamp(mix(c, c * c * (3.0 - 2.0 * c), 0.14), 0.0, 1.0);
  vec2 v = vUv - 0.5; c *= 1.0 - 0.28 * smoothstep(0.25, 0.85, dot(v, v) * 1.6); gl_FragColor = vec4(oetf(c), 1.0);
}`;
  // renderer, scène, caméra, nombre d'échantillons de lissage (0 pour le lissage léger de la passe finale)
  window.ZoomImage = function (renderer, scene, camera, samples) {
    const mk = (f, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false }); const V2 = () => ({ value: new T.Vector2() });
    const fs = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.Mesh(quad, null); tri.frustumCulled = false; fs.add(tri); fs.matrixWorldAutoUpdate = false;
    const bright = mk(BRIGHT, { t: { value: null }, px: V2(), th: { value: 1 } }), down = mk(DOWN, { t: { value: null }, px: V2() }), up = mk(UP, { t: { value: null }, own: { value: null }, px: V2(), a: { value: 1 }, k: { value: 1 } });
    const fin = mk(FINAL, { tDiffuse: { value: null }, tB: { value: null }, exposure: { value: 1 }, aa: { value: samples ? 0 : 1 }, amount: { value: 0 }, bs: { value: 0 }, sharp: { value: 0 }, px: V2(), tint: { value: new T.Color(1, 1, 1) } });
    const main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true, stencilBuffer: false, samples: samples || 0 }); fin.uniforms.tDiffuse.value = main.texture;
    const small = () => new T.WebGLRenderTarget(4, 4, { type: T.UnsignedByteType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false }); const D = [small(), small(), small(), small()], Q = [small(), small(), small()];
    const pass = (m, to) => { tri.material = m; renderer.setRenderTarget(to); renderer.render(fs, cam); };
    const I = { final: fin, main, bloom: { enabled: true, strength: 0.35, threshold: 1, radius: 0.4 },
      setSize(w, h) { main.setSize(w, h); fin.uniforms.px.value.set(1 / w, 1 / h); let a = w / 4, b = h / 4; D.forEach((t, i) => { const x = Math.max(2, Math.round(a)), y = Math.max(2, Math.round(b)); t.setSize(x, y); if (Q[i]) Q[i].setSize(x, y); a /= 2; b /= 2; }); },
      render() {
        const ac = renderer.autoClear, sa = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(main); renderer.autoClear = true; renderer.render(scene, camera); renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
        const B = I.bloom, on = B.enabled && B.strength > 0; fin.uniforms.bs.value = on ? B.strength : 0;
        if (on) { const f = (x) => x + (1.2 - x - x) * B.radius; bright.uniforms.t.value = main.texture; bright.uniforms.px.value.copy(fin.uniforms.px.value); bright.uniforms.th.value = B.threshold; pass(bright, D[0]);
          for (let i = 1; i < 4; i++) { down.uniforms.t.value = D[i - 1].texture; down.uniforms.px.value.set(1 / D[i - 1].width, 1 / D[i - 1].height); pass(down, D[i]); }
          const W = [f(1) * 0.7, f(0.8) * 0.45, f(0.6) * 0.4, (f(0.4) + f(0.2)) * 0.35]; let src = D[3]; for (let i = 2; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.own.value = D[i].texture; up.uniforms.px.value.set(1 / src.width, 1 / src.height); up.uniforms.a.value = i ? W[i] / 1.6 : W[0] / 1.6; up.uniforms.k.value = i === 2 ? W[3] / 1.6 : 1; pass(up, Q[i]); src = Q[i]; }
          fin.uniforms.tB.value = src.texture; fin.uniforms.bs.value = B.strength * 1.6; }
        pass(fin, null); renderer.autoClear = ac; renderer.shadowMap.autoUpdate = sa; },
      dispose() { main.dispose(); D.concat(Q).forEach((t) => t.dispose()); [bright, down, up, fin].forEach((m) => m.dispose()); } };
    return I;
  };
})();
