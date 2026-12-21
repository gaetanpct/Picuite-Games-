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
const R_PERKS = {
  genie: { salary: 0.06, intelKeep: 1, luck: 0 },
  ange: { charmeKeep: 1, social: 0.04, repute: 0.3 },
  athlete: { health: 0.5, sportKeep: 1, happy: 0.1 },
  etoile: { luck: 0.09, heat: 0.15 },
  heritier: { expense: -0.05, luck: 0.03 },
  bagout: { social: 0.07, salary: 0.03, repute: 0.1 },
  flair: { salary: 0.08, luck: 0.04 },
  mains: { salary: 0.04, happy: 0.25, expense: -0.04 },
  oreille: { happy: 0.2, charmeKeep: 1, social: 0.03 },
  chef: { salary: 0.05, rank: 1, repute: 0.2 },
  sixieme: { heat: 0.2, luck: 0.05, intelKeep: 1 },
  baron: { heat: 0.4, launder: 0.35, rank: 1 },
};

const GIFTS = {
  genie: { l: "Petit génie", ic: "🧠", adj: "brillant", short: "+20 Intelligence, salaires plus hauts, l'esprit reste vif toute la vie.", d: "Départ avec +20 Intelligence. Ensuite, +6 % sur tous tes salaires et l'âge n'abîme jamais ton intelligence. Défaut, un esprit qui tourne trop, ton bonheur baisse un peu chaque année et tu te blesses plus souvent par distraction.", stats: { intel: 20 }, flaw: { happy: -0.35 } },
  ange: { l: "Gueule d'ange", ic: "✨", adj: "charmant", short: "+20 Charme, réputation qui monte, le charme ne se fane pas.", d: "Départ avec +20 Charme et +5 Réputation. Ensuite, ta réputation gagne un peu chaque année, tes actions sociales réussissent plus souvent et le charme ne s'use pas avec l'âge. Défaut, tu as des goûts de luxe, tes dépenses de vie montent de 5 %.", stats: { charme: 20, repute: 5 }, flaw: { expense: 0.05 } },
  athlete: { l: "Corps d'athlète", ic: "💪", adj: "robuste", short: "+15 Santé, +10 Forme, vieillit mieux et vit plus longtemps.", d: "Départ avec +15 Santé et +10 Forme. Ensuite, ton corps vieillit plus lentement, ta forme ne s'use pas et tu es un peu plus heureux. Défaut, les études te coûtent, tu démarres avec 5 points d'intelligence en moins et tu te blesses un peu plus.", stats: { sante: 15, sport: 10, intel: -5 }, flaw: { injury: 0.05 } },
  etoile: { l: "Né sous une bonne étoile", ic: "🍀", adj: "veinard", short: "Survit à une mort certaine, petits coups de chance, la police te rate.", d: "Tu survis une fois à une mort certaine. Ensuite, des coups de pouce arrivent régulièrement et la police te repère moins. Défaut, tu comptes sur la chance, tes salaires sont réduits de 3 %.", flags: ["ange_gardien"], flaw: { salary: -0.03 } },
  heritier: { l: "Héritier", ic: "🏦", adj: "privilégié", short: "8 000 € à 18 ans, un héritage plus tard, une vie moins chère.", d: "Une tante riche te lègue 8 000 € à tes 18 ans, puis une part d'héritage vers 45 ans. Tes dépenses de vie baissent de 5 %. Défaut, on te prête moins de mérite, ta réputation perd un peu chaque année tant que tu n'as rien prouvé.", flags: ["fiducie"], flaw: { repute: -0.15 } },
  bagout: { l: "Bagou d'or", ic: "🗣️", adj: "volubile", short: "+10 Charme, +15 Sociabilité, tes actions envers les autres réussissent plus souvent.", d: "Départ avec +10 Charme et +15 Sociabilité. Ensuite, tes actions envers les autres joueurs réussissent plus souvent, tes salaires montent de 3 % et ta réputation progresse. Défaut, tu parles trop, la jauge de prudence part avec 10 points en moins.", stats: { charme: 10 }, traits: { sociable: 15, prudent: -10 }, flags: ["bagout"], flaw: {} },
  flair: { l: "Flair des affaires", ic: "💼", adj: "flairé", short: "Salaires plus hauts de 8 %, bonnes occasions plus fréquentes.", d: "Tu sens l'argent. Salaires plus hauts de 8 %, et de bonnes occasions de placement arrivent plus souvent. Défaut, tu es obsédé par les chiffres, ton bonheur et ta sociabilité en souffrent un peu.", traits: { sociable: -8 }, flaw: { happy: -0.2 } },
  mains: { l: "Mains d'or", ic: "🛠️", adj: "habile", short: "Bricole tout, dépense moins, plus heureux au quotidien.", d: "Tu répares, construis et inventes. Dépenses de vie réduites de 4 %, salaires plus hauts de 4 % et un bonheur qui remonte tout seul. Défaut, tu es pudique avec l'argent, ton charme perd 5 points au départ.", stats: { charme: -5, creatif: 0 }, traits: { creatif: 15 }, flaw: {} },
  oreille: { l: "Oreille absolue", ic: "🎼", adj: "mélomane", short: "Don pour la musique, bonheur plus stable, le charme ne s'use pas.", d: "Tu entends tout, les notes comme les gens. Bonheur plus stable, charme qui ne s'use pas avec l'âge, tes actions sociales réussissent un peu plus. Défaut, tu as un esprit rêveur, ta prudence part avec 10 points en moins.", traits: { creatif: 15, prudent: -10 }, flaw: {} },
  chef: { l: "Âme de chef", ic: "🎖️", adj: "meneur", short: "Monte plus vite en grade, réputation en hausse, +5 % de salaire.", d: "Les autres te suivent. Tu montes plus vite en grade dans les carrières et les organisations, ta réputation progresse et tes salaires gagnent 5 %. Défaut, tu es fier, ton bonheur baisse quand ta réputation chute.", traits: { courage: 10 }, flaw: {} },
  sixieme: { l: "Sixième sens", ic: "🔮", adj: "intuitif", short: "Sent le danger, la police te rate plus souvent, l'esprit reste vif.", d: "Tu sens les pièges avant qu'ils se referment. La police te repère moins, des coups de chance arrivent et ton intelligence ne s'use pas. Défaut, l'anxiété te ronge, ton bonheur baisse un peu chaque année.", traits: { prudent: 10 }, flaw: { happy: -0.25 } },
  baron: { l: "Âme de baron", ic: "🕴️", adj: "ambitieux", short: "Fait pour le milieu, mais la route est risquée et la chute se paie cher.", d: "Le milieu t'ouvre ses portes dès 14 ans, tes premiers coups rapportent plus, la police met du temps à te voir et le blanchiment coûte 35 % moins cher. Défaut très lourd, l'honnêteté te pèse, ton bonheur baisse chaque année tant que tu vis dans la légalité et ta réputation reste fragile. Une vie honnête reste possible.", stats: { repute: -5 }, traits: { courage: 15 }, flaw: { happy: -0.25, repute: -0.1 } },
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

module.exports = { GIFTS, OLD, fix, mod, applyStart, yearly, R_PERKS, pull, fits, sceneMult, socPull };
