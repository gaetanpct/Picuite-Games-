// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 85_crime ----------
{
// Combines douteuses, justice, prison
const { ev, flash, O, C, D } = require("../kit");

ev("tentation_fraude", {
  ages: [20, 65], tags: ["mature", "argent"], ic: "🕶️💼", w: 3, need: { job: { illicit: false, min: 1 } }, roll: { somme: [5000, 60000, 5000] },
  t: "Dans les comptes de ton entreprise, tu repères une faille. Avec un peu d'audace, $somme pourraient atterrir dans ta poche, sans que personne n'y voie goutte.",
  c: [
    C("Tenter le coup", "🤑", [O(0.55, "Ça passe. Tu planques le magot, la boule au ventre.", { argent: (p, x) => x.vals.somme, honnete: -6, flag: "fraudeur" }), O(0.45, "Tu es démasqué{|e}. L'affaire fait grand bruit.", { fire: true, prison: 2, honnete: -6, repute: -10, bonheur: -6, pub: "🚨 $nom arrêté pour fraude dans son entreprise." })], { risk: 2 }),
    D("Signaler la faille", "🛡️", "Ta hiérarchie te remercie. Tu reçois une prime.", { honnete: 5, argent: 800, repute: 3, perf: 5 }),
    D("Ne rien faire", "🙈", "Tu fermes l'ordinateur. Ta conscience est tranquille.", { honnete: 1 }),
  ],
});

ev("arnaque_en_ligne", {
  ages: [18, 85], tags: ["mature", "argent"], ic: "💻🎣", w: 4, need: { money: [500, null] }, roll: { somme: [300, 6000, 100] },
  t: "Un message te promet un rendement miraculeux de 400 % en trois jours. L'expéditeur est un prince, un ministre ou un lapin de Pâques, on ne sait pas trop.",
  c: [
    C("Envoyer l'argent", "💸", [O(0.1, "Surprise, ça marche ! Tu doubles ta mise.", { argent: (p, x) => x.vals.somme, bonheur: 3 }), O(0.9, "Évidemment, il s'agissait d'une arnaque. Tu perds tout.", { argent: (p, x) => -x.vals.somme, bonheur: -4, prudent: 3 })], { cost: 300, risk: 2 }),
    D("Signaler le message", "🚩", "Tu fais ton devoir de citoyen. Le lapin de Pâques est furieux.", { prudent: 2, honnete: 1 }),
    D("Supprimer et passer à autre chose", "🗑️", "Tu as bien fait.", { prudent: 2 }),
  ],
});

ev("controle_police_route", {
  ages: [18, 80], tags: ["mature"], ic: "🚓🚦", w: 4, need: { asset: "voiture" },
  t: "Un gendarme t'arrête sur le bord de la route. Contrôle de papiers, alcoolémie, extincteur périmé. Le gendarme te regarde longuement.",
  c: [
    D("Coopérer calmement", "🙂", "Tout est en règle. Il te souhaite une bonne journée.", { prudent: 1, honnete: 1 }),
    C("Tenter de le soudoyer", "💶", [O(0.15, "Il accepte. Tu le regrettes tout de suite.", { argent: -100, honnete: -4, record: 1 }), O(0.85, "Il se fâche et te colle une amende majorée.", { argent: -450, honnete: -3, record: 1, repute: -2 })], { risk: 2 }),
    D("Plaisanter pour détendre l'atmosphère", "😄", "Il rit et te laisse repartir avec un avertissement.", { charme: 2, sociable: 1 }),
  ],
});

ev("vol_a_letalage", {
  ages: [12, 60], tags: ["mature"], ic: "🛍️🥷", w: 3,
  t: "Dans un magasin, un objet magnifique te tend les bras. Personne ne regarde. Le vigile mange un sandwich et le caissier rêve de vacances.",
  c: [
    C("Le glisser dans ta poche", "🤫", [O(0.6, "Personne n'a rien vu. Tu repars avec un trésor... et une mauvaise conscience.", { argent: 80, honnete: -4, bonheur: 1 }), O(0.4, "Le vigile te rattrape. Honte et amende.", { argent: -200, honnete: -3, repute: -4, record: 1 })], { risk: 2 }),
    D("Acheter l'objet", "💳", "Tu paies. Le caissier sourit.", { argent: -80, honnete: 2 }),
    D("Partir sans rien", "🚶", "Tu résistes à l'appel de l'objet.", { prudent: 2 }),
  ],
});

ev("cambriolage_subi", {
  ages: [20, 90], tags: ["mature", "argent"], ic: "🚪🏴‍☠️", w: 3, need: { net: [10000, null] }, roll: { somme: [800, 8000, 100] },
  t: "Tu rentres chez toi. La porte est entrouverte, le salon sens dessus dessous, et la télé a disparu. Le cambrioleur a laissé un mot, « merci pour le fromage ».",
  c: [
    D("Déclarer le vol à l'assurance", "📋", "L'assurance rembourse une partie. Il faut remplir sept formulaires.", { argent: (p, x) => -x.vals.somme / 3, prudent: 2, bonheur: -3 }),
    C("Mener ta propre enquête", "🔎", [O(0.3, "Tu retrouves le coupable grâce à une empreinte de basket. Tu récupères tes biens.", { argent: 0, courage: 3, repute: 3, bonheur: 3 }), O(0.7, "Tu piétines les indices, la police te supplie d'arrêter.", { argent: (p, x) => -x.vals.somme / 2, bonheur: -3 })]),
    D("Installer une alarme", "🔔", "Tu te sens plus tranquille, ton portefeuille un peu moins.", { argent: (p, x) => -x.vals.somme / 8 - 300, prudent: 3 }),
  ],
});

ev("braquage_banque_idee", {
  ages: [18, 55], tags: ["mature"], ic: "🏦🎭", w: 2, need: { stat: { courage: [50, null] } }, who: { ami: "friend" },
  t: "$ami te dévoile un plan, braquer la petite banque de $ville. Il a déjà des masques en forme de canard. Un plan « sans risque » d'après lui.",
  c: [
    C("Participer au braquage", "🦆", [O(0.35, "Le plan fonctionne étrangement bien. Un butin gras vous attend.", { argent: 28000, honnete: -8, courage: 3, flag: "braqueur", rel: { ami: 12 } }), O(0.65, "La police vous cueille au petit déjeuner.", { prison: 4, honnete: -8, repute: -12, bonheur: -8, pub: "🚨 $nom arrêté après un braquage de banque raté." })], { risk: 3 }),
    D("Dénoncer le plan", "📞", "Ton ami est arrêté. Tu as la conscience tranquille, mais plus d'ami.", { honnete: 6, rel: { ami: -30 }, repute: 2 }),
    D("Refuser et l'en dissuader", "🙅", "Il rit et change de sujet. Pour l'instant.", { honnete: 3, prudent: 3 }),
  ],
});

ev("proces_temoin", {
  ages: [20, 80], tags: ["mature"], ic: "⚖️🗣️", w: 3,
  t: "Tu es convoqué{|e} comme témoin dans un procès, car tu as vu un voisin sortir d'une maison en feu en portant un perroquet. Le tribunal veut connaître ta version.",
  c: [
    D("Dire la vérité", "🙋", "Tu témoignes honnêtement. Le perroquet est acquitté.", { honnete: 4, repute: 2 }),
    C("Déformer légèrement les faits", "🎭", [O(0.5, "Personne ne remarque tes arrangements.", { honnete: -3 }), O(0.5, "Parjure découvert, tu écopes d'une amende.", { argent: -1500, honnete: -5, record: 1, repute: -4 })], { risk: 1 }),
    D("Ne pas te présenter", "🙈", "Tu reçois une amende pour absence.", { argent: -200, honnete: -1 }),
  ],
});

ev("evasion_prison_idee", {
  ages: [18, 70], tags: ["mature"], ic: "⛓️🪜", w: 4, need: { prison: true },
  t: "Un codétenu murmure qu'il a un plan d'évasion en trois étapes, un tunnel creusé avec une cuillère. Il en est à la huitième cuillère.",
  c: [
    C("Tenter l'évasion", "🏃", [O(0.2, "L'évasion réussit ! Tu cours comme jamais.", { free: true, courage: 5, honnete: -4, flag: "evade", bonheur: 5, record: 1 }), O(0.8, "Tu es rattrapé{|e}. Ta peine augmente.", { prison: 2, bonheur: -5, honnete: -2 })], { risk: 3 }),
    D("Refuser et se tenir tranquille", "😇", "Tu purges ta peine avec sérieux, le gardien te remarque.", { prudent: 3, honnete: 1, bonheur: 0 }),
    D("Dénoncer le plan", "📣", "Le directeur te remercie. Tes codétenus un peu moins.", { honnete: 3, repute: -2, bonheur: -1 }),
  ],
});

ev("prison_atelier", {
  ages: [18, 90], tags: ["mature"], ic: "🛠️⛓️", w: 6, need: { prison: true },
  t: "L'établissement propose des ateliers, menuiserie, informatique, théâtre, cuisine. On t'assure que « ça aide à se réinsérer ».",
  c: [
    D("Suivre l'atelier de cuisine", "🍳", "Tu confectionnes des gratins mémorables.", { creatif: 3, bonheur: 3, intel: 1 }),
    D("Passer un diplôme", "🎓", "Un diplôme de plus à ton actif, signé par le directeur.", { intel: 3, ambition: 2, dipl: "brevet", bonheur: 2 }),
    D("Faire du sport dans la cour", "🏋️", "Tes biceps font trembler la cour.", { sport: 4, sante: 2, courage: 1 }),
    D("Ne rien faire", "😴", "Le temps s'étire. Les jours se ressemblent.", { bonheur: -3 }),
  ],
});

ev("prison_visite", {
  ages: [18, 90], tags: ["mature", "famille"], ic: "👨‍👩‍👧⛓️", w: 4, need: { prison: true, rel: "family" }, who: { proche: "parent" },
  t: "Au parloir, $proche t'apporte une tarte aux pommes, que le surveillant fouille longuement. Tu manges un bout à travers la vitre, les yeux humides.",
  c: [
    D("Remercier avec chaleur", "🫂", "Tu te sens moins seul{|e}. La peine est un peu plus douce.", { bonheur: 5, bonte: 2, rel: { proche: 10 } }),
    D("Reprocher à la famille son absence", "😡", "La visite se termine en dispute.", { bonheur: -3, rel: { proche: -12 } }),
  ],
});

ev("prison_gang_offre", {
  ages: [18, 65], tags: ["mature"], ic: "🕶️⛓️", w: 4, need: { prison: true },
  t: "Un caïd du préau t'invite à rejoindre son clan. Il dispose de cigarettes, de protection et d'une réputation redoutable. Il aime aussi le scrabble.",
  c: [
    C("Rejoindre le clan", "🤝", [O(0.6, "On te respecte, mais les ennuis ne sont jamais loin.", { repute: 2, courage: 3, honnete: -3, flag: "milieu_contact", sante: -1 }), O(0.4, "Une bagarre éclate. Tu perds des dents.", { sante: -6, bonheur: -3, prison: 1 })], { risk: 2 }),
    D("Refuser poliment", "🙏", "Il hausse les épaules. Tu restes à l'écart.", { prudent: 2, honnete: 1 }),
    D("Jouer au scrabble avec lui", "🔤", "Une amitié improbable naît autour d'un mot de sept lettres.", { creatif: 2, bonheur: 3, intel: 1 }),
  ],
});

ev("sortie_prison_reinsertion", {
  ages: [18, 90], tags: ["mature", "travail"], ic: "🔓🌅", w: 8, need: { flag: "ex_detenu", noprison: true, nojob: true }, once: false, cool: 4,
  t: "Te voilà libre, avec un casier et un sac de vêtements. Les employeurs sont frileux, les voisins aussi. Un nouveau départ est possible, avec un peu d'aide.",
  c: [
    D("Chercher un emploi honnête", "📬", "Après des semaines de refus, une petite entreprise te donne ta chance.", { honnete: 3, ambition: 2, bonheur: 3, jobHunt: true }),
    D("Retourner dans le milieu", "🕶️", "Les anciennes connaissances t'accueillent à bras ouverts.", { honnete: -3, job: "crime:0", bonheur: 0 }),
    D("Créer son petit commerce", "🧺", "Une carriole de fruits au marché. Modeste mais à toi.", { ambition: 2, creatif: 2, job: "libre:0", bonheur: 3 }),
  ],
});

ev("justice_amende_radar", {
  ages: [18, 85], tags: ["mature"], ic: "📸🚗", w: 4, need: { asset: "voiture" },
  t: "Un flash éclate sur la route de campagne. Ton visage grimaçant va finir sur une lettre recommandée avec une photo peu flatteuse.",
  c: [
    D("Payer l'amende", "💳", "Ça fait mal au portefeuille mais le flash t'a fait sourire.", { argent: -135, bonheur: -1, record: 0 }),
    C("Désigner quelqu'un d'autre", "🎭", [O(0.4, "Personne ne vérifie. Tu t'en tires.", { honnete: -3 }), O(0.6, "Fraude constatée, amende doublée.", { argent: -450, honnete: -3, record: 1 })], { risk: 1 }),
    D("Contester pour le principe", "📮", "La lettre revient tamponnée « refusé ».", { argent: -135, honnete: 1 }),
  ],
});

ev("proposition_milieu", {
  ages: [18, 50], tags: ["mature", "argent"], ic: "🕶️🥃", w: 3, need: { noflag: "illicite", job: { illicit: false } },
  t: "Dans un bar enfumé, un inconnu en costume rayé t'offre un verre. « J'ai du boulot pour quelqu'un de ton talent. Discret, bien payé. »",
  c: [
    C("Écouter sa proposition", "🕶️", [O(0.6, "Il te propose un petit travail sans question. Ça paie bien.", { argent: 2500, honnete: -4, flag: "milieu_contact" }), O(0.4, "C'est un policier infiltré. Il te suit désormais.", { honnete: -1, record: 1, prudent: 2 })], { risk: 2 }),
    D("Décliner", "🚪", "Tu paies ton verre et tu pars.", { honnete: 2, prudent: 2 }),
    D("L'ignorer et alerter le patron du bar", "📞", "Le patron blêmit et appelle quelqu'un.", { honnete: 3, bonheur: 0 }),
  ],
});

flash("Tu entends une sirène dans la nuit. Elle passe à côté de toi sans s'arrêter.", { prudent: 1 }, { ages: [16, 70], tag: "mature" });
flash("Un voisin se fait voler son nain de jardin. Il accuse tout le quartier.", { bonheur: 0 }, { ages: [16, 90], tag: "mature" });
flash("La police fait une descente dans le bar d'à côté. Tu bois ton café à la maison.", { prudent: 1 }, { ages: [18, 70], tag: "mature" });
flash("Un codétenu te prête un livre, que tu lis avec ferveur.", { intel: 1, bonheur: 1 }, { ages: [18, 90], need: { prison: true } });
flash("Le repas de la cantine est un plat de lentilles. Encore.", { bonheur: -1 }, { ages: [18, 90], need: { prison: true } });
flash("Tu écris une lettre à un proche. Les mots te font du bien.", { bonheur: 2, creatif: 1 }, { ages: [18, 90], need: { prison: true } });
}

