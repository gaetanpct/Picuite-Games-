// ============================================================
// RICHISSIME DESTINY — Placements concrets
// Commerces et franchises, terres, vignobles et forêts, collections, clubs de sport réels,
// mines et pétrole financés à crédit, prêts au noir, et la faillite personnelle quand tout s'effondre.
// Chaque placement est un bien du joueur (kind "venture") avec sa fiche.
// Tous les textes évitent les deux-points.
// ============================================================
const R = require("./rules");
const C = require("./core");

const gauss = (rng) => { let s = 0; for (let i = 0; i < 6; i++) s += rng(); return (s - 3) / Math.sqrt(0.5); };
const pickOf = (rng, a) => a[Math.floor(rng() * a.length)];
const roundTo = (v) => { const u = v >= 1e7 ? 1e6 : v >= 1e6 ? 1e5 : v >= 1e5 ? 5e3 : v >= 2e4 ? 1e3 : 500; return Math.round(v / u) * u; };

// ---- catalogue. cost = fourchette d'achat, m = marge moyenne annuelle sur la valeur, v = volatilité, risk = risque de gros pépin par an
const SHOPS = [
  // palier 1, petits commerces
  { id: "boulangerie", l: "une boulangerie Paul", ic: "🥖", tier: 1, cost: [40000, 90000], m: 0.11, v: 0.12, risk: 0.04 },
  { id: "tabac", l: "un bar-tabac PMU", ic: "🚬", tier: 1, cost: [60000, 140000], m: 0.12, v: 0.1, risk: 0.04 },
  { id: "coiffeur", l: "un salon Jean Louis David", ic: "💈", tier: 1, cost: [25000, 70000], m: 0.1, v: 0.12, risk: 0.03 },
  { id: "foodtruck", l: "un food truck de burgers", ic: "🍔", tier: 1, cost: [18000, 45000], m: 0.16, v: 0.25, risk: 0.07 },
  { id: "laverie", l: "une laverie automatique", ic: "🧺", tier: 1, cost: [30000, 80000], m: 0.1, v: 0.06, risk: 0.02 },
  { id: "kebab", l: "un snack kebab", ic: "🥙", tier: 1, cost: [30000, 75000], m: 0.14, v: 0.16, risk: 0.05 },
  { id: "fleuriste", l: "une boutique Interflora", ic: "💐", tier: 1, cost: [20000, 55000], m: 0.09, v: 0.14, risk: 0.04 },
  { id: "librairie", l: "une librairie indépendante", ic: "📚", tier: 1, cost: [30000, 80000], m: 0.06, v: 0.1, risk: 0.03 },
  // palier 2, commerces solides
  { id: "mcdo", l: "une franchise McDonald's", ic: "🍟", tier: 2, cost: [900000, 2400000], m: 0.09, v: 0.1, risk: 0.03 },
  { id: "subway", l: "une franchise Subway", ic: "🥪", tier: 2, cost: [120000, 300000], m: 0.1, v: 0.12, risk: 0.04 },
  { id: "garage", l: "un garage Midas", ic: "🔧", tier: 2, cost: [150000, 400000], m: 0.11, v: 0.1, risk: 0.04 },
  { id: "basicfit", l: "une salle Basic-Fit", ic: "🏋️", tier: 2, cost: [250000, 650000], m: 0.12, v: 0.14, risk: 0.04 },
  { id: "pharmacie", l: "une pharmacie de quartier", ic: "💊", tier: 2, cost: [400000, 1100000], m: 0.08, v: 0.06, risk: 0.02 },
  { id: "superette", l: "une supérette Carrefour City", ic: "🛒", tier: 2, cost: [200000, 550000], m: 0.08, v: 0.08, risk: 0.03 },
  { id: "century21", l: "une agence Century 21", ic: "🏘️", tier: 2, cost: [150000, 400000], m: 0.12, v: 0.25, risk: 0.04 },
  { id: "restaurant", l: "un restaurant gastronomique", ic: "🍽️", tier: 2, cost: [200000, 700000], m: 0.1, v: 0.22, risk: 0.06 },
  // palier 3, belles affaires
  { id: "hotel", l: "un hôtel Ibis", ic: "🏨", tier: 3, cost: [1500000, 4500000], m: 0.08, v: 0.1, risk: 0.03 },
  { id: "concession", l: "une concession Renault", ic: "🚗", tier: 3, cost: [1200000, 3500000], m: 0.07, v: 0.14, risk: 0.04 },
  { id: "cinema", l: "un cinéma UGC", ic: "🎞️", tier: 3, cost: [1500000, 4000000], m: 0.06, v: 0.14, risk: 0.04 },
  { id: "clinique", l: "une clinique vétérinaire", ic: "🐾", tier: 3, cost: [800000, 2000000], m: 0.1, v: 0.08, risk: 0.02 },
  { id: "salle", l: "une salle de concert", ic: "🎤", tier: 3, cost: [2000000, 6000000], m: 0.07, v: 0.22, risk: 0.05 },
  // palier 4, grandes affaires
  { id: "chaine", l: "une chaîne de restaurants Hippopotamus", ic: "🥩", tier: 4, cost: [6000000, 18000000], m: 0.08, v: 0.14, risk: 0.04 },
  { id: "galerie", l: "un centre commercial", ic: "🏬", tier: 4, cost: [15000000, 60000000], m: 0.06, v: 0.1, risk: 0.03 },
  { id: "aerien", l: "une petite compagnie aérienne régionale", ic: "✈️", tier: 4, cost: [20000000, 90000000], m: 0.06, v: 0.28, risk: 0.07 },
];
const LANDS = [
  { id: "foret", l: "une forêt dans les Landes", ic: "🌲", cost: [60000, 700000], m: 0.025, grow: 0.035, v: 0.06, risk: 0.03, kind: "terres", d: "Du bois, de la chasse et une valeur qui monte tranquillement. Le feu reste la grande peur." },
  { id: "foret2", l: "une forêt dans le Morvan", ic: "🌳", cost: [80000, 900000], m: 0.022, grow: 0.035, v: 0.06, risk: 0.03, kind: "terres", d: "Chênes centenaires et grumes de qualité." },
  { id: "ferme", l: "une exploitation céréalière en Beauce", ic: "🌾", cost: [250000, 3000000], m: 0.035, grow: 0.03, v: 0.1, risk: 0.04, kind: "terres", d: "Du blé, du colza et les aléas de la météo." },
  { id: "saint_emilion", l: "un domaine viticole à Saint-Émilion", ic: "🍷", cost: [800000, 8000000], m: 0.04, grow: 0.04, v: 0.16, risk: 0.07, kind: "terres", d: "Des grands crus. Un gel de printemps peut tout ravager." },
  { id: "champagne", l: "une maison de champagne à Reims", ic: "🍾", cost: [1500000, 14000000], m: 0.05, grow: 0.04, v: 0.14, risk: 0.05, kind: "terres", d: "Des bulles, des caves et un prestige qui voyage." },
  { id: "bourgogne", l: "des vignes à Gevrey-Chambertin", ic: "🍇", cost: [1000000, 10000000], m: 0.04, grow: 0.045, v: 0.15, risk: 0.06, kind: "terres", d: "Des parcelles minuscules et des prix immenses." },
  { id: "provence", l: "un domaine de rosé en Provence", ic: "🌸", cost: [500000, 4500000], m: 0.045, grow: 0.035, v: 0.14, risk: 0.05, kind: "terres", d: "Du rosé pour les terrasses de tout le pays." },
];
const COLLECTIONS = [
  { id: "montres", l: "des montres Rolex et Patek Philippe", ic: "⌚", cost: [20000, 3000000], g: 0.05, v: 0.14, kind: "collection", d: "Des mécaniques qui prennent de la valeur en dormant dans un coffre." },
  { id: "autos", l: "une Ferrari 250 GTO de collection", ic: "🏎️", cost: [300000, 40000000], g: 0.06, v: 0.2, kind: "collection", d: "Un bijou roulant, très sensible aux modes et aux faux." },
  { id: "porsche", l: "des Porsche 911 anciennes", ic: "🚘", cost: [60000, 1500000], g: 0.05, v: 0.15, kind: "collection", d: "Un classique qui ne se démode pas." },
  { id: "vins", l: "des bouteilles de Romanée-Conti", ic: "🍷", cost: [30000, 2500000], g: 0.055, v: 0.12, kind: "collection", d: "À garder en cave, loin de la tentation." },
  { id: "bd", l: "des planches originales de Tintin", ic: "📖", cost: [15000, 2000000], g: 0.05, v: 0.2, kind: "collection", d: "Des planches qui s'arrachent chez les collectionneurs." },
  { id: "pokemon", l: "des cartes Pokémon rares", ic: "🃏", cost: [2000, 600000], g: 0.04, v: 0.35, kind: "collection", d: "La mode peut s'envoler comme s'écrouler." },
  { id: "timbres", l: "des timbres rares", ic: "📮", cost: [5000, 400000], g: 0.03, v: 0.1, kind: "collection", d: "Une valeur discrète et très stable." },
];
const RESOURCES = [
  { id: "cuivre", l: "une concession de cuivre au Chili", ic: "⛏️", cost: [3000000, 25000000], kind: "ressource", d: "Une mine à ciel ouvert, à lancer avec un emprunt de forage." },
  { id: "lithium", l: "un gisement de lithium en Bolivie", ic: "🔋", cost: [4000000, 35000000], kind: "ressource", d: "La ruée vers les batteries bat son plein." },
  { id: "or_mine", l: "une mine d'or en Afrique de l'Ouest", ic: "🥇", cost: [3000000, 30000000], kind: "ressource", d: "L'or fait rêver, les mines font trembler." },
  { id: "petrole", l: "un champ pétrolier en mer du Nord", ic: "🛢️", cost: [8000000, 80000000], kind: "ressource", d: "Un forage est un coup de dés à plusieurs millions." },
  { id: "gaz", l: "un permis gazier en Norvège", ic: "🔥", cost: [6000000, 50000000], kind: "ressource", d: "Moins spectaculaire que le pétrole, plus stable." },
];
const MGR = {
  self: { l: "Toi-même", cut: 0, mult: 0.85, theft: 0, d: "Tu t'en occupes, tu y perds du temps et du bonheur, mais tu ne paies personne." },
  hon: { l: "Un gérant honnête", cut: 0.15, mult: 1, theft: 0.01, d: "Il prend 15 % des profits et fait son travail." },
  brillant: { l: "Un gérant brillant", cut: 0.28, mult: 1.25, theft: 0.02, d: "Il prend 28 % des profits et les fait grimper de 25 %." },
  louche: { l: "Un gérant bon marché", cut: 0.08, mult: 0.95, theft: 0.12, d: "Il prend 8 % seulement, mais il peut te voler." },
};

