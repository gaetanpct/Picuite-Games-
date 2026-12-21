"use strict";
// ============================================================
// RICHISSIME DESTINY — Les voies de vie
// À la fin du collège, le destin tire au sort trois voies parmi une quinzaine. Le joueur en choisit une seule.
// Ensuite, les offres d'emploi, les occasions de carrière, les filières et les grands parcours tournent autour de cette voie.
// Quelques petits boulots restent toujours possibles pour manger, mais la vraie carrière se joue dans la voie choisie.
// À la partie suivante, le tirage est différent.
// ============================================================
const R = require("./rules");

// Petits métiers ouverts à tout le monde, avec un poids réduit. Ils évitent de se retrouver sans offre.
const COMMON = ["resto", "commerce", "animateur", "facteur", "vtc", "chauffeur_bus", "public", "libre", "assistant_direction", "aide_domicile"];

// id, nom, icône, domaines d'intérêt, métiers, et ce qui change chez le joueur quand il choisit cette voie
// act = ce qu'un proche a fait, moment = un souvenir, gift = ce qu'un proche t'a fait découvrir, school = ce qui s'est passé à l'école
const VOIES = [
  { id: "sport", l: "Le sport de haut niveau", ic: "🏅", dom: ["sport"], bump: { sport: 3, courage: 1 },
    tracks: ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "f1", "ski", "natation", "golf_pro", "coach", "pilote_course", "cascadeur_pro", "danse", "guide_montagne"],
    act: "a passé sa vie sur les terrains, d'abord joueur puis entraîneur", moment: "Un soir, tu regardes une grande finale avec toute la famille, et tu n'arrives plus à dormir tant tu veux être là-bas",
    gift: "les tribunes d'un stade un jour de grand match", school: "le prof de sport te dit que tu as quelque chose que les autres n'ont pas" },
  { id: "scene", l: "La scène et le spectacle", ic: "🎤", dom: ["music", "screen"], bump: { charme: 3, creatif: 1 },
    tracks: ["chanteur", "dj", "cinema", "acteur", "humour", "mannequin", "cirque", "producteur_musical", "agent_artistes", "scenariste", "chef_orchestre", "dresseur_cine", "danse"],
    act: "a chanté dans des mariages pendant trente ans, et personne n'a jamais oublié sa voix", moment: "Une soirée au théâtre de ta ville te laisse sans voix, et tu rentres en rêvant des projecteurs",
    gift: "les coulisses d'un spectacle, l'odeur de la poussière et du maquillage", school: "la prof de français te pousse sur la scène de la fête de fin d'année, et la salle t'applaudit longtemps" },
  { id: "creation", l: "Les arts et la création", ic: "🎨", dom: ["arts", "hands"], bump: { creatif: 4 },
    tracks: ["arts", "peintre", "photo", "mode", "couturier", "romancier", "archi", "tatoueur", "bijoutier", "restaurateur_art", "menuisier", "coiffeur"],
    act: "a rempli sa maison de tableaux, de carnets et de tissus qu'elle ou il a cousus ou peints soi-même", moment: "Un musée, un jour de pluie, et une toile devant laquelle tu restes une heure sans bouger",
    gift: "un atelier d'artiste où tout sentait la peinture et le bois", school: "ton dessin est affiché dans tout le couloir, et un prof te demande si tu comptes en faire ton métier" },
  { id: "numerique", l: "Le numérique et les jeux", ic: "💻", dom: ["tech", "screen"], bump: { intel: 2, creatif: 2 },
    tracks: ["tech", "gamedev", "esport", "streamer_esport", "createur", "ingenierie", "hacker"],
    act: "a bricolé le premier ordinateur de la famille avec des pièces récupérées partout", moment: "Une nuit blanche sur un jeu en ligne te fait comprendre que quelqu'un a bien dû inventer tout ça",
    gift: "ton premier vrai ordinateur et ses mystères", school: "le prof d'informatique te confie la salle des machines parce que tu règles tout en dix minutes" },
  { id: "affaires", l: "Les affaires et la finance", ic: "💼", dom: ["business"], bump: { intel: 2, ambition: 3 },
    tracks: ["finance", "commerce", "immo", "consultant", "comptable", "assureur", "gestionnaire_fortune", "chasseur_tetes", "notaire", "lobbyiste", "ressources_humaines", "logisticien", "actuaire", "admin_ca", "brocanteur"],
    act: "a monté trois commerces, perdu un peu, regagné beaucoup, et raconte tout à table", moment: "Tu vends tes vieux jouets à la brocante du quartier, et tu prends goût au bruit des pièces dans la poche",
    gift: "la salle d'une bourse un jour de grande agitation", school: "ton exposé sur l'argent impressionne tout le monde, même le prof d'économie" },
  { id: "pouvoir", l: "Le droit et la politique", ic: "⚖️", dom: ["social", "intel"], bump: { sociable: 2, intel: 2 },
    tracks: ["droit", "politique", "diplomate_honneur", "negociateur_crise", "interprete", "lobbyiste", "ong_humanitaire", "detective"],
    act: "a été conseiller municipal puis maire, et connaissait tous les habitants par leur prénom", moment: "Un débat télévisé te scotche à l'écran, et tu te surprends à répondre aux candidats à voix haute",
    gift: "une audience de tribunal, le bruit des robes noires et des phrases bien pesées", school: "tu es élu délégué de classe et tu règles trois conflits avant la récréation" },
  { id: "armee", l: "L'armée et la sécurité", ic: "🎖️", dom: ["order", "sport"], bump: { courage: 3, sport: 1 },
    tracks: ["militaire", "ordre", "pompier", "mercenaire_pro", "secouriste_montagne", "controleur_aerien", "detective", "marin"],
    act: "a servi sous les drapeaux pendant trente ans, et gardait son béret dans le tiroir de la cuisine", moment: "Un défilé du quatorze juillet te fait vibrer plus que tous les feux d'artifice",
    gift: "une caserne de pompiers un jour de portes ouvertes", school: "le jour du cross, tu termines premier et on te dit que tu as l'étoffe d'un chef" },
  { id: "soin", l: "La santé et le soin des autres", ic: "🩺", dom: ["care"], bump: { bonte: 3, intel: 1 },
    tracks: ["sante", "veto", "psy", "pharmacien", "dentiste", "aide_domicile", "educateur", "coach_de_vie", "ong_humanitaire"],
    act: "a soigné la moitié du village, jour et nuit, sans jamais compter ses heures", moment: "Une chute à vélo, un médecin rassurant, et l'envie de devenir celui ou celle qui rassure les autres",
    gift: "une salle de soins et des gestes que tu n'oublieras pas", school: "tu soignes un camarade blessé pendant le cours de sport, et l'infirmière te félicite" },
  { id: "science", l: "La science et l'exploration", ic: "🔬", dom: ["intel", "tech"], bump: { intel: 3, creatif: 1 },
    tracks: ["science", "astronaute", "ingenierie", "explorateur", "geometre", "urbaniste", "actuaire", "installateur_solaire"],
    act: "a passé sa vie dans un laboratoire, et rêvait d'une découverte qui porterait son nom", moment: "Une nuit d'été, un télescope prêté par un voisin, et des anneaux de Saturne qui changent ta façon de voir le monde",
    gift: "un laboratoire de recherche où les éprouvettes s'alignaient comme des soldats", school: "ton projet de sciences remporte le concours de l'académie et tout le lycée en parle" },
  { id: "metiers", l: "Les métiers du concret", ic: "🛠️", dom: ["hands"], bump: { sport: 1, creatif: 1, courage: 1 },
    tracks: ["btp", "artisan", "plombier", "electricien", "menuisier", "mecano", "installateur_solaire", "transport", "chauffeur_bus", "marin", "couturier"],
    act: "a construit sa maison de ses mains, brique après brique, avec les amis du village", moment: "Tu répares un vélo avec un voisin, et le sentiment que ça marche enfin est meilleur que n'importe quelle note",
    gift: "un chantier où l'on voit les murs sortir de terre en quelques jours", school: "ton projet d'atelier est le seul qui tienne debout, et le prof te regarde autrement" },
  { id: "terre", l: "La terre, la mer et la nature", ic: "🌾", dom: ["nature"], bump: { sport: 2, sante: 1 },
    tracks: ["agri", "maraicher", "pecheur", "viticulteur", "apiculteur", "marin", "brasseur", "fromager", "guide_montagne", "paysagiste", "chasseur_epaves", "explorateur", "veto"],
    act: "a cultivé la même terre pendant quarante ans, et savait lire le ciel mieux que n'importe quel météorologue", moment: "Un été à la ferme ou sur un bateau te fait comprendre que tu respires mieux dehors",
    gift: "les vendanges, le lever du jour dans les rangs de vigne", school: "une sortie en forêt te réussit mieux que tous les cours, et le prof de sciences naturelles le remarque" },
  { id: "table", l: "La table et l'accueil", ic: "🍽️", dom: ["cuisine", "social"], bump: { sociable: 2, creatif: 2 },
    tracks: ["resto", "hotel", "patisserie", "boulanger", "boucher", "chocolatier", "sommelier", "critique_gastro", "hotesse_air", "guide_tourisme", "organisateur_events", "fleuriste", "brasseur"],
    act: "a tenu un petit restaurant pendant trente ans, et nourrissait tout le quartier le dimanche", moment: "Le premier repas que tu prépares seul fait pleurer de joie ta grand-mère, et tu comprends l'effet que ça fait",
    gift: "les cuisines d'un grand restaurant un soir de coup de feu", school: "ton gâteau remporte le concours de la cantine et tout le monde en redemande" },
  { id: "savoir", l: "Les médias et le savoir", ic: "📰", dom: ["intel", "screen"], bump: { intel: 2, sociable: 2 },
    tracks: ["media", "presse", "enseignement", "biblio", "libraire", "interprete", "createur", "scenariste"],
    act: "a écrit pour le journal local pendant trente ans, et connaissait les secrets de toute la région", moment: "Un reportage à la télévision t'accroche tellement que tu notes les noms de ceux qui l'ont fait",
    gift: "les locaux d'une rédaction un soir de bouclage", school: "ton article dans le journal du collège fait réagir toute l'école" },
  { id: "foi", l: "La foi et les mystères", ic: "🕯️", dom: ["care"], bump: { charme: 2, bonte: 2 },
    tracks: ["clerge", "voyante", "ong_humanitaire", "biblio", "educateur", "restaurateur_art"],
    act: "a guidé les fidèles de la paroisse, et chacun venait lui confier ses secrets", moment: "Une cérémonie, un soir, et l'impression que quelque chose de plus grand que toi te regarde",
    gift: "un lieu de recueillement où le silence semblait parler", school: "un camarade te confie ses peurs, et tu trouves les mots qui le calment" },
  { id: "ombre", l: "La nuit et les zones grises", ic: "🌙", dom: ["crime", "jeu"], bump: { courage: 2, charme: 2, honnete: -3 }, mature: true,
    tracks: ["nuit", "casino", "cabaret", "adulte", "createur_adulte", "poker_pro", "paparazzi", "vendeur_douteux", "recouvrement", "chasseur_primes", "crime", "braqueur_pro", "faussaire_art", "hacker"],
    act: "a longtemps tenu un bar dont les clients ne parlaient jamais de leur vraie profession", moment: "Une rue éclairée de néons, des rires derrière une porte, et une curiosité qu'on ne t'avait jamais permise",
    gift: "la vie nocturne de la ville, et des gens qui ne dorment jamais", school: "tu reviens d'une expulsion de cours avec un sourire que personne ne comprend" },
];

