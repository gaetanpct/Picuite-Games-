// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 10_ecole ----------
{
// Choix de vie de l'enfance, de l'adolescence et des études
const { reg, out, examSoon, tier, net } = require("../lifekit");

const kid = { school: true, ages: [6, 11] };
const school = { school: true, ages: [6, 17] };
const teen = { school: true, ages: [12, 17] };

// ---- les classiques de l'école ----
reg({ id: "bosser", grp: "ecole", l: "Bosser dur", ic: "📚", d: "Beaucoup de devoirs. Les notes montent.", need: school, fx: { notes: 9, intel: 2, bonheur: -2 }, hook: "study", w: 6, fit: (p) => (p.school.grade < 60 ? 1.4 : 0.9) });
reg({ id: "ecole_zen", grp: "ecole", l: "École tranquille", ic: "🎒", d: "Ni trop, ni trop peu.", need: school, fx: { notes: 2, bonheur: 1 }, w: 4 });
reg({ id: "chahut", grp: "ecole", l: "Faire le clown", ic: "🤡", d: "Les rires de la classe valent bien un zéro.", need: school, fx: { notes: -5, charme: 1, bonheur: 4, sociable: 3, repute: -1 }, w: 4, fit: (p) => (p.traits.sociable > 50 ? 1.4 : 0.8) });
reg({ id: "club_sport", grp: "sport", l: "Club de sport", ic: "⚽", d: "Tu t'inscris et tu transpires.", need: school, fx: { sport: 5, sante: 2, notes: -1, bonheur: 1 }, fit: (p) => (p.stats.sport >= 50 ? 1.5 : 0.9) });
reg({ id: "arts", grp: "arts", l: "Musique et dessin", ic: "🎨", d: "Tu développes ta fibre artistique.", need: school, fx: { creatif: 4, intel: 1, bonheur: 2 }, fit: (p) => (p.traits.creatif >= 52 ? 1.5 : 0.9) });
reg({ id: "copains", grp: "social", l: "Vie sociale", ic: "🧑‍🤝‍🧑", d: "Plus de copains, moins de devoirs.", need: school, fx: { sociable: 4, charme: 1, bonheur: 3, notes: -2 } });
reg({ id: "lecture", grp: "ecole", l: "Livres et bibliothèque", ic: "📖", d: "Tu dévores tout ce qui s'écrit.", need: school, fx: { intel: 3, notes: 3, sociable: -1 }, fit: (p) => (p.stats.intel >= 50 ? 1.3 : 0.8) });

// ---- nouveautés pour les petits ----
reg({ id: "cabane", grp: "loisir", l: "Construire une cabane", ic: "🛖", d: "Planches, ficelle et secret absolu.", need: kid, cool: 2,
  outs: [out(0.6, "Ta cabane tient debout, pour un temps. Tu y tiens des réunions ultra secrètes avec ton équipe de deux.", { creatif: 3, bonheur: 4, courage: 1 }), out(0.4, "La cabane s'effondre pendant l'inauguration, avec le gâteau. Tu as appris l'architecture à la dure.", { creatif: 1, bonheur: 2, sante: -1 })] });
reg({ id: "velo", grp: "sport", l: "Apprendre le vélo sans roulettes", ic: "🚲", d: "Il faut se lancer, même sans les petites roues.", need: { school: true, ages: [6, 9] }, cool: 3,
  outs: [out(0.7, "Tu pédales seul(e) devant toute la famille qui applaudit. Le trottoir, lui, est vexé.", { sport: 4, courage: 3, bonheur: 5 }), out(0.3, "Quelques genoux écorchés plus tard, tu maîtrises presque la direction.", { sport: 2, courage: 2, sante: -1 })] });
reg({ id: "bonbons", grp: "argent", l: "Vendre des bonbons dans la cour", ic: "🍬", d: "Un petit commerce, des gros risques.", need: { school: true, ages: [8, 13] }, cool: 2,
  outs: [out(0.55, "Tes bonbons partent comme des petits pains. Tu fais un joli bénéfice et quelques jaloux.", { argent: 45, ambition: 2, bonheur: 2 }), out(0.45, "La maîtresse confisque tout le stock. Elle te rend les bonbons à la fin de l'année, avec un sourire suspect.", { argent: -10, ambition: 1, repute: -1 })] });
reg({ id: "animal", grp: "famille", l: "Prendre soin d'un animal", ic: "🐹", d: "Un hamster, un poisson, un escargot qui court vite.", need: { school: true, ages: [6, 12] }, cool: 3,
  outs: [out(1, "Tu t'occupes de ton compagnon avec un grand sérieux. Il ne dit rien, mais il t'écoute comme personne.", { bonte: 3, bonheur: 4 })] });
reg({ id: "magie", grp: "arts", l: "Apprendre des tours de magie", ic: "🎩", d: "Pièce disparue, carte retrouvée, public sceptique.", need: { school: true, ages: [7, 14] }, cool: 3,
  outs: [out(0.6, "Tu étonnes tes cousins avec une pièce qui disparaît. Elle ne réapparaîtra jamais, mais le tour était superbe.", { creatif: 3, charme: 2, bonheur: 3 }), out(0.4, "Ton lapin préféré refuse de sortir du chapeau. Le public applaudit quand même, par pitié.", { creatif: 2, bonheur: 1 })] });
reg({ id: "lego", grp: "loisir", l: "Construire un château en briques", ic: "🧱", d: "Trois mille pièces et un pied qui s'en souvient.", need: { school: true, ages: [6, 12] }, cool: 2,
  outs: [out(1, "Ton château de briques occupe tout le salon. Les parents contournent les tours en marchant sur la pointe des pieds.", { creatif: 3, intel: 1, bonheur: 3 })] });
reg({ id: "colo", grp: "social", l: "Partir en colonie de vacances", ic: "⛺", d: "Chansons, moustiques et premier amour de bus.", need: { school: true, ages: [7, 14] }, cool: 3, cost: 300,
  outs: [out(0.7, "Tu reviens bronzé(e), enroué(e) d'avoir chanté, avec trois nouveaux amis et un coup de soleil historique.", { sociable: 4, sport: 2, bonheur: 5 }), out(0.3, "Une nuit, vous cherchez le monstre du lac avec des lampes torches. Vous trouvez le cuisinier.", { courage: 3, bonheur: 4 })] });

// ---- nouveautés pour les collégiens et lycéens ----
reg({ id: "delegue", grp: "social", l: "Te présenter comme délégué de classe", ic: "🗳️", d: "Une campagne, un programme, des promesses.", need: { school: true, ages: [9, 17] }, cool: 3,
  outs: [out((p) => 0.35 + (p.stats.charme - 50) / 200 + (p.traits.sociable - 50) / 250, "Tu gagnes l'élection avec un programme sérieux, une cantine moins grise et des récréations plus longues. Tes camarades te portent en triomphe.", { repute: 4, sociable: 3, ambition: 2, bonheur: 4 }, true), out((p) => 0.65 - (p.stats.charme - 50) / 200, "Tu perds contre un élève qui promettait des frites tous les jours. La démocratie est cruelle.", { bonheur: -2, ambition: 1 })] });
reg({ id: "groupe_musique", grp: "arts", l: "Monter un groupe de musique", ic: "🎸", d: "Un batteur, une guitare et trois idées de nom.", need: { school: true, ages: [12, 17] }, cool: 3, fit: (p) => (p.traits.creatif >= 48 ? 1.6 : 0.6),
  outs: [out(0.45, "Votre premier concert, dans le garage d'un ami, rassemble vingt personnes. Les voisins en appellent dix de plus par la fenêtre.", { creatif: 4, sociable: 3, repute: 2, bonheur: 5 }, true), out(0.55, "Le groupe se sépare avant le premier concert. Le chanteur voulait seulement les tee-shirts.", { creatif: 2, bonheur: 0 })] });
reg({ id: "jeux_video", grp: "loisir", l: "Passer tes nuits sur les jeux vidéo", ic: "🎮", d: "Une dernière partie, et ensuite on dort. Peut-être.", need: { school: true, ages: [8, 17] }, cool: 2,
  outs: [out(0.7, "Ton niveau grimpe, tes notes dégringolent. Tes cernes, eux, ont une vie à part entière.", { notes: -5, bonheur: 4, sante: -1, intel: 1 }), out(0.3, "Tu gagnes un petit tournoi en ligne, devant quatre spectateurs et une mère inquiète.", { notes: -3, bonheur: 5, repute: 1, intel: 2 })] });
reg({ id: "theatre", grp: "arts", l: "Faire du théâtre", ic: "🎭", d: "Un rôle d'arbre, ou de roi, c'est le sort qui décide.", need: { school: true, ages: [9, 17] }, cool: 3, fit: (p) => (p.stats.charme >= 50 ? 1.4 : 0.9),
  outs: [out(0.5, "Tu joues un grand rôle devant la salle des fêtes. On t'applaudit, on te reconnaît dans la rue du village.", { charme: 3, creatif: 2, repute: 2, bonheur: 4 }, true), out(0.5, "Tu joues un arbre. Tu es un arbre magnifique, immobile et très respecté.", { charme: 1, courage: 2, bonheur: 2 })] });
reg({ id: "soutien", grp: "ecole", l: "Prendre des cours de soutien", ic: "🧑‍🏫", d: "Une heure de plus par semaine, pour de vrai.", need: school, cost: 400, cool: 2, fit: (p) => (p.school.grade < 55 ? 2.4 : p.school.grade < 70 ? 0.8 : 0.2),
  outs: [out(1, "Ton prof particulier, patient et obstiné, te réconcilie avec les fractions. Les notes remontent doucement.", { notes: 7, intel: 1 })] });
reg({ id: "revise_exam", grp: "ecole", prio: 4, cool: 0, ic: "📝", need: { school: true }, fit: (p) => (examSoon(p) === "brevet" || examSoon(p) === "bac" || examSoon(p) === "rattrapage" ? 1 : 0),
  l: (p) => (examSoon(p) === "brevet" ? "Réviser le brevet à fond" : "Préparer le bac sérieusement"),
  d: "Un an de révisions ciblées, qui augmente nettement tes chances de réussir l'examen de cette année.",
  fx: { notes: 4, intel: 1, bonheur: -2 }, flag: "revise_exam", hook: "study" });
reg({ id: "echange", grp: "voyage", l: "Partir en échange scolaire", ic: "🌍", d: "Six mois dans une famille étrangère, avec un chien qui parle une autre langue.", need: { school: true, ages: [14, 17] }, cost: 800, cool: 3, fit: (p) => (tier(p) >= 1 || p.flags.classe_aisee ? 1.2 : 0.5),
  outs: [out(0.7, "Tu reviens en parlant une autre langue, avec des histoires que personne ne comprend et un accent qui fait rire ta grand-mère.", { intel: 3, sociable: 3, charme: 1, bonheur: 5 }), out(0.3, "Le mal du pays te prend, tu manges un fromage importé en pleurant. Mais tu as grandi.", { courage: 3, intel: 2, bonheur: 1 })] });
reg({ id: "youtube", grp: "arts", l: "Lancer ta chaîne de vidéos", ic: "📹", d: "Trois spectateurs, dont ta mère.", need: { ages: [13, 40], noprison: true }, cool: 3, fit: (p) => (p.traits.creatif >= 50 ? 1.5 : 0.6),
  outs: [out(0.06, "Une de tes vidéos devient virale pour une raison que tu ne comprends toujours pas. Les abonnés arrivent par milliers.", { argent: 4000, repute: 6, charme: 2, bonheur: 6, flag: "mini_influenceur" }, true), out(0.54, "Tes vidéos montent doucement. Quelques fidèles te suivent, dont un qui commente tout en majuscules.", { creatif: 3, bonheur: 2, argent: 150 }), out(0.4, "Tes vidéos font quarante vues, dont trente-neuf de ta famille.", { creatif: 2, bonheur: -1 })] });
reg({ id: "baby_sitting", grp: "argent", l: "Faire du baby-sitting", ic: "🍼", d: "Quelques sous contre des cris et des histoires du soir.", need: { school: true, ages: [13, 19] }, cool: 1,
  outs: [out(0.7, "Les enfants dorment, tu as vidé le frigo des voisins, et tu empoches un joli billet.", { argent: 600, bonte: 1, bonheur: 1 }), out(0.3, "Les enfants t'ont ligoté(e) à une chaise avec des guirlandes. Les parents te paient le double.", { argent: 900, courage: 2, bonheur: 2 })] });
reg({ id: "fugue_nuit", grp: "loisir", l: "Faire le mur une nuit", ic: "🌙", d: "Une soirée interdite, un grillage trop haut.", need: { school: true, ages: [13, 17] }, tag: "mature", cool: 3,
  outs: [out(0.55, "Tu rentres à l'aube sans te faire repérer, avec des histoires pour dix ans.", { courage: 3, sociable: 2, bonheur: 4 }), out(0.45, "Ta mère t'attendait dans l'entrée, assise, avec un thé et un regard pire que le thé.", { courage: 2, bonheur: -3, repute: -1 })] });
reg({ id: "premiere_cigarette", grp: "loisir", l: "Essayer une cigarette derrière le gymnase", ic: "🚬", d: "Une mauvaise idée pour faire la maligne.", need: { school: true, ages: [13, 17] }, tag: "mature", cool: 4, w: 2,
  outs: [out(0.5, "Tu tousses pendant dix minutes devant tes amis. Tu décides que ce n'était pas pour toi.", { sante: -1, bonheur: -1, prudent: 2 }), out(0.5, "Tu t'y habitues, et ça ne s'arrangera pas avec les années.", { sante: -2, courage: 1, flag: "fumeur" })] });

// ---- jobs et argent de poche pour les jeunes ----
reg({ id: "petit_boulot", grp: "argent", l: "Petit boulot", ic: "💶", d: "Quelques sous gagnés à la sueur du front.", need: { ages: [14, 25], nojob: true }, hook: "petitboulot", fx: { sante: -1, notes: -1 }, cool: 1, fit: (p) => (tier(p) <= 1 ? 1.6 : 0.8) });

// ---- études supérieures ----
reg({ id: "etudier", grp: "etudes", prio: 3, cool: 0, ic: "🎓", d: (p) => "Tu avances vers ton diplôme" + (p.school.endAge ? ", examens finaux dans " + Math.max(0, p.school.endAge - p.age) + " an" + (p.school.endAge - p.age > 1 ? "s" : "") : "") + ".", l: "Étudier sérieusement",
  need: { studying: true }, fx: { notes: 8, intel: 2, bonheur: -2 }, hook: "study" });
reg({ id: "vie_etudiante", grp: "social", l: "Vie étudiante", ic: "🍻", d: "Soirées, amis, et un peu de cours.", need: { studying: true }, fx: { notes: -3, bonheur: 5, sociable: 3, sante: -1 }, cost: 600, w: 5 });
reg({ id: "stage", grp: "travail", l: "Stage et job d'étudiant", ic: "🗂️", d: "L'argent de poche et le CV avancent ensemble.", need: { studying: true }, fx: { notes: -1, ambition: 2 }, hook: "petitboulot", w: 5 });
reg({ id: "erasmus", grp: "voyage", l: "Partir un semestre à l'étranger", ic: "🛫", d: "Une ville nouvelle, des amis du monde entier, un lave-linge incompréhensible.", need: { studying: true }, cost: 1500, cool: 4,
  outs: [out(0.8, "Tu rentres avec une langue de plus, trois histoires d'amour de gare et un nouveau regard.", { intel: 2, sociable: 3, charme: 2, bonheur: 5 }), out(0.2, "Tu rates deux partiels mais tu gagnes un ami à vie dans un pays de cinq millions d'habitants.", { notes: -4, sociable: 4, bonheur: 5 })] });
reg({ id: "asso_etudiante", grp: "social", l: "Présider l'association étudiante", ic: "🎪", d: "Des bières, des budgets et des réunions interminables.", need: { studying: true }, cool: 3,
  outs: [out(0.7, "Ta soirée de rentrée est un triomphe. Les chiffres sont presque justes. Tu apprends à gérer les gens, ce qui est pire que gérer l'argent.", { sociable: 4, ambition: 3, repute: 3, notes: -2, bonheur: 3 }), out(0.3, "La caisse de l'association est vide, personne ne sait pourquoi. Tu as une idée, mais tu te tais.", { ambition: 2, repute: -3, bonheur: -1 })] });
reg({ id: "triche_partiel", grp: "etudes", l: "Tricher aux partiels", ic: "📎", d: "Antisèche, oreillette ou courage de saint.", need: { studying: true }, tag: "mature", cool: 3, w: 2,
  outs: [out(0.6, "Personne ne remarque rien. Les notes grimpent, la conscience, elle, fait la grève.", { notes: 8, honnete: -4, bonheur: 1 }), out(0.4, "Tu es pris(e) en train de lire ta manche. Le jury te convoque, et tu ne sais plus où te mettre.", { notes: -6, honnete: -3, repute: -5, bonheur: -5 })] });
reg({ id: "revise_diplome", grp: "etudes", prio: 4, cool: 0, ic: "📝", need: { studying: true }, fit: (p) => (examSoon(p) === "diplome" ? 1 : 0), l: "Préparer les examens finaux", d: "Une année entière pour mettre toutes les chances de ton côté avant le grand jour.", fx: { notes: 4, intel: 1, bonheur: -2 }, flag: "revise_exam", hook: "study" });

// ---- reprendre des études à l'âge adulte ----
reg({ id: "reprise_bac", grp: "etudes", l: "Passer ton bac en candidat libre", ic: "🎒", d: "Il n'est jamais trop tard pour décrocher le diplôme que tu n'as pas eu.", need: { ages: [18, 40], nostudy: true, school: false, retired: false }, cost: 300, cool: 4, prio: 1,
  fit: (p) => (p.school.edu < 3 && !p.school.diplomas.includes("bacpro") ? 1.5 : 0),
  outs: [out(1, "Tu t'inscris pour passer le bac en candidat libre. Dans un an, tu auras ta chance.", { school: (p) => ({ phase: "sup", track: "bac_libre", target: "bac", endAge: p.age + 1 }), ambition: 2 }, true)] });
reg({ id: "formation_metier", grp: "etudes", l: "Passer un diplôme de métier", ic: "🛠️", d: "Une formation courte qui mène à un diplôme reconnu et à un vrai métier.", need: { ages: [18, 55], nostudy: true, school: false, retired: false }, cool: 4, cost: 500,
  fit: (p) => (p.school.edu < 2 ? 1.4 : 0),
  outs: [out(1, "Tu t'inscris à une formation de métier. Au bout d'un an, tu auras ton diplôme ou la poussière de l'atelier.", { school: (p) => ({ phase: "sup", track: "metier", target: "bacpro", endAge: p.age + 1 }), ambition: 2 }, true)] });
reg({ id: "reprise_etudes", grp: "etudes", l: "Reprendre des études", ic: "🏛️", d: "Tu retournes sur les bancs de la fac, avec dix ans de plus et dix fois plus de motivation.", need: { ages: [20, 55], nostudy: true, school: false, retired: false, edu: 3 }, cool: 5, fit: (p) => (p.stats.intel >= 52 && p.school.edu <= 4 ? 1.1 : 0),
  scene: "reprise_orient" });
}

