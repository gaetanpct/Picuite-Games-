// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 10_enfance ----------
{
// Scènes de l'enfance (6 à 11 ans)
const { ev, flash, O, C, D } = require("../kit");

ev("rentree", {
  must: 100, ages: [6, 8], tags: ["ecole"], ic: "🎒🏫", who: { prof: "teacher", copain: "bestfriend" },
  t: "C'est la rentrée dans la classe de {$prof:M.|Mme} $prof, à $ville. Un nouveau cartable sur le dos, tu découvres tes camarades. $copain te fait signe de venir s'asseoir à côté de {$copain:lui|elle}, mais la place du fond, près du radiateur, est libre.",
  c: [
    D("T'asseoir à côté de $copain", "🤝", "Vous passez la matinée à échanger des gommes parfumées. Une amitié solide se dessine.", { rel: { copain: 12 }, sociable: 3, bonheur: 3 }),
    D("Prendre la place du fond", "🔥", "Du fond de la classe, tu observes tout. Tu te sens un peu seul(e) mais libre comme l'air.", { courage: 3, rel: { copain: -4 }, bonheur: 1 }),
    D("Te placer au premier rang", "✋", "{$prof:M.|Mme} $prof est ravi(e) de ta motivation. Les autres te regardent avec méfiance.", { notes: 6, intel: 2, sociable: -2, rel: { prof: 10 } }),
  ],
});

ev("cantine_poisson", {
  ages: [6, 11], tags: ["ecole"], ic: "🍽️", roll: { plat: "plats" },
  t: "À la cantine, on sert du $plat. L'odeur est, disons, caractéristique. Ton voisin de table te défie de tout manger.",
  c: [
    C("Tout manger, courageusement", "💪", [O(0.6, "Tu avales tout sans broncher. La cantine t'applaudit !", { courage: 3, repute: 2 }), O(0.4, "Tu avales, et tu regrettes aussitôt. Direction l'infirmerie.", { courage: 2, sante: -4, bonheur: -2 })], { risk: 1 }),
    D("Refiler ta part au chien du gardien", "🐕", "Le chien du gardien est ravi. Toi, tu es un peu coupable.", { honnete: -2, bonheur: 1 }),
    D("Faire semblant d'avoir mal au ventre", "🤒", "L'infirmière n'est pas dupe, mais elle te glisse un bonbon à la réglisse.", { honnete: -2, bonheur: 1 }),
  ],
});

ev("dent_de_lait", {
  ages: [6, 9], tags: ["sante"], ic: "🦷🧚", w: 6,
  t: "Ta première dent de lait tombe, en plein milieu d'une pomme. On te dit que la petite souris passera cette nuit.",
  c: [
    C("Mettre la dent sous l'oreiller", "🌙", [O(0.7, "Au matin, une pièce brille sous ton oreiller. Magique.", { argent: 3, bonheur: 3 }), O(0.3, "Au matin, un petit mot de la souris dit qu'elle est en grève. Tu es déçu(e).", { bonheur: -2, argent: 1 })]),
    D("Garder la dent dans ta poche pour toujours", "🧿", "La dent devient ton porte-bonheur personnel. Ta mère trouve ça un peu dégoûtant.", { creatif: 2, bonheur: 1 }),
    C("Tenter d'attraper la petite souris", "🪤", [O(0.5, "Tu veilles toute la nuit, et tu t'endors à 21 h. La souris te félicite d'un petit mot.", { argent: 2, bonheur: 1 }), O(0.5, "Tu prends ton père en flagrant délit de souris. Le mystère est brisé.", { intel: 2, bonheur: -1, argent: 5 })]),
  ],
});

ev("devoirs_mange", {
  ages: [6, 11], tags: ["ecole"], ic: "📚🐕", w: 5, who: { prof: "teacher" },
  t: "Tu n'as pas fait tes devoirs. {$prof:M.|Mme} $prof arrive en classe et les demande. Tu as trois secondes pour trouver une excuse.",
  c: [
    C("« Mon chien les a mangés »", "🐶", [O(0.35, "Toute la classe éclate de rire, et la maîtresse aussi. Tu t'en tires avec un avertissement.", { charme: 2, bonheur: 2, rel: { prof: -2 } }), O(0.65, "Tu n'as pas de chien. Punition, et une lettre aux parents.", { honnete: -3, notes: -3, rel: { prof: -6 } })], { risk: 1 }),
    D("Avouer honnêtement", "😔", "{$prof:M.|Mme} $prof apprécie ta franchise. Tu feras les devoirs en double demain.", { honnete: 4, notes: -1, rel: { prof: 6 } }),
    C("Copier sur ton voisin en vitesse", "✏️", [O(0.5, "Personne ne remarque rien. Tu es un génie du plagiat.", { notes: 2, honnete: -3 }), O(0.5, "Tu es pris(e) la main dans le cahier de ton voisin.", { notes: -4, repute: -2, honnete: -2 })], { risk: 1 }),
  ],
});

ev("tirelire_cochon", {
  ages: [7, 11], tags: ["argent"], ic: "🐷💰", w: 5,
  t: "Ta tirelire en forme de cochon commence à être bien remplie. Il y a un jouet en vitrine qui te fait de l'œil depuis des semaines.",
  c: [
    C("Acheter le jouet tout de suite", "🧸", [O(1, "Tu craques ! Le jouet est génial pendant trois jours, puis il rejoint le fond du placard.", { argent: -40, bonheur: 4 })], { cost: 40 }),
    D("Continuer à économiser", "🐖", "Ta tirelire grossit, et tu te sens très responsable.", { prudent: 3, argent: 20, bonheur: 1 }),
    D("Offrir un cadeau à ta mère avec", "🎁", "Ta mère pleure de joie. Ça valait bien un jouet.", { bonte: 4, argent: -20, bonheur: 3, rel: { mere: 8 } }, { cost: 20 }),
  ],
});

ev("anniv_invitation", {
  ages: [6, 11], tags: ["amis"], ic: "🎂🎈", who: { ami: "friend" },
  t: "$ami t'invite à son anniversaire. Il y aura un château gonflable, des bonbons à volonté et un clown. Mais ce jour-là, tu avais prévu un match de foot avec ton équipe.",
  c: [
    D("Aller à l'anniversaire", "🎈", "Tu rebondis jusqu'à la nausée. Tu rentres avec un sachet de bonbons et un tatouage de dragon.", { rel: { ami: 10 }, bonheur: 4, sociable: 2 }),
    D("Aller au foot", "⚽", "Tu marques deux buts ! $ami boude un peu, mais pardonne vite.", { sport: 3, rel: { ami: -6 }, bonheur: 3 }),
    C("Tenter de faire les deux", "🏃", [O(0.4, "Tu arrives avec les crampons sur le château gonflable. Succès fou, mais le château est percé.", { rel: { ami: 4 }, repute: 2, bonheur: 4, argent: -15 }), O(0.6, "Tu es en retard partout, tu n'amuses personne.", { rel: { ami: -3 }, bonheur: -2 })], { risk: 1 }),
  ],
});

ev("monstre_sous_lit", {
  ages: [6, 9], tags: ["famille", "loufoque"], ic: "👹🛏️", w: 5,
  t: "Il y a un monstre sous ton lit. Tu l'entends respirer. Il a l'air de manger des biscottes.",
  c: [
    C("Regarder sous le lit", "🔦", [O(0.5, "C'est juste un monstre à poil doux qui voulait de la compagnie. Il devient ton nouvel ami secret.", { courage: 4, flag: "monstre_ami", bonheur: 4 }), O(0.5, "Rien du tout, mais tu as trouvé une chaussette perdue depuis un an.", { courage: 2, bonheur: 1 })]),
    D("Appeler ta mère", "🙋", "Elle vérifie, rassure, et te laisse une veilleuse. Tu dors comme un bébé.", { rel: { mere: 5 }, bonheur: 2, courage: -1 }),
    D("Lui proposer un gâteau", "🍪", "Le monstre accepte le gâteau et disparaît avec un petit rot poli.", { bonte: 3, creatif: 3, bonheur: 3 }),
  ],
});

ev("recre_bagarre", {
  ages: [6, 11], tags: ["ecole"], ic: "🥊🏫", who: { rival: "rival" },
  t: "À la récré, $rival se moque de ta coiffure. Un cercle d'enfants se forme, impatient de voir la suite.",
  c: [
    C("Répondre par un coup de poing", "🥊", [O(0.5, "Tu le mets à terre. Ton nom est maintenant craint dans la cour. Tu es convoqué(e) chez le directeur.", { courage: 3, repute: -3, notes: -2, bonte: -3, rel: { rival: -8 } }), O(0.5, "Tu prends une raclée, mais tu sauves ton honneur.", { courage: 4, sante: -4, bonheur: -3, rel: { rival: -4 } })], { risk: 2 }),
    D("Répondre par une blague", "😎", "Tout le monde rit. Même $rival est désarmé.", { charme: 3, sociable: 2, rel: { rival: 6 }, repute: 2 }),
    D("Aller voir la maîtresse", "🙋", "Tu passes pour un(e) mouchard(e), mais la maîtresse règle l'affaire.", { honnete: 2, repute: -2, rel: { rival: -5 } }),
    D("Ignorer et t'en aller", "🚶", "Tu avais d'autres chats à fouetter. Tu gagnes en maturité.", { prudent: 3, bonheur: -1 }),
  ],
});

ev("spectacle_fin_annee", {
  ages: [6, 11], tags: ["ecole"], ic: "🎭🌟", w: 6,
  t: "C'est le spectacle de fin d'année de l'école. La maîtresse cherche des volontaires pour le grand rôle de l'arbre. Mais il y a aussi le rôle de la princesse, du prince, du narrateur, et de la citrouille.",
  c: [
    C("Le rôle principal", "👑", [O(0.55, "Tu es éblouissant(e), tes parents pleurent, la salle se lève. Une étoile est née.", { charme: 4, repute: 4, bonheur: 5, creatif: 3 }), O(0.45, "Tu oublies ton texte et tu improvises une danse. Le public adore, la maîtresse beaucoup moins.", { charme: 2, bonheur: 2, creatif: 3 })], { risk: 1 }),
    D("L'arbre", "🌳", "Ton rôle consiste à rester immobile. Tu le fais avec talent et personne ne te remarque.", { prudent: 2, bonheur: 1 }),
    D("La citrouille", "🎃", "Le costume est ridicule. Tu es le plus gros succès de la soirée.", { charme: 2, creatif: 3, repute: 3, bonheur: 4 }),
    D("Rester dans les coulisses", "🎬", "Tu règles les lumières et le son. Personne ne le sait, mais tu as tout sauvé.", { intel: 3, creatif: 2, bonheur: 2 }),
  ],
});

ev("poux_classe", {
  ages: [6, 10], tags: ["sante", "ecole"], ic: "🐛💇", w: 4,
  t: "Une alerte aux poux circule dans la classe. Ta mère t'inspecte la tête avec une loupe et un peigne fin.",
  c: [
    C("Te laisser faire sans broncher", "😬", [O(0.5, "Rien du tout, tes cheveux sont impeccables.", { bonheur: 1 }), O(0.5, "Verdict, quelques passagers clandestins. Shampoing violet et bonnet pendant trois semaines.", { bonheur: -3, charme: -1 })]),
    D("Te raser la tête, par précaution", "🧑‍🦲", "Radical. Tu deviens le chauve de la classe. Les copains te trouvent super courageux.", { courage: 4, charme: -2, repute: 2, bonheur: 1 }),
    D("Transformer ça en jeu, avec des surnoms pour les poux", "🐜", "Tu baptises chacun de tes poux. L'infirmière en perd son latin.", { creatif: 4, bonheur: 2, sociable: 1 }),
  ],
});

ev("classe_verte", {
  ages: [8, 11], tags: ["ecole", "aventure"], ic: "🌲🚌", w: 5, who: { ami: "friend", prof: "teacher" },
  t: "Départ en classe verte ! Une semaine dans un chalet avec toute la classe, {$prof:M.|Mme} $prof et des chèvres. Le soir, $ami propose une expédition secrète dans les bois.",
  c: [
    C("Suivre $ami dans les bois", "🌙", [O(0.5, "Vous découvrez une cabane abandonnée et un trésor de bonbons périmés. Une nuit mémorable.", { courage: 4, bonheur: 5, rel: { ami: 10 } }), O(0.5, "Vous vous perdez et c'est {$prof:M.|Mme} $prof qui vous retrouve avec une lampe torche. Grosse punition.", { courage: 3, repute: -3, rel: { ami: 4, prof: -8 } })], { risk: 1 }),
    D("Rester au chalet à jouer aux cartes", "🃏", "Tu gagnes toutes les parties. Tu repars avec trois paquets de bonbons et zéro scrupule.", { intel: 2, argent: 5, bonheur: 3 }),
    D("Passer la nuit à nourrir les chèvres", "🐐", "Les chèvres t'adorent. Tu leur donnes des noms de rois.", { bonte: 3, creatif: 2, bonheur: 4 }),
  ],
});

ev("bulletin_surprise", {
  ages: [7, 11], tags: ["ecole", "famille"], ic: "📄😬", w: 6,
  t: "Le bulletin de ce trimestre arrive ce soir. Tu sais qu'il n'est pas terrible. Tes parents attendent à la porte avec un grand sourire inquiétant.",
  c: [
    D("Le montrer tout de suite", "📬", "Tes parents soupirent mais apprécient ta franchise. On en reparle demain.", { honnete: 3, rel: { mere: 3, pere: 3 }, bonheur: -1 }),
    C("Cacher le bulletin dans le jardin", "🌷", [O(0.4, "Le bulletin disparaît. Personne n'en parle jamais plus.", { honnete: -4, bonheur: 2 }), O(0.6, "Le chien l'a retrouvé et l'a rapporté fièrement à tes parents.", { honnete: -3, rel: { mere: -5, pere: -5 }, bonheur: -3 })], { risk: 1 }),
    D("Modifier discrètement une note au stylo", "🖊️", "Un 4 devient un 14. Tu es un artiste mais un petit criminel.", { honnete: -6, creatif: 3, notes: 1 }),
    D("Promettre de bosser plus", "🤞", "Ta promesse touche tes parents. Tu seras vigilant(e), enfin presque.", { notes: 3, prudent: 1, bonheur: 1 }),
  ],
});

ev("fee_des_dents_dispute", {
  ages: [6, 8], tags: ["famille"], ic: "🧚💸", w: 3,
  t: "Ton ami te dit que la petite souris laisse dix euros. Toi, tu n'as eu qu'une pièce de deux centimes. Il y a de l'injustice dans l'air.",
  c: [
    D("Écrire une lettre de réclamation à la souris", "✉️", "La souris répond par un petit mot d'excuse et une pièce de plus. Ton sens de la négociation est né.", { charme: 2, creatif: 2, argent: 5 }),
    D("Passer à autre chose", "🤷", "Les voies de la souris sont impénétrables.", { prudent: 2 }),
  ],
});

ev("ami_imaginaire", {
  ages: [6, 9], tags: ["loufoque"], ic: "👻🎈", w: 5, roll: { fou: "fous" },
  t: "Tu as maintenant un ami imaginaire. Il s'appelle Monsieur Plouf, il est à moitié poisson, à moitié homme d'affaires, et il te donne parfois des conseils de placement.",
  c: [
    C("Écouter ses conseils", "🐟", [O(0.5, "Monsieur Plouf te conseille de garder ta pièce de deux euros. Tu l'écoutes. Elle devient un souvenir précieux.", { prudent: 3, argent: 5, bonheur: 3 }), O(0.5, "Monsieur Plouf te conseille de manger du sable. Tu n'écoutes que la moitié.", { bonheur: 2, sante: -2, creatif: 3 })]),
    D("Lui offrir une place à table", "🍽️", "Tes parents mettent un couvert en plus. Tu es adoré par ta famille, même si inquiétante.", { creatif: 4, bonheur: 4, rel: { mere: 3 } }),
    D("Lui dire adieu, tu grandis", "👋", "Monsieur Plouf s'évapore avec un petit pop. Tu retiens une larme.", { intel: 2, bonheur: -2, prudent: 2 }),
  ],
});

ev("voisin_grincheux", {
  ages: [7, 11], tags: ["amis"], ic: "👴🏡", who: { voisin: "neighbor" },
  t: "Le voisin $voisin confisque ton ballon qui a atterri dans son jardin pour la troisième fois. Il t'a dit que la prochaine fois, il le crève.",
  c: [
    C("Aller sonner pour le récupérer", "🔔", [O(0.5, "Il te rend le ballon avec un petit sourire. En fait, il est un peu seul.", { courage: 3, bonte: 2, rel: { voisin: 8 } }), O(0.5, "Il te donne un sermon d'une heure, mais finit par te rendre le ballon.", { courage: 2, bonheur: -1, rel: { voisin: -2 } })]),
    D("Passer par-dessus la clôture la nuit", "🌙", "Mission accomplie, ballon récupéré, pantalon déchiré.", { courage: 4, honnete: -2, rel: { voisin: -6 }, argent: -10 }),
    D("Lui offrir des gâteaux pour le calmer", "🍪", "Il sourit un peu. Désormais il te garde tes ballons dans une caisse.", { charme: 3, bonte: 3, rel: { voisin: 10 } }),
  ],
});

ev("ecole_visite_pompiers", {
  ages: [6, 9], tags: ["ecole"], ic: "🚒🔥", w: 4,
  t: "Les pompiers viennent visiter l'école. Le plus costaud te propose de monter sur l'échelle, et de tenir la lance à incendie.",
  c: [
    C("Monter sur l'échelle", "🪜", [O(0.7, "La vue d'en haut est magnifique. Tu veux devenir pompier, ou oiseau.", { courage: 4, bonheur: 4, flag: "reve_pompier" }), O(0.3, "Tu as le vertige et tu redescends en pleurant.", { courage: 1, bonheur: -2 })]),
    C("Tenir la lance", "💦", [O(0.5, "Tu arroses toute la classe sans le vouloir. Fou rire général.", { repute: 3, bonheur: 4, sociable: 2 }), O(0.5, "Tu arroses la maîtresse. Punition.", { notes: -2, repute: -2, bonheur: 2 })], { risk: 1 }),
    D("Poser mille questions au pompier", "❓", "Tu en sais autant sur les extincteurs que le chef de caserne.", { intel: 3, notes: 2 }),
  ],
});

ev("premier_velo", {
  ages: [6, 9], tags: ["famille", "sport"], ic: "🚲", w: 5, who: { pere: "pere" },
  t: "Ton père te débarrasse des petites roues de ton vélo. « Tu es prêt(e) », dit-il, la voix pleine d'inquiétude.",
  c: [
    C("Pédaler à fond sur la descente", "💨", [O(0.5, "Tu files comme le vent ! Tu fais le tour du quartier en poussant des cris de joie.", { sport: 3, courage: 4, bonheur: 5 }), O(0.5, "Tu t'écrases dans un buisson de ronces. Genoux en miettes mais fierté intacte.", { sport: 2, courage: 3, sante: -4 })], { risk: 1 }),
    D("Y aller doucement avec ton père qui court derrière", "👨‍👦", "Il court, il transpire, il rit. Un beau souvenir.", { rel: { pere: 10 }, sport: 2, bonheur: 4 }),
    D("Refuser, tu préfères les petites roues", "🛞", "Tu gardes tes petites roues encore un peu. Ce n'est pas grave.", { prudent: 3, bonheur: -1 }),
  ],
});

ev("brocante_trouvaille", {
  ages: [7, 11], tags: ["argent", "aventure"], ic: "🏺🛒", w: 4, roll: { prix: [3, 15, 1] },
  t: "Dans une brocante, un vieux monsieur te propose un petit objet poussiéreux pour $prix. Il te dit que c'est un authentique anneau magique, ou presque.",
  c: [
    C("L'acheter", "💍", [O(0.15, "L'anneau est un vrai bijou ancien ! Un expert t'en offre plus tard une belle somme.", { argent: 120, bonheur: 5, flag: "anneau_ancien" }), O(0.85, "C'est un anneau de rideau. Mais il est joli.", { bonheur: 1 })], { cost: 8 }),
    D("Marchander", "🪙", "Tu négocies comme un vieux marchand. Le vieux monsieur est impressionné.", { charme: 3, intel: 2, argent: 2 }),
    D("Passer ton chemin", "🚶", "Tu continues ta promenade. L'anneau reste dans ses rêves.", { prudent: 2 }),
  ],
});

ev("chien_perdu", {
  ages: [7, 11], tags: ["animal", "amis"], ic: "🐕🔎", w: 5,
  t: "Un chien errant te suit depuis l'école. Il a un collier, mais pas d'adresse. Il te regarde avec des yeux de caramel.",
  c: [
    C("Le ramener à la maison", "🏠", [O(0.5, "Tes parents acceptent de le garder le temps de trouver son maître. Il reste finalement pour toujours.", { bonheur: 6, bonte: 3, flag: "chien_adopte" }), O(0.5, "Tes parents refusent, mais le chien retrouve son maître le lendemain. Tu reçois une jolie récompense.", { bonte: 3, argent: 20, bonheur: 3 })]),
    D("Chercher le maître avec des affiches", "📄", "Tu dessines des affiches pendant des heures. Le maître se manifeste et te remercie avec des gâteaux.", { bonte: 4, creatif: 2, rel: { mere: 4 }, bonheur: 3 }),
    D("Le laisser tranquille", "🚶", "Il s'éloigne, tu ressens un petit pincement au cœur.", { prudent: 2, bonheur: -2 }),
  ],
});

ev("grands_parents_vacances", {
  ages: [6, 11], tags: ["famille"], ic: "👵🏡", w: 5,
  t: "Les vacances chez mamie et papi ! Ils t'offrent des crêpes à toute heure, des histoires de guerre et des leçons de pêche.",
  c: [
    D("Pêcher avec papi toute la journée", "🎣", "Vous ne prenez rien, mais vous rigolez beaucoup. Il te raconte comment il a rencontré mamie.", { bonheur: 5, intel: 1, rel: { mere: 2 } }),
    D("Aider mamie à la cuisine", "🥞", "Tu apprends à faire la pâte à crêpes comme personne. Tu deviens le chef des crêpes de la famille.", { creatif: 3, bonheur: 4, sante: -1, flag: "crepes_secret" }),
    C("Explorer le grenier", "🕸️", [O(0.35, "Tu y trouves un coffre de lettres anciennes et une médaille de guerre. Papi est ému aux larmes.", { bonheur: 5, intel: 2, flag: "coffre_grenier" }), O(0.65, "Tu y trouves des araignées, mais aussi un vieux jeu de société génial.", { courage: 2, bonheur: 3 })]),
  ],
});

ev("jeu_video_epuisant", {
  ages: [8, 11], tags: ["jeu"], ic: "🎮🌙", w: 5,
  t: "Ton ami t'a prêté un jeu vidéo génial. Ça fait trois heures que tu joues et il faut aller dormir demain, il y a école.",
  c: [
    C("Continuer en cachette sous la couette", "🔦", [O(0.5, "Tu finis le jeu en une nuit ! Tu es le roi du niveau 12, mais fatigué(e).", { sport: -2, bonheur: 5, sante: -3, intel: 1 }), O(0.5, "Tes parents te surprennent. Console confisquée une semaine.", { bonheur: -4, honnete: -2 })], { risk: 1 }),
    D("Éteindre et dormir", "😴", "Tu fais un rêve où tu es le héros du jeu. Il y avait des tartes volantes.", { sante: 2, prudent: 2, bonheur: 1 }),
    D("Proposer à ton frère ou ta sœur de jouer avec toi", "🧑‍🤝‍🧑", "Vous jouez à deux et vous vous amusez beaucoup. Vous finissez fâchés à cause du score.", { sociable: 2, bonheur: 3 }),
  ],
});

ev("kermesse_stand", {
  ages: [6, 11], tags: ["ecole", "argent"], ic: "🎪🎯", w: 5,
  t: "C'est la kermesse de l'école ! Il y a un stand de tir, un stand de pêche aux canards, une grosse tombola et du barbe à papa à volonté. Tu as quelques pièces dans la poche.",
  c: [
    C("Tenter la tombola", "🎟️", [O(0.1, "Tu gagnes le gros lot, un vélo flambant neuf !", { bonheur: 8, sport: 2, item: "velo" }), O(0.9, "Tu gagnes un porte-clés en forme de tarte.", { bonheur: 1, argent: -3 })], { cost: 3 }),
    D("Manger du barbe à papa jusqu'à l'écœurement", "🍭", "Tu es malade comme un chien, mais tellement heureux.", { sante: -3, bonheur: 5, argent: -5 }, { cost: 5 }),
    D("Tenir un stand toi-même", "🧑‍🍳", "Tu vends des citronnades et récoltes une jolie somme pour la classe.", { ambition: 3, charme: 2, argent: 15, repute: 3 }),
  ],
});

ev("copain_triche", {
  ages: [8, 11], tags: ["ecole"], ic: "📝👀", who: { ami: "friend" },
  t: "Pendant l'interro de maths, $ami te glisse un petit papier. « Passe-moi tes réponses et je te donne mes billes. »",
  c: [
    C("Accepter l'échange", "🔴", [O(0.5, "Personne ne s'en rend compte, tu empoches la moitié de la collection de billes.", { honnete: -4, argent: 5, rel: { ami: 4 } }), O(0.5, "Le maître vous surprend. Zéro pour tous les deux et conseil de classe.", { honnete: -3, notes: -4, rel: { ami: -6 }, repute: -3 })], { risk: 1 }),
    D("Refuser fermement", "✋", "$ami boude pendant deux jours, puis il comprend. Ta fierté est intacte.", { honnete: 4, rel: { ami: -4 }, bonheur: 1 }),
    D("Dénoncer $ami au maître", "👀", "Tu passes pour une balance. Mais le maître t'apprécie.", { honnete: 2, bonte: -3, repute: -3, rel: { ami: -12 } }),
  ],
});

ev("marche_du_samedi", {
  ages: [7, 11], tags: ["famille", "argent"], ic: "🥬🧺", w: 4, who: { mere: "mere" },
  t: "Au marché du samedi, ta mère te confie quelques pièces pour acheter des tomates. Un marchand te propose une affaire, trois fois plus de tomates pour le même prix, mais elles sont un peu... molles.",
  c: [
    C("Accepter l'affaire", "🍅", [O(0.5, "Tu rentres avec un sac énorme. Ta mère fait de la sauce pour tout le quartier.", { bonheur: 3, intel: 1, rel: { mere: 4 } }), O(0.5, "Les tomates sont pourries. Ta mère fronce les sourcils.", { rel: { mere: -3 }, bonheur: -2 })]),
    D("Acheter les tomates normales", "🧺", "Une transaction impeccable. Ta mère est fière de toi.", { prudent: 3, rel: { mere: 5 } }),
    D("Garder la monnaie pour un bonbon", "🍬", "Un petit larcin sucré qui laisse un goût de culpabilité.", { honnete: -3, bonheur: 2, argent: 2 }),
  ],
});

ev("lettre_pere_noel", {
  ages: [6, 9], tags: ["famille"], ic: "🎅✉️", w: 4,
  t: "Tu écris ta lettre au Père Noël. Tu sais qu'il ne peut pas tout apporter. Pourtant, ta liste est longue comme un bras.",
  c: [
    D("Demander un seul gros cadeau", "🎁", "Tu l'obtiens, c'est la joie ! Mais tu t'ennuies un peu après.", { bonheur: 4, prudent: 2 }),
    D("Demander tout ce qui existe", "📜", "Tu reçois la moitié. Beaucoup d'objets, peu d'amour.", { bonheur: 2, ambition: 2 }),
    D("Demander un cadeau pour quelqu'un d'autre", "💞", "Ta famille est bouleversée par ta générosité. Ton cadeau à toi est modeste mais touchant.", { bonte: 5, bonheur: 3, rel: { mere: 6, pere: 6 } }),
    D("Lui demander un job d'elfe", "🧝", "Le Père Noël répond poliment que le marché de l'emploi est complet.", { creatif: 3, ambition: 2, bonheur: 2 }),
  ],
});

ev("troc_cour", {
  ages: [7, 11], tags: ["argent", "ecole"], ic: "🃏🔄", w: 6, who: { rival: "rival" },
  t: "Dans la cour, un marché de cartes à collectionner s'est monté. Il te manque une carte rare pour finir ta collection. $rival en a deux.",
  c: [
    C("Proposer un échange très avantageux pour lui", "🤝", [O(0.5, "$rival accepte et tu complètes ta collection. Il se croit très malin.", { bonheur: 4, charme: 2, rel: { rival: 5 } }), O(0.5, "$rival refuse net. Il t'a repéré(e) comme un pigeon.", { bonheur: -2, rel: { rival: -3 } })]),
    C("Lui piquer la carte", "🦹", [O(0.4, "Tu repars avec la carte sans bruit. Tu as le sens du risque.", { honnete: -5, courage: 3, bonheur: 3 }), O(0.6, "Tu te fais prendre, la cour entière le sait.", { honnete: -4, repute: -6, rel: { rival: -12 } })], { risk: 2 }),
    D("Revendre une de tes cartes pour en acheter une autre", "💱", "Un petit commerce naît dans la cour. Tu apprends l'art de la marge.", { intel: 2, ambition: 3, argent: 10 }),
  ],
});

ev("cirque_arrive", {
  ages: [6, 11], tags: ["loufoque", "aventure"], ic: "🎪🤡", w: 4,
  t: "Un cirque s'installe dans le champ derrière chez toi. Le clown te repère dans la foule et t'invite sur la piste.",
  c: [
    C("Monter sur la piste", "🤹", [O(0.6, "Tu jongles avec trois balles, et le public rugit ! Le directeur du cirque te glisse sa carte.", { charme: 3, creatif: 4, repute: 3, bonheur: 5, flag: "carte_cirque" }), O(0.4, "Tu reçois une tarte à la crème en pleine figure. Le public est en délire.", { bonheur: 2, repute: 2, charme: -1 })]),
    D("Rester dans le public et applaudir", "👏", "Tu passes un super après-midi sans prendre de tartes.", { bonheur: 3, prudent: 2 }),
    D("Te cacher dans une caisse de clowns", "📦", "Tu voyages sans le savoir jusqu'au village voisin. Tes parents ont eu très peur.", { courage: 4, bonheur: 2, rel: { mere: -6, pere: -6 } }),
  ],
});

ev("tricherie_cartes", {
  ages: [7, 11], tags: ["jeu"], ic: "🃏😏", w: 4,
  t: "Tu joues aux cartes avec ton grand-père. Il triche à chaque partie, et tu l'as remarqué. Il a un petit sourire en coin.",
  c: [
    D("Tricher aussi, pour l'égaler", "😈", "Une partie d'anthologie, vous trichez tous les deux avec panache. Vous êtes inséparables.", { creatif: 3, honnete: -2, bonheur: 4 }),
    D("Le dénoncer fièrement", "☝️", "Papi éclate de rire et te félicite pour ton sens de l'observation.", { intel: 3, honnete: 2, bonheur: 2 }),
    D("Ne rien dire et perdre", "🙂", "Tu laisses faire, tu aimes le voir gagner. Il te donne un billet à la fin.", { bonte: 3, argent: 10, bonheur: 3 }),
  ],
});

ev("goutte_eau_robot", {
  ages: [8, 11], tags: ["loufoque", "ecole"], ic: "🤖💧", w: 4,
  t: "Lors du concours de sciences de l'école, tu dois présenter un projet. Tu as le choix entre un volcan en pâte à sel, un robot en carton et un système d'arrosage... en forme de tarte.",
  c: [
    C("Le volcan", "🌋", [O(0.6, "L'éruption est spectaculaire ! Tu arroses un peu le jury. Mention honorable.", { intel: 3, notes: 3, repute: 3, bonheur: 4 }), O(0.4, "Le volcan reste muet. Le jury a pitié de toi.", { notes: 1, bonheur: -1 })]),
    D("Le robot en carton", "🤖", "Il ne bouge pas mais il a une personnalité. Le jury est charmé.", { creatif: 4, notes: 2, bonheur: 3 }),
    C("Le système d'arrosage en forme de tarte", "🥧", [O(0.4, "Révolution ! Le jury veut le breveter. Tu es un génie incompris.", { intel: 5, creatif: 5, repute: 5, bonheur: 6, notes: 5, flag: "invention_tarte" }), O(0.6, "Il a tout inondé. Zéro, mais standing ovation.", { creatif: 3, repute: 2, bonheur: 2, notes: -2 })], { risk: 1 }),
  ],
});

ev("bonbons_vol", {
  ages: [6, 10], tags: ["argent"], ic: "🍬👀", w: 4,
  t: "Au supermarché, un sachet de bonbons est à portée de ta main. Ta mère est occupée à comparer des pâtes. Personne ne regarde.",
  c: [
    C("Glisser le sachet dans ta poche", "🙊", [O(0.4, "Tu les dégustes en cachette. Un goût sucré et coupable.", { honnete: -4, bonheur: 3 }), O(0.6, "Le vigile te prend par l'épaule. Ta mère rougit jusqu'aux oreilles.", { honnete: -4, repute: -3, rel: { mere: -8 }, bonheur: -4 })], { risk: 1 }),
    D("Demander à ta mère", "🙏", "Elle te répond non, puis oui à moitié. Un sachet partagé, c'est quand même bon.", { honnete: 3, bonheur: 2, rel: { mere: 2 } }),
    D("Résister, et compter jusqu'à cent", "💪", "Tu ressors fier(e). Ta volonté se muscle.", { prudent: 3, honnete: 3, bonheur: 1 }),
  ],
});

ev("cabane_foret", {
  ages: [7, 11], tags: ["aventure", "amis"], ic: "🛖🌲", w: 5, who: { ami: "friend", copain: "bestfriend" },
  t: "Avec $ami et $copain, tu construis une cabane dans la forêt. Elle est faite de branches, de couvertures volées et d'une vieille porte de frigo.",
  c: [
    D("Faire de la cabane une forteresse", "🏰", "Vous installez des pièges à bonbons et une alarme à casseroles. Personne n'entre.", { creatif: 4, sociable: 2, bonheur: 4, rel: { ami: 6, copain: 6 } }),
    D("Y ouvrir un café pour les copains", "☕", "Vous servez de la menthe à l'eau. Les gamins de l'école font la queue.", { ambition: 3, charme: 2, argent: 10, rel: { ami: 4 } }),
    D("Y passer la nuit", "🌌", "Trop de bruits dans la nuit, vous rentrez à minuit. Vous vous faites gronder, mais quelle aventure !", { courage: 4, bonheur: 4, rel: { copain: 8 } }),
  ],
});

ev("concours_dessin", {
  ages: [6, 11], tags: ["ecole", "art"], ic: "🖍️🏆", w: 5, who: { prof: "teacher" },
  t: "Un concours de dessin est organisé par la mairie. Le thème est « Mon héros ». Tu as une heure.",
  c: [
    D("Dessiner un super-héros qui lance des tartes", "🥧", "Original ! Le jury est amusé, et tu reçois une mention spéciale.", { creatif: 5, repute: 3, bonheur: 5 }),
    D("Dessiner ta mère", "👩", "Un dessin tout simple, sincère. Ta mère le met sous verre.", { bonte: 3, rel: { mere: 10 }, bonheur: 4 }),
    C("Copier un dessin trouvé dans un livre", "📘", [O(0.5, "Personne ne s'en aperçoit, tu gagnes un second prix.", { honnete: -4, argent: 15, bonheur: 3 }), O(0.5, "Le jury reconnaît le dessin. Disqualifié(e) !", { honnete: -3, repute: -4, bonheur: -3 })], { risk: 1 }),
  ],
});

ev("anniv_surprise_parent", {
  ages: [6, 11], tags: ["famille"], ic: "🎂🤫", w: 5, who: { mere: "mere", pere: "pere" },
  t: "C'est bientôt l'anniversaire de ta mère. Tu veux lui préparer une surprise, mais tu n'as pas beaucoup d'argent et ton père ne sait pas garder un secret.",
  c: [
    D("Faire un gâteau toi-même", "🎂", "Le gâteau est un peu carbonisé, mais ta mère le mange en pleurant d'amour.", { creatif: 3, bonte: 3, rel: { mere: 12 }, bonheur: 4 }),
    D("Fabriquer une carte avec des paillettes", "💌", "Il y a des paillettes partout dans la maison, jusque dans le lit. Elle l'encadre.", { creatif: 3, rel: { mere: 8 }, bonheur: 3 }),
    D("Acheter un cadeau avec ta tirelire", "🎁", "Un joli foulard qui coûte tout ton argent de poche. Ta mère te serre fort.", { argent: -25, bonte: 4, rel: { mere: 10 }, bonheur: 4 }, { cost: 25 }),
  ],
});

ev("noir_lumiere", {
  ages: [6, 10], tags: ["loufoque"], ic: "🌑🕯️", w: 3,
  t: "Une grande panne de courant plonge ton quartier dans le noir. Les voisins sortent avec des bougies. Un drôle de brouhaha monte de la cave.",
  c: [
    C("Descendre à la cave avec une lampe", "🔦", [O(0.5, "C'est juste le chat qui fait le malin avec des pots de confiture. Fou rire.", { courage: 3, bonheur: 3 }), O(0.5, "Un fantôme poli te salue puis disparaît. Personne ne te croit.", { courage: 5, creatif: 3, bonheur: 4, flag: "a_vu_fantome" })]),
    D("Raconter des histoires de fantômes aux voisins", "👻", "Tu terrorises tout le monde avec brio. Un voisin te propose un contrat pour la fête d'Halloween.", { creatif: 4, charme: 2, repute: 3, argent: 5 }),
    D("Te cacher sous la couette avec le chat", "🐈", "Le chat ronronne et la panne passe. Un moment de douceur.", { bonheur: 3, prudent: 2 }),
  ],
});

ev("petit_frere_jalousie", {
  ages: [6, 11], tags: ["famille"], ic: "👶😤", w: 5, need: { rel: "sibling" }, who: { frere: "sibling" },
  t: "Ton frère ou ta sœur $frere a eu un cadeau plus gros que le tien pour son anniversaire. C'est injuste, et tu le fais savoir.",
  c: [
    D("Bouder pendant trois jours", "😠", "Tes parents finissent par comprendre. Tu récoltes un câlin et un dessert.", { bonheur: -1, rel: { frere: -3 } }),
    D("Proposer d'échanger vos cadeaux", "🔄", "$frere accepte ! Chacun a ce qu'il voulait, la paix est restaurée.", { sociable: 2, rel: { frere: 8 }, bonheur: 2 }),
    C("Casser discrètement le cadeau", "🔨", [O(0.5, "Personne ne sait. $frere pleure. Tu te sens comme le pire des mortels.", { bonte: -5, rel: { frere: -10 }, bonheur: -2 }), O(0.5, "Tu es découvert(e), et ça se termine en grande dispute familiale.", { bonte: -4, rel: { frere: -10, mere: -6 }, bonheur: -4 })], { risk: 1 }),
  ],
});

ev("histoire_au_dodo", {
  ages: [6, 10], tags: ["famille"], ic: "📖🌙", w: 4, who: { pere: "pere" },
  t: "Ce soir, c'est ton père qui te lit l'histoire. Il a oublié le livre mais promet d'en inventer une. Il commence, et ça part très loin.",
  c: [
    D("L'écouter jusqu'au bout", "😴", "L'histoire parle d'un cochon pirate et d'un sorcier qui fait de la comptabilité. Tu t'endors avec le sourire.", { rel: { pere: 10 }, bonheur: 5, creatif: 3 }),
    D("Lui proposer des idées pour l'histoire", "💡", "Vous inventez un monde ensemble. Tu veux devenir écrivain, ou cochon pirate.", { creatif: 5, intel: 1, rel: { pere: 8 }, bonheur: 4 }),
  ],
});

ev("tempete_nuit", {
  ages: [6, 11], tags: ["famille", "loufoque"], ic: "⛈️🏠", w: 3,
  t: "Une grosse tempête secoue ton quartier. Un arbre tombe devant la maison, et le toit de la voisine s'envole. Il flotte comme un cerf-volant géant.",
  c: [
    C("Courir aider la voisine", "🏃", [O(0.6, "Tu l'aides à sauver ses affaires. Elle t'offre une boîte de chocolats gigantesque.", { courage: 3, bonte: 4, repute: 3, bonheur: 4, sante: -1 }), O(0.4, "Tu glisses, tu tombes dans une flaque. Mais tout le quartier t'applaudit.", { courage: 3, bonte: 3, repute: 3, bonheur: 2, sante: -2 })], { risk: 1 }),
    D("Rester sous la couette en regardant par la fenêtre", "🪟", "Le spectacle est grandiose. Tu comptes les éclairs jusqu'à l'endormissement.", { prudent: 3, bonheur: 2 }),
    D("Attraper le toit comme un cerf-volant", "🪁", "Impossible. Mais ça fait une super histoire à raconter à l'école.", { courage: 4, creatif: 3, sante: -3, repute: 2 }),
  ],
});

ev("ecole_theatre_ratatouille", {
  ages: [9, 11], tags: ["ecole", "loufoque"], ic: "🐀👨‍🍳", w: 3,
  t: "La cantine est envahie par un rat qui cuisine. Il porte une toque et manie la poêle mieux que le cuistot. Personne n'ose en parler à la direction.",
  c: [
    D("Devenir son assistant", "🧑‍🍳", "Vous préparez des plats incroyables chaque midi. L'inspecteur d'académie est ébloui.", { creatif: 5, intel: 2, bonheur: 5, flag: "rat_chef" }),
    D("Prévenir la direction", "📣", "Le rat est mis à la porte. Les plats redeviennent tristes. Tu es seul(e) à comprendre ton erreur.", { honnete: 2, bonheur: -3 }),
    D("Prendre des photos pour la postérité", "📸", "Personne ne te croit, mais tu gardes un trésor.", { creatif: 3, prudent: 2, bonheur: 2 }),
  ],
});

ev("classe_elections_delegue", {
  ages: [8, 11], tags: ["ecole"], ic: "🗳️🏫", w: 5, who: { rival: "rival" },
  t: "C'est l'élection du délégué de classe. $rival se présente avec un programme généreux, des bonbons gratuits pour tous. À toi de décider.",
  c: [
    C("Te présenter contre $rival", "🎤", [O(0.5, "Ton discours convainc la classe. Tu es élu(e) délégué(e) !", { charme: 3, repute: 5, ambition: 3, bonheur: 5 }), O(0.5, "$rival gagne grâce aux bonbons. La démocratie est cruelle.", { bonheur: -2, ambition: 1, rel: { rival: -4 } })], { risk: 1 }),
    D("Soutenir $rival", "🤝", "$rival remporte l'élection et te remercie en te nommant ministre des bonbons.", { bonte: 3, rel: { rival: 12 }, bonheur: 2 }),
    D("Ne pas voter", "🙅", "Tu laisses les autres décider. Tu regretteras peut-être.", { prudent: 2 }),
  ],
});

ev("surprise_tirelire_fouille", {
  ages: [7, 11], tags: ["argent", "famille"], ic: "🐷🔍", w: 3, who: { frere: "sibling" },
  t: "Ta tirelire est mystérieusement plus légère qu'hier. Quelqu'un a fait un prélèvement. Les soupçons se portent sur ton frère ou ta sœur, mais aussi sur le chat.",
  c: [
    D("Mener l'enquête avec un carnet", "🕵️", "Tu découvres que le coupable est le chat, qui jouait avec les pièces. Un coup de maître.", { intel: 4, bonheur: 3 }),
    C("Accuser $frere", "👉", [O(0.5, "$frere avoue en rougissant et te rembourse.", { argent: 8, rel: { frere: -3 }, bonheur: 1 }), O(0.5, "$frere est innocent, vous vous disputez à fond.", { rel: { frere: -10 }, bonte: -2, bonheur: -3 })], { risk: 1 }),
    D("Passer l'éponge", "🤷", "Une pièce de plus ou de moins, ce n'est pas si grave. Tu te sens grand(e).", { bonte: 3, prudent: -1, argent: -5 }),
  ],
});

ev("piscine_plongeoir", {
  ages: [7, 11], tags: ["sport"], ic: "🏊🌊", w: 5,
  t: "À la piscine, un plongeoir de trois mètres te regarde fixement. Tes amis te défient d'y grimper. Tu as les jambes en coton.",
  c: [
    C("Sauter sans réfléchir", "🦅", [O(0.7, "Tu hurles de joie en plongeant. Tu es un héros pendant trois jours.", { courage: 5, sport: 2, repute: 3, bonheur: 5 }), O(0.3, "Gros plat. Dos rouge, dignité en miettes, mais fierté intacte.", { courage: 4, sante: -3, bonheur: -1 })], { risk: 1 }),
    D("Redescendre l'échelle", "🪜", "Tu as été sage, mais tu rumines pendant deux jours.", { prudent: 3, courage: -2, bonheur: -1 }),
    D("Te jeter du bord, tout doucement", "🐢", "Tu fais une grosse éclaboussure. Mais tu as sauté, c'est ça qui compte.", { courage: 3, bonheur: 3 }),
  ],
});

ev("poule_ecole", {
  ages: [7, 11], tags: ["loufoque", "animal"], ic: "🐔🏫", w: 3,
  t: "Une poule s'est installée dans la cour de récré. Elle pond un œuf par jour, toujours à ton endroit préféré. La maîtresse dit que c'est un cadeau du ciel.",
  c: [
    D("Lui donner un nom et la nourrir", "🌾", "Elle te suit partout, tu es la star de la classe. On la surnomme Madame Coquette.", { bonte: 3, bonheur: 5, repute: 3 }),
    C("Vendre les œufs aux copains", "🥚", [O(0.7, "Tu récoltes de l'argent de poche, et même des commandes spéciales.", { ambition: 4, argent: 25, bonheur: 3 }), O(0.3, "L'un des œufs est pourri. Scandale à la cantine.", { argent: 10, repute: -4, honnete: -2 })], { risk: 1 }),
    D("Organiser un défilé de la poule", "🎉", "Toute l'école défile. Une fête improvisée dont on parle encore.", { creatif: 4, sociable: 3, bonheur: 5, repute: 4 }),
  ],
});

ev("petit_job_enfant", {
  ages: [9, 11], tags: ["argent"], ic: "🧼🚗", w: 4, roll: { prix: [3, 8, 1] },
  t: "Pendant les vacances, tu as l'idée de laver les voitures des voisins pour de l'argent de poche. Un seau, une éponge, et beaucoup d'enthousiasme.",
  c: [
    C("Lancer l'affaire dans tout le quartier", "🚿", [O(0.7, "Tu enchaînes les clients et gagnes un petit pactole.", { ambition: 4, argent: 60, sport: 1, bonheur: 3 }), O(0.3, "Tu as rayé une voiture avec ta brosse. Il faut rembourser.", { ambition: 2, argent: -20, bonheur: -2 })], { risk: 1 }),
    D("Offrir tes services gratuitement à ta famille", "🏡", "Tu es adoré de toute la famille. Mais ton compte en banque ne bouge pas.", { bonte: 3, rel: { mere: 5 }, bonheur: 3 }),
    D("Tenir une table de limonade", "🍋", "Tu vends de la limonade tiède et du sourire. Ça marche mieux que prévu.", { charme: 3, ambition: 3, argent: 35 }),
  ],
});

ev("cuisine_gateau_catastrophe", {
  ages: [7, 11], tags: ["famille", "loufoque"], ic: "🍰💥", w: 5, roll: { plat: "plats" },
  t: "Tu décides de préparer un gâteau pour toute la famille, sans l'aide de personne. Recette, farine, œufs. Tu mélanges tout... et tu rajoutes un peu de $plat, par curiosité.",
  c: [
    C("L'enfourner et prier", "🔥", [O(0.3, "Un miracle. Le goût est étrange, mais tout le monde en redemande.", { creatif: 5, bonheur: 5, repute: 3 }), O(0.7, "Le gâteau fait une explosion de crème dans le four. Cuisine à nettoyer, famille morte de rire.", { creatif: 2, bonheur: 3, argent: -10 })]),
    D("Appeler ton père à la rescousse", "🆘", "Vous sauvez le gâteau ensemble. Ton père te félicite pour ton audace.", { rel: { pere: 8 }, bonheur: 4 }),
    D("Tout jeter et recommencer", "🗑️", "Cette fois, tu suis la recette. Le gâteau est correct. Tu as appris quelque chose.", { prudent: 3, intel: 2, bonheur: 2 }),
  ],
});

ev("dispute_amis_secret", {
  ages: [8, 11], tags: ["amis"], ic: "🤫💔", w: 5, who: { ami: "friend", copain: "bestfriend" },
  t: "$ami t'a confié un secret énorme, il a le béguin pour la fille du boulanger. Le soir, $copain te demande avec insistance ce qu'$ami t'a dit.",
  c: [
    D("Garder le secret", "🔒", "Tu tiens ta langue. $ami l'apprend et t'est reconnaissant à vie.", { honnete: 4, rel: { ami: 12, copain: -3 }, bonheur: 2 }),
    C("Tout raconter à $copain", "📣", [O(0.5, "$copain promet de garder le secret, mais toute la classe le sait le lendemain.", { honnete: -4, rel: { ami: -15, copain: 6 }, bonheur: -3 }), O(0.5, "$copain garde le secret... mais en parle à ses frères.", { honnete: -3, rel: { ami: -10 }, bonheur: -1 })], { risk: 1 }),
    D("Inventer un faux secret", "🎭", "Tu leur racontes une histoire de licornes cachées sous l'école. Tout le monde y croit.", { creatif: 4, honnete: -2, bonheur: 2 }),
  ],
});

ev("zoo_sortie", {
  ages: [6, 10], tags: ["ecole", "animal"], ic: "🦒🐒", w: 5, who: { ami: "friend" },
  t: "Sortie scolaire au zoo ! Un singe vole la casquette de ton ami $ami. Il la porte avec fierté, assis sur un rocher.",
  c: [
    C("Tenter de la récupérer", "🙈", [O(0.4, "Le singe te rend la casquette en échange de ton goûter. Tu es un diplomate.", { charme: 3, courage: 3, rel: { ami: 8 }, bonheur: 3 }), O(0.6, "Le singe te jette ton propre bonnet. Tu te fais huer.", { repute: -2, bonheur: 1, rel: { ami: 2 } })]),
    D("Prévenir un gardien", "🧑‍✈️", "Le gardien récupère la casquette avec une banane. Tu es un peu déçu(e) de ne pas avoir tout fait.", { prudent: 3, honnete: 2, rel: { ami: 4 } }),
    D("Rire avec $ami et prendre une photo", "📸", "Le souvenir est parfait, un singe en casquette. Quelle joie !", { bonheur: 5, rel: { ami: 8 }, creatif: 2 }),
  ],
});

ev("histoire_de_vacances_plage", {
  ages: [6, 11], tags: ["famille", "voyage"], ic: "🏖️🦀", w: 6,
  t: "En vacances à la plage, tu construis un énorme château de sable. Les vagues arrivent, impitoyables, et un crabe tente d'y emménager.",
  c: [
    D("Défendre ton château jusqu'au bout", "🏰", "Tu creuses des douves, tu bâtis des murs. Le château tient plus longtemps que tous les autres.", { courage: 3, creatif: 3, bonheur: 4 }),
    D("Laisser le crabe s'installer", "🦀", "Le crabe t'adopte, c'est ton colocataire. Tu retournes lui dire bonjour chaque jour.", { bonte: 3, creatif: 3, bonheur: 4 }),
    D("Détruire le château toi-même avant la mer", "💥", "Tu hurles de joie en sautant dessus. Quel spectacle !", { courage: 2, bonheur: 4, sport: 1 }),
  ],
});

ev("tricot_mamie", {
  ages: [6, 11], tags: ["famille"], ic: "🧶👵", w: 3,
  t: "Mamie t'a tricoté un pull. Il est trop grand, trop vert, et il a des petits dragons sur les manches. Tes copains vont se moquer.",
  c: [
    D("Le porter fièrement à l'école", "💚", "Un copain trouve ça génial et en veut un. Tu deviens un trendsetter malgré toi.", { charme: 2, repute: 2, bonte: 3, rel: { mere: 3 }, bonheur: 3 }),
    D("Le cacher au fond de ton sac", "🎒", "Tu l'enfiles en rentrant, mamie est ravie. Le secret est bien gardé.", { prudent: 2, honnete: -1, bonheur: 1 }),
    D("L'échanger contre un paquet de billes", "🔴", "Mamie le saura un jour. Tu auras de la peine à lui répondre.", { honnete: -3, argent: 5, bonheur: 1 }),
  ],
});

ev("controle_dictee", {
  ages: [6, 11], tags: ["ecole"], ic: "✏️📓", w: 6, who: { prof: "teacher" },
  t: "Dictée surprise. Le texte est rempli de mots tordus, comme « rhododendron » et « pneumatique ». {$prof:M.|Mme} $prof lit en articulant exagérément.",
  c: [
    D("Écrire au plus près du son", "🔊", "Orthographe approximative, mais la phonétique est au point. Note honorable.", { notes: 2, intel: 1 }),
    C("Jeter un œil au voisin", "👀", [O(0.4, "Tu copies sans te faire repérer et gagnes quelques points.", { notes: 4, honnete: -3 }), O(0.6, "{$prof:M.|Mme} $prof t'a vu(e), zéro pointé.", { notes: -6, honnete: -3, rel: { prof: -6 } })], { risk: 1 }),
    D("Te concentrer à fond", "🧠", "Tu fais un sans-faute. Ta fierté déborde.", { notes: 6, intel: 2, bonheur: 3 }),
  ],
});

ev("doudou_perdu", {
  ages: [6, 9], tags: ["famille"], ic: "🧸😭", w: 4,
  t: "Ton doudou a disparu ! Tu le cherches partout, sous le lit, dans le jardin, derrière la machine à laver. Tu n'arrives plus à dormir.",
  c: [
    C("Lancer une opération de recherche avec toute la famille", "🔦", [O(0.7, "Le doudou est retrouvé dans le panier du chien. Soulagement général.", { bonheur: 5, rel: { mere: 5, pere: 5 } }), O(0.3, "Introuvable. Ta mère t'en offre un nouveau, il ne sent pas pareil.", { bonheur: -2, intel: 1 })]),
    D("Te passer de doudou, cette nuit", "💪", "Dure nuit, mais tu es fier(e). Tu grandis.", { courage: 3, bonheur: -2 }),
    D("Adopter un nouveau doudou, un hérisson en peluche", "🦔", "Tu l'appelles Pique-Pique. Il est un peu dur, mais très fidèle.", { creatif: 2, bonheur: 3 }),
  ],
});

ev("balade_foret_champignon", {
  ages: [7, 11], tags: ["aventure", "sante"], ic: "🍄🌲", w: 4, who: { pere: "pere" },
  t: "En balade en forêt, ton père te montre des champignons. L'un d'eux est énorme et d'un rouge très appétissant, avec des petits points blancs.",
  c: [
    C("Goûter un petit morceau", "👅", [O(0.5, "Tu as des visions de licornes pendant une heure. Tu rentres à la maison avec la fièvre.", { sante: -6, courage: 3, bonheur: -1 }), O(0.5, "Ça ne goûte rien. Ton père soupire d'effroi.", { courage: 2, rel: { pere: -3 } })], { risk: 2 }),
    D("Ramasser les bons champignons avec ton père", "🧺", "Vous faites une belle omelette au retour. Une journée simple et douce.", { rel: { pere: 8 }, intel: 2, bonheur: 4 }),
    D("Dessiner le champignon rouge dans ton carnet", "🖊️", "Tu deviens un expert en champignons toxiques. Une compétence qui servira peut-être.", { intel: 3, creatif: 2 }),
  ],
});

ev("blague_prof", {
  ages: [8, 11], tags: ["ecole", "loufoque"], ic: "🤡📚", w: 5, who: { prof: "teacher", ami: "friend" },
  t: "$ami te met au défi de glisser un faux serpent dans le tiroir de {$prof:M.|Mme} $prof. Il paraît que c'est une tradition qui remonte à loin.",
  c: [
    C("Relever le défi", "🐍", [O(0.5, "{$prof:M.|Mme} $prof a hurlé de rire. Le serpent est resté dans la classe, comme mascotte.", { courage: 4, repute: 3, bonheur: 4, rel: { prof: 3 } }), O(0.5, "{$prof:M.|Mme} $prof n'a pas du tout apprécié. Retenue pendant deux semaines.", { courage: 3, notes: -2, rel: { prof: -10, ami: 4 } })], { risk: 1 }),
    D("Refuser poliment", "🙏", "$ami hausse les épaules. Tu n'as pas envie de faire de la peine.", { prudent: 2, rel: { prof: 3, ami: -3 } }),
    D("Proposer une blague moins risquée", "💡", "Un faux nez sur le portrait du président. L'ambiance est géniale.", { creatif: 3, charme: 2, repute: 2, bonheur: 3 }),
  ],
});

ev("histoire_amitie_nouvel_eleve", {
  ages: [6, 11], tags: ["amis", "ecole"], ic: "🧒🆕", w: 6,
  t: "Un nouvel élève arrive dans ta classe. Il est timide, il a un accent étrange et ne parle à personne. Il est assis seul dans la cour.",
  c: [
    D("Aller lui parler et l'inviter à jouer", "🤗", "Ça devient un super copain, et vous bâtissez une amitié qui durera.", { bonte: 4, sociable: 3, bonheur: 4, repute: 2 }),
    D("Laisser les autres s'en occuper", "😶", "Il finit par se faire des amis ailleurs. Tu te sens un peu coupable.", { prudent: 1, bonheur: -1 }),
    D("Te moquer avec les autres", "🙃", "La blague tombe à plat et tu as honte. Le lendemain, tu t'excuses.", { bonte: -3, honnete: 2, repute: -2 }),
  ],
});

ev("piege_fantome_grenier", { who: { ami: "friend" },
  ages: [8, 11], tags: ["loufoque", "aventure"], ic: "👻🏚️", w: 3,
  t: "Les enfants du quartier disent qu'un fantôme habite la maison abandonnée au bout de la rue. Ce soir, c'est le défi, il faut y entrer et rapporter quelque chose.",
  c: [
    C("Entrer le premier avec une lampe", "🔦", [O(0.5, "Tu y trouves un vieux chandelier en argent. Un cadeau du fantôme ?", { courage: 6, repute: 5, bonheur: 4, item: { kind: "or", name: "Chandelier en argent", value: 400 } }), O(0.5, "Tu croises un fantôme sympa qui te demande l'heure. Tu lui réponds poliment.", { courage: 5, creatif: 3, bonheur: 3, flag: "a_vu_fantome" })], { risk: 1 }),
    D("Te contenter d'attendre dehors", "🌙", "Tu fais le guet, c'est quand même un rôle important.", { prudent: 3, rel: { ami: 2 } }),
    D("Rentrer te coucher, c'est trop tard", "🛏️", "Tu manques ton aventure, mais tu dors bien. On se moque un peu de toi.", { prudent: 3, courage: -2, repute: -2 }),
  ],
});

ev("grand_frere_defi", {
  ages: [7, 11], tags: ["famille", "jeu"], ic: "🕹️🏆", w: 3, need: { rel: "sibling" }, who: { frere: "sibling" },
  t: "$frere te défie à un jeu de société qui dure des heures. Le gagnant choisit le film de ce soir.",
  c: [
    C("Jouer sérieusement", "♟️", [O(0.5, "Tu écrases $frere et choisis un film de dragons.", { intel: 3, rel: { frere: 4 }, bonheur: 4 }), O(0.5, "$frere gagne et choisit un film de maths. Aïe.", { rel: { frere: 4 }, bonheur: -1 })]),
    C("Tricher à fond", "🎲", [O(0.5, "Tu gagnes, et tu te sens un peu mal.", { honnete: -3, bonheur: 3, rel: { frere: -2 } }), O(0.5, "$frere te surprend, le jeu vole dans la pièce.", { honnete: -2, rel: { frere: -8 }, bonheur: -2 })], { risk: 1 }),
    D("Proposer de choisir le film à deux", "🤝", "Vous regardez un film sur les dinosaures. C'est un compromis parfait.", { sociable: 3, rel: { frere: 8 }, bonheur: 4 }),
  ],
});

ev("balade_neige_bataille", {
  ages: [6, 11], tags: ["amis", "jeu"], ic: "☃️❄️", w: 5, who: { ami: "friend", rival: "rival" },
  t: "Il a neigé toute la nuit ! Dans la cour, la bataille de boules de neige entre deux camps commence. $ami te veut dans son équipe, $rival dans la sienne.",
  c: [
    D("Rejoindre $ami", "⚪", "Vous gagnez avec un barrage de boules de neige. Chocolat chaud pour tous.", { sociable: 3, bonheur: 5, rel: { ami: 8 }, sport: 2 }),
    D("Rejoindre $rival", "🔵", "Tu changes de camp, et $rival est reconnaissant. $ami fait la tête.", { charme: 1, rel: { ami: -6, rival: 10 }, bonheur: 3 }),
    D("Rester seul(e) et construire un bonhomme de neige géant", "⛄", "Il devient la mascotte de l'école, avec une carotte de trois mètres.", { creatif: 4, bonheur: 4, repute: 3 }),
  ],
});

ev("lunettes_vue", {
  ages: [6, 11], tags: ["sante"], ic: "👓🤓", w: 4,
  t: "L'opticien annonce que tu as besoin de lunettes. Tu dois choisir une monture. Il y a des rouges, des rondes, et une paire en forme de poisson.",
  c: [
    D("Les lunettes poisson", "🐟", "Elles sont ridicules et tu les adores. Tu es la star de la classe pendant une semaine.", { creatif: 3, repute: 2, bonheur: 3, charme: -1 }),
    D("Une monture ronde, sage", "👓", "Tu ressembles à un petit professeur. Tu y vois enfin clair !", { intel: 1, bonheur: 2, notes: 2 }),
    D("Refuser de les porter", "🙈", "Tu plisses les yeux en classe, et ta tête te fait mal le soir.", { sante: -3, notes: -3, bonheur: -2 }),
  ],
});

ev("naufrage_baignoire", {
  ages: [6, 9], tags: ["loufoque", "jeu"], ic: "🛁⛵", w: 3,
  t: "Tu transformes la baignoire en océan et le canard en plastique en capitaine. Une grande bataille navale commence, avec des tempêtes de mousse.",
  c: [
    D("Faire déborder la baignoire pour la tempête", "🌊", "L'eau inonde la salle de bain. Ta mère arrive avec une serpillière et un air terrible.", { creatif: 3, bonheur: 4, rel: { mere: -4 }, argent: -5 }),
    D("Inventer une histoire avec le canard", "🦆", "Le capitaine Coin-Coin sauve la flotte. Tu pourrais en faire un livre.", { creatif: 5, bonheur: 4 }),
    D("Sortir du bain et réviser tes leçons", "📘", "Tu as une conscience professionnelle d'enfant sage, c'est rare.", { notes: 2, prudent: 2, bonheur: -1 }),
  ],
});

ev("dispute_parents_nuit", {
  ages: [7, 11], tags: ["famille"], ic: "🌙🗣️", w: 3, who: { mere: "mere", pere: "pere" },
  t: "Dans la nuit, tu entends tes parents se disputer dans la cuisine. Tu ne comprends pas tout, mais leurs voix sont fatiguées.",
  c: [
    D("Descendre leur faire un câlin", "🤗", "Ils s'arrêtent, te serrent dans leurs bras, et la dispute se calme.", { bonte: 3, rel: { mere: 6, pere: 6 }, bonheur: 2 }),
    D("Rester caché dans ton lit, serrant ton doudou", "🛏️", "Tu t'endors les yeux humides. Le lendemain, tout va mieux.", { prudent: 2, bonheur: -3 }),
    D("Écrire un petit mot et le glisser sous leur porte", "💌", "Au matin, ils te remercient les larmes aux yeux.", { creatif: 3, bonte: 4, rel: { mere: 5, pere: 5 }, bonheur: 2 }),
  ],
});

ev("sorcier_ecole_pschitt", {
  ages: [8, 11], tags: ["loufoque", "ecole"], ic: "🧙✨", w: 3,
  t: "Un sorcier miteux s'invite à l'école pour une animation scientifique. Il fait des tours qui font « pschitt » et disparaît dans un nuage de confettis. Il cherche un assistant volontaire.",
  c: [
    C("Devenir son assistant", "🪄", [O(0.5, "Tu manies la baguette, tout explose, c'est un triomphe. Tu hérites d'une petite baguette.", { creatif: 5, bonheur: 5, repute: 4, flag: "baguette_magique" }), O(0.5, "Le sorcier te transforme en grenouille pendant dix secondes. C'est dur, mais tu rigoles.", { courage: 3, bonheur: 3, repute: 2 })], { risk: 1 }),
    D("Lui poser des questions sur les formules", "📜", "Il t'apprend deux ou trois mots magiques. Ils ne marchent pas, mais ils sont drôles.", { intel: 3, creatif: 2, bonheur: 2 }),
    D("Te cacher sous la table", "🫣", "Tu n'es pas fan de la magie. Tu passes un après-midi tranquille, malgré les pétards.", { prudent: 3, courage: -1 }),
  ],
});

ev("cartable_trop_lourd", {
  ages: [6, 10], tags: ["ecole", "sante"], ic: "🎒🏋️", w: 3,
  t: "Ton cartable pèse plus lourd que toi. Tu y as mis tous tes livres, un dictionnaire, un échiquier et une brique que tu trouves jolie.",
  c: [
    D("Tout garder, ça te muscle", "💪", "Après quelques semaines, tu as des muscles de déménageur. Ton dos est moins ravi.", { sport: 4, sante: -2, bonheur: 1 }),
    D("Alléger ton sac", "🪶", "Tu respires. Ton dos te remercie.", { sante: 2, prudent: 3 }),
    D("Tirer ton cartable sur un petit chariot", "🛒", "Tu deviens la risée de l'école, mais tu ne portes rien.", { creatif: 3, repute: -2, sante: 1 }),
  ],
});

ev("surprise_chat_gouttiere", {
  ages: [6, 11], tags: ["animal"], ic: "🐈🏠", w: 4,
  t: "Un chaton est coincé dans la gouttière du voisin, et miaule à fendre l'âme. Il n'y a personne pour l'aider.",
  c: [
    C("Grimper pour le sauver", "🧗", [O(0.6, "Tu le sauves ! Le voisin te remercie avec un grand sourire. Le chaton te suivra désormais partout.", { courage: 5, bonte: 4, repute: 4, bonheur: 5, flag: "chaton_adopte" }), O(0.4, "Tu te retrouves coincé(e) avec le chat. Les pompiers viennent vous chercher.", { courage: 3, sante: -2, repute: 2, bonheur: 2 })], { risk: 2 }),
    D("Appeler les pompiers", "🚒", "Ils arrivent, sirène hurlante, et sauvent le chat. Tu es en effet un citoyen modèle.", { prudent: 3, honnete: 2, bonheur: 2 }),
    D("Lui lancer des croquettes", "🥫", "Il descend tout seul, tout simplement. Parfois, la solution est facile.", { intel: 3, bonheur: 3 }),
  ],
});

flash("Tu as gagné une partie de billes devant toute l'école. Tes poches sont lourdes.", { argent: 2, bonheur: 1, repute: 1 }, { ages: [6, 11], ic: "🔴" });
flash("Ton premier tour de manège te rend un peu malade, mais très heureux.", { bonheur: 2, sante: -1 }, { ages: [6, 11], ic: "🎠" });
flash("La maîtresse t'a collé une gommette dorée pour ton comportement exemplaire.", { bonheur: 2, repute: 1 }, { ages: [6, 10], ic: "⭐" });
flash("Tu as perdu une dent dans un yaourt. Le yaourt est déclaré inviolable.", { bonheur: 1 }, { ages: [6, 9], ic: "🦷" });
flash("Un pigeon te vole ton goûter au beau milieu de la cour.", { bonheur: -1 }, { ages: [6, 11], ic: "🕊️" });
flash("Tu as appris à faire un nœud de lacet sans l'aide de personne. Chef-d'œuvre !", { intel: 1, bonheur: 2 }, { ages: [6, 8], ic: "👟" });
flash("Ton équipe de foot gagne le tournoi de l'école, grâce à ton but miraculeux.", { sport: 2, repute: 2, bonheur: 3 }, { ages: [7, 11], ic: "⚽" });
flash("Tu as un fou rire pendant la minute de silence. Tu es envoyé(e) chez le directeur.", { repute: -1, bonheur: 1, notes: -1 }, { ages: [6, 11], ic: "🤭" });
flash("Il pleut des cordes pendant la sortie de classe. Tout le monde saute dans les flaques.", { bonheur: 2, sante: -1 }, { ages: [6, 11], ic: "☔" });
flash("Tu as trouvé une pièce de deux euros dans la cour. Quelle chance !", { argent: 2, bonheur: 1 }, { ages: [6, 11], ic: "🪙" });
}

