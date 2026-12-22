// ============================================================
// RICHISSIME DESTINY — Gérer tes clubs, tes collections et tes concessions
// Chaque bien propose chaque année quatre idées, tirées d'un grand choix propre à ce type de bien.
// Les idées n'ont rien de commun. Certaines sont prudentes et rapportent un peu, d'autres sont des paris qui peuvent tout changer.
// Aucune n'a de chance affichée, le joueur juge avec sa tête. L'espérance de gain est dosée pour que rien ne domine.
// Les forêts, les fermes et les vignobles ne sont plus proposés.
// Tous les textes évitent les deux-points.
// ============================================================
const C = require("./core");

// Une idée est composée de ses issues possibles. Chaque issue a sa probabilité p, son texte t et ses effets.
//   val    variation de la valeur du bien, en part de la valeur
//   bonus  profit de l'année suivante, en part de la valeur
//   cash   argent encaissé tout de suite, en part de la valeur
//   shield protège du prochain pépin
//   repute et bonheur changent les jauges, mom donne de l'élan ou le retire
//   later  un effet qui arrive plus tard, {in, p, val, cash, bonus, t, tKo}
// k est la famille de l'idée, sans jamais l'afficher au joueur. sur, moyen ou audacieux.
const O = (p, t, e) => Object.assign({ p, t }, e || {});
const A = (cat, id, l, ic, d, cost, k, o, opt) => Object.assign({ cat, id, l, ic, d, cost, k, o }, opt || {});

