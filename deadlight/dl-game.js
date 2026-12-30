// ============================================================
// DEADLIGHT — Déroulé d'une partie côté serveur. Le serveur est le seul juge.
// Il fait tourner la physique à soixante pas par seconde, applique les entrées des joueurs au pas
// pour lequel elles ont été envoyées, décide seul des collisions et des éliminations, et renvoie l'état
// vingt fois par seconde. Aucun navigateur ne peut tuer une moto, ni se déclarer vivant.
// ============================================================
const S = require("./public/game/dlsim.js");
const Ar = require("./public/game/dlarenas.js");
const Rules = require("./public/game/dlrules.js");
const Bot = require("./public/game/dlbot.js");

const TICK_MS = 1000 / 60;
const INTRO = 150, COUNT = 180, ENDWAIT = 270, MAXROUND = 60 * 150, SNAP = 3;

function toAll(room, ev, data) { room.g.api.emitAll(room, ev, data); }
function sendTo(room, p, ev, data) { if (!p.isBot && p.socketId && room.g) room.g.api.io.to(p.socketId).emit(ev, data); }
const humans = (room) => room.players.filter((p) => !p.isBot && !p.left);
function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

class Match {
  constructor(room, opts) {
    this.room = room; this.s = room.settings; this.rng = rngOf(opts && opts.seed ? opts.seed : Math.floor(Math.random() * 1e9));
    this.T = 0; this.phase = "idle"; this.i = -1; this.total = this.s.rounds; this.over = false;
    // les réglages de la manche sont fixés à chaque départ de manche, ceux marqués au hasard sont tirés alors
    this.pl = Rules.plan(this.s, () => 0.5); this.life = this.pl.life; this.opt = { jumps: 2, shrink: true, go: 0 };
    this.pk = []; this.pkId = 0; this.pkNext = 0;
    this.bikes = room.players.map((p, idx) => ({
      id: p.id, idx, p, name: p.name, color: p.color, isBot: p.isBot, level: p.level || "moyen",
      bike: S.newBike(0, 0, 0), alive: false, place: 0, ring: new Array(256).fill(null), lastCode: 1, lastTick: -1, late: 0, lateSent: 0, auto: false, bot: null,
      pts: [], total: 0, wins: 0, kills: 0, deaths: [],
    }));
    this.bikes.forEach((B) => { if (B.isBot) B.bot = Bot.make(B.level, this.rng, B.idx); });
    // nombre d'équipes, zéro quand chacun joue pour soi
    this.nt = Rules.teamCount(this.s.mode); if (this.bikes.length !== this.nt * 2) this.nt = 0; this.hist = [];
    if (this.nt) this.makeTeams();
    this.trails = new S.Trails(this.life); this.pending = []; this.ev = []; this.history = []; this.res = null; this.endAt = 0; this.go = 0;
  }
  // les équipes sont fixées au lancement, choisies dans le salon ou tirées au sort, et gardées toute la partie
  makeTeams() {
    const nt = this.nt; let tm = this.room.players.map((p) => p.team); const cnt = new Array(nt).fill(0); tm.forEach((t) => { cnt[t]++; });
    if (this.s.teamPick === "tirage" || cnt.some((c) => c !== 2)) {
      tm = this.bikes.map((_, k) => k >> 1); for (let k = tm.length - 1; k > 0; k--) { const j = Math.floor(this.rng() * (k + 1)); [tm[k], tm[j]] = [tm[j], tm[k]]; }
    }
    this.bikes.forEach((B, k) => { B.team = tm[k]; B.hex = Rules.TEAMS[tm[k]].hex; });
  }
  humansLeft() { return this.bikes.filter((B) => !B.isBot && !B.p.left).length; }
  startRound() {
    this.i++;
    // les réglages de cette manche, avec les tirages au sort
    const pl = Rules.plan(this.s, this.rng); this.pl = pl; this.arena = Ar.forRound(this.pickArena(pl.style), pl.size, pl.vm);
    this.life = pl.life; this.trails = new S.Trails(this.life); this.trails.team = this.nt ? this.bikes.map((B) => B.team) : null; this.pending = []; this.ev = []; this.pk = []; this.pkId = 0; this.hist = [];
    this.opt = { jumps: pl.jumps, shrink: true, go: 0, zs: pl.zs, zd: pl.zd, zm: Rules.zoneMin(this.arena), pk: this.pk };
    const sp = Ar.spawns(this.arena, this.bikes.length);
    const order = this.bikes.map((_, k) => k); for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(this.rng() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
    this.bikes.forEach((B, k) => {
      const s = sp[order[k]]; B.bike = S.newBike(s.x, s.z, s.h, S.P.V0 * pl.vm); B.alive = true; B.place = 0; B.pts = []; B.ring.fill(null); B.lastCode = 1; B.late = 0; B.lateSent = 0; B.deathTick = 0;
      if (B.bot) Bot.reset(B.bot, this.T + INTRO + COUNT, B.idx % 6);
      if (B.p && !B.isBot && !B.p.connected) B.auto = true;
    });
    this.go = this.T + INTRO + COUNT; this.opt.go = this.go; this.phase = "intro"; this.res = null;
    const cfg = Rules.BONUS[pl.bonus]; this.pkNext = cfg ? this.go + Math.round(60 * (9 + this.rng() * cfg.every * 0.4)) : 1e12;
    this.bikes.forEach((B) => { if (!B.bot && B.auto) { B.bot = Bot.make("moyen", this.rng, B.idx); Bot.reset(B.bot, this.go, 0); } });
    if (this.nt) this.bikes.forEach((B) => { if (B.bot) B.bot.team = B.team; });
    toAll(this.room, "dl:round", this.roundMsg());
  }
  pickArena(style) {
    const pool = Rules.pool(this.s, style);
    let id = pool[Math.floor(this.rng() * pool.length)]; if (pool.length > 1 && id === this.lastArena) id = pool[(pool.indexOf(id) + 1) % pool.length]; this.lastArena = id; return id;
  }
  roundMsg() {
    const pl = this.pl, o = this.opt;
    return { i: this.i, total: this.total, arena: this.arena.id, go: this.go, T: this.T, ms: Date.now(), life: this.life, jumps: o.jumps, sh: 1, double: !!(this.s.finalDouble && this.i === this.total - 1 && this.total > 1),
      teams: this.nt, sz: pl.size, vm: pl.vm, zs: o.zs, zd: o.zd, zm: o.zm, bn: pl.bonus, rnd: pl.rnd, rd: { speed: pl.speed, size: pl.size, shrink: pl.shrink, life: pl.lifeId, jumps: pl.jumpsId, bonus: pl.bonus, style: pl.style }, pk: this.pkList(),
      players: this.bikes.map((B) => ({ id: B.id, idx: B.idx, name: B.name, color: B.color, isBot: B.isBot, team: this.nt ? B.team : undefined, hex: this.nt ? B.hex : undefined, st: S.packBike(B.bike) })), scores: this.bikes.map((B) => B.total) };
  }
  pkList() { return this.pk.map((p) => [p.id, p.k, p.x, p.z, p.y]); }
  getCode(B) {
    const e = B.ring[this.T & 255];
    if (e && e.t === this.T) { B.lastCode = e.c & 19; return e.c; }
    return B.lastCode & 19; // sans nouvelle entrée, la direction et l'accélération tenues continuent, jamais de saut ni de boost fantôme
  }
  // une entrée reçue d'un joueur, pour les pas t0, t0+1, ...
  input(B, t0, codes) {
    if (!Array.isArray(codes) || codes.length < 1 || codes.length > 40) return;
    const before = B.lastTick; let wasLate = false;
    for (let k = 0; k < codes.length; k++) {
      const t = t0 + k, c = codes[k] | 0; if (c < 0 || c > 31) continue;
      if (t < this.T) { wasLate = true; continue; }
      if (t > this.T + 120) continue;
      B.ring[t & 255] = { t, c };
    }
    if (wasLate) B.late++;
    const last = t0 + codes.length - 1; if (last > B.lastTick) B.lastTick = last;
    // si tout est arrivé en retard, la direction la plus récente reste en vigueur
    if (last < this.T && last > before) B.lastCode = codes[codes.length - 1] & 19;
  }
  // la suite de la traînée d'un joueur, déjà décidée par les touches qu'il a envoyées en avance. Sur son écran sa moto est jouée en avance de ce nombre de pas, la traînée visible est donc plus longue que celle que le serveur connaît.
  buildGhost(B) {
    if (B.isBot || B.auto || !B.alive) return null;
    const n = Math.min(40, B.lastTick - this.T); const last = this.trails.last[B.idx]; if (n <= 0 || !last) return null;
    const c = S.cloneBike(B.bike); let code = B.lastCode & 19; const pts = [{ x: last.x, z: last.z, y: last.y }];
    for (let t = this.T + 1; t <= this.T + n; t++) {
      const e = B.ring[t & 255]; if (e && e.t === t) code = e.c; else code &= 19;
      const pt = S.stepBike(c, S.decode(code), this.arena, t, this.opt); if (pt) pts.push({ x: pt.x, z: pt.z, y: pt.y });
    }
    pts.push({ x: c.x, z: c.z, y: c.y }); return pts;
  }
  tick() {
    this.T++;
    if (this.phase === "idle") return;
    if (this.phase === "intro" && this.T >= this.go - COUNT) this.phase = "count";
    if (this.phase === "count" && this.T >= this.go) { this.phase = "play"; }
    if (this.phase === "play") this.simulate();
    else if (this.phase === "end" && this.T >= this.endAt) { if (this.i + 1 >= this.total || !humansAlive(this)) this.finish(); else this.startRound(); }
    if (this.T % SNAP === 0) this.sendSnaps();
  }
  // ---------- les bonus à ramasser ----------
  // Le serveur seul décide où et quand un bonus apparaît et qui le ramasse. Les navigateurs reçoivent la liste à chaque état.
  // Trois sortes, 0 le turbo, 1 le fantôme, 2 le bouclier. Le bonus reste en réserve dans l'état de la moto (it) jusqu'à la touche E, puis son effet passe par bst, gh ou sh, que le navigateur rejoue comme le serveur.
  pickups(dying) {
    const cfg = Rules.BONUS[this.pl.bonus]; if (!cfg) return;
    const T = this.T, A = this.arena, o = this.opt; const zf = S.zoneAt(o, T);
    // disparition, hors de la zone ou trop ancien
    const n0 = this.pk.length; this.pk = this.pk.filter((p) => T - p.t0 < 60 * 28 && Math.abs(p.x) < A.hx * zf - 4 && Math.abs(p.z) < A.hz * zf - 4); if (this.pk.length !== n0) o.pk = this.pk;
    // ramassage par les motos qui survivent à ce pas
    if (this.pk.length) {
      const out = new Set(dying.map((d) => d.B.idx));
      this.bikes.forEach((B) => {
        if (!B.alive || out.has(B.idx)) return; const b = B.bike;
        for (let k = this.pk.length - 1; k >= 0; k--) {
          const p = this.pk[k]; const dx = b.x - p.x, dz = b.z - p.z; if (dx * dx + dz * dz > 2.9 * 2.9 || Math.abs(b.y - p.y) > 2.4) continue;
          b.it = p.k + 1; // un seul bonus en réserve, le nouveau remplace l'ancien
          this.ev.push({ e: "pick", i: B.idx, k: p.k, id: p.id, x: round3(p.x), y: round3(p.y), z: round3(p.z), tk: T });
          this.pk.splice(k, 1); o.pk = this.pk;
        }
      });
    }
    // apparition
    if (T >= this.pkNext && this.pk.length < cfg.max) {
      const p = this.placePickup(zf); if (p) { this.pk.push(p); o.pk = this.pk; }
      this.pkNext = T + Math.round(60 * cfg.every * (0.6 + 0.8 * this.rng()));
    } else if (T >= this.pkNext) this.pkNext = T + 60 * 4;
  }
  placePickup(zf) {
    const A = this.arena, rng = this.rng; const live = this.bikes.filter((B) => B.alive);
    const free = (x, z) => this.pk.every((q) => Math.hypot(q.x - x, q.z - z) > 26) && live.every((B) => Math.hypot(B.bike.x - x, B.bike.z - z) > 16);
    const inZone = (x, z) => Math.abs(x) < A.hx * zf - 10 && Math.abs(z) < A.hz * zf - 10;
    const kind = () => { const r = rng(); return r < 0.35 ? 0 : r < 0.65 ? 1 : 2; };
    let pos = null;
    if (A.spots.length && rng() < (A.style === "arcade" ? 0.65 : 0.3)) {
      const ok = A.spots.filter((q) => inZone(q.x, q.z) && free(q.x, q.z)); if (ok.length) pos = ok[Math.floor(rng() * ok.length)];
    }
    for (let tries = 0; !pos && tries < 40; tries++) {
      const x = (rng() * 2 - 1) * (A.hx * zf - 12), z = (rng() * 2 - 1) * (A.hz * zf - 12);
      if (!free(x, z)) continue;
      if (A.surfaces.some((s) => Math.abs(x - s.x) < s.w / 2 + 3.5 && Math.abs(z - s.z) < s.d / 2 + 3.5)) continue;
      pos = { x, z, y: 0 };
    }
    if (!pos) return null;
    return { id: ++this.pkId, k: kind(), x: round3(pos.x), z: round3(pos.z), y: pos.y, t0: this.T };
  }
  simulate() {
    const T = this.T, A = this.arena; const live = this.bikes.filter((B) => B.alive);
    const view = this.bikes.map((B) => { const v = S.cloneBike(B.bike); v.idx = B.idx; v.alive = B.alive; if (this.nt) v.team = B.team; return v; });
    // les pilotes automatiques voient les autres motos avec un temps de retard, comme un humain, on garde donc une seconde d'histoire
    this.hist.push({ T, v: view }); if (this.hist.length > 66) this.hist.shift();
    let botNs = 0; const budget = { n: 0, max: 3, ms: 0, lim: 4 };
    const prev = {};
    live.forEach((B) => {
      let c;
      if (B.bot && (B.isBot || B.auto)) { const tb = process.hrtime.bigint(); c = Bot.decide(B.bot, B.bike, A, this.trails, T, view, this.opt, budget, this.hist); const dn = Number(process.hrtime.bigint() - tb); botNs += dn; budget.ms += dn / 1e6; }
      else c = this.getCode(B);
      if ((c & 8) && B.bike.it > 0) this.ev.push({ e: "use", i: B.idx, k: B.bike.it - 1, x: round3(B.bike.x), y: round3(B.bike.y), z: round3(B.bike.z), tk: T });
      prev[B.idx] = [B.bike.x, B.bike.z];
      const pt = S.stepBike(B.bike, S.decode(c), A, T, this.opt);
      if (pt) { this.trails.add(B.idx, pt); B.pts.push(pt); this.pending.push([B.idx, round3(pt.x), round3(pt.z), round3(pt.y), pt.tk]); }
    });
    // régulateur, si les pilotes automatiques prennent trop de temps sur un serveur lent, ils réfléchissent moins souvent
    if (botNs > 0 || this.botEma > 0.05) {
      this.botEma = (this.botEma || 0) * 0.97 + (botNs / 1e6) * 0.03; this.botMax = Math.max(this.botMax || 0, botNs / 1e6);
      const gov = this.botEma > 6 ? 3 : this.botEma > 3.5 ? 2 : this.botEma > 2 ? 1.5 : 1;
      this.bikes.forEach((B) => { if (B.bot) B.bot.gov = gov; });
    }
    // la tête de chaque traînée est mortelle en continu, et pour les pilotes automatiques la suite connue des traînées humaines l'est aussi
    live.forEach((B) => { this.trails.setHead(B.idx, B.bike); });
    live.forEach((B) => { this.trails.setGhost(B.idx, this.buildGhost(B)); });
    const dying = [];
    live.forEach((B) => {
      const s = this.trails.hit(B.idx, prev[B.idx][0], prev[B.idx][1], B.bike, T, !(B.isBot || B.auto));
      // un bouclier absorbe une traînée, puis un court moment de fantôme laisse la moto sortir du mur de lumière
      if (s && B.bike.sh > 0) { B.bike.sh = 0; B.bike.gh = 1; this.ev.push({ e: "shield", i: B.idx, x: round3(B.bike.x), y: round3(B.bike.y), z: round3(B.bike.z), tk: T }); }
      else if (s) dying.push({ B, why: "trail", by: s.o });
      else if (B.bike.stuck >= S.P.STUCK) dying.push({ B, why: "stuck", by: -1 });
    });
    this.pickups(dying);
    if (dying.length) {
      const aliveBefore = live.length; const place = Math.max(1, aliveBefore - dying.length + 1);
      dying.forEach((d) => {
        const B = d.B; B.alive = false; B.bike.alive = false; B.place = place; B.deathTick = T; this.trails.cut(B.idx);
        this.ev.push({ e: "die", i: B.idx, x: round3(B.bike.x), z: round3(B.bike.z), y: round3(B.bike.y), why: d.why, by: d.by, tk: T });
        if (d.by >= 0 && d.by !== B.idx && this.bikes[d.by] && !(this.nt && this.bikes[d.by].team === B.team)) this.bikes[d.by].kills++;
      });
    }
    const left = this.bikes.filter((B) => B.alive);
    // en équipe, la manche s'arrête quand il ne reste des motos que d'une seule équipe
    const over = this.nt ? new Set(left.map((B) => B.team)).size <= 1 : left.length <= 1;
    if (over && (dying.length)) this.endRound(left);
    else if (T - this.go > MAXROUND) this.endRound(left, true);
  }
  // fin de manche en équipe. L'équipe encore en vie gagne, les autres sont classées par l'instant où leur dernier pilote est tombé.
  endRoundTeams(left, timeout) {
    const dbl = this.s.finalDouble && this.i === this.total - 1 && this.total > 1 ? 2 : 1;
    const cnt = new Array(this.nt).fill(0); left.forEach((B) => { cnt[B.team]++; });
    const val = cnt.map((c, t) => (c > 0 ? 1e9 + c : Math.max(...this.bikes.filter((B) => B.team === t).map((B) => B.deathTick))));
    const place = val.map((v) => 1 + val.filter((w) => w > v).length); const ties = place.filter((p) => p === 1).length;
    const win = ties > 1 ? -1 : place.indexOf(1); const tp = place.map((p, t) => Rules.teamPoints(p, ties, cnt[t], this.nt) * dbl);
    const res = this.bikes.map((B) => {
      const pts = tp[B.team]; B.total += pts; if (win === B.team) B.wins++;
      return { id: B.id, idx: B.idx, name: B.name, team: B.team, place: place[B.team], pts, total: B.total, kills: B.kills, alive: B.alive };
    }).sort((a, b) => a.place - b.place || a.team - b.team || a.idx - b.idx);
    this.res = { res, standings: this.standings(), teams: this.teamStandings(), win, left: cnt, i: this.i, total: this.total, double: dbl === 2, timeout: !!timeout, nt: this.nt };
    this.history.push({ i: this.i, arena: this.arena.id, win, res: res.map((r) => ({ id: r.id, place: r.place, pts: r.pts })) });
    this.phase = "end"; this.endAt = this.T + ENDWAIT;
    this.sendSnaps(true);
    toAll(this.room, "dl:end", this.res);
  }
  teamStandings() {
    const arr = Rules.TEAMS.slice(0, this.nt).map((x) => x.id).map((t) => { const m = this.bikes.filter((B) => B.team === t); return { team: t, name: Rules.TEAMS[t].name, short: Rules.TEAMS[t].short, pts: m[0].total, wins: m[0].wins, kills: m.reduce((a, B) => a + B.kills, 0), members: m.map((B) => ({ id: B.id, idx: B.idx, name: B.name })) }; });
    arr.sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.team - b.team);
    let pl = 0; arr.forEach((r, k) => { if (k === 0 || r.pts !== arr[k - 1].pts || r.wins !== arr[k - 1].wins) pl = k + 1; r.place = pl; });
    return arr;
  }
  endRound(left, timeout) {
    if (this.nt) return this.endRoundTeams(left, timeout);
    const n = this.bikes.length; const dbl = this.s.finalDouble && this.i === this.total - 1 && this.total > 1 ? 2 : 1;
    left.forEach((B) => { B.place = 1; });
    const res = this.bikes.map((B) => {
      const pts = Rules.placePoints(n, B.place) * dbl; B.total += pts; if (B.place === 1) B.wins++;
      return { id: B.id, idx: B.idx, name: B.name, place: B.place, pts, total: B.total, kills: B.kills };
    }).sort((a, b) => a.place - b.place || a.idx - b.idx);
    this.res = { res, standings: this.standings(), i: this.i, total: this.total, double: dbl === 2, timeout: !!timeout };
    this.history.push({ i: this.i, arena: this.arena.id, res: res.map((r) => ({ id: r.id, place: r.place, pts: r.pts })) });
    this.phase = "end"; this.endAt = this.T + ENDWAIT;
    this.sendSnaps(true);
    toAll(this.room, "dl:end", this.res);
  }
  standings() {
    const arr = this.bikes.map((B) => ({ id: B.id, idx: B.idx, name: B.name, color: B.color, team: this.nt ? B.team : undefined, hex: this.nt ? B.hex : undefined, pts: B.total, wins: B.wins, kills: B.kills }));
    arr.sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.idx - b.idx);
    let pl = 0; arr.forEach((r, k) => { if (k === 0 || r.pts !== arr[k - 1].pts || r.wins !== arr[k - 1].wins) pl = k + 1; r.place = pl; });
    return arr;
  }
  finish() { this.over = true; this.phase = "over"; toAll(this.room, "dl:over", { standings: this.standings(), history: this.history, teams: this.nt ? this.teamStandings() : undefined, nt: this.nt }); }
  snapFor(B) {
    const bikes = this.bikes.map((x) => S.packBike(x.bike));
    const o = { T: this.T, ms: Date.now(), b: bikes, tp: this.pending, ev: this.ev, ph: this.phase, pk: this.pkList() };
    if (B) { o.ack = B.lastTick; o.late = B.late; }
    return o;
  }
  sendSnaps(force) {
    const base = this.snapFor(null);
    this.bikes.forEach((B) => {
      if (B.isBot || !B.p.socketId || B.p.left) return;
      const o = Object.assign({}, base, { ack: B.lastTick, late: B.late });
      this.room.g.api.io.to(B.p.socketId).emit("dl:snap", o);
    });
    this.pending = []; this.ev = [];
  }
  trailsMsg() { return { pts: this.bikes.map((B) => B.pts.filter((p) => this.T - p.tk <= this.trails.life + 6).map((p) => [round3(p.x), round3(p.z), round3(p.y), p.tk])) }; }
}
const round3 = (v) => Math.round(v * 1000) / 1000;
function humansAlive() { return true; }