const byId = {};
VOIES.forEach((v) => {
  v.tracks = v.tracks.filter((k) => R.TRACKS[k]);
  byId[v.id] = v;
});

const RELS = ["Ton grand-père", "Ta grand-mère", "Ton oncle", "Ta tante", "Ton parrain", "Ta marraine", "Un voisin", "Une voisine", "Un ami de ta famille", "Ton cousin", "Ta cousine", "Ton ancien maître d'école"];

function label(v) { return v.ic + " " + v.l; }

// Un petit contexte différent pour chaque voie proposée. Quatre familles de phrases, des proches variés.
function context(rng, v, usedTpl) {
  let tpl;
  do { tpl = Math.floor(rng() * 4); } while (usedTpl.includes(tpl) && usedTpl.length < 4);
  usedTpl.push(tpl);
  const rel = RELS[Math.floor(rng() * RELS.length)];
  if (tpl === 0) return rel + " " + v.act + ". Tu as grandi avec ses histoires.";
  if (tpl === 1) return v.moment + ".";
  if (tpl === 2) return rel + " t'a fait découvrir " + v.gift + ". Depuis, tu y penses souvent.";
  return "À l'école, " + v.school + ".";
}

// Le tirage est fait une seule fois par vie. Le moteur le relit pour le texte et pour les choix.
function ensureDraw(g, p) {
  if (p.voieDraw && p.voieDraw.length) return p.voieDraw;
  const rng = g.rng;
  const mature = !!(g.settings && g.settings.mature);
  const pool = VOIES.filter((v) => !v.mature || mature).map((v) => ({ v, w: v.id === "foi" ? 0.7 : v.id === "ombre" ? 0.6 : 1 }));
  const picked = [];
  while (picked.length < 3 && pool.length) {
    const total = pool.reduce((a, b) => a + b.w, 0);
    let r = rng() * total, i = 0;
    for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
    picked.push(pool.splice(i, 1)[0].v);
  }
  const used = [];
  p.voieDraw = picked.map((v) => ({ id: v.id, ctx: context(rng, v, used) }));
  return p.voieDraw;
}