// ---- offres de l'année
function offersFor(g, p) {
  const rng = g.rng, net = Math.max(1, C.netWorth(p));
  const out = [];
  const budget = Math.max(0, p.cash + 1.5 * Math.max(0, net * 0.4));
  const price = (r, t) => roundTo(r[0] + (r[1] - r[0]) * (t !== undefined ? t : Math.pow(rng(), 1.7)));
  const afford = (c) => c <= budget * (net > 3e6 ? 1 : 0.7);
  // commerces, quatre à cinq offres
  const shops = SHOPS.filter((s) => s.cost[0] <= budget * 0.9 && (s.tier <= 2 || net >= (s.tier === 3 ? 1.2e6 : 6e6))).sort(() => rng() - 0.5).slice(0, 5);
  shops.forEach((s) => { const c = price(s.cost); if (afford(c)) out.push({ ...s, cat: "commerce", cost: c, name: s.l }); });
  if (net >= 120000) LANDS.slice().sort(() => rng() - 0.5).slice(0, 2).forEach((s) => { const c = price(s.cost); if (afford(c)) out.push({ ...s, cat: "terres", cost: c, name: s.l }); });
  if (net >= 40000) COLLECTIONS.slice().sort(() => rng() - 0.5).slice(0, 3).forEach((s) => { const c = price(s.cost); if (afford(c) && c >= 1500) out.push({ ...s, cat: "collection", cost: c, name: s.l }); });
  // clubs réels
  if (net >= 600000) {
    const LI = require("./lieux");
    const sports = Object.keys(LI.CLUBS).filter((k) => ["foot", "rugby"].includes(k));
    const wantLvl = net >= 5e8 ? 3 : net >= 6e7 ? 2 : net >= 6e6 ? 1 : 0;
    for (let i = 0; i < 2; i++) {
      const sp = pickOf(rng, sports), lvls = LI.CLUBS[sp].filter((x) => x[0] <= wantLvl);
      if (!lvls.length) continue;
      const lv = lvls[lvls.length - 1], club = pickOf(rng, lv[1]);
      const base = [250000, 3000000, 25000000, 400000000][lv[0]] || 250000;
      const c = roundTo(base * (0.8 + rng() * 0.5));
      if (c <= budget * 0.9 && !out.some((o) => o.name === club[0])) out.push({ id: "club_" + sp, cat: "club", l: club[0], name: club[0], ic: sp === "rugby" ? "🏉" : "⚽", cost: c, sport: sp, level: lv[0], city: club[1], kind: "club", d: "Un vrai club à la ville de " + club[1] + ". Entre promotions, relégations et trophées, les caisses suivent rarement le cœur." });
    }
  }
  // ressources
  if (net >= 5e6) RESOURCES.slice().sort(() => rng() - 0.5).slice(0, 2).forEach((s) => { const c = price(s.cost); if (c <= budget * 1.2) out.push({ ...s, cat: "ressource", cost: c, name: s.l }); });
  return out;
}

