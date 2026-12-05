// ============================================================
// GRAND LARGUE — Décor, la mer, le ciel, les îles, les bouées
// Tout est fabriqué par le code, sans fichier de modèle.
// ============================================================
(function () {
  const T = THREE; const S = GlSim; const TAU = Math.PI * 2;

  // ---------- ambiances ----------
  const AMB = {
    lagon: { top: "#3f9be0", hor: "#cdeefb", fog: 0xbfe6f6, deep: 0x0b6a95, mid: 0x1696b6, shallow: 0x46e0cf, sun: 0xfff4dc, sunI: 2.0, hemiS: 0xcfeaff, hemiG: 0x3a6a70, hemiI: 0.9, elev: 52, az: 35, sand: 0xf1dfaa, grass: 0x3f9a45, grass2: 0x5fb34a, rock: 0xa19584, props: "palm", night: 0, foam: 1, amp: 0.9, fogD: 0.0011 },
    bretagne: { top: "#5f8fb8", hor: "#e3ebef", fog: 0xd3dee5, deep: 0x0f3d5a, mid: 0x1d5c78, shallow: 0x3f8f8e, sun: 0xfff1e0, sunI: 2.0, hemiS: 0xd9e6ef, hemiG: 0x3c4a44, hemiI: 1.05, elev: 38, az: -60, sand: 0xd9cfb3, grass: 0x5f8a3f, grass2: 0x8a6a8e, rock: 0x7f8389, props: "pine", night: 0, foam: 1.2, amp: 1.25, fogD: 0.0013 },
    couchant: { top: "#3e3f86", hor: "#ffb466", fog: 0xf2a874, deep: 0x23315f, mid: 0x3c4c7c, shallow: 0x4b8790, sun: 0xffb36b, sunI: 2.5, hemiS: 0xffc89a, hemiG: 0x4a3550, hemiI: 0.85, elev: 9, az: 150, sand: 0xe8c48c, grass: 0x8c9a4c, grass2: 0x6f8a3c, rock: 0xb38b6e, props: "med", night: 0, foam: 0.9, amp: 0.8, fogD: 0.0012 },
    nuit: { top: "#03081a", hor: "#1d2f5c", fog: 0x14234a, deep: 0x04112a, mid: 0x082348, shallow: 0x0f4a5c, sun: 0xb9cbff, sunI: 0.8, hemiS: 0x7d94d4, hemiG: 0x1b2a46, hemiI: 1.0, elev: 34, az: -120, sand: 0x9a96a0, grass: 0x2f5a46, grass2: 0x3a4f5e, rock: 0x5a5f72, props: "lantern", night: 1, foam: 0.7, amp: 0.85, fogD: 0.0012 },
  };

  // ---------- bruit ----------
  function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); const xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return S.lerp(S.lerp(hash2(xi, yi), hash2(xi + 1, yi), u), S.lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v); }

  // ---------- géométrie, fusion de pièces colorées ----------
  // chaque pièce est une géométrie non indexée avec une couleur unie, on fusionne tout en un seul maillage
  function Builder() { this.pos = []; this.col = []; }
  Builder.prototype.add = function (geo, color, mat4) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (mat4) g.applyMatrix4(mat4);
    const p = g.attributes.position.array; const c = new T.Color(color).convertSRGBToLinear();
    const vc = g.attributes.color ? g.attributes.color.array : null;
    for (let i = 0; i < p.length; i += 3) { this.pos.push(p[i], p[i + 1], p[i + 2]); if (vc) this.col.push(vc[i], vc[i + 1], vc[i + 2]); else this.col.push(c.r, c.g, c.b); }
    if (g !== geo) g.dispose(); geo.dispose();
  };
  Builder.prototype.mesh = function (mat) {
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.col, 3)); g.computeVertexNormals();
    return new T.Mesh(g, mat);
  };
  const M4 = (x, y, z, ry, sx, sy, sz, rx, rz) => { const m = new T.Matrix4(); m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx || 1, sy || sx || 1, sz || sx || 1)); return m; };
  function jitter(geo, amt, r) { const p = geo.attributes.position; const seen = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + "," + p.getY(i).toFixed(3) + "," + p.getZ(i).toFixed(3); let d = seen.get(k); if (!d) { d = [(r() - 0.5) * amt, (r() - 0.5) * amt, (r() - 0.5) * amt]; seen.set(k, d); } p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]); } return geo; }

  // ---------- la mer ----------
  const MAXI = 16, MAXG = 40, MAXB = 8;
  const waterVS = `
    uniform float uTime; uniform float uWf; uniform float uAmp; uniform vec2 uOff;
    varying vec3 vW; varying vec3 vN;
    const float PI2 = 6.2831853;
    void wave(inout float y, inout vec2 d, vec2 p, float A, float L, float off, float i) {
      float a = uWf + 3.14159265 + off * 0.35; vec2 k = vec2(sin(a), cos(a)); float kk = PI2 / L; float c = sqrt(9.8 / kk);
      float ph = kk * dot(k, p) - kk * c * uTime + i * 1.7; y += A * uAmp * sin(ph); d += A * uAmp * kk * cos(ph) * k;
    }
    void main() {
      vec3 p = position; p.xz += uOff; float y = 0.0; vec2 d = vec2(0.0);
      wave(y, d, p.xz, 0.26, 34.0, 0.0, 0.0); wave(y, d, p.xz, 0.16, 19.0, 0.9, 1.0); wave(y, d, p.xz, 0.08, 11.0, 2.1, 2.0); wave(y, d, p.xz, 0.05, 6.5, -1.2, 3.0);
      p.y = y; vW = p; vN = normalize(vec3(-d.x, 1.0, -d.y));
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    }`;
  const waterFS = `
    uniform float uTime; uniform float uWf; uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uShallow; uniform vec3 uHor; uniform vec3 uTop; uniform vec3 uFog; uniform float uFogD;
    uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uCam; uniform float uNight; uniform float uFoam; uniform float uCaps;
    uniform vec4 uIsl[${MAXI}]; uniform int uNI; uniform vec4 uGust[${MAXG}]; uniform int uNG; uniform vec4 uShade[${MAXB}]; uniform int uNB;
    varying vec3 vW; varying vec3 vN;
    float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
    void main() {
      vec2 p = vW.xz; vec2 wd = vec2(-sin(uWf), -cos(uWf)); vec2 wp = vec2(wd.y, -wd.x);
      // risées et molles
      float g = 0.0;
      for (int i = 0; i < ${MAXG}; i++) { if (i >= uNG) break; vec4 c = uGust[i]; vec2 e = p - c.xy; float q = 1.0 - dot(e, e) / (c.z * c.z); if (q > 0.0) g += c.w * q * q; }
      g = clamp(g, -0.4, 0.55);
      // dévent derrière les bateaux, une ombre très légère sur l'eau
      float sh = 0.0;
      for (int i = 0; i < ${MAXB}; i++) { if (i >= uNB) break; vec4 b = uShade[i]; vec2 e = p - b.xy; float a = dot(e, wd); if (a < 1.5 || a > 48.0) continue; float hw = 4.5 + a * 0.2; float lat = abs(dot(e, wp)); if (lat > hw) continue; sh = max(sh, (1.0 - a / 48.0) * (1.0 - lat / hw)); }
      // petites rides poussées par le vent, plus fortes dans les risées
      vec2 rp = vec2(dot(p, wp), dot(p, wd)); float tt = uTime;
      float rip = 0.0; float amp = 1.0 + g * 1.6 - sh * 0.6;
      vec2 r1 = rp * vec2(0.55, 0.32) - vec2(0.0, tt * 1.6); vec2 r2 = rp * vec2(1.3, 0.8) - vec2(tt * 0.3, tt * 2.6);
      float n1 = vn(r1), n2 = vn(r2), n3 = vn(rp * 2.9 - vec2(0.0, tt * 4.0));
      vec3 N = normalize(vN + vec3(n1 - 0.5, 0.0, n2 - 0.5) * 0.22 * amp + vec3(n3 - 0.5, 0.0, n1 - 0.5) * 0.12 * amp);
      // hauts fonds autour des îles
      float dmin = 1e5;
      for (int i = 0; i < ${MAXI}; i++) { if (i >= uNI) break; vec4 s = uIsl[i]; float d = length(p - s.xy) - s.z; dmin = min(dmin, d); }
      float sha = 1.0 - smoothstep(0.0, 75.0, dmin);
      vec3 V = normalize(uCam - vW); float dist = length(uCam - vW);
      vec3 base = mix(uDeep, uMid, clamp(0.35 + N.y * 0.0 + (n1 - 0.5) * 0.25, 0.0, 1.0));
      base = mix(base, uShallow, sha * sha * 0.95);
      base *= 1.0 - 0.2 * max(g, 0.0) - 0.07 * sh; base = mix(base, base * 1.12 + vec3(0.02), clamp(-g * 1.4, 0.0, 0.5));
      // reflet du ciel
      vec3 R = reflect(-V, N); float fres = 0.025 + 0.975 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
      vec3 sky = mix(uHor, uTop, clamp(R.y * 1.6, 0.0, 1.0));
      vec3 col = mix(base, sky * 0.82, clamp(fres, 0.0, 0.6));
      // soleil ou lune
      float sd = max(dot(R, uSunDir), 0.0); float sp = pow(sd, mix(420.0, 900.0, uNight)); float glit = pow(sd, 60.0) * step(0.8, vn(rp * 7.0 + tt * 1.3));
      col += uSunCol * (sp * 2.2 + glit * 0.9 * (1.0 - uNight * 0.4));
      // écume au bord des îles
      // moutons dans les risées par vent frais
      float caps = smoothstep(0.9, 1.0, n2 * n3 * 1.25 + max(g, 0.0) * 0.5) * 0.45 * uFoam * uCaps;
      col = mix(col, vec3(0.92, 0.96, 1.0) * (1.0 - uNight * 0.6), caps);
      float fog = 1.0 - exp(-uFogD * uFogD * dist * dist);
      col = mix(col, uFog, clamp(fog, 0.0, 1.0));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`;
  function makeWater(amb) {
    const size = 1400, seg = 180;
    const geo = new T.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    const u = {
      uTime: { value: 0 }, uWf: { value: 0 }, uAmp: { value: amb.amp }, uOff: { value: new T.Vector2() },
      uDeep: { value: new T.Color(amb.deep) }, uMid: { value: new T.Color(amb.mid) }, uShallow: { value: new T.Color(amb.shallow) }, uHor: { value: new T.Color(amb.hor) }, uTop: { value: new T.Color(amb.top) }, uFog: { value: new T.Color(amb.fog) }, uFogD: { value: amb.fogD },
      uSunDir: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color(amb.sun) }, uCam: { value: new T.Vector3() }, uNight: { value: amb.night }, uFoam: { value: amb.foam }, uCaps: { value: 1 },
      uIsl: { value: Array.from({ length: MAXI }, () => new T.Vector4()) }, uNI: { value: 0 }, uGust: { value: Array.from({ length: MAXG }, () => new T.Vector4()) }, uNG: { value: 0 }, uShade: { value: Array.from({ length: MAXB }, () => new T.Vector4()) }, uNB: { value: 0 },
    };
    const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: waterVS, fragmentShader: waterFS });
    const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -1;
    return m;
  }

  // ---------- îles ----------
  function islandMesh(I, amb, r) {
    const n = I.rs.length; const F = [0, 0.16, 0.32, 0.47, 0.6, 0.71, 0.8, 0.86, 0.91, 0.96, 1.0, 1.05, 1.15, 1.4];
    const hs = (f, a) => {
      if (f >= 1.0) return f >= 1.4 ? -6 : f >= 1.15 ? -2.4 : f >= 1.05 ? -0.75 : 0.08;
      if (f >= 0.96) return 0.42; if (f >= 0.91) return 0.85; if (f >= 0.86) return 1.3;
      const k = 1 - Math.pow(f / 0.86, 2.0); const nz = vnoise(Math.cos(a) * 2.2 + I.seed % 97, Math.sin(a) * 2.2 + f * 3);
      return 1.9 + (I.h - 1.9) * k * (0.6 + 0.8 * nz);
    };
    const pos = [], col = []; const lin = (h) => new T.Color(h).convertSRGBToLinear(); const cS = lin(amb.sand), cG = lin(amb.grass), cG2 = lin(amb.grass2), cR = lin(amb.rock), cW = lin(amb.sand).multiplyScalar(0.5);
    const P = (i, j) => { const a = (i % n) / n * TAU; const R = I.rs[i % n] * F[j]; return [I.x + Math.sin(a) * R, hs(F[j], a), I.z + Math.cos(a) * R, a]; };
    const cGl = cG.clone().lerp(new T.Color(1, 1, 0.8), 0.18), cGd = cG.clone().multiplyScalar(0.72);
    const colorOf = (y, slope, a) => { if (y < 0.25) return cW; if (y < 1.4) return cS; if (slope > 1.05 || y > I.h * 0.9) return cR; if (vnoise(Math.cos(a) * 3 + I.seed % 31, y * 0.25) > 0.72) return cG2; const k = S.clamp((y - 1.4) / Math.max(4, I.h - 1.4), 0, 1); return k < 0.25 ? cGl : k > 0.65 ? cGd : cG; };
    for (let i = 0; i < n; i++) for (let j = 0; j < F.length - 1; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1);
      const tri = (p1, p2, p3) => {
        const y = (p1[1] + p2[1] + p3[1]) / 3; const dx = Math.hypot(p1[0] - p3[0], p1[2] - p3[2]) || 1; const slope = Math.abs(p1[1] - p3[1]) / dx;
        const cc = colorOf(y, slope, p1[3]); const sh = 0.96 + r() * 0.06;
        [p1, p2, p3].forEach((q) => { pos.push(q[0], q[1], q[2]); col.push(cc.r * sh, cc.g * sh, cc.b * sh); });
      };
      if (j === 0) { tri(a, c, d); } else { tri(a, c, b); tri(b, c, d); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    // ruban d'écume qui suit exactement le rivage
    const fp = [], fk = [];
    for (let i = 0; i <= n; i++) { const a = (i % n) / n * TAU; const R = I.rs[i % n]; [0.975, 1.075].forEach((f, k) => { fp.push(I.x + Math.sin(a) * R * f, 0.2, I.z + Math.cos(a) * R * f); fk.push(k, i / n * R * TAU / 9); }); }
    const fi = []; for (let i = 0; i < n; i++) { const a = i * 2; fi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const fg = new T.BufferGeometry(); fg.setAttribute("position", new T.Float32BufferAttribute(fp, 3)); fg.setAttribute("fk", new T.Float32BufferAttribute(fk, 2)); fg.setIndex(fi);
    return { foam: fg, geo: g, height: (x, z) => { const a = Math.atan2(x - I.x, z - I.z); const R = S.islandRadius(I, x, z); const f = Math.hypot(x - I.x, z - I.z) / R; return hs(Math.min(f, 1.4), a < 0 ? a + TAU : a); } };
  }

  // ---------- petits décors ----------
  function palm(B, x, y, z, s, r) {
    const lean = (r() - 0.5) * 0.5, dir = r() * TAU; const seg = 6; let px = x, pz = z, py = y; const H = 6.5 * s;
    for (let i = 0; i < seg; i++) {
      const k = (i + 1) / seg; const nx = x + Math.sin(dir) * lean * H * k * k, nz = z + Math.cos(dir) * lean * H * k * k, ny = y + H * k;
      const len = Math.hypot(nx - px, ny - py, nz - pz); const geo = new T.CylinderGeometry(0.16 * s * (1.25 - k * 0.5), 0.2 * s * (1.25 - k * 0.5), len, 6);
      const m = new T.Matrix4().lookAt(new T.Vector3(px, py, pz), new T.Vector3(nx, ny, nz), new T.Vector3(0, 1, 0)); m.multiply(new T.Matrix4().makeRotationX(Math.PI / 2)); m.setPosition((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2);
      B.add(geo, i % 2 ? 0x8a6239 : 0x9b7044, m); px = nx; py = ny; pz = nz;
    }
    const nf = 7; for (let f = 0; f < nf; f++) {
      const a = f / nf * TAU + r() * 0.4; const L = 3.2 * s * (0.85 + r() * 0.3);
      const geo = new T.PlaneGeometry(L, 0.9 * s, 4, 1); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L / 2) / L; p.setY(i, p.getY(i) * (1 - u * 0.75)); p.setZ(i, -u * u * 1.6 * s); }
      geo.translate(L / 2, 0, 0); geo.rotateX(-Math.PI / 2 + 0.25);
      B.add(geo, f % 2 ? 0x3f9a45 : 0x2f8a3c, M4(px, py, pz, a, 1, 1, 1));
      const g2 = geo.clone(); B.add(g2, 0x2d7a36, M4(px, py - 0.02, pz, a, 1, 1, 1, Math.PI));
    }
    B.add(new T.SphereGeometry(0.35 * s, 5, 4), 0x6b4a2a, M4(px, py - 0.25 * s, pz));
  }
  function pine(B, x, y, z, s, r, umbrella) {
    if (umbrella) {
      const H = 6 * s; B.add(new T.CylinderGeometry(0.18 * s, 0.26 * s, H, 6), 0x7a5a40, M4(x, y + H / 2, z, 0, 1, 1, 1, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2));
      B.add(jitter(new T.SphereGeometry(2.6 * s, 7, 4, 0, TAU, 0, Math.PI / 2), 0.6 * s, r), 0x4e7a3a, M4(x, y + H - 0.4 * s, z, r() * TAU, 1, 0.55, 1));
      return;
    }
    const H = 7 * s * (0.8 + r() * 0.4); B.add(new T.CylinderGeometry(0.15 * s, 0.22 * s, H * 0.4, 5), 0x6a4a32, M4(x, y + H * 0.2, z));
    for (let k = 0; k < 3; k++) { const rr = (1.8 - k * 0.45) * s; B.add(new T.ConeGeometry(rr, H * 0.42, 7), k % 2 ? 0x2f6b3e : 0x3a7a44, M4(x, y + H * (0.32 + k * 0.22), z, r() * TAU)); }
  }
  function cypress(B, x, y, z, s, r) { const H = 7.5 * s; B.add(new T.CylinderGeometry(0.12 * s, 0.16 * s, 1.2 * s, 5), 0x5a4030, M4(x, y + 0.6 * s, z)); B.add(jitter(new T.SphereGeometry(1, 6, 6), 0.25, r), 0x2e5a34, M4(x, y + H * 0.55, z, 0, 0.95 * s, H * 0.5, 0.95 * s)); }
  function rock(B, x, y, z, s, r, c) { B.add(jitter(new T.DodecahedronGeometry(1, 0), 0.5, r), c, M4(x, y + 0.2 * s, z, r() * TAU, s * (1 + r() * 0.6), s * (0.6 + r() * 0.5), s * (1 + r() * 0.6))); }
  function house(B, x, y, z, s, r, style, ry) {
    const W = 4.2 * s, D = 3.2 * s, H = 2.8 * s; const wall = style === "med" ? 0xf6f1e8 : style === "lantern" ? 0x8a8f9c : 0xefece4; const roof = style === "med" ? 0xc8643a : style === "lantern" ? 0x34384a : 0x3c4252;
    B.add(new T.BoxGeometry(W, H, D), wall, M4(x, y + H / 2, z, ry));
    const rg = new T.CylinderGeometry(1, 1, W * 1.08, 3); rg.rotateZ(Math.PI / 2); B.add(rg, roof, M4(x, y + H + 0.55 * s, z, ry, 1, 0.75 * s, D * 0.62));
    const sh = style === "bretagne" || style === "pine" ? 0x3a77b8 : style === "med" ? 0x2f8fa8 : 0x6a5a3a;
    B.add(new T.BoxGeometry(0.8 * s, 1.5 * s, 0.1), 0x4a3a2a, M4(x + Math.sin(ry) * (D / 2 + 0.02), y + 0.75 * s, z + Math.cos(ry) * (D / 2 + 0.02), ry));
    [-1, 1].forEach((k) => B.add(new T.BoxGeometry(0.7 * s, 0.7 * s, 0.1), sh, M4(x + Math.sin(ry) * (D / 2 + 0.03) + Math.cos(ry) * k * 1.3 * s, y + 1.7 * s, z + Math.cos(ry) * (D / 2 + 0.03) - Math.sin(ry) * k * 1.3 * s, ry)));
  }
  function lighthouse(B, x, y, z, s) {
    const H = 16 * s; const n = 6;
    for (let i = 0; i < n; i++) { const r0 = 1.9 * s * (1 - i / n * 0.35), r1 = 1.9 * s * (1 - (i + 1) / n * 0.35); B.add(new T.CylinderGeometry(r1, r0, H / n, 14), i % 2 ? 0xd8322f : 0xf7f3ea, M4(x, y + H / n * (i + 0.5), z)); }
    B.add(new T.CylinderGeometry(1.5 * s, 1.5 * s, 0.4 * s, 14), 0x2a2d36, M4(x, y + H + 0.2 * s, z));
    B.add(new T.CylinderGeometry(0.9 * s, 0.9 * s, 1.6 * s, 10), 0xfff2b0, M4(x, y + H + 1.2 * s, z));
    B.add(new T.ConeGeometry(1.2 * s, 1.2 * s, 10), 0xd8322f, M4(x, y + H + 2.6 * s, z));
    B.add(new T.CylinderGeometry(2.6 * s, 2.9 * s, 1.2 * s, 14), 0xe9e4d8, M4(x, y + 0.6 * s, z));
    return y + H + 1.2 * s;
  }
  function lantern(B, x, y, z, s) { B.add(new T.CylinderGeometry(0.06, 0.08, 2.4 * s, 5), 0x2b2b33, M4(x, y + 1.2 * s, z)); }

  // décore une île selon l'ambiance
  function dressIsland(I, amb, hgt, r, out) {
    const B = new Builder(); const style = amb.props; const lights = [];
    const pick = (fmin, fmax) => { for (let k = 0; k < 12; k++) { const a = r() * TAU; const f = fmin + r() * (fmax - fmin); const R = I.rs[Math.floor(a / TAU * I.rs.length) % I.rs.length] * f; const x = I.x + Math.sin(a) * R, z = I.z + Math.cos(a) * R; const y = hgt(x, z); if (y > 0.4) return { x, y, z, a }; } return null; };
    const nTrees = Math.round(I.r / (style === "palm" ? 5.5 : 4.8));
    for (let k = 0; k < nTrees; k++) {
      const p = style === "palm" ? pick(0.55, 0.92) : pick(0.1, 0.85); if (!p) continue; const s = 0.8 + r() * 0.6;
      if (style === "palm") palm(B, p.x, p.y - 0.2, p.z, s, r);
      else if (style === "pine") { if (r() < 0.6) pine(B, p.x, p.y - 0.2, p.z, s, r); else rock(B, p.x, p.y, p.z, 1.2 + r() * 1.5, r, amb.rock); }
      else if (style === "med") { if (r() < 0.55) pine(B, p.x, p.y - 0.2, p.z, s, r, true); else cypress(B, p.x, p.y - 0.2, p.z, s, r); }
      else { if (r() < 0.5) pine(B, p.x, p.y - 0.2, p.z, s * 0.9, r); else palm(B, p.x, p.y - 0.2, p.z, s * 0.9, r); }
    }
    // rochers sur la grève
    const nR = Math.round(I.r / (style === "pine" ? 6 : 14)); for (let k = 0; k < nR; k++) { const p = pick(0.92, 1.04); if (p) rock(B, p.x, Math.max(-0.3, p.y - 0.4), p.z, 0.8 + r() * (style === "pine" ? 2.6 : 1.4), r, amb.rock); }
    // un hameau sur les plus grandes
    if (I.r > 55 && style !== "palm") { const nH = 2 + Math.floor(r() * 4); const c = pick(0.3, 0.6); if (c) for (let k = 0; k < nH; k++) { const x = c.x + (r() - 0.5) * 22, z = c.z + (r() - 0.5) * 22; const y = hgt(x, z); if (y > 1.4) { house(B, x, y - 0.3, z, 0.9 + r() * 0.3, r, style, r() * TAU); if (style === "lantern") lights.push({ x, y: y + 2.2, z }); } } }
    if (style === "palm" && I.r > 60 && r() < 0.6) { const c = pick(0.75, 0.9); if (c) { house(B, c.x, c.y - 0.2, c.z, 1, r, "palm", c.a + Math.PI); } }
    if (style === "lantern") { const nL = Math.round(I.r / 12); for (let k = 0; k < nL; k++) { const p = pick(0.85, 0.95); if (p) { lantern(B, p.x, p.y, p.z, 1); lights.push({ x: p.x, y: p.y + 2.5, z: p.z }); } } }
    out.lights = lights;
    return B;
  }

  // ---------- bouées et bateaux comité ----------
  function markMesh(m, amb) {
    const g = new T.Group(); const B = new Builder();
    if (m.kind === "committee" || m.kind === "finishboat") {
      // petit bateau comité, coque à étrave pointue, cabine et mât à pavillons
      const sh = new T.Shape(); sh.moveTo(-1.9, -4.2); sh.lineTo(1.9, -4.2); sh.lineTo(2.1, 1.2); sh.quadraticCurveTo(1.6, 3.6, 0, 4.8); sh.quadraticCurveTo(-1.6, 3.6, -2.1, 1.2); sh.lineTo(-1.9, -4.2);
      const hull = new T.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 1 }); hull.rotateX(Math.PI / 2); hull.translate(0, 1.2, 0);
      B.add(hull, 0xf6f4ee);
      const band = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); band.rotateX(Math.PI / 2); band.scale(1.04, 1, 1.02); band.translate(0, 1.0, 0); B.add(band, m.kind === "finishboat" ? 0x1c1c1c : 0x1c3d6b);
      B.add(new T.BoxGeometry(2.4, 1.5, 2.6), 0xffffff, M4(0, 2.0, -0.8));
      B.add(new T.BoxGeometry(2.45, 0.45, 2.7), 0x2a5d8f, M4(0, 2.45, -0.8));
      B.add(new T.BoxGeometry(2.6, 0.12, 3.0), 0xe8e8e8, M4(0, 2.75, -0.8));
      B.add(new T.CylinderGeometry(0.06, 0.08, 6.5, 5), 0xd8d8d8, M4(0, 4.6, 1.1));
      B.add(new T.CylinderGeometry(0.03, 0.03, 3.2, 4), 0xd8d8d8, M4(0, 6.6, 1.1, 0, 1, 1, 1, 0, Math.PI / 2));
      const flagC = m.kind === "finishboat" ? [0x111111, 0xffffff] : [0xf28c1d, 0x2050b8, 0xffd21f, 0xe2382b];
      for (let i = 0; i < 4; i++) B.add(new T.PlaneGeometry(1.0, 0.7), flagC[i % flagC.length], M4(-1.2 + i * 0.8, 6.15, 1.1, 0));
      if (m.kind === "finishboat") for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B.add(new T.PlaneGeometry(0.4, 0.4), (i + j) % 2 ? 0x111111 : 0xffffff, M4(0.3 + i * 0.4, 7.3 - j * 0.4, 1.1, Math.PI / 2));
    } else if (m.kind === "pin" || m.kind === "finishpin") {
      B.add(new T.CylinderGeometry(0.9, 1.3, 2.2, 10), m.kind === "finishpin" ? 0xffffff : 0xf26a1b, M4(0, 0.6, 0));
      B.add(new T.CylinderGeometry(0.04, 0.04, 4.2, 4), 0x333333, M4(0, 3.6, 0));
      if (m.kind === "finishpin") { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) B.add(new T.PlaneGeometry(0.45, 0.45), (i + j) % 2 ? 0x111111 : 0xffffff, M4(0.25 + i * 0.45, 5.2 - j * 0.45, 0)); }
      else B.add(new T.PlaneGeometry(1.4, 0.9), 0x2050b8, M4(0.72, 5.2, 0));
    } else {
      B.add(new T.CylinderGeometry(1.05, 1.15, 2.6, 14), 0xffd21f, M4(0, 0.7, 0));
      B.add(new T.CylinderGeometry(1.1, 1.1, 0.5, 14), 0xe2382b, M4(0, 1.3, 0));
      B.add(new T.SphereGeometry(1.05, 12, 6, 0, TAU, 0, Math.PI / 2), 0xffd21f, M4(0, 2.0, 0));
    }
    const mesh = B.mesh(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })); mesh.castShadow = true; g.add(mesh);
    g.position.set(m.x, 0, m.z);
    return g;
  }

  // ---------- nuages, oiseaux, ciel ----------
  function cloud(r, night) {
    const B = new Builder(); const n = 4 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) { const s = 8 + r() * 10; B.add(new T.IcosahedronGeometry(1, 3), night ? 0x3a4a72 : 0xffffff, M4((i - n / 2) * 9 + r() * 4, r() * 3, (r() - 0.5) * 8, 0, s, s * 0.55, s)); }
    return B.mesh(new T.MeshLambertMaterial({ vertexColors: true, emissive: night ? 0x101828 : 0x9aa8b8, transparent: true, opacity: night ? 0.55 : 0.92, fog: false }));
  }
  function glowSprite(color, size) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,255,255,0.85)"); g.addColorStop(0.45, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, color, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); sp.scale.set(size, size, 1); return sp;
  }

  // ---------- le monde d'une manche ----------
  function World(scene, C, quality) {
    this.quality = quality; this.scene = scene; this.C = C; const amb = this.amb = AMB[C.amb] || AMB.lagon; const r = S.mulberry32(S.hashSeed(C.seed + "|deco"));
    this.root = new T.Group(); scene.add(this.root);
    scene.fog = new T.FogExp2(amb.fog, amb.fogD);
    // lumières
    const hemi = new T.HemisphereLight(amb.hemiS, amb.hemiG, amb.hemiI); this.root.add(hemi);
    const sun = this.sun = new T.DirectionalLight(amb.sun, amb.sunI);
    const el = amb.elev * S.D2R, az = amb.az * S.D2R; this.sunDir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    sun.castShadow = quality !== "low"; sun.shadow.mapSize.set(quality === "high" ? 2048 : 1024, quality === "high" ? 2048 : 1024); const sc = sun.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 400; sun.shadow.bias = -0.0008;
    this.root.add(sun); this.root.add(sun.target);
    // mer
    this.water = makeWater(amb); this.root.add(this.water);
    const U = this.water.material.uniforms; U.uSunDir.value.copy(this.sunDir); U.uCaps.value = C.kn >= 16 ? 1.3 : C.kn >= 12 ? 0.7 : 0.25;
    C.islands.slice(0, MAXI).forEach((I, i) => U.uIsl.value[i].set(I.x, I.z, I.rs.reduce((a, b) => a + b, 0) / I.rs.length, 0)); U.uNI.value = Math.min(MAXI, C.islands.length);
    // îles
    const isMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.foamMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new T.Color(amb.night ? 0x9fdcff : 0xffffff) }, uA: { value: amb.night ? 0.55 : 0.85 } },
      vertexShader: "attribute vec2 fk; varying vec2 vK; void main(){ vK = fk; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float uT; uniform vec3 uC; uniform float uA; varying vec2 vK; float h(float x){return fract(sin(x*12.9898)*43758.5453);} float n1(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.0),f*f*(3.0-2.0*f));} void main(){ float w = 0.5 + 0.5 * sin(uT * 1.7 + vK.y * 0.6); float edge = smoothstep(0.0, 0.25, vK.x) * (1.0 - smoothstep(0.35 + w * 0.5, 0.95, vK.x)); float n = n1(vK.y * 3.0 + uT * 0.5); gl_FragColor = vec4(uC, edge * (0.45 + 0.55 * n) * uA); }" });
    const propMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
    this.lights = []; this.beam = null;
    C.islands.forEach((I) => {
      const im = islandMesh(I, amb, r); const m = new T.Mesh(im.geo, isMat); m.receiveShadow = true; m.castShadow = quality === "high"; this.root.add(m);
      const fm = new T.Mesh(im.foam, this.foamMat); fm.renderOrder = 1; this.root.add(fm);
      const out = {}; const B = dressIsland(I, amb, im.height, r, out);
      if (B.pos.length) { const pm = B.mesh(propMat); pm.castShadow = quality !== "low"; pm.receiveShadow = true; this.root.add(pm); }
      out.lights.forEach((l) => this.lights.push(l));
    });
    // un phare sur l'île la plus proche du parcours, sauf au lagon
    if (amb.props !== "palm" && C.islands.length) {
      let best = null, bd = 1e9; C.islands.forEach((I) => { const d = Math.hypot(I.x - C.center.x, I.z - C.center.z) - I.r; if (d < bd) { bd = d; best = I; } });
      const a = Math.atan2(C.center.x - best.x, C.center.z - best.z); const R = S.islandRadius(best, best.x + Math.sin(a) * 10, best.z + Math.cos(a) * 10) * 0.86;
      const x = best.x + Math.sin(a) * R, z = best.z + Math.cos(a) * R; const B = new Builder(); const top = lighthouse(B, x, 0.8, z, 1.1);
      const lm = B.mesh(propMat); lm.castShadow = quality !== "low"; this.root.add(lm);
      this.lighthouse = { x, y: top, z };
      if (amb.night) { const sp = glowSprite(0xfff1b0, 22); sp.position.set(x, top, z); this.root.add(sp);
        const bg = new T.ConeGeometry(9, 140, 16, 1, true); bg.translate(0, -70, 0); bg.rotateX(-Math.PI / 2); const bm = new T.Mesh(bg, new T.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.08, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }));
        bm.position.set(x, top, z); this.root.add(bm); this.beam = bm; }
    }
    // lanternes la nuit
    if (amb.night && this.lights.length) {
      const pts = new Float32Array(this.lights.length * 3); this.lights.forEach((l, i) => { pts[i * 3] = l.x; pts[i * 3 + 1] = l.y; pts[i * 3 + 2] = l.z; });
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,220,150,1)"); g.addColorStop(0.3, "rgba(255,180,90,0.6)"); g.addColorStop(1, "rgba(255,160,60,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pts, 3));
      this.root.add(new T.Points(pg, new T.PointsMaterial({ size: 5, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })));
    }
    // bouées
    this.marks = C.marks.map((m) => { const g = markMesh(m, amb); this.root.add(g); return { m, g, ph: r() * TAU }; });
    // lignes des portes et de départ, dessinées sur l'eau
    // tirets larges posés sur l'eau, plus lisibles que des traits fins
    const dashQuads = (pts, w) => { const P = []; for (let k = 0; k < pts.length; k += 2) { const a = pts[k], b = pts[k + 1]; const dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; const qx = -dz / l * w / 2, qz = dx / l * w / 2;
      P.push(a.x - qx, a.y, a.z - qz, b.x - qx, b.y, b.z - qz, b.x + qx, b.y, b.z + qz, a.x - qx, a.y, a.z - qz, b.x + qx, b.y, b.z + qz, a.x + qx, a.y, a.z + qz); } return P; };
    this.dashQuads = dashQuads;
    this.legLines = C.legs.map((L, i) => {
      const ax = L.a.x, az = L.a.z, bx = L.b.x, bz = L.b.z; const len = Math.hypot(bx - ax, bz - az); const n = Math.max(2, Math.floor(len / 3));
      const pts = []; for (let k = 0; k < n; k++) { if (k % 2) continue; const t0 = k / n, t1 = (k + 1) / n; pts.push({ x: ax + (bx - ax) * t0, y: 0.32, z: az + (bz - az) * t0 }, { x: ax + (bx - ax) * t1, y: 0.32, z: az + (bz - az) * t1 }); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(dashQuads(pts, 0.7), 3));
      const l = new T.Mesh(g, new T.MeshBasicMaterial({ color: L.kind === "finish" ? 0xffffff : L.kind === "start" ? 0xff9a3c : 0xffe15a, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide })); l.renderOrder = 3; this.root.add(l); return l;
    });
    // repère de la prochaine porte, colonne de lumière et flèche flottante
    const beamG = new T.CylinderGeometry(1.3, 1.3, 70, 12, 1, true); beamG.translate(0, 35, 0);
    const bc = document.createElement("canvas"); bc.width = 4; bc.height = 128; const bx = bc.getContext("2d"); const bgr = bx.createLinearGradient(0, 0, 0, 128); bgr.addColorStop(0, "rgba(255,255,255,0)"); bgr.addColorStop(1, "rgba(255,255,255,1)"); bx.fillStyle = bgr; bx.fillRect(0, 0, 4, 128);
    const btex = new T.CanvasTexture(bc);
    this.nextCols = [0, 1].map(() => { const b = new T.Mesh(beamG, new T.MeshBasicMaterial({ color: 0xffe68a, map: btex, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); b.visible = false; this.root.add(b); return b; });
    const arr = new T.Shape(); arr.moveTo(0, -1.6); arr.lineTo(1.6, 0.6); arr.lineTo(0.6, 0.6); arr.lineTo(0.6, 2.2); arr.lineTo(-0.6, 2.2); arr.lineTo(-0.6, 0.6); arr.lineTo(-1.6, 0.6); arr.lineTo(0, -1.6);
    const ag = new T.ExtrudeGeometry(arr, { depth: 0.5, bevelEnabled: false }); ag.translate(0, 0, -0.25);
    this.arrow = new T.Mesh(ag, new T.MeshBasicMaterial({ color: 0xffd23a })); this.arrow.visible = false; this.root.add(this.arrow);
    // lignes de louvoyage
    const lg = new T.BufferGeometry(); lg.setAttribute("position", new T.BufferAttribute(new Float32Array(80 * 6 * 3), 3));
    this.lay = new T.Mesh(lg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide })); this.lay.visible = false; this.lay.frustumCulled = false; this.lay.renderOrder = 3; this.root.add(this.lay);
    // ciel, soleil ou lune, nuages, étoiles
    const sunSp = glowSprite(amb.night ? 0xdfe8ff : amb.sun, amb.night ? 40 : amb.elev < 15 ? 160 : 110); sunSp.position.copy(this.sunDir).multiplyScalar(900); this.sunSp = sunSp; this.root.add(sunSp);
    if (amb.night) { const moon = new T.Mesh(new T.SphereGeometry(16, 20, 12), new T.MeshBasicMaterial({ color: 0xf3f1e6, fog: false })); moon.position.copy(this.sunDir).multiplyScalar(890); this.moon = moon; this.root.add(moon);
      const n = 900; const sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * TAU, e = Math.asin(0.05 + r() * 0.95); sp[i * 3] = Math.cos(e) * Math.sin(a) * 950; sp[i * 3 + 1] = Math.sin(e) * 950; sp[i * 3 + 2] = Math.cos(e) * Math.cos(a) * 950; }
      const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3)); this.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })); this.root.add(this.stars); }
    this.clouds = []; const nC = amb.night ? 6 : 14; for (let i = 0; i < nC; i++) { const c = cloud(r, amb.night); const a = r() * TAU, d = 420 + r() * 380; c.position.set(Math.sin(a) * d, 70 + r() * 70, Math.cos(a) * d); c.rotation.y = r() * TAU; this.root.add(c); this.clouds.push(c); }
    // goélands
    this.birds = []; if (!amb.night) for (let i = 0; i < 5; i++) { const B = new Builder(); [-1, 1].forEach((s) => { const w = new T.PlaneGeometry(1.4, 0.35); w.translate(s * 0.7, 0, 0); B.add(w, 0xf4f4f4); }); const m = B.mesh(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); this.root.add(m); this.birds.push({ m, a: r() * TAU, R: 40 + r() * 90, h: 18 + r() * 25, sp: 0.08 + r() * 0.06, cx: C.center.x + (r() - 0.5) * 200, cz: C.center.z + (r() - 0.5) * 200 }); }
    this.gustBuf = [];
  }
  World.prototype.setHelp = function (on) { this.helpOn = on; };
  // mise à jour à chaque image
  World.prototype.update = function (t, tr, cam, W, wf, cells, boats, nextLeg, me, upwind) {
    const U = this.water.material.uniforms; U.uTime.value = t; U.uWf.value = wf; U.uCam.value.copy(cam.position);
    const step = 7.7; U.uOff.value.set(Math.round(cam.position.x / step) * step, Math.round(cam.position.z / step) * step);
    // risées les plus proches de la caméra
    const near = cells.map((c) => ({ c, d: Math.hypot(c.x - cam.position.x, c.z - cam.position.z) - c.r })).filter((o) => o.d < 700).sort((a, b) => a.d - b.d).slice(0, this.quality === "low" ? 12 : this.quality === "medium" ? 24 : MAXG);
    near.forEach((o, i) => U.uGust.value[i].set(o.c.x, o.c.z, o.c.r, o.c.s)); U.uNG.value = near.length;
    let nb = 0; boats.forEach((b) => { if (nb < MAXB && b && !b.done) U.uShade.value[nb++].set(b.x, b.z, 0, 0); }); U.uNB.value = nb;
    // ombres portées qui suivent le bateau
    const f = this.sun; f.position.set(me.x + this.sunDir.x * 200, this.sunDir.y * 200, me.z + this.sunDir.z * 200); f.target.position.set(me.x, 0, me.z); f.target.updateMatrixWorld();
    this.sunSp.position.set(cam.position.x + this.sunDir.x * 900, this.sunDir.y * 900, cam.position.z + this.sunDir.z * 900);
    if (this.moon) this.moon.position.copy(this.sunSp.position);
    if (this.stars) this.stars.position.set(cam.position.x, 0, cam.position.z);
    this.clouds.forEach((c, i) => { c.position.x += Math.sin(wf + Math.PI) * 0.02; c.position.z += Math.cos(wf + Math.PI) * 0.02; });
    this.birds.forEach((b) => { b.a += b.sp * 0.016; b.m.position.set(b.cx + Math.sin(b.a) * b.R, b.h + Math.sin(t * 0.7 + b.R) * 2, b.cz + Math.cos(b.a) * b.R); b.m.rotation.y = b.a + Math.PI / 2; b.m.scale.y = 1; b.m.rotation.z = Math.sin(t * 6 + b.R) * 0.35; });
    if (this.beam) this.beam.rotation.y = t * 0.6;
    this.foamMat.uniforms.uT.value = t;
    // bouées qui dansent
    const amp = this.amb.amp;
    this.marks.forEach((o) => { const y = S.waveH(o.m.x, o.m.z, t, wf, amp); o.g.position.y = y * 0.9 - 0.2; o.g.rotation.z = Math.sin(t * 1.3 + o.ph) * 0.06; o.g.rotation.x = Math.cos(t * 1.1 + o.ph) * 0.05; });
    // prochaine porte
    const C = this.C; const L = C.legs[nextLeg];
    this.legLines.forEach((l, i) => { l.material.opacity = i === nextLeg ? 0.95 : (i === 0 && tr < 0) ? 0.95 : 0; });
    if (L) {
      const pts = [L.a, L.b]; this.nextCols.forEach((b, i) => { b.visible = true; b.position.set(pts[i].x, 0, pts[i].z); const d = Math.hypot(cam.position.x - pts[i].x, cam.position.z - pts[i].z); b.material.opacity = (0.2 + 0.08 * Math.sin(t * 3)) * S.clamp((d - 15) / 90, 0.12, 1); });
      const mx = (L.a.x + L.b.x) / 2, mz = (L.a.z + L.b.z) / 2; this.arrow.visible = true; this.arrow.position.set(mx, 9 + Math.sin(t * 2.2) * 0.8, mz);
      this.arrow.rotation.set(0, Math.atan2(L.nx, L.nz), 0); this.arrow.rotateX(-Math.PI / 2); this.arrow.material.color.setHSL(0.13, 1, 0.55 + 0.1 * Math.sin(t * 4));
      // lignes de louvoyage, deux lignes qui partent de la porte au vent, de chaque côté
      const show = this.helpOn && upwind; this.lay.visible = !!show;
      if (show) {
        const P = this.lay.geometry.attributes.position; const close = 45 * S.D2R; const pts = [];
        [L.a, L.b].forEach((q) => { [1, -1].forEach((sg) => { const a = wf + Math.PI + sg * close; for (let s2 = 0; s2 < 20; s2++) { const d0 = s2 * 22 + 4, d1 = d0 + 11; pts.push({ x: q.x + Math.sin(a) * d0, y: 0.34, z: q.z + Math.cos(a) * d0 }, { x: q.x + Math.sin(a) * d1, y: 0.34, z: q.z + Math.cos(a) * d1 }); } }); });
        P.array.set(this.dashQuads(pts, 0.8));
        P.needsUpdate = true;
      }
    } else { this.nextCols.forEach((b) => { b.visible = false; }); this.arrow.visible = false; this.lay.visible = false; }
  };
  World.prototype.dispose = function () {
    this.scene.remove(this.root);
    this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } });
    this.scene.fog = null;
  };

  window.GlScene = { AMB, World, Builder, M4, glowSprite, vnoise };
})();
