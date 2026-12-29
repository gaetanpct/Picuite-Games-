// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 50_adulte ----------
{
// Adultes (30 à 59 ans) — maison, famille, argent, milieu de vie
const { ev, flash, O, C, D } = require("../kit");

ev("achat_appart", {
  ages: [25, 55], tags: ["logement", "argent"], ic: "🏢🔑", w: 5, need: { noasset: "immo", money: [8000, null], job: true }, roll: { bien: ["un deux-pièces lumineux", "un petit loft sous les toits", "un appartement avec vue sur un parking", "un trois-pièces refait à neuf"] },
  t: "Tu visites $bien. L'agent immobilier parle vite et souligne qu'il y a « beaucoup de potentiel ». Cela veut souvent dire beaucoup de travaux.",
  c: [
    C("Acheter à crédit", "🏢", [O(0.75, "Tu signes chez le notaire. Un toit à toi et une dette à ta mesure.", { item: "appart", dette: 150000, argent: -12000, home: "own", bonheur: 6, prudent: 2 }), O(0.25, "Les travaux explosent le budget. Mais l'appartement est ravissant.", { item: "appart", dette: 165000, argent: -18000, home: "own", bonheur: 3 })], { cost: 8000 }),
    D("Continuer à louer", "📄", "Tu gardes ta liberté, ton propriétaire garde son pactole.", { prudent: 1, bonheur: 0 }),
    D("Choisir un studio moins cher", "🛋️", "Plus modeste, plus raisonnable. Les murs sont fins mais le prix aussi.", { item: "studio", dette: 70000, argent: -8000, home: "own", prudent: 3, bonheur: 3 }, { cost: 8000 }),
  ],
});

ev("achat_maison", {
  ages: [30, 55], tags: ["logement", "argent"], ic: "🏡🌳", w: 4, need: { noasset: "immo", money: [20000, null], partner: true },
  t: "Avec la famille qui s'agrandit, un jardin ne serait pas de refus. Une maison de campagne est en vente, et son propriétaire jure que le toit « ne fuit presque pas ».",
  c: [
    C("L'acheter", "🏡", [O(0.7, "Un jardin, un verger, un chat qui adopte le canapé. Tu es chez toi.", { item: "maison", dette: 220000, argent: -25000, home: "own", bonheur: 8, prudent: 1 }), O(0.3, "Le toit fuit vraiment. Les travaux dévorent tes économies.", { item: "maison", dette: 240000, argent: -40000, home: "own", bonheur: 3 })], { cost: 20000 }),
    D("Visiter d'autres biens", "🔎", "Tu en vois dix. Aucun ne te plaît complètement.", { prudent: 2 }),
  ],
});

ev("enfant_naissance", {
  ages: [24, 42], tags: ["famille"], ic: "👶🍼", w: 5, need: { partner: true, kids: [0, 3] }, once: false, cool: 3,
  t: "Une nouvelle inattendue, ou attendue depuis longtemps. Un bébé va arriver dans la famille. Les nuits blanches commencent à neuf mois.",
  c: [
    D("L'accueillir avec joie", "👶", "Le petit paquet de joie arrive. Il a ton nez et la voix de ton beau-père.", { born: 1, bonheur: 8, bonte: 3, argent: -800, sante: -2 }),
    C("Se préparer financièrement", "🧮", [O(1, "Budget, berceau, couches. Tout est prêt, ou presque.", { born: 1, bonheur: 7, prudent: 3, argent: -1200 })], { cost: 1200 }),
  ],
});

ev("enfant_premier_mot", {
  ages: [26, 50], tags: ["famille"], ic: "🗣️👶", w: 5, need: { rel: "child" }, who: { enfant: "child" },
  t: "$enfant prononce son premier mot. Tout le monde attend « papa » ou « maman ». Il dit « tarte ».",
  c: [
    D("Filmer le moment", "📹", "La vidéo fera le tour de la famille. Des larmes de rire coulent.", { bonheur: 5, rel: { enfant: 8 } }),
    D("Lui apprendre d'autres mots", "📖", "Ses progrès sont fulgurants. Un petit génie en vue.", { bonte: 2, rel: { enfant: 6 } }),
  ],
});

ev("ado_en_crise", {
  ages: [38, 55], tags: ["famille"], ic: "😤🚪", w: 5, need: { rel: "child" }, who: { enfant: "child" },
  t: "$enfant claque la porte de sa chambre pour la quatrième fois cette semaine. Il communique désormais par grognements et par emojis.",
  c: [
    D("Lui parler calmement", "🗣️", "Après trois tentatives et un chocolat chaud, il lâche quelques mots. C'est déjà beaucoup.", { bonte: 2, bonheur: 2, rel: { enfant: 8 } }),
    C("Serrer la vis", "🔒", [O(0.4, "Il obéit, boudeur. L'ambiance est glaciale.", { rel: { enfant: -8 }, bonheur: -3 }), O(0.6, "Il se rebelle encore plus fort. Le conflit dure des mois.", { rel: { enfant: -15 }, bonheur: -5, sante: -2 })], { risk: 1 }),
    D("Laisser couler", "🌊", "Tu attends que ça passe. Ça finit par passer, un peu.", { prudent: 1, rel: { enfant: -2 } }),
  ],
});

ev("divorce_orage", {
  ages: [28, 65], tags: ["amour"], ic: "💔📃", w: 3, need: { partner: "marie" }, who: { conjoint: "spouse" },
  t: "Les disputes s'enchaînent, les silences aussi. $conjoint prononce enfin le mot que vous évitiez tous deux depuis des mois.",
  c: [
    C("Accepter le divorce", "📃", [O(0.6, "Séparation à l'amiable. Il reste de la tendresse, et de la paperasse.", { drop: "conjoint", argent: -4000, bonheur: -5 }), O(0.4, "Un divorce houleux, des avocats, des cartons. Ça te coûte cher.", { drop: "conjoint", argent: -15000, bonheur: -7, repute: -2 })]),
    C("Tenter une thérapie de couple", "🛋️", [O(0.55, "Vous apprenez à vous parler. Le couple s'en sort.", { rel: { conjoint: 18 }, bonheur: 5, argent: -600 }), O(0.45, "Cela ne marche pas. Vous vous séparez quand même.", { drop: "conjoint", bonheur: -6, argent: -2500 })], { cost: 600 }),
  ],
});

ev("mariage_demande", {
  ages: [22, 55], tags: ["amour"], ic: "💍💒", w: 6, need: { partner: "couple" }, who: { conjoint: "partner" },
  t: "Les années passent avec $conjoint. Un matin, l'idée de passer ta vie ensemble te paraît comme une évidence. Le moment est peut-être venu de dire « oui » ou de poser la question.",
  c: [
    C("Faire ta demande", "💍", [O(0.8, "Oui ! Le mariage se prépare, avec ses listes d'invités et ses querelles familiales.", { becomes: { conjoint: "spouse" }, bonheur: 9, argent: -4000, pub: "💍 $nom se marie." }), O(0.2, "Non, pas maintenant. Tu avales ta salive, la vie continue.", { bonheur: -5, rel: { conjoint: -10 } })], { cost: 2000, risk: 1 }),
    D("Attendre encore", "⏳", "L'amour n'est pas pressé. Ou toi, peut-être.", { prudent: 2 }),
    D("Se pacser discrètement", "📋", "Une signature dans une mairie, deux témoins, un sandwich. Très bien.", { becomes: { conjoint: "spouse" }, prudent: 2, bonheur: 4, argent: -200 }),
  ],
});

ev("infidelite", {
  ages: [26, 58], tags: ["amour", "mature"], ic: "💋🤫", w: 3, need: { partner: true }, who: { conjoint: "partner" },
  t: "Un collègue, une rencontre de vacances, un regard appuyé... La tentation frappe à ta porte, avec un sourire trop beau pour être honnête.",
  c: [
    C("Céder à la tentation", "😈", [O(0.5, "L'aventure reste secrète... pour l'instant. Tu portes un secret lourd.", { honnete: -4, bonheur: 2, flag: "secret_infidele" }), O(0.5, "Tout se sait. $conjoint part en claquant la porte.", { honnete: -4, drop: "conjoint", bonheur: -8, repute: -4 })], { risk: 2 }),
    D("Résister", "🛡️", "Tu rentres à la maison, plus fidèle que jamais.", { honnete: 3, rel: { conjoint: 6 }, bonheur: 1 }),
    D("Avouer tes tentations", "🗣️", "Une conversation difficile mais sincère. Ça rapproche, parfois.", { honnete: 4, rel: { conjoint: 4 } }),
  ],
});

ev("crise_quarantaine", {
  ages: [40, 50], tags: ["loufoque"], ic: "🏍️🎸", w: 6, once: true,
  t: "Un matin, tu te regardes dans le miroir et tu te dis que ta vie manque de vroum-vroum. L'envie d'acheter une moto, de changer de tête ou de partir faire le tour du monde te prend soudainement.",
  c: [
    C("Acheter une moto", "🏍️", [O(0.6, "Tu roules les cheveux au vent. Les voisins applaudissent, ton conjoint soupire.", { sport: 2, bonheur: 6, argent: -9000, charme: 2, item: { kind: "voiture", name: "Moto de crise", value: 8000 } }), O(0.4, "Tu glisses sur une plaque de gravier. Ton orgueil est plus abîmé que la moto.", { sante: -5, bonheur: -2, argent: -9000, item: { kind: "voiture", name: "Moto de crise", value: 5000 } })], { cost: 9000, risk: 1 }),
    D("Apprendre la guitare", "🎸", "Trois accords, un public de chats. Tu as retrouvé ta jeunesse.", { creatif: 4, bonheur: 4 }),
    D("Rester raisonnable", "🧘", "Tu prends une tisane. La crise passe, ou prend de l'altitude.", { prudent: 3, bonheur: 0 }),
    C("Changer de vie radicalement", "🌴", [O(0.4, "Tu ouvres une crêperie à l'autre bout du pays. Les débuts sont durs mais joyeux.", { courage: 5, bonheur: 5, argent: -8000, city: true, quit: true, job: "resto:1" }), O(0.6, "Tu y renonces au dernier moment, un peu honteux.", { bonheur: -2 })], { cost: 8000, risk: 2 }),
  ],
});

ev("surendettement_alerte", {
  ages: [25, 70], tags: ["argent"], ic: "📉🧾", w: 5, need: { debt: [20000, null], money: [null, 1500] },
  t: "Les lettres de la banque s'accumulent comme les feuilles mortes en novembre. Ton compte est à sec, les mensualités ne passent plus.",
  c: [
    C("Négocier un étalement", "🤝", [O(0.6, "La banque accepte de lisser les paiements. Un répit.", { dette: -2000, prudent: 3, bonheur: 1 }), O(0.4, "La banque reste inflexible.", { bonheur: -3, honnete: 1 })]),
    C("Vendre des biens", "🏷️", [O(1, "Tu cèdes ce que tu peux. Ça fait mal mais ça soulage.", { sell: "voiture", bonheur: -3, prudent: 2 })]),
    C("Demander l'aide de proches", "🙏", [O(0.5, "Un proche te tend la main sans condition.", { argent: 3000, bonheur: 2, bonte: 1 }), O(0.5, "Personne ne peut t'aider. Tu te sens très seul.", { bonheur: -4 })]),
    D("Faire le dos rond", "🐢", "Tu fermes les yeux, les intérêts continuent leur marche.", { dette: 1500, bonheur: -4, sante: -2 }),
  ],
});

ev("surendettement_spirale", {
  ages: [25, 70], tags: ["argent"], ic: "🌀💶", w: 3, need: { debt: [60000, null] }, once: false, cool: 6,
  t: "Les intérêts s'accumulent. Un huissier te laisse un petit mot poli accompagné d'un grand formulaire. La situation devient grave.",
  c: [
    C("Déposer un dossier de surendettement", "📁", [O(0.7, "Une commission efface une partie de la dette. Tu repars de zéro, bruyamment.", { dette: -30000, repute: -3, bonheur: 2 }), O(0.3, "Le dossier est recalé, un casse-tête.", { bonheur: -4 })]),
    D("Travailler le week-end", "🛠️", "Tu cumules les emplois. Tes yeux sont rouges, ton compte l'est moins.", { argent: 5000, sante: -4, bonheur: -3 }),
  ],
});

ev("surendettement_miracle", {
  chainOnly: true, ic: "🎰", tags: ["argent"], once: false,
  t: "Un billet oublié dans un vieux livre gagne un lot au tirage.",
  c: [D("Quel bol !", "🍀", "Une somme inespérée qui tombe pile.", { argent: 8000, bonheur: 6 })],
});

ev("impots_controle", {
  ages: [28, 80], tags: ["argent"], ic: "🧾🕵️", w: 4, need: { net: [30000, null] }, roll: { somme: [800, 9000, 100] },
  t: "Une lettre sévère te convoque à un contrôle fiscal. Le fisc a détecté « une incohérence » dans tes déclarations, ce qui veut dire qu'il cherche.",
  c: [
    C("Tout expliquer calmement", "🧮", [O(0.6, "Tout est en ordre, ou presque. Tu paies un petit complément.", { argent: (p, x) => -x.vals.somme / 4, honnete: 2 }), O(0.4, "Le fisc te redresse, tu paies lourdement.", { argent: (p, x) => -x.vals.somme, bonheur: -3 })]),
    C("Embaucher un expert comptable", "🧑‍💼", [O(0.8, "L'expert trouve la faille. Tu paies un peu, mais moins.", { argent: (p, x) => -x.vals.somme / 6 - 400, prudent: 2 }), O(0.2, "L'expert coûte plus que le redressement.", { argent: -2500 })], { cost: 400 }),
    C("Tenter de cacher des revenus", "🕶️", [O(0.35, "Ça passe. Le fisc est distrait.", { argent: 0, honnete: -3, courage: 1 }), O(0.65, "Fraude fiscale. Amende salée.", { argent: (p, x) => -x.vals.somme * 2, honnete: -4, repute: -4, record: 1 })], { risk: 2 }),
  ],
});

ev("assurance_vie_conseil", {
  ages: [30, 65], tags: ["argent"], ic: "📈🏦", w: 4, need: { money: [10000, null] },
  t: "Un ami te parle d'assurance-vie, de plans d'épargne, de placements diversifiés. Il ne sait pas vraiment de quoi il parle, mais il le dit avec aplomb.",
  c: [
    D("Épargner régulièrement", "🐷", "Rien de spectaculaire, mais ça grossit tranquillement.", { argent: -5000, item: { kind: "livret", name: "Assurance-vie", value: 5200 }, prudent: 3 }, { cost: 5000 }),
    C("Placer en actions", "📊", [O(0.6, "Le marché sourit. Ton portefeuille aussi.", { argent: -5000, item: { kind: "actions", name: "Portefeuille d'actions", value: 6200 }, ambition: 2 }), O(0.4, "Le marché grimace. Tu relativises.", { argent: -5000, item: { kind: "actions", name: "Portefeuille d'actions", value: 3600 }, bonheur: -2 })], { cost: 5000, risk: 1 }),
    D("Garder l'argent liquide", "💵", "Tu dors mieux avec tes billets sous le matelas.", { prudent: 2, bonheur: 1 }),
  ],
});

ev("voisin_conflit", {
  ages: [25, 80], tags: ["social"], ic: "🌳🪚", w: 5, who: { voisin: "neighbor" },
  t: "$voisin a taillé ta haie en pensant qu'elle était à lui. Maintenant, elle ressemble à un hérisson déprimé.",
  c: [
    D("Discuter calmement", "🕊️", "Il s'excuse, offre deux bouteilles de vin. L'affaire est close.", { bonte: 2, rel: { voisin: 8 }, bonheur: 1 }),
    C("Porter plainte", "⚖️", [O(0.5, "Le tribunal te donne raison. Il paie, la haie repousse.", { argent: 400, rel: { voisin: -15 }, bonheur: -1 }), O(0.5, "La procédure dure des mois et coûte plus que la haie.", { argent: -700, bonheur: -3, rel: { voisin: -20 } })]),
    C("Se venger en plantant du bambou", "🎋", [O(0.5, "Le bambou envahit son jardin. Il t'écrit un mot salé.", { creatif: 2, bonte: -2, rel: { voisin: -12 }, bonheur: 2 }), O(0.5, "Le bambou traverse ta propre cave.", { argent: -1200, bonheur: -3 })], { risk: 1 }),
  ],
});

ev("fete_voisins_chaos", {
  ages: [26, 75], tags: ["social", "loufoque"], ic: "🥗🎈", w: 4, who: { voisin: "neighbor" },
  t: "La fête des voisins tourne au concours de salades. $voisin a apporté une quiche suspecte, une autre voisine un accordéon, et un enfant un vrai serpent.",
  c: [
    D("Goûter à la quiche", "🥧", "C'est délicieux. Étrange mais délicieux.", { bonheur: 3, rel: { voisin: 6 } }),
    D("Prendre l'accordéon", "🪗", "Tu joues faux avec panache. Les voisins reprennent en chœur.", { creatif: 3, sociable: 3, bonheur: 4 }),
    D("Éviter le serpent", "🐍", "Tu restes à un mètre de l'enfant. Le serpent te fixe quand même.", { prudent: 2, bonheur: 0 }),
  ],
});

ev("demenagement_famille", {
  ages: [30, 55], tags: ["logement"], ic: "📦🧸", w: 3, need: { rel: "child" },
  t: "Les enfants grandissent, les pièces rétrécissent. Une opportunité d'emménager dans un quartier plus calme se présente.",
  c: [
    D("Déménager", "🚚", "Les cartons s'empilent, les souvenirs aussi. Un nouveau quartier, de nouvelles habitudes.", { argent: -2500, city: true, bonheur: 2 }, { cost: 2500 }),
    D("Rester, tout agrandir", "🔨", "Des travaux, de la poussière, un salon agrandi.", { argent: -6000, bonheur: 3, prudent: 1 }, { cost: 6000 }),
  ],
});

ev("anniversaire_30", {
  ages: [30, 30], must: 3, tags: ["jalon"], ic: "🎂3️⃣0️⃣", w: 5,
  t: "Tes 30 ans. Ta mère t'envoie un message « Alors, les petits-enfants ? », ton ami t'offre un cadeau de « vieux ».",
  c: [
    D("Faire une grande fête", "🎉", "Tout le monde est là, la piste de danse tremble.", { bonheur: 6, sociable: 3, argent: -500 }),
    D("Bilan de vie sérieux", "📓", "Tu écris ce que tu veux, ce qui te manque, ce que tu pourrais changer.", { prudent: 3, ambition: 3, intel: 1 }),
    D("Ignorer l'événement", "🙈", "Tu fais comme si de rien n'était. La date a bien eu lieu quand même.", { bonheur: -1 }),
  ],
});

ev("anniversaire_40", {
  ages: [40, 40], must: 3, tags: ["jalon"], ic: "🎂4️⃣0️⃣", w: 5,
  t: "Quarante ans. Les copains t'offrent un gâteau en forme de déambulateur, tes enfants te trouvent « presque vieux{|ille} ».",
  c: [
    D("Rire de tout cela", "😂", "L'humour est ton meilleur lifting.", { bonheur: 4, sociable: 2 }),
    D("Se mettre au sport", "🏃", "Tu t'inscris à la salle. Trois fois. Puis plus.", { sport: 3, sante: 2, bonheur: 1 }),
    D("Faire un bilan", "🧾", "Tu relis tes carnets et tes comptes. Il reste beaucoup à faire.", { ambition: 2, prudent: 2 }),
  ],
});

ev("anniversaire_50", {
  ages: [50, 50], must: 3, tags: ["jalon"], ic: "🎂5️⃣0️⃣", w: 5,
  t: "Cinquante ans ! Une carte de l'assurance santé t'attend dans la boîte aux lettres, ainsi qu'une invitation à un dépistage.",
  c: [
    D("Faire un bilan de santé complet", "🩺", "Quelques ajustements, un régime. Rien de grave.", { sante: 4, prudent: 3 }, { cost: 300 }),
    D("Fêter les 50 ans avec faste", "🥳", "Banquet, discours, photos gênantes. Tu es adoré{|e}.", { bonheur: 6, sante: -1, argent: -1500 }),
    D("Ignorer le sujet", "😶", "Tu ne veux pas y penser. Ton dos y pense pour toi.", { sante: -1 }),
  ],
});

ev("carriere_pause_burnout", {
  ages: [28, 58], tags: ["travail", "sante"], ic: "🔥🥵", w: 4, need: { job: true, stat: { sante: [null, 55] } },
  t: "Ton corps te lâche en plein dossier. Épuisement, insomnies, cheveux qui tombent. Le médecin parle de burn-out et d'arrêt de travail.",
  c: [
    D("Prendre le repos prescrit", "🛏️", "Tu reprends doucement, plus lucide et plus sage.", { sante: 8, bonheur: 3, perf: -8, argent: -1500 }),
    C("Continuer coûte que coûte", "💪", [O(0.4, "Tu tiens bon, avec des cernes comme des soucoupes.", { perf: 6, sante: -6, ambition: 2 }), O(0.6, "Tu t'effondres au bureau. Arrêt forcé.", { sante: -10, bonheur: -5, perf: -10, argent: -3000 })], { risk: 2 }),
    D("Démissionner et changer de vie", "🚪", "Tu pars avec un carton et un soupir de soulagement.", { quit: true, sante: 6, bonheur: 4, courage: 3, jobHunt: true }),
  ],
});

ev("jeu_loterie_gagnant", {
  ages: [24, 80], tags: ["argent", "loufoque"], ic: "🎟️💰", w: 2, roll: { somme: [5000, 120000, 5000] },
  t: "Le numéro tiré à la loterie locale est le tien. Il y a $somme à la clé, et une photo avec un énorme chèque en carton.",
  c: [
    D("Empocher et placer prudemment", "🏦", "Tu rédiges un testament et un plan d'épargne. Tu dors toujours aussi bien.", { argent: (p, x) => x.vals.somme, prudent: 3, ambition: 1 }),
    D("Faire la fête pendant des mois", "🍾", "Un an de folies, de cadeaux et de dîners.", { argent: (p, x) => x.vals.somme * 0.3, bonheur: 9, sante: -2, sociable: 3 }),
    D("Partager avec tes proches", "🎁", "Chacun reçoit sa part, tes proches t'adorent.", { argent: (p, x) => x.vals.somme * 0.5, bonte: 5, repute: 4, bonheur: 5 }),
  ],
});

ev("voyage_luxe_cruise", {
  ages: [35, 75], tags: ["voyage", "argent"], ic: "🛳️🍸", w: 4, need: { money: [6000, null] },
  t: "Une croisière autour de la Méditerranée en cabine avec hublot. Le buffet est interminable, le capitaine a des moustaches de roman.",
  c: [
    D("Réserver la suite", "🛳️", "Le luxe t'enveloppe comme une couverture chaude.", { bonheur: 8, sante: 2, argent: -5500, charme: 1 }, { cost: 5500 }),
    D("Cabine bon marché", "🛏️", "Une cabine sans hublot mais avec des souvenirs.", { bonheur: 5, argent: -2000 }, { cost: 2000 }),
    D("Rester chez soi", "🏡", "Ton jardin est une croisière suffisante.", { prudent: 2, bonheur: 1 }),
  ],
});

ev("mecenat_mairie", {
  ages: [35, 70], tags: ["social", "argent"], ic: "🏛️🏅", w: 3, need: { net: [100000, null] },
  t: "Le maire te sollicite pour financer la rénovation de la place du village. Une plaque à ton nom est promise, avec ta photo de profil.",
  c: [
    D("Financer généreusement", "🎖️", "Tu deviens un notable de la commune. Ta plaque brille au soleil.", { argent: -8000, repute: 8, bonte: 3, bonheur: 4 }, { cost: 8000 }),
    D("Verser une petite somme", "🤲", "Un geste, une mention en bas de page.", { argent: -1000, repute: 2, bonte: 1 }, { cost: 1000 }),
    D("Refuser net", "🙅", "Les affaires sont les affaires.", { repute: -2, prudent: 2 }),
  ],
});

ev("tresor_grenier", {
  ages: [30, 80], tags: ["loufoque"], ic: "🏚️💎", w: 3,
  t: "En vidant le grenier, tu tombes sur une malle poussiéreuse. À l'intérieur, une carte au trésor, trois chaussettes dépareillées et un objet mystérieux.",
  c: [
    C("Suivre la carte", "🗺️", [O(0.25, "Un coffre enterré contient un vrai trésor !", { item: "lingot", bonheur: 8, courage: 3 }), O(0.35, "Tu trouves une tarte en or... en plastique.", { item: { kind: "loufoque", name: "Tarte dorée (plastique)", value: 400 }, bonheur: 4, creatif: 2 }), O(0.4, "La carte mène à un parking. Tu y trouves une pièce de deux euros.", { argent: 2, bonheur: 1 })]),
    C("Faire expertiser l'objet", "🔬", [O(0.5, "C'est un vieux bijou de famille de valeur.", { item: "bijou", bonheur: 3 }), O(0.5, "Un vieux presse-agrumes. Rien de plus.", { bonheur: 0 })]),
    D("Tout remettre dans la malle", "📦", "Le mystère restera entier.", { prudent: 1 }),
  ],
});

flash("Ton dos fait un bruit de craquement digne d'un film d'horreur.", { sante: -1 }, { ages: [30, 60] });
flash("Le prix du café a encore augmenté. Tu décides de le boire plus lentement.", { argent: -20, bonheur: -1 }, { ages: [28, 70] });
flash("Un ami d'enfance t'invite à son mariage.", { sociable: 1, argent: -80, bonheur: 2 }, { ages: [28, 50] });
flash("Tu reçois une carte postale d'un ancien collègue parti vivre en Islande.", { bonheur: 1 }, { ages: [28, 70] });
flash("Un pot de départ interminable, des chips molles. Tu gagnes un stylo.", { bonheur: 0 }, { ages: [28, 60], need: { job: true } });
flash("Ta voiture fait un bruit étrange. Le garagiste fait un tour de moulinet avec sa clé et sourit.", { argent: -450 }, { ages: [25, 70], need: { asset: "voiture" } });
flash("Tes enfants t'offrent un dessin « de toute la famille ». Tu es représenté avec une tête de poireau.", { bonheur: 3 }, { ages: [28, 60], need: { rel: "child" } });
flash("L'impôt sur le revenu arrive. Tu respires profondément.", { argent: -300, bonheur: -1 }, { ages: [25, 70], need: { job: true } });
flash("Tu découvres un café qui sert les meilleurs croissants du monde. Tu y vas tous les matins.", { bonheur: 2, argent: -150 }, { ages: [25, 70] });
}