const ACTIONS = [
  // ---------- clubs de sport ----------
  A("club", "abonnes", "Lancer une campagne d'abonnements", "🎟️", "Des affiches, des offres famille et des places à prix doux, pour remplir les tribunes toute l'année.", 0.01, "sur", [
    O(0.8, "La campagne séduit, les tribunes se remplissent.", { bonus: 0.03 }), O(0.2, "La campagne passe inaperçue, les places restent vides.")]),
  A("club", "billetterie", "Revoir les prix de la billetterie", "💶", "Monter les prix peut rapporter gros, à condition que les supporters suivent.", 0, "moyen", [
    O(0.55, "Les supporters acceptent la hausse et la billetterie rapporte davantage.", { bonus: 0.026 }), O(0.45, "Les supporters boudent les tribunes, la hausse se retourne contre le club.", { bonus: -0.008, repute: -2 })]),
  A("club", "sponsor", "Négocier un sponsor de maillot", "🏷️", "Une marque pour trois saisons, si l'une d'entre elles se laisse convaincre.", 0.004, "moyen", [
    O(0.5, "Une marque signe pour trois saisons et le chèque tombe.", { cash: 0.022 }), O(0.5, "Les marques tergiversent, rien n'est signé.")]),
  A("club", "naming", "Vendre le nom du stade", "🏟️", "Une marque paie cher pour mettre son nom sur la façade. Les anciens supporters grincent des dents.", 0, "sur", [
    O(0.92, "Une marque signe et l'argent arrive vite, au grand dam des nostalgiques.", { cash: 0.018, val: -0.008, repute: -1 }), O(0.08, "Les supporters se révoltent, la marque se retire et le club perd la face.", { repute: -3 })], { cd: 4 }),
  A("club", "formation", "Investir dans le centre de formation", "🧒", "Un investissement long. Une pépite peut valoir une fortune, ou rien du tout.", 0.03, "audacieux", [
    O(1, "Les jeunes arrivent, il faudra patienter pour savoir si l'un d'eux sort du lot.", { later: { in: 3, p: 0.5, val: 0.06, cash: 0.03, t: "Un jeune du centre de formation explose et le club le vend très cher.", tKo: "Le centre de formation n'a sorti aucun jeune talent." } })], { cd: 3 }),
  A("club", "vedette", "Recruter une vedette", "⭐", "Un nom qui fait vibrer le stade, à condition qu'il tienne sa saison.", 0.05, "audacieux", [
    O(0.45, "La vedette enflamme le stade, les abonnements s'envolent.", { bonus: 0.12, val: 0.06, repute: 2, mom: 1 }), O(0.35, "La recrue est correcte, sans plus.", { bonus: 0.03 }), O(0.2, "La vedette se blesse dès septembre.", { val: -0.01, mom: -1 })]),
  A("club", "stade", "Agrandir le stade", "🏗️", "Plus de places et plus de loges, mais des travaux qui plombent la saison en cours.", 0.1, "moyen", [
    O(1, "Les travaux commencent et les grues dominent la ville. Les recettes en pâtissent cette saison.", { bonus: -0.02, later: { in: 2, p: 0.7, val: 0.19, t: "Le nouveau stade fait salle comble et la valeur du club grimpe.", tKo: "Le stade est livré en retard et ne fait pas rêver, la valeur reste stable." } })], { cd: 4 }),
  A("club", "coach", "Changer d'entraîneur", "🧢", "Un coup de balai sur le banc. Parfois le déclic, parfois la crise.", 0.01, "audacieux", [
    O(0.4, "Le nouvel entraîneur remet le vestiaire d'aplomb, la série est lancée.", { bonus: 0.07, mom: 2, repute: 1 }), O(0.35, "Rien ne change vraiment sur le terrain.", {}), O(0.25, "Le vestiaire se divise, le club s'enfonce.", { mom: -2, bonus: -0.01 })]),
  A("club", "mercato", "Vendre un joueur au mercato", "💸", "Un joueur très demandé part, le club encaisse mais perd en qualité.", 0, "sur", [
    O(0.85, "Le transfert est signé et l'argent arrive, même si le vestiaire fait la moue.", { cash: 0.024, val: -0.01, mom: -1 }), O(0.15, "L'offre est retirée au dernier moment, rien ne se passe.")]),
  A("club", "tournee", "Organiser une tournée amicale à l'étranger", "✈️", "Des matchs en vitrine, des recettes de tournée et un bon coup de projecteur.", 0.02, "moyen", [
    O(0.65, "La tournée fait salle comble et les recettes dépassent les frais.", { cash: 0.04, repute: 1 }), O(0.35, "La tournée coûte plus qu'elle ne rapporte et les joueurs rentrent fourbus.", { mom: -1 })]),
  A("club", "feminin", "Lancer une équipe féminine", "👩", "Un projet à bâtir qui attire de nouveaux supporters et de nouveaux partenaires.", 0.008, "sur", [
    O(0.7, "L'équipe féminine attire un nouveau public et des partenaires fidèles.", { bonus: 0.03, repute: 2 }), O(0.3, "L'équipe démarre doucement, le public vient à peine.", { repute: 1 })], { cd: 5 }),

  // ---------- collections, idées valables pour toutes ----------
  A("collection", "expertise", "Faire expertiser et certifier", "🔍", "Un papier officiel qui rassure les acheteurs, avec le risque d'un mauvais verdict.", 0.005, "sur", [
    O(0.8, "Les certificats rassurent les acheteurs et la cote monte un peu.", { val: 0.03 }), O(0.2, "Un expert doute d'une pièce et la valeur baisse.", { val: -0.03 })]),
  A("collection", "assurance", "Souscrire une assurance et un coffre", "🔐", "Moins de pertes en cas de vol ou d'un faux découvert plus tard.", 0.008, "sur", [
    O(1, "Le coffre est installé et l'assurance couvre les gros pépins.", { shield: 1 })], { cd: 3 }),
  A("collection", "musee", "Prêter à un musée", "🏛️", "Une belle exposition fait parler de ta collection et grimper les prix, si le public s'y intéresse.", 0.01, "moyen", [
    O(0.45, "L'exposition fait parler et la collection prend de la valeur.", { val: 0.07, repute: 2 }), O(0.4, "L'exposition passe inaperçue.", { repute: 1 }), O(0.15, "Une pièce est abîmée pendant le transport.", { val: -0.04 })]),
  A("collection", "encheres", "Vendre une pièce aux enchères", "🔨", "Une vente publique, parfois un record, parfois un flop.", 0, "moyen", [
    O(0.35, "La pièce part très au-dessus de l'estimation et la cote monte.", { cash: 0.05, val: 0.015 }), O(0.45, "La pièce part à l'estimation.", { cash: 0.035, val: -0.035 }), O(0.2, "La vente est un flop, la pièce part sous son prix.", { cash: 0.02, val: -0.045 })]),
  A("collection", "restaurer", "Faire restaurer une pièce", "🧰", "Redonner de l'éclat sans rien abîmer, ce qui demande un vrai savoir-faire.", 0.015, "sur", [
    O(0.75, "La restauration est superbe et la pièce brille.", { val: 0.04 }), O(0.25, "La restauration abîme un peu la pièce.", { val: -0.03 })]),
  A("collection", "rare", "Acheter une pièce rare", "🧿", "Une grosse pièce pour toute la collection. Elle sera authentique ou ne le sera pas.", 0.08, "audacieux", [
    O(0.3, "La pièce est authentique et fait exploser la valeur de l'ensemble.", { val: 0.22 }), O(0.4, "La pièce est belle, sans plus.", { val: 0.075 }), O(0.3, "La pièce se révèle douteuse et ne vaut pas son prix.", { val: 0.02 })]),
  A("collection", "influenceur", "Prêter une pièce à un influenceur", "📸", "Un coup de projecteur sur les réseaux, qui peut faire monter les prix ou faire rire de toi.", 0, "audacieux", [
    O(0.25, "La vidéo fait des millions de vues et tout le monde veut la même pièce.", { val: 0.1 }), O(0.5, "Quelques milliers de vues, rien de plus.", {}), O(0.25, "La pièce est moquée en ligne et la cote en souffre.", { val: -0.05, repute: -1 })]),
  A("collection", "cession", "Céder une pièce à un ami collectionneur", "🤝", "De l'argent tout de suite, au prix d'une pièce en moins.", 0, "sur", [
    O(1, "Un ami collectionneur te reprend une pièce à bon prix.", { cash: 0.035, val: -0.035 })], { cd: 2 }),
  // ---------- collections, idées propres à chaque type ----------
  A("collection", "revision", "Faire réviser les mouvements", "⚙️", "Un horloger remet chaque pièce en état de marche, sans toucher à rien d'autre.", 0.008, "sur", [
    O(0.85, "Les montres retrouvent leur précision d'origine.", { val: 0.025 }), O(0.15, "Une pièce demande des composants introuvables.", { val: -0.01 })], { types: ["montres"] }),
  A("collection", "salonhorlogerie", "Exposer dans un salon d'horlogerie", "⌚", "Un grand salon où les acheteurs viennent du monde entier, pour des ventes ou des contacts.", 0.01, "moyen", [
    O(0.5, "Un acheteur étranger propose un très bon prix pour une pièce.", { cash: 0.05, val: -0.02 }), O(0.5, "Les curieux défilent, les acheteurs sérieux sont rares.", { repute: 1 })], { types: ["montres"] }),
  A("collection", "elegance", "Présenter une voiture à un concours d'élégance", "🏆", "Un jury, des collectionneurs et un trophée qui change la cote d'une voiture.", 0.015, "moyen", [
    O(0.3, "La voiture remporte son prix et la cote bondit.", { val: 0.12, repute: 2 }), O(0.5, "La voiture est remarquée, sans trophée.", { val: 0.02 }), O(0.2, "Un juge relève un défaut de restauration.", { val: -0.04 })], { types: ["autos", "porsche"] }),
  A("collection", "rallye", "Faire rouler une voiture au rallye historique", "🏁", "Rouler plutôt que garder au garage. Si tout se passe bien, la voiture gagne en histoire.", 0.01, "audacieux", [
    O(0.55, "La voiture termine le rallye sous les applaudissements et gagne en histoire.", { val: 0.07, repute: 1 }), O(0.3, "Une panne mineure ternit la journée.", {}), O(0.15, "Un accrochage abîme la carrosserie d'origine.", { val: -0.12 })], { types: ["autos", "porsche"] }),
  A("collection", "cave", "Aménager une cave climatisée", "🌡️", "Une cave stable en température qui garde les bouteilles en parfait état.", 0.012, "sur", [
    O(0.9, "Les bouteilles vieillissent mieux et la cote suit.", { val: 0.025 }), O(0.1, "Une panne de climatisation abîme quelques caisses.", { val: -0.015 })], { types: ["vins"] }),
  A("collection", "degustation", "Organiser une dégustation privée", "🍷", "Quelques amateurs fortunés autour de la table. L'un d'eux peut faire une offre.", 0.006, "moyen", [
    O(0.4, "Un invité tombe amoureux d'un grand cru et te l'achète au prix fort.", { cash: 0.04, val: -0.015 }), O(0.5, "La soirée est mémorable, sans suite.", { bonheur: 2 }), O(0.1, "Une bouteille est bouchonnée devant tout le monde.", { val: -0.01, repute: -1 })], { types: ["vins"] }),
  A("collection", "dedicace", "Faire dédicacer des planches par l'auteur", "✒️", "Une signature originale peut changer le prix d'une planche.", 0.006, "moyen", [
    O(0.45, "L'auteur signe avec un dessin en bonus, les planches prennent de la valeur.", { val: 0.05 }), O(0.55, "L'auteur est indisponible, la rencontre est reportée.", {})], { types: ["bd"] }),
  A("collection", "grader", "Faire grader les cartes", "🏅", "Un laboratoire note chaque carte. Une très bonne note change tout, une mauvaise aussi.", 0.01, "audacieux", [
    O(0.28, "Plusieurs cartes obtiennent la meilleure note et leur valeur explose.", { val: 0.15 }), O(0.47, "Les notes sont correctes et les cartes sont désormais certifiées.", { val: 0.03 }), O(0.25, "Les notes déçoivent, la valeur baisse.", { val: -0.07 })], { types: ["pokemon"] }),
  A("collection", "booster", "Ouvrir un lot scellé de première édition", "🎁", "Un pari. Si l'on trouve la carte rare, la collection s'envole. Sinon, le lot ne vaut plus rien.", 0.015, "audacieux", [
    O(0.12, "Le lot contient la carte la plus rare de la série et la collection s'envole.", { val: 0.35 }), O(0.88, "Le lot ne contient que des cartes banales.", { val: -0.015 })], { types: ["pokemon"] }),
  A("collection", "catalogue", "Publier un catalogue de référence", "📘", "Un ouvrage recensant les pièces rares, utile aux collectionneurs, et dont ta collection est la vedette.", 0.01, "sur", [
    O(0.75, "Le catalogue devient une référence et la cote suit.", { val: 0.03, repute: 1 }), O(0.25, "Le catalogue se vend à peine.", {})], { types: ["timbres", "bd", "pokemon"] }),

  // ---------- concessions, avant production ----------
  A("ressource", "sondages", "Lancer une campagne de sondages", "🧭", "Un coup de sonde qui peut révéler un gisement plus riche, ou la désillusion.", 0.03, "audacieux", [
    O(0.3, "Les sondages révèlent un gisement plus riche que prévu.", { val: 0.22 }), O(0.4, "Les résultats sont corrects mais sans surprise.", { val: 0.02 }), O(0.3, "Les sondages sont décevants et les investisseurs se détournent.", { val: -0.08 })], { state: "explo" }),
  A("ressource", "partenaire", "Chercher un partenaire industriel", "🤝", "Un grand groupe peut financer une partie des travaux, s'il juge le gisement intéressant.", 0.01, "moyen", [
    O(0.3, "Un industriel entre au capital et paie son ticket d'entrée.", { cash: 0.06, val: 0.04 }), O(0.7, "Personne ne s'engage pour l'instant.", {})], { state: "explo" }),
  A("ressource", "etude", "Faire une étude d'impact et déposer le permis", "📑", "Un dossier long et sérieux qui rassure les banques et les autorités.", 0.015, "sur", [
    O(0.75, "Le permis est accordé et la concession gagne en valeur.", { val: 0.045 }), O(0.25, "Les autorités demandent un complément d'étude, le temps passe.", {})], { state: "explo" }),
  A("ressource", "parts", "Revendre une part à un fonds", "📈", "Un fonds rachète une part de la concession pour financer ta suite.", 0, "sur", [
    O(1, "Un fonds prend une part et verse un chèque.", { cash: 0.07, val: -0.07 })], { state: "explo", cd: 3 }),
  A("ressource", "lobbying", "Faire du lobbying pour un permis plus large", "🏛️", "Une extension qui multiplie la surface exploitable, au prix de relations sensibles.", 0.02, "audacieux", [
    O(0.4, "Le permis est étendu et la concession gagne en valeur.", { val: 0.1 }), O(0.4, "Le dossier est classé sans suite.", {}), O(0.2, "Une fuite dans la presse fait de toi le méchant du dossier.", { repute: -4 })]),
  // ---------- concessions en production ----------
  A("ressource", "equip", "Moderniser l'équipement", "🏗️", "Des machines plus efficaces. Elles rapportent davantage, si elles ne tombent pas en panne.", 0.025, "moyen", [
    O(0.6, "Les nouvelles machines tournent bien et la production grimpe.", { bonus: 0.09 }), O(0.4, "Les machines tombent en panne pendant des mois.", { bonus: 0.01, val: -0.01 })], { state: "prod" }),
  A("ressource", "terme", "Vendre une partie de la production à terme", "📑", "Un prix garanti pour l'année. Tu gagnes en tranquillité ce que tu perds en espoir.", 0.005, "sur", [
    O(1, "Le contrat à terme sécurise un revenu solide.", { bonus: 0.026 })], { state: "prod" }),
  A("ressource", "geologue", "Embaucher un géologue vedette", "👷", "Un expert très cher qui peut repérer une veine oubliée, ou ne rien trouver du tout.", 0.02, "audacieux", [
    O(0.3, "Le géologue repère une veine oubliée et la valeur grimpe.", { val: 0.14 }), O(0.7, "Le géologue ne trouve rien de nouveau.", {})]),
  A("ressource", "securite", "Renforcer la sécurité du site", "🦺", "Des équipements et des formations pour que le prochain accident n'ait pas lieu.", 0.01, "sur", [
    O(1, "La sécurité est renforcée, un accident coûtera moins cher.", { shield: 1, repute: 1 })], { state: "prod", cd: 3 }),
  A("ressource", "voisin", "Racheter la concession voisine", "🧱", "Un voisin en difficulté vend sa concession. Si la veine se prolonge chez lui, c'est l'affaire du siècle.", 0.15, "audacieux", [
    O(0.35, "La veine se prolonge dans la concession voisine, la valeur grimpe.", { val: 0.28 }), O(0.65, "La concession voisine est pauvre, mais elle agrandit le site.", { val: 0.1 })], { state: "prod" }),
  A("ressource", "certification", "Obtenir une certification environnementale", "🌍", "Un label exigeant qui améliore l'image du site et ouvre des marchés plus soucieux de l'environnement.", 0.008, "sur", [
    O(0.8, "Le label est décerné et la production se vend mieux.", { bonus: 0.03, repute: 2 }), O(0.2, "Le label est refusé cette fois.", { repute: -1 })], { state: "prod" }),
  A("ressource", "soustraitance", "Confier l'exploitation à une major", "🏭", "Un géant prend le site en main. Tu touches moins, mais tu n'as plus de soucis.", 0, "sur", [
    O(1, "La major s'occupe de tout et te verse une redevance.", { cash: 0.018, bonus: -0.012 })], { state: "prod", cd: 3 }),
  A("ressource", "batteries", "Signer avec un constructeur de batteries", "🔋", "Un contrat d'approvisionnement de longue durée avec un grand constructeur. Il peut tout changer pour le lithium.", 0.02, "audacieux", [
    O(0.4, "Le constructeur signe et la valeur du gisement bondit.", { val: 0.12, bonus: 0.03 }), O(0.6, "Le constructeur négocie des prix trop bas, rien n'est signé.", {})], { types: ["lithium"] }),
  A("ressource", "horizontal", "Tenter un forage horizontal", "🛢️", "Une technique plus coûteuse qui atteint des poches inexploitées.", 0.06, "audacieux", [
    O(0.35, "Le forage atteint une grande poche et la production grimpe.", { val: 0.18, bonus: 0.04 }), O(0.65, "Le forage est un échec technique.", { val: -0.02 })], { types: ["petrole", "gaz"] }),
  A("ressource", "orpailleurs", "Négocier avec les orpailleurs du coin", "⛏️", "Des habitants exploitent le site sans autorisation. Un accord vaut mieux qu'un conflit.", 0.006, "sur", [
    O(0.7, "L'accord est signé et le site retrouve le calme.", { shield: 1, repute: 1 }), O(0.3, "Les négociations échouent et la tension grimpe.", { repute: -2 })], { types: ["or_mine"] }),
  A("ressource", "fondeur", "Négocier un contrat avec une fonderie", "🔥", "Un client stable pour tout le minerai, au prix du marché.", 0.008, "moyen", [
    O(0.6, "La fonderie signe un contrat de trois ans.", { bonus: 0.035 }), O(0.4, "La fonderie propose un prix trop bas, tu refuses.", {})], { types: ["cuivre"] }),
];

