// Personnalités des joueurs automatiques. Douze types, chacun avec ses envies et son talent caché.
// Tous les textes évitent les deux-points.
// shady et ill multiplient l'envie des choix louches, hostile celle des actions hostiles,
// act la fréquence des actions sociales, accept la tendance à dire oui, forgive la facilité à pardonner,
// gamble la fréquence des parties à mise, bet la taille des mises, debt l'envie de s'endetter pour jouer,
// grp les groupes de projets préférés, life le train de vie visé.
const TYPES = {
  requin: { l: "Requin", ic: "🦈", adj: "ambitieux", shady: 1.5, ill: 1.5, hostile: 1.3, act: 1.2, accept: -0.05, forgive: -0.1, grp: { argent: 1.8, carriere: 1.6, travail: 1.3 }, life: "luxe", gamble: 1.5, bet: 1.2, debt: 0.7, skill: 1.05 },
  comptable: { l: "Comptable", ic: "🧮", adj: "méthodique", shady: 0.4, ill: 0.3, hostile: 0.3, act: 0.7, accept: 0, forgive: 0.1, grp: { argent: 1.6, etudes: 1.4, travail: 1.4 }, life: "frugal", gamble: 0.35, bet: 0.35, debt: 0, skill: 1.05 },
  bagarreur: { l: "Bagarreur", ic: "🥊", adj: "impulsif", shady: 1.3, ill: 1.2, hostile: 2, act: 1.4, accept: 0.05, forgive: -0.2, grp: { sport: 2, louche: 1.4, prison: 1.2 }, life: "normal", gamble: 1.4, bet: 1.0, debt: 0.6, skill: 0.95 },
  seductrice: { l: "Séducteur", ic: "💋", adj: "charmeur", shady: 0.8, ill: 0.6, hostile: 0.6, act: 1.2, accept: 0.1, forgive: 0, grp: { amour: 2.2, social: 1.7, arts: 1.3 }, life: "luxe", gamble: 1.0, bet: 0.8, debt: 0.3, skill: 1 },
  parrain: { l: "Parrain", ic: "🕴️", adj: "dominant", shady: 2.2, ill: 2.4, hostile: 1.4, act: 1.1, accept: -0.1, forgive: -0.15, grp: { louche: 2.2, argent: 1.4 }, life: "luxe", gamble: 1.5, bet: 1.3, debt: 0.6, skill: 1.05 },
  reveur: { l: "Rêveur", ic: "🌙", adj: "lunaire", shady: 0.5, ill: 0.3, hostile: 0.3, act: 0.8, accept: 0.1, forgive: 0.15, grp: { arts: 2.2, lunaire: 2, loisir: 1.5, voyage: 1.5 }, life: "normal", gamble: 0.8, bet: 0.5, debt: 0.2, skill: 0.9 },
  loyale: { l: "Loyal", ic: "🤝", adj: "fidèle", shady: 0.3, ill: 0.2, hostile: 0.2, act: 1.1, accept: 0.15, forgive: 0.2, grp: { famille: 2, amour: 1.5, social: 1.4 }, life: "normal", gamble: 0.7, bet: 0.5, debt: 0.1, skill: 1 },
  flambeur: { l: "Flambeur", ic: "🎰", adj: "audacieux", shady: 1.2, ill: 1, hostile: 0.8, act: 1.2, accept: 0.1, forgive: 0, grp: { casino: 2.6, voyage: 1.4, loisir: 1.3 }, life: "folie", gamble: 2.4, bet: 2.0, debt: 1, skill: 0.95 },
  vengeur: { l: "Vengeur", ic: "🗡️", adj: "rancunier", shady: 1.1, ill: 1, hostile: 2.4, act: 1.5, accept: -0.1, forgive: -0.35, grp: { louche: 1.5 }, life: "normal", gamble: 1.1, bet: 1.0, debt: 0.4, skill: 1, grudge: true },
  opportuniste: { l: "Opportuniste", ic: "🦊", adj: "rusé", shady: 1.4, ill: 1.1, hostile: 0.9, act: 1, accept: 0, forgive: 0, grp: { argent: 1.5, social: 1.3, louche: 1.3 }, life: "normal", gamble: 1.3, bet: 1.0, debt: 0.5, skill: 1.05 },
  sage: { l: "Sage", ic: "🦉", adj: "posé", shady: 0.2, ill: 0.15, hostile: 0.1, act: 0.8, accept: 0.1, forgive: 0.3, grp: { culture: 2, etudes: 1.6, calme: 1.8, sante: 1.4 }, life: "frugal", gamble: 0.2, bet: 0.25, debt: 0, skill: 1.02 },
  chaos: { l: "Électron libre", ic: "🌀", adj: "imprévisible", shady: 1, ill: 1, hostile: 1, act: 1.1, accept: 0, forgive: 0, grp: {}, life: "normal", gamble: 1.3, bet: 1.2, debt: 0.5, skill: 1, wild: true },
};
const IDS = Object.keys(TYPES);

function roll(rng) {
  const id = IDS[Math.floor(rng() * IDS.length)];
  return { id, skill: Math.round((TYPES[id].skill + (rng() - 0.5) * 0.1) * 100) / 100, seed: Math.floor(rng() * 1e6) };
}
const T = (p) => (p && p.persona && TYPES[p.persona.id]) || null;
function f(p, key, dflt) { const t = T(p); return t && t[key] !== undefined ? t[key] : dflt; }
// poids d'un projet selon le groupe, avec une part de hasard stable pour le type chaos
function grpWeight(p, grp) {
  const t = T(p); if (!t) return 1;
  if (t.wild) return 0.5 + (((p.persona.seed + String(grp).length * 977 + (grp || "z").charCodeAt(0) * 31) % 100) / 50);
  return t.grp[grp] || 1;
}
// le train de vie visé selon la fortune, sans jamais forcer un robot à se ruiner
function lifestyleFor(p, income) {
  const t = T(p); if (!t) return null;
  const rich = (p.cash || 0) > Math.max(30000, income * 1.5);
  if (t.life === "folie") return rich ? "folie" : "normal";
  if (t.life === "luxe") return rich ? "luxe" : "normal";
  return t.life;
}
const tag = (p) => { const t = T(p); return t ? { ic: t.ic, l: t.l, adj: t.adj } : null; };
module.exports = { TYPES, IDS, roll, T, f, grpWeight, lifestyleFor, tag };