// ---------- 60_senior ----------
{
// Seniors (60 ans et plus)
const { ev, flash, O, C, D } = require("../kit");

ev("retraite", {
  ages: [62, 67], must: 9, tags: ["jalon"], ic: "🎉🪑", w: 5, need: { retired: false, fn: (p) => !(p.pol && (p.pol.office === "ministre" || p.pol.office === "president")) },
  t: "L'heure de la retraite a sonné. Pot de départ, chèque-cadeau, discours trop longs. On te remet un cadeau symbolique, un fauteuil à bascule, ce qui est gentil et un peu vexant.",
  c: [
    D("Partir en beauté", "🍾", "Une dernière fois, tu salues tout le monde. Tu pars avec ta pension et le cœur léger.", { retire: true, bonheur: 5 }),
    C("Continuer à travailler en freelance", "💼", [O(0.6, "Tu gardes un pied dans le métier, quelques missions bien payées.", { retire: true, argent: 4000, ambition: 2, bonheur: 2 }), O(0.4, "On t'oublie vite. Ta pension seule fera l'affaire.", { retire: true, bonheur: -1 })]),
    D("Prendre une retraite anticipée de fête", "🌴", "Tu mets le cap sur le soleil et les cocktails.", { retire: true, bonheur: 8, argent: -2500, sante: 2 }),
  ],
});

ev("retraite_ennui", {
  ages: [63, 85], tags: ["famille"], ic: "😴🛋️", w: 5, need: { retired: true },
  t: "La retraite, c'est formidable le premier mois. Au troisième, tu réorganises ton placard à épices par ordre alphabétique et tu observes la rue par la fenêtre.",
  c: [
    C("Se lancer dans une passion", "🎨", [O(0.8, "Poterie, aquarelle, jardin... Tu as trouvé ton rythme.", { creatif: 4, bonheur: 6, sante: 2 }), O(0.2, "Tu te découvres un talent monstrueux pour les moustaches en papier mâché.", { creatif: 5, bonheur: 6, repute: 2 })]),
    D("Faire du bénévolat", "🤝", "Tu sers la soupe et les sourires. Beaucoup de gratitude en retour.", { bonte: 4, bonheur: 5, repute: 2, sociable: 2 }),
    D("Regarder la télé toute la journée", "📺", "Les feuilletons te font oublier le temps.", { bonheur: 0, sante: -2 }),
    D("Voyager", "🧳", "Tu découvres le monde à un rythme paisible.", { bonheur: 6, argent: -2000, courage: 1 }, { cost: 2000 }),
  ],
});

ev("petits_enfants", {
  ages: [55, 90], tags: ["famille"], ic: "👶👵", w: 6, need: { rel: "child" }, who: { enfant: "child" },
  t: "$enfant t'annonce que tu vas être grand-parent. Tu cours au grenier chercher le vieux doudou de ton propre enfant.",
  c: [
    D("Gâter le petit à outrance", "🧸", "Bonbons, câlins, histoires inventées. Les parents lèvent les yeux au ciel.", { bonheur: 8, bonte: 2, argent: -300, rel: { enfant: 6 } }),
    D("Offrir un cadeau précieux", "🎁", "Un bijou ou une petite somme, pour son avenir.", { argent: -1000, bonheur: 5, bonte: 3, rel: { enfant: 8 } }, { cost: 1000 }),
    D("Raconter tes aventures de jeunesse", "📖", "Le petit rit aux éclats et réclame la suite.", { bonheur: 5, creatif: 2, repute: 1 }),
  ],
});

ev("petits_enfants_vacances", {
  ages: [60, 90], tags: ["famille"], ic: "🏖️👧", w: 5, need: { rel: "child" }, who: { enfant: "child" },
  t: "Les petits-enfants passent les vacances chez toi. La maison est en désordre, la tarte est dévorée, les voisins entendent des cris de joie.",
  c: [
    D("Les emmener à la plage", "🏖️", "Châteaux de sable, glaces fondues, coups de soleil sur le nez.", { bonheur: 7, sport: 1, argent: -250 }),
    D("Cuisiner avec eux", "🍰", "Il y a de la farine au plafond mais des sourires partout.", { bonheur: 6, creatif: 2 }),
    D("Les laisser regarder la télé", "📺", "La paix s'installe, mais ils s'ennuient un peu.", { bonheur: 1 }),
  ],
});

ev("sante_declin_hanche", {
  ages: [65, 90], tags: ["sante"], ic: "🦴🏥", w: 5,
  t: "Une douleur dans la hanche devient insupportable. Le médecin évoque une prothèse, et te rappelle que tu ne pourras plus escalader les clôtures.",
  c: [
    C("Se faire opérer", "🏥", [O(0.85, "L'opération réussit. Tu remarches comme avant, presque.", { sante: 5, sport: 4, argent: -400, bonheur: 4 }), O(0.15, "Des complications. La convalescence est longue.", { sante: -5, bonheur: -3, argent: -800 })], { risk: 1 }),
    D("Prendre des antidouleurs", "💊", "Tu vis avec, mais tu avances lentement.", { sante: -3, sport: -4, bonheur: -2 }),
    D("Essayer la kiné et le yoga", "🧘", "Petit à petit, tu retrouves de la souplesse.", { sante: 3, sport: 2, bonheur: 2 }),
  ],
});

ev("club_aines", {
  ages: [62, 90], tags: ["social"], ic: "♟️👴", w: 6, need: { retired: true },
  t: "Un club de seniors t'invite à rejoindre leurs activités. Belote, thé dansant, sorties champignons. L'ambiance est joyeuse et les concours de tricot féroces.",
  c: [
    D("Rejoindre le club", "🎲", "Tu te fais des amis et une réputation de tricheur{|se} à la belote.", { sociable: 4, bonheur: 6, sante: 1 }),
    D("Fonder ton propre club", "🏴", "Un club de pétanque, de poésie ou de poker. Le succès est immédiat.", { ambition: 2, repute: 4, bonheur: 5, sociable: 4 }),
    D("Rester chez toi", "🏠", "Tu préfères ton fauteuil et ton chat.", { bonheur: 0, sociable: -1 }),
  ],
});

ev("testament_notaire", {
  ages: [65, 95], tags: ["argent", "famille"], ic: "📜🖋️", w: 4, need: { net: [30000, null] },
  t: "Un après-midi pluvieux, tu décides de rédiger ton testament. Le notaire sourit en préparant son stylo plume, ses lunettes et une bonne dose de tact.",
  c: [
    D("Tout léguer aux enfants", "👨‍👩‍👧", "Une répartition équitable. Chacun repart avec un petit sourire.", { bonte: 3, bonheur: 2, rel: { enfant: 6 } }),
    C("Faire un legs surprise", "🎭", [O(0.5, "Un refuge pour animaux hérite d'une partie. Les enfants hurlent.", { bonte: 4, bonheur: 4, rel: { enfant: -10 } }), O(0.5, "Un vieil ami reçoit ton vieux fauteuil à bascule. Il en pleure.", { bonte: 3, bonheur: 4 })]),
    D("Ne rien décider, on verra plus tard", "🌫️", "Le notaire referme son dossier en soupirant.", { bonheur: 0 }),
  ],
});

ev("souvenirs_album", {
  ages: [65, 95], tags: ["famille"], ic: "📔🕰️", w: 5,
  t: "Un après-midi de pluie, tu ouvres les vieux albums photo. Les visages d'hier défilent, les vacances, les anniversaires, les bêtises. Tu ris, tu pleures, tu racontes.",
  c: [
    D("Tout raconter aux petits-enfants", "👨‍👧", "Ils t'écoutent la bouche ouverte, puis réclament des bonbons.", { bonheur: 6, bonte: 2 }),
    D("Écrire tes mémoires", "✍️", "Un livre que personne ne publiera, mais que toute la famille lira.", { creatif: 4, bonheur: 4, intel: 1 }),
    D("Ranger l'album et regarder dehors", "🌤️", "Les souvenirs attendront demain.", { bonheur: 1 }),
  ],
});

ev("deuil_conjoint", {
  ages: [55, 95], tags: ["famille"], ic: "🕯️🖤", w: 2, need: { partner: "marie" }, who: { conjoint: "spouse" },
  t: "$conjoint s'éteint doucement, au terme d'une longue vie commune. La maison est soudain trop grande et trop silencieuse.",
  c: [
    D("Traverser le deuil avec les proches", "🫂", "Les enfants, les amis, les voisins... On ne te laisse pas seul{|e}.", { kill: "conjoint", bonheur: -8, sociable: 2, bonte: 2 }),
    D("Se plonger dans le travail ou les activités", "🧹", "L'activité calme la peine, un peu.", { kill: "conjoint", bonheur: -6, sante: -2 }),
    D("Se replier sur soi", "🌑", "Le chagrin t'engloutit pendant des mois.", { kill: "conjoint", bonheur: -12, sante: -5 }),
  ],
});

// Le décès d'un parent, d'un grand parent ou de la personne aimée est planté par le moteur (engine._npcTick)
ev("deuil_proche", {
  chainOnly: true, once: false, ages: [10, 110], tags: ["famille"], ic: "🕯️", who: { proche: "parent" },
  t: "$proche s'est éteint{$proche:|e}. La cérémonie réunit la famille, les voisins et quelques personnes que tu n'avais pas revues depuis des années. Chacun a une histoire à raconter.",
  c: [
    D("Prendre la parole à la cérémonie", "🎤", "Tu trouves les mots, la voix tremble mais tient. Des gens que tu connais à peine te serrent la main longuement.", { bonheur: -6, sociable: 2, bonte: 2 }),
    D("Rester en retrait, avec tes souvenirs", "🌫️", "Tu restes au fond de la salle. Les images reviennent, une à une, et le chagrin prend son temps.", { bonheur: -8, sante: -1 }),
    D("Te charger de tout organiser", "📑", "Papiers, appels, fleurs, repas. L'occupation fait tenir, et la famille te remercie de t'en être occupé{|e}.", { bonheur: -5, prudent: 2, ambition: 1 }),
  ],
});

ev("amour_tardif", {
  ages: [60, 85], tags: ["amour"], ic: "💞🍵", w: 3, need: { single: true }, who: { crush: { kind: "crush", fresh: true, age: 64 } },
  t: "Au club de lecture, un regard s'attarde. $crush t'invite à partager une tasse de thé. À ton âge, un cœur qui bat si fort inquiète presque le médecin.",
  c: [
    C("Accepter l'invitation", "☕", [O(0.7, "Un nouvel amour, doux et complice. Vous vous retrouvez chaque semaine.", { bonheur: 8, charme: 2, becomes: { crush: "partner" }, rel: { crush: 25 } }), O(0.3, "Une belle amitié, rien de plus. C'est déjà joli.", { bonheur: 3, rel: { crush: 10 } })]),
    D("Décliner poliment", "🙈", "Tu préfères ta solitude tranquille.", { prudent: 1 }),
  ],
});

ev("jeux_vieux_casino", {
  ages: [60, 90], tags: ["argent", "mature"], ic: "🎰👴", w: 3, need: { money: [1000, null] },
  t: "Un groupe de retraités organise un voyage au casino. Les machines à sous scintillent, les cocktails sont gratuits, la raison est en option.",
  c: [
    C("Jouer prudemment", "🎲", [O(0.4, "Tu gagnes un petit pactole et le droit de te vanter.", { argent: 1200, bonheur: 4 }), O(0.6, "Tu perds ta mise en riant.", { argent: -300, bonheur: 2 })], { cost: 300, risk: 1 }),
    C("Miser gros", "🃏", [O(0.15, "Jackpot ! Les pièces coulent à flots.", { argent: 12000, bonheur: 8, repute: 2 }), O(0.85, "La banque gagne, comme toujours.", { argent: -3000, bonheur: -4 })], { cost: 3000, risk: 2 }),
    D("Rester au buffet", "🍤", "Meilleur plan de la soirée.", { bonheur: 3, sante: -1 }),
  ],
});

ev("bilan_de_vie", {
  ages: [75, 100], tags: ["jalon"], ic: "🌅📚", w: 5, once: true,
  t: "Assis sur ton banc, tu fais le point sur ta vie. Les erreurs, les victoires, les amis, les bêtises. Que choisirais-tu de transmettre ?",
  c: [
    D("De la sagesse", "🦉", "Tu rédiges quelques pages qui seront relues pendant des générations.", { intel: 2, bonte: 3, bonheur: 5, repute: 3 }),
    D("De l'humour", "😄", "Tu laisses une collection de blagues et de souvenirs hilarants.", { creatif: 3, bonheur: 6, sociable: 2 }),
    D("De l'argent", "💰", "Tu rédiges des lettres et des chèques à tes proches.", { argent: -2000, bonte: 3, bonheur: 2 }),
  ],
});

ev("dernier_voyage", {
  ages: [70, 95], tags: ["voyage"], ic: "🛫🌅", w: 4, need: { money: [3000, null], stat: { sante: [30, null] } },
  t: "Un dernier grand voyage, avant que les articulations ne protestent trop. Tu feuillettes un catalogue avec une loupe.",
  c: [
    D("La croisière de rêve", "🛳️", "Tu savoures chaque vague. Le capitaine t'invite à sa table.", { bonheur: 10, argent: -4000, sante: 1 }, { cost: 4000 }),
    D("Revoir les lieux de ta jeunesse", "🏞️", "Tu retrouves un banc, une fontaine, un vieux café. Tout a changé, sauf les souvenirs.", { bonheur: 8, argent: -1500, creatif: 1 }, { cost: 1500 }),
    D("Rester près de la famille", "🏡", "Le plus beau voyage est au bout du couloir.", { bonheur: 5, bonte: 2 }),
  ],
});

flash("Ton médecin t'avoue qu'il envie ta forme. Tu hausses les épaules en riant.", { bonheur: 2, sante: 1 }, { ages: [60, 90] });
flash("Tu perds tes lunettes sur ton front, et tu les cherches une demi-heure.", { bonheur: 0 }, { ages: [60, 95] });
flash("Un jeune te cède sa place dans le bus. Tu ne sais pas si tu dois être flatté ou vexé.", { bonheur: 0 }, { ages: [60, 95] });
flash("Tu retrouves un vieux disque et tu danses seul{|e} dans le salon.", { bonheur: 3, sante: 1 }, { ages: [60, 95] });
flash("Les nouvelles technologies t'effraient, mais ton petit-fils t'apprend à envoyer un message vocal.", { intel: 1, bonheur: 2 }, { ages: [60, 95], need: { rel: "child" } });
flash("Ta tension grimpe en regardant les infos. Tu éteins la télé et ouvres un roman.", { sante: -1, bonheur: 1 }, { ages: [60, 95] });
flash("Un pigeon t'a volé un morceau de pain au parc. Il avait l'air très reconnaissant.", { bonheur: 2 }, { ages: [60, 95] });
flash("Ta pension est revalorisée de quarante euros. Tu proposes un toast.", { argent: 40, bonheur: 1 }, { ages: [62, 95], need: { retired: true } });
}

