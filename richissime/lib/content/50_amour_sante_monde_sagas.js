// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 90_amour ----------
{
// Amour, couple, famille
const { ev, flash, O, C, D } = require("../kit");

ev("appli_rencontre", {
  ages: [18, 60], tags: ["amour"], ic: "📱💘", w: 6, need: { single: true }, who: { crush: { kind: "crush", fresh: true } },
  t: "Sur une application de rencontres, un profil te fait sourire. $crush aime les randonnées, les chats et les films en noir et blanc. Sa photo principale montre un poisson.",
  c: [
    C("Proposer un rendez-vous", "☕", [O(0.55, "Le rendez-vous est charmant. Vous vous reverrez, sans doute.", { bonheur: 6, charme: 1, rel: { crush: 20 }, becomes: { crush: "partner" } }), O(0.45, "Il n'a rien à voir avec la photo (c'était vraiment un poisson).", { bonheur: -1, courage: 1 })], { risk: 1 }),
    D("Passer à un autre profil", "👉", "L'infini des possibles t'étourdit.", { bonheur: 0 }),
    D("Discuter sans se voir", "💬", "Des semaines de messages. Le temps file.", { creatif: 1, bonheur: 2, rel: { crush: 6 } }),
  ],
});

ev("rendez_vous_catastrophe", {
  ages: [16, 65], tags: ["amour", "loufoque"], ic: "🍝😅", w: 5, who: { crush: "crush" },
  t: "Premier rendez-vous avec $crush au restaurant. Tu renverses un verre de vin, le serveur te confond avec un chanteur, et ta chaise cède sous toi.",
  c: [
    D("Rire de toi-même", "😂", "$crush éclate de rire à son tour. Une complicité naît.", { charme: 2, bonheur: 5, rel: { crush: 15 } }),
    D("Fuir aux toilettes", "🚽", "Tu te rafraîchis le visage et reviens avec dignité.", { bonheur: 0, rel: { crush: 3 } }),
    D("Changer de restaurant", "🏃", "Vous finissez au kebab du coin. C'est mieux.", { creatif: 2, bonheur: 4, rel: { crush: 10 } }),
  ],
});

ev("couple_vacances", {
  ages: [20, 80], tags: ["amour", "voyage"], ic: "🏝️💑", w: 5, need: { partner: true }, who: { conjoint: "partner" },
  t: "Toi et $conjoint prévoyez des vacances à deux. Les plages, les restos et les souvenirs vous attendent. Il faut quand même choisir entre la montagne et la mer.",
  c: [
    D("Partir à la mer", "🏖️", "Le soleil, le sable, un amour fort. Vous rentrez bronzés.", { bonheur: 7, rel: { conjoint: 10 }, argent: -1200 }, { cost: 1200 }),
    D("Choisir la montagne", "⛰️", "Randonnées, fondues, silence. Tout est calme.", { sport: 3, bonheur: 6, rel: { conjoint: 8 }, argent: -900 }, { cost: 900 }),
    D("Rester à la maison", "🏡", "Vous faites des économies mais vous avez un peu de nostalgie.", { argent: 300, rel: { conjoint: -3 } }),
  ],
});

ev("dispute_couple", {
  ages: [20, 80], tags: ["amour"], ic: "😤💬", w: 5, need: { partner: true }, who: { conjoint: "partner" },
  t: "Une dispute éclate à propos de la vaisselle, du thermostat ou d'un souvenir mal raconté. Les mots prennent de la vitesse.",
  c: [
    D("S'excuser en premier", "🙏", "Un câlin et la paix revient.", { bonte: 2, bonheur: 2, rel: { conjoint: 8 } }),
    C("Camper sur tes positions", "🛑", [O(0.5, "Chacun reste dans son coin pendant deux jours, puis ça passe.", { rel: { conjoint: -6 }, bonheur: -3 }), O(0.5, "Ça s'envenime.", { rel: { conjoint: -15 }, bonheur: -5 })]),
    D("Proposer un dîner pour parler", "🍷", "La conversation désamorce tout.", { sociable: 1, rel: { conjoint: 10 }, argent: -60 }),
  ],
});

ev("surprise_anniversaire_couple", {
  ages: [20, 80], tags: ["amour"], ic: "🎁💕", w: 4, need: { partner: true }, who: { conjoint: "partner" },
  t: "L'anniversaire de $conjoint approche. Tu veux lui faire une surprise inoubliable. Ton portefeuille et ton imagination se battent en duel.",
  c: [
    D("Organiser une soirée secrète", "🎉", "Les amis surgissent derrière le canapé. $conjoint est aux anges.", { rel: { conjoint: 15 }, bonheur: 6, argent: -300 }),
    D("Offrir un voyage", "✈️", "Un week-end dans un endroit de rêve.", { rel: { conjoint: 18 }, bonheur: 7, argent: -1200 }, { cost: 1200 }),
    D("Oublier la date", "🫣", "Catastrophe.", { rel: { conjoint: -15 }, bonheur: -4, charme: -1 }),
  ],
});

ev("conjoint_chomage", {
  ages: [25, 60], tags: ["amour", "argent"], ic: "📉💑", w: 3, need: { partner: true }, who: { conjoint: "partner" },
  t: "$conjoint perd son emploi. L'ambiance à la maison est tendue, les factures s'empilent, et les sourires sont plus rares.",
  c: [
    D("Le soutenir", "🤗", "Vous serrez les coudes. Il retrouve du travail quelques mois plus tard.", { bonte: 3, rel: { conjoint: 12 }, argent: -1500 }),
    D("Lui mettre la pression", "😠", "Chaque mot est un piment. Ça devient pesant.", { rel: { conjoint: -12 }, bonheur: -4 }),
    D("Prendre un second job", "🛠️", "Tu couvres les charges, en y laissant du sommeil.", { argent: 2500, sante: -3, bonheur: -2, rel: { conjoint: 6 } }),
  ],
});

ev("conjoint_cadeau_fou", {
  ages: [22, 80], tags: ["amour", "loufoque"], ic: "🎁🐓", w: 3, need: { partner: true }, who: { conjoint: "partner" },
  t: "Pour fêter vos dix ans de relation, $conjoint t'offre une poule vivante nommée Brigitte. « Elle pond des œufs d'or », promet-il, un peu gêné.",
  c: [
    D("Accueillir Brigitte", "🐔", "Elle ne pond que des œufs ordinaires mais délicieux.", { bonheur: 5, creatif: 2, rel: { conjoint: 8 } }),
    C("Faire expertiser les œufs", "🥚", [O(0.15, "Surprise ! L'un des œufs a une coquille en or.", { item: "poule_or", bonheur: 8, creatif: 3 }), O(0.85, "Ce sont de très bons œufs.", { bonheur: 2 })]),
    D("La rendre discrètement", "🔄", "Brigitte part vivre à la ferme voisine.", { bonheur: -1, rel: { conjoint: -4 } }),
  ],
});

ev("parents_conflit", {
  ages: [20, 60], tags: ["famille"], ic: "👨‍👩‍👦😬", w: 5, need: { rel: "parent" }, who: { parent: "parent" },
  t: "$parent critique ta façon de vivre et te fait des remarques sur ton métier, ton logement et ta façon de plier le linge. Un déjeuner familial vire à l'orage.",
  c: [
    D("Encaisser en silence", "🤐", "Tu rentres épuisé{|e}, mais en paix.", { prudent: 2, bonheur: -2 }),
    C("Se disputer franchement", "🔥", [O(0.5, "Vous finissez par rire de vous-mêmes.", { courage: 2, rel: { parent: 6 }, bonheur: 2 }), O(0.5, "Vous ne vous parlez plus pendant des mois.", { courage: 1, rel: { parent: -18 }, bonheur: -4 })]),
    D("Changer de sujet avec humour", "😂", "Un rire sauve le repas.", { charme: 1, rel: { parent: 4 } }),
  ],
});

ev("parent_malade", {
  ages: [30, 70], tags: ["famille", "sante"], ic: "🏥👵", w: 4, need: { rel: "parent" }, who: { parent: "parent" },
  t: "$parent est hospitalisé{|e}. Les couloirs, l'odeur de désinfectant et les visites quotidiennes envahissent ton emploi du temps.",
  c: [
    D("Rester à son chevet", "🛏️", "Chaque jour, tu passes de longues heures. Sa guérison te comble.", { bonte: 4, rel: { parent: 15 }, bonheur: 1, sante: -2 }),
    D("Prendre en charge les frais", "💶", "Tu paies pour des soins de qualité.", { argent: -3000, bonte: 3, rel: { parent: 10 } }, { cost: 3000 }),
    D("Rendre visite à l'occasion", "🚪", "Tu viens quand tu peux. $parent comprend.", { rel: { parent: -3 }, bonheur: -1 }),
  ],
});

ev("parent_deces", {
  ages: [35, 80], tags: ["famille"], ic: "🕯️🌹", w: 3, need: { rel: "parent" }, who: { parent: "parent" },
  t: "$parent s'éteint à l'automne. La cérémonie est simple, la famille pleure, et un oncle raconte une anecdote qui fait rire tout le monde en pleurs.",
  c: [
    D("Faire un éloge", "🎤", "Ton discours est sincère. Tu sens une présence douce.", { kill: "parent", bonheur: -7, bonte: 2, creatif: 1, argent: 3000 }),
    D("Prendre ta part de l'héritage", "📜", "La famille se réunit chez le notaire.", { kill: "parent", bonheur: -6, argent: 12000 }),
    D("Rester au calme", "🌧️", "Tu t'isoles quelques jours, le chagrin est profond.", { kill: "parent", bonheur: -9, sante: -2 }),
  ],
});

ev("enfant_difficulte_ecole", {
  ages: [32, 50], tags: ["famille"], ic: "📚😟", w: 4, need: { rel: "child" }, who: { enfant: "child" },
  t: "$enfant rapporte un bulletin plein de rouge. L'enseignant parle de « dispersion » et d'« imagination débordante ». L'enfant rêve de devenir pirate.",
  c: [
    D("L'aider à réviser", "📘", "Un peu de patience, beaucoup de chocolat.", { bonte: 2, rel: { enfant: 8 }, bonheur: 1 }),
    D("Engager un professeur particulier", "🎓", "Les notes remontent. Ton compte en banque descend.", { argent: -1500, rel: { enfant: 4 } }, { cost: 1500 }),
    D("Le laisser rêver en paix", "🏴‍☠️", "Après tout, la vie est une aventure.", { bonheur: 2, rel: { enfant: 5 }, prudent: -1 }),
  ],
});

ev("enfant_reussite", {
  ages: [36, 70], tags: ["famille"], ic: "🎓🌟", w: 4, need: { rel: "child" }, who: { enfant: "child" },
  t: "$enfant te présente son diplôme, un grand sourire sur le visage. Tes yeux brillent, ta gorge se serre, ton appareil photo se déclenche tout seul.",
  c: [
    D("Faire une fête de famille", "🎊", "Tout le monde est là, fier et ému.", { bonheur: 8, argent: -300, rel: { enfant: 10 } }),
    D("Lui offrir un cadeau important", "🎁", "Une montre, un voyage. Il est ravi.", { argent: -1500, bonte: 3, rel: { enfant: 12 } }, { cost: 1500 }),
    D("Pleurer discrètement dans un mouchoir", "🥲", "Un moment simple et fort.", { bonheur: 6, rel: { enfant: 6 } }),
  ],
});

ev("enfant_ado_secret", {
  ages: [38, 55], tags: ["famille"], ic: "🤫👦", w: 3, need: { rel: "child" }, who: { enfant: "child" },
  t: "En rangeant sa chambre, tu tombes sur un carnet secret de $enfant. Il y écrit des poèmes, des dessins et une liste de tes défauts.",
  c: [
    D("Lire en cachette", "👀", "Tu apprends des choses touchantes et d'autres gênantes.", { honnete: -1, rel: { enfant: -4 }, bonheur: 1 }),
    D("Le remettre à sa place", "📘", "Tu respectes son intimité.", { honnete: 2, bonte: 1, rel: { enfant: 4 } }),
    D("En parler avec lui", "🗣️", "Il rougit puis se confie. Un bel échange.", { bonte: 2, rel: { enfant: 10 }, bonheur: 3 }),
  ],
});

ev("famille_reunion", {
  ages: [20, 90], tags: ["famille"], ic: "👨‍👩‍👧‍👦🍖", w: 5, once: false, cool: 4,
  t: "La grande réunion de famille a lieu chez une tante. Quarante convives, six générations, un gâteau gigantesque, et une dispute politique en préparation.",
  c: [
    D("Se faire tout petit", "🫥", "Tu manges ton gâteau et tu écoutes.", { prudent: 1, bonheur: 2 }),
    D("Animer la fête", "🎉", "Tu deviens la star du dessert.", { sociable: 3, charme: 2, bonheur: 5 }),
    C("Lancer le débat", "🔥", [O(0.5, "Tu fais rire tout le monde en provoquant gentiment.", { charme: 2, bonheur: 3 }), O(0.5, "Le débat dégénère, plusieurs personnes quittent la table.", { repute: -2, bonheur: -2 })], { risk: 1 }),
  ],
});

ev("coup_de_foudre_conjoint_secret", {
  ages: [30, 60], tags: ["amour"], ic: "🕵️❤️", w: 2, need: { partner: true }, who: { conjoint: "partner" },
  t: "$conjoint prépare quelque chose en cachette depuis des semaines. Des appels chuchotés, des cartons qui disparaissent, une odeur de gâteau au chocolat.",
  c: [
    D("Faire semblant de ne rien voir", "🙈", "La surprise est grandiose, tu joues très bien l'étonnement.", { bonheur: 6, rel: { conjoint: 10 } }),
    D("Mener l'enquête", "🔎", "Tu découvres le pot aux roses et gâches un peu la surprise.", { bonheur: 2, rel: { conjoint: -2 }, intel: 1 }),
  ],
});

ev("naissance_jumeaux", {
  ages: [26, 40], tags: ["famille", "loufoque"], ic: "👶👶", w: 2, need: { partner: true, kids: [0, 2] },
  t: "Le médecin annonce avec solennité qu'il y a deux battements de cœur. Des jumeaux ! La chambre du bébé va devoir devenir celle des bébés.",
  c: [
    D("Se préparer à toute vitesse", "🛒", "Deux berceaux, deux fois plus de couches. Le bonheur est double.", { born: 2, bonheur: 8, argent: -2500, sante: -3 }, { cost: 2500 }),
    D("Paniquer calmement", "😰", "Après une nuit blanche, tu acceptes joyeusement.", { born: 2, bonheur: 6, argent: -2000, sante: -3 }),
  ],
});

flash("Votre chat s'est endormi sur ta chaussure préférée. Tu le laisses faire.", { bonheur: 2 }, { need: { rel: "pet" } });
flash("Ton conjoint t'a laissé un petit mot doux sur le miroir.", { bonheur: 3 }, { need: { partner: true }, ages: [20, 90] });
flash("Un câlin de ton enfant, un matin brumeux. Le monde s'illumine.", { bonheur: 3 }, { need: { rel: "child" }, ages: [20, 70] });
flash("Votre couple gagne un concours de danse, au mariage d'un cousin.", { bonheur: 3, rel: { conjoint: 4 } }, { need: { partner: true }, ages: [20, 80], who: { conjoint: "partner" } });
flash("Ton petit frère te demande conseil sur ses amours. Tu es dépassé{|e}.", { bonheur: 1 }, { need: { rel: "sibling" }, ages: [18, 60] });
flash("Un ami d'enfance te fait signe, après vingt ans. Il a la même voix.", { bonheur: 2 }, { ages: [25, 80] });
}

