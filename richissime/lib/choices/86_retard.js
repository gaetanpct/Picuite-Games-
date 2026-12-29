// ============================================================
// RICHISSIME DESTINY — Les décisions à retardement
// Un choix de vie dont le vrai résultat tombe des années plus tard, sous la forme d'une scène qui revient,
// avec la phrase « parce que tu as choisi ... » écrite par le moteur. Sur le moment, le joueur paie ou s'engage.
// Plus tard, il doit encore décider, et le hasard tranche avec ce qu'est devenue sa vie entre-temps.
// Chaque décision est signalée par ⏳ dans sa description. Elle ne revient pas tant que sa suite n'est pas passée.
// Ce fichier déclare à la fois le choix de vie (lifekit) et la scène qui revient (kit). Les textes évitent les deux-points.
// ============================================================
const { reg, out, tier, net } = require("../lifekit");
const kit = require("../kit");
const { ev, O, C, D } = kit;

// montant qui suit la fortune du joueur, entre un plancher et un plafond, arrondi à la centaine
const sc = (p, f, lo, hi) => Math.round(Math.min(Math.max(Math.max(0, net(p)) * f, lo), hi) / 100) * 100;
const cost = (f, lo, hi) => (p) => sc(p, f, lo, hi);
const tr = (p, k) => p.traits[k];

// déclare un choix de vie et la scène qui lui répond
//  id          identifiant court
//  s           { ic, l, d, ages, money, cost, w, fit, need, years:[min,max], now:[texte, effets], because }
//  fin         { ic, title, t, c:[...] } la scène qui revient. Chaque issue pose le drapeau « vu » pour ne pas recommencer.
function retard(id, s, fin) {
  const flag = "retard_" + id, seen = flag + "_vu";
  const need = Object.assign({ ages: s.ages, noprison: true, noflag: [flag, seen] }, s.money ? { money: [s.money, null] } : {}, s.need || {});
  reg({
    id: flag, grp: "retard", l: s.l, ic: s.ic, d: "⏳ Décision à retardement. " + s.d, need, cost: s.cost || 0, cool: 12, w: s.w || 3, fit: s.fit || (() => 1),
    outs: [out(1, s.now[0], Object.assign({}, s.now[1] || {}, { flag: { [flag]: 40 }, later: [{ id: flag + "_fin", in: s.years, because: s.because }] }), true)],
  });
  // la scène qui revient. Les issues défont le drapeau d'attente et posent le drapeau « vu ».
  const choices = fin.c.map((c) => Object.assign({}, c, { o: c.o.map((o) => Object.assign({}, o, { fx: Object.assign({}, o.fx, { unflag: flag, flag: { [seen]: 80 } }) })) }));
  ev(flag + "_fin", { chainOnly: true, once: true, tags: ["souvenir"], ic: fin.ic, title: fin.title, t: fin.t, c: choices });
}

// ---------- 1. une forêt ----------
retard("foret", {
  ic: "🌳", l: "Planter une forêt", d: "Trois hectares de chênes et de châtaigniers. Les arbres ne sont pas pressés, toi non plus.", ages: [25, 68], money: 8000, cost: cost(0.04, 3000, 60000), w: 3,
  fit: (p) => (tier(p) >= 1 ? 1 : 0), years: [10, 16], because: "de planter une forêt",
  now: ["Tu fais planter trois hectares de jeunes arbres. Les voisins sourient en voyant les tuteurs, les arbres, eux, ne bougent pas.", { bonheur: 3, creatif: 1 }],
}, {
  ic: "🌳", title: "La forêt a grandi", t: "Les arbres ont pris de la hauteur sans que tu le voies vraiment. Un forestier te dit que le bois est mûr, et que ton domaine est devenu un petit lieu de promenade pour tout le canton.",
  c: [
    C("Vendre le bois", "🪵", [O((p) => 0.72, "La coupe est raisonnée et le bois part à bon prix.", { argent: (p) => sc(p, 0.12, 12000, 900000), bonheur: 2 }), O((p) => 0.28, "Une tempête couche le tiers des arbres avant la coupe. Tu sauves ce que tu peux.", { argent: (p) => sc(p, 0.04, 3000, 200000), bonheur: -3 })]),
    C("Ouvrir la forêt au public", "🥾", [O((p) => 0.8, "Sentiers balisés, cabane d'accueil et classes de découverte. Le canton t'en remercie.", { repute: 5, bonheur: 5, bonte: 2, argent: (p) => sc(p, 0.01, 800, 40000) }), O((p) => 0.2, "Des visiteurs laissent des déchets partout. Il faut tout nettoyer, mais ton nom reste associé à l'initiative.", { repute: 2, bonheur: 1, argent: -1500 })]),
    D("La laisser pousser", "🌲", "Tu ne touches à rien. Chaque promenade est un petit bonheur, et tes enfants savent déjà que la forêt leur reviendra.", { bonheur: 6, sante: 2, prudent: 1 }),
  ],
});

