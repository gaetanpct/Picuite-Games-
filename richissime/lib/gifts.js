// Dons de naissance. Douze dons, trois effets durables et un défaut chacun.
// Tous les textes évitent les deux-points.
// Un effet durable est une clé numérique lue partout par mod(p, clé).
//   salary   bonus de salaire en fraction
//   health   dérive annuelle de santé
//   happy    dérive annuelle de bonheur
//   repute   dérive annuelle de réputation
//   social   bonus de réussite des actions sociales
//   heat     part de chaleur policière évitée
//   expense  variation des dépenses de vie
//   intelKeep, charmeKeep, sportKeep   l'usure de l'âge ne touche pas cette stat
//   launder  remise sur les frais de blanchiment
//   luck     chance annuelle d'un petit coup de pouce
//   rank     montée plus rapide dans les organisations
//   promo    promotions plus fréquentes, en fraction
//   love     bonus direct sur les chances en amour et avec les proches
//   bond     part des ruptures évitées
//   safe     part des accidents mortels et des maladies évités
//   place    rendement en plus sur les placements, en fraction par an
const R_PERKS = {
  genie: { salary: 0.1, intelKeep: 1, promo: 0.3 },
  ange: { charmeKeep: 1, social: 0.14, repute: 0.5, love: 0.2, bond: 0.55 },
  athlete: { health: 0.9, sportKeep: 1, happy: 0.2, safe: 0.35 },
  etoile: { luck: 0.15, heat: 0.25, safe: 0.15 },
  heritier: { expense: -0.08, luck: 0.03, place: 0.008 },
  bagout: { social: 0.18, salary: 0.04, repute: 0.4, love: 0.1, bond: 0.2, promo: 0.2 },
  flair: { salary: 0.1, luck: 0.05, promo: 0.35, place: 0.02 },
  mains: { salary: 0.08, happy: 0.35, expense: -0.12 },
  oreille: { happy: 0.35, charmeKeep: 1, social: 0.08, love: 0.08, bond: 0.3 },
  chef: { salary: 0.08, rank: 1, repute: 0.5, promo: 0.75 },
  sixieme: { heat: 0.4, luck: 0.05, intelKeep: 1, safe: 0.3 },
  baron: { heat: 0.55, launder: 0.45, rank: 1 },
};

