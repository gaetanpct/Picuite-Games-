// Accueil, salon, création du personnage et réglages
(function () {
  const RD = window.RD;
  const { h, clear, $ } = RD;
  const S = () => RD.S;

  function val(k, d) { const v = S().ui.vals[k]; return v === undefined ? d : v; }
  function bindInput(k, node, onChange) {
    node.dataset.k = k;
    node.addEventListener("input", () => { S().ui.vals[k] = node.value; onChange && onChange(node.value); });
    return node;
  }

  function topbar(right) {
    return h("div.topbar", h("div.in",
      h("div.logo", "RICHISSIME", h("small", "DESTINY")),
      h("div.grow"), right));
  }

  // ======================================================
  // ACCUEIL
  // ======================================================
  RD.renderHome = function (root) {
    clear(root);
    const nameDef = RD.store.get("name", "");
    const nameIn = bindInput("home.name", h("input", { type: "text", maxlength: 16, placeholder: "Ton prénom", value: val("home.name", nameDef), autocomplete: "nickname" }));
    const codeIn = bindInput("home.code", h("input", { type: "text", maxlength: 4, placeholder: "ABCD", value: val("home.code", S().ui.joinCode || ""), style: { textTransform: "uppercase", letterSpacing: ".3em", textAlign: "center", fontWeight: 700 }, autocapitalize: "characters" }));
    const resumeIn = bindInput("home.resume", h("input", { type: "text", maxlength: 5, placeholder: "K7M2Q", value: val("home.resume", ""), style: { textTransform: "uppercase", letterSpacing: ".3em", textAlign: "center", fontWeight: 700 }, autocapitalize: "characters" }));
    const goResume = () => {
      const c = resumeIn.value.trim().toUpperCase();
      if (c.length !== 5) { RD.toast("Le code de reprise fait 5 caractères.", "error"); resumeIn.focus(); return; }
      RD.play("select");
      RD.emit("room:resume", { code: c, token: S().token || RD.store.get("token", "") || undefined });
    };
    const go = (ev) => {
      const nm = nameIn.value.trim();
      if (!nm) { RD.toast("Dis-nous comment tu t'appelles !", "error"); nameIn.focus(); return; }
      RD.store.set("name", nm);
      RD.play("select");
      if (ev === "room:create") RD.emit("room:create", { name: nm, token: S().token || undefined });
      else {
        const c = codeIn.value.trim().toUpperCase();
        if (c.length !== 4) { RD.toast("Le code du salon fait 4 lettres.", "error"); codeIn.focus(); return; }
        RD.emit("room:join", { code: c, name: nm, token: undefined });
      }
    };
    root.appendChild(h("div.screen",
      h("div.wrap",
        h("div.hero",
          h("div.coins", "💰 🎩 💎"),
          h("div.ribbon", "1 à 6 joueurs en ligne, ou tout seul"),
          h("h1", "Richissime ", h("span", "Destiny")),
          h("p.tag", "Vis une vie entière, une année à la fois, du CP jusqu'à la tombe. Les choix, les rencontres, les catastrophes, les coups de chance. À la fin, tout le monde note la vie de chacun, et la meilleure moyenne gagne.")),
        h("div.home-grid",
          h("div.card",
            h("h3", "Créer une partie"),
            h("p.muted.small", "Tu seras l'hôte. Tu pourras régler la partie, inviter jusqu'à 5 amis, ajouter des joueurs automatiques ou jouer tout seul."),
            h("label.field", "Ton prénom"), nameIn,
            h("div", { style: { marginTop: "14px" } }, h("button.btn.big", { on: { click: () => go("room:create") } }, "Créer le salon"))),
          h("div.card",
            h("h3", "Rejoindre des amis"),
            h("p.muted.small", "Demande le code à quatre lettres à l'hôte, ou ouvre directement son lien d'invitation."),
            h("label.field", "Code du salon"), codeIn,
            h("div", { style: { marginTop: "14px" } }, h("button.btn.navy.big", { on: { click: () => go("room:join") } }, "Rejoindre"))),
          h("div.card",
            h("h3", "Partie déjà commencée"),
            h("p.muted.small", "Tu as été exclu, tu as quitté la partie ou tu veux la rejoindre en route ? Demande le code de reprise à cinq caractères, il se trouve dans la partie sur le bouton 🔑 en haut."),
            h("label.field", "Code de reprise"), resumeIn,
            h("div", { style: { marginTop: "14px" } }, h("button.btn.big", { on: { click: () => goResume() } }, "Reprendre une partie")))),
        h("div.howto",
          [["1", "Une classe, des destins", "Tout le monde entre dans la même classe à 8 ans. Famille et don de naissance peuvent être tirés au sort."],
           ["2", "Une année par tour", "Chaque année, tu choisis un projet de vie, tu gères ton argent, puis tu vis tes événements."],
           ["3", "Des choix qui comptent", "Études, métier, amour, famille, magouilles. Chaque décision laisse des traces."],
           ["4", "Entre joueurs", "Prêts, mariages, sociétés, coups bas, enchères, braquages. Qui coopère, qui trahit ?"],
           ["5", "Tous mortels, puis le vote", "On meurt chacun son tour. Ensuite chaque vie défile et les joueurs la notent. La meilleure moyenne gagne."]]
            .map(([n, t, d]) => h("div.card.flat", h("div.n", n), h("h4", t), h("p.small", d)))),
        h("div.footer", S().meta ? S().meta.scenes + " scènes de vie, des centaines de rebondissements, aucune partie identique." : ""))));
  };

  // ======================================================
  // SALON
  // ======================================================
  const PRESETS = [
    { id: "perso", ic: "🛠️", l: "Personnalisé", d: "Tu règles tout toi-même, juste en dessous. C'est le mode de départ." },
    { id: "classique", ic: "🎩", l: "Classique", d: "Une année à la fois, un départ moyen, la vie telle qu'elle vient.", s: { pace: "annuel", startClass: "moyenne", danger: "normal", giftMode: "choix", lifeChoices: "4", proChoices: "5", socialChoices: "5", social: "normal", aiStyle: "piquant", ending: "vote", ageCap: "none" } },
    { id: "express", ic: "⚡", l: "Express", d: "Deux ans par deux ans, moins de choix, une partie bien plus courte.", s: { pace: "biennal", startClass: "moyenne", danger: "normal", giftMode: "choix", lifeChoices: "3", proChoices: "3", socialChoices: "3", social: "peu", aiStyle: "piquant", ending: "vote", ageCap: "70" } },
    { id: "chaos", ic: "🎲", l: "Chaos", d: "Départ, don et dangers tirés au sort. Ce n'est pas équitable, c'est le but.", s: { pace: "annuel", startClass: "chaos", danger: "chaos", giftMode: "chaos", lifeChoices: "5", proChoices: "5", socialChoices: "8", social: "frequent", aiStyle: "enfer", ending: "vote", ageCap: "none" } },
  ];

  function settingsPanel(room, isHost) {
    const cur = room.settings;
    const box = h("div");
    const now = cur.preset || "perso";
    box.appendChild(h("div.presets", PRESETS.map((x) => h("button.preset" + (now === x.id ? ".sel" : ""), { type: "button", disabled: !isHost, on: { click: () => { RD.play("select"); RD.emit("room:settings", { settings: Object.assign({ preset: x.id }, x.s || {}) }); } } },
      h("span.pi", x.ic), h("b", x.l), h("span.pd", x.d)))));
    if (!isHost) box.appendChild(h("p.small.muted", "Seul l'hôte peut changer les réglages."));
    box.appendChild(h("h4.sec", { style: { marginTop: "16px" } }, now === "perso" ? "Tes réglages" : "Les réglages de ce mode", h("span.small.muted", { style: { marginLeft: "8px", fontWeight: 400 } }, now === "perso" ? "" : "Modifier un réglage te passe en mode Personnalisé.")));
    const change = (patch) => RD.emit("room:settings", { settings: Object.assign({ preset: "perso" }, patch) });
    S().meta.schema.forEach((cat) => {
      const c = h("div.setcat", h("h4", cat.category));
      cat.items.forEach((it) => {
        const row = h("div.setting", h("div.lab", it.label, RD.infoBtn ? RD.infoBtn(it.label, it.info, it.type === "bool" || it.type === "range" ? [] : it.options.map((o) => o.icon + " " + o.label + " (" + o.desc + ")")) : null));
        if (it.type === "bool") {
          const on = !!cur[it.id];
          row.appendChild(h("div.switch",
            h("button" + (on ? ".on" : ""), { type: "button", disabled: !isHost, "aria-pressed": on, "aria-label": it.label, on: { click: () => { RD.play("click"); change({ [it.id]: !on }); } } }),
            h("span.small", on ? "Activé" : "Désactivé")));
        } else if (it.type === "range") {
          const idx = Math.max(0, it.stops.indexOf(String(cur[it.id])));
          const fr = (x) => String(Math.round(Number(x) * 100) / 100).replace(".", ",");
          const WORDS = ["Très rares", "Rares", "Rares, réglage de départ", "Un peu plus souvent", "Assez fréquentes", "Fréquentes", "Très fréquentes", "Presque à chaque vie", "Plusieurs par partie"];
          const nb = (room.players || []).length || 1;
          const hum = (room.players || []).filter((q) => !q.bot).length || 1;
          const show = (k) => {
            const v = Number(it.stops[k]);
            return { big: fr(v), word: WORDS[k] || "", robot: fr(v / 1.6), all: fr(Math.round((v * hum + (v / 1.6) * (nb - hum)) * 10) / 10) };
          };
          const f0 = show(idx);
          const big = h("b", f0.big), word = h("span.small", " " + f0.word);
          const line1 = h("div.small", "Un vrai joueur en vit en moyenne ", h("b", f0.big), " par partie.");
          const line2 = h("div.small.muted", "Un robot en vit un peu moins, ", f0.robot, " par partie.");
          const line3 = h("div.small.muted", "Pour ce salon, environ ", f0.all, " au total.");
          const lab = h("div.rangeval", big, word);
          const inp = h("input", { type: "range", min: 0, max: it.stops.length - 1, step: 1, value: idx, disabled: !isHost, "aria-label": it.label,
            on: { input: (ev) => { const z = show(Number(ev.target.value)); big.textContent = z.big; word.textContent = " " + (WORDS[Number(ev.target.value)] || ""); line1.replaceChildren("Un vrai joueur en vit en moyenne ", h("b", z.big), " par partie."); line2.textContent = "Un robot en vit un peu moins, " + z.robot + " par partie."; line3.textContent = "Pour ce salon, environ " + z.all + " au total."; },
              change: (ev) => { RD.play("click"); change({ [it.id]: it.stops[Number(ev.target.value)] }); } } });
          row.appendChild(h("div.rangebox", lab, inp,
            h("div.rangeends", h("span.small.muted", "Rares " + fr(it.stops[0])), h("span.small.muted", "Fréquentes " + fr(it.stops[it.stops.length - 1]))), line1, line2, line3));
        } else {
          row.appendChild(h("div.opts.compact", it.options.map((o) =>
            h("button.opt" + (String(cur[it.id]) === o.value ? ".sel" : ""), { type: "button", title: o.desc, disabled: !isHost, on: { click: () => { RD.play("click"); change({ [it.id]: o.value }); } } },
              h("div.t", o.icon + " " + o.label)))));
        }
        c.appendChild(row);
      });
      box.appendChild(c);
    });
    return box;
  }

  function charCard(me) {
    const meta = S().meta;
    const nameIn = bindInput("char.name", h("input", { type: "text", maxlength: 16, value: val("char.name", me.name) }), (v) => {
      clearTimeout(RD._nameT); RD._nameT = setTimeout(() => { RD.store.set("name", v.trim()); RD.emit("room:char", { name: v }); }, 350);
    });
    const av = me.avatar;
    return h("div.card",
      h("div.row", RD.avatar(av, 64), h("div.grow", h("h3", { style: { margin: 0 } }, "Ton personnage"), h("div.small.muted", "Tu vivras sa vie, de l'enfance à la mort."))),
      h("label.field", "Prénom"), nameIn,
      h("label.field", "Tu es"),
      h("div.seg", ["f", "m"].map((g) => h("button" + (me.gender === g ? ".sel" : ""), { type: "button", on: { click: () => RD.emit("room:char", { gender: g }) } }, g === "f" ? "Une fille" : "Un garçon"))),
      h("label.field", "Accessoire"),
      h("div.accgrid", meta.accessories.map((a) => h("button" + (av.acc === a ? ".sel" : ""), { type: "button", "aria-label": "accessoire " + a, on: { click: () => RD.emit("room:char", { avatar: { acc: a, color: av.color } }) } }, a))),
      h("label.field", "Couleur"),
      h("div.swatches", meta.colors.map((c) => h("button" + (av.color === c ? ".sel" : ""), { type: "button", "aria-label": "couleur", style: { background: c }, on: { click: () => RD.emit("room:char", { avatar: { acc: av.acc, color: c } }) } }))),
      h("label.field", "Ton don de naissance"),
      S().room && S().room.settings.giftMode === "chaos" ? h("p.small.muted", "🎲 L'hôte a choisi de tirer les dons au sort. Le tien sera une surprise à la naissance.") : null,
      h("div.giftgrid", { style: S().room && S().room.settings.giftMode === "chaos" ? { opacity: ".4", pointerEvents: "none" } : {} }, meta.gifts.map((g) => h("button.gift" + (me.gift === g.id ? ".sel" : ""), { type: "button", title: g.d, on: { click: () => { RD.play("select"); RD.emit("room:char", { gift: g.id }); } } }, h("b", g.ic + " " + g.l), h("span", g.short || g.d)))),
      null);
  }

  RD.renderLobby = function (root) {
    const room = S().room;
    const me = room.players.find((p) => p.you);
    const isHost = me && room.hostId === me.id;
    clear(root);
    const link = location.origin + location.pathname + "?room=" + room.code;
    const copy = () => { try { navigator.clipboard.writeText(link); RD.toast("Lien d'invitation copié !", "info"); } catch (e) { RD.toast(link, "info"); } };
    const plist = h("div.plist", room.players.map((p) => h("div.prow" + (p.you ? ".you" : ""),
      RD.avatar(p.avatar, 38),
      h("div.nm", p.name, p.bot ? h("span.pill.navy", { style: { marginLeft: "6px" } }, "auto") : null, room.hostId === p.id ? h("span.pill.gold", { style: { marginLeft: "6px" } }, "hôte") : null),
      p.bot ? null : h("span", { title: p.connected ? "connecté" : "déconnecté" }, h("span.dot" + (p.connected ? ".on" : ".off"))),
      !p.bot && !p.ready ? h("span.pill", "pas prêt") : h("span.pill.good", "prêt"),
      isHost && !p.you ? h("button.btn.small.light", { "aria-label": "retirer " + p.name, on: { click: () => RD.emit(p.bot ? "room:removeBot" : "room:kick", { id: p.id }) } }, "✕") : null)));
    const startBtn = isHost
      ? h("button.btn.big", { on: { click: () => { RD.play("fanfare"); RD.emit("room:start"); } } }, room.players.length === 1 ? "Commencer ma vie (solo)" : "Lancer la partie")
      : h("button.btn.big" + (me.ready ? ".light" : ""), { on: { click: () => { RD.play("click"); RD.emit("room:ready", { ready: !me.ready }); } } }, me.ready ? "Je ne suis plus prêt" : "Je suis prêt");
    root.appendChild(h("div.screen",
      topbar(h("button.btn.small.light", { on: { click: () => RD.leaveRoom() } }, "Quitter le salon")),
      h("div.wrap",
        h("div.lobby-grid",
          h("div.col",
            h("div.card.codebox", h("div.kicker", "Code du salon"), h("div.code", { title: "Copier le lien", on: { click: copy } }, room.code), h("button.btn.small.light", { on: { click: copy } }, "Copier le lien d'invitation")),
            h("div.card", h("h3", "Les joueurs (" + room.players.length + " sur " + S().meta.maxPlayers + ")"), plist,
              isHost ? h("div", { style: { marginTop: "10px" } }, h("button.btn.small.navy", { disabled: room.players.length >= S().meta.maxPlayers, on: { click: () => RD.emit("room:addBot") } }, "+ Joueur automatique")) : null,
              h("p.small.muted", { style: { marginTop: "8px" } }, "Les joueurs automatiques vivent leur vie tout seuls. Tu peux aussi jouer sans personne d'autre.")),
            me ? charCard(me) : null,
            h("div", startBtn)),
          h("div.card", h("h2", "Réglages de la partie"),
            h("p.small.muted", isHost ? "Choisis une ambiance, ou reste en Personnalisé. Les réglages de chaque ambiance se lisent juste en dessous." : "Tu peux consulter les réglages."),
            settingsPanel(room, isHost)))),
      RD.drawerView ? RD.drawerView() : null));
  };
})();

