// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 60_lunaire_trash ----------
{
// Délires et coups tordus. Les projets lunaires respectent le réglage de loufoquerie,
// les projets louches respectent le réglage des thèmes adultes.
const { reg, out, tier, net, brainy, artsy } = require("../lifekit");

const A = { ages: [18, 100], noprison: true };

// ---------- lunaires ----------
reg({ id: "pigeons", grp: "lunaire", tag: "loufoque", l: "Apprendre à parler aux pigeons", ic: "🕊️", d: "Roucoulements, graines de tournesol et une patience infinie.", need: { ages: [12, 100], noprison: true }, cool: 4, w: 3,
  outs: [out(0.5, "Au bout d'un an, un pigeon te répond. Il dit surtout qu'il a faim, mais c'est un début d'amitié.", { creatif: 3, bonheur: 4, bonte: 1 }), out(0.3, "Tu reçois un jour une lettre rédigée par un pigeon et décorée de fientes. Elle vaut une fortune pour un collectionneur dérangé.", { argent: 900, bonheur: 5, creatif: 2 }, true), out(0.2, "Les pigeons du quartier te suivent désormais partout, par centaines, avec une loyauté un peu inquiétante.", { repute: -2, bonheur: 3, sociable: 1 })] });
reg({ id: "religion_tarte", grp: "lunaire", tag: "loufoque", l: "Fonder la religion de la tarte aux pommes", ic: "🥧", d: "Un dogme, une recette et des fidèles qui apportent le dessert.", need: { ages: [25, 100], noprison: true }, cool: 5, w: 2, fit: (p) => (p.traits.creatif >= 50 && p.traits.sociable >= 50 ? 1.6 : 0.7),
  outs: [out(0.45, "Ta religion compte désormais quarante disciples, dont ta cousine qui y est surtout pour la crème. Les dons arrivent en nature et en espèces.", { argent: 2400, repute: 2, sociable: 3, creatif: 3, bonheur: 5 }, true), out(0.55, "Ta religion compte un seul fidèle, ton voisin. Il vient pour le thé et reste pour la tarte. Tu es un prophète heureux.", { creatif: 3, bonheur: 4, sociable: 1 })] });
reg({ id: "licorne_elevage", grp: "lunaire", tag: "loufoque", l: "Élever une licorne dans ton jardin", ic: "🦄", d: "Une crinière, une corne et un budget foin particulièrement élevé.", need: { ages: [18, 100], noprison: true, money: [10000, null] }, cost: 8000, cool: 8, w: 2, fit: (p) => (tier(p) >= 2 ? 1.1 : 0),
  outs: [out(1, "Une licorne arrive dans ton jardin dans un camion discret. Elle pose pour tes voisins et refuse de manger des carottes qui ne soient pas bio.", { item: "licorne", bonheur: 7, creatif: 2, repute: 2 }, true)] });
reg({ id: "dragonneau", grp: "lunaire", tag: "loufoque", l: "Adopter un dragonneau", ic: "🐉", d: "Écailles, petites flammes et un lit qui sent le soufre.", need: { ages: [20, 100], noprison: true, money: [30000, null] }, cost: 20000, cool: 10, w: 1, fit: (p) => (tier(p) >= 3 ? 1.2 : 0),
  outs: [out(1, "Un dragonneau s'installe dans ta cave. Il éternue des étincelles, ton assureur frémit et ta copine voit l'avenir en rose et orange.", { item: "dragonnet", bonheur: 8, courage: 3, repute: 3 }, true)] });
reg({ id: "yeti", grp: "lunaire", tag: "loufoque", l: "Partir chasser le yéti", ic: "👣", d: "Une expédition, du thé chaud et des jumelles qui fuient.", need: { ages: [18, 70], noprison: true, money: [2500, null] }, cost: 2000, cool: 5, w: 2, fit: (p) => (p.traits.courage >= 50 ? 1.5 : 0.6),
  outs: [out(0.15, "Tu aperçois une silhouette poilue, tu la photographies. La photo est floue, mais elle fait le tour du monde en une nuit.", { argent: 1500, repute: 5, courage: 3, bonheur: 6 }, true), out(0.85, "Tu ne vois pas de yéti, mais tu rencontres d'autres chasseurs de yétis, sans doute plus étranges que lui.", { courage: 2, sociable: 2, bonheur: 3, sante: -1 })] });
reg({ id: "mars", grp: "lunaire", tag: "loufoque", l: "Candidater pour un aller simple vers Mars", ic: "🚀", d: "Un dossier, un test d'aptitude et une envie de ne jamais payer de loyer sur Terre.", need: { ages: [20, 55], noprison: true }, cool: 5, w: 2, fit: (p) => (brainy(p) && p.stats.sante >= 55 ? 1.5 : 0.5),
  outs: [out(0.1, "Tu es retenu(e) sur la liste d'attente du premier voyage. On te remet un badge, un mug et une promesse de décollage dans vingt ans.", { repute: 4, courage: 3, bonheur: 6, intel: 1 }, true), out(0.9, "Ta candidature est refusée, avec une lettre très gentille qui conseille « de rester sur Terre pour l'instant ».", { courage: 1, bonheur: 1 })] });
reg({ id: "presidentielle_chats", grp: "lunaire", tag: "loufoque", l: "Te présenter à la présidentielle des chats", ic: "🐱", d: "Un programme de siestes, un slogan de croquettes.", need: { ages: [18, 100], noprison: true }, cool: 5, w: 2,
  outs: [out(0.5, "Tu obtiens 4 pour cent des voix des chats, ce qui est un score honorable. Plusieurs ronronnent à ton passage.", { repute: 3, creatif: 2, bonheur: 4 }), out(0.5, "Ton principal rival, un siamois, promet des poissons gratuits. Tu perds avec dignité.", { creatif: 2, bonheur: 2 })] });
reg({ id: "musee_chaussette", grp: "lunaire", tag: "loufoque", l: "Ouvrir un musée de la chaussette", ic: "🧦", d: "Orphelines, trouées, glorieuses. Chaque paire a son histoire.", need: { ages: [22, 100], noprison: true, money: [5000, null] }, cost: 4000, cool: 8, w: 2,
  outs: [out(0.35, "Ton musée devient une attraction locale, avec une boutique qui vend des chaussettes dépareillées au prix d'une paire.", { argent: -2500, item: { kind: "loufoque", name: "Musée de la chaussette", value: 18000, income: 1200 }, repute: 3, bonheur: 6, creatif: 3 }, true), out(0.65, "Le musée accueille trois visiteurs, dont deux inspecteurs de sécurité. Mais les chaussettes sont heureuses.", { creatif: 3, bonheur: 3 })] });
reg({ id: "machine_temps", grp: "lunaire", tag: "loufoque", l: "Construire une machine à voyager dans le temps", ic: "⏳", d: "Un garage, des câbles, un cœur d'artichaut qui sert de réacteur.", need: { ages: [20, 95], noprison: true, stat: { intel: [55, null] } }, cost: 1500, cool: 6, w: 2,
  outs: [out(0.1, "Ta machine fonctionne ! Elle te propulse trois minutes dans le futur. Tu rates le dîner, mais tu es en avance sur le dessert.", { intel: 4, bonheur: 8, repute: 3 }, true), out(0.9, "Ta machine explose dans un grand bruit de ressorts et de bonne volonté. Le garage ne s'en remettra pas, toi si.", { intel: 2, creatif: 2, bonheur: 1, sante: -1 })] });
reg({ id: "regime_fromage", grp: "lunaire", tag: "loufoque", l: "Suivre un régime 100 pour cent fromage", ic: "🧀", d: "Brie au petit déjeuner, comté au goûter et munster pour finir.", need: { ages: [16, 100], noprison: true }, cool: 5, w: 2,
  outs: [out(0.6, "Tu dis adieu à tes copains, qui ne supportent pas l'odeur, mais tu as découvert quarante-trois fromages dont l'un, absolument magique.", { bonheur: 5, sante: -3, sociable: -1, creatif: 1 }), out(0.4, "Tu es devenu(e) le meilleur testeur de fromages de ta ville. On te propose une chronique dans un journal très spécialisé.", { bonheur: 6, sante: -2, repute: 3, creatif: 2 }, true)] });
reg({ id: "ecrire_dieu", grp: "lunaire", tag: "loufoque", l: "Écrire une lettre à Dieu", ic: "💌", d: "Une adresse un peu floue, un timbre un peu cher.", need: { ages: [10, 100], noprison: true }, cool: 5, w: 2,
  outs: [out(0.6, "Tu reçois une réponse d'un facteur compatissant qui te dit « C'est noté ». Tu en es étrangement apaisé(e).", { bonheur: 4, bonte: 1 }), out(0.4, "Une autre réponse arrive, signée d'un moine de passage, qui t'invite à prendre un thé. Tu y vas, tu y restes trois heures.", { bonheur: 5, intel: 1, sociable: 1 })] });
reg({ id: "sosie", grp: "lunaire", tag: "loufoque", l: "Devenir sosie officiel d'une star", ic: "🕶️", d: "Une perruque, un accent travaillé et une démarche à toute épreuve.", need: { ages: [18, 70], noprison: true }, cool: 4, w: 2, fit: (p) => (p.stats.charme >= 55 ? 1.4 : 0.8),
  outs: [out(0.5, "On t'engage pour des soirées d'entreprise, où personne ne sait qui tu imites, mais tout le monde applaudit.", { argent: 2800, charme: 2, repute: 1, bonheur: 4 }), out(0.5, "Un jour, la vraie star te croise et te serre la main. Elle te demande de ne plus jamais utiliser sa voix.", { creatif: 2, bonheur: 3, repute: 2 }, true)] });
reg({ id: "fantome_coloc", grp: "lunaire", tag: "loufoque", l: "Cohabiter avec un fantôme poli", ic: "👻", d: "Il hante la cave, mais range la vaisselle.", need: { ages: [20, 100], noprison: true, noflag: "fantome_ami" }, cool: 8, w: 2,
  outs: [out(1, "Un fantôme s'installe chez toi, poli, discret, passionné de scrabble. Il corrige tes fautes, ce qui est pire que de mourir.", { flag: "fantome_ami", bonheur: 5, creatif: 2, sociable: 1 }, true)] });
reg({ id: "tresor_pirate", grp: "lunaire", tag: "loufoque", l: "Chercher un trésor de pirates", ic: "🏴‍☠️", d: "Une carte, une pelle, une croix qui marque l'endroit à peu près.", need: { ages: [14, 85], noprison: true }, cost: 800, cool: 4, w: 3, fit: (p) => (p.traits.courage >= 48 ? 1.3 : 0.8),
  outs: [out(0.07, "Ta pelle heurte un coffre. À l'intérieur, trois pièces d'or, un perroquet empaillé et une dette d'honneur envers le trésor.", { item: "bijou", bonheur: 8, courage: 3, argent: 4000, repute: 3 }, true), out(0.93, "Tu creuses toute l'année et tu trouves un os de dinosaure, ou de poulet, on ne sait plus. Tu es bronzé(e) et les genoux, eux, aussi.", { courage: 2, sport: 1, bonheur: 3 })] });
reg({ id: "moustache", grp: "lunaire", tag: "loufoque", l: "Participer au championnat du monde de moustache", ic: "👨", d: "Cire, brillantine et sérieux absolu.", need: { ages: [18, 90], noprison: true }, cool: 5, w: 2,
  outs: [out(0.25, "Tu remportes une médaille de bronze dans la catégorie « Gentleman fantaisiste ». Tu es adulé dans trois cafés du quartier.", { repute: 3, creatif: 2, bonheur: 5 }, true), out(0.75, "Tu es éliminé dès le premier tour, mais tu te lies d'amitié avec un homme dont la moustache dépasse les épaules.", { sociable: 2, bonheur: 3, creatif: 1 })] });
reg({ id: "ovni", grp: "lunaire", tag: "loufoque", l: "Camper en attendant des extraterrestres", ic: "🛸", d: "Une couverture, des jumelles et une grosse flemme.", need: { ages: [14, 90], noprison: true }, cool: 5, w: 2,
  outs: [out(0.1, "Une lumière traverse le ciel, silencieuse, immense. Tu la regardes sans respirer, puis elle se pose sur le toit de ton voisin, qui y arrive en tracteur.", { bonheur: 7, courage: 2, creatif: 2, repute: 2 }, true), out(0.9, "Rien ne se passe, mais tu apprends à connaître les étoiles et trois chauves-souris.", { bonheur: 3, intel: 1 })] });
reg({ id: "cirque_ete", grp: "lunaire", tag: "loufoque", l: "Rejoindre un cirque ambulant", ic: "🎪", d: "Roulottes, trapèzes et un lion qui lit la presse.", need: { ages: [16, 55], noprison: true, nojob: true, nostudy: true }, cool: 6, w: 3,
  outs: [out(0.7, "Tu pars en tournée, tu apprends à jongler et tu fais pleurer de rire une salle entière.", { job: { track: "cirque", level: 0, mul: 1 }, creatif: 4, courage: 2, sociable: 3, bonheur: 6 }, true), out(0.3, "Après un mois, le directeur du cirque te dit que le lion ne t'aime pas. Tu repars sans amertume.", { courage: 2, bonheur: 2 })] });

// ---------- affaires louches ----------
reg({ id: "magouille", grp: "louche", tag: "mature", l: "Magouiller", ic: "🕶️", d: "Tu te lances dans des affaires pas très nettes.", need: { ages: [16, 80], nostudy: true, noprison: true }, fx: { honnete: -4, courage: 1 }, hook: "scam", cool: 2, w: 3, fit: (p) => (p.traits.honnete < 55 ? 1.5 : 0.5) });
reg({ id: "fausses_montres", grp: "louche", tag: "mature", l: "Vendre de fausses montres de luxe", ic: "⌚", d: "Elles brillent, elles tiennent l'heure, à peu près.", need: { ages: [16, 70], noprison: true }, cool: 3, w: 3, fit: (p) => (p.traits.honnete < 55 ? 1.6 : 0.4),
  outs: [out(0.6, "Tes montres partent comme des petits pains chez les touristes. Tu rentres avec les poches pleines et une conscience assez légère.", { argent: 4200, honnete: -4, bonheur: 2 }), out(0.4, "Un client reconnaît ta contrefaçon et appelle la police. Tu t'enfuis sans tes montres, ni ta dignité.", { argent: -600, honnete: -3, repute: -6, bonheur: -4, record: 1 })] });
reg({ id: "contrebande", grp: "louche", tag: "mature", l: "Faire de la contrebande de fromages", ic: "🧀", d: "Des camions de nuit, des frontières et une odeur très signalétique.", need: { ages: [20, 70], noprison: true, nostudy: true }, cool: 4, w: 2, fit: (p) => (p.traits.courage >= 50 && p.traits.honnete < 55 ? 1.5 : 0.4),
  outs: [out(0.6, "Ta première livraison passe, par miracle, grâce à une odeur de brie plus puissante que le chien de la douane. Tu encaisses un beau paquet.", { argent: 7800, courage: 2, honnete: -4, bonheur: 4 }, true), out(0.4, "La douane te repère à trois kilomètres à cause de l'odeur. Tu paies une amende qui a un goût de roquefort.", { argent: -3000, honnete: -3, repute: -5, bonheur: -4, record: 1 }, true)] });
reg({ id: "pari_clandestin", grp: "louche", tag: "mature", l: "Parier dans un tripot clandestin", ic: "🃏", d: "Une arrière-salle, de la fumée et des regards qui calculent.", need: { ages: [21, 80], noprison: true, money: [1500, null] }, cost: 800, cool: 3, w: 3, fit: (p) => (p.traits.courage >= 48 ? 1.3 : 0.6),
  outs: [out(0.3, "Tu vides la banque du tripot, au regard noir d'un gros monsieur qui s'appelle « Dédé la Calculette ».", { argent: 5200, courage: 2, bonheur: 4 }, true), out(0.7, "Tu perds ta mise et un peu de dignité. Dédé la Calculette te donne une tape dans le dos et te reprend ton manteau.", { bonheur: -3, honnete: -1 })] });
reg({ id: "faux_diplome", grp: "louche", tag: "mature", l: "Te fabriquer un faux diplôme", ic: "📜", d: "Un tampon, du papier à en-tête et un nom de faculté imaginaire.", need: { ages: [20, 65], noprison: true, nostudy: true, school: false, maxedu: 4 }, cool: 8, w: 2, fit: (p) => (p.traits.honnete < 50 && p.school.edu < 4 ? 1.4 : 0),
  outs: [out(0.65, "Personne n'ouvre le dossier, personne ne questionne. Tu as un diplôme de plus, un peu de remords en moins.", { dipl: (p) => (p.school.edu < 3 ? "bac" : "licence"), honnete: -6, ambition: 2, flag: "faux_diplome" }, true), out(0.35, "Un recruteur zélé téléphone à la faculté. La faculté n'a jamais existé.", { honnete: -4, repute: -8, bonheur: -5, argent: -1500, record: 1 }, true)] });
reg({ id: "detournement", grp: "louche", tag: "mature", l: "Détourner un petit budget au bureau", ic: "🧾", d: "Quelques lignes dans un tableur, et un week-end en moins pour l'audit.", need: { ages: [24, 62], noprison: true, job: true }, cool: 5, w: 2, fit: (p) => (p.traits.honnete < 50 && ["finance", "public", "commerce", "immo"].includes(p.job.track) ? 1.8 : 0.3),
  outs: [out(0.6, "Les comptes tombent juste, enfin à peu près. Ta cagnotte secrète te permet quelques extras que tu ne peux avouer à personne.", { argent: 11000, honnete: -6, bonheur: 2 }), out(0.4, "L'audit découvre la combine. Tu es licencié(e) sur-le-champ, escorté(e) par un vigile qui avait l'air de te connaître.", { fire: true, honnete: -5, repute: -10, bonheur: -8, argent: -4000, record: 1 }, true)] });
reg({ id: "sabotage_collegue", grp: "louche", tag: "mature", l: "Saboter la promotion d'un collègue", ic: "🧨", d: "Un café renversé, une rumeur subtile, un dossier mal rangé.", need: { ages: [24, 60], noprison: true, job: true }, cool: 4, w: 2, fit: (p) => (p.traits.ambition >= 55 && p.traits.bonte < 55 ? 1.6 : 0.3),
  outs: [out(0.55, "Ton collègue rate son entretien, c'est toi que l'on promeut. Tu mets un moment à enlever l'odeur du café sur ta conscience.", { promote: true, honnete: -4, bonte: -3, ambition: 2, bonheur: 1 }, true), out(0.45, "Ton plan est découvert. Tout le service te regarde avec de petits yeux.", { honnete: -3, repute: -7, bonheur: -5, perf: -12 }, true)] });
reg({ id: "soiree_clandestine", grp: "louche", tag: "mature", l: "Organiser une soirée clandestine", ic: "🔊", d: "Un entrepôt, un son qui fait vibrer les murs et un videur qui vend des tickets.", need: { ages: [18, 45], noprison: true, nostudy: true }, cost: 1200, cool: 3, w: 3, fit: (p) => (p.traits.sociable >= 50 ? 1.5 : 0.6),
  outs: [out(0.6, "La soirée est un triomphe. Trois cents personnes dansent sur les cartons, ta cagnotte déborde.", { argent: 4800, sociable: 3, repute: 2, bonheur: 5 }, true), out(0.4, "La police débarque à trois heures du matin. Tu t'enfuis par le vide-ordures, avec la caisse et un peu de honte.", { argent: -600, courage: 2, honnete: -2, bonheur: -2 })] });
reg({ id: "incendie_assurance", grp: "louche", tag: "mature", l: "Mettre le feu à ta voiture pour l'assurance", ic: "🔥", d: "Un jerrican, une allumette, une plainte déjà rédigée.", need: { ages: [20, 70], noprison: true, asset: "voiture" }, cool: 6, w: 1, fit: (p) => (p.traits.honnete < 40 && tier(p) <= 2 ? 1.6 : 0),
  outs: [out(0.5, "L'assurance paie sans broncher. Tu as perdu ta voiture et une part de ta dignité, mais le chèque est bien là.", { loseItem: "voiture", argent: 9000, honnete: -6, bonheur: 1 }, true), out(0.5, "L'enquêteur flaire l'arnaque à vingt mètres. Tu perds ta voiture, ton assurance et ta tranquillité.", { loseItem: "voiture", argent: -2000, honnete: -5, repute: -9, bonheur: -6, record: 1 }, true)] });
reg({ id: "casse_bande", grp: "louche", tag: "mature", l: "Préparer un casse avec une bande", ic: "🏦", d: "Des plans sur une nappe, des masques en carton et des surnoms ridicules.", need: { ages: [20, 55], noprison: true, nostudy: true }, cool: 5, w: 1, fit: (p) => (p.record > 0 || p.traits.honnete < 35 ? 1.6 : 0),
  outs: [out(0.35, "Le casse réussit, avec un rien de chance et beaucoup d'audace. Tu disparais dans la nuit avec un sac de billets qui sentent la naphtaline.", { argent: 38000, courage: 3, honnete: -8, bonheur: 5, flag: { complice: 6 } }, true), out(0.4, "Le plan s'effondre à cause d'un perroquet qui répète tout. La bande se fait arrêter, dont toi.", { prison: 2, honnete: -6, repute: -12, bonheur: -8 }, true), out(0.25, "Tu abandonnes le casse à la dernière minute, de peur de glisser sur la moquette. Ton sens des responsabilités t'honore.", { honnete: -1, prudent: 2, bonheur: 1 })] });
reg({ id: "fausse_maladie", grp: "louche", tag: "mature", l: "Faire semblant d'être malade", ic: "🤒", d: "Un arrêt maladie, une toux crédible, un beau week-end.", need: { ages: [20, 65], noprison: true, job: true }, cool: 3, w: 3, fit: (p) => (p.traits.honnete < 55 ? 1.3 : 0.5),
  outs: [out(0.7, "Ton arrêt passe, ta toux inspire pitié et compassion. Tu reviens bronzé(e) de ta convalescence.", { bonheur: 4, honnete: -2, perf: -3 }), out(0.3, "Ton patron te croise à la plage avec une paille dans la bouche. Une semaine plus tard, tu reçois un avertissement.", { honnete: -2, repute: -3, perf: -10, bonheur: -3 })] });
}