const GIFTS = {
  genie: { l: "Petit génie", ic: "🧠", adj: "brillant", short: "Tu apprends plus vite, tu réussis mieux tes études et tu montes plus vite en poste.", d: "Ton intelligence grimpe plus vite et ne retombe presque pas. Études, examens et choix de réflexion tournent plus souvent bien, promotions plus rapides et salaires plus hauts de 10 %. Défaut, un esprit qui tourne trop, ton bonheur baisse un peu chaque année et tu te blesses par distraction.", stats: { intel: 20 }, flaw: { happy: -0.35 } },
  ange: { l: "Gueule d'ange", ic: "✨", adj: "charmant", short: "On te dit oui plus souvent en amour, et on te quitte deux fois moins.", d: "Tes rendez-vous, tes déclarations et tes scènes d'amour réussissent bien plus souvent, tes couples cassent deux fois moins et ta réputation monte toute seule. Défaut, tu as des goûts de luxe, tes dépenses de vie montent de 5 %.", stats: { charme: 20, repute: 5 }, flaw: { expense: 0.05 } },
  athlete: { l: "Corps d'athlète", ic: "💪", adj: "robuste", short: "Sport et santé te réussissent, tu vieillis mieux et tu évites bien des accidents.", d: "Tes choix de sport et de santé tournent plus souvent bien, ton corps s'use lentement et un accident ou une maladie mortelle sur trois t'épargne. Défaut, tu démarres avec 5 points d'intelligence en moins et tu te blesses un peu plus.", stats: { sante: 15, sport: 10, intel: -5 }, flaw: { injury: 0.05 } },
  etoile: { l: "Né sous une bonne étoile", ic: "🍀", adj: "veinard", short: "La chance penche de ton côté partout, un peu à chaque fois.", d: "Tous tes choix risqués ont un peu plus de chances de bien finir, surtout au jeu. De petits gains tombent régulièrement et tu survis une fois à une mort certaine. Défaut, tu comptes sur la chance, tes salaires sont réduits de 3 %.", flags: ["ange_gardien"], flaw: { salary: -0.03 } },
  heritier: { l: "Héritier", ic: "🏦", adj: "privilégié", short: "8 000 € à 18 ans, un héritage plus tard, et l'argent te réussit mieux.", d: "Une tante riche te lègue 8 000 € à tes 18 ans, puis une part d'héritage vers 45 ans. Tes choix d'argent tournent un peu mieux et tes dépenses baissent de 8 %. Défaut, on te prête moins de mérite, ta réputation perd un peu chaque année.", flags: ["fiducie"], flaw: { repute: -0.15 } },
  bagout: { l: "Bagou d'or", ic: "🗣️", adj: "volubile", short: "Tu convaincs presque tout le monde, amis, rivaux, patrons et électeurs.", d: "Tes actions envers les autres joueurs et tes scènes avec tes proches réussissent bien plus souvent. Tu décroches aussi plus vite des promotions. Défaut, tu parles trop, ta prudence part avec 10 points en moins.", stats: { charme: 10 }, traits: { sociable: 15, prudent: -10 }, flags: ["bagout"], flaw: {} },
  flair: { l: "Flair des affaires", ic: "💼", adj: "flairé", short: "Tu sens l'argent, meilleures affaires, meilleurs placements, promotions plus rapides.", d: "Tes choix d'argent et de travail tournent plus souvent bien, tes placements rapportent plus et tu montes plus vite en poste, avec des salaires plus hauts de 10 %. Défaut, tu es obsédé par les chiffres, ton bonheur en souffre un peu.", traits: { sociable: -8 }, flaw: { happy: -0.2 } },
  mains: { l: "Mains d'or", ic: "🛠️", adj: "habile", short: "Les métiers manuels te sourient et ta vie coûte bien moins cher.", d: "Tes choix de métier manuel et de bricolage réussissent plus souvent, tes dépenses de vie baissent de 12 % et ton bonheur remonte tout seul. Défaut, ton charme perd 5 points au départ.", stats: { charme: -5, creatif: 0 }, traits: { creatif: 15 }, flaw: {} },
  oreille: { l: "Oreille absolue", ic: "🎼", adj: "mélomane", short: "Musique, scène et arts te réussissent, et tes couples tiennent mieux.", d: "Tes choix artistiques tournent bien plus souvent bien, ton bonheur est stable et tes couples cassent moins. Défaut, tu as un esprit rêveur, ta prudence part avec 10 points en moins.", traits: { creatif: 15, prudent: -10 }, flaw: {} },
  chef: { l: "Âme de chef", ic: "🎖️", adj: "meneur", short: "Tu montes en grade presque deux fois plus vite que les autres.", d: "Promotions presque deux fois plus fréquentes, choix de carrière qui tournent mieux et réputation qui grimpe. Défaut, tu es fier, ton bonheur baisse quand ta réputation chute.", traits: { courage: 10 }, flaw: {} },
  sixieme: { l: "Sixième sens", ic: "🔮", adj: "intuitif", short: "Tu sens les pièges venir, les gros malheurs te ratent souvent.", d: "Les pires issues, prison, ruine, accident, ont presque deux fois moins de chances de tomber sur toi, et la police te repère moins. Défaut, l'anxiété te ronge, ton bonheur baisse un peu chaque année.", traits: { prudent: 10 }, flaw: { happy: -0.25 } },
  baron: { l: "Âme de baron", ic: "🕴️", adj: "ambitieux", short: "Le milieu t'ouvre ses portes, tes coups passent et la police te cherche ailleurs.", d: "Dès 14 ans le milieu te connaît. Tes choix illégaux réussissent bien plus souvent, la police te repère deux fois moins et le blanchiment coûte presque moitié moins cher. Défaut lourd, l'honnêteté te pèse, ton bonheur baisse tant que tu vis dans la légalité.", stats: { repute: -5 }, traits: { courage: 15 }, flaw: { happy: -0.25, repute: -0.1 } },
};

// anciens identifiants vers les nouveaux
const OLD = { cerveau: "genie", charme: "ange", sante: "athlete", chance: "etoile", famille: "heritier", bagout: "bagout" };
const fix = (id) => (GIFTS[id] ? id : (OLD[id] || "genie"));

function mod(p, key) {
  if (!p || !p.gift) return 0;
  const g = GIFTS[fix(p.gift)];
  const a = (R_PERKS[fix(p.gift)] || {})[key] || 0;
  const b = (g.flaw || {})[key] || 0;
  return a + b;
}


