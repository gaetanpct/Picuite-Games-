// ============================================================
// ZOOMALOU — Déroulement d'une partie côté serveur
// Les clients pilotent leur voiture localement et envoient leurs commandes.
// Le serveur rejoue les commandes avec la même physique pour valider chaque temps.
// ============================================================
const Track = require("./public/game/track.js");
const Car = require("./public/game/car.js");
const Rules = require("./public/game/rules.js");
const Chemin = require("./public/game/chemin.js");
const Piste = require("./public/game/piste.js");
const Bot = require("./zoom-bot.js");
const Com = require("./zoom-com.js");

const TS = Math.max(0.001, Number(process.env.ZOOM_TIME_SCALE) || 1);
const INTRO_MS = 3500 * TS, ROUND_END_MS = 6500 * TS, FIRST_GO_MS = 3000, NEXT_GO_MS = 1300;
const IDLE_MS = 40000 * TS;
const isChrono = (s) => s.mode === "chrono" || s.mode === "contact";
const NO_TIME_PENALTY = 15; // secondes ajoutées au temps du dernier pour un pilote sans temps, quand les temps sont cumulés
const BOT_GAP = 1.5; // secondes de jeu entre deux essais d'un automate
const BOT_LAG = { debutant: 26, moyen: 18, champion: 13, prodige: 9 }, BOT_REACT = { debutant: 1.6, moyen: 1.0, champion: 0.6, prodige: 0.35 };
const rng = Math.random;
// durée maximale calculée pour un essai d'automate. Un circuit géant avec la voiture la plus lente dépasse 4 minutes
// temps de référence d'un circuit en secondes, le temps du prodige quand il est connu, sinon une estimation d'après la longueur
const refOf = (g) => (g.author > 0 ? g.author : Math.max(20, g.track.length / 30));
// fenêtre commune quand le réglage est sur "adapté au circuit", et durée accordée à chaque pilote à partir de son propre départ
const windowOf = (g, s) => (s.roundTime > 0 ? s.roundTime : Math.max(45, Math.min(300, Math.round(refOf(g) * 2.4 + 25))));
// réservoir proportionnel à la durée du circuit, assez pour environ trois essais complets
const tankOf = (g) => fix1(Math.max(40, Math.min(420, refOf(g) * 4)));
const driverCap = (g) => Math.max(30, Math.round(refOf(g) * 1.8 + 15));
const capOf = (tr) => Math.max(240, Math.ceil(tr.length / 11));
const pName = (room, id) => { const p = room.players.find((x) => x.id === id); return p ? p.name : "?"; };
const defOf = (room, id) => room.players.find((p) => p.id === id);
const fix1 = (v) => Math.round(v * 10) / 10;
const fmt = (t) => t.toFixed(2).replace(".", ",") + " s";

function start(room, api) {
  const s = room.settings;
  const baseSeed = s.seed && s.seed.trim() ? s.seed.trim() : Math.random().toString(36).slice(2, 8);
  const g = room.g = { api, baseSeed, replays: [], settingsSnap: JSON.parse(JSON.stringify(s)), roundIdx: -1, total: s.rounds, phase: "idle", phaseUntil: 0, track: null, trackMsg: null, author: 0, players: {}, order: [], turn: null, record: null, history: [], timer: null, over: false, raceEnd: 0, lastSnap: 0, results: null, car: Car.orderFor(s.discipline)[0] };
  room.players.forEach((p) => { g.players[p.id] = { id: p.id, car: g.car, ready: false, pts: 0, wins: 0, best: null, bestBytes: null, bestCar: null, pos: null, att: null, feed: null, tries: 0, finishes: 0, total: 0, bestAll: null, cum: 0, dnf: 0, counted: 0, lastCounted: null }; });
  api.sysChat(room, "Les circuits se jouent avec la graine " + baseSeed + ".");
  g.timer = setInterval(() => { try { tick(room); } catch (e) { console.error("tick zoom", e); } }, 50);
  startRound(room);
}
function onDestroy(room) { if (room.g && room.g.timer) { clearInterval(room.g.timer); room.g.timer = null; } }

// ---------- choix de voiture d'un pilote automatique ----------
// Chaque pilote automatique a des goûts stables (une voiture fétiche), un style de conduite qui change à chaque course (prudent, kamikaze...),
// et il regarde le prochain circuit. Il évite de reprendre la voiture de la course précédente.
function carReason(parts) { const top = parts.slice().sort((a, b) => b.v - a.v)[0]; return top && top.v > 0.3 ? top.why : "parce qu'elle lui plaît"; }
function chooseCar(room, def) {
  const g = room.g, tr = g.track, st = tr.stats || {}; const rr = Track.mulberry32(Track.hashSeed(g.baseSeed + "cc" + g.roundIdx + def.id)); const taste = Track.mulberry32(Track.hashSeed(g.baseSeed + "taste" + def.id));
  const per = Bot.personaOf(g.baseSeed + def.id + g.roundIdx); const L = Math.min(1.6, tr.length / 1700); const crash = tr.crashK || 1; const biome = tr.biome;
  const tech = Math.min(2, ((st.necks || 0) + (st.bridges || 0) + (st.obstacles || 0) * 0.5 + (st.loops || 0) + (st.rolls || 0) + (st.walls || 0) + (st.gaps || 0) * 0.5) / 6);
  const hist = (g.carsUsed && g.carsUsed[def.id]) || []; const last = hist[hist.length - 1]; const scored = Car.orderFor(tr.rally ? "rallye" : "circuit").map((id) => {
    const c = Car.CARS[id]; const fav = (taste() - 0.5) * 2.6; const parts = [
      { v: (L - 0.6) * (c.vmax / 52 - 1) * 3.2, why: "pour les longues lignes droites" },
      { v: (1.1 - L) * (c.acc / 21 - 1) * 3.5, why: "pour ses relances sur un circuit court" },
      { v: tech * ((c.turn / 2.2 - 1) * 1.6 + (c.grip / 6.8 - 1) * 1.4), why: "pour les passages techniques" },
      { v: -Math.min(3, (st.steep || 0)) * (c.hill - 1) * 0.5, why: "pour les côtes raides" },
      { v: (crash - 1) * (1 - c.wall) * 2.2 + (crash < 1 ? (c.wall - 1) * 0.3 : 0), why: "pour encaisser les chocs" },
      { v: biome === "neige" ? (c.ice - 0.3) * 2.5 + (c.grip / 6.8 - 1) : biome === "jungle" ? (c.dirt - 0.75) * 2 : biome === "dunes" ? ((c.verge || 1) - 1) * 2 + (c.dirt - 0.75) : biome === "megapole" ? (c.grip / 6.8 - 1) * 1.5 : biome === "foraine" ? ((c.airCtl ? 1 : 0) + (c.soft != null ? 0.5 : 0)) : biome === "usine" ? (1 - c.wall) * 0.8 : 0, why: "pour le décor " + (biome === "neige" ? "glissant" : biome === "dunes" ? "plein de bas-côtés" : biome === "jungle" ? "en terre" : biome === "foraine" ? "plein de sauts" : "de ce circuit") },
      { v: per.risk * ((c.vmax - 50) / 8 + (c.wall - 1) * 0.5) * 0.9, why: per.risk > 0 ? "pour son envie de prendre des risques" : "pour rouler en sécurité" },
      { v: -per.risk * (c.mass - 1) * 0.6 * (per.risk < 0 ? 1 : 0.4), why: "pour sa solidité" },
      { v: fav, why: "c'est dans ses goûts" },
    ];
    let sc = parts.reduce((a, p) => a + p.v, 0);
    if (c.bike) sc -= 0.6; if (id === last) sc -= 2.2; sc -= 0.7 * hist.slice(-3, -1).filter((x) => x === id).length; sc += (rr() - 0.5) * 0.8;
    return { id, sc, why: carReason(parts) };
  });
  const mx = Math.max.apply(null, scored.map((x) => x.sc)); const w = scored.map((x) => Math.exp((x.sc - mx) / 0.75)); let r = rr() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < scored.length; i++) { r -= w[i]; if (r <= 0) return scored[i]; } return scored[scored.length - 1];
}

const botLevelOf = (def) => (def.isBot ? def.level : "moyen");
const isAuto = (room, def) => def.isBot || (!def.connected && def.absentAuto);

// voiture d'un pilote au début d'une course selon le mode de choix
function carFor(room, id) {
  const g = room.g, s = room.settings; const rr = Track.mulberry32(Track.hashSeed(g.baseSeed + "car" + g.roundIdx)); const cm = Rules.carModeFor(s, g.roundIdx);
  if (cm === "random") { const L = Rules.poolOf(s); return L[Math.floor(rr() * L.length)]; }
  const def = room.players.find((p) => p.id === id);
  if (cm === "own" && def && isAuto(room, def) && g.roundIdx > 0) return chooseCar(room, def).id;
  if (cm === "own" && def && isAuto(room, def)) { const r2 = Track.mulberry32(Track.hashSeed(g.baseSeed + "bc" + g.roundIdx + id)); const LO = Rules.carsOf(s); return LO[Math.floor(r2() * LO.length)]; }
  const prev = g.players[id] && g.players[id].car; if (cm === "own" && prev && Car.CARS[prev]) return prev;
  return g.car;
}

