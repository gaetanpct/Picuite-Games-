// ============================================================
// GRAND LARGUE — Interface de jeu, barre locale, réseau, affichage et sons (client)
// ============================================================
(function () {
  const { el, $, toast, store } = Kit;
  const S = GlSim, Cr = GlCourse, Rules = GlRules, SC = GlScene, BV = GlBoats, Bot = GlBot;
  const T = THREE; const TAU = Math.PI * 2; const D2R = S.D2R;
  const COLORS = [
    { name: "Rouge", hex: "#e8453c" }, { name: "Bleu", hex: "#2f78d1" }, { name: "Vert", hex: "#3aa653" }, { name: "Jaune", hex: "#f2c230" },
    { name: "Violet", hex: "#8a55c8" }, { name: "Orange", hex: "#f08a24" }, { name: "Rose", hex: "#ee6fb0" }, { name: "Turquoise", hex: "#25b9b0" },
  ];
  const clamp = S.clamp;
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0 && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent));
  if (isTouch) document.documentElement.classList.add("touch");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtT = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60), r = Math.floor(s - m * 60); return m + " min " + (r < 10 ? "0" : "") + r + " s"; };
  const ord = (n) => (n === 1 ? "1er" : n + "e");
  const KN = 1.35; // affichage de la vitesse en nœuds
  const DEBUG = /[?&]debug/.test(location.search);

  const G = {
    msg: null, C: null, W: null, world: null, views: {}, ids: [], idx: {}, mine: null, me: null, snaps: [], off: null, cells: [], phase: "none",
    keys: {}, spiWant: false, tackReq: false, cam: { mode: 0, yaw: 0, pitch: 0, x: 0, y: 30, z: 0, init: false, lookYaw: 0, lookPitch: 0 }, quality: store.get("gl.quality", isTouch ? "medium" : "high"),
    last: 0, acc: 0, offN: 0, lastSend: 0, hudAt: 0, mapAt: 0, leg: 0, started: false, ocs: false, done: false, place: 0, finTime: 0, order: [], flags: [], legs: [], results: null, ready: {}, gun: false, cd: null, auto: DEBUG && /[?&]auto/.test(location.search), bot: null, evs: [], others: [],
  };
  const myPid = () => { const p = Kit.me(); return p ? p.id : null; };
  const pInfo = (id) => (G.msg && G.msg.players.find((p) => p.id === id)) || null;
  const colorOf = (id) => { const d = pInfo(id); return d ? COLORS[d.color % 8].hex : "#fff"; };
  const nameOf = (id) => { const d = pInfo(id); return d ? d.name : "?"; };
  const now = () => Date.now() + (G.off || 0);
  const raceT = () => (G.msg ? (now() - G.msg.t0) / 1000 : 0);

  // ---------- sons, fabriqués à la volée ----------
  const SND = (function () {
    let ac = null, master = null, wind = null, water = null, flap = null, muted = store.get("gl.mute", "0") === "1";
    function noiseBuf() { const n = ac.sampleRate * 2; const b = ac.createBuffer(1, n, ac.sampleRate); const d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5 + w * 0.08; } return b; }
    function loop(freq, q, type) { const s = ac.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); return { g, f }; }
    function unlock() { if (ac) { if (ac.state === "suspended") ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination); wind = loop(600, 0.4, "lowpass"); water = loop(900, 0.8, "bandpass"); flap = loop(260, 1.4, "bandpass"); } catch (e) { ac = null; } }
    function tone(f, d, type, v, delay, to) { if (!ac || muted) return; const t = ac.currentTime + (delay || 0); const o = ac.createOscillator(); const g = ac.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05); }
    function burst(d, v, f) { if (!ac || muted) return; const s = ac.createBufferSource(); s.buffer = noiseBuf(); const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = f || 800; const g = ac.createGain(); const t = ac.currentTime; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + d + 0.05); }
    return {
      unlock, get muted() { return muted; },
      setMute(m) { muted = m; store.set("gl.mute", m ? "1" : "0"); if (master) master.gain.value = m ? 0 : 0.8; },
      amb(kn, v, luff, on) { if (!ac) return; const t = ac.currentTime; const k = on ? 1 : 0;
        wind.g.gain.setTargetAtTime(k * clamp(0.025 + kn / 600, 0, 0.09), t, 0.3); wind.f.frequency.setTargetAtTime(400 + kn * 30, t, 0.3);
        water.g.gain.setTargetAtTime(k * clamp(v / 140, 0, 0.1), t, 0.2); water.f.frequency.setTargetAtTime(500 + v * 70, t, 0.2);
        flap.g.gain.setTargetAtTime(k * luff * (0.04 + 0.04 * Math.abs(Math.sin(t * 9))), t, 0.05); },
      beep(hi) { tone(hi ? 1180 : 760, hi ? 0.5 : 0.16, "square", 0.08); },
      gun() { burst(0.9, 0.9, 500); tone(70, 0.6, "sine", 0.5, 0, 40); },
      mark() { tone(880, 0.18, "triangle", 0.16); tone(1320, 0.3, "triangle", 0.14, 0.12); },
      finish() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, "triangle", 0.15, i * 0.12)); },
      bad() { tone(300, 0.35, "sawtooth", 0.08, 0, 160); },
      bump() { burst(0.25, 0.4, 300); tone(90, 0.2, "sine", 0.3); },
      splash() { burst(0.6, 0.35, 1600); },
      click() { tone(1400, 0.05, "square", 0.05); },
    };
  })();

  // ---------- écran ----------
  let R = null, canvas, hud;
  function buildGame() {
    const sc = $("#screen-game"); sc.innerHTML = ""; canvas = el("canvas", { id: "gl-canvas" }); sc.appendChild(canvas);
    hud = el("div", { class: "gl-hud" });
    hud.innerHTML = `
      <div class="gl-board" id="gl-board"></div>
      <div class="gl-top"><div class="gl-pill" id="gl-race"></div><div class="gl-pill gl-next" id="gl-next"></div></div>
      <div class="gl-feed" id="gl-feed"></div>
      <div class="gl-btns"><button class="gl-btn" id="gl-cam" title="Changer de caméra, touche C">🎥</button><button class="gl-btn" id="gl-snd" title="Son">🔊</button><button class="gl-btn" id="gl-menu" title="Menu">⚙️</button></div>
      <div class="gl-rose"><canvas id="gl-rose" width="300" height="300"></canvas><div class="gl-allure" id="gl-allure"></div></div>
      <div class="gl-speed"><b id="gl-v">0</b><span>nœuds</span><div class="gl-tags" id="gl-tags"></div></div>
      <div class="gl-map"><canvas id="gl-map" width="360" height="360"></canvas></div>
      <div class="gl-banner" id="gl-banner"></div>
      <div class="gl-help" id="gl-help"></div>
      <div class="gl-touch"><button class="gl-tb" id="tb-l">◀</button><div class="gl-tmid"><button class="gl-tb2" id="tb-spi">Spi</button><button class="gl-tb2" id="tb-tack">Virer</button><button class="gl-tb2" id="tb-brake">Choquer</button></div><button class="gl-tb" id="tb-r">▶</button></div>
      <div class="gl-ov" id="gl-res"></div><div class="gl-ov" id="gl-pause"></div>`;
    sc.appendChild(hud);
    $("#gl-snd").onclick = () => { SND.unlock(); SND.setMute(!SND.muted); $("#gl-snd").textContent = SND.muted ? "🔇" : "🔊"; };
    $("#gl-snd").textContent = SND.muted ? "🔇" : "🔊";
    $("#gl-cam").onclick = () => { G.cam.mode = (G.cam.mode + 1) % 3; G.cam.init = false; feed("Caméra " + ["poursuite", "haute", "au ras de l'eau"][G.cam.mode]); };
    $("#gl-menu").onclick = () => showMenu();
    bindInput();
  }
  function banner(big, sub, ms, cls) {
    const b = $("#gl-banner"); if (!b) return; b.className = "gl-banner show" + (cls ? " " + cls : ""); b.innerHTML = "";
    if (big) b.appendChild(el("div", { class: "big", text: big })); if (sub) b.appendChild(el("div", { class: "sub", text: sub }));
    clearTimeout(G.banT); if (ms) G.banT = setTimeout(() => { b.className = "gl-banner"; }, ms);
  }
  function feed(html) { const f = $("#gl-feed"); if (!f) return; const d = el("div", { html }); f.appendChild(d); while (f.children.length > 4) f.removeChild(f.firstChild); setTimeout(() => d.remove(), 5200); }
  const dot = (id) => `<i class="dot" style="background:${colorOf(id)}"></i><b>${esc(nameOf(id))}</b>`;
  function showMenu() {
    const p = $("#gl-pause"); p.innerHTML = ""; p.classList.add("show");
    const q = el("div", { class: "gl-card" }, [
      el("h2", { text: "Menu" }),
      el("p", { class: "muted", text: "Qualité de l'affichage" }),
      el("div", { class: "row" }, ["low", "medium", "high"].map((k) => el("button", { class: "btn btn--small " + (G.quality === k ? "btn--accent" : "btn--ghost"), text: { low: "Légère", medium: "Moyenne", high: "Belle" }[k], onclick: () => { setQuality(k); showMenu(); } }))),
      el("div", { class: "row" }, [el("button", { class: "btn btn--ghost", text: "Comment jouer", onclick: () => { p.classList.remove("show"); Kit.showModal("Comment jouer", helpNodes()); } }), el("button", { class: "btn btn--ghost", text: "Quitter la partie", onclick: () => Kit.confirm("Quitter la partie en cours ?", () => { p.classList.remove("show"); Kit.leave(); }) })]),
      el("button", { class: "btn btn--accent", text: "Reprendre", onclick: () => p.classList.remove("show") }),
    ]);
    p.appendChild(q);
  }

  // ---------- rendu ----------
  function initRender() {
    if (R) return true; let renderer;
    try { renderer = PicuiteGL.create(T, canvas, G.quality === "low" ? "low" : "high"); } catch (e) { return false; }
    renderer.shadowMap.enabled = G.quality !== "low"; renderer.shadowMap.type = T.PCFSoftShadowMap; if (T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    const scene = new T.Scene(); const cam = new T.PerspectiveCamera(55, 1, 0.5, 2400); R = { renderer, scene, cam };
    PicuiteGL.watch(canvas, () => resize()); window.addEventListener("resize", resize); resize(); G.last = performance.now(); requestAnimationFrame(loop); return true;
  }
  function resize() { if (!R) return; const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; const dpr = Math.min(devicePixelRatio || 1, G.quality === "high" ? 2 : G.quality === "medium" ? 1.25 : 1); R.renderer.setPixelRatio(dpr); R.renderer.setSize(w, h, false); R.cam.aspect = w / Math.max(1, h); R.cam.updateProjectionMatrix(); }
  function setQuality(q) { G.quality = q; store.set("gl.quality", q); if (R) { R.renderer.shadowMap.enabled = q !== "low"; resize(); } if (G.msg) buildRace(G.msg, true); }

  // ---------- manche ----------
  function disposeRace() { Object.values(G.views).forEach((v) => v.dispose()); G.views = {}; if (G.world) { G.world.dispose(); G.world = null; } }
  function buildRace(msg, keep) {
    if (!initRender()) return toast("Ton navigateur ne peut pas afficher la 3D.", "error");
    disposeRace(); G.msg = msg; G.C = msg.C; G.W = Cr.windOf(msg.C); G.mine = myPid();
    if (!keep || G.off == null) G.off = msg.now - Date.now();
    G.ids = msg.players.map((p) => p.id); G.idx = {}; G.ids.forEach((id, i) => { G.idx[id] = i; });
    G.world = new SC.World(R.scene, G.C, G.quality); G.world.setHelp(G.C.help);
    GlScene.current = G.world; PicuiteGL.sky(R.scene, $("#screen-game"), G.world.amb.top, G.world.amb.hor, T);
    msg.players.forEach((p, i) => { G.views[p.id] = new BV.BoatView(R.scene, { color: COLORS[p.color % 8].hex, num: i + 1, name: p.id === G.mine ? null : p.name, me: p.id === G.mine, night: !!G.world.amb.night }); });
    const st = msg.boats.find((b) => b.id === G.mine);
    if (!keep || !G.me) {
      const sp = G.C.spawns[G.idx[G.mine]] || G.C.spawns[0];
      G.me = S.newBoat(st ? st.x : sp.x, st ? st.z : sp.z, st ? st.h : sp.h); G.me.id = G.mine; G.me.v = st ? st.v : 0;
      G.leg = st ? st.leg : 0; G.started = st ? st.started : false; G.ocs = st ? st.ocs : false; G.done = st ? st.done : false; G.place = st ? st.place : 0; G.finTime = st ? st.time : 0;
      G.spiWant = false; G.gun = raceT() >= 0; G.cd = null; G.cam.init = false; G.snaps = []; G.results = null; G.lastLocal = { x: G.me.x, z: G.me.z };
      G.bot = G.auto ? Bot.makeBot("skipper", "moi") : null;
    }
    G.phase = "race"; $("#gl-res").classList.remove("show");
    document.body.dataset.gl = "race";
    const lab = G.C.mode === "iles" ? "Tour des îles" : "Régate";
    const amb = (Rules.AMBIANCES.find((a) => a.value === G.C.amb) || {}).label || "";
    const wind = { leger: "Petit temps", moyen: "Bonne brise", fort: "Vent frais" }[G.C.windId] || "";
    if (raceT() < -msg.pre / 1000) banner("Manche " + (msg.raceIdx + 1) + " sur " + msg.total, lab + " · " + amb + " · " + wind, 3400, "intro");
    const h = $("#gl-help"); h.style.opacity = 1; h.innerHTML = isTouch ? "Boutons ◀ ▶ pour barrer. Spi au portant, Virer pour changer de bord, Choquer pour ralentir." : "<kbd>←</kbd> <kbd>→</kbd> barrer · <kbd>Espace</kbd> virer de bord · <kbd>↑</kbd> spi · <kbd>↓</kbd> choquer · <kbd>C</kbd> caméra · <kbd>F</kbd> <kbd>H</kbd> <kbd>T</kbd> <kbd>G</kbd> regarder";
    setTimeout(() => { if (h) h.style.opacity = 0; }, 14000);
    drawMapBase(); renderBoard();
  }

  // ---------- réseau ----------
  function attach() {
    const s = Kit.socket; if (!s || s.__gl) return; s.__gl = true;
    s.on("gl:race", (m) => { const same = G.msg && G.msg.t0 === m.t0 && G.msg.raceIdx === m.raceIdx; buildRace(m, same); });
    s.on("gl:snap", (d) => {
      if (!G.msg) return; const o = d.now - Date.now(); if (G.off == null || o > G.off || G.offN++ % 50 === 0) G.off = G.off == null ? o : Math.max(o, G.off - 5);
      G.snaps.push(d); if (G.snaps.length > 30) G.snaps.shift(); G.order = d.order.map((i) => G.ids[i]);
      // l'état officiel de mon bateau vient du serveur
      const mine = d.b[G.idx[G.mine]]; if (mine) { const leg = mine[8], fl = mine[7]; if (leg > G.leg || (leg < G.leg && (G.legHold || 0) < now() - 1500)) G.leg = leg; G.ocs = !!(fl & 2); if (fl & 8) G.started = true; if (fl & 1) G.done = true; }
    });
    s.on("gl:ev", (e) => onEvent(e));
    s.on("gl:results", (r) => showResults(r));
    s.on("gl:readyState", (r) => { G.ready = r.ready || {}; if (G.results) renderResults(); });
  }
  function onEvent(e) {
    const mine = e.id === G.mine; const d = e.id ? dot(e.id) : "";
    if (e.k === "gun") { G.gun = true; SND.gun(); if (!G.ocs) banner("Partez !", "Bon vent", 1800, "go"); return; }
    if (e.k === "ocs") { if (mine) { G.ocs = true; SND.bad(); banner("Rappel individuel", "Tu étais au-delà de la ligne au départ. Repasse sous la ligne, puis coupe-la de nouveau.", 5200, "warn"); } else feed(d + " part trop tôt, rappel"); return; }
    if (e.k === "clear") { if (mine) { G.ocs = false; banner("Rappel réparé", "Coupe maintenant la ligne de départ", 2500); } return; }
    if (e.k === "start") { if (mine) { G.started = true; G.leg = Math.max(G.leg, 1); } return; }
    if (e.k === "mark") {
      if (mine) { G.leg = Math.max(G.leg, e.leg); SND.mark(); const nx = G.C.legs[e.leg]; banner(e.name + " franchie", nx ? "Cap sur " + nx.name.toLowerCase() : "", 2200); }
      else { const pl = G.order.indexOf(e.id) + 1; if (pl === 1) feed(d + " passe " + e.name.toLowerCase() + " en tête"); }
      return;
    }
    if (e.k === "finish") {
      if (mine) { G.done = true; G.place = e.place; G.finTime = e.t; SND.finish(); banner(e.place === 1 ? "Victoire !" : "Ligne franchie, " + ord(e.place), "en " + fmtT(e.t), 5000, e.place === 1 ? "go" : ""); }
      else feed(d + " franchit la ligne, " + ord(e.place));
      return;
    }
    if (e.k === "broach" && !mine) return;
  }

  // ---------- commandes ----------
  function bindInput() {
    const down = (e) => {
      if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      const k = e.code; if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k)) e.preventDefault();
      if (G.keys[k]) return; G.keys[k] = true; SND.unlock();
      if (k === "ArrowUp") { G.spiWant = !G.spiWant; SND.click(); }
      if (k === "Space") G.tackReq = true;
      if (k === "KeyC") { G.cam.mode = (G.cam.mode + 1) % 3; G.cam.init = false; }
      if (k === "Escape") showMenu();
    };
    const up = (e) => { G.keys[e.code] = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", () => { G.keys = {}; });
    const hold = (id, key) => { const b = $(id); if (!b) return; const on = (ev) => { ev.preventDefault(); SND.unlock(); G.keys[key] = true; b.classList.add("on"); }; const off = (ev) => { ev.preventDefault(); G.keys[key] = false; b.classList.remove("on"); }; b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("pointerleave", off); };
    hold("#tb-l", "ArrowLeft"); hold("#tb-r", "ArrowRight"); hold("#tb-brake", "ArrowDown");
    $("#tb-spi").addEventListener("pointerdown", (e) => { e.preventDefault(); SND.unlock(); G.spiWant = !G.spiWant; });
    $("#tb-tack").addEventListener("pointerdown", (e) => { e.preventDefault(); SND.unlock(); G.tackReq = true; });
    // regarder autour à la souris
    let drag = null; canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; }); window.addEventListener("pointerup", () => { drag = null; });
    window.addEventListener("pointermove", (e) => { if (!drag || isTouch) return; G.cam.lookYaw -= (e.clientX - drag.x) * 0.006; G.cam.lookPitch = clamp(G.cam.lookPitch + (e.clientY - drag.y) * 0.004, -0.5, 0.9); drag = { x: e.clientX, y: e.clientY }; });
  }

  // ---------- boucle ----------
  function othersNow() {
    // interpolation des autres bateaux, avec un petit retard pour lisser
    const list = []; const sn = G.snaps; if (!sn.length) return list;
    const tR = now() - 140; let a = sn[0], b = sn[sn.length - 1];
    for (let i = sn.length - 1; i > 0; i--) { if (sn[i - 1].now <= tR) { a = sn[i - 1]; b = sn[i]; break; } }
    const k = b.now === a.now ? 1 : clamp((tR - a.now) / (b.now - a.now), 0, 1.3);
    G.ids.forEach((id, i) => {
      if (id === G.mine) return; const pa = a.b[i], pb = b.b[i]; if (!pa || !pb) return;
      const x = pa[0] + (pb[0] - pa[0]) * k, z = pa[1] + (pb[1] - pa[1]) * k; const h = pa[2] + S.angDiff(pb[2], pa[2]) * k;
      list.push({ id, x, z, h, v: pa[3] + (pb[3] - pa[3]) * k, heel: pa[4] + (pb[4] - pa[4]) * k, spi: pb[5], rud: pb[6], fl: pb[7], leg: pb[8], done: !!(pb[7] & 1), broach: !!(pb[7] & 4) });
    });
    return list;
  }
  function loop(ts) {
    requestAnimationFrame(loop);
    const dtr = Math.max(0, (ts - G.last) / 1000); G.last = ts; const dt = Math.min(0.1, dtr); G.dtReal = Math.min(1, dtr);
    if (!R || !G.msg || !G.world || !G.me) { if (R) PicuiteGL.frame(() => R.renderer.render(R.scene, R.cam)); return; }
    PicuiteGL.frame(() => frame(dt));
  }
  function inputs(tr) {
    const k = G.keys; let steer = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0);
    // flèche droite, le bateau tourne vers la droite, c'est à dire que son cap diminue dans ce repère
    steer = -steer;
    const inp = { steer, brake: !!k.ArrowDown, spi: G.spiWant, tack: G.tackReq }; G.tackReq = false;
    return inp;
  }
  function frame(dt) {
    const C = G.C, W = G.W, B = G.me; const tr = raceT(); const time = performance.now() / 1000;
    const active = tr > -G.msg.pre / 1000 && !G.done;
    S.gustCells(W, tr, G.cells);
    const others = G.others = othersNow();
    // ma barre, en petits pas réguliers
    // la simulation suit le temps réel même quand l'affichage rame, jusqu'à une seconde d'un coup
    G.acc = Math.min(1.2, G.acc + (G.dtReal || dt)); let n = 0; const h = 1 / 60;
    while (G.acc >= h && n < 70) {
      G.acc -= h; n++;
      const w = S.windAt(W, B.x, B.z, tr, G.cells, others, G.mine);
      let inp = active ? inputs(tr) : { steer: 0, brake: true, spi: false };
      if (active && G.bot) inp = Bot.decide(G.bot, B, { C, W, t: tr, leg: G.leg, boats: others.concat([{ id: G.mine, x: B.x, z: B.z }]), selfId: G.mine, cells: G.cells, started: G.started, ocs: G.ocs, gunIn: -tr });
      if (!active && !G.done) { B.v *= 0.98; B.heel *= 0.98; }
      if (active || G.done) {
        const x0 = B.x, z0 = B.z; const wasBr = B.broach > 0;
        S.step(B, G.done ? { steer: 0, brake: true, spi: false } : inp, w, h, fx);
        S.collideIslands(B, C.islands, fx); S.collideMarks(B, C.marks, fx); if (!C.ghost) S.collideBoats(B, others, G.mine, fx); S.keepIn(B, C.bounds.cx, C.bounds.cz, C.bounds.R);
        if (!wasBr && B.broach > 0) { G.spiWant = false; }
        localCross(x0, z0, B.x, B.z, tr);
      }
      B.brake = !!(G.keys.ArrowDown && active);
    }
    // envoi de ma position
    const nw = performance.now(); if (nw - G.lastSend > 66 && tr > -G.msg.pre / 1000 - 0.2) { G.lastSend = nw; Kit.socket.emit("gl:st", { x: +B.x.toFixed(2), z: +B.z.toFixed(2), h: +B.h.toFixed(3), v: +B.v.toFixed(2), e: +B.heel.toFixed(2), s: +B.spi.toFixed(2), r: +B.rud.toFixed(2), b: B.broach > 0 ? 1 : 0 }); }
    // décor
    const wf = S.windDir(W, tr); const camPos = R.cam.position;
    const nextLeg = G.done ? -1 : (!G.started ? 0 : G.leg);
    const L = C.legs[nextLeg]; let upwind = false;
    if (L) { const mx = (L.a.x + L.b.x) / 2, mz = (L.a.z + L.b.z) / 2; const brg = Math.atan2(mx - B.x, mz - B.z); upwind = Math.abs(S.angDiff(brg, wf)) < 50 * D2R; }
    G.world.update(time, tr, R.cam, W, wf, G.cells, others.concat([{ x: B.x, z: B.z }]), nextLeg, B, upwind);
    // bateaux
    const amp = G.world.amb.amp;
    G.views[G.mine] && G.views[G.mine].update(B, dt, time, wf, amp, camPos);
    others.forEach((o) => { const v = G.views[o.id]; if (!v) return; const w = S.windAt(W, o.x, o.z, tr, G.cells, null, o.id); const rel = S.angDiff(o.h, w.wf); v.update({ x: o.x, z: o.z, h: o.h, v: o.v, heel: o.heel, spi: o.spi, twa: Math.abs(rel) / D2R, side: rel >= 0 ? 1 : -1, kn: w.kn, broach: o.broach }, dt, time, wf, amp, camPos); });
    camera(dt, tr, B);
    R.renderer.render(R.scene, R.cam); PicuiteGL.verify(R.renderer);
    // interface
    countdown(tr);
    if (nw - G.hudAt > 90) { G.hudAt = nw; hudUpdate(tr, wf); }
    drawRose(B, wf, L);
    if (nw - G.mapAt > 120) { G.mapAt = nw; drawMap(B, others, wf); }
    SND.amb(B.kn || 0, B.v, B.twa < S.BOAT.NOGO || B.brake ? 1 : 0, !G.done && G.phase === "race");
  }
  function fx(k) {
    if (k === "broach") { SND.splash(); banner("Départ au lof !", "Le spi était trop près du vent. Affale-le avant de remonter au près.", 2600, "warn"); }
    else if (k === "ground") { SND.bump(); banner("Échouage !", "Attention aux îles", 1400, "warn"); }
    else if (k === "boat" || k === "mark") SND.bump();
  }
  // passage des lignes, calculé aussi ici pour que la flèche réagisse tout de suite. Le serveur reste l'arbitre
  function localCross(x0, z0, x1, z1, tr) {
    if (tr < 0 || G.done) return; const C = G.C;
    if (!G.started) { if (G.ocs) return; if (S.crossed(C.legs[0], x0, z0, x1, z1) === 1) { G.started = true; G.leg = Math.max(G.leg, 1); G.legHold = now(); } return; }
    const L = C.legs[G.leg]; if (L && S.crossed(L, x0, z0, x1, z1) === 1 && G.leg < C.legs.length - 1) { G.leg++; G.legHold = now(); }
  }
  function countdown(tr) {
    if (tr >= 0 || !G.msg) { if (G.cd != null && G.cd > 0) G.cd = 0; return; }
    if (tr < -G.msg.pre / 1000) return;
    const s = Math.ceil(-tr); if (s !== G.cd) { G.cd = s; if (s <= 5 || s === 10 || s === 20 || s === 30 || s === 45) { SND.beep(false); banner(String(s), s <= 5 ? "" : "avant le départ", 900, "count"); } }
    if (G.cd === 1 && !G.beepHi) { G.beepHi = true; }
  }
  // ---------- caméra ----------
  function camera(dt, tr, B) {
    const c = G.cam; const cam = R.cam;
    if (G.camOv) { const o = G.camOv(B); cam.position.set(o[0], o[1], o[2]); cam.lookAt(o[3], o[4], o[5]); return; }
    // regarder autour avec F H T G
    const k = G.keys; const ly = (k.KeyF ? 1 : 0) - (k.KeyH ? 1 : 0), lp = (k.KeyT ? 1 : 0) - (k.KeyG ? 1 : 0);
    if (ly) c.lookYaw += ly * dt * 1.8; else if (!k.KeyF && !k.KeyH && Math.abs(c.lookYaw) > 0) c.lookYaw *= Math.exp(-dt * 1.2);
    if (lp) c.lookPitch = clamp(c.lookPitch + lp * dt * 1.2, -0.5, 0.9); else c.lookPitch *= Math.exp(-dt * 1.2);
    if (tr < -G.msg.pre / 1000) {
      // présentation du plan d'eau, un tour lent autour de la ligne de départ et de la flotte
      const C = G.C; const u = clamp((tr + G.msg.pre / 1000 + G.msg.intro / 1000) / (G.msg.intro / 1000), 0, 1); const L0 = C.legs[0];
      const mx = (L0.a.x + L0.b.x) / 2 - L0.nx * 30, mz = (L0.a.z + L0.b.z) / 2 - L0.nz * 30; const a = Math.atan2(L0.nx, L0.nz) + Math.PI * (0.55 + u * 0.5);
      const Rr = 120 - u * 30; cam.position.set(mx + Math.sin(a) * Rr, 34 - u * 16, mz + Math.cos(a) * Rr); cam.lookAt(mx, 2, mz); c.init = false; return;
    }
    const fwdH = B.h + c.lookYaw; const fx = Math.sin(fwdH), fz = Math.cos(fwdH);
    // la caméra se tient un peu au vent pour que la grand-voile ne cache pas la route
    G.camSide = (G.camSide || 0) + ((B.side || 1) - (G.camSide || 0)) * (1 - Math.exp(-dt * 1.5)); const wx = -Math.cos(B.h) * G.camSide, wz = Math.sin(B.h) * G.camSide;
    const dist = [19, 36, 11][c.mode], hgt = [7.2, 24, 2.6][c.mode] + c.lookPitch * 12, lat = [4, 0, 2.5][c.mode];
    const tx = B.x - fx * dist + wx * lat, tz = B.z - fz * dist + wz * lat, ty = Math.max(1.6, hgt);
    if (!c.init) { c.x = tx; c.y = ty; c.z = tz; c.init = true; }
    const kk = 1 - Math.exp(-dt * (c.mode === 1 ? 2.5 : 3.6)); c.x += (tx - c.x) * kk; c.y += (ty - c.y) * kk; c.z += (tz - c.z) * kk;
    cam.position.set(c.x, c.y, c.z);
    cam.lookAt(B.x + fx * 12, 1.6 + c.lookPitch * 3 + (c.mode === 1 ? -3 : 0), B.z + fz * 12);
  }

  // ---------- interface ----------
  function hudUpdate(tr, wf) {
    const B = G.me; const C = G.C; const tot = C.legs.length;
    const myPlace = G.done ? G.place : Math.max(1, G.order.indexOf(G.mine) + 1);
    const lab = G.msg.total > 1 ? "Manche " + (G.msg.raceIdx + 1) + "/" + G.msg.total + " · " : "";
    $("#gl-race").innerHTML = esc(lab) + (tr < 0 ? "Départ dans <b>" + Math.ceil(-tr) + " s</b>" : "<b>" + ord(myPlace) + "</b> sur " + G.ids.length + " · " + fmtT(G.done ? G.finTime : tr));
    let nx = "";
    if (G.done) nx = "🏁 Ligne franchie, " + ord(G.place);
    else if (G.ocs) nx = "⚠️ Rappel, repasse sous la ligne de départ";
    else if (!G.started) nx = tr < 0 ? "⛵ Place-toi sous la ligne de départ" : "⛵ Coupe la ligne de départ";
    else { const L = C.legs[G.leg]; const d = L ? Math.round(Math.hypot((L.a.x + L.b.x) / 2 - B.x, (L.a.z + L.b.z) / 2 - B.z)) : 0; nx = "🎯 " + (L ? L.name : "") + " · " + d + " m · bord " + G.leg + "/" + (tot - 1); }
    $("#gl-next").textContent = nx;
    $("#gl-v").textContent = (B.v * KN).toFixed(1).replace(".", ",");
    const tags = []; if (B.spi > 0.5) tags.push('<span class="t spi">Spi</span>'); if (B.gust > 0.08) tags.push('<span class="t gust">Risée</span>'); else if (B.gust < -0.08) tags.push('<span class="t lull">Molle</span>'); if (B.shade > 0.06) tags.push('<span class="t shade">Dévent</span>'); if (B.brake) tags.push('<span class="t">Choqué</span>');
    $("#gl-tags").innerHTML = tags.join("");
    const tw = Math.round(B.twa); $("#gl-allure").innerHTML = "<b>" + esc(S.allure(B.twa)) + "</b> " + tw + "°" + (B.spi > 0.5 && B.twa < 105 ? ' <span class="warn">spi trop près</span>' : "");
    const ts = $("#tb-spi"); if (ts) ts.classList.toggle("on", !!G.spiWant);
    renderBoard();
  }
  function renderBoard() {
    const b = $("#gl-board"); if (!b || !G.msg) return; b.innerHTML = ""; const order = G.order.length ? G.order : G.ids;
    const sn = G.snaps[G.snaps.length - 1];
    order.slice(0, 8).forEach((id, i) => {
      const fl = sn && sn.b[G.idx[id]] ? sn.b[G.idx[id]][7] : 0; const leg = sn && sn.b[G.idx[id]] ? sn.b[G.idx[id]][8] : 0;
      const st = fl & 1 ? "🏁" : fl & 2 ? "rappel" : fl & 16 ? "absent" : leg ? "bord " + leg : "";
      b.appendChild(el("div", { class: "gl-row" + (id === G.mine ? " me" : "") }, [el("span", { class: "pl", text: String(i + 1) }), el("i", { class: "dot", style: { background: colorOf(id) } }), el("span", { class: "nm", text: nameOf(id) }), el("span", { class: "st", text: st })]));
    });
  }
  // rose des vents, le bateau pointe vers le haut. Un angle positif est à gauche du bateau
  function drawRose(B, wf, L) {
    const cv = $("#gl-rose"); if (!cv) return; const x = cv.getContext("2d"); const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R0 = W * 0.42;
    x.clearRect(0, 0, W, H);
    x.fillStyle = "rgba(8,24,44,0.55)"; x.beginPath(); x.arc(cx, cy, R0 + 14, 0, TAU); x.fill();
    const scr = (a) => S.angDiff(a, B.h);
    const P = (a, r) => [cx - Math.sin(a) * r, cy - Math.cos(a) * r];
    const toC = (a) => -Math.PI / 2 - a;
    const arc = (a0, a1, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, R0, toC(a1), toC(a0)); x.stroke(); };
    const wa = scr(wf);
    // secteur interdit face au vent, en rouge
    arc(wa - S.BOAT.NOGO * D2R, wa + S.BOAT.NOGO * D2R, "rgba(255,80,80,0.85)", 10);
    // meilleurs angles au près et au portant
    [1, -1].forEach((sg) => { const a0 = wa + sg * 42 * D2R, a1 = wa + sg * 49 * D2R; arc(Math.min(a0, a1), Math.max(a0, a1), "rgba(110,255,150,0.95)", 10); const b0 = wa + sg * 135 * D2R, b1 = wa + sg * 165 * D2R; arc(Math.min(b0, b1), Math.max(b0, b1), "rgba(110,200,255,0.75)", 8); });
    // prochaine porte
    if (L) { const mx = (L.a.x + L.b.x) / 2, mz = (L.a.z + L.b.z) / 2; const a = scr(Math.atan2(mx - B.x, mz - B.z)); const tip = P(a, R0 + 18), l = P(a + 0.09, R0 - 2), r = P(a - 0.09, R0 - 2);
      x.fillStyle = "#ffd23a"; x.beginPath(); x.moveTo(tip[0], tip[1]); x.lineTo(l[0], l[1]); x.lineTo(r[0], r[1]); x.fill(); }
    // flèche du vent, elle vient du bord et pointe vers le centre
    const a0 = P(wa, R0 - 8), a1 = P(wa, 44); const h0 = P(wa, 30), hl = P(wa + 0.32, 56), hr = P(wa - 0.32, 56);
    x.strokeStyle = "#ffffff"; x.lineWidth = 7; x.beginPath(); x.moveTo(a0[0], a0[1]); x.lineTo(a1[0], a1[1]); x.stroke();
    x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(h0[0], h0[1]); x.lineTo(hl[0], hl[1]); x.lineTo(hr[0], hr[1]); x.fill();
    // bateau
    x.fillStyle = "#fff"; x.beginPath(); x.moveTo(cx, cy - 30); x.quadraticCurveTo(cx + 15, cy - 4, cx + 10, cy + 26); x.lineTo(cx - 10, cy + 26); x.quadraticCurveTo(cx - 15, cy - 4, cx, cy - 30); x.fill();
    x.fillStyle = COLORS[(pInfo(G.mine) || { color: 0 }).color % 8].hex; x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill();
    // voile, du côté sous le vent
    const m = B.twa < S.BOAT.NOGO ? 0.05 : clamp((B.twa - 32) / 140, 0.08, 1) * 1.42; const lee = B.side > 0 ? -1 : 1;
    x.strokeStyle = "rgba(255,255,255,0.9)"; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy - 6); x.lineTo(cx + lee * Math.sin(m) * 26, cy - 6 + Math.cos(m) * 26); x.stroke();
  }
  // carte, orientée avec le vent qui vient du haut
  let mapBase = null;
  function mapXf() { const C = G.C; const cv = $("#gl-map"); const S0 = cv.width; const span = Math.max(C.span, 500) * 1.12; const k = S0 / span; const rot = C.wf0 - Math.PI; return { k, rot, cx: C.center.x, cz: C.center.z, S0 }; }
  function toMap(xf, x, z) { const dx = x - xf.cx, dz = z - xf.cz; const c = Math.cos(xf.rot), s = Math.sin(xf.rot); const rx = dx * c - dz * s, rz = dx * s + dz * c; return [xf.S0 / 2 + rx * xf.k, xf.S0 / 2 + rz * xf.k]; }
  function drawMapBase() {
    const cv = $("#gl-map"); if (!cv || !G.C) return; mapBase = document.createElement("canvas"); mapBase.width = cv.width; mapBase.height = cv.height; const x = mapBase.getContext("2d"); const xf = mapXf(); const C = G.C;
    x.fillStyle = "rgba(10,40,70,0.62)"; x.beginPath(); x.arc(cv.width / 2, cv.height / 2, cv.width / 2 - 2, 0, TAU); x.fill();
    x.save(); x.beginPath(); x.arc(cv.width / 2, cv.height / 2, cv.width / 2 - 2, 0, TAU); x.clip();
    C.islands.forEach((I) => { x.fillStyle = "#e8d9a8"; x.beginPath(); I.rs.forEach((r, i) => { const a = i / I.rs.length * TAU; const p = toMap(xf, I.x + Math.sin(a) * r, I.z + Math.cos(a) * r); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); x.fillStyle = "#7cbf6a"; x.beginPath(); I.rs.forEach((r, i) => { const a = i / I.rs.length * TAU; const p = toMap(xf, I.x + Math.sin(a) * r * 0.75, I.z + Math.cos(a) * r * 0.75); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); });
    x.restore();
  }
  function drawMap(B, others, wf) {
    const cv = $("#gl-map"); if (!cv || !mapBase) return; const x = cv.getContext("2d"); const xf = mapXf(); const C = G.C; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(mapBase, 0, 0);
    x.save(); x.beginPath(); x.arc(cv.width / 2, cv.height / 2, cv.width / 2 - 2, 0, TAU); x.clip();
    // risées
    G.cells.forEach((c) => { if (Math.abs(c.s) < 0.04) return; const p = toMap(xf, c.x, c.z); x.fillStyle = c.s > 0 ? "rgba(10,30,80," + (c.s * 0.8) + ")" : "rgba(220,240,255," + (-c.s * 0.5) + ")"; x.beginPath(); x.arc(p[0], p[1], c.r * xf.k, 0, TAU); x.fill(); });
    // portes
    const next = G.done ? -1 : !G.started ? 0 : G.leg;
    C.legs.forEach((L, i) => { const a = toMap(xf, L.a.x, L.a.z), b = toMap(xf, L.b.x, L.b.z); x.strokeStyle = i === next ? "#ffd23a" : "rgba(255,255,255,0.35)"; x.lineWidth = i === next ? 4 : 2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); });
    C.marks.forEach((m) => { const p = toMap(xf, m.x, m.z); x.fillStyle = m.kind === "gate" ? "#ffd21f" : m.kind === "committee" || m.kind === "finishboat" ? "#fff" : "#f26a1b"; x.beginPath(); x.arc(p[0], p[1], 4, 0, TAU); x.fill(); });
    // bateaux
    others.forEach((o) => { const p = toMap(xf, o.x, o.z); x.fillStyle = colorOf(o.id); x.beginPath(); x.arc(p[0], p[1], 6, 0, TAU); x.fill(); });
    const p = toMap(xf, B.x, B.z); const ha = B.h - xf.rot; x.save(); x.translate(p[0], p[1]); x.rotate(-ha); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(0, 12); x.lineTo(7, -8); x.lineTo(-7, -8); x.closePath(); x.fill(); x.fillStyle = colorOf(G.mine); x.beginPath(); x.arc(0, 0, 4, 0, TAU); x.fill(); x.restore();
    x.restore();
    // vent, toujours du haut, avec sa bascule
    const d = S.angDiff(wf, C.wf0); x.save(); x.translate(cv.width / 2, 22); x.rotate(-d); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(0, 14); x.lineTo(9, -6); x.lineTo(-9, -6); x.closePath(); x.fill(); x.restore();
  }

  // ---------- résultats ----------
  function showResults(r) {
    G.results = r; G.ready = r.ready || {}; G.phase = r.final ? "over" : "results"; renderResults();
  }
  function renderResults() {
    const r = G.results; const box = $("#gl-res"); if (!box || !r) return; box.innerHTML = ""; box.classList.add("show");
    const card = el("div", { class: "gl-card gl-results" });
    card.appendChild(el("h2", { text: r.final ? "Classement final" : "Manche " + (r.raceIdx + 1) + " sur " + r.total }));
    if (r.final) {
      const top = r.standings.slice(0, 3); const pod = el("div", { class: "gl-podium" });
      [1, 0, 2].forEach((i) => { const s = top[i]; if (!s) return; pod.appendChild(el("div", { class: "step s" + (i + 1) }, [el("div", { class: "who", html: dot(s.id) }), el("div", { class: "blk", text: ["🥇", "🥈", "🥉"][i] }), el("div", { class: "pts", text: s.total + " pts" })])); });
      card.appendChild(pod);
    }
    const t1 = el("table", { class: "gl-table" }); t1.appendChild(el("tr", {}, [el("th", { text: "" }), el("th", { text: "Marin" }), el("th", { text: "Temps" }), el("th", { text: "Points" })]));
    r.rows.forEach((row, i) => t1.appendChild(el("tr", { class: row.id === G.mine ? "me" : "" }, [el("td", { text: row.dnf ? "·" : ord(row.place) }), el("td", { html: dot(row.id) }), el("td", { text: row.dnf ? "Hors délai" : fmtT(row.time) }), el("td", { text: String(row.pts) })])));
    if (!r.final) card.appendChild(el("h3", { text: "Cette manche" })), card.appendChild(t1);
    const t2 = el("table", { class: "gl-table" }); t2.appendChild(el("tr", {}, [el("th", { text: "" }), el("th", { text: "Marin" }), el("th", { text: "Manches" }), el("th", { text: "Total" })]));
    r.standings.forEach((s, i) => t2.appendChild(el("tr", { class: s.id === G.mine ? "me" : "" }, [el("td", { text: ord(i + 1) }), el("td", { html: dot(s.id) }), el("td", { text: s.races.join(" · ") }), el("td", { html: "<b>" + s.total + "</b>" })])));
    card.appendChild(el("h3", { text: r.final ? "Points de chaque manche" : "Classement général" })); card.appendChild(t2);
    card.appendChild(el("p", { class: "muted small", text: "Le premier d'une manche marque 1 point, le deuxième 2 points, et ainsi de suite. Hors délai, on marque le nombre de bateaux plus un. Le plus petit total gagne." }));
    const btns = el("div", { class: "row gl-actions" });
    if (!r.final) {
      const mine = G.ready[G.mine]; btns.appendChild(el("button", { class: "btn btn--accent btn--big", text: mine ? "Prêt, on attend les autres" : "Prêt pour la manche suivante", disabled: !!mine, onclick: () => { Kit.socket.emit("gl:ready"); G.ready[G.mine] = true; renderResults(); } }));
      const wait = (G.msg ? G.msg.players : []).filter((p) => !p.isBot && !G.ready[p.id]).map((p) => p.name);
      if (wait.length) card.appendChild(el("p", { class: "muted small", text: "En attente de " + wait.join(", ") }));
    } else {
      if (Kit.isHost()) btns.appendChild(el("button", { class: "btn btn--accent btn--big", text: "Revenir au salon", onclick: () => Kit.backToLobby() }));
      else btns.appendChild(el("p", { class: "muted", text: "L'hôte peut ramener tout le monde au salon pour une revanche." }));
      btns.appendChild(el("button", { class: "btn btn--ghost", text: "Quitter", onclick: () => Kit.leave() }));
    }
    card.appendChild(btns); box.appendChild(card);
  }

  // ---------- salon ----------
  let prev = null;
  function renderPreview(box, room) {
    if (!prev) { prev = el("div", { class: "gl-prev" }, [el("canvas", { width: 360, height: 220 }), el("p", { class: "muted small", text: "Aperçu d'un plan d'eau possible avec ces réglages. Le vent souffle du haut." })]); }
    if (prev.parentNode !== box) box.appendChild(prev);
    try {
      const s = Rules.normalize(room.settings); const key = JSON.stringify([s.mode, s.size, s.laps, s.seed, room.players.length]); if (prev.key === key) return; prev.key = key;
      const C = Cr.generate(s, 0, Math.max(1, room.players.length), s.seed || "apercu"); const cv = prev.querySelector("canvas"); const x = cv.getContext("2d"); const W = cv.width, H = cv.height;
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1c7fae"); g.addColorStop(1, "#0d4f7c"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const rot = C.wf0 - Math.PI; const c0 = Math.cos(rot), s0 = Math.sin(rot);
      const rp = (px, pz) => { const dx = px - C.center.x, dz = pz - C.center.z; return [dx * c0 - dz * s0, dx * s0 + dz * c0]; };
      // cadrage sur les bouées et les îles les plus proches
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const grow = (q, r) => { x0 = Math.min(x0, q[0] - r); x1 = Math.max(x1, q[0] + r); y0 = Math.min(y0, q[1] - r); y1 = Math.max(y1, q[1] + r); };
      C.marks.forEach((m) => grow(rp(m.x, m.z), 40));
      const bw = x1 - x0, bh = y1 - y0; C.islands.forEach((I) => { const q = rp(I.x, I.z); if (Math.abs(q[0] - (x0 + x1) / 2) < bw * 1.6 + 200 && Math.abs(q[1] - (y0 + y1) / 2) < bh * 0.9 + 150) grow(q, I.rmax * 0.6); });
      const k = Math.min(W / (x1 - x0), (H - 24) / (y1 - y0)) * 0.94; const ox = (x0 + x1) / 2, oy = (y0 + y1) / 2;
      const tm = (px, pz) => { const q = rp(px, pz); return [W / 2 + (q[0] - ox) * k, H / 2 + 8 + (q[1] - oy) * k]; };
      C.islands.forEach((I) => { x.fillStyle = "#efdca6"; x.beginPath(); I.rs.forEach((r, i) => { const a = i / I.rs.length * TAU; const p = tm(I.x + Math.sin(a) * r, I.z + Math.cos(a) * r); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.fill(); });
      C.legs.forEach((L, i) => { const a = tm(L.a.x, L.a.z), b = tm(L.b.x, L.b.z); x.strokeStyle = L.kind === "start" ? "#ff9a3c" : L.kind === "finish" ? "#fff" : "#ffd23a"; x.lineWidth = 3; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); });
      C.marks.forEach((m) => { const q = tm(m.x, m.z); x.fillStyle = m.kind === "gate" ? "#ffd21f" : m.kind === "committee" || m.kind === "finishboat" ? "#fff" : "#f26a1b"; x.beginPath(); x.arc(q[0], q[1], 3.5, 0, TAU); x.fill(); });
      x.fillStyle = "#fff"; x.font = "600 13px Fredoka, sans-serif"; x.fillText("vent ↓", 8, 16);
    } catch (e) { /* aperçu facultatif */ }
  }
  function helpNodes() { return HELP.map((hh) => el("div", { class: "help-item" }, [el("h3", { text: hh.title }), el("p", { text: hh.text })])); }
  const HELP = [
    { title: "Le but", text: "Couper la ligne de départ juste après le coup de canon, passer chaque porte entre ses deux bouées dans l'ordre, puis franchir la ligne d'arrivée avant les autres. Plusieurs manches se suivent, et le plus petit total de points gagne." },
    { title: "Barrer", text: "Flèches gauche et droite pour tourner. Espace fait virer de bord, ou empanner au portant, tout seul et proprement. Flèche bas choque les voiles pour ralentir, pratique avant le départ. Sur téléphone, les gros boutons en bas de l'écran font la même chose." },
    { title: "Le vent commande", text: "Un voilier ne peut pas avancer face au vent. Sur la rose en bas à gauche, le secteur rouge est interdit. Pour remonter vers une porte placée au vent, avance en zigzag à environ quarante-cinq degrés du vent, repère vert sur la rose, et vire de bord de temps en temps. C'est le louvoyage." },
    { title: "Les allures", text: "Le bateau va le plus vite vent de travers et grand largue. Au près il va moins vite, vent arrière aussi, sauf avec le spi. Le nom de ton allure et ta vitesse s'affichent en bas." },
    { title: "Le spi", text: "Flèche haut hisse ou affale le spi, la grande voile colorée. Au portant il fait gagner presque un tiers de vitesse. Mais si tu remontes trop près du vent avec le spi, le bateau part au lof, il se couche et s'arrête presque. Affale-le avant de virer la porte sous le vent." },
    { title: "Risées et molles", text: "Les taches sombres sur l'eau sont des risées, le vent y souffle plus fort et le fait un peu tourner. Les zones claires et lisses sont des molles, à éviter. On les voit aussi sur la carte en bas à droite." },
    { title: "Le vent tourne et se vole", text: "Le vent change doucement de direction pendant la manche, la petite flèche en haut de la carte le montre. Virer quand il te refuse fait gagner beaucoup. Derrière un bateau ou une île, sous le vent, l'air est déventé et tu ralentis. À toi de voler le vent des autres." },
    { title: "Le départ", text: "Pendant la procédure, reste sous la ligne entre la bouée orange et le bateau comité. Au coup de canon, coupe-la lancé. Si tu étais déjà au-delà, c'est un rappel individuel, il faut repasser sous la ligne et repartir." },
    { title: "Les aides", text: "La flèche jaune et les colonnes de lumière montrent la prochaine porte. Les lignes pointillées partent de la porte au vent et montrent jusqu'où aller avant de virer pour l'atteindre au plus près. La touche C change de caméra, F H T G servent à regarder autour, la souris aussi." },
    { title: "Les skippers automatiques", text: "Moussaillon, Matelot, Skipper et Amiral. Les premiers hésitent et oublient parfois le spi, l'Amiral lit les risées et vire au bon moment." },
  ];
  function onInit() {
    if (DEBUG) window.GlDebug = { G, S, get R() { return R; } };
    buildGame(); attach(); Kit.on("connect", () => attach());
    Kit.on("screen", (n) => { if (n === "game") { setTimeout(() => { if (initRender()) resize(); if (!G.msg) Kit.socket.emit("gl:sync"); }, 30); } if (n !== "game") SND.amb(0, 0, 0, false); });
    Kit.on("reset", () => { document.body.dataset.gl = ""; disposeRace(); G.msg = null; G.me = null; G.results = null; const r = $("#gl-res"); if (r) r.classList.remove("show"); });
    Kit.on("room", (r) => { if (r && r.status === "lobby") { document.body.dataset.gl = ""; disposeRace(); G.msg = null; G.me = null; G.results = null; const q = $("#gl-res"); if (q) q.classList.remove("show"); } });
    document.addEventListener("pointerdown", () => SND.unlock(), { once: true });
  }
  Kit.init({
    id: "grand-largue", hero: true, title: "Grand Largue", emoji: "⛵", ribbon: "Régates entre amis, au gré du vent", tagline: "Louvoie, envoie le spi, vole le vent des autres.",
    createLabel: "Créer un salon", soloLabel: "Naviguer contre des skippers", startLabel: "Lancer la régate", helpTitle: "Comment jouer",
    floaters: [{ e: "⛵", x: 8 }, { e: "🌊", x: 22 }, { e: "🏝️", x: 37 }, { e: "🐬", x: 52 }, { e: "☀️", x: 66 }, { e: "🦭", x: 80 }, { e: "🪸", x: 92 }],
    colors: COLORS, botLevels: Rules.LEVELS, maxPlayers: 8, minPlayers: 1, schema: Rules.SCHEMA, help: HELP,
    theme: { a1: "#1fb5c9", a2: "#bdf1f6", bg1: "#156a9c", bg2: "#08263f" }, renderPreview, onInit,
  });
})();
