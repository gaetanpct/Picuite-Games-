// ============================================================
// Les actions d'un élu, d'un ministre et d'un président.
// Chaque mandat a ses propres choix dans l'onglet Professionnel. Les vraies réformes construisent un bilan et une cote de popularité,
// les combines rapportent beaucoup mais alourdissent une fiche que la justice finit par lire (voir pouvoir.js).
// Un choix illégal rapporte de l'argent sale, et un scandale peut finir devant un tribunal, avec la perte du mandat.
// Les textes évitent les deux-points.
// ============================================================
const K = require("../prokit");
const { P, out, clamp } = K;
const PO = require("../pouvoir");
const C = require("../core");

const gm = (a, b) => (b && b.players ? b : a);
const need = (extra) => Object.assign({ noprison: true, nostudy: true }, extra || {});
const cl = (a, b) => (p) => clamp(a + b * PO.clout(p) + (PO.S(p).pop - 50) / 400 + PO.S(p).legacy * 0.004 - PO.S(p).sleaze * 0.01, 0.06, 0.9);
const rest = (ch, f) => (p) => (1 - ch(p)) * f;

// ce que fait un choix sur la fiche de pouvoir, le marché et les autres joueurs
const act = (d, o) => hint((p, x, g) => {
  o = o || {};
  PO.bump(p, d);
  if (o.market) PO.world(g, { market: o.market });
  if (o.tell) PO.tellAll(g, p, o.tell.replace(/\$nom/g, p.name), o.fx);
  if (o.news) { try { g.news(p, o.news.replace(/\$nom/g, p.name), "monde"); } catch (e) { /* pas de nouvelles */ } }
  if (o.affaire) PO.startAffaire(p, o.affaire);
  if (o.clear) PO.clearAffaire(p);
  if (o.half) { const s = PO.S(p); if (s.affaire) s.affaire.demi = true; }
  if (o.leave) PO.leave(g, p, o.leave);
  if (o.cohab) { p.flags.cohabitation = 1; p.flagTtl.cohabitation = 3; }
  if (o.nocohab) { delete p.flags.cohabitation; delete p.flagTtl.cohabitation; }
  if (o.nolimit) p.flags.sans_limite = 1;
  if (o.fn) o.fn(p, x, g);
  return 1;
}, Object.assign({}, d, { affaire: o && o.affaire ? o.affaire : 0 }));
// les robots lisent ce que le choix fait au mandat, voir cerveau.js
function hint(f, h) { f.hint = h; return f; }

const isPres = (p) => PO.office(p) === "president";
const isMin = (p) => PO.office(p) === "ministre";
const notCohab = { noflag: ["cohabitation"] };

// ---------- trois issues d'une vraie réforme ----------
// ok, mid, ko  { t, fx }  avec le détail du mandat dans fx.run
function reform(id, ctx, ic, l, d, base, mul, ok, mid, ko, extra) {
  const ch = cl(base, mul);
  P(id, ctx, ic, l, d, Object.assign({ need: need(Object.assign({ fn: (p) => (ctx === "president" ? isPres(p) : isMin(p)) }, notCohab)), cool: 3, w: 8, risk: 2,
    outs: [out(ch, ok.t, ok.fx, true), out(rest(ch, 0.55), mid.t, mid.fx), out(rest(ch, 0.45), ko.t, ko.fx, true)] }, extra || {}));
}

// ============================================================
// LE PRÉSIDENT, les vraies réformes
// ============================================================
reform("pres_retraites", "president", "🧓", "Réformer les retraites",
  "Les caisses se vident et les syndicats sortent les banderoles. Une réforme courageuse peut sauver le système, elle coûte très cher en popularité.", 0.38, 0.36,
  { t: "Le texte est adopté après des semaines de grèves. Les comptes sont rétablis, les marchés applaudissent, la rue ne te le pardonne pas.", fx: { repute: -3, pro: { skill: 3, rep: 2 }, run: act({ pop: -12, legacy: 3 }, { market: 0.04, tell: "🏛️ La réforme des retraites de $nom rassure les marchés.", news: "🏛️ $nom fait adopter la réforme des retraites." }) } },
  { t: "Tu retires le texte face à la rue. Rien ne change et personne n'est content.", fx: { repute: -2, run: act({ pop: -5 }) } },
  { t: "Les grèves paralysent le pays. Les trains s'arrêtent, les raffineries aussi, et ta cote s'effondre.", fx: { repute: -6, bonheur: -5, pro: { rep: -3 }, run: act({ pop: -18 }, { market: -0.02 }) } });

reform("pres_hopital", "president", "🏥", "Lancer un grand plan pour l'hôpital",
  "Des lits, des soignants, des urgences qui ne ferment plus. Cela coûte cher, et cela se voit dans toutes les familles.", 0.5, 0.32,
  { t: "Le plan est voté. Les urgences respirent, les soignants te remercient, ta cote remonte et la santé de tout le monde s'améliore un peu.", fx: { repute: 4, bonheur: 3, pro: { rep: 3 }, run: act({ pop: 9, legacy: 3 }, { tell: "🏥 Le grand plan pour l'hôpital de $nom améliore les soins de chacun.", fx: { sante: 3 } }) } },
  { t: "Le plan est voté, mais réduit de moitié par les arbitrages budgétaires. Les soignants attendent la suite.", fx: { run: act({ pop: 2, legacy: 1 }) } },
  { t: "Le budget dérape, la Cour des comptes s'en mêle et l'opposition crie au gaspillage.", fx: { repute: -3, run: act({ pop: -6 }, { market: -0.01 }) } });