// ---------- 2. un terrain sans projet ----------
retard("terrain", {
  ic: "🏞️", l: "Acheter un terrain sans projet précis", d: "Une parcelle bon marché au bord d'un village. Elle ne sert à rien aujourd'hui, mais la commune grandit.", ages: [28, 70], money: 20000, cost: cost(0.08, 8000, 500000), w: 3,
  fit: (p) => (tier(p) >= 2 ? 1.1 : 0.4), years: [6, 14], because: "d'acheter un terrain sans projet précis",
  now: ["Tu signes chez le notaire pour une parcelle que personne ne voulait. Le vendeur te regarde en souriant, tu fais semblant de savoir ce que tu fais.", { prudent: 1, bonheur: 1 }],
}, {
  ic: "🏞️", title: "Le plan d'urbanisme change", t: "La commune vient de voter son nouveau plan d'urbanisme. Ton terrain est enfin concerné, et la lettre de la mairie dort sur ton bureau depuis ce matin.",
  c: [
    C("Le vendre à un promoteur", "🏗️", [O((p) => 0.55, "Le terrain est devenu constructible. Le promoteur double ta mise sans discuter.", { argent: (p) => sc(p, 0.3, 40000, 3000000), bonheur: 4 }), O((p) => 0.45, "Le terrain reste inconstructible. Le promoteur propose presque rien et tu hésites à accepter.", { argent: (p) => sc(p, 0.04, 3000, 200000), bonheur: -2 })]),
    C("Y construire toi-même", "🏠", [O((p) => 0.5, "Les travaux se passent bien. Tu possèdes désormais une maison neuve sur un terrain qui a pris de la valeur.", { argent: (p) => sc(p, 0.18, 20000, 1500000), bonheur: 5, repute: 1 }), O((p) => 0.5, "Les permis traînent, les coûts explosent et le chantier s'éternise. La maison sera belle, mais très chère.", { argent: (p) => -sc(p, 0.05, 4000, 200000), bonheur: -3, sante: -1 })]),
    D("Le garder encore", "⏳", "Tu ne vends rien. Chaque année la valeur monte un peu, et tu te dis que ta patience paiera.", { argent: (p) => sc(p, 0.05, 3000, 300000), prudent: 2 }),
  ],
});

