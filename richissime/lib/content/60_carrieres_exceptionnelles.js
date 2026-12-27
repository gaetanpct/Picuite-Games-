// Ce fichier réunit les scènes des carrières exceptionnelles et les variantes d'événements.
// Scènes des dix carrières exceptionnelles. Chaque carrière a six scènes qui reviennent de temps en temps.
// Tous les textes évitent les deux-points.
const { ev, O, C } = require("../kit");

ev("acteur_casting_decisif", {
  tags: ["travail"], ic: "🎟️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "acteur" },
  t: "Le réalisateur d'un grand film cherche son rôle principal et te convoque. Tu as une heure de train et un trac énorme.",
  c: [
    C("Jouer avec tes tripes", "🎭", [O(0.45, "Le silence dans la salle dit tout. Tu décroches le rôle.", { argent: 22000, repute: 8, bonheur: 7 }), O(0.55, "Tu es bon, mais un autre est meilleur. Le réalisateur note ton nom pour plus tard.", { repute: 2, bonheur: -1 })]),
    C("Jouer la sécurité", "🎬", [O(0.7, "Tu obtiens un petit rôle correct. C'est un début.", { argent: 4000, repute: 2, bonheur: 2 }), O(0.3, "On t'oublie dès la porte refermée.", { bonheur: -2 })]),
  ],
});

ev("acteur_tournage_sous_la_pluie", {
  tags: ["travail"], ic: "🌧️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "acteur" },
  t: "Trois jours de pluie, une équipe fatiguée et une scène à refaire dix fois. Tout le monde attend que quelqu'un craque.",
  c: [
    C("Tenir bon avec le sourire", "😅", [O(0.7, "Ton calme sauve la séquence. L'équipe t'adopte.", { repute: 4, bonheur: 3 }), O(0.3, "Tu tombes malade, mais le plan est dans la boîte.", { sante: -4, repute: 3 })]),
    C("Faire une scène", "😤", [O(0.5, "Le réalisateur s'excuse, la scène est refaite à ton avantage.", { repute: -1, bonheur: 1 }), O(0.5, "On parle de toi dans les couloirs, pas en bien.", { repute: -5, bonheur: -2 })]),
  ],
});

ev("acteur_festival_de_cannes", {
  tags: ["travail"], ic: "🏆", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "acteur" },
  t: "Ton film est sélectionné au festival de Cannes. Le tapis rouge t'attend et un photographe te demande de lever le bras.",
  c: [
    C("Savourer la montée", "📸", [O(0.6, "Les flashs crépitent et les offres tombent le lendemain.", { argent: 30000, repute: 9, bonheur: 8 }), O(0.4, "Tu glisses dans l'escalier. La photo fait le tour du monde, pas pour ta performance.", { repute: 4, bonheur: -2 })]),
    C("Rester discret", "🕶️", [O(1, "Tu goûtes le moment sans te mettre en avant. Les critiques apprécient ta modestie.", { repute: 4, bonheur: 4 })]),
  ],
});

ev("acteur_role_de_composition", {
  tags: ["travail"], ic: "🪞", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "acteur" },
  t: "Un rôle te demande de prendre vingt kilos ou d'en perdre autant. Le réalisateur promet un prix si tu vas au bout.",
  c: [
    C("Te transformer", "💪", [O(0.55, "Tu es méconnaissable et la critique s'extasie. Une statuette récompense ton effort.", { argent: 40000, repute: 10, sante: -5, bonheur: 5 }), O(0.45, "Ton corps souffre, le film est moyen. Tu en sors épuisé.", { sante: -8, bonheur: -3 })]),
    C("Refuser poliment", "🙅", [O(1, "Un autre acteur prend le rôle. Tu gardes ta santé.", { bonheur: 1 })]),
  ],
});

ev("acteur_serie_qui_cartonne", {
  tags: ["travail"], ic: "📺", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "acteur" },
  t: "Une plateforme te propose un rôle dans une série qui pourrait durer des années. Le contrat est long et très bien payé.",
  c: [
    C("Signer pour sept saisons", "✍️", [O(0.65, "La série cartonne, on te reconnaît partout. Les revenus tombent chaque mois.", { argent: 50000, repute: 7, bonheur: 4 }), O(0.35, "La série est annulée après six épisodes. Tu gardes un bon cachet.", { argent: 9000, bonheur: -1 })]),
    C("Garder ta liberté", "🕊️", [O(1, "Tu refuses et choisis tes rôles au coup par coup. Moins d'argent, plus de plaisir.", { bonheur: 3, creatif: 2 })]),
  ],
});

ev("acteur_scandale_de_plateau", {
  tags: ["travail"], ic: "🗞️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "acteur" },
  t: "Un magazine publie un article piquant sur ta vie. Ton agent te demande comment réagir.",
  c: [
    C("Démentir ferme", "📢", [O(0.6, "Le démenti calme le jeu en quelques jours.", { repute: 1 }), O(0.4, "Le démenti attise la polémique.", { repute: -5, bonheur: -3 })]),
    C("En rire en public", "😄", [O(0.75, "Ton humour désarme tout le monde. Ta cote grimpe.", { repute: 5, bonheur: 3 }), O(0.25, "On te trouve désinvolte.", { repute: -3 })]),
  ],
});

ev("createur_adulte_lancement_de_page", {
  tags: ["travail", "mature"], ic: "📲", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "createur_adulte" },
  t: "Tu ouvres ta page sur OnlyFanz, la plateforme d'abonnements par créateur. Les premières semaines décident de tout, avec une seule règle, garder le contenu dans les règles du site.",
  c: [
    C("Publier tous les jours", "🗓️", [O(0.55, "Ton régularité paie, la liste d'abonnés grimpe doucement.", { argent: 4000, repute: -1, bonheur: 3 }), O(0.45, "Peu de monde au début. Tu t'épuises un peu.", { argent: 600, bonheur: -2 })]),
    C("Soigner ton image d'abord", "🎨", [O(0.6, "Ton univers se démarque, quelques fans fidèles apparaissent.", { argent: 2500, bonheur: 3, creatif: 1 }), O(0.4, "Tu perds du temps sans résultat. Il faut oser.", { bonheur: -1 })]),
  ],
});

ev("createur_adulte_abonne_collant", {
  tags: ["travail", "mature"], ic: "😬", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "createur_adulte" },
  t: "Un abonné t'écrit cent messages par jour et réclame un contenu personnalisé. Il paie très bien, mais il déborde.",
  c: [
    C("Fixer des limites claires", "🚧", [O(0.7, "Il comprend, reste abonné et se tient tranquille.", { argent: 800, bonheur: 2 }), O(0.3, "Il se désabonne en claquant la porte. Tu respires.", { bonheur: 2 })]),
    C("Accepter tout pour l'argent", "💸", [O(0.5, "Tu empoches un bon complément, mais ton moral souffre.", { argent: 3500, bonheur: -4 }), O(0.5, "Il devient envahissant et tu dois le bloquer.", { bonheur: -5 })]),
  ],
});

ev("createur_adulte_fuite_de_contenu", {
  tags: ["travail", "mature"], ic: "🕳️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "createur_adulte" },
  t: "Une photo de ta page circule sur des sites pirates. Ton agent juridique propose d'agir vite.",
  c: [
    C("Faire retirer par un avocat", "⚖️", [O(0.7, "Les sites retirent les images sous quelques jours. Tu payes le prix de la tranquillité.", { argent: -1800, bonheur: 2 }), O(0.3, "Il en reste partout. Tu gardes ton sang-froid.", { argent: -1800, bonheur: -3 })]),
    C("Faire avec", "🤷", [O(1, "Tu passes à autre chose en renforçant le filigrane. Le manque à gagner est limité.", { argent: -500, bonheur: -1 })]),
  ],
});

