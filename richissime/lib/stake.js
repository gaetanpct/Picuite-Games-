// ============================================================
// RICHISSIME DESTINY — Mises entre joueurs
// Une mise peut dépasser l'argent du compte. Dans ce cas on vend d'abord les placements faciles à vendre, puis la banque prête le reste.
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
// ce qu'un joueur peut risquer sur un pari, argent du compte et placements, puis une partie de son patrimoine.
// Au-delà de l'argent disponible, la différence est empruntée à la banque si le pari est perdu.
function capacity(p) {
  const liq = liquidity(p);
  let net = 0;
  try { net = Math.floor(require("./core").netWorth(p)); } catch (e) { net = 0; }
  // un robot flambeur accepte de s'endetter pour jouer, même s'il est déjà dans le rouge
  let extra = 0;
  if (p.bot || p.auto) { const d = require("./persona").f(p, "debt", 0.2) * (p.aiStyle === "enfer" ? 1.8 : p.aiStyle === "sage" ? 0.6 : 1); extra = d * (net > 0 ? net * 0.5 : 15000); }
  return Math.max(liq, net > 0 ? net : 0, Math.floor(liq + extra));
}
// le perdant paie le gagnant. Ce qui manque est emprunté, le gagnant touche la somme entière.
function settle(loser, winner, amount) {
  const want = Math.max(0, Math.floor(amount));
  const paid = take(loser, want);
  const short = want - paid;
  if (short > 0) { loser.debt = (loser.debt || 0) + short; if (loser.yearLog) loser.yearLog.push("🏦 Pour payer sa dette de jeu, tu empruntes " + require("./core").fmt(short) + " à la banque."); }
  winner.cash += want;
  return want;
}
// arrondi lisible d'une mise
function nice(v) {
  v = Math.floor(v);
  if (v >= 100000) return Math.round(v / 1000) * 1000;
  if (v >= 10000) return Math.round(v / 500) * 500;
  if (v >= 1000) return Math.round(v / 100) * 100;
  return Math.round(v / 10) * 10;
}
module.exports = { liquidity, capacity, take, settle, nice, isLiquid };