// ---------- 86_justice ----------
{
// La vie derrière les barreaux et ce qui se passe après. Les choix pèsent sur la suite (clan, dossier, évasion, argent sale, couple, amis).
const { ev, O, C, D } = require("../kit");
const JU = require("../justice");

const cell = { prison: true };
const P_ = (p) => JU.pris(p);
const gang = (p) => !!P_(p).gang;
const dirty = (p) => p.dirty || 0;
const left = (p) => (p.prison ? p.prison.left : 0);

// ================= pendant la peine =================
ev("pv_bagarre", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "👊⛓️", w: 6, need: cell, once: false, cool: 3,
  t: "Dans la cour, un détenu plus costaud te bouscule exprès. Tout le monde s'arrête de jouer aux cartes et attend de voir ce que tu vas faire.",
  c: [
    C("Répondre à coups de poing", "👊", [O(0.55, "Tu gagnes le round. On te laisse tranquille, et un caïd note ton nom.", { courage: 3, sante: -3, pris: { rep: 10 }, honnete: -1 }), O(0.45, "Tu perds, devant tout le monde. Le sang, la honte et un séjour à l'infirmerie.", { sante: -9, pris: { rep: -6 }, bonheur: -4 })], { risk: 2 }),
    D("Appeler un surveillant", "📣", "Le détenu écope d'un rapport. Tu passes pour un faible, mais ton dossier se porte bien.", { pris: { dossier: 5, rep: -4, conduct: 1 }, bonheur: -1 }),
    D("Détourner l'attention avec une blague", "😅", "Tu fais rire la cour aux dépens de ton adversaire. Il t'en veut, mais personne ne bouge.", { sociable: 3, pris: { rep: 3 }, bonheur: 1 }),
    D("Demander la protection du clan", "🕴️", "Un homme costaud s'interpose et ton agresseur disparaît. Tu devras bien rendre la politesse un jour.", { pris: (p, x, g) => ({ gang: P_(p).gang || (p.org ? p.org.name : JU.orgName(g)), rep: 8 }), honnete: -2, flag: "milieu_contact" }, { need: { fn: (p) => !gang(p) }, why: "Tu fais déjà partie d'un clan" }),
  ],
});

ev("pv_tribut", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "💰⛓️", w: 5, need: cell, once: false, cool: 4,
  t: "Deux détenus te barrent le chemin du réfectoire. Ils travaillent pour un caïd et réclament une « participation » mensuelle. Le ton est très poli et les poings sont très gros.",
  c: [
    D("Payer", "💵", "Tu paies sans discuter. La paix a un prix, et il est raisonnable.", { argent: -600, pris: { rep: -2 }, bonheur: -1 }, { cost: 600 }),
    C("Refuser", "🙅", [O(0.5, "Ils réfléchissent, haussent les épaules et vont taxer quelqu'un d'autre. Ton regard a dû faire effet.", { pris: { rep: 8 }, courage: 2 }), O(0.5, "La nuit suivante tourne mal. Tu t'en sors avec des côtes fêlées et une leçon.", { sante: -8, pris: { rep: -4 }, bonheur: -5 })], { risk: 2 }),
    D("Proposer de travailler pour leur caïd", "🤝", "Le caïd te reçoit, t'évalue, et t'adopte. Tu as un patron, et plus de problèmes de cette sorte.", { pris: (p, x, g) => ({ gang: P_(p).gang || JU.orgName(g), rep: 10 }), honnete: -3, flag: "milieu_contact" }, { need: { fn: (p) => !gang(p) }, why: "Tu as déjà un clan" }),
    D("Les dénoncer à l'administration", "📣", "L'administration promet de s'en occuper. Les rumeurs disent que tu as parlé, ce que tu paieras plus tard.", { pris: { snitch: true, dossier: 6, rep: -12 }, honnete: 2, bonheur: -2 }),
  ],
});

ev("pv_transfert", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "🚐⛓️", w: 4, need: cell, once: false, cool: 5,
  t: "L'administration annonce un transfert dans un autre établissement, à l'autre bout du pays. Tes affaires tiennent dans un sac, ton réseau dans ta tête.",
  c: [
    D("Accepter sans histoire", "🎒", "Tu changes de décor. Tes visites seront plus rares, mais tu repars à zéro, sans casier de querelles.", { pris: (p) => ({ plan: -Math.round(P_(p).plan * 0.5), lien: -1 }), bonheur: -3, sociable: 1 }),
    D("Payer pour rester ici", "💼", "Un surveillant glisse ton dossier sous une pile. Tu restes.", { argent: -3000, pris: { bribed: 1 }, honnete: -2 }, { cost: 3000, need: { fn: (p) => p.cash + dirty(p) >= 3000 }, why: "Pas assez d'argent" }),
    D("Demander un établissement près de ta famille", "🏡", "L'administration accepte, étonnée par ta demande polie. Les visites seront plus faciles.", { pris: { lien: 3, dossier: 3 }, bonheur: 4 }),
    C("Profiter du trajet pour t'évader", "🏃", [O(0.12, "Le fourgon est attaqué par des amis dévoués. Tu t'envoles dans la nature.", { escape: true, courage: 5, pro: { heat: 40 }, bonheur: 10 }), O(0.88, "La tentative échoue lamentablement. Rallonge et isolement.", { extend: 3, sante: -4, bonheur: -9, pris: { dossier: -15 } })], { risk: 3, need: { fn: (p) => gang(p) || P_(p).plan >= 30 }, why: "Tu n'as ni complices ni plan" }),
  ],
});

ev("pv_emeute", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "🔥⛓️", w: 3, need: cell, once: false, cool: 8,
  t: "À l'heure du repas, un cri, puis un plateau qui vole. En moins d'une minute, la moitié du bâtiment est en feu et les surveillants reculent dans les couloirs.",
  c: [
    C("Prendre part à l'émeute", "🔥", [O(0.5, "Le désordre te donne de l'air et de la réputation. Tu repères aussi des failles dans le dispositif.", { pris: { rep: 12, plan: 15 }, courage: 3, bonheur: 3 }), O(0.5, "L'enquête te retrouve sur les images. Rallonge, isolement et dossier ruiné.", { extend: 2, pris: { dossier: -15 }, bonheur: -6 })], { risk: 3 }),
    D("Te cacher en cellule", "🙈", "Tu laisses la tempête passer. L'administration remarque ton calme.", { pris: { dossier: 4, conduct: 1 }, prudent: 3 }),
    D("Aider les surveillants à évacuer", "🚑", "Tu portes un blessé jusqu'à l'infirmerie. On s'en souviendra au moment de la commission.", { bonte: 4, pris: { dossier: 12, rep: -6, conduct: 2 }, repute: 2, bonheur: 2 }),
    C("Négocier le calme au nom des détenus", "🕊️", [O(0.6, "Tu obtiens une promesse de meilleures conditions. Tu es respecté par les deux camps.", { pris: { rep: 10, dossier: 6 }, charme: 2, repute: 2 }), O(0.4, "Personne ne t'écoute et tu deviens la cible de tous.", { sante: -5, pris: { rep: -4 }, bonheur: -3 })], { risk: 2 }),
  ],
});

ev("pv_parrain", {
  ages: [20, 80], tags: ["mature", "justice"], ic: "🕴️⛓️", w: 4, need: Object.assign({ fn: (p) => !p.org && P_(p).rep >= 5 }, cell), once: true,
  t: "Un homme élégant se fait annoncer au parloir. Il se présente comme un « ami de la famille » et dit qu'une organisation s'intéresse à toi. À ta sortie, il y aura une place, un salaire et des amis. À une condition, on ne demande jamais pourquoi.",
  c: [
    D("Accepter de rejoindre l'organisation", "🤝", "On te promet un grade dès ta sortie. En attendant, on s'occupe de ton quotidien.", { pris: (p, x, g) => ({ gang: JU.orgName(g), rep: 20 }), org: true, sale: 6000, honnete: -4, flag: "milieu_contact", pro: { net: 8, rep: 4, heat: 6 } }),
    D("Demander du temps pour réfléchir", "⏳", "Il sourit. On te laissera cette liberté, mais pas éternellement.", { pris: { rep: 4 }, prudent: 2 }),
    D("Refuser et couper les ponts", "🚫", "Il ne montre aucune colère. Mais certains ne l'oublient pas.", { honnete: 3, prudent: 2, pris: { rep: -4 }, bonheur: 1 }),
    D("Le dénoncer", "📣", "Les enquêteurs se montrent reconnaissants. L'organisation moins.", { pris: { snitch: true, dossier: 12, rep: -18 }, honnete: 3, shorten: (p) => (left(p) >= 3 ? 1 : 0) }),
  ],
});

ev("pv_tunnel", {
  ages: [18, 70], tags: ["mature", "justice"], ic: "🕳️⛓️", w: 3, need: Object.assign({ fn: (p) => left(p) >= 3 }, cell), once: true,
  t: "Un codétenu t'explique à voix basse que sa cellule cache un début de tunnel, et que le plan manque d'un partenaire de confiance. Il a besoin de quelqu'un de patient et de discret.",
  c: [
    C("Rejoindre le plan", "🛠️", [O(0.6, "Les semaines de creusement passent sans éveiller les soupçons. Le projet avance, et ta confiance aussi.", { pris: { plan: 35 }, courage: 2, pro: { heat: 4 } }), O(0.4, "Un surveillant découvre le trou. Vous prenez tous les deux de lourdes rallonges.", { extend: 2, pris: { dossier: -15, plan: -100 }, bonheur: -7 })], { risk: 3 }),
    D("Refuser et garder le secret", "🤐", "Tu tiens ta langue. Il te regarde avec un respect nouveau.", { prudent: 2, pris: { rep: 3 } }),
    D("Le dénoncer", "📣", "L'administration te remercie à sa façon. Le détenu ne te pardonnera pas.", { pris: { snitch: true, dossier: 10, rep: -15 }, shorten: 1, honnete: 2 }),
  ],
});

ev("pv_directeur", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "🧑‍⚖️⛓️", w: 4, need: Object.assign({ fn: (p) => left(p) >= 2 }, cell), once: false, cool: 6,
  t: "Le directeur te convoque. Il a lu ton dossier. Il peut faciliter les choses, à condition que tu l'aides à garder son établissement calme. Il ne précise pas ce que cela signifie.",
  c: [
    D("Coopérer franchement", "🤝", "Tu l'informes de ce qui se passe, sans trop détailler. Il remarque ton sérieux.", { pris: { dossier: 10, rep: -6, conduct: 2 }, shorten: (p) => (left(p) >= 4 ? 1 : 0), honnete: 1 }),
    D("Demander des avantages concrets d'abord", "💬", "Tu négocies un meilleur travail, une cellule plus calme et des parloirs plus longs.", { pris: { dossier: 4, lien: 2 }, charme: 1, bonheur: 3 }),
    D("Refuser tout net", "✋", "Il note ton refus d'un air neutre. Le prochain examen sera plus froid.", { pris: { dossier: -4, rep: 4 }, courage: 2 }),
    D("Lui proposer de l'argent", "💼", "Il fait semblant de ne rien voir. Les portes s'ouvrent plus facilement qu'avant.", { argent: -5000, pris: { bribed: 1, dossier: 6 }, honnete: -3 }, { cost: 5000, need: { fn: (p) => p.cash + dirty(p) >= 5000 }, why: "Pas assez d'argent" }),
  ],
});

ev("pv_lettre_ex", {
  ages: [18, 90], tags: ["mature", "amour", "justice"], ic: "✉️💔", w: 5, need: Object.assign({ partner: true }, cell), once: false, cool: 6, who: { amour: "love" },
  t: "Un courrier de $amour dans le casier. L'enveloppe est mince. Tu l'ouvres dans le couloir, en essayant de ne pas trembler.",
  c: [
    D("La lire jusqu'au bout", "📖", "$amour promet de tenir bon, malgré la distance et les regards. Tu n'as pas le droit d'espérer plus, mais tu espères.", { rel: { amour: 10 }, pris: { lien: 2 }, bonheur: 6 }),
    D("Répondre par une longue lettre sincère", "✍️", "Tu lui écris ce que tu n'as jamais su dire dehors. La réponse arrive deux semaines plus tard, plus chaude que jamais.", { rel: { amour: 14 }, pris: { lien: 3 }, creatif: 2, bonheur: 7 }),
    D("Lui demander de t'oublier", "🚪", "Tu lui rends sa liberté. Elle pleure, puis elle accepte. Tu dors mal ce soir-là.", { drop: ["amour"], honnete: 2, bonheur: -9 }),
    C("Exiger des visites plus fréquentes", "😤", [O(0.4, "$amour vient plus souvent, fatigué(e) mais présent(e).", { rel: { amour: 4 }, pris: { lien: 2 }, bonheur: 2 }), O(0.6, "Elle trouve ton ton blessant. Vous vous éloignez un peu plus.", { rel: { amour: -12 }, bonheur: -5 })]),
  ],
});

ev("pv_deuil", {
  ages: [18, 90], tags: ["mature", "famille", "justice"], ic: "🕯️⛓️", w: 3, need: Object.assign({ rel: "parent" }, cell), once: false, cool: 10, who: { proche: "parent" },
  t: "Un surveillant t'annonce le décès de $proche. La cérémonie a lieu dans trois jours. Tu demandes une permission de sortie, sous escorte.",
  c: [
    C("Faire la demande dans les règles", "📋", [O(0.65, "On t'autorise à assister à la cérémonie, menotté(e) mais présent(e). Ta famille te serre dans ses bras.", { kill: ["proche"], rel: { mere: 5, pere: 5 }, pris: { dossier: 4, lien: 2 }, bonheur: -4 }), O(0.35, "La permission est refusée, faute d'escorte. Tu pleures seul(e) en cellule.", { kill: ["proche"], bonheur: -12 })]),
    C("Tenter de t'échapper pendant la cérémonie", "🏃", [O(0.15, "Le plan marche. Tu disparais dans la foule au cimetière.", { kill: ["proche"], escape: true, pro: { heat: 40 }, bonheur: -3 }), O(0.85, "L'escorte te coince au portail. Dur retour, peine rallongée.", { kill: ["proche"], extend: 3, bonheur: -14, pris: { dossier: -20 } })], { risk: 3, need: { fn: (p) => gang(p) || P_(p).plan >= 25 }, why: "Tu n'as aucun complice dehors" }),
    D("Rester en cellule et écrire un adieu", "🕊️", "Tu écris une longue lettre que ta famille lira devant la tombe.", { kill: ["proche"], creatif: 2, bonheur: -8, rel: { mere: 3, pere: 3 } }),
  ],
});