ev("createur_adulte_collab_virale", {
  tags: ["travail", "mature"], ic: "🔥", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "createur_adulte" },
  t: "Une créatrice à très forte audience te propose un partage de pages. L'effet pourrait être spectaculaire.",
  c: [
    C("Accepter", "🤝", [O(0.65, "Ton nombre d'abonnés double en un mois. Les revenus suivent.", { argent: 16000, repute: -1, bonheur: 5 }), O(0.35, "Les abonnés restent peu. Tu gardes un petit coup de pouce.", { argent: 1500 })]),
    C("Refuser pour rester indépendant", "🙅", [O(1, "Tu poursuis ton chemin à ton rythme.", { bonheur: 1 })]),
  ],
});

ev("createur_adulte_banque_ferme_compte", {
  tags: ["travail", "mature"], ic: "🏦", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "createur_adulte" },
  t: "Ta banque trouve tes revenus suspects et ferme ton compte. Il faut tout justifier.",
  c: [
    C("Fournir tous les justificatifs", "📑", [O(0.7, "Le dossier est complet, le compte est rouvert.", { bonheur: 1 }), O(0.3, "Il faut trois mois pour tout régler.", { argent: -1200, bonheur: -3 })]),
    C("Changer de banque", "🔄", [O(1, "Une banque en ligne t'accueille sans poser de questions.", { argent: -100, bonheur: 1 })]),
  ],
});

ev("createur_adulte_reconversion_possible", {
  tags: ["travail", "mature"], ic: "🔭", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "createur_adulte" },
  t: "Tu penses à la suite. Les plateformes passent, les chiffres aussi. Un comptable te conseille d'investir et de construire autre chose.",
  c: [
    C("Placer une grande part de tes revenus", "📈", [O(0.75, "Tu constitues un joli matelas pour plus tard.", { argent: -5000, bonheur: 3, prudent: 2 }), O(0.25, "Le placement déçoit mais reste positif.", { argent: -5000, bonheur: 1 })]),
    C("Lancer une marque de vêtements", "👕", [O(0.45, "Tes fans achètent. La marque décolle.", { argent: 9000, repute: 2, bonheur: 4 }), O(0.55, "Les stocks restent invendus.", { argent: -4000, bonheur: -2 })]),
  ],
});

ev("braqueur_pro_repérage", {
  tags: ["travail", "mature"], ic: "🌙", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "braqueur_pro" },
  t: "Tu passes trois nuits à observer une bijouterie. Un vigile fait toujours la même ronde et l'alarme date d'une autre époque.",
  c: [
    C("Lancer le coup cette semaine", "🚨", [O(0.5, "Tout se déroule comme prévu et tu repars avec un joli butin.", { argent: 30000, repute: -4, bonheur: 4 }), O(0.3, "Un détail t'échappe. Tu t'en sors de justesse avec presque rien.", { argent: 2000, bonheur: -3 }), O(0.2, "Une patrouille passe au pire moment. Tu es arrêté.", { prison: 2, repute: -15, bonheur: -8 })]),
    C("Attendre encore", "⏳", [O(1, "Tu peaufines ton plan et reportes l'action. La patience paie plus tard.", { intel: 1, bonheur: -1 })]),
  ],
});

ev("braqueur_pro_recruter_equipe", {
  tags: ["travail", "mature"], ic: "🧑‍🤝‍🧑", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "braqueur_pro" },
  t: "Pour le gros coup, il te faut un conducteur, un spécialiste des coffres et un électronicien. Tu as trois noms.",
  c: [
    C("Faire confiance à ton ancien complice", "🤝", [O(0.6, "Il est fiable. L'équipe est soudée.", { bonheur: 3 }), O(0.4, "Il parle trop dans un bar. La police en entend parler.", { repute: -5, bonheur: -4 })]),
    C("Recruter des inconnus", "🧐", [O(0.5, "Les inconnus sont excellents et discrets.", { argent: 2000, bonheur: 2 }), O(0.5, "Un des inconnus disparaît avec la mise.", { argent: -4000, bonheur: -3 })]),
  ],
});

ev("braqueur_pro_casse_du_siecle", {
  tags: ["travail", "mature"], ic: "🏛️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "braqueur_pro" },
  t: "Un fourgon blindé, un trajet connu, six minutes d'avance. Le butin est énorme, le risque aussi.",
  c: [
    C("Frapper à l'aube", "🌅", [O(0.45, "Le fourgon est vide en quatre minutes. Le butin dépasse tes rêves.", { argent: 220000, repute: -8, bonheur: 6 }), O(0.3, "Les alarmes se déclenchent, tu t'enfuis avec une partie seulement.", { argent: 40000, bonheur: -2 }), O(0.25, "La police était prévenue. Tu tombes pour de longues années.", { prison: 8, repute: -25, bonheur: -12 })]),
    C("Annuler", "🛑", [O(1, "Ton instinct t'a sauvé. Le coup est volé par une autre bande, qui tombe.", { bonheur: 2, repute: 1 })]),
  ],
});

ev("braqueur_pro_planque", {
  tags: ["travail", "mature"], ic: "🏚️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "braqueur_pro" },
  t: "Ton refuge est repéré par des voisins curieux. Des policiers en civil rôdent depuis deux jours.",
  c: [
    C("Déménager cette nuit", "📦", [O(0.7, "Tu disparais avant l'aube, sans laisser de trace.", { argent: -1500, bonheur: -1 }), O(0.3, "Un voisin te dénonce quand même.", { repute: -8, prison: 1, bonheur: -4 })]),
    C("Tenir sur place", "🛡️", [O(0.4, "Les policiers renoncent. Tu l'as échappé belle.", { bonheur: 2 }), O(0.6, "Ils entrent à l'aube.", { prison: 3, repute: -12, bonheur: -8 })]),
  ],
});

ev("braqueur_pro_traitre", {
  tags: ["travail", "mature"], ic: "🐀", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "braqueur_pro" },
  t: "Quelqu'un a parlé. Tu le sens à la façon dont deux membres s'évitent depuis quelques semaines.",
  c: [
    C("Le confronter", "🔥", [O(0.6, "Tu le démasques. Il disparaît de ta vie.", { repute: 2, bonheur: -2 }), O(0.4, "Tu t'es trompé de coupable et l'équipe se déchire.", { bonheur: -5, argent: -3000 })]),
    C("Changer toutes les méthodes", "🔐", [O(0.8, "La police perd ta trace.", { intel: 1, bonheur: 1 }), O(0.2, "Trop tard, une perquisition a lieu.", { prison: 2, repute: -10, bonheur: -6 })]),
  ],
});

ev("braqueur_pro_retraite_dore", {
  tags: ["travail", "mature"], ic: "🏖️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "braqueur_pro" },
  t: "Un dernier coup, juré, puis tu t'achètes une maison avec vue sur la mer. Tous les films commencent comme ça.",
  c: [
    C("Le tenter", "🎲", [O(0.5, "Le dernier coup est le plus beau. Tu raccroches et tu files au soleil.", { argent: 150000, repute: -6, bonheur: 8 }), O(0.5, "C'est le dernier, mais pas comme prévu. Menottes et fourgon cellulaire.", { prison: 6, repute: -18, bonheur: -10 })]),
    C("Raccrocher maintenant", "🏡", [O(1, "Tu prends l'argent mis de côté et tu t'achètes une vie tranquille.", { argent: 8000, bonheur: 5, repute: 1 })]),
  ],
});

ev("pilote_course_qualification", {
  tags: ["travail"], ic: "⏱️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "pilote_course" },
  t: "Tu as une seule tentative pour décrocher la pole position. Le circuit est mouillé par endroits.",
  c: [
    C("Attaquer au maximum", "🔥", [O(0.45, "Un tour parfait. Tu pars en première ligne.", { repute: 6, bonheur: 6, argent: 8000 }), O(0.35, "Tu t'envoles dans le bac à graviers.", { bonheur: -3, argent: -2500 }), O(0.2, "Un accident violent. Tu t'en sors avec des bleus et une belle frayeur.", { sante: -10, bonheur: -3 })]),
    C("Rouler propre", "🧘", [O(1, "Tu te qualifies en milieu de grille. Tout reste possible.", { repute: 1, bonheur: 1 })]),
  ],
});

