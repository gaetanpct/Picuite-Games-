// ============================================================
// RICHISSIME DESTINY — Les âges de la vie, et les réactions à ce qui vient d'arriver
// Deux familles de choix de vie.
//  1. Des choix serrés sur une tranche d'âge réelle (lycée, études, installation, milieu de vie, seconde moitié, retraite),
//     pour que chaque âge ait ses propres préoccupations au lieu de piocher dans les mêmes grands classiques.
//  2. Des choix qui réagissent à un événement fort des dernières années (licenciement, divorce, deuil, ruine, naissance, promotion,
//     maladie, gros gain, scandale, sortie de prison...). Ils portent react: [...], et life.js les glisse dans la liste pendant deux ans.
// Tous les textes évitent les deux-points.
// ============================================================
const { reg, out, tier, net, kidsCount } = require("../lifekit");
const LG = require("../ledger");

// conditions de base, nostudy: false retire la règle qui exclut les étudiants
const A = (min, max, extra) => { const n = Object.assign({ ages: [min, max], noprison: true, nostudy: true }, extra || {}); Object.keys(n).forEach((k) => { if (n[k] === false && k === "nostudy") delete n[k]; }); return n; };
const kidIn = (p, a, b) => p.npcs.some((n) => n.alive && n.kind === "child" && n.age >= a && n.age <= b);
const onRecent = (kinds, years) => (p) => kinds.some((k) => LG.recent(p, k, years === undefined ? 3 : years));
const rich = (p) => tier(p) >= 3;

// ============================================================
// LYCÉE, 15 à 17 ans
// ============================================================
reg({ id: "ado_job_ete", grp: "ado", l: "Trouver un job d'été", ic: "🧢", d: "Un camping, un supermarché, une plage. Six semaines de travail et une première fiche de paie.",
  need: A(15, 17), cool: 3, w: 5,
  outs: [
    out(0.6, "Tu enchaînes les journées sans te plaindre. Tu gagnes ton premier vrai salaire et tu apprends à parler à des inconnus.", { argent: 900, courage: 2, sociable: 2, bonheur: 3 }, true),
    out(0.3, "Le patron est dur, les clients aussi. Tu tiens jusqu'au bout et tu comprends pourquoi on respecte ceux qui bossent.", { argent: 700, sante: -1, courage: 3 }),
    out(0.1, "Un collègue te donne les pires horaires et tu craques une semaine avant la fin. Le chèque est maigre.", { argent: 250, bonheur: -3 }),
  ] });
reg({ id: "ado_orientation", grp: "ado", l: "Aller au salon de l'orientation", ic: "🧭", d: "Des stands, des brochures, des anciens qui racontent leur métier. L'avenir n'a jamais semblé aussi large.",
  need: A(15, 17), cool: 3, w: 5,
  outs: [
    out(0.6, "Un ingénieur te parle de son métier avec des yeux qui brillent. Tu sors du salon avec trois idées nettes.", { intel: 1, bonheur: 3, notes: 2 }, true),
    out(0.4, "Tu repars avec un sac de prospectus et plus de doutes qu'en entrant. Ce n'est pas rien, un doute honnête.", { bonheur: 1 }),
  ] });
reg({ id: "ado_vacances_amis", grp: "ado", l: "Partir en vacances avec les copains, sans les parents", ic: "🏕️", d: "Un camping, une tente à plusieurs, des pâtes tous les soirs. Le goût de l'autonomie.",
  need: A(16, 17), cost: 300, cool: 4, w: 5, fit: (p) => (p.traits.sociable >= 45 ? 1.4 : 0.8),
  outs: [
    out(0.65, "Une semaine de rires, de baignades, de nuits blanches et de souvenirs qu'on se racontera dans trente ans.", { bonheur: 7, sociable: 3, courage: 2 }, true),
    out(0.25, "Tout le monde se dispute pour un détail sur le trajet du retour. Vous vous réconciliez à la rentrée.", { bonheur: 2, sociable: 1, rel: { ami: 3 } }),
    out(0.1, "Un vol de portefeuille, une nuit au poste de police. Les parents n'en sauront rien, du moins le crois-tu.", { argent: -150, bonheur: -3, honnete: 1 }),
  ] });
reg({ id: "ado_stage_decouverte", grp: "ado", l: "Faire un stage de découverte chez un professionnel", ic: "🧰", d: "Une semaine dans un atelier, un cabinet ou un bureau. On te présente le café, puis le métier.",
  need: A(15, 17), cool: 3, w: 4,
  outs: [
    out(0.55, "Tu observes, tu poses des questions, on te confie même une petite tâche. Tu repars avec une idée claire de ce que tu veux ou ne veux pas.", { intel: 1, sociable: 1, bonheur: 3, notes: 1 }, true),
    out(0.45, "Tu passes la semaine à photocopier. Mais tu as vu comment tourne un bureau, c'est déjà quelque chose.", { bonheur: -1, intel: 1 }),
  ] });

// ============================================================
// ÉTUDES ET PREMIERS PAS, 18 à 25 ans
// ============================================================
reg({ id: "jeune_premier_chez_soi", grp: "jeunesse", l: "Quitter le nid et prendre ton premier appartement", ic: "🔑", d: "Un petit studio, un loyer qui monte à chaque visite et un frigo vide. La liberté a un prix.",
  need: A(18, 25, { nostudy: false }), cost: 900, cool: 5, w: 5, fit: (p) => (p.home ? 0.4 : 1),
  outs: [
    out(0.6, "Tu signes un bail minuscule et tu te sens chez toi dès la première nuit. Il faudra gérer les courses, le ménage et les factures, mais c'est à toi.", { bonheur: 5, courage: 2, honnete: 0 }, true),
    out(0.3, "Tu trouves enfin un studio, mais bruyant et mal isolé. Les premiers mois sont rudes, tu t'endurcis.", { bonheur: 1, courage: 2, sante: -1 }),
    out(0.1, "Le propriétaire te réclame des charges que tu ne savais pas devoir. Une leçon coûteuse.", { argent: -500, bonheur: -2 }),
  ] });
reg({ id: "jeune_cesure", grp: "jeunesse", l: "Prendre une année de césure à l'étranger", ic: "✈️", d: "Un stage, un volontariat ou simplement un billet aller. Un an pour te trouver loin de tout ce que tu connais.",
  need: A(19, 25, { nostudy: false }), cost: 2400, cool: 6, w: 3,
  outs: [
    out(0.6, "Tu apprends une langue, tu rencontres des gens du monde entier et tu reviens changé(e), plus sûr(e) de toi.", { intel: 2, sociable: 3, courage: 3, bonheur: 6 }, true),
    out(0.3, "L'année est moins glorieuse que prévu. Tu travailles dans un bar pour payer le loyer, mais les rencontres valent le détour.", { sociable: 2, courage: 2, bonheur: 2 }),
    out(0.1, "Le mal du pays te cueille au bout de trois mois. Tu rentres plus tôt, un peu honteux(se).", { argent: -600, bonheur: -3 }),
  ] });
