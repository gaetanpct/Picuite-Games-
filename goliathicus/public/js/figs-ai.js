// ============================================================
// GOLIATHICUS — Figurines modélisées en 3D à partir des planches (14 pièces)
// Les deux planches sont des fichiers GLB, une par pièce. Le socle aux couleurs de la maison reste généré par le code.
// Tant que les fichiers ne sont pas chargés, ou s'ils échouent, les figurines faites en code restent utilisées.
// Les 12 autres pièces ne changent pas.
// ============================================================
(function () {
  if (typeof THREE === "undefined" || !window.GoliathFigs || !THREE.GLTFLoader) return;
  const T = THREE, G = GoliathFigs; const { Builder, mergeParts, pedestal } = G; const { HOUSES } = GoliathPieces;
  if (!pedestal) return;
  const FILES = ["assets/figs/figs1.glb", "assets/figs/figs2.glb"];
  const FEET = 0.13; // hauteur du dessus du socle
  const models = {}; // type -> { geo, mat }
  const cache = {};
  const origMake = G.make;

  // la texture est lue telle quelle, comme les couleurs du reste du jeu. Les sommets du socle pointent hors de la texture (u négatif) et prennent le blanc, donc seule la couleur de la maison compte
  function makeMaterial(map) {
    map.encoding = T.LinearEncoding; map.anisotropy = 4; map.needsUpdate = true;
    const m = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.62, metalness: 0.04 });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>",
        "#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vUv );\n if ( vUv.x < -0.5 ) sampledDiffuseColor = vec4( 1.0 );\n diffuseColor *= sampledDiffuseColor;\n#endif");
    };
    m.customProgramCacheKey = () => "goliath-fig-ai";
    return m;
  }

  function bodyGeo(type, house) {
    const key = type + ":" + house; if (cache[key]) return cache[key];
    const HH = HOUSES[house % HOUSES.length]; const H = { c: HH.color, d: HH.dark, l: HH.light };
    const b = new Builder(); pedestal(b, H); const ped = mergeParts(b.parts);
    const fg = models[type].geo; const fp = fg.attributes.position, fn = fg.attributes.normal, fu = fg.attributes.uv, fi = fg.index;
    const nP = ped.attributes.position.count, nF = fp.count, n = nP + nF;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
    pos.set(ped.attributes.position.array, 0); nor.set(ped.attributes.normal.array, 0); col.set(ped.attributes.color.array, 0);
    for (let i = 0; i < nP; i++) { uv[i * 2] = -1; uv[i * 2 + 1] = -1; }
    for (let i = 0; i < nF; i++) {
      pos[(nP + i) * 3] = fp.getX(i); pos[(nP + i) * 3 + 1] = fp.getY(i) + FEET; pos[(nP + i) * 3 + 2] = fp.getZ(i);
      nor.set([fn.getX(i), fn.getY(i), fn.getZ(i)], (nP + i) * 3); uv[(nP + i) * 2] = fu.getX(i); uv[(nP + i) * 2 + 1] = fu.getY(i);
      col[(nP + i) * 3] = 1; col[(nP + i) * 3 + 1] = 1; col[(nP + i) * 3 + 2] = 1;
    }
    const ni = nP + fi.count, idx = n < 65535 ? new Uint16Array(ni) : new Uint32Array(ni);
    for (let i = 0; i < nP; i++) idx[i] = i;
    for (let i = 0; i < fi.count; i++) idx[nP + i] = fi.getX(i) + nP;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3));
    g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingBox(); g.computeBoundingSphere(); ped.dispose();
    return (cache[key] = g);
  }

  function make(type, house) {
    if (!type || !models[type]) return origMake(type, house);
    const grp = new T.Group();
    const body = new T.Mesh(bodyGeo(type, house), models[type].mat); body.castShadow = true; body.receiveShadow = false; grp.add(body);
    grp.userData.body = body; grp.userData.type = type; grp.userData.house = house; grp.userData.ai = true;
    return grp;
  }
  G.make = make;
  G.hasAI = (type) => !!(type && models[type]);

  FILES.forEach((url) => {
    new T.GLTFLoader().load(url, (gltf) => {
      let mat = null;
      gltf.scene.traverse((o) => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.uv || !o.geometry.index) return;
        if (!mat) mat = makeMaterial(o.material.map);
        models[o.name] = { geo: o.geometry, mat };
      });
      try { window.dispatchEvent(new Event("goliath-figs-ready")); } catch (e) { /* ancien navigateur */ }
    }, undefined, (e) => console.warn("Figurines 3D indisponibles, figurines de secours conservées", e));
  });
})();