// ---------- review.js ----------
// Fin de partie par vote — fiche de vie, notation, résultats
(function () {
  const RD = window.RD;
  const { h, clear } = RD;
  const S = () => RD.S;
  const emit = (ev, d) => RD.emit(ev, d);
  const BIRTH = { modeste: "Née dans une famille modeste", moyenne: "Née dans une famille de classe moyenne", aisee: "Née dans une famille aisée" };
  const fmt1 = (n) => (Math.round(n * 10) / 10).toString().replace(".", ",");
  const signed = (n) => (n > 0 ? "+ " : n < 0 ? "− " : "") + RD.money(Math.abs(n));

  function statBar(s) {
    const cl = s.v < 35 ? "low" : s.v < 65 ? "mid" : "hi";
    return h("div.stat", h("span", { title: s.l }, s.ic), h("div", h("div.lab", s.l), h("div.bar." + cl, h("i", { style: { width: s.v + "%" } }))), h("span.v", s.v));
  }
  function tile(label, value, sub, tone) {
    return h("div.rvtile" + (tone ? "." + tone : ""), h("div.k", label), h("div.v", value), sub ? h("div.s", sub) : null);
  }

  // La fiche d'une vie, utilisée pendant le vote et dans les résultats
  RD.lifeCard = function (f) {
    const m = f.money;
    const fem = f.gender === "f";
    const out = [];
    out.push(h("div.rvhead", RD.avatar(f.avatar, 64, true), h("div.grow",
      h("h2", { style: { margin: 0 } }, f.name),
      h("div.muted", (f.survivor ? "Toujours en vie à " : (fem ? "Morte à " : "Mort à ")) + f.age + " ans, " + (f.survivor ? "la partie s'arrête là" : f.cause)),
      h("div.rvtitle", f.title),
      f.birth ? h("div.small.muted", BIRTH[f.birth].replace("Née", fem ? "Née" : "Né")) : null)));
    out.push(h("div.rvtiles",
      tile("Fortune finale", RD.money(m.net), null, m.net >= 0 ? "good" : "bad"),
      tile("Sommet de fortune", RD.money(m.peak), "à " + m.peakAge + " ans"),
      tile("Pire moment", RD.money(m.low), "à " + m.lowAge + " ans", m.low < 0 ? "bad" : null),
      tile("Argent gagné au fil des années", RD.money(m.income), "salaires, aides, revenus"),
      tile("Argent dépensé", RD.money(m.expenses), "vie, loyers, impôts, frais"),
      tile("Coups du sort", signed(m.gains - m.losses), "gagné " + RD.money(m.gains) + " et perdu " + RD.money(m.losses)),
      tile("Dettes à la fin", RD.money(m.debt), null, m.debt > 0 ? "bad" : null)));
    const fa = f.facts;
    if (fa) out.push(h("div.rvtiles",
      tile("Années en prison", fa.jail + (fa.jail > 1 ? " ans" : " an"), fa.sentences ? fa.sentences + " condamnation" + (fa.sentences > 1 ? "s" : "") : "Jamais condamné", fa.jail >= 3 ? "bad" : (fa.jail === 0 ? "good" : null)),
      tile("Bonheur moyen sur la vie", fa.happy + " / 100", null, fa.happy >= 62 ? "good" : (fa.happy < 42 ? "bad" : null)),
      tile("Années en couple", fa.partnerYears + " ans", fa.divorces ? fa.divorces + " divorce" + (fa.divorces > 1 ? "s" : "") : null),
      tile("Années riche", fa.richYears + " ans", "plus d'un million de patrimoine"),
      tile("Années fauché", fa.poorYears + " ans", "moins de 2 000 € de patrimoine", fa.poorYears > 10 ? "bad" : null)));
    out.push(h("div.rvcols",
      h("div", h("h4", "Ses états à la fin"), f.stats.map(statBar)),
      h("div", h("h4", "Son parcours"),
        h("ul.rvlist",
          h("li", "💼 " + (f.jobs.length ? f.jobs.join(", ") : "Aucun métier") + (f.yearsWorked ? " (" + f.yearsWorked + " ans de travail)" : "")),
          h("li", "🎓 " + (f.diplomas.length ? f.diplomas.join(", ") : "Pas de diplôme")),
          h("li", "💘 " + (f.love.length ? "En couple avec " + f.love.join(", ") : "Seul" + (fem ? "e" : "") + " à la fin") + (f.exes ? ", " + f.exes + " ex" : "")),
          h("li", "👶 " + (f.kids ? f.kids + " enfant" + (f.kids > 1 ? "s" : "") + " (" + f.kidNames.join(", ") + ")" : "Aucun enfant")),
          h("li", "🏠 " + (f.assets.length ? f.assets.join(", ") : "Aucun bien")),
          h("li", "⚖️ " + (f.record ? f.record + " ennui" + (f.record > 1 ? "s" : "") + " avec la justice" + (f.prison ? ", passage en prison" : "") : "Casier vierge"))))));
    out.push(h("h4", { style: { marginTop: "12px" } }, "Les moments clés"));
    out.push(h("div.rvmoments", f.moments.map((x) => h("div.mo" + (x.big ? ".big" : ""), h("b", x.age + " ans"), h("span", x.ic + " " + x.text)))));
    out.push(h("h4", { style: { marginTop: "12px" } }, "La fortune au fil des années"));
    out.push(RD.wealthChart([{ name: f.name, color: f.avatar.color, points: f.wealth, dead: true }], { height: 200 }));
    return h("div.card.rvcard", out);
  };

  // ======================================================
  // ÉCRAN DE VOTE
  // ======================================================
  RD.renderReview = function (root) {
    const st = S().game; const rv = st.review; const room = S().room;
    const isHost = room && room.players.find((p) => p.you && room.hostId === p.id);
    clear(root);
    const mine = rv.mine;
    const self = rv.target === st.seat;
    const stars = h("div.rvscale", Array.from({ length: 10 }, (_, i) => i + 1).map((n) =>
      h("button" + (mine === n ? ".sel" : ""), { type: "button", disabled: !rv.canRate, "aria-label": "note " + n + " sur 10", on: { click: () => { RD.play("select"); emit("game:rate", { score: n }); } } }, n)));
    const waiting = rv.raters.filter((r) => !r.done);
    const prog = h("div.rvprog", rv.order.map((o, i) => h("div.rvstep" + (i === rv.idx ? ".cur" : i < rv.idx ? ".done" : ""), RD.avatar(o.avatar, 28), h("span", i < rv.idx ? "✓" : String(i + 1)))));
    root.appendChild(h("div.screen",
      h("div.topbar", h("div.in", h("div.logo", "RICHISSIME", h("small", "DESTINY")), h("div.phasebadge", "Le vote, vie " + (rv.idx + 1) + " sur " + rv.total), h("div.grow"),
        isHost ? h("button.btn.small.light", { title: "Passe à la vie suivante. Les joueurs qui n'ont pas voté recevront une note au hasard.", on: { click: () => emit("host:force") } }, "⏭ Passer cette vie") : null,
        h("button.iconbtn", { "aria-label": "son", on: { click: () => { RD.setSound(!RD.sound.on); RD.render(); } } }, RD.sound.on ? "🔊" : "🔇"))),
      h("div.wrap",
        h("div.center", h("div.ribbon", "Tout le monde est mort"), h("h1", { style: { fontSize: "clamp(1.8rem,5vw,3rem)" } }, "Le jury de la vie"),
          h("p.muted", "Chaque vie défile une par une. Donne ta note de 1 à 10, la meilleure moyenne remporte la partie.")),
        prog,
        rv.totalMs && rv.deadline ? RD.timerBar(rv.deadline, rv.totalMs) : null,
        h("div.center", h("button.btn.small.light", { type: "button", on: { click: () => { const n = document.getElementById("rvvote"); if (n) n.scrollIntoView({ behavior: "smooth" }); } } }, "⬇ Aller au vote")),
        RD.lifeCard(rv.file),
        h("div.card.gold.rvvote", { id: "rvvote" },
          h("h3", self && !rv.canRate ? "C'est ta propre vie" : "Quelle note pour la vie de " + rv.file.name + " ?"),
          rv.canRate ? h("p.small", "Fortune, aventures, drames, ironie du sort, tout compte. Tu peux changer ta note tant que le temps n'est pas écoulé.") : h("p.small", "Tu ne votes pas pour toi. Regarde les autres noter."),
          rv.canRate ? stars : null,
          rv.canRate ? h("p.small", mine ? "Ta note actuelle est " + mine + " sur 10." : "Tu n'as pas encore voté.") : null,
          h("div.rvwho", rv.raters.map((r) => h("span.pill" + (r.done ? ".good" : ""), r.name + (r.done ? " a voté" : " réfléchit")))),
          waiting.length ? h("p.small.muted", "En attente de " + waiting.map((w) => w.name).join(", ") + ".") : h("p.small.muted", "Tout le monde a voté, on passe à la suite.")),
      )));
  };

  // ======================================================
  // BLOC DES RÉSULTATS DU VOTE (écran final)
  // ======================================================
  RD.voteResults = function (F) {
    const files = F.files;
    return h("div",
      h("div.card", { style: { marginTop: "14px" } }, h("h3", "Les notes détaillées"),
        h("div.rvgrid", F.ranking.map((r) => h("div.rvres", h("div.rvres-h", RD.avatar(files.find((x) => x.seat === r.seat).avatar, 30), h("b", r.name), h("span.pill.gold", r.avg === null ? "sans note" : fmt1(r.avg) + " sur 10")),
          r.scores.length ? h("div.rvscores", r.scores.map((s) => h("span.pill", s.from + " " + s.v))) : h("p.small.muted", "Personne n'a voté."))))),
      h("div.card", { style: { marginTop: "14px" } }, h("h3", "Revoir les vies"),
        files.map((f) => {
          const d = h("details.acc", h("summary", f.name + ", " + f.age + " ans", h("span", "▾")), h("div.in", RD.lifeCard(f)));
          return d;
        })));
  };
  RD.fmtAvg = fmt1;
})();
