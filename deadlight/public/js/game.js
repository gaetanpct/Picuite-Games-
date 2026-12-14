// ============================================================
// DEADLIGHT — Interface de jeu, pilotage, caméra, affichage et lien avec le serveur
// ============================================================
(function () {
  const { el, $, store } = Kit;
  const T = THREE, S = DLSim, Ar = DLArenas, Rules = DLRules, Net = DLNet, B = DLBike, SC = DLScene;
  const COLORS = [
    { name: "Cyan", hex: "#18e6ff" }, { name: "Rose", hex: "#ff2ea8" }, { name: "Vert", hex: "#4dff6a" }, { name: "Orange", hex: "#ff8a1f" },
    { name: "Violet", hex: "#a35bff" }, { name: "Jaune", hex: "#ffe53d" }, { name: "Rouge", hex: "#ff3b3b" }, { name: "Blanc", hex: "#e8f0ff" },
  ];
  const LEVELS = Rules.LEVELS;
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0 && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent));
  if (isTouch) document.documentElement.classList.add("touch");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const G = {
    cl: null, round: null, ar: null, mineId: null, quality: store.get("dl.quality", isTouch ? "medium" : "high"), keys: { l: false, r: false }, latchJ: false, latchB: false, touchS: 0,
    bikes: [], trails: [], disp: [], scene: null, arenaObj: null, fx: null, cam: { x: 0, y: 8, z: 0, yaw: 0, fov: 62, init: false }, shake: 0,
    alive: [], scores: [], feed: [], phase: "none", spec: -1, endShown: false, lastBanner: -9, over: null, sndOn: store.get("dl.snd", "1") !== "0", vol: +store.get("dl.vol", "0.7"),
    last: 0, started: false, deadMine: false, pingAt: 0,
  };
  let R = null, canvas, hud;
  window.__dl = G; // lecture seule pour les tests automatiques

  // ---------- sons, par synthèse ----------
  const SND = { ctx: null, eng: null, ensure() { if (!G.sndOn) return null; try { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === "suspended") this.ctx.resume(); return this.ctx; } catch (e) { return null; } } };
  function tone(f, d, type, v, delay, slide) {
    const c = SND.ensure(); if (!c) return; const t0 = c.currentTime + (delay || 0); const o = c.createOscillator(), g = c.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    const vv = (v || 0.1) * G.vol; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vv), t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + d + 0.05);
  }
  function noise(d, v, lp) {
    const c = SND.ensure(); if (!c) return; const n = Math.floor(c.sampleRate * d); const b = c.createBuffer(1, n, c.sampleRate); const a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
    const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = (v || 0.2) * G.vol; const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp || 1400; s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  }
  const sfx = {
    beep(hi) { tone(hi ? 880 : 440, hi ? 0.35 : 0.16, "square", 0.08); }, jump() { tone(220, 0.25, "triangle", 0.12, 0, 640); }, land() { noise(0.12, 0.12, 600); }, boost() { tone(180, 0.7, "sawtooth", 0.1, 0, 900); noise(0.5, 0.1, 3000); },
    boom() { noise(0.9, 0.5, 900); tone(120, 0.6, "sawtooth", 0.18, 0, 30); }, win() { [520, 660, 880, 1040].forEach((f, i) => tone(f, 0.18, "triangle", 0.1, i * 0.1)); }, lose() { tone(300, 0.4, "sawtooth", 0.08, 0, 100); }, warn() { tone(660, 0.08, "square", 0.06); },
  };
  function engine(on, sp) {
    const c = SND.ensure(); if (!c) return;
    if (!SND.eng) { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 520; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(c.destination); o.start(); o2.start(); SND.eng = { o, o2, g, f }; }
    const e = SND.eng; const t = c.currentTime; e.g.gain.setTargetAtTime(on && G.sndOn ? 0.05 * G.vol : 0, t, 0.08); e.o.frequency.setTargetAtTime(52 + sp * 2.6, t, 0.08); e.o2.frequency.setTargetAtTime(26 + sp * 1.3, t, 0.08); e.f.frequency.setTargetAtTime(380 + sp * 18, t, 0.1);
  }

  // ---------- écran ----------
  function buildGame() {
    const sc = $("#screen-game"); sc.innerHTML = "";
    canvas = el("canvas", { id: "dl-canvas" }); sc.appendChild(canvas);
    hud = el("div", { class: "dl-hud" });
    hud.innerHTML = `<div class="dl-board" id="dl-board"></div>
      <div class="dl-top"><div class="dl-pill" id="dl-round"></div></div>
      <div class="dl-feed" id="dl-feed"></div>
      <div class="dl-btns"><button class="dl-btn" id="dl-snd" title="Son">🔊</button><button class="dl-btn" id="dl-menu" title="Menu">⚙️</button></div>
      <div class="dl-banner" id="dl-banner"></div><div class="dl-warn" id="dl-warn">Tu es bloqué, bouge vite</div>
      <div class="dl-gauges"><div class="dl-g ready" id="dl-gj">SAUT<i><s></s></i></div><div class="dl-g boost ready" id="dl-gb">BOOST<i><s></s></i></div></div>
      <div class="dl-touch" id="dl-touch"><div id="dl-tl">◀</div><div id="dl-tr">▶</div></div><div class="dl-tbtn j" id="dl-tj">SAUT</div><div class="dl-tbtn b" id="dl-tb">BOOST</div>
      <div class="dl-keys" id="dl-keys">Flèches pour tourner · Espace pour sauter · Maj pour le boost</div>
      <div class="dl-ov" id="dl-end"></div><div class="dl-ov" id="dl-over"></div><div class="dl-ov" id="dl-pause"></div>`;
    sc.appendChild(hud);
    $("#dl-snd").onclick = () => { G.sndOn = !G.sndOn; store.set("dl.snd", G.sndOn ? "1" : "0"); $("#dl-snd").textContent = G.sndOn ? "🔊" : "🔇"; engine(false, 0); if (G.sndOn) sfx.beep(true); };
    $("#dl-snd").textContent = G.sndOn ? "🔊" : "🔇"; $("#dl-menu").onclick = openPause;
    bindInput();
  }
  function initRender() {
    if (R) return true; let renderer;
    try { renderer = PicuiteGL.create(T, canvas, G.quality === "low" ? "low" : "high"); } catch (e) { return false; }
    renderer.setClearColor(0x03050f, 1); if (T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene(); scene.fog = new T.FogExp2(0x07112b, 0.0042);
    scene.add(new T.AmbientLight(0xffffff, 0.34)); const dl = new T.DirectionalLight(0xbfd8ff, 0.55); dl.position.set(0.4, 1, 0.6); scene.add(dl);
    const cam = new T.PerspectiveCamera(62, 1, 0.3, 1200);
    R = { renderer, scene, cam }; G.scene = scene; PicuiteGL.watch(canvas, () => resize()); window.addEventListener("resize", resize); resize();
    G.last = performance.now(); if (G.round) buildArena(); frame(); return true;
  }
  function resize() { if (!R) return; const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight; const pr = Math.min(window.devicePixelRatio || 1, G.quality === "high" ? 1.75 : G.quality === "medium" ? 1.25 : 1); R.renderer.setPixelRatio(pr); R.renderer.setSize(w, h, false); R.cam.aspect = w / h; R.cam.updateProjectionMatrix(); }

  // ---------- entrées ----------
  function bindInput() {
    const down = (e) => {
      if (document.body.dataset.screen !== "game") return; const k = e.key;
      if (k === "ArrowLeft" || k === "q" || k === "Q" || k === "a" || k === "A") { G.keys.l = true; e.preventDefault(); }
      else if (k === "ArrowRight" || k === "d" || k === "D") { G.keys.r = true; e.preventDefault(); }
      else if (k === " " || k === "ArrowUp" || k === "z" || k === "Z" || k === "w" || k === "W") { if (!e.repeat) { G.latchJ = true; if (G.deadMine) cycleSpec(); } e.preventDefault(); }
      else if (k === "Shift" || k === "b" || k === "B" || k === "ArrowDown") { if (!e.repeat) G.latchB = true; e.preventDefault(); }
      SND.ensure();
    };
    const up = (e) => { const k = e.key; if (k === "ArrowLeft" || k === "q" || k === "Q" || k === "a" || k === "A") G.keys.l = false; else if (k === "ArrowRight" || k === "d" || k === "D") G.keys.r = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", () => { G.keys.l = G.keys.r = false; });
    const hold = (id, v) => { const n = $(id); if (!n) return; const on = (e) => { e.preventDefault(); G.touchS = v; SND.ensure(); }; const off = (e) => { e.preventDefault(); if (G.touchS === v) G.touchS = 0; }; n.addEventListener("pointerdown", on); n.addEventListener("pointerup", off); n.addEventListener("pointercancel", off); n.addEventListener("pointerleave", off); };
    hold("#dl-tl", -1); hold("#dl-tr", 1);
    const tap = (id, f) => { const n = $(id); if (n) n.addEventListener("pointerdown", (e) => { e.preventDefault(); f(); SND.ensure(); }); };
    tap("#dl-tj", () => { G.latchJ = true; if (G.deadMine) cycleSpec(); }); tap("#dl-tb", () => { G.latchB = true; });
  }
  // le code de direction pour un pas, consommé une seule fois pour le saut et le boost
  function getCode() {
    const s = (G.keys.r ? 1 : 0) - (G.keys.l ? 1 : 0) || G.touchS; const j = G.latchJ, b = G.latchB; G.latchJ = false; G.latchB = false;
    if (G.phaseNow !== "play") return S.code(s, false, false);
    return S.code(s, j, b);
  }

  // ---------- réseau ----------
  function attach() {
    const s = Kit.socket; if (!s || s.__dl) return; s.__dl = true;
    s.on("dl:round", onRound); s.on("dl:snap", (d) => { if (G.cl) G.cl.onSnap(d); onSnapUI(d); });
    s.on("dl:pong", (d) => { if (G.cl) G.cl.onPong(d); }); s.on("dl:trails", (d) => { if (G.cl) G.cl.setTrails(d); });
    s.on("dl:end", showEnd); s.on("dl:over", (d) => { G.over = d; setTimeout(() => showOver(d), 1600); });
    s.on("room:lobbyAgain", () => leaveGame());
    s.emit("dl:hello");
  }
  function ensureClient() {
    if (G.cl) return;
    G.cl = new Net.Client({ now: () => performance.now() + 1e6, emit: (ev, d) => { if (Kit.socket) Kit.socket.emit(ev, d); } });
    for (let k = 0; k < 6; k++) setTimeout(() => G.cl && G.cl.ping(), k * 120);
  }
  function onRound(r) {
    const me = Kit.me(); G.mineId = me ? me.id : null; ensureClient(); G.round = r; G.ar = Ar.byId(r.arena); G.endShown = false; $("#dl-end").classList.remove("show"); $("#dl-over").classList.remove("show");
    G.cl.reset(r, G.mineId); G.deadMine = false; G.spec = -1; G.alive = r.players.map(() => true); G.scores = r.scores.slice(); G.feed = []; $("#dl-feed").innerHTML = ""; G.lastBanner = -9;
    buildArena(); G.cam.init = false; G.cdN = 4; G.phaseNow = "intro"; G.wasAir = false; G.wasBoost = false;
    banner(G.ar.name, "Manche " + (r.i + 1) + " sur " + r.total + (r.double ? ", points doubles" : ""), 2200);
    renderBoard(); $("#dl-round").innerHTML = `Manche <b>${r.i + 1}</b> sur <b>${r.total}</b>`;
  }
  function buildArena() {
    if (!R) return; disposeArena();
    const ar = G.ar; G.arenaObj = SC.build(ar, G.quality); R.scene.add(G.arenaObj.group); R.scene.fog.color.setHex(ar.pal.fog); R.renderer.setClearColor(ar.pal.sky, 1); R.scene.fog.density = G.quality === "low" ? 0.0058 : 0.0042;
    G.fx = new B.FX(R.scene);
    G.bikes = G.round.players.map((p) => new B.Bike(R.scene, COLORS[p.color % 8].hex)); G.trails = G.round.players.map((p) => new B.Trail(R.scene, COLORS[p.color % 8].hex)); G.disp = G.round.players.map(() => null);
  }
  function disposeArena() {
    if (!R) return; if (G.arenaObj) { R.scene.remove(G.arenaObj.group); SC.dispose(G.arenaObj); G.arenaObj = null; }
    G.bikes.forEach((b) => b.dispose(R.scene)); G.trails.forEach((t) => t.dispose(R.scene)); G.bikes = []; G.trails = []; if (G.fx) { G.fx.dispose(); G.fx = null; }
  }
  function leaveGame() { disposeArena(); G.round = null; G.cl = null; G.over = null; engine(false, 0); $("#dl-end").classList.remove("show"); $("#dl-over").classList.remove("show"); }

  // ---------- événements ----------
  function onSnapUI(sn) {
    if (!G.round) return;
    sn.b.forEach((b, i) => { G.alive[i] = !!(b[S.FIELDS.length] & 2); });
    G.cl.events.splice(0).forEach(onEvent); renderBoardLight();
  }
  function nameOf(i) { const p = G.round.players[i]; return p ? p.name : "?"; }
  function colOf(i) { const p = G.round.players[i]; return p ? COLORS[p.color % 8].hex : "#fff"; }
  function onEvent(e) {
    if (e.e !== "die") return;
    (G.log = G.log || []).push([G.round.i, e.i, e.tk, e.why, e.by]);
    if (G.fx) G.fx.burst(e.x, e.y, e.z, colOf(e.i), 70, 20);
    const m = G.cl.mine; const d = G.disp[e.i]; void d;
    const near = G.disp[m] ? Math.hypot(G.disp[m].x - e.x, G.disp[m].z - e.z) : 99; if (near < 90) { sfx.boom(); G.shake = Math.max(G.shake, near < 25 ? 1 : 0.4); }
    let t; if (e.why === "stuck") t = nameOf(e.i) + " a explosé contre un mur"; else if (e.by === e.i) t = nameOf(e.i) + " a percuté sa propre traînée"; else t = nameOf(e.i) + " a touché la traînée de " + nameOf(e.by);
    feed(t, colOf(e.i));
    if (e.i === m) { G.deadMine = true; G.spec = -1; sfx.lose(); banner("Éliminé", e.why === "stuck" ? "Bloqué contre un mur" : "Tu as touché une traînée", 1800); cycleSpec(true); }
    else if (G.deadMine && G.spec === e.i) cycleSpec(true);
  }
  function feed(t, c) { const f = $("#dl-feed"); const d = el("div", { text: t }); d.style.borderRightColor = c; f.appendChild(d); while (f.children.length > 5) f.removeChild(f.firstChild); setTimeout(() => d.remove(), 5200); }
  function banner(t, sub, ms) { const b = $("#dl-banner"); b.innerHTML = esc(t) + (sub ? `<small>${esc(sub)}</small>` : ""); b.classList.remove("show", "hold"); void b.offsetWidth; if (ms < 0) b.classList.add("hold"); else { b.style.animationDuration = (ms || 900) / 1000 + "s"; b.classList.add("show"); } }
  function cycleSpec(auto) {
    const alive = G.round.players.map((p, i) => i).filter((i) => G.alive[i] && i !== G.cl.mine); if (!alive.length) { G.spec = -1; return; }
    const k = alive.indexOf(G.spec); G.spec = alive[(k + 1) % alive.length]; if (!auto) sfx.beep(false);
  }
  function renderBoard() {
    const r = G.round; if (!r) return; const b = $("#dl-board"); b.innerHTML = "";
    r.players.forEach((p, i) => { const d = el("div", { class: "dl-row" + (p.id === G.mineId ? " me" : "") + (G.alive[i] ? "" : " dead"), "data-i": i }); d.style.borderLeftColor = COLORS[p.color % 8].hex; d.innerHTML = `<span class="nm">${esc(p.name)}</span><span class="sc">${G.scores[i] || 0}</span>`; b.appendChild(d); });
  }
  function renderBoardLight() { const b = $("#dl-board"); if (!b || !G.round) return; Array.from(b.children).forEach((d) => { const i = +d.dataset.i; d.classList.toggle("dead", !G.alive[i]); }); }

  // ---------- fin de manche et de partie ----------
  function table(rows, cols) {
    return `<table><tr><th></th>${cols.map((c) => `<th style="text-align:right">${c[0]}</th>`).join("")}</tr>` + rows.map((r) => { const p = G.round.players.find((x) => x.id === r.id); const hex = p ? COLORS[p.color % 8].hex : "#fff"; return `<tr><td><span class="dot" style="background:${hex}"></span>${r.place}. ${esc(r.name)}</td>${cols.map((c) => `<td class="n">${c[1](r)}</td>`).join("")}</tr>`; }).join("") + "</table>";
  }
  function showEnd(e) {
    if (!G.round || G.endShown || G.over) return; G.endShown = true; G.phaseNow = "end"; const winner = e.res.find((r) => r.place === 1);
    const tot = {}; e.standings.forEach((r) => { tot[r.id] = r; }); e.standings.forEach((r) => { const i = G.round.players.findIndex((p) => p.id === r.id); if (i >= 0) G.scores[i] = r.pts; }); renderBoard();
    const mine = e.res.find((r) => r.id === G.mineId); const won = mine && mine.place === 1;
    setTimeout(() => {
      if (!G.round || G.phaseNow !== "end") return; const ov = $("#dl-end");
      ov.innerHTML = `<div class="dl-card"><h2>${won ? "Tu gagnes la manche" : winner && e.res.filter((r) => r.place === 1).length === 1 ? esc(winner.name) + " gagne la manche" : "Égalité sur cette manche"}</h2><div class="sm">${e.double ? "Points doubles pour cette dernière manche. " : ""}${e.i + 1 < e.total ? "La manche suivante démarre dans quelques secondes." : "C'était la dernière manche."}</div>` + table(e.res, [["Manche", (r) => "+" + r.pts], ["Total", (r) => (tot[r.id] ? tot[r.id].pts : 0)]]) + "</div>";
      ov.classList.add("show"); banner("", "", 0);
    }, 1400);
    if (won) sfx.win();
  }
  function showOver(d) {
    if (!G.round) return; $("#dl-end").classList.remove("show"); const ov = $("#dl-over"); const top = d.standings.filter((r) => r.place === 1);
    const head = top.length > 1 ? "Égalité en tête" : esc(top[0].name) + " remporte la partie";
    const st = d.standings.map((r) => Object.assign({ name: r.name }, r));
    ov.innerHTML = `<div class="dl-card"><h2>${head}</h2><div class="sm">Classement général</div>` + table(st, [["Manches", (r) => r.wins], ["Éliminations", (r) => r.kills], ["Points", (r) => r.pts]]) +
      `<div class="dl-btnrow">${Kit.isHost() ? '<button class="dl-b" id="dl-again">Revanche</button>' : '<span class="sm">En attente de l\'hôte pour la revanche</span>'}<button class="dl-b g" id="dl-quit">Quitter</button></div></div>`;
    ov.classList.add("show"); const a = $("#dl-again"); if (a) a.onclick = () => Kit.backToLobby(); $("#dl-quit").onclick = () => Kit.leave(); sfx.win();
  }
  function openPause() {
    const ov = $("#dl-pause"); ov.innerHTML = `<div class="dl-card dl-set"><h2>Menu</h2>
      <label>Volume<input type="range" id="dl-vol" min="0" max="100" value="${Math.round(G.vol * 100)}"></label>
      <label>Qualité de l'image<select id="dl-q"><option value="low">Légère</option><option value="medium">Équilibrée</option><option value="high">Belle</option></select></label>
      <div class="dl-btnrow"><button class="dl-b" id="dl-resume">Reprendre</button><button class="dl-b g" id="dl-leave">Quitter la partie</button></div></div>`;
    ov.classList.add("show"); $("#dl-q").value = G.quality; $("#dl-vol").oninput = (e) => { G.vol = e.target.value / 100; store.set("dl.vol", String(G.vol)); };
    $("#dl-q").onchange = (e) => { G.quality = e.target.value; store.set("dl.quality", G.quality); resize(); if (G.round) { const r = G.round; buildArena(); void r; } };
    $("#dl-resume").onclick = () => ov.classList.remove("show"); $("#dl-leave").onclick = () => Kit.confirm("Quitter la partie en cours ?", () => { ov.classList.remove("show"); Kit.leave(); });
  }

  // ---------- boucle d'affichage ----------
  function frame() {
    requestAnimationFrame(frame); const now = performance.now(); const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    if (document.body.dataset.screen !== "game" || !R) return;
    if (now - G.pingAt > 1000 && G.cl) { G.pingAt = now; G.cl.ping(); }
    PicuiteGL.frame(() => { update(dt); R.renderer.render(R.scene, R.cam); });
  }
  function update(dt) {
    const cl = G.cl, r = G.round; if (!cl || !r || !cl.round || !G.bikes.length) return;
    // phase de la manche d'après l'horloge du serveur
    const st = cl.srvTick(); const go = r.go; let ph = G.phaseNow;
    if (ph !== "end") ph = st < go - 180 ? "intro" : st < go ? "count" : "play"; if (ph !== G.phaseNow && G.phaseNow !== "end") { G.phaseNow = ph; if (ph === "play") { banner("GO", "", 800); sfx.beep(true); } }
    if (ph === "count") { const n = Math.ceil((go - st) / 60); if (n !== G.cdN && n >= 1 && n <= 3) { G.cdN = n; banner(String(n), "", 900); sfx.beep(false); } }
    cl.advance(getCode);
    const me = cl.L.bike; const mi = cl.mine;
    // décroissance de l'écart visuel après une correction
    const vo = cl.visOff; const dk = Math.exp(-dt * 14); vo.x *= dk; vo.z *= dk; vo.y *= dk;
    for (let i = 0; i < r.players.length; i++) {
      let s; if (i === mi && me) { s = S.cloneBike(me); s.x += vo.x; s.z += vo.z; s.y += vo.y; } else s = cl.remote(i);
      if (!s) continue; let d = G.disp[i];
      if (!d) d = G.disp[i] = S.cloneBike(s); else if (i !== mi) { const k = Math.min(1, dt * 22); d.x += (s.x - d.x) * k; d.z += (s.z - d.z) * k; d.y += (s.y - d.y) * k; d.h += wrap(s.h - d.h) * k; d.w = s.w; d.sp = s.sp; d.vy = s.vy; d.vyg = s.vyg; d.air = s.air; d.bst = s.bst; } else S.copyBike(s, d);
      d.alive = i === mi ? !G.deadMine : G.alive[i]; const vis = d.alive; G.bikes[i].set(d, dt, vis);
      const pts = cl.trail(i); G.trails[i].update(pts, vis ? { x: d.x, y: d.y, z: d.z } : null, st, cl.life);
      // étincelles d'un boost
      if (vis && d.bst > 0 && G.fx && Math.random() < 0.6) G.fx.sparks(d.x - Math.cos(d.h) * 1.1, d.y, d.z - Math.sin(d.h) * 1.1, COLORS[r.players[i].color % 8].hex);
    }
    cl.cleanup(st);
    if (G.fx) G.fx.update(dt);
    // jauges et alertes, pour ma propre moto
    if (me && !G.deadMine) {
      const jr = clamp(1 - me.jcd / S.P.JCD, 0, 1), br = r.boost ? clamp(me.bst > 0 ? me.bst / S.P.BDUR : 1 - me.bcd / S.P.BCD, 0, 1) : 0;
      const gj = $("#dl-gj"), gb = $("#dl-gb"); gj.classList.toggle("ready", jr >= 1 && !me.air); gj.querySelector("s").style.width = jr * 100 + "%"; gb.style.display = r.boost ? "" : "none"; gb.classList.toggle("ready", me.bcd <= 0); gb.querySelector("s").style.width = br * 100 + "%";
      const warn = $("#dl-warn"); const w = me.stuck > 1.2 && G.phaseNow === "play"; warn.style.opacity = w ? 1 : 0; if (w) { warn.textContent = "Bloqué, explosion dans " + Math.max(0, Math.ceil(S.P.STUCK - me.stuck)) + " s"; if (Math.floor(me.stuck * 4) !== G.lastWarn) { G.lastWarn = Math.floor(me.stuck * 4); sfx.warn(); } }
      if (me.air && !G.wasAir) sfx.jump(); if (!me.air && G.wasAir) sfx.land(); G.wasAir = me.air; if (me.bst > 0 && !G.wasBoost) sfx.boost(); G.wasBoost = me.bst > 0;
      engine(G.phaseNow === "play", me.sp);
    } else { engine(false, 0); const w = $("#dl-warn"); if (w) w.style.opacity = 0; }
    camera(dt, mi);
  }
  function camera(dt, mi) {
    const C = G.cam; const r = G.round; let tgt = G.deadMine ? (G.spec >= 0 ? G.spec : -1) : mi; let d = tgt >= 0 ? G.disp[tgt] : null;
    if (!d || (tgt !== mi && !G.alive[tgt] && G.deadMine)) { // personne à suivre, vue d'ensemble de l'arène
      const ar = G.ar; const t = performance.now() / 6000; C.x += (Math.cos(t) * ar.hx * 0.9 - C.x) * dt; C.z += (Math.sin(t) * ar.hz * 0.9 - C.z) * dt; C.y += (ar.hx * 0.7 - C.y) * dt;
      R.cam.position.set(C.x, C.y, C.z); R.cam.lookAt(0, 0, 0); R.cam.fov = 60; R.cam.updateProjectionMatrix(); return;
    }
    if (!C.init) { C.yaw = d.h; C.x = d.x; C.z = d.z; C.y = d.y + 5; C.init = true; }
    C.yaw += wrap(d.h - C.yaw) * Math.min(1, dt * 4.6);
    const dist = 9.6 + (d.sp - 26) * 0.12, h = 4.5 + d.y * 0.55;
    const px = d.x - Math.cos(C.yaw) * dist, pz = d.z - Math.sin(C.yaw) * dist, py = d.y * 0.6 + h;
    C.x += (px - C.x) * Math.min(1, dt * 12); C.z += (pz - C.z) * Math.min(1, dt * 12); C.y += (py - C.y) * Math.min(1, dt * 8);
    G.shake = Math.max(0, G.shake - dt * 2); const sh = G.shake * 0.5;
    R.cam.position.set(C.x + (Math.random() - 0.5) * sh, C.y + (Math.random() - 0.5) * sh, C.z + (Math.random() - 0.5) * sh);
    R.cam.lookAt(d.x + Math.cos(C.yaw) * 7, d.y * 0.5 + 1.4, d.z + Math.sin(C.yaw) * 7);
    const tf = 60 + (d.sp - 26) * 0.9 + clamp(Math.abs(d.w) * 2.2, 0, 4); C.fov += (tf - C.fov) * Math.min(1, dt * 5); if (Math.abs(R.cam.fov - C.fov) > 0.05) { R.cam.fov = C.fov; R.cam.updateProjectionMatrix(); }
    void r;
  }

  // ---------- salon ----------
  let prevNode = null;
  function renderPreview(box, room) {
    if (!prevNode) {
      prevNode = el("div", { class: "dl-arenas" });
      prevNode.appendChild(el("p", { class: "muted small", text: "Flèches gauche et droite pour tourner, Espace pour sauter, Maj pour le boost. Sur téléphone, touche la moitié gauche ou droite de l'écran." }));
    }
    if (prevNode.parentNode !== box) box.appendChild(prevNode);
  }
  function onInit() {
    buildGame(); attach(); Kit.on("connect", () => { attach(); if (Kit.socket) Kit.socket.emit("dl:hello"); });
    Kit.on("screen", (n) => { if (n === "game") setTimeout(() => { if (initRender()) resize(); if (Kit.socket) Kit.socket.emit("dl:hello"); }, 30); if (n !== "game") engine(false, 0); });
    Kit.on("reset", () => leaveGame()); document.addEventListener("pointerdown", () => SND.ensure(), { once: true });
  }
  Kit.init({
    id: "deadlight", hero: false, title: "Deadlight", emoji: "🏍️", ribbon: "Ne touche pas la lumière", tagline: "Des motos, des traînées mortelles, un seul survivant.",
    createLabel: "Créer un salon", soloLabel: "Jouer contre des bots", startLabel: "Lancer la partie", helpTitle: "Comment jouer",
    floaters: [{ e: "🏍️", x: 6 }, { e: "⚡", x: 20 }, { e: "💥", x: 34 }, { e: "🌃", x: 48 }, { e: "🏁", x: 62 }, { e: "✨", x: 76 }, { e: "🔥", x: 90 }],
    colors: COLORS, botLevels: LEVELS, maxPlayers: 8, minPlayers: 2, schema: Rules.SCHEMA,
    help: [
      { title: "Le but", text: "Ta moto avance toute seule et laisse derrière elle un mur de lumière. Si tu touches une traînée, la tienne comme celle des autres, ta moto explose. Le dernier pilote en vie remporte la manche et les points vont aux derniers à tomber." },
      { title: "Tourner", text: "Flèches gauche et droite. La moto a du poids, elle tourne progressivement et ne s'arrête jamais. Sur téléphone, touche la moitié gauche ou droite de l'écran." },
      { title: "Sauter", text: "Espace fait sauter la moto. En l'air, la traînée que tu laisses reste en hauteur, donc on peut passer dessous, et toi tu peux survoler celles du sol. Il y a un long délai avant le saut suivant, donc réfléchis." },
      { title: "Ta propre traînée", text: "Elle devient dangereuse pour toi après une fraction de seconde. Ne te piège pas tout seul. Les traînées disparaissent peu à peu, de la plus ancienne à la plus récente." },
      { title: "Le boost", text: "Maj donne une courte accélération, puis une longue recharge. Il peut être désactivé dans les réglages du salon." },
      { title: "Les murs", text: "Rester bloqué plus de cinq secondes contre un mur ou un obstacle fait exploser ta moto, pour éviter de se cacher dans un coin." },
      { title: "Les arènes", text: "Six arènes avec des rampes, des ponts, des plateformes et des passages étroits. Une rampe permet de monter ou de décoller, un pont se traverse dessus comme dessous." },
    ],
    theme: { a1: "#18e6ff", a2: "#ff2ea8", bg1: "#1a0a3a", bg2: "#03050f" },
    renderPreview, onInit,
  });
})();