reg({ id: "jeune_job_etudiant", grp: "jeunesse", l: "Prendre un job étudiant du soir", ic: "🍕", d: "Livreur, serveur, caissier. Les soirées sont courtes mais le compte en banque respire.",
  need: A(18, 25, { nostudy: false }), cool: 3, w: 6, fit: (p) => (p.cash < 3000 ? 1.8 : 0.9),
  outs: [
    out(0.6, "Tu enchaînes les cours et les services. Fatigué(e) mais indépendant(e), tu apprends à gérer ton temps à la minute.", { argent: 2400, sante: -2, courage: 2, bonheur: 1 }, true),
    out(0.3, "Les horaires tardifs ruinent tes révisions. Tes notes en prennent un coup et tu tiens quand même.", { argent: 2000, notes: -3, sante: -2 }),
    out(0.1, "Un patron indélicat te paie en retard. Tu apprends à lire un contrat de travail à la dure.", { argent: 800, bonheur: -2, intel: 1 }),
  ] });
reg({ id: "jeune_festival", grp: "jeunesse", l: "Faire les festivals d'été avec la bande", ic: "🎪", d: "Des tentes, des concerts, de la boue et des amis qui chantent faux. L'été à plein volume.",
  need: A(18, 28), cost: 450, cool: 3, w: 5, fit: (p) => (p.traits.sociable >= 45 ? 1.3 : 0.9),
  outs: [
    out(0.65, "Trois jours de musique, de chaleur et de fous rires. Tu en garderas un souvenir qui sent le soleil.", { bonheur: 7, sociable: 3, sante: -1 }, true),
    out(0.25, "Il pleut sans interruption et tu perds ton sac. Vous rentrez trempés, ravis quand même.", { bonheur: 3, argent: -80 }),
    out(0.1, "Un malaise te garde à l'infirmerie une journée entière. Plus d'eau, la prochaine fois.", { sante: -3, bonheur: -1 }),
  ] });
reg({ id: "jeune_concours", grp: "jeunesse", l: "Préparer un grand concours", ic: "📝", d: "Une année de fiches, de concours blancs et de nuits courtes pour une seule place.",
  need: A(19, 27, { nostudy: false }), cost: 600, cool: 5, w: 4, fit: (p) => (p.stats.intel >= 55 ? 1.5 : 0.6),
  outs: [
    out(0.4, "Tu es reçu(e). Les portes de l'administration, de l'école ou du corps convoité s'ouvrent devant toi.", { intel: 2, notes: 4, bonheur: 6, repute: 2 }, true),
    out(0.4, "Tu échoues de quelques points. Tu retentes l'an prochain, avec une année de plus dans les jambes.", { intel: 2, courage: 2, bonheur: -3 }),
    out(0.2, "Le stress te submerge le jour de l'épreuve. Tu rends une copie à moitié vide et tu mets des semaines à t'en remettre.", { bonheur: -6, sante: -2 }),
  ] });
reg({ id: "jeune_service_civique", grp: "jeunesse", l: "Faire un service civique", ic: "🤝", d: "Six à douze mois dans une association ou un service public. Peu payé, très humain.",
  need: A(18, 25), cool: 5, w: 4, fit: (p) => (p.traits.bonte >= 50 ? 1.5 : 0.8),
  outs: [
    out(0.7, "Tu t'occupes d'enfants, de personnes âgées ou de l'environnement. Tu apprends que ton travail compte, et c'est une vraie fierté.", { argent: 3500, bonte: 3, sociable: 2, bonheur: 5, repute: 2 }, true),
    out(0.3, "La structure est mal organisée et tu fais surtout du classement. Tu en gardes quelques belles rencontres.", { argent: 3500, sociable: 1, bonheur: 1 }),
  ] });
reg({ id: "jeune_sac_a_dos", grp: "voyage", l: "Voyager sac au dos pendant des mois", ic: "🎒", d: "Auberges de jeunesse, bus de nuit, un budget serré et le monde en face. Le voyage qui forme la jeunesse.",
  need: A(18, 27), cost: 2200, cool: 5, w: 4, fit: (p) => (p.traits.courage >= 45 ? 1.4 : 0.8),
  outs: [
    out(0.65, "Tu traverses des pays, tu dors chez l'habitant et tu rencontres des gens qui te marquent pour la vie.", { courage: 4, sociable: 3, intel: 1, bonheur: 8 }, true),
    out(0.25, "Une gastro, un bus raté, une nuit à la gare. Tu tiens, et tu rigoles dessus des années plus tard.", { sante: -2, courage: 3, bonheur: 3 }),
    out(0.1, "On te vole ton sac avec ton passeport. Quelques jours de galère à l'ambassade, puis le voyage reprend.", { argent: -500, bonheur: -2, courage: 2 }),
  ] });
reg({ id: "jeune_premier_vote", grp: "jeunesse", l: "Voter pour la première fois", ic: "🗳️", d: "Une carte d'électeur, un isoloir et l'impression que ta voix compte, un peu.",
  need: A(18, 21), cool: 6, w: 3,
  outs: [out(1, "Tu glisses ton bulletin dans l'urne avec une pointe de solennité. Tu as maintenant le droit de te plaindre, et surtout de t'impliquer.", { intel: 1, bonheur: 2, bonte: 1 })] });

// ============================================================
// INSTALLATION, 25 à 35 ans
// ============================================================
reg({ id: "adulte_temoin", grp: "social", l: "Être témoin au mariage d'un ami", ic: "💍", d: "Un discours à écrire, un enterrement de vie de garçon ou de jeune fille à organiser et une robe ou un costume à choisir.",
  need: A(25, 40), cost: 450, cool: 4, w: 4,
  outs: [
    out(0.7, "Ton discours fait rire et pleurer toute la salle. Tu danses jusqu'au bout de la nuit et tu repars avec des amis en plus.", { sociable: 3, bonheur: 5, creatif: 1 }, true),
    out(0.3, "Tu oublies la moitié de ton texte, mais tout le monde rit quand même. L'essentiel, c'était d'être là.", { sociable: 1, bonheur: 3, argent: -100 }),
  ] });
reg({ id: "adulte_cremaillere", grp: "social", l: "Pendre la crémaillère", ic: "🏠", d: "Toute la bande dans un salon trop petit, un buffet improvisé et quelqu'un qui renverse du vin sur le canapé neuf.",
  need: A(24, 45), cost: 280, cool: 4, w: 4, fit: (p) => (p.home ? 1.2 : 0.4),
  outs: [
    out(0.75, "Tout le monde repart tard, heureux. Ton appartement vient de se remplir de souvenirs.", { sociable: 3, bonheur: 5 }, true),
    out(0.25, "Les voisins sonnent à minuit et à deux heures. Tu t'excuses le lendemain avec des brioches.", { sociable: 1, bonheur: 2, argent: -60 }),
  ] });
reg({ id: "adulte_bilan_competences", grp: "carriere", l: "Faire un bilan de compétences", ic: "🔍", d: "Quelques séances avec un conseiller pour mettre à plat ce que tu sais faire et ce que tu veux vraiment faire.",
  need: A(27, 55, { job: true }), cost: 1400, cool: 6, w: 4,
  outs: [
    out(0.55, "Le bilan révèle des atouts que tu ne voyais pas. Tu repars avec un plan, des idées de formations et plus de confiance.", { intel: 2, bonheur: 4, pro: { skill: 4, net: 1 } }, true),
    out(0.45, "Le conseiller confirme ce que tu savais déjà. Tu y gagnes la preuve noir sur blanc que tu es au bon endroit.", { bonheur: 1, pro: { skill: 2 } }),
  ] });