// ---------- manche ----------
function startRound(room) {
  const g = room.g, s = room.settings;
  g.roundIdx++; if (g.roundIdx >= g.total) return finishMatch(room);
  { const host = room.players.find((p) => p.token === room.hostToken); const lw = g.lastWinner && room.players.find((p) => p.id === g.lastWinner && !p.left); g.chooser = lw ? lw.id : (host ? host.id : room.players[0].id); }
  g.track = Rules.trackFor(s, g.baseSeed, g.roundIdx); g.track.crashK = Rules.crashK(s, g.baseSeed, g.roundIdx); g.author = 0;
  g.trackMsg = Object.assign({}, g.track); delete g.trackMsg.spec;
  // le rallye part en version compacte. Les objets solides sont refaits à l'identique chez chaque joueur
  if (g.track.chemin) g.trackMsg = Chemin.pack(g.track); else if (g.track.piste) g.trackMsg = Piste.pack(g.track);
  g.turn = null; g.record = null; g.results = null; g.raceEnd = 0;
  // quand le vainqueur de la dernière course est un pilote automatique, c'est lui qui choisit la voiture de tout le monde, d'après le prochain circuit
  if (Rules.carModeFor(s, g.roundIdx) === "random") g.car = carFor(room, null);
  if (Rules.carModeFor(s, g.roundIdx) === "winner" && g.roundIdx > 0) { const cd = room.players.find((p) => p.id === g.chooser); if (cd && isAuto(room, cd)) { const pick = chooseCar(room, cd); g.car = pick.id; g.api.sysChat(room, cd.name + " a gagné la dernière course et choisit " + Car.CARS[pick.id].name + " " + Car.CARS[pick.id].icon + ", " + pick.why + "."); } }
  Object.values(g.players).forEach((P) => { if (P.best != null && (P.bestAll == null || P.best < P.bestAll)) P.bestAll = P.best; P.ready = false; P.best = null; P.bestBytes = null; P.pos = null; P.att = null; P.tries = 0; P.back = 0; P.backs = 0; P.finishes = 0; P.feed = null; P.car = carFor(room, P.id); P.tryCount = 0; P.bestFrames = null; P.bestCar = null; P.fuel = 0; P.out = false; P.done = false; P.botDone = false; });
  g.carsUsed = g.carsUsed || {}; Object.values(g.players).forEach((P) => { (g.carsUsed[P.id] = g.carsUsed[P.id] || []).push(P.car); });
  g.elim = []; g.stage = "open"; g.turnSeq = 0; g.target = null; g.svGate = 0; g.svPass = {};
  const seats = room.players.map((p) => p.id);
  if (s.mode === "essence") {
    if (s.order === "retard") { const st = standings(room); const byRank = st.slice().reverse().map((r) => r.id); g.order = byRank.length === seats.length ? byRank : seats; }
    else { const k = g.roundIdx % seats.length; g.order = seats.slice(k).concat(seats.slice(0, k)); }
  } else g.order = seats.slice();
  const nSeat = room.players.length; g.slots = {}; const perm = room.players.map((_, i) => i); for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; } room.players.forEach((p, i) => { g.slots[p.id] = isChrono(s) ? +Car.gridSlot(g.track, perm[i], nSeat).toFixed(2) : 0; });
  g.goAt = 0; g.phase = "garage"; g.phaseUntil = Date.now() + s.garage * 1000 * TS;
  g.api.emitAll(room, "z:round", roundMsg(room)); Com.round(room);
  prepareBots(room); emitState(room);
}
function roundMsg(room) { const g = room.g; return { now: Date.now(), index: g.roundIdx, total: g.total, mode: room.settings.mode, track: g.trackMsg, author: g.author, car: g.car, order: g.order, slots: g.slots, carMode: Rules.carModeFor(room.settings, g.roundIdx), stage: g.track.stage || null, survie: !!room.settings.survie }; }
// les pilotes automatiques étudient le circuit pendant le garage, et le temps de l'auteur se calcule avec la voiture choisie
function prepareBots(room) {
  const g = room.g, track = g.track, car = g.car; const levels = new Set(["prodige"]); room.players.forEach((d) => { if (d.isBot) levels.add(botLevelOf(d)); });
  levels.forEach((lv) => Bot.prepare(track, car, lv, null, "", () => {
    if (lv !== "prodige" || g.track !== track || g.car !== car) return;
    const r = Bot.simulateRun(track, car, "prodige", "author" + g.roundIdx, capOf(track), { noForm: true }); g.author = r.finished ? +r.time.toFixed(2) : 0; g.api.emitAll(room, "z:author", { time: g.author, car });
  }));
}

function beginDrive(room) {
  const g = room.g, s = room.settings;
  if (isChrono(s)) {
    g.extended = false; g.allDoneAt = 0; g.goAt = Date.now() + 4200; Com.race(room); g.phase = "race"; g.win = windowOf(g, s); g.raceEnd = g.goAt + g.win * 1000 * TS; g.phaseUntil = g.raceEnd;
    room.players.forEach((def) => { const P = g.players[def.id]; P.plan = null; P.live = null; P.planning = false; P.nextAt = 0; P.botN = 0; });
    if (s.survie) g.api.sysChat(room, "Survie, tout le monde sur la ligne. À chaque point de contrôle, le dernier à passer est éliminé" + (s.mode === "contact" ? ", et les voitures se touchent." : "."));
    else g.api.sysChat(room, (g.track.stage ? g.track.stage.icon + " " + g.track.stage.name + " " + (g.track.stage.i + 1) + " sur " + g.track.stage.n + ". " : "") + "Tout le monde sur la ligne, départ dans quelques secondes. Vous avez ensuite " + g.win + " secondes pour signer votre meilleur temps" + (s.mode === "contact" ? ", et les voitures se touchent." : "."));
  } else { g.phase = "turns"; g.turnIdx = -1; { const tank = tankOf(g); Object.values(g.players).forEach((P) => { P.fuel = tank; }); g.tank = tank; } nextTurn(room); }
  emitState(room);
}

