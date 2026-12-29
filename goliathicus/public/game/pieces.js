// ============================================================
// GOLIATHICUS — Contenu : pièces, maisons, pouvoirs, armées
// Module UMD partagé client / serveur / IA.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.GoliathPieces = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  // rank 0 = Œuf (cible), "bomb" = Tarte piégée. mobile=false → ne bouge jamais.
  const PIECES = {
    oeuf: { id: "oeuf", name: "Œuf de Dragon", short: "Œuf", icon: "🥚", rank: 0, cost: 0, mobile: false, max: 1, desc: "Ta cible à protéger. Si un ennemi le croque, tu es éliminé." },
    tarte: { id: "tarte", name: "Tarte Piégée", short: "Tarte", icon: "🥧", rank: 99, cost: 3, mobile: false, bomb: true, max: 6, desc: "Immobile. Fait exploser tout ce qui l'attaque, sauf le Nain Démineur." },
    rat: { id: "rat", name: "Rat Espion", short: "Rat", icon: "🐀", rank: 1, cost: 4, mobile: true, max: 2, desc: "Le plus faible. Mais il terrasse le Roi, qu'il l'attaque ou qu'il se fasse attaquer par lui." },
    lutin: { id: "lutin", name: "Lutin Éclaireur", short: "Lutin", icon: "🧚", rank: 2, cost: 3, mobile: true, long: true, max: 8, desc: "Se déplace d'autant de cases libres qu'il veut en ligne droite, et peut attaquer au bout." },
    nain: { id: "nain", name: "Nain Démineur", short: "Nain", icon: "⛏️", rank: 3, cost: 4, mobile: true, miner: true, max: 6, desc: "Désamorce les tartes piégées sans dégâts." },
    garde: { id: "garde", name: "Garde Royal", short: "Garde", icon: "💂", rank: 4, cost: 4, mobile: true, max: 6, desc: "Le soldat de base, solide et fiable." },
    archere: { id: "archere", name: "Archère", short: "Archère", icon: "🏹", rank: 5, cost: 5, mobile: true, max: 5, desc: "Précise et rapide à frapper." },
    chevalier: { id: "chevalier", name: "Chevalier", short: "Chevalier", icon: "🛡️", rank: 6, cost: 6, mobile: true, max: 5, desc: "Armure lourde et lance au poing." },
    troll: { id: "troll", name: "Troll", short: "Troll", icon: "👹", rank: 7, cost: 8, mobile: true, max: 4, desc: "Énorme, brutal, difficile à arrêter." },
    sorcier: { id: "sorcier", name: "Sorcier", short: "Sorcier", icon: "🧙", rank: 8, cost: 10, mobile: true, max: 3, desc: "Ses sorts écrasent presque tout le monde." },
    dragon: { id: "dragon", name: "Dragon", short: "Dragon", icon: "🐲", rank: 9, cost: 14, mobile: true, max: 2, desc: "Seul le Roi le dépasse." },
    roi: { id: "roi", name: "Roi", short: "Roi", icon: "👑", rank: 10, cost: 18, mobile: true, max: 1, desc: "Le plus fort de tous. Seul le Rat Espion peut le terrasser, même quand c'est le Roi qui attaque." },
    fantome: { id: "fantome", name: "Fantôme", short: "Fantôme", icon: "👻", rank: 5, cost: 6, mobile: true, ghost: true, special: true, max: 3, desc: "Peut sauter par-dessus un obstacle (lac, ruine) juste devant lui." },
    cavalier: { id: "cavalier", name: "Cavalier Fougueux", short: "Cavalier", icon: "🐎", rank: 6, cost: 7, mobile: true, reach: 2, special: true, max: 3, desc: "Avance d'une ou deux cases en ligne droite et peut attaquer au bout. Aussi fort qu'un Chevalier." },
    assassin: { id: "assassin", name: "Assassin", short: "Assassin", icon: "🥷", rank: 1, cost: 8, mobile: true, assassin: true, special: true, max: 2, desc: "Très fragile quand on l'attaque. Quand c'est lui qui attaque, il élimine n'importe quelle pièce jusqu'au Dragon. Seul le Roi lui résiste." },
    reflet: { id: "reflet", name: "Reflet", short: "Reflet", icon: "🪞", rank: 4, cost: 6, mobile: true, mirror: true, special: true, max: 2, desc: "Quand on l'attaque, il renvoie le coup. Les deux pièces disparaissent, quelle que soit la force de l'attaquant. Aussi fort qu'un Garde quand il attaque." },
    chauvesouris: { id: "chauvesouris", name: "Chauve-souris Géante", short: "Chauve-souris", icon: "🦇", rank: 5, cost: 8, mobile: true, reach: 3, fly: true, special: true, max: 2, desc: "Vole jusqu'à trois cases en ligne droite, par-dessus les lacs et les ruines, et peut attaquer au bout. Aussi forte qu'une Archère." },
    golem: { id: "golem", name: "Golem de Pierre", short: "Golem", icon: "🗿", rank: 8, cost: 8, mobile: true, slow: true, special: true, max: 2, desc: "Presque aussi fort qu'un Sorcier mais très lent. Après chaque déplacement, il se repose pendant son prochain tour." },
    bombardier: { id: "bombardier", name: "Gobelin Bombardier", short: "Bombardier", icon: "💣", rank: 2, cost: 7, mobile: true, bomber: true, special: true, max: 2, desc: "Quand il attaque, il explose. Lui et sa cible disparaissent, et le souffle emporte aussi les pièces voisines, amies comme ennemies. Le Roi et l'Œuf de Dragon résistent." },
    etendard: { id: "etendard", name: "Porte-Étendard", short: "Étendard", icon: "🚩", rank: 3, cost: 7, mobile: true, banner: true, special: true, max: 2, desc: "Les pièces alliées juste à côté de lui gagnent de la force dans les combats. Ça ne change pas les règles spéciales comme les tartes, le Rat ou l'Assassin." },
    sentinelle: { id: "sentinelle", name: "Sentinelle", short: "Sentinelle", icon: "🦉", rank: 4, cost: 6, mobile: true, sentinel: true, special: true, max: 2, desc: "Toute pièce ennemie qui passe à côté d'elle est démasquée pour toujours, mais seulement pour ton camp. Les ennemis ne savent pas qui les a repérés." },
    phenix: { id: "phenix", name: "Phénix", short: "Phénix", icon: "🐦‍🔥", rank: 7, cost: 12, mobile: true, phoenix: true, special: true, max: 1, desc: "La première fois qu'il est éliminé, il renaît face cachée dans ton camp, endormi un tour." },
    gladiateur: { id: "gladiateur", name: "Gladiateur", short: "Gladiateur", icon: "🤺", rank: 3, cost: 7, mobile: true, grow: true, special: true, max: 2, desc: "Il commence faible, mais gagne un point de force à chaque combat gagné, jusqu'à trois points de plus. Laisse le grandir sur de petites proies, et ne le perds pas trop tôt." },
    escargot: { id: "escargot", name: "Escargot Visqueux", short: "Escargot", icon: "🐌", rank: 2, cost: 6, mobile: true, slime: true, special: true, max: 2, desc: "Chaque case qu'il quitte devient un marais pendant quelques tours de table. Une pièce qui s'y arrête s'endort. Il barre la route, mais ça gêne tout le monde." },
    bouffon: { id: "bouffon", name: "Bouffon du Roi", short: "Bouffon", icon: "🤡", rank: 2, cost: 5, mobile: true, jester: true, special: true, max: 2, desc: "Faible, mais sa blague est contagieuse. La pièce qui le bat éclate de rire et s'endort pendant deux de ses tours, bien en vue de tout le monde." },
    messagere: { id: "messagere", name: "Messagère", short: "Messagère", icon: "🕊️", rank: 2, cost: 6, mobile: true, messenger: true, special: true, max: 2, desc: "Quand elle se déplace sans combattre, tu rejoues tout de suite une seconde pièce. Une seule fois par tour." },
  };

  const ORDER = ["oeuf", "tarte", "rat", "lutin", "nain", "garde", "archere", "chevalier", "troll", "sorcier", "dragon", "roi", "fantome", "cavalier", "assassin", "reflet", "chauvesouris", "golem", "bombardier", "etendard", "sentinelle", "phenix", "messagere", "gladiateur", "escargot", "bouffon"];

  // Les quatre maisons. Chacune a un pouvoir à usage limité.
  const HOUSES = [
    {
      id: 0, name: "Maison du Lion", short: "Lion", icon: "🦁", color: "#d6453d", dark: "#8f2623", light: "#ffd9d4",
      power: { id: "theatre", name: "Échange", icon: "🔄", targets: "ownPair", desc: "Échange la place de deux de tes pièces, sans que personne sache lesquelles sont importantes." },
    },
    {
      id: 1, name: "Maison de l'Aigle", short: "Aigle", icon: "🦅", color: "#2f78d1", dark: "#17467f", light: "#d6e8ff",
      power: { id: "longuevue", name: "Œil d'aigle", icon: "🔭", targets: "enemy", desc: "Découvre en secret le rang d'une pièce ennemie. Toi seul le sais." },
    },
    {
      id: 2, name: "Maison du Serpent", short: "Serpent", icon: "🐍", color: "#3a9d53", dark: "#1d6330", light: "#d8f5de",
      power: { id: "sieste", name: "Sommeil", icon: "😴", targets: "enemy", desc: "Endort une pièce ennemie, qui ne peut plus bouger pendant 2 de ses tours." },
    },
    {
      id: 3, name: "Maison du Soleil", short: "Soleil", icon: "☀️", color: "#e0a417", dark: "#946a05", light: "#fff0bd",
      power: { id: "ruee", name: "Ruée", icon: "⚡", targets: "none", desc: "Tu joues deux déplacements d'affilée ce tour-ci." },
    },
  ];

  // Compositions d'armées. size = nombre de cases du camp (24 normal, 12 express, 40 grand).
  const ARMIES = {
    24: {
      standard: { name: "Équilibrée", icon: "⚖️", desc: "La recette classique, pour bien démarrer.", counts: { oeuf: 1, tarte: 3, roi: 1, dragon: 1, sorcier: 1, troll: 2, chevalier: 3, archere: 2, garde: 2, nain: 3, lutin: 4, rat: 1 } },
      offensive: { name: "Offensive", icon: "⚔️", desc: "Peu de pièges, beaucoup de gros bras.", counts: { oeuf: 1, tarte: 1, roi: 1, dragon: 1, sorcier: 2, troll: 3, chevalier: 3, archere: 3, garde: 2, nain: 2, lutin: 4, rat: 1 } },
      trap: { name: "Piégeuse", icon: "🥧", desc: "Des tartes partout et des nains pour les désamorcer.", counts: { oeuf: 1, tarte: 5, roi: 1, dragon: 1, sorcier: 1, troll: 2, chevalier: 2, archere: 2, garde: 2, nain: 4, lutin: 2, rat: 1 } },
      fast: { name: "Rapide", icon: "🧚", desc: "Beaucoup de lutins pour explorer vite.", counts: { oeuf: 1, tarte: 2, roi: 1, dragon: 1, sorcier: 1, troll: 2, chevalier: 2, archere: 2, garde: 2, nain: 2, lutin: 7, rat: 1 } },
      loufoque: { name: "Fantômes", icon: "👻", desc: "Avec trois fantômes (pièces spéciales).", special: true, counts: { oeuf: 1, tarte: 2, roi: 1, dragon: 1, sorcier: 1, troll: 2, chevalier: 2, archere: 2, garde: 2, nain: 3, lutin: 3, rat: 1, fantome: 3 } },
    },
    12: {
      standard: { name: "Équilibrée", icon: "⚖️", desc: "Une petite armée complète.", counts: { oeuf: 1, tarte: 1, roi: 1, dragon: 1, troll: 1, chevalier: 1, archere: 1, garde: 1, nain: 1, lutin: 2, rat: 1 } },
      offensive: { name: "Offensive", icon: "⚔️", desc: "Pas de piège, que de la bagarre.", counts: { oeuf: 1, roi: 1, dragon: 1, sorcier: 1, troll: 1, chevalier: 2, archere: 1, garde: 1, nain: 1, lutin: 2 } },
      trap: { name: "Piégeuse", icon: "🥧", desc: "Deux tartes et des nains.", counts: { oeuf: 1, tarte: 2, roi: 1, dragon: 1, troll: 1, chevalier: 1, garde: 1, nain: 2, lutin: 1, rat: 1 } },
      fast: { name: "Rapide", icon: "🧚", desc: "Quatre lutins, ça va vite.", counts: { oeuf: 1, tarte: 1, roi: 1, dragon: 1, troll: 1, chevalier: 1, garde: 1, nain: 1, lutin: 4 } },
      loufoque: { name: "Fantômes", icon: "👻", desc: "Avec deux fantômes (pièces spéciales).", special: true, counts: { oeuf: 1, tarte: 1, roi: 1, dragon: 1, troll: 1, chevalier: 1, garde: 1, nain: 1, lutin: 2, rat: 1, fantome: 1 } },
    },
  };

  // Légion des merveilles. Un noyau classique identique pour tous, et chacun choisit ses pièces spéciales pour les places libres.
  const LEGION = {
    24: { core: { tarte: 2, roi: 1, dragon: 1, sorcier: 1, troll: 2, chevalier: 2, archere: 1, garde: 2, nain: 2, lutin: 2, rat: 1 }, fallback: { golem: 1, cavalier: 1, assassin: 1, reflet: 1, chauvesouris: 1, fantome: 1 } },
    12: { core: { tarte: 1, roi: 1, dragon: 1, troll: 1, chevalier: 1, nain: 1, lutin: 1, rat: 1 }, fallback: { cavalier: 1, assassin: 1, golem: 1 } },
  };
  const LEGION_PRESETS = {
    24: {
      aerienne: { name: "Aérienne", icon: "🦇", desc: "Des chauves-souris et des cavaliers pour frapper vite.", counts: { chauvesouris: 2, cavalier: 3, fantome: 1 } },
      ombre: { name: "Ombre", icon: "🥷", desc: "Des assassins et des reflets, pour piéger les gros bras.", counts: { assassin: 2, reflet: 2, fantome: 2 } },
      rempart: { name: "Rempart", icon: "🗿", desc: "Des golems et des reflets, lent mais solide.", counts: { golem: 2, reflet: 2, cavalier: 2 } },
      mixte: { name: "Mixte", icon: "🌟", desc: "Un peu de tout.", counts: { golem: 1, cavalier: 1, assassin: 1, reflet: 1, chauvesouris: 1, fantome: 1 } },
      mystique: { name: "Mystique", icon: "🐦‍🔥", desc: "Un Phénix, une Sentinelle et un Porte-Étendard pour une armée qui voit et qui renaît.", counts: { phenix: 1, sentinelle: 2, etendard: 2, messagere: 1 } },
      chaos: { name: "Chaos", icon: "💣", desc: "Des Bombardiers et des Messagères, pour tout faire sauter et jouer deux fois.", counts: { bombardier: 2, messagere: 2, cavalier: 1, assassin: 1 } },
      arene: { name: "Arène", icon: "🤺", desc: "Des Gladiateurs qui grandissent, des Escargots qui barrent la route et des Bouffons qui endorment leurs vainqueurs.", counts: { gladiateur: 2, escargot: 2, bouffon: 2 } },
    },
    12: {
      aerienne: { name: "Aérienne", icon: "🦇", desc: "Vitesse et vol.", counts: { chauvesouris: 1, cavalier: 2 } },
      ombre: { name: "Ombre", icon: "🥷", desc: "Un assassin et un reflet.", counts: { assassin: 1, reflet: 1, fantome: 1 } },
      mixte: { name: "Mixte", icon: "🌟", desc: "Un peu de tout.", counts: { cavalier: 1, assassin: 1, golem: 1 } },
      mystique: { name: "Mystique", icon: "🐦‍🔥", desc: "Phénix et Sentinelle.", counts: { phenix: 1, sentinelle: 1, etendard: 1 } },
      chaos: { name: "Chaos", icon: "💣", desc: "Bombardier et Messagère.", counts: { bombardier: 1, messagere: 1, cavalier: 1 } },
      arene: { name: "Arène", icon: "🤺", desc: "Gladiateur, Escargot et Bouffon.", counts: { gladiateur: 1, escargot: 1, bouffon: 1 } },
    },
  };
  function legionSlots(size) { const L = LEGION[size] || LEGION[24]; return size - 1 - countsTotal(L.core); }

  const CHAOS_EVENTS = {
    boue: { name: "Marée de boue", icon: "🟤", text: "Une marée de boue envahit le centre du royaume. Trois cases deviennent des marais." },
    melange: { name: "Mélange royal", icon: "🌀", text: "Un tourbillon échange la place de deux pièces mobiles !" },
    tarte: { name: "Pluie de tartes", icon: "🥧", text: "Une tarte géante s'écrase au centre et bloque définitivement la case." },
    fete: { name: "Fête au village", icon: "🎉", text: "Tout le monde a bien mangé, chaque maison regagne une charge de pouvoir." },
    pont: { name: "Pont miraculeux", icon: "🌉", text: "Un lac s'assèche, une nouvelle case est praticable." },
    sieste: { name: "Sieste générale", icon: "😴", text: "Une chaleur étrange s'abat sur le royaume. La pièce la plus avancée de chaque joueur s'endort pour deux tours." },
    escargots: { name: "Procession d'escargots", icon: "🐌", text: "Une horde d'escargots traverse le centre et laisse du marais derrière elle, pour quelques tours." },
    oubli: { name: "Cloche de l'oubli", icon: "🔔", text: "Une cloche étrange sonne et tout le monde oublie qui est qui. Toutes les pièces redeviennent cachées." },
    brouillard: { name: "Brouillard soudain", icon: "🌫️", text: "Un brouillard épais tombe pendant un tour de table complet. Visibilité réduite à 1 case." },
  };

  function armySizeFor(boardSize) { return boardSize === "express" ? 12 : boardSize === "grand" ? 40 : 24; }

  // Budget d'une armée sur mesure. Sur le grand plateau, il grandit avec le nombre de pièces.
  function budgetFor(settings, size) {
    const b = Number(settings.armyBudget) || 150;
    return size > 24 ? Math.round(b * size / 24) : b;
  }

  // Agrandit une composition pour remplir un camp plus grand. L'œuf et le roi restent uniques,
  // les autres pièces gardent leurs proportions sans dépasser leur maximum.
  function scaleCounts(counts, total) {
    const keep = { oeuf: counts.oeuf || 0, roi: counts.roi || 0 };
    const rest = Object.keys(counts).filter((k) => PIECES[k] && k !== "oeuf" && k !== "roi");
    const base = rest.reduce((s, k) => s + counts[k], 0);
    const target = total - keep.oeuf - keep.roi;
    const out = {};
    const rem = [];
    let sum = 0;
    rest.forEach((k) => {
      const exact = counts[k] * target / base;
      const n = Math.min(PIECES[k].max, Math.floor(exact));
      out[k] = n; sum += n; rem.push([k, exact - n]);
    });
    rem.sort((a, b) => b[1] - a[1]);
    for (let i = 0; sum < target && i < rem.length * 3; i++) {
      const k = rem[i % rem.length][0];
      if (out[k] < PIECES[k].max) { out[k]++; sum++; }
    }
    ["garde", "chevalier", "archere", "nain", "lutin"].forEach((k) => {
      while (sum < target && (out[k] || 0) < PIECES[k].max) { out[k] = (out[k] || 0) + 1; sum++; }
    });
    if (keep.oeuf) out.oeuf = keep.oeuf;
    if (keep.roi) out.roi = keep.roi;
    return out;
  }
  function growMax(counts, f) {
    const o = {};
    Object.keys(counts).forEach((k) => { o[k] = Math.min(PIECES[k].max, Math.ceil(counts[k] * f)); });
    return o;
  }
  // Grand plateau (40 cases par camp), déduit des armées de 24.
  (function buildBig() {
    ARMIES[40] = {};
    Object.keys(ARMIES[24]).forEach((id) => {
      const a = ARMIES[24][id];
      ARMIES[40][id] = Object.assign({}, a, { desc: a.desc + " Version grand plateau.", counts: scaleCounts(a.counts, 40) });
    });
    const L = LEGION[24];
    LEGION[40] = { core: scaleCounts(Object.assign({ oeuf: 0 }, L.core), 27), fallback: growMax(L.fallback, 2) };
    LEGION_PRESETS[40] = {};
    Object.keys(LEGION_PRESETS[24]).forEach((id) => {
      const a = LEGION_PRESETS[24][id];
      LEGION_PRESETS[40][id] = Object.assign({}, a, { counts: growMax(a.counts, 2) });
    });
  })();

  function cloneCounts(c) { return Object.assign({}, c); }

  function countsCost(counts) {
    let t = 0;
    Object.keys(counts).forEach((k) => { if (PIECES[k]) t += (PIECES[k].cost || 0) * counts[k]; });
    return t;
  }
  function countsTotal(counts) {
    return Object.keys(counts).reduce((s, k) => s + (PIECES[k] ? counts[k] : 0), 0);
  }

  // Retourne la composition finale d'une armée (objet type → quantité).
  function resolveArmy(settings) {
    const size = armySizeFor(settings.boardSize);
    let counts;
    const presets = ARMIES[size];
    if (settings.armyPreset === "legion" && settings.specialPieces) {
      const L = LEGION[size] || LEGION[24];
      return finalizeCounts(Object.assign({ oeuf: 1 }, L.core, L.fallback), settings);
    }
    {
      let p = presets[settings.armyPreset] || presets.standard;
      if (p.special && !settings.specialPieces) p = presets.standard;
      counts = cloneCounts(p.counts);
    }
    return finalizeCounts(counts, settings);
  }

  // Armée tirée au sort. "per" est le nombre de points par place, plus il est haut plus l'armée est riche.
  // Le Roi est toujours là, l'Œuf est ajouté ensuite par finalizeCounts. Les pièces spéciales pèsent un peu moins.
  function randomCounts(settings, rng, per) {
    const size = armySizeFor(settings.boardSize);
    const room = size - 1;
    const pool = ORDER.filter((id) => id !== "oeuf" && id !== "roi" && (!PIECES[id].special || settings.specialPieces));
    const cap = (id) => (id === "tarte" ? Math.min(PIECES.tarte.max, Math.max(1, Math.round(room / 6))) : PIECES[id].max);
    const out = { roi: 1 };
    let n = 1, cost = PIECES.roi.cost;
    const target = Math.round(room * per);
    while (n < room) {
      const avg = (target - cost) / (room - n);
      const cands = pool.filter((id) => (out[id] || 0) < cap(id));
      if (!cands.length) { out.garde = (out.garde || 0) + 1; n++; cost += PIECES.garde.cost; continue; }
      const w = cands.map((id) => (Math.exp(-Math.pow(PIECES[id].cost - avg, 2) / 20) + 0.03) * (PIECES[id].special ? 0.6 : 1));
      let r = rng() * w.reduce((a, b) => a + b, 0), pick = cands[cands.length - 1];
      for (let i = 0; i < cands.length; i++) { r -= w[i]; if (r <= 0) { pick = cands[i]; break; } }
      out[pick] = (out[pick] || 0) + 1; n++; cost += PIECES[pick].cost;
    }
    return out;
  }
  // kind "shared" ou "each". En commun l'écart de richesse reste faible, chacun pour soi il peut être net.
  function drawRandomArmy(settings, rng, kind) {
    const per = kind === "each" ? 4.3 + rng() * 2.6 : 4.9 + rng() * 1.4;
    const counts = randomCounts(settings, rng, per);
    counts.oeuf = 1;
    return finalizeCounts(counts, settings);
  }

  // Adapte une composition au mode de jeu (pas d'œuf en chasse au roi).
  function finalizeCounts(counts, settings) {
    counts = cloneCounts(counts);
    if (settings.mode === "kinghunt") {
      // Pas d'œuf : le roi est la cible. On le remplace par un garde.
      if (counts.oeuf) { counts.garde = (counts.garde || 0) + counts.oeuf; delete counts.oeuf; }
      if (!counts.roi) counts.roi = 1;
    } else if ((settings.mode === "conquest" && !settings.conquestEgg) || settings.mode === "bounty") {
      // pas d'œuf en conquête : la place devient un garde
      if (counts.oeuf) { counts.garde = (counts.garde || 0) + counts.oeuf; delete counts.oeuf; }
    } else if (!counts.oeuf) {
      counts.oeuf = 1;
    }
    Object.keys(counts).forEach((k) => { if (!counts[k]) delete counts[k]; });
    return counts;
  }

  // Nettoie une armée personnalisée (valide en toute circonstance).
  function sanitizeCustom(input, settings, size) {
    if (settings.armyPreset === "legion" && settings.specialPieces) {
      const L = LEGION[size] || LEGION[24];
      const res = Object.assign({}, L.core);
      let left = legionSlots(size);
      ORDER.forEach((id) => {
        const pc = PIECES[id];
        if (!pc.special) return;
        let n = Math.max(0, Math.min(pc.max, Math.floor(Number(input && input[id]) || 0)));
        n = Math.min(n, left);
        if (n > 0) { res[id] = n; left -= n; }
      });
      if (left > 0) res.garde = (res.garde || 0) + left;
      res.oeuf = 1;
      return res;
    }
    const out = {};
    let total = 0;
    ORDER.forEach((id) => {
      const p = PIECES[id];
      if (id === "oeuf") return;
      if (p.special && !settings.specialPieces) return;
      let n = Math.max(0, Math.floor(Number(input && input[id]) || 0));
      n = Math.min(n, p.max);
      if (id === "roi") n = 1;
      out[id] = n;
    });
    // l'œuf prend une place (sauf chasse au roi, géré après)
    const room = size - 1;
    // réduit les surplus en partant des moins chers
    const budget = budgetFor(settings, size);
    const trim = ORDER.slice().reverse();
    const over = () => countsTotal(out) > room || countsCost(out) > budget;
    let guard = 0;
    while (over() && guard++ < 500) {
      const id = trim.find((t) => t !== "roi" && t !== "oeuf" && out[t] > 0 && (PIECES[t].cost === 0 ? false : true));
      // enlève d'abord ce qui coûte le moins quand c'est le nombre qui pèche, sinon le plus cher
      let pick = null;
      if (countsTotal(out) > room) {
        pick = ORDER.filter((t) => out[t] > 0 && t !== "roi").sort((a, b) => PIECES[a].cost - PIECES[b].cost)[0];
      } else {
        pick = ORDER.filter((t) => out[t] > 0 && t !== "roi").sort((a, b) => PIECES[b].cost - PIECES[a].cost)[0];
      }
      if (!pick) pick = id;
      if (!pick) break;
      out[pick]--;
    }
    // complète avec des gardes si l'armée est trop petite (au moins 8 pièces)
    while (countsTotal(out) + 1 < Math.min(size, 8)) out.garde = (out.garde || 0) + 1;
    out.oeuf = 1;
    return out;
  }

  function bountyValue(type) { const d = PIECES[type]; return d ? Math.max(1, d.cost + (d.mobile ? 1 : 0)) : 0; }
  return { bountyValue, PIECES, ORDER, HOUSES, ARMIES, LEGION, LEGION_PRESETS, legionSlots, CHAOS_EVENTS, armySizeFor, budgetFor, countsCost, countsTotal, resolveArmy, finalizeCounts, sanitizeCustom, drawRandomArmy };
});