reform("pres_ecole", "president", "🎓", "Réformer l'école et l'université",
  "Les programmes, les moyens, la place des enseignants. Un chantier qui prend dix ans et que tout le monde regarde.", 0.45, 0.3,
  { t: "La réforme est adoptée sans trop de casse. Les écoles s'adaptent et les jeunes en profitent dans les années qui viennent.", fx: { repute: 3, pro: { rep: 2 }, run: act({ pop: 3, legacy: 3 }, { tell: "🎓 La réforme de l'école de $nom donne un coup de pouce aux jeunes.", fx: { intel: 1 } }) } },
  { t: "La réforme est vidée de sa substance par les amendements. Il en reste quelques circulaires.", fx: { run: act({ pop: -1, legacy: 1 }) } },
  { t: "Les enseignants sont en grève pendant un mois. Les parents s'inquiètent et tu recules.", fx: { repute: -4, run: act({ pop: -9 }) } });

reform("pres_climat", "president", "🌱", "Lancer le plan climat et la transition énergétique",
  "Des éoliennes, des rénovations, une taxe qui fait grincer des dents. Le long terme contre le prochain scrutin.", 0.4, 0.34,
  { t: "Le plan est adopté. Les investissements verts attirent les capitaux et ton nom s'inscrit dans les livres d'histoire.", fx: { repute: 4, pro: { skill: 2, rep: 3 }, run: act({ pop: 2, legacy: 4 }, { market: 0.02, tell: "🌱 Le plan climat de $nom attire les investisseurs." }) } },
  { t: "La taxe est amendée, repoussée, rabotée. Le plan avance à petits pas.", fx: { run: act({ pop: -2, legacy: 1 }) } },
  { t: "La nouvelle taxe met la rue en colère. Les manifestants bloquent les ronds-points et tu abandonnes le projet.", fx: { repute: -5, bonheur: -3, run: act({ pop: -11 }) } });

reform("pres_fiscal", "president", "💶", "Baisser les impôts",
  "Les ménages respirent, les entreprises investissent, le budget tousse. Une mesure qui plaît presque toujours, jusqu'à la facture.", 0.55, 0.28,
  { t: "La baisse est votée. Les marchés se réjouissent, les ménages aussi, et la facture arrivera plus tard.", fx: { repute: 2, run: act({ pop: 7, legacy: 1 }, { market: 0.05, tell: "💶 La baisse d'impôts de $nom fait sourire les épargnants.", fx: { bonheur: 1 } }) } },
  { t: "La baisse est limitée aux plus petits revenus. Les économistes sont partagés.", fx: { run: act({ pop: 3 }) } },
  { t: "Le déficit se creuse et les agences de notation s'en mêlent. Tu dois reculer.", fx: { repute: -3, run: act({ pop: -3 }, { market: -0.03 }) } });

reform("pres_travail", "president", "🛠️", "Réformer le marché du travail",
  "Plus de souplesse pour les entreprises, de nouvelles règles pour les salariés. Un équilibre que personne ne trouve du premier coup.", 0.4, 0.3,
  { t: "La réforme passe. Les embauches repartent, les syndicats grondent et le chômage recule.", fx: { repute: -1, pro: { skill: 2 }, run: act({ pop: -4, legacy: 2 }, { market: 0.025, tell: "🛠️ La réforme du travail de $nom relance les embauches." }) } },
  { t: "Le texte est édulcoré au fil des négociations. Il ne change presque rien.", fx: { run: act({ pop: -1, legacy: 1 }) } },
  { t: "Le texte met des centaines de milliers de personnes dans la rue. Tu le retires sous la pression.", fx: { repute: -4, run: act({ pop: -10 }) } });

reform("pres_securite", "president", "🚔", "Durcir la loi sur la sécurité",
  "Plus de moyens pour la police, des peines plus sévères et des libertés qui font débat.", 0.5, 0.3,
  { t: "La loi est votée. Le sentiment d'insécurité recule, une partie de la presse proteste.", fx: { run: act({ pop: 5, legacy: 1 }) } },
  { t: "Le conseil constitutionnel censure les articles les plus durs.", fx: { run: act({ pop: 0 }) } },
  { t: "Une bavure policière en pleine discussion fait basculer l'opinion contre toi.", fx: { repute: -4, run: act({ pop: -9 }) } });

P("pres_dissolution", "president", "🗳️", "Dissoudre l'Assemblée nationale",
  "Un pari à quitte ou double. Si les électeurs te suivent, tu gouvernes sans entrave. Sinon, tu devras cohabiter avec l'opposition.",
  { need: need({ fn: isPres, noflag: ["cohabitation"] }), cool: 5, w: 5, risk: 3,
    outs: [
      out(cl(0.35, 0.3), "Les électeurs te donnent une majorité solide. Tu gouvernes sans entrave pour plusieurs années.", { repute: 5, bonheur: 4, run: act({ pop: 10, legacy: 1 }, { nocohab: true }) }, true),
      out(rest(cl(0.35, 0.3), 1), "L'opposition remporte les élections. Tu devras cohabiter avec un premier ministre qui n'est pas de ton camp.", { repute: -5, bonheur: -5, pro: { rep: -3 }, run: act({ pop: -12 }, { cohab: true, news: "🗳️ Cohabitation, $nom perd les élections législatives." }) }, true),
    ] });

