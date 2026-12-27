// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 80_vendetta ----------
{
// Les grands coups réservés aux ennemis jurés et aux vendettas. Plus la haine est forte, plus les idées sont folles.
// Tout se joue sur le rapport de force. Un échec se paie cher, parfois en prison.
const { reg } = require("../socialkit");
const F = require("../feud");

const win = (base) => (g, A, B) => F.odds(g, A, B, base);
const lose = (base) => (g, A, B) => 1 - F.odds(g, A, B, base);
const hot = (n) => (g, A, B, b) => b.riv >= n;
const common = { hostile: true, mode: "direct", grp: "vendetta", status: "ennemi", cool: 3, coolPair: 4 };

function big(id, ic, l, d, o) {
  reg(Object.assign({ id, ic, l, d }, common, o.spec, {
    direct: [
      { w: win(o.p), special: id + "_ok", a: o.okA || { bonheur: 4, honnete: -4 }, b: o.okB || { bonheur: -6 }, ta: o.okTa, tb: o.okTb, bond: { riv: o.okRiv || 16, aff: -8 } },
      { w: lose(o.p), special: id + "_ko", a: o.koA || { bonheur: -4 }, b: o.koB || { bonheur: 2 }, ta: o.koTa, tb: o.koTb, bond: { riv: o.koRiv || 10 } },
    ],
  }));
}

big("poison", "☠️", "L'empoisonner", "Un repas, une boisson, une dose bien choisie. Si ça marche, il ou elle finit à l'hôpital pour longtemps. Si on te prend, c'est la prison.", { p: 0.45, spec: { mature: true, ages: [22, 90], cost: 4000, w: 5, ok: hot(60), fit: () => 1.5 }, okTa: "Ton plan a fonctionné.", okTb: "Tu t'effondres à table.", koTa: "Tout s'effondre dès la première analyse.", koTb: "Une tentative d'empoisonnement est déjouée." });
big("arson", "🔥", "Incendier son bien", "Une nuit sans lune, un bidon d'essence, et sa maison ou son affaire prend feu. Si on te voit, c'est la prison.", { p: 0.5, spec: { mature: true, ages: [20, 90], cost: 5000, w: 5, ok: hot(60), fit: () => 1.4 }, okTa: "La nuit est belle et le feu est haut.", okTb: "Tu es réveillé" + "(e) par l'odeur de fumée.", koTa: "Un voisin te voit, tout est fini.", koTb: "Un incendie criminel est déjoué." });
big("kidnap", "🕶️", "L'enlever contre rançon", "Un enlèvement soigné, une cave, une demande de rançon. Si ça marche, tu repars avec un quart de sa fortune. Si ça rate, c'est une très longue peine.", { p: 0.4, spec: { mature: true, ages: [25, 85], cost: 8000, w: 4, ok: (g, A, B, b) => b.riv >= 70 && B.cash > 30000, fit: () => 1.2 }, okTa: "L'argent est tombé.", okTb: "On t'a enlevé" + "(e).", koTa: "Le plan s'écroule.", koTb: "Un enlèvement échoue." });
big("press", "📰", "Lancer une campagne de presse", "Un dossier, des journalistes, des photos choisies, et la réputation de ta cible s'effondre. Si on remonte jusqu'à toi, c'est toi qui es condamné pour diffamation.", { p: 0.55, spec: { ages: [20, 90], cost: 6000, w: 5, ok: hot(45), fit: () => 1.4 }, okTa: "La presse te mange dans la main.", okTb: "La presse se déchaîne.", koTa: "Les journalistes remontent jusqu'à toi.", koTb: "Une campagne de presse contre toi échoue." });
big("doubt", "💔", "Briser son couple", "Un mot mal placé, une photo, une rumeur bien dosée. Si ça marche, son couple explose. Si ça rate, ils sont plus unis que jamais.", { p: 0.55, spec: { ages: [18, 90], cost: 1500, w: 5, ok: (g, A, B, b) => b.riv >= 35 && !!(B.partner || B.npcs.some((n) => (n.kind === "partner" || n.kind === "spouse") && n.alive)), fit: () => 1.8 }, okTa: "Ça a pris, comme prévu.", okTb: "Quelque chose cloche dans ton couple.", koTa: "Le plan est éventé.", koTb: "Quelqu'un a tenté de briser ton couple." });
big("seduce", "😏", "Lui prendre sa moitié", "Tu séduis la personne qui partage sa vie. Si tu réussis, la rupture est cruelle et publique. Si tu échoues, tout le monde en rit.", { p: 0.4, spec: { mature: true, ages: [20, 80], cost: 2000, w: 4, ok: (g, A, B, b) => b.riv >= 45 && !!(B.partner || B.npcs.some((n) => (n.kind === "partner" || n.kind === "spouse") && n.alive)), fit: () => 1.5 }, okTa: "Ton charme a fait le travail.", okTb: "Tu apprends la trahison.", koTa: "La tentative tourne au ridicule.", koTb: "Quelqu'un a tenté de séduire ta moitié." });
big("hack", "💻", "Pirater ses comptes", "Un spécialiste, un mot de passe oublié, et une partie de sa fortune change de main. Une erreur, et la police débarque.", { p: 0.5, spec: { ages: [18, 80], cost: 3000, w: 5, ok: (g, A, B, b) => b.riv >= 40 && B.cash > 5000, fit: () => 1.3 }, okTa: "Les virements passent.", okTb: "Tes comptes ont été vidés.", koTa: "La police remonte le piratage.", koTb: "Un piratage échoue." });
big("brake", "🚗", "Saboter sa voiture", "Les freins qui lâchent au mauvais virage. Il ou elle peut s'en sortir de justesse ou ne pas s'en sortir du tout.", { p: 0.5, spec: { mature: true, ages: [20, 85], cost: 2500, w: 4, ok: hot(50), fit: () => 1.1 }, okTa: "L'accident a l'air banal.", okTb: "Un virage de trop.", koTa: "Une caméra a tout filmé.", koTb: "Un sabotage est découvert à temps." });
big("family", "🕸️", "Retourner sa famille contre lui", "Un repas, quelques confidences bien placées, et sa famille ne lui parle plus. Cruel et efficace.", { p: 0.6, spec: { ages: [18, 90], cost: 500, w: 4, ok: (g, A, B, b) => b.riv >= 40 && B.npcs.some((n) => n.alive && ["pere", "mere", "frere", "soeur", "child"].includes(n.kind)), fit: () => 1.3 }, okTa: "La famille de ta cible t'a écouté.", okTb: "Tes proches se détournent.", koTa: "La famille ne t'a pas cru.", koTb: "Un proche te dit qu'on a médit de toi." });
big("beating", "🥊", "Le faire tabasser", "Trois costauds dans une ruelle. Le message sera clair.", { p: 0.55, spec: { mature: true, ages: [18, 80], cost: 3500, w: 4, ok: hot(50), fit: () => 1.2 }, okTa: "Le message est passé.", okTb: "Tu t'effondres sous les coups.", koTa: "Les costauds parlent.", koTb: "Une agression échoue." });
big("partners", "🕴️", "Retourner ses associés", "Tu rencontres ses associés, tu leur proposes mieux. Si ça marche, son affaire perd un tiers de sa valeur. Sinon, tu perds la face.", { p: 0.5, spec: { ages: [24, 85], cost: 4000, w: 4, ok: (g, A, B, b) => b.riv >= 40 && B.assets.some((a) => a.kind === "entreprise"), fit: () => 1.4 }, okTa: "Tes appuis ont retourné la situation.", okTb: "Tes associés te lâchent.", koTa: "Les associés refusent.", koTb: "Les associés te le racontent." });
big("tax", "🧾", "Le dénoncer au fisc", "Une lettre anonyme, un dossier épais, un inspecteur zélé. Si ça marche, un redressement lourd.", { p: 0.6, spec: { ages: [22, 90], cost: 2000, w: 4, ok: hot(40), fit: () => 1.2 }, okTa: "Le contrôle tombe.", okTb: "Un contrôle fiscal tombe.", koTa: "Rien à signaler.", koTb: "Un contrôle te trouve en règle." });

reg({ id: "duel_final", grp: "vendetta", status: "ennemi", hostile: true, mode: "direct", ic: "⚔️", l: "Provoquer en duel à mort", ages: [25, 85], w: 4, cool: 4, coolPair: 6,
  d: "Une provocation publique, une arme choisie à l'ancienne, et un enjeu énorme. Le vainqueur prend la moitié de l'argent du perdant, qui en sort blessé. On y laisse parfois sa vie.",
  ok: (g, A, B, b) => b.riv >= 70 && A.cash > 20000 && B.cash > 20000, fit: () => 1.2,
  direct: [{ w: 1, special: "duel_final", a: { bonheur: 1 }, b: { bonheur: 1 }, ta: "Vous vous retrouvez à l'aube pour régler vos comptes.", tb: "Tu relèves le défi de " + "$A.", bond: { riv: 15 } }] });

reg({ id: "exile", grp: "vendetta", status: "ennemi", hostile: true, mode: "direct", ic: "🚪", l: "Acheter son exil", ages: [25, 85], w: 4, cool: 5, coolPair: 8, cost: 25000,
  d: "Tu paies pour que ta cible quitte la ville. Elle perd son emploi, ses repères et sa réputation locale. Ça marche à tous les coups, mais la haine reste.",
  ok: (g, A, B, b) => b.riv >= 60 && !B.prison, fit: () => 1.1,
  direct: [{ w: 1, special: "exile", a: { bonheur: 3 }, b: { bonheur: -8 }, ta: "Ton argent a parlé.", tb: "On t'a fait comprendre qu'il valait mieux partir.", bond: { riv: -5 } }] });

reg({ id: "sort_noir", grp: "vendetta", status: "ennemi", hostile: true, loufoque: true, mode: "direct", ic: "🔮", l: "Lui jeter un sort", ages: [14, 100], w: 4, cool: 3, coolPair: 3, cost: 100,
  d: "Une poupée, une cire noire, des mots anciens. Le sort peut rater, ne rien faire, ou se retourner contre toi.",
  ok: hot(30), fit: () => 1,
  direct: [{ w: 1, special: "curse", a: {}, b: {}, ta: "Tu lances le sort dans une cave humide.", tb: "Un souffle froid passe dans ta vie.", bond: { riv: 5 } }] });

reg({ id: "armistice_froid", grp: "vendetta", status: "ennemi", hostile: false, mode: "offer", ic: "🕊️", l: "Proposer un cessez-le-feu", ages: [20, 100], w: 3, cool: 3, coolPair: 5,
  d: "Tu mets un genou à terre, ou tu fais mine. Un cessez-le-feu froid peut calmer les choses. Il ne ramène pas la confiance.",
  ask: "$A te propose un cessez-le-feu.", ok: (g, A, B, b) => b.riv >= 40, fit: () => 0.9,
  no: { ta: "$B refuse de baisser les armes.", bond: { riv: 3 } },
  yes: [{ w: 1, special: "armistice", a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "$B accepte, du bout des lèvres.", tb: "Tu acceptes, du bout des lèvres.", bond: { riv: -10 } }] });

// Les anciens coups bas comptent aussi comme des actions d'ennemi.
const SKIT = require("../socialkit");
["ruiner_affaires", "faire_licencier", "fouiller_passe", "tendre_piege", "saccager_biens", "contrat_tueur"].forEach((id) => { if (SKIT.byId[id] && !SKIT.byId[id].status) SKIT.byId[id].status = "ennemi"; });
if (SKIT.byId.contrat_tueur) SKIT.byId.contrat_tueur.w = 6;
}

