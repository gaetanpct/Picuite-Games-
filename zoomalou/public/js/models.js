// ============================================================
// ZOOMALOU — Modèles 3D Kenney (licence CC0, kenney.nl), chargés en arrière-plan.
// Tant qu'ils ne sont pas prêts, ou si le chargement échoue, le jeu garde ses modèles faits main.
// ============================================================
(function () {
  const T = THREE;
  // amb, lumière du décor pour les voitures quand les reflets sont coupés (qualité basse, affichage de secours)
  const M = { amb: { value: new T.Color(0, 0, 0) }, ready: false, failed: false, decoReady: false, cars: {}, deco: {}, atlas: null };
  const BASE = "assets/";
  // une voiture Kenney pour chaque voiture du jeu
  const CAR_FILES = { bolide: "cars/race", rallye: "trucks/vehicle-truck-green", toupie: "cars/hatchback-sports", bouboule: "cars/van", libellule: "cars/sedan-sports", volt: "cars/race-future", terrier: "cars/suv", mammouth: "cars/truck", puce: "cars/hatchback-sports", panthere: "cars/suv-luxury" };
  // hauteur visée en mètres pour chaque décor, le modèle d'origine est mis à l'échelle
  const DECO_H = { tree_palm: 8.5, tree_palmTall: 10, tree_pineTallA: 9, tree_pineRoundA: 7.5, tree_default: 7.5, tree_oak_fall: 7, tree_detailed: 8, tree_cone: 7, tree_thin_dark: 8.5, rock_largeA: 2.2, rock_tallA: 4.2, stone_tallC: 3.4, cactus_tall: 4.2, cactus_short: 2.4, plant_bushLarge: 1.6, stump_round: 0.9,
    grandStandCovered: 7.5, flagCheckers: 5.5, bannerTowerRed: 8, bannerTowerGreen: 8, lightPostModern: 8.5, lightPostLarge: 8, billboard: 6, tent: 4, pylon: 1.1, overheadLights: 6 };
  const DECO_FILES = Object.keys(DECO_H);
  // voitures à modèle propre, texture cuite d'une seule pièce, quatre roues séparées nommées wheel-front-left etc.
  const BAKED = ["bolide", "toupie", "libellule", "volt", "terrier", "mammouth", "puce", "panthere"];
  // les décors du jeu remplacés par des modèles, plusieurs variantes possibles
  M.DECOR_MAP = { palm: ["tree_palm", "tree_palmTall"], pine: ["tree_pineTallA", "tree_pineRoundA"], tree: ["tree_default", "tree_oak_fall", "tree_detailed", "tree_cone"], rock: ["rock_largeA", "rock_tallA", "stone_tallC"], cactus: ["cactus_tall", "cactus_short", "cactus_tall"], fougere: ["plant_bushLarge"], palmier2: ["tree_palmTall", "tree_palm"] };

  // Rien n'est chargé d'avance. Le salon demande les voitures de la discipline choisie, et le circuit demande ce qu'il utilise. Un fichier perdu en route est redemandé.
  const VER = "?v=111"; M.onModel = null; M.onDeco = null; const asked = {}; let loader = null, atlasP = null, decoAsked = false;
  const one = (url, n) => new Promise((res) => loader.load(url + VER, (g) => res(g), undefined, () => { if ((n || 0) < 2) setTimeout(() => one(url, (n || 0) + 1).then(res), 700); else res(null); }));
  const atlas = (dir) => { atlasP = atlasP || {}; return atlasP[dir] || (atlasP[dir] = new Promise((res) => { const im = new Image(); im.onload = () => { try { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); ATL[dir] = labelAtlas(c); } catch (e) { ATL[dir] = null; } res(); }; im.onerror = () => res(); im.src = BASE + dir + "/Textures/colormap.png"; })); };
  const kenney = (id) => { const dir = CAR_FILES[id].split("/")[0]; return Promise.all([one(BASE + CAR_FILES[id] + ".glb"), atlas(dir)]).then(([g]) => { if (g) M.cars[id] = prepCar(g.scene, ATL[dir]); }); };
  M.need = function (ids) {
    if (!T.GLTFLoader) { M.failed = true; return; } if (!loader) loader = new T.GLTFLoader();
    // les huit voitures du jeu ont leur propre modèle. Si un fichier manque, la voiture Kenney correspondante prend le relais
    ids.forEach((id) => { if (asked[id] || !CAR_FILES[id]) return; asked[id] = true; const job = BAKED.indexOf(id) >= 0 ? one(BASE + "cars/" + id + ".glb").then((g) => { if (g) { M.cars[id] = prepBaked(g.scene); return null; } return kenney(id); }) : kenney(id);
      job.then(() => { if (!M.cars[id]) { asked[id] = false; return; } M.ready = true; if (M.onModel) try { M.onModel(id); } catch (e) { console.error(e); } }); });
  };
  // les petits décors en 3D ne servent qu'aux anciens circuits
  M.needDeco = function () { if (decoAsked || !T.GLTFLoader) return; decoAsked = true; if (!loader) loader = new T.GLTFLoader(); Promise.all(DECO_FILES.map((k) => one(BASE + "deco/" + k + ".glb").then((g) => { if (g) M.deco[k] = prepDeco(g.scene, DECO_H[k]); }))).then(() => { M.decoReady = true; if (M.onDeco) M.onDeco(); }); };
  const linear = (o) => { o.traverse((m) => { if (m.isMesh && m.material) { const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach((mt) => { if (mt.map) { mt.map.encoding = T.sRGBEncoding; mt.map.needsUpdate = true; } if (mt.color && !mt.userData.srgbFix) { mt.userData.srgbFix = 1; mt.color.convertSRGBToLinear(); if (mt.emissive) mt.emissive.convertSRGBToLinear(); } }); } }); };

  // ---------- voitures ----------
  // découpe la palette en plages de couleur continues. Chaque plage est une teinte de la palette, souvent en dégradé
  const ATL = {};
  function labelAtlas(c) {
    const LW = c.width, LH = c.height; const d = c.getContext("2d").getImageData(0, 0, LW, LH).data; const LAB = new Int32Array(LW * LH).fill(-1); let next = 0; const st = [];
    const near = (a, b) => Math.abs(d[a * 4] - d[b * 4]) + Math.abs(d[a * 4 + 1] - d[b * 4 + 1]) + Math.abs(d[a * 4 + 2] - d[b * 4 + 2]) <= 18;
    for (let p = 0; p < LW * LH; p++) { if (LAB[p] >= 0) continue; LAB[p] = next; st.push(p); while (st.length) { const q = st.pop(); const x = q % LW, y = (q - x) / LW; const nb = [x > 0 ? q - 1 : -1, x < LW - 1 ? q + 1 : -1, y > 0 ? q - LW : -1, y < LH - 1 ? q + LW : -1]; for (const r of nb) if (r >= 0 && LAB[r] < 0 && near(q, r)) { LAB[r] = next; st.push(r); } } next++; }
    // saturation moyenne de chaque plage. Une peinture est vive, les vitres, le gris et le noir ne le sont pas
    const sum = new Float64Array(next * 4); for (let p = 0; p < LW * LH; p++) { const k = LAB[p] * 4; sum[k] += d[p * 4]; sum[k + 1] += d[p * 4 + 1]; sum[k + 2] += d[p * 4 + 2]; sum[k + 3]++; }
    const SAT = new Float32Array(next); for (let k = 0; k < next; k++) { const n = sum[k * 4 + 3] || 1; const r = sum[k * 4] / n / 255, g = sum[k * 4 + 1] / n / 255, b = sum[k * 4 + 2] / n / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); SAT[k] = mx > 0.15 && mx - mn > 0.01 ? (mx - mn) / mx : 0; }
    return { canvas: c, LAB, SAT, LW, LH, tinted: {} };
  }
  // la teinte de carrosserie est la case de la palette la plus utilisée par la caisse. On la repeint de la couleur du joueur
  function prepCar(scene, A) {
    const LAB = A && A.LAB, SAT = A && A.SAT, LW = A ? A.LW : 0, LH = A ? A.LH : 0;
    linear(scene); scene.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(scene); const size = box.getSize(new T.Vector3());
    const scale = 2.05 / Math.max(0.5, size.x); let tile = null; const w = {};
    scene.traverse((o) => {
      if (!o.isMesh || !/body/i.test(o.name + (o.parent ? o.parent.name : ""))) return; const g = o.geometry; const uv = g.attributes.uv; if (!uv) return; const idx = g.index; const pos = g.attributes.position;
      const n = idx ? idx.count : pos.count; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
      for (let t = 0; t < n; t += 3) { const i0 = idx ? idx.getX(t) : t, i1 = idx ? idx.getX(t + 1) : t + 1, i2 = idx ? idx.getX(t + 2) : t + 2; a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2); const area = b.sub(a).cross(c.sub(a)).length();
        const u = (uv.getX(i0) + uv.getX(i1) + uv.getX(i2)) / 3, v = (uv.getY(i0) + uv.getY(i1) + uv.getY(i2)) / 3; if (!LAB) continue; const px = Math.min(LW - 1, Math.floor(clamp01(u) * LW)), py = Math.min(LH - 1, Math.floor(clamp01(v) * LH)); const key = LAB[py * LW + px]; w[key] = (w[key] || 0) + area; }
    });
    let best = 0; Object.keys(w).forEach((k) => { const sv = SAT ? SAT[+k] : 1; const sc2 = w[k] * (sv > 0.3 ? 1 : 0.02); if (sc2 > best) { best = sc2; tile = +k; } });
    const wheels = []; scene.traverse((o) => { if (/^wheel/i.test(o.name)) wheels.push(o.name); });
    return { scene, scale, minY: box.min.y, len: size.z * scale, tile, wheels, mats: {}, A, areas: w };
  }
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // ---------- voitures à texture cuite ----------
  // la teinte de la peinture est mesurée une fois pour toutes à la fabrication du modèle et rangée dans le fichier (paint).
  // Au chargement on garde le matériau d'origine, et chaque couleur de joueur repeint la peinture sur la carte graphique
  function prepBaked(scene) {
    const lod = scene.getObjectByName("lod") || null; if (lod) lod.parent.remove(lod); // version simple, pour l'ombre et pour les voitures lointaines
    linear(scene); scene.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(scene); const size = box.getSize(new T.Vector3());
    const scale = 2.05 / Math.max(0.5, size.x); let src = null, paint = null;
    scene.traverse((o) => { if (o.isMesh && o.material && !src) src = o.material; if (o.userData && o.userData.paint && !paint) paint = o.userData.paint; });
    return { scene, scale, minY: box.min.y, len: size.z * scale, tile: null, wheels: [], mats: {}, A: null, areas: {}, baked: true, src, paint, lod };
  }
  const hexHSV = (hex) => { const n = typeof hex === "number" ? hex : (parseInt(String(hex).replace("#", ""), 16) || 0), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d + 6) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h /= 6; } return [h, mx ? d / mx : 0, mx]; };
  const PAINT_GLSL = [
    "uniform vec4 uPaint; uniform vec4 uTgt;",
    "vec3 zRGB2HSV(vec3 c){ vec4 K=vec4(0.,-1./3.,2./3.,-1.); vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)); vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r)); float d=q.x-min(q.w,q.y); float e=1e-10; return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)), d/(q.x+e), q.x); }",
    "vec3 zHSV2RGB(vec3 c){ vec4 K=vec4(1.,2./3.,1./3.,3.); vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www); return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y); }",
    "vec3 zoomPaint(vec3 lin){",
    "  vec3 s=pow(max(lin,vec3(0.)),vec3(1./2.2)); vec3 hsv=zRGB2HSV(s);",
    "  float rel=hsv.x-uPaint.x; rel=rel-floor(rel+0.5);",
    "  float w=(1.-smoothstep(uPaint.y*0.65,uPaint.y,abs(rel)))*smoothstep(uPaint.z,uPaint.z+0.14,hsv.y)*smoothstep(0.12,0.25,hsv.z);",
    "  float nh=fract(uTgt.x+rel*0.5); float ns=clamp(hsv.y*clamp(uTgt.y/max(uPaint.w,0.2),0.5,1.8),0.,1.); float nv=clamp(hsv.z*uTgt.z,0.,1.);",
    "  return mix(lin,pow(zHSV2RGB(vec3(nh,ns,nv)),vec3(2.2)),w*uTgt.w);",
    "}"
  ].join("\n");
  function bakedMaterial(C, hex, ghost) {
    const src = C.src; const pbr = !!(window.ZoomPBR && ZoomPBR.on); let mat;
    if (pbr) { mat = new T.MeshPhysicalMaterial(); T.MeshStandardMaterial.prototype.copy.call(mat, src); mat.clearcoat = 0.4; mat.clearcoatRoughness = 0.12; mat.envMapIntensity = 1.0; }
    else { mat = new T.MeshStandardMaterial(); mat.copy(src); mat.metalnessMap = null; mat.roughnessMap = null; mat.metalness = 0.2; mat.roughness = 0.55; }
    mat.side = T.DoubleSide;
    const P = C.paint; const tg = hexHSV(hex);
    const pv = new T.Vector4(P ? P.h0 : 0, P ? P.hw : 0.05, P && P.smin != null ? P.smin : 0.22, P ? P.s0 : 0.6);
    const tv = new T.Vector4(tg[0], tg[1], Math.max(0.75, Math.min(1.5, Math.pow(tg[2] / Math.max(0.2, P ? P.v0 : 0.6), 0.6))), P ? 1 : 0);
    // la carrosserie se salit en roulant. La crasse monte depuis le bas de caisse, par paquets
    const mu = { value: 0 }, mc = { value: new T.Color("#4a3220") }, bm = { value: new T.Vector3() }, bs = { value: new T.Vector3(1, 1, 1) }; C.scene.traverse((o) => { if (o.isMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bm.value.copy(o.geometry.boundingBox.min); o.geometry.boundingBox.getSize(bs.value); } }); mat.userData.mud = mu; mat.userData.mudC = mc;
    mat.onBeforeCompile = (sh) => { sh.uniforms.uAmb = M.amb; sh.uniforms.uPaint = { value: pv }; sh.uniforms.uTgt = { value: tv }; sh.uniforms.uMud = mu; sh.uniforms.uMudC = mc; sh.uniforms.uBm = bm; sh.uniforms.uBs = bs; sh.vertexShader = "uniform vec3 uBm, uBs; varying vec3 vLP;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLP = (position - uBm) / uBs;");
      sh.fragmentShader = "uniform vec3 uAmb; uniform float uMud; uniform vec3 uMudC; varying vec3 vLP; float zmH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\nfloat zmN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(zmH(i), zmH(i + vec3(1,0,0)), f.x), mix(zmH(i + vec3(0,1,0)), zmH(i + vec3(1,1,0)), f.x), f.y), mix(mix(zmH(i + vec3(0,0,1)), zmH(i + vec3(1,0,1)), f.x), mix(zmH(i + vec3(0,1,1)), zmH(i + vec3(1,1,1)), f.x), f.y), f.z); }\nfloat zMud = 0.0;\n" + sh.fragmentShader.replace("#include <common>", PAINT_GLSL + "\n#include <common>").replace("#include <map_fragment>", "#include <map_fragment>\n  diffuseColor.rgb = zoomPaint(diffuseColor.rgb); if (uMud > 0.01) { vec3 mp = vLP * vec3(11.0, 8.0, 24.0); float mn = zmN(mp) * 0.6 + zmN(mp * 3.1) * 0.4; zMud = smoothstep(0.0, 0.22, uMud * 1.35 - vLP.y * 0.95 - 0.12 + (mn - 0.5) * 0.9 * min(1.0, uMud * 3.0)) * 0.93; diffuseColor.rgb = mix(diffuseColor.rgb, uMudC * (0.55 + 0.7 * mn), zMud); }").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.92, zMud);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uAmb;"); };
    mat.customProgramCacheKey = () => "zpaintm" + (pbr ? "p" : "s");
    if (ghost) { mat.transparent = true; mat.opacity = 0.42; mat.depthWrite = false; }
    return mat;
  }
  // palette repeinte, une par couleur de joueur
  function tintTexture(A, tile, hex, src) {
    if (!A || tile == null) return src; const LAB = A.LAB; const key = tile + "|" + hex; if (A.tinted[key]) return A.tinted[key];
    const c = document.createElement("canvas"); c.width = A.canvas.width; c.height = A.canvas.height; const g = c.getContext("2d"); g.drawImage(A.canvas, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height); const d = im.data;
    let L0 = 0, cnt = 0; for (let p = 0; p < LAB.length; p++) if (LAB[p] === tile) { L0 += 0.3 * d[p * 4] + 0.59 * d[p * 4 + 1] + 0.11 * d[p * 4 + 2]; cnt++; } L0 = L0 / Math.max(1, cnt) || 1;
    const col = new T.Color(hex); const r0 = col.r * 255, g0 = col.g * 255, b0 = col.b * 255;
    for (let p = 0; p < LAB.length; p++) { if (LAB[p] !== tile) continue; const i = p * 4; const k = Math.max(0.55, Math.min(1.35, (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / L0)); d[i] = Math.min(255, r0 * k); d[i + 1] = Math.min(255, g0 * k); d[i + 2] = Math.min(255, b0 * k); }
    g.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(c); t.flipY = false; t.encoding = T.sRGBEncoding; if (src) { t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.magFilter = src.magFilter; t.minFilter = src.minFilter; } A.tinted[key] = t; return t;
  }
  // peinture vernie, vitres qui reflètent, chrome sur les jantes, caoutchouc mat sur les pneus. Une carte rangée comme la palette dit à chaque case ce qu'elle est
  function carMaps(C) {
    if (C.rm !== undefined) return C.rm; const A = C.A; if (!A) { C.rm = null; return null; }
    const W = A.LW, H = A.LH, src = A.canvas.getContext("2d").getImageData(0, 0, W, H).data, out = new Uint8ClampedArray(W * H * 4);
    for (let p = 0; p < W * H; p++) {
      const r = src[p * 4] / 255, g = src[p * 4 + 1] / 255, b = src[p * 4 + 2] / 255, lum = 0.3 * r + 0.59 * g + 0.11 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0.05 ? (mx - mn) / mx : 0; let cc = 0, ro = 150, me = 30;
      if (A.LAB[p] === C.tile) { cc = 255; ro = 80; me = 55; }
      else if (lum < 0.13) { ro = 225; me = 0; }
      else if (b > r * 1.15 && lum < 0.4 && sat > 0.15) { ro = 14; me = 235; }
      else if (sat < 0.14 && lum > 0.4) { ro = 55; me = 235; }
      else if (sat > 0.5) { cc = 255; ro = 90; me = 50; }
      out[p * 4] = cc; out[p * 4 + 1] = ro; out[p * 4 + 2] = me; out[p * 4 + 3] = 255;
    }
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").putImageData(new ImageData(out, W, H), 0, 0);
    const t = new T.CanvasTexture(cv); t.flipY = false; t.encoding = T.LinearEncoding; t.anisotropy = 4; C.rm = t; return t;
  }
  function physicalCar(C, base) {
    const rm = carMaps(C); const ph = new T.MeshPhysicalMaterial(); T.MeshStandardMaterial.prototype.copy.call(ph, base);
    if (rm) { ph.roughnessMap = rm; ph.metalnessMap = rm; ph.clearcoatMap = rm; ph.roughness = 1; ph.metalness = 1; ph.clearcoat = 1; ph.clearcoatRoughness = 0.06; }
    else { ph.clearcoat = 0.8; ph.clearcoatRoughness = 0.1; }
    ph.envMapIntensity = 1.0; return ph;
  }
  const shadowOnly = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); // ne dessine rien, sert seulement à l'ombre
  // renvoie un groupe prêt à poser, l'avant vers +z, les roues séparées pour tourner, ou null
  M.car = function (carId, hex, ghost) {
    const C = M.cars[carId]; if (!C) return null;
    const obj = C.scene.clone(true); const key = hex + (ghost ? "g" : "");
    let mat = C.mats[key];
    if (!mat && C.baked) { mat = bakedMaterial(C, hex, ghost); C.mats[key] = mat; }
    if (!mat) { let src = null; C.scene.traverse((o) => { if (o.isMesh && o.material && o.material.map && !src) src = o.material; }); mat = src ? src.clone() : new T.MeshStandardMaterial({ color: hex }); if (src && src.map) mat.map = tintTexture(C.A, C.tile, hex, src.map); mat.roughness = 0.5; mat.metalness = 0.15; if (window.ZoomPBR && ZoomPBR.on) mat = physicalCar(C, mat); if (ghost) { mat.transparent = true; mat.opacity = 0.42; mat.depthWrite = false; } C.mats[key] = mat; }
    obj.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = !ghost; o.receiveShadow = false; } });
    const root = new T.Group(); obj.scale.setScalar(C.scale); obj.position.y = -C.minY * C.scale; root.add(obj); obj.updateMatrixWorld(true);
    let lod = null; if (C.lod && !ghost) { lod = C.lod.clone(true); lod.traverse((o) => { if (o.isMesh) { o.material = shadowOnly; o.castShadow = true; o.receiveShadow = false; } }); obj.add(lod); obj.traverse((o) => { if (o.isMesh && !/^lod/.test(o.name)) o.castShadow = false; }); obj.updateMatrixWorld(true); }
    // chaque roue passe dans un pivot pour tourner et braquer sans perdre sa pose d'origine
    const wheels = []; const nodes = []; obj.traverse((o) => { if (/^(lod-)?wheel/i.test(o.name) && o.parent && !/^(lod-)?wheel/i.test(o.parent.name)) nodes.push(o); });
    nodes.forEach((o) => { const pv = new T.Group(); pv.rotation.order = "YXZ"; pv.position.copy(o.position); o.parent.add(pv); o.position.set(0, 0, 0); pv.add(o); wheels.push({ holder: pv, front: /front/i.test(o.name) }); });
    // loin de la caméra, la voiture simple remplace la voiture complète
    let far = null; const parts = lod ? obj.children.filter((o) => o !== lod) : [], simple = []; if (lod) lod.traverse((o) => { if (o.isMesh) simple.push(o); });
    const setFar = lod ? (on) => { if (on === far) return; far = on; parts.forEach((o) => { o.visible = !on; }); simple.forEach((o) => { o.material = on ? mat : shadowOnly; }); } : null; if (setFar) setFar(false);
    return { root, wheels, len: C.len, baked: !!C.baked, setFar };
  };

  // ---------- décors ----------
  // pièces à plat (géométrie non indexée, matrice et couleur) pour être fusionnées avec les autres décors
  function prepDeco(scene, hgt) {
    linear(scene); scene.updateMatrixWorld(true); const box = new T.Box3().setFromObject(scene); const size = box.getSize(new T.Vector3()); const s = (hgt || 4) / Math.max(0.05, size.y);
    const fix = new T.Matrix4().makeScale(s, s, s).multiply(new T.Matrix4().makeTranslation(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2));
    const parts = []; let textured = false;
    scene.traverse((o) => { if (!o.isMesh) return; const mats = Array.isArray(o.material) ? o.material : [o.material]; if (mats.some((m) => m.map)) textured = true; const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; const m0 = mats[0]; const cc = m0.color ? m0.color.clone() : new T.Color("#888"); if (m0.emissive) cc.add(m0.emissive.clone().multiplyScalar(m0.emissiveIntensity || 0)); parts.push({ geo, mw: new T.Matrix4().multiplyMatrices(fix, o.matrixWorld), c: cc }); });
    // rôle de chaque pièce. La plus haute est le feuillage, la plus basse le tronc. Sert aux palettes réalistes du rallye
    if (parts.length === 2) { const my = parts.map((p) => { const a = p.geo.attributes.position; const v = new T.Vector3(); let t = 0; const st = Math.max(1, Math.floor(a.count / 60)); let c = 0; for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i).applyMatrix4(p.mw); t += v.y; c++; } return t / Math.max(1, c); }); parts[0].role = my[0] >= my[1] ? "leaf" : "wood"; parts[1].role = my[0] >= my[1] ? "wood" : "leaf"; } else parts.forEach((p) => { p.role = "leaf"; });
    return { scene, fix, parts, textured, scale: s };
  }
  M.decoParts = (k) => (M.deco[k] ? M.deco[k].parts : null);
  // copie complète d'un décor, pour les modèles texturés et les quelques objets de bord de piste
  M.decoObject = function (k) { const D = M.deco[k]; if (!D) return null; const o = D.scene.clone(true); const g = new T.Group(); const wrap = new T.Group(); wrap.applyMatrix4(D.fix); wrap.add(o); g.add(wrap); g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } }); return g; };
  window.ZoomModels = M;
})();