// ---------- Pente de jeu ----------
// Le don oriente doucement les propositions de la vie, sans rien imposer.
// grp donne un facteur par famille de projets, ids un facteur pour quelques projets précis.
const PULL = {
  genie: { grp: { ecole: 1.4, etudes: 1.5, culture: 1.4, pro_etudes: 1.3, pro_bureau: 1.15 }, ids: [/club_sciences|olympiades|echecs|langue|formation|b_certif|revise/, 1.5] },
  ange: { grp: { amour: 1.4, social: 1.2, pro_scene: 1.2, carriere: 1.3 }, ids: [/mannequin|casting|gala|soiree_mondaine|rencontre/, 1.4] },
  athlete: { grp: { sport: 1.8, sante: 1.3, pro_sport: 1.7 }, ids: [/marathon|ultratrail|trek|ski|velo|club_sport|competition|tournoi/, 1.4] },
  etoile: { grp: { casino: 1.5, voyage: 1.25, loisir: 1.1 }, ids: [/loto|casino|opportunite|tombola|paris_match/, 1.4] },
  heritier: { grp: { loisir: 1.25, voyage: 1.35, argent: 1.1, social: 1.15 }, ids: [/immo_acheter|golf|gala|soiree_mondaine|voyage_luxe|mecenat/, 1.5] },
  bagout: { grp: { social: 1.5, amour: 1.3, carriere: 1.3, pro_scene: 1.1 }, ids: [/delegue|politique|pol_|election|standup|copains|asso/, 1.5] },
  flair: { grp: { argent: 1.5, pro_patron: 1.6, pro_libre: 1.3, travail: 1.2 }, ids: [/creer|opportunite|immo|levee|pa_/, 1.4] },
  mains: { grp: { pro_terrain: 1.7, loisir: 1.2 }, ids: [/jardin|cabane|lego|brocante|atelier|chantier|vide_grenier|^t_/, 1.5] },
  oreille: { grp: { arts: 1.8, culture: 1.3, pro_scene: 1.5 }, ids: [/musique|instrument|chorale|fanfare|concert|s_tournee|s_festival|cours_musique/, 1.7] },
  chef: { grp: { pro_bureau: 1.4, pro_patron: 1.4, travail: 1.3, parcours: 1.3, carriere: 1.2 }, ids: [/equipe|capitaine|pol_|esp_|prendre_la_tete|monter_en_grade|delegue/, 1.5] },
  sixieme: { grp: { lunaire: 1.4, calme: 1.3, culture: 1.1, sante: 1.1 }, ids: [/yeti|fantome|tresor|religion|ecrire_dieu|yoga/, 1.3] },
  baron: { grp: { louche: 1.9, pro_ombre: 1.9, pro_mafia: 1.7, casino: 1.3, argent: 1.1, prison: 1.2 }, ids: [/mafia|cartel|contrebande|magouille|baron_|blanch|recel|casse_bande|pari_clandestin/, 1.5] },
};
// facteur de poids pour un projet de la vie ou une option de carrière
function pull(p, pr) {
  if (!p || !p.gift || !pr) return 1;
  const t = PULL[fix(p.gift)]; if (!t) return 1;
  let m = (t.grp[pr.grp] || 1);
  if (t.ids && t.ids[0].test(pr.id || "")) m *= t.ids[1];
  return Math.min(2.4, m);
}
// vrai quand le don pousse vers cette proposition, pour afficher une petite pastille
function fits(p, pr) { return pull(p, pr) >= 1.35; }
const SOC_PULL = { baron: { coup_bas: 1.5, vendetta: 1.2, argent: 1.1 }, bagout: { social: 1.3, amitie: 1.3, coeur: 1.3 }, ange: { coeur: 1.3, couple: 1.25, fete: 1.15 }, etoile: { jeu: 1.3 }, flair: { argent: 1.4, travail: 1.2 }, athlete: { sport: 1.5 }, heritier: { fete: 1.3, voyage: 1.2 }, chef: { travail: 1.3, paix: 1.15 }, oreille: { fete: 1.3, delire: 1.15 }, genie: { ecole: 1.3, travail: 1.1 }, mains: { travail: 1.2, delire: 1.1 }, sixieme: { paix: 1.2, delire: 1.1 } };
function socPull(p, spec) { const t = p && p.gift && SOC_PULL[fix(p.gift)]; return (t && spec && t[spec.grp]) || 1; }
// scènes de vocation, 2 fois plus fréquentes quand elles collent au don
const VOC = {
  genie: /science|gamedev|hacker|astronaute|comptable/, ange: /mannequin|cinema|createur|mode|photo|animateur/,
  athlete: /foot|tennis|rugby|cyclisme|boxe|f1|ski|natation/, etoile: /casino|explorateur|astronaute|cinema/,
  heritier: /createur|mode|bijoutier/, bagout: /humour|animateur|cabaret|hotesse_air/, flair: /comptable|assistant_direction|bijoutier/,
  mains: /plombier|electricien|menuisier|boulanger|fleuriste|mecano|bijoutier|tatoueur|coiffeur|peintre|patisserie/,
  oreille: /chanteur|dj|danse|cabaret/, chef: /militaire|pompier|marin/, sixieme: /detective|voyante|marin|explorateur/, baron: /nuit|casino|hacker|cabaret/,
};
function sceneMult(p, e) {
  if (!p || !p.gift || !e || !e.id || e.id.indexOf("vocation_") !== 0) return 1;
  const re = VOC[fix(p.gift)];
  return re && re.test(e.id.slice(9)) ? 2 : 1;
}

