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

  function one(m) {
    if (!m.involved) {
      return h("div.offer", h("p", m.ic + " " + m.a.name + " et " + m.b.name + " jouent au " + m.label.toLowerCase() + (m.amount ? " pour " + RD.money(m.amount) : " pour l'honneur") + "."),
        m.state === "done" ? h("p", { style: { fontWeight: 700 } }, m.result.pub) : h("p.muted", "La partie est en cours."));
    }
    const done = m.state === "done";
    return h("div.card", h("div.kicker", m.ic + " " + m.label + " contre " + m.theirs.name), h("h2", done ? "La partie est finie" : "À la table"),
      h("p.muted", stakeText(m)), !done && m.deadline ? RD.timerBar(m.deadline, 30000) : null,
      m.sim ? sim(m) : blackjack(m),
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