// ---------- lien avec les salons ----------
function start(room, api) {
  const m = new Match(room, {});
  room.g = { api, m, last: Date.now(), acc: 0, timer: null };
  room.g.timer = setInterval(() => { try { loop(room); } catch (e) { console.error("deadlight loop", e); } }, 8);
  if (room.g.timer.unref) room.g.timer.unref();
  m.T = 0; setTimeout(() => { if (room.g && room.g.m === m) m.startRound(); }, 400);
}
function onDestroy(room) { if (room.g && room.g.timer) { clearInterval(room.g.timer); room.g.timer = null; } }
function loop(room) {
  const g = room.g; if (!g || !g.timer) return;
  const now = Date.now(); g.acc += Math.min(400, now - g.last); g.last = now;
  let n = 0; while (g.acc >= TICK_MS && n < 12) { g.acc -= TICK_MS; n++; g.m.tick(); }
}
function bike(room, p) { return room.g && room.g.m.bikes.find((B) => B.id === p.id); }
function bind(socket, h, api) {
  const { ctx, me, safe } = h;
  const inGame = () => ctx.room && ctx.room.g && ctx.room.status === "game";
  let nIn = 0, tIn = 0;
  socket.on("dl:in", safe((d) => {
    if (!inGame() || !d) return; const now = Date.now(); if (now - tIn > 1000) { tIn = now; nIn = 0; } if (++nIn > 80) return;
    const p = me(); if (!p) return; const B = bike(ctx.room, p); if (!B) return;
    ctx.room.g.m.input(B, d.t | 0, d.c);
    if (B.auto) { B.auto = false; B.bot = null; }
  }));
  socket.on("dl:ping", safe((d) => { const g = ctx.room && ctx.room.g; if (!g) return; socket.emit("dl:pong", { c: d && d.c, T: g.m.T, ms: Date.now() }); }));
  socket.on("dl:hello", safe(() => { const p = me(); if (ctx.room && ctx.room.g && p) syncTo(ctx.room, p); }));
}
function syncTo(room, p) {
  const m = room.g.m; if (m.i < 0) return;
  sendTo(room, p, "dl:round", m.roundMsg());
  sendTo(room, p, "dl:trails", m.trailsMsg());
  if (m.res) sendTo(room, p, "dl:end", m.res);
  if (m.over) sendTo(room, p, "dl:over", { standings: m.standings(), history: m.history, teams: m.nt ? m.teamStandings() : undefined, nt: m.nt });
}
function onReconnect(room, p) { const g = room.g; if (!g) return; const B = bike(room, p); if (B) { B.auto = false; B.bot = null; } syncTo(room, p); }
function onDisconnect(room, p) { const g = room.g; if (!g) return; const B = bike(room, p); if (B && !B.isBot) { B.auto = true; B.bot = Bot.make("moyen", g.m.rng, B.idx); Bot.reset(B.bot, g.m.go, 0); if (g.m.nt) B.bot.team = B.team; } }
function onLeave(room, p) { const g = room.g; if (!g) return; onDisconnect(room, p); if (!room.players.some((x) => !x.isBot && !x.left)) onDestroy(room); }
module.exports = { start, bind, onDestroy, onReconnect, onDisconnect, onLeave, canReturn: (room) => !!(room.g && room.g.m.over), Match };