function ensureOffers(g, p) {
  if (!p.placeOffers || p.placeOffersRound !== g.round) { p.placeOffers = offersFor(g, p).map((o, i) => ({ ...o, oid: i + 1 })); p.placeOffersRound = g.round; }
  return p.placeOffers;
}

// ---- achat
function buy(g, p, op) {
  if (p.age < 18) return { ok: false, error: "Il faut être majeur." };
  if (p.bankrupt) return { ok: false, error: "Tu es en faillite personnelle, tu ne peux rien acheter." };
  const offer = ensureOffers(g, p).find((o) => o.oid === Number(op.oid));
  if (!offer) return { ok: false, error: "Cette offre n'existe plus." };
  const mgr = MGR[op.mgr] ? op.mgr : "hon";
  const credit = !!op.credit && (offer.cat === "ressource" || offer.cat === "club" || offer.cat === "commerce");
  const down = credit ? Math.ceil(offer.cost * 0.3) : offer.cost;
  if (p.cash < down) return { ok: false, error: credit ? "Il faut au moins 30 % en apport." : "Il te manque de l'argent." };
  p.cash -= down;
  if (credit) p.debt += offer.cost - down;
  const v = { cat: offer.cat, type: offer.id, mgr: offer.cat === "collection" ? "self" : mgr, since: p.age, tier: offer.tier || 0, m: offer.m || 0, g: offer.g || 0, grow: offer.grow || 0, vol: offer.v || 0.1, risk: offer.risk || 0.03, sport: offer.sport || null, level: offer.level || 0, city: offer.city || null, drill: 0, log: [] };
  p.assets.push({ id: "a" + (++p.assetSeq), kind: "venture", name: offer.name, ic: offer.ic, value: offer.cost, cost: offer.cost, upkeep: 0, income: 0, venture: v, info: offer.d || "" });
  p.placeOffers = p.placeOffers.filter((o) => o !== offer);
  p.yearLog.push(offer.ic + " Tu rachètes " + offer.name + (credit ? " à crédit." : "."));
  p.journal.push({ age: p.age, text: "Tu achètes " + offer.name + ".", ic: offer.ic, tag: "argent" });
  return { ok: true };
}

