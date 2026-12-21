// ============================================================
// RICHISSIME DESTINY — Gestion de tes biens, clubs, forêts, collections et concessions
// Chaque année, quelques actions tournent pour chaque bien. Elles marchent une fois sur deux ou sur trois.
// Le joueur gère lui-même, le bien décolle ou il flop.
// Tous les textes évitent les deux-points.
// ============================================================
const C = require("./core");

// cost est une part de la valeur du bien, p la chance de réussite, win et lose les effets.
// val change la valeur, bonus change le profit de l'année en part de la valeur, cash donne de l'argent en part de la valeur,
// repute et bonheur changent les jauges, shield protège du prochain sinistre.
const CATALOG = {
  club: [
    { id: "vedette", l: "Recruter une vedette", ic: "⭐", cost: 0.06, p: 0.45, d: "Un nom qui fait remplir le stade, si le joueur tient la saison.", win: { val: 0.08, bonus: 0.05, repute: 2, t: "La nouvelle recrue enflamme le stade, les abonnements s'envolent." }, lose: { val: -0.03, bonus: -0.02, t: "La vedette se blesse dès le deuxième match et ne revient pas de l'année." } },
    { id: "stade", l: "Rénover le stade", ic: "🏟️", cost: 0.08, p: 0.5, d: "Plus de places, plus de loges, mais des travaux qui peuvent déraper.", win: { val: 0.1, bonus: 0.03, t: "Le stade rénové impressionne, les loges se louent bien." }, lose: { extra: 0.04, t: "Le chantier dérape, la facture grimpe et la pelouse en souffre." } },
    { id: "abonnes", l: "Lancer une campagne d'abonnés", ic: "🎟️", cost: 0.02, p: 0.55, d: "Une grosse campagne pour remplir les tribunes.", win: { bonus: 0.04, t: "La campagne marche, les tribunes sont pleines." }, lose: { t: "La campagne passe inaperçue, l'argent est parti pour rien." } },
    { id: "coach", l: "Changer d'entraîneur", ic: "🧢", cost: 0.03, p: 0.4, d: "Un coup de balai sur le banc, avec un vrai pari.", win: { bonus: 0.07, repute: 2, t: "Le nouvel entraîneur remet le vestiaire d'aplomb, la série est lancée." }, lose: { val: -0.04, bonheur: -2, t: "Le vestiaire est contre le nouveau coach, les résultats s'effondrent." } },
    { id: "naming", l: "Vendre le nom du stade", ic: "🏷️", cost: 0, p: 0.5, d: "Une marque paie pour mettre son nom sur le stade.", win: { cash: 0.04, repute: -1, t: "Une marque signe pour le nom du stade, l'argent arrive vite." }, lose: { repute: -3, t: "Les supporters hurlent, le projet est enterré et l'image du club en prend un coup." } },
    { id: "formation", l: "Miser sur le centre de formation", ic: "🧒", cost: 0.04, p: 0.3, d: "Long à payer, mais une pépite peut valoir très cher.", win: { val: 0.15, repute: 2, t: "Un jeune du centre explose, tout le monde le veut." }, lose: { t: "Aucune pépite cette année, il faudra être patient." } },
    { id: "star2", l: "Acheter un joueur très cher", ic: "💎", cost: 0.12, p: 0.35, d: "Un gros coup de mercato, avec beaucoup à perdre.", win: { val: 0.18, repute: 3, t: "Le transfert fait le tour des journaux, le club change de dimension." }, lose: { val: -0.06, t: "Le joueur ne s'adapte pas et pèse sur la masse salariale." } },
    { id: "amicaux", l: "Organiser des matchs amicaux à l'étranger", ic: "✈️", cost: 0.03, p: 0.5, d: "Une tournée pour la visibilité et les recettes.", win: { cash: 0.05, t: "La tournée fait salle comble, les recettes dépassent les frais." }, lose: { t: "Voyages fatigants, matchs vides, la tournée ne rapporte rien." } },
  ],
  terres: [
    { id: "replanter", l: "Replanter une parcelle", ic: "🌱", cost: 0.02, p: 0.6, d: "Du bois pour demain, un peu de patience.", win: { val: 0.05, t: "Les jeunes arbres prennent bien, la valeur monte." }, lose: { t: "Une sécheresse grille la moitié des plants." } },
    { id: "chasse", l: "Louer la chasse", ic: "🦌", cost: 0, p: 0.5, d: "Un revenu, avec les risques d'un fusil dans les bois.", win: { bonus: 0.03, t: "La société de chasse paie bien et prend soin du lieu." }, lose: { repute: -2, t: "Un accident de chasse fait du bruit dans le pays." } },
    { id: "coupe", l: "Faire une coupe de bois", ic: "🪵", cost: 0.01, p: 0.5, d: "De l'argent maintenant, une forêt un peu plus claire.", win: { cash: 0.06, val: -0.03, t: "La coupe se vend bien." }, lose: { cash: 0.01, val: -0.03, t: "Le prix du bois est au plus bas, la coupe rapporte peu." } },
    { id: "carbone", l: "Vendre des crédits carbone", ic: "🌍", cost: 0.01, p: 0.35, d: "Un contrat vert, long à mettre en place.", win: { bonus: 0.05, repute: 2, t: "Un contrat carbone est signé, les revenus arrivent." }, lose: { t: "Le dossier est refusé, il faudra le déposer à nouveau." } },
    { id: "tourisme", l: "Installer cabanes et sentiers", ic: "🏕️", cost: 0.04, p: 0.4, d: "Du tourisme dans les arbres.", win: { bonus: 0.04, val: 0.06, t: "Les cabanes affichent complet tout l'été." }, lose: { val: -0.02, t: "Les cabanes restent vides, la mairie râle." } },
    { id: "parefeu", l: "Creuser des pare-feux", ic: "🧯", cost: 0.015, p: 1, d: "Protège du prochain incendie, c'est sûr.", win: { shield: 1, t: "Les pare-feux sont prêts, un incendie fera moins de dégâts." }, lose: {} },
    { id: "lot", l: "Vendre un lot de terrain", ic: "🏷️", cost: 0, p: 0.5, d: "Une parcelle part, l'argent rentre.", win: { cash: 0.09, val: -0.08, t: "Un acheteur prend le lot au bon prix." }, lose: { cash: 0.04, val: -0.08, t: "Le lot part bradé." } },
  ],
  collection: [
    { id: "musee", l: "Exposer dans un musée", ic: "🏛️", cost: 0.01, p: 0.4, d: "Le prestige fait grimper les prix.", win: { val: 0.12, repute: 2, t: "L'exposition fait parler, la collection prend de la valeur." }, lose: { repute: 1, t: "Une belle exposition, mais personne n'en parle." } },
    { id: "expertise", l: "Faire expertiser et certifier", ic: "🔍", cost: 0.005, p: 0.5, d: "Un papier officiel, avec le risque d'un mauvais verdict.", win: { val: 0.05, t: "Les certificats rassurent les acheteurs." }, lose: { val: -0.08, t: "Un expert doute d'une pièce et la valeur baisse." } },
    { id: "encheres", l: "Vendre une pièce aux enchères", ic: "🔨", cost: 0, p: 0.45, d: "Une vente publique, parfois un record, parfois un flop.", win: { cash: 0.06, val: 0.03, t: "La pièce part au-dessus de l'estimation, la cote monte." }, lose: { val: -0.02, t: "La pièce ne trouve pas preneur et la cote baisse." } },
    { id: "restaurer", l: "Faire restaurer", ic: "🧰", cost: 0.02, p: 0.55, d: "Redonner de l'éclat, sans abîmer.", win: { val: 0.07, t: "La restauration est superbe." }, lose: { val: -0.05, t: "La restauration abîme une pièce." } },
    { id: "rare", l: "Acheter une pièce rare", ic: "🧿", cost: 0.08, p: 0.35, d: "Une grosse pièce pour toute la collection.", win: { val: 0.2, t: "La pièce rare est authentique et fait exploser la valeur." }, lose: { val: 0.01, t: "La pièce est plus banale que prévu, tu as trop payé." } },
    { id: "buzz", l: "Prêter une pièce à un influenceur", ic: "📸", cost: 0, p: 0.3, d: "Un coup de projecteur sur les réseaux.", win: { val: 0.15, t: "La vidéo fait des millions de vues, tout le monde veut la même pièce." }, lose: { val: -0.04, t: "La vidéo se moque de la pièce et la cote baisse." } },
  ],
  ressource: [
    { id: "sondages", l: "Lancer une campagne de sondages", ic: "🧭", cost: 0.03, p: 0.3, d: "Un coup de sonde qui peut tout changer.", win: { val: 0.25, t: "Les sondages révèlent un gisement plus riche que prévu." }, lose: { t: "Les sondages ne trouvent rien de neuf." } },
    { id: "terme", l: "Vendre à terme", ic: "📑", cost: 0.01, p: 0.5, d: "Un prix garanti pour l'année.", win: { bonus: 0.03, t: "Le prix du marché dépasse peu le contrat, mais c'est un revenu sûr." }, lose: { t: "Le cours monte, tu as vendu trop bas." } },
    { id: "equip", l: "Moderniser l'équipement", ic: "🏗️", cost: 0.05, p: 0.45, d: "Des machines plus efficaces.", win: { bonus: 0.05, t: "Les nouvelles machines tournent bien." }, lose: { val: -0.02, t: "Les machines tombent en panne dès le premier mois." } },
    { id: "geologue", l: "Embaucher un géologue star", ic: "👷", cost: 0.02, p: 0.35, d: "Un expert très cher qui peut changer la donne.", win: { val: 0.15, t: "Le géologue repère une veine oubliée." }, lose: { t: "Le géologue ne trouve rien, mais il garde son salaire." } },
    { id: "permis", l: "Faire du lobbying pour un permis", ic: "🏛️", cost: 0.02, p: 0.4, d: "Un permis plus large, un dossier sensible.", win: { val: 0.1, t: "Le permis est étendu, la concession gagne en valeur." }, lose: { repute: -3, t: "Le dossier fuite dans la presse, la réputation en souffre." } },
  ],
};
const CATS = Object.keys(CATALOG);