ev("pv_greve", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "🥄⛓️", w: 3, need: cell, once: false, cool: 8,
  t: "Les détenus de l'étage décident d'une grève collective des plateaux pour protester contre les conditions. On vient te demander ta position.",
  c: [
    C("Participer pleinement", "✊", [O(0.55, "L'administration cède sur quelques points. Tu es salué(e) comme un meneur discret.", { pris: { rep: 10, dossier: 2 }, courage: 2, bonheur: 4 }), O(0.45, "L'administration serre la vis. Tu fais partie des punis.", { pris: { dossier: -8, rep: 4 }, sante: -3, bonheur: -4 })]),
    D("Ne pas te joindre au mouvement", "🙅", "Tu continues de manger tranquillement. Certains te le reprocheront.", { pris: { rep: -6, dossier: 2 } }),
    D("Organiser la grève toi-même", "📢", "Tu rédiges les revendications et tu mènes les discussions. Le journal local en parle.", { pris: { rep: 14, dossier: -3 }, repute: 3, charme: 2, pro: { rep: 2 } }, { need: { fn: (p) => P_(p).rep >= 15 }, why: "Tu n'as pas assez de respect ici" }),
  ],
});

ev("pv_audience", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "⚖️🗓️", w: 6, need: Object.assign({ fn: (p) => left(p) >= 2 }, cell), once: false, cool: 4,
  t: "Une audience pour examiner ta peine est fixée. L'avocat commis d'office te prévient, le dossier est mince, mais tout dépend de la manière dont tu te présenteras.",
  c: [
    C("Jouer la carte du repentir", "🙏", [O((p) => Math.min(0.75, 0.25 + P_(p).dossier / 200), "Le juge est sensible à ton évolution. Une partie de ta peine est levée.", { shorten: (p) => Math.max(1, Math.round(left(p) * 0.25)), pris: { dossier: 4 }, honnete: 2, bonheur: 6 }), O((p) => 1 - Math.min(0.75, 0.25 + P_(p).dossier / 200), "Le juge est sceptique. Il estime que tu n'as pas assez changé.", { pris: { dossier: 2 }, bonheur: -3 })]),
    C("Contester l'enquête", "📚", [O(0.2, "Tu fais voler en éclats un point de procédure. La peine est revue à la baisse.", { shorten: (p) => Math.max(1, Math.round(left(p) * 0.35)), intel: 2, bonheur: 8 }), O(0.8, "La contestation est rejetée sans appel.", { bonheur: -4, pris: { dossier: -2 } })], { risk: 1 }),
    D("Faire intervenir un contact bien placé", "☎️", "Un coup de téléphone, une faveur rendue, un juge qui a des oreilles. Ta peine est révisée discrètement.", { shorten: (p) => Math.max(1, Math.round(left(p) * 0.3)), pris: { bribed: 1 }, honnete: -3, sale: -1500 }, { need: { fn: (p) => P_(p).bribed >= 1 || gang(p) || !!p.org }, why: "Tu n'as aucun contact de ce niveau" }),
  ],
});

ev("pv_cantine", {
  ages: [18, 80], tags: ["mature", "argent", "justice"], ic: "🍽️💰", w: 4, need: Object.assign({ fn: (p) => gang(p) && P_(p).rep >= 15 }, cell), once: false, cool: 5,
  t: "Le clan te confie la gestion de l'économie de la cantine. Cigarettes, produits frais, services. Un petit empire de timbres et de promesses.",
  c: [
    C("Faire tourner le marché sans excès", "📦", [O(0.85, "Le marché prospère. Tu es devenu le banquier de l'étage.", { sale: (p) => 3000 + Math.round(P_(p).rep * 150), pris: { rep: 8 }, honnete: -1 }), O(0.15, "Une dette impayée tourne au drame. Tu règles ça à l'amiable, difficilement.", { sale: 800, pris: { rep: 2 }, bonheur: -2 })]),
    C("Doubler les marges et gagner gros", "🤑", [O(0.55, "Les clients paient sans broncher. Tu t'enrichis, mais certains murmurent.", { sale: (p) => 8000 + Math.round(P_(p).rep * 250), pris: { rep: 4 }, honnete: -3 }), O(0.45, "Une révolte éclate. Le clan te retire la gestion et tu perds des appuis.", { pris: { rep: -12 }, sale: -1500, bonheur: -4 })], { risk: 2 }),
    D("Laisser la place à un autre", "🚪", "Tu laisses la gestion à un jeune ambitieux. On t'estime pour ton désintéressement.", { pris: { rep: 5, dossier: 2 }, bonte: 1 }),
  ],
});

ev("pv_visite_enfant", {
  ages: [20, 90], tags: ["mature", "famille", "justice"], ic: "🧒⛓️", w: 4, need: Object.assign({ rel: "child" }, cell), once: false, cool: 5, who: { petit: "child" },
  t: "Au parloir, $petit te regarde à travers la vitre. Les mots lui manquent. Les tiens aussi.",
  c: [
    D("Lui promettre de revenir pour de bon", "🤝", "Tu lui jures de ne plus jamais te retrouver ici. Tu sais que tu devras tenir.", { rel: { petit: 12 }, honnete: 2, pris: { lien: 2, dossier: 3 }, bonheur: 5 }),
    D("Lui expliquer honnêtement ce que tu as fait", "🗣️", "Il pose mille questions, certaines très dures. À la fin, il te serre la main.", { rel: { petit: 8 }, honnete: 3, bonheur: 2 }),
    D("Rester vague pour le protéger", "🌫️", "Tu évites les sujets difficiles. Il sent le non-dit, et son regard se ferme un peu.", { rel: { petit: -5 }, bonheur: -3 }),
  ],
});

ev("pv_infirmerie", {
  ages: [18, 90], tags: ["mature", "sante", "justice"], ic: "🩺⛓️", w: 4, need: cell, once: false, cool: 4,
  t: "Une douleur te réveille depuis plusieurs nuits. Ton tour à l'infirmerie n'arrive qu'après trois semaines d'attente.",
  c: [
    D("Attendre ton tour", "⏳", "Le médecin te soigne, un peu tard. La douleur s'en va, la séquelle reste.", { sante: -4, bonheur: -2 }),
    D("Acheter un tour de faveur", "💶", "Quelques euros, un médecin attentif, et la douleur disparaît en un jour.", { argent: -400, sante: 3, pris: { bribed: 0 } }, { cost: 400 }),
    D("Demander l'aide du clan", "🕴️", "Un détenu infirmier te soigne avec des moyens du bord. Tu lui devras une faveur.", { sante: 1, pris: { rep: 2 } }, { need: { fn: (p) => gang(p) }, why: "Tu n'as pas de clan" }),
  ],
});

ev("pv_ancien_ami", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "🫂⛓️", w: 3, need: Object.assign({ rel: "friend" }, cell), once: true, who: { copain: "friend" },
  t: "Dans le couloir des visites, tu reconnais $copain, ton ancien camarade de jeunesse, menotté lui aussi. Il a l'air plus mal en point que toi.",
  c: [
    D("Lui tendre la main", "🤝", "Vous vous retrouvez dans la cour et vous parlez des années d'avant. Ça fait du bien à tous les deux.", { rel: { copain: 15 }, bonheur: 5, pris: { rep: 2 } }),
    D("Faire semblant de ne pas le reconnaître", "🙈", "Tu changes de couloir. Il comprend, et ça lui fait plus mal que ça ne devrait.", { rel: { copain: -15 }, bonheur: -2 }),
    D("Lui proposer d'entrer dans ton clan", "🕴️", "Il hésite, puis accepte. Tu te retrouves avec un allié sûr, et une responsabilité de plus.", { rel: { copain: 8 }, pris: { rep: 8 }, honnete: -1 }, { need: { fn: (p) => gang(p) }, why: "Tu n'as pas de clan" }),
  ],
});

ev("pv_nouveau", {
  ages: [18, 90], tags: ["mature", "justice"], ic: "🧳⛓️", w: 4, need: cell, once: false, cool: 4,
  t: "Un nouveau détenu arrive dans ta section. Il parle beaucoup, trop peut-être. Il connaît pas mal de monde dehors et il cherche quelqu'un à qui parler.",
  c: [
    C("Lier connaissance et tirer les vers du nez", "🕸️", [O(0.65, "Il te donne des noms, des adresses et des histoires. Une fois dehors, tu sauras à qui t'adresser.", { pro: { net: 8, rep: 2 }, pris: { rep: 3 }, honnete: -1 }), O(0.35, "Il s'avère être un indicateur. Tout ce que tu as dit est noté.", { pris: { dossier: -6 }, pro: { heat: 6 }, bonheur: -3 })]),
    D("Te tenir à distance", "🧊", "Tu gardes tes secrets et ton calme. Il finit par s'adresser à d'autres.", { prudent: 3 }),
    D("L'aider à s'installer", "🛏️", "Tu lui montres les règles non écrites. Il te remercie sincèrement.", { bonte: 3, pris: { rep: 4 }, rel: {}, bonheur: 2 }),
  ],
});

// ================= après la peine =================
ev("sp_casier", {
  chainOnly: true, ages: [18, 90], tags: ["mature", "travail", "justice"], ic: "📂🔓", w: 6, need: { flag: "ex_detenu", noprison: true }, once: false, cool: 3,
  t: "Tu es dehors, avec un casier qui te précède dans chaque entretien. Les employeurs sont polis, puis ils ne rappellent pas. Il faut choisir comment reprendre pied.",
  c: [
    D("Jouer la carte de la franchise", "🗣️", "Tu parles de ton passé sans détour. Quelqu'un finit par apprécier ta franchise et te donne ta chance.", { honnete: 3, jobHunt: true, pro: { rep: 2 }, bonheur: 3, repute: 1 }),
    C("Cacher ton casier", "🙈", [O(0.5, "L'employeur ne vérifie rien. Tu retrouves un poste correct.", { honnete: -2, jobHunt: true, bonheur: 3 }), O(0.5, "Un contrôle de routine révèle ton passé. Tu es renvoyé(e) dans la semaine, avec l'étiquette « menteur ».", { honnete: -3, repute: -5, bonheur: -6 })], { risk: 2 }),
    D("Te lancer à ton compte", "🧰", "Un petit commerce, une camionnette, des clients qui ne demandent pas ton casier. Ça démarre doucement.", { job: "libre:0", ambition: 2, creatif: 1, bonheur: 3 }),
    D("Revenir dans le milieu", "🕶️", "Les anciennes connaissances t'accueillent à bras ouverts. L'argent rentre vite, les ennuis aussi.", { job: "crime:0", honnete: -3, sale: 4000, pro: { heat: 8, net: 4 } }),
  ],
});

ev("sp_couple", {
  chainOnly: true, ages: [18, 90], tags: ["mature", "amour", "justice"], ic: "💞🔓", w: 6, need: { flag: "ex_detenu", noprison: true, partner: true }, once: false, cool: 4, who: { amour: "love" },
  t: "Tu retrouves $amour devant la porte. Les années ont laissé des traces sur vous deux. Vous n'avez pas le même regard sur ce qui s'est passé.",
  c: [
    D("Reconstruire doucement, un jour à la fois", "🌱", "Vous reprenez des habitudes, un petit déjeuner, une promenade. Le lien se recoud lentement.", { rel: { amour: 15 }, bonheur: 8, honnete: 1 }),
    D("Vous installer ailleurs pour repartir à zéro", "🧳", "Une nouvelle ville, personne ne vous connaît. Vous portez ensemble le secret.", { rel: { amour: 10 }, city: true, argent: -2500, bonheur: 5 }, { cost: 2500 }),
    C("Lui demander des comptes sur ces années", "❓", [O(0.5, "La discussion est dure, mais vous vous comprenez mieux.", { rel: { amour: 6 }, bonheur: 1 }), O(0.5, "Les reproches s'enchaînent. Vous vous quittez sur des mots qu'on regrette.", { drop: ["amour"], bonheur: -9 })]),
    D("Reprendre ta liberté", "🚪", "Tu as changé, elle aussi. Vous décidez de vous séparer en bons termes.", { drop: ["amour"], bonheur: -3, honnete: 1 }),
  ],
});

ev("sp_seul", {
  chainOnly: true, ages: [18, 90], tags: ["mature", "justice"], ic: "🏚️🔓", w: 5, need: { flag: "ex_detenu", noprison: true, partner: false }, once: false, cool: 4,
  t: "Personne ne t'attend à la sortie. Tu marches jusqu'à la gare avec ton sac, les yeux plissés par la lumière. Il faut tout reconstruire, un appartement, des contacts, un but.",
  c: [
    D("Retourner chez tes proches", "🏡", "Ta famille t'accueille avec un mélange de soulagement et de méfiance. C'est un début.", { home: "parents", rel: { mere: 8, pere: 6 }, bonheur: 4 }),
    D("Te trouver une chambre et un travail", "🛏️", "Une petite chambre, un contrat précaire. Rien de glorieux, mais c'est à toi.", { jobHunt: true, home: "rent", argent: -800, honnete: 1, bonheur: 2 }),
    D("Rejoindre ceux qui t'ont attendu", "🕶️", "Une voiture noire t'attend au coin de la rue. Les vieux amis t'ouvrent grand les bras.", { flag: "milieu_contact", job: "crime:0", sale: 3000, honnete: -3, pro: { net: 5 } }),
  ],
});

ev("sp_amis", {
  chainOnly: true, ages: [18, 90], tags: ["mature", "justice"], ic: "👥🔓", w: 5, need: { flag: "ex_detenu", noprison: true, rel: "friend" }, once: false, cool: 4, who: { copain: "friend" },
  t: "Les amis d'avant ont suivi leur vie. $copain a changé de quartier, de travail et de fréquentations. Certains évitent de te croiser, d'autres sont curieux.",
  c: [
    D("Les inviter à dîner pour recoller les morceaux", "🍲", "Le dîner est un peu raide au début, puis les histoires de jeunesse reprennent. Un ou deux resteront de vrais amis.", { rel: { copain: 12 }, sociable: 2, bonheur: 5 }),
    D("Te rapprocher de ceux que tu as connus en prison", "🕴️", "Vous partagez des souvenirs que les autres ne peuvent pas comprendre. Ce lien est solide, mais pas sans risques.", { rel: { copain: -8 }, flag: "milieu_contact", pro: { net: 5, heat: 3 }, bonheur: 2 }),
    D("Tourner la page et en rencontrer de nouveaux", "🌅", "Tu t'inscris dans un club, un atelier, un groupe de marche. De nouvelles têtes, de nouveaux départs.", { sociable: 3, creatif: 1, bonheur: 3 }),
  ],
});

