// ============================================================
// PAGAILLE PARTY — Vue à plat (canvas 2D)
// Sert aux jeux conçus à plat et de solution de repli quand la 3D n'est pas disponible.
// Elle lit les mêmes images du serveur que le moteur 3D. x vers la droite, y vers le bas, z devient un décalage vers le haut.
// ============================================================
(function () {
  const COLORS = ["#ef4b4b", "#3b82f6", "#34c36c", "#f5c518", "#9b5de5", "#ff8a1f", "#ff6fb5", "#1fc8c0"];
  const hexOf = (k) => COLORS[(k || 0) % COLORS.length];
  const vis = {}; // position affichée de chaque pion, rattrape la position du serveur en douceur
  const LIFT = 0.55;
  function follow(id, x, y, ang, dt) {
    let v = vis[id]; if (!v) v = vis[id] = { x, y, ang: ang || 0 };
    const d = Math.hypot(x - v.x, y - v.y); const k = d > 180 ? 1 : Math.min(1, dt * 16);
    v.x += (x - v.x) * k; v.y += (y - v.y) * k;
    if (ang != null) { let da = ang - v.ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; v.ang += da * (d > 180 ? 1 : Math.min(1, dt * 16)); }
    return v;
  }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function label(ctx, text, x, y, size, color) { ctx.font = "700 " + size + "px Fredoka, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(0,0,0,.65)"; ctx.strokeText(text, x, y); ctx.fillStyle = color || "#fff"; ctx.fillText(text, x, y); }
  function shade(hex, f) { const n = parseInt(String(hex).replace("#", "").slice(0, 6), 16); if (isNaN(n)) return hex; const r = Math.max(0, Math.min(255, ((n >> 16) & 255) * f)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) * f)), b = Math.max(0, Math.min(255, (n & 255) * f)); return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")"; }
  const col = (it) => it.c || (it.k != null ? hexOf(it.k) : "#8899aa");


  // ---------- animations et effets pour les jeux à plat ----------
  const FONT = "Fredoka, system-ui, sans-serif";
  const born = {}, seenNow = {}, barV = {}; const parts = []; let shakeA = 0;
  const easeBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  // apparition en rebond. un élément avec id et pop apparaît petit puis grossit, dl retarde le départ
  function popK(it, t) {
    if (it.id == null || !it.pop) return 1; seenNow[it.id] = 1; if (born[it.id] == null) born[it.id] = t + (it.dl || 0);
    const u = (t - born[it.id]) / (it.pop === true ? 0.38 : it.pop); return u <= 0 ? 0 : u >= 1 ? 1 : easeBack(u);
  }
  function lerpHex(a, b, k) {
    const pa = parseInt(String(a).replace("#", "").slice(0, 6), 16), pb = parseInt(String(b).replace("#", "").slice(0, 6), 16); if (isNaN(pa) || isNaN(pb)) return a; k = Math.max(0, Math.min(1, k));
    const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k), g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k), bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k); return "rgb(" + r + "," + g + "," + bl + ")";
  }
  function grad(ctx, x0, y0, x1, y1, c0, c1) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  // pose commune, position, échelle d'apparition, pulsation, tremblement, rotation, transparence
  function pose(ctx, it, t, k) {
    const pu = it.pulse ? 1 + it.pulse * Math.sin(t * (it.pf || 7)) : 1; const sx = it.shk ? Math.sin(t * 60) * it.shk : 0, sy = it.shk ? Math.cos(t * 53) * it.shk * 0.6 : 0; const bob = it.bob ? Math.sin(t * (it.bf || 3) + (it.x || 0) * 0.02) * it.bob : 0;
    ctx.translate(it.x + sx, it.y + sy + bob); if (it.rot) ctx.rotate(it.rot); const sc = k * pu * (it.sc || 1); ctx.scale(sc, sc); ctx.globalAlpha *= Math.min(1, k * 2.2) * (it.a == null ? 1 : it.a);
  }
  function drawText(ctx, it, t, lift) {
    const k = popK(it, t); if (k <= 0) return; ctx.save(); ctx.globalAlpha = 1; pose(ctx, Object.assign({}, it, { y: it.y - lift }), t, k);
    let size = it.s || 20; ctx.font = "700 " + size + "px " + FONT; if (it.mw) { const wv = ctx.measureText(String(it.v)).width; if (wv > it.mw) { size = Math.max(8, size * it.mw / wv); ctx.font = "700 " + size + "px " + FONT; } }
    ctx.textAlign = it.al === "l" ? "left" : it.al === "r" ? "right" : "center"; ctx.textBaseline = it.al === "m" ? "middle" : "alphabetic";
    if (it.sh) { ctx.shadowColor = it.shc || "rgba(0,0,0,.45)"; ctx.shadowBlur = it.sh * 3; ctx.shadowOffsetY = it.sh; }
    if (it.ol) { ctx.lineWidth = Math.max(3, size * 0.12); ctx.lineJoin = "round"; ctx.strokeStyle = it.ol; ctx.strokeText(String(it.v), 0, 0); ctx.shadowColor = "transparent"; }
    ctx.fillStyle = it.c || "#fff"; ctx.fillText(String(it.v), 0, 0); ctx.restore();
  }
  function drawPanel(ctx, it, t, lift) {
    const k = popK(it, t); if (k <= 0) return; const w = it.w || 100, h = it.h || 60; ctx.save(); ctx.globalAlpha = 1; pose(ctx, Object.assign({}, it, { y: it.y - lift }), t, k);
    ctx.shadowColor = it.gl || "rgba(0,0,0,.35)"; ctx.shadowBlur = it.gl ? 22 : it.sh === 0 ? 0 : 12; ctx.shadowOffsetY = it.gl || it.sh === 0 ? 0 : 5;
    const pc0 = it.c || (it.k != null ? hexOf(it.k) : "#34506e"); const pc1 = it.c2 || (it.k != null && !it.c ? shade(pc0, 0.72) : null); ctx.fillStyle = pc1 ? grad(ctx, 0, -h / 2, 0, h / 2, pc0, pc1) : pc0; rr(ctx, -w / 2, -h / 2, w, h, it.r == null ? 14 : it.r); ctx.fill(); ctx.shadowColor = "transparent";
    if (it.hl !== 0) { ctx.fillStyle = "rgba(255,255,255,.10)"; rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, Math.min(h * 0.42, 26), Math.max(2, (it.r == null ? 14 : it.r) - 3)); ctx.fill(); }
    if (it.bd) { ctx.strokeStyle = it.bd; ctx.lineWidth = it.bw || 3; rr(ctx, -w / 2, -h / 2, w, h, it.r == null ? 14 : it.r); ctx.stroke(); }
    ctx.restore();
  }
  function drawBar(ctx, it, t, dt) {
    const w = it.w || 200, h = it.h || 14; let v = Math.max(0, Math.min(1, it.v || 0)); if (it.id != null) { seenNow[it.id] = 1; const cur = barV[it.id] == null ? v : barV[it.id]; barV[it.id] = cur + (v - cur) * Math.min(1, dt * (it.sm || 9)); v = barV[it.id]; }
    ctx.save(); ctx.globalAlpha = it.a == null ? 1 : it.a; ctx.translate(it.x, it.y); ctx.fillStyle = it.bg || "rgba(255,255,255,.14)"; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
    if (v > 0.002) { const fw = Math.max(h, w * v); ctx.fillStyle = grad(ctx, -w / 2, 0, w / 2, 0, it.c || "#7ed957", it.c2 || it.c || "#7ed957"); if (it.gl) { ctx.shadowColor = it.gl; ctx.shadowBlur = 12; } rr(ctx, -w / 2, -h / 2, fw, h, h / 2); ctx.fill(); ctx.shadowColor = "transparent"; ctx.fillStyle = "rgba(255,255,255,.28)"; rr(ctx, -w / 2 + 3, -h / 2 + 2, Math.max(2, fw - 6), h * 0.35, h * 0.2); ctx.fill(); }
    ctx.restore();
  }
  function drawGlow(ctx, it, t) {
    const r = (it.r || 60) * (it.pulse ? 1 + it.pulse * Math.sin(t * (it.pf || 4)) : 1); const g = ctx.createRadialGradient(it.x, it.y, 0, it.x, it.y, r); const c = it.c || "#ffd23b"; g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save(); ctx.globalAlpha = it.a == null ? 0.5 : it.a; ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it.x, it.y, r, 0, 7); ctx.fill(); ctx.restore();
  }
  function drawArc(ctx, it) {
    const v = Math.max(0, Math.min(1, it.v || 0)); ctx.save(); ctx.globalAlpha = it.a == null ? 1 : it.a; ctx.lineCap = "round"; ctx.lineWidth = it.w || 10;
    if (it.bg !== "") { ctx.strokeStyle = it.bg || "rgba(255,255,255,.14)"; ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, 7); ctx.stroke(); }
    if (v > 0.002) { ctx.strokeStyle = it.c || "#7ed957"; if (it.gl) { ctx.shadowColor = it.gl; ctx.shadowBlur = 14; } ctx.beginPath(); ctx.arc(it.x, it.y, it.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v); ctx.stroke(); } ctx.restore();
  }
  // carte à jouer, flip de 0 (dos) à 1 (face)
  function drawCard(ctx, it, t, lift) {
    const k = popK(it, t); if (k <= 0) return; const w = it.w || 54, h = it.h || 76; const fl = it.flip == null ? 1 : it.flip; const sx = Math.abs(Math.cos(fl * Math.PI)); const face = fl > 0.5;
    ctx.save(); ctx.globalAlpha = 1; pose(ctx, Object.assign({}, it, { y: it.y - lift - Math.sin(Math.min(1, fl) * Math.PI) * (it.lift || 0) }), t, k); ctx.scale(Math.max(0.04, sx), 1);
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.fillStyle = face ? (it.c || "#fffaf0") : (it.cb || "#5b3fa0"); rr(ctx, -w / 2, -h / 2, w, h, 9); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = it.bd || (face ? "rgba(0,0,0,.25)" : "rgba(255,255,255,.5)"); ctx.lineWidth = it.bd ? 4 : 2.5; rr(ctx, -w / 2, -h / 2, w, h, 9); ctx.stroke();
    if (face) { ctx.fillStyle = it.tc || "#2a1f42"; ctx.font = "700 " + Math.round(h * 0.52) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(it.v), 0, 2); }
    else { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 6); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = "700 " + Math.round(h * 0.4) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 0, 2); }
    ctx.restore();
  }
  // cadran de chronomètre. v position de l'aiguille de 0 à 1 sur 12 s, vis aiguille visible, tg repère de la cible, pins les arrêts des joueurs
  function drawDial(ctx, it, t) {
    const r = it.r || 118; ctx.save(); ctx.translate(it.x, it.y);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 9; ctx.fillStyle = grad(ctx, 0, -r - 16, 0, r + 16, "#efe3ff", "#7d62b8"); ctx.beginPath(); ctx.arc(0, 0, r + 16, 0, 7); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = it.vis || it.show ? "#1c1236" : "#120a24"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.2832 - Math.PI / 2; const big = i % 5 === 0; ctx.strokeStyle = big ? "#e8def8" : "rgba(232,222,248,.3)"; ctx.lineWidth = big ? 3 : 1.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - (big ? 15 : 8)), Math.sin(a) * (r - (big ? 15 : 8))); ctx.lineTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3)); ctx.stroke(); }
    ctx.fillStyle = "rgba(232,222,248,.55)"; ctx.font = "700 14px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; [0, 3, 6, 9].forEach((sec) => { const a = (sec / 12) * 6.2832 - Math.PI / 2; ctx.fillText(String(sec), Math.cos(a) * (r - 30), Math.sin(a) * (r - 30)); });
    if (it.vis && it.v > 0) { ctx.strokeStyle = it.c || "#ffd23b"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.shadowColor = it.c || "#ffd23b"; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(0, 0, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.min(1, it.v) * 6.2832); ctx.stroke(); ctx.shadowColor = "transparent"; }
    if (it.tg != null) { const a = it.tg * 6.2832 - Math.PI / 2; ctx.save(); ctx.rotate(a); ctx.fillStyle = "#ffd23b"; ctx.shadowColor = "#ffd23b"; ctx.shadowBlur = 10 + 6 * Math.sin(t * 5); ctx.beginPath(); ctx.moveTo(r + 4, 0); ctx.lineTo(r + 20, -9); ctx.lineTo(r + 20, 9); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (it.vis) { const a = it.v * 6.2832 - Math.PI / 2; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r - 22), Math.sin(a) * (r - 22)); ctx.stroke(); ctx.shadowColor = "transparent"; }
    else if (!it.show) { ctx.fillStyle = "rgba(10,6,24,.55)"; ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, 7); ctx.fill(); }
    (it.pins || []).forEach((pn) => { const a = pn.v * 6.2832 - Math.PI / 2; const px = Math.cos(a) * (r + 2), py = Math.sin(a) * (r + 2); ctx.fillStyle = hexOf(pn.k); ctx.strokeStyle = "#fff"; ctx.lineWidth = pn.best ? 4 : 2.5; ctx.shadowColor = pn.best ? "#ffd23b" : "transparent"; ctx.shadowBlur = pn.best ? 16 : 0; ctx.beginPath(); ctx.arc(px, py, pn.best ? 11 : 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.shadowColor = "transparent"; });
    ctx.fillStyle = "#e8def8"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); ctx.restore();
  }
  // un tas de pièces qui grandit
  function drawStack(ctx, it, t) {
    const n = Math.min(60, Math.max(0, it.n | 0)); ctx.save(); ctx.translate(it.x, it.y); const wob = it.shk ? Math.sin(t * 55) * it.shk : 0;
    for (let i = 0; i < n; i++) { const row = Math.floor(Math.sqrt(i * 1.6)); const lvl = Math.floor(i / 5); const ox = ((i * 37) % 11 - 5) * 3.2 + (lvl % 2 ? 6 : -6) + wob; const oy = -lvl * 7 + ((i * 17) % 3); const rad = 26;
      ctx.fillStyle = "#b8860b"; ctx.beginPath(); ctx.ellipse(ox, oy + 5, rad, rad * 0.42, 0, 0, 7); ctx.fill(); ctx.fillStyle = i % 2 ? "#ffd23b" : "#ffc21a"; ctx.beginPath(); ctx.ellipse(ox, oy, rad, rad * 0.42, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ox, oy, rad * 0.62, rad * 0.24, 0, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function hat2d(ctx, k, cx, cy, r, t) {
    ctx.save(); ctx.translate(cx, cy - r * 0.92); const u = r / 18;
    switch (k % 8) {
      case 0: ctx.fillStyle = "#c62828"; rr(ctx, -9 * u, -7 * u, 18 * u, 8 * u, 4 * u); ctx.fill(); ctx.fillRect(2 * u, -1 * u, 13 * u, 3 * u); break;
      case 1: ctx.fillStyle = "#ffd54a"; ctx.beginPath(); ctx.moveTo(-10 * u, 2 * u); ctx.lineTo(-10 * u, -10 * u); ctx.lineTo(-5 * u, -3 * u); ctx.lineTo(0, -12 * u); ctx.lineTo(5 * u, -3 * u); ctx.lineTo(10 * u, -10 * u); ctx.lineTo(10 * u, 2 * u); ctx.closePath(); ctx.fill(); break;
      case 2: ctx.strokeStyle = "#222"; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(0, 2 * u); ctx.lineTo(0, -4 * u); ctx.stroke(); ctx.save(); ctx.translate(0, -5 * u); ctx.rotate(t * 18); ctx.fillStyle = "#ff5252"; ctx.fillRect(-12 * u, -1.5 * u, 24 * u, 3 * u); ctx.restore(); break;
      case 3: ctx.strokeStyle = "#555"; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(0, 2 * u); ctx.lineTo(0, -12 * u); ctx.stroke(); ctx.fillStyle = "#ff5252"; ctx.beginPath(); ctx.arc(0, -13 * u, 3.4 * u, 0, 7); ctx.fill(); break;
      case 4: ctx.fillStyle = "#f5f0e0"; [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.moveTo(sd * 6 * u, 2 * u); ctx.lineTo(sd * 12 * u, -11 * u); ctx.lineTo(sd * 1 * u, -2 * u); ctx.closePath(); ctx.fill(); }); break;
      case 5: ctx.fillStyle = "#f4f4f4"; rr(ctx, -12 * u, -1 * u, 24 * u, 4 * u, 2 * u); ctx.fill(); break;
      case 6: ctx.fillStyle = "#ff4d8d"; [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.ellipse(sd * 6 * u, -3 * u, 6 * u, 4.5 * u, sd * 0.5, 0, 7); ctx.fill(); }); ctx.fillStyle = "#ff2a6d"; ctx.beginPath(); ctx.arc(0, -3 * u, 3 * u, 0, 7); ctx.fill(); break;
      default: ctx.fillStyle = "#2ad1c9"; [-6, 0, 6].forEach((x, i) => { ctx.beginPath(); ctx.moveTo((x - 3) * u, 2 * u); ctx.lineTo(x * u, (-8 - (i === 1 ? 4 : 0)) * u); ctx.lineTo((x + 3) * u, 2 * u); ctx.closePath(); ctx.fill(); });
    }
    ctx.restore();
  }
  // fond animé léger, des bulles ou des étoiles qui flottent. fr.back = { k, c, n }
  function backdrop(ctx, b, w, h, t) {
    if (!b) return; const n = b.n || 16; ctx.save(); ctx.fillStyle = b.c || "#ffffff";
    for (let i = 0; i < n; i++) {
      const sd = i * 12.9898; const fx = (Math.sin(sd) * 43758.5453) % 1, fy = (Math.sin(sd * 1.7) * 24634.6345) % 1; const ax = Math.abs(fx), ay = Math.abs(fy);
      if (b.k === "stars") { const x = ax * w, y = ay * h; ctx.globalAlpha = (b.a || 0.5) * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + ax * 1.6) + i))); ctx.beginPath(); ctx.arc(x, y, 1 + ax * 2.2, 0, 7); ctx.fill(); }
      else { const sp = 8 + ay * 22; const y = h + 40 - ((t * sp + ay * h * 1.3) % (h + 80)); const x = ax * w + Math.sin(t * 0.6 + i) * 14; const r = 6 + ax * 20; ctx.globalAlpha = (b.a || 0.12) * (0.5 + 0.5 * ay); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  // particules, pièces, confettis, étincelles, fumée, explosion
  const CONF = ["#ff4d6d", "#ffd23b", "#4cd964", "#4dabf7", "#b388ff", "#ff9f43"];
  function fx(f) {
    if (!f || f.x == null) return; const x = f.x, y = f.y - (f.z || 0) * LIFT; const k = f.k;
    if (k === "shake") { shakeA = Math.max(shakeA, (f.a || 1) * 0.55); return; }
    const add = (n, mk) => { for (let i = 0; i < n; i++) parts.push(Object.assign({ x, y, vx: 0, vy: 0, g: 0, life: 1, age: 0, rot: 0, vr: 0, c: "#fff", sz: 4, shape: "c", drag: 0 }, mk(i))); };
    if (k === "coin") add(16, (i) => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2; const sp = 160 + Math.random() * 240; return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 720, life: 1.15 + Math.random() * 0.4, sz: 8 + Math.random() * 4, c: f.c || (i % 2 ? "#ffd23b" : "#ffc21a"), shape: "coin", vr: 8 + Math.random() * 8 }; });
    else if (k === "confetti") add(46, (i) => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6; const sp = 160 + Math.random() * 330; return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 420, drag: 1.1, life: 1.7 + Math.random() * 0.9, sz: 5 + Math.random() * 4, c: CONF[i % CONF.length], shape: "r", rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }; });
    else if (k === "boom") { add(38, (i) => { const a = Math.random() * 6.283; const sp = 80 + Math.random() * 420; return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 300, drag: 1.4, life: 0.7 + Math.random() * 0.6, sz: 6 + Math.random() * 12, c: ["#fff3b0", "#ffb02a", "#ff6a1a", "#ff3b3b", "#6b6070"][i % 5] }; }); parts.push({ x, y, vx: 0, vy: 0, g: 0, life: 0.55, age: 0, shape: "wave", sz: 30, c: "#fff3b0", drag: 0 }); shakeA = Math.max(shakeA, 1.2); }
    else if (k === "puff") add(8, () => { const a = Math.random() * 6.283; return { vx: Math.cos(a) * 40, vy: Math.sin(a) * 30 - 40, life: 0.8, sz: 10 + Math.random() * 8, c: f.c || "#e8e8f0", shape: "puff", drag: 1.5 }; });
    else if (k === "spark") add(18, () => { const a = Math.random() * 6.283; const sp = 120 + Math.random() * 200; return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 200, drag: 1.6, life: 0.6 + Math.random() * 0.4, sz: 3, c: f.c || "#ffe27a", shape: "c" }; });
    else if (k === "star") add(14, (i) => { const a = (i / 14) * 6.283 + Math.random() * 0.3; const sp = 140 + Math.random() * 120; return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 120, drag: 1.2, life: 0.9, sz: 9 + Math.random() * 5, c: f.c || "#ffd23b", shape: "star", rot: Math.random() * 6, vr: 4 }; });
  }
  function stepParts(ctx, dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; } const u = p.age / p.life;
      p.vy += p.g * dt; if (p.drag) { const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy = p.g ? p.vy * (1 - p.drag * dt * 0.3) : p.vy * d; } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - u * u); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      if (p.shape === "r") ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2);
      else if (p.shape === "coin") { ctx.scale(Math.abs(Math.cos(p.rot)) + 0.12, 1); ctx.beginPath(); ctx.arc(0, 0, p.sz, 0, 7); ctx.fill(); ctx.strokeStyle = "#a87b00"; ctx.lineWidth = 2; ctx.stroke(); }
      else if (p.shape === "puff") { ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(0, 0, p.sz * (1 + u * 1.6), 0, 7); ctx.fill(); }
      else if (p.shape === "wave") { ctx.globalAlpha = (1 - u) * 0.8; ctx.strokeStyle = p.c; ctx.lineWidth = 8 * (1 - u) + 1; ctx.beginPath(); ctx.arc(0, 0, p.sz + u * 260, 0, 7); ctx.stroke(); }
      else if (p.shape === "star") { ctx.beginPath(); for (let q = 0; q < 10; q++) { const rad = q % 2 ? p.sz * 0.45 : p.sz; const a = (q / 10) * 6.283 - Math.PI / 2; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(0, 0, p.sz * (1 - u * 0.5), 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }

  function pawn(ctx, it, dt, t, me) {
    const v = follow(it.id, it.x, it.y, null, dt); const z = (it.z || 0) * LIFT; const r = (it.r || 16) * (it.sc || 1); const gz = ((it.gz == null ? it.z || 0 : it.gz)) * LIFT;
    ctx.save(); ctx.globalAlpha = it.dead ? 0.3 : it.ghost ? 0.45 : 1;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(v.x, v.y - gz + 4, r * 0.95, r * 0.5, 0, 0, 7); ctx.fill();
    const mvd = Math.hypot(it.x - v.x, it.y - v.y); const hop = mvd > 4 ? Math.abs(Math.sin(t * 15)) * Math.min(16, mvd * 0.45) : 0; const cheer = it.st === "win" ? Math.abs(Math.sin(t * 8 + v.x * 0.02)) * 10 : 0;
    const cy = v.y - z - (it.air ? 4 : 0) - hop - cheer;
    ctx.fillStyle = col(it); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(v.x, cy, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(v.x - r * 0.3, cy - r * 0.15, r * 0.19, 0, 7); ctx.arc(v.x + r * 0.3, cy - r * 0.15, r * 0.19, 0, 7); ctx.fill();
    ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(v.x - r * 0.3, cy - r * 0.12, r * 0.09, 0, 7); ctx.arc(v.x + r * 0.3, cy - r * 0.12, r * 0.09, 0, 7); ctx.fill();
    if (it.mood) { ctx.strokeStyle = "#222"; ctx.lineWidth = Math.max(2, r * 0.1); ctx.lineCap = "round"; ctx.beginPath(); if (it.mood === "happy") ctx.arc(v.x, cy + r * 0.12, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); else if (it.mood === "sad") ctx.arc(v.x, cy + r * 0.62, r * 0.28, 1.15 * Math.PI, 1.85 * Math.PI); else ctx.arc(v.x, cy + r * 0.38, r * 0.12, 0, 7); ctx.stroke(); }
    if (it.hat !== 0) hat2d(ctx, it.k || 0, v.x, cy, r, t);
    if (it.n) label(ctx, it.n, v.x, cy - r - 8 - (it.hat !== 0 ? r * 0.3 : 0), 13);
    if (me && me === it.id) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(v.x, cy - r - 30); ctx.lineTo(v.x - 8, cy - r - 42); ctx.lineTo(v.x + 8, cy - r - 42); ctx.closePath(); ctx.fill(); }
    if (it.badge) { ctx.font = "20px serif"; ctx.textAlign = "center"; ctx.fillText(it.badge, v.x, cy - r - 26); }
    ctx.restore();
  }
  function car(ctx, it, dt, t) {
    const v = follow(it.id, it.x, it.y, it.ang, dt); const z = (it.z || 0) * LIFT;
    ctx.save(); ctx.translate(v.x, v.y - z);
    if (it.danger) { ctx.fillStyle = "rgba(255,60,30," + (0.25 + 0.2 * Math.sin(t * 18)) + ")"; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fill(); }
    if (it.imm) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    ctx.rotate(v.ang);
    ctx.fillStyle = col(it); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; rr(ctx, -19, -11, 38, 22, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(20,30,50,.75)"; rr(ctx, 1, -8, 11, 16, 3); ctx.fill();
    ctx.fillStyle = "#ffe9a0"; ctx.fillRect(16, -9, 3, 5); ctx.fillRect(16, 4, 3, 5);
    ctx.restore();
    label(ctx, it.n || "", v.x, v.y - z - 28, 13);
    if (it.bomb) { ctx.font = "30px serif"; ctx.textAlign = "center"; ctx.fillText("💣", v.x, v.y - z - 52); label(ctx, String(it.bomb), v.x, v.y - z - 74, 24, it.danger ? "#ff6b4a" : "#ffe27a"); }
  }
  function draw(ctx, fr, dt, t, me) {
    Object.keys(seenNow).forEach((k) => { delete seenNow[k]; });
    const items = (fr.items || []).slice(); const all = (fr.sceneItems || []).concat(items); if (fr.privItems) fr.privItems.forEach((p) => all.push(p));
    if (fr.ground) { ctx.fillStyle = fr.ground; ctx.fillRect(0, 0, fr.w, fr.h); }
    backdrop(ctx, fr.back, fr.w, fr.h, t);
    ctx.save(); if (shakeA > 0.02) { ctx.translate((Math.random() - 0.5) * shakeA * 14, (Math.random() - 0.5) * shakeA * 14); shakeA *= Math.max(0, 1 - dt * 5); }
    const SK = (it) => (it.z || 0) + (it.t === "panel" || it.t === "bar" || it.t === "card" ? 0 : it.h || 0);
    all.sort((a, b) => SK(a) - SK(b));
    all.forEach((it) => {
      const lift = (it.z || 0) * LIFT, hh = (it.h || 0) * LIFT;
      switch (it.t) {
        case "box": {
          const w = it.w || 10, d = it.d || 10; ctx.save(); ctx.globalAlpha = it.a == null ? 1 : it.a; ctx.translate(it.x, it.y - lift - hh); if (it.rot) ctx.rotate(it.rot);
          if (hh > 2) { ctx.fillStyle = shade(col(it), 0.62); rr(ctx, -w / 2, -d / 2 + hh, w, d, 5); ctx.fill(); }
          ctx.fillStyle = it.m === "lava" ? "#ff6a1a" : col(it); rr(ctx, -w / 2, -d / 2, w, d, 5); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 2; ctx.stroke();
          if (it.lab) { ctx.font = "700 " + Math.round(Math.min(w, d) * 0.45) + "px Fredoka, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = it.lc || "rgba(255,255,255,.75)"; ctx.fillText(it.lab, 0, 2); ctx.textBaseline = "alphabetic"; }
          ctx.restore(); break; }
        case "cyl": case "sph": case "disc": { const r = it.r || 10; ctx.save(); ctx.globalAlpha = it.a == null ? (it.t === "disc" ? 0.5 : 1) : it.a; if (hh > 2) { ctx.fillStyle = shade(col(it), 0.62); ctx.beginPath(); ctx.arc(it.x, it.y - lift, r, 0, 7); ctx.fill(); } ctx.fillStyle = col(it); ctx.beginPath(); ctx.arc(it.x, it.y - lift - hh, r, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); break; }
        case "ring": ctx.save(); ctx.globalAlpha = it.a == null ? 1 : it.a; ctx.strokeStyle = col(it); ctx.lineWidth = it.w || 4; ctx.beginPath(); ctx.arc(it.x, it.y - lift, it.r, 0, 7); ctx.stroke(); ctx.restore(); break;
        case "text": drawText(ctx, it, t, lift); break;
        case "panel": drawPanel(ctx, it, t, lift); break;
        case "bar": drawBar(ctx, it, t, dt); break;
        case "glow": drawGlow(ctx, it, t); break;
        case "arc": drawArc(ctx, it); break;
        case "card": drawCard(ctx, it, t, lift); break;
        case "stack": drawStack(ctx, it, t); break;
        case "dial": drawDial(ctx, it, t); break;
        case "beam": ctx.save(); ctx.globalAlpha = it.a == null ? 0.85 : it.a; ctx.strokeStyle = col(it); ctx.lineWidth = it.w || 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(it.x, it.y - lift); ctx.lineTo(it.x2, it.y2 - (it.z2 == null ? it.z || 0 : it.z2) * LIFT); ctx.stroke(); ctx.restore(); break;
        case "arrow": { const len = it.len || 100, a = it.ang || 0; const x2 = it.x + Math.cos(a) * len, y2 = it.y + Math.sin(a) * len - lift; ctx.save(); ctx.strokeStyle = col(it); ctx.fillStyle = col(it); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(it.x, it.y - lift); ctx.lineTo(x2, y2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 14, y2 + Math.sin(a) * 14); ctx.lineTo(x2 + Math.cos(a + 2.5) * 14, y2 + Math.sin(a + 2.5) * 14); ctx.lineTo(x2 + Math.cos(a - 2.5) * 14, y2 + Math.sin(a - 2.5) * 14); ctx.closePath(); ctx.fill(); ctx.restore(); break; }
        case "crown": ctx.save(); ctx.font = "34px serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.shadowColor = "#ffd23b"; ctx.shadowBlur = 14; ctx.fillText("👑", it.x, it.y - lift - 6 + Math.sin(t * 3) * 3); ctx.restore(); break;
        case "coin": ctx.save(); ctx.fillStyle = "#ffcf33"; ctx.strokeStyle = "#a87b00"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x, it.y - lift - 8, 9 * (it.s || 1), 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); break;
        case "flag": ctx.save(); ctx.fillStyle = it.on ? "#4cd964" : col(it); ctx.fillRect(it.x, it.y - lift - 40, 3, 40); ctx.fillRect(it.x, it.y - lift - 40, 22, 14); ctx.restore(); break;
        case "chest": ctx.save(); ctx.fillStyle = "#a8692a"; rr(ctx, it.x - 20, it.y - lift - 22, 40, 26, 5); ctx.fill(); ctx.fillStyle = "#ffd24a"; ctx.fillRect(it.x - 3, it.y - lift - 14, 6, 8); ctx.restore(); break;
        case "pawn": pawn(ctx, it, dt, t, me); break;
        case "car": car(ctx, it, dt, t); break;
        default: break;
      }
    });
    stepParts(ctx, dt); ctx.restore();
    Object.keys(born).forEach((k) => { if (!seenNow[k]) delete born[k]; }); Object.keys(barV).forEach((k) => { if (!seenNow[k]) delete barV[k]; });
  }
  window.PgRender = { draw, fx, hexOf, COLORS, reset() { Object.keys(vis).forEach((k) => delete vis[k]); Object.keys(born).forEach((k) => delete born[k]); parts.length = 0; } };
})();