P("pres_cohabitation", "president", "🤝", "Gérer la cohabitation",
  "Un premier ministre qui a gagné les élections, un président qui garde les affaires étrangères et la défense. Chaque décision se négocie.",
  { need: need({ fn: isPres, flag: ["cohabitation"] }), cool: 1, w: 12, prio: 2,
    outs: [
      out(cl(0.4, 0.35), "Tu composes habilement, tu gardes la main sur l'essentiel et tu retrouves la confiance des électeurs.", { repute: 4, pro: { skill: 3, net: 2 }, run: act({ pop: 6, legacy: 1 }, { nocohab: true }) }, true),
      out(rest(cl(0.4, 0.35), 1), "Le blocage s'installe. Les textes ne passent plus et les journaux parlent d'un pays paralysé.", { repute: -3, pro: { rep: -2 }, run: act({ pop: -5 }) }),
    ] });

P("pres_referendum", "president", "📮", "Organiser un référendum",
  "Tu poses une question directe au pays. Si la réponse est oui, tu pèses de tout ton poids. Si elle est non, tu devras en tirer les conséquences.",
  { need: need({ fn: isPres }), cool: 6, w: 4, risk: 3,
    outs: [
      out(cl(0.38, 0.3), "Le pays répond oui. Ta légitimité en sort renforcée et l'opposition se tait.", { repute: 6, bonheur: 4, pro: { rep: 3 }, run: act({ pop: 14, legacy: 2 }) }, true),
      out(rest(cl(0.38, 0.3), 1), "Le pays répond non. Tu as posé la question, tu en paies le prix, la cote s'effondre.", { repute: -8, bonheur: -6, pro: { rep: -4 }, run: act({ pop: -20 }) }, true),
    ] });

P("pres_sommet", "president", "🌍", "Accueillir un sommet international",
  "Les chefs d'État dans ton palais, les caméras du monde entier et un protocole qui ne pardonne rien.",
  { need: need({ fn: isPres }), cool: 4, w: 7,
    outs: [
      out(cl(0.55, 0.3), "Le sommet est un succès. Les accords sont signés, les photos font le tour du monde et ton prestige grimpe.", { repute: 6, pro: { net: 4, rep: 3 }, run: act({ pop: 4, legacy: 1 }, { market: 0.015, tell: "🌍 Le sommet organisé par $nom est un succès, l'ambiance mondiale se détend.", fx: { bonheur: 1 } }) }, true),
      out(rest(cl(0.55, 0.3), 1), "Le sommet se termine sur un communiqué creux. Les photos sont belles, les décisions absentes.", { repute: 1, pro: { net: 2 } }),
    ] });

reform("pres_traite", "president", "📜", "Signer un grand traité commercial",
  "Des frontières plus ouvertes, des agriculteurs inquiets et des marchés qui espèrent. Un traité se négocie pendant des années.", 0.45, 0.3,
  { t: "Le traité est signé. Les échanges décollent et les marchés saluent ton sens du compromis.", fx: { repute: 3, pro: { net: 3, skill: 2 }, run: act({ pop: 2, legacy: 2 }, { market: 0.04, tell: "📜 Le traité commercial de $nom fait monter les marchés." }) } },
  { t: "Les négociations s'éternisent. Le texte est reporté.", fx: { run: act({ pop: 0 }) } },
  { t: "Les agriculteurs bloquent les routes et le traité est enterré.", fx: { repute: -3, run: act({ pop: -6 }) } });

reform("pres_chantier", "president", "🏗️", "Lancer un grand chantier d'infrastructures",
  "Un train rapide, un pont, un grand stade. Des emplois, des marchés publics et un nom gravé sur une plaque.", 0.5, 0.3,
  { t: "Le chantier est lancé en grande pompe. Les emplois se comptent par milliers, et les entreprises du bâtiment te remercient.", fx: { repute: 3, pro: { rep: 3 }, run: act({ pop: 3, legacy: 3 }, { market: 0.01, tell: "🏗️ Le grand chantier lancé par $nom donne du travail à tous." }) } },
  { t: "Le chantier prend du retard avant d'avoir commencé. Les études se multiplient.", fx: { run: act({ pop: -1, legacy: 1 }) } },
  { t: "Le coût du chantier explose. L'opposition réclame une commission d'enquête.", fx: { repute: -4, run: act({ pop: -7 }) } });

P("pres_remaniement", "president", "🔄", "Remanier le gouvernement",
  "Quelques noms qui partent, d'autres qui arrivent. Un moyen de relancer le quinquennat, ou de fâcher tout le monde.",
  { need: need({ fn: isPres }), cool: 3, w: 6,
    outs: [
      out(cl(0.5, 0.3), "Le nouveau gouvernement a de l'allure. Les sondages remontent et les ministres se remettent au travail.", { repute: 2, pro: { net: 3 }, run: act({ pop: 4 }) }, true),
      out(rest(cl(0.5, 0.3), 1), "Un ministre claque la porte en pleine nuit et dénonce tes méthodes. Le remaniement tourne au fiasco.", { repute: -3, pro: { net: -2 }, run: act({ pop: -4 }) }),
    ] });