reg({ id: "adulte_epargne_retraite", grp: "argent", l: "Ouvrir un plan d'épargne retraite", ic: "🏦", d: "Un petit versement chaque mois pour un toi plus âgé qui te dira merci. Ou pas, selon les marchés.",
  need: A(28, 55, { money: [2000, null] }), cost: 1200, cool: 8, w: 4, fit: (p) => (p.age >= 35 ? 1.3 : 0.9),
  outs: [
    out(0.7, "Le contrat est ouvert, les versements automatiques tournent. Dans trente ans, tu sourieras de cette sagesse précoce.", { argent: 300, bonheur: 2, prudent: 3 }, true),
    out(0.3, "Les frais de gestion rognent une partie des rendements. Tu y gagnes tout de même un coussin pour plus tard.", { prudent: 2 }),
  ] });
reg({ id: "adulte_noces", grp: "voyage", l: "Partir en voyage de noces ou en escapade à deux", ic: "🌴", d: "Une île, un hôtel face à la mer et plus aucun agenda. Le temps de retrouver ton ou ta partenaire.",
  need: A(25, 45, { fn: (p) => !!p.partner }), cost: 3200, cool: 5, w: 4,
  outs: [
    out(0.75, "Deux semaines sans écran ni réunion. Vous vous redécouvrez, et le retour vous semble moins gris.", { bonheur: 8, sante: 2, rel: { partner: 8 } }, true),
    out(0.25, "La météo est capricieuse, la chambre ressemble peu aux photos, mais vous riez de tout ça tous les deux.", { bonheur: 4, rel: { partner: 4 } }),
  ] });
reg({ id: "adulte_trente_ans", grp: "social", l: "Fêter tes trente ans", ic: "🎂", d: "Une fête à la maison ou une soirée à thème. Le cap d'une décennie, entouré des tiens.",
  need: A(29, 31), cost: 650, cool: 8, w: 6,
  outs: [
    out(0.8, "Tous tes amis sont là, la famille aussi. Les vieux souvenirs se mêlent aux projets et la soirée dure jusqu'au matin.", { bonheur: 7, sociable: 3 }, true),
    out(0.2, "La soirée est un peu triste, plusieurs absents. Tu te surprends à faire le bilan en regardant le gâteau.", { bonheur: 1, intel: 1 }),
  ] });
reg({ id: "adulte_expatriation", grp: "carriere", l: "Partir travailler à l'étranger", ic: "🌍", d: "Une proposition à Londres, Montréal ou Singapour. Un nouveau pays, un nouveau salaire, un nouveau toi.",
  need: A(26, 48, { job: true }), cost: 3500, cool: 8, w: 3, fit: (p) => (p.traits.courage >= 45 ? 1.3 : 0.7),
  outs: [
    out(0.55, "Tu t'adaptes plus vite que prévu. Le salaire est meilleur, ton CV brille et tu parles désormais deux langues au quotidien.", { argent: 4000, intel: 2, courage: 3, bonheur: 4, pro: { skill: 3, net: 4, rep: 2 } }, true),
    out(0.3, "Les débuts sont durs, la famille manque, les démarches s'accumulent. Tu tiens et tu t'y fais, doucement.", { courage: 3, bonheur: -1, pro: { skill: 2, net: 2 } }),
    out(0.15, "Le poste n'est pas ce qu'on t'avait promis. Tu rentres au bout d'un an, un peu déçu(e).", { argent: -1500, bonheur: -3, pro: { rep: -1 } }),
  ] });

// ============================================================
// MILIEU DE VIE, 35 à 50 ans
// ============================================================
reg({ id: "mid_crise_quarantaine", grp: "calme", l: "Traverser la crise de la quarantaine", ic: "🌓", d: "Tout va bien, sur le papier. Et pourtant, un matin, tu te demandes si c'est vraiment ce que tu voulais.",
  need: A(39, 49), cool: 6, w: 5,
  outs: [
    out(0.4, "Tu en parles à des proches, tu prends du recul. Ta vie ne change pas tant que ça, mais tu la regardes différemment.", { bonheur: 4, intel: 2, sociable: 1 }, true),
    out(0.35, "Tu t'offres une moto, un tatouage ou une escapade. Une dose de folie qui te rappelle que tu es vivant(e).", { argent: -1800, bonheur: 5, courage: 2, charme: 1 }),
    out(0.25, "Tu ressasses en silence et l'humeur s'assombrit. Les semaines passent, la lumière revient par petites touches.", { bonheur: -4, sante: -1 }),
  ] });
reg({ id: "mid_ado_crise", grp: "famille", l: "Tenir bon face à un adolescent en pleine crise", ic: "🌩️", d: "Les portes qui claquent, les notes qui plongent et les silences au dîner. Il ou elle te teste, et c'est normal.",
  need: A(32, 60, { fn: (p) => kidIn(p, 12, 17) }), cool: 4, w: 6,
  outs: [
    out(0.5, "Tu écoutes sans juger et tu poses des limites tranquilles. La tempête passe et la confiance revient.", { bonheur: 3, sociable: 1, bonte: 1 }, true),
    out(0.35, "Les tensions durent des mois. Vous vous réconciliez à la veille d'un grand départ.", { bonheur: -2, sante: -1, rel: { enfant: 4 } }),
    out(0.15, "Une fugue d'une nuit te glace le sang. Tout se termine bien, et vous parlez enfin vraiment.", { bonheur: -4, sante: -2, bonte: 1 }),
  ] });
reg({ id: "mid_parent_residence", grp: "famille", l: "Trouver une résidence pour un parent qui ne peut plus vivre seul", ic: "🏡", d: "Un parent qui oublie, qui tombe, qui refuse d'abord. Choisir sans trahir est l'une des décisions les plus dures.",
  need: A(40, 70, { fn: (p) => p.npcs.some((n) => n.alive && (n.kind === "mere" || n.kind === "pere") && n.age >= 74) }), cost: 2600, cool: 5, w: 5,
  outs: [
    out(0.55, "Vous visitez ensemble plusieurs maisons. Il ou elle choisit une résidence lumineuse et s'y fait des amis.", { bonheur: 3, bonte: 2, rel: { parent: 8 } }, true),
    out(0.3, "La transition est dure et les larmes coulent. Quelques mois plus tard, la routine s'installe.", { bonheur: -2, bonte: 1, rel: { parent: 4 } }),
    out(0.15, "Un désaccord avec la fratrie sur les frais te laisse un goût amer.", { bonheur: -4, argent: -1200 }),
  ] });
reg({ id: "mid_reunion_promo", grp: "social", l: "Retrouver tes anciens camarades de promo", ic: "🎓", d: "Vingt ans après, la salle est pleine de cheveux gris et de souvenirs. Chacun joue son personnage.",
  need: A(36, 55), cost: 120, cool: 8, w: 4,
  outs: [
    out(0.55, "Les vieilles blagues reviennent comme au premier jour. Tu repars avec trois numéros et le sentiment d'avoir gardé tes racines.", { sociable: 3, bonheur: 5, pro: { net: 3 } }, true),
    out(0.3, "Chacun parle de sa réussite, tu t'éclipses un peu tôt. Tu n'y retourneras pas de sitôt.", { bonheur: -1 }),
    out(0.15, "Tu y retrouves un ancien amour de jeunesse. Un café, une longue conversation, des regrets et des promesses.", { bonheur: 2, charme: 1 }),
  ] });
