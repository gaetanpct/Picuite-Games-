// ============================================================
// Les actions propres aux carrières d'exception.
// Acteurs, musiciens, sportifs, streamers, puis les sommets de l'armée, de la finance, des médias, de la tech, d'une fédération,
// de l'espace, de la science, d'une couronne et d'un culte. Chaque carrière a ses propres choix dans l'onglet Professionnel.
// Les vrais choix construisent la carrière et la fiche (compétence, réseau, réputation, pression).
// Les mauvais chemins (dopage, délit d'initié, fausses informations...) rapportent vite, laissent une trace
// et finissent par rattraper le joueur, voir pouvoir.js (DARK, trace, darkYearly).
// Les textes évitent les deux-points.
// ============================================================
const K = require("../prokit");
const { P, out, chance, sal, scale, clamp, S } = K;
const PO = require("../pouvoir");
const C = require("../core");

const lvl = (p) => (p.job ? p.job.level : 0);
const need = (fn, extra) => Object.assign({ noprison: true, nostudy: true }, fn ? { fn } : {}, extra || {});
const inTr = (tracks, min) => (p) => !!p.job && tracks.includes(p.job.track) && lvl(p) >= (min || 0);
const gm = (a, b) => (b && b.players ? b : a);
// la trace d'une faute, voir pouvoir.js
const dark = (name, n) => { const f = (p) => { PO.trace(name, n)(p); return 1; }; f.hint = { dark: n || 1 }; return f; };
// ce qu'un choix fait sur le marché ou sur les autres joueurs
const news = (txt) => (p, x, g) => { try { gm(x, g).news(p, txt.replace(/\$nom/g, p.name), "monde"); } catch (e) { /* pas de nouvelles */ } return 1; };
const both = (...fs) => (p, x, g) => { fs.forEach((f) => f(p, x, g)); return 1; };
const rest = (ch, f) => (p) => (1 - ch(p)) * f;

// trois issues, la bonne tire son poids de la chance, le reste se répartit entre le moyen et le mauvais
// ok, mid, ko  [texte, effets]
function tri(id, ctx, ic, l, d, ch, ok, mid, ko, extra) {
  P(id, ctx, ic, l, d, Object.assign({ need: need(null), cool: 3, w: 6,
    outs: [out(ch, ok[0], ok[1], true), out(rest(ch, 0.55), mid[0], mid[1]), out(rest(ch, 0.45), ko[0], ko[1], true)] }, extra || {}));
}
// deux issues, un coup de poker
function duo(id, ctx, ic, l, d, ch, ok, ko, extra) {
  P(id, ctx, ic, l, d, Object.assign({ need: need(null), cool: 3, w: 6,
    outs: [out(ch, ok[0], ok[1], true), out(rest(ch, 1), ko[0], ko[1], true)] }, extra || {}));
}

// ============================================================
// ACTEURS
// ============================================================
const ACT = ["acteur", "cinema"];
const actNeed = (min, extra) => need(inTr(ACT, min), extra);

tri("acteur_casting", "acteur", "🎭", "Passer le casting d'un grand rôle",
  "Un réalisateur cherche son héros. Quatre cents acteurs, une salle d'attente et dix minutes devant la caméra.",
  chance(0.3, "charme", { skill: 0.004, net: 0.002, rep: 0.002 }),
  ["Le réalisateur te regarde longtemps puis te dit que le rôle est pour toi. Tu rentres chez toi sans sentir tes pieds.", { argent: (p) => sal(p, 0.35), repute: 4, bonheur: 5, flag: { grand_role: 4 }, pro: { skill: 3, net: 3, rep: 4 } }],
  ["On te rappelle pour un second rôle, moins payé mais bien écrit. Tu prends.", { argent: (p) => sal(p, 0.1), pro: { skill: 2, net: 1 } }],
  ["Tu sors de la salle en sachant que c'était raté. Ton agent ne rappelle pas de la semaine.", { bonheur: -4, pro: { rep: -3, net: -1 } }],
  { need: actNeed(0), w: 8 });

tri("acteur_film_auteur", "acteur", "🎞️", "Tourner dans un film d'auteur",
  "Petit budget, caméra à l'épaule, un cinéaste exigeant qui ne parle presque pas. Peu payé, mais les critiques regardent.",
  chance(0.45, "creatif", { skill: 0.004, rep: 0.002 }),
  ["Le film est sélectionné dans un festival et la critique te porte aux nues. Les prochains scénarios sont d'une autre qualité.", { argent: (p) => sal(p, 0.05), repute: 6, creatif: 2, flag: { film_auteur: 6 }, pro: { skill: 4, rep: 5, net: 2 } }],
  ["Le film sort dans trois salles. Ceux qui l'ont vu en parlent bien, ils sont peu nombreux.", { repute: 1, pro: { skill: 2 } }],
  ["Le tournage s'éternise, le budget manque et le film ne sortira jamais. Tu y as laissé six mois.", { bonheur: -3, pro: { rep: -2 } }],
  { need: actNeed(1), w: 6 });

tri("acteur_blockbuster", "acteur", "💥", "Accepter un blockbuster",
  "Un studio te propose un rôle dans une superproduction, avec des effets spéciaux, une campagne mondiale et un contrat sur trois films.",
  chance(0.45, "charme", { skill: 0.003, net: 0.003, rep: 0.003 }),
  ["Le film explose le box-office. Ton visage est sur tous les bus de la ville et ton agent n'arrive plus à répondre au téléphone.", { argent: (p) => sal(p, 0.8), repute: 5, bonheur: 4, flag: { blockbuster: 6 }, pro: { skill: 2, net: 5, rep: 5 }, run: news("🎬 Le film de $nom explose le box-office.") }],
  ["Le film fait ses entrées sans plus. Le studio ne lève pas l'option sur la suite.", { argent: (p) => sal(p, 0.4), pro: { net: 2, rep: 1 } }],
  ["Le film est un four. La presse te reproche d'avoir vendu ton talent et les scénarios d'auteur se font plus rares.", { argent: (p) => sal(p, 0.3), repute: -4, pro: { rep: -4, net: -1 } }],
  { need: actNeed(2), w: 5, cool: 4 });

tri("acteur_festival", "acteur", "🏆", "Monter les marches du grand festival",
  "Ton film est en sélection officielle. Tapis rouge, flashs, projection de gala et un jury qui s'enferme.",
  chance(0.28, "charme", { skill: 0.003, rep: 0.004 }),
  ["Le jury te remet le prix d'interprétation. Tu pleures en direct et la salle se lève. Ta cote monte d'un cran pour de bon.", { repute: 8, bonheur: 6, argent: (p) => sal(p, 0.2), flag: { prix_festival: 8 }, pro: { skill: 3, net: 4, rep: 7 }, run: news("🏆 $nom reçoit le prix d'interprétation au festival.") }],
  ["Les applaudissements durent douze minutes mais aucun prix ne tombe. Tu repars avec trois propositions dans la poche.", { repute: 3, pro: { net: 3, rep: 2 } }],
  ["Le film est sifflé à la projection. Les journalistes écrivent que tu n'étais pas à la hauteur.", { repute: -4, bonheur: -4, pro: { rep: -4 } }],
  { need: actNeed(2, { any: ["grand_role", "film_auteur", "blockbuster"] }), w: 5, cool: 5 });

tri("acteur_theatre", "acteur", "🎭", "Retourner sur les planches",
  "Un metteur en scène te propose un rôle dans une pièce classique. Pas de seconde prise, des soirs entiers devant un public vivant.",
  chance(0.55, "creatif", { skill: 0.004 }),
  ["La pièce joue à guichets fermés plusieurs mois. Le métier te regarde autrement et tu retrouves le goût de jouer.", { argent: (p) => sal(p, 0.1), creatif: 2, bonheur: 4, pro: { skill: 4, rep: 3 } }],
  ["La pièce tient la saison. Le public est poli et tu apprends beaucoup.", { argent: (p) => sal(p, 0.05), pro: { skill: 3 } }],
  ["Tu perds ton texte un soir de première. Une critique cruelle circule ensuite.", { repute: -3, bonheur: -3, pro: { rep: -3 } }],
  { need: actNeed(0), w: 5 });

duo("acteur_produire", "acteur", "🎥", "Produire ton propre film",
  "Tu mets ton argent dans un scénario auquel tu crois, tu choisis l'équipe, tu rends les comptes. Un pari de fou qui peut tout changer.",
  chance(0.35, "intel", { skill: 0.003, net: 0.004, rep: 0.003 }),
  ["Le film trouve son public et les droits se vendent dans le monde entier. Tu es désormais un acteur qui produit, et on te regarde autrement.", { argent: (p) => scale(p, 0.5, 200000, 8000000), repute: 5, pro: { skill: 3, net: 4, rep: 5 }, flag: { producteur: 10 } }],
  ["Le film ne trouve pas de distributeur. Tu perds une partie de ta mise et des amis dans la profession.", { argent: (p) => -scale(p, 0.18, 30000, 2500000), bonheur: -6, pro: { rep: -3, net: -2 } }],
  { need: actNeed(3), w: 3, cool: 5 });