// ---------- 95_sante_maladies ----------
{
// Santé et maladies
// (fichiers regroupés pour rester sous la limite de fichiers par dossier)

// ===== 95_sante.js =====
{
// Santé, accidents, frôlements de la mort
const { ev, flash, O, C, D } = require("../kit");

ev("grippe_costaud", {
  ages: [6, 90], tags: ["sante"], ic: "🤧🌡️", w: 6,
  t: "Une grippe monstrueuse te cloue au lit. Ton nez coule comme une fontaine, ta tête résonne comme un gong, et tu n'as plus de mouchoirs.",
  c: [
    D("Se reposer comme un moine", "🛏️", "Quelques jours de tisane, de plaid et de séries. Tu en ressors régénéré{|e}.", { sante: 1, bonheur: 1, perf: -1 }),
    C("Travailler malgré la fièvre", "💪", [O(0.5, "Tu passes entre les gouttes.", { courage: 2, perf: 3, sante: -2 }), O(0.5, "Tu contamines tout le bureau.", { sante: -4, repute: -2, perf: -2 })]),
    D("Prendre des médicaments miracles", "💊", "Cela soulage, un peu.", { argent: -30, sante: 0 }),
  ],
});

ev("accident_velo", {
  ages: [8, 75], tags: ["sante"], ic: "🚲💥", w: 4,
  t: "Un chat traverse, tu freines, le vélo glisse sur une flaque d'huile et tu atterris dans une haie d'épines. Spectacle assuré.",
  c: [
    D("Te relever, rire", "😅", "Quelques égratignures, un pantalon troué, un sourire.", { sante: -2, courage: 1, bonheur: 1 }),
    C("Aller aux urgences", "🏥", [O(0.7, "Rien de cassé. Quelques points de suture.", { sante: -1, argent: -120, prudent: 2 }), O(0.3, "Un poignet cassé, six semaines de plâtre.", { sante: -4, sport: -2, argent: -200 })]),
    D("Remonter et continuer", "🚴", "Têtu{|e} comme une mule, tu n'as que quelques bleus.", { sante: -2, courage: 2, sport: 1 }),
  ],
});

ev("accident_voiture", {
  ages: [18, 85], tags: ["sante"], ic: "🚗💥", w: 3, need: { asset: "voiture" },
  t: "Un carrefour, un feu orange, une voiture qui déboule. Le choc est violent mais tu t'en sors, sonné{|e}, avec la voiture en accordéon.",
  c: [
    D("Appeler les secours et l'assurance", "📞", "Tout se passe pour le mieux, à part la voiture.", { sante: -4, argent: -600, prudent: 2, loseItem: "voiture" }),
    C("Fuir le lieu de l'accident", "🏃", [O(0.5, "Personne ne t'a vu. Mais tu portes ce poids.", { honnete: -6, sante: -3, loseItem: "voiture" }), O(0.5, "Un témoin t'a identifié{|e}. La justice s'en mêle.", { honnete: -6, argent: -2500, record: 1, repute: -5, loseItem: "voiture" })], { risk: 2 }),
  ],
});

ev("dent_douleur", {
  ages: [10, 90], tags: ["sante"], ic: "🦷😖", w: 4,
  t: "Une dent te lance, un soir sans dentiste ouvert. Ton visage ressemble à un ballon de baudruche, et ta tisane au clou de girofle ne sert à rien.",
  c: [
    D("Aller chez le dentiste", "🦷", "Un petit soin, une longue facture.", { sante: 2, argent: -250 }),
    D("Serrer les dents", "😬", "Tu supportes. Jusqu'au prochain accès.", { sante: -2, courage: 1 }),
    C("Arracher soi-même", "🛠️", [O(0.2, "Miracle, la dent sort sans souci.", { courage: 4, sante: 0 }), O(0.8, "Infection, hôpital, grosse facture.", { sante: -5, argent: -600, bonheur: -3 })], { risk: 2 }),
  ],
});

ev("mauvais_dos", {
  ages: [28, 80], tags: ["sante"], ic: "🧱😩", w: 5,
  t: "Un matin, tu te penches pour attacher un lacet et ton dos se bloque. Plus un geste. Tu restes figé{|e} comme une statue de sel.",
  c: [
    D("Aller voir un kiné", "💆", "Séances, étirements et conseils. Tu retrouves ta souplesse.", { sante: 3, argent: -250, sport: 1 }),
    D("Prendre des anti-inflammatoires", "💊", "Le soulagement est rapide mais temporaire.", { sante: -1, argent: -20 }),
    D("Se mettre au yoga", "🧘", "Un changement de vie. Tu t'étires comme un chat.", { sante: 3, sport: 2, bonheur: 3, argent: -100 }),
  ],
});

ev("check_up_surprise", {
  ages: [40, 85], tags: ["sante"], ic: "🩺📊", w: 5, once: false, cool: 5,
  t: "Ton médecin te convoque pour un bilan de santé. Il tapote sur son clavier avec une moue étrange et te conseille un peu de repos et beaucoup de légumes.",
  c: [
    D("Suivre ses conseils", "🥦", "Tu mets de l'ordre dans tes habitudes.", { sante: 5, sport: 2, bonheur: 1 }),
    D("Ignorer l'avertissement", "🙉", "Tu continues comme avant. Pour l'instant.", { sante: -2, prudent: -1 }),
    C("Se faire un régime strict", "🥗", [O(0.6, "Tu perds du poids et gagnes en énergie.", { sante: 6, sport: 3, bonheur: -1 }), O(0.4, "Tu craques au bout de trois jours.", { sante: 0, bonheur: -1 })]),
  ],
});

ev("tabac_arret", {
  ages: [18, 80], tags: ["sante"], ic: "🚭💪", w: 5, need: { flag: "fumeur" },
  t: "Tu tousses de plus en plus, le médecin fronce les sourcils et ton conjoint sent la fumée à des kilomètres. Arrêter, c'est l'idée du moment.",
  c: [
    C("Arrêter net", "🛑", [O(0.5, "Tu y arrives ! Les poumons te remercient.", { unflag: "fumeur", sante: 6, courage: 3, bonheur: 2 }), O(0.5, "Tu craques au bout de deux semaines.", { courage: 1, bonheur: -2 })]),
    D("Passer à la cigarette électronique", "🔋", "Tu fumes d'un autre genre, l'odeur de barbe à papa.", { sante: 1, argent: -80 }),
    D("Continuer comme avant", "🚬", "Tu rationalises. Ta santé en prend un coup.", { sante: -4, bonheur: 0 }),
  ],
});

ev("intoxication_alimentaire", {
  ages: [6, 90], tags: ["sante", "loufoque"], ic: "🤢🍤", w: 4,
  t: "Ce petit restaurant de bord de route avait pourtant l'air accueillant. Mais ta soupe était « un peu spéciale ». Quelques heures plus tard, ton ventre devient une salle de concert.",
  c: [
    D("Boire de l'eau et dormir", "💧", "La nuit est longue, le matin plus doux.", { sante: -2, bonheur: -2 }),
    D("Aller aux urgences", "🏥", "On te met sous perfusion. Tu apprécies la télévision.", { sante: -1, argent: -120 }),
    D("Se plaindre à l'établissement", "📣", "Le restaurateur te rembourse en pleurant.", { argent: 40, honnete: 1, bonheur: 1 }),
  ],
});

ev("choc_cardiaque_alerte", {
  ages: [50, 90], tags: ["sante"], ic: "❤️⚡", w: 3, need: { stat: { sante: [null, 60] } },
  t: "Un jour, alors que tu gravis une simple marche, ta poitrine se serre. Tes mains tremblent et ton souffle se raccourcit. Le médecin parle d'un avertissement sérieux.",
  c: [
    D("Changer de mode de vie", "🌿", "Tu marches chaque jour, tu manges mieux, tu respires plus profondément.", { sante: 6, sport: 3, bonheur: 1, ambition: -1 }),
    C("Se faire opérer", "🏥", [O(0.85, "Une opération réussie. Tu repars avec un pontage et des conseils.", { sante: 6, argent: -500, bonheur: 2 }), O(0.15, "Complications sérieuses, mais tu te rétablis.", { sante: -4, argent: -800 })], { risk: 1 }),
    C("Ignorer et continuer", "🙈", [O(0.65, "Tu t'en tires, cette fois.", { sante: -4 }), O(0.35, "Le cœur ne fait plus d'efforts pour toi.", { die: "d'une crise cardiaque en pleine ascension de marche" })], { risk: 3 }),
  ],
});

ev("covid_style_pandemie", {
  ages: [10, 90], tags: ["sante"], ic: "😷🏠", w: 2,
  t: "Une épidémie fait tout fermer. Cafés, cinémas, bureaux, écoles. Les gens se parlent à deux mètres et se lavent les mains en chantant.",
  c: [
    D("Respecter scrupuleusement les gestes", "🧴", "Tu traverses la crise avec patience et du gel hydroalcoolique.", { prudent: 3, sante: 1, bonheur: -3 }),
    D("Profiter du temps pour créer", "🎨", "Pain au levain, peinture, ukulélé. Ton talent éclate.", { creatif: 4, bonheur: 2, intel: 1 }),
    C("Faire la fête en cachette", "🥳", [O(0.5, "Personne ne dit rien. Quelle soirée !", { bonheur: 5, honnete: -1 }), O(0.5, "Tu attrapes le virus. Il te cloue au lit.", { sante: -6, bonheur: -3, argent: -300 })], { risk: 1 }),
  ],
});

ev("sport_blessure", {
  ages: [14, 60], tags: ["sante", "sport"], ic: "🏃🩹", w: 4, need: { stat: { sport: [50, null] } },
  t: "Pendant un match endiablé, ton genou craque. Tu t'effondres sous les cris du public. L'arbitre siffle, la douleur aussi.",
  c: [
    D("Se faire opérer", "🏥", "Une longue rééducation, mais tu reviens plus fort.", { sante: -3, sport: -4, courage: 2, argent: -400 }),
    D("Se reposer et reprendre doucement", "🧊", "Quelques semaines de repos, de glace et de patience.", { sante: -1, sport: -1, prudent: 2 }),
    C("Reprendre tout de suite", "💥", [O(0.3, "Ça tient, tu es un héros.", { courage: 3, sport: 1, repute: 2 }), O(0.7, "Tu aggraves la blessure.", { sante: -5, sport: -5 })], { risk: 2 }),
  ],
});

ev("chute_escalier_mortelle", {
  ages: [60, 100], tags: ["sante"], ic: "🪜💀", w: 2, need: { stat: { sante: [null, 40] } },
  t: "Un escalier un peu raide, des pantoufles un peu lisses, un chat qui passe au mauvais moment. Tu glisses, tu cries, tu dégringoles.",
  c: [
    C("S'accrocher à la rampe", "🪝", [O(0.7, "Tu t'accroches de justesse. Frayeur mais pas de casse.", { courage: 2, sante: -2 }), O(0.3, "Tu ne parviens pas à te rattraper.", { die: "après une chute dans l'escalier, entouré de son chat" })], { risk: 3 }),
    D("Appeler à l'aide", "📞", "Les secours arrivent à temps. Tu t'en sors avec des bleus.", { sante: -4, bonheur: -2 }),
  ],
});

ev("mort_ridicule", {
  ages: [30, 90], tags: ["loufoque", "sante"], ic: "🤡⚰️", w: 1,
  t: "Tout allait pour le mieux jusqu'à ce qu'un pigeon, une peau de banane et un seau de peinture s'alignent d'un seul coup devant toi, tels des planètes cosmiques.",
  c: [
    C("Éviter les trois", "🤸", [O(0.9, "Tu esquives avec grâce. La foule applaudit.", { sport: 2, charme: 2, repute: 3 }), O(0.1, "Tu ne les évites pas tous.", { die: "d'un accident rarissime impliquant un pigeon, une banane et un seau de peinture" })], { risk: 3 }),
    D("Rester immobile", "🗿", "Les objets passent sans t'atteindre. Quelle chance.", { prudent: 2, bonheur: 1 }),
  ],
});

ev("noyade_evitee", {
  ages: [8, 80], tags: ["sante"], ic: "🌊🛟", w: 2,
  t: "Une vague plus haute que prévu te surprend en pleine baignade. Le courant t'entraîne au large, la plage rapetisse, les mouettes se moquent.",
  c: [
    C("Nager vers la côte", "🏊", [O(0.7, "Tu t'en sors à bout de forces, avec une leçon de prudence.", { sport: 2, courage: 3, sante: -2 }), O(0.3, "Tu t'épuises. Un maître nageur te repêche de justesse.", { sante: -5, bonheur: -2, repute: 1 })], { risk: 2 }),
    D("Appeler à l'aide et flotter", "🆘", "Un sauveteur arrive en bateau. Tu es touché{|e} par son courage.", { prudent: 3, sante: -1, bonheur: 1 }),
  ],
});

ev("fievre_inconnue", {
  ages: [6, 90], tags: ["sante"], ic: "🌡️🔬", w: 3, once: false, cool: 6,
  t: "Une fièvre étrange, rebelle et fantasque, te prend un lundi. Le médecin hésite entre dix diagnostics et en choisit un avec une moue.",
  c: [
    D("Suivre le traitement", "💊", "Au bout de dix jours, tout rentre dans l'ordre.", { sante: -2, argent: -80 }),
    C("Demander un deuxième avis", "🩺", [O(0.6, "Le deuxième médecin trouve la bonne piste.", { sante: 2, argent: -150 }), O(0.4, "Il en trouve une autre. Ça se complique.", { sante: -4, argent: -150 })]),
    D("Se soigner à la tisane", "🍵", "Ça marche à peu près.", { sante: -1, bonheur: 1 }),
  ],
});

flash("Tu éternues sept fois de suite sans pouvoir t'arrêter.", { bonheur: 0, sante: 0 });
flash("Un coup de soleil te donne une allure de homard cuit.", { sante: -1, bonheur: -1 }, { ages: [8, 70] });
flash("Tu fais ta première séance de sport de l'année. Tes jambes s'en souviennent.", { sport: 1, sante: 1, bonheur: 0 }, { ages: [16, 70] });
flash("Un rhume bénin te cloue au lit trois jours. Tu apprécies les soupes de ta voisine.", { sante: -1, bonheur: 1 });
flash("Ton médecin t'annonce que tes analyses sont parfaites. Tu fêtes ça avec un éclair au chocolat.", { sante: 1, bonheur: 2 }, { ages: [30, 90] });
flash("Un moustique t'a choisi{|e} comme repas principal. Tu comptes quarante piqûres.", { sante: -1, bonheur: -1 }, { ages: [8, 80] });
flash("Tu dors quatorze heures d'affilée. Le monde semble neuf.", { sante: 2, bonheur: 2 }, { ages: [14, 70] });
flash("Tu oublies ton parapluie et reviens trempé{|e}. Un thé, un plaid, tout va bien.", { sante: -1, bonheur: 1 });

}

// ===== 96_maladies.js =====
{
// Maladies, accidents graves et frôlements de la mort. Tout cela reste rare, mais cela peut arriver.
const { ev, flash, O, C, D } = require("../kit");

// ---------- Enfance et jeunesse ----------
ev("appendicite", {
  ages: [6, 35], tags: ["sante"], ic: "🤢🏥", w: 3,
  t: "Une douleur vrille ton ventre depuis ce matin. Tu te tords sur le lit, le front moite, et tu n'as plus faim du tout, ce qui est inquiétant.",
  c: [
    D("Appeler les secours tout de suite", "🚑", "Les médecins t'opèrent sans attendre. Une cicatrice et une histoire à raconter.", { sante: -2, argent: -150, prudent: 1 }),
    C("Attendre que ça passe", "🙈", [O(0.82, "La douleur finit par passer. Tu as de la chance.", { sante: -2 }), O(0.15, "Une opération d'urgence in extremis. Tu as eu très peur.", { sante: -6, argent: -400, prudent: 3 }), O(0.03, "L'appendice éclate. Il est trop tard.", { die: "d'une appendicite négligée" })], { risk: 3 }),
    D("Boire une tisane et prier", "🍵", "Tu gémis une nuit entière, puis tu consultes. Ouf.", { sante: -3, argent: -120 }),
  ],
});

ev("meningite_alerte", {
  ages: [6, 30], tags: ["sante"], ic: "🌡️😵", w: 1,
  t: "Une fièvre brutale, une nuque raide, une migraine qui t'écrase le front. Tu n'arrives plus à regarder la lumière. Ton entourage s'agite.",
  c: [
    D("Aller aux urgences immédiatement", "🚑", "Un diagnostic rapide, un traitement puissant. Tu restes une semaine à l'hôpital mais tu t'en sors.", { sante: -5, argent: -200, prudent: 2, bonheur: -2 }),
    C("Dormir, ça ira mieux demain", "😴", [O(0.6, "Le lendemain, ta famille t'emmène de force à l'hôpital. Il était temps.", { sante: -8, argent: -400, prudent: 3 }), O(0.4, "Trop tard. La maladie a gagné.", { die: "d'une méningite foudroyante" })], { risk: 3 }),
  ],
});

ev("leucemie_enfant", {
  ages: [6, 17], tags: ["sante"], ic: "🩸🏥", w: 0.4,
  t: "Une grande fatigue, des bleus inexpliqués, et le médecin qui fronce les sourcils devant les résultats. Les mots sont lourds, mais l'hôpital pour enfants est plein de couleurs et de courage.",
  c: [
    C("Se battre de toutes tes forces", "🦁", [O(0.88, "Des mois de traitement, de dessins collés aux murs et de visites. La rémission arrive.", { sante: -10, courage: 6, bonheur: -3, flag: "survivant" , later: { id: "apres_maladie", in: 1 } }), O(0.12, "Le traitement ne suffit pas. Tu laisses derrière toi des amis qui n'oublieront jamais ton sourire.", { die: "d'une maladie rare du sang, entouré des siens" })], { risk: 3 }),
    D("Te reposer sur ta famille", "🧸", "Ta famille ne te quitte plus, ses bras te tiennent chaud. Le traitement avance bien.", { sante: -8, bonheur: -1, bonte: 3, flag: "survivant", later: { id: "apres_maladie", in: 1 } }),
  ],
});

ev("apres_maladie", {
  chainOnly: true, tags: ["sante"], ic: "🌈💪",
  t: "Tu as survécu à plus fort que toi. Le monde te paraît plus beau et chaque petit plaisir a le goût d'une victoire.",
  c: [
    D("Vivre à fond", "🎉", "Tu savoures chaque instant et chaque rire.", { bonheur: 8, courage: 3, sociable: 2 }),
    D("Aider les autres malades", "🤲", "Tu deviens bénévole. Tu apprends que la gentillesse soigne aussi.", { bonte: 5, repute: 5, bonheur: 4 }),
    D("Devenir plus prudent", "🛡️", "Tu fais attention à tout. Parfois trop.", { prudent: 5, sante: 2 }),
  ],
});

ev("allergie_choc", {
  ages: [6, 70], tags: ["sante"], ic: "🥜😮‍💨", w: 2,
  t: "Une bouchée d'un gâteau inconnu, et ta gorge se serre. Ton visage gonfle, les yeux piquent. L'étiquette mentionnait « traces de fruits à coque ». Tu l'as lue trop tard.",
  c: [
    D("Utiliser le stylo d'adrénaline", "💉", "Tu as le réflexe qui sauve. L'hôpital te garde une nuit.", { sante: -3, prudent: 3, argent: -100 }),
    C("Attendre que ça passe", "⏳", [O(0.7, "Ça se calme, par miracle, avec de grandes frayeurs.", { sante: -5, prudent: 2 }), O(0.3, "Une réaction fatale. Les secours arrivent trop tard.", { die: "d'un choc allergique après une bouchée de gâteau" })], { risk: 3 }),
  ],
});

ev("noyade_frole", {
  ages: [7, 55], tags: ["sante"], ic: "🌊😱", w: 1.5,
  t: "Un courant de baïne t'emporte à vingt mètres du bord. Les vagues te giflent. Tu entends au loin le maître-nageur siffler, puis crier, puis courir.",
  c: [
    C("Nager en travers du courant", "🏊", [O(0.9, "Tu t'extrais, épuisé{|e} mais vivant{|e}. Tu ne te baigneras plus jamais seul{|e}.", { sante: -2, courage: 3, prudent: 3, sport: 1 }), O(0.1, "Les forces te lâchent. Les secours arrivent trop tard.", { die: "noyé{|e} lors d'une baignade imprudente" })], { risk: 3 }),
    D("Rester calme et faire la planche", "🛟", "Tu attends. Le maître-nageur te sort de l'eau. Quelle belle leçon d'humilité.", { sante: -1, prudent: 3, repute: 1 }),
    D("Appeler à l'aide à pleins poumons", "📣", "Les secours arrivent vite. Tu es sauvé{|e}.", { sante: -1, bonheur: -1, prudent: 2 }),
  ],
});

ev("foudre_rarissime", {
  ages: [10, 85], tags: ["sante", "loufoque"], ic: "⛈️⚡", w: 0.3,
  t: "Un orage éclate en pleine randonnée. Un éclair frappe un arbre à dix mètres de toi, la terre tremble, tes cheveux se dressent sur ta tête.",
  c: [
    D("Courir te mettre à l'abri", "🏃", "Tu t'abrites dans une grange. Ton cœur bat à cent à l'heure et tu ris nerveusement.", { courage: 2, prudent: 2, bonheur: 1 }),
    C("Rester sous l'arbre le plus proche", "🌳", [O(0.8, "Rien ne se passe. Tu as eu un peu trop de chance.", { courage: 1 }), O(0.2, "Le ciel te frappe. C'est un accident rarissime.", { die: "foudroyé{|e} par un éclair en pleine randonnée" })], { risk: 3 }),
  ],
});

ev("intoxication_alim", {
  ages: [6, 90], tags: ["sante"], ic: "🤮🍣", w: 3,
  t: "Un sushi oublié sur un comptoir, une mayonnaise douteuse ou une huître qui avait l'air un peu triste. Ton ventre fait des bruits d'orage.",
  c: [
    D("Boire beaucoup d'eau et dormir", "💧", "Une nuit éprouvante, mais tu t'en sors.", { sante: -2, prudent: 1 }),
    D("Consulter un médecin", "🩺", "Un diagnostic rapide et un traitement efficace.", { sante: -1, argent: -60 }),
    D("Manger encore pour tester", "🍕", "Mauvaise idée. Deux jours de plus à haïr tes choix.", { sante: -4, bonheur: -2 }),
  ],
});

ev("asthme_decouverte", {
  ages: [6, 40], tags: ["sante"], ic: "🌬️😮‍💨", w: 2, need: { noflag: "asthme" },
  t: "À chaque effort, ton souffle siffle comme une bouilloire. Un médecin te fait respirer dans un tube et hoche la tête avec gravité. C'est de l'asthme.",
  c: [
    D("Suivre le traitement", "💊", "Un inhalateur devient ton compagnon de route. La vie reprend son cours.", { sante: 1, prudent: 2, flag: "asthme" }),
    D("Faire du sport malgré tout", "🏃", "Tu apprends à gérer ton souffle. Ça prend du temps.", { sport: 2, courage: 2, sante: -1, flag: "asthme" }),
  ],
});

ev("diabete_decouverte", {
  ages: [8, 70], tags: ["sante"], ic: "🩸🍬", w: 1, need: { noflag: "diabete" },
  t: "Une soif intense, des envies pressantes, une fatigue qui te colle au dos. Les analyses sont claires. Le diabète vient de rentrer dans ta vie.",
  c: [
    D("Apprendre à te soigner sérieusement", "📓", "Tu deviens un expert de ta propre santé. Une discipline nouvelle s'installe.", { prudent: 4, sante: 1, argent: -200, flag: "diabete" }),
    C("Faire semblant de ne rien avoir", "🙈", [O(0.6, "Tu t'en sors malgré tout, mais les années seront plus dures.", { sante: -5, flag: "diabete" }), O(0.4, "Une complication grave te cloue à l'hôpital.", { sante: -12, argent: -800, flag: "diabete" })], { risk: 2 }),
  ],
});

// ---------- Santé mentale et addictions ----------
ev("burn_out", {
  ages: [24, 62], tags: ["sante", "travail"], ic: "🪫😶", w: 3, need: { job: true, stat: { bonheur: [null, 66] } },
  t: "Un matin, ton corps refuse de se lever. Tu fixes l'écran sans rien voir. Le mail suivant te donne envie de pleurer. Tu es à bout de forces.",
  c: [
    D("Prendre un long congé", "🏖️", "Tu t'arrêtes six mois. Doucement, la couleur revient dans tes journées.", { sante: 6, bonheur: 6, perf: -6, argent: -2000, ambition: -2 }),
    C("Serrer les dents et continuer", "💪", [O(0.5, "Tu tiens bon. Mais tu n'es plus le ou la même.", { sante: -5, bonheur: -4, perf: -2 }), O(0.5, "Tu t'effondres en pleine réunion. Hospitalisation et arrêt long.", { sante: -10, bonheur: -8, perf: -10, argent: -1500 })], { risk: 2 }),
    D("Démissionner et changer de vie", "🚪", "Tu claques la porte. L'avenir est flou mais tu respires.", { quit: true, bonheur: 6, sante: 4 }),
    D("Parler à un psychologue", "🛋️", "Une série de séances t'aide à poser des limites.", { argent: -400, sante: 4, bonheur: 5, prudent: 2 }),
  ],
});

ev("coup_de_blues", {
  ages: [14, 85], tags: ["sante"], ic: "🌧️🫥", w: 3, need: { stat: { bonheur: [null, 62] } },
  t: "Les journées se ressemblent, grises et lentes. Rien ne te donne envie, pas même ton plat préféré. Une voix dans ta tête répète que ça n'ira pas mieux.",
  c: [
    D("En parler à quelqu'un de proche", "🫂", "Une longue discussion, un thé tiède, et une promesse de se revoir bientôt. Ça aide plus que tu ne l'aurais cru.", { bonheur: 6, sociable: 2, bonte: 1 }),
    D("Consulter un professionnel", "🛋️", "Tu avances pas à pas. Le chemin est long mais tu le prends.", { bonheur: 8, sante: 3, argent: -300 }),
    C("Te cacher et attendre", "🛏️", [O(0.6, "Les semaines passent. Peu à peu, la lumière revient.", { bonheur: 2, sante: -2 }), O(0.4, "La grisaille s'installe et s'agrandit.", { bonheur: -8, sante: -4, sociable: -3 })], { risk: 1 }),
    D("Sortir marcher dehors", "🚶", "L'air frais fait du bien. Un chien te suit pendant un kilomètre.", { bonheur: 4, sport: 1, sante: 1 }),
  ],
});

ev("addiction_alcool", {
  ages: [18, 70], tags: ["sante", "mature"], ic: "🍷🌀", w: 2, need: { tr: { prudent: [null, 55] }, noflag: "sobre_alcool" },
  t: "Un verre pour oublier la journée, puis deux, puis une bouteille en regardant le plafond. Tu t'aperçois que ça fait des mois que tu ne passes plus une soirée sans verre.",
  c: [
    D("Demander de l'aide", "🤝", "Un groupe de parole, un médecin, de longues semaines difficiles. Peu à peu, tu retrouves ta voie.", { sante: 6, bonheur: 4, honnete: 3, courage: 3, flag: "sobre_alcool" }),
    C("Arrêter tout seul", "💪", [O(0.5, "Tu tiens, à force de volonté et de thé glacé.", { sante: 4, courage: 4, flag: "sobre_alcool" }), O(0.5, "La rechute arrive vite. L'engrenage se resserre.", { sante: -6, bonheur: -5, repute: -3 })], { risk: 2 }),
    D("Continuer comme avant", "🍾", "Les soirées s'étirent. Ton foie fait la grimace.", { sante: -6, bonheur: -3, argent: -500 }),
  ],
});

ev("addiction_jeu", {
  ages: [18, 70], tags: ["sante", "mature"], ic: "🎲🌀", w: 2, need: { money: [500, null], noflag: "sobre_jeu" },
  t: "Un petit pari pour le plaisir, un autre pour se refaire, puis un autre pour oublier. Ton compte en banque ressemble à une petite flaque. Tu y retournes quand même.",
  c: [
    D("Te faire interdire de jeu", "🚫", "Tu t'inscris sur la liste d'interdiction. Un poids tombe de tes épaules.", { bonheur: 4, honnete: 3, courage: 3, flag: "sobre_jeu" }),
    C("Miser une dernière fois", "🎰", [O(0.2, "Tu gagnes ! Mais tu sais que ça ne règle rien.", { argent: 3000, bonheur: 2 }), O(0.8, "Tu perds ce que tu avais mis de côté.", { argent: -2500, bonheur: -6, repute: -2 })], { risk: 3 }),
    D("Confier ta carte bancaire à un proche", "🤝", "Une honte, un soulagement. Ta confiance se reconstruit peu à peu.", { honnete: 2, bonheur: 2, flag: "sobre_jeu", rel: { friend: 6 } }),
  ],
});

ev("tabac_sevrage", {
  ages: [18, 65], tags: ["sante"], ic: "🚬🌫️", w: 3, need: { noflag: "fumeur_stop" },
  t: "Ta toux du matin commence à ressembler à un moteur de tracteur. Ton médecin te regarde par-dessus ses lunettes, puis ouvre un dossier avec le mot « poumons » écrit dessus.",
  c: [
    C("Arrêter pour de bon", "🚭", [O(0.55, "Tu tiens, malgré trois semaines d'humeur de dogue.", { sante: 5, bonheur: 2, courage: 3, argent: 400, flag: "fumeur_stop" }), O(0.45, "Tu craques après deux mois. Mais tu essaieras encore.", { sante: 1, bonheur: -1 })]),
    D("Continuer comme avant", "🚬", "Tu t'offres une dernière cigarette. Puis une autre, puis...", { sante: -4, argent: -300 }),
    D("Passer à la cigarette électronique", "💨", "Tu vapotes des nuages parfumés à la fraise.", { sante: 1, argent: -150 }),
  ],
});

ev("insomnie_chronique", {
  ages: [20, 80], tags: ["sante"], ic: "🌙👀", w: 3,
  t: "Les nuits blanches s'enchaînent. Tu comptes les moutons, puis les chèvres, puis les agneaux. Ton plafond n'a plus de secrets pour toi.",
  c: [
    D("Changer ton hygiène de vie", "🧘", "Moins d'écrans, plus de marche. Les nuits s'améliorent doucement.", { sante: 3, bonheur: 2, prudent: 1 }),
    D("Prendre des somnifères", "💊", "Tu dors, mais le matin est un peu cotonneux.", { sante: 0, argent: -50 }),
    D("Profiter de la nuit pour créer", "🎨", "Tu écris, tu peins, tu bricoles. Le jour est plus dur, mais tes œuvres progressent.", { creatif: 4, sante: -2, bonheur: 1 }),
  ],
});

// ---------- Gros risques de l'âge adulte ----------
ev("depistage_cancer", {
  ages: [38, 85], tags: ["sante"], ic: "🩺📋", w: 2.2,
  t: "Un examen de routine met en évidence quelque chose d'étrange. Le médecin garde un ton calme mais te demande de revenir pour d'autres examens. Tu sors du cabinet les jambes en coton.",
  c: [
    D("Faire immédiatement tous les examens", "🔬", "Un diagnostic précoce vaut de l'or. L'équipe médicale s'organise.", { sante: -2, argent: -200, prudent: 3, next: "traitement_lourd" }),
    C("Repousser le rendez-vous", "🙈", [O(0.5, "C'était bénin, rien à signaler. Tu as eu très peur pour rien.", { bonheur: 2 }), O(0.5, "Le retard coûte cher. Les examens révèlent une maladie avancée.", { sante: -8, next: "traitement_lourd" })], { risk: 3 }),
    D("Demander un deuxième avis", "👩‍⚕️", "Un autre médecin confirme le diagnostic. Tu entames ton parcours de soin.", { argent: -150, next: "traitement_lourd" }),
  ],
});

ev("traitement_lourd", {
  chainOnly: true, tags: ["sante"], ic: "💉🏥",
  t: "Chimiothérapie, chirurgie, longues semaines à l'hôpital. Les infirmières deviennent ta famille et la salle d'attente ton salon. Le moral monte et descend comme un yoyo.",
  c: [
    C("S'accrocher avec le sourire", "😊", [O(0.78, "La rémission arrive après des mois d'épreuve. Tu as retrouvé le goût des petits bonheurs.", { sante: -8, courage: 5, bonheur: 4, flag: "rescape", later: { id: "apres_maladie", in: 1 } }), O(0.14, "Le traitement est long, mais tu t'en sors avec de lourdes séquelles.", { sante: -18, courage: 4, flag: "rescape", later: { id: "apres_maladie", in: 1 } }), O(0.08, "La maladie est plus forte que tout. Tu laisses derrière toi des gens qui t'aimaient.", { die: "d'une longue maladie, entouré{|e} de ses proches" })], { risk: 3 }),
    C("Tenter un traitement expérimental", "🧪", [O(0.5, "Le traitement fonctionne au-delà des espérances.", { sante: -4, courage: 6, bonheur: 6, flag: "rescape", later: { id: "apres_maladie", in: 1 } }), O(0.35, "Les effets sont mitigés, mais tu tiens bon.", { sante: -12, flag: "rescape", later: { id: "apres_maladie", in: 1 } }), O(0.15, "Le traitement n'est pas assez fort.", { die: "d'une maladie grave malgré un traitement audacieux" })], { risk: 3, cost: 3000 }),
    D("Te reposer sur ta famille et tes amis", "🫂", "Ils t'accompagnent à chaque étape. Tu retrouves peu à peu des forces.", { sante: -9, bonheur: 3, bonte: 3, flag: "rescape", later: { id: "apres_maladie", in: 1 } }),
  ],
});

ev("infarctus", {
  ages: [40, 92], tags: ["sante"], ic: "❤️‍🔥🚑", w: 2, need: { stat: { sante: [null, 72] } },
  t: "Une douleur dans la poitrine, un bras engourdi, le souffle court. Tu comprends avant même que les mots arrivent. Ton cœur te lance un avertissement.",
  c: [
    D("Appeler les secours immédiatement", "🚑", "Les pompiers arrivent en sept minutes. Tu en sors vivant{|e} avec un stent et des conseils sévères.", { sante: -6, prudent: 4, argent: -400 }),
    C("Attendre que la douleur passe", "⏳", [O(0.5, "La douleur passe. Tu consultes finalement, avec un bon coup de chance.", { sante: -8, prudent: 3 }), O(0.5, "Le cœur lâche. Les secours arrivent trop tard.", { die: "d'un infarctus fulgurant" })], { risk: 3 }),
  ],
});

ev("avc", {
  ages: [50, 95], tags: ["sante"], ic: "🧠⚠️", w: 1.8, need: { stat: { sante: [null, 75] } },
  t: "Ton sourire s'efface d'un côté. Les mots sortent dans le désordre, ta main refuse d'obéir. Un proche comprend aussitôt et compose le numéro d'urgence.",
  c: [
    D("Faire confiance aux secours", "🚑", "Prise en charge rapide, rééducation patiente. Tu retrouves presque tout.", { sante: -10, courage: 4, bonheur: -2, flag: "rescape" }),
    C("Refuser d'aller à l'hôpital", "🙅", [O(0.4, "Cela passe. Tu consultes ensuite, très secoué{|e}.", { sante: -12, prudent: 3 }), O(0.6, "La situation s'aggrave dans la nuit.", { die: "d'un accident vasculaire cérébral" })], { risk: 3 }),
  ],
});

ev("accident_moto", {
  ages: [16, 55], tags: ["sante"], ic: "🏍️💥", w: 1.5, need: { stat: { sport: [35, null] } },
  t: "Un carrefour, une moto, une voiture qui change de voie sans prévenir. Tu entends un crissement de pneus, puis un silence irréel.",
  c: [
    C("Freiner à fond", "🛑", [O(0.88, "Tu t'en sors avec des bleus et un grand coup de chaud.", { sante: -4, prudent: 3, courage: 1 }), O(0.1, "Fractures, hospitalisation, mois de rééducation.", { sante: -14, sport: -6, argent: -900, prudent: 4 }), O(0.02, "Le choc est trop violent.", { die: "d'un accident de moto" })], { risk: 3 }),
    C("Tenter l'évitement", "🏍️", [O(0.7, "Tu esquives avec brio. Tu te sens invincible.", { courage: 3, sport: 1 }), O(0.25, "Chute sérieuse, mais tu es casqué.", { sante: -8, argent: -400 }), O(0.05, "Tu n'as pas pu éviter l'obstacle.", { die: "d'un accident de moto" })], { risk: 3 }),
  ],
});

ev("accident_ski", {
  ages: [8, 65], tags: ["sante"], ic: "🎿💥", w: 2,
  t: "Une plaque de glace sur la piste rouge, un skieur pressé, un virage qui se transforme en vol plané de quarante mètres. Un chamois te regarde passer, impressionné.",
  c: [
    D("Se relever en riant", "😅", "Une belle frayeur. Tu repars en boitillant.", { sante: -3, courage: 2, bonheur: 1 }),
    C("Continuer pour finir la journée", "🏂", [O(0.8, "Tu termines sur les rotules, mais sans mal.", { courage: 2, sante: -2 }), O(0.19, "Un genou qui fait des siennes. Six semaines de plâtre.", { sante: -8, sport: -4, argent: -300 }), O(0.01, "La chute est plus grave qu'il n'y paraissait.", { die: "d'un accident de ski sur une piste verglacée" })], { risk: 3 }),
    D("Appeler les secours", "🚁", "Un hélicoptère t'évacue. Tu es choyé{|e} comme un VIP.", { sante: -4, argent: -500, prudent: 2 }),
  ],
});

ev("coma_reveil", {
  ages: [6, 85], tags: ["sante"], ic: "😴🏥", w: 0.6,
  t: "Un choc violent, un trou noir, des voix lointaines. Quand tu rouvres les yeux, plusieurs semaines ont passé. Un infirmier te sourit. Tout est blanc autour de toi.",
  c: [
    D("Reprendre ta vie lentement", "🐢", "Une longue rééducation. Les gens autour de toi sont plus beaux que jamais.", { sante: -10, bonheur: 4, bonte: 3, flag: "rescape", later: { id: "apres_maladie", in: 1 } }),
    D("Te battre pour tout retrouver", "🏋️", "Tu mets une rage de vivre dans chaque exercice. Les médecins sont stupéfaits.", { sante: -6, courage: 6, sport: -2, flag: "rescape", later: { id: "apres_maladie", in: 1 } }),
  ],
});

ev("maladie_rare", {
  ages: [8, 60], tags: ["sante"], ic: "🧬❓", w: 0.6, need: { noflag: "maladie_rare" },
  t: "Des symptômes étranges que personne ne comprend. Dix médecins, vingt examens, un diagnostic qui arrive enfin. Une maladie dont le nom ne se prononce pas du premier coup.",
  c: [
    D("Rejoindre une association de patients", "🤝", "Tu rencontres des personnes qui te comprennent. La force du groupe te réconforte.", { sante: -4, bonte: 4, sociable: 3, bonheur: 2, flag: "maladie_rare" }),
    D("Devenir expert de ta maladie", "📚", "Tu lis tout, tu poses mille questions. Les médecins te consultent presque.", { intel: 4, prudent: 3, sante: -3, flag: "maladie_rare" }),
    D("Refuser de te laisser définir par elle", "🦁", "Tu continues à vivre pleinement. Tu adaptes ton rythme.", { courage: 5, sante: -4, bonheur: 3, flag: "maladie_rare" }),
  ],
});

ev("accident_handicap", {
  ages: [18, 70], tags: ["sante"], ic: "🦽💫", w: 0.7, need: { noflag: "handicap" },
  t: "Un accident, un long séjour à l'hôpital, puis la nouvelle. Ton corps ne fonctionnera plus tout à fait comme avant. Les premiers jours sont durs, ton entourage se serre autour de toi.",
  c: [
    D("Te lancer dans la rééducation", "💪", "Chaque petit progrès est une victoire. Tu apprends une nouvelle façon de vivre.", { sante: -8, courage: 6, bonheur: -1, flag: "handicap", later: { id: "adaptation_handicap", in: 1 } }),
    D("Te faire aider par ta famille", "🫂", "Ceux qui t'aiment se mobilisent. Tu apprends à accepter l'aide.", { sante: -8, bonte: 3, flag: "handicap", later: { id: "adaptation_handicap", in: 1 } }),
  ],
});
ev("adaptation_handicap", {
  chainOnly: true, tags: ["sante"], ic: "🌟🦽",
  t: "Les mois ont passé, tu t'es fait à ta nouvelle vie. Les regards ont changé, certains se sont éloignés, d'autres se sont rapprochés. Tu as découvert une force que tu ne soupçonnais pas.",
  c: [
    D("Te lancer dans le sport adapté", "🏅", "Tu t'entraînes avec acharnement, tu gagnes tes premières médailles.", { sport: 5, courage: 4, bonheur: 5, repute: 4 }),
    D("Militer pour l'accessibilité", "📣", "Tu deviens la voix de ceux que l'on n'entend pas. Ton combat inspire.", { repute: 8, bonte: 4, bonheur: 3 }),
    D("Vivre simplement", "🌱", "Tu cultives les petits bonheurs, un jour à la fois.", { bonheur: 5, sante: 1 }),
  ],
});

ev("greffe_urgente", {
  ages: [15, 70], tags: ["sante"], ic: "🫀🏥", w: 0.5, need: { stat: { sante: [null, 55] } },
  t: "Un organe qui fatigue, une liste d'attente, un téléphone qui sonne en pleine nuit. « On a un donneur ». Tu pars en trombe à l'hôpital.",
  c: [
    C("Accepter la greffe", "🫀", [O(0.85, "L'opération réussit. Tu respires, littéralement, comme jamais.", { sante: 10, bonheur: 8, bonte: 3, argent: -300 }), O(0.15, "Les complications s'enchaînent. Tu t'en sors, très affaibli{|e}.", { sante: -10, bonheur: 2 })], { risk: 2 }),
    C("Attendre un autre donneur", "⏳", [O(0.5, "Un autre donneur arrive, plus compatible.", { sante: 6, bonheur: 5 }), O(0.5, "Ton état s'aggrave pendant l'attente.", { sante: -10, bonheur: -3 })], { risk: 3 }),
  ],
});

ev("grippe_mondiale", {
  ages: [5, 95], tags: ["sante"], ic: "😷🌍", w: 0.8, cool: 40, once: false,
  t: "Un virus inconnu traverse les frontières. Les écoles ferment, les masques se vendent à prix d'or et les supermarchés se vident de papier toilette.",
  c: [
    D("Rester confiné chez toi", "🏠", "Tu passes des semaines à faire du pain, des puzzles et des visioconférences. Tu t'en sors indemne.", { sante: 1, bonheur: -3, intel: 1, creatif: 2 }),
    C("Continuer à vivre normalement", "🎉", [O(0.65, "Tu passes entre les gouttes.", { bonheur: 3, sociable: 2 }), O(0.3, "Tu attrapes le virus, quelques semaines difficiles.", { sante: -8, bonheur: -3, repute: -2 }), O(0.05, "Le virus est plus fort que toi.", { die: "d'une pandémie mondiale" })], { risk: 3 }),
    D("Se porter volontaire pour aider", "🤲", "Tu livres des repas, tu soutiens les voisins. Ta réputation grandit.", { repute: 6, bonte: 5, sante: -2, bonheur: 2 }),
  ],
});

// ---------- Âge avancé ----------
ev("alzheimer_debut", {
  ages: [72, 100], tags: ["sante"], ic: "🧩🌫️", w: 2.5, need: { noflag: "memoire_floue" },
  t: "Tu cherches tes clés, tu les retrouves dans le frigo. Tu oublies le prénom de ta voisine, puis le tien un instant. Ta mémoire fait des siennes.",
  c: [
    D("Consulter un spécialiste", "🩺", "Un suivi attentif, des exercices, des conseils. Tu gagnes du temps et de la sérénité.", { sante: -2, bonheur: 1, intel: -2, argent: -200, flag: "memoire_floue" }),
    D("Tout noter dans un carnet", "📓", "Ton carnet devient ton meilleur ami. Tu t'organises avec humour.", { intel: -1, prudent: 3, bonheur: 2, flag: "memoire_floue" }),
    D("Ne rien dire à personne", "🤐", "Tu bricoles. Tes proches se doutent de quelque chose.", { bonheur: -3, intel: -3, flag: "memoire_floue" }),
  ],
});

ev("canicule_senior", {
  ages: [65, 100], tags: ["sante"], ic: "🌡️🥵", w: 2,
  t: "Quarante degrés à l'ombre. Les volets sont fermés, le ventilateur gémit, et ton thermomètre affiche une température qui ressemble à un record.",
  c: [
    D("Te rafraîchir et boire beaucoup", "🧊", "Tu passes la canicule à l'ombre, un linge humide sur le front.", { sante: -1, prudent: 2 }),
    D("Aller chez des proches climatisés", "🏡", "Une belle occasion de passer du temps avec la famille.", { bonheur: 3, bonte: 1 }),
    C("Sortir faire tes courses malgré la chaleur", "🥵", [O(0.9, "Tu rentres épuisé{|e} mais en un morceau.", { sante: -3 }), O(0.1, "Un malaise sévère t'allonge sur le trottoir.", { sante: -10 }), O(0.04, "La chaleur est trop forte pour ton cœur.", { die: "pendant une canicule étouffante" })], { risk: 3 }),
  ],
});

ev("surdite_vue", {
  ages: [55, 100], tags: ["sante"], ic: "👓👂", w: 3, need: { noflag: "lunettes_audio" },
  t: "Tu dis « pardon » à chaque phrase et tu confonds ta voisine avec un lampadaire. Ton médecin sourit, sort un cahier et te prescrit lunettes et appareil auditif.",
  c: [
    D("Accepter tes nouveaux accessoires", "🕶️", "Le monde reprend ses couleurs et ses sons. Tu redécouvres le chant des oiseaux.", { bonheur: 3, sante: 1, argent: -600, flag: "lunettes_audio" }),
    D("Refuser pour la fierté", "🙅", "Tu continues à crier « quoi ? ». Ta famille craque.", { bonheur: -2, flag: "lunettes_audio", sociable: -2 }),
  ],
});

flash("Un mal de dos soudain t'immobilise pendant une semaine. Tu apprends la patience, puis l'ennui.", { sante: -1, bonheur: -1 }, { ages: [25, 80] });
flash("Un rhume tenace te transforme en moulin à mouchoirs pendant dix jours.", { sante: -1, bonheur: -1 }, { ages: [6, 95] });
flash("Un examen de routine confirme que tu es en parfaite santé. Ton médecin te félicite.", { sante: 2, bonheur: 2 }, { ages: [20, 80] });
flash("Une entorse à la cheville te donne l'occasion de paresser sur le canapé.", { sante: -1, bonheur: 1 }, { ages: [8, 70] });
flash("Un moustique de compétition te laisse trente piqûres. Tu te grattes en cadence.", { bonheur: -1 }, { ages: [6, 90] });
flash("Tu passes une nuit blanche à regarder une série. Le café du lendemain a un goût de victoire.", { sante: -1, bonheur: 1 }, { ages: [14, 60] });

}
}

