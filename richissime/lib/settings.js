// ============================================================
// RICHISSIME DESTINY — Réglages de partie (source unique, envoyée au client)
// ============================================================
const SCHEMA = [
  {
    category: "⏳ Le déroulement",
    items: [
      { id: "ageCap", label: "Fin de partie anticipée", type: "choice", default: "none", info: "La partie se termine quand tous les joueurs sont morts. Tu peux aussi l'arrêter plus tôt, les survivants sont alors comptés avec leur fortune du moment.", options: [
        { value: "none", label: "À la mort de tous", icon: "🪦", desc: "La vraie vie, jusqu'au bout." },
        { value: "90", label: "À 90 ans", icon: "👴", desc: "On arrête les survivants à 90 ans." },
        { value: "70", label: "À 70 ans", icon: "🧓", desc: "Une partie plus courte." },
        { value: "45", label: "À 45 ans", icon: "🧑", desc: "Une partie express." },
      ] },
      { id: "ending", label: "Comment se termine la partie", type: "choice", default: "vote", info: "Quand tous les joueurs sont morts, on peut désigner le gagnant de deux façons.", options: [
        { value: "vote", label: "Par vote", icon: "🗳️", desc: "Chaque vie défile une par une, les joueurs la notent, la meilleure moyenne gagne." },
        { value: "fortune", label: "À la fortune", icon: "💰", desc: "Le plus riche à sa mort gagne, sans vote." },
      ] },
      { id: "reviewTime", label: "Temps pour noter chaque vie", type: "choice", default: "none", info: "Utilisé seulement pour la fin par vote. Dès que tout le monde a noté, on passe à la vie suivante.", options: [
        { value: "45", label: "45 secondes", icon: "⚡", desc: "Une lecture rapide." },
        { value: "90", label: "90 secondes", icon: "⏱️", desc: "Le temps de lire tranquillement." },
        { value: "180", label: "3 minutes", icon: "🐢", desc: "Pour tout commenter à l'oral." },
        { value: "none", label: "Sans limite", icon: "♾️", desc: "On attend tous les votes." },
      ] },
      { id: "pace", label: "Rythme de la partie", type: "choice", default: "annuel", info: "En mode année par année, tu décides de tout chaque année. En mode deux ans par deux ans, tu fais tous tes choix une année sur deux, avec un cap pour l'année suivante, et l'année intermédiaire se joue en entier (argent, placements, santé, proches, événements marquants) sans que tu aies à ouvrir les menus. Tu ne réponds qu'aux décisions clés qui changent vraiment une vie. Les propositions des autres joueurs reçues pendant l'année intermédiaire t'attendent dans ton courrier.", options: [
        { value: "annuel", label: "Année par année", icon: "📅", desc: "Tu joues chaque année, avec tous les choix de vie et toutes les scènes." },
        { value: "biennal", label: "Deux ans par deux ans", icon: "⏩", desc: "Une année de choix sur deux. L'année entre les deux se joue toute seule avec ton cap, mais toutes les mécaniques tournent. Seules les décisions clés te sont posées." },
      ] },
      { id: "keyCount", label: "Décisions clés par étape", type: "choice", default: "2", info: "Utilisé seulement dans le mode deux ans par deux ans. Le nombre de grandes décisions qui t'attendent à chaque étape. S'il y en a moins de disponibles à ton âge, tu en reçois moins plutôt que des choix sans intérêt.", options: [
        { value: "1", label: "1 décision", icon: "⚡", desc: "Uniquement l'essentiel." },
        { value: "2", label: "2 décisions", icon: "⚖️", desc: "Le bon équilibre." },
        { value: "3", label: "3 décisions", icon: "🧭", desc: "Davantage de moments forts à chaque étape." },
        { value: "4", label: "4 décisions", icon: "🎢", desc: "Une étape bien remplie, parties plus longues." },
      ] },
      { id: "aiStyle", label: "Caractère des joueurs automatiques", type: "choice", default: "piquant", info: "Règle la façon dont les joueurs pilotés par l'ordinateur mènent leur vie et traitent les autres.", options: [
        { value: "sage", label: "Sages", icon: "😇", desc: "Ils vivent tranquillement, restent plutôt gentils et évitent les ennuis." },
        { value: "piquant", label: "Piquants", icon: "😈", desc: "Ils prennent de gros risques de vie, se lancent dans la mafia, vont en prison, nouent des alliances, déclenchent des rivalités et des guerres." },
        { value: "enfer", label: "Sans pitié", icon: "🔥", desc: "Ils cherchent le conflit, les coups bas et les grands coups de poker, quitte à tout perdre." },
      ] },
      { id: "lifeChoices", label: "Choix de vie par année", type: "choice", default: "4", info: "Le nombre de propositions que chaque joueur reçoit pour son année. Elles changent chaque année et collent à sa vie (âge, travail, couple, argent, goûts). Moins il y en a, plus la partie est rapide.", options: [
        { value: "3", label: "3 choix", icon: "⚡", desc: "Partie express, ça va droit au but." },
        { value: "4", label: "4 choix", icon: "⚖️", desc: "Le bon équilibre, des choix qui changent d'une année à l'autre." },
        { value: "5", label: "5 choix", icon: "🏃", desc: "Un peu plus de choix." },
        { value: "7", label: "7 choix", icon: "🧭", desc: "Davantage de liberté, parties plus longues." },
      ] },
      { id: "proChoices", label: "Choix professionnels par année", type: "choice", default: "5", info: "Le nombre d'options que chaque joueur reçoit dans l'onglet Professionnel. Elles dépendent de son activité du moment (métier sérieux, métier manuel, scène, sport, indépendant, milieu, mafia, études, chômage, retraite). On peut en choisir une par année, en plus de son choix de vie.", options: [
        { value: "3", label: "3 options", icon: "⚡", desc: "Un menu court, pour aller vite." },
        { value: "4", label: "4 options", icon: "🏃", desc: "Court et varié." },
        { value: "5", label: "5 options", icon: "⚖️", desc: "Le bon équilibre." },
        { value: "7", label: "7 options", icon: "🧭", desc: "Davantage de stratégie de carrière." },
      ] },
    ],
  },
  {
    category: "🎭 L'ambiance",
    items: [
      { id: "danger", label: "Dangerosité de la vie", type: "choice", default: "normal", info: "Plus la vie est dangereuse, plus les risques de mort sont fréquents.", options: [
        { value: "douce", label: "Douce", icon: "🌸", desc: "Moins de risques de mort." },
        { value: "normal", label: "Normale", icon: "⚖️", desc: "Équilibré." },
        { value: "dure", label: "Impitoyable", icon: "☠️", desc: "La mort rôde souvent." },
        { value: "chaos", label: "Au hasard par joueur", icon: "🎲", desc: "Chaque joueur reçoit une dangerosité tirée au sort, même si ce n'est pas équitable." },
      ] },
      { id: "startClass", label: "Milieu de départ", type: "choice", default: "moyenne", info: "La famille de naissance. Elle influence l'argent de poche et les premiers événements.", options: [
        { value: "modeste", label: "Modeste", icon: "🏚️", desc: "On compte les sous." },
        { value: "moyenne", label: "Moyenne", icon: "🏠", desc: "Ni riche, ni pauvre." },
        { value: "aisee", label: "Aisée", icon: "🏰", desc: "Un confort de départ." },
        { value: "chaos", label: "Au hasard par joueur", icon: "🎲", desc: "Chaque joueur naît dans une famille tirée au sort, parfois la même, parfois très différente." },
      ] },
      { id: "giftMode", label: "Don de naissance", type: "choice", default: "choix", info: "Le don donne un petit avantage de départ. Chacun le choisit lui-même, ou le destin décide à sa place.", options: [
        { value: "choix", label: "Chacun choisit", icon: "🎁", desc: "Chaque joueur prend le don qu'il veut." },
        { value: "chaos", label: "Au hasard par joueur", icon: "🎲", desc: "Le don est tiré au sort pour chacun, sans appel." },
      ] },
      { id: "exc", label: "Fréquence des situations exceptionnelles", type: "range", default: "0.25", stops: ["0.2", "0.25", "0.35", "0.5", "0.75", "1", "1.5", "2", "3"], unit: "par joueur et par partie", info: "Les situations exceptionnelles sont rares et marquantes, heureuses ou malheureuses (un gros lot, une faillite, un casse, un divorce du siècle). Ce curseur donne le nombre visé par joueur robot et par partie, de 0,2 à 3. Le réglage de départ est 0,25, soit environ une situation par partie pour une table de quatre joueurs. Un vrai joueur a toujours 1,6 fois plus de chances qu'un robot, quel que soit le réglage. À partir de 0,5, un joueur peut en vivre plusieurs dans la même partie, jusqu'à environ une fois et demie le réglage (deux de 0,5 à 1, trois à 1,5, quatre à 2, cinq à 3). Chaque situation demande un profil précis, donc les valeurs très hautes sont des objectifs, pas une garantie." },
    ],
  },
  {
    category: "🤝 Entre les joueurs",
    items: [
      { id: "social", label: "Scènes collectives", type: "choice", default: "normal", info: "Enchères, votes, dilemmes, braquages à plusieurs… Ces scènes obligent les joueurs à décider ensemble. C'est toujours aléatoire, avec parfois deux années de suite puis plusieurs années sans rien. Il n'y en a jamais plus de sept années de suite sans.", options: [
        { value: "frequent", label: "Fréquentes", icon: "🌈", desc: "Souvent, avec parfois deux ou trois années de suite. Rarement plus de trois années sans scène." },
        { value: "normal", label: "Normales", icon: "🌤️", desc: "En moyenne une année sur quatre. Cinq années sans scène arrivent rarement." },
        { value: "peu", label: "Peu fréquentes", icon: "🌥️", desc: "Plutôt calme, avec de longues pauses de quatre ou cinq ans." },
        { value: "rare", label: "Rares", icon: "🌙", desc: "Très espacées, avec des pauses qui peuvent monter jusqu'à sept ans." },
      ] },
      { id: "socialChoices", label: "Actions entre joueurs par année", type: "choice", default: "5", info: "Le nombre d'actions proposées chaque année contre ou pour un autre joueur (cadeau, rendez-vous, défi, vengeance, mariage, parrainage...). Elles changent chaque année et dépendent de l'âge, de la fortune et des liens entre vous.", options: [
        { value: "3", label: "3 actions", icon: "🤏", desc: "Peu de choix, plus de simplicité." },
        { value: "5", label: "5 actions", icon: "🤝", desc: "Un bon éventail à chaque tour." },
        { value: "8", label: "8 actions", icon: "🎪", desc: "Beaucoup d'idées, surtout pour les bandes d'amis chaotiques." },
      ] },
      { id: "wealthView", label: "Fortunes visibles", type: "choice", default: "tiers", info: "Ce que les autres joueurs peuvent voir de ton argent.", options: [
        { value: "exact", label: "Exactes", icon: "🔢", desc: "Chacun voit le montant." },
        { value: "tiers", label: "Par niveau", icon: "🪙", desc: "Pauvre, aisé, riche… seulement." },
        { value: "hidden", label: "Cachées", icon: "🙈", desc: "Personne ne sait, jusqu'à la mort." },
      ] },
    ],
  },
];