tri("acteur_pub", "acteur", "🧴", "Prêter ton visage à une grande marque",
  "Un parfum, une montre, une banque. Un cachet énorme pour trois jours de tournage, et ton image liée à la marque pour des années.",
  chance(0.6, "charme", { rep: 0.002, net: 0.002 }),
  ["Le contrat est signé pour trois ans. Les affiches sont partout et les cachets tombent sans que tu fasses grand-chose.", { argent: (p) => sal(p, 0.5), repute: 2, pro: { net: 3 }, flag: { egerie: 3 } }],
  ["La campagne passe inaperçue. Le chèque reste le même, c'est déjà ça.", { argent: (p) => sal(p, 0.25) }],
  ["La marque est accusée de pratiques douteuses et les réseaux te demandent des comptes. Tu rends ton cachet pour calmer l'orage.", { repute: -4, pro: { rep: -3 } }],
  { need: actNeed(2), w: 5 });

duo("acteur_soiree", "acteur", "🥂", "Faire la fête avec la jeunesse dorée",
  "Les soirées après les avant-premières ouvrent des portes. Elles ont aussi des téléphones qui filment.",
  chance(0.55, "charme", { net: 0.003 }),
  ["Tu rencontres un producteur au bar. Il te donne sa carte et un rôle te revient trois mois plus tard.", { bonheur: 3, pro: { net: 4 }, run: dark("scandale_star", 1) }],
  ["Une vidéo de toi circule dès le lendemain matin. Le studio demande des explications.", { repute: -5, bonheur: -4, pro: { rep: -4 }, run: dark("scandale_star", 2) }],
  { need: actNeed(1), w: 4, cool: 3 });

// ============================================================
// MUSIQUE
// ============================================================
const MUS = ["chanteur", "dj", "producteur_musical", "chef_orchestre"];
const musNeed = (min, extra) => need(inTr(MUS, min), extra);

tri("musique_album", "musique", "💿", "Enregistrer un album",
  "Des mois en studio, des maquettes jetées, une direction à trouver. L'album qui te représente enfin, ou celui que tu regretteras.",
  chance(0.4, "creatif", { skill: 0.004, net: 0.002, rep: 0.002 }),
  ["L'album décolle sur les plateformes et un titre devient le tube de l'été. Les radios te réclament et le label ressort le chéquier.", { argent: (p) => sal(p, 0.45), repute: 5, creatif: 2, bonheur: 5, flag: { album_succes: 5 }, pro: { skill: 4, net: 3, rep: 5 } }],
  ["L'album est bien reçu par un public fidèle mais restreint. Tu rentres dans tes frais.", { argent: (p) => sal(p, 0.1), creatif: 1, pro: { skill: 3, rep: 1 } }],
  ["L'album passe à la trappe. Le label parle de reprendre la main sur ta direction artistique.", { bonheur: -5, pro: { rep: -3, net: -1 } }],
  { need: musNeed(0), w: 8 });

tri("musique_tournee", "musique", "🚌", "Partir en tournée",
  "Soixante dates, un bus, des hôtels qui se ressemblent et des salles qui se remplissent ou non. La scène te dira ce que tu vaux.",
  chance(0.5, "sport", { skill: 0.003, rep: 0.003, net: 0.002 }),
  ["Les salles s'enchaînent complètes et le public chante tous tes titres. Tu rentres épuisé(e), riche et heureux(se).", { argent: (p) => sal(p, 0.5), bonheur: 5, sante: -3, pro: { skill: 2, net: 3, rep: 5 } }],
  ["La tournée se passe bien mais les salles sont à moitié vides en province. Le bilan reste juste.", { argent: (p) => sal(p, 0.1), sante: -2, pro: { skill: 2, rep: 1 } }],
  ["Une extinction de voix annule vingt dates. L'assurance couvre à peine les frais et le public te le fait sentir.", { argent: (p) => -sal(p, 0.15), sante: -4, bonheur: -4, pro: { rep: -3 } }],
  { need: musNeed(1), w: 6, cool: 4 });

tri("musique_featuring", "musique", "🤝", "Enregistrer un duo avec une star",
  "Un nom que tout le monde connaît te propose un duo. Son public écoute ta voix, et tu auras du mal à t'en détacher.",
  chance(0.5, "charme", { net: 0.004, skill: 0.002 }),
  ["Le duo devient numéro un dans douze pays. Tu entres dans la cour des grands et ton public double.", { argent: (p) => sal(p, 0.3), repute: 5, pro: { skill: 2, net: 5, rep: 4 }, run: news("🎤 Le duo de $nom est numéro un.") }],
  ["Le duo fait un tube honnête. Tu profites de la lumière de l'autre.", { argent: (p) => sal(p, 0.1), pro: { net: 3, rep: 1 } }],
  ["Le duo est jugé opportuniste et les fans de l'autre vedette te détestent. Quelques semaines de bruit.", { repute: -3, pro: { rep: -2, net: 1 } }],
  { need: musNeed(1), w: 5 });

duo("musique_label", "musique", "🖋️", "Choisir entre une major et l'indépendance",
  "Un grand label t'offre une avance considérable et son aide pour les radios. En échange, il veut tes masters et son mot à dire.",
  chance(0.55, "intel", { net: 0.003, rep: 0.002 }),
  ["Tu signes avec la major. L'avance est énorme, la machine tourne et les radios te diffusent tout de suite.", { argent: (p) => sal(p, 0.7), pro: { net: 4, rep: 2 }, flag: { major: 8 } }],
  ["Tu refuses et tu restes indépendant(e). Moins d'argent, plus de liberté, un public qui te suit parce que tu es toi.", { creatif: 2, bonheur: 3, pro: { skill: 3, rep: 3 }, flag: { independant: 8 } }],
  { need: musNeed(1, { noflag: ["major", "independant"] }), w: 4, cool: 6 });

tri("musique_plagiat", "musique", "⚖️", "Se défendre d'une accusation de plagiat",
  "Un compositeur oublié affirme que ton refrain ressemble au sien. Les avocats sortent leurs partitions.",
  chance(0.55, "intel", { rep: 0.002 }),
  ["L'expertise musicale tranche pour toi. Le dossier est classé et ton nom sort grandi de l'affaire.", { repute: 3, pro: { rep: 2 } }],
  ["Vous trouvez un accord à l'amiable. Une partie des droits lui revient et la page est tournée.", { argent: (p) => -sal(p, 0.15), pro: { rep: -1 } }],
  ["Le tribunal te condamne à verser des dommages importants. Les médias l'écrivent en grand.", { argent: (p) => -sal(p, 0.5), repute: -6, pro: { rep: -5 } }],
  { need: musNeed(2, { any: ["album_succes"] }), w: 3, cool: 5 });

tri("musique_festival", "musique", "🎪", "Jouer en tête d'affiche d'un grand festival",
  "Cent mille personnes, une scène immense, soixante-quinze minutes pour convaincre. Le festival fait ou défait une réputation.",
  chance(0.5, "charme", { skill: 0.003, rep: 0.003 }),
  ["Le public chante avec toi jusqu'à l'extinction des feux. Les vidéos du concert font le tour du monde.", { argent: (p) => sal(p, 0.4), repute: 6, bonheur: 6, pro: { skill: 2, net: 3, rep: 6 } }],
  ["Le set est correct mais froid, le public attendait quelqu'un d'autre. Tu repars avec ton cachet.", { argent: (p) => sal(p, 0.25), pro: { skill: 1 } }],
  ["Un problème de son gâche la moitié du concert. Les commentaires sont cruels et tu rumines pendant des semaines.", { bonheur: -5, repute: -3, pro: { rep: -4 } }],
  { need: musNeed(2), w: 5, cool: 4 });

duo("musique_exces", "musique", "🍾", "Se laisser emporter par la vie de star",
  "Les after, les invités, les produits qui circulent. Tout le monde y passe, certains en sortent abîmés.",
  chance(0.6, "courage", { net: 0.002 }),
  ["Une nuit mémorable alimente ta légende. Ton public adore la version rock de toi.", { bonheur: 3, sante: -3, creatif: 2, pro: { net: 2 }, run: dark("scandale_star", 1) }],
  ["Une vidéo vire au scandale. L'avocat du label appelle à trois heures du matin et la presse prend l'affaire.", { repute: -6, bonheur: -5, sante: -4, pro: { rep: -4 }, run: dark("scandale_star", 2) }],
  { need: musNeed(1), w: 4, cool: 3 });

// ============================================================
// SPORTIFS, choix communs
// ============================================================
const SPORT = ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "f1", "ski", "natation", "pilote_course", "golf_pro"];
const sNeed = (min, extra) => need(inTr(SPORT, min), extra);
const hurt = (p) => !!(p.flags && p.flags.blesse);

