// ============================================================
// RICHISSIME DESTINY — Les suites des gestes envers les proches
// Chaque geste important envers un ami ou un amour plante une scène qui revient quelques années plus tard.
// Elles lisent ce que le geste a laissé sur la personne (n.mem). Tous les textes évitent les deux-points.
// ============================================================
const { ev, O, C, D } = require("../kit");
const CO = require("../core");

const PR = (x) => x.slots.proche;
const alive = (x) => !!(PR(x) && PR(x).alive);
const G = (n, m, f) => (n && n.gender === "f" ? f : m);
const mem = (n) => (n.mem = n.mem || {});
const clamp = CO.clamp;
// même échelle de prix que dans proche.js
function unit(p) {
  const inc = p.job ? (p.job.salary || 0) : 0;
  const base = Math.max(inc, 0.012 * Math.max(0, CO.netWorth(p)), 3000);
  return clamp(Math.round(base / 40 / 10) * 10, 30, 40000);
}
const price = (p, k) => (p.age < 16 ? clamp(Math.round(k * unit(p) * 0.2 / 5) * 5, 5, 60) : Math.max(10, Math.round(k * unit(p) / 10) * 10));
function pay(p, amt) { const have = Math.max(0, p.cash); if (have >= amt) p.cash -= amt; else { p.cash -= have; p.debt += amt - have; } }
const PS = (p) => require("../pro").state(p);

// ---------- un coup de main rendu, ou pas ----------
ev("proche_remboursement", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "💶🤝",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return "En triant de vieux papiers, tu retrouves la trace de ce que tu avais avancé à $proche. Il n'y a plus personne à qui le demander.";
    if (n.close >= 40) return "$proche te retrouve avec une enveloppe à la main. « Je ne t'ai pas oublié. Sans toi, je ne m'en serais pas sorti{$proche:|e}. »";
    return "Cela fait des années que $proche esquive le sujet de l'argent que tu lui as avancé. Vous vous croisez ce matin, et {$proche:il|elle} détourne les yeux.";
  },
  c: (p, x) => {
    const n = PR(x), amt = n && mem(n).pret ? mem(n).pret.amt : 0;
    if (!n || !n.alive) return [D("Passer l'éponge", "🕯️", "Tu ranges le papier. Certaines dettes se règlent autrement.", { bonte: 2, bonheur: -1 })];
    if (n.close >= 40) return [
      D("Reprendre ton argent", "💰", "Tu comptes les billets en souriant. Un vrai ami, c'est quelqu'un qui rend.", { rel: { proche: 5 }, run: (pp) => { pp.cash += amt; mem(n).pret = null; } }),
      D("Lui dire de tout garder", "🎁", "$proche proteste, puis finit par te serrer dans ses bras. Ça vaut plus que la somme.", { rel: { proche: 16 }, bonte: 3, repute: 1, run: () => { mem(n).pret = null; } }),
    ];
    return [
      C("Lui réclamer l'argent", "🧾", [
        O(0.6, "$proche a payé, sans un regard. Le compte est bon, l'ambiance beaucoup moins.", { rel: { proche: -8 }, run: (pp) => { pp.cash += amt; mem(n).pret = null; } }),
        O(0.4, "La discussion tourne à la dispute, devant tout le monde. Tu ne reverras pas un centime.", { rel: { proche: -22 }, repute: -1, run: () => { mem(n).pret = null; } }),
      ], { risk: 2 }),
      D("Laisser tomber", "🤷", "Tu décides que l'argent n'en vaut pas la peine. Tu gardes surtout un goût amer.", { rel: { proche: 2 }, bonte: 2, bonheur: -1, run: () => { mem(n).pret = null; } }),
    ];
  },
});

