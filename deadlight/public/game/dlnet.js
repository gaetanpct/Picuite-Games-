// ============================================================
// DEADLIGHT — Réseau côté joueur. Même code dans le navigateur et dans les tests.
// Il fait trois choses.
//  1. Il cale son horloge sur celle du serveur (ping, pong) pour savoir quel pas de simulation le serveur joue maintenant.
//  2. Il joue sa propre moto en avance, avec exactement la même physique que le serveur, et envoie ses entrées
//     étiquetées par numéro de pas. Le serveur les applique au bon pas. Si le serveur répond autre chose, il rejoue.
//  3. Il reconstruit les autres motos à partir des états reçus, en lissant entre deux messages.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./dlsim.js"), require("./dlarenas.js"));
  else root.DLNet = factory(root.DLSim, root.DLArenas);
})(typeof window !== "undefined" ? window : globalThis, function (S, Ar) {
  const TMS = 1000 / 60;
  const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

  function Client(env) {
    this.env = env; this.samples = []; this.off = null; this.owd = 40; this.extra = 0; this.lateSeen = 0; this.lastLate = 0; this.lead = 6;
    this.round = null; this.stats = { reconciles: 0, maxErr: 0, sumErr: 0, nErr: 0, late: 0, resync: 0 };
    this.events = [];
  }
  // ---------- horloge ----------
  Client.prototype.ping = function () { this.env.emit("dl:ping", { c: this.env.now() }); };
  Client.prototype.onPong = function (d) {
    const now = this.env.now(); const rtt = now - d.c; if (!(rtt >= 0) || rtt > 4000) return;
    const off = d.T + (rtt / 2) / TMS - now / TMS;
    this.samples.push({ rtt, off, at: now }); if (this.samples.length > 14) this.samples.shift();
    const best = this.samples.slice().sort((a, b) => a.rtt - b.rtt).slice(0, 4);
    const tgt = best.reduce((a, s) => a + s.off, 0) / best.length;
    if (this.off === null || Math.abs(tgt - this.off) > 3) this.off = tgt; else this.off += (tgt - this.off) * 0.25;
    this.owd = best.reduce((a, s) => a + s.rtt, 0) / best.length / 2;
    this.rtt = best[0].rtt;
    this.setLead();
  };
  Client.prototype.setLead = function () {
    const r = this.samples.map((x) => x.rtt).sort((a, b) => a - b); const jitter = r.length ? (r[Math.floor(r.length * 0.7)] - r[0]) / 2 : 0;
    this.lead = Math.max(3, Math.min(24, Math.ceil((this.owd + jitter) / TMS) + 4 + Math.round(this.extra)));
  };
  Client.prototype.srvTick = function (now) { return (this.off === null ? 0 : this.off) + (now === undefined ? this.env.now() : now) / TMS; };
  // l'heure locale à laquelle le pas t doit être décidé, avec l'avance prise sur le serveur
  Client.prototype.tickTime = function (t) { return (t - (this.off === null ? 0 : this.off) - this.lead) * TMS; };
  Client.prototype.ready = function () { return this.off !== null; };

  // ---------- manche ----------
  Client.prototype.reset = function (r, mineId) {
    const me = r.players.find((p) => p.id === mineId); this.round = r; this.mine = me ? me.idx : -1; this.ar = Ar.forRound(r.arena, r.sz, r.vm); this.go = r.go; this.life = Math.round(r.life * 60);
    this.opt = { jumps: typeof r.jumps === "number" ? r.jumps : -1, shrink: !!r.sh, go: r.go, zs: r.zs, zd: r.zd, zm: r.zm }; this.pk = r.pk || []; this.n = r.players.length;
    this.snaps = []; this.srvPts = r.players.map(() => []); this.predPts = []; this.hist = new Array(256).fill(null); this.ring = new Array(256).fill(null);
    this.L = { tick: -1, bike: me ? S.unpackBike(me.st) : null }; this.sent = -1; this.lastSnapT = -1; this.visOff = { x: 0, z: 0, y: 0, h: 0 };
    this.lateSeen = 0; this.extra = Math.max(0, this.extra - 1); this.first = r.players.map((p) => S.unpackBike(p.st));
    this.events = []; this.ended = false; this.pdie = null; this.nopred = false; this.team = r.teams ? r.players.map((p) => p.team) : null; this.ctr = new S.Trails(r.life); this.ctr.team = this.team;
  };
  Client.prototype.setTrails = function (msg) {
    if (!this.round) return; this.srvPts = this.round.players.map((_, i) => (msg.pts[i] || []).map((p) => ({ x: p[0], z: p[1], y: p[2], tk: p[3] })));
    this.ctr = new S.Trails(this.round.life); this.ctr.team = this.team; this.srvPts.forEach((arr, i) => arr.forEach((p) => this.ctr.add(i, p)));
  };
  // ---------- ma moto, jouée en avance ----------
  Client.prototype.advance = function (getCode) {
    if (!this.round || !this.ready() || !this.L.bike) return 0;
    const now = this.env.now(); const exact = this.srvTick(now) + this.lead; const target = Math.floor(exact); const L = this.L; this.frac = exact - target;
    if (L.tick < 0 || target - L.tick > 120) { if (L.tick >= 0) this.stats.resync++; L.tick = target - 1; }
    let n = 0;
    while (L.tick < target && n < 30) {
      const t = ++L.tick; const c = getCode(t); this.ring[t & 255] = { t, c };
      if (t >= this.go && L.bike.alive && !this.ended) { const px = L.bike.x, pz = L.bike.z; const pt = S.stepBike(L.bike, S.decode(c), this.ar, t, this.opt); if (pt) this.predPts.push(pt); this.chk(px, pz, t); }
      this.hist[t & 255] = { t, st: S.cloneBike(L.bike) }; n++;
    }
    this.flush();
    return n;
  };
  // Détection anticipée d'une collision avec une traînée déjà connue, uniquement pour l'affichage de l'explosion.
  // Le serveur reste le seul juge, s'il ne confirme pas, l'explosion annoncée est annulée.
  Client.prototype.chk = function (px, pz, t) {
    if (this.pdie || this.nopred || this.mine < 0 || !this.ctr) return; const b = this.L.bike;
    if (b.sh > 0) return; // un bouclier absorbe la traînée, le serveur dira ce qu'il en est
    const s = this.ctr.hit(this.mine, px, pz, b, t);
    if (s) this.pdie = { t, x: b.x, y: b.y, z: b.z, why: "trail", by: s.o };
    else if (b.stuck >= S.P.STUCK) this.pdie = { t, x: b.x, y: b.y, z: b.z, why: "stuck", by: -1 };
  };
  Client.prototype.flush = function (force) {
    const L = this.L; if (L.tick < 0) return; if (this.sent < 0) this.sent = L.tick - 1;
    if (!force && L.tick - this.sent < 2) return;
    let from = this.sent + 1; if (L.tick - from > 39) from = L.tick - 39;
    const codes = []; for (let t = from; t <= L.tick; t++) { const e = this.ring[t & 255]; codes.push(e && e.t === t ? e.c : 1); }
    this.env.emit("dl:in", { t: from, c: codes }); this.sent = L.tick;
  };
  Client.prototype.onSnap = function (sn) {
    if (!this.round) return; const now = this.env.now();
    sn.arr = now; this.ended = sn.ph === "end" || sn.ph === "over"; this.snaps.push(sn); if (this.snaps.length > 12) this.snaps.shift();
    for (let k = 0; k < sn.tp.length; k++) { const p = sn.tp[k]; if (this.srvPts[p[0]]) { const pt = { x: p[1], z: p[2], y: p[3], tk: p[4] }; this.srvPts[p[0]].push(pt); if (this.ctr) this.ctr.add(p[0], pt); } }
    for (let k = 0; k < sn.ev.length; k++) { this.events.push(sn.ev[k]); if (sn.ev[k].e === "die" && this.ctr) this.ctr.cut(sn.ev[k].i); }
    // retard des entrées, on prend plus de marge
    if (sn.late > this.lateSeen) { this.extra = Math.min(5, this.extra + Math.min(2, (sn.late - this.lateSeen) * 0.7)); this.lateSeen = sn.late; this.stats.late = sn.late; this.setLead(); this.lastLate = now; }
    else if (this.extra > 0 && now - this.lastLate > 5000) { this.extra = Math.max(0, this.extra - 1); this.lastLate = now; this.setLead(); }
    this.lastSnapT = sn.T; if (sn.pk) this.pk = sn.pk;
    if (this.mine < 0) return;
    const s = S.unpackBike(sn.b[this.mine]); const T = sn.T; const L = this.L; const e = this.hist[T & 255];
    if (this.pdie && s.alive && T > this.pdie.t + 15) { this.pdie = null; this.nopred = true; }
    this.predPts = this.predPts.filter((p) => p.tk > T);
    if (!s.alive) { if (L.bike.alive) { S.copyBike(s, L.bike); } return; }
    if (e && e.t === T) {
      const b = e.st; const err = Math.hypot(b.x - s.x, b.z - s.z) + Math.abs(b.y - s.y) * 0.5 + Math.abs(wrap(b.h - s.h)) * 3;
      this.stats.sumErr += err; this.stats.nErr++; if (err > this.stats.maxErr) this.stats.maxErr = err;
      if (err > 0.02 || Math.abs(b.sp - s.sp) > 0.2 || b.air !== s.air || Math.abs(b.w - s.w) > 0.03 || Math.abs(b.bst - s.bst) > 0.05 || Math.abs(b.gh - s.gh) > 0.05 || Math.abs(b.sh - s.sh) > 0.05 || b.it !== s.it) this.reconcile(s, T);
    } else if (L.tick < T) { S.copyBike(s, L.bike); L.tick = T; }
  };
  Client.prototype.reconcile = function (s, T) {
    const L = this.L; const bx = L.bike.x, bz = L.bike.z, by = L.bike.y, bh = L.bike.h; this.stats.reconciles++;
    S.copyBike(s, L.bike); this.predPts = [];
    for (let t = T + 1; t <= L.tick; t++) {
      const e = this.ring[t & 255]; const c = e && e.t === t ? e.c : 1;
      if (t >= this.go && L.bike.alive && !this.ended) { const px = L.bike.x, pz = L.bike.z; const pt = S.stepBike(L.bike, S.decode(c), this.ar, t, this.opt); if (pt) this.predPts.push(pt); this.chk(px, pz, t); }
      this.hist[t & 255] = { t, st: S.cloneBike(L.bike) };
    }
    const dx = bx - L.bike.x, dz = bz - L.bike.z, dy = by - L.bike.y, dh = wrap(bh - L.bike.h);
    if (Math.hypot(dx, dz) < 4 && Math.abs(dh) < 0.8) { this.visOff.x += dx; this.visOff.z += dz; this.visOff.y += dy; this.visOff.h += dh; } else this.visOff = { x: 0, z: 0, y: 0, h: 0 };
  };
  // ---------- les autres motos ----------
  Client.prototype.remote = function (idx, delay) {
    const sn = this.snaps; if (!sn.length) return this.first[idx] ? S.cloneBike(this.first[idx]) : null;
    const rt = this.srvTick() - (delay === undefined ? 1 : delay);
    const last = sn[sn.length - 1];
    if (rt >= last.T) {
      const b = S.unpackBike(last.b[idx]); if (!b.alive) return b;
      const steps = Math.min(14, Math.round(rt - last.T)); const vm = this.ar.vm || 1; const wm = S.P.W0 * Math.sqrt(vm);
      for (let k = 1; k <= steps; k++) { const s = b.w > wm * 0.25 ? 1 : b.w < -wm * 0.25 ? -1 : 0; S.stepBike(b, { s, j: false, b: false, a: b.sp > S.P.V0 * vm + 1 }, this.ar, last.T + k, this.opt); }
      return b;
    }
    let a = sn[0], c = sn[0];
    for (let i = sn.length - 1; i >= 0; i--) { if (sn[i].T <= rt) { a = sn[i]; c = sn[Math.min(sn.length - 1, i + 1)]; break; } }
    const A = S.unpackBike(a.b[idx]); if (a === c) return A; const B = S.unpackBike(c.b[idx]); if (!A.alive || !B.alive) return A.alive ? A : B;
    const k = Math.max(0, Math.min(1, (rt - a.T) / (c.T - a.T)));
    const o = S.cloneBike(A); ["x", "z", "y", "vy", "sp", "w"].forEach((f) => { o[f] = A[f] + (B[f] - A[f]) * k; }); o.h = A.h + wrap(B.h - A.h) * k; o.air = k < 0.5 ? A.air : B.air; o.bst = k < 0.5 ? A.bst : B.bst; o.alive = true; return o;
  };
  // points de traînée à dessiner pour une moto
  Client.prototype.trail = function (idx) {
    const base = this.srvPts[idx] || [];
    if (idx !== this.mine) return base;
    return base.concat(this.predPts.filter((p) => p.tk > (base.length ? base[base.length - 1].tk : -1)));
  };
  Client.prototype.cleanup = function (now) {
    const lim = now - this.life - 20; this.srvPts.forEach((a, i) => { let k = 0; while (k < a.length && a[k].tk < lim) k++; if (k > 0) a.splice(0, k); });
  };
  return { Client, TMS };
});