// ---------- 85_couple ----------
{
// Les actions entre deux joueurs qui forment un couple. Elles construisent, réparent ou abîment l'histoire.
const { reg, coupleWith, married, justWed } = require("../socialkit");

const mk = (spec) => reg(Object.assign({ grp: "couple", status: "couple", ages: [18, 100], w: 5, cool: 2, coolPair: 3, ok: (g, A, B) => coupleWith(A, B), fit: (g, A, B, b) => 1.1 }, spec));

mk({ id: "weekend_romantique", ic: "🌹", l: "Week-end romantique", mode: "offer", cost: 1500, split: true, ages: [16, 100],
  d: "Un petit hôtel, une table à la chandelle, un téléphone éteint. Un week-end qui recolle les morceaux.", ask: "$A t'emmène pour un week-end romantique.",
  no: { ta: "$B n'a pas le temps.", bond: { aff: -3 } },
  yes: [{ w: 1, a: { bonheur: 7 }, b: { bonheur: 7 }, ta: "Un week-end délicieux avec $B.", tb: "Un week-end délicieux avec $A.", bond: { aff: 10 } }] });

mk({ id: "voyage_noces", ic: "🌴", l: "Voyage de noces", mode: "offer", cost: 8000, split: true, prio: 3, ok: (g, A, B) => coupleWith(A, B) && married(A) && justWed(A), w: 8,
  d: "Quelques semaines au bout du monde pour fêter le mariage. Un souvenir pour la vie.", ask: "$A veut partir en voyage de noces avec toi.",
  no: { ta: "$B préfère garder les sous pour la maison.", bond: { aff: -3 } },
  yes: [{ w: 1, special: "honeymoon", a: { bonheur: 10, charme: 1 }, b: { bonheur: 10, charme: 1 }, ta: "Le voyage de noces est un rêve.", tb: "Le voyage de noces est un rêve.", bond: { aff: 14 }, news: "🌴 $A et $B partent en voyage de noces." }] });

mk({ id: "acheter_maison", ic: "🏡", l: "Acheter une maison ensemble", mode: "offer", cost: 120000, split: true, ages: [22, 85], w: 4, cool: 5, coolPair: 8, prio: 0,
  d: "Une maison de 120 000 € financée à deux. Chacun y met 60 000 € et possède sa moitié. Vous êtes plus liés, et plus exposés si ça tourne mal.", ask: "$A veut acheter une maison avec toi.",
  ok: (g, A, B) => coupleWith(A, B) && A.cash >= 60000 && B.cash >= 60000 && !A.assets.some((a) => a.name === "Maison de couple"),
  no: { ta: "$B ne se sent pas prêt à signer.", bond: { aff: -4 } },
  yes: [{ w: 1, special: "home_buy", a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "Vous signez chez le notaire.", tb: "Vous signez chez le notaire.", bond: { aff: 12 }, news: "🏡 $A et $B achètent une maison ensemble." }] });

mk({ id: "adopter_animal", ic: "🐾", l: "Adopter un animal", mode: "offer", cost: 300, split: true, ages: [16, 100], w: 4, cool: 5, coolPair: 8,
  d: "Un chiot, un chaton, un lapin nain. Une petite vie de plus à protéger à deux.", ask: "$A veut adopter un animal avec toi.",
  no: { ta: "$B n'est pas du tout pour.", bond: { aff: -2 } },
  yes: [{ w: 1, special: "pet_adopt", a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "Le nouvel habitant a vite pris ses marques.", tb: "Le nouvel habitant a vite pris ses marques.", bond: { aff: 8 } }] });

mk({ id: "therapie_couple", ic: "🛋️", l: "Faire une thérapie de couple", mode: "offer", cost: 1200, split: true, ages: [20, 100], w: 6,
  d: "Quelques séances avec un spécialiste. C'est utile quand l'affection baisse ou que la tension monte.", ask: "$A te propose de voir un thérapeute de couple.",
  ok: (g, A, B, b) => coupleWith(A, B) && (b.aff < 70 || b.riv >= 10) && !b.tags.soigne, fit: (g, A, B, b) => 1.3 + b.riv / 40 + (b.aff < 50 ? 0.6 : 0),
  no: { ta: "$B refuse d'aller parler à un inconnu.", bond: { aff: -5, riv: 3 } },
  yes: [{ w: 1, special: "therapy", a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "Vous apprenez à vous dire les choses.", tb: "Vous apprenez à vous dire les choses.", bond: { aff: 4 } }] });

mk({ id: "renouveler_voeux", ic: "💍", l: "Renouveler vos vœux", mode: "offer", cost: 2500, split: true, ages: [30, 100],
  ok: (g, A, B) => coupleWith(A, B) && married(A) && A.partner.wed !== undefined && A.age - A.partner.wed >= 8,
  d: "Une cérémonie intime après des années de mariage. Un rappel de ce qui vous lie.", ask: "$A voudrait que vous renouveliez vos vœux.",
  no: { ta: "$B trouve ça un peu cérémonieux.", bond: { aff: -2 } },
  yes: [{ w: 1, special: "vow_renew", a: { bonheur: 7 }, b: { bonheur: 7 }, ta: "La cérémonie est pleine de larmes et de sourires.", tb: "La cérémonie est pleine de larmes et de sourires.", bond: { aff: 12 } }] });

mk({ id: "cadeau_surprise", ic: "🎁", l: "Faire un cadeau surprise", mode: "direct", cost: 1000, ages: [14, 100], w: 6,
  d: "Un cadeau choisi avec soin, pas trop cher, juste très bien pensé.",
  direct: [{ w: 1, a: { bonheur: 2 }, b: { bonheur: 7 }, ta: "Tu offres un cadeau à $B et son visage s'illumine.", tb: "$A t'offre un cadeau qui te touche profondément.", bond: { aff: 8 } }] });

mk({ id: "testament_mutuel", ic: "📜", l: "Rédiger un testament commun", mode: "offer", ages: [35, 100], w: 3, cool: 8, coolPair: 12,
  d: "Chacun désigne l'autre comme héritier. Si l'un de vous disparaît, l'autre est protégé.", ask: "$A veut qu'on rédige un testament au nom de l'autre.",
  ok: (g, A, B) => coupleWith(A, B) && g.settings.inheritance && (A.heir !== B.seat || B.heir !== A.seat),
  no: { ta: "$B n'a pas envie de parler de ça.", bond: { aff: -2 } },
  yes: [{ w: 1, special: "mutual_will", a: { bonheur: 2 }, b: { bonheur: 2 }, ta: "Vous signez chez le notaire, main dans la main.", tb: "Vous signez chez le notaire, main dans la main.", bond: { aff: 8 } }] });

mk({ id: "pause_couple", ic: "⏸️", l: "Demander une pause", mode: "offer", ages: [18, 100], w: 3, cool: 3, coolPair: 5,
  d: "Quelques mois pour respirer. Ça peut sauver le couple, ou l'achever.", ask: "$A te demande une pause dans votre couple.",
  ok: (g, A, B, b) => coupleWith(A, B) && b.aff < 60, fit: (g, A, B, b) => 0.6 + (60 - b.aff) / 60,
  no: { ta: "$B refuse la pause et se vexe.", bond: { aff: -6, riv: 4 }, b: { bonheur: -4 } },
  yes: [{ w: 1, special: "couple_pause", a: {}, b: {}, ta: "$B accepte la pause.", tb: "Tu acceptes la pause.", bond: {} }] });

mk({ id: "rompre", ic: "💔", l: "Rompre", mode: "direct", ages: [16, 100], w: 3, cool: 4, coolPair: 6,
  d: "Tu mets fin à votre histoire. Si vous êtes mariés, il y a un divorce, un partage et une pension. Ça fait mal des deux côtés.",
  ok: (g, A, B, b) => coupleWith(A, B) && (b.aff < 55 || b.riv >= 15), fit: (g, A, B, b) => 0.5 + (b.riv >= 15 ? 0.8 : 0) + (b.aff < 35 ? 0.7 : 0),
  direct: [{ w: 1, special: "couple_break", a: {}, b: {}, ta: "Tu quittes $B.", tb: "$A te quitte.", bond: {} }] });

mk({ id: "aventure_cachee", ic: "🤫", l: "Avoir une aventure en cachette", mode: "direct", mature: true, hostile: true, ages: [20, 80], w: 3, cool: 4, coolPair: 5,
  d: "Une rencontre, un soir de trop, un mensonge de plus. Si c'est découvert, la rupture est probable et la confiance ne revient pas.",
  ok: (g, A, B, b) => coupleWith(A, B) && (b.aff < 70 || A.traits.honnete < 60), fit: (g, A, B, b) => 0.4 + (A.traits.honnete < 45 ? 0.8 : 0),
  direct: [{ w: 1, special: "affair", a: {}, b: {}, ta: "Tu vis une aventure à l'écart de $B.", tb: "Tu sens bien que quelque chose a changé chez $A.", bond: {} }] });

mk({ id: "scene_jalousie", ic: "😤", l: "Faire une scène de jalousie", mode: "direct", ages: [16, 100], w: 3, cool: 3, coolPair: 5, hostile: true,
  d: "Un message mal compris, un regard de trop. La dispute est mémorable et laisse des traces.",
  ok: (g, A, B, b) => coupleWith(A, B) && b.riv >= 5, fit: (g, A, B, b) => 0.4 + b.riv / 30,
  direct: [{ w: 1, special: "jealous_scene", a: {}, b: {}, ta: "Ta scène de jalousie fait trembler les murs.", tb: "$A te fait une scène de jalousie.", bond: {} }] });

reg({ id: "se_remettre_ensemble", grp: "couple", status: "ex", ic: "💞", l: "Se remettre ensemble", mode: "offer", ages: [18, 100], w: 6, cool: 3, coolPair: 5, prio: 0,
  d: "Vous vous êtes quittés, mais vous y repensez. Tu proposes de reprendre là où vous vous étiez arrêtés.", ask: "$A te propose de vous remettre ensemble.",
  ok: (g, A, B, b) => !!b.tags.ex && !A.partner && !B.partner && b.riv < 40, fit: (g, A, B, b) => 0.7 + b.aff / 90,
  no: { ta: "$B préfère garder le passé derrière lui.", bond: { aff: -3 } },
  yes: [{ w: 1, special: "reunite", a: { bonheur: 6 }, b: { bonheur: 6 }, ta: "$B accepte, avec un sourire timide.", tb: "Tu acceptes, avec un sourire timide.", bond: { aff: 12, riv: -10 } }] });
}