// ---------- l'argent qu'on doit à un ami ----------
ev("proche_dette", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "🧾😬",
  t: (p, x) => (alive(x) ? "$proche te demande, avec beaucoup de délicatesse, où en est l'argent que tu lui dois. Rien ne presse, dit {$proche:il|elle}, mais le sujet est sur la table." : "En rangeant tes affaires, tu retrouves le mot qui accompagnait l'argent prêté par $proche. Il n'y a plus personne pour te le réclamer."),
  c: (p, x) => {
    const n = PR(x), amt = n && mem(n).dette ? mem(n).dette.amt : 0;
    if (!n || !n.alive) return [
      D("Faire un don en son nom", "🕊️", "Tu verses la somme à une association que {$proche:il|elle} aimait.", { bonte: 3, bonheur: 1, run: (pp) => { pay(pp, amt); mem(n).dette = null; } }),
      D("Garder le silence", "🤐", "Personne ne saura jamais. Toi, si.", { honnete: -2, run: () => { mem(n).dette = null; } }),
    ];
    return [
      D("Tout rembourser", "✅", "Tu rends chaque centime. $proche te dit que ce n'était pas la peine, et que ça fait plaisir quand même.", { rel: { proche: 12 }, honnete: 2, run: (pp) => { pay(pp, amt); mem(n).dette = null; } }),
      D("Rembourser la moitié et demander du temps", "⏳", "$proche accepte sans broncher. Le reste attendra encore un peu.", { rel: { proche: 3 }, run: (pp) => { pay(pp, Math.round(amt / 2)); mem(n).dette = { amt: Math.round(amt / 2), age: pp.age }; }, later: { id: "proche_dette", in: [2, 4], keep: true, because: "de ne rembourser que la moitié de ta dette envers $proche" } }),
      D("Laisser traîner", "🙈", "Tu changes de sujet. $proche n'insiste pas, mais s'en souvient.", { rel: { proche: -16 }, repute: -2, honnete: -2, later: { id: "proche_dette", in: [2, 4], keep: true, because: "de laisser traîner ta dette envers $proche" } }),
    ];
  },
});

// ---------- le projet d'un proche ----------
ev("proche_projet_suite", {
  chainOnly: true, once: false, tags: ["travail"], ic: "🚀",
  t: (p, x) => {
    const n = PR(x), pj = n && mem(n).proj;
    if (!n || !n.alive || !pj) return "Un vieux dossier te rappelle le projet que tu avais soutenu autrefois. Il n'a pas eu de suite.";
    if (pj.ok) return "Le projet de $proche a décollé. L'affaire tourne bien, la presse locale en parle, et {$proche:il|elle} te cite dans chaque interview.";
    return "Le projet de $proche n'a pas survécu. Les clients se sont faits rares, les portes se sont fermées une à une, et {$proche:il|elle} vient te l'annoncer, abattu{$proche:|e}.";
  },
  c: (p, x) => {
    const n = PR(x), pj = n && mem(n).proj;
    if (!n || !n.alive || !pj) return [D("Tourner la page", "📕", "Certaines idées restent des idées.", { bonheur: 0 })];
    const gain = Math.round(pj.mise * pj.mult);
    if (pj.ok && pj.mise > 0) return [
      D("Encaisser ta part", "💰", "Ta mise rapporte bien plus qu'un placement sage. $proche tient à ce que tu aies ta part.", { rel: { proche: 6 }, repute: 1, run: (pp) => { pp.cash += gain; mem(n).proj = null; } }),
      D("Tout réinvestir", "🔁", "Tu laisses ta part dans l'aventure. Le pari continue, plus gros qu'avant.", { rel: { proche: 12 }, run: (pp) => { mem(n).proj = { mise: gain, ok: Math.random() < 0.5, mult: 1.8, age: pp.age }; }, later: { id: "proche_projet_suite", in: [3, 6], keep: true, because: "de tout réinvestir dans le projet de $proche" } }),
      D("Lui laisser tout", "🎁", "$proche n'en revient pas. Une amitié comme ça ne s'achète pas.", { rel: { proche: 18 }, bonte: 3, repute: 2, run: () => { mem(n).proj = null; } }),
    ];
    if (pj.ok) return [
      D("Te réjouir avec " + "{$proche:lui|elle}", "🥂", "Vous trinquez. Ce que tu as donné en temps vous a rapprochés.", { rel: { proche: 10 }, bonheur: 4, run: () => { mem(n).proj = null; } }),
      D("Profiter de son carnet d'adresses", "📇", "{$proche:Il|Elle} t'ouvre quelques portes. Tu n'as pas à le demander deux fois.", { rel: { proche: 3 }, repute: 2, run: (pp) => { PS(pp).net = Math.min(100, PS(pp).net + 6); mem(n).proj = null; } }),
    ];
    if (pj.mise > 0) return [
      D("Passer l'éponge", "🤝", "Tu perds ta mise, tu gardes l'ami. Pas la pire des affaires.", { rel: { proche: 12 }, bonte: 3, run: () => { mem(n).proj = null; } }),
      D("Réclamer ce qu'il reste", "🧾", "Tu récupères quelques miettes, et une amitié sérieusement abîmée.", { rel: { proche: -18 }, repute: -1, run: (pp) => { pp.cash += Math.round(pj.mise * 0.3); mem(n).proj = null; } }),
      D("L'aider à rebondir", "🪜", "Tu l'aides à retrouver un emploi. Il s'en souviendra.", { rel: { proche: 15 }, bonte: 2, run: () => { mem(n).proj = null; } }),
    ];
    return [
      D("Le consoler", "🫂", "Ça n'a pas marché, mais vous avez essayé ensemble. C'est déjà beaucoup.", { rel: { proche: 9 }, bonte: 1, run: () => { mem(n).proj = null; } }),
      D("Lui proposer de recommencer autrement", "💡", "Quelques semaines plus tard, une nouvelle idée est sur la table.", { rel: { proche: 6 }, creatif: 2, run: () => { mem(n).proj = null; } }),
    ];
  },
});

