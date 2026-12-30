// ============================================================
// DEADLIGHT — Décor 3D des arènes. Ciel, sol lumineux, blocs sombres bordés de néon, rampes à chevrons animés, mur de force,
// horizon de villes, d'usines, de dunes ou de forêts. Tout est généré par le code, rien n'est chargé depuis l'extérieur.
// ============================================================
(function () {
  const T = THREE; const G = DLGL; const U = G.U;
  const col = (n) => new T.Color(n);
  const rng32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const KIND = { conteneur: 1, pylone: 2, monolithe: 2, panneau: 2, tourelle: 2, pilier: 2, pont: 3, route: 3, echangeur: 3, glissiere: 4, barriere: 4, haie: 4, convoyeur: 4, machine: 5, clim: 5, kiosque: 5 };
  const LOOK = {
    port: { body: [-0.55, 0.3, -0.78], r: 0.07, c: [0.8, 0.92, 1], halo: [0.25, 0.55, 1], stripes: 0, stars: 1, style: "port" },
    toits: { body: [0.35, 0.2, -0.9], r: 0.11, c: [1, 0.55, 0.92], halo: [0.9, 0.2, 0.85], stripes: 0, stars: 0.8, style: "ville" },
    desert: { body: [0.1, 0.075, -1], r: 0.15, c: [1, 0.8, 0.3], halo: [1, 0.3, 0.08], stripes: 1, stars: 0.5, style: "dunes" },
    usine: { body: [0.4, 0.5, -0.75], r: 0.05, c: [0.75, 1, 0.6], halo: [0.2, 0.9, 0.5], stripes: 0, stars: 0.35, style: "usine" },
    autoroute: { body: [-0.3, 0.28, -0.9], r: 0.085, c: [1, 0.4, 0.45], halo: [1, 0.15, 0.3], stripes: 0, stars: 0.9, style: "ville" },
    parc: { body: [0.5, 0.42, -0.7], r: 0.13, c: [0.65, 1, 0.95], halo: [0.2, 1, 0.85], stripes: 0, stars: 1, style: "parc" },
    vide: { body: [0.5, 0.35, -0.8], r: 0.2, c: [0.9, 0.92, 1], halo: [0.5, 0.55, 1], stripes: 0, stars: 1, style: "dunes" },
    pylones: { body: [-0.25, 0.16, -0.95], r: 0.1, c: [1, 0.82, 0.35], halo: [1, 0.5, 0.1], stripes: 0, stars: 0.5, style: "usine" },
    carrefour: { body: [0.4, 0.3, -0.85], r: 0.09, c: [0.92, 0.96, 1], halo: [0.3, 0.5, 1], stripes: 0, stars: 0.9, style: "ville" },
    grandhuit: { body: [-0.4, 0.25, -0.85], r: 0.12, c: [1, 0.55, 0.85], halo: [1, 0.2, 0.6], stripes: 0, stars: 0.8, style: "parc" },
    pyramide: { body: [0.1, 0.2, -1], r: 0.14, c: [1, 0.92, 0.55], halo: [1, 0.7, 0.2], stripes: 1, stars: 0.7, style: "dunes" },
  };
  const WIN = `float winAA(vec2 f, vec2 cell){ vec2 w = fwidth(cell) * 0.9 + 1e-4; float a = smoothstep(0.2 - w.x, 0.2 + w.x, f.x) * smoothstep(0.8 + w.x, 0.8 - w.x, f.x); float b = smoothstep(0.24 - w.y, 0.24 + w.y, f.y) * smoothstep(0.74 + w.y, 0.74 - w.y, f.y); float far = smoothstep(0.35, 1.1, max(w.x, w.y)); return mix(a * b, 0.5, far); }
    float farK(vec2 cell){ vec2 w = fwidth(cell) * 0.9 + 1e-4; return smoothstep(0.35, 1.1, max(w.x, w.y)); }`;
  const AA = `float lineAA(float x, float w){ float d = abs(fract(x - 0.5) - 0.5); float fw = fwidth(x) + 1e-5; return 1.0 - smoothstep(w * fw, w * fw + fw * 1.3, d); }`;

  // ---------------------------------------------------------------- les blocs
  const SURF_VS = `${G.FOG_VS_DECL} attribute vec3 aLocal; attribute vec3 aHalf; attribute vec4 aMeta; varying vec3 vN; varying vec3 vLoc; varying vec3 vHalf; varying vec4 vMeta;
    void main(){ ${G.FOG_VS_BODY} vN = normal; vLoc = aLocal; vHalf = aHalf; vMeta = aMeta; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const SURF_FS = `${G.FOG_FS_DECL} ${G.HASH} ${AA} ${WIN}
    uniform vec3 uBlock, uEdge, uAcc, uWin1, uWin2; varying vec3 vN; varying vec3 vLoc; varying vec3 vHalf; varying vec4 vMeta;
    void main(){
      vec3 n = normalize(vN); vec3 an = abs(n); float kind = vMeta.x, seed = vMeta.y, longX = vMeta.z;
      vec3 d = vHalf - abs(vLoc); float e = 1e3;
      if (an.x < 0.5) e = min(e, d.x); if (an.y < 0.5) e = min(e, d.y); if (an.z < 0.5) e = min(e, d.z);
      float along = longX > 0.5 ? vLoc.x : vLoc.z; float across = longX > 0.5 ? vLoc.z : vLoc.x; float halfAcross = longX > 0.5 ? vHalf.z : vHalf.x;
      float hu = an.x > 0.5 ? vLoc.z : vLoc.x; float huHalf = an.x > 0.5 ? vHalf.z : vHalf.x;
      float side = step(an.y, 0.5); float top = step(0.5, n.y); float low = vLoc.y + vHalf.y; float hv = low / max(0.01, 2.0 * vHalf.y);
      vec3 col = uBlock * 0.55; col *= mix(1.0, 0.82, side); col *= mix(1.0, 0.45 + 0.55 * smoothstep(0.0, 8.0, low), side);
      col *= 0.9 + 0.2 * hash31(vec3(floor(vWorld.xz / 6.0), seed));
      vec3 add = vec3(0.0); float ew = 0.2 + vDist * 0.0035; float beam = 1.0 - smoothstep(ew * 0.35, ew, e); float halo = exp(-e / (ew * 2.2)) * 0.14;
      vec3 ec = uEdge;
      if (kind < 0.5) {
        vec2 g = vWorld.xz / 4.0; float pl = max(lineAA(g.x, 1.0), lineAA(g.y, 1.0));
        add += uEdge * pl * 0.07 * top;
        float cu = floor(along / 3.2 + seed * 7.0), cv = floor(low / 3.6); vec2 f = vec2(fract(along / 3.2 + seed * 7.0), fract(low / 3.6));
        float lit = mix(step(0.62, hash31(vec3(cu, cv, seed + floor(n.x + n.z * 2.0)))), 0.38, farK(vec2(along / 3.2 + seed * 7.0, low / 3.6))); float win = winAA(f, vec2(along / 3.2 + seed * 7.0, low / 3.6));
        vec3 wc = mix(uWin1, uWin2, step(0.5, hash21(vec2(cu, cv + seed))));
        add += wc * lit * win * 0.75 * side * smoothstep(0.8, 2.6, low);
        add += uEdge * 0.06 * top;
        beam *= 1.25;
      } else if (kind < 1.5) {
        float h1 = hash11(seed * 3.7); vec3 cc = mix(uAcc, uEdge, step(0.55, h1)); cc = mix(cc, vec3(0.9, 0.45, 0.15), step(0.82, h1)); cc = mix(cc, uBlock * 3.0, step(h1, 0.2));
        col = cc * 0.13; col *= 0.6 + 0.4 * smoothstep(0.0, 3.0, low);
        float rib = 0.72 + 0.28 * smoothstep(0.3, 0.5, abs(fract(along / 1.2) - 0.5)); col *= mix(1.0, rib, side);
        float door = (1.0 - smoothstep(0.0, 0.15, abs(abs(along) - (longX > 0.5 ? vHalf.x : vHalf.z) + 0.9))) * side * 0.5; col += cc * door * 0.35;
        beam *= 0.8; ec = cc * 2.0 + 0.12; halo *= 0.4; add += cc * 0.04 * top;
      } else if (kind < 2.5) {
        float strip = (1.0 - smoothstep(0.0, 0.32, abs(hu))) * side; strip *= mix(0.3, 1.0, hv);
        ec = mix(uEdge, uAcc, step(0.5, hash11(seed * 5.1))); add += ec * strip * 1.15;
        float cap = top * (0.7 + 0.3 * sin(uTime * 3.0 + seed * 9.0)); add += ec * cap * 0.9;
        float bands = lineAA(low / 4.0, 1.1) * side * 0.2; add += ec * bands;
        col *= 0.8;
      } else if (kind < 3.5) {
        col = uBlock * 0.3; col *= mix(1.0, 0.5, side);
        float dash = (1.0 - smoothstep(0.15, 0.32, abs(across))) * step(0.5, fract(along / 6.0)) * top; add += vec3(0.85, 0.88, 1.0) * dash * 0.6;
        float el = (1.0 - smoothstep(0.0, 0.34, abs(abs(across) - (halfAcross - 0.8)))) * top; add += uAcc * el * 1.1;
        float lane = (1.0 - smoothstep(0.0, 0.08, abs(abs(across) - halfAcross * 0.5))) * top; add += uEdge * lane * 0.18;
        beam *= 1.5; halo *= 1.4;
      } else if (kind < 4.5) {
        float st = step(0.5, fract((along + vLoc.y * 1.7 + vLoc.z * 0.0) / 2.6));
        col = mix(uBlock * 0.25, uAcc * 0.34, st * side); add += uEdge * top * 0.45; beam *= 1.0; halo *= 0.8;
      } else {
        float cu = along / 2.4; col *= 0.9 + 0.2 * lineAA(cu, 1.0); add += uEdge * lineAA(cu, 0.9) * 0.05 * side;
        float slot = step(abs(hu) / max(huHalf, 0.1), 0.55) * step(abs(low - vHalf.y) , vHalf.y * 0.28) * side; add += mix(uAcc, uEdge, step(0.5, hash11(seed * 2.3))) * slot * 0.55;
        float v = lineAA(vWorld.x / 1.0, 1.0) * top; add += uEdge * v * 0.06;
      }
      col += add + ec * (beam * 1.15 + halo);
      col = mix(col, uFogC, fogK());
      gl_FragColor = vec4(col, 1.0);
    }`;
  const RAMP_VS = `${G.FOG_VS_DECL} attribute vec4 aMeta; attribute vec4 aRamp; varying vec3 vN; varying vec4 vMeta; varying vec4 vRamp;
    void main(){ ${G.FOG_VS_BODY} vN = normal; vMeta = aMeta; vRamp = aRamp; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const RAMP_FS = `${G.FOG_FS_DECL} ${AA}
    uniform vec3 uBlock, uEdge, uAcc; varying vec3 vN; varying vec4 vMeta; varying vec4 vRamp;
    void main(){
      float along = vRamp.x, across = vRamp.y, H = vRamp.z, face = vRamp.w, L = vMeta.z, Wd = vMeta.w;
      vec3 col = uBlock * 0.5; vec3 add = vec3(0.0);
      if (face < 0.5) {
        float u = along * L / 4.2; float k = 0.34 * Wd * 0.5 / 4.2; float ph = fract(u + k * abs(across) * 1.0 - uTime * 0.85); float ch = smoothstep(0.26, 0.0, min(ph, 1.0 - ph));
        float fade = mix(0.25, 1.0, along); add += uAcc * ch * fade * 0.95;
        float rail = 1.0 - smoothstep(0.0, 0.5, (1.0 - abs(across)) * Wd * 0.5); add += uAcc * rail * 1.0;
        float lip = 1.0 - smoothstep(0.0, 0.7, (1.0 - along) * L); add += mix(uAcc, vec3(1.0), 0.5) * lip * 1.3;
        add += uEdge * 0.05;
      } else if (face < 1.5) {
        float b = 1.0 - smoothstep(0.0, 0.35, abs(vWorld.y - H) ); add += uAcc * b * 1.2; col *= 0.7;
      } else {
        float sl = H * along - vWorld.y; float b = 1.0 - smoothstep(0.0, 0.32, abs(sl)); add += uAcc * b * 1.1; col *= 0.7;
        float bt = 1.0 - smoothstep(0.0, 0.25, vWorld.y); add += uAcc * bt * 0.6;
      }
      col = col * 0.8 + add * 0.62; col = mix(col, uFogC, fogK()); gl_FragColor = vec4(col, 1.0);
    }`;
  // ---------------------------------------------------------------- le sol
  const FLOOR_VS = `${G.FOG_VS_DECL} void main(){ ${G.FOG_VS_BODY} gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const FLOOR_FS = `${G.FOG_FS_DECL} ${G.HASH} ${AA}
    uniform sampler2D tGlow; uniform sampler2D tAO; uniform sampler2D tRefl; uniform mat4 uReflM; uniform float uReflK; uniform vec4 uMap; uniform vec2 uHalf; uniform vec3 uGrid, uGrid2, uAcc, uFloor, uEdge;
    float vnz(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y); }
    void main(){
      vec2 p = vWorld.xz; vec2 uvm = (p - uMap.xy) / uMap.zw; vec2 cu = clamp(uvm, 0.001, 0.999); float inMap = step(0.0, uvm.x) * step(uvm.x, 1.0) * step(0.0, uvm.y) * step(uvm.y, 1.0);
      vec3 gl = texture2D(tGlow, cu).rgb * inMap; float ao = texture2D(tAO, cu).r * inMap;
      vec2 q = uHalf - abs(p); float ed = min(q.x, q.y); float inside = smoothstep(-0.05, 0.05, ed);
      // bitume mouillé, un grain fin tout près, de grandes flaques lisses et un fond plus rugueux entre elles
      float near = 1.0 - smoothstep(14.0, 60.0, vDist); float mid = 1.0 - smoothstep(90.0, 260.0, vDist);
      float pn = vnz(p * 0.085) * 0.62 + vnz(p * 0.21 + 9.0) * 0.38; float puddle = smoothstep(0.5, 0.64, pn) * mid; float shore = smoothstep(0.42, 0.5, pn) * (1.0 - smoothstep(0.5, 0.6, pn)) * mid;
      vec2 gr = vec2(0.0); float grain = 0.5; if (near > 0.01) { grain = vnz(p * 9.0) * 0.55 + vnz(p * 21.0) * 0.45; gr = (vec2(vnz(p * 7.0 + 3.0), vnz(p * 7.0 + 31.0)) - 0.5) * near; }
      vec3 base = uFloor * (0.7 + 0.6 * hash21(floor(p / 20.0))) * mix(1.0, 0.72 + 0.56 * grain, near * (1.0 - puddle)); base *= 1.0 - 0.3 * shore;
      float fadeN = exp(-vDist * 0.0042); float fadeF = exp(-vDist * 0.0018);
      float minor = max(lineAA(p.x / 5.0, 1.0), lineAA(p.y / 5.0, 1.0)); float major = max(lineAA(p.x / 20.0, 1.6), lineAA(p.y / 20.0, 1.6));
      // le sol reste sombre et sa grille discrète, ce sont les motos et leurs murs qui doivent briller
      base *= 0.62; vec3 g1 = uGrid * uGrid, g2 = uGrid2 * uGrid2; vec3 col = base; col += g1 * minor * 0.045 * fadeN; col += g2 * major * 0.15 * fadeF;
      float dd = length(p - uFocus.xz); float pool = exp(-dd * 0.032); col += (uAcc * 0.02 + g1 * 0.03 * minor + g2 * 0.07 * major) * pool;
      col *= 1.0 - ao * 0.8; col += gl * 0.5;
      if (uReflK > 0.002) {
        // sol mouillé, la reflexion du decor est plus forte quand on regarde le sol de biais, plus faible sur les joints de la grille et sur les dalles les plus rugueuses
        vec4 rc = uReflM * vec4(p.x, 0.0, p.y, 1.0); vec2 ru = rc.xy / rc.w; vec2 rip = vec2(sin(p.x * 2.1 + uTime * 1.7 + pn * 20.0), cos(p.y * 2.3 - uTime * 1.4 + pn * 17.0)) * 0.0011 * puddle * near; ru += rip + gr * 0.011 * (1.0 - puddle);
        float nv = clamp(normalize(cameraPosition - vWorld).y, 0.0, 1.0); float fres = 0.2 + 0.8 * pow(1.0 - nv, 2.6);
        float wet = mix(0.42 + 0.3 * hash21(floor(p / 20.0) + 7.0), 1.18, puddle); wet *= 1.0 - 0.55 * minor * fadeN;
        float bl = (0.0012 + 0.0046 * (1.0 - nv)) * (1.35 - puddle);
        vec3 rf = texture2D(tRefl, ru).rgb * 0.34 + (texture2D(tRefl, ru + vec2(bl, 0.0)).rgb + texture2D(tRefl, ru - vec2(bl, 0.0)).rgb) * 0.17 + (texture2D(tRefl, ru + vec2(0.0, bl * 1.7)).rgb + texture2D(tRefl, ru - vec2(0.0, bl * 1.7)).rgb) * 0.16;
        float k = fres * wet * uReflK * mix(0.55, 1.0, step(0.0, ed)) * (1.0 - 0.5 * smoothstep(60.0, 480.0, vDist)); col = col * (1.0 - 0.3 * k) + min(rf, vec3(0.8)) * k * 0.85;
      }
      float band = 1.0 - smoothstep(0.0, 1.6, ed); float haz = step(0.5, fract((p.x + p.y) / 5.0)) * (1.0 - smoothstep(3.0, 9.0, ed)) * step(1.6, ed); col += uEdge * (band * 0.95 + haz * 0.09) * step(0.0, ed);
      vec3 outside = base * 0.35 + uGrid * minor * 0.03 * fadeN + uGrid2 * major * 0.08 * fadeF; col = mix(outside, col, inside);
      col = mix(col, uFogC, fogK()); gl_FragColor = vec4(col, 1.0);
    }`;
  // ---------------------------------------------------------------- ciel
  const SKY_VS = `varying vec3 vDir; void main(){ vDir = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_Position.z = gl_Position.w * 0.99999; }`;
  const NOISE = `float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * vn(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return v; }`;
  const SKY_FS = `varying vec3 vDir; uniform vec3 uZen, uHor, uHalo, uBodyC, uBodyHalo; uniform vec3 uBodyDir; uniform float uBodyR, uTime, uStars, uStripes; ${G.HASH} ${NOISE}
    void main(){
      vec3 dir = normalize(vDir); float h = dir.y;
      vec3 c = mix(uHor, uZen, pow(clamp(h, 0.0, 1.0), 0.5)); c = mix(c, uHor * 0.3, smoothstep(0.0, -0.2, h));
      c += uHalo * exp(-abs(h) * 6.5) * 0.55; c += uHalo * exp(-abs(h) * 22.0) * 0.4;
      vec3 sd = dir * 160.0; vec3 ip = floor(sd); vec3 fp = fract(sd) - 0.5; float r = hash31(ip); float tw = 0.7 + 0.3 * sin(uTime * 2.0 + r * 60.0);
      float star = step(0.986, r) * smoothstep(0.34, 0.0, length(fp)) * tw * smoothstep(0.05, 0.4, h) * uStars; c += vec3(0.8, 0.9, 1.0) * star * 1.4;
      vec3 bd = normalize(uBodyDir); float cosA = clamp(dot(dir, bd), -1.0, 1.0); float ang = acos(cosA);
      // nuages en deux couches, sombres, avec un liseré de la couleur de l'astre du côté où il se trouve
      if (h > 0.0) {
        vec2 cp = dir.xz / (h + 0.32) * 1.35; float k1 = fbm(cp + vec2(uTime * 0.006, 0.0) + 3.0), k2 = fbm(cp * 2.1 - vec2(uTime * 0.01, 4.0));
        float cl = smoothstep(0.46, 0.86, k1) * (0.55 + 0.45 * k2) * smoothstep(0.0, 0.2, h) * (1.0 - 0.55 * smoothstep(0.5, 1.0, h));
        float lit = pow(max(cosA, 0.0), 5.0); vec3 cc = uZen * 0.7 + uHor * 0.35; cc += uBodyHalo * (0.25 + 1.5 * lit) * (0.35 + 0.65 * k2);
        c = mix(c, cc, cl * 0.62);
      }
      float disc = 1.0 - smoothstep(uBodyR * 0.96, uBodyR, ang);
      float cut = 1.0; if (uStripes > 0.5) { float yy = (h - bd.y) / uBodyR; float lowPart = step(yy, 0.05); float bands = step(0.5, fract(yy * 7.0 + 0.0)) ; cut = 1.0 - lowPart * (1.0 - smoothstep(0.0, 1.0, -yy)) * (1.0 - bands) * 1.0; cut = mix(cut, 1.0, step(0.0, yy)); }
      vec3 bc = mix(uBodyC, uBodyHalo, clamp((bd.y - h) / uBodyR * 0.6 + 0.2, 0.0, 1.0) * uStripes);
      c = mix(c, bc * 1.15, disc * cut); c += uBodyHalo * exp(-ang * (5.0 / max(uBodyR, 0.02))) * 0.45 + uBodyHalo * exp(-ang * (1.6 / max(uBodyR, 0.02))) * 0.14;
      gl_FragColor = vec4(c, 1.0);
    }`;
  // ---------------------------------------------------------------- horizon
  const SKYL_VS = `${G.FOG_VS_DECL} attribute vec4 aMeta; varying vec3 vN; varying vec4 vMeta; void main(){ ${G.FOG_VS_BODY} vN = normal; vMeta = aMeta; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const SKYL_FS = `${G.FOG_FS_DECL} ${G.HASH} ${WIN} uniform vec3 uBlock, uEdge, uAcc, uWin1, uWin2, uHor; varying vec3 vN; varying vec4 vMeta;
    void main(){
      vec3 n = normalize(vN); float seed = vMeta.x, hgt = vMeta.y, kind = vMeta.z, base = vMeta.w; float side = step(abs(n.y), 0.5);
      float y = vWorld.y - base; vec3 c = uBlock * 0.38 * (0.7 + 0.3 * smoothstep(0.0, hgt, y)); c = mix(c, uHor * 0.22, 0.25 * (1.0 - smoothstep(0.0, hgt, y)));
      if (kind < 0.5) {
        float u = abs(n.x) > 0.5 ? vWorld.z : vWorld.x; vec2 cell = vec2(floor(u / 3.4 + seed * 11.0), floor(y / 4.6)); vec2 f = vec2(fract(u / 3.4 + seed * 11.0), fract(y / 4.6));
        float lit = mix(step(0.58, hash31(vec3(cell, seed * 31.0))), 0.42, farK(vec2(u / 3.4 + seed * 11.0, y / 4.6))); float win = winAA(f, vec2(u / 3.4 + seed * 11.0, y / 4.6));
        float fl = 1.0 - 0.35 * step(0.985, hash31(vec3(cell, floor(uTime * 0.7 + seed))));
        vec3 wc = mix(uWin1, uWin2, step(0.55, hash21(cell + seed))); c += wc * lit * win * 0.55 * side * fl * smoothstep(1.0, 6.0, y);
        float rim = (1.0 - smoothstep(0.0, 1.4, hgt - y)) * side; c += mix(uEdge, uAcc, step(0.5, hash11(seed * 7.0))) * rim * 0.45;
        c += vec3(1.0, 0.2, 0.2) * step(0.97, hash11(seed * 13.0)) * step(hgt - 1.2, y) * (0.5 + 0.5 * sin(uTime * 2.0 + seed * 20.0)) * 1.4;
      } else if (kind < 1.5) {
        float rim = 1.0 - smoothstep(0.0, 6.0, hgt - y); c += uHor * 0.5 * rim; c += uAcc * (1.0 - smoothstep(0.0, 0.8, hgt - y)) * 0.35;
      } else if (kind < 2.5) {
        c = mix(uAcc, vec3(1.0, 0.2, 0.2), 0.5) * 1.1; c *= 0.7 + 0.3 * sin(uTime * 2.5 + seed * 10.0);
      } else {
        // enseigne néon verticale, une couleur de la palette, des segments allumés et un léger scintillement
        float hh = hash11(seed * 3.7); vec3 sc = hh < 0.4 ? uEdge : (hh < 0.75 ? uAcc : mix(uWin1, uWin2, hash11(seed * 9.1)));
        float seg = 0.55 + 0.45 * step(0.35, fract(y * 0.16 + seed)); float fl = 0.82 + 0.18 * sin(uTime * (2.0 + hh * 4.0) + seed * 40.0); float off = step(0.96, hash11(floor(uTime * 5.0 + seed * 13.0)));
        c = sc * 1.35 * seg * fl * (1.0 - 0.75 * off) + vec3(0.08);
      }
      // brume lumineuse au pied des tours lointaines, qui sépare les plans
      float haze = exp(-max(y, 0.0) * 0.022) * smoothstep(90.0, 650.0, vDist); c += uHor * 0.55 * haze * step(kind, 2.5);
      c = mix(c, uFogC, fogK()); gl_FragColor = vec4(c, 1.0);
    }`;
  // ---------------------------------------------------------------- mur de force
  const WALL_VS = `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const WALL_FS = `varying vec2 vUv; varying vec3 vWorld; uniform float uTime; uniform vec3 uEdge, uFocus; uniform vec2 uSize; ${AA}
    void main(){
      float h = vUv.y; float u = vUv.x * uSize.x; float v = h * uSize.y;
      float a = pow(1.0 - h, 2.4) * 0.22;
      float gx = lineAA(u / 8.0, 1.2), gy = lineAA(v / 5.0, 1.0); a += (gx * 0.5 + gy * 0.4) * pow(1.0 - h, 1.6) * 0.3;
      float scan = 1.0 - smoothstep(0.0, 0.05, abs(fract(h * 0.9 - uTime * 0.12) - 0.5) - 0.45); a += scan * 0.08;
      float prox = exp(-distance(vWorld.xz, uFocus.xz) * 0.035); a *= 0.55 + prox * 2.0; a += pow(1.0 - h, 6.0) * 0.5;
      gl_FragColor = vec4(uEdge * a, 1.0); }`;

  // ---------------------------------------------------------------- construction
  function boxGeo(ar) {
    const bs = ar.surfaces.filter((s) => s.t === "box"); const n = bs.length * 24;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), loc = new Float32Array(n * 3), half = new Float32Array(n * 3), meta = new Float32Array(n * 4); const idx = [];
    const F = [[1, 0, 0, [0, 1, 0], [0, 0, 1]], [-1, 0, 0, [0, 0, 1], [0, 1, 0]], [0, 1, 0, [1, 0, 0], [0, 0, -1]], [0, -1, 0, [1, 0, 0], [0, 0, 1]], [0, 0, 1, [1, 0, 0], [0, 1, 0]], [0, 0, -1, [0, 1, 0], [1, 0, 0]]];
    bs.forEach((s, k) => {
      const hw = s.w / 2, hh = (s.top - s.bot) / 2, hd = s.d / 2, cy = (s.top + s.bot) / 2; const he = [hw, hh, hd]; const kind = KIND[s.k] || 0; const seed = ((s.x * 7.31 + s.z * 3.17 + s.top * 1.3) % 97 + 97) % 97 / 97;
      F.forEach((f, fi) => {
        const nrm = [f[0], f[1], f[2]]; const u = f[3], v = f[4]; const base = (k * 6 + fi) * 4;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], q) => {
          const o = base + q; const l = [0, 0, 0];
          for (let c = 0; c < 3; c++) l[c] = nrm[c] * he[c] + u[c] * a * he[c] + v[c] * b * he[c];
          pos[o * 3] = s.x + l[0]; pos[o * 3 + 1] = cy + l[1]; pos[o * 3 + 2] = s.z + l[2]; nor[o * 3] = nrm[0]; nor[o * 3 + 1] = nrm[1]; nor[o * 3 + 2] = nrm[2];
          loc[o * 3] = l[0]; loc[o * 3 + 1] = l[1]; loc[o * 3 + 2] = l[2]; half[o * 3] = hw; half[o * 3 + 1] = hh; half[o * 3 + 2] = hd;
          meta[o * 4] = kind; meta[o * 4 + 1] = seed * 50; meta[o * 4 + 2] = s.w >= s.d ? 1 : 0; meta[o * 4 + 3] = 0;
        });
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
    });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("aLocal", new T.BufferAttribute(loc, 3)); g.setAttribute("aHalf", new T.BufferAttribute(half, 3)); g.setAttribute("aMeta", new T.BufferAttribute(meta, 4)); g.setIndex(idx); return g;
  }
  function rampGeo(ar) {
    const rs = ar.surfaces.filter((s) => s.t === "ramp"); const pos = [], nor = [], meta = [], rmp = [], idx = [];
    rs.forEach((s) => {
      const dx = s.dir === "+x" ? 1 : s.dir === "-x" ? -1 : 0, dz = s.dir === "+z" ? 1 : s.dir === "-z" ? -1 : 0; const L = dx ? s.w : s.d, W = dx ? s.d : s.w; const px = -dz, pz = dx; // perpendiculaire
      const P = (al, ac, y) => [s.x + dx * L * (al - 0.5) + px * W * 0.5 * ac, y, s.z + dz * L * (al - 0.5) + pz * W * 0.5 * ac];
      const quad = (pts, rm, face) => {
        const a = pts.map((p) => new T.Vector3(p[0], p[1], p[2])); const nn = new T.Vector3().subVectors(a[1], a[0]).cross(new T.Vector3().subVectors(a[2], a[0])).normalize();
        const cen = new T.Vector3(s.x, s.top / 2, s.z); const mid = a.reduce((q, p) => q.add(p), new T.Vector3()).multiplyScalar(1 / a.length); if (nn.dot(mid.clone().sub(cen)) < 0) nn.negate();
        const b = pos.length / 3; pts.forEach((p, i) => { pos.push(p[0], p[1], p[2]); nor.push(nn.x, nn.y, nn.z); meta.push(9, (s.x * 0.13 + s.z * 0.29) % 5, L, W); rmp.push(rm[i][0], rm[i][1], s.top, face); });
        for (let i = 1; i < pts.length - 1; i++) idx.push(b, b + i, b + i + 1);
      };
      quad([P(0, -1, 0), P(0, 1, 0), P(1, 1, s.top), P(1, -1, s.top)], [[0, -1], [0, 1], [1, 1], [1, -1]], 0);
      quad([P(1, -1, 0), P(1, 1, 0), P(1, 1, s.top), P(1, -1, s.top)], [[1, -1], [1, 1], [1, 1], [1, -1]], 1);
      quad([P(0, -1, 0), P(1, -1, 0), P(1, -1, s.top)], [[0, -1], [1, -1], [1, -1]], 2);
      quad([P(0, 1, 0), P(1, 1, 0), P(1, 1, s.top)], [[0, 1], [1, 1], [1, 1]], 2);
    });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("aMeta", new T.Float32BufferAttribute(meta, 4)); g.setAttribute("aRamp", new T.Float32BufferAttribute(rmp, 4)); g.setIndex(idx); return g;
  }
  // cartes de lumière du sol, l'occlusion sous les blocs et la lueur autour
  function lightMaps(ar, pal) {
    const M = 26, w = ar.hx * 2 + M * 2, d = ar.hz * 2 + M * 2; const px = 1024, py = Math.max(256, Math.round(1024 * d / w));
    const mk = (bg) => { const cv = document.createElement("canvas"); cv.width = px; cv.height = py; const c = cv.getContext("2d"); c.fillStyle = bg; c.fillRect(0, 0, px, py); return { cv, c }; };
    const gl = mk("#000"), ao = mk("#000"); const sx = px / w, sz = py / d; const X = (x) => (x + ar.hx + M) * sx, Z = (z) => (z + ar.hz + M) * sz;
    const hexs = (n, k) => { const c = col(n); return "rgb(" + Math.round(c.r * 255 * k) + "," + Math.round(c.g * 255 * k) + "," + Math.round(c.b * 255 * k) + ")"; };
    ar.surfaces.forEach((s) => {
      const bridge = s.t === "box" && s.bot > 0.5; const e = bridge ? 2 : 0.8;
      ao.c.save(); ao.c.shadowColor = "#fff"; ao.c.shadowBlur = (bridge ? 9 : 8) * sx; ao.c.fillStyle = bridge ? "rgba(255,255,255,0.55)" : "#fff"; ao.c.fillRect(X(s.x - s.w / 2 - e + 1), Z(s.z - s.d / 2 - e + 1), (s.w + 2 * e - 2) * sx, (s.d + 2 * e - 2) * sz); ao.c.restore();
      gl.c.save(); gl.c.globalCompositeOperation = "lighter"; const kind = KIND[s.k] || 0; const hot = s.t === "ramp" ? pal.accent : kind === 2 ? pal.accent : pal.edge; const k = s.t === "ramp" ? 0.5 : kind === 1 ? 0.2 : bridge ? 0.28 : kind === 4 ? 0.3 : 0.4;
      gl.c.shadowColor = hexs(hot, 1); gl.c.shadowBlur = 16 * sx; gl.c.strokeStyle = hexs(hot, k); gl.c.lineWidth = 2.2 * sx; gl.c.strokeRect(X(s.x - s.w / 2), Z(s.z - s.d / 2), s.w * sx, s.d * sz);
      gl.c.restore();
    });
    // les ombres des blocs sont creusées après, pour que le sol sous un bloc reste sombre
    const tg = new T.CanvasTexture(gl.cv), ta = new T.CanvasTexture(ao.cv); [tg, ta].forEach((t) => { t.minFilter = T.LinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.flipY = false; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; }); // flipY coupé, sinon les lueurs et ombres du sol étaient retournées dans le sens de la profondeur
    return { tg, ta, map: new T.Vector4(-ar.hx - M, -ar.hz - M, w, d) };
  }
  function skyDome(look, pal) {
    const mat = new T.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { uZen: { value: col(pal.sky0) }, uHor: { value: col(pal.sky1) }, uHalo: { value: col(pal.glow).multiplyScalar(0.75) }, uBodyC: { value: new T.Color(look.c[0], look.c[1], look.c[2]) }, uBodyHalo: { value: new T.Color(look.halo[0], look.halo[1], look.halo[2]) },
        uBodyDir: { value: new T.Vector3(look.body[0], look.body[1], look.body[2]) }, uBodyR: { value: look.r }, uTime: U.uTime, uStars: { value: look.stars }, uStripes: { value: look.stripes } } });
    const m = new T.Mesh(new T.SphereGeometry(1200, 32, 20), mat); m.renderOrder = -10; m.frustumCulled = false; return m;
  }
  // horizon, les pièces sont ajoutées dans une même géométrie
  function skyline(ar, look, quality, pal) {
    const rnd = rng32(1000 + ar.hx * 7 + ar.hz * 3); const pos = [], nor = [], meta = []; const add = (geo, m, seed, hgt, kind, base) => {
      const g = geo.index ? geo.toNonIndexed() : geo; const pa = g.attributes.position, na = g.attributes.normal; const nm = new T.Matrix3().getNormalMatrix(m); const v = new T.Vector3();
      for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); meta.push(seed, hgt, kind, base); }
      if (g !== geo) g.dispose();
    };
    const B = new T.BoxGeometry(1, 1, 1); const M = new T.Matrix4();
    const cand = []; const bld = (x, z, w, d, h, kind, base) => { M.compose(new T.Vector3(x, (base || 0) + h / 2, z), new T.Quaternion(), new T.Vector3(w, h, d)); add(B, M, rnd() * 50, h, kind || 0, base || 0); if (!kind && !base && h > 46 && w > 12) cand.push([x, z, w, d, h]); };
    const R0 = Math.hypot(ar.hx, ar.hz) + 26; const inside = (x, z, m) => Math.abs(x) < ar.hx + m && Math.abs(z) < ar.hz + m;
    const N = quality === "low" ? 0.45 : 1; const st = look.style;
    const ring = (count, rmin, rmax, hmin, hmax, wmin, wmax, kind) => { for (let i = 0; i < count * N; i++) { const a = rnd() * Math.PI * 2, r = rmin + (rmax - rmin) * Math.pow(rnd(), 0.8); const x = Math.cos(a) * r * (ar.hx / Math.hypot(ar.hx, ar.hz)) * 1.25, z = Math.sin(a) * r * (ar.hz / Math.hypot(ar.hx, ar.hz)) * 1.25; if (inside(x, z, 40)) continue; const h = hmin + (hmax - hmin) * rnd() * (0.4 + 0.6 * rnd()); const w = wmin + (wmax - wmin) * rnd(), d = wmin + (wmax - wmin) * rnd(); bld(x, z, w, d, h, kind); } };
    if (st === "ville") { ring(120, R0 + 30, R0 + 330, 40, 170, 14, 34, 0); ring(90, R0 + 300, R0 + 640, 110, 300, 22, 52, 0); }
    else if (st === "port") {
      ring(60, R0 + 30, R0 + 150, 8, 26, 26, 70, 0); ring(70, R0 + 220, R0 + 560, 70, 250, 20, 50, 0);
      // grues le long des bords nord et sud
      for (let i = 0; i < 9 * N; i++) { const sx = i % 2 ? 1 : -1, x = (-ar.hx + 28 + (i / 9) * (ar.hx * 2 - 56)), z = sx * (ar.hz + 46 + rnd() * 20); bld(x - 9, z, 3, 3, 62, 1); bld(x + 9, z, 3, 3, 62, 1); bld(x, z, 26, 3, 3, 1, 59); bld(x + 24 * (rnd() < 0.5 ? 1 : -1), z, 42, 2.4, 2.4, 1, 60); bld(x, z, 1.2, 1.2, 1.2, 2, 63.5); }
    } else if (st === "usine") {
      ring(70, R0 + 30, R0 + 260, 14, 60, 30, 70, 0);
      for (let i = 0; i < 16 * N; i++) { const a = rnd() * Math.PI * 2, r = R0 + 60 + rnd() * 320; const x = Math.cos(a) * r * 1.1, z = Math.sin(a) * r * 0.9; if (inside(x, z, 50)) continue; const h = 70 + rnd() * 80; bld(x, z, 9, 9, h, 1); bld(x, z, 10, 10, 7, 1, h - 7); bld(x, z, 2.4, 2.4, 2.4, 2, h); }
      for (let i = 0; i < 10 * N; i++) { const a = rnd() * Math.PI * 2, r = R0 + 120 + rnd() * 300; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (inside(x, z, 60)) continue; const cg = new T.CylinderGeometry(14, 26, 70, 14, 1, true); M.compose(new T.Vector3(x, 35, z), new T.Quaternion(), new T.Vector3(1, 1, 1)); add(cg, M, rnd() * 50, 70, 1, 0); }
    } else if (st === "parc") {
      ring(40, R0 + 120, R0 + 520, 60, 220, 8, 16, 0);
      for (let i = 0; i < 70 * N; i++) { const a = rnd() * Math.PI * 2, r = R0 + 30 + rnd() * 280; const x = Math.cos(a) * r * 1.1, z = Math.sin(a) * r * 0.95; if (inside(x, z, 36)) continue; const h = 20 + rnd() * 46; const co = new T.ConeGeometry(7 + rnd() * 7, h, 7, 1, true); M.compose(new T.Vector3(x, h / 2, z), new T.Quaternion(), new T.Vector3(1, 1, 1)); add(co, M, rnd() * 50, h, 1, 0); }
      for (let i = 0; i < 5; i++) { const a = rnd() * Math.PI * 2, r = R0 + 180 + rnd() * 200; const x = Math.cos(a) * r, z = Math.sin(a) * r; const sg = new T.SphereGeometry(30 + rnd() * 20, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); M.compose(new T.Vector3(x, 0, z), new T.Quaternion(), new T.Vector3(1, 1, 1)); add(sg, M, rnd() * 50, 50, 1, 0); }
    } else if (st === "dunes") {
      [[R0 + 90, 26, 0.0, 1], [R0 + 230, 54, 1.7, 1], [R0 + 420, 90, 3.1, 1]].forEach(([r, amp, ph, kd], li) => {
        const steps = 140; for (let i = 0; i < steps; i++) {
          const a0 = i / steps * Math.PI * 2, a1 = (i + 1) / steps * Math.PI * 2; const hh = (a) => amp * (0.45 + 0.35 * Math.sin(a * 5 + ph) + 0.2 * Math.sin(a * 13 + ph * 2) + 0.1 * Math.sin(a * 29));
          const p = (a, y) => [Math.cos(a) * r * 1.22, y, Math.sin(a) * r * 1.0]; const A = p(a0, -4), Bp = p(a1, -4), C = p(a1, hh(a1)), D = p(a0, hh(a0));
          [[A, Bp, C], [A, C, D]].forEach((tri) => tri.forEach((q) => { pos.push(q[0], q[1], q[2]); nor.push(0, 0, 1); meta.push(li * 7, hh(a0) + 4, kd, -4); }));
        }
      });
      for (let i = 0; i < 6 * N; i++) { const a = rnd() * Math.PI * 2, r = R0 + 120 + rnd() * 200; const x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r; const h = 60 + rnd() * 90; const co = new T.ConeGeometry(10, h, 4, 1, true); M.compose(new T.Vector3(x, h / 2, z), new T.Quaternion().setFromEuler(new T.Euler(0, rnd() * 3, 0)), new T.Vector3(1, 1, 1)); add(co, M, rnd() * 50, h, 1, 0); }
    }
    // enseignes néon collées sur les grandes tours, tournées vers l'arène
    if (st === "ville" || st === "port" || st === "usine") {
      const nS = Math.round((st === "ville" ? 70 : st === "port" ? 40 : 26) * N);
      for (let i = 0; i < nS && cand.length; i++) {
        const c = cand[Math.floor(rnd() * cand.length)]; const x = c[0], z = c[1], w = c[2], d = c[3], h = c[4]; const dx = -x, dz = -z; const hh = h * (0.18 + 0.34 * rnd()); const yc = h * (0.3 + 0.5 * rnd());
        if (Math.abs(dx) * (ar.hz + 1) > Math.abs(dz) * (ar.hx + 1)) { const sx = Math.sign(dx) * (w / 2 + 0.6); M.compose(new T.Vector3(x + sx, yc, z + (rnd() - 0.5) * d * 0.6), new T.Quaternion(), new T.Vector3(1.0, hh, 1.8 + rnd() * 2.6)); }
        else { const sz = Math.sign(dz) * (d / 2 + 0.6); M.compose(new T.Vector3(x + (rnd() - 0.5) * w * 0.6, yc, z + sz), new T.Quaternion(), new T.Vector3(1.8 + rnd() * 2.6, hh, 1.0)); }
        add(B, M, rnd() * 50, h, 3, 0);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("aMeta", new T.Float32BufferAttribute(meta, 4)); B.dispose(); return g;
  }
  // bornes lumineuses le long du bord
  function posts(ar, pal) {
    const parts = []; const bar = new T.BoxGeometry(0.7, 1, 0.7), top = new T.BoxGeometry(1.4, 0.6, 1.4); const dark = new T.Color(pal.block).multiplyScalar(0.5), neon = col(pal.edge), acc = col(pal.accent);
    const put = (x, z, k) => { const h = 9; parts.push({ geo: bar, m: G.mat4(x, h / 2, z, 0, 0, 0, 1, h, 1), c: dark }); parts.push({ geo: top, m: G.mat4(x, h + 0.2, z), c: k % 2 ? neon : acc }); parts.push({ geo: bar, m: G.mat4(x, h * 0.55, z, 0, 0, 0, 1.12, 0.05, 1.12), c: neon }); };
    let k = 0; for (let x = -ar.hx; x <= ar.hx + 0.1; x += 40) { put(x, -ar.hz - 1.2, k++); put(x, ar.hz + 1.2, k++); } for (let z = -ar.hz + 40; z < ar.hz - 0.1; z += 40) { put(-ar.hx - 1.2, z, k++); put(ar.hx + 1.2, z, k++); }
    const geo = G.merge(parts); bar.dispose(); top.dispose(); return geo;
  }

  // ---------------------------------------------------------------- projecteurs et trafic aérien
  const BEAM_VS = `${G.FOG_VS_DECL} uniform float uTime, uPhase, uSpeed, uTilt; varying float vH; varying float vNdv;
    void main(){ vec3 p = position; vH = clamp(p.y / 620.0, 0.0, 1.0); float ct = cos(uTilt), st = sin(uTilt); p = vec3(p.x, p.y * ct - p.z * st, p.y * st + p.z * ct);
      float a = uPhase + uTime * uSpeed; float ca = cos(a), sa = sin(a); p = vec3(p.x * ca + p.z * sa, p.y, -p.x * sa + p.z * ca);
      vec3 nr = normalize(vec3(position.x, 0.0, position.z) + 1e-5); nr = vec3(nr.x, nr.y * ct - nr.z * st, nr.y * st + nr.z * ct); nr = vec3(nr.x * ca + nr.z * sa, nr.y, -nr.x * sa + nr.z * ca);
      vec4 wp = modelMatrix * vec4(p, 1.0); vWorld = wp.xyz; vNdv = abs(dot(normalize(cameraPosition - wp.xyz), nr)); gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const BEAM_FS = `${G.FOG_FS_DECL} uniform vec3 uCol; varying float vH; varying float vNdv; void main(){ float a = pow(1.0 - vH, 1.5) * smoothstep(0.0, 0.03, vH) * 0.34 * pow(clamp(vNdv, 0.0, 1.0), 2.2); vec3 c = uCol * a * (1.0 - fogK() * 0.8); gl_FragColor = vec4(c, 1.0); }`;
  function beams(ar, look, pal, quality) {
    const g = new T.Group(); if (look.style === "dunes") return g; const rnd = rng32(77 + ar.hx);
    const n = quality === "low" ? 2 : look.style === "parc" ? 3 : 5; const R0 = Math.hypot(ar.hx, ar.hz) + 70;
    const geo = new T.CylinderGeometry(1.0, 8, 620, 16, 1, true); geo.translate(0, 310, 0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.5; const c = col(i % 2 ? pal.edge : pal.accent).lerp(new T.Color(1, 1, 1), 0.15);
      const m = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: BEAM_VS, fragmentShader: BEAM_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
        uniforms: { uTime: U.uTime, uFogC: U.uFogC, uFogD: U.uFogD, uFocus: U.uFocus, uCol: { value: c }, uPhase: { value: rnd() * 6.28 }, uSpeed: { value: (0.07 + rnd() * 0.08) * (i % 2 ? 1 : -1) }, uTilt: { value: 0.28 + rnd() * 0.22 } } }));
      m.position.set(Math.cos(a) * R0 * (ar.hx / Math.hypot(ar.hx, ar.hz)) * 1.2, 0, Math.sin(a) * R0 * (ar.hz / Math.hypot(ar.hx, ar.hz)) * 1.2); m.frustumCulled = false; m.renderOrder = 4; g.add(m);
    }
    return g;
  }
  const TRAF_VS = `attribute vec4 aT; uniform float uTime; uniform vec3 uCol, uCol2; varying vec3 vC; varying float vA;
    void main(){ float u = fract(aT.x + uTime * aT.y); float len = aT.z; float lane = aT.w; float hgt = 60.0 + mod(lane * 37.0, 150.0); float dirs = mod(lane, 2.0) < 1.0 ? 1.0 : -1.0; float ang = lane * 0.9;
      vec3 p = vec3((u - 0.5) * len * dirs, hgt, (mod(lane * 53.0, 300.0) - 150.0) * 1.9); p = vec3(p.x * cos(ang) - p.z * sin(ang), p.y, p.x * sin(ang) + p.z * cos(ang));
      float tr = fract(aT.x * 7.0); vC = mix(uCol, uCol2, step(0.5, tr)); vA = smoothstep(0.0, 0.05, u) * smoothstep(1.0, 0.9, u);
      vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(2600.0 / max(1.0, -mv.z), 2.0, 12.0); }`;
  const TRAF_FS = `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a * 1.6; gl_FragColor = vec4(vC * a * vA, 1.0); }`;
  function traffic(ar, look, pal, quality) {
    if (look.style === "dunes" || look.style === "parc" || quality === "low") return null; const rnd = rng32(311 + ar.hz);
    const veh = quality === "high" ? 46 : 26, tail = 5, n = veh * tail; const at = new Float32Array(n * 4), pos = new Float32Array(n * 3);
    for (let v = 0; v < veh; v++) { const ph = rnd(), sp = 0.012 + rnd() * 0.02, len = 700 + rnd() * 500, lane = Math.floor(rnd() * 9);
      for (let t = 0; t < tail; t++) { const o = (v * tail + t) * 4; at[o] = ph - t * 0.0035 * (0.012 / sp); at[o + 1] = sp; at[o + 2] = len; at[o + 3] = lane; } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("aT", new T.BufferAttribute(at, 4));
    const m = new T.Points(g, new T.ShaderMaterial({ vertexShader: TRAF_VS, fragmentShader: TRAF_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { uTime: U.uTime, uCol: { value: col(pal.win1).lerp(new T.Color(1, 1, 1), 0.3) }, uCol2: { value: col(pal.win2).lerp(new T.Color(1, 1, 1), 0.2) } } }));
    m.frustumCulled = false; m.renderOrder = 4; return m;
  }

  function build(ar, quality) {
    const pal = ar.pal; const look = LOOK[ar.id] || LOOK.port; const group = new T.Group(); const owned = [];
    const uni = (extra) => Object.assign({ uTime: U.uTime, uFogC: U.uFogC, uFogD: U.uFogD, uFocus: U.uFocus }, extra);
    U.uFogC.value.setHex(pal.fog);
    const cB = col(pal.block), cE = col(pal.edge), cA = col(pal.accent), c1 = col(pal.win1), c2 = col(pal.win2), cH = col(pal.sky1);
    const lm = lightMaps(ar, pal); owned.push(lm.tg, lm.ta);
    // sol
    const floor = new T.Mesh(new T.PlaneGeometry(2600, 2600), new T.ShaderMaterial({ vertexShader: FLOOR_VS, fragmentShader: FLOOR_FS, extensions: { derivatives: true }, fog: false,
      uniforms: uni({ tGlow: { value: lm.tg }, tAO: { value: lm.ta }, tRefl: G.RU.tRefl, uReflM: G.RU.uReflM, uReflK: G.RU.uReflK, uMap: { value: lm.map }, uHalf: { value: new T.Vector2(ar.hx, ar.hz) }, uGrid: { value: col(pal.grid) }, uGrid2: { value: cE }, uAcc: { value: cA }, uFloor: { value: col(pal.floor).multiplyScalar(1.2) }, uEdge: { value: cE } }) }));
    floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; group.add(floor); // dessiné après les blocs et les motos, ses parties cachées ne coûtent plus rien
    // blocs et rampes
    const sU = uni({ uBlock: { value: cB }, uEdge: { value: cE }, uAcc: { value: cA }, uWin1: { value: c1 }, uWin2: { value: c2 } });
    const sm = new T.Mesh(boxGeo(ar), new T.ShaderMaterial({ vertexShader: SURF_VS, fragmentShader: SURF_FS, uniforms: sU, extensions: { derivatives: true }, fog: false })); sm.frustumCulled = false; group.add(sm);
    const rm = new T.Mesh(rampGeo(ar), new T.ShaderMaterial({ vertexShader: RAMP_VS, fragmentShader: RAMP_FS, uniforms: uni({ uBlock: { value: cB }, uEdge: { value: cE }, uAcc: { value: cA } }), side: T.DoubleSide, extensions: { derivatives: true }, fog: false })); rm.frustumCulled = false; group.add(rm);
    // ciel et horizon
    group.add(skyDome(look, pal));
    const sk = new T.Mesh(skyline(ar, look, quality, pal), new T.ShaderMaterial({ vertexShader: SKYL_VS, fragmentShader: SKYL_FS, side: T.DoubleSide, fog: false, extensions: { derivatives: true }, uniforms: uni({ uBlock: { value: cB }, uEdge: { value: cE }, uAcc: { value: cA }, uWin1: { value: c1 }, uWin2: { value: c2 }, uHor: { value: cH } }) })); sk.frustumCulled = false; group.add(sk);
    group.add(beams(ar, look, pal, quality)); const tf = traffic(ar, look, pal, quality); if (tf) group.add(tf);
    // murs de force
    const wallH = 26; const wm = (len) => new T.ShaderMaterial({ vertexShader: WALL_VS, fragmentShader: WALL_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, extensions: { derivatives: true }, fog: false, uniforms: { uTime: U.uTime, uEdge: { value: cE.clone() }, uFocus: U.uFocus, uSize: { value: new T.Vector2(len, wallH) } } });
    const walls = [];
    [[0, -ar.hz, ar.hx * 2, 0, 0, -1], [0, ar.hz, ar.hx * 2, 0, 0, 1], [-ar.hx, 0, ar.hz * 2, Math.PI / 2, 1, -1], [ar.hx, 0, ar.hz * 2, Math.PI / 2, 1, 1]].forEach(([x, z, l, r, ax, sg]) => { const m = new T.Mesh(new T.PlaneGeometry(l, wallH), wm(l)); m.position.set(x, wallH / 2, z); m.rotation.y = r; m.renderOrder = 5; group.add(m); walls.push({ m, ax, sg, len: l, base: m.material.uniforms.uEdge.value.clone() }); });
    // bornes
    const pg = posts(ar, pal); const pm = new T.Mesh(pg, new T.MeshBasicMaterial({ vertexColors: true })); group.add(pm);
    return { group, disposables: owned, look, floor, walls, ar };
  }
  // l'arène se resserre, f est la part encore ouverte, de 1 à 0,28. Les murs avancent, la lumière du bord suit, et ils virent au rouge.
  const WARN = new T.Color(1.0, 0.22, 0.16);
  function setZone(obj, f) {
    if (!obj || !obj.ar) return; const ar = obj.ar; if (obj.zf === f) return; obj.zf = f;
    if (obj.floor) obj.floor.material.uniforms.uHalf.value.set(ar.hx * f, ar.hz * f);
    const k = Math.min(1, (1 - f) * 6);
    obj.walls.forEach((w) => {
      if (w.ax === 0) { w.m.position.z = w.sg * ar.hz * f; w.m.scale.x = f; w.m.material.uniforms.uSize.value.x = w.len * f; }
      else { w.m.position.x = w.sg * ar.hx * f; w.m.scale.x = f; w.m.material.uniforms.uSize.value.x = w.len * f; }
      w.m.material.uniforms.uEdge.value.copy(w.base).lerp(WARN, k);
    });
  }
  function dispose(obj) {
    obj.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
    obj.disposables.forEach((t) => t.dispose());
  }
  window.DLScene = { build, dispose, setZone, LOOK };
})();