// ---------- 3. une vigne et des bouteilles de garde ----------
retard("vigne", {
  ic: "🍇", l: "Planter une vigne et mettre du vin de garde", d: "Un petit coteau, quelques rangs de cépages anciens et des caisses qui dorment en cave.", ages: [28, 65], money: 30000, cost: cost(0.03, 4000, 80000), w: 3,
  fit: (p) => (tier(p) >= 2 ? 1.2 : 0.5), years: [9, 15], because: "de planter une vigne",
  now: ["Tu plantes les premiers rangs un matin de février, mains dans la terre froide. Un vieux vigneron te dit que tu comprendras dans dix ans.", { bonheur: 3, creatif: 2 }],
}, {
  ic: "🍷", title: "Le premier grand millésime", t: "Un critique de passage goûte ton vin à l'aveugle. Il reste silencieux de longues secondes, puis demande qui l'a fait. La cave sent le chêne et le temps.",
  c: [
    C("Mettre le vin en vente", "💶", [O((p) => 0.65, "Le millésime est salué par la presse. Les caisses partent en quelques semaines, à des prix que tu n'osais pas rêver.", { argent: (p) => sc(p, 0.1, 10000, 700000), repute: 4, bonheur: 5 }), O((p) => 0.35, "Le vin est bon, sans plus. Il part à un prix raisonnable chez des amateurs patients.", { argent: (p) => sc(p, 0.025, 2500, 120000), bonheur: 2 })]),
    C("Garder les meilleures bouteilles", "🍾", [O((p) => 0.7, "Tu gardes cent bouteilles pour tes enfants. Dans vingt ans, elles seront encore plus belles.", { bonheur: 5, repute: 2, prudent: 1 }), O((p) => 0.3, "Un bouchon capricieux gâche la moitié du lot. Les autres sont superbes quand même.", { bonheur: 1 })]),
    C("L'inscrire à un grand concours", "🏅", [O((p) => 0.35 + tr(p, "creatif") / 300, "Médaille d'or. Les commandes affluent et ta cave devient un lieu de pèlerinage.", { argent: (p) => sc(p, 0.12, 12000, 900000), repute: 7, bonheur: 6 }), O((p) => 0.65 - tr(p, "creatif") / 300, "Aucune médaille cette année. Le jury a préféré un voisin, que tu invites à dîner en grinçant des dents.", { repute: -1, bonheur: -1 })]),
  ],
});

// ---------- 4. un secret ----------
retard("secret", {
  ic: "🤐", l: "Enterrer un secret pour l'instant", d: "Une faute que personne ne connaît pèse sur toi. Tu choisis de ne rien dire, en espérant que le temps efface tout.", ages: [22, 75], w: 3,
  fit: (p) => (tr(p, "honnete") < 50 ? 1.4 : 0.7), years: [6, 16], because: "d'enterrer un secret",
  now: ["Tu ranges le secret tout au fond. Les premiers mois sont lourds, les années suivantes plus légères, jusqu'à ce que tu ne sentes presque plus rien.", { honnete: -1, bonheur: -1 }],
}, {
  ic: "🕵️", title: "Le secret remonte", t: "Une vieille connaissance croise ton chemin avec un document retrouvé au fond d'un carton. Elle ne demande rien pour l'instant, mais tu sais très bien de quoi elle parle.",
  c: [
    C("Tout avouer", "🗣️", [O((p) => 0.4 + tr(p, "honnete") / 200, "Tu parles le premier. On t'écoute, on te pardonne, et ta franchise finit par être respectée.", { honnete: 5, repute: 2, bonheur: 4 }), O((p) => 0.6 - tr(p, "honnete") / 200, "L'aveu fait du bruit. Certains te tournent le dos, d'autres respectent le courage, et les mois suivants sont durs.", { repute: -6, honnete: 3, bonheur: -3 })]),
    C("Nier en bloc", "🙅", [O((p) => 0.4, "Personne n'ose te contredire. Le dossier s'égare, et l'histoire s'éteint doucement.", { honnete: -2, bonheur: 1 }), O((p) => 0.6, "Le document circule malgré tout. Tu passes pour un menteur en plus d'avoir commis la faute.", { repute: -9, honnete: -4, bonheur: -6 })]),
    D("Acheter le silence", "💼", "Tu signes un chèque sans trop discuter. La personne disparaît, mais tu sais maintenant qu'on peut te faire payer.", { argent: (p) => -sc(p, 0.04, 2500, 250000), honnete: -2, bonheur: -2 }),
  ],
});

