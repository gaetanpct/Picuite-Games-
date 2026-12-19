// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 10_jeunesse ----------
{
// Actions de l'enfance et de l'adolescence. Pas d'argent ici, des jeux, des pactes, des cabanes et des premiers émois.
const { reg, bond, single } = require("../socialkit");

const KID = [6, 13];
const TEEN = [13, 18];

reg({ id: "pacte_copains", grp: "amitie", ic: "🤞", l: "Faire un pacte de copains", d: "Un serment solennel, une poignée de main secrète et un goûter partagé.",
  ages: [6, 14], w: 8, cool: 3, ok: (g, A, B, b) => !b.tags.pacte,
  yes: [{ w: 1, a: { bonheur: 4, sociable: 2 }, b: { bonheur: 4, sociable: 2 }, ta: "$B accepte le pacte avec un sérieux de notaire. Vous scellez le tout avec une poignée de main secrète et un biscuit coupé en deux.", tb: "Tu jures fidélité éternelle à $A, une main sur le cœur et l'autre sur le goûter.", bond: { aff: 22 }, tag: "pacte" }],
  no: { a: { bonheur: -2 }, ta: "$B trouve que les pactes, c'est pour les bébés. Tu te consoles avec un biscuit.", bond: { aff: -2 } } });

reg({ id: "cabane_commune", grp: "jeu", ic: "🛖", l: "Construire une cabane ensemble", d: "Des planches, du carton, un drapeau et beaucoup d'ambition architecturale.",
  ages: KID, w: 8, cool: 2,
  yes: [
    { w: 0.75, a: { creatif: 3, bonheur: 4 }, b: { creatif: 3, bonheur: 4 }, ta: "La cabane tient debout, avec un toit, une porte et un règlement intérieur de quatorze articles. $B en est le gardien officiel.", tb: "Tu construis avec $A une cabane magnifique. Le règlement interdit les grands, les épinards et les filles de CE2 trop curieuses.", bond: { aff: 12 }, tag: "cabane" },
    { w: 0.25, a: { creatif: 2, bonheur: 2 }, b: { creatif: 2, bonheur: 2 }, ta: "La cabane s'effondre au premier coup de vent. Vous en riez jusqu'au soir, assis sur les ruines.", tb: "La cabane de $A et toi s'effondre en deux secondes. Fou rire immédiat.", bond: { aff: 8 } },
  ],
  no: { ta: "$B préfère jouer seul. Tu construis ta cabane tout seul et elle est très bien, merci.", bond: { aff: -1 } } });

reg({ id: "echange_cartes", grp: "jeu", ic: "🃏", l: "Échanger des cartes à collectionner", d: "Les raretés valent de l'or, les doubles valent de la patience.",
  ages: [7, 14], w: 7, cool: 2,
  yes: [
    { w: 0.65, a: { bonheur: 4, intel: 1 }, b: { bonheur: 4, intel: 1 }, ta: "L'échange est équitable. Chacun repart avec la carte qui lui manquait et un sourire de collectionneur.", tb: "Vous échangez vos cartes sans dispute. $A a la carte de ton rêve et toi la sienne.", bond: { aff: 8 } },
    { w: 0.35, a: { bonheur: 5, honnete: -3 }, b: { bonheur: -4, prudent: 2 }, ta: "Tu refiles à $B une carte brillante mais abîmée contre la plus belle de sa collection. Tu rentres chez toi avec un petit sourire et un petit poids sur la conscience.", tb: "Tu comprends trop tard que la carte brillante de $A est pliée en deux. Tu jures de ne plus jamais échanger sans lunettes.", bond: { aff: -8, riv: 8 } },
  ],
  no: { ta: "$B garde ses cartes précieusement dans son classeur. Pas question d'y toucher.", bond: { aff: -1 } } });

reg({ id: "cache_cache", grp: "jeu", ic: "🙈", l: "Jouer à cache-cache géant", d: "Toute la cour, tous les recoins, et une règle qui change toutes les cinq minutes.",
  ages: [6, 12], w: 7, cool: 2,
  yes: [
    { w: 0.6, a: { sport: 2, bonheur: 4 }, b: { sport: 2, bonheur: 4 }, ta: "Tu te caches dans un bac à sable sec, $B ne te trouve jamais. Tu gagnes la partie et un peu de terre dans les oreilles.", tb: "Tu cherches $A pendant vingt minutes. Il ou elle était dans la poubelle à papier. Respect.", bond: { aff: 9 } },
    { w: 0.4, a: { sport: 2, bonheur: 3 }, b: { sport: 2, bonheur: 4, charme: 1 }, ta: "$B te trouve en quatre secondes. Tu n'as pas la moindre idée de comment.", tb: "Tu repères $A au premier coup d'œil, grâce à ses chaussures qui dépassent. Victoire éclair.", bond: { aff: 8 } },
  ],
  no: { ta: "$B n'a pas envie de courir aujourd'hui. Tu joues contre un arbre, qui ne triche pas.", bond: { aff: -1 } } });

reg({ id: "defi_trottinette", grp: "jeu", ic: "🛴", l: "Défier à la trottinette", d: "Un tour de cour, un virage serré, et le droit de se vanter jusqu'aux vacances.",
  ages: [6, 14], w: 7, cool: 2,
  yes: [
    { w: (g, A, B) => Math.max(0.2, Math.min(0.8, 0.5 + (A.stats.sport - B.stats.sport) / 200)), a: { sport: 2, bonheur: 5, repute: 1 }, b: { bonheur: -2 }, ta: "Tu gagnes la course d'une roue d'avance et tu fais un tour d'honneur, les bras en l'air. $B réclame la revanche.", tb: "Tu perds la course de justesse. Ton honneur est blessé, ta trottinette aussi.", bond: { aff: 3, riv: 4 } },
    { w: (g, A, B) => Math.max(0.2, Math.min(0.8, 0.5 + (B.stats.sport - A.stats.sport) / 200)), a: { bonheur: -2 }, b: { sport: 2, bonheur: 5, repute: 1 }, ta: "$B te dépasse dans le dernier virage. Tu ranges ta trottinette, vexé(e), et tu prépares ta revanche.", tb: "Tu gagnes ! La cour entière a vu ton dernier virage. Tu en parleras jusqu'au collège.", bond: { aff: 3, riv: 4 } },
  ],
  no: { ta: "$B refuse, sa trottinette serait « en réparation ». Personne n'est dupe.", bond: { aff: -1 } } });

reg({ id: "gouter_vole", grp: "coup_bas", ic: "🍪", l: "Piquer le goûter", d: "Un geste rapide, un biscuit disparu et un petit goût de culpabilité.", hostile: true, mode: "direct",
  ages: [6, 13], w: 6, cool: 2,
  direct: [
    { w: 0.65, a: { bonheur: 3, honnete: -2 }, b: { bonheur: -4 }, ta: "Tu piques le goûter de $B sans te faire repérer. Les miettes sont encore sur tes joues.", tb: "Ton goûter a disparu. Tu soupçonnes un fantôme en short.", bond: { riv: 8, aff: -3 } },
    { w: 0.35, a: { repute: -3, honnete: -2, bonheur: -3 }, b: { bonheur: -1 }, ta: "$B t'attrape la main dans le sac. Toute la classe voit le biscuit et ta honte.", tb: "Tu attrapes $A la main dans ton sac à goûter. Il ou elle explique que c'était « pour vérifier ».", bond: { riv: 10, aff: -5 }, news: "🍪 $A a été surpris(e) en train de piquer le goûter de $B." },
  ] });

reg({ id: "se_moquer", grp: "coup_bas", ic: "🤭", l: "Se moquer en public", d: "Un petit surnom, un grand rire dans la cour. La cruauté de l'enfance est un art.", hostile: true, mode: "direct",
  ages: [8, 17], w: 5, cool: 3,
  direct: [
    { w: 0.7, a: { bonheur: 2, bonte: -3 }, b: { repute: -3, bonheur: -5 }, ta: "Ton surnom pour $B fait le tour de la cour. Il ou elle encaisse en silence, les joues rouges.", tb: "Un surnom ridicule te colle à la peau depuis ce matin. Tu fais semblant que ça ne te touche pas.", bond: { riv: 14, aff: -8 } },
    { w: 0.3, a: { repute: -4, bonheur: -2 }, b: { repute: 1, bonheur: 1 }, ta: "Ta moquerie se retourne contre toi. Tout le monde rit de toi, pas de $B.", tb: "$A essaie de se moquer de toi, mais la blague tombe à plat. C'est même toi qui fais rire la cour.", bond: { riv: 8 } },
  ] });

reg({ id: "copier_devoirs", grp: "ecole", ic: "📝", l: "Copier sur ses devoirs", d: "Tu demandes ses réponses à quelqu'un de plus sérieux. Un peu d'éthique en moins, un peu de note en plus.",
  ages: [8, 17], w: 6, cool: 2,
  yes: [
    { w: 0.7, a: { notes: 6, honnete: -2 }, b: { honnete: -1, bonte: 1 }, ta: "Les réponses de $B sont impeccables. Tu changes deux mots pour que ça ne se voie pas, et tu récoltes une bonne note.", tb: "Tu laisses $A copier tes devoirs. Ta conscience grince un peu.", bond: { aff: 5 } },
    { w: 0.3, a: { notes: -6, repute: -2 }, b: { notes: -3, repute: -1 }, ta: "Le professeur remarque que vos deux copies contiennent la même faute d'orthographe et la même tache de confiture. Zéro pour tous les deux.", tb: "Zéro pour toi et pour $A, à cause d'une tache de confiture identique. C'est profondément injuste.", bond: { aff: -4, riv: 4 } },
  ],
  no: { ta: "$B cache sa copie avec les deux bras. Tu n'auras pas les réponses aujourd'hui.", bond: { aff: -2 } } });

reg({ id: "invitation_anniversaire", grp: "amitie", ic: "🎂", l: "Inviter à ton anniversaire", d: "Un gâteau, des ballons et un clown un peu inquiétant.",
  ages: [6, 15], w: 7, cool: 3,
  yes: [
    { w: 0.8, a: { bonheur: 5, sociable: 2 }, b: { bonheur: 4, sociable: 1 }, ta: "$B vient à ton anniversaire avec un cadeau enveloppé de façon très approximative. Tout le monde chante faux avec bonheur.", tb: "L'anniversaire de $A est une réussite totale, gâteau compris. Tu repars avec une part et un ballon.", bond: { aff: 10 } },
    { w: 0.2, a: { bonheur: 2 }, b: { bonheur: 3 }, ta: "Le clown fait peur à la moitié des invités, mais $B s'amuse comme un fou. Au moins un enfant a aimé.", tb: "Le clown est terrifiant. Tu manges trois parts de gâteau pour te remettre.", bond: { aff: 7 } },
  ],
  no: { ta: "$B a déjà un autre anniversaire ce jour-là. Tu fais semblant de comprendre.", bond: { aff: -2 } } });

reg({ id: "soiree_pyjama", grp: "amitie", ic: "🛏️", l: "Organiser une soirée pyjama", d: "Des chips, des histoires de fantômes et zéro minute de sommeil.",
  ages: [8, 15], w: 6, cool: 3,
  yes: [
    { w: 0.8, a: { bonheur: 5, sociable: 2, sante: -1 }, b: { bonheur: 5, sociable: 2, sante: -1 }, ta: "Vous passez la nuit à raconter des histoires de fantômes, à manger des chips et à ne dormir qu'à l'aube. Le lendemain, vous êtes des zombies heureux.", tb: "La soirée pyjama de $A est inoubliable. Tu te réveilles avec un feutre sur la joue.", bond: { aff: 12 } },
    { w: 0.2, a: { bonheur: 2, repute: -1 }, b: { bonheur: 3 }, ta: "Les parents de $B appellent à minuit pour dire que quelqu'un a laissé un chat dans le frigo. Fin de soirée anticipée.", tb: "On vient te chercher à minuit à cause d'un incident de chat. Tu ne sauras jamais ce qui s'est vraiment passé.", bond: { aff: 7 } },
  ],
  no: { ta: "$B n'a pas le droit de dormir ailleurs. Les règles de la maison sont dures mais justes.", bond: { aff: -1 } } });

// ---------- adolescence ----------
reg({ id: "mot_doux", grp: "coeur", ic: "💌", l: "Glisser un mot doux", d: "Un petit papier plié en quatre, un cœur dessiné sur le coin. Il peut changer ta vie ou te faire fuir au bout du monde.", mode: "direct",
  ages: [13, 40], w: 7, cool: 2, ok: (g, A, B, b) => single(A) && single(B) && !b.tags.crush, fit: (g, A, B, b) => (Math.abs(A.age - B.age) <= 4 ? 1 : 0.2),
  direct: [
    { w: (g, A, B, b) => Math.max(0.25, Math.min(0.8, 0.45 + (A.stats.charme - 50) / 200 + b.aff / 300)), a: { bonheur: 5 }, b: { bonheur: 4, charme: 1 }, ta: "$B lit ton mot, rougit, et te regarde longuement dans le couloir. Tu sens ton cœur battre à une vitesse illégale.", tb: "Tu trouves un mot doux de la part de $A. Tu le relis cinq fois, avant de le ranger précieusement dans ton agenda.", bond: { aff: 18 }, tag: "crush" },
    { w: (g, A, B, b) => Math.max(0.2, Math.min(0.75, 0.55 - (A.stats.charme - 50) / 200 - b.aff / 300)), a: { bonheur: -5, repute: -1 }, b: { bonheur: 1 }, ta: "$B lit ton mot et le passe discrètement à son voisin, qui le passe au sien. À la fin de la matinée, toute la classe connaît ton orthographe amoureuse.", tb: "Un mot doux de $A circule dans la classe. Tu préfères ne pas savoir qui l'a lu.", bond: { aff: 2 } },
  ] });

reg({ id: "bal_lyceen", grp: "coeur", ic: "💃", l: "Inviter au bal du lycée", d: "Un smoking loué, une robe d'occasion et une piste de danse où l'on évite les profs.",
  ages: [15, 18], w: 9, cool: 2, cost: 60,
  yes: [
    { w: 0.6, a: { bonheur: 7, charme: 2, repute: 1 }, b: { bonheur: 7, charme: 2 }, ta: "Vous dansez toute la soirée, avec les pieds de l'autre et les vôtres. À la fin, vous partagez un slow, un cookie et un secret.", tb: "Le bal avec $A est un grand moment. Les photos sont floues et magnifiques.", bond: { aff: 16 }, tag: "crush" },
    { w: 0.25, a: { bonheur: 3, repute: 2 }, b: { bonheur: 4, repute: 2 }, ta: "Vous finissez la soirée sur la piste de danse, devant tous, en train de refaire la chorégraphie d'un clip des années 90. Légende.", tb: "Ton passage de danse avec $A devient légendaire dans le lycée.", bond: { aff: 10 } },
    { w: 0.15, a: { bonheur: -3, repute: -1 }, b: { bonheur: -1 }, ta: "Tu renverses un verre de punch sur la robe de $B. Vous en riez tous les deux, mais pas tout de suite.", tb: "Un verre de punch atterrit sur ta tenue. $A est mortifié(e), toi aussi, mais ça passera.", bond: { aff: 3 } },
  ],
  no: { a: { bonheur: -4 }, ta: "$B a déjà un autre cavalier. Tu y vas avec des amis et tu danses sur une table, par défi.", bond: { aff: -3 } } });

reg({ id: "groupe_ensemble", grp: "arts", ic: "🎸", l: "Monter un groupe de musique", d: "Une guitare, une batterie empruntée et une certitude absolue de devenir célèbre.",
  ages: [13, 30], w: 7, cool: 3, ok: (g, A, B, b) => !b.tags.groupe,
  yes: [
    { w: 0.35, a: { creatif: 3, repute: 3, bonheur: 5 }, b: { creatif: 3, repute: 3, bonheur: 5 }, ta: "Votre premier concert, dans un garage, attire quarante personnes et un chien. C'est un succès local et une base de fans fidèles.", tb: "Le concert avec $A fait un carton dans le quartier. Un voisin vous demande même un autographe.", bond: { aff: 16 }, tag: "groupe", news: "🎸 $A et $B ont monté un groupe de musique et font un carton dans leur quartier." },
    { w: 0.65, a: { creatif: 2, bonheur: 3 }, b: { creatif: 2, bonheur: 3 }, ta: "Vous répétez beaucoup, vous vous disputez sur le nom du groupe, et vous ne jouez qu'un seul morceau. Mais quel morceau.", tb: "Le groupe avec $A se sépare au bout de trois répétitions, à cause d'une querelle de nom. Il en reste une chanson géniale.", bond: { aff: 8 }, tag: "groupe" },
  ],
  no: { ta: "$B n'a aucun sens du rythme et le sait. Tu cherches un autre batteur.", bond: { aff: -1 } } });

reg({ id: "defi_skate", grp: "jeu", ic: "🛹", l: "Défier au skate", d: "Un escalier, une rampe et des genoux qui regretteront.",
  ages: [12, 28], w: 6, cool: 2, fit: (g, A) => (A.stats.sport >= 45 ? 1.2 : 0.5),
  yes: [
    { w: (g, A, B) => Math.max(0.2, Math.min(0.8, 0.5 + (A.stats.sport - B.stats.sport) / 200)), a: { sport: 2, bonheur: 5, repute: 2 }, b: { bonheur: -2, sante: -1 }, ta: "Tu réussis la figure du siècle, enfin presque. $B est bluffé(e) et un peu écorché(e).", tb: "Tu tentes la rampe, tu rates, tu glisses sur dix mètres. $A applaudit sans méchanceté.", bond: { aff: 4, riv: 3 } },
    { w: (g, A, B) => Math.max(0.2, Math.min(0.8, 0.5 + (B.stats.sport - A.stats.sport) / 200)), a: { bonheur: -2, sante: -2 }, b: { sport: 2, bonheur: 5, repute: 2 }, ta: "Tu atterris sur le dos devant tout le skate park. $B vient t'aider et ne dit rien de poli.", tb: "Tu réussis la figure et $A te félicite en se massant le dos.", bond: { aff: 4, riv: 3 } },
  ],
  no: { ta: "$B dit que le skate, c'est pour les adolescents. Tu tombes seul(e) avec dignité.", bond: { aff: -1 } } });

reg({ id: "fete_sans_parents", grp: "fete", ic: "🏠", l: "Organiser une fête, parents absents", d: "La maison est à toi pour un week-end. C'est une très mauvaise idée, donc forcément excellente.", mature: true,
  ages: [15, 19], w: 6, cool: 3,
  yes: [
    { w: 0.4, a: { bonheur: 6, repute: 3, sociable: 2 }, b: { bonheur: 6, repute: 2 }, ta: "La fête est mythique. Le salon est un champ de bataille, mais tout le lycée en parle encore.", tb: "La fête de $A est la meilleure de l'année. Tu rentres à l'aube avec un chapeau qui n'est pas le tien.", bond: { aff: 12 }, news: "🏠 La fête de $A, parents absents, entre dans la légende." },
    { w: 0.35, a: { bonheur: 3, argent: -250, repute: -1 }, b: { bonheur: 3 }, ta: "Un vase meurt, la table de la cuisine aussi. Tu passes le dimanche à nettoyer avec une envie de disparaître.", tb: "La fête de $A tourne au désastre. Tu aides à ramasser les verres, par pure solidarité.", bond: { aff: 9 } },
    { w: 0.25, a: { bonheur: -4, repute: -3, argent: -150 }, b: { bonheur: 2 }, ta: "Les voisins appellent la police à minuit. L'agent est très gentil, mais le rapport arrive quand même chez tes parents.", tb: "La police débarque chez $A. Tu t'enfuis par le jardin, habillé(e) d'un rideau.", bond: { aff: 6 }, news: "🚨 La police a stoppé la fête de $A." },
  ],
  no: { ta: "$B est consigné(e) pour le week-end. Ta fête se fait sans la personne que tu espérais.", bond: { aff: -2 } } });

reg({ id: "faire_la_paix", grp: "paix", ic: "🕊️", l: "Faire la paix", d: "Tendre la main à quelqu'un avec qui ça s'est mal passé. Il y faut du courage et un peu de chocolat.",
  ages: [8, 120], w: 9, prio: 1, cool: 2, coolPair: 2, ok: (g, A, B, b) => b.riv >= 22,
  yes: [
    { w: 0.8, a: { bonheur: 5, bonte: 2 }, b: { bonheur: 5, bonte: 2 }, ta: "Vous vous expliquez sans crier, vous reconnaissez chacun vos torts et vous vous serrez la main. Le poids disparaît.", tb: "Tu acceptes la main tendue de $A. La vieille histoire s'éteint doucement.", bond: { riv: -35, aff: 8 }, tag: "paix" },
    { w: 0.2, a: { bonheur: 2 }, b: { bonheur: 2 }, ta: "Vous vous parlez, vous ne vous aimez pas plus, mais vous cessez de vous détester. C'est déjà un progrès.", tb: "Avec $A, ça n'ira pas plus loin qu'une trêve. C'est mieux que rien.", bond: { riv: -18 }, tag: "paix" },
  ],
  no: { a: { bonheur: -3 }, ta: "$B refuse la paix d'un haussement d'épaules. La rancune a la vie dure.", bond: { riv: 4 } } });
}