const CATS = ["club", "collection", "ressource"];
const frac = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const ventureOf = (a) => (a && a.venture && CATS.includes(a.venture.cat) ? a.venture : null);

function matches(a, x, g) {
  const v = a.venture;
  if (x.cat !== v.cat) return false;
  if (x.types && !x.types.includes(v.type)) return false;
  if (x.state === "explo" && v.producing) return false;
  if (x.state === "prod" && !v.producing) return false;
  if (x.cd && v.cdUsed && v.cdUsed[x.id] !== undefined && g.round - v.cdUsed[x.id] < x.cd) return false;
  return true;
}

// quatre idées par bien et par année, une de chaque famille puis une de plus, la liste tourne d'une année à l'autre
function pickFor(g, a) {
  const pool = ACTIONS.filter((x) => matches(a, x, g));
  const rank = (x) => frac(a.id + "|" + g.round + "|" + x.id);
  const used = new Set(), out = [];
  ["sur", "moyen", "audacieux"].forEach((k) => {
    const c = pool.filter((x) => x.k === k).sort((u, v) => rank(u) - rank(v))[0];
    if (c) { out.push(c); used.add(c.id); }
  });
  const rest = pool.filter((x) => !used.has(x.id)).sort((u, v) => rank(u) - rank(v));
  while (out.length < 4 && rest.length) out.push(rest.shift());
  return out.sort((u, v) => rank(u) - rank(v));
}
function costOf(a, x) { return Math.max(0, Math.round(a.value * x.cost / 100) * 100); }