ev("sp_orga", {
  chainOnly: true, ages: [18, 90], tags: ["mature", "justice"], ic: "🕴️🔓", w: 8, need: { flag: "ex_detenu", noprison: true, fn: (p) => !!p.org }, once: false, cool: 4,
  t: "Les chefs de ton organisation te reçoivent dans l'arrière-salle d'un restaurant. Ils parlent peu, observent beaucoup. Ils te demandent ce que tu veux faire de ta nouvelle liberté.",
  c: [
    D("Demander un poste de confiance", "📈", "On te confie un territoire, une équipe et une part des revenus. Ton nom circule déjà.", { rank: 1, sale: 15000, pro: { rep: 6, net: 5, heat: 8 }, honnete: -2 }),
    D("Rester dans l'ombre, sans histoire", "🌘", "On te laisse faire de petites missions, discrètes et sûres. Peu de gloire, peu de risques.", { sale: 5000, pro: { net: 2, heat: 2 }, prudent: 2 }),
    C("Demander à quitter l'organisation", "🚪", [O(0.4, "Après une conversation tendue, on te laisse partir à condition de rester muet. Tu es libre, pauvre et vivant.", { org: false, unflag: ["mafia"], sale: (p) => -Math.round(dirty(p) * 0.7), honnete: 3, pro: { heat: -15 }, bonheur: 6 }), O(0.6, "On ne quitte pas la famille. Un avertissement, puis une sévère correction.", { sante: -12, sale: (p) => -Math.round(dirty(p) * 0.3), bonheur: -8 })], { risk: 3 }),
    D("Proposer de prendre la tête d'une équipe rivale", "⚔️", "Les chefs approuvent à demi-mot. La guerre se prépare, et tu es sur la ligne de front.", { rank: 1, pro: { rep: 6, heat: 14 }, courage: 3, sale: 8000, flag: "milieu_contact" }, { need: { fn: (p) => p.org && p.org.rank >= 1 }, why: "Tu n'as pas assez de grade" }),
  ],
});

ev("sp_planque", {
  chainOnly: true, ages: [18, 90], tags: ["mature", "argent", "justice"], ic: "💰🔓", w: 4, need: { flag: "ex_detenu", noprison: true, fn: (p) => dirty(p) > 0 || p.cash < 2000 }, once: false, cool: 6,
  t: "Tu repasses voir la cachette où tu avais laissé une partie de ton argent avant ton arrestation. Une vieille boîte, un double fond, une porte de cave. Tu n'es pas sûr de ce que tu vas trouver.",
  c: [
    C("Aller la récupérer", "🔦", [O(0.6, "La planque est intacte. Tu récupères de quoi repartir, sans que personne ne le sache.", { sale: (p) => 5000 + Math.round(dirty(p) * 0.15), bonheur: 5 }), O(0.4, "Elle a été vidée. Quelqu'un savait. Tu ne sauras jamais qui.", { bonheur: -6, honnete: 0 })]),
    D("La laisser là, trop dangereux", "🚫", "Tu préfères ne pas courir de risque. L'argent attendra, ou pas.", { prudent: 3 }),
    D("La confier à quelqu'un de confiance", "🤝", "Un ami fidèle la gardera pour toi. Il prend sa part, comme il se doit.", { sale: (p) => -Math.round(dirty(p) * 0.1), rel: { bestfriend: 6 }, bonheur: 2 }),
  ],
});
}

// ---------- 87_carrefours ----------
{
// Les carrefours de vie. Des décisions qui changent vraiment la suite (couple, métier, argent, famille, justice).
// Elles sont marquées key, donc le mode cinq ans par cinq ans les propose en priorité.
const { ev, O, C, D } = require("../kit");

const cash = (f, cap) => (p) => Math.round(Math.min(cap || 1e12, Math.max(0, p.cash) * f));
const lose = (f, cap) => (p) => -cash(f, cap)(p);
const solo = (id, spec) => ev(id, Object.assign({ key: true, once: false, cool: 12, w: 7, tags: ["carrefour"] }, spec));

// ===================== enfance et adolescence =====================
solo("cf_famille_demenage", {
  ages: [8, 16], ic: "📦", once: true, who: { bestfriend: "bestfriend", mere: "mere", pere: "pere" },
  t: "Tes parents annoncent un grand changement. Un nouveau travail les envoie à l'autre bout du pays. Il faudrait quitter l'école, les amis et la rue que tu connais par cœur.",
  c: [
    D("Suivre la famille sans râler", "🚚", "Tu fais tes cartons. Le début est difficile, puis une nouvelle bande t'adopte. Tu apprends à t'adapter vite.", { city: true, sociable: 3, bonheur: -2, rel: { bestfriend: -25 } }),
    C("Négocier pour rester chez un proche", "🏠", [
      O(0.45, "Ta tante accepte de t'héberger. Tu gardes tes amis, ta famille te manque, et tu grandis plus vite que prévu.", { bonheur: 2, courage: 3, rel: { mere: -12, pere: -12 } }),
      O(0.55, "Tes parents refusent net. Tu pars quand même, un peu fâché(e), avec la conviction qu'on ne t'écoute pas.", { city: true, bonheur: -5, rel: { mere: -5, pere: -5, bestfriend: -25 } }),
    ]),
    D("Faire de la ville d'arrivée un terrain de jeu", "🗺️", "Tu transformes le déménagement en aventure. Tu explores chaque quartier, tu te fais des amis sur le chemin, et tu gardes le contact avec les anciens.", { city: true, creatif: 3, sociable: 2, bonheur: 1 }),
  ],
});

solo("cf_parents_separent", {
  ages: [8, 17], ic: "💔", once: true, need: { rel: "mere" },
  who: { mere: "mere", pere: "pere" },
  t: "Tes parents s'assoient avec toi dans le salon. Leur voix est douce et leurs yeux sont rouges. Ils se séparent, et ils veulent savoir avec qui tu aimerais vivre.",
  c: [
    D("Rester chez ta mère", "👩", "Tu choisis ta mère. Ton père comprend, ou fait semblant, et vos week-ends deviennent précieux.", { rel: { mere: 14, pere: -8 }, bonheur: -3 }),
    D("Rester chez ton père", "👨", "Tu choisis ton père. Ta mère encaisse en silence et vous gardez un lien fragile mais sincère.", { rel: { pere: 14, mere: -8 }, bonheur: -3 }),
    D("Refuser de choisir et alterner", "⚖️", "Tu demandes une semaine chez l'un, une semaine chez l'autre. C'est fatigant, mais personne n'a l'impression d'avoir perdu.", { rel: { pere: 4, mere: 4 }, sante: -2, bonheur: -2, prudent: 2 }),
    D("Faire de ton mieux pour les réconcilier", "🧩", "Tu joues les médiateurs pendant des mois. Ils ne se remettent pas ensemble, mais ils restent en bons termes. Tu en sors épuisé(e) et mûr(e).", { bonte: 3, bonheur: -4, rel: { pere: 3, mere: 3 }, flag: "mediateur" }),
  ],
});

solo("cf_harcelement", {
  ages: [9, 16], ic: "🏫", cool: 15, who: { bestfriend: "bestfriend" },
  t: "Depuis des semaines, un groupe de l'école te rend la vie impossible. Moqueries, sacs cachés, silences dans les couloirs. Aujourd'hui, cela devient trop lourd à porter.",
  c: [
    C("Tout dire à un adulte", "📣", [
      O(0.7, "L'école réagit sérieusement. Le groupe est sanctionné et l'ambiance change. Tu comprends qu'on peut demander de l'aide sans honte.", { bonheur: 4, bonte: 2, repute: 2 }),
      O(0.3, "L'adulte minimise. Tu te sens encore plus seul(e), et les moqueries reprennent de plus belle.", { bonheur: -6, repute: -3 }),
    ]),
    C("Leur tenir tête", "🛡️", [
      O(0.5, "Tu les regardes dans les yeux et tu parles calmement. Ils reculent, surpris. Ton assurance change tout.", { courage: 5, repute: 4, bonheur: 3 }),
      O(0.5, "Ça dégénère en bagarre devant tout le monde. Tu es puni(e) comme eux et tu te sens injustement traité(e).", { courage: 2, sante: -4, repute: -4, bonheur: -3 }),
    ], { risk: 1 }),
    D("Changer d'école", "🚪", "Tes parents t'inscrivent ailleurs. Tout est neuf, tu repars de zéro, et personne ne connaît ton histoire.", { city: true, bonheur: 3, courage: 1, rel: { bestfriend: -30 } }),
    D("Te replier sur tes passions", "🎧", "Tu te protèges derrière tes livres, tes jeux et ton imagination. Cela te nourrit, mais cela te coupe un peu des autres.", { creatif: 4, intel: 2, sociable: -4, bonheur: -2 }),
  ],
});

solo("cf_mauvaise_bande", {
  ages: [13, 19], ic: "🕴️", tags: ["carrefour", "mature"], who: { mere: "mere", pere: "pere" },
  t: "Un groupe plus âgé t'invite à traîner avec eux. Ils sont drôles, ils ont de l'argent de poche mystérieux, et ils te trouvent « différent(e) des autres ». Ils attendent une réponse.",
  c: [
    C("Entrer dans la bande", "🔥", [
      O(0.45, "Tu fais des petits coups avec eux. L'argent rentre, l'adrénaline aussi, et ta réputation de fréquentable s'effrite.", { argent: 600, courage: 3, honnete: -4, repute: -4, flag: "milieu_contact", record: 0 }),
      O(0.35, "Un coup tourne mal. La police vous cueille, ce sera une première ligne sur ton casier.", { record: 1, honnete: -3, repute: -8, bonheur: -6, rel: { mere: -15, pere: -15 }, flag: "milieu_contact" }),
      O(0.2, "Tu t'ennuies vite, tu t'éloignes et tu gardes quelques bons souvenirs sans dégâts.", { courage: 2, sociable: 2 }),
    ], { risk: 2 }),
    D("Refuser poliment", "🙅", "Tu déclines avec un sourire. Ils haussent les épaules. Tu perds une occasion de t'imposer, mais tu gardes ton chemin.", { prudent: 3, honnete: 2 }),
    D("En parler à tes parents", "👪", "Tes parents te remercient de ta confiance, puis ils se renseignent. La bande est surveillée et toi aussi, avec bienveillance.", { rel: { mere: 8, pere: 8 }, bonte: 1, bonheur: 1 }),
  ],
});

// ===================== vie d'adulte =====================
solo("cf_offre_etranger", {
  ages: [22, 52], ic: "🌍", need: { job: true }, w: 8, who: { bestfriend: "bestfriend", mere: "mere", pere: "pere" },
  t: "Ton entreprise te propose un poste à l'étranger, mieux payé et plus prestigieux. Il faut partir dans trois mois, et ta vie actuelle ne rentrera pas dans une valise.",
  c: [
    C("Accepter et partir", "✈️", [
      O(0.6, "L'aventure est à la hauteur. Tu progresses vite, tu découvres un autre monde, mais les liens d'avant s'étirent.", { promote: true, city: true, ambition: 3, argent: 2500, bonheur: 3, rel: { bestfriend: -20, mere: -8, pere: -8 } }),
      O(0.4, "L'ambiance est difficile et la solitude pèse. Tu tiens un an puis tu rentres, un peu plus fort(e).", { city: true, bonheur: -4, courage: 3, argent: 1200 }),
    ]),
    D("Refuser pour garder ta vie", "🏡", "Tu reste auprès des tiens. Ton patron note ton manque de mobilité, mais tes liens se renforcent.", { bonheur: 3, ambition: -2, rel: { bestfriend: 6, mere: 4, pere: 4 } }),
    C("Négocier un compromis", "🤝", [
      O(0.45, "Tu obtiens un détachement de deux ans avec retour garanti. Le meilleur des deux mondes, pour une fois.", { promote: true, argent: 1500, bonheur: 2, ambition: 2 }),
      O(0.55, "L'entreprise refuse et se vexe. Ton dossier prend un petit coup.", { repute: -3, bonheur: -2 }),
    ]),
  ],
});

solo("cf_creer_entreprise", {
  ages: [24, 58], ic: "🚀", need: { job: true, money: [8000, null] }, w: 6,
  t: "Depuis des mois, une idée te trotte dans la tête. Une vraie entreprise à toi, ton nom sur la porte, toutes les nuits blanches qui vont avec. Un ancien collègue te propose de te lancer ensemble.",
  c: [
    D("Démissionner et se lancer", "🚀", "Tu claques la porte de ton emploi et tu plonges. Il faudra choisir un secteur, tenir les premiers mois et croire à ton étoile.", { quit: true, forced: ["sys:startup"], courage: 3, ambition: 3, bonheur: 2 }),
    C("Lancer l'activité le soir et le week-end", "🌙", [
      O(0.5, "Ça démarre doucement. Tu dors peu, mais tu gardes ton salaire et tes premiers clients arrivent.", { argent: 3000, sante: -4, ambition: 2, bonheur: 1 }),
      O(0.5, "Fatigue et dispersion. Ton emploi en souffre et ton activité n'avance pas vraiment.", { sante: -6, bonheur: -3, repute: -2 }),
    ]),
    D("Rester salarié et ranger l'idée", "🗄️", "Tu choisis la sécurité. La vie continue, avec parfois un petit pincement quand tu passes devant une vitrine.", { prudent: 3, bonheur: -1 }),
  ],
});

solo("cf_enfant_ou_carriere", {
  ages: [26, 42], ic: "👶", need: { partner: true, job: true }, who: { partner: "partner" }, w: 7, cool: 10,
  t: "Ton partenaire a un grand sourire et une question qui change tout. Le moment semble venu de fonder une famille, mais ton travail vient de te proposer une belle montée en grade.",
  c: [
    D("Avoir un enfant maintenant", "🍼", "Un bébé arrive. Les nuits raccourcissent, l'argent file, et pourtant tu n'as jamais été aussi attaché(e) à ta vie.", { born: 1, bonheur: 6, argent: -2500, ambition: -2, rel: { partner: 12 } }),
    C("Foncer sur la promotion d'abord", "📈", [
      O(0.65, "La promotion tombe et le salaire aussi. Ton partenaire patiente, avec un sourire un peu crispé.", { promote: true, argent: 2500, ambition: 3, rel: { partner: -10 } }),
      O(0.35, "Tu t'épuises pour un poste qui ne vient pas, et ton partenaire commence à douter de tes priorités.", { sante: -5, bonheur: -5, rel: { partner: -18 } }),
    ]),
    D("Prendre le temps de décider à deux", "💬", "Vous parlez longuement, sans vous fâcher. Le calendrier n'est pas fixé, mais vous êtes sur la même longueur d'onde.", { rel: { partner: 8 }, prudent: 2, bonheur: 2 }),
  ],
});

solo("cf_couple_crise", {
  ages: [26, 75], ic: "⛈️", need: { partner: true }, who: { partner: "partner" }, w: 8, cool: 10,
  t: "Les silences durent trop longtemps à table. Il y a eu des mots durs, une porte claquée, et des questions que vous évitez depuis longtemps. Il faut décider de ce que devient votre histoire.",
  c: [
    C("Aller voir un thérapeute de couple", "🛋️", [
      O(0.6, "Les séances ouvrent des portes que vous aviez fermées. C'est inconfortable, puis soulageant. Votre lien en sort plus solide.", { argent: -900, bonheur: 5, rel: { partner: 20 } }),
      O(0.4, "Le thérapeute met le doigt sur trop de choses. Vous vous disputez de plus belle dans la voiture.", { argent: -900, bonheur: -3, rel: { partner: -8 } }),
    ]),
    D("Faire un grand voyage pour se retrouver", "🏝️", "Deux semaines loin de tout. Vous rigolez, vous vous disputez, vous vous réconciliez. Ça ne règle pas tout mais ça ranime l'essentiel.", { argent: lose(0.1, 4000), bonheur: 4, rel: { partner: 14 } }),
    D("Mettre fin à la relation", "💔", "La séparation est triste et honnête. Il faut partager les affaires, les amis et les souvenirs, et trouver une nouvelle manière d'habiter sa vie.", { drop: ["partner"], bonheur: -8, argent: lose(0.15, 15000), courage: 2 }),
    D("Ne rien changer et serrer les dents", "😶", "Vous faites comme si de rien n'était. Les semaines passent, les rancœurs s'installent en douce.", { bonheur: -4, rel: { partner: -10 } }),
  ],
});

solo("cf_burnout", {
  ages: [26, 60], ic: "🪫", need: { job: true }, w: 6, cool: 12,
  t: "Tu te réveilles sans énergie, dans un corps qui dit non. Le travail s'empile, le café ne suffit plus, et tout ce qui te plaisait avant te laisse indifférent(e). Quelque chose doit changer.",
  c: [
    D("Prendre un long arrêt et se soigner", "🛌", "Tu t'arrêtes pour de bon. C'est difficile à avouer, puis étrangement doux. Ta santé remonte et tes priorités se redessinent.", { sante: 10, bonheur: 5, argent: -2500, ambition: -3 }),
    D("Démissionner et repartir ailleurs", "🚪", "Tu quittes tout. Il y a un temps de vide, d'inquiétude, puis le goût d'autre chose revient.", { quit: true, forced: ["sys:jobhunt"], sante: 6, bonheur: 4, argent: -1500 }),
    C("Continuer en serrant les dents", "💪", [
      O(0.4, "Ça passe, tu tiens, la vague finit par se retirer. Tu paies cependant ce coup de force plus tard.", { sante: -6, ambition: 2 }),
      O(0.6, "Ton corps lâche pour de bon. Hospitalisation, arrêt forcé, et un long chemin pour revenir.", { sante: -16, bonheur: -8, argent: -3500 }),
    ], { risk: 3 }),
    D("Réorganiser ta vie petit à petit", "🧭", "Tu négocies, tu délègues, tu apprends à dire non. Ce n'est pas spectaculaire, mais ta vie redevient respirable.", { sante: 5, bonheur: 3, prudent: 3 }),
  ],
});

solo("cf_heritage_maison", {
  ages: [30, 75], ic: "🏚️", w: 5, cool: 20,
  t: "Une tante éloignée que tu connaissais à peine t'a légué sa maison de famille. Elle est ancienne, pleine de souvenirs, et demande des travaux. Un voisin propose déjà de la racheter.",
  c: [
    D("La garder et la retaper", "🔨", "Tu y mets du temps, de l'argent et du courage. La maison reprend vie et devient ton refuge.", { item: { kind: "immo", name: "la maison de famille", value: 120000 }, argent: -6000, bonheur: 4, creatif: 2 }),
    D("La vendre tout de suite", "💶", "Tu acceptes l'offre du voisin. L'argent arrive vite, les souvenirs partent avec la clé.", { argent: 85000, bonheur: 1 }),
    D("La proposer à un proche en difficulté", "🤲", "Tu offres l'usage de la maison à quelqu'un qui en a besoin. Sa gratitude est immense, et ton nom est cité longtemps dans la famille.", { bonte: 4, repute: 3, bonheur: 3 }),
  ],
});

solo("cf_proposition_louche", {
  ages: [22, 62], ic: "🕶️", tags: ["carrefour", "mature"], w: 6, cool: 12,
  t: "Un ancien camarade te retrouve dans un café. Il parle à voix basse. Une affaire sans risque, dit-il, de l'argent liquide à placer, quelques signatures, et une grosse enveloppe à la clé.",
  c: [
    C("Accepter l'affaire", "🤝", [
      O(0.55, "Tout se passe bien et l'enveloppe est épaisse. Tu viens de mettre un pied dans un monde dont on ne ressort pas facilement.", { sale: 18000, honnete: -4, flag: "milieu_contact", repute: -1 }),
      O(0.3, "L'affaire est surveillée. Tu es interpellé(e), et ton casier prend une première ligne.", { prison: 1, record: 1, repute: -12, bonheur: -8, argent: lose(0.2, 20000) }),
      O(0.15, "Ton camarade disparaît avec la caisse. Tu es le dindon de la farce et tu dois rembourser.", { dette: 8000, bonheur: -6, honnete: -1 }),
    ], { risk: 3 }),
    D("Refuser et couper les ponts", "✋", "Tu pars sans te retourner. Tu perds un vieil ami, tu gardes ta tranquillité.", { honnete: 3, prudent: 2, bonheur: 1 }),
    D("Prévenir la police", "📞", "Tu transmets l'information. L'enquête avance, ton nom reste discret, et certains regards deviennent froids.", { honnete: 3, repute: 3, courage: 2, flag: "informateur", bonheur: -1 }),
  ],
});

solo("cf_gros_placement", {
  ages: [25, 70], ic: "📊", need: { money: [15000, null] }, w: 5, cool: 10,
  t: "Une occasion se présente et ton banquier insiste. Une partie de tes économies pourrait être placée dans un projet audacieux, un secteur en plein essor, ou une valeur sûre mais sans éclat.",
  c: [
    C("Miser gros sur le projet audacieux", "🎲", [
      O(0.3, "Le pari paye bien au-delà de ce que tu espérais. Ta mise est multipliée plusieurs fois.", { argent: cash(1.2, 120000), ambition: 2, bonheur: 4 }),
      O(0.3, "Le projet végète. Tu retrouves ta mise amputée de moitié.", { argent: lose(0.3, 40000), bonheur: -3 }),
      O(0.4, "Tu y perds une bonne partie de ce que tu avais mis.", { argent: lose(0.5, 80000), bonheur: -6 }),
    ], { risk: 3 }),
    D("Choisir la valeur sûre", "🏦", "Tu places prudemment. Les gains sont modestes, mais tu dors comme un bébé.", { argent: cash(0.08, 8000), prudent: 2 }),
    D("Tout dépenser dans une expérience de vie", "🌅", "Tu offres à ta vie un grand voyage et un souvenir gigantesque. L'argent s'évapore, pas ce que tu as vécu.", { argent: lose(0.4, 30000), bonheur: 8, creatif: 2 }),
    D("Ne rien faire", "😌", "Tu gardes tes économies sur ton compte, sans bruit.", { bonheur: 0 }),
  ],
});

solo("cf_parent_age", {
  ages: [32, 68], ic: "🧓", need: { rel: "mere" }, who: { mere: "mere" }, w: 6, cool: 15, once: true,
  t: "Ta mère ne peut plus vivre seule. Les oublis se multiplient et les chutes aussi. Les enfants de son âge parlent de maison de retraite, mais elle répète qu'elle préfère mourir plutôt que de quitter sa maison.",
  c: [
    D("L'accueillir chez toi", "🏠", "Elle emménage dans la chambre d'amis. Le quotidien est plus lourd, mais vous vous retrouvez. Votre foyer change de rythme.", { rel: { mere: 22 }, bonheur: 1, sante: -3, argent: -1200 }),
    D("Payer une résidence de qualité", "🏥", "Tu choisis un établissement chaleureux et tu rends visite chaque semaine. C'est coûteux, mais elle est entourée et soignée.", { rel: { mere: 8 }, argent: -9000, bonheur: -1 }),
    D("Organiser une aide à domicile", "👩‍⚕️", "Une auxiliaire passe tous les jours. Ta mère garde sa maison et son indépendance, et toi tu portes un peu moins de culpabilité.", { rel: { mere: 12 }, argent: -4000, bonheur: 1 }),
    D("Laisser ta fratrie s'en occuper", "🙈", "Tu laisses les autres gérer. Ta mère ne dit rien, mais ses yeux disent tout. La famille se déchire un peu.", { rel: { mere: -20 }, bonheur: -3, bonte: -2 }),
  ],
});

solo("cf_retraite_choix", {
  ages: [60, 72], ic: "🎉", need: { job: true, retired: false, fn: (p) => !(p.pol && (p.pol.office === "ministre" || p.pol.office === "president")) }, w: 9, cool: 6,
  t: "Le moment de la retraite approche. Ton entourage en parle sans arrêt, et ton patron te glisse qu'il aimerait bien que tu restes encore un peu.",
  c: [
    D("Partir en retraite maintenant", "🌴", "Tu quittes ton poste avec un pot de départ et quelques larmes. Les journées s'élargissent, la vie prend le temps qu'elle voulait.", { retire: true, bonheur: 6, sante: 3 }),
    D("Continuer quelques années", "💼", "Tu prolonges ton activité. Le salaire reste, la fatigue aussi, et tu gardes ton rôle auprès des plus jeunes.", { argent: 4000, sante: -3, repute: 2, ambition: 1 }),
    D("Se reconvertir en consultant à temps partiel", "🧠", "Tu transmets ton expérience à ton rythme. Les honoraires restent confortables et les journées sont libres.", { retire: true, argent: 6000, bonheur: 4, repute: 2 }),
  ],
});

solo("cf_derniers_voeux", {
  ages: [70, 100], ic: "🕯️", w: 8, who: { friend: "friend" }, cool: 10, once: true,
  t: "Les années pèsent. Tu ressens ce besoin de mettre de l'ordre dans ta vie et dans tes relations. Que veux-tu faire du temps qui reste ?",
  c: [
    D("Se réconcilier avec ceux qu'on a fâchés", "🕊️", "Tu écris, tu appelles, tu t'excuses. Tout ne se répare pas, mais beaucoup de choses se dénouent.", { bonheur: 6, bonte: 3, rel: { friend: 12 } }),
    D("Faire un dernier grand voyage", "🌅", "Tu vas voir les endroits que tu n'as jamais pris le temps de voir. Les souvenirs rempliront les années qui viennent.", { argent: lose(0.15, 25000), bonheur: 8, sante: -2 }),
    D("Organiser la transmission de ton patrimoine", "📜", "Tu organises ton héritage avec soin. Ceux que tu aimes sauront ce que tu pensais d'eux.", { bonheur: 3, repute: 2, bonte: 2 }),
    D("Se consacrer à une cause", "🤲", "Tu offres ton temps et une partie de ton argent à une cause qui compte. Ta réputation de générosité te survivra.", { argent: lose(0.1, 15000), bonte: 4, repute: 6, bonheur: 5 }),
  ],
});
}