// ---------- 70_senior_prison ----------
{
// Retraite, grand âge et vie derrière les barreaux
const { reg, out, tier, kidsCount } = require("../lifekit");
const C = require("../core");

const ret = { retired: true, noprison: true };
const old = { ages: [60, 120], noprison: true };

reg({ id: "jardin", grp: "loisir", l: "Jardinage et siestes", ic: "🌻", d: "Les tomates te comprennent.", need: ret, fx: { bonheur: 3, sante: 2 }, w: 5 });
reg({ id: "petits", grp: "famille", l: "Gâter les petits-enfants", ic: "🧸", d: "Tu fonds comme un chocolat chaud.", need: Object.assign({ rel: "child" }, ret), fx: { bonheur: 4, repute: 1 }, cost: 800, w: 5, fit: (p) => (C.findNpc(p, "child").some((n) => n.age >= 28) ? 1.4 : 0) });
reg({ id: "croisiere", grp: "voyage", l: "Croisière de rêve", ic: "🚢", d: "Une longue traversée (7 000 €).", need: ret, fx: { bonheur: 7, sante: 1 }, cost: 7000, hook: "trip", cool: 2, w: 4, fit: (p) => (tier(p) >= 2 ? 1.3 : 0) });
reg({ id: "bridge", grp: "social", l: "Tournoi de bridge", ic: "🃏", d: "Des cartes, des commentaires, et des adversaires qui ont tous plus de soixante-quinze ans.", need: old, cool: 2, w: 5,
  outs: [out(0.5, "Tu gagnes le tournoi du comité des fêtes. La coupe est plus lourde que toi, et ta partenaire n'en démord plus.", { intel: 2, sociable: 2, bonheur: 4, repute: 2 }, true), out(0.5, "Tu perds sans gloire, mais tes adversaires t'invitent à prendre le thé. Tu y retournes volontiers.", { intel: 1, sociable: 2, bonheur: 3 })] });
reg({ id: "memoires", grp: "arts", l: "Écrire tes mémoires", ic: "📖", d: "Une vie, trois cents pages, quelques chapitres supprimés par prudence.", need: { ages: [60, 120], noprison: true }, cool: 5, w: 4,
  outs: [out(0.7, "Tu écris tes souvenirs, en changeant les noms des gens vexants. Tes enfants lisent le livre d'une traite, avec une pointe d'émotion et de surprise.", { creatif: 3, bonheur: 5, rel: { child: 8 } }, true), out(0.3, "Ton livre est lu par six personnes, dont ta voisine, qui n'a pas aimé le chapitre sur elle.", { creatif: 2, bonheur: 3, repute: -1 })] });
reg({ id: "chorale", grp: "social", l: "Rejoindre la chorale de la paroisse", ic: "🎶", d: "Des cantiques, des partitions et un chef de chœur qui t'appelle « mon petit ».", need: { ages: [55, 120], noprison: true }, cool: 3, w: 4,
  outs: [out(1, "Tu chantes un peu faux mais avec cœur. Le concert de Noël est un petit triomphe, surtout pour la quête.", { creatif: 2, sociable: 3, bonheur: 4, sante: 1 })] });
reg({ id: "thermes", grp: "sante", l: "Aller aux thermes chaque semaine", ic: "♨️", d: "Des bains, des conversations et un maillot de bain qui date de Pompidou.", need: old, cost: 600, cool: 2, w: 4, fit: (p) => (p.stats.sante < 70 ? 1.5 : 0.8),
  outs: [out(1, "Les bains te font un bien fou, aux articulations et au moral. Tu y croises une amie d'enfance qui n'a rien oublié.", { sante: 4, bonheur: 4, sociable: 1 })] });
reg({ id: "voyage_nostalgie", grp: "voyage", l: "Revoir les lieux de ton enfance", ic: "🏘️", d: "La même place, la même boulangerie, mais plus le même boulanger.", need: old, cost: 900, cool: 4, w: 4,
  outs: [out(1, "Tu retrouves ta vieille école devenue supermarché, ton premier banc devenu parking, et ton premier amour devenu pharmacien. La vie est grande.", { bonheur: 5, sante: 0, creatif: 1 }, true)] });
reg({ id: "testament", grp: "famille", l: "Revoir ton testament", ic: "📜", d: "Un notaire, un stylo et une liste de gens qui seront très gentils ensuite.", need: { ages: [60, 120], noprison: true, money: [5000, null] }, cost: 400, cool: 5, w: 3,
  outs: [out(1, "Tu fais le tri entre ceux qui te rendent visite avec des fleurs et ceux qui viennent avec un tableau Excel. Le testament est limpide.", { prudent: 2, bonheur: 2 })] });
reg({ id: "dentier_pari", grp: "social", tag: "loufoque", l: "Organiser des courses de déambulateurs", ic: "🦽", d: "Une piste, une ligne d'arrivée, un public qui crie « Allez Gisèle ».", need: { ages: [70, 120], noprison: true }, cool: 4, w: 3,
  outs: [out(0.6, "La course est un grand moment de vitesse et de dignité. Gisèle gagne, comme toujours, avec un sourire de pilote.", { sante: 1, sociable: 3, bonheur: 5, repute: 2 }, true), out(0.4, "Un déambulateur dérape et finit dans la haie. Personne n'est blessé, la haie, elle, est vengeuse.", { sociable: 2, bonheur: 4 })] });

// ---------- prison ----------
const jail = { prison: true };
reg({ id: "bonne_conduite", grp: "prison", l: "Bonne conduite", ic: "🙇", d: "Tu fais profil bas. Peine adoucie.", need: jail, fx: { bonheur: -2, repute: 1, honnete: 2 }, hook: "goodbehavior", cool: 0, w: 6 });
reg({ id: "evasion", grp: "prison", l: "Préparer une évasion", ic: "🕳️", d: "Cuillère, courage et très peu de plan.", need: jail, fx: { courage: 3, sante: -1 }, hook: "escape", cool: 0, w: 4 });
reg({ id: "etudes_prison", grp: "prison", l: "Étudier derrière les barreaux", ic: "📓", d: "Les livres rendent libre, parfois.", need: jail, fx: { intel: 4, bonheur: -1 }, cool: 0, w: 5 });
reg({ id: "atelier_prison", grp: "prison", l: "T'inscrire à l'atelier de la prison", ic: "🧵", d: "Menuiserie, couture, ou fabrication de petits meubles en bois d'allumettes.", need: jail, cool: 1, w: 4,
  outs: [out(0.8, "Tu fabriques d'adorables petits meubles pour poupées. Le directeur de la prison en commande dix.", { creatif: 3, bonheur: 2, argent: 200 }), out(0.2, "Tu confectionnes une chaise qui s'effondre sous le poids du surveillant. Tu es suspendu(e) d'atelier pour un trimestre.", { creatif: 2, repute: -1, bonheur: -1 })] });
reg({ id: "sport_prison", grp: "prison", l: "Soulever de la fonte dans la cour", ic: "🏋️", d: "Des pompes, des barres, et des regards qui jugent ta posture.", need: jail, cool: 1, w: 4,
  outs: [out(1, "Tu t'entraînes tous les jours. Ton corps est plus fort, ton biceps plus intimidant, et personne ne te cherche d'ennuis.", { sport: 5, sante: 2, courage: 1, bonheur: 1 })] });
reg({ id: "lettre_dehors", grp: "prison", l: "Écrire à ceux du dehors", ic: "✉️", d: "Une lettre, un timbre, un espoir de réponse.", need: jail, cool: 1, w: 4,
  outs: [out(0.7, "Tu reçois enfin des nouvelles de quelqu'un qui n'a pas oublié ton nom.", { bonheur: 3, rel: { friend: 8 }, bonte: 1 }), out(0.3, "Tu écris dix lettres et tu n'obtiens qu'une réponse, d'une personne qui te demande quand tu rends le canapé.", { bonheur: 0 })] });
}