// ---------- 5. un jeune talent ----------
retard("mentor", {
  ic: "🌱", l: "Parrainer un jeune talent", d: "Tu paies des études à un jeune sans le sou et tu lui ouvres ton carnet d'adresses. Il promet de ne pas l'oublier.", ages: [30, 75], money: 6000, cost: cost(0.01, 600, 15000), w: 3,
  fit: (p) => (tr(p, "bonte") >= 45 ? 1.2 : 0.7), years: [7, 13], because: "de parrainer un jeune talent",
  now: ["Tu rencontres le jeune chaque mois, tu relis ses lettres de motivation et tu lui prêtes ton costume pour son premier entretien.", { bonte: 2, bonheur: 3 }],
}, {
  ic: "🎓", title: "Le jeune est devenu quelqu'un", t: "Une carte de visite arrive par la poste. Le jeune que tu avais aidé dirige maintenant sa propre équipe, et il souhaite te voir.",
  c: [
    C("Accepter son offre de s'associer", "🤝", [O((p) => 0.5 + tr(p, "bonte") / 300, "Il te traite en égal. Votre projet commun décolle et il répète partout que tu lui as sauvé la vie.", { argent: (p) => sc(p, 0.1, 8000, 800000), repute: 5, bonheur: 6 }), O((p) => 0.5 - tr(p, "bonte") / 300, "Il a changé. Il te prend de haut et profite de ton nom sans rien rendre. Tu coupes court avec amertume.", { argent: (p) => -sc(p, 0.02, 1500, 80000), repute: -2, bonheur: -4 })]),
    C("Rester simple spectateur", "📺", [O((p) => 0.8, "Tu le regardes réussir de loin, avec une fierté discrète que personne ne te vole.", { bonheur: 4, bonte: 1 }), O((p) => 0.2, "Il t'oublie dans ses remerciements. Tu souris, un peu piqué.", { bonheur: 0 })]),
    D("Lui présenter ton propre cercle", "📇", "Tu ouvres de nouvelles portes à ceux que tu connais. Chacun y trouve son compte et tu gagnes une réputation de faiseur de talents.", { repute: 4, bonheur: 3, rel: { ami: 4 } }),
  ],
});

// ---------- 6. une lettre à soi ----------
retard("lettre", {
  ic: "✉️", l: "Écrire une lettre à toi-même", d: "Quelques pages scellées dans une boîte en fer, à ouvrir dans vingt ans.", ages: [14, 52], w: 2, years: [16, 24], because: "d'écrire une lettre à toi-même",
  now: ["Tu écris à la lueur d'une lampe de bureau. Tu mets la boîte tout au fond d'une armoire, sans savoir si tu la retrouveras jamais.", { creatif: 1, bonheur: 2 }],
}, {
  ic: "📦", title: "La lettre retrouvée", t: "Un déménagement fait réapparaître une boîte en fer toute rouillée. À l'intérieur, une enveloppe à ton écriture et ces quelques mots, ouvre-moi quand tu auras tout oublié.",
  c: [
    C("La lire à voix haute devant tes proches", "👨‍👩‍👧", [O((p) => 0.5 + tier(p) * 0.06, "Tout le monde rit, puis se tait. Tu as fait des choses dont ce jeune toi-même aurait été fier.", { bonheur: 6, repute: 1, rel: { ami: 4 } }), O((p) => 0.5 - tier(p) * 0.06, "Tu avais promis des choses qui n'ont pas eu lieu. Tout le monde se tait un moment, puis on te serre dans les bras.", { bonheur: 2, bonte: 1 })]),
    C("La lire en tête à tête avec toi-même", "🪞", [O((p) => 0.4 + tier(p) * 0.08, "Tu relis chaque ligne. Tu es plus loin que prévu et tu t'en étonnes en souriant.", { bonheur: 5, courage: 1 }), O((p) => 0.6 - tier(p) * 0.08, "La lettre te rappelle des rêves que tu as laissés au bord de la route. Tu pleures un peu et tu repars avec une envie neuve.", { bonheur: -1, creatif: 2, courage: 1 })]),
    D("La brûler sans l'ouvrir", "🔥", "Tu regardes la boîte partir en fumée. Certaines choses doivent rester à l'état de promesses.", { bonheur: 1, prudent: -1 }),
  ],
});