const frac = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const ventureOf = (a) => (a && a.venture && CATS.includes(a.venture.cat) && (a.venture.cat !== "terres" || /^foret/.test(a.venture.type)) ? a.venture : null);

// quatre actions par bien et par année, tirées d'une liste qui tourne
function pickFor(g, a) {
  const list = CATALOG[a.venture.cat];
  const ranked = list.map((x) => ({ x, k: frac(a.id + "|" + g.round + "|" + x.id) })).sort((u, v) => u.k - v.k).slice(0, 4);
  return ranked.map((r) => r.x);
}
function costOf(a, x) { return Math.max(0, Math.round(a.value * x.cost / 100) * 100); }
function chanceOf(p, x) { return C.clamp(x.p + (p.stats.intel - 50) / 500 + (p.stats.repute - 50) / 800, 0.1, 1); }

function offer(g, p) {
  if (p.age < 18 || p.prison) return [];
  return p.assets.filter((a) => ventureOf(a)).map((a) => ({
    asset: a.id, name: a.name, ic: a.ic,
    acts: pickFor(g, a).map((x) => ({ id: x.id, l: x.l, ic: x.ic, d: x.d, cost: costOf(a, x), p: Math.round(chanceOf(p, x) * 100) })),
  }));
}

// nettoie le choix reçu, une action par bien, dans la limite des moyens
function validate(g, p, list) {
  if (!Array.isArray(list)) return { ok: true, sel: [] };
  const out = []; const seen = new Set(); let total = 0;
  for (const it of list.slice(0, 20)) {
    const a = p.assets.find((q) => q.id === String(it.asset));
    if (!a || !ventureOf(a) || seen.has(a.id)) continue;
    const x = pickFor(g, a).find((y) => y.id === it.act);
    if (!x) continue;
    const cost = costOf(a, x);
    if (p.cash < total + cost) continue;
    total += cost; seen.add(a.id); out.push({ asset: a.id, act: x.id });
  }
  return { ok: true, sel: out };
}