// ---------- 20_jeunes_adultes ----------
{
// Actions de la vingtaine. Colocation, voyages, soirées, premiers boulots et premiers amours qui s'installent.
const { reg, bond, single, employed, justWed, coupleWith } = require("../socialkit");

reg({ id: "coloc", grp: "vie", ic: "🏘️", l: "Prendre une colocation ensemble", d: "Un loyer partagé, un frigo partagé, et une guerre froide à propos de la vaisselle.",
  ages: [18, 32], w: 7, cool: 3, ok: (g, A, B, b) => !A.partner && !B.partner && b.aff >= 14,
  yes: [
    { w: 0.55, a: { argent: 1500, bonheur: 4, sociable: 2 }, b: { argent: 1500, bonheur: 4, sociable: 2 }, ta: "La colocation avec $B est une réussite, avec un planning de ménage qui tient presque jusqu'à la fin de l'année. Le loyer partagé fait du bien aux comptes.", tb: "Tu t'installes chez $A. Les soirées pizzas et les débats de minuit sont la meilleure partie de l'année.", bond: { aff: 14 }, tag: "coloc" },
    { w: 0.3, a: { argent: 1200, bonheur: 1 }, b: { argent: 1200, bonheur: 1 }, ta: "La vaisselle devient un sujet de politique intérieure. Vous vous parlez par post-it, avec une courtoisie tendue.", tb: "La guerre de la vaisselle fait rage chez $A. Vous écrivez vos reproches sur des post-it, avec des dessins.", bond: { aff: -4, riv: 8 } },
    { w: 0.15, a: { argent: 1000, bonheur: -3 }, b: { argent: 1000, bonheur: -3 }, ta: "Vous découvrez que $B n'a jamais lavé une assiette. Il ou elle découvre que tu ronfles. Vous vous quittez en bons termes, presque.", tb: "Coloc terminée. $A ronfle comme un tracteur, tu laves toute la vaisselle, la vie est cruelle.", bond: { aff: -6, riv: 4 } },
  ],
  no: { ta: "$B préfère vivre seul(e), ou avec son chat. Tu cherches un autre colocataire.", bond: { aff: -1 } } });

reg({ id: "voyage_duo", grp: "voyage", ic: "🧳", l: "Partir en voyage à deux", d: "Un billet, un sac à dos et toute la complicité (ou toute la dispute) qu'un long trajet peut contenir. Frais partagés.",
  ages: [18, 80], w: 8, cool: 3, cost: 1600, split: true, ok: (g, A, B, b) => b.aff >= 20 || coupleWith(A, B),
  yes: [
    { w: 0.55, a: { bonheur: 7, intel: 1 }, b: { bonheur: 7, intel: 1 }, ta: "Le voyage est magnifique. Vous vous perdez dans une ville inconnue, vous mangez des choses que vous ne savez pas nommer, et vous rentrez plus proches.", tb: "Voyager avec $A est un souvenir pour toute la vie. Vous parlez encore de ce tramway.", bond: { aff: 16 }, tag: "voyage" },
    { w: 0.3, a: { bonheur: 4 }, b: { bonheur: 4 }, ta: "Le voyage est à moitié catastrophique. Les valises sont perdues, l'hôtel est un champ de travaux, mais la compagnie sauve tout.", tb: "Entre la valise perdue et l'hôtel en travaux, tu ris plus que prévu avec $A.", bond: { aff: 10 } },
    { w: 0.15, a: { bonheur: -2 }, b: { bonheur: -2 }, ta: "Après trois jours, vous ne vous parlez plus qu'à travers le guide touristique. Vous rentrez séparément.", tb: "Le voyage tourne à la dispute sur la carte, la température du café et le sens du monde. Vous rentrez fâchés.", bond: { aff: -10, riv: 10 } },
  ],
  no: { ta: "$B n'a pas pu se libérer. Tu pars seul(e) ou tu annules, tu hésites.", bond: { aff: -1 } } });

reg({ id: "karaoke", grp: "fete", ic: "🎤", l: "Faire une soirée karaoké", d: "Un micro, un public indulgent et une chanson que personne n'aurait dû choisir.",
  ages: [16, 70], w: 7, cool: 2, cost: 80,
  yes: [
    { w: 0.35, a: { bonheur: 6, repute: 2, creatif: 1 }, b: { bonheur: 6, repute: 2 }, ta: "Votre duo sur une ballade romantique surprend la salle. Quelqu'un pleure, quelqu'un filme, personne n'oubliera.", tb: "Ton duo avec $A fait un triomphe. Le gérant du bar vous offre une tournée.", bond: { aff: 10 } },
    { w: 0.45, a: { bonheur: 5, repute: -1 }, b: { bonheur: 5, repute: -1 }, ta: "Vous chantez faux, avec une confiance étonnante. Les applaudissements sont polis, sincères et un peu inquiets.", tb: "Tu chantes tellement faux que même $A se bouche les oreilles en riant.", bond: { aff: 10 } },
    { w: 0.2, a: { bonheur: 2, repute: -3 }, b: { bonheur: 4, repute: 1 }, ta: "Tu attaques une note aiguë sans préparation. Un verre explose, le micro grésille, la salle applaudit par réflexe.", tb: "$A tente une note impossible. Un verre se brise. Le patron garde la vidéo en souvenir.", bond: { aff: 8 } },
  ],
  no: { ta: "$B jure qu'il ou elle ne chante qu'en privé. Tu fais ton karaoké en solo devant la glace.", bond: { aff: -1 } } });

reg({ id: "course_ensemble", grp: "sport", ic: "🏃", l: "S'entraîner pour un marathon ensemble", d: "Des sorties à six heures du matin, des genoux sensibles et un dossard qui rend fier.",
  ages: [20, 55], w: 6, cool: 3, fit: (g, A) => (A.stats.sport >= 48 ? 1.3 : 0.4),
  yes: [
    { w: 0.7, a: { sport: 4, sante: 2, bonheur: 5 }, b: { sport: 4, sante: 2, bonheur: 5 }, ta: "Vous franchissez la ligne d'arrivée main dans la main, trempés et radieux. La médaille pèse plus lourd que prévu.", tb: "Tu termines le marathon avec $A. Tu ne sens plus tes jambes, mais ton cœur chante.", bond: { aff: 14 } },
    { w: 0.3, a: { sport: 2, sante: -3, bonheur: 1 }, b: { sport: 3, sante: 1, bonheur: 4 }, ta: "Tu te blesses au quinzième kilomètre. $B finit la course et te rapporte une médaille et une banane.", tb: "$A se tord la cheville en pleine course. Tu termines pour deux et tu rapportes une banane en trophée.", bond: { aff: 12 } },
  ],
  no: { ta: "$B n'est pas prêt(e) à courir dix kilomètres sans une bonne raison. Tu t'entraînes avec ton ombre.", bond: { aff: -1 } } });

reg({ id: "recommander_poste", grp: "travail", ic: "🧾", l: "Recommander pour un poste", d: "Tu glisses le nom d'un ami au bon endroit. S'il fait bonne impression, il ou elle s'en souviendra longtemps.", mode: "direct",
  ages: [22, 62], w: 8, cool: 3, ok: (g, A, B, b) => employed(A) && !employed(B) && !B.retired && B.age >= 20 && b.aff >= 18 && !B.prison,
  direct: [
    { w: 0.7, a: { repute: 2, bonheur: 3 }, b: { bonheur: 6 }, ta: "Ton ancien collègue a bien reçu ta recommandation. $B a passé l'entretien avec brio, ou au moins sans trop de dégâts.", tb: "$A t'a recommandé(e). Un entretien plus tard, tu es embauché(e), et tu mesures la valeur d'un bon réseau.", bond: { aff: 16 }, special: "hire", news: "🧾 $A a fait embaucher $B." },
    { w: 0.3, a: { bonheur: 1 }, b: { bonheur: 2 }, ta: "L'entreprise cherchait quelqu'un d'autre. Ta recommandation n'a pas suffi, mais $B a apprécié le geste.", tb: "$A t'a recommandé(e), mais le poste est déjà pourvu. Le geste compte, pas le salaire.", bond: { aff: 8 } },
  ] });

reg({ id: "temoin_mariage", grp: "famille", ic: "💍", l: "Être témoin pour son mariage", d: "Tu tiens les alliances, tu prépares un discours et tu surveilles discrètement l'oncle un peu trop heureux.",
  ages: [20, 90], w: 14, prio: 2, cool: 0, coolPair: 5, ok: (g, A, B, b) => justWed(B) && b.aff >= 20 && !b.tags.temoin,
  yes: [
    { w: 0.6, a: { bonheur: 5, repute: 1, sociable: 2 }, b: { bonheur: 6 }, ta: "Ton discours de témoin fait rire puis pleurer la salle. Les alliances sont bien là, la bague de $B aussi.", tb: "$A prononce un discours inoubliable à ton mariage. Même ta grand-mère a pleuré.", bond: { aff: 22 }, tag: "temoin" },
    { w: 0.4, a: { bonheur: 3, repute: -1 }, b: { bonheur: 4 }, ta: "Tu perds les alliances une minute avant la cérémonie. Elles sont retrouvées dans ta poche gauche. Tout le monde respire.", tb: "$A perd les alliances avant la cérémonie, les retrouve dans sa poche et salue l'assistance. Tu t'en souviendras toute ta vie.", bond: { aff: 18 }, tag: "temoin" },
  ],
  no: { ta: "$B a déjà choisi un autre témoin. La vie est faite de petits deuils.", bond: { aff: -3 } } });

reg({ id: "soiree_folle", grp: "fete", ic: "🥳", l: "Organiser la soirée de l'année", d: "Le lieu, le DJ, le buffet, la liste d'invités. Tout peut arriver, surtout ce qu'on n'a pas prévu.", mature: true,
  ages: [18, 40], w: 6, cool: 3, cost: 500,
  yes: [
    { w: 0.5, a: { bonheur: 7, repute: 3, sociable: 3, sante: -2 }, b: { bonheur: 7, repute: 2, sante: -2 }, ta: "La soirée est légendaire. Un inconnu gagne le concours de danse, un autre épouse symboliquement la machine à fumée.", tb: "La soirée de $A est un raz-de-marée. Tu rentres à l'aube, avec des fleurs dans les cheveux.", bond: { aff: 12 }, news: "🥳 $A et $B ont fait la fête la plus folle de l'année." },
    { w: 0.3, a: { bonheur: 4, argent: -300, sante: -2 }, b: { bonheur: 4, sante: -2 }, ta: "L'évier déborde, la playlist plante, un invité dort dans la baignoire. Mais vous rirez encore de cette soirée dans dix ans.", tb: "La fête vire au grand n'importe quoi, et c'est exactement ce que tu voulais.", bond: { aff: 10 } },
    { w: 0.2, a: { bonheur: -3, repute: -3, argent: -400 }, b: { bonheur: 1, repute: -1 }, ta: "Le propriétaire passe en pleine soirée, en pyjama, avec un air peu amical. Tu perds un peu de ta caution et beaucoup de ta dignité.", tb: "Le propriétaire de $A fait irruption pendant que tu danses avec un cône sur la tête. Fin de partie.", bond: { aff: 5 } },
  ],
  no: { ta: "$B a un autre plan ce soir-là. Tu fais la fête sans cette personne, mais pas sans y penser.", bond: { aff: -2 } } });

reg({ id: "startup_ensemble", grp: "travail", ic: "💡", l: "Se lancer dans une idée folle à deux", d: "Un cahier de charges sur une serviette en papier. Si l'idée plaît, l'entreprise démarre pour de bon.",
  ages: [19, 40], w: 6, cool: 3, ok: (g, A, B, b) => b.aff >= 20 && !b.tags.idee,
  yes: [
    { w: 0.3, a: { ambition: 3, bonheur: 5, argent: 2500 }, b: { ambition: 3, bonheur: 5, argent: 2500 }, ta: "Votre idée plaît à un investisseur éclairé qui vous verse un petit chèque pour voir. Tout est possible.", tb: "L'idée de $A convainc un investisseur. Tu touches un petit chèque, et tu sens le goût de l'aventure.", bond: { aff: 14 }, tag: "idee" },
    { w: 0.7, a: { ambition: 2, bonheur: 2 }, b: { ambition: 2, bonheur: 2 }, ta: "L'idée est brillante, mais personne ne sait comment la construire. Vous gardez le plan, la serviette et une belle complicité.", tb: "Avec $A, vous passez des heures à rêver d'une entreprise. Le projet reste sur la serviette, mais c'était bien.", bond: { aff: 9 }, tag: "idee" },
  ],
  no: { ta: "$B préfère un vrai salaire à tes rêves de serviette. Tu lui en veux un peu.", bond: { aff: -2 } } });

reg({ id: "tuyau_placement", grp: "argent", ic: "📈", l: "Partager un tuyau de placement", d: "« Je ne devrais pas te le dire, mais... ». Il peut rapporter ou coûter cher, surtout à celui qui l'a donné.", mode: "direct",
  ages: [22, 90], w: 5, cool: 3, ok: (g, A, B, b) => b.aff >= 18,
  direct: [
    { w: 0.5, a: { repute: 2, bonheur: 3 }, b: { argent: 1800, bonheur: 4 }, ta: "Ton tuyau était bon. $B gagne un joli petit pactole et te remercie en offrant le café pendant six mois.", tb: "Le tuyau de $A était excellent. Tu gagnes un joli petit pactole sans rien faire, ce qui est la meilleure façon de gagner.", bond: { aff: 14 } },
    { w: 0.5, a: { repute: -3, bonheur: -3 }, b: { argent: -1200, bonheur: -4 }, ta: "Ton tuyau s'effondre le lendemain. $B perd un peu d'argent et ne te laisse pas oublier ton « je ne devrais pas te le dire ».", tb: "Le tuyau de $A était percé. Tu y laisses un peu d'argent et beaucoup d'illusions.", bond: { aff: -10, riv: 6 } },
  ] });

reg({ id: "visite_prison", grp: "paix", ic: "🔗", l: "Rendre visite en prison", d: "Un parloir, un panier de fruits et un immense besoin de se dire que ça ira.",
  ages: [14, 110], w: 12, prio: 1, cool: 1, coolPair: 1, prison: true, ok: (g, A, B, b) => !!B.prison && !A.prison,
  yes: [
    { w: 1, a: { bonheur: 2, bonte: 2 }, b: { bonheur: 6 }, ta: "Le parloir est étroit, les gardiens sont polis, et $B pleure presque en te voyant. Tu repars avec le cœur lourd et léger à la fois.", tb: "$A vient te voir derrière la vitre. Tu te souviens que tu comptes pour quelqu'un.", bond: { aff: 16 } },
  ],
  no: { ta: "Le parloir est complet cette semaine. Tu laisses un mot et un panier.", bond: { aff: 2 } } });
}