// ---------- 7. une assurance-vie de longue durée ----------
retard("assurance", {
  ic: "🏦", l: "Verser sur une assurance-vie de longue durée", d: "Un gros versement aujourd'hui, un pactole à l'échéance, dans longtemps.", ages: [30, 56], money: 20000, cost: cost(0.1, 3000, 200000), w: 3,
  fit: (p) => (tr(p, "prudent") >= 45 ? 1.2 : 0.8), years: [12, 20], because: "de verser sur une assurance-vie de longue durée",
  now: ["Tu signes le contrat en soupirant devant le montant. Le conseiller sourit et t'assure que tu n'y penseras plus, c'est tout le principe.", { prudent: 2 }],
}, {
  ic: "🏦", title: "L'échéance arrive", t: "Une lettre de la banque annonce que ton contrat arrive à échéance. Tu avais presque oublié son existence, et le chiffre en bas de la page te fait relire trois fois.",
  c: [
    C("Encaisser", "💶", [O((p) => 0.75, "Le rendement a été bon. L'argent arrive sur ton compte et ouvre mille possibilités.", { argent: (p) => sc(p, 0.16, 15000, 5000000), bonheur: 4 }), O((p) => 0.25, "Les marchés n'ont pas été tendres. Tu récupères un peu plus que ta mise, c'est déjà ça.", { argent: (p) => sc(p, 0.06, 6000, 800000), bonheur: 1 })]),
    C("Tout transmettre à tes enfants", "👨‍👩‍👧", [O((p) => 0.9, "Tu transmets le capital avec un petit mot. Leur joie reste dans ta mémoire plus longtemps que l'argent.", { bonheur: 7, bonte: 2, repute: 2, argent: (p) => -sc(p, 0.02, 1000, 100000) }), O((p) => 0.1, "Une dispute éclate entre tes enfants sur le partage. Ça s'apaise avec du temps et de la patience.", { bonheur: -2, bonte: 1 })]),
    C("Tout réinvestir", "📈", [O((p) => 0.55, "Ton nouveau placement tient ses promesses. Le pactole grossit tranquillement.", { argent: (p) => sc(p, 0.22, 20000, 6000000), prudent: -1 }), O((p) => 0.45, "Un mauvais choix de placement mange une partie du capital. Tu apprends à tes dépens.", { argent: (p) => -sc(p, 0.04, 3000, 400000), bonheur: -3, prudent: 1 })]),
  ],
});

// ---------- 8. un service rendu sans rien demander ----------
retard("faveur", {
  ic: "🎁", l: "Rendre un service sans rien demander", d: "Un inconnu pressé a besoin d'un coup de main. Tu le lui donnes, et tu ne laisses pas ton nom.", ages: [20, 80], w: 3, years: [4, 12], because: "de rendre un service sans rien demander",
  now: ["Tu perds une journée entière et tu refuses qu'on te rembourse. L'inconnu part en te criant merci, sans même connaître ton prénom.", { bonte: 2, bonheur: 2, argent: -150 }],
}, {
  ic: "🤲", title: "La faveur revient", t: "Quelqu'un te reconnaît dans la rue et t'arrête. Il se rappelle très bien de ce que tu as fait pour lui, il y a des années. Il a aujourd'hui des moyens que tu ne soupçonnais pas.",
  c: [
    C("Accepter son aide", "💼", [O((p) => 0.65, "Il t'ouvre une porte inattendue, un poste, un contrat ou une introduction qui change tes années à venir.", { argent: (p) => sc(p, 0.08, 6000, 600000), repute: 3, bonheur: 5, bonte: 1 }), O((p) => 0.35, "L'aide est gentille mais maladroite. Tu en gardes surtout une belle amitié.", { bonheur: 4, rel: { ami: 6 } })]),
    D("Refuser par fierté", "🙅", "Tu lui serres la main et tu pars. Il insiste, tu refuses encore, et vous vous quittez en riant, avec chacun le sentiment d'avoir bien fait.", { bonheur: 2, honnete: 2, bonte: 1 }),
    D("Lui présenter un ami dans le besoin", "🤝", "Tu donnes cette chance à quelqu'un d'autre. L'ami en sera reconnaissant toute sa vie, et ta bonté passe de bouche en bouche.", { bonte: 3, repute: 4, bonheur: 5, rel: { ami: 6 } }),
  ],
});