P("pres_discours", "president", "📺", "Parler à la nation",
  "Un discours en direct, depuis ton bureau. Les mots comptent, le ton aussi, le silence autant.",
  { need: need({ fn: isPres }), cool: 2, w: 7,
    outs: [
      out((p) => clamp(0.35 + (p.stats.charme - 50) / 120 + PO.clout(p) * 0.2, 0.1, 0.85), "Ton discours est un moment de télévision. Les gens se souviennent de tes mots et la cote grimpe.", { repute: 3, bonheur: 3, pro: { rep: 3 }, run: act({ pop: 6 }) }, true),
      out((p) => clamp(0.65 - (p.stats.charme - 50) / 120 - PO.clout(p) * 0.2, 0.1, 0.8), "Le discours tombe à plat, une phrase est reprise en boucle par tes adversaires.", { repute: -2, bonheur: -2, run: act({ pop: -5 }) }),
    ] });

P("pres_moralisation", "president", "⚖️", "Voter une grande loi de moralisation de la vie publique",
  "Plus de transparence, moins de passe-droits. Un texte qui rassure les électeurs et qui inquiète une partie de ton entourage.",
  { need: need({ fn: isPres }), cool: 6, w: 4,
    outs: [
      out(cl(0.55, 0.25), "La loi est votée. Les électeurs te croient, ton bilan s'étoffe et les vieilles combines deviennent plus risquées.", { repute: 5, honnete: 3, pro: { rep: 4 }, run: act({ pop: 4, legacy: 3, sleaze: -3 }) }, true),
      out(rest(cl(0.55, 0.25), 1), "Le texte est adopté, mais il est vidé de ses mesures les plus gênantes. L'opinion n'est pas dupe.", { repute: 0, run: act({ pop: 0, legacy: 1, sleaze: -1 }) }),
    ] });

// ============================================================
// LE PRÉSIDENT, les combines
// ============================================================
P("pres_detournement", "president", "🧾", "Faire payer tes dépenses personnelles par l'État",
  "Les voyages, la table, les frais de représentation. Des factures qui passent dans une ligne que personne ne lit. C'est illégal.",
  { need: need({ fn: isPres }), ill: true, cool: 3, w: 4, risk: 3,
    outs: [
      out(0.6, "Les factures passent sans que personne ne pose de question. Tu empoches une belle somme, et tu apprends à y prendre goût.", { argent: 650000, honnete: -6, run: act({ sleaze: 2 }) }, true),
      out(0.25, "Un collaborateur trop curieux ressort les justificatifs. Tu étouffes le dossier à temps, mais la rumeur circule dans les couloirs.", { argent: 400000, honnete: -6, repute: -3, run: act({ sleaze: 3 }) }),
      out(0.15, "Un journaliste obtient les factures. L'affaire éclate à la une et le parquet ouvre une enquête.", { argent: 300000, honnete: -6, repute: -10, run: act({ sleaze: 3, pop: -12 }, { affaire: 2 }) }, true),
    ] });

P("pres_marche_truque", "president", "🏗️", "Truquer un grand marché public",
  "Un appel d'offres sur mesure pour un ami, une commission versée sur un compte à l'étranger. Un classique des affaires d'État. C'est illégal.",
  { need: need({ fn: isPres }), ill: true, cool: 4, w: 3, risk: 3,
    outs: [
      out(0.55, "Le marché est attribué comme prévu. La commission arrive sur le compte, personne n'a rien vu.", { argent: 1800000, honnete: -8, pro: { net: 4 }, run: act({ sleaze: 3 }) }, true),
      out(0.3, "Un concurrent évincé porte plainte. L'enquête avance doucement et tu espères qu'elle s'enlise.", { argent: 900000, honnete: -8, repute: -4, run: act({ sleaze: 3 }, { affaire: 1 }) }),
      out(0.15, "Un juge d'instruction remonte la piste jusqu'à ton bureau. L'affaire du siècle commence.", { argent: 300000, honnete: -8, repute: -12, run: act({ sleaze: 4, pop: -15 }, { affaire: 3 }) }, true),
    ] });

P("pres_nepotisme", "president", "🪑", "Placer tes proches aux postes clés",
  "Un cousin à l'ambassade, un ami à la tête d'une grande entreprise publique, un beau-frère au cabinet. La confiance, version palais.",
  { need: need({ fn: isPres }), ill: true, cool: 3, w: 4,
    outs: [
      out(0.65, "Tes proches prennent leurs fonctions. Tu es entouré de gens qui te doivent tout, et cela te rend plus fort.", { pro: { net: 5 }, bonheur: 3, honnete: -4, run: act({ sleaze: 1, pop: -2 }) }, true),
      out(0.35, "La presse sort la liste des nominations. La polémique dure des semaines et les noms circulent.", { repute: -6, pro: { rep: -3 }, honnete: -4, run: act({ sleaze: 2, pop: -8 }) }, true),
    ] });

P("pres_caisse_noire", "president", "💼", "Financer ta campagne par une caisse noire",
  "Des enveloppes, des dons que personne ne déclare et de quoi acheter des affiches dans tout le pays. C'est illégal.",
  { need: need({ fn: isPres }), ill: true, cool: 5, w: 3, risk: 3,
    outs: [
      out(0.65, "Ta campagne est la plus visible du pays. L'argent circule et la cote monte, sans que personne ne pose de question.", { honnete: -5, repute: 2, run: act({ sleaze: 2, pop: 6 }) }, true),
      out(0.35, "Un trésorier parle à un juge. Les comptes de campagne sont épluchés et la presse a un nouveau feuilleton.", { honnete: -5, repute: -8, run: act({ sleaze: 3, pop: -9 }, { affaire: 2 }) }, true),
    ] });