// la compétence déplace un peu de probabilité de la pire issue vers la meilleure
function outcomes(p, x) {
  const o = x.o.map((y) => ({ ...y }));
  if (o.length < 2) return o;
  const d = C.clamp((p.stats.intel - 50) / 500 + (p.stats.repute - 50) / 800, -0.08, 0.08);
  const shift = Math.min(Math.abs(d), o[d >= 0 ? o.length - 1 : 0].p * 0.5);
  if (d >= 0) { o[o.length - 1].p -= shift; o[0].p += shift; } else { o[0].p -= shift; o[o.length - 1].p += shift; }
  return o;
}

function offer(g, p) {
  if (p.age < 18 || (p.prison && !(p.pris && p.pris.phone > 0))) return [];
  return p.assets.filter((a) => ventureOf(a)).map((a) => ({
    asset: a.id, name: a.name, ic: a.ic,
    acts: pickFor(g, a).map((x) => ({ id: x.id, l: x.l, ic: x.ic, d: x.d, cost: costOf(a, x) })),
  }));
}

// nettoie le choix reçu, une action par bien, dans la limite des moyens
function validate(g, p, list) {
  if (!Array.isArray(list)) return { ok: true, sel: [] };
  const out = []; const seen = new Set(); let total = 0;
  for (const it of list.slice(0, 20)) {
    const a = p.assets.find((q) => q.id === String(it.asset));
    if (!a || !ventureOf(a) || seen.has(a.id)) continue;
    const x = pickFor(g, a).find((y) => y.id === it.act);
    if (!x) continue;
    const cost = costOf(a, x);
    if (p.cash < total + cost) continue;
    total += cost; seen.add(a.id); out.push({ asset: a.id, act: x.id });
  }
  return { ok: true, sel: out };
}

