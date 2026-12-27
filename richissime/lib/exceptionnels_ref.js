// ============================================================
// RICHISSIME DESTINY — Les montants des situations exceptionnelles suivent la partie en cours
// Les gains sont proportionnels au patrimoine moyen des joueurs encore en vie autour de la table, avec un plancher
// absolu qui ne bouge jamais, quel que soit le moment de la partie. Un ballon d'or rapporte donc au moins son plancher
// même quand la table est pauvre, et beaucoup plus quand la table est riche.
// Les pertes suivent la même idée. Elles sont proportionnelles à la table avec un minimum absolu, limité à ce que le joueur
// possède sur le poste touché, et un maximum qui grandit avec la table pour ne jamais détruire d'un coup une fortune démesurée.
// Les bornes écrites dans chaque situation sont celles d'une partie moyenne. Le plancher est la borne basse telle quelle,
// le plafond est la borne haute, mise à l'échelle quand la table est plus riche que REFECO.
// ============================================================
const C = require("./core");
const clamp = C.clamp;

let G = null;
const use = (g) => { if (g) G = g; };
const REFECO = 5000000;      // patrimoine moyen supposé par les bornes écrites dans les situations
const BIG = 1000000;         // une situation dont la borne haute atteint ce seuil est une grosse situation
const BIG_FLOOR = 150000;    // plancher absolu minimal d'un gain de grosse situation
const NEG_MIN = 200000;      // une perte vaut au moins cela, dans la limite de ce que le joueur possède sur le poste touché
const NEG_CAP = 1.2;         // une perte ne dépasse jamais 120 pour cent de la moyenne du plateau, ni quatre fois le minimum
const negCap = () => Math.max(NEG_CAP * ref(), 4 * NEG_MIN);

function ref() {
  const al = ((G && G.players) || []).filter((p) => p.alive);
  if (!al.length) return 100000;
  const m = al.reduce((s, p) => s + Math.max(0, C.netWorth(p)), 0) / al.length;
  return Math.max(25000, m);
}
function rnd(v) {
  const a = Math.abs(v);
  const step = a >= 200000 ? 1000 : a >= 20000 ? 500 : 100;
  return Math.round(v / step) * step;
}
// gain. f est la part de la moyenne du plateau, lo le plancher absolu, hi le plafond d'une partie moyenne
// La référence est la moyenne de la table, mais un joueur déjà très riche voit les montants grandir avec sa propre fortune
// (30 pour cent de son patrimoine), pour qu'un événement rare reste marquant quand on pèse dix millions à une table qui en pèse trois.
// À l'inverse, un joueur pauvre ne touche jamais plus de douze fois le million de base ou de sa fortune, même si un milliardaire
// fait grimper la moyenne de la table.
function sum(p, f, lo, hi) {
  const R = Math.max(ref(), p ? 0.3 * Math.max(0, C.netWorth(p)) : 0);
  const fl = hi >= BIG ? Math.max(lo, BIG_FLOOR) : lo;
  let cap = Math.max(hi, hi * R / REFECO, fl * 2);
  if (p) cap = Math.min(cap, Math.max(fl * 2, 12 * Math.max(1000000, C.netWorth(p))));
  return rnd(clamp(R * f, fl, cap));
}
// dépense ou coût. Proportionnel à la table, plafonné et jamais plus que ce que le joueur peut payer
function cost(p, f, lo, hi) {
  const R = ref();
  const fl = lo * 0.3;
  const cap = Math.min(Math.max(hi, hi * R / REFECO, fl * 2), negCap());
  const afford = Math.max(0, p.cash) + 0.25 * Math.max(0, C.netWorth(p));
  return rnd(Math.min(clamp(R * f, fl, cap), afford));
}
// perte frappant d'un coup une part d'un avoir. raw est la perte prévue, avail ce que le joueur possède sur ce poste
function loss(raw, avail) {
  const fl = Math.min(NEG_MIN, 0.7 * Math.max(0, avail));
  return Math.round(Math.max(0, Math.min(Math.max(raw, fl), negCap(), Math.max(0, avail))));
}
// coefficient à appliquer à chaque morceau quand la perte est répartie sur plusieurs avoirs
function lossScale(rawTotal, availTotal) {
  if (rawTotal <= 0) return 1;
  return loss(rawTotal, availTotal) / rawTotal;
}
// gain tiré d'un avoir existant, avec un plancher absolu et un plafond qui suit la table
function boost(v, hi, lo) {
  const R = Math.max(ref(), v / 3);
  const fl = lo || BIG_FLOOR;
  return rnd(clamp(v, fl, Math.max(hi, hi * R / REFECO, fl * 2)));
}
module.exports = { use, ref, sum, cost, loss, lossScale, boost, negCap, REFECO };
