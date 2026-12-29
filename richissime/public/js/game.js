// Écran de jeu — personnage, année, scènes, argent, interactions, bilan, fin de partie
(function () {
  const RD = window.RD;
  const { h, clear } = RD;
  const S = () => RD.S;

  // fenêtre du code de reprise
  RD.showResume = (code) => {
    const h = RD.h;
    const copy = () => { try { navigator.clipboard.writeText(code); RD.toast("Code copié.", "info"); } catch (e) { RD.toast("Copie impossible, note le code.", "error"); } };
    RD.openModal(h("div.card", { style: { textAlign: "center" } },
      h("h3", "Code de reprise"),
      h("div", { style: { fontSize: "2.4rem", fontWeight: "800", letterSpacing: ".3em", margin: "10px 0", cursor: "pointer" }, title: "Copier le code", on: { click: copy } }, code),
      h("p.muted.small", "Donne ce code à un joueur qui a été exclu, qui a quitté la partie ou qui veut rejoindre en route. Il l'entre sur l'écran d'accueil, dans la carte « Partie déjà commencée », puis choisit la vie qu'il reprend. Seules les vies de joueurs partis ou jouées par un robot peuvent être reprises."),
      h("div.row", { style: { justifyContent: "center", gap: "8px", marginTop: "10px" } }, h("button.btn", { on: copy }, "Copier le code"), h("button.btn.light", { on: { click: () => RD.closeModal() } }, "Fermer"))));
  };
  const emit = (ev, d) => RD.emit(ev, d);

  const PHASE_LABEL = { agenda: "Prépare ton année", respond: "Réponds aux propositions", live: "En direct", group: "Scène collective", mini: "Jeux à deux", event: "Les événements de l'année", recap: "Bilan de l'année", over: "Fin de partie" };
  const TAG_LABEL = { ecole: "École", famille: "Famille", amour: "Amour", travail: "Travail", argent: "Argent", sante: "Santé", social: "Vie sociale", loufoque: "Aventure", voyage: "Voyage", sport: "Sport", mature: "Vie d'adulte", jalon: "Grand moment", saga: "Grande histoire", logement: "Logement", calme: "Année calme" };
  const RISK = ["", "⚠️", "⚠️⚠️", "☠️"];

  const barClass = (v) => (v < 35 ? "low" : v < 65 ? "mid" : "hi");
  const statBar = (s) => h("div.stat", h("span", { title: s.l }, s.ic), h("div", h("div.lab", s.l), h("div.bar." + barClass(s.v), h("i", { style: { width: s.v + "%" } }))), h("span.v", s.v));
  function val(k, d) { const v = S().ui.vals[k]; return v === undefined ? d : v; }
  function setVal(k, v) { S().ui.vals[k] = v; }
  function numInput(k, def, extra) {
    const n = h("input", Object.assign({ type: "number", inputmode: "numeric", value: val(k, def), "data-k": k }, extra || {}));
    n.addEventListener("input", () => setVal(k, n.value));
    return n;
  }
  function sel(k, options, def, onch) {
    const n = h("select", { "data-k": k }, options.map((o) => h("option", { value: o[0], selected: String(val(k, def)) === String(o[0]) }, o[1])));
    n.addEventListener("change", () => { setVal(k, n.value); onch && onch(); RD.render(); });
    return n;
  }
  function openDetails(key, summary, body, def) {
    const open = S().ui.open[key] === undefined ? !!def : S().ui.open[key];
    const d = h("details.acc", { open }, h("summary", summary, h("span", "▾")), h("div.in", body));
    d.addEventListener("toggle", () => { S().ui.open[key] = d.open; });
    return d;
  }

  // ---------- puces de résultat ----------
  function chip(c) {
    if (c.t) return h("span.chip" + (c.bad ? ".down" : ".info"), c.t);
    const up = c.bad ? c.d < 0 : c.d > 0;
    const txt = c.money ? (c.d > 0 ? "+" : "−") + RD.money(Math.abs(c.d)) : RD.signed(c.d);
    return h("span.chip." + (up ? "up" : "down"), (c.ic || "") + " " + (c.l || "") + " " + txt);
  }

  // ======================================================
  // COLONNE DE GAUCHE — mon personnage
  // ======================================================
  function meCard(st) {
    const m = st.me; const ui = S().ui;
    const SECS = [["vie", "📖 Mon journal", true], ["rel", "💞 Amis et amours", false], ["biens", "🏠 Mes biens", false], ["job", "💼 Ma carrière", false]];
    const build = (k) => { const body = h("div");
    if (k === "vie") {
      const j = m.journal;
      body.appendChild(j.length ? h("div", { "data-keepscroll": "journal", style: { maxHeight: "260px", overflow: "auto" } }, j.slice(0, 40).map((e) => h("div.jr", h("b", e.age + " ans"), " ", e.ic || "", " ", e.text))) : h("p.muted.small", "Ta vie commence. Les souvenirs s'accumuleront ici."));
      body.appendChild(openDetails("traits", "Ma personnalité", h("div", m.traits.map(statBar))));
    } else if (k === "rel") {
      body.appendChild(h("div.list", m.relations.length ? m.relations.map((r) => h("div.item" + (r.alive ? "" : ".dead"), h("span.ic", r.ic), h("div.main", h("b", r.name), " ",
        h("span.sub", r.label + " · " + r.age + " ans" + (r.alive ? "" : " · disparu(e)")), r.alive ? h("div.mini", { title: "Proximité " + r.close + " sur 100" }, h("i", { style: { width: r.close + "%" } })) : null))) : [h("p.muted.small", "Personne pour l'instant. Les rencontres arrivent au fil des années.")]));
    } else if (k === "biens") {
      body.appendChild(h("div.list", m.assets.length ? m.assets.map((a) => h("div.item", h("span.ic", a.ic), h("div.main", h("b", a.name), h("div.sub", RD.money(a.value) + (a.income ? " · rapporte " + RD.money(a.income) + " par an" : ""))))) : [h("p.muted.small", "Tu ne possèdes rien pour l'instant.")]));
      body.appendChild(h("p.small.muted", { style: { marginTop: "8px" } }, "Logement " + ({ parents: "chez les parents", own: "propriétaire", coloc: "colocation", location: "locataire", street: "dans la rue" }[m.home] || m.home) + " · " + m.city));
    } else {
      if (m.job) {
        body.appendChild(h("div.item", h("span.ic", m.job.ic), h("div.main", h("b", m.job.title), h("div.sub", RD.money(m.job.salary) + " par an brut · depuis " + m.job.since + " ans"), h("div.mini", { title: "Performance " + m.job.perf + " sur 100" }, h("i", { style: { width: m.job.perf + "%" } })))));
      } else if (m.retired) body.appendChild(h("p", "Retraité, pension de " + RD.money(m.pension) + " par an."));
      else body.appendChild(h("p.muted.small", m.school.inSchool || m.school.studying ? "Tu es encore aux études." : "Tu n'as pas d'emploi. Les idées de l'année contiennent des pistes."));
      body.appendChild(h("div.item", { style: { marginTop: "8px" } }, h("span.ic", "🎓"), h("div.main", h("b", m.school.phase), h("div.sub", "Niveau " + m.school.grade + " sur 100" + (m.school.diplomas.length ? " · " + m.school.diplomas.join(", ") : "")))));
    }
    return body; };
    return h("div.card.mecard",
      h("div.me-head", RD.avatar(m.avatar, 52, !m.alive), h("div", h("div.nm", m.name), h("div.small.muted", m.age + " ans · " + m.tier + (m.prison ? " · ⛓️ prison " + m.prison.left + " an(s)" : "")))),
      st.relay ? h("div.relaynote", "🎭 " + st.relay.from + " est mort(e)" + (st.relay.age ? " à " + st.relay.age + " ans" : "") + ". Tu continues avec la vie de " + m.name + ".") : null,
      m.org ? h("div.small", { style: { margin: "4px 0", fontWeight: 700 } }, "🕴️ " + m.org.name + " · " + m.org.rank) : null,
      m.prison && m.pris ? h("div.small.muted", { style: { margin: "4px 0" } }, (m.pris.gang ? "Clan " + m.pris.gang + ". " : "Aucun clan. ") + "Respect " + m.pris.rep + ", plan d'évasion " + m.pris.plan + " sur 100.") : null,
      h("div.gaugegrid", m.stats.map((s) => h("div.sg", { title: s.l + " " + s.v + " sur 100" }, h("span.sgi", s.ic), h("div.sgb." + barClass(s.v), h("i", { style: { width: s.v + "%" } }))))),
      h("div", { style: { marginTop: "10px" } }, SECS.map(([k, l, d]) => openDetails("moi." + k, l, build(k), d))));
  }

  // ======================================================
  // COLONNE DE DROITE — joueurs, gazette, tchat
  // ======================================================
  function playersPanel(st) {
    const nets = st.players.map((p) => (p.net !== null && p.net !== undefined ? Math.max(0, p.net) : 0));
    const mx = Math.max(1, ...nets);
    const rows = st.players.map((p, i) => ({ p, n: nets[i] })).sort((a, b) => (b.p.alive - a.p.alive) || (b.n - a.n));
    return h("div.card.plcard", h("h3", "Les joueurs", RD.infoBtn ? RD.infoBtn("Les joueurs", "La barre compare les fortunes visibles. Les étoiles sont la réputation sur 100, tout le monde commence à 50. Elle monte avec les bons gestes et baisse avec les coups bas, les scandales et la prison.") : null),
      h("div.list", rows.map(({ p, n }) => h("div.pl" + (p.you ? ".you" : "") + (p.alive ? "" : ".dead"),
        RD.avatar(p.avatar, 34, !p.alive),
        h("div.plmain", h("div.nm", p.name, p.you ? " (toi)" : "", p.alive && ["agenda", "recap", "event"].includes(st.phase) ? h("span.dot" + (p.ready ? ".on" : ""), { style: { marginLeft: "6px" }, title: p.ready ? "a terminé" : "réfléchit" }) : null),
          h("div.job", { title: p.alive ? p.status : "" }, p.alive ? p.status : "Mort(e) à " + p.deathAge + " ans, " + (p.cause || "")),
          h("div.meta", p.alive ? p.age + " ans · " + p.marital + (p.kids ? " · " + p.kids + " enfant" + (p.kids > 1 ? "s" : "") : "") : ""),
          p.alive && (p.giftTag || p.persoTag) ? h("div.tags", p.giftTag ? h("span.pill.gold", { title: "Don de naissance" }, p.giftTag.ic + " " + p.giftTag.l + ", " + p.giftTag.adj) : null, p.persoTag ? h("span.pill", { title: "Caractère du joueur automatique" }, p.persoTag.ic + " " + p.persoTag.l + ", " + p.persoTag.adj) : null) : null,
          p.role && p.alive ? h("div.rolepill" + (p.role.tone === "bad" ? ".bad" : p.role.tone === "good" ? ".good" : ""), p.role.ic + " " + p.role.word + " pour toi") : null,
          h("div.fbar", { title: p.net !== null && p.net !== undefined ? RD.money(p.net) : "Fortune secrète" }, h("i", { style: { width: (p.net !== null && p.net !== undefined ? Math.max(3, Math.round(100 * Math.sqrt(n / mx))) : 0) + "%" } })),
          h("div.meta", p.net !== null && p.net !== undefined ? h("b", RD.moneyShort ? RD.moneyShort(p.net) : RD.money(p.net)) : p.tier ? h("b", "Niveau " + p.tier) : "Fortune secrète", " · ⭐ " + p.repute))))));
  }

  RD.refreshChat = function () {
    const box = document.querySelector("#chatbox"); if (!box) return;
    clear(box);
    S().chat.forEach((m) => box.appendChild(m.system ? h("div.sys", m.text) : h("div", h("span.who", m.name, " "), m.text)));
    box.scrollTop = box.scrollHeight;
  };

  function rightTabs(st) {
    const ui = S().ui;
    const tabs = [["gazette", "📰 La Gazette"], ["chat", "💬 Tchat"]];
    const body = h("div");
    if (ui.rtab === "gazette") {
      body.appendChild(h("div", { "data-keepscroll": "gaz", style: { maxHeight: "300px", overflow: "auto" } }, st.gazette.length ? st.gazette.map((n) => h("div.news", h("b", n.age + " ans"), " ", n.text)) : h("p.muted.small", "Rien à signaler pour l'instant.")));
    } else {
      const input = h("input", { type: "text", maxlength: 200, placeholder: "Écris un message", "data-k": "chat", value: val("chat", "") });
      input.addEventListener("input", () => setVal("chat", input.value));
      const send = () => { const t = input.value.trim(); if (!t) return; emit("chat:send", { text: t }); setVal("chat", ""); input.value = ""; };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
      body.appendChild(h("div#chatbox.chatbox"));
      body.appendChild(h("div.row", { style: { marginTop: "6px" } }, h("div.grow", input), h("button.btn.small", { on: { click: send } }, "Envoyer")));
      setTimeout(RD.refreshChat, 0);
    }
    return h("div.card", h("div.tabs", tabs.map(([k, l]) => h("button" + (ui.rtab === k ? ".sel" : ""), { on: { click: () => { ui.rtab = k; RD.render(); } } }, l))), body);
  }

  // ======================================================
  // SCÈNES (événements)
  // ======================================================
  function sceneView(st) {
    const sc = st.scene; const m = st.me;
    const tag = (sc.tags && sc.tags[0]) || "";
    const banner = h("div.banner", h("span.tagline", (TAG_LABEL[tag] || "Événement") + (sc.depth ? " · la suite" : "")), h("span.tagline", m.age + " ans"));
    const parts = [banner];
    const body = h("div.body", h("div.big", sc.ic), sc.title ? h("h3.center", sc.title) : null);
    if (sc.because) body.appendChild(h("div.because", "🔁 Parce que tu as choisi " + sc.because.t + (sc.because.ago ? ", il y a " + sc.because.ago + " an" + (sc.because.ago > 1 ? "s" : "") : "") + ", voici la suite."));
    if (sc.state === "choose") {
      body.appendChild(h("div.txt", sc.text));
      if (sc.deadline) body.appendChild(RD.timerBar(sc.deadline, 25000));
      body.appendChild(h("div.choices", sc.choices.map((c) => h("button.choice", { disabled: !c.ok, on: { click: () => { RD.play("click"); emit("game:scene", { i: c.i }); } } },
        h("span.ic", c.ic), h("span.lab", c.l, c.hint && c.ok ? h("span.hint", c.hint) : null, !c.ok && c.why ? h("span.why", c.why) : null),
        c.cost ? h("span.cost", RD.money(c.cost)) : null, c.risk ? h("span.risk", { title: "Choix risqué" }, RISK[c.risk]) : null))));
    } else {
      const r = sc.result;
      if (r.death) {
        body.appendChild(h("div.deathcard.card", h("div.stone", "🪦"), h("h2", m.name + " s'éteint"), h("p", r.text), h("p", "Mort" + (m.gender === "f" ? "e" : "") + " à " + m.age + " ans, " + r.death.cause + "."), h("p.small", "Fortune finale " + RD.money(r.death.net))));
      } else {
        body.appendChild(h("div.txt", sc.text));
        body.appendChild(h("div.result", h("div.said", "Tu as choisi · " + r.choice), h("div.out", r.text), h("div.chips", r.chips.map(chip))));
      }
      if (sc.deadline && !r.death) body.appendChild(RD.timerBar(sc.deadline, 15000));
      body.appendChild(h("div", { style: { marginTop: "12px", textAlign: "center" } }, h("button.btn.big", { on: { click: () => { RD.play("click"); emit("game:continue"); } } }, r.death ? "Voir la suite" : r.hasNext ? "Et ensuite" : "Continuer")));
    }
    parts.push(body);
    return h("div.card.scene", parts);
  }

  function waitCard(title, sub, extra) {
    return h("div.card.waiting", h("h3", title), sub ? h("p.muted", sub) : null, h("div.dots", h("span", "•"), h("span", "•"), h("span", "•")), extra);
  }

  // ======================================================
  // AGENDA — projet de vie, argent, action sociale
  // ======================================================
  // une mise, avec un bouton pour tout miser et un champ en pourcentage du patrimoine
  function stakeField(st, key, label, opts) {
    opts = opts || {};
    const m = st.me; const liq = Math.max(0, m.liquid !== undefined ? m.liquid : Math.floor(m.cash));
    const cap = Math.max(liq, m.stakeCap || 0);
    const cur = Number(val(key, 0)) || 0;
    return h("div.stakebox",
      h("label.field", label),
      numInput(key, "", { min: 0, step: 100, placeholder: opts.optional ? "0 pour l'honneur" : "Montant" }),
      h("p.small.muted", "Tu peux miser jusqu'à " + RD.money(cap) + ". Ton argent disponible est " + RD.money(liq) + ", placements faciles à vendre compris. Au-delà, la banque te prête le reste si tu perds. La maison et l'entreprise ne sont jamais touchées."),
      cur > liq && cur <= cap ? h("p.small", { style: { fontWeight: 700 } }, "Si tu perds, tu empruntes " + RD.money(cur - liq) + " à la banque.") : null);
  }

  function socialPanel(st) {
    const SO = st.agenda.social;
    const sp = S().ui.sPlayer;
    const acts = (SO.actions || []).filter((a) => sp === null || sp === undefined || a.targets.some((t) => t.seat === sp));
    const body = h("div");
    const title = "🤝 Une action envers un autre joueur" + (acts.length ? " (" + acts.length + " idées)" : "");
    if (SO.blocked) { body.appendChild(h("p.muted", SO.blocked)); return body; }
    if (!acts.length) { body.appendChild(h("p.muted", "Aucune des idées de cette année ne convient avec cette personne. Essaie avec quelqu'un d'autre, les idées changent chaque année.")); return body; }
    const kind = val("soc.kind", "");
    const GL = { amitie: "Amitié", coeur: "Cœur", couple: "Couple", famille: "Famille", jeu: "Jeux et défis", argent: "Argent", travail: "Travail", delire: "Délires", fete: "Fêtes", voyage: "Voyages", paix: "Paix", reaction: "Réactions", coup_bas: "Coups bas", vendetta: "Vendetta", prison: "Prison", social: "Soirées", ecole: "École", arts: "Arts", sport: "Sport", vie: "Vie à deux" };
    const kb = (k) => h("button.opt" + (kind === k.id ? ".sel" : "") + (k.hostile ? ".hostile" : ""), { type: "button", title: k.d, on: { click: () => { setVal("soc.kind", k.id); setVal("soc.target", ""); RD.render(); } } },
      h("div.t", k.ic + " " + k.l), k.step ? h("span.pill.gold", { style: { fontSize: ".65rem" } }, "étape") : k.star ? h("span.pill", { style: { fontSize: ".65rem" } }, "⭐") : null);
    // une seule sélection par année, sans rubriques. Les étapes de relation d'abord, les coups bas en dernier.
    const flat = acts.slice().sort((a, b) => (b.step - a.step) || ((a.hostile ? 1 : 0) - (b.hostile ? 1 : 0)));
    const wrap = h("div.kinds"); wrap.appendChild(h("button.opt" + (!kind ? ".sel" : ""), { type: "button", on: { click: () => { setVal("soc.kind", ""); RD.render(); } } }, h("div.t", "🚫 Aucune action")));
    flat.forEach((k) => wrap.appendChild(kb(k)));
    body.appendChild(wrap);
    if (kind) {
      const def = acts.find((k) => k.id === kind);
      if (!def) { setVal("soc.kind", ""); return body; }
      body.appendChild(h("p.small", { style: { marginTop: "8px" } }, def.d));
      const cur0 = String(val("soc.target", ""));
      const curT = (sp !== null && sp !== undefined ? def.targets.find((t) => t.seat === sp) : null) || def.targets.find((t) => String(t.seat) === cur0) || def.targets[0];
      setVal("soc.target", String(curT.seat));
      const tsel = sel("soc.target", def.targets.map((t) => [String(t.seat), t.name + " (" + t.word + ")"]), String(curT.seat));
      if (def.all) body.appendChild(h("p.small", { style: { fontWeight: 700 } }, "Pour tous les autres joueurs"));
      else if (sp === null || sp === undefined) { body.appendChild(h("label.field", "Pour qui")); body.appendChild(tsel); }
      else body.appendChild(h("p.small", { style: { fontWeight: 700 } }, "Pour " + curT.name));
      body.appendChild(h("p.small.muted", (def.mode === "offer" ? "L'autre joueur devra accepter. " : "Cela se passe sans son accord. ") + (def.cost ? (def.split ? "Coût de " + RD.money(def.cost) + " pour chacun." : "Coût de " + RD.money(def.cost) + " pour toi.") : "")));
      const f = [];
      if (["gift", "loan", "ask", "company"].includes(kind)) f.push(h("div", h("label.field", "Montant"), numInput("soc.amount", "", { min: 0, step: 100 })));
      if (kind === "duel") body.appendChild(stakeField(st, "soc.amount", (val("soc.game", "") || (curT.games && curT.games[0])) === "blackjack" ? "Mise (obligatoire au blackjack)" : "Mise (0 pour l'honneur)"));
      if (def.stake) body.appendChild(stakeField(st, "soc.amount", def.stakeOpt ? "Mise (vide pour jouer l'honneur)" : "Ta mise", { optional: !!def.stakeOpt }));
      if (kind === "loan") { f.push(h("div", h("label.field", "Taux d'intérêt en %"), numInput("soc.rate", "8", { min: 0, max: 25 }))); f.push(h("div", h("label.field", "Durée en années"), numInput("soc.years", "3", { min: 1, max: 10 }))); }
      if (kind === "steal") f.push(h("div", h("label.field", "Ampleur du vol"), sel("soc.tier", [["petit", "Petit (discret)"], ["moyen", "Moyen"], ["gros", "Gros (très risqué)"]], "petit")));
      if (kind === "duel") { const gm = (curT.games && curT.games.length ? curT.games : []).map((id) => { const d = SO.duels.find((x) => x.id === id); return [id, d.ic + " " + d.l]; }); f.push(h("div", h("label.field", "Épreuve adaptée à votre âge"), sel("soc.game", gm, gm.length ? gm[0][0] : ""))); }
      if (f.length) body.appendChild(h("div.grid2", f));
    }
    return body;
  }

  const draftState = { sent: "", build: null, round: -1, timer: null };
  function pushDraft() {
    try {
      const st = S().game;
      if (!draftState.build || !st || st.phase !== "agenda" || (st.agenda && st.agenda.ready)) return;
      const key = st.round + "|" + JSON.stringify(draftState.build());
      if (key === draftState.sent) return;
      draftState.sent = key;
      emit("game:draft", draftState.build());
    } catch (e) { /* le brouillon est un confort, jamais bloquant */ }
  }
  if (!draftState.timer) draftState.timer = setInterval(pushDraft, 1500);

  const five = () => { const r = S().room; return !!(r && r.settings && r.settings.pace === "biennal"); };

  // ======================================================
  // RÉPONSES AUX OFFRES
  // ======================================================
  function respondView(st) {
    const offers = st.offers || [];
    if (!offers.length) {
      return waitCard("Des propositions circulent", st.waitingOffers ? "Les autres joueurs répondent aux offres." : "On passe à la suite.");
    }
    return h("div.card", h("div.kicker", "Propositions reçues"), h("h2", "On te sollicite"),
      st.deadline ? RD.timerBar(st.deadline, 30000) : null,
      h("div", { style: { display: "grid", gap: "10px" } }, offers.map((o) => h("div.offer", h("p", { style: { fontWeight: 700, fontSize: "1.05rem" } }, o.text),
        h("div.row",
          h("button.btn.good", { on: { click: () => { RD.play("good"); emit("game:respond", { id: o.id, answer: "yes" }); } } }, "Accepter"),
          o.canHalf ? h("button.btn", { on: { click: () => emit("game:respond", { id: o.id, answer: "half" }) } }, "Donner la moitié") : null,
          h("button.btn.bad", { on: { click: () => { RD.play("bad"); emit("game:respond", { id: o.id, answer: "no" }); } } }, "Refuser"))))));
  }

  // ======================================================
  // SCÈNE COLLECTIVE
  // ======================================================
  function groupView(st) {
    const g = st.group;
    if (!g) return waitCard("Scène collective", "");
    const head = h("div.scene-head", h("div.big", { style: { fontSize: "3rem", textAlign: "center" } }, g.ic), h("p.txt", g.text),
      h("div.row", g.seats.map((s) => h("span.pill" + (g.state === "choose" && s.chose ? ".good" : ""), s.name + (g.state === "choose" ? (s.chose ? " a choisi" : " réfléchit") : "")))));
    if (g.state === "choose") {
      if (!g.inside) return h("div.card", h("div.kicker", "Scène collective"), head, h("p.muted", "Tu regardes cette scène depuis les gradins."));
      const opts = g.options || [];
      return h("div.card", h("div.kicker", "Scène collective"), head, g.deadline ? RD.timerBar(g.deadline, 30000) : null,
        g.myChoice !== null && g.myChoice !== undefined ? h("p", { style: { fontWeight: 700 } }, "Choix enregistré, tu peux encore changer d'avis.") : null,
        h("div.choices", { style: { marginTop: "10px" } }, opts.map((o) => h("button.choice" + (g.myChoice === o.v ? ".sel" : ""), { disabled: !o.ok, style: g.myChoice === o.v ? { background: "var(--gold-2)" } : null, on: { click: () => { RD.play("select"); emit("game:group", { value: o.v }); } } },
          h("span.ic", o.ic), h("span.lab", o.l, h("span.sub", { style: { display: "block", fontWeight: 400, fontSize: ".82rem" } }, o.d)), o.cost ? h("span.cost", RD.money(o.cost)) : null))));
    }
    const r = g.result || {};
    return h("div.card", h("div.kicker", "Résultat"), head,
      h("div.result", h("div.out", r.line || r.public || "")),
      g.deadline ? RD.timerBar(g.deadline, 15000) : null,
      h("div", { style: { marginTop: "12px", textAlign: "center" } }, h("button.btn.big", { disabled: g.iAmReady, on: { click: () => emit("game:groupReady") } }, g.iAmReady ? "En attente des autres" : "Continuer")));
  }

  // ======================================================
  // BILAN DE L'ANNÉE
  // ======================================================
  function recapView(st) {
    const R = st.recap; const m = st.me;
    if (!R.report) {
      return h("div.card", h("h2", "Une année s'achève"), h("p", "Tu n'as pas de bilan cette année."), !m.alive ? null : h("button.btn", { on: { click: () => emit("game:recapReady") } }, "Continuer"));
    }
    const rp = R.report;
    const stats = Object.keys(rp.stats).map((k) => ({ k, v: rp.stats[k] })).filter((s) => s.v.d !== 0);
    const meta = S().meta.stats;
    const delta = rp.total !== undefined ? rp.total : rp.netAfter - rp.netBefore;
    const sgn = (v) => (v >= 0 ? "+ " : "− ") + RD.money(Math.abs(v));
    // le ticket de caisse, chaque ligne a son nom
    const ticket = rp.tk && rp.tk.length ? h("div.ticket",
      h("div.tk-head", h("span", "Le détail de l'année"), h("span.tk-sub", "comme un ticket de caisse")),
      rp.tk.map((sec) => h("div.tk-sec",
        h("div.tk-t", h("span", sec.l), h("b" + (sec.v >= 0 ? ".pos" : ".neg"), sgn(sec.v))),
        sec.lines.slice(0, 9).map((l) => h("div.tk-l", h("span.tk-n", l.l), h("span.tk-dots"), h("b" + (l.v >= 0 ? ".pos" : ".neg"), sgn(l.v)))),
        sec.lines.length > 9 ? h("details.acc", h("summary", "Voir " + (sec.lines.length - 9) + " ligne" + (sec.lines.length - 9 > 1 ? "s" : "") + " de plus", h("span", "▾")),
          h("div.in", sec.lines.slice(9).map((l) => h("div.tk-l", h("span.tk-n", l.l), h("span.tk-dots"), h("b" + (l.v >= 0 ? ".pos" : ".neg"), sgn(l.v)))))) : null)),
      h("div.tk-total", h("span", "Variation de ton patrimoine"), h("b" + (delta >= 0 ? ".pos" : ".neg"), sgn(delta)))) : null;
    // une fiche par décision, avec ce qui a changé
    const cardView = (c) => h("div.dcard" + (c.bad ? ".bad" : ""),
      h("div.dc-t", c.ic + " ", c.kind === "choix" ? h("span.dc-k", "Ton choix · ") : null, c.t),
      c.choice ? h("div.dc-c", "Tu as choisi · " + c.choice) : null,
      (c.x || []).map((t) => h("div.dc-x", t)),
      c.chips && c.chips.length ? h("div.chips", c.chips.map(chip)) : null);
    const sections = (rp.sections || []).map((sec) => h("div.rsec", h("div.rsh", sec.ic + " " + sec.l),
      sec.cards.map(cardView), sec.lines.map((l) => h("div.rep-line", l))));
    const detail = h("div",
      rp.cycle && rp.cycle.length ? h("div.cycle", h("h4", "Les années en bref"),
        rp.cycle.map((y) => h("details.acc", { open: false }, h("summary", y.age + " ans, patrimoine " + RD.money(y.net) + " (" + (y.d >= 0 ? "+ " : "− ") + RD.money(Math.abs(y.d)) + ")" + (y.dead ? ", fin de vie" : ""), h("span", "▾")),
          h("div.in", y.lines.length ? y.lines.map((l) => h("div.rep-line", l)) : h("div.rep-line.muted", "Une année sans histoire."))))) : null,
      rp.flashes.length ? h("div", { style: { marginTop: "8px" } }, h("h4", "Dans les journaux"), rp.flashes.map((f) => h("div.rep-line", f.ic + " " + f.t))) : null);
    return h("div.card.recapcard",
      h("div.kicker", "Bilan"), h("h2", "Tes " + rp.age + " ans"),
      h("div.recap-hero", h("div.rh-l", h("span.small", "Patrimoine"), h("b", RD.money(rp.netAfter))), h("div.rh-r" + (delta >= 0 ? ".pos" : ".neg"), sgn(delta))),
      ticket,
      stats.length ? h("div.chips", { style: { marginTop: "10px" } }, stats.map((s) => h("span.chip." + (s.v.d > 0 ? "up" : "down"), meta[s.k].ic + " " + RD.signed(s.v.d)))) : null,
      sections.length ? h("div.rsecs", sections) : h("p.muted", "Une année sans histoire."),
      openDetails("rc" + rp.age, "Les années en bref et les journaux", detail, false),
      st.deadline ? RD.timerBar(st.deadline, 20000) : null,
      h("div", { style: { marginTop: "14px", textAlign: "center" } }, m.alive ? h("button.btn.big", { disabled: R.ready, on: { click: () => { RD.play("year"); emit("game:recapReady"); } } }, R.ready ? "En attente des autres" : "Année suivante") : null));
  }

  // ======================================================
  // SPECTATEUR (mort)
  // ======================================================
  function spectatorView(st) {
    const m = st.me; const d = m.deathInfo || {};
    const alive = st.players.filter((p) => p.alive);
    const series = [{ name: m.name, color: m.avatar.color, points: m.history }];
    return h("div.card.deathcard",
      h("div.stone", "🪦"), h("h2", m.name),
      h("p", (m.gender === "f" ? "Morte" : "Mort") + " à " + (d.age || m.age) + " ans, " + (d.cause || "")),
      h("p", "Fortune finale ", h("b", RD.money(d.net !== undefined ? d.net : m.net))),
      m.history.length > 1 ? h("div", { style: { background: "#fff", borderRadius: "12px", padding: "4px" } }, RD.wealthChart(series, { height: 220 })) : null,
      h("p.small", { style: { marginTop: "10px" } }, alive.length ? "La partie continue pour " + alive.map((p) => p.name).join(", ") + ". Tu peux regarder, discuter, et surveiller ton héritage." : "La partie est sur le point de se terminer."));
  }

  // ======================================================
  // ASSEMBLAGE
  // ======================================================
  function stageFor(st) {
    const m = st.me;
    if (!m.alive && !(st.scene)) return spectatorView(st);
    if (st.scene && (st.phase === "event" || !m.alive || st.scene.state === "result")) return sceneView(st);
    switch (st.phase) {
      case "agenda": return RD.agendaView(st);
      case "respond": return respondView(st);
      case "group": return groupView(st);
      case "mini": return RD.miniView(st);
      case "live": return RD.liveView(st);
      case "event": {
        const others = st.players.filter((p) => p.alive && !p.ready && !p.you).map((p) => p.name);
        return waitCard("Tu as vécu ta part de l'année", others.length ? "On attend " + others.join(", ") + "." : "Le bilan arrive.");
      }
      case "recap": return recapView(st);
      default: return waitCard("Un instant", "");
    }
  }

  RD.ui = { stakeField, val, setVal, numInput, sel, openDetails, chip, statBar, waitCard, five, draft: draftState, pushDraft, socialBody: socialPanel, S };
  RD.renderGame = function (root, fresh) {
    const st = S().game; const room = S().room; const ui = S().ui;
    clear(root);
    const isHost = room && room.players.find((p) => p.you && room.hostId === p.id);
    const grid = h("div.game-grid" + (ui.mob === "moi" ? ".show-me" : ui.mob === "autres" ? ".show-others" : ""),
      h("div.col.left", h("div.sticky", meCard(st))),
      h("div.stage", stageFor(st)),
      h("div.col.right", playersPanel(st), rightTabs(st)));
    root.appendChild(h("div.screen",
      h("div.topbar", h("div.in",
        h("div.logo", "RICHISSIME", h("small", "DESTINY")),
        h("div.yearbadge", st.me.age + " ans"),
        h("div.bankbox", h("span.bk", h("small", "Argent"), h("b" + (st.me.cash < 0 ? ".neg" : ""), RD.moneyShort ? RD.moneyShort(st.me.cash) : RD.money(st.me.cash))), h("span.bk", h("small", "Patrimoine"), h("b" + (st.me.net < 0 ? ".neg" : ""), RD.moneyShort ? RD.moneyShort(st.me.net) : RD.money(st.me.net))), st.me.dirty > 0 ? h("span.bk.dirty", h("small", "Argent sale"), h("b", RD.moneyShort ? RD.moneyShort(st.me.dirty) : RD.money(st.me.dirty))) : null),
        h("div.phasebadge", PHASE_LABEL[st.phase] || ""),
        h("div.grow"),
        isHost && st.phase !== "over" ? (st.turbo === "on"
          ? h("button.btn.small.light.sel", { title: "Arrête l'accélération tout de suite", on: { click: () => emit("host:turbo", { on: false }) } }, "⏹ Arrêter d'accélérer")
          : h("button.btn.small.light", { title: "Fait avancer les étapes automatiquement avec des choix au hasard. Ça s'arrête tout seul au moment du vote, et le bouton d'arrêt coupe tout de suite.", on: { click: () => emit("host:turbo", { on: true }) } }, "⏩ Accélérer")) : null,
        h("button.iconbtn", { title: RD.sound.on ? "Couper le son" : "Activer le son", "aria-label": "son", on: { click: () => { RD.setSound(!RD.sound.on); RD.render(); } } }, RD.sound.on ? "🔊" : "🔇"),
        S().room && S().room.resume ? h("button.iconbtn", { title: "Code pour rejoindre la partie en cours de route", "aria-label": "code de reprise", on: { click: () => RD.showResume(S().room.resume) } }, "🔑") : null,
        h("button.iconbtn", { title: "Quitter la partie", "aria-label": "quitter", on: { click: () => { if (confirm("Quitter la partie ? Un pilote automatique prendra ta place.")) RD.leaveRoom(); } } }, "🚪"))),
      h("div.wrap", (st.exceptionnels && st.exceptionnels.length) ? h("div.exbanners", st.exceptionnels.map((e) => h("div.exbanner" + (e.bad ? ".bad" : ""), h("div.exic", e.ic), h("div.exbody", h("div.exkick", e.bad ? "💥 Malheur exceptionnel" : "🌟 Situation exceptionnelle"), h("div.extitle", e.title), h("div.extext", e.text), (e.fx || []).length ? h("div.exfx", e.fx.map((z) => h("div", h("b", z.name), " " + z.parts.join(", ")))) : null)))) : null, grid),
      RD.drawerView ? RD.drawerView() : null,
      S().room && S().room.resume ? h("button.resumetag", { type: "button", title: "Code pour rejoindre ou reprendre la partie en cours, touche pour l'agrandir", on: { click: () => RD.showResume(S().room.resume) } }, "🔑 " + S().room.resume) : null,
      h("div.mobilebar", [["jeu", "🎲 Jeu"], ["moi", "🙂 Moi"], ["autres", "👥 Autres"]].map(([k, l]) => h("button" + (ui.mob === k ? ".sel" : ""), { on: { click: () => { ui.mob = k; RD.render(); window.scrollTo(0, 0); } } }, l)))));
  };

  // ======================================================
  // SONS SELON L'ÉVOLUTION DE L'ÉTAT
  // ======================================================
  RD.onGameState = function (prev, st) {
    if (!prev) return;
    if (st.round !== prev.round && st.phase === "agenda") RD.play("year");
    const a = prev.scene, b = st.scene;
    if (b && b.state === "result" && (!a || a.state !== "result" || a.id !== b.id)) {
      const ups = b.result.chips.filter((c) => (c.bad ? c.d < 0 : c.d > 0) || (c.t && !c.bad)).length;
      const downs = b.result.chips.filter((c) => (c.bad ? c.d > 0 : c.d < 0) || (c.t && c.bad)).length;
      RD.play(b.result.death ? "death" : ups > downs ? "good" : downs > ups ? "bad" : "click");
    }
    if (st.offers && st.offers.length && !(prev.offers && prev.offers.length)) RD.play("coin");
  };

  // ======================================================
  // FIN DE PARTIE
  // ======================================================
  RD.renderEnd = function (root) {
    const st = S().game; const room = S().room; const F = st.final;
    const isHost = room && room.players.find((p) => p.you && room.hostId === p.id);
    clear(root);
    const order = [1, 0, 2];
    const top = F.ranking.slice(0, 3);
    const pods = (top.length === 3 ? order : top.map((_, i) => i)).map((i) => top[i]).filter(Boolean);
    const vote = F.mode === "vote";
    const podium = h("div.podium", pods.map((r) => h("div.pod" + (r.rank === 1 ? ".first" : r.rank === 2 ? ".second" : r.rank === 3 ? ".third" : ".other"),
      h("div.rk", r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : "🥉"), RD.avatar(r.avatar, 52), h("div.nm", r.name), vote ? h("div.net", r.avg === null ? "sans note" : RD.fmtAvg(r.avg) + " sur 10") : h("div.net", RD.money(r.net)), h("div.small.muted", vote ? RD.money(r.net) : r.tier), h("div.small", r.age + " ans"))));
    const series = F.histories.map((x) => ({ name: x.name, color: x.avatar.color, points: x.points, dead: true }));
    const mine = F.ranking.find((r) => r.seat === st.seat);
    if (!S().ui.fanfared) { S().ui.fanfared = true; RD.play("fanfare"); }
    root.appendChild(h("div.screen",
      h("div.topbar", h("div.in", h("div.logo", "RICHISSIME", h("small", "DESTINY")), h("div.grow"),
        h("button.iconbtn", { "aria-label": "son", on: { click: () => { RD.setSound(!RD.sound.on); RD.render(); } } }, RD.sound.on ? "🔊" : "🔇"))),
      h("div.wrap",
        h("div.center", h("div.ribbon", "Fin de la partie"), h("h1", { style: { fontSize: "clamp(2rem,6vw,3.6rem)" } }, F.ranking.length > 1 ? F.ranking[0].name + " remporte la partie" : "Le rideau tombe"),
          mine ? (vote ? h("p", "Tu termines ", h("b", "n° " + mine.rank), mine.avg === null ? "" : [" avec une moyenne de ", h("b", RD.fmtAvg(mine.avg) + " sur 10")], ".") : h("p", "Tu termines ", h("b", "n° " + mine.rank), " avec ", h("b", RD.money(mine.net)), ".")) : null),
        podium,
        h("div.card", h("h3", vote ? "Classement du vote" : "Classement final"),
          h("div.list", F.ranking.map((r) => h("div.item", h("b", r.rank + "."), RD.avatar(r.avatar, 34), h("div.main", h("b", r.name), h("div.sub", (r.survivor ? "Encore en vie" : "Mort") + " à " + r.age + " ans · " + (r.survivor ? "la partie s'arrête là" : r.cause) + (r.status ? " · " + r.status : "")), r.life ? h("div.sub", { style: { fontStyle: "italic" } }, r.life.text) : null), vote ? h("div", { style: { textAlign: "right" } }, h("b", r.avg === null ? "sans note" : RD.fmtAvg(r.avg) + " sur 10"), h("div.small.muted", RD.money(r.net))) : h("div", { style: { textAlign: "right" } }, h("b", RD.money(r.net))))))),
        vote ? RD.voteResults(F) : h("div.card", { style: { marginTop: "14px" } }, h("h3", "Revoir les vies"),
          F.files.map((f) => h("details.acc", h("summary", f.name + ", " + f.age + " ans", h("span", "▾")), h("div.in", RD.lifeCard(f))))),
        h("div.card", { style: { marginTop: "14px" } }, h("h3", "La fortune au fil des années"), RD.chartBox(series, { height: 360 }), RD.legend(series)),
        h("div.card", { style: { marginTop: "14px" } }, h("h3", "Les trophées"), F.awards.length ? h("div.awards", F.awards.map((a) => h("div.award", h("span.ic", a.ic), h("div", h("b", a.l), h("div.small.muted", a.name + " · " + a.d))))) : h("p.muted", "Pas de trophée cette fois.")),
        h("div", { style: { marginTop: "14px" } }, h("h3", "Les pierres tombales"), h("div.tombs", F.ranking.map((r) => h("div.tomb", h("div.rip", "REPOSE EN PAIX"), RD.avatar(r.avatar, 48), h("div.nm", r.name), h("div.small", r.age + " ans"), h("div.small", r.survivor ? "Arrêté en pleine forme" : r.cause), h("b", RD.money(r.net)))))),
        h("div.center", { style: { margin: "24px 0" } },
          isHost ? h("button.btn.big", { on: { click: () => emit("room:backToLobby") } }, "Rejouer avec le même groupe") : h("p.muted", "L'hôte peut relancer une partie."),
          " ", h("button.btn.light", { on: { click: () => RD.leaveRoom() } }, "Quitter")))));
  };
})();
