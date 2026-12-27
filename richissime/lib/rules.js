// ============================================================
// RICHISSIME DESTINY — Constantes du jeu
// ============================================================
const STATS = {
  sante: { l: "Santé", ic: "❤️" },
  bonheur: { l: "Bonheur", ic: "😊" },
  intel: { l: "Intelligence", ic: "🧠" },
  charme: { l: "Charme", ic: "✨" },
  sport: { l: "Forme", ic: "💪" },
  repute: { l: "Réputation", ic: "📣" },
};
const TRAITS = {
  courage: { l: "Courage", ic: "🦁" },
  bonte: { l: "Bonté", ic: "💗" },
  ambition: { l: "Ambition", ic: "🚀" },
  sociable: { l: "Sociabilité", ic: "🎉" },
  honnete: { l: "Honnêteté", ic: "⚖️" },
  creatif: { l: "Créativité", ic: "🎨" },
  prudent: { l: "Prudence", ic: "🛡️" },
};

// Dons de naissance, définis dans gifts.js
const GIFTS = require("./gifts").GIFTS;

// Tranches d'âge
function stageOf(age) {
  if (age < 12) return "enfance";
  if (age < 18) return "ado";
  if (age < 30) return "jeune";
  if (age < 60) return "adulte";
  return "senior";
}
const STAGE_LABEL = { enfance: "Enfance", ado: "Adolescence", jeune: "Jeunesse", adulte: "Âge adulte", senior: "Sagesse" };

// Niveaux de vie, choisis librement. Les dépenses se calculent ainsi
// dépenses = 14 500 x needs + comfort x confort(revenu net propre), plus wealth x fortune propre au dessus de 200 000.
// Les facteurs sont réglables ici. short est la ligne toujours visible, d est le détail caché derrière un bouton.
const LIFESTYLES = {
  normal: { l: "Normal", ic: "🏠", cost: 1, needs: 1, comfort: 1, wealth: 0, bonheur: 0, short: "", d: "" },
};
// Part du revenu net propre qui devient du confort, par tranche (taux marginaux). Réglable.
const COMFORT_BRACKETS = [[22000, 80000, 0.55], [80000, 300000, 0.35], [300000, 2000000, 0.18], [2000000, 1e12, 0.06]];
function comfortOf(income) {
  let t = 0;
  COMFORT_BRACKETS.forEach(([lo, hi, r]) => { t += Math.max(0, Math.min(income, hi) - lo) * r; });
  return t;
}

// Diplômes. rank = niveau d'études.
const DIPLOMAS = {
  aucun: { rank: 0, l: "Aucun diplôme" },
  brevet: { rank: 1, l: "Brevet" },
  bacpro: { rank: 2, l: "Bac pro ou CAP" },
  bac: { rank: 3, l: "Baccalauréat" },
  licence: { rank: 4, l: "Licence ou BTS" },
  master: { rank: 5, l: "Master" },
  doctorat: { rank: 6, l: "Doctorat" },
};

