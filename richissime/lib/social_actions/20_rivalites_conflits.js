// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 50_rivalite_trash ----------
{
// Rivalités, coups bas, arnaques et délires. Les coups bas et le trash respectent les réglages de la partie.
const { reg, bond, employed } = require("../socialkit");
const F = require("../feud");

reg({ id: "provocation", grp: "coup_bas", ic: "😏", l: "Lancer une provocation", d: "Un commentaire de travers, un regard de défi. La rivalité s'installe, ou s'enflamme.", hostile: true, mode: "direct",
  ages: [10, 90], w: 6, cool: 2, fit: (g, A, B, b) => 0.7 + b.riv / 20 + (b.tags.ex ? 1.5 : 0),
  direct: [
    { w: 0.6, a: { bonheur: 2, bonte: -2 }, b: { bonheur: -3 }, ta: "Ta pique tombe pile. $B hausse un sourcil et ravale sa réponse. La partie est lancée.", tb: "$A te lance une pique au moment où tu t'y attendais le moins. Tu rumines ta réplique jusqu'au soir.", bond: { riv: 10 } },
    { w: 0.4, a: { bonheur: -2, repute: -2 }, b: { bonheur: 1, repute: 1 }, ta: "$B te répond avec une réplique que tout le monde applaudit. Tu cherches un trou de souris.", tb: "Ta réplique à $A fait mouche et la salle applaudit. Tu savoures longtemps.", bond: { riv: 8 } },
  ] });

reg({ id: "sabotage", grp: "coup_bas", ic: "🪤", l: "Saboter un projet", d: "Un dossier égaré, un courriel mal orienté, un café renversé au bon moment. Tu ne laisses aucune trace, normalement.", hostile: true, mode: "direct",
  ages: [18, 75], w: 6, cool: 3, ok: (g, A, B, b) => employed(A) && employed(B), fit: (g, A, B, b) => (b.riv >= 15 ? 1.5 : 0.35),
  direct: [
    { w: 0.6, special: "sabotage_ok", a: { honnete: -3, bonheur: 3 }, b: { perf: -10, repute: -2, bonheur: -4 }, ta: "Le rapport de $B arrive avec un jour de retard et un café dessus. Personne ne soupçonne rien, sauf peut-être le café.", tb: "Ton dossier a disparu. Tu retrouves un morceau de ton rapport dans la corbeille d'un collègue.", bond: { riv: 14, aff: -6 } },
    { w: 0.4, a: { repute: -6, perf: -6, bonheur: -4 }, b: { perf: 2, bonheur: 1 }, ta: "Une caméra a tout filmé. Tu passes un entretien désagréable avec les ressources humaines, qui est assez long pour qu'on t'offre un siège.", tb: "Tu surprends $A en train de déplacer ton dossier. Tu fais semblant de ne rien voir, puis tu en parles à tout l'étage.", bond: { riv: 14, aff: -8 }, news: "🪤 $A a été pris(e) en train de saboter le travail de $B." },
  ] });

reg({ id: "chantage", grp: "coup_bas", ic: "🕶️", l: "Faire chanter", d: "Une photo gênante, un secret mal gardé et une enveloppe à déposer dans une cabine. Tu sais ce que tu fais, en théorie.", hostile: true, mature: true, mode: "direct",
  ages: [25, 80], w: 4, cool: 4, fit: (g, A, B, b) => (b.riv >= 20 ? 1.5 : 0.3) * (B.cash > 20000 || B.stats.repute > 70 ? 1.4 : 1),
  direct: [
    { w: 0.55, a: { honnete: -5 }, b: { bonheur: -6 }, ta: "$B paie sans broncher, avec un regard qui promet une vengeance lente et méthodique.", tb: "Tu paies. Tu rumines. Tu notes mentalement le nom de $A dans ton carnet noir.", bond: { riv: 20, aff: -10 }, special: "blackmail" },
    { w: 0.45, a: { repute: -10, bonheur: -5 }, b: { bonheur: 1, repute: 2 }, ta: "$B file droit chez la police avec ton message. Tu passes un après-midi désagréable dans un bureau gris.", tb: "Tu apportes le message de $A à la police, qui prend l'affaire très au sérieux. Tu vis plus légèrement ensuite.", bond: { riv: 20, aff: -10 }, news: "📬 $A a tenté de faire chanter $B et s'est fait remarquer." },
  ] });

reg({ id: "arnaque", grp: "coup_bas", ic: "🎩", l: "Vendre une affaire en or", d: "Un terrain sur la lune, un tableau signé par un ami d'enfance, ou un super plan de retraite. Le charme fait le reste.", hostile: true, mature: true, mode: "direct",
  ages: [20, 80], w: 4, cool: 4, ok: (g, A, B, b) => b.aff < 70,
  direct: [
    { w: 0.55, a: { honnete: -4, bonheur: 3 }, b: { bonheur: -4 }, ta: "$B tombe dans le panneau et sort son chéquier. Tu quittes la table avec le sourire du chat qui a mangé le canari.", tb: "Tu comprends deux jours trop tard que le terrain de $A est sur la lune. Littéralement.", bond: { riv: 14, aff: -12 }, special: "scam" },
    { w: 0.45, a: { repute: -6, bonheur: -3 }, b: { bonheur: 1 }, ta: "$B flaire l'arnaque et appelle un conseiller. Tout le monde est au courant avant la fin de la semaine.", tb: "Tu flaires l'arnaque de $A à trois kilomètres. Tu racontes l'histoire à tous les dîners pendant un mois.", bond: { riv: 12 }, news: "🎩 $A a tenté d'arnaquer $B et s'est ridiculisé(e)." },
  ] });

reg({ id: "vengeance", grp: "coup_bas", ic: "🧨", l: "Se venger d'un coup bas", d: "On t'a fait du tort, tu n'as pas oublié. Un plat qui se mange froid, avec un peu de piment.", hostile: true, mode: "direct",
  ages: [14, 90], w: 14, prio: 1, cool: 2, coolPair: 2, ok: (g, A, B, b) => (g.grievances || []).some((x) => x.v === A.seat && x.c === B.seat && !x.used && x.round >= g.round - 3) || (b.riv >= 25 && (!!b.tags.ex || !!b.tags.betrayed)) || b.riv >= 55,
  direct: [
    { w: (g, A, B) => F.odds(g, A, B, 0.55), special: "vengeance_ok", a: { bonheur: 5, bonte: -2 }, b: { repute: -4, bonheur: -6 }, ta: "Ta vengeance est subtile, élégante et parfaitement injuste. $B ne comprend pas ce qui lui arrive. Toi si.", tb: "Quelqu'un vient de te rendre une monnaie que tu pensais avoir oubliée. Tu n'as pas la moindre idée de qui.", bond: { riv: 12, aff: -5 } },
    { w: (g, A, B) => 1 - F.odds(g, A, B, 0.55), special: "vengeance_ko", a: { bonheur: -3, repute: -3 }, b: { bonheur: 1 }, ta: "Ta vengeance échoue de façon spectaculaire. Il y a des plumes, des cris, des témoins.", tb: "La vengeance de $A tourne mal. Tu observes la scène depuis un banc, avec un sourire sans pitié.", bond: { riv: 12 }, news: "🧨 La vengeance de $A contre $B a tourné au fiasco." },
  ] });

reg({ id: "faire_eloge", grp: "amitie", ic: "📣", l: "Faire l'éloge d'un autre devant tout le monde", d: "Un compliment sincère, au bon moment, devant les bonnes personnes. La réputation de l'autre y gagne, la tienne aussi.", mode: "direct",
  ages: [12, 100], w: 6, cool: 2, coolPair: 3,
  direct: [
    { w: 1, a: { repute: 2, bonte: 1 }, b: { repute: 4, bonheur: 4 }, ta: "Ton éloge de $B fait mouche. Les gens écoutent, hochent la tête, retiennent le nom.", tb: "Tu apprends que $A a dit du bien de toi devant des gens importants. Tu rougis d'un coup.", bond: { aff: 10 } },
  ] });

// ---------- délires, pour les parties très folles ----------
reg({ id: "pari_absurde", grp: "delire", ic: "🎲", l: "Parier sur un détail absurde", d: "Combien de temps un pigeon restera sur le banc, le prénom du prochain facteur, la couleur du chapeau. Tout se parie.", loufoque: true,
  ages: [10, 100], w: 6, cool: 2,
  yes: [
    { w: 0.5, a: { bonheur: 5, argent: 150 }, b: { bonheur: -2, argent: -150 }, ta: "Le pigeon reste exactement quarante-sept minutes, comme tu l'avais prédit. Tu encaisses, magnanime.", tb: "Le pigeon s'envole après une minute. Tu perds le pari, et une certaine foi en la nature.", bond: { aff: 4, riv: 3 } },
    { w: 0.5, a: { bonheur: -2, argent: -150 }, b: { bonheur: 5, argent: 150 }, ta: "Le pigeon reste trois heures. Tu perds ton pari et tu comprends que $B l'a nourri en cachette.", tb: "Ton pigeon reste trois heures sur le banc. Personne ne soupçonne les miettes de pain dans ta poche.", bond: { aff: 4, riv: 3 } },
  ],
  no: { ta: "$B refuse de parier sur un pigeon. Un homme sans imagination.", bond: { aff: -1 } } });

reg({ id: "chasse_tresor", grp: "delire", ic: "🗺️", l: "Partir à la chasse au trésor", d: "Une carte dessinée à la main, une pelle, et un cœur qui bat plus vite que nécessaire.", loufoque: true,
  ages: [8, 70], w: 6, cool: 3, ok: (g, A, B, b) => b.aff >= 12,
  yes: [
    { w: 0.25, a: { argent: 900, bonheur: 7 }, b: { argent: 900, bonheur: 7 }, ta: "Vous trouvez un coffre rempli de pièces rouillées, d'un vieux livre et d'une montre. L'antiquaire du coin vous en offre un bon prix.", tb: "Le trésor existe ! Une petite fortune, des pièces rouillées et une montre arrêtée qui vaut très cher.", bond: { aff: 14 }, news: "🗺️ $A et $B ont découvert un vrai trésor." },
    { w: 0.75, a: { bonheur: 5, sport: 1 }, b: { bonheur: 5, sport: 1 }, ta: "Vous creusez pendant des heures et trouvez deux boutons, une cuillère et un caillou intéressant. Ce fut une belle journée.", tb: "Tu creuses avec $A jusqu'à la nuit. Le trésor n'existait pas, mais le sandwich oui.", bond: { aff: 10 } },
  ],
  no: { ta: "$B pense que les cartes au trésor ne sont jamais fiables. Tu y vas seul, ça n'a pas du tout le même goût.", bond: { aff: -1 } } });

reg({ id: "echange_vies", grp: "delire", ic: "🔄", l: "Échanger de vie pendant une journée", d: "Tu prends son planning, ses habitudes, ses chaussettes. Il ou elle prend les tiennes.", loufoque: true,
  ages: [14, 90], w: 5, cool: 3, ok: (g, A, B, b) => b.aff >= 14,
  yes: [
    { w: 0.6, a: { intel: 1, bonte: 2, bonheur: 4 }, b: { intel: 1, bonte: 2, bonheur: 4 }, ta: "Tu comprends pourquoi $B est tout le temps fatigué(e). L'inverse est vrai, ce qui rend la soirée plus tendre.", tb: "Vivre la journée de $A te rend admiratif(ve). Et reconnaissant(e) de ta propre routine.", bond: { aff: 15 } },
    { w: 0.4, a: { bonheur: 2, repute: -1 }, b: { bonheur: 2 }, ta: "Ton remplaçant ou remplaçante dit au chef que le café est « surévalué ». Tu récoltes des regards.", tb: "Tu remplaces $A à la réunion et tu prononces le mot « synergie » sans rire. On te félicite.", bond: { aff: 9 } },
  ],
  no: { ta: "$B trouve ta vie bien trop compliquée pour qu'on la prenne en main. Vexant et vrai.", bond: { aff: -1 } } });

reg({ id: "secte_tarte", grp: "delire", ic: "🥧", l: "Fonder la secte de la tarte", d: "Une doctrine simple, un goûter par semaine et une robe de laine à fleurs. L'adhésion est gratuite, la dévotion à la pâte brisée est totale.", loufoque: true,
  ages: [18, 90], w: 4, cool: 4, ok: (g, A, B, b) => b.aff >= 15 && !b.tags.secte,
  yes: [
    { w: 0.4, a: { repute: 3, bonheur: 6, sociable: 3, argent: 400 }, b: { repute: 2, bonheur: 6, sociable: 3, argent: 400 }, ta: "La secte attire quarante adeptes dès le premier mois. Les dons affluent, la pâte aussi, et le gourou en chef s'appelle toujours $A.", tb: "La secte de la tarte de $A compte vite quarante fidèles. Tu es nommé(e) grand maître du fruit rouge.", bond: { aff: 12 }, tag: "secte", news: "🥧 $A et $B fondent la secte de la tarte, quarante fidèles déjà." },
    { w: 0.6, a: { bonheur: 4, creatif: 2 }, b: { bonheur: 4, creatif: 2 }, ta: "La secte compte deux membres, un chat et un voisin curieux. C'est suffisant pour un premier goûter.", tb: "Avec $A, la secte de la tarte a des débuts modestes. Mais les tartes sont excellentes.", bond: { aff: 9 }, tag: "secte" },
  ],
  no: { ta: "$B refuse de rejoindre la secte. Tu respectes sa liberté de croire ou de ne pas croire aux fruits rouges.", bond: { aff: -1 } } });

reg({ id: "concours_moustache", grp: "delire", ic: "🥸", l: "Défier à un concours de moustache", d: "Cirée, frisée, tressée ou imaginaire. Le jury est composé d'un chat et de deux oncles.", loufoque: true,
  ages: [16, 90], w: 5, cool: 3,
  yes: [
    { w: (g, A, B) => 0.5 + (A.stats.charme - B.stats.charme) / 400, a: { charme: 1, repute: 3, bonheur: 5 }, b: { bonheur: 2 }, ta: "Ta moustache est sacrée meilleure du canton. L'oncle gauche pleure, l'oncle droit hurle d'admiration.", tb: "Ta moustache finit deuxième. C'est la plus belle défaite de ta carrière.", bond: { aff: 6, riv: 3 } },
    { w: (g, A, B) => 0.5 - (A.stats.charme - B.stats.charme) / 400, a: { bonheur: 2 }, b: { charme: 1, repute: 3, bonheur: 5 }, ta: "$B gagne avec une moustache en forme de point d'exclamation. Tu félicites, les dents serrées.", tb: "Ta moustache en point d'exclamation décroche le grand prix. Le chat te regarde avec respect.", bond: { aff: 6, riv: 3 } },
  ],
  no: { ta: "$B n'a aucune moustache et refuse d'en coller une. Peu sportif.", bond: { aff: -1 } } });

// ---------- après une rupture, ou quand l'ambiance se gâte ----------
reg({ id: "scene_ex", grp: "coup_bas", ic: "🎭", l: "Faire une scène à son ex", d: "Un restaurant bondé, une voix qui porte, et des affaires qui volent. Tout le monde en parlera, toi aussi.", hostile: true, mode: "direct",
  ages: [16, 90], w: 13, cool: 2, coolPair: 3, ok: (g, A, B, b) => !!b.tags.ex && !A.partner,
  direct: [
    { w: 0.55, a: { bonheur: 2, repute: -3 }, b: { bonheur: -5, repute: -2 }, ta: "Tu fais une scène mémorable à $B devant tout le restaurant. Un serveur t'applaudit, un autre appelle la sécurité.", tb: "$A te fait une scène en public. Tu rougis jusqu'aux oreilles et tu finis ton dessert tout seul.", bond: { riv: 10, aff: -4 }, news: "🎭 $A a fait une scène à son ex $B, devant tout le monde." },
    { w: 0.45, a: { bonheur: -4, repute: -4 }, b: { bonheur: 1 }, ta: "Ta scène tourne au ridicule. Tu glisses sur une serviette et tu termines à terre sous les yeux de $B, qui garde un calme olympien.", tb: "La scène de $A tourne au gag. Tu gardes ton sérieux jusqu'à la sortie, puis tu éclates de rire.", bond: { riv: 6 } },
  ] });

reg({ id: "medisance", grp: "coup_bas", ic: "🐍", l: "Dire du mal dans son dos", d: "Une confidence fausse, un air faussement navré, et la réputation de l'autre qui se dégonfle un peu.", hostile: true, mode: "direct",
  ages: [12, 100], w: 7, cool: 2, coolPair: 3, ok: (g, A, B, b) => b.aff < 50 || !!b.tags.ex, fit: (g, A, B, b) => 0.8 + b.riv / 40 + (b.tags.ex ? 1 : 0),
  direct: [
    { w: 0.65, a: { bonheur: 2, honnete: -2 }, b: { repute: -4, bonheur: -3 }, ta: "Tu glisses deux ou trois horreurs sur $B à la bonne personne. Le bruit court plus vite que toi.", tb: "Tu apprends que $A raconte des horreurs sur toi. Tu n'as même pas besoin de savoir lesquelles.", bond: { riv: 9, aff: -6 } },
    { w: 0.35, a: { repute: -5, bonheur: -3 }, b: { bonheur: 1 }, ta: "La personne à qui tu te confiais est la meilleure amie de $B. Elle sourit très poliment.", tb: "On te rapporte les médisances de $A, avec le nom du témoin. L'histoire se retourne contre lui.", bond: { riv: 9 } },
  ] });

reg({ id: "draguer_couple", grp: "coup_bas", ic: "😈", l: "Draguer quelqu'un déjà en couple", d: "Il y a un conjoint, une alliance, un dîner de famille. Et toi, un sourire dangereux.", hostile: true, mature: true, mode: "direct",
  ages: [20, 70], w: 6, cool: 3, coolPair: 4, ok: (g, A, B, b) => !!B.partner && !(A.partner && A.partner.player === B.seat) && b.aff >= 8, fit: (g, A, B, b) => (A.stats.charme >= 60 ? 1.4 : 0.8) * (b.riv > 40 ? 0.5 : 1),
  direct: [
    { w: 0.5, a: { bonheur: 5, honnete: -4, charme: 1 }, b: { bonheur: -2, honnete: -3 }, ta: "$B se laisse draguer un peu trop longtemps. Tu rentres chez toi en sifflotant, et la suite n'appartient qu'à vous.", tb: "$A te fait un numéro de charme. Tu hésites, puis tu rentres tard. Quelque chose a changé.", bond: { aff: 6, riv: 6 }, tag: "tentation" },
    { w: 0.5, a: { bonheur: -3, repute: -4 }, b: { bonheur: 2 }, ta: "$B te met poliment à distance, et en parle à son conjoint en riant. Tu évites le prochain dîner.", tb: "$A tente sa chance. Tu éclates de rire et tu racontes tout au dîner. La tentative n'a jamais été renouvelée.", bond: { riv: 10, aff: -8 } },
  ] });

reg({ id: "amis_apres_rupture", grp: "paix", ic: "☕", l: "Rester amis après la rupture", d: "Un café, un long silence, et une phrase qui commence par « on n'a pas tout raté ».", prio: 1,
  ages: [16, 100], w: 8, cool: 3, coolPair: 4, ok: (g, A, B, b) => !!b.tags.ex && !A.partner && !B.partner && b.riv < 40,
  yes: [
    { w: 1, a: { bonheur: 4 }, b: { bonheur: 4 }, ta: "Un café, deux silences, un fou rire. Avec $B, c'est fini, mais pas tout à fait perdu.", tb: "Avec $A, vous prenez un café. L'histoire d'amour est finie, l'amitié commence timidement.", bond: { aff: 16, riv: -22 }, untag: "ex", tag: "ami_ex" },
  ],
  no: { a: { bonheur: -2 }, ta: "$B refuse de te revoir. C'est encore trop frais.", bond: { aff: -2 } } });
}

