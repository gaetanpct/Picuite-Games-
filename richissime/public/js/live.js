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
      h("div.live-est", h("span.pill.gold", L.label), h("span", " entre ", h("b", RD.money(L.lo)), " et ", h("b", RD.money(L.hi)))),
      !done ? RD.timerBar(L.endAt, L.span || 25000) : null,
      h("div.live-price" + (L.iLead ? ".lead" : ""),
        h("div.small.muted", price ? "Dernière mise" : "Mise de départ"),
        h("div.big", RD.money(price || L.start)),
        h("div.small", L.leader ? (L.iLead ? "Tu es en tête" : L.leader.name + " est en tête") : "Personne n'a encore misé")),
      L.history.length ? h("div.live-hist", L.history.map((x) => h("div.rep-line" + (x.you ? ".you" : ""), x.fold ? (x.you ? "Tu te couches" : x.name + " se couche") : (x.you ? "Toi" : x.name) + " mise " + RD.money(x.amount)))) : null,
      !done && L.canBid ? h("div.live-bid",
        h("div.row", { style: { justifyContent: "center", flexWrap: "wrap" } },
          [0.05, 0.1, 0.25].map((f) => h("button.btn", { disabled: up(f) > L.liquidity, on: { click: () => bid(up(f)) } }, "+ " + Math.round(f * 100) + " %, " + RD.money(up(f)))),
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