// ---------- 80_richesse ----------
{
// Des choix qui collent au niveau de fortune, aux dettes et à ce qui s'est passé dans les années précédentes.
// Un grand patrimoine ouvre des projets démesurés, un compte vide impose d'autres préoccupations,
// et les coups durs d'hier (ruine, deuil, chute) laissent des suites cohérentes.
const { reg, out, tier, net } = require("../lifekit");
const C = require("../core");

const adult = { ages: [20, 85], nostudy: true, noprison: true, school: false };
const ambitious = (p) => (p.traits.ambition >= 55 ? 1.4 : 0.9);
const bold = (p) => (p.traits.courage >= 55 ? 1.3 : 0.9);
const crooked = (p) => (p.traits.honnete < 45 ? 1.8 : p.traits.honnete < 65 ? 1 : 0.35);
const pct = (f, cap) => (p) => Math.round(Math.min(cap || 1e12, Math.max(0, net(p)) * f));
const yearsSince = (p, age) => (age === null || age === undefined ? 999 : p.age - age);

// ---------------------------------------------------------------------------------
// GRANDES FORTUNES
// ---------------------------------------------------------------------------------
reg({ id: "creer_empire", grp: "argent", l: "Lancer une entreprise démesurée", ic: "🏗️", d: "Avec ta fortune, tu peux voir très grand. Le secteur dépend de ton profil, et la mise de départ est à la hauteur de tes moyens.",
  need: Object.assign({ money: [250000, null], net: [700000, null], ages: [25, 78] }, { nostudy: true, noprison: true, school: false }), scene: "sys:startup", w: 9, cool: 3, fit: (p) => (tier(p) >= 4 ? 1.8 * ambitious(p) : 0) });

reg({ id: "poste_prestige", grp: "emploi", l: "Accepter un poste de prestige", ic: "🎩", d: "Ton nom ouvre des portes. On te propose des postes très haut placés, payés à la hauteur de ton statut.",
  need: Object.assign({ nojob: true, retired: false, ages: [25, 78], net: [700000, null] }, { noprison: true, nostudy: true }), scene: { id: "sys:jobhunt", vals: { reseau: true } }, w: 11, cool: 2, fit: (p) => (tier(p) >= 4 ? 1.8 : 0) });

reg({ id: "rachat_entreprise", grp: "argent", l: "Racheter une entreprise en difficulté", ic: "🏭", d: "Un bon coup, ou un gouffre. Les banquiers t'écoutent, ton comptable s'allume une cigarette.",
  need: Object.assign({ money: [450000, null], net: [900000, null], ages: [30, 78] }, { noprison: true, nostudy: true }), cost: 300000, cool: 4, w: 6, fit: (p) => (tier(p) >= 4 ? 1.5 * bold(p) : 0),
  outs: [
    out(0.4, "Tu redresses l'entreprise en dix-huit mois. Les employés t'adorent, les journaux parlent de toi, et la valeur grimpe en flèche.", { item: { kind: "entreprise", name: "Entreprise redressée", value: 900000 }, repute: 8, bonheur: 7, ambition: 3, pub: "🏭 $nom redresse une entreprise que tout le monde croyait perdue." }, true),
    out(0.4, "L'entreprise tient, sans éclat. Elle vit, elle paie ses salariés, et elle t'occupe l'esprit.", { item: { kind: "entreprise", name: "Entreprise rachetée", value: 330000 }, bonheur: 2 }),
    out(0.2, "Les comptes étaient truqués. L'entreprise coule en quelques mois, et ton chèque avec elle.", { bonheur: -9, repute: -4, prudent: 3 }, true),
  ] });

reg({ id: "fonds_investissement", grp: "argent", l: "Lancer un fonds d'investissement", ic: "📊", d: "Tu réunis l'argent de riches amis et tu promets monts et merveilles. L'exercice demande un peu de culot.",
  need: Object.assign({ money: [220000, null], net: [1500000, null], ages: [30, 78] }, { noprison: true, nostudy: true }), cost: 100000, cool: 5, w: 5, fit: (p) => (tier(p) >= 4 ? 1.4 * (p.stats.intel >= 55 ? 1.3 : 0.8) : 0),
  outs: [
    out(0.4, "Ton fonds tape dans le mille. Tes investisseurs te couvrent de fleurs, de caviar et de nouveaux chèques.", { argent: pct(0.15, 600000), repute: 5, bonheur: 6 }, true),
    out(0.4, "Le fonds fait un score correct. Pas de quoi faire la une, mais personne ne se plaint.", { argent: pct(0.03, 80000), bonheur: 2 }),
    out(0.2, "Une mauvaise année, des clients furieux et un article assassin. Tu rembourses de ta poche.", { argent: () => -150000, repute: -6, bonheur: -8 }, true),
  ] });

reg({ id: "reseau_clandestin", grp: "argent", l: "Prendre la tête d'un réseau clandestin", ic: "🕶️", d: "Un entrepôt, des chauffeurs discrets, des promesses chuchotées. Ça rapporte beaucoup. Ça finit parfois très mal.", tag: "mature",
  need: Object.assign({ money: [150000, null], net: [800000, null], ages: [28, 75] }, { noprison: true, nostudy: true }), cost: 80000, cool: 5, w: 6, fit: (p) => (tier(p) >= 4 ? 1.3 * crooked(p) : 0),
  outs: [
    out(0.4, "Ton réseau tourne à plein régime. Les billets arrivent dans des valises, et ton nom se murmure dans les ruelles avec respect.", { argent: pct(0.2, 900000), honnete: -8, repute: -3, bonheur: 4, flag: "parrain" }, true),
    out(0.3, "Le réseau fonctionne un peu, avec des rivaux qui grognent. Tu gagnes de quoi couvrir tes frais, et tu dors mal.", { argent: pct(0.04, 120000), honnete: -6, bonheur: -2 }),
    out(0.3, "La police fait une descente à l'aube. Tu passes plusieurs années en prison, et ton argent fond en frais d'avocat.", { prison: 5, argent: (p) => -Math.round(Math.max(0, net(p)) * 0.2), honnete: -8, repute: -12, bonheur: -10 }, true),
  ] });

reg({ id: "racheter_club", grp: "argent", l: "Racheter un club de football", ic: "⚽", d: "Un stade, des supporters passionnés et un entraîneur qui change toutes les trois semaines.",
  need: Object.assign({ money: [1500000, null], net: [3000000, null], ages: [35, 85] }, { noprison: true, nostudy: true }), cost: 1200000, cool: 12, w: 3, fit: (p) => (tier(p) >= 5 ? 1.4 : 0),
  outs: [
    out(0.25, "Ton club remporte un titre, après une finale hallucinante. Les supporters scandent ton nom sous la pluie.", { item: { kind: "entreprise", name: "Club de football", value: 1800000 }, repute: 14, bonheur: 10, pub: "⚽ $nom offre un titre à son club de cœur." }, true),
    out(0.5, "Le club se maintient, sans gloire. Tu paies des salaires de millionnaires à des joueurs qui font des passes en arrière.", { item: { kind: "entreprise", name: "Club de football", value: 900000 }, repute: 3, bonheur: 3 }),
    out(0.25, "Le club descend de deux divisions. Les supporters organisent une manifestation, devant chez toi.", { item: { kind: "entreprise", name: "Club de football", value: 250000 }, repute: -6, bonheur: -6 }, true),
  ] });

// ---------- les élections, avec un vrai poste à la clé ----------
// Une victoire donne le mandat, avec son titre, son revenu et la ligne de la gazette qui va avec. Une défaite ne donne rien.
// Maire et député sont ouverts à tout le monde, en plus du métier. Ministre et président deviennent l'activité principale.
// Les durées, les réélections et les affaires sont gérées dans pouvoir.js.
const PO = require("../pouvoir");
const gameOf = (a, b) => (b && b.players ? b : a);
reg({ id: "election_nationale", grp: "social", l: "Te présenter aux élections législatives", ic: "🏛️", d: "Une circonscription à gagner, des meetings, des slogans et des poignées de main par milliers. Une victoire te fait entrer à l'Assemblée comme député(e) pour cinq ans, en plus de ton métier.",
  need: { money: [15000, null], ages: [28, 80], noprison: true, nostudy: true, fn: (p) => !p.flags.pol_4 && (!PO.office(p) || PO.office(p) === "maire") }, cost: 15000, cool: 5, w: 4, fit: (p) => (p.stats.repute >= 45 || p.flags.pol_2 ? 1.3 : 0.7),
  outs: [
    out((p) => PO.chanceDepute(p), "Tu es élu(e) député(e). Tu entres à l'Assemblée, ton nom passe à la télévision et tu touches une indemnité chaque année pendant cinq ans. Le fauteuil est confortable, les dossiers lourds.", { repute: 12, bonheur: 6, ambition: 4, pro: { rep: 5, net: 5 }, run: (p, x, g) => PO.take(g, p, "depute"), pub: "🏛️ $nom est élu(e) député(e)." }, true),
    out((p) => 1 - PO.chanceDepute(p), "Tu perds au second tour, avec un score honorable. Les affiches sont déjà aux oubliettes, mais ton nom est connu de la circonscription.", { repute: 2, bonheur: -3, courage: 2, pro: { net: 1, rep: -1 } }),
  ] });

reg({ id: "election_presidentielle", grp: "social", l: "Te présenter à l'élection présidentielle", ic: "👑", d: "Une campagne nationale, des débats à la télévision et un pays entier à convaincre. Pour un(e) député(e) ou un(e) ministre qui a les moyens de sa campagne. Il n'y a qu'un seul président à la fois, et le sortant se défend. Le mandat dure cinq ans.",
  need: { money: [300000, null], ages: [38, 90], noprison: true, nostudy: true, noflag: ["president"], any: ["pol_3", "pol_4"] }, cost: 250000, cool: 6, w: 3, fit: (p) => (p.flags.pol_4 ? 2 : 1.2),
  outs: [
    out((p, a, b) => PO.chancePresidence(gameOf(a, b), p), "Tu es élu(e) président(e) de la République. Le pays t'a choisi(e), tu vis au palais et tes décisions comptent pour des millions de personnes. Si un autre joueur était en place, il perd la fonction.", { repute: 22, bonheur: 12, ambition: 5, pro: { rep: 8, net: 6 }, run: (p, x, g) => PO.take(g, p, "president"), pub: "🏛️ $nom est élu(e) président(e) de la République." }, true),
    out((p, a, b) => 1 - PO.chancePresidence(gameOf(a, b), p), "Tu perds au second tour de la présidentielle. Le score est honorable, la campagne t'a coûté cher et tu restes une figure de la vie politique.", { repute: 3, bonheur: -6, courage: 2, pro: { rep: -2, net: 2 }, pub: "🗳️ $nom échoue au second tour de la présidentielle." }, true),
  ] });

reg({ id: "holding_familiale", grp: "argent", l: "Mettre ta fortune dans une holding familiale", ic: "🗂️", d: "Un notaire, une pile de documents, et la promesse d'une fiscalité moins douloureuse.",
  need: Object.assign({ net: [2000000, null], ages: [40, 95] }, { noprison: true, nostudy: true }), cost: 25000, cool: 8, w: 3, fit: (p) => (tier(p) >= 5 ? 1.3 : 0),
  outs: [
    out(0.7, "L'architecture est complexe, mais elle fonctionne. Tu économises sur ta charge fiscale pendant des années.", { argent: pct(0.02, 200000), bonheur: 2, prudent: 2 }),
    out(0.3, "Le montage inquiète l'administration, qui ouvre un contrôle. Tu perds les économies attendues.", { bonheur: -3 }),
  ] });

// ---------------------------------------------------------------------------------
// PETITES BOURSES
// ---------------------------------------------------------------------------------
reg({ id: "aide_sociale", grp: "argent", l: "Monter un dossier d'aide sociale", ic: "📄", d: "Des formulaires, des tampons, des files d'attente. Mais ça peut sauver une fin de mois.",
  need: Object.assign({ net: [null, 8000], ages: [18, 90] }, { noprison: true, nostudy: true }), cool: 2, w: 7, fit: (p) => (tier(p) <= 1 ? 1.8 : 0),
  outs: [out(0.7, "Le dossier passe. Une aide arrive, pas de quoi faire des folies, mais assez pour respirer un peu.", { argent: 3600, bonheur: 2 }), out(0.3, "Il manque un document, puis un autre, puis une signature. Le dossier est refusé, ça sera pour l'année prochaine.", { bonheur: -3 })] });

reg({ id: "deux_boulots", grp: "emploi", l: "Cumuler deux petits boulots", ic: "🥱", d: "Le matin dans une boulangerie, le soir dans une salle de sport. Fatigant, mais ça paie le loyer.",
  need: Object.assign({ net: [null, 25000], ages: [18, 62] }, { noprison: true, nostudy: true }), cool: 2, w: 6, fit: (p) => (tier(p) <= 1 ? 1.6 : 0),
  outs: [out(1, "Tu enchaînes les journées de seize heures. Tu es épuisé, mais le compte en banque respire.", { argent: 7000, sante: -4, bonheur: -3, courage: 1 }, false)] });

reg({ id: "coup_de_main_famille", grp: "famille", l: "Demander un coup de main à la famille", ic: "🫶", d: "Appeler quelqu'un en essayant de ne pas avoir l'air d'en avoir besoin.",
  need: Object.assign({ net: [null, 10000], ages: [18, 70], rel: "family" }, { noprison: true }), cool: 3, w: 6, fit: (p) => (tier(p) <= 1 ? 1.6 : 0),
  outs: [out(0.7, "Quelqu'un te glisse une enveloppe, avec un sermon gentil. Tu respires.", { argent: 2200, bonheur: 2, rel: { mere: 2 } }), out(0.3, "On te prête un peu, avec une liste de reproches. L'argent est là, l'ambiance un peu moins.", { argent: 1200, bonheur: -2 })] });

reg({ id: "colocation_eco", grp: "logement", l: "Prendre un colocataire pour partager le loyer", ic: "🛋️", d: "Une personne de plus dans l'appartement, et une chaussette de plus dans l'évier.",
  need: Object.assign({ net: [null, 35000], ages: [18, 65], home: "rent" }, { noprison: true }), cool: 3, w: 5, fit: (p) => (tier(p) <= 1 ? 1.5 : 0.3),
  outs: [out(0.7, "Ton colocataire est sympa, et le loyer devient abordable. Vous apprenez à vivre à deux, ce qui est un sport.", { argent: 3500, bonheur: 1, sociable: 2 }), out(0.3, "Il laisse la vaisselle pour dix jours et ne paie pas sa part. Tu récupères le loyer, au prix de ta patience.", { argent: 1000, bonheur: -3 })] });

reg({ id: "asso_entraide", grp: "social", l: "Frapper à la porte d'une association d'entraide", ic: "🥫", d: "Des bénévoles formidables, un colis, et quelqu'un qui te regarde sans te juger.",
  need: Object.assign({ net: [null, 3000], ages: [14, 95] }, { noprison: true }), cool: 2, w: 7, fit: (p) => (tier(p) === 0 ? 2 : 0),
  outs: [out(1, "On t'accueille avec un repas chaud et un sourire. Ça ne règle pas tout, mais ça change une semaine entière.", { argent: 800, bonheur: 4, bonte: 2 })] });

reg({ id: "cagnotte", grp: "argent", l: "Lancer une cagnotte en ligne", ic: "📣", d: "Tu racontes ton histoire, tu publies une photo, et tu espères que quelqu'un clique.",
  need: Object.assign({ net: [null, 25000], ages: [18, 75] }, { noprison: true }), cool: 4, w: 4, fit: (p) => (tier(p) <= 1 ? 1.2 : 0),
  outs: [out(0.3, "Ton histoire fait le tour des réseaux. Des inconnus donnent, parfois généreusement, et tu pleures de gratitude.", { argent: 6500, bonheur: 6, repute: 2 }, true), out(0.7, "Tu récoltes quelques dizaines d'euros, de la part de ta famille et d'un inconnu sympathique.", { argent: 350, bonheur: 1 })] });

// ---------------------------------------------------------------------------------
// DETTES
// ---------------------------------------------------------------------------------
reg({ id: "plan_remboursement", grp: "argent", l: "Négocier un plan de remboursement", ic: "📆", d: "Tu t'assois face à un conseiller très calme et tu tentes de réduire l'ardoise.",
  need: Object.assign({ debt: [5000, null], ages: [20, 90] }, { noprison: true }), cool: 3, w: 9, fit: (p) => (p.debt >= 15000 ? 2 : 1.2),
  outs: [out(0.65, "La banque accepte de revoir les échéances et de gommer une partie des pénalités. La dette fond.", { dette: (p) => -Math.round(p.debt * 0.35), bonheur: 3, prudent: 2 }), out(0.35, "Le conseiller reste poli et ferme. Aucun geste commercial, mais au moins la conversation a eu lieu.", { bonheur: -1, prudent: 1 })] });

reg({ id: "rachat_credits", grp: "argent", l: "Regrouper tous tes crédits en un seul", ic: "🧩", d: "Un seul prêt, une seule mensualité, et la sensation d'avoir fait du rangement.",
  need: Object.assign({ debt: [8000, null], ages: [22, 85] }, { noprison: true }), cool: 4, w: 6, fit: (p) => (p.debt >= 20000 ? 1.5 : 0.8),
  outs: [out(0.6, "Le regroupement est accepté, avec un taux plus doux. Tu respires un peu mieux.", { dette: (p) => -Math.round(p.debt * 0.12), bonheur: 2 }), out(0.4, "Les frais de dossier rongent presque tout l'intérêt de l'opération, et la banque s'étonne que tu poses des questions.", { dette: (p) => Math.round(p.debt * 0.02), bonheur: -2 })] });

reg({ id: "vendre_voiture_dette", grp: "argent", l: "Vendre ta voiture pour réduire tes dettes", ic: "🚗", d: "Un peu de marche à pied, un peu de liberté en moins, beaucoup de dette en moins.",
  need: Object.assign({ debt: [5000, null], asset: "voiture", ages: [20, 90] }, { noprison: true }), cool: 4, w: 7, fit: () => 1.4, fx: { sell: "voiture" },
  outs: [out(1, "Tu vends ta voiture, tu rembourses ce que tu peux et tu découvres les joies du vélo.", { bonheur: -2, sport: 1 })] });

reg({ id: "heures_sup_dette", grp: "emploi", l: "Prendre toutes les heures supplémentaires pour rembourser", ic: "⏰", d: "Tu dis oui à tout, tu restes tard, et ton chef t'appelle « mon sauveur ».",
  need: Object.assign({ debt: [5000, null], job: true, ages: [20, 64] }, { noprison: true, nostudy: true }), cool: 3, w: 7, fit: (p) => (p.debt >= 10000 ? 1.5 : 0.8),
  outs: [out(1, "Tu enchaînes les semaines à rallonge. La dette baisse, ton sommeil aussi.", { argent: 5500, sante: -4, bonheur: -3, perf: 4 })] });

// ---------------------------------------------------------------------------------
// LES SUITES DU PASSE, parfois dix ans après
// ---------------------------------------------------------------------------------
reg({ id: "rebondir", grp: "argent", l: "Rebondir après la chute", ic: "🔥", d: "Tu as tout perdu, ou presque. Il reste une idée, un carnet de contacts et une envie têtue de recommencer.",
  need: Object.assign({ ages: [22, 78], fn: (p) => yearsSince(p, p.mem && p.mem.bigLossAt) <= 6 }, { noprison: true, nostudy: true }), prio: 1, cool: 1, w: 10, fit: () => 1.6,
  outs: [
    out(0.4, "Ton nouveau projet prend plus vite que prévu. Les gens qui riaient de toi te demandent un rendez-vous.", { argent: 9000, bonheur: 6, courage: 3, ambition: 3 }, true),
    out(0.6, "Rien ne décolle tout de suite, mais tu apprends. Chaque échec t'affûte, et tes erreurs ne sont plus les mêmes.", { bonheur: 1, courage: 2, prudent: 2 }),
  ] });

reg({ id: "gloire_passee", grp: "social", l: "Raconter tes années de gloire", ic: "🎤", d: "Conférences, mémoires et interviews. Tu as été très riche, il reste une réputation et quelques anecdotes.",
  need: Object.assign({ ages: [40, 95], fn: (p) => p.mem && p.mem.peakNet >= 1000000 && net(p) < 120000 }, { noprison: true }), cool: 4, w: 7, fit: () => 1.5,
  outs: [out(0.5, "Ton livre se vend très correctement et ton histoire fait rire, puis réfléchir. Tu es invité à des plateaux de télévision.", { argent: 15000, repute: 5, bonheur: 5 }, true), out(0.5, "Tu animes des conférences devant des salles clairsemées, mais ravies. Ça paie un peu, et ça réchauffe le cœur.", { argent: 4000, bonheur: 3 })] });

reg({ id: "accompagnement_deuil", grp: "sante", l: "Se faire accompagner dans le deuil", ic: "🕯️", d: "Un groupe de parole, un thérapeute, des amis qui ne disent rien et c'est très bien comme ça.",
  need: { ages: [18, 100], fn: (p) => !!(p.flags.deuil_enfant || p.flags.veuvage), noprison: true }, prio: 2, cool: 1, w: 12, fit: () => 1.8,
  outs: [
    out(0.55, "Petit à petit, la douleur change de forme. Elle ne disparaît pas, mais elle te laisse respirer.", { bonheur: 10, sante: 2, unflag: ["deuil_enfant", "veuvage"] }, true),
    out(0.45, "Il y a des jours meilleurs, et des jours terribles. Mais tu n'es plus seul à porter ça.", { bonheur: 4, sante: 1 }),
  ] });

reg({ id: "fondation_memoire", grp: "social", l: "Créer une fondation en mémoire de ton enfant", ic: "🕊️", d: "Donner un sens à l'absence, un nom à une action, un lieu à un souvenir.",
  need: { ages: [25, 100], money: [20000, null], fn: (p) => !!p.flags.deuil_enfant, noprison: true }, cost: 15000, cool: 10, w: 8, fit: () => 1.4,
  outs: [out(1, "Ta fondation voit le jour, discrète et utile. Chaque projet financé porte un prénom, et ton cœur s'allège un peu.", { repute: 7, bonte: 6, bonheur: 6, unflag: "deuil_enfant" }, true)] });

reg({ id: "rouvrir_son_coeur", grp: "amour", l: "Rouvrir ton cœur après le deuil", ic: "🌱", d: "Pas pour remplacer, juste pour avancer. Quelqu'un te sourit, et tu oses sourire en retour.", prio: 1,
  need: { ages: [25, 90], single: true, fn: (p) => !!p.flags.veuvage && !C.hasRel(p, "crush"), noprison: true }, cool: 1, w: 9, fit: () => 1.4,
  scene: { id: "love_rencontre", vals: { lieu: "lors d'un petit événement de quartier" } } });

// ============================================================
// Casinos, tables de jeu et paris. Les scènes sont dans content/88_casino.js, la mise suit la fortune du joueur.
// ============================================================
{
// Casinos, tables de jeu et paris. Ces propositions apparaissent selon l'âge, l'argent, le caractère, le métier et les habitudes de jeu.
// Les scènes elles-mêmes sont dans content/88_casino.js, la mise s'adapte à la fortune du joueur.
const { reg, tier } = require("../lifekit");

const arcJeu = (p) => (p.arcs && p.arcs.jeu) || 0;
const croupier = (p) => !!(p.job && p.job.track === "casino");
const risky = (p) => (p.traits.courage >= 55 ? 1.35 : 1) * (p.traits.prudent >= 62 ? 0.55 : p.traits.prudent <= 40 ? 1.35 : 1);
const habit = (p) => (arcJeu(p) >= 4 ? 1.7 : arcJeu(p) >= 2 ? 1.3 : 1);
const adult = (min, max, money, extra) => Object.assign({ ages: [min, max], noprison: true, nostudy: true, money: [money, null] }, extra || {});
const notBanned = { noflag: "banni_casino" };

reg({ id: "bj_table", grp: "casino", l: "Une soirée au blackjack", ic: "🃏", d: "Une table, un croupier, un paquet de cartes et la promesse qu'on peut s'arrêter quand on veut.", tag: "mature",
  need: adult(18, 92, 100, notBanned), scene: "casino_blackjack", cool: 2, w: 2.5, fit: (p) => risky(p) * habit(p) * (croupier(p) ? 2.2 : 1) * (tier(p) >= 5 ? 0.5 : 1) });
reg({ id: "poker_partie", grp: "casino", l: "Une partie de poker", ic: "♠️", d: "Entre amis, en club ou dans une arrière-salle, avec des visages impassibles et des paquets de chips.", tag: "mature",
  need: adult(18, 90, 70), scene: "casino_poker", cool: 2, w: 2.5, fit: (p) => (p.stats.intel >= 55 ? 1.3 : 1) * risky(p) * habit(p) * (croupier(p) ? 2 : 1) });
reg({ id: "poker_tournoi", grp: "casino", l: "Un tournoi de poker", ic: "🏆", d: "Un droit d'entrée, des caméras et la possibilité très mince de changer de vie en un week-end.", tag: "mature",
  need: adult(21, 75, 500, notBanned), scene: "casino_poker_tournoi", cool: 4, w: 1.6, fit: (p) => ((p.stats.intel >= 58 ? 1.5 : 0.8) * risky(p) * habit(p) * (croupier(p) ? 2.5 : 1)) * (p.flags && p.flags.champion_poker ? 2 : 1) });
reg({ id: "roulette_soir", grp: "casino", l: "Une soirée à la roulette", ic: "🎡", d: "La bille tourne et ton avenir tient sur une couleur. Tu peux aussi regarder.", tag: "mature",
  need: adult(18, 92, 120, notBanned), scene: "casino_roulette", cool: 2, w: 2, fit: (p) => risky(p) * habit(p) * (croupier(p) ? 1.8 : 1) * (tier(p) >= 5 ? 0.5 : 1) });
reg({ id: "machines_sous", grp: "casino", l: "Les machines à sous", ic: "🎰", d: "Des lumières, un seau de pièces et un grand moment de confiance en soi.", tag: "mature",
  need: adult(18, 95, 40, notBanned), scene: "casino_machines", cool: 2, w: 2, fit: (p) => (p.age >= 55 ? 2 : p.age >= 40 ? 1.2 : 0.9) * habit(p) * (tier(p) >= 4 ? 0.3 : tier(p) <= 1 ? 0.8 : 1) });
reg({ id: "salle_privee", grp: "casino", l: "La salle privée du casino", ic: "💎", d: "Fauteuils en cuir, baccara à mise élevée et des invités qui ne regardent jamais l'addition.", tag: "mature",
  need: adult(25, 95, 8000, Object.assign({ net: [250000, null] }, notBanned)), scene: "casino_vip", cool: 3, w: 2.5, fit: (p) => (tier(p) >= 4 ? 1.6 : 1) * risky(p) * habit(p) });
reg({ id: "paris_match", grp: "casino", l: "Parier sur un match", ic: "⚽", d: "Les cotes défilent, ton ami est sûr de son coup, et la saison est longue.", tag: "mature",
  need: adult(18, 85, 50), scene: "paris_match", cool: 2, w: 2, fit: (p) => (p.stats.sport >= 55 ? 1.4 : 1) * risky(p) * habit(p) * (tier(p) >= 5 ? 0.4 : 1) });
reg({ id: "poker_ligne", grp: "casino", l: "Du poker en ligne tard le soir", ic: "💻", d: "Une table sans visage, des mains rapides, et une nuit qui se prolonge sans que tu t'en aperçoives.", tag: "mature",
  need: adult(18, 65, 40), scene: "poker_ligne_scene", cool: 2, w: 2, fit: (p) => (p.age <= 35 ? 1.5 : 1) * risky(p) * habit(p) * (tier(p) >= 4 ? 0.3 : 1) });
reg({ id: "casino_levier", grp: "casino", l: "Lever le pied avec le jeu", ic: "🌿", d: "Les soirées de jeu deviennent trop fréquentes. Tu peux essayer de décrocher avant que ça coûte plus.", tag: "mature",
  need: { ages: [18, 95], noprison: true, fn: (p) => arcJeu(p) >= 2 }, scene: "casino_pause", cool: 1, w: 7, fit: (p) => 1 + arcJeu(p) * 0.4 });
}
}