P("pres_medias", "president", "📰", "Mettre les médias sous influence",
  "Un propriétaire ami, un directeur nommé par téléphone, une publicité d'État bien placée. Les journalistes écrivent moins vite quand le patron appelle.",
  { need: need({ fn: isPres }), ill: true, cool: 4, w: 4,
    outs: [
      out(0.7, "Les grandes rédactions se tiennent à carreau. Les sujets gênants disparaissent des unes, et les scandales dorment plus facilement.", { honnete: -5, repute: -3, run: act({ sleaze: 1, media: 2, pop: 4 }) }, true),
      out(0.3, "Une rédaction se rebelle et publie les coulisses de tes interventions. La polémique est plus grosse que l'article d'origine.", { honnete: -5, repute: -8, run: act({ sleaze: 2, media: 1, pop: -6 }) }, true),
    ] });

P("pres_ecoutes", "president", "🎧", "Faire écouter tes adversaires",
  "Des micros, des comptes rendus discrets, des dossiers qui se constituent. Un régime qui sait tout sur ses ennemis. C'est illégal.",
  { need: need({ fn: isPres }), ill: true, cool: 5, w: 3, risk: 3,
    outs: [
      out(0.6, "Tu sais tout de tes rivaux. Quand ils te défient, tu as de quoi les faire taire, et les voix se rangent derrière toi.", { honnete: -6, pro: { net: 4, skill: 2 }, run: act({ sleaze: 2, pop: 3 }, { fn: (p, x, g) => { const rivals = g.alivePlayers().filter((q) => q !== p && (q.flags.pol_3 || q.flags.pol_4)); if (rivals.length) { const q = rivals[Math.floor(g.rng() * rivals.length)]; q.stats.repute = C.clamp(q.stats.repute - 8, 0, 100); try { q.yearLog.push("🎧 Un dossier compromettant sur toi circule dans la presse. Quelqu'un te surveillait."); } catch (e) { /* journal absent */ } } } }) }, true),
      out(0.4, "Un technicien parle. L'affaire des écoutes éclate et la presse la compare aux plus grands scandales de la République.", { honnete: -6, repute: -12, run: act({ sleaze: 3, pop: -14 }, { affaire: 3 }) }, true),
    ] });

P("pres_constitution", "president", "📜", "Changer la constitution pour rester au pouvoir",
  "Supprimer la limite des mandats, étendre tes pouvoirs, reporter les élections. Si le pays suit, tu règnes. Sinon, la rue décide.",
  { need: need({ fn: (p) => isPres(p) && !p.flags.sans_limite && PO.S(p).terms.president >= 1 }), ill: true, cool: 8, w: 2, risk: 3,
    outs: [
      out(cl(0.25, 0.25), "Le texte est adopté. Plus rien ne limite ton règne, et tes opposants parlent d'une dérive autoritaire.", { repute: -8, honnete: -8, run: act({ sleaze: 2, pop: -6 }, { nolimit: true, news: "📜 $nom change la constitution pour rester au pouvoir." }) }, true),
      out(rest(cl(0.25, 0.25), 1), "Le pays se soulève. Les manifestations durent des semaines, l'armée refuse d'intervenir et tu dois partir.", { repute: -15, bonheur: -12, honnete: -8, run: act({ sleaze: 2, pop: -25 }, { leave: "chute", news: "✊ $nom est chassé(e) du pouvoir par la rue." }) }, true),
    ] });

P("pres_grace_ami", "president", "🕊️", "Gracier un ami",
  "Un trait de plume, et un ancien complice sort de prison. Les mauvaises langues parlent d'un renvoi d'ascenseur.",
  { need: need({ fn: isPres }), ill: true, cool: 4, w: 3,
    outs: [
      out(0.6, "La grâce est signée à l'abri des regards. Ton ami te doit une fière chandelle, et il sait où sont enterrés les secrets.", { honnete: -4, pro: { net: 3 }, run: act({ sleaze: 1 }) }, true),
      out(0.4, "La presse apprend le nom du gracié et son lien avec toi. La polémique fait trembler ton gouvernement.", { repute: -6, honnete: -4, run: act({ sleaze: 2, pop: -7 }) }, true),
    ] });

// les affaires, l'issue d'un scandale
const affaire = (p) => !!PO.S(p).affaire;
P("pres_etouffer", ["president", "ministre", "elu"], "🤐", "Étouffer l'affaire",
  "Des appels, des promesses, un dossier qui s'égare. Si cela marche, personne n'en parle plus. Si cela rate, tu aggraves ton cas.",
  { need: need({ fn: affaire }), ill: true, cool: 1, w: 14, prio: 2,
    outs: [
      out((p) => clamp(0.35 + PO.S(p).media * 0.09 + (PO.clout(p) - 0.4) * 0.5, 0.1, 0.85), "Le dossier disparaît dans les tiroirs. Personne n'en parle plus, mais tu sais ce que cela t'a coûté.", { honnete: -5, repute: -2, run: act({ sleaze: 1 }, { clear: true }) }, true),
      out((p) => 1 - clamp(0.35 + PO.S(p).media * 0.09 + (PO.clout(p) - 0.4) * 0.5, 0.1, 0.85), "Ta manœuvre est découverte. Obstruction à la justice, voilà qui ne s'arrange pas, et les juges se montrent moins tendres.", { honnete: -5, repute: -9, run: act({ sleaze: 2, pop: -8 }, { affaire: 1 }) }, true),
    ] });