// Appelé par l'effet "voie". Pose la voie et oriente doucement les goûts.
function choose(g, p, id) {
  const v = byId[id];
  if (!v || p.voie) return;
  p.voie = id;
  p.flags["voie_" + id] = 1;
  p.interest = p.interest || {};
  v.dom.forEach((d) => { p.interest[d] = (p.interest[d] || 0) + 2.4; });
  Object.keys(v.bump || {}).forEach((k) => {
    const d = v.bump[k];
    if (k in p.stats) p.stats[k] = Math.max(0, Math.min(100, p.stats[k] + d));
    else if (k in p.traits) p.traits[k] = Math.max(0, Math.min(100, p.traits[k] + d));
  });
}

const has = (p, id) => !p.voie || p.voie === id;
const current = (p) => (p.voie ? byId[p.voie] : null);

// Le métier est-il ouvert à ce joueur ? 1 dans la voie, 0.35 pour un petit métier, 0 sinon, sauf s'il l'a déjà exercé ou s'il est si riche que tout est possible.
function weight(p, k) {
  const v = current(p);
  if (!v) return 1;
  if (v.tracks.includes(k)) return 1.2;
  if (((p.exp && p.exp[k]) || 0) > 0 || (p.jobHistory || []).some((j) => j.track === k) || (p.job && p.job.track === k)) return 1;
  const T = R.TRACKS[k];
  if (T && T.minNet && !T.lunar) return 1;
  if (COMMON.includes(k)) return 0.35;
  return 0;
}
const allows = (p, k) => weight(p, k) > 0;

// Les scènes et les choix qui font entrer dans un métier précis sont retirés pour qui n'est pas dans la bonne voie.
// On lit une fois le texte de la scène à la recherche d'un embauche "job".
function tracksOf(spec) {
  if (spec.__vt) return spec.__vt;
  const out = new Set();
  if (spec.trk && R.TRACKS[spec.trk]) out.add(spec.trk);
  let txt = "";
  try { txt = JSON.stringify(spec, (k, val) => (typeof val === "function" ? val.toString() : val)); } catch (e) { txt = ""; }
  txt = txt.replace(/\\"/g, '"').replace(/\\n/g, " ");
  const re = /job\W{1,14}?(?:"?track"?\W{1,3})?"([a-z_]{3,})(?::\d+)?"/g;
  let m;
  while ((m = re.exec(txt))) { if (R.TRACKS[m[1]]) out.add(m[1]); }
  spec.__vt = Array.from(out);
  return spec.__vt;
}
function blocked(p, spec) {
  if (!p.voie || !spec) return false;
  const t = tracksOf(spec);
  if (!t.length) return false;
  return t.some((k) => !allows(p, k));
}

module.exports = { VOIES, byId, COMMON, label, ensureDraw, choose, has, current, weight, allows, blocked, tracksOf };