tri("sport_prepa", "athlete", "🏋️", "Monter une saison de préparation intensive",
  "Un nouveau préparateur, des séances à l'aube, un régime strict. Un corps qui progresse, ou qui casse.",
  chance(0.58, "sport", { skill: 0.003 }),
  ["Tu arrives en forme comme jamais. Les chronos tombent, les adversaires te regardent autrement.", { sport: 3, sante: 2, pro: { skill: 4, rep: 2 } }],
  ["La saison est solide sans plus. Tu limites les blessures et tu progresses doucement.", { sport: 1, pro: { skill: 2 } }],
  ["Tu en fais trop. Une fatigue persistante s'installe et un muscle lâche en plein effort.", { sante: -4, sport: -1, bonheur: -2, flag: { blesse: 2 }, pro: { skill: -1, rep: -1 } }],
  { need: sNeed(0), w: 8, cool: 2 });

tri("sport_blessure", "athlete", "🩹", "Revenir après une blessure",
  "Des mois de rééducation, un genou qui tient et la tête qui doute. Revenir ou raccrocher.",
  chance(0.5, "courage", { skill: 0.003, net: 0.002 }),
  ["Tu reviens plus fort(e), avec une confiance retrouvée. Les médias parlent d'un retour de légende.", { sante: 3, bonheur: 5, repute: 3, unflag: ["blesse"], pro: { skill: 2, rep: 4 } }],
  ["Tu reviens, mais pas à ton meilleur niveau. Il faut encore du temps.", { sante: 1, unflag: ["blesse"], pro: { skill: 1 } }],
  ["La rechute arrive au bout de trois semaines. Le staff médical parle de limiter les efforts.", { sante: -5, bonheur: -5, pro: { skill: -2, rep: -2 } }],
  { need: sNeed(0, { fn: (p) => inTr(SPORT, 0)(p) && hurt(p) }), w: 10, cool: 1, prio: 1 });

tri("sport_sponsor", "athlete", "💼", "Négocier un gros contrat de sponsoring",
  "Une marque de sport veut ton nom sur ses chaussures. Les négociations se jouent avec l'agent, les images et la clause de morale.",
  chance(0.55, "charme", { net: 0.004, rep: 0.003 }),
  ["Le contrat est signé pour cinq ans avec une prime à chaque titre. Les chèques arrivent sans que tu aies à lever le petit doigt.", { argent: (p) => sal(p, 0.6), pro: { net: 4, rep: 2 }, flag: { sponsor_majeur: 5 } }],
  ["La marque propose moins que prévu et tu acceptes un contrat plus court.", { argent: (p) => sal(p, 0.25), pro: { net: 2 }, flag: { sponsor_majeur: 2 } }],
  ["Les négociations échouent. Un concurrent plus jeune récupère le contrat.", { bonheur: -4, pro: { rep: -2, net: -1 } }],
  { need: sNeed(2, { noflag: ["sponsor_majeur"] }), w: 5, cool: 4 });

duo("sport_sponsor_rompre", "athlete", "✂️", "Renouveler ou rompre avec ton sponsor",
  "Le contrat touche à sa fin. La marque t'offre un renouvellement, mais un concurrent frappe à la porte avec un chèque plus gros.",
  chance(0.6, "charme", { net: 0.003 }),
  ["Tu renégocies ton contrat à la hausse. Les deux marques se disputent ton image.", { argent: (p) => sal(p, 0.5), pro: { net: 3, rep: 2 }, unflag: ["sponsor_majeur"], flag: { sponsor_majeur: 4 } }],
  ["Tu changes de marque et l'ancienne n'apprécie pas. Quelques portes se ferment dans la profession.", { argent: (p) => sal(p, 0.3), pro: { net: -2 }, unflag: ["sponsor_majeur"] }],
  { need: sNeed(2, { any: ["sponsor_majeur"] }), w: 6, cool: 4 });

tri("sport_equipe_nationale", "athlete", "🇫🇷", "Viser la sélection pour la grande compétition",
  "Le sélectionneur prépare sa liste. Tu veux porter le maillot national, les journaux commencent à parler de ton nom.",
  chance(0.4, "sport", { skill: 0.004, rep: 0.003, net: 0.002 }),
  ["Tu es dans la liste. La cérémonie, l'hymne, les larmes. Le pays entier te regarde jouer.", { repute: 8, bonheur: 8, argent: (p) => sal(p, 0.25), flag: { selection: 6 }, pro: { skill: 3, net: 3, rep: 6 }, run: news("🇫🇷 $nom est appelé(e) en équipe nationale.") }],
  ["Tu fais partie des réservistes. Le sélectionneur te dit que tu es dans ses plans.", { repute: 2, pro: { net: 2, rep: 1 } }],
  ["Ton nom ne figure pas sur la liste. La presse sportive pose des questions et tu doutes.", { bonheur: -5, pro: { rep: -2 } }],
  { need: sNeed(2, { noflag: ["selection"] }), w: 5, cool: 4 });

tri("sport_polemique", "athlete", "🎙️", "Répondre à la presse après un échec",
  "Une défaite, des micros tendus, une phrase de trop qui peut partir en une. Parler ou se taire.",
  chance(0.6, "intel", { rep: 0.002 }),
  ["Tu réponds avec calme et honnêteté. Les journalistes saluent ta maturité et le public te soutient.", { repute: 3, bonheur: 2, pro: { rep: 3 } }],
  ["Tu t'en tires avec quelques phrases convenues. Le sujet disparaît en quarante-huit heures.", { pro: { rep: 0 } }],
  ["Une phrase mal choisie fait le tour des réseaux. Ton club te demande de t'excuser publiquement.", { repute: -5, bonheur: -4, pro: { rep: -4 } }],
  { need: sNeed(1), w: 5, cool: 3 });

duo("sport_dopage", "athlete", "💉", "Franchir la ligne rouge du dopage",
  "Un médecin t'assure que le produit est indétectable. Les résultats sont immédiats et tout le monde fait semblant de ne rien voir. C'est illégal.",
  chance(0.5, "sport", { net: 0.002 }),
  ["Tu explores de nouveaux sommets. Le chrono ne ment pas et les primes suivent. Il faut maintenant vivre avec ce secret.", { sport: 4, argent: (p) => sal(p, 0.3), pro: { skill: 5, rep: 3 }, honnete: -8, run: dark("dopage", 2) }],
  ["Ton médecin s'est trompé sur le produit. Tu t'en sors, mais ton corps a pris cher et un coéquipier a vu quelque chose.", { sante: -6, honnete: -8, bonheur: -4, pro: { rep: -2 }, run: dark("dopage", 3) }],
  { need: sNeed(1), w: 3, cool: 4, ill: true });

duo("sport_arrangement", "athlete", "🎲", "Truquer un résultat pour un parieur",
  "Un inconnu te propose une fortune pour perdre un set, rater un penalty, ralentir dans le dernier tour. Quelques secondes de honte pour beaucoup d'argent. C'est illégal.",
  chance(0.55, "intel", { net: 0.002 }),
  ["Tout se passe sans anicroche. L'argent arrive en liquide et personne n'a rien remarqué.", { argent: (p) => sal(p, 0.8), honnete: -10, bonheur: -3, pro: { net: 1 }, run: dark("match_truque", 2) }],
  ["Un enquêteur t'interroge sur des mouvements étranges chez les bookmakers. Tu nies, mais la peur te prend.", { argent: (p) => sal(p, 0.4), honnete: -10, bonheur: -6, pro: { rep: -2 }, run: dark("match_truque", 3) }],
  { need: sNeed(2), w: 2, cool: 5, ill: true });

tri("sport_reconversion", "athlete", "🧭", "Préparer l'après carrière",
  "Le corps ne suivra pas toujours. Une académie pour les jeunes, un poste de consultant, une marque à toi. Il faut y penser avant que ce soit tard.",
  chance(0.6, "intel", { net: 0.003, rep: 0.002 }),
  ["Tu ouvres ton académie et ton nom attire de jeunes talents. Le jour où tu raccrocheras, tu auras de quoi continuer.", { argent: (p) => -sal(p, 0.1), intel: 1, bonheur: 4, pro: { net: 4, rep: 3 }, flag: { academie: 12 } }],
  ["Tu fais quelques apparitions comme consultant(e). C'est une première étape, rien de plus.", { argent: (p) => sal(p, 0.05), pro: { net: 2 } }],
  ["Tu investis dans un projet mal préparé. L'idée était bonne, le montage ne l'était pas.", { argent: (p) => -sal(p, 0.2), bonheur: -3, pro: { rep: -1 } }],
  { need: sNeed(2, { noflag: ["academie"] }), w: 4, cool: 5 });