// ---------- un emploi recommandé ----------
ev("proche_emploi_suite", {
  chainOnly: true, once: false, tags: ["travail"], ic: "💼",
  t: (p, x) => {
    const n = PR(x), r = n && mem(n).reco;
    if (!n || !n.alive || !r) return "Un ancien collègue te parle d'un candidat que tu avais soutenu. Tu ne sais plus très bien ce qu'il est devenu.";
    if (r.ok) return "$proche s'épanouit dans son nouveau travail, et ne manque pas de dire à qui veut l'entendre que c'est grâce à toi.";
    return "Le passage de $proche dans son nouveau poste s'est mal terminé, et ton nom revient dans les conversations. On te demande si tu savais à qui tu avais affaire.";
  },
  c: (p, x) => {
    const n = PR(x), r = n && mem(n).reco;
    if (!n || !n.alive || !r) return [D("Passer à autre chose", "🚶", "Tu avais d'autres soucis.", { bonheur: 0 })];
    if (r.ok) return [
      D("Accepter ses remerciements", "😊", "Un dîner, un bouquet, des mots sincères. Ça fait chaud au cœur.", { rel: { proche: 8 }, repute: 2, bonheur: 3, run: () => { mem(n).reco = null; } }),
      D("Lui demander un service en retour", "🤝", "Il n'y a pas de honte à demander. Une porte s'ouvre de son côté.", { rel: { proche: 2 }, run: (pp) => { PS(pp).net = Math.min(100, PS(pp).net + 6); pp.cash += price(pp, 0.5); mem(n).reco = null; } }),
    ];
    return [
      D("Assumer ta part", "🙋", "Tu dis que tu l'avais recommandé et que tu en portes une part. On t'en sait gré.", { rel: { proche: 10 }, honnete: 2, repute: -1, run: () => { mem(n).reco = null; } }),
      D("Te désolidariser", "🙅", "Tu expliques que tu ne le connaissais pas si bien. Le message est reçu, par tout le monde.", { rel: { proche: -16 }, honnete: -2, run: () => { mem(n).reco = null; } }),
    ];
  },
});