P("pres_assumer", ["president", "ministre", "elu"], "🙇", "Reconnaître les faits et rembourser",
  "Tu admets, tu rembourses, tu présentes tes excuses. Une sortie honorable pour qui a le courage de dire la vérité.",
  { need: need({ fn: affaire }), cost: (p) => 150000 + Math.round(Math.max(0, C.netWorth(p)) * 0.02), cool: 1, w: 14, prio: 2,
    outs: [
      out(0.8, "Les électeurs apprécient ta franchise. L'affaire est classée et ta fiche s'allège, avec une cicatrice.", { repute: -3, honnete: 4, bonheur: 2, run: act({ sleaze: -4, pop: 3 }, { clear: true }) }, true),
      out(0.2, "Les aveux sont jugés tardifs. La justice poursuit son travail, mais le tribunal sera moins dur.", { repute: -6, honnete: 3, run: act({ sleaze: -2 }, { half: true }) }, true),
    ] });

P("pres_contre_attaque", ["president", "ministre", "elu"], "🥊", "Contre-attaquer en dénonçant un complot",
  "Tu parles d'un règlement de comptes politique, d'une justice instrumentalisée, d'une presse acharnée. Cela marche parfois.",
  { need: need({ fn: affaire }), cool: 1, w: 10,
    outs: [
      out((p) => clamp(0.25 + (p.stats.charme - 50) / 150 + PO.S(p).pop / 300, 0.08, 0.7), "Ton camp se rassemble autour de toi et l'opinion se divise. L'affaire s'enlise et les juges y regardent à deux fois.", { repute: -2, courage: 2, run: act({ pop: 3 }, { half: true }) }, true),
      out((p) => 1 - clamp(0.25 + (p.stats.charme - 50) / 150 + PO.S(p).pop / 300, 0.08, 0.7), "Personne n'y croit. Ta défense est perçue comme une fuite en avant, et l'affaire en sort grossie.", { repute: -8, run: act({ pop: -8 }, { affaire: 1 }) }, true),
    ] });

P("pres_demissionner", ["president", "ministre", "elu"], "🚪", "Démissionner pour sauver ce qui peut l'être",
  "Tu quittes tes fonctions avant le procès. Une sortie qui calme la presse et que la justice prend en compte.",
  { need: need({ fn: affaire }), cool: 1, w: 8,
    outs: [
      out(1, "Tu quittes le pouvoir avec dignité. L'affaire se poursuit, mais avec des juges moins sévères et une presse apaisée.", { repute: -4, bonheur: -5, run: act({ pop: 0 }, { half: true, leave: "demission", news: "🚪 $nom démissionne pour affronter la justice." }) }, true),
    ] });

// ============================================================
// LES MINISTRES
// ============================================================
const ministry = (id, ic, l, d, base, mul, ok, mid, ko) => reform(id, "ministre", ic, l, d, base, mul, ok, mid, ko);
ministry("min_reforme", "🏛️", "Porter la grande réforme de ton ministère",
  "Un texte, des syndicats, des députés qui hésitent. Une grande réforme peut faire ta carrière ou la briser.", 0.42, 0.34,
  { t: "Le texte est adopté, ton nom est associé à la réforme et le président te félicite en public.", fx: { repute: 4, pro: { skill: 4, rep: 4 }, run: act({ pop: 3, legacy: 3 }) } },
  { t: "Le texte est amendé jusqu'à ne plus ressembler à ton projet. Tu défends quand même le résultat.", fx: { pro: { skill: 1 }, run: act({ legacy: 1 }) } },
  { t: "Le texte est rejeté à l'Assemblée. Le président s'éloigne de toi, en attendant un remaniement.", fx: { repute: -5, pro: { rep: -3 }, run: act({ pop: -6 }) } });
ministry("min_budget", "💶", "Défendre ton budget face à Bercy",
  "Chaque ministre veut plus de moyens, le ministre des Finances veut moins de dépenses. Une bataille d'arbitrages à huis clos.", 0.5, 0.3,
  { t: "Tu obtiens l'enveloppe que tu voulais. Tes équipes sont ravies et tes collègues te regardent avec envie.", fx: { repute: 2, pro: { net: 3, skill: 2 }, run: act({ legacy: 1, pop: 1 }) } },
  { t: "Tu obtiens la moitié. Le reste se négociera l'an prochain.", fx: { run: act({}) } },
  { t: "Ton budget est raboté. Tes équipes grognent et ton nom ne pèse plus beaucoup.", fx: { pro: { rep: -2 }, run: act({ pop: -2 }) } });
ministry("min_crise", "🚨", "Gérer une grave crise nationale",
  "Une catastrophe, des caméras, des familles qui attendent des réponses. Chaque mot est pesé et chaque silence aussi.", 0.45, 0.35,
  { t: "Tu es sur le terrain à la première heure. Les secours s'organisent, ta présence rassure, et le pays retient ton nom.", fx: { repute: 6, pro: { rep: 5, skill: 3 }, run: act({ pop: 8, legacy: 1 }) } },
  { t: "La crise se calme, sans que tu aies vraiment marqué les esprits.", fx: { pro: { skill: 2 }, run: act({ pop: 1 }) } },
  { t: "Tu arrives trop tard et tes mots sonnent faux. Les familles ne te le pardonnent pas.", fx: { repute: -7, bonheur: -3, pro: { rep: -4 }, run: act({ pop: -10 }) } });