// ============================================================
// SPORTIFS, choix propres à chaque sport
// ============================================================
function sp(id, tracks, ic, l, d, ch, ok, mid, ko, extra) {
  tri(id, "athlete", ic, l, d, ch, ok, mid, ko, Object.assign({ need: need(inTr(tracks, 1)), w: 6, cool: 3 }, extra || {}));
}
sp("foot_mercato", ["foot"], "🔁", "Écouter les offres du mercato",
  "Ton agent a trois offres. Un grand club étranger, un projet ambitieux dans un club moyen, ou rester là où tu as tes supporters.",
  chance(0.5, "charme", { net: 0.004, skill: 0.002 }),
  ["Un des plus grands clubs européens te signe pour plusieurs saisons. Tu changes de dimension.", { argent: (p) => sal(p, 0.6), repute: 5, bonheur: 4, pro: { net: 5, rep: 4 } }],
  ["Tu prolonges au club avec une belle revalorisation. Les supporters t'adorent.", { argent: (p) => sal(p, 0.2), bonheur: 3, pro: { rep: 2 } }],
  ["Tu signes dans un club qui te promet monts et merveilles et te met sur le banc. Une saison perdue.", { bonheur: -5, pro: { skill: -1, rep: -3 } }]);
sp("tennis_chelem", ["tennis"], "🎾", "Disputer un tournoi du grand chelem",
  "Deux semaines sur le central, des matchs en cinq sets, une foule tendue. Les points ATP se gagnent ici.",
  chance(0.3, "sport", { skill: 0.004, rep: 0.003 }),
  ["Tu vas jusqu'en finale. Le dernier jeu est irrespirable et le public se lève. Même battu(e), tu entres dans une autre catégorie.", { argent: (p) => sal(p, 0.5), repute: 7, bonheur: 5, pro: { skill: 3, net: 3, rep: 6 } }],
  ["Tu passes deux tours avant de céder devant un meilleur que toi. Le circuit te connaît un peu mieux.", { argent: (p) => sal(p, 0.1), pro: { skill: 2, rep: 1 } }],
  ["Tu sors dès le premier tour, crispé(e), et la presse n'est pas tendre.", { repute: -3, bonheur: -4, pro: { rep: -3 } }]);
sp("f1_ecurie", ["f1", "pilote_course"], "🏎️", "Négocier un baquet dans une meilleure écurie",
  "Les directeurs d'écurie se parlent. Un baquet se libère dans une équipe de pointe et ton nom est sur la liste.",
  chance(0.4, "courage", { skill: 0.004, net: 0.004 }),
  ["Tu signes dans une grande écurie. Ta monoplace est plus rapide et ton ingénieur de course t'a déjà adopté(e).", { argent: (p) => sal(p, 0.7), repute: 5, bonheur: 5, pro: { skill: 3, net: 5, rep: 4 } }],
  ["Tu restes avec ton écurie, qui te fait un joli geste financier pour ta fidélité.", { argent: (p) => sal(p, 0.15), pro: { net: 1 } }],
  ["Un jeune pilote pris sous l'aile d'un grand constructeur te passe devant. Tu sors du jeu pour une saison.", { bonheur: -6, pro: { rep: -3, net: -2 } }]);
sp("boxe_ceinture", ["boxe"], "🥊", "Boxer pour la ceinture",
  "Un combat de championnat, des mois de préparation et un adversaire qui n'a jamais perdu. Douze reprises pour tout changer.",
  chance(0.35, "courage", { skill: 0.004, rep: 0.003 }),
  ["Tu lèves le bras à la fin des douze reprises. La ceinture est à toi et le promoteur parle déjà de la revanche.", { argent: (p) => sal(p, 0.7), repute: 7, bonheur: 6, sante: -3, pro: { skill: 3, net: 3, rep: 6 }, run: news("🥊 $nom remporte la ceinture.") }],
  ["Tu perds aux points d'un cheveu. Les juges sont partagés et tu as impressionné.", { argent: (p) => sal(p, 0.3), repute: 2, sante: -3, pro: { rep: 2 } }],
  ["Tu es envoyé(e) au tapis dès la cinquième reprise. Tu mets des mois à te relever.", { sante: -6, bonheur: -5, flag: { blesse: 2 }, pro: { rep: -4 } }]);
sp("cyclisme_grand_tour", ["cyclisme"], "🚴", "Disputer le grand tour",
  "Vingt et une étapes, trois semaines, les cols et les chutes. Une course où l'on se révèle ou se brise.",
  chance(0.3, "sport", { skill: 0.004, net: 0.002 }),
  ["Tu portes le maillot distinctif plusieurs jours et tu finis sur le podium. La caravane te suit partout.", { argent: (p) => sal(p, 0.5), repute: 6, bonheur: 5, sante: -3, pro: { skill: 3, net: 3, rep: 6 } }],
  ["Tu aides ton leader jusqu'au bout. Les directeurs sportifs ont remarqué ton travail.", { argent: (p) => sal(p, 0.1), pro: { skill: 2, net: 2 } }],
  ["Une chute dans la descente t'oblige à abandonner. Quelques côtes cassées et un hiver de rééducation.", { sante: -5, bonheur: -4, flag: { blesse: 2 }, pro: { skill: -1, rep: -2 } }]);
sp("jeux_olympiques", ["ski", "natation", "sportpro"], "🥇", "Se qualifier pour les Jeux olympiques",
  "Quatre ans d'attente, une minute de course, le monde entier devant les écrans. Une médaille change une vie.",
  chance(0.3, "sport", { skill: 0.004, rep: 0.003 }),
  ["Tu décroches la médaille. L'hymne retentit, ton nom entre dans les livres et les sponsors font la queue.", { argent: (p) => sal(p, 0.6), repute: 10, bonheur: 10, flag: { olympique: 10 }, pro: { skill: 3, net: 4, rep: 8 }, run: news("🥇 $nom monte sur le podium olympique.") }],
  ["Tu termines en finale, hors du podium. Quatre ans de travail, un souffle trop court.", { repute: 3, bonheur: -2, pro: { skill: 2, rep: 2 } }],
  ["Tu échoues à la qualification d'un souffle. Une carrière joue une page entière sur un dixième de seconde.", { bonheur: -8, pro: { rep: -3 } }]);
sp("rugby_coupe_monde", ["rugby"], "🏉", "Défendre ton maillot en coupe du monde",
  "Le haka des autres, l'hymne des tiens, quatre-vingts minutes de combat. Le match où tout un pays serre les dents.",
  chance(0.35, "courage", { skill: 0.004, rep: 0.003 }),
  ["Ton essai à la dernière minute qualifie ton équipe. Le stade explose et les journaux t'appellent par ton prénom.", { argent: (p) => sal(p, 0.4), repute: 8, bonheur: 7, pro: { skill: 2, net: 3, rep: 7 } }],
  ["Ton équipe perd d'un point. Tu as donné ce que tu avais, et le pays respecte ta rage.", { repute: 3, bonheur: -3, pro: { rep: 3 } }],
  ["Un carton rouge te fait quitter le terrain et ton équipe s'effondre. Le pays t'en veut pendant des semaines.", { repute: -6, bonheur: -6, pro: { rep: -5 } }]);
sp("golf_majeur", ["golf_pro"], "⛳", "Disputer un tournoi majeur",
  "Quatre jours sur un parcours de légende, un putt de plus de deux mètres pour la victoire. Le silence avant le coup.",
  chance(0.28, "intel", { skill: 0.004, rep: 0.003 }),
  ["Le putt tombe. Tu soulèves le trophée sous les applaudissements et ton nom est gravé pour toujours.", { argent: (p) => sal(p, 0.7), repute: 7, bonheur: 7, pro: { skill: 3, net: 3, rep: 7 } }],
  ["Tu finis dans le top dix. Le circuit te connaît et les sponsors t'appellent.", { argent: (p) => sal(p, 0.2), pro: { skill: 2, net: 2, rep: 2 } }],
  ["Tu manques la qualification pour le week-end. Tu rentres chez toi avec la tête dans les épaules.", { bonheur: -4, pro: { rep: -2 } }]);

// ============================================================
// STREAMERS ET CRÉATEURS
// ============================================================
const STR = ["streamer_esport", "createur"];
const strNeed = (min, extra) => need(inTr(STR, min), extra);

tri("stream_marathon", "streamer", "🔴", "Lancer un live marathon de vingt-quatre heures",
  "Un défi fou, des abonnés qui regardent et donnent par vagues, un chat qui hurle. Tu tiens, ou tu craques en direct.",
  chance(0.5, "courage", { skill: 0.003, rep: 0.003 }),
  ["Tu tiens toute la journée et le live explose les records de la chaîne. Les dons affluent et ta communauté double.", { argent: (p) => sal(p, 0.25), sante: -3, bonheur: 4, pro: { net: 4, rep: 5 } }],
  ["Tu abandonnes à la vingtième heure, fatigué(e). Le public salue l'effort.", { argent: (p) => sal(p, 0.1), sante: -3, pro: { rep: 1 } }],
  ["Tu t'endors en direct et la vidéo tourne en dérision. Tu perds des abonnés en quelques heures.", { repute: -3, bonheur: -3, pro: { rep: -3 } }],
  { need: strNeed(0), w: 7 });