// ---------- mode chrono, pilotes automatiques ----------
// un automate enchaîne des essais, à la suite et sans jamais s'arrêter. Chaque essai est calculé juste avant de partir,
// en s'inspirant du meilleur temps déjà posé par un autre pilote.
function botRefFrames(room, selfId) {
  const g = room.g; let best = null;
  room.players.forEach((d) => { if (d.id === selfId) return; const P = g.players[d.id]; if (P.best == null || !P.bestFrames) return; if (!best || P.best < best.t) best = { t: P.best, frames: P.bestFrames, pid: d.id }; });
  return best;
}
function launchOf(room, id) {
  const s = room.settings; if (!s.launch) return {}; const g = room.g; const d = (room.players || []).find((p) => p.id === id);
  if (!d || !isAuto(room, d)) return { launch: true };
  const r = Track.mulberry32(Track.hashSeed(g.baseSeed + "ln" + g.roundIdx + id))(); const lvl = botLevelOf(d); const sk = lvl === "expert" || lvl === "difficile" ? 0.5 : lvl === "facile" ? 0.12 : 0.3;
  const t = r < sk ? 3 + Math.floor(r / sk * 6) : r < sk + 0.4 ? 10 + Math.floor((r - sk) / 0.4 * 12) : 30 + Math.floor((r - sk - 0.4) / Math.max(0.05, 1 - sk - 0.4) * 30);
  return { launch: true, launchFix: t };
}
function planBotAttempt(room, def) {
  const g = room.g, P = g.players[def.id]; P.planning = true; const lvl = botLevelOf(def); const track = g.track; const rf = botRefFrames(room, def.id);
  const use = rf && (P.best == null || rf.t < P.best) ? rf : null; const tag = use ? use.pid + ":" + use.t.toFixed(2) : ""; const k = P.botN || 0; const slot = g.slots[def.id] || 0;
  Bot.prepare(track, P.car, lvl, use && use.frames, tag, () => {
    P.planning = false; if (g.track !== track || g.phase !== "race") return;
    const seedStr = g.baseSeed + def.id + g.roundIdx + "k" + k; P.botN = k + 1;
    // en mode contact le pilote roule vraiment sur le serveur, pour qu'on puisse le pousser, le faire tourner et qu'il se rattrape
    if (room.settings.mode === "contact") {
      const lv = Bot.createLive(track, P.car, lvl, seedStr, Object.assign({ slot, ref: use && use.frames, refTag: tag, push: k, maxSeconds: Math.min(240, capOf(track)), persona: g.baseSeed + def.id + g.roundIdx }, launchOf(room, def.id)));
      // le chrono d'un pilote automatique part toujours au feu vert, même si son réglage a fini un peu plus tard. Il rattrape alors en direct le temps perdu,
      // pour que sa position à l'écran corresponde toujours à son temps
      P.live = { lv, at: k === 0 ? g.goAt : Math.max(g.goAt, Date.now() + 50), n: 0, frames: [], done: false }; P.tryCount = (P.tryCount || 0) + 1; P.botDone = true; return;
    }
    const r = Bot.simulateRun(track, P.car, lvl, seedStr, capOf(track), Object.assign({ slot, ref: use && use.frames, refTag: tag, push: k, persona: g.baseSeed + def.id + g.roundIdx }, launchOf(room, def.id)));
    // premier essai calé sur le feu vert, quelle que soit l'heure où le calcul se termine. La voiture apparaît là où elle serait vraiment,
    // sinon un automate parti en retard franchissait la ligne après un humain tout en affichant un meilleur temps
    const now = Date.now(); const at = k === 0 ? g.goAt : Math.max(g.goAt, P.nextAt || 0, now + 50);
    if (!r.finished) { P.botDone = true; P.done = true; if (r.stuck) g.api.sysChat(room, def.name + " est bloqué et abandonne, pénalité."); return; }
    const rp = Car.replay(track, P.car, r.bytes, null, Object.assign({ slot }, launchOf(room, def.id)));
    P.plan = { at, dur: r.time * 1000 * TS, time: r.time, frames: rp.frames, bytes: r.bytes, car: P.car, slot, done: false }; P.tryCount = (P.tryCount || 0) + 1; P.botDone = true;
  });
}
// ---------- pilotes automatiques en direct, mode contact ----------
const CAR_SHARE = 0.8;
function stepLive(room, def, P, now) {
  const g = room.g, L = P.live, r = L.lv.r; if (L.done) return;
  if (now >= L.at) {
    const want = Math.floor((now - L.at) / (Car.DT * 1000 * TS)); let guard = 0;
    while (L.n < want && !r.finished && L.n < L.lv.maxTicks && !r.stuck && guard++ < 40) {
      if (room.settings.mode === "contact") { r.draftT = Car.draftTarget(r, othersOf(room, def.id, now)); L.lv.neighbours(nearOf(room, def.id, now, r)); }
      L.lv.step(); L.n++; if ((L.n - 1) % 6 === 0) L.frames.push(r.x, r.y, r.z, r.hd, r.pitch, r.rail ? 2 : r.down > 0 ? 3 : r.air ? 1 : 0, r.boostT > 0 ? 1 : 0, r.idx);
      botContacts(room, def, P, r, now);
    }
    P.feed = { x: r.x, y: r.y, z: r.z, vx: r.vx, vz: r.vz, h: r.hd, p: r.pitch, a: r.rail ? 2 : r.down > 0 ? 3 : r.air ? 1 : 0, b: r.boostT > 0 ? 1 : 0, i: r.idx, car: P.car };
    if (r.finished) { L.frames.push(r.x, r.y, r.z, r.hd, r.pitch, 0, 0, r.idx); L.done = true; P.done = true; P.feed = null; P.live = null; acceptTime(room, def.id, +r.finishTime.toFixed(2), null, P.car, L.frames); }
    else if (r.stuck) { L.done = true; P.done = true; P.feed = null; P.live = null; g.api.sysChat(room, def.name + " est bloqué et abandonne, pénalité."); }
    else if (L.n >= L.lv.maxTicks || now > g.raceEnd + 500) { L.done = true; P.done = true; P.feed = null; P.live = null; }
  }
}
// positions des autres voitures en piste, pour l'aspiration
function othersOf(room, selfId, now) {
  const g = room.g; const out = [];
  room.players.forEach((od) => { if (od.id === selfId) return; const Q = g.players[od.id]; if (!Q) return; if (Q.live && !Q.live.done && Q.live.n > 0) { const q = Q.live.lv.r; out.push({ x: q.x, z: q.z, y: q.y }); } else if (Q.pos && Q.att && !Q.done && now - Q.pos.t < 400) out.push({ x: Q.pos.x, z: Q.pos.z, y: Q.pos.y }); });
  return out;
}
// voisins proches avec leur vitesse, pour que le pilote automatique réagisse à la course
function nearOf(room, selfId, now, r) {
  const g = room.g; const out = [];
  room.players.forEach((od) => { if (od.id === selfId) return; const Q = g.players[od.id]; if (!Q) return; let o = null;
    if (Q.live && !Q.live.done && Q.live.n > 0) { const q = Q.live.lv.r; o = { x: q.x, z: q.z, vx: q.vx, vz: q.vz }; }
    else if (Q.pos && Q.att && !Q.done && now - Q.pos.t < 400) { const age = Math.min(0.2, (now - Q.pos.t) / 1000); o = { x: Q.pos.x + Q.pos.vx * age, z: Q.pos.z + Q.pos.vz * age, vx: Q.pos.vx, vz: Q.pos.vz }; }
    if (o && Math.abs(o.x - r.x) < 16 && Math.abs(o.z - r.z) < 16) out.push(o); });
  return out;
}
// chocs d'un pilote automatique contre les humains en piste et contre les autres automates
function botContacts(room, def, P, r, now) {
  const g = room.g; if (r.tick < 2 || r.rail) return;
  room.players.forEach((od) => {
    if (od.id === def.id) return; const Q = g.players[od.id]; if (!Q) return; let o = null;
    if (Q.live && !Q.live.done) { const q = Q.live.lv.r; if (Q.live.n > 0) o = { x: q.x, z: q.z, h: q.hd, y: q.y, vx: q.vx, vz: q.vz, car: Q.car }; }
    else if (Q.pos && Q.att && !Q.done && now - Q.pos.t < 400) { const age = Math.min(0.2, (now - Q.pos.t) / 1000); o = { x: Q.pos.x + Q.pos.vx * age, z: Q.pos.z + Q.pos.vz * age, h: Q.pos.h, y: Q.pos.y, vx: Q.pos.vx, vz: Q.pos.vz, car: Q.car }; }
    if (!o) return;
    const hit = Car.contactVs(r, o, CAR_SHARE, (r.bumpCd | 0) <= r.tick); if (!hit) return;
    if (hit.bump) r.bumpCd = r.tick + 5; Car.nudge(r, hit.dx, hit.dz, hit.dvx, hit.dvz, hit.ds); if (hit.bump && P.live && P.live.lv && P.live.lv.bumped) P.live.lv.bumped(Math.hypot(hit.dvx, hit.dvz));
  });
}
function tickBots(room, now) {
  const g = room.g;
  room.players.forEach((def) => {
    if (!isAuto(room, def)) return; const P = g.players[def.id]; const pl = P.plan;
    if (P.live) { stepLive(room, def, P, now); return; }
    if (pl && !pl.done) {
      if (now >= pl.at + pl.dur) { pl.done = true; P.done = true; P.feed = null; P.nextAt = pl.at + pl.dur + NEXT_GO_MS; if (pl.at + pl.dur <= g.raceEnd + 500) acceptTime(room, def.id, pl.time, pl.bytes, pl.car, pl.frames); }
      else if (now >= pl.at) { const n = pl.frames.length / 8; const k = Math.min(n - 1, Math.floor(((now - pl.at) / pl.dur) * (n - 1))); const f = pl.frames; P.feed = { x: f[k * 8], y: f[k * 8 + 1], z: f[k * 8 + 2], h: f[k * 8 + 3], p: f[k * 8 + 4], a: f[k * 8 + 5], b: f[k * 8 + 6], i: f[k * 8 + 7], car: pl.car }; } else P.feed = null;
      return;
    }
    P.feed = null;
    // un seul essai par course, comme les humains
    if (P.botDone) return;
    if (!P.planning && now < g.raceEnd - 4000 * TS && now >= (P.nextAt || 0) - 1500) planBotAttempt(room, def);
  });
}

// ---------- temps validés ----------
function acceptTime(room, pid, time, bytes, carId, frames) {
  const g = room.g; const P = g.players[pid]; const def = defOf(room, pid);
  P.finishes++;
  if (g.phase === "race") { let bestOther = null, photo = null; Object.keys(g.players).forEach((id) => { const Q = g.players[id]; if (id === pid || Q.best == null) return; if (bestOther == null || Q.best < bestOther) bestOther = Q.best; if (Math.abs(Q.best - time) < 0.25) photo = id; }); Com.finish(room, pid, time, { photo, best: bestOther != null && time < bestOther }); }
  if (P.best == null || time < P.best) { P.best = time; P.bestBytes = bytes; P.bestCar = carId; P.bestFrames = frames || null; }
  if (P.bestAll == null || time < P.bestAll) P.bestAll = time;
  g.api.sysChat(room, def.name + " termine en " + fmt(time) + ".");
  emitState(room);
}

