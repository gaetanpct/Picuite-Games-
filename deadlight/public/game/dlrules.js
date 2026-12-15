// ============================================================
// DEADLIGHT — Réglages du salon, source unique pour le serveur, les bots et le navigateur
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./dlarenas.js"));
  else root.DLRules = factory(root.DLArenas);
})(typeof window !== "undefined" ? window : globalThis, function (Ar) {
  const LEVELS = [{ id: "debutant", label: "Apprenti" }, { id: "moyen", label: "Habitué" }, { id: "champion", label: "Champion" }, { id: "prodige", label: "Prodige" }];
  const LIFE = { court: 3, normal: 5, long: 8 };
  const JUMPS = { "0": 0, "1": 1, "2": 2, inf: -1 }; // sauts permis par manche, moins un pour illimité
  const SCHEMA = [
    { category: "🏁 La partie", rules: [
      { id: "rounds", label: "Nombre de manches", type: "range", min: 1, max: 10, step: 1, default: 5, info: "Chaque manche se joue sur une arène tirée au sort parmi celles que tu as cochées. Les points s'additionnent, donc un joueur éliminé tôt peut remonter." },
      { id: "life", label: "Durée de vie des traînées", type: "cards", default: "normal", options: [
        { value: "court", label: "Courtes", icon: "⚡", desc: "Trois secondes. L'arène reste très ouverte, tout se joue à l'esquive." },
        { value: "normal", label: "Normales", icon: "✨", desc: "Cinq secondes. L'équilibre entre pièges et liberté." },
        { value: "long", label: "Longues", icon: "🌌", desc: "Huit secondes. Les lignes restent un peu plus longtemps, il faut les surveiller." },
      ] },
      { id: "jumps", label: "Sauts par manche", type: "cards", default: "inf", options: [
        { value: "0", label: "Aucun", icon: "🚫", desc: "Pas de saut. On reste au sol, les ponts et les rampes décident de tout." },
        { value: "1", label: "Un seul", icon: "☝️", desc: "Un saut par manche, à garder pour le bon moment." },
        { value: "2", label: "Deux", icon: "✌️", desc: "Deux sauts par manche." },
        { value: "inf", label: "Illimités", icon: "♾️", desc: "Autant de sauts que tu veux, avec le délai habituel entre deux." },
      ], info: "Une rampe lance toujours la moto en l'air, même sans saut. Le compte est remis à zéro à chaque manche." },
      { id: "boost", label: "Boost", type: "bool", default: true, info: "Une touche donne une brève accélération, puis il faut attendre neuf secondes. Désactivé, la vitesse reste constante pour tout le monde." },
      { id: "finalDouble", label: "Dernière manche à points doubles", type: "bool", default: true, info: "Pour que tout se joue jusqu'au bout." },
    ] },
    { category: "🏟️ Les arènes", rules: [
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
  return { SCHEMA, LEVELS, LIFE, JUMPS, defaults, normalize, placePoints };
});