tri("stream_sponsor", "streamer", "📺", "Signer avec une marque ou un opérateur",
  "Une marque de boissons veut ton nom pour ses campagnes et son écran devant tes lives. Ton public sentira-t-il l'argent derrière ?",
  chance(0.55, "charme", { net: 0.003, rep: 0.002 }),
  ["Le contrat est bien ficelé. Tes lives restent les mêmes et ton compte en banque change d'échelle.", { argent: (p) => sal(p, 0.4), pro: { net: 4, rep: 1 } }],
  ["La marque est jugée trop présente. Tes fans râlent mais restent.", { argent: (p) => sal(p, 0.2), pro: { rep: -1, net: 2 } }],
  ["Tes abonnés t'accusent de t'être vendu(e). Le chat est en feu et tu dois te justifier en direct.", { repute: -4, pro: { rep: -4 } }],
  { need: strNeed(1), w: 6 });

tri("stream_collab", "streamer", "🎮", "Monter une collaboration avec un géant de la plateforme",
  "Un streamer bien plus gros que toi te propose un projet commun. Ton public rencontre le sien.",
  chance(0.5, "charme", { net: 0.004 }),
  ["La collab devient virale et tes abonnés triplent en une semaine. Tu entres dans la cour des grands.", { argent: (p) => sal(p, 0.2), pro: { net: 5, rep: 4 } }],
  ["La collab fait un bon score. Une partie du public reste.", { pro: { net: 3, rep: 1 } }],
  ["L'autre te tourne en ridicule dans la vidéo et tu deviens un mème pendant des semaines.", { bonheur: -4, pro: { rep: -3 } }],
  { need: strNeed(1), w: 6, cool: 3 });

tri("stream_caritatif", "streamer", "💙", "Organiser un stream caritatif",
  "Un week-end de direct pour une association. La communauté se mobilise et les dons s'accumulent à la minute.",
  chance(0.65, "bonte", { rep: 0.002 }),
  ["Vous récoltez une somme énorme pour l'association. Les médias saluent l'initiative et tu te sens fier(e).", { repute: 6, bonheur: 6, bonte: 2, pro: { rep: 5, net: 2 } }],
  ["La récolte est honnête sans plus. L'association te remercie.", { repute: 2, bonheur: 3, pro: { rep: 2 } }],
  ["Une polémique sur la gestion des dons éclabousse l'événement et tes lives pendant plusieurs semaines.", { repute: -3, pro: { rep: -3 } }],
  { need: strNeed(1), w: 4, cool: 4 });

duo("stream_abonnes", "streamer", "🤖", "Acheter des abonnés pour monter plus vite",
  "Un prestataire te garantit dix mille abonnés en une nuit. La plateforme dit que c'est interdit, les marques ne regardent que le compteur.",
  chance(0.55, "intel", { net: 0.002 }),
  ["Les chiffres explosent et les marques te contactent. Personne ne vérifie rien.", { argent: (p) => sal(p, 0.3), honnete: -5, pro: { net: 2, rep: 1 }, run: dark("scandale_star", 1) }],
  ["Un journaliste révèle les faux comptes. La plateforme te sanctionne et les marques disparaissent.", { repute: -8, honnete: -5, pro: { rep: -6, net: -2 }, run: dark("scandale_star", 2) }],
  { need: strNeed(1), w: 3, cool: 4 });

duo("stream_clash", "streamer", "💥", "Lancer un clash avec un rival",
  "Une querelle, une vidéo en réponse, un public qui vote. Ça rapporte beaucoup de vues et pas toujours de la dignité.",
  chance(0.5, "charme", { rep: 0.003 }),
  ["Le clash te fait monter de trois cent mille abonnés. Les gens parlent de toi partout.", { argent: (p) => sal(p, 0.2), pro: { net: 4, rep: 3 } }],
  ["Le clash tourne mal et ton rival révèle des messages privés. Tu perds beaucoup en crédibilité.", { repute: -6, bonheur: -5, pro: { rep: -5 }, run: dark("scandale_star", 1) }],
  { need: strNeed(1), w: 4, cool: 3 });

// ============================================================
// LES SOMMETS, armée
// ============================================================
tri("armee_manoeuvres", "armee", "🎖️", "Diriger de grandes manœuvres interarmées",
  "Des milliers d'hommes, des alliés, un scénario réaliste. Un état-major qui te regarde en silence.",
  chance(0.55, "intel", { skill: 0.004, rep: 0.003 }),
  ["Les exercices se déroulent sans accroc. Les alliés repartent impressionnés et le ministre te félicite.", { repute: 4, pro: { skill: 4, rep: 4, net: 2 } }],
  ["Quelques ratés de coordination, rien de grave. L'état-major en tire des leçons.", { pro: { skill: 3 } }],
  ["Un accident de transport blesse plusieurs soldats. Une enquête interne examine ta responsabilité.", { repute: -5, bonheur: -4, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.arm_3), w: 6 });

tri("armee_modernisation", "armee", "🛰️", "Réformer et moderniser les armées",
  "Drones, cyberdéfense, renseignement spatial. Les budgets sont serrés et les traditions résistent.",
  chance(0.45, "intel", { skill: 0.004, net: 0.003 }),
  ["Ton plan est adopté et financé. Les unités gagnent en efficacité et le pays te voit comme un stratège.", { repute: 5, pro: { skill: 4, net: 4, rep: 5 }, flag: { armee_moderne: 10 } }],
  ["Le plan est voté, mais réduit de moitié par le ministère des finances.", { pro: { skill: 2, net: 1 } }],
  ["Ta réforme se heurte à une fronde des généraux. La presse parle de guerre des étoiles.", { repute: -3, pro: { rep: -3, net: -2 } }],
  { need: need((p) => !!p.flags.arm_3), w: 5, cool: 4 });

duo("armee_armement", "armee", "📦", "Fermer les yeux sur des livraisons d'armes",
  "Un intermédiaire propose une commission pour que certaines caisses ne figurent sur aucun registre. C'est illégal.",
  chance(0.55, "intel", { net: 0.003 }),
  ["Les caisses partent comme prévues. La commission arrive sur un compte étranger et personne ne pose de question.", { argent: (p) => scale(p, 0.2, 200000, 3000000), honnete: -10, pro: { net: 2 }, run: dark("armement_illegal", 2) }],
  ["Un contrôle de la Cour des comptes pointe un écart de stocks. Tu t'en sors à demi-mot, mais le doute plane.", { argent: (p) => scale(p, 0.1, 100000, 1500000), honnete: -10, repute: -4, pro: { rep: -3 }, run: dark("armement_illegal", 3) }],
  { need: need((p) => !!p.flags.arm_3), w: 2, cool: 5, ill: true });

tri("armee_decorations", "armee", "🏅", "Recevoir les honneurs de la nation",
  "Une cérémonie aux Invalides, un discours, une décoration. Tes années de service sont reconnues.",
  chance(0.6, "bonte", { rep: 0.003 }),
  ["Le chef de l'État t'épingle sa plus haute distinction. Tes camarades applaudissent et ton nom entre dans l'histoire militaire.", { repute: 6, bonheur: 6, pro: { rep: 5 } }],
  ["La cérémonie est brève, officielle et sans éclat. Tu as ta médaille.", { repute: 2, bonheur: 2 }],
  ["Un ancien camarade conteste ta version de l'opération. Le débat s'envenime dans la presse.", { repute: -3, bonheur: -3, pro: { rep: -2 } }],
  { need: need((p) => !!p.flags.arm_3), w: 4, cool: 5 });

// ============================================================
// LES SOMMETS, finance
// ============================================================
tri("finance_fusion", "finance_top", "🤝", "Conduire une fusion de plusieurs milliards",
  "Deux groupes veulent s'unir. Des mois de négociations secrètes, des avocats partout et un conseil d'administration impatient.",
  chance(0.45, "intel", { skill: 0.004, net: 0.004 }),
  ["La fusion est annoncée, les marchés applaudissent et ta commission est gigantesque. Ton nom circule dans toutes les salles de marché.", { argent: (p) => scale(p, 0.08, 150000, 6000000), repute: 3, pro: { skill: 3, net: 5, rep: 4 } }],
  ["La fusion se fait au rabais après des mois de négociations. Tu touches ta part sans plus.", { argent: (p) => scale(p, 0.03, 50000, 1500000), pro: { net: 2 } }],
  ["Le deal capote au dernier moment sur une clause. Des mois de travail partent en fumée.", { bonheur: -5, pro: { rep: -4, net: -2 } }],
  { need: need((p) => !!p.flags.ban_3), w: 6, cool: 4 });

