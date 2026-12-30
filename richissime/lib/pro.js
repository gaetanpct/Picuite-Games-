// ============================================================
// RICHISSIME DESTINY — La vie professionnelle
// Onglet Professionnel. Chaque joueur garde une fiche de carrière (p.pro) qui change vraiment son avenir.
//   skill   la compétence acquise dans son domaine, elle ouvre les promotions et les augmentations
//   net     le carnet d'adresses, il améliore les offres d'emploi et les bonnes occasions
//   rep     la réputation dans son milieu (respect dans la mafia, renom dans un métier sérieux)
//   heat    la pression de la police ou des concurrents, elle augmente les risques d'arrestation et de chute
// Les contextes décrivent l'activité du moment, chacun a ses propres options dans choices/95_pro_*.js
// ============================================================
const R = require("./rules");
const C = require("./core");

const FAM = {
  bureau: ["lobbyiste", "comptable", "assistant_direction", "assureur", "ressources_humaines", "urbaniste", "geometre", "interprete", "logisticien", "controleur_aerien", "actuaire", "organisateur_events", "educateur", "sante", "droit", "tech", "finance", "enseignement", "politique", "science", "public", "ingenierie", "presse", "immo", "consultant", "admin_ca", "psy", "pharmacien", "dentiste", "veto", "archi", "biblio", "diplomate_honneur", "mecene_pro", "clerge", "consultant_prince", "detective"],
  terrain: ["plombier", "electricien", "menuisier", "boulanger", "boucher", "fleuriste", "mecano", "facteur", "chauffeur_bus", "maraicher", "pecheur", "bijoutier", "couturier", "fromager", "apiculteur", "brasseur", "brocanteur", "libraire", "guide_tourisme", "hotesse_air", "animateur", "aide_domicile", "installateur_solaire", "resto", "commerce", "btp", "transport", "agri", "hotel", "artisan", "coiffeur", "patisserie", "chocolatier", "paysagiste", "vtc", "marin", "pompier", "militaire", "ordre", "nuit", "sommelier", "tatoueur", "crieur_public", "testeur_matelas", "casino"],
  scene: ["agent_artistes", "arts", "cirque", "media", "chanteur", "dj", "cinema", "humour", "mannequin", "createur", "photo", "peintre", "gamedev", "mode", "cabaret", "danse", "critique_gastro", "medium_tele", "voyante", "adulte", "sculpteur_beurre", "traducteur_chats", "dresseur_licornes", "chasseur_fantomes", "paparazzi"],
  sport: ["guide_montagne", "sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "f1", "ski", "natation", "esport", "coach", "golf_pro", "testeur_toboggans", "explorateur", "astronaute"],
  libre: ["libre"],
  ombre: ["crime", "hacker", "vendeur_douteux", "recouvrement", "chasseur_primes"],
};
const TRACK_FAM = {};
Object.keys(FAM).forEach((f) => FAM[f].forEach((t) => { TRACK_FAM[t] = f; }));

// les contextes valent pour les noms de choices/95_pro_*.js
const CONTEXTS = {
  bureau: { l: "Métier sérieux", ic: "🗂️" },
  terrain: { l: "Métier manuel et de service", ic: "🛠️" },
  scene: { l: "Métier de création et de scène", ic: "🎭" },
  sport: { l: "Métier du sport et de l'aventure", ic: "🏅" },
  libre: { l: "Travail en indépendant", ic: "🧰" },
  patron: { l: "Chef d'entreprise", ic: "🏭" },
  // les carrières d'exception ont chacune leurs propres actions (voir choices/70 à 73)
  president: { l: "Président de la République", ic: "👑" },
  ministre: { l: "Membre du gouvernement", ic: "📂" },
  elu: { l: "Élu local ou national", ic: "🏛️" },
  acteur: { l: "Cinéma et théâtre", ic: "🎬" },
  musique: { l: "Musique et scène", ic: "🎤" },
  athlete: { l: "Sport de haut niveau", ic: "🏆" },
  streamer: { l: "Streaming et réseaux", ic: "🎮" },
  armee: { l: "Haut commandement", ic: "🎖️" },
  finance_top: { l: "Sommet de la finance", ic: "🏦" },
  medias_top: { l: "Empire de presse et de télévision", ic: "📺" },
  tech_top: { l: "Direction d'un géant du numérique", ic: "🌐" },
  federation: { l: "Dirigeant du sport mondial", ic: "🏅" },
  espace: { l: "Conquête spatiale", ic: "🚀" },
  science_top: { l: "Recherche de haut niveau", ic: "🔬" },
  couronne: { l: "Famille royale", ic: "👑" },
  culte_top: { l: "Chef spirituel", ic: "🙏" },
  ombre: { l: "Activité dans l'ombre", ic: "🕶️" },
  mafia: { l: "Organisation criminelle", ic: "🕴️" },
  etudes: { l: "Études et débuts", ic: "🎓" },
  apprenti: { l: "Apprentissage", ic: "🧑‍🏭" },
  chomage: { l: "Recherche d'activité", ic: "🔎" },
  retraite: { l: "Retraite active", ic: "🏖️" },
  prison: { l: "Derrière les barreaux", ic: "🔒" },
  tous: { l: "Pour tout le monde", ic: "💼" },
};

function trackFamily(track) {
  if (!track) return null;
  const T = R.TRACKS[track];
  if (!T) return "terrain";
  if (T.illicit) return "ombre";
  if (TRACK_FAM[track]) return TRACK_FAM[track];
  if (T.stat === "creatif") return "scene";
  if (T.stat === "sport") return "sport";
  if (T.stat === "intel") return "bureau";
  return "terrain";
}

function state(p) {
  if (!p.pro) p.pro = { skill: 0, net: 0, rep: 0, heat: 0, done: 0 };
  return p.pro;
}

// Les carrières d'exception, chacune avec ses propres actions
const STAR_TRACKS = {
  acteur: ["acteur", "cinema"],
  musique: ["chanteur", "dj", "producteur_musical", "chef_orchestre"],
  athlete: ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "f1", "ski", "natation", "pilote_course", "golf_pro"],
  streamer: ["streamer_esport", "createur"],
};
const TOP_FLAGS = { armee: "arm_3", finance_top: "ban_3", medias_top: "med_3", tech_top: "tec_3", federation: "spo_2", espace: "esp_2", science_top: "sci_2", couronne: "roy_2", culte_top: "culte_2" };
function specialContexts(p) {
  const out = [];
  const o = p.pol && p.pol.office;
  if (o === "president") out.push("president"); else if (o === "ministre") out.push("ministre"); else if (o === "maire" || o === "depute") out.push("elu");
  if (p.job && !p.retired) {
    Object.keys(STAR_TRACKS).forEach((k) => { if (STAR_TRACKS[k].includes(p.job.track) && p.job.level >= 1) out.push(k); });
  }
  Object.keys(TOP_FLAGS).forEach((k) => { if (p.flags && p.flags[TOP_FLAGS[k]]) out.push(k); });
  return out;
}

