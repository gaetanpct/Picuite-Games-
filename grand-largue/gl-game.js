// ============================================================
// GRAND LARGUE — Déroulé des régates côté serveur
// Le serveur choisit le plan d'eau, fait naviguer les skippers automatiques, vérifie le passage
// des lignes et des portes pour tout le monde, et compte les points manche après manche.
// Chaque joueur fait naviguer son propre bateau dans son navigateur et envoie sa position.
// ============================================================
const S = require("./public/game/glsim.js");
const Cr = require("./public/game/glcourse.js");
const Rules = require("./public/game/glrules.js");
const Bot = require("./public/game/glbot.js");

const TICK = 50; // millisecondes
const INTRO = 3500; // présentation du plan d'eau avant la procédure de départ
const r2 = (v) => Math.round(v * 100) / 100;
const humans = (room) => room.players.filter((p) => !p.isBot && !p.left);
function sendTo(room, p, ev, data) { if (!p.isBot && p.socketId && room.g) room.g.api.io.to(p.socketId).emit(ev, data); }
function toAll(room, ev, data) { room.g.api.emitAll(room, ev, data); }

// ---------- plan d'eau vérifié ----------
// un skipper automatique fait la manche seul, si il n'arrive pas au bout en un temps raisonnable on change de plan d'eau
function checkCourse(C) {
  const W = Cr.windOf(C); const sp = C.spawns[0]; const B = S.newBoat(sp.x, sp.z, sp.h); B.id = 0;
  const bot = Bot.makeBot("skipper", C.seed); let leg = 0, started = false, ocs = false; const dt = 0.1; const cells = [];
  for (let t = -20; t < 900; t += dt) {
    if (C.islands.some((I) => Math.hypot(B.x - I.x, B.z - I.z) < S.islandRadius(I, B.x, B.z) + 3)) { /* poussé dehors par les chocs */ }
    const tt = t; S.gustCells(W, tt, cells);
    const inp = Bot.decide(bot, B, { C, W, t: tt, leg, boats: [], selfId: 0, cells, started, ocs, gunIn: -t });
    const w = S.windAt(W, B.x, B.z, tt, cells, null, 0); const x0 = B.x, z0 = B.z;
    S.step(B, inp, w, dt); S.collideIslands(B, C.islands); S.collideMarks(B, C.marks); S.keepIn(B, C.bounds.cx, C.bounds.cz, C.bounds.R);
    if (t >= 0) {
      if (!started) { if (ocs) { if (S.sideOf(C.legs[0], B.x, B.z) < 0) ocs = false; } else if (S.crossed(C.legs[0], x0, z0, B.x, B.z) === 1) { started = true; leg = 1; } }
      else if (S.crossed(C.legs[leg], x0, z0, B.x, B.z) === 1) { leg++; if (leg >= C.legs.length) return t; }
    } else if (t + dt >= 0 && S.sideOf(C.legs[0], B.x, B.z) > 0) ocs = true;
  }
  return 0;
}
function makeCourse(room, idx) {
  const g = room.g; const n = room.players.length;
  for (let salt = 0; salt < 12; salt++) {
    const C = Cr.generate(room.settings, idx, n, g.baseSeed, salt);
    const t = checkCourse(C);
    if (t > 0) { C.par = Math.round(t); return C; }
  }
  return Cr.generate(room.settings, idx, n, g.baseSeed, 99);
}