// ---------- 20_amour ----------
{
// Amour, couple, famille. Chaque étape ouvre la suivante, rien ne reste bloqué.
// Rencontre, rendez-vous, couple, emménagement, demande en mariage, mariage, bébé.
const { reg, out, loveNpc, crushOf, partnerYears, kidsCount, tier, arc, sporty, charming } = require("../lifekit");
const C = require("../core");

const single = { single: true, noprison: true };
const noCrush = (p) => (crushOf(p) ? 0.18 : 1);
const ageFit = (p) => (p.age < 18 ? 0.5 : p.age < 45 ? 1.2 : p.age < 65 ? 0.9 : 0.7);
const NPC = (p, k) => C.findNpc(p, k)[0] || null;

// ---------- 1. rencontrer quelqu'un ----------
const MEET = [
  ["rencontre_appli", "S'inscrire sur une appli de rencontres", "📱", "Un profil, trois photos et une description qui ment un peu.", [18, 80], "sur une appli de rencontres", 0, (p) => ageFit(p)],
  ["rencontre_soiree", "Sortir en soirée", "🪩", "Une soirée, des gens, un buffet à protéger.", [16, 45], "pendant une soirée", 60, (p) => (p.traits.sociable >= 50 ? 1.5 : 0.8)],
  ["rencontre_rando", "Rejoindre un club de randonnée", "🥾", "Des cailloux, des bâtons et des regards qui se croisent au sommet.", [20, 85], "pendant une randonnée", 0, (p) => (sporty(p) ? 1.8 : 0.9)],
  ["rencontre_danse", "S'inscrire à des cours de danse", "💃", "Un pas en avant, deux pas sur les pieds de ton partenaire.", [18, 75], "pendant un cours de danse", 300, (p) => (charming(p) ? 1.4 : 0.9)],
  ["rencontre_speed", "Tenter un speed-dating", "⏱️", "Sept minutes pour séduire, sept minutes pour fuir.", [25, 65], "pendant un speed-dating", 40, () => 1],
  ["rencontre_asso", "T'engager dans une association", "🤲", "Tu donnes de ton temps, quelqu'un te donne un sourire.", [18, 88], "pendant une collecte de dons", 0, (p) => (p.traits.bonte >= 55 ? 1.6 : 0.9)],
  ["rencontre_entremise", "Laisser tes amis t'arranger un dîner", "🍽️", "Ils jurent que cette personne est parfaite, ce qui est inquiétant.", [20, 85], "pendant un dîner arrangé", 0, (p) => (C.hasRel(p, "friend") ? 1.3 : 0)],
  ["rencontre_bal", "Aller au bal du village", "🪗", "Un accordéon, du mousseux et une mazurka historique.", [45, 90], "pendant le bal du village", 20, (p) => (p.age >= 55 ? 1.8 : 0.8)],
  ["rencontre_coworking", "Te mettre au café-coworking du coin", "☕", "Du wifi, un oat latte à six euros et des regards derrière les écrans.", [22, 55], "dans un café-coworking", 30, (p) => (p.job ? 1.2 : 0.7)],
];
MEET.forEach(([id, l, ic, d, ages, lieu, cost, fit]) => reg({
  id, grp: "amour", l, ic, d, tag: undefined, need: Object.assign({ ages }, single), cost, w: 7, cool: 1,
  fit: (p) => noCrush(p) * fit(p),
  scene: { id: "love_rencontre", vals: { lieu } },
}));

// ---------- 2. proposer un rendez-vous ----------
reg({ id: "love_date", grp: "amour", prio: 2, cool: 0, w: 14, ic: "💌", need: Object.assign({ ages: [15, 95] }, single),
  fit: (p) => (crushOf(p) ? 1 : 0),
  l: (p) => "Proposer un rendez-vous à " + ((crushOf(p) || {}).name || "quelqu'un"),
  d: (p) => "Tu as rencontré " + ((crushOf(p) || {}).name || "quelqu'un") + ", c'est le moment de transformer l'essai. Un vrai rendez-vous, pas un message à moitié écrit.",
  scene: "love_date" });
reg({ id: "love_ex", grp: "amour", w: 4, ic: "📞", need: Object.assign({ ages: [20, 90] }, single), cool: 4,
  fit: (p) => (NPC(p, "ex") ? 1 : 0),
  l: (p) => "Reprendre contact avec " + ((NPC(p, "ex") || {}).name || "ton ex"),
  d: "Une vieille histoire, un message un peu trop tard le soir.",
  scene: "love_ex" });

// ---------- 3. vie de couple ----------
const couple = { partner: true, noprison: true };
const hasNpcPartner = (p) => !!loveNpc(p);
const close = (p) => (loveNpc(p) ? loveNpc(p).close : 50);
const pname = (p) => (loveNpc(p) ? loveNpc(p).name : "ton ou ta partenaire");

reg({ id: "weekend_romantique", grp: "amour", w: 6, ic: "🥂", need: Object.assign({ ages: [18, 95] }, couple), cost: 400, cool: 2, fit: (p) => (hasNpcPartner(p) ? 1 : 0),
  l: (p) => "Un week-end romantique avec " + pname(p), d: "Un hôtel, un lit double et un peignoir pour deux.",
  outs: [out(0.7, "Le week-end est parfait. Vous revenez détendus, un peu gras et totalement amoureux.", { bonheur: 5, rel: { partner: 10 } }), out(0.2, "L'hôtel a perdu votre réservation. Vous finissez dans une cabane de jardinier au bord d'un lac. C'est le plus beau week-end de votre vie.", { bonheur: 7, rel: { partner: 14 }, creatif: 1 }, true), out(0.1, "Vous vous disputez pour savoir quelle route prendre, et ça dure tout le week-end. Le retour en voiture est silencieux.", { bonheur: -2, rel: { partner: -8 } })] });
reg({ id: "love_emmenager", grp: "amour", prio: 2, cool: 0, w: 12, ic: "🔑", need: Object.assign({ ages: [18, 90], noflag: "cohab" }, couple), fit: (p) => (hasNpcPartner(p) && partnerYears(p) >= 1 && close(p) >= 50 && p.partner.status === "couple" ? 1 : 0),
  l: (p) => "Emménager avec " + pname(p), d: "Deux brosses à dents dans le même verre, pour de bon.",
  scene: "love_emmenager" });
reg({ id: "love_demande", grp: "amour", prio: 2, cool: 0, w: 14, ic: "💍", need: Object.assign({ ages: [18, 95], noflag: "demande_refusee" }, couple), fit: (p) => (hasNpcPartner(p) && p.partner.status === "couple" && partnerYears(p) >= 1 && close(p) >= 55 ? 1 : 0),
  l: (p) => "Demander " + pname(p) + " en mariage", d: "Une bague, un genou à terre, ou n'importe quelle autre mise en scène qui ne finit pas aux urgences.",
  scene: "love_demande" });
reg({ id: "love_bebe", grp: "famille", prio: 1, cool: 1, w: 10, ic: "👶", need: Object.assign({ ages: [20, 44] }, couple), fit: (p) => (hasNpcPartner(p) && (p.partner.status === "marie" || (p.flags.cohab && partnerYears(p) >= 2)) && kidsCount(p) < 4 && close(p) >= 55 ? 1 : 0),
  l: "Essayer de fonder une famille", d: "Un berceau, des nuits blanches et un amour qui change de taille.",
  scene: "love_bebe" });
reg({ id: "love_adopter", grp: "famille", cool: 3, w: 4, ic: "🍼", need: Object.assign({ ages: [25, 55] }, couple), fit: (p) => (hasNpcPartner(p) && (p.partner.status === "marie" || p.flags.cohab) && kidsCount(p) < 3 && close(p) >= 60 && tier(p) >= 1 ? 1 : 0), cost: 3000,
  l: "Adopter un enfant", d: "Des dossiers, des visites, et un jour une petite voix qui t'appelle comme si de rien n'était.",
  scene: "love_adoption" });
reg({ id: "love_rupture", grp: "amour", cool: 1, w: 5, ic: "💔", need: Object.assign({ ages: [15, 95] }, couple), fit: (p) => (hasNpcPartner(p) && p.partner.status === "couple" ? (close(p) < 40 ? 6 : close(p) < 55 ? 1.2 : 0.12) : 0),
  l: (p) => "Rompre avec " + pname(p), d: "Parfois l'amour s'arrête avant le dernier métro.",
  scene: "love_rupture" });
reg({ id: "love_divorce", grp: "amour", cool: 1, w: 5, ic: "⚖️", need: Object.assign({ ages: [20, 95] }, couple), fit: (p) => (hasNpcPartner(p) && p.partner.status === "marie" ? (close(p) < 35 ? 7 : close(p) < 55 ? 1.2 : 0.08) : 0),
  l: (p) => "Divorcer de " + pname(p), d: "Des avocats, des cartons, et la question du chat.",
  scene: "love_divorce" });
reg({ id: "love_aventure", grp: "amour", tag: "mature", cool: 4, w: 3, ic: "🤫", need: Object.assign({ ages: [22, 70] }, couple), fit: (p) => (hasNpcPartner(p) && p.traits.honnete < 65 && close(p) < 75 ? 1 : 0),
  l: "Avoir une aventure en cachette", d: "Une mauvaise idée avec de beaux arguments.",
  outs: [out(0.55, "Personne ne se doute de rien. Tu as un secret qui te rend un peu plus vivant(e) et beaucoup plus inquiet(e).", { bonheur: 3, honnete: -5, charme: 1, sante: -1 }, true), out(0.45, "Un message envoyé à la mauvaise personne dévoile tout. Ton ou ta partenaire n'a pas apprécié le choix des emojis.", { rel: { partner: -35 }, honnete: -5, bonheur: -8, repute: -4 }, true)] });
reg({ id: "therapie_couple", grp: "amour", cool: 3, w: 5, ic: "🛋️", need: Object.assign({ ages: [22, 90] }, couple), cost: 600, fit: (p) => (hasNpcPartner(p) && close(p) < 60 ? 2.2 : hasNpcPartner(p) ? 0.15 : 0),
  l: "Consulter un thérapeute de couple", d: "Un fauteuil, un mouchoir et une phrase qui commence par « Moi je ressens ».",
  outs: [out(0.7, "Vous apprenez à vous parler sans vous couper. Vous découvrez qu'il y a eu un tiroir à chaussettes qui a causé trois disputes.", { rel: { partner: 14 }, bonheur: 3 }), out(0.3, "La thérapie vous fait comprendre que vous avez des projets différents. Ça fait mal, mais c'est utile.", { rel: { partner: 2 }, bonheur: -1 })] });
reg({ id: "surprise_couple", grp: "amour", cool: 2, w: 5, ic: "🎁", need: Object.assign({ ages: [16, 95] }, couple), cost: 150, fit: (p) => (hasNpcPartner(p) ? 1 : 0),
  l: (p) => "Préparer une surprise pour " + pname(p), d: "Un dîner-surprise ou une chasse au trésor, c'est selon le budget.",
  outs: [out(0.75, "La surprise fonctionne à merveille, ton ou ta partenaire a les yeux qui brillent et la bouche qui tremble.", { rel: { partner: 12 }, bonheur: 5 }), out(0.25, "La surprise est un fiasco, mais comme tout le monde finit par en rire, ça compte quand même.", { rel: { partner: 6 }, bonheur: 2 })] });
reg({ id: "renouveler_voeux", grp: "amour", cool: 6, w: 3, ic: "🎊", need: Object.assign({ ages: [40, 95], partner: "marie" }, { noprison: true }), cost: 2500, fit: (p) => (hasNpcPartner(p) && partnerYears(p) >= 10 && close(p) >= 60 ? 1 : 0),
  l: "Renouveler vos vœux de mariage", d: "Vingt ans après, le même oui, avec des invités qui ont pris de l'âge et du ventre.",
  outs: [out(1, "La cérémonie est pleine de larmes et de rires. Quelqu'un chante faux, mais personne n'ose le lui dire.", { rel: { partner: 14 }, bonheur: 7 }, true)] });

// ---------- 4. enfants et famille ----------
const hasKids = (p) => kidsCount(p) > 0;
reg({ id: "enfant_temps", grp: "famille", cool: 1, w: 7, ic: "🧸", need: { ages: [20, 70], noprison: true }, fit: (p) => (C.findNpc(p, "child").some((n) => n.age < 14) ? 1.8 : 0),
  l: "Passer du temps avec tes enfants", d: "Jeux de société, tartines brûlées et questions auxquelles personne n'a de réponse.",
  outs: [out(0.8, "Vous passez une année pleine de petits bonheurs. Le plus jeune a décidé que tu étais un héros.", { bonheur: 5, bonte: 2, rel: { enfant: 12 } }), out(0.2, "Tu perds à tous les jeux contre un enfant de six ans. Ça te vexe, mais tu rayonnes.", { bonheur: 4, rel: { enfant: 10 } })] });
reg({ id: "enfant_vacances", grp: "voyage", cool: 2, w: 5, ic: "🏖️", need: { ages: [24, 65], noprison: true }, cost: 2200, fit: (p) => (C.findNpc(p, "child").some((n) => n.age < 17) && tier(p) >= 2 ? 1.5 : 0),
  l: "Partir en vacances en famille", d: "Quatre valises, deux enfants, un chat qui n'a rien demandé.",
  outs: [out(0.7, "Vacances réussies, malgré l'embouteillage et la chanson qui tourne en boucle dans la voiture.", { bonheur: 6, rel: { enfant: 12 } }), out(0.3, "Le camping est inondé, la tente emporte le chat. Le chat revient, mais plus jamais pareil.", { bonheur: 2, rel: { enfant: 8 }, creatif: 1 })] });
reg({ id: "enfant_aider", grp: "famille", cool: 3, w: 5, ic: "🤝", need: { ages: [40, 95], noprison: true }, cost: 4000, fit: (p) => (C.findNpc(p, "child").some((n) => n.age >= 20) && tier(p) >= 2 ? 1.5 : 0),
  l: "Aider ton enfant à s'installer", d: "Un apport, un canapé, quelques conseils qu'il fera mine d'écouter.",
  outs: [out(1, "Ton enfant s'installe dans son premier logement. Il te remercie d'une voix tremblante, puis te demande de repartir avant les voisins.", { bonte: 3, bonheur: 4, rel: { enfant: 14 } })] });
reg({ id: "parents_aider", grp: "famille", cool: 2, w: 5, ic: "🏡", need: { ages: [25, 80], noprison: true }, cost: 1200, fit: (p) => (C.hasRel(p, "parent") ? 1.2 : 0),
  l: "Aider tes parents", d: "Une réparation, un dossier, ou simplement une présence.",
  outs: [out(0.8, "Tu passes l'année à réparer, aider, expliquer. Tes parents te regardent différemment, avec une tendresse qui ne dit pas son nom.", { bonte: 3, bonheur: 3, rel: { parent: 12 } }), out(0.2, "Ton père refuse toute aide, ta mère te prépare sept plats. Tu repars avec un surplus de gratitude.", { bonheur: 4, rel: { parent: 10 } })] });
reg({ id: "appeler_famille", grp: "famille", cool: 1, w: 4, ic: "📞", need: { ages: [14, 95], noprison: true }, fit: (p) => (C.hasRel(p, "family") ? 1 : 0),
  l: "Prendre des nouvelles de la famille", d: "Un appel, un déjeuner, et l'inévitable « tu manges bien ? ».",
  outs: [out(0.8, "Tu reprends contact avec tout le monde. La famille se réjouit et te donne des conseils non sollicités.", { bonheur: 3, rel: { family: 6 }, bonte: 1 }), out(0.2, "Un oncle lointain t'annonce qu'il a été candidat à une émission de cuisine. Tu es touché(e).", { bonheur: 4, rel: { family: 4 } })] });
reg({ id: "retrouvailles", grp: "social", cool: 3, w: 4, ic: "🍻", need: { ages: [20, 95], noprison: true }, fit: (p) => (C.hasRel(p, "friend") || C.hasRel(p, "bestfriend") ? 1.1 : 0),
  l: "Retrouver un ami perdu de vue", d: "Un message, un café, trois heures de souvenirs.",
  outs: [out(0.75, "Vous vous retrouvez comme si rien n'avait changé, mis à part le ventre et le vocabulaire.", { bonheur: 5, sociable: 2, rel: { friend: 14 } }), out(0.25, "Vous n'avez plus rien à vous dire, et vous passez la soirée à regarder vos téléphones. Mais au moins, c'est clair.", { bonheur: -1, rel: { friend: 3 } })] });
reg({ id: "chien", grp: "famille", cool: 6, w: 3, ic: "🐕", need: { ages: [12, 90], noprison: true }, cost: 600, fit: (p) => (C.hasRel(p, "pet") ? 0.15 : 1),
  l: "Adopter un chien", d: "Quatre pattes, une queue, un intérêt réel pour tes chaussettes.",
  outs: [out(1, "Un chien débarque dans ta vie avec un vrai talent pour détruire les coussins. Tu es désormais incapable de vivre sans lui.", { pet: 1, bonheur: 5, sport: 1 }, true)] });
reg({ id: "chat", grp: "famille", cool: 6, w: 3, ic: "🐈", need: { ages: [12, 95], noprison: true }, cost: 250, fit: (p) => (C.hasRel(p, "pet") ? 0.15 : 1),
  l: "Adopter un chat", d: "Un petit tyran poilu qui accepte de vivre chez toi.",
  outs: [out(1, "Un chat s'installe chez toi comme si tu étais son locataire. Il te méprise avec beaucoup d'élégance.", { pet: 1, bonheur: 4 }, true)] });
}