// ---------- 20_ecole ----------
{
// Jalons de la scolarité et des études
const { ev, flash, O, C, D } = require("../kit");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// probabilité de réussite selon le niveau scolaire (0..100) et un bonus
const pass = (base, bonus) => (p) => clamp(0.12 + (p.school.grade - 25) / 60 + (bonus || 0) + (p.stats.intel - 50) / 400, 0.04, 0.97) * (base === undefined ? 1 : base);
const fail = (base, bonus) => (p) => 1 - pass(base, bonus)(p);

ev("entree_college", {
  must: 80, ages: [11, 11], tags: ["ecole"], ic: "🏫🚪", who: { ami: "friend" },
  need: { fn: (p) => p.school.phase === "primaire" },
  t: "Dernier jour d'école primaire. Demain, tu entres au collège ! Un grand bâtiment, des casiers, des cloches qui sonnent, et surtout des élèves qui font la taille d'un lampadaire. $ami te regarde, un peu inquiet(e).",
  c: [
    D("Te jurer de bosser comme jamais", "📚", "Tu pars avec de bonnes résolutions et un cartable flambant neuf. Les profs te verront sérieux.", { school: { phase: "college" }, notes: 5, intel: 2, ambition: 2 }),
    D("Y aller détendu(e), tout se passera bien", "😎", "Tu fais confiance à la vie. Le collège ne te fait pas peur.", { school: { phase: "college" }, charme: 2, sociable: 2, bonheur: 2 }),
    D("Te faire des amis par tous les moyens", "🤝", "Dès le premier jour, tu te lies avec toute une bande. Les notes passeront après.", { school: { phase: "college" }, sociable: 5, charme: 2, notes: -2, bonheur: 3 }),
  ],
});

ev("brevet", {
  must: 70, ages: [14, 15], tags: ["ecole"], ic: "📝🎓", need: { fn: (p) => p.school.phase === "college" },
  t: "C'est l'heure du brevet des collèges. Les épreuves durent trois jours, et tes parents n'ont pas fermé l'œil depuis une semaine. Comment abordes-tu cet examen ?",
  c: [
    C("Réviser comme un forcené", "📚", [
      O(pass(1, 0.25), "Tu décroches ton brevet avec mention. Soulagement et fierté !", { dipl: "brevet", school: { phase: "college" }, notes: 4, intel: 2, bonheur: 4, flag: "mention_brevet" }),
      O(fail(1, 0.25), "Malgré tes efforts, tu rates de peu. Tu auras une session de rattrapage, que tu valides.", { dipl: "brevet", bonheur: -2, notes: 1 }),
    ]),
    C("Réviser un peu", "📖", [
      O(pass(1, 0), "Tu décroches ton brevet de justesse. Les parents respirent.", { dipl: "brevet", bonheur: 3 }),
      O(fail(1, 0), "Tu échoues, mais le collège te laisse passer en seconde quand même. Tu es soulagé(e), pas fier(e).", { bonheur: -3, notes: -2 }),
    ]),
    C("Compter sur ta bonne étoile", "🍀", [
      O(pass(1, -0.2), "Contre toute attente, tu obtiens ton brevet ! Tu ne sais pas comment.", { dipl: "brevet", bonheur: 5, courage: 2 }),
      O(fail(1, -0.2), "Tu rates ton brevet, et tu le savais déjà un peu.", { bonheur: -4, notes: -3 }),
    ], { risk: 1 }),
  ],
});

// Le tirage de voie. Trois voies tirées au sort, une seule choisie. Tout le reste de la vie professionnelle tourne autour de elle.
ev("choix_voie", {
  must: 70, ages: [15, 17], tags: ["ecole"], ic: "🎲🧭", once: true, need: { fn: (p) => !p.voie && p.age >= 15 },
  t: (p, x, g) => {
    require("../voies").ensureDraw(g, p);
    return "Le collège touche à sa fin et il faut penser à la suite. Le destin vient de tirer au sort trois grandes voies pour toi. Ce n'est pas un choix parmi tous les métiers du monde, c'est un tirage au hasard, et à la prochaine partie tu en recevras trois complètement différentes. Tu en gardes une seule. Ensuite, tes métiers, tes projets, tes rencontres professionnelles et tes grandes chances tourneront autour d'elle. Tu pourras toujours faire un petit boulot pour vivre, mais ta vraie carrière se jouera là.";
  },
  c: (p, x, g) => {
    const VO = require("../voies");
    return VO.ensureDraw(g, p).map((d) => {
      const v = VO.byId[d.id];
      return D(VO.label(v), v.ic, "Tu choisis " + v.l.toLowerCase() + ". Les portes de ce monde s'ouvrent devant toi, les autres se ferment doucement. Tu pourras toujours changer de métier, mais pas vraiment de monde.", { voie: v.id, bonheur: 2, ambition: 1 }, { hint: d.ctx });
    });
  },
});

ev("choix_lycee", {
  must: 60, ages: [15, 15], tags: ["ecole"], ic: "🧭🏫", need: { fn: (p) => p.school.phase === "college" },
  t: "Fin de collège, il faut choisir ton avenir. La conseillère d'orientation te tend une brochure. Lycée général, technologique, professionnel, apprentissage ou autre chose ?",
  c: [
    D("Lycée général", "📘", "Tu rejoins un grand lycée de $ville. Dans trois ans, tu passes le bac et tu choisis tes études.", { next: "choix_filiere", school: { phase: "lycee", track: "general" }, intel: 1, bonheur: 1 }),
    D("Lycée technologique", "🔧", "Une formation plus concrète, avec ateliers et projets. Tu pourras rebondir.", { next: "choix_filiere", school: { phase: "lycee", track: "techno" }, creatif: 2, bonheur: 1 }),
    D("Lycée professionnel", "🛠️", "Tu apprends un vrai métier, sur le terrain. Le bac pro arrive en trois ans.", { next: "choix_filiere", school: { phase: "lycee", track: "pro" }, sport: 1, ambition: 1 }),
    D("Apprentissage en entreprise", "🧑‍🏭", "Tu travailles et tu étudies en alternance. Moins de cours, plus de vie réelle.", { next: "choix_filiere", school: { phase: "none", track: "apprenti" }, dipl: "brevet", ambition: 3, jobHunt: true, flag: "apprenti" }),
    D("Arrêter l'école", "🚪", "Tu claques la porte de l'école. L'avenir est à toi, et il est très flou.", { school: { phase: "none" }, courage: 3, bonheur: 2, repute: -2, flag: "decrocheur", jobHunt: true }),
  ],
});

ev("decrochage_envie", {
  ages: [16, 17], tags: ["ecole"], ic: "😩📚", w: 5, who: { teacher: "teacher", bestfriend: "bestfriend" }, need: { fn: (p) => p.school.phase === "lycee" && p.school.grade < 45 },
  t: "Ça fait des mois que tu t'ennuies à mourir en cours. Tes notes dégringolent, tes profs soupirent. Une idée germe, tout plaquer pour voir ailleurs.",
  c: [
    C("Quitter l'école pour de bon", "🚪", [O(1, "Tu quittes le lycée sans diplôme. Tes parents sont atterrés, mais tu te sens libre.", { school: { phase: "none" }, flag: "decrocheur", bonheur: 2, repute: -3, jobHunt: true })], { risk: 2 }),
    D("Tenir bon avec l'aide d'un prof", "🧑‍🏫", "Un prof te prend sous son aile. Tu remontes la pente, doucement.", { notes: 8, intel: 2, bonheur: 1, rel: { teacher: 10 } }),
    D("Changer de lycée", "🏫", "Un nouveau départ dans un autre établissement, avec de nouveaux amis.", { notes: 3, sociable: 2, bonheur: 2, rel: { bestfriend: -5 } }),
  ],
});

ev("bac_exam", {
  must: 75, ages: [17, 18], tags: ["ecole"], ic: "🎓📜", need: { fn: (p) => p.school.phase === "lycee" },
  t: "Le grand jour du baccalauréat arrive. La philo, le grand oral, la fatigue. Dans la salle, on entend voler les mouches. Ton stylo tremble.",
  c: [
    C("Tout donner", "🔥", [
      O(pass(1, 0.28), "Tu décroches ton bac avec mention très bien ! Tes parents pleurent de joie dans la cour du lycée.", { dipl: (p) => (p.school.track === "pro" ? "bacpro" : "bac"), school: { phase: "none" }, intel: 2, bonheur: 8, flag: "mention_tb", next: "orientation" }),
      O(fail(1, 0.28), "Malgré ton énergie, tu rates ton bac. Un coup dur, tu devras repasser l'examen.", { school: { phase: "none" }, bonheur: -6, later: { id: "bac_rattrapage", in: 1 } }),
    ]),
    C("Rester calme et jouer la carte de l'intuition", "🧘", [
      O(pass(1, 0.05), "Tu décroches ton bac sans trop de souci. Mention assez bien.", { dipl: (p) => (p.school.track === "pro" ? "bacpro" : "bac"), school: { phase: "none" }, bonheur: 5, next: "orientation" }),
      O(fail(1, 0.05), "Le bac n'est pas au rendez-vous. Il faudra repasser.", { school: { phase: "none" }, bonheur: -5, later: { id: "bac_rattrapage", in: 1 } }),
    ]),
    C("Tricher avec une antisèche cachée", "📎", [
      O(0.5, "Personne ne remarque rien. Tu as ton bac, grâce à ton ingéniosité.", { dipl: (p) => (p.school.track === "pro" ? "bacpro" : "bac"), school: { phase: "none" }, honnete: -6, bonheur: 4, next: "orientation" }),
      O(0.5, "Tu es surpris(e) par le surveillant. Exclusion de la session, et honte.", { school: { phase: "none" }, honnete: -4, repute: -6, bonheur: -8, later: { id: "bac_rattrapage", in: 1 } }),
    ], { risk: 2 }),
  ],
});

ev("bac_rattrapage", {
  chainOnly: true, ages: [18, 20], tags: ["ecole"], ic: "🎓🔁",
  t: "Un an plus tard, tu repasses ton baccalauréat. Tu as retravaillé, mûri et même appris à te détendre.",
  c: [
    C("Foncer", "💪", [
      O(0.78, "Cette fois, c'est la bonne. Tu décroches enfin ton bac !", { dipl: "bac", intel: 2, bonheur: 7, next: "orientation" }),
      O(0.22, "Un nouvel échec. Tu tournes la page des examens, direction la vie active.", { bonheur: -5, jobHunt: true }),
    ]),
    D("Renoncer au bac et chercher du travail", "💼", "Pas besoin de bac pour réussir. Tu te lances.", { ambition: 2, jobHunt: true, flag: "decrocheur" }),
  ],
});

ev("choix_filiere", {
  chainOnly: true, tags: ["ecole"], ic: "🧭🎯",
  t: "Ta voie est tracée, mais il reste à choisir ce qui te passionne vraiment. La spécialisation que tu prends maintenant va peser longtemps sur tes qualités, sur les métiers qu'on te proposera et sur le salaire de départ.",
  c: (p) => {
    const FIL = require("../filieres");
    const stage = FIL.stageOf(p);
    let list = FIL.forStage(stage);
    { const vo = require("../voies").current(p);
      if (vo) { const f = list.filter((s) => s.tracks.some((t) => vo.tracks.includes(t))); if (f.length >= 1) list = f; } }
    const ch = list.map((s) => {
      const ok = FIL.gateOk(p, s);
      const why = ok ? null : FIL.gateWhy(s);
      return C(s.l, s.ic, [O(1, s.d, { spe: s.id, bonheur: 2 })], ok ? { hint: s.d } : { need: { fn: () => false }, why });
    });
    ch.push(C("Rester polyvalent(e)", "🧩", [O(1, "Tu ne te spécialises pas. Tu gardes toutes les portes ouvertes, au prix d'un profil moins marqué.", { bonheur: 1, sociable: 1, intel: 1 })]));
    return ch;
  },
});

ev("orientation", {
  chainOnly: true, tags: ["ecole"], ic: "🧭🎓",
  t: "Le bac en poche, il faut décider de la suite. Les portes ouvertes se succèdent, les brochures s'empilent. Quelle voie choisis-tu pour tes études ?",
  c: (p) => {
    const ch = [];
    const edu = p.school.edu;
    const g = p.stats.intel;
    ch.push(C("La fac (licence en 3 ans)", "🏛️", [O(1, "Tu t'inscris à l'université. Un grand amphi, des centaines d'étudiants, et une liberté vertigineuse.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "fac", target: "licence", endAge: p.age + 3 }), bonheur: 3 })], { need: { edu: 3 } }));
    ch.push(C("Une prépa et une grande école (5 ans)", "🏆", [O(1, "Deux ans de prépa, de nuits blanches et de café, puis une grande école. Tu t'engages dans le marathon.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "prepa", target: "master", endAge: p.age + 5 }), dette: 12000, ambition: 4, intel: 3, bonheur: -3 })], { need: { edu: 3, stat: { intel: [52, null] } }, cost: 0, why: "Il faut un bon niveau (Intelligence 52)" }));
    ch.push(C("Une école de commerce (5 ans)", "💼", [O(1, "Tu intègres une école de commerce. Les frais sont lourds, les soirées nombreuses, le réseau précieux.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "commerce", target: "master", endAge: p.age + 5 }), dette: 22000, sociable: 4, charme: 2, ambition: 3 })], { need: { edu: 3 } }));
    ch.push(C("Une école d'ingénieurs (5 ans)", "⚙️", [O(1, "Tu entres en école d'ingénieurs. Des équations, des projets et des cafés à gogo.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "ingenieur", target: "master", endAge: p.age + 5 }), dette: 10000, intel: 4 })], { need: { edu: 3, stat: { intel: [50, null] } }, why: "Il faut un bon niveau (Intelligence 50)" }));
    ch.push(C("Médecine (6 ans)", "🩺", [O(1, "Tu t'attaques à la première année de médecine, la jungle des concours. Courage !", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "medecine", target: "master", endAge: p.age + 6 }), dette: 8000, intel: 4, bonheur: -4, courage: 2 })], { need: { edu: 3, stat: { intel: [60, null] } }, why: "Il faut un très bon niveau (Intelligence 60)" }));
    ch.push(C("Le droit (5 ans)", "⚖️", [O(1, "Tu t'inscris en droit. Les codes sont lourds, les plaidoiries passionnantes.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "droit", target: "master", endAge: p.age + 5 }), dette: 6000, intel: 2, charme: 2 })], { need: { edu: 3 } }));
    ch.push(C("Un BTS ou un IUT (2 ans)", "🔧", [O(1, "Une formation concrète et courte, avec stages et projets. Tu seras opérationnel(le) vite.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "bts", target: "licence", endAge: p.age + 2 }), bonheur: 2 })], { need: { edu: 2 } }));
    ch.push(C("Une école d'art (3 ans)", "🎨", [O(1, "Tu intègres une école d'art. Peinture, design, sculpture. Les repas sont maigres, les idées foisonnent.", { next: "choix_filiere", school: (p) => ({ phase: "sup", track: "art", target: "licence", endAge: p.age + 3 }), creatif: 5, dette: 4000, bonheur: 3 })], { need: { edu: 2 } }));
    ch.push(C("Travailler tout de suite", "💼", [O(1, "Tu te mets en quête d'un premier emploi. Le monde du travail t'attend.", { ambition: 2, bonheur: 1, jobHunt: true })], {}));
    ch.push(C("Voyager d'abord, on verra après", "🎒", [O(0.7, "Une année sabbatique sur les routes. Tu reviens plus mûr(e) et un peu plus pauvre.", { bonheur: 7, courage: 3, intel: 2, argent: -300, flag: "annee_sabbatique" }), O(0.3, "Ton voyage tourne à la catastrophe, mais quelle expérience !", { bonheur: 3, courage: 5, argent: -600, sante: -3 })], { risk: 1 }));
    return ch;
  },
});

ev("diplome_sup", {
  chainOnly: true, tags: ["ecole"], ic: "🎓🏅",
  t: "C'est l'heure des examens finaux, la dernière ligne droite de tes études. Les partiels s'enchaînent, le stress monte, mais l'horizon est proche.",
  c: [
    C("Donner le maximum", "🔥", [
      O(pass(1, 0.22), "Tu obtiens ton diplôme avec les félicitations du jury. Une nouvelle vie commence !", { dipl: (p) => p.school.target || "licence", school: { phase: "none", target: null, track: null }, bonheur: 8, ambition: 2, jobHunt: true }),
      O(fail(1, 0.22), "Tu échoues de peu. L'école te propose de redoubler, mais tu préfères partir.", { school: { phase: "none", target: null, track: null }, bonheur: -6, flag: "echec_etudes", jobHunt: true }),
    ]),
    C("Y aller sans trop de pression", "😌", [
      O(pass(1, 0.05), "Tu décroches ton diplôme sans trop de peine. C'est fait !", { dipl: (p) => p.school.target || "licence", school: { phase: "none", target: null, track: null }, bonheur: 5, jobHunt: true }),
      O(fail(1, 0.05), "Tu rates ton diplôme. Une grosse déception, mais la vie continue.", { school: { phase: "none", target: null, track: null }, bonheur: -5, flag: "echec_etudes", jobHunt: true }),
    ]),
  ],
});

// ---------- Quelques scènes d'études ----------
ev("etudes_partiel_nuit", {
  ages: [18, 28], tags: ["ecole"], ic: "☕📚", w: 6, who: { friend: "friend" }, need: { studying: true },
  t: "Les partiels débutent demain matin et tu n'as pas ouvert un seul cours. Il est minuit, la machine à café est en panne et ton colocataire ronfle.",
  c: [
    C("Veiller toute la nuit", "🌙", [O(0.6, "Tu n'as pas dormi mais tu as tout lu. Tu t'en sors honorablement.", { notes: 6, sante: -3, intel: 1 }), O(0.4, "Tu t'endors sur ton clavier. Les partiels sont un désastre.", { notes: -4, sante: -3, bonheur: -3 })], { risk: 1 }),
    D("Te coucher et faire confiance à ton cerveau", "😴", "Tu arrives frais et dispos, mais pas préparé(e). Ça passe, ou ça casse.", { notes: -1, sante: 2, bonheur: 2 }),
    D("Demander des notes à un camarade", "🤝", "Tu reçois un résumé impeccable. Tu devras lui rendre la pareille.", { notes: 3, sociable: 2, rel: { friend: 4 } }),
  ],
});

ev("etudes_job_etudiant", {
  ages: [18, 28], tags: ["travail"], ic: "🍕🛵", w: 5, need: { studying: true }, roll: { somme: [1500, 4500, 100] },
  t: "Tes finances sont à sec. Un patron de pizzeria te propose de livrer des pizzas le soir, pour $somme sur l'année. Mais ça veut dire moins de temps pour réviser.",
  c: [
    D("Accepter le job", "🛵", "Tu enchaînes les livraisons, et les pourboires t'amusent. Le portefeuille reprend des couleurs.", { argent: (p, x) => x.vals.somme, notes: -3, sport: 2, sante: -1, ambition: 2 }),
    D("Refuser et vivre frugalement", "🥔", "Pâtes au beurre et rien d'autre. Mais tu as la tête libre pour étudier.", { notes: 4, bonheur: -3, prudent: 2 }),
    D("Demander de l'aide à tes parents", "🙏", "Ils t'envoient un petit virement avec un message très tendre.", { argent: 1200, rel: { mere: 3, pere: 3 }, honnete: 0, bonheur: 1 }),
  ],
});

ev("etudes_stage_reve", {
  ages: [20, 27], tags: ["travail"], ic: "🗂️🏢", w: 5, need: { studying: true }, roll: { entreprise: "boites" },
  t: "On te propose un stage chez $entreprise. Le salaire est dérisoire, les horaires sont longs, mais le CV s'en souviendra.",
  c: [
    C("Accepter et se donner à fond", "💼", [O(0.7, "Le stage se passe très bien. On te propose même de revenir à la fin de tes études.", { ambition: 3, argent: 1500, intel: 1, notes: 1, flag: "promesse_embauche" }), O(0.3, "Le stage est une galère, tu fais du café et des photocopies.", { ambition: 1, argent: 1000, bonheur: -3 })]),
    D("Décliner pour garder du temps libre", "🏖️", "Tu passes un super été. Mais ton CV est un peu vide.", { bonheur: 4, ambition: -2 }),
    D("Négocier un meilleur salaire", "🗣️", "Surprise, ils acceptent. Tu gagnes plus et tu apprends à t'imposer.", { charme: 2, argent: 2500, ambition: 2, courage: 2 }, { need: { stat: { charme: [50, null] } }, why: "Il faut du charme (50)" }),
  ],
});

ev("etudes_colocation", {
  ages: [18, 26], tags: ["amis"], ic: "🛋️🍕", w: 6, need: { studying: true },
  t: "Tu emménages en colocation avec trois autres étudiants. Le frigo est partagé, la salle de bain l'est aussi, et un des colocs est un fan inconditionnel de la trompette.",
  c: [
    D("Organiser des soirées jeux de société", "🎲", "Votre colocation devient l'endroit à la mode. Les amis débarquent, les rires fusent.", { sociable: 4, bonheur: 5, notes: -2 }),
    D("Mettre un cadenas sur ta nourriture", "🔒", "L'ambiance se refroidit, mais ton fromage est en sécurité.", { prudent: 2, sociable: -2, bonheur: -1 }),
    D("Apprendre la trompette avec lui", "🎺", "Le voisinage prépare des plaintes. Votre duo devient culte.", { creatif: 4, sociable: 2, bonheur: 4, repute: -1 }),
  ],
});

ev("etudes_redoublement", {
  ages: [19, 26], tags: ["ecole"], ic: "🔁😕", w: 4, need: { studying: true, fn: (p) => p.school.grade < 35 },
  t: "Tes résultats sont inquiétants. Le directeur des études te convoque pour une discussion sérieuse. Le mot « redoubler » flotte dans l'air.",
  c: [
    D("Promettre de te remettre au travail", "🙏", "Tu t'engages, et tu y tiens. Les semaines suivantes sont studieuses.", { notes: 10, bonheur: -2, ambition: 2 }),
    D("Changer de filière", "🔀", "Une autre voie s'ouvre. Tu sens que tu es à ta place.", { notes: 6, bonheur: 3, school: (p) => ({ track: p.school.track, endAge: (p.school.endAge || p.age + 1) + 1 }) }),
    D("Arrêter les études", "🚪", "Tu fais tes cartons. Il est temps d'aller voir le vrai monde.", { school: { phase: "none", target: null }, bonheur: -2, flag: "echec_etudes", jobHunt: true }),
  ],
});

ev("etudes_amphi_fantome", {
  ages: [18, 26], tags: ["loufoque", "ecole"], ic: "👻🏛️", w: 4, need: { studying: true },
  t: "Dans le grand amphi, un fantôme assiste aux cours depuis le dernier rang. Il prend des notes, il lève la main parfois. Personne ne dit rien, tout le monde l'a adopté.",
  c: [
    D("Lui demander ses notes", "📝", "Il te prête un cours d'une clarté céleste. Tu comprends tout, enfin.", { notes: 7, intel: 2, bonheur: 3 }),
    D("Lui proposer de former un groupe de révision", "👥", "Le fantôme est l'élève le plus assidu. Le groupe devient légendaire.", { sociable: 3, notes: 4, bonheur: 4 }),
    D("L'ignorer poliment", "🙂", "Les fantômes sont des gens comme les autres, ils ont leurs secrets.", { prudent: 2 }),
  ],
});

flash("Tu as décroché un 20/20 en dictée. Tes parents encadrent la copie.", { notes: 3, bonheur: 3, intel: 1 }, { ages: [8, 11], ic: "📝", need: { school: true } });
flash("Pendant un cours très ennuyeux, tu as dessiné des dragons dans la marge. Ils sont superbes.", { creatif: 2, notes: -1, bonheur: 1 }, { ages: [11, 17], ic: "🐉", need: { school: true } });
flash("Le prof principal t'a donné une colle, pour avoir ri trop fort.", { notes: -1, bonheur: -1, repute: -1 }, { ages: [11, 17], ic: "🔒", need: { school: true } });
flash("Tu as retrouvé un cahier d'école primaire. Quel souvenir !", { bonheur: 2 }, { ages: [12, 30], ic: "📓" });
}

// ---------- 30_ado ----------
{
// Scènes de l'adolescence (12 à 17 ans)
const { ev, flash, O, C, D } = require("../kit");

ev("premier_baiser", {
  ages: [13, 17], tags: ["amour"], ic: "💋🌳", w: 6, who: { crush: "crush" },
  need: { noflag: "premier_baiser_fait" },
  t: "Lors d'une soirée d'anniversaire, $crush te regarde un peu trop longtemps. La musique est lente, les lumières sont douces, et tu sens ton cœur battre dans tes oreilles.",
  c: [
    C("Tenter un baiser", "💋", [
      O(0.55, "Un premier baiser, maladroit et électrique. Tu rentres chez toi en flottant.", { bonheur: 7, charme: 2, courage: 3, rel: { crush: 14 }, flag: "premier_baiser_fait" }),
      O(0.45, "Vos nez se cognent. Un fou rire gêné, mais $crush est adorable.", { bonheur: 3, courage: 2, rel: { crush: 6 }, flag: "premier_baiser_fait" }),
    ], { risk: 1 }),
    D("Proposer de danser", "💃", "Vous dansez toute la soirée, collés-décollés. Le slow vous appartient.", { charme: 3, bonheur: 5, rel: { crush: 10 } }),
    D("Partir en courant", "🏃", "Tu t'enfuis sous la panique. $crush hausse les épaules, un peu déçu(e).", { courage: -2, rel: { crush: -8 }, bonheur: -3 }),
  ],
});

ev("amoureux_college", {
  ages: [13, 17], tags: ["amour"], ic: "💌💘", w: 5, who: { crush: "crush" },
  t: "Tu as le béguin pour $crush depuis des semaines. Tes copains te poussent à lui écrire un mot.",
  c: [
    C("Lui écrire un poème", "✍️", [O(0.45, "$crush est touché(e) et accepte un rendez-vous au parc. Premier rendez-vous réussi !", { creatif: 3, charme: 2, bonheur: 6, rel: { crush: 15 }, becomes: { crush: "partner" } }), O(0.55, "$crush rit, pas méchamment, mais tu es rouge pivoine.", { creatif: 2, bonheur: -3, rel: { crush: -3 } })], { risk: 1 }),
    D("Faire passer un mot par un ami", "📨", "Le mot est mal transmis. Tu te retrouves avec un lapin dans l'histoire.", { prudent: 2, bonheur: -1 }),
    D("Rien faire, rester dans l'ombre", "🕶️", "Tu continues à rêver en silence. Ça passe, avec le temps.", { prudent: 3, courage: -1 }),
    D("Y aller franchement", "🔥", "Tu l'abordes devant tout le monde. Le courage paie, parfois.", { courage: 5, charme: 1, bonheur: 4, rel: { crush: 8 } }),
  ],
});

ev("premier_smartphone", {
  ages: [11, 14], tags: ["famille"], ic: "📱😍", w: 6, who: { mere: "mere" },
  t: "Tes parents t'offrent ton premier smartphone. Tu vas enfin pouvoir envoyer des messages, regarder des vidéos et prendre des photos de ton chat.",
  c: [
    D("L'utiliser avec modération", "😌", "Tu gardes un bon équilibre, et tes notes ne souffrent pas.", { prudent: 3, bonheur: 3, notes: 1 }),
    D("Passer des heures sur les réseaux", "📲", "Tu ne vois plus le temps passer. Tes devoirs, tes cernes et tes amis en subissent les conséquences.", { bonheur: 2, notes: -4, sante: -2, sociable: 1 }),
    C("Créer une chaîne de vidéos", "🎬", [O(0.2, "Ta chaîne décolle, un million de vues pour une vidéo où tu fais danser ton chat !", { charme: 2, repute: 8, argent: 400, bonheur: 6, flag: "mini_influenceur" }), O(0.8, "Tes vidéos sont vues par ta grand-mère et ta tante. Mais tu t'amuses bien.", { creatif: 3, bonheur: 3 })]),
  ],
});

ev("college_bagarre_rumeur", {
  ages: [12, 16], tags: ["ecole"], ic: "🗣️😳", w: 5, who: { rival: "rival" },
  t: "Une rumeur gênante court sur toi dans tout le collège. Elle dit que tu ronfles en classe en parlant à une peluche. C'est faux, ou presque.",
  c: [
    D("Démentir devant tout le monde", "📢", "Ton discours fait le tour du collège. Certains te croient, d'autres rigolent.", { courage: 3, repute: 1, bonheur: -1 }),
    C("Retrouver l'auteur et lui faire payer", "🥊", [O(0.5, "C'est $rival, tu le fais avouer, il présente ses excuses.", { courage: 4, repute: 3, rel: { rival: -4 } }), O(0.5, "Tu accuses la mauvaise personne. Ça fait un énorme scandale.", { repute: -5, bonte: -3, bonheur: -4 })], { risk: 1 }),
    D("Rire de toi-même et prendre la rumeur à la légère", "😄", "Tu deviens le roi de l'autodérision. La rumeur perd de sa force.", { charme: 3, sociable: 2, repute: 3, bonheur: 3 }),
  ],
});

ev("college_voyage_scolaire", {
  ages: [12, 15], tags: ["ecole", "voyage"], ic: "🗼🚌", w: 5, who: { ami: "friend" },
  t: "Voyage scolaire à l'étranger ! Une semaine dans une famille d'accueil, avec des repas bizarres et une langue que tu comprends à 12 %.",
  c: [
    D("Te débrouiller avec les mains et les sourires", "🤲", "Tu te fais comprendre à coup de grimaces. La famille t'adore.", { charme: 3, courage: 2, bonheur: 5, intel: 1 }),
    D("Passer la semaine avec ton ami", "👭", "Vous restez collés, vous faites les 400 coups. Tu reviens plus soudé(e).", { rel: { ami: 10 }, bonheur: 4, sociable: 1 }),
    C("Fausser compagnie au groupe pour explorer", "🧭", [O(0.5, "Tu découvres un marché incroyable, un petit trésor bon marché. Tu te fais punir, mais ça valait le coup.", { courage: 5, bonheur: 5, repute: -2, argent: -10 }), O(0.5, "Tu te perds, la police te ramène en voiture. Gros moment de honte.", { courage: 3, bonheur: -3, repute: -4 })], { risk: 1 }),
  ],
});

ev("sport_equipe_college", {
  ages: [12, 17], tags: ["sport"], ic: "🏀🏆", w: 5, who: { ami: "friend" },
  t: "L'entraîneur de l'équipe du collège te regarde jouer à la récré, et t'invite à passer les sélections. C'est une chance, mais il y a un risque d'échec et de moqueries.",
  c: [
    C("Tenter les sélections", "💪", [O(0.5, "Tu es pris(e) dans l'équipe ! Les entraînements sont durs, mais l'ambiance est géniale.", { sport: 5, sociable: 3, bonheur: 5, repute: 3, flag: "equipe_sport" }), O(0.5, "Tu rates de peu, mais l'entraîneur te dit de revenir l'an prochain.", { sport: 2, bonheur: -2, courage: 2 })], { risk: 1 }),
    D("Décliner, tu préfères la musique", "🎸", "Ton choix te semble le bon. Tu t'inscris à la chorale.", { creatif: 3, bonheur: 2 }),
    D("Entraîner tes amis dans une équipe à toi", "👟", "Vous montez votre équipe bricolée. Elle perd tous ses matchs mais l'ambiance est exquise.", { sociable: 4, bonheur: 5, repute: 1 }),
  ],
});

ev("premiere_cigarette", {
  ages: [13, 17], tags: ["sante", "mature"], ic: "🚬😶", w: 4, who: { rival: "rival" },
  t: "Derrière le gymnase, $rival et d'autres ados t'offrent une cigarette. Tout le monde te regarde, c'est le grand test.",
  c: [
    C("Essayer", "🚬", [O(0.6, "Tu tousses à t'étouffer. Plus jamais, tu te jures.", { sante: -2, honnete: -1, repute: 1 }), O(0.4, "Tu y prends goût, ce qui va devenir un problème.", { sante: -4, flag: "fumeur", repute: 1 })], { risk: 2 }),
    D("Refuser avec fermeté", "✋", "On te traite de chochotte, mais tu es fier(e) de toi.", { courage: 2, prudent: 3, sante: 1, repute: -1 }),
    D("Prétexter une allergie", "🤧", "Excuse géniale, l'un des ados te présente même des excuses.", { creatif: 3, charme: 1 }),
  ],
});

ev("premier_jour_job_ete", {
  ages: [15, 17], tags: ["travail"], ic: "🍦🏖️", w: 6, roll: { somme: [600, 1800, 100] },
  t: "Pour l'été, tu décroches un petit job. Les glaces en bord de mer rapportent $somme sur toute la saison. Le patron est un peu fou, et les clients sont impatients.",
  c: [
    D("Bosser sérieusement", "🍨", "Tu enchaînes les cornets, sans une erreur. Le patron t'offre une prime.", { argent: (p, x) => x.vals.somme + 150, sport: 1, ambition: 3, bonheur: 2 }),
    C("Te faire des copains plutôt que de bosser", "😎", [O(0.5, "Tu as passé un été de rêve, le patron a fermé les yeux.", { argent: (p, x) => x.vals.somme / 2, sociable: 4, bonheur: 5 }), O(0.5, "Tu te fais virer au bout d'un mois.", { argent: 300, bonheur: -2, repute: -2 })]),
    D("Piquer des glaces en cachette", "🥄", "Tu manges des glaces à volonté. Tu en as pris cinq kilos et un peu de culpabilité.", { argent: (p, x) => x.vals.somme / 2, honnete: -3, sante: -2, bonheur: 4 }),
  ],
});

ev("seconde_prof_principal", {
  ages: [15, 17], tags: ["ecole"], ic: "🧑‍🏫📚", w: 5, who: { prof: "teacher" }, need: { school: true },
  t: "Ton prof principal te convoque. « Tu as du potentiel, mais tu te disperses. » Il te propose un plan de travail strict.",
  c: [
    D("Accepter son aide", "🙏", "Avec son suivi, tes notes remontent. Tu apprends à t'organiser.", { notes: 8, intel: 2, rel: { prof: 12 }, bonheur: 1 }),
    D("Refuser, tu t'en sors tout seul", "🙅", "Tu te débrouilles à ta manière. Parfois ça marche, parfois non.", { courage: 2, notes: -1, rel: { prof: -5 } }),
    D("Négocier un contrat de bonne conduite", "📝", "Tu signes un papier ridicule avec ton prof. Il le garde sur son bureau.", { charme: 2, notes: 4, rel: { prof: 5 }, bonheur: 2 }),
  ],
});

ev("fete_ado_parents_absents", {
  ages: [15, 17], tags: ["amis", "mature"], ic: "🎉🏠", w: 5, who: { ami: "friend" },
  t: "Tes parents partent en week-end. $ami te souffle une idée, organiser une fête à la maison. Les invitations circulent déjà, et il y a plus de monde que prévu.",
  c: [
    C("Faire la fête à fond", "🎶", [O(0.4, "La soirée est mythique. Les voisins demandent le nom du DJ, tu es au sommet.", { repute: 6, sociable: 5, bonheur: 7, rel: { ami: 8 } }), O(0.6, "La maison est un champ de bataille, le canapé fume, et tes parents rentrent plus tôt que prévu.", { repute: 3, bonheur: 3, rel: { mere: -10, pere: -10 }, argent: -150 })], { risk: 2 }),
    D("Faire une petite soirée entre amis", "🍕", "Pizza, films et rires. Pas de dégâts, des souvenirs.", { sociable: 3, bonheur: 4, prudent: 2, rel: { ami: 5 } }),
    D("Refuser, ce n'est pas une bonne idée", "🙅", "Tu passes pour un(e) rabat-joie, mais ta maison est intacte.", { prudent: 4, repute: -2, bonheur: -1, honnete: 2 }),
  ],
});

ev("vol_scooter_ado", {
  ages: [14, 17], tags: ["mature", "crime"], ic: "🛵🚨", w: 3, who: { rival: "rival" },
  t: "$rival te défie de piquer le scooter du voisin pour un tour dans le quartier. « T'as pas les tripes », dit-il en ricanant.",
  c: [
    C("Relever le défi", "🔥", [O(0.4, "Tu fais ton tour de piste sans te faire attraper. La légende naît.", { courage: 5, repute: 2, honnete: -6, bonheur: 4 }), O(0.6, "Tu es arrêté(e) par la police. Un avertissement et une grosse leçon de morale.", { honnete: -5, repute: -6, bonheur: -5, record: 1, rel: { mere: -10, pere: -10 } })], { risk: 3 }),
    D("Refuser net", "🚫", "$rival t'insulte, mais tu gardes la tête haute.", { honnete: 4, prudent: 3, rel: { rival: -5 } }),
    D("Proposer d'aller à la fête foraine à la place", "🎡", "Tu proposes un plan bien plus fun. $rival réfléchit et dit oui.", { charme: 3, creatif: 2, bonheur: 4, rel: { rival: 8 } }),
  ],
});

ev("manif_lycee", {
  ages: [15, 17], tags: ["social"], ic: "✊📢", w: 4, need: { school: true },
  t: "Les lycéens organisent une grande manifestation pour réclamer le retour des tartes à la cantine. Les banderoles sont prêtes, les slogans hurlés.",
  c: [
    D("Prendre la tête du cortège", "📣", "Ton nom est scandé, tu passes même au journal local. Les tartes reviennent !", { courage: 4, charme: 3, repute: 6, bonheur: 5, ambition: 2 }),
    D("Suivre le mouvement", "🚶", "Tu marches en chantant. L'ambiance est bonne, la cause juste.", { sociable: 3, bonheur: 4 }),
    D("Profiter pour sécher les cours en douce", "🏃", "Tu files au café du coin. Tu rates la révolution et deux heures de maths.", { honnete: -2, bonheur: 2, notes: -2 }),
  ],
});

ev("lycee_prof_dragon", {
  ages: [15, 17], tags: ["loufoque", "ecole"], ic: "🐉📖", w: 3, need: { school: true },
  t: "Ton prof d'histoire est un dragon. Il l'a avoué hier, en soufflant un petit nuage de fumée. Tout le monde a fait comme si de rien n'était, et il a continué le cours sur la Révolution.",
  c: [
    D("Lui demander des anecdotes sur les rois", "👑", "Il a connu tout le monde. Tu écris un mémoire génial.", { intel: 4, notes: 6, bonheur: 3 }),
    D("Lui demander de te faire un tour sur son dos", "🐲", "Il refuse poliment. « Pas pendant les heures de cours. »", { courage: 3, bonheur: 3, creatif: 2 }),
    D("Chercher à le dénoncer", "📞", "Personne ne te croit, et le dragon t'invite à la retenue.", { honnete: 1, notes: -2, bonheur: -1 }),
  ],
});

ev("jeux_argent_ado", {
  ages: [16, 17], tags: ["argent", "mature"], ic: "🎰🃏", w: 3,
  t: "Un copain organise un poker clandestin dans une cave. La mise d'entrée est de quelques dizaines d'euros, tu as de l'argent de poche.",
  c: [
    C("Jouer", "🃏", [O(0.35, "Tu repars avec le pot ! Tu es le nouveau roi de la cave.", { argent: 180, bonheur: 4, courage: 2, intel: 1 }), O(0.65, "Tu perds tout en trois mains. Une leçon coûteuse.", { argent: -60, bonheur: -3, prudent: 1 })], { risk: 2, cost: 60 }),
    D("Regarder et prendre des notes", "📓", "Tu apprends comment ils bluffent. Tu verras plus tard.", { intel: 2, prudent: 2, bonheur: 1 }),
    D("Décliner et rentrer", "🏠", "Tu préfères dormir plutôt que de te ruiner.", { prudent: 3 }),
  ],
});

ev("copains_dispute_clan", {
  ages: [12, 17], tags: ["amis"], ic: "🧑‍🤝‍🧑💥", w: 5, who: { ami: "friend", copain: "bestfriend" },
  t: "$ami et $copain se sont disputés violemment. Chacun veut que tu prennes parti. Les regards sont lourds, les silences encore plus.",
  c: [
    D("Prendre le parti de $ami", "🔵", "$ami te remercie. $copain se sent trahi.", { rel: { ami: 10, copain: -12 }, bonheur: -1 }),
    D("Prendre le parti de $copain", "🔴", "$copain te remercie. $ami fait la tête.", { rel: { ami: -10, copain: 8 }, bonheur: -1 }),
    D("Organiser une réconciliation", "🕊️", "Après de longs efforts, ils se réconcilient autour d'une pizza.", { charme: 3, sociable: 3, bonte: 3, rel: { ami: 6, copain: 6 }, bonheur: 3 }),
    D("Rester neutre", "🇨🇭", "Tu es un Suisse parfait. Mais personne ne te remercie.", { prudent: 3, rel: { ami: -3, copain: -3 } }),
  ],
});

ev("brevet_blanc_triche", {
  ages: [13, 16], tags: ["ecole"], ic: "📋😬", w: 4, who: { ami: "friend" }, need: { school: true },
  t: "À l'examen blanc, $ami te chuchote de lui passer ta copie. Il joue sa moyenne de l'année. Le surveillant fait une pause pipi.",
  c: [
    C("Lui laisser regarder", "👀", [O(0.5, "Personne ne remarque rien. $ami te doit une fière chandelle.", { honnete: -3, rel: { ami: 10 }, bonheur: 2 }), O(0.5, "Le surveillant revient et voit tout. Zéro pour vous deux.", { honnete: -3, notes: -4, repute: -3, rel: { ami: -4 } })], { risk: 1 }),
    D("Cacher ta copie", "🙈", "$ami te fait la moue, mais tu es fidèle à tes principes.", { honnete: 4, rel: { ami: -5 }, notes: 1 }),
    D("Proposer de l'aider à réviser après", "📚", "Vous révisez ensemble. $ami fait des progrès, et vous devenez inséparables.", { bonte: 4, intel: 1, rel: { ami: 8 }, bonheur: 2 }),
  ],
});

ev("petit_ami_jaloux", {
  ages: [15, 17], tags: ["amour"], ic: "😒💔", w: 4, who: { partner: "partner" }, need: { partner: "couple" },
  t: "$partner te fait une scène de jalousie parce que tu as parlé trop longtemps avec quelqu'un d'autre. Vous êtes au milieu de la cour.",
  c: [
    D("Calmer le jeu avec douceur", "🤗", "Vous vous expliquez calmement. $partner s'excuse.", { bonte: 3, rel: { partner: 8 }, bonheur: 2 }),
    D("Rompre sur-le-champ", "💔", "Une rupture dramatique. Tout le lycée en parle. Tu sors la tête haute, les yeux rouges.", { courage: 3, bonheur: -5, repute: -1, drop: "partner" }),
    D("Te défendre en criant", "😡", "La dispute s'envenime. Vous vous réconciliez à la sortie, mais ça laisse des traces.", { courage: 2, rel: { partner: -8 }, bonheur: -2 }),
  ],
});

ev("coup_de_foudre_ami", {
  ages: [14, 17], tags: ["amour", "amis"], ic: "💘👀", w: 3, who: { copain: "bestfriend" },
  t: "Un jour, en regardant $copain rire, tu réalises qu'il se passe quelque chose de nouveau dans ton cœur. Ton meilleur ami ou ta meilleure amie, que tu connais depuis toujours.",
  c: [
    C("Tout lui avouer", "💞", [O(0.5, "$copain ressent la même chose ! Vous vous embrassez maladroitement sous les étoiles.", { bonheur: 10, courage: 4, becomes: { copain: "partner" } }), O(0.5, "$copain est surpris(e), gêné(e), et vous mettez du temps à retrouver votre amitié.", { bonheur: -5, courage: 3, rel: { copain: -10 } })], { risk: 2 }),
    D("Garder ça pour toi", "🤐", "Tu continues à l'aimer en silence. Ça te donne des idées de poésie.", { creatif: 4, bonheur: -2, prudent: 2 }),
  ],
});

ev("ecole_prix_excellence", {
  ages: [12, 17], tags: ["ecole"], ic: "🏅📜", w: 3, need: { school: true, fn: (p) => p.school.grade > 70 },
  t: "Tes excellentes notes te valent le prix d'excellence du lycée, remis en grande pompe devant tous les élèves et leurs parents.",
  c: [
    D("Savourer la cérémonie", "🥂", "Tes parents sont rayonnants, et tes camarades font semblant d'applaudir.", { repute: 4, bonheur: 5, rel: { mere: 8, pere: 8 }, intel: 1 }),
    D("Offrir ton prix à tes parents", "💐", "Ils en pleurent. Tu es leur fierté.", { bonte: 4, rel: { mere: 12, pere: 12 }, bonheur: 4 }),
    D("Te cacher pour éviter les moqueries", "🙈", "Tu rases les murs. Le directeur t'attrape par la manche et t'accompagne.", { prudent: 2, repute: 2, bonheur: 1 }),
  ],
});

ev("pente_savon_course", {
  ages: [12, 14], tags: ["loufoque", "sport"], ic: "🛼🧼", w: 3,
  t: "Le grand concours annuel de glissade sur savon noir a lieu dans la cour du collège. Les lots sont des tickets de cinéma et une casquette de la mairie.",
  c: [
    C("Participer à fond", "🏁", [O(0.4, "Tu glisses jusqu'à la victoire ! Casquette et tickets de cinéma t'appartiennent.", { sport: 3, bonheur: 5, repute: 3, courage: 2 }), O(0.6, "Tu fais un vol plané, et tu finis dans la jardinière de la directrice.", { sante: -2, bonheur: 2, repute: 2 })]),
    D("Faire le commentateur", "🎤", "Ton commentaire est si drôle que les profs en pleurent de rire.", { charme: 3, creatif: 3, repute: 3, bonheur: 4 }),
    D("Rester au sec, c'est un jeu de fou", "☔", "Tu regardes le spectacle de loin. Ça valait le coup d'œil.", { prudent: 3 }),
  ],
});

ev("fete_sixieme_rentree", {
  ages: [12, 12], tags: ["ecole"], ic: "🎒🏫", w: 3, who: { ami: "friend" },
  t: "Ton ami $ami te lance un défi. Faire le tour du collège en sautant à cloche-pied pendant la récréation. Les surveillants ne comprendront pas.",
  c: [
    D("Relever le défi", "🐇", "Tu finis essoufflé(e) mais couvert(e) de gloire, un record absurde.", { sport: 2, courage: 3, repute: 3, bonheur: 4, rel: { ami: 6 } }),
    D("Refuser, tu as ta dignité", "🙅", "Tu gardes une posture plus digne que drôle.", { prudent: 2, repute: -1 }),
  ],
});

ev("ado_blog_secret", {
  ages: [13, 17], tags: ["loufoque", "amis"], ic: "📔🤫", w: 3,
  t: "Tu tiens un journal intime où tu écris tout, tes rêves, tes secrets, et le nom de ton prof de maths en version dragon. Un jour, tu le retrouves ouvert sur ton bureau.",
  c: [
    D("Faire une enquête pour trouver le coupable", "🕵️", "Tu identifies ton petit frère ou ta petite sœur. Rire jaune et pardon.", { intel: 3, rel: { sibling: -2 }, bonheur: 1 }),
    D("Réécrire tout pour que ce soit moins gênant", "✍️", "Tu inventes de nouvelles histoires. Tes talents d'auteur s'affinent.", { creatif: 4, bonheur: 1 }),
    D("Brûler le journal", "🔥", "Un grand feu de joie... et beaucoup de regrets.", { bonheur: -2, prudent: 2 }),
  ],
});

ev("reseaux_sociaux_scandale", {
  ages: [14, 17], tags: ["social"], ic: "📲😱", w: 4,
  t: "Une photo gênante de toi, prise en soirée, circule sur les réseaux. On y voit ton visage, des spaghettis et un caniche déguisé en fée.",
  c: [
    D("En rire et la partager toi-même", "😂", "Tu prends tout le monde de vitesse. La photo devient un mème, et tu deviens célèbre localement.", { charme: 3, repute: 3, bonheur: 3, sociable: 2 }),
    D("Exiger qu'on la retire", "✋", "Elle disparaît petit à petit. Tu respires, un peu honteux(se).", { courage: 2, bonheur: -2, repute: -1 }),
    D("Couper les réseaux pendant un mois", "🔌", "Un mois sans notification, tu redécouvres les livres et la nature.", { sante: 2, intel: 2, bonheur: 1, sociable: -1 }),
  ],
});

ev("danse_concours_lycee", {
  ages: [14, 17], tags: ["art"], ic: "💃🎶", w: 3,
  t: "Le lycée organise un concours de talents. Tu peux chanter, danser, jongler ou présenter un numéro de magie. Un jury de profs sera là, et les parents.",
  c: [
    C("Tenter un numéro de magie", "🪄", [O(0.5, "Tu fais disparaître la perruque du directeur. Triomphe absolu.", { creatif: 4, charme: 3, repute: 5, bonheur: 6 }), O(0.5, "Le tour rate, mais le directeur applaudit, soulagé.", { creatif: 2, bonheur: 2 })], { risk: 1 }),
    D("Chanter ta chanson préférée", "🎤", "Faux, mais avec l'âme. La salle chante en chœur.", { charme: 3, repute: 3, bonheur: 4 }),
    D("Inscrire un copain à ta place", "📝", "Il fait un numéro de flûte qui coûte cher à ses voisins. Tu rigoles.", { bonheur: 1, rel: { friend: 3 } }),
  ],
});

ev("stage_decouverte_3e", {
  ages: [14, 15], tags: ["travail", "ecole"], ic: "🧥🏢", w: 6, need: { school: true }, roll: { entreprise: "boites" },
  t: "C'est l'heure du stage d'observation. Tu atterris chez $entreprise. Ton tuteur te regarde comme un colis fragile et t'offre une tasse de café.",
  c: [
    D("Poser plein de questions", "❓", "Tu fais forte impression. Ton tuteur te propose de revenir l'été.", { intel: 2, ambition: 3, charme: 1, bonheur: 2, flag: "contact_pro" }),
    D("Faire le minimum", "😴", "Tu pointes, tu observes, tu rentres. Aucune étincelle.", { bonheur: -1, ambition: -1 }),
    D("Proposer des idées audacieuses", "💡", "Une de tes idées plaît au chef. Il la garde dans un tiroir en la prenant pour la sienne.", { creatif: 3, ambition: 3, bonheur: 1 }),
  ],
});

ev("grand_voyage_famille", {
  ages: [12, 17], tags: ["voyage", "famille"], ic: "🚐🏞️", w: 5, who: { pere: "pere", mere: "mere" },
  t: "Ta famille te propose un grand voyage cet été. Deux semaines sur la route, dans un camping-car prêté par un cousin. Les placards sont minuscules, les disputes inévitables.",
  c: [
    D("Embarquer avec joie", "🚐", "Des paysages magnifiques, des rires, et une panne mémorable. Ton père se révèle bricoleur.", { bonheur: 6, rel: { mere: 5, pere: 8 }, intel: 1 }),
    D("Râler pendant tout le trajet", "😤", "Tu passes deux semaines à bouder. La vue est belle, mais tu n'en profites pas.", { bonheur: -2, rel: { mere: -3, pere: -3 } }),
    D("Prendre en charge le GPS et la musique", "🎶", "Tu deviens le copilote officiel. Vous chantez à tue-tête à chaque tunnel.", { creatif: 2, bonheur: 5, rel: { pere: 6 } }),
  ],
});

ev("ado_chat_perdu_tarte", {
  ages: [12, 16], tags: ["loufoque", "amis"], ic: "🥧🐈", w: 3,
  t: "Une tarte géante est tombée du ciel au milieu du terrain de foot. Elle a des poils, des moustaches, et elle miaule. Les élèves se rassemblent autour avec curiosité.",
  c: [
    D("La nourrir avec du lait", "🥛", "La tarte-chat ronronne puis se met à fredonner une chanson pop. Tu es son héros.", { bonte: 3, creatif: 3, bonheur: 5, flag: "tarte_chat" }),
    D("La manger", "😋", "Elle était délicieuse. Le chat protestait un peu, mais c'était trop tard.", { honnete: -1, bonheur: 3, bonte: -4, sante: 1 }),
    D("L'exposer à la kermesse", "🎪", "Tu fais payer l'entrée. Ça rapporte plus que ton premier job.", { ambition: 3, argent: 120, repute: 2, bonheur: 3 }),
  ],
});

ev("anniv_18_ans_prep", {
  ages: [17, 17], tags: ["famille"], ic: "🎂🔟", w: 6, who: { mere: "mere", pere: "pere" },
  t: "Tu es à un an de la majorité. Tes parents te disent « Plus que 12 mois avant d'être libre ! » avec un sourire douloureux. Tu planifies déjà tout ce que tu vas faire.",
  c: [
    D("Économiser pour un projet fou", "💰", "Tu mets de côté chaque euro. Ça te donne un sentiment de pouvoir.", { prudent: 3, ambition: 2, argent: 200 }),
    D("Passer plus de temps avec la famille", "🏡", "Tu profites de chaque dîner, de chaque dispute. Bientôt, tout changera.", { bonte: 3, rel: { mere: 8, pere: 8 }, bonheur: 4 }),
    D("Préparer un grand tour du monde", "🌍", "Ton atlas est plein de punaises. Le futur te fait rêver.", { creatif: 2, courage: 2, bonheur: 3 }),
  ],
});

ev("sorcier_bonus_classe", {
  ages: [12, 15], tags: ["loufoque"], ic: "🧙‍♂️📈", w: 3,
  t: "Un sorcier miteux te propose un contrat magique. En échange de ta signature, il te promet une moyenne de 18/20 jusqu'à la fin de l'année. Il y a des petites lignes en bas, illisibles.",
  c: [
    C("Signer sans lire", "✍️", [O(0.5, "Tes notes explosent, mais le sorcier vient réclamer son dû. Il veut ton goûter pour toujours.", { notes: 25, intel: 3, honnete: -3, bonheur: -2 }), O(0.5, "Le contrat est un canular. Rien ne change, mais le sorcier a pris ton stylo.", { bonheur: -2, courage: 1 })], { risk: 2 }),
    D("Refuser avec dignité", "🙅", "Tu gardes ton âme et tes notes, en l'état.", { honnete: 4, prudent: 3 }),
    D("Négocier les clauses", "🧾", "Tu obtiens un contrat plus clair. Le sorcier est impressionné et te propose un stage.", { intel: 3, ambition: 3, charme: 2, notes: 6 }),
  ],
});

flash("Tu as reçu ta première lettre d'amour, rédigée par un camarade très maladroit.", { bonheur: 2, charme: 1 }, { ages: [12, 16], ic: "💌" });
flash("Tu t'es teint les cheveux en vert, ta mère a failli s'évanouir.", { charme: 1, bonheur: 2, rel: { mere: -2 }, repute: 1 }, { ages: [13, 17], ic: "💚" });
flash("Tu as gagné le concours de blagues de la classe, avec un jeu de mots sur le fromage.", { charme: 1, repute: 2, bonheur: 3 }, { ages: [12, 17], ic: "😂" });
flash("Tu as appris à jouer du triangle. Le professeur de musique en pleure d'émotion.", { creatif: 2, bonheur: 1 }, { ages: [12, 15], ic: "🎶" });
flash("Tu t'es disputé(e) avec ton meilleur ami pour une histoire de chips. Vous êtes réconciliés dès le lendemain.", { rel: { bestfriend: 2 }, bonheur: 1 }, { ages: [12, 17], ic: "🥔" });
flash("Un chat a dormi sur ton sac pendant tout un cours. Personne n'a osé le déloger.", { bonheur: 2 }, { ages: [12, 17], ic: "🐈" });
flash("Tu as raté le bus et tu as dû marcher trois kilomètres sous la pluie.", { sante: -1, bonheur: -2, sport: 1 }, { ages: [12, 17], ic: "🚌" });
flash("Tu as passé une nuit blanche à regarder une série et tu t'endors en cours.", { sante: -1, notes: -1, bonheur: 1 }, { ages: [13, 17], ic: "📺" });
flash("Le voisin t'a offert des tomates de son jardin. Tu en as fait de la sauce pour trois semaines.", { bonheur: 1, argent: 2 }, { ages: [12, 17], ic: "🍅" });
flash("Tu as perdu ton portable dans le bus, et quelqu'un l'a retrouvé et rapporté. Il reste des gens bien.", { bonheur: 2, repute: 1 }, { ages: [13, 17], ic: "📱" });
}

// ---------- 40_jeune ----------
{
// Jeunes adultes (18 à 29 ans)
const { ev, flash, O, C, D } = require("../kit");

ev("majorite_fete", {
  ages: [18, 18], must: 5, ic: "🎂🍾", tags: ["jalon"], w: 5,
  t: "Tu as 18 ans ! Les parents sortent le champagne tiède, la famille se presse autour d'un gâteau en forme de tracteur. Te voilà libre, majeur{|e} et vacciné{|e} contre la plupart des illusions.",
  c: [
    D("Faire une fête mémorable", "🎉", "La nuit est longue, les photos sont floues. Tout le monde s'en souviendra, sauf toi.", { bonheur: 6, sociable: 3, sante: -1, argent: -150 }),
    D("Passer la soirée en famille", "🍰", "Tendre et un peu long. Ta grand-mère pleure à chaque toast.", { bonte: 3, bonheur: 3 }),
    D("Placer l'argent reçu", "🐖", "Premier réflexe de futur riche. Les invités sont intrigués.", { prudent: 3, ambition: 2, argent: 200 }),
    C("Partir voir le monde avec un sac à dos", "🎒", [O(0.6, "Un mois de routes, de rencontres, de rires. Tu reviens changé{|e}.", { courage: 4, bonheur: 6, creatif: 2, argent: -600 }), O(0.4, "On te vole ton sac dès la première gare. Tu rentres fauché{|e} mais plus débrouillard{|e}.", { courage: 3, bonheur: -1, argent: -400 })], { cost: 300 }),
  ],
});

ev("logement_premier", {
  ages: [18, 26], tags: ["logement"], ic: "🔑🏠", w: 6, need: { home: "parents", noflag: "a_quitte_famille" },
  t: "À force de dormir sous les posters de ton adolescence, l'envie de voler de tes propres ailes te prend. Ta chambre te semble désormais minuscule.",
  c: [
    C("Prendre une colocation", "🏘️", [O(0.7, "Trois colocs, un frigo, de grosses disputes pour la vaisselle. Mais quelle ambiance !", { sociable: 4, bonheur: 4, argent: -300, home: "coloc", flag: "a_quitte_famille" }), O(0.3, "Un coloc ne paie jamais sa part, une autre fait du didgeridoo à 6 h. Ça reste instructif.", { sociable: 2, bonheur: -1, argent: -500, home: "coloc", flag: "a_quitte_famille" })]),
    C("Louer un petit studio", "🛋️", [O(1, "Dix-neuf mètres carrés rien qu'à toi. Le loyer pique, la liberté aussi.", { prudent: 2, bonheur: 3, argent: -600, home: "location", flag: "a_quitte_famille" })], { cost: 600 }),
    D("Rester chez les parents encore un peu", "🛌", "Linge lavé, frigo plein, zéro loyer. Tes parents soupirent sans trop de conviction.", { prudent: 3, argent: 400, bonheur: -1 }),
  ],
});

ev("premiere_voiture", {
  ages: [18, 30], tags: ["argent"], ic: "🚗🔧", w: 5, need: { noasset: "voiture" },
  t: "Le permis en poche, une annonce attire ton œil. Une voiture, ce serait la liberté. Ou une succession de pannes. Les deux, probablement.",
  c: [
    C("Acheter une vieille guimbarde", "🚙", [O(0.6, "Elle démarre ! Pour l'instant. Elle sent le chien mouillé, mais elle roule.", { item: "vieille_voiture", bonheur: 4, argent: -3500 }), O(0.4, "Le moteur lâche au bout de trois semaines. Tu l'as payée plus cher que sa ferraille.", { item: "vieille_voiture", bonheur: -3, argent: -4500 })], { cost: 3500 }),
    D("Prendre un vélo et les transports", "🚲", "Écolo, économe, musclé{|e}. Les pigeons te regardent passer avec respect.", { sport: 3, prudent: 2, item: "velo", argent: -900 }, { cost: 900 }),
    C("Acheter une voiture neuve à crédit", "🚗", [O(1, "L'odeur de neuf ! Et la mensualité de crédit qui t'attend...", { item: "voiture", dette: 12000, argent: -4000, bonheur: 5, charme: 2 })], { cost: 4000 }),
    D("Pas de voiture, la vie est belle à pied", "🚶", "Tu marches, tu observes, tu économises.", { sport: 2, argent: 200 }),
  ],
});

ev("job_etudiant_galere", {
  ages: [18, 25], tags: ["travail"], ic: "🍕🛵", w: 6, need: { studying: true }, roll: { somme: [1200, 3600, 200] },
  t: "Entre les cours et le loyer, tu cherches un job d'appoint. Une pizzeria, un bar, la livraison de repas... tu pourrais gagner $somme sur l'année, au prix de quelques nuits blanches.",
  c: [
    D("Livreur à vélo", "🚴", "Pluie, côtes, numéros d'immeubles absurdes. Tu as des mollets de légende.", { argent: (p, x) => x.vals.somme, sport: 4, sante: -1, bonheur: -1 }),
    D("Serveur dans un bar", "🍺", "Tu apprends à porter dix verres à la fois et à ignorer les ivrognes. Les pourboires sont bons.", { argent: (p, x) => x.vals.somme + 200, sociable: 3, charme: 2, notes: -3 }),
    D("Garder les enfants des voisins", "🧸", "Moins bien payé, mais tu travailles en pyjama.", { argent: (p, x) => x.vals.somme / 2, bonte: 2, notes: 1 }),
    D("Se concentrer sur les études", "📚", "Tu serres les dents, tu manges des pâtes. Les notes s'envolent.", { notes: 4, intel: 2, argent: -300, bonheur: -1 }),
  ],
});

ev("soiree_etudiante_folle", {
  ages: [18, 24], tags: ["loufoque", "amour"], ic: "🎉🥳", w: 6, need: { studying: true }, who: { ami: "friend" },
  t: "La fameuse soirée étudiante de l'année, thème « déguisé en légume », cocktail mystère servi dans un seau, un DJ qui joue exclusivement des génériques de dessins animés.",
  c: [
    D("Danser jusqu'à l'aube", "💃", "Tu rentres à 6 h avec un chapeau de courgette et une amitié nouvelle.", { bonheur: 6, sociable: 3, sante: -2, rel: { ami: 8 } }),
    C("Participer au concours de boissons", "🥤", [O(0.4, "Tu gagnes un énorme trophée en plastique. Pas la dignité.", { repute: 4, bonheur: 4, sante: -4 }), O(0.6, "Tu ne te souviens plus de rien. Ton téléphone contient des vidéos compromettantes.", { repute: -4, sante: -4, bonheur: 1 })], { risk: 1 }),
    D("Réviser ton partiel du lendemain", "🕯️", "Un ami te traite de rabat-joie. Le partiel, lui, te dit merci.", { notes: 3, prudent: 3, bonheur: -1 }),
    C("Draguer sur la piste", "😏", [O(0.4, "Un numéro de téléphone ! Griffonné sur un ticket de métro.", { charme: 3, bonheur: 4, flag: "rencontre_soiree" }), O(0.6, "Tu te prends un râteau en public. Les légumes autour compatissent.", { charme: -1, bonheur: -2, courage: 1 })], { risk: 1 }),
  ],
});

ev("coloc_chaos", {
  ages: [19, 28], tags: ["logement"], ic: "🍝🧦", w: 5, need: { home: "coloc" }, who: { ami: "friend" },
  t: "Dans l'appartement, la guerre froide dure depuis un mois, la vaisselle sale forme une tour penchée, quelqu'un mange tes yaourts, et un mot anonyme est apparu sur le frigo.",
  c: [
    D("Organiser une réunion de coloc", "🗣️", "Tableau des tâches, règles écrites. Ça tient deux semaines, c'est déjà beau.", { sociable: 2, prudent: 2, bonheur: 2 }),
    C("Piéger le voleur de yaourts", "🕵️", [O(0.7, "C'est $ami ! Il avoue en rougissant et te rembourse en crêpes.", { creatif: 3, rel: { ami: 6 }, bonheur: 3 }), O(0.3, "Tu piégeais le mauvais coloc. Tu t'excuses pendant des jours.", { bonte: -1, rel: { ami: -6 }, bonheur: -2 })]),
    D("Déménager seul{|e}", "📦", "Un loyer plus lourd mais un frigo rien qu'à toi.", { argent: -700, bonheur: 2, home: "location" }, { cost: 700 }),
  ],
});

ev("stage_decisif", {
  ages: [19, 25], tags: ["travail"], ic: "👔📎", w: 6, need: { studying: true, edu: 2 },
  t: "Ton stage de fin d'études est arrivé. Café, photocopies, grandes ambitions... Une chef te dit que « si tu t'accroches, il y aura peut-être une place ».",
  c: [
    C("Te donner à fond", "🔥", [O(0.5, "Ton travail est remarqué par la direction. On te propose un poste à la fin.", { ambition: 3, intel: 1, repute: 3, bonheur: 3, jobHunt: true }), O(0.5, "Tu t'épuises, mais ça passe inaperçu. Une expérience de plus.", { ambition: 2, sante: -3, intel: 2 })]),
    D("Faire le minimum", "😴", "Tu coches les cases. Rien de honteux, rien de grandiose.", { bonheur: 2, ambition: -1 }),
    C("Proposer une idée folle au patron", "💡", [O(0.3, "Il adore ! Ton idée devient un projet pilote, et tu gagnes une prime.", { creatif: 4, repute: 4, argent: 1200, bonheur: 5 }), O(0.7, "Il rit poliment. Tu passes pour un original.", { creatif: 2, courage: 2, repute: -1 })], { risk: 1 }),
  ],
});

ev("chomage_premier", {
  ages: [20, 29], tags: ["travail"], ic: "📭😟", w: 5, need: { nojob: true, retired: false, nostudy: true }, once: false, cool: 4,
  t: "Les mois passent, les candidatures aussi, mais personne ne répond. Ton CV commence à se faner dans les boîtes mails de la terre entière.",
  c: [
    D("Postuler partout, tout le temps", "📮", "À force d'obstination, une porte s'entrouvre.", { ambition: 2, bonheur: -2, jobHunt: true }),
    C("Se former en ligne", "💻", [O(0.6, "Une nouvelle compétence, un nouveau regard des recruteurs.", { intel: 3, creatif: 2, bonheur: 1, jobHunt: true }), O(0.4, "Tu apprends beaucoup mais on te dit « trop de formations, pas assez d'expérience ».", { intel: 3, bonheur: -2 })]),
    D("Faire des petits boulots", "🧹", "Un peu de ménage, un peu de livraison. Pas glorieux mais c'est du pain.", { argent: 1500, sante: -1, bonheur: -1, jobHunt: true }),
    D("Se lancer en indépendant", "🚀", "Tu crées ton statut en une après-midi, tu te retrouves avec une carte de visite fière et un client.", { ambition: 3, courage: 2, argent: 400, job: "libre:0" }),
  ],
});

ev("coup_de_foudre_soiree", {
  ages: [19, 32], tags: ["amour"], ic: "💘✨", w: 6, need: { single: true }, who: { crush: { kind: "crush", fresh: true, age: 24 } },
  t: "Au détour d'un café, d'une soirée ou d'un rayon de supermarché, tu croises $crush. Un sourire, une conversation, et le monde autour s'efface.",
  c: [
    C("Demander son numéro", "📱", [O(0.55, "Il suffit d'oser ! Vous vous revoyez, puis encore, puis tout le temps.", { courage: 3, bonheur: 7, rel: { crush: 20 }, becomes: { crush: "partner" } }), O(0.45, "Le numéro tombe sur une pizzeria. Tu n'oseras plus passer devant.", { bonheur: -2, courage: 1 })], { risk: 1 }),
    D("Lui offrir un verre", "🍷", "Une conversation légère. Vous vous quittez avec un « à bientôt ».", { charme: 2, bonheur: 3, rel: { crush: 8 } }),
    D("Rester timide dans ton coin", "🙈", "Tu l'admires de loin, comme un vieux portrait.", { courage: -1, prudent: 2, bonheur: -1 }),
  ],
});

ev("licenciement_surprise", {
  ages: [22, 58], tags: ["travail"], ic: "📦😱", w: 3, need: { job: { illicit: false } }, roll: { prime: [3000, 12000, 500] },
  t: "Ton chef te convoque, la société « se réorganise ». Ton poste est supprimé, avec une indemnité de $prime et un carton pour tes affaires. Ton plant de cactus te regarde, inconsolable.",
  c: [
    D("Accepter l'indemnité et rebondir", "💶", "Le chagrin passe, le chèque reste.", { fire: true, argent: (p, x) => x.vals.prime, bonheur: -3, jobHunt: true }),
    C("Contester devant les prud'hommes", "⚖️", [O(0.45, "La justice te donne raison ! Plus d'argent, et une petite revanche.", { fire: true, argent: (p, x) => x.vals.prime * 2, honnete: 2, repute: 2, bonheur: 2, jobHunt: true }), O(0.55, "Une procédure interminable. Tu gagnes peu, tu perds beaucoup de temps.", { fire: true, argent: (p, x) => x.vals.prime / 2, bonheur: -4 })], { risk: 1 }),
    D("En profiter pour tout changer", "🌅", "Plus de patron, plus de réveil, plus de cactus à emporter.", { fire: true, argent: (p, x) => x.vals.prime, courage: 3, creatif: 2, bonheur: 2, jobHunt: true }),
  ],
});

ev("heritage_tante", {
  ages: [20, 70], tags: ["argent"], ic: "💌💰", w: 3, roll: { somme: [4000, 40000, 1000], tante: ["Odette", "Gisèle", "Marguerite", "Hortense", "Paulette"] },
  t: "Un notaire t'appelle, ta lointaine tante $tante est décédée et t'a désigné{|e} légataire. Il y a $somme, et un perroquet insolent qui connaît ton prénom.",
  c: [
    D("Encaisser et placer", "🏦", "Tu signes les papiers, tu fais fructifier l'argent. Le perroquet te siffle « bravo ».", { argent: (p, x) => x.vals.somme, prudent: 3, ambition: 2 }),
    D("Tout dépenser en voyage", "✈️", "Tu fais le tour des îles. Le perroquet adore la plage.", { argent: (p, x) => x.vals.somme * 0.2, bonheur: 8, courage: 2, creatif: 2 }),
    C("Contester la part de la famille", "🧾", [O(0.5, "Les cousins s'arrangent avec toi. Plus d'argent, moins d'amitié.", { argent: (p, x) => x.vals.somme * 1.6, bonte: -3, honnete: -2 }), O(0.5, "Un cousin t'attaque en justice. L'affaire traîne et coûte cher.", { argent: (p, x) => x.vals.somme * 0.5, bonheur: -4, repute: -2 })], { risk: 1 }),
  ],
});

ev("coup_de_fil_banque", {
  ages: [21, 60], tags: ["argent"], ic: "🏦☎️", w: 4, need: { money: [3000, null] },
  t: "Un conseiller bancaire plein d'enthousiasme t'appelle, « J'ai un produit pour vous. Extraordinaire. Presque trop beau. »",
  c: [
    C("Écouter et investir", "📊", [O(0.55, "Les chiffres suivent. Tu gagnes un joli petit pactole.", { argent: 1800, ambition: 2 }), O(0.45, "Le produit s'effondre. Tu relis le contrat avec amertume.", { argent: -2200, prudent: 2, bonheur: -3 })], { cost: 2000, risk: 2 }),
    D("Raccrocher poliment", "📞", "Tu sens que c'est un piège à loups.", { prudent: 3, honnete: 1 }),
    D("Négocier un meilleur taux sur tes frais", "🤝", "Le conseiller n'avait pas prévu cela. Tu gagnes un petit geste commercial.", { argent: 150, charme: 1, ambition: 1 }),
  ],
});

ev("voyage_aventure", {
  ages: [20, 55], tags: ["voyage"], ic: "🌍🧳", w: 6, roll: { pays: "pays" }, need: { money: [800, null] },
  t: "Une envie d'ailleurs t'attrape, $pays t'appelle. Billets, valise, et un guide de voyage rempli de photos trop belles pour être vraies.",
  c: [
    C("Partir en sac à dos", "🎒", [O(0.7, "Tu t'émerveilles chaque jour. La vie ressemble à une carte postale.", { bonheur: 7, courage: 3, creatif: 2, argent: -900 }), O(0.3, "Un week-end de gastro, un bus raté, une rencontre fabuleuse. Tu reviens pâle et heureux{|se}.", { bonheur: 4, sante: -3, courage: 2, argent: -700 })], { cost: 800 }),
    D("Séjour tout compris à l'hôtel", "🏖️", "Piscine, cocktails, bracelet de couleur. Tu rentres bronzé{|e}.", { bonheur: 5, sante: 2, argent: -1800 }, { cost: 1800 }),
    D("Rester et économiser", "🏠", "Pas d'aventure, mais un compte en banque rassurant.", { prudent: 3, argent: 300 }),
  ],
});

ev("rencontre_mentor", {
  ages: [20, 40], tags: ["travail"], ic: "🧙‍♂️📖", w: 4, need: { job: true }, who: { mentor: "mentor" },
  t: "Un aîné, $mentor, te prend sous son aile. Il t'invite à déjeuner, te raconte ses erreurs, et te glisse que « le talent ne suffit pas, il faut aussi savoir se montrer ».",
  c: [
    D("Suivre ses conseils à la lettre", "🧭", "Ton CV, tes relations, ton aplomb, tout progresse.", { ambition: 3, intel: 1, repute: 2, exp: 1, rel: { mentor: 10 }, perf: 8 }),
    C("Prendre ses conseils, puis le doubler", "🥷", [O(0.5, "Tu grimpes plus vite que lui. Il te félicite avec un sourire crispé.", { ambition: 4, honnete: -2, perf: 12, rel: { mentor: -15 }, exp: 1 }), O(0.5, "Il l'apprend et te ferme son carnet d'adresses.", { honnete: -2, perf: -5, repute: -3, rel: { mentor: -25 } })], { risk: 1 }),
    D("Remercier et suivre ta propre route", "🚶", "Chacun son chemin, on garde le contact.", { courage: 2, prudent: 1 }),
  ],
});

ev("creation_boite_idee", {
  ages: [21, 45], tags: ["argent", "travail"], ic: "💡🏭", w: 4, need: { money: [2000, null] },
  t: "Une idée te trotte dans la tête depuis des semaines. Un produit que personne ne vend encore, mais que tout le monde voudrait. Il faudrait seulement oser, et trouver quelques milliers d'euros.",
  c: [
    C("Monter l'entreprise", "🏭", [O(0.25, "Les premiers clients arrivent, puis les journalistes. La boîte décolle !", { ambition: 5, repute: 6, item: { kind: "entreprise", name: "Ta jeune entreprise", value: 60000 }, bonheur: 5 }), O(0.45, "Ça tient trois ans en rampant, puis ça s'arrête. Tu as appris plus qu'en dix ans de bureau.", { ambition: 3, intel: 2, argent: -5000, bonheur: -2 }), O(0.3, "Le produit fait flop. La dette, elle, reste.", { dette: 6000, bonheur: -4, prudent: 2 })], { cost: 2000, risk: 2 }),
    D("Chercher des investisseurs d'abord", "💼", "Dix rendez-vous, onze PowerPoint. Quelqu'un finit par dire oui.", { ambition: 2, charme: 2, argent: 800 }),
    D("Garder l'idée dans un tiroir", "🗄️", "Elle y dormira comme une belle au bois dormant.", { prudent: 2, bonheur: -1 }),
  ],
});

ev("amie_demande_service", {
  ages: [20, 60], tags: ["social"], ic: "🙏🤝", w: 5, who: { ami: "friend" }, roll: { somme: [200, 2500, 100] },
  t: "$ami t'appelle, la voix serrée, il lui manque $somme pour boucler le mois. Il jure de te rendre l'argent rapidement.",
  c: [
    C("Lui prêter l'argent", "💸", [O(0.65, "Il rembourse, avec un gâteau en prime. L'amitié sort grandie.", { argent: 0, bonte: 3, rel: { ami: 12 } }), O(0.35, "L'argent ne revient jamais, et il évite tes appels.", { argent: (p, x) => -x.vals.somme, rel: { ami: -15 }, bonheur: -2 })], { cost: 200 }),
    D("Lui donner un peu, sans attendre", "🎁", "Tu offres une petite partie, sans rien exiger. Ça fait chaud au cœur.", { argent: -150, bonte: 3, rel: { ami: 8 } }),
    D("Refuser gentiment", "🙅", "Tu invoques tes propres dépenses. Il comprend, ou fait semblant.", { prudent: 2, rel: { ami: -6 } }),
  ],
});

ev("concert_foule_vedette", {
  ages: [18, 40], tags: ["loufoque"], ic: "🎤🌟", w: 3,
  t: "Dans une salle de concert bondée, la chanteuse vedette te désigne du doigt et t'invite sur scène pour chanter avec elle. Tu ne connais que le refrain, et mal.",
  c: [
    C("Monter sur scène", "🎶", [O(0.5, "Le public hurle de joie. Ta vidéo tourne partout pendant des semaines.", { repute: 8, charme: 3, courage: 4, bonheur: 6, argent: 300 }), O(0.5, "Tu chantes faux, mais avec tant de cœur que la salle te pardonne. Presque.", { repute: -2, courage: 5, bonheur: 3 })], { risk: 1 }),
    D("Te cacher derrière un voisin", "🫣", "Tu échappes à la gloire, et à la honte.", { prudent: 2, bonheur: 0 }),
  ],
});

ev("cheque_perdu_chance", {
  ages: [18, 80], tags: ["loufoque", "argent"], ic: "🍀💶", w: 3, roll: { somme: [200, 5000, 100] },
  t: "Dans la poche d'un vieux manteau acheté en friperie, tu trouves une enveloppe contenant $somme en billets. Aucun nom, aucune adresse.",
  c: [
    D("Garder l'argent", "🤑", "Finalement, la fripe valait plus cher que prévu.", { argent: (p, x) => x.vals.somme, honnete: -2, bonheur: 3 }),
    C("Tenter de retrouver le propriétaire", "🔎", [O(0.5, "Une vieille dame sanglote de joie et t'offre une récompense.", { argent: (p, x) => x.vals.somme / 4, honnete: 4, bonte: 3, bonheur: 5 }), O(0.5, "Personne ne se manifeste. Tu fais un don à un refuge.", { honnete: 4, bonte: 4, bonheur: 3, repute: 2 })]),
    D("Déposer tout à la police", "👮", "Le commissariat est impressionné. Tu repars avec un sourire, et un tampon.", { honnete: 5, repute: 2 }),
  ],
});

ev("sport_equipe_adulte", {
  ages: [20, 45], tags: ["sport"], ic: "⚽🍻", w: 5, who: { ami: "friend" },
  t: "Un club amateur de $ville cherche des joueurs pour un tournoi. Les entraînements sont le mercredi soir, la troisième mi-temps est la meilleure partie du sport.",
  c: [
    D("Rejoindre l'équipe", "🏉", "Tu retrouves des muscles que tu avais oubliés et des amis que tu ne soupçonnais pas.", { sport: 5, sociable: 3, bonheur: 4, sante: 2 }),
    C("Devenir capitaine", "🧢", [O(0.5, "Ton discours galvanise l'équipe. Vous gagnez le tournoi !", { sport: 3, repute: 5, bonheur: 6, charme: 2 }), O(0.5, "Vous perdez tous les matchs, mais dans la bonne humeur.", { bonheur: 3, sociable: 2 })]),
    D("Décliner, le canapé t'appelle", "🛋️", "Une série, un plaid, un thé. Le sport, c'est pour demain.", { sport: -2, bonheur: 1 }),
  ],
});

ev("soiree_pyjama_ami_retrouve", {
  ages: [22, 50], tags: ["social"], ic: "📞🥂", w: 4, who: { ami: "friend" },
  t: "Un ancien camarade d'école, $ami, te recontacte après dix ans de silence. Au téléphone, vous riez comme avant.",
  c: [
    D("Organiser des retrouvailles", "🥂", "Une soirée de souvenirs fous, de photos jaunies et de promesses de se revoir.", { sociable: 4, bonheur: 6, rel: { ami: 14 } }),
    D("Rester en contact par messages", "💬", "On échange quelques mèmes, c'est déjà ça.", { bonheur: 2, rel: { ami: 4 } }),
    D("Laisser filer", "🕊️", "Les chemins se sont séparés, c'est la vie.", { rel: { ami: -5 } }),
  ],
});

ev("demenagement_ville", {
  ages: [21, 45], tags: ["logement"], ic: "📦🚚", w: 4,
  t: "Une opportunité t'attire dans une autre ville, $ville. Nouveau décor, nouvelles têtes, loyers peut-être différents.",
  c: [
    C("Tout plaquer et déménager", "🚚", [O(0.6, "Une nouvelle vie ! Tu te fais de nouveaux amis et des habitudes fraîches.", { city: true, courage: 4, bonheur: 5, argent: -1200 }), O(0.4, "Tu regrettes tes anciens repères. L'herbe n'est pas plus verte, mais le pain est meilleur.", { city: true, courage: 3, bonheur: -1, argent: -1200 })], { cost: 1200 }),
    D("Rester là où tu es", "🏡", "Tu connais ton boulanger, c'est déjà une fortune.", { prudent: 3, bonheur: 1 }),
  ],
});

ev("tenter_concours", {
  ages: [21, 40], tags: ["travail"], ic: "📝🏛️", w: 3, need: { edu: 3, nojob: true },
  t: "Un concours de la fonction publique ouvre ses inscriptions. Les places sont rares, les épreuves longues, la sécurité de l'emploi garantie.",
  c: [
    C("Le préparer sérieusement", "📚", [O(0.35, "Reçu{|e} ! Un poste stable et une pile de papiers à tamponner.", { intel: 3, ambition: 2, job: "public:0", bonheur: 4 }), O(0.65, "Tu échoues de peu. Tu retentes l'an prochain.", { intel: 2, bonheur: -2 })]),
    D("Passer ton chemin", "🚶", "Le bureau et les tampons, ce n'est pas pour toi.", { creatif: 1 }),
  ],
});

ev("colis_mysterieux", {
  ages: [18, 80], tags: ["loufoque"], ic: "📦❓", w: 4, roll: { fou: "fous" },
  t: "Un colis étrange arrive à ta porte, sans expéditeur. À l'intérieur, $fou, avec une notice illisible.",
  c: [
    D("L'adopter", "🤗", "Il devient ta mascotte. Les voisins ne comprennent pas, mais t'envient.", { creatif: 3, bonheur: 5, repute: 1 }),
    C("Le revendre en ligne", "💰", [O(0.5, "Un collectionneur l'achète à prix d'or !", { argent: 1800, creatif: 2 }), O(0.5, "Personne n'en veut. Tu le gardes, en secret.", { bonheur: 1 })]),
    D("Le rapporter à la poste", "📮", "Le guichetier te regarde avec pitié.", { honnete: 2, prudent: 1 }),
  ],
});

ev("gala_invitation", {
  ages: [22, 60], tags: ["social"], ic: "🥂🎩", w: 3, need: { stat: { repute: [45, null] } },
  t: "On t'invite à un gala mondain. Smoking, robes, canapés minuscules. Les gens riches s'y regardent beaucoup, les gens utiles s'y parlent peu.",
  c: [
    C("Faire du réseau", "🤝", [O(0.55, "Tu repars avec trois cartes de visite et un contact précieux.", { ambition: 3, charme: 2, repute: 3, argent: 500 }), O(0.45, "Tu renverses du champagne sur un sénateur. Le buffet te console.", { repute: -3, bonheur: 1 })]),
    D("Te régaler du buffet", "🍤", "Tu goûtes à tout. Vraiment à tout.", { bonheur: 4, sante: -1 }),
    D("Partir avant le discours", "🚪", "Un taxi, un pyjama, un canapé.", { prudent: 1, bonheur: 1 }),
  ],
});

ev("reseau_amis_voyage", {
  ages: [22, 40], tags: ["social", "voyage"], ic: "🚐🏕️", w: 4, who: { ami: "friend", copain: "bestfriend" },
  t: "Avec $ami et $copain, vous planifiez un road trip. Un van déglingué, une carte routière et aucun plan précis.",
  c: [
    C("Partir sans réserver", "🚐", [O(0.6, "Les paysages, les rires, les pannes... un été magique.", { bonheur: 8, sociable: 3, rel: { ami: 8, copain: 8 }, argent: -700 }), O(0.4, "Le van tombe en panne en pleine campagne. Vous dormez chez un fermier qui devient un ami.", { bonheur: 5, courage: 2, argent: -900, rel: { ami: 6 } })], { cost: 700 }),
    D("Réserver chaque étape", "📆", "Rien ne dérape, rien ne surprend non plus. C'est agréable.", { prudent: 3, bonheur: 4, argent: -600 }),
    D("Rester à la maison", "🏠", "Le road trip se fait sans toi. Les photos te piquent un peu.", { bonheur: -2, rel: { ami: -4 } }),
  ],
});

flash("Tu célèbres tes 20 ans avec un gâteau écrasé et des amis fidèles.", { bonheur: 2 }, { ages: [20, 20] });
flash("Un ancien camarade devient célèbre. Tu envisages d'envoyer un message pour dire « je le connaissais ».", { bonheur: 1 }, { ages: [20, 35] });
flash("Les prix de l'immobilier ont encore grimpé dans ton quartier.", {}, { ages: [20, 40] });
flash("Ton premier cheveu blanc fait son apparition. Tu le gardes en souvenir.", { bonheur: -1 }, { ages: [26, 32] });
flash("Un voisin organise la fête des voisins. Tu te sers trois fois de gâteau.", { sociable: 1, bonheur: 2 }, { ages: [20, 50] });
flash("Tu gagnes un panier garni au tirage de la kermesse.", { bonheur: 2 }, { ages: [18, 60] });
flash("Un pigeon s'installe sur ton balcon. Il paie son loyer en roucoulades.", { bonheur: 1 }, { ages: [20, 70] });
}
