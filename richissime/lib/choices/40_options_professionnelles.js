// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 95_pro_bureau ----------
{
// Onglet Professionnel. Métiers sérieux, chefs d'entreprise et indépendants.
const K = require("../prokit");
const { P, out, chance, fail, S, sal, scale, clamp, job, adult, net } = K;

const share = (ch, f) => (p) => (1 - ch(p)) * f;

// ---------- métier sérieux ----------
{
  const ch = chance(0.5, "intel", { net: 0.002, rep: 0.002 });
  P("b_dossier", "bureau", "📂", "Prendre en charge un dossier difficile", "Celui que personne ne veut. S'il aboutit, ton nom circule dans les couloirs. Sinon, on s'en souvient aussi.",
    { need: job({ ages: [22, 66] }), cool: 1, w: 9, risk: 2,
      outs: [
        out(ch, "Tu portes le dossier à bout de bras et il aboutit. Ton nom circule désormais dans les couloirs de l'entreprise.", { pro: { skill: 5, rep: 4 }, perf: 8, raise: 0.03, bonheur: 3, argent: (p) => sal(p, 0.05) }, true),
        out(share(ch, 0.6), "Le dossier se solde par un compromis. Rien de glorieux, mais personne ne t'en veut.", { pro: { skill: 2 }, perf: 2 }),
        out(share(ch, 0.4), "Le dossier t'échappe et ton chef te le fait remarquer, devant tout le monde.", { pro: { rep: -3 }, perf: -5, bonheur: -3, sante: -1 }),
      ] });
}
{
  const ch = chance(0.62, "intel");
  P("b_certif", "bureau", "🎖️", "Passer une certification de ton métier", "Un examen reconnu dans ta branche, quelques soirées de révision et 1 200 €. Elle rassure les recruteurs et ton patron.",
    { need: job({ ages: [21, 62] }), cost: 1200, cool: 3, w: 7, risk: 1,
      outs: [
        out(ch, "Tu décroches la certification du premier coup. Ton CV brille, ton patron aussi un peu.", { pro: { skill: 8, rep: 2 }, raise: 0.05, intel: 1, flag: { formation_recente: 3 } }, true),
        out(fail(ch), "Tu rates l'examen de peu, mais tu as appris l'essentiel. La prochaine fois sera la bonne.", { pro: { skill: 3 }, bonheur: -2 }),
      ] });
}
P("b_mentor", "bureau", "🧙", "Te trouver un mentor dans la maison", "Un ancien, un directeur, quelqu'un qui connaît les règles non écrites de l'entreprise.",
  { need: job({ ages: [20, 58] }), cool: 3, w: 7, risk: 0,
    outs: [
      out(0.65, "Un directeur te prend sous son aile. Il te raconte comment les choses se décident vraiment.", { pro: { skill: 3, net: 7 }, meet: "mentor", bonheur: 2 }, true),
      out(0.35, "Tu invites plusieurs seniors à déjeuner. L'un d'eux te donne de précieux conseils, les autres paient l'addition en soupirant.", { pro: { skill: 2, net: 3 }, argent: -80 }),
    ] });
{
  const ch = chance(0.5, "charme", { net: 0.002, rep: 0.002 });
  P("b_equipe", "bureau", "🧑‍🤝‍🧑", "Prendre la tête d'une petite équipe", "Plus de responsabilités, plus de réunions, et la chance de prouver que tu sais faire grandir les autres.",
    { need: job({ ages: [24, 62], exp: [2, null] }), cool: 3, w: 8, risk: 2,
      outs: [
        out((p) => ch(p) * 0.18, "Ton équipe devient un modèle pour toute la maison. La direction te propose un nouveau poste.", { promote: true, pro: { skill: 4, rep: 5 }, bonheur: 5, perf: 10 }, true),
        out((p) => ch(p) * 0.82, "Ton équipe tient bien, ton management aussi. Ta réputation de chef sérieux se bâtit.", { pro: { skill: 3, rep: 4 }, perf: 8, raise: 0.05, bonheur: 2 }),
        out(fail(ch), "L'équipe te résiste et un collaborateur démissionne. Tu apprends durement ce que manager veut dire.", { pro: { skill: 2, rep: -2 }, sante: -3, bonheur: -4, perf: -4 }),
      ] });
}
{
  const ch = chance(0.55, "sociable", { net: 0.001 });
  P("b_conference", "bureau", "🎤", "Intervenir dans une conférence de ton secteur", "Un pupitre, un micro, trois cents professionnels qui regardent leurs téléphones.",
    { need: job({ ages: [24, 68] }), cool: 3, w: 6, risk: 1,
      outs: [
        out(ch, "Ton intervention fait mouche. Des cartes de visite pleuvent et un journaliste te cite dans sa chronique.", { pro: { rep: 6, net: 6, skill: 2 }, bonheur: 3, meet: "colleague" }, true),
        out(fail(ch), "Le trac te trahit. Tu perds ton fil devant tout le monde, mais le café était très bon.", { pro: { rep: -2, net: 2 }, bonheur: -3 }),
      ] });
}
P("b_note", "bureau", "📝", "Rédiger une note stratégique pour la direction", "Dix pages denses qui disent ce que tout le monde pense tout bas. Elle peut te propulser ou te griller.",
  { need: job({ ages: [24, 66], exp: [1, null] }), cool: 3, w: 6, risk: 2,
    outs: [
      out((p) => chance(0.45, "intel", { net: 0.001 })(p), "La direction reprend tes idées presque mot pour mot. On te félicite, et on t'ajoute à la liste des gens qui comptent.", { pro: { skill: 3, rep: 5 }, raise: 0.04, perf: 6 }, true),
      out((p) => 0.4, "Ta note est lue, annotée et classée. Mais tes idées circulent.", { pro: { skill: 3, rep: 1 } }),
      out((p) => 0.15, "Ta franchise froisse un directeur. L'ambiance se rafraîchit dans ton service.", { pro: { rep: -3 }, perf: -5, bonheur: -3 }),
    ] });
P("b_conflit", "bureau", "🤝", "Désamorcer un conflit avec ton supérieur", "Un malentendu qui dure depuis des mois. Tu choisis la discussion avant que ça n'explose.",
  { need: job({ ages: [20, 66] }), cool: 2, w: 5, risk: 1, fit: (p) => (p.job && p.job.perf < 55 ? 1.8 : 0.8),
    outs: [
      out((p) => 0.5 + p.traits.sociable / 400, "Vous mettez les choses à plat autour d'un café. L'ambiance redevient respirable et ton chef te confie un dossier.", { pro: { net: 3, rep: 2 }, perf: 6, bonheur: 4 }),
      out((p) => 0.35, "La discussion est polie et ne règle pas grand-chose. Tu gagnes au moins un peu de calme.", { bonheur: 1, perf: 2 }),
      out((p) => 0.15, "Ton chef prend ça pour une attaque. Tu quittes son bureau avec un sourire figé.", { pro: { rep: -2 }, perf: -4, bonheur: -3 }),
    ] });
{
  const ch = chance(0.45, "courage", { net: 0.002, skill: 0.002 });
  P("b_expat", "bureau", "✈️", "Demander une mission à l'étranger", "Un an dans une filiale lointaine. Un autre fuseau horaire, une autre langue, une autre manière de travailler.",
    { need: job({ ages: [24, 56], exp: [2, null] }), cool: 5, w: 4, risk: 2,
      outs: [
        out(ch, "Tu pars pour une filiale à l'étranger. Tu en reviens plus compétent, mieux payé et avec un carnet d'adresses mondial.", { city: true, raise: 0.08, pro: { skill: 7, net: 6 }, bonheur: 4, courage: 3 }, true),
        out(fail(ch), "Ta demande est refusée, mais ton ambition est notée au dossier.", { pro: { rep: 1 }, ambition: 2 }),
      ] });
}
P("b_alerte", "bureau", "📣", "Signaler une pratique douteuse dans ton entreprise", "Tu as vu ce que tu n'aurais pas dû voir. Te taire est confortable, parler peut coûter cher.",
  { need: job({ ages: [22, 64] }), cool: 5, w: 4, risk: 3, fit: (p) => (p.traits.honnete >= 55 ? 2 : 0.5),
    outs: [
      out(0.4, "La direction te remercie et corrige le tir. Ta droiture est reconnue de tous, et c'est rare.", { pro: { rep: 7, skill: 2 }, honnete: 4, bonheur: 5, perf: 6 }, true),
      out(0.35, "Rien ne bouge officiellement, mais tu deviens l'homme ou la femme dont on se méfie. Les invitations au déjeuner se raréfient.", { pro: { net: -4, rep: 1 }, honnete: 3, perf: -8, bonheur: -3 }),
      out(0.25, "On te pousse vers la sortie avec un prétexte plausible. Tu pars la tête haute et le portefeuille léger.", { fire: true, pro: { rep: 4 }, honnete: 5, bonheur: -5, pub: "📣 $nom a été licencié(e) après avoir signalé des pratiques douteuses." }, true),
    ] });
P("b_arrondir", "bureau", "🧮", "Arranger les chiffres pour une grosse prime", "Une écriture comptable qui « anticipe » un contrat, un tableau un peu optimiste. Personne ne regarde jamais de près, jusqu'au jour où quelqu'un regarde.",
  { need: job({ ages: [24, 64], exp: [1, null] }), cool: 4, w: 3, risk: 3, ill: true, tag: "mature", fit: (p) => (p.traits.honnete < 50 ? 1.7 : 0.25),
    outs: [
      out((p) => 0.62 - S(p).heat * 0.004, "La prime tombe, personne ne pose de question. Tu respires.", { argent: (p) => sal(p, 0.3), pro: { heat: 14, rep: 1 }, honnete: -5, bonheur: 3 }),
      out((p) => 0.26 + S(p).heat * 0.003, "Un audit découvre la manipulation. Tu es remercié(e) sur-le-champ, sans lettre de recommandation.", { fire: true, pro: { rep: -8, heat: 12 }, honnete: -3, repute: -6, bonheur: -8, pub: "🧮 $nom est licencié(e) après la découverte de chiffres truqués." }, true),
      out((p) => 0.12 + S(p).heat * 0.002, "Le parquet s'en mêle. Procès, condamnation, et ton nom dans les journaux.", { prison: 2, fire: true, record: 1, pro: { rep: -12, heat: 20 }, repute: -12, bonheur: -10, pub: "🚔 $nom est condamné(e) pour fraude comptable." }, true),
    ] });
{
  const ch = chance(0.5, "charme", { rep: 0.003, skill: 0.002 });
  P("b_prime", "bureau", "💶", "Négocier une prime sur objectifs", "Tu mets tes résultats sur la table avant la période des bilans.",
    { need: job({ ages: [22, 66], exp: [1, null] }), cool: 2, w: 8, risk: 1,
      outs: [
        out(ch, "Ton patron cède. Une prime tombe et ton salaire de base monte un peu.", { argent: (p) => sal(p, 0.12), raise: 0.04, pro: { rep: 1 }, bonheur: 3 }),
        out(fail(ch), "On te répond que ce n'est pas le bon moment. Tu repars avec un sourire et rien d'autre.", { bonheur: -2, perf: -2 }),
      ] });
}
P("b_coach", "bureau", "🧭", "Prendre un coach de carrière", "Quelques séances pour clarifier tes ambitions, travailler ta posture et éviter les erreurs classiques.",
  { need: job({ ages: [24, 62] }), cost: 900, cool: 3, w: 5, risk: 0,
    outs: [
      out(0.2, "Le coach t'aide à saisir une opportunité que tu ne voyais pas. Une promotion arrive dans la foulée.", { promote: true, pro: { skill: 4, net: 2 }, bonheur: 4 }, true),
      out(0.8, "Tu apprends à parler de toi sans rougir ni gonfler les chiffres. Ça paie un peu partout.", { pro: { skill: 4, rep: 2 }, ambition: 2, bonheur: 2 }),
    ] });
P("b_reseau_pro", "bureau", "🪪", "T'inscrire dans une association professionnelle", "Un annuaire, des dîners mensuels et des gens qui se recommandent entre eux.",
  { need: job({ ages: [22, 68] }), cost: 300, cool: 4, w: 5, risk: 0,
    outs: [
      out(0.7, "Les dîners sont longs, mais les contacts sont solides. Un confrère te recommande pour un beau poste.", { pro: { net: 8, rep: 3 }, meet: "colleague", flag: { piston: 3 } }, true),
      out(0.3, "Tu paies ta cotisation et tu manges beaucoup de petits-fours. Rien d'autre.", { pro: { net: 2 }, bonheur: 1 }),
    ] });
P("b_cours_soir", "bureau", "🏫", "Donner des cours du soir dans ton domaine", "Transmettre ce que tu sais, rencontrer des futurs collègues et arrondir tes fins de mois.",
  { need: job({ ages: [25, 70], exp: [3, null] }), cool: 2, w: 5, risk: 0,
    outs: [
      out(0.75, "Tes élèves t'adorent. Tu en profites pour revoir tes bases, et deux d'entre eux te proposent un stage dans leur boîte.", { argent: (p) => sal(p, 0.05), pro: { skill: 3, net: 3, rep: 2 }, bonheur: 3, sante: -1 }),
      out(0.25, "La salle est à moitié vide et les élèves regardent leurs téléphones. Au moins, tu as été payé(e).", { argent: (p) => sal(p, 0.03), sante: -1 }),
    ] });

// ---------- chef d'entreprise ----------
const ent = { asset: "entreprise", nostudy: true, noprison: true, ages: [22, 85] };
const mul = (m) => ({ scaleAssets: { kind: "entreprise", mul: m } });
P("pa_bras_droit", "patron", "🧑‍💼", "Recruter un bras droit", "Un numéro deux qui connaît le métier et qui te libère du quotidien. Il coûte cher et il peut aussi partir chez un concurrent.",
  { need: ent, cost: (p) => clamp(Math.round(net(p) * 0.01 / 100) * 100, 3000, 60000), cool: 4, w: 9, risk: 1,
    outs: [
      out(0.6, "Ton bras droit est une trouvaille. L'entreprise tourne mieux, et toi aussi.", Object.assign({ pro: { skill: 4, net: 3 }, bonheur: 4, sante: 1 }, mul(1.12)), true),
      out(0.28, "Il fait le travail correctement, sans éclat. L'entreprise garde son rythme.", Object.assign({ pro: { skill: 1 } }, mul(1.03))),
      out(0.12, "Il s'en va chez un concurrent avec une partie de ton carnet d'adresses. Mauvaise pioche.", Object.assign({ pro: { net: -4, rep: -2 }, bonheur: -4 }, mul(0.96))),
    ] });
{
  const ch = chance(0.4, "charme", { rep: 0.004, skill: 0.003 });
  P("pa_levee", "patron", "🏦", "Lever des fonds auprès d'investisseurs", "Un dossier de présentation, des rendez-vous qui se ressemblent, et une part de ton entreprise en échange d'argent frais.",
    { need: Object.assign({ net: [30000, null] }, ent), cool: 4, w: 7, risk: 2,
      outs: [
        out(ch, "Les investisseurs signent. L'entreprise change d'échelle et ton carnet de contacts aussi.", Object.assign({ argent: (p) => scale(p, 0.15, 20000, 60000000), pro: { skill: 3, net: 6, rep: 4 }, bonheur: 4, pub: "🏦 L'entreprise de $nom lève des fonds auprès d'investisseurs." }, mul(1.2)), true),
        out(fail(ch), "Les rendez-vous s'enchaînent sans résultat. Tu en retiens tout de même de bons conseils.", { pro: { skill: 2, net: 2 }, bonheur: -2 }),
      ] });
}
{
  const ch = chance(0.4, "courage", { net: 0.002, skill: 0.003 });
  P("pa_export", "patron", "🌍", "Conquérir un marché à l'étranger", "Un salon professionnel, un distributeur local, des normes qui changent à chaque frontière.",
    { need: Object.assign({ net: [20000, null] }, ent), cost: (p) => clamp(Math.round(net(p) * 0.008 / 100) * 100, 2000, 80000), cool: 4, w: 6, risk: 3,
      outs: [
        out(ch, "Ton produit séduit les distributeurs étrangers. Les commandes dépassent toutes tes prévisions.", Object.assign({ pro: { skill: 4, net: 5, rep: 3 }, bonheur: 5 }, mul(1.3)), true),
        out((p) => (1 - ch(p)) * 0.6, "Le marché est plus dur que prévu. Tu repars avec quelques contrats modestes et beaucoup de factures de taxi.", Object.assign({ pro: { skill: 2, net: 2 } }, mul(1.02))),
        out((p) => (1 - ch(p)) * 0.4, "Un distributeur indélicat disparaît avec ton stock. Une leçon coûteuse sur la confiance.", Object.assign({ pro: { rep: -2 }, bonheur: -5 }, mul(0.88)), true),
      ] });
}
{
  const ch = chance(0.38, "creatif", { skill: 0.003 });
  P("pa_pivot", "patron", "🔀", "Changer de modèle économique", "Ton activité s'essouffle. Tu parles de « virage stratégique » à tes salariés, qui comprennent « on va devoir tout refaire ».",
    { need: ent, cool: 5, w: 4, risk: 3,
      outs: [
        out(ch, "Le virage réussit au-delà de tes espérances. Tu es cité en exemple dans les magazines.", Object.assign({ pro: { skill: 6, rep: 6 }, bonheur: 6, pub: "🔀 $nom réussit le pari de réinventer son entreprise." }, mul(1.35)), true),
        out(fail(ch), "Le virage est mal pris. Des clients historiques partent et la trésorerie fond.", Object.assign({ pro: { skill: 2, rep: -3 }, bonheur: -6, sante: -2 }, mul(0.8)), true),
      ] });
}
P("pa_rachat", "patron", "🤝", "Racheter un petit concurrent", "Il est en difficulté, tu as de la trésorerie. Absorber les clients, les équipes et les ennuis.",
  { need: Object.assign({ net: [60000, null] }, ent), cost: (p) => clamp(Math.round(net(p) * 0.06 / 100) * 100, 8000, 8000000), cool: 6, w: 5, risk: 2,
    outs: [
      out(0.55, "L'intégration se passe bien. Les clients restent, les équipes se mélangent et l'entreprise grandit d'un bloc.", Object.assign({ pro: { skill: 4, rep: 4, net: 3 }, bonheur: 3 }, mul(1.28)), true),
      out(0.45, "Les équipes ne se supportent pas et les clients s'évaporent. Le rachat coûte plus qu'il ne rapporte.", Object.assign({ pro: { skill: 3, rep: -2 }, bonheur: -5, sante: -3 }, mul(1.05)), true),
    ] });
P("pa_equipe", "patron", "🎉", "Soigner tes salariés", "Primes, jours de congé en plus, une vraie salle de pause. Tu fidélises, et tu profites aussi du café.",
  { need: ent, cost: (p) => clamp(Math.round(net(p) * 0.004 / 100) * 100, 1000, 40000), cool: 3, w: 6, risk: 0,
    outs: [
      out(0.8, "L'ambiance s'améliore, les départs se raréfient et les clients le sentent. L'entreprise tourne plus fort.", Object.assign({ pro: { rep: 4, net: 2 }, bonte: 2, bonheur: 4 }, mul(1.06))),
      out(0.2, "Tes salariés apprécient, mais le chiffre d'affaires n'en profite pas vraiment cette année.", { pro: { rep: 3 }, bonte: 2, bonheur: 3 }),
    ] });
P("pa_marque", "patron", "🏷️", "Investir dans ta marque", "Un logo repensé, une campagne, un stand tape-à-l'œil. Les clients se souviennent de ce qu'ils voient.",
  { need: ent, cost: (p) => clamp(Math.round(net(p) * 0.006 / 100) * 100, 1500, 90000), cool: 3, w: 6, risk: 1,
    outs: [
      out(0.62, "La marque devient reconnaissable. Les commandes suivent, les journalistes aussi.", Object.assign({ pro: { rep: 6, net: 3 }, repute: 3, bonheur: 3 }, mul(1.1)), true),
      out(0.38, "La campagne passe inaperçue. Tu gardes un très beau logo.", { pro: { rep: 1 }, bonheur: -1 }),
    ] });
P("pa_fisc", "patron", "📑", "Monter un montage fiscal très astucieux", "Une holding à l'étranger, des factures croisées, un comptable qui ne dort plus. Légal sur le papier, surtout.",
  { need: Object.assign({ net: [150000, null] }, ent), cool: 5, w: 3, risk: 3, ill: true, tag: "mature", fit: (p) => (p.traits.honnete < 55 ? 1.5 : 0.5),
    outs: [
      out((p) => 0.62 - S(p).heat * 0.004, "Le montage passe sous les radars. Tu économises beaucoup d'impôts et tu dors presque bien.", { argent: (p) => scale(p, 0.04, 8000, 20000000), pro: { heat: 14 }, honnete: -4, bonheur: 2 }),
      out((p) => 0.38 + S(p).heat * 0.003, "L'administration fiscale redresse tout, avec pénalités. Ton nom sort dans la presse économique.", { argent: (p) => -scale(p, 0.06, 15000, 30000000), pro: { rep: -6, heat: 10 }, repute: -6, bonheur: -6, pub: "📑 $nom subit un redressement fiscal retentissant." }, true),
    ] });
P("pa_vendre", "patron", "💼", "Mettre ton entreprise en vente", "Après tant d'années, tu rêves d'une plage. Les acheteurs sont nombreux, les prix moins.",
  { need: Object.assign({ ages: [45, 85] }, { asset: "entreprise", nostudy: true, noprison: true }), cool: 6, w: 3, risk: 1, fit: (p) => (p.age >= 58 ? 1.8 : 0.6),
    outs: [
      out(0.6, "Un groupe rachète ton entreprise à un bon prix. Tu empoches le fruit de ta vie de travail.", { sell: "entreprise", bonheur: 8, pro: { rep: 3 }, pub: "💼 $nom vend son entreprise à un grand groupe." }, true),
      out(0.4, "Les offres sont décevantes. Tu gardes ton entreprise et tu gagnes une meilleure vue sur sa valeur réelle.", { bonheur: -1, pro: { skill: 2 } }),
    ] });

// ---------- indépendant ----------
const li = { job: { track: "libre" }, nostudy: true, noprison: true, ages: [18, 80] };
{
  const ch = chance(0.45, "charme", { net: 0.003, rep: 0.003 });
  P("li_client", "libre", "🎯", "Décrocher un gros client", "Un contrat qui change ton année et peut-être ta vie. Il exige un devis solide et un sourire naturel.",
    { need: li, cool: 2, w: 9, risk: 2,
      outs: [
        out(ch, "Le gros client signe. Ton carnet de commandes est plein pour des mois et ta banque t'appelle « cher client ».", { raise: 0.15, argent: (p) => sal(p, 0.08), pro: { net: 4, rep: 3, skill: 2 }, bonheur: 5 }, true),
        out(fail(ch), "Le contrat part chez un concurrent moins cher. Tu apprends qu'on ne gagne pas toujours à la qualité.", { pro: { skill: 1 }, bonheur: -3 }),
      ] });
}
P("li_vitrine", "libre", "🖼️", "Soigner ta vitrine", "Site web, portfolio, témoignages de clients. Les gens te jugent avant de te parler.",
  { need: li, cost: 600, cool: 3, w: 6, risk: 0,
    outs: [out(0.85, "Ta vitrine rassure. Les demandes entrantes doublent et les clients arrivent déjà convaincus.", { pro: { rep: 5, net: 3 }, raise: 0.05, bonheur: 2 }, true), out(0.15, "Ton nouveau site est très beau et presque personne ne le visite.", { pro: { rep: 1 } })] });
{
  const ch = chance(0.55, "ambition", { rep: 0.004, net: 0.002 });
  P("li_tarifs", "libre", "🏷️", "Relever tes tarifs", "Tu osais à peine demander. Cette année, tu annonces tes nouveaux prix sans trembler.",
    { need: li, cool: 3, w: 7, risk: 2,
      outs: [
        out(ch, "La plupart de tes clients restent, et tu gagnes plus pour le même travail.", { raise: 0.12, pro: { rep: 2, skill: 1 }, bonheur: 3 }, true),
        out(fail(ch), "Des clients partent. Les autres rouspètent, mais restent. Tu perds un peu et tu apprends beaucoup.", { raise: -0.05, pro: { skill: 2 }, bonheur: -2 }),
      ] });
}
P("li_collectif", "libre", "🫂", "Rejoindre un collectif d'indépendants", "Des bureaux partagés, des projets menés à plusieurs et des déjeuners où l'on se recommande mutuellement.",
  { need: li, cost: 400, cool: 3, w: 6, risk: 0,
    outs: [out(0.8, "Le collectif devient ta deuxième famille de travail. Les recommandations circulent et la solitude s'efface.", { pro: { net: 8, skill: 2 }, bonheur: 4, sociable: 2 }, true), out(0.2, "Le collectif est surtout un lieu de discussions interminables. Tu t'y fais quand même un ami.", { pro: { net: 2 }, bonheur: 1 })] });
P("li_salarie", "libre", "👥", "Embaucher ton premier salarié", "Plus de travail, plus de responsabilités, plus de fiches de paie. Tu changes de catégorie.",
  { need: Object.assign({}, li, { job: { track: "libre", min: 1 } }), cost: 3500, cool: 5, w: 4, risk: 2,
    outs: [
      out(0.6, "Ton salarié est efficace. Tu peux accepter plus de clients et tu respires.", { raise: 0.14, pro: { skill: 3, rep: 2 }, bonheur: 4 }, true),
      out(0.4, "Le nouveau venu coûte plus qu'il ne rapporte. Tu ne regrettes pas l'expérience, mais tu comptes tes sous.", { raise: 0.02, pro: { skill: 3 }, bonheur: -2, sante: -1 }),
    ] });
P("li_niche", "libre", "🔭", "Te spécialiser dans une niche", "Plutôt que tout faire, devenir celui ou celle qu'on appelle pour une chose précise.",
  { need: li, cool: 4, w: 6, risk: 1,
    outs: [
      out(0.65, "Ta niche est étroite et rentable. Tu deviens une référence et tes tarifs suivent.", { raise: 0.1, pro: { skill: 6, rep: 4 }, bonheur: 3 }, true),
      out(0.35, "La niche est un peu trop étroite. Tu perds quelques clients avant d'en trouver de nouveaux.", { pro: { skill: 4 }, bonheur: -1 }),
    ] });
P("li_factures", "libre", "📬", "Courir après les factures impayées", "Relances, appels, lettres recommandées. Ingrat et indispensable.",
  { need: li, cool: 2, w: 5, risk: 0,
    outs: [
      out(0.7, "Les virements finissent par arriver. Ta trésorerie respire et ton moral aussi.", { argent: (p) => sal(p, 0.1), bonheur: 2, sante: -1 }),
      out(0.3, "Un client a disparu avec ta facture. Tu apprends à demander un acompte.", { argent: (p) => sal(p, 0.03), pro: { skill: 2 }, bonheur: -2 }),
    ] });
}