// ---------- celui qui était là revient quand il le faut ----------
ev("proche_soutien_suite", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "🫂",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return "Tu repenses à tout ce que {$proche:il|elle} avait fait pour toi, et tu regrettes de ne pas lui avoir dit à quel point ça comptait.";
    if (p.stats.bonheur < 50) return "Tu traverses une mauvaise passe, et c'est $proche qui sonne à ta porte sans prévenir. « Tu as été là pour moi, c'est mon tour. »";
    return "Au milieu d'une belle année, $proche t'appelle. « Je pensais à toi. Tu as été là quand j'en avais besoin, et je ne l'ai pas oublié. »";
  },
  c: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return [D("Lui écrire une lettre qui ne partira pas", "✉️", "Tu y mets tout ce que tu n'as jamais dit.", { bonte: 2, bonheur: 1 })];
    if (p.stats.bonheur < 50) return [
      D("Te laisser porter", "🤲", "Tu parles longtemps. Quelque chose se desserre en toi.", { rel: { proche: 9 }, bonheur: 9, sante: 1, run: () => { mem(n).soutien = null; } }),
      D("Faire comme si tout allait bien", "🙂", "Tu as trop de fierté pour tout dire. $proche voit clair, et reste quand même.", { rel: { proche: 4 }, courage: 1, bonheur: 2, run: () => { mem(n).soutien = null; } }),
    ];
    return [
      D("Le fêter ensemble", "🥂", "Un restaurant, un bon vin, des souvenirs. La soirée dure longtemps.", { rel: { proche: 9 }, bonheur: 5, run: () => { mem(n).soutien = null; } }),
      D("Lui rendre la pareille", "🎁", "Tu lui prépares une belle surprise. Vous êtes quittes, ce qui n'a jamais fait de mal à personne.", { rel: { proche: 6 }, bonte: 2, repute: 1, run: () => { mem(n).soutien = null; } }),
    ];
  },
});

// ---------- un secret confié ----------
ev("proche_confidence_suite", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "🤫",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return "Il y a longtemps, tu t'étais confié à $proche. Tu te demandes parfois ce qu'il est advenu de ce secret, maintenant que {$proche:il|elle} n'est plus là.";
    if (n.close >= 55) return "Un soir, $proche fait allusion, très discrètement, à ce que tu lui avais confié autrefois. Personne d'autre ne l'a jamais su, et {$proche:il|elle} tient à ce que tu le saches.";
    return "Dans un dîner, quelqu'un fait une remarque qui ne peut venir que d'un endroit. Le secret que tu avais confié à $proche circule maintenant autour de toi.";
  },
  c: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return [D("Laisser ce secret reposer", "🕯️", "Certaines choses ne se disent qu'une fois.", { bonheur: 0 })];
    if (n.close >= 55) return [
      D("Le remercier", "🙏", "Un simple merci, qui en dit long. Vous vous comprenez sans parler.", { rel: { proche: 8 }, honnete: 1, bonheur: 2, run: () => { mem(n).confidence = null; } }),
      D("Lui confier autre chose", "🗝️", "Tu lui en dis davantage, et ça te soulage plus que prévu.", { rel: { proche: 11 }, bonheur: 3, later: { id: "proche_confidence_suite", in: [4, 10], keep: true, because: "de confier encore un secret à $proche" }, run: () => { mem(n).confidence = 1; } }),
    ];
    return [
      D("Lui demander des comptes", "😠", "$proche jure que ce n'est pas lui. Tu n'es pas sûr{|e} de le croire, et l'ambiance s'en ressent.", { rel: { proche: -18 }, repute: -2, run: () => { mem(n).confidence = null; } }),
      D("Assumer publiquement", "🎤", "Tu prends les devants et tu dis les choses toi-même. Ça fait moins mal que prévu, et on respecte ta franchise.", { courage: 3, honnete: 3, repute: 2, bonheur: -1, rel: { proche: -6 }, run: () => { mem(n).confidence = null; } }),
      D("Couper les ponts", "✂️", "Ce n'était pas la première fois. Tu fermes la porte, pour de bon.", { drop: "proche", bonheur: -3, courage: 1, run: () => { mem(n).confidence = null; } }),
    ];
  },
});