// ---------- mode essence ----------
// Au début de la course chaque pilote pose un temps, sans limite d'essence. Ensuite le dernier du classement joue avec toute son essence
// pour battre l'avant-dernier. Tant qu'il reste dernier c'est encore à lui. Sans essence il est éliminé. Le dernier survivant gagne.
const timeOf = (P) => (P.best == null ? 1e9 : P.best);
function aliveRank(room) {
  const g = room.g; const seats = room.players.map((p) => p.id);
  return seats.filter((id) => !g.players[id].out).sort((a, b) => timeOf(g.players[a]) - timeOf(g.players[b]) || seats.indexOf(a) - seats.indexOf(b));
}
function recordOf(room, id) { const g = room.g; const P = g.players[id]; if (!P || P.best == null) return null; return { time: P.best, pid: id, car: P.bestCar || P.car, frames: P.bestFrames || (P.bestBytes ? Car.replay(g.track, P.bestCar || P.car, P.bestBytes, null, { leave: room.settings.leave }).frames : null) }; }
function setRecord(room, rec) {
  const g = room.g; g.record = rec; if (rec) g.api.emitAll(room, "z:record", { time: rec.time, pid: rec.pid, car: rec.car, frames: rec.frames });
}
function eliminate(room, pid, why) {
  const g = room.g; const P = g.players[pid]; if (!P || P.out) return; P.out = true; P.fuel = 0; g.elim.push(pid);
  g.api.sysChat(room, pName(room, pid) + (why === "quit" ? " abandonne et sort de la course." : " n'a plus d'essence et sort de la course."));
}
function startDuel(room) {
  const g = room.g; g.stage = "duel";
  g.api.sysChat(room, "Tout le monde a posé un temps. Le dernier joue maintenant avec l'essence qui lui reste pour battre l'avant-dernier.");
}
function makeTurn(room, pid, role, fuel) {
  const g = room.g; const P = g.players[pid]; g.turnSeq++;
  g.turn = { idx: g.turnSeq, pid, role, fuel, fuelLeft: fuel, introUntil: Date.now() + INTRO_MS, lastActive: Date.now() + INTRO_MS, att: null, tries: 0, bestTime: null, bestBytes: null, bestFrames: null, car: P.car, ended: false, auto: null, attempts: 0, result: "" };
  P.pos = null; P.att = null; g.phase = "turns";
}
function nextTurn(room) {
  const g = room.g, s = room.settings;
  if (g.endAfterGap) { g.endAfterGap = false; return endRound(room); }
  if (g.stage === "open") {
    g.turnIdx++;
    if (g.turnIdx < g.order.length) {
      const pid = g.order[g.turnIdx]; makeTurn(room, pid, "open", fix1(g.players[pid].fuel));
      g.api.emitAll(room, "z:turn", turnMsg(room)); Com.turn(room, g.turn, null);
      g.api.sysChat(room, pName(room, pid) + (g.turnIdx === 0 ? " ouvre la course et pose un temps." : " pose son temps."));
      emitState(room); return;
    }
    startDuel(room);
  }
  for (;;) {
    const alive = aliveRank(room);
    if (alive.length <= 1) return endRound(room);
    const worst = alive[alive.length - 1], tgt = alive[alive.length - 2]; const P = g.players[worst];
    const dryNow = P.fuel <= 0.05; // sans essence, il garde un dernier essai pour reprendre la place
    setRecord(room, recordOf(room, tgt) || { time: 999, pid: tgt, car: g.car, frames: null });
    makeTurn(room, worst, "duel", dryNow ? 0.3 : fix1(P.fuel)); if (dryNow) g.turn.last = true;
    g.api.emitAll(room, "z:turn", turnMsg(room)); Com.turn(room, g.turn, g.record);
    g.api.sysChat(room, pName(room, worst) + " est dernier. " + (dryNow ? "Il n'a plus d'essence mais il lui reste un dernier essai pour battre " : "Il a " + Math.round(P.fuel) + " secondes d'essence pour battre ") + pName(room, tgt) + " et ses " + fmt(g.record.time) + ".");
    emitState(room); return;
  }
}
function turnMsg(room) {
  const g = room.g, t = g.turn; if (!t) return null;
  return { now: Date.now(), idx: t.idx, count: g.order.length, pid: t.pid, role: t.role, fuel: t.fuel, fuelLeft: t.fuelLeft, introUntil: t.introUntil, refTries: room.settings.refTries, tries: t.tries, alive: aliveRank(room).length,
    record: g.record ? { time: g.record.time, pid: g.record.pid, car: g.record.car, frames: g.record.frames } : null };
}
function finishTurn(room, result) {
  const g = room.g, s = room.settings, t = g.turn; if (!t || t.ended) return; t.ended = true; t.result = result;
  const P = g.players[t.pid]; const def = defOf(room, t.pid);
  P.fuel = Math.max(0, t.fuelLeft);
  if (t.role === "open") {
    if (t.bestTime != null) {
      P.best = t.bestTime; P.bestBytes = t.bestBytes; P.bestFrames = t.bestFrames; P.bestCar = t.car;
      if (!g.record || t.bestTime < g.record.time) setRecord(room, recordFrom(room, t.pid, t.bestTime, t.bestBytes, t.car, t.bestFrames));
    }
  } else {
    if (result === "beat") {
      const tgt = g.record ? pName(room, g.record.pid) : "?";
      P.best = t.bestTime; P.bestBytes = t.bestBytes; P.bestFrames = t.bestFrames; P.bestCar = t.car;
      g.api.sysChat(room, def.name + " bat " + tgt + " avec " + fmt(t.bestTime) + " et n'est plus dernier.");
    } else { eliminate(room, t.pid, result === "quit" ? "quit" : "dry"); if (result === "quit" && s.giveUp === "fin") g.endAfterGap = true; }
  }
  g.api.emitAll(room, "z:turnEnd", { pid: t.pid, result, time: t.bestTime, role: t.role }); Com.turnEnd(room, t, result, g.record);
  g.phase = "turnGap"; g.phaseUntil = Date.now() + 2200 * TS; g.gapNext = true;
  emitState(room);
}
function recordFrom(room, pid, time, bytes, carId, frames) {
  const g = room.g; const rp = frames ? { frames } : Car.replay(g.track, carId, bytes, null, { leave: room.settings.leave }); return { time, pid, car: carId, frames: rp.frames };
}

