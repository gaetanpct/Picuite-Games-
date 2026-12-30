// Écran de l'agenda — quatre onglets clairs (vie, métier, relations, argent), des tuiles sans pavé de texte,
// et un petit tiroir « i » sur le côté pour les explications.
(function () {
  const RD = window.RD;
  const { h } = RD;
  const U = RD.ui;
  const { val, setVal, numInput, sel, waitCard } = U;
  const S = () => RD.S;
  const emit = (ev, d) => RD.emit(ev, d);

  // ---------- le tiroir d'explications ----------
  // title, text et lignes en puces. Rien de tout ça n'est sur l'écran principal.
  function openInfo(title, text, lines) { S().ui.drawer = { title, text, lines: lines || [] }; RD.render(); }
  RD.closeInfo = function () { S().ui.drawer = null; RD.render(); };
  const infoBtn = (title, text, lines) => h("span.ibtn", { role: "button", tabindex: "0", title: "Plus de détails", "aria-label": "Plus de détails",
    on: { click: (e) => { e.stopPropagation(); e.preventDefault(); RD.play && RD.play("click"); openInfo(title, text, lines); }, keydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); e.preventDefault(); openInfo(title, text, lines); } } } }, "i");
  RD.infoBtn = infoBtn;
  RD.drawerView = function () {
    const d = S().ui.drawer;
    if (!d) return null;
    return h("div.drawer-wrap", h("div.drawer-back", { on: { click: () => RD.closeInfo() } }),
      h("aside.drawer", { role: "dialog", "aria-label": d.title },
        h("button.drawer-x", { type: "button", "aria-label": "Fermer", on: { click: () => RD.closeInfo() } }, "✕"),
        h("h3", d.title), d.text ? h("p", d.text) : null,
        d.lines.length ? h("ul.drawer-list", d.lines.map((l) => h("li", l))) : null));
  };

  // ---------- une tuile de choix ----------
  function tile(o) {
    return h("button.tile" + (o.sel ? ".sel" : "") + (o.ill ? ".ill" : "") + (o.hostile ? ".hostile" : ""), { type: "button", disabled: !!o.disabled, on: { click: o.onClick } },
      o.info ? infoBtn(o.info[0], o.info[1], o.info[2]) : null,
      h("div.ti", o.ic), h("div.tt", o.t),
      h("div.tp", [o.gift ? h("span.pill.gold", { title: "Ton don de naissance te porte vers cette proposition" }, "🎁 Ton don") : null, o.step ? h("span.pill.gold", "étape") : null, o.ill ? h("span.pill.coral", "illégal") : null, o.cost ? h("span.pill", RD.money(o.cost)) : null, o.note ? h("span.pill", o.note) : null]));
  }
  const RISK_WORD = ["Sans risque", "Risque faible", "Risque moyen", "Risque élevé"];
  function detailLines(o) {
    const l = [];
    if (o.cost) l.push("Coût " + RD.money(o.cost));
    if (o.risk >= 0 && o.risk !== undefined) l.push(RISK_WORD[o.risk] || "");
    if (o.gain) l.push("Peut rapporter " + String(o.gain).toLowerCase());
    if (o.build) l.push("Construit " + String(o.build).toLowerCase());
    if (o.step) l.push("Une étape logique de ton parcours.");
    if (o.ill) l.push("Activité illégale, avec les risques qui vont avec.");
    return l.filter(Boolean);
  }

  // ---------- occasions exceptionnelles, offertes dans le menu qui leur correspond ----------
  function excCard(st, tab) {
    const offs = ((st.agenda && st.agenda.exc) || []).filter((o) => o.tab === tab);
    if (!offs.length) return null;
    const ui = S().ui;
    return h("div.excard", offs.map((o) => {
      const on = ui.exc && ui.exc.id === o.id;
      const tg = o.targets ? (on ? ui.exc.target : o.targets[0].seat) : null;
      const cur = o.targets ? (o.targets.find((t) => t.seat === tg) || o.targets[0]) : null;
      const pick = (seat) => { RD.play("select"); ui.exc = { id: o.id, target: seat }; RD.render(); };
      return h("div.exoffer", h("div.exkick", "✨ Occasion exceptionnelle, rare et à saisir cette année"),
        h("div.extitle", o.ic + " " + (cur ? cur.l : o.l)),
        h("p.small", o.d),
        h("div.row", { style: { flexWrap: "wrap", gap: "6px" } }, h("span.pill", "Réussite " + o.odds), h("span.pill", o.cost ? RD.money(o.cost) : "gratuit")),
        o.targets && o.targets.length > 1 ? h("div.row", { style: { flexWrap: "wrap", gap: "6px", marginTop: "6px" } }, o.targets.map((t) => h("button.btn.small" + (tg === t.seat ? "" : ".light"), { type: "button", on: { click: () => pick(t.seat) } }, t.name))) : null,
        h("div.row", { style: { marginTop: "8px", gap: "8px" } },
          on ? h("button.btn.small.light", { type: "button", on: { click: () => { RD.play("click"); ui.exc = null; RD.render(); } } }, "Renoncer") : h("button.btn.small", { type: "button", disabled: !o.can, on: { click: () => pick(o.targets ? o.targets[0].seat : null) } }, o.can ? "Tenter ma chance" : "Pas assez d'argent"),
          on ? h("span.pill", "Choisi pour cette année") : null));
    }));
  }

  // ---------- onglet Ma vie ----------
  function lifeTab(st) {
    const A = st.agenda, m = st.me;
    return h("div", excCard(st, "vie"), h("div.tiles", A.projects.map((p) => {
      const on = val("project", "") === p.id;
      return tile({ ic: p.ic, t: p.l, gift: p.gift, step: p.step, cost: p.cost, disabled: p.cost > m.cash, sel: on, ill: p.ill,
        info: [p.l, p.d, detailLines(p)], onClick: () => { RD.play("select"); setVal("project", on ? "" : p.id); RD.render(); } });
    })));
  }

  // ---------- onglet Mon métier ----------
  function proTab(st) {
    const A = st.agenda, m = st.me, P = A.pro, cur = val("pro", "");
    const meter = (l, v, color) => h("div.gauge", { title: l + " " + v + " sur 100" }, h("span", l), h("div.gbar", h("i", { style: { width: v + "%", background: color } })));
    const head = h("div.prohead2", h("div.phl", h("strong", P.main.ic + " " + P.main.l),
        P.spe ? h("span.pill", P.spe.ic + " " + P.spe.l) : null,
        m.voie ? h("span.pill", { title: "Ta voie de vie a été tirée au sort à la fin du collège. Tes métiers et tes grandes chances tournent autour d'elle." }, "🎲 " + m.voie.ic + " " + m.voie.l) : null,
        infoBtn("Ton parcours professionnel", "Chaque option professionnelle fait avancer une jauge. La compétence aide à progresser, le réseau ouvre des portes, la réputation attire les offres." + (P.meters.showHeat ? " La pression monte quand tu prends des risques et finit par attirer la police." : ""))),
      h("div.gauges", [meter("Compétence", P.meters.skill, "var(--good)"), meter("Réseau", P.meters.net, "var(--navy)"), meter("Réputation", P.meters.rep, "var(--gold)")].concat(P.meters.showHeat ? [meter("Pression", P.meters.heat, "var(--bad)")] : [])));
    const none = tile({ ic: "⏸️", t: "Continuer comme avant", sel: !cur, info: ["Continuer comme avant", "Tu ne tentes rien de particulier côté professionnel cette année."], onClick: () => { RD.play("select"); setVal("pro", ""); RD.render(); } });
    const opts = P.options.map((o) => {
      const on = cur === o.id;
      return tile({ ic: o.ic, t: o.l, gift: o.gift, step: o.step, ill: o.ill, cost: o.cost, sel: on, disabled: o.cost > m.cash + (o.ill ? (m.dirty || 0) : 0),
        info: [o.l, o.d, detailLines(o)], onClick: () => { RD.play("select"); setVal("pro", on ? "" : o.id); RD.render(); } });
    });
    const quit = m.job && !m.prison ? h("div.jobline", h("span", m.job.ic + " " + m.job.title + " · " + RD.money(m.job.salary) + " par an"),
      h("button.btn.small.light", { type: "button", on: { click: () => { if (confirm("Quitter ton poste de " + m.job.title.toLowerCase() + " ?")) { RD.play("bad"); emit("game:quitjob"); } } } }, "Quitter")) : null;
    return h("div", head, quit, excCard(st, "pro"), h("div.tiles", [none].concat(opts)));
  }

  // ---------- onglet Relations ----------
  // une seule rangée de personnes, les proches du personnage et les joueurs avec qui un lien s'est créé.
  // Les gestes envers un proche sont gratuits en action. Une action envers un joueur compte comme l'action sociale de l'année.
  function bondedPlayers(st) {
    const m = st.me;
    // tous les autres joueurs en vie, ceux avec un lien d'abord
    const lk = (o) => (o.level >= 1 || o.tone === "good" || o.tone === "bad" || o.tone === "mixed" ? 0 : 1);
    return (m.others || []).filter((o) => o.alive).sort((a, b) => lk(a) - lk(b));
  }
  function relTab(st) {
    const A = st.agenda, m = st.me, ui = S().ui;
    const offers = A.proches || [];
    const pn = val("proche.npc", ""), pa = val("proche.act", "");
    const parts = [];
    const bonded = bondedPlayers(st);
    const anyPlayer = st.players.some((p) => p.alive && !p.you);
    const open = ui.procheOpen;
    const clearPlan = () => { setVal("proche.npc", ""); setVal("proche.act", ""); setVal("soc.kind", ""); setVal("soc.amount", ""); };
    const tiles = [];
    offers.forEach((o) => {
      const r = m.relations.find((x) => x.id === o.npc) || {};
      const on = open === o.npc;
      tiles.push(h("button.person" + (on ? ".sel" : ""), { type: "button", on: { click: () => { RD.play("click"); clearPlan(); ui.sPlayer = null; ui.procheOpen = on ? null : o.npc; RD.render(); } } },
        h("span.pi", r.ic || o.ic || "🙂"), h("span.pn", o.name), h("span.pr", o.label || r.label || ""),
        h("div.gbar", { title: "Proximité " + Math.round(r.close !== undefined ? r.close : o.close) + " sur 100" }, h("i", { style: { width: Math.round(r.close !== undefined ? r.close : o.close) + "%", background: "var(--coral)" } }))));
    });
    bonded.forEach((o) => {
      const key = "pl:" + o.seat; const on = open === key;
      const bad = o.tone === "bad";
      tiles.push(h("button.person.pplayer" + (on ? ".sel" : "") + (bad ? ".bad" : ""), { type: "button", on: { click: () => { RD.play("click"); clearPlan(); ui.sPlayer = o.seat; ui.procheOpen = on ? null : key; if (on) ui.sPlayer = null; RD.render(); } } },
        h("span.pi", RD.avatar(o.avatar, 34)), h("span.pn", o.name), h("span.pr", o.ic + " " + o.role),
        h("div.gbar", { title: bad ? "Rivalité " + o.riv + " sur 100" : "Affinité " + o.aff + " sur 100" }, h("i", { style: { width: Math.max(4, bad ? o.riv : o.aff) + "%", background: bad ? "var(--bad)" : "var(--good)" } }))));
    });
    if (tiles.length) parts.push(h("div.people", tiles));
    if (!tiles.length) parts.push(h("p.hint", "Personne à qui proposer quelque chose cette année."));
    const op = offers.find((o) => o.npc === open);
    if (op) {
      parts.push(h("div.sitline", h("b", op.name), " · ", op.label || "", op.sit ? h("span.sit", " · " + op.sit) : null));
      parts.push(h("div.tiles", op.acts.map((a) => {
        const on = pn === op.npc && pa === a.id;
        return tile({ ic: ACT_IC[a.id] || "💬", t: a.l, cost: a.cost, sel: on, disabled: a.cost > m.cash, hostile: /bannir|rompre|vengeance|coup_bas|carriere_frein|toutquitter/.test(a.id), info: [a.l, a.d, a.cost ? ["Coût " + RD.money(a.cost) + "."] : []], onClick: () => { RD.play("select"); setVal("proche.npc", on ? "" : op.npc); setVal("proche.act", on ? "" : a.id); RD.render(); } });
      })));
      parts.push(h("p.hint", "Un geste envers un proche ne compte pas comme une action envers un joueur."));
    } else if (open && String(open).indexOf("pl:") === 0) {
      parts.push(h("div.sitline", h("b", (bonded.find((o) => "pl:" + o.seat === open) || {}).name || ""), h("span.sit", " · une seule action envers un joueur par année"), infoBtn("Actions entre joueurs", "Une seule action par année, envers un seul joueur. C'est facultatif. Tu choisis parmi la sélection de l'année, la même pour tout le monde. Le nombre d'idées est celui des réglages de la partie. Elles valent pour tous les joueurs, même pour un ami ou ton amour, sauf quelques actions très particulières qui ne concernent qu'une relation précise.")));
      parts.push(U.socialBody(st));
    } else if (tiles.length) parts.push(h("p.hint", "Touche une personne pour voir ce que tu peux faire avec elle."));
    return h("div", excCard(st, "rel"), parts);
  }
  const ACT_IC = { coup_bas: "🗡️", confier: "🗝️", escapade: "🧳", service: "💶", couple: "💞", renouer: "🔄", bannir: "🚪", declarer: "💌", rdv: "🍷", geste: "🌹", liaison: "🤫", voyage: "✈️", avenir: "🏡", mariage: "💍", rompre: "💔", parler: "💬", reconquerir: "🔥", vengeance: "😈", toutquitter: "🧳",
    rupture_la: "🫂", rupture_sortir: "🎉", argent_depanner: "💶", argent_franc: "🗣️", projet_investir: "📈", projet_aider: "📝", emploi_reco: "📨", emploi_prepa: "🧑‍💼", sante_chevet: "🏥", sante_payer: "💊", fete_surprise: "🎂", fete_cadeau: "🎁", conflit_parti: "🛡️", conflit_mediateur: "⚖️", tension_parler: "🗣️", tension_therapie: "🛋️", carriere_soutenir: "📣", carriere_frein: "✋" };

  // ---------- onglet Argent ----------
  const nice = (n) => { const t = String(n || "").replace(/^(un|une|le|la|l'|des) ?/i, ""); return t.charAt(0).toUpperCase() + t.slice(1); };
  const pct = (v) => (v * 100).toFixed(1).replace(".", ",") + " %";
  const RISK_NAME = ["Aucun risque", "Très prudent", "Prudent", "Équilibré", "Risqué", "Tout ou rien"];
  // actions possibles pour une société à deux
  function coPanel(co) {
    const cur = val("co.id", "") === co.co ? val("co.act", "") : "";
    const act = co.acts.find((x) => x.id === cur);
    const choose = (x) => { setVal("co.id", co.co); setVal("co.act", x.id); setVal("co.amount", x.amount ? String(x.amount.hint) : ""); RD.render(); };
    const clear = () => { setVal("co.id", ""); setVal("co.act", ""); setVal("co.amount", ""); RD.render(); };
    const box = h("div.copanel",
      h("p.small.muted", co.name + " avec " + co.partner.name + ". Valeur " + RD.money(co.value) + ", ta moitié environ " + RD.money(co.share) + ". Une seule action par année, elle est exécutée avec ton année."),
      h("div.tiles", co.acts.map((x) => h("button.tile" + (cur === x.id ? ".sel" : ""), { type: "button", title: x.d, on: { click: () => (cur === x.id ? clear() : choose(x)) } }, h("span.ti", x.ic), h("span.tt", x.l)))));
    if (act) {
      box.appendChild(h("p.small", act.d + (act.consent ? " Ton associé devra accepter." : " Ton associé sera prévenu.")));
      if (act.amount) {
        box.appendChild(h("label.field", act.amount.label || "Montant"));
        box.appendChild(numInput("co.amount", String(act.amount.hint), { min: act.amount.min, max: act.amount.max, step: 100 }));
        box.appendChild(h("p.small.muted", "Entre " + RD.money(act.amount.min) + " et " + RD.money(act.amount.max) + "."));
      }
      box.appendChild(h("button.btn.small.light", { type: "button", on: { click: clear } }, "Annuler cette action"));
    }
    return box;
  }

  // ---------- la vie en prison ----------
  function cellPanel(st) {
    const Cc = st.agenda.cell;
    const sel = (S().ui.cell = S().ui.cell || {});
    const box = h("div.gestbox", { style: { marginBottom: "12px" } });
    box.appendChild(h("h4.sec", "🔒 Depuis ma cellule", infoBtn("La vie en prison", "Tu ne peux pas parler aux autres joueurs, mais ta partie continue. Chaque année, tu peux faire une chose dans chacune des rubriques ci-dessous, en plus de ton projet et de ton option de métier. Les actions secrètes coûtent de l'argent sale ou propre.")));
    const bits = [h("span.pill", Cc.name + " (" + Cc.country + ")"), h("span.pill", "Statut " + Cc.status)];
    if (Cc.phone) bits.push(h("span.pill", "📱 Portable caché"));
    if (Cc.vip) bits.push(h("span.pill", "🛋️ Quartier aménagé"));
    if (Cc.iso) bits.push(h("span.pill", "🔇 Isolement"));
    box.appendChild(h("div.row", { style: { flexWrap: "wrap", gap: "6px" } }, bits));
    box.appendChild(h("p.small.muted", Cc.info + (Cc.next ? " Prochain statut " + Cc.next + "." : "")));
    if (Cc.aff && Cc.aff.some((x) => x.lvl)) box.appendChild(h("p.small", "🕶️ " + Cc.aff.filter((x) => x.lvl).map((x) => x.ic + " " + x.l + " niveau " + x.lvl).join(" · ")));
    if (Cc.atl) box.appendChild(h("p.small", Cc.atl.ic + " " + Cc.atl.l + " niveau " + Cc.atl.lvl + ", " + Cc.atl.form + " formation" + (Cc.atl.form > 1 ? "s" : "") + ", " + RD.money(Cc.atl.made) + " gagnés depuis le début."));
    if (Cc.mgr) box.appendChild(h("p.small", "🗂️ Gérant de confiance " + Cc.mgr.name + ", " + Cc.mgr.word + "."));
    if (Cc.lt) box.appendChild(h("p.small", "🕴️ Ton lieutenant est " + Cc.lt.word + "."));
    if (!Cc.slots.length) box.appendChild(h("p.softnote", Cc.iso ? "Tu es à l'isolement cette année, aucune action possible." : "Rien à faire pour l'instant. Choisis une option de métier de détention pour ouvrir de nouvelles possibilités."));
    Cc.slots.forEach((sl) => {
      box.appendChild(h("div.catname", sl.ic + " " + sl.l));
      box.appendChild(h("p.small.muted", sl.d));
      box.appendChild(h("div.kinds", [h("button.opt" + (!sel[sl.slot] ? ".sel" : ""), { type: "button", on: { click: () => { RD.play("select"); delete sel[sl.slot]; RD.render(); } } }, h("div.t", "🚫 Rien cette année"))].concat(sl.acts.map((a) =>
        h("button.opt" + (sel[sl.slot] === a.id ? ".sel" : ""), { type: "button", title: a.d, disabled: !a.can, on: { click: () => { if (!a.can) return; RD.play("select"); sel[sl.slot] = a.id; RD.render(); } } },
          h("div.t", a.ic + " " + a.l), h("span.pill", { style: { fontSize: ".65rem" } }, a.cost ? RD.money(a.cost) + (a.ill ? " en liquide" : "") : "gratuit"))))));
      const cur = sl.acts.find((a) => a.id === sel[sl.slot]); if (cur) box.appendChild(h("p.small", cur.d));
    });
    return box;
  }

  function moneyTab(st) {
    const m = st.me, F = st.agenda.finance;
    const body = h("div");
    body.appendChild(h("div.bignums",
      h("div.bn", h("span", "Disponible"), h("b", RD.money(m.cash))),
      h("div.bn" + (m.debt > 0 ? ".neg" : ""), h("span", "Dettes"), h("b", RD.money(m.debt))),
      h("div.bn", h("span", "Patrimoine"), h("b", RD.money(m.net)))));
    if (F.cache && F.cache.dirty > 0) body.appendChild(h("p.softnote", "🧺 " + RD.money(F.cache.dirty) + " d'argent sale en réserve. Il est blanchi tout seul chaque année, avec des frais.", infoBtn("Argent sale", "Rien à faire de ton côté. Chaque année, l'argent sale passe par des circuits propres, avec des frais, sans risque supplémentaire pour toi. Tu peux aussi en dépenser une petite partie directement pour des achats normaux.")));
    if (st.agenda.cell) body.appendChild(cellPanel(st));
    { const ec = excCard(st, "argent"); if (ec) body.appendChild(ec); }
    // placer
    const kinds = F.kinds;
    const retTxt = (k) => "Gain moyen " + pct(k.rate) + " par an. Plus le risque est grand, plus le gain moyen est grand, mais les années sont très inégales." + (k.risk > 0 ? " Environ " + k.loss + " année" + (k.loss > 1 ? "s" : "") + " sur 10 " + (k.loss > 1 ? "sont perdantes" : "est perdante") + ". Une année sur dix, tu perds " + (k.worst < 0 ? "plus de " + Math.abs(k.worst) + " %" : "moins de " + Math.abs(k.worst) + " % de gain") + ", et une autre sur dix, tu gagnes plus de " + k.best + " %." : "");
    const kindId = val("fin.kind", "livret");
    const cur = kinds.find((k) => k.id === kindId) || kinds[0];
    body.appendChild(h("h4.sec", "Placer de l'argent"));
    body.appendChild(h("div.kindtiles", kinds.map((k) => h("button.ktile" + (k.id === cur.id ? ".sel" : ""), { type: "button", on: { click: () => { RD.play("select"); setVal("fin.kind", k.id); RD.render(); } } },
      infoBtn(k.l, (k.d ? k.d + " " : "") + retTxt(k)),
      h("span.ti", k.ic), h("span.tt", k.l), h("span.riskmeter.r" + k.risk, [0, 1, 2, 3, 4].map((i) => h("i" + (i < k.risk ? ".on" : "")))), h("span.rate", pct(k.rate))))));
    const amt = numInput("fin.amount", "", { min: 100, step: 100, placeholder: "Montant" });
    const quick = (f) => h("button.btn.small.light", { type: "button", on: { click: () => { setVal("fin.amount", String(Math.floor(m.cash * f))); RD.render(); } } }, f === 1 ? "Tout" : Math.round(f * 100) + " %");
    body.appendChild(h("div.row.invest", h("div.grow", amt), quick(0.25), quick(0.5), quick(1), h("button.btn.small", { type: "button", on: { click: () => { RD.play("coin"); emit("game:finance", { op: "invest", kind: cur.id, amount: Number(val("fin.amount", 0)) || 0 }); setVal("fin.amount", ""); } } }, "Placer")));
    body.appendChild(h("p.hint", RISK_NAME[cur.risk] + " · gain moyen " + pct(cur.rate) + " par an"));
    if (cur.risk > 0) body.appendChild(h("p.small.muted", retTxt(cur)));
    // mes placements
    const pools = m.assets.filter((a) => a.pool);
    const goods = m.assets.filter((a) => !a.pool && !a.venture);
    const vents = m.assets.filter((a) => a.venture);
    if (pools.length || goods.length || vents.length) body.appendChild(h("h4.sec", "Ce que je possède"));
    pools.forEach((a) => {
      const wd = numInput("wd." + a.id, "", { min: 0, placeholder: "tout", style: { maxWidth: "110px" } });
      body.appendChild(h("div.own", h("span.oi", a.ic), h("div.on", h("b", a.name), h("span.os", RD.money(a.value))), wd, h("button.btn.small.light", { type: "button", on: { click: () => { RD.play("coin"); emit("game:finance", { op: "withdraw", id: a.id, amount: Number(val("wd." + a.id, 0)) || 0 }); setVal("wd." + a.id, ""); } } }, "Retirer")));
    });
    const SOCS = (st.agenda && st.agenda.societes) || [];
    const hasCo = (a) => a.co && SOCS.find((c) => c.co === a.co);
    goods.forEach((a) => {
      const co = hasCo(a), chosen = val("co.id", "") === a.co ? val("co.act", "") : "";
      body.appendChild(h("div.own", h("span.oi", a.ic), h("div.on", h("b", a.name), h("span.os", RD.money(a.value) + (a.income ? " · rapporte " + RD.money(a.income) + " par an" : ""))),
        co ? h("button.btn.small" + (S().ui.coOpen === a.co ? "" : ".light"), { type: "button", title: "Actions possibles pour cette société cette année", on: { click: () => { RD.play("click"); S().ui.coOpen = S().ui.coOpen === a.co ? null : a.co; RD.render(); } } }, "⚙ Actions" + (chosen ? " ✓" : "")) : null,
        a.sellable && !a.co && !a.onAuction && a.value >= 50000 ? h("button.btn.small.light", { type: "button", title: "Mettre en vente aux enchères devant tout le monde. Possible à partir de 50 000 €.", on: { click: () => { if (confirm("Mettre " + a.name + " aux enchères ? Tous les joueurs pourront miser en direct. 5 % de frais sur le prix final.")) { RD.play("coin"); emit("game:finance", { op: "auction", id: a.id }); } } } }, "Aux enchères") : null,
        a.onAuction ? h("span.pill", "Aux enchères") : null,
        a.sellable ? h("button.btn.small.light", { type: "button", on: { click: () => { if (confirm("Vendre " + a.name + " pour " + RD.money(a.value * 0.9) + " (10 % de frais) ?")) { RD.play("coin"); emit("game:finance", { op: "sell", id: a.id }); } } } }, "Vendre") : null));
      if (co && S().ui.coOpen === a.co) body.appendChild(coPanel(co));
    });
    const GEST = (st.agenda && st.agenda.gestion) || [];
    const gestPick = (S().ui.gest = S().ui.gest || {});
    vents.forEach((a) => {
      const V = a.venture, ge = GEST.find((x) => x.asset === a.id), last = V.last === null || V.last === undefined ? "pas encore de bilan" : (V.last >= 0 ? "bénéfice " : "perte ") + RD.money(Math.abs(V.last));
      const lines = [V.catL + (V.city ? " à " + V.city : "") + ", acheté à " + V.since + " ans.", "Valeur actuelle " + RD.money(a.value) + " pour " + RD.money(a.cost) + " investis.", "Dernière année, " + last + "."];
      if (V.canDrill) lines.push(V.producing ? "Cette concession produit déjà." : "Une campagne de forage coûte 25 % de la valeur. Si tu as assez d'argent disponible, elle est payée comptant, sans aucune dette. Sinon, 30 % sont payés tout de suite et le reste est emprunté. Environ une chance sur cinq de trouver de quoi produire, sinon la dépense est perdue et la dette éventuelle reste à ta charge. Une campagne tous les trois ans au plus.");
      const dr = V.canDrill && !V.producing ? h("button.btn.small", { type: "button", on: { click: () => { const cost = Math.round(a.value * 0.25), comptant = m.cash >= cost, down = comptant ? cost : Math.round(cost * 0.3); if (confirm("Lancer une campagne ? Coût " + RD.money(cost) + (comptant ? ", payés comptant sur ton argent disponible, sans emprunt." : ", dont " + RD.money(down) + " payés maintenant et " + RD.money(cost - down) + " empruntés.") + " Environ une chance sur cinq de réussir.")) { RD.play("coin"); emit("game:finance", { op: "drill", id: a.id }); } } } }, "Forage") : null;
      const gOn = gestPick[a.id] && ge && ge.acts.some((x) => x.id === gestPick[a.id]);
      body.appendChild(h("div.own", h("span.oi", a.ic), h("div.on", h("b", a.name, infoBtn(a.name, V.info || "", lines)), h("span.os", RD.money(a.value) + " · " + last)), dr,
        ge ? h("button.btn.small" + (S().ui.gestOpen === a.id ? "" : ".light"), { type: "button", title: "Quatre idées pour gérer ce bien cette année, aucune ne marche à coup sûr", on: { click: () => { RD.play("click"); S().ui.gestOpen = S().ui.gestOpen === a.id ? null : a.id; RD.render(); } } }, "⚙ Gérer" + (gOn ? " ✓" : "")) : null,
        h("button.btn.small.light", { type: "button", on: { click: () => { if (confirm("Vendre " + a.name + " pour environ " + RD.money(a.value * 0.88) + " ?")) { RD.play("coin"); emit("game:finance", { op: "venturesell", id: a.id }); } } } }, "Vendre")));
      if (ge && S().ui.gestOpen === a.id) {
        const box = h("div.gestbox", h("p.small", "Une seule idée par bien et par année. Aucune ne marche à coup sûr, certaines sont prudentes et d'autres sont de vrais paris. Ton choix part avec ta validation de l'année."));
        box.appendChild(h("div.kinds", [h("button.opt" + (!gOn ? ".sel" : ""), { type: "button", on: { click: () => { delete gestPick[a.id]; RD.render(); } } }, h("div.t", "🚫 Rien cette année"))].concat(ge.acts.map((x) =>
          h("button.opt" + (gestPick[a.id] === x.id ? ".sel" : ""), { type: "button", title: x.d, on: { click: () => { RD.play("select"); gestPick[a.id] = x.id; RD.render(); } } },
            h("div.t", x.ic + " " + x.l), h("span.pill", { style: { fontSize: ".65rem" } }, x.cost ? RD.money(x.cost) : "gratuit"))))));
        const sx = ge.acts.find((x) => x.id === gestPick[a.id]); if (sx) box.appendChild(h("p.small", sx.d));
        body.appendChild(box);
      }
    });
    // offres de placements concrets
    if (F.place) {
      const P = F.place;
      if (P.bankrupt) body.appendChild(h("p.softnote", "🏚️ Faillite personnelle jusqu'à tes " + P.bankrupt.until + " ans. Pas d'achat ni d'emprunt, 30 % de ton salaire part chez les créanciers."));
      else if (P.offers.length) {
        const CATL = { commerce: "🏪 Commerces", terres: "🌲 Forêts", collection: "🗝️ Collections", club: "🏟️ Clubs de sport", ressource: "⛏️ Mines et pétrole" };
        body.appendChild(h("h4.sec", "À saisir cette année", infoBtn("Placements concrets", "Les offres changent chaque année et s'adaptent à ta fortune. Certains achats peuvent se faire à crédit, avec 30 % d'apport et le reste en dette. La gestion est confiée à un gérant honnête, qui prend sa part des profits.")));
        const cred = !!val("pl.credit", false);
        if (P.offers.some((o) => o.credit)) body.appendChild(h("label.checkline", h("input", { type: "checkbox", checked: cred, on: { change: (e) => { setVal("pl.credit", e.target.checked); } } }), " Acheter à crédit quand c'est possible"));
        const groups = {}; P.offers.forEach((o) => { (groups[o.cat] = groups[o.cat] || []).push(o); });
        Object.keys(groups).forEach((cat) => {
          body.appendChild(h("div.catname", CATL[cat] || cat));
          body.appendChild(h("div.offercards", groups[cat].map((o) => h("div.ocard", h("div.oci", o.ic),
            h("div.occ", h("b", nice(o.name), infoBtn(nice(o.name), o.d || "", [o.m ? "Rendement visé environ " + Math.round(o.m * 100) + " % par an" : "", o.risk ? "Risque de gros pépin " + Math.round(o.risk * 100) + " % par an" : "", o.credit ? "Achat à crédit possible, 30 % d'apport" : ""].filter(Boolean))), h("span.os", RD.money(o.cost))),
            h("button.btn.small", { type: "button", on: { click: () => { RD.play("coin"); emit("game:finance", { op: "venture", oid: o.oid, credit: !!(val("pl.credit", false) && o.credit) }); } } }, "Acheter")))));
        });
      }
    }
    if (m.debt > 0) {
      body.appendChild(h("h4.sec", "Rembourser une dette"));
      body.appendChild(h("div.row", h("div.grow", numInput("fin.repay", String(Math.min(Math.floor(m.cash), m.debt)), { min: 1, step: 100 })), h("button.btn.small", { type: "button", on: { click: () => { RD.play("coin"); emit("game:finance", { op: "repay", amount: Number(val("fin.repay", Math.min(Math.floor(m.cash), m.debt))) || 0 }); } } }, "Rembourser")));
    }
    const others = st.players.filter((p) => p.alive && !p.you);
    if (F.canInherit && others.length) {
      body.appendChild(h("h4.sec", "Mon héritier", infoBtn("Héritage", "À ta mort, 30 % de ta fortune ira à ton héritier, ou 40 % à ton conjoint si tu es marié.")));
      body.appendChild(sel("fin.heir", [["", "Personne"]].concat(others.map((p) => [String(p.seat), p.name])), m.heir === null || m.heir === undefined ? "" : String(m.heir), () => emit("game:finance", { op: "heir", seat: val("fin.heir", "") })));
    }
    return body;
  }

  // ---------- assemblage ----------
  RD.agendaView = function (st) {
    const A = st.agenda, m = st.me, ui = S().ui;
    if (ui.round !== st.round) { ui.round = st.round; setVal("project", ""); setVal("pro", ""); ui.atab = "vie"; ui.gest = {}; ui.cell = {}; ui.exc = null; ui.gestOpen = null; setVal("soc.kind", ""); setVal("soc.amount", ""); setVal("proche.npc", ""); setVal("proche.act", ""); setVal("co.id", ""); setVal("co.act", ""); setVal("co.amount", ""); S().ui.coOpen = null; ui.procheOpen = null; ui.sPlayer = null; ui.drawer = null; }
    if (A.ready) {
      const pending = st.players.filter((p) => p.alive && !p.ready).map((p) => p.name);
      return waitCard("Ton année est prête", pending.length ? "On attend " + pending.join(", ") + "." : "Tout le monde est prêt.");
    }
    const five = U.five();
    const buildPlan = () => {
      const plan = { project: val("project", "") || "routine", pro: (A.pro && A.pro.options.some((o) => o.id === val("pro", ""))) ? val("pro", "") : null };
      const kind = val("soc.kind", "");
      const defA = (A.social.actions || []).find((a) => a.id === kind);
      if (kind && defA) plan.social = { kind, target: Number(val("soc.target", defA.targets[0].seat)), amount: Number(val("soc.amount", 0)), rate: Number(val("soc.rate", 8)), years: Number(val("soc.years", 3)), tier: val("soc.tier", "petit"), game: val("soc.game", "") || (defA.targets[0].games || [])[0] };
      const pn = val("proche.npc", ""), pa = val("proche.act", "");
      if (pn && pa) plan.proche = { npc: pn, act: pa };
      const cid = val("co.id", ""), cact = val("co.act", "");
      if (cid && cact && ((A.societes || []).find((c) => c.co === cid) || { acts: [] }).acts.some((x) => x.id === cact)) plan.company = { co: cid, act: cact, amount: Number(val("co.amount", 0)) || 0 };
      const gp = S().ui.gest || {};
      const gl = (A.gestion || []).filter((x) => gp[x.asset] && x.acts.some((y) => y.id === gp[x.asset])).map((x) => ({ asset: x.asset, act: gp[x.asset] }));
      if (gl.length) plan.gestion = gl;
      if (ui.exc && (A.exc || []).some((o) => o.id === ui.exc.id)) plan.exc = ui.exc;
      if (A.cell) { const cs = S().ui.cell || {}; const ids = Object.keys(cs).map((k) => cs[k]).filter((id) => id && A.cell.slots.some((sl) => sl.acts.some((a) => a.id === id))); if (ids.length) plan.cell = ids; }
      if (five) plan.cap = val("cap", A.cap || "carriere");
      return plan;
    };
    const submit = () => { const plan = buildPlan(); RD.play("year"); U.draft.sent = JSON.stringify(plan); emit("game:agenda", plan); };
    U.draft.build = buildPlan; U.draft.round = st.round;
    U.pushDraft();
    const hasPro = !!(A.pro && (A.pro.options.length || m.job)) || (A.exc || []).some((o) => o.tab === "pro");
    const hasRel = !!((A.proches && A.proches.length) || st.players.some((p) => p.alive && !p.you)) || (A.exc || []).some((o) => o.tab === "rel");
    
    const kind = val("soc.kind", ""), pn = val("proche.npc", ""), pa = val("proche.act", "");
    const tabs = [["vie", "🎲", "Ma vie", !!val("project", "")]];
    if (hasPro) tabs.push(["pro", "💼", "Mon métier", !!val("pro", "")]);
    if (hasRel) tabs.push(["rel", "🤝", "Relations", !!kind || !!(pn && pa)]);
    tabs.push(["argent", "💰", "Argent", Object.keys(S().ui.cell || {}).length > 0]);
    if (!ui.atab || !tabs.some((t) => t[0] === ui.atab)) ui.atab = "vie";
    const warBar = st.world && st.world.war ? h("p.small", { style: { background: "#fdecea", border: "1px solid #e5b4ad", borderRadius: "10px", padding: "6px 10px", margin: "0 0 8px" } }, "⚔️ La guerre déclarée par " + st.world.war.by + " dure encore environ " + st.world.war.left + " an" + (st.world.war.left > 1 ? "s" : "") + ". Les marchés sont secoués, les matières premières montent, le moral baisse.") : null;
    const bar = h("div.atabs2", tabs.map(([k, ic, l, done]) => h("button" + (ui.atab === k ? ".sel" : ""), { type: "button", on: { click: () => { RD.play("click"); ui.atab = k; RD.render(); } } },
      h("span.ai", ic), h("span.al", l), done ? h("span.ad", "✔") : null)));
    const body = ui.atab === "pro" && hasPro ? proTab(st) : ui.atab === "rel" && hasRel ? relTab(st) : ui.atab === "argent" ? moneyTab(st) : lifeTab(st);
    // récapitulatif des choix de l'année
    const picks = [];
    const proj = A.projects.find((p) => p.id === val("project", ""));
    if (proj) picks.push(proj.ic + " " + proj.l);
    const po = A.pro && A.pro.options.find((o) => o.id === val("pro", ""));
    if (po) picks.push(po.ic + " " + po.l);
    if (pn && pa) { const o = (A.proches || []).find((x) => x.npc === pn); const a = o && o.acts.find((x) => x.id === pa); if (a) picks.push("💬 " + a.l + " avec " + o.name); }
    const sa = (A.social.actions || []).find((a) => a.id === kind);
    if (sa) picks.push(sa.ic + " " + sa.l);
    if (ui.exc) { const eo = (A.exc || []).find((o) => o.id === ui.exc.id); if (eo) picks.push("✨ " + eo.l); }
    if (A.cell) { const cs = S().ui.cell || {}; A.cell.slots.forEach((sl) => { const a = sl.acts.find((x) => x.id === cs[sl.slot]); if (a) picks.push(a.ic + " " + a.l); }); }
    { const gp = S().ui.gest || {}; (A.gestion || []).forEach((x) => { const y = gp[x.asset] && x.acts.find((q) => q.id === gp[x.asset]); if (y) picks.push(y.ic + " " + y.l + " pour " + x.name); }); }
    { const cid = val("co.id", ""), cact = val("co.act", ""); const so = (A.societes || []).find((c) => c.co === cid); const xa = so && so.acts.find((x) => x.id === cact); if (xa) picks.push(xa.ic + " " + xa.l + " pour " + so.name); }
    return h("div.card.agenda",
      h("div.agenda-head", h("div", h("div.kicker", "Année " + (st.round + 1) + " · " + m.age + " ans"), h("h2", five ? "Ton cap pour deux ans" : "Ton année")),
        infoBtn("Comment jouer", "Choisis une idée de vie, éventuellement une option de métier, une action avec un proche ou un autre joueur, puis valide. Tout est facultatif. Si tu ne choisis rien, l'année se déroule tranquillement. Les propositions changent chaque année et s'adaptent à ta vie." + (five ? " Les deux années se jouent selon l'orientation choisie ci-dessous." : ""))),
      five ? h("div.capline", [["carriere", "💼", "Carrière"], ["argent", "💰", "Argent"], ["amour", "💞", "Amour"], ["aventure", "🧭", "Aventure"], ["calme", "🌿", "Calme"]].map(([k, ic, l]) => h("button" + (val("cap", A.cap || "carriere") === k ? ".sel" : ""), { type: "button", on: { click: () => { RD.play("select"); setVal("cap", k); RD.render(); } } }, ic + " " + l))) : null,
      m.prison ? h("p.softnote", "⛓️ Tu es en prison. Les projets sont limités à la vie derrière les barreaux.") : null,
      st.deadline ? RD.timerBar(st.deadline, 45000) : null,
      // première année seulement, d'où tu viens et ce que ton don change
      m.birth ? h("div.birth", h("p", h("span.bi", m.birth.ic), h("span", h("b", "Tu nais dans " + m.birth.lab + ", avec " + RD.money(m.birth.cash) + ". "), m.birth.text)), m.birth.gift ? h("p", h("span.bi", m.birth.gift.ic), h("span", h("b", "Ton don, " + m.birth.gift.l + ". "), m.birth.gift.short)) : null) : null,
      warBar, bar, h("div.tabbody", body),
      h("div.validate", picks.length ? h("div.picks", picks.map((p) => h("span.pick", p))) : h("div.picks.muted", "Rien de choisi, une année tranquille."), h("button.btn.big", { type: "button", on: { click: submit } }, "Valider mon année")));
  };
})();