ev("pilote_course_depart_en_premiere_ligne", {
  tags: ["travail"], ic: "🚦", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "pilote_course" },
  t: "Les feux s'éteignent. Tu as six secondes pour décider de ton attaque, avant le premier virage.",
  c: [
    C("Freiner tard", "🏁", [O(0.5, "Tu passes devant tout le monde et mènes la course.", { repute: 7, bonheur: 6, argent: 15000 }), O(0.5, "Contact dans le premier virage. Course terminée.", { argent: -4000, bonheur: -3, sante: -3 })]),
    C("Rester prudent", "🛡️", [O(1, "Tu termines en bonne position, sans prendre de risques.", { repute: 2, argent: 5000 })]),
  ],
});

ev("pilote_course_sponsor", {
  tags: ["travail"], ic: "🏷️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "pilote_course" },
  t: "Une grande marque d'énergisants veut ton nom sur ta combinaison, avec un gros chèque et des obligations de communication.",
  c: [
    C("Signer le contrat", "✍️", [O(0.7, "Le contrat te finance une saison entière.", { argent: 40000, repute: 3, bonheur: 3 }), O(0.3, "Les obligations pèsent et le contrat est rompu un an plus tard.", { argent: 8000, bonheur: -3 })]),
    C("Rester indépendant", "🕊️", [O(1, "Tu gardes ta liberté de manœuvre, avec un budget plus serré.", { bonheur: 2 })]),
  ],
});

ev("pilote_course_accident_grave", {
  tags: ["travail"], ic: "🚑", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "pilote_course" },
  t: "Une sortie de piste à deux cent cinquante kilomètres par heure. L'ambulance arrive vite, ton cœur bat plus vite encore.",
  c: [
    C("Reprendre vite", "💪", [O(0.5, "Tu reviens après trois semaines, dopé par la rage de vaincre.", { sante: -8, courage: 2, repute: 4 }), O(0.5, "Ton corps lâche. Tu prends plus de temps que prévu.", { sante: -18, bonheur: -4 })]),
    C("Prendre le temps", "🛌", [O(1, "Tu te soignes sérieusement. Le retour est plus lent, mais solide.", { sante: -3, bonheur: 1 })]),
  ],
});

ev("pilote_course_changement_d_ecurie", {
  tags: ["travail"], ic: "🔁", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "pilote_course" },
  t: "Une écurie plus grosse te propose un volant, au prix d'un contrat très contraignant et d'un coéquipier difficile.",
  c: [
    C("Accepter", "🏎️", [O(0.6, "La voiture est excellente et tu brilles.", { argent: 60000, repute: 6, bonheur: 5 }), O(0.4, "Le coéquipier te pourrit la vie en piste.", { argent: 20000, bonheur: -4 })]),
    C("Rester fidèle", "🤝", [O(1, "Tu restes là où on t'aime. La reconnaissance du public monte.", { repute: 3, bonheur: 3 })]),
  ],
});

ev("pilote_course_titre_mondial", {
  tags: ["travail"], ic: "🏆", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "pilote_course" },
  t: "Dernière course de la saison, tu peux être champion. Il pleut et la rivalité est à son comble.",
  c: [
    C("Tout donner", "🥇", [O(0.4, "Tu es sacré champion du monde. Le pays s'enflamme.", { argent: 300000, repute: 15, bonheur: 12 }), O(0.6, "Tu termines deuxième, à quelques points du titre.", { argent: 60000, repute: 5, bonheur: -2 })]),
    C("Assurer les points", "🧮", [O(0.25, "Le calcul est bon, tu remportes le titre à l'arraché.", { argent: 250000, repute: 12, bonheur: 10 }), O(0.75, "Ta prudence te coûte le titre.", { argent: 30000, repute: 2, bonheur: -3 })]),
  ],
});

ev("poker_pro_tournoi_local", {
  tags: ["travail"], ic: "🃏", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "poker_pro" },
  t: "Un tournoi de bar rassemble quarante joueurs. Le prix est modeste, la rivalité plus grande qu'on ne l'imagine.",
  c: [
    C("Jouer serré", "🧊", [O(0.55, "Ta patience paye. Tu finis à la table finale.", { argent: 3500, repute: 2, bonheur: 3 }), O(0.45, "Tu te couches trop et finis ruiné de petits blindes.", { argent: -300, bonheur: -1 })]),
    C("Jouer agressif", "🔥", [O(0.4, "Ton agressivité écrase les joueurs timides. Tu gagnes le tournoi.", { argent: 7000, repute: 3, bonheur: 5 }), O(0.6, "Tu sors en premier, battu par une paire de deux.", { argent: -300, bonheur: -2 })]),
  ],
});

ev("poker_pro_bluff_monstre", {
  tags: ["travail"], ic: "🎭", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "poker_pro" },
  t: "Tu as une main médiocre, un adversaire nerveux et un pot énorme sur la table. Il te regarde sans cligner.",
  c: [
    C("Faire tapis", "💰", [O(0.45, "Il se couche. Tu ramasses le pot en riant.", { argent: 40000, repute: 5, bonheur: 7 }), O(0.55, "Il paie avec une main superbe. Tu pâlis.", { argent: -18000, bonheur: -5 })]),
    C("Te coucher", "🙏", [O(1, "Tu passes ton tour, sagement.", { bonheur: 1, prudent: 1 })]),
  ],
});

ev("poker_pro_sponsor_de_site", {
  tags: ["travail"], ic: "💻", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "poker_pro" },
  t: "Un grand site de poker en ligne t'offre ses frais d'inscription contre ta photo sur sa page d'accueil.",
  c: [
    C("Accepter", "🤝", [O(0.7, "Ta cote monte et tes frais sont couverts.", { argent: 12000, repute: 3, bonheur: 3 }), O(0.3, "Tu dois jouer des tournois qui ne te conviennent pas.", { argent: 3000, bonheur: -2 })]),
    C("Refuser", "🙅", [O(1, "Tu gardes ton indépendance et ta photo.", { bonheur: 1 })]),
  ],
});

ev("poker_pro_tilt", {
  tags: ["travail"], ic: "😵", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "poker_pro" },
  t: "Dix tournois, dix éliminations. Tu doutes de tout, et surtout de toi.",
  c: [
    C("Faire une pause", "🏖️", [O(0.8, "Quelques jours loin des tables te remettent d'aplomb.", { bonheur: 3, sante: 1 }), O(0.2, "Tu reviens sans motivation.", { bonheur: -1 })]),
    C("Rejouer tout de suite", "🔁", [O(0.35, "Tu rebondis avec un gros gain.", { argent: 14000, bonheur: 4 }), O(0.65, "Tu t'enfonces et perds beaucoup.", { argent: -9000, bonheur: -6 })]),
  ],
});

ev("poker_pro_table_finale", {
  tags: ["travail"], ic: "🏆", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "poker_pro" },
  t: "Ton nom est sur le tableau final d'un tournoi mondial. Le prix du vainqueur est colossal.",
  c: [
    C("Jouer ta chance", "🎯", [O(0.2, "Tu remportes le titre, les caméras te filment sous la pluie de confettis.", { argent: 900000, repute: 14, bonheur: 12 }), O(0.4, "Tu termines sur le podium avec un beau chèque.", { argent: 120000, repute: 5, bonheur: 4 }), O(0.4, "Tu sors dès le début de la finale.", { argent: 15000, bonheur: -2 })]),
    C("Négocier un partage", "🤝", [O(1, "Les finalistes se partagent le prix. Tu repars avec un joli gain.", { argent: 60000, repute: 3, bonheur: 3 })]),
  ],
});

ev("poker_pro_pigeon_riche", {
  tags: ["travail"], ic: "🧳", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "poker_pro" },
  t: "Un riche amateur propose une partie privée, en cash. Les mises sont élevées, son jeu est médiocre, mais sa suite est nerveuse.",
  c: [
    C("Accepter la partie", "🥂", [O(0.6, "Il perd beaucoup et rit de bon cœur.", { argent: 32000, bonheur: 4 }), O(0.4, "Ses gardes du corps n'aiment pas perdre. Tu pars avec peu.", { argent: -2000, bonheur: -3 })]),
    C("Décliner", "🙅", [O(1, "Tu ne mélanges pas poker et mauvais plans.", { prudent: 1 })]),
  ],
});