// un automate joue son tour en direct, essai après essai, avec une vraie consommation d'essence.
// Le plan est calculé d'avance (la physique est déterministe), puis rejoué à l'écran à la vitesse choisie.
// Chaque essai s'inspire du record en cours et prend un peu plus de risques que le précédent.
// Un essai commencé va toujours à son terme, même si le réservoir se vide en route.
const recIdxAt = (frames, t) => { const n = frames.length / 8; const k = Math.min(n - 1, Math.max(0, Math.round(t * 10))); return frames[k * 8 + 7]; };
function botAttempt(room, P, lvl, seed, fuelLeft, k) {
  const g = room.g; const rec = g.record; const tag = rec ? "rec" + rec.pid + rec.time.toFixed(2) : "";
  const r = Bot.simulateRun(g.track, P.car, lvl, seed, capOf(g.track), { ref: rec && rec.frames, refTag: tag, push: k });
  const rp = Car.replay(g.track, P.car, r.bytes); const fr = rp.frames; const nF = fr.length / 8;
  const lag = (BOT_LAG[lvl] || 18) * (0.8 + rng() * 0.5), react = (BOT_REACT[lvl] || 1) * (0.6 + rng() * 0.8);
  let abandon = null; const rtime = rec ? rec.time : Infinity;
  const persist = rng() < ({ debutant: 0.4, moyen: 0.3, champion: 0.2, prodige: 0.1 }[lvl] || 0.25);
  if (!persist && rec && rec.frames.length >= 16) for (let q = 80; q < nF; q++) { const tt = q / 10; if (fr[q * 8 + 7] < recIdxAt(rec.frames, tt) - lag) { abandon = tt + react; break; } }
  const fullT = r.finished ? r.time : Infinity; if (!r.finished) abandon = Math.min(abandon == null ? 1e9 : abandon, 25);
  const cut = (dur) => fr.slice(0, Math.min(nF, Math.floor(dur * 10) + 2) * 8);
  if (r.finished && rec && r.time < rtime && (abandon == null || abandon >= r.time)) return { kind: "beat", dur: r.time, burn: Math.min(r.time, fuelLeft), frames: fr, time: r.time, bytes: r.bytes };
  let dur = abandon != null && abandon < fullT ? abandon : fullT; dur = Math.min(dur, rtime + 0.4);
  return { kind: dur >= fullT ? "slow" : "abandon", dur, burn: Math.min(dur, fuelLeft), frames: cut(dur), time: null, bytes: null };
}
function botTurn(room) {
  const g = room.g, s = room.settings, t = g.turn; const def = defOf(room, t.pid); const P = g.players[t.pid]; const lvl = botLevelOf(def);
  const segs = []; let clock = 0; let result = "dry"; let n = 0; let fuelEnd = 0;
  if (t.role === "open") {
    for (let k = 0; k < s.refTries; k++) {
      const r = Bot.simulateRun(g.track, P.car, lvl, g.baseSeed + t.pid + g.roundIdx + "s" + k, capOf(g.track)); if (!r.finished) continue;
      const rp = Car.replay(g.track, P.car, r.bytes); segs.push({ t0: clock, dur: r.time, burn: Math.min(r.time, t.fuel), kind: "set", frames: rp.frames }); clock += r.time + BOT_GAP;
      if (t.bestTime == null || r.time < t.bestTime) { t.bestTime = r.time; t.bestBytes = r.bytes; t.bestFrames = rp.frames; }
    }
    if (t.bestTime == null) { const fb = Bot.simulateRun(g.track, Car.orderFor(g.track.rally ? "rallye" : "circuit")[0], "debutant", "x", Math.max(400, capOf(g.track) + 100)); const rp = Car.replay(g.track, Car.orderFor(g.track.rally ? "rallye" : "circuit")[0], fb.bytes); t.bestTime = (fb.finished ? fb.time : g.author * 1.6 + 20); t.bestBytes = fb.bytes; t.bestFrames = rp.frames; t.car = Car.orderFor(g.track.rally ? "rallye" : "circuit")[0]; segs.push({ t0: 0, dur: Math.min(t.bestTime, 60), burn: Math.min(t.bestTime, t.fuel), kind: "set", frames: rp.frames }); clock = Math.min(t.bestTime, 60) + BOT_GAP; }
    result = "set"; fuelEnd = Math.max(0, t.fuel - segs.reduce((q, x) => q + x.burn, 0));
  } else {
    let fuel = t.fuel;
    while ((fuel > 0.5 || (n === 0 && t.last)) && n < 15) {
      const at = botAttempt(room, P, lvl, g.baseSeed + t.pid + g.roundIdx + "c" + n + "d" + g.turnSeq, fuel, n); n++;
      segs.push({ t0: clock, dur: at.dur, burn: at.burn, kind: at.kind, frames: at.frames }); clock += at.dur + BOT_GAP; fuel -= at.burn;
      if (at.time != null && (P.best == null || at.time < P.best) && at.kind !== "beat") { /* temps meilleur que le sien mais pas assez */ }
      if (at.kind === "beat") { result = "beat"; t.bestTime = at.time; t.bestBytes = at.bytes; t.bestFrames = at.frames; break; }
    }
    fuelEnd = Math.max(0, fuel);
  }
  t.attempts = segs.length;
  const rate = Math.max(1, Number(s.botPace) || 1) / TS;
  t.auto = { startAt: Date.now() + 700 * TS, rate, segs, total: clock, result, fuel: t.fuel, fuelEnd };
  g.api.emitAll(room, "z:botTurn", { pid: t.pid, now: Date.now(), startAt: t.auto.startAt, rate, fuel: t.fuel, total: clock, result, role: t.role, segs: segs.map((x) => ({ t0: x.t0, dur: x.dur, burn: x.burn, kind: x.kind })) });
}
// l'automate étudie d'abord le circuit et le record, puis joue son tour
function prepareTurn(room) {
  const g = room.g, t = g.turn; const def = defOf(room, t.pid); const P = g.players[t.pid]; const lvl = botLevelOf(def); const rec = g.record; const tag = rec ? "rec" + rec.pid + rec.time.toFixed(2) : "";
  Bot.prepare(g.track, P.car, lvl, rec && rec.frames, tag, () => { if (g.turn !== t || t.ended || t.auto) return; botTurn(room); });
}
function tickTurn(room, now) {
  const g = room.g, s = room.settings, t = g.turn; if (!t || t.ended) return;
  const def = defOf(room, t.pid); if (!def) { finishTurn(room, "dry"); return; }
  const P = g.players[t.pid];
  if (now < t.introUntil) return;
  if (t.auto) {
    const a = t.auto; const e = (now - a.startAt) / 1000 * a.rate;
    if (e >= a.total) { P.feed = null; t.fuelLeft = a.result === "dry" ? 0 : Math.max(0, a.fuelEnd || 0); finishTurn(room, a.result); return; }
    if (e < 0) { P.feed = null; return; }
    let seg = a.segs[a.segs.length - 1], idx = a.segs.length - 1, burned = 0;
    for (let i = 0; i < a.segs.length; i++) { const sg = a.segs[i]; if (e < sg.t0 + sg.dur + BOT_GAP) { seg = sg; idx = i; break; } burned += sg.burn; }
    const local = e - seg.t0; const f = seg.frames; const nF = f.length / 8 - 1;
    const k = Math.max(0, Math.min(nF, Math.floor(Math.min(local, seg.dur) * 10)));
    P.feed = { x: f[k * 8], y: f[k * 8 + 1], z: f[k * 8 + 2], h: f[k * 8 + 3], p: f[k * 8 + 4], a: f[k * 8 + 5], b: f[k * 8 + 6], i: f[k * 8 + 7], car: P.car }; P.comEl = Math.min(local, seg.dur);
    if (a.fuel > 0) t.fuelLeft = Math.max(0, fix1(a.fuel - burned - (local > 0 ? Math.min(local, seg.burn > 0 ? seg.burn : 0, seg.dur) : 0)));
    t.tries = idx + 1; return;
  }
  if (isAuto(room, def) || (!t.att && now - t.lastActive > IDLE_MS)) {
    if (!t.prepping) { t.prepping = true; if (!def.isBot) g.api.sysChat(room, def.name + " tarde trop, un automate prend le volant."); prepareTurn(room); }
    return;
  }
  if (t.att) {
    const elapsed = (now - t.att.goAt) / 1000;
    // réservoir vide en plein essai. On laisse finir l'essai, sauf s'il ne peut plus battre le record
    if (t.role === "duel" && g.record && elapsed > (t.att.fuelLeft || 0) && elapsed > g.record.time + 1.5) { t.fuelLeft = 0; t.att = null; P.att = null; P.pos = null; finishTurn(room, "dry"); return; }
    if (elapsed > 600) { t.att = null; P.att = null; }
  }
}

// ---------- survie ----------
// à chaque point de contrôle, le dernier à le franchir est éliminé. La ligne d'arrivée compte comme le dernier point.
// S'il reste peu de points pour beaucoup de pilotes, plusieurs sortent d'un coup pour qu'il ne reste qu'un vainqueur à l'arrivée
function progressOf(room, def) {
  const g = room.g, P = g.players[def.id], tr = g.track; const nG = tr.cps.length + 1;
  if (P.best != null) return { gates: nG, idx: tr.n + 1e4 - P.best };
  let idx = -1, cp = -1;
  if (P.live && P.live.lv && P.live.n > 0) { idx = P.live.lv.r.idx; cp = P.live.lv.r.cp; }
  else if (P.feed) idx = P.feed.i || 0; else if (P.pos && P.att && !P.done) idx = P.pos.i || 0;
  if (idx < 0) return { gates: 0, idx: -1 };
  if (cp < 0) { cp = 0; while (cp < tr.cps.length && tr.cps[cp] <= idx) cp++; }
  return { gates: cp, idx };
}
function survieTick(room, now) {
  const g = room.g, tr = g.track; const nG = tr.cps.length + 1;
  room.players.forEach((d) => { const P = g.players[d.id]; if (P.out) return; if (d.left) { svEliminate(room, d.id, g.svGate, "left"); return; } const pr = progressOf(room, d); const ps = (g.svPass[d.id] = g.svPass[d.id] || []); for (let k = 0; k < pr.gates && k < nG; k++) if (ps[k] == null) ps[k] = now; });
  for (let guard = 0; guard < 4 && g.svGate < nG; guard++) {
    const alive = room.players.filter((d) => !g.players[d.id].out); if (alive.length <= 1) return;
    const k = g.svGate; const e = Math.max(1, Math.ceil((alive.length - 1) / (nG - k)));
    const rows = alive.map((d) => { const pr = progressOf(room, d); const ps = g.svPass[d.id] || []; return { id: d.id, t: ps[k] == null ? Infinity : ps[k], idx: pr.idx }; });
    const passed = rows.filter((r) => r.t !== Infinity).length; if (passed < alive.length - e) return;
    rows.sort((a, b) => a.t - b.t || b.idx - a.idx); const out = rows.slice(alive.length - e);
    g.svGate++; out.reverse().forEach((r) => svEliminate(room, r.id, k, "gate"));
    g.api.emitAll(room, "z:svGate", { gate: g.svGate, gates: nG, alive: room.players.filter((d) => !g.players[d.id].out).length });
  }
}
function svEliminate(room, id, gate, why) {
  const g = room.g, P = g.players[id]; if (!P || P.out) return; const nG = g.track.cps.length + 1;
  P.out = true; P.done = true; P.svGate = gate; g.elim.push(id); P.feed = null; P.att = null; P.pos = null; if (P.live) { P.live = null; } if (P.plan) P.plan.done = true; P.botDone = true;
  const alive = room.players.filter((d) => !g.players[d.id].out).length;
  g.api.emitAll(room, "z:elim", { pid: id, gate, gates: nG, alive, why });
  if (why !== "left") Com.svOut(room, id);
  if (why !== "left") g.api.sysChat(room, pName(room, id) + " est éliminé " + (gate >= nG - 1 ? "à l'arrivée" : "au point de contrôle " + (gate + 1)) + ". Encore " + alive + " en course.");
  emitState(room);
}
// premier du classement général en course à étapes, le maillot jaune
function leaderOf(room) { const g = room.g; if (room.settings.format !== "etapes" || !g || !g.history || !g.history.length) return null; const st = standings(room); return st[0] ? st[0].id : null; }

