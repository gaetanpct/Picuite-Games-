// ============================================================
// VERTIGOGO — Bibliothèque des objets du parcours (partagée client, serveur et tests)
// Chaque objet est un vrai modèle 3D. Ses boîtes de collision viennent de sa géométrie (voxels calculés hors ligne,
// fichier vgshapes.js) et suivent exactement sa pose, debout, couché, retourné, dressé ou penché.
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(require("./vgshapes.js"), require("./vgbazar.js")); else root.VgPieces = factory(root.VgShapes, root.VgBazar); })(typeof self !== "undefined" ? self : this, function (SH, BZ) {
  // univers, de bas en haut
  // 0 rue, 1 forêt, 2 chantier, 3 maison, 4 usine, 5 bonbons, 6 montagne, 7 ciel, 8 espace
  // poses possibles
  //  u debout, b retourné, s couché sur le flanc, n dressé à la verticale, f posé à plat sur sa face la plus large
  //  t penché dans le sens de la longueur (planche en pente), T couché sur le flanc puis penché, o posé à plat avec un angle quelconque
  //  tags  plat plateforme, beam poutre, peg poteau, tall à escalader, rest grand repos, big gros objet, flat dessus plat, bridge passerelle
  const L = [
    // ---- la rue ----
    { id: "sedan", m: "m_sedan", L: 4.4, u: [0], p: "ubsn", tag: "plat" },
    { id: "sport", m: "m_sports-sedan", L: 4.4, u: [0], p: "ubs", tag: "plat" },
    { id: "hatch", m: "m_hatchback", L: 4.2, u: [0], p: "ubsn", tag: "plat" },
    { id: "police", m: "m_police-car", L: 4.6, u: [0], p: "ubs", tag: "plat" },
    { id: "taxi", m: "m_taxi", L: 4.6, u: [0], p: "ubsn", tag: "plat" },
    { id: "suv", m: "m_suv", L: 4.7, u: [0], p: "ubsn", tag: "plat" },
    { id: "pickup", m: "m_truck", L: 5, u: [0, 2], p: "ubs", tag: "plat" },
    { id: "van", m: "m_van", L: 5.2, u: [0], p: "ubsn", tag: "plat tall" },
    { id: "ambu", m: "m_ambulance", L: 6, u: [0], p: "ubs", tag: "plat tall big" },
    { id: "delivery", m: "m_delivery-truck", L: 6.6, u: [0, 2], p: "ubs", tag: "plat tall big" },
    { id: "fire", m: "m_firetruck", L: 7.2, u: [0], p: "ubs", tag: "plat tall big" },
    { id: "garbage", m: "m_garbage-truck", L: 7, u: [0, 2], p: "ub", tag: "plat tall big" },
    { id: "jeep_r", m: "r_vehicle-truck-red", L: 4.8, u: [0], p: "ubs", tag: "plat" },
    { id: "jeep_y", m: "r_vehicle-truck-yellow", L: 4.8, u: [0, 1], p: "ubs", tag: "plat" },
    { id: "jeep_g", m: "r_vehicle-truck-green", L: 4.8, u: [0, 1], p: "ubs", tag: "plat" },
    { id: "bld_a", m: "c_building-small-a", L: 6.4, u: [0], p: "ub", tag: "rest big" },
    { id: "bld_b", m: "c_building-small-b", L: 8, u: [0], p: "usb", tag: "tall big" },
    { id: "bld_d", m: "c_building-small-d", L: 6.4, u: [0], p: "ubs", tag: "rest big" },
    { id: "garage", m: "c_building-garage", L: 6, u: [0], p: "ub", tag: "plat rest" },
    { id: "dumpster", m: "dumpster", L: 2.8, u: [0], p: "ubs", tag: "plat" },
    { id: "house3", m: "m_house-3", L: 9, u: [0, 3], p: "bs", tag: "big rest" },
    { id: "house5", m: "m_house-5", L: 9, u: [0, 3], p: "bs", tag: "big rest" },
    { id: "house7", m: "m_house-7", L: 7, u: [0, 3], p: "ubs", tag: "big plat" },
    { id: "house18", m: "m_house-18", L: 7, u: [0, 3], p: "bs", tag: "big" },
    // ---- la forêt ----
    { id: "pine", m: "m_tree-big", L: 9, u: [1, 6], p: "s", tag: "beam" },
    { id: "pine2", m: "m_tree-small", L: 7, u: [1, 6], p: "s", tag: "beam" },
    { id: "palm", m: "m_palm-long", L: 8, u: [1, 7], p: "us", tag: "beam tall" },
    { id: "palm2", m: "m_palm-detailed-long", L: 8, u: [1], p: "us", tag: "beam tall" },
    { id: "bushy", m: "trees_A_large", L: 6, u: [1], p: "u", tag: "plat rest" },
    { id: "bushy2", m: "trees_B_large", L: 6, u: [1], p: "u", tag: "plat" },
    { id: "deadtree", m: "tree_dead_large", L: 8, u: [1, 6], p: "s", tag: "beam" },
    { id: "deadtree2", m: "tree_dead_medium", L: 7, u: [1], p: "s", tag: "beam" },
    { id: "btree", m: "b_tree", L: 7, u: [1], p: "s", tag: "beam" },
    { id: "lumber", m: "resource_lumber", L: 4, u: [1, 2], p: "uo", tag: "plat flat" },
    { id: "rockf", m: "m_formation-rock", L: 6, u: [1, 6], p: "u", tag: "tall plat" },
    { id: "rockfl", m: "m_formation-large-rock", L: 7.5, u: [1, 6], p: "u", tag: "tall big" },
    { id: "stone", m: "m_formation-stone", L: 6, u: [6], p: "u", tag: "tall plat" },
    { id: "stonel", m: "m_formation-large-stone", L: 7.5, u: [6], p: "u", tag: "tall big" },
    { id: "rocke", m: "rock_single_E", L: 3.2, u: [1, 6], p: "u", tag: "plat" },
    { id: "rockc", m: "rock_single_C", L: 2.8, u: [1, 6], p: "u", tag: "plat" },
    { id: "hill", m: "hill_single_A", L: 6.5, u: [1, 6], p: "u", tag: "rest plat" },
    { id: "tent", m: "tent", L: 3.4, u: [1, 6], p: "u", tag: "plat" },
    { id: "wagon", m: "wheelbarrow", L: 3.2, u: [1, 2], p: "ub", tag: "plat" },
    { id: "pumpkin", m: "pumpkin_orange", L: 3, u: [1, 5], p: "u", tag: "plat" },
    // ---- le chantier ----
    { id: "frame", m: "s_structure_tall", L: 6, u: [2, 4], p: "ub", tag: "tall big" },
    { id: "frame_low", m: "s_structure_low", L: 5.5, u: [2, 4], p: "ub", tag: "plat rest" },
    { id: "drill", m: "s_drill_structure", L: 6, u: [2, 4], p: "u", tag: "tall big" },
    { id: "pallet", m: "Pallet_Large", L: 4.2, u: [2], p: "uo", tag: "plat flat rest", k: "crumble" },
    { id: "spallet", m: "pallet", L: 2.6, u: [2, 3], p: "uo", tag: "plat flat", k: "crumble" },
    { id: "crate", m: "crate_A_big", L: 2.1, u: [2, 7], p: "u", tag: "plat" },
    { id: "crate_long", m: "crate_long_A", L: 3.6, u: [2], p: "usto", tag: "plat flat" },
    { id: "girder", m: "Primitive_Beam", L: 6.4, u: [2, 4], p: "uto", tag: "beam flat" },
    { id: "pillar", m: "Pillar_B", L: 6, u: [2, 6], p: "unsT", tag: "peg beam" },
    { id: "column", m: "Pillar_A", L: 5.5, u: [2], p: "us", tag: "peg beam" },
    { id: "barrelb", m: "Barrel_A", L: 1.8, u: [2, 7], p: "us", tag: "plat" },
    { id: "boxa", m: "Box_A", L: 1.8, u: [2], p: "u", tag: "plat" },
    { id: "scaffold", m: "building_scaffolding", L: 9, u: [2], p: "u", tag: "big tall" },
    { id: "tractor", m: "m_tractor", L: 4.6, u: [2, 1], p: "ubs", tag: "plat" },
    { id: "cargo", m: "s_cargo_A", L: 2.6, u: [2, 4], p: "usb", tag: "plat" },
    { id: "cargo2", m: "s_cargo_A_stacked", L: 3.6, u: [2, 4], p: "usb", tag: "plat tall" },
    { id: "ladder", m: "ladder", L: 5, u: [2], p: "f", tag: "beam" },
    // ---- la maison ----
    { id: "couch", m: "couch", L: 4.6, u: [3], p: "ubsn", tag: "plat" },
    { id: "armchair", m: "armchair", L: 2.8, u: [3], p: "ub", tag: "plat" },
    { id: "bed", m: "bed_double_A", L: 4.4, u: [3], p: "u", tag: "plat", k: "spring" },
    { id: "bed1", m: "bed_single_A", L: 4, u: [3], p: "u", tag: "plat", k: "spring" },
    { id: "table", m: "table_medium", L: 3.4, u: [3], p: "ub", tag: "plat flat" },
    { id: "table_long", m: "table_medium_long", L: 4.8, u: [3], p: "ubT", tag: "plat flat rest" },
    { id: "table_round", m: "table_round_A", L: 4.6, u: [3], p: "u", tag: "plat rest" },
    { id: "shelf", m: "shelf_A_big", L: 4.4, u: [3], p: "uso", tag: "beam flat" },
    { id: "cabinet", m: "cabinet_medium", L: 3.2, u: [3], p: "ubsn", tag: "plat tall" },
    { id: "kcab", m: "kitchencabinet", L: 3.2, u: [3], p: "ubs", tag: "tall plat" },
    { id: "fridge", m: "fridge_A", L: 3.6, u: [3], p: "usb", tag: "tall plat" },
    { id: "oven", m: "oven", L: 3.2, u: [3], p: "ub", tag: "tall plat" },
    { id: "stove", m: "stove_multi", L: 3.2, u: [3], p: "u", tag: "plat" },
    { id: "ktable", m: "kitchentable_A_large", L: 4.6, u: [3], p: "ub", tag: "plat flat" },
    { id: "chair", m: "chair_A", L: 2.4, u: [3], p: "ubs", tag: "peg" },
    { id: "lamp", m: "lamp_standing", L: 4.2, u: [3], p: "u", tag: "peg" },
    { id: "books", m: "book_set", L: 3.2, u: [3], p: "us", tag: "plat" },
    { id: "pillow", m: "pillow_A", L: 3, u: [3], p: "u", tag: "plat", k: "spring" },
    { id: "potatoes", m: "crate_potatoes", L: 3.2, u: [3], p: "u", tag: "plat" },
    { id: "potl", m: "pot_large", L: 3.4, u: [3], p: "ub", tag: "plat" },
    { id: "board", m: "cuttingboard", L: 3.6, u: [3, 5], p: "uto", tag: "plat flat" },
    // ---- l'usine ----
    { id: "tanks", m: "s_containers_A", L: 5, u: [4], p: "u", tag: "plat rest" },
    { id: "tanks2", m: "s_containers_C", L: 5, u: [4], p: "u", tag: "plat rest" },
    { id: "cargob", m: "s_cargo_B", L: 2.6, u: [4, 8], p: "us", tag: "plat" },
    { id: "depot", m: "s_cargodepot_A", L: 6, u: [4], p: "u", tag: "big plat" },
    { id: "depot2", m: "s_cargodepot_C", L: 6, u: [4], p: "u", tag: "big plat" },
    { id: "pipe", m: "s_tunnel_straight_A", L: 7, u: [4], p: "unt", tag: "beam" },
    { id: "pipe_d", m: "s_tunnel_diagonal_long_A", L: 7.5, u: [4], p: "u", tag: "beam" },
    { id: "turbine", m: "s_windturbine_tall", L: 9, u: [4], p: "s", tag: "beam" },
    { id: "solar", m: "s_solarpanel", L: 3.6, u: [4, 8], p: "ut", tag: "plat flat" },
    { id: "roofsolar", m: "s_roofmodule_solarpanels", L: 4.6, u: [4, 8], p: "u", tag: "plat" },
    { id: "module", m: "s_basemodule_A", L: 6, u: [4, 8], p: "u", tag: "big rest" },
    { id: "garage2", m: "s_basemodule_garage", L: 6, u: [4, 8], p: "u", tag: "big plat" },
    { id: "pad", m: "s_landingpad_small", L: 5, u: [4, 8], p: "uo", tag: "plat flat rest" },
    { id: "padl", m: "s_landingpad_large", L: 7, u: [4, 8], p: "u", tag: "rest flat" },
    { id: "rover", m: "s_spacetruck", L: 4.2, u: [4, 8], p: "ubs", tag: "plat" },
    { id: "trailer", m: "s_spacetruck_trailer", L: 4.4, u: [4], p: "ub", tag: "plat flat" },
    // ---- le pays des bonbons ----
    { id: "donut", m: "m_donut-sprinkles", L: 5.2, u: [5], p: "u", tag: "plat" },
    { id: "burger", m: "m_burger", L: 4.2, u: [5], p: "u", tag: "plat tall" },
    { id: "cake", m: "m_cake-birthday", L: 5.4, u: [5], p: "u", tag: "plat rest", k: "ice" },
    { id: "pizza", m: "m_pizza", L: 6, u: [5], p: "uto", tag: "plat flat rest" },
    { id: "cheese", m: "m_cheese", L: 5, u: [5], p: "us", tag: "plat" },
    { id: "waffle", m: "m_waffle", L: 4, u: [5], p: "uto", tag: "plat flat", k: "crumble" },
    { id: "pancakes", m: "m_pancakes", L: 4.2, u: [5], p: "u", tag: "plat" },
    { id: "cupcake", m: "m_cupcake", L: 2.8, u: [5], p: "u", tag: "plat", k: "spring" },
    { id: "lolly", m: "m_lollypop", L: 5, u: [5], p: "f", tag: "plat" },
    { id: "popsicle", m: "m_popsicle", L: 5, u: [5], p: "f", tag: "beam" },
    { id: "candy", m: "m_candy-bar", L: 5, u: [5], p: "uto", tag: "beam flat" },
    { id: "soda", m: "m_soda-can", L: 3.4, u: [5], p: "uns", tag: "peg beam" },
    { id: "mug", m: "m_mug-1", L: 3.4, u: [5], p: "b", tag: "plat" },
    { id: "cup", m: "m_cup", L: 3, u: [5], p: "b", tag: "plat" },
    { id: "plate", m: "m_plate", L: 5, u: [5], p: "uto", tag: "plat flat rest", k: "ice" },
    { id: "pan", m: "m_frying-pan", L: 6, u: [5], p: "u", tag: "plat" },
    { id: "bottle", m: "m_bottle", L: 4, u: [5, 7], p: "us", tag: "peg beam" },
    { id: "sundae", m: "m_sundae", L: 4, u: [5], p: "u", tag: "peg" },
    { id: "croissant", m: "m_croissant", L: 4, u: [5], p: "u", tag: "plat", k: "crumble" },
    { id: "melon", m: "m_watermelon", L: 3.4, u: [5], p: "u", tag: "plat" },
    { id: "bump", m: "r_track-bump", L: 4.4, u: [5, 7], p: "u", tag: "plat", k: "spring" },
    // ---- la montagne ----
    { id: "cliff", m: "s_terrain_tall", L: 5, u: [], p: "u", tag: "tall rest" },
    { id: "rocks", m: "s_rocks_A", L: 5.5, u: [6, 8], p: "u", tag: "plat rest" },
    { id: "rockb", m: "s_rock_A", L: 3, u: [6, 8], p: "u", tag: "plat" },
    { id: "colb", m: "b_column", L: 4.4, u: [6], p: "uns", tag: "peg beam" },
    { id: "colbd", m: "b_column-damaged", L: 3.6, u: [6], p: "u", tag: "peg" },
    { id: "statue", m: "b_statue", L: 4.4, u: [6], p: "u", tag: "peg" },
    { id: "stairs", m: "b_stairs", L: 4, u: [6], p: "u", tag: "plat" },
    { id: "mine", m: "building_mine_red", L: 8, u: [6], p: "u", tag: "big" },
    // ---- le ciel ----
    { id: "isle", m: "f_platform-large-grass", L: 7, u: [7], p: "uo", tag: "rest flat" },
    { id: "isle_s", m: "f_platform", L: 4.4, u: [7], p: "uo", tag: "plat flat" },
    { id: "cloud", m: "f_cloud", L: 4.2, u: [7], p: "u", tag: "plat", k: "spring" },
    { id: "ship", m: "m_ship-dark", L: 13, u: [7], p: "u", tag: "big" },
    { id: "wreck", m: "m_ship-wreck", L: 13, u: [7], p: "u", tag: "big" },
    { id: "boat", m: "m_boat-large", L: 6.2, u: [7], p: "ub", tag: "plat" },
    { id: "cannon", m: "m_cannon-large", L: 3.4, u: [7], p: "u", tag: "plat" },
    { id: "barrel", m: "m_barrel", L: 2.4, u: [7], p: "us", tag: "plat" },
    { id: "chest", m: "m_chest", L: 2.4, u: [7], p: "u", tag: "plat" },
    { id: "windmill", m: "building_windmill_red", L: 8, u: [7], p: "u", tag: "big" },
    // ---- l'espace ----
    { id: "lander", m: "s_lander_A", L: 4.6, u: [8], p: "u", tag: "plat tall" },
  ];
  const BY = {}; L.forEach((d) => { BY[d.id] = d; d.tags = d.tag.split(" "); });
  const PARTS = /^[msrcfb]_/;
  const srcOf = (m) => (m.indexOf("z_") === 0 ? "bazar" : PARTS.test(m) ? "parts" : "props");
  // le grand bazar : des centaines d'objets en plus, utilisés seulement dans ce mode
  const BZL = BZ ? BZ.L : []; if (BZ) { Object.assign(SH, BZ.SH); BZL.forEach((d) => { d.tags = d.tag.split(" "); BY[d.id] = d; }); }

  // ---------- rotations par quarts de tour, identiques côté collisions et côté rendu ----------
  // ordre XYZ de three.js, v' = Rx * Ry * Rz * v
  const cs = (q) => [[1, 0], [0, 1], [-1, 0], [0, -1]][((q % 4) + 4) % 4];
  function rotV(e, v) {
    let [x, y, z] = v; let c, s;
    [c, s] = cs(e[2]); [x, y] = [x * c - y * s, x * s + y * c];
    [c, s] = cs(e[1]); [x, z] = [x * c + z * s, -x * s + z * c];
    [c, s] = cs(e[0]); [y, z] = [y * c - z * s, y * s + z * c];
    return [x, y, z];
  }
  function yawV(q, v) { const [c, s] = cs(q); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
  // euler de la pose demandée, d'après les dimensions du modèle
  function poseEuler(sh, code) {
    const d = [sh.b[3] - sh.b[0], sh.b[4] - sh.b[1], sh.b[5] - sh.b[2]]; const longZ = d[2] >= d[0];
    switch (code) {
      case "b": return [2, 0, 0];
      case "s": case "T": return longZ ? [0, 0, 1] : [1, 0, 0];
      case "n": return longZ ? [3, 0, 0] : [0, 0, 1];
      case "f": return d[0] <= d[2] ? [0, 0, 1] : [1, 0, 0];
      default: return [0, 0, 0];
    }
  }
  // pose complète : boîtes de collision posées, origine au centre du dessous
  const cache = {};
  function pose(def, code, scale, q) {
    scale = Math.round(scale * 50) / 50; q = ((q % 4) + 4) % 4; // échelles arrondies, les poses calculées servent d'une fois sur l'autre
    const key = def.id + code + scale.toFixed(3) + q; if (cache[key]) return cache[key];
    const sh = SH[def.m]; const d = [sh.b[3] - sh.b[0], sh.b[4] - sh.b[1], sh.b[5] - sh.b[2]]; const s = scale * def.L / Math.max(d[0], d[1], d[2]);
    const c = [(sh.b[0] + sh.b[3]) / 2, (sh.b[1] + sh.b[4]) / 2, (sh.b[2] + sh.b[5]) / 2]; const e = poseEuler(sh, code);
    const tf = (p) => yawV(q, rotV(e, [(p[0] - c[0]) * s, (p[1] - c[1]) * s, (p[2] - c[2]) * s]));
    const aabb = (x0, x1, y0, y1, z0, z1) => { const o = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const p = tf([x, y, z]); o[0] = Math.min(o[0], p[0]); o[1] = Math.max(o[1], p[0]); o[2] = Math.min(o[2], p[1]); o[3] = Math.max(o[3], p[1]); o[4] = Math.min(o[4], p[2]); o[5] = Math.max(o[5], p[2]); } return o; };
    const B = aabb(sh.b[0], sh.b[3], sh.b[1], sh.b[4], sh.b[2], sh.b[5]); const ox = -(B[0] + B[1]) / 2, oy = -B[2], oz = -(B[4] + B[5]) / 2;
    const boxes = sh.v.map((v) => { const a = aabb(v[0], v[1], v[2], v[3], v[4], v[5]); return [Math.max(B[0], a[0]) + ox, Math.min(B[1], a[1]) + ox, Math.max(B[2], a[2]) + oy, Math.min(B[3], a[3]) + oy, Math.max(B[4], a[4]) + oz, Math.min(B[5], a[5]) + oz]; })
      .filter((a) => a[1] - a[0] > 0.04 && a[3] - a[2] > 0.04 && a[5] - a[4] > 0.04);
    const P = { def, code, q, s, e, c, off: [ox, oy, oz], size: [B[1] - B[0], B[3] - B[2], B[5] - B[4]], boxes };
    P.tops = tops(boxes); cache[key] = P; return P;
  }
  // dessus où l'on peut se poser : à chaque niveau, le plus grand rectangle couvert par l'objet et sans rien juste au-dessus
  function tops(boxes) {
    const out = []; const RS = 0.2; const levels = [];
    boxes.map((b) => b[3]).sort((a, b) => b - a).forEach((y) => { if (!levels.length || levels[levels.length - 1] - y > 0.14) levels.push(y); });
    for (const y of levels) {
      const grp = boxes.filter((b) => b[3] <= y + 1e-6 && b[3] >= y - 0.14); if (!grp.length) continue;
      const others = boxes.filter((b) => grp.indexOf(b) < 0 && b[3] > y + 0.05 && b[2] < y + 1.9);
      let gx0 = 1e9, gx1 = -1e9, gz0 = 1e9, gz1 = -1e9; grp.forEach((b) => { gx0 = Math.min(gx0, b[0]); gx1 = Math.max(gx1, b[1]); gz0 = Math.min(gz0, b[4]); gz1 = Math.max(gz1, b[5]); });
      const nx = Math.max(1, Math.round((gx1 - gx0) / RS)), nz = Math.max(1, Math.round((gz1 - gz0) / RS)); const sx = (gx1 - gx0) / nx, sz = (gz1 - gz0) / nz;
      const h = new Array(nz).fill(0); let best = null, ba = 0;
      for (let i = 0; i < nx; i++) {
        const cx = gx0 + (i + 0.5) * sx;
        for (let k = 0; k < nz; k++) {
          const cz = gz0 + (k + 0.5) * sz; const sup = grp.some((b) => cx > b[0] - 0.02 && cx < b[1] + 0.02 && cz > b[4] - 0.02 && cz < b[5] + 0.02);
          const cov = sup && others.some((b) => cx > b[0] - 0.15 && cx < b[1] + 0.15 && cz > b[4] - 0.15 && cz < b[5] + 0.15);
          h[k] = sup && !cov ? h[k] + 1 : 0;
        }
        // plus grand rectangle de l'histogramme
        const st = []; for (let k = 0; k <= nz; k++) { const hk = k < nz ? h[k] : 0; let start = k; while (st.length && st[st.length - 1][1] >= hk) { const [s0, hh] = st.pop(); const a = hh * sx * (k - s0) * sz; if (a > ba) { ba = a; best = [gx0 + (i - hh + 1) * sx, gx0 + (i + 1) * sx, gz0 + s0 * sz, gz0 + k * sz]; } start = s0; } st.push([start, hk]); }
      }
      if (!best) continue; const w = best[1] - best[0], d = best[3] - best[2];
      // ouvert : rien de l'objet ne dépasse juste autour, on peut y arriver de n'importe quel côté
      const open = !boxes.some((b) => b[3] > y + 0.35 && b[2] < y + 2.2 && b[0] < best[1] + 0.7 && b[1] > best[0] - 0.7 && b[4] < best[3] + 0.7 && b[5] > best[2] - 0.7);
      out.push({ x0: best[0], x1: best[1], z0: best[2], z1: best[3], y, w: Math.min(w, d), l: Math.max(w, d), a: w * d, open });
    }
    return out;
  }
  // le meilleur dessus pour la route, le plus haut assez grand
  // mode haut : le dessus le plus haut, mode grand : le plus vaste parmi les dessus assez hauts
  function bestTop(P, minW, minA, mode) {
    let t = P.tops.filter((t) => t.w >= (minW || 0.95) && t.a >= (minA || 1.3)); if (!t.length) return null; const op = t.filter((q) => q.open); if (op.length) t = op; else if (mode !== "any") return null;
    if (mode === "big") { const H = P.size[1]; const hi = t.filter((q) => q.y >= H * 0.45); const c = hi.length ? hi : t; c.sort((a, b) => b.a - a.a); return c[0]; }
    t.sort((a, b) => b.y - a.y); return t[0];
  }
  function inU(u, bazar) { return (bazar ? L.concat(BZL) : L).filter((d) => d.u.indexOf(u) >= 0); }
  return { L, BZL, BY, srcOf, rotV, yawV, poseEuler, pose, tops, bestTop, inU, SH };
});