tri("finance_introduction", "finance_top", "🔔", "Introduire une entreprise en bourse",
  "Le jour de l'introduction, la cloche, les écrans et l'euphorie. Un cours trop haut et tu t'exposes, trop bas et tu laisses de l'argent.",
  chance(0.5, "intel", { skill: 0.003, net: 0.003 }),
  ["Le titre grimpe de trente pour cent dès l'ouverture. Les investisseurs se bousculent et ta banque en sort grandie.", { argent: (p) => scale(p, 0.05, 100000, 4000000), pro: { skill: 2, net: 4, rep: 4 } }],
  ["Le cours reste stable. Une introduction sans histoires, c'est déjà beaucoup.", { argent: (p) => scale(p, 0.02, 40000, 1000000), pro: { net: 2 } }],
  ["Le titre chute de vingt pour cent et les investisseurs râlent. Ta banque doit racheter une partie des titres.", { argent: (p) => -scale(p, 0.01, 20000, 800000), repute: -3, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.ban_3), w: 5, cool: 4 });

duo("finance_initie", "finance_top", "🤫", "Agir sur une information confidentielle",
  "Tu sais qu'une annonce va faire flamber un titre dans quarante-huit heures. Un ordre passé par un prête-nom suffirait. C'est illégal.",
  chance(0.55, "intel", { net: 0.002 }),
  ["L'ordre passe sans encombre. Le titre double après l'annonce et tu encaisses une plus-value délicieuse.", { argent: (p) => scale(p, 0.1, 150000, 5000000), honnete: -8, pro: { net: 1 }, run: dark("delit_initie", 2) }],
  ["Le gendarme de la bourse remarque un mouvement suspect sur le titre. Il pose des questions sans te nommer.", { argent: (p) => scale(p, 0.05, 80000, 2500000), honnete: -8, bonheur: -5, pro: { rep: -2 }, run: dark("delit_initie", 3) }],
  { need: need((p) => !!p.flags.ban_3), w: 3, cool: 5, ill: true });

tri("finance_sauvetage", "finance_top", "🛟", "Sauver une banque en difficulté",
  "Un établissement vacille. L'État demande aux grandes banques de se serrer les coudes, tu dois décider quoi mettre sur la table.",
  chance(0.5, "bonte", { net: 0.003, rep: 0.003 }),
  ["Le plan de sauvetage réussit et la panique est évitée. Le ministre des finances te remercie en public.", { argent: (p) => -scale(p, 0.01, 10000, 500000), repute: 5, pro: { skill: 2, net: 3, rep: 5 } }],
  ["Le sauvetage coûte plus cher que prévu mais la banque survit. Les actionnaires grognent.", { argent: (p) => -scale(p, 0.02, 20000, 800000), pro: { net: 1 } }],
  ["Le plan échoue et la banque s'effondre. Des milliers d'épargnants perdent leurs économies et on te montre du doigt.", { argent: (p) => -scale(p, 0.03, 30000, 1200000), repute: -7, pro: { rep: -5 } }],
  { need: need((p) => !!p.flags.ban_3), w: 4, cool: 6 });

// ============================================================
// LES SOMMETS, médias
// ============================================================
tri("medias_enquete", "medias_top", "🔍", "Lancer une grande enquête",
  "Un dossier explosif sur un puissant du pays. Des mois de recherches, des menaces à demi-voilées et une rédaction qui retient son souffle.",
  chance(0.45, "intel", { skill: 0.004, rep: 0.003 }),
  ["L'enquête paraît, fait trembler un ministère et reçoit un grand prix de presse. Ta rédaction n'est plus jamais la même.", { repute: 7, bonheur: 4, pro: { skill: 4, net: 3, rep: 7 }, run: news("🔍 L'enquête de $nom fait trembler le pays.") }],
  ["L'enquête est publiée, sourde. Les puissants s'en moquent et l'actualité passe à autre chose.", { repute: 1, pro: { skill: 3 } }],
  ["Le puissant ciblé porte plainte et obtient un retrait partiel. Ton directeur te recadre.", { argent: (p) => -sal(p, 0.1), repute: -4, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.med_3), w: 6, cool: 4 });

duo("medias_fausse_info", "medias_top", "📰", "Publier une information non vérifiée",
  "Un scoop alléchant, une source unique, la concurrence sur les talons. Publier maintenant c'est gagner, mais c'est risqué.",
  chance(0.55, "intel", { rep: 0.002 }),
  ["Le scoop est confirmé le lendemain. Tu as eu le flair et les audiences font un bond.", { argent: (p) => sal(p, 0.15), repute: 3, pro: { net: 2, rep: 3 }, run: dark("fake_news", 1) }],
  ["L'information était fausse et ton journal doit publier un démenti en une. La presse concurrente se régale.", { repute: -8, bonheur: -5, pro: { rep: -6 }, run: dark("fake_news", 2) }],
  { need: need((p) => !!p.flags.med_3), w: 4, cool: 4 });

tri("medias_independance", "medias_top", "🛡️", "Résister à la pression d'un annonceur",
  "Le premier annonceur du groupe exige qu'un sujet disparaisse. L'actionnaire te regarde, la rédaction aussi.",
  chance(0.5, "courage", { rep: 0.004 }),
  ["Tu publies malgré tout. La rédaction te porte en triomphe et l'annonceur finit par revenir.", { repute: 5, bonheur: 3, pro: { rep: 6, skill: 2 } }],
  ["Tu négocies un compromis qui édulcore le sujet. La paix revient, un peu amère.", { argent: (p) => sal(p, 0.05), pro: { rep: -1 } }],
  ["L'annonceur retire ses budgets et l'actionnaire te demande des comptes. Ton poste est menacé.", { argent: (p) => -sal(p, 0.2), repute: 2, pro: { rep: 2, net: -3 } }],
  { need: need((p) => !!p.flags.med_3), w: 5, cool: 4 });

tri("medias_audience", "medias_top", "📈", "Refondre la grille pour gagner l'audience",
  "Une émission phare s'essouffle. Tu peux la remplacer par un format risqué ou un divertissement très rentable.",
  chance(0.5, "creatif", { skill: 0.003, net: 0.003 }),
  ["Le nouveau format cartonne dès la première semaine. Les annonceurs affluent et ta chaîne reprend la tête.", { argent: (p) => sal(p, 0.3), pro: { skill: 3, net: 3, rep: 4 } }],
  ["Les audiences sont stables. Tu sauves l'essentiel mais perds quelques fidèles.", { pro: { skill: 1 } }],
  ["Le nouveau format fait un flop. Les audiences plongent et le conseil commence à poser des questions.", { argent: (p) => -sal(p, 0.1), pro: { rep: -4, net: -2 } }],
  { need: need((p) => !!p.flags.med_3), w: 5, cool: 4 });

// ============================================================
// LES SOMMETS, technologie
// ============================================================
tri("tech_produit", "tech_top", "🚀", "Lancer un produit qui change tout",
  "Deux ans de développement, une équipe sur les rotules et une keynote devant le monde entier. Le produit marche ou il ne marche pas.",
  chance(0.4, "intel", { skill: 0.004, net: 0.003 }),
  ["Le produit s'arrache. Les précommandes dépassent toutes les prévisions et ton nom est dans tous les journaux tech.", { argent: (p) => scale(p, 0.1, 150000, 8000000), repute: 6, pro: { skill: 3, net: 4, rep: 6 }, run: news("🚀 Le produit de $nom bouleverse son marché.") }],
  ["Le produit trouve son public peu à peu. Pas un raz-de-marée, un début.", { argent: (p) => scale(p, 0.03, 40000, 1500000), pro: { skill: 2, net: 2 } }],
  ["Le produit a un défaut majeur et il faut tout rappeler. Un fiasco pour la marque.", { argent: (p) => -scale(p, 0.04, 40000, 2500000), repute: -6, pro: { rep: -5 } }],
  { need: need((p) => !!p.flags.tec_3), w: 6, cool: 4 });

tri("tech_rachat", "tech_top", "🧩", "Racheter un concurrent prometteur",
  "Une jeune pousse fait mieux que toi avec quatre personnes. Tu peux la racheter, la copier ou l'ignorer.",
  chance(0.5, "intel", { net: 0.003, skill: 0.002 }),
  ["Le rachat est bouclé. L'équipe se fond dans tes services et son produit devient le cœur de ton offre.", { argent: (p) => -scale(p, 0.03, 20000, 1500000), pro: { skill: 3, net: 4, rep: 3 }, flag: { rachat_reussi: 6 } }],
  ["Les fondateurs partent six mois après le rachat. Le produit végète, tu as perdu de l'argent.", { argent: (p) => -scale(p, 0.04, 30000, 2000000), pro: { net: 1, rep: -1 } }],
  ["Le rachat est bloqué par l'autorité de la concurrence. Des mois de procédure et une mauvaise presse.", { argent: (p) => -scale(p, 0.01, 10000, 500000), repute: -3, pro: { rep: -3 } }],
  { need: need((p) => !!p.flags.tec_3), w: 5, cool: 4 });