// ---------- 70_tous ----------
{
// Scènes de tous âges — chance, loufoque, animaux, voisins, voyages, argent
const { ev, flash, O, C, D } = require("../kit");

ev("animal_adoption", {
  ages: [10, 80], tags: ["famille"], ic: "🐾🏠", w: 5, roll: { bete: "betes" }, need: { norel: "pet" },
  t: "Devant un refuge, un regard t'accroche. Un petit $bete te fixe comme si tu étais sa dernière chance de voir la vie en rose.",
  c: [
    D("L'adopter", "🥰", "Il s'installe dans ta vie comme dans un coussin. Les ronflements sont rassurants.", { bonte: 3, bonheur: 7, argent: -250 }),
    D("Le parrainer à distance", "💝", "Tu viens le voir chaque mois. C'est un compromis tendre.", { bonte: 2, bonheur: 3, argent: -60 }),
    D("Passer ton chemin", "🚶", "Un pincement au cœur, puis le tramway arrive.", { prudent: 1, bonheur: -1 }),
  ],
});

ev("animal_fugue", {
  ages: [8, 80], tags: ["famille"], ic: "🐕💨", w: 4, need: { rel: "pet" }, who: { animal: "pet" },
  t: "$animal a disparu. La porte est entrouverte, la gamelle intacte, le voisin affirme avoir vu une silhouette poilue filer vers le marché.",
  c: [
    C("Le chercher dans tout le quartier", "🔦", [O(0.7, "Tu le retrouves en train de faire les yeux doux à un boucher.", { bonheur: 6, rel: { animal: 12 }, sport: 1 }), O(0.3, "Tu rentres bredouille. Il reviendra peut-être.", { bonheur: -4, rel: { animal: -5 } })]),
    D("Poser des affiches", "📋", "Quelqu'un l'appelle le lendemain. Il dormait chez une dame qui lui chantait des chansons.", { bonheur: 4, sociable: 2 }),
    D("Attendre sagement", "⏳", "Il revient de lui-même, la queue entre les pattes mais l'air satisfait.", { bonheur: 3 }),
  ],
});

ev("deuil_animal", {
  ages: [8, 90], tags: ["famille"], ic: "🌈🐾", w: 3, need: { rel: "pet" }, who: { animal: "pet" },
  t: "$animal s'éteint doucement dans ses bras, après de longues années à partager ton canapé. Le silence est lourd.",
  c: [
    D("Lui offrir un petit jardin d'adieu", "🌷", "Tu plantes un arbuste. Chaque printemps, il fleurit.", { kill: "animal", bonheur: -5, bonte: 2, creatif: 1 }),
    D("Adopter un compagnon tout de suite", "🐱", "Un nouveau venu, sans remplacer l'ancien. Le cœur se réchauffe.", { kill: "animal", bonheur: -2, argent: -200 }),
    D("Prendre le temps de pleurer", "🕯️", "Le chagrin passe lentement.", { kill: "animal", bonheur: -7, sante: -1 }),
  ],
});

ev("pigeon_voyageur_commerce", {
  ages: [12, 90], tags: ["loufoque"], ic: "🕊️📜", w: 3,
  t: "Un pigeon se pose sur ton balcon avec un message attaché à la patte. Il dit « Contactez-moi pour une affaire en or. Signé, un ami ».",
  c: [
    C("Répondre au message", "✉️", [O(0.3, "L'ami est un riche excentrique qui t'offre un petit dédommagement et un thé.", { argent: 1500, bonheur: 4, creatif: 2 }), O(0.7, "Le message était une blague d'un collègue. Le pigeon est moins drôle.", { bonheur: 1, creatif: 1 })]),
    D("Garder le pigeon", "🪶", "Il devient ton colocataire emplumé.", { bonheur: 3, creatif: 2 }),
    D("L'ignorer", "🙄", "Tu changes de balcon.", { prudent: 1 }),
  ],
});

ev("fantome_grenier", {
  ages: [10, 90], tags: ["loufoque"], ic: "👻🕯️", w: 3,
  t: "Des bruits étranges montent du grenier à minuit. Quelqu'un chuchote, claque une porte, déplace des chaises. L'une des chaises semble danser le tango.",
  c: [
    C("Monter voir", "🔦", [O(0.5, "Un fantôme timide qui s'excuse du dérangement et te propose un jeu de cartes.", { bonheur: 4, courage: 3, creatif: 3, flag: "fantome_ami" }), O(0.5, "C'est un raton laveur. Il a mangé les restes de la fête.", { courage: 2, bonheur: 2, sante: 0 })], { risk: 1 }),
    D("Mettre des boules Quiès", "🙉", "Tu dors paisiblement. Le fantôme se vexe.", { prudent: 2, bonheur: 0 }),
    D("Appeler un exorciste", "📞", "L'exorciste arrive avec une baguette en bois et un thermos. Il finit par partager ton thé.", { argent: -150, bonheur: 2, creatif: 1 }),
  ],
});

ev("concours_cuisine_ville", {
  ages: [14, 80], tags: ["loufoque", "social"], ic: "🍲🏆", w: 4, roll: { plat: "plats" },
  t: "La ville de $ville organise un grand concours de cuisine. Le thème de l'année est « $plat revisité ». Les juges sont sévères et affamés.",
  c: [
    C("Participer avec une recette traditionnelle", "👩‍🍳", [O(0.4, "Un second prix, des applaudissements, et un tablier en cadeau.", { repute: 4, bonheur: 5, argent: 200, creatif: 2 }), O(0.6, "Pas de trophée, mais des compliments.", { bonheur: 3, creatif: 1 })]),
    C("Inventer un plat délirant", "🧪", [O(0.25, "Un triomphe ! Ton plat est publié dans le journal local.", { repute: 7, creatif: 5, argent: 400, bonheur: 7 }), O(0.75, "Les juges ont pâli. L'un d'eux est parti en courant.", { creatif: 3, bonheur: 1, repute: -2 })], { risk: 1 }),
    D("Rester spectateur et déguster", "🍴", "Tu goûtes les plats des autres, c'est un régal.", { bonheur: 3, sante: -1 }),
  ],
});

ev("voyage_hasard", {
  ages: [14, 85], tags: ["voyage"], ic: "🧭🌍", w: 5, roll: { pays: "pays" },
  t: "Une amie te propose un week-end improvisé direction $pays. Le départ est demain à l'aube. Un sac, un passeport, un grain de folie.",
  c: [
    D("Partir sur un coup de tête", "✈️", "Un week-end fou et sans plan. Tu rentres épuisé{|e} et radieux{|se}.", { courage: 3, bonheur: 7, argent: -700, creatif: 1 }, { cost: 700 }),
    D("Dire non, prudemment", "🛋️", "Tu regardes les photos de ton amie, un peu envieux{|se}.", { prudent: 2, bonheur: -1 }),
    C("Proposer de partir mais avec un plan", "🗺️", [O(1, "Un compromis. Vous passez un séjour bien organisé, peu de surprises mais de bonnes tables.", { prudent: 2, bonheur: 5, argent: -900 })], { cost: 900 }),
  ],
});

ev("objet_perdu_retrouve", {
  ages: [8, 90], tags: ["loufoque"], ic: "🔑❓", w: 4, roll: { objet: "objets" },
  t: "Tu retrouves un vieux $objet que tu pensais perdu depuis des années. Il a une histoire, des taches mystérieuses et une odeur de grenier.",
  c: [
    D("Le restaurer", "🛠️", "Un peu d'huile de coude et le voilà comme neuf. Tu t'en sers avec fierté.", { creatif: 3, bonheur: 4, argent: -40 }),
    C("Le vendre", "🏷️", [O(0.3, "Un collectionneur l'achète à prix d'or !", { argent: 900, bonheur: 4 }), O(0.7, "Quelqu'un propose quatre euros. Tu refuses, vexé{|e}.", { bonheur: 0 })]),
    D("Le remettre au fond du grenier", "📦", "Il y sera encore dans dix ans.", { prudent: 1 }),
  ],
});

ev("anniv_surprise", {
  ages: [8, 90], tags: ["social"], ic: "🎂😲", w: 5, who: { ami: "friend" },
  t: "Tu rentres chez toi, la porte s'ouvre, les lumières s'allument et tout le monde crie « Surprise ! ». Tu avais complètement oublié ta propre fête.",
  c: [
    D("Remercier tout le monde", "🙏", "Larmes, rires, gâteaux. Une soirée gravée dans les albums.", { bonheur: 7, sociable: 3, rel: { ami: 8 } }),
    D("Faire un discours improvisé", "🎤", "Ton discours est confus, poétique et très applaudi.", { charme: 2, repute: 2, bonheur: 5 }),
    D("Fuir par la fenêtre", "🏃", "Tu reviens poliment dix minutes après, tout le monde a compris.", { courage: -1, bonheur: 3 }),
  ],
});

ev("tempete_arbre", {
  ages: [12, 90], tags: ["loufoque"], ic: "🌪️🌳", w: 3,
  t: "Une tempête arrache l'arbre du jardin, qui s'écrase en douceur sur la voiture du voisin. La voiture est devenue un décor de théâtre.",
  c: [
    D("Assumer et indemniser", "🤝", "L'assurance prend en charge une grande partie des frais.", { argent: -400, honnete: 3, bonte: 2, repute: 1 }),
    C("Nier toute responsabilité", "🙅", [O(0.4, "Le voisin fronce les sourcils mais abandonne.", { honnete: -2, bonheur: -1 }), O(0.6, "Il porte plainte, tu perds ton temps et ton calme.", { argent: -900, honnete: -2, bonheur: -3, repute: -2 })], { risk: 1 }),
    D("Organiser un barbecue avec le bois", "🔥", "Tout le quartier arrive. Le voisin aussi, il apporte les saucisses.", { creatif: 3, sociable: 3, bonheur: 4 }),
  ],
});

ev("rencontre_celebrite", {
  ages: [14, 80], tags: ["loufoque", "social"], ic: "🌟📸", w: 3,
  t: "Au détour d'une rue, tu croises une célébrité qui fait la queue à la boulangerie. Elle a l'air d'hésiter entre un pain au chocolat et un chausson aux pommes.",
  c: [
    D("Lui demander un selfie", "🤳", "Elle accepte avec élégance. Ta photo fait le buzz dans ton cercle.", { repute: 3, bonheur: 4, charme: 1 }),
    C("Lui conseiller le chausson", "🥐", [O(0.4, "Elle suit ton conseil et te remercie avec un clin d'œil. Tu en parles pendant des années.", { bonheur: 6, repute: 4, charme: 2 }), O(0.6, "Elle te regarde étrangement et choisit le pain au chocolat.", { bonheur: 1 })]),
    D("Faire semblant de ne pas la reconnaître", "😎", "Tu as le panache des gens tranquilles.", { charme: 2, prudent: 1 }),
  ],
});

ev("fete_foraine", {
  ages: [8, 70], tags: ["social"], ic: "🎡🍭", w: 4, who: { ami: "friend" },
  t: "La fête foraine s'est installée sur la place. Le grand huit hurle, les auto-tamponneuses cognent, et un stand promet des peluches géantes.",
  c: [
    D("Tenter le grand huit", "🎢", "Tes cheveux se redressent, ton cœur aussi. Quelle vitesse !", { courage: 3, bonheur: 5, sante: -1 }),
    C("Jouer au stand de tir", "🎯", [O(0.35, "Tu gagnes une peluche géante qui occupe tout le salon.", { bonheur: 5, repute: 1, flag: "peluche_geante" }), O(0.65, "Tu repars avec un porte-clés.", { bonheur: 1, argent: -15 })]),
    D("Dévorer des beignets", "🍩", "Sucre glace partout, sourire jusqu'aux oreilles.", { bonheur: 4, sante: -1, argent: -20 }),
  ],
});

ev("noel_famille", {
  ages: [6, 95], tags: ["famille"], ic: "🎄🎁", w: 5, once: false, cool: 4, who: { mere: "mere" },
  t: "C'est Noël. La dinde est trop cuite, l'oncle raconte la même histoire, les enfants hurlent de joie en déchirant les papiers. Un cadeau mystère attend sous le sapin.",
  c: [
    D("Se laisser porter par la magie", "✨", "Les lumières, les chants, les rires. Tout est chaleur.", { bonheur: 6, bonte: 2 }),
    C("Offrir des cadeaux fastueux", "🎁", [O(1, "Tout le monde est comblé, ton compte un peu moins.", { argent: -600, bonheur: 5, bonte: 3 })], { cost: 600 }),
    C("Tenter de cuisiner la dinde", "🦃", [O(0.5, "Un succès. Tu es le héros du repas.", { creatif: 2, bonheur: 5, repute: 1 }), O(0.5, "La dinde est un désastre. La pizza livrée est un triomphe.", { bonheur: 3 })]),
  ],
});

ev("meteo_canicule", {
  ages: [8, 95], tags: ["sante"], ic: "☀️🥵", w: 4,
  t: "Une canicule brûlante tombe sur $ville. Le bitume fond, les glaces aussi, ton ventilateur tourne comme un hélicoptère.",
  c: [
    D("Rester au frais, boire de l'eau", "🧊", "Tu traverses la vague de chaleur sans encombre.", { prudent: 2, sante: 1 }),
    D("Aller à la piscine", "🏊", "Un plongeon et des éclaboussures. Quelle fraîcheur.", { sport: 2, bonheur: 4, argent: -10 }),
    C("Faire du sport malgré tout", "🏃", [O(0.5, "Tu t'en sors avec un teint de tomate.", { sport: 3, bonheur: 1, sante: -1 }), O(0.5, "Insolation. Une nuit à l'hôpital.", { sante: -6, argent: -200, bonheur: -3 })], { risk: 1 }),
  ],
});

ev("concours_talent", {
  ages: [8, 60], tags: ["loufoque", "social"], ic: "🎪🥁", w: 4, roll: { talent: ["ventriloquie", "claquettes", "magie", "chant d'oiseaux", "danse de la pluie", "jonglage avec des œufs"] },
  t: "Un concours de talents passe dans ta ville. Ta spécialité, c'est la $talent. Le public est généreux, le jury aussi, mais pas toujours.",
  c: [
    C("Tenter ta chance", "🎤", [O(0.25, "Tu remportes le concours ! Un contrat local t'attend.", { repute: 8, creatif: 4, argent: 1500, bonheur: 8 }), O(0.45, "Tu termines en milieu de tableau. Une belle expérience.", { repute: 1, creatif: 2, bonheur: 3 }), O(0.3, "Un fiasco. Une vidéo gênante circule.", { repute: -3, bonheur: -2, courage: 2 })], { risk: 1 }),
    D("Regarder dans le public", "👀", "Un candidat vole la vedette avec un tour de passe-passe fou.", { bonheur: 3 }),
  ],
});

ev("amnesie_clef", {
  ages: [8, 90], tags: ["loufoque"], ic: "🔑🤔", w: 4,
  t: "Tu as perdu tes clés. Ou plutôt tu sais exactement où elles sont, mais pas du tout où tu es toi-même quand tu penses qu'elles sont là.",
  c: [
    D("Faire appel à un serrurier", "🔧", "Il arrive avec un sourire et une facture à deux zéros.", { argent: -190, bonheur: -1 }),
    D("Passer par la fenêtre", "🪟", "Tu escalades avec grâce, tu retombes sur un chat endormi.", { sport: 1, courage: 1, bonheur: 1 }),
    D("Attendre l'ami qui a un double", "⏳", "Deux heures plus tard, tu es sauvé{|e}.", { prudent: 1, bonheur: 0 }),
  ],
});

ev("marche_noel_arnaque", {
  ages: [14, 90], tags: ["argent"], ic: "🛍️🕵️", w: 4,
  t: "Sur un marché, un vendeur très persuasif propose une « montre en or de famille » pour trois fois rien. Elle a l'air un peu trop brillante pour être honnête.",
  c: [
    C("L'acheter", "⌚", [O(0.3, "C'est une vraie ! Une pièce ancienne de valeur.", { item: "bijou", argent: -80, bonheur: 4 }), O(0.7, "Plastique doré. Le vendeur a déjà disparu.", { argent: -80, bonheur: -2 })], { cost: 80, risk: 1 }),
    D("Marchander pour le plaisir", "🗣️", "Tu repars sans rien, mais avec un fou rire.", { charme: 2, bonheur: 2 }),
    D("Passer ton chemin", "🚶", "Tu sens l'embrouille de loin.", { prudent: 2 }),
  ],
});

ev("taxe_amende_stationnement", {
  ages: [18, 85], tags: ["argent"], ic: "🅿️📃", w: 4, need: { asset: "voiture" },
  t: "Un petit papier orange orne ton pare-brise. Une amende, évidemment. Tu t'étais garé en face d'un panneau que tu avais pris pour un décor de théâtre.",
  c: [
    D("Payer sans discuter", "💳", "Ça pique, mais c'est fini.", { argent: -135, bonheur: -1 }),
    C("Contester", "📝", [O(0.35, "L'amende est annulée !", { argent: 0, bonheur: 3, honnete: 1 }), O(0.65, "Elle est majorée. Tu aurais mieux fait de payer.", { argent: -190, bonheur: -2 })]),
    D("Mettre l'amende sur la voiture du voisin", "😈", "Il est furieux, tu es mort de rire.", { argent: 0, honnete: -3, bonheur: 2 }),
  ],
});

ev("voisin_celebre_cuisinier", {
  ages: [16, 90], tags: ["loufoque", "social"], ic: "🧑‍🍳🍷", w: 3, who: { voisin: "neighbor" },
  t: "$voisin se révèle être un chef étoilé à la retraite. Il t'invite à dîner et te promet « le meilleur soufflé de ta vie ». Il est sérieux et sinistrement exigeant.",
  c: [
    D("Accepter avec joie", "🍽️", "Une soirée incroyable, un soufflé qui monte jusqu'au plafond.", { bonheur: 6, creatif: 2, rel: { voisin: 12 } }),
    D("Proposer d'apprendre", "👨‍🍳", "Il t'enseigne le secret de la béchamel. Tu hérites de son tablier.", { creatif: 4, intel: 1, bonheur: 4, rel: { voisin: 14 } }),
    D("Refuser, tu es au régime", "🥗", "Il s'offusque, mais pas longtemps.", { sante: 1, rel: { voisin: -4 } }),
  ],
});

ev("bug_informatique", {
  ages: [12, 80], tags: ["loufoque"], ic: "💻🔥", w: 4,
  t: "Ton ordinateur plante sans prévenir, juste au moment où tu allais sauvegarder ton travail. L'écran bleu te fixe comme un vieux sage qui sait que tu aurais dû sauvegarder.",
  c: [
    D("Redémarrer en priant", "🙏", "Un miracle. Tout est là, sauf la dernière heure de travail.", { bonheur: -1, prudent: 2 }),
    C("Le réparer toi-même", "🛠️", [O(0.5, "Tu es un génie du tournevis. Tout repart.", { intel: 2, creatif: 1, bonheur: 3 }), O(0.5, "Le plus beau des feux d'artifice.", { argent: -600, bonheur: -3 })]),
    D("Payer un réparateur", "💼", "Il revient avec le même sourire qu'un dentiste.", { argent: -150, bonheur: -1 }),
  ],
});

ev("don_sang_ou_charite", {
  ages: [18, 70], tags: ["social"], ic: "🩸❤️", w: 4,
  t: "Un stand de collecte de sang s'est installé près de chez toi. Les infirmières sourient, les biscuits sont gratuits, les gens hésitent.",
  c: [
    D("Donner ton sang", "🩸", "Une petite piqûre, une grande fierté. Les biscuits sont délicieux.", { bonte: 4, bonheur: 3, sante: -1, repute: 1 }),
    D("Faire un don en argent", "💶", "Tu verses ce que tu peux. C'est utile aussi.", { argent: -50, bonte: 2, bonheur: 1 }, { cost: 50 }),
    D("Passer ton chemin", "🚶", "Tu n'oses pas, tu as la phobie des aiguilles.", { bonheur: 0 }),
  ],
});

ev("quiproquo_carte_bancaire", {
  ages: [16, 90], tags: ["argent", "loufoque"], ic: "💳🤦", w: 3,
  t: "Ta carte bancaire est refusée devant un caissier amusé et trois personnes impatientes. Tu fouilles tes poches, puis ton sac, puis ton cœur.",
  c: [
    D("Payer avec des pièces", "🪙", "Tu étales ton petit trésor sur le comptoir. On t'applaudit.", { argent: -45, bonheur: 1 }),
    D("Reposer les courses", "🙈", "Tu repars avec un sandwich et de la dignité.", { bonheur: -1 }),
    D("Appeler ton ami à la rescousse", "📞", "Il vient avec un grand sourire et une carte fonctionnelle.", { sociable: 1, bonheur: 1, argent: -45 }),
  ],
});

ev("zombie_marathon", {
  ages: [16, 55], tags: ["loufoque", "sport"], ic: "🧟🏃", w: 3,
  t: "Un marathon de zombies est organisé dans $ville. Des centaines de personnes maquillées courent en poussant des cris, poursuivies par des figurants.",
  c: [
    D("Courir en zombie", "🧟", "Tu cours en gémissant, tu t'amuses comme jamais.", { sport: 3, bonheur: 5, sociable: 2 }),
    D("Courir en survivant", "🏃", "Tu sprintes, tu esquives, tu gagnes le trophée de la fuite.", { sport: 4, courage: 2, bonheur: 4 }),
    D("Regarder avec un café", "☕", "Le spectacle est mémorable.", { bonheur: 2 }),
  ],
});

ev("troc_objet_etrange", {
  ages: [12, 90], tags: ["loufoque", "argent"], ic: "🔄🧸", w: 3, roll: { fou: "fous" },
  t: "Un vieux marchand de troc te propose d'échanger ta montre contre $fou. Il jure que c'est le meilleur marché du siècle.",
  c: [
    C("Accepter l'échange", "🤝", [O(0.3, "Le $fou se révèle être une affaire en or.", { item: { kind: "loufoque", name: "Curiosité du marchand", value: 3500 }, bonheur: 5, creatif: 3 }), O(0.7, "Tu as juste troqué ta montre contre une bizarrerie.", { item: { kind: "loufoque", name: "Curiosité du marchand", value: 100 }, bonheur: 2, creatif: 2 })]),
    D("Refuser et rire", "😂", "Tu repars avec ta montre et une histoire.", { bonheur: 2 }),
  ],
});

ev("petite_annonce_etrange", {
  ages: [16, 80], tags: ["loufoque", "argent"], ic: "📰🤨", w: 3,
  t: "Une petite annonce attire ton regard. « Cherche personne sérieuse pour garder un cactus pendant un an. Rémunération généreuse ». Le numéro est celui d'un manoir.",
  c: [
    C("Répondre à l'annonce", "☎️", [O(0.45, "Le cactus est d'une rare espèce. Tu es payé grassement, il fleurit à la fin de l'année.", { argent: 3500, bonheur: 4, creatif: 2 }), O(0.55, "Le cactus pique, le propriétaire marmonne, la rémunération est symbolique.", { argent: 200, bonheur: 0 })]),
    D("Ne pas répondre", "📵", "Tu préfères les offres moins piquantes.", { prudent: 2 }),
  ],
});

ev("flashmob_ville", {
  ages: [12, 60], tags: ["loufoque", "social"], ic: "💃🎶", w: 3,
  t: "Au milieu de la place, une musique éclate. Cinquante personnes se mettent à danser en chœur, et l'une d'entre elles te tend la main.",
  c: [
    D("Rejoindre la danse", "💃", "Tu connais la chorégraphie par miracle. Les passants filment.", { bonheur: 6, sociable: 3, repute: 2 }),
    D("Filmer la scène", "📹", "La vidéo fait quelques milliers de vues.", { bonheur: 2, repute: 1 }),
    D("T'éclipser", "🫥", "Tu laisses la fête aux autres.", { prudent: 1 }),
  ],
});

ev("enquete_voisin_disparu", {
  ages: [10, 80], tags: ["loufoque"], ic: "🔎🕵️", w: 3, who: { voisin: "neighbor" },
  t: "$voisin n'a pas relevé son courrier depuis une semaine. Sa porte est entrouverte, une odeur de tarte aux pommes flotte dans l'escalier.",
  c: [
    D("Entrer et vérifier", "🚪", "Il dort, la tarte refroidit, tout va bien. Il te remercie en t'offrant la moitié.", { bonte: 3, bonheur: 3, rel: { voisin: 10 } }),
    D("Prévenir la police", "👮", "Les agents arrivent... pour constater qu'il est parti en vacances. Tout le monde en rit.", { prudent: 2, honnete: 1, rel: { voisin: -3 } }),
    D("Ne pas te mêler de ça", "🤐", "On ne sait jamais ce que cachent les gens.", { prudent: 1 }),
  ],
});

ev("pari_ami_fou", {
  ages: [14, 70], tags: ["loufoque", "social"], ic: "🎲🤪", w: 4, who: { ami: "friend" }, roll: { somme: [20, 300, 20] },
  t: "$ami te parie $somme que tu ne tiendras pas une semaine sans te plaindre. Les règles sont floues, les juges bavards, la tentation immense.",
  c: [
    C("Relever le défi", "🤞", [O(0.4, "Tu gagnes, et tu deviens insupportablement serein{|e}.", { argent: (p, x) => x.vals.somme, prudent: 2, bonheur: 3, rel: { ami: 5 } }), O(0.6, "Tu craques au troisième jour. $ami savoure sa victoire.", { argent: (p, x) => -x.vals.somme, bonheur: -1, rel: { ami: 4 } })], { cost: 20 }),
    D("Refuser", "🙅", "Tu prétends être au-dessus de ça.", { prudent: 2 }),
  ],
});

ev("don_surprise_inconnu", {
  ages: [12, 90], tags: ["social"], ic: "🎁🫶", w: 3,
  t: "Un inconnu t'offre un café dans une file d'attente, « pour la bonne humeur du jour ». Il disparaît avant que tu puisses le remercier.",
  c: [
    D("Offrir un café à ton tour", "☕", "Le geste se transmet à toute la file. Une journée belle comme un dimanche.", { bonte: 4, bonheur: 5, repute: 1 }),
    D("Savourer et sourire", "😊", "Un petit bonheur de rien du tout.", { bonheur: 3 }),
  ],
});

ev("chute_banale", {
  ages: [6, 95], tags: ["sante"], ic: "🤸💥", w: 4,
  t: "Une peau de banane, un trottoir mouillé, une marche en moins. Tu t'étales sous les yeux de dix passants dont un qui filme.",
  c: [
    D("Te relever avec dignité", "🎩", "Tu salues l'assistance. On t'applaudit.", { charme: 1, courage: 1, sante: -1, repute: 1 }),
    D("Rire aux éclats", "😂", "Le rire est contagieux. Les passants rient avec toi.", { bonheur: 3, sociable: 1, sante: -1 }),
    D("Rentrer en vitesse", "🏃", "Tu t'enfuis avec un genou en vrac.", { sante: -2, bonheur: -1 }),
  ],
});

ev("voyage_train_rencontre", {
  ages: [14, 80], tags: ["voyage", "social"], ic: "🚆💬", w: 4,
  t: "Dans le train, ton voisin de siège te raconte sa vie pendant trois heures. Il a été clown, pirate, comptable et inventeur d'un fromage qui chante.",
  c: [
    D("L'écouter avec passion", "👂", "Tu apprends des choses fascinantes. Tu te sens plus riche.", { intel: 2, creatif: 2, bonheur: 4, bonte: 1 }),
    D("Mettre ton casque", "🎧", "Tu rates l'histoire du fromage.", { prudent: 1 }),
    C("Lui demander un conseil d'affaires", "💼", [O(0.3, "Il te souffle un excellent tuyau, qui rapporte un petit pactole.", { argent: 1800, intel: 1 }), O(0.7, "Il te conseille d'investir dans les fromages chantants.", { creatif: 2, bonheur: 2 })]),
  ],
});

ev("miracle_bus_retard", {
  ages: [14, 70], tags: ["loufoque"], ic: "🚌⏰", w: 3,
  t: "Ton bus a vingt minutes de retard. Le chauffeur est visiblement sorti pour se promener, et la ligne est occupée par un cortège de chèvres.",
  c: [
    D("Attendre avec philosophie", "🧘", "Tu regardes les chèvres. Elles te regardent.", { prudent: 1, bonheur: 1 }),
    D("Marcher à pied", "🚶", "Tu arrives en sueur mais à l'heure.", { sport: 2, sante: 1 }),
    D("Prendre un taxi", "🚕", "Tu arrives frais, ton portefeuille aussi.", { argent: -30, bonheur: 1 }),
  ],
});

flash("Ton chat renverse un pot de fleurs et te regarde d'un air innocent.", { bonheur: 1 }, { need: { rel: "pet" } });
flash("Tu gagnes un concours de la plus belle citrouille, avec un légume de contrebande.", { bonheur: 2, repute: 1, argent: 50 }, { ages: [12, 80], tag: "loufoque" });
flash("Une pluie fine accompagne ta promenade. Tu aimes cette mélancolie douce.", { bonheur: 1 });
flash("Tu te fais offrir un bouquet de fleurs sauvages par un inconnu.", { bonheur: 2, charme: 1 }, { ages: [14, 90] });
flash("Un pigeon te vole ton sandwich au jambon. Tu lui pardonnes.", { bonheur: 0, argent: -4 });
flash("Tu surprends ton reflet dans une vitrine et tu te trouves magnifique.", { bonheur: 2, charme: 1 });
flash("Tu perds un gant. Un gant orphelin attend quelque part sa moitié.", { bonheur: -1 }, { ages: [8, 90] });
flash("Un nuage ressemble parfaitement à un canard. Tu en parles à tout le monde.", { creatif: 1, bonheur: 1 });
flash("Ton voisin te laisse des tomates de son jardin devant la porte.", { bonheur: 2, sante: 1 }, { ages: [16, 90] });
flash("On te complimente sur ta coiffure. Tu n'as pas coiffé tes cheveux depuis trois jours.", { charme: 1, bonheur: 2 }, { ages: [14, 90] });
flash("Tu trouves un euro dans la rue. Ton jour est parfait.", { argent: 1, bonheur: 1 });
flash("Ton horoscope annonce une rencontre capitale. Tu croises un facteur.", { bonheur: 1 }, { ages: [14, 90], tag: "loufoque" });
flash("Tu rates l'horaire de l'heure d'été et arrives une heure en avance au travail.", { bonheur: -1 }, { ages: [16, 70], need: { job: true } });
flash("Un étranger te demande son chemin. Tu l'envoies dans la bonne direction. Pour une fois.", { bonte: 1, bonheur: 1 }, { ages: [14, 90] });
flash("Un orage t'oblige à dîner à la bougie. Étrangement, ça te plaît.", { bonheur: 2 }, { ages: [10, 90] });
flash("Le prix de la baguette a augmenté de dix centimes. La nation gronde.", { argent: -10, bonheur: -1 }, { ages: [16, 90] });
}

