// ============================================================
// GRAND LARGUE — Réglages (source unique pour le salon, le serveur et les bots)
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.GlRules = factory(); })(typeof self !== "undefined" ? self : this, function () {
  const AMBIANCES = [
    { value: "lagon", label: "Lagon", icon: "🏝️", desc: "Eau turquoise, sable blanc et palmiers, sous un grand soleil." },
    { value: "bretagne", label: "Côte sauvage", icon: "🪨", desc: "Mer d'un bleu profond, rochers, landes et un phare rayé." },
    { value: "couchant", label: "Couchant", icon: "🌅", desc: "Mer dorée et ciel orange, villages blancs et pins parasols." },
    { value: "nuit", label: "Nuit de lune", icon: "🌙", desc: "Pleine lune, lanternes sur les îles, et un sillage qui brille dans l'eau noire." },
  ];
  const SCHEMA = [
    { category: "⛵ La régate", rules: [
      { id: "mode", label: "Parcours", type: "cards", default: "regate", options: [
        { value: "regate", label: "Régate", icon: "🔺", desc: "Le parcours classique. Départ face au vent, une porte au vent à remonter en louvoyant, puis une porte sous le vent à rejoindre sous spi. On enchaîne les tours." },
        { value: "iles", label: "Tour des îles", icon: "🏝️", desc: "Une boucle entre les îles d'un archipel, avec des portes à franchir dans l'ordre. Chaque bord a une allure différente, et les îles cassent le vent derrière elles." },
        { value: "alterne", label: "En alternance", icon: "🔁", desc: "Une manche de régate, puis un tour des îles, et ainsi de suite." },
      ] },
      { id: "races", label: "Nombre de manches", type: "chips", default: 3, options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" }, { value: 5, label: "5" }], info: "À chaque manche, le premier marque 1 point, le deuxième 2 points, et ainsi de suite. Le plus petit total gagne, comme dans les vraies régates." },
      { id: "laps", label: "Tours de régate", type: "chips", default: 2, options: [{ value: 1, label: "1 tour" }, { value: 2, label: "2 tours" }, { value: 3, label: "3 tours" }], info: "Un tour, c'est une remontée au vent puis une descente sous spi.", showIf: { mode: ["regate", "alterne"] } },
      { id: "size", label: "Longueur du parcours", type: "chips", default: "moyen", options: [{ value: "court", label: "Court" }, { value: "moyen", label: "Moyen" }, { value: "long", label: "Long" }], info: "Une manche moyenne dure environ quatre minutes." },
      { id: "prestart", label: "Procédure de départ", type: "chips", default: 30, options: [{ value: 15, label: "15 s" }, { value: 30, label: "30 s" }, { value: 45, label: "45 s" }], info: "Le temps pour manœuvrer derrière la ligne avant le coup de canon. Celui qui est au-delà de la ligne au départ doit revenir la repasser." },
    ] },
    { category: "🌬️ Le vent", rules: [
      { id: "wind", label: "Force du vent", type: "chips", default: "moyen", options: [{ value: "leger", label: "Petit temps" }, { value: "moyen", label: "Bonne brise" }, { value: "fort", label: "Vent frais" }, { value: "hasard", label: "Au hasard" }], info: "Plus il y a de vent, plus les bateaux vont vite et plus le spi est délicat." },
      { id: "shifts", label: "Bascules du vent", type: "chips", default: "normales", options: [{ value: "aucune", label: "Aucune" }, { value: "normales", label: "Normales" }, { value: "fortes", label: "Fortes" }], info: "Le vent change doucement de direction pendant la manche. Virer au bon moment fait gagner beaucoup." },
      { id: "gusts", label: "Risées", type: "chips", default: "normales", options: [{ value: "peu", label: "Peu" }, { value: "normales", label: "Normales" }, { value: "beaucoup", label: "Beaucoup" }], info: "Les risées sont des taches plus sombres sur l'eau où le vent souffle plus fort. Les molles, plus claires et lisses, le font tomber." },
    ] },
    { category: "🎨 Le plan d'eau", rules: [
      { id: "ambiances", label: "Ambiances possibles", type: "multi", default: AMBIANCES.map((a) => a.value), options: AMBIANCES, info: "Une ambiance est tirée au sort à chaque manche parmi celles cochées." },
      { id: "collisions", label: "Contacts entre bateaux", type: "chips", default: "oui", options: [{ value: "oui", label: "Oui, on se touche" }, { value: "non", label: "Non, bateaux fantômes" }] },
      { id: "help", label: "Aide à la navigation", type: "chips", default: "oui", options: [{ value: "oui", label: "Lignes de louvoyage visibles" }, { value: "non", label: "Aucune aide" }], info: "Les lignes pointillées partent de la prochaine porte et montrent jusqu'où aller avant de virer pour l'atteindre au plus près du vent." },
      { id: "seed", label: "Graine du plan d'eau", type: "text", max: 20, default: "", placeholder: "Laisse vide pour un plan d'eau au hasard", info: "Deux salons avec la même graine et les mêmes réglages naviguent sur les mêmes plans d'eau, avec le même vent." },
    ] },
  ];
  const allRules = () => SCHEMA.reduce((a, c) => a.concat(c.rules), []);
  const defaults = () => { const o = {}; allRules().forEach((r) => { o[r.id] = Array.isArray(r.default) ? r.default.slice() : r.default; }); return o; };
  const valuesOf = (rule) => (rule.options || []).map((o) => (typeof o === "object" ? o.value : o));
  function normalize(input) {
    const out = defaults();
    allRules().forEach((r) => {
      let v = input ? input[r.id] : undefined; if (v === undefined) return;
      if (r.type === "multi") { const ok = valuesOf(r); out[r.id] = Array.isArray(v) ? v.filter((x) => ok.includes(x)) : r.default.slice(); }
      else if (r.type === "text") out[r.id] = String(v).replace(/[^\p{L}\p{N}_\- ]/gu, "").slice(0, r.max || 20);
      else { const ok = valuesOf(r); const n = typeof ok[0] === "number" ? Number(v) : v; if (ok.includes(n)) out[r.id] = n; }
    });
    if (!out.ambiances.length) out.ambiances = AMBIANCES.map((a) => a.value);
    return out;
  }
  const WIND_KN = { leger: 9, moyen: 13, fort: 18 };
  const SHIFT_DEG = { aucune: 0, normales: 8, fortes: 15 };
  const GUSTS = { peu: 14, normales: 24, beaucoup: 36 };
  const LEG = { court: 270, moyen: 370, long: 490 };
  const LEVELS = [{ id: "moussaillon", label: "Moussaillon" }, { id: "matelot", label: "Matelot" }, { id: "skipper", label: "Skipper" }, { id: "amiral", label: "Amiral" }];
  return { SCHEMA, AMBIANCES, defaults, normalize, allRules, WIND_KN, SHIFT_DEG, GUSTS, LEG, LEVELS };
});