// ---------- 55_reactions ----------
{
// Fichier regroupé. Réactions, classiques, alliances.
// ---------- 55_reactions ----------
{
// Réactions. Quand on a été volé, calomnié ou trompé, on peut répondre l'année suivante, mais pas à chaque fois.
// Quand on a perdu une partie, on peut proposer une revanche, double ou rien.
const { reg } = require("../socialkit");

const fresh = (g, A, B) => (g.grievances || []).find((x) => x.v === A.seat && x.c === B.seat && x.round === g.round - 1 && !x.used);
const lost = (g, A, B) => (g.lostGames || []).find((x) => x.loser === A.seat && x.winner === B.seat && x.round === g.round - 1 && !x.used);
const gate = (g, A, B, pct) => ((g.round * 7 + A.seat * 3 + B.seat * 5) % 10) < pct;
const GAMES = { course: "la course", quiz: "le quiz", charme: "le concours de charme", blackjack: "le blackjack", echecs: "les échecs", petanque: "la pétanque", cartes: "les cartes" };

reg({ id: "porter_plainte", grp: "reaction", ic: "⚖️", l: "Porter plainte", mode: "direct", ages: [14, 110], w: 30, cool: 0, coolPair: 0,
  d: (A, g) => "On t'a fait du tort l'an dernier. Tu peux saisir la justice, avec des chances variables de gagner. Si tu perds, tu as perdu ton temps.",
  ok: (g, A, B) => !!fresh(g, A, B) && gate(g, A, B, 7), fit: () => 3,
  direct: [
    { w: (g, A, B) => Math.max(0.2, Math.min(0.8, 0.5 + (A.stats.intel - B.stats.intel) / 250 + (A.stats.repute - B.stats.repute) / 300)), special: "plainte_ok",
      a: { bonheur: 6, repute: 2 }, b: { repute: -10, bonheur: -5 },
      ta: "Tu portes plainte contre $B. L'enquête tient la route et le juge te donne raison. Tu ressors du tribunal la tête haute.", tb: "$A t'a traîné(e) devant la justice et tu as perdu. Le jugement fait le tour de la ville.", bond: { riv: 8 }, news: "⚖️ $A a gagné son procès contre $B." },
    { w: (g, A, B) => 1 - Math.max(0.2, Math.min(0.8, 0.5 + (A.stats.intel - B.stats.intel) / 250 + (A.stats.repute - B.stats.repute) / 300)), special: "plainte_ko",
      a: { bonheur: -4 }, b: { bonheur: 1 },
      ta: "Ta plainte contre $B est classée sans suite, faute de preuves. Tu as payé un avocat pour rien.", tb: "$A a porté plainte contre toi, qui a été classée sans suite. Tu te contentes de hausser les épaules.", bond: { riv: 6 } },
  ] });

reg({ id: "demenir_rumeur", grp: "reaction", ic: "📣", l: "Démentir publiquement", mode: "direct", ages: [12, 110], w: 20, cool: 0, coolPair: 0,
  d: "Une rumeur t'a visé. Tu prends la parole devant tout le monde pour rétablir les faits.",
  ok: (g, A, B) => { const x = fresh(g, A, B); return !!x && (x.kind === "rumor" || x.kind === "denounce") && gate(g, A, B, 8); }, fit: () => 2.5,
  direct: [
    { w: 0.65, a: { repute: 9, bonheur: 4 }, b: { repute: -5 }, ta: "Ton démenti est limpide et ton adversaire n'a rien à répondre. Les gens te croient à nouveau.", tb: "$A prend la parole et ruine la rumeur que tu avais lancée. Tu passes pour un(e) menteur(se).", bond: { riv: 6 }, special: "plainte_ko" },
    { w: 0.35, a: { repute: -3, bonheur: -3 }, b: { repute: 1 }, ta: "Ton démenti sonne faux, et chacun y voit un aveu. La rumeur continue sa route.", tb: "Le démenti de $A est si maladroit qu'il te rend service.", bond: { riv: 4 }, special: "plainte_ko" },
  ] });

reg({ id: "revanche", grp: "reaction", ic: "🔁", l: "Demander une revanche", mode: "offer", ages: [8, 110], w: 30, cool: 0, coolPair: 0,
  d: (A, g) => "Tu as perdu la dernière fois. Tu proposes une revanche, double ou rien.",
  ask: "$A veut sa revanche, double ou rien.",
  ok: (g, A, B) => !!lost(g, A, B) && gate(g, A, B, 6), fit: () => 3,
  no: { ta: "$B refuse la revanche, en disant qu'il vaut mieux rester sur une victoire.", bond: { aff: -1, riv: 3 } },
  yes: [{ w: 1, special: "revanche", ta: "Tu acceptes la revanche avec $B.", tb: "$A obtient sa revanche.", bond: { riv: 3, aff: 1 } }] });
}

// ---------- 60_classiques ----------
{
// Actions de base, gérées par social.js (argent, couple, mariage, entreprise, vol, rumeur, dénonciation, défi).
// Elles sont proposées selon l'âge, le couple et les liens, comme toutes les autres.
const { reg, bond, single, coupleWith, married } = require("../socialkit");

reg({ id: "gift", legacy: true, grp: "argent", ic: "🎁", l: "Faire un cadeau", d: "Tu offres de l'argent. Pas besoin de réponse.", mode: "direct", ui: "amount",
  ages: [10, 120], w: 6, cool: 1, coolPair: 2 });

reg({ id: "loan", legacy: true, grp: "argent", ic: "🏦", l: "Prêter de l'argent", d: "Avec intérêts, remboursable dans quelques années.", ui: "loan",
  ages: [16, 120], w: 5, cool: 2, coolPair: 3, ok: (g, A) => A.cash >= 1000 });

reg({ id: "ask", legacy: true, grp: "argent", ic: "🙏", l: "Demander de l'aide", d: "Tu demandes de l'argent. À l'autre de décider, entièrement ou à moitié.", ui: "amount",
  ages: [12, 120], w: 5, cool: 2, coolPair: 3, fit: (g, A) => (A.cash < 3000 || A.debt > 0 ? 1.6 : 0.5) });

reg({ id: "couple", legacy: true, grp: "coeur", ic: "💘", l: "Sortir ensemble", d: "Vous deviendrez un couple, avec dépenses partagées et un petit plus de bonheur. Une rupture est toujours possible.",
  ages: [15, 100], w: 8, cool: 2, coolPair: 2, prio: 1, ok: (g, A, B, b) => single(A) && single(B) && Math.abs(A.age - B.age) <= 25 && (b.aff >= 14 || !!b.tags.crush),
  fit: (g, A, B, b) => (b.tags.crush ? 3 : b.aff >= 30 ? 1.5 : 0.8) * (Math.abs(A.age - B.age) <= 8 ? 1 : 0.4) });

reg({ id: "marry", legacy: true, grp: "coeur", ic: "💍", l: "Demander en mariage", d: "Il faut déjà être en couple. Le mariage lie vos fortunes en cas de décès ou de divorce.",
  ages: [18, 120], w: 12, cool: 1, coolPair: 2, prio: 2, ok: (g, A, B, b) => !!(A.partner && A.partner.player === B.seat && A.partner.status === "couple") && (g.round - (b.tags.couple !== undefined ? b.tags.couple : g.round - 1)) >= 1 });

reg({ id: "company", legacy: true, grp: "argent", ic: "🤝", l: "Fonder une entreprise", d: "Chacun investit la même somme dans une société à parts égales.", ui: "amount",
  ages: [18, 80], w: 5, cool: 3, coolPair: 4, ok: (g, A, B) => A.cash >= 3000 && !A.retired, fit: (g, A, B, b) => (b.aff >= 20 ? 1.3 : 0.6) });

reg({ id: "steal", legacy: true, grp: "coup_bas", ic: "🦹", l: "Voler", d: "Tu piques de l'argent. Risque d'être attrapé(e).", hostile: true, mode: "direct", ui: "tier",
  ages: [10, 80], w: 4, cool: 2, coolPair: 2, ok: (g, A, B, b) => b.aff < 60 });

reg({ id: "rumor", legacy: true, grp: "coup_bas", ic: "🗣️", l: "Répandre une rumeur", d: "Tu salis sa réputation. Si c'est découvert, ça se retourne contre toi.", hostile: true, mode: "direct",
  ages: [12, 100], w: 5, cool: 2, coolPair: 2, ok: (g, A, B, b) => b.aff < 70 });

reg({ id: "denounce", legacy: true, grp: "coup_bas", ic: "📢", l: "Dénoncer", d: "Tu signales ses casseroles à la police. Si c'est faux, ça te coûte cher.", hostile: true, mode: "direct",
  ages: [18, 100], w: 3, cool: 3, coolPair: 3, ok: (g, A, B, b) => b.riv >= 10 || !!b.tags.ex });

reg({ id: "duel", legacy: true, grp: "jeu", ic: "⚔️", l: "Lancer un défi", d: "Un pari d'argent sur une épreuve adaptée à votre âge à tous les deux.", ui: "game",
  ages: [8, 110], w: 6, cool: 1, coolPair: 2,
  fit: (g, A, B) => (Math.max(A.age, B.age) >= 55 ? 0.5 : Math.max(A.age, B.age) >= 40 ? 0.7 : 1.2),
  label: (A) => (A.age < 14 ? "Défier à la récré" : A.age >= 55 ? "Proposer une partie" : A.age >= 40 ? "Proposer un pari amical" : "Lancer un défi") });
}

// ---------- 75_alliances ----------
{
// Les liens positifs qui comptent pour de vrai. Alliances, secours financier, carnet d'adresses, financement d'un projet.
const { reg } = require("../socialkit");

reg({ id: "pacte_alliance", grp: "amitie", ic: "🤝", l: "Sceller une alliance", mode: "offer", ages: [14, 100], w: 6, cool: 4, coolPair: 8,
  d: "Une vraie alliance. Vous vous défendez l'un l'autre, vous pouvez compter l'un sur l'autre quand ça va mal, et si l'un de vous trahit l'autre, la rupture sera brutale.",
  ask: "$A te propose une alliance, pour se défendre et se soutenir quoi qu'il arrive.",
  ok: (g, A, B, b) => b.aff >= 25 && b.riv < 20 && !b.tags.allie && !b.tags.betrayed, fit: (g, A, B, b) => 0.8 + b.aff / 60,
  no: { ta: "$B préfère garder sa liberté pour le moment.", bond: { aff: -1 } },
  yes: [{ w: 1, tag: "allie", a: { bonheur: 5, repute: 1 }, b: { bonheur: 5, repute: 1 }, ta: "$B serre ta main. Vous voilà alliés, pour le meilleur et pour le pire.", tb: "Tu serres la main de $A. Vous voilà alliés, pour le meilleur et pour le pire.", bond: { aff: 12 }, news: "🤝 $A et $B scellent une alliance." }] });

reg({ id: "sauver_dettes", grp: "amitie", ic: "🛟", l: "Éponger ses dettes", mode: "direct", ages: [20, 100], w: 4, cool: 4, coolPair: 5,
  d: "Tu règles une bonne partie de ses dettes, jusqu'à 40 % de ton argent. Il ou elle ne l'oubliera jamais.",
  ok: (g, A, B, b) => B.debt >= 5000 && A.cash >= 3000 && (b.aff >= 30 || b.tags.allie || !!(A.partner && A.partner.player === B.seat)), fit: (g, A, B, b) => 1.2 + b.aff / 100,
  direct: [{ w: 1, special: "bailout", a: { bonheur: 3, bonte: 2, repute: 3 }, b: { bonheur: 8 }, ta: "Tu tends la main à $B au pire moment.", tb: "$A tend la main au pire moment.", bond: { aff: 25 } }] });

reg({ id: "presenter_reseau", grp: "travail", ic: "🥂", l: "Ouvrir son carnet d'adresses", mode: "direct", ages: [22, 75], w: 4, cool: 3, coolPair: 4,
  d: "Tu présentes ton proche aux bonnes personnes. Son travail est remarqué, il ou elle peut obtenir une augmentation, ou une piste d'emploi sérieuse s'il ou elle n'en a pas.",
  ok: (g, A, B) => A.stats.repute >= 55 || A.cash >= 100000, fit: (g, A, B, b) => (b.aff >= 25 ? 1.2 : 0.4) + (A.stats.repute >= 70 ? 0.5 : 0),
  direct: [{ w: 1, special: "intro_network", a: { bonheur: 3 }, b: { bonheur: 5 }, ta: "Tu fais jouer ton réseau pour $B.", tb: "$A fait jouer son réseau pour toi.", bond: { aff: 8 } }] });

reg({ id: "financer_projet", grp: "argent", ic: "💼", l: "Financer son projet", mode: "offer", ages: [22, 85], w: 4, cool: 4, coolPair: 5,
  d: "Tu mises environ 8 % de ton argent sur son idée. Si ça prend, tu retrouves ta mise avec un très joli bénéfice. Sinon, tu perds tout.",
  ask: "$A veut financer ton projet, en échange d'une part des bénéfices.",
  ok: (g, A, B, b) => A.cash >= 15000 && b.aff >= 20 && b.riv < 25, fit: (g, A, B, b) => 0.8 + b.aff / 100 + (B.traits.ambition >= 60 ? 0.4 : 0),
  no: { ta: "$B ne veut pas mélanger l'argent et l'amitié.", bond: { aff: -1 } },
  yes: [{ w: 1, special: "fund", ta: "$B accepte ton financement.", tb: "Tu acceptes l'argent de $A.", bond: { aff: 3 } }] });

reg({ id: "confidences", grp: "amitie", ic: "🤫", l: "Partager un secret", mode: "offer", ages: [12, 100], w: 5, cool: 5, coolPair: 8,
  d: "Tu confies quelque chose que personne ne sait. Ça vous rapproche beaucoup, mais si vous vous fâchez un jour, l'autre pourra s'en servir.",
  ask: "$A veut te confier un secret.",
  ok: (g, A, B, b) => b.aff >= 25 && b.riv < 15 && !b.tags.confident, fit: (g, A, B, b) => 0.7 + b.aff / 70,
  no: { ta: "$B préfère ne rien savoir.", bond: { aff: -1 } },
  yes: [{ w: 1, tag: "confident", a: { bonheur: 5 }, b: { bonheur: 4 }, ta: "$B écoute sans juger. Quelque chose de lourd s'envole.", tb: "$A te confie un secret. Tu mesures la confiance qu'on te fait.", bond: { aff: 16 } }] });
}
// ---------- 60_nouveautes ----------
{
// Nouvelles interactions entre joueurs. Tables de jeu, paris communs et défis publics.
const { reg } = require("../socialkit");

const STK = require("../stake");
const cash2 = (n) => (g, A, B) => Math.min(STK.liquidity(A), STK.liquidity(B)) >= n;

reg({ id: "table_blackjack", grp: "jeu", ic: "🂡", l: "Proposer une partie de blackjack", d: "Une table, un paquet de cartes et la mise que tu choisis. Le croupier, c'est le hasard.",
  stake: true, ages: [18, 110], w: 15, cool: 1, coolPair: 1, ok: cash2(300),
  yes: [{ w: 1, a: {}, b: {}, ta: "Tu t'assois à la table avec $B, les jetons alignés et le sourire en coin.", tb: "$A te propose une partie de blackjack. Tu t'assois sans trop réfléchir.", bond: { aff: 3 }, special: "mini_blackjack" }],
  no: { ta: "$B préfère garder ses jetons pour une autre fois.", bond: { aff: -1 } } });

reg({ id: "tournoi_poker", grp: "jeu", ic: "🃏", l: "Lancer une partie de poker", d: "Quatre tours de bluff, de relances et de regards glacés. La mise que tu choisis est le maximum que le perdant peut laisser.",
  stake: true, ages: [18, 110], w: 10, cool: 1, coolPair: 2, ok: cash2(500),
  yes: [{ w: 1, a: {}, b: {}, ta: "Tu bats les cartes devant $B. La partie de poker commence.", tb: "$A abat sa première carte avec un air de défi. Tu relèves.", bond: { aff: 2, riv: 1 }, special: "mini_poker" }],
  no: { ta: "$B refuse de jouer, au grand regret de ton paquet de cartes.", bond: { aff: -1 } } });

reg({ id: "coinvest_duo", grp: "argent", ic: "📊", l: "Investir à deux dans une opportunité", d: "Vous mettez la même somme et vous partagez le résultat. Plus vous êtes lucides tous les deux, plus ça rapporte.",
  ages: [21, 100], w: 7, cool: 2, coolPair: 3, ok: cash2(5000), fit: (g, A, B, b) => (b.aff >= 20 ? 1.4 : 0.8),
  yes: [{ w: 1, a: {}, b: {}, ta: "Toi et $B misez ensemble sur une belle occasion, la main sur le cœur et l'autre sur le portefeuille.", tb: "$A t'embarque dans un investissement à deux. Vous signez sans trop relire.", bond: { aff: 3 }, special: "coinvest" }],
  no: { ta: "$B trouve ton plan trop risqué et décline poliment.", bond: { aff: -1 } } });

reg({ id: "debat_public", grp: "jeu", ic: "🎤", l: "Débattre en public", d: "Un sujet qui fâche, une salle pleine et un seul vainqueur. L'éloquence compte plus que l'argent.",
  ages: [18, 110], w: 7, cool: 2, coolPair: 2,
  yes: [{ w: 1, a: {}, b: {}, ta: "Toi et $B montez sur scène pour un débat qui promet des étincelles.", tb: "$A te défie dans un débat public. La salle est déjà installée.", bond: { riv: 2 }, special: "debat_public", news: "🎤 $A et $B s'affrontent dans un débat public." }],
  no: { ta: "$B se dérobe, la salle repart déçue.", bond: { aff: -1 } } });

reg({ id: "soiree_cuisine", grp: "social", ic: "🍲", l: "Cuisiner ensemble pour des amis", d: "Un menu ambitieux, une cuisine minuscule et des invités affamés.",
  ages: [16, 110], w: 6, cool: 2, coolPair: 2, cost: 120, split: true,
  yes: [
    { w: 0.6, a: { bonheur: 5, creatif: 2 }, b: { bonheur: 5, creatif: 2 }, ta: "Le repas est un succès, la cuisine un champ de bataille. Toi et $B riez jusqu'à minuit.", tb: "Avec $A, le dîner est délicieux et la vaisselle interminable.", bond: { aff: 8 } },
    { w: 0.4, a: { bonheur: 2, creatif: 1 }, b: { bonheur: 2 }, ta: "Le gratin brûle, mais la soirée est sauvée par une commande de pizzas.", tb: "Le gratin de $A finit au four trop longtemps. La pizza sauve la soirée.", bond: { aff: 4 } },
  ],
  no: { ta: "$B a déjà prévu de dîner ailleurs.", bond: { aff: -1 } } });

reg({ id: "service_rendu", grp: "social", ic: "🔧", l: "Rendre un service concret", d: "Un déménagement, un dossier à relire ou une voiture en panne. Ça se rend, un jour ou l'autre.",
  ages: [16, 110], w: 6, cool: 2, coolPair: 2,
  yes: [
    { w: 0.7, a: { bonheur: 3, bonte: 2 }, b: { bonheur: 5 }, ta: "Tu consacres ton week-end à aider $B. Rien de glorieux, mais $B s'en souviendra longtemps.", tb: "$A t'aide à tout régler sans rien demander. Tu lui dois une fière chandelle.", bond: { aff: 12 }, tag: "service" },
    { w: 0.3, a: { bonheur: 1, bonte: 1 }, b: { bonheur: 3 }, ta: "Tu donnes un coup de main à $B, avec plus de bonne volonté que d'efficacité.", tb: "$A fait de son mieux, et c'est déjà bien.", bond: { aff: 6 } },
  ],
  no: { ta: "$B se débrouille sans toi.", bond: { aff: -1 } } });

}
}