ev("streamer_esport_premier_direct", {
  tags: ["travail"], ic: "📡", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "streamer_esport" },
  t: "Tu lances ton premier direct. Trois spectateurs, dont ta mère. Un seul d'entre eux parle dans le chat.",
  c: [
    C("Rester jusqu'au bout", "⏰", [O(0.7, "Tu apprends les bases du métier. Le troisième spectateur revient demain.", { bonheur: 3, creatif: 1 }), O(0.3, "Le micro plante pendant une heure.", { bonheur: -2 })]),
    C("Faire un défi absurde", "🤪", [O(0.5, "Un extrait devient viral. Cent nouveaux abonnés.", { argent: 800, repute: 2, bonheur: 4 }), O(0.5, "Personne ne comprend. Tu te trouves ridicule.", { bonheur: -2 })]),
  ],
});

ev("streamer_esport_tournoi_en_ligne", {
  tags: ["travail"], ic: "🏅", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "streamer_esport" },
  t: "Un tournoi réunit les meilleurs joueurs du jeu du moment. Le prix est important et ton équipe est motivée.",
  c: [
    C("Entraînement intensif", "🕹️", [O(0.45, "Tu remportes le tournoi. L'équipe est ravie.", { argent: 22000, repute: 6, bonheur: 6 }), O(0.55, "Vous finissez au milieu du classement.", { argent: 500, bonheur: -1 })]),
    C("Y aller détendu", "😎", [O(1, "Vous vous amusez et le chat adore.", { repute: 2, bonheur: 4 })]),
  ],
});

ev("streamer_esport_partenaire_marque", {
  tags: ["travail"], ic: "🥤", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "streamer_esport" },
  t: "Une marque de boissons veut ton logo sur son prochain spot et t'impose des quotas de publications.",
  c: [
    C("Signer", "✍️", [O(0.7, "La marque te verse un bon fixe en plus de tes revenus.", { argent: 16000, repute: 2, bonheur: 3 }), O(0.3, "Le public trouve tes pubs lassantes et tu perds des abonnés.", { argent: 6000, repute: -2 })]),
    C("Refuser", "🙅", [O(1, "Tu gardes ton image intacte.", { repute: 1, bonheur: 2 })]),
  ],
});

ev("streamer_esport_burnout", {
  tags: ["travail"], ic: "😮‍💨", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "streamer_esport" },
  t: "Trois mois sans une journée libre, des nuits de direct à ne plus dormir. Ton corps proteste.",
  c: [
    C("Arrêter un mois", "🛌", [O(0.8, "Tu reviens frais, la communauté t'attend.", { sante: 4, bonheur: 5 }), O(0.2, "Une partie des abonnés disparaît.", { argent: -2500, bonheur: 1 })]),
    C("Continuer", "💥", [O(0.4, "Ça passe, tu bats ton record d'audience.", { argent: 12000, sante: -5 }), O(0.6, "Tu craques en direct. La séquence est vue des milliers de fois.", { sante: -10, bonheur: -6, repute: -2 })]),
  ],
});

ev("streamer_esport_raid_miracle", {
  tags: ["travail"], ic: "🚀", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "streamer_esport" },
  t: "Un géant de la plateforme termine son direct et envoie ses cent mille spectateurs chez toi. Tu as dix secondes pour réagir.",
  c: [
    C("Faire le show", "🎤", [O(0.65, "Tu captives la foule. Des milliers de nouveaux abonnés restent.", { argent: 18000, repute: 6, bonheur: 7 }), O(0.35, "Tu bégaies et plantes ta chance.", { bonheur: -3 })]),
    C("Rester naturel", "🙂", [O(1, "Tu discutes tranquillement. Une partie reste, c'est déjà beaucoup.", { argent: 6000, repute: 3, bonheur: 4 })]),
  ],
});

ev("streamer_esport_finale_mondiale", {
  tags: ["travail"], ic: "🏟️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "streamer_esport" },
  t: "Ton équipe joue la finale d'un championnat mondial, devant un stade plein de fans qui hurlent.",
  c: [
    C("Jouer pour gagner", "🏆", [O(0.4, "Votre équipe soulève le trophée. Le monde entier te regarde.", { argent: 400000, repute: 13, bonheur: 12 }), O(0.6, "Vous perdez de justesse en cinq manches.", { argent: 80000, repute: 4, bonheur: -3 })]),
    C("Jouer sans pression", "🧘", [O(0.25, "Tu joues libéré et tu gagnes.", { argent: 380000, repute: 12, bonheur: 10 }), O(0.75, "Vous manquez de mordant.", { argent: 60000, bonheur: -2 })]),
  ],
});

ev("faussaire_art_premiere_copie", {
  tags: ["travail", "mature"], ic: "🎨", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "faussaire_art" },
  t: "Un marchand te commande une copie d'un maître célèbre. Il promet de ne pas la vendre comme un original, pour l'instant.",
  c: [
    C("La faire parfaite", "🖌️", [O(0.6, "Ton travail est sublime. Le marchand paye bien.", { argent: 9000, creatif: 2, bonheur: 3 }), O(0.4, "Le marchand trouve un défaut et rogne le prix.", { argent: 3000, bonheur: -1 })]),
    C("La faire un peu approximative", "🙈", [O(1, "Personne ne s'y trompe. Le tableau finit dans un couloir.", { argent: 1000, bonheur: -1 })]),
  ],
});

ev("faussaire_art_experts_interrogent", {
  tags: ["travail", "mature"], ic: "🔍", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "faussaire_art" },
  t: "Un expert examine un tableau que tu as peint. Il prend son temps, des loupes dans la main.",
  c: [
    C("Rester calme", "😶", [O(0.65, "L'expert conclut à l'authenticité. Tu fais un joli bénéfice.", { argent: 50000, repute: -2, bonheur: 5 }), O(0.35, "L'expert flaire une anomalie dans le vernis.", { repute: -8, bonheur: -4 })]),
    C("Quitter la salle", "🚪", [O(1, "Tu prétextes un rendez-vous urgent. Rien n'est prouvé.", { bonheur: -1 })]),
  ],
});

ev("faussaire_art_grande_commande", {
  tags: ["travail", "mature"], ic: "👑", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "faussaire_art" },
  t: "Un collectionneur fortuné te propose une somme folle pour un chef-d'œuvre disparu que tu devrais « retrouver ».",
  c: [
    C("Accepter la commande", "💎", [O(0.5, "Le collectionneur est comblé. Il ne se posera jamais de questions.", { argent: 180000, repute: -5, bonheur: 6 }), O(0.3, "Un détective privé enquête sur la provenance.", { argent: 30000, bonheur: -4 }), O(0.2, "La police remonte la filière.", { prison: 4, repute: -14, bonheur: -9 })]),
    C("Refuser", "🙅", [O(1, "Tu gardes un profil bas. Ton atelier tourne en silence.", { bonheur: 2 })]),
  ],
});

ev("faussaire_art_musee_dement", {
  tags: ["travail", "mature"], ic: "🏛️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "faussaire_art" },
  t: "Un musée soupçonne qu'un de ses tableaux soit une de tes œuvres. La directrice demande une analyse scientifique.",
  c: [
    C("Faire pression discrètement", "🤫", [O(0.5, "L'analyse est reportée jusqu'à l'oubli.", { argent: -4000, bonheur: 1 }), O(0.5, "La directrice en parle aux journalistes.", { repute: -12, bonheur: -5 })]),
    C("Disparaître un temps", "✈️", [O(1, "Tu voyages jusqu'à ce que l'affaire retombe.", { argent: -2500, bonheur: 2 })]),
  ],
});