function setManager(g, p, op) {
  const a = p.assets.find((x) => x.id === op.id && x.venture);
  if (!a || !MGR[op.mgr] || a.venture.cat === "collection") return { ok: false, error: "Placement introuvable." };
  a.venture.mgr = op.mgr; return { ok: true };
}

// forage ou prospection financé par un emprunt
function drill(g, p, op) {
  const a = p.assets.find((x) => x.id === op.id && x.venture && x.venture.cat === "ressource");
  if (!a) return { ok: false, error: "Concession introuvable." };
  if (a.venture.drilled === g.round) return { ok: false, error: "Une campagne par an." };
  const cost = Math.round(a.value * 0.25);
  const down = Math.round(cost * 0.3);
  if (p.cash < down) return { ok: false, error: "Il faut au moins " + C.fmt(down) + " en apport." };
  p.cash -= down; p.debt += cost - down; a.venture.drilled = g.round; a.venture.drill = (a.venture.drill || 0) + 1;
  const rng = g.rng;
  const hit = rng() < 0.3;
  if (hit) {
    const m = 3 + rng() * 6; a.value = Math.round(a.value * m); a.venture.producing = true;
    p.yearLog.push("🛢️ La campagne sur " + a.name + " frappe un grand coup, la valeur est multipliée par " + Math.round(m) + ".");
  } else if (rng() < 0.5) { a.value = Math.round(a.value * 0.55); p.yearLog.push("🕳️ La campagne sur " + a.name + " tombe à vide. La concession perd presque la moitié de sa valeur."); }
  else p.yearLog.push("🕳️ La campagne sur " + a.name + " ne donne rien. Tu as emprunté pour rien.");
  return { ok: true };
}