// ---------- 9. un procès au long cours ----------
retard("proces", {
  ic: "⚖️", l: "Lancer un procès au long cours", d: "Quelqu'un t'a lésé et tu décides d'aller jusqu'au bout. L'avocat prévient, ce sera long.", ages: [25, 78], money: 6000, cost: cost(0.02, 1500, 60000), w: 2,
  fit: (p) => (tr(p, "courage") >= 45 ? 1.2 : 0.7), years: [4, 8], because: "de lancer un procès",
  now: ["Tu signes la procuration et tu règles la provision. Pendant des mois, tu reçois des courriers à l'en-tête de tribunaux dont tu ignorais l'existence.", { courage: 2, bonheur: -2 }],
}, {
  ic: "🏛️", title: "Le verdict approche", t: "Le tribunal a enfin fixé la date de l'audience finale. Ton avocat est confiant, la partie adverse beaucoup moins, mais personne ne peut jurer de rien.",
  c: [
    C("Aller jusqu'au jugement", "⚖️", [O((p) => 0.55 + tr(p, "honnete") / 600, "Le jugement te donne raison. Les dommages et intérêts couvrent largement tes frais et la justice te rend un peu de sérénité.", { argent: (p) => sc(p, 0.1, 8000, 700000), repute: 3, bonheur: 5 }), O((p) => 0.45 - tr(p, "honnete") / 600, "Le tribunal te donne tort sur l'essentiel. Tu paies les frais et tu comprends mieux certaines expressions sur la lenteur de la justice.", { argent: (p) => -sc(p, 0.04, 3000, 250000), bonheur: -5, repute: -1 })]),
    C("Négocier un accord à l'amiable", "🤝", [O((p) => 0.85, "Un accord est signé avant l'audience. Tu récupères une bonne partie de ta mise et tu passes à autre chose.", { argent: (p) => sc(p, 0.04, 3000, 250000), bonheur: 3 }), O((p) => 0.15, "L'autre partie se rétracte à la dernière minute. Il faut tout recommencer.", { bonheur: -3, argent: -1200 })]),
    D("Faire appel", "🔁", "Tu fais appel par principe. Trois ans de plus, des frais en plus, mais l'envie de savoir pour de bon.", { courage: 2, bonheur: -2, argent: (p) => -sc(p, 0.01, 800, 50000) }),
  ],
});

// ---------- 10. les études d'un enfant ----------
const kidSmall = (p) => p.npcs.some((n) => n.kind === "child" && n.alive && n.age <= 12);
retard("etudes", {
  ic: "🎒", l: "Mettre de côté pour les études d'un enfant", d: "Chaque mois un peu d'argent sur un compte à son nom, pour qu'il ait le choix le moment venu.", ages: [22, 60], money: 8000, cost: cost(0.05, 2000, 60000), w: 4,
  fit: (p) => (kidSmall(p) ? 1.6 : 0), years: [7, 13], because: "de mettre de côté pour les études d'un enfant",
  now: ["Tu ouvres un compte à son nom, avec un premier virement et un petit mot glissé dans le carnet. Il joue à côté et ne comprend pas pourquoi tu souris autant.", { bonte: 1, bonheur: 3, prudent: 1 }],
}, {
  ic: "🎓", title: "Le grand départ", t: "Ton enfant a presque l'âge de choisir ses études. Le compte est là, bien rempli, et tu mesures pour la première fois ce que tu lui offres en le laissant libre.",
  c: [
    C("Financer la grande école de son choix", "🏫", [O((p) => 0.85, "L'enfant entre dans l'école de ses rêves. Il te remercie et tu gardes cet instant en mémoire pour toujours.", { argent: (p) => -sc(p, 0.04, 2000, 150000), bonheur: 7, bonte: 2, repute: 2 }), O((p) => 0.15, "L'enfant change d'avis au dernier moment. Tu paies quand même une partie des frais pour qu'il tente autre chose.", { argent: (p) => -sc(p, 0.02, 1000, 80000), bonheur: 2 })]),
    D("Lui laisser choisir son chemin", "🧭", "Il voyage, essaie, hésite. Un an plus tard, il sait ce qu'il veut. Tu l'écoutes plus que tu ne le conseilles.", { bonheur: 6, bonte: 2, rel: { child: 5 } }),
    C("Utiliser l'argent pour toi", "🏖️", [O((p) => 0.5, "Tu changes de voiture et partes en voyage. L'enfant ne dit rien, mais ses yeux en disent long.", { bonheur: 2, bonte: -3, repute: -2, rel: { child: -8 } }), O((p) => 0.5, "Tu t'en veux dès le lendemain. Tu rembourses ce que tu peux et tu t'excuses sincèrement.", { bonheur: -2, honnete: 2, argent: -800, rel: { child: -2 } })]),
  ],
});