// ---------- fin de manche ----------
function endRound(room) {
  const g = room.g, s = room.settings;
  g.phase = "roundEnd"; g.phaseUntil = Date.now() + ROUND_END_MS; g.turn = null;
  const ps = Object.values(g.players);
  const timed = ps.filter((P) => P.best != null).sort((a, b) => a.best - b.best);
  let winner = null, second = null;
  const pts = {}; ps.forEach((P) => { pts[P.id] = 0; }); const scale = Rules.scale(ps.length); const timeOfRow = {}; let penalised = {};
  if (isChrono(s)) {
    // chaque place a sa valeur, deux temps identiques au centième partagent la place du dessus
    timed.forEach((P, i) => { let k = i; while (k > 0 && Math.abs(timed[k - 1].best - P.best) < 0.005) k--; pts[P.id] = scale[k]; }); winner = timed[0] ? timed[0].id : null;
    // temps cumulés. Sans temps sur une course, on prend le temps du dernier plus quinze secondes. Si personne n'a de temps, la course ne compte pas
    // survie. L'ordre d'élimination fait le classement, le vainqueur d'abord
    if (s.survie) { ps.forEach((P) => { pts[P.id] = 0; }); const fin = timed.filter((P) => !P.out).map((P) => P.id); const rest = room.players.filter((d) => !g.players[d.id].out && !fin.includes(d.id)).map((d) => ({ id: d.id, i: progressOf(room, d).idx })).sort((a, b) => b.i - a.i).map((x) => x.id);
      const order = fin.concat(rest, g.elim.slice().reverse()); order.forEach((id, i) => { pts[id] = scale[Math.min(i, scale.length - 1)]; }); winner = order[0] || null; g.svOrder = order; }
    if (timed.length) { const pen = +(timed[timed.length - 1].best + NO_TIME_PENALTY).toFixed(2); ps.forEach((P) => { const counted = P.best != null ? P.best : pen; if (P.best == null) { P.dnf++; penalised[P.id] = true; } P.cum = +(P.cum + counted).toFixed(2); P.counted++; P.lastCounted = counted; timeOfRow[P.id] = counted; }); }
  } else {
    // place finale, le dernier debout puis les éliminés du plus tardif au plus précoce
    const alive = aliveRank(room); const order = alive.concat(g.elim.slice().reverse()); winner = alive[0] || (timed[0] && timed[0].id) || null;
    order.forEach((id, i) => { if (pts[id] != null) pts[id] = scale[Math.min(i, scale.length - 1)]; });
  }
  if (winner) { g.players[winner].wins++; g.lastWinner = winner; } Com.roundEnd(room, winner);
  ps.forEach((P) => { P.pts += pts[P.id] || 0; });
  const rows = ps.map((P) => ({ id: P.id, best: P.best, car: P.car, tries: P.tryCount || 0, pts: pts[P.id] || 0, total: P.pts, finishes: P.finishes, winner: P.id === winner, counted: timeOfRow[P.id] == null ? null : timeOfRow[P.id], pen: !!penalised[P.id], cum: isChrono(s) ? P.cum : null, sv: s.survie ? (P.out ? P.svGate : -1) : null })).sort((a, b) => (s.survie && g.svOrder ? g.svOrder.indexOf(a.id) - g.svOrder.indexOf(b.id) : (a.best == null) - (b.best == null) || a.best - b.best));
  g.history.push({ track: g.track.name, biome: g.track.biome, drawn: g.track.drawn || [], stage: g.track.stage ? g.track.stage.icon + " " + g.track.stage.name : null, rows: rows.map((r) => ({ id: r.id, best: r.best, pts: r.pts, counted: r.counted, pen: r.pen })) });
  // replay de la course, le meilleur passage de chaque pilote, consultable à la fin de la partie
  try {
    const cars = []; ps.forEach((P) => { if (P.best == null) return; let fr = P.bestFrames; if (!fr && P.bestBytes) fr = Car.replay(g.track, P.bestCar || P.car, P.bestBytes, null, Object.assign({ leave: s.leave, slot: g.slots[P.id] || 0 }, launchOf(room, P.id))).frames; if (!fr || fr.length < 16) return; cars.push({ id: P.id, car: P.bestCar || P.car, time: P.best, frames: Array.from(fr, (v) => Math.round(v * 100) / 100) }); });
    g.replays[g.roundIdx] = { i: g.roundIdx, name: g.track.name, biome: g.track.biome, winner, cars };
  } catch (e) { console.error("replay zoom", e); }
  g.api.emitAll(room, "z:roundEnd", { index: g.roundIdx, track: g.track.name, author: g.author, rows, winner, last: g.roundIdx + 1 >= g.total, until: g.phaseUntil, now: Date.now(), mode: s.mode, rule: ruleOf(s), cumRank: cumRanks(room), survie: !!s.survie, gates: g.track.cps.length + 1, stage: g.track.stage || null, leader: leaderOf(room), drawn: g.track.drawn || [], recordTime: winner && g.players[winner].best != null ? g.players[winner].best : null });
  
  emitState(room);
}
// règle de victoire utilisée, seuls les modes chrono peuvent cumuler les temps
const ruleOf = (s) => (isChrono(s) && (s.winRule === "temps" || s.winRule === "mixte") ? s.winRule : "points");
// place de chacun au cumul des temps, seulement parmi les courses déjà jouées
function cumRanks(room) {
  const g = room.g; const o = {}; const ids = room.players.map((d) => d.id); const key = (id) => (g.players[id].counted ? g.players[id].cum : 1e9);
  ids.slice().sort((a, b) => key(a) - key(b) || ids.indexOf(a) - ids.indexOf(b)).forEach((id, i) => { o[id] = i + 1; }); return o;
}
function standings(room) {
  const g = room.g, rule = ruleOf(room.settings);
  const rows = room.players.map((def) => { const P = g.players[def.id]; if (P.best != null && (P.bestAll == null || P.best < P.bestAll)) P.bestAll = P.best; return { id: def.id, name: def.name, color: def.color, isBot: def.isBot, pts: P.pts, wins: P.wins, bestAll: P.bestAll, left: !!def.left, cum: P.counted ? P.cum : null, dnf: P.dnf }; });
  const byPts = (a, b) => b.pts - a.pts || b.wins - a.wins || ((a.bestAll == null ? 1e9 : a.bestAll) - (b.bestAll == null ? 1e9 : b.bestAll));
  const cumOf = (r) => (r.cum == null ? 1e9 : r.cum);
  if (rule === "temps") rows.sort((a, b) => cumOf(a) - cumOf(b) || byPts(a, b));
  else if (rule === "mixte") {
    const pr = {}, tr = {}; rows.slice().sort(byPts).forEach((r, i) => { pr[r.id] = i + 1; }); rows.slice().sort((a, b) => cumOf(a) - cumOf(b) || byPts(a, b)).forEach((r, i) => { tr[r.id] = i + 1; });
    rows.forEach((r) => { r.rkPts = pr[r.id]; r.rkTime = tr[r.id]; r.mix = pr[r.id] + tr[r.id]; });
    rows.sort((a, b) => a.mix - b.mix || cumOf(a) - cumOf(b) || byPts(a, b));
  } else rows.sort(byPts);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}
function overMsg(room) {
  const g = room.g;
  return { rows: standings(room), rule: ruleOf(room.settings), history: g.history, seed: g.baseSeed, mode: room.settings.mode, format: room.settings.format, survie: !!room.settings.survie, players: room.players.map((p) => ({ id: p.id, name: p.name, color: p.color })),
    replays: { settings: g.settingsSnap, list: (g.replays || []).filter(Boolean).map((r) => ({ i: r.i, name: r.name, biome: r.biome, n: r.cars.length })) } };
}
function finishMatch(room) {
  const g = room.g; g.phase = "over"; g.over = true;
  g.api.emitAll(room, "z:over", overMsg(room));
  emitState(room);
}

