// ============================================================
// DEADLIGHT — Mini-carte. Les arènes sont grandes, la carte montre l'arène vue de dessus, les traînées et les motos.
// ============================================================
(function () {
  function hexc(n) { return "#" + (n | 0x1000000).toString(16).slice(1); }
  function make(ar, colors) {
    const W = 220, Hh = Math.max(80, Math.round(W * ar.hz / ar.hx)); const dpr = 2; const cv = document.createElement("canvas"); cv.width = W * dpr; cv.height = Hh * dpr; cv.style.width = W + "px"; cv.style.height = Hh + "px";
    const x = cv.getContext("2d"); const sc = (W * dpr) / (ar.hx * 2); const X = (v) => (v + ar.hx) * sc, Z = (v) => (v + ar.hz) * sc;
    const st = document.createElement("canvas"); st.width = cv.width; st.height = cv.height; const s = st.getContext("2d");
    s.fillStyle = "rgba(4,7,20,0.78)"; s.fillRect(0, 0, st.width, st.height);
    s.strokeStyle = hexc(ar.pal.edge); s.globalAlpha = 0.9; s.lineWidth = 2 * dpr * 0.8; s.strokeRect(1, 1, st.width - 2, st.height - 2); s.globalAlpha = 1;
    ar.surfaces.slice().sort((a, b) => a.top - b.top).forEach((u) => {
      const bridge = u.t === "box" && u.bot > 0.5;
      if (u.t === "ramp") { s.fillStyle = hexc(ar.pal.accent); s.globalAlpha = 0.45; s.fillRect(X(u.x - u.w / 2), Z(u.z - u.d / 2), u.w * sc, u.d * sc); s.globalAlpha = 1; return; }
      if (bridge) { s.strokeStyle = hexc(ar.pal.accent); s.globalAlpha = 0.8; s.lineWidth = 1.3 * dpr * 0.7; s.strokeRect(X(u.x - u.w / 2), Z(u.z - u.d / 2), u.w * sc, u.d * sc); s.globalAlpha = 1; return; }
      s.fillStyle = hexc(ar.pal.edge); s.globalAlpha = u.top > 4 ? 0.5 : 0.28; s.fillRect(X(u.x - u.w / 2), Z(u.z - u.d / 2), Math.max(1, u.w * sc), Math.max(1, u.d * sc)); s.globalAlpha = 1;
    });
    function draw(disp, cl, tick, mi, alive, deadMine) {
      x.clearRect(0, 0, cv.width, cv.height); x.drawImage(st, 0, 0);
      const life = cl.life; x.lineCap = "round"; x.lineJoin = "round";
      for (let i = 0; i < colors.length; i++) {
        const pts = cl.trail(i); if (!pts || pts.length < 2) continue; x.strokeStyle = colors[i]; x.lineWidth = 1.5 * dpr * 0.8; x.globalAlpha = 0.85; x.beginPath(); let pen = false, px = 0, pz = 0;
        for (let k = 0; k < pts.length; k++) { const p = pts[k]; if (tick - p.tk > life) { pen = false; continue; } if (pen && Math.hypot(p.x - px, p.z - pz) > 14) pen = false; if (!pen) { x.moveTo(X(p.x), Z(p.z)); pen = true; } else x.lineTo(X(p.x), Z(p.z)); px = p.x; pz = p.z; }
        x.stroke();
      }
      x.globalAlpha = 1;
      for (let i = 0; i < colors.length; i++) {
        const d = disp[i]; if (!d) continue; const live = i === mi ? !deadMine : alive[i]; if (!live) continue;
        x.save(); x.translate(X(d.x), Z(d.z)); x.rotate(d.h); const me = i === mi; const r = (me ? 5.6 : 4.2) * dpr * 0.8;
        x.fillStyle = colors[i]; x.strokeStyle = me ? "#fff" : "rgba(0,0,0,0.6)"; x.lineWidth = me ? 1.8 * dpr * 0.8 : 1 * dpr * 0.8; x.beginPath(); x.moveTo(r * 1.5, 0); x.lineTo(-r, r * 0.9); x.lineTo(-r * 0.5, 0); x.lineTo(-r, -r * 0.9); x.closePath(); x.fill(); x.stroke(); x.restore();
      }
    }
    return { canvas: cv, draw };
  }
  window.DLMini = { make };
})();
