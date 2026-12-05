// ============================================================
// VERTIGOGO — Décors, plateformes, ciel et lumière (tout est dessiné par le code)
// ============================================================
(function () {
  const T = THREE; const TAU = Math.PI * 2;
  const api = {}; window.VgScene = api;
  const C3 = (h) => new T.Color(h);

  // ---------- palettes des huit mondes ----------
  // univers, de bas en haut : rue, forêt, chantier, maison, usine, bonbons, montagne, ciel, espace
  // fog : distance où la brume commence et où elle couvre tout, dust : particules d'ambiance
  const THEMES = [
    { n: "rue", sky: [0x5f8fd0, 0xf2e2c8], fog: 0xe9dcc6, fogN: 45, fogF: 200, sun: 0xffefd2, sunI: 1.0, hemi: [0xe4edf8, 0x6f6a66], top: ["asphalt", 0x474a52, 0x8a8f98], side: ["curb", 0xa4a49c, 0x6c6c68], accent: 0xffc21a, stars: 0, dust: { c: [0xd8cdb8, 0xb8b0a0], n: 160, v: [0, 0.05, 0], sz: 0.16, sway: 0.2 } },
    { n: "foret", sky: [0x58a8d8, 0xe6f4d0], fog: 0xd6ead0, fogN: 35, fogF: 170, sun: 0xfff2c8, sunI: 0.95, hemi: [0xe8f6dc, 0x4a5a30], top: ["grass", 0x5cb85c, 0x9be07a], side: ["dirt", 0x7a5a3a, 0x4a3322], accent: 0x8ae04a, stars: 0, dust: { c: [0xe8a030, 0xc8742a, 0x9bc83a], n: 220, v: [0.3, -0.9, 0.1], sz: 0.3, sway: 1.2 } },
    { n: "chantier", sky: [0x7bb5e8, 0xf6e2b8], fog: 0xeedcb8, fogN: 40, fogF: 185, sun: 0xffe0a8, sunI: 1.05, hemi: [0xfff1d0, 0x7a6a50], top: ["plywood", 0xcfa96c, 0x8a6a3a], side: ["concrete", 0x8d887c, 0x6f6a60], accent: 0xffa000, stars: 0, dust: { c: [0xe0cba0, 0xc8b080], n: 260, v: [0.25, 0.08, 0.05], sz: 0.14, sway: 0.4 } },
    { n: "maison", sky: [0xffb880, 0xfff0d8], fog: 0xffe4c4, fogN: 40, fogF: 180, sun: 0xffdcb0, sunI: 1.0, hemi: [0xfff0dc, 0x8a6a50], top: ["parquet", 0xb87a42, 0x8a5428], side: ["wallpaper", 0xe8d4b8, 0xc0a27c], accent: 0x4da6ff, stars: 0, dust: { c: [0xfff2d0, 0xffe0b0], n: 200, v: [0.02, 0.06, 0.02], sz: 0.12, sway: 0.5 } },
    { n: "usine", sky: [0x5a6a80, 0xd8b890], fog: 0xb8a490, fogN: 30, fogF: 160, sun: 0xffd2a0, sunI: 0.9, hemi: [0xd8d0c8, 0x40444c], top: ["metal", 0x9aa4b8, 0x5a6478], side: ["concrete", 0x6d6c6a, 0x4f4e4c], accent: 0xff7a1a, stars: 0, dust: { c: [0xffa040, 0xffd070, 0xff6a20], n: 180, v: [0.1, 1.1, 0.0], sz: 0.12, sway: 0.6, glow: 1 } },
    { n: "bonbons", sky: [0xff9ad0, 0xfff0f8], fog: 0xffe2f2, fogN: 40, fogF: 190, sun: 0xffffff, sunI: 1.05, hemi: [0xfff0fa, 0x9a8ab8], top: ["plastic", 0x4a9aff, 0xffd23d], side: ["tilewall", 0xff6a8a, 0xffd0dc], accent: 0xff4fa0, stars: 0, dust: { c: [0xff5a8a, 0x5ad0ff, 0xffe14d, 0x7be07b, 0xb07aff], n: 260, v: [0.1, -0.6, 0.05], sz: 0.22, sway: 0.8 } },
    { n: "montagne", sky: [0x7aa8d8, 0xf4faff], fog: 0xe8f0f8, fogN: 25, fogF: 150, sun: 0xf4f8ff, sunI: 1.0, hemi: [0xf0f8ff, 0x8a9ab0], top: ["snow", 0xf6fbff, 0xcfe2f4], side: ["stone", 0x8a96a8, 0x5a6678], accent: 0x5ac8ff, stars: 0, dust: { c: [0xffffff, 0xeaf4ff], n: 380, v: [0.4, -1.6, 0.15], sz: 0.2, sway: 0.9 } },
    { n: "ciel", sky: [0x3f8ae8, 0xeaf4ff], fog: 0xeaf4ff, fogN: 50, fogF: 230, sun: 0xffffff, sunI: 1.1, hemi: [0xf4faff, 0x9ab6d8], top: ["cloud", 0xf6f9ff, 0xdbe8f8], side: ["cloudside", 0xe2ecf8, 0xc6d6ec], accent: 0xffd166, stars: 0, dust: { c: [0xffffff], n: 90, v: [0.8, 0.0, 0.2], sz: 0.5, sway: 0.2, soft: 1 } },
    { n: "espace", sky: [0x05031a, 0x2a1a5a], fog: 0x1a1240, fogN: 60, fogF: 260, sun: 0xd8d0ff, sunI: 1.1, hemi: [0x8a80d8, 0x2a2048], top: ["metal", 0x9aa4b8, 0x5a6478], side: ["stone", 0x4a4a62, 0x2a2a3a], accent: 0x5affd8, stars: 1, dust: { c: [0xffffff, 0x9af0ff, 0xd8b0ff], n: 200, v: [0.05, 0.05, 0.02], sz: 0.12, sway: 0.1, glow: 1 } },
  ];
  api.THEMES = THEMES;

  // ---------- textures dessinées ----------
  const rnd = (() => { let a = 12345; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
  const hex = (c) => "#" + ("000000" + c.toString(16)).slice(-6);
  const rgba = (c, a) => "rgba(" + ((c >> 16) & 255) + "," + ((c >> 8) & 255) + "," + (c & 255) + "," + a + ")";
  const mix = (c1, c2, k) => { const r = Math.round(((c1 >> 16) & 255) * (1 - k) + ((c2 >> 16) & 255) * k), g = Math.round(((c1 >> 8) & 255) * (1 - k) + ((c2 >> 8) & 255) * k), b = Math.round((c1 & 255) * (1 - k) + (c2 & 255) * k); return (r << 16) | (g << 8) | b; };
  const texCache = {};
  function canvasTex(key, size, draw, repeat) {
    if (texCache[key]) return texCache[key]; const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); draw(g, size);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; texCache[key] = t; return t;
  }
  const speck = (g, s, n, c, a, mn, mx) => { g.fillStyle = c; g.globalAlpha = a; for (let i = 0; i < n; i++) g.fillRect(rnd() * s, rnd() * s, mn + rnd() * (mx - mn), mn + rnd() * (mx - mn)); g.globalAlpha = 1; };
  function blob(g, s, n, c, a, r0, r1) { for (let i = 0; i < n; i++) { const x = rnd() * s, y = rnd() * s, r = r0 + rnd() * (r1 - r0); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { g.save(); g.translate(ox, oy); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } } }
  function topTex(kind, c1, c2) {
    return canvasTex("top" + kind + c1 + c2, 256, (g, s) => {
      g.fillStyle = hex(c1); g.fillRect(0, 0, s, s);
      if (kind === "grass") { blob(g, s, 28, mix(c1, 0x2a6a30, 0.6), 0.3, 18, 44); blob(g, s, 20, c2, 0.28, 16, 40); g.lineCap = "round"; for (let i = 0; i < 900; i++) { g.strokeStyle = rgba(rnd() < 0.5 ? c2 : mix(c1, 0x1e5a2a, 0.5), 0.55); g.lineWidth = 1.6; const x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 5 - 2.5, y - 5 - rnd() * 9); g.stroke(); } const fc = [0xffffff, 0xffe14d, 0xff8ab8, 0xb89aff]; for (let i = 0; i < 16; i++) { const x = rnd() * s, y = rnd() * s; g.fillStyle = hex(fc[i % 4]); g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); g.fillStyle = "#ffcf3a"; g.beginPath(); g.arc(x, y, 1.2, 0, TAU); g.fill(); } }
      else if (kind === "asphalt") { blob(g, s, 30, 0x2a2c30, 0.35, 20, 50); blob(g, s, 20, 0x7a7e86, 0.18, 14, 36); speck(g, s, 1400, "#9aa0a8", 0.22, 1, 2.6); speck(g, s, 600, "#1a1c20", 0.35, 1, 2.4); g.strokeStyle = "rgba(20,20,24,0.6)"; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { let x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd() * 22 - 11; y += rnd() * 22 - 4; g.lineTo(x, y); } g.stroke(); } g.fillStyle = "rgba(245,245,235,0.88)"; for (let x = 8; x < s; x += 64) g.fillRect(x, s / 2 - 5, 34, 10); }
      else if (kind === "plywood") { const pw = 64; for (let x = 0; x < s; x += pw) { g.fillStyle = hex(mix(c1, 0xffffff, rnd() * 0.12 - 0.03)); g.fillRect(x, 0, pw, s); g.strokeStyle = rgba(c2, 0.55); g.lineWidth = 2; g.strokeRect(x + 1, 0, pw - 2, s); g.strokeStyle = rgba(c2, 0.2); g.lineWidth = 1; for (let k = 0; k < 9; k++) { g.beginPath(); const yy = rnd() * s; g.moveTo(x + 4, yy); g.bezierCurveTo(x + 20, yy + 14, x + 40, yy - 14, x + pw - 4, yy + 4); g.stroke(); } if (rnd() < 0.7) { const ky = rnd() * s; g.strokeStyle = rgba(c2, 0.55); g.lineWidth = 2; g.beginPath(); g.ellipse(x + pw / 2 + rnd() * 10 - 5, ky, 7, 5, 0, 0, TAU); g.stroke(); } g.fillStyle = "rgba(60,50,40,0.7)"; [14, s - 14, s / 2].forEach((yy) => { g.beginPath(); g.arc(x + 9, yy, 2.2, 0, TAU); g.arc(x + pw - 9, yy, 2.2, 0, TAU); g.fill(); }); } }
      else if (kind === "parquet") { const pw = 42, ph = 128; for (let row = 0; row * 64 < s + 64; row++) for (let x = -(row % 2) * pw / 2; x < s; x += pw) { g.fillStyle = hex(mix(c1, rnd() < 0.5 ? 0xffd9a0 : 0x6a3a1a, rnd() * 0.22)); g.fillRect(x, row * 64, pw, 64); g.strokeStyle = rgba(c2, 0.6); g.lineWidth = 1.6; g.strokeRect(x, row * 64, pw, 64); g.strokeStyle = rgba(c2, 0.16); g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 4 + k * 9, row * 64 + 3); g.lineTo(x + 6 + k * 9, row * 64 + 61); g.stroke(); } } }
      else if (kind === "checker") { const n = 4, t = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? hex(c2) : hex(c1); g.fillRect(i * t, j * t, t, t); const gr = g.createLinearGradient(i * t, j * t, (i + 1) * t, (j + 1) * t); gr.addColorStop(0, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0.08)"); g.fillStyle = gr; g.fillRect(i * t, j * t, t, t); } g.strokeStyle = "rgba(60,80,80,0.55)"; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, s); g.moveTo(0, i * t); g.lineTo(s, i * t); g.stroke(); } speck(g, s, 120, "#fff", 0.25, 1, 3); }
      else if (kind === "roof") { const tw = 44, th = 30; for (let row = 0; row * th < s + th; row++) for (let x = -(row % 2) * tw / 2; x < s + tw; x += tw) { g.fillStyle = hex(mix(c1, rnd() < 0.5 ? 0xff9a6a : 0x5a2a1a, rnd() * 0.2)); g.beginPath(); g.moveTo(x, row * th); g.lineTo(x + tw, row * th); g.lineTo(x + tw, row * th + th * 0.55); g.quadraticCurveTo(x + tw / 2, row * th + th * 1.3, x, row * th + th * 0.55); g.closePath(); g.fill(); g.strokeStyle = rgba(c2, 0.8); g.lineWidth = 1.8; g.stroke(); } blob(g, s, 12, 0x2a1a10, 0.12, 12, 30); }
      else if (kind === "moss") { for (let k = 0; k < 14; k++) { const x = rnd() * s, y = rnd() * s, w = 50 + rnd() * 50, h = 40 + rnd() * 40; g.fillStyle = hex(mix(c1, rnd() < 0.5 ? 0x8a8a90 : 0x2a3a2a, rnd() * 0.3)); g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h, 12) : g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.strokeStyle = "rgba(10,12,16,0.55)"; g.lineWidth = 2.5; g.stroke(); } blob(g, s, 40, 0x4a8a3a, 0.35, 8, 24); speck(g, s, 400, "#a8c890", 0.18, 1, 3); g.strokeStyle = "rgba(10,10,12,0.5)"; for (let i = 0; i < 4; i++) { g.beginPath(); let x = rnd() * s, y = rnd() * s; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd() * 20 - 10; y += rnd() * 20 - 10; g.lineTo(x, y); } g.stroke(); } }
      else if (kind === "cloud") { for (let i = 0; i < 40; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 34); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.translate(rnd() * s, rnd() * s); g.fillStyle = gr; g.fillRect(-34, -34, 68, 68); g.restore(); } blob(g, s, 14, c2, 0.35, 16, 40); }
      else if (kind === "crystal") { const gr = g.createLinearGradient(0, 0, s, s); gr.addColorStop(0, hex(c1)); gr.addColorStop(1, hex(c2)); g.fillStyle = gr; g.fillRect(0, 0, s, s); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(rnd() * s, rnd() * s); g.lineTo(rnd() * s, rnd() * s); g.stroke(); } }
      else if (kind === "sand") { speck(g, s, 1600, hex(c2), 0.4, 1, 2.6); speck(g, s, 500, "#ffffff", 0.35, 1, 2); blob(g, s, 14, c2, 0.25, 18, 40); g.strokeStyle = rgba(c2, 0.5); g.lineWidth = 2; for (let y = 20; y < s; y += 36) { g.beginPath(); for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x / 20 + y) * 4); g.stroke(); } }
      else if (kind === "leaves") { blob(g, s, 16, 0x8a4a1a, 0.3, 18, 40); const cs = [0xe8b040, 0xd85a1a, 0xc8742a, 0x9a3a1a, 0xf0c860]; for (let i = 0; i < 160; i++) { g.fillStyle = hex(cs[Math.floor(rnd() * cs.length)]); g.save(); g.translate(rnd() * s, rnd() * s); g.rotate(rnd() * 6.28); g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 6.28); g.fill(); g.restore(); } }
      else if (kind === "snow") { blob(g, s, 20, c2, 0.35, 16, 40); speck(g, s, 500, "#ffffff", 0.9, 1, 2.4); speck(g, s, 200, "#bcd8f0", 0.4, 1, 2); }
      else if (kind === "plastic") { const t = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const gr = g.createRadialGradient(i * t + t / 2 - 5, j * t + t / 2 - 5, 2, i * t + t / 2, j * t + t / 2, t * 0.32); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, rgba(mix(c1, 0x000000, 0.25), 1)); g.fillStyle = gr; g.beginPath(); g.arc(i * t + t / 2, j * t + t / 2, t * 0.3, 0, 6.28); g.fill(); } }
      else if (kind === "metal") { g.strokeStyle = rgba(c2, 0.8); g.lineWidth = 3; for (let x = 0; x <= s; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(s, x); g.stroke(); } g.fillStyle = rgba(0xffffff, 0.5); for (let x = 8; x < s; x += 64) for (let y = 8; y < s; y += 64) { [[0, 0], [48, 0], [0, 48], [48, 48]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a, y + b, 3, 0, 6.28); g.fill(); }); } blob(g, s, 10, 0x000000, 0.12, 12, 30); }
      else if (kind === "tiles") { g.fillStyle = hex(c2); for (let y = 0; y < s; y += 64) for (let x = (y / 64 % 2) * 32; x < s + 32; x += 64) { g.fillRect(x, y, 60, 3); g.fillRect(x, y, 3, 64); } blob(g, s, 14, 0x000000, 0.1, 10, 28); }
      // bord clair, très lisible pour juger le rebord
      const bw = kind === "cloud" ? 0 : 9; if (bw) { const gr = g.createLinearGradient(0, 0, 0, bw); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, s, bw); g.fillRect(0, s - bw, s, bw); const g2 = g.createLinearGradient(0, 0, bw, 0); g2.addColorStop(0, "rgba(255,255,255,0.55)"); g2.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = g2; g.fillRect(0, 0, bw, s); g.fillRect(s - bw, 0, bw, s); g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 2; g.strokeRect(1, 1, s - 2, s - 2); }
    });
  }
  function sideTex(kind, c1, c2) {
    return canvasTex("side" + kind + c1 + c2, 128, (g, s) => {
      g.fillStyle = hex(c1); g.fillRect(0, 0, s, s);
      if (kind === "dirt") { blob(g, s, 14, c2, 0.5, 12, 30); speck(g, s, 160, hex(mix(c1, 0xffffff, 0.35)), 0.45, 2, 5); speck(g, s, 120, hex(c2), 0.5, 2, 4); g.strokeStyle = rgba(c2, 0.55); g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); const x = rnd() * s; g.moveTo(x, 0); g.bezierCurveTo(x + 10, s * 0.3, x - 12, s * 0.6, x + 4, s); g.stroke(); } g.fillStyle = "rgba(92,160,70,0.9)"; g.fillRect(0, s - 12, s, 12); for (let x = 0; x < s; x += 7) { g.beginPath(); g.moveTo(x, s - 12); g.lineTo(x + 3.5, s - 22 - rnd() * 4); g.lineTo(x + 7, s - 12); g.fill(); } }
      else if (kind === "curb") { speck(g, s, 400, "#ffffff", 0.18, 1, 3); speck(g, s, 300, "#202020", 0.2, 1, 3); g.fillStyle = "#ffcf1a"; g.fillRect(0, s * 0.42, s, 10); g.fillStyle = "rgba(0,0,0,0.5)"; for (let x = -s; x < s * 2; x += 32) { g.beginPath(); g.moveTo(x, s * 0.42); g.lineTo(x + 16, s * 0.42); g.lineTo(x + 16 + 10, s * 0.42 + 10); g.lineTo(x + 10, s * 0.42 + 10); g.fill(); } g.strokeStyle = rgba(c2, 0.7); g.lineWidth = 2; g.strokeRect(0, 0, s, s); }
      else if (kind === "concrete") { blob(g, s, 12, c2, 0.4, 12, 34); speck(g, s, 300, "#ffffff", 0.14, 1, 3); speck(g, s, 200, "#000000", 0.16, 1, 3); g.fillStyle = "#ffc21a"; g.fillRect(0, s - 24, s, 14); g.fillStyle = "#222"; for (let x = -s; x < s * 2; x += 34) { g.beginPath(); g.moveTo(x, s - 24); g.lineTo(x + 17, s - 24); g.lineTo(x + 27, s - 10); g.lineTo(x + 10, s - 10); g.fill(); } g.fillStyle = "rgba(50,50,50,0.9)"; [14, s - 14].forEach((x) => { g.beginPath(); g.arc(x, 18, 3, 0, TAU); g.fill(); }); }
      else if (kind === "wallpaper") { g.fillStyle = hex(c2); g.globalAlpha = 0.55; for (let x = 0; x < s; x += 32) g.fillRect(x, 0, 14, s); g.globalAlpha = 1; g.fillStyle = hex(mix(c2, 0xffffff, 0.2)); for (let y = 12; y < s - 26; y += 32) for (let x = 7; x < s; x += 32) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); } g.fillStyle = "#f4efe6"; g.fillRect(0, s - 22, s, 22); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, s - 22, s, 3); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, s - 6, s, 6); }
      else if (kind === "tilewall") { g.strokeStyle = rgba(c2, 0.95); g.lineWidth = 3; for (let x = 0; x <= s; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); } for (let y = 0; y <= s; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); } for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(Math.floor(rnd() * 4) * 32 + 4, Math.floor(rnd() * 4) * 32 + 4, 10, 4); } g.fillStyle = "rgba(42,168,154,0.8)"; g.fillRect(0, s - 14, s, 14); }
      else if (kind === "brick") { const bw = 32, bh = 16; for (let row = 0; row * bh < s; row++) for (let x = -(row % 2) * bw / 2; x < s; x += bw) { g.fillStyle = hex(mix(c1, rnd() < 0.5 ? 0xff9a7a : 0x3a1a10, rnd() * 0.18)); g.fillRect(x + 1, row * bh + 1, bw - 2, bh - 2); } g.fillStyle = rgba(0xe8d8c0, 0.0); blob(g, s, 8, 0x000000, 0.16, 10, 26); g.fillStyle = "#6a6a70"; g.fillRect(0, 0, s, 7); }
      else if (kind === "stone") { for (let row = 0; row * 32 < s; row++) { let x = -rnd() * 30; while (x < s) { const w = 26 + rnd() * 34; g.fillStyle = hex(mix(c1, rnd() < 0.5 ? 0x9a9aa4 : 0x20202a, rnd() * 0.25)); g.fillRect(x + 1, row * 32 + 1, w - 2, 30); x += w; } } blob(g, s, 10, 0x3a6a3a, 0.28, 8, 22); speck(g, s, 160, "#000", 0.2, 1, 3); }
      else if (kind === "cloudside") { for (let i = 0; i < 18; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.translate(rnd() * s, rnd() * s); g.fillStyle = gr; g.fillRect(-30, -30, 60, 60); g.restore(); } g.fillStyle = hex(c2); g.globalAlpha = 0.35; g.fillRect(0, s - 30, s, 30); g.globalAlpha = 1; }
      else { g.fillStyle = hex(c2); g.globalAlpha = 0.5; g.fillRect(0, s - 14, s, 14); g.globalAlpha = 1; }
      const sh = g.createLinearGradient(0, 0, 0, s); sh.addColorStop(0, "rgba(255,255,255,0.10)"); sh.addColorStop(1, "rgba(0,0,0,0.28)"); g.fillStyle = sh; g.fillRect(0, 0, s, s);
    });
  }
  const buoyTex = () => canvasTex("buoy", 64, (g, s) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ff4a3a"; g.fillRect(i * s / 8, 0, s / 8, s); } });
  function gear(r, h, color) { const g = new T.Group(); const m = lam({ color }); const disc = new T.Mesh(new T.CylinderGeometry(r * 0.86, r * 0.86, h, 24), m); disc.position.y = h / 2; disc.castShadow = true; disc.receiveShadow = true; g.add(disc); const n = 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const tooth = new T.Mesh(new T.BoxGeometry(r * 0.26, h * 0.9, r * 0.22), m); tooth.position.set(Math.cos(a) * r * 0.9, h / 2, Math.sin(a) * r * 0.9); tooth.rotation.y = -a; g.add(tooth); } const hub = new T.Mesh(new T.CylinderGeometry(r * 0.22, r * 0.22, h + 0.12, 12), lam({ color: 0xe8453c })); hub.position.y = h / 2; g.add(hub); const arrow = new T.Mesh(new T.BoxGeometry(r * 1.1, 0.04, 0.24), lam({ color: 0xffffff })); arrow.position.set(r * 0.25, h + 0.02, 0); g.add(arrow); return g; }
  const hazardTex = () => canvasTex("hazard", 64, (g, s) => { g.fillStyle = "#ffcf1a"; g.fillRect(0, 0, s, s); g.fillStyle = "#222"; for (let i = -s; i < s * 2; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, 0); g.lineTo(i + 16 + s, s); g.lineTo(i + s, s); g.fill(); } });
  const barTex = () => canvasTex("bar", 64, (g, s) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, s, s); g.fillStyle = "#e8453c"; for (let i = 0; i < s; i += 32) g.fillRect(i, 0, 16, s); });
  api.softTex = null;

  const matCache = {};
  const lam = (o) => new T.MeshLambertMaterial(o);
  function mats(zi, theme) {
    const k = "m" + theme; if (matCache[k]) return matCache[k]; const th = THEMES[theme];
    const m = { top: lam({ map: topTex(th.top[0], th.top[1], th.top[2]) }), side: lam({ map: sideTex(th.side[0], th.side[1], th.side[2] != null ? th.side[2] : th.side[1]) }) };
    m.ice = { top: lam({ color: 0xcdefff, emissive: 0x2a5a80, map: topTex("crystal", 0xbfe8ff, 0xffffff), transparent: true, opacity: 0.92 }), side: lam({ color: 0x9ad8ff, emissive: 0x1a4060, transparent: true, opacity: 0.85 }) };
    m.leaf = { top: lam({ map: topTex("leaves", 0xc8742a, 0xe8b040) }), side: lam({ map: sideTex("dirt", 0x7a4a2a, 0x4a2a18) }) };
    m.crumble = { top: lam({ map: topTex("tiles", 0xd8c8a8, 0x8a7a5a) }), side: lam({ color: 0x9a8a6a }) };
    m.mover = { top: lam({ map: topTex(th.top[0], th.top[1], th.top[2]), emissive: 0x201400 }), side: lam({ map: hazardTex() }) };
    matCache[k] = m; return m;
  }

  // ---------- fusion de boîtes statiques en un seul maillage ----------
  function mergeBoxes(list, which, tile) {
    const pos = [], nor = [], uv = [], idx = []; let n = 0;
    const quad = (p, nm, uvs) => { for (let i = 0; i < 4; i++) { pos.push(p[i][0], p[i][1], p[i][2]); nor.push(nm[0], nm[1], nm[2]); uv.push(uvs[i][0], uvs[i][1]); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
    list.forEach((b) => {
      const x0 = b.x0, x1 = b.x1, y0 = b.y0, y1 = b.y1, z0 = b.z0, z1 = b.z1, w = (x1 - x0) / tile, h = (y1 - y0) / tile, d = (z1 - z0) / tile;
      if (which === "top") quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], [[0, 0], [w, 0], [w, d], [0, d]]);
      else {
        quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], [[0, 0], [w, 0], [w, d], [0, d]]);
        quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], [[0, 0], [w, 0], [w, h], [0, h]]);
        quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], [[0, 0], [w, 0], [w, h], [0, h]]);
        quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], [[0, 0], [d, 0], [d, h], [0, h]]);
        quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], [[0, 0], [d, 0], [d, h], [0, h]]);
      }
    });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere(); return g;
  }

  // ---------- petits générateurs de décor ----------
  const lm = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const bx = (w, h, d, c, o) => new T.Mesh(new T.BoxGeometry(w, h, d), lm(c, o));
  const cyl = (rt, rb, h, c, seg, o) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 14), lm(c, o));
  const sph = (r, c, o, ws, hs) => new T.Mesh(new T.SphereGeometry(r, ws || 14, hs || 10), lm(c, o));
  function setPos(m, x, y, z, ry) { m.position.set(x, y, z); if (ry) m.rotation.y = ry; return m; }

  const DECOR = {
    // chantier : grues et échafaudages
    0(g, z, R, y0, y1) {
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + R() * 0.6, r = 38 + R() * 22, x = Math.cos(a) * r, zz = Math.sin(a) * r, h = 38 + R() * 30; const base = y0 - 6;
        const mast = bx(1.6, h, 1.6, 0xffc21a); setPos(mast, x, base + h / 2, zz); g.add(mast); const jib = bx(26, 1.1, 1.1, 0xffc21a); setPos(jib, x + Math.cos(a + 1.57) * 8, base + h, zz + Math.sin(a + 1.57) * 8, -(a + 1.57)); g.add(jib);
        const cab = bx(2.4, 2.4, 2.4, 0x3a4a5a); setPos(cab, x, base + h - 1.8, zz); g.add(cab); const cable = cyl(0.08, 0.08, 9, 0x222222, 4); setPos(cable, x + Math.cos(a + 1.57) * 14, base + h - 4.5, zz + Math.sin(a + 1.57) * 14); g.add(cable);
        const load = bx(2.6, 1.4, 2.6, 0x8a5a2a); setPos(load, x + Math.cos(a + 1.57) * 14, base + h - 10, zz + Math.sin(a + 1.57) * 14); g.add(load); }
      for (let i = 0; i < 8; i++) { const a = R() * TAU, r = 30 + R() * 22; const s = bx(5 + R() * 6, 14 + R() * 26, 5 + R() * 6, [0x9a968c, 0xaaa69c, 0x86827a][i % 3]); setPos(s, Math.cos(a) * r, y0 - 10 + s.geometry.parameters.height / 2, Math.sin(a) * r); g.add(s); }
    },
    // toits : immeubles, cheminées, antennes
    1(g, z, R, y0, y1) {
      for (let i = 0; i < 14; i++) { const a = R() * TAU, r = 34 + R() * 34, h = 14 + R() * 60, w = 7 + R() * 9; const b = bx(w, h, w, [0xd9b08c, 0xc98a6a, 0xe8c9a6, 0xb87a5a][i % 4]); setPos(b, Math.cos(a) * r, y0 - 8 + h / 2 - 10, Math.sin(a) * r); g.add(b);
        const roof = bx(w + 0.6, 0.8, w + 0.6, 0x7a4a3a); setPos(roof, b.position.x, b.position.y + h / 2 + 0.4, b.position.z); g.add(roof); if (R() < 0.6) { const ch = bx(1.2, 3.4, 1.2, 0x8a4a3a); setPos(ch, b.position.x + (R() - 0.5) * w * 0.5, b.position.y + h / 2 + 2, b.position.z + (R() - 0.5) * w * 0.5); g.add(ch); } if (R() < 0.5) { const an = cyl(0.08, 0.08, 6, 0x333333, 4); setPos(an, b.position.x, b.position.y + h / 2 + 3.5, b.position.z); g.add(an); } }
    },
    // usine : tuyaux et engrenages
    2(g, z, R, y0, y1) {
      for (let i = 0; i < 7; i++) { const a = R() * TAU, r = 32 + R() * 24; const p = cyl(1.6, 1.6, 40 + R() * 30, 0x6a737d, 12); p.rotation.z = R() < 0.5 ? 0 : 1.5708; setPos(p, Math.cos(a) * r, y0 + R() * (y1 - y0), Math.sin(a) * r); g.add(p); }
      g.userData.spin = g.userData.spin || [];
      for (let i = 0; i < 5; i++) { const a = R() * TAU, r = 36 + R() * 22; const gear = new T.Group(); const body = cyl(5 + R() * 3, 5 + R() * 3, 1.4, 0x7d8791, 20); body.rotation.x = 1.5708; gear.add(body); for (let k = 0; k < 12; k++) { const t = bx(1.5, 1.5, 1.4, 0x7d8791); const aa = (k / 12) * TAU; t.position.set(Math.cos(aa) * (body.geometry.parameters.radiusTop + 0.6), Math.sin(aa) * (body.geometry.parameters.radiusTop + 0.6), 0); t.rotation.z = aa; gear.add(t); } setPos(gear, Math.cos(a) * r, y0 + R() * (y1 - y0), Math.sin(a) * r, -a); g.add(gear); g.userData.spin.push([gear, (R() < 0.5 ? -1 : 1) * (0.1 + R() * 0.2)]); }
    },
    // jardin : champignons et fleurs géants
    3(g, z, R, y0, y1) {
      for (let i = 0; i < 10; i++) { const a = R() * TAU, r = 28 + R() * 30, h = 12 + R() * 28; const stem = cyl(1.4, 1.9, h, 0xf3e7cf, 10); setPos(stem, Math.cos(a) * r, y0 - 12 + h / 2, Math.sin(a) * r); g.add(stem); const cap = new T.Mesh(new T.SphereGeometry(5 + R() * 4, 16, 8, 0, TAU, 0, Math.PI / 2), lm([0xe8453c, 0xff9a3d, 0xc45af0][i % 3])); setPos(cap, stem.position.x, stem.position.y + h / 2, stem.position.z); g.add(cap); for (let k = 0; k < 6; k++) { const dot = sph(0.7, 0xffffff, null, 8, 6); const aa = R() * TAU, rr = 2 + R() * 3; dot.position.set(cap.position.x + Math.cos(aa) * rr, cap.position.y + 2.2 + R(), cap.position.z + Math.sin(aa) * rr); g.add(dot); } }
      for (let i = 0; i < 8; i++) { const a = R() * TAU, r = 26 + R() * 30, h = 14 + R() * 22; const stem = cyl(0.35, 0.5, h, 0x3f9a47, 6); setPos(stem, Math.cos(a) * r, y0 - 10 + h / 2, Math.sin(a) * r); g.add(stem); const fl = new T.Group(); const c = [0xff7aa8, 0xffd23d, 0x9a7aff][i % 3]; for (let k = 0; k < 8; k++) { const p = sph(1.6, c, null, 8, 6); const aa = (k / 8) * TAU; p.position.set(Math.cos(aa) * 2.4, 0, Math.sin(aa) * 2.4); p.scale.set(1, 0.4, 1); fl.add(p); } const mid = sph(1.3, 0xffe14d, null, 8, 6); fl.add(mid); setPos(fl, stem.position.x, stem.position.y + h / 2, stem.position.z); g.add(fl); }
    },
    // fête foraine : grande roue, ballons, toits de manège
    4(g, z, R, y0, y1) {
      const wheel = new T.Group(); const rim = new T.Mesh(new T.TorusGeometry(15, 0.5, 6, 40), lm(0xff5a7a)); wheel.add(rim); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; const sp = bx(30, 0.25, 0.25, 0xfff0f0); sp.rotation.z = a; wheel.add(sp); const gon = bx(2.2, 1.8, 1.6, [0xffd23d, 0x2fa8ff, 0x7be07b, 0xff7ab8][k % 4]); gon.position.set(Math.cos(a) * 15, Math.sin(a) * 15, 0); gon.userData.gond = true; wheel.add(gon); } setPos(wheel, 52, y0 + 10 + (y1 - y0) * 0.45, -20, 0.5); g.add(wheel); g.userData.wheel = wheel;
      const leg = bx(1.2, 30, 1.2, 0x8a6a8a); setPos(leg, 52, wheel.position.y - 15, -20); g.add(leg);
      for (let i = 0; i < 14; i++) { const a = R() * TAU, r = 28 + R() * 34; const b = sph(2 + R() * 1.4, [0xff5a6a, 0xffd23d, 0x2fa8ff, 0x7be07b, 0xff7ab8][i % 5], null, 12, 8); setPos(b, Math.cos(a) * r, y0 + R() * (y1 - y0), Math.sin(a) * r); g.add(b); const str = cyl(0.04, 0.04, 8, 0xffffff, 3); setPos(str, b.position.x, b.position.y - 5, b.position.z); g.add(str); }
      for (let i = 0; i < 4; i++) { const a = R() * TAU, r = 40 + R() * 20; const roof = new T.Mesh(new T.ConeGeometry(7, 5, 12), lm([0xff5a7a, 0x2fa8ff][i % 2])); setPos(roof, Math.cos(a) * r, y0 - 4 + R() * 12, Math.sin(a) * r); g.add(roof); const post = cyl(0.3, 0.3, 6, 0xfff0f0, 6); setPos(post, roof.position.x, roof.position.y - 4, roof.position.z); g.add(post); }
    },
    // nuages : grappes de boules blanches
    5(g, z, R, y0, y1) {
      for (let i = 0; i < 22; i++) { const a = R() * TAU, r = 26 + R() * 50; const cl = new T.Group(); const n = 4 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { const s = sph(3 + R() * 4, 0xffffff, { emissive: 0x334466 }, 12, 8); s.position.set((k - n / 2) * 3.4 + R() * 2, R() * 2, R() * 4 - 2); s.scale.y = 0.65; cl.add(s); } setPos(cl, Math.cos(a) * r, y0 - 8 + R() * (y1 - y0 + 12), Math.sin(a) * r); g.add(cl); }
      const rb = [0xff5a5a, 0xffa84d, 0xffe14d, 0x7be07b, 0x4da6ff, 0xa07aff]; for (let k = 0; k < 6; k++) { const r = new T.Mesh(new T.TorusGeometry(52 - k * 1.6, 0.9, 5, 40, Math.PI), lm(rb[k], { emissive: rb[k], emissiveIntensity: 0.25, transparent: true, opacity: 0.8 })); setPos(r, 0, y0 - 6, -60, 0); r.rotation.x = 0.2; g.add(r); }
    },
    // mécanismes : engrenages géants et cadran
    6(g, z, R, y0, y1) {
      g.userData.spin = g.userData.spin || [];
      for (let i = 0; i < 8; i++) { const a = R() * TAU, r = 34 + R() * 30, rad = 6 + R() * 8; const gear = new T.Group(); const body = cyl(rad, rad, 1.6, 0xb8913a, 24); body.rotation.x = 1.5708; gear.add(body); const hub = cyl(1.6, 1.6, 2.2, 0x6a4a1a, 10); hub.rotation.x = 1.5708; gear.add(hub); const nt = Math.floor(rad * 2); for (let k = 0; k < nt; k++) { const t = bx(1.8, 1.8, 1.6, 0xb8913a); const aa = (k / nt) * TAU; t.position.set(Math.cos(aa) * (rad + 0.7), Math.sin(aa) * (rad + 0.7), 0); t.rotation.z = aa; gear.add(t); } setPos(gear, Math.cos(a) * r, y0 + R() * (y1 - y0), Math.sin(a) * r, -a + 1.57); g.add(gear); g.userData.spin.push([gear, (i % 2 ? -1 : 1) * (0.08 + R() * 0.18)]); }
      const face = new T.Mesh(new T.CircleGeometry(16, 40), lm(0xf4e8c8, { side: T.DoubleSide })); setPos(face, 0, y0 + (y1 - y0) * 0.5, -70); g.add(face); for (const [l, w] of [[12, 0.4], [8, 0.6]]) { const h = bx(w, l, 0.4, 0x2a1a0a); h.position.set(0, y0 + (y1 - y0) * 0.5 + l / 2 - 1, -69.5); h.geometry.translate(0, 0, 0); g.add(h); g.userData.hands = (g.userData.hands || []).concat([h]); }
    },
    // monde à l'envers : îles flottantes, cristaux, anneaux
    7(g, z, R, y0, y1) {
      for (let i = 0; i < 10; i++) { const a = R() * TAU, r = 30 + R() * 36, s = 4 + R() * 7; const isl = new T.Group(); const top = cyl(s, s * 0.9, 1.2, 0x5aa85a, 12); const under = new T.Mesh(new T.ConeGeometry(s * 0.9, s * 1.5, 10), lm(0x6a4a3a)); under.rotation.x = Math.PI; under.position.y = -s * 0.8 - 0.6; isl.add(top); isl.add(under); if (R() < 0.7) { const tr = cyl(0.3, 0.3, 3, 0x6a4a3a, 5); tr.position.y = 2; isl.add(tr); const lf = sph(1.6, 0x7be07b, null, 8, 6); lf.position.y = 4; isl.add(lf); } isl.rotation.x = Math.PI * (R() < 0.35 ? 1 : 0); setPos(isl, Math.cos(a) * r, y0 + R() * (y1 - y0), Math.sin(a) * r); g.add(isl); }
      for (let i = 0; i < 12; i++) { const a = R() * TAU, r = 26 + R() * 40; const c = new T.Mesh(new T.OctahedronGeometry(1.5 + R() * 3, 0), lm([0x7a4af0, 0x5af0ff, 0xff7ae0][i % 3], { emissive: [0x3a1a90, 0x1a7a90, 0x902a70][i % 3] })); c.scale.y = 1.8; setPos(c, Math.cos(a) * r, y0 + R() * (y1 - y0), Math.sin(a) * r); c.rotation.set(R(), R(), R()); g.add(c); g.userData.floaters = (g.userData.floaters || []).concat([c]); }
      for (let i = 0; i < 3; i++) { const t = new T.Mesh(new T.TorusGeometry(12 + i * 3, 0.35, 6, 40), lm(0x5af0ff, { emissive: 0x2ab0c0, transparent: true, opacity: 0.8 })); setPos(t, 0, y0 + (y1 - y0) * (0.2 + i * 0.3), 0); t.rotation.x = 1.2 + i * 0.3; t.rotation.y = i; t.scale.set(4, 4, 4); g.add(t); }
    },
  };


  // ---------- grandes silhouettes au loin : des objets géants de chaque univers, posés dans tous les sens ----------
  const FAR = {
    0: [["m_firetruck", 24], ["m_garbage-truck", 22], ["c_building-small-c", 40], ["c_building-small-b", 36], ["m_taxi", 18], ["m_house-6", 34], ["building_G", 46], ["watertower", 28], ["m_delivery-truck", 22]],
    1: [["m_tree-big", 60], ["m_palm-long", 40], ["trees_B_large", 30], ["m_formation-large-rock", 46], ["tree_dead_large", 44], ["m_tree-small", 48], ["tree_pine_orange_large", 46]],
    2: [["s_structure_tall", 38], ["building_scaffolding", 36], ["Primitive_Beam", 40], ["m_tractor", 22], ["s_cargo_A_stacked", 24], ["s_drill_structure", 40], ["Pallet_Large", 26]],
    3: [["couch", 34], ["bed_double_A", 34], ["fridge_A", 36], ["lamp_standing", 44], ["chair_A", 36], ["shelf_A_big", 40], ["m_house-3", 40], ["table_round_A", 34]],
    4: [["s_windturbine_tall", 60], ["s_cargodepot_A", 40], ["s_tunnel_straight_A", 46], ["s_containers_A", 34], ["s_basemodule_A", 40], ["s_tunnel_diagonal_long_A", 46]],
    5: [["m_donut-sprinkles", 30], ["m_cupcake", 30], ["m_lollypop", 46], ["m_cake-birthday", 36], ["m_ice-cream-cone", 40], ["m_sundae", 44], ["m_soda-can", 34], ["m_popsicle", 40], ["m_burger", 30]],
    6: [["m_formation-large-stone", 70], ["m_formation-stone", 60], ["m_formation-rock", 56], ["b_column", 40], ["b_statue", 40], ["m_formation-large-rock", 64]],
    7: [["m_ship-dark", 44], ["m_ship-wreck", 44], ["f_platform-large-grass", 40], ["building_windmill_red", 30], ["building_castle_red", 44], ["m_boat-large", 30], ["cloud_big", 40]],
    8: [["s_lander_A", 30], ["s_basemodule_garage", 34], ["s_rocks_A", 40], ["s_solarpanel", 30], ["s_spacetruck", 26], ["s_windturbine_tall", 40], ["s_landingpad_large", 34]],
  };
  const FALLBACK = [1, 3, 0, 4, 2, 4, 7, 5, 7];
  // poses voulues pour le décor lointain : debout, couché, renversé, penché, suspendu
  const POSES = [[0, 0, 0], [0, 0, 0], [0, 0, 1.5708], [3.1416, 0, 0], [0.5, 0, 0.3], [-0.35, 0, 0], [1.5708, 0, 0], [0, 0, -0.6]];
  function buildFar(g, zi, R, y0, y1, zid, P3, sh) {
    const list = FAR[zid] || FAR[0]; g.userData.bob = []; const N = 12;
    for (let i = 0; i < N; i++) {
      const e = list[i % list.length]; const m = P3.part(e[0], e[1] * (0.8 + R() * 0.5), sh); if (!m) continue;
      const a = (i / N) * TAU + R() * 0.4, r = 85 + R() * 55; const holder = new T.Group(); const pz = POSES[Math.floor(R() * POSES.length)]; m.rotation.set(pz[0], R() * TAU, pz[2]); holder.add(m);
      holder.position.set(Math.cos(a) * r, y0 - 10 + R() * (y1 - y0 + 10), Math.sin(a) * r); g.add(holder); g.userData.bob.push([holder, holder.position.y, R() * TAU]);
    }
  }

  // le décor reste loin du parcours, tout ce qui s'approche de la spirale ou de la caméra est retiré
  const _bb = new T.Box3();
  function clearCourse(g, far) {
    g.updateMatrixWorld(true);
    g.children.slice().forEach((o) => { _bb.setFromObject(o); if (_bb.isEmpty()) return; const dx = _bb.min.x > 0 ? _bb.min.x : _bb.max.x < 0 ? -_bb.max.x : 0; const dz = _bb.min.z > 0 ? _bb.min.z : _bb.max.z < 0 ? -_bb.max.z : 0; if (Math.hypot(dx, dz) < far) g.remove(o); });
  }

  // texte flottant
  function label(text, color, scale) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d"); g.font = "700 64px 'Lilita One', Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 12; g.strokeStyle = "rgba(20,10,40,0.85)"; g.strokeText(text, 256, 66); g.fillStyle = color || "#fff"; g.fillText(text, 256, 66);
    const t = new T.CanvasTexture(c); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.set(8 * (scale || 1), 2 * (scale || 1), 1); s.renderOrder = 15; return s;
  }

  // ---------- la vue du parcours ----------
  class CourseView {
    constructor(scene, C, quality) {
      this.scene = scene; this.C = C; this.q = quality || "high"; this.root = new T.Group(); scene.add(this.root); this.dyn = { mov: [], cru: [], spr: [], sw: [], flags: {}, spin: [], drops: [] }; this.decor = []; this.t = 0;
      const R = (() => { let a = 777; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
      // objets du parcours dessinés avec de vrais modèles ou par le code
      const P3 = window.VgProps3D; const skip = new Set(); this.objs = []; this.dyn.belts = []; this.dyn.osq = []; const sh = this.q === "high";
      (C.objs || []).forEach((o) => {
        const ctx = { M: mats(o.zone, C.zones[o.zone].id), sh, belts: this.dyn.belts, spins: this.dyn.spin, spring: (bi, tgt, amp, dip) => { this.dyn.osq.push({ i: bi, tgt, amp, dip: !!dip, t: 9, y0: tgt.position.y }); } };
        const g = P3 ? P3.build(o, C, ctx) : null; if (!g) return;
        for (let k = 0; k < o.nb; k++) { const bb = C.boxes[o.b0 + k]; if (bb && bb.k === "spring" && !(this.dyn.osq.some((q) => q.i === o.b0 + k))) this.dyn.osq.push({ i: o.b0 + k, tgt: g, amp: 0.1, dip: false, t: 9, y0: g.position.y }); }
        this.root.add(g); this.objs.push({ g, o }); for (let k = 0; k < o.nb; k++) skip.add(o.b0 + k);
        // objets du grand assemblage qui bougent, s'effritent ou tournent
        if (o.t === "pc" && o.bl) { (this.dyn.blink || (this.dyn.blink = [])).push({ g, bl: o.bl }); }
        if (o.t === "pc" && o.wheel && o.mv) { const sbx = C.boxes[o.sb]; const ring = new T.Mesh(new T.TorusGeometry(o.mv.amp, 0.06, 6, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })); ring.position.set((sbx.x0 + sbx.x1) / 2, sbx.y1 - 0.4, (sbx.z0 + sbx.z1) / 2); if (o.mv.ax === "cz") ring.rotation.y = Math.PI / 2; this.root.add(ring);
          const hub = new T.Mesh(new T.SphereGeometry(0.35, 12, 10), lam({ color: 0xffc21a })); hub.position.copy(ring.position); this.root.add(hub); }
        if (o.t === "pc" && o.sb != null) { const sbx = C.boxes[o.sb]; if (o.mv) this.dyn.mov.push({ b: sbx, mesh: g, c: g.position.clone() }); else if (o.cru) this.dyn.cru.push({ b: sbx, mesh: g, c: g.position.clone() }); else if (o.spin != null) this.dyn.spin.push({ g, b: sbx }); }
      });
      // boîtes statiques regroupées par monde
      const byZone = {};
      C.boxes.forEach((b, bi) => { if (skip.has(bi) || b.mv || b.k === "crumble" || b.k === "spring" || b.k === "ramp") return; if (b.k === "spin") return; const key = b.zone + (b.k === "ice" ? "i" : b.k === "leaf" ? "l" : ""); (byZone[key] = byZone[key] || []).push(b); });
      Object.keys(byZone).forEach((key) => {
        const list = byZone[key]; const zi = parseInt(key, 10); const theme = C.zones[zi].id; const M = mats(zi, theme); const ice = /i$/.test(key); const m = ice ? M.ice : /l$/.test(key) ? M.leaf : M;
        const top = new T.Mesh(mergeBoxes(list, "top", 3.2), m.top), side = new T.Mesh(mergeBoxes(list, "side", 3.2), m.side);
        [top, side].forEach((o) => { o.castShadow = true; o.receiveShadow = true; this.root.add(o); });
      });
      // éléments qui bougent, s'effritent ou rebondissent
      C.boxes.forEach((b, bi) => {
        if (skip.has(bi)) return;
        const theme = C.zones[b.zone].id; const M = mats(b.zone, theme); const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0;
        if (b.k === "spring" && b.look === "bouee") { const g = new T.Group(); const r = Math.min(w, d) / 2; const tor = new T.Mesh(new T.TorusGeometry(r * 0.72, r * 0.3, 10, 22), lam({ map: buoyTex() })); tor.rotation.x = Math.PI / 2; tor.castShadow = true; g.add(tor); const water = new T.Mesh(new T.CircleGeometry(r * 0.45, 18), lam({ color: 0x2ab0e8, transparent: true, opacity: 0.7 })); water.rotation.x = -Math.PI / 2; water.position.y = -0.05; g.add(water); g.position.set((b.x0 + b.x1) / 2, b.y1 - 0.12, (b.z0 + b.z1) / 2); this.root.add(g); this.dyn.mov.push({ b, mesh: g, c: g.position.clone() }); return; }
        // planche inclinée, posée sur son axe et penchée de son angle
        if (b.k === "ramp") { const rp = b.rp; const g = new T.Group(); g.position.set(rp.cx, rp.hc, rp.cz); g.rotation.y = Math.atan2(-rp.uz, rp.ux); const tilt = new T.Group(); g.add(tilt);
          const col = { toits: [0xb5523b, 0x7a3326], chantier: [0xf0b429, 0x6a5a3a], maison: [0xc8956a, 0x8a5a3a], jouets: [0xff6ab0, 0xffd23d], cuisine: [0xd8dde6, 0x9aa4b8], hiver: [0xe8f6ff, 0x9fc8e8] }[b.look] || [0xc49a62, 0x8a6236];
          const pl = new T.Mesh(new T.BoxGeometry(rp.len, rp.th, rp.wid), [lam({ color: col[1] }), lam({ color: col[1] }), lam({ color: col[0] }), lam({ color: col[1] }), lam({ color: col[1] }), lam({ color: col[1] })]); pl.position.y = -rp.th / 2; pl.castShadow = true; pl.receiveShadow = true; tilt.add(pl);
          // lattes ou tuiles pour lire la pente, et des chevrons sur les pentes qui glissent
          const n = Math.max(3, Math.round(rp.len / 0.6)); for (let k = 0; k < n; k++) { const s = new T.Mesh(new T.BoxGeometry(0.06, 0.03, rp.wid * 0.96), lam({ color: col[1] })); s.position.set(-rp.len / 2 + (k + 0.5) * rp.len / n, 0.015, 0); tilt.add(s); }
          if (rp.steep) for (let k = 0; k < 2; k++) { const ch = new T.Mesh(new T.ConeGeometry(0.28, 0.5, 3), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); ch.rotation.z = Math.PI / 2; ch.rotation.x = -Math.PI / 2; ch.position.set(-rp.len * 0.15 + k * rp.len * 0.3, 0.05, 0); tilt.add(ch); }
          tilt.rotation.z = rp.a0; this.root.add(g); (this.dyn.ramps = this.dyn.ramps || []).push({ b, tilt }); return; }
        if (b.k === "spring" && b.look === "secret") { const g = new T.Group(); const base = cyl(0.78, 0.84, 0.3, 0x6a5a8a, 14); base.position.y = 0.15; const cap = cyl(0.6, 0.6, 0.06, 0x9a8ac8, 14); cap.position.y = 0.33; const coil = cyl(0.4, 0.4, 0.05, 0xb8a8e8, 12); coil.position.y = 0.36; g.add(base, coil, cap); g.position.set((b.x0 + b.x1) / 2, b.y0, (b.z0 + b.z1) / 2); g.userData = { cap, coil, t: 9, b }; this.root.add(g); this.dyn.spr.push(g); return; }
        if (b.k === "spin") { const g = gear(Math.min(w, d) / 2, h, theme === 11 ? 0xffc21a : 0x9aa4b8); g.position.set((b.x0 + b.x1) / 2, b.y0, (b.z0 + b.z1) / 2); this.root.add(g); this.dyn.spin.push({ g, b }); return; }
        if (b.k === "spring") { const g = new T.Group(); const base = cyl(0.8, 0.9, 0.14, 0xe8453c, 18); base.position.y = 0.07; const coil = cyl(0.5, 0.5, 0.1, 0xffffff, 16); coil.position.y = 0.18; const cap = cyl(0.62, 0.62, 0.08, 0xffd23d, 18, { emissive: 0x553b00 }); cap.position.y = 0.24; g.add(base, coil, cap); g.position.set((b.x0 + b.x1) / 2, b.y0, (b.z0 + b.z1) / 2); g.userData = { cap, coil, t: 9, b }; this.root.add(g); this.dyn.spr.push(g); return; }
        if (!b.mv && b.k !== "crumble") return;
        const kind = b.k === "crumble" ? M.crumble : M.mover; const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), [kind.side, kind.side, kind.top, kind.side, kind.side, kind.side]); mesh.castShadow = true; mesh.receiveShadow = true; mesh.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); this.root.add(mesh);
        if (b.mv) this.dyn.mov.push({ b, mesh, c: mesh.position.clone() }); else this.dyn.cru.push({ b, mesh, c: mesh.position.clone() });
      });
      // raccourcis secrets, un petit cristal qui scintille au bord de la plateforme de départ est le seul indice
      this.dyn.gems = []; (C.secrets || []).forEach((sc) => { const gm = new T.Mesh(new T.OctahedronGeometry(0.22, 0), lam({ color: 0xc8a8ff, emissive: 0x6a3ab8 })); gm.position.set(sc.x, sc.y + 0.45, sc.z); this.root.add(gm); this.dyn.gems.push(gm); });
      // stalactites au-dessus des plaques de glace
      (C.drops || []).forEach((d) => { const g = new T.Group(); const ice = new T.Mesh(new T.ConeGeometry(d.r, 1.8, 7), lam({ color: 0xcdefff, emissive: 0x2a5a80, transparent: true, opacity: 0.9 })); ice.rotation.x = Math.PI; ice.position.y = 0.9; g.add(ice); const sh = new T.Mesh(new T.CircleGeometry(d.r * 1.3, 14), new T.MeshBasicMaterial({ color: 0x2a4a8a, transparent: true, opacity: 0, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(d.x, d.y + 0.03, d.z); this.root.add(sh); g.position.set(d.x, d.y + d.h, d.z); this.root.add(g); this.dyn.drops.push({ g, d, sh }); });
      // barres tournantes
      (C.sweeps || []).forEach((s) => { const g = new T.Group(); const bar = new T.Mesh(new T.BoxGeometry(s.len * 2, 0.5, s.th * 2), lam({ map: barTex() })); bar.position.y = 0.3; bar.castShadow = true; const hub = cyl(0.45, 0.55, 0.7, 0xffd23d, 12); hub.position.y = 0.35; g.add(bar, hub); g.position.set(s.x, s.y, s.z); g.userData = { s, bar }; this.root.add(g); this.dyn.sw.push(g); const map = bar.material.map; map.repeat.set(s.len * 1.2, 1); });
      // drapeaux, repères de zone et sommet
      const flag = (b, color) => { const g = new T.Group(); const pole = cyl(0.05, 0.05, 3, 0xdddddd, 5); pole.position.y = 1.5; const cloth = new T.Mesh(new T.PlaneGeometry(1.3, 0.8), new T.MeshBasicMaterial({ color, side: T.DoubleSide })); cloth.position.set(0.7, 2.6, 0); g.add(pole, cloth); g.position.set(((b.x0 + b.x1) / 2) + (b.x1 - b.x0) * 0.3, b.y1, ((b.z0 + b.z1) / 2) + (b.z1 - b.z0) * 0.3); g.userData = { cloth }; this.root.add(g); return g; };
      (C.cps || []).forEach((bi) => { this.dyn.flags[bi] = flag(C.boxes[bi], 0x4ad068); });
      C.zones.forEach((z, zi) => { const b = C.boxes[z.rest]; if (!b) return; const lab = label(z.name, "#ffffff"); lab.position.set((b.x0 + b.x1) / 2, b.y1 + 5.5, (b.z0 + b.z1) / 2); this.root.add(lab); const th = THEMES[z.id]; const disc = new T.Mesh(new T.CircleGeometry(2.6, 28), new T.MeshBasicMaterial({ color: th.accent, transparent: true, opacity: 0.55, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.set((b.x0 + b.x1) / 2, b.y1 + 0.03, (b.z0 + b.z1) / 2); this.root.add(disc); });
      const sb = C.boxes[C.summit]; const sg = new T.Group(); const pole = cyl(0.14, 0.14, 8, 0xffffff, 8); pole.position.y = 4; const fl = new T.Mesh(new T.PlaneGeometry(3.4, 2), new T.MeshBasicMaterial({ color: 0xffd23d, side: T.DoubleSide })); fl.position.set(1.8, 7, 0); const beam = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 120, 16, 1, true), new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); beam.position.y = 60; sg.add(pole, fl, beam); sg.position.set((sb.x0 + sb.x1) / 2, sb.y1, (sb.z0 + sb.z1) / 2); this.root.add(sg); this.summitFlag = fl; const sl = label("Sommet", "#ffe14d", 1.6); sl.position.set(sg.position.x, sb.y1 + 10.5, sg.position.z); this.root.add(sl);
      const st = C.boxes[C.startBox]; const dep = label("Départ", "#9be3ff", 1.2); dep.position.set((st.x0 + st.x1) / 2, st.y1 + 4.6, (st.z0 + st.z1) / 2); this.root.add(dep);
      // décor lointain par monde, le gros bloc central a été retiré pour que le parcours flotte librement
      let courseR = 0; C.boxes.forEach((b) => { for (const x of [b.x0, b.x1]) for (const zz of [b.z0, b.z1]) courseR = Math.max(courseR, Math.hypot(x, zz)); });
      C.zones.forEach((z, zi) => {
        const th = THEMES[z.id]; const y0 = z.y0 - 2, y1 = (zi + 1 < C.zones.length ? C.zones[zi + 1].y0 : z.y1) + 1;
        const g = new T.Group(); const rr = (() => { let a = (zi + 3) * 99991; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
        if (P3 && P3.ok() && P3.part) { buildFar(g, zi, rr, z.y0, y1, z.id, P3, false); if (z.id === 2) DECOR[0](g, zi, rr, z.y0, y1); if (z.id === 8) DECOR[7](g, zi, rr, z.y0, y1); } else DECOR[FALLBACK[z.id] != null ? FALLBACK[z.id] : 5](g, zi, rr, z.y0, y1);
        clearCourse(g, courseR + 32);
        this.root.add(g); this.decor.push({ g, z, id: z.id, zi });
      });
      // étoiles pour les mondes de nuit
      const sp = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) { const a = R() * TAU, b = R() * Math.PI - Math.PI / 2, r = 250; sp[i * 3] = Math.cos(a) * Math.cos(b) * r; sp[i * 3 + 1] = Math.sin(b) * r + 60; sp[i * 3 + 2] = Math.sin(a) * Math.cos(b) * r; } const sgm = new T.BufferGeometry(); sgm.setAttribute("position", new T.BufferAttribute(sp, 3)); this.stars = new T.Points(sgm, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(this.stars);
      // particules d'ambiance autour de la caméra : feuilles, poussière, étincelles, neige, vermicelles
      { const n = 400; const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = (R() - 0.5) * 44; const gm = new T.BufferGeometry(); gm.setAttribute("position", new T.BufferAttribute(pos, 3)); gm.setAttribute("color", new T.BufferAttribute(col, 3)); gm.setDrawRange(0, 0);
        const sprite = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g2 = c.getContext("2d"); const gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g2.fillStyle = gr; g2.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
        this.dust = new T.Points(gm, new T.PointsMaterial({ size: 0.2, map: sprite, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true })); this.dust.frustumCulled = false; this.dust.renderOrder = 5; this.dust.zid = -1; this.dust.ph = new Float32Array(n); for (let i = 0; i < n; i++) this.dust.ph[i] = R() * TAU; scene.add(this.dust); }
      // ciel et lumières
      this.sky = new T.Mesh(new T.SphereGeometry(300, 20, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C3(0x5aa7e6) }, bot: { value: C3(0xcfe6f5) } }, vertexShader: "varying float h; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); h=normalize(position).y; gl_Position=projectionMatrix*p; }", fragmentShader: "uniform vec3 top; uniform vec3 bot; varying float h; void main(){ float k=smoothstep(-0.15,0.7,h); gl_FragColor=vec4(mix(bot,top,k),1.0); }" })); this.sky.renderOrder = -10; scene.add(this.sky);
      this.hemi = new T.HemisphereLight(0xd8ecff, 0x9a8f80, 0.95); scene.add(this.hemi);
      this.sun = new T.DirectionalLight(0xfff1d0, 0.9); this.sun.position.set(30, 60, 20); scene.add(this.sun); scene.add(this.sun.target);
      if (this.q !== "low") { this.sun.castShadow = true; const m = this.q === "high" ? 2048 : 1024; this.sun.shadow.mapSize.set(m, m); const c = this.sun.shadow.camera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 5; c.far = 140; this.sun.shadow.bias = -0.0006; }
      scene.fog = new T.Fog(0xcfe6f5, 40, 190); this.cur = { top: C3(0x5aa7e6), bot: C3(0xcfe6f5), hem: C3(0xd8ecff), grd: C3(0x9a8f80), sun: C3(0xfff1d0), stars: 0 };
      this.setAltitude(0, 1);
    }
    // palette selon l'altitude, avec un fondu à l'entrée de chaque monde
    setAltitude(y, dt) {
      const C = this.C; let zi = 0; for (let i = 0; i < C.zones.length; i++) if (y >= C.zones[i].y0 - 3) zi = i; const z = C.zones[zi]; const th = THEMES[z.id];
      let top = C3(th.sky[0]), bot = C3(th.sky[1]), hem = C3(th.hemi[0]), grd = C3(th.hemi[1]), sun = C3(th.sun), stars = th.stars ? 1 : 0;
      if (zi > 0) { const pz = THEMES[C.zones[zi - 1].id]; const k = Math.max(0, Math.min(1, (y - (z.y0 - 3)) / 12)); if (k < 1) { top = C3(pz.sky[0]).lerp(top, k); bot = C3(pz.sky[1]).lerp(bot, k); hem = C3(pz.hemi[0]).lerp(hem, k); grd = C3(pz.hemi[1]).lerp(grd, k); sun = C3(pz.sun).lerp(sun, k); if (pz.stars) stars = 1 - k; else if (th.stars) stars = k; } }
      const f = Math.min(1, (dt || 0.016) * 3); const c = this.cur; c.top.lerp(top, f); c.bot.lerp(bot, f); c.hem.lerp(hem, f); c.grd.lerp(grd, f); c.sun.lerp(sun, f); c.stars += (stars - c.stars) * f;
      this.sky.material.uniforms.top.value.copy(c.top); this.sky.material.uniforms.bot.value.copy(c.bot); this.scene.fog.color.copy(c.bot); this.hemi.color.copy(c.hem); this.hemi.groundColor.copy(c.grd); this.sun.color.copy(c.sun); this.stars.material.opacity = c.stars; this.zone = zi;
      // brume propre à chaque univers, et intensité du soleil
      const fn = th.fogN || 40, ff = th.fogF || 190; this.scene.fog.near += (fn - this.scene.fog.near) * f; this.scene.fog.far += (ff - this.scene.fog.far) * f; this.sun.intensity += ((th.sunI || 0.9) - this.sun.intensity) * f;
      if (this.dust && this.dust.zid !== z.id) this.setDust(z.id);
    }
    setDust(zid) {
      const d = THEMES[zid].dust; const gm = this.dust.geometry; const col = gm.attributes.color.array; const n = Math.min(400, d.n); const c = new T.Color();
      for (let i = 0; i < n; i++) { c.set(d.c[i % d.c.length]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } gm.attributes.color.needsUpdate = true; gm.setDrawRange(0, n);
      this.dust.material.size = d.sz; this.dust.material.blending = d.glow ? T.AdditiveBlending : T.NormalBlending; this.dust.material.opacity = d.soft ? 0.45 : 0.85; this.dust.material.needsUpdate = true; this.dust.zid = zid; this.dust.cfg = d;
    }
    // objets entre la caméra et le joueur, ils deviennent transparents pour ne jamais cacher le personnage
    fade(cam, head, dt) {
      this._fadeT = (this._fadeT || 0) + (dt || 0.016); if (this._fadeT < 0.08) return; this._fadeT = 0;
      const dx = head.x - cam.x, dy = head.y - cam.y, dz = head.z - cam.z; const len = Math.hypot(dx, dy, dz); if (len < 0.5) return;
      const ray = this._ray || (this._ray = new T.Ray()); ray.origin.set(cam.x, cam.y, cam.z); ray.direction.set(dx / len, dy / len, dz / len);
      const hit = this._hit || (this._hit = new T.Vector3()); const mid = { x: (cam.x + head.x) / 2, y: (cam.y + head.y) / 2, z: (cam.z + head.z) / 2 };
      for (const e of this.objs) {
        if (!e.g.visible) { if (e.faded) this._setFade(e, false); continue; }
        if (!e.bb) { e.bb = new T.Box3().setFromObject(e.g); e.bc = e.bb.getCenter(new T.Vector3()); e.br = e.bb.getSize(new T.Vector3()).length() / 2; }
        const far = Math.hypot(e.bc.x - mid.x, e.bc.y - mid.y, e.bc.z - mid.z) > e.br + len / 2 + 0.5; let want = false;
        if (!far && (ray.intersectBox(e.bb, hit) || e.bb.containsPoint(ray.origin))) { const rc = this._rc || (this._rc = new T.Raycaster()); rc.ray.copy(ray); rc.near = 0; rc.far = len - 0.7; want = rc.intersectObject(e.g, true).some((h) => h.object.isMesh && !h.object.userData.noFade); }
        if (want !== !!e.faded) this._setFade(e, want);
      }
    }
    _setFade(e, on) {
      e.faded = on; const FM = this._fm || (this._fm = new Map());
      const fadeOf = (m) => { let f = FM.get(m); if (!f) { f = m.clone(); f.transparent = true; f.opacity = 0.28; f.depthWrite = false; FM.set(m, f); } return f; };
      e.g.traverse((o) => { if (!o.isMesh) return; if (on) { if (!o.userData.om) o.userData.om = o.material; o.material = Array.isArray(o.userData.om) ? o.userData.om.map(fadeOf) : fadeOf(o.userData.om); o.castShadow = false; } else if (o.userData.om) { o.material = o.userData.om; o.castShadow = this.q === "high"; } });
    }
    flagDone(bi) { const f = this.dyn.flags[bi]; if (f) f.userData.cloth.material.color.set(0xffd23d); }
    squash(i) { const g = this.dyn.spr.find((s) => s.userData.b.i === i); if (g) g.userData.t = 0; this.dyn.osq.forEach((q) => { if (q.i === i) q.t = 0; }); }
    // follow : position du joueur pour la lumière et le ciel
    update(t, cr, dt, focus, camPos) {
      this.t = t; const D = this.dyn;
      // objets clignotants : ils vacillent juste avant de disparaître
      if (D.blink) for (const k of D.blink) { const q = (((t / k.bl.per) + k.bl.ph) % 1 + 1) % 1; const on = q < k.bl.on; const warn = on && q > k.bl.on - 0.14; k.g.visible = on ? (!warn || Math.floor(t * 14) % 2 === 0) : false; }
      for (const m of D.mov) { const o = window.VgSim.movOff(m.b.mv, t); m.mesh.position.set(m.c.x + o[0], m.c.y + o[1], m.c.z + o[2]); }
      for (const c of D.cru) {
        const e = cr && cr[c.b.i]; let off = 0, vis = true, sh = 0;
        if (e) { const tt = t - e.t0; if (tt < c.b.cr.delay) { sh = (tt / c.b.cr.delay); } else if (tt < c.b.cr.delay + c.b.cr.back) { const f = tt - c.b.cr.delay; off = -f * f * 14; vis = f < 0.8; } }
        c.mesh.visible = vis; c.mesh.position.set(c.c.x + (sh ? Math.sin(t * 60) * 0.05 * sh : 0), c.c.y + off, c.c.z + (sh ? Math.cos(t * 55) * 0.05 * sh : 0)); c.mesh.rotation.z = off ? off * 0.02 : 0;
        const mat = c.mesh.material && c.mesh.material[2]; if (mat && mat.color) mat.color.setRGB(1, 1 - sh * 0.35, 1 - sh * 0.5);
      }
      for (const q of D.osq) { q.t += dt; const k = Math.max(0, 1 - q.t / 0.45), w = k * Math.cos(q.t * 26); if (q.dip) q.tgt.position.y = q.y0 - q.amp * w; else q.tgt.scale.y = 1 - q.amp * w; }
      for (const b of D.belts) { b.map.offset.x -= 2.3 * dt / 1.9; }
      if (focus && (this._lod = (this._lod || 0) + dt) > 0.3) { this._lod = 0; for (const e of this.objs) { if (e.o.bl) continue; const dx = e.o.px - focus.x, dy = (e.o.py - focus.y) * 1.25, dz = e.o.pz - focus.z; e.g.visible = dx * dx + dy * dy + dz * dz < 140 * 140; } }
      for (const sp of D.spin) sp.g.rotation.y = -sp.b.spin * t;
      if (D.ramps) for (const r of D.ramps) if (r.b.rp.oa) r.tilt.rotation.z = VgSim.rampA(r.b.rp, t);
      if (D.gems) for (const gm of D.gems) { gm.rotation.y = t * 1.4; gm.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 5); }
      for (const q of D.drops) { const k = VgSim.dropState(q.d, t); const y = VgSim.dropY(q.d, t); q.g.visible = !(k > 0.98); if (y == null) { q.g.position.y = q.d.y + q.d.h + (k > 0.5 ? Math.sin(t * 50) * 0.04 : 0); q.sh.material.opacity = k > 0.5 ? 0.35 : 0; } else { q.g.position.y = y; q.sh.material.opacity = 0.55; } }
      for (const s of D.sw) { s.rotation.y = -(s.userData.s.w * t + s.userData.s.ph); }
      for (const g of D.spr) { const u = g.userData; u.t += dt; const k = Math.max(0, 1 - u.t / 0.35); const sq = 1 - 0.55 * k * Math.sin(u.t * 30 + 1); u.cap.scale.y = Math.max(0.3, sq); u.cap.position.y = 0.24 + (1 - sq) * -0.06 + (u.t < 0.35 ? 0.18 * Math.sin(u.t * 9) : 0); u.coil.scale.y = u.t < 0.35 ? 1 + 3 * Math.sin(u.t * 9) : 1; }
      for (const d of this.decor) { const g = d.g; g.visible = Math.abs(d.zi - (this.zone || 0)) <= 1; if (g.userData.bob) g.userData.bob.forEach(([o, y, ph]) => { o.position.y = y + Math.sin(t * 0.5 + ph) * 0.6; }); if (g.userData.spin) g.userData.spin.forEach(([o, w]) => { o.rotation.z += w * dt; }); if (g.userData.wheel) { g.userData.wheel.rotation.z += dt * 0.12; g.userData.wheel.children.forEach((c) => { if (c.userData.gond) c.rotation.z = -g.userData.wheel.rotation.z; }); } if (g.userData.floaters) g.userData.floaters.forEach((o, i) => { o.rotation.y += dt * 0.3; o.position.y += Math.sin(t * 0.7 + i) * dt * 0.4; }); if (g.userData.hands) { g.userData.hands.forEach((h, i) => { h.rotation.z = -(t * (i ? 0.02 : 0.2)); }); } }
      if (this.summitFlag) this.summitFlag.rotation.y = Math.sin(t * 2) * 0.4;
      if (this.dust && this.dust.cfg && (camPos || focus)) { const d = this.dust.cfg; const cp = camPos || focus; const pa = this.dust.geometry.attributes.position; const a = pa.array; const n = this.dust.geometry.drawRange.count; const H = 22;
        for (let i = 0; i < n; i++) { const ph = this.dust.ph[i]; let x = a[i * 3] + (d.v[0] + Math.sin(t * 0.9 + ph) * d.sway) * dt, y = a[i * 3 + 1] + (d.v[1] + Math.cos(t * 0.7 + ph * 1.3) * d.sway * 0.3) * dt, z = a[i * 3 + 2] + (d.v[2] + Math.cos(t * 0.8 + ph) * d.sway) * dt;
          const rx = x - cp.x, ry = y - cp.y, rz = z - cp.z; if (rx > H) x -= 2 * H; else if (rx < -H) x += 2 * H; if (ry > H) y -= 2 * H; else if (ry < -H) y += 2 * H; if (rz > H) z -= 2 * H; else if (rz < -H) z += 2 * H; a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; }
        pa.needsUpdate = true; }
      if (focus) { this.sun.position.set(focus.x + 28, focus.y + 55, focus.z + 18); this.sun.target.position.set(focus.x, focus.y, focus.z); this.sun.target.updateMatrixWorld(); this.sky.position.copy(camPos || focus); this.stars.position.copy(camPos || focus); }
    }
    dispose() { if (this.dust) this.scene.remove(this.dust); this.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); [this.sky, this.hemi, this.sun, this.sun.target, this.stars].forEach((o) => this.scene.remove(o)); this.scene.fog = null; }
  }
  api.CourseView = CourseView; api.label = label;
})();