function applyStart(p) {
  const G = GIFTS[fix(p.gift)];
  if (G.stats) Object.keys(G.stats).forEach((k) => { if (k in p.stats) p.stats[k] = Math.max(0, Math.min(100, p.stats[k] + G.stats[k])); });
  if (G.traits) Object.keys(G.traits).forEach((k) => { if (k in p.traits) p.traits[k] = Math.max(0, Math.min(100, p.traits[k] + G.traits[k])); });
  if (G.flags) G.flags.forEach((f) => { p.flags[f] = 1; });
  if (fix(p.gift) === "baron") p.flags.milieu_ouvert = 1;
  p.launderDiscount = Math.max(p.launderDiscount || 0, mod(p, "launder"));
}

// ---------- La main invisible ----------
// Dans le domaine du don, les bonnes issues pèsent plus lourd et les mauvaises moins, toute la vie. Rien ne l'annonce à l'écran, ça se sent.
// Les points de départ se perdent vite, pas ce penchant.
const DOM = {
  love: { fx: ["rel", "becomes", "amour", "charme"], grp: /^(amour|coeur|couple)$/ },
  people: { fx: ["repute", "sociable", "bonte", "pub"], grp: /^(social|famille|amitie|carriere|pro_scene|politique)$/ },
  mind: { fx: ["intel", "dipl", "school", "grade", "spe"], grp: /^(ecole|etudes|culture|pro_etudes|pro_bureau)$/ },
  body: { fx: ["sante", "sport"], grp: /^(sport|sante|pro_sport)$/ },
  money: { fx: ["argent", "dette", "placer", "sell"], grp: /^(argent|pro_patron|pro_libre)$/ },
  work: { fx: ["promote", "demote", "fire", "job", "pro"], grp: /^(travail|emploi|carriere|parcours|pro_)/ },
  hands: { fx: ["creatif"], grp: /^(pro_terrain|loisir)$/ },
  arts: { fx: ["creatif"], grp: /^(arts|pro_scene)$/ },
  dark: { fx: ["sale", "prison", "record"], grp: /^(louche|pro_ombre|pro_mafia|prison)$/ },
  play: { fx: [], grp: /^casino$/ },
};
// domaine vers [poids des bonnes issues, poids des mauvaises]
const TILT = {
  genie: { mind: [1.7, 0.5], work: [1.2, 0.85] }, ange: { love: [1.9, 0.45], people: [1.35, 0.7] }, athlete: { body: [1.7, 0.5] }, etoile: { all: [1.22, 0.8], play: [1.45, 0.75] },
  heritier: { money: [1.3, 0.75] }, bagout: { people: [1.7, 0.5], love: [1.35, 0.7], work: [1.15, 0.9] }, flair: { money: [1.65, 0.55], work: [1.3, 0.75] }, mains: { hands: [1.75, 0.5], work: [1.15, 0.85] },
  oreille: { arts: [1.85, 0.45], love: [1.2, 0.8] }, chef: { work: [1.6, 0.55], people: [1.25, 0.8] }, sixieme: { grave: [1, 0.52] }, baron: { dark: [1.75, 0.45] },
};
function tilt(g, p, outs, ws, x, pr) {
  const t = p && p.gift && TILT[fix(p.gift)]; if (!t || !outs || outs.length < 2) return ws;
  const EXP = require("./experience"); let tones; try { tones = outs.map((o) => EXP.tone(o, p, x, g)); } catch (e) { return ws; }
  if (!tones.some((v) => v > 0) && !tones.some((v) => v < 0)) return ws; if (Math.min(...tones) === Math.max(...tones)) return ws;
  let good = 1, bad = 1; const grp = (pr && pr.grp) || "";
  for (const k of Object.keys(t)) {
    if (k === "all") { good = Math.max(good, t[k][0]); bad = Math.min(bad, t[k][1]); continue; }
    if (k === "grave") continue; const d = DOM[k]; if (!d) continue;
    const hit = (grp && d.grp.test(grp)) || (k === "dark" && pr && pr.ill) || outs.some((o) => o.fx && d.fx.some((f) => o.fx[f] !== undefined)); if (!hit) continue;
    good = Math.max(good, t[k][0]); bad = Math.min(bad, t[k][1]);
  }
  return ws.map((w, i) => { let m = tones[i] > 0 ? good : tones[i] < 0 ? bad : 1; if (t.grave && tones[i] < 0 && outs[i].fx) { const f = outs[i].fx; if (f.prison || f.mort || f.die || f.fire || f.record || (typeof f.sante === "number" && f.sante <= -8) || (typeof f.argent === "number" && f.argent < -5000)) m = t.grave[1]; } return w * m; });
}
// les qualités liées au don montent plus vite et redescendent moins
const GAIN = { genie: { intel: [1.4, 0.45] }, ange: { charme: [1.4, 0.45], repute: [1.15, 0.85] }, athlete: { sante: [1.3, 0.7], sport: [1.4, 0.45] }, bagout: { charme: [1.2, 0.7], repute: [1.25, 0.75] }, oreille: { bonheur: [1.2, 0.75] }, mains: { bonheur: [1.15, 0.8] }, chef: { repute: [1.4, 0.7] }, sixieme: { intel: [1.1, 0.7] } };
function gain(p, k, v) { const t = p && p.gift && GAIN[fix(p.gift)]; const m = t && t[k]; return m ? v * (v > 0 ? m[0] : m[1]) : v; }
// ce que les autres ressentent face à quelqu'un, le charme et le don
function charm(p) { return p.stats.charme; }