function sell(g, p, a) {
  const f = a.venture.cat === "club" ? 0.85 : a.venture.cat === "collection" ? 0.9 : 0.88;
  p.cash += Math.round(a.value * f);
  p.assets = p.assets.filter((x) => x !== a);
  return { ok: true };
}

// ---- l'année d'un placement
function yearly(g, p, rep) {
  const rng = g.rng; const M = g.market || 0;
  p.assets.forEach((a) => {
    const v = a.venture; if (!v) return;
    const line = (t) => rep.lines.push(a.ic + " " + t);
    const mg = MGR[v.mgr] || MGR.hon;
    let profit = 0;
    if (v.cat === "commerce") {
      const base = a.value * v.m * (1 + v.vol * gauss(rng)) * (1 + M * 0.4) * mg.mult;
      if (v.mgr === "self" && p.job && !p.retired) p.stats.bonheur = C.clamp(p.stats.bonheur - 1, 0, 100);
      profit = Math.max(-a.value * 0.06, base);
      if (rng() < v.risk) {
        const k = rng();
        if (k < 0.35) { a.value = Math.round(a.value * 0.78); profit -= a.value * 0.04; line("Un incendie ravage " + a.name + ". L'assurance couvre une partie des dégâts."); }
        else if (k < 0.6) { profit -= a.value * 0.03; line("Un contrôle sanitaire et des travaux imprévus coûtent cher à " + a.name + "."); }
        else if (k < 0.8) { profit *= 0.3; line("Une grève ou une crise de personnel plombe " + a.name + "."); }
        else { a.value = Math.round(a.value * 0.5); line("Les affaires s'effondrent pour " + a.name + ". La valeur chute de moitié."); }
      } else if (rng() < 0.05) { a.value = Math.round(a.value * 1.25); line("Bonne année pour " + a.name + ", le quartier s'embellit et la valeur grimpe."); }
      else a.value = Math.round(a.value * (1 + 0.02 + 0.02 * gauss(rng)));
    } else if (v.cat === "terres") {
      profit = a.value * v.m * (1 + v.vol * gauss(rng)) * mg.mult;
      if (rng() < v.risk) {
        const wine = /saint|champagne|bourgogne|provence/.test(v.type);
        profit *= 0.15; a.value = Math.round(a.value * (wine ? 0.9 : 0.75));
        line(wine ? "Le gel de printemps détruit une grande partie de la récolte de " + a.name + "." : "Un incendie traverse " + a.name + ". Une partie de la valeur est partie en fumée.");
      } else if (/saint|champagne|bourgogne/.test(v.type) && rng() < 0.12) { profit *= 1.8; line("Un millésime exceptionnel sur " + a.name + ", les caves se vident à prix d'or."); }
      a.value = Math.round(a.value * (1 + v.grow + 0.03 * gauss(rng)));
    } else if (v.cat === "collection") {
      let rate = v.g + v.vol * gauss(rng);
      if (rng() < 0.03) { rate = 1.2 + rng(); line("Une vente aux enchères fait flamber ta collection (" + a.name + "). Un record."); }
      else if (rng() < 0.04) { rate = -0.6; line("Un expert doute de l'authenticité d'une partie de ta collection (" + a.name + ") et la valeur s'écroule."); }
      else if (rng() < 0.03) { rate = -0.35; line("Un cambriolage vide une partie de ta collection (" + a.name + ")."); }
      a.value = Math.max(0, Math.round(a.value * (1 + Math.max(-0.7, rate))));
      profit = -a.value * 0.01; // assurance et stockage
    } else if (v.cat === "club") {
      const LV = ["troisième division", "deuxième division", "première division", "élite européenne"];
      const w = (v.level || 0) + 0.5, sc = rng() + 0.1 * gauss(rng) + (v.mgr === "brillant" ? 0.12 : 0);
      const rev = a.value * (0.05 + 0.02 * v.level) * (0.7 + sc * 0.7), pay = a.value * 0.05 * (1 + (v.level || 0) * 0.15);
      profit = (rev - pay) * (v.mgr === "self" ? 0.9 : 1);
      if (sc > 0.82 && v.level < 3) { v.level++; a.value = Math.round(a.value * 1.5); p.stats.repute = C.clamp(p.stats.repute + 4, 0, 100); p.stats.bonheur = C.clamp(p.stats.bonheur + 4, 0, 100); line(a.name + " est promu en " + LV[v.level] + ". La ville fait la fête.", ""); }
      else if (sc < 0.12 && v.level > 0) { v.level--; a.value = Math.round(a.value * 0.7); p.stats.bonheur = C.clamp(p.stats.bonheur - 3, 0, 100); line(a.name + " est relégué. La billetterie s'en ressent."); }
      else if (sc > 0.93) { p.stats.repute = C.clamp(p.stats.repute + 5, 0, 100); line(a.name + " remporte un trophée cette saison."); profit += a.value * 0.03; a.value = Math.round(a.value * 1.1); }
      a.value = Math.round(a.value * (1 + 0.01 + 0.03 * gauss(rng)));
    } else if (v.cat === "ressource") {
      const price = 1 + M * 0.5 + 0.25 * gauss(rng);
      const out = v.producing ? a.value * 0.11 * price * mg.mult : 0;
      profit = out - a.value * 0.01;
      if (v.producing && rng() < 0.07) { const fine = Math.round(a.value * 0.1); profit -= fine; line("Un accident environnemental sur " + a.name + " te vaut " + C.fmt(fine) + " d'amende et beaucoup de mauvaise presse."); p.stats.repute = C.clamp(p.stats.repute - 6, 0, 100); }
      a.value = Math.round(a.value * (v.producing ? 1 + 0.03 * gauss(rng) : 1 + 0.04 + 0.12 * gauss(rng)));
      if (!v.producing && rng() < 0.05) { a.value = Math.round(a.value * 1.8); line("Des sondages prometteurs relancent l'intérêt pour " + a.name + "."); }
    } else if (v.cat === "pret") {
      profit = a.value * v.m;
      if (rng() < 0.1) { a.value = Math.round(a.value * 0.2); line("Ton emprunteur disparaît avec une partie de l'argent."); } else if (rng() < 0.06) { try { require("./pro").bump(p, { heat: 8 }); } catch (e) { /* jauge absente */ } line("Un recouvrement musclé attire l'attention de la police."); }
    }
    // gérant
    if (profit > 0 && mg.cut) { const fee = Math.round(profit * mg.cut); profit -= fee; }
    if (profit > 0 && v.mgr !== "self" && v.cat !== "collection" && rng() < mg.theft) { const stolen = Math.round(profit * (0.5 + rng())); profit -= stolen; line("Ton gérant a puisé dans la caisse de " + a.name + ", " + C.fmt(stolen) + " ont disparu.", ""); }
    if (profit > 0 && v.cat !== "pret") profit *= 0.55; // impôts et charges
    profit = Math.round(profit);
    if (v.cat === "pret") { p.dirty = (p.dirty || 0) + profit; rep.income += 0; } else { p.cash += profit; if (profit > 0) rep.income += profit; else rep.expenses += -profit; }
    v.lastProfit = profit;
    v.log.push(profit); if (v.log.length > 6) v.log.shift();
    a.upkeep = 0; a.income = 0;
  });
  p.assets = p.assets.filter((a) => a.value > 0 || a.income || a.partnerCompany);
}