reg({ id: "mid_maison_construire", grp: "argent", l: "Faire construire la maison de tes rêves", ic: "🏗️", d: "Des plans, un terrain, un architecte et des mois de chantier. Une maison qui te ressemble.",
  need: A(32, 55, { net: [150000, null] }), cost: 60000, cool: 10, w: 2, fit: (p) => (rich(p) ? 1.2 : 0.5),
  outs: [
    out(0.55, "Les travaux se passent sans trop de retard. Tu emménages dans une maison lumineuse et le jardin est déjà là.", { bonheur: 8, sante: 1, item: { kind: "immo", name: "Ta maison construite sur mesure", value: 110000 } }, true),
    out(0.35, "Les surcoûts s'accumulent, la livraison prend six mois de plus. Le résultat finit par plaire.", { bonheur: 3, argent: -9000, item: { kind: "immo", name: "Ta maison construite sur mesure", value: 100000 } }),
    out(0.1, "Un artisan disparaît avec l'acompte. Il faut tout recommencer avec un autre.", { bonheur: -5, argent: -15000 }),
  ] });
reg({ id: "mid_sabbatique", grp: "carriere", l: "Prendre un congé sabbatique", ic: "🌅", d: "Six mois pour respirer, voyager, écrire ou ne rien faire. Un luxe de moins en moins rare.",
  need: A(35, 56, { job: true, money: [4000, null] }), cost: 3000, cool: 9, w: 3, fit: (p) => (p.stats.bonheur < 55 ? 1.6 : 0.8),
  outs: [
    out(0.65, "Tu reviens reposé(e), plein(e) d'idées. Ta tête est neuve et ton équipe te trouve nettement plus détendu(e).", { bonheur: 8, sante: 4, creatif: 2, pro: { skill: 2, rep: 1 } }, true),
    out(0.25, "Tu tournes en rond le premier mois, puis l'envie revient. À la reprise, tu es un peu rouillé(e) mais bien dans ta peau.", { bonheur: 4, pro: { skill: -1 } }),
    out(0.1, "Ton poste a été réorganisé pendant ton absence. Tu retrouves un rôle moins intéressant.", { bonheur: -2, pro: { rep: -2, net: -1 } }),
  ] });
reg({ id: "mid_mentor", grp: "carriere", l: "Devenir le mentor d'un jeune", ic: "🧑‍🏫", d: "Un stagiaire, un neveu, un jeune de l'association. Tu lui offres ce que personne ne t'a offert.",
  need: A(36, 65, { job: true }), cool: 5, w: 4, fit: (p) => (p.traits.bonte >= 50 ? 1.4 : 0.9),
  outs: [
    out(0.7, "Votre échange hebdomadaire devient un rendez-vous. Tu lui transmets des gestes, des erreurs à éviter et une confiance rare.", { bonte: 3, bonheur: 5, repute: 2, pro: { rep: 3, net: 2 } }, true),
    out(0.3, "Le jeune ne suit pas tes conseils et fait ses propres erreurs. Tu te dis que c'est le prix de la liberté.", { bonheur: 1, pro: { rep: 1 } }),
  ] });
reg({ id: "mid_burnout", grp: "sante", l: "Se protéger du burn-out", ic: "🕯️", d: "Les nuits blanches, l'irritabilité, les réunions à répétition. Ton corps t'envoie des signaux, tu peux les écouter.",
  need: A(30, 58, { job: true }), cool: 4, w: 4, fit: (p) => (p.stats.bonheur < 55 || p.stats.sante < 60 ? 2.2 : 0.7),
  outs: [
    out(0.6, "Tu poses des limites claires, tu déconnectes le soir et tu parles à ton manager. Tu respires de nouveau.", { sante: 5, bonheur: 5, prudent: 2 }, true),
    out(0.25, "Tu tiens encore quelques mois sans rien changer, puis tu t'effondres un matin. Un arrêt de six semaines te sauve.", { sante: -3, bonheur: -2 }),
    out(0.15, "Tu ignores les signaux. Un malaise te cloue à l'hôpital et ton médecin te lit le règlement.", { sante: -6, bonheur: -4 }),
  ] });

// ============================================================
// SECONDE MOITIÉ DE VIE, 50 à 65 ans
// ============================================================
reg({ id: "sen_nid_vide", grp: "famille", l: "Voir ton dernier enfant quitter la maison", ic: "📦", d: "La chambre se vide, les repas se réduisent, la maison résonne. Un chapitre se ferme et un autre commence.",
  need: A(44, 64, { fn: (p) => kidIn(p, 18, 27) }), cool: 6, w: 6,
  outs: [
    out(0.55, "Tu retrouves du temps pour ton couple ou pour toi. La maison est calme mais pas triste.", { bonheur: 3, sante: 1, rel: { child: 4 } }, true),
    out(0.35, "Les premiers soirs sont durs, les messages se multiplient. Peu à peu, tu apprends à aimer à distance.", { bonheur: -1, bonte: 1 }),
    out(0.1, "L'enfant revient trois semaines plus tard, déçu(e) de l'indépendance. Le nid n'était pas tout à fait vide.", { bonheur: 2, argent: -300 }),
  ] });
reg({ id: "sen_grands_parents", grp: "famille", l: "Devenir grand-parent", ic: "🍼", d: "Un nouveau-né dans les bras, des yeux qui ressemblent aux tiens. La famille s'agrandit.",
  need: A(48, 80, { fn: (p) => kidIn(p, 24, 55) && !p.flags.grand_parent }), cool: 12, w: 5,
  outs: [
    out(1, "Tu tiens ton premier petit-enfant contre toi. Le temps s'arrête, ton cœur se serre, et la vie se dessine un peu plus longue.", { bonheur: 9, bonte: 2, flag: ["grand_parent"] }, true),
  ] });
reg({ id: "sen_retraite_conseil", grp: "argent", l: "Préparer ta retraite avec un conseiller", ic: "📊", d: "Un rendez-vous pour faire le point sur tes trimestres, tes placements et le niveau de vie qui t'attend.",
  need: A(52, 65), cool: 6, w: 5, cost: 300,
  outs: [
    out(0.65, "Le conseiller te montre quelques ajustements simples. Tu sors rassuré(e), avec un plan sur dix ans.", { prudent: 3, bonheur: 3, argent: 800 }, true),
    out(0.35, "Les chiffres sont décevants. Tu repenses à la durée de ta carrière et à ce que tu pourrais mettre de côté.", { prudent: 2, bonheur: -2 }),
  ] });