// ---------- 97_monde ----------
{
// Le vaste monde. Stars inventées, inconnus fantasques, personnages de la bande.
const { ev, flash, O, C, D } = require("../kit");

const artiste = (p) => !!(p.job && ["chanteur", "dj", "cinema", "humour", "createur", "mannequin", "media"].includes(p.job.track));

// ---------- Les stars (toutes inventées) ----------
ev("star_backstage", {
  ages: [16, 65], tags: ["monde", "star"], ic: "🌟🎤", w: 3, who: { star: "star" }, once: false, cool: 8,
  t: "Un ami te glisse un pass pour les coulisses d'un concert. Tu te retrouves nez à nez avec $star, la célébrité du moment. {$star:Il|Elle} te regarde, surpris{|e} et amusé{|e}.",
  c: [
    D("Demander un selfie", "🤳", "$star accepte et te fait un clin d'œil. Ta photo fait le tour de tes amis.", { repute: 3, bonheur: 4, rel: { star: 8 } }),
    C("Chanter une chanson devant {$star:lui|elle}", "🎶", [O(0.35, "$star adore ta voix et te propose de monter sur scène pour un refrain.", { repute: 8, bonheur: 8, charme: 2, rel: { star: 25 } }), O(0.65, "Un silence gêné. Tu continues quand même, les joues rouges.", { repute: -2, bonheur: -2, courage: 3 })], { risk: 1 }),
    C("Voler un objet souvenir", "🕵️", [O(0.5, "Tu repars avec un plectre doré. Personne n'a rien vu.", { honnete: -3, bonheur: 3 }), O(0.5, "Un garde du corps te rattrape par le col.", { honnete: -3, repute: -5, bonheur: -3, rel: { star: -15 } })], { risk: 1 }),
    D("Rester discret et applaudir de loin", "👏", "Tu savoures l'instant sans déranger personne.", { bonheur: 2, prudent: 1 }),
  ],
});

ev("star_restaurant", {
  ages: [20, 80], tags: ["monde", "star"], ic: "🍽️🌟", w: 3, who: { star: "star" }, once: false, cool: 8,
  t: "Dans un petit restaurant de quartier, la table voisine est occupée par $star. Tout le monde fait semblant de ne pas regarder. La serveuse a renversé trois verres.",
  c: [
    D("Aller dire bonjour", "👋", "$star te répond avec un sourire sincère et t'offre un dessert.", { repute: 2, bonheur: 3, rel: { star: 10 } }),
    D("Faire comme si de rien n'était", "😎", "Tu manges ton plat avec une dignité sans faille. Tu n'as pas osé lever les yeux.", { prudent: 1, bonheur: 1 }),
    C("Filmer discrètement pour les réseaux", "📱", [O(0.5, "La vidéo cartonne. Tu gagnes quelques milliers d'abonnés.", { repute: 4, bonheur: 3, argent: 100 }), O(0.5, "$star te surprend et se fâche. Le restaurant te fait sortir.", { repute: -4, bonheur: -3, rel: { star: -20 } })], { risk: 1 }),
  ],
});

ev("star_enfant_dedicace", {
  ages: [6, 14], tags: ["monde", "star", "enfance"], ic: "🧸🌟", w: 3, who: { star: "star" }, once: true,
  t: "Dans un magasin de jouets, tu tombes sur $star qui signe des autographes. Il y a une file de deux cents personnes et tu tiens ton petit carnet contre ton cœur.",
  c: [
    D("Faire la queue patiemment", "🧍", "Tu obtiens un autographe et un sourire. Tu t'en souviendras toute ta vie.", { bonheur: 6, sociable: 1 }),
    C("Doubler tout le monde", "🏃", [O(0.4, "Tu te glisses sous une table et surgis devant $star, qui rit aux éclats.", { bonheur: 8, courage: 2, charme: 1 }), O(0.6, "Un vigile te rattrape. Honte devant deux cents personnes.", { bonheur: -4, repute: -2 })], { risk: 1 }),
    D("Lui offrir un dessin", "🎨", "$star le glisse dans sa poche avec émotion. Ton cœur bat très fort.", { creatif: 3, bonheur: 5, rel: { star: 12 } }),
  ],
});

ev("star_amoureuse", {
  ages: [18, 45], tags: ["monde", "star", "amour"], ic: "💘🌟", w: 1.5, who: { star: "star" }, need: { single: true }, once: false, cool: 15,
  t: "Lors d'une soirée improbable, $star te remarque. Une conversation s'engage, puis un regard, puis un second. {$star:Il|Elle} te propose de vous revoir « loin des caméras ».",
  c: [
    C("Accepter un dîner secret", "🕯️", [O(0.45, "Une soirée magique. Vous échangez vos numéros, tu ne dors pas de la nuit.", { bonheur: 9, charme: 2, repute: 3, rel: { star: 30 } }), O(0.55, "Un photographe tapi dans les buissons vous prend en photo. La presse s'enflamme.", { bonheur: 3, repute: 5, charme: 1, rel: { star: 10 } })], { risk: 1 }),
    D("Décliner poliment", "🙅", "Tu préfères la tranquillité. $star sourit, un peu surpris{|e}.", { prudent: 2, bonheur: 0, honnete: 1 }),
    C("Vendre l'histoire à un magazine", "💰", [O(0.6, "Le tabloïd te paie royalement. $star ne te le pardonnera pas.", { argent: 4000, repute: -4, honnete: -4, bonte: -3, rel: { star: -40 } }), O(0.4, "Le magazine publie une version différente de la tienne, scandaleuse.", { argent: 1500, repute: -8, honnete: -3, rel: { star: -40 } })], { risk: 2 }),
  ],
});

ev("star_voisin_celebre", {
  ages: [25, 85], tags: ["monde", "star"], ic: "🏡🌟", w: 1.8, who: { star: "star" }, once: true,
  t: "Les déménageurs s'affairent à côté de chez toi. Les rideaux sont tirés, mais une voix bien connue chante dans la douche. Ton nouveau voisin est $star.",
  c: [
    D("Apporter un gâteau de bienvenue", "🍰", "$star te remercie avec émotion. Vous devenez voisins de palier et de confidences.", { sociable: 3, bonheur: 4, rel: { star: 20 } }),
    D("Rester à distance", "🚪", "Tu respectes l'intimité de ta nouvelle voisine ou de ton nouveau voisin.", { prudent: 1 }),
    C("Organiser une fête à côté pour l'attirer", "🎉", [O(0.35, "$star se joint à ta fête et chante un refrain à minuit.", { repute: 6, bonheur: 8, sociable: 3, rel: { star: 25 } }), O(0.65, "$star appelle la police pour tapage nocturne.", { repute: -3, bonheur: -2, argent: -135 })], { risk: 1 }),
  ],
});

ev("star_demande_pret", {
  ages: [22, 80], tags: ["monde", "star", "argent"], ic: "💸🌟", w: 1.2, who: { star: "star" }, need: { money: [3000, null], asset: "voiture" }, once: false, cool: 12,
  t: "À ta grande surprise, $star t'appelle en pleine nuit. {$star:Il|Elle} traverse une mauvaise passe et a besoin de 3 000 € en liquide, tout de suite. Promis, juré, rendu avec intérêts.",
  c: [
    C("Prêter l'argent", "🤝", [O(0.6, "$star te rembourse avec un mot gentil et une grosse enveloppe.", { argent: 600, repute: 3, bonte: 2, rel: { star: 20 } }), O(0.4, "$star disparaît sans laisser d'adresse.", { argent: -3000, bonheur: -3, bonte: 1, rel: { star: -5 } })], { risk: 2 }),
    D("Dire non avec tact", "🙅", "Tu proposes de l'aider autrement. {$star:Il|Elle} comprend, un peu déçu{|e}.", { prudent: 2, bonte: 1 }),
  ],
});

ev("star_collab", {
  ages: [18, 65], tags: ["monde", "star", "travail"], ic: "🤝🌟", w: 4, who: { star: "star" }, need: { fn: artiste }, once: false, cool: 6,
  t: "Ton agent t'annonce que $star souhaite collaborer avec toi sur un projet. Les mails se multiplient, les rendez-vous aussi, et ton téléphone vibre comme un poisson frétillant.",
  c: [
    C("Accepter à bras ouverts", "🎉", [O(0.55, "La collaboration cartonne. Vos deux noms sur une affiche, ça claque.", { perf: 10, repute: 8, bonheur: 7, argent: 5000, rel: { star: 22 } }), O(0.45, "Le projet tourne court. Les egos s'entrechoquent.", { perf: -4, bonheur: -3, repute: -1, rel: { star: -10 } })], { risk: 1 }),
    D("Poser tes conditions", "📜", "Tu obtiens un contrat solide. Un peu moins glamour, beaucoup plus sûr.", { perf: 4, argent: 3000, ambition: 2, rel: { star: 5 } }),
    D("Refuser pour garder ton identité", "🦁", "Tu préfères suivre ta propre voie. Ton public te respecte pour ça.", { honnete: 2, creatif: 3, repute: 2 }),
  ],
});

ev("star_publicite", {
  ages: [18, 55], tags: ["monde", "star", "argent"], ic: "📸🌟", w: 1.5, who: { star: "star" }, need: { stat: { charme: [62, null] } }, once: false, cool: 10,
  t: "Une grande marque te propose d'être la tête d'affiche d'une campagne aux côtés de $star. Séance photo de douze heures, trois changements de tenue par heure, et un buffet de graines.",
  c: [
    C("Foncer avec le sourire", "😁", [O(0.7, "La campagne marche du tonnerre. Ton visage est partout.", { argent: 8000, repute: 6, charme: 2, bonheur: 4 }), O(0.3, "Tes photos sont retouchées au point que ta mère ne te reconnaît pas.", { argent: 8000, bonheur: -2, repute: 1 })]),
    D("Refuser, trop de lumière", "🚪", "Tu préfères l'ombre. Un peu de prudence, un peu de regret.", { prudent: 2, bonheur: 0 }),
  ],
});

ev("star_mariage", {
  ages: [25, 75], tags: ["monde", "star"], ic: "💒🌟", w: 1.2, who: { star: "star" }, need: { fn: (p) => p.npcs.some((n) => n.kind === "star" && n.close >= 30) }, once: false, cool: 15,
  t: "$star t'invite à son mariage sur une île privée. Cent cinquante invités, une pièce montée de six mètres et un hélicoptère en guise de taxi.",
  c: [
    D("Y aller avec ton plus bel habit", "🤵", "Une fête de rêve. Tu rencontres des gens passionnants et tu dances jusqu'à l'aube.", { bonheur: 8, sociable: 3, repute: 3, argent: -300, rel: { star: 8 } }),
    C("Y aller et profiter du buffet", "🍤", [O(0.5, "Tu manges dix-sept crevettes et fais rire un ministre.", { bonheur: 6, sociable: 2, repute: 2 }), O(0.5, "Tu glisses sur une crevette et renverses la pièce montée.", { bonheur: -2, repute: -4, rel: { star: -5 } })], { risk: 1 }),
    D("Envoyer un cadeau", "🎁", "Un joli cadeau, une carte pleine d'affection. Merci cher ami.", { argent: -150, bonte: 2 }),
  ],
});

ev("star_paparazzi", {
  ages: [18, 70], tags: ["monde", "star"], ic: "📸😳", w: 2, who: { star: "star" }, need: { fn: (p) => p.npcs.some((n) => n.kind === "star" && n.close >= 15) }, once: false, cool: 6,
  t: "Un photographe te suit depuis ce matin. Un article titre déjà sur ta prétendue liaison avec $star. Tu n'as pourtant fait que lui serrer la main dans la rue.",
  c: [
    D("Démentir calmement", "🗞️", "Tu publies un démenti sobre. L'affaire retombe, vaguement ennuyeuse pour les journaux.", { honnete: 2, repute: 1 }),
    C("Jouer le jeu et en profiter", "🎭", [O(0.55, "Tu donnes trois interviews et signes un contrat de chroniqueur.", { argent: 3000, repute: 6, bonheur: 4, honnete: -2 }), O(0.45, "Le scandale enfle, tu finis sur toutes les unes.", { repute: -6, bonheur: -3, rel: { star: -15 } })], { risk: 2 }),
    D("Fuir à la campagne un mois", "🌾", "Le temps de laisser les choses se tasser, tu élèves des poules.", { bonheur: 3, argent: -500, sante: 1 }),
  ],
});

ev("star_fan_obsede", {
  ages: [20, 70], tags: ["monde", "star"], ic: "🥰📣", w: 1.2, need: { stat: { repute: [70, null] }, fn: artiste }, once: false, cool: 10,
  t: "Une fan t'attend chaque matin devant chez toi, un bouquet à la main. Elle t'écrit des lettres de huit pages et sait ton emploi du temps mieux que toi.",
  c: [
    D("Lui offrir un autographe poli", "✍️", "Elle pleure de joie et repart. Pour quelques semaines au moins.", { bonte: 2, bonheur: 1 }),
    D("Engager un garde du corps", "🕴️", "L'affaire est réglée. Le garde du corps est devenu ton meilleur ami.", { argent: -1500, bonheur: 1, prudent: 2 }),
    C("L'inviter à prendre un thé", "🫖", [O(0.5, "Elle devient une amie fidèle et respectueuse.", { bonheur: 3, sociable: 2, bonte: 2 }), O(0.5, "Elle déménage dans ton garage.", { bonheur: -5, argent: -300 })], { risk: 1 }),
  ],
});

ev("star_jury", {
  ages: [22, 70], tags: ["monde", "star", "travail"], ic: "🎭🌟", w: 2, who: { star: "star" }, need: { fn: artiste }, once: false, cool: 8,
  t: "Une émission de télévision te propose de siéger au jury aux côtés de $star. Tu dois juger des candidats, parfois géniaux, souvent tordants.",
  c: [
    D("Juger avec bienveillance", "💗", "Tu deviens le chouchou du public. Les audiences montent.", { repute: 6, bonte: 3, bonheur: 5, argent: 4000 }),
    C("Juger avec cruauté", "😈", [O(0.5, "Le public adore te détester, les audiences explosent.", { repute: 4, argent: 6000, bonte: -4 }), O(0.5, "Le public se retourne contre toi. Les mails de menaces se multiplient.", { repute: -8, bonheur: -4, bonte: -4 })], { risk: 2 }),
    D("Refuser, la télé n'est pas pour toi", "📺", "Tu préfères travailler dans l'ombre.", { prudent: 2, creatif: 1 }),
  ],
});

// ---------- Rencontres improbables ----------
ev("monde_genie_lampe", {
  ages: [8, 90], tags: ["monde", "loufoque"], ic: "🧞🪔", w: 2, once: true,
  t: "Dans un vide-grenier, tu achètes une vieille lampe à huile rouillée. Tu la frottes pour la nettoyer. Une fumée bleue jaillit, une voix de baryton gronde, et un génie apparaît avec un accent un peu marseillais.",
  c: [
    C("Demander la richesse", "💰", [O(0.5, "Le génie claque des doigts. Un sac d'or apparaît sur la table.", { argent: 20000, bonheur: 5, honnete: -1 }), O(0.5, "Le génie lit mal le contrat. Tu reçois une montagne de pièces de monnaie étrangères sans valeur.", { argent: 300, bonheur: 1 })]),
    D("Demander la santé", "❤️", "Une lumière chaude t'enveloppe. Tu te sens plus fort{|e} qu'à vingt ans.", { sante: 15, bonheur: 4 }),
    D("Demander la sagesse", "🦉", "Tu comprends tout, un instant. Puis ça se dissipe. Il reste quelque chose.", { intel: 8, bonheur: 3 }),
    C("Demander l'immortalité", "♾️", [O(0.1, "Le génie accepte. Tu vivras très longtemps, avec ce que ça implique.", { sante: 25, bonheur: -2, flag: "ange_gardien" }), O(0.9, "Le génie rit. « Pas dans mon contrat ! » Il te donne un petit gâteau.", { bonheur: 1 })], { risk: 1 }),
  ],
});

ev("monde_voyageur_temps", {
  ages: [10, 85], tags: ["monde", "loufoque"], ic: "⏳🕰️", w: 1.5, once: true,
  t: "Un homme en costume étrange surgit d'un nuage de fumée dans ta cuisine. Il dit venir de l'an 2300 et t'implore de ne surtout pas manger la dernière part de gâteau au chocolat.",
  c: [
    D("Suivre son conseil", "🍰", "Tu laisses le gâteau. Ton frère le mange et déclenche une dispute historique. Le monde est sauvé, peut-être.", { bonheur: 2, intel: 1, bonte: 1 }),
    C("Manger le gâteau par défi", "😈", [O(0.5, "Rien ne se passe. Le voyageur disparaît, vexé.", { bonheur: 4, courage: 2 }), O(0.5, "Un hoquet temporel te fait rajeunir de dix minutes. Tu en gardes un fou rire.", { bonheur: 6, creatif: 2 })], { risk: 1 }),
    D("Lui demander les numéros du loto", "🎰", "Il bafouille. Il ne se souvient que des numéros de 2287. Ils ne servent à rien aujourd'hui.", { bonheur: 1 }),
  ],
});

ev("monde_extraterrestre", {
  ages: [10, 90], tags: ["monde", "loufoque"], ic: "👽🛸", w: 1.5, once: true,
  t: "Une soucoupe volante se pose dans ton jardin, juste à côté du poulailler. Un petit être vert descend, tient dans une main un plan de ta rue et dans l'autre une assiette de bonbons étranges.",
  c: [
    D("L'inviter à prendre un thé", "🫖", "Il parle trois langues et pas la tienne. Vous vous comprenez par gestes. Il repart en laissant un cadeau.", { bonheur: 8, sociable: 3, creatif: 2, argent: 200 }),
    C("Vendre une photo à la presse", "📸", [O(0.5, "Un magazine t'achète le cliché pour une fortune.", { argent: 3000, repute: 4, honnete: -1 }), O(0.5, "Personne ne te croit. Ta réputation en prend un coup.", { repute: -4, bonheur: -2 })], { risk: 1 }),
    D("Fuir en hurlant", "🏃", "Tu te réfugies chez ton voisin. Le petit être repart en haussant les épaules.", { courage: -2, bonheur: -1 }),
  ],
});

ev("monde_mendiant_milliardaire", {
  ages: [12, 85], tags: ["monde"], ic: "🧥💎", w: 2, once: false, cool: 20,
  t: "Un homme au manteau râpé te demande une pièce devant la gare. Son regard est vif, ses chaussures sont d'une qualité étonnante. Un chauffeur attend, discrètement, au coin de la rue.",
  c: [
    D("Lui donner un peu d'argent", "💶", "Il te remercie avec une gravité étonnante. Un mois plus tard, un chèque arrive à ton nom.", { argent: -5, bonte: 3, bonheur: 2, later: { id: "monde_chèque_mystère", in: [1, 2] } }),
    D("L'inviter à manger un sandwich", "🥪", "Vous parlez pendant une heure. Il t'enseigne plus que dix manuels.", { intel: 3, bonte: 3, bonheur: 4 }),
    D("L'ignorer et passer ton chemin", "🙈", "Tu poursuis ta route. Tu ne sauras jamais.", { bonte: -1 }),
  ],
});
ev("monde_chèque_mystère", {
  chainOnly: true, tags: ["monde"], ic: "💌💶",
  t: "Un courrier au papier épais arrive. Il contient un chèque et un mot calligraphié, « pour votre bonté, avec toute ma gratitude ». La signature est celle du plus grand banquier du pays.",
  c: [
    D("Encaisser et dire merci", "🏦", "Tu encaisses, tu écris une longue lettre de remerciements.", { argent: 5000, bonte: 2, bonheur: 5 }),
    D("Le donner à une association", "🤲", "Tu offres l'intégralité du chèque. Ta réputation brille.", { repute: 10, bonte: 6, bonheur: 4 }),
  ],
});

ev("monde_secte_joyeuse", {
  ages: [16, 80], tags: ["monde", "loufoque"], ic: "🔆🙏", w: 1.5, once: true,
  t: "Un groupe de gens très souriants t'aborde dans la rue. Ils portent des tuniques jaune citron et t'invitent à une réunion consacrée à « l'harmonie des tartes ». Il y aura du gâteau.",
  c: [
    D("Y aller pour le gâteau", "🍰", "Tu manges trois parts de tarte et repars sans rien signer. Quelle belle soirée.", { bonheur: 4, sociable: 2 }),
    C("Rejoindre pour de bon", "🔆", [O(0.4, "Une communauté chaleureuse et farfelue. Tu y trouves des amis.", { bonheur: 6, sociable: 4, argent: -500 }), O(0.6, "On te réclame une cotisation exorbitante.", { argent: -2500, bonheur: -3, intel: 1 })], { risk: 1 }),
    D("Décliner poliment", "🙅", "Tu t'éloignes avec un petit tract. La tarte aux pommes te manque quand même.", { prudent: 1 }),
  ],
});

ev("monde_sosie_celebre", {
  ages: [16, 70], tags: ["monde", "loufoque"], ic: "🪞🌟", w: 1.5, who: { star: "star" }, once: true,
  t: "Une foule te poursuit dans la rue en hurlant. On te prend pour $star. Tu as beau protester, on te tend des stylos, des bébés à signer et des sandwichs.",
  c: [
    C("Profiter de la confusion", "😎", [O(0.55, "Tu es invité{|e} dans un restaurant étoilé et personne ne te fait payer.", { bonheur: 8, argent: 150, honnete: -2 }), O(0.45, "La vraie star s'en rend compte et te réclame des droits d'image.", { bonheur: -2, argent: -400, honnete: -2 })], { risk: 1 }),
    D("Expliquer calmement", "🗣️", "Tu enlèves tes lunettes. Les gens sont déçus mais te prennent en photo quand même.", { honnete: 3, bonheur: 2 }),
    D("Signer des autographes en riant", "✍️", "Tu signes vingt-sept carnets d'un paraphe invraisemblable. Tu t'en souviendras.", { creatif: 3, bonheur: 6, honnete: -1 }),
  ],
});

ev("monde_magicien_rue", {
  ages: [6, 90], tags: ["monde"], ic: "🎩🪄", w: 3, once: false, cool: 8,
  t: "Un magicien de rue t'invite à choisir une carte au hasard. Tu choisis. Il retourne un oiseau, deux balles et ton portefeuille, qu'il te rend en s'excusant.",
  c: [
    D("Applaudir et lui donner une pièce", "🪙", "Un moment de poésie au coin d'une rue. Il te salue très bas.", { bonheur: 3, argent: -5, bonte: 1 }),
    C("Tenter de comprendre le truc", "🔍", [O(0.4, "Tu perces son secret. Il te propose de devenir son assistant{|e}.", { intel: 2, bonheur: 4, creatif: 2 }), O(0.6, "Tu n'y comprends rien et il te fait disparaître ta montre.", { bonheur: -1, argent: -80, intel: 1 })], { risk: 1 }),
    D("Se faire tirer un lapin du chapeau", "🐇", "Un lapin se retrouve dans tes bras. Il s'appelle Gaston et ne veut plus partir.", { bonheur: 5, creatif: 1 }),
  ],
});

ev("monde_chasseur_tresor", {
  ages: [18, 80], tags: ["monde", "loufoque"], ic: "🗺️💎", w: 1.5, once: true, need: { money: [500, null] },
  t: "Un homme en chapeau de brousse te propose d'investir dans une expédition. Il parle d'une carte, d'un galion englouti et d'une perruche savante qui connaît l'emplacement.",
  c: [
    C("Investir 2 000 €", "💰", [O(0.25, "Le galion existe. Votre part est colossale.", { argent: 25000, bonheur: 8, repute: 4 }), O(0.75, "Le galion est une vieille barque de pêche remplie de crabes.", { argent: -2000, bonheur: -1, creatif: 1 })], { risk: 2, cost: 2000 }),
    D("Refuser avec un sourire", "🙅", "Tu restes sur la terre ferme. Mieux vaut un petit salaire qu'un galion perdu.", { prudent: 2 }),
    D("L'accompagner gratuitement", "🧭", "Une aventure folle, sans trésor mais avec beaucoup de fous rires.", { bonheur: 6, courage: 3, sante: -1 }),
  ],
});

ev("monde_roi_exile", {
  ages: [20, 85], tags: ["monde", "loufoque"], ic: "👑🥲", w: 1, once: true, who: { star: "star" },
  t: "$star, un ancien roi d'un micro-royaume, a perdu son trône à cause d'un référendum sur les fromages. Il sonne à ta porte avec une valise de dorures et sollicite l'hospitalité.",
  c: [
    D("L'héberger pour quelques jours", "🛏️", "Il t'offre une médaille en carton et apprend à cuire des pâtes.", { bonte: 3, bonheur: 4, repute: 2, argent: -100, rel: { star: 15 } }),
    D("L'envoyer chez ton voisin", "🚪", "Tu lui indiques la bonne direction avec un grand sourire. Un voisin se sacrifie.", { bonte: -1 }),
    C("Lui proposer un contrat d'investissement", "📜", [O(0.3, "Il est vraiment riche. Tu empoches une jolie somme.", { argent: 10000, bonheur: 4 }), O(0.7, "Son trésor est en monnaie locale sans valeur.", { argent: -500, bonheur: -1, honnete: -1 })], { risk: 1 }),
  ],
});

ev("monde_mafia_boulangerie", {
  ages: [20, 80], tags: ["monde", "loufoque", "mature"], ic: "🥖🕶️", w: 1.2, once: true,
  t: "Deux hommes en costume rayé entrent dans ta boulangerie préférée. Ils commandent douze baguettes et demandent poliment au boulanger de leur « confier ses économies ». Il bégaye de peur.",
  c: [
    C("Intervenir courageusement", "🦸", [O(0.45, "Tu les mets à la porte avec une baguette. Le quartier t'adore.", { courage: 5, repute: 8, bonheur: 5 }), O(0.55, "Les hommes te regardent longuement. Tu prends le large, tremblant{|e}.", { courage: 2, bonheur: -3 })], { risk: 2 }),
    D("Appeler la police discrètement", "📞", "La police arrive. Le boulanger t'offre un croissant tous les matins.", { honnete: 3, repute: 3, bonheur: 3 }),
    D("Faire semblant de ne rien voir", "🙈", "Tu achètes ton pain et tu pars. Le remords te suit.", { honnete: -2, bonheur: -2 }),
  ],
});

ev("monde_concours_talent", {
  ages: [8, 70], tags: ["monde"], ic: "🏆🎭", w: 3, once: false, cool: 10,
  t: "Une grande émission de talents passe dans ta région. Tu n'as pas de vrai talent, sauf peut-être pour imiter un canard enrhumé. Ta famille t'a déjà inscrit{|e}.",
  c: [
    C("Faire ton numéro de canard", "🦆", [O(0.3, "Le jury s'écroule de rire. Tu passes en finale.", { repute: 8, bonheur: 8, charme: 2 }), O(0.7, "Le jury reste de marbre. Le public siffle.", { repute: -3, bonheur: -3, courage: 3 })], { risk: 1 }),
    D("Chanter une chanson classique", "🎤", "Un joli moment, sans éclat ni honte.", { bonheur: 3, creatif: 2 }),
    D("Déclarer forfait", "🏳️", "Tu restes dans les coulisses. Ta famille soupire.", { bonheur: -1, prudent: 1 }),
  ],
});

ev("monde_ascenseur_star", {
  ages: [18, 80], tags: ["monde", "star"], ic: "🛗🌟", w: 2, who: { star: "star" }, once: false, cool: 10,
  t: "L'ascenseur s'arrête brutalement entre deux étages. Tu te retrouves seul{|e} avec $star, qui récite sa liste de courses à haute voix pour se calmer.",
  c: [
    D("L'aider à rester calme", "🫂", "Vous discutez deux heures. Quelque chose naît, une complicité sincère.", { bonte: 3, bonheur: 5, rel: { star: 25 } }),
    D("Lui proposer de chanter ensemble", "🎶", "Un duo improvisé qui va rester gravé dans votre mémoire.", { creatif: 3, bonheur: 6, rel: { star: 20 } }),
    D("Vous taire tous les deux", "🤐", "Deux heures de silence gêné. Le dépanneur vous délivre.", { bonheur: -1 }),
  ],
});

// ---------- La bande, les proches, les voisins ----------
ev("bande_retrouvailles", {
  ages: [18, 80], tags: ["monde", "amitie"], ic: "🥂🫂", w: 4, who: { ami: "friend" }, once: false, cool: 5,
  t: "Tu croises $ami à une terrasse, par hasard. Dix ans sans vous voir, et pourtant il suffit d'un fou rire pour que tout revienne, les blagues, les bêtises, les souvenirs d'école.",
  c: [
    D("Passer la soirée ensemble", "🍻", "Vous refaites le monde jusqu'à la fermeture. Une belle amitié repart.", { bonheur: 6, sociable: 2, rel: { ami: 15 } }),
    D("Échanger vos numéros et partir", "📱", "Tu promets de rappeler. Peut-être.", { bonheur: 2, rel: { ami: 4 } }),
    C("Lui proposer un projet fou", "💡", [O(0.45, "Vous vous lancez dans une aventure géniale ensemble.", { bonheur: 7, creatif: 3, ambition: 2, rel: { ami: 12 } }), O(0.55, "Le projet fait un four, mais vous en rigolez des années.", { bonheur: 3, argent: -300, rel: { ami: 8 } })], { risk: 1 }),
  ],
});

ev("bande_service_demande", {
  ages: [16, 85], tags: ["monde", "amitie"], ic: "🙏🧳", w: 4, who: { ami: "friend" }, once: false, cool: 4,
  t: "$ami t'appelle, un peu gêné{$ami:|e}, pour te demander un service. Il faut déménager un canapé, un piano et une plante carnivore, tout ça avant dix-huit heures.",
  c: [
    D("Dire oui sans hésiter", "💪", "Dos cassé mais cœur léger. Vous mangez des pizzas assis sur le piano.", { bonte: 3, sante: -1, bonheur: 4, rel: { ami: 12 } }),
    D("Proposer de payer un déménageur", "💶", "Tu règles le problème avec ton portefeuille. L'amitié survit, un peu refroidie.", { argent: -200, bonheur: 1, rel: { ami: 3 } }),
    D("Inventer une excuse", "🤒", "Tu te dis malade. Il comprend, ou fait semblant.", { honnete: -2, rel: { ami: -8 } }),
  ],
});

ev("bande_mariage_ami", {
  ages: [22, 70], tags: ["monde", "amitie"], ic: "💍🥂", w: 3, who: { ami: "friend" }, once: false, cool: 6,
  t: "$ami se marie ! Il te demande d'être témoin. Le discours doit durer quinze minutes, être drôle et ne mentionner aucun ex.",
  c: [
    C("Écrire un discours inoubliable", "🎤", [O(0.55, "La salle pleure de rire, puis de joie. Un grand moment.", { bonheur: 7, repute: 4, creatif: 2, rel: { ami: 18 } }), O(0.45, "Ta blague sur l'ex tombe à plat. La mariée soupire.", { bonheur: -1, repute: -2, rel: { ami: 4 } })], { risk: 1 }),
    D("Rester sobre et émouvant", "💗", "Ton discours est court, sincère et touche tout le monde.", { bonheur: 5, bonte: 2, rel: { ami: 14 } }),
    D("Décliner et envoyer un cadeau", "🎁", "Tu t'excuses. Ton cadeau est somptueux.", { argent: -200, rel: { ami: -5 } }),
  ],
});

ev("bande_dispute", {
  ages: [14, 80], tags: ["monde", "amitie"], ic: "😤💥", w: 3, who: { ami: "friend" }, once: false, cool: 6,
  t: "Une dispute éclate avec $ami à propos d'une chose absurde, une dernière part de pizza, un malentendu de texto ou une partie de cartes. Les mots dépassent la pensée.",
  c: [
    D("Faire le premier pas", "🕊️", "Tu t'excuses, il s'excuse, vous riez. Les choses reprennent leur place.", { bonte: 3, bonheur: 3, rel: { ami: 10 } }),
    D("Laisser le temps faire", "⏳", "Le silence dure des mois. Puis un message anodin rompt la glace.", { bonheur: -1, rel: { ami: -3 } }),
    D("Couper les ponts", "✂️", "Tu bloques son numéro. Un peu de liberté, un peu de vide.", { bonheur: -3, honnete: 1, rel: { ami: -35 } }),
  ],
});

ev("bande_voyage_ensemble", {
  ages: [18, 75], tags: ["monde", "amitie"], ic: "🧳✈️", w: 3, who: { ami: "friend" }, once: false, cool: 8, need: { money: [1500, null] },
  t: "$ami te propose un grand voyage sans programme précis. Une tente, un sac à dos et l'envie de se perdre. Vous partez demain si tu dis oui.",
  c: [
    D("Partir sans réfléchir", "🎒", "Trois semaines de fous rires, de galères et de levers de soleil. Vous rentrez transformés.", { bonheur: 9, courage: 3, creatif: 2, argent: -1500, rel: { ami: 18 } }),
    D("Proposer un voyage plus organisé", "🗺️", "Des hôtels, des horaires, un plan B. Un voyage sans surprise.", { bonheur: 4, prudent: 2, argent: -1800, rel: { ami: 8 } }),
    D("Rester chez toi", "🏠", "Tu regardes ses photos avec un petit pincement.", { bonheur: -1, rel: { ami: -5 } }),
  ],
});

ev("bande_lance_entreprise", {
  ages: [20, 60], tags: ["monde", "amitie", "argent"], ic: "💡🤝", w: 2.5, who: { ami: "friend" }, once: false, cool: 8, need: { money: [2000, null] },
  t: "$ami a une idée de génie, une application qui dit aux gens quel fromage manger selon leur humeur. Il cherche un associé et ne jure que par toi.",
  c: [
    C("Investir 2 000 €", "💶", [O(0.3, "L'application cartonne. Vous vendez la start-up à prix d'or.", { argent: 20000, bonheur: 7, repute: 4, rel: { ami: 15 } }), O(0.7, "L'application plante, les serveurs aussi.", { argent: -2000, bonheur: -2, rel: { ami: 5 } })], { risk: 2, cost: 2000 }),
    D("Offrir ton aide gratuitement", "🤝", "Tu l'aides à tester l'application pendant les week-ends. Précieux et gratifiant.", { bonte: 2, bonheur: 3, rel: { ami: 10 } }),
    D("Refuser avec honnêteté", "🙅", "Tu lui expliques tes doutes. Il boude, puis comprend.", { honnete: 2, prudent: 2, rel: { ami: -3 } }),
  ],
});

ev("bande_trahison", {
  ages: [16, 80], tags: ["monde", "amitie"], ic: "🗡️😔", w: 2, who: { ami: "friend" }, once: false, cool: 10,
  t: "Tu apprends que $ami a répété un secret que tu lui avais confié. Tout le groupe est au courant. Les regards en disent long.",
  c: [
    D("L'affronter en face", "🔥", "Une discussion houleuse, des larmes, puis des excuses franches.", { courage: 3, honnete: 2, rel: { ami: -5 } }),
    D("Pardonner en silence", "🕊️", "Tu avales la pilule. Le secret est mort, l'amitié survit.", { bonte: 3, bonheur: -1, rel: { ami: 4 } }),
    C("Te venger avec un secret à lui", "😈", [O(0.5, "Le coup est parfait. Il comprend la leçon.", { bonte: -3, honnete: -2, bonheur: 2, rel: { ami: -25 } }), O(0.5, "Le groupe te donne tort, tu passes pour le méchant.", { repute: -5, bonte: -3, bonheur: -3, rel: { ami: -30 } })], { risk: 2 }),
  ],
});

ev("bande_presentation_amour", {
  ages: [18, 55], tags: ["monde", "amour"], ic: "💞🍷", w: 2.5, who: { ami: "friend" }, need: { single: true }, once: false, cool: 8,
  t: "$ami est certain{$ami:|e} d'avoir trouvé ton âme sœur. Il organise un dîner à quatre, avec la personne en question, une nappe à fleurs et un air de ne pas y toucher.",
  c: [
    C("Jouer le jeu avec le sourire", "😊", [O(0.4, "Le courant passe, vous échangez vos numéros.", { bonheur: 6, charme: 2, sociable: 2, flag: "rencontre_amie" }), O(0.6, "Aucune étincelle, mais un très bon repas.", { bonheur: 2 })]),
    D("Trouver une excuse pour partir tôt", "🕐", "Tu invoques une réunion à l'aube. Ton ami n'est pas dupe.", { honnete: -1, rel: { ami: -3 } }),
    D("Demander à $ami d'arrêter", "🛑", "Tu poses des limites avec douceur. Il comprend, déçu.", { honnete: 2, prudent: 1 }),
  ],
});

ev("bande_ami_malade", {
  ages: [20, 85], tags: ["monde", "amitie", "sante"], ic: "🏥💐", w: 2, who: { ami: "friend" }, once: false, cool: 8,
  t: "Tu apprends que $ami est hospitalisé{$ami:|e} pour un problème sérieux. La nouvelle te cueille à froid. Le téléphone reste sur ta main longtemps.",
  c: [
    D("Aller le voir tout de suite", "🚪", "Tu passes l'après-midi à son chevet, avec des chocolats et des blagues nulles.", { bonte: 4, bonheur: 2, rel: { ami: 22 } }),
    D("Envoyer des messages quotidiens", "💌", "Un petit mot, chaque jour. Il les garde tous.", { bonte: 2, rel: { ami: 10 } }),
    D("Reporter la visite", "📆", "Tu te dis que tu iras demain. Demain devient trois semaines.", { bonte: -2, bonheur: -2, rel: { ami: -10 } }),
  ],
});

ev("bande_ami_etranger", {
  ages: [20, 65], tags: ["monde", "amitie"], ic: "🌍👋", w: 2, who: { ami: "friend" }, once: false, cool: 10,
  t: "$ami déménage à l'autre bout du monde pour un nouveau travail. Un dernier verre, un dernier câlin, une valise ouverte sur le lit. Les au revoir sont toujours étranges.",
  c: [
    D("Promettre de lui rendre visite", "✈️", "Tu tiens parole l'année suivante. Les retrouvailles sont fabuleuses.", { bonheur: 4, argent: -1200, rel: { ami: 12 } }),
    D("Rester en contact par écrit", "✉️", "Des lettres, des messages, des photos. L'amitié survit aux fuseaux horaires.", { bonheur: 2, rel: { ami: 5 } }),
    D("Se promettre de se revoir un jour", "🤞", "Chacun reprend sa vie. Les années filent.", { bonheur: -2, rel: { ami: -10 } }),
  ],
});

ev("bande_rival_coup", {
  ages: [14, 70], tags: ["monde", "rivalite"], ic: "😈🏁", w: 3, who: { rival: "rival" }, once: false, cool: 6,
  t: "$rival te défie à nouveau, devant tout le monde. Cette fois, il s'agit d'une partie d'échecs, d'une dégustation de fromage et d'une course en sacs de pommes de terre.",
  c: [
    C("Relever le défi", "🔥", [O(0.5, "Tu gagnes haut la main. Tes amis te portent en triomphe.", { bonheur: 6, repute: 4, courage: 2, rel: { rival: -5 } }), O(0.5, "Tu perds, vexé{|e}. Le sac de patates est ton ennemi.", { bonheur: -3, repute: -2, rel: { rival: 5 } })], { risk: 1 }),
    D("Refuser avec dignité", "🧘", "Tu laisses passer. Il n'a pas l'air plus content.", { prudent: 2, bonheur: 1 }),
    D("Lui proposer une trêve", "🕊️", "Il hésite, puis accepte. Une rivalité devient amitié.", { bonte: 3, bonheur: 3, becomes: { rival: "friend" } }),
  ],
});

ev("bande_collegue_ami", {
  ages: [20, 62], tags: ["monde", "travail", "amitie"], ic: "☕🤝", w: 3, who: { collegue: "colleague" }, need: { job: true }, once: false, cool: 6,
  t: "À la pause déjeuner, $collegue t'invite à partager un repas. Vous parlez de séries, de vacances ratées et de la photocopieuse hantée du troisième étage. Un lien s'installe.",
  c: [
    D("Accepter et devenir proche", "🥗", "Vos déjeuners deviennent un rituel. Le travail paraît moins gris.", { bonheur: 5, sociable: 2, perf: 2, becomes: { collegue: "friend" } }),
    D("Rester cordial sans plus", "🙂", "Une relation agréable, sans confidences.", { bonheur: 1 }),
    D("Éviter, tu préfères manger seul{|e}", "🎧", "Tu mets des écouteurs. Le silence est reposant.", { prudent: 1, sociable: -1 }),
  ],
});
}