// Réglages qui ne sont plus proposés dans le salon. Ils ont toujours ces valeurs.
const FIXED = { selfRate: true, timer: "none", loufoque: "1.5", mature: true, bande: "partout", hostile: true, inheritance: false, hints: false };
const OVERRIDABLE = process.env.RICHISSIME_TEST === "1";

function defaults() {
  const out = Object.assign({}, FIXED);
  SCHEMA.forEach((c) => c.items.forEach((i) => { out[i.id] = i.default; }));
  out.preset = "perso";
  return out;
}

function normalize(input) {
  // ancien identifiant du rythme, devenu deux ans par deux ans
  if (input && (input.pace === "quinquennal")) input = Object.assign({}, input, { pace: "biennal" });
  if (input && input.keyCount !== undefined && !["1", "2", "3", "4"].includes(String(input.keyCount))) input = Object.assign({}, input, { keyCount: String(Math.min(4, Math.max(1, Math.round(Number(input.keyCount) / 1.5) || 2))) });
  const base = defaults();
  const out = Object.assign({}, FIXED);
  if (OVERRIDABLE && input) Object.keys(FIXED).forEach((k) => { if (input[k] !== undefined) out[k] = input[k]; });
  SCHEMA.forEach((c) => c.items.forEach((i) => {
    let v = input && input[i.id] !== undefined ? input[i.id] : base[i.id];
    if (i.type === "bool") v = !!v;
    else if (i.type === "range") {
      const n = Number(v);
      let best = i.stops[0];
      i.stops.forEach((x) => { if (Math.abs(Number(x) - n) < Math.abs(Number(best) - n)) best = x; });
      v = Number.isFinite(n) ? best : base[i.id];
    } else if (i.type === "choice") {
      v = String(v);
      if (!i.options.some((o) => o.value === v)) v = base[i.id];
    }
    out[i.id] = v;
  }));
  // l'ambiance choisie dans le salon, sans effet sur le jeu, sert seulement à l'affichage
  out.preset = input && ["perso", "classique", "express", "chaos"].includes(input.preset) ? input.preset : "perso";
  return out;
}

module.exports = { SCHEMA, defaults, normalize };