// ---------- 96_pro_terrain_scene ----------
{
// Onglet Professionnel. Métiers manuels et de service, métiers de création et de scène, sport et aventure.
const K = require("../prokit");
const { P, out, chance, fail, S, sal, scale, clamp, job, net, tier } = K;

const share = (ch, f) => (p) => (1 - ch(p)) * f;
const fitTrack = (list) => (p) => (p.job && list.includes(p.job.track) ? 1.9 : 1);

// ================= métiers manuels et de service =================
P("t_nuit", "terrain", "🌙", "Prendre les postes de nuit et de week-end", "Une meilleure paie, des horaires de chauve-souris et des amis qui ne comprennent plus quand tu dors.",
  { need: job({ ages: [18, 62] }), cool: 1, w: 8, risk: 1,
    outs: [
      out(0.8, "Les primes de nuit et de week-end gonflent ton salaire. Ton sommeil fait la grève.", { argent: (p) => sal(p, 0.14), pro: { skill: 1 }, sante: -3, bonheur: -2 }),
      out(0.2, "Un client difficile à trois heures du matin te donne la meilleure histoire de l'année, mais pas de pourboire.", { argent: (p) => sal(p, 0.08), pro: { skill: 2, rep: 1 }, sante: -2 }),
    ] });
{
  const ch = chance(0.62, "intel");
  P("t_qualif", "terrain", "🎓", "Passer une qualification de ton métier", "Un diplôme professionnel reconnu, quelques samedis sacrifiés et 800 €. Les employeurs paient mieux ceux qui ont un papier.",
    { need: job({ ages: [18, 62] }), cost: 800, cool: 3, w: 8, risk: 1,
      outs: [
        out(ch, "Tu décroches la qualification. Ton patron te regarde autrement et ta fiche de paie aussi.", { pro: { skill: 8, rep: 2 }, raise: 0.06, bonheur: 3, flag: { formation_recente: 3 } }, true),
        out(fail(ch), "Tu échoues à l'épreuve pratique à cause d'un détail ridicule. Tu repasseras, mais tu en sais plus qu'avant.", { pro: { skill: 3 }, bonheur: -2 }),
      ] });
}
{
  const ch = chance(0.55, "sociable", { skill: 0.003, rep: 0.003 });
  P("t_referent", "terrain", "🧢", "Devenir le référent de l'équipe", "Celui ou celle à qui l'on pose les questions, qui forme les nouveaux et ferme à clé le soir.",
    { need: job({ ages: [20, 62], exp: [2, null] }), cool: 3, w: 8, risk: 1,
      outs: [
        out((p) => ch(p) * 0.2, "Ta façon de tenir l'équipe n'échappe à personne. On te propose un poste de responsable.", { promote: true, pro: { skill: 3, rep: 4 }, bonheur: 4 }, true),
        out((p) => ch(p) * 0.8, "Les nouveaux t'appellent par ton prénom et le patron te fait confiance. Ta prime en profite.", { pro: { skill: 3, rep: 4 }, raise: 0.04, perf: 7, bonheur: 3 }),
        out(fail(ch), "Tu prends trop sur toi et tu t'épuises à courir derrière tout le monde.", { pro: { skill: 2 }, sante: -3, bonheur: -3, perf: 2 }),
      ] });
}
P("t_materiel", "terrain", "🧰", "Investir dans ton propre matériel", "Des outils pro à toi, un véhicule mieux équipé, une machine qui change tout. Ça se rembourse, ou pas.",
  { need: job({ ages: [20, 64] }), cost: 2500, cool: 4, w: 6, risk: 1,
    outs: [
      out(0.75, "Ton nouveau matériel te rend plus rapide et plus précis. Les clients le remarquent et ton chef aussi.", { pro: { skill: 3, rep: 2 }, raise: 0.08, perf: 6 }, true),
      out(0.25, "Le matériel est magnifique, ta productivité n'a pas bougé d'un millimètre.", { pro: { skill: 1 }, bonheur: 1 }),
    ] });
P("t_clientele", "terrain", "💞", "Te constituer une clientèle fidèle", "Se souvenir des prénoms, des préférences et des anniversaires. Ça prend du temps et ça se rentabilise toute la vie.",
  { need: job({ ages: [18, 70] }), cool: 2, w: 8, risk: 0, fit: fitTrack(["resto", "commerce", "hotel", "coiffeur", "patisserie", "vtc", "nuit", "sommelier"]),
    outs: [
      out(0.7, "Tes habitués te suivent partout, te recommandent à leurs amis et laissent des pourboires généreux.", { argent: (p) => sal(p, 0.07), pro: { net: 6, rep: 4 }, bonheur: 3, sociable: 1 }, true),
      out(0.3, "Les clients défilent sans s'attacher. Tu progresses dans la patience.", { pro: { net: 2, rep: 1 }, bonheur: 1 }),
    ] });
{
  const ch = chance(0.62, "courage", { skill: 0.003 });
  P("t_chantier_risque", "terrain", "⚠️", "Accepter le chantier le plus dangereux", "Mieux payé, plus tendu, avec un casque obligatoire et un chef qui ne sourit pas.",
    { need: job({ ages: [20, 56] }), cool: 2, w: 5, risk: 3, fit: fitTrack(["btp", "agri", "marin", "transport", "pompier", "militaire", "artisan"]),
      outs: [
        out(ch, "Tout se passe bien. La prime de risque est belle et ton nom devient celui qu'on cite quand il faut quelqu'un de fiable.", { argent: (p) => sal(p, 0.22), pro: { skill: 4, rep: 4 }, courage: 2, bonheur: 2 }, true),
        out((p) => (1 - ch(p)) * 0.7, "Un incident te vaut une belle frayeur et quelques jours d'arrêt. La prime est maigre.", { argent: (p) => sal(p, 0.06), pro: { skill: 2 }, sante: -6, bonheur: -3 }),
        out((p) => (1 - ch(p)) * 0.3, "Un accident te cloue au lit pour de longues semaines. Tu t'en sors, mais tu as eu très peur.", { sante: -16, pro: { skill: 1 }, bonheur: -6 }, true),
      ] });
}
P("t_atelier", "terrain", "🏪", "Ouvrir ton propre atelier ou ton commerce", "Un local, un prêt, une enseigne qui porte ton nom. Fini le patron, bonjour les impôts.",
  { need: job({ ages: [24, 58], exp: [3, null], money: [8000, null], noasset: "entreprise" }), cost: 8000, cool: 6, w: 4, risk: 3, fit: fitTrack(["resto", "commerce", "btp", "coiffeur", "patisserie", "artisan", "paysagiste", "hotel", "vtc"]),
    outs: [
      out((p) => clamp(0.4 + S(p).skill * 0.004 + S(p).net * 0.003, 0.2, 0.8), "Le local ne désemplit pas. Ton enseigne devient une adresse du quartier.", { job: { track: "libre", level: 1, mul: 1 }, item: { kind: "entreprise", name: "Ton atelier de quartier", value: 24000, income: 4500, upkeep: 1500 }, pro: { skill: 3, rep: 5, net: 3 }, bonheur: 6, pub: "🏪 $nom ouvre sa propre affaire." }, true),
      out((p) => 0.4, "L'activité démarre doucement. Tu travailles beaucoup, tu gagnes peu, mais c'est à toi.", { job: { track: "libre", level: 0, mul: 1 }, item: { kind: "entreprise", name: "Ton petit atelier", value: 11000, income: 800, upkeep: 900 }, pro: { skill: 3 }, bonheur: 2 }),
      out((p) => 0.2, "Le loyer et les charges t'étranglent. Tu fermes au bout de quelques mois avec une jolie dette.", { dette: 9000, pro: { skill: 2, rep: -2 }, bonheur: -8 }, true),
    ] });
P("t_apprenti", "terrain", "🧑‍🏫", "Former un apprenti", "Transmettre ton geste à un jeune qui t'écoute presque. Tu apprends à expliquer, ce qui revient à apprendre.",
  { need: job({ ages: [28, 68], exp: [4, null] }), cool: 3, w: 5, risk: 0,
    outs: [
      out(0.75, "Ton apprenti progresse et te remercie à sa façon. Ta réputation de bon formateur circule dans la profession.", { pro: { rep: 5, net: 3, skill: 2 }, bonte: 3, bonheur: 4 }, true),
      out(0.25, "Ton apprenti n'est pas fait pour le métier, mais tu gardes un joli souvenir d'élève.", { pro: { rep: 1 }, bonte: 1 }),
    ] });
{
  const ch = chance(0.42, "intel", { skill: 0.004 });
  P("t_concours", "terrain", "🏅", "Passer l'examen professionnel interne", "Une épreuve écrite, une épreuve pratique et un oral devant des gradés qui ne te lâchent pas des yeux.",
    { need: job({ ages: [21, 55], exp: [2, null] }), cool: 3, w: 6, risk: 2, fit: fitTrack(["ordre", "pompier", "militaire", "transport", "public", "enseignement"]),
      outs: [
        out(ch, "Tu es reçu(e) avec un bon classement. Un galon, une augmentation et quelques regards fiers.", { promote: true, pro: { skill: 4, rep: 3 }, bonheur: 5 }, true),
        out(fail(ch), "Tu échoues de peu. Ton dossier est noté pour la prochaine session.", { pro: { skill: 3 }, bonheur: -3 }),
      ] });
}
P("t_saison", "terrain", "🏖️", "Faire une saison dans un autre endroit", "Six mois sur la côte ou à la montagne. Du travail, du soleil ou de la neige, et de nouvelles têtes.",
  { need: job({ ages: [18, 50] }), cool: 4, w: 5, risk: 1, fit: fitTrack(["resto", "hotel", "agri", "nuit", "commerce", "coiffeur"]),
    outs: [
      out(0.7, "La saison est dure et belle. Tu reviens avec de l'argent de côté, une nouvelle ville dans le cœur et un carnet d'adresses élargi.", { city: true, argent: (p) => sal(p, 0.2), pro: { net: 5, skill: 2 }, bonheur: 5 }, true),
      out(0.3, "Le patron de la saison est un tyran. Tu supportes, tu gagnes de quoi tenir, tu repars sans regret.", { argent: (p) => sal(p, 0.1), pro: { skill: 2 }, bonheur: -2, sante: -2 }),
    ] });
{
  const ch = chance(0.4, "creatif", { skill: 0.004, rep: 0.003 });
  P("t_label", "terrain", "⭐", "Viser un label de qualité", "Un guide, une étoile, une distinction régionale. Les inspecteurs passent sans prévenir.",
    { need: job({ ages: [24, 66], exp: [3, null] }), cool: 4, w: 5, risk: 2, fit: fitTrack(["resto", "patisserie", "chocolatier", "sommelier", "agri", "artisan", "hotel", "coiffeur", "paysagiste"]),
      outs: [
        out(ch, "Le label tombe. Les réservations explosent et ton nom est cité dans la presse spécialisée.", { raise: 0.1, pro: { rep: 8, skill: 3, net: 3 }, repute: 3, bonheur: 6, pub: "⭐ $nom décroche une distinction de qualité." }, true),
        out(fail(ch), "L'inspecteur passe, goûte, note, et repart sans un mot. Tu attends les résultats avec angoisse, puis avec résignation.", { pro: { skill: 2 }, bonheur: -3 }),
      ] });
}

// ================= création et scène =================
{
  const ch = chance(0.35, "charme", { net: 0.004, rep: 0.004, skill: 0.003 });
  P("s_casting", "scene", "🎬", "Enchaîner les castings et les auditions", "Des couloirs d'attente, des numéros épinglés et la phrase « on vous rappellera ».",
    { need: job({ ages: [16, 62] }), cool: 1, w: 10, risk: 2,
      outs: [
        out((p) => ch(p) * 0.25, "Un rôle important t'est confié. Ton nom apparaît sur l'affiche et les propositions suivantes arrivent toutes seules.", { raise: 0.2, exp: 1, pro: { skill: 4, rep: 9, net: 4 }, repute: 4, bonheur: 7, pub: "🎬 $nom décroche un rôle important." }, true),
        out((p) => ch(p) * 0.75, "Tu décroches un petit rôle. Ce n'est pas la gloire, mais c'est ton nom au générique.", { argent: (p) => sal(p, 0.08), exp: 1, pro: { skill: 3, rep: 3, net: 3 }, bonheur: 3 }),
        out(fail(ch), "Les refus s'enchaînent. Tu apprends à encaisser, à sourire, et à changer de métro.", { pro: { skill: 2, net: 1 }, bonheur: -3 }),
      ] });
}
{
  const ch = chance(0.5, "charme", { net: 0.003, rep: 0.004 });
  P("s_agent", "scene", "📇", "Trouver un agent", "Quelqu'un qui défend tes intérêts et prend un pourcentage sur chaque contrat.",
    { need: job({ ages: [18, 66] }), cool: 5, w: 6, risk: 1, fit: (p) => (S(p).net >= 15 ? 1.5 : 0.8),
      outs: [
        out(ch, "Ton agent est excellent. Les contrats sont meilleurs, les négociations plus fermes et ton temps plus libre.", { raise: 0.12, pro: { net: 8, rep: 3, skill: 1 }, bonheur: 3 }, true),
        out(fail(ch), "Ton agent n'a pas le temps de s'occuper de toi, mais il prend quand même son pourcentage.", { argent: (p) => -sal(p, 0.03), pro: { net: 2 }, bonheur: -2 }),
      ] });
}
{
  const ch = chance(0.3, "creatif", { skill: 0.004, net: 0.002, rep: 0.003 });
  P("s_projet", "scene", "🎞️", "Monter un projet personnel", "Un court métrage, un album, une expo, un spectacle de ton cru. Tu y crois, ça te coûte cher.",
    { need: job({ ages: [18, 70] }), cost: 2500, cool: 3, w: 8, risk: 3,
      outs: [
        out((p) => ch(p) * 0.2, "Ton projet est repéré par un festival et la presse. Tout le monde te veut soudain.", { raise: 0.25, argent: (p) => sal(p, 0.15), pro: { skill: 5, rep: 12, net: 6 }, repute: 6, bonheur: 9, pub: "🌟 Le projet de $nom fait sensation." }, true),
        out((p) => ch(p) * 0.8 + 0.15, "Ton projet est salué par un public restreint et enthousiaste. Tu rentres dans tes frais, plus ou moins.", { pro: { skill: 4, rep: 4, net: 3 }, bonheur: 5, creatif: 2 }),
        out((p) => Math.max(0.05, 0.85 - ch(p) - 0.15), "Le projet passe inaperçu. Tu l'aimes encore plus que personne d'autre.", { pro: { skill: 3 }, bonheur: 1, creatif: 1 }),
      ] });
}
P("s_tournee", "scene", "🚐", "Partir en tournée ou en résidence", "Des villes que tu ne connaissais pas, des salles de taille variable et des hôtels de passage.",
  { need: job({ ages: [18, 64] }), cool: 3, w: 6, risk: 1,
    outs: [
      out(0.7, "La tournée est fatigante et belle. Tu reviens avec de l'argent, des contacts partout et un public qui sait ton nom.", { argent: (p) => sal(p, 0.15), pro: { net: 6, rep: 5, skill: 2 }, sante: -2, bonheur: 4 }, true),
      out(0.3, "Les salles sont à moitié vides et les hôtels trop chauds. La tournée n'est pas rentable, mais tu progresses.", { argent: (p) => sal(p, 0.02), pro: { skill: 4, net: 2 }, sante: -3, bonheur: -1 }),
    ] });
{
  const ch = chance(0.4, "sociable", { skill: 0.002 });
  P("s_communaute", "scene", "📱", "Construire ta communauté en ligne", "Publier tous les jours, répondre aux commentaires, ne pas lire les mauvais.",
    { need: job({ ages: [14, 60] }), cool: 2, w: 8, risk: 1,
      outs: [
        out((p) => ch(p) * 0.12, "Une de tes publications devient virale. Du jour au lendemain, des milliers de gens te suivent.", { raise: 0.18, pro: { rep: 9, net: 5 }, repute: 8, bonheur: 6, pub: "📱 $nom devient viral(e) du jour au lendemain." }, true),
        out((p) => ch(p) * 0.88 + 0.2, "Ta communauté grandit doucement, avec des fidèles qui commentent, partagent et achètent.", { argent: (p) => sal(p, 0.05), pro: { rep: 4, net: 3 }, repute: 2, bonheur: 2 }),
        out((p) => Math.max(0.05, 1 - ch(p) - 0.2), "Tu publies dans le vide. Le plus gros de ton public est ta tante, qui commente tout.", { pro: { skill: 1 }, bonheur: -1 }),
      ] });
}
P("s_maitre", "scene", "🧑‍🎨", "Prendre des cours avec un maître", "Un artiste reconnu accepte de te prendre en cours. Il est exigeant, souvent injuste et toujours instructif.",
  { need: job({ ages: [16, 70] }), cost: 1500, cool: 3, w: 6, risk: 0,
    outs: [
      out(0.8, "Le maître t'oblige à tout recommencer, puis à tout reprendre. Tu en sors méconnaissable et meilleur(e).", { pro: { skill: 9, net: 3 }, creatif: 3, bonheur: 2 }, true),
      out(0.2, "Le maître te trouve « sans promesse ». Tu travailles trois fois plus pour lui donner tort.", { pro: { skill: 6 }, creatif: 2, bonheur: -2, courage: 1 }),
    ] });
{
  const ch = chance(0.3, "creatif", { skill: 0.005, rep: 0.003 });
  P("s_festival", "scene", "🏆", "Se présenter à un festival ou à un concours", "Un jury, un public et une photo du lauréat dans le journal du lendemain.",
    { need: job({ ages: [16, 70] }), cool: 3, w: 7, risk: 2,
      outs: [
        out((p) => ch(p) * 0.4, "Tu remportes le prix. Les portes qui restaient fermées s'ouvrent comme par magie.", { raise: 0.2, argent: (p) => sal(p, 0.12), pro: { rep: 12, net: 6, skill: 3 }, repute: 6, bonheur: 8, pub: "🏆 $nom remporte un prix prestigieux." }, true),
        out((p) => ch(p) * 0.6 + 0.2, "Tu fais bonne figure sans gagner. Un directeur de théâtre ou de label note ton nom.", { pro: { rep: 4, net: 5, skill: 2 }, bonheur: 3 }),
        out((p) => Math.max(0.05, 0.8 - ch(p)), "Tu repars bredouille. Le prix revient à un cousin du président du jury.", { pro: { skill: 2 }, bonheur: -3 }),
      ] });
}
P("s_collab", "scene", "🤜", "Collaborer avec une figure du milieu", "Un nom connu accepte de travailler avec toi. Tu apprends beaucoup et tu risques d'être éclipsé(e).",
  { need: job({ ages: [18, 66] }), cool: 3, w: 5, risk: 2, fit: (p) => (S(p).net >= 12 || S(p).rep >= 12 ? 1.6 : 0.6),
    outs: [
      out(0.6, "Ta collaboration remporte un franc succès. Les deux noms sont sur l'affiche, et le tien s'en trouve valorisé.", { pro: { net: 6, rep: 7, skill: 3 }, repute: 3, bonheur: 5 }, true),
      out(0.4, "La star prend toute la lumière. Mais tu as appris beaucoup à son contact.", { pro: { net: 3, skill: 4 }, bonheur: 0 }),
    ] });
P("s_alimentaire", "scene", "💰", "Accepter une commande alimentaire bien payée", "Une publicité, un jingle, un contrat « pour la maison ». Pas ton rêve, mais le loyer sera payé.",
  { need: job({ ages: [18, 66] }), cool: 1, w: 8, risk: 1, fit: (p) => (tier(p) <= 2 ? 1.5 : 0.5),
    outs: [
      out(0.75, "La commande est bien payée et vite oubliée. Ton compte en banque respire, ta fierté un peu moins.", { argent: (p) => sal(p, 0.2), pro: { skill: 1, net: 1 }, creatif: -1, bonheur: -1 }),
      out(0.25, "La commande te vaut un client fidèle qui t'en proposera d'autres. Tu fais ton deuil de l'originalité.", { argent: (p) => sal(p, 0.28), pro: { net: 3, rep: 1 }, creatif: -2, bonheur: 0 }),
    ] });
P("s_polemique", "scene", "🔥", "Provoquer la polémique", "Une phrase, un geste, une œuvre qui dérange. Tout le monde en parle, le meilleur et le pire se mélangent.",
  { need: job({ ages: [18, 66] }), cool: 4, w: 3, risk: 3, tag: "loufoque", fit: (p) => (p.traits.courage >= 55 ? 1.7 : 0.5),
    outs: [
      out(0.4, "Le scandale te propulse. Tu es invité(e) partout, on te déteste ou on t'adore et tes tarifs montent.", { raise: 0.2, pro: { rep: 5, net: 4 }, repute: 6, bonheur: 4, pub: "🔥 $nom fait scandale et attire tous les regards." }, true),
      out(0.35, "On te boude pendant quelques mois, puis on oublie. Ton nom est devenu un peu connu.", { pro: { rep: 1 }, repute: 1, bonheur: -2 }),
      out(0.25, "Des partenaires prennent leurs distances. Tu paies cher ta provocation.", { raise: -0.08, pro: { rep: -6, net: -5 }, repute: -6, bonheur: -6 }, true),
    ] });
P("s_ateliers", "scene", "🧑‍🏫", "Animer des ateliers", "Initier des débutants à ce que tu fais. Le plaisir de transmettre, avec de la craie sur les doigts.",
  { need: job({ ages: [20, 75], exp: [2, null] }), cool: 2, w: 5, risk: 0,
    outs: [
      out(0.8, "Tes ateliers sont complets. Quelques élèves deviennent des fidèles et des amis.", { argent: (p) => sal(p, 0.07), pro: { net: 4, rep: 3, skill: 2 }, bonte: 2, bonheur: 4 }),
      out(0.2, "Tes élèves sont dissipés mais généreux. Tu retiens deux ou trois idées en les regardant.", { argent: (p) => sal(p, 0.04), pro: { skill: 2 }, bonheur: 1 }),
    ] });
P("s_mecene", "scene", "🏛️", "Chercher un mécène", "Un dîner, un dossier, un portefeuille qui s'ouvre. Il y a des gens riches qui aiment avoir un artiste dans leur salon.",
  { need: job({ ages: [20, 75] }), cool: 4, w: 5, risk: 1, fit: (p) => (S(p).net >= 12 ? 1.7 : 0.8),
    outs: [
      out((p) => clamp(0.35 + S(p).net * 0.004 + S(p).rep * 0.004, 0.2, 0.8), "Un mécène te soutient. Tu travailles l'esprit libre pendant un an, et ton œuvre y gagne.", { argent: (p) => sal(p, 0.35), pro: { skill: 4, rep: 4, net: 4 }, bonheur: 5 }, true),
      out((p) => 0.4, "Le mécène t'invite, t'écoute, te félicite, et ne signe rien.", { pro: { net: 3 }, bonheur: -1 }),
    ] });
{
  const ch = chance(0.4, "ambition", { net: 0.003, rep: 0.003 });
  P("s_contrat", "scene", "📃", "Signer avec une grande maison", "Un label, un studio, une chaîne ou une maison d'édition. Plus de moyens, moins de liberté.",
    { need: job({ ages: [18, 60] }), cool: 5, w: 4, risk: 2, fit: (p) => (S(p).rep >= 20 ? 2 : 0.4),
      outs: [
        out(ch, "La grande maison te donne des moyens que tu n'avais jamais eus. Ta notoriété bondit.", { raise: 0.3, pro: { rep: 8, net: 5, skill: 3 }, repute: 5, bonheur: 6, pub: "📃 $nom signe avec une grande maison." }, true),
        out(fail(ch), "Les exigences de la maison te pèsent. Tu gagnes plus et tu t'amuses beaucoup moins.", { raise: 0.15, pro: { rep: 2 }, creatif: -3, bonheur: -4 }),
      ] });
}

// ================= sport et aventure =================
P("sp_prepa", "sport", "🏋️", "Tout donner à la préparation physique", "Un programme de pro, des séances à l'aube et un corps qu'on écoute à peine.",
  { need: job({ ages: [16, 42] }), cool: 1, w: 9, risk: 2,
    outs: [
      out(0.78, "Ton corps répond. Tu gagnes en puissance et en endurance, et les chronos suivent.", { sport: 5, pro: { skill: 5 }, perf: 6, sante: 1, bonheur: 2 }, true),
      out(0.22, "Tu forces trop. Une blessure te rappelle que le corps a toujours le dernier mot.", { sport: 1, pro: { skill: 2 }, sante: -8, bonheur: -4 }, true),
    ] });
P("sp_soins", "sport", "🩹", "Soigner une vieille blessure", "Kiné, imagerie, repos forcé. Pas glorieux, mais utile pour durer.",
  { need: job({ ages: [18, 55] }), cost: 1200, cool: 2, w: 6, risk: 0, fit: (p) => (p.stats.sante < 70 ? 1.8 : 0.7),
    outs: [out(0.85, "Le traitement fonctionne. Tu retrouves des sensations oubliées et un calendrier moins stressant.", { sante: 7, sport: 2, pro: { skill: 2 }, bonheur: 3 }), out(0.15, "La guérison est lente. Tu apprends la patience, ce qui n'était pas prévu.", { sante: 3, bonheur: -1 })] });
{
  const ch = chance(0.4, "ambition", { skill: 0.004, rep: 0.004, net: 0.003 });
  P("sp_contrat", "sport", "✍️", "Négocier un nouveau contrat ou un transfert", "Ton agent, un directeur sportif et trois clubs qui font semblant de ne pas se parler.",
    { need: job({ ages: [17, 40] }), cool: 3, w: 8, risk: 2,
      outs: [
        out(ch, "Un meilleur club te veut. Ton nouveau contrat te permet de franchir un cap, en salaire comme en visibilité.", { raise: 0.25, city: true, pro: { rep: 6, net: 4, skill: 2 }, bonheur: 5, pub: "✍️ $nom signe un contrat plus prestigieux." }, true),
        out(fail(ch), "Aucun club ne s'engage. Tu restes où tu es, avec une prolongation moins avantageuse.", { raise: -0.03, pro: { net: 1 }, bonheur: -3 }),
      ] });
}
P("sp_sponsor", "sport", "🧢", "Chercher un sponsor", "Une marque qui colle son logo sur ton maillot en échange d'argent et d'apparitions.",
  { need: job({ ages: [16, 45] }), cool: 3, w: 6, risk: 1, fit: (p) => (S(p).rep >= 8 ? 1.5 : 0.7),
    outs: [
      out((p) => clamp(0.35 + S(p).rep * 0.005 + (p.stats.charme - 50) / 250, 0.15, 0.8), "Une marque te sponsorise. Tes revenus montent et ton visage est partout.", { argent: (p) => sal(p, 0.25), pro: { rep: 5, net: 3 }, repute: 3, bonheur: 4 }, true),
      out((p) => 0.3, "Les marques te trouvent « prometteur(se) » et ne signent pas. Tu continues de payer ton matériel.", { pro: { net: 2 }, bonheur: -1 }),
    ] });
P("sp_mental", "sport", "🧘", "Travailler avec un préparateur mental", "Respiration, visualisation et gestion des gros moments. Beaucoup d'athlètes jurent que tout se joue là.",
  { need: job({ ages: [16, 55] }), cost: 700, cool: 2, w: 6, risk: 0,
    outs: [out(0.8, "Tes nerfs tiennent mieux sous pression. Les moments qui comptent deviennent un terrain de jeu.", { pro: { skill: 5 }, courage: 2, perf: 6, bonheur: 3 }, true), out(0.2, "Tu retiens deux techniques utiles. Le reste ressemble à de la sophrologie pour grands sportifs.", { pro: { skill: 2 }, bonheur: 1 })] });
P("sp_capitaine", "sport", "🎽", "Prendre le brassard de capitaine", "Parler aux arbitres, aux jeunes et au vestiaire quand ça va mal.",
  { need: job({ ages: [22, 42], exp: [3, null] }), cool: 4, w: 5, risk: 1,
    outs: [out(0.7, "Le vestiaire te suit. Ton leadership transforme l'équipe, et le public te le rend bien.", { pro: { rep: 6, net: 3, skill: 2 }, repute: 3, bonheur: 4, perf: 6 }, true), out(0.3, "Le brassard est lourd. Un conflit de vestiaire t'use plus que les matchs.", { pro: { rep: 1, skill: 2 }, bonheur: -3, sante: -1 })] });
P("sp_reconversion", "sport", "🔄", "Préparer ta reconversion", "Un diplôme d'entraîneur, un réseau hors du terrain, un plan B avant que le corps ne décide pour toi.",
  { need: job({ ages: [28, 60] }), cost: 1500, cool: 3, w: 6, risk: 0, fit: (p) => (p.age >= 32 ? 2 : 0.4),
    outs: [out(0.85, "Tu passes les diplômes et tu te fais un nom chez les jeunes. Quand la carrière s'arrêtera, tu ne tomberas pas dans le vide.", { pro: { skill: 4, net: 6, rep: 2 }, intel: 1, flag: { reconversion: 12 }, bonheur: 3 }, true), out(0.15, "Les cours sont ennuyeux, mais le diplôme est dans la poche.", { pro: { skill: 3, net: 2 }, bonheur: 0 })] });
{
  const ch = chance(0.3, "sport", { skill: 0.005, rep: 0.002 });
  P("sp_grand_rdv", "sport", "🥇", "Viser le grand rendez-vous de l'année", "Championnat, finale, course mythique. Toute ta saison converge vers un seul jour.",
    { need: job({ ages: [17, 42] }), cool: 2, w: 8, risk: 3,
      outs: [
        out((p) => ch(p) * 0.3, "Tu le fais. Le jour J, tout s'aligne, et tu réalises l'exploit dont tu rêvais depuis l'enfance.", { raise: 0.3, argent: (p) => sal(p, 0.25), pro: { rep: 14, net: 5, skill: 3 }, repute: 8, bonheur: 10, pub: "🥇 $nom réalise l'exploit de sa carrière." }, true),
        out((p) => ch(p) * 0.7 + 0.2, "Tu fais une belle course. Pas de titre, mais de la fierté et des sponsors rassurés.", { pro: { rep: 4, skill: 3 }, repute: 2, bonheur: 3 }),
        out((p) => Math.max(0.05, 0.8 - ch(p)), "Le jour J, rien ne va. Tu passes l'hiver à te demander pourquoi.", { pro: { rep: -1, skill: 2 }, bonheur: -5 }),
      ] });
}
P("sp_raccourci", "sport", "💉", "Prendre un raccourci douteux", "Un produit, un médecin discret, une promesse de performances. Les contrôles sont de plus en plus fins.",
  { need: job({ ages: [18, 40] }), cool: 4, w: 2, risk: 3, ill: true, tag: "mature", fit: (p) => (p.traits.honnete < 45 ? 1.8 : 0.2),
    outs: [
      out((p) => 0.6 - S(p).heat * 0.004, "Tes performances décollent. Personne ne se pose de questions, et ta fiche de paie non plus.", { sport: 6, raise: 0.15, pro: { skill: 4, heat: 16 }, honnete: -5, sante: -4, bonheur: 3 }),
      out((p) => 0.4 + S(p).heat * 0.003, "Un contrôle te rattrape. Suspension, titres retirés et sponsors qui s'éclipsent. Le monde du sport ne pardonne pas.", { fire: true, pro: { rep: -14, heat: 8 }, honnete: -4, repute: -12, bonheur: -9, pub: "💉 $nom est suspendu(e) pour dopage." }, true),
    ] });
}