// ---------- 88_casino ----------
{
// Casinos, tables de jeu et paris. Chaque scène propose plusieurs façons de jouer, avec une mise qui suit la fortune du joueur.
// Le résultat des mises est un gain net (clé gain). Rien ne se compte à la fortune quand on s'assoit à la table, seulement au résultat.
const { ev, O, C, D } = require("../kit");

const rnd50 = (v, lo, hi, step) => Math.max(lo, Math.min(hi, Math.round(v / step) * step));
const miseOf = (frac, lo, hi, step) => (p) => rnd50(Math.max(lo, p.cash * frac), lo, Math.min(hi, Math.max(lo, Math.floor(p.cash * 0.5))), step || 50);
// gain net, positif ou négatif, en multiple de la mise
const net = (k) => (p, x) => Math.round(x.vals.mise * k);
const R = (w, t, k, extra) => O(w, t, Object.assign({ gain: net(k), arc: { jeu: 1 } }, extra || {}));
const hasMoney = (k) => ({ money: [k, null] });

// ---------------- blackjack ----------------
ev("casino_blackjack", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "🃏", roll: { mise: miseOf(0.06, 50, 30000) },
  t: "La table de blackjack est tiède, le croupier a le sourire d'un comptable en vacances. Les jetons attendent. Tu peux jouer $mise ce soir. Comment t'assois-tu ?",
  c: [
    C("Jouer sagement, sans jamais s'emballer", "🃏", [
      R(0.44, "Tu gagnes la plupart des mains à la patience. Le croupier te salue d'un hochement, les voisins de table te trouvent ennuyeux et riche.", 0.8, { bonheur: 3 }),
      R(0.08, "Égalité sur la dernière main. Tu repars exactement comme tu es venu, avec un peu plus de pouls.", 0, { bonheur: 1 }),
      R(0.48, "La banque gagne. Elle gagne toujours un peu, c'est son métier et son loyer.", -0.7, { bonheur: -2 }),
    ], { risk: 2, need: hasMoney(80) }),
    C("Compter les cartes", "🧠", [
      R(0.5, "Ton cerveau fait des additions sous ta chemise. Les piles de jetons grimpent doucement, sans bruit, comme il se doit.", 1.1, { bonheur: 4, intel: 1 }),
      R(0.3, "Tu comptes bien mais tu mises mal. Le gain est mince et la sueur abondante.", 0.2),
      O(0.2, "Le chef de salle te raccompagne poliment à la porte. Ton visage figure désormais sur une liste. Les casinos te sont fermés pour de longues années.", { gain: net(0.3), flag: { banni_casino: 8 }, repute: -1, bonheur: -3, arc: { jeu: 1 } }),
    ], { risk: 3, need: { money: [200, null], stat: { intel: [58, null] } } }),
    C("Tout miser sur une seule main", "🔥", [
      R(0.04, "Un blackjack d'entrée, la table hurle, le croupier applaudit à contrecœur. Tu repars en héros pour une soirée.", 7.5, { bonheur: 10, repute: 1, pub: "🃏 $nom frappe un blackjack colossal et fait sauter la banque d'une table." }),
      R(0.43, "Tu gagnes la main et tu respires enfin. Tes mains tremblent encore dans le taxi.", 3, { bonheur: 6 }),
      R(0.53, "La banque retourne un vingt et un. Tu regardes ton tas de jetons disparaître avec la grâce d'une glace en été.", -3, { bonheur: -6, prudent: -1 }),
    ], { risk: 4, need: { money: [600, null], tr: { courage: [45, null] } } }),
    C("Doubler la mise à chaque perte", "📈", [
      R(0.8, "La méthode fonctionne, miracle. Tu ressors avec un petit bénéfice et la certitude d'avoir percé le système.", 0.6, { bonheur: 2 }),
      R(0.2, "La série noire dépasse ton portefeuille. Le système n'existe pas, et il te le prouve au sixième tour.", -6, { bonheur: -8, prudent: -2 }),
    ], { risk: 4, need: hasMoney(500) }),
    D("Prendre un verre et regarder les autres jouer", "🥃", "Tu bois un verre en regardant les joueurs et leurs visages. Tu repars avec trois histoires, aucune perte et une vraie envie de ne pas rentrer.", { sociable: 1, bonheur: 2 }, { risk: 0 }),
  ],
});

