// Parties de cartes jouées pour de vrai (blackjack avec mise)
(function () {
  const RD = (window.RD = window.RD || {});
  const h = RD.h;
  const emit = (ev, d) => RD.emit(ev, d);
  const RNAME = { 11: "V", 12: "D", 13: "R", 14: "A" };

  function card(c, onClick, selected) {
    if (!c) return h("div.pcard.back", h("span.s", "✦"));
    const red = c.s === "♥" || c.s === "♦";
    return h("div.pcard" + (red ? ".red" : "") + (selected ? ".sel" : "") + (onClick ? ".click" : ""), onClick ? { on: { click: onClick }, role: "button", "aria-label": c.n } : null,
      h("span.r", RNAME[c.r] || String(c.r)), h("span.s", c.s));
  }
  const send = (m, action, arg) => { RD.play && RD.play("good"); emit("game:mini", { id: m.id, action, arg }); };
  const stakeText = (m) => (m.amount ? "Mise de " + RD.money(m.amount) + " chacun" : "Partie pour l'honneur");

  function blackjack(m) {
    const done = m.state === "done";
    const th = m.theirs, me = m.mine;
    const state = done ? null : me.stood ? "Tu as fini ta main. " + (th.stood ? "" : th.name + " réfléchit encore.") : th.stood ? th.name + " a fini sa main." : th.name + " réfléchit aussi.";
    return h("div.minibox",
      h("div.mini-side", h("div.mini-name", th.name), h("div.cards", th.cards.map((c) => card(c))),
        done ? h("div.mini-total" + (th.bust ? ".bad" : ""), th.bust ? "Trop de points (" + th.total + ")" : "Total " + th.total) : h("div.muted.small", th.cards.length + " cartes, une seule est visible")),
      h("div.mini-side.me", h("div.mini-name", "Toi"), h("div.cards", me.cards.map((c) => card(c))),
        h("div.mini-total" + (me.bust ? ".bad" : me.natural ? ".good" : ""), me.bust ? "Trop de points (" + me.total + ")" : me.natural ? "Blackjack ! 21 en deux cartes" : "Total " + me.total)),
      !done && m.canAct ? h("div.row", { style: { justifyContent: "center", marginTop: "10px" } },
        h("button.btn.good", { on: { click: () => send(m, "hit") } }, "Tirer une carte"),
        h("button.btn", { on: { click: () => send(m, "stand") } }, "Rester à " + me.total)) : null,
      state ? h("p.muted", { style: { textAlign: "center" } }, state) : null);
  }

  const PFC_IC = { pierre: "✊", feuille: "✋", ciseaux: "✌️" };
  const PFC_L = { pierre: "Pierre", feuille: "Feuille", ciseaux: "Ciseaux" };
  // jeux à tours simultanés, au meilleur des trois manches
  function sim(m) {
    const done = m.state === "done", S = m.sim, th = m.theirs;
    const show = (v) => (m.kind === "pfc" ? PFC_IC[v] + " " + PFC_L[v] : String(v));
    const rounds = S.rounds.map((r, i) => h("div.row", { style: { justifyContent: "center", gap: "12px" } },
      h("span.muted", "Manche " + (i + 1)), h("span", show(r.you)), h("span.muted", "contre"), h("span", show(r.them)),
      m.kind === "chiffre" ? h("span.muted", "cible " + r.target) : null,
      h("span.pill" + (r.res === "win" ? ".good" : r.res === "lose" ? ".bad" : ""), r.res === "win" ? "gagnée" : r.res === "lose" ? "perdue" : "égalité")));
    const buttons = !done && m.canAct ? (m.kind === "pfc"
      ? h("div.row", { style: { justifyContent: "center", marginTop: "12px" } }, ["pierre", "feuille", "ciseaux"].map((k) => h("button.btn.big", { on: { click: () => send(m, "play", k) } }, PFC_IC[k] + " " + PFC_L[k])))
      : h("div", { style: { textAlign: "center", marginTop: "12px" } }, h("p.muted.small", "Un chiffre cible est tiré entre 1 et 9. Le plus proche gagne la manche."),
          h("div.row", { style: { justifyContent: "center" } }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => h("button.btn", { on: { click: () => send(m, "play", n) } }, String(n)))))) : null;
    const state = done ? null : S.picked ? "Choix fait. " + th.name + (S.theirPicked ? " a joué aussi." : " réfléchit encore.") : S.theirPicked ? th.name + " a déjà joué." : th.name + " réfléchit aussi.";
    return h("div.minibox",
      h("div", { style: { textAlign: "center", fontSize: "1.6rem", fontWeight: 800 } }, "Toi " + S.score.you + " · " + S.score.them + " " + th.name),
      h("p.muted.small", { style: { textAlign: "center" } }, "Première personne à deux manches gagnées"),
      h("div", { style: { display: "grid", gap: "6px", marginTop: "8px" } }, rounds), buttons,
      state ? h("p.muted", { style: { textAlign: "center" } }, state) : null);
  }

  // ---------- poker à deux ----------
  const STAGES = ["Avant les cartes communes", "Le flop", "Le turn", "La river"];
  const MV = { fold: "s'est couché", call: "a suivi", raise: "a relancé" };
  function poker(m) {
    const P = m.poker, done = m.state === "done", th = m.theirs;
    const board = [0, 1, 2, 3, 4].map((i) => (P.board[i] ? card(P.board[i]) : h("div.pcard.empty")));
    const hist = P.hist.map((x) => h("div.row", { style: { justifyContent: "center", gap: "10px" } }, h("span.muted", STAGES[x.stage]), h("span", "Toi, " + (x.you === "fold" ? "couché" : x.you === "raise" ? "relance" : "suit")), h("span.muted", "et"), h("span", th.name + ", " + (x.them === "fold" ? "couché(e)" : x.them === "raise" ? "relance" : "suit"))));
    const btn = (id, label, cls) => h("button.btn" + cls, { disabled: !m.canAct, on: { click: () => send(m, "play", id) } }, label);
    return h("div.minibox",
      h("div.mini-side", h("div.mini-name", th.name), h("div.cards", P.theirs.map((c) => card(c)))),
      h("div.mini-side", h("div.mini-name", "Les cartes communes · " + STAGES[done ? 3 : P.stage]), h("div.cards", board)),
      h("div.mini-side.me", h("div.mini-name", "Toi"), h("div.cards", P.mine.map((c) => card(c))), P.cat ? h("div.mini-total", "Tu as " + P.cat) : null),
      h("p", { style: { textAlign: "center", fontWeight: 700 } }, "Mise en jeu en ce moment " + RD.money(P.level) + " sur " + RD.money(P.cap) + " au maximum"),
      hist.length ? h("div", { style: { display: "grid", gap: "4px" } }, hist) : null,
      !done && m.canAct ? h("div.row", { style: { justifyContent: "center", marginTop: "10px" } }, btn("fold", "Se coucher", ".bad"), btn("call", "Suivre", ""), P.level < P.cap ? btn("raise", "Relancer de " + RD.money(P.unit), ".good") : null) : null,
      !done ? h("p.muted", { style: { textAlign: "center" } }, P.picked ? "Choix fait. " + th.name + (P.theirPicked ? " a choisi aussi." : " réfléchit encore.") : P.theirPicked ? th.name + " a déjà choisi." : "Les choix sont secrets et simultanés.") : null);
  }

  // ---------- dés du menteur ----------
  const DIE = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  function menteur(m) {
    const D = m.menteur, done = m.state === "done", th = m.theirs;
    const die = (v) => h("span.die" + (v ? "" : ".hid"), v ? DIE[v] : "?");
    const bidTxt = (b) => b.q + " dé" + (b.q > 1 ? "s" : "") + " de " + b.f + " (" + DIE[b.f] + ")";
    const valid = (q, f) => !D.bid || q > D.bid.q || (q === D.bid.q && f > D.bid.f);
    let q = Number(RD.ui.val("mt.q", 0)), f = Number(RD.ui.val("mt.f", 0));
    if (!(q >= 1)) q = D.bid ? D.bid.q : 1; if (!(f >= 1)) f = D.bid ? Math.min(6, D.bid.f + 1) : 1;
    if (!valid(q, f)) { if (D.bid && f <= D.bid.f) q = Math.max(q, D.bid.q + 1); }
    const set = (k, v) => { RD.ui.setVal(k, String(v)); RD.render(); };
    const hist = D.bids.map((b) => h("span.pill" + (b.you ? ".good" : ""), (b.you ? "Toi " : th.name + " ") + bidTxt(b)));
    return h("div.minibox",
      h("div.mini-side", h("div.mini-name", th.name), h("div.dice", D.theirs.map(die))),
      h("div.mini-side.me", h("div.mini-name", "Tes dés, cachés pour " + th.name), h("div.dice", D.mine.map(die))),
      hist.length ? h("div.row", { style: { justifyContent: "center", flexWrap: "wrap" } }, hist) : h("p.muted", { style: { textAlign: "center" } }, "Aucune annonce pour le moment."),
      !done && m.canAct ? h("div", { style: { textAlign: "center", marginTop: "10px" } },
        h("p.muted.small", "Annonce combien de dés d'une même face il y a au total, chez toi et chez " + th.name + ". Si tu penses que l'autre ment, crie « menteur »."),
        h("div.row", { style: { justifyContent: "center" } }, h("span", "Au moins"), h("select", { on: { change: (e) => set("mt.q", e.target.value) } }, Array.from({ length: D.max }, (_, i) => i + 1).map((n) => h("option", { value: n, selected: n === q }, String(n)))), h("span", "dé(s) de")),
        h("div.row", { style: { justifyContent: "center", marginTop: "6px" } }, [1, 2, 3, 4, 5, 6].map((n) => h("button.btn.small" + (f === n ? "" : ".light"), { type: "button", on: { click: () => set("mt.f", n) } }, DIE[n] + " " + n))),
        h("div.row", { style: { justifyContent: "center", marginTop: "10px" } },
          h("button.btn.good", { disabled: !valid(q, f), on: { click: () => { RD.ui.setVal("mt.q", ""); RD.ui.setVal("mt.f", ""); send(m, "bid", { q, f }); } } }, "Annoncer " + q + " de " + f),
          D.bid ? h("button.btn.bad", { on: { click: () => send(m, "liar") } }, "Menteur !") : null)) : null,
      !done && !m.canAct ? h("p.muted", { style: { textAlign: "center" } }, th.name + " réfléchit à son annonce.") : null);
  }

  // ---------- duel de portefeuille ----------
  function portefeuille(m) {
    const W = m.portefeuille, done = m.state === "done", th = m.theirs;
    const pc = (x) => (x >= 0 ? "+" : "−") + Math.abs(Math.round(x * 100)) + " %";
    return h("div.minibox",
      h("p.muted", { style: { textAlign: "center" } }, "Chacun choisit un placement en secret. Le meilleur rendement de l'année gagne, et l'écart se paie sur la mise."),
      h("div.tiles", W.options.map((o) => h("button.tile" + (W.mine === o.id ? ".sel" : ""), { type: "button", disabled: !m.canAct, on: { click: () => send(m, "play", o.id) } }, h("div.ti", o.ic), h("div.tt", o.l)))),
      W.rets ? h("p", { style: { textAlign: "center", fontWeight: 700 } }, "Toi " + pc(W.rets.you) + " · " + th.name + " " + pc(W.rets.them)) : null,
      !done ? h("p.muted", { style: { textAlign: "center" } }, W.mine ? "Choix fait. " + th.name + (W.theirPicked ? " a choisi aussi." : " réfléchit encore.") : W.theirPicked ? th.name + " a déjà choisi." : "À toi de choisir.") : null);
  }

  // ---------- quête à deux ----------
  const STATL = { intel: "malin", sport: "physique", charme: "charme", courage: "audace" };
  function quete(m) {
    const Q = m.quete, done = m.state === "done", th = m.theirs;
    const log = Q.log.map((r, i) => h("div.offer", h("div.small.muted", "Étape " + (i + 1)), h("div", "Toi, " + r.you.choice + ". " + r.you.line + " (" + r.you.pts + " points)"), h("div", th.name + ", " + r.them.choice + ". " + r.them.line + " (" + r.them.pts + " points)")));
    return h("div.minibox",
      h("div", { style: { textAlign: "center", fontSize: "1.4rem", fontWeight: 800 } }, Q.ic + " " + Q.title),
      h("p.muted.small", { style: { textAlign: "center" } }, "Toi " + Q.pts.you + " points · " + Q.pts.them + " points " + th.name),
      log.length ? h("div", { style: { display: "grid", gap: "6px" } }, log) : null,
      !done ? h("div", h("p", { style: { fontWeight: 700 } }, "Étape " + (Q.step + 1) + " sur " + Q.total + ". " + Q.text),
        h("div.choices", Q.options.map((o, i) => h("button.choice" + (Q.picked === i ? ".sel" : ""), { disabled: !m.canAct, on: { click: () => send(m, "play", i) } }, h("span.lab", o.l, h("span.sub", { style: { display: "block", fontWeight: 400, fontSize: ".82rem" } }, "Compétence " + (STATL[o.stat] || o.stat) + (o.risk >= 0.25 ? ", risque élevé" : o.risk >= 0.15 ? ", risque moyen" : ", prudent")))))),
        h("p.muted", { style: { textAlign: "center" } }, Q.picked !== null ? "Choix fait. " + th.name + (Q.theirPicked ? " a choisi aussi." : " réfléchit encore.") : Q.theirPicked ? th.name + " a déjà choisi." : "Les choix sont simultanés.")) : null);
  }

  function body(m) { return m.poker ? poker(m) : m.menteur ? menteur(m) : m.portefeuille ? portefeuille(m) : m.quete ? quete(m) : m.sim ? sim(m) : blackjack(m); }

  function one(m) {
    if (!m.involved) {
      return h("div.offer", h("p", m.ic + " " + m.a.name + " et " + m.b.name + " jouent au " + m.label.toLowerCase() + (m.amount ? " pour " + RD.money(m.amount) : " pour l'honneur") + "."),
        m.state === "done" ? h("p", { style: { fontWeight: 700 } }, m.result.pub) : h("p.muted", "La partie est en cours."));
    }
    const done = m.state === "done";
    return h("div.card", h("div.kicker", m.ic + " " + m.label + " contre " + m.theirs.name), h("h2", done ? "La partie est finie" : "À la table"),
      h("p.muted", stakeText(m)), !done && m.deadline ? RD.timerBar(m.deadline, 30000) : null,
      body(m),
      done ? h("div.mini-result" + (m.result.winner === null ? "" : m.result.winner === m.you ? ".good" : ".bad"),
        h("strong", m.result.winner === null ? "Égalité" : m.result.winner === m.you ? "Tu as gagné" + (m.result.stake ? " " + RD.money(m.result.stake) : "") : "Tu as perdu" + (m.result.stake ? " " + RD.money(m.result.stake) : "")), h("div", m.result.text)) : null);
  }

  RD.miniView = function (st) {
    const list = st.minis || [];
    if (!list.length) return h("div.card.waiting", h("h3", "Un instant"), h("div.dots", h("span", "•"), h("span", "•"), h("span", "•")));
    const mine = list.filter((m) => m.involved), others = list.filter((m) => !m.involved);
    return h("div", { style: { display: "grid", gap: "14px" } },
      mine.map(one),
      others.length ? h("div.card", h("div.kicker", "Autres tables"), others.map(one), mine.length ? null : h("p.muted", "Tu regardes les autres jouer, patience.")) : null);
  };
})();