// ---------- 30_adultes ----------
{
// Actions de l'âge adulte. Dîners de couples, enfants, carrière, mentorat, affaires et amitiés qui durent.
const { reg, bond, single, employed, coupleWith, publicKids, married } = require("../socialkit");

reg({ id: "diner_couples", grp: "famille", ic: "🍽️", l: "Inviter à un dîner de couples", d: "Deux couples, un menu ambitieux et un silence gêné quand l'un des conjoints raconte sa blague pour la troisième fois.",
  ages: [22, 90], w: 8, cool: 3, cost: 150, ok: (g, A, B) => !!A.partner && !!B.partner && !coupleWith(A, B),
  yes: [
    { w: 0.65, a: { bonheur: 5, sociable: 2 }, b: { bonheur: 5, sociable: 2 }, ta: "Le dîner se passe dans la bonne humeur. Les conjoints s'entendent mieux que prévu, et le dessert est un triomphe.", tb: "Dîner chez $A. Les plats sont délicieux et les conjoints se découvrent une passion commune pour les puzzles.", bond: { aff: 12 } },
    { w: 0.35, a: { bonheur: 1 }, b: { bonheur: 2 }, ta: "L'un des conjoints raconte une blague de mauvais goût devant tout le monde. Le gratin sauve la soirée.", tb: "Le dîner chez $A se termine par une dispute légère sur l'ordre des plats. Le gratin met tout le monde d'accord.", bond: { aff: 6 } },
  ],
  no: { ta: "$B s'excuse, la baby-sitter a annulé. Le dîner est reporté aux calendes grecques.", bond: { aff: -1 } } });

reg({ id: "parrain", grp: "famille", ic: "🍼", l: "Devenir parrain ou marraine", d: "Tu proposes de parrainer le dernier bébé de la famille. Une couronne, un cadeau, et une vie de souvenirs.",
  ages: [18, 100], w: 14, prio: 2, cool: 0, coolPair: 6, ok: (g, A, B, b) => B.npcs.some((n) => n.kind === "child" && n.alive && n.age <= 2) && b.aff >= 20 && !b.tags.parrain,
  yes: [
    { w: 1, a: { bonheur: 5, bonte: 2, repute: 1 }, b: { bonheur: 6 }, ta: "Tu tiens le bébé de $B pour la première fois, avec la prudence d'un artificier. Tu es officiellement parrain ou marraine.", tb: "$A accepte le rôle de parrain ou marraine. Tu es heureux(se), et l'enfant bave sur son costume.", bond: { aff: 25 }, tag: "parrain" },
  ],
  no: { ta: "$B a déjà choisi quelqu'un d'autre pour le parrainage. Tu offres quand même un doudou.", bond: { aff: -2 } } });

reg({ id: "gater_filleul", grp: "famille", ic: "🧸", l: "Gâter ton filleul", d: "Un gros cadeau et un sourire. Les parents lèvent les yeux au ciel, l'enfant ne te lâche plus.", mode: "direct",
  ages: [20, 100], w: 9, cool: 2, coolPair: 2, cost: 200, ok: (g, A, B, b) => !!b.tags.parrain && publicKids(B) > 0,
  direct: [
    { w: 1, a: { bonheur: 4, bonte: 1 }, b: { bonheur: 4, argent: 100 }, ta: "Le filleul déchire le papier en trois secondes et crie de joie. Tes oreilles sifflent mais ton cœur fond.", tb: "$A arrive avec un énorme cadeau pour ton enfant, qui devient fan à vie.", bond: { aff: 8 } },
  ] });

reg({ id: "mentorat", grp: "travail", ic: "🧙", l: "Prendre sous son aile", d: "Tu transmets ton expérience à un collègue plus novice que toi. Il ou elle y gagne un coup de pouce, toi la fierté.",
  ages: [26, 90], w: 8, cool: 3, ok: (g, A, B, b) => employed(A) && employed(B) && A.yearsWorked - B.yearsWorked >= 5 && !b.tags.mentor,
  yes: [
    { w: 0.8, a: { bonheur: 4, bonte: 2, repute: 2 }, b: { intel: 2, ambition: 3, bonheur: 4, perf: 8 }, ta: "Tu apprends à $B les règles non écrites du métier, ses pièges et ses meilleurs cafés. Tu te revois à son âge.", tb: "$A t'apprend des astuces qu'aucun livre n'enseigne. Ta carrière avance plus vite.", bond: { aff: 16 }, tag: "mentor" },
    { w: 0.2, a: { bonheur: 2 }, b: { ambition: 2, bonheur: 2, perf: 2 }, ta: "$B écoute poliment tes conseils, avec le regard de quelqu'un qui a déjà tout compris. Tu souris.", tb: "$A te donne beaucoup de conseils, dont la moitié date d'une autre époque. L'autre moitié est excellente.", bond: { aff: 8 }, tag: "mentor" },
  ],
  no: { ta: "$B préfère faire ses erreurs lui-même ou elle-même. Tu respectes, avec un soupir.", bond: { aff: -1 } } });

reg({ id: "coup_pouce_carriere", grp: "travail", ic: "🚀", l: "Pousser pour une promotion", d: "Tu parles à ton patron pour qu'on remarque enfin ton protégé. Le moment est stratégique.", mode: "direct",
  ages: [28, 80], w: 14, prio: 1, cool: 3, coolPair: 4, ok: (g, A, B, b) => !!b.tags.mentor && employed(A) && employed(B),
  direct: [
    { w: 0.6, a: { repute: 2, bonheur: 4 }, b: { raise: 0.06, perf: 6, bonheur: 6 }, ta: "Ton intervention porte ses fruits. $B décroche une augmentation et t'invite au restaurant pour fêter ça.", tb: "$A a plaidé ta cause. Tu obtiens une augmentation méritée et un peu aidée par le destin.", bond: { aff: 12 } },
    { w: 0.4, a: { bonheur: 1 }, b: { perf: 3, bonheur: 2 }, ta: "Ton patron promet d'y réfléchir. Il y réfléchira longtemps.", tb: "$A parle de toi au patron. Rien ne change, mais on connaît ton nom.", bond: { aff: 6 } },
  ] });

reg({ id: "embaucher_ami", grp: "travail", ic: "🤝", l: "Embaucher dans ton entreprise", d: "Tu offres un poste à un ami sans emploi. Une main tendue, un contrat, et le risque de mélanger amitié et travail.",
  ages: [25, 70], w: 8, cool: 3, ok: (g, A, B, b) => A.assets.some((a) => a.kind === "entreprise" && !a.partnerCompany) && !employed(B) && !B.retired && B.age >= 18 && !B.prison && b.aff >= 20,
  yes: [
    { w: 0.7, a: { bonheur: 4, repute: 2 }, b: { bonheur: 7 }, ta: "$B travaille dans ton entreprise avec un enthousiasme communicatif. Les collègues l'adorent, ton comptable moins.", tb: "$A t'offre un poste dans son entreprise. Tu y arrives avec le sourire et deux chemises en trop.", bond: { aff: 14 }, special: "hire", news: "🤝 $A a embauché $B dans son entreprise." },
    { w: 0.3, a: { bonheur: -2, repute: -1, argent: -400 }, b: { bonheur: 2 }, ta: "$B s'avère charmant mais catastrophique. L'imprimante, le café et un client exigeant en font les frais.", tb: "Ton passage chez $A se termine en vaudeville avec l'imprimante. Mais le salaire est tombé.", bond: { aff: 4 }, special: "hire" },
  ],
  no: { ta: "$B préfère garder son indépendance. Tu embauches quelqu'un d'autre, et tu t'en veux un peu.", bond: { aff: -1 } } });

reg({ id: "pret_ami", grp: "argent", ic: "💶", l: "Aider un ami à boucler le mois", d: "Une enveloppe discrète, une phrase gênée, et la promesse de ne jamais en reparler.", mode: "direct",
  ages: [22, 100], w: 6, cool: 3, cost: 800, ok: (g, A, B, b) => b.aff >= 25,
  direct: [
    { w: 1, a: { bonheur: 3, bonte: 2, repute: 1 }, b: { argent: 800, bonheur: 5 }, ta: "Tu glisses l'enveloppe à $B sans un mot. Il ou elle la garde, les yeux humides.", tb: "$A te donne une enveloppe sans commentaires. Tu n'oublieras pas.", bond: { aff: 18 } },
  ] });

reg({ id: "fete_surprise", grp: "amitie", ic: "🎉", l: "Organiser une fête surprise", d: "Un gâteau caché, quinze complices et et la personne concernée qui rentre une heure trop tôt.",
  ages: [14, 100], w: 7, cool: 3, cost: 200, ok: (g, A, B, b) => b.aff >= 18,
  yes: [
    { w: 0.6, a: { bonheur: 5, sociable: 2 }, b: { bonheur: 8, repute: 1 }, ta: "$B pousse la porte, tout le monde crie « surprise ». L'émotion est immédiate, la bougie aussi.", tb: "Tu pousses la porte et tu découvres tes amis, des ballons et un gâteau. Tu rougis, tu ris, tu pleures un peu.", bond: { aff: 14 } },
    { w: 0.4, a: { bonheur: 3 }, b: { bonheur: 5 }, ta: "$B avait deviné depuis trois semaines. Il ou elle joue la surprise avec un talent d'acteur.", tb: "Tu avais deviné la fête, mais tu joues la surprise avec un talent qui mérite un prix. $A est ravi(e).", bond: { aff: 10 } },
  ],
  no: { ta: "$B est déjà pris(e) ce soir-là. Le gâteau finit en dîner pour toi seul(e).", bond: { aff: -1 } } });

reg({ id: "anniv_rond", grp: "famille", ic: "🎈", l: "Inviter à ton anniversaire rond", d: "Trente, quarante, cinquante, soixante ans. Une année d'exception pour une grande fête et un discours embarrassant.",
  ages: [20, 100], w: 16, prio: 2, cool: 0, coolPair: 0, ok: (g, A, B, b) => A.age % 10 === 0 && !b.tags["anniv" + A.age], cost: 400,
  yes: [
    { w: 0.7, a: { bonheur: 6, repute: 1, sociable: 2 }, b: { bonheur: 5 }, ta: "Tu souffles tes bougies devant tes amis. Il y a un gâteau, une chanson et une photo qui finira dans toutes les galeries.", tb: "Tu fêtes les années rondes de $A. La fête est joyeuse, le gâteau énorme, les discours un peu longs.", bond: { aff: 12 } },
    { w: 0.3, a: { bonheur: 4 }, b: { bonheur: 4 }, ta: "Le gâteau tombe, l'orchestre est en retard, mais $B reste jusqu'à la fin. Tu retiens ça.", tb: "Chez $A, le gâteau s'écroule au moment des bougies. Tout le monde applaudit.", bond: { aff: 10 } },
  ],
  no: { a: { bonheur: -3 }, ta: "$B ne peut pas venir à ta grande fête. Tu masques ta déception avec une part de gâteau.", bond: { aff: -3 } } });

reg({ id: "garde_enfants", grp: "famille", ic: "🧒", l: "Demander de garder les enfants", d: "Un week-end tranquille contre un service rendu. L'autre doit être très courageux.",
  ages: [25, 55], w: 7, cool: 2, ok: (g, A, B, b) => publicKids(A) > 0 && b.aff >= 18,
  yes: [
    { w: 0.6, a: { bonheur: 5, sante: 2 }, b: { bonheur: 1, sante: -1 }, ta: "Tes enfants adorent leur week-end. Toi tu dors enfin dix heures d'affilée, et tu te sens revivre.", tb: "Tu gardes les enfants de $A. Ils ont mangé les bonbons, déplacé les meubles et appris deux gros mots. Tu les aimes.", bond: { aff: 10 } },
    { w: 0.4, a: { bonheur: 4 }, b: { bonheur: -3, sante: -2, argent: -150 }, ta: "$B appelle à trois heures du matin, perdu(e). Tu rentres aider mais l'essentiel est fait. Vous riez ensemble.", tb: "Les enfants de $A détruisent la cuisine et enterrent le chat dans les coussins. Le chat s'en remet, toi moins.", bond: { aff: 6 } },
  ],
  no: { ta: "$B n'aime pas trop les enfants des autres. Tu comprends, tu hésites à le dire à haute voix.", bond: { aff: -1 } } });

reg({ id: "voyage_famille", grp: "voyage", ic: "🏝️", l: "Partir en vacances entre amis, avec les enfants", d: "Une location, un barbecue, des enfants hystériques. Les adultes sont aussi concernés.",
  ages: [28, 60], w: 6, cool: 3, cost: 2400, split: true, ok: (g, A, B, b) => (publicKids(A) > 0 || publicKids(B) > 0) && b.aff >= 20,
  yes: [
    { w: 0.7, a: { bonheur: 7, sante: 1 }, b: { bonheur: 7, sante: 1 }, ta: "Les enfants se lient d'amitié, les adultes aussi, la piscine déborde de rires. Tu es détendu(e) pour la première fois depuis six mois.", tb: "Les vacances avec $A restent un grand souvenir. Les enfants n'en reviennent pas de leur chance.", bond: { aff: 16 } },
    { w: 0.3, a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "Il pleut toute la semaine. Vous jouez aux cartes, vous mangez des pâtes et vous apprenez à vous supporter.", tb: "La pluie ne cesse pas chez les amis. À force de jeux de société, on apprend que $A triche.", bond: { aff: 8 } },
  ],
  no: { ta: "$B part en vacances ailleurs. Tu regardes les brochures avec un soupir.", bond: { aff: -1 } } });

reg({ id: "association_affaires", grp: "travail", ic: "🏢", l: "Fonder une société de conseil ensemble", d: "Vos réseaux, vos talents et vos mauvaises habitudes réunis sous une plaque en laiton.",
  ages: [28, 65], w: 5, cool: 4, ok: (g, A, B, b) => employed(A) && b.aff >= 22,
  yes: [
    { w: 0.4, a: { argent: 4000, ambition: 3, bonheur: 5 }, b: { argent: 4000, ambition: 3, bonheur: 5 }, ta: "La société décroche un contrat important dès le premier trimestre. Vous encaissez avec un air de modestie bien peu convaincant.", tb: "Ta société avec $A décroche son premier gros contrat. Vous trinquez à la plaque en laiton.", bond: { aff: 14 }, news: "🏢 $A et $B fondent une société de conseil qui décolle." },
    { w: 0.6, a: { argent: 800, ambition: 1 }, b: { argent: 800, ambition: 1 }, ta: "La société tient, de justesse, et surtout grâce à un client fidèle qui apprécie votre humour.", tb: "Avec $A, la société survit grâce à un client fidèle et au café gratuit.", bond: { aff: 8 } },
  ],
  no: { ta: "$B préfère rester salarié(e) et dormir tranquille. Tu en prends note.", bond: { aff: -1 } } });

reg({ id: "prendre_nouvelles", grp: "amitie", ic: "☎️", l: "Prendre des nouvelles d'un ami", d: "Un coup de fil, une visite, une épaule. Pas besoin de grand discours pour faire plaisir.", mode: "direct",
  ages: [14, 110], w: 8, cool: 3, ok: (g, A, B, b) => b.aff >= 18 || !!b.tags.pacte,
  direct: [
    { w: 1, a: { bonheur: 3, bonte: 2 }, b: { bonheur: 7 }, ta: "Tu passes l'après-midi avec $B, sans conseils, avec des gâteaux. Ça suffit largement.", tb: "$A vient te voir au moment où tu en avais le plus besoin. Tu ne l'oublieras pas.", bond: { aff: 16 } },
  ] });
}

