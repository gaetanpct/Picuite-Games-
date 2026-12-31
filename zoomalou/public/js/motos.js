// ============================================================
// ZOOMALOU, les deux motos et leurs pilotes, entièrement modelés par le code. Aucune image ni modèle à télécharger.
// Le Frelon, sportive de circuit au carénage tranchant, pilote en cuir couché sur le réservoir.
// La Sauterelle, tout-terrain haute sur pattes, pilote de motocross debout sur les cale-pieds.
// Repère d'une moto, z vers l'avant, y vers le haut, x vers la gauche, le sol à y = 0, en mètres.
// Le pilote est une seule peau souple tenue par des os. Ses mains restent sur le guidon et ses pieds sur les cale-pieds, quoi que fasse le corps.
// ============================================================
(function () {
  const T = window.THREE; if (!T) return;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t; const TAU = Math.PI * 2;
  const V3 = (a) => new T.Vector3(a[0], a[1], a[2]);

  // ---------- atelier. Il assemble des pièces dans un seul maillage avec couleur, rugosité, métal et os ----------
  // une matière, [couleur, rugosité, métal]. La couleur P est la peinture du joueur, Q la même en plus sombre, L la même en plus claire
  const MT = {
    paint: ["P", 0.24, 0.12], paintD: ["Q", 0.3, 0.12], paintL: ["L", 0.26, 0.1], white: ["#eef0f2", 0.3, 0.05], black: ["#0d0e11", 0.34, 0.1], matte: ["#15171b", 0.72, 0.05], carbon: ["#17191e", 0.4, 0.35],
    rubber: ["#0b0b0c", 0.92, 0], steel: ["#8d939b", 0.36, 0.9], dark: ["#2b2f36", 0.5, 0.75], alu: ["#b9bec5", 0.33, 0.85], gold: ["#c99a3c", 0.28, 0.9], titan: ["#8f7f8c", 0.3, 0.9], blue: ["#5b6a9a", 0.3, 0.9], engine: ["#3a3e45", 0.55, 0.7],
    glass: ["#0a1016", 0.06, 0.3], led: ["#ffffff", 0.3, 0, 2.6], ledR: ["#ff1410", 0.4, 0, 2.2], seat: ["#101114", 0.82, 0], leather: ["#14161a", 0.52, 0.02], visor: ["#0b1220", 0.05, 0.55], goggle: ["#ff9a2a", 0.08, 0.7], skin: ["#1a1a1c", 0.6, 0], grey: ["#4b5058", 0.6, 0.1], cloth: ["#1a1d23", 0.85, 0], clothW: ["#e7e9ec", 0.8, 0], boot: ["#e9ebee", 0.5, 0.02],
  };
  // SM vrai, on fabrique la version simple, pour l'ombre et pour les motos lointaines. Moins de côtés, pas de petites pièces
  let SM = false; const sd = (n, k, m) => (SM ? Math.max(m || 4, Math.round(n * (k || 0.42))) : n); const shadowOnly = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  function Shop() { this.p = []; this.n = []; this.c = []; this.m = []; this.si = []; this.sw = []; this.ix = []; }
  // pose une géométrie. bone, fonction (x, y, z) qui rend [os a, os b, part de b], ou un numéro d'os
  Shop.prototype.put = function (g, mat, mtx, bone, mirror) {
    if (SM) { g.computeBoundingSphere(); if (g.boundingSphere.radius < 0.036) return this; }
    const sides = mirror ? [1, -1] : [1]; const pos = g.attributes.position, nor = g.attributes.normal; const idx = g.index ? g.index.array : null; const v = new T.Vector3(), nn = new T.Vector3(), nm = mtx ? new T.Matrix3().getNormalMatrix(mtx) : null; const M = MT[mat] || mat;
    sides.forEach((s) => {
      const b0 = this.p.length / 3;
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); nn.fromBufferAttribute(nor, i); if (mtx) { v.applyMatrix4(mtx); nn.applyMatrix3(nm).normalize(); } v.x *= s; nn.x *= s; this.p.push(v.x, v.y, v.z); this.n.push(nn.x, nn.y, nn.z); this.c.push(M); if (bone != null) { const q = typeof bone === "function" ? bone(v.x, v.y, v.z, s) : [bone, 0, 0]; this.si.push(q[0], q[1], 0, 0); this.sw.push(1 - q[2], q[2], 0, 0); } }
      const n = idx ? idx.length : pos.count; for (let i = 0; i < n; i += 3) { const a = idx ? idx[i] : i, b = idx ? idx[i + 1] : i + 1, c = idx ? idx[i + 2] : i + 2; if (s > 0) this.ix.push(b0 + a, b0 + b, b0 + c); else this.ix.push(b0 + a, b0 + c, b0 + b); }
    }); return this;
  };
  // géométrie finie, peinte à la couleur du joueur
  Shop.prototype.geo = function (P) {
    const g = new T.BufferGeometry(); const N = this.c.length, col = new Float32Array(N * 3), rm = new Float32Array(N * 3); const cache = new Map();
    for (let i = 0; i < N; i++) { const M = this.c[i]; let q = cache.get(M); if (!q) { const c = M[0] === "P" ? P.p : M[0] === "Q" ? P.q : M[0] === "L" ? P.l : new T.Color(M[0]).convertSRGBToLinear(); q = [c.r, c.g, c.b, M[1], M[2], M[3] || 0]; cache.set(M, q); } col.set([q[0], q[1], q[2]], i * 3); rm.set([q[3], q[4], q[5]], i * 3); }
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setAttribute("aRM", new T.BufferAttribute(rm, 3)); if (this.si.length) { g.setAttribute("skinIndex", new T.Uint16BufferAttribute(this.si, 4)); g.setAttribute("skinWeight", new T.Float32BufferAttribute(this.sw, 4)); } g.setIndex(this.ix); g.computeBoundingSphere(); return g;
  };

  // ---------- formes ----------
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function smoothRows(rows, sub) { const out = [], n = rows.length; if (SM) sub = 1; if (sub < 2) return rows; for (let k = 0; k < n - 1; k++) for (let s = 0; s < sub; s++) { const t = s / sub, a = rows[Math.max(0, k - 1)], b = rows[k], c = rows[k + 1], d = rows[Math.min(n - 1, k + 2)]; out.push(b.map((_, q) => cr(a[q], b[q], c[q], d[q], t))); } out.push(rows[n - 1].slice()); return out; }
  function geoOf(p, ix) { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
  // coque le long de z. secs, liste de [z, y, demi largeur, demi haut, demi bas, carré]. carré 2 rond, 4 presque carré. x0 décale sur le côté
  function hull(secs, sides, sub, x0) {
    sides = sd(sides, 0.42, 6);
    const S = smoothRows(secs.map((q) => [q[0], q[1], q[2], q[3], q[4] == null ? q[3] : q[4], q[5] || 2, q[6] == null ? x0 || 0 : q[6]]), Math.min(3, sub || 3)), p = [], ix = [], n = S.length; const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e);
    S.forEach((q) => { for (let k = 0; k < sides; k++) { const t = k / sides * TAU, c = Math.cos(t), s = Math.sin(t); p.push(q[6] + pw(c, q[5]) * q[2], q[1] + pw(s, q[5]) * (s > 0 ? q[3] : q[4]), q[0]); } });
    const dir = S[n - 1][0] > S[0][0] ? 1 : -1;
    for (let r = 0; r < n - 1; r++) for (let k = 0; k < sides; k++) { const e = (k + 1) % sides, A = r * sides + k, B = r * sides + e, C = A + sides, D = B + sides; if (dir > 0) ix.push(A, B, C, B, D, C); else ix.push(A, C, B, B, C, D); }
    [0, n - 1].forEach((r) => { const c = p.length / 3; p.push(S[r][6], S[r][1] + (S[r][3] - S[r][4]) * 0.3, S[r][0]); for (let k = 0; k < sides; k++) { const e = (k + 1) % sides; const f = (r ? 1 : -1) * dir > 0; if (f) ix.push(c, r * sides + k, r * sides + e); else ix.push(c, r * sides + e, r * sides + k); } });
    return geoOf(p, ix);
  }
  // boudin le long d'une ligne. pts, [x, y, z, rayon a, rayon b]. up, direction du rayon b
  function limb(pts, sides, sub, up) {
    sides = sd(sides, 0.5, 4);
    const S = smoothRows(pts.map((q) => [q[0], q[1], q[2], q[3], q[4] == null ? q[3] : q[4]]), sub || 3), p = [], ix = [], n = S.length; const v = S.map((q) => new T.Vector3(q[0], q[1], q[2])); const U = up ? V3(up) : new T.Vector3(0, 1, 0), d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
    for (let k = 0; k < n; k++) { d.subVectors(v[Math.min(n - 1, k + 1)], v[Math.max(0, k - 1)]).normalize(); a.crossVectors(U, d); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); b.crossVectors(d, a); for (let q = 0; q < sides; q++) { const t = q / sides * TAU, c = Math.cos(t) * S[k][3], e = Math.sin(t) * S[k][4]; p.push(v[k].x + a.x * c + b.x * e, v[k].y + a.y * c + b.y * e, v[k].z + a.z * c + b.z * e); } }
    for (let k = 0; k < n - 1; k++) for (let q = 0; q < sides; q++) { const e = (q + 1) % sides, A = k * sides + q, B = k * sides + e, C = A + sides, D = B + sides; ix.push(A, B, C, B, D, C); }
    [0, n - 1].forEach((k) => { const c = p.length / 3; p.push(v[k].x, v[k].y, v[k].z); for (let q = 0; q < sides; q++) { const e = (q + 1) % sides; if (k) ix.push(c, k * sides + q, k * sides + e); else ix.push(c, e, q); } });
    return geoOf(p, ix);
  }
  // panneau de carrosserie tendu entre des lignes de points [z, y, x], avec une vraie épaisseur sur les bords
  function panel(rows, su, sv, th) {
    let R = rows.map((r) => smoothRows(r, su || 4)); const nu = R[0].length; const cols = []; for (let u = 0; u < nu; u++) cols.push(smoothRows(R.map((r) => r[u]), sv || 3)); const nv = cols[0].length; const p = [], ix = [];
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const q = cols[u][v]; p.push(q[2], q[1], q[0]); }
    for (let v = 0; v < nv - 1; v++) for (let u = 0; u < nu - 1; u++) { const A = v * nu + u, B = A + 1, C = A + nu, D = C + 1; ix.push(A, B, C, B, D, C); }
    const g = geoOf(p, ix); { let s = 0; const no = g.attributes.normal; for (let i = 0; i < no.count; i++) s += no.getX(i); if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); } }
    // envers et tranche
    const no = g.attributes.normal, n0 = p.length / 3, P2 = p.slice(), N2 = Array.from(no.array), I2 = Array.from(g.index.array); const t = th == null ? 0.012 : th; for (let i = 0; i < n0; i++) { P2.push(p[i * 3] - no.getX(i) * t, p[i * 3 + 1] - no.getY(i) * t, p[i * 3 + 2] - no.getZ(i) * t); N2.push(-no.getX(i), -no.getY(i), -no.getZ(i)); } const m = g.index.array.length; for (let i = 0; i < m; i += 3) I2.push(I2[i] + n0, I2[i + 2] + n0, I2[i + 1] + n0);
    const edge = []; for (let u = 0; u < nu; u++) edge.push(u); for (let v = 1; v < nv; v++) edge.push(v * nu + nu - 1); for (let u = nu - 2; u >= 0; u--) edge.push((nv - 1) * nu + u); for (let v = nv - 2; v > 0; v--) edge.push(v * nu);
    const cx = new T.Vector3(); for (let i = 0; i < n0; i++) cx.add(new T.Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])); cx.multiplyScalar(1 / n0);
    for (let k = 0; k < edge.length; k++) { const a = edge[k], b = edge[(k + 1) % edge.length], A = [0, 1, 2].map((q) => P2[a * 3 + q]), B = [0, 1, 2].map((q) => P2[b * 3 + q]), C = [0, 1, 2].map((q) => P2[(a + n0) * 3 + q]), D = [0, 1, 2].map((q) => P2[(b + n0) * 3 + q]); const e1 = V3(B).sub(V3(A)), e2 = V3(C).sub(V3(A)), nn = e1.cross(e2).normalize(); const out = V3(A).sub(cx).dot(nn) > 0 ? 1 : -1; nn.multiplyScalar(out); const o = P2.length / 3; [A, B, C, D].forEach((q) => { P2.push(q[0], q[1], q[2]); N2.push(nn.x, nn.y, nn.z); }); if (out > 0) I2.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); else I2.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(P2, 3)); G.setAttribute("normal", new T.Float32BufferAttribute(N2, 3)); G.setIndex(I2); return G;
  }
  // pièce tournée autour de l'axe x. prof, liste de [rayon, x]
  function turned(prof, seg) { seg = sd(seg, 0.36, 10); if (SM && prof.length > 7) prof = prof.filter((q, k) => k % 2 === 0); const p = [], ix = [], n = prof.length; for (let s = 0; s < seg; s++) { const a = s / seg * TAU, c = Math.cos(a), e = Math.sin(a); prof.forEach((q) => p.push(q[1], q[0] * c, q[0] * e)); } for (let s = 0; s < seg; s++) { const e = (s + 1) % seg; for (let k = 0; k < n - 1; k++) { const A = s * n + k, B = s * n + k + 1, C = e * n + k, D = e * n + k + 1; ix.push(A, C, B, B, C, D); } } const g = geoOf(p, ix); return g; }
  const at = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, "YXZ")), new T.Vector3(sx || 1, sy || 1, sz || 1));
  const box = (a, b, c) => new T.BoxGeometry(a, b, c), cylX = (r, w, s) => { const g = new T.CylinderGeometry(r, r, w, sd(s || 14, 0.45, 6)); g.rotateZ(Math.PI / 2); return g; };
  const rod = (a, b, r, s) => limb([[a[0], a[1], a[2], r], [b[0], b[1], b[2], r]], s || 8, 1);

  // ---------- roues ----------
  function wheelSport(rear) {
    const s = new Shop(), R = rear ? 0.318 : 0.302, w = rear ? 0.098 : 0.06, r0 = R - (rear ? 0.09 : 0.075);
    const prof = []; for (let k = -5; k <= 5; k++) { const a = k / 5 * 1.45; prof.push([r0 + 0.012 + (R - r0 - 0.012) * Math.pow(Math.max(0, Math.cos(a)), 0.62), Math.sin(a) * w]); } s.put(turned(prof, 32), "rubber");
    s.put(turned([[r0 + 0.016, -w * 0.86], [r0 + 0.012, -w * 0.62], [r0 - 0.022, -w * 0.4], [r0 - 0.024, w * 0.4], [r0 + 0.012, w * 0.62], [r0 + 0.016, w * 0.86]], 40), "black");
    [-1, 1].forEach((q) => s.put(turned(q > 0 ? [[r0 + 0.02, w * 0.84], [r0 + 0.006, w * 0.9], [r0 + 0.0, w * 0.82]] : [[r0, -w * 0.82], [r0 + 0.006, -w * 0.9], [r0 + 0.02, -w * 0.84]], 40), "paint"));
    // cinq branches fourchues
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; [-0.16, 0.16].forEach((d) => { const c0 = Math.cos(a + d * 0.35), s0 = Math.sin(a + d * 0.35), c1 = Math.cos(a + d * 1.5), s1 = Math.sin(a + d * 1.5); s.put(limb([[0, 0.035 * c0, 0.035 * s0, 0.013, 0.02], [0, r0 * 0.55 * Math.cos(a + d * 0.9), r0 * 0.55 * Math.sin(a + d * 0.9), 0.01, 0.016], [0, (r0 - 0.012) * c1, (r0 - 0.012) * s1, 0.013, 0.022]], 6, 2, [1, 0, 0]), "black"); }); }
    s.put(cylX(0.045, w * 1.5, 16), "dark"); s.put(cylX(0.02, w * 2.2, 10), "alu");
    // disques ajourés
    (rear ? [1] : [-1, 1]).forEach((q) => { const x = q * (rear ? 0.075 : 0.068), ro = rear ? 0.11 : 0.165, ri = rear ? 0.07 : 0.118; s.put(turned([[ri, x - 0.003], [ro, x - 0.003], [ro, x + 0.003], [ri, x + 0.003], [ri, x - 0.003]], 36), "steel"); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; s.put(rod([x, 0.05 * Math.cos(a), 0.05 * Math.sin(a)], [x, ri * Math.cos(a + 0.25), ri * Math.sin(a + 0.25)], 0.007, 5), "gold"); } });
    if (rear) s.put(turned([[0.075, -0.082], [0.118, -0.082], [0.118, -0.074], [0.075, -0.074]], 30), "steel"); return s;
  }
  function wheelCross(rear) {
    const s = new Shop(), R = rear ? 0.318 : 0.332, w = rear ? 0.066 : 0.047, r0 = R - (rear ? 0.082 : 0.066);
    const prof = []; for (let k = -4; k <= 4; k++) { const a = k / 4 * 1.45; prof.push([r0 + 0.01 + (R - r0 - 0.01) * Math.pow(Math.max(0, Math.cos(a)), 0.5), Math.sin(a) * w]); } s.put(turned(prof, 28), "rubber");
    // crampons
    const N = rear ? 26 : 28; for (let k = 0; k < N; k++) { const a = k / N * TAU; const row = k % 2 ? [-0.55, 0.55] : [-0.18, 0.18]; row.forEach((q) => s.put(box(w * 0.42, 0.022, rear ? 0.036 : 0.026), "rubber", new T.Matrix4().makeRotationX(a).multiply(at(q * w * 1.15, R + 0.004 - Math.abs(q) * 0.018, 0, 0, 0, -q * 0.55)))); [-1, 1].forEach((q) => s.put(box(0.018, 0.034, 0.024), "rubber", new T.Matrix4().makeRotationX(a + 0.1).multiply(at(q * w * 0.98, R - 0.032, 0, 0, 0, q * 0.35)))); }
    s.put(turned([[r0 + 0.012, -w * 0.72], [r0 + 0.004, -w * 0.62], [r0 - 0.014, -w * 0.3], [r0 - 0.014, w * 0.3], [r0 + 0.004, w * 0.62], [r0 + 0.012, w * 0.72]], 36), "paint");
    // rayons croisés
    for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, q = k % 2 ? 1 : -1, d = (k % 4 < 2 ? 1 : -1) * 0.55; s.put(rod([q * 0.042, 0.034 * Math.cos(a + d), 0.034 * Math.sin(a + d)], [0, (r0 - 0.012) * Math.cos(a), (r0 - 0.012) * Math.sin(a)], 0.0026, 4), "steel"); }
    s.put(cylX(0.03, 0.1, 14), "alu"); [-1, 1].forEach((q) => s.put(cylX(0.044, 0.012, 16), "alu", at(q * 0.044, 0, 0))); s.put(cylX(0.014, 0.2, 8), "steel");
    { const x = rear ? 0.062 : 0.062, ro = rear ? 0.115 : 0.135, ri = ro - 0.034; const pf = [[ri, x - 0.0025], [ro, x - 0.0025], [ro, x + 0.0025], [ri, x + 0.0025], [ri, x - 0.0025]]; s.put(turned(pf, 30), "steel"); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; s.put(rod([x, 0.04 * Math.cos(a), 0.04 * Math.sin(a)], [x, ri * Math.cos(a + 0.3), ri * Math.sin(a + 0.3)], 0.006, 5), "steel"); } for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; s.put(box(0.006, 0.014, 0.02), "steel", new T.Matrix4().makeRotationX(a).multiply(at(x, ro, 0))); } }
    if (rear) { s.put(turned([[0.07, -0.066], [0.118, -0.066], [0.118, -0.06], [0.07, -0.06]], 28), "gold"); } return s;
  }

  // ---------- la sportive ----------
  const SPORT = {
    rear: [0, 0.318, -0.70], front: [0, 0.302, 0.70], head: [0, 0.90, 0.415], rakeA: 0.43,
    grip: [0.285, 0.85, 0.40], peg: [0.205, 0.44, -0.33], len: 2.1, wheel: wheelSport, wR: [0.318, 0.302],
    hip: [0.085, 0.905, -0.36], sho: [0.178, 1.215, 0.085], elb: [0.375, 0.985, 0.12], knee: [0.235, 0.735, 0.035], ank: [0.2, 0.525, -0.38], headP: [0, 1.315, 0.27],
  };
  function sportBody() {
    const s = new Shop();
    // cadre périmétrique, bras oscillant, moteur
    s.put(limb([[0.07, 0.86, 0.36, 0.03, 0.05], [0.13, 0.76, 0.18, 0.026, 0.058], [0.135, 0.6, -0.04, 0.026, 0.055], [0.11, 0.42, -0.17, 0.03, 0.06]], 8, 3), "alu", null, null, true);
    s.put(limb([[0.105, 0.42, -0.16, 0.026, 0.05], [0.118, 0.40, -0.34, 0.024, 0.046], [0.118, 0.345, -0.55, 0.02, 0.036], [0.11, 0.318, -0.72, 0.018, 0.03]], 8, 3), "alu", null, null, true); s.put(limb([[0.0, 0.42, -0.2, 0.1, 0.05], [0.0, 0.415, -0.3, 0.1, 0.045]], 10, 2), "alu");
    s.put(box(0.24, 0.24, 0.3), "engine", at(0, 0.42, 0.02, 0.1)); s.put(box(0.3, 0.2, 0.2), "engine", at(0, 0.58, 0.14, -0.35)); s.put(cylX(0.085, 0.33, 20), "dark", at(0, 0.38, -0.06)); s.put(cylX(0.06, 0.335, 16), "alu", at(0, 0.36, 0.12)); s.put(box(0.3, 0.26, 0.035), "matte", at(0, 0.58, 0.40, 0.14)); s.put(cylX(0.014, 0.5, 8), "alu", at(0, 0.44, -0.33));
    // amortisseur jaune or, chaîne
    s.put(limb([[0, 0.62, -0.2, 0.035], [0, 0.4, -0.27, 0.035]], 10, 1), "gold"); s.put(limb([[-0.082, 0.43, -0.12, 0.006, 0.012], [-0.08, 0.435, -0.7, 0.006, 0.012]], 6, 1), "steel"); s.put(limb([[-0.082, 0.33, -0.12, 0.006, 0.012], [-0.08, 0.205, -0.7, 0.006, 0.012]], 6, 1), "steel");
    // réservoir sculpté, creusé pour les genoux
    s.put(hull([[0.34, 0.83, 0.06, 0.045, 0.08, 2.6], [0.27, 0.86, 0.135, 0.075, 0.12, 2.7], [0.15, 0.875, 0.17, 0.085, 0.14, 2.8], [0.02, 0.86, 0.155, 0.085, 0.13, 2.6], [-0.08, 0.82, 0.105, 0.07, 0.1, 2.4], [-0.15, 0.79, 0.075, 0.045, 0.07, 2.2]], 24, 4), "paint");
    s.put(hull([[0.3, 0.925, 0.03, 0.01, 0.02, 2], [0.2, 0.958, 0.05, 0.012, 0.02, 2.4], [0.06, 0.952, 0.05, 0.01, 0.02, 2.4], [-0.06, 0.9, 0.03, 0.006, 0.02, 2]], 12, 3), "carbon"); s.put(cylX(0.001, 0.001, 4), "black"); { const g = new T.CylinderGeometry(0.034, 0.034, 0.01, 18); s.put(g, "alu", at(0, 0.966, 0.14, -0.05)); }
    // selle et coque arrière effilée
    s.put(hull([[-0.12, 0.80, 0.085, 0.035, 0.05, 2.8], [-0.28, 0.80, 0.125, 0.035, 0.05, 3], [-0.43, 0.815, 0.12, 0.035, 0.05, 3], [-0.52, 0.845, 0.1, 0.035, 0.04, 2.8]], 16, 3), "seat");
    s.put(hull([[-0.47, 0.875, 0.105, 0.055, 0.075, 2.6], [-0.56, 0.915, 0.105, 0.055, 0.08, 2.6], [-0.7, 0.965, 0.075, 0.035, 0.055, 2.6], [-0.84, 1.005, 0.04, 0.016, 0.026, 2.4], [-0.9, 1.018, 0.02, 0.006, 0.01, 2]], 18, 4), "paint");
    s.put(panel([[[-0.16, 0.78, 0.09], [-0.32, 0.8, 0.125], [-0.5, 0.85, 0.118], [-0.7, 0.935, 0.08], [-0.86, 0.995, 0.036]], [[-0.18, 0.70, 0.088], [-0.34, 0.735, 0.118], [-0.52, 0.80, 0.108], [-0.7, 0.90, 0.07], [-0.86, 0.985, 0.03]]], 4, 2), "black", null, null, true);
    s.put(panel([[[-0.36, 0.822, 0.131], [-0.5, 0.862, 0.127], [-0.68, 0.935, 0.092], [-0.84, 0.995, 0.045]], [[-0.36, 0.806, 0.132], [-0.5, 0.843, 0.128], [-0.68, 0.922, 0.091], [-0.84, 0.988, 0.044]]], 4, 1, 0.005), "white", null, null, true);
    s.put(box(0.1, 0.012, 0.02), "ledR", at(0, 0.985, -0.862, -0.3)); s.put(box(0.012, 0.012, 0.09), "ledR", at(0.047, 0.985, -0.82, -0.3, 0.32), null, true);
    // bavette et support de plaque
    s.put(limb([[0, 0.9, -0.62, 0.05, 0.012], [0, 0.78, -0.78, 0.045, 0.01], [0, 0.68, -0.86, 0.05, 0.006]], 8, 2), "matte");
    // têtes de fourche. Nez, flancs hauts, flancs bas, sabot, ailerons
    s.put(panel([[[0.885, 0.775, 0.0], [0.8, 0.845, 0.0], [0.68, 0.905, 0.0], [0.58, 0.945, 0.0]], [[0.87, 0.77, 0.045], [0.79, 0.832, 0.085], [0.67, 0.89, 0.12], [0.57, 0.925, 0.14]], [[0.845, 0.755, 0.09], [0.77, 0.80, 0.145], [0.65, 0.845, 0.185], [0.54, 0.87, 0.205]]], 5, 4), "paint", null, null, true);
    s.put(panel([[[0.86, 0.755, 0.02], [0.845, 0.755, 0.09], [0.77, 0.80, 0.147]], [[0.835, 0.715, 0.022], [0.815, 0.71, 0.1], [0.75, 0.735, 0.16]]], 5, 2, 0.01), "glass", null, null, true);
    s.put(panel([[[0.852, 0.742, 0.048], [0.822, 0.752, 0.112], [0.772, 0.783, 0.153]], [[0.849, 0.732, 0.05], [0.819, 0.741, 0.114], [0.77, 0.773, 0.155]]], 5, 1, 0.004), "led", at(0.002, 0, 0.004), null, true);
    s.put(panel([[[0.835, 0.715, 0.0], [0.815, 0.71, 0.1], [0.75, 0.735, 0.162]], [[0.81, 0.665, 0.0], [0.785, 0.655, 0.1], [0.71, 0.655, 0.17]], [[0.74, 0.605, 0.0], [0.72, 0.60, 0.08], [0.67, 0.61, 0.15]]], 4, 3), "black", null, null, true);
    s.put(panel([[[0.77, 0.80, 0.147], [0.65, 0.845, 0.187], [0.54, 0.87, 0.207], [0.4, 0.862, 0.224], [0.24, 0.825, 0.228]], [[0.75, 0.735, 0.164], [0.62, 0.765, 0.212], [0.5, 0.775, 0.236], [0.36, 0.76, 0.252], [0.16, 0.72, 0.248]], [[0.68, 0.625, 0.158], [0.56, 0.645, 0.208], [0.44, 0.648, 0.238], [0.3, 0.635, 0.254], [0.08, 0.60, 0.25]]], 5, 4), "paint", null, null, true);
    s.put(panel([[[0.56, 0.632, 0.2], [0.44, 0.635, 0.23], [0.3, 0.622, 0.246], [0.08, 0.588, 0.243]], [[0.53, 0.50, 0.192], [0.41, 0.485, 0.226], [0.26, 0.47, 0.238], [0.0, 0.45, 0.225]], [[0.5, 0.36, 0.16], [0.38, 0.33, 0.196], [0.22, 0.30, 0.205], [-0.08, 0.29, 0.185]]], 5, 4), "black", null, null, true);
    s.put(panel([[[0.848, 0.716, 0.0], [0.843, 0.716, 0.032]], [[0.822, 0.668, 0.0], [0.817, 0.668, 0.04]]], 2, 2, 0.02), "matte", at(0, 0, 0.006), null, true);
    s.put(panel([[[0.888, 0.78, 0.0], [0.8, 0.851, 0.0], [0.68, 0.911, 0.0], [0.6, 0.944, 0.0]], [[0.884, 0.778, 0.014], [0.797, 0.847, 0.026], [0.678, 0.905, 0.036], [0.6, 0.938, 0.044]]], 4, 1, 0.004), "white", null, null, true);
    // ouïe d'extraction derrière le radiateur
    [0, 1, 2].forEach((k) => s.put(panel([[[0.24 - k * 0.065, 0.745 - k * 0.012, 0.2555], [0.2 - k * 0.065, 0.745 - k * 0.012, 0.256]], [[0.19 - k * 0.065, 0.635 - k * 0.012, 0.2615], [0.15 - k * 0.065, 0.632 - k * 0.012, 0.261]]], 2, 2, 0.004), "matte", at(0.002, 0, 0), null, true));
    // lame de couleur qui traverse le flanc
    s.put(panel([[[0.6, 0.6, 0.206], [0.42, 0.545, 0.236], [0.22, 0.45, 0.246], [-0.02, 0.33, 0.215]], [[0.56, 0.535, 0.203], [0.4, 0.465, 0.234], [0.2, 0.37, 0.236], [-0.06, 0.285, 0.2]]], 6, 2, 0.008), "paint", null, null, true);
    s.put(panel([[[0.62, 0.62, 0.21], [0.44, 0.568, 0.24], [0.24, 0.475, 0.25], [0.0, 0.352, 0.22]], [[0.61, 0.607, 0.21], [0.43, 0.553, 0.24], [0.23, 0.459, 0.25], [-0.01, 0.338, 0.219]]], 6, 1, 0.006), "white", null, null, true);
    s.put(hull([[0.52, 0.31, 0.05, 0.06, 0.05, 2.6], [0.42, 0.27, 0.13, 0.08, 0.08, 3], [0.22, 0.235, 0.17, 0.08, 0.085, 3.2], [0.0, 0.225, 0.165, 0.075, 0.075, 3.2], [-0.16, 0.235, 0.12, 0.05, 0.05, 3], [-0.24, 0.25, 0.06, 0.02, 0.02, 2.4]], 20, 4), "paintD");
    s.put(panel([[[0.735, 0.745, 0.165], [0.64, 0.752, 0.2], [0.55, 0.748, 0.23]], [[0.69, 0.70, 0.3], [0.61, 0.712, 0.318], [0.53, 0.72, 0.325]]], 3, 2, 0.009), "carbon", null, null, true); s.put(panel([[[0.70, 0.715, 0.303], [0.61, 0.74, 0.323], [0.50, 0.752, 0.33]], [[0.655, 0.655, 0.292], [0.58, 0.662, 0.306], [0.50, 0.668, 0.312]]], 3, 2, 0.008), "paint", null, null, true); s.put(panel([[[0.675, 0.675, 0.18], [0.59, 0.685, 0.212], [0.50, 0.685, 0.236]], [[0.65, 0.655, 0.292], [0.58, 0.664, 0.306], [0.51, 0.67, 0.311]]], 3, 2, 0.006), "carbon", null, null, true);
    // bulle fumée, tableau de bord
    s.put(panel([[[0.75, 0.885, 0.0], [0.62, 0.985, 0.0], [0.5, 1.055, 0.0], [0.42, 1.075, 0.0]], [[0.735, 0.872, 0.06], [0.61, 0.965, 0.085], [0.49, 1.03, 0.09], [0.41, 1.045, 0.085]], [[0.69, 0.862, 0.115], [0.575, 0.915, 0.15], [0.465, 0.95, 0.165], [0.38, 0.955, 0.165]]], 5, 4, 0.006), "glass", null, null, true);
    s.put(box(0.17, 0.095, 0.02), "black", at(0, 0.955, 0.47, 0.9)); s.put(box(0.15, 0.075, 0.004), ["#3fc7ff", 0.3, 0, 0.7], at(0, 0.962, 0.462, 0.9));
    // échappement court en titane, sortie sous le moteur
    s.put(limb([[0.09, 0.3, 0.2, 0.03], [0.14, 0.24, 0.0, 0.034], [0.17, 0.25, -0.18, 0.04]], 10, 3), "blue"); s.put(limb([[0.17, 0.25, -0.16, 0.045, 0.055], [0.195, 0.29, -0.32, 0.058, 0.075], [0.205, 0.345, -0.5, 0.05, 0.066]], 14, 3), "titan"); s.put(limb([[0.205, 0.343, -0.49, 0.053, 0.069], [0.207, 0.352, -0.53, 0.047, 0.06]], 14, 1), "carbon"); s.put(limb([[0.207, 0.35, -0.525, 0.03], [0.208, 0.358, -0.545, 0.03]], 12, 1), "matte");
    // garde-boue arrière, repose-pieds
    s.put(panel([[[-0.42, 0.62, 0.0], [-0.56, 0.665, 0.0], [-0.7, 0.665, 0.0], [-0.82, 0.62, 0.0]], [[-0.42, 0.61, 0.07], [-0.56, 0.652, 0.075], [-0.7, 0.652, 0.075], [-0.82, 0.61, 0.07]], [[-0.42, 0.55, 0.095], [-0.56, 0.59, 0.1], [-0.7, 0.59, 0.1], [-0.8, 0.56, 0.095]]], 4, 3, 0.006), "carbon", null, null, true);
    s.put(limb([[0.13, 0.5, -0.24, 0.01, 0.03], [0.16, 0.45, -0.32, 0.01, 0.02], [0.165, 0.5, -0.42, 0.008, 0.02]], 6, 2), "alu", null, null, true); s.put(cylX(0.011, 0.09, 8), "alu", at(0.205, 0.435, -0.33), null, true);
    return s;
  }
  // tout ce qui tourne avec le guidon. Repère de la colonne, y le long de la fourche
  function sportFork(D) {
    const s = new Shop(); const L = forkLen(D);
    s.put(limb([[0.1, -L * 0.42, 0, 0.029], [0.1, 0.03, 0, 0.029]], 12, 1), "gold", null, null, true); s.put(limb([[0.1, -L + 0.02, 0, 0.022], [0.1, -L * 0.4, 0, 0.022]], 12, 1), "steel", null, null, true); s.put(limb([[0.1, -L + 0.0, 0.0, 0.03, 0.045], [0.1, -L + 0.12, 0, 0.028, 0.034]], 10, 2), "black", null, null, true);
    s.put(box(0.05, 0.11, 0.05), "gold", at(0.09, -L + 0.09, -0.075, 0.25), null, true);
    [-0.17, 0.0].forEach((y) => s.put(hull([[-0.045, y, 0.13, 0.018, 0.018, 4], [0.045, y, 0.13, 0.018, 0.018, 4]], 16, 1), "black"));
    // guidons bracelets, leviers, poignées
    s.put(limb([[0.1, -0.03, 0.0, 0.016], [0.2, -0.045, -0.005, 0.0145], [0.335, -0.08, -0.03, 0.0145]], 8, 2), "alu", null, null, true); s.put(limb([[0.23, -0.053, -0.01, 0.019], [0.345, -0.083, -0.032, 0.019]], 10, 1), "rubber", null, null, true); s.put(limb([[0.2, -0.045, 0.02, 0.006], [0.25, -0.05, 0.055, 0.006], [0.35, -0.08, 0.03, 0.005]], 6, 3), "steel", null, null, true);
    // garde-boue avant qui épouse la roue
    const arc = (r, x, a0, a1, n) => { const o = []; for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n); o.push([Math.cos(a) * r, -L + Math.sin(a) * r, x]); } return o; };
    s.put(panel([arc(0.332, 0, 0.42, 2.62, 6), arc(0.327, 0.045, 0.46, 2.6, 6), arc(0.29, 0.074, 0.66, 2.5, 6), arc(0.2, 0.08, 1.15, 2.2, 6)], 3, 3, 0.005), "paint", null, null, true); return s;
  }
  // ---------- la tout-terrain ----------
  const CROSS = {
    rear: [0, 0.322, -0.735], front: [0, 0.336, 0.735], head: [0, 1.0, 0.43], rakeA: 0.47,
    grip: [0.385, 1.2, 0.335], peg: [0.215, 0.405, -0.12], len: 2.2, wheel: wheelCross, wR: [0.322, 0.336],
    hip: [0.088, 1.085, -0.25], sho: [0.19, 1.555, 0.055], elb: [0.47, 1.36, 0.1], knee: [0.225, 0.865, 0.155], ank: [0.215, 0.49, -0.15], headP: [0, 1.7, 0.16],
  };
  function crossBody() {
    const s = new Shop();
    s.put(limb([[0.05, 0.98, 0.42, 0.022, 0.045], [0.105, 0.84, 0.18, 0.02, 0.04], [0.11, 0.68, -0.04, 0.02, 0.04], [0.095, 0.45, -0.16, 0.022, 0.05]], 8, 3), "alu", null, null, true); s.put(limb([[0.04, 0.9, 0.42, 0.018], [0.075, 0.6, 0.31, 0.018], [0.08, 0.36, 0.22, 0.018], [0.09, 0.33, -0.1, 0.018], [0.09, 0.44, -0.17, 0.018]], 8, 3), "alu", null, null, true);
    s.put(limb([[0.09, 0.44, -0.16, 0.022, 0.045], [0.112, 0.42, -0.36, 0.02, 0.042], [0.112, 0.36, -0.58, 0.018, 0.034], [0.1, 0.322, -0.76, 0.016, 0.028]], 8, 3), "alu", null, null, true); s.put(limb([[0, 0.45, -0.18, 0.09, 0.045], [0, 0.44, -0.3, 0.095, 0.035]], 10, 2), "alu");
    // moteur monocylindre bien visible, ailettes, sabot
    s.put(hull([[-0.14, 0.45, 0.095, 0.09, 0.1, 3], [0.02, 0.44, 0.115, 0.1, 0.11, 3], [0.18, 0.43, 0.09, 0.08, 0.09, 3]], 18, 3), "engine"); s.put(cylX(0.085, 0.27, 22), "alu", at(0, 0.42, -0.02)); s.put(cylX(0.06, 0.285, 18), "dark", at(0, 0.42, -0.02)); s.put(cylX(0.05, 0.26, 16), "alu", at(0, 0.41, 0.12)); for (let k = 0; k < 7; k++) s.put(box(0.15 + (k % 2) * 0.012, 0.012, 0.17), "alu", at(0, 0.565 + k * 0.026, 0.13 - k * 0.006, -0.16)); s.put(box(0.13, 0.2, 0.14), "engine", at(0, 0.63, 0.12, -0.16)); s.put(box(0.13, 0.05, 0.16), "paintD", at(0, 0.755, 0.095, -0.16));
    s.put(panel([[[0.3, 0.45, 0.0], [0.24, 0.31, 0.0], [0.05, 0.285, 0.0], [-0.12, 0.3, 0.0]], [[0.3, 0.45, 0.09], [0.23, 0.31, 0.1], [0.05, 0.285, 0.11], [-0.12, 0.3, 0.1]], [[0.26, 0.47, 0.115], [0.2, 0.37, 0.125], [0.04, 0.345, 0.135], [-0.1, 0.36, 0.12]]], 4, 3, 0.006), "matte", null, null, true);
    // radiateurs et ouïes de couleur, le dessin le plus voyant de la moto
    s.put(box(0.055, 0.24, 0.1), "matte", at(0.125, 0.82, 0.31, 0.2), null, true);
    s.put(panel([[[0.54, 0.975, 0.175], [0.4, 0.995, 0.168], [0.22, 1.0, 0.13], [0.04, 0.97, 0.1]], [[0.55, 0.88, 0.205], [0.38, 0.88, 0.2], [0.2, 0.89, 0.155], [0.02, 0.9, 0.112]], [[0.47, 0.735, 0.195], [0.35, 0.72, 0.19], [0.2, 0.76, 0.15], [0.05, 0.83, 0.112]]], 6, 4), "paint", null, null, true);
    s.put(panel([[[0.52, 0.86, 0.208], [0.36, 0.905, 0.2], [0.18, 0.96, 0.146]], [[0.49, 0.785, 0.206], [0.34, 0.835, 0.2], [0.17, 0.915, 0.15]]], 5, 2, 0.006), "white", at(0.004, 0, 0), null, true); s.put(panel([[[0.5, 0.775, 0.208], [0.34, 0.822, 0.203], [0.17, 0.903, 0.153]], [[0.47, 0.735, 0.2], [0.33, 0.778, 0.197], [0.17, 0.868, 0.151]]], 5, 2, 0.006), "black", at(0.004, 0, 0), null, true);
    // réservoir fin et longue selle plate
    s.put(hull([[0.38, 0.985, 0.06, 0.03, 0.06, 2.6], [0.24, 1.005, 0.1, 0.035, 0.09, 2.6], [0.08, 0.985, 0.095, 0.03, 0.08, 2.6], [0.0, 0.965, 0.08, 0.025, 0.07, 2.6]], 18, 3), "black"); { const g = new T.CylinderGeometry(0.03, 0.03, 0.03, 14); s.put(g, "paint", at(0, 1.04, 0.25)); }
    s.put(hull([[0.22, 1.035, 0.05, 0.02, 0.05, 3], [0.06, 1.012, 0.072, 0.024, 0.05, 3.4], [-0.16, 0.985, 0.082, 0.028, 0.055, 3.6], [-0.42, 0.985, 0.085, 0.03, 0.055, 3.6], [-0.62, 1.005, 0.075, 0.026, 0.045, 3.4], [-0.7, 1.012, 0.05, 0.015, 0.03, 3]], 18, 4), "seat"); s.put(hull([[0.02, 1.02, 0.07, 0.024, 0.02, 3.4], [-0.2, 0.992, 0.083, 0.029, 0.02, 3.6], [-0.46, 0.993, 0.086, 0.031, 0.02, 3.6]], 16, 3), "matte");
    // plaques latérales et garde-boue arrière relevé
    s.put(panel([[[-0.06, 0.93, 0.095], [-0.28, 0.945, 0.108], [-0.5, 0.955, 0.105], [-0.68, 0.985, 0.085]], [[-0.1, 0.8, 0.115], [-0.3, 0.79, 0.135], [-0.5, 0.83, 0.125], [-0.68, 0.93, 0.085]], [[-0.16, 0.68, 0.112], [-0.3, 0.66, 0.13], [-0.46, 0.74, 0.12], [-0.66, 0.9, 0.08]]], 5, 4), "white", null, null, true);
    s.put(panel([[[-0.1, 0.905, 0.108], [-0.28, 0.915, 0.121], [-0.46, 0.925, 0.117]], [[-0.13, 0.855, 0.115], [-0.3, 0.86, 0.13], [-0.48, 0.878, 0.122]]], 5, 2, 0.005), "paint", at(0.004, 0, 0), null, true);
    s.put(panel([[[-0.5, 0.98, 0.0], [-0.7, 1.012, 0.0], [-0.9, 1.06, 0.0], [-1.06, 1.085, 0.0]], [[-0.5, 0.975, 0.06], [-0.7, 1.0, 0.07], [-0.9, 1.045, 0.062], [-1.06, 1.078, 0.04]], [[-0.5, 0.945, 0.1], [-0.7, 0.955, 0.105], [-0.9, 1.01, 0.09], [-1.04, 1.06, 0.06]]], 5, 4, 0.008), "paint", null, null, true);
    // échappement haut et gros silencieux
    s.put(limb([[-0.03, 0.64, 0.2, 0.024], [-0.05, 0.56, 0.33, 0.024], [-0.12, 0.62, 0.3, 0.026], [-0.155, 0.72, 0.12, 0.027], [-0.15, 0.76, -0.1, 0.03], [-0.16, 0.8, -0.3, 0.032]], 10, 4), "titan"); s.put(limb([[-0.16, 0.795, -0.28, 0.035, 0.045], [-0.17, 0.825, -0.36, 0.05, 0.062], [-0.175, 0.875, -0.62, 0.05, 0.062], [-0.175, 0.89, -0.7, 0.036, 0.046]], 14, 3), "alu"); s.put(limb([[-0.17, 0.83, -0.37, 0.0525, 0.0645], [-0.171, 0.838, -0.4, 0.0525, 0.0645]], 14, 1), "paint"); s.put(limb([[-0.175, 0.889, -0.69, 0.022], [-0.176, 0.895, -0.725, 0.022]], 10, 1), "matte");
    s.put(limb([[0, 0.74, -0.22, 0.036], [0, 0.46, -0.27, 0.036]], 10, 1), "gold"); for (let k = 0; k < 6; k++) s.put(new T.TorusGeometry(0.05, 0.008, 5, 14), "white", at(0, 0.5 + k * 0.036, -0.262 + k * 0.006, Math.PI / 2 + 0.17));
    s.put(limb([[-0.07, 0.45, -0.12, 0.006, 0.012], [-0.062, 0.44, -0.735, 0.006, 0.012]], 6, 1), "gold"); s.put(limb([[-0.07, 0.385, -0.12, 0.006, 0.012], [-0.062, 0.205, -0.735, 0.006, 0.012]], 6, 1), "gold"); s.put(limb([[-0.07, 0.47, -0.2, 0.012, 0.012], [-0.07, 0.462, -0.44, 0.01, 0.01]], 6, 1), "matte");
    s.put(box(0.1, 0.018, 0.06), "steel", at(0.215, 0.392, -0.12), null, true); s.put(limb([[0.1, 0.4, -0.14, 0.012], [0.18, 0.392, -0.13, 0.012]], 6, 1), "steel", null, null, true); s.put(limb([[-0.13, 0.41, 0.08, 0.008], [-0.15, 0.42, 0.02, 0.008], [-0.15, 0.41, -0.05, 0.007]], 6, 2), "alu"); return s;
  }
  function crossFork(D) {
    const s = new Shop(); const L = forkLen(D);
    s.put(limb([[0.103, -L * 0.52, 0, 0.031], [0.103, 0.06, 0, 0.031]], 12, 1), "blue", null, null, true); s.put(limb([[0.103, -L + 0.02, 0, 0.023], [0.103, -L * 0.5, 0, 0.023]], 12, 1), "gold", null, null, true); s.put(limb([[0.103, -L, 0.0, 0.028, 0.036], [0.103, -L + 0.1, 0, 0.03, 0.032]], 10, 2), "alu", null, null, true);
    s.put(panel([[[0.045, -L + 0.36, 0.135], [0.05, -L + 0.2, 0.14], [0.045, -L + 0.03, 0.135]], [[0.0, -L + 0.36, 0.142], [0.0, -L + 0.2, 0.148], [0.0, -L + 0.03, 0.142]]], 3, 1, 0.006), "paint", null, null, true);
    [-0.13, 0.04].forEach((y) => s.put(hull([[-0.045, y, 0.135, 0.02, 0.02, 4], [0.05, y, 0.135, 0.02, 0.02, 4]], 16, 1), "paintD"));
    // guidon large, mousse, poignées, protège-mains
    s.put(limb([[0, 0.135, 0.02, 0.0145], [0.09, 0.135, 0.02, 0.0145], [0.17, 0.2, 0.0, 0.0145], [0.3, 0.215, -0.045, 0.0145], [0.44, 0.22, -0.085, 0.0145]], 8, 4), "alu", null, null, true); s.put(hull([[-0.035, 0.175, 0.105, 0.03, 0.03, 4], [0.045, 0.175, 0.105, 0.03, 0.03, 4]], 14, 1), "paint"); s.put(limb([[0.32, 0.216, -0.05, 0.0195], [0.44, 0.22, -0.085, 0.0195]], 10, 1), "rubber", null, null, true); s.put(limb([[0.29, 0.21, -0.01, 0.006], [0.34, 0.2, 0.03, 0.006], [0.43, 0.2, -0.02, 0.005]], 6, 3), "steel", null, null, true);
    s.put(panel([[[0.02, 0.262, 0.25], [0.075, 0.268, 0.33], [0.05, 0.262, 0.42], [-0.035, 0.25, 0.468]], [[0.045, 0.205, 0.27], [0.098, 0.2, 0.335], [0.07, 0.2, 0.42], [-0.02, 0.21, 0.465]], [[0.03, 0.155, 0.3], [0.07, 0.145, 0.34], [0.05, 0.15, 0.4], [0.0, 0.17, 0.44]]], 4, 2, 0.007), "paint", null, null, true);
    // plaque avant et long garde-boue en bec
    s.put(panel([[[0.07, 0.17, 0.0], [0.085, 0.05, 0.0], [0.07, -0.12, 0.0]], [[0.06, 0.17, 0.075], [0.072, 0.05, 0.1], [0.058, -0.12, 0.07]], [[0.02, 0.14, 0.12], [0.03, 0.03, 0.14], [0.02, -0.1, 0.115]]], 4, 3, 0.008), "white", null, null, true);
    s.put(panel([[[-0.14, -0.2, 0.0], [0.04, -0.17, 0.0], [0.24, -0.155, 0.0], [0.42, -0.185, 0.0], [0.56, -0.235, 0.0]], [[-0.14, -0.205, 0.05], [0.04, -0.18, 0.06], [0.24, -0.165, 0.06], [0.42, -0.195, 0.05], [0.555, -0.24, 0.028]], [[-0.13, -0.235, 0.075], [0.04, -0.215, 0.1], [0.24, -0.2, 0.098], [0.4, -0.225, 0.08], [0.53, -0.26, 0.045]]], 5, 4, 0.008), "paint", at(0, 0, 0, D.rakeA * 0.62), null, true); return s;
  }
  const forkLen = (D) => Math.hypot(D.head[1] - D.front[1], D.head[2] - D.front[2]);

  // ---------- le pilote ----------
  // os. 0 bassin, 1 buste, 2 tête, 3 bras g, 4 avant-bras g, 5 main g, 6 bras d, 7 avant-bras d, 8 main d, 9 cuisse g, 10 tibia g, 11 pied g, 12 cuisse d, 13 tibia d, 14 pied d
  const NB = 15; const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  function riderShop(D, cross) {
    const s = new Shop(); const H = D.hip, S = D.sho, E = D.elb, K = D.knee, A = D.ank, G = D.grip, N = D.headP;
    const main = cross ? "cloth" : "leather", acc = cross ? "clothW" : "white", col = cross ? ["P", 0.78, 0] : ["P", 0.42, 0.02], colD = cross ? ["Q", 0.8, 0] : ["Q", 0.46, 0.02];
    // buste, du bassin aux épaules. La peau passe doucement du bassin au buste
    const hy = H[1], hz = H[2], sy = S[1], sz = S[2]; const ax = new T.Vector3(0, sy - hy, sz - hz), al = ax.length(); ax.normalize(); const tz = (x, y, z) => ((y - hy) * ax.y + (z - hz) * ax.z) / al; const torsoB = (x, y, z) => [0, 1, sm((tz(x, y, z) - 0.12) / 0.5)];
    const P = (t, off) => [0, lerp(hy, sy, t) + ax.z * off * -1 * -1, lerp(hz, sz, t) - ax.y * off]; // off positif vers le dos
    const ring = (t, off, w, h) => { const q = P(t, off); return [q[0], q[1], q[2], w, h]; };
    const up = [0, ax.z, -ax.y];
    s.put(limb([ring(-0.2, 0.0, 0.1, 0.085), ring(-0.08, 0.015, 0.165, 0.125), ring(0.1, 0.01, 0.168, 0.12), ring(0.32, 0.005, 0.145, 0.105), ring(0.55, 0.01, 0.165, 0.118), ring(0.78, 0.015, 0.195, 0.128), ring(0.95, 0.01, 0.185, 0.11), ring(1.05, 0.0, 0.12, 0.085)], 20, 4, up), cross ? col : main, null, torsoB);
    if (!cross) { // combinaison, bosse aérodynamique, épaules et flancs de couleur
      s.put(limb([ring(0.42, 0.1, 0.045, 0.02), ring(0.6, 0.125, 0.085, 0.05), ring(0.82, 0.14, 0.1, 0.072), ring(1.0, 0.13, 0.085, 0.07), ring(1.1, 0.1, 0.05, 0.045)], 14, 4, up), col, null, 1);
      s.put(limb([ring(-0.02, 0.112, 0.1, 0.02), ring(0.15, 0.108, 0.11, 0.022), ring(0.36, 0.094, 0.08, 0.02)], 12, 3, up), col, null, torsoB); s.put(limb([ring(0.5, -0.045, 0.172, 0.05), ring(0.72, -0.05, 0.198, 0.056), ring(0.9, -0.045, 0.19, 0.05)], 16, 3, up), acc, null, torsoB);
    } else { // pare-pierres devant et derrière, ceinture
      s.put(limb([ring(0.42, 0.088, 0.1, 0.03), ring(0.65, 0.108, 0.13, 0.036), ring(0.9, 0.112, 0.135, 0.036), ring(1.0, 0.098, 0.1, 0.03)], 14, 3, up), "black", null, 1); s.put(limb([ring(0.45, -0.088, 0.1, 0.03), ring(0.68, -0.1, 0.13, 0.034), ring(0.92, -0.096, 0.125, 0.034)], 14, 3, up), "black", null, 1); s.put(limb([ring(0.52, 0.128, 0.05, 0.02), ring(0.7, 0.14, 0.06, 0.02), ring(0.86, 0.14, 0.055, 0.02)], 10, 2, up), "white", null, 1); s.put(limb([ring(-0.27, 0.0, 0.07, 0.06), ring(-0.2, 0.0, 0.125, 0.105), ring(-0.08, 0.016, 0.178, 0.138), ring(0.1, 0.01, 0.178, 0.13), ring(0.17, 0.008, 0.17, 0.124)], 18, 3, up), main, null, torsoB); s.put(limb([ring(0.13, 0.008, 0.172, 0.126), ring(0.2, 0.007, 0.166, 0.12)], 18, 1, up), "black", null, torsoB);
    }
    // cou
    s.put(limb([[0, sy - 0.01, sz - 0.0, 0.062], [0, lerp(sy, N[1], 0.6), lerp(sz, N[2], 0.6), 0.056], [0, N[1] - 0.02, N[2] - 0.01, 0.06]], 12, 2), "black", null, (x, y, z) => [1, 2, sm(((y - sy) * (N[1] - sy) + (z - sz) * (N[2] - sz)) / ((N[1] - sy) * (N[1] - sy) + (N[2] - sz) * (N[2] - sz)))]);
    // membres. Chaque articulation mélange ses deux os sur quelques centimètres
    const blend = (a, b, J, dir, w) => (x, y, z, q) => { const t = ((q * x - J[0]) * dir.x + (y - J[1]) * dir.y + (z - J[2]) * dir.z) / w; return [q > 0 ? a : a + (a >= 9 ? 3 : 3), q > 0 ? b : b + 3, sm(t * 0.5 + 0.5)]; };
    const dirOf = (a, b, c) => { const u = V3(b).sub(V3(a)).normalize().add(V3(c).sub(V3(b)).normalize()); return u.normalize(); }; const mid = (a, b, t, dx, dy, dz) => [lerp(a[0], b[0], t) + (dx || 0), lerp(a[1], b[1], t) + (dy || 0), lerp(a[2], b[2], t) + (dz || 0)]; const R = (p, a, b) => [p[0], p[1], p[2], a, b == null ? a : b]; const only = (i) => (x, y, z, q) => [q > 0 ? i : i + 3, 0, 0];
    const wr = mid(E, G, 0.8), eB = blend(3, 4, E, dirOf(S, E, G), 0.055), kB = blend(9, 10, K, dirOf(H, K, A), 0.075);
    const shB = (x, y, z, q) => { const t = Math.hypot(q * x - S[0] * 0.62, y - S[1], z - S[2]); return [1, q > 0 ? 3 : 6, sm((t - 0.05) / 0.07)]; }; const hpB = (x, y, z, q) => { const d = V3(K).sub(V3(H)).normalize(); const t = (q * x - H[0]) * d.x + (y - H[1]) * d.y + (z - H[2]) * d.z; return [0, q > 0 ? 9 : 12, sm((t + 0.02) / 0.1)]; };
    s.put(limb([R(mid(S, E, -0.25, -0.03, 0.01), 0.075, 0.08), R(mid(S, E, 0.0, 0.0, 0.008), 0.082, 0.085), R(mid(S, E, 0.35), 0.066), R(mid(S, E, 0.74), 0.0595), R(mid(S, E, 0.76), 0.052)], 14, 3), cross ? col : col, null, shB, true); s.put(limb([R(mid(S, E, 0.62), 0.047), R(mid(S, E, 0.9), 0.05), R(E, 0.05), R(mid(E, G, 0.15), 0.05, 0.048), R(mid(E, G, 0.4), 0.047), R(wr, 0.036)], 14, 3), cross ? acc : main, null, eB, true);
    if (cross) s.put(limb([R(mid(E, G, -0.12, 0.03, 0.0, -0.02), 0.04), R(mid(E, G, 0.08, 0.035, 0, -0.012), 0.046), R(mid(E, G, 0.4, 0.02), 0.034)], 10, 3), "black", null, only(4), true); else { s.put(limb([R(mid(S, E, -0.12, 0.015, 0.035), 0.05, 0.03), R(mid(S, E, 0.12, 0.03, 0.03), 0.058, 0.036), R(mid(S, E, 0.36, 0.028, 0.02), 0.03, 0.02)], 10, 3), acc, null, only(3), true); s.put(limb([R(mid(E, G, 0.34), 0.0505), R(mid(E, G, 0.56), 0.0465)], 14, 1), col, null, only(4), true); }
    // gants
    { const g = G; s.put(limb([R(mid(E, G, 0.72), 0.043, 0.04), R(mid(E, G, 0.88), 0.045, 0.036)], 10, 1), cross ? col : "black", null, only(5), true); s.put(limb([[g[0] - 0.048, g[1] + 0.006, g[2] + 0.002, 0.038, 0.042], [g[0] - 0.01, g[1] + 0.008, g[2], 0.044, 0.048], [g[0] + 0.042, g[1] + 0.004, g[2] - 0.006, 0.034, 0.038]], 12, 3), cross ? "clothW" : "black", null, only(5), true); s.put(limb([[g[0] - 0.035, g[1] + 0.036, g[2] + 0.022, 0.015], [g[0] + 0.035, g[1] + 0.034, g[2] + 0.016, 0.014]], 8, 1), cross ? "black" : acc, null, only(5), true); }
    // jambes
    s.put(limb([R(mid(H, K, -0.22, 0.0, 0.0), 0.1, 0.1), R(mid(H, K, 0.0, 0.012), 0.108, 0.108), R(mid(H, K, 0.4, 0.012), 0.088, 0.092), R(mid(H, K, 0.66, 0.006), 0.078, 0.081), R(mid(H, K, 0.72, 0.005), 0.064, 0.068)], 16, 3), cross ? main : main, null, hpB, true); s.put(limb([R(mid(H, K, 0.6, 0.006), 0.068, 0.071), R(mid(H, K, 0.72, 0.005), 0.0725, 0.0755), R(mid(H, K, 0.9), 0.066), R(K, 0.064), R(mid(K, A, 0.14), 0.061), R(mid(K, A, 0.4), 0.058), R(mid(K, A, 0.72), 0.045)], 14, 3), cross ? col : main, null, kB, true);
    if (!cross) { s.put(limb([R(mid(H, K, 0.3, 0.012), 0.0985, 0.1015), R(mid(H, K, 0.45, 0.0115), 0.0895, 0.093), R(mid(H, K, 0.6, 0.009), 0.0815, 0.085)], 18, 2), col, null, only(9), true); s.put(limb([R(mid(H, K, 0.6, 0.009), 0.082, 0.0855), R(mid(H, K, 0.65, 0.0085), 0.0795, 0.083)], 18, 1), acc, null, only(9), true); s.put(limb([R(mid(K, A, 0.42), 0.0615), R(mid(K, A, 0.6), 0.0545)], 14, 1), col, null, only(10), true); s.put(limb([R(mid(H, K, 0.9, 0.044, -0.01, 0.0), 0.02, 0.034), R(mid(H, K, 1.0, 0.054, -0.016, 0.004), 0.024, 0.042), R(mid(K, A, 0.16, 0.044, -0.004), 0.018, 0.034)], 10, 2), acc, null, only(10), true); }
    else s.put(limb([R(mid(H, K, 0.8, 0.0, 0.045, 0.02), 0.04, 0.03), R(mid(H, K, 0.94, 0.0, 0.04, 0.035), 0.056, 0.042), R(mid(K, A, 0.06, 0.0, 0.012, 0.052), 0.058, 0.044), R(mid(K, A, 0.24, 0.0, 0.0, 0.05), 0.046, 0.034)], 12, 3), "black", null, kB, true);
    // bottes
    { const z = cross ? 0.02 : 0.0, a = A; const f = cross ? -0.02 : -0.035; s.put(limb([R(mid(K, A, cross ? 0.2 : 0.5), cross ? 0.066 : 0.056, cross ? 0.07 : 0.062), R(mid(K, A, 0.72), cross ? 0.062 : 0.052, cross ? 0.066 : 0.056), R(a, 0.05, 0.056)], 14, 3), cross ? "boot" : "black", null, only(10), true); if (cross) [0.34, 0.5, 0.66].forEach((t) => s.put(limb([R(mid(K, A, t), 0.069, 0.073), R(mid(K, A, t + 0.06), 0.068, 0.072)], 14, 1), "P" && col, null, only(10), true));
      const px = D.peg; s.put(limb([[px[0], a[1] - 0.012, a[2] - 0.055, 0.04, 0.045], [px[0], a[1] - 0.03, a[2] - 0.0, 0.048, 0.052], [px[0] + 0.004, px[1] + 0.052 + f * 0, px[2] + 0.02 + z, 0.05, 0.04], [px[0] + 0.006, px[1] + 0.044, px[2] + 0.1 + z, 0.046, 0.034], [px[0] + 0.006, px[1] + 0.038, px[2] + 0.145 + z, 0.03, 0.022]], 14, 3), cross ? "boot" : "black", null, only(11), true); s.put(limb([[px[0], px[1] + 0.02, a[2] - 0.05, 0.04, 0.012], [px[0] + 0.004, px[1] + 0.016, px[2] + 0.04, 0.048, 0.012], [px[0] + 0.006, px[1] + 0.02, px[2] + 0.14 + z, 0.034, 0.01]], 10, 2), "matte", null, only(11), true); if (!cross) s.put(limb([[px[0] + 0.034, px[1] + 0.05, px[2] + 0.1, 0.012, 0.02], [px[0] + 0.046, px[1] + 0.045, px[2] + 0.13, 0.01, 0.016]], 8, 1), acc, null, only(11), true); }
    // casque
    const h = N, hm = at(h[0], h[1], h[2], cross ? 0.05 : -0.12); const he = (secs, sides, m, sub) => s.put(hull(secs, sides, sub || 4), m, hm, 2);
    if (!cross) {
      he([[-0.155, 0.075, 0.04, 0.03, 0.03, 2], [-0.12, 0.075, 0.085, 0.07, 0.075, 2.1], [-0.05, 0.075, 0.12, 0.105, 0.125, 2.15], [0.04, 0.07, 0.126, 0.112, 0.15, 2.2], [0.11, 0.05, 0.11, 0.095, 0.145, 2.3], [0.15, 0.02, 0.08, 0.07, 0.115, 2.4], [0.168, -0.01, 0.045, 0.045, 0.07, 2.3]], 26, col);
      he([[0.055, 0.075, 0.122, 0.05, 0.05, 2.2], [0.11, 0.072, 0.114, 0.052, 0.052, 2.3], [0.155, 0.062, 0.09, 0.048, 0.05, 2.4], [0.178, 0.052, 0.05, 0.034, 0.036, 2.3]], 22, "visor"); he([[-0.15, 0.16, 0.05, 0.014, 0.02, 2.4], [-0.06, 0.182, 0.075, 0.016, 0.03, 2.4], [0.02, 0.184, 0.05, 0.008, 0.02, 2.2]], 14, "black", 3); he([[-0.23, 0.15, 0.03, 0.006, 0.008, 2.4], [-0.16, 0.148, 0.07, 0.012, 0.03, 2.6], [-0.1, 0.13, 0.08, 0.02, 0.04, 2.6]], 14, acc, 3); he([[0.1, -0.055, 0.088, 0.02, 0.03, 2.6], [0.155, -0.045, 0.06, 0.018, 0.026, 2.5], [0.176, -0.036, 0.03, 0.01, 0.014, 2.2]], 14, "black", 3);
      he([[-0.12, 0.03, 0.09, 0.014, 0.014, 2.1], [-0.05, 0.02, 0.1235, 0.017, 0.017, 2.15], [0.04, 0.0, 0.1275, 0.018, 0.018, 2.2], [0.1, -0.02, 0.112, 0.014, 0.014, 2.3]], 22, acc, 4);
    } else {
      he([[-0.15, 0.08, 0.04, 0.03, 0.03, 2], [-0.115, 0.08, 0.088, 0.072, 0.09, 2.1], [-0.04, 0.08, 0.12, 0.108, 0.14, 2.2], [0.04, 0.085, 0.122, 0.108, 0.15, 2.2], [0.09, 0.105, 0.105, 0.085, 0.05, 2.3], [0.115, 0.115, 0.08, 0.06, 0.03, 2.3]], 26, col);
      // mentonnière en pointe
      he([[-0.02, -0.03, 0.121, 0.045, 0.045, 2.4], [0.06, -0.045, 0.115, 0.04, 0.042, 2.5], [0.13, -0.052, 0.088, 0.036, 0.038, 2.7], [0.18, -0.05, 0.055, 0.03, 0.032, 2.8], [0.2, -0.048, 0.03, 0.018, 0.02, 2.6]], 20, acc); he([[0.17, -0.05, 0.034, 0.012, 0.012, 3], [0.206, -0.048, 0.024, 0.01, 0.01, 3]], 10, "matte", 1); he([[0.02, -0.075, 0.1225, 0.009, 0.009, 2.4], [0.09, -0.08, 0.108, 0.009, 0.009, 2.5], [0.15, -0.082, 0.076, 0.009, 0.009, 2.7]], 18, col, 2);
      // masque et élastique
      he([[0.02, 0.02, 0.108, 0.09, 0.09, 2.2], [0.08, 0.02, 0.098, 0.082, 0.08, 2.4], [0.11, 0.015, 0.08, 0.06, 0.06, 2.4], [0.122, 0.01, 0.05, 0.03, 0.03, 2.2]], 20, "matte"); he([[0.06, 0.05, 0.111, 0.046, 0.046, 2.8], [0.105, 0.05, 0.103, 0.045, 0.045, 3], [0.134, 0.05, 0.08, 0.038, 0.038, 3]], 22, "black"); he([[0.1, 0.05, 0.097, 0.035, 0.035, 3], [0.135, 0.05, 0.081, 0.032, 0.032, 3], [0.15, 0.05, 0.05, 0.024, 0.024, 2.8]], 20, "goggle"); he([[-0.115, 0.05, 0.092, 0.016, 0.016, 2.1], [-0.04, 0.05, 0.1235, 0.018, 0.018, 2.2], [0.075, 0.05, 0.1175, 0.018, 0.018, 2.2]], 22, "black");
      // visière longue et relevée
      s.put(panel([[[0.02, 0.196, 0.0], [0.12, 0.198, 0.0], [0.22, 0.178, 0.0], [0.29, 0.15, 0.0]], [[0.02, 0.187, 0.05], [0.12, 0.189, 0.064], [0.22, 0.171, 0.06], [0.285, 0.145, 0.045]], [[0.01, 0.14, 0.11], [0.1, 0.148, 0.112], [0.2, 0.146, 0.096], [0.262, 0.133, 0.074]]], 4, 3, 0.006), "black", hm, 2, true); s.put(panel([[[0.06, 0.206, 0.0], [0.17, 0.195, 0.0], [0.285, 0.157, 0.0]], [[0.06, 0.203, 0.024], [0.17, 0.192, 0.028], [0.283, 0.154, 0.022]]], 3, 1, 0.004), col, hm, 2, true);
      he([[-0.12, 0.125, 0.084, 0.012, 0.012, 2.1], [-0.04, 0.14, 0.1035, 0.013, 0.013, 2.2], [0.05, 0.142, 0.1, 0.012, 0.012, 2.2]], 20, acc, 4);
    }
    return s;
  }

  // ---------- matière commune ----------
  // une seule matière par couleur, avec sa rugosité et son métal pièce par pièce. La boue monte du bas, comme sur les voitures du rallye
  const MATS = {};
  function material(ghost, skinned) {
    const mu = { value: 0 }, mc = { value: new T.Color("#4a3220").convertSRGBToLinear() }; const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: T.DoubleSide, envMapIntensity: 1.1 }); m.userData.pbrKind = "moto"; m.userData.mud = mu; m.userData.mudC = mc;
    const nope = { value: new T.Color(0, 0, 0) }, plain = !(window.ZoomPBR && ZoomPBR.on); m.onBeforeCompile = (sh) => { sh.uniforms.uAmb = window.ZoomModels ? ZoomModels.amb : nope; sh.uniforms.uMud = mu; sh.uniforms.uMudC = mc; sh.vertexShader = "attribute vec3 aRM; varying vec3 vRM; varying vec3 vLP;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vRM = aRM; vLP = position;");
      sh.fragmentShader = "uniform vec3 uAmb; uniform float uMud; uniform vec3 uMudC; varying vec3 vRM; varying vec3 vLP; float zMd = 0.0; float mh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\nfloat mn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(mh(i), mh(i + vec3(1,0,0)), f.x), mix(mh(i + vec3(0,1,0)), mh(i + vec3(1,1,0)), f.x), f.y), mix(mix(mh(i + vec3(0,0,1)), mh(i + vec3(1,0,1)), f.x), mix(mh(i + vec3(0,1,1)), mh(i + vec3(1,1,1)), f.x), f.y), f.z); }\n" + sh.fragmentShader
        .replace("#include <color_fragment>", "#include <color_fragment>\n if (uMud > 0.01) { float q = mn3(vLP * 9.0) * 0.6 + mn3(vLP * 27.0) * 0.4; zMd = smoothstep(0.0, 0.25, uMud * 1.35 - vLP.y * 0.42 - q * 0.62) * 0.92; diffuseColor.rgb = mix(diffuseColor.rgb, uMudC * (0.7 + 0.6 * q), zMd); }")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(vRM.x, 0.9, zMd);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vRM.y * (1.0 - zMd)" + (plain ? " * 0.35;" : ";"))
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (vRM.z * (1.0 - zMd) + uAmb);"); };
    m.customProgramCacheKey = () => "zmoto" + (plain ? "l" : "") + (skinned ? "s" : "r"); if (ghost) { m.transparent = true; m.opacity = 0.42; m.depthWrite = false; } return m;
  }

  // ---------- autocollants. Numéro du pilote et marques inventées ----------
  let decalM = null;
  function decalMat(ghost) {
    if (decalM && !ghost) return decalM; const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"); g.clearRect(0, 0, 512, 512); const tx = (t, x, y, w, h, col, it, bg) => { g.save(); if (bg) { g.fillStyle = bg; g.fillRect(x, y, w, h); } g.fillStyle = col; g.font = (it ? "italic " : "") + "900 " + Math.round(h * 0.86) + "px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; const m = g.measureText(t).width; g.translate(x + w / 2, y + h / 2 + h * 0.04); g.scale(Math.min(1, w * 0.95 / m), 1); g.fillText(t, 0, 0); g.restore(); };
    tx("FRELON", 0, 0, 512, 110, "#ffffff", true); tx("SAUTERELLE", 0, 110, 512, 90, "#ffffff", true); tx("RR", 0, 200, 170, 100, "#ffffff", true); tx("450", 170, 200, 170, 100, "#101216", true); tx("PICUITE", 0, 300, 256, 60, "#101216", true); tx("VOLT COLA", 256, 300, 256, 60, "#ffffff", true); tx("GOMME ET FILS", 0, 360, 256, 50, "#ffffff"); tx("GAEBOUB", 256, 360, 256, 50, "#ffffff", true);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const m = new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 0.4, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide }); if (ghost) { m.opacity = 0.42; m.alphaTest = 0.1; m.depthWrite = false; return m; } decalM = m; return m;
  }
  // l'autocollant suit la carrosserie. corners, quatre coins [z, y, x] dans l'ordre haut arrière, haut avant, bas arrière, bas avant, vus du côté gauche. uv en pixels sur la planche
  function decals(list, shop) {
    // chaque autocollant est une petite grille plaquée sur la tôle, le long de x
    const X = shop.p, I = shop.ix; const hit = (z, y, d) => { let best = -1; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3; if (X[a] < 0 || X[b] < 0 || X[c] < 0) continue; const y0 = X[a + 1], z0 = X[a + 2], y1 = X[b + 1], z1 = X[b + 2], y2 = X[c + 1], z2 = X[c + 2]; if (Math.max(y0, y1, y2) < y || Math.min(y0, y1, y2) > y || Math.max(z0, z1, z2) < z || Math.min(z0, z1, z2) > z) continue; const den = (y1 - y0) * (z2 - z0) - (y2 - y0) * (z1 - z0); if (Math.abs(den) < 1e-12) continue; const u = ((y - y0) * (z2 - z0) - (y2 - y0) * (z - z0)) / den, v = ((y1 - y0) * (z - z0) - (y - y0) * (z1 - z0)) / den; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; best = Math.max(best, X[a] + (X[b] - X[a]) * u + (X[c] - X[a]) * v); } return best < 0 ? d : best; };
    const p = [], u = [], ix = [], NU = 12, NV = 3; list.forEach(([c, r]) => { const Q = []; for (let v = 0; v <= NV; v++) for (let k = 0; k <= NU; k++) { const a = k / NU, b = v / NV; const m = (q) => lerp(lerp(c[0][q], c[1][q], a), lerp(c[2][q], c[3][q], a), b); const z = m(0), y = m(1); Q.push([hit(z, y, m(2)) + 0.0025, y, z, a, b]); }
      [1, -1].forEach((s) => { const o = p.length / 3; Q.forEach((q) => { p.push(q[0] * s, q[1], q[2]); const a = s > 0 ? 1 - q[3] : q[3]; u.push((r[0] + r[2] * a) / 512, 1 - (r[1] + r[3] * q[4]) / 512); }); for (let v = 0; v < NV; v++) for (let k = 0; k < NU; k++) { const A = o + v * (NU + 1) + k, B = A + 1, C = A + NU + 1, D = C + 1; ix.push(A, B, C, B, D, C); } }); });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getX(i) * p[i * 3] < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); return g;
  }
  const DEC = {
    sport: [[[[0.2, 0.755, 0.258], [0.56, 0.815, 0.232], [0.2, 0.675, 0.262], [0.56, 0.735, 0.24]], [0, 0, 512, 110]], [[[0.02, 0.435, 0.246], [0.17, 0.47, 0.254], [0.02, 0.39, 0.238], [0.17, 0.425, 0.25]], [256, 300, 256, 60]], [[[-0.72, 0.945, 0.0905], [-0.56, 0.915, 0.119], [-0.72, 0.915, 0.088], [-0.56, 0.875, 0.118]], [0, 200, 170, 100]]],
    cross: [[[[0.12, 0.985, 0.138], [0.47, 0.975, 0.203], [0.12, 0.93, 0.142], [0.47, 0.915, 0.212]], [0, 110, 512, 90]], [[[-0.46, 0.85, 0.139], [-0.2, 0.845, 0.139], [-0.44, 0.76, 0.138], [-0.22, 0.71, 0.139]], [170, 200, 170, 100]]],
  };

  // ---------- une moto complète ----------
  const cache = {}; const KIND = { frelon: "sport", sauterelle: "cross" }; const SC = 1.16; // un peu plus grande que nature, pour tenir tête aux voitures
  function paints(hex) { const p = new T.Color(hex), h = {}; p.getHSL(h); const mk = (s, l) => new T.Color().setHSL(h.h, clamp(h.s * s, 0, 1), clamp(l, 0, 1)).convertSRGBToLinear(); return { p: mk(1.02, h.l * 0.96), q: mk(1, h.l * 0.5), l: mk(0.95, lerp(h.l, 1, 0.35)) }; }
  function parts(kind, hex) {
    const key = kind + hex; if (cache[key]) return cache[key]; const cross = kind === "cross", D = cross ? CROSS : SPORT, P = paints(hex); let sh = parts["_" + kind]; if (!sh) { const body = cross ? crossBody() : sportBody(); sh = parts["_" + kind] = { body, fork: cross ? crossFork(D) : sportFork(D), wr: D.wheel(true), wf: D.wheel(false), rider: riderShop(D, cross), dec: decals(DEC[kind], body) }; SM = true; try { sh.lo = { body: cross ? crossBody() : sportBody(), fork: cross ? crossFork(D) : sportFork(D), wr: D.wheel(true), wf: D.wheel(false), rider: riderShop(D, cross) }; } finally { SM = false; } }
    return (cache[key] = { D, body: sh.body.geo(P), fork: sh.fork.geo(P), wr: sh.wr.geo(P), wf: sh.wf.geo(P), rider: sh.rider.geo(P), dec: sh.dec, lo: { body: sh.lo.body.geo(P), fork: sh.lo.fork.geo(P), wr: sh.lo.wr.geo(P), wf: sh.lo.wf.geo(P), rider: sh.lo.rider.geo(P) } });
  }
  const M = { is: (id) => !!KIND[id], kind: (id) => KIND[id], SC, ready: true };
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _e = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m1 = new T.Matrix4(), _m2 = new T.Matrix4(), _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3();
  // repère d'un segment d'os, z le long de l'os, y du côté où plie l'articulation
  function segFrame(a, b, pole, out) { _z.subVectors(b, a); const l = _z.length() || 1e-4; _z.multiplyScalar(1 / l); _y.copy(pole).addScaledVector(_z, -pole.dot(_z)); if (_y.lengthSq() < 1e-8) _y.set(0, 1, 0).addScaledVector(_z, -_z.y); _y.normalize(); _x.crossVectors(_y, _z); out.makeBasis(_x, _y, _z); out.setPosition(a); return out; }
  function Moto(id, hex, ghost) {
    const kind = KIND[id], G = parts(kind, hex), D = G.D; this.D = D; this.kind = kind; this.root = new T.Group(); this.root.scale.setScalar(SC); const mat = material(ghost, false), ms = material(ghost, true); ms.userData = mat.userData; ms.onBeforeCompile = mat.onBeforeCompile; this.mat = mat;
    // chaque pièce existe en deux versions, la complète et la simple. De près la simple ne fait que l'ombre, de loin elle remplace l'autre
    this.hi = []; this.lo = []; const mesh = (k) => { const g2 = new T.Group(), o = new T.Mesh(G[k], mat); o.receiveShadow = false; g2.add(o); this.hi.push(o); if (!ghost) { const l = new T.Mesh(G.lo[k], shadowOnly); l.castShadow = true; g2.add(l); this.lo.push([l, mat]); } return g2; };
    // lean, tout penche autour de la trace des pneus au sol. chassis, la partie suspendue
    this.lean = new T.Group(); this.root.add(this.lean); this.pitchG = new T.Group(); this.lean.add(this.pitchG); this.chas = new T.Group(); this.pitchG.add(this.chas); this.chas.add(mesh("body")); const dc = new T.Mesh(G.dec, decalMat(ghost)); this.chas.add(dc); this.hi.push(dc);
    this.fork = new T.Group(); this.fork.position.set(...D.head); this.rake = D.rakeA; this.fork.rotation.order = "XYZ"; this.fork.rotation.x = -D.rakeA; this.chas.add(this.fork); this.steer = new T.Group(); this.fork.add(this.steer); this.steer.add(mesh("fork")); this.L = forkLen(D);
    { const dx = Math.atan2(D.front[2] - D.head[2], D.head[1] - D.front[1]); this.rake = dx; this.fork.rotation.x = -dx; }
    this.wf = new T.Group(); this.wf.add(mesh("wf")); this.wf.position.set(0, -this.L, 0); this.steer.add(this.wf); this.wr = new T.Group(); this.wr.add(mesh("wr")); this.wr.position.set(...D.rear); this.pitchG.add(this.wr);
    // le pilote
    this.rg = new T.Group(); this.chas.add(this.rg); const bones = []; for (let k = 0; k < NB; k++) { const b = new T.Bone(); b.matrixAutoUpdate = false; bones.push(b); this.rg.add(b); } this.bones = bones; const sk = new T.SkinnedMesh(G.rider, ms); sk.frustumCulled = false; this.rg.add(sk); const skel = new T.Skeleton(bones, bones.map(() => new T.Matrix4())); sk.bind(skel, new T.Matrix4()); this.skin = sk; this.hi.push(sk); if (!ghost) { const s2 = new T.SkinnedMesh(G.lo.rider, shadowOnly); s2.castShadow = true; s2.frustumCulled = false; this.rg.add(s2); s2.bind(skel, new T.Matrix4()); this.lo.push([s2, ms]); }
    // longueurs et repères de la pose d'origine
    this.rest = {}; [1, -1].forEach((s) => { const f = (q) => new T.Vector3(q[0] * s, q[1], q[2]); const R = { sho: f(D.sho), elb: f(D.elb), grip: f(D.grip), hip: f(D.hip), knee: f(D.knee), ank: f(D.ank) }; R.wr = R.elb.clone().lerp(R.grip, 0.8); R.pa = R.elb.clone().sub(R.sho.clone().lerp(R.wr, 0.5)); R.pl = R.knee.clone().sub(R.hip.clone().lerp(R.ank, 0.5)); const inv = (a, b, p) => new T.Matrix4().copy(segFrame(a, b, p, _m1)).invert(); R.iu = inv(R.sho, R.elb, R.pa); R.if = inv(R.elb, R.wr, R.pa); R.it = inv(R.hip, R.knee, R.pl); R.is = inv(R.knee, R.ank, R.pl); R.la = R.sho.distanceTo(R.elb); R.lf = R.elb.distanceTo(R.wr); R.lt = R.hip.distanceTo(R.knee); R.ls = R.knee.distanceTo(R.ank); this.rest[s] = R; });
    this.s = { lean: 0, steer: 0, pitch: 0, tuck: 0, hang: 0, sit: 0, stand: 0, comp: 0, dive: 0, foot: 0, look: 0, spin: 0, flick: Math.random() * 9 }; this.pose({}, 0);
  }
  Moto.prototype.setFar = function (on) { if (on === this.far || !this.lo.length) return; this.far = on; this.hi.forEach((o) => { o.visible = !on; }); this.lo.forEach(([o, m]) => { o.material = on ? m : shadowOnly; }); };
  // coude ou genou, à deux segments de longueur fixe entre a et c, plié du côté pole
  function joint(a, c, l1, l2, pole, out) { _d.subVectors(c, a); let L = _d.length(); const mx = (l1 + l2) * 0.995; if (L > mx) { L = mx; } _d.normalize(); const t = clamp((l1 * l1 + L * L - l2 * l2) / (2 * L * l1), -1, 1), h = l1 * Math.sqrt(Math.max(0, 1 - t * t)); _e.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); return out.copy(a).addScaledVector(_d, l1 * t).addScaledVector(_e, h); }
  const HM = new T.Matrix4(), CM = new T.Matrix4(), TM = new T.Matrix4(); const E = new T.Euler(); const EL = new T.Vector3(), GR = new T.Vector3(), SH = new T.Vector3(), HP = new T.Vector3(), PG = new T.Vector3(), WR = new T.Vector3(), PO = new T.Vector3();
  // p, état voulu. tuck 0 à 1 couché, hang -1 à 1 déhanché, stand 0 à 1 debout, back recul du corps, foot pied sorti -1 0 1, look tête, bob petit mouvement
  Moto.prototype.riderPose = function (p) {
    const D = this.D, cross = this.kind === "cross"; const H = D.hip, S = D.sho;
    // bassin
    const hx = (p.hang || 0) * (cross ? 0.07 : 0.15), hy = (p.stand || 0) * (cross ? 0.1 : 0.05) - (p.sit || 0) * (cross ? 0.075 : 0) - Math.abs(p.hang || 0) * (cross ? 0.0 : 0.045), hz = -(p.back || 0) * 0.1 - (p.tuck || 0) * (cross ? 0 : 0.03) + (p.fwd || 0) * 0.1;
    E.set((p.stand || 0) * (cross ? 0.12 : 0) - (p.tuck || 0) * 0.02, -(p.hang || 0) * (cross ? 0.05 : 0.16), -(p.hang || 0) * (cross ? 0.12 : 0.1)); _q.setFromEuler(E); HM.makeRotationFromQuaternion(_q); _a.set(0, H[1], H[2]); _b.copy(_a).applyMatrix4(HM); HM.setPosition(_a.x - _b.x + hx, _a.y - _b.y + hy, _a.z - _b.z + hz); this.bones[0].matrix.copy(HM);
    // buste, il pivote au bassin. Couché au turbo, redressé au freinage, il plonge du côté du virage
    E.set((p.tuck || 0) * (cross ? 0.35 : 0.2) + (p.stand || 0) * (cross ? 0.22 : 0.05) - (p.up || 0) * (cross ? 0.18 : 0.42) + (p.bob || 0), (p.hang || 0) * (cross ? -0.1 : -0.22), -(p.hang || 0) * (cross ? -0.1 : 0.34) - (p.roll || 0)); _q2.setFromEuler(E); CM.makeRotationFromQuaternion(_q2); _b.copy(_a).applyMatrix4(CM); CM.setPosition(_a.x - _b.x, _a.y - _b.y, _a.z - _b.z); CM.premultiply(HM); this.bones[1].matrix.copy(CM);
    // tête, elle regarde la sortie du virage et reste presque droite
    const N = D.headP; E.set(-(p.tuck || 0) * (cross ? 0.3 : 0.16) - (p.stand || 0) * (cross ? 0.3 : 0.05) + (p.up || 0) * (cross ? 0.16 : 0.34) - (p.nod || 0), (p.look || 0) * -0.55, (p.hang || 0) * (cross ? 0.12 : 0.34) + (p.level || 0)); _q.setFromEuler(E); TM.makeRotationFromQuaternion(_q); _a.set(0, N[1] - 0.05, N[2] - 0.03); _b.copy(_a).applyMatrix4(TM); TM.setPosition(_a.x - _b.x, _a.y - _b.y, _a.z - _b.z); TM.premultiply(CM); this.bones[2].matrix.copy(TM);
    // bras. La main suit le guidon
    this.steer.updateMatrix(); this.fork.updateMatrix(); _m2.multiplyMatrices(this.fork.matrix, this.steer.matrix); _m1.copy(this.fork.matrix).invert(); // déplacement du guidon par rapport à sa pose droite
    const HD = _hd.multiplyMatrices(_m2, _m1);
    [1, -1].forEach((s) => {
      const R = this.rest[s], o = s > 0 ? 3 : 6; SH.copy(R.sho).applyMatrix4(CM); if (p.free) { GR.copy(R.wr).applyMatrix4(CM); GR.x += s * 0.22 * p.free; GR.y += 0.28 * p.free; GR.z += 0.1 * p.free; } else GR.copy(R.wr).applyMatrix4(HD); PO.copy(R.pa); PO.y += (p.tuck || 0) * -0.05; PO.applyQuaternion(_q2); joint(SH, GR, R.la, R.lf, PO, EL); this.bones[o].matrix.multiplyMatrices(segFrame(SH, EL, PO, _m1), R.iu); this.bones[o + 1].matrix.multiplyMatrices(segFrame(EL, GR, PO, _m1), R.if); if (p.free) this.bones[o + 2].matrix.copy(this.bones[o + 1].matrix); else this.bones[o + 2].matrix.copy(HD);
      // jambes. Le pied reste sur le cale-pied, sauf quand il sort dans un virage serré en tout-terrain
      const q = s > 0 ? 9 : 12; HP.copy(R.hip).applyMatrix4(HM); PG.copy(R.ank); const ft = p.foot && Math.sign(p.foot) === s ? Math.abs(p.foot) : 0; PG.x += s * 0.2 * ft; PG.y += -0.12 * ft; PG.z += 0.52 * ft; if (p.free) { PG.x += s * 0.16 * p.free; PG.y += -0.1 * p.free; PG.z -= 0.1 * p.free; } PO.copy(R.pl); const kn = cross ? 0 : Math.max(0, (p.hang || 0) * s); PO.x += s * (0.34 * kn + 0.1 * ft); PO.y -= 0.06 * kn; PO.y += 0.2 * ft; joint(HP, PG, R.lt, R.ls, PO, EL); this.bones[q].matrix.multiplyMatrices(segFrame(HP, EL, PO, _m1), R.it); this.bones[q + 1].matrix.multiplyMatrices(segFrame(EL, PG, PO, _m1), R.is); if (ft > 0.02 || p.free) { _m1.copy(this.bones[q + 1].matrix); this.bones[q + 2].matrix.copy(_m1); } else this.bones[q + 2].matrix.identity().setPosition(PG.x - R.ank.x, PG.y - R.ank.y, PG.z - R.ank.z);
    });
    for (let k = 0; k < NB; k++) this.bones[k].matrixWorldNeedsUpdate = true;
  };
  const _hd = new T.Matrix4();
  // pose toute la moto. q, lean inclinaison en radians (positive à gauche), steer guidon, wheel angle de roue levée (positif roue avant en l'air), comp écrasement des suspensions, dive plongée de la fourche, spin rotation des roues
  Moto.prototype.pose = function (q, dt) {
    const D = this.D; this.lean.rotation.z = -(q.lean || 0) * 1; const w = q.wheel || 0; // la roue levée tourne autour du pneu qui reste au sol
    { const pz = w > 0 ? D.rear[2] : D.front[2]; const c = Math.cos(w), s = Math.sin(w); this.pitchG.rotation.x = -w; this.pitchG.position.set(0, -pz * s * 1 + 0, pz - pz * c); }
    const cp = q.comp || 0, dv = q.dive || 0; const lb = D.front[2] - D.rear[2]; this.chas.position.set(0, -cp, 0); this.chas.rotation.x = dv; this.chas.position.y += 0; this.chas.position.z = 0;
    // les roues restent au sol pendant que la partie suspendue bouge
    const fy = cp + dv * D.front[2], ry = cp + dv * D.rear[2]; void lb; this.wr.position.y = D.rear[1] + (q.rh || 0); this.wf.position.y = -this.L + (fy + (q.fh || 0)) / Math.cos(this.rake); void ry;
    this.steer.rotation.y = q.steer || 0; this.wf.rotation.set(q.spin || 0, 0, 0); this.wr.rotation.set(q.spin2 == null ? q.spin || 0 : q.spin2, 0, 0); this.riderPose(q);
  };
  M.make = (id, hex, ghost) => new Moto(id, hex, ghost); M.Moto = Moto; M.SPEC = { sport: SPORT, cross: CROSS };
  window.ZoomMotos = M;
})();