// Métiers. levels = [titre, salaire annuel net]
const TRACKS = {
  resto: { l: "Restauration", ic: "🍳", edu: 0, age: 16, stat: "creatif", stress: 2, levels: [["Plongeur", 16000], ["Serveur", 19500], ["Cuisinier", 25000], ["Chef de cuisine", 38000], ["Chef étoilé", 85000]] },
  commerce: { l: "Commerce", ic: "🛍️", edu: 0, age: 16, stat: "charme", stress: 1, levels: [["Vendeur", 18000], ["Chef de rayon", 25500], ["Directeur de magasin", 44000], ["Directeur régional", 72000], ["Roi du rayon surgelés", 120000]] },
  btp: { l: "Bâtiment", ic: "🧱", edu: 0, age: 16, stat: "sport", stress: 2, danger: 1, levels: [["Apprenti maçon", 15500], ["Ouvrier qualifié", 23000], ["Chef de chantier", 36000], ["Entrepreneur du bâtiment", 72000], ["Magnat du béton", 140000]] },
  sante: { l: "Santé", ic: "🩺", edu: 2, age: 18, stat: "intel", stress: 3, levels: [["Aide-soignant", 22000], ["Infirmier", 31000], ["Médecin", 72000], ["Chirurgien", 145000], ["Professeur de médecine", 195000]], gate: [2, 4, 5, 5, 5] },
  droit: { l: "Droit", ic: "⚖️", edu: 4, age: 22, stat: "charme", stress: 2, levels: [["Clerc de notaire", 27000], ["Avocat junior", 42000], ["Avocat", 70000], ["Associé du cabinet", 130000], ["Star du barreau", 260000]], gate: [4, 5, 5, 5, 5] },
  tech: { l: "Informatique", ic: "💻", edu: 2, age: 18, stat: "intel", stress: 2, levels: [["Technicien", 25000], ["Développeur", 40000], ["Lead développeur", 62000], ["Directeur technique", 115000], ["Licorne de la tech", 320000]], gate: [2, 4, 4, 5, 5] },
  finance: { l: "Finance", ic: "📈", edu: 4, age: 22, stat: "intel", stress: 3, levels: [["Assistant financier", 32000], ["Trader", 65000], ["Gérant de fonds", 115000], ["Directeur financier", 210000], ["Golden boy", 480000]], gate: [4, 5, 5, 5, 5] },
  enseignement: { l: "Enseignement", ic: "🍎", edu: 3, age: 20, stat: "charme", stress: 2, levels: [["Surveillant", 18500], ["Instituteur", 29000], ["Professeur", 39000], ["Directeur d'école", 54000], ["Inspecteur d'académie", 68000]], gate: [3, 4, 4, 5, 5] },
  arts: { l: "Arts et spectacle", ic: "🎭", edu: 0, age: 16, stat: "creatif", stress: 2, variable: 0.7, levels: [["Artiste de rue", 9000], ["Musicien de bar", 15000], ["Comédien", 24000], ["Auteur reconnu", 52000], ["Star internationale", 280000]] },
  sportpro: { l: "Sport professionnel", ic: "🏅", edu: 0, age: 16, stat: "sport", stress: 2, danger: 1, maxAge: 40, levels: [["Sportif amateur", 11000], ["Pro de deuxième division", 42000], ["Pro de première division", 125000], ["Vedette nationale", 520000], ["Légende vivante", 1200000]], minStat: ["sport", 60] },
  politique: { l: "Politique", ic: "🏛️", edu: 3, age: 21, stat: "charme", stress: 3, levels: [["Militant", 12000], ["Conseiller municipal", 29000], ["Maire", 48000], ["Député", 95000], ["Ministre", 170000], ["Président de la République", 320000]], gate: [3, 4, 4, 5, 5, 5] },
  ordre: { l: "Sécurité", ic: "🚓", edu: 1, age: 18, stat: "courage", stress: 3, danger: 2, levels: [["Recrue", 21000], ["Gendarme", 28500], ["Officier", 43000], ["Commissaire", 66000], ["Général", 105000]] },
  science: { l: "Recherche", ic: "🔬", edu: 5, age: 24, stat: "intel", stress: 2, levels: [["Doctorant", 19000], ["Chercheur", 40000], ["Directeur de recherche", 68000], ["Académicien", 105000], ["Prix Nobel de la tarte", 160000]], gate: [5, 6, 6, 6, 6] },
  libre: { l: "Indépendant", ic: "🧰", edu: 0, age: 18, stat: "ambition", stress: 3, variable: 1.1, levels: [["Auto-entrepreneur", 13000], ["Freelance", 31000], ["Patron de PME", 74000], ["Grand patron", 190000], ["Magnat", 520000]] },
  transport: { l: "Transport", ic: "🚚", edu: 0, age: 18, stat: "sport", stress: 2, danger: 1, levels: [["Livreur", 19500], ["Chauffeur routier", 25500], ["Pilote de ligne", 90000], ["Commandant de bord", 140000]], gate: [0, 0, 4, 4] },
  media: { l: "Médias", ic: "🎤", edu: 0, age: 17, stat: "charme", stress: 2, variable: 0.5, levels: [["Stagiaire", 8000], ["Chroniqueur", 25000], ["Animateur télé", 62000], ["Star de la télé-réalité", 180000], ["Roi des plateaux", 420000]] },
  agri: { l: "Agriculture", ic: "🌾", edu: 0, age: 16, stat: "sport", stress: 2, danger: 1, levels: [["Ouvrier agricole", 17000], ["Exploitant", 28000], ["Viticulteur", 48000], ["Grand domaine", 98000]] },
  cirque: { l: "Cirque et magie", ic: "🎪", edu: 0, age: 16, stat: "creatif", stress: 1, variable: 0.6, levels: [["Clown", 14000], ["Jongleur", 19000], ["Funambule", 30000], ["Directeur de cirque", 60000], ["Magicien légendaire", 170000]] },
  public: { l: "Fonction publique", ic: "🏢", edu: 2, age: 18, stat: "intel", stress: 1, levels: [["Guichetier", 24500], ["Chef de bureau", 36500], ["Directeur de service", 60000], ["Préfet", 92000]], gate: [2, 3, 4, 5] },
  hotel: { l: "Tourisme et hôtellerie", ic: "🏨", edu: 0, age: 17, stat: "charme", stress: 2, levels: [["Réceptionniste", 20000], ["Guide", 24500], ["Directeur d'hôtel", 52000], ["Hôtelier de luxe", 110000]] },
  immo: { l: "Immobilier", ic: "🏘️", edu: 2, age: 20, stat: "charme", stress: 2, variable: 0.6, levels: [["Agent immobilier", 27000], ["Négociateur star", 52000], ["Directeur d'agence", 85000], ["Promoteur", 230000]], gate: [2, 2, 4, 4] },
  ingenierie: { l: "Ingénierie", ic: "⚙️", edu: 4, age: 22, stat: "intel", stress: 2, levels: [["Technicien", 29000], ["Ingénieur", 44000], ["Chef de projet", 68000], ["Directeur technique", 105000], ["Inventeur célèbre", 190000]], gate: [4, 5, 5, 5, 5] },
  presse: { l: "Journalisme", ic: "📰", edu: 3, age: 20, stat: "intel", stress: 2, levels: [["Pigiste", 14500], ["Journaliste", 30000], ["Rédacteur en chef", 56000], ["Patron de presse", 105000]], gate: [3, 4, 4, 5] },
  crime: { l: "Milieu", ic: "🕶️", edu: 0, age: 16, stat: "courage", stress: 3, danger: 2, illicit: true, mature: true, variable: 1.0, levels: [["Pickpocket", 10000], ["Cambrioleur", 32000], ["Escroc", 62000], ["Chef de gang", 160000], ["Parrain", 520000]] },
};