function exec(g, p, sel) {
  if (!sel || !sel.length) return;
  sel.forEach((s) => {
    const a = p.assets.find((q) => q.id === s.asset); if (!a || !ventureOf(a)) return;
    const x = ACTIONS.find((y) => y.id === s.act && y.cat === a.venture.cat); if (!x) return;
    const cost = costOf(a, x);
    if (p.cash < cost) return;
    p.cash -= cost;
    const os = outcomes(p, x);
    let r = g.rng(), e = os[os.length - 1];
    for (const y of os) { r -= y.p; if (r <= 0) { e = y; break; } }
    const v = a.venture; const base = a.value;
    let money = 0;
    if (e.val) a.value = Math.max(1, Math.round(a.value * (1 + e.val)));
    if (e.bonus) v.bonus = (v.bonus || 0) + e.bonus;
    if (e.cash) { money = Math.round(base * e.cash); p.cash += money; }
    if (e.shield) v.shield = 1;
    if (e.mom) v.mom = C.clamp((v.mom || 0) + e.mom, -3, 3);
    if (e.repute) p.stats.repute = C.clamp(p.stats.repute + e.repute, 0, 100);
    if (e.bonheur) p.stats.bonheur = C.clamp(p.stats.bonheur + e.bonheur, 0, 100);
    if (e.later) { v.later = v.later || []; v.later.push({ at: g.round + e.later.in, p: e.later.p, val: e.later.val || 0, cash: e.later.cash || 0, bonus: e.later.bonus || 0, t: e.later.t, tKo: e.later.tKo }); }
    if (x.cd) { v.cdUsed = v.cdUsed || {}; v.cdUsed[x.id] = g.round; }
    const parts = [];
    if (cost) parts.push("coût " + C.fmt(cost));
    if (e.val) parts.push("valeur " + (e.val > 0 ? "+" : "") + Math.round(e.val * 100) + " %");
    if (money > 0) parts.push("encaissé " + C.fmt(money));
    const good = (e.val || 0) + (e.cash || 0) + (e.bonus || 0) * 0.55 + (e.shield ? 0.01 : 0) + (e.later ? 0.01 : 0) > 0.0001 || (e.mom || 0) > 0;
    const text = (good ? "✅ " : "❌ ") + x.l + " pour " + a.name + ". " + e.t + (parts.length ? " (" + parts.join(", ") + ")" : "");
    p.yearLog.push(text); p.journal.push({ age: p.age, text, ic: x.ic, tag: "argent" });
  });
}