// ---------- 97_pro_ombre_mafia ----------
{
// Fichier regroupé. Ombre, mafia, études, apprentissage, chômage, retraite, détention et options pour tous.
// ---------- 97_pro_ombre_mafia ----------
{
// Onglet Professionnel. Activités dans l'ombre et organisation criminelle.
// La pression (heat) monte avec les gros coups et redescend quand on se fait discret. Elle pèse sur chaque arrestation.
const K = require("../prokit");
const { P, out, chance, fail, S, sal, scale, clamp, adult, net } = K;
const C = require("../core");

const noPrison = { nostudy: true, noprison: true };
const shadow = Object.assign({ job: { illicit: true } }, noPrison, { ages: [16, 75] });
const gang = Object.assign({ any: ["mafia", "parrain"] }, noPrison, { ages: [18, 90] });
const boss = Object.assign({ flag: "parrain" }, noPrison, { ages: [25, 90] });
const hot = (p) => S(p).heat;
const jail = (lo, hi) => (p, x, g) => C.rint(g ? g.rng : Math.random, lo, hi);

// ================= activités dans l'ombre =================
{
  const ch = (p) => clamp(0.5 + S(p).skill * 0.004 + (p.stats.intel - 50) / 250 - hot(p) * 0.004, 0.1, 0.85);
  P("o_gros_coup", "ombre", "💎", "Préparer le gros coup", "Un plan minutieux, une équipe, une seule chance. Si ça marche, tu changes de vie. Sinon, la police n'oublie pas.",
    { need: shadow, cool: 2, w: 9, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le coup réussit au-delà de tes espérances. Le butin est énorme, les bonnes histoires se racontent dans les ruelles.", { argent: (p) => scale(p, 0.12, 25000, 6000000), pro: { skill: 4, rep: 6, heat: 20 }, honnete: -4, bonheur: 5, pub: "💎 Un gros coup défraie la chronique. La police cherche les auteurs." }, true),
        out((p) => (1 - ch(p)) * 0.5, "Le coup tourne court. Tu repars les mains vides, mais libre.", { pro: { skill: 2, heat: 8 }, bonheur: -3 }),
        out((p) => (1 - ch(p)) * 0.5, "Tu te fais cueillir par les enquêteurs à la sortie. Procès, condamnation et ton nom dans le journal.", { prison: jail(2, 6), pro: { rep: -4, heat: 12 }, repute: -10, bonheur: -9, pub: "🚔 $nom est arrêté(e) à l'issue d'un coup manqué." }, true),
      ] });
}
P("o_discret", "ombre", "🕯️", "Te faire oublier toute l'année", "Pas de coup, pas de bruit, pas de sorties dans les endroits fréquentés. La pression retombe, les affaires attendent.",
  { need: shadow, cool: 1, w: 8, risk: 0, fit: (p) => (hot(p) >= 20 ? 2.4 : 0.8),
    outs: [out(0.9, "Tu mènes une vie presque honnête. Les enquêteurs t'oublient doucement, et les revenus fondent.", { pro: { heat: -26, net: -2 }, argent: (p) => sal(p, 0.03), sante: 1, bonheur: 1 }, true), out(0.1, "Tu t'ennuies tellement que tu en fais un peu trop. La pression ne descend pas beaucoup.", { pro: { heat: -8 }, bonheur: -1 })] });
P("o_reperages", "ombre", "🔭", "Faire des repérages minutieux", "Heures de planque, plans griffonnés, horaires d'ouverture. Ce n'est pas glorieux, c'est ce qui sauve.",
  { need: shadow, cool: 2, w: 7, risk: 1,
    outs: [out(0.8, "Tu connais désormais les failles par cœur. Tes prochains coups auront bien moins de hasard.", { pro: { skill: 7, heat: 2 }, intel: 1, prudent: 2 }, true), out(0.2, "Un voisin trop curieux te remarque. Tu abandonnes le plan et ton nom reste dans sa mémoire.", { pro: { skill: 3, heat: 8 }, bonheur: -2 })] });
P("o_complice", "ombre", "🤝", "Recruter un complice de confiance", "Quelqu'un qui connaît le milieu et qui n'a pas peur. Reste à savoir s'il tiendra sous interrogatoire.",
  { need: shadow, cool: 3, w: 6, risk: 2,
    outs: [
      out(0.6, "Ton complice est loyal, adroit et discret. Votre duo a de l'avenir.", { pro: { net: 7, skill: 3 }, meet: "friend", bonheur: 3 }, true),
      out(0.25, "Il parle trop, mais il est utile. Tu apprends à choisir tes confidences.", { pro: { net: 3, heat: 6 }, bonheur: 0 }),
      out(0.15, "C'était un indicateur de la police. Une perquisition a lieu quelques semaines plus tard.", { pro: { heat: 22, net: -4 }, argent: (p) => -sal(p, 0.15), record: 1, bonheur: -6, prison: 1 }, true),
    ] });
{
  const ch = chance(0.55, "intel", { net: 0.003 });
  P("o_papiers", "ombre", "🪪", "Te procurer de nouveaux papiers", "Une identité propre pour repartir à zéro. Les faussaires aiment le liquide.",
    { need: shadow, cost: 3000, cool: 4, w: 5, risk: 2, ill: true, tag: "mature", fit: (p) => (hot(p) >= 25 ? 2.2 : 0.5),
      outs: [
        out(ch, "Les papiers sont impeccables. Ton dossier s'allège et tu peux respirer à nouveau.", { pro: { heat: -30 }, honnete: -2, bonheur: 4 }, true),
        out(fail(ch), "Le faussaire a bâclé son travail. Tu perds ton argent, et on remarque ton nom.", { pro: { heat: 10 }, bonheur: -4 }),
      ] });
}
{
  const ch = chance(0.5, "intel", { skill: 0.003, net: 0.002 });
  P("o_blanchir", "ombre", "🧼", "Blanchir ton argent dans un commerce", "Une laverie, un bar, un petit garage où le tiroir-caisse a beaucoup d'imagination.",
    { need: shadow, cost: 5000, cool: 4, w: 6, risk: 2, ill: true, tag: "mature",
      outs: [
        out(ch, "Ta façade tourne bien. Tes revenus ont désormais une origine presque plausible, et les contrôles s'éloignent.", { pro: { heat: -22, skill: 3 }, argent: (p) => sal(p, 0.06), launder: (p) => ({ amount: Math.round((p.dirty || 0) * 0.6), fee: 0.2 }), item: { kind: "entreprise", name: "Ta petite façade légale", value: 14000, income: 2200, upkeep: 800 }, honnete: -2, bonheur: 2 }, true),
        out(fail(ch), "Un contrôleur trop zélé épluche tes comptes. Le commerce ferme, avec une belle amende.", { dette: 6000, pro: { heat: 14 }, bonheur: -5 }, true),
      ] });
}
{
  const ch = chance(0.45, "charme", { net: 0.004 });
  P("o_corrompre", "ombre", "🕴️", "Arroser un policier", "Un petit cadeau, une grosse enveloppe, des yeux qui se ferment. Ça marche jusqu'au jour où ça ne marche plus.",
    { need: shadow, cost: 2500, cool: 3, w: 5, risk: 3, ill: true, tag: "mature", fit: (p) => (hot(p) >= 15 ? 2 : 0.6),
      outs: [
        out(ch, "Le policier se montre compréhensif. Ton dossier se perd dans un tiroir.", { pro: { heat: -24, net: 3 }, honnete: -4, bonheur: 2 }, true),
        out(fail(ch), "Le policier refuse et note ton nom. Tu passes l'année à surveiller tes arrières.", { pro: { heat: 16 }, bonheur: -5 }),
      ] });
}
{
  const ch = chance(0.45, "intel", { skill: 0.004, net: 0.002 });
  P("o_riche", "ombre", "🎯", "Viser une cible riche", "Un collectionneur, un patron trop sûr de lui, un héritier qui laisse sa porte ouverte.",
    { need: shadow, cool: 2, w: 7, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "L'opération est propre. Ta cible porte plainte, mais n'a rien vu.", { argent: (p) => scale(p, 0.09, 15000, 4000000), pro: { skill: 3, heat: 14, rep: 2 }, honnete: -4, bonheur: 4 }),
        out((p) => (1 - ch(p)) * 0.55, "La cible avait prévu le coup. Tu repars bredouille et inquiet(e).", { pro: { skill: 2, heat: 8 }, bonheur: -3 }),
        out((p) => (1 - ch(p)) * 0.45, "Une caméra cachée t'a filmé(e). Dans les jours qui suivent, les enquêteurs sonnent à ta porte.", { prison: jail(1, 4), record: 1, pro: { rep: -4, heat: 12 }, repute: -8, bonheur: -8, pub: "🚔 $nom est arrêté(e) après un vol chez un notable." }, true),
      ] });
}
P("o_recel", "ombre", "📦", "Écouler la marchandise par un receleur", "Des objets sans histoire, des prix sans factures et un receleur qui connaît le marché.",
  { need: shadow, cool: 1, w: 7, risk: 2, ill: true, tag: "mature",
    outs: [
      out((p) => 0.65 - hot(p) * 0.003, "Le receleur est correct. La marchandise s'écoule et l'argent arrive en petites coupures.", { argent: (p) => scale(p, 0.04, 6000, 1500000), pro: { net: 3, heat: 8 }, honnete: -3 }),
      out((p) => 0.25, "Le receleur te paie moins que promis, et tu n'as pas de recours.", { argent: (p) => scale(p, 0.015, 2500, 400000), pro: { heat: 4 }, bonheur: -2 }),
      out((p) => 0.1 + hot(p) * 0.003, "Le receleur est sur écoute. Tout s'écroule en une matinée.", { prison: jail(1, 3), record: 1, pro: { heat: 14, net: -6 }, repute: -6, bonheur: -8 }, true),
    ] });
P("o_indic", "ombre", "📞", "Devenir informateur de la police", "Tu donnes des noms de gens que tu connais. En échange, tu gagnes du répit et une réputation de traître.",
  { need: shadow, cool: 5, w: 3, risk: 3, tag: "mature", fit: (p) => (hot(p) >= 35 ? 2.5 : 0.3),
    outs: [
      out(0.55, "Les enquêteurs oublient ton dossier. Mais dans le milieu, on te regarde de travers.", { pro: { heat: -40, net: -10, rep: -6 }, honnete: -3, bonheur: -3 }, true),
      out(0.3, "Ton nom fuite. Un ancien complice te le fait payer dans une ruelle sombre.", { pro: { heat: -20, net: -14, rep: -8 }, sante: -12, bonheur: -8 }, true),
      out(0.15, "Les enquêteurs ne tiennent aucune promesse. Tu es seul(e) face à tes ennemis.", { pro: { heat: 5, net: -8 }, bonheur: -6 }),
    ] });
{
  const ch = chance(0.55, "intel", { skill: 0.003 });
  P("o_materiel", "ombre", "🧰", "T'équiper comme un professionnel", "Outils de précision, brouilleurs, voiture que personne ne regarde. Ça ne se trouve pas au supermarché.",
    { need: shadow, cost: 4000, cool: 3, w: 5, risk: 1, ill: true, tag: "mature",
      outs: [out(ch, "Ton équipement fait la différence. Tes coups sont plus rapides et plus propres.", { pro: { skill: 8, heat: 3 }, bonheur: 2 }, true), out(fail(ch), "Une partie du matériel ne marche pas comme prévu. Une leçon coûteuse.", { pro: { skill: 3 }, bonheur: -1 })] });
}
P("o_raccrocher", "ombre", "🚪", "Raccrocher pour de bon", "Tu quittes l'ombre. Ta pression retombe, ton compte en banque aussi, ta conscience respire.",
  { need: shadow, cool: 4, w: 4, risk: 0, fit: (p) => (p.age >= 40 || hot(p) >= 50 ? 2.2 : 0.4),
    outs: [out(0.85, "Tu raccroches. Tu as le sentiment de redevenir quelqu'un de normal, et c'est inattendu.", { quit: true, pro: { heat: -30 }, honnete: 5, bonheur: 6 }, true), out(0.15, "Un ancien complice te rattrape et te propose une dernière affaire. Tu refuses, difficilement.", { quit: true, pro: { heat: -15 }, honnete: 3, bonheur: 2 })] });
P("o_hack_cible", "ombre", "💻", "Pirater une grande entreprise", "Une faille, une nuit, des fichiers qui valent plus cher que ta voiture. Les enquêteurs du numérique n'oublient rien.",
  { need: Object.assign({ job: { track: "hacker" } }, noPrison, { ages: [16, 70] }), cool: 2, w: 8, risk: 3, ill: true, tag: "mature",
    outs: [
      out((p) => clamp(0.5 + S(p).skill * 0.004 + (p.stats.intel - 50) / 200 - hot(p) * 0.004, 0.1, 0.85), "Tu entres, tu prends, tu ressors sans laisser de traces. La revente rapporte beaucoup.", { argent: (p) => scale(p, 0.1, 18000, 5000000), pro: { skill: 5, rep: 3, heat: 18 }, honnete: -3, bonheur: 4, pub: "💻 Une grande entreprise annonce avoir été piratée." }, true),
      out((p) => 0.3, "Le système t'a repéré(e) en cours de route. Tu t'enfuis, sans butin et sans traces.", { pro: { skill: 3, heat: 10 }, bonheur: -3 }),
      out((p) => 0.2 + hot(p) * 0.003, "Un enquêteur remonte jusqu'à ton adresse. Perquisition à l'aube.", { prison: jail(2, 5), record: 1, pro: { heat: 14, rep: -3 }, repute: -8, bonheur: -9, pub: "🚔 $nom est arrêté(e) pour piratage informatique." }, true),
    ] });