// ---------- partie ----------
function start(room, api) {
  const s = room.settings;
  room.g = { api, baseSeed: s.seed || Math.random().toString(36).slice(2, 8), total: s.races || 3, raceIdx: -1, scores: {}, phase: "load", R: null, timer: null, ready: {}, over: false };
  room.players.forEach((p) => { room.g.scores[p.id] = []; });
  room.g.timer = setInterval(() => { try { tick(room); } catch (e) { console.error("grand-largue tick", e); } }, TICK);
  startRace(room);
}
function startRace(room) {
  const g = room.g; g.raceIdx++; g.ready = {}; g.phase = "race";
  const C = makeCourse(room, g.raceIdx); const W = Cr.windOf(C);
  const pre = (room.settings.prestart || 30) * 1000;
  const R = { C, W, cells: [], t0: Date.now() + INTRO + pre, pre, boats: {}, order: [], finished: 0, firstT: null, gunDone: false, lastSnap: 0, endAt: 0 };
  room.players.forEach((p, i) => {
    const sp = C.spawns[i] || C.spawns[0];
    const b = { id: p.id, seat: i, isBot: p.isBot, x: sp.x, z: sp.z, h: sp.h, v: 0, heel: 0, spi: 0, rud: 0, br: 0, leg: 0, started: false, ocs: false, done: false, place: 0, time: 0, away: !p.isBot && !p.connected, seen: Date.now() };
    if (p.isBot) { b.B = S.newBoat(sp.x, sp.z, sp.h); b.B.id = p.id; b.bot = Bot.makeBot(p.level, C.seed + p.id); }
    R.boats[p.id] = b;
  });
  g.R = R;
  toAll(room, "gl:race", raceMsg(room));
}
function raceMsg(room) {
  const g = room.g, R = g.R;
  return { C: R.C, t0: R.t0, now: Date.now(), intro: INTRO, pre: R.pre, raceIdx: g.raceIdx, total: g.total, players: room.players.map((p) => ({ id: p.id, name: p.name, color: p.color, isBot: p.isBot })), scores: g.scores, boats: Object.values(R.boats).map(pub) };
}
const pub = (b) => ({ id: b.id, x: r2(b.x), z: r2(b.z), h: r2(b.h), v: r2(b.v), leg: b.leg, started: b.started, ocs: b.ocs, done: b.done, place: b.place, time: b.time });
const raceT = (R) => (Date.now() - R.t0) / 1000;

// passage des lignes entre deux positions d'un bateau
function advance(room, b, x0, z0, x1, z1) {
  const R = room.g.R, C = R.C; if (b.done) return;
  const t = raceT(R); if (t < 0) return;
  if (Math.hypot(x1 - x0, z1 - z0) > 60) return;
  if (!b.started) {
    if (b.ocs) { if (S.sideOf(C.legs[0], x1, z1) < 0) { b.ocs = false; toAll(room, "gl:ev", { k: "clear", id: b.id }); } return; }
    if (S.crossed(C.legs[0], x0, z0, x1, z1) === 1) { b.started = true; b.leg = 1; b.tStart = t; toAll(room, "gl:ev", { k: "start", id: b.id, t: r2(t) }); }
    return;
  }
  const L = C.legs[b.leg];
  if (L && S.crossed(L, x0, z0, x1, z1) === 1) {
    b.leg++;
    if (b.leg >= C.legs.length) {
      b.done = true; R.finished++; b.place = R.finished; b.time = r2(t); if (R.firstT == null) R.firstT = t;
      toAll(room, "gl:ev", { k: "finish", id: b.id, place: b.place, t: b.time });
    } else toAll(room, "gl:ev", { k: "mark", id: b.id, leg: b.leg, name: L.name });
  }
}
// classement en direct, arrivés d'abord, puis selon la progression sur le parcours
function rankOf(R) {
  const list = Object.values(R.boats);
  return list.sort((a, b) => {
    if (a.done !== b.done) return a.done ? -1 : 1;
    if (a.done) return a.place - b.place;
    const pa = a.started ? S.progress(R.C, a.leg, a.x, a.z) : -1e7 - Math.max(0, -S.sideOf(R.C.legs[0], a.x, a.z));
    const pb = b.started ? S.progress(R.C, b.leg, b.x, b.z) : -1e7 - Math.max(0, -S.sideOf(R.C.legs[0], b.x, b.z));
    return pb - pa;
  }).map((b) => b.id);
}