// ---------- un souvenir de voyage ----------
ev("proche_souvenir", {
  chainOnly: true, once: false, tags: ["souvenir"], ic: "📸",
  t: (p, x) => (alive(x) ? "Une photo de votre voyage avec $proche te retombe entre les mains. Vous aviez l'air heureux{$proche:|ses}, ce jour-là. Ça fait longtemps." : "Une photo de ton voyage avec $proche te retombe entre les mains. Tu souris, puis tu restes un long moment immobile."),
  c: (p, x) => (alive(x) ? [
    C("Organiser de nouveaux voyages ensemble", "🧳", [
      O(0.8, "Vous retrouvez le même plaisir qu'avant, avec le recul en plus. Un grand moment.", { rel: { proche: 12 }, bonheur: 7, sante: 1 }),
      O(0.2, "Rien ne se passe comme dans le souvenir. Vous vous reprochez de vouloir rejouer le passé.", { rel: { proche: -3 }, bonheur: -1 }),
    ], { cost: (p2) => price(p2, 3) }),
    D("Lui envoyer la photo", "📲", "La réponse arrive en quelques secondes. Elle est pleine d'émojis, et ça te suffit.", { rel: { proche: 5 }, bonheur: 2 }),
  ] : [
    D("L'encadrer", "🖼️", "Elle trouve une place dans le salon.", { bonheur: 2, bonte: 1 }),
    D("La ranger avec les autres", "📦", "Il y a des jours pour se souvenir, et des jours pour avancer.", { prudent: 1 }),
  ]),
});

// ---------- après une conversation sur l'avenir du couple ----------
ev("proche_avenir_suite", {
  chainOnly: true, once: false, tags: ["amour"], ic: "🏡",
  t: (p, x) => {
    const n = PR(x), a = n && mem(n).avenir;
    if (!n || !n.alive || !p.partner || p.partner.npc !== n.id) return "Tu repenses à vos conversations sur l'avenir avec $proche. Certaines se sont réalisées, d'autres pas.";
    if (a === "projet") return "Le projet dont vous parliez avec $proche est devenu concret. Il manque seulement une décision, et peut-être un peu de courage.";
    return "Le désaccord dont vous parliez avec $proche n'a jamais disparu. Il revient un soir, au dîner, sans prévenir.";
  },
  c: (p, x) => {
    const n = PR(x), a = n && mem(n).avenir;
    if (!n || !n.alive || !p.partner || p.partner.npc !== n.id) return [D("Passer à autre chose", "🚶", "Ce n'est plus tout à fait d'actualité.", { bonheur: 0 })];
    if (a === "projet") return [
      C("Foncer ensemble", "🚀", [
        O(0.8, "Vous y êtes. L'aventure demande beaucoup d'énergie, et elle vous rapproche encore.", { rel: { proche: 12 }, bonheur: 9, run: () => { mem(n).avenir = null; } }),
        O(0.2, "L'élan se heurte à la réalité, aux factures et aux imprévus. Vous tenez bon, mais l'ambiance est tendue.", { rel: { proche: -2 }, bonheur: 1, run: () => { mem(n).avenir = null; } }),
      ], { cost: (pp) => price(pp, 4) }),
      D("Repousser encore", "⏳", "Vous vous dites que ce n'est pas le moment. $proche opine, un peu trop vite.", { rel: { proche: -6 }, prudent: 1, run: () => { mem(n).avenir = null; } }),
    ];
    return [
      D("Chercher un compromis", "🤝", "Chacun cède sur quelque chose. Ça n'enchante personne, mais ça tient.", { rel: { proche: 8 }, bonheur: 2, run: () => { mem(n).avenir = null; } }),
      D("Camper sur tes positions", "🧱", "Tu ne bouges pas, et $proche non plus. Le silence dure plusieurs jours.", { rel: { proche: -14 }, bonheur: -3, run: () => { mem(n).avenir = null; } }),
      D("Partir pour de bon", "🚪", "Vous aviez tout essayé. Tu fais ta valise, calmement.", { drop: "proche", bonheur: -5, courage: 2, later: { id: "proche_retour", in: [3, 9], keep: true, because: "de quitter $proche après un désaccord de fond" }, run: () => { mem(n).avenir = null; } }),
    ];
  },
});