ev("faussaire_art_vrai_talent", {
  tags: ["travail", "mature"], ic: "✨", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "faussaire_art" },
  t: "Une galerie découvre tes propres toiles et veut les exposer. Elles sont belles et bien à toi.",
  c: [
    C("Les exposer sous ton nom", "🖼️", [O(0.55, "Le public aime. Tu vis enfin de ton art à toi.", { argent: 18000, repute: 6, creatif: 3, bonheur: 8 }), O(0.45, "Les critiques disent que tu manques d'identité.", { repute: -1, bonheur: -2 })]),
    C("Continuer à faire des faux", "🕶️", [O(1, "L'argent coule, l'ambition sommeille.", { argent: 8000, bonheur: -1 })]),
  ],
});

ev("faussaire_art_derniere_toile", {
  tags: ["travail", "mature"], ic: "🧾", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "faussaire_art" },
  t: "Une enquêtrice t'invite à parler de ton passé. Elle sait déjà beaucoup de choses.",
  c: [
    C("Tout avouer", "🙏", [O(1, "Tu t'en sors avec une amende et une peine légère. Ton honnêteté est notée.", { argent: -20000, prison: 1, repute: -8, bonheur: -2 })]),
    C("Nier jusqu'au bout", "🤐", [O(0.4, "Elle manque de preuves, tu t'en tires.", { bonheur: 2 }), O(0.6, "Les preuves tombent. La sanction est lourde.", { prison: 5, repute: -15, bonheur: -8 })]),
  ],
});

ev("mercenaire_pro_premier_contrat", {
  tags: ["travail", "mature"], ic: "📄", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "mercenaire_pro" },
  t: "Une compagnie de sécurité privée t'envoie protéger un convoi dans une zone instable. Le contrat paie double les risques.",
  c: [
    C("Accepter", "🪖", [O(0.7, "La mission se passe sans incident. Tu es payé rubis sur l'ongle.", { argent: 14000, courage: 2, bonheur: 2 }), O(0.3, "Une embuscade te blesse légèrement.", { argent: 12000, sante: -8, courage: 2 })]),
    C("Décliner", "🙅", [O(1, "Tu attends un contrat plus sûr.", { prudent: 1 })]),
  ],
});

ev("mercenaire_pro_embuscade", {
  tags: ["travail", "mature"], ic: "⛰️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "mercenaire_pro" },
  t: "Le convoi est bloqué par des tirs. Ton chef hésite entre la retraite et l'attaque.",
  c: [
    C("Proposer l'attaque", "⚔️", [O(0.5, "L'effet de surprise réussit. Le convoi passe.", { argent: 10000, repute: 3, courage: 3 }), O(0.5, "L'assaut coûte cher. Tu es blessé.", { sante: -14, bonheur: -4 })]),
    C("Proposer la retraite", "🏃", [O(0.7, "La retraite est bien menée. Personne n'est blessé.", { bonheur: 2 }), O(0.3, "La retraite se transforme en déroute.", { sante: -8, bonheur: -3 })]),
  ],
});

ev("mercenaire_pro_camarade_blesse", {
  tags: ["travail", "mature"], ic: "🩹", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "mercenaire_pro" },
  t: "Ton binôme est touché à la jambe. Il faut le porter sous le feu sur trois cents mètres.",
  c: [
    C("Le porter", "💪", [O(0.7, "Vous arrivez à l'abri. Il te devra la vie.", { bonheur: 4, repute: 2, sante: -3 }), O(0.3, "Tu es touché à ton tour, mais vous vous en sortez.", { sante: -12, bonheur: 2 })]),
    C("Appeler les secours", "📻", [O(0.6, "Les renforts arrivent à temps.", { bonheur: 1 }), O(0.4, "Les secours tardent trop.", { bonheur: -6 })]),
  ],
});

ev("mercenaire_pro_employeur_louche", {
  tags: ["travail", "mature"], ic: "🕵️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "mercenaire_pro" },
  t: "Un homme d'affaires te propose un contrat à l'étranger, très bien payé, dont la nature reste vague.",
  c: [
    C("Accepter", "💼", [O(0.5, "Le contrat est simple et la prime généreuse.", { argent: 45000, repute: -3, bonheur: 3 }), O(0.5, "On te demande de faire des choses que tu regrettes.", { argent: 30000, repute: -8, bonheur: -6 })]),
    C("Refuser", "🚫", [O(1, "Tu ne t'embarques pas dans un mauvais plan.", { bonheur: 2 })]),
  ],
});

ev("mercenaire_pro_retour_au_pays", {
  tags: ["travail", "mature"], ic: "🏠", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "mercenaire_pro" },
  t: "Après dix-huit mois dehors, tu rentres chez toi avec de l'argent et une drôle d'impression.",
  c: [
    C("Raconter à tes proches", "🗣️", [O(0.6, "Ils t'écoutent, bouleversés. Tu te sens soulagé.", { bonheur: 5 }), O(0.4, "Ils ne comprennent pas. Un fossé s'installe.", { bonheur: -3 })]),
    C("Garder le silence", "🤐", [O(1, "Tu gardes tout pour toi. Les nuits sont longues.", { bonheur: -3, sante: -2 })]),
  ],
});

ev("mercenaire_pro_derniere_mission", {
  tags: ["travail", "mature"], ic: "🏁", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "mercenaire_pro" },
  t: "Une grande mission, un dernier contrat. Ton état-major jure que c'est la dernière.",
  c: [
    C("Y aller", "🎯", [O(0.55, "La mission est un succès. Tu rentres avec une prime considérable.", { argent: 120000, repute: -2, bonheur: 6 }), O(0.3, "La mission est plus dure que prévu. Tu rentres blessé.", { argent: 60000, sante: -15, bonheur: -3 }), O(0.15, "La mission tourne mal. Tu es capturé quelques mois.", { prison: 2, repute: -8, bonheur: -8 })]),
    C("Raccrocher", "🕊️", [O(1, "Tu tournes la page et ouvres une petite entreprise de sécurité.", { argent: 10000, bonheur: 4 })]),
  ],
});

ev("cascadeur_pro_premiere_chute", {
  tags: ["travail"], ic: "🏢", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "cascadeur_pro" },
  t: "Un réalisateur veut une chute de trois étages pour une scène. Le coordinateur te regarde, un coussin d'air au pied du mur.",
  c: [
    C("Sauter", "🪂", [O(0.75, "Tu atterris pile sur le coussin. La scène est dans la boîte.", { argent: 3500, courage: 2, repute: 2 }), O(0.25, "Tu rebondis mal et te tords une cheville.", { sante: -6, argent: 3500 })]),
    C("Demander un autre cascadeur", "🙋", [O(1, "Tu laisses ta place. La prudence est une vertu.", { prudent: 1 })]),
  ],
});

ev("cascadeur_pro_course_poursuite", {
  tags: ["travail"], ic: "🚗", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "cascadeur_pro" },
  t: "Une voiture doit passer sous un camion en marche. Tu as répété trois fois, mais jamais à pleine vitesse.",
  c: [
    C("Faire la prise", "🔥", [O(0.65, "La prise est parfaite. Le réalisateur applaudit.", { argent: 8000, repute: 4, bonheur: 5 }), O(0.35, "La voiture frotte le camion. Tu t'en sors avec des bleus.", { argent: 8000, sante: -9 })]),
    C("Demander une répétition de plus", "⏱️", [O(1, "Le coordinateur est d'accord. Plus de sécurité, moins de gloire.", { bonheur: 1 })]),
  ],
});

ev("cascadeur_pro_explosion", {
  tags: ["travail"], ic: "💥", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "cascadeur_pro" },
  t: "Une charge doit exploser à cinq mètres de toi. Tu portes une combinaison ignifugée, mais le vent tourne.",
  c: [
    C("Rester à ta place", "🔥", [O(0.7, "Tout se passe comme prévu. Le plan est magnifique.", { argent: 6000, repute: 3 }), O(0.3, "Une flamme t'effleure. Brûlure au second degré.", { sante: -12, argent: 6000 })]),
    C("Reculer", "🧯", [O(1, "Tu recules et la scène est refaite. La production grince des dents.", { repute: -1 })]),
  ],
});