Object.assign(TRACKS, require("./tracks_extra"));
Object.assign(TRACKS, require("./tracks_more"));
Object.assign(TRACKS, require("./tracks_exceptionnelles")); // carrières d'exception, puis métiers d'entrée des voies
// Équilibre des carrières. Les métiers savants (médecin, ingénieur, financier, avocat) rapportent plus haut dans l'échelle,
// et certains reçoivent des primes ou des honoraires variables, pour qu'ils bâtissent une belle fortune sans coup de chance.
{
  const MUL = [1, 1, 1.2, 1.4, 1.6];
  const BONUS = { sante: 0.15, tech: 0.3, finance: 0.45, science: 0.1, ingenierie: 0.12, veto: 0.12, pharmacien: 0.1, dentiste: 0.15, consultant: 0.3, actuaire: 0.15, droit: 0.3 };
  Object.keys(BONUS).concat(["astronaute", "controleur_aerien", "urbaniste", "comptable"]).forEach((k) => {
    const T = TRACKS[k]; if (!T || T.illicit) return;
    T.levels = T.levels.map((lv, i) => [lv[0], Math.round(lv[1] * (MUL[Math.min(i, MUL.length - 1)] || 1) / 500) * 500].concat(lv.slice(2)));
    if (BONUS[k] && !T.variable) T.variable = BONUS[k];
  });
}
// métiers de passion, acceptés même quand on n'a pas besoin d'argent
["peintre", "photo", "artisan", "paysagiste", "biblio", "clerge", "explorateur", "patisserie", "cirque", "danse", "humour", "chanteur", "dj", "cinema", "tatoueur", "gamedev", "createur", "arts", "mode", "archi", "veto", "voyante", "detective", "coiffeur", "enseignement"].forEach((k) => { if (TRACKS[k]) TRACKS[k].passion = true; });

