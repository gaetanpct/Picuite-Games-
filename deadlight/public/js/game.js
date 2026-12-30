// ============================================================
// DEADLIGHT — Interface de jeu, pilotage, caméra, affichage et lien avec le serveur
// ============================================================
(function () {
  const { el, $, store } = Kit;
  const T = THREE, S = DLSim, Ar = DLArenas, Rules = DLRules, Net = DLNet, B = DLBike, SC = DLScene, GLX = DLGL, FXM = DLFX;
  const COLORS = [
    { name: "Cyan", hex: "#18e6ff" }, { name: "Rose", hex: "#ff2ea8" }, { name: "Vert", hex: "#4dff6a" }, { name: "Orange", hex: "#ff8a1f" },
    { name: "Violet", hex: "#a35bff" }, { name: "Jaune", hex: "#ffe53d" }, { name: "Rouge", hex: "#ff3b3b" }, { name: "Blanc", hex: "#e8f0ff" },
  ];
  const LEVELS = Rules.LEVELS;
  // en équipe le serveur donne la même couleur aux deux pilotes, sinon c'est la couleur choisie dans le salon
  const hexOf = (p) => p.hex || COLORS[p.color % 8].hex;
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0 && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent));
  if (isTouch) document.documentElement.classList.add("touch");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const G = {
    cl: null, round: null, ar: null, mineId: null, quality: store.get("dl.quality", isTouch ? "medium" : "high"), kl: [{ t: 0, l: false, r: false, a: false }], kdown: {}, pq: [],
    bikes: [], trails: [], disp: [], scene: null, arenaObj: null, fx: null, cam: { x: 0, y: 8, z: 0, yaw: 0, fov: 58, init: false, bo: 0, roll: 0 }, shake: 0,
    alive: [], scores: [], feed: [], phase: "none", spec: -1, endShown: false, lastBanner: -9, over: null, sndOn: store.get("dl.snd", "1") !== "0", vol: +store.get("dl.vol", "0.7"),
    last: 0, started: false, deadMine: false, pingAt: 0, airPrev: [], bk: 0, dk: 0, flash: 0, bloomBase: 0.9, pxScale: 600,
  };
  let R = null, canvas, hud;
  const vmul = () => (G.ar && G.ar.vm) || 1; // facteur de la vitesse de base de la manche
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
    pick(k) { [[520, 1040], [330, 760], [660, 1320]][k || 0].forEach((f, i) => tone(f, 0.16, "triangle", 0.1, i * 0.07)); }, shield() { tone(880, 0.4, "sine", 0.12, 0, 220); noise(0.25, 0.1, 2400); },
    boom(dist) { const k = Math.max(0.25, 1 - (dist || 0) / 160); noise(1.0, 0.5 * k, 700 + 600 * k); tone(110, 0.7, "sawtooth", 0.2 * k, 0, 28); tone(60, 0.9, "sine", 0.25 * k, 0, 24); }, win() { [520, 660, 880, 1040].forEach((f, i) => tone(f, 0.18, "triangle", 0.1, i * 0.1)); }, lose() { tone(300, 0.4, "sawtooth", 0.08, 0, 100); }, warn() { tone(660, 0.08, "square", 0.06); },
  };
  function engine(on, sp) {
    const c = SND.ensure(); if (!c) return;
    if (!SND.eng) { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 520; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(c.destination); o.start(); o2.start(); SND.eng = { o, o2, g, f }; }
    if (!SND.wind) { const n = Math.floor(c.sampleRate * 2), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 700; f.Q.value = 0.7; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); SND.wind = { g, f }; }
    { const w = SND.wind, t2 = c.currentTime, k = clamp((sp - S.P.V0 * vmul() * 0.8) / (S.P.VB * vmul() - S.P.V0 * vmul() * 0.8), 0, 1); w.g.gain.setTargetAtTime(on && G.sndOn ? 0.07 * G.vol * k * k : 0, t2, 0.15); w.f.frequency.setTargetAtTime(500 + sp * 22, t2, 0.2); }
    const e = SND.eng; const t = c.currentTime; e.g.gain.setTargetAtTime(on && G.sndOn ? 0.05 * G.vol : 0, t, 0.08); e.o.frequency.setTargetAtTime(30 + sp * 4.2, t, 0.08); e.o2.frequency.setTargetAtTime(15 + sp * 2.1, t, 0.08); e.f.frequency.setTargetAtTime(380 + sp * 18, t, 0.1);
  }

  // ---------- écran ----------
  function buildGame() {
    const sc = $("#screen-game"); sc.innerHTML = "";
    canvas = el("canvas", { id: "dl-canvas" }); sc.appendChild(canvas);
    hud = el("div", { class: "dl-hud" });
    hud.innerHTML = `<div class="dl-board" id="dl-board"></div>
      <div class="dl-top"><div class="dl-pill" id="dl-round"></div><div class="dl-pill sm" id="dl-alive"></div></div>
      <div class="dl-feed" id="dl-feed"></div>
      <div class="dl-btns"><button class="dl-btn" id="dl-snd" title="Son">🔊</button><button class="dl-btn" id="dl-menu" title="Menu">⚙️</button></div>
      <div class="dl-rules" id="dl-rules"></div><div class="dl-bonus" id="dl-bonus"><div class="dl-bn gh" id="dl-bgh"><b>FANTÔME</b><i><s></s></i></div><div class="dl-bn sh" id="dl-bsh"><b>BOUCLIER</b><i><s></s></i></div></div>
      <div class="dl-banner" id="dl-banner"></div><div class="dl-warn" id="dl-warn">Tu es bloqué, bouge vite</div>
      <canvas class="dl-lines" id="dl-lines"></canvas>
      <div class="dl-speed" id="dl-speed"><b id="dl-kmh">0</b><span>km/h</span><i><s id="dl-spbar"></s></i></div>
      <div class="dl-gauges"><div class="dl-g ready" id="dl-gj"><em>Espace</em>SAUT<span id="dl-jl"></span><i><s></s></i></div><div class="dl-g item" id="dl-gb"><em>E</em><span id="dl-gbt">BONUS</span><i><s></s></i></div></div>
      <div class="dl-touch" id="dl-touch"><div id="dl-tl">◀</div><div id="dl-tr">▶</div></div><div class="dl-tbtn a" id="dl-ta">VITESSE</div><div class="dl-tbtn j" id="dl-tj">SAUT</div><div class="dl-tbtn b" id="dl-tb">BONUS</div>
      <div class="dl-use" id="dl-use"></div>
      <div class="dl-keys" id="dl-keys">Gauche et droite pour tourner · Haut pour accélérer · Espace pour sauter · E pour le bonus</div>
      <div class="dl-ov" id="dl-end"></div><div class="dl-ov" id="dl-over"></div><div class="dl-ov" id="dl-pause"></div>`;
    sc.appendChild(hud);
    $("#dl-snd").onclick = () => { G.sndOn = !G.sndOn; store.set("dl.snd", G.sndOn ? "1" : "0"); $("#dl-snd").textContent = G.sndOn ? "🔊" : "🔇"; engine(false, 0); if (G.sndOn) sfx.beep(true); };
    $("#dl-snd").textContent = G.sndOn ? "🔊" : "🔇"; $("#dl-menu").onclick = openPause;
    bindInput();
  }
  function initRender() {
    if (R) return true; let renderer;
    try { renderer = PicuiteGL.create(T, canvas, G.quality === "low" ? "low" : "high", { aa: false }); } catch (e) { return false; }
    renderer.setClearColor(0x03050f, 1); renderer.outputEncoding = T.LinearEncoding;
    const scene = new T.Scene(); scene.fog = new T.FogExp2(0x07112b, 0.0034);
    const amb = new T.AmbientLight(0x8fa0d8, 0.95); const key = new T.DirectionalLight(0xdde8ff, 0.8); key.position.set(0.3, 1, 0.5); const rim = new T.DirectionalLight(0xff55cc, 0.55); rim.position.set(-0.6, 0.4, -0.8);
    scene.add(amb, key, rim);
    const cam = new T.PerspectiveCamera(62, 1, 0.4, 2600);
    const post = new GLX.Post(renderer, G.quality); if (G.quality === "low") post.ok = false;
    cam.layers.enable(1); // la couche 1 porte les lueurs posees a plat, que la reflexion ne montre pas
    const refl = new GLX.Refl(renderer, G.quality); if (G.quality === "low" || !post.ok) refl.ok = false;
    R = { renderer, scene, cam, post, rim, key, refl }; G.scene = scene; PicuiteGL.nearFirst(renderer); PicuiteGL.watch(canvas, () => resize()); window.addEventListener("resize", resize); resize();
    G.last = performance.now(); if (G.round) buildArena(); frame(); return true;
  }
  function pixelRatio() { return Math.min(window.devicePixelRatio || 1, G.quality === "high" ? 1.75 : G.quality === "medium" ? 1.25 : 1); }
  function resize() {
    if (!R) return; const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight; const pr = pixelRatio(); R.renderer.setPixelRatio(pr); R.renderer.setSize(w, h, false); R.cam.aspect = w / h; R.cam.updateProjectionMatrix();
    R.post.resize(w, h, R.renderer.getPixelRatio()); if (R.refl) R.refl.resize(w, h, R.renderer.getPixelRatio()); G.pxScale = h * R.renderer.getPixelRatio() * 0.5 / Math.tan(R.cam.fov * Math.PI / 360);
  }

  // ---------- entrées ----------
  // Les touches sont enregistrées avec leur heure. Chaque pas de simulation relit l'état des touches à l'instant
  // pour lequel il est joué, donc un affichage qui rame, ou un appui plus court qu'une image, ne change rien à la conduite.
  const kNow = () => performance.now() + 1e6;
  function setKey(name, v) {
    const kl = G.kl, last = kl[kl.length - 1]; if (last[name] === v) return;
    let t = kNow(); if (v) G.kdown[name] = t; else t = Math.max(t, (G.kdown[name] || 0) + 50);
    t = Math.max(t, last.t); const e = Object.assign({}, last, { t }); e[name] = v; kl.push(e); if (kl.length > 48) kl.shift();
  }
  function press(k) { G.pq.push({ t: kNow(), k }); if (G.pq.length > 12) G.pq.shift(); }
  function kState(tm) { const kl = G.kl; for (let i = kl.length - 1; i >= 0; i--) if (kl[i].t <= tm) return kl[i]; return kl[0]; }
  function bindInput() {
    G.kl = [{ t: 0, l: false, r: false, a: false }]; G.kdown = {}; G.pq = [];
    const down = (e) => {
      if (document.body.dataset.screen !== "game") return; const k = e.key;
      if (k === "ArrowLeft" || k === "q" || k === "Q" || k === "a" || k === "A") { setKey("l", true); e.preventDefault(); }
      else if (k === "ArrowRight" || k === "d" || k === "D") { setKey("r", true); e.preventDefault(); }
      else if (k === "ArrowUp" || k === "z" || k === "Z" || k === "w" || k === "W") { setKey("a", true); e.preventDefault(); }
      else if (k === " ") { if (!e.repeat) { press("j"); if (G.deadMine) cycleSpec(); } e.preventDefault(); }
      else if (k === "e" || k === "E") { if (!e.repeat) press("b"); e.preventDefault(); }
      else if (k === "ArrowDown") e.preventDefault();
      SND.ensure();
    };
    const up = (e) => { const k = e.key; if (k === "ArrowLeft" || k === "q" || k === "Q" || k === "a" || k === "A") setKey("l", false); else if (k === "ArrowRight" || k === "d" || k === "D") setKey("r", false); else if (k === "ArrowUp" || k === "z" || k === "Z" || k === "w" || k === "W") setKey("a", false); };
    const clear = () => { setKey("l", false); setKey("r", false); setKey("a", false); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", clear); document.addEventListener("visibilitychange", () => { if (document.hidden) clear(); });
    const hold = (id, name) => { const n = $(id); if (!n) return; const on = (e) => { e.preventDefault(); setKey(name, true); SND.ensure(); }; const off = (e) => { e.preventDefault(); setKey(name, false); }; n.addEventListener("pointerdown", on); n.addEventListener("pointerup", off); n.addEventListener("pointercancel", off); n.addEventListener("pointerleave", off); };
    hold("#dl-tl", "l"); hold("#dl-tr", "r"); hold("#dl-ta", "a");
    const tap = (id, f) => { const n = $(id); if (n) n.addEventListener("pointerdown", (e) => { e.preventDefault(); f(); SND.ensure(); }); };
    tap("#dl-tj", () => { press("j"); if (G.deadMine) cycleSpec(); }); tap("#dl-tb", () => { press("b"); });
  }
  // le code d'un pas, d'après l'état des touches à l'heure de ce pas. Le saut et le bonus ne servent qu'une fois.
  function getCode(t) {
    const cl = G.cl; const tm = cl && cl.ready() ? cl.tickTime(t) : kNow(); const k = kState(tm);
    let j = false, b = false; const pq = G.pq; const now = kNow();
    for (let i = pq.length - 1; i >= 0; i--) { const p = pq[i]; if (now - p.t > 600) { pq.splice(i, 1); continue; } if (p.t <= tm + 20) { if (p.k === "j") j = true; else b = true; pq.splice(i, 1); } }
    if (G.phaseNow !== "play") return S.code((k.r ? 1 : 0) - (k.l ? 1 : 0), false, false, false);
    return S.code((k.r ? 1 : 0) - (k.l ? 1 : 0), j, b, k.a);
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
    const me = Kit.me(); G.mineId = me ? me.id : null; ensureClient(); G.round = r; G.ar = Ar.forRound(r.arena, r.sz, r.vm); G.zoneWarn = false; G.endShown = false; $("#dl-end").classList.remove("show"); $("#dl-over").classList.remove("show");
    G.cl.reset(r, G.mineId); G.deadMine = false; G.predShown = false; G.srvDead = false; G.dcam = null; G.slowAt = 0; G.spec = -1; G.airPrev = []; G.alive = r.players.map(() => true); G.scores = r.scores.slice(); G.feed = []; $("#dl-feed").innerHTML = ""; G.lastBanner = -9;
    buildArena(); G.cam.init = false; G.cdN = 4; G.phaseNow = "intro"; G.wasAir = false; G.wasBoost = false;
    { const mi2 = mateIdx(); banner(G.ar.name, "Manche " + (r.i + 1) + " sur " + r.total + (r.double ? ", points doubles" : "") + (r.teams && mi2 >= 0 ? ", avec " + r.players[mi2].name + " pour allié" : ""), r.teams ? 3200 : 2200); } showRules(r);
    renderBoard(); $("#dl-round").innerHTML = `Manche <b>${r.i + 1}</b> sur <b>${r.total}</b>`;
  }
  function buildArena() {
    if (!R) return; disposeArena();
    const ar = G.ar, pal = ar.pal; G.arenaObj = SC.build(ar, G.quality); R.scene.add(G.arenaObj.group); R.scene.fog.color.setHex(pal.fog); R.scene.fog.density = 0.0034; R.renderer.setClearColor(pal.sky1, 1);
    R.rim.color.setHex(pal.accent); R.key.color.setHex(0xdde8ff);
    if (G.quality !== "low") B.makeEnv(R.renderer, R.scene, 0, 6, 0); else B.env.map = null;
    G.fx = new FXM.FX(R.scene);
    G.bikes = G.round.players.map((p) => new B.Bike(R.scene, hexOf(p))); G.trails = G.round.players.map((p) => new B.Trail(R.scene, hexOf(p))); G.disp = G.round.players.map(() => null); G.burn = G.quality === "low" ? null : new B.Burn(R.scene); G.landT = [];
    const sunny = G.ar && G.ar.id === "desert"; const bl = (G.quality === "high" ? 0.8 : G.quality === "medium" ? 0.7 : 0.6) * (sunny ? 0.72 : 1); R.post.par.bloom = R.post.ok ? bl : 0; R.post.par.thr = sunny ? 0.86 : 0.66; G.bloomBase = bl;
    try { R.renderer.compile(R.scene, R.cam); } catch (e) { /* tant pis */ }
  }
  function disposeArena() {
    if (!R) return; clearPickups(); if (G.arenaObj) { R.scene.remove(G.arenaObj.group); SC.dispose(G.arenaObj); G.arenaObj = null; }
    G.bikes.forEach((b) => b.dispose(R.scene)); G.trails.forEach((t) => t.dispose(R.scene)); G.bikes = []; G.trails = []; if (G.fx) { G.fx.dispose(); G.fx = null; } if (G.burn) { G.burn.dispose(); G.burn = null; } G.mini = null;
  }
  function leaveGame() { disposeArena(); G.round = null; G.cl = null; G.over = null; engine(false, 0); $("#dl-end").classList.remove("show"); $("#dl-over").classList.remove("show"); }

  // ---------- événements ----------
  function onSnapUI(sn) {
    if (!G.round) return;
    sn.b.forEach((b, i) => { G.alive[i] = !!(b[S.FIELDS.length] & 2); });
    G.cl.events.splice(0).forEach(onEvent); renderBoardLight();
  }

  // ---------- annonce des réglages de la manche ----------
  // On affiche ce qui sort de l'ordinaire, et tout ce qui a été tiré au sort pour cette manche (marqué d'un dé).
  function showRules(r) {
    const box = $("#dl-rules"); if (!box) return; const d = r.rd || {}, rnd = r.rnd || [], out = [];
    const add = (key, text, usual) => { const rn = rnd.indexOf(key) >= 0; if (rn || !usual) out.push((rn ? "🎲 " : "") + text); };
    const sp = Rules.SPEEDS[d.speed] || Rules.SPEEDS.normale;
    add("speed", "Vitesse " + (d.speed || "normale") + ", " + sp.kmh + " km/h", d.speed === "normale");
    add("size", "Arène " + (d.size || "moyenne"), d.size === "moyenne");
    add("life", "Traînées " + ({ court: "très courtes", normal: "normales", long: "longues" }[d.life] || "normales"), d.life === "normal");
    add("jumps", { "1": "Un seul saut", "2": "Deux sauts", "3": "Trois sauts" }[d.jumps] || "Deux sauts", d.jumps === "2");
    add("bonus", { aucun: "Aucun bonus", tresrare: "Bonus très rares", rare: "Bonus rares", plus: "Bonus plus fréquents" }[d.bonus] || "Bonus rares", d.bonus === "rare");
    add("style", d.style === "arcade" ? "Arène arcade" : "Arène calme", d.style === "tous");
    box.innerHTML = out.map((t) => `<span>${esc(t)}</span>`).join(""); box.classList.remove("show"); void box.offsetWidth; if (out.length) box.classList.add("show");
  }

  // ---------- bonus à ramasser ----------
  const PKH = ["#ffa21a", "#9b6bff", "#2ee6ff"], PKT = ["TURBO", "FANTÔME", "BOUCLIER"], PKW = ["le turbo", "le fantôme", "le bouclier"];
  const PKCACHE = { glow: null, label: [] };
  function pkLabel(k) {
    if (PKCACHE.label[k]) return PKCACHE.label[k];
    const cv = document.createElement("canvas"); cv.width = 320; cv.height = 80; const c = cv.getContext("2d"); c.font = "700 46px Fredoka, Lilita One, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.lineJoin = "round"; c.lineWidth = 9; c.strokeStyle = "rgba(4,6,20,0.85)"; c.strokeText(PKT[k], 160, 42); c.shadowColor = PKH[k]; c.shadowBlur = 12; c.fillStyle = "#ffffff"; c.fillText(PKT[k], 160, 42);
    const t = new T.CanvasTexture(cv); t.minFilter = T.LinearFilter; t.generateMipmaps = false; PKCACHE.label[k] = t; return t;
  }
  function makePk(k, x, y, z) {
    const col = new T.Color(PKH[k]), white = new T.Color(1, 1, 1); const g = new T.Group(); const fl = new T.Group(); g.position.set(x, y, z); g.add(fl);
    if (!PKCACHE.glow) PKCACHE.glow = B.radialTex(0.25);
    const core = new T.Mesh(new T.OctahedronGeometry(1.3, 0), new T.MeshBasicMaterial({ color: col.clone().lerp(white, 0.3) }));
    const wire = new T.Mesh(new T.OctahedronGeometry(2.1, 0), new T.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.85 }));
    const halo = new T.Sprite(new T.SpriteMaterial({ map: PKCACHE.glow, color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.9 })); halo.scale.set(7, 7, 1);
    const label = new T.Sprite(new T.SpriteMaterial({ map: pkLabel(k), transparent: true, depthWrite: false, depthTest: false })); label.scale.set(8, 2, 1); label.position.y = 4.4; label.renderOrder = 12;
    fl.add(core, wire, halo, label); fl.position.y = 2.4;
    const beam = new T.Mesh(new T.CylinderGeometry(0.45, 0.9, 22, 14, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = 11; g.add(beam);
    const ring = new T.Mesh(new T.RingGeometry(1.9, 2.5, 40), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.1; ring.layers.set(1); g.add(ring);
    return { g, fl, core, wire, halo, ring, label, beam, k, born: 0, dying: 0 };
  }
  function disposePk(m) {
    if (!R) return; R.scene.remove(m.g);
    m.g.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) { o.material.dispose(); } });
  }
  function clearPickups() { if (G.pkm) { G.pkm.forEach((m) => disposePk(m)); G.pkm.clear(); } }
  function syncPickups() {
    const cl = G.cl; if (!cl || !R || !G.arenaObj) return; if (!G.pkm) G.pkm = new Map();
    const list = cl.pk || [], seen = new Set(), now = performance.now() / 1000;
    list.forEach((p) => { seen.add(p[0]); if (!G.pkm.has(p[0])) { const m = makePk(p[1], p[2], p[4], p[3]); m.born = now; G.pkm.set(p[0], m); R.scene.add(m.g); } });
    G.pkm.forEach((m, id) => {
      if (!seen.has(id)) { if (!m.dying) m.dying = now; const u = (now - m.dying) / 0.3; if (u >= 1) { disposePk(m); G.pkm.delete(id); } else m.g.scale.setScalar(Math.max(0.01, 1 - u)); return; }
      const u = Math.min(1, (now - m.born) / 0.45), e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); m.g.scale.setScalar(Math.max(0.01, e));
      m.fl.position.y = 2.4 + 0.5 * Math.sin(now * 2.3 + id * 1.7); m.core.rotation.y = now * 2.1; m.core.rotation.x = 0.45 * Math.sin(now * 1.3 + id); m.wire.rotation.y = -now * 1.2; m.wire.rotation.z = now * 0.7;
      m.halo.material.opacity = 0.7 + 0.25 * Math.sin(now * 4 + id); m.ring.scale.setScalar(1 + 0.12 * Math.sin(now * 3 + id));
    });
  }
  function bonusHud(me) {
    const gh = $("#dl-bgh"), sh = $("#dl-bsh"); if (!gh || !sh) return; const alive = me && !G.deadMine && G.phaseNow === "play";
    const g = alive && me.gh > 0, b = alive && me.sh > 0, it = alive ? me.it | 0 : 0;
    if (G.bgh !== g) { G.bgh = g; gh.classList.toggle("on", g); } if (G.bsh !== b) { G.bsh = b; sh.classList.toggle("on", b); }
    if (g) { gh.querySelector("s").style.width = clamp(me.gh / S.P.GHT, 0, 1) * 100 + "%"; gh.classList.toggle("end", me.gh < 1); }
    if (b) { sh.querySelector("s").style.width = clamp(me.sh / S.P.SHT, 0, 1) * 100 + "%"; sh.classList.toggle("end", me.sh < 1.5); }
    // le bonus en réserve et l'invitation à le déclencher
    if (G.bit !== it) {
      G.bit = it; const gb = $("#dl-gb"), us = $("#dl-use"), tb = $("#dl-tb"); $("#dl-gbt").textContent = it ? PKT[it - 1] : "BONUS"; gb.classList.toggle("ready", it > 0); gb.style.setProperty("--it", it ? PKH[it - 1] : "#5a6488"); tb.classList.toggle("full", it > 0); tb.textContent = it ? PKT[it - 1] : "BONUS";
      us.classList.toggle("on", it > 0); if (it) { us.style.setProperty("--it", PKH[it - 1]); us.innerHTML = isTouch ? "Touche <b>BONUS</b> pour déclencher " + PKW[it - 1] : "Appuie sur <b>E</b> pour déclencher " + PKW[it - 1]; }
    }
  }
  function onPick(e) {
    const hex = PKH[e.k] || "#fff"; if (G.fx) G.fx.burst(e.x, e.y + 0.8, e.z, hex, 46, 28);
    const mine = G.cl && e.i === G.cl.mine; if (mine) sfx.pick(e.k);
    feed(nameOf(e.i) + " ramasse " + (PKW[e.k] || "un bonus"), colOf(e.i));
  }
  function onUse(e) {
    if (G.fx) G.fx.burst(e.x, e.y + 0.8, e.z, PKH[e.k], 30, 22); if (e.i === G.cl.mine && e.k > 0) sfx.shield(); feed(nameOf(e.i) + " déclenche " + (PKW[e.k] || "un bonus"), colOf(e.i));
  }
  function onShield(e) {
    if (G.fx) { G.fx.burst(e.x, e.y + 0.8, e.z, "#2ee6ff", 60, 34); }
    const d = G.disp[G.cl.mine]; const near = d ? Math.hypot(d.x - e.x, d.z - e.z) : 99; if (e.i === G.cl.mine || near < 60) sfx.shield();
    feed(nameOf(e.i) + " survit grâce à son bouclier", colOf(e.i));
  }
  function nameOf(i) { const p = G.round.players[i]; return p ? p.name : "?"; }
  function colOf(i) { const p = G.round.players[i]; return p ? hexOf(p) : "#fff"; }
  const nTeams = () => (G.round && G.round.teams) || 0;
  const teamOf = (i) => { const p = G.round && G.round.players[i]; return p && p.team !== undefined ? p.team : -1; };
  const myIdx = () => (G.round ? G.round.players.findIndex((p) => p.id === G.mineId) : -1);
  const mateIdx = () => { const m = myIdx(); if (!nTeams() || m < 0) return -1; return G.round.players.findIndex((p, i) => i !== m && p.team === G.round.players[m].team); };
  const teamName = (t) => (Rules.TEAMS[t] || Rules.TEAMS[0]).name;
  const teamDot = (t) => `<span class="dl-tdot" style="background:${Rules.TEAMS[t].hex}"></span>`;
  function onEvent(e) {
    if (e.e === "pick") { onPick(e); return; }
    if (e.e === "use") { onUse(e); return; }
    if (e.e === "shield") { onShield(e); return; }
    if (e.e !== "die") return;
    const m = G.cl.mine; const dup = !e.pred && e.i === m && G.predShown;
    if (!e.pred) (G.log = G.log || []).push([G.round.i, e.i, e.tk, e.why, e.by]);
    if (e.i === m && !e.pred) G.srvDead = true;
    if (dup) { G.alive[m] = false; return; } // l'explosion a déjà été jouée dès l'impact
    if (G.fx) G.fx.explode(e.x, e.y, e.z, colOf(e.i), e.i === G.cl.mine);
    const d = G.disp[m];
    const near = d ? Math.hypot(d.x - e.x, d.z - e.z) : 99; if (near < 140) { sfx.boom(near); G.shake = Math.max(G.shake, near < 30 ? 1 : near < 70 ? 0.5 : 0.2); }
    let t; if (e.why === "stuck") t = nameOf(e.i) + " a explosé contre un mur"; else if (e.by === e.i) t = nameOf(e.i) + " a percuté sa propre traînée"; else t = nameOf(e.i) + " a touché la traînée de " + nameOf(e.by);
    feed(t, colOf(e.i));
    if (e.i === m) { G.deadMine = true; G.spec = -1; G.flash = 0.55; G.slowAt = performance.now(); G.shake = 1.2; G.dcam = { at: performance.now(), d: { x: e.x, y: e.y, z: e.z, h: G.cam.yaw || 0, w: 0, sp: S.P.V0 * vmul(), bst: 0, air: false, vy: 0 } }; if (e.pred) G.predShown = true; sfx.lose(); banner("Éliminé", e.why === "stuck" ? "Bloqué contre un mur" : "Tu as touché une traînée", 1800); cycleSpec(true); }
    else if (G.deadMine && G.spec === e.i) cycleSpec(true);
  }
  function feed(t, c) { const f = $("#dl-feed"); const d = el("div", { text: t }); d.style.borderRightColor = c; f.appendChild(d); while (f.children.length > 5) f.removeChild(f.firstChild); setTimeout(() => d.remove(), 5200); }
  function banner(t, sub, ms) { const b = $("#dl-banner"); b.innerHTML = esc(t) + (sub ? `<small>${esc(sub)}</small>` : ""); b.classList.remove("show", "hold"); void b.offsetWidth; if (ms < 0) b.classList.add("hold"); else { b.style.animationDuration = (ms || 900) / 1000 + "s"; b.classList.add("show"); } }
  function cycleSpec(auto) {
    const alive = G.round.players.map((p, i) => i).filter((i) => G.alive[i] && i !== G.cl.mine); if (!alive.length) { G.spec = -1; return; }
    if (nTeams()) { const t = teamOf(G.cl.mine); alive.sort((a, b) => (teamOf(a) === t ? 0 : 1) - (teamOf(b) === t ? 0 : 1)); }
    const k = alive.indexOf(G.spec); G.spec = alive[(k + 1) % alive.length]; if (!auto) sfx.beep(false);
  }
  function renderBoard() {
    const r = G.round; if (!r) return; const b = $("#dl-board"); b.innerHTML = "";
    const row = (p, i, score) => { const d = el("div", { class: "dl-row" + (p.id === G.mineId ? " me" : "") + (G.alive[i] ? "" : " dead"), "data-i": i }); d.style.borderLeftColor = hexOf(p); d.innerHTML = `<span class="nm">${esc(p.name)}</span>` + (score === null ? "" : `<span class="sc">${score}</span>`); return d; };
    if (r.teams) {
      // un bloc, un par équipe, avec le total de l'équipe en tête
      Rules.TEAMS.slice(0, r.teams).map((x) => x.id).forEach((t) => {
        const ids = r.players.map((p, i) => i).filter((i) => r.players[i].team === t); const tot = ids.length ? (G.scores[ids[0]] || 0) : 0;
        const h = el("div", { class: "dl-team t" + t }); h.innerHTML = `<span class="nm">${esc(teamName(t))}</span><span class="sc">${tot}</span>`; b.appendChild(h);
        ids.forEach((i) => b.appendChild(row(r.players[i], i, null)));
      });
      return;
    }
    r.players.forEach((p, i) => b.appendChild(row(p, i, G.scores[i] || 0)));
  }
  function renderBoardLight() { const b = $("#dl-board"); if (!b || !G.round) return; Array.from(b.children).forEach((d) => { const i = +d.dataset.i; d.classList.toggle("dead", !G.alive[i]); }); }

  // ---------- fin de manche et de partie ----------
  function table(rows, cols) {
    return `<table><tr><th></th>${cols.map((c) => `<th style="text-align:right">${c[0]}</th>`).join("")}</tr>` + rows.map((r) => { const p = G.round.players.find((x) => x.id === r.id); const hex = p ? hexOf(p) : "#fff"; return `<tr><td><span class="dot" style="background:${hex}"></span>${r.place}. ${esc(r.name)}</td>${cols.map((c) => `<td class="n">${c[1](r)}</td>`).join("")}</tr>`; }).join("") + "</table>";
  }
  // tableau par équipe, une ligne par équipe avec les noms de ses pilotes
  function teamTable(rows, cols) {
    return `<table><tr><th></th>${cols.map((c) => `<th style="text-align:right">${c[0]}</th>`).join("")}</tr>` + rows.map((r) => `<tr><td><span class="dot" style="background:${Rules.TEAMS[r.team].hex}"></span><b>${esc(teamName(r.team))}</b><br><span class="dl-mates">${r.members.map((m) => esc(m.name)).join(" et ")}</span></td>${cols.map((c) => `<td class="n">${c[1](r)}</td>`).join("")}</tr>`).join("") + "</table>";
  }
  function showEndTeams(e) {
    G.endShown = true; G.phaseNow = "end"; const mt = teamOf(myIdx());
    e.standings.forEach((r) => { const i = G.round.players.findIndex((p) => p.id === r.id); if (i >= 0) G.scores[i] = r.pts; }); renderBoard();
    const won = e.win >= 0 && e.win === mt;
    const ptsOf = (t) => { const r = e.res.find((x) => x.team === t); return r ? r.pts : 0; };
    const rows = e.teams.map((t) => Object.assign({}, t, { gain: ptsOf(t.team), left: e.left[t.team] }));
    rows.sort((a, b) => (b.gain - a.gain) || (a.team - b.team));
    setTimeout(() => {
      if (!G.round || G.phaseNow !== "end") return; const ov = $("#dl-end");
      const head = e.win < 0 ? "Égalité sur cette manche" : won ? "Ton équipe gagne la manche" : teamName(e.win) + " gagne la manche";
      const why = e.timeout ? "Le temps est écoulé, l'équipe qui garde le plus de motos l'emporte. " : "";
      ov.innerHTML = `<div class="dl-card"><h2>${head}</h2><div class="sm">${why}${e.double ? "Points doubles pour cette dernière manche. " : ""}${e.i + 1 < e.total ? "La manche suivante démarre dans quelques secondes." : "C'était la dernière manche."}</div>` +
        teamTable(rows, [["Motos en vie", (r) => r.left], ["Manche", (r) => "+" + r.gain], ["Total", (r) => r.pts]]) + "</div>";
      ov.classList.add("show"); banner("", "", 0);
    }, 1400);
    if (won) sfx.win();
  }
  function showEnd(e) {
    if (!G.round || G.endShown || G.over) return; if (e.nt) return showEndTeams(e); G.endShown = true; G.phaseNow = "end"; const winner = e.res.find((r) => r.place === 1);
    const tot = {}; e.standings.forEach((r) => { tot[r.id] = r; }); e.standings.forEach((r) => { const i = G.round.players.findIndex((p) => p.id === r.id); if (i >= 0) G.scores[i] = r.pts; }); renderBoard();
    const mine = e.res.find((r) => r.id === G.mineId); const won = mine && mine.place === 1;
    setTimeout(() => {
      if (!G.round || G.phaseNow !== "end") return; const ov = $("#dl-end");
      ov.innerHTML = `<div class="dl-card"><h2>${won ? "Tu gagnes la manche" : winner && e.res.filter((r) => r.place === 1).length === 1 ? esc(winner.name) + " gagne la manche" : "Égalité sur cette manche"}</h2><div class="sm">${e.double ? "Points doubles pour cette dernière manche. " : ""}${e.i + 1 < e.total ? "La manche suivante démarre dans quelques secondes." : "C'était la dernière manche."}</div>` + table(e.res, [["Manche", (r) => "+" + r.pts], ["Total", (r) => (tot[r.id] ? tot[r.id].pts : 0)]]) + "</div>";
      ov.classList.add("show"); banner("", "", 0);
    }, 1400);
    if (won) sfx.win();
  }
  function showOverTeams(d) {
    $("#dl-end").classList.remove("show"); const ov = $("#dl-over"); const top = d.teams.filter((t) => t.place === 1); const mt = teamOf(myIdx());
    const head = top.length > 1 ? "Égalité en tête" : top[0].team === mt ? "Ton équipe remporte la partie" : esc(teamName(top[0].team)) + " remporte la partie";
    ov.innerHTML = `<div class="dl-card"><h2>${head}</h2><div class="sm">Classement général</div>` + teamTable(d.teams, [["Manches", (r) => r.wins], ["Éliminations", (r) => r.kills], ["Points", (r) => r.pts]]) +
      `<div class="dl-btnrow">${Kit.isHost() ? '<button class="dl-b" id="dl-again">Revanche</button>' : '<span class="sm">En attente de l\'hôte pour la revanche</span>'}<button class="dl-b g" id="dl-quit">Quitter</button></div></div>`;
    ov.classList.add("show"); const a = $("#dl-again"); if (a) a.onclick = () => Kit.backToLobby(); $("#dl-quit").onclick = () => Kit.leave(); if (top.length > 1 || top[0].team === mt) sfx.win();
  }
  function showOver(d) {
    if (!G.round) return; if (d.nt && d.teams) return showOverTeams(d); $("#dl-end").classList.remove("show"); const ov = $("#dl-over"); const top = d.standings.filter((r) => r.place === 1);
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
    $("#dl-q").onchange = (e) => { G.quality = e.target.value; store.set("dl.quality", G.quality); if (R) { R.post.dispose(); R.post = new GLX.Post(R.renderer, G.quality); if (G.quality === "low") R.post.ok = false; if (R.refl) R.refl.dispose(); R.refl = new GLX.Refl(R.renderer, G.quality); if (G.quality === "low" || !R.post.ok) R.refl.ok = false; } resize(); if (G.round) buildArena(); };
    $("#dl-resume").onclick = () => ov.classList.remove("show"); $("#dl-leave").onclick = () => Kit.confirm("Quitter la partie en cours ?", () => { ov.classList.remove("show"); Kit.leave(); });
  }

  // ---------- boucle d'affichage ----------
  // reflexion du sol. Elle se coupe seule si le halo est coupe ou si la resolution automatique est tombee au plus bas, signe d'une machine juste.
  function drawReflection() {
    const rf = R.refl; if (!rf) return;
    if (!R.post.ok) rf.off = true;
    const a = R.renderer.__auto; if (a && a.scale < 0.64 && !rf.off) { rf.low = (rf.low || 0) + 1; if (rf.low > 240) rf.off = true; } else rf.low = 0;
    rf.run(R.scene, R.cam, G.arenaObj ? G.arenaObj.floor : null);
  }
  function frame() {
    requestAnimationFrame(frame); const now = performance.now(); const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    if (document.body.dataset.screen !== "game" || !R) return;
    if (now - G.pingAt > 1000 && G.cl) { G.pingAt = now; G.cl.ping(); }
    PicuiteGL.frame(() => { GLX.U.uTime.value = (now / 1000) % 3600; update(dt); drawReflection(); R.post.render(R.scene, R.cam, (now / 1000) % 100); G.nf = (G.nf || 0) + 1; if (R.post.ok && (G.nf === 40 || G.nf === 120 || G.nf === 300)) checkBlank(); });
  }
  // ma moto, affichée entre deux pas de simulation pour que le mouvement reste fluide à toutes les cadences d'écran
  function ownView(cl, me) {
    const s = S.cloneBike(me); const pv = cl.hist[(cl.L.tick - 1) & 255]; const f = clamp(cl.frac || 0, 0, 1);
    if (pv && pv.t === cl.L.tick - 1 && pv.st.alive && me.alive) { const a = pv.st; if (Math.hypot(me.x - a.x, me.z - a.z) < 3) { s.x = a.x + (me.x - a.x) * f; s.z = a.z + (me.z - a.z) * f; s.y = a.y + (me.y - a.y) * f; s.h = a.h + wrap(me.h - a.h) * f; } }
    return s;
  }
  function update(dt) {
    const cl = G.cl, r = G.round; if (!cl || !r || !cl.round || !G.bikes.length) return;
    // phase de la manche d'après l'horloge du serveur
    const st = cl.srvTick(); const go = r.go; let ph = G.phaseNow; G.st = st;
    if (ph !== "end") ph = st < go - 180 ? "intro" : st < go ? "count" : "play"; if (ph !== G.phaseNow && G.phaseNow !== "end") { G.phaseNow = ph; if (ph === "play") { banner("GO", "", 800); sfx.beep(true); } }
    if (ph === "count") { const n = Math.ceil((go - st) / 60); if (n !== G.cdN && n >= 1 && n <= 3) { G.cdN = n; banner(String(n), "", 900); sfx.beep(false); } }
    cl.advance(getCode);
    // l'arène se resserre, les murs avancent selon l'horloge du serveur
    if (cl.opt && cl.opt.shrink && G.arenaObj) {
      const zf = S.zoneAt(cl.opt, Math.floor(st)); SC.setZone(G.arenaObj, zf);
      if (!G.zoneWarn && G.phaseNow === "play" && zf < 1) { G.zoneWarn = true; banner("L'ARÈNE SE RESSERRE", "Les murs avancent", 2400); sfx.beep(true); }
    }
    // explosion dès l'impact, sans attendre la confirmation du serveur, et annulation si elle ne vient jamais
    const pd = cl.pdie;
    if (pd && !G.deadMine && !G.predShown && G.phaseNow === "play") onEvent({ e: "die", i: cl.mine, x: pd.x, y: pd.y, z: pd.z, why: pd.why, by: pd.by, tk: pd.t, pred: true });
    else if (!pd && G.predShown && G.deadMine && !G.srvDead) { G.deadMine = false; G.predShown = false; G.dcam = null; G.slowAt = 0; G.spec = -1; const bn = $("#dl-banner"); if (bn) bn.classList.remove("show", "hold"); }
    const ts = G.slowAt ? 0.2 + 0.8 * Math.pow(clamp((performance.now() - G.slowAt) / 1000, 0, 1), 2) : 1; const vdt = dt * ts;
    const me = cl.L.bike; const mi = cl.mine;
    // décroissance de l'écart visuel après une correction
    const vo = cl.visOff; const dk = Math.exp(-dt * 14); vo.x *= dk; vo.z *= dk; vo.y *= dk; vo.h *= dk;
    let alive = 0; const ta = [0, 0, 0];
    for (let i = 0; i < r.players.length; i++) {
      let s; if (i === mi && me) { s = ownView(cl, me); s.x += vo.x; s.z += vo.z; s.y += vo.y; s.h += vo.h; } else s = cl.remote(i);
      if (!s) continue; let d = G.disp[i];
      if (!d) d = G.disp[i] = S.cloneBike(s); else if (i !== mi) { const k = Math.min(1, dt * 22); d.x += (s.x - d.x) * k; d.z += (s.z - d.z) * k; d.y += (s.y - d.y) * k; d.h += wrap(s.h - d.h) * k; d.w = s.w; d.sp = s.sp; d.vy = s.vy; d.vyg = s.vyg; d.air = s.air; d.bst = s.bst; d.gh = s.gh; d.sh = s.sh; d.stuck = s.stuck; } else S.copyBike(s, d);
      d.alive = i === mi ? !G.deadMine : G.alive[i]; const vis = d.alive; if (vis) { alive++; if (r.teams) ta[r.players[i].team]++; } G.bikes[i].set(d, dt, vis);
      const pts = cl.trail(i); G.trails[i].update(pts, vis ? { x: d.x, y: d.y, z: d.z } : null, st, cl.life);
      const hex = hexOf(r.players[i]);
      if (vis && G.fx) {
        const fx = Math.cos(d.h), fz = Math.sin(d.h);
        if (d.bst > 0 && Math.random() < 0.9) G.fx.sparks(d.x - fx * 1.9, d.y, d.z - fz * 1.9, hex, -fx, -fz);
        if (d.stuck > 0.06 && Math.random() < 0.8) G.fx.sparks(d.x + fx * 0.8, d.y, d.z + fz * 0.8, "#ffd070", 0, 0);
        if (G.airPrev[i] && !d.air) G.fx.dust(d.x, d.y, d.z, hex);
      }
      if (G.burn) { if (G.airPrev[i] && !d.air) G.landT[i] = 0.35; G.landT[i] = Math.max(0, (G.landT[i] || 0) - dt); G.burn.lay(i, vis ? d : { air: true }, G.bikes[i].color, clamp(Math.max((Math.abs(d.w) - 1.7) * 0.85, d.bst > 0 ? 0.8 : 0, G.landT[i] * 3), 0, 1)); }
      G.airPrev[i] = !!d.air;
    }
    if (G.burn) G.burn.flush(); cl.cleanup(st); syncPickups(dt); bonusHud(me);
    const pxs = G.pxScale || 600; if (G.fx) G.fx.update(vdt, pxs * 0.9);
    // jauges et alertes, pour ma propre moto
    let kmh = 0;
    if (me && !G.deadMine) {
      kmh = me.sp * S.P.KMH;
      const jr = clamp(1 - me.jcd / S.P.JCD, 0, 1), br = clamp(me.bst > 0 ? me.bst / S.P.BDUR : me.it > 0 ? 1 : 0, 0, 1);
      const lim = typeof r.jumps === "number" ? r.jumps : -1, left = lim < 0 ? 99 : Math.max(0, lim - (me.jn || 0)); const jr2 = left > 0 ? jr : 0; const gj = $("#dl-gj"), gb = $("#dl-gb"); gj.style.display = lim === 0 ? "none" : ""; const tj = $("#dl-tj"); if (tj) tj.style.display = lim === 0 ? "none" : ""; const jl = $("#dl-jl"); if (jl) jl.textContent = lim > 0 ? " ×" + left : ""; gj.classList.toggle("ready", jr2 >= 1 && !me.air); gj.querySelector("s").style.width = jr2 * 100 + "%"; gb.style.display = r.bn === "aucun" ? "none" : ""; { const tb = $("#dl-tb"); if (tb) tb.style.display = r.bn === "aucun" ? "none" : ""; } gb.querySelector("s").style.width = br * 100 + "%";
      const warn = $("#dl-warn"); const w = me.stuck > 1.2 && G.phaseNow === "play"; warn.style.opacity = w ? 1 : 0; if (w) { warn.textContent = "Bloqué, explosion dans " + Math.max(0, Math.ceil(S.P.STUCK - me.stuck)) + " s"; if (Math.floor(me.stuck * 4) !== G.lastWarn) { G.lastWarn = Math.floor(me.stuck * 4); sfx.warn(); } }
      if (me.air && !G.wasAir) sfx.jump(); if (!me.air && G.wasAir) sfx.land(); G.wasAir = me.air; if (me.bst > 0 && !G.wasBoost) sfx.boost(); G.wasBoost = me.bst > 0;
      engine(G.phaseNow === "play", me.sp);
    } else { engine(false, 0); const w = $("#dl-warn"); if (w) w.style.opacity = 0; }
    const km = $("#dl-kmh"); if (km && (G.kmhShown | 0) !== (kmh | 0)) { G.kmhShown = kmh; km.textContent = Math.round(kmh); $("#dl-spbar").style.width = clamp((kmh - S.P.V0 * vmul() * S.P.KMH) / ((S.P.VB - S.P.V0) * vmul() * S.P.KMH), 0, 1) * 100 + "%"; }
    const al = $("#dl-alive"), ak = r.teams ? ta.join("-") : alive;
    if (al && G.aliveShown !== ak) { G.aliveShown = ak; al.innerHTML = r.teams ? Rules.TEAMS.slice(0, r.teams).map((x) => teamDot(x.id) + "<b>" + ta[x.id] + "</b>").join(" contre ") : "<b>" + alive + "</b> en vie"; }
    camera(vdt, mi, st); speedLines(dt, me && !G.deadMine && G.phaseNow === "play" ? me.sp : 0);
    // effets d'image
    const P = R.post.par; const bo = me && !G.deadMine && me.bst > 0 ? 1 : 0; G.bk += (bo - G.bk) * Math.min(1, dt * 6); G.dk += ((G.deadMine ? 0.5 : 0) - G.dk) * Math.min(1, dt * 3); G.flash = Math.max(0, G.flash - dt * 2.2);
    P.rad = G.bk * 0.9; P.ab = 0.006 + G.bk * 0.02 + G.shake * 0.012; P.dead = G.dk; P.flash = G.flash * 0.5; P.vig = 0.38 + G.bk * 0.12; P.bloom = R.post.ok ? G.bloomBase * (1 + G.bk * 0.25 + G.flash * 0.5) : 0;
  }
  // Lignes de vitesse sur les bords de l'écran, plus nombreuses et plus vives quand la moto accélère. Légères, coupées en qualité basse et en mouvement réduit.
  const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const SL = { cv: null, cx: null, n: 26, a: [], t: 0 };
  function speedLines(dt, sp) {
    if (REDUCED || G.quality === "low") return;
    if (!SL.cv) { SL.cv = $("#dl-lines"); if (!SL.cv) return; SL.cx = SL.cv.getContext("2d"); for (let i = 0; i < SL.n; i++) SL.a.push({ an: Math.random() * 6.283, r: Math.random(), v: 0.6 + Math.random() * 0.8, w: 1 + Math.random() * 1.6 }); }
    SL.t += dt; if (SL.t < 0.033) return; const step = SL.t; SL.t = 0;
    const W = SL.cv.clientWidth, H = SL.cv.clientHeight; if (!W) return; const w2 = W >> 1, h2 = H >> 1; if (SL.cv.width !== w2 || SL.cv.height !== h2) { SL.cv.width = w2; SL.cv.height = h2; }
    const k = clamp((sp - S.P.V0 * vmul() - 2) / ((S.P.VB - S.P.V0) * vmul()), 0, 1); const c = SL.cx; c.clearRect(0, 0, w2, h2); if (k <= 0.02 && !SL.on) return; SL.on = k > 0.02;
    const cxm = w2 / 2, cym = h2 * 0.46, R0 = Math.hypot(cxm, cym); c.lineCap = "round";
    for (let i = 0; i < SL.n; i++) {
      const l = SL.a[i]; l.r += step * l.v * (0.5 + k * 1.6); if (l.r > 1) { l.r = 0.02; l.an = Math.random() * 6.283; l.v = 0.6 + Math.random() * 0.8; }
      const r1 = R0 * (0.42 + l.r * 0.62), r2 = r1 + R0 * (0.05 + k * 0.16) * l.r; const ca = Math.cos(l.an), sa = Math.sin(l.an);
      c.strokeStyle = "rgba(190,240,255," + (0.07 + 0.3 * k) * Math.sin(Math.min(1, l.r) * 3.1416) + ")"; c.lineWidth = l.w * (0.6 + k);
      c.beginPath(); c.moveTo(cxm + ca * r1, cym + sa * r1); c.lineTo(cxm + ca * r2, cym + sa * r2); c.stroke();
    }
  }
  // si l'image finale est vide alors que le post-traitement est actif, on revient à l'affichage direct
  function checkBlank() {
    try {
      const gl = R.renderer.getContext(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; const px = new Uint8Array(4); let first = null, diff = 0, bright = 0;
      for (let i = 1; i <= 9; i++) for (let j = 1; j <= 6; j++) { gl.readPixels(Math.floor(w * i / 10), Math.floor(h * j / 7), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = [px[0], px[1], px[2]]; bright += c[0] + c[1] + c[2]; if (!first) first = c; else diff = Math.max(diff, Math.abs(c[0] - first[0]), Math.abs(c[1] - first[1]), Math.abs(c[2] - first[2])); }
      if (diff < 3 || bright < 6) { R.post.ok = false; R.post.par.bloom = 0; if (window.console) console.warn("Deadlight, halo désactivé, image vide"); }
    } catch (e) { /* lecture impossible */ }
  }
  // fraction du trait de l'objectif à la caméra qui reste dégagée, les blocs pleins cachent la vue
  function occlude(ar, ox, oy, oz, cx, cy, cz) {
    let best = 1; const dx = cx - ox, dz = cz - oz;
    for (let i = 0; i < ar.surfaces.length; i++) {
      const s = ar.surfaces[i]; if (s.t !== "box") continue; const x0 = s.x - s.w / 2 - 0.6, x1 = s.x + s.w / 2 + 0.6, z0 = s.z - s.d / 2 - 0.6, z1 = s.z + s.d / 2 + 0.6;
      if (ox > x0 && ox < x1 && oz > z0 && oz < z1) continue;
      let t0 = -1e9, t1 = 1e9;
      if (Math.abs(dx) > 1e-6) { const a = (x0 - ox) / dx, b = (x1 - ox) / dx; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (ox < x0 || ox > x1) continue;
      if (Math.abs(dz) > 1e-6) { const a = (z0 - oz) / dz, b = (z1 - oz) / dz; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (oz < z0 || oz > z1) continue;
      if (t1 < t0 || t0 <= 0 || t0 >= best) continue;
      const y = oy + (cy - oy) * t0; if (y > s.bot - 0.4 && y < s.top + 0.5) best = t0;
    }
    return best;
  }
  const ease = (u) => u * u * (3 - 2 * u);
  function camera(dt, mi, st) {
    const C = G.cam; const r = G.round; const ar = G.ar; let tgt = G.deadMine ? (G.spec >= 0 ? G.spec : -1) : mi; let d = tgt >= 0 ? G.disp[tgt] : null;
    const dc = G.dcam && G.deadMine && performance.now() - G.dcam.at < 1800 ? G.dcam : null; if (dc) { tgt = mi; d = dc.d; }
    if (!d || (tgt !== mi && !G.alive[tgt] && G.deadMine)) { // personne à suivre, vue d'ensemble de l'arène
      const t = performance.now() / 9000; const rr = Math.max(ar.hx, ar.hz) * 0.75; C.x += (Math.cos(t) * rr - C.x) * Math.min(1, dt * 1.2); C.z += (Math.sin(t) * rr * 0.8 - C.z) * Math.min(1, dt * 1.2); C.y += (rr * 0.5 - C.y) * Math.min(1, dt * 1.2);
      R.cam.position.set(C.x, C.y, C.z); R.cam.lookAt(0, 4, 0); R.cam.fov = 56; R.cam.updateProjectionMatrix(); GLX.U.uFocus.value.set(0, 0, 0); return;
    }
    if (!C.init) { C.yaw = d.h; C.x = d.x - Math.cos(d.h) * 60; C.z = d.z - Math.sin(d.h) * 60; C.y = 38; C.init = true; C.bo = 0; C.roll = 0; }
    if (dc) C.yaw += dt * 1.1; else C.yaw += wrap(d.h - C.yaw) * Math.min(1, dt * 4.4);
    C.bo += ((d.bst > 0 ? 1 : 0) - C.bo) * Math.min(1, dt * 4);
    const dist = 11.5 + (d.sp - S.P.V0 * vmul()) * 0.14 + C.bo * 2.4 + (dc ? 7 : 0), h = 4.9 + d.y * 0.55 + C.bo * 0.4 + (dc ? 3 : 0); const fx = Math.cos(C.yaw), fz = Math.sin(C.yaw);
    // plan d'ouverture, la caméra tourne autour de la moto avant de se poser derrière
    let u = 1; if (G.phaseNow === "intro" && tgt === mi) u = clamp((st - (r.go - 330)) / 150, 0, 1);
    const e = ease(u); const ang = C.yaw + Math.PI * (1 - e) * 0.85; const rad = dist + (66 - dist) * (1 - e), ht = h + (36 - h) * (1 - e);
    let px = d.x - Math.cos(ang) * rad, pz = d.z - Math.sin(ang) * rad, py = d.y * 0.6 + ht;
    const oy = d.y + 1.5; if (u >= 1) { const f = occlude(ar, d.x, oy, d.z, px, py, pz); const k = clamp(f * 0.9, 0.3, 1); px = d.x + (px - d.x) * k; pz = d.z + (pz - d.z) * k; py = oy + (py - oy) * k + (1 - k) * 4; }
    const rate = u < 1 ? 5 : 12; C.x += (px - C.x) * Math.min(1, dt * rate); C.z += (pz - C.z) * Math.min(1, dt * rate); C.y += (py - C.y) * Math.min(1, dt * (u < 1 ? 5 : 8));
    G.shake = Math.max(0, G.shake - dt * 1.6); const sh = G.shake * 0.7;
    R.cam.position.set(C.x + (Math.random() - 0.5) * sh, C.y + (Math.random() - 0.5) * sh, C.z + (Math.random() - 0.5) * sh);
    const la = 9 * e; R.cam.lookAt(d.x + fx * la, d.y * 0.5 + 1.5 + (1 - e) * 1.5, d.z + fz * la);
    const roll = clamp(-d.w * 0.022, -0.07, 0.07) * (u >= 1 ? 1 : 0); C.roll += (roll - C.roll) * Math.min(1, dt * 5); R.cam.rotateZ(C.roll);
    const tf = 58 + (d.sp - S.P.V0 * vmul()) * 0.6 + C.bo * 6 + clamp(Math.abs(d.w) * 1.6, 0, 3) - (1 - e) * 8; C.fov += (tf - C.fov) * Math.min(1, dt * 5); if (Math.abs(R.cam.fov - C.fov) > 0.05) { R.cam.fov = C.fov; R.cam.updateProjectionMatrix(); G.pxScale = R.renderer.domElement.height * 0.5 / Math.tan(C.fov * Math.PI / 360); }
    GLX.U.uFocus.value.set(d.x, d.y, d.z);
  }

  // ---------- salon ----------
  let prevNode = null;
  function renderPreview(box, room) {
    if (!prevNode) {
      prevNode = el("div", { class: "dl-arenas" });
      prevNode.appendChild(el("p", { class: "muted small", text: "Flèches gauche et droite pour tourner, flèche haut pour accélérer, Espace pour sauter, E pour déclencher un bonus. Sur téléphone, touche la moitié gauche ou droite de l'écran." }));
    }
    if (prevNode.parentNode !== box) box.appendChild(prevNode);
    if (!teamNode) teamNode = el("div", { class: "dl-teams" });
    if (teamNode.parentNode !== box) box.insertBefore(teamNode, prevNode);
    renderTeams(teamNode, room);
  }
  // les équipes du salon. Chacun change la sienne, l'hôte place aussi les autres joueurs et les bots.
  let teamNode = null;
  function renderTeams(node, room) {
    node.innerHTML = ""; const st = room.settings || {}; const nt = Rules.teamCount(st.mode);
    if (!nt) { node.style.display = "none"; return; }
    node.style.display = ""; const host = Kit.isHost(); const n = room.players.length, need = nt * 2;
    node.appendChild(el("h4", { text: nt === 2 ? "🤝 Les équipes du 2 contre 2" : "🔱 Les équipes du 2 contre 2 contre 2" }));
    if (n !== need) node.appendChild(el("p", { class: "dl-tw", text: "Il faut exactement " + need + " pilotes dans ce mode, il y en a " + n + ". " + (n < need ? "Ajoute " + (need - n > 1 ? need - n + " bots ou joueurs" : "un bot ou un joueur") + "." : "Retire " + (n - need > 1 ? n - need + " joueurs" : "un joueur") + ".") }));
    if (st.teamPick === "tirage") { node.appendChild(el("p", { class: "muted small", text: "Les équipes seront tirées au sort au lancement de la partie, puis gardées jusqu'à la fin." })); return; }
    const cols = el("div", { class: "dl-tcols n" + nt });
    Rules.TEAMS.slice(0, nt).forEach((T0) => {
      const t = T0.id, mem = room.players.filter((p) => p.team === t);
      const col = el("div", { class: "dl-tcol t" + t }, [el("div", { class: "dl-thead", text: T0.name + " " + mem.length + " sur 2" })]);
      mem.forEach((p) => {
        const can = p.you || host;
        col.appendChild(el("div", { class: "dl-tmem" }, [el("span", { class: "nm", text: p.name + (p.isBot ? " (bot)" : "") + (p.you ? " (toi)" : "") }),
          can ? el("button", { class: "btn btn--tiny", title: "Passer dans l'équipe suivante", text: "⇄", onclick: () => Kit.socket.emit("dl:team", { id: p.id, team: (t + 1) % nt }) }) : null]));
      });
      for (let k = mem.length; k < 2; k++) col.appendChild(el("div", { class: "dl-tmem free", text: "Place libre" }));
      cols.appendChild(col);
    });
    node.appendChild(cols);
  }
  // décor vivant derrière l'accueil et le salon, coupé dès que la partie commence
  function attractWanted() { const n = document.body.dataset.screen; return (!n || n === "home" || n === "lobby") && G.quality !== "low" && !(window.PicuiteGL && PicuiteGL.compat && PicuiteGL.compat()) && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function attractSync() {
    const cv = document.getElementById("dl-attract"); if (!cv || !window.DLAttract) return;
    if (attractWanted()) { if (!DLAttract.on) { const ok = DLAttract.start({ canvas: cv, quality: isTouch ? "medium" : G.quality, pixelRatio: isTouch ? 1 : 1.25, arenaId: ["port", "toits", "autoroute", "usine"][Math.floor(Math.random() * 4)] }); document.documentElement.classList.toggle("dl-live", !!ok); } }
    else if (DLAttract.on) { DLAttract.stop(); document.documentElement.classList.remove("dl-live"); const nc = document.createElement("canvas"); nc.id = "dl-attract"; nc.setAttribute("aria-hidden", "true"); cv.replaceWith(nc); }
  }
  function onInit() {
    setTimeout(attractSync, 60); Kit.on("screen", () => attractSync());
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
      { title: "La vitesse", text: "Ta moto avance toujours à vitesse automatique, assez tranquille. Maintiens la flèche haut pour accélérer jusqu'à un palier, le même pour tout le monde, et relâche pour revenir à la vitesse automatique. Plus on va vite, plus la moto tourne large." },
      { title: "Sauter", text: "Espace fait sauter la moto, dans la limite fixée dans les réglages du salon, un, deux ou trois par manche. En l'air, la traînée que tu laisses reste en hauteur, donc on peut passer dessous, et toi tu peux survoler celles du sol. Il y a un long délai avant le saut suivant, donc réfléchis." },
      { title: "Ta propre traînée", text: "Elle devient dangereuse pour toi après une fraction de seconde. Ne te piège pas tout seul. Les traînées disparaissent peu à peu, de la plus ancienne à la plus récente." },
      { title: "Les bonus", text: "Ramasse un bonus sur la piste, il reste en réserve et un message te dit d'appuyer sur E pour le déclencher. Le turbo donne une grosse poussée de vitesse, le fantôme te laisse traverser les traînées pendant trois secondes, le bouclier te protège d'une traînée pendant six secondes. On garde un seul bonus à la fois, le nouveau remplace l'ancien." },
      { title: "Les murs", text: "Rester bloqué plus de cinq secondes contre un mur ou un obstacle fait exploser ta moto, pour éviter de se cacher dans un coin." },
      { title: "Les équipes", text: "Choisis 2 contre 2 avec quatre pilotes, ou 2 contre 2 contre 2 avec six, bots compris. Les deux pilotes d'une équipe ont exactement la même couleur, et tu traverses toutes les traînées de ta couleur sans danger. La dernière équipe en vie gagne la manche. Quand tu tombes, la caméra suit ton allié." },
      { title: "Les arènes", text: "Onze arènes avec des rampes, des ponts, des plateformes et des passages étroits. Une rampe permet de monter ou de décoller, un pont se traverse dessus comme dessous." },
    ],
    theme: { a1: "#18e6ff", a2: "#ff2ea8", bg1: "#1a0a3a", bg2: "#03050f" },
    renderPreview, onInit,
  });
})();