function tick(room) {
  const g = room.g; if (!g || g.phase !== "race" || !g.R) return;
  const R = g.R, C = R.C; const t = raceT(R); const now = Date.now();
  const active = t > -R.pre / 1000;
  const tt = t; S.gustCells(R.W, tt, R.cells);
  const list = Object.values(R.boats).map((b) => ({ id: b.id, x: b.x, z: b.z, done: b.done }));
  // skippers automatiques
  if (active) Object.values(R.boats).forEach((b) => {
    if (!b.isBot || b.done) return; const B = b.B; const x0 = B.x, z0 = B.z;
    const inp = Bot.decide(b.bot, B, { C, W: R.W, t: tt, leg: b.leg, boats: list, selfId: b.id, cells: R.cells, started: b.started, ocs: b.ocs, gunIn: -t });
    const w = S.windAt(R.W, B.x, B.z, tt, R.cells, list, b.id);
    S.step(B, inp, w, TICK / 1000, (k) => { if (k === "broach") toAll(room, "gl:ev", { k: "broach", id: b.id }); });
    S.collideIslands(B, C.islands); S.collideMarks(B, C.marks); if (!C.ghost) S.collideBoats(B, list, b.id); S.keepIn(B, C.bounds.cx, C.bounds.cz, C.bounds.R);
    b.x = B.x; b.z = B.z; b.h = B.h; b.v = B.v; b.heel = B.heel; b.spi = B.spi; b.rud = B.rud; b.br = B.broach > 0 ? 1 : 0;
    advance(room, b, x0, z0, B.x, B.z);
  });
  // coup de canon, ceux qui sont au-delà de la ligne doivent revenir
  if (!R.gunDone && t >= 0) {
    R.gunDone = true;
    Object.values(R.boats).forEach((b) => { if (S.sideOf(C.legs[0], b.x, b.z) > 0) { b.ocs = true; toAll(room, "gl:ev", { k: "ocs", id: b.id }); } });
    toAll(room, "gl:ev", { k: "gun" });
  }
  // fin de manche
  const all = Object.values(R.boats);
  const left = all.filter((b) => !b.done && !(b.away && !b.isBot));
  const winner = R.firstT;
  const grace = winner == null ? Infinity : Math.max(60, winner * 0.3);
  if (!R.endAt && (left.length === 0 || (winner != null && t > winner + grace) || t > 1500)) R.endAt = now + 2500;
  // tous les joueurs humains sont arrivés, les skippers automatiques ont encore un peu de temps
  if (!R.endAt && winner != null && humans(room).every((p) => { const b = R.boats[p.id]; return !b || b.done || b.away; }) && t > winner + 30) R.endAt = now + 2500;
  if (R.endAt && now >= R.endAt) return endRace(room);
  if (now - R.lastSnap >= 95) { R.lastSnap = now; sendSnap(room); }
}
function sendSnap(room) {
  const R = room.g.R; const order = rankOf(R);
  const b = room.players.map((p) => { const x = R.boats[p.id]; if (!x) return null; return [r2(x.x), r2(x.z), Math.round(x.h * 1000) / 1000, r2(x.v), r2(x.heel), r2(x.spi), r2(x.rud), (x.done ? 1 : 0) | (x.ocs ? 2 : 0) | (x.br ? 4 : 0) | (x.started ? 8 : 0) | (x.away ? 16 : 0), x.leg]; });
  toAll(room, "gl:snap", { now: Date.now(), b, order: order.map((id) => room.players.findIndex((p) => p.id === id)) });
}
function endRace(room) {
  const g = room.g, R = g.R; g.phase = "results";
  const order = rankOf(R); const n = room.players.length;
  const rows = order.map((id, i) => { const b = R.boats[id]; const pts = b.done ? b.place : n + 1; return { id, place: b.done ? b.place : 0, pos: i + 1, time: b.time, dnf: !b.done, pts }; });
  rows.forEach((r) => { (g.scores[r.id] = g.scores[r.id] || []).push(r.pts); });
  g.last = { rows, raceIdx: g.raceIdx, total: g.total, standings: standings(room), final: g.raceIdx >= g.total - 1, par: R.C.par };
  if (g.last.final) { g.over = true; g.phase = "over"; }
  room.players.forEach((p) => { if (p.isBot) g.ready[p.id] = true; });
  toAll(room, "gl:results", Object.assign({ ready: g.ready }, g.last));
  room.g.api.broadcastRoom(room);
}
function standings(room) {
  const g = room.g;
  return room.players.map((p) => { const sc = g.scores[p.id] || []; return { id: p.id, total: sc.reduce((a, b) => a + b, 0), races: sc.slice(), lastP: sc.length ? sc[sc.length - 1] : 99 }; })
    .sort((a, b) => a.total - b.total || a.lastP - b.lastP);
}
function checkReady(room) {
  const g = room.g; if (!g || g.phase !== "results") return;
  const need = humans(room).filter((p) => p.connected);
  if (need.length && need.every((p) => g.ready[p.id])) startRace(room);
}