P("min_voyage", "ministre", "🌐", "Représenter le pays à l'étranger",
  "Un voyage officiel, des signatures, des dîners de gala. Une occasion de se faire des alliés, ou de commettre une gaffe devant le monde.",
  { need: need({ fn: isMin }), cool: 2, w: 7,
    outs: [
      out(cl(0.55, 0.3), "Le voyage est un succès. Tu rapportes des contrats et des amitiés qui serviront plus tard.", { repute: 3, pro: { net: 5, rep: 2 }, run: act({ pop: 2 }) }, true),
      out(rest(cl(0.55, 0.3), 1), "Une phrase mal traduite fait le tour des réseaux. Tu rentres plus vite que prévu.", { repute: -3, pro: { rep: -2 }, run: act({ pop: -3 }) }),
    ] });
P("min_marche_ami", "ministre", "🤝", "Attribuer un marché à un ami",
  "Un contrat de ton ministère, un entrepreneur qui t'a toujours soutenu et une commission qui n'apparaîtra nulle part. C'est illégal.",
  { need: need({ fn: isMin }), ill: true, cool: 3, w: 3, risk: 3,
    outs: [
      out(0.6, "Le contrat est attribué sans bruit. L'enveloppe arrive et ton ami te rend la pareille un peu plus tard.", { argent: 450000, honnete: -6, pro: { net: 3 }, run: act({ sleaze: 2 }) }, true),
      out(0.4, "Un fonctionnaire alerte la Cour des comptes. Une enquête s'ouvre sur les marchés de ton ministère.", { argent: 200000, honnete: -6, repute: -8, run: act({ sleaze: 3, pop: -8 }, { affaire: 2 }) }, true),
    ] });
P("min_demission", "ministre", "🚪", "Claquer la porte du gouvernement",
  "Tu pars en dénonçant une politique que tu refuses d'appliquer. Les sondages te sourient, ton avenir au gouvernement beaucoup moins.",
  { need: need({ fn: isMin }), cool: 6, w: 2,
    outs: [
      out(cl(0.45, 0.3), "Ton départ fait la une. Les électeurs te trouvent courageux et tu gagnes une stature de recours.", { repute: 6, courage: 3, pro: { rep: 4 }, run: act({ pop: 8 }, { leave: "demission" }) }, true),
      out(rest(cl(0.45, 0.3), 1), "Personne ne remarque vraiment ton départ. Tu te retrouves sur le banc de touche, avec ton communiqué.", { repute: -3, run: act({ pop: -3 }, { leave: "demission" }) }, true),
    ] });

// ============================================================
// LES ÉLUS, maire et député, en plus du métier
// ============================================================
const isMaire = (p) => PO.office(p) === "maire";
const isDepute = (p) => PO.office(p) === "depute";
P("maire_projet", "elu", "🏘️", "Lancer un grand projet pour ta commune",
  "Une médiathèque, une piste cyclable, un marché couvert. Le genre de projet que les habitants voient tous les jours.",
  { need: need({ fn: isMaire }), cost: 8000, cool: 3, w: 9,
    outs: [
      out(cl(0.55, 0.3), "Le projet est inauguré en grande pompe. Les habitants sont fiers, ton nom est sur la plaque.", { repute: 4, bonheur: 4, pro: { rep: 3, net: 2 }, run: act({ pop: 6, legacy: 2 }) }, true),
      out(rest(cl(0.55, 0.3), 1), "Le chantier prend du retard, le budget aussi. Les riverains râlent, l'opposition s'en donne à cœur joie.", { repute: -2, run: act({ pop: -4 }) }),
    ] });
P("maire_fete", "elu", "🎆", "Organiser la grande fête de ta ville",
  "Un feu d'artifice, des concerts, des tables dans la rue. Les gens se souviennent des fêtes plus longtemps que des budgets.",
  { need: need({ fn: isMaire }), cost: 5000, cool: 2, w: 8,
    outs: [
      out(0.8, "La fête est belle, la ville entière chante jusqu'au bout de la nuit. Tu es dans toutes les conversations.", { bonheur: 5, repute: 3, sociable: 2, run: act({ pop: 5 }) }, true),
      out(0.2, "La pluie gâche tout. Les stands plient bagage et les habitants se plaignent du coût.", { repute: -2, bonheur: -2, run: act({ pop: -3 }) }),
    ] });
P("maire_crise", "elu", "🌊", "Gérer une crise dans ta commune",
  "Une inondation, une usine qui ferme, une rixe qui dégénère. Le maire, c'est celui qu'on appelle en premier.",
  { need: need({ fn: isMaire }), cool: 3, w: 6,
    outs: [
      out(cl(0.5, 0.3), "Tu es sur place du matin au soir. Les habitants n'oublieront pas que tu étais là.", { repute: 5, pro: { rep: 4 }, run: act({ pop: 8, legacy: 1 }) }, true),
      out(rest(cl(0.5, 0.3), 1), "Les habitants te reprochent ta lenteur. L'opposition prépare déjà son communiqué.", { repute: -5, run: act({ pop: -8 }) }),
    ] });
P("maire_permis", "elu", "📋", "Signer un permis de construire douteux",
  "Un promoteur, une enveloppe, un terrain qui ne devrait pas être constructible. Personne ne le saura. C'est illégal.",
  { need: need({ fn: isMaire }), ill: true, cool: 3, w: 3, risk: 3,
    outs: [
      out(0.65, "Le permis est signé, la grue arrive, et l'enveloppe aussi.", { argent: 90000, honnete: -6, run: act({ sleaze: 1 }) }, true),
      out(0.35, "Une association de riverains porte plainte. La presse locale se régale et le parquet ouvre une enquête.", { argent: 40000, honnete: -6, repute: -8, run: act({ sleaze: 2, pop: -8 }, { affaire: 1 }) }, true),
    ] });