// ================= organisation criminelle =================
P("m_racket", "mafia", "🚪", "Faire la tournée des commerçants", "Le sourire en coin, la main sur l'épaule et la protection qui se paie en liquide.",
  { need: gang, cool: 1, w: 9, risk: 2, ill: true, tag: "mature",
    outs: [
      out((p) => 0.7 - hot(p) * 0.003, "La tournée est fructueuse. Les commerçants paient, l'organisation te félicite.", { argent: (p) => scale(p, 0.025, 8000, 2000000), pro: { rep: 4, heat: 8, net: 2 }, honnete: -3 }),
      out((p) => 0.22, "Un commerçant refuse et ameute le quartier. Tu règles l'affaire à l'amiable, ce qui t'oblige à une visite supplémentaire.", { argent: (p) => scale(p, 0.01, 3000, 500000), pro: { rep: 1, heat: 10 }, bonheur: -2 }),
      out((p) => 0.08 + hot(p) * 0.002, "Un commerçant porte plainte et la police tend un piège à la tournée suivante.", { prison: jail(1, 4), record: 1, pro: { heat: 14, rep: -3 }, repute: -6, bonheur: -8 }, true),
    ] });
{
  const ch = chance(0.55, "intel", { skill: 0.004, net: 0.002 });
  P("m_blanchiment", "mafia", "🧾", "Superviser le blanchiment de l'organisation", "Des sociétés écrans, des factures qui n'ont jamais vu un service, un comptable qui fait des heures supplémentaires.",
    { need: gang, cool: 2, w: 8, risk: 2, ill: true, tag: "mature",
      outs: [
        out(ch, "Les flux sont propres. Les parrains t'apprécient et la police ne voit que du feu.", { argent: (p) => scale(p, 0.03, 10000, 3000000), launder: (p) => ({ amount: Math.round((p.dirty || 0) * 0.5), fee: 0.12 }), pro: { skill: 5, rep: 4, heat: -12 }, honnete: -2, bonheur: 2 }, true),
        out(fail(ch), "Un contrôle fiscal tombe sur l'une des sociétés. Il faut vite effacer des traces.", { argent: (p) => -scale(p, 0.01, 2000, 600000), pro: { heat: 14, rep: -2 }, bonheur: -3 }),
      ] });
}
P("m_recruter", "mafia", "🧑‍🤝‍🧑", "Recruter de jeunes talents", "Des petits qui veulent grimper vite et qui ont besoin d'un grand frère. Tu bâtis ta propre équipe.",
  { need: gang, cool: 3, w: 6, risk: 2, tag: "mature",
    outs: [
      out(0.65, "Tes recrues sont ambitieuses et loyales. Ton équipe grandit et ton nom pèse.", { pro: { rep: 6, net: 6 }, bonheur: 2 }, true),
      out(0.25, "Une recrue fait des bêtises et attire l'attention des enquêteurs sur ton secteur.", { pro: { rep: 2, net: 3, heat: 16 }, bonheur: -3 }),
      out(0.1, "Une recrue te dénonce pour sauver sa peau. Tu es arrêté(e) pour quelques années.", { prison: jail(2, 6), record: 1, pro: { heat: 20, net: -6 }, repute: -8, bonheur: -9 }, true),
    ] });
{
  const ch = chance(0.5, "charme", { rep: 0.004, net: 0.003 });
  P("m_alliance", "mafia", "🍷", "Négocier une alliance avec une autre famille", "Un repas lent, des sourires polis, un contrat que personne n'écrit.",
    { need: gang, cool: 4, w: 5, risk: 2, tag: "mature",
      outs: [
        out(ch, "L'alliance est scellée. Vos territoires s'accordent et vos ennuis se divisent.", { pro: { rep: 7, net: 5, heat: -5 }, argent: (p) => scale(p, 0.015, 5000, 1000000), bonheur: 3 }, true),
        out(fail(ch), "Le repas tourne court. L'autre famille se sent insultée et les tensions montent.", { pro: { rep: -3, heat: 8 }, bonheur: -4 }),
      ] });
}
{
  const ch = chance(0.45, "courage", { rep: 0.004, skill: 0.003 });
  P("m_guerre", "mafia", "⚔️", "Écraser une famille rivale", "Une offensive, des menaces, des incendies. Ça se gagne vite, ça se paie longtemps.",
    { need: gang, cool: 4, w: 4, risk: 3, ill: true, tag: "mature", fit: (p) => (p.traits.courage >= 50 ? 1.5 : 0.5),
      outs: [
        out(ch, "L'offensive réussit. Le territoire rival tombe, ton prestige explose.", { argent: (p) => scale(p, 0.08, 20000, 12000000), pro: { rep: 12, heat: 24 }, honnete: -6, bonheur: 4, pub: "⚔️ Une guerre de gangs éclate dans $ville." }, true),
        out((p) => (1 - ch(p)) * 0.55, "La riposte est brutale. Tu perds des hommes et de l'argent, mais tu tiens bon.", { argent: (p) => -scale(p, 0.02, 4000, 3000000), pro: { rep: -3, heat: 18 }, sante: -8, bonheur: -6 }),
        out((p) => (1 - ch(p)) * 0.3, "La police profite du désordre pour frapper. Tu es arrêté(e) en pleine action.", { prison: jail(4, 12), record: 1, pro: { heat: 26 }, repute: -12, bonheur: -10 }, true),
        out((p) => (1 - ch(p)) * 0.15, "Une embuscade au coin d'une rue. Tu n'en réchappes pas.", { die: "un règlement de comptes entre familles", pro: { heat: 20 } }, true),
      ] });
}
{
  const ch = chance(0.5, "charme", { net: 0.004 });
  P("m_juge", "mafia", "⚖️", "Arroser un juge ou un élu", "Une invitation, une enveloppe, un service rendu. On ne vous reproche rien tant que vous donnez.",
    { need: gang, cost: 6000, cool: 3, w: 6, risk: 3, ill: true, tag: "mature", fit: (p) => (hot(p) >= 18 ? 2 : 0.8),
      outs: [
        out(ch, "L'élu devient un ami fidèle. Un dossier brûlant disparaît et les contrôles se font plus rares.", { pro: { heat: -28, net: 6, rep: 2 }, honnete: -4, bonheur: 2 }, true),
        out(fail(ch), "Le juge enregistre la conversation. Tu évites le pire de justesse, après des mois d'avocats.", { argent: (p) => -scale(p, 0.01, 3000, 800000), pro: { heat: 14, net: -3 }, bonheur: -5 }, true),
      ] });
}
P("m_facade", "mafia", "🎗️", "Financer une œuvre de charité de façade", "Un gala, un chèque géant, une plaque avec ton nom. Les photographes adorent.",
  { need: gang, cost: (p) => clamp(Math.round(Math.max(0, net(p)) * 0.01 / 100) * 100, 2000, 800000), cool: 3, w: 6, risk: 0, tag: "mature",
    outs: [out(0.8, "La ville te voit comme un bienfaiteur. La police hésite à t'embêter, et les journalistes écrivent des portraits flatteurs.", { pro: { heat: -18, rep: 4 }, repute: 6, bonte: 1, bonheur: 3, pub: "🎗️ $nom finance une œuvre de charité très médiatisée." }, true), out(0.2, "Un journaliste curieux creuse. Il ne trouve rien cette fois, mais il a noté.", { pro: { heat: -6, rep: 2 }, repute: 2 })] });
P("m_omerta", "mafia", "🤐", "Faire respecter la loi du silence", "Un avertissement ici, un regard là. Ceux qui parlent trop apprennent à se taire.",
  { need: gang, cool: 2, w: 6, risk: 2, ill: true, tag: "mature",
    outs: [
      out(0.7, "Plus personne ne bavarde autour de toi. Les enquêteurs se heurtent à des murs.", { pro: { heat: -16, rep: 4, net: 2 }, honnete: -3, bonheur: -1 }),
      out(0.3, "Un témoin appelle la police au lieu de se taire. L'affaire fait du bruit.", { pro: { heat: 12, rep: -2 }, bonheur: -4 }),
    ] });
{
  const ch = chance(0.5, "courage", { rep: 0.004, net: 0.003 });
  P("m_territoire", "mafia", "🗺️", "Ouvrir un nouveau territoire", "Un quartier, un port, une nouvelle ville. Plus de revenus, plus de monde à surveiller.",
    { need: gang, cool: 4, w: 5, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le nouveau territoire est un succès. Les revenus affluent et ton prestige avec eux.", { argent: (p) => scale(p, 0.05, 15000, 8000000), pro: { rep: 7, net: 4, heat: 14 }, honnete: -3, bonheur: 4 }, true),
        out(fail(ch), "Le terrain est déjà occupé. Tu bats en retraite avec des pertes.", { argent: (p) => -scale(p, 0.015, 3000, 1500000), pro: { rep: -2, heat: 10 }, bonheur: -4 }),
      ] });
}
P("m_lieutenant", "mafia", "🕵️", "Te méfier d'un lieutenant", "Il sourit trop, il sait trop, il rentre trop tard. Tu enquêtes avant qu'il n'agisse.",
  { need: boss, cool: 3, w: 6, risk: 2, ill: true, tag: "mature",
    outs: [
      out(0.45, "Tu déjoues un complot de justesse. Le lieutenant disparaît de la ville et ta position est affermie.", { pro: { rep: 6, net: -2, heat: 8 }, honnete: -3, bonheur: 2 }, true),
      out(0.35, "Fausse alerte. Le lieutenant, vexé, prend ses distances.", { pro: { net: -4, rep: -1 }, bonheur: -2 }),
      out(0.2, "Tu avais raison trop tard. Une partie de ton réseau bascule dans l'autre camp.", { argent: (p) => -scale(p, 0.03, 8000, 6000000), pro: { rep: -6, net: -6, heat: 12 }, bonheur: -6 }, true),
    ] });
P("m_dauphin", "mafia", "👑", "Préparer ta succession", "Un héritier, une retraite possible, un conseil des anciens qui te surveille.",
  { need: Object.assign({ flag: "parrain", ages: [45, 95] }, noPrison), cool: 5, w: 4, risk: 1, tag: "mature", fit: (p) => (p.age >= 55 ? 2 : 0.5),
    outs: [out(0.7, "Tu choisis un successeur de confiance. L'organisation respire et les rivaux se calment.", { pro: { rep: 5, net: 5, heat: -14 }, bonheur: 5 }, true), out(0.3, "Deux prétendants se disputent ta place. Tu passes l'année à calmer le jeu.", { pro: { rep: 2, heat: 8 }, bonheur: -3 })] });
}

// ---------- 98_pro_debuts_fin ----------
{
// Onglet Professionnel. Études et débuts, apprentissage, recherche d'activité, retraite active, détention, et options pour tous.
const K = require("../prokit");
const { P, out, chance, fail, S, sal, scale, clamp, tier, net } = K;
const FX = require("../fx");

const studentNeed = (extra) => Object.assign({ fn: (p) => ["lycee", "sup"].includes(p.school.phase), noprison: true, ages: [15, 40] }, extra || {});
const hasSpe = (p) => !!(p.spe && !p.spe.done);
const speFit = (p) => (hasSpe(p) ? 2 : 1);
const sweet = (p) => 0.5 + (hasSpe(p) ? 0.12 : 0) + (p.stats.intel - 50) / 300;

// ================= études et débuts =================
P("e_job_domaine", "etudes", "🧑‍🍳", "Prendre un job étudiant dans ton domaine", "Quelques heures par semaine chez un professionnel de ta filière. On gagne un peu et on apprend beaucoup.",
  { need: studentNeed(), cool: 1, w: 9, risk: 0, fit: speFit,
    outs: [
      out(sweet, "Ton patron aime ton sérieux. Tu apprends plus que dans les cours et tu gagnes de quoi payer tes sorties.", { argent: 2800, speXp: 0.5, pro: { skill: 3, net: 3 }, bonheur: 2, sante: -1 }, true),
      out((p) => 1 - sweet(p), "Le job se limite à porter des cartons. Tu gagnes quelques sous et des courbatures.", { argent: 1800, pro: { net: 1 }, sante: -1 }),
    ] });
{
  const ch = (p) => clamp(0.45 + (hasSpe(p) ? 0.15 : 0) + S(p).net * 0.004 + (p.stats.charme - 50) / 300, 0.15, 0.9);
  P("e_stage", "etudes", "🏢", "Décrocher un stage dans ton domaine", "Quelques semaines ou quelques mois dans une vraie entreprise. Le CV s'étoffe, le monde du travail se dévoile.",
    { need: studentNeed({ ages: [16, 35] }), cool: 2, w: 9, risk: 1, fit: speFit,
      outs: [
        out(ch, "Ton stage est un succès. On te propose de revenir à la fin de tes études, et tu gardes plusieurs contacts précieux.", { speXp: 1, pro: { skill: 4, net: 6, rep: 2 }, flag: { piston: 4 }, bonheur: 4 }, true),
        out(fail(ch), "Tu passes ton stage à photocopier. Mais tu observes tout, et le CV y gagne une ligne.", { speXp: 0.5, pro: { skill: 2, net: 2 }, bonheur: -1 }),
      ] });
}
{
  const ch = (p) => clamp(0.4 + (p.stats.intel - 50) / 200 + (hasSpe(p) ? 0.1 : 0), 0.15, 0.85);
  P("e_projet", "etudes", "🛠️", "Monter un projet ambitieux dans ta filière", "Un prototype, un spectacle, un chantier, un dossier. Quelque chose qu'on peut montrer à un recruteur.",
    { need: studentNeed(), cool: 2, w: 7, risk: 2, fit: speFit,
      outs: [
        out(ch, "Ton projet est remarqué par les professeurs et par un recruteur de passage. Ton avenir s'éclaircit.", { speXp: 1, pro: { skill: 6, rep: 4, net: 3 }, notes: 4, bonheur: 5 }, true),
        out(fail(ch), "Le projet s'enlise, mais tu apprends à travailler en équipe.", { speXp: 0.5, pro: { skill: 3 }, notes: 1, bonheur: -1 }),
      ] });
}
P("e_asso_pro", "etudes", "🎟️", "Rejoindre l'association de ta filière", "Soirées, conférences de professionnels, annuaire des anciens. Un réseau qui servira bien après les cours.",
  { need: studentNeed(), cool: 3, w: 6, risk: 0, fit: speFit,
    outs: [out(0.8, "L'association t'ouvre des portes. Un ancien te recommande pour ton premier emploi.", { pro: { net: 8, rep: 2 }, sociable: 2, bonheur: 3 }, true), out(0.2, "L'association organise surtout des soirées. Tu t'y fais de bons amis, et quelques contacts.", { pro: { net: 3 }, bonheur: 3, sociable: 1 })] });
{
  const ch = (p) => clamp(0.3 + (p.stats.intel - 50) / 180 + (hasSpe(p) ? 0.12 : 0) + (p.school.grade - 50) / 400, 0.1, 0.8);
  P("e_concours", "etudes", "🏆", "Participer à un concours de ta filière", "Un concours entre élèves, devant des professionnels. Une médaille vaut une ligne de CV qui compte.",
    { need: studentNeed(), cool: 3, w: 6, risk: 2, fit: speFit,
      outs: [
        out((p) => ch(p) * 0.35, "Tu remportes le concours. On parle de toi dans la presse locale et les professionnels te remarquent.", { speXp: 1, pro: { skill: 4, rep: 8, net: 4 }, repute: 4, bonheur: 7, pub: "🏆 $nom remporte un concours de sa filière." }, true),
        out((p) => ch(p) * 0.65 + 0.15, "Tu fais bonne figure et tu repars avec une mention. Les jurés ont noté ton nom.", { pro: { skill: 3, rep: 3 }, bonheur: 3 }),
        out((p) => Math.max(0.05, 0.85 - ch(p)), "Tu rates ta présentation. Ça arrive à tout le monde, y compris aux champions.", { pro: { skill: 2 }, bonheur: -3 }),
      ] });
}
P("e_alternance", "etudes", "🔁", "Passer en alternance", "Une semaine à l'école, une semaine en entreprise. Moins de cours, plus de vrai travail, et un salaire en prime.",
  { need: { studying: true, noprison: true, ages: [18, 35] }, cool: 3, w: 5, risk: 1, fit: speFit,
    outs: [
      out(0.75, "L'alternance te va bien. Tu gagnes ta vie, ton entreprise te teste, et ton école te laisse passer.", { argent: 7500, speXp: 1, pro: { skill: 6, net: 5 }, notes: -2, bonheur: 2, sante: -1 }, true),
      out(0.25, "Le rythme est épuisant. Tes notes baissent et ton patron se plaint, mais tu tiens bon.", { argent: 5500, speXp: 0.5, pro: { skill: 4, net: 3 }, notes: -5, sante: -3, bonheur: -3 }),
    ] });
P("e_ancien", "etudes", "☎️", "Demander conseil à un ancien de ta filière", "Un café avec quelqu'un qui est passé par là. Il te dit ce que les brochures n'osent pas écrire.",
  { need: studentNeed(), cool: 2, w: 6, risk: 0, fit: speFit,
    outs: [out(0.8, "L'ancien te donne des conseils précieux et te présente deux de ses contacts. Tu ne regardes plus ton avenir de la même façon.", { pro: { net: 6, skill: 2 }, meet: "mentor", ambition: 2, bonheur: 2 }, true), out(0.2, "Il te parle de ses regrets pendant une heure. Tu notes au moins deux erreurs à ne pas faire.", { pro: { skill: 2, net: 2 }, bonheur: -1 })] });
P("e_changer", "etudes", "🔀", "Changer de spécialisation", "Tu t'es trompé(e) de voie, ou tu as découvert autre chose. Tu perds un peu de temps et tu gagnes de la cohérence.",
  { need: studentNeed({ fn: (p) => ["lycee", "sup"].includes(p.school.phase) && !!p.spe && p.spe.xp >= 1 && p.spe.xp <= 3 }), cool: 4, w: 3, risk: 1, scene: "choix_filiere", fx: { notes: -4, bonheur: -1 } });

// ================= apprentissage =================
const appr = { fn: (p) => p.school.track === "apprenti" && p.age <= 20, noprison: true, ages: [15, 21] };
P("a_polyvalence", "apprenti", "🔧", "Demander à tourner sur tous les postes", "Cuisine, salle, caisse, atelier, livraison. Tu apprends le métier en entier plutôt qu'une seule tâche.",
  { need: appr, cool: 1, w: 8, risk: 0,
    outs: [out(0.8, "Tu touches à tout et tu retiens beaucoup. Ton maître d'apprentissage dit « celui-là ira loin ».", { speXp: 0.5, pro: { skill: 6, rep: 2 }, bonheur: 2, sante: -1 }, true), out(0.2, "On te donne les corvées sans te montrer les gestes. Tu apprends à observer.", { pro: { skill: 3 }, bonheur: -2 })] });
P("a_maitre", "apprenti", "🧑‍🔧", "Gagner la confiance de ton maître d'apprentissage", "Arriver tôt, partir tard, poser les bonnes questions. Un patron qui croit en toi est un trésor.",
  { need: appr, cool: 2, w: 8, risk: 0,
    outs: [out(0.75, "Ton maître d'apprentissage te traite en futur collègue. Il te promet une place après le diplôme.", { pro: { net: 5, rep: 3, skill: 3 }, meet: "mentor", flag: { piston: 4 }, bonheur: 4 }, true), out(0.25, "Il reste distant mais juste. Tu gagnes son respect doucement.", { pro: { skill: 3, rep: 1 }, bonheur: 0 })] });
{
  const ch = (p) => clamp(0.3 + S(p).skill * 0.005 + (p.stats.creatif || p.traits.creatif - 50) / 400 + (p.stats.sport - 50) / 500, 0.1, 0.8);
  P("a_concours", "apprenti", "🥇", "Se présenter au concours du meilleur apprenti", "Une épreuve devant des professionnels, avec une médaille et un carnet d'adresses à la clé.",
    { need: appr, cool: 3, w: 6, risk: 2,
      outs: [
        out((p) => ch(p) * 0.4, "Tu décroches une médaille. Les employeurs de la région t'écrivent avant même ton diplôme.", { speXp: 1, pro: { skill: 5, rep: 9, net: 5 }, repute: 4, bonheur: 7, pub: "🥇 $nom remporte le concours du meilleur apprenti." }, true),
        out((p) => ch(p) * 0.6 + 0.2, "Tu fais un beau parcours. On te remarque sans te couronner.", { pro: { skill: 4, rep: 3 }, bonheur: 3 }),
        out((p) => Math.max(0.05, 0.8 - ch(p)), "Le trac te joue des tours. Tu apprends à garder tes nerfs.", { pro: { skill: 2 }, bonheur: -2 }),
      ] });
}
P("a_embauche", "apprenti", "✅", "Demander à être embauché(e) à la fin", "Tu mets ton avenir sur la table. Ton patron peut dire oui, non ou « on verra ».",
  { need: Object.assign({}, appr, { nojob: true, ages: [17, 21] }), cool: 2, w: 7, risk: 1, fit: (p) => (S(p).net >= 10 ? 1.7 : 1),
    outs: [
      out((p) => clamp(0.45 + S(p).net * 0.006 + S(p).skill * 0.004, 0.2, 0.9), "Ton patron te propose un contrat. Tu entres dans la vie active avec un métier et un poste.", {
        job: (p) => { const T = (p.spe && p.spe.tracks.find((t) => FX.canWork(p, t))) || "commerce"; return { track: T, level: 0, mul: 1.05 }; }, pro: { rep: 3 }, bonheur: 6 }, true),
      out((p) => 0.4, "Ton patron n'a pas les moyens de t'embaucher, mais il te recommande à un confrère.", { pro: { net: 4 }, flag: { piston: 3 }, bonheur: 0 }),
    ] });
P("a_gratification", "apprenti", "💶", "Négocier une meilleure gratification", "Tu travailles beaucoup pour peu. Tu demandes, poliment, ce que ton travail vaut.",
  { need: appr, cool: 2, w: 5, risk: 1,
    outs: [out(0.5, "Ton patron cède. Un petit complément chaque mois et un regard plus respectueux.", { argent: 1800, pro: { rep: 2 }, bonheur: 3 }), out(0.5, "On te répond que l'apprentissage est un cadeau. Tu apprends à choisir tes combats.", { pro: { skill: 1 }, bonheur: -2 })] });

// ================= recherche d'activité =================
const nojob = { nojob: true, nostudy: true, noprison: true, retired: false, ages: [17, 72] };
P("c_cible", "chomage", "🎯", "Cibler tes candidatures dans ta spécialité", "Moins d'envois, mieux ciblés. Tu relis chaque annonce, tu adaptes chaque lettre.",
  { prio: 2, need: nojob, cool: 0, w: 14, risk: 0, scene: { id: "sys:jobhunt", vals: { reseau: 1 } }, fit: (p) => (p.spe || p.jobHistory.length ? 1.6 : 1) });
P("c_formation", "chomage", "📚", "Suivre une formation courte", "Quelques semaines pour remettre à niveau ta compétence ou en acquérir une nouvelle. Un certificat vaut mieux que des promesses.",
  { need: nojob, cost: 600, cool: 3, w: 8, risk: 0,
    outs: [out(0.85, "Ta formation débouche sur un certificat solide. Les recruteurs te regardent autrement.", { pro: { skill: 6, net: 2 }, flag: { formation_recente: 3 }, intel: 1, bonheur: 3 }, true), out(0.15, "Le formateur est mauvais, mais le certificat reste valable.", { pro: { skill: 3 }, flag: { formation_recente: 2 } })] });
P("c_benevolat", "chomage", "🤲", "Faire du bénévolat dans ton domaine", "Une association, un club, une petite entreprise qui a besoin de bras. Gratuit, utile, et plein de contacts.",
  { need: nojob, cool: 2, w: 7, risk: 0,
    outs: [out(0.8, "Le bénévolat te remet en selle. Une responsable te propose de te recommander, et ton moral remonte.", { pro: { skill: 3, net: 6, rep: 2 }, bonte: 2, bonheur: 4 }, true), out(0.2, "Tu travailles beaucoup sans rien récolter, sauf le plaisir d'être utile.", { pro: { skill: 2, net: 2 }, bonte: 1, bonheur: 2 })] });
P("c_contrats", "chomage", "🧾", "Enchaîner de petits contrats", "Une mission ici, un remplacement là. Ce n'est pas stable, mais ça paie et ça réchauffe le CV.",
  { need: nojob, cool: 1, w: 8, risk: 0, fit: (p) => (tier(p) <= 2 ? 1.6 : 0.4),
    outs: [out(0.75, "Les petits contrats s'enchaînent. Tu gagnes de quoi vivre et une réputation de personne fiable.", { argent: 6500, pro: { skill: 2, net: 3, rep: 1 }, sante: -1, bonheur: 0 }), out(0.25, "Un contrat est annulé sans préavis. Tu apprends à ne jamais compter sur une promesse verbale.", { argent: 3200, pro: { skill: 1 }, bonheur: -2 })] });
P("c_ancien", "chomage", "📞", "Reprendre contact avec un ancien employeur", "Tu n'as pas claqué la porte, tu as juste laissé le temps passer. Un appel, un café, un possible retour.",
  { need: nojob, cool: 3, w: 6, risk: 1, fit: (p) => (p.jobHistory.length ? 1.7 : 0),
    outs: [out(0.5, "Ton ancien patron t'accueille à bras ouverts. Il te reprend, à un meilleur poste que tu ne le craignais.", { jobHunt: true, pro: { net: 3, rep: 2 }, bonheur: 5 }, true), out(0.5, "Il n'a rien de disponible, mais il te recommande à des amis. C'est un début.", { pro: { net: 4 }, flag: { piston: 3 } })] });
P("c_salon", "chomage", "🏟️", "Aller à un salon de l'emploi", "Cent stands, mille CV, un buffet décevant. Quelques bonnes rencontres, avec un peu de chance.",
  { need: nojob, cool: 2, w: 6, risk: 0, scene: { id: "sys:jobhunt", vals: { reseau: 1 } }, fx: { pro: { net: 3 } } });

// ================= retraite active =================
const retired = { retired: true, noprison: true, ages: [58, 105] };
P("r_conseil", "retraite", "🧓", "Devenir conseiller dans ton ancien secteur", "Tu connais tous les pièges. Les jeunes boîtes paient pour les éviter.",
  { need: retired, cool: 2, w: 8, risk: 0, fit: (p) => (S(p).skill >= 15 || (p.exp && Object.values(p.exp).some((v) => v >= 8)) ? 1.7 : 0.8),
    outs: [out(0.8, "Tes conseils sont précieux. Des jeunes dirigeants t'écoutent comme un oracle et te payent pour ça.", { argent: (p) => Math.max(2500, sal(p, 0.15)), pro: { rep: 4, net: 3 }, bonheur: 5 }, true), out(0.2, "On t'écoute poliment et on fait l'inverse. Tu es quand même payé(e).", { argent: (p) => Math.max(1200, sal(p, 0.06)), bonheur: 0 })] });
P("r_transmettre", "retraite", "🎓", "Transmettre ton savoir à la nouvelle génération", "Un atelier, un cours, des rencontres avec des étudiants qui ne savent pas qu'ils t'écoutent.",
  { need: retired, cool: 2, w: 7, risk: 0,
    outs: [out(0.85, "Tes élèves boivent tes paroles. Plusieurs te donnent des nouvelles longtemps après, ce qui vaut tous les salaires.", { pro: { rep: 5, net: 3 }, bonte: 2, bonheur: 7, sante: 1 }, true), out(0.15, "Ils regardent leurs téléphones, mais l'un d'eux te remercie à la fin.", { pro: { rep: 1 }, bonheur: 3 })] });
P("r_gestion", "retraite", "🗂️", "Gérer tes placements avec attention", "Un an à suivre les marchés, à discuter avec ton conseiller et à ne pas céder à la panique.",
  { need: Object.assign({ money: [10000, null] }, retired), cool: 2, w: 6, risk: 1,
    outs: [out(0.6, "Ta gestion méthodique porte ses fruits. Tes économies tiennent mieux le coup que celles des autres.", { argent: (p) => Math.max(800, scale(p, 0.01, 800, 5000000)), pro: { skill: 2 }, bonheur: 2 }), out(0.4, "Les marchés font leur marché. Tu gardes ton calme, ce qui compte.", { prudent: 2, bonheur: 1 })] });
P("r_mi_temps", "retraite", "🕰️", "Reprendre une activité à temps partiel", "Pas par besoin, par goût. Un client fidèle, un ancien collègue ou un voisin qui t'appelle.",
  { need: retired, cool: 1, w: 7, risk: 0, fit: (p) => (tier(p) <= 2 ? 1.6 : 0.8),
    outs: [out(0.85, "Quelques jours par semaine suffisent pour arrondir tes fins de mois et garder le moral.", { argent: (p) => Math.max(3000, sal(p, 0.2)), pro: { net: 2 }, bonheur: 3, sante: -1 }), out(0.15, "Tu reprends vite goût aux réunions inutiles. Tu arrêtes au bout de trois mois.", { argent: 1200, bonheur: -1 })] });
P("r_jeune", "retraite", "🌱", "Financer le projet d'un jeune", "Un petit-neveu, une voisine, un ancien stagiaire avec une idée. Tu ouvres ton portefeuille.",
  { need: Object.assign({ money: [8000, null] }, retired), cost: (p) => clamp(Math.round(Math.max(0, net(p)) * 0.02 / 100) * 100, 2000, 400000), cool: 3, w: 5, risk: 2, fit: (p) => (p.traits.bonte >= 50 ? 1.6 : 0.8),
    outs: [out(0.3, "Le projet décolle. Le jeune te rembourse bien plus que tu n'avais investi et te remercie publiquement.", { argent: (p) => clamp(Math.round(Math.max(0, net(p)) * 0.06 / 100) * 100, 4000, 1200000), pro: { rep: 5 }, bonte: 2, bonheur: 8, pub: "🌱 $nom soutient un jeune entrepreneur, qui réussit." }, true), out(0.4, "Le projet tient debout sans éclat. Tu es fier(e) de lui.", { argent: (p) => clamp(Math.round(Math.max(0, net(p)) * 0.018 / 100) * 100, 1500, 400000), bonheur: 4 }), out(0.3, "L'argent est parti sans retour. Mais il t'a remercié(e) pour la confiance, et c'est déjà beaucoup.", { bonte: 1, bonheur: 1 })] });

// ================= détention =================
const cell = { prison: true };
P("pr_formation", "prison", "📘", "Suivre une formation professionnelle en détention", "Menuiserie, cuisine, informatique, bâtiment. Un certificat de plus pour préparer l'après.",
  { prio: 1, need: cell, cool: 2, w: 12, risk: 0, anywhere: true,
    outs: [out(0.85, "Tu décroches un vrai certificat. En prison, c'est rare, et à la sortie ce sera très utile.", { pro: { skill: 8, rep: 1 }, intel: 1, bonheur: 3, flag: { formation_recente: 6 } }, true), out(0.15, "Les cours sont irréguliers, mais tu t'accroches. L'effort finira par se voir.", { pro: { skill: 4 }, bonheur: 0 })] });
P("pr_reinsertion", "prison", "🧭", "Préparer ta réinsertion avec un conseiller", "Entretiens, projet de sortie, promesses d'employeurs. Un dossier solide aide aussi à obtenir des remises de peine.",
  { need: cell, cool: 2, w: 10, risk: 0, anywhere: true, hook: "goodbehavior",
    outs: [out(0.8, "Ton dossier de sortie est sérieux. Un employeur t'écrit pour t'attendre, et le juge note ton engagement.", { pro: { net: 4, rep: 2, heat: -10 }, honnete: 3, bonheur: 4 }, true), out(0.2, "Le conseiller est débordé et ne peut te recevoir que deux fois. Le dossier reste mince.", { pro: { net: 1, heat: -4 }, bonheur: -1 })] });
P("pr_contacts", "prison", "🕸️", "Nouer des contacts utiles en cellule", "On y croise des gens bien informés. Ils t'apprennent des choses qui ne s'enseignent pas à l'école, et que tu retiendras.",
  { need: cell, cool: 2, w: 6, risk: 2, anywhere: true, ill: true, tag: "mature",
    outs: [out(0.65, "Tu te fais respecter et tu repars avec une liste de noms. À la sortie, certaines portes s'ouvriront plus vite.", { pro: { net: 8, rep: 4, heat: 6 }, honnete: -3, bonheur: 0 }, true), out(0.35, "Tu te méfies et tu fais bien. Tu tiens ton rang sans t'engager.", { pro: { net: 2, rep: 1 }, prudent: 2 })] });
P("pr_dossier", "prison", "⚖️", "Travailler ton dossier juridique", "Livres de droit, courriers à l'avocat, appels à la commission. Un recours bien fait change parfois une peine.",
  { need: cell, cool: 3, w: 6, risk: 1, anywhere: true,
    outs: [out(0.35, "Ton recours aboutit. La peine est révisée et ton avocat a l'air presque admiratif.", { pro: { skill: 3 }, intel: 1, free: true, bonheur: 10, pub: "⚖️ $nom obtient une révision de sa peine." }, true), out(0.65, "Le recours est rejeté, mais tu en sors avec de vraies notions de droit.", { pro: { skill: 3 }, intel: 1, bonheur: 0 })] });

// ================= pour tout le monde =================
const adultNeed = { nostudy: true, noprison: true, ages: [19, 80] };
P("x_cv", "tous", "📄", "Refaire ton CV et ton profil en ligne", "Mettre en valeur tes réussites, enlever les erreurs de jeunesse, soigner la photo.",
  { need: Object.assign({ nojob: true }, adultNeed), cool: 3, w: 3, risk: 0,
    outs: [out(1, "Ton nouveau CV a fière allure. Les recruteurs réagissent plus vite et plus gentiment.", { pro: { net: 2, rep: 1 }, flag: { bilan_competences: 2 }, bonheur: 1 })] });
P("x_langue", "tous", "🗣️", "Apprendre une langue utile pour le travail", "Anglais des affaires, espagnol, allemand, mandarin. Quelques soirées par semaine pendant un an.",
  { need: adultNeed, cost: 500, cool: 3, w: 4, risk: 0,
    outs: [out(0.75, "Tu te débrouilles enfin dans la langue de tes futurs clients. Les offres plus internationales commencent à arriver.", { pro: { skill: 4, net: 3 }, intel: 1, bonheur: 2 }, true), out(0.25, "Tu apprends surtout à commander un café. C'est déjà ça.", { pro: { skill: 1 }, bonheur: 1 })] });
P("x_numerique", "tous", "💾", "Apprendre un outil numérique utile partout", "Tableur, outil de gestion, intelligence artificielle. Rien d'extraordinaire, mais tout le monde en a besoin.",
  { need: adultNeed, cost: 300, cool: 3, w: 4, risk: 0,
    outs: [out(0.85, "Tu gagnes du temps sur toutes tes tâches. Ton chef ne comprend pas comment tu fais, et ne pose pas de question.", { pro: { skill: 4 }, intel: 1, perf: 3 }, true), out(0.15, "L'outil est difficile à comprendre. Tu en tires au moins quelques raccourcis clavier.", { pro: { skill: 2 } })] });
}
}