// ---------------- poker entre amis, en club ----------------
ev("casino_poker", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "♠️", roll: { mise: miseOf(0.04, 40, 15000) },
  t: "On sort les cartes, le tapis vert et les chips. La table est pleine de regards fuyants, de verres à moitié vides et de gens qui prétendent ne pas jouer pour l'argent. L'enjeu est de $mise. Quelle façon de jouer choisis-tu ?",
  c: [
    C("Jouer serré et patient", "🧊", [
      R(0.4, "Tu attends les bonnes cartes comme un chat attend une souris. Tu ramasses trois gros pots et ne dis presque rien.", 1, { bonheur: 3, prudent: 1 }),
      R(0.25, "Tu rentres dans tes frais. Personne n'a rien appris, tout le monde est content.", 0, { bonheur: 1 }),
      R(0.35, "Les bonnes cartes ne viennent pas, ou viennent trop tard. Ton tas fond lentement et poliment.", -0.8, { bonheur: -2 }),
    ], { risk: 2, need: hasMoney(60) }),
    C("Bluffer comme si ta vie en dépendait", "🎭", [
      R(0.38, "Ton bluff passe, tout le monde le sent après coup, et personne n'ose en vouloir à un menteur aussi charmant.", 2.2, { bonheur: 6, courage: 2, repute: 1 }),
      R(0.62, "On t'appelle, tu montres une paire de trois, la table éclate de rire. Tu paies ta tournée avec dignité.", -1.2, { bonheur: -3 }),
    ], { risk: 3, need: { money: [100, null], tr: { courage: [48, null] } } }),
    C("Défier le meilleur joueur de la table", "⚔️", [
      R(0.25, "Tu le bats au dernier tour, d'une quinte flush royale que personne n'a vue venir. Il te serre la main en regardant ailleurs.", 3.5, { bonheur: 8, repute: 2, ambition: 1, pub: "♠️ $nom bat le roi du poker local lors d'une partie mémorable." }),
      R(0.75, "Il te lit comme un menu de restaurant. Tu apprends beaucoup, tu perds plus encore.", -1.5, { bonheur: -4, intel: 1 }),
    ], { risk: 4, need: { money: [300, null], tr: { courage: [50, null] } } }),
    D("Apprendre en regardant la table", "📚", "Tu regardes, tu retiens, tu notes les tics des joueurs. Tu repars sans un sou perdu et avec une vraie méthode, ou presque.", { intel: 1, bonheur: 1 }, { risk: 0 }),
  ],
});

// ---------------- tournoi de poker ----------------
ev("casino_poker_tournoi", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "🏆", roll: { mise: miseOf(0.1, 200, 50000, 100) },
  t: "Un grand tournoi de poker s'ouvre ce week-end. Le droit d'entrée est de $mise, les caméras sont installées et la salle sent le café brûlé et l'ambition. Que fais-tu ?",
  c: [
    C("S'inscrire et jouer pour gagner", "🏆", [
      R(0.005, "Tu remportes le tournoi. Les flashs, les bras en l'air, un chèque géant que tu ne sais pas où poser. Ta vie vient de prendre un virage.", 60, { bonheur: 20, repute: 8, ambition: 3, pub: "🏆 $nom remporte un grand tournoi de poker et ramasse le gros lot.", flag: { champion_poker: 15 } }),
      R(0.03, "Tu termines à la table finale. Le prix est confortable, ton nom apparaît dans un article.", 9, { bonheur: 8, repute: 3 }),
      R(0.14, "Tu finis dans l'argent, de justesse. Le gain couvre l'inscription et quelques verres.", 1.2, { bonheur: 3 }),
      R(0.825, "Tu sors au deuxième tour, balayé par une paire d'as que tu n'avais pas vue venir. Le buffet est bon, c'est déjà ça.", -1, { bonheur: -3 }),
    ], { risk: 4, need: hasMoney(400) }),
    C("Parier sur un joueur que tu connais", "🎟️", [
      R(0.3, "Ton champion passe les tables une à une. Tu empoches ta part en jouant les indifférents.", 1.8, { bonheur: 4 }),
      R(0.7, "Ton champion sort au premier tour en jurant sur les dieux du tapis. Tu as eu l'élan, pas la chance.", -0.3, { bonheur: -1 }),
    ], { risk: 2, need: hasMoney(150) }),
    C("Se faire sponsoriser par un parrain", "🤝", [
      R(0.1, "Ton parrain te finance, tu gagnes, vous partagez. Il te proposera bientôt d'autres tournois, et d'autres conditions.", 5, { bonheur: 6, repute: 2, ambition: 1 }),
      R(0.4, "Tu perds, mais tu ne perds que la moitié. Le parrain te sourit froidement et demande des nouvelles dans l'année.", -0.4, { bonheur: -2 }),
      R(0.5, "Le parrain te reproche le résultat avec une politesse inquiétante. Tu lui dois un service.", -0.4, { bonheur: -3, honnete: -2 }),
    ], { risk: 3, need: hasMoney(60) }),
    D("Rester chez toi, ce soir c'est canapé", "🛋️", "Tu regardes le tournoi à la télé en commentant chaque main avec une assurance qui n'a jamais coûté un centime à personne.", { bonheur: 1 }, { risk: 0 }),
  ],
});

// ---------------- roulette ----------------
ev("casino_roulette", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "🎡", roll: { mise: miseOf(0.05, 50, 25000) },
  t: "La roulette tourne, la bille saute, un homme en smoking murmure « les jeux sont faits ». Tu disposes de $mise. Où poses-tu tes jetons ?",
  c: [
    C("Rouge ou noir, c'est simple", "🔴", [
      R(0.486, "La bille tombe de ton côté. Tu doubles ta mise et ton ego dans la même seconde.", 1, { bonheur: 3 }),
      R(0.514, "Zéro ou la mauvaise couleur, peu importe. La bille a choisi l'autre camp.", -1, { bonheur: -2 }),
    ], { risk: 2, need: hasMoney(60) }),
    C("Une douzaine de numéros", "🎯", [
      R(0.324, "Tu tombes dans ta douzaine. Le croupier te pousse un tas de jetons en souriant poliment.", 2, { bonheur: 4 }),
      R(0.676, "Rien ne tombe de ton côté. Tu observes la bille avec la rancune de quelqu'un qui vient d'être trahi.", -1, { bonheur: -2 }),
    ], { risk: 2, need: hasMoney(80) }),
    C("Un seul numéro, celui de ta date de naissance", "🍀", [
      R(0.027, "Ton numéro sort. Les jetons s'empilent, les voisins s'embrassent, tu cries très fort et très peu élégamment.", 35, { bonheur: 14, repute: 2, pub: "🎡 $nom gagne au numéro plein à la roulette, toute la salle se lève." }),
      R(0.973, "Le numéro ne sort pas. Il ne sort presque jamais, c'est même ce qui le rend si attirant.", -1, { bonheur: -2 }),
    ], { risk: 4, need: hasMoney(100) }),
    D("Jouer juste pour le spectacle", "🎡", "Tu poses un jeton, tu regardes la bille. Quelques minutes de pur bonheur pour trois fois rien, et tu rentres dormir comme un bébé.", { bonheur: 2 }, { risk: 0 }),
  ],
});

// ---------------- machines à sous ----------------
ev("casino_machines", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "🎰", roll: { mise: miseOf(0.02, 20, 2000, 10) },
  t: "Les machines à sous clignotent comme un sapin de Noël désorienté. Un seau de pièces à la main, tu as $mise à dépenser, et personne pour te dire de ne pas le faire.",
  c: [
    C("Jouer jusqu'au bout du seau", "🎰", [
      R(0.01, "Trois sept alignés. Les sirènes hurlent, les pièces débordent, un employé vient te féliciter avec un air qui dit « quelle journée ».", 40, { bonheur: 12, pub: "🎰 $nom touche le jackpot d'une machine à sous." }),
      R(0.1, "Un petit gain par ci, un petit gain par là. Tu repars avec plus de pièces que prévu et le dos en capilotade.", 1.5, { bonheur: 4 }),
      R(0.89, "Les pièces tombent une à une dans la machine avec un bruit de joie qui n'est pas pour toi.", -1, { bonheur: -2 }),
    ], { risk: 2, need: hasMoney(30) }),
    C("Changer de machine toutes les cinq minutes", "🔄", [
      R(0.12, "L'intuition marche, ou le hasard fait semblant. Tu gagnes un peu et tu t'en vantes pour la décennie.", 1, { bonheur: 3 }),
      R(0.88, "Chaque machine a son caractère, aucune n'a de cœur. Tu rentres plus léger.", -0.9, { bonheur: -2 }),
    ], { risk: 3, need: hasMoney(30) }),
    D("Te contenter d'un café et d'un sandwich au buffet", "☕", "Tu manges bien pour pas cher, tu discutes avec une dame qui connaît le prénom de chaque machine, et tu repars sans avoir joué un seul jeton.", { bonheur: 2, sociable: 1 }, { risk: 0 }),
  ],
});

// ---------------- salle privée ----------------
ev("casino_vip", {
  chainOnly: true, once: false, tags: ["argent", "casino", "luxe"], ic: "💎", roll: { mise: (p) => rnd50(Math.max(5000, p.cash * 0.04), 5000, 1500000, 1000) },
  t: "Une porte capitonnée s'ouvre sur la salle privée du casino. Des fauteuils en cuir, un baccara à mise élevée et des invités qui ne regardent jamais l'addition. Tu peux mettre $mise sur la table. Comment joues-tu ?",
  c: [
    C("Le baccara de la soirée", "💎", [
      R(0.49, "La main de la banque t'est favorable. Tu rafles le pot, tu refuses le champagne et tu le prends quand même.", 1, { bonheur: 5, repute: 1 }),
      R(0.51, "La carte qu'il fallait n'est pas venue. Tu hausses un sourcil pour la forme et tu fais signe qu'on remette ça.", -1, { bonheur: -3 }),
    ], { risk: 3, need: hasMoney(8000) }),
    C("Un duel de poker contre un magnat", "🕴️", [
      R(0.4, "Tu le bats. Il te fait livrer un cigare le lendemain, avec une carte de visite qui te veut du bien ou du mal.", 2.4, { bonheur: 8, repute: 3, ambition: 1, pub: "💎 $nom humilie un magnat au poker dans une salle privée." }),
      R(0.6, "Il te lit sans effort, avec la bienveillance du requin devant un petit poisson.", -1.5, { bonheur: -5, repute: -1 }),
    ], { risk: 4, need: { money: [15000, null], tr: { courage: [45, null] } } }),
    C("Mettre ton yacht dans la mise", "🛥️", [
      R(0.45, "Ton adversaire sue, tu souris, tu gagnes. Le yacht reste à toi, la mise de l'autre aussi.", 6, { bonheur: 12, repute: 6, pub: "🛥️ $nom met son yacht en jeu au casino et gagne la partie." }),
      O(0.55, "Tu perds la main. Le yacht change de propriétaire dès le lendemain matin. Tu prends l'avion, la tête haute et les poches vides.", { loseItem: "yacht", bonheur: -12, repute: -2, arc: { jeu: 1 }, pub: "🛥️ $nom perd son yacht à une table de jeu." }),
    ], { risk: 5, need: { asset: "yacht", money: [1000, null] } }),
    D("Refuser la salle et rester au bar", "🍸", "Tu bois un cocktail hors de prix au bar en saluant les gens qui comptent. C'est déjà un investissement, et il est cher.", { sociable: 2, repute: 1, bonheur: 2 }, { risk: 0 }),
  ],
});

// ---------------- paris sportifs ----------------
ev("paris_match", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "⚽", roll: { mise: miseOf(0.04, 20, 5000, 10) },
  t: "Un gros match approche. Les cotes défilent sur ton téléphone avec la douceur d'un vendeur de voitures. Tu es prêt à parier $mise. Sur quoi mises-tu ?",
  c: [
    C("Sur le favori, tranquillement", "🏟️", [
      R(0.55, "Le favori gagne comme prévu. Ton gain est mince mais régulier, comme une petite rente d'amateur.", 0.6, { bonheur: 3 }),
      R(0.45, "Le favori fait une erreur monumentale à la dernière minute. Tu pleures, tu rejoues le match dans ta tête.", -1, { bonheur: -3 }),
    ], { risk: 2, need: hasMoney(40) }),
    C("Sur l'outsider, pour le frisson", "🐴", [
      R(0.12, "L'outsider crée la surprise, la cote explose, tu hurles sur le canapé comme si tu avais joué toi-même.", 8, { bonheur: 9, repute: 1 }),
      R(0.88, "L'outsider fait ce que font les outsiders, il perd avec beaucoup de panache.", -1, { bonheur: -2 }),
    ], { risk: 4, need: hasMoney(40) }),
    C("Un pari combiné sur dix matchs", "🎫", [
      R(0.02, "Les dix matchs tombent. Dix. Tu n'y crois pas, ton ami non plus, le bookmaker pas du tout.", 45, { bonheur: 12, pub: "🎫 $nom réussit un pari combiné sur dix matchs, un seul sur des milliers." }),
      R(0.98, "Le troisième match ruine tout, les sept suivants ne comptent plus.", -1, { bonheur: -2 }),
    ], { risk: 4, need: hasMoney(40) }),
    D("Regarder le match sans parier", "📺", "Tu regardes le match avec tes amis, tu cries pour les bonnes raisons et tu ne dois rien à personne.", { sociable: 1, bonheur: 3 }, { risk: 0 }),
  ],
});

// ---------------- poker en ligne ----------------
ev("poker_ligne_scene", {
  chainOnly: true, once: false, tags: ["argent", "casino"], ic: "💻", roll: { mise: miseOf(0.03, 20, 3000, 10) },
  t: "La nuit est tombée, l'écran brille, et une table de poker en ligne t'attend avec ses avatars sans visage. Tu as décidé de ne jouer que $mise. Tu le crois sincèrement.",
  c: [
    C("Quelques mains tranquilles avant de dormir", "🌙", [
      R(0.45, "Tu gagnes quelques mains, tu éteins l'ordinateur, tu dors comme un loir.", 0.7, { bonheur: 2 }),
      R(0.55, "Tu perds peu, tu éteins tôt, tu t'en félicites un instant.", -0.6, { bonheur: -1 }),
    ], { risk: 2, need: hasMoney(30) }),
    C("Un marathon de tournois toute la nuit", "⏳", [
      R(0.04, "À l'aube, tu es en finale et tu gagnes. Tu pleures de fatigue devant un écran, vainqueur anonyme.", 14, { bonheur: 8, sante: -3, repute: 1 }),
      R(0.26, "Tu finis l'argent d'un tournoi et le sommeil de trois nuits.", 0.6, { bonheur: 1, sante: -4 }),
      R(0.7, "Tu perds, tu rejoues, tu perds encore. Le soleil se lève sur un homme au regard éteint.", -1.6, { bonheur: -5, sante: -4, prudent: -1 }),
    ], { risk: 4, need: hasMoney(60) }),
    D("Éteindre l'ordinateur et aller dormir", "😴", "Tu fermes l'écran, tu gardes ton argent et tu t'endors rapidement. La sagesse gagne parfois, sans gloire.", { sante: 2, prudent: 1, bonheur: 1 }, { risk: 0 }),
  ],
});

