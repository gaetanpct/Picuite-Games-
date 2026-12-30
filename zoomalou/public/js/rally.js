// ============================================================
// ZOOMALOU, décors de bord de route du rallye
// Panneaux d'annonce de virage, bottes de paille, barrières de bois, public, eau des gués.
// Tout est fabriqué par le code, sans fichier de modèle. Les petites pièces sont fusionnées en un seul maillage par matière.
// ============================================================
(function () {
  const T = window.THREE; if (!T) return;
  const R = {};
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  // ---------- sac de géométries fusionnées ----------
  function Bag() { this.p = []; this.n = []; this.c = []; }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V3 = new T.Vector3(), S3 = new T.Vector3(1, 1, 1);
  Bag.prototype.add = function (geo, x, y, z, rx, ry, rz, sx, sy, sz, color) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    E.set(rx || 0, ry || 0, rz || 0, "YXZ"); Q.setFromEuler(E); V3.set(x, y, z); S3.set(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz); M4.compose(V3, Q, S3); g.applyMatrix4(M4);
    const pa = g.attributes.position.array, na = g.attributes.normal.array;
    for (let i = 0; i < pa.length; i++) { this.p.push(pa[i]); this.n.push(na[i]); }
    for (let i = 0; i < pa.length / 3; i++) this.c.push(color.r, color.g, color.b);
    g.dispose();
  };
  Bag.prototype.mesh = function (mat) {
    if (!this.p.length) return null;
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
    const m = new T.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  };

  // ---------- panneaux d'annonce de virage, 1 est le plus serré et 5 le plus ouvert ----------
  const signCache = {};
  function signTexture(num, dir) {
    const key = num + dir; if (signCache[key]) return signCache[key];
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#1a1a1a"; g.fillRect(4, 4, 120, 120); g.fillStyle = "#ffcf1f"; g.fillRect(9, 9, 110, 110);
    // flèche, tournée vers le côté du virage
    g.fillStyle = "#1a1a1a"; g.beginPath();
    const s = dir > 0 ? 1 : -1, cx = 64;
    g.moveTo(cx - 34 * s, 40); g.lineTo(cx + 10 * s, 40); g.lineTo(cx + 10 * s, 28); g.lineTo(cx + 40 * s, 52); g.lineTo(cx + 10 * s, 76); g.lineTo(cx + 10 * s, 64); g.lineTo(cx - 34 * s, 64); g.closePath(); g.fill();
    g.font = "900 56px Trebuchet MS, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(num), 64, 94);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; signCache[key] = t; return t;
  }

  // ---------- lecture du circuit ----------
  function corners(tr) {
    const n = tr.n, H = tr.h, step = tr.step || 2; const dh = new Float32Array(n);
    for (let i = 0; i < n - 1; i++) dh[i] = wrap(H[i + 1] - H[i]);
    const out = []; let i = 0;
    while (i < n - 2) {
      if (Math.abs(dh[i]) < 0.02) { i++; continue; }
      let a = i, b = i, gap = 0; const sgn = Math.sign(dh[i]);
      for (let j = i; j < n - 2; j++) { if (Math.abs(dh[j]) >= 0.02 && Math.sign(dh[j]) === sgn) { b = j; gap = 0; } else { gap++; if (gap > 4) break; } }
      let ang = 0, minR = 1e9; for (let j = a; j <= b; j++) ang += dh[j];
      for (let j = a + 1; j < b - 1; j++) { const av = (Math.abs(dh[j - 1]) + Math.abs(dh[j]) + Math.abs(dh[j + 1])) / 3; if (av > 1e-4) minR = Math.min(minR, step / av); }
      if (Math.abs(ang) > 0.45) out.push({ a, b, ang, dir: sgn, minR });
      i = b + 1;
    }
    return out;
  }
  const numberOf = (R0) => (R0 <= 22 ? 1 : R0 <= 32 ? 2 : R0 <= 45 ? 3 : R0 <= 65 ? 4 : 5);
  R.corners = corners;

  // ---------- construction ----------
  R.build = function (tr, B, opts) {
    opts = opts || {}; const low = opts.quality === "low";
    const group = new T.Group(); const n = tr.n, X = tr.x, Y = tr.y, Z = tr.z, H = tr.h, W = tr.w, VW = tr.vw || [], FL = tr.flags, FG = ZoomTrack.FLAG;
    const rng = ZoomTrack.mulberry32(ZoomTrack.hashSeed("rp" + tr.name + n));
    const bad = (i) => (FL[i] & (FG.MAG | FG.OVER | FG.UNDER | FG.NOWALL | FG.FORK | FG.XING | FG.CUT | FG.GAP | FG.TUNNEL | FG.MOVE | FG.BANK)) !== 0;
    const px = (i, u) => X[i] - Math.cos(H[i]) * u, pz = (i, u) => Z[i] + Math.sin(H[i]) * u;
    const edge = (i) => W[i] + (VW[i] || 0);
    const col = (h) => new T.Color(h);
    const wood = new Bag(), hay = new Bag(), crowd = new Bag(), posts = new Bag();
    const cylG = new T.CylinderGeometry(0.55, 0.55, 1.3, 8), boxG = new T.BoxGeometry(1, 1, 1), sphG = new T.SphereGeometry(1, 6, 4), conG = new T.ConeGeometry(1, 1, 8), legG = new T.CylinderGeometry(0.6, 0.8, 1, 6), capG = new T.CylinderGeometry(1, 1, 0.1, 10);
    const hayC = [col("#d4b24a"), col("#c8a23c"), col("#dcbc58")]; const woodC = [col("#8a6a42"), col("#7a5c38")]; const darkWood = col("#5a432a");
    const cs = corners(tr);

    // panneaux, 60 m avant chaque virage marqué
    const signs = [];
    cs.forEach((c) => {
      const num = numberOf(c.minR); if (!(num <= 4 || Math.abs(c.ang) > 1.2) || Math.abs(c.ang) < 0.6) return;
      const si = Math.max(8, c.a - 30); if (si < 8 || bad(si) || bad(c.a)) return;
      const outer = c.dir > 0 ? 1 : -1; // un virage à gauche a sa face extérieure à droite
      signs.push({ i: si, side: outer, num, dir: c.dir > 0 ? -1 : 1 });
    });
    signs.forEach((s) => {
      const u = s.side * (edge(s.i) + 2.0); const x = px(s.i, u), z = pz(s.i, u), y = Y[s.i];
      posts.add(boxG, x + Math.sin(H[s.i]) * 0.1, y + 1.3, z + Math.cos(H[s.i]) * 0.1, 0, H[s.i], 0, 0.12, 2.9, 0.12, darkWood);
      const mat = new T.MeshStandardMaterial({ map: signTexture(s.num, s.dir), roughness: 0.55, metalness: 0.05, emissive: new T.Color("#ffffff"), emissiveMap: signTexture(s.num, s.dir), emissiveIntensity: B.storm || B.stars ? 0.45 : 0.12, side: T.DoubleSide });
      const m = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), mat); m.position.set(x, y + 2.9, z); m.rotation.y = H[s.i] + Math.PI; m.castShadow = true; group.add(m);
    });

    // bottes de paille sur le bord extérieur des virages, et public derrière
    const crowdSpots = [];
    if (!tr.chemin) cs.forEach((c) => {
      if (Math.abs(c.ang) < 0.55 || bad(c.a)) return; const outer = c.dir > 0 ? 1 : -1; let dist = 0;
      for (let i = Math.max(1, c.a - 3); i <= Math.min(n - 3, c.b + 3); i++) {
        if (bad(i)) continue; const seg = Math.hypot(X[i + 1] - X[i], Z[i + 1] - Z[i]); dist += seg; if (dist < 1.45) continue; dist = 0;
        const u = outer * (edge(i) + 1.0); const x = px(i, u), z = pz(i, u), y = Y[i] + 0.55 - 0.1; const k = Math.floor(rng() * 3);
        hay.add(cylG, x, y, z, Math.PI / 2, H[i], 0, 1, 1, 1, hayC[k]);
        if (rng() < 0.45) hay.add(cylG, x, y + 1.0, z, Math.PI / 2, H[i] + (rng() - 0.5) * 0.3, 0, 0.92, 1, 0.92, hayC[(k + 1) % 3]);
      }
      if (!low && Math.abs(c.ang) > 0.8) crowdSpots.push({ i: Math.floor((c.a + c.b) / 2), side: outer, k: 4 + Math.floor(rng() * 5) });
    });
    // départ et arrivée, du public des deux côtés
    if (!low) { [14, 26].forEach((i) => { if (i < n - 10) [-1, 1].forEach((sd) => crowdSpots.push({ i, side: sd, k: 6 })); }); [n - 28, n - 16].forEach((i) => { if (i > 20) [-1, 1].forEach((sd) => crowdSpots.push({ i, side: sd, k: 6 })); }); }
    const jackets = ["#e8453c", "#2f7fd8", "#f2c230", "#3aa860", "#f4f4f4", "#ff7a1a", "#7a4ac8", "#1a1a22"]; const skins = ["#f2c9a0", "#d9a074", "#a8704a", "#7a4a30"];
    const rain = !!B.storm, snow = tr.biome === "neige";
    crowdSpots.forEach((sp) => {
      for (let q = 0; q < sp.k; q++) {
        const i = clamp(sp.i + Math.round((rng() - 0.5) * 8), 2, n - 3); if (bad(i)) continue; const u = sp.side * (edge(i) + 3.4 + rng() * 3.2); const x = px(i, u), z = pz(i, u), y = Y[i];
        const jc = col(rain && rng() < 0.6 ? "#f2c230" : jackets[Math.floor(rng() * jackets.length)]); const h = 1.55 + rng() * 0.3;
        crowd.add(legG, x, y + 0.45, z, 0, 0, 0, 0.17, 0.9, 0.17, col("#2a2e3a")); crowd.add(legG, x, y + 1.0, z, 0, 0, 0, 0.3, 0.7, 0.2, jc);
        crowd.add(sphG, x, y + h - 0.12, z, 0, 0, 0, 0.17, 0.2, 0.17, col(skins[Math.floor(rng() * skins.length)]));
        crowd.add(sphG, x, y + h, z, 0, 0, 0, 0.19, 0.12, 0.19, snow ? col("#e84a4a") : col(jackets[Math.floor(rng() * jackets.length)]));
        if (rain && rng() < 0.55) { crowd.add(conG, x, y + h + 0.5, z, 0, 0, 0, 0.75, 0.28, 0.75, jc); crowd.add(boxG, x, y + h + 0.1, z, 0, 0, 0, 0.03, 0.8, 0.03, col("#2a2a2a")); }
      }
    });

    // barrières de bois le long des bas-côtés ouverts
    for (let i = 2; i < n - 3 && !tr.chemin; i += 2) {
      if (!(VW[i] > 0.3 && VW[i + 2] > 0.3) || bad(i)) continue;
      [-1, 1].forEach((sd) => {
        const u = sd * (edge(i) + 0.35); const x0 = px(i, u), z0 = pz(i, u), u2 = sd * (edge(i + 2) + 0.35), x1 = px(i + 2, u2), z1 = pz(i + 2, u2); const len = Math.hypot(x1 - x0, z1 - z0); const ang = Math.atan2(x1 - x0, z1 - z0);
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, my = (Y[i] + Y[i + 2]) / 2; const wc = woodC[(i >> 1) % 2];
        wood.add(boxG, x0, my + 0.55, z0, 0, ang, 0, 0.14, 1.1, 0.14, wc);
        wood.add(boxG, mx, my + 0.5, mz, 0, ang, 0, 0.07, 0.1, len, wc); wood.add(boxG, mx, my + 0.86, mz, 0, ang, 0, 0.07, 0.1, len, wc);
      });
    }

    const mWood = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 }); const mHay = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1.0, metalness: 0 }); const mCrowd = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
    const addMesh = (bag, mat, kind) => { const m = bag.mesh(mat); if (m) { if (kind && window.ZoomPBR && ZoomPBR.on) ZoomPBR.apply(mat, kind, { scale: 0.8, n: 0.55, r: 0.2, a: 0.18, fade: 90 }); group.add(m); } };
    addMesh(wood, mWood, "dirt"); addMesh(posts, mWood, null); addMesh(hay, mHay, "grass"); addMesh(crowd, mCrowd, null);

    // eau des gués
    const water = fords(tr, B); if (water) group.add(water);
    R.stats = { signs: signs.length, corners: cs.length, hay: hay.p.length / 3, crowd: crowd.p.length / 3, fences: wood.p.length / 3 };
    return group;
  };

  // ---------- gués ----------
  // matière de l'eau, une nappe peu profonde qui reflète le ciel et ondule
  const WM = {};
  function waterMat(tint) {
    if (WM[tint]) return WM[tint];
    const mat = new T.MeshStandardMaterial({ color: new T.Color(tint), roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.78, envMapIntensity: 0.9, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.wTime = (window.ZoomPBR && ZoomPBR.timeU) || { value: 0 };
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n varying vec3 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n varying vec3 vWp; uniform float wTime;").replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" +
        " { vec2 q = vWp.xz; float t = wTime;\n" +
        "   vec3 dn = vec3(sin(q.x * 1.7 + t * 2.1) + sin(q.y * 2.3 - t * 1.7) + 0.5 * sin((q.x + q.y) * 3.1 + t * 3.0), 0.0, cos(q.x * 2.1 - t * 1.9) + cos(q.y * 1.6 + t * 2.5) + 0.5 * cos((q.x - q.y) * 2.7 - t * 2.2)) * 0.045;\n" +
        "   normal = normalize(normal + (viewMatrix * vec4(dn, 0.0)).xyz); }");
    };
    mat.customProgramCacheKey = function () { return "ford"; };
    WM[tint] = mat; return mat;
  }

  function mudMat() { if (!WM.mud) WM.mud = new T.MeshStandardMaterial({ color: new T.Color("#3b2a1b"), roughness: 0.55, metalness: 0, envMapIntensity: 0.25, transparent: true, opacity: 0.96, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); return WM.mud; }
  R.waterMat = waterMat; R.mudMat = mudMat;

  function fords(tr, B) {
    const n = tr.n; const pos = [], idx = []; let vcount = 0; const SEG = 6;
    for (let i = 1; i < n - 1; i++) {
      if (tr.surf[i] !== 7) continue; let j = i; while (j < n - 1 && tr.surf[j + 1] === 7) j++;
      const a = Math.max(0, i - 1), b = Math.min(n - 1, j + 1);
      for (let q = a; q <= b; q++) { const w = tr.chemin ? tr.w[q] + (tr.vw[q] || 0) * 0.8 : tr.w[q] + 0.5; for (let s = 0; s <= SEG; s++) { const u = w * (1 - 2 * s / SEG); pos.push(tr.x[q] - Math.cos(tr.h[q]) * u, tr.y[q] + (tr.chemin ? 0.09 : 0.04), tr.z[q] + Math.sin(tr.h[q]) * u); } }
      const rows = b - a + 1;
      for (let r = 0; r < rows - 1; r++) for (let s = 0; s < SEG; s++) { const v0 = vcount + r * (SEG + 1) + s, v1 = v0 + 1, v2 = v0 + SEG + 1, v3 = v2 + 1; idx.push(v0, v2, v1, v1, v2, v3); }
      vcount += rows * (SEG + 1); i = j;
    }
    if (!pos.length) return null;
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const tint = tr.chemin ? "#3f5a70" : tr.biome === "jungle" ? "#2f4a3a" : tr.biome === "orage" ? "#1f2c3c" : tr.biome === "dunes" ? "#5a6a60" : "#3f5a70";
    const mat = waterMat(tr.chemin ? "#4a7a96" : tint);
    const m = new T.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; return m;
  }

  window.ZoomRally = R;
})();