// ---------- 11. la maison de famille ----------
retard("maison", {
  ic: "🏡", l: "Racheter la maison de famille", d: "Tu rachètes la vieille maison à tes parents pour qu'elle ne quitte jamais la famille.", ages: [30, 66], money: 40000, cost: cost(0.15, 15000, 600000), w: 3,
  fit: (p) => (p.npcs.some((n) => (n.kind === "mere" || n.kind === "pere") && n.alive) ? 1.3 : 0.3), years: [10, 20], because: "de racheter la maison de famille",
  now: ["Tu signes l'acte dans la cuisine où tu as fait tes devoirs. Ta mère pleure un peu, ton père affirme que c'est la poussière.", { bonheur: 4, bonte: 1 }],
}, {
  ic: "🏡", title: "La maison réclame des travaux", t: "La vieille maison craque de partout. Le toit, la charpente, les fenêtres, tout réclame une attention que tu repoussais depuis des années. L'artisan hoche la tête et prononce un chiffre.",
  c: [
    C("Tout rénover", "🔨", [O((p) => 0.65, "Les travaux durent un an mais la maison renaît. Sa valeur double et la famille s'y réunit tous les étés.", { argent: (p) => -sc(p, 0.06, 6000, 300000), bonheur: 7, repute: 2 }), O((p) => 0.35, "Une mauvaise surprise sous le plancher fait grimper la facture. La maison reste magnifique, ton compte en banque moins.", { argent: (p) => -sc(p, 0.1, 9000, 500000), bonheur: 3, sante: -1 })]),
    C("La vendre", "💶", [O((p) => 0.7, "Un couple d'architectes tombe amoureux du lieu. Tu vends avec une belle plus-value et un peu de mélancolie.", { argent: (p) => sc(p, 0.22, 20000, 2000000), bonheur: -1 }), O((p) => 0.3, "La vente est difficile, l'estimation était trop optimiste. Tu cèdes la maison un peu en dessous de ce que tu espérais.", { argent: (p) => sc(p, 0.08, 8000, 600000), bonheur: -3 })]),
    D("La garder telle quelle", "🕰️", "Tu bouches les fuites, tu ranges le salon, et tu laisses la maison vivre à son rythme. Elle a l'air plus vieille que toi et plus heureuse aussi.", { bonheur: 4, prudent: 1, argent: -1800 }),
  ],
});