// ---------- 88_prison ----------
{
// Les actions envers un joueur en prison. Les alliés, les proches et les ennemis ne font pas du tout la même chose.
const { reg, coupleWith } = require("../socialkit");
const F = require("../feud");
const win = (base) => (g, A, B) => F.odds(g, A, B, base);
const lose = (base) => (g, A, B) => 1 - F.odds(g, A, B, base);
const close = (g, A, B, b) => b.aff >= 15 || !!b.tags.allie || coupleWith(A, B);
const P = { grp: "prison", status: "prisonnier", prison: true, mode: "direct", cool: 2, coolPair: 3, ages: [14, 110] };

reg(Object.assign({ id: "colis_prison", ic: "📦", l: "Envoyer un colis", cost: 300, w: 6,
  d: "Des livres, du chocolat, des lettres. Ça ne change pas la peine, mais ça change les journées.", ok: (g, A, B, b) => b.aff >= 8 || coupleWith(A, B), fit: (g, A, B, b) => 1 + b.aff / 80,
  direct: [{ w: 1, a: { bonheur: 2, bonte: 1 }, b: { bonheur: 5 }, ta: "Tu envoies un colis à $B.", tb: "Un colis de $A arrive jusqu'à ta cellule.", bond: { aff: 5 } }] }, P));

reg(Object.assign({ id: "payer_avocat", ic: "⚖️", l: "Payer un grand avocat", cost: 15000, w: 5,
  d: "Un cabinet réputé, un dossier repris à zéro. Tu peux faire réduire la peine de plusieurs années, ou perdre ton argent.", ok: (g, A, B, b) => close(g, A, B, b) && B.prison && B.prison.left >= 2, fit: (g, A, B, b) => 1.6 + (B.prison ? B.prison.left / 12 : 0),
  direct: [{ w: 1, special: "lawyer", a: { bonheur: 3, bonte: 1 }, b: {}, ta: "Tu finances la défense de $B.", tb: "$A finance ton avocat.", bond: { aff: 12 } }] }, P));

reg(Object.assign({ id: "evasion", ic: "🏃", l: "Organiser son évasion", cost: 20000, mature: true, hostile: true, w: 3, cool: 4, coolPair: 8,
  d: "Une corde, un camion, une nuit sans lune. Si ça marche, " + "ton proche est libre mais en cavale. Si ça rate, vous ajoutez des années de prison à la peine.", ok: (g, A, B, b) => (b.aff >= 45 || b.tags.allie || coupleWith(A, B)) && B.prison && B.prison.left >= 4, fit: () => 1,
  direct: [{ w: win(0.35), special: "jailbreak_ok", a: { bonheur: 6, honnete: -6 }, b: {}, ta: "Le plan a fonctionné.", tb: "Quelqu'un te sort de là.", bond: { aff: 25 } }, { w: lose(0.35), special: "jailbreak_ko", a: {}, b: { bonheur: -8 }, ta: "Le plan s'écroule.", tb: "Une évasion échoue.", bond: { aff: 5 } }] }, P));

reg(Object.assign({ id: "tourner_la_page", ic: "🚪", l: "Tourner la page", w: 3,
  d: "Tu cesses de lui écrire et de venir. Tu n'as plus la force d'attendre. Si vous êtes en couple, c'est une rupture.", ok: (g, A, B, b) => true && B.prison && B.prison.left >= 3, fit: (g, A, B, b) => 0.4 + (B.prison ? B.prison.left / 10 : 0) + (b.aff < 40 ? 0.5 : 0),
  direct: [{ w: 1, special: "abandon", a: { bonheur: -3 }, b: {}, ta: "Tu laisses $B derrière toi.", tb: "$A ne répond plus à tes lettres.", bond: {} }] }, P));

reg(Object.assign({ id: "gerer_biens", ic: "📒", l: "Gérer ses biens pendant son absence", w: 3,
  d: "Tu prends la main sur son patrimoine et tu le fais fructifier honnêtement, pour une petite commission.", ok: (g, A, B, b) => close(g, A, B, b) && B.assets.length > 0, fit: () => 1.1,
  direct: [{ w: 1, special: "manage_assets", a: { bonheur: 1 }, b: { bonheur: 3 }, ta: "Tu veilles sur le patrimoine de $B.", tb: "$A veille sur ton patrimoine.", bond: { aff: 6 } }] }, P));

reg(Object.assign({ id: "narguer_detenu", ic: "😏", l: "Venir le narguer au parloir", hostile: true, w: 5, cost: 0,
  d: "Tu viens le regarder droit dans les yeux derrière la vitre. Ça ne coûte rien, ça fait mal, ça nourrit la haine.", ok: (g, A, B, b) => b.riv >= 30, fit: (g, A, B, b) => 1.2 + b.riv / 60,
  direct: [{ w: 1, special: "taunt", a: {}, b: {}, ta: "Tu savoures la scène.", tb: "Tu vois $A sourire derrière la vitre.", bond: { riv: 8 } }] }, P));

reg(Object.assign({ id: "menacer_famille", ic: "😈", l: "S'en prendre à sa famille", hostile: true, mature: true, w: 3, cool: 3,
  d: "Pendant qu'il ou elle est enfermé, tu fais passer des messages à sa famille. Les liens se défont, la peur s'installe.", ok: (g, A, B, b) => b.riv >= 55, fit: () => 1.1,
  direct: [{ w: 1, special: "threaten_family", a: { honnete: -4, bonte: -3 }, b: {}, ta: "Le message est arrivé.", tb: "Tu apprends les menaces.", bond: { riv: 14 } }] }, P));

reg(Object.assign({ id: "faire_prolonger", ic: "⛓️", l: "Faire prolonger sa peine", hostile: true, mature: true, cost: 10000, w: 3, cool: 4, coolPair: 6,
  d: "Un avocat retors, des témoignages orientés, un nouveau chef d'accusation. Si ça marche, il ou elle reste plus longtemps derrière les barreaux.", ok: (g, A, B, b) => b.riv >= 60, fit: () => 1.1,
  direct: [{ w: 1, special: "extend", a: { honnete: -3 }, b: {}, ta: "Tes avocats passent à l'action.", tb: "Un nouveau dossier est ouvert contre toi.", bond: { riv: 10 } }] }, P));
}

// ---------- 40_mises_et_defis ----------
{
// Jeux d'argent et défis entre joueurs. Ils apparaissent de temps en temps, avec une mise choisie par celui qui propose.
const { reg } = require("../socialkit");
const STK = require("../stake");

const liq2 = (n) => (g, A, B) => Math.min(STK.capacity(A), STK.capacity(B)) >= n;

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
}
