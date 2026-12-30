// ============================================================
// ZOOMALOU, matériaux réalistes (bruit procédural, relief, rugosité, reflets, translucidité)
// Tout est généré par le code, aucune image à télécharger.
// ============================================================
(function () {
  const T = THREE;
  const PBR = { on: false, quality: "medium", size: 256, envRT: null, pmrem: null };
  window.ZoomPBR = PBR;

  // ---------- bruit périodique, pour que les textures se répètent sans couture ----------
  function hash2(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y, px, py, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
    const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // bruit fractal, u et v entre 0 et 1, px et py cellules de départ
  function fbm(u, v, px, py, oct, s) { let sum = 0, amp = 0.5, f = 1, tot = 0; for (let o = 0; o < oct; o++) { sum += amp * vnoise(u * px * f, v * py * f, px * f, py * f, s + o * 31); tot += amp; amp *= 0.5; f *= 2; } return sum / tot; }
  // cellules de Worley, distance au point le plus proche, au second, et un identifiant de cellule
  function worley(u, v, n, s) {
    const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = xi + i, cy = yi + j, wx = ((cx % n) + n) % n, wy = ((cy % n) + n) % n;
      const px = cx + hash2(wx, wy, s), py = cy + hash2(wx, wy, s + 7), d = Math.hypot(px - x, py - y);
      if (d < d1) { d2 = d1; d1 = d; id = hash2(wx, wy, s + 13); } else if (d < d2) d2 = d;
    }
    return { d1, d2, id };
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // ---------- les matières. Chaque fonction rend la hauteur, la variation de couleur et la rugosité autour de 0,5 ----------
  const KINDS = {
    // bitume, grain fin, taches, fissures fines
    asphalt: { k: 3.4, f(u, v) {
      const w = worley(u, v, 58, 1), st = 1 - sm(0.0, 0.55, w.d1), g = fbm(u, v, 96, 96, 2, 7), m = fbm(u, v, 5, 5, 4, 2), c = 1 - Math.abs(2 * fbm(u, v, 3, 3, 4, 3) - 1), crack = sm(0.988, 0.998, c) * sm(0.5, 0.62, fbm(u, v, 2, 2, 2, 12));
      return { h: st * 0.55 + g * 0.3 - crack * 0.8, a: 0.5 + (w.id - 0.5) * 0.42 * st + (g - 0.5) * 0.4 + (m - 0.5) * 0.55 - crack * 0.4, r: 0.55 + (m - 0.5) * 0.55 - st * 0.08 + crack * 0.3 };
    } },
    // gravier, des cailloux de teintes différentes
    gravel: { k: 6, f(u, v) {
      const w = worley(u, v, 30, 4), w2 = worley(u, v, 62, 8), st = 1 - sm(0.0, 0.62, w.d1), st2 = 1 - sm(0.0, 0.6, w2.d1), g = fbm(u, v, 80, 80, 2, 3);
      return { h: st * 0.65 + st2 * 0.3 + g * 0.15, a: 0.5 + (w.id - 0.5) * 0.75 + (w2.id - 0.5) * 0.3 + (g - 0.5) * 0.3 - (1 - st) * 0.25, r: 0.55 + (g - 0.5) * 0.4 + (1 - st) * 0.15 };
    } },
    // terre battue, ornières et petits cailloux
    dirt: { k: 6, f(u, v) {
      const b = fbm(u, v, 5, 5, 4, 5), g = fbm(u, v, 70, 70, 2, 6), w = worley(u, v, 40, 11), peb = (1 - sm(0.0, 0.35, w.d1)) * (w.id > 0.72 ? 1 : 0), rut = Math.sin(u * 6.2832 * 3 + b * 3) * 0.5 + 0.5;
      return { h: b * 0.55 + g * 0.25 + peb * 0.5 + rut * 0.18, a: 0.5 + (b - 0.5) * 0.9 + (g - 0.5) * 0.35 + peb * 0.3, r: 0.6 + (b - 0.5) * 0.5 - peb * 0.1 };
    } },
    // boue, de larges flaques luisantes
    mud: { k: 4, f(u, v) {
      const b = fbm(u, v, 4, 4, 5, 7), g = fbm(u, v, 50, 50, 2, 8), pud = sm(0.58, 0.64, fbm(u, v, 3, 3, 3, 12));
      return { h: b * 0.7 + g * 0.2 - pud * 0.4, a: 0.5 + (b - 0.5) * 0.8 - pud * 0.25, r: 0.62 + (g - 0.5) * 0.3 - pud * 0.55 };
    } },
    // sable, de petites rides
    sand: { k: 4, f(u, v) {
      const w = fbm(u, v, 3, 3, 3, 9), rip = Math.sin((u * 7 + w * 1.7) * 6.2832) * 0.5 + 0.5, g = fbm(u, v, 90, 90, 2, 10), rip2 = Math.sin((v * 11 + fbm(u, v, 6, 6, 3, 15) * 2.2) * 6.2832) * 0.5 + 0.5;
      return { h: rip * 0.32 + rip2 * 0.1 + g * 0.3 + w * 0.25, a: 0.5 + (w - 0.5) * 0.5 + (g - 0.5) * 0.45 + (rip - 0.5) * 0.12, r: 0.78 + (g - 0.5) * 0.25 };
    } },
    // roche, strates et fissures
    rock: { k: 8, f(u, v) {
      const r1 = 1 - Math.abs(2 * fbm(u, v, 4, 4, 5, 21) - 1), w = worley(u, v, 7, 22), edge = 1 - sm(0.0, 0.07, w.d2 - w.d1), str = Math.sin((v * 9 + fbm(u, v, 3, 3, 3, 23) * 2.5) * 6.2832) * 0.5 + 0.5, g = fbm(u, v, 40, 40, 3, 24);
      return { h: r1 * 0.7 + str * 0.12 + g * 0.2 - edge * 0.6, a: 0.5 + (r1 - 0.5) * 0.7 + (g - 0.5) * 0.5 + (w.id - 0.5) * 0.25 - edge * 0.45, r: 0.62 + (g - 0.5) * 0.4 + edge * 0.2 };
    } },
    // neige, douce avec des points qui brillent
    snow: { k: 2.4, f(u, v) {
      const b = fbm(u, v, 5, 5, 4, 31), g = fbm(u, v, 80, 80, 2, 32), spark = hash2(Math.floor(u * 256), Math.floor(v * 256), 33) > 0.985 ? 1 : 0;
      return { h: b * 0.6 + g * 0.2, a: 0.5 + (b - 0.5) * 0.25 + (g - 0.5) * 0.1, r: 0.55 + (b - 0.5) * 0.3 - spark * 0.4 };
    } },
    // herbe, grain très fin
    grass: { k: 6, f(u, v) {
      const a = fbm(u, v, 90, 90, 3, 41), b = fbm(u, v, 9, 9, 4, 42), c = fbm(u, v, 3, 3, 3, 43);
      return { h: a * 0.6 + b * 0.3, a: 0.5 + (a - 0.5) * 0.7 + (b - 0.5) * 0.6 + (c - 0.5) * 0.7, r: 0.7 + (a - 0.5) * 0.3 };
    } },
    // béton, pores et taches
    concrete: { k: 5, f(u, v) {
      const g = fbm(u, v, 70, 70, 2, 51), m = fbm(u, v, 5, 5, 4, 52), w = worley(u, v, 34, 53), pore = (1 - sm(0.0, 0.24, w.d1)) * (w.id > 0.82 ? 1 : 0);
      return { h: g * 0.4 + m * 0.2 - pore * 0.7, a: 0.5 + (g - 0.5) * 0.55 + (m - 0.5) * 0.6 - pore * 0.3, r: 0.62 + (m - 0.5) * 0.5 };
    } },
    // métal brossé, stries fines
    metal: { k: 2.5, f(u, v) {
      const s = fbm(u, v, 3, 140, 3, 61), m = fbm(u, v, 4, 4, 3, 62), s2 = fbm(u, v, 2, 40, 2, 63);
      return { h: s * 0.5 + s2 * 0.2, a: 0.5 + (s - 0.5) * 0.25 + (m - 0.5) * 0.3, r: 0.45 + (s - 0.5) * 0.7 + (m - 0.5) * 0.45 };
    } },
    // croûte de lave refroidie
    lava: { k: 6, f(u, v) {
      const r1 = 1 - Math.abs(2 * fbm(u, v, 5, 5, 5, 71) - 1), w = worley(u, v, 9, 72), edge = 1 - sm(0.0, 0.09, w.d2 - w.d1), g = fbm(u, v, 50, 50, 3, 73);
      return { h: r1 * 0.6 + g * 0.3 - edge * 0.5, a: 0.5 + (r1 - 0.5) * 0.7 + (g - 0.5) * 0.5 - edge * 0.3, r: 0.7 + (g - 0.5) * 0.4 };
    } },
  };
  const cache = {};
  // renvoie { n, m } deux textures. n est la carte de relief (normal map). m porte R la variation de couleur, G la rugosité, B l'occlusion
  PBR.tex = function (kind) {
    const key = kind + PBR.size; if (cache[key]) return cache[key];
    const K = KINDS[kind] || KINDS.asphalt, S = PBR.size, hA = new Float32Array(S * S), aA = new Float32Array(S * S), rA = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = K.f(x / S, y / S), i = y * S + x; hA[i] = o.h; aA[i] = o.a; rA[i] = o.r; }
    const nd = new Uint8Array(S * S * 4), md = new Uint8Array(S * S * 4);
    // le relief réel est calculé à partir de la hauteur, comme le fait un logiciel de texture
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, xl = y * S + ((x + S - 1) % S), xr = y * S + ((x + 1) % S), yu = ((y + S - 1) % S) * S + x, yd = ((y + 1) % S) * S + x;
      let nx = -(hA[xr] - hA[xl]) * K.k, ny = -(hA[yd] - hA[yu]) * K.k, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      nd[i * 4] = (nx * 0.5 + 0.5) * 255; nd[i * 4 + 1] = (ny * 0.5 + 0.5) * 255; nd[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; nd[i * 4 + 3] = 255;
      md[i * 4] = cl(aA[i]) * 255; md[i * 4 + 1] = cl(rA[i]) * 255; md[i * 4 + 2] = cl(0.5 + (hA[i] - 0.5) * 0.9) * 255; md[i * 4 + 3] = 255;
    }
    const mk = (d) => { const t = new T.DataTexture(d, S, S, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = PBR.quality === "high" ? 8 : 4; t.needsUpdate = true; return t; };
    return (cache[key] = { n: mk(nd), m: mk(md) });
  };

  // ---------- injection dans les matériaux de three.js ----------
  // la texture est posée sur le monde, sans coordonnées de texture. Le sol regarde vers le haut, les murs selon leur axe dominant
  const VERT_PARS = "varying vec3 vPW; varying vec3 vPN;\n";
  const FRAG_PARS = "uniform sampler2D pbrN; uniform sampler2D pbrM; uniform vec4 pbrP; uniform vec4 pbrQ; varying vec3 vPW; varying vec3 vPN;\n";
  // Reflets du ciel calculés par une formule au lieu d'être lus dans une grande texture. Le sol, les murs et les objets mats n'ont pas besoin de plus,
  // et c'était la lecture la plus chère de toute l'image. Les voitures gardent la vraie carte de reflets.
  const SKY = PBR.sky = { skT: { value: new T.Color() }, skH: { value: new T.Color() }, skG: { value: new T.Color() }, skS: { value: new T.Color() }, skD: { value: new T.Vector3(0, 1, 0) }, skA: { value: new T.Color() }, skI: { value: 0.62 } };
  const SKY_GLSL = "#ifdef USE_ENVMAP\nuniform vec3 skT, skH, skG, skS, skD, skA;\n" +
    "vec3 skyLook(vec3 d, float ro){ float w = 0.06 + ro * 0.8; float up = smoothstep(-w, w, d.y); vec3 s = mix(skH, skT, pow(clamp(d.y * (1.0 - 0.45 * ro) + 0.28 * ro, 0.0, 1.0), 0.55)); vec3 g = mix(skH, skG, clamp(pow(max(-d.y, 0.0), 0.45) * (1.0 - 0.5 * ro) + 0.4 * ro, 0.0, 1.0)); vec3 c = mix(g, s, up);\n" +
    " float k = 1.0 - ro; float sd = max(dot(d, skD), 0.0); c += skS * (pow(sd, mix(5.0, 60.0, k * k)) * mix(0.16, 1.6, k * k)); c += skA * exp(-abs(d.y - 0.12) * mix(3.0, 9.0, k)) * 0.32; return c; }\n" +
    "uniform float skI;\nvec3 getIBLIrradiance(const in vec3 normal){ return PI * skyLook(inverseTransformDirection(normal, viewMatrix), 1.0) * envMapIntensity * skI; }\n" +
    "vec3 getIBLRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness){ vec3 v = reflect(-viewDir, normal); v = normalize(mix(v, normal, roughness * roughness)); return skyLook(inverseTransformDirection(v, viewMatrix), roughness) * envMapIntensity * skI; }\n#endif\n";
  PBR.cheapEnv = function (sh) { Object.assign(sh.uniforms, SKY); sh.fragmentShader = sh.fragmentShader.replace("#include <envmap_physical_pars_fragment>", SKY_GLSL).replace("#include <cube_uv_reflection_fragment>", ""); };
  PBR.apply = function (material, kind, o) {
    if (!PBR.on || !material) return material; o = o || {};
    const t = PBR.tex(kind), vat = !!o.vattr;
    const P = new T.Vector4(o.scale || 0.22, o.n != null ? o.n : 1, o.r != null ? o.r : 0.25, o.a != null ? o.a : 0.4), Q = new T.Vector4(o.s2 || 0.173, o.m2 != null ? o.m2 : (PBR.quality === "high" ? 0.7 : 0.5), o.tri === false ? 0 : 1, o.fade != null ? o.fade : 140);
    const key = "pbr" + (vat ? "v" : "") + (o.tex ? "t" : "") + (o.win ? "w" : "") + (o.lane ? "l" : "");
    material.userData.pbrKind = kind;
    material.onBeforeCompile = function (sh) {
      sh.uniforms.pbrN = { value: t.n }; sh.uniforms.pbrM = { value: t.m }; sh.uniforms.pbrP = { value: P }; sh.uniforms.pbrQ = { value: Q };
      sh.vertexShader = (vat ? "attribute vec3 pbrA; varying vec3 vPA;\n" : "") + VERT_PARS + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vec4 pwp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n pwp = instanceMatrix * pwp;\n#endif\n vPW = (modelMatrix * pwp).xyz; vPN = normalize(mat3(modelMatrix) * objectNormal);" + (vat ? " vPA = pbrA;" : ""));
      if (o.win) sh.vertexShader = "attribute float aWin; varying float vWin;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vWin = aWin;");
      if (o.lane) { sh.vertexShader = "attribute vec2 aLane; varying vec2 vLane;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLane = aLane;"); sh.uniforms.laneDust = { value: o.lane }; }
      let f = (vat ? "varying vec3 vPA;\n" : "") + (o.win ? "varying float vWin;\n" : "") + (o.lane ? "varying vec2 vLane; uniform vec3 laneDust;\n" : "") + "float pbrH(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\n" + FRAG_PARS + sh.fragmentShader;
      f = f.replace("#include <color_fragment>", "#include <color_fragment>\n" +
        " vec3 pwn = abs(normalize(vPN)); vec2 pbrUv = pwn.y >= max(pwn.x, pwn.z) ? vPW.xz : (pwn.x > pwn.z ? vPW.zy : vPW.xy);\n" +
        " pbrUv *= pbrP.x; vec2 pbrUv2 = pbrUv * pbrQ.x + vec2(0.37, 0.11);\n" +
        " float pbrFade = 1.0 - smoothstep(pbrQ.w * 0.35, pbrQ.w, length(vViewPosition));\n" +
        " vec4 pm1 = vec4(0.5, 0.5, 0.5, 1.0), pm2 = pm1; bool pbrNear = pbrFade > 0.004; if (pbrNear) { pm1 = texture2D(pbrM, pbrUv); pm2 = texture2D(pbrM, pbrUv2); }\n" + // au loin la matière est lisse, on ne lit plus les textures
        (vat ? " float vaR = vPA.x, vaN = vPA.y, vaA = vPA.z;\n" : " float vaR = 0.0, vaN = 1.0, vaA = 1.0;\n") +
        " float pbrD = (pm1.r - 0.5) + (pm2.r - 0.5) * pbrQ.y; diffuseColor.rgb *= 1.0 + pbrP.w * vaA * 2.0 * pbrD * pbrFade;\n" +
        " diffuseColor.rgb *= mix(1.0, 0.82 + 0.36 * pm1.b, 0.5 * pbrFade); float pbrGlass = 0.0, pbrLit = 0.0, pbrWear = 0.0;\n" +
        // façades, une grille de fenêtres calculée. Le verre reflète le ciel, quelques bureaux sont allumés, et au loin la grille se fond en une teinte moyenne au lieu de scintiller
        (o.win ? " if (vWin > 0.5 && pwn.y < 0.5) { vec3 wn = normalize(vPN); vec2 wt = normalize(vec2(-wn.z, wn.x) + 1e-5); bool full = vWin > 1.5; vec2 wc = vec2(dot(vPW.xz, wt) / (full ? 1.5 : 2.1), vPW.y / (full ? 3.4 : 3.2)); vec2 wi = floor(wc), wf = wc - wi; vec2 wa = clamp(fwidth(wc), 0.0008, 1.0);\n" +
          "  vec2 lo = full ? vec2(0.05, 0.07) : vec2(0.17, 0.26), hi = full ? vec2(0.95, 0.97) : vec2(0.83, 0.84); vec2 wm = smoothstep(lo - wa, lo + wa, wf) * (1.0 - smoothstep(hi - wa, hi + wa, wf)); float far = smoothstep(0.35, 0.9, max(wa.x, wa.y)); float cov = (hi.x - lo.x) * (hi.y - lo.y); pbrGlass = mix(wm.x * wm.y, cov, far);\n" +
          "  float wr = pbrH(wi + floor(vPW.xz * 0.02) * 7.0); pbrLit = step(0.86, wr) * pbrGlass * (1.0 - far * 0.7); float bl = smoothstep(0.55, 1.0, fract(wr * 7.3)) * step(wf.y, 1.0) * step(1.0 - fract(wr * 3.7) * 0.7, wf.y);\n" +
          "  vec3 gl0 = mix(vec3(0.035, 0.06, 0.085), vec3(0.09, 0.15, 0.19), wr); gl0 = mix(gl0, vec3(0.42, 0.42, 0.4), bl * 0.55 * (1.0 - far)); float ledge = (1.0 - smoothstep(0.0, 0.05 + wa.y, wf.y)) * (1.0 - far); diffuseColor.rgb *= 1.0 - 0.35 * ledge; diffuseColor.rgb = mix(diffuseColor.rgb, gl0, pbrGlass); }\n" : "") +
        // usure de la route, la gomme noircit et lisse les deux passages de roues, la poussière reste sur les bords, et des pièces de goudron plus sombres apparaissent par endroits
        (o.lane ? " if (abs(vLane.x) < 1.5) { float lx = abs(vLane.x); float lt = exp(-pow((lx - 0.4) / 0.15, 2.0)) * (0.55 + 0.9 * pm2.r) * (0.75 + 0.25 * sin(vLane.y * 0.021)); float le = smoothstep(0.8, 1.0, lx + (pm1.r - 0.5) * 0.12); pbrWear = lt; diffuseColor.rgb *= 1.0 - 0.42 * lt; diffuseColor.rgb = mix(diffuseColor.rgb, laneDust, le * 0.34);\n" +
          "  vec2 lp = vec2((vLane.x + 1.0) * 1.5, vLane.y / 9.0); vec2 li = floor(lp); float lh = pbrH(li + 3.7); if (lh > 0.93) { vec2 q = fract(lp); vec2 e = smoothstep(vec2(0.0), vec2(0.03, 0.012), q) * smoothstep(vec2(0.0), vec2(0.03, 0.012), 1.0 - q); diffuseColor.rgb *= 1.0 - 0.3 * e.x * e.y; pbrWear += 0.3 * e.x * e.y; } }\n" : "") + "");
      f = f.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + vaR + pbrP.z * 2.0 * ((pm1.g - 0.5) + (pm2.g - 0.5) * pbrQ.y) * pbrFade, 0.04, 1.0);\n roughnessFactor = mix(roughnessFactor - 0.16 * pbrWear, 0.07, pbrGlass); roughnessFactor = clamp(roughnessFactor, 0.05, 1.0);");
      if (o.win) f = f.replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, 0.0, pbrGlass);").replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n material.specularColor = mix(material.specularColor, vec3(0.3, 0.34, 0.38), pbrGlass);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.72, 0.38) * pbrLit * 0.55;");
      f = f.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" +
        " if (pbrNear) { vec3 tn1 = texture2D(pbrN, pbrUv).xyz * 2.0 - 1.0; vec3 tn2 = texture2D(pbrN, pbrUv2).xyz * 2.0 - 1.0;\n" +
        "   vec3 tn = normalize(vec3((tn1.xy + tn2.xy * pbrQ.y) * pbrP.y * vaN * pbrFade * (1.0 - 0.94 * pbrGlass), tn1.z));\n" +
        "   vec3 q0 = dFdx(-vViewPosition); vec3 q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(pbrUv); vec2 st1 = dFdy(pbrUv); vec3 N0 = normal;\n" +
        "   vec3 q1p = cross(q1, N0); vec3 q0p = cross(N0, q0); vec3 Tt = q1p * st0.x + q0p * st1.x; vec3 Bt = q1p * st0.y + q0p * st1.y;\n" +
        "   float det = max(dot(Tt, Tt), dot(Bt, Bt)); float sc = det == 0.0 ? 0.0 : inversesqrt(det);\n" +
        "   normal = normalize(mat3(Tt * sc, Bt * sc, N0) * tn); }");
      sh.fragmentShader = f; if (!o.realEnv) PBR.cheapEnv(sh);
    };
    material.customProgramCacheKey = function () { return key + (o.realEnv ? "e" : ""); };
    material.needsUpdate = true; return material;
  };

  // lumière qui traverse une matière fine, comme un drapeau ou une bannière vue à contre-jour
  PBR.timeU = { value: 0 }; PBR.tick = function (t) { PBR.timeU.value = t; };
  PBR.translucent = function (material, strength, sway) {
    if (!material) return material; const k = strength == null ? 0.6 : strength, hw = sway || 0;
    material.onBeforeCompile = function (sh) {
      sh.uniforms.sssK = { value: k }; sh.uniforms.sssT = PBR.timeU; sh.uniforms.sssW = { value: hw };
      // le tissu flotte doucement, plus au milieu que près des mâts
      if (hw > 0) sh.vertexShader = "uniform float sssT; uniform float sssW;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float sw = 1.0 - clamp(abs(position.x) / sssW, 0.0, 1.0); transformed.z += (sin(sssT * 2.6 + position.x * 0.8) * 0.16 + sin(sssT * 4.1 + position.x * 1.7) * 0.05) * sw; transformed.y += sin(sssT * 3.3 + position.x) * 0.03 * sw;");
      sh.fragmentShader = "uniform float sssK;\n" + sh.fragmentShader.replace("#include <output_fragment>",
        "#if NUM_DIR_LIGHTS > 0\n { vec3 Ld = normalize(directionalLights[0].direction); vec3 Vd = normalize(vViewPosition); float back = pow(clamp(dot(Vd, -(Ld + normal * 0.35)), 0.0, 1.0), 2.5); float thin = clamp(-dot(normal, Ld), 0.0, 1.0) * 0.45 + back * 0.85; outgoingLight += diffuseColor.rgb * directionalLights[0].color * thin * sssK * 1.6; }\n#endif\n#include <output_fragment>");
    };
    material.customProgramCacheKey = function () { return "sss" + (hw > 0 ? "w" : ""); };
    material.needsUpdate = true; return material;
  };

  // ---------- reflets, une carte d'environnement tirée du ciel du décor ----------
  const ENV_VS = "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  const ENV_FS = "uniform vec3 top; uniform vec3 hor; uniform vec3 gnd; uniform vec3 sun; uniform vec3 sdir; uniform vec3 acA; uniform vec3 acB; uniform float acK; varying vec3 vD;\n" +
    "void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = h > 0.0 ? mix(hor, top, pow(h, 0.55)) : mix(hor, gnd, pow(-h, 0.45));\n" +
    " float s = max(dot(d, sdir), 0.0); c += sun * (pow(s, 90.0) * 6.0 + pow(s, 10.0) * 0.35);\n" +
    " float an = atan(d.z, d.x); float band = exp(-abs(h - 0.12) * 9.0); c += acK * band * (acA * smoothstep(0.55, 1.0, sin(an * 5.0)) + acB * smoothstep(0.55, 1.0, sin(an * 7.0 + 1.7)));\n" +
    " gl_FragColor = vec4(c, 1.0); }";
  const ACCENT = { neon: ["#ff2fd0", "#22e0ff", 2.2], megapole: ["#34f0ff", "#ffb44a", 1.4], foraine: ["#ff4aa8", "#ffe14a", 1.0], volcan: ["#ff6a1a", "#ff3a00", 1.3], usine: ["#ffcf6a", "#8ad0ff", 0.7], abysses: ["#7affff", "#2aa0ff", 0.8] };
  PBR.env = function (renderer, scene, B) {
    if (!PBR.on) return; try {
      if (!PBR.pmrem) PBR.pmrem = new T.PMREMGenerator(renderer);
      const sc = new T.Scene(); const ac = ACCENT[B.id] || ["#000000", "#000000", 0]; const lin = (h) => new T.Color(h);
      const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: ENV_VS, fragmentShader: ENV_FS, uniforms: { top: { value: lin(B.sky[0]) }, hor: { value: lin(B.sky[1]) }, gnd: { value: lin(B.ground).multiplyScalar(0.55) }, sun: { value: lin(B.sun).multiplyScalar(B.stars ? 0.15 : 1) }, sdir: { value: new T.Vector3(60, 90, -30).normalize() }, acA: { value: lin(ac[0]) }, acB: { value: lin(ac[1]) }, acK: { value: ac[2] } } });
      { const u = m.uniforms; SKY.skT.value.copy(u.top.value); SKY.skH.value.copy(u.hor.value); { const c = SKY.skT.value, l = c.r * 0.21 + c.g * 0.72 + c.b * 0.07; c.lerp(new T.Color(l, l, l), 0.4); } SKY.skG.value.copy(u.gnd.value); SKY.skS.value.copy(u.sun.value); SKY.skD.value.copy(u.sdir.value); SKY.skA.value.copy(u.acA.value).add(u.acB.value).multiplyScalar(0.5 * ac[2]); }
      sc.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), m));
      const rt = PBR.pmrem.fromScene(sc, 0.03); if (PBR.envRT) PBR.envRT.dispose(); PBR.envRT = rt; scene.environment = rt.texture; m.dispose();
    } catch (e) { console.warn("reflets désactivés", e); scene.environment = null; }
  };

  // ---------- démarrage ----------
  PBR.init = function (renderer, quality) {
    PBR.quality = quality || "medium"; PBR.size = PBR.quality === "high" ? 512 : 256;
    // sans la carte graphique complète on garde l'ancien rendu
    PBR.on = PBR.quality !== "low" && !(window.PicuiteGL && PicuiteGL.compat && PicuiteGL.compat()) && renderer.capabilities.isWebGL2 !== false;
    return PBR.on;
  };
})();