// effets annuels. Appelé chaque année vécue par chaque joueur vivant.
function yearly(g, p, rep) {
  const C = require("./core");
  const id = fix(p.gift), rng = g.rng;
  const add = (k, v) => { p.stats[k] = Math.max(0, Math.min(100, p.stats[k] + v)); };
  if (mod(p, "repute")) add("repute", mod(p, "repute"));
  if (id === "heritier") {
    if (p.age === 18 && p.flags.fiducie && !p.mem.fiducieVerse) { p.mem.fiducieVerse = 1; p.cash += 8000; rep.income += 8000; rep.lines.push("🏦 Ta tante riche te verse 8 000 € pour tes 18 ans."); }
    if (p.age >= 45 && !p.mem.heritageVerse) { p.mem.heritageVerse = 1; const s = Math.round(25000 + rng() * 60000); p.cash += s; rep.income += s; rep.lines.push("🏦 Un héritage de famille te rapporte " + C.fmt(s) + "."); }
  }
  if (id === "athlete" && rng() < 0.05 && !p.prison) { add("sante", -6); rep.lines.push("🤕 Une blessure te cloue au lit quelques semaines."); }
  if (id === "genie" && rng() < 0.04) { add("sante", -3); rep.lines.push("🤯 Tu t'es cogné dans une porte en réfléchissant."); }
  if (mod(p, "luck") > 0 && !p.prison && rng() < mod(p, "luck")) {
    const gain = Math.round(300 + rng() * 2200 * (1 + Math.max(0, (p.lastNetSalary || 0)) / 40000));
    p.cash += gain; rep.income += gain;
    rep.lines.push("🍀 Un petit coup de chance, tu gagnes " + C.fmt(gain) + " sans trop savoir comment.");
  }
  if (id === "baron" && p.age >= 18 && !C.hasFlag(p, "mafia") && !C.hasFlag(p, "parrain")) {
    add("bonheur", -1);
  }
  if (id === "chef" && p.stats.repute < 35) add("bonheur", -1);
  if (id === "flair" && p.age >= 18 && rng() < 0.05) { const g2 = Math.round(1000 + (p.lastNetSalary || 20000) * 0.2); p.cash += g2; rep.income += g2; rep.lines.push("💼 Tu repères une bonne affaire et empoches " + C.fmt(g2) + "."); }
}

module.exports = { tilt, gain, charm, TILT, GIFTS, OLD, fix, mod, applyStart, yearly, R_PERKS, pull, fits, sceneMult, socPull };