// ---------- boucle ----------
function tick(room) {
  const g = room.g; if (!g || g.over) return; const now = Date.now(); const s = room.settings;
  room.players.forEach((def) => {
    if (!def.isBot && !def.connected && !def.left) { if (!def.absentAt) def.absentAt = now; def.absentAuto = now - def.absentAt > 20000 * TS; } else { def.absentAt = 0; def.absentAuto = false; }
    if (def.left) def.absentAuto = true;
  });
  if (g.phase === "garage") {
    const humans = room.players.filter((p) => !p.isBot && !p.left && p.connected);
    const allReady = humans.length && humans.every((p) => g.players[p.id].ready);
    if (now >= g.phaseUntil || (allReady && g.phaseUntil - now > 1500)) { if (allReady && now < g.phaseUntil) g.phaseUntil = now + 800; else beginDrive(room); }
  } else if (g.phase === "race") {
    tickBots(room, now);
    if (s.survie && now > g.goAt) survieTick(room, now);
    // tout le monde a fini ou abandonné, la course se termine après un court temps pour savourer
    const everyoneDone = room.players.every((def) => { const P = g.players[def.id]; if (def.left) return true; return !!P.done; });
    if (everyoneDone && now > g.goAt) { if (!g.allDoneAt) g.allDoneAt = now; else if (now - g.allDoneAt > 3500) return endRound(room); }
    if (now >= g.raceEnd) {
      // un pilote encore en route au moment du gong a vingt secondes de plus pour finir
      // chacun garde de quoi finir son essai unique, calculé depuis son propre départ, pour qu'aucun essai ne soit gâché
      let until = 0; room.players.forEach((def) => { const P = g.players[def.id]; if (!isAuto(room, def) && P.att && !P.done) until = Math.max(until, P.att.goAt + driverCap(g) * 1000 * TS); });
      if (until > now) { if (!g.extended) g.api.sysChat(room, "Dernière ligne droite, ceux qui sont partis ont le temps de finir leur essai."); g.extended = true; g.raceEnd = until; g.phaseUntil = until; emitState(room); }
      else endRound(room);
    }
  } else if (g.phase === "turns") tickTurn(room, now);
  else if (g.phase === "turnGap") { if (now >= g.phaseUntil) { g.phase = "turns"; nextTurn(room); } }
  else if (g.phase === "roundEnd") { if (now >= g.phaseUntil) startRound(room); }
  // instantané des voitures pour l'affichage des autres pilotes
  if (now - g.lastSnap >= 40 && (g.phase === "race" || g.phase === "turns")) {
    g.lastSnap = now; const cars = [];
    room.players.forEach((def) => {
      const P = g.players[def.id]; const f = P.feed || (P.pos && now - P.pos.t < 1500 ? P.pos : null); if (!f) return;
      if (g.phase === "turns" && (!g.turn || g.turn.pid !== def.id)) return;
      cars.push({ id: def.id, c: f.c || now, x: f.x, y: f.y, z: f.z, vx: f.vx, vz: f.vz, h: f.h, p: f.p, a: f.a, b: f.b, i: f.i || 0, car: f.car || P.car });
    });
    if (cars.length) g.api.emitAll(room, "z:snap", { t: now, cars });
    if (g.phase === "turns" && g.turn && !g.turn.auto && g.turn.att) { const Pt = g.players[g.turn.pid]; if (Pt) Pt.comEl = (now - g.turn.att.goAt) / (1000 * TS); }
    try { Com.snap(room, cars, now); } catch (e) { console.error("commentateur", e); }
  }
  if (now - (g.lastEmit || 0) > 2000) emitState(room);
}

// ---------- état envoyé ----------
function publicState(room) {
  const g = room.g, s = room.settings, t = g.turn;
  return {
    now: Date.now(), phase: g.phase, phaseUntil: g.phaseUntil, roundIdx: g.roundIdx, total: g.total, chooser: g.chooser, mode: s.mode, carMode: Rules.carModeFor(s, g.roundIdx), etape: g.track && g.track.stage ? g.track.stage : null, survie: !!s.survie, svGate: g.svGate || 0, gates: g.track ? g.track.cps.length + 1 : 0, leader: leaderOf(room), raceEnd: g.raceEnd, goAt: g.goAt || 0, order: g.order, car: g.car, slots: g.slots,
    turn: t ? { idx: t.idx, pid: t.pid, role: t.role, fuel: t.fuel, fuelLeft: t.fuelLeft, introUntil: t.introUntil, goAt: t.att ? t.att.goAt : 0, tries: t.tries, auto: !!t.auto, ended: t.ended, stage: g.stage } : null,
    stage: g.stage, elim: g.elim,
    record: g.record ? { time: g.record.time, pid: g.record.pid, car: g.record.car } : null,
    players: room.players.map((def) => { const P = g.players[def.id]; return { id: def.id, name: def.name, color: def.color, isBot: def.isBot, auto: !!def.absentAuto, left: !!def.left, connected: def.connected, car: P.car, ready: P.ready, best: P.best, pts: P.pts, cum: P.counted ? P.cum : null, wins: P.wins, finishes: P.finishes, fuel: P.fuel == null ? 0 : fix1(P.fuel), out: !!P.out }; }),
  };
}
function emitState(room) { const g = room.g; if (!g) return; g.lastEmit = Date.now(); g.api.emitAll(room, "z:state", publicState(room)); }

// ---------- réseau ----------
const b64 = (s) => { try { return Uint8Array.from(Buffer.from(String(s), "base64")); } catch (e) { return null; } };
function bind(socket, h, api) {
  const { ctx, me, toast, safe } = h;
  const inGame = () => ctx.room && ctx.room.g && ctx.room.status === "game";
  const pid = () => { const p = me(); return p ? p.id : null; };
  socket.on("z:car", safe((d) => {
    if (!inGame()) return; const g = ctx.room.g;
    const mode = Rules.carModeFor(ctx.room.settings, g.roundIdx);
    if (mode === "random") return toast(ctx.room.settings.format === "etapes" ? "Pour cette étape, la voiture est imposée à tout le monde." : "La voiture est tirée au sort à chaque course.");
    if (mode === "winner" && pid() !== g.chooser) return toast("Seul " + pName(ctx.room, g.chooser) + " choisit la voiture, " + (g.lastWinner ? "il a gagné la dernière course." : "c'est l'hôte pour la première course."));
    if (g.phase !== "garage") return toast("Le garage est fermé pour cette course.");
    const id = String((d || {}).id); if (!Car.CARS[id] || !Rules.carsOf(ctx.room.settings).includes(id)) return;
    if (mode === "own") { const P = g.players[pid()]; if (!P) return; P.car = id; emitState(ctx.room); return; }
    g.car = id; Object.values(g.players).forEach((P) => { P.car = id; }); prepareBots(ctx.room); emitState(ctx.room);
  }));
  socket.on("z:ready", safe(() => { if (!inGame()) return; const g = ctx.room.g; const P = g.players[pid()]; if (!P || g.phase !== "garage") return; P.ready = !P.ready; emitState(ctx.room); }));
  socket.on("z:attempt", safe(() => { if (!inGame()) return; arm(ctx.room, pid(), toast); }));
  socket.on("z:pos", safe((d) => {
    if (!inGame() || !d) return; const g = ctx.room.g; const P = g.players[pid()]; if (!P) return;
    const n = (v) => (typeof v === "number" && isFinite(v) ? v : 0);
    P.pos = { c: n(d.c), x: n(d.x), y: n(d.y), z: n(d.z), vx: n(d.vx), vz: n(d.vz), h: n(d.h), p: n(d.p), a: Number(d.a) === 2 ? 2 : Number(d.a) === 3 ? 3 : d.a ? 1 : 0, b: d.b ? 1 : 0, i: n(d.i), car: P.car, t: Date.now() };
  }));
  socket.on("z:end", safe((d) => { if (!inGame()) return; endAttempt(ctx.room, pid(), d || {}, toast); }));
  socket.on("z:giveup", safe(() => {
    if (!inGame()) return; const g = ctx.room.g, t = g.turn; if (g.phase !== "turns" || !t || t.pid !== pid() || t.ended || t.role !== "duel") return;
    if (t.att) { burn(ctx.room, t, (Date.now() - t.att.goAt) / 1000); t.att = null; } const P = g.players[t.pid]; P.att = null; P.pos = null; P.feed = null; t.auto = null;
    finishTurn(ctx.room, "quit");
  }));
  socket.on("z:sync", safe(() => { if (inGame()) sendTo(ctx.room, socket); }));
  socket.on("z:replay", safe((d) => {
    if (!inGame()) return; const g = ctx.room.g; if (!g.over) return toast("Les replays s'ouvrent à la fin de la partie.");
    const i = Math.floor(Number((d || {}).i)); const rp = g.replays && g.replays[i]; if (!rp) return toast("Pas de replay pour cette course.");
    socket.emit("z:replayData", rp);
  }));
}
function arm(room, id, toast) {
  const g = room.g, s = room.settings; const P = g.players[id]; if (!P) return;
  if (isChrono(s)) {
    if (g.phase !== "race") return toast("La course n'a pas encore commencé.");
    // la page a été rechargée en pleine course. La voiture d'avant est perdue, le joueur repart de la ligne au lieu de rester bloqué. Trois fois au plus par course
    if (P.back && P.att && !P.done && P.backs < 3) { P.back = 0; P.backs++; P.att = null; P.pos = null; P.feed = null; P.tries = 0; const d = defOf(room, id); if (d) g.api.sysChat(room, d.name + " est de retour et repart de la ligne."); }
    if (P.tries >= 1 || P.done) return toast("Tu n'as droit qu'à un seul essai dans ce mode.");
    if (Date.now() >= g.raceEnd - 3000) return toast("Trop tard, le temps de la course est écoulé.");
    const now = Date.now(); P.tryCount = (P.tryCount || 0) + 1; const first = P.tries === 0; const goAt = first ? (g.goAt > now + 400 ? g.goAt : now + 2200) : now + NEXT_GO_MS;
    P.att = { goAt, car: P.car, slot: g.slots[id] || 0 }; P.tries++;
    g.api.io.to(defOf(room, id).socketId).emit("z:go", { now, goAt, fuelLeft: 0, car: P.car, slot: P.att.slot });
    return;
  }
  const t = g.turn;
  if (g.phase !== "turns" || !t || t.pid !== id) return toast("Ce n'est pas ton tour.");
  if (t.ended || t.auto) return;
  if (Date.now() < t.introUntil) return toast("Patiente un instant, le tour va commencer.");
  if (t.role === "duel" && t.fuelLeft <= 0.05) return toast("Plus une goutte d'essence.");
  if (t.role === "open" && t.tries >= s.refTries) return;
  if (t.att) { /* un redémarrage arrive avant la fin envoyée, on le traite comme un abandon */ burn(room, t, (Date.now() - t.att.goAt) / 1000); t.att = null; if (t.role === "duel" && t.fuelLeft <= 0.05) { finishTurn(room, "dry"); return; } }
  const first = t.attempts === 0; t.attempts++; P.tryCount = (P.tryCount || 0) + 1; t.lastActive = Date.now();
  t.att = { goAt: Date.now() + (first ? FIRST_GO_MS : NEXT_GO_MS), car: P.car, fuelLeft: t.fuelLeft };
  P.att = t.att; P.car = P.car;
  g.api.io.to(defOf(room, id).socketId).emit("z:go", { now: Date.now(), goAt: t.att.goAt, fuelLeft: t.fuelLeft, role: t.role, car: P.car, slot: 0 });
  emitState(room);
}
function burn(room, t, secs) { t.fuelLeft = Math.max(0, fix1(t.fuelLeft - Math.max(0, secs)) ); }