// ---------- 30_travail ----------
{
// Travail. Sans emploi tu cherches, avec un emploi tu progresses, tu changes ou tu pars.
// Jamais de recherche d'emploi quand on a déjà un poste, jamais de blocage quand on n'en a pas.
const { reg, out, tier, net, brainy } = require("../lifekit");
const C = require("../core");

const free = { nojob: true, nostudy: true, school: false, retired: false, noprison: true };
const working = { job: true, nostudy: true, noprison: true };
const yearsInJob = (p) => (p.job ? p.age - p.job.since : 0);

// ---------- sans emploi ----------
reg({ id: "emploi_candidater", grp: "emploi", prio: 3, cool: 0, w: 14, ic: "🔎", l: "Chercher un emploi", d: "Tu envoies des candidatures. Les offres reçues correspondent à ton profil, à ton âge et à ton niveau de vie.",
  need: Object.assign({ ages: [16, 72] }, free), scene: "sys:jobhunt" });
reg({ id: "emploi_reseau", grp: "emploi", cool: 2, w: 7, ic: "🤝", l: "Activer ton réseau", d: "Un café avec d'anciens collègues, un coup de fil à un ami d'ami. Les propositions sont de meilleure qualité.",
  need: Object.assign({ ages: [20, 70] }, free), fit: (p) => (C.hasRel(p, "friend") || C.hasRel(p, "boss") || C.hasRel(p, "colleague") || C.hasRel(p, "mentor") ? 1.4 : 0),
  scene: { id: "sys:jobhunt", vals: { reseau: 1 } } });
reg({ id: "emploi_bilan", grp: "emploi", cool: 4, w: 4, ic: "🧭", l: "Faire un bilan de compétences", d: "Un conseiller t'explique ce que tu sais faire, ce que tu aimes, et que ce n'est pas la même chose.",
  need: Object.assign({ ages: [20, 62] }, free), cost: 300,
  outs: [out(1, "Le bilan te surprend, tu découvres des qualités que personne ne t'avait jamais soupçonnées. Les futures candidatures seront plus solides.", { intel: 1, ambition: 2, flag: { bilan_competences: 3 } })] });
reg({ id: "emploi_freelance", grp: "emploi", cool: 3, w: 6, ic: "🧰", l: "Te lancer en indépendant", d: "Plus de patron, plus de salaire fixe, plus d'excuses.",
  need: Object.assign({ ages: [18, 66] }, free), fit: (p) => (p.traits.ambition >= 50 ? 1.5 : 0.8) * (tier(p) >= 3 ? 0.4 : 1),
  outs: [out(1, "Tu te déclares indépendant, tu imprimes des cartes de visite qui font beaucoup d'effet à ta famille. Les premiers clients arrivent timidement.", { job: { track: "libre", level: 0, mul: 1 }, ambition: 3, courage: 2, bonheur: 2 }, true)] });
reg({ id: "emploi_interim", grp: "emploi", cool: 1, w: 6, ic: "🧾", l: "Enchaîner les missions d'intérim", d: "Un peu d'argent tout de suite, un CV qui s'étoffe, un badge qui ne marche plus le lundi.",
  need: Object.assign({ ages: [18, 66] }, free), fit: (p) => (tier(p) <= 2 ? 1.5 : 0.2),
  outs: [out(0.75, "Entre une usine de yaourts et un entrepôt de coussins, tu gagnes de quoi tenir et un joli lot de rencontres.", { argent: 5200, sante: -1, ambition: 1 }), out(0.25, "Les missions s'enchaînent, avec une pause déjeuner de trois minutes. Mais tu as gagné de quoi respirer.", { argent: 6800, sante: -2, bonheur: -1 })] });
reg({ id: "emploi_concours", grp: "emploi", cool: 4, w: 4, ic: "🏛️", l: "Passer un concours de la fonction publique", d: "Une montagne de cours, une salle d'examen glaciale et la sécurité de l'emploi au bout.",
  need: Object.assign({ ages: [20, 55], edu: 2 }, free), fit: (p) => (p.traits.prudent >= 50 ? 1.4 : 0.7),
  outs: [out((p) => 0.3 + (p.stats.intel - 50) / 150 + (p.school.edu - 2) * 0.08, "Tu es reçu(e) au concours, avec un classement qui ne te fait pas honte. Te voilà fonctionnaire, avec une sécurité qui rend jaloux.", { job: { track: "public", level: 0, mul: 1 }, bonheur: 5, prudent: 3 }, true), out((p) => 0.7 - (p.stats.intel - 50) / 150 - (p.school.edu - 2) * 0.08, "Tu échoues de quelques places. Le jury t'écrit une lettre très aimable qui ne sert à rien.", { bonheur: -3, intel: 1 })] });

// ---------- avec un emploi ----------
reg({ id: "travail_carriere", grp: "travail", cool: 0, w: 6, ic: "💼", l: "Tout donner au travail", d: "Promotion en vue, santé en danger.", need: working, fx: { sante: -2, bonheur: -2, ambition: 2 }, hook: "work", fit: (p) => (p.traits.ambition >= 50 ? 1.4 : 0.7) });
reg({ id: "equilibre", grp: "travail", cool: 0, w: 5, ic: "⚖️", l: "Vie équilibrée", d: "Du travail, des loisirs, des siestes.", need: { ages: [18, 120], nostudy: true, noprison: true }, fx: { bonheur: 2, sante: 1 } });
reg({ id: "travail_augmentation", grp: "travail", cool: 2, w: 8, ic: "💰", l: "Demander une augmentation", d: "Un rendez-vous avec ton patron, un tableau de chiffres et la gorge sèche.",
  need: Object.assign({ ages: [20, 66] }, working), fit: (p) => (yearsInJob(p) >= 1 ? 1.3 : 0), scene: "job_raise" });
reg({ id: "travail_changer", grp: "travail", cool: 3, w: 6, ic: "🔁", l: "Écouter les offres d'autres entreprises", d: "Un chasseur de têtes t'appelle. Tu prétends ne pas être intéressé(e), puis tu écoutes.",
  need: Object.assign({ ages: [20, 62] }, working), fit: (p) => (yearsInJob(p) >= 2 ? 1.2 : 0), scene: "sys:jobswitch" });
reg({ id: "travail_demission", grp: "travail", cool: 3, w: 3, ic: "🚪", l: "Quitter ton emploi", d: "Une lettre, une porte, un grand saut dans le vide.",
  need: Object.assign({ ages: [18, 68] }, working), fit: (p) => (p.stats.bonheur < 40 ? 3 : p.stats.bonheur < 55 ? 1 : 0.35), scene: "job_quit" });
reg({ id: "travail_reseau", grp: "travail", cool: 2, w: 5, ic: "🥂", l: "Réseauter dans les cocktails", d: "Des cartes de visite, des petits fours et des sourires de contrat.",
  need: Object.assign({ ages: [22, 65] }, working), cost: (p) => (tier(p) >= 3 ? 600 : 150), fit: (p) => (p.traits.sociable >= 45 ? 1.3 : 0.7),
  outs: [out(0.55, "Tu repars avec onze cartes de visite et un nouveau contact utile, qui t'appelle « mon cher ».", { ambition: 2, charme: 1, sociable: 2, meet: "mentor", bonheur: 2 }), out(0.3, "Tu reviens avec le mal de crâne des petits fours et une promesse de déjeuner jamais tenue.", { sociable: 1, bonheur: 1 }), out(0.15, "Tu te retrouves à parler d'ornithologie avec le directeur général. Il te propose un poste, et tu ne sais pas pourquoi.", { ambition: 3, bonheur: 3, raise: 0.08 }, true)] });
reg({ id: "formation", grp: "travail", cool: 2, w: 5, ic: "🧑‍🏫", l: "Se former", d: "Une formation pour progresser (1 500 €). Elle te rend nettement plus intelligent, et les salaires proposés suivent.", need: { ages: [20, 62], nostudy: true, noprison: true }, cost: 1500, fx: { intel: 7, ambition: 2, repute: 1 }, hook: "formation", fit: (p) => (p.job ? 1.2 : 0.8) });
reg({ id: "side", grp: "argent", cool: 2, w: 4, ic: "🛠️", l: "Business parallèle", d: "Revente, bricolage, idées douteuses.", need: { ages: [18, 80], nostudy: true, noprison: true }, fx: { ambition: 2, sante: -1 }, hook: "side", fit: (p) => (p.traits.ambition >= 45 ? 1.2 : 0.8) });
reg({ id: "heures_sup", grp: "travail", cool: 2, w: 4, ic: "🌙", l: "Enchaîner les heures supplémentaires", d: "Le bureau devient ta deuxième maison et ta troisième, et ton lit est une sorte de rumeur.",
  need: Object.assign({ ages: [20, 62] }, working), fit: (p) => (tier(p) <= 2 ? 1.4 : 0.3),
  outs: [out(0.7, "Les heures supplémentaires sont payées, la fatigue est offerte.", { argent: 3200, sante: -3, bonheur: -2, ambition: 1 }), out(0.3, "Tu t'endors sur ton clavier, ton patron appelle ça de l'engagement et te donne une prime.", { argent: 2200, sante: -2, ambition: 2, bonheur: 0 })] });
reg({ id: "projet_fou", grp: "travail", cool: 3, w: 4, ic: "💡", l: "Proposer un projet fou à ton patron", d: "Une idée jamais vue, ni vraiment comprise.",
  need: Object.assign({ ages: [22, 62] }, working), fit: (p) => (p.traits.creatif >= 55 ? 1.8 : 0.6),
  outs: [out(0.4, "Ton projet est accepté ! Tu deviens l'homme ou la femme de la situation, une demi-journée par semaine.", { raise: 0.12, repute: 3, ambition: 3, bonheur: 4, perf: 10 }, true), out(0.6, "Ton patron te remercie poliment et range ton idée dans un tiroir à fond double.", { creatif: 2, ambition: 1, bonheur: -1 })] });
reg({ id: "syndicat", grp: "travail", cool: 4, w: 2, ic: "✊", l: "T'engager au syndicat", d: "Tracts, assemblées et un café très militant.", need: Object.assign({ ages: [22, 62] }, working),
  outs: [out(0.65, "Tu obtiens quelques avancées pour ton équipe. Ton patron te salue, ce qui est bien pire qu'un regard noir.", { repute: 4, courage: 3, bonte: 2, bonheur: 2 }), out(0.35, "Ton patron prend ça pour une déclaration de guerre. Les relations sont fraîches comme un frigo.", { repute: 2, courage: 3, perf: -8, bonheur: -2 })] });
reg({ id: "mutation", grp: "travail", cool: 5, w: 3, ic: "🚚", l: "Demander une mutation dans une autre ville", d: "Nouvelle ville, nouveaux collègues, mêmes cartons.", need: Object.assign({ ages: [22, 60] }, working), fit: (p) => (yearsInJob(p) >= 3 ? 1 : 0.2),
  outs: [out(0.75, "Tu déménages dans une nouvelle ville, tu t'y fais des amis, et tu découvres un pain au chocolat inattendu.", { city: true, raise: 0.05, bonheur: 3, courage: 2 }, true), out(0.25, "La mutation est refusée, mais tu gagnes une prime de consolation et un regard noir de la DRH.", { argent: 500, bonheur: -1 })] });
reg({ id: "teletravail", grp: "travail", cool: 3, w: 4, ic: "🏠", l: "Négocier le télétravail", d: "Du pyjama en visioconférence, mais en haut seulement.", need: Object.assign({ ages: [22, 62] }, working), fit: (p) => (["tech", "finance", "presse", "droit", "consultant", "media", "immo"].includes(p.job.track) ? 1.3 : 0.4),
  outs: [out(0.65, "Ton patron accepte. Tu travailles chez toi, trop et mal, mais en pantoufles.", { bonheur: 4, sante: 1, perf: 3 }), out(0.35, "On te répond qu'il faut « garder la dynamique d'équipe ». Tu retournes au bureau en maudissant l'open space.", { bonheur: -2 })] });

// ---------- fin de carrière ----------
reg({ id: "travail_retraite", grp: "travail", cool: 0, prio: 2, w: 10, ic: "🏖️", l: "Prendre ta retraite", d: "Après une vie de bureau, d'ateliers ou de chantiers, les pantoufles te font de l'œil.",
  need: { ages: [60, 90], job: true, noprison: true }, fit: (p) => (p.age >= 64 ? 3 : 1), scene: "job_retraite" });
}