// ---------- 98_trash ----------
{
// Soirées, scandales et dérapages. Thèmes adultes, traités avec humour et sans rien montrer.
const { ev, flash, O, C, D } = require("../kit");

ev("trash_lendemain", {
  ages: [18, 50], tags: ["mature", "fete"], ic: "🥴🍾", w: 5, once: false, cool: 3,
  t: "Tu te réveilles sur un canapé inconnu, avec un cône de signalisation sur la tête, une moitié de moustache dessinée au feutre et aucun souvenir de la soirée. Ton téléphone affiche trente-sept messages.",
  c: [
    D("Reconstituer la soirée avec les messages", "🕵️", "Tu découvres que tu as chanté l'hymne national sur un toit. Cent vues, deux applaudissements.", { bonheur: 3, repute: 1, sante: -2 }),
    D("Rentrer discrètement et faire comme si de rien n'était", "🤫", "Personne ne saura jamais. Sauf les trois témoins et le chat.", { bonheur: 1, sante: -2 }),
    C("Poster une photo sur les réseaux", "📸", [O(0.5, "La photo fait rire tout le monde. Tu gagnes en popularité.", { repute: 4, bonheur: 4, charme: 1 }), O(0.5, "Ton patron voit la photo. Rendez-vous demain matin.", { repute: -4, perf: -4, bonheur: -3 })], { risk: 1 }),
  ],
});

ev("trash_tatouage", {
  ages: [18, 45], tags: ["mature", "fete"], ic: "💉😬", w: 3, once: true,
  t: "Après un pari stupide entre amis, tu te retrouves devant un tatoueur, un formulaire et une grande envie de dire non. Sur le mur, un dessin de dauphin portant un chapeau te regarde fixement.",
  c: [
    C("Aller jusqu'au bout", "🐬", [O(0.5, "Le dauphin est magnifique. Il devient ton emblème.", { courage: 3, bonheur: 4, charme: 1, flag: "tatoue" }), O(0.5, "Le dauphin ressemble à un poulet. Tu le regretteras longtemps.", { bonheur: -3, charme: -2, repute: -1, flag: "tatoue" })], { risk: 1, cost: 150 }),
    D("Te dégonfler avec honneur", "🐔", "Tu rentres chez toi, ta peau est intacte. Tes amis te traitent de poule.", { prudent: 2, bonheur: -1 }),
    D("Proposer un autre dessin", "✏️", "Tu choisis un petit symbole discret. Une bonne décision.", { creatif: 2, bonheur: 2, argent: -100, flag: "tatoue" }),
  ],
});

ev("trash_chantage_photo", {
  ages: [20, 65], tags: ["mature", "scandale"], ic: "📸😰", w: 2, once: false, cool: 12, need: { stat: { repute: [45, null] } },
  t: "Un message anonyme arrive. Il contient une photo de toi dans une situation embarrassante, prise lors d'une soirée oubliée. L'expéditeur réclame 5 000 € en échange de son silence.",
  c: [
    C("Payer discrètement", "💸", [O(0.5, "L'affaire s'arrête là. Personne ne saura rien.", { argent: -5000, bonheur: -3 }), O(0.5, "Un second message arrive deux mois plus tard. Le chantage recommence.", { argent: -5000, bonheur: -5, honnete: -1 })], { risk: 2, cost: 5000 }),
    D("Prévenir la police", "🚔", "L'enquête remonte jusqu'à un ancien collègue maladroit. La photo disparaît.", { honnete: 3, courage: 3, bonheur: 2, repute: 1 }),
    C("Publier toi-même la photo avec humour", "😂", [O(0.6, "Ta franchise désarme tout le monde. Le chantage perd tout son venin.", { repute: 5, courage: 5, bonheur: 5, charme: 1 }), O(0.4, "L'humour ne passe pas. Ta réputation en prend un coup.", { repute: -6, bonheur: -3 })], { risk: 2 }),
    D("Ignorer le message", "🙈", "L'expéditeur n'y donne pas suite. Tu as eu raison, ou de la chance.", { courage: 2, bonheur: -1 }),
  ],
});

ev("trash_video_gene", {
  ages: [16, 60], tags: ["mature", "scandale"], ic: "🎥😖", w: 3, once: false, cool: 8,
  t: "Une vidéo de toi, filmée à ton insu, fait le tour du quartier. On t'y voit danser sur une table en chantant faux, un manteau de fourrure sur le dos et un poisson dans la main.",
  c: [
    D("Assumer, rire de toi-même", "😅", "Tu partages la vidéo avec une légende drôle. Les gens adorent ton autodérision.", { repute: 5, bonheur: 4, courage: 3 }),
    D("Demander le retrait de la vidéo", "📧", "Après quelques courriers, la vidéo est supprimée. Il en reste des copies dans le monde.", { argent: -100, bonheur: -1, prudent: 2 }),
    C("En faire un spectacle", "🎭", [O(0.4, "Un producteur remarque ton talent et t'offre un contrat.", { repute: 7, argent: 3000, bonheur: 6, creatif: 3 }), O(0.6, "Personne n'apprécie. Tu deviens un meme triste.", { repute: -4, bonheur: -3 })], { risk: 1 }),
  ],
});

ev("trash_enterrement_vie", {
  ages: [22, 45], tags: ["mature", "fete"], ic: "🎊🍻", w: 3, once: false, cool: 6,
  t: "Tu es chargé{|e} d'organiser l'enterrement de vie de célibataire d'un proche. Budget de 2 000 €, un week-end à l'étranger, quinze amis et la consigne « faites en sorte que ça reste secret ».",
  c: [
    D("Organiser une soirée mémorable et raisonnable", "🥂", "Une belle fête sans dégâts. Le futur marié pleure de bonheur.", { sociable: 3, bonheur: 6, repute: 3, argent: -300 }),
    C("Tout miser sur une soirée démesurée", "🎰", [O(0.5, "La soirée est légendaire. On en parlera pendant trente ans.", { bonheur: 9, sociable: 4, repute: 5, argent: -1500, sante: -2 }), O(0.5, "Le futur marié se retrouve à l'autre bout de la ville en slip.", { bonheur: 3, repute: -3, argent: -1500, sante: -2 })], { risk: 2 }),
    D("Proposer un week-end à la campagne", "🌾", "Des randonnées, du barbecue, de belles discussions. Peu de folie, beaucoup de rires.", { bonheur: 4, sante: 1, argent: -200 }),
  ],
});

ev("trash_arnaque_amour", {
  ages: [22, 85], tags: ["mature", "amour", "scandale"], ic: "💔💻", w: 2, once: false, cool: 12, need: { single: true, money: [1000, null] },
  t: "Une belle inconnue te contacte en ligne et te jure un amour éternel après trois jours. Elle vit à l'étranger, son téléphone est en panne et elle a besoin de 1 500 € pour un billet d'avion.",
  c: [
    C("Envoyer l'argent", "💸", [O(0.15, "Elle existe, vous vous retrouvez. Une histoire d'amour improbable commence.", { bonheur: 8, argent: -1500, charme: 1 }), O(0.85, "Elle disparaît avec l'argent. La honte te ronge.", { argent: -1500, bonheur: -6, repute: -1, prudent: 4 })], { risk: 3, cost: 1500 }),
    D("Demander une vidéo en direct", "📹", "Elle esquive chaque fois. Tu coupes court, un peu triste mais sauf.", { intel: 2, prudent: 3, bonheur: -1 }),
    D("Bloquer et signaler", "🚫", "Tu protèges ta fierté et ton compte en banque.", { prudent: 3, honnete: 1 }),
  ],
});

ev("trash_bagarre_bar", {
  ages: [18, 55], tags: ["mature"], ic: "🍺👊", w: 3, once: false, cool: 8,
  t: "Dans un bar, un inconnu te bouscule et renverse ta bière sur ton plus beau pull. Il rit. Ses amis aussi. L'ambiance monte d'un cran.",
  c: [
    C("Répondre avec les poings", "👊", [O(0.35, "Tu mets le plus grand à terre. La salle applaudit.", { courage: 3, repute: 2, sante: -2 }), O(0.65, "Tu te retrouves avec un œil au beurre noir et une dent en moins.", { sante: -6, repute: -3, argent: -300 })], { risk: 2 }),
    D("Payer une tournée pour désamorcer", "🍻", "Les rires reviennent. Tu repars avec trois nouveaux amis.", { sociable: 3, argent: -60, bonheur: 3 }),
    D("Partir sans un mot", "🚶", "Tu quittes la salle la tête haute. Ton pull a l'odeur de la défaite.", { prudent: 2, bonheur: -1 }),
  ],
});

ev("trash_course_clandestine", {
  ages: [18, 45], tags: ["mature"], ic: "🏎️🌃", w: 2, once: false, cool: 10,
  t: "Un ami te propose une course clandestine sur un parking désert. Des voitures bricolées, des phares allumés, des paris échangés dans la pénombre.",
  c: [
    C("Participer au pari", "💵", [O(0.4, "Ton ami gagne. Tu empoches une jolie somme.", { argent: 1200, bonheur: 4 }), O(0.6, "Il perd. Tu perds aussi.", { argent: -600, bonheur: -2 })], { risk: 2 }),
    C("Participer à la course", "🏁", [O(0.3, "Tu gagnes ! Une gloire éphémère et un trophée en plastique.", { courage: 3, argent: 2000, repute: 2, bonheur: 5 }), O(0.5, "Tu perds, vexé{|e}, mais intact{|e}.", { bonheur: -2, courage: 1 }), O(0.2, "Un accident bête t'envoie à l'hôpital.", { sante: -10, argent: -1500, record: 1 })], { risk: 3 }),
    D("Rester spectateur", "👀", "Tu regardes en mangeant des chips. Ton ami revient en héros.", { bonheur: 2, prudent: 1 }),
  ],
});

ev("trash_liaison_secrete", {
  ages: [25, 65], tags: ["mature", "amour"], ic: "🤫💋", w: 2, once: false, cool: 10, need: { partner: true },
  t: "Un collègue te lance des regards de plus en plus appuyés. Un soir, après le travail, il te propose un dernier verre. Ton téléphone vibre, c'est un message tendre de ton partenaire.",
  c: [
    D("Refuser et rentrer chez toi", "🏠", "Tu rentres. Ton couple t'en est reconnaissant sans jamais savoir pourquoi.", { honnete: 3, bonheur: 2 }),
    C("Céder à la tentation", "🔥", [O(0.45, "Personne n'en sait rien. Le remords pèse un peu.", { honnete: -5, bonheur: -2 }), O(0.55, "L'affaire s'ébruite. Ton couple vole en éclats.", { honnete: -5, bonheur: -8, repute: -5, flag: "rupture_trahison" })], { risk: 3 }),
    D("Tout avouer à ton partenaire", "🕊️", "Une grande discussion, des larmes, une promesse. Votre couple se renforce.", { honnete: 4, bonheur: -2, courage: 3 }),
  ],
});

ev("trash_soiree_privee", {
  ages: [22, 60], tags: ["mature", "monde"], ic: "🥂🕶️", w: 2, once: false, cool: 8, need: { stat: { repute: [55, null] } },
  t: "Une invitation dorée atterrit dans ta boîte aux lettres. Une soirée privée dans un château, sur invitation, avec des masques, des inconnus et un champagne très cher.",
  c: [
    D("Y aller sans poser de questions", "🎭", "Une soirée de rêve. Tu repars avec trois cartes de visite et un mystérieux sourire.", { bonheur: 7, sociable: 3, charme: 2, repute: 2, argent: -150 }),
    C("Y aller pour faire des affaires", "💼", [O(0.5, "Tu décroches un contrat colossal avec un inconnu élégant.", { argent: 6000, ambition: 3, repute: 3 }), O(0.5, "Tu te retrouves mêlé{|e} à un scandale. Les journaux s'en emparent.", { repute: -6, bonheur: -2 })], { risk: 2 }),
    D("Décliner l'invitation", "🙅", "Tu restes chez toi, un livre à la main. Tu ne sauras jamais.", { prudent: 2, bonheur: 1 }),
  ],
});

ev("trash_pari_stupide", {
  ages: [16, 40], tags: ["mature", "fete"], ic: "🎲🤡", w: 3, once: false, cool: 5,
  t: "Entre amis, un pari absurde est lancé, traverser la place à reculons, déguisé{|e} en poulet, en chantant l'hymne à pleins poumons. La mise est de 100 €.",
  c: [
    C("Relever le défi", "🐔", [O(0.7, "Tu remportes le pari sous les acclamations. La vidéo circule pendant des semaines.", { argent: 100, repute: 2, courage: 3, bonheur: 5 }), O(0.3, "Tu tombes dans une fontaine devant le maire.", { repute: -3, bonheur: -1, courage: 2 })], { risk: 1 }),
    D("Refuser avec élégance", "🙅", "Tu laisses l'honneur à plus audacieux que toi.", { prudent: 2 }),
    D("Proposer un défi plus raisonnable", "🧠", "Tu proposes un concours de blagues. Ça fait un tabac.", { creatif: 2, bonheur: 3 }),
  ],
});

ev("trash_sugar", {
  ages: [18, 35], tags: ["mature", "argent"], ic: "💍💸", w: 1.5, once: true, need: { money: [null, 1500] },
  t: "Un homme fortuné, très élégant, te propose un arrangement singulier. Il paiera ton loyer, tes sorties et tes voyages en échange de ta compagnie, sans plus de précisions. Il sourit comme un chat.",
  c: [
    C("Accepter l'arrangement", "💰", [O(0.5, "Tu vis à ses frais pendant un an, le temps de te lancer. Tout reste correct.", { argent: 12000, bonheur: 3, honnete: -3, repute: -1 }), O(0.5, "Les exigences augmentent, tu quittes l'arrangement la tête basse.", { argent: 3000, bonheur: -6, honnete: -3, repute: -3 })], { risk: 2 }),
    D("Refuser net", "🚫", "Tu gardes ta dignité. Le loyer reste lourd.", { honnete: 3, courage: 2, bonheur: 0 }),
    D("Lui proposer un emploi à la place", "💼", "Il rit, puis accepte. Tu deviens son assistant{|e} personnel{|le}.", { argent: 4000, perf: 3, ambition: 2, bonheur: 2 }),
  ],
});

ev("trash_paparazzi_pris", {
  ages: [20, 60], tags: ["mature", "scandale"], ic: "📸🤦", w: 2, once: false, cool: 10, need: { stat: { repute: [60, null] } },
  t: "Un photographe t'a pris en photo dans une situation embarrassante, un gâteau à la main, un clown dans les bras, un verre de trop. Le titre du journal promet une « soirée choc ».",
  c: [
    D("Faire un communiqué sobre", "📰", "Tu rappelles les faits. L'affaire s'éteint en deux jours.", { honnete: 2, repute: 1 }),
    D("Faire un grand sourire à la presse", "😁", "Tu retournes la situation à ton avantage. Tu fais la une... du bon côté.", { repute: 4, charme: 2, bonheur: 3 }),
    C("Poursuivre en justice", "⚖️", [O(0.4, "Tu gagnes. Le journal verse une indemnité.", { argent: 6000, repute: 2, honnete: 1 }), O(0.6, "Le procès s'éternise et coûte cher.", { argent: -2000, bonheur: -3, repute: -1 })], { risk: 2 }),
  ],
});

ev("trash_message_3h", {
  ages: [20, 60], tags: ["mature", "amour"], ic: "📱🌙", w: 3, once: false, cool: 6, need: { single: true },
  t: "À trois heures du matin, ton téléphone vibre. Un message de ton ex, trois mots, un point d'interrogation. Tu réfléchis avec un soupçon de lucidité et beaucoup de fatigue.",
  c: [
    D("Répondre avec chaleur", "💬", "Une conversation sincère qui dure jusqu'à l'aube. Rien ne change, tout s'apaise.", { bonheur: 3, bonte: 1, sante: -1 }),
    D("Ignorer et dormir", "😴", "Le sommeil gagne. Au matin, tu n'y penses presque plus.", { sante: 1, prudent: 1 }),
    C("Répondre avec une blague cruelle", "😈", [O(0.5, "Il rit et ne revient jamais.", { bonheur: 2, bonte: -1 }), O(0.5, "Un drame de messages en capitales éclate.", { bonheur: -4, repute: -1 })], { risk: 1 }),
  ],
});

ev("trash_poker_nuit", {
  ages: [20, 65], tags: ["mature", "argent"], ic: "🃏🌃", w: 3, once: false, cool: 6, need: { money: [1000, null] },
  t: "Des amis t'invitent à une partie de poker dans une arrière-salle enfumée. La mise d'entrée est de 500 €. La banque tourne, les cartes claquent et un monsieur dort sur sa chaise, un cigare éteint à la main.",
  c: [
    C("Jouer sérieusement", "♠️", [O(0.4, "Tu rafles la mise. Les adversaires te serrent la main avec respect.", { argent: 2500, intel: 1, bonheur: 5 }), O(0.6, "Tu perds ta mise, doucement, avec élégance.", { argent: -500, bonheur: -2 })], { risk: 2, cost: 500 }),
    C("Bluffer à fond", "🎭", [O(0.3, "Ton bluff passe. Tu quittes la table avec un butin.", { argent: 4000, courage: 3, bonheur: 6 }), O(0.7, "Ton bluff est repéré en trois secondes.", { argent: -1000, bonheur: -3 })], { risk: 3, cost: 1000 }),
    D("Regarder et boire un jus d'orange", "🍊", "Tu observes les joueurs. Leurs tics te passionnent plus que les cartes.", { intel: 1, bonheur: 2 }),
  ],
});

ev("trash_voisin_bruit", {
  ages: [18, 70], tags: ["mature", "voisinage"], ic: "🔊😡", w: 3, once: false, cool: 6, who: { voisin: "neighbor" },
  t: "$voisin fait la fête chaque soir jusqu'à quatre heures. Basses énormes, rires, une trompette de temps en temps. Tu n'as pas fermé l'œil depuis trois nuits.",
  c: [
    D("Frapper à sa porte poliment", "🚪", "Il s'excuse, baisse le son et t'invite à la prochaine fête, plus tôt.", { bonheur: 2, sociable: 2, rel: { voisin: 8 } }),
    D("Appeler la police", "📞", "Une patrouille passe. La fête s'arrête, la rancune commence.", { bonheur: -1, rel: { voisin: -15 } }),
    C("Lui rendre la monnaie de sa pièce", "🥁", [O(0.5, "Un concert de batterie à six heures du matin. Il comprend.", { bonheur: 3, creatif: 1, rel: { voisin: -5 } }), O(0.5, "Il te répond avec une chorale, tu perds la partie.", { bonheur: -3, rel: { voisin: -10 } })], { risk: 1 }),
  ],
});

flash("Un inconnu t'offre un verre en échange d'une histoire drôle. Tu lui racontes celle du poisson.", { bonheur: 2, sociable: 1 }, { ages: [18, 70], tag: "mature" });
flash("Tu te réveilles avec un bonnet de père Noël en plein mois de juillet. Personne ne veut t'expliquer.", { bonheur: 1 }, { ages: [18, 50], tag: "mature" });
flash("Ton karaoké de la veille a fait le tour du quartier. Les voisins ont applaudi, sauf un.", { bonheur: 2, repute: 1 }, { ages: [18, 60], tag: "mature" });
flash("Tu retrouves un vieux tatouage fait un soir d'été. Il ressemble à un cornichon.", { bonheur: 0 }, { ages: [20, 70], tag: "mature" });
flash("Un taxi te ramène à 5 heures du matin et te fait la morale. Tu écoutes poliment.", { bonheur: 1, argent: -45 }, { ages: [18, 60], tag: "mature" });
}