// ---- prêts au noir
function blackLend(g, p, op) {
  const amt = Math.floor(Number(op.amount) || 0);
  if (amt < 5000) return { ok: false, error: "Minimum 5 000 €." };
  if ((p.dirty || 0) < amt) return { ok: false, error: "Il faut de l'argent sale." };
  p.dirty -= amt;
  p.assets.push({ id: "a" + (++p.assetSeq), kind: "venture", name: "un prêt au noir", ic: "🤲", value: amt, cost: amt, upkeep: 0, income: 0, venture: { cat: "pret", type: "pret", mgr: "self", since: p.age, m: 0.25, log: [] }, info: "Tu prêtes de l'argent sale à 25 % par an. Certains ne rendent pas, et certains recouvrements font du bruit." });
  return { ok: true };
}
function blackBorrow(g, p, op) {
  const amt = Math.floor(Number(op.amount) || 0);
  if (amt < 2000) return { ok: false, error: "Minimum 2 000 €." };
  const cap = Math.max(20000, Math.round((p.lastNetSalary || 0) * 3));
  if (amt > cap) return { ok: false, error: "Le prêteur ne te prête pas plus de " + C.fmt(cap) + "." };
  p.cash += amt; p.blackDebt = (p.blackDebt || 0) + amt; p.blackSince = p.blackSince === undefined ? p.age : p.blackSince;
  return { ok: true };
}
function blackRepay(g, p, op) {
  const amt = Math.min(Math.floor(Number(op.amount) || 0), Math.floor(p.cash), Math.ceil(p.blackDebt || 0));
  if (amt < 1) return { ok: false, error: "Rien à rembourser." };
  p.cash -= amt; p.blackDebt -= amt; if (p.blackDebt <= 0) { p.blackDebt = 0; p.blackSince = undefined; }
  return { ok: true };
}