// ---------------- le casino qui revient trop souvent ----------------
ev("jeu_derapage", {
  once: false, cool: 8, rar: "peu", tags: ["argent", "casino"], ic: "🎲", ages: [20, 95],
  need: { noprison: true, fn: (p) => ((p.arcs && p.arcs.jeu) || 0) >= 5 },
  roll: { perte: (p) => rnd50(Math.max(300, p.cash * 0.25), 300, 600000, 100) },
  t: "Le casino est devenu un rendez-vous. Tu y vas après le travail, le week-end, parfois à la place des repas. Ton entourage commence à t'observer avec un air que tu n'aimes pas. Cette année, une soirée a coûté très cher, et tu dois décider ce que tu fais.",
  c: [
    D("Reconnaître le problème et demander de l'aide", "🛟", "Tu t'avoues vaincu devant un thérapeute qui ne juge pas. Tu t'interdis les casinos pour quelques années. L'effort est énorme, et ta vie t'en remercie.", { arcreset: "jeu", flag: { banni_casino: 6 }, bonheur: 4, prudent: 3, sante: 2 }, { risk: 0 }),
    C("Retourner jouer pour te refaire", "💥", [
      O(0.3, "Cette fois la chance revient d'un coup. Tu te refais, tu jures que c'est la dernière, tu ne le jures pas à tout le monde.", { gain: (p, x) => Math.round(x.vals.perte * 1.2), bonheur: 4, arc: { jeu: 1 } }),
      O(0.7, "Tu perds encore, et plus que prévu. Tu empruntes à un ami, puis à un autre, puis tu n'oses plus appeler.", { gain: (p, x) => -x.vals.perte, dette: (p, x) => Math.round(x.vals.perte * 0.4), bonheur: -9, sociable: -2, arc: { jeu: 1 }, later: { id: "jeu_creancier", in: [1, 3] } }),
    ], { risk: 5 }),
    D("Tout dire à ton entourage", "🫂", "Tu avoues tout à ceux qui comptent. C'est la pire conversation de ta vie et la plus utile. Ils ne te lâchent pas, et tu n'oses pas encore y croire.", { arc: { jeu: -3 }, bonheur: 2, sociable: 1, bonte: 1 }, { risk: 0 }),
  ],
});

// ---------------- une pause de jeu ----------------
ev("casino_pause", {
  chainOnly: true, once: false, tags: ["argent"], ic: "🌿",
  t: "Tu décides de lever le pied avec les jeux d'argent. Comment t'y prends-tu ?",
  c: [
    D("Supprimer les applications et les cartes de casino", "📵", "Tu supprimes tout, tu rends les cartes de membre et tu respires un peu mieux. Quelques mois plus tard tu es presque fier de toi.", { arc: { jeu: -3 }, bonheur: 2, prudent: 2 }),
    D("Remplacer le jeu par un vrai loisir", "🎸", "Tu te lances dans un nouveau loisir. Tu y passes les soirées qui t'étaient devenues dangereuses, et tu te surprends à y prendre goût.", { arc: { jeu: -2 }, bonheur: 3, creatif: 1, sante: 1 }),
  ],
});

// ---------------- les événements de casino ----------------
ev("casino_croupier_ami", {
  once: false, cool: 10, rar: "peu", tags: ["casino"], ic: "🤵", ages: [21, 90], need: { noprison: true, fn: (p) => ((p.arcs && p.arcs.jeu) || 0) >= 2 && !((p.flags && p.flags.banni_casino) > 0) },
  t: "Un croupier te reconnaît à l'entrée, te salue par ton prénom et te glisse une confidence sur une table qui ne perd jamais. Tu ne sais pas s'il faut le croire.",
  c: [
    D("Suivre son conseil", "🎰", "Tu joues la table indiquée. Elle te rend la petite monnaie, puis plus rien, comme tous les secrets de croupier.", { gain: (p) => -Math.min(Math.floor(p.cash * 0.02), 800), arc: { jeu: 1 }, bonheur: -1 }),
    D("Le remercier sans rien faire", "🙏", "Tu le remercies, tu gardes ton argent. Le croupier t'a trouvé sympathique, et un jour il te le rendra d'une autre manière.", { sociable: 1, bonheur: 1, prudent: 1 }),
  ],
});