// ---------- 40_seniors ----------
{
// Actions de la maturité avancée et de la retraite. Pétanque, souvenirs, voyages tranquilles et dernières réconciliations.
const { reg, bond, coupleWith, publicKids } = require("../socialkit");

reg({ id: "petanque", grp: "jeu", ic: "🎯", l: "Proposer une partie de pétanque", d: "Des boules, de l'ombre et un pastis. Les règles sont sacrées, la mauvaise foi aussi.",
  ages: [50, 120], w: 9, cool: 2,
  yes: [
    { w: (g, A, B) => Math.max(0.25, Math.min(0.75, 0.5 + (A.stats.sport - B.stats.sport) / 300)), a: { bonheur: 5, sociable: 2, repute: 1 }, b: { bonheur: 3 }, ta: "Tu places ta dernière boule à un cheveu du cochonnet, sous les cris de l'assistance. $B réclame un mètre, perd, et rit.", tb: "Tu perds de justesse contre $A. Tu exiges de mesurer, tu mesures, tu perds quand même.", bond: { aff: 8, riv: 2 } },
    { w: (g, A, B) => Math.max(0.25, Math.min(0.75, 0.5 + (B.stats.sport - A.stats.sport) / 300)), a: { bonheur: 3 }, b: { bonheur: 5, sociable: 2, repute: 1 }, ta: "Tu perds de peu face à $B, qui fait semblant de ne pas être content. Il ou elle exulte à l'intérieur.", tb: "Ta victoire contre $A est saluée par un silence respectueux. Tu fais semblant de ne pas t'en vanter, mais tu t'en vantes.", bond: { aff: 8, riv: 2 } },
  ],
  no: { ta: "$B a mal au dos aujourd'hui. On repasse demain, ou l'an prochain.", bond: { aff: -1 } } });

reg({ id: "veillee_souvenirs", grp: "amitie", ic: "📷", l: "Ressortir les vieilles photos", d: "Un album poussiéreux, des visages d'avant et des souvenirs qui reviennent un par un.",
  ages: [45, 120], w: 9, cool: 2, ok: (g, A, B, b) => b.aff >= 18 || coupleWith(A, B),
  yes: [
    { w: 0.8, a: { bonheur: 6, creatif: 1 }, b: { bonheur: 6 }, ta: "Vous passez la soirée sur le canapé, à rire des coupes de cheveux, à pleurer un peu, à vous souvenir de tout et de n'importe quoi.", tb: "Les vieilles photos de $A te ramènent trente ans en arrière. Vous riez, vous vous taisez, vous vous serrez la main.", bond: { aff: 16 } },
    { w: 0.2, a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "Un album contient une photo que personne ne voulait revoir. Après une seconde de gêne, tout le monde éclate de rire.", tb: "Une photo gênante circule entre vous deux. Elle est brûlée en riant, puis sauvegardée en secret.", bond: { aff: 9 } },
  ],
  no: { ta: "$B n'a plus ses lunettes. Les photos attendront.", bond: { aff: -1 } } });

reg({ id: "voyage_retraites", grp: "voyage", ic: "🚌", l: "Partir en voyage organisé", d: "Un car climatisé, un guide enthousiaste et un buffet à volonté. Frais partagés.",
  ages: [55, 120], w: 8, cool: 3, cost: 2200, split: true, ok: (g, A, B, b) => b.aff >= 18 || coupleWith(A, B),
  yes: [
    { w: 0.7, a: { bonheur: 6, sante: 1, sociable: 2 }, b: { bonheur: 6, sante: 1, sociable: 2 }, ta: "Le voyage est exactement ce que tu espérais. Les monuments sont beaux, le guide patient, le buffet pantagruélique.", tb: "Voyager avec $A, c'est la garantie de rire dès l'aéroport. Le buffet est à la hauteur de ton appétit.", bond: { aff: 13 } },
    { w: 0.3, a: { bonheur: 3, sante: -1 }, b: { bonheur: 3, sante: -1 }, ta: "Le car tombe en panne devant un champ de tournesols. Vous y passez deux heures, et c'est le meilleur moment du séjour.", tb: "Le car de ton voyage tombe en panne devant un champ de tournesols. Vous pique-niquez sur le bord de la route avec $A.", bond: { aff: 10 } },
  ],
  no: { ta: "$B préfère le fauteuil à la valise. Tu le comprends, tu regrettes quand même.", bond: { aff: -1 } } });

reg({ id: "derniere_reconciliation", grp: "paix", ic: "🤍", l: "Se réconcilier avant qu'il soit trop tard", d: "On a tous une vieille querelle qui traîne. À un certain âge, elle devient légère à porter, à condition de la déposer.",
  ages: [60, 120], w: 14, prio: 2, cool: 1, coolPair: 2, ok: (g, A, B, b) => b.riv >= 15,
  yes: [
    { w: 0.85, a: { bonheur: 8, bonte: 3 }, b: { bonheur: 8, bonte: 3 }, ta: "Vous parlez longtemps, de tout et de rien, de la querelle aussi. Quand elle revient, vous en riez. C'est fini.", tb: "Tu raccroches avec $A après deux heures de conversation. Le plus dur a été la première phrase.", bond: { riv: -50, aff: 15 }, tag: "paix" },
    { w: 0.15, a: { bonheur: 3 }, b: { bonheur: 3 }, ta: "$B ne revient pas sur le passé, mais accepte un café. C'est une belle trêve.", tb: "Tu acceptes un café avec $A. Le sujet n'est pas abordé, mais le silence est paisible.", bond: { riv: -25 }, tag: "paix" },
  ],
  no: { a: { bonheur: -4 }, ta: "$B garde ses vieilles rancunes, comme d'autres gardent leurs boutons de manchette.", bond: { riv: 3 } } });

reg({ id: "pot_retraite", grp: "famille", ic: "🥂", l: "Organiser un pot de départ en retraite", d: "Un discours, un cadeau, une grande tranche de gâteau et un collègue pris d'un fou rire.",
  ages: [58, 80], w: 16, prio: 2, cool: 0, coolPair: 5, ok: (g, A, B, b) => !!B.retired && B.retiredAt !== undefined && B.age - B.retiredAt <= 1 && b.aff >= 15 && !b.tags.potretraite,
  yes: [
    { w: 1, a: { bonheur: 4, sociable: 2 }, b: { bonheur: 8, repute: 1 }, ta: "Tu lèves ton verre à la nouvelle vie de $B. Le gâteau est énorme, les discours un peu trop longs, mais personne ne s'en plaint.", tb: "Pour ton départ en retraite, $A a tout organisé. Il y a même un gâteau en forme de canne à pêche.", bond: { aff: 16 }, tag: "potretraite" },
  ],
  no: { ta: "$B part sans cérémonie, sur la pointe des pieds. Ça fait un petit vide.", bond: { aff: -1 } } });

reg({ id: "course_deambulateurs", grp: "jeu", ic: "🦽", l: "Parier sur une course de déambulateurs", d: "Une piste, une ligne d'arrivée et un public en délire. Les concurrents ont une moyenne d'âge de quatre-vingt-un ans.", loufoque: true,
  ages: [65, 120], w: 6, cool: 3,
  yes: [
    { w: 0.5, a: { bonheur: 7, sociable: 2, repute: 2 }, b: { bonheur: 5 }, ta: "Ton déambulateur truqué avec des bandes lumineuses dépasse tous les autres. Tu remportes la coupe sous une pluie de confettis.", tb: "Tu perds la course contre $A, mais tu as dépassé un jeune de soixante-quatorze ans.", bond: { aff: 8, riv: 3 } },
    { w: 0.5, a: { bonheur: 5 }, b: { bonheur: 7, sociable: 2, repute: 2 }, ta: "Ton déambulateur dérape dans le virage final. $B passe devant, avec une grâce de pilote.", tb: "Tu gagnes la course, sous les applaudissements. La haie, elle, ne s'en remet pas.", bond: { aff: 8, riv: 3 } },
  ],
  no: { ta: "$B prétend que le déambulateur n'est pas homologué. Tu ne retrouves aucune règle écrite.", bond: { aff: -1 } } });

reg({ id: "transmettre_heritage", grp: "famille", ic: "🏺", l: "Léguer un objet de valeur sentimentale", d: "Une montre, un bijou, un service à thé. Le bien n'est pas le plus cher, mais il compte.", mode: "direct",
  ages: [60, 120], w: 6, cool: 4, coolPair: 5, ok: (g, A, B, b) => b.aff >= 35,
  direct: [
    { w: 1, a: { bonheur: 5, bonte: 2, repute: 1 }, b: { bonheur: 7, argent: 600 }, ta: "Tu offres à $B l'objet que tu gardais précieusement depuis soixante ans. Il ou elle pleure un peu, toi aussi, et c'est parfait.", tb: "$A te donne un objet qui fut longtemps le sien. Tu le gardes contre ton cœur.", bond: { aff: 20 } },
  ] });
}
