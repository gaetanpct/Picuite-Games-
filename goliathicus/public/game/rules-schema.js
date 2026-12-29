// ============================================================
// GOLIATHICUS — Réglages de partie (source unique)
// Sert à générer le salon, valider les valeurs et fournir les défauts.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.GoliathRules = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  // type : "cards" (grandes cartes), "chips" (boutons), "bool" (interrupteur)
  const SCHEMA = [
    {
      category: "⚔️ Façon de gagner",
      rules: [
        {
          id: "mode", label: "Mode de jeu", type: "cards", default: "classic",
          options: [
            { value: "classic", label: "Classique", icon: "🥚", desc: "Croque l'Œuf de Dragon d'un adversaire pour l'éliminer. Le dernier en lice gagne." },
            { value: "conquest", label: "Conquête", icon: "🏆", desc: "Pas d'œuf. Tiens les reliques du centre pour marquer des points. Le premier à atteindre l'objectif gagne, ou le dernier en lice." },
            { value: "kinghunt", label: "Chasse au roi", icon: "👑", desc: "Pas d'œuf ! Un camp est éliminé quand son Roi tombe. Protège ton roi, planque-le bien." },
            { value: "bounty", label: "Trophées", icon: "🎯", desc: "Pas d'œuf. Chaque pièce adverse éliminée te rapporte des points selon sa valeur. Le premier à atteindre l'objectif gagne à la fin du tour de table." },
            { value: "alea", label: "Aléatoire", icon: "🎲", desc: "Le mode est tiré au sort entre les quatre au lancement de la partie, et annoncé à tout le monde." },
          ],
          info: "Le mode de victoire de la partie.",
        },
        { id: "relicTarget", label: "Points de reliques pour gagner", type: "chips", default: 12, options: [8, 12, 16, 24, 40, 60, 100], showIf: { mode: "conquest" }, info: "Chaque relique tenue rapporte 1 point à la fin de chaque tour de table. Tout le monde marque en même temps, personne n'est avantagé par l'ordre de jeu. En cas d'égalité parfaite à l'objectif, la partie continue. Avec 8 points, la partie est très courte. Avec 60 ou 100 points, c'est une longue guerre de position." },
        { id: "bountyTarget", label: "Points de trophées pour gagner", type: "chips", default: 60, options: [40, 60, 90], showIf: { mode: "bounty" }, info: "Une pièce éliminée rapporte à peu près son prix, un Garde 5 points, un Dragon 15, un Roi 19, une tarte désamorcée 3. Un attaquant qui explose sur une tarte rapporte ses points au propriétaire de la tarte. À 40 la partie est vive, à 90 il faut éliminer presque toute l'armée adverse. En cas d'égalité parfaite à l'objectif, la partie continue." },
        { id: "conquestEgg", label: "🥚 Garder l'Œuf de Dragon en conquête", type: "bool", default: false, showIf: { mode: "conquest" }, info: "Désactivé = pas d'œuf en conquête, seules les reliques comptent (et la déroute si plus aucune pièce ne peut bouger). Activé = chaque camp protège aussi son œuf." },
        { id: "relicOrbits", label: "Nombre de reliques", type: "chips", default: 1, options: [{ value: 1, label: "Peu" }, { value: 2, label: "Beaucoup" }], showIf: { mode: "conquest" }, info: "Peu = 4 reliques (2 en duel), beaucoup = le double." },
      ],
    },
    {
      category: "🌶️ Pimente la partie",
      rules: [
        { id: "teams", label: "👯 Équipes 2 contre 2", type: "bool", default: false, needs: { players: 4 }, info: "Uniquement à 4. Tu joues avec le joueur en face de toi, vous partagez ce que vous savez, vous ne pouvez pas vous attaquer. L'équipe gagne quand les deux adversaires sont éliminés." },
        { id: "magicTiles", label: "🌀 Cases portails", type: "bool", default: false, info: "Quelques paires de portails sont posées sur le plateau, de façon symétrique pour que ce soit équitable. Une pièce qui s'arrête sur un portail ressort instantanément sur le portail jumeau, si celui ci est libre. C'est parfait pour une attaque surprise, et pour la défendre." },
        { id: "phalange", label: "🛡️ Phalange", type: "bool", default: false, info: "Deux pièces identiques d'un même camp, côte à côte, gagnent chacune un point de force dans les combats. Ça ne change pas les règles spéciales comme les tartes, le Rat ou l'Assassin." },
        { id: "chaos", label: "🎲 Chaos", type: "bool", default: false, info: "Un événement surprise secoue le royaume à intervalles réguliers, avec de la boue, des tourbillons, des tartes qui tombent du ciel..." },
        { id: "chaosEvery", label: "Un événement tous les", type: "chips", default: 5, options: [{ value: 3, label: "3 tours" }, { value: 5, label: "5 tours" }, { value: 8, label: "8 tours" }], showIf: { chaos: true }, info: "Un « tour » = tout le monde a joué une fois. Les événements sont en tout neuf, boue, tourbillon, tarte géante, fête, pont, brouillard, sieste générale, escargots et cloche de l'oubli." },
        { id: "boardSize", label: "⚡ Taille du plateau", type: "chips", default: "normal", options: [{ value: "normal", label: "Normale (~35 min)" }, { value: "express", label: "Express (~10 min)" }, { value: "grand", label: "Grande (~60 min)" }], info: "Express = petit plateau et armées de 12 pièces, pour une partie éclair. Grande = grand plateau et armées de 40 pièces, pour une longue partie de stratégie. Le budget des armées sur mesure grandit avec la taille." },
      ],
    },
    {
      category: "🗺️ Le royaume",
      rules: [
        {
          id: "terrain", label: "Relief", type: "chips", default: "classic",
          options: [
            { value: "classic", label: "Classique" }, { value: "random", label: "Aléatoire" }, { value: "wild", label: "Sauvage" }, { value: "none", label: "Plaine" }, { value: "custom", label: "À la main" },
          ],
          info: "Classique = un grand lac central. Aléatoire = lacs, forêts et marais tirés au sort (toujours équitable). Sauvage = beaucoup de relief. Plaine = aucun obstacle. À la main = l'hôte pose lui-même les lacs, forêts et marais sur l'aperçu du plateau.",
        },
        { id: "customTerrain", label: "Décor à poser", type: "terrainEditor", default: [], showIf: { terrain: "custom" }, info: "Choisis un décor puis clique sur les cases du centre de l'aperçu du plateau. Chaque case posée est copiée par symétrie sur les autres côtés, pour que le plateau reste équitable. Un lac qui couperait le plateau en deux est refusé. Les reliques ne sont jamais posées sur un obstacle." },
        { id: "heights", label: "Collines et ponts", type: "bool", default: true, showIf: { terrain: ["classic", "random", "wild"] }, info: "Une colline au centre (deux en sauvage) donne un rang de plus à la pièce qui s'y défend. Un pont étroit traverse un lac, on ne le prend que par ses deux bouts et on doit s'y arrêter. Des positions à tenir et des goulots à forcer." },
        { id: "footprints", label: "Traces de pas", type: "bool", default: true, info: "Une pièce qui bouge laisse sur la case quittée une empreinte de sa famille, visible par tous jusqu'au prochain tour de son propriétaire. Petits pas, bottes, pas lourds, griffes ou sabots. Le fantôme et la chauve-souris ne laissent rien." },
        { id: "terrainInfo", type: "legend", info: "🌲 Forêt, le défenseur qui gagne un combat ici reste caché.   🟤 Marais, une pièce qui s'y arrête dort un tour.   ⛰️ Colline, plus un au rang du défenseur.   🌉 Pont, une seule pièce passe, dans l'axe.   💧 Lac, infranchissable." },
      ],
    },
    {
      category: "🛡️ Les armées",
      rules: [
        {
          id: "armyPreset", label: "Composition", type: "cards", default: "standard",
          options: [
            { value: "standard", label: "Équilibrée", icon: "⚖️", desc: "La recette classique." },
            { value: "offensive", label: "Offensive", icon: "⚔️", desc: "Peu de pièges, beaucoup de gros bras." },
            { value: "trap", label: "Piégeuse", icon: "🥧", desc: "Des tartes et des nains." },
            { value: "fast", label: "Rapide", icon: "🧚", desc: "Des lutins à gogo." },
            { value: "loufoque", label: "Fantômes", icon: "👻", desc: "Avec des fantômes.", needs: { specialPieces: true } },
            { value: "legion", label: "Légion des merveilles", icon: "🌟", desc: "Un noyau d'armée classique identique pour tous. Chacun choisit ses pièces spéciales (Cavalier, Assassin, Reflet, Chauve-souris, Golem, Fantôme, Bombardier, Porte-Étendard, Sentinelle, Phénix, Messagère, Gladiateur, Escargot, Bouffon) pour les places libres.", needs: { specialPieces: true } },
            { value: "custom", label: "Sur mesure", icon: "🛠️", desc: "Chaque joueur compose sa propre armée avec le même budget, sans limite de temps." },
            { value: "random", label: "Aléatoire", icon: "🎲", desc: "Les armées sont tirées au sort au lancement de la partie. Choisis juste en dessous si c'est la même pour tous ou une différente pour chacun." },
          ],
          info: "Tout le monde joue avec la même composition (équitable), sauf en sur mesure et en aléatoire avec une armée différente pour chacun.",
        },
        {
          id: "randomArmy", label: "🎲 Tirage des armées", type: "chips", default: "shared",
          options: [{ value: "shared", label: "La même pour tous" }, { value: "each", label: "Une différente pour chacun, secrète" }, { value: "eachOpen", label: "Une différente pour chacun, dévoilée" }],
          showIf: { armyPreset: "random" },
          info: "La même pour tous = une seule armée tirée au sort, jouée par tout le monde, donc équitable. Une différente pour chacun = chaque joueur a son propre tirage, qui peut être plus riche ou plus pauvre que celui des autres, donc la partie peut être déséquilibrée. Secrète = tu ne connais pas l'armée des adversaires. Dévoilée = tout le monde la voit dès le début.",
        },
        { id: "armyBudget", label: "Budget de l'armée sur mesure", type: "chips", default: 150, options: [110, 130, 150, 180], showIf: { armyPreset: "custom" }, info: "Chaque pièce coûte des points. Chaque joueur dépense le même budget pour composer sa propre armée avant le placement, sans limite de temps." },
        { id: "compReveal", label: "👀 Dévoiler les compositions à tous", type: "bool", default: false, showIf: { armyPreset: "custom" }, info: "Activé = chacun voit l'armée de ses adversaires une fois les compositions validées. Désactivé = la composition adverse reste secrète, il faut deviner." },
        { id: "specialPieces", label: "👻 Pièces spéciales", type: "bool", default: true, info: "Autorise les pièces spéciales dans les compositions (sur mesure et Légion) avec leurs pouvoirs. Fantôme, Cavalier, Assassin, Reflet, Chauve-souris, Golem, Gobelin Bombardier, Porte-Étendard, Sentinelle, Phénix, Messagère, Gladiateur, Escargot et Bouffon." },
        { id: "bombsHidden", label: "🥧 Les tartes restent cachées", type: "bool", default: true, info: "Activé = une tarte qui fait exploser un attaquant (ou qui est désamorcée) n'est jamais dévoilée aux joueurs qui n'étaient pas dans le combat. Désactivé = tout le monde voit ce que c'était." },
        { id: "eggRevive", label: "🥚 Œuf croqué, une pièce revient", type: "bool", default: false, info: "Activé = quand tu croques l'Œuf de Dragon d'un adversaire, ta dernière pièce éliminée revient dans ton camp, face cachée. Ça pousse à attaquer plutôt qu'à seulement défendre. Sans effet quand il n'y a pas d'œuf dans la partie." },
        { id: "survivorsRevealed", label: "👁️ Les survivants restent dévoilés", type: "bool", default: true, info: "Activé = après un combat, la pièce gagnante reste visible de tous. Désactivé = mode mémoire, tu dois te souvenir de ce que tu as vu." },
      ],
    },
    {
      category: "🏰 Les maisons",
      rules: [
        { id: "powers", label: "✨ Pouvoirs de maison", type: "bool", default: true, info: "Chaque maison a un pouvoir à usage limité, comme l'Échange, l'Œil d'aigle, le Sommeil ou la Ruée." },
        { id: "powerCharges", label: "Utilisations par partie", type: "chips", default: 1, options: [1, 2, 3], showIf: { powers: true }, info: "Combien de fois chaque joueur peut utiliser son pouvoir." },
      ],
    },
    {
      category: "⏱️ Rythme et fin de partie",
      rules: [
        { id: "turnTimer", label: "Temps par tour", type: "chips", default: 90, options: [{ value: 0, label: "Illimité" }, { value: 30, label: "30 s" }, { value: 60, label: "60 s" }, { value: 90, label: "90 s" }, { value: 180, label: "3 min" }], info: "Si le temps est écoulé, un coup raisonnable est joué à ta place." },
        { id: "duelTime", label: "⚔️ Durée d'affichage du dernier combat", type: "chips", default: 8, options: [{ value: 4, label: "4 s" }, { value: 8, label: "8 s" }, { value: 15, label: "15 s" }, { value: 0, label: "Jusqu'au prochain combat" }], info: "Combien de temps le cadre qui montre qui a attaqué qui reste à l'écran." },
        { id: "showLog", label: "📜 Afficher la chronique", type: "bool", default: false, info: "Affiche la liste des derniers événements sur le côté. Désactivé = écran plus clair, il faut suivre le plateau." },
        { id: "slowMode", label: "🐢 Mode lent", type: "bool", default: false, info: "Les pions glissent plus doucement et l'IA prend son temps, pratique pour suivre ce qu'il se passe." },
      ],
    },
  ];

  // Valeurs fixes, plus modifiables. Elles gardent les anciens réglages cohérents dans le moteur.
  const FIXED = {
    fog: false, fogRadius: 2, setupTimer: 0, eliminated: "vanish",
    blastRadius: "adjacent", bannerBoost: 1, sentinelRange: 1, phoenixLives: 1, messengerBonus: true, mirrorRelics: true,
  };

  function allRules() {
    const out = [];
    SCHEMA.forEach((c) => c.rules.forEach((r) => out.push(r)));
    return out;
  }

  function defaults() {
    const d = {};
    allRules().forEach((r) => { if (r.type !== "legend") d[r.id] = Array.isArray(r.default) ? r.default.slice() : r.default; });
    return d;
  }

  // Les valeurs valides d'un réglage.
  function allowedValues(rule) {
    if (!rule.options) return null;
    return rule.options.map((o) => (typeof o === "object" ? o.value : o));
  }

  // Valide et complète des réglages reçus (jamais d'exception).
  function normalize(input, playerCount) {
    const base = defaults();
    const src = input && typeof input === "object" ? input : {};
    allRules().forEach((r) => {
      if (r.type === "legend") return;
      let v = src[r.id];
      if (r.type === "terrainEditor") {
        base[r.id] = Array.isArray(v) ? v.filter((x) => typeof x === "string" && /^\d{1,2},\d{1,2},(lake|forest|marsh|hill|plain)$/.test(x)).slice(-300) : [];
        return;
      }
      if (v === undefined) return;
      if (r.type === "bool") base[r.id] = !!v;
      else {
        const ok = allowedValues(r);
        if (ok && ok.includes(v)) base[r.id] = v;
        else if (ok) {
          const num = Number(v);
          if (ok.includes(num)) base[r.id] = num;
        }
      }
    });
    // réglages retirés de l'écran, toujours les mêmes
    Object.assign(base, FIXED);
    if (typeof playerCount === "number") {
      if (playerCount !== 4) base.teams = false;
    }
    if (!base.specialPieces && (base.armyPreset === "loufoque" || base.armyPreset === "legion")) base.armyPreset = "standard";
    return base;
  }

  return { SCHEMA, allRules, defaults, normalize, allowedValues };
});