// ---------- live.js ----------
// Moments en direct pour toute la table, enchères et procès
(function () {
  const RD = (window.RD = window.RD || {});
  const h = RD.h;
  const emit = (ev, d) => RD.emit(ev, d);
  const U = () => RD.ui;

  function auction(L) {
    const done = L.state === "done";
    const price = L.price > 0 ? L.price : 0;
    const bid = (amount) => { RD.play && RD.play("coin"); emit("game:live", { id: L.id, action: "bid", arg: amount }); };
    const up = (f) => Math.max(L.minNext, Math.round((price || L.start) * (1 + f) / 10) * 10);
    const custom = Number(U().val("live.bid", 0)) || 0;
    const people = L.bidders.filter((b) => !b.you).map((b) => b.name + (b.out ? " (couché)" : ""));
    return h("div.card.live-card",
      h("div.kicker", "Vente aux enchères en direct"),
      h("div.live-head", h("span.live-ic", L.ic), h("div", h("h2", L.name), h("p.muted", L.desc))),
      h("div.live-est", h("span.pill.gold", L.label), L.exact ? h("span", " ", h("b", RD.money(L.lo))) : h("span", " entre ", h("b", RD.money(L.lo)), " et ", h("b", RD.money(L.hi)))),
      !done ? RD.timerBar(L.endAt, L.span || 25000) : null,
      h("div.live-price" + (L.iLead ? ".lead" : ""),
        h("div.small.muted", price ? "Dernière mise" : "Mise de départ"),
        h("div.big", RD.money(price || L.start)),
        h("div.small", L.leader ? (L.iLead ? "Tu es en tête" : L.leader.name + " est en tête") : "Personne n'a encore misé")),
      L.history.length ? h("div.live-hist", L.history.map((x) => h("div.rep-line" + (x.you ? ".you" : ""), x.fold ? (x.you ? "Tu te couches" : x.name + " se couche") : (x.you ? "Toi" : x.name) + " mise " + RD.money(x.amount)))) : null,
      !done && L.canBid ? h("div.live-bid",
        h("div.row", { style: { justifyContent: "center", flexWrap: "wrap" } },
          [0.1, 0.25, 0.4].map((f) => h("button.btn", { disabled: up(f) > L.liquidity, on: { click: () => bid(up(f)) } }, "+ " + Math.round(f * 100) + " %, " + RD.money(up(f)))),
          h("button.btn.light", { disabled: L.minNext > L.liquidity, on: { click: () => bid(L.minNext) } }, "Mise minimale " + RD.money(L.minNext)),
          L.canFold ? h("button.btn.bad", { title: "Tu laisses ce lot aux autres. Tu ne pourras plus miser dessus.", on: { click: () => { RD.play && RD.play("click"); emit("game:live", { id: L.id, action: "fold" }); } } }, "🏳️ Me coucher") : null),
        h("div.row", { style: { justifyContent: "center", marginTop: "8px" } }, h("div.grow", U().numInput("live.bid", String(L.minNext), { min: L.minNext, step: 100 })), h("button.btn.good", { on: { click: () => bid(custom || L.minNext) } }, "Miser")),
        h("p.small.muted", { style: { textAlign: "center" } }, "Disponible " + RD.money(L.liquidity) + ", placements faciles à vendre compris. Le chrono se relance à chaque mise. Si tu te couches, tu regardes la fin de la vente sans pouvoir miser.")) : null,
      !done && !L.canBid ? h("p.muted", { style: { textAlign: "center" } }, L.seller && L.seller.seat === RD.S.game.me.seat ? "C'est ton bien, tu regardes monter les enchères." : L.folded ? "Tu t'es couché. Tu regardes la fin de la vente." : L.iLead ? "Tu es en tête. Si personne ne surenchérit, c'est à toi." : "Tu regardes la vente.") : null,
      people.length && !done ? h("p.small.muted", { style: { textAlign: "center" } }, "Dans la salle " + people.join(", ") + ".") : null,
      done ? h("div.mini-result" + (L.result && L.result.winner === RD.S.game.me.seat ? ".good" : ""), h("strong", L.result && L.result.winner !== null ? (L.result.winner === RD.S.game.me.seat ? "Tu as gagné" : "Vente conclue") : "Pas de vente"), h("div", L.result ? L.result.text : "")) : null);
  }

  function trial(L) {
    const done = L.state === "done";
    const vote = (id) => { RD.play && RD.play("select"); emit("game:live", { id: L.id, action: "vote", arg: id }); };
    return h("div.card.live-card",
      h("div.kicker", "Procès"), h("h2", "⚖️ Un procès entre joueurs"),
      h("p", L.plaintiff.name + " contre " + L.accused.name),
      h("div", { style: { display: "grid", gap: "6px", margin: "10px 0" } }, L.facts.map((f) => h("div.rep-line", f))),
      !done ? RD.timerBar(L.deadline, 35000) : null,
      !done && L.role === "juré" ? h("div", h("p", { style: { fontWeight: 700 } }, "Tu es juré. Choisis la sentence."),
        h("div.choices", L.opts.map((o) => h("button.choice" + (L.myVote === o.id ? ".sel" : ""), { on: { click: () => vote(o.id) } }, h("span.lab", o.l, h("span.sub", { style: { display: "block", fontWeight: 400, fontSize: ".82rem" } }, o.d)))))) : null,
      !done && L.role !== "juré" ? h("p.muted", L.role === "spectateur" ? "Le jury délibère, tu regardes." : "Tu es " + (L.role === "plaignant" ? "plaignant(e)" : "accusé(e)") + ". Le jury délibère, sa décision s'impose.") : null,
      !done ? h("p.small.muted", L.voted + " vote" + (L.voted > 1 ? "s" : "") + " sur " + L.jurors.length + " juré" + (L.jurors.length > 1 ? "s" : "") + " (" + L.jurors.join(", ") + ").") : null,
      done && L.result ? h("div.mini-result", h("strong", "Verdict, " + L.result.label), h("div", L.result.text)) : null);
  }

  RD.liveView = function (st) {
    const V = st.live;
    if (!V || !V.cur) return h("div.card.waiting", h("h3", "Un instant"), h("div.dots", h("span", "•"), h("span", "•"), h("span", "•")));
    return h("div", { style: { display: "grid", gap: "12px" } },
      V.cur.kind === "trial" ? trial(V.cur) : auction(V.cur),
      V.done && V.done.length ? h("div.card", h("div.kicker", "Déjà jugé ou vendu"), V.done.map((d) => h("div.rep-line", d.ic + " " + d.name + ". " + d.text))) : null);
  };
})();