// ---------- 99_sagas ----------
{
// Grandes histoires à plusieurs étapes. Chaque choix a des suites, immédiates ou plus tard.
const { ev, flash, O, C, D } = require("../kit");

// ======================================================
// 1. LA CARTE DU GRAND-ONCLE
// ======================================================
ev("saga_carte_debut", {
  ages: [18, 70], tags: ["saga", "loufoque"], ic: "🗺️🏴‍☠️", w: 3, who: { oncle: { kind: "grandparent", fresh: true, age: 84 } },
  t: "Ton grand-oncle $oncle, sur son lit de mort, te glisse une vieille carte froissée. « Tout est là, murmure-t-il. Mais méfie-toi des crabes. »",
  c: [
    D("Étudier la carte", "🔍", "La carte indique un point sur la côte, près de $ville. Un grand X, entouré de crabes dessinés.", { creatif: 2, next: "saga_carte_expedition" }),
    D("La ranger dans un tiroir", "🗄️", "Tu la laisses dormir. Peut-être qu'un jour...", { prudent: 2, later: { id: "saga_carte_tiroir", in: [3, 8] } }),
  ],
});
ev("saga_carte_tiroir", {
  chainOnly: true, tags: ["saga"], ic: "🗺️✨",
  t: "En vidant un tiroir, tu retrouves la carte. Elle a l'air plus ancienne et plus mystérieuse que dans ton souvenir.",
  c: [
    D("Se lancer enfin", "🚀", "Tu prépares ton sac, ta pelle et un sandwich.", { courage: 2, next: "saga_carte_expedition" }),
    D("La jeter", "🗑️", "Les crabes resteront tranquilles.", { prudent: 2 }),
  ],
});
ev("saga_carte_expedition", {
  chainOnly: true, tags: ["saga"], ic: "⛏️🦀",
  t: "Tu arrives sur la côte, la pelle sur l'épaule. Le vent siffle, les mouettes rient. Un vieux pêcheur te dit que d'autres chercheurs sont déjà venus.",
  c: [
    C("Creuser à l'endroit du X", "⛏️", [O(0.5, "Ta pelle heurte quelque chose de dur. Un coffre !", { next: "saga_carte_coffre" }), O(0.5, "Tu ne trouves qu'un vieux soulier. Mais les crabes t'observent...", { next: "saga_carte_crabes" })]),
    D("Interroger le pêcheur", "🎣", "Il te raconte une légende, puis te demande un billet en échange.", { argent: -20, intel: 1, next: "saga_carte_coffre" }),
    D("Renoncer", "🏃", "Les crabes avaient raison.", { courage: -1 }),
  ],
});
ev("saga_carte_crabes", {
  chainOnly: true, tags: ["saga", "loufoque"], ic: "🦀🦀",
  t: "Les crabes forment un cercle autour de toi, solennels. L'un d'entre eux porte une minuscule couronne. Il agite sa pince vers une grotte.",
  c: [
    D("Suivre le crabe-roi", "👑", "Il te mène à une grotte, où brille quelque chose.", { courage: 2, creatif: 2, next: "saga_carte_coffre" }),
    D("Fuir", "🏃", "Les crabes te regardent partir, déçus.", { courage: -1, bonheur: -1 }),
  ],
});
ev("saga_carte_coffre", {
  chainOnly: true, tags: ["saga"], ic: "💰📦",
  t: "Le coffre s'ouvre en grinçant. À l'intérieur, des pièces d'or, un parchemin, et un petit écriteau « Merci d'avoir cherché. Partage avec les crabes. »",
  c: [
    C("Tout garder", "🤑", [O(0.6, "Tu ramènes le magot. Les crabes pincent les fesses de ton ombre pendant des semaines.", { item: "lingot", argent: 6000, honnete: -2, bonheur: 4 }), O(0.4, "Un concurrent surgit et tente de te voler.", { next: "saga_carte_rival" })]),
    D("Partager avec les crabes", "🦀", "Tu laisses une partie du trésor sur la plage. Une marée magique emporte l'or, qui revient en légende.", { item: "bijou", argent: 2500, bonte: 5, bonheur: 7, repute: 3 }),
    D("Donner à une association", "🏛️", "Un musée expose le coffre. Ton nom figure sur la plaque.", { argent: 1200, repute: 6, bonte: 4, bonheur: 4 }),
  ],
});
ev("saga_carte_rival", {
  chainOnly: true, tags: ["saga"], ic: "🥷⚔️",
  t: "Un chasseur de trésors en gilet de sauvetage te barre la route. Il exige la moitié du butin, ou plus.",
  c: [
    C("Se battre", "🥊", [O(0.5, "Tu le mets en fuite. Le trésor est à toi.", { item: "lingot", argent: 5000, courage: 3, sante: -2 }), O(0.5, "Tu perds, et ta dignité aussi.", { sante: -4, bonheur: -3, argent: 800 })], { risk: 1 }),
    D("Partager", "🤝", "Une moitié chacun, tout le monde est content.", { item: "bijou", argent: 3000, bonte: 2, bonheur: 3 }),
    D("Le tromper avec une fausse carte", "🎭", "Il suit la fausse carte et tombe dans un étang.", { item: "lingot", argent: 6000, creatif: 3, honnete: -2, bonheur: 5 }),
  ],
});

// ======================================================
// 2. LE CHÂTEAU HUMIDE
// ======================================================
ev("saga_chateau_debut", {
  ages: [25, 75], tags: ["saga", "argent"], ic: "🏰💧", w: 2, need: { money: [3000, null] },
  t: "Un notaire t'apprend que tu as hérité d'un château. Il omet pudiquement de dire qu'il est humide, hanté et situé en bas d'une colline marécageuse.",
  c: [
    D("Aller le visiter", "🏰", "Le château est immense, vide, et sent le chien mouillé. Un fantôme en robe de chambre te salue.", { courage: 2, next: "saga_chateau_decision" }),
    D("Refuser l'héritage", "🙅", "Tu le laisses à la commune. La mairie te remercie.", { prudent: 3, repute: 1 }),
  ],
});
ev("saga_chateau_decision", {
  chainOnly: true, tags: ["saga"], ic: "🏰🔨",
  t: "Que faire de ce monument ? Le toit fuit en sept endroits, le fantôme veut qu'on garde son salon, et un promoteur te propose un chèque.",
  c: [
    C("Le transformer en hôtel de charme", "🏨", [O(0.5, "L'hôtel plaît aux touristes. Les fantômes sont un argument de vente.", { item: "chateau_fantome", argent: -15000, bonheur: 5, repute: 4, later: { id: "saga_chateau_hotel", in: [2, 4] } }), O(0.5, "Les travaux dévorent tout. Les clients arrivent trop peu.", { item: "chateau_fantome", argent: -25000, bonheur: -3, later: { id: "saga_chateau_hotel", in: [2, 4] } })], { cost: 8000, risk: 2 }),
    D("Vendre au promoteur", "💶", "Un chèque, un soupir de soulagement.", { argent: 90000, honnete: 0, bonheur: 4 }),
    D("S'y installer avec le fantôme", "👻", "Il t'apprend à jouer aux échecs et à déboucher les cheminées.", { item: "chateau_fantome", home: "own", bonheur: 6, creatif: 3, later: { id: "saga_chateau_fantome", in: [2, 5] } }),
  ],
});
ev("saga_chateau_hotel", {
  chainOnly: true, tags: ["saga"], ic: "🏨⭐",
  t: "Un guide de voyage prestigieux annonce la visite d'un inspecteur anonyme dans les prochaines semaines. L'enjeu est de taille.",
  c: [
    C("Tout astiquer", "✨", [O(0.5, "L'inspecteur adore. Cinq étoiles, réservations pour deux ans.", { argent: 25000, repute: 8, bonheur: 6 }), O(0.5, "Le fantôme se montre et l'inspecteur s'enfuit.", { argent: 2000, repute: -3, bonheur: 0 })], { risk: 1 }),
    D("Laisser faire", "🎲", "Le hasard décide. Il fait beau.", { argent: 6000, bonheur: 3 }),
  ],
});
ev("saga_chateau_fantome", {
  chainOnly: true, tags: ["saga", "loufoque"], ic: "👻🎩",
  t: "Le fantôme du château avoue qu'il garde un secret depuis des siècles. Dans les caves, une salle cachée contient quelque chose de précieux.",
  c: [
    C("Fouiller les caves", "🔦", [O(0.4, "Une cave remplie de bouteilles de vin d'un millésime incroyable.", { argent: 30000, bonheur: 6, repute: 3 }), O(0.6, "Surtout des toiles d'araignées et une collection de pantoufles.", { bonheur: 3, creatif: 2 })]),
    D("Laisser le secret au fantôme", "🤐", "Certains mystères sont faits pour durer.", { bonte: 2, bonheur: 4 }),
  ],
});

// ======================================================
// 3. LA VIDÉO VIRALE
// ======================================================
ev("saga_viral_debut", {
  ages: [12, 60], tags: ["saga", "loufoque"], ic: "📹🔥", w: 3,
  t: "Une vidéo de toi circule en ligne. On te voit éternuer sur un gâteau d'anniversaire, avec un air tragique. Elle atteint 3 millions de vues en une nuit.",
  c: [
    D("Assumer et surfer sur la vague", "🏄", "Tu deviens « la tête au gâteau ». Les marques t'appellent.", { repute: 8, charme: 2, next: "saga_viral_gloire" }),
    D("Demander le retrait de la vidéo", "🚫", "Tu passes des semaines à envoyer des mails. La vidéo disparaît, enfin.", { repute: -1, bonheur: -1 }),
    D("Ignorer le buzz", "🙈", "La vague passe. Tu retournes à ta tranquillité.", { prudent: 2 }),
  ],
});
ev("saga_viral_gloire", {
  chainOnly: true, tags: ["saga"], ic: "🌟📱",
  t: "Une grande marque de gâteaux t'invite à signer un contrat. Un animateur télé veut t'inviter. Les inconnus t'arrêtent dans la rue pour te dire « éternue ! ».",
  c: [
    C("Signer avec la marque", "✍️", [O(0.7, "Un contrat lucratif. Tu deviens l'égérie du gâteau.", { argent: 18000, repute: 6, next: "saga_viral_chute" }), O(0.3, "La marque fait faillite. Tu empoches l'avance.", { argent: 6000, repute: 2 })]),
    D("Aller à la télé", "📺", "Tu éternues en direct. L'audience explose.", { argent: 3000, repute: 5, charme: 2, next: "saga_viral_chute" }),
    D("Refuser tout", "🚪", "Tu préfères ta vie normale.", { prudent: 3, bonheur: 2 }),
  ],
});
ev("saga_viral_chute", {
  chainOnly: true, tags: ["saga"], ic: "📉😬",
  t: "L'attention retombe, un humoriste te parodie, et un journal ressort une vieille photo gênante. La célébrité est un ascenseur, et il redescend.",
  c: [
    C("Rebondir avec humour", "😄", [O(0.6, "Tu retournes la situation. Ton autodérision te rend adorable.", { repute: 5, bonheur: 5, creatif: 3 }), O(0.4, "Personne ne rit. Silence gêné.", { repute: -3, bonheur: -2 })]),
    D("Disparaître de la scène", "🌫️", "Tu t'effaces. Tu gardes l'argent, la dignité et un petit chat.", { argent: 1000, bonheur: 2, prudent: 2 }),
    D("Écrire un livre", "📖", "« Éternuer pour de bon ». Un succès d'estime.", { argent: 4000, creatif: 3, repute: 3 }),
  ],
});

// ======================================================
// 4. L'INVENTION GÉNIALE
// ======================================================
ev("saga_invention_debut", {
  ages: [18, 60], tags: ["saga", "argent"], ic: "💡🔧", w: 3, need: { stat: { creatif: [45, null] } }, roll: { objet: "objets" },
  t: "Dans ton garage, tu bricoles depuis des mois un appareil révolutionnaire, un $objet qui se plie tout seul et chante la Marseillaise. Il manque encore quelques boulons.",
  c: [
    C("Finaliser l'invention", "🔧", [O(0.55, "Ça marche ! Ton engin fonctionne et fait tourner les têtes.", { creatif: 3, next: "saga_invention_brevet" }), O(0.45, "L'engin explose dans un nuage de confettis. Les voisins applaudissent.", { creatif: 2, bonheur: 2, argent: -200 })]),
    D("Montrer à un ami ingénieur", "🧑‍🔧", "Il rit, puis se tait, puis veut en savoir plus.", { intel: 1, next: "saga_invention_brevet" }),
    D("La ranger", "📦", "Un jour, peut-être...", { prudent: 1 }),
  ],
});
ev("saga_invention_brevet", {
  chainOnly: true, tags: ["saga"], ic: "📜🏭",
  t: "Un industriel flaire la bonne affaire. Il t'invite à déjeuner, parle de « brevet », de « licence » et d'une vingtaine de zéros.",
  c: [
    C("Déposer un brevet seul{|e}", "📜", [O(0.5, "Le brevet est accordé. Tu fondes ta propre petite affaire.", { argent: -3000, item: { kind: "entreprise", name: "Ton invention", value: 50000 }, ambition: 3, next: "saga_invention_concurrent" }), O(0.5, "Le dossier est refusé, trop de papiers.", { argent: -1500, bonheur: -3 })], { cost: 1500, risk: 1 }),
    D("Vendre l'idée à l'industriel", "💶", "Tu empoches un gros chèque. Ton invention fera fortune sans toi.", { argent: 45000, bonheur: 5, ambition: 1 }),
    D("S'associer à lui", "🤝", "Il apporte les moyens, tu apportes le génie.", { item: { kind: "entreprise", name: "Associé à l'industriel", value: 70000 }, argent: 8000, ambition: 2, next: "saga_invention_concurrent" }),
  ],
});
ev("saga_invention_concurrent", {
  chainOnly: true, tags: ["saga"], ic: "🥷💼",
  t: "Un concurrent sort une copie à moitié prix. Il prétend avoir inventé le principe en premier. Les avocats flairent le sang.",
  c: [
    C("Aller en justice", "⚖️", [O(0.55, "Tu gagnes, avec dommages et intérêts.", { argent: 35000, honnete: 2, repute: 3 }), O(0.45, "Procès perdu, frais énormes.", { argent: -9000, bonheur: -4 })], { risk: 1 }),
    D("Baisser tes prix", "📉", "Tu perds en marge mais tu gardes tes clients.", { argent: 5000, prudent: 2 }),
    D("Innover encore plus", "🚀", "Une version 2.0 écrase la concurrence.", { creatif: 4, argent: 20000, ambition: 3 }),
  ],
});

// ======================================================
// 5. L'ÎLE DÉSERTE
// ======================================================
ev("saga_ile_debut", {
  ages: [20, 65], tags: ["saga", "voyage", "loufoque"], ic: "🏝️✈️", w: 2, need: { money: [1500, null] },
  t: "Le petit avion de ton voyage tousse, tressaute, et plonge vers l'océan. Tu te réveilles allongé{|e} sur le sable, avec trois noix de coco, un perroquet et un pilote en slip.",
  c: [
    D("Explorer l'île", "🌴", "Tu trouves de l'eau, des fruits, et un vieux bateau.", { courage: 3, next: "saga_ile_survie" }),
    D("Allumer un feu de détresse", "🔥", "La fumée monte, haute et épaisse.", { intel: 2, next: "saga_ile_survie" }),
  ],
});
ev("saga_ile_survie", {
  chainOnly: true, tags: ["saga"], ic: "🥥🪵",
  t: "Les jours passent. Le pilote a bâti une cabane, le perroquet te raconte des blagues douteuses. Il va falloir décider comment s'en sortir.",
  c: [
    C("Construire un radeau", "🛶", [O(0.6, "Après trois jours de navigation, tu aperçois un cargo.", { courage: 4, sport: 3, next: "saga_ile_retour" }), O(0.4, "Le radeau chavire. Tu regagnes l'île à la nage.", { sport: 2, sante: -3, courage: 2, next: "saga_ile_signal" })], { risk: 1 }),
    D("Faire des signaux", "🪞", "Un miroir, des pierres en forme de SOS. Ça pourrait marcher.", { creatif: 2, next: "saga_ile_signal" }),
    D("Profiter de la vie", "🏖️", "Tu pêches, tu dors, tu ris. Il n'y a rien à faire sinon vivre.", { bonheur: 5, sante: 2, next: "saga_ile_signal" }),
  ],
});
ev("saga_ile_signal", {
  chainOnly: true, tags: ["saga"], ic: "🚁📡",
  t: "Au bout d'un mois, un hélicoptère survole l'île. Tu agites ton drapeau fait d'un slip du pilote. Ils t'ont vu.",
  c: [
    D("Monter à bord", "🚁", "On te ramène en héros. Les journaux racontent ton histoire.", { repute: 4, bonheur: 5, next: "saga_ile_retour" }),
    D("Rester un jour de plus", "🌅", "Un dernier coucher de soleil sur ton île.", { bonheur: 6, next: "saga_ile_retour" }),
  ],
});
ev("saga_ile_retour", {
  chainOnly: true, tags: ["saga"], ic: "📺🏝️",
  t: "De retour chez toi, un producteur t'offre un contrat pour raconter ton aventure. Ton pilote veut y figurer. Le perroquet réclame des royalties.",
  c: [
    C("Écrire un livre", "📖", [O(0.5, "Un best-seller de librairie.", { argent: 18000, repute: 6, creatif: 3 }), O(0.5, "Quelques centaines d'exemplaires, dont ceux de ta famille.", { argent: 800, creatif: 2 })]),
    D("Vendre les droits à la télé", "📺", "Un téléfilm mal doublé, un chèque bien réel.", { argent: 12000, repute: 3 }),
    D("Tout raconter à tes proches", "🫂", "Ton récit devient un classique de repas de famille.", { bonheur: 5, sociable: 2 }),
  ],
});

// ======================================================
// 6. L'ARNAQUE DE L'AMI (PONZI)
// ======================================================
ev("saga_ponzi_debut", {
  ages: [22, 65], tags: ["saga", "argent"], ic: "🤝💸", w: 2, need: { money: [3000, null] }, who: { ami: "friend" },
  t: "$ami te parle d'un placement secret, le « Fonds Soleil Éternel ». Les intérêts sont de 20 % par mois et les témoignages sont enthousiastes. Les photos sont prises sur une plage.",
  c: [
    C("Investir un peu", "💶", [O(0.7, "Les premiers mois, les intérêts tombent. Tu es ravi{|e}.", { argent: 600, next: "saga_ponzi_tentation" }), O(0.3, "Le fonds disparaît dès le premier mois.", { argent: -2000, bonheur: -3, prudent: 3 })], { cost: 2000, risk: 2 }),
    D("Se renseigner d'abord", "🔍", "Tu découvres un procès en cours contre le fonds. Tu t'en tires.", { prudent: 4, intel: 2, rel: { ami: -3 } }),
    D("Refuser", "🙅", "Tu gardes tes économies.", { prudent: 2 }),
  ],
});
ev("saga_ponzi_tentation", {
  chainOnly: true, tags: ["saga"], ic: "🚀💸",
  t: "Les chiffres grimpent. $ami te presse de tout investir et d'y entraîner tes proches. Un doute te taraude, mais l'appât du gain parle fort.",
  c: [
    C("Tout investir", "🎰", [O(0.2, "Tu retires à temps, empochant un gros gain.", { argent: 15000, bonheur: 5 }), O(0.8, "Le fonds s'effondre. Tu perds tout.", { argent: -9000, bonheur: -6, prudent: 3, next: "saga_ponzi_chute" })], { risk: 3 }),
    D("Retirer ton argent maintenant", "🏃", "Tu sors avec un joli gain, tu laisses les autres.", { argent: 4000, prudent: 3, bonheur: 3, next: "saga_ponzi_chute" }),
  ],
});
ev("saga_ponzi_chute", {
  chainOnly: true, tags: ["saga"], ic: "🚔📰",
  t: "Le directeur du fonds est arrêté. Les journaux s'en emparent. Un avocat te contacte pour une procédure collective.",
  c: [
    D("Rejoindre l'action collective", "⚖️", "Tu récupères une petite partie de tes pertes.", { argent: 3000, honnete: 2 }),
    D("Renoncer à toute procédure", "🙈", "Tu ne veux plus en entendre parler.", { bonheur: -1, prudent: 2 }),
    D("Pardonner à ton ami", "🫶", "Il n'a pas voulu te nuire. L'amitié survit, abîmée.", { bonte: 3, bonheur: 2 }),
  ],
});

// ======================================================
// 7. LA CAMPAGNE ÉLECTORALE
// ======================================================
ev("saga_mairie_debut", {
  ages: [30, 75], tags: ["saga", "social"], ic: "🗳️🎤", w: 2, need: { stat: { repute: [40, null] } },
  t: "Le maire de $ville prend sa retraite. Tes voisins te supplient de te présenter. Une affiche te montre déjà avec un sourire peu naturel.",
  c: [
    D("Se présenter", "🗳️", "La campagne commence. Tracts, poignées de main, soupes populaires.", { ambition: 3, charme: 1, next: "saga_mairie_campagne" }),
    D("Décliner", "🙅", "Tu laisses la place à un autre.", { prudent: 2 }),
  ],
});
ev("saga_mairie_campagne", {
  chainOnly: true, tags: ["saga"], ic: "📢🧑‍🤝‍🧑",
  t: "Le dernier débat approche. Ton adversaire est un ancien boulanger qui promet du pain gratuit dans les cantines. La salle des fêtes est comble.",
  c: [
    C("Promettre des réformes audacieuses", "🏛️", [O(0.45, "Ton discours enthousiasme la salle.", { repute: 5, next: "saga_mairie_vote" }), O(0.55, "Trop ambitieux, on te trouve irréaliste.", { repute: -2, next: "saga_mairie_vote" })]),
    D("Attaquer l'adversaire", "🥊", "Ton discours est virulent. Les spectateurs sont partagés.", { honnete: -2, courage: 2, next: "saga_mairie_vote" }),
    D("Offrir un buffet gratuit", "🍰", "Tu perds en dignité mais gagnes en sympathie.", { argent: -600, sociable: 3, bonte: 1, next: "saga_mairie_vote" }),
  ],
});
ev("saga_mairie_vote", {
  chainOnly: true, tags: ["saga"], ic: "🗳️🎉",
  t: "Le soir du scrutin, les résultats sont serrés. La salle des fêtes bruisse. Le maire sortant tient le micro, un papier tremblant à la main.",
  c: [
    C("Attendre les résultats", "⏳", [O(0.5, "Élu{|e} maire ! Tu reçois l'écharpe tricolore sous les acclamations.", { run: (p, x, g) => require("../pouvoir").take(g, p, "maire"), repute: 10, bonheur: 8, ambition: 3, pub: "🗳️ $nom est élu(e) maire de $ville." }), O(0.5, "Battu{|e} de quelques voix. Tu salues avec élégance.", { repute: 3, bonheur: -2, courage: 2 })]),
  ],
});

// ======================================================
// 8. LE COUP DE FOUDRE FOU
// ======================================================
ev("saga_amour_debut", {
  ages: [18, 45], tags: ["saga", "amour"], ic: "💘🌹", w: 3, need: { single: true }, who: { crush: { kind: "crush", fresh: true, age: 26 } },
  t: "Dans le métro, tes yeux croisent ceux de $crush. Un sourire échangé. À la station suivante, $crush descend et laisse tomber un gant.",
  c: [
    D("Courir pour rendre le gant", "🧤", "Tu cours, bousculant quatre personnes. $crush se retourne et rit.", { courage: 2, charme: 1, next: "saga_amour_rencontre" }),
    D("Garder le gant en souvenir", "🤫", "Tu rentres chez toi avec un trésor. Un peu bizarre.", { creatif: 1, honnete: -1 }),
    D("Ne rien faire", "😶", "Le gant s'éloigne. Dommage.", { bonheur: -1 }),
  ],
});
ev("saga_amour_rencontre", {
  chainOnly: true, tags: ["saga"], ic: "☕🧤",
  t: "$crush te remercie, te propose un café et avoue que le gant était laissé exprès. « Je voulais voir si tu courais », dit-il en riant.",
  c: [
    D("Rire et accepter le café", "☕", "Vous parlez des heures. Vous échangez vos numéros.", { bonheur: 6, charme: 2, rel: { crush: 18 }, next: "saga_amour_couple" }),
    D("Vexé{|e}, refuser", "😤", "Tu repars la tête haute. Le gant reste dans sa main.", { bonheur: -1, rel: { crush: -8 } }),
  ],
});
ev("saga_amour_couple", {
  chainOnly: true, tags: ["saga"], ic: "💑🌆",
  t: "Vous passez des mois ensemble. Rires, balades, dîners. Un soir, $crush te dit qu'il a une proposition à te faire, et ses mains tremblent un peu.",
  c: [
    C("Écouter la proposition", "💍", [O(0.65, "Il te propose d'emménager ensemble. Tu dis oui.", { becomes: { crush: "partner" }, bonheur: 8, rel: { crush: 15 }, home: "location" }), O(0.35, "Il veut déménager à l'autre bout du monde. Tu hésites.", { bonheur: 0, next: "saga_amour_choix" })]),
    D("Prendre ton temps", "⏳", "Tu demandes quelques semaines. Il comprend, avec un sourire triste.", { prudent: 2, rel: { crush: -4 } }),
  ],
});
ev("saga_amour_choix", {
  chainOnly: true, tags: ["saga"], ic: "🌍💔",
  t: "L'offre est belle, mais elle t'éloigne de tout ce que tu connais. Tes amis, ton quartier, ta boulangerie préférée. Le cœur contre la raison.",
  c: [
    C("Le suivre", "✈️", [O(0.7, "Une vie nouvelle, des paysages inconnus. Vous êtes heureux.", { becomes: { crush: "partner" }, city: true, courage: 4, bonheur: 7 }), O(0.3, "Vous vous séparez au bout d'un an, loin de tout.", { city: true, bonheur: -4, courage: 3 })], { risk: 1 }),
    D("Rester", "🏡", "Vous vous quittez avec tendresse.", { prudent: 2, bonheur: -3, rel: { crush: -10 } }),
  ],
});

// ======================================================
// 9. LA POULE AUX ŒUFS D'OR (suite de la poule du couple et autres)
// ======================================================
ev("saga_licorne_debut", {
  ages: [8, 80], tags: ["saga", "loufoque"], ic: "🦄🌈", w: 2,
  t: "Une licorne minuscule trottine dans ton jardin, trempée de rosée. Elle te regarde avec des yeux interrogateurs, une carotte entre les dents.",
  c: [
    D("L'adopter", "🥰", "Elle te suit partout, laisse des paillettes sur le tapis.", { item: "licorne", bonheur: 6, creatif: 3, later: { id: "saga_licorne_voleur", in: [2, 5] } }),
    D("Appeler un vétérinaire", "📞", "Il vient, il pâlit, il part en courant.", { bonheur: 1, creatif: 1 }),
    D("L'ignorer", "🙈", "Elle repart dans la brume.", { bonheur: -1 }),
  ],
});
ev("saga_licorne_voleur", {
  chainOnly: true, tags: ["saga", "loufoque"], ic: "🦄🥷",
  t: "Un collectionneur véreux a repéré ta licorne. Une nuit, tu surprends un homme en cape qui tente de l'emmener par la fenêtre.",
  c: [
    C("Défendre ta licorne", "🥊", [O(0.6, "Tu fais fuir le voleur. La licorne te lèche le visage.", { courage: 4, bonheur: 6 }), O(0.4, "Le voleur s'enfuit avec la licorne.", { loseItem: "loufoque", bonheur: -7, courage: 2 })], { risk: 2 }),
    D("Appeler la police", "📞", "La police arrive, interloquée. Le voleur est cueilli.", { prudent: 2, bonheur: 3 }),
    D("Lui vendre la licorne", "💰", "Il paie une fortune. Tu as honte, un peu.", { sell: "loufoque", argent: 14000, bonte: -4, honnete: -3, bonheur: -2 }),
  ],
});

// ======================================================
// 10. LE CONCOURS DE LA TARTE
// ======================================================
ev("saga_tarte_debut", {
  ages: [10, 80], tags: ["saga", "loufoque"], ic: "🥧🏆", w: 3,
  t: "Le grand concours mondial de la tarte aux pommes a lieu à $ville cette année. Le premier prix est une tarte en or massif. Tu es sûr{|e} que ta recette secrète peut tout révolutionner.",
  c: [
    D("S'inscrire avec ta recette", "🥧", "Tu bricoles ta tarte pendant des semaines. Elle sent merveilleusement bon.", { creatif: 2, next: "saga_tarte_qualif" }),
    D("Aider un ami candidat", "🤝", "Tu deviens son assistant de choc. Votre duo est comique.", { bonte: 2, sociable: 2, next: "saga_tarte_qualif" }),
    D("Regarder de loin", "🍿", "Tu t'achètes une part dans la foule.", { bonheur: 2 }),
  ],
});
ev("saga_tarte_qualif", {
  chainOnly: true, tags: ["saga"], ic: "🥧👨‍⚖️",
  t: "Le jury, quatre pâtissiers moustachus, goûte ta tarte en silence. Le président finit par dire « Intéressant ». C'est le mot que tu craignais le plus.",
  c: [
    C("Attendre le verdict", "⏳", [O(0.5, "Tu passes en finale !", { creatif: 3, repute: 3, next: "saga_tarte_finale" }), O(0.5, "Éliminé{|e}. Le jury te donne tout de même une médaille de participation.", { bonheur: 1, creatif: 1 })]),
    C("Saboter la tarte du favori", "😈", [O(0.5, "Personne ne t'a vu. Ta tarte passe.", { honnete: -4, next: "saga_tarte_finale" }), O(0.5, "Tu es pris{|e} sur le fait. Disqualification.", { honnete: -4, repute: -6 })], { risk: 2 }),
  ],
});
ev("saga_tarte_finale", {
  chainOnly: true, tags: ["saga"], ic: "🥧👑",
  t: "La finale est retransmise en direct. Les caméras zooment sur ta tarte. Elle a l'air parfaite, ou presque. Un pigeon plane au-dessus de l'estrade.",
  c: [
    C("Présenter la tarte avec panache", "🎤", [O(0.4, "Tu remportes la tarte en or ! Elle brille comme un soleil.", { item: "tarte_or", repute: 8, bonheur: 9, creatif: 3 }), O(0.4, "Deuxième place, médaille d'argent et un bon d'achat.", { argent: 600, repute: 4, bonheur: 5 }), O(0.2, "Le pigeon renverse ta tarte en plein direct.", { repute: -1, bonheur: 2, creatif: 2 })], { risk: 1 }),
    D("Offrir ta tarte au public", "🎁", "La foule s'arrache les parts. Tu deviens un héros.", { bonte: 4, repute: 5, bonheur: 6 }),
  ],
});

flash("Tu repenses à cette étrange aventure. Les souvenirs les plus fous sont aussi les plus précieux.", { bonheur: 1 }, { ages: [18, 90], tag: "loufoque" });

// ======================================================
// Choix à tiroirs. Des décisions dont les suites reviennent des années plus tard, avec le rappel
// « Parce que tu as choisi de ... » affiché en haut de la scène.
{
const Cc = require("../core");

const PR = (x) => x.slots.proche;
const alive = (x) => !!(PR(x) && PR(x).alive);
const FAM = ["mere", "pere", "sibling", "child", "grandparent"];
const G = (n, m, f) => (n && n.gender === "f" ? f : m);
const leavePartner = (p) => {
  // la moitié actuelle devient un ex, avec le partage si l'on était mariés
  if (!p.partner || !p.partner.npc) return 0;
  const cur = p.npcs.find((n) => n.id === p.partner.npc);
  let cost = 0;
  if (cur && cur.kind === "spouse") { cost = Math.round(Math.max(0, p.cash) * 0.3); p.cash -= cost; p.mem.divorces = (p.mem.divorces || 0) + 1; }
  if (cur) { cur.kind = "ex"; cur.close = Math.min(cur.close, 15); cur.liaison = false; }
  p.partner = null;
  return cost;
};

// ======================================================
// LE RETOUR DE CEUX QU'ON A SORTIS DE SA VIE
// ======================================================
ev("proche_retour", {
  chainOnly: true, tags: ["famille"], ic: "🚪",
  t: (p, x) => {
    const n = PR(x);
    if (!n) return "Les années ont passé, et le passé frappe parfois à la porte.";
    if (!n.alive) return "Tu apprends que $proche est mort" + G(n, "", "e") + " il y a quelques semaines. Personne n'a pensé à te prévenir.";
    if (!n.out) return "$proche et toi vous croisez de nouveau. Les années ont adouci les angles, et vous parlez longtemps du passé.";
    if (FAM.includes(n.kind)) return "$proche se tient sur ton palier, après des années de silence. {$proche:Il|Elle} a vieilli et serre contre {$proche:lui|elle} un vieux carton de photos. « Je voulais juste te revoir une fois. »";
    if (n.kind === "ex") return "$proche réapparaît au détour d'une rue de $ville. Même sourire, quelques rides en plus. « On prend un café, pour le bon vieux temps ? »";
    if (n.kind === "rival" || n.kind === "enemy") return "$proche te recontacte, l'air presque gêné. « On s'est fait la guerre trop longtemps. Et si on enterrait tout ça ? »";
    return "Un message de $proche, des années après. « Je repense souvent à nous. Tu me manques, tu sais. »";
  },
  c: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return [
      D("Aller te recueillir", "🕯️", "Tu restes un long moment, seul{|e}, avec tout ce qui n'a pas été dit.", { bonheur: -3, bonte: 2 }),
      D("Tourner la page", "📕", "Tu fermes ce chapitre pour de bon.", { bonheur: -1, prudent: 1 }),
    ];
    if (!n.out) return [D("Profiter de ces retrouvailles", "☕", "Ça fait du bien de se retrouver.", { rel: { proche: 10 }, bonheur: 3 })];
    return [
      D("Lui rouvrir ta porte", "🤗", "Vous vous serrez longtemps dans les bras. Le temps perdu ne se rattrape pas, mais celui qui reste vous appartient.", { back: "proche", rel: { proche: 22 }, bonheur: 7, bonte: 3 }),
      D("Lui laisser une seconde chance en amour", "💞", "Vous recommencez, plus sages qu'avant. Cette fois, vous savez ce que vous risquez.", { back: "proche", becomes: { proche: "partner" }, bonheur: 9, later: { id: "proche_conquete_suite", in: [3, 6], keep: true, because: "de laisser une seconde chance à $proche" } }, { need: { single: true, fn: (pp, g, xx) => PR(xx) && PR(xx).kind === "ex" && pp.age >= 18 }, hid: true }),
      D("Lui claquer la porte au nez", "🚪", "La porte se referme. Tu entends ses pas s'éloigner dans l'escalier.", { courage: 2, bonheur: -2, later: { id: "proche_dernier_mot", in: [6, 14], keep: true, because: "de claquer la porte au nez de $proche" } }),
      D("L'écouter sans rien promettre", "👂", "Vous parlez une heure. Tu ne promets rien, {$proche:il|elle} repart avec un peu d'espoir.", { rel: { proche: 8 }, sociable: 1, later: { id: "proche_retour", in: [3, 6], keep: true, because: "d'écouter $proche sans rien promettre" } }),
    ];
  },
});

ev("proche_dernier_mot", {
  chainOnly: true, tags: ["famille"], ic: "🏥🕯️",
  t: (p, x) => (alive(x) ? "Un appel d'un hôpital de $ville. $proche est au plus mal et a demandé à te voir, une dernière fois peut-être." : "Une lettre arrive, écrite par $proche peu avant sa mort. Elle commence par ton prénom, et finit par « je ne t'en veux plus »."),
  c: (p, x) => (alive(x) ? [
    C("Y aller tout de suite", "🚗", [
      O(0.6, "Vous vous êtes tout dit. {$proche:Il|Elle} s'éteint le lendemain, apaisé{$proche:|e}. Toi aussi, un peu.", { back: "proche", kill: "proche", bonheur: 2, bonte: 4 }),
      O(0.4, "Contre toute attente, {$proche:il|elle} se rétablit. Vous rattrapez le temps perdu, comme si de rien n'était.", { back: "proche", rel: { proche: 30 }, bonheur: 9, bonte: 3 }),
    ]),
    D("Rester loin", "🧱", "Tu n'y vas pas. {$proche:Il|Elle} part sans te revoir. Tu y repenses plus souvent que tu ne l'aurais cru.", { kill: "proche", bonheur: -7, flag: "remords" }),
  ] : [
    D("Garder la lettre précieusement", "💌", "Tu la relis parfois, les soirs de pluie.", { bonheur: 3, bonte: 2 }),
    D("La brûler", "🔥", "Les cendres s'envolent. Il fallait que ça s'arrête.", { courage: 1, bonheur: -1 }),
  ]),
});

// ======================================================
// LA LIAISON SECRÈTE
// ======================================================
ev("proche_liaison", {
  chainOnly: true, tags: ["amour"], ic: "🤫💌",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive || !n.liaison) return "Ta liaison avec $proche s'est éteinte d'elle-même. Il ne reste qu'un numéro que tu n'oses pas effacer.";
    if (!p.partner) return "Te voilà seul{|e}. Plus besoin de te cacher avec $proche, mais est-ce que ça change tout ?";
    return "Ta liaison avec $proche dure depuis un moment. Les mensonges s'empilent, les messages s'effacent, et ta moitié commence à poser des questions.";
  },
  c: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive || !n.liaison) return [D("Effacer le numéro", "🗑️", "C'est mieux comme ça.", { honnete: 1 })];
    if (!p.partner) return [
      D("En faire une vraie histoire", "💞", "Vous sortez enfin au grand jour, main dans la main.", { becomes: { proche: "partner" }, run: (pp, xx) => { PR(xx).liaison = false; }, bonheur: 8, later: { id: "proche_conquete_suite", in: [3, 6], keep: true, because: "d'officialiser ta liaison avec $proche" } }),
      D("Y mettre fin", "✂️", "Sans le frisson du secret, il ne restait pas grand-chose.", { run: (pp, xx) => { PR(xx).liaison = false; }, rel: { proche: -15 } }),
    ];
    return [
      D("Tout avouer et partir avec $proche", "🧳", "Tu fais ta valise, tu dis la vérité, et tu pars. C'est violent, mais c'est honnête.", {
        run: (pp, xx) => { xx.vals.cout = leavePartner(pp); PR(xx).liaison = false; }, becomes: { proche: "partner" }, honnete: 3, bonheur: 4, repute: -3,
        later: { id: "proche_liaison_bilan", in: [3, 6], keep: true, because: "de tout quitter pour $proche" } }),
      D("Rompre la liaison", "✂️", "Tu mets fin à l'histoire. $proche ne répond plus à tes messages, et ta moitié ne saura jamais rien.", { run: (pp, xx) => { PR(xx).liaison = false; }, rel: { proche: -18 }, honnete: 2, bonheur: -3 }),
      C("Continuer en secret", "🤫", [
        O(0.45, "Ta moitié tombe sur un message. Tout explose en une soirée. Te voilà quitté{|e}.", { run: (pp, xx) => { const cur = pp.partner && pp.partner.npc ? pp.npcs.find((m) => m.id === pp.partner.npc) : null; leavePartner(pp); if (cur) { cur.close = 0; require("../proche").pushOut(null, pp, cur); } }, bonheur: -10, repute: -4 }),
        O(0.55, "Personne ne se doute de rien. Pour l'instant.", { bonheur: 2, honnete: -2, later: { id: "proche_liaison", in: [1, 3], keep: true, because: "de continuer ta liaison avec $proche en secret" } }),
      ], { risk: 2 }),
    ];
  },
});