// ---------- 12. un livre écrit sans éditeur ----------
retard("livre", {
  ic: "📚", l: "Écrire un livre sans éditeur", d: "Chaque soir quelques pages, sans savoir si quelqu'un les lira un jour.", ages: [20, 80], w: 3,
  fit: (p) => (tr(p, "creatif") >= 45 ? 1.4 : 0.5), years: [3, 9], because: "d'écrire un livre sans éditeur",
  now: ["Tu écris à la même heure chaque soir, une tisane à côté de l'ordinateur. Les chapitres s'enchaînent, les personnages te parlent presque.", { creatif: 3, bonheur: 3 }],
}, {
  ic: "📖", title: "Le manuscrit", t: "Le manuscrit est enfin fini. Trois cent douze pages sagement rangées dans un classeur, et la question de savoir ce que tu vas en faire.",
  c: [
    C("L'envoyer à des éditeurs", "✉️", [O((p) => 0.18 + tr(p, "creatif") / 300 + p.stats.intel / 500, "Un éditeur te rappelle. Le livre sort, les critiques sont chaleureuses et tu reçois ta première invitation à une librairie.", { argent: (p) => sc(p, 0.04, 3000, 200000), repute: 6, creatif: 3, bonheur: 7 }), O((p) => 0.82 - tr(p, "creatif") / 300 - p.stats.intel / 500, "Dix lettres de refus polies. La onzième est plus encourageante, mais le chemin sera long.", { bonheur: -2, creatif: 1, courage: 1 })]),
    C("Le publier toi-même", "🖨️", [O((p) => 0.4, "Quelques centaines d'exemplaires, un cercle de lecteurs fidèles et des messages touchants. Ça ne rend pas riche, mais ça rend heureux.", { argent: (p) => sc(p, 0.01, 800, 30000), repute: 2, bonheur: 5, creatif: 2 }), O((p) => 0.6, "Les cartons restent dans le garage. Tu en offres à tes amis, qui les lisent avec une politesse touchante.", { argent: -900, bonheur: 1, creatif: 1 })]),
    D("Le ranger dans un tiroir", "🗄️", "Le classeur dort avec les vieilles factures. Tu sais qu'il est là, et c'est déjà un peu de bonheur.", { bonheur: 2, creatif: 1 }),
  ],
});

// ---------- 13. la santé sacrifiée au travail ----------
retard("surmenage", {
  ic: "⏱️", l: "Sacrifier ta santé à une grosse période de travail", d: "Des horaires fous, des nuits courtes et une belle prime à la clé. Le corps tiendra, forcément.", ages: [26, 60], need: { job: true }, w: 3,
  fit: (p) => (p.stats.sante >= 50 ? 1.1 : 0.4), years: [8, 16], because: "de sacrifier ta santé à une grosse période de travail",
  now: ["Tu enchaînes les semaines à soixante heures. La prime arrive, avec un petit goût de poussière et de café froid.", { argent: (p) => sc(p, 0.03, 2500, 120000), sante: -3, bonheur: -1, repute: 1 }],
}, {
  ic: "🩺", title: "La facture santé", t: "Un matin ordinaire, ton corps te refuse tout service. Le médecin hoche la tête sans surprise et pose la question qui fâche, quand as-tu pris du repos pour la dernière fois.",
  c: [
    C("Te faire soigner sérieusement", "🏥", [O((p) => 0.8, "Trois mois de soins et de repos. Tu en ressors plus lent mais bien plus lucide sur ce qui compte.", { sante: 5, bonheur: 3, argent: (p) => -sc(p, 0.015, 1000, 40000), prudent: 2 }), O((p) => 0.2, "Les soins sont plus longs que prévu. Tu garderas des séquelles, mais tu t'en sors.", { sante: -4, bonheur: -3, argent: (p) => -sc(p, 0.03, 2000, 80000) })]),
    D("Changer de rythme pour de bon", "🌿", "Tu réduis tes horaires, tu marches chaque matin et tu apprends à dire non. Ta carrière avance moins vite, ta vie beaucoup mieux.", { sante: 6, bonheur: 6, prudent: 2, argent: (p) => -sc(p, 0.01, 500, 25000) }),
    C("Continuer comme avant", "🏃", [O((p) => 0.5, "Ton corps encaisse encore un an. Ton médecin ne dit plus rien, il se contente de soupirer.", { sante: -5, bonheur: -2, argent: (p) => sc(p, 0.02, 1500, 80000) }), O((p) => 0.5, "Un malaise te cloue à l'hôpital trois semaines. Cette fois tu écoutes les médecins, et tu ne recommenceras pas.", { sante: -8, bonheur: -5, argent: (p) => -sc(p, 0.02, 1500, 60000) })]),
  ],
});