// ---------- réseau ----------
function bind(socket, h, api) {
  const num = (v, lim) => { v = Number(v); return isFinite(v) && Math.abs(v) <= lim ? v : null; };
  socket.on("gl:st", h.safe((d) => {
    const room = h.ctx.room; const p = h.me(); if (!room || !p || !room.g || room.g.phase !== "race" || !d) return;
    const R = room.g.R; const b = R.boats[p.id]; if (!b || b.done) return;
    const x = num(d.x, 1e5), z = num(d.z, 1e5), hh = num(d.h, 10), v = num(d.v, 40); if (x == null || z == null || hh == null || v == null) return;
    if (raceT(R) < -R.pre / 1000) return;
    const x0 = b.x, z0 = b.z; b.x = x; b.z = z; b.h = hh; b.v = v; b.heel = num(d.e, 2) || 0; b.spi = num(d.s, 1) || 0; b.rud = num(d.r, 1) || 0; b.br = d.b ? 1 : 0; b.away = false; b.seen = Date.now();
    advance(room, b, x0, z0, x, z);
  }));
  socket.on("gl:ready", h.safe(() => {
    const room = h.ctx.room; const p = h.me(); if (!room || !p || !room.g || room.g.phase !== "results") return;
    room.g.ready[p.id] = true; toAll(room, "gl:readyState", { ready: room.g.ready }); checkReady(room);
  }));
  socket.on("gl:sync", h.safe(() => { const room = h.ctx.room; const p = h.me(); if (room && p && room.g) syncTo(room, p); }));
}
function syncTo(room, p) {
  const g = room.g; if (!g) return;
  if (g.phase === "race" && g.R) sendTo(room, p, "gl:race", raceMsg(room));
  else if (g.last) sendTo(room, p, "gl:results", Object.assign({ ready: g.ready }, g.last));
}
function onReconnect(room, p) { const g = room.g; if (!g) return; if (g.R && g.R.boats[p.id]) g.R.boats[p.id].away = false; syncTo(room, p); }
function onDisconnect(room, p) { const g = room.g; if (!g) return; if (g.R && g.R.boats[p.id]) g.R.boats[p.id].away = true; checkReady(room); }
function onLeave(room, p) { const g = room.g; if (!g) return; if (g.R && g.R.boats[p.id]) g.R.boats[p.id].away = true; checkReady(room); }
function onDestroy(room) { if (room.g && room.g.timer) { clearInterval(room.g.timer); room.g.timer = null; } }
module.exports = { start, bind, onDestroy, onReconnect, onDisconnect, onLeave, canReturn: (room) => !!(room.g && room.g.over), checkCourse, makeCourse };