// ---------- 40_argent ----------
{
// Argent, affaires et grandes fortunes. Chaque choix colle au niveau de vie du joueur.
const { reg, out, tier, net } = require("../lifekit");
const C = require("../core");

const adult = { ages: [18, 90], nostudy: true, noprison: true };

reg({ id: "epargne", grp: "argent", l: "Serrer la ceinture", ic: "🪙", d: "Chaque centime compte. Dépenses réduites.", need: adult, fx: { bonheur: -2, prudent: 2 }, hook: "save", w: 4, fit: (p) => (tier(p) <= 1 ? 1.8 : tier(p) >= 4 ? 0.1 : 0.8) });
reg({ id: "creer", grp: "argent", l: "Lancer son entreprise", ic: "🚀", d: "Tu tentes l'aventure du patron. Le secteur proposé dépend de ton profil et de ton budget.", need: { ages: [18, 70], nostudy: true, noprison: true, school: false, money: [5000, null], noasset: "entreprise" }, scene: "sys:startup", w: 6, cool: 3, fit: (p) => (p.traits.ambition >= 50 ? 1.5 : 0.8) });
reg({ id: "creer_autre", grp: "argent", l: "Monter une nouvelle société", ic: "🏗️", d: "Une de plus dans ton empire. Les banquiers te connaissent par ton prénom.", need: { ages: [22, 75], nostudy: true, noprison: true, money: [20000, null], asset: "entreprise" }, scene: "sys:startup", w: 4, cool: 3, fit: (p) => (tier(p) >= 3 ? 1.3 : 0) });
reg({ id: "immo_acheter", grp: "argent", l: "Acheter un logement", ic: "🏠", d: "Un toit à toi, un crédit qui n'est pas à toi.", need: { ages: [22, 80], nostudy: true, noprison: true, money: [25000, null], school: false }, scene: "achat_logement", cool: 4, w: 5, fit: (p) => (p.home === "own" ? 0.3 : 1.3) * (p.job || p.retired ? 1 : 0.5) });
reg({ id: "opportunite", grp: "argent", l: "Écouter une opportunité d'investissement", ic: "🎰", d: "Un ami d'ami connaît un super plan. Prudence recommandée, courage encouragé.", need: { ages: [20, 85], nostudy: true, noprison: true, money: [3000, null], school: false }, scene: "invest_opportunite", cool: 3, w: 5, fit: (p) => (p.traits.courage >= 45 ? 1.3 : 0.8) });
reg({ id: "vide_grenier", grp: "argent", l: "Faire un vide-grenier", ic: "🧺", d: "Tout ce qui ne sert à rien peut servir à quelqu'un d'autre.", need: { ages: [14, 95], noprison: true }, cool: 2, w: 4, fit: (p) => (tier(p) <= 2 ? 1.6 : 0.2),
  outs: [out(0.7, "Tu vends la moitié de ton grenier, dont un objet que tu avais oublié posséder. Les voisins repartent avec des trésors, et toi avec des billets.", { argent: 650, bonheur: 2 }), out(0.3, "Un acheteur te convainc de lui offrir trois lampes pour le prix d'un lustre. Tu as perdu, mais moins que lui.", { argent: 200, sociable: 1 })] });
reg({ id: "loto", grp: "argent", l: "Jouer au loto toute l'année", ic: "🎟️", d: "Les mêmes six numéros, ceux de l'anniversaire de ta tante.", need: { ages: [18, 95], noprison: true }, cost: 300, cool: 2, w: 3, fit: (p) => (tier(p) >= 4 ? 0.2 : 1),
  outs: [out(0.003, "Les numéros sortent. Ceux de ta tante. Tu gagnes une somme incroyable, et tu fais promettre à ton entourage de ne pas en parler. Tout le monde en parle.", { argent: 900000, bonheur: 15, repute: 4, pub: "🎟️ $nom gagne au loto, tout le monde en parle." }, true), out(0.05, "Tu touches trois bons numéros sur six. Le gain paie à peine les tickets, mais l'espoir est un revenu.", { argent: 450, bonheur: 3 }), out(0.947, "Tu perds, comme tout le monde. Tes tickets font un joli papier peint pour le vestibule.", { bonheur: -1 })] });
reg({ id: "casino", grp: "argent", l: "Passer tes soirées au casino", ic: "🎲", d: "Rouge ou noir, quitte ou double, un verre de trop.", need: { ages: [21, 85], noprison: true, money: [2000, null] }, tag: "mature", cost: 1000, cool: 3, w: 3, fit: (p) => (p.traits.courage >= 50 && p.traits.prudent < 55 ? 1.6 : 0.6),
  outs: [out(0.2, "La chance te sourit une nuit entière. Tu rentres avec les poches pleines et un sourire de gangster.", { argent: 6500, bonheur: 5, courage: 1 }, true), out(0.6, "Tu perds tout ce que tu avais emporté, et tu paies un taxi avec la monnaie.", { bonheur: -3, prudent: -1 }), out(0.2, "Tu joues sur tes dernières économies et la boule, cruelle, tombe de l'autre côté. Tu rentres à pied.", { argent: -1200, bonheur: -6, prudent: -2 }, true)] });
reg({ id: "brocante", grp: "argent", l: "Chiner en brocante", ic: "🪑", d: "Un meuble, un tableau, un trésor ou un vieux balai.", need: { ages: [16, 95], noprison: true }, cost: 150, cool: 2, w: 4, fit: (p) => (p.stats.intel >= 50 ? 1.2 : 0.8),
  outs: [out(0.1, "Tu trouves un tableau sous une pile de poêles. Un expert te regarde avec de grands yeux, et toi tu respires très fort.", { item: "tableau", bonheur: 5 }, true), out(0.4, "Tu repars avec une lampe, une théière et une chaise, tous trois étonnamment beaux.", { bonheur: 3, creatif: 1 }), out(0.5, "Tu rapportes un balai historique qui sent la forêt. Il est devenu l'âme de ta cuisine.", { bonheur: 1 })] });
reg({ id: "mecenat", grp: "argent", l: "Devenir mécène d'un jeune artiste", ic: "🖌️", d: "Tu finances un talent, il t'envoie des tableaux et des messages de gratitude.", need: { ages: [30, 95], noprison: true, money: [30000, null] }, cost: 12000, cool: 3, w: 4, fit: (p) => (tier(p) >= 3 ? 1.5 : 0),
  outs: [out(0.25, "Ton protégé devient célèbre. Tu possèdes ses premiers tableaux, et il t'invite aux vernissages en te présentant comme son mentor.", { item: "tableau_maitre", repute: 6, bonheur: 5, bonte: 2 }, true), out(0.75, "Ton protégé peint de magnifiques fruits en colère. La maison est pleine de tableaux, ton compte, lui, est moins plein.", { repute: 3, creatif: 2, bonte: 2, bonheur: 3 })] });
reg({ id: "gala", grp: "social", l: "Organiser un gala de charité", ic: "🥂", d: "Smokings, enchères, caviar et une très belle cause.", need: { ages: [30, 95], noprison: true, money: [50000, null] }, cost: 15000, cool: 3, w: 4, fit: (p) => (tier(p) >= 3 ? 1.5 : 0),
  outs: [out(0.85, "Le gala est un triomphe. Les caisses se remplissent, le champagne aussi. Ton nom est cité dans tous les journaux mondains.", { repute: 9, bonte: 3, bonheur: 4, sociable: 2 }, true), out(0.15, "Le traiteur oublie le dessert, l'orchestre joue faux, un invité tombe dans la fontaine. Ça fait la une, et ça se rit.", { repute: 4, bonheur: 2 }, true)] });
reg({ id: "golf", grp: "loisir", l: "Te mettre au golf", ic: "⛳", d: "Un club sélect, des polos pastel et des affaires qui se règlent entre le trou sept et le trou huit.", need: { ages: [35, 90], noprison: true, money: [30000, null] }, cost: 3500, cool: 3, w: 4, fit: (p) => (tier(p) >= 3 ? 1.4 : 0),
  outs: [out(0.7, "Tu apprends à frapper une balle qui n'avance pas. Les contacts, eux, avancent bien. Tu rentres avec trois cartes de visite et un début de coup de soleil.", { ambition: 2, sociable: 2, bonheur: 3, sport: 1 }), out(0.3, "Ton premier coup envoie la balle dans la voiture du président du club. Il en rit, et t'invite à dîner.", { repute: 2, bonheur: 4, courage: 1 }, true)] });
reg({ id: "fondation", grp: "argent", l: "Créer une fondation à ton nom", ic: "🏛️", d: "Ton nom sur une plaque, une cause à défendre et un comptable qui sourit.", need: { ages: [40, 95], noprison: true, money: [200000, null] }, cost: 80000, cool: 6, w: 2, fit: (p) => (tier(p) >= 4 ? 1.4 : 0),
  outs: [out(1, "Ta fondation voit le jour avec une cérémonie, un buffet et un discours émouvant. Tu entres dans les livres d'histoire locale.", { repute: 14, bonte: 6, bonheur: 6, pub: "🏛️ $nom crée une fondation à son nom." }, true)] });
reg({ id: "collection_art", grp: "argent", l: "Constituer une collection d'art", ic: "🖼️", d: "Des cadres, des alarmes et un assureur qui transpire.", need: { ages: [30, 95], noprison: true, money: [40000, null] }, cost: 25000, cool: 4, w: 3, fit: (p) => (tier(p) >= 3 ? 1.2 : 0),
  outs: [out(0.3, "Une de tes acquisitions s'envole aux enchères. Ton œil est reconnu, ton salon est photographié.", { item: "tableau_maitre", repute: 5, bonheur: 4 }, true), out(0.7, "Tes tableaux sont beaux, mais pas assez connus. Ils seront plus chers dans cinquante ans, quand tu n'y seras plus.", { item: "tableau", creatif: 2, bonheur: 2 })] });
reg({ id: "vignoble", grp: "argent", l: "Acheter un vignoble", ic: "🍇", d: "Un domaine, des rangs de vigne et un chat de cave.", need: { ages: [35, 90], noprison: true, money: [150000, null] }, cost: 120000, cool: 8, w: 2, fit: (p) => (tier(p) >= 4 ? 1.3 : 0),
  outs: [out(0.7, "Ton premier millésime est correct. Tu l'appelles « Château Fantôme » et il se vend mieux que prévu.", { item: "vignoble", bonheur: 5, creatif: 2 }, true), out(0.3, "La grêle détruit la récolte. Heureusement, il y a toujours le raisin sec.", { item: "vignoble", bonheur: 1 })] });
reg({ id: "yacht", grp: "argent", l: "Acheter un yacht", ic: "🛥️", d: "Un pont, une piscine, un équipage qui te sourit pour des raisons contractuelles.", need: { ages: [30, 90], noprison: true, money: [900000, null] }, cost: 600000, cool: 10, w: 2, fit: (p) => (tier(p) >= 5 ? 1.5 : 0),
  outs: [out(1, "Tu baptises ton yacht d'un nom ridicule, mais en lettres dorées. Les paparazzis passent désormais leurs étés dans l'eau.", { item: "yacht", bonheur: 6, repute: 4 }, true)] });
reg({ id: "ecurie", grp: "argent", l: "Acheter un cheval de course", ic: "🐎", d: "Quatre jambes, un jockey, de grands rêves et une facture d'avoine.", need: { ages: [30, 90], noprison: true, money: [100000, null] }, cost: 50000, cool: 6, w: 2, fit: (p) => (tier(p) >= 4 ? 1.2 : 0),
  outs: [out(0.15, "Ton cheval gagne une course célèbre ! Tu embrasses ton jockey, puis le cheval, puis le bookmaker.", { item: "cheval", argent: 120000, repute: 6, bonheur: 8 }, true), out(0.85, "Ton cheval arrive avant-dernier dans une course de quatre. Il mange très bien, ça compte.", { item: "cheval", bonheur: 2 })] });
reg({ id: "ile_privee", grp: "argent", l: "Acheter une île privée", ic: "🏝️", d: "Un caillou au soleil, une plage, un cocotier qui t'appartient.", need: { ages: [35, 95], noprison: true, money: [3000000, null] }, cost: 2500000, cool: 15, w: 1, fit: (p) => (tier(p) >= 5 ? 1.3 : 0),
  outs: [out(1, "Tu es propriétaire d'une île. Tu en fais le tour en dix minutes, et tu te sens plus riche à chaque pas.", { item: "ile", bonheur: 8, repute: 5, pub: "🏝️ $nom s'offre une île privée." }, true)] });
reg({ id: "fiscalite", grp: "argent", l: "Optimiser un peu trop ton impôt", ic: "🧮", d: "Une société écran, un compte lointain, un comptable qui chuchote.", need: { ages: [30, 90], noprison: true, money: [80000, null] }, tag: "mature", cool: 4, w: 3, fit: (p) => (tier(p) >= 4 && p.traits.honnete < 60 ? 1.5 : 0),
  outs: [out(0.65, "L'opération passe inaperçue. Tu économises une jolie somme, et ta conscience se dissout lentement dans l'eau de mer.", { argent: 25000, honnete: -4, bonheur: 1 }), out(0.35, "Un contrôle fiscal sonne à ta porte à six heures du matin. L'amende est salée, la presse, curieuse.", { argent: -30000, honnete: -4, repute: -8, bonheur: -5 }, true)] });
}