// ---- dettes, saisies, faillite personnelle
function debtCheck(g, p, rep) {
  const rng = g.rng, FX = require("./fx");
  // le prêt au noir grossit vite et finit mal
  if (p.blackDebt > 0) {
    const i = Math.round(p.blackDebt * 0.35); p.blackDebt += i; rep.expenses += 0;
    const pay = Math.min(p.blackDebt, Math.max(0, p.cash - 300)); if (pay > 0) { p.cash -= pay; p.blackDebt -= pay; rep.lines.push("🤲 Tu rembourses " + C.fmt(pay) + " à ton prêteur."); }
    if (p.blackDebt <= 0) { p.blackDebt = 0; p.blackSince = undefined; }
    else if (p.age - (p.blackSince || p.age) >= 2) {
      const bad = rng();
      if (bad < 0.5) { p.stats.sante = C.clamp(p.stats.sante - 18, 0, 100); p.stats.bonheur = C.clamp(p.stats.bonheur - 8, 0, 100); rep.lines.push("🧨 Les hommes de ton prêteur te rendent une visite très convaincante. Tu t'en sors à l'hôpital."); }
      else { const take = Math.min(p.blackDebt, Math.round(C.assetsValue(p) * 0.5)); let taken = 0; p.assets.slice().sort((a, b) => b.value - a.value).forEach((a) => { if (taken < take && !a.partnerCompany) { taken += a.value; p.assets = p.assets.filter((x) => x !== a); } }); p.blackDebt = Math.max(0, p.blackDebt - taken); rep.lines.push("🧨 Ton prêteur se paie sur tes biens. " + C.fmt(taken) + " de biens disparaissent."); }
    }
  }
  const net = C.netWorth(p);
  const sal = Math.max(0, p.lastNetSalary || 0);
  if (p.bankrupt) {
    if (p.age >= p.bankrupt.until) { rep.lines.push("🎓 Ta faillite personnelle prend fin. Les banques te reparlent, très prudemment."); p.mem.endedBankruptAt = p.age; p.bankrupt = null; }
    else { const g30 = Math.min(Math.round(sal * 0.3), Math.max(0, p.cash)); if (g30 > 0) { p.cash -= g30; rep.expenses += g30; rep.lines.push("📄 30 % de ton salaire (" + C.fmt(g30) + ") sont prélevés par les créanciers."); } }
    return;
  }
  // les anciens créanciers reviennent quand on redevient riche
  if (p.mem.endedBankruptAt !== undefined && net > 600000 && p.age - p.mem.endedBankruptAt < 12 && !p.mem.creditorsBack && rng() < 0.35) {
    p.mem.creditorsBack = 1; const claim = Math.round(net * 0.12);
    p.cash -= claim; rep.expenses += claim; rep.lines.push("👔 D'anciens créanciers se rappellent à ton bon souvenir et réclament " + C.fmt(claim) + ". Le tribunal leur donne raison.");
  }
  const insolvent = p.debt > 120000 && net < -20000 && p.cash < 5000;
  p.mem.insolvent = insolvent ? (p.mem.insolvent || 0) + 1 : 0;
  if (p.mem.insolvent >= 2) {
    const yrs = 4 + Math.floor(rng() * 4);
    let taken = 0;
    p.assets = p.assets.filter((a) => { if (a.partnerCompany || a.kind === "immo" && a.home) return true; taken += a.value; return false; });
    const wiped = Math.round(p.debt);
    p.debt = 0; p.mem.insolvent = 0;
    p.bankrupt = { from: p.age, until: p.age + yrs };
    p.stats.repute = C.clamp(p.stats.repute - 10, 0, 100); p.stats.bonheur = C.clamp(p.stats.bonheur - 8, 0, 100);
    rep.lines.push("🏚️ Faillite personnelle. Le tribunal efface " + C.fmt(wiped) + " de dettes et saisit tes biens (" + C.fmt(Math.round(taken)) + "). Pendant " + yrs + " ans, 30 % de ton salaire part chez les créanciers et tu ne peux plus acheter ni emprunter.");
    p.journal.push({ age: p.age, text: "Faillite personnelle pour " + yrs + " ans.", ic: "🏚️", tag: "argent" });
    g.news(p, "🏚️ " + p.name + " est déclaré(e) en faillite personnelle.", "eco");
  }
}