function endAttempt(room, id, d, toast) {
  const g = room.g, s = room.settings; const P = g.players[id]; if (!P) return; const def = defOf(room, id);
  const kind = d.kind === "finish" ? "finish" : "restart";
  if (isChrono(s) && kind !== "finish") { /* abandon */ }
  if (isChrono(s)) {
    const att = P.att; P.att = null; P.pos = null; if (!att) return;
    // l'essai est unique, il est consommé quoi qu'il arrive
    if (kind === "finish") {
      const t = verify(room, P, att, d, toast, null);
      if (t) { P.done = true; acceptTime(room, id, t.time, t.bytes, att.car, t.frames); }
      else { P.tries = 0; g.api.sysChat(room, def.name + " n'a pas pu valider son passage, l'essai n'est pas perdu."); emitState(room); return; }
    }
    P.done = true;
    if (kind !== "finish") g.api.sysChat(room, def.name + (d.stuck ? " est bloqué et abandonne, pénalité." : " abandonne."));
    emitState(room); return;
  }
  const t = g.turn; if (g.phase !== "turns" || !t || t.pid !== id || !t.att) return;
  const att = t.att; t.att = null; P.att = null; P.pos = null; t.lastActive = Date.now();
  const elapsed = Math.max(0, (Date.now() - att.goAt) / 1000);
  if (kind === "restart") {
    burn(room, t, elapsed);
    if (t.role === "duel" && t.fuelLeft <= 0.05) return finishTurn(room, "dry");
    emitState(room); return;
  }
  const ok = verify(room, P, att, d, toast, null);
  if (!ok) { burn(room, t, elapsed); if (t.role === "duel" && t.fuelLeft <= 0.05) return finishTurn(room, "dry"); emitState(room); return; }
  g.api.emitAll(room, "z:result", { pid: id, time: ok.time, role: t.role });
  if (t.role === "open") {
    burn(room, t, ok.time); t.tries++; if (t.bestTime == null || ok.time < t.bestTime) { t.bestTime = ok.time; t.bestBytes = ok.bytes; t.bestFrames = ok.frames; t.car = att.car; }
    g.api.sysChat(room, def.name + " signe " + fmt(ok.time) + " (essai " + t.tries + " sur " + s.refTries + ").");
    if (t.tries >= s.refTries) finishTurn(room, "set"); else emitState(room);
    return;
  }
  burn(room, t, ok.time);
  if (ok.time < g.record.time) { t.bestTime = ok.time; t.bestBytes = ok.bytes; t.bestFrames = ok.frames; t.car = att.car; return finishTurn(room, "beat"); }
  g.api.sysChat(room, def.name + " termine en " + fmt(ok.time) + ", il faut faire mieux que " + fmt(g.record.time) + ".");
  if (t.fuelLeft <= 0.05) return finishTurn(room, "dry");
  emitState(room);
}

// chocs reçus d'autres pilotes en mode contact. Liste à plat de 6 entiers (pas, dx, dz, dvx, dvz, rotation en centièmes). null si incohérent
function parseEvents(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  if (raw.length % 6 || raw.length > 6 * 3000) return null; const out = []; let last = -1, path = 0;
  for (let i = 0; i < raw.length; i += 6) {
    const v = raw.slice(i, i + 6).map(Number); if (v.some((x) => !isFinite(x))) return null; const t = Math.round(v[0]); if (t < last || t < 0 || t > 60 * 900) return null; last = t;
    const dx = v[1] / 100, dz = v[2] / 100, dvx = v[3] / 100, dvz = v[4] / 100, ds = v[5] / 100; if (Math.abs(dx) > 3 || Math.abs(dz) > 3 || Math.abs(dvx) > 30 || Math.abs(dvz) > 30 || Math.abs(ds) > 12) return null;
    path += Math.hypot(dx, dz); if (path > 900) return null; out.push([t, dx, dz, dvx, dvz, ds]);
  }
  return out;
}
// aspiration en mode contact. Liste à plat de paires (pas, niveau de 0 à 4), pas croissants
function parseDraft(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  if (raw.length % 2 || raw.length > 2 * 8000) return null; const out = []; let last = -1;
  for (let i = 0; i < raw.length; i += 2) { const t = Math.round(Number(raw[i])), lv = Math.round(Number(raw[i + 1])); if (!isFinite(t) || !isFinite(lv) || t < last || t < 0 || t > 60 * 900 || lv < 0 || lv > 4) return null; last = t; out.push([t, lv]); }
  return out;
}
// renvoie {time, bytes, frames} ou null
function verify(room, P, att, d, toast, fuelTicks) {
  const g = room.g, s = room.settings; const elapsed = Math.max(0, (Date.now() - att.goAt) / 1000);
  const bytes = b64(d.bytes); if (!bytes || bytes.length < 60 || bytes.length > 60 * 900) { toast("Course non reçue, retente."); return null; }
  const ropts = { slot: att.slot || 0, launch: !!s.launch, leave: s.leave, events: s.mode === "contact" ? parseEvents(d.ev) : [], draft: s.mode === "contact" ? parseDraft(d.dr) : [] }; if (ropts.events === null || ropts.draft === null) { toast("Course refusée, retente."); return null; }
  if (s.verify === "trust") {
    const time = Number(d.time); if (!isFinite(time) || time < g.track.length / 85 || time > elapsed + 2) { toast("Temps refusé, retente."); return null; }
    const rp = Car.replay(g.track, att.car, bytes, fuelTicks, ropts); return { time, bytes, frames: rp.frames };
  }
  const rp = Car.replay(g.track, att.car, bytes, fuelTicks, ropts);
  const claim = Number(d.time); const plausible = isFinite(claim) && claim >= g.track.length / 85 && claim <= elapsed + 4;
  // le rejeu du serveur peut s'écarter un peu de celui du joueur (réseau, chocs). Un temps annoncé plausible n'est jamais jeté pour ça
  if (!rp.run.finished) {
    if (plausible) { console.log("[zoomalou] rejeu non abouti, temps annoncé accepté", claim); return { time: +claim.toFixed(2), bytes, frames: rp.frames }; }
    toast("Le serveur n'a pas pu confirmer ton arrivée, retente."); return null;
  }
  let time = rp.run.finishTime;
  if (plausible && Math.abs(claim - time) > 0.6) { console.log("[zoomalou] écart de rejeu", claim, time); time = +claim.toFixed(2); }
  if (time > elapsed + 4) { toast("Temps refusé, retente."); return null; }
  return { time, bytes, frames: rp.frames };
}
function sendTo(room, socket) {
  const g = room.g; if (!g || !g.trackMsg) return;
  if (g.phase !== "over") socket.emit("z:round", roundMsg(room));
  if (g.turn) socket.emit("z:turn", turnMsg(room));
  if (g.record) socket.emit("z:record", { time: g.record.time, pid: g.record.pid, car: g.record.car, frames: g.record.frames });
  socket.emit("z:state", publicState(room));
  if (g.phase === "over") socket.emit("z:over", overMsg(room));
}
function onReconnect(room, p) { const g = room.g; if (!g) return; p.absentAuto = false; p.absentAt = 0; if (g.players[p.id]) g.players[p.id].back = 1; const s = room.g.api.io.sockets.sockets.get(p.socketId); if (s) sendTo(room, s); }
function onLeave(room, p) { p.absentAuto = true; const g = room.g; if (g && !room.players.some((x) => !x.isBot && !x.left)) onDestroy(room); }

module.exports = { chooseCar, start, onDestroy, bind, onReconnect, onLeave, publicState, standings, canReturn: (room) => !!(room.g && room.g.over) };
