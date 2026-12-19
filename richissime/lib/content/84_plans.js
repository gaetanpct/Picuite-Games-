// ============================================================
// RICHISSIME DESTINY — Les plans d'investissement lancés par un joueur
// Un joueur lance un plan, les autres le reçoivent sans savoir d'où il vient. Quand le plan marche, celui qui l'a lancé s'enrichit.
// Quand il échoue, il rembourse une partie de ce que les autres ont perdu. Tous les textes évitent les deux-points.
// ============================================================
const { ev, O, C: Ch, D } = require("../kit");
const CO = require("../core");
const STK = require("../stake");

const PLAN = (g, x) => (g.plans || {})[x.vals.plan];
const GOOD = (p, x, g) => { const pl = PLAN(g, x); return pl && pl.success ? 1 : 0; };
const BAD = (p, x, g) => { const pl = PLAN(g, x); return pl && pl.success ? 0 : 1; };

const OPENERS = [
  "Un ancien camarade de promo, aujourd'hui dans la finance, t'envoie un message sobre. Il a monté un petit tour de table pour une société qu'il suit depuis deux ans. Les chiffres sont joints, détaillés. Ticket d'entrée de $mise.",
  "Un conseiller en gestion de patrimoine te rappelle. Un dossier est resté ouvert et il pense à toi. Une opération a une fenêtre de quelques jours, avec un ticket de $mise.",
  "Une collègue te glisse à la machine à café qu'un fonds discret recherche quelques investisseurs de confiance. Elle y est déjà, elle te montre son relevé. Il faut $mise pour entrer.",
  "Tu reçois un dossier d'une page, bien écrit, sur une entreprise qui ouvre un nouveau marché. Deux anciens clients se portent garants. Ticket de $mise.",
  "Un voisin à l'air tranquille te propose un projet immobilier à plusieurs, des travaux, une revente dans l'année. Il demande $mise.",
  "Un ami d'ami, que tu as croisé à un mariage, te reparle d'un projet dont il t'avait touché un mot. Cette fois il a des chiffres, un notaire et un calendrier. Il faut $mise.",
  "Une opération rare t'est proposée avant tout le monde, sans publicité. Le texte est franc sur les risques, et sur ce qu'on peut gagner. Ticket de $mise.",
  "Un client satisfait te recommande un jeune fondateur qui lève de l'argent. Le produit existe, il tourne déjà un peu. Il cherche des petits tickets, comme $mise.",
];
ev("plan_invest", {
  chainOnly: true, once: false, tags: ["argent"], ic: "📈💬", roll: { mise: (p) => Math.max(200, Math.min(Math.floor(p.cash * 0.3), Math.round(p.cash * 0.2 / 100) * 100)) },
  t: (p, x) => OPENERS[(x.vals.v || 0) % OPENERS.length],
  c: (p, x) => {
    const full = x.vals.mise, half = Math.max(100, Math.round(full / 2 / 50) * 50);
    const mk = (amount) => [
      O(GOOD, "Le plan tient ses promesses. Ton argent travaille bien, tu récupères plus que ta mise.", { run: (pp, xx, g) => settle(pp, xx, g, amount, true), bonheur: 4 }),
      O(BAD, "Le plan tourne court, la société cale et l'argent s'évapore en frais. Tu perds une grande part de ta mise.", { run: (pp, xx, g) => settle(pp, xx, g, amount, false), bonheur: -4 }),
    ];
    return [
      Ch("Entrer avec la mise complète", "💶", mk(full), { cost: full, risk: 3 }),
      Ch("Entrer avec la moitié", "🪙", mk(half), { cost: half, risk: 2 }),
      D("Passer", "🙅", "Tu remercies poliment. Tu ne sauras jamais ce que ça aurait donné, mais tu dors tranquille.", { prudent: 1 }),
    ];
  },
});

function settle(p, x, g, amount, win) {
  const pl = PLAN(g, x); if (!pl) return;
  const L = g.players[pl.from];
  const SK = require("../socialkit");
  pl.invested += amount; pl.investors = (pl.investors || 0) + 1;
  if (win) {
    const back = Math.round(amount * pl.mult);
    p.cash += back;
    const gain = Math.max(0, back - amount); const com = Math.round(gain * 0.25);
    if (L && L.alive) { L.cash += com; L.yearLog.push("📈 Ton plan rapporte " + CO.fmt(back - amount) + " à " + p.name + ", et ta commission est de " + CO.fmt(com) + "."); SK.touch(g, L.seat, p.seat, { aff: 3 }); }
    p.yearLog.push("📈 Le plan reçu cette année rapporte " + CO.fmt(back - amount) + " net.");
  } else {
    const refund = Math.round(amount * 0.6);
    if (L && L.alive) {
      const paid = STK.settle(L, p, refund);
      L.yearLog.push("📉 Ton plan échoue. Tu rembourses " + CO.fmt(paid) + " à " + p.name + ", qui avait investi " + CO.fmt(amount) + ".");
      p.yearLog.push("📉 Le plan reçu cette année a échoué, " + L.name + " te rembourse " + CO.fmt(paid) + ".");
      p.stats.repute = CO.clamp(p.stats.repute, 0, 100);
      SK.touch(g, L.seat, p.seat, { riv: 6, aff: -5 });
      L.stats.repute = CO.clamp(L.stats.repute - 3, 0, 100);
    } else p.cash += 0;
  }
}