// ---------- 70_conflits ----------
{
// Les grands coups des rivalités. Ils changent vraiment la vie de la cible, en bien pour celui qui réussit et en mal pour celui qui échoue.
// Chaque coup dépend du rapport de force entre les deux joueurs (fortune, intelligence, charme, réputation, culot).
const { reg } = require("../socialkit");
const F = require("../feud");

const win = (base) => (g, A, B) => F.odds(g, A, B, base);
const lose = (base) => (g, A, B) => 1 - F.odds(g, A, B, base);
const guilty = (B) => B.record > 0 || B.flags.illicite || B.flags.voleur || B.flags.fugitif || (B.job && /illicite/.test(B.job.track || ""));

reg({ id: "ruiner_affaires", grp: "coup_bas", ic: "📉", l: "Ruiner ses affaires", hostile: true, mode: "direct", ages: [22, 90], w: 5, cool: 3, coolPair: 3,
  d: "Tu actives tes contacts, tu débauches ses clients, tu fais pression sur ses fournisseurs. Si tu es plus fort, il ou elle perd beaucoup d'argent et tu en récupères une partie. Si tu es plus faible, c'est toi qui paies.",
  cost: 2000, ok: (g, A, B) => B.cash > 3000, fit: (g, A, B, b) => (b.riv >= 25 ? 1.6 + b.riv / 80 : 0),
  direct: [
    { w: win(0.5), special: "ruin_ok", a: { bonheur: 5, honnete: -3 }, b: { bonheur: -8 }, ta: "Tes manœuvres portent leurs fruits. Les clients de $B changent de crémerie, un par un.", tb: "Tes clients te quittent un par un et personne ne veut te dire pourquoi.", bond: { riv: 14, aff: -8 } },
    { w: lose(0.5), special: "ruin_ko", a: { bonheur: -4 }, b: { bonheur: 1 }, ta: "$B a des amis plus puissants que prévu, et ton plan se retourne contre toi.", tb: "Tu déjoues une manœuvre de $A grâce à de bons appuis. Tu notes l'adresse.", bond: { riv: 8 } },
  ] });

reg({ id: "faire_licencier", grp: "coup_bas", ic: "🚪", l: "Faire perdre son emploi", hostile: true, mode: "direct", ages: [20, 65], w: 4, cool: 4, coolPair: 4,
  d: "Une lettre anonyme, un mot à l'oreille de sa direction, un rapport qui circule. Si ça marche, il ou elle perd son poste.",
  cost: 800, ok: (g, A, B) => !!B.job, fit: (g, A, B, b) => (b.riv >= 22 ? 1.4 : 0),
  direct: [
    { w: win(0.4), special: "fire_ok", a: { bonheur: 4, honnete: -3 }, b: { bonheur: -6 }, ta: "Ton dossier fait mouche chez l'employeur de $B.", tb: "Un dossier arrive sur le bureau de ta direction.", bond: { riv: 14, aff: -8 } },
    { w: lose(0.4), a: { bonheur: -3, repute: -4 }, b: { bonheur: 2, repute: 2 }, ta: "Ta manœuvre est découverte et la direction de $B prend sa défense. Tu perds la face.", tb: "La direction de ton employeur t'apprend qu'on a voulu te nuire. Elle te soutient.", bond: { riv: 10 } },
  ] });

reg({ id: "fouiller_passe", grp: "coup_bas", ic: "🗂️", l: "Déterrer son passé", hostile: true, mature: true, mode: "direct", ages: [25, 85], w: 4, cool: 4, coolPair: 4,
  d: "Tu paies un enquêteur pour fouiller la vie de ta cible. Mieux vaut qu'elle ait quelque chose à cacher, sinon tu auras jeté ton argent.",
  cost: 2500, fit: (g, A, B, b) => (b.riv >= 25 ? 1.3 : 0),
  direct: [
    { w: (g, A, B) => (guilty(B) ? 0.78 : 0.3), special: "dirt_ok", a: { bonheur: 3, honnete: -2 }, b: { bonheur: -6 }, ta: "L'enquêteur revient avec une enveloppe épaisse sur $B.", tb: "Quelqu'un a fouillé ton passé.", bond: { riv: 16, aff: -8 } },
    { w: (g, A, B) => (guilty(B) ? 0.22 : 0.7), a: { bonheur: -3 }, b: { bonheur: 0 }, ta: "L'enquêteur ne trouve rien de croustillant sur $B. Tu as payé pour apprendre que c'est quelqu'un de bien.", tb: "Un enquêteur rôde autour de toi, mais n'a rien à trouver. Tu es plus tranquille que jamais.", bond: { riv: 6 } },
  ] });

reg({ id: "tendre_piege", grp: "coup_bas", ic: "🪤", l: "Lui tendre un piège", hostile: true, mature: true, mode: "direct", ages: [22, 85], w: 3, cool: 5, coolPair: 5,
  d: "De fausses preuves, un faux témoin, un anonyme à la police. Si ça marche, ta cible va en prison. Si ça rate, c'est toi qui y vas.",
  cost: 6000, ok: (g, A, B, b) => b.riv >= 45, fit: (g, A, B, b) => 1.2,
  direct: [
    { w: win(0.36), special: "frame_ok", a: { bonheur: 5, honnete: -6 }, b: { bonheur: -8 }, ta: "Le piège se referme sans bruit.", tb: "Tout t'accuse. Tu ne comprends pas encore pourquoi.", bond: { riv: 20, aff: -15 } },
    { w: lose(0.36), special: "frame_ko", a: { bonheur: -8, honnete: -4 }, b: { bonheur: 2 }, ta: "Tout s'effondre dès le premier interrogatoire.", tb: "Un piège monté contre toi s'écroule.", bond: { riv: 14 } },
  ] });

reg({ id: "saccager_biens", grp: "coup_bas", ic: "🔥", l: "Saccager ses biens", hostile: true, mature: true, mode: "direct", ages: [20, 85], w: 3, cool: 4, coolPair: 4,
  d: "Une nuit, quelques complices, du matériel. Ta cible perd un bien. Une caméra, un voisin, et c'est toi qui paies.",
  cost: 1500, ok: (g, A, B, b) => b.riv >= 45, fit: () => 1,
  direct: [
    { w: win(0.58), special: "wreck_ok", a: { bonheur: 4, honnete: -5 }, b: { bonheur: -9 }, ta: "Tout s'est passé comme prévu.", tb: "Tu découvres le saccage au petit matin.", bond: { riv: 18, aff: -12 } },
    { w: lose(0.58), special: "wreck_ko", a: { bonheur: -5, honnete: -3 }, b: { bonheur: 1 }, ta: "Rien ne se passe comme prévu.", tb: "Une tentative de dégradation échoue.", bond: { riv: 12 } },
  ] });

reg({ id: "contrat_tueur", grp: "coup_bas", ic: "🕶️", l: "Mettre un contrat sur sa tête", hostile: true, mature: true, mode: "direct", ages: [25, 85], w: 3, cool: 4, coolPair: 6,
  d: "30 000 € dans une enveloppe, un nom, une adresse. Le contrat peut réussir, blesser gravement, rater complètement ou se retourner contre toi avec des années de prison. On ne revient pas en arrière.",
  cost: 30000, ok: (g, A, B, b) => b.riv >= 60, fit: () => 1,
  direct: [
    { w: 0.12, special: "hit_dead", a: { bonheur: -6, honnete: -10, bonte: -8 }, b: {}, ta: "Tu as franchi la dernière ligne.", tb: "Ta vie s'arrête là.", bond: { riv: 20 } },
    { w: 0.26, special: "hit_hurt", a: { bonheur: -3, honnete: -8, bonte: -6 }, b: {}, ta: "Tu as lancé les hostilités les plus sombres.", tb: "Quelqu'un a voulu ta mort.", bond: { riv: 20 } },
    { w: 0.3, special: "hit_miss", a: { bonheur: -5, honnete: -6 }, b: {}, ta: "Tu as perdu ton argent et ton sommeil.", tb: "Tu as senti passer le vent du boulet.", bond: { riv: 10 } },
    { w: 0.32, special: "hit_caught", a: {}, b: {}, ta: "Tout part en cacahuète.", tb: "Un tueur à gages vient d'être arrêté.", bond: { riv: 20 } },
  ] });
}