// les effets qui arrivent plus tard (appelé par placements.yearly pour chaque bien)
function laterDue(g, p, a, line) {
  const v = a.venture; if (!v || !v.later || !v.later.length) return 0;
  let profit = 0;
  const keep = [];
  v.later.forEach((l) => {
    if (l.at > g.round) { keep.push(l); return; }
    if (g.rng() < l.p) {
      if (l.val) a.value = Math.round(a.value * (1 + l.val));
      if (l.cash) profit += a.value * l.cash;
      if (l.bonus) profit += a.value * l.bonus;
      line("✅ " + l.t);
    } else line("❌ " + (l.tKo || "L'investissement de ces dernières années ne donne rien."));
  });
  v.later = keep;
  return profit;
}

// les robots gèrent leurs biens, avec mesure et un goût du risque propre
function botPick(g, p) {
  const offs = offer(g, p); const out = []; let left = p.cash * 0.2;
  const risk = Math.min(3.5, require("./cerveau").appetite(g, p) * 1.1);
  offs.forEach((o) => {
    if (g.rng() > 0.45) return;
    const ok = o.acts.filter((x) => x.cost <= left);
    if (!ok.length) return;
    const ws = ok.map((x) => { const k = ACTIONS.find((y) => y.id === x.id).k; return k === "audacieux" ? 0.6 + risk * 0.5 : k === "moyen" ? 1 : 1.2 / (0.6 + risk * 0.3); });
    const t = ws.reduce((a, b) => a + b, 0); let r = g.rng() * t, i = 0;
    for (; i < ws.length - 1; i++) { r -= ws[i]; if (r <= 0) break; }
    const x = ok[i]; left -= x.cost; out.push({ asset: o.asset, act: x.id });
  });
  return out;
}

module.exports = { ACTIONS, CATS, offer, validate, exec, botPick, ventureOf, laterDue, outcomes, costOf };