ev("proche_liaison_bilan", {
  chainOnly: true, tags: ["amour"], ic: "🧳💭",
  t: (p, x) => {
    const n = PR(x);
    if (n && n.alive && p.partner && p.partner.npc === n.id) return "Des années ont passé depuis que tu as tout quitté pour $proche. Vous avez construit quelque chose, mais le passé revient parfois, au détour d'un anniversaire ou d'une photo.";
    return "Tu as tout quitté pour $proche, et pourtant vous n'êtes plus ensemble. Tu te demandes parfois si ça valait le coup.";
  },
  c: (p, x) => {
    const n = PR(x);
    if (n && n.alive && p.partner && p.partner.npc === n.id) return [
      D("Te dire que tu as eu raison", "🌅", "Tu regardes $proche et tu ne regrettes rien.", { bonheur: 8, rel: { proche: 8 } }),
      D("Demander pardon à ton ancienne moitié", "🙏", "Un message, des années après. La réponse arrive, courte, mais apaisée.", { bonte: 4, bonheur: 3, honnete: 2 }),
    ];
    return [
      D("Accepter et avancer", "🚶", "Tu as fait un choix, tu en assumes les suites.", { courage: 2, bonheur: 1 }),
      D("Te jurer de ne plus jamais refaire ça", "🤞", "Tu as appris quelque chose sur toi.", { honnete: 3, prudent: 2 }),
    ];
  },
});

