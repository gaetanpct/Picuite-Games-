// ============================================================
// RICHISSIME DESTINY — Mises entre joueurs
// Une mise peut dépasser l'argent du compte. Dans ce cas on vend d'abord les placements faciles à vendre.
// Jamais la maison, l'entreprise ni les biens, ils restent hors de portée d'un pari.
// ============================================================
const R = require("./rules");

const isLiquid = (a) => !!(a && a.value > 0 && !a.partnerCompany && (R.ASSET_KINDS[a.kind] || {}).liquid);
// ce qu'un joueur peut vraiment mettre sur la table
function liquidity(p) {
  const cash = Math.max(0, Math.floor(p.cash));
  const inv = (p.assets || []).filter(isLiquid).reduce((s, a) => s + a.value, 0);
  return Math.floor(cash + inv);
}
// paie une somme, argent du compte d'abord, ensuite les placements. Rend ce qui a vraiment été payé.
function take(p, amount) {
  let need = Math.max(0, Math.floor(amount));
  let paid = 0;
  const fromCash = Math.min(need, Math.max(0, Math.floor(p.cash)));
  p.cash -= fromCash; paid += fromCash; need -= fromCash;
  if (need > 0) {
    const inv = (p.assets || []).filter(isLiquid).sort((a, b) => b.value - a.value);
    for (const a of inv) {
      if (need <= 0) break;
      const t = Math.min(a.value, need);
      a.value -= t; if (a.cost) a.cost = Math.max(0, a.cost - t * (a.cost / (a.value + t || 1)));
      paid += t; need -= t;
    }
    p.assets = p.assets.filter((a) => a.value > 0 || a.income || a.partnerCompany || !a.pool);
  }
  return Math.floor(paid);
}
// le perdant paie le gagnant
function settle(loser, winner, amount) {
  const paid = take(loser, amount);
  winner.cash += paid;
  return paid;
}
// arrondi lisible d'une mise
function nice(v) {
  v = Math.floor(v);
  if (v >= 100000) return Math.round(v / 1000) * 1000;
  if (v >= 10000) return Math.round(v / 500) * 500;
  if (v >= 1000) return Math.round(v / 100) * 100;
  return Math.round(v / 10) * 10;
}
module.exports = { liquidity, take, settle, nice, isLiquid };
