// ============================================================
// VERTIGOGO — Réglages (source unique pour le salon, le serveur et les bots)
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(require("./vgcourse.js")); else root.VgRules = factory(root.VgCourse); })(typeof self !== "undefined" ? self : this, function (Cr) {
  const SCHEMA = [
    { category: "🏔️ La course", rules: [
      { id: "mode", label: "Mode de jeu", type: "cards", default: "classique", options: [
        { value: "classique", label: "Classique", icon: "🧗", desc: "Aucun point de passage. Si tu tombes, tu retombes. Un filet te rattrape seulement au début de chaque zone." },
        { value: "sansfilet", label: "Sans filet", icon: "🪂", desc: "Aucun filet, aucun drapeau. Si tu tombes, tu tombes vraiment et si rien ne te rattrape tu reprends tout depuis le départ. En échange, ta chute est ralentie et tu te diriges bien mieux en l'air pour tenter de te poser sur un objet plus bas." },
        { value: "points", label: "Points de passage", icon: "🚩", desc: "Des drapeaux jalonnent la montée. Après une chute, tu reprends au dernier drapeau atteint." },
        { value: "chrono", label: "Contre la montre", icon: "⏱️", desc: "Même règle que les points de passage, mais chaque chute ajoute 5 secondes à ton temps." },
        { value: "lave", label: "Le sol est de la lave", icon: "🌋", desc: "La lave monte depuis le bas à vitesse constante. Une chute ne coûte rien tant que ton point de reprise reste au-dessus de la lave, sinon tu es éliminé. Le premier au sommet gagne, sinon le dernier survivant." },
        { value: "corde", label: "Cordée à deux", icon: "🪢", desc: "Les joueurs grimpent par deux, reliés par une corde de quelques mètres. Si l'un tombe, il tire l'autre, mais l'autre peut le retenir en restant sur une plateforme. On peut aussi faire le pendule pour atteindre un rebord lointain. Une cordée a fini quand ses deux grimpeurs sont au sommet." },
        { value: "jour", label: "Parcours du jour", icon: "📅", desc: "Le même parcours pour tout le monde aujourd'hui, avec des points de passage. Compare ton temps à celui des autres." },
      ] },
      { id: "length", label: "Hauteur du parcours", type: "chips", default: "moyen", options: [{ value: "court", label: "Court" }, { value: "moyen", label: "Moyen" }, { value: "long", label: "Long" }], info: "Court, quatre zones. Moyen, six zones. Long, huit zones, tirées parmi les environnements cochés.", showIf: { mode: ["classique", "sansfilet", "points", "chrono", "lave", "corde"] } },
      { id: "lavaSpeed", label: "Vitesse de la lave", type: "chips", default: "normale", options: [{ value: "lente", label: "Lente" }, { value: "normale", label: "Normale" }, { value: "rapide", label: "Rapide" }, { value: "alea", label: "🎲 Aléatoire" }], info: "Lente, la lave met environ dix minutes à atteindre le sommet. Normale, sept minutes. Rapide, cinq minutes. Aléatoire, la vitesse est tirée au sort au départ et annoncée. Elle attend vingt secondes avant de monter.", showIf: { mode: ["lave"] } },
      { id: "objets", label: "Objets du parcours", type: "cards", default: "univers", options: [
        { value: "univers", label: "Univers", icon: "🏙️", desc: "Chaque univers garde ses propres objets et ses situations de jeu." },
        { value: "bazar", label: "Grand bazar", icon: "🎪", desc: "Plus de quatre cents objets différents mélangés dans tous les univers, presque jamais deux fois le même, avec toutes les mécaniques partout, dont les objets qui clignotent et les nacelles de grande roue." },
      ], info: "Le grand bazar charge une bibliothèque d'objets supplémentaire au premier lancement.", showIf: { mode: ["classique", "sansfilet", "points", "chrono", "lave", "corde"] } },
      { id: "diff", label: "Difficulté", type: "chips", default: "normal", options: [{ value: "facile", label: "Facile" }, { value: "normal", label: "Normale" }, { value: "difficile", label: "Difficile" }], info: "Change la taille des sauts et la vitesse des pièges. Tous les parcours restent faisables.", showIf: { mode: ["classique", "sansfilet", "points", "chrono", "lave", "corde"] } },
      { id: "seed", label: "Graine du parcours", type: "text", max: 20, default: "", placeholder: "Laisse vide pour un parcours au hasard", info: "Deux salons avec la même graine et les mêmes réglages jouent exactement le même parcours.", showIf: { mode: ["classique", "sansfilet", "points", "chrono", "lave", "corde"] } },
      { id: "timeLimit", label: "Limite de temps", type: "chips", default: "0", options: [{ value: "0", label: "Sans limite" }, { value: "10", label: "10 min" }, { value: "15", label: "15 min" }, { value: "30", label: "30 min" }, { value: "45", label: "45 min" }, { value: "60", label: "1 h" }, { value: "90", label: "1 h 30" }], info: "Sans limite, la partie dure jusqu'à ce que tout le monde arrive au sommet. Avec une limite, quand le temps est écoulé, ceux qui ne sont pas arrivés sont classés selon la plus grande hauteur atteinte pendant la partie." },
    ] },
    { category: "🌆 Les environnements", rules: [
      { id: "pool", label: "Environnements possibles", type: "multi", default: Cr.THEMES.map((t, i) => String(i)), options: Cr.NAMES.map((n, i) => ({ value: String(i), label: n, desc: Cr.BLURBS[i] })), info: "Les univers s'empilent toujours dans le même ordre, de la rue en vrac au pied de la tour jusqu'à l'espace tout en haut. Décoche ceux que tu ne veux pas croiser.", showIf: { mode: ["classique", "sansfilet", "points", "chrono", "lave", "corde"] } },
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
      else if (r.type === "text") out[r.id] = String(v).replace(/[^\p{L}\p{N}_\- ]/gu, "").slice(0, r.max || 20);
      else { const ok = valuesOf(r); if (ok.includes(v)) out[r.id] = v; }
    });
    if (!out.pool.length) out.pool = ["0"];
    return out;
  }
  const MODES = { classique: "Classique", sansfilet: "Sans filet", points: "Points de passage", chrono: "Contre la montre", lave: "Le sol est de la lave", corde: "Cordée à deux", jour: "Parcours du jour" };
  // corde de la cordée, longueur et point où elle lâche
  const ROPE = { L: 6.5, BREAK: 2.2 };
  const ZONES = { court: 4, moyen: 6, long: 8 };
  // paramètres de génération à partir des réglages
  function courseOpts(s, dayLabel) {
    const jour = s.mode === "jour";
    return { seed: jour ? "jour-" + dayLabel : (s.seed || ""), zones: jour ? 6 : ZONES[s.length] || 6, diff: jour ? "normal" : s.diff, pool: jour ? null : s.pool.map(Number), bazar: !jour && s.objets === "bazar" };
  }
  const checkpoints = (mode) => mode !== "classique" && mode !== "lave" && mode !== "sansfilet";
  // lave qui monte, durée pour atteindre le sommet selon le réglage
  const LAVA = { lente: 600, normale: 420, rapide: 300 }; const LAVA_DELAY = 20;
  function lavaY(lava, t) { if (!lava) return -1e9; return lava.y0 + Math.max(0, t - lava.delay) * lava.v; }
  return { ROPE, SCHEMA, defaults, normalize, MODES, courseOpts, checkpoints, LAVA, LAVA_DELAY, lavaY };
});