// ---------- 98_pro_justice ----------
{
// Onglet Professionnel. La détention en profondeur (s'en sortir par le haut ou par le bas), puis les raccourcis de carrière risqués
// pour devenir star de cinéma, de la musique ou du sport plus vite, au prix de l'argent, du risque ou de la réputation.
const K = require("../prokit");
const { P, out, chance, fail, S, sal, scale, clamp } = K;
const JU = require("../justice");
const IN = require("../interests");
const C = require("../core");

const cell = { prison: true };
const pj = (p) => JU.pris(p);
const left = (p) => (p.prison ? p.prison.left : 0);
const st = (p, k) => (k in p.stats ? p.stats[k] : p.traits[k]);
const yrs = (lo, hi) => (p, x, g) => C.rint(g ? g.rng : Math.random, lo, hi);
const dis = (p) => (p.dirty || 0);

// ================= détention, le bon chemin =================
P("pj_travail", "prison", "🧺", "Travailler pour l'établissement", "Cuisine, buanderie, atelier. Quelques euros par semaine, un dossier qui s'étoffe et des journées qui passent plus vite.",
  { need: cell, anywhere: true, cool: 1, w: 9, risk: 0,
    outs: [
      out(0.85, "Tu deviens fiable aux yeux des surveillants. Ton pécule grossit un peu, et ton dossier aussi.", { argent: 900, pris: { dossier: 5, conduct: 1 }, pro: { skill: 2 }, bonheur: 2 }, true),
      out(0.15, "Un incident à l'atelier te vaut un rapport. Tu retrouves vite la confiance du chef, mais la note reste.", { pris: { dossier: -2 }, bonheur: -1 }),
    ] });
{
  const ch = chance(0.5, "intel", { skill: 0.001 });
  P("pj_diplome", "prison", "🎓", "Passer un diplôme depuis ta cellule", "Cours par correspondance, livres de la bibliothèque et un surveillant qui t'apporte les sujets. Un papier qui compte à la sortie.",
    { need: Object.assign({ fn: (p) => !(p.school.diplomas || []).includes("licence") && !(p.school.diplomas || []).includes("master") && !(p.school.diplomas || []).includes("doctorat") }, cell), anywhere: true, cool: 3, w: 8, risk: 1,
      outs: [
        out(ch, "Tu décroches ton diplôme. Le jury ne sait pas d'où tu passes l'examen, ton CV le saura très bien.", { dipl: (p) => ((p.school.diplomas || []).includes("bac") ? "licence" : (p.school.diplomas || []).includes("bacpro") ? "bac" : "brevet"), intel: 3, pris: { dossier: 8, conduct: 1 }, pro: { skill: 6, rep: 2 }, bonheur: 5, pub: "🎓 $nom décroche un diplôme depuis sa cellule." }, true),
        out(fail(ch), "Tu rates l'examen de peu. Les révisions ne sont pas perdues, et le conseiller note ton effort.", { intel: 2, pris: { dossier: 3 }, pro: { skill: 2 }, bonheur: -1 }),
      ] });
}
{
  const ch = (p) => clamp(0.08 + pj(p).dossier / 170 + pj(p).conduct * 0.05 + pj(p).bribed * 0.07 - Math.max(0, p.record - 1) * 0.03, 0.03, 0.8);
  P("pj_conditionnelle", "prison", "🗝️", "Demander la libération conditionnelle", "Un dossier de sortie, un projet d'emploi, un logement promis et une commission qui décide. Plus ton dossier est épais, mieux ça passe.",
    { need: Object.assign({ fn: (p) => left(p) >= 2 }, cell), anywhere: true, cool: 2, w: 8, risk: 1, fit: (p) => (pj(p).dossier >= 20 ? 2.2 : 0.8),
      outs: [
        out(ch, "La commission accepte. Ta peine est réduite et tu prépares ta sortie avec un vrai projet.", { shorten: (p) => Math.max(1, Math.round(left(p) * 0.45)), pris: { dossier: 5 }, bonheur: 10, pub: "🗝️ $nom obtient une libération conditionnelle." }, true),
        out(fail(ch), "La commission refuse, jugeant ton dossier insuffisant. Elle te dit exactement ce qui manque.", { pris: { dossier: 4 }, bonheur: -4 }),
      ] });
}
{
  const ch = (p) => clamp(0.04 + st(p, "repute") / 900 + pj(p).dossier / 600, 0.02, 0.4);
  P("pj_grace", "prison", "🖋️", "Demander une grâce", "Une lettre, un bon avocat, des soutiens extérieurs et un peu de chance. Ça n'arrive presque jamais, mais ça arrive.",
    { need: Object.assign({ fn: (p) => left(p) >= 3 }, cell), anywhere: true, cool: 4, w: 3, risk: 1,
      outs: [
        out(ch, "Contre toute attente, ta demande est acceptée. Une grosse partie de ta peine s'envole.", { shorten: (p) => Math.max(2, Math.round(left(p) * 0.6)), bonheur: 14, repute: 4, pub: "🖋️ $nom est gracié(e) en partie." }, true),
        out(fail(ch), "La réponse arrive six mois plus tard, en deux lignes. Tu n'attendais pas grand-chose.", { bonheur: -3 }),
      ] });
}
{
  const ch = chance(0.4, "creatif", { skill: 0.001 });
  P("pj_livre", "prison", "📖", "Écrire un livre depuis ta cellule", "Ton histoire, ta version, tes nuits blanches. Un éditeur curieux, ou aucun.",
    { need: Object.assign({ fn: (p) => st(p, "creatif") >= 45 || st(p, "intel") >= 55 }, cell), anywhere: true, cool: 4, w: 5, risk: 1,
      outs: [
        out((p) => ch(p) * 0.4, "Le livre sort et fait du bruit. Les lecteurs te découvrent, les droits d'auteur t'attendent dehors.", { argent: 6000, repute: 6, creatif: 4, pris: { dossier: 8 }, pro: { rep: 4, net: 3 }, bonheur: 8, pub: "📖 Le livre de $nom, écrit en prison, fait parler." }, true),
        out((p) => ch(p) * 0.6, "Un petit éditeur te publie. Peu de ventes, mais un courrier de lecteurs qui te fait pleurer.", { argent: 800, creatif: 3, pris: { dossier: 4 }, bonheur: 5 }),
        out(fail(ch), "Les pages s'entassent sans trouver d'éditeur. Tu as au moins appris à écrire.", { creatif: 2, bonheur: 1 }),
      ] });
}
P("pj_famille", "prison", "📞", "Entretenir le lien avec ceux du dehors", "Lettres, appels, parloirs. Ça demande de l'énergie, et c'est ce qui sauve un couple pendant une longue peine.",
  { need: cell, anywhere: true, cool: 1, w: 9, risk: 0, fit: (p) => (p.partner ? 2 : 1),
    outs: [
      out(0.8, "Tes proches te sentent présents. Le lien tient, et la peine devient un peu plus supportable.", { pris: { lien: 3, dossier: 3 }, rel: { love: 8, mere: 5, pere: 4, bestfriend: 8 }, bonheur: 6 }, true),
      out(0.2, "La ligne est mauvaise, les parloirs trop courts. Tu raccroches avec un goût amer, mais quelqu'un a décroché.", { pris: { lien: 1 }, rel: { love: 3 }, bonheur: 1 }),
    ] });
P("pj_mediation", "prison", "🤝", "Suivre un programme de justice restaurative", "Rencontrer ceux que tu as touchés, comprendre, parfois s'excuser. Pas facile, mais le juge regarde.",
  { need: cell, anywhere: true, cool: 3, w: 5, risk: 1,
    outs: [
      out(0.7, "Le programme te remue. Tu en ressors plus honnête avec toi-même, et ton dossier le dit.", { honnete: 4, bonte: 3, pris: { dossier: 9, conduct: 1 }, shorten: (p) => (left(p) >= 4 ? 1 : 0), bonheur: 4 }, true),
      out(0.3, "Tu t'accroches mais la colère ne s'en va pas. Ton conseiller note quand même ta présence.", { pris: { dossier: 3 }, bonheur: -1 }),
    ] });
P("pj_sante", "prison", "🩺", "Prendre soin de ta santé en détention", "Sport léger, suivi médical, sommeil. Dehors tu y penses peu, ici tu n'as que ça.",
  { need: cell, anywhere: true, cool: 1, w: 6, risk: 0,
    outs: [out(0.9, "Tu retrouves un rythme. Ton corps te remercie, ton humeur aussi.", { sante: 4, bonheur: 3, sport: 2 }, true), out(0.1, "Le suivi médical est lent. Tu te débrouilles avec ce que tu as.", { sante: 1 })] });
P("pj_enseigner", "prison", "📚", "Apprendre à lire à d'autres détenus", "Deux heures par semaine avec ceux qui n'ont jamais eu leur chance. C'est utile, et on te respecte pour ça.",
  { need: cell, anywhere: true, cool: 2, w: 5, risk: 0,
    outs: [out(0.85, "Plusieurs détenus te doivent un premier livre lu. Les surveillants t'estiment, et tu te sens utile pour la première fois depuis longtemps.", { bonte: 4, pris: { dossier: 6, rep: 4, conduct: 1 }, bonheur: 5 }, true), out(0.15, "Les élèves se dissipent. Tu persistes, un seul revient, et c'est déjà beaucoup.", { bonte: 1, pris: { dossier: 2 } })] });
P("pj_boxe", "prison", "🥊", "Monter un cours de boxe dans la cour", "Un sac, des gants, un peu d'autorité. Ceux qui s'entraînent ensemble se battent moins entre eux, en théorie.",
  { need: Object.assign({ fn: (p) => st(p, "sport") >= 40 }, cell), anywhere: true, cool: 3, w: 4, risk: 1,
    outs: [out(0.75, "La cour t'adopte comme entraîneur. Tu gagnes le respect de tous sans lever la main.", { sport: 4, courage: 2, pris: { rep: 10, dossier: 3 }, bonheur: 3 }, true), out(0.25, "Un élève enthousiaste met un surveillant au tapis. Le cours est suspendu pour quelques mois.", { pris: { rep: 4, dossier: -3 } })] });

// ================= détention, l'autre chemin =================
{
  const ch = (p) => clamp(0.35 + st(p, "courage") / 300 + S(p).rep / 300 + p.record * 0.04, 0.1, 0.85);
  P("pj_clan", "prison", "🕴️", "T'allier au clan le plus puissant de la prison", "Un caïd, des gardes du corps, des affaires partout dans l'établissement. Dehors, ils ont des relations jusqu'au sommet.",
    { need: Object.assign({ fn: (p) => !pj(p).gang && !pj(p).snitch }, cell), anywhere: true, cool: 2, w: 8, risk: 3, ill: true, tag: "mature", fit: (p) => (p.org ? 3 : p.flags.milieu_contact ? 1.8 : 1),
      outs: [
        out(ch, "Le clan t'accepte. Tu as désormais de quoi te protéger, de quoi gagner de l'argent, et des amis que tu ne choisiras pas.", { pris: (p, x, g) => ({ gang: p.org ? p.org.name : JU.orgName(g), rep: 14 }), honnete: -3, courage: 2, pro: { net: 6, rep: 3, heat: 4 }, flag: "milieu_contact", bonheur: 2 }, true),
        out(fail(ch), "Le caïd te met à l'épreuve et tu la rates. Tu retournes en cellule avec un œil au beurre noir et ton orgueil en miettes.", { sante: -6, pris: { rep: -4 }, bonheur: -4 }),
      ] });
}
P("pj_grade", "prison", "📈", "Monter en grade dans ton clan", "Tu t'occupes de petits problèmes, puis de plus gros. Ton nom circule dans les couloirs.",
  { need: Object.assign({ fn: (p) => !!pj(p).gang && !pj(p).snitch }, cell), anywhere: true, cool: 2, w: 8, risk: 2, ill: true, tag: "mature",
    outs: [
      out(0.7, "Les anciens te confient les affaires importantes. Dehors, certains commencent à parler de toi avec respect.", { pris: { rep: 16 }, sale: (p) => Math.round(1500 + pj(p).rep * 90), pro: { rep: 5, net: 4, heat: 6 }, honnete: -2 }, true),
      out(0.3, "Une querelle de pouvoir tourne mal. Tu t'en sors avec une blessure et une enquête interne qui rallonge ton séjour.", { sante: -7, extend: 1, pris: { rep: 4 }, pro: { heat: 8 } }),
    ] });
{
  const ch = (p) => clamp(0.4 + pj(p).rep / 220 + (pj(p).gang ? 0.15 : 0) + pj(p).bribed * 0.06, 0.15, 0.88);
  P("pj_trafic", "prison", "📦", "Monter un trafic en détention", "Téléphones, tabac, médicaments. Tout se vend très cher derrière les murs.",
    { need: cell, anywhere: true, cool: 2, w: 7, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le commerce tourne. Tu empiles le liquide dans une planque que même les surveillants ignorent.", { sale: (p) => Math.round(4000 + pj(p).rep * 380 + (pj(p).gang ? 6000 : 0)), pris: { rep: 8 }, pro: { rep: 3, heat: 10 }, honnete: -3, bonheur: 2 }, true),
        out(fail(ch), "Une fouille met à jour ton stock. Isolement, rallonge et perte de ton réseau.", { extend: 2, pris: { rep: -10, dossier: -10 }, pro: { heat: 12 }, sante: -2, bonheur: -6 }),
      ] });
}
{
  const ch = (p) => clamp(0.45 + st(p, "courage") / 300 + pj(p).rep / 300 + (pj(p).gang ? 0.1 : 0), 0.15, 0.85);
  P("pj_racket", "prison", "💢", "Racketter les autres détenus", "Un loyer pour la douche, un loyer pour le préau. Les plus faibles paient, les plus forts regardent.",
    { need: cell, anywhere: true, cool: 2, w: 4, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Tu règnes sur l'étage. Les enveloppes rentrent, et personne n'ose te regarder en face.", { sale: (p) => 2500 + Math.round(pj(p).rep * 120), pris: { rep: 12 }, honnete: -4, bonte: -4, bonheur: 1 }, true),
        out(fail(ch), "Un détenu refuse de payer et porte plainte. Tu prends un rapport et une bonne raclée.", { sante: -6, extend: 1, pris: { rep: -6, dossier: -6 }, bonheur: -4 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + st(p, "charme") / 300 + pj(p).rep / 400, 0.15, 0.85);
  P("pj_gardien", "prison", "🔑", "Corrompre un surveillant", "Un surveillant mal payé, un peu d'argent glissé avec le plateau repas. À partir de là, les règles deviennent souples.",
    { need: cell, anywhere: true, cost: 3000, cool: 2, w: 7, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le surveillant empoche et devient ton ami. Ton dossier est mieux noté, ta cellule est plus tranquille, et les portes s'ouvrent un peu plus facilement.", { pris: { bribed: 1, dossier: 6, plan: 12, conduct: 1 }, pro: { net: 3, heat: 4 }, honnete: -3 }, true),
        out(fail(ch), "Le surveillant empoche... puis te dénonce. Rallonge, isolement et plus un sou.", { extend: 1, pris: { dossier: -12, rep: -6 }, bonheur: -6, pro: { heat: 8 } }),
      ] });
}
{
  const ch = (p) => clamp(0.35 + pj(p).dossier / 220 + (pj(p).gang ? 0.08 : 0), 0.15, 0.8);
  P("pj_avocat", "prison", "👔", "Engager un avocat de renom", "Un cabinet qui coûte une fortune et qui a déjà fait sortir des gens qu'on croyait perdus.",
    { need: Object.assign({ fn: (p) => left(p) >= 3 }, cell), anywhere: true, cost: 20000, cool: 4, w: 5, risk: 2, ill: true,
      outs: [
        out(ch, "L'avocat trouve une faille de procédure et plaide avec brio. Ta peine fond.", { shorten: (p) => Math.max(1, Math.round(left(p) * 0.5)), pris: { dossier: 6 }, bonheur: 12, pub: "👔 Un grand avocat fait réduire la peine de $nom." }, true),
        out(fail(ch), "Il tient tête à la cour, mais le dossier est trop lourd. Tu as payé cher pour apprendre que tout n'a pas de solution.", { pris: { dossier: 3 }, bonheur: -5 }),
      ] });
}
P("pj_protection", "prison", "🛡️", "Acheter la protection d'un caïd", "Une redevance régulière, et personne ne t'embête. Dans certaines prisons, c'est ça ou la peur.",
  { need: Object.assign({ fn: (p) => !pj(p).gang }, cell), anywhere: true, cost: 2500, cool: 3, w: 4, risk: 2, ill: true, tag: "mature",
    outs: [out(0.85, "Le caïd te couvre. Tu dors enfin sans chercher le moindre bruit.", { pris: { rep: 8, conduct: 1 }, sante: 2, bonheur: 4, pro: { net: 2 } }, true), out(0.15, "Le caïd est arrêté la semaine suivante. Tu as payé pour rien, mais personne ne te cherche.", { bonheur: -2 })] });
{
  const ch = (p) => clamp(0.4 + st(p, "intel") / 300 + pj(p).bribed * 0.08, 0.15, 0.85);
  P("pj_plan", "prison", "🧭", "Préparer une évasion", "Repérer les tours de garde, les points faibles, les complices à l'extérieur. Ça se fait sur des mois.",
    { need: Object.assign({ fn: (p) => left(p) >= 3 }, cell), anywhere: true, cost: 1500, cool: 1, w: 6, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Ton plan prend forme. Les horaires, les angles morts et les complices dehors sont maintenant sur le papier.", { pris: (p, x, g) => ({ plan: C.rint(g ? g.rng : Math.random, 18, 34) }), courage: 2, pro: { heat: 5 } }, true),
        out(fail(ch), "Un détenu bavard a tout répété. Isolement, perquisition et plan à refaire.", { pris: (p) => ({ plan: -pj(p).plan }), extend: 1, sante: -2, bonheur: -5 }),
      ] });
}
{
  const ch = (p) => clamp(0.08 + pj(p).plan / 170 + pj(p).bribed * 0.1 + (st(p, "courage") - 50) / 400, 0.05, 0.85);
  P("pj_evasion", "prison", "🏃", "Tenter l'évasion", "La nuit est noire, les complices sont en place et le surveillant a oublié sa montre. C'est maintenant.",
    { prio: 0, need: Object.assign({ fn: (p) => pj(p).plan >= 25 }, cell), anywhere: true, cool: 1, w: 12, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "L'évasion réussit. Tu cours dans la nuit, libre et recherché(e) par toute la région.", { escape: true, courage: 5, honnete: -3, pro: { heat: 40 }, repute: -5, bonheur: 10, pub: "🏃 $nom s'évade de prison." }, true),
        out(fail(ch), "Tu es repris(e) à quelques mètres du mur. Rallonge, isolement et un plan à reconstruire de zéro.", { extend: (p, x, g) => C.rint(g ? g.rng : Math.random, 2, 4), pris: (p) => ({ plan: -pj(p).plan, dossier: -15 }), sante: -5, bonheur: -9 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + (pj(p).gang ? 0.2 : 0) + dis(p) / 200000, 0.2, 0.85);
  P("pj_contrat", "prison", "🎯", "Régler un compte du dehors", "Un nom, une enveloppe et quelqu'un à l'extérieur qui ne pose pas de questions. Tu seras très loin de l'endroit au moment des faits.",
    { need: Object.assign({ mature: true, fn: (p) => (!!pj(p).gang || dis(p) >= 8000) && p.npcs.some((n) => n.alive && (n.kind === "rival" || n.kind === "ex")) }, cell), anywhere: true, cost: 8000, cool: 5, w: 3, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "L'affaire est réglée sans toi. Personne ne remonte jusqu'à ta cellule, et tout le monde, dehors comme dedans, a compris le message.", { kill: ["rival"], pris: { rep: 18 }, honnete: -8, bonte: -6, bonheur: -2, pro: { rep: 5, heat: 14 } }, true),
        out(fail(ch), "L'intermédiaire parle. Une enquête t'accuse d'être le commanditaire, et ta peine s'allonge lourdement.", { extend: 5, pris: { dossier: -25, rep: -10 }, bonheur: -12, repute: -6 }),
      ] });
}
P("pj_balance", "prison", "📣", "Dénoncer un réseau contre une remise de peine", "Les enquêteurs veulent des noms. Tu peux en donner contre un traitement de faveur. Ça se paie un jour.",
  { need: Object.assign({ fn: (p) => left(p) >= 3 && !pj(p).snitch }, cell), anywhere: true, cool: 5, w: 3, risk: 3, tag: "mature",
    outs: [
      out(0.75, "Tes déclarations font tomber un réseau. Ta peine fond, mais certaines portes se ferment pour de bon.", { shorten: (p) => Math.max(2, Math.round(left(p) * 0.55)), pris: { snitch: true, gang: null, rep: -20, dossier: 12 }, honnete: 2, repute: -3, bonheur: 4 }, true),
      out(0.25, "Les enquêteurs doutent de toi, et quelqu'un apprend que tu as parlé. Tu paies cher les deux.", { pris: { snitch: true, gang: null, rep: -20 }, sante: -10, bonheur: -8 }),
    ] });
{
  const ch = (p) => clamp(0.2 + st(p, "repute") / 250 + S(p).rep / 400, 0.1, 0.6);
  P("pj_greve", "prison", "🥣", "Faire la grève de la faim", "Un message au monde, un corps qui s'épuise. Les journaux finissent par s'en mêler, ou pas.",
    { need: Object.assign({ fn: (p) => left(p) >= 2 && st(p, "sante") >= 40 }, cell), anywhere: true, cool: 4, w: 3, risk: 2,
      outs: [
        out(ch, "Les médias relaient ton cas. L'administration cède sur plusieurs points et ta peine est un peu allégée.", { shorten: 1, pris: { dossier: 6 }, repute: 5, sante: -5, bonheur: 4, pub: "🥣 La grève de la faim de $nom fait la une." }, true),
        out(fail(ch), "Personne ne vient. Tu y laisses des forces et un peu de dignité.", { sante: -12, bonheur: -6 }),
      ] });
}
P("pj_affaires", "prison", "📱", "Faire tourner tes affaires du dehors depuis la prison", "Un téléphone, un homme de confiance, des instructions murmurées au parloir. L'organisation te rappelle que tu lui appartiens toujours.",
  { need: Object.assign({ fn: (p) => !!p.org || p.flags.mafia }, cell), anywhere: true, cool: 2, w: 7, risk: 2, ill: true, tag: "mature",
    outs: [
      out(0.7, "Tes affaires continuent de tourner. Le liquide s'accumule dehors, et la famille te remercie à sa manière.", { sale: (p) => 8000 + Math.round(Math.max(0, S(p).rep) * 600), pro: { rep: 3, net: 3, heat: 6 } }, true),
      out(0.3, "Quelqu'un en profite pour te doubler. Tu apprends vite qui compte vraiment, trop tard.", { sale: (p) => -Math.min(dis(p), 6000), pro: { heat: 4 }, bonheur: -4 }),
    ] });

// ================= la vie en prison, nouvelles options =================
{
  const ch = (p) => clamp(0.4 + (pj(p).bribed || 0) * 0.12 + pj(p).rep / 220 + pj(p).dossier / 600, 0.25, 0.85);
  P("pj_portable", "prison", "📱", "Faire entrer un téléphone caché", "Un surveillant complaisant, une visite, un colis de linge. Avec un portable, tu retrouves tes placements et la gestion de tes biens, mais une fouille peut tout te reprendre.",
    { need: Object.assign({ fn: (p) => !(pj(p).phone > 0) }, cell), anywhere: true, cost: 6000, cool: 2, w: 6, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le téléphone passe les contrôles, caché dans un colis de linge. Tu peux de nouveau parler au monde, à condition de rester discret.", { pris: { phone: 1, dossier: -3 }, pro: { heat: 3 }, bonheur: 4 }, true),
        out(fail(ch), "Le colis est ouvert à l'entrée. Le téléphone est saisi et ton dossier en pâtit.", { pris: { dossier: -8, rep: -3 }, bonheur: -3 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + pj(p).rep / 200 + (pj(p).gang ? 0.15 : 0), 0.3, 0.85);
  P("pj_empire", "prison", "🕶️", "Prendre la main sur les petits commerces de l'aile", "Cantine, téléphones, paris, prêts, buanderie. Quelqu'un tient tout ça et il se fait vieux. Si tu t'imposes, tu montes ton propre empire dans la prison.",
    { need: Object.assign({ fn: (p) => !(pj(p).uAff > 0) }, cell), anywhere: true, cost: 3000, cool: 2, w: 6, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Tu t'imposes sans bruit et tu hérites de la cantine. Les autres détenus comprennent à qui ils ont affaire. De nouvelles affaires s'ouvrent à toi.", { pris: { uAff: 1, rep: 6 }, cell: { op: "affInit" }, pro: { heat: 3 }, bonheur: 3 }, true),
        out(fail(ch), "L'ancien patron de l'aile te fait rappeler à l'ordre dans la douche. Tu y perds de la santé et du respect.", { pris: { rep: -4 }, sante: -8, bonheur: -3 }),
      ] });
}
{
  const ch = (p) => clamp(0.45 + pj(p).dossier / 300 + (pj(p).conduct > 0 ? 0.1 : 0), 0.25, 0.85);
  P("pj_atelier", "prison", "🏭", "Proposer un atelier à l'administration", "Un projet écrit, un chef d'entreprise du dehors prêt à sous-traiter et un directeur à convaincre. Si ça passe, tu bâtis une vraie activité légale qui t'attendra à ta sortie.",
    { need: Object.assign({ fn: (p) => !(pj(p).uAtl > 0) && left(p) >= 2 }, cell), anywhere: true, cost: 1500, cool: 2, w: 7, risk: 1, fit: (p) => (pj(p).dossier >= 15 ? 1.6 : 0.9),
      outs: [
        out(ch, "Le directeur accepte. Un atelier ouvre sous ta responsabilité, et ton dossier s'en trouve nettement amélioré.", { pris: { uAtl: 1, dossier: 6, conduct: 1 }, pro: { skill: 2, rep: 2 }, bonheur: 3 }, true),
        out(fail(ch), "Le directeur trouve le projet trop ambitieux pour cette année. Il te demande de revenir avec un dossier plus solide.", { pris: { dossier: 2 }, bonheur: -1 }),
      ] });
}
{
  const ch = () => 0.6;
  P("pj_vip", "prison", "🛋️", "Obtenir le quartier aménagé", "Une cellule individuelle, une vraie salle de bain et des repas décents, pour 25 000 € par an. Ça se paie, mais ça change tout.",
    { need: Object.assign({ fn: (p) => !(pj(p).vip > 0) && require("../core").netWorth(p) >= 400000 }, cell), anywhere: true, cost: 40000, cool: 3, w: 5, risk: 1, ill: true,
      outs: [
        out(ch, "L'administration t'installe dans l'aile aménagée. Moins de violence, moins de fouilles, de meilleures nuits. La note tombera chaque année.", { pris: { vip: 1 }, bonheur: 6, sante: 3 }, true),
        out(fail(ch), "Le dossier est refusé, un détenu ordinaire aurait eu plus de chance. On t'a quand même pris ton chèque.", { pris: { dossier: -4 }, bonheur: -3 }),
      ] });
}
P("pj_codetenu", "prison", "🧑‍🤝‍🧑", "Faire connaissance avec un codétenu hors du commun", "Dans la cour, au réfectoire, à l'atelier. Certains détenus ont des histoires qui valent des fortunes, et ils aiment qu'on les écoute.",
  { need: cell, anywhere: true, cool: 2, w: 6, risk: 1,
    outs: [
      out(0.8, "Tu passes de longues semaines à écouter quelqu'un qui sait des choses que les livres n'apprennent pas.", { cell: { op: "mate" }, bonheur: 1 }, true),
      out(0.2, "Personne ne veut te parler cette année. La cour reste silencieuse.", { bonheur: -1 }),
    ] });

// ---------- encore des occupations de détention ----------
{
  const ch = chance(0.6, "intel", { skill: 0.002 });
  P("pj_gestion", "prison", "📊", "Suivre une formation de gestion à distance", "Un organisme de formation, des cours par courrier et un surveillant qui te prête son bureau. À la sortie, tu sauras lire un bilan.",
    { need: cell, anywhere: true, cost: 600, cool: 3, w: 7, risk: 0,
      outs: [
        out(ch, "Tu valides tous tes modules. Les chiffres n'ont plus de secret pour toi, et ton dossier d'insertion s'étoffe.", { intel: 2, pris: { dossier: 5, conduct: 1 }, pro: { skill: 5 }, bonheur: 2 }, true),
        out(fail(ch), "Tu décroches en route, mais tu as retenu l'essentiel.", { intel: 1, pris: { dossier: 2 }, pro: { skill: 2 } }),
      ] });
}
{
  const ch = (p) => clamp(0.45 + pj(p).dossier / 300 + st(p, "bonte") / 400, 0.25, 0.85);
  P("pj_mediateur", "prison", "🕊️", "Devenir médiateur de l'aile", "Tu règles les disputes avant qu'elles tournent mal. Les surveillants t'en savent gré et les détenus aussi, à condition de rester juste.",
    { need: cell, anywhere: true, cool: 3, w: 6, risk: 1,
      outs: [
        out(ch, "Ton aile devient la plus calme de l'établissement. On t'écoute, on te remercie et on t'oublie dans les rapports de fouille.", { pris: { dossier: 6, conduct: 1, rep: 5 }, repute: 2, bonheur: 3 }, true),
        out(fail(ch), "Une médiation tourne mal et tu reçois un mauvais coup. Le respect y gagne un peu, ta santé un peu moins.", { sante: -5, pris: { rep: 2 } }),
      ] });
}
P("pj_biblio", "prison", "📚", "Tenir la bibliothèque de la prison", "Des étagères à ranger, des détenus à conseiller et mille livres à lire. Un poste calme et très bien noté.",
  { need: cell, anywhere: true, cool: 3, w: 7, risk: 0,
    outs: [
      out(0.9, "Tu passes l'année à lire et à conseiller. Tu en sors plus cultivé et mieux considéré.", { intel: 3, pris: { dossier: 4, conduct: 1 }, pro: { skill: 2 }, bonheur: 3 }, true),
      out(0.1, "Un livre disparaît, on te soupçonne. Tout se règle, mais la note reste.", { pris: { dossier: -2 }, bonheur: -1 }),
    ] });
{
  const ch = (p) => clamp(0.4 + st(p, "charme") / 300 + st(p, "creatif") / 400, 0.25, 0.85);
  P("pj_radio", "prison", "🎙️", "Animer la radio interne de la prison", "Des émissions, des dédicaces et des annonces. Les détenus et les surveillants écoutent, et ta voix traverse les murs.",
    { need: cell, anywhere: true, cool: 3, w: 6, risk: 1,
      outs: [
        out(ch, "Ton émission devient un rendez-vous de l'établissement. Même les familles à l'extérieur t'écoutent par un relais.", { repute: 3, bonheur: 5, charme: 2, pris: { dossier: 3, rep: 3 }, pro: { rep: 2 } }, true),
        out(fail(ch), "Personne n'écoute vraiment, mais tu t'es fait plaisir et tu as appris à parler au micro.", { bonheur: 2, charme: 1 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + pj(p).rep / 250, 0.3, 0.9);
  P("pj_dette_caid", "prison", "🧾", "Racheter la dette d'un détenu influent", "Un homme respecté est en difficulté. Si tu règles ce qu'il doit, il saura s'en souvenir.",
    { need: cell, anywhere: true, cost: 4000, cool: 3, w: 5, risk: 2, ill: true, tag: "mature",
      outs: [
        out(ch, "Le détenu te doit tout. Il parle de toi dans les couloirs, et ton nom fait le tour de l'aile.", { pris: { rep: 12, dossier: -1 }, pro: { net: 4 }, bonheur: 2 }, true),
        out(fail(ch), "L'homme prend l'argent et rit dans ton dos. Tu apprends que le respect ne s'achète pas toujours.", { pris: { rep: -3 }, bonheur: -3 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + pj(p).rep / 300 + (pj(p).bribed || 0) * 0.08, 0.3, 0.85);
  P("pj_cuisine", "prison", "🍳", "Ouvrir une cuisine clandestine", "Des plaques chauffantes, des ingrédients qui entrent avec les colis et des repas que tout le monde préfère à ceux de la cantine.",
    { need: cell, anywhere: true, cost: 800, cool: 2, w: 6, risk: 2, ill: true, tag: "mature",
      outs: [
        out(ch, "La cuisine tourne à plein régime. Les détenus paient en liquide, et ta cellule sent le curry.", { sale: (p) => 2500 + Math.round(pj(p).rep * 40), pris: { rep: 3 }, bonheur: 3 }, true),
        out(fail(ch), "Les surveillants débarquent à l'heure du service et confisquent tout. Tu prends un rapport.", { pris: { dossier: -4 }, bonheur: -2 }),
      ] });
}

// ================= raccourcis de carrière (cinéma, musique, sport) =================
const screen = (p) => IN.val(p, "screen") >= 2 || (p.job && p.job.track === "cinema") || p.flags.par_cine_1;
const music = (p) => IN.val(p, "music") >= 2 || (p.job && ["chanteur", "dj"].includes(p.job.track)) || p.flags.par_music_1;
const sportOk = (p) => st(p, "sport") >= 50 && (IN.val(p, "sport") >= 2 || (p.job && ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "natation", "ski"].includes(p.job.track)) || p.flags.par_sport_1);
const young = { nostudy: true, noprison: true, ages: [16, 55] };
{
  const ch = (p) => clamp(0.22 + (st(p, "charme") - 50) / 220 + (st(p, "creatif") - 50) / 300 + S(p).net / 400, 0.08, 0.6);
  P("rc_cine_la", "scene", "🌴", "Partir à Los Angeles sans filet", "Un aller simple, un appartement partagé à trois et des castings à n'en plus finir. Si ça marche, tu gagnes des années. Sinon, tu rentres fauché(e).",
    { need: Object.assign({ fn: screen, money: [5000, null] }, young), cost: 5000, cool: 4, w: 7, risk: 3, fit: (p) => (p.job && p.job.track === "cinema" ? 1.4 : 1),
      outs: [
        out((p) => ch(p) * 0.6, "Un directeur de casting te repère dans une file d'attente. Tu décroches un rôle important, et tu t'installes là-bas.", { job: (p) => ({ track: "cinema", level: Math.max(2, p.job && p.job.track === "cinema" ? p.job.level + 1 : 2) }), flag: ["par_cine_1", "par_cine_2", "par_cine_3"], city: "Los Angeles", repute: 9, charme: 3, pro: { net: 8, rep: 5 }, bonheur: 9, pub: "🌴 $nom perce à Hollywood." }, true),
        out((p) => 0.35, "Tu enchaînes les petits rôles et quelques publicités. Pas la gloire, mais des contacts qui comptent et un bel accent.", { flag: ["par_cine_1", "par_cine_2"], argent: 3000, pro: { net: 6, skill: 3 }, bonheur: 3 }),
        out((p) => Math.max(0.1, 0.65 - ch(p) * 0.6 - 0.35), "Six mois de galère. Tu rentres fauché(e), avec des histoires à raconter mais pas de contrat.", { pro: { net: 3 }, bonheur: -6 }),
      ] });
}
{
  const ch = (p) => clamp(0.55 + (st(p, "charme") - 50) / 250, 0.25, 0.8);
  P("rc_cine_tele", "scene", "📺", "Participer à une émission de télé-réalité", "La notoriété en six semaines, au prix de ton intimité et d'une image qui colle. Les producteurs adorent les gens qui font des histoires.",
    { need: Object.assign({ fn: screen }, young), cool: 5, w: 6, risk: 2, tag: "mature",
      outs: [
        out(ch, "Tu deviens le personnage préféré du public. Les propositions arrivent, des vraies et des plus douteuses.", { flag: ["par_cine_1", "par_cine_2"], repute: 6, charme: 3, honnete: -2, argent: 12000, pro: { net: 8, rep: 2 }, bonheur: 5, pub: "📺 $nom devient une célébrité de la télé-réalité." }, true),
        out(fail(ch), "Le montage ne te rend pas service. Tout le pays se moque de toi, avec la bonne humeur de ceux qui n'ont jamais regardé leur propre vie.", { repute: -8, bonheur: -8, pro: { rep: -4 } }),
      ] });
}
{
  const ch = (p) => clamp(0.12 + (st(p, "creatif") - 50) / 250 + S(p).skill / 300, 0.05, 0.4);
  P("rc_cine_film", "scene", "🎥", "Financer toi-même ton propre film", "Tu paies l'équipe, la caméra, la location. Tu risques ton argent pour te donner un rôle et une carte de visite.",
    { need: Object.assign({ fn: screen, money: [30000, null] }, young), cost: 30000, cool: 6, w: 4, risk: 3,
      outs: [
        out(ch, "Ton film est sélectionné dans un grand festival. Les distributeurs se disputent ton nom, et la vie change d'un coup.", { job: (p) => ({ track: "cinema", level: Math.max(3, p.job && p.job.track === "cinema" ? p.job.level : 3) }), flag: ["par_cine_1", "par_cine_2", "par_cine_3"], argent: 60000, repute: 12, creatif: 4, pro: { net: 9, rep: 7 }, bonheur: 12, pub: "🎥 Le film de $nom triomphe en festival." }, true),
        out((p) => 0.4, "Le film trouve un petit public. Tu rembourses à peu près ta mise, avec des contacts utiles en prime.", { argent: 20000, repute: 3, pro: { net: 5, skill: 4 }, bonheur: 3 }),
        out((p) => Math.max(0.1, 0.6 - ch(p)), "Le film ne trouve personne. Ta caméra est amortie, pas ton compte en banque.", { repute: -2, bonheur: -7 }),
      ] });
}
P("rc_cine_buzz", "scene", "🔥", "Provoquer un scandale pour faire le buzz", "Une phrase de trop dans une émission, une soirée très arrosée, une vidéo qui fuit. Tout le monde parle de toi, de la meilleure ou de la pire manière.",
  { need: Object.assign({ fn: (p) => screen(p) || music(p) }, young), cool: 5, w: 4, risk: 3, tag: "mature",
    outs: [
      out(0.45, "Le buzz prend. Ton nom est partout et les propositions affluent, un peu plus lucratives qu'avant.", { repute: -2, pro: { net: 8, rep: 4 }, argent: 6000, charme: 2, bonheur: 4 }, true),
      out(0.55, "Le scandale tourne mal. Des partenaires coupent les ponts et tu passes pour quelqu'un de peu fréquentable.", { repute: -9, pro: { rep: -6, net: -3 }, bonheur: -7 }),
    ] });
{
  const ch = (p) => clamp(0.5 + (st(p, "creatif") - 50) / 250, 0.25, 0.8);
  P("rc_mus_streams", "scene", "📈", "Acheter des écoutes pour lancer ton morceau", "Un prestataire qui garantit un million d'écoutes. Les algorithmes font le reste, tant qu'ils ne comprennent pas.",
    { need: Object.assign({ fn: music }, young), cost: 2000, cool: 4, w: 6, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le titre décolle réellement. Des gens normaux l'écoutent, et personne ne pense à vérifier les chiffres du départ.", { flag: ["par_music_1", "par_music_2"], repute: 4, pro: { net: 7, rep: 3 }, argent: 4000, bonheur: 4 }, true),
        out(fail(ch), "La plateforme détecte la fraude. Titre supprimé, compte fermé et un article bien peu flatteur à ton sujet.", { repute: -8, pro: { rep: -5 }, bonheur: -7 }),
      ] });
}
{
  const ch = (p) => clamp(0.45 + (st(p, "creatif") - 50) / 250, 0.2, 0.75);
  P("rc_mus_label", "scene", "🖊️", "Signer avec un label qui a de drôles d'amis", "Les contrats sont avantageux et les studios magnifiques. Le patron a des relations qu'on n'aime pas détailler. Il te demandera un jour des services.",
    { need: Object.assign({ fn: music }, young), cool: 6, w: 4, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le label déroule le tapis rouge. Tu passes en radio, tu signes des dates et tu apprends à ne pas poser de questions.", { job: (p) => ({ track: p.job && p.job.track === "dj" ? "dj" : "chanteur", level: Math.max(2, p.job && ["chanteur", "dj"].includes(p.job.track) ? p.job.level : 2) }), flag: ["par_music_1", "par_music_2", "par_music_3", "milieu_contact"], sale: 25000, repute: 7, pro: { net: 9, rep: 5, heat: 8 }, honnete: -3, bonheur: 7, pub: "🖊️ $nom signe un contrat de rêve." }, true),
        out(fail(ch), "Le label s'effondre dans une affaire de fraude. Ton nom est cité dans les comptes, et tes disques ne sortiront pas.", { repute: -9, pro: { rep: -5, heat: 14 }, honnete: -2, bonheur: -8 }),
      ] });
}
P("rc_mus_viral", "scene", "📱", "Lancer un défi viral avec ton morceau", "Une chorégraphie, un refrain collant, un budget minuscule. Soit tout le monde l'imite, soit personne ne la voit.",
  { need: Object.assign({ fn: music }, young), cost: 800, cool: 3, w: 6, risk: 2,
    outs: [
      out((p) => clamp(0.18 + (st(p, "charme") - 50) / 250, 0.08, 0.4), "Le défi explose. Ton refrain se retrouve dans toutes les cours d'école, et les maisons de disques te contactent.", { flag: ["par_music_1", "par_music_2"], repute: 7, pro: { net: 9, rep: 4 }, argent: 7000, bonheur: 8, pub: "📱 Le morceau de $nom devient viral." }, true),
      out((p) => 0.82 - clamp(0.18 + (st(p, "charme") - 50) / 250, 0.08, 0.4), "Le défi passe inaperçu. Tu gardes ta dignité, c'est déjà ça.", { creatif: 2, bonheur: -1 }),
    ] });
{
  const ch = (p) => clamp(0.4 + (st(p, "sport") - 55) / 220, 0.15, 0.75);
  P("rc_sport_agent", "sport", "🧾", "Passer par un agent ambitieux et peu scrupuleux", "Il promet un contrat dans un meilleur club. Il prend sa commission, garde tes économies s'il faut, et connaît tous les recruteurs.",
    { need: Object.assign({ fn: sportOk }, young), cost: 3000, cool: 4, w: 8, risk: 3, ill: true,
      outs: [
        out(ch, "L'agent décroche un transfert que tu n'espérais pas. Ton niveau de vie change, ton niveau de jeu aussi.", { job: (p) => ({ track: p.job && ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "natation", "ski"].includes(p.job.track) ? p.job.track : "sportpro", level: Math.min(4, (p.job && ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "natation", "ski"].includes(p.job.track) ? p.job.level : 0) + 1) }), flag: ["par_sport_1", "par_sport_2", "par_sport_3"], repute: 6, argent: 12000, pro: { net: 8, rep: 4 }, bonheur: 8, pub: "🧾 $nom signe un transfert surprise." }, true),
        out(fail(ch), "L'agent encaisse sa commission puis disparaît. Les clubs savent maintenant que tu t'es fait avoir.", { repute: -3, pro: { rep: -3 }, bonheur: -7 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + (st(p, "sport") - 55) / 250 + (st(p, "sante") - 60) / 400, 0.2, 0.8);
  P("rc_sport_camp", "sport", "🏔️", "Partir en camp d'entraînement de haut niveau", "Trois mois dans un centre réputé, avec les meilleurs préparateurs, loin de tout. Ça coûte cher et ça fait mal.",
    { need: Object.assign({ fn: sportOk, money: [8000, null] }, young), cost: 8000, cool: 3, w: 7, risk: 2,
      outs: [
        out(ch, "Tu reviens transformé(e). Ton niveau saute une marche, et les recruteurs commencent à te regarder.", { sport: 8, sante: 2, courage: 3, flag: ["par_sport_1", "par_sport_2"], repute: 4, pro: { skill: 6, net: 4 }, bonheur: 5 }, true),
        out(fail(ch), "Une blessure te ralentit et gâche le séjour. Tu progresses moins que prévu.", { sport: 3, sante: -8, bonheur: -5 }),
      ] });
}
{
  const ch = (p) => clamp(0.5 + S(p).net / 300 + (st(p, "intel") - 50) / 300 - S(p).heat / 200, 0.2, 0.8);
  P("rc_sport_truque", "sport", "🎲", "Truquer un match contre de l'argent", "Un coup de téléphone, une erreur bien placée, des mises sur un résultat. Ça rapporte beaucoup, et ça se paie cher en cas de problème.",
    { need: Object.assign({ fn: (p) => sportOk(p) && p.job && !p.job.illicit && p.job.level >= 1, mature: true }, young), cool: 5, w: 4, risk: 3, ill: true, tag: "mature",
      outs: [
        out(ch, "Le match est joué comme prévu. Tu touches une enveloppe qui vaut une saison de salaire et personne ne regarde de trop près.", { sale: (p) => (p.job ? p.job.salary : 20000), pro: { heat: 16, net: 4 }, honnete: -6, bonheur: 1 }, true),
        out(fail(ch), "Une enquête de la fédération met la main sur des échanges de messages. Tu es suspendu(e) à vie, et la justice veut s'en mêler.", { fire: true, prison: yrs(1, 2), flag: "ancienne_gloire", repute: -22, pro: { rep: -8, heat: 20 }, bonheur: -14, pub: "🎲 $nom suspendu(e) pour match truqué." }, true),
      ] });
}

// ============================================================
// Vocabulaire par métier (ce qui suit adapte les options déjà déclarées)
// ============================================================
{
// Les options de l'onglet Professionnel parlent la langue du métier exercé.
// Un chanteur ne reçoit plus des conseils de footballeur, un peintre ne passe plus de casting, un plombier ne vise plus une étoile au guide.
// Les textes deviennent des fonctions du joueur. Sans variante pour un métier, le texte d'origine reste.
const { byId } = require("../lifekit");

const subOf = (map) => (p) => {
  const t = p.job && p.job.track;
  for (const k of Object.keys(map)) if (map[k].includes(t)) return k;
  return null;
};

// ---------- création et scène ----------
const SCENE = subOf({
  MUS: ["chanteur", "dj"],
  ECR: ["cinema", "humour", "mannequin", "cabaret", "adulte", "medium_tele", "voyante"],
  VIS: ["arts", "peintre", "photo", "mode", "danse", "cirque", "sculpteur_beurre"],
  WEB: ["createur", "media", "gamedev", "paparazzi", "critique_gastro"],
});
// ---------- sport et aventure ----------
const SPORT = subOf({
  TEAM: ["foot", "rugby"],
  SOLO: ["sportpro", "tennis", "boxe", "natation", "ski", "cyclisme", "f1", "golf_pro", "testeur_toboggans"],
  ESP: ["esport"],
  COACH: ["coach"],
  ADV: ["explorateur", "astronaute"],
});
// ---------- métiers manuels ----------
const FOOD = ["resto", "patisserie", "chocolatier", "sommelier", "boulanger", "boucher", "fromager", "brasseur", "fleuriste", "hotel", "agri", "maraicher", "apiculteur", "coiffeur", "artisan", "paysagiste", "menuisier", "bijoutier", "couturier", "tatoueur", "libraire"];
const RISK = ["btp", "agri", "marin", "transport", "pompier", "militaire", "artisan", "plombier", "electricien", "pecheur", "installateur_solaire", "mecano", "maraicher", "chauffeur_bus"];
const EXAM = ["ordre", "pompier", "militaire", "transport", "facteur", "chauffeur_bus", "hotesse_air", "animateur", "aide_domicile"];
const NOSHOP = ["ordre", "pompier", "militaire", "chauffeur_bus", "facteur", "marin", "hotesse_air", "animateur", "aide_domicile", "guide_tourisme", "crieur_public", "casino", "nuit", "testeur_matelas"];

function edit(id, f) { const pr = byId[id]; if (pr) f(pr); else throw new Error("option inconnue " + id); }
// ne propose l'option qu'à certains métiers
function onlyFor(id, list) { edit(id, (pr) => { const old = pr.fit; pr.fit = (p, g) => (p.job && list.includes(p.job.track) ? (old ? old(p, g) : 1) : 0); }); }
function notFor(id, list) { edit(id, (pr) => { const old = pr.fit; pr.fit = (p, g) => (p.job && list.includes(p.job.track) ? 0 : (old ? old(p, g) : 1)); }); }
// titre, description et issues selon le métier. V = { CLE: [titre, description, [texte issue 1, texte issue 2, ...]] }
function words(id, sub, V) {
  edit(id, (pr) => {
    const l0 = pr.l, d0 = pr.d;
    pr.l = (p) => { const v = V[sub(p)]; return v && v[0] ? v[0] : l0; };
    pr.d = (p) => { const v = V[sub(p)]; return v && v[1] ? v[1] : d0; };
    (pr.outs || []).forEach((o, i) => {
      const t0 = o.t;
      o.t = (p) => { const v = V[sub(p)]; return v && v[2] && v[2][i] ? v[2][i] : t0; };
    });
  });
}

// ===== scène =====
words("s_casting", SCENE, {
  MUS: ["Enchaîner les auditions et les scènes ouvertes", "Des fonds de bar, des plateaux de télé et la phrase « on vous rappellera ». Il faut passer partout pour être entendu.",
    ["Un producteur te choisit pour sa prochaine production. Ton nom apparaît sur les affiches et les propositions suivantes arrivent toutes seules.", "Tu décroches une première partie. Ce n'est pas la gloire, mais ton nom est sur le programme.", "Les refus s'enchaînent. Tu apprends à encaisser, à sourire, et à porter ton instrument dans le métro."]],
  ECR: null,
  VIS: ["Présenter ton travail aux galeries et aux appels à projets", "Un dossier sous le bras, des portfolios qui s'empilent et des réponses qui tardent. Il faut frapper à beaucoup de portes.",
    ["Une galerie importante t'ouvre ses murs. Ton nom est sur le carton d'invitation et les propositions suivantes arrivent toutes seules.", "Une exposition collective te prend. Ce n'est pas la gloire, mais ton nom est dans le catalogue.", "Les refus s'enchaînent. Tu apprends à encaisser, à sourire, et à porter ton carton à dessin dans le métro."]],
  WEB: ["Décrocher des partenariats et des collaborations", "Des messages à des marques, des propositions de contenus et la phrase « on revient vers vous ». Il faut démarcher pour exister.",
    ["Une grande marque te confie sa campagne. Ton nom est partout et les propositions suivantes arrivent toutes seules.", "Un petit partenariat te tombe dessus. Ce n'est pas la gloire, mais ton nom est dans la description.", "Les refus s'enchaînent. Tu apprends à encaisser, à sourire, et à relancer sans insister."]],
});
words("s_tournee", SCENE, {
  MUS: ["Partir en tournée", "Des villes que tu ne connaissais pas, des salles de taille variable, un camion de matériel et des hôtels de passage.", null],
  ECR: ["Partir en tournée de théâtre ou de spectacle", "Des villes inconnues, des salles de tailles variées, des loges minuscules et des hôtels de passage.", null],
  VIS: ["Faire circuler ton travail dans des expositions", "Des villes, des murs blancs, des vernissages et des trajets avec des cadres sous le bras.", ["L'exposition itinérante est fatigante et belle. Tu reviens avec de l'argent, des contacts partout et un public qui sait ton nom.", "Les salles sont à moitié vides et les vernissages tièdes. L'exposition n'est pas rentable, mais tu progresses."]],
  WEB: ["Partir à la rencontre de ton public", "Salons, conventions et rencontres avec ceux qui te suivent. Tu découvres que les gens réels sont plus grands qu'à l'écran.", ["La rencontre est fatigante et belle. Tu reviens avec de l'argent, des contacts partout et des fans qui connaissent ton nom.", "Les salles sont à moitié vides et les stands trop chauds. La tournée n'est pas rentable, mais tu progresses."]],
});
words("s_contrat", SCENE, {
  MUS: ["Signer avec un grand label", "Plus de moyens, un studio mieux équipé et un contrat plus épais que ton répertoire.", null],
  ECR: ["Signer avec une grande production", "Un studio, une chaîne ou une grande agence. Plus de moyens, moins de liberté.", null],
  VIS: ["Être représenté par une grande galerie", "Une galerie qui compte te propose un contrat d'exclusivité. Plus de moyens et de visibilité, moins de liberté.", null],
  WEB: ["Signer avec un grand réseau ou une grande marque", "Une plateforme ou une marque te propose un contrat. Plus de moyens, moins de liberté.", null],
});
words("s_festival", SCENE, {
  MUS: ["Te présenter à un festival ou à un concours de chant", "Un jury, un public et une photo du lauréat dans le journal du lendemain.", null],
  ECR: ["Te présenter à un festival ou à un concours", "Un jury, un public et une photo du lauréat dans le journal du lendemain.", null],
  VIS: ["Concourir pour un salon ou un prix d'art", "Un jury qui regarde ton œuvre trois secondes et un nom de lauréat dans le journal du lendemain.", null],
  WEB: ["Viser un prix de créateurs ou de médias", "Un jury, des nominations et une cérémonie où tout le monde se connaît.", null],
});
words("s_maitre", SCENE, {
  MUS: ["Prendre des cours avec un grand musicien", "Un artiste reconnu accepte de te prendre en cours. Il est exigeant, souvent injuste et toujours instructif.", null],
  ECR: ["Prendre des cours avec un grand comédien", "Un artiste reconnu accepte de te prendre en cours. Il est exigeant, souvent injuste et toujours instructif.", null],
  VIS: ["Prendre des cours avec un maître de ton art", "Un artiste reconnu accepte de te prendre en atelier. Il est exigeant, souvent injuste et toujours instructif.", null],
  WEB: ["Te former auprès d'un grand créateur", "Une figure de ton milieu accepte de te donner son temps. Il est exigeant, souvent injuste et toujours instructif.", null],
});
// des issues très liées à la scène ne conviennent pas à tous
notFor("s_casting", ["critique_gastro", "paparazzi", "gamedev", "voyante", "sculpteur_beurre", "traducteur_chats", "chasseur_fantomes", "dresseur_licornes"]);

// ===== sport =====
words("sp_grand_rdv", SPORT, {
  TEAM: ["Viser la grande finale avec ton équipe", "Championnat, finale, derby mythique. Toute ta saison converge vers un seul match.", ["Vous le faites. Le jour J, tout s'aligne, et ton équipe réalise l'exploit dont tu rêvais depuis l'enfance.", "Vous faites un beau match. Pas de titre, mais de la fierté et des sponsors rassurés.", "Le jour J, rien ne va. Tu passes l'hiver à te demander pourquoi."]],
  SOLO: ["Viser le grand rendez-vous de l'année", "Championnat, finale, course mythique. Toute ta saison converge vers un seul jour.", null],
  ESP: ["Viser le grand tournoi mondial", "Une salle comble, des écrans géants et dix mille personnes qui regardent ta souris. Toute ta saison converge vers un seul week-end.", ["Tu le fais. Le jour J, tout s'aligne, et ton équipe soulève le trophée devant une salle debout.", "Tu fais un beau tournoi. Pas de titre, mais de la fierté et des sponsors rassurés.", "Le jour J, rien ne va. Tu passes l'hiver à regarder le replay."]],
  COACH: ["Mener tes athlètes jusqu'à la grande échéance", "Une finale, un championnat, une qualification. Tout ton travail de l'année se joue en quelques heures sur le bord du terrain.", ["Tes athlètes le font. Le jour J, tout s'aligne, et tu savoures l'exploit dont ils rêvaient depuis l'enfance.", "Une belle performance, sans titre. De la fierté et des sponsors rassurés.", "Le jour J, rien ne va. Tu passes l'hiver à te demander ce que tu aurais pu changer."]],
  ADV: ["Tenter l'expédition de ta vie", "Un sommet, un pôle, une mission lointaine. Toute ta préparation converge vers un seul départ.", ["Tu le fais. Le jour J, tout s'aligne, et tu réalises l'exploit dont tu rêvais depuis l'enfance.", "L'expédition est belle et incomplète. Pas de record, mais de la fierté et des soutiens rassurés.", "Le jour J, tout se dérègle. Tu passes l'hiver à te demander pourquoi."]],
});
words("sp_prepa", SPORT, {
  ESP: ["Tout donner à l'entraînement et à l'hygiène de vie", "Des journées de pratique intensive, des réflexes à affûter, du sommeil à respecter et un dos qui proteste.", null],
  COACH: ["Mettre à jour ta méthode d'entraînement", "Stages, lectures et analyses vidéo. Ceux qui entraînent doivent aussi s'entraîner.", null],
  ADV: ["Te préparer physiquement pour l'expédition", "Endurance, altitude, froid et poids du sac. Ton corps devra tenir plus longtemps que ton confort.", null],
});
words("sp_contrat", SPORT, {
  TEAM: ["Négocier un nouveau contrat ou un transfert", "Ton agent, un directeur sportif et trois clubs qui font semblant de ne pas se parler.", null],
  SOLO: ["Négocier avec une écurie, un équipementier ou une fédération", "Ton agent, un directeur et trois marques qui font semblant de ne pas se parler.", ["Une meilleure structure te veut. Ton nouveau contrat te permet de franchir un cap, en salaire comme en visibilité.", "Aucune structure ne s'engage. Tu restes où tu es, avec une prolongation moins avantageuse."]],
  ESP: ["Rejoindre une meilleure équipe", "Ton manager, deux structures concurrentes et une clause de départ que personne ne comprend.", ["Une meilleure équipe te veut. Ton nouveau contrat te permet de franchir un cap, en salaire comme en visibilité.", "Aucune équipe ne s'engage. Tu restes où tu es, avec une prolongation moins avantageuse."]],
});
words("sp_capitaine", SPORT, {
  ESP: ["Devenir le capitaine de l'équipe", "Organiser les stratégies, calmer les tensions, parler aux sponsors quand ça va mal.", null],
});
onlyFor("sp_contrat", ["foot", "rugby", "tennis", "boxe", "natation", "ski", "cyclisme", "f1", "sportpro", "golf_pro", "esport"]);
onlyFor("sp_capitaine", ["foot", "rugby", "esport"]);
onlyFor("sp_reconversion", ["foot", "rugby", "tennis", "boxe", "natation", "ski", "cyclisme", "f1", "sportpro", "golf_pro", "esport", "astronaute", "explorateur"]);
notFor("sp_raccourci", ["esport", "explorateur", "astronaute", "coach", "golf_pro", "testeur_toboggans"]);
notFor("sp_sponsor", ["coach", "astronaute"]);
notFor("sp_grand_rdv", ["testeur_toboggans"]);

// ===== métiers manuels =====
onlyFor("t_label", FOOD);
onlyFor("t_chantier_risque", RISK);
onlyFor("t_concours", EXAM.concat(["public", "enseignement"]));
notFor("t_atelier", NOSHOP);
words("t_label", subOf({ FOOD: FOOD }), { FOOD: ["Viser un label de qualité", "Un guide, une étoile, une distinction régionale. Les inspecteurs passent sans prévenir.", null] });

// ===== coups de poker de la scène et du sport (rc_*) =====
const MUS = ["chanteur", "dj"];
const ECR = ["cinema", "humour", "mannequin", "cabaret", "adulte", "medium_tele"];
onlyFor("rc_mus_streams", MUS);
onlyFor("rc_mus_label", MUS);
onlyFor("rc_mus_viral", MUS.concat(["createur"]));
onlyFor("rc_cine_la", ECR);
onlyFor("rc_cine_tele", ECR.concat(["createur", "chanteur", "danse"]));
onlyFor("rc_cine_film", ECR.concat(["photo", "media"]));
onlyFor("rc_cine_buzz", ECR.concat(["createur", "chanteur", "dj", "media", "paparazzi"]));
onlyFor("rc_sport_agent", ["foot", "rugby", "tennis", "boxe", "natation", "ski", "cyclisme", "f1", "sportpro", "golf_pro", "esport"]);
onlyFor("rc_sport_camp", ["foot", "rugby", "tennis", "boxe", "natation", "ski", "cyclisme", "f1", "sportpro", "golf_pro", "explorateur", "astronaute"]);
onlyFor("rc_sport_truque", ["foot", "rugby", "tennis", "boxe", "cyclisme", "sportpro", "esport"]);

}
// ---------- nouveautes ----------
{
// Nouveautés. Les dons de naissance ouvrent des choix à eux, les rêves de gloire se heurtent aux vraies statistiques, et l'argent se gère aussi de façon active.
// Tous les textes évitent les deux-points.
const { reg, out, tier, net } = require("../lifekit");
const C = require("../core");

const adult = { ages: [18, 90], nostudy: true, noprison: true };
const gift = (g, k) => (p) => (p.gift === k ? 3 : 0);
// poids d'une issue selon une statistique, plus la stat est forte plus l'issue est probable
const hi = (get, lo, top) => (p) => Math.max(0.02, Math.min(1, (get(p) - lo) / (top - lo)));
const lo = (get, lo2, top) => (p) => Math.max(0.02, 1 - Math.min(1, (get(p) - lo2) / (top - lo2)));
const S = (k) => (p) => p.stats[k];
const T = (k) => (p) => p.traits[k] || 50;

// ---------------- dons de naissance ----------------
reg({ id: "d_brevet", grp: "argent", l: "Déposer un brevet", ic: "💡", d: "Une idée qui traînait dans ton cahier. Un génie sait la reconnaître.", need: adult, cost: 2500, cool: 5, w: 6, fit: gift(null, "genie"),
  outs: [out(hi(S("intel"), 40, 90), "Ton brevet est accepté, et une entreprise te rachète la licence. Ton cerveau a enfin un prix.", { argent: 24000, repute: 4, bonheur: 5, intel: 1 }, true), out(0.35, "Le brevet est validé, mais personne n'en veut vraiment. Tu l'encadres dans l'entrée.", { bonheur: 2, creatif: 1 }), out(0.2, "Un concurrent avait eu la même idée trois mois avant toi. Tu retiens la leçon.", { bonheur: -2, prudent: 1 })] });
reg({ id: "d_enigme", grp: "loisir", l: "Résoudre l'énigme que personne ne résout", ic: "🧩", d: "Un problème célèbre, des nuits blanches et un tableau plein de ratures.", need: { ages: [14, 90], noprison: true }, cool: 5, w: 5, fit: gift(null, "genie"),
  outs: [out(hi(S("intel"), 50, 95), "Tu trouves la solution un matin, en mangeant des céréales. Les journaux te citent, ta mère aussi.", { repute: 7, bonheur: 6, intel: 2 }, true), out(0.5, "Tu avances beaucoup, mais il manque la dernière ligne. Tu t'endors en souriant.", { intel: 2, bonheur: 2 })] });
reg({ id: "d_couverture", grp: "social", l: "Poser pour une couverture de magazine", ic: "📸", d: "Un photographe te repère. Ton charme parle pour toi.", need: { ages: [16, 55], noprison: true }, cost: 0, cool: 5, w: 6, fit: gift(null, "ange"),
  outs: [out(hi(S("charme"), 45, 90), "La photo fait le tour du pays. Les propositions arrivent, certaines sérieuses, d'autres moins.", { repute: 8, argent: 6000, bonheur: 5 }, true), out(0.3, "La photo est belle, mais personne ne retient ton nom. Tu gardes le tirage.", { repute: 2, bonheur: 2 })] });
reg({ id: "d_mecene", grp: "social", l: "Séduire un mécène", ic: "🥂", d: "Un dîner, un sourire, un chèque. Le charme ouvre des portes que l'argent ne trouve pas.", need: { ages: [20, 70], noprison: true }, cool: 4, w: 5, fit: gift(null, "ange"),
  outs: [out(hi(S("charme"), 50, 90), "Le mécène sort son carnet de chèques avant le dessert. Tu repars avec de quoi lancer ton projet.", { argent: 15000, repute: 3, bonheur: 4 }, true), out(0.4, "Le mécène t'écoute avec politesse et finance quelqu'un d'autre.", { bonheur: -1 })] });
reg({ id: "d_ultratrail", grp: "loisir", l: "Courir un ultra-trail", ic: "🏔️", d: "Cent soixante kilomètres, une nuit en montagne et un corps qui ne se plaint presque pas.", need: { ages: [18, 55], noprison: true }, cool: 4, w: 5, fit: gift(null, "athlete"),
  outs: [out(hi(S("sport"), 45, 90), "Tu franchis la ligne d'arrivée avec les jambes en feu et le cœur léger. Tes proches pleurent, toi aussi.", { sante: 3, sport: 3, bonheur: 6, repute: 3 }, true), out(0.3, "Tu abandonnes au quatre-vingtième kilomètre, mais tu es fier d'être venu.", { sport: 1, bonheur: 2 })] });
reg({ id: "d_heureuse", grp: "argent", l: "Se trouver au bon endroit au bon moment", ic: "🍀", d: "Les anges gardiens ne dorment jamais. Un petit détour peut tout changer.", need: { ages: [16, 90], noprison: true }, cool: 5, w: 5, fit: gift(null, "etoile"),
  outs: [out(0.18, "Tu rattrapes au vol un porte-monnaie, un contrat et un type très reconnaissant. Une bonne journée, rien de plus.", { argent: 18000, bonheur: 5, repute: 2 }, true), out(0.5, "Tu manques un bus, tu croises un vieil ami et tu gagnes une soirée pleine de rires.", { bonheur: 4, sociable: 1 }), out(0.32, "Rien de spécial. Mais tu rentres sain et sauf, comme toujours.", { bonheur: 1 })] });
reg({ id: "d_retrouvailles", grp: "social", l: "Réunir toute la famille", ic: "🏡", d: "Un grand repas, trente chaises et des vieux dossiers que l'on retrouve au grenier.", need: { ages: [25, 95], noprison: true }, cost: 800, cool: 5, w: 5, fit: gift(null, "heritier"),
  outs: [out(0.6, "La famille se retrouve, le grenier livre un vieux bijou et un oncle jure qu'il a toujours su pour la tarte.", { bonheur: 6, argent: 3500, bonte: 1 }, true), out(0.4, "Une dispute éclate au dessert et un cousin quitte la table. Tu reçois quand même une belle ambiance.", { bonheur: 2, repute: -1 })] });
reg({ id: "d_negociation", grp: "argent", l: "Négocier un contrat à la force du bagout", ic: "🗣️", d: "Un sourire, trois formules et un client qui signe avant d'avoir compris.", need: adult, cool: 4, w: 6, fit: gift(null, "bagout"),
  outs: [out(hi((p) => (p.stats.charme + (p.traits.sociable || 50)) / 2, 45, 85), "Le client signe avec un grand sourire. Ton talent de grande gueule t'a rapporté une belle commission.", { argent: 11000, repute: 3, bonheur: 4, sociable: 1 }, true), out(0.3, "Tu parles trop, le client se ravise. Tu repars avec une carte de visite et un peu de honte.", { bonheur: -2, repute: -1 })] });

// nouveaux dons de naissance
reg({ id: "d_occasion", grp: "argent", l: "Flairer une affaire en or", ic: "💼", d: "Un stock cassé, une boutique qui ferme, un vendeur pressé. Tu sens où est la marge.", need: adult, cool: 4, w: 6, fit: gift(null, "flair"),
  outs: [out(hi(S("intel"), 40, 85), "Tu rachètes le stock pour trois fois rien et le revends le mois suivant. Les chiffres ne mentent jamais.", { argent: 14000, repute: 2, bonheur: 3 }, true), out(0.35, "L'affaire s'avère moyenne, mais tu y retrouves ta mise.", { argent: 600, bonheur: 1 }), out(0.15, "Le vendeur te flairait aussi. Tu repars avec la moitié du stock et un sourire crispé.", { argent: -1200, bonheur: -1 })] });
reg({ id: "d_associe", grp: "argent", l: "Convaincre un associé de te suivre", ic: "🤝", d: "Un plan sur une nappe en papier et un regard qui ne ment pas.", need: adult, cost: 500, cool: 5, w: 5, fit: gift(null, "flair"),
  outs: [out(0.55, "L'associé met le premier chèque. Ton flair a encore fait des siennes.", { argent: 9000, repute: 3, bonheur: 3 }, true), out(0.45, "L'associé hésite et part chez un concurrent. Tu gardes l'idée pour plus tard.", { bonheur: -1 })] });
reg({ id: "d_atelier", grp: "loisir", l: "Retaper une vieille pièce dans ton atelier", ic: "🛠️", d: "Une commode, un moteur, une radio. Tes mains savent déjà quoi faire.", need: { ages: [14, 95], noprison: true }, cost: 200, cool: 4, w: 6, fit: gift(null, "mains"),
  outs: [out(0.6, "La pièce revit et un collectionneur te l'achète. Le plaisir vaut plus que le prix.", { argent: 2600, bonheur: 5, creatif: 1 }, true), out(0.4, "Tu l'aimes tellement que tu la gardes. Ça te rend heureux, c'est déjà ça.", { bonheur: 4 })] });
reg({ id: "d_inventeur", grp: "argent", l: "Inventer un gadget pratique", ic: "🔧", d: "Une idée qui traîne depuis dix ans et un établi qui n'attend que ça.", need: adult, cost: 1500, cool: 6, w: 4, fit: gift(null, "mains"),
  outs: [out(hi(S("intel"), 35, 80), "Un magasin de bricolage le met en rayon. Tu touches des royalties.", { argent: 18000, repute: 4, bonheur: 5 }, true), out(0.4, "Le gadget fonctionne mais personne n'en voit l'utilité. Tu l'offres à ton voisin.", { bonheur: 2, creatif: 1 })] });
reg({ id: "d_concert", grp: "loisir", l: "Jouer un concert improvisé", ic: "🎼", d: "Un piano dans un bar, une foule qui se tait. Ton oreille entend tout.", need: { ages: [12, 95], noprison: true }, cool: 4, w: 6, fit: gift(null, "oreille"),
  outs: [out(0.55, "La salle se tait puis applaudit longtemps. Un producteur laisse sa carte.", { repute: 5, bonheur: 6, creatif: 2, argent: 800 }, true), out(0.45, "Tu joues pour trois clients et un chat. C'est très bien.", { bonheur: 3, creatif: 1 })] });
reg({ id: "d_accorder", grp: "argent", l: "Devenir accordeur de pianos réputé", ic: "🎹", d: "Les plus grands pianos ont besoin d'un tel talent.", need: adult, cool: 6, w: 4, fit: gift(null, "oreille"),
  outs: [out(0.6, "Une salle de concert t'engage pour la saison. Le prix est modeste, la fierté énorme.", { argent: 6500, repute: 3, bonheur: 4 }, true), out(0.4, "Les commandes restent rares. Tu en profites pour jouer.", { bonheur: 2 })] });
reg({ id: "d_equipe", grp: "social", l: "Prendre la tête d'une équipe en difficulté", ic: "🎖️", d: "Personne ne veut le poste. Toi, on t'écoute.", need: adult, cool: 5, w: 6, fit: gift(null, "chef"),
  outs: [out(0.55, "L'équipe se redresse en trois mois. Ta réputation de meneur se répand.", { repute: 7, bonheur: 4, argent: 4000 }, true), out(0.3, "L'équipe tient, sans éclat. Tu as fait de ton mieux.", { repute: 2, bonheur: 1 }), out(0.15, "Un conflit de trop. Tu quittes le poste, mais personne ne te le reproche.", { repute: -2, bonheur: -3 })] });
reg({ id: "d_discours", grp: "social", l: "Prononcer un discours qui galvanise", ic: "📣", d: "Une foule, un micro et trois phrases qui comptent.", need: { ages: [18, 95], noprison: true }, cool: 5, w: 5, fit: gift(null, "chef"),
  outs: [out(hi(S("charme"), 40, 85), "La salle se lève d'un bloc. On parlera de ce discours longtemps.", { repute: 8, bonheur: 6 }, true), out(0.4, "Le micro tombe en panne. Tu finis à voix nue, c'est encore plus mémorable.", { repute: 3, bonheur: 2 })] });
reg({ id: "d_pressentiment", grp: "argent", l: "Suivre un mauvais pressentiment", ic: "🔮", d: "Un frisson sur la nuque. Tu as appris à l'écouter.", need: { ages: [16, 95], noprison: true }, cool: 5, w: 6, fit: gift(null, "sixieme"),
  outs: [out(0.5, "Tu annules un voyage de dernière minute. Le vol a eu de gros ennuis. Tu respires.", { bonheur: 5, repute: 1 }, true), out(0.3, "Fausse alerte. Tu as perdu un week-end mais gardé ton calme.", { bonheur: 1, argent: -300 }), out(0.2, "Tu refuses un contrat douteux, qui s'effondre trois mois plus tard.", { bonheur: 3, argent: 2500 })] });
reg({ id: "d_trouver_piege", grp: "social", l: "Déjouer un piège avant qu'il ne se referme", ic: "🪤", d: "Un sourire de trop, une signature qui sent mauvais.", need: adult, cool: 5, w: 5, fit: gift(null, "sixieme"),
  outs: [out(0.6, "Tu devines l'arnaque et ne signes pas. Une victoire silencieuse.", { bonheur: 4, argent: 1500, repute: 2 }, true), out(0.4, "Ton intuition te lâche cette fois. Tu perds un peu, tu apprends beaucoup.", { argent: -1500, bonheur: -2 })] });
reg({ id: "d_petit_coup", grp: "argent", l: "Monter ton premier petit coup dans le milieu", ic: "🕴️", d: "Quelqu'un te propose une opération à risque. L'ambition, ça se nourrit.", need: { ages: [14, 70], noprison: true }, cool: 5, w: 6, fit: gift(null, "baron"),
  outs: [out(0.5, "Tu empoches une jolie somme en liquide, sans aucune question posée.", { argent: 3500, repute: -3, bonheur: 2 }, true), out(0.3, "Un contact te prend sous son aile. Tu entres dans le cercle.", { repute: -1, bonheur: 2 }), out(0.2, "Un policier te remarque. Tu t'en tires avec un avertissement.", { repute: -4, bonheur: -2 })] });
reg({ id: "d_renoncer", grp: "calme", l: "Tourner le dos au milieu pour de bon", ic: "🕊️", d: "Une vie honnête reste possible, même quand on est né pour autre chose.", need: { ages: [18, 95], noprison: true }, cool: 6, w: 3, fit: gift(null, "baron"),
  outs: [out(0.7, "Tu tournes la page et trouves un vrai métier. Le calme te surprend.", { bonheur: 4, repute: 4 }, true), out(0.3, "Le milieu te rappelle, mais tu tiens bon.", { bonheur: 1, repute: 2 })] });

// ---------------- les rêves se heurtent à la réalité ----------------
// Tant qu'une statistique n'est pas à la hauteur, le jeu le dit clairement.
const cruel = (txt, fx) => out((p) => 0, txt, fx);
reg({ id: "r_casting", grp: "carriere", l: "Passer un casting pour devenir star", ic: "🎬", d: "Un casting ouvert, une file de deux mille personnes et ton plus beau sourire.", need: { ages: [16, 38], noprison: true, nostudy: true }, cool: 3, w: 6, fit: (p) => (p.stats.charme >= 40 ? 1 : 0.6),
  outs: [
    out((p) => (p.stats.charme >= 70 && p.stats.repute >= 30 ? 0.7 : 0), "Le directeur de casting te rappelle le soir même. Tu as ce qu'il faut, et tout le monde le voit.", { repute: 9, bonheur: 8, argent: 4000, flag: "casting_reussi" }, true),
    out((p) => (p.stats.charme >= 55 && p.stats.charme < 70 ? 0.6 : 0), "On te dit que tu as une bonne bouille, mais qu'il manque un petit quelque chose. Tu peux revenir dans quelques années.", { bonheur: -1, repute: 1 }),
    out((p) => (p.stats.charme < 55 ? 1 : 0), "Le directeur de casting est franc. Tu n'as pas le physique pour ce métier, et personne ne te le cachera. Ça pique, mais c'est clair.", { bonheur: -5, repute: -1 }),
    out((p) => (p.stats.charme >= 70 && p.stats.repute < 30 ? 0.6 : 0), "Ton physique plaît, mais personne ne te connaît encore. Il faudra te faire un nom avant de percer.", { bonheur: 1 })] });
reg({ id: "r_mannequin", grp: "carriere", l: "Défiler comme mannequin", ic: "👠", d: "Un défilé, des talons et un jury sans pitié.", need: { ages: [16, 34], noprison: true, nostudy: true }, cool: 3, w: 5, fit: (p) => (p.stats.charme >= 40 ? 1 : 0.5),
  outs: [
    out((p) => (p.stats.charme >= 78 ? 0.75 : 0), "Une agence te signe sur le champ. Ton visage va bientôt s'afficher sur des panneaux de dix mètres.", { repute: 9, argent: 7000, bonheur: 7, flag: "mannequin" }, true),
    out((p) => (p.stats.charme >= 60 && p.stats.charme < 78 ? 0.6 : 0), "L'agence te propose quelques petits défilés, sans promesse. C'est un début, tu refuses de rêver trop vite.", { argent: 1500, bonheur: 2 }),
    out((p) => (p.stats.charme < 60 ? 1 : 0), "Le jury est net. Tu n'es pas assez beau ou belle pour ce métier. Tu retiens tes larmes jusqu'à la sortie.", { bonheur: -6, repute: -1 })] });
reg({ id: "r_sportpro", grp: "carriere", l: "Passer les tests d'un club professionnel", ic: "🏟️", d: "Des plots, un chronomètre et un entraîneur qui ne dit jamais bravo.", need: { ages: [15, 30], noprison: true, nostudy: true }, cool: 3, w: 5, fit: (p) => (p.stats.sport >= 45 ? 1 : 0.5),
  outs: [
    out((p) => (p.stats.sport >= 75 ? 0.7 : 0), "L'entraîneur grogne, puis dit qu'il te garde. C'est ton plus beau compliment.", { repute: 6, bonheur: 7, argent: 3000, sport: 2, flag: "sport_pro_tente" }, true),
    out((p) => (p.stats.sport < 75 ? 1 : 0), "L'entraîneur te dit sans détour que tu n'es pas assez fort ni assez rapide pour ce niveau. La porte reste fermée.", { bonheur: -4, sport: 1 })] });
reg({ id: "r_grandeecole", grp: "carriere", l: "Tenter le concours d'une grande école", ic: "🎓", d: "Des semaines de révisions, une salle glaciale et un sujet impossible.", need: { ages: [17, 26], noprison: true }, cool: 4, w: 5, fit: (p) => (p.stats.intel >= 50 ? 1 : 0.5),
  outs: [
    out((p) => (p.stats.intel >= 72 ? 0.7 : 0), "Tu es reçu(e). Le nom de l'école changera la couleur de ton avenir.", { intel: 2, repute: 5, bonheur: 6, flag: "grande_ecole" }, true),
    out((p) => (p.stats.intel < 72 ? 1 : 0), "Le jury juge ton niveau trop juste. Pas assez brillant pour cette école, mais la vie ne s'arrête pas là.", { bonheur: -4, intel: 1 })] });
// les mandats de maire et de député sont ouverts à tout le monde, en plus du métier (voir pouvoir.js)
const PO = require("../pouvoir");
reg({ id: "r_elections", grp: "carriere", l: "Se présenter à une élection locale", ic: "🗳️", d: "Des affiches, un mégaphone et un adversaire que tout le monde adore. Le mandat de maire dure six ans et se cumule avec ton métier.", need: { ages: [25, 80], noprison: true, nostudy: true, fn: (p) => !PO.office(p) && !p.flags.pol_3 }, cool: 4, w: 5, fit: (p) => (p.stats.repute >= 40 ? 1.2 : 0.6),
  outs: [
    out((p) => PO.chanceMaire(p), "Tu es élu(e) maire, à une courte tête. Tu reçois l'écharpe tricolore, une indemnité chaque année pendant six ans, et les mains que tu serres ont déjà des demandes.", { repute: 8, bonheur: 5, ambition: 2, flag: "elu_local", pro: { rep: 4, net: 4 }, run: (p, x, g) => PO.take(g, p, "maire"), pub: "🗳️ $nom est élu(e) maire de $ville." }, true),
    out((p) => (1 - PO.chanceMaire(p)) * (p.stats.repute < 55 ? 0.8 : 0.35), "Les électeurs ne te connaissent pas assez, ou pas assez bien. Tu perds largement, mais tu as appris ce qu'il faut faire.", { repute: 1, bonheur: -3, ambition: 1, pro: { rep: -2, net: 1 } }),
    out((p) => (1 - PO.chanceMaire(p)) * (p.stats.repute < 55 ? 0.2 : 0.65), "Tu perds de quelques dizaines de voix face au maire sortant, très aimé. Le score est excellent, et tu sais déjà ce qu'il faudra corriger la prochaine fois.", { repute: 2, bonheur: -2, ambition: 1, pro: { net: 2 } })] });
reg({ id: "r_standup", grp: "carriere", l: "Monter sur scène pour du stand-up", ic: "🎤", d: "Cinq minutes, un micro et une salle qui ne rit pas par politesse.", need: { ages: [16, 60], noprison: true }, cool: 3, w: 5, fit: (p) => ((p.traits.sociable || 50) >= 45 ? 1 : 0.5),
  outs: [
    out((p) => (p.stats.charme >= 55 && (p.traits.creatif || 50) >= 50 ? 0.65 : 0), "La salle rit vraiment, y compris ceux qui boudaient. Un patron de club te propose une résidence.", { repute: 6, bonheur: 7, argent: 1500, flag: "standup" }, true),
    out((p) => (p.stats.charme < 55 || (p.traits.creatif || 50) < 50 ? 1 : 0), "Le silence est total. Tu n'es pas assez drôle pour ce métier, et le micro s'en souvient longtemps.", { bonheur: -4, repute: -1, courage: 1 })] });

// ---------------- l'argent, côté actif ----------------
reg({ id: "m_renovation", grp: "argent", l: "Acheter, rénover et revendre un logement", ic: "🔨", d: "Un appartement abîmé, quelques murs à casser et un acheteur à convaincre. Ton talent compte plus que la chance.", need: { ages: [22, 75], nostudy: true, noprison: true, money: [30000, null] }, cost: 22000, cool: 3, w: 6, fit: (p) => (tier(p) >= 2 ? 1.2 : 0.7),
  outs: [
    out(hi((p) => (p.stats.intel + (p.traits.prudent || 50) + p.stats.sport) / 3, 40, 80), "Les travaux sont propres, les délais tenus, l'acheteur surenchérit. Tu empoches une belle plus-value.", { argent: 24000, bonheur: 4, prudent: 1, flag: { renovateur: 8 } }, true),
    out(0.3, "Les travaux dérapent un peu, mais la revente couvre juste les frais. Tu y as gagné de l'expérience.", { argent: 3000, prudent: 1 }),
    out(lo((p) => (p.stats.intel + (p.traits.prudent || 50) + p.stats.sport) / 3, 40, 80), "Une canalisation éclate, l'artisan disparaît et le prix de vente baisse. Tu as mal calculé ton coup.", { argent: -9000, bonheur: -4 })] });
reg({ id: "m_ange", grp: "argent", l: "Devenir investisseur chez un jeune entrepreneur", ic: "👼", d: "Tu finances une idée et tu choisis qui soutenir. Ton flair vaut plus que ton chèque.", need: { ages: [25, 85], nostudy: true, noprison: true, money: [25000, null] }, cost: 15000, cool: 3, w: 6, fit: (p) => (tier(p) >= 2 ? 1.2 : 0.6),
  outs: [
    out(hi((p) => (p.stats.intel + (p.traits.prudent || 50) + (p.traits.sociable || 50)) / 3, 40, 80), "Ton protégé a tapé juste. Son entreprise décolle et ta part est multipliée par trois.", { argent: 45000, repute: 3, bonheur: 5, flag: { flair: 10 } }, true),
    out(0.3, "L'idée est correcte, mais le marché la boude. Tu récupères une partie de ta mise et une bonne histoire.", { argent: 6000, bonheur: 1 }),
    out(lo((p) => (p.stats.intel + (p.traits.prudent || 50) + (p.traits.sociable || 50)) / 3, 40, 80), "Le jeune entrepreneur dépense ton argent en vitrines et en voyages. Il ne te rembourse jamais.", { argent: -4000, bonheur: -3, prudent: 1 })] });
reg({ id: "m_ligne", grp: "argent", l: "Tenir une boutique en ligne", ic: "📦", d: "Des colis, des avis clients et une petite rente à la clé si tu t'y mets sérieusement.", need: { ages: [18, 80], nostudy: true, noprison: true }, cost: 1200, cool: 2, w: 6, fit: (p) => (tier(p) <= 2 ? 1.3 : 0.7),
  outs: [
    out((p) => (p.flags.boutique_ligne ? 0.75 : 0.35) * (0.7 + (p.traits.ambition || 50) / 200), "Ta boutique prend son rythme. Les commandes arrivent, et tes emballages sont désormais très soignés.", { argent: 5200, bonheur: 3, ambition: 1, flag: "boutique_ligne" }, true),
    out(0.4, "Tu vends peu, mais tu apprends vite ce qui marche. Le garage est plein de cartons.", { argent: 300, bonheur: 1 }),
    out(0.2, "Un fournisseur te laisse en plan avec un stock inutile.", { argent: -1500, bonheur: -3 })] });
reg({ id: "m_bourse_etude", grp: "argent", l: "Apprendre vraiment à lire les marchés", ic: "📚", d: "Des livres, des cours du soir et des graphiques. Tu travailles pour avoir moins besoin de chance.", need: { ages: [18, 85], noprison: true }, cost: 900, cool: 4, w: 5, fit: (p) => (p.flags.analyste ? 0.2 : 1),
  outs: [out(1, "Tu comprends enfin ce que tu achètes. Tes décisions seront moins hasardeuses, et ton banquier t'écoute avec un petit respect.", { intel: 2, prudent: 2, flag: "analyste", bonheur: 2 }, true)] });

}
}
