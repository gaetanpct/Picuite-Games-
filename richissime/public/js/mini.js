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