// ======================================================
// APRÈS UNE CONQUÊTE
// ======================================================
ev("proche_conquete_suite", {
  chainOnly: true, tags: ["amour"], ic: "💘⏳",
  t: (p, x) => {
    const n = PR(x);
    if (n && n.alive && p.partner && p.partner.npc === n.id) return "Les années ont passé depuis que $proche et toi êtes ensemble. La passion des débuts s'est transformée. Reste à savoir en quoi.";
    return "Ton histoire avec $proche n'aura pas duré. Tu tombes sur une vieille photo de vous deux, et ton cœur se serre.";
  },
  c: (p, x) => {
    const n = PR(x);
    if (n && n.alive && p.partner && p.partner.npc === n.id) return [
      C("Demander $proche en mariage", "💍", [
        O((pp, xx) => 0.45 + PR(xx).close / 200, "{$proche:Il|Elle} dit oui, les larmes aux yeux. Vous vous mariez au printemps.", { becomes: { proche: "spouse" }, bonheur: 12, argent: -3000 }),
        O(0.25, "{$proche:Il|Elle} hésite, demande du temps. Le silence qui suit est long.", { rel: { proche: -10 }, bonheur: -5 }),
      ], { need: { fn: (pp, g, xx) => PR(xx) && PR(xx).kind !== "spouse" }, hid: true }),
      D("Partir vivre une aventure à deux", "🌍", "Six mois à l'autre bout du monde. Vous revenez plus proches que jamais.", { argent: -4000, rel: { proche: 15 }, bonheur: 10, sante: 2 }),
      D("Avouer que la flamme s'est éteinte", "🥀", "Vous vous quittez sans cris, avec une tendresse fatiguée.", { run: (pp) => { leavePartner(pp); }, bonheur: -4, honnete: 3, later: { id: "proche_retour", in: [5, 10], keep: true, because: "de quitter $proche quand la flamme s'est éteinte" } }),
    ];
    return [
      D("Garder un bon souvenir", "📷", "Ce qui a été vécu reste vécu.", { bonheur: 2 }),
      C("Tenter de recoller les morceaux", "🧩", [
        O(0.35, "$proche accepte un dîner, puis un deuxième. Vous voilà de nouveau ensemble.", { back: "proche", becomes: { proche: "partner" }, bonheur: 8 }),
        O(0.65, "$proche a refait sa vie. Vous vous souhaitez bonne chance.", { bonheur: -3 }),
      ], { need: { single: true, fn: (pp, g, xx) => alive(xx) && pp.age >= 18 }, hid: true }),
    ];
  },
});

