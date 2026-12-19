// Jeux d'argent et défis entre joueurs. Ils apparaissent de temps en temps, avec une mise choisie par celui qui propose.
const { reg } = require("../socialkit");
const STK = require("../stake");

const liq2 = (n) => (g, A, B) => Math.min(STK.liquidity(A), STK.liquidity(B)) >= n;

reg({ id: "des_menteur", grp: "jeu", ic: "🎲", l: "Jouer aux dés du menteur", d: "Quatre dés cachés dans un gobelet. On annonce à tour de rôle, et on peut crier « menteur ». Un seul tour, et la mise que tu choisis est en jeu.",
  stake: true, ages: [16, 110], w: 9, cool: 1, coolPair: 2, ok: liq2(200),
  yes: [{ w: 1, a: {}, b: {}, ta: "Tu poses le gobelet sur la table, face à $B, avec un air parfaitement innocent.", tb: "$A te propose les dés du menteur. Tu secoues le gobelet.", bond: { aff: 2, riv: 1 }, special: "mini_menteur" }],
  no: { ta: "$B n'a pas envie de se faire plumer aux dés.", bond: { aff: -1 } } });

reg({ id: "duel_portefeuille", grp: "argent", ic: "📈", l: "Lancer un duel de portefeuille", d: "Chacun choisit en secret un placement, du livret aux cryptos. Le meilleur rendement de l'année gagne, et l'écart se paie sur la mise que tu choisis.",
  stake: true, ages: [21, 100], w: 7, cool: 2, coolPair: 3, ok: liq2(1000),
  yes: [{ w: 1, a: {}, b: {}, ta: "Toi et $B jouez chacun votre portefeuille, en secret, jusqu'au bilan.", tb: "$A te défie sur un placement. Tu choisis ton camp.", bond: { aff: 1, riv: 2 }, special: "mini_portefeuille" }],
  no: { ta: "$B préfère garder ses placements pour lui.", bond: { aff: -1 } } });

reg({ id: "quete_duo", grp: "delire", ic: "🗺️", l: "Partir en quête secondaire", d: "Trois étapes avec des choix, chacun de son côté. Celui qui fait les meilleurs choix gagne la mise, ou l'honneur si tu ne mets rien.",
  stake: "opt", ages: [10, 100], w: 8, cool: 1, coolPair: 2,
  yes: [{ w: 1, a: {}, b: {}, ta: "Toi et $B partez chacun de votre côté pour une aventure. Seul le meilleur rentre vainqueur.", tb: "$A te lance dans une quête. Il n'y aura qu'un seul vainqueur.", bond: { aff: 2, riv: 1 }, special: "mini_quete" }],
  no: { ta: "$B n'a pas le temps pour une aventure.", bond: { aff: -1 } } });

reg({ id: "quitte_double", grp: "jeu", ic: "🔥", l: "Proposer quitte ou double", d: "Tu as gagné contre lui l'an dernier. Tu lui proposes de rejouer le même jeu avec le double en jeu.",
  ages: [14, 110], w: 25, cool: 0, coolPair: 0, prio: 0,
  ok: (g, A, B) => (g.lostGames || []).some((x) => x.winner === A.seat && x.loser === B.seat && x.round === g.round - 1 && !x.used2 && x.amount > 0 && ((g.round * 7 + A.seat * 3 + B.seat * 5) % 10) < 7), fit: () => 3,
  yes: [{ w: 1, a: {}, b: {}, ta: "Tu lances un quitte ou double à $B. Les mises doublent.", tb: "$A veut un quitte ou double. Tu veux te refaire.", bond: { aff: 1, riv: 2 }, special: "quitte_double" }],
  no: { ta: "$B refuse de rejouer et préfère garder sa défaite.", bond: { aff: -1 } } });

reg({ id: "debaucher_associe", grp: "coup_bas", ic: "🧲", l: "Débaucher l'associé d'un autre joueur", d: "Tu offres une prime à quelqu'un pour qu'il quitte sa société commune et monte la tienne. Son ancien associé n'apprécie pas.",
  stake: true, hostile: true, ages: [21, 100], w: 7, cool: 3, coolPair: 4, ok: (g, A, B) => (g.companies || []).some((co) => !co.dead && (co.a === B.seat || co.b === B.seat) && co.a !== A.seat && co.b !== A.seat) && STK.liquidity(A) >= 3000,
  yes: [{ w: 1, a: {}, b: { bonheur: 4 }, ta: "$B accepte ta prime et quitte son ancienne société pour monter une affaire avec toi.", tb: "Tu acceptes l'offre de $A et tu claques la porte de ton ancienne société.", bond: { aff: 4 }, special: "debauche" }],
  no: { ta: "$B reste fidèle à son associé et refuse ta prime.", bond: { aff: -2 } } });

reg({ id: "lancer_plan", grp: "argent", ic: "📣", l: "Lancer un plan d'investissement", d: "Tous les autres joueurs recevront ton plan cette année, sans savoir que c'est toi. Tu mets une somme de départ. Si le plan marche, tu gagnes beaucoup, avec une commission sur ce que les autres touchent. S'il échoue, tu perds ta mise et tu rembourses une partie de leurs pertes.",
  stake: true, all: true, mode: "direct", ages: [21, 100], w: 7, cool: 3, coolPair: 0, ok: (g, A, B) => STK.liquidity(A) >= 3000 && g.alivePlayers().some((q) => q !== A && q.age >= 18),
  direct: [{ w: 1, a: {}, b: {}, ta: "Ton plan d'investissement est lancé, sous couvert d'anonymat.", tb: "Un contact t'a laissé une opportunité d'investissement, tu la verras passer cette année.", bond: {}, special: "plan_invest" }] });