// ---------- 80_metiers ----------
{
// Métiers et vocations
// (fichiers regroupés pour rester sous la limite de fichiers par dossier)

// ===== 80_metiers.js =====
{
// Vie professionnelle — scènes génériques et scènes propres à chaque métier
const { ev, flash, O, C, D } = require("../kit");
const R = require("../rules");

// ---------- Génériques ----------
ev("promotion_proposee", {
  ages: [22, 62], tags: ["travail"], ic: "📈🎉", w: 5, need: { job: true, exp: [3, null] }, once: false, cool: 4,
  t: "Ton travail ne passe pas inaperçu. Ta direction te convoque et évoque un nouveau poste, plus de responsabilités et une augmentation, avec un sourire poli qui promet beaucoup de réunions.",
  c: [
    C("Accepter la promotion", "🚀", [O(0.75, "Tu grimpes d'un échelon. Nouveau bureau, nouvelle plante verte.", { promote: true, ambition: 2, bonheur: 4, perf: 5, sante: -1 }), O(0.25, "Tu es promu{|e} mais le poste est un nid de guêpes. Les ennuis s'enchaînent.", { promote: true, bonheur: -2, sante: -3, perf: -5 })]),
    D("Négocier un plus gros salaire", "💰", "Tu obtiens une prime et un titre. Ta direction note ton audace.", { raise: 0.12, charme: 1, ambition: 2, perf: 2 }),
    D("Refuser pour garder ta tranquillité", "🧘", "Tu aimes ta vie telle qu'elle est. Le patron soupire.", { prudent: 2, bonheur: 3, perf: -3 }),
  ],
});

ev("augmentation_demande", {
  ages: [22, 62], tags: ["travail", "argent"], ic: "💶🙏", w: 5, need: { job: true }, once: false, cool: 3,
  t: "Les prix montent, ton salaire non. Tu prépares ton argumentaire devant le miroir de la salle de bain. Ton reflet te dit que tu devrais oser.",
  c: [
    C("Demander une augmentation", "💬", [O(0.5, "Accordée ! Ton chef parle de « reconnaissance de ton engagement ».", { raise: 0.1, ambition: 2, bonheur: 4 }), O(0.5, "« Pas le bon moment » dit-il, pour la huitième fois.", { bonheur: -2, ambition: 1 })]),
    D("Chercher un autre poste", "🔎", "Tu envoies quelques CV, juste pour voir.", { jobHunt: true, ambition: 1 }),
    D("Prendre ton mal en patience", "🕰️", "Un jour, on te reconnaîtra. Peut-être.", { prudent: 1, bonheur: -1 }),
  ],
});

ev("collegue_toxique", {
  ages: [20, 62], tags: ["travail"], ic: "🐍💼", w: 5, need: { job: true }, who: { collegue: "colleague" },
  t: "$collegue s'attribue tes idées en réunion, sourit dans ton dos et laisse ses tasses sales sur ton bureau. Il n'a pas le droit d'être aussi efficace dans la fourberie.",
  c: [
    D("L'affronter directement", "🗣️", "Une discussion tendue, mais honnête. Il se calme, un peu.", { courage: 3, honnete: 2, rel: { collegue: -8 }, perf: 2 }),
    C("Le dénoncer au patron", "📣", [O(0.5, "Le patron te donne raison, $collegue est recadré.", { repute: 2, perf: 4, rel: { collegue: -25 } }), O(0.5, "Le patron pense que tu cherches la bagarre.", { repute: -3, perf: -4, rel: { collegue: -15 } })], { risk: 1 }),
    D("Faire profil bas", "🤫", "Tu serres les dents et tu travailles dans ton coin.", { prudent: 2, bonheur: -3 }),
    C("Lui rendre la pareille", "😈", [O(0.5, "Tu le pièges avec la machine à café. Tout le monde en rit.", { creatif: 2, bonte: -2, rel: { collegue: -20 }, bonheur: 2 }), O(0.5, "Ton plan se retourne contre toi.", { repute: -4, perf: -5, bonte: -2 })], { risk: 1 }),
  ],
});

ev("patron_dragon", {
  ages: [20, 62], tags: ["travail"], ic: "🐲📞", w: 4, need: { job: true }, who: { chef: "boss" },
  t: "$chef te convoque à 18 h 52 pour un dossier « urgentissime ». Ses mails arrivent la nuit, ses exigences le dimanche, ses compliments jamais.",
  c: [
    D("Tout lâcher pour le dossier", "🔥", "Tu travailles jusqu'à minuit. $chef grogne un « pas mal ».", { perf: 8, sante: -3, bonheur: -3, ambition: 2 }),
    C("Lui dire non poliment", "✋", [O(0.5, "Il est surpris puis te respecte. Ton cadre de travail s'améliore.", { courage: 3, perf: 2, bonheur: 3, rel: { chef: 5 } }), O(0.5, "Il te déteste désormais.", { perf: -6, rel: { chef: -20 }, bonheur: -2 })], { risk: 1 }),
    D("Poser un congé maladie diplomatique", "🤒", "Un petit repos bien mérité. Ou presque.", { sante: 2, honnete: -2, perf: -2, bonheur: 2 }),
  ],
});

ev("equipe_seminaire", {
  ages: [22, 62], tags: ["travail", "loufoque"], ic: "🏕️🙈", w: 4, need: { job: true },
  t: "Séminaire d'entreprise en pleine forêt. Au programme, trampolines humains, cris de guerre, jeux de rôle et un atelier de cuisine collective où personne ne sait cuisiner.",
  c: [
    D("Jouer le jeu à fond", "🎭", "Tu es l'âme du séminaire. Le patron te félicite pour ton énergie.", { sociable: 3, perf: 4, bonheur: 4, repute: 2 }),
    D("Rester discret", "🌲", "Tu regardes la forêt en pensant à ton canapé.", { prudent: 1, bonheur: 0 }),
    C("Proposer un jeu de ton cru", "🎲", [O(0.5, "Un triomphe. Tout le monde en veut encore.", { creatif: 3, perf: 5, bonheur: 5, repute: 3 }), O(0.5, "Un fiasco épique.", { creatif: 2, repute: -2, bonheur: 1 })], { risk: 1 }),
  ],
});

ev("pause_cafe_ragots", {
  ages: [20, 62], tags: ["travail"], ic: "☕🗣️", w: 5, need: { job: true }, who: { collegue: "colleague" },
  t: "À la machine à café, $collegue chuchote un ragot croustillant sur la direction. La machine bipe, tout le monde se rapproche, la rumeur galope.",
  c: [
    D("Écouter sans commenter", "🤐", "Tu écoutes et tu retiens, comme un bon espion.", { prudent: 2, intel: 1 }),
    C("Propager le ragot", "📢", [O(0.5, "Tu deviens la personne qui sait tout. Les gens t'adorent... ou s'en méfient.", { sociable: 3, repute: 2, honnete: -2 }), O(0.5, "Le ragot remonte jusqu'au patron.", { repute: -5, perf: -4, honnete: -2 })], { risk: 1 }),
    D("Changer de sujet", "🙄", "Tu parles du temps. La machine à café reprend le dessus.", { honnete: 2, bonte: 1 }),
  ],
});

ev("erreur_cher_dossier", {
  ages: [20, 62], tags: ["travail"], ic: "🧾😬", w: 4, need: { job: true }, roll: { somme: [1000, 25000, 1000] },
  t: "Ton regard tombe sur une erreur dans le dossier que tu viens d'envoyer au client. Une virgule mal placée qui coûte $somme à la boîte.",
  c: [
    D("Avouer immédiatement", "🙋", "Ton chef n'est pas ravi mais apprécie ta franchise.", { honnete: 4, perf: -2, repute: 1 }),
    C("Tenter de réparer discrètement", "🕵️", [O(0.5, "Personne n'a rien vu. Tu respires.", { courage: 2, honnete: -1 }), O(0.5, "L'erreur est découverte. Tu es sanctionné{|e}.", { perf: -10, honnete: -3, repute: -3 })], { risk: 1 }),
    D("Mettre la faute sur un collègue", "😈", "Il se fait gronder à ta place. Tu as un goût amer dans la bouche.", { honnete: -5, bonte: -3, perf: 2 }),
  ],
});

ev("teletravail_chaos", {
  ages: [22, 62], tags: ["travail", "loufoque"], ic: "🏠💻", w: 4, need: { job: true },
  t: "Une visioconférence avec le grand patron tourne mal. Ton chat saute sur le clavier, ton enfant crie, ton voisin perce un mur, et tu as oublié de couper ta caméra.",
  c: [
    D("Rire de la situation", "😂", "Tout le monde rit avec toi. Tu deviens la star de l'équipe.", { charme: 2, sociable: 2, repute: 2, bonheur: 3 }),
    D("S'excuser platement", "🙇", "Le patron hausse un sourcil, mais ça passe.", { honnete: 1, perf: -1 }),
    D("Couper la caméra et faire semblant", "📵", "Personne n'est dupe. Personne ne dit rien.", { prudent: 1, perf: -2 }),
  ],
});

ev("deplacement_pro", {
  ages: [22, 62], tags: ["travail", "voyage"], ic: "💼✈️", w: 4, need: { job: true }, roll: { pays: "pays" },
  t: "Ton entreprise t'envoie en déplacement pro à destination de $pays. Un hôtel anonyme, un client exigeant et une réunion à 8 h après dix heures d'avion.",
  c: [
    D("Bosser sérieusement", "📊", "Le contrat est signé, tu rentres épuisé{|e} mais salué{|e}.", { perf: 8, ambition: 2, sante: -1 }),
    D("Profiter du séjour", "🏖️", "Tu visites un peu, tu manges beaucoup, tu travailles un tout petit peu.", { bonheur: 6, perf: -2, sociable: 1 }),
    C("Combiner travail et rencontre", "🤝", [O(0.5, "Tu signes un contrat et trouves une belle amitié.", { perf: 6, bonheur: 5, sociable: 3 }), O(0.5, "Tu rates ta réunion à cause d'un excès de dîner.", { perf: -6, bonheur: 3 })], { risk: 1 }),
  ],
});

ev("startup_idee_collegue", {
  ages: [24, 50], tags: ["travail", "argent"], ic: "💡🤝", w: 3, need: { job: true, money: [3000, null] }, who: { collegue: "colleague" },
  t: "$collegue te prend à part. « J'ai une idée géniale, on quitte tout et on monte une boîte. J'ai déjà le nom et un logo en cours de dessin ».",
  c: [
    C("Se lancer ensemble", "🚀", [O(0.25, "L'entreprise décolle à une vitesse folle. Vous voilà patrons.", { quit: true, ambition: 4, argent: 8000, item: { kind: "entreprise", name: "La start-up de $collegue", value: 120000 }, bonheur: 6 }), O(0.75, "Après un an de galère, elle ferme. Il vous reste l'amitié... ou pas.", { quit: true, argent: -6000, ambition: 2, bonheur: -3, jobHunt: true })], { cost: 3000, risk: 2 }),
    D("Décliner mais l'encourager", "👍", "Il se lance seul. Tu suis ses aventures de loin.", { prudent: 2, bonheur: 1 }),
    D("Lui dire que c'est une très mauvaise idée", "🙅", "Il en est vexé. Il ne te parle plus pendant un mois.", { honnete: 2, rel: { collegue: -10 } }),
  ],
});

ev("fusion_entreprise", {
  ages: [26, 60], tags: ["travail"], ic: "🏢🔀", w: 3, need: { job: { illicit: false } },
  t: "Ton entreprise annonce une fusion. Tout le monde parle de synergies, d'optimisation et de restructuration, ce qui veut dire que la moitié des gens vont partir.",
  c: [
    C("Se faire remarquer", "🌟", [O(0.55, "Tu es retenu{|e}, avec une belle promotion en prime.", { promote: true, ambition: 2, perf: 6 }), O(0.45, "Tu es remercié{|e}. L'indemnité est correcte.", { fire: true, argent: 5000, bonheur: -3, jobHunt: true })]),
    D("Faire profil bas", "🫥", "Tu passes entre les gouttes.", { prudent: 2, perf: 0 }),
    D("Prendre l'indemnité et partir", "💶", "Tu quittes l'entreprise avec un chèque et un sourire.", { quit: true, argent: 6000, courage: 2, jobHunt: true }),
  ],
});

ev("promotion_mauvaise_surprise", {
  ages: [24, 60], tags: ["travail"], ic: "😬📉", w: 3, need: { job: { min: 1 } },
  t: "Un jeune cadre plein de diplômes est nommé directeur au-dessus de toi. Il parle d'« agilité », d'« écosystème » et de « disruption », sans savoir où se trouve la photocopieuse.",
  c: [
    D("Lui apprendre le métier", "🤝", "Il t'est reconnaissant. Une alliance surprenante.", { bonte: 2, perf: 4, repute: 2 }),
    C("Le laisser se planter", "🍿", [O(0.5, "Il tombe, toi aussi tu y gagnes ta place.", { ambition: 2, perf: 5, honnete: -1 }), O(0.5, "Les ennuis te retombent dessus.", { perf: -6, bonheur: -2 })]),
    D("Postuler ailleurs", "🔎", "Tu en as assez de l'écosystème.", { jobHunt: true, ambition: 1 }),
  ],
});

ev("mutation_proposee", {
  ages: [24, 55], tags: ["travail"], ic: "🌍💼", w: 3, need: { job: true },
  t: "Ta société te propose une mutation à $ville, avec un meilleur salaire, un petit logement de fonction et une promesse de soleil trois jours par an.",
  c: [
    D("Accepter", "🧳", "Un nouveau départ, de nouvelles rencontres.", { city: true, raise: 0.1, courage: 2, bonheur: 2, argent: -1000 }),
    D("Refuser", "🏡", "Tu restes là où sont les tiens.", { prudent: 2, bonheur: 2 }),
  ],
});

ev("formation_continue", {
  ages: [26, 58], tags: ["travail"], ic: "🎓📋", w: 4, need: { job: true },
  t: "Ton entreprise propose une formation, trois jours dans un hôtel à la campagne. Le thème, « gérer son temps efficacement ». Le programme dure quarante heures.",
  c: [
    D("S'y inscrire sérieusement", "📝", "Tu en ressors plus efficace, un peu plus gris.", { intel: 2, perf: 5, ambition: 1 }),
    D("Y aller pour le buffet", "🍰", "La formation est l'excuse, le buffet le prétexte.", { bonheur: 3, perf: 1, sante: -1 }),
    D("Décliner", "🙅", "Tu préfères travailler à ton rythme.", { prudent: 1 }),
  ],
});

ev("heures_sup", {
  ages: [20, 62], tags: ["travail", "argent"], ic: "⏰💶", w: 4, need: { job: { illicit: false } },
  t: "Un gros projet débarque. La direction propose des heures supplémentaires, payées correctement, mais aux dépens de tes soirées et de ta patience.",
  c: [
    D("Accepter volontiers", "💪", "Tu t'épuises un peu, ton compte en banque aussi, dans le bon sens.", { argent: 2400, perf: 6, sante: -3, bonheur: -2 }),
    D("Refuser", "🙅", "Ta vie privée reste intacte, ta carrière un peu moins.", { perf: -3, bonheur: 2 }),
    D("Négocier des congés en échange", "🤝", "Un compromis habile. Tu pars en week-end prolongé.", { perf: 2, bonheur: 3, argent: 500 }),
  ],
});

ev("licenciement_dans_dos", {
  ages: [22, 60], tags: ["travail"], ic: "🔪📄", w: 2, need: { job: { illicit: false }, stat: { repute: [null, 40] } },
  t: "Ton entreprise te remet une lettre en main propre, sèche et dactylographiée. Tu es licencié{|e} pour faute grave, officiellement parce que tu aurais « mangé la dernière part de gâteau du comité ».",
  c: [
    C("Contester", "⚖️", [O(0.5, "L'injustice est reconnue, tu touches des indemnités.", { fire: true, argent: 7000, honnete: 2, bonheur: 1, jobHunt: true }), O(0.5, "Procès perdu. Fin de partie.", { fire: true, bonheur: -5, jobHunt: true })]),
    D("Rebondir immédiatement", "🏃", "Tu pars la tête haute et le carton sous le bras.", { fire: true, courage: 2, jobHunt: true }),
  ],
});

ev("nouveau_job_offre", {
  ages: [21, 60], tags: ["travail"], ic: "📬✨", w: 4, need: { job: true, exp: [2, null] }, once: false, cool: 4,
  t: "Un chasseur de têtes t'appelle. Une grande entreprise cherche quelqu'un dans ton domaine. Salaire plus élevé, promesses brillantes et un babyfoot.",
  c: [
    C("Passer l'entretien", "🤵", [O(0.55, "Tu es pris{|e} ! Nouveau poste, nouvelle vie.", { jobHunt: true, ambition: 2, bonheur: 3 }), O(0.45, "Tu n'es pas retenu{|e}, mais tu as gagné en assurance.", { courage: 1, charme: 1 })]),
    D("Refuser, tu es bien là", "🛋️", "Fidélité récompensée par une plante en cadeau.", { prudent: 2, bonheur: 2, perf: 2 }),
  ],
});

// ---------- Une scène à deux versions par métier ----------
const SPEC = {
  resto: [
    ["Le coup de feu du samedi soir déborde. Quarante couverts en retard, un client exige « un poulet sans poulet ». Le chef crie des mots que tu ne connais qu'en sauce.", "Tu inventes un plat de génie dans la cuisine, devant un critique gastronomique.", "Tu brûles trois assiettes et un tablier."],
    ["Un critique anonyme dîne dans ton établissement. Tout le monde le sait, personne ne sait lequel est le critique.", "Le critique adore. Un article élogieux paraît dans le journal local.", "Il trouve le pain trop salé et le dit à la ville entière."],
  ],
  commerce: [
    ["Les soldes sont arrivés. Une armée de clients affamés charge les portiques. Ton rayon ressemble à un champ de bataille de pull-overs.", "Tu fais le plus gros chiffre de la journée et un client t'offre des chocolats.", "Une bousculade mal gérée, un mannequin à terre, un fou rire nerveux."],
    ["Un client se plaint à voix haute que la couleur d'un t-shirt est « trop bleue ». Il exige un remboursement et la présence du directeur.", "Ta diplomatie sauve la situation, il repart avec trois t-shirts.", "Tu l'énerves, il poste un avis incendiaire en ligne."],
  ],
  btp: [
    ["Sur le chantier, la grue se bloque au-dessus d'une poutre. Les ouvriers regardent le ciel en croisant les doigts. Le chef te regarde, toi.", "Tu trouves la solution et décoinces la grue sous les applaudissements.", "La poutre tombe de peu à côté d'un camion."],
    ["Un client change tous les plans la veille de la livraison. Il veut une piscine à la place du garage.", "Tu t'adaptes avec brio et factures un joli supplément.", "Le client refuse de payer, l'ambiance est glaciale."],
  ],
  sante: [
    ["Une nuit de garde à l'hôpital, tout s'enchaîne. Une urgence, un fou rire, un patient qui jure qu'il est Napoléon.", "Ton sang-froid sauve un patient. L'équipe t'applaudit au petit matin.", "Tu fais une petite erreur de dosage, vite rattrapée, mais tu sues à grosses gouttes."],
    ["Un patient très célèbre arrive aux urgences en robe de chambre en or. Il exige une chambre avec jacuzzi.", "Tu le soignes avec tact, il te remercie dans une interview.", "Il refuse tes soins, tu perds ton calme."],
  ],
  droit: [
    ["Un dossier épineux atterrit sur ton bureau. Un client riche accusé d'avoir volé un bateau, qu'il jure avoir seulement « emprunté ».", "Ta plaidoirie fait mouche, le client est relaxé.", "Le juge te regarde avec des yeux de cobra, tu perds."],
    ["Le tribunal t'accorde dix minutes pour plaider une affaire de voisinage. Une histoire de chèvre qui a mangé un tableau de maître.", "Tu convaincs le juge, l'affaire est classée.", "La chèvre bêle pendant ta plaidoirie, personne ne t'écoute."],
  ],
  tech: [
    ["Un bug mystérieux paralyse la plateforme. Le client appelle toutes les cinq minutes. Il paraît que ça ne devrait pas se produire un vendredi.", "Tu trouves la faille en pleine nuit. Les serveurs repartent.", "Tu aggraves tout en voulant bien faire."],
    ["La direction veut intégrer une « IA révolutionnaire » dans le produit, dès lundi. Personne ne sait ce que cela veut dire.", "Tu livres un prototype étonnant, on t'invite à le présenter.", "Le prototype répond « 42 » à toutes les questions."],
  ],
  finance: [
    ["Les marchés s'affolent. Tes écrans clignotent de rouge. Un collègue crie « vends tout ! », un autre « achète tout ! ».", "Tu choisis la bonne direction et réalises un gain énorme.", "Tu rates le bon moment, la perte est cuisante."],
    ["Un client te confie un portefeuille important en insistant sur la discrétion. Il exige de la croissance sans risque.", "Tu gères avec brio, il te félicite.", "Le portefeuille dégringole, il te rappelle chaque heure."],
  ],
  enseignement: [
    ["Ta classe de trente élèves est en ébullition. Un cafard apparaît dans le cartable d'Inès, un cri retentit, et le tableau interactif décide de planter.", "Tu retournes la situation en cours de sciences naturelles. Les élèves adorent.", "Tu perds le contrôle, le directeur passe par hasard."],
    ["Des parents d'élèves exigent une réunion urgente, parce que leur enfant n'a eu que 19 sur 20.", "Tu les rassures avec calme, ils repartent apaisés.", "Ils déposent une pétition."],
  ],
  arts: [
    ["Ton spectacle est complet ce soir. La salle bruisse. Dans la dernière rangée, un producteur très célèbre s'est assis.", "Tu donnes le meilleur de toi-même, il t'offre un contrat.", "Un trou de mémoire et un décor qui tombe. Tu improvises mal."],
    ["Une galerie accepte d'exposer tes œuvres. Le vernissage est dans une semaine, les murs sont nus.", "Le public est enthousiaste, plusieurs œuvres se vendent.", "Seuls trois visiteurs passent, dont ta mère."],
  ],
  sportpro: [
    ["Match décisif ! Les tribunes grondent, ton entraîneur te regarde avec insistance. Ton genou craque un peu.", "Tu marques le but de la victoire. Le stade explose.", "Tu rates l'occasion, les huées pleuvent."],
    ["Un journaliste te demande ta recette secrète de la réussite. Tu bégaies que c'est « beaucoup de pâtes ».", "Ta réponse devient virale, les sponsors affluent.", "Ta phrase est reprise en moquerie par les humoristes."],
  ],
  politique: [
    ["Réunion publique dans la salle des fêtes. Trois cents personnes, un micro défaillant, et un habitant qui hurle contre les pigeons.", "Ton discours enflamme la salle, tu es applaudi{|e} longuement.", "Le micro grésille, ton discours fait un bide."],
    ["Un scandale éclate dans ton camp. Un adjoint aurait détourné le budget des feux d'artifice. On réclame ta réaction.", "Tu prends tes responsabilités avec dignité, ta cote remonte.", "Tu défends l'indéfendable, les médias t'étrillent."],
  ],
  ordre: [
    ["Une course-poursuite éclate dans les rues de $ville. Le suspect prend un tramway à contresens. Ton collègue hurle, tu accélères.", "Tu l'interceptes avec brio, félicité par le commissaire.", "Tu perds sa trace, il t'a semé en poussette."],
    ["Dans une affaire sensible, on te confie une mission discrète. Tu dois surveiller un suspect qui semble très observateur.", "Tu obtiens les preuves, l'affaire est résolue.", "Tu es repéré{|e} dès le premier jour, ton cache-nez ne fait illusion."],
  ],
  science: [
    ["Après des mois d'expériences, ta découverte pourrait changer la science. Ou le résultat vient d'une erreur de calcul, on ne sait pas.", "Les résultats sont confirmés, ton article fait sensation.", "L'erreur est confirmée, tu gagnes un silence gêné."],
    ["Un laboratoire concurrent publie une étude suspecte, étrangement proche de la tienne.", "Tu portes l'affaire avec élégance, la vérité éclate.", "Ta contestation est ignorée, tu perds du prestige."],
  ],
  libre: [
    ["Un client majeur menace de partir. Ton agenda déborde, ton ordinateur chauffe, ta tasse de café est la quatrième de la matinée.", "Tu le fidélises par une idée géniale, ton chiffre d'affaires grimpe.", "Il part, ton mois s'annonce maigre."],
    ["Une grosse commande arrive d'un client qui paie tard et exige tôt. Tout le monde te dit de te méfier.", "Il paie à temps, tout se passe bien.", "Il ne paie jamais, tu perds un mois de salaire."],
  ],
  transport: [
    ["Un orage violent s'abat sur la route. Les essuie-glaces vont à toute vitesse, ton chargement de poulets en porcelaine menace de se renverser.", "Tu arrives à bon port, intact, tu reçois une prime.", "Un dérapage, des poulets à terre, la franchise grimpe."],
    ["Retard de livraison à cause d'un embouteillage monstre. Le client menace de ne plus travailler avec ton employeur.", "Tu réussis à livrer à l'heure par un détour astucieux.", "Tu arrives avec trois heures de retard, l'ambiance est glaciale."],
  ],
  media: [
    ["Le direct commence dans une minute. Ton oreillette grésille, ton invité est en retard, ton prompteur affiche une recette de gâteau.", "Tu improvises et tu captives l'audience. Les chiffres montent.", "Tu bafouilles, tu rougis, c'est un naufrage en direct."],
    ["Un scandale touche ta chaîne. Une rumeur dit que tu aurais une liaison avec ta maquilleuse. C'est faux.", "Tu rétablis la vérité avec humour, ça te rend plus populaire.", "La rumeur grossit, ton image en souffre."],
  ],
  agri: [
    ["La récolte s'annonce excellente, mais un orage de grêle menace. Ton voisin t'aide à tendre des bâches, vous êtes tous les deux trempés.", "La récolte est sauvée, le marché te sourit.", "La grêle ravage la moitié du champ."],
    ["Un acheteur étranger vient visiter ta ferme et t'offre un contrat avantageux. Il veut tout goûter, y compris la vache.", "Tu le séduis, le contrat est signé.", "Le contrat tombe à l'eau, un taureau a mal pris la visite."],
  ],
  cirque: [
    ["Ton numéro est le clou du spectacle. Les projecteurs, les roulements de tambour, un tigre qui baille. Un spectateur dans la salle se met à hurler.", "Tu exécutes ton numéro à la perfection, ovation debout.", "Un faux pas, un nez rouge qui tombe, un rire d'enfant. Tu reprends en riant."],
    ["Le directeur du cirque te propose une tournée internationale. Les roulottes sont inconfortables mais le monde est vaste.", "Tu pars sillonner l'Europe, le succès est total.", "La tournée est annulée à cause d'un éléphant malade."],
  ],
  public: [
    ["Un dossier traîne depuis trois ans dans ton bureau. Il est coincé entre deux tampons, un formulaire et un trombone.", "Tu le fais avancer d'un coup magique, ta hiérarchie te félicite.", "Le dossier se perd, tu ne le retrouveras jamais."],
    ["Un usager mécontent hurle au guichet parce qu'on lui a demandé un justificatif de justificatif.", "Tu lui trouves une solution et il te serre la main.", "Il filme la scène, ça devient viral."],
  ],
  hotel: [
    ["Un client célèbre loge dans l'hôtel et exige des oreillers en plume de cygne et un thé servi à 3 h 07 du matin.", "Tu le satisfais, il laisse un énorme pourboire.", "Il quitte l'hôtel en laissant un avis assassin."],
    ["Une fuite d'eau inonde les chambres le jour d'un congrès. Les clients, en peignoir, s'agglutinent dans le hall.", "Tu gères la crise et offres le petit-déjeuner. Le congrès se termine joyeusement.", "L'hôtel doit rembourser plusieurs chambres."],
  ],
  immo: [
    ["Une cliente veut acheter une maison où elle a vu un fantôme. Elle y tient. Elle veut aussi une remise.", "Tu signes la vente avec un joli bénéfice.", "Elle renonce, la maison reste sur les bras."],
    ["Un promoteur te propose de vendre un terrain dont le propriétaire dit qu'il est maudit. Il y a des champignons parlants.", "Tu fais une belle commission.", "L'affaire se retourne contre toi."],
  ],
  ingenierie: [
    ["Le pont que tu as conçu va être inauguré. Les élus coupent le ruban, les caméras filment, une inquiétante fissure apparaît.", "Tu rectifies in extremis, le pont tient.", "Un affaissement, une enquête, un énorme scandale."],
    ["Ton prototype d'aspirateur nucléaire fascine la direction. Le premier essai doit avoir lieu en public.", "L'essai est une réussite éclatante.", "L'aspirateur explose en confettis."],
  ],
  presse: [
    ["Tu enquêtes sur un scandale local de pots-de-vin. Un informateur anonyme te donne un indice dans un parking sombre.", "Ton article fait grand bruit et te vaut une récompense.", "Ton article est démenti, une plainte tombe."],
    ["Ton rédacteur en chef réclame un titre accrocheur pour demain. Il suggère « Un cochon fait le tour du monde en ballon ».", "Ton papier s'arrache, tu deviens la star de la rédaction.", "Le cochon n'existait pas, tu es ridiculisé{|e}."],
  ],
  crime: [
    ["Un gros coup se prépare. Une banque, une nuit, un plan en trois étapes dessiné sur une serviette en papier.", "Le coup réussit, un butin gras comme une oie de Noël.", "La police débarque, tu t'enfuis in extremis."],
    ["Un rival du Milieu veut te dépouiller. Il envoie des hommes en costume rayé à ta porte, avec une boîte de chocolats piégée.", "Tu déjoues le piège avec panache.", "Tu perds une partie de ton butin."],
  ],
};
Object.keys(SPEC).forEach((tr) => {
  const T = R.TRACKS[tr];
  SPEC[tr].forEach((spec, i) => {
    const [intro, win, lose] = spec;
    const illicit = !!T.illicit;
    ev("pro_" + tr + "_" + (i + 1), {
      ages: [T.age, T.maxAge || 62], tags: illicit ? ["travail", "mature"] : ["travail"], ic: T.ic + "💼", w: 5, need: { job: tr }, once: false, cool: 3,
      t: intro,
      c: [
        C("Foncer, c'est le moment de briller", "🚀", [O(0.5, win, { perf: 9, ambition: 2, repute: 3, bonheur: 4, argent: Math.round(T.levels[0][1] * 0.08), exp: 1 }), O(0.5, lose, { perf: -7, bonheur: -3, sante: -1, repute: -2 })], { risk: 1 }),
        D("Jouer la prudence", "🛡️", "Tu fais ton travail sans éclat. Rien de grave, rien de glorieux.", { prudent: 2, perf: 1 }),
        C("Chercher un raccourci", "🥷", [O(0.45, "Le raccourci fonctionne. Personne n'y voit rien.", { perf: 5, honnete: -2, creatif: 1 }), O(0.55, "Le raccourci te revient dans la figure.", { perf: -8, honnete: -2, repute: -3 })], { risk: 1 }),
      ],
    });
  });
});

flash("Une photocopieuse tombe en panne. Un drame de bureau se joue.", { bonheur: -1 }, { ages: [20, 62], need: { job: true } });
flash("Ton collègue apporte des croissants. Il est l'homme du jour.", { bonheur: 2 }, { ages: [20, 62], need: { job: true } });
flash("Ton chef t'offre un mug « employé du mois ». Il est fêlé.", { perf: 1, bonheur: 1 }, { ages: [20, 62], need: { job: true } });
flash("Ton badge ne marche plus. Tu entres derrière quelqu'un en faisant semblant de téléphoner.", { bonheur: 0 }, { ages: [20, 62], need: { job: true } });
flash("L'ascenseur te laisse coincé{|e} dix minutes avec le directeur. Vous parlez de pêche.", { perf: 2, bonheur: 1 }, { ages: [20, 62], need: { job: true } });
flash("Une tasse de café renversée sur un clavier. Tu pleures en silence.", { bonheur: -1, argent: -60 }, { ages: [20, 62], need: { job: true } });
flash("Un client te laisse un avis cinq étoiles avec des fautes d'orthographe adorables.", { perf: 2, bonheur: 2 }, { ages: [18, 62], need: { job: true } });
flash("Tu gagnes un gâteau à la tombola de l'entreprise. Il est aux navets.", { bonheur: 1 }, { ages: [20, 62], need: { job: true } });

}

// ===== 81_metiers2.js =====
{
// Scènes propres aux métiers ajoutés (sports, arts, médias, vie nocturne, passions, aventure)
const { ev, flash, O, C, D } = require("../kit");
const R = require("../rules");

// [introduction, issue heureuse, issue malheureuse, libellé du raccourci]
const SPEC = {
  foot: [
    ["Dimanche de match. Le stade chante, ton entraîneur hurle depuis la touche et le ballon te tombe pile sur le pied droit, à vingt mètres des buts.", "Une frappe sublime, le filet tremble. Le stade se lève comme un seul homme.", "Le ballon part dans la tribune et atterrit dans la bière d'un supporter.", "Plonger dans la surface"],
    ["Un recruteur d'un grand club observe le match depuis la tribune. Ton agent t'a prévenu{|e} la veille avec trois points d'exclamation.", "Tu joues le match de ta vie. L'offre arrive dans la soirée.", "Tu rates trois passes faciles. Le recruteur range son carnet.", "Provoquer un penalty"],
    ["Après une défaite lourde, les supporters t'attendent à la sortie du stade avec des banderoles. Pas toutes très aimables.", "Tu t'arrêtes, tu t'excuses sincèrement. L'ambiance se détend et un chant te réhabilite.", "Un mot de travers devient viral. Ta cote chute.", "Passer par la sortie de secours"],
  ],
  tennis: [
    ["Balle de match au troisième set. Ton adversaire se gratte le nez, le public retient son souffle, un pigeon s'est posé sur la ligne.", "Un service gagnant, ligne touchée. Tu tombes à genoux sur la terre battue.", "Double faute. La raquette finit en deux morceaux.", "Contester la ligne"],
    ["Un grand sponsor te propose un contrat de lunettes, de montres et de boissons énergisantes. Ton agent a des étoiles dans les yeux.", "Tu négocies comme un ministre, le contrat est somptueux.", "Le sponsor se retire après une photo malheureuse.", "Signer sans lire"],
  ],
  rugby: [
    ["Finale de championnat sous la pluie. Le terrain est une soupe de boue, le talonneur a perdu une chaussure, la mêlée avance en grognant.", "Tu perces la défense et plantes l'essai de la victoire.", "Tu lâches le ballon à trois mètres de la ligne. Le silence est assourdissant.", "Plaquer un peu trop haut"],
    ["La troisième mi-temps s'éternise. Le capitaine chante, le président danse sur une table, ton coach regarde sa montre.", "Tu mènes le chant avec brio, l'équipe est soudée comme jamais.", "Tu glisses, tu casses la table du président. Facture salée.", "Rentrer discrètement"],
  ],
  cyclisme: [
    ["Dernière montée du col. Le peloton s'étire, ton souffle ressemble à un soufflet de forge et un spectateur te court à côté déguisé en diable.", "Tu lâches tout le monde dans les derniers lacets. Bras levés sur la ligne.", "Une crevaison à cinq kilomètres de l'arrivée, le rêve s'évapore.", "Se faire pousser par un supporter"],
    ["Un contrôle surprise a lieu à l'hôtel de l'équipe, à six heures du matin. Tout le monde sort en pyjama.", "Tout est en règle. Tu dors comme un bébé ensuite.", "Une erreur administrative fait grand bruit dans la presse.", "Disparaître avant le contrôle"],
  ],
  boxe: [
    ["Gong du dernier round. Ton œil droit ne s'ouvre plus, ton adversaire danse autour de toi, ton coach hurle des conseils contradictoires.", "Un crochet parfait au moment idéal. L'arbitre lève ton bras.", "Tu vas au tapis. Comptez jusqu'à dix, tu en es à neuf.", "Tenter un coup interdit"],
    ["Un promoteur douteux propose un combat à gros budget, dans un hangar, sans arbitre officiel.", "Le combat est réglo, la bourse est belle et personne ne se plaint.", "L'affaire tourne mal, ta réputation prend un coup.", "Accepter les yeux fermés"],
  ],
  f1: [
    ["Le départ du Grand Prix approche. Cinq feux rouges, vingt voitures, un moteur qui hurle plus fort que ta mère.", "Tu prends un départ magistral et tu gagnes quatre places dans le premier virage.", "Un accrochage au premier virage. Ton aileron voltige dans les arbres.", "Couper la chicane"],
    ["Ton ingénieur te propose un réglage audacieux de la voiture, jamais testé, qui pourrait changer la course.", "Le réglage fait des merveilles, tu domines la séance.", "La voiture devient incontrôlable, tu finis dans le bac à graviers.", "Garder le réglage secret"],
  ],
  ski: [
    ["Dernière descente de la saison. Un brouillard à couper au couteau cache les piquets et un marmotton s'est installé sur la piste.", "Tu dévales comme une fusée, chrono record.", "Tu rates la porte. Ta saison se termine dans un filet.", "Prendre un raccourci hors piste"],
    ["Une avalanche menace le col pendant l'entraînement. Le guide hésite, le sponsor attend.", "Vous attendez et la montagne s'effondre loin de vous. Sage décision.", "Tu t'entêtes, une coulée de neige te surprend.", "Foncer malgré tout"],
  ],
  natation: [
    ["La finale est dans cinq minutes. Ton bonnet est trop serré, ton entraîneur te donne un dernier conseil, tu ne l'as pas entendu.", "Plongeon parfait, virages précis. Tu touches le mur en premier.", "Ton maillot se déchire en plein virage. Le public hurle, toi aussi.", "Tricher sur le départ"],
    ["Un journaliste te demande ton secret de préparation devant dix caméras. Ton secret est une tartine de beurre de cacahuète.", "Ta franchise séduit le pays, les tartines se vendent à prix d'or.", "Tu fais un mauvais jeu de mots, la presse s'en empare.", "Inventer un secret"],
  ],
  esport: [
    ["Finale en direct, quatre mille personnes dans la salle et trois millions devant leurs écrans. Ta souris vient de lâcher une étincelle.", "Un combo parfait. L'équipe adverse jette ses casques.", "Un mauvais clic fatal. Le chat te rebaptise pour la semaine.", "Utiliser un bug du jeu"],
    ["Ton équipe te demande de passer 14 heures par jour à t'entraîner. Ton dos proteste, ton rang monte.", "Tu atteins le premier rang mondial du classement.", "Tu t'effondres de fatigue avant le tournoi.", "Dormir sur le clavier"],
  ],
  danse: [
    ["Premier soir de gala. Ton partenaire a un genou en compote, ta chaussure de pointe a un clou, la salle est comble et le rideau se lève.", "Tu enchaînes les pirouettes sans faute. Les roses pleuvent.", "Un faux pas, un genou qui lâche, un silence gêné.", "Improviser une variation"],
    ["Une chorégraphe célèbre te propose de rejoindre son prochain spectacle. Elle change d'avis toutes les dix minutes.", "Tu t'adaptes avec grâce, elle t'érige en muse.", "Elle te déteste. Tu es remplacé{|e} en une soirée.", "Copier un autre danseur"],
  ],
  coach: [
    ["Un client veut perdre 20 kilos pour son mariage dans trois semaines. Sa fiancée ne le sait pas encore.", "Il y parvient, il pleure de joie et t'offre un bouquet.", "Il craque devant une raclette et te rend responsable.", "Promettre un miracle"],
    ["Ta salle de sport est envahie par une classe de seniors énergiques. Ils ont des muscles d'acier et des remarques acerbes.", "Tu les conquiers avec humour, ils amènent leurs voisins.", "Ils te débordent, tu finis sur le banc de musculation.", "Les mettre au défi"],
  ],
  chanteur: [
    ["Tu montes sur scène devant une foule immense. Ton micro grésille, ton batteur est en retard, ta chanson préférée vient de sortir de ta mémoire.", "Tu improvises, la foule hurle ton nom.", "Tu chantes faux, un spectateur te lance une chaussure.", "Mimer en play-back"],
    ["Un producteur propose de transformer ton refrain en tube mondial. Il veut aussi changer ton nom, ta coupe et tes paroles.", "Le tube cartonne, tu es partout.", "Le tube fait un four, tu perds ton identité.", "Signer à la hâte"],
    ["Ton nouveau single est repris dans une publicité pour du fromage. Les fans sont partagés, le chèque ne l'est pas.", "Le fromage se vend, tu encaisses les droits.", "Le fromage est périmé, le scandale éclate.", "Refuser par principe"],
  ],
  dj: [
    ["Minuit, le club est plein, tes platines fument. Un fan hurle une demande à l'oreille, un autre renverse sa boisson sur ton ordinateur.", "Tu enchaînes les morceaux, la salle devient folle.", "Le logiciel plante. Quarante secondes de silence, c'est long.", "Lancer un remix improvisé"],
    ["Un organisateur de festival te propose le créneau de trois heures du matin, devant une foule hypnotisée et un peu fatiguée.", "Ton set devient culte. Les vidéos tournent partout.", "Tu te trompes de clé USB, tu joues des chansons pour enfants.", "Promettre un set explosif"],
  ],
  cinema: [
    ["Premier jour de tournage. Le réalisateur crie « moteur », ton partenaire oublie son texte, une mouette passe dans le champ.", "Tu improvises une réplique magistrale, le plateau applaudit.", "Tu éclates de rire quarante fois de suite. L'équipe soupire.", "Voler la vedette"],
    ["Le film dans lequel tu joues sort en salle. Les critiques sont mitigées, ta mère pleure de fierté au premier rang.", "Ta performance fait sensation, les propositions pleuvent.", "Un critique t'éreinte en trois lignes assassines.", "Écrire toi-même une critique élogieuse"],
    ["Un grand festival t'invite pour présenter ton film. Smoking prêté, escaliers rouges, flashs de partout.", "Tu glisses sur le tapis avec élégance, les caméras t'adorent.", "Tu tombes dans l'escalier, c'est la photo du jour.", "Arriver en retard sur un âne"],
  ],
  humour: [
    ["Ta première grande salle. Ton premier gag tombe dans le vide et le deuxième encore plus bas. Au fond, un spectateur ronfle.", "Ta chute fait mouche, la salle se tord.", "Tu bafouilles, le silence s'installe, quelqu'un tousse.", "Imiter un politicien"],
    ["Ton sketch devient viral, mais pas pour les bonnes raisons. Une phrase sortie de son contexte enflamme les réseaux.", "Tu t'expliques avec humour, la polémique retombe et tu en sors grandi{|e}.", "L'affaire dégénère, tu perds des contrats.", "Faire le mort"],
  ],
  mannequin: [
    ["Défilé de la semaine de la mode. Tu portes une robe en carton, des chaussures à talons de quinze centimètres et un chapeau en forme de saucisson.", "Tu glisses sur le podium avec une grâce de fauve. Les flashs crépitent.", "Un talon cède, tu atterris dans les bras d'un critique.", "Marcher à reculons"],
    ["Un photographe réputé te propose une séance mystérieuse, en pleine nuit, dans un entrepôt. Son assistante est très gentille.", "Les photos sont sublimes, la couverture t'attend.", "La séance est un désastre, on perd le contrat.", "Exiger un cachet exorbitant"],
  ],
  createur: [
    ["Tu lances une nouvelle vidéo. Ton idée est un défi à base de tartes, de chats et de trampolines. Ton compteur d'abonnés frémit.", "La vidéo devient virale, tes abonnés explosent.", "La vidéo se retrouve à 12 vues, dont trois de ta tante.", "Acheter de faux abonnés"],
    ["Une grande marque veut t'offrir un contrat de partenariat. Tu dois dire dans tes vidéos que leur shampoing change la vie.", "Le contrat te rend riche et tes fans te suivent.", "Tes fans découvrent que tu n'as jamais utilisé le shampoing.", "Mentir sans honte"],
    ["Un autre créateur t'accuse publiquement d'avoir copié son idée. Les commentaires s'enflamment à la vitesse de la lumière.", "Tu réponds avec humour, la polémique retombe en ta faveur.", "Tu réponds à chaud, ton message est ressorti dans toute la presse.", "Supprimer ton compte pour la nuit"],
  ],
  photo: [
    ["Un mariage de 250 invités, un marié ivre, un oncle qui se prend pour le photographe et un gâteau qui penche dangereusement.", "Tu captures l'instant magique, les mariés pleurent devant l'album.", "Tu oublies de recharger la carte mémoire. Plus aucune photo.", "Mettre en scène des faux souvenirs"],
    ["Un magazine te commande un reportage sur un volcan en éruption. Tu as quarante-huit heures et un seul objectif.", "Tes photos font le tour du monde.", "Tu perds ton matériel dans un ravin.", "Voler une image à un confrère"],
  ],
  peintre: [
    ["Ton tableau est exposé dans une galerie du centre-ville. Un visiteur l'observe dix minutes et déclare que c'est « de la peinture ».", "Un collectionneur l'achète au prix d'une voiture.", "Un enfant dessine dessus au feutre, personne ne s'en aperçoit.", "Prétendre que c'était voulu"],
    ["Un mécène très riche t'invite dans sa villa pour un portrait de sa famille. Le chien refuse de poser.", "Le portrait enchante la famille, les commandes suivent.", "Le portrait déplaît, on te fait déguerpir.", "Flatter le modèle jusqu'au ridicule"],
  ],
  gamedev: [
    ["Ton jeu sort demain. Vingt-trois bugs connus, quatre mystérieux, et une quête principale qui fait crasher la console.", "Le lancement est un succès, les joueurs adorent les bugs.", "Les avis sont désastreux, le studio panique.", "Cacher les bugs"],
    ["Un éditeur te propose de racheter ton studio. Il parle de synergies, d'agilité et de licornes.", "Tu vends au meilleur prix, tu gardes ta liberté.", "Le rachat tourne mal et tu perds le contrôle.", "Refuser par orgueil"],
  ],
  mode: [
    ["Ta collection d'été est prête. Elle comporte neuf robes, trois chapeaux et un sac à main qui fait aussi cafetière.", "Les acheteurs raffolent de la cafetière. La collection s'arrache.", "Les acheteurs se moquent du sac et la presse suit.", "Copier une grande maison"],
    ["Une célébrité veut porter ta robe pour une cérémonie. Elle exige de la raccourcir, de l'allonger et de la teindre en bleu.", "Elle est sublime, ton nom est dans tous les magazines.", "La robe se déchire en direct à la télévision.", "Tout accepter sans discuter"],
  ],
  archi: [
    ["Ton projet de tour futuriste est présenté au conseil municipal. Le maire l'adore, les voisins le détestent, un pigeon a déjà fait son nid sur la maquette.", "Le projet est approuvé à l'unanimité.", "Le projet est enterré sous les pétitions.", "Cacher les plans défavorables"],
    ["Le chantier de ton premier gros bâtiment accuse trois semaines de retard. L'entrepreneur invente des excuses de plus en plus poétiques.", "Tu rattrapes le retard en jonglant avec les équipes.", "Une erreur de calcul fait rire tout le chantier.", "Rogner sur les matériaux"],
  ],
  tatoueur: [
    ["Un client veut le prénom de son ex tatoué sur le bras. Il en est certain. Vraiment. Il tremble en le disant.", "Tu le dissuades avec tact. Il revient avec un dessin magnifique.", "Il te rend responsable quand l'ex revient.", "Tatouer sans discuter"],
    ["Une célébrité réserve ton salon pour la nuit, en secret, avec huit gardes du corps et une idée très étrange.", "Le tatouage devient légendaire, ta réputation explose.", "La célébrité n'est pas contente, tu perds des clients.", "Tout poster sur internet"],
  ],
  coiffeur: [
    ["Une cliente exige « la coupe de la star de la semaine » mais montre une photo de profil, floue, sur un téléphone fissuré.", "Elle sort radieuse, son mari ne la reconnaît plus mais adore.", "Elle sort en larmes. Les avis en ligne vont être cruels.", "Couper à l'instinct"],
    ["Ton salon est invité à coiffer une émission de télévision en direct. Tu as dix minutes, un sèche-cheveux et un fou rire naissant.", "La coiffure est applaudie, la télé t'engage.", "Le chignon s'effondre en direct. Les audiences explosent mais pas en ta faveur.", "Tout miser sur la laque"],
  ],
  patisserie: [
    ["Un mariage de 300 invités et un gâteau à sept étages. Il fait 35 degrés dans la salle. Ton chef te regarde avec des yeux de loup.", "Le gâteau tient, la salle applaudit, les mariés pleurent de gourmandise.", "Le gâteau fond lentement, comme dans un film d'horreur.", "Remplacer la crème par de la mousse à raser"],
    ["Un grand critique gastronomique visite ta boutique en secret. Tu le reconnais à son carnet et à ses lunettes sévères.", "Il adore ton éclair et lui consacre trois colonnes.", "Il se casse une dent sur un macaron. Mauvaise critique.", "Offrir la tournée de gâteaux"],
  ],
  cabaret: [
    ["Premier soir sur scène. Le projecteur t'aveugle, ta tenue tient avec trois épingles et la salle est pleine. Un oncle que tu ne connaissais pas est au premier rang.", "Ton numéro électrise la salle. Tu es ovationné{|e}.", "Un accroc de costume provoque un fou rire général. Tu t'en sors avec humour.", "Improviser un numéro inédit"],
    ["Une soirée privée très bien payée est proposée par un client mystérieux. Le patron te regarde d'un air entendu.", "La soirée se passe très bien, le pourboire est digne d'un roi.", "Le client se révèle odieux. Tu quittes les lieux la tête haute.", "Accepter sans poser de questions"],
    ["Ta famille découvre ton métier par un cousin bavard. Le repas de dimanche est tendu comme une corde de violon.", "Tu t'expliques avec calme, ils finissent par applaudir ton courage.", "La dispute éclate entre le fromage et le dessert.", "Mentir sur ta profession"],
  ],
  adulte: [
    ["Ton premier mois sur la plateforme. Les abonnés sont rares, les commentaires sont étranges et ton chat s'invite dans le cadre.", "Ta communauté grandit vite, les revenus grimpent.", "Le compte stagne. Tu doutes de la stratégie.", "Acheter de la publicité douteuse"],
    ["Un proche découvre ton activité. Le téléphone sonne, ta mère laisse trois messages vocaux en majuscules.", "Tu assumes avec honnêteté, la famille te respecte finalement.", "Les relations se tendent pendant des mois.", "Nier en bloc"],
    ["Une fuite de données met en danger ta vie privée. Des inconnus partagent des captures et ton nom circule.", "Tu réagis vite, tu portes plainte, la plateforme te soutient.", "L'affaire s'étale dans la presse. La honte est lourde.", "Fuir quelques mois à la campagne"],
  ],
  casino: [
    ["Une table de poker, cinq joueurs, une pile de jetons de la taille d'un pâté de maisons. Ton adversaire sourit trop, c'est suspect.", "Tu relances avec audace et tu rafles le pot.", "Tu perds tout sur un tapis maudit.", "Compter les cartes discrètement"],
    ["Un client chanceux enchaîne les gains depuis trois heures. La direction t'ordonne de le surveiller.", "Tu repères sa méthode, la direction te félicite.", "Tu l'accuses à tort, le scandale éclate.", "Fermer les yeux contre un pourboire"],
  ],
  nuit: [
    ["Une soirée très agitée dans ton bar. Quatre bagarres, deux déclarations d'amour, un homme qui danse sur le comptoir en chantant l'hymne national.", "Tu calmes tout le monde avec humour et fermeté. Le patron te fait confiance.", "La soirée dégénère, tu finis avec un œil au beurre noir.", "Fermer le bar pour la nuit"],
    ["Une célébrité arrive à l'improviste dans ton établissement. Elle veut rester anonyme et chante déjà au micro.", "La soirée devient légendaire, ton bar est cité partout.", "Un paparazzi s'invite, la star part en colère.", "Vendre l'info au plus offrant"],
  ],
  hacker: [
    ["Une grande entreprise a un système de sécurité réputé impénétrable. Tu y vois un défi, un jeu, un trophée.", "Tu y entres sans effort. Le butin numérique est énorme.", "Un piège te repère. Tu coupes la connexion de justesse.", "Lancer une attaque massive"],
    ["Un inconnu te propose un contrat très bien payé pour un piratage discret. Il refuse de donner son nom, sa voix est étrange.", "Le contrat se passe bien, tu disparais avec ta récompense.", "L'inconnu est un policier. Tu t'en sors de justesse.", "Exiger plus d'argent"],
  ],
  pompier: [
    ["La sirène retentit en pleine nuit. Un incendie dans un immeuble, des fenêtres illuminées et un chat coincé sur un balcon du quatrième.", "Tu sauves le chat et deux habitants. Les voisins pleurent d'admiration.", "Tu t'en sors avec une brûlure légère mais le chat t'a griffé.", "Foncer sans équipement"],
    ["Une inondation s'abat sur la ville. Les rues deviennent des canaux, les voitures flottent, un canard défile avec dignité.", "Tu organises les secours avec brio, la ville te remercie.", "Une erreur de manœuvre met le camion en panne.", "Prendre un raccourci par un tunnel"],
  ],
  militaire: [
    ["Un exercice de nuit en pleine forêt. Il pleut des cordes, la boussole indique le sud-ouest alors qu'on cherche le nord et le sergent chante pour se motiver.", "Tu guides le groupe jusqu'à l'objectif. Le colonel te félicite.", "Tu tournes en rond pendant six heures. Ambiance glaciale.", "Prendre un chemin interdit"],
    ["Une mission humanitaire à l'étranger te demande de distribuer des vivres. La foule est nombreuse, la chaleur écrasante.", "Tu réussis ta mission et reçois une médaille.", "Une erreur de logistique provoque un retard fâcheux.", "Improviser sans ordre"],
  ],
  astronaute: [
    ["Compte à rebours de la fusée. Dix, neuf, huit... Ton collègue a oublié ses chaussettes, le chef de mission les cherche à la radio.", "Le décollage est parfait, la Terre devient une bille bleue.", "Une alerte retarde le lancement de trois mois.", "Improviser une manœuvre"],
    ["En orbite, un câble se détache. Les voyants clignotent, un collègue panique poliment et Houston demande de ne pas toucher à rien.", "Tu répares avec sang-froid. La station est sauvée.", "Une fuite d'air force à une sortie d'urgence.", "Ignorer la procédure"],
  ],
  marin: [
    ["Une tempête s'abat sur le chalutier en pleine nuit. Les vagues font trois étages, le cuisinier chante pour se rassurer et les poissons semblent amusés.", "Tu tiens la barre et ramènes l'équipage au port.", "Une vague emporte une partie de la pêche.", "Couper à travers la tempête"],
    ["Ton filet remonte un objet étrange, couvert d'algues, qui ressemble à un coffre. Le capitaine se frotte les mains.", "Le coffre contient un vrai trésor, que tu partages avec l'équipage.", "Le coffre est vide. Il contient seulement une vieille chaussure.", "Garder le coffre pour toi"],
  ],
  artisan: [
    ["Une fuite d'eau noie la cuisine d'une cliente, à 22 h un dimanche. Elle te regarde comme un sauveur et t'offre un thé qui refroidit.", "Tu répares en vingt minutes. Elle te recommande à tout le quartier.", "Tu inondes aussi le voisin du dessous. Grosse facture.", "Facturer le triple"],
    ["Un chantier de rénovation te réserve une surprise sous le parquet. Une momie de chat, un coffre vide et un trou profond.", "Tu gères la surprise avec bonne humeur, le client est enchanté.", "Le trou s'agrandit, le budget aussi.", "Reboucher sans rien dire"],
  ],
  veto: [
    ["Une dame arrive en larmes avec un perroquet qui répète des insultes apprises auprès du voisin. Elle veut qu'on le soigne de ses « vilains mots ».", "Tu le calmes avec patience, la dame t'offre des chocolats.", "Le perroquet te mord le doigt et insulte ta mère.", "Prescrire une cure de silence"],
    ["Un fermier t'appelle en pleine nuit pour une vache qui met bas. Il pleut, la ferme est loin, le chien aboie dans la nuit.", "Un joli veau naît, le fermier pleure de joie.", "La vache te donne un coup de sabot mémorable.", "Appeler un confrère"],
  ],
  psy: [
    ["Un patient te confie un rêve étrange, avec un crocodile, une tarte et son ancien professeur de maths. Il attend une interprétation brillante.", "Ton analyse l'éclaire, il pleure de gratitude.", "Tu interprètes tout de travers, il quitte le cabinet vexé.", "Inventer une interprétation"],
    ["Un journaliste te demande ton avis sur un phénomène de société. Les caméras sont déjà là, la lumière est crue.", "Ton intervention marque les esprits et tu deviens un expert recherché.", "Une phrase mal comprise déclenche un scandale.", "Refuser de répondre"],
  ],
  pharmacien: [
    ["La pharmacie est pleine. Une vieille dame demande un médicament dont elle a oublié le nom, mais se souvient de la couleur de la boîte.", "Tu devines parfaitement. Elle te remercie et offre des bonbons.", "Tu te trompes de boîte. Heureusement, le médicament est inoffensif.", "Vendre autre chose"],
    ["Une grande chaîne ouvre une officine en face de la tienne et casse les prix avec des affiches fluorescentes.", "Tu fidélises ta clientèle grâce au conseil. Le quartier te reste fidèle.", "Tu perds la moitié de ta clientèle.", "Baisser les prix en dessous du coût"],
  ],
  dentiste: [
    ["Un patient terrifié refuse d'ouvrir la bouche. Il serre les poings, ferme les yeux et récite sa liste de courses.", "Tu le rassures, il en sort détendu, une dent plus propre.", "Il te mord le doigt. Une scène dont on parlera.", "Utiliser une méthode miracle"],
    ["Un confrère jaloux dépose une plainte fantaisiste contre ton cabinet. Un inspecteur arrive avec un carnet et un air méfiant.", "L'inspection se passe parfaitement, ta réputation grandit.", "Le dossier traîne et abîme ton image.", "Offrir un cadeau à l'inspecteur"],
  ],
  detective: [
    ["Une cliente te demande de suivre son mari. Tu le filatures pendant trois jours. Il va à la boulangerie, au parc, puis chez un clown.", "Tu découvres la vérité, la cliente éclate de rire en pleurant.", "Tu te fais repérer à cause de ton chapeau trop voyant.", "Cambrioler le bureau du suspect"],
    ["Une affaire de disparition de chat tourne au scandale de quartier. Trois voisins s'accusent mutuellement et l'un d'eux est un mime.", "Tu retrouves le chat et soudes le quartier.", "Le chat est introuvable, les accusations pleuvent.", "Accuser un innocent"],
  ],
  clerge: [
    ["Une cérémonie de mariage, un marié en retard, une mariée en larmes et une chorale qui chante une demi-heure de trop.", "Tu sauves la cérémonie avec humour. Les familles te remercient.", "Une phrase de travers déclenche un fou rire général.", "Raccourcir le sermon"],
    ["Un villageois te demande conseil pour un différend de clôture. L'affaire dure depuis trois générations.", "Tu réconcilies les deux familles autour d'un gâteau.", "Tu aggraves le litige sans le vouloir.", "Imposer ta volonté"],
  ],
  voyante: [
    ["Un client entre dans ta roulotte. Tu lui dis qu'il rencontrera l'amour. Il t'avoue qu'il est déjà marié depuis vingt ans.", "Tu rattrapes le coup avec une prédiction brillante. Il revient chaque semaine.", "Il te réclame un remboursement en hurlant.", "Prédire sa mort pour l'impressionner"],
    ["Un journaliste vient te défier en direct à la télévision. Tu dois deviner le contenu d'une boîte fermée.", "Tu devines juste par hasard. Tu deviens une star.", "La boîte contient une chaussette, tu dis une orange.", "Tricher grâce à un complice"],
  ],
  vtc: [
    ["Un client monte dans ta voiture à trois heures du matin et te raconte sa vie pendant 40 minutes. Tu apprends qu'il est un roi du pétrole.", "Il te laisse un pourboire digne d'un prince.", "Il vomit sur la banquette arrière.", "Rouler trop vite"],
    ["Une grève bloque la ville. Tout le monde veut une voiture, les prix s'envolent, tu croises un taxi en colère.", "Tu enchaînes les courses et fais ton meilleur mois.", "Tu te fais verbaliser et perds une journée.", "Doubler les tarifs"],
  ],
  explorateur: [
    ["Au fond d'une grotte, ta lampe frontale clignote. Une salle immense s'ouvre devant toi, avec des dessins étranges sur les murs.", "Tu découvres un site inédit, la presse accourt.", "Tu glisses dans une rivière souterraine et perds ton matériel.", "Explorer sans corde"],
    ["Une carte au trésor ancienne te mène sur une île déserte. Tu creuses, tu creuses, tu entends un cliquetis.", "Tu déterres un coffre rempli d'or.", "Tu déterres une boîte de conserve de 1974.", "Partir seul"],
  ],
  paysagiste: [
    ["Un client veut un jardin « zen mais festif », avec une fontaine, un labyrinthe, une piste de danse et trois nains de jardin.", "Le jardin est un chef-d'œuvre, la presse locale s'en empare.", "La fontaine inonde le voisin.", "Planter des fleurs au hasard"],
    ["Un orage détruit la moitié du parc municipal que tu as aménagé. Le maire est furieux, les enfants aussi.", "Tu replantes en un week-end avec une équipe de bénévoles.", "Le maire te rend responsable devant le conseil.", "Accuser la météo"],
  ],
  biblio: [
    ["Un lecteur te rend un livre avec trente ans de retard. Il tient à payer l'amende. Elle fait 3 650 €.", "Tu proposes un arrangement, il fait un don à la bibliothèque.", "Il réclame son argent en hurlant.", "Imposer l'amende"],
    ["Une nuit, un mystérieux livre apparaît dans les rayons. Aucune trace d'auteur, des pages blanches, et un parfum de violette.", "Le livre devient une légende locale, la bibliothèque est comble.", "Le livre disparaît aussi mystérieusement qu'il est venu.", "Le vendre à un collectionneur"],
  ],
  consultant: [
    ["Une grande entreprise t'engage pour « optimiser les synergies ». Tu ne sais pas ce que ça veut dire, mais tu dis oui avec assurance.", "Ton rapport impressionne la direction, la mission est prolongée.", "Ton rapport est truffé d'erreurs, la mission s'arrête.", "Copier le rapport d'un concurrent"],
    ["Un client te demande un diaporama en 12 heures. Il en veut 87 pages, avec des animations, de la musique et un graphique qui bouge.", "Tu livres à l'heure, la direction applaudit.", "Le fichier plante en pleine présentation.", "Tout faire faire par un stagiaire"],
  ],
};

Object.keys(SPEC).forEach((tr) => {
  const T = R.TRACKS[tr];
  if (!T) throw new Error("métier inconnu " + tr);
  SPEC[tr].forEach((spec, i) => {
    const [intro, win, lose, shortcut] = spec;
    const tags = ["travail"]; if (T.mature || T.illicit) tags.push("mature");
    ev("pro_" + tr + "_" + (i + 1), {
      ages: [T.age, T.maxAge || 64], tags, ic: T.ic + "💼", w: 5, need: { job: tr }, once: false, cool: 3,
      t: intro,
      c: [
        C("Foncer, c'est le moment de briller", "🚀", [O(0.5, win, { perf: 9, ambition: 2, repute: 3, bonheur: 4, argent: Math.round(T.levels[0][1] * 0.08), exp: 1 }), O(0.5, lose, { perf: -7, bonheur: -3, sante: T.danger ? -3 : -1, repute: -2 })], { risk: 1 }),
        D("Jouer la prudence", "🛡️", "Tu fais ton travail sans éclat. Rien de grave, rien de glorieux.", { prudent: 2, perf: 1 }),
        C(shortcut, "🥷", [O(0.45, "Le raccourci fonctionne et personne n'y voit rien.", { perf: 5, honnete: -2, creatif: 1 }), O(0.55, "Le raccourci te revient en pleine figure.", { perf: -8, honnete: -2, repute: -3 })], { risk: 1 }),
      ],
    });
  });
});

// Un petit mot d'ambiance pour chaque métier
const FL = {
  foot: ["Un enfant te réclame un autographe sur son ballon dégonflé.", "Ton coiffeur te demande une photo dédicacée pour la vitrine."],
  tennis: ["Une balle perdue atterrit sur un spectateur, il applaudit."],
  rugby: ["Après le match, tu dégustes la plus grande assiette de pâtes du monde."],
  cyclisme: ["Tu croises un troupeau de vaches sur la route. L'une d'elles te dépasse."],
  boxe: ["Ton nez a changé de forme. Ton entraîneur dit que ça te va bien."],
  f1: ["Ton casque a un autocollant de ta grand-mère. Elle est fière."],
  ski: ["Une marmotte te regarde passer, impressionnée ou moqueuse."],
  natation: ["Tu passes cinq heures dans l'eau. Tes doigts ressemblent à des pruneaux."],
  esport: ["Ton chat a gagné une partie à ta place. Il réclame des croquettes."],
  danse: ["Tes pointes sont mortes. Une nouvelle paire est arrivée."],
  coach: ["Un client te remercie avec une boîte de chocolats. Tu hésites."],
  chanteur: ["Un fan chante ta chanson sous ta fenêtre. Faux, mais avec le cœur."],
  dj: ["Ta clé USB s'est retrouvée dans la lessive. Elle a survécu."],
  cinema: ["Un figurant te reconnaît dans la rue et t'offre un café."],
  humour: ["Une blague de ta mamie t'inspire un sketch entier."],
  mannequin: ["Un styliste te demande de porter une robe en spaghettis. Ça tombe, littéralement."],
  createur: ["Ton chat bat tous tes records de vues. Il demande un cachet."],
  photo: ["Un lion de zoo a refusé de poser. Tu as photographié sa queue."],
  peintre: ["Un petit-neveu dessine une œuvre à côté de la tienne. Le critique préfère la sienne."],
  gamedev: ["Un joueur t'écrit pour te dire que ton bug l'a rendu heureux."],
  mode: ["Un fil rebelle a transformé ta robe en nappe. Elle a fait sensation."],
  tatoueur: ["Un client t'apporte son dessin, fait par sa grand-mère. Il est étonnant."],
  coiffeur: ["Un client dort pendant tout le shampoing et ronfle au séchage."],
  patisserie: ["Un client a commandé un gâteau en forme de pigeon. Il est splendide."],
  cabaret: ["Une plume s'est coincée dans l'aspirateur. Le cabaret a eu un petit rire."],
  adulte: ["Ton compte fait un petit bond. Ta comptable fait un grand sourire."],
  casino: ["Un client perd tout et te remercie. Personne ne comprend."],
  nuit: ["Un inconnu danse sur le comptoir depuis une heure et demie."],
  hacker: ["Tu retrouves le mot de passe de ta tante. Elle utilisait « 1234 ».", "Un pare-feu t'a envoyé un message, il te demande de partir poliment."],
  pompier: ["Un chat est descendu tout seul de l'arbre. Tu as pris la photo quand même."],
  militaire: ["Une botte égarée a refait surface. Elle n'était pas de ta pointure."],
  astronaute: ["Tu mets quatre minutes à boire un café en apesanteur. Il était froid."],
  marin: ["Une mouette a volé ton sandwich avec une précision militaire."],
  artisan: ["Un client te donne des tomates de son jardin. Elles sont magnifiques."],
  veto: ["Un chiot t'a léché la figure pendant l'examen. Il a un bon diagnostic."],
  psy: ["Un patient t'offre un livre. Il parle de lui-même, longuement."],
  pharmacien: ["Un client demande une boîte de sourires. Tu proposes du chocolat."],
  dentiste: ["Une enfant te fait un dessin avec des dents pleines de couleurs."],
  detective: ["Ton chapeau mou est sorti d'une soirée en lambeaux. Il a vu des choses."],
  clerge: ["Un enfant de chœur renverse tout le vin de messe. Il te regarde, terrorisé."],
  voyante: ["Tu as prédit de la pluie. Il pleut. Tu es impressionné{|e}."],
  vtc: ["Un client chante à tue-tête sur la banquette arrière."],
  explorateur: ["Une chauve-souris a élu domicile dans ton sac à dos."],
  paysagiste: ["Un nain de jardin a disparu pendant la nuit. L'enquête est ouverte."],
  biblio: ["Un lecteur demande un livre qui n'existe pas. Tu l'écris pour lui."],
  consultant: ["Tu as dit « synergie » douze fois en une réunion. Record personnel."],
};
Object.keys(FL).forEach((tr) => FL[tr].forEach((t) => flash(t, { bonheur: 1 }, { ages: [R.TRACKS[tr].age, R.TRACKS[tr].maxAge || 64], need: { job: tr } })));

}

// ===== 82_vocations.js =====
{
// Les grandes occasions qui lancent une carrière hors du commun
const { ev, flash, O, C, D } = require("../kit");
const R = require("../rules");

// [id, métier, âges, conditions, introduction, acceptation, refus]
const ENTRY = [
  ["vocation_foot", "foot", [15, 19], { stat: { sport: [58, null] }, nojob: true }, "Un recruteur de centre de formation observe tes dribbles dans le tournoi du quartier. Il te tend sa carte, avec un sourire large comme un but ouvert.", "Tu rejoins le centre de formation. Les vestiaires sentent la liniment et le rêve.", "Tu préfères finir tes études. Le recruteur hausse les épaules, tu gardes ton ballon."],
  ["vocation_tennis", "tennis", [14, 20], { stat: { sport: [55, null] }, nojob: true }, "Une ancienne championne, devenue entraîneuse, te voit frapper des balles contre un mur. Elle propose de te prendre sous son aile.", "Tu t'entraînes six heures par jour. Ton coup droit devient redoutable.", "Tu refuses poliment. Le tennis restera un hobby."],
  ["vocation_rugby", "rugby", [16, 22], { stat: { sport: [58, null] }, nojob: true }, "Après un tournoi de rugby scolaire où tu as plaqué tout le monde, un club régional te propose un contrat espoir.", "Tu signes, les pâtes se multiplient dans ton assiette.", "Tu déclines, les genoux te remercient."],
  ["vocation_cyclisme", "cyclisme", [16, 24], { stat: { sport: [60, null] }, nojob: true }, "Une course de village te voit grimper la côte comme un cabri. Un directeur sportif te regarde avec des yeux brillants.", "Tu rejoins une équipe de jeunes coureurs.", "Tu remontes dans ta voiture, le vélo restera un plaisir."],
  ["vocation_boxe", "boxe", [16, 26], { stat: { sport: [58, null] }, tr: { courage: [55, null] }, nojob: true }, "Dans la salle de boxe du quartier, un vieil entraîneur te remarque. « T'as des poings en or, petit » dit-il en mâchant un cure-dent.", "Tu enfiles les gants. Le premier combat arrive vite.", "Tu retournes à ta vie. Les poings en or sont rangés."],
  ["vocation_f1", "f1", [15, 22], { tr: { courage: [60, null] }, nojob: true, money: [2000, null] }, "Un copain t'emmène sur une piste de karting. Tu bats tous les records. Un ancien pilote te propose d'entrer dans une filière de formation.", "Tu fonces. Les week-ends sont désormais des courses.", "Tu gardes ton casque en souvenir et ton permis en poche."],
  ["vocation_ski", "ski", [14, 22], { stat: { sport: [58, null] }, nojob: true }, "Pendant un stage d'hiver, un entraîneur te filme descendre une piste noire en chantant. Il envoie la vidéo à la fédération.", "Tu entres dans l'équipe régionale. La neige devient ton bureau.", "Tu préfères rester sur les pistes vertes, le chocolat chaud t'attend."],
  ["vocation_natation", "natation", [14, 20], { stat: { sport: [58, null] }, nojob: true }, "Au bord de la piscine municipale, une entraîneuse chronomètre ta dernière longueur. Elle regarde sa montre, la secoue, la regarde à nouveau.", "Tu rejoins un club de haut niveau. Les réveils sont à cinq heures.", "Tu restes un nageur du dimanche, ravi{|e}."],
  ["vocation_esport", "esport", [14, 24], { stat: { intel: [52, null] }, nojob: true }, "Tu domines un petit tournoi en ligne, sans bouger de ta chaise. Le capitaine d'une équipe semi-professionnelle t'envoie un message plein de points d'exclamation.", "Tu intègres l'équipe. Tes pouces deviennent ton capital.", "Tu refuses, ta mère est soulagée."],
  ["vocation_danse", "danse", [13, 20], { stat: { sport: [55, null] }, nojob: true }, "Lors d'un gala de fin d'année, une directrice de compagnie te remarque. Elle te laisse sa carte avec un bouquet d'éloges.", "Tu rejoins une compagnie. Les pointes saignent, les sourires brillent.", "Tu gardes la danse pour les soirées. Elle te sourit encore."],
  ["vocation_chanteur", "chanteur", [15, 35], { tr: { creatif: [55, null] }, nojob: true }, "Un casting télévisé passe dans ta ville. Tu chantes sous la douche depuis dix ans. Tes amis te traînent jusqu'à la file d'attente.", "Tu passes l'audition, le jury est conquis. Te voilà chanteur ou chanteuse.", "Tu reprends le bus, ta chanson te suit toute la soirée."],
  ["vocation_dj", "dj", [16, 35], { tr: { creatif: [52, null] }, nojob: true }, "Le DJ d'une soirée tombe malade au dernier moment. On te pousse derrière les platines. Tu ne sais pas faire, mais tu fais.", "La soirée devient culte. On te propose des dates partout.", "Tu rends les platines avec soulagement."],
  ["vocation_cinema", "cinema", [16, 40], { stat: { charme: [58, null] }, nojob: true }, "Une équipe de tournage cherche des figurants dans ta ville. Tu te présentes en plaisantant. Le réalisateur te regarde longuement.", "Il te donne une réplique. Puis deux. Ta carrière est lancée.", "Tu rentres chez toi, un peu rêveur ou rêveuse."],
  ["vocation_humour", "humour", [16, 40], { stat: { charme: [55, null] }, tr: { sociable: [55, null] }, nojob: true }, "À une soirée, tu racontes une anecdote improbable. Tout le monde éclate de rire. Un ami organise une scène ouverte pour que tu récidives.", "Tu fais un carton. Un patron de club te propose une série de dates.", "Tu préfères rire entre amis."],
  ["vocation_mannequin", "mannequin", [15, 30], { stat: { charme: [62, null] }, nojob: true }, "Dans un centre commercial, une agente de mannequins te tend sa carte. Elle te trouve « le regard de la saison ».", "Tu signes avec l'agence. Les premiers castings s'enchaînent.", "Tu rends la carte avec un sourire. Les podiums ne sont pas pour toi."],
  ["vocation_createur", "createur", [13, 40], { tr: { creatif: [50, null] }, nojob: true }, "Une vidéo de toi, faite pour rire, atteint 400 000 vues en une nuit. Ton téléphone vibre sans arrêt.", "Tu te lances à plein temps. Ta caméra devient ton gagne-pain.", "Tu restes anonyme. La vidéo disparaît dans l'oubli."],
  ["vocation_photo", "photo", [16, 45], { tr: { creatif: [55, null] }, nojob: true }, "Une de tes photos de pigeon remporte un concours. Un photographe professionnel te propose de devenir son assistant.", "Tu deviens son assistant. Les objectifs pèsent mais ton œil progresse.", "Tu gardes ton appareil pour les voyages."],
  ["vocation_peintre", "peintre", [16, 50], { tr: { creatif: [60, null] }, nojob: true }, "Une galerie aperçoit une de tes toiles dans un café. Le propriétaire veut en voir d'autres, vite.", "Tu exposes dix toiles. Deux sont vendues le soir même.", "Tu gardes tes toiles pour toi. Elles sont mieux dans ton grenier."],
  ["vocation_gamedev", "gamedev", [16, 40], { stat: { intel: [55, null] }, tr: { creatif: [52, null] }, nojob: true }, "Ton petit jeu bricolé dans ta chambre se retrouve sur un forum. Un studio t'écrit pour te proposer un essai.", "Tu rejoins le studio. Les nuits blanches commencent.", "Tu gardes ton jeu pour le plaisir."],
  ["vocation_mode", "mode", [16, 45], { tr: { creatif: [58, null] }, nojob: true }, "La robe que tu as cousue pour une amie se fait remarquer dans une soirée. Une styliste te glisse sa carte.", "Tu rejoins un atelier de couture. Les aiguilles te piquent mais ton goût s'affine.", "Tu continues à coudre pour tes proches."],
  ["vocation_tatoueur", "tatoueur", [18, 40], { tr: { creatif: [58, null] }, nojob: true }, "Tes dessins, griffonnés sur des nappes, font fureur chez tes amis. Un tatoueur te propose un apprentissage dans son salon.", "Tu entres dans le salon. L'encre devient ton quotidien.", "Tu gardes tes dessins sur le papier. La peau attendra."],
  ["vocation_coiffeur", "coiffeur", [16, 40], { stat: { charme: [50, null] }, nojob: true }, "Tu coupes les cheveux de tous tes amis, avec un talent douteux mais un enthousiasme sincère. Une coiffeuse du quartier te propose un apprentissage.", "Tu apprends le métier, les ciseaux deviennent tes meilleurs amis.", "Tu continues à faire des coupes pour rire."],
  ["vocation_patisserie", "patisserie", [16, 40], { tr: { creatif: [50, null] }, nojob: true }, "Tes gâteaux d'anniversaire font des ravages dans ton entourage. Un pâtissier réputé te propose un stage dans sa boutique.", "Tu intègres la pâtisserie. Les croissants, c'est pour demain, quatre heures.", "Tu restes un pâtissier amateur. Tout le monde en profite."],
  ["vocation_pompier", "pompier", [18, 30], { tr: { courage: [58, null] }, nojob: true }, "Un jour, tu aides à éteindre un feu de poubelle devant ta porte. Le capitaine des pompiers t'invite à rejoindre la caserne.", "Tu intègres la caserne. La sirène fait partie de ta vie.", "Tu laisses les sirènes aux autres."],
  ["vocation_militaire", "militaire", [18, 28], { tr: { courage: [55, null] }, nojob: true }, "Une journée défense et citoyenneté te donne envie d'essayer. Le recruteur sourit en tendant un formulaire.", "Tu t'engages. Tu apprends à plier ton lit au carré.", "Tu gardes tes cheveux longs. Le recruteur soupire."],
  ["vocation_astronaute", "astronaute", [26, 40], { edu: 5, stat: { intel: [65, null], sante: [65, null] }, nojob: true }, "Une agence spatiale recrute des candidats. Tu envoies un dossier sans y croire. Quelques mois plus tard, on t'appelle.", "Tu entres dans le programme. Tu apprends à manger en apesanteur.", "Tu restes sur Terre, le café est meilleur ici."],
  ["vocation_cabaret", "cabaret", [18, 36], { stat: { charme: [58, null] }, tr: { courage: [48, null] }, nojob: true, mature: true }, "Un ami te traîne dans un cabaret pour une soirée. Le patron te remarque et te propose un essai sur scène, avec un clin d'œil.", "Tu montes sur scène. La salle applaudit, ta famille ne sait rien.", "Tu rentres chez toi en riant, le costume t'était trop grand."],
  ["vocation_adulte", "adulte", [18, 40], { stat: { charme: [58, null] }, tr: { courage: [48, null] }, nojob: true, mature: true }, "Un ami te parle d'une plateforme d'abonnements pour adultes. Les revenus de certains font tourner la tête. Tu hésites longuement devant ton écran.", "Tu te lances sur la plateforme. Tes premiers abonnés arrivent, ton secret aussi.", "Tu fermes l'onglet. Tu retournes à ta vie, un peu rêveur ou rêveuse."],
  ["vocation_casino", "casino", [18, 45], { stat: { intel: [52, null] }, nojob: true, mature: true }, "Tu gagnes une grosse somme au poker lors d'un soir de chance. Le directeur du casino t'observe et te propose un poste.", "Tu rejoins le casino. Les jetons tournent, les sourires aussi.", "Tu quittes le casino, ton gain bien rangé."],
  ["vocation_nuit", "nuit", [18, 40], { stat: { charme: [50, null] }, nojob: true, mature: true }, "Un bar du centre-ville cherche un remplaçant en urgence. Tu connais le menu, tu connais les clients, tu acceptes en deux minutes.", "Tu t'installes derrière le comptoir. La nuit t'appartient.", "Tu rentres te coucher, un peu soulagé{|e}."],
  ["vocation_hacker", "hacker", [16, 40], { stat: { intel: [62, null] }, tr: { honnete: [null, 55] }, nojob: true, mature: true }, "Tu trouves une faille dans le site de ton lycée, juste pour voir. Un inconnu te contacte en ligne. Il te félicite et te propose un « travail ».", "Tu entres dans un petit milieu de pirates. L'adrénaline monte.", "Tu patches la faille et tu préviens l'administration. Un héros discret."],
  ["vocation_marin", "marin", [16, 30], { stat: { sport: [50, null] }, nojob: true }, "Pendant les vacances au bord de la mer, un patron de chalutier te propose une saison. Il dit que tu as « le pied marin ».", "Tu montes à bord. La mer te berce, la mer te secoue.", "Tu retournes à terre, la tête dans les nuages."],
  ["vocation_explorateur", "explorateur", [20, 45], { tr: { courage: [58, null] }, nojob: true }, "Un vieil explorateur te lègue sa vieille carte à la mort de ton oncle. Elle montre une grotte que personne n'a encore explorée.", "Tu pars, sac sur le dos. Ton premier voyage commence.", "Tu ranges la carte dans un tiroir. Elle t'attend peut-être encore."],
  ["vocation_detective", "detective", [20, 55], { stat: { intel: [55, null] }, nojob: true }, "Une voisine te supplie de retrouver son chat. Tu le retrouves en quarante minutes. Elle te propose un chèque et de t'appeler « monsieur le détective ».", "Tu ouvres une petite agence. Ton chapeau mou est de rigueur.", "Tu laisses le chat à son bonheur et tes pantoufles à tes pieds."],
  ["vocation_voyante", "voyante", [18, 60], { stat: { charme: [50, null] }, nojob: true }, "Une prédiction faite en plaisantant se réalise le lendemain. Le voisin te regarde avec une admiration inquiétante. Il revient avec ses amis.", "Tu t'installes avec une boule de cristal et un bon sens du spectacle.", "Tu avoues que c'était un coup de chance. Les gens se vexent un peu."],
];


// vocations de la vague 3, des métiers ordinaires qui se présentent aussi souvent que les carrières de vedette
ENTRY.push(
  ["vocation_plombier", "plombier", [16, 30], { stat: { sport: [45, null] }, nojob: true }, "Une canalisation explose chez ta voisine un dimanche matin. Tu fermes la vanne avant tout le monde. Le plombier du quartier te regarde et dit qu'il cherche un apprenti.", "Tu enfiles ta première salopette, un peu trop grande. Le métier ne manque jamais de travail.", "Tu laisses la clé à molette à son propriétaire. La voisine éponge toute seule."],
  ["vocation_electricien", "electricien", [16, 30], { stat: { intel: [48, null] }, nojob: true }, "Tu répares la guirlande de la fête du village que tout le monde croyait perdue. Un électricien du coin te propose de t'apprendre le métier.", "Tu pars en formation avec un tournevis dans la poche. Tu vérifies deux fois le disjoncteur.", "Tu laisses les fils où ils sont. Le village garde ses guirlandes éteintes."],
  ["vocation_menuisier", "menuisier", [16, 40], { tr: { creatif: [48, null] }, nojob: true }, "Tu fabriques une étagère bancale mais attachante pour ta chambre. Un menuisier la voit et te propose un stage dans son atelier.", "L'odeur du bois frais te suit désormais partout. Tu apprends à mesurer deux fois.", "Tu gardes l'étagère et tu y poses des livres. Elle tient, miraculeusement."],
  ["vocation_boulanger", "boulanger", [16, 40], { tr: { creatif: [45, null] }, nojob: true }, "Ton pain maison attire tout l'immeuble. Le boulanger du coin te propose de venir pétrir à quatre heures du matin.", "Tu te lèves avant le soleil. La première baguette que tu sors du four est de travers et délicieuse.", "Tu restes dormir. Le boulanger garde ton nom dans un coin de sa tête."],
  ["vocation_fleuriste", "fleuriste", [16, 45], { tr: { creatif: [45, null] }, nojob: true }, "Tu composes un bouquet pour l'anniversaire d'une amie avec ce que tu trouves dans le jardin. La fleuriste du coin te propose un petit contrat d'essai.", "Tu apprends les noms de cent fleurs. Ton nez devient une encyclopédie.", "Tu offres encore des bouquets de temps en temps. C'est déjà bien."],
  ["vocation_mecano", "mecano", [16, 35], { stat: { intel: [45, null] }, nojob: true }, "Tu fais redémarrer la voiture du voisin avec un trombone et beaucoup de confiance. Le patron du garage d'en face te propose un essai.", "Tu glisses sous ton premier moteur. Tes mains sentent l'huile pour toujours.", "Tu laisses la voiture au garage. Ton trombone se range dans un tiroir."],
  ["vocation_pecheur", "pecheur", [16, 40], { stat: { sport: [45, null] }, nojob: true }, "Un vieux patron pêcheur voit comment tu amarres un bateau. Il propose de t'embarquer une saison sur son chalutier.", "Tu pars avant l'aube. La mer te réveille mieux qu'un café.", "Tu restes sur le quai à regarder les bateaux. Les mouettes te saluent."],
  ["vocation_bijoutier", "bijoutier", [18, 45], { tr: { creatif: [50, null] }, nojob: true }, "Tu répares la bague de ta grand-mère avec une patience de moine. Un bijoutier le sait et te propose de passer à l'atelier.", "Tu apprends à sertir sous une loupe. Tes mains ne tremblent plus.", "La bague de ta grand-mère reste dans son écrin. Elle brille quand même."],
  ["vocation_guide_tourisme", "guide_tourisme", [18, 50], { tr: { sociable: [50, null] }, nojob: true }, "Tu racontes l'histoire du quartier à des touristes perdus. Ils t'applaudissent. Un office du tourisme te propose une saison.", "Tu apprends cent dates par cœur et dix blagues par visite.", "Tu laisses les touristes retrouver leur chemin. Ils te sourient de loin."],
  ["vocation_hotesse_air", "hotesse_air", [20, 35], { stat: { charme: [50, null] }, nojob: true }, "Pendant un retard d'avion, tu calmes toute une salle d'embarquement. Une cheffe de cabine te remet sa carte.", "Tu passes la formation avec brio. Ton premier vol sent le café et l'aventure.", "Tu restes au sol, un peu rêveur{|euse}. Les avions te survolent."],
  ["vocation_animateur", "animateur", [17, 28], { tr: { sociable: [48, null] }, nojob: true }, "Un ami t'embarque dans une colonie de vacances pour remplacer un animateur malade. Tu inventes un jeu de piste en dix minutes.", "Tu pars avec trente enfants et une guitare. La colonie ne t'oubliera jamais.", "Tu passes l'été à la maison. Les enfants cherchent encore leur chef de jeu."],
  ["vocation_aide_domicile", "aide_domicile", [18, 50], { tr: { bonte: [52, null] }, nojob: true }, "Tu aides une voisine âgée à faire ses courses chaque semaine. Une association te propose d'en faire un vrai métier.", "Tu entres dans des maisons où l'on t'attend. Chaque visite compte.", "Tu continues à aider ta voisine, sans contrat ni badge."],
  ["vocation_comptable", "comptable", [19, 45], { stat: { intel: [50, null] }, nojob: true }, "Tu retrouves une erreur de trois euros dans les comptes de ton club. Le trésorier t'embrasse presque, puis te propose un poste.", "Tu ranges les colonnes de chiffres comme d'autres rangent leurs livres.", "Tu laisses les chiffres aux autres. Le trésorier garde son erreur."],
  ["vocation_assistant_direction", "assistant_direction", [18, 45], { tr: { sociable: [48, null] }, nojob: true }, "Tu organises l'agenda de ton association comme un horloger. Un chef d'entreprise te propose de gérer le sien.", "Tu deviens le cerveau discret de la boîte. Personne ne sait où est le courrier sauf toi.", "Tu gardes ton agenda pour toi. Il est parfaitement rempli."],
  ["vocation_assureur", "assureur", [20, 45], { stat: { charme: [48, null] }, nojob: true }, "Un agent d'assurances te voit rassurer un voisin après un dégât des eaux. Il te propose de rejoindre son agence.", "Tu apprends que la prudence se vend très bien. Tu portes enfin une cravate avec fierté.", "Tu laisses les contrats aux autres. Ton voisin reste mal assuré."],
  ["vocation_organisateur_events", "organisateur_events", [19, 45], { tr: { sociable: [52, null] }, nojob: true }, "Tu organises le mariage d'une cousine sans qu'un détail déraille. Une agence d'événements te propose un contrat.", "Tu jongles entre traiteurs, fleuristes et DJ. Chaque fête est un petit miracle.", "Tu restes simple invité{|e}. Tu critiques le buffet avec élégance."],
  ["vocation_interprete", "interprete", [21, 50], { stat: { intel: [55, null] }, nojob: true }, "Tu traduis une dispute entre deux touristes avec tant de tact qu'ils finissent amis. Une agence de traduction te contacte.", "Tu passes d'une langue à l'autre sans effort. Les mots ont désormais plusieurs visages.", "Tu parles seulement avec ceux qui te comprennent. C'est déjà beaucoup."],
);
// les carrières de vedette se présentent moins souvent et demandent de vraies qualités
const FAMEW = new Set(["chanteur", "esport", "createur", "dj", "humour", "mannequin", "cinema", "photo", "peintre", "danse", "mode", "tatoueur"]);
const EXIGE = { chanteur: ["creatif", 62], esport: ["intel", 60], createur: ["creatif", 58], dj: ["creatif", 58] };
ENTRY.forEach(([id, track, ages, need, intro, accept, refuse]) => {
  const T = R.TRACKS[track];
  const tags = ["travail", "vocation"]; if (T.mature || T.illicit) tags.push("mature");
  ev(id, {
    trk: track, ages: [Math.max(16, ages[0]), ages[1]], tags, ic: T.ic + "🌟", w: FAMEW.has(track) ? 1 : 3, need: EXIGE[track] ? Object.assign({}, need, EXIGE[track][0] === "intel" ? { stat: { intel: [EXIGE[track][1], null] } } : { tr: Object.assign({}, need.tr, { [EXIGE[track][0]]: [EXIGE[track][1], null] }) }) : need, once: true,
    t: intro,
    c: [
      D("Dire oui, c'est ta chance", T.ic, accept, { job: track + ":0", bonheur: 5, ambition: 2, flag: "vocation_" + track }),
      D("Refuser poliment", "🙅", refuse, { bonheur: -1, prudent: 2 }),
      C("Négocier fort pour un meilleur départ", "💬", [
        O(0.45, "Ton aplomb impressionne. On te propose un meilleur contrat dès le départ.", { job: track + ":1", bonheur: 6, ambition: 3, flag: "vocation_" + track }),
        O(0.55, "Ton audace agace. La proposition est retirée.", { bonheur: -4, repute: -2 }),
      ], { risk: 1 }),
    ],
  });
});

}
}