// ---- les robots s'en servent aussi
function botPlay(g, p) {
  const rng = g.rng;
  if (p.age < 25 || p.bankrupt || p.prison) return;
  p.assets.filter((a) => a.venture).forEach((a) => {
    const v = a.venture; if (v.cat === "ressource" && !v.producing && !v.drilled && rng() < 0.4 && p.cash > a.value * 0.1) drill(g, p, { id: a.id });
    if ((v.log.length >= 3 && v.log.slice(-3).every((x) => x < 0)) || a.value < a.cost * 0.4) if (rng() < 0.6) sell(g, p, a);
    if (v.cat !== "collection" && v.mgr === "self" && rng() < 0.5) v.mgr = "hon";
  });
  const net = C.netWorth(p);
  const owned = p.assets.filter((a) => a.venture).length;
  const t = require("./persona").f(p, "invest", 1);
  if (owned >= 3 + Math.floor(net / 3e6) || rng() > 0.09 * t * (net > 400000 ? 1.3 : 1)) return;
  const offs = ensureOffers(g, p).filter((o) => o.cost <= p.cash * 0.75 && p.cash - o.cost >= 20000);
  if (!offs.length) return;
  const o = pickOf(rng, offs);
  buy(g, p, { oid: o.oid, mgr: rng() < 0.7 ? "hon" : "brillant", credit: false });
}

module.exports = { SHOPS, LANDS, COLLECTIONS, RESOURCES, MGR, ensureOffers, buy, setManager, drill, sell, yearly, blackLend, blackBorrow, blackRepay, debtCheck, botPlay };