P("depute_loi", "elu", "📖", "Porter une proposition de loi",
  "Un texte à ton nom, des amendements, des auditions et une majorité à convaincre. Si le texte passe, il porte ta signature pour des années.",
  { need: need({ fn: isDepute }), cool: 3, w: 9,
    outs: [
      out(cl(0.45, 0.35), "Ta loi est adoptée. Les médias la citent, ton parti te félicite et les électeurs s'en souviendront.", { repute: 4, pro: { skill: 4, rep: 4 }, run: act({ pop: 4, legacy: 3 }) }, true),
      out(rest(cl(0.45, 0.35), 1), "Le texte est enterré en commission. Tu retentes l'an prochain avec d'autres arguments.", { pro: { skill: 2 }, run: act({ legacy: 0 }) }),
    ] });
P("depute_commission", "elu", "🔍", "Présider une commission d'enquête",
  "Des auditions publiques, des ministres sur la sellette et des caméras braquées sur ton fauteuil.",
  { need: need({ fn: isDepute }), cool: 4, w: 6,
    outs: [
      out(cl(0.45, 0.35), "Tes questions font mouche. Les auditions sont suivies par des millions de gens et tu deviens une figure de l'opposition ou de la majorité, selon l'angle.", { repute: 6, pro: { rep: 5, net: 3 }, run: act({ pop: 5 }) }, true),
      out(rest(cl(0.45, 0.35), 1), "La commission tourne court, les témoins se taisent et les médias passent à autre chose.", { repute: -1, pro: { skill: 1 } }),
    ] });
P("depute_permanence", "elu", "🚪", "Tenir ta permanence dans la circonscription",
  "Des rendez-vous en série, des demandes de logement, des histoires de voisinage. Le travail d'un député qu'on ne voit pas à la télévision.",
  { need: need({ fn: isDepute }), cool: 1, w: 8,
    outs: [
      out(0.8, "Les habitants repartent avec un sourire. Ta circonscription te le rendra aux prochaines élections.", { repute: 2, bonheur: 2, pro: { net: 3 }, run: act({ pop: 3 }) }, true),
      out(0.2, "Une fois de plus, tu écoutes trop de gens qui n'attendent rien d'autre qu'une plainte. Tu rentres fatigué(e).", { bonheur: -2, run: act({ pop: 0 }) }),
    ] });
P("depute_rebelle", "elu", "🗳️", "Voter contre ton propre parti",
  "Un texte que tu ne peux pas défendre. Tu votes selon ta conscience, quitte à fâcher les tiens.",
  { need: need({ fn: isDepute }), cool: 4, w: 4,
    outs: [
      out(cl(0.4, 0.3), "Ton courage est salué par la presse. Les électeurs te trouvent indépendant(e), ton parti beaucoup moins.", { repute: 5, courage: 3, pro: { rep: 3, net: -2 }, run: act({ pop: 5 }) }, true),
      out(rest(cl(0.4, 0.3), 1), "Ton parti t'exclut du groupe. Tu te retrouves seul(e) à l'Assemblée, sans appuis.", { repute: -3, pro: { net: -5 }, run: act({ pop: -4 }) }, true),
    ] });

// ============================================================
// LA RÉÉLECTION
// ============================================================
const electionNear = (p) => {
  const o = PO.office(p); if (!o || o === "ministre") return false;
  const s = PO.S(p);
  if (o === "president" && s.terms.president >= 2 && !p.flags.sans_limite) return false;
  return s.until - p.age <= 1 && !s.lost;
};
const reCost = (p) => ({ maire: 6000, depute: 20000, president: 200000 }[PO.office(p)] || 10000);
P("pol_reelection", ["president", "elu"], "🗳️", "Te représenter devant les électeurs",
  "Ton mandat touche à sa fin. Les électeurs jugeront ton bilan, ta cote de popularité et ce qu'ils ont lu dans les journaux. Une victoire relance un mandat entier.",
  { need: need({ fn: electionNear, money: [5000, null] }), cost: reCost, cool: 0, w: 20, prio: 5,
    outs: [
      out((p) => PO.chanceReelection(p), "Les électeurs te renouvellent leur confiance. Un nouveau mandat commence, plus solide que le premier.", { repute: 8, bonheur: 6, pro: { rep: 5, net: 4 }, run: (p, x, g) => { const o = PO.office(p); PO.take(g, p, o, { renew: true }); PO.bump(p, { pop: 6 }); try { g.news(p, "🗳️ " + p.name + " est réélu(e) " + (o === "president" ? "à la présidence de la République" : o === "maire" ? "maire" : "député(e)") + ".", "monde"); } catch (e) { /* pas de nouvelles */ } return 1; } }, true),
      out((p) => 1 - PO.chanceReelection(p), "Les électeurs choisissent quelqu'un d'autre. Tu quittes le pouvoir à la fin de ton mandat, avec ton bilan sous le bras.", { repute: -3, bonheur: -8, pro: { rep: -2 }, run: (p) => { const s = PO.S(p); s.lost = true; s.until = p.age; return 1; } }, true),
    ] });
