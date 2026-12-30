// ============================================================
// DEADLIGHT — Réglages du salon, source unique pour le serveur, les bots et le navigateur.
// Chaque réglage important a une valeur "alea". Elle est tirée au sort à chaque manche par le serveur, et annoncée aux joueurs au début de la manche.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./dlarenas.js"));
  else root.DLRules = factory(root.DLArenas);
})(typeof window !== "undefined" ? window : globalThis, function (Ar) {
  const LEVELS = [{ id: "debutant", label: "Apprenti" }, { id: "moyen", label: "Habitué" }, { id: "champion", label: "Champion" }, { id: "prodige", label: "Prodige" }];
  const LIFE = { court: 1.5, normal: 3, long: 5 }; // secondes
  const JUMPS = { "1": 1, "2": 2, "3": 3 }; // sauts permis par manche

  // vitesse de base. v est la vitesse automatique en unités par seconde, kmh ce qui s'affiche à l'écran (un facteur cinq).
  const SPEEDS = { tranquille: { v: 30, kmh: 150 }, normale: { v: 36, kmh: 180 }, rapide: { v: 44, kmh: 220 } };
  // taille de l'arène et calendrier du resserrement à vitesse "normal". start, secondes de jeu avant que les murs bougent, dur, secondes pour atteindre la taille finale.
  const SIZES = ["petite", "moyenne", "grande"];
  const SHRINK_BASE = { petite: { start: 25, dur: 40 }, moyenne: { start: 35, dur: 30 }, grande: { start: 30, dur: 28 } };
  // le resserrement garde toujours le même rythme, celui prévu pour chaque taille
  const SHRINKS = { normal: { s: 1, d: 1 } };
  // bonus à ramasser, un toutes les "every" secondes en moyenne, "max" au plus en même temps
  const BONUS = { aucun: null, tresrare: { every: 42, max: 1 }, rare: { every: 26, max: 2 }, plus: { every: 15, max: 3 } };
  const STYLES = ["calme", "arcade"];
  const FINAL_HALF = 14; // demi-largeur de la plus petite arène à la fin du resserrement, avant de tenir compte de la vitesse

  // temps de resserrement en secondes pour une taille et une vitesse de resserrement
  function timing(size, shrink) {
    const b = SHRINK_BASE[size] || SHRINK_BASE.moyenne, k = SHRINKS[shrink] || SHRINKS.normal;
    return { start: Math.round(b.start * k.s), dur: Math.round(b.dur * k.d) };
  }
  // part de l'arène qui reste ouverte à la fin. Les plus petites arènes gardent à peu près la même largeur finale, un peu plus grande quand on va vite.
  function zoneMin(ar) {
    const half = FINAL_HALF * Math.sqrt(ar.vm || 1); const m = half / Math.min(ar.hx, ar.hz);
    return Math.round(Math.max(0.08, Math.min(0.5, m)) * 10000) / 10000;
  }
  const T = (size) => { const t = timing(size, "normal"); return "Les murs bougent à " + t.start + " s et finissent " + t.dur + " s plus tard."; };

  const ALEA = (what) => ({ value: "alea", label: "Aléatoire", icon: "🎲", desc: what });

  const SCHEMA = [
    { category: "🏁 La partie", rules: [
      { id: "rounds", label: "Nombre de manches", type: "range", min: 1, max: 10, step: 1, default: 5, info: "Chaque manche se joue sur une arène tirée au sort parmi celles que tu as cochées. Les points s'additionnent, donc un joueur éliminé tôt peut remonter." },
      { id: "finalDouble", label: "Dernière manche à points doubles", type: "bool", default: true, info: "Pour que tout se joue jusqu'au bout." },
      { id: "mode", label: "Mode de jeu", type: "cards", default: "solo", options: [
        { value: "solo", label: "Chacun pour soi", icon: "⚔️", desc: "Tout le monde contre tout le monde, le dernier pilote en vie gagne la manche." },
        { value: "duo", label: "2 contre 2", icon: "🤝", desc: "Deux équipes de deux, avec exactement quatre pilotes. La dernière équipe en vie gagne la manche." },
        { value: "trio", label: "2 contre 2 contre 2", icon: "🔱", desc: "Trois équipes de deux, avec exactement six pilotes. La dernière équipe en vie gagne la manche." },
      ], info: "En équipe, les deux pilotes ont la même couleur et traversent toutes les traînées de cette couleur sans danger. L'équipe gagnante marque 3 points, et 4 si ses deux pilotes sont encore en vie. À trois équipes, la deuxième marque 1 point." },
      { id: "teamPick", label: "Formation des équipes", type: "cards", default: "choisies", showIf: { mode: ["duo", "trio"] }, options: [
        { value: "choisies", label: "Choisies", icon: "👥", desc: "Chaque joueur choisit son équipe dans le salon, et l'hôte place les bots." },
        { value: "tirage", label: "Tirage au sort", icon: "🎲", desc: "Les équipes sont tirées au sort au lancement de la partie." },
      ] },
    ] },
    { category: "🌀 Le rythme", rules: [
      { id: "speed", label: "Vitesse de base", type: "cards", default: "normale", options: [
        { value: "tranquille", label: "Tranquille", icon: "🐢", desc: "150 km/h, on a le temps de voir venir." },
        { value: "normale", label: "Normale", icon: "🏍️", desc: "180 km/h, la vitesse habituelle." },
        { value: "rapide", label: "Rapide", icon: "🚀", desc: "220 km/h, les virages demandent de l'avance." },
        ALEA("La vitesse change à chaque manche."),
      ], info: "La vitesse que garde la moto sans accélérer. L'accélération et le turbo suivent le même rapport." },
      { id: "size", label: "Taille de l'arène", type: "cards", default: "moyenne", options: [
        { value: "petite", label: "Petite", icon: "🔹", desc: "Presque deux fois moins de surface. " + T("petite") },
        { value: "moyenne", label: "Moyenne", icon: "🔷", desc: "La taille habituelle. " + T("moyenne") },
        { value: "grande", label: "Grande", icon: "🌐", desc: "Plus de deux fois plus de surface. " + T("grande") },
        ALEA("La taille change à chaque manche."),
      ], info: "Les murs se resserrent toujours, jusqu'à une arène très petite mais encore jouable. Le calendrier dépend de la taille choisie." },
    ] },
    { category: "⚡ Les règles", rules: [
      { id: "life", label: "Durée de vie des traînées", type: "cards", default: "normal", options: [
        { value: "court", label: "Très courtes", icon: "⚡", desc: "Une seconde et demie. Il faut couper la route de très près." },
        { value: "normal", label: "Normales", icon: "✨", desc: "Trois secondes. L'équilibre entre pièges et liberté." },
        { value: "long", label: "Longues", icon: "🌌", desc: "Cinq secondes. Les lignes restent, il faut les surveiller." },
        ALEA("La durée change à chaque manche."),
      ] },
      { id: "jumps", label: "Sauts par manche", type: "cards", default: "2", options: [
        { value: "1", label: "Un", icon: "1️⃣", desc: "Un seul saut par manche, à garder pour le bon moment." },
        { value: "2", label: "Deux", icon: "2️⃣", desc: "Deux sauts par manche." },
        { value: "3", label: "Trois", icon: "3️⃣", desc: "Trois sauts par manche." },
        ALEA("Un, deux ou trois sauts, tiré à chaque manche."),
      ], info: "Une rampe lance toujours la moto en l'air, même sans saut. Le compte est remis à zéro à chaque manche." },
      { id: "bonus", label: "Bonus à ramasser", type: "cards", default: "rare", options: [
        { value: "aucun", label: "Aucun", icon: "🚫", desc: "Rien à ramasser, la partie reste pure." },
        { value: "tresrare", label: "Très rares", icon: "💎", desc: "Un bonus de temps en temps, une quarantaine de secondes entre deux." },
        { value: "rare", label: "Rares", icon: "✨", desc: "Un bonus toutes les vingt-cinq secondes environ, deux au plus sur la carte." },
        { value: "plus", label: "Un peu plus", icon: "🎁", desc: "Un bonus toutes les quinze secondes environ, trois au plus sur la carte." },
        ALEA("La fréquence change à chaque manche."),
      ], info: "On garde un bonus en réserve et on le déclenche avec la touche E. Le turbo donne une poussée de vitesse, le fantôme laisse traverser les traînées pendant trois secondes, le bouclier protège d'une traînée pendant six secondes." },
    ] },
    { category: "🏟️ Les arènes", rules: [
      { id: "style", label: "Style des arènes", type: "cards", default: "tous", options: [
        { value: "tous", label: "Toutes", icon: "🎲", desc: "Les arènes cochées ci-dessous, tirées au hasard." },
        { value: "calme", label: "Calmes", icon: "🎯", desc: "Peu d'obstacles, du sol dégagé. Tout se joue à l'adresse et aux traînées." },
        { value: "arcade", label: "Arcade", icon: "🎢", desc: "Tremplins, ponts à deux étages et pyramide. Il y a toujours quelque chose à faire." },
        ALEA("Le style change à chaque manche, calme ou arcade."),
      ], info: "Le style ne garde que les arènes qui lui correspondent parmi celles que tu as cochées." },
      { id: "arenas", label: "Arènes possibles", type: "multi", default: Ar.IDS.slice(), options: Ar.LIST.map((a) => ({ value: a.id, label: a.name, desc: a.blurb })), info: "Coche les arènes que tu veux croiser. Chacune a ses rampes, ses ponts et ses passages étroits." },
    ] },
  ];
  const allRules = () => SCHEMA.reduce((a, c) => a.concat(c.rules), []);
  const defaults = () => { const o = {}; allRules().forEach((r) => { o[r.id] = Array.isArray(r.default) ? r.default.slice() : r.default; }); return o; };
  const valuesOf = (rule) => (rule.options || []).map((o) => (typeof o === "object" ? o.value : o));
  function normalize(input) {
    const out = defaults();
    allRules().forEach((r) => {
      let v = input ? input[r.id] : undefined; if (v === undefined) return;
      if (r.type === "bool") out[r.id] = !!v;
      else if (r.type === "range") { v = Number(v); if (!isFinite(v)) return; const st = r.step || 1; v = Math.round(v / st) * st; out[r.id] = Math.max(r.min, Math.min(r.max, v)); }
      else if (r.type === "multi") { const ok = valuesOf(r); out[r.id] = Array.isArray(v) ? v.filter((x) => ok.includes(x)) : r.default.slice(); }
      else { const ok = valuesOf(r); if (ok.includes(v)) out[r.id] = v; }
    });
    if (!out.arenas.length) out.arenas = [Ar.IDS[0]];
    return out;
  }
  const placePoints = (n, place) => Math.max(0, n + 1 - place);
  // les équipes. Une seule couleur par équipe, la même pour ses deux pilotes et pour leurs traînées.
  const TEAMS = [
    { id: 0, name: "Équipe bleue", short: "Bleus", hex: "#18e6ff" },
    { id: 1, name: "Équipe orange", short: "Oranges", hex: "#ff8a1f" },
    { id: 2, name: "Équipe verte", short: "Verts", hex: "#4dff6a" },
  ];
  // nombre d'équipes d'un mode, zéro quand chacun joue pour soi. Une équipe a toujours deux pilotes.
  const teamCount = (mode) => (mode === "duo" ? 2 : mode === "trio" ? 3 : 0);
  // points d'une manche pour une équipe, d'après sa place, le nombre d'équipes à égalité à la première place et ses pilotes encore en vie
  const teamPoints = (place, ties, aliveCount, nt) => (place === 1 ? (ties > 1 ? 1 : aliveCount >= 2 ? 4 : 3) : place === 2 && nt > 2 ? 1 : 0);

  // les réglages d'une manche. Les valeurs "alea" sont tirées ici, avec le hasard du serveur, et la liste des réglages tirés est rendue pour l'annonce.
  function plan(s, rng) {
    const rnd = []; const pick = (a) => a[Math.floor(rng() * a.length)];
    const get = (key, ids) => { const v = s[key]; if (v === "alea") { rnd.push(key); return pick(ids); } return v; };
    const life = get("life", Object.keys(LIFE)), jumps = get("jumps", Object.keys(JUMPS));
    const speed = get("speed", Object.keys(SPEEDS)), size = get("size", SIZES), shrink = "normal", bonus = get("bonus", Object.keys(BONUS));
    const style = s.style === "alea" ? (rnd.push("style"), pick(STYLES)) : s.style;
    const t = timing(size, shrink);
    return { life: LIFE[life] || 3, lifeId: life, jumps: JUMPS[jumps] || 2, jumpsId: jumps,
      speed, vm: SPEEDS[speed].v / SPEEDS.normale.v, size, shrink, zs: t.start * 60, zd: t.dur * 60, bonus, style, rnd };
  }
  // les arènes possibles pour un style. Les arènes mixtes vont avec les deux. Si rien ne correspond, on retombe sur les arènes cochées, puis sur toutes.
  function pool(s, style) {
    const ticked = (s.arenas || []).filter((id) => Ar.IDS.includes(id)); const base = ticked.length ? ticked : Ar.IDS;
    if (!style || style === "tous") return base;
    const ok = base.filter((id) => { const st = Ar.byId(id).style; return st === style || st === "mixte"; });
    if (ok.length) return ok;
    const any = Ar.IDS.filter((id) => { const st = Ar.byId(id).style; return st === style || st === "mixte"; });
    return any.length ? any : base;
  }
  return { SCHEMA, LEVELS, LIFE, JUMPS, SPEEDS, SIZES, SHRINK_BASE, SHRINKS, BONUS, FINAL_HALF, TEAMS, teamCount, teamPoints, defaults, normalize, placePoints, plan, pool, timing, zoneMin };
});