ev("cascadeur_pro_doublure_star", {
  tags: ["travail"], ic: "⭐", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "cascadeur_pro" },
  t: "La star du film refuse de faire ses cascades. Elle t'invite à dîner pour te remercier.",
  c: [
    C("Accepter le dîner", "🍽️", [O(0.7, "Elle te recommande à toute la production.", { repute: 5, argent: 2000, bonheur: 4 }), O(0.3, "Elle t'oublie le lendemain.", { bonheur: -1 })]),
    C("Rentrer chez toi", "🏠", [O(1, "Tu récupères tranquillement pour la prochaine journée.", { sante: 1 })]),
  ],
});

ev("cascadeur_pro_accident_de_tournage", {
  tags: ["travail"], ic: "🚑", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "cascadeur_pro" },
  t: "Un camarade cascadeur se blesse gravement. L'équipe est sous le choc et la production veut finir la journée.",
  c: [
    C("Arrêter le tournage", "🛑", [O(0.7, "Le tournage est interrompu. Les assureurs te donnent raison.", { repute: 3, bonheur: -1 }), O(0.3, "La production te le reproche.", { repute: -3 })]),
    C("Continuer", "🎥", [O(0.5, "La journée passe sans nouvel incident.", { argent: 2000, bonheur: -3 }), O(0.5, "Un second accident survient.", { sante: -10, bonheur: -6 })]),
  ],
});

ev("cascadeur_pro_legende", {
  tags: ["travail"], ic: "🏆", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "cascadeur_pro" },
  t: "Les cascadeurs d'un grand pays te remettent un prix pour l'ensemble de ta carrière. Ta famille est dans la salle.",
  c: [
    C("Faire un discours", "🎤", [O(1, "Ta voix tremble, la salle se lève. Un moment inoubliable.", { repute: 8, bonheur: 8, argent: 5000 })]),
    C("Offrir le prix à ton équipe", "🤝", [O(1, "Tu partages le trophée. Les cascadeurs te vénèrent.", { repute: 6, bonheur: 7 })]),
  ],
});

ev("chasseur_epaves_premiere_plongee", {
  tags: ["travail"], ic: "🌊", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "chasseur_epaves" },
  t: "Vingt mètres de fond, des courants et un navire du dix-huitième siècle à moitié enseveli. Ton binôme te fait signe.",
  c: [
    C("Descendre jusqu'à l'épave", "🤿", [O(0.7, "Tu découvres des amphores intactes. L'équipe exulte.", { argent: 3000, repute: 2, bonheur: 5 }), O(0.3, "Le courant te surprend, tu remontes essoufflé.", { sante: -5, bonheur: -1 })]),
    C("Rester en surface pour guider", "📋", [O(1, "Tu coordonnes l'équipe. Ton sens de l'organisation est apprécié.", { repute: 1, bonheur: 1 })]),
  ],
});

ev("chasseur_epaves_tresor_en_vue", {
  tags: ["travail"], ic: "💎", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "chasseur_epaves" },
  t: "Les sonars repèrent un coffre sous des tonnes de vase. Le temps presse, la météo se dégrade.",
  c: [
    C("Plonger tout de suite", "⚓", [O(0.45, "Le coffre contient des pièces anciennes. Le musée t'en offre une fortune.", { argent: 140000, repute: 8, bonheur: 8 }), O(0.4, "Le coffre est vide. Quelqu'un était passé avant.", { bonheur: -3 }), O(0.15, "La tempête te surprend. Tu es sauvé de justesse.", { sante: -12, bonheur: -3 })]),
    C("Attendre la météo", "⏳", [O(1, "La tempête passe, mais un concurrent a trouvé le coffre avant toi.", { bonheur: -2 })]),
  ],
});

ev("chasseur_epaves_conflit_juridique", {
  tags: ["travail"], ic: "⚖️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "chasseur_epaves" },
  t: "Un État réclame l'épave et ses trésors. Ton armateur menace de te poursuivre si tu reviens bredouille.",
  c: [
    C("Négocier un partage", "🤝", [O(0.6, "Un accord est trouvé, et tout le monde repart satisfait.", { argent: 25000, repute: 3, bonheur: 3 }), O(0.4, "La négociation échoue et les avocats s'en mêlent.", { argent: -6000, bonheur: -3 })]),
    C("Livrer tout à l'État", "🏛️", [O(1, "Tu perds ta part mais gagnes l'estime des musées.", { repute: 5, bonheur: 2 })]),
  ],
});

ev("chasseur_epaves_requin", {
  tags: ["travail"], ic: "🦈", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "chasseur_epaves" },
  t: "Un requin tourne autour de ton équipe. Il n'a pas l'air méchant, mais il est très curieux.",
  c: [
    C("Rester immobile", "🧘", [O(0.8, "Il s'éloigne et tout le monde respire.", { courage: 2, bonheur: 2 }), O(0.2, "Il te frôle et te mordille la palme.", { sante: -4, bonheur: -2 })]),
    C("Remonter doucement", "⬆️", [O(0.9, "Tu remontes sans incident, un peu essoufflé.", { bonheur: 1 }), O(0.1, "Un accident de décompression te met au lit.", { sante: -12 })]),
  ],
});

ev("chasseur_epaves_pilleurs", {
  tags: ["travail"], ic: "🏴‍☠️", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "chasseur_epaves" },
  t: "Un bateau inconnu rôde autour de ton site. Des plongeurs clandestins pillent les vestiges la nuit.",
  c: [
    C("Alerter les garde-côtes", "📻", [O(0.7, "Les pilleurs sont arrêtés. Le site est sauvé.", { repute: 4, bonheur: 3 }), O(0.3, "Ils s'enfuient avec une partie des objets.", { argent: -3000, bonheur: -2 })]),
    C("Les affronter", "🥽", [O(0.4, "Ils partent en courant et laissent leur butin.", { repute: 3, courage: 2 }), O(0.6, "Tu te fais malmener.", { sante: -9, bonheur: -3 })]),
  ],
});

ev("chasseur_epaves_grande_decouverte", {
  tags: ["travail"], ic: "🏆", w: 5, once: false, cool: 5, ages: [16, 70], need: { job: "chasseur_epaves" },
  t: "Après des années de recherche, tu retrouves un galion mythique, chargé d'or. Le monde entier en parle.",
  c: [
    C("Tout déclarer et partager", "🌍", [O(0.8, "Un musée national t'accueille en héros. La prime est considérable.", { argent: 300000, repute: 14, bonheur: 12 }), O(0.2, "Les procédures s'éternisent.", { argent: 60000, repute: 6, bonheur: 3 })]),
    C("Garder le secret", "🤫", [O(0.4, "Tu revends discrètement une partie du butin.", { argent: 400000, repute: -6, bonheur: 5 }), O(0.6, "Un journaliste ébruite l'affaire. Le scandale est grand.", { argent: -10000, repute: -12, prison: 1, bonheur: -6 })]),
  ],
});