duo("tech_donnees", "tech_top", "🗄️", "Vendre les données de tes utilisateurs",
  "Des millions de profils, un courtier prêt à payer très cher et une ligne dans les conditions que personne ne lit. C'est illégal.",
  chance(0.55, "intel", { net: 0.002 }),
  ["La vente est conclue en silence. Les données quittent tes serveurs et les chiffres du trimestre font le bonheur des actionnaires.", { argent: (p) => scale(p, 0.08, 100000, 4000000), honnete: -8, pro: { net: 1 }, run: dark("donnees_vendues", 2) }],
  ["Un chercheur en sécurité repère le trafic bizarre sur tes serveurs. Tu démens, mais il enquête.", { argent: (p) => scale(p, 0.04, 50000, 2000000), honnete: -8, repute: -4, pro: { rep: -3 }, run: dark("donnees_vendues", 3) }],
  { need: need((p) => !!p.flags.tec_3), w: 3, cool: 5, ill: true });

tri("tech_ethique", "tech_top", "🧠", "Encadrer ton intelligence artificielle",
  "Tes modèles progressent plus vite que les règles. Tu peux freiner pour fixer des limites, ou pousser en avant avant les concurrents.",
  chance(0.5, "bonte", { rep: 0.003, skill: 0.003 }),
  ["Tu publies tes règles et le secteur te suit. Les régulateurs te citent en exemple.", { repute: 5, bonte: 2, pro: { skill: 2, net: 3, rep: 5 } }],
  ["Tu avances à demi-allure. Les concurrents te dépassent un peu, la conscience est plus tranquille.", { pro: { skill: 1 } }],
  ["Un incident avec ton modèle déclenche une polémique mondiale. Les régulateurs t'auditionnent.", { repute: -6, bonheur: -4, pro: { rep: -5 } }],
  { need: need((p) => !!p.flags.tec_3), w: 4, cool: 5 });

// ============================================================
// LES SOMMETS, fédération sportive
// ============================================================
tri("fede_calendrier", "federation", "📅", "Réformer le calendrier des compétitions",
  "Trop de matchs, des joueurs épuisés, des clubs qui protestent. Un chantier que personne n'ose ouvrir.",
  chance(0.5, "intel", { skill: 0.003, net: 0.004 }),
  ["Ta réforme passe après des mois de discussions. Les joueurs te remercient et les diffuseurs applaudissent.", { repute: 4, pro: { skill: 3, net: 4, rep: 4 } }],
  ["Le calendrier est amendé à la marge. Tout le monde râle un peu, personne ne se fâche.", { pro: { skill: 1, net: 1 } }],
  ["Les clubs bloquent la réforme et la presse crie à l'incompétence. Tu dois reculer.", { repute: -4, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.spo_2), w: 5, cool: 4 });

tri("fede_candidature", "federation", "🌍", "Porter la candidature à un grand événement",
  "Une coupe du monde, des Jeux, un championnat d'Europe. Une ville à convaincre, des votes à compter, des promesses à tenir.",
  chance(0.35, "charme", { net: 0.005, rep: 0.003 }),
  ["Ton pays remporte l'organisation. Des années de chantier s'annoncent et ton nom est gravé dans l'histoire du sport.", { argent: (p) => sal(p, 0.3), repute: 8, bonheur: 6, pro: { net: 5, rep: 7 }, run: news("🌍 $nom décroche l'organisation du grand événement.") }],
  ["Ton dossier arrive deuxième. Les commentateurs saluent ton travail.", { repute: 2, pro: { net: 3, rep: 2 } }],
  ["Le dossier est écarté dès le premier tour. Les délégués ont préféré un rival plus généreux.", { repute: -3, bonheur: -4, pro: { rep: -3 } }],
  { need: need((p) => !!p.flags.spo_2), w: 4, cool: 6 });

duo("fede_pots_de_vin", "federation", "🎁", "Acheter des voix pour une élection",
  "Des délégués hésitants, une mallette, un restaurant discret. Beaucoup de présidents de fédération y sont passés. C'est illégal.",
  chance(0.55, "charme", { net: 0.003 }),
  ["Les voix tombent et tu es élu(e) sans histoire. Le mandat commence avec la gratitude de ceux que tu as aidés.", { argent: (p) => -sal(p, 0.1), honnete: -10, pro: { net: 4, rep: 2 }, run: dark("corruption_fed", 2) }],
  ["Un délégué ulcéré prévient la presse. L'enquête interne s'ouvre et ton mandat se joue dans l'ombre.", { argent: (p) => -sal(p, 0.1), honnete: -10, repute: -5, pro: { rep: -3 }, run: dark("corruption_fed", 3) }],
  { need: need((p) => !!p.flags.spo_2), w: 3, cool: 5, ill: true });

tri("fede_fonds", "federation", "🏟️", "Répartir les fonds entre clubs et jeunes",
  "La manne des droits télé est arrivée. Les grands clubs veulent leur part, les petits te supplient. Tu tranches.",
  chance(0.5, "bonte", { rep: 0.003, net: 0.003 }),
  ["Tu investis dans la formation et les petits clubs. Dans quelques années, la jeunesse du pays t'en saura gré.", { repute: 5, bonte: 2, pro: { rep: 5, net: 2 } }],
  ["Tu partages à parts à peu près égales. Tout le monde râle un peu, ce qui est bon signe.", { pro: { net: 1 } }],
  ["Tu avantages tes alliés et la presse sort les chiffres. On t'accuse de favoritisme.", { repute: -4, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.spo_2), w: 4, cool: 4 });

// ============================================================
// LES SOMMETS, espace
// ============================================================
tri("espace_lancement", "espace", "🚀", "Superviser un lancement",
  "Le compte à rebours, un satellite à un milliard dans la coiffe, la salle de contrôle en silence. Tu décides du feu vert.",
  chance(0.6, "intel", { skill: 0.004, rep: 0.003 }),
  ["Le lanceur décolle sans accroc et le satellite se déploie. Les ingénieurs hurlent de joie et les contrats s'enchaînent.", { argent: (p) => sal(p, 0.2), repute: 5, bonheur: 5, pro: { skill: 3, net: 3, rep: 5 } }],
  ["Le lancement est repoussé à trois reprises. Il finit par partir sans histoire, les coûts ont enflé.", { argent: (p) => -sal(p, 0.05), pro: { skill: 2 } }],
  ["Le lanceur explose quelques secondes après le décollage. L'enquête commence dès l'aube.", { repute: -6, bonheur: -8, pro: { rep: -5, net: -2 } }],
  { need: need((p) => !!p.flags.esp_2), w: 5, cool: 3 });

tri("espace_mission", "espace", "🪐", "Défendre une mission lointaine devant les États",
  "Une sonde vers une lune lointaine, un budget de plusieurs milliards, des ministres sceptiques. Il faut les convaincre.",
  chance(0.45, "charme", { skill: 0.003, net: 0.004 }),
  ["Le budget est voté. La mission est lancée et ton nom reste attaché à l'aventure du siècle.", { repute: 6, bonheur: 5, pro: { skill: 3, net: 5, rep: 5 } }],
  ["Le budget est amputé de moitié. Tu revois la mission à la baisse.", { pro: { skill: 2, net: 1 } }],
  ["Le projet est enterré. Les équipes perdent deux années de travail et le moral en pâtit.", { bonheur: -6, pro: { rep: -4, net: -2 } }],
  { need: need((p) => !!p.flags.esp_2), w: 5, cool: 5 });

tri("espace_partenariat", "espace", "🛰️", "Signer un partenariat avec un acteur privé",
  "Des entreprises du secteur proposent de financer une partie des lancements. Tu peux ouvrir la porte, mais elles voudront des garanties.",
  chance(0.5, "intel", { net: 0.004 }),
  ["Le partenariat réduit les coûts de moitié et accélère le calendrier. Le public y voit de l'audace.", { argent: (p) => sal(p, 0.15), pro: { skill: 2, net: 4, rep: 3 } }],
  ["Le partenariat est signé mais les garanties exigées freinent tout. Ça avance quand même.", { pro: { net: 2 } }],
  ["Les syndicats accusent l'agence de se vendre au privé. Une grève retarde les calendriers.", { repute: -3, pro: { rep: -3 } }],
  { need: need((p) => !!p.flags.esp_2), w: 4, cool: 5 });

// ============================================================
// LES SOMMETS, science
// ============================================================
tri("science_publication", "science_top", "📄", "Publier une découverte majeure",
  "Dix ans de travail, quarante pages, une revue prestigieuse et des relecteurs qui n'aiment pas être pris en défaut.",
  chance(0.5, "intel", { skill: 0.004, rep: 0.003 }),
  ["L'article est accepté et fait la une. Ton équipe reçoit des financements et des invitations aux quatre coins du monde.", { repute: 6, bonheur: 5, pro: { skill: 4, net: 3, rep: 6 } }],
  ["L'article est accepté après trois séries de corrections. Il fait son chemin discrètement.", { repute: 2, pro: { skill: 3, rep: 1 } }],
  ["Une équipe concurrente publie le même résultat huit jours avant toi. Ton article perd l'essentiel de son intérêt.", { bonheur: -6, pro: { rep: -2 } }],
  { need: need((p) => !!p.flags.sci_2), w: 6, cool: 4 });

