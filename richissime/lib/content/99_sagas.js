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
    C("Attendre les résultats", "⏳", [O(0.5, "Élu{|e} maire ! Tu reçois l'écharpe tricolore sous les acclamations.", { job: "politique:2", repute: 10, bonheur: 8, ambition: 3, pub: "🗳️ $nom est élu(e) maire de $ville." }), O(0.5, "Battu{|e} de quelques voix. Tu salues avec élégance.", { repute: 3, bonheur: -2, courage: 2 })]),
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
    C("Défendre ta licorne", "🥊", [O(0.6, "Tu fais fuir le voleur. La licorne te lèche le visage.", { courage: 4, bonheur: 6, rel: { animal: 10 } }), O(0.4, "Le voleur s'enfuit avec la licorne.", { loseItem: "loufoque", bonheur: -7, courage: 2 })], { risk: 2 }),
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
const stakeOf = (p, x) => { const n = PR(x); return n ? require("../destin").stakes(p).find((a) => a.destin.type === "npc" && a.destin.npc === n.id) : null; };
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
// LE PROJET D'UN PROCHE SUR LEQUEL ON A MISÉ
// ======================================================
ev("destin_proche_nouvelles", {
  chainOnly: true, tags: ["argent"], ic: "📬🎯",
  t: (p, x) => {
    const a = stakeOf(p, x);
    if (!a) return "$proche repense souvent à l'argent que tu lui avais confié. Le projet n'existe plus, mais {$proche:il|elle} te remercie quand même d'y avoir cru.";
    const D_ = a.destin; const up = a.value >= D_.put;
    return "$proche t'envoie des nouvelles de " + D_.pl + ". " + (up ? "Ça avance bien, les clients reviennent et l'équipe grandit." : "C'est plus dur que prévu, les fins de mois sont serrées.") + " Ta part vaut aujourd'hui " + Cc.fmt(a.value) + ".";
  },
  c: (p, x) => {
    const a = stakeOf(p, x);
    if (!a) return [D("Lui souhaiter le meilleur", "🍀", "Vous gardez un bon lien, malgré tout.", { rel: { proche: 6 }, bonte: 1 })];
    const extra = Math.max(1000, Math.round(a.destin.put * 0.5));
    return [
      D("Remettre de l'argent", "💶", "Tu doubles la mise. $proche te serre dans ses bras.", { run: (pp) => { a.destin.put += extra; a.value += extra; a.cost += extra; a.dv = a.value; }, rel: { proche: 10 },
        later: { id: "destin_proche_tournant", in: [3, 6], keep: true, because: "de remettre de l'argent dans le projet de $proche" } }, { cost: extra }),
      D("Exiger d'être payé{|e} plus tôt", "🧾", "$proche te verse une avance, la mâchoire serrée.", { run: (pp, xx, g) => { const v = Math.round(a.value * 0.15); a.value -= v; a.dv = a.value; pp.cash += v; xx.vals.avance = v; }, rel: { proche: -14 },
        later: { id: "destin_proche_tournant", in: [3, 6], keep: true, because: "d'exiger d'être payé{|e} plus tôt par $proche" } }),
      D("Lui laisser carte blanche", "🕊️", "Tu fais confiance. $proche se sent pousser des ailes.", { run: () => { a.destin.q += 0.08; }, rel: { proche: 8 }, bonte: 2,
        later: { id: "destin_proche_tournant", in: [3, 6], keep: true, because: "de laisser carte blanche à $proche" } }),
    ];
  },
});

ev("destin_proche_tournant", {
  chainOnly: true, tags: ["argent"], ic: "🧭🎯",
  t: (p, x) => {
    const a = stakeOf(p, x);
    if (!a) return "Le projet de $proche s'est arrêté. {$proche:Il|Elle} te propose quand même un verre, pour fêter ce qui a été tenté.";
    return "Le projet de $proche arrive à un tournant. Un grand groupe propose de racheter " + a.destin.pl + ", et $proche te demande ton avis, puisque tu en possèdes une part.";
  },
  c: (p, x) => {
    const a = stakeOf(p, x);
    if (!a) return [D("Trinquer à ce qui a été tenté", "🥂", "Vous riez des galères. C'était une belle aventure.", { rel: { proche: 6 }, bonheur: 2 })];
    return [
      D("Pousser $proche à vendre", "🤝", "La vente est signée. Ta part t'est payée rubis sur l'ongle.", { run: (pp, xx) => { const v = Math.round(a.value * 1.3); pp.cash += v; xx.vals.vente = v; a.destin.end = "vente"; a.value = 0; pp.assets = pp.assets.filter((z) => z !== a); }, bonheur: 4, prudent: 2 }),
      C("Garder le cap", "⛵", [
        O(0.65, "$proche refuse l'offre et continue. Le projet reste à vous deux, et il grandit.", { run: () => { a.destin.q += 0.06; a.value = Math.round(a.value * 1.15); a.dv = a.value; }, rel: { proche: 6 }, ambition: 2 }),
        O(0.35, "Le grand groupe ouvre un concurrent juste en face. L'année est rude.", { run: () => { a.value = Math.round(a.value * 0.6); a.dv = a.value; }, bonheur: -3 }),
      ]),
      C("Proposer de prendre les commandes avec $proche", "🧑‍✈️", [
        O((pp) => 0.4 + (pp.stats.intel - 50) / 250, "À deux aux manettes, vous faites des merveilles. La valeur de ta part double.", { run: () => { a.value = Math.round(a.value * 2); a.dv = a.value; a.destin.q += 0.05; }, rel: { proche: 10 }, ambition: 3 }),
        O(0.5, "Vous vous marchez dessus. Le projet souffre, et votre lien aussi.", { run: () => { a.value = Math.round(a.value * 0.7); a.dv = a.value; }, rel: { proche: -15 } }),
      ], { risk: 1 }),
    ];
  },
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