// Actifs achetables. g = rendement moyen, v = volatilité (écart-type) annuels.
const ASSET_KINDS = {
  // ---- placements libres (menu Finance). risk va de 0 (aucun risque) à 5 (tout ou rien) ----
  livret: { l: "Livret d'épargne", ic: "🐖", g: 0.02, v: 0.0, liquid: true, risk: 0, d: "Aucun risque, mais ça rapporte à peine plus que l'inflation." },
  obligations: { l: "Obligations d'État", ic: "📜", g: 0.0374, v: 0.025, liquid: true, risk: 1, d: "Presque sans risque, un peu mieux que le livret." },
  or: { l: "Or et bijoux", ic: "🥇", g: 0.0399, v: 0.1, liquid: true, risk: 2, d: "Valeur refuge. Il brille, il bouge peu." },
  pierre: { l: "Pierre-papier (immobilier de bureaux)", ic: "🏢", g: 0.0537, v: 0.06, liquid: true, risk: 2, d: "Des loyers sans se salir les mains, avec de petites crises de temps en temps." },
  etf: { l: "Indice mondial", ic: "🌍", g: 0.0829, v: 0.12, liquid: true, risk: 2, d: "Tout le marché dans un seul panier. Solide sur la durée." },
  actions: { l: "Actions", ic: "📊", g: 0.0936, v: 0.22, liquid: true, risk: 3, floor: -0.5, d: "Des entreprises triées sur le volet, avec des années folles et des années moches." },
  matieres: { l: "Matières premières", ic: "🛢️", g: 0.0831, v: 0.3, liquid: true, risk: 3, floor: -0.6, d: "Pétrole, blé, cuivre. Ça monte, ça plonge, ça surprend." },
  crypto: { l: "Cryptos", ic: "🪙", g: 0.0237, v: 0.75, liquid: true, risk: 4, jackpot: [0.015, 5], floor: -0.92, d: "Des montagnes russes. Certaines années tu perds presque tout, et de temps en temps ta position est multipliée par cinq ou plus." },
  startup: { l: "Start-ups (capital-risque)", ic: "🦄", g: -0.0327, v: 0.06, liquid: false, risk: 5, jackpot: [0.03, 9], crash: [0.3, 0.55], floor: -0.9, d: "La plupart des années sont perdantes, mais une fois sur trente la part est multipliée par neuf." },
  levier: { l: "Produits à effet de levier", ic: "🎲", g: -0.0983, v: 0.9, liquid: true, risk: 5, jackpot: [0.045, 3.5], floor: -0.9, d: "Le casino en costume. Un coup de génie rapporte beaucoup, un mauvais coup te rase." },
  // ---- biens et objets ----
  immo: { l: "Immobilier", ic: "🏠", g: 0.03, v: 0.06, liquid: false, risk: 2 },
  voiture: { l: "Voiture", ic: "🚗", g: -0.12, v: 0.03, liquid: false, risk: 0 },
  entreprise: { l: "Entreprise", ic: "🏭", g: 0.04, v: 0.4, liquid: false, risk: 4 },
  art: { l: "Œuvre d'art", ic: "🖼️", g: 0.03, v: 0.28, liquid: false, risk: 3 },
  venture: { l: "Placement concret", ic: "🏪", g: 0.0, v: 0.0, liquid: false, risk: 3 },
  loufoque: { l: "Trésor farfelu", ic: "🦄", g: 0.0, v: 0.2, liquid: false, risk: 3 },
};
// Ce que le joueur voit vraiment. Gain moyen par an, part d'années perdantes, pire et meilleur cas d'une année sur dix.
// Calculé une seule fois avec un hasard fixe, avec la même logique que l'année de jeu (krachs compris).
// Impôt sur les plus-values, retiré chaque année sur les gains des placements financiers (sauf le livret). Les pertes ne sont pas remboursées.
const GAIN_TAX = 0.30;
const GAIN_TAXED = new Set(["obligations", "or", "pierre", "etf", "actions", "matieres", "crypto", "startup", "levier"]);
// Une année de gain imposable. Les pertes passées s'imputent d'abord sur les gains suivants. r est le rendement brut de l'année, c la perte reportée en part de la valeur.
function taxStep(r, c) {
  if (r <= 0) { const v1 = 1 + r; return { r, c: v1 > 0.01 ? Math.min(2, (c + (-r)) / v1) : 0 }; }
  const use = Math.min(r, c), net = r - GAIN_TAX * (r - use);
  return { r: net, c: Math.max(0, (c - use) / (1 + net)) };
}
const MKT_BETA = { etf: 1, actions: 1.3, matieres: 0.6, crypto: 1.8, levier: 2, startup: 0.5, pierre: 0.25 };
let _RS = null;
function returnStats() {
  if (_RS) return _RS;
  let seed = 123456789; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const gs = () => { let t = 0; for (let i = 0; i < 6; i++) t += rnd(); return (t - 3) / Math.sqrt(0.5); };
  _RS = {};
  INVEST_KINDS.forEach((k) => {
    const K = ASSET_KINDS[k]; const N = 20000; const xs = []; let carry = 0;
    for (let i = 0; i < N; i++) {
      let mk = rnd() < 0.05 ? -(0.22 + rnd() * 0.25) : 0; if (rnd() < 0.015) mk = -(0.38 + rnd() * 0.27);
      let r = K.g + K.v * gs(); if (MKT_BETA[k]) r += mk * MKT_BETA[k];
      if (K.jackpot && rnd() < K.jackpot[0]) r = K.jackpot[1] * (rnd() < 0.12 ? 4 : 1) - 1; else if (K.crash && rnd() < K.crash[0]) r = -K.crash[1];
      if (K.floor !== undefined) r = Math.max(K.floor, r);
      if (GAIN_TAXED.has(k)) { const t = taxStep(r, carry); r = t.r; carry = t.c; }
      xs.push(r);
    }
    xs.sort((a, b) => a - b);
    _RS[k] = { mean: xs.reduce((a, b) => a + b, 0) / N, loss: xs.filter((x) => x < -0.0005).length / N, worst: xs[Math.floor(N * 0.1)], best: xs[Math.floor(N * 0.9)] };
  });
  return _RS;
}