// ============================================================
// Grands tournants de la mise à jour finale. Scandales qui durent des années, rivalités et alliances d'affaires,
// transmission d'un héritage, cercles d'influence et événements très rares.
// ============================================================
{
// Grands tournants de la mise à jour finale. Scandales qui durent des années, rivalités et alliances d'affaires,
// transmission d'un héritage, cercles d'influence et événements très rares. Chaque choix laisse des traces plus tard dans la vie.
const { ev, O, C, D } = require("../kit");

const pc = (f, cap) => (p) => Math.round(Math.min(cap || 1e12, Math.max(0, p.cash) * f));
const lose = (f, cap) => (p) => -pc(f, cap)(p);

// ======================================================
// 1. LE SCANDALE QUI SUIT TA FORTUNE
// ======================================================
ev("scandale_fortune", {
  ages: [30, 90], tags: ["social", "argent"], ic: "🗞️", once: false, cool: 14, rar: "peu", need: { net: [120000, null], noprison: true },
  t: "Un journal d'investigation s'intéresse à l'origine de ta fortune. Des documents circulent, des anciens collaborateurs parlent, et ton nom s'étale sur trois colonnes. Que fais-tu face à la presse ?",
  c: [
    D("Tout expliquer avec transparence", "🔦", "Tu ouvres tes comptes et tu réponds à chaque question. Les premiers jours sont rudes, mais le soupçon se dégonfle peu à peu.", { repute: -3, honnete: 3, bonheur: -2, flag: { sous_les_feux: 3 }, later: { id: "scandale_apaisement", in: [2, 4] } }),
    C("Payer cher pour étouffer l'affaire", "💼", [
      O(0.55, "L'argent fait taire les uns et dormir les autres. Le dossier disparaît des unes. Ton conseiller envoie une facture qui fait peur.", { argent: lose(0.05, 400000), repute: -1, honnete: -3, flag: { sous_les_feux: 5 }, later: { id: "scandale_fuite", in: [3, 6], p: 0.7 } }),
      O(0.45, "Un journaliste refuse l'offre et publie tout, avec en prime l'histoire du pot-de-vin refusé.", { argent: lose(0.05, 400000), repute: -9, honnete: -3, bonheur: -6, flag: { sous_les_feux: 6 }, later: { id: "scandale_fuite", in: [1, 3] } }),
    ], { risk: 3 }),
    C("Contre-attaquer en justice", "⚖️", [
      O(0.45, "Le tribunal te donne raison et le journal publie un rectificatif discret. Les lecteurs, eux, retiennent surtout le premier titre.", { argent: lose(0.02, 150000), repute: 2, bonheur: 2, flag: { sous_les_feux: 2 } }),
      O(0.55, "Le procès s'éternise et chaque audience relance l'affaire. Tu perds en argent et en sommeil.", { argent: lose(0.06, 400000), repute: -6, bonheur: -6, flag: { sous_les_feux: 5 }, later: { id: "scandale_apaisement", in: [3, 5] } }),
    ], { risk: 3 }),
    D("Disparaître à l'étranger quelques années", "🏝️", "Tu t'installes au soleil, loin des micros. L'affaire s'oublie, ton réseau aussi, et ton retour sera un événement.", { city: true, repute: -2, bonheur: 1, flag: { sous_les_feux: 4 }, later: { id: "scandale_retour", in: [4, 7] } }),
  ],
});
ev("scandale_apaisement", {
  chainOnly: true, tags: ["social"], ic: "🕊️",
  t: "Le scandale appartient désormais au passé. Un magazine te propose de raconter ta version, calmement, des années après.",
  c: [
    D("Accepter et parler franchement", "🎙️", "Ton récit touche, parce qu'il est honnête. On te regarde enfin autrement.", { repute: 6, honnete: 2, bonheur: 3, unflag: "sous_les_feux" }),
    D("Refuser, la page est tournée", "🚪", "Tu laisses l'histoire dormir. Elle ne sera jamais tout à fait oubliée, mais elle ne te poursuit plus.", { repute: 2, bonheur: 1, unflag: "sous_les_feux" }),
  ],
});
ev("scandale_fuite", {
  chainOnly: true, tags: ["social", "argent"], ic: "📂",
  t: "Un ancien employé, mécontent, ressort les documents de l'affaire étouffée. Cette fois, il y a des preuves et des dates.",
  c: [
    C("Reconnaître les faits et payer", "🧾", [
      O(0.7, "Tu paies, tu t'excuses, tu te fais tout petit. La sanction est lourde mais ton nom ne disparaît pas.", { argent: lose(0.08, 600000), repute: -4, honnete: 3, bonheur: -3, unflag: "sous_les_feux" }),
      O(0.3, "Les autorités ouvrent une enquête. Tu évites la prison de justesse, au prix d'une très lourde amende.", { argent: lose(0.15, 1500000), repute: -8, bonheur: -8, record: 1, unflag: "sous_les_feux" }),
    ], { risk: 3 }),
    D("Nier en bloc", "🙅", "Tu nies, encore et encore. Personne ne te croit vraiment, et tout le monde fait semblant de te croire.", { repute: -8, honnete: -3, bonheur: -4, flag: { sous_les_feux: 6 } }),
  ],
});
ev("scandale_retour", {
  chainOnly: true, tags: ["social"], ic: "✈️",
  t: "Tu rentres après des années d'absence. La presse t'attend à l'aéroport, curieuse et moqueuse. Ton retour est une petite affaire nationale.",
  c: [
    D("Faire un retour fracassant", "🎺", "Tu donnes une conférence de presse très préparée et très drôle. Le public rit, le scandale s'efface sous les applaudissements.", { repute: 5, bonheur: 4, unflag: "sous_les_feux", pub: "✈️ $nom revient après des années d'exil et reprend sa place." }),
    D("Rentrer discrètement", "🌙", "Tu rentres par la porte de service, sans bruit. Tu retrouves une vie plus calme et un peu plus étroite.", { repute: 1, bonheur: 1, unflag: "sous_les_feux" }),
  ],
});

// ======================================================
// 2. RIVALITÉS ET ALLIANCES D'AFFAIRES
// ======================================================
ev("rival_affaires_debut", {
  ages: [25, 70], tags: ["travail", "social"], ic: "🥊", once: false, cool: 10, rar: "peu", need: { nostudy: true, noprison: true, fn: (p) => !!p.job || p.assets.some((a) => a.kind === "entreprise") },
  who: { rival: "rival" },
  t: "Un nouveau venu, $rival, s'installe dans ton milieu avec un grand sourire et de grandes ambitions. Il vise tes clients, tes contacts et peut-être ta place. Comment réagis-tu ?",
  c: [
    D("Le défier ouvertement", "🥊", "Tu annonces la couleur, il relève le gant. L'ambiance s'électrise, ton équipe aussi.", { ambition: 2, courage: 2, arc: { rivalite: 2 }, later: { id: "rival_affaires_guerre", in: [2, 4], keep: true } }),
    D("Lui proposer de s'associer", "🤝", "Tu tends la main avant qu'il ne lève le poing. Il hésite, puis accepte avec un sourire de joueur d'échecs.", { sociable: 2, arc: { alliance: 1 }, later: { id: "alliance_affaires_fruit", in: [2, 4], keep: true } }),
    D("L'ignorer et travailler", "🧘", "Tu laisses les rumeurs filer et tu te concentres sur ton travail. Il avance dans ton ombre, ou devant toi.", { prudent: 2, later: { id: "rival_affaires_ombre", in: [2, 5], keep: true } }),
    D("Le fragiliser en coulisses", "🕳️", "Tu parles à quelques personnes, tu glisses quelques doutes. Il ne saura jamais d'où ça vient, pense-t-on.", { honnete: -3, ambition: 1, pro: { heat: 3 }, arc: { rivalite: 1 }, later: { id: "rival_affaires_guerre", in: [1, 3], keep: true } }),
  ],
});
ev("rival_affaires_guerre", {
  chainOnly: true, tags: ["travail"], ic: "⚔️", who: { rival: "rival" },
  t: "La rivalité avec $rival a pris des proportions. Des clients choisissent un camp, les collègues aussi, et tout le monde parie sur toi, ou contre.",
  c: [
    C("Livrer bataille jusqu'au bout", "⚔️", [
      O(0.5, "Tu l'emportes. $rival quitte le milieu avec sa dignité et tes félicitations contraintes. Tes clients te regardent avec respect.", { argent: pc(0.06, 200000), repute: 5, ambition: 2, pro: { rep: 6, net: 3 }, arcreset: "rivalite" }),
      O(0.5, "Tu perds la bataille. $rival t'enlève deux gros clients et un peu de ta réputation, mais pas de ta détermination.", { argent: lose(0.05, 150000), repute: -4, bonheur: -4, pro: { rep: -3 }, arcreset: "rivalite" }),
    ], { risk: 3 }),
    D("Demander la paix et un partage du terrain", "🕊️", "Vous vous asseyez à la même table. Deux heures et trois cafés plus tard, vous êtes presque amis.", { bonte: 2, sociable: 2, bonheur: 2, arcreset: "rivalite", later: { id: "alliance_affaires_fruit", in: [2, 4], keep: true } }),
    D("Passer à autre chose et changer de métier ou de ville", "🧳", "Tu laisses le champ de bataille à qui le veut. La vie ailleurs est un peu plus douce.", { city: true, bonheur: 2, arcreset: "rivalite", repute: -1 }),
  ],
});
ev("rival_affaires_ombre", {
  chainOnly: true, tags: ["travail"], ic: "🌓", who: { rival: "rival" },
  t: "$rival a grimpé les échelons sans bruit. Aujourd'hui, c'est lui que l'on consulte à ta place, et il t'invite à déjeuner avec une politesse inquiétante.",
  c: [
    D("Accepter et apprendre de lui", "🍽️", "Tu découvres pourquoi il réussit. Sa méthode est simple, discrète et redoutable. Tu en prends une partie.", { intel: 2, ambition: 1, pro: { skill: 5, net: 3 }, bonheur: 1 }),
    D("Refuser et renforcer ta position", "🛡️", "Tu redoubles d'efforts et tu soignes ton réseau. Ton rival le sent et ralentit un peu.", { ambition: 2, pro: { rep: 3, net: 2 }, bonheur: -1 }),
  ],
});
ev("alliance_affaires_fruit", {
  chainOnly: true, tags: ["travail", "argent"], ic: "🤝", who: { rival: "rival" },
  t: "L'alliance avec $rival porte ses fruits. Vous avez monté ensemble une petite affaire, qui grandit plus vite que prévu et que personne d'autre n'aurait osé lancer.",
  c: [
    D("Fonder une société commune", "🏢", "Vous signez chez le notaire, côte à côte. La société rapporte régulièrement et vos noms apparaissent sur la plaque.", { item: (p) => ({ kind: "entreprise", name: "Société commune", value: Math.round(45000 + Math.max(0, p.cash) * 0.15), income: Math.round(5000 + Math.max(0, p.cash) * 0.02) }), pro: { net: 8, rep: 4 }, ambition: 2, sociable: 2, repute: 2, arc: { alliance: 1 } }),
    D("Rester amis, sans papier", "🥂", "Vous gardez votre liberté et un respect tranquille. Chacun saura qui appeler le jour où ça compte.", { pro: { net: 6 }, sociable: 2, bonheur: 3 }),
  ],
});

// ======================================================
// 3. LE TESTAMENT, CE QUE TU LAISSES
// ======================================================
ev("legs_reflexion", {
  ages: [60, 95], tags: ["argent", "famille"], ic: "📜", once: false, cool: 12, rar: "peu", need: { noprison: true, net: [120000, null] },
  t: "Tu as passé l'âge où l'on croit qu'on a le temps. Un notaire pose un dossier sur la table et demande avec douceur ce que tu veux laisser derrière toi. Que décides-tu ?",
  c: [
    D("Tout léguer à ta famille", "👨‍👩‍👧", "Tu rédiges un testament simple et tu prépares chacun à la suite. Tes proches te remercient, et certains en pleurent.", { bonheur: 6, bonte: 3, repute: 1 }, { need: { rel: "family" } }),
    D("Créer une fondation à ton nom", "🏛️", "Tu consacres une grande part de ta fortune à une cause qui te survivra. Ton nom restera sur une plaque et dans de petits cœurs.", { argent: lose(0.3, 20000000), repute: 12, bonte: 4, bonheur: 5, badge: "fondation", pub: "🏛️ $nom consacre une partie de sa fortune à une fondation durable." }, { need: { net: [400000, null] } }),
    D("Tout dépenser avant de partir", "🥂", "Tu offres des voyages, des fêtes et des cadeaux à ceux que tu aimes. Le notaire sourit en essayant de ne pas le montrer.", { argent: lose(0.45, 8000000), bonheur: 9, sociable: 3, repute: 2 }),
    D("Un testament plein de surprises", "🎭", "Tu écris des consignes bizarres et des légataires inattendus. À ton enterrement, personne ne s'ennuiera.", { bonheur: 4, creatif: 3, repute: 3, pub: "🎭 $nom prépare un testament qui fera parler." }),
  ],
});

// ======================================================
// 4. LE CERCLE DES GENS INFLUENTS
// ======================================================
ev("cercle_influence", {
  ages: [35, 80], tags: ["social", "travail"], ic: "🎩", once: false, cool: 12, rar: "peu", need: { noprison: true, fn: (p) => p.stats.repute >= 62 || (p.pro && p.pro.net >= 40) || require("../core").netWorth(p) >= 400000 },
  t: "Une enveloppe crème arrive chez toi. Un cercle très fermé d'hommes et de femmes de pouvoir t'invite à dîner, et le dîner ne se refuse pas vraiment. Que fais-tu ?",
  c: [
    D("Rejoindre le cercle", "🎩", "Tu es accueilli avec une chaleur calculée. Les portes s'ouvrent, les services se rendent, et chaque faveur te coûtera un jour.", { argent: lose(0.01, 30000), pro: { net: 12, rep: 4 }, repute: 3, honnete: -1, ambition: 2, arc: { cercle: 1 } }),
    C("Y aller en simple observateur", "🧐", [
      O(0.7, "Tu écoutes, tu retiens, tu repars avec des noms et la paix de l'esprit. Tu n'as rien promis à personne.", { pro: { net: 5 }, intel: 1, bonheur: 1 }),
      O(0.3, "Tu es démasqué en cinq minutes. L'ambiance se refroidit, et plusieurs portes ne s'ouvriront plus.", { pro: { net: -3 }, repute: -2, bonheur: -2 }),
    ], { risk: 2 }),
    D("Décliner poliment", "🙏", "Tu t'excuses avec élégance. L'hôte sourit, note ton nom et ne t'inquiétera plus.", { prudent: 2, honnete: 1, bonheur: 2 }),
  ],
});

// ======================================================
// 5. LE CRÉANCIER QUI N'OUBLIE PAS
// ======================================================
ev("jeu_creancier", {
  chainOnly: true, tags: ["argent", "casino"], ic: "📞", once: false,
  t: "Un homme poli t'attend à la sortie du travail. Il parle de ta dette de jeu, du temps qui passe, et d'un arrangement amiable qui n'en a que le nom.",
  c: [
    C("Payer ce que tu dois", "💶", [
      O(0.8, "Tu règles tout, jusqu'au dernier centime. La dette disparaît, et l'envie de jouer aussi, pour un temps.", { argent: lose(0.15, 300000), bonheur: 2, prudent: 3, arc: { jeu: -2 } }),
      O(0.2, "Tu paies, mais l'homme revient avec un nouveau chiffre. Il y a toujours un nouveau chiffre.", { argent: lose(0.3, 600000), bonheur: -6, prudent: 2, arc: { jeu: -1 } }),
    ], { risk: 2 }),
    D("Prévenir la police", "🚔", "Tu déposes plainte et tu changes de numéro. Les semaines suivantes sont tendues, mais la menace s'éloigne.", { courage: 2, honnete: 2, bonheur: -2, arc: { jeu: -2 } }),
    D("Fuir en changeant de ville", "🚪", "Tu pars en pleine nuit avec une valise. Le nouveau départ est dur, mais il est un départ.", { city: true, bonheur: -3, prudent: 1, arc: { jeu: -1 } }),
  ],
});

// ======================================================
// 6. LES ÉVÉNEMENTS TRÈS RARES
// ======================================================
ev("rare_mecene_anonyme", {
  ages: [22, 80], tags: ["argent"], ic: "💌", rar: "rare", once: false, cool: 25, need: { noprison: true },
  t: "Un courrier recommandé t'annonce qu'un mécène anonyme souhaite soutenir ton parcours. Il joint un chèque, une lettre et aucune explication.",
  c: [
    D("Accepter avec reconnaissance", "🙏", "Tu encaisses et tu travailles deux fois plus. Ta vie prend un virage, et tu ne sauras jamais qui t'a tendu la main.", { gain: (p) => Math.round(18000 + Math.max(0, p.cash) * 0.08), bonheur: 8, bonte: 2, ambition: 2, pub: "💌 $nom reçoit l'aide d'un mécène anonyme." }),
    D("Enquêter sur l'identité du mécène", "🔎", "Tu finis par apprendre le nom, et l'histoire derrière. Elle est plus belle que prévu, et plus triste.", { gain: 12000, intel: 1, bonheur: 4, meet: ["mentor"] }),
    D("Refuser, on ne sait jamais", "🚫", "Tu renvoies le chèque. Tu resteras avec un doute et une fierté toute neuve.", { prudent: 2, honnete: 2, bonheur: -1 }),
  ],
});
ev("rare_video_virale", {
  ages: [14, 60], tags: ["social"], ic: "📱", rar: "rare", once: false, cool: 20, need: { noprison: true },
  t: "Une vidéo de toi, tournée par hasard par un inconnu, devient virale en une nuit. Des millions de gens te regardent faire exactement ce que tu faisais, très mal.",
  c: [
    C("Surfer sur la vague", "🏄", [
      O(0.55, "Tu enchaînes les invitations, les parrainages et les photos. Pendant un an, tout te réussit, puis la vague retombe doucement.", { gain: 25000, repute: 8, charme: 3, bonheur: 5, pub: "📱 $nom devient célèbre grâce à une vidéo virale." }),
      O(0.45, "La vague te porte puis te lâche brutalement. Tu restes le garçon ou la fille de la vidéo pendant des années.", { gain: 6000, repute: 2, bonheur: -3 }),
    ], { risk: 2 }),
    D("Disparaître des réseaux", "🫥", "Tu supprimes tout, tu fermes ton compte et tu changes d'adresse. La rumeur finit par s'éteindre, et toi tu respires.", { bonheur: 2, prudent: 2 }),
    D("En faire un métier", "🎬", "Tu transformes un accident en carrière. La chaîne grandit, les contrats arrivent et tu apprends un métier inattendu.", { gain: 9000, creatif: 3, sociable: 2, repute: 4, pro: { net: 4 } }),
  ],
});
ev("rare_ile_milliardaire", {
  ages: [30, 85], tags: ["luxe", "social"], ic: "🏝️", rar: "mythique", once: false, cool: 30, need: { noprison: true, net: [600000, null] },
  t: "Un milliardaire que tu n'as jamais rencontré t'invite sur son île privée pour un week-end. Les autres invités sont tous célèbres, et il refuse de dire pourquoi toi.",
  c: [
    C("Accepter l'invitation", "🛩️", [
      O(0.45, "Le week-end est un rêve. Tu repars avec trois alliés, deux associés et le numéro d'un chef étoilé.", { pro: { net: 14, rep: 6 }, repute: 5, bonheur: 8, sociable: 3, meet: ["mentor"], pub: "🏝️ $nom passe un week-end très remarqué sur l'île d'un milliardaire." }),
      O(0.3, "Les photos du week-end fuient dans la presse. L'ambiance était moins élégante que prévu, et ton nom est sur chaque légende.", { repute: -6, bonheur: -3, flag: { sous_les_feux: 4 }, later: { id: "scandale_apaisement", in: [2, 4] } }),
      O(0.25, "Tu passes un excellent week-end et personne n'en parle jamais. Tu ne sauras pas ce qu'on attendait de toi, mais on t'invitera encore.", { bonheur: 5, repute: 1, pro: { net: 6 } }),
    ], { risk: 3 }),
    D("Décliner", "🛑", "Tu regardes l'invitation longtemps, puis tu réponds non. Ta vie reste exactement la même, et tu te le demanderas parfois.", { prudent: 3, honnete: 1, bonheur: 1 }),
  ],
});
ev("rare_double_inconnu", {
  ages: [20, 85], tags: ["social"], ic: "🪞", rar: "mythique", once: false, cool: 30, need: { noprison: true },
  t: "Un homme ou une femme qui te ressemble comme deux gouttes d'eau te salue dans la rue. Il ou elle sait ton prénom, ton quartier et ta date de naissance, et affirme qu'il ne s'agit pas d'un hasard.",
  c: [
    D("Le suivre jusqu'à son café", "☕", "Vous parlez pendant des heures. Vous n'êtes pas parents, mais l'histoire est tellement étrange que vous restez amis pour la vie.", { bonheur: 6, sociable: 2, creatif: 2, meet: ["friend"], pub: "🪞 $nom croise son sosie parfait et devient son ami." }),
    D("Prendre la fuite", "🏃", "Tu t'éloignes d'un pas rapide. Tu te retournes cent fois. Tu penseras à cette rencontre pour le restant de tes jours.", { bonheur: -1, prudent: 2 }),
    D("Raconter l'histoire à la presse", "📰", "Le récit fait le tour du pays. Ton sosie démentira, puis confirmera, puis démentira encore.", { gain: 4000, repute: 4, honnete: -1, bonheur: 2 }),
  ],
});
ev("rare_trahison_associe", {
  ages: [28, 75], tags: ["argent", "travail"], ic: "🕳️", rar: "rare", once: false, cool: 20, need: { noprison: true, asset: "entreprise" },
  t: "Ton associé disparaît un matin avec une partie de la caisse. Le téléphone ne répond plus, la banque t'écrit, et ton comptable te regarde avec pitié.",
  c: [
    C("Le retrouver à tout prix", "🕵️", [
      O(0.35, "Tu le retrouves dans un petit port, un cocktail à la main. Il rend une grande partie de l'argent, et ne te regarde pas dans les yeux.", { gain: (p) => Math.round(Math.min(120000, Math.max(5000, p.cash * 0.05))), repute: 2, bonheur: 2 }),
      O(0.65, "Tu perds des mois et de l'argent à le chercher. Il reste introuvable, et tu apprends à ne plus faire confiance au premier sourire.", { argent: lose(0.04, 100000), bonheur: -6, prudent: 3 }),
    ], { risk: 3 }),
    D("Réparer et repartir de plus belle", "🔧", "Tu serres les dents, tu renégocies, tu travailles la nuit. Ton entreprise survit, et elle est plus solide qu'avant.", { argent: lose(0.03, 80000), ambition: 3, courage: 2, bonheur: -3, pro: { skill: 4, rep: 2 } }),
    D("Porter plainte et laisser la justice faire", "⚖️", "Tu laisses la justice avancer à son rythme. Le jugement arrive quatre ans plus tard, et une partie de l'argent aussi.", { bonheur: -2, honnete: 2, later: { id: "rare_trahison_justice", in: [3, 5] } }),
  ],
});
ev("rare_trahison_justice", {
  chainOnly: true, tags: ["argent"], ic: "🏛️",
  t: "Le tribunal rend enfin son jugement dans l'affaire de ton ancien associé. Une partie de ce qui a disparu doit te revenir.",
  c: [D("Récupérer ce qui est dû", "💶", "Tu reçois un chèque et une lettre d'excuses. Tu as perdu des années, mais pas ton honneur.", { gain: (p) => Math.round(Math.min(150000, Math.max(8000, p.cash * 0.06))), honnete: 2, bonheur: 4, repute: 2 })],
});
ev("rare_sauvetage_inconnu", {
  ages: [12, 90], tags: ["social"], ic: "🛟", rar: "rare", once: false, cool: 20, need: { noprison: true },
  t: "Un inconnu te sauve la vie d'un geste, sans réfléchir, avant de disparaître dans la foule. Tu retiens son visage, son manteau rouge et un détail que lui seul pourrait confirmer.",
  c: [
    D("Le chercher partout", "🔍", "Tu le retrouves au bout de plusieurs mois. Il t'explique que ce n'était rien, et tu lui dis que c'était tout. Vous restez en contact.", { bonheur: 8, bonte: 3, sociable: 2, meet: ["friend"], pub: "🛟 $nom retrouve l'inconnu qui lui a sauvé la vie." }),
    D("Faire un don anonyme à une association de secours", "💝", "Tu paies pour que d'autres soient sauvés. Ton geste restera anonyme, ce qui lui donne encore plus de sens.", { argent: lose(0.01, 20000), bonte: 4, bonheur: 5 }),
    D("Tourner la page", "📖", "Tu ranges l'histoire dans un coin de ta mémoire. Parfois elle revient, la nuit, avec la couleur d'un manteau.", { bonheur: 2, prudent: 1 }),
  ],
});
}
}