// ======================================================
// LA REVANCHE DU RIVAL ÉCRASÉ
// ======================================================
ev("proche_revanche", {
  chainOnly: true, tags: ["social"], ic: "🦂",
  t: (p, x) => (alive(x) ? "$proche est revenu{$proche:|e}. Des années après que tu l'as fait tomber, {$proche:il|elle} a tout reconstruit, pierre par pierre, et {$proche:il|elle} n'a rien oublié." : "Tu apprends que $proche, que tu avais fait tomber, est mort{$proche:|e} dans la misère. Personne ne fait le lien avec toi. Sauf toi."),
  c: (p, x) => (alive(x) ? [
    D("Lui présenter des excuses sincères", "🙏", "{$proche:Il|Elle} te regarde longtemps, puis te tend la main. La hache est enterrée.", { back: "proche", becomes: { proche: "friend" }, rel: { proche: 25 }, bonte: 4, repute: -2 }),
    C("L'affronter une nouvelle fois", "⚔️", [
      O((pp) => 0.35 + (pp.stats.intel - 50) / 200, "Tu gagnes encore. Cette fois, {$proche:il|elle} quitte la ville pour de bon.", { repute: 6, courage: 3, argent: 5000 }),
      O(0.5, "{$proche:Il|Elle} a préparé sa revanche pendant des années. Ta réputation et ton compte en banque y passent.", { argent: (pp) => -Math.round(Math.max(0, pp.cash) * 0.2), repute: -9, bonheur: -6 }),
    ], { risk: 2 }),
    D("Acheter sa paix", "💼", "Un chèque, une poignée de main froide. Tu ne le reverras plus.", { argent: (pp) => -Math.max(2000, Math.round(Math.max(0, pp.cash) * 0.12)), prudent: 2 }),
  ] : [
    D("Vivre avec", "🌑", "Tu continues ta route, un peu plus lourd{|e}.", { bonheur: -4, bonte: 1 }),
    D("Faire un don en son nom", "🕊️", "Ça ne répare rien, mais c'est quelque chose.", { argent: -2000, bonte: 4, bonheur: 1 }),
  ]),
});

// ======================================================
// LA LETTRE À SOI-MÊME
// ======================================================
const snap = (p) => ({ net: Cc.netWorth(p), job: p.job ? p.job.title : null, age: p.age, partner: !!p.partner, bonheur: Math.round(p.stats.bonheur) });
ev("lettre_futur", {
  ages: [17, 40], tags: ["saga"], ic: "✉️⏳", w: 3,
  t: "Un atelier d'écriture propose un exercice étrange. Écrire une lettre à la personne que tu seras dans dix ans, qu'on t'enverra par la poste le moment venu.",
  c: [
    D("Écrire tes rêves les plus fous", "🌠", "Tu écris vite, sans te censurer. Fortune, amour, voyages, tout y passe.", { creatif: 2, run: (p) => { p.lettre = Object.assign(snap(p), { kind: "reves" }); }, later: { id: "lettre_ouverture", in: 10, because: "d'écrire une lettre à ton futur toi" } }),
    D("Écrire des conseils sérieux", "📝", "Tu te donnes des règles, des mises en garde, une liste de choses à ne jamais oublier.", { prudent: 2, run: (p) => { p.lettre = Object.assign(snap(p), { kind: "conseils" }); }, later: { id: "lettre_ouverture", in: 10, because: "d'écrire une lettre à ton futur toi" } }),
    D("Rendre une feuille blanche", "📄", "Le futur, on verra bien.", { courage: 1 }),
  ],
});
ev("lettre_ouverture", {
  chainOnly: true, tags: ["saga"], ic: "📬✉️",
  t: (p) => {
    const L = p.lettre || snap(p);
    const richer = Cc.netWorth(p) > L.net + 20000; const poorer = Cc.netWorth(p) < L.net - 5000;
    return "Le facteur dépose une enveloppe à ton nom, écrite de ta main il y a dix ans. " + (L.kind === "reves" ? "Tes rêves d'alors te sautent au visage." : "Tes conseils d'alors te regardent droit dans les yeux.") + " " + (richer ? "Depuis, tu as gagné beaucoup plus que tu ne l'imaginais." : poorer ? "Depuis, ta situation s'est dégradée." : "Depuis, ta vie a suivi son cours, sans révolution.") + (L.job && p.job && L.job !== p.job.title ? " Tu étais " + L.job.toLowerCase() + ", tu es maintenant " + p.job.title.toLowerCase() + "." : "");
  },
  c: [
    D("Te remettre en question", "🪞", "Tu relis la lettre trois fois, puis tu en écris une nouvelle, pour dans quinze ans.", { intel: 2, ambition: 3, run: (p) => { p.lettre = Object.assign(snap(p), { kind: "bilan" }); }, later: { id: "lettre_derniere", in: 15, because: "de te remettre en question en relisant ta lettre" } }),
    D("Sourire et la ranger", "🙂", "Tu étais touchant{|e}. Tu la ranges avec tes souvenirs.", { bonheur: 5 }),
    D("La brûler", "🔥", "Le passé ne te dit pas quoi faire.", { courage: 2, bonheur: -1 }),
  ],
});
ev("lettre_derniere", {
  chainOnly: true, tags: ["saga"], ic: "✉️🌅",
  t: (p) => {
    const L = p.lettre || snap(p);
    const up = Cc.netWorth(p) >= L.net; const happier = p.stats.bonheur >= L.bonheur;
    return "Une deuxième lettre arrive, celle que tu avais écrite en te remettant en question. " + (up && happier ? "Tu as tenu presque toutes tes promesses. Tu en as les larmes aux yeux." : up ? "Ton compte en banque a suivi, ton bonheur un peu moins." : happier ? "L'argent n'a pas suivi, mais tu es plus heureux{|se} qu'avant." : "La vie n'a pas été tendre, et la lettre le sait.");
  },
  c: [
    D("L'encadrer", "🖼️", "Elle trône dans ton salon. Les invités la lisent en silence.", { bonheur: 5 }),
    D("La lire à tes proches", "👨‍👩‍👧", "Tout le monde rit et pleure en même temps.", { bonheur: 6, sociable: 2 }),
  ],
});

// ======================================================
// L'INCONNU DE LA GARE
// ======================================================
ev("gare_inconnu", {
  ages: [18, 65], tags: ["saga"], ic: "🚉🧳", w: 3,
  t: "Sur un quai de gare, un inconnu en costume froissé t'aborde. Il a perdu son portefeuille et doit rentrer chez lui, à l'autre bout du pays. Il te demande deux cents euros et jure de te rembourser.",
  c: [
    D("Lui donner l'argent", "💶", "Il note ton adresse sur un ticket de métro, te serre la main et court vers son train.", { argent: -200, bonte: 3, later: { id: "gare_retour", in: [6, 14], because: "de donner deux cents euros à un inconnu sur un quai de gare" } }),
    D("Lui offrir un sandwich et un café", "🥪", "Il te remercie, un peu déçu, mais affamé.", { argent: -12, bonte: 1, later: { id: "gare_sandwich", in: [6, 14], p: 0.6, because: "d'offrir un sandwich à un inconnu sur un quai de gare" } }),
    D("Passer ton chemin", "🚶", "Tu as déjà entendu cette histoire.", { prudent: 2 }),
  ],
});
ev("gare_retour", {
  chainOnly: true, tags: ["saga"], ic: "📮💶",
  t: "Une enveloppe épaisse arrive, sans expéditeur. À l'intérieur, un ticket de métro jauni avec ton adresse, et une lettre. C'est l'inconnu de la gare.",
  c: [
    C("Ouvrir l'enveloppe", "✉️", [
      O(0.4, "Il est devenu riche, très riche. Il te rend ta mise au centuple, et te propose de miser sur sa prochaine affaire.", { argent: 20000, bonheur: 8, later: { id: "gare_affaire", in: [1, 2], because: "d'ouvrir l'enveloppe de l'inconnu de la gare" } }),
      O(0.4, "Il te rembourse avec un petit mot. « Vous m'avez sauvé ce soir-là. » Il y a quatre cents euros, le double.", { argent: 400, bonheur: 5, bonte: 2 }),
      O(0.2, "Il ne rend rien, mais te raconte sa vie. Il était au plus bas, ce soir-là. Ton geste l'a fait tenir.", { bonheur: 6, bonte: 3 }),
    ]),
  ],
});
ev("gare_sandwich", {
  chainOnly: true, tags: ["saga"], ic: "🥪📺",
  t: "À la télévision, un grand chef raconte ses débuts. « Un soir, sur un quai de gare, quelqu'un m'a offert un sandwich. Je n'avais plus rien. » Il montre une photo floue. C'est toi.",
  c: [
    D("Lui écrire", "✍️", "Il te répond et t'invite dans son restaurant étoilé, à vie.", { bonheur: 8, repute: 3, flag: "table_etoilee" }),
    D("Garder ça pour toi", "🤫", "Tu souris devant ta télévision. C'est déjà bien.", { bonheur: 4 }),
  ],
});
ev("gare_affaire", {
  chainOnly: true, tags: ["saga"], ic: "💼🚀",
  t: "L'ancien inconnu de la gare t'invite dans ses bureaux. Il lance une nouvelle affaire et te propose d'y entrer, avec dix mille euros.",
  c: [
    C("Miser les dix mille euros", "🎯", [
      O(0.35, "L'affaire décolle. Ta mise est multipliée par six.", { argent: 50000, ambition: 3, bonheur: 6 }),
      O(0.35, "L'affaire tient, sans plus. Tu récupères un peu plus que ta mise.", { argent: 2000 }),
      O(0.3, "L'affaire coule. Il s'excuse platement, et tu perds tout.", { argent: -10000, bonheur: -4 }),
    ], { risk: 2, need: { money: [10000, null] }, why: "Il faut dix mille euros" }),
    D("Décliner poliment", "🙅", "Vous restez en bons termes, et c'est déjà beaucoup.", { prudent: 2 }),
  ],
});

// ======================================================
// LA MAISON DU GRAND-PÈRE
// ======================================================
const gp = (p) => p.assets.find((a) => a.gpere);
ev("maison_gpere", {
  ages: [22, 60], tags: ["saga", "famille"], ic: "🏚️🌳", w: 3,
  t: "Ton grand-père te lègue sa vieille maison de campagne, à une heure de $ville. Dans son testament, une seule ligne. « Ne la vends pas, elle te le rendra. »",
  c: [
    D("Promettre de la garder", "🤞", "Tu récupères les clés, un peu ému{|e}. La maison sent le bois et la confiture.", { run: (p) => { p.assets.push({ id: "a" + (p.assetSeq = (p.assetSeq || 0) + 1), kind: "immo", name: "Maison du grand-père", value: 90000, cost: 0, upkeep: 1500, income: 0, gpere: 1 }); }, bonte: 2, later: { id: "maison_tempete", in: [4, 9], because: "de garder la maison de ton grand-père" } }),
    D("La vendre aussitôt", "💰", "Un acheteur se présente dans la semaine. Tu signes.", { argent: 80000, bonte: -3, later: { id: "maison_remords", in: [8, 15], because: "de vendre la maison de ton grand-père" } }),
    D("Refuser l'héritage", "🙅", "Trop de souvenirs, trop d'entretien. La maison revient à un cousin.", { prudent: 1, bonheur: -2 }),
  ],
});
ev("maison_tempete", {
  chainOnly: true, tags: ["saga", "famille"], ic: "⛈️🏚️",
  t: (p) => (gp(p) ? "Une tempête arrache la moitié du toit de la maison du grand-père. Le couvreur annonce vingt-cinq mille euros de travaux." : "Une tempête ravage la campagne près de $ville. Tu penses à la maison du grand-père, qui n'est plus à toi."),
  c: (p) => (gp(p) ? [
    D("Tout réparer", "🔨", "Les travaux durent des mois, mais la maison est plus belle qu'avant.", { run: (pp) => { const a = gp(pp); if (a) a.value += 20000; }, later: { id: "maison_valeur", in: [4, 9], because: "de réparer la maison de ton grand-père après la tempête" } }, { cost: 25000, credit: true }),
    D("En faire un gîte", "🛏️", "Quinze mille euros de travaux, et des touristes chaque été.", { run: (pp) => { const a = gp(pp); if (a) { a.income = 6000; a.name = "Gîte du grand-père"; } }, ambition: 2, later: { id: "maison_valeur", in: [4, 9], because: "de transformer la maison de ton grand-père en gîte" } }, { cost: 15000, credit: true }),
    D("La vendre en l'état", "🏷️", "Tu brises ta promesse. Un promoteur l'achète pour une bouchée de pain.", { run: (pp) => { const a = gp(pp); if (a) { pp.cash += 40000; pp.assets = pp.assets.filter((z) => z !== a); } }, bonte: -3, bonheur: -3 }),
  ] : [D("Hausser les épaules", "🤷", "Ce n'est plus ton histoire.", {})]),
});
ev("maison_valeur", {
  chainOnly: true, tags: ["saga", "famille"], ic: "🏡✨",
  t: (p) => (gp(p) ? "Le village du grand-père est devenu à la mode. Des citadins s'arrachent les maisons, et une agence te propose une somme folle pour la tienne." : "Le village du grand-père est devenu à la mode. Les prix ont triplé. Tu soupires."),
  c: (p) => (gp(p) ? [
    D("Tenir ta promesse", "🤞", "Tu refuses. La maison reste dans la famille, et sa valeur triple quand même.", { run: (pp) => { const a = gp(pp); if (a) a.value = Math.round(a.value * 3); }, bonte: 3, bonheur: 6 }),
    D("Vendre au prix fort", "💰", "Tu signes pour trois fois sa valeur. Ton grand-père avait raison, elle te l'a rendu.", { run: (pp) => { const a = gp(pp); if (a) { pp.cash += Math.round(a.value * 3); pp.assets = pp.assets.filter((z) => z !== a); } }, bonheur: 4 }),
  ] : [D("Passer à autre chose", "🚶", "Il y aura d'autres occasions.", { bonheur: -1 })]),
});
ev("maison_remords", {
  chainOnly: true, tags: ["saga", "famille"], ic: "📺🏡",
  t: "Dans un reportage télévisé, tu reconnais la maison de ton grand-père, devenue la maison d'hôtes la plus chère de la région. Le propriétaire raconte qu'il l'a achetée « à un héritier pressé ».",
  c: [
    D("Tenter de la racheter", "💸", "Le propriétaire accepte, pour le double de ce qu'il a payé.", { run: (p) => { p.assets.push({ id: "a" + (p.assetSeq = (p.assetSeq || 0) + 1), kind: "immo", name: "Maison du grand-père", value: 150000, cost: 160000, upkeep: 1500, income: 6000, gpere: 1 }); }, bonheur: 8, bonte: 2 }, { cost: 160000 }),
    D("Y passer une nuit en client", "🛏️", "Tu dors dans ta chambre d'enfant, à trois cents euros la nuit. Étrange sensation.", { argent: -300, bonheur: 3 }),
    D("Éteindre la télévision", "📴", "Tu ne veux pas savoir.", { bonheur: -3 }),
  ],
});

// ======================================================
// LE TÉMOIN
// ======================================================
ev("temoin_accident", {
  ages: [18, 70], tags: ["saga"], ic: "🚗💥", w: 3,
  t: "Un soir, à $ville, tu vois une voiture de sport renverser un cycliste et filer sans s'arrêter. Tu as eu le temps de lire la plaque. Le lendemain, tu apprends qu'elle appartient au fils d'une grande famille.",
  c: [
    D("Témoigner", "🗣️", "Tu te présentes au commissariat et tu donnes la plaque.", { courage: 3, honnete: 3, repute: 2, later: { id: "temoin_pression", in: [1, 3], because: "de témoigner contre le fils d'une grande famille" } }),
    D("Te taire", "🤐", "Tu n'as rien vu. C'est plus simple.", { honnete: -3, later: { id: "temoin_remords", in: [5, 11], because: "de te taire après l'accident" } }),
    D("Monnayer ton silence", "💰", "Un avocat élégant te remet une enveloppe bien garnie.", { argent: 15000, honnete: -6, later: { id: "temoin_chantage", in: [3, 9], because: "de monnayer ton silence après l'accident" } }),
  ],
});
ev("temoin_pression", {
  chainOnly: true, tags: ["saga"], ic: "🕴️📞",
  t: "Les avocats de la grande famille t'appellent, puis ton patron, puis ton propriétaire. On te fait comprendre que ta mémoire pourrait te jouer des tours.",
  c: [
    C("Maintenir ton témoignage", "🛡️", [
      O(0.6, "Le procès a lieu. Le fils est condamné, et ton nom circule comme celui d'une personne courageuse.", { repute: 10, courage: 3, bonheur: 4 }),
      O(0.4, "Tu tiens bon, mais tu perds ton travail sur un prétexte. Le procès, lui, est gagné.", { fire: true, repute: 6, bonheur: -4 }),
    ], { risk: 1 }),
    D("Revenir sur ta déposition", "🙈", "Tu dis que tu t'es trompé{|e}. Le cycliste ne sera jamais indemnisé.", { honnete: -5, bonheur: -5, argent: 5000 }),
  ],
});
ev("temoin_remords", {
  chainOnly: true, tags: ["saga"], ic: "🚲🕯️",
  t: "Un reportage parle du cycliste renversé il y a des années. Il ne remarche plus, et l'enquête n'a jamais abouti, faute de témoin.",
  c: [
    D("Aller enfin à la police", "🗣️", "Tu racontes tout. L'affaire est rouverte. Tu dors mieux.", { honnete: 5, courage: 3, repute: 3, bonheur: 4 }),
    D("Envoyer de l'argent anonymement", "✉️", "Une enveloppe sans nom. Ça ne répare pas tout.", { argent: -5000, bonte: 4, bonheur: 1 }),
    D("Changer de chaîne", "📺", "Tu te répètes que ce n'est pas ton problème.", { bonheur: -5, honnete: -2 }),
  ],
});
ev("temoin_chantage", {
  chainOnly: true, tags: ["saga"], ic: "📸🕴️",
  t: "Un journaliste frappe à ta porte. Il a retrouvé la trace de l'enveloppe. Il veut ton histoire, ou il publiera sans toi.",
  c: [
    D("Tout raconter", "🎙️", "L'affaire éclate. Tu es égratigné{|e}, mais la grande famille tombe.", { repute: -4, honnete: 5, courage: 3 }),
    D("Lui proposer de l'argent", "💸", "Il refuse et publie. Ton nom fait la une, avec le mot pot-de-vin.", { argent: -3000, repute: -12, bonheur: -6 }),
    D("Nier en bloc", "🙅", "Faute de preuve, l'article ne sort pas. Mais le journaliste te tient à l'œil.", { honnete: -3, bonheur: -2, prudent: 2 }),
  ],
});

// ======================================================
// LE PARI DE JEUNESSE
// ======================================================
ev("pari_jeunesse", {
  ages: [18, 30], tags: ["saga", "social"], ic: "🤝🍻", w: 3, who: { ami: "friend" },
  t: "Tard dans la nuit, $ami lève son verre. « Je te parie que je serai plus riche que toi à cinquante ans. Le perdant offre à l'autre le voyage de sa vie. »",
  c: [
    D("Tenir le pari", "🤝", "Vous topez là, devant témoins. Personne n'oubliera.", { rel: { ami: 6 }, ambition: 3, later: (p) => ({ id: "pari_echeance", in: Math.max(2, 50 - p.age), keep: true, because: "de tenir le pari de jeunesse avec $ami" }) }),
    D("Éclater de rire", "😂", "Tu trinques sans parier. L'argent, entre amis, c'est compliqué.", { rel: { ami: 2 }, prudent: 1 }),
  ],
});
ev("pari_echeance", {
  chainOnly: true, tags: ["saga", "social"], ic: "🎂🏆",
  t: (p, x) => (x.slots.ami && x.slots.ami.alive ? "Pour ses cinquante ans, $ami t'appelle. « Tu te souviens de notre pari ? » Il est temps de comparer." : "Tu as cinquante ans. Tu repenses au pari fait avec $ami, qui n'est plus là pour le voir."),
  c: (p, x) => {
    if (!x.slots.ami || !x.slots.ami.alive) return [D("Lever ton verre à sa mémoire", "🥂", "Tu offres le voyage à toi-même, en son honneur.", { argent: -3000, bonheur: 4 })];
    const mine = Cc.netWorth(p);
    return [
      C("Sortir les relevés de comptes", "📊", [
        O(mine > 250000 ? 0.75 : mine > 80000 ? 0.5 : 0.2, "Tu gagnes le pari. $ami t'offre un voyage inoubliable autour du monde.", { bonheur: 10, sante: 2, rel: { ami: 4 } }),
        O(mine > 250000 ? 0.25 : mine > 80000 ? 0.5 : 0.8, "Tu perds. $ami est plus riche que toi, et tu dois lui offrir le voyage de sa vie.", { argent: -8000, bonheur: -2, rel: { ami: 10 } }),
      ]),
      D("Proposer d'annuler et de partir ensemble", "✈️", "Pas de gagnant. Vous partez tous les deux, à frais partagés, comme à vingt ans.", { argent: -4000, bonheur: 8, rel: { ami: 15 } }),
    ];
  },
});

}
}