// Placements disponibles dans le menu Finance (investissement libre), du plus sûr au plus risqué
const INVEST_KINDS = ["livret", "obligations", "or", "pierre", "etf", "actions", "matieres", "crypto", "startup", "levier"];

// Risque de mort naturelle par an, selon l'âge (avant modificateurs)
const MORTALITY = [[0, 0.0002], [15, 0.0006], [25, 0.0009], [40, 0.0025], [50, 0.007], [60, 0.017], [70, 0.042], [80, 0.105], [90, 0.25], [100, 0.42], [108, 0.6]];
function baseMortality(age) {
  for (let i = 0; i < MORTALITY.length - 1; i++) {
    const [a, m] = MORTALITY[i], [b, n] = MORTALITY[i + 1];
    if (age >= a && age < b) return Math.exp(Math.log(m) + (Math.log(n) - Math.log(m)) * (age - a) / (b - a));
  }
  return MORTALITY[MORTALITY.length - 1][1];
}

const TIMERS = { none: 0, fast: 25, normal: 45, slow: 90 };

module.exports = {
  STATS, TRAITS, GIFTS, stageOf, STAGE_LABEL, LIFESTYLES, COMFORT_BRACKETS, comfortOf, DIPLOMAS, TRACKS, ASSET_KINDS, INVEST_KINDS, GAIN_TAX, GAIN_TAXED, taxStep, returnStats, baseMortality, TIMERS,
  // les choix de vie vivent dans life.js (chargé à la demande pour éviter un cycle de dépendances)
  get PROJECTS() { return require("./life").LIST; },
};