function exec(g, p, sel) {
  if (!sel || !sel.length) return;
  sel.forEach((s) => {
    const a = p.assets.find((q) => q.id === s.asset); if (!a || !ventureOf(a)) return;
    const x = (CATALOG[a.venture.cat] || []).find((y) => y.id === s.act); if (!x) return;
    const cost = costOf(a, x);
    if (p.cash < cost) return;
    p.cash -= cost;
    const win = g.rng() < chanceOf(p, x);
    const e = win ? x.win : x.lose;
    const v = a.venture; const base = a.value;
    let money = 0;
    if (e.val) a.value = Math.max(1, Math.round(a.value * (1 + e.val)));
    if (e.bonus) v.bonus = (v.bonus || 0) + e.bonus;
    if (e.cash) { money = Math.round(base * e.cash); p.cash += money; }
    if (e.extra) { const more = Math.round(base * e.extra); p.cash -= more; money -= more; }
    if (e.shield) v.shield = 1;
    v.mom = C.clamp((v.mom || 0) + (win ? 1 : -1), -3, 3);
    if (e.repute) p.stats.repute = C.clamp(p.stats.repute + e.repute, 0, 100);
    if (e.bonheur) p.stats.bonheur = C.clamp(p.stats.bonheur + e.bonheur, 0, 100);
    const parts = [];
    if (cost) parts.push("coût " + C.fmt(cost));
    if (e.val) parts.push("valeur " + (e.val > 0 ? "+" : "") + Math.round(e.val * 100) + " %");
    if (money > 0) parts.push("encaissé " + C.fmt(money));
    if (money < 0) parts.push("surcoût " + C.fmt(-money));
    const text = (win ? "✅ " : "❌ ") + x.l + " pour " + a.name + ". " + (e.t || (win ? "Ça marche." : "Ça ne donne rien.")) + (parts.length ? " (" + parts.join(", ") + ")" : "");
    p.yearLog.push(text); p.journal.push({ age: p.age, text, ic: x.ic, tag: "argent" });
  });
}

// les robots gèrent leurs biens, avec mesure
function botPick(g, p) {
  const offs = offer(g, p); const out = []; let left = p.cash * 0.2;
  offs.forEach((o) => {
    if (g.rng() > 0.4) return;
    const ok = o.acts.filter((x) => x.cost <= left);
    if (!ok.length) return;
    const x = ok[Math.floor(g.rng() * ok.length)];
    left -= x.cost; out.push({ asset: o.asset, act: x.id });
  });
  return out;
}

module.exports = { CATALOG, offer, validate, exec, botPick, ventureOf };