reg({ id: "sen_passer_la_main", grp: "carriere", l: "Passer la main dans ton entreprise", ic: "🔁", d: "Un successeur à choisir, des clés à transmettre et une identité à repenser. Savoir partir fait partie du métier.",
  need: A(55, 75, { fn: (p) => p.assets.some((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire && a.value >= 30000) }), cool: 8, w: 4,
  outs: [
    out(0.55, "Tu formes ton successeur pendant un an et la transition est douce. L'entreprise continue de grandir sans toi.", { bonheur: 5, repute: 3, argent: 15000 }, true),
    out(0.3, "Le successeur change tout trop vite. Tu supportes mal de voir ton œuvre se transformer.", { bonheur: -3, repute: 1 }),
    out(0.15, "La transmission échoue, les clients partent. Tu dois reprendre les rênes quelques années.", { bonheur: -4, argent: -10000 }),
  ] });
reg({ id: "sen_passion_osee", grp: "loisir", l: "Te lancer dans la passion que tu n'avais jamais osée", ic: "🌟", d: "Le piano, la peinture, le théâtre, la voile. Tu y pensais depuis quarante ans, il est temps.",
  need: A(50, 78), cost: 700, cool: 5, w: 5,
  outs: [
    out(0.7, "Tu t'y mets avec le sérieux de ceux qui commencent tard. Tu progresses vite et tu rencontres des gens formidables.", { creatif: 3, bonheur: 6, sociable: 2 }, true),
    out(0.3, "Les débuts sont ingrats et les mains ne suivent pas. Tu persévères, avec humour.", { creatif: 1, bonheur: 2 }),
  ] });
reg({ id: "sen_grand_voyage", grp: "voyage", l: "Offrir le grand voyage que tu t'étais promis", ic: "🗺️", d: "Trois semaines au Japon, un tour d'Amérique du Sud ou une croisière autour du monde. Le rêve d'une vie.",
  need: A(50, 78, { money: [8000, null] }), cost: 9000, cool: 8, w: 3, fit: (p) => (rich(p) ? 1.3 : 0.7),
  outs: [
    out(0.75, "Chaque escale est un cadeau. Tu reviens avec mille photos, cent histoires et un regard plus large sur la vie.", { bonheur: 9, sante: 1, intel: 1, sociable: 2 }, true),
    out(0.25, "Un souci de santé gâche une partie du voyage. Tu en gardes malgré tout de très beaux moments.", { bonheur: 3, sante: -2 }),
  ] });

// ============================================================
// RETRAITE ET GRAND ÂGE, 62 ans et plus
// ============================================================
reg({ id: "ret_nouveau_rythme", grp: "calme", l: "Réinventer tes journées de retraité(e)", ic: "🕰️", d: "Plus de réveil, plus de réunion. Tout ce temps libre peut devenir un cadeau ou un vide.",
  need: A(60, 80, { retired: true }), cool: 4, w: 5,
  outs: [
    out(0.65, "Tu installes une routine douce, entre marche, lecture, jardin et amis. Tu te demandes comment tu trouvais le temps de travailler.", { bonheur: 6, sante: 2 }, true),
    out(0.35, "Les premières semaines sont étranges, le téléphone reste muet. Tu finis par t'inscrire à deux associations.", { bonheur: 1, sociable: 1 }),
  ] });
reg({ id: "ret_petits_enfants", grp: "famille", l: "Garder les petits-enfants pendant les vacances", ic: "🧸", d: "Des cris de joie, des gâteaux brûlés, des histoires du soir. Une maison pleine de vie.",
  need: A(55, 85, { fn: (p) => !!p.flags.grand_parent }), cool: 3, w: 5,
  outs: [
    out(0.75, "Tu leur apprends à pêcher, à planter des tomates et à jouer aux cartes. Ils repartent, tu es épuisé(e) et ravi(e).", { bonheur: 7, sante: -1, bonte: 1 }, true),
    out(0.25, "L'un d'eux fait une bêtise qui coûte cher. Tu en ris plus tard, un peu moins sur le coup.", { bonheur: 3, argent: -200, sante: -1 }),
  ] });
reg({ id: "ret_universite_temps_libre", grp: "culture", l: "S'inscrire à l'université du temps libre", ic: "📚", d: "Histoire de l'art, astronomie, philosophie. Des cours le matin avec des camarades de ton âge et des profs passionnés.",
  need: A(60, 95), cost: 240, cool: 4, w: 4,
  outs: [
    out(0.75, "Tu retrouves le plaisir d'apprendre sans note ni diplôme. Tes camarades deviennent des amis fidèles.", { intel: 2, sociable: 3, bonheur: 5 }, true),
    out(0.25, "Les cours sont trop denses pour toi. Tu changes d'atelier et tu y trouves ton compte.", { bonheur: 2, intel: 1 }),
  ] });
reg({ id: "ret_donation", grp: "argent", l: "Transmettre ton patrimoine de ton vivant", ic: "🎁", d: "Une donation aux enfants, un legs à une association. Mieux vaut le décider tant que tu peux le faire.",
  need: A(62, 95, { net: [120000, null] }), cool: 8, w: 3,
  outs: [
    out(0.7, "Tu règles tout avec un notaire, sans cris ni conflits. Ta famille te remercie et tes dernières années seront paisibles.", { bonheur: 5, bonte: 2, argent: -20000 }, true),
    out(0.3, "Les enfants se disputent sur la part de chacun. Tu rediscutes, tu arbitres, la sagesse l'emporte enfin.", { bonheur: -2, argent: -20000, bonte: 1 }),
  ] });
reg({ id: "ret_demenager_mer", grp: "calme", l: "Déménager près de la mer ou près des enfants", ic: "🌊", d: "Une petite maison, un horizon dégagé ou des visites plus faciles. Une dernière étape à toi.",
  need: A(62, 88, { retired: true }), cost: 4000, cool: 9, w: 3,
  outs: [
    out(0.7, "Tu t'installes dans un quartier tranquille où l'on te salue. Le matin, tu respires mieux et les enfants passent plus souvent.", { bonheur: 6, sante: 2 }, true),
    out(0.3, "Tu regrettes ton ancien quartier, ses commerçants et ses amis. Tu apprends à t'attacher de nouveau.", { bonheur: -1, sociable: 1 }),
  ] });
reg({ id: "ret_jardin_partage", grp: "loisir", l: "Cultiver un jardin partagé", ic: "🥕", d: "Quelques mètres de terre, des voisins qui échangent des graines et des légumes qui n'ont pas le goût du supermarché.",
  need: A(60, 100), cost: 80, cool: 3, w: 4,
  outs: [
    out(0.75, "Tu récoltes des tomates, des courges et des amis. Le jardin devient ton lieu préféré.", { sante: 3, sociable: 2, bonheur: 5 }, true),
    out(0.25, "Les limaces gagnent la bataille de cette année. Tu reviens à la charge au printemps.", { bonheur: 1, sante: 1 }),
  ] });

// ============================================================
// RÉACTIONS, après un licenciement
// ============================================================
reg({ id: "react_licenciement_bilan", grp: "rebond", react: ["licenciement"], l: "Prendre trois mois pour décider de la suite", ic: "🧭", d: "Pas de panique. Tu fais le point sur tes envies, tes économies et tes contacts avant de te relancer.",
  need: A(20, 62, { fn: onRecent(["licenciement"]), job: false }), cool: 4, w: 9,
  outs: [
    out(0.6, "Tu en profites pour réfléchir, voir des amis et lire. Tu retrouves un poste qui te correspond mieux que le précédent.", { bonheur: 3, intel: 1, pro: { skill: 2, net: 2 } }, true),
    out(0.4, "Les mois passent plus vite que prévu et les économies fondent. Tu te remets en route avec un peu de retard.", { argent: -1200, bonheur: -2 }),
  ] });
reg({ id: "react_licenciement_prudhommes", grp: "rebond", react: ["licenciement"], l: "Contester ton licenciement aux prud'hommes", ic: "⚖️", d: "Un avocat, un dossier, des années de procédure. Tu peux gagner de l'argent et la reconnaissance de l'injustice.",
  need: A(22, 62, { fn: onRecent(["licenciement"]) }), cost: 900, cool: 6, w: 6,
  outs: [
    out(0.45, "Le conseil te donne raison. Tu touches une indemnité confortable et l'ancien employeur ne t'ennuie plus.", { argent: 9000, bonheur: 4, repute: 1 }, true),
    out(0.4, "La procédure s'éternise. Tu obtiens une petite indemnité et un grand soulagement de tourner la page.", { argent: 2500, bonheur: 1 }),
    out(0.15, "Tu perds, les frais d'avocat s'ajoutent à l'amertume. Il faut vite penser à autre chose.", { argent: -800, bonheur: -4 }),
  ] });
reg({ id: "react_licenciement_creer", grp: "rebond", react: ["licenciement"], l: "Utiliser ton indemnité pour lancer ton activité", ic: "🚀", d: "Un local, un statut d'indépendant et une idée sur laquelle tu bûches depuis des années. C'est le moment ou jamais.",
  need: A(24, 58, { fn: onRecent(["licenciement"]), job: false, money: [6000, null] }), cost: 4000, cool: 6, w: 5,
  outs: [
    out(0.4, "Les premiers clients arrivent dès le deuxième mois. Tu travailles plus que jamais, et tu ne l'as jamais fait avec autant de plaisir.", { argent: 5000, courage: 3, bonheur: 5, pro: { skill: 3, net: 3 }, item: { kind: "entreprise", name: "Ton activité d'indépendant", value: 25000 } }, true),
    out(0.4, "Il faut un an pour trouver un rythme. Tu tiens, sans fortune, avec le goût de l'indépendance.", { courage: 2, bonheur: 2, pro: { skill: 2 }, item: { kind: "entreprise", name: "Ton activité d'indépendant", value: 12000 } }),
    out(0.2, "Les clients se font attendre et les économies fondent. Tu dois chercher un poste salarié au bout d'un an.", { argent: -3000, bonheur: -4, courage: 1 }),
  ] });

// ============================================================
// RÉACTIONS, après une rupture ou un divorce
// ============================================================
reg({ id: "react_rupture_seul", grp: "rebond", react: ["rupture", "divorce"], l: "Partir quelques jours, seul(e), pour reprendre ton souffle", ic: "🚂", d: "Un train, une ville inconnue, un carnet. Tu as besoin de silence avant de revoir du monde.",
  need: A(18, 90, { fn: onRecent(["rupture", "divorce"]), single: true }), cost: 550, cool: 4, w: 9,
  outs: [
    out(0.7, "Tu marches, tu écris, tu pleures un peu. Quand tu rentres, le poids est moins lourd et le monde plus grand.", { bonheur: 5, sante: 1, intel: 1 }, true),
    out(0.3, "Le silence te pèse davantage que prévu. Tu rentres plus tôt, mais tu as brisé la glace avec toi-même.", { bonheur: 1 }),
  ] });
reg({ id: "react_rupture_amis", grp: "rebond", react: ["rupture", "divorce"], l: "T'entourer de tes amis et sortir de nouveau", ic: "🥂", d: "Un dîner, un cinéma, une soirée. Tu apprends à t'amuser à nouveau sans l'ombre de l'autre.",
  need: A(18, 80, { fn: onRecent(["rupture", "divorce"]) }), cost: 120, cool: 3, w: 8,
  outs: [
    out(0.7, "Tes amis te portent sans te juger. Tu retrouves des rires que tu avais oubliés.", { bonheur: 6, sociable: 3 }, true),
    out(0.3, "Tu forces un peu, la soirée est plus triste que prévue. Les amis comprennent et te raccompagnent.", { bonheur: 1, sociable: 1 }),
  ] });
reg({ id: "react_rupture_garde", grp: "rebond", react: ["rupture", "divorce"], l: "Organiser la garde et la vie de famille d'après", ic: "🧸", d: "Un emploi du temps, des valises et des enfants qui voient leurs parents autrement. Il faut rester solide.",
  need: A(26, 60, { fn: (p) => onRecent(["rupture", "divorce"])(p) && kidsCount(p) > 0 }), cost: 800, cool: 4, w: 9,
  outs: [
    out(0.6, "Tu fixes un cadre avec calme. Les enfants s'adaptent plus vite que tu ne le craignais et gardent leurs deux foyers.", { bonheur: 3, bonte: 2, rel: { child: 6 } }, true),
    out(0.3, "Les discussions sont tendues, les enfants prennent des coups. Un médiateur aide à apaiser tout le monde.", { bonheur: -2, argent: -700 , rel: { child: 2 } }),
    out(0.1, "Le conflit devient judiciaire. Les frais s'accumulent et l'amertume aussi.", { bonheur: -5, argent: -3000, rel: { child: -4 } }),
  ] });
reg({ id: "react_rupture_demenager", grp: "rebond", react: ["divorce", "rupture"], l: "Déménager pour repartir de zéro", ic: "🚚", d: "Un autre quartier, une autre ville, des cartons à ouvrir. On ne laisse pas les souvenirs, on les range.",
  need: A(21, 75, { fn: onRecent(["rupture", "divorce"]) }), cost: 1800, cool: 6, w: 6,
  outs: [
    out(0.65, "Le nouveau lieu a sa lumière, ses voisins et sa boulangerie. Tu t'y sens vite chez toi.", { bonheur: 6, sociable: 1, courage: 2 }, true),
    out(0.35, "Tu emménages dans un endroit froid, mal situé. Il faudra du temps pour y mettre ta patte.", { bonheur: 1, argent: -400 }),
  ] });

// ============================================================
// RÉACTIONS, après un deuil
// ============================================================
reg({ id: "react_deuil_ceremonie", grp: "rebond", react: ["deuil"], l: "Réunir la famille autour d'un souvenir", ic: "🕯️", d: "Un repas, des photos, des histoires. Ce n'est pas un enterrement de plus, c'est un hommage vivant.",
  need: A(20, 100, { fn: onRecent(["deuil"]) }), cost: 250, cool: 5, w: 9,
  outs: [
    out(0.75, "Vous riez autant que vous pleurez. Les cousins se revoient, les anciens racontent. Un deuil devient une réunion.", { bonheur: 4, bonte: 1, sociable: 2 }, true),
    out(0.25, "Les non-dits émergent. Une dispute éclate, puis s'apaise. La famille reste debout.", { bonheur: -1, bonte: 1 }),
  ] });
reg({ id: "react_deuil_pause", grp: "rebond", react: ["deuil"], l: "T'accorder une vraie pause pour faire ton deuil", ic: "🕊️", d: "Du temps, des silences, un cabinet ou une marche quotidienne. Tout ne doit pas être réglé tout de suite.",
  need: A(18, 100, { fn: onRecent(["deuil"]) }), cool: 4, w: 9,
  outs: [
    out(0.7, "Tu apprends à porter l'absence. Peu à peu, tu souris de nouveau en pensant à la personne que tu as perdue.", { bonheur: 5, sante: 2 }, true),
    out(0.3, "Le chagrin revient par vagues. Tu avances par à-coups, avec des soutiens autour de toi.", { bonheur: 1, sante: 0 }),
  ] });
reg({ id: "react_deuil_succession", grp: "rebond", react: ["deuil"], l: "Régler la succession avec méthode", ic: "📜", d: "Un notaire, des papiers, des cousins qui ont des idées. Mieux vaut le faire à plusieurs et sans précipitation.",
  need: A(26, 90, { fn: onRecent(["deuil"], 2) }), cost: 500, cool: 6, w: 6,
  outs: [
    out(0.6, "Le notaire règle tout avec soin. Vous vous partagez les affaires et les souvenirs sans éclats.", { argent: 4000, bonheur: 2, prudent: 1 }, true),
    out(0.3, "La succession s'étire sur deux ans et plusieurs reproches. Tu en sors épuisé(e) mais en paix.", { argent: 2000, bonheur: -2 }),
    out(0.1, "Un héritage inattendu en dette te tombe dessus. Tu dois renoncer à une partie de la succession.", { argent: -1500, bonheur: -3 }),
  ] });

// ============================================================
// RÉACTIONS, après une ruine ou une faillite
// ============================================================
reg({ id: "react_ruine_creanciers", grp: "rebond", react: ["ruine", "faillite"], l: "Négocier un plan avec tes créanciers", ic: "🤝", d: "Un tableau de remboursements honnête, une rencontre avec la banque et l'humilité de dire les choses telles qu'elles sont.",
  need: A(21, 80, { fn: onRecent(["ruine", "faillite"]) }), cool: 5, w: 9,
  outs: [
    out(0.55, "La banque accepte un étalement à des conditions raisonnables. Tu retrouves du souffle.", { dette: -3000, bonheur: 3, repute: 1 }, true),
    out(0.35, "Les créanciers durcissent et rognent quelques avantages, mais un accord est trouvé.", { dette: -1000, bonheur: -1 }),
    out(0.1, "Un huissier s'invite. Tu apprends à répondre à chaque courrier avec patience.", { bonheur: -4, repute: -1 }),
  ] });
reg({ id: "react_ruine_second_emploi", grp: "rebond", react: ["ruine", "faillite"], l: "Cumuler un deuxième emploi pour te relever", ic: "⏱️", d: "Des soirées et des week-ends de travail pendant quelques mois. Pas glorieux, mais efficace.",
  need: A(20, 62, { fn: onRecent(["ruine", "faillite"]) }), cool: 4, w: 7,
  outs: [
    out(0.7, "Tu serres les dents et le découvert fond. Au bout d'un an, la tête sort de l'eau.", { argent: 4500, sante: -3, courage: 3, bonheur: -1 }, true),
    out(0.3, "La fatigue s'accumule. Tu tiens, mais ta santé et ton moral sont à bout.", { argent: 3200, sante: -5, bonheur: -4 }),
  ] });
reg({ id: "react_ruine_famille", grp: "rebond", react: ["ruine", "faillite"], l: "Demander un coup de main à ta famille", ic: "🧡", d: "Dire que tu as échoué est dur. Les proches l'ont déjà deviné, et ils attendent que tu le demandes.",
  need: A(21, 70, { fn: onRecent(["ruine", "faillite"]) }), cool: 5, w: 6,
  outs: [
    out(0.65, "Ta famille t'aide sans un reproche. Tu rembourses plus tard, avec un grand merci.", { argent: 5000, bonheur: 4, bonte: 1 }, true),
    out(0.35, "On t'aide, mais on te le rappellera à chaque repas de famille. L'argent reste un sujet délicat.", { argent: 3000, bonheur: -1 }),
  ] });

// ============================================================
// RÉACTIONS, après une naissance
// ============================================================
reg({ id: "react_naissance_conge", grp: "rebond", react: ["naissance"], l: "Prendre un congé pour t'occuper du bébé", ic: "👶", d: "Des nuits hachées, des couches et des sourires qui valent tous les salaires. Le travail attendra.",
  need: A(20, 50, { fn: onRecent(["naissance"], 2), job: true }), cool: 4, w: 9,
  outs: [
    out(0.7, "Les premiers mois sont les plus beaux et les plus fatigants. Tu t'attaches de manière indélébile.", { bonheur: 8, sante: -2, bonte: 2, rel: { child: 8 }, argent: -1800 }, true),
    out(0.3, "Ton employeur te fait sentir que ton absence se remarque. La carrière ralentit un peu.", { bonheur: 4, rel: { child: 6 }, pro: { rep: -2 }, argent: -1800 }),
  ] });
reg({ id: "react_naissance_budget", grp: "rebond", react: ["naissance"], l: "Revoir tout ton budget pour l'arrivée de l'enfant", ic: "🧮", d: "Crèche, matériel, mutuelle, voiture plus grande. Les chiffres changent, il faut s'adapter.",
  need: A(20, 52, { fn: onRecent(["naissance"], 2) }), cool: 5, w: 7,
  outs: [
    out(0.7, "Tu poses tout à plat et tu trouves des solutions. Le budget est tenable, avec quelques restrictions.", { prudent: 3, bonheur: 2, argent: 600 }, true),
    out(0.3, "Les dépenses dépassent les prévisions. Il faut puiser dans l'épargne, et ça pique.", { argent: -1500, prudent: 1 }),
  ] });

// ============================================================
// RÉACTIONS, après une promotion ou une embauche
// ============================================================
reg({ id: "react_promotion_equipe", grp: "rebond", react: ["promotion"], l: "Bien accueillir ton équipe dans ton nouveau rôle", ic: "🧩", d: "Un petit déjeuner d'équipe, des objectifs clairs et quelques mots sincères. Tes anciens collègues te regardent.",
  need: A(23, 64, { fn: onRecent(["promotion"], 2), job: true }), cool: 4, w: 8,
  outs: [
    out(0.65, "Ton équipe te suit. Les premiers résultats arrivent vite et ta légitimité s'installe.", { sociable: 2, bonheur: 4, pro: { skill: 3, net: 3, rep: 3 } }, true),
    out(0.35, "Un ancien collègue vit mal que tu sois devenu(e) son chef. Il faut du tact et un peu de temps.", { bonheur: -1, pro: { skill: 2, net: 1 } }),
  ] });
reg({ id: "react_promotion_celebrer", grp: "rebond", react: ["promotion", "embauche"], l: "Fêter ton nouveau poste avec tes proches", ic: "🍾", d: "Un restaurant, un toast, des parents fiers. Ces moments sont rares, prends-les.",
  need: A(18, 70, { fn: onRecent(["promotion", "embauche"], 1) }), cost: 250, cool: 4, w: 7,
  outs: [
    out(0.85, "La soirée est simple, chaleureuse, pleine de rires. Tu repars avec la certitude d'être bien entouré(e).", { bonheur: 6, sociable: 2 }, true),
    out(0.15, "Un invité se met à comparer les salaires. L'ambiance se gâte un peu.", { bonheur: 1 }),
  ] });

// ============================================================
// RÉACTIONS, après une maladie
// ============================================================
reg({ id: "react_maladie_second_avis", grp: "rebond", react: ["maladie"], l: "Demander un second avis auprès d'un spécialiste", ic: "🩺", d: "Un autre regard, un autre cabinet. Rien ne remplace d'être sûr(e) de ce qui t'arrive.",
  need: A(18, 100, { fn: onRecent(["maladie"], 2) }), cost: 400, cool: 4, w: 9,
  outs: [
    out(0.6, "Le spécialiste précise le diagnostic et propose un traitement adapté. Tu repars soulagé(e), avec un plan clair.", { sante: 5, bonheur: 3 }, true),
    out(0.3, "Il confirme le premier avis. Tu vas pouvoir te concentrer sur la guérison sans te poser de questions.", { sante: 2, bonheur: 1 }),
    out(0.1, "Une complication apparaît, mais elle est prise en charge à temps.", { sante: -1, bonheur: -1 }),
  ] });
reg({ id: "react_maladie_hygiene", grp: "rebond", react: ["maladie"], l: "Changer vraiment ton hygiène de vie", ic: "🥗", d: "Moins de sucre, plus de marche, un vrai sommeil. Ce que tu repoussais depuis dix ans.",
  need: A(25, 100, { fn: onRecent(["maladie"], 3) }), cool: 4, w: 9,
  outs: [
    out(0.65, "Les mois passent, ton corps répond. Tu retrouves du souffle et une énergie que tu avais oubliée.", { sante: 7, sport: 3, bonheur: 4 }, true),
    out(0.35, "Tu tiens trois semaines puis l'élan retombe. Tu gardes quelques bonnes habitudes, c'est déjà ça.", { sante: 2, sport: 1 }),
  ] });

// ============================================================
// RÉACTIONS, après un gros gain
// ============================================================
reg({ id: "react_gain_conseil", grp: "rebond", react: ["gros_gain"], l: "Prendre un conseiller pour ne pas tout perdre", ic: "🧠", d: "L'argent arrive vite, il part encore plus vite. Un professionnel te protège contre toi-même.",
  need: A(21, 90, { fn: onRecent(["gros_gain"], 2), money: [30000, null] }), cost: 1500, cool: 5, w: 8,
  outs: [
    out(0.7, "Le conseiller te structure un portefeuille raisonnable. Tu dors mieux et tu gagnes un peu.", { argent: (p) => Math.round(Math.max(1500, p.cash * 0.03)), prudent: 3, bonheur: 3 }, true),
    out(0.3, "Les frais sont élevés et les conseils conservateurs. Tu y gagnes la tranquillité d'esprit.", { prudent: 2, bonheur: 1 }),
  ] });
reg({ id: "react_gain_reve", grp: "rebond", react: ["gros_gain"], l: "T'offrir enfin un rêve que tu repoussais", ic: "🌠", d: "Un voyage, une voiture, un atelier. L'argent doit aussi servir à vivre.",
  need: A(21, 90, { fn: onRecent(["gros_gain"], 2), money: [30000, null] }), cost: (p) => Math.round(Math.min(40000, Math.max(3000, p.cash * 0.05))), cool: 5, w: 7,
  outs: [
    out(0.8, "Tu réalises un vieux projet et tu t'en souviens toute ta vie. Tu rentres plus léger, plus heureux.", { bonheur: 9, sante: 1 }, true),
    out(0.2, "Tu surpayes un caprice qui te lasse vite. Une leçon à garder en tête.", { bonheur: 2 }),
  ] });
reg({ id: "react_gain_don", grp: "rebond", react: ["gros_gain"], l: "Faire un don à une cause qui te tient à cœur", ic: "💝", d: "Une association, un hôpital, une école. Rendre un peu de la chance qui t'est tombée dessus.",
  need: A(21, 95, { fn: onRecent(["gros_gain"], 3), money: [40000, null] }), cost: (p) => Math.round(Math.min(60000, Math.max(2000, p.cash * 0.06))), cool: 5, w: 6, fit: (p) => (p.traits.bonte >= 50 ? 1.6 : 0.8),
  outs: [
    out(0.85, "Un directeur te remercie à la main, avec une émotion que tu n'oublieras pas. Ton nom circule discrètement dans le milieu.", { bonte: 3, bonheur: 6, repute: 4 }, true),
    out(0.15, "On te sollicite de partout après ce geste. Tu apprends à dire non avec élégance.", { bonte: 1, bonheur: 2, repute: 2 }),
  ] });

// ============================================================
// RÉACTIONS, après un scandale ou une sortie de prison
// ============================================================
reg({ id: "react_scandale_profil_bas", grp: "rebond", react: ["scandale"], l: "Te faire discret(e) quelque temps", ic: "🌫️", d: "Pas de déclaration, pas de sortie, quelques semaines à la campagne. Le temps efface plus que les mots.",
  need: A(18, 90, { fn: onRecent(["scandale"], 2) }), cool: 4, w: 8,
  outs: [
    out(0.6, "Les médias passent à autre chose. Tu reviens sans bruit, avec un peu moins de lumière et un peu plus de sagesse.", { repute: 4, bonheur: 2 }, true),
    out(0.4, "Ton silence est interprété comme un aveu. Les rumeurs continuent un temps.", { repute: -2, bonheur: -2 }),
  ] });
reg({ id: "react_scandale_interview", grp: "rebond", react: ["scandale"], l: "Raconter ta version dans une grande interview", ic: "🎙️", d: "Un journaliste respecté, une caméra, une demi-heure. Tout se joue sur ta sincérité.",
  need: A(21, 85, { fn: onRecent(["scandale"], 2) }), cool: 5, w: 7,
  outs: [
    out(0.5, "Ton ton est juste et le public te croit. Les messages de soutien affluent.", { repute: 7, bonheur: 4 }, true),
    out(0.35, "Tu t'enfonces à chaque réponse. L'interview devient un nouveau scandale.", { repute: -6, bonheur: -4 }),
    out(0.15, "Une phrase est sortie de son contexte et devient virale. Tu mets des semaines à t'en défaire.", { repute: -3, bonheur: -3 }),
  ] });
reg({ id: "react_sortie_prison_travail", grp: "rebond", react: ["sortie_prison"], l: "Chercher un travail avec un casier", ic: "🪪", d: "Les employeurs froncent les sourcils. Une association d'accompagnement te tend une main.",
  need: A(20, 60, { fn: onRecent(["sortie_prison"], 3), job: false }), cool: 3, w: 10,
  outs: [
    out(0.55, "Un patron qui a lui aussi connu des galères te donne ta chance. Tu fais ce qu'il faut pour ne pas le décevoir.", { bonheur: 5, honnete: 3, repute: 2, pro: { rep: 2 } }, true),
    out(0.35, "Les portes se ferment une à une. Tu finis par trouver un petit boulot honnête qui te remet les pieds sur terre.", { argent: 900, bonheur: 1, honnete: 1 }),
    out(0.1, "Un ancien complice te relance avec des propositions qui sentent le souffre. Tu hésites, puis tu refuses.", { honnete: 2, bonheur: -1, courage: 2 }),
  ] });
reg({ id: "react_sortie_prison_famille", grp: "rebond", react: ["sortie_prison"], l: "Renouer avec ta famille après ta peine", ic: "🏡", d: "Des visites tendues, des silences, un pardon à mériter. Rien ne se refait en un jour.",
  need: A(20, 80, { fn: onRecent(["sortie_prison"], 3) }), cool: 3, w: 8,
  outs: [
    out(0.55, "On te laisse t'asseoir à la table. Les premiers mois sont gênés, puis la confiance reprend doucement.", { bonheur: 6, bonte: 2, rel: { parent: 6, partner: 4 } }, true),
    out(0.45, "Certains t'ouvrent la porte, d'autres non. Tu apprends à vivre avec les deux et à mériter chaque retour.", { bonheur: 1, honnete: 1 }),
  ] });