// ---------- 70_variantes_evenements ----------
{
// Variantes de texte pour les événements qui reviennent. Le moteur tire au hasard entre le texte d'origine et ses variantes.
// Les choix et les effets restent identiques, seule la façon de raconter change.
// Tous les textes évitent les deux-points.
const kit = require("../kit");
const ALT = {
  annee_tranquille: [
    "Rien de spécial ne se passe cette année. Tu en profites pour regarder la vie défiler par la fenêtre.",
    "Une année calme, presque suspecte. Tu cherches le piège, il n'y en a pas.",
    "Les mois s'enchaînent sans fracas. Ton agenda est étonnamment vide et ça ne te déplaît pas.",
    "Il ne se passe rien, ou presque. Même le facteur semble en vacances.",
  ],
  choc_controle_fiscal: [
    "Une enveloppe de l'administration fiscale traîne sur ton paillasson. Elle annonce un contrôle sur dix ans, et le ton est glacial.",
    "Un inspecteur des impôts s'invite chez toi avec une mallette et un sourire minuscule. Il veut voir tes comptes depuis dix ans.",
    "Le fisc s'intéresse à toi. Un courrier très poli te demande de justifier une décennie de dépenses.",
    "On sonne à la porte. C'est l'administration fiscale, avec des questions très précises sur des factures que tu avais oubliées.",
  ],
  choc_associe_disparu: [
    "Ton associé est injoignable depuis trois jours. Le compte de la société est vide et sa boîte aux lettres déborde.",
    "Plus de nouvelles de ton associé. Son bureau est nu, son téléphone coupé et la caisse de l'entreprise s'est évaporée.",
    "Tu appelles ton associé pour la dixième fois. Messagerie. Son appartement est vide et les comptes aussi.",
    "Ton associé a disparu avec l'argent. Il ne reste qu'un mug à son nom et une plante qui meurt doucement.",
  ],
  choc_krach: [
    "Un lundi noir sur les marchés. Les graphiques plongent, les experts balbutient et ton portefeuille fond sous tes yeux.",
    "Les bourses s'effondrent dès l'ouverture. Ton téléphone vibre de notifications rouges et ton café refroidit.",
    "Panique sur les places financières. Tout le monde vend, personne ne comprend, et tes placements dégringolent.",
    "Le marché perd la tête. Les écrans clignotent en rouge et un présentateur parle de crise avec une voix de pompes funèbres.",
  ],
  choc_arnaque_romantique: [
    "$fiancee, rencontré(e) en ligne, a l'air parfait(e). Puis un problème urgent surgit, un colis bloqué, un virement à faire vite.",
    "Depuis des semaines, $fiancee t'écrit des mots tendres. Ce soir, un ennui de douane exige un petit versement tout de suite.",
    "$fiancee, rencontrée sur internet, est merveilleuse. Une urgence d'argent vient pourtant de tomber, juste au bon moment.",
    "Tout allait bien avec $fiancee jusqu'au message de ce matin. Un imprévu coûteux, une demande d'aide, et ton cœur qui s'emballe.",
  ],
  choc_proces: [
    "Un huissier te remet une assignation. Une vieille connaissance réclame une somme énorme pour un contrat que tu avais oublié.",
    "Le courrier du tribunal est arrivé. Quelqu'un t'attaque pour une histoire de contrat vieille de plusieurs années.",
    "Tu reçois une convocation devant le juge. Un ancien contact estime que tu lui dois beaucoup d'argent.",
    "Un avocat t'écrit en recommandé. On te poursuit pour un accord que tu avais classé sans suite dans ta mémoire.",
  ],
  choc_cambriolage: [
    "Tu rentres et la porte est ouverte. Les placards sont vidés et ta télé a pris la clé des champs.",
    "Un cambriolage pendant ton absence. Les tiroirs sont retournés et les voisins n'ont rien entendu.",
    "Ton appartement ressemble à un champ de bataille polie. On a pris l'essentiel et laissé un désordre impeccable.",
    "En ouvrant la porte, tu devines tout de suite. Quelqu'un est passé avant toi et a servi tout ce qu'il pouvait.",
  ],
  choc_incendie: [
    "Une odeur de brûlé en pleine nuit. Les pompiers éteignent le feu, mais ta maison garde de belles traces de suie.",
    "Un court-circuit met le feu aux rideaux. Les secours arrivent vite, la cuisine beaucoup moins entière.",
    "Des flammes dans le salon. Les voisins hurlent, les pompiers courent et tes souvenirs fument.",
    "Le feu a pris pendant que tu dormais. Tout le monde est sorti, mais ton logement ressemble à un barbecue raté.",
  ],
  choc_ponzi: [
    "$copain jure avoir trouvé un placement miracle à quarante pour cent par an, garanti. Il te demande surtout d'en parler autour de toi.",
    "Un placement qui rapporte quarante pour cent sans risque, selon $copain. Il te le répète avec des yeux brillants.",
    "$copain te propose d'entrer dans un système fabuleux. Garanti, très rentable, et il faut recruter ses amis.",
    "Au dîner, $copain sort un tableau de chiffres éblouissants. Il parle de gains énormes et de liste d'attente.",
  ],
  choc_heritier_cache: [
    "Un inconnu sonne à ta porte avec un avocat. Il se dit enfant caché de ton parent et réclame sa part.",
    "Une personne que tu n'as jamais vue affirme être de ta famille. Elle a un test, des photos et beaucoup d'aplomb.",
    "Un avocat t'écrit au nom d'un enfant caché de ton parent. Il demande une part de l'héritage.",
    "Un visiteur inattendu prétend être ton demi-frère ou ta demi-sœur. Les documents sont soignés et l'ambiance électrique.",
  ],
  choc_addiction_paris: [
    "Tu te dis un dernier pari. Puis un autre. Ton téléphone est devenu un guichet qui ne ferme jamais.",
    "Les paris en ligne ont pris trop de place. Tu t'ennuies, tu rejoues, tu te promets que c'est la dernière fois.",
    "Un petit jeu pour s'amuser est devenu une habitude lourde. Chaque notification te serre l'estomac.",
    "Tu regardes ton solde et tes paris de la semaine. Quelque chose s'est détraqué sans que tu t'en rendes compte.",
  ],
  choc_rug_pull: [
    "Ta cryptomonnaie favorite a disparu du jour au lendemain. Site vide, équipe envolée et aucun message.",
    "Page blanche sur le site de ton jeton. L'équipe s'est évaporée avec la caisse et ton application ne répond plus.",
    "Le projet crypto dans lequel tu croyais n'existe plus. Fondateur injoignable, fonds envolés, forums silencieux.",
    "Ton jeton s'effondre à zéro en quelques heures. Les fondateurs ont quitté les discussions sans un mot.",
  ],
  choc_faillite_boite: [
    "Depuis des semaines, l'ambiance est lourde. Un matin, l'entreprise dépose le bilan et tout le monde récupère ses affaires.",
    "L'entreprise ferme du jour au lendemain. Un avis sur la porte, des cartons, des regards fuyants.",
    "Ton employeur est en faillite. Le tribunal envoie un administrateur et chacun repart avec un carton.",
    "Les salaires étaient en retard, tu t'en doutais. Ce matin, la boîte met la clé sous la porte.",
  ],
  choc_burnout: [
    "Tu t'effondres un matin, incapable de te lever. Ton médecin prononce un mot que tu redoutais, épuisement.",
    "Tes forces te lâchent. Chaque mail te fait peur et ton corps refuse de coopérer.",
    "Un matin, le réveil sonne dans le vide. Tu n'y arrives plus, et le médecin le confirme.",
    "Tu as tenu trop longtemps. Un soir, tu pleures devant un tableau Excel et tu comprends que ça suffit.",
  ],
  choc_scandale_presse: [
    "Un article te met en cause. Photos volées, vieux messages ressortis et un titre qui ne fait pas dans la nuance.",
    "La presse te tombe dessus. Un grand journal publie une enquête sur ta vie, et tout le monde en parle.",
    "Ton nom fait la une pour de mauvaises raisons. Le téléphone sonne sans arrêt et tes voisins chuchotent.",
    "Un journaliste a fouillé ton passé. Le papier est publié ce matin et les réseaux s'enflamment.",
  ],
  choc_conjoint_infidele: [
    "Un message lu par erreur, une note d'hôtel, une excuse bancale. Tu surprends $conjoint avec quelqu'un d'autre.",
    "Tu as des doutes sur $conjoint depuis des semaines. Un soir, la vérité s'impose devant tes yeux.",
    "$conjoint rentre tard, parle peu et sent un parfum inconnu. Tu finis par comprendre pourquoi.",
    "Des petits détails s'accumulent. Puis tu aperçois $conjoint à la terrasse d'un café avec une autre personne.",
  ],
  choc_secret_decouvert: [
    "Ton secret éclate au grand jour. $conjoint te regarde en silence et attend que tu parles.",
    "Un reçu oublié, un message mal effacé. $conjoint a tout compris et patiente sans rien dire.",
    "Quelqu'un a parlé. $conjoint te fixe depuis dix minutes avec un calme redoutable.",
    "Ton vieux secret ressurgit à l'instant le plus mal choisi. $conjoint attend tes explications.",
  ],
  choc_tentation: [
    "Un dîner pro, un verre de plus, et $collegue te regarde avec insistance. Tout peut basculer.",
    "La soirée s'éternise. $collegue se rapproche et tu sens que la sagesse chancelle.",
    "$collegue te sourit un peu trop longtemps. Il est tard, personne ne regarde.",
    "Après le travail, $collegue propose un dernier verre. Tu sais très bien où cela peut mener.",
  ],
  choc_enfant_maladie: [
    "Les résultats tombent, et le médecin baisse la voix. $enfant est malade, et le monde s'arrête un instant.",
    "Un diagnostic sérieux pour $enfant. Tout ce qui te semblait urgent devient soudain dérisoire.",
    "L'hôpital t'appelle. Les analyses de $enfant ne sont pas bonnes et il faut décider vite.",
    "Une longue nuit d'attente et un verdict difficile pour $enfant. Tu serres les poings en silence.",
  ],
  choc_ami_trahit: [
    "Tu apprends que $copain a trahi ta confiance. Secrets racontés, argent emprunté sous ton nom, signature imitée.",
    "$copain, ton meilleur ami, a parlé dans ton dos et utilisé ton identité pour un prêt. Tu tombes des nues.",
    "Un coup de téléphone et tu comprends. $copain a révélé tes secrets et signé à ta place.",
    "Rien ne va plus entre toi et $copain. Tu viens de découvrir ce qu'il a fait à ton insu.",
  ],
  choc_loterie: [
    "Un ticket oublié dans une poche. En vérifiant les numéros, tu relis trois fois avant de t'asseoir.",
    "Tu avais acheté un ticket pour rire. Les numéros s'affichent à l'écran et ton cœur cogne.",
    "Un soir, par curiosité, tu vérifies ton vieux ticket. Il y a quelque chose d'étrange avec les chiffres.",
    "Le tirage du soir te laisse bouche bée. Ton ticket porte les bons numéros, tous les bons.",
  ],
  choc_heritage_surprise: [
    "Un notaire t'écrit. Un grand-oncle presque inconnu t'a laissé sa maison et son perroquet.",
    "Une lettre officielle t'annonce un héritage. Un parent éloigné t'a couché sur son testament.",
    "Tu reçois un appel du notaire. Un grand-oncle, un perroquet et une maison pleine de poussière t'attendent.",
    "Un oncle dont tu te souviens à peine t'a légué ses biens. Le notaire ouvre le dossier avec solennité.",
  ],
  choc_idee_virale: [
    "Ta vidéo faite pour rire explose, dix millions de vues en quelques jours. Les messages affluent.",
    "Un extrait de toi devient viral. Des marques t'écrivent et ton téléphone chauffe.",
    "Sans l'avoir prévu, tu deviens célèbre sur internet. Des inconnus te reconnaissent dans la rue.",
    "Une blague en ligne cartonne. Les agences te contactent et tes notifications ne s'arrêtent plus.",
  ],
  choc_voiture_panne: [
    "Ta voiture tombe en panne en pleine autoroute. Le garagiste siffle en regardant le moteur et annonce un chiffre.",
    "Un bruit de casseroles, un nuage de fumée, et ta voiture s'arrête net. Le devis qui suit est salé.",
    "Panne grave sur la route. Le mécanicien secoue la tête, annonce un chiffre et te regarde avec compassion.",
    "Ta vieille voiture rend l'âme. Le garagiste propose une réparation qui coûte presque autant que la voiture.",
  ],
  choc_frais_medicaux: [
    "Une mauvaise chute et une opération. La mutuelle rembourse presque rien et la facture est vertigineuse.",
    "Tu sors de l'hôpital soulagé, puis tu reçois la note. Ta mutuelle couvre à peine une fraction.",
    "Une opération imprévue et un reste à charge énorme. L'accueil te sourit en tendant la facture.",
    "Des frais médicaux s'abattent sur toi. La mutuelle prend quelques lignes, le reste est pour toi.",
  ],
  choc_credit_conso: [
    "Tu ouvres ton relevé et tu vois la somme des mensualités. Petits crédits et grosses surprises.",
    "Plusieurs petits crédits s'additionnent. Le total ressemble soudain à un sérieux problème.",
    "Les mensualités s'accumulent. Un matin, tu additionnes tout et tu pâlis.",
    "Un crédit, puis un autre, puis un renouvellement. Tu regardes la colonne des dettes sans parler.",
  ],
  choc_licenciement_sec: [
    "Ton patron te convoque avec les ressources humaines. Ton poste est supprimé, avec effet immédiat.",
    "Une réunion imprévue, un café froid et une enveloppe. Tu es licencié sur-le-champ.",
    "On t'annonce la fin de ton contrat avec une phrase préparée. Tu récupères tes affaires dans un carton.",
    "Le directeur des ressources humaines est très aimable. Il t'annonce que ton poste n'existe plus.",
  ],
  choc_caution_ami: [
    "La banque t'appelle. $copain ne rembourse plus et ta signature de caution te rattrape.",
    "Tu te souviens d'avoir signé pour $copain, il y a longtemps. Aujourd'hui, la banque réclame son dû.",
    "Un conseiller bancaire t'explique que $copain est en défaut. La caution, c'est toi.",
    "$copain a cessé de payer son prêt. La banque se tourne maintenant vers toi, très poliment.",
  ],
  choc_expulsion: [
    "Les loyers impayés s'accumulent. Une lettre officielle annonce une expulsion prochaine.",
    "Le propriétaire n'attend plus. Une procédure d'expulsion est lancée contre toi.",
    "Une huissière vient apposer un avis sur ta porte. Tu risques de perdre ton logement.",
    "Tu reçois un recommandé terrible. Le propriétaire veut récupérer son bien et te laisse peu de temps.",
  ],
  chomage_premier: [
    "Les mois passent sans réponse aux candidatures. Ta boîte mail ressemble à un désert poli.",
    "Chaque matin, tu envoies un CV. Chaque soir, personne n'a répondu.",
    "Le chômage dure plus que prévu. Les offres se font rares et les refus ne sont même plus personnels.",
    "Tu cherches un emploi depuis longtemps. Les entretiens sont rares et les silences de plus en plus longs.",
  ],
  noel_famille: [
    "C'est Noël. La dinde brûle, l'oncle radote, et un cadeau mystère t'attend sous le sapin.",
    "Le repas de Noël tourne au chaos joyeux. Les enfants crient de joie et quelqu'un a oublié le dessert.",
    "Toute la famille se retrouve autour du sapin. Les cadeaux s'ouvrent et les anecdotes se répètent.",
    "Un Noël en famille, avec une dinde trop cuite, des chants approximatifs et un paquet qui intrigue.",
  ],
  promotion_proposee: [
    "Ta direction te convoque. Un poste plus gros, plus de responsabilités et une réunion de plus par jour.",
    "On t'annonce une promotion avec un sourire de circonstance. Le salaire monte, le temps libre non.",
    "Ton travail a été remarqué. Un nouveau poste t'attend, avec plus de pouvoir et plus de stress.",
    "Un directeur t'offre un poste supérieur. Il parle d'opportunité, tu penses surtout à ton agenda.",
  ],
  augmentation_demande: [
    "Les prix grimpent et ton salaire reste. Tu répètes ton discours devant le miroir.",
    "Tu hésites depuis des semaines. Il est temps de demander une augmentation, ou d'y renoncer.",
    "Ton salaire n'a pas bougé depuis longtemps. Ton reflet te dit d'oser.",
    "Une année de plus sans augmentation. Tu prépares tes arguments et tu avales ta salive.",
  ],
  nouveau_job_offre: [
    "Un chasseur de têtes te contacte. Une grande entreprise propose un meilleur salaire et un babyfoot.",
    "Une offre arrive dans ta boîte mail. Plus d'argent, plus de promesses, et des locaux flambant neufs.",
    "Un recruteur te repère. Le poste est séduisant et l'entreprise soigne son image.",
    "Un appel inattendu, une offre alléchante. Tu te demandes si l'herbe est plus verte ailleurs.",
  ],
};
let n = 0;
Object.keys(ALT).forEach((id) => { const e = kit.byId[id]; if (e) { e.alt = ALT[id]; n += ALT[id].length; } });
}