// ---------- les années de mariage ----------
ev("proche_mariage_suite", {
  chainOnly: true, once: false, tags: ["amour"], ic: "💍",
  t: (p, x) => (alive(x) && p.partner && p.partner.npc === PR(x).id ? "Votre anniversaire de mariage approche. Avec $proche, vous avez traversé beaucoup de choses, et vous en êtes arrivés à la question du comment fêter ça." : "Un anniversaire de mariage passe, sans personne à tes côtés. Tu te souviens du jour où tu as dit oui."),
  c: (p, x) => (alive(x) && p.partner && p.partner.npc === PR(x).id ? [
    D("Renouveler vos vœux", "💒", "Une petite cérémonie, quelques amis, beaucoup d'émotion. Vous vous redites oui.", { rel: { proche: 14 }, bonheur: 9, repute: 1 }, { cost: (pp) => price(pp, 3) }),
    D("Offrir un voyage surprise", "✈️", "Valises faites en cachette, destination secrète. $proche pleure de rire dans l'avion.", { rel: { proche: 12 }, bonheur: 8, sante: 1 }, { cost: (pp) => price(pp, 4) }),
    D("Un dîner, simplement", "🕯️", "Vous n'avez pas besoin de grand chose. Vous êtes bien.", { rel: { proche: 5 }, bonheur: 3 }, { cost: (pp) => price(pp, 0.5) }),
  ] : [
    D("Lever ton verre en silence", "🥂", "À ce qui a été, et à ce qui reste.", { bonheur: 1, bonte: 1 }),
    D("Appeler un ami", "📞", "Tu n'as pas envie d'être seul{|e} ce soir. Il suffit d'un appel.", { bonheur: 3, sociable: 1 }),
  ]),
});

// ---------- la carrière d'un conjoint ----------
ev("proche_carriere_suite", {
  chainOnly: true, once: false, tags: ["amour"], ic: "📈",
  t: (p, x) => {
    const n = PR(x), pm = n && mem(n).promo;
    if (!n || !n.alive || !pm) return "Tu repenses à ce que ton couple a traversé côté carrière. Rien n'est jamais simple.";
    if (pm.rancune) return "$proche te ressort la fameuse opportunité refusée. « Je ne te l'ai jamais vraiment pardonné. » Le ton est calme, ce qui est pire.";
    if (pm.ok) return "La réussite professionnelle de $proche change la vie du foyer. De nouveaux horizons, de nouveaux revenus, et un emploi du temps qui ne ressemble plus au vôtre.";
    return "L'opportunité que $proche avait saisie n'a pas tenu ses promesses. {$proche:Il|Elle} s'en veut, et te regarde d'un air gêné.";
  },
  c: (p, x) => {
    const n = PR(x), pm = n && mem(n).promo;
    if (!n || !n.alive || !pm) return [D("Passer à autre chose", "🚶", "Chacun sa route.", { bonheur: 0 })];
    if (pm.rancune) return [
      D("T'excuser vraiment", "🙏", "Tu reconnais ton erreur, sans te chercher d'excuses. Ça fait du bien aux deux.", { rel: { proche: 12 }, honnete: 3, run: () => { mem(n).promo = null; } }),
      D("Te défendre", "🛡️", "Tu fais valoir tes raisons. Elles étaient valables, mais ça ne change rien à ce que {$proche:il|elle} ressent.", { rel: { proche: -10 }, run: () => { mem(n).promo = null; } }),
    ];
    if (pm.ok) return [
      D("Savourer cette réussite", "🥂", "Vous profitez de ce que vous avez construit. Les vacances sont plus belles.", { rel: { proche: 8 }, bonheur: 5, run: (pp) => { pp.cash += price(pp, 4); mem(n).promo = null; } }),
      D("Réclamer ta part de temps", "⏰", "Tu poses des limites, calmement. Il faut parfois se rappeler pourquoi on s'est mis ensemble.", { rel: { proche: 5 }, prudent: 1, bonheur: 1, run: () => { mem(n).promo = null; } }),
    ];
    return [
      D("Le soutenir sans reproche", "🫶", "Tu ne dis rien de mal. Cette année-là, tu étais son roc.", { rel: { proche: 14 }, bonte: 3, run: () => { mem(n).promo = null; } }),
      D("Lui rappeler que tu l'avais prévenu", "🙄", "Tu n'aurais pas dû. La soirée est longue.", { rel: { proche: -9 }, run: () => { mem(n).promo = null; } }),
    ];
  },
});