// Les contextes qui s'appliquent à ce joueur à ce moment
function contexts(p) {
  const out = [];
  if (p.prison) return ["prison"];
  const phase = p.school ? p.school.phase : "none";
  if (p.school && p.school.track === "apprenti" && p.age <= 20) out.push("apprenti");
  if (["lycee", "sup"].includes(phase) || (phase === "college" && p.age >= 15)) out.push("etudes");
  if (p.retired) out.push("retraite");
  if (p.job && !p.retired) {
    const f = trackFamily(p.job.track);
    // chaque métier a son propre contexte, pour les choix écrits pour lui seul
    out.push("t:" + p.job.track);
    if (f) out.push(f);
    if (R.TRACKS[p.job.track] && R.TRACKS[p.job.track].illicit && !out.includes("ombre")) out.push("ombre");
  } else if (!p.retired && !out.includes("etudes") && p.age >= 16) out.push("chomage");
  if (p.assets && p.assets.some((a) => a.kind === "entreprise" && !a.partnerCompany)) out.push("patron");
  if (C.hasFlag(p, "mafia") || C.hasFlag(p, "parrain")) out.push("mafia");
  out.push("tous");
  return specialContexts(p).concat(out);
}

function mainContext(p) {
  // le contexte propre au métier ne compte pas ici, la famille du métier reste le contexte principal
  const c = contexts(p).filter((x) => x !== "tous" && !x.startsWith("t:"));
  return c[0] || "tous";
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Variation de la fiche de carrière
// Une réussite pèse plus qu'avant et un échec coûte plus cher. Les jauges montent et descendent plus vite, selon ce qui marche ou non.
const GAIN = 1.35, LOSS = 1.6;
function bump(p, d) {
  const S = state(p);
  ["skill", "net", "rep", "heat"].forEach((k) => {
    if (!d || !d[k]) return;
    let v = d[k];
    if (k === "heat") { if (v > 0) v *= 1 - require("./gifts").mod(p, "heat"); }
    else v = v > 0 ? v * GAIN : v * LOSS;
    S[k] = clamp(S[k] + v, 0, 100);
  });
  if (d && (d.skill || d.net || d.rep)) S.done++;
}

// Un parcours réussi se voit dans les compétences, le réseau et la réputation. Plus le poste est haut, plus ces valeurs ont un plancher élevé.
const FAME = ["sportpro", "cinema", "chanteur", "dj", "humour", "danse", "createur", "photo", "peintre"];
function lift(p, jump) {
  if (!p.job || p.prison) return;
  const T = R.TRACKS[p.job.track];
  if (!T || T.illicit || T.levels.length < 2) return;
  const f = clamp(p.job.level / (T.levels.length - 1), 0, 1);
  const S = state(p);
  if (jump) { S.skill = clamp(S.skill + 4, 0, 100); S.net = clamp(S.net + 3, 0, 100); S.rep = clamp(S.rep + 4, 0, 100); }
  const fame = FAME.includes(p.job.track);
  S.skill = Math.max(S.skill, Math.round(8 + 50 * f * f));
  S.net = Math.max(S.net, Math.round(8 + 40 * f * f));
  S.rep = Math.max(S.rep, Math.round(8 + 60 * f * f));
  const rf = Math.round((fame ? 48 : 44) + (fame ? 46 : 36) * f * f);
  if (p.stats.repute < rf) p.stats.repute = Math.min(100, jump ? Math.max(rf, p.stats.repute + 6) : p.stats.repute + (rf - p.stats.repute) * 0.5);
  else if (jump) p.stats.repute = Math.min(100, p.stats.repute + 4);
  if (fame && f >= 0.5 && p.stats.charme < 40 + 40 * f) p.stats.charme = Math.min(100, p.stats.charme + 3);
}

// Chaque année la fiche évolue toute seule, puis elle pèse sur la promotion
function tick(g, p, rep) {
  const S = state(p);
  const rng = g.rng;
  S.heat = Math.max(0, S.heat - (p.prison ? 14 : 6));
  S.net = Math.max(0, S.net - 1.5);
  S.rep = Math.max(0, S.rep - 0.7);
  if (p.retired) S.skill = Math.max(0, S.skill - 1);
  if (!p.job || p.prison) return;
  lift(p, false);
  const T = R.TRACKS[p.job.track];
  if (!T || T.illicit) return;
  // une vraie compétence fait progresser plus vite, même sans choix précis cette année
  p.job.perf = clamp(p.job.perf + S.skill / 45, 0, 100);
  const nl = p.job.level + 1;
  // un robot ambitieux arrivé au bout d'un petit métier va chercher plus haut ailleurs
  if (p.bot && p.age < 58) { const BR = require("./cerveau"), dr = BR.drive(g, p); if (dr > 0.15 && nl >= T.levels.length - 1 && BR.glam(p.job.track) < 1.9 && p.age - p.job.since >= 3 && rng() < 0.12 + 0.22 * dr) p.forced.push({ id: "sys:jobswitch" }); }
  if (nl >= T.levels.length || (T.gate && T.gate[nl] > p.school.edu)) return;
  const yrs = p.age - p.job.since;
  // compétence, réseau et réputation pèsent lourd, et une carrière bien huilée monte vraiment vite
  let ch = (S.skill - 20) / 300 + (p.job.perf - 62) / 480 + S.rep / 600 + (S.net - 15) / 900 + (p.stats.repute - 50) / 650;
  if (yrs < 2) ch *= 0.25;
  const GFT = require("./gifts"), amb = require("./cerveau").ambition(g, p); ch *= (1 + GFT.mod(p, "promo")) * amb;
  ch = clamp(ch, 0, 0.34 * Math.max(1, Math.min(1.45, 1 + GFT.mod(p, "promo") * 0.5 + (amb - 1) * 0.3)));
  if (rng() < ch) {
    const FX = require("./fx");
    const before = p.job.title;
    FX.applyFx(g, p, { promote: true, bonheur: 4, repute: 2 }, null);
    if (p.job.title !== before) {
      rep.lines.push("📈 Ton investissement professionnel paie. Tu passes de " + before.toLowerCase() + " à " + p.job.title.toLowerCase() + ".");
      p.journal.push({ age: p.age, text: "Promotion obtenue grâce à ton travail de fond. Tu deviens " + p.job.title.toLowerCase() + ".", ic: "📈", tag: "travail" });
    }
  }
}

module.exports = { lift, CONTEXTS, FAM, trackFamily, state, contexts, mainContext, bump, tick };
