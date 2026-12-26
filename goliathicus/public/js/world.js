// ============================================================
// GOLIATHICUS — Le monde 3D : ciel du soir, château lointain, île flottante, terrains en volume, eau, brume, portails
// Tout est fabriqué par le code. Le décor fixe est fusionné en peu de géométries pour rester léger.
// ============================================================
(function () {
  if (typeof THREE === "undefined") return;
  const T = THREE;
  const { Builder, mergeParts } = GoliathFigs;
  const { HOUSES } = GoliathPieces;

  const hash = (a, b, s) => { let h = (a * 374761393 + b * 668265263 + (s || 0) * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const mix = (c1, c2, k) => new T.Color(c1).lerp(new T.Color(c2), k);

  const terrMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.0 });
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  const U = { uTime: { value: 0 } };

  // ---------- eau, brume, portails ----------
  const waterMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: true, side: T.DoubleSide,
    vertexShader: `attribute float aEdge; varying vec3 vW; varying float vE; void main(){ vE = aEdge; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime; varying vec3 vW; varying float vE;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 p = vW.xz * 2.2; float t = uTime * 0.55;
  float w1 = n(p + vec2(t, t*0.6)), w2 = n(p * 1.7 - vec2(t*0.8, t*0.3));
  float r = w1 * 0.6 + w2 * 0.4;
  vec3 deep = vec3(0.12, 0.38, 0.72), shallow = vec3(0.36, 0.78, 0.92);
  vec3 col = mix(deep, shallow, smoothstep(0.25, 0.8, r) * 0.8 + vE * 0.35);
  float line = smoothstep(0.78, 0.86, sin(p.x * 3.0 + w1 * 6.0 + t * 2.0) * 0.5 + 0.5) * 0.22;
  col += vec3(line);
  col = mix(col, vec3(0.92, 0.98, 1.0), smoothstep(0.55, 1.0, vE) * (0.55 + 0.35 * sin(t * 3.0 + p.x * 5.0)));
  gl_FragColor = vec4(col, 0.93);
}`,
  });
  const mistMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 p = vW.xz * 1.8; float t = uTime * 0.25;
  float m = n(p + vec2(t, -t*0.7)) * 0.6 + n(p * 2.1 - vec2(t*1.3, t*0.4)) * 0.4;
  float fade = smoothstep(0.5, 0.15, length(vUv - 0.5));
  float a = smoothstep(0.35, 0.8, m) * fade * 0.45;
  gl_FragColor = vec4(0.72, 0.86, 0.6, a);
}`,
  });
  function portalMaterial(color) {
    return new T.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCol: { value: new T.Color(color) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform float uTime; uniform vec3 uCol; varying vec2 vUv;
void main(){ float r = length(vUv) * 2.0; if (r > 1.0) discard; float a = atan(vUv.y, vUv.x);
  float sp = sin(a * 3.0 + r * 9.0 - uTime * 3.2) * 0.5 + 0.5; float sp2 = sin(a * 5.0 - r * 6.0 + uTime * 2.1) * 0.5 + 0.5;
  float core = smoothstep(1.0, 0.0, r); float ring = smoothstep(0.86, 0.96, r) * (1.0 - smoothstep(0.96, 1.0, r));
  vec3 c = uCol * (0.35 + 0.9 * sp * core + 0.5 * sp2 * core) + vec3(1.0) * ring * 0.7;
  gl_FragColor = vec4(c, (0.3 + 0.55 * sp) * core + ring); }`,
    });
  }

  // ---------- fabrication du terrain ----------
  const GRASS = [0x95cf6b, 0x88c25f], FOREST = [0x6fae5a, 0x66a652], SANDSTONE = [0xc9c0aa, 0xbdb39b];
  function tree(b, x, z, s, kind, seed) {
    const top = kind === "pine";
    b.cyl(0.035 * s, 0.05 * s, 0.22 * s, x, 0.1 * s, z, 0x6b4426, null, 5);
    if (top) { b.cone(0.2 * s, 0.34 * s, x, 0.3 * s, z, 0x2f7f4a, null, 7); b.cone(0.16 * s, 0.3 * s, x, 0.48 * s, z, 0x3b9358, null, 7); b.cone(0.11 * s, 0.24 * s, x, 0.66 * s, z, 0x4aa766, null, 7); }
    else { b.sph(0.2 * s, x, 0.34 * s, z, seed > 0.5 ? 0x4f9a46 : 0x5aa94c, { sy: 0.9 }, 8); b.sph(0.13 * s, x + 0.08 * s, 0.46 * s, z - 0.03 * s, 0x68b85a, null, 7); }
  }
  function rock(b, x, y, z, s, col) { b.sph(s, x, y, z, col, { sy: 0.7, sx: 1.1 }, 6); }

  function heightOf(t) { return t === "hill" ? 0.2 : t === "marsh" ? -0.05 : 0; }

  // spec { rows, cols, terrain (coords de jeu), vt, arms [{seat, cells, house, dead}], relics, portals, ruins, quality }
  function buildBoard(spec) {
    const { rows, cols, terrain, vt } = spec; const q = spec.quality || { detail: 1 };
    const grp = new T.Group(); const solid = new Builder(); const water = []; const mist = []; const rim = new Builder();
    const upd = []; const dispose = [];
    const cell = {}; const heights = {};
    const ox = (cols - 1) / 2, oz = (rows - 1) / 2;
    const armOf = {}; (spec.arms || []).forEach((a) => a.cells.forEach(([r, c]) => { armOf[r + "," + c] = a; }));
    const relicSet = new Set((spec.relics || []).map((x) => x.r + "," + x.c)), ruinSet = new Set((spec.ruins || []).map((x) => x[0] + "," + x[1]));
    const portalAt = {}; (spec.portals || []).forEach((pt, i) => { portalAt[pt.a.r + "," + pt.a.c] = i; portalAt[pt.b.r + "," + pt.b.c] = i; });
    const isVoid = (r, c) => r < 0 || c < 0 || r >= rows || c >= cols || terrain[r][c] === "void";
    const isWater = (r, c) => !isVoid(r, c) && (terrain[r][c] === "lake" || terrain[r][c] === "bridge");
    const land = (r, c) => !isVoid(r, c) && terrain[r][c] !== "lake" && terrain[r][c] !== "void";

    const waterPos = [], waterEdge = [];
    const rimSet = {}; const postSet = {};

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const t = terrain[r][c]; if (t === "void") continue;
      const v = vt.map(r, c); const cx = v.c - ox, cz = v.r - oz; const key = r + "," + c;
      cell[key] = { x: cx, z: cz, vr: v.r, vc: v.c }; heights[key] = heightOf(t);
      const alt = (r + c) % 2; const hh = hash(r, c, 7);
      const arm = armOf[key];
      // bloc de pierre sous la case, de profondeur variable pour une île déchiquetée
      const depth = 0.9 + hash(r, c, 3) * 1.5 + (isVoid(r - 1, c) || isVoid(r + 1, c) || isVoid(r, c - 1) || isVoid(r, c + 1) ? 0.6 : 0);
      const stone = mix(0x5e4f55, 0x453a48, hash(r, c, 5)); const stone2 = mix(0x3d3140, 0x2c2436, hash(r, c, 6));
      const y0 = t === "lake" ? -0.36 : -0.12;
      solid.box(0.99, depth * 0.55, 0.99, cx, y0 - depth * 0.275, cz, stone);
      solid.box(0.8, depth * 0.55, 0.8, cx + (hash(r, c, 8) - 0.5) * 0.1, y0 - depth * 0.55 - depth * 0.275, cz, stone2);
      if (hash(r, c, 9) > 0.5) solid.cone(0.3, depth * 0.9, cx, y0 - depth * 1.0 - depth * 0.45, cz, stone2, { rx: Math.PI }, 5);
      if (t !== "lake") solid.box(0.99, 0.13, 0.99, cx, -0.07, cz, 0x7e5a3a);
      else solid.box(0.99, 0.12, 0.99, cx, -0.36, cz, 0xb79f78);
      let top;
      if (t === "plain" || t === "hill" || t === "bridge" || t === "marsh" || t === "forest") {
        let col = new T.Color(t === "forest" ? FOREST[alt] : t === "marsh" ? (alt ? 0x6d7845 : 0x62703d) : GRASS[alt]);
        if (arm) { const H = HOUSES[arm.house % HOUSES.length]; col = mix(col, H.light, 0.42); if (arm.dead) col.lerp(new T.Color(0x777777), 0.6); }
        top = col;
      }
      if (t === "plain" || t === "forest" || t === "marsh" || t === "hill") {
        const dy = t === "marsh" ? -0.06 : 0;
        solid.box(0.99, 0.08, 0.99, cx, -0.03 + dy, cz, top);
        if (arm) { const H = HOUSES[arm.house % HOUSES.length]; const edge = new T.Color(H.color); solid.box(0.99, 0.01, 0.07, cx, 0.012, cz + 0.46, mix(edge, top, 0.45)); solid.box(0.99, 0.01, 0.07, cx, 0.012, cz - 0.46, mix(edge, top, 0.45)); }
      }
      if (t === "plain" && !arm && q.detail > 0) { for (let i = 0; i < 3; i++) { const a = hash(r, c, 10 + i) * 6.28, d = 0.32 + hash(r, c, 20 + i) * 0.12; solid.cone(0.03, 0.09, cx + Math.cos(a) * d, 0.045, cz + Math.sin(a) * d, 0x6faf4c, null, 4); } if (hh > 0.8) rock(solid, cx + 0.33, 0.04, cz - 0.3, 0.05, 0xa8a49c); if (hh < 0.16) solid.sph(0.03, cx - 0.34, 0.07, cz + 0.33, 0xffe56a, null, 5); }
      if (t === "forest") { const n = q.detail > 0 ? 3 : 2; for (let i = 0; i < n; i++) { const ang = (i / 3) * 6.28 + hh * 3; const dx = Math.cos(ang) * 0.33, dz = Math.sin(ang) * 0.33; tree(solid, cx + dx, cz + dz, 0.85 + hash(r, c, 30 + i) * 0.4, hash(r, c, 40 + i) > 0.45 ? "pine" : "round", hash(r, c, 50 + i)); } }
      if (t === "marsh") { solid.sph(0.2, cx + 0.12, -0.06, cz - 0.1, 0x3c5a38, { sy: 0.2, sz: 0.8 }, 8); solid.sph(0.13, cx - 0.2, -0.06, cz + 0.2, 0x3c5a38, { sy: 0.2 }, 8); for (let i = 0; i < 4; i++) { const a = hash(r, c, 60 + i) * 6.28; solid.cone(0.025, 0.28, cx + Math.cos(a) * 0.4, 0.06, cz + Math.sin(a) * 0.4, 0xa6b86a, null, 4); solid.sph(0.03, cx + Math.cos(a) * 0.4, 0.2, cz + Math.sin(a) * 0.4, 0x6e4a2a, { sy: 1.6 }, 5); } if (q.detail > 0) mist.push([cx, cz]); }
      if (t === "hill") { solid.sph(0.52, cx, -0.12, cz, mix(0x9a9488, 0x8c8478, hh), { sy: 0.55 }, 10); solid.sph(0.4, cx, 0.0, cz, new T.Color(GRASS[alt]), { sy: 0.45 }, 10); rock(solid, cx + 0.3, 0.1, cz + 0.1, 0.1, 0xaaa59c); rock(solid, cx - 0.28, 0.08, cz - 0.2, 0.08, 0x9a958c); solid.cone(0.05, 0.14, cx - 0.1, 0.26, cz + 0.12, 0x6faf4c, null, 4); }
      if (t === "lake" || t === "bridge") {
        // eau, avec un bord plus clair près des berges
        const x0 = cx - 0.5, x1 = cx + 0.5, z0 = cz - 0.5, z1 = cz + 0.5; const yW = -0.12;
        const eN = !isWater(r - 1, c) ? 1 : 0, eS = !isWater(r + 1, c) ? 1 : 0, eW = !isWater(r, c - 1) ? 1 : 0, eE = !isWater(r, c + 1) ? 1 : 0;
        // le voisin dans le repère de la vue
        const vN = vt.map(r - 1, c), vS = vt.map(r + 1, c), vWn = vt.map(r, c - 1), vEn = vt.map(r, c + 1);
        const side = { N: 0, S: 0, W: 0, E: 0 };
        [[eN, vN], [eS, vS], [eW, vWn], [eE, vEn]].forEach(([e, vn]) => { if (!e) return; const dr = vn.r - v.r, dc = vn.c - v.c; if (dr < 0) side.N = 1; else if (dr > 0) side.S = 1; else if (dc < 0) side.W = 1; else side.E = 1; });
        const corner = (sx, sz) => Math.max(sz < 0 ? side.N : side.S, sx < 0 ? side.W : side.E);
        const P = [[x0, z0, corner(-1, -1)], [x1, z0, corner(1, -1)], [x1, z1, corner(1, 1)], [x0, z1, corner(-1, 1)]];
        [0, 1, 2, 0, 2, 3].forEach((i) => { waterPos.push(P[i][0], yW, P[i][1]); waterEdge.push(P[i][2]); });
        if (t === "lake") { for (let i = 0; i < 2; i++) { if (hash(r, c, 70 + i) > 0.6) rock(solid, cx + (hash(r, c, 71 + i) - 0.5) * 0.7, -0.3, cz + (hash(r, c, 72 + i) - 0.5) * 0.7, 0.07, 0x9a958c); } if (hh > 0.7 && q.detail > 0) { solid.cyl(0.1, 0.1, 0.012, cx + 0.2, -0.1, cz - 0.2, 0x4a9a52, null, 8); solid.cyl(0.05, 0.05, 0.014, cx + 0.2, -0.1, cz - 0.2, 0xff9ab8, null, 6); } }
        if (t === "bridge") {
          let hz = land(r, c - 1) && land(r, c + 1);
          const vv = vt.map(r, c), vl = vt.map(r, c + 1); if (vv.r !== vl.r) hz = !hz;
          const along = hz;
          for (let i = -3; i <= 3; i++) { if (along) solid.box(0.11, 0.05, 0.86, cx + i * 0.145, 0.0, cz, i % 2 ? 0x9a6a38 : 0xa87642); else solid.box(0.86, 0.05, 0.11, cx, 0.0, cz + i * 0.145, i % 2 ? 0x9a6a38 : 0xa87642); }
          for (const s of [-1, 1]) { if (along) { solid.box(1.0, 0.04, 0.05, cx, 0.17, cz + s * 0.42, 0x6b4426); solid.cyl(0.04, 0.04, 0.2, cx - 0.46, 0.09, cz + s * 0.42, 0x5a381c, null, 5); solid.cyl(0.04, 0.04, 0.2, cx + 0.46, 0.09, cz + s * 0.42, 0x5a381c, null, 5); } else { solid.box(0.05, 0.04, 1.0, cx + s * 0.42, 0.17, cz, 0x6b4426); solid.cyl(0.04, 0.04, 0.2, cx + s * 0.42, 0.09, cz - 0.46, 0x5a381c, null, 5); solid.cyl(0.04, 0.04, 0.2, cx + s * 0.42, 0.09, cz + 0.46, 0x5a381c, null, 5); } }
        }
      }
      if (ruinSet.has(key)) { solid.box(0.99, 0.08, 0.99, cx, -0.03, cz, 0x9d9a92); solid.cyl(0.11, 0.13, 0.6, cx - 0.2, 0.3, cz + 0.1, 0xb9b4a8, null, 8); solid.cyl(0.11, 0.12, 0.28, cx + 0.22, 0.14, cz - 0.15, 0xaaa59a, null, 8); solid.box(0.34, 0.14, 0.3, cx + 0.12, 0.07, cz + 0.28, 0x9d988e, { ry: 0.5 }); solid.box(0.26, 0.2, 0.22, cx - 0.2, 0.7, cz + 0.1, 0xb9b4a8, { rx: 0.2, rz: 0.15 }); solid.sph(0.06, cx - 0.18, 0.1, cz - 0.25, 0x5f9f4a, { sy: 0.5 }, 5); }
      if (relicSet.has(key)) { solid.cyl(0.2, 0.24, 0.1, cx, 0.05, cz, 0xb9b4a8, null, 12); }
      if (portalAt[key] !== undefined) { solid.cyl(0.36, 0.4, 0.06, cx, 0.03, cz, 0x6d6a70, null, 14); for (let i = 0; i < 6; i++) { const a = i * 1.047; solid.box(0.08, 0.2, 0.08, cx + Math.cos(a) * 0.36, 0.13, cz + Math.sin(a) * 0.36, 0x8a868e); } }

      // liseré de bois sur les bords de l'île
      if (t !== "lake") {
        const sides = [[-1, 0, 0, -1, "z"], [1, 0, 0, 1, "z"], [0, -1, -1, 0, "x"], [0, 1, 1, 0, "x"]];
        [[r - 1, c, 0, -0.5], [r + 1, c, 0, 0.5], [r, c - 1, -0.5, 0], [r, c + 1, 0.5, 0]].forEach(([nr, nc, ddx, ddz], idx) => {
          if (!isVoid(nr, nc)) return; const vn = vt.map(nr, nc); const dr = vn.r - v.r, dc = vn.c - v.c;
          const px = cx + dc * 0.5, pz = cz + dr * 0.5;
          if (dr !== 0) rim.box(1.06, 0.18, 0.11, px, 0.06, pz, 0x7a4d29); else rim.box(0.11, 0.18, 1.06, px, 0.06, pz, 0x7a4d29);
          const corners = dr !== 0 ? [[px - 0.5, pz], [px + 0.5, pz]] : [[px, pz - 0.5], [px, pz + 0.5]];
          corners.forEach(([qx, qz]) => { const kk = qx.toFixed(2) + "," + qz.toFixed(2); if (postSet[kk]) return; postSet[kk] = 1; rim.cyl(0.085, 0.095, 0.32, qx, 0.1, qz, 0x5e3a1d, null, 8); rim.sph(0.075, qx, 0.3, qz, GOLD(), null, 8); });
        });
      }
    }
    function GOLD() { return 0xf4c542; }

    const mSolid = new T.Mesh(mergeParts(solid.parts), terrMat); mSolid.castShadow = true; mSolid.receiveShadow = true; grp.add(mSolid); dispose.push(mSolid.geometry);
    if (rim.parts.length) { const m = new T.Mesh(mergeParts(rim.parts), terrMat); m.castShadow = true; m.receiveShadow = true; grp.add(m); dispose.push(m.geometry); }
    if (waterPos.length) {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(waterPos, 3)); g.setAttribute("aEdge", new T.Float32BufferAttribute(waterEdge, 1));
      const m = new T.Mesh(g, waterMat); m.renderOrder = 1; grp.add(m); dispose.push(g);
    }
    if (mist.length) {
      const pos = [], uv = [];
      mist.forEach(([x, z]) => { const s = 0.85; [[-s, -s, 0, 0], [s, -s, 1, 0], [s, s, 1, 1], [-s, -s, 0, 0], [s, s, 1, 1], [-s, s, 0, 1]].forEach(([dx, dz, u, w]) => { pos.push(x + dx, 0.2, z + dz); uv.push(u, w); }); });
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      const m = new T.Mesh(g, mistMat); m.renderOrder = 2; grp.add(m); dispose.push(g);
    }

    // emblèmes de maison au sol, un par camp
    const decals = [];
    (spec.arms || []).forEach((arm) => {
      const H = HOUSES[arm.house % HOUSES.length]; let sx = 0, sz = 0, mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9;
      arm.cells.forEach(([r, c]) => { const k = cell[r + "," + c]; if (!k) return; sx += k.x; sz += k.z; mnx = Math.min(mnx, k.x); mxx = Math.max(mxx, k.x); mnz = Math.min(mnz, k.z); mxz = Math.max(mxz, k.z); });
      const n = arm.cells.length; const size = Math.min(mxx - mnx + 1, mxz - mnz + 1, 4.2) * 0.9;
      const S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d");
      g.globalAlpha = 0.5; g.font = "170px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(arm.dead ? "☠️" : H.icon, S / 2, S / 2 + 10);
      const tx = new T.CanvasTexture(cv); if (T.SRGBColorSpace) tx.colorSpace = T.SRGBColorSpace;
      const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.55, fog: false });
      const pl = new T.Mesh(new T.PlaneGeometry(size, size), mat); pl.rotation.x = -Math.PI / 2; pl.position.set(sx / n, 0.022, sz / n); pl.renderOrder = 3; grp.add(pl);
      decals.push({ seat: arm.seat, mat, mesh: pl, tx }); dispose.push(pl.geometry, tx, mat);
    });

    // trophées et portails, animés
    const relics = [];
    (spec.relics || []).forEach((x) => {
      const k = cell[x.r + "," + x.c]; if (!k) return;
      const b = new Builder(); b.cyl(0.07, 0.04, 0.16, 0, 0.0, 0, 0xf4c542, null, 10); b.cyl(0.14, 0.07, 0.2, 0, 0.18, 0, 0xf4c542, null, 12); b.tor(0.12, 0.02, 0.15, 0.2, 0, 0xf4c542, { rz: 0 }, Math.PI, 8); b.tor(0.12, 0.02, -0.15, 0.2, 0, 0xf4c542, { rz: Math.PI }, Math.PI, 8); b.cyl(0.1, 0.1, 0.025, 0, 0.3, 0, 0xffe9a0, null, 12);
      b.cyl(0.1, 0.13, 0.04, 0, -0.07, 0, 0xd49a1a, null, 10);
      const m = new T.Mesh(mergeParts(b.parts), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.8, emissive: 0x3a2800 })); m.castShadow = true;
      const g = new T.Group(); g.add(m); g.position.set(k.x, 0.34, k.z); grp.add(g); relics.push(g); dispose.push(m.geometry);
      const halo = new T.Mesh(new T.RingGeometry(0.16, 0.3, 24), new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); halo.rotation.x = -Math.PI / 2; halo.position.set(k.x, 0.11, k.z); halo.renderOrder = 3; grp.add(halo); relics.push(halo); dispose.push(halo.geometry);
    });
    const PCOL = [0x7b5cff, 0xff7a3c, 0x17b8a6, 0xe0409a]; const portals = [];
    (spec.portals || []).forEach((pt, i) => {
      [pt.a, pt.b].forEach((x) => {
        const k = cell[x.r + "," + x.c]; if (!k) return;
        const mt = portalMaterial(PCOL[i % 4]); const m = new T.Mesh(new T.CircleGeometry(0.4, 32), mt); m.rotation.x = -Math.PI / 2; m.position.set(k.x, 0.1, k.z); m.renderOrder = 4; grp.add(m);
        portals.push({ mesh: m, x: k.x, z: k.z, col: PCOL[i % 4] }); dispose.push(m.geometry, mt);
      });
    });

    // flammèches sur la pointe du lac, brume etc. sont gérées par les particules du plateau
    function update(t, dt, parts) {
      U.uTime.value = t;
      relics.forEach((g, i) => { if (g.geometry) return; g.rotation.y = t * 0.8; g.position.y = 0.34 + Math.sin(t * 1.6 + i) * 0.03; });
      if (parts) portals.forEach((p) => { if (Math.random() < dt * 5) { const a = Math.random() * 6.28, d = Math.random() * 0.34; parts.burst({ x: p.x + Math.cos(a) * d, y: 0.12, z: p.z + Math.sin(a) * d, n: 1, speed: 0.05, up: 0.7, life: 1.1, size: 0.16, size2: 0, col: p.col, col2: 0xffffff, drag: 0.2 }); } });
    }
    function setTurn(seat, on) { decals.forEach((d) => { d.cur = d.seat === seat && on; }); }
    function pulse(t) { decals.forEach((d) => { d.mat.opacity = d.cur ? 0.62 + Math.sin(t * 3.4) * 0.22 : 0.42; }); }
    function free() { grp.traverse((o) => { if (o.material && o.material.map && o.material !== terrMat) { } }); dispose.forEach((d) => d.dispose && d.dispose()); }
    return { group: grp, cell, heights, update, setTurn, pulse, free, rows, cols };
  }

  // ---------- ciel, décor lointain, lumières ----------
  function buildSky(scene, q) {
    const grp = new T.Group(); const upd = [];
    // dôme avec dégradé
    const sg = new T.SphereGeometry(300, 24, 16); const pos = sg.attributes.position; const col = new Float32Array(pos.count * 3);
    const stops = [[-1, 0x3a2a62], [-0.7, 0x6a4590], [-0.42, 0xb8689a], [-0.22, 0xf08f7a], [-0.08, 0xf8c488], [0.05, 0xf3b27a], [0.3, 0x9d6fb0], [0.65, 0x4f3f8f], [1, 0x1f1850]];
    const cs = stops.map((s) => [s[0], new T.Color(s[1])]);
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 300; let k = 0; while (k < cs.length - 2 && y > cs[k + 1][0]) k++; const a = cs[k], b2 = cs[k + 1]; const f = Math.min(1, Math.max(0, (y - a[0]) / (b2[0] - a[0]))); const c = a[1].clone().lerp(b2[1], f); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    sg.setAttribute("color", new T.BufferAttribute(col, 3));
    const dome = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -10; grp.add(dome);
    // étoiles
    const sp = []; for (let i = 0; i < 160; i++) { const a = Math.random() * 6.28, e = 0.25 + Math.random() * 0.7, r = 280; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    const stg = new T.BufferGeometry(); stg.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
    const stars = new T.Points(stg, new T.PointsMaterial({ color: 0xfff4d6, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false, depthWrite: false })); stars.renderOrder = -9; grp.add(stars);
    // soleil couchant
    const sunMat = new T.SpriteMaterial({ map: GoliathFx.softTexture(), color: 0xffc77a, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    const sun = new T.Sprite(sunMat); sun.position.set(-70, 22, -240); sun.scale.set(150, 150, 1); sun.renderOrder = -8; grp.add(sun);
    const sun2 = new T.Sprite(new T.SpriteMaterial({ map: GoliathFx.softTexture(), color: 0xffe9b0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); sun2.position.copy(sun.position); sun2.scale.set(50, 50, 1); sun2.renderOrder = -8; grp.add(sun2);
    // nuages
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const g = cv.getContext("2d");
    for (let i = 0; i < 9; i++) { const gr = g.createRadialGradient(40 + i * 22, 70 + Math.sin(i) * 14, 4, 40 + i * 22, 70 + Math.sin(i) * 14, 46); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); }
    const ctx = new T.CanvasTexture(cv); const clouds = [];
    const ncl = q && q.detail === 0 ? 5 : 10;
    for (let i = 0; i < ncl; i++) {
      const m = new T.SpriteMaterial({ map: ctx, color: i % 2 ? 0xffc9b0 : 0xd9b8e8, transparent: true, opacity: 0.55 + Math.random() * 0.25, depthWrite: false, fog: false });
      const s = new T.Sprite(m); const a = (i / ncl) * 6.28 + Math.random(); const r = 110 + Math.random() * 60; s.position.set(Math.cos(a) * r, (i % 3 === 0 ? 18 + Math.random() * 30 : -14 - Math.random() * 22), Math.sin(a) * r - 40); const sc = 60 + Math.random() * 70; s.scale.set(sc * 2, sc, 1); s.renderOrder = -7; grp.add(s); clouds.push({ s, sp: 0.4 + Math.random() * 0.8, a, r });
    }
    // montagnes et château au loin
    const b = new Builder();
    const bm = new Builder();
    for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.28 + Math.random() * 0.2; const r = 170 + Math.random() * 40; const h = 10 + Math.random() * 20; bm.cone(16 + Math.random() * 14, h, Math.cos(a) * r, h / 2 - 34, Math.sin(a) * r - 20, mix(0x4a3a72, 0x62488a, Math.random()), null, 6); }
    const cx = -26, cz = -62;
    b.cone(26, 10, cx, 3, cz, 0x2d3f3a, null, 7);
    b.box(16, 12, 10, cx, 14, cz, 0x4a3f66); b.box(5, 22, 5, cx - 10, 17, cz, 0x4a3f66); b.box(5, 26, 5, cx + 10, 19, cz, 0x4a3f66); b.box(5, 30, 5, cx, 21, cz - 2, 0x544873);
    b.cone(4, 8, cx - 10, 32, cz, 0xa8434a, null, 6); b.cone(4, 9, cx + 10, 36, cz, 0xa8434a, null, 6); b.cone(4.2, 10, cx, 41, cz - 2, 0xa8434a, null, 6);
    b.glow = b.glow; const gb = new Builder();
    [[cx - 10, 20], [cx + 10, 24], [cx, 28], [cx - 3, 14], [cx + 4, 14], [cx, 36]].forEach(([x, y]) => gb.box(1.2, 2.2, 0.4, x, y, cz + 2.8, 0xffd27a));
    const far = new T.Mesh(mergeParts(b.parts), new T.MeshBasicMaterial({ vertexColors: true, fog: true })); grp.add(far);
    const lights = new T.Mesh(mergeParts(gb.parts), glowMat); grp.add(lights); far.scale.setScalar(0.45); lights.scale.setScalar(0.45); far.position.set(6, -40, -40); lights.position.copy(far.position); const mnt = new T.Mesh(mergeParts(bm.parts), new T.MeshBasicMaterial({ vertexColors: true, fog: true })); grp.add(mnt);
    // lucioles
    const FN = q && q.detail === 0 ? 24 : 70; const fp = new Float32Array(FN * 3), fs = new Float32Array(FN * 4);
    for (let i = 0; i < FN; i++) { fp[i * 3] = (Math.random() - 0.5) * 18; fp[i * 3 + 1] = 0.5 + Math.random() * 3.2; fp[i * 3 + 2] = (Math.random() - 0.5) * 16; fs[i * 4] = Math.random() * 6.28; fs[i * 4 + 1] = 0.4 + Math.random() * 0.8; fs[i * 4 + 2] = 0.3 + Math.random() * 0.8; fs[i * 4 + 3] = Math.random() * 6.28; }
    const fg = new T.BufferGeometry(); fg.setAttribute("position", new T.BufferAttribute(fp, 3)); fg.setAttribute("aSeed", new T.BufferAttribute(fs, 4));
    const fmat = new T.ShaderMaterial({ uniforms: { uTime: U.uTime, uMap: { value: GoliathFx.softTexture() } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 aSeed; uniform float uTime; varying float vA; void main(){ vec3 p = position; float t = uTime; p.x += sin(t*aSeed.y + aSeed.x)*1.1; p.y += sin(t*aSeed.z + aSeed.w)*0.5; p.z += cos(t*aSeed.y*0.8 + aSeed.w)*1.1; vA = 0.35 + 0.65 * (sin(t*1.7*aSeed.z + aSeed.x*3.0) * 0.5 + 0.5); vec4 mv = modelViewMatrix * vec4(p,1.0); gl_PointSize = 150.0 / max(1.0, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uMap; varying float vA; void main(){ float a = texture2D(uMap, gl_PointCoord).a * vA; gl_FragColor = vec4(1.0, 0.92, 0.5, a); }` });
    const flies = new T.Points(fg, fmat); flies.frustumCulled = false; grp.add(flies);
    scene.add(grp);
    return { group: grp, update(t, dt) { clouds.forEach((c) => { c.a += dt * 0.004 * c.sp; c.s.position.x = Math.cos(c.a) * c.r; c.s.position.z = Math.sin(c.a) * c.r - 40; }); }, dispose() { grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } };
  }

  // lumière, ombres. size = demi-largeur utile du plateau
  function buildLights(scene) {
    const hemi = new T.HemisphereLight(0xffe2c0, 0x5a4380, 0.5); scene.add(hemi);
    const sun = new T.DirectionalLight(0xffdca8, 1.35); sun.position.set(-7, 12, 9); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
    const rimL = new T.DirectionalLight(0x9a8cff, 0.55); rimL.position.set(6, 5, -10); scene.add(rimL);
    const warm = new T.PointLight(0xff9a4a, 0.0, 0); scene.add(warm);
    function fit(half, shadowSize) { const s = sun.shadow.camera; s.left = -half; s.right = half; s.top = half; s.bottom = -half; s.near = 1; s.far = 60; s.updateProjectionMatrix(); sun.shadow.mapSize.set(shadowSize, shadowSize); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    return { hemi, sun, rimL, fit };
  }

  window.GoliathWorld = { buildBoard, buildSky, buildLights, hash, heightOf, uniforms: U, terrMat };
})();