// ---------- 50_sante_loisirs ----------
{
// Santé, sport, voyages, culture et passions. Les propositions suivent la forme, l'âge et le portefeuille.
const { reg, out, tier, sporty, artsy, brainy } = require("../lifekit");
const C = require("../core");

const any = { ages: [10, 120], noprison: true };
const grown = { ages: [18, 120], noprison: true };

// ---------- santé et sport ----------
reg({ id: "soigner", grp: "sante", l: "Prendre soin de soi", ic: "🧘", d: "Médecin, repos, vrais légumes.", need: { ages: [10, 120], noprison: true }, fx: { sante: 6, bonheur: 2 }, cost: 400, hook: "care", w: 5, cool: 1, fit: (p) => (p.stats.sante < 45 ? 3.5 : p.stats.sante < 65 ? 1.5 : 0.4) });
reg({ id: "sport", grp: "sante", l: "Remise en forme", ic: "🏋️", d: "Footing, salle, pas de gâteaux. Ton corps change, et ton charme monte avec ta forme.", need: { ages: [16, 100], noprison: true }, fx: { sport: 6, sante: 3, bonheur: 1, charme: 3 }, hook: "gym", w: 5, cool: 1, fit: (p) => (p.stats.sport < 40 ? 2.4 : p.stats.sport < 60 ? 1.2 : 0.3) });
reg({ id: "yoga", grp: "sante", l: "Se mettre au yoga", ic: "🧘‍♀️", d: "Chien tête en bas, esprit tête en l'air.", need: any, cost: 200, cool: 4, w: 3, fit: (p) => (p.age >= 25 ? 1 : 0.4),
  outs: [out(0.7, "Tu apprends à respirer, ce qui est plus difficile qu'il n'y paraît. Ton dos te dit merci.", { sante: 3, bonheur: 3, prudent: 1 }), out(0.3, "Tu te coinces le dos en posture de la cigogne. Tu restes zen, par obligation.", { sante: -1, bonheur: 2 })] });
reg({ id: "check_up", grp: "sante", l: "Faire un bilan de santé complet", ic: "🩺", d: "Une prise de sang, un test d'effort et un médecin qui note tout.", need: { ages: [35, 120], noprison: true }, cost: 500, cool: 4, w: 4, fit: (p) => (p.age >= 50 ? 2 : p.stats.sante < 60 ? 1.8 : 0.9),
  outs: [out(1, "Le médecin te félicite de tes bonnes habitudes, puis il rature la moitié de ce que tu lui as raconté. Tu repars avec une ordonnance de bonne conduite.", { sante: 3, flag: { check_up: 3 } })] });
reg({ id: "arret_tabac", grp: "sante", l: "Arrêter de fumer", ic: "🚭", d: "Un patch, une volonté, une envie qui rôde dans l'escalier.", need: { ages: [16, 100], noprison: true, flag: "fumeur" }, cool: 1, w: 8, ic2: "", cost: 150,
  outs: [out(0.55, "Tu tiens bon, et après un hiver de courage, tu ne touches plus à une cigarette. Tes poumons te remercient en silence.", { unflag: "fumeur", sante: 5, bonheur: 2, courage: 2 }, true), out(0.45, "Tu rechutes dès le troisième mois, mais tu as fait une jolie pause.", { sante: 1 })] });
reg({ id: "cure", grp: "sante", l: "Faire une cure thermale", ic: "♨️", d: "Bains chauds, massages et robes de chambre blanches comme des nuages.", need: { ages: [45, 120], noprison: true }, cost: 2500, cool: 3, w: 4, fit: (p) => (p.stats.sante < 70 && tier(p) >= 2 ? 1.8 : 0),
  outs: [out(1, "Tu reviens de la cure avec la peau douce et l'esprit léger. Tu as même fini par aimer l'eau qui sent l'œuf.", { sante: 6, bonheur: 5 })] });
reg({ id: "competition", grp: "sport", l: "Participer à une compétition sportive", ic: "🥇", d: "Un dossard, un chrono et des adversaires qui s'échauffent en te regardant.", need: { ages: [12, 48], noprison: true, stat: { sport: [58, null] } }, cool: 2, w: 6, fit: (p) => (sporty(p) ? 1.8 : 0),
  outs: [out((p) => 0.2 + (p.stats.sport - 55) / 150, "Tu montes sur le podium ! La médaille est lourde et le champagne léger. Le journal local te consacre un article avec ta mauvaise photo.", { sport: 3, repute: 5, bonheur: 6, ambition: 2 }, true), out(0.55, "Tu termines en milieu de peloton, avec un sourire de survivant.", { sport: 2, bonheur: 3, sante: -1 }), out(0.15, "Une entorse t'arrête en plein élan. La saison est compromise, ta fierté aussi.", { sport: -2, sante: -4, bonheur: -3 })] });
reg({ id: "marathon", grp: "sport", l: "Courir un marathon", ic: "🏃", d: "Quarante-deux kilomètres et un peu plus, pour le plaisir.", need: { ages: [18, 60], noprison: true, stat: { sport: [48, null] } }, cool: 3, w: 4, fit: (p) => (p.stats.sport >= 55 ? 1.5 : 0.8),
  outs: [out(0.8, "Tu franchis la ligne d'arrivée sur les genoux, avec une couverture de survie et des larmes de fierté.", { sport: 4, courage: 3, bonheur: 5, repute: 2 }, true), out(0.2, "Tu abandonnes au trentième kilomètre pour t'asseoir sur un banc et manger une banane. Un grand moment.", { sport: 2, bonheur: 1 })] });
reg({ id: "trek", grp: "voyage", l: "Partir en trek en montagne", ic: "🏔️", d: "Quinze jours à pied, avec un sac qui pèse comme un cousin.", need: { ages: [18, 65], noprison: true, stat: { sport: [50, null] } }, cost: 1200, cool: 3, w: 4, fit: (p) => (sporty(p) ? 1.6 : 0.7),
  outs: [out(0.8, "Tu vois des sommets, un lever de soleil et un marmot de montagne qui vole ton sandwich. Tu reviens plus fort et plus léger.", { sport: 3, courage: 3, bonheur: 6 }), out(0.2, "Un brouillard t'oblige à passer la nuit dans un refuge où un inconnu ronfle sur la musique de Beethoven.", { sport: 2, courage: 3, bonheur: 3 })] });
reg({ id: "ski", grp: "voyage", l: "Partir au ski", ic: "⛷️", d: "Une semaine de neige, de vin chaud et de chutes spectaculaires.", need: { ages: [10, 75], noprison: true }, cost: 1800, cool: 3, w: 4, fit: (p) => (tier(p) >= 2 && p.stats.sport >= 40 ? 1.2 : 0),
  outs: [out(0.75, "Tu descends les pistes avec plus de style que prévu, et tu remontes à pied, avec plus de bonne humeur que de souffle.", { sport: 2, bonheur: 5, sociable: 1 }), out(0.25, "Une luge sans freins t'envoie dans une meule de foin. Tu rentres avec une jambe bleue et un surnom.", { sante: -3, bonheur: 3, courage: 1 })] });

// ---------- voyages selon le niveau de vie ----------
reg({ id: "voyage_camping", grp: "voyage", l: "Partir camper", ic: "⛺", d: "Une tente, un réchaud et des étoiles à volonté.", need: { ages: [14, 100], noprison: true }, cost: 250, cool: 2, w: 5, fit: (p) => (tier(p) <= 1 ? 1.6 : tier(p) === 2 ? 0.8 : 0.2),
  outs: [out(1, "Tu dors sous la tente, tu cuisines au feu de camp, et tu apprends à reconnaître trois constellations dont une inventée.", { bonheur: 5, sport: 1, sociable: 1 })] });
reg({ id: "voyage", grp: "voyage", l: "Voyager", ic: "✈️", d: "Tu pars loin. Coût de 3 500 €.", need: { ages: [14, 100], noprison: true }, cost: 3500, fx: { bonheur: 6, intel: 1, sociable: 1 }, hook: "trip", cool: 2, w: 5, fit: (p) => (tier(p) === 2 ? 1.4 : tier(p) === 3 ? 0.7 : tier(p) <= 1 ? 0.5 : 0.2) });
reg({ id: "voyage_luxe", grp: "voyage", l: "Un voyage de luxe", ic: "🏝️", d: "Hôtel cinq étoiles, plage privée et serviettes en forme de cygnes.", need: { ages: [18, 100], noprison: true }, cost: 15000, fx: { bonheur: 9, sante: 1, charme: 1 }, hook: "trip", cool: 2, w: 5, fit: (p) => (tier(p) === 3 ? 1.6 : tier(p) === 4 ? 1 : 0) });
reg({ id: "voyage_fou", grp: "voyage", l: "Un tour du monde en jet privé", ic: "🛩️", d: "Dix pays en dix jours, avec un cuisinier à bord.", need: { ages: [25, 100], noprison: true }, cost: 90000, fx: { bonheur: 12, charme: 2, repute: 3 }, hook: "trip", cool: 2, w: 4, fit: (p) => (tier(p) >= 4 ? 1.5 : 0) });
reg({ id: "fete", grp: "loisir", l: "Faire la fête", ic: "🎉", d: "Tu vis à fond. Le portefeuille et le foie trinquent.", need: { ages: [16, 65], nostudy: true, noprison: true }, cost: 1500, fx: { bonheur: 5, sante: -2, sociable: 2, prudent: -2 }, hook: "party", cool: 1, w: 5, fit: (p) => (tier(p) <= 2 && p.age < 40 ? 1.2 : 0.4) });
reg({ id: "soiree_mondaine", grp: "loisir", l: "Enchaîner les soirées mondaines", ic: "🍾", d: "Cocktails, photographes et gens qu'on ne reconnaît qu'à leurs lunettes.", need: { ages: [20, 90], noprison: true }, cost: 9000, fx: { bonheur: 5, repute: 4, sante: -2, charme: 1, sociable: 2 }, hook: "party", cool: 2, w: 5, fit: (p) => (tier(p) >= 3 ? 1.5 : 0) });

// ---------- culture et passions ----------
reg({ id: "musee", grp: "culture", l: "Faire le tour des musées", ic: "🏛️", d: "Des salles, des tableaux et une envie de s'asseoir sur chaque banc.", need: any, cost: 150, cool: 3, w: 3, fit: (p) => (brainy(p) || artsy(p) ? 1.3 : 0.8),
  outs: [out(0.8, "Tu apprends plein de choses, que tu oublieras la semaine prochaine, et d'autres que tu raconteras toute ta vie.", { intel: 3, creatif: 2, bonheur: 3 }), out(0.2, "Tu t'endors sur un banc à côté d'une statue romaine. Elle te regarde avec bienveillance.", { intel: 1, bonheur: 2 })] });
reg({ id: "ecrire_livre", grp: "arts", l: "Écrire un roman", ic: "📚", d: "Trois cents pages, un héros mélancolique et un éditeur introuvable.", need: { ages: [18, 100], noprison: true, tr: { creatif: [52, null] } }, cool: 4, w: 3, fit: (p) => (artsy(p) ? 1.8 : 0.7),
  outs: [out(0.1, "Un éditeur te répond ! Ton roman est publié, il se vend modestement, et tu fais une séance de dédicace devant sept lecteurs fidèles.", { argent: 3500, creatif: 4, repute: 5, bonheur: 7 }, true), out(0.35, "Tu finis ton roman. Tu l'envoies à vingt maisons d'édition, qui répondent avec une politesse implacable.", { creatif: 3, bonheur: 2, ambition: 1 }), out(0.55, "Tu écris les cent premières pages, puis tu découvres que ton héros est insupportable. Tu ranges le tout dans un tiroir.", { creatif: 2, bonheur: 0 })] });
reg({ id: "peindre", grp: "arts", l: "T'enfermer dans l'atelier de peinture", ic: "🎨", d: "De la peinture partout, y compris sur le chat.", need: { ages: [12, 100], noprison: true }, cost: 250, cool: 3, w: 3, fit: (p) => (artsy(p) ? 1.8 : 0.6),
  outs: [out(0.15, "Une de tes toiles est remarquée dans une expo collective. Un collectionneur l'achète en te disant qu'elle lui rappelle sa grand-mère.", { argent: 1800, creatif: 3, repute: 3, bonheur: 5 }, true), out(0.85, "Tu peins une année entière. Tes tableaux sont beaux ou curieux, selon la lumière et l'invité.", { creatif: 4, bonheur: 4 })] });
reg({ id: "instrument", grp: "arts", l: "Apprendre un instrument", ic: "🎻", d: "Gammes, voisins agacés et un jour peut-être une vraie mélodie.", need: { ages: [8, 100], noprison: true }, cost: 300, cool: 3, w: 3, fit: (p) => (p.traits.creatif >= 45 ? 1.3 : 0.8),
  outs: [out(0.8, "Tu apprends tes premiers morceaux. Les voisins, après un temps de souffrance, sont devenus fans.", { creatif: 4, intel: 1, bonheur: 4 }), out(0.2, "Tu joues si faux que le chat quitte la maison. Il revient trois semaines plus tard, vengeur.", { creatif: 2, bonheur: 1 })] });
reg({ id: "cuisine", grp: "culture", l: "Prendre des cours de cuisine", ic: "🍳", d: "Béchamel, soufflé, couteau bien tenu.", need: { ages: [12, 100], noprison: true }, cost: 250, cool: 3, w: 4,
  outs: [out(0.75, "Tu deviens un redoutable cuisinier ou une redoutable cuisinière. Tes dîners rendent tout le monde heureux, et le four, nerveux.", { creatif: 3, charme: 1, bonheur: 4 }), out(0.25, "Ton soufflé s'effondre devant les invités. La rumeur dit qu'il était éclatant avant de tomber.", { creatif: 2, bonheur: 2 })] });
reg({ id: "jardinage", grp: "loisir", l: "Cultiver un potager", ic: "🥕", d: "Radis, tomates, limaces pas coopératives.", need: { ages: [20, 120], noprison: true }, cost: 100, cool: 2, w: 4, fit: (p) => (p.age >= 50 ? 1.8 : 0.8),
  outs: [out(0.8, "Tes tomates sont magnifiques. Tu les distribues à tout le quartier, avec une fierté silencieuse.", { sante: 2, bonheur: 4, bonte: 1 }), out(0.2, "Les limaces mangent tout. Tu leur écris une lettre ouverte, qu'elles ne lisent pas.", { bonheur: 1 })] });
reg({ id: "langue", grp: "culture", l: "Apprendre une langue étrangère", ic: "🗣️", d: "Un manuel, une application, une chouette qui te harcèle.", need: { ages: [10, 100], noprison: true }, cost: 200, cool: 3, w: 3, fit: (p) => (brainy(p) ? 1.4 : 0.9),
  outs: [out(1, "Tu parles désormais une langue de plus, au moins assez pour commander un café et vexer un serveur.", { intel: 3, charme: 1, bonheur: 3 })] });
reg({ id: "echecs", grp: "culture", l: "Rejoindre un club d'échecs", ic: "♟️", d: "Une partie, un silence, un grand frisson de bluff.", need: { ages: [8, 120], noprison: true }, cool: 3, w: 3, fit: (p) => (brainy(p) ? 1.6 : 0.7),
  outs: [out(0.7, "Tu progresses de partie en partie, jusqu'à battre un vieux sage qui n'a pas cligné des yeux depuis 1998.", { intel: 3, prudent: 1, bonheur: 3 }), out(0.3, "Tu te fais battre par un enfant de neuf ans en onze coups. C'est l'humiliation, mais aussi la leçon.", { intel: 2, bonheur: -1, courage: 1 })] });
reg({ id: "benevolat", grp: "social", l: "Bénévolat", ic: "🤲", d: "Tu donnes ton temps. La réputation suit.", need: { ages: [14, 100], noprison: true }, fx: { repute: 5, bonte: 3, bonheur: 2 }, w: 4, cool: 1, fit: (p) => (p.traits.bonte >= 52 ? 1.5 : 0.8) });
reg({ id: "politique_locale", grp: "social", l: "Te présenter aux municipales", ic: "🗳️", d: "Affiches, poignées de main et promesses sur les trottoirs.", need: { ages: [25, 80], noprison: true, nostudy: true }, cool: 5, w: 3, fit: (p) => (p.stats.charme >= 55 && p.traits.ambition >= 50 ? 1.6 : 0.5),
  outs: [out((p) => 0.25 + (p.stats.charme - 50) / 200 + (p.stats.repute - 50) / 300, "Tu es élu(e) conseiller municipal avec 52 pour cent des voix. Tu inaugures deux ronds-points avant le premier mois.", { repute: 7, ambition: 3, bonheur: 5, job: { track: "politique", level: 1, mul: 1 } }, true), out(0.65, "Tu perds de douze voix. Ton principal rival te serre la main avec un sourire qui voudrait dire beaucoup.", { repute: 2, ambition: 1, bonheur: -3 })] });
reg({ id: "permis", grp: "loisir", l: "Passer le permis de conduire", ic: "🚗", d: "Créneaux, rond-point, inspecteur au regard de fer.", need: { ages: [17, 35], noprison: true, noflag: "permis" }, cost: 1400, cool: 1, w: 8, fit: (p) => (p.age >= 18 ? 1.4 : 0.9),
  outs: [out(0.62, "Tu décroches ton permis du premier coup, devant un inspecteur qui a perdu le sourire dans les années quatre-vingt.", { flag: "permis", bonheur: 5, courage: 1 }, true), out(0.38, "Tu rates le permis à cause d'un stop. Un stop, un seul, que tu as traité avec indulgence.", { bonheur: -3 })] });
reg({ id: "demenager", grp: "loisir", l: "Déménager dans une autre ville", ic: "📦", d: "Des cartons, une nouvelle boulangerie, un nouveau voisin pas encore décodé.", need: { ages: [20, 85], noprison: true, nostudy: true }, cost: 1500, cool: 5, w: 3,
  outs: [out(0.75, "Tu t'installes dans ta nouvelle ville. Le pain au chocolat y est plus ou moins pareil, mais le chat adore le balcon.", { city: true, bonheur: 3, courage: 2 }), out(0.25, "Le déménageur perd ta table. Tu la retrouves trois mois plus tard dans une brocante, où elle te reconnaît.", { city: true, bonheur: 2 })] });
}