tri("science_prix", "science_top", "🥇", "Concourir pour le prix le plus prestigieux",
  "Un comité secret, des lettres de soutien et trois noms sur une liste. Le prix te propulse dans l'histoire des sciences.",
  chance(0.18, "intel", { skill: 0.004, rep: 0.005 }),
  ["Le téléphone sonne à cinq heures du matin. Tu viens de recevoir le prix. Ta vie ne sera plus jamais la même.", { argent: (p) => sal(p, 0.8), repute: 12, bonheur: 10, pro: { skill: 2, net: 4, rep: 10 }, run: news("🥇 $nom reçoit le prix le plus prestigieux de sa discipline.") }],
  ["Tu es finaliste. Le comité couronne un autre nom et toi, tu repars avec une reconnaissance solide.", { repute: 4, pro: { rep: 4 } }],
  ["Tu n'es pas retenu(e). Un collègue l'obtient, et la jalousie ronge la salle des profs.", { bonheur: -4, pro: { rep: -1 } }],
  { need: need((p) => !!p.flags.sci_2 && lvl(p) >= 0), w: 3, cool: 6 });

duo("science_donnees_truquees", "science_top", "🧪", "Arranger quelques données pour tenir un résultat",
  "Un résultat est tout proche. Il manque un point pour la courbe. Personne ne vérifiera, tout le monde le fait un peu. C'est faux.",
  chance(0.55, "intel", { rep: 0.002 }),
  ["L'article passe en revue sans accroc. Les financements arrivent et ton équipe s'agrandit, mais le secret reste dans ta tête.", { argent: (p) => sal(p, 0.1), honnete: -8, pro: { skill: -2, rep: 3, net: 2 }, run: dark("donnees_truquees", 2) }],
  ["Une relectrice repère une anomalie dans tes courbes. Tu bricoles une explication et le malaise s'installe.", { honnete: -8, bonheur: -5, pro: { rep: -2 }, run: dark("donnees_truquees", 3) }],
  { need: need((p) => !!p.flags.sci_2), w: 3, cool: 5 });

tri("science_brevet", "science_top", "📜", "Déposer un brevet et créer une entreprise",
  "Ta découverte pourrait devenir un produit. Les investisseurs sont prêts à parier, mais ils voudront ta tête et ton temps.",
  chance(0.45, "intel", { net: 0.004, skill: 0.003 }),
  ["Ta société de transfert lève des fonds. Ton labo et ton entreprise se nourrissent l'un l'autre.", { argent: (p) => scale(p, 0.06, 80000, 3000000), pro: { skill: 2, net: 4, rep: 3 } }],
  ["Le brevet est déposé mais l'industrie prend son temps. Ce sera peut-être pour dans dix ans.", { pro: { skill: 1, net: 1 } }],
  ["Un procès pour la propriété du brevet t'oppose à ton ancien laboratoire. Une guerre de papier qui dure.", { argent: (p) => -sal(p, 0.15), bonheur: -4, pro: { rep: -3 } }],
  { need: need((p) => !!p.flags.sci_2), w: 4, cool: 5 });

// ============================================================
// LES SOMMETS, couronne
// ============================================================
tri("couronne_ceremonie", "couronne", "👑", "Présider une cérémonie nationale",
  "Un défilé, une foule, des caméras du monde entier. Chaque geste est scruté, chaque sourire commenté.",
  chance(0.65, "charme", { rep: 0.003 }),
  ["La cérémonie est un triomphe. Le peuple t'acclame et la presse adore ton allure.", { repute: 6, bonheur: 5, pro: { rep: 5 } }],
  ["La cérémonie est correcte. Rien à dire, rien à raconter.", { repute: 1 }],
  ["Une gaffe protocolaire fait le tour du monde. Les tabloïds s'en donnent à cœur joie.", { repute: -4, bonheur: -4, pro: { rep: -3 } }],
  { need: need((p) => !!p.flags.roy_2), w: 6, cool: 3 });

tri("couronne_mariage", "couronne", "💍", "Arranger l'union d'un héritier ou d'une héritière",
  "Une alliance entre deux familles, une raison d'État, un cœur qui hésite. Les courtisans murmurent et les journaux spéculent.",
  chance(0.5, "charme", { net: 0.004 }),
  ["L'union est célébrée en grande pompe et le pays l'adore. Une alliance utile naît entre deux maisons.", { repute: 5, bonheur: 5, pro: { net: 4, rep: 3 } }],
  ["Le mariage a lieu sans enthousiasme. Les familles font bonne figure.", { pro: { net: 2 } }],
  ["L'héritier refuse publiquement l'union. Le scandale est énorme et ta famille en sort fragilisée.", { repute: -6, bonheur: -6, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.roy_2), w: 4, cool: 6 });

tri("couronne_fondation", "couronne", "🕊️", "Lancer une grande œuvre caritative",
  "Un patronage, un hôpital, une fondation qui porte ton nom. Le peuple regarde ceux qui donnent.",
  chance(0.65, "bonte", { rep: 0.003 }),
  ["La fondation devient une institution du pays. Les foules t'aiment davantage chaque année.", { argent: (p) => -scale(p, 0.02, 10000, 800000), repute: 8, bonheur: 5, bonte: 2, pro: { rep: 6, net: 2 } }],
  ["La fondation est modeste mais utile. Les bénéficiaires te remercient.", { argent: (p) => -scale(p, 0.01, 5000, 300000), repute: 3, bonheur: 3 }],
  ["Un détournement dans la fondation éclate au grand jour. Tu n'y es pour rien mais ton nom est sali.", { repute: -5, bonheur: -4, pro: { rep: -3 }, run: dark("scandale_royal", 1) }],
  { need: need((p) => !!p.flags.roy_2), w: 4, cool: 5 });

// ============================================================
// LES SOMMETS, culte
// ============================================================
tri("culte_pelerinage", "culte_top", "🕯️", "Conduire un grand pèlerinage",
  "Des milliers de fidèles sur les routes, des nuits à la belle étoile, des prières à voix basse. Une organisation et une foi à porter.",
  chance(0.6, "bonte", { rep: 0.003 }),
  ["Le pèlerinage est une réussite. Les fidèles repartent transformés et ta communauté double en quelques mois.", { repute: 5, bonheur: 6, bonte: 2, pro: { net: 3, rep: 5 } }],
  ["Le pèlerinage se passe bien malgré la pluie et les retards. Les fidèles sont fatigués et contents.", { bonheur: 3, pro: { rep: 2 } }],
  ["Un accident de bus endeuille le pèlerinage. Tu portes la peine de tous et les critiques te visent.", { bonheur: -8, repute: -3, pro: { rep: -3 } }],
  { need: need((p) => !!p.flags.culte_2), w: 5, cool: 4 });

duo("culte_dons", "culte_top", "💰", "Détourner une partie des dons",
  "Les offrandes s'accumulent dans un coffre que personne ne contrôle. Quelques liasses pour une vie plus confortable. C'est illégal.",
  chance(0.55, "intel", { net: 0.003 }),
  ["Les liasses disparaissent sans bruit. Tu t'achètes une maison de campagne et tu pries plus fort.", { argent: (p) => scale(p, 0.06, 20000, 1200000), honnete: -10, bonheur: -3, run: dark("fraude_culte", 2) }],
  ["Un trésorier te regarde de travers pendant un audit. Tu inventes une justification et tu transpires.", { argent: (p) => scale(p, 0.03, 10000, 600000), honnete: -10, bonheur: -6, pro: { rep: -2 }, run: dark("fraude_culte", 3) }],
  { need: need((p) => !!p.flags.culte_2), w: 2, cool: 5, ill: true });

tri("culte_schisme", "culte_top", "⚡", "Apaiser une dissidence dans ta communauté",
  "Un courant réclame des changements profonds, un autre s'y oppose. Les fidèles se déchirent et attendent ta parole.",
  chance(0.5, "charme", { rep: 0.004, net: 0.002 }),
  ["Ton discours calme les deux camps. La communauté sort unie et tu es respecté(e) comme un vrai guide.", { repute: 5, bonheur: 4, pro: { skill: 2, rep: 5 } }],
  ["Tu tranches en faveur des anciens. Les jeunes s'éloignent, doucement.", { pro: { rep: -1 } }],
  ["La communauté éclate en deux camps. Les dons baissent et les amitiés se brisent.", { argent: (p) => -sal(p, 0.1), repute: -5, bonheur: -6, pro: { rep: -4 } }],
  { need: need((p) => !!p.flags.culte_2), w: 4, cool: 5 });
