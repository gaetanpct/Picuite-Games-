// ============================================================
// ZOOMALOU — Rendu 3D (three.js) du circuit, des voitures et de la caméra
// ============================================================
(function () {
  const T = THREE;
  const Track = ZoomTrack, Car = ZoomCar;
  const col = (h) => new T.Color(h);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  // toute image dessinée par le code est en couleurs d'écran (sRGB), comme les couleurs du décor
  const CT = (c) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
  const View = { ready: false, track: null, quality: "medium", cars: {}, paused: false };
  let canvasEl = null, renderer, scene, camera, sun, hemi, host, group = null, particles = [], gates = [], stars = null, camMode = 0, followId = null, shake = 0;
  let camSY = null, camAY = 0, boostKick = 0, spdCam = 0, speedLines = null;
  let decorMesh = null, trackside = null, showroom = false, camRoll = 0, showAng = 0, platform = null, podiumG = null, podT = 0;
  let groundM = null, lavaM = null, baseHemi = 0.9, flashT = 0, nextFlash = 6;
  let camHd = 0, camPos = new T.Vector3(), camInit = false, fov = 62, orbit = null, time = 0, sky = null, cloudsG = null, amb = null, ambMode = null, movers = [], ringsM = [];
  View.onFrame = null;

  const simple = () => !!(PicuiteGL.compat && PicuiteGL.compat()); // affichage de secours
  View.init = function (container, quality) {
    host = container; View.quality = simple() ? "low" : quality || "medium";
    const canvas = document.createElement("canvas"); canvas.className = "gl-canvas"; host.appendChild(canvas);
    canvasEl = canvas; PicuiteGL.noAuto = true; const fx = !!window.ZoomImage && View.quality !== "low" && !(PicuiteGL.compat && PicuiteGL.compat()); renderer = PicuiteGL.create(T, canvas, View.quality, { aa: !fx }); PicuiteGL.watch(canvas, () => setTimeout(revive, 0)); PicuiteGL.nearFirst(renderer);
    // chaîne de couleurs réaliste. Couleurs converties en lumière linéaire, éclairage physique, puis courbe de film (ACES) et retour en sRGB
    const CM = T.ColorManagement; if (CM) { if ("legacyMode" in CM) CM.legacyMode = false; if ("enabled" in CM) CM.enabled = true; }
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    if (window.ZoomPBR) ZoomPBR.init(renderer, View.quality);
    renderer.setClearColor(0x000000, 0); renderer.setPixelRatio(baseRatio() * sharp);
    renderer.shadowMap.enabled = View.quality !== "low"; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); camera = new T.PerspectiveCamera(62, 1, 0.3, 900);
    hemi = new T.HemisphereLight(0xbfe3ff, 0x5a7a50, 0.9); scene.add(hemi);
    sun = new T.DirectionalLight(0xfff4d6, 0.95); sun.position.set(60, 90, -30); sun.castShadow = View.quality !== "low";
    const sh = View.quality === "high" ? 2048 : 1024; sun.shadow.mapSize.set(sh, sh); const sc = sun.shadow.camera; sc.left = -44; sc.right = 44; sc.top = 44; sc.bottom = -44; sc.near = 1; sc.far = 260; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; sun.shadow.radius = 2.2;
    scene.add(sun); scene.add(sun.target);
    window.addEventListener("resize", View.resize); View.resize(); View.ready = true; requestAnimationFrame(loop);
    if (window.ZoomModels) { ZoomModels.onModel = remakeCars; ZoomModels.onDeco = onDecoReady; }
    setupPost();
  };
  // ---------- effets de lumière ----------
  // halo lumineux sur ce qui brille (néons, turbos, anneaux, étincelles) et léger flou de vitesse sur les bords de l'écran
  let composer = null, bloom = null, finalPass = null, postOn = false, bgTex = null;
  let FINAL_N = 0, blurA = 0;
  function setupPost() {
    postOn = false; if (composer) composer.dispose(); composer = bloom = finalPass = null; renderer.toneMapping = T.ACESFilmicToneMapping;
    try {
      if (!window.ZoomImage || View.quality === "low" || simple()) return; FINAL_N = renderer.capabilities.isWebGL2 && View.quality === "high" ? 4 : 0;
      composer = ZoomImage(renderer, scene, camera, FINAL_N); bloom = composer.bloom; finalPass = composer.final; renderer.toneMapping = T.NoToneMapping;
      postOn = true; View.resize();
    } catch (e) { console.warn("effets désactivés", e); composer = null; postOn = false; }
  }
  // avec les effets, le ciel en dégradé passe dans la scène, le fond transparent ne survit pas au halo
  function postSky(B) { if (!postOn) return; try { const c = document.createElement("canvas"); c.width = 4; c.height = 256; const x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, B.sky[0]); g.addColorStop(0.78, B.sky[1]); g.addColorStop(1, B.sky[1]); x.fillStyle = g; x.fillRect(0, 0, 4, 256); if (bgTex) bgTex.dispose(); bgTex = CT(c); bgTex.minFilter = T.LinearFilter; bgTex.magFilter = T.LinearFilter; bgTex.generateMipmaps = false; scene.background = bgTex; } catch (e) { /* fond transparent */ }
    // seuls les objets lumineux brillent, le seuil est haut dans les biomes clairs pour que le sable ou la neige ne s'illuminent pas
    bloom.strength = { neon: 0.85, megapole: 0.5, usine: 0.38, foraine: 0.3 }[B.id] || 0.24; bloom.threshold = { neon: 0.8 }[B.id] || 1.35; bloom.radius = B.id === "neon" ? 0.5 : 0.35; if (finalPass) finalPass.uniforms.exposure.value = { neon: 1.3, volcan: 1.5, usine: 1.3, foraine: 1.15, abysses: 1.25, orage: 1.35, jungle: 1.12, dunes: 1.05, neige: 0.95 }[B.id] || 1.05; }
  View.setQuality = function (q) { if (simple()) q = "low"; View.quality = q; if (!renderer) return; if ((q === "low") === postOn || (postOn && (FINAL_N > 0) !== (q === "high"))) { setupPost(); if (!postOn) scene.background = null; else if (View.track) postSky(Track.BIOMES[View.track.biome]); } renderer.shadowMap.enabled = q !== "low"; sun.castShadow = q !== "low"; calm = 0; applyCalm(true); scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); };
  View.resize = function () { if (!renderer || !host) return; renderer.setPixelRatio(baseRatio() * sharp); const w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; if (viewOfs) camera.setViewOffset(w, h, 0, h * 0.27, w, h); camera.updateProjectionMatrix(); if (composer) { composer.setSize(canvasEl.width, canvasEl.height); const k = renderer.getPixelRatio() / Math.min(1.5, window.devicePixelRatio || 1); finalPass.uniforms.sharp.value = clamp((1 - k) * 2.2, 0, 0.7); } };

  // ---------- matériaux et petits modèles ----------
  const mats = {};
  function mat(color, opts) { const k = color + JSON.stringify(opts || {}); if (!mats[k]) mats[k] = new T.MeshStandardMaterial(Object.assign({ color: col(color), roughness: 0.8, metalness: 0, flatShading: true }, opts || {})); return mats[k]; }
  // matières réalistes, selon le décor. Un nom de texture pour la route, le sol, les murs de bord et les objets
  const BK = {
    neon: { road: "asphalt", ground: "concrete", wall: "metal", deco: "concrete", wet: 0.5 }, megapole: { road: "asphalt", ground: "concrete", wall: "concrete", deco: "concrete", wet: 0.78 },
    usine: { road: "concrete", ground: "concrete", wall: "metal", deco: "concrete", wet: 0.75 }, foraine: { road: "asphalt", ground: "grass", wall: "metal", deco: "grass", wet: 0.7 },
    volcan: { road: "asphalt", ground: "lava", wall: "rock", deco: "rock", wet: 0.72 }, abysses: { road: "concrete", ground: "sand", wall: "concrete", deco: "rock", wet: 0.6 },
    jungle: { road: "dirt", ground: "grass", wall: "rock", deco: "grass", wet: 0.8 }, dunes: { road: "gravel", ground: "sand", wall: "rock", deco: "sand", wet: 0.9 },
    neige: { road: "snow", ground: "snow", wall: "rock", deco: "snow", wet: 0.55 }, orage: { road: "gravel", ground: "mud", wall: "rock", deco: "rock", wet: 0.4 },
    foret: { road: "dirt", ground: "grass", wall: "rock", deco: "grass", wet: 0.8 }, campagne: { road: "asphalt", ground: "grass", wall: "concrete", deco: "grass", wet: 0.5 }, montagne: { road: "gravel", ground: "rock", wall: "rock", deco: "rock", wet: 0.9 }, falaise: { road: "asphalt", ground: "rock", wall: "rock", deco: "rock", wet: 0.5 },
  };
  const pb = (m, kind, o) => { if (window.ZoomPBR && ZoomPBR.on && m && !m.userData.pbrKind) ZoomPBR.apply(m, kind, o); return m; };
  function mesh(geo, material, x, y, z) { const m = new T.Mesh(geo, material); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; return m; }
  const G = { cyl: (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 8), cone: (r, h, n) => new T.ConeGeometry(r, h, n || 8), sph: (r, a, b) => new T.SphereGeometry(r, a || 10, b || 8), box: (x, y, z) => new T.BoxGeometry(x, y, z), dodeca: (r) => new T.DodecahedronGeometry(r, 0), ico: (r, d) => new T.IcosahedronGeometry(r, d || 0), octa: (r) => new T.OctahedronGeometry(r, 0) };
  const DECOR = {
    tree() { const g = new T.Group(); g.add(mesh(G.cyl(0.3, 0.42, 3, 6), mat("#7a4f2a"), 0, 1.5, 0)); g.add(mesh(G.cone(2.3, 3.6, 7), mat("#2f9a45"), 0, 4.3, 0)); g.add(mesh(G.cone(1.7, 2.8, 7), mat("#3fb25a"), 0, 5.9, 0)); return g; },
    pine(b) { const g = new T.Group(); g.add(mesh(G.cyl(0.25, 0.35, 2, 6), mat("#6a4a2a"), 0, 1, 0)); [[2.0, 2.4, 2.8], [1.6, 2.2, 4.3], [1.1, 2, 5.7]].forEach(([r, h, y]) => { g.add(mesh(G.cone(r, h, 7), mat("#2a7a4f"), 0, y, 0)); if (b === "neige") g.add(mesh(G.cone(r * 0.72, h * 0.5, 7), mat("#ffffff"), 0, y + h * 0.3, 0)); }); return g; },
    palm() { const g = new T.Group(); const tr = mesh(G.cyl(0.2, 0.32, 5.6, 6), mat("#9a6a3a"), 0.4, 2.8, 0); tr.rotation.z = -0.15; g.add(tr); for (let i = 0; i < 6; i++) { const piv = new T.Group(); piv.position.set(0.9, 5.6, 0); piv.rotation.y = (i / 6) * 6.28; const leaf = mesh(G.cone(0.5, 3.4, 4), mat("#2fa85a"), 1.4, -0.2, 0); leaf.scale.set(1, 1, 0.25); leaf.rotation.z = -1.25; piv.add(leaf); g.add(piv); } return g; },
    cactus() { const g = new T.Group(); const c = mat("#3a9a50"); g.add(mesh(G.cyl(0.42, 0.46, 2.8, 8), c, 0, 1.4, 0)); g.add(mesh(G.sph(0.42, 8, 6), c, 0, 2.8, 0)); const a = mesh(G.cyl(0.2, 0.2, 1, 6), c, 0.65, 1.6, 0); a.rotation.z = Math.PI / 2; g.add(a); g.add(mesh(G.cyl(0.2, 0.2, 0.9, 6), c, 1.1, 2.0, 0)); return g; },
    rock(b) { const g = new T.Group(); const m = mesh(G.dodeca(1.3), mat(b === "volcan" ? "#4a3a40" : b === "neon" ? "#6a5aa0" : "#8a8f96"), 0, 0.8, 0); m.scale.set(1.2, 0.8, 1); g.add(m); return g; },
    snowman() { const g = new T.Group(); const w = mat("#ffffff"); g.add(mesh(G.sph(0.8, 10, 8), w, 0, 0.75, 0)); g.add(mesh(G.sph(0.58, 10, 8), w, 0, 1.7, 0)); g.add(mesh(G.sph(0.4, 10, 8), w, 0, 2.4, 0)); const nose = mesh(G.cone(0.08, 0.45, 6), mat("#ff8a2a"), 0, 2.4, 0.42); nose.rotation.x = Math.PI / 2; g.add(nose); return g; },
    mushroom() { const g = new T.Group(); g.add(mesh(G.cyl(0.35, 0.45, 1.1, 8), mat("#fff3e0"), 0, 0.55, 0)); const cap = mesh(new T.SphereGeometry(1.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#e83a3a"), 0, 1.05, 0); cap.scale.set(1, 0.7, 1); g.add(cap); for (let i = 0; i < 5; i++) { const a = i * 1.26; g.add(mesh(G.sph(0.17, 6, 5), mat("#ffffff"), Math.cos(a) * 0.7, 1.55 - (i % 2) * 0.15, Math.sin(a) * 0.7)); } return g; },
    lolli() { const g = new T.Group(); g.add(mesh(G.cyl(0.07, 0.07, 3, 6), mat("#ffffff"), 0, 1.5, 0)); [[1.0, "#ff4aa8"], [0.66, "#ffe14a"], [0.3, "#4ad0ff"]].forEach(([r, c], i) => { const d = mesh(G.cyl(r, r, 0.2 + i * 0.03, 14), mat(c), 0, 3.3, 0); d.rotation.x = Math.PI / 2; g.add(d); }); return g; },
    cane() { const g = new T.Group(); for (let i = 0; i < 7; i++) g.add(mesh(G.cyl(0.25, 0.25, 0.5, 8), mat(i % 2 ? "#ffffff" : "#ee3355"), 0, 0.25 + i * 0.5, 0)); g.add(mesh(new T.TorusGeometry(0.45, 0.22, 6, 10, Math.PI), mat("#ee3355"), 0.45, 3.2, 0)); return g; },
    gummy() { const g = new T.Group(); const m = mesh(G.sph(1.1, 12, 8), mat("#ff6aa8", { roughness: 0.3 }), 0, 0.7, 0); m.scale.set(1, 0.75, 1); g.add(m); return g; },
    asteroid() { const g = new T.Group(); const m = mesh(G.ico(1.3, 1), mat("#6f6a8a"), 0, 1.4, 0); m.scale.set(1.2, 1, 0.9); g.add(m); return g; },
    crystal(b) { const g = new T.Group(); const c = b === "volcan" ? "#ff7a3a" : "#5affd8"; [[0, 0, 1.6], [0.5, 0.3, 1.1], [-0.5, -0.2, 1.0]].forEach(([x, z, h]) => { const m = mesh(G.octa(0.55), mat(c, { emissive: col(b === "volcan" ? "#c03a10" : "#10a890"), emissiveIntensity: 0.6 }), x, h, z); m.scale.set(0.7, 2.0, 0.7); g.add(m); }); return g; },
    parasol() { const g = new T.Group(); g.add(mesh(G.cyl(0.06, 0.06, 2.6, 6), mat("#eeeeee"), 0, 1.3, 0)); g.add(mesh(G.cone(1.6, 0.7, 10), mat("#ff5a4a"), 0, 2.8, 0)); return g; },
    phare() { const g = new T.Group(); g.add(mesh(G.cyl(1.0, 1.5, 7, 10), mat("#f4f4f4"), 0, 3.5, 0)); [1.6, 4.2].forEach((y) => g.add(mesh(G.cyl(1.2, 1.35, 1.1, 10), mat("#d93a3a"), 0, y, 0))); g.add(mesh(G.cyl(1.25, 1.25, 0.3, 10), mat("#2a2a30"), 0, 7.1, 0)); g.add(mesh(G.sph(0.8, 8, 6), mat("#ffe27a", { emissive: col("#ffcf33"), emissiveIntensity: 0.8 }), 0, 7.9, 0)); g.add(mesh(G.cone(1.1, 1, 8), mat("#d93a3a"), 0, 8.9, 0)); return g; },
    bouee() { const g = new T.Group(); g.add(mesh(new T.TorusGeometry(0.8, 0.3, 6, 12), mat("#ff4a4a"), 0, 0.9, 0)); g.add(mesh(G.cyl(0.08, 0.08, 2, 6), mat("#eeeeee"), 0, 1.6, 0)); g.add(mesh(G.box(0.7, 0.35, 0.05), mat("#ffcf33"), 0.35, 2.4, 0)); return g; },
    pyramide() { const g = new T.Group(); const p = mesh(G.cone(4.6, 5.4, 4), mat("#e7c06a"), 0, 2.7, 0); p.rotation.y = Math.PI / 4; g.add(p); const q = mesh(G.cone(2.2, 2.6, 4), mat("#d2a850"), 6, 1.3, 2); q.rotation.y = Math.PI / 4; g.add(q); return g; },
    arche() { const g = new T.Group(); const c = mat("#c98e5a"); g.add(mesh(G.box(1.5, 4.2, 1.8), c, -2.2, 2.1, 0)); g.add(mesh(G.box(1.5, 3.4, 1.8), c, 2.2, 1.7, 0)); g.add(mesh(G.box(6.2, 1.3, 1.9), mat("#b57a48"), 0, 4.4, 0)); return g; },
    igloo() { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(2.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#f4fbff"), 0, 0, 0)); g.add(mesh(G.box(1.1, 1.0, 1.4), mat("#e3f1fb"), 0, 0.5, 2.0)); g.add(mesh(G.box(0.7, 0.7, 0.2), mat("#34506a"), 0, 0.4, 2.75)); return g; },
    tronc() { const g = new T.Group(); const l = mesh(G.cyl(0.5, 0.5, 4, 8), mat("#7a4f2a"), 0, 0.5, 0); l.rotation.z = Math.PI / 2; g.add(l); [-2, 2].forEach((x) => { const e = mesh(G.cyl(0.4, 0.4, 0.06, 8), mat("#d9b27a"), x, 0.5, 0); e.rotation.z = Math.PI / 2; g.add(e); }); return g; },
    cabane() { const g = new T.Group(); g.add(mesh(G.box(2.8, 1.9, 2.4), mat("#8a5a2a"), 0, 0.95, 0)); const r = mesh(G.cone(2.4, 1.5, 4), mat("#a33a2a"), 0, 2.65, 0); r.rotation.y = Math.PI / 4; g.add(r); g.add(mesh(G.box(0.6, 1.1, 0.1), mat("#3a2412"), 0, 0.55, 1.22)); return g; },
    geyser() { const g = new T.Group(); g.add(mesh(G.cone(1.6, 1.3, 8), mat("#3a2a30"), 0, 0.65, 0)); g.add(mesh(G.cyl(0.25, 0.7, 4.2, 8), mat("#ff9a3a", { emissive: col("#ff6a1a"), emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), 0, 3.3, 0)); return g; },
    obelisque() { const g = new T.Group(); g.add(mesh(G.cyl(0.55, 1.0, 6.5, 4), mat("#3a2a40"), 0, 3.25, 0)); g.add(mesh(G.cone(0.55, 1.1, 4), mat("#ff7a3a", { emissive: col("#ff5a1a"), emissiveIntensity: 0.8 }), 0, 7.0, 0)); return g; },
    cupcake() { const g = new T.Group(); g.add(mesh(G.cyl(1.0, 0.75, 1.0, 12), mat("#ff9ad0"), 0, 0.5, 0)); g.add(mesh(G.sph(1.1, 12, 8), mat("#fff0f8"), 0, 1.4, 0)); g.add(mesh(G.sph(0.32, 8, 6), mat("#ff3a5a"), 0, 2.45, 0)); return g; },
    donut() { const g = new T.Group(); const a = mesh(new T.TorusGeometry(1.2, 0.55, 8, 16), mat("#f5a35a"), 0, 1.0, 0); a.rotation.x = Math.PI / 2; g.add(a); const b = mesh(new T.TorusGeometry(1.2, 0.5, 8, 16), mat("#ff7ac0"), 0, 1.2, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 1, 0.7); g.add(b); return g; },
    anneau() { const g = new T.Group(); const r = mesh(new T.TorusGeometry(2.4, 0.2, 6, 24), mat("#5affd8", { emissive: col("#2affc8"), emissiveIntensity: 1 }), 0, 4.2, 0); g.add(r); g.add(mesh(G.cyl(0.1, 0.14, 2, 6), mat("#2a2470"), 0, 1, 0)); return g; },
    tour() { const g = new T.Group(); g.add(mesh(G.cyl(0.7, 0.95, 10, 8), mat("#241a6a", { emissive: col("#3a2aa0"), emissiveIntensity: 0.5 }), 0, 5, 0)); g.add(mesh(G.sph(0.9, 8, 6), mat("#ff4a8a", { emissive: col("#ff2a7a"), emissiveIntensity: 0.9 }), 0, 10.6, 0)); return g; },
    immeuble() { const g = new T.Group(); const h = 14 + Math.random() * 30, w = 6 + Math.random() * 4; const tone = ["#b9b2a4", "#9aa3aa", "#c8c2b6", "#8d8a86", "#a88d78"][Math.floor(Math.random() * 5)]; const m = mat(tone), k = mat("#6f757c"); const win = (o, v) => { o.userData.win = v; return o; };
      g.add(mesh(G.box(w + 0.7, 3.2, w * 0.9 + 0.7), mat("#5d636b"), 0, 1.6, 0)); g.add(win(mesh(G.box(w, h, w * 0.9), m, 0, h / 2 + 3.2, 0), 1)); g.add(mesh(G.box(w + 0.35, 0.5, w * 0.9 + 0.35), k, 0, h + 3.4, 0));
      if (h > 26) { const h2 = 5 + Math.random() * 9; g.add(win(mesh(G.box(w * 0.66, h2, w * 0.6), m, 0, h + 3.6 + h2 / 2, 0), 1)); g.add(mesh(G.cyl(0.07, 0.1, 5, 5), k, w * 0.15, h + h2 + 6, 0)); } else { g.add(mesh(G.box(w * 0.34, 1.6, w * 0.3), k, w * 0.18, h + 4.4, 0)); g.add(mesh(G.cyl(0.8, 0.8, 1.5, 9), k, -w * 0.2, h + 4.4, w * 0.1)); } return g; },
    tourverre() { const g = new T.Group(); const h = 32 + Math.random() * 26; const c = mat("#7f8c97"); const t = mesh(G.cyl(3.6, 4.2, h, 8), c, 0, h / 2, 0); t.userData.win = 2; g.add(t); g.add(mesh(G.cyl(3.85, 3.75, 0.7, 8), mat("#5b646d"), 0, h + 0.2, 0)); g.add(mesh(G.cyl(1.6, 2.4, 2.2, 8), c, 0, h + 1.5, 0)); g.add(mesh(G.cyl(0.1, 0.2, 8, 6), mat("#c6ccd2"), 0, h + 6, 0)); g.add(mesh(G.sph(0.35, 6, 5), mat("#ff4a4a", { emissive: col("#ff2a2a"), emissiveIntensity: 1 }), 0, h + 10, 0)); return g; },
    panneau() { const g = new T.Group(); g.add(mesh(G.cyl(0.25, 0.3, 7, 6), mat("#8a96a4"), 0, 3.5, 0)); g.add(mesh(G.box(8.5, 3.9, 0.3), mat("#2c3138"), 0, 8.4, 0)); g.add(mesh(G.box(8, 3.4, 0.4), mat(["#21c5e8", "#ff4a8a", "#ffcf33"][Math.floor(Math.random() * 3)], { emissive: col("#ffffff"), emissiveIntensity: 0.15 }), 0, 8.4, 0)); return g; },
    antenne() { const g = new T.Group(); g.add(mesh(G.cyl(0.4, 1.4, 18, 4), mat("#c8ccd2"), 0, 9, 0)); [5, 10, 15].forEach((y) => g.add(mesh(G.box(3 - y * 0.12, 0.2, 0.2), mat("#9aa0aa"), 0, y, 0))); g.add(mesh(G.sph(0.45, 6, 5), mat("#ff4a4a", { emissive: col("#ff2a2a"), emissiveIntensity: 1 }), 0, 18.4, 0)); return g; },
    palmier2() { const g = new T.Group(); const tr = mesh(G.cyl(0.3, 0.45, 8, 6), mat("#7a5a32"), 0, 4, 0); g.add(tr); for (let i = 0; i < 7; i++) { const piv = new T.Group(); piv.position.set(0, 8, 0); piv.rotation.y = (i / 7) * 6.28; const leaf = mesh(G.cone(0.7, 4.6, 4), mat(i % 2 ? "#1f8a3a" : "#2fa84a"), 2.0, -0.5, 0); leaf.scale.set(1, 1, 0.25); leaf.rotation.z = -1.3; piv.add(leaf); g.add(piv); } return g; },
    fougere() { const g = new T.Group(); for (let i = 0; i < 6; i++) { const f = mesh(G.cone(0.5, 2.4, 4), mat("#2f9a45"), 0, 1.0, 0); f.rotation.z = 0.9; const piv = new T.Group(); piv.rotation.y = i * 1.05; piv.add(f); f.position.x = 0.9; g.add(piv); } return g; },
    temple() { const g = new T.Group(); const c = mat("#9a9a7a"); [[7, 1.6], [5.4, 1.6], [3.8, 1.6]].forEach(([w, h], k) => g.add(mesh(G.box(w, h, w), k % 2 ? mat("#8a8a6a") : c, 0, 0.8 + k * 1.6, 0))); g.add(mesh(G.box(2.2, 2, 2.2), mat("#7a7a5a"), 0, 5.8, 0)); g.add(mesh(G.box(1.2, 1.4, 0.3), mat("#2a2a20"), 0, 0.7, 3.55)); g.add(mesh(G.sph(1.0, 6, 5), mat("#3a8a3a"), 2.6, 3.4, 2.6)); return g; },
    bambou() { const g = new T.Group(); for (let i = 0; i < 5; i++) { const h = 6 + Math.random() * 4; const x = (Math.random() - 0.5) * 2.4, z = (Math.random() - 0.5) * 2.4; g.add(mesh(G.cyl(0.18, 0.2, h, 6), mat("#8ac04a"), x, h / 2, z)); g.add(mesh(G.cone(0.6, 1.4, 4), mat("#3fa84a"), x, h, z)); } return g; },
    cheminee() { const g = new T.Group(); g.add(mesh(G.box(9, 6, 7), mat("#8a6a5a"), 0, 3, 0)); g.add(mesh(G.cyl(1.0, 1.4, 20, 10), mat("#9a5a4a"), 2.5, 10, 0)); [14, 18].forEach((y) => g.add(mesh(G.cyl(1.1, 1.1, 0.6, 10), mat("#f2f2f2"), 2.5, y, 0))); g.add(mesh(G.sph(2.2, 8, 6), mat("#d8d4d0", { transparent: true, opacity: 0.7 }), 2.5, 22, 0)); return g; },
    grue() { const g = new T.Group(); const y = mat("#ffb21a"); g.add(mesh(G.box(1.2, 22, 1.2), y, 0, 11, 0)); g.add(mesh(G.box(18, 1.0, 1.0), y, 4, 22, 0)); g.add(mesh(G.box(2.4, 2, 2.4), mat("#3a3a40"), -4, 21, 0)); g.add(mesh(G.cyl(0.05, 0.05, 9, 4), mat("#222222"), 11, 17.5, 0)); g.add(mesh(G.box(1.6, 1.2, 1.6), mat("#d94a3a"), 11, 12.6, 0)); return g; },
    conteneur() { const g = new T.Group(); const cs = ["#d94a3a", "#2a7ad1", "#3aa653", "#f2c230", "#8a55c8"]; const k = 1 + Math.floor(Math.random() * 3); for (let q = 0; q < k; q++) g.add(mesh(G.box(6, 2.6, 2.4), mat(cs[Math.floor(Math.random() * cs.length)]), (Math.random() - 0.5) * 0.6, 1.3 + q * 2.6, (Math.random() - 0.5) * 0.4)); return g; },
    cuve() { const g = new T.Group(); g.add(mesh(G.cyl(3.2, 3.2, 8, 14), mat("#c8ccd2", { metalness: 0.3, roughness: 0.4 }), 0, 4, 0)); g.add(mesh(G.sph(3.2, 14, 6), mat("#c8ccd2", { metalness: 0.3, roughness: 0.4 }), 0, 8, 0)); g.add(mesh(G.cyl(3.25, 3.25, 0.6, 14), mat("#ffb21a"), 0, 3, 0)); return g; },
    grandeRoue() { const g = new T.Group(); const R = 11; g.add(mesh(new T.TorusGeometry(R, 0.35, 6, 32), mat("#ff4a8a"), 0, R + 3, 0)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; const sp = mesh(G.box(0.2, R, 0.2), mat("#f2f2f2"), Math.cos(a) * R / 2, R + 3 + Math.sin(a) * R / 2, 0); sp.rotation.z = a + Math.PI / 2; g.add(sp); g.add(mesh(G.box(1.6, 1.4, 1.6), mat(["#ffcf33", "#21c5e8", "#7ac943"][i % 3]), Math.cos(a) * R, R + 1.8 + Math.sin(a) * R, 0)); } [-1, 1].forEach((o) => { const l = mesh(G.box(0.5, R + 4, 0.5), mat("#c8c8d0"), o * 3, (R + 3) / 2, 0); l.rotation.z = o * 0.22; g.add(l); }); return g; },
    chapiteau() { const g = new T.Group(); g.add(mesh(G.cyl(5, 5, 4, 12), mat("#ff3a6a"), 0, 2, 0)); for (let i = 0; i < 12; i += 2) { const s2 = mesh(G.box(0.4, 4.02, 2.7), mat("#ffffff"), Math.cos(i / 12 * 6.28) * 5, 2, Math.sin(i / 12 * 6.28) * 5); s2.rotation.y = -i / 12 * 6.28; g.add(s2); } g.add(mesh(G.cone(5.6, 4.2, 12), mat("#ffd23f"), 0, 6.1, 0)); g.add(mesh(G.cyl(0.08, 0.08, 2, 4), mat("#ffffff"), 0, 9, 0)); g.add(mesh(G.box(1.2, 0.7, 0.05), mat("#ff3a6a"), 0.6, 9.6, 0)); return g; },
    ballons() { const g = new T.Group(); const cs = ["#ff3a6a", "#ffd23f", "#21c5e8", "#7ac943", "#b45aff"]; for (let i = 0; i < 7; i++) { const x = (Math.random() - 0.5) * 3, z = (Math.random() - 0.5) * 3, h = 5 + Math.random() * 3; g.add(mesh(G.cyl(0.02, 0.02, h, 3), mat("#ffffff"), x * 0.5, h / 2, z * 0.5)); const b = mesh(G.sph(0.8, 8, 6), mat(cs[i % cs.length], { roughness: 0.3 }), x, h + 0.7, z); b.scale.y = 1.2; g.add(b); } return g; },
    manege() { const g = new T.Group(); g.add(mesh(G.cyl(5, 5, 0.6, 16), mat("#ffd23f"), 0, 0.3, 0)); g.add(mesh(G.cyl(0.4, 0.4, 4.6, 8), mat("#f2f2f2"), 0, 2.6, 0)); g.add(mesh(G.cone(5.5, 2.2, 16), mat("#21c5e8"), 0, 5.8, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.add(mesh(G.cyl(0.08, 0.08, 4.4, 4), mat("#ffffff"), Math.cos(a) * 3.6, 2.6, Math.sin(a) * 3.6)); g.add(mesh(G.box(1.2, 0.9, 0.6), mat(["#ff3a6a", "#7ac943", "#b45aff"][i % 3]), Math.cos(a) * 3.6, 1.6 + (i % 2) * 0.6, Math.sin(a) * 3.6)); } return g; },
    dune() { const g = new T.Group(); const m = mesh(G.sph(6, 12, 6), mat("#e9b868"), 0, -2.2, 0); m.scale.set(1.6, 0.55, 1); g.add(m); const m2 = mesh(G.sph(4, 10, 6), mat("#f0c878"), 5, -1.6, 2); m2.scale.set(1.4, 0.5, 1); g.add(m2); return g; },
    pylon() { const g = new T.Group(); g.add(mesh(G.cyl(0.3, 0.45, 9, 6), mat("#2a2470", { emissive: col("#3a2aa0"), emissiveIntensity: 0.5 }), 0, 4.5, 0)); const r = mesh(new T.TorusGeometry(1.0, 0.12, 6, 14), mat("#5affd8", { emissive: col("#5affd8"), emissiveIntensity: 0.9 }), 0, 8.5, 0); r.rotation.x = Math.PI / 2; g.add(r); g.add(mesh(G.sph(0.5, 8, 6), mat("#ff4a8a", { emissive: col("#ff4a8a"), emissiveIntensity: 1 }), 0, 9.6, 0)); return g; },
    // volcan
    volcanCone() { const g = new T.Group(); g.add(mesh(G.cone(9, 11, 9), mat("#3a2a2c"), 0, 5.5, 0)); g.add(mesh(G.cone(3.2, 1.6, 9), mat("#ff6a1a", { emissive: col("#ff4a0a"), emissiveIntensity: 1 }), 0, 10.6, 0)); const f = mesh(G.cyl(0.6, 2.4, 6, 8), mat("#ff8a2a", { emissive: col("#ff5a10"), emissiveIntensity: 0.9 }), 3.2, 4.2, 1.5); f.rotation.z = 0.55; g.add(f); return g; },
    fumerolle() { const g = new T.Group(); g.add(mesh(G.cone(1.2, 0.9, 7), mat("#4a3a3a"), 0, 0.45, 0)); [1.6, 2.8, 4.2].forEach((y, k) => g.add(mesh(G.sph(0.7 + k * 0.35, 7, 5), mat("#9a8a86", { transparent: true, opacity: 0.55 - k * 0.12 }), k * 0.3, y, 0))); return g; },
    // fonds marins
    corail() { const g = new T.Group(); const c = ["#ff6a8a", "#ff9a4a", "#b45aff", "#ffd23f"][Math.floor(Math.random() * 4)]; for (let i = 0; i < 6; i++) { const h = 1.4 + Math.random() * 2.2; const b = mesh(G.cyl(0.18, 0.3, h, 6), mat(c), (Math.random() - 0.5) * 2, h / 2, (Math.random() - 0.5) * 2); b.rotation.z = (Math.random() - 0.5) * 0.6; b.rotation.x = (Math.random() - 0.5) * 0.6; g.add(b); g.add(mesh(G.sph(0.32, 6, 5), mat(c), b.position.x, h, b.position.z)); } return g; },
    algue() { const g = new T.Group(); for (let i = 0; i < 4; i++) { const h = 3 + Math.random() * 4; const m = mesh(G.cyl(0.08, 0.22, h, 5), mat(i % 2 ? "#2f9a5a" : "#4ab86a"), (Math.random() - 0.5) * 1.6, h / 2, (Math.random() - 0.5) * 1.6); m.rotation.z = (Math.random() - 0.5) * 0.35; g.add(m); } return g; },
    coquillage() { const g = new T.Group(); const m = mesh(new T.SphereGeometry(1.0, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat("#ffd8c8"), 0, 0, 0); m.scale.set(1.2, 0.8, 1); g.add(m); for (let i = -2; i <= 2; i++) { const r = mesh(G.box(0.08, 0.9, 1.9), mat("#f0b0a0"), i * 0.4, 0.35, 0); g.add(r); } return g; },
    epave() { const g = new T.Group(); const w = mat("#6a4a32"); const hull = mesh(G.box(9, 3, 3.4), w, 0, 1.2, 0); hull.rotation.z = 0.22; g.add(hull); const mast = mesh(G.cyl(0.25, 0.3, 8, 6), mat("#5a3a22"), 1, 5, 0); mast.rotation.z = 0.5; g.add(mast); g.add(mesh(G.box(3.2, 0.4, 3.0), mat("#7a5a3a"), -2.5, 2.9, 0)); return g; },
    // orage
    arbreMort() { const g = new T.Group(); const w = mat("#3a3230"); g.add(mesh(G.cyl(0.25, 0.45, 5, 5), w, 0, 2.5, 0)); [[0.9, 4, 0.7], [-0.8, 3.4, -0.8], [0.4, 4.6, -1.0]].forEach(([x, y, r]) => { const br = mesh(G.cyl(0.08, 0.16, 2.2, 4), w, x * 0.6, y, 0); br.rotation.z = r; g.add(br); }); return g; },
    pylone() { const g = new T.Group(); const m2 = mat("#6a7280"); [-1, 1].forEach((x) => { const l = mesh(G.box(0.3, 14, 0.3), m2, x * 1.2, 7, 0); l.rotation.z = -x * 0.08; g.add(l); }); [5, 9, 12.5].forEach((y) => g.add(mesh(G.box(5 - y * 0.18, 0.25, 0.25), m2, 0, y, 0))); return g; },
    grange() { const g = new T.Group(); g.add(mesh(G.box(6, 4, 5), mat("#6a2a24"), 0, 2, 0)); const r = mesh(G.cone(4.4, 2.6, 4), mat("#2a2a30"), 0, 5.3, 0); r.rotation.y = Math.PI / 4; g.add(r); g.add(mesh(G.box(1.6, 2.4, 0.1), mat("#ffd27a", { emissive: col("#ffb84a"), emissiveIntensity: 0.9 }), 0, 1.2, 2.52)); return g; },
    haie() { const g = new T.Group(); [[-3, 0.9], [0, 1.1], [3, 0.95]].forEach(([x, h], k) => { const m = mesh(G.box(3.1, h + 0.6, 1.5), mat(k % 2 ? "#4f7f35" : "#5a8a3a"), x, (h + 0.6) / 2, 0); g.add(m); g.add(mesh(G.sph(0.95, 6, 5), mat("#628f3e"), x, h + 0.45, 0)); }); return g; },
    poteau() { const g = new T.Group(); g.add(mesh(G.cyl(0.14, 0.18, 7.2, 6), mat("#6a5238"), 0, 3.6, 0)); g.add(mesh(G.box(2.2, 0.14, 0.14), mat("#5a432b"), 0, 6.6, 0)); g.add(mesh(G.box(1.5, 0.12, 0.12), mat("#5a432b"), 0, 5.9, 0)); return g; },
    sapin(bid) { const g = new T.Group(); const snow = bid === "neige"; g.add(mesh(G.cyl(0.22, 0.32, 1.6, 5), mat("#4a3524"), 0, 0.8, 0)); [[1.9, 3.0, 2.2], [1.5, 2.6, 3.8], [1.0, 2.2, 5.2], [0.55, 1.6, 6.5]].forEach(([r, h, y], q) => g.add(mesh(G.cone(r, h, 6), mat(snow ? (q % 2 ? "#e4eeee" : "#bcd0cb") : "#1f4a2a"), 0, y, 0))); return g; },
    meule() { const g = new T.Group(); g.add(mesh(G.cyl(1.7, 1.7, 1.5, 12), mat("#d9b957"), 0, 0.75, 0)); g.add(mesh(G.cone(1.7, 1.4, 12), mat("#cfae4a"), 0, 2.2, 0)); return g; },
    paratonnerre() { const g = new T.Group(); g.add(mesh(G.cyl(0.12, 0.2, 11, 5), mat("#9aa0aa"), 0, 5.5, 0)); g.add(mesh(G.cone(0.25, 1.2, 5), mat("#c8ccd2"), 0, 11.6, 0)); g.add(mesh(G.sph(0.35, 6, 5), mat("#bfe0ff", { emissive: col("#8ac8ff"), emissiveIntensity: 1 }), 0, 12.3, 0)); return g; },
  };
  // palette réaliste du rallye pour les arbres, rochers et cactus des modèles Kenney, dont les couleurs d'origine sont trop pastel
  const RP = {
    jungle: { bark: "#4a3524", leaf: ["#2c6a32", "#3a7d36", "#255a2d", "#4a8a3a"], rock: ["#77716a", "#68635c", "#857f74"] },
    neige: { bark: "#43332a", leaf: ["#27503a", "#2f5c42", "#21463a"], rock: ["#8a9199", "#757c86", "#9aa1a8"] },
    dunes: { bark: "#5f4328", leaf: ["#6d7a3a", "#7e8a43", "#5f6c33"], rock: ["#b48e5a", "#a37f4f", "#c29d68"], cactus: ["#4f853f", "#5c9248"] },
    orage: { bark: "#2f2218", leaf: ["#22402a", "#1d3824", "#2a4c32"], rock: ["#55565e", "#484952", "#62636c"] },
    foret: { bark: "#4a3524", leaf: ["#245c2c", "#2d6a30", "#1f4f27", "#3b7a33"], rock: ["#77716a", "#68635c", "#857f74"] },
    campagne: { bark: "#5a4430", leaf: ["#5a8a3a", "#6b9a44", "#4f7f35", "#7aa84e"], rock: ["#9a958a", "#8a857a", "#a8a398"] },
    montagne: { bark: "#43332a", leaf: ["#27503a", "#2f5c42", "#21463a"], rock: ["#716d65", "#625f58", "#7f7b72"] },
    falaise: { bark: "#43332a", leaf: ["#3b5a3a", "#466843", "#2f4d33"], rock: ["#867d6c", "#756c5c", "#968c7a"] },
  };
  RP.neige = { bark: "#4a3a30", leaf: ["#b9cfc9", "#cbdcd6", "#a7c0b8"], rock: ["#aeb7be", "#9ea8b0", "#c0c8cf"] };
  const RPC = {}; const rpc = (hex) => RPC[hex] || (RPC[hex] = new T.Color(hex));
  function rallyTint(vk, p, biomeId, d, out) {
    const pal = RP[biomeId]; if (!pal) { out.copy(p.c); return; }
    const h = Math.abs(Math.floor(d.x * 7.3 + d.z * 3.1)); let hex;
    if (/^(rock|stone)/.test(vk)) hex = pal.rock[h % pal.rock.length];
    else if (/^cactus/.test(vk)) hex = (pal.cactus || pal.leaf)[h % (pal.cactus || pal.leaf).length];
    else hex = p.role === "wood" ? pal.bark : pal.leaf[h % pal.leaf.length];
    out.copy(rpc(hex)); const j = 0.88 + 0.24 * (((h * 37) % 100) / 100); out.multiplyScalar(j);
  }
  // le décor est découpé en carrés de 128 m. Chaque carré est un maillage à part, caché quand il est au-delà de la brume. Sinon toute la forêt serait dessinée à chaque image, ombres comprises
  function bakeDecor(list, biomeId) {
    if (list.length < 40) return bakeDecorOne(list, biomeId, null);
    const cells = {}; list.forEach((d) => { const k = Math.floor(d.x / 128) + "," + Math.floor(d.z / 128); (cells[k] = cells[k] || []).push(d); });
    const g = new T.Group(); let mat = null;
    Object.keys(cells).forEach((k) => { const m = bakeDecorOne(cells[k], biomeId, mat); mat = m.material; PicuiteGL.center(m); g.add(m); });
    g.userData.chunks = g.children.slice(); return g;
  }
  function disposeDecor(g) { if (!g) return; if (g.userData && g.userData.chunks) g.userData.chunks.forEach((m) => m.geometry.dispose()); else if (g.geometry) g.geometry.dispose(); }
  function cullDecor(g, x, z) { const ch = g && g.userData && g.userData.chunks; if (!ch) return; for (let i = 0; i < ch.length; i++) { const sp = ch[i].geometry.boundingSphere; ch[i].visible = !sp || Math.hypot(x - ch[i].position.x, z - ch[i].position.z) - sp.radius < 345; } }
  function bakeDecorOne(list, biomeId, sharedMat) {
    const pos = [], cols = [], wins = []; const cache = {}; const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pv = new T.Vector3(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), c = new T.Color();
    const MD = window.ZoomModels && ZoomModels.decoReady ? ZoomModels : null;
    list.forEach((d) => {
      // modèle Kenney quand il existe pour ce décor, choisi parmi ses variantes d'après la position
      const vars = MD && MD.DECOR_MAP[d.k]; if (vars) { const vk = vars[Math.abs(Math.floor(d.x * 7 + d.z * 13)) % vars.length]; const parts = MD.decoParts(vk); if (parts) { pv.set(d.x, d.y != null ? d.y : View.track.groundY, d.z); q.setFromAxisAngle(up, d.r); sc.setScalar(0.75 + d.s * 0.3); m4.compose(pv, q, sc); parts.forEach((p) => { const mm = new T.Matrix4().multiplyMatrices(m4, p.mw); const a = p.geo.attributes.position; const pc = View.track.rally ? (rallyTint(vk, p, d.zi != null && View.track.zones ? View.track.zones[d.zi].id : biomeId, d, c), c) : p.c; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(mm); pos.push(v.x, v.y, v.z); cols.push(pc.r, pc.g, pc.b); wins.push(0); } }); return; } }
      const zid = d.zi != null && View.track.zones ? View.track.zones[d.zi].id : biomeId; const ck = d.k + "|" + zid; const fn = DECOR[d.k] || DECOR.rock; if (!cache[ck]) { const g = fn(zid); g.updateMatrixWorld(true); const parts = []; g.traverse((o) => { if (o.isMesh) { const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; const cc = o.material.color.clone(); if (o.material.emissive) cc.add(o.material.emissive.clone().multiplyScalar(o.material.emissiveIntensity || 0)); parts.push({ geo, mw: o.matrixWorld.clone(), c: cc, w: o.userData.win || 0 }); } }); cache[ck] = parts; }
      pv.set(d.x, d.y != null ? d.y : View.track.groundY, d.z); q.setFromAxisAngle(up, d.r); sc.setScalar(d.s); m4.compose(pv, q, sc);
      cache[ck].forEach((p) => { const mm = new T.Matrix4().multiplyMatrices(m4, p.mw); const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(mm); pos.push(v.x, v.y, v.z); cols.push(p.c.r, p.c.g, p.c.b); wins.push(p.w); } });
    });
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
    geo.computeVertexNormals(); const city = biomeId === "megapole"; if (city) geo.setAttribute("aWin", new T.Float32BufferAttribute(wins, 1)); const bk = BK[biomeId] || BK.neon; const m = new T.Mesh(geo, sharedMat || pb(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }), bk.deco, { scale: 0.34, n: 0.7, r: 0.2, a: 0.22, win: city })); m.castShadow = true; return m;
  }

  // ---------- textures ----------
  function bannerTexture(text, a, b) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 96; const g = c.getContext("2d");
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 32, j * 32, 32, 32); }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(96, 14, 320, 68); g.fillStyle = "#fff"; g.font = "700 52px Fredoka, Trebuchet MS, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 50);
    return CT(c);
  }
  function chevTexture(bg, fg) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d"); g.fillStyle = bg || "#ff9a1a"; g.fillRect(0, 0, 128, 128); g.strokeStyle = fg || "#fff3a0"; g.lineWidth = 14; g.lineCap = "round"; g.lineJoin = "round";
    for (let i = 0; i < 3; i++) { const y = 112 - i * 40; g.beginPath(); g.moveTo(22, y); g.lineTo(64, y - 30); g.lineTo(106, y); g.stroke(); }
    return CT(c);
  }
  // marquage au sol d'un carrefour, des hachures jaunes dans un cadre
  function junctionTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,210,63,0.9)"; g.lineWidth = 10; g.strokeRect(8, 8, 240, 240);
    g.lineWidth = 7; for (let k = -256; k < 512; k += 36) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke(); }
    const t = CT(c); return t;
  }
  // panneau du raccourci
  function signTexture(text, bg, fg) {
    const c = document.createElement("canvas"); c.width = 320; c.height = 120; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 320, 120); g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(6, 6, 308, 108);
    g.fillStyle = fg; let fs = 46; g.font = "bold " + fs + "px system-ui, sans-serif"; while (g.measureText(text).width > 280 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 160, 62); return CT(c);
  }
  function hazardTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 48; const g = c.getContext("2d"); g.fillStyle = "#ffcf33"; g.fillRect(0, 0, 256, 48); g.fillStyle = "#1c1c22";
    for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * 28, 48); g.lineTo(i * 28 + 14, 48); g.lineTo(i * 28 + 62, 0); g.lineTo(i * 28 + 48, 0); g.closePath(); g.fill(); }
    return CT(c);
  }
  // flèche de virage posée à l'extérieur, elle pointe du côté où la route tourne
  function turnTexture(dir) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 160; const g = c.getContext("2d"); g.fillStyle = "#1c1c22"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#ffcf33"; g.lineWidth = 7; g.strokeRect(6, 6, 244, 148);
    g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#ffcf33";
    for (let k = 0; k < 2; k++) { const x0 = 78 + k * 56; g.beginPath(); if (dir > 0) { g.moveTo(x0 + 34, 40); g.lineTo(x0, 80); g.lineTo(x0 + 34, 120); } else { g.moveTo(x0, 40); g.lineTo(x0 + 34, 80); g.lineTo(x0, 120); } g.stroke(); }
    return CT(c);
  }
  function labelTexture(text) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "rgba(0,0,0,0.55)"; const r = 24; g.beginPath(); g.moveTo(r, 4); g.arcTo(252, 4, 252, 60, r); g.arcTo(252, 60, 4, 60, r); g.arcTo(4, 60, 4, 4, r); g.arcTo(4, 4, 252, 4, r); g.fill();
    g.fillStyle = "#fff"; g.font = "700 32px Fredoka, Trebuchet MS, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 34); return CT(c);
  }

  // ---------- circuit ----------
  function clearTrack() {
    if (group) { scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    group = new T.Group(); scene.add(group); gates = [];
    Object.values(View.cars).forEach((c) => scene.remove(c.root)); View.cars = {};
  }
  // le rallye a son propre monde, un paysage continu fait par chemin3d.js. Aucune pièce de circuit n'y est posée
  function loadNature(tr) {
    if (window.ZoomModels) ZoomModels.amb.value.setRGB(0, 0, 0); const N = ZoomChemin3D; const B = Object.assign({}, Track.BIOMES[tr.biome], { sky: N.sky(tr.zones[0].id) }); clearTrack(); clearMarks(); PicuiteGL.sky(scene, document.getElementById("gl-host"), B.sky[0], B.sky[1], T); postSky(B);
    scene.fog = new T.Fog(col(B.fog), 60, 300); if (window.ZoomPBR && ZoomPBR.on) ZoomPBR.env(renderer, scene, B); else scene.environment = null; hemi.intensity = 0.5; sun.intensity = 1.6; baseHemi = hemi.intensity; flashT = 0; stars = null; lavaM = null; groundM = null; movers = []; ringsM = [];
    renderer.toneMappingExposure = 1.0; if (finalPass) finalPass.uniforms.exposure.value = 1.0;
    group.add(N.build(tr, { renderer, quality: View.quality })); gates = N.gates().slice(); decorMesh = null; trackside = null; buildSky(B, tr); batchTrack(); camInit = false; View.resetFollow();
  }
  if (window.ZoomChemin3D) ZoomChemin3D.onReady = () => { if (View.track && View.track.chemin && renderer) loadNature(View.track); };
  // le mode course a son moteur d'image, piste3d.js et mondes.js
  function loadPiste(tr) {
    const N = ZoomPiste3D, th = N.theme(tr.biome); const B = Object.assign({}, Track.BIOMES[tr.biome], { sky: [th.top, th.hor], sun: th.sunC, ground: th.gnd }); clearTrack(); clearMarks(); PicuiteGL.sky(scene, document.getElementById("gl-host"), th.top, th.hor, T); postSky(B); if (bloom) { bloom.strength = th.bloom[0]; bloom.threshold = th.bloom[1]; }
    scene.fog = new T.Fog(col(th.fog), th.near, th.far); camera.far = 2600; camera.updateProjectionMatrix(); if (window.ZoomPBR && ZoomPBR.on) ZoomPBR.env(renderer, scene, B); else scene.environment = null;
    if (window.ZoomModels) { const A = ZoomModels.amb.value; if (window.ZoomPBR && ZoomPBR.on) A.setRGB(0, 0, 0); else A.set(th.amb).multiplyScalar(th.ambI * 0.55).addScalar(0.12); } hemi.color.set(th.amb); hemi.groundColor.set(th.gnd); hemi.intensity = 0; baseHemi = 0; sun.color.set(th.sunC); sun.intensity = th.sunI; flashT = 0; stars = null; lavaM = null; groundM = null; movers = []; ringsM = []; decorMesh = null; trackside = null; sky = null; cloudsG = null; amb = null;
    renderer.toneMappingExposure = th.exp; if (finalPass) finalPass.uniforms.exposure.value = th.exp;
    group.add(N.build(tr, { renderer, quality: View.quality })); gates = N.gates().slice(); ringsM = N.rings(); sunOff.set(th.sun[0], th.sun[1], th.sun[2]).normalize().multiplyScalar(130); camInit = false; View.resetFollow();
  }
  const sunOff = new T.Vector3(60, 90, -30);
  // Tout est préparé pendant l'arrivée sur le circuit. Matières, images et volumes sont envoyés d'un coup à la carte graphique, au lieu de l'être en pleine course quand ils entrent dans l'image, ce qui faisait des à-coups
  let warmT = 0;
  function warm() {
    if (!renderer || !View.track || !group) return; applyCalm(); const off = []; scene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; off.push(o); } }); const dr = [], hid = []; group.traverse((o) => { const g = o.geometry; if (g && g.drawRange.count !== Infinity) { dr.push([g, g.drawRange.count]); } if (o.isInstancedMesh && !o.visible && o.count > 0) { o.visible = true; hid.push(o); } });
    try { const v = new T.Vector4(); renderer.getViewport(v); if (composer && postOn) { const t = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType }); renderer.setRenderTarget(t); renderer.render(scene, camera); renderer.setRenderTarget(null); t.dispose(); composer.render(); } else { renderer.setViewport(0, 0, 8, 8); renderer.render(scene, camera); renderer.setViewport(v); } } catch (e) { console.warn("préparation", e); }
    off.forEach((o) => { o.frustumCulled = true; }); hid.forEach((o) => { o.visible = false; }); last = performance.now(); slowT = slowN = 0;
    const gl = renderer.getContext(); if (!gl.isContextLost() && (renderer.info.programs || []).some((p) => p.diagnostics && p.diagnostics.runnable === false)) PicuiteGL.fail("une matière refusée par la carte graphique");
  }
  // la carte graphique a redémarré. On remet le circuit en place, un cran plus léger, sans quitter la course
  function revive() { if (!View.track) return; if (View.quality !== "high") calm = Math.min(CALM.length - 1, calm + 1); setupPost(); applyCalm(true); if (window.ZoomChemin3D) ZoomChemin3D.forget(); View.loadTrack(View.track); }
  View.loadTrack = function (tr) {
    clearTimeout(warmT); warmT = setTimeout(warm, 60); calmLock = false; View.decorShadow = true;
    if (window.ZoomModels) { const CA = window.ZoomCar; if (CA) ZoomModels.need(CA.orderFor(tr.chemin || tr.rally ? "rallye" : "circuit")); if (!tr.chemin && !tr.piste && View.quality !== "low") ZoomModels.needDeco(); }
    slowT = slowN = 0; if (tr.piste && window.ZoomPiste3D) { View.track = tr; loadPiste(tr); return; } if (camera.far !== 900) { camera.far = 900; camera.updateProjectionMatrix(); } sunOff.set(60, 90, -30);
    View.track = tr; if (tr.chemin && window.ZoomChemin3D) { loadNature(tr); return; } const B = Track.BIOMES[tr.biome]; clearTrack();
    PicuiteGL.sky(scene, document.getElementById("gl-host"), B.sky[0], B.sky[1], T); postSky(B); clearMarks();
    scene.fog = tr.chemin ? new T.Fog(col(B.fog), 70, 330) : new T.Fog(col(B.fog), B.water ? 25 : B.storm ? 60 : 90, B.water ? 210 : B.storm ? 320 : B.stars ? 420 : 380); hemi.color.set(B.amb); hemi.groundColor.set(B.ground); sun.color.set(B.sun); hemi.intensity = B.storm ? 0.75 : B.water ? 0.85 : 0.9; sun.intensity = B.storm ? 0.5 : B.water ? 0.75 : 0.95; baseHemi = hemi.intensity; flashT = 0; nextFlash = 4 + Math.random() * 5;
    // reflets du ciel sur toutes les matières, et moins de lumière d'ambiance pour ne pas compter deux fois
    if (window.ZoomPBR && ZoomPBR.on) { ZoomPBR.env(renderer, scene, B); hemi.intensity *= 0.5; baseHemi = hemi.intensity; } else scene.environment = null;
    const BKi = BK[tr.biome] || BK.neon;
    { const ex = tr.chemin ? 1.0 : ({ neon: 1.05, megapole: 0.8, usine: 0.98, foraine: 0.92, volcan: 1.1, abysses: 1.1, jungle: 1.0, dunes: 0.88, neige: 0.78, orage: 1.2 })[tr.biome] || 1.05; renderer.toneMappingExposure = ex; if (finalPass) finalPass.uniforms.exposure.value = ex; }
    const n = tr.n, X = tr.x, Y = tr.y, Z = tr.z, H = tr.h, W = tr.w, FL = tr.flags, FG = Track.FLAG;
    // repère de chaque point. Au sol la droite est horizontale et le haut est vertical. Dans une zone sans gravité on prend le vrai repère 3D
    const MM = Track.magMap(tr).id; const RX = new Float32Array(n), RY = new Float32Array(n), RZ = new Float32Array(n), UX = new Float32Array(n), UY = new Float32Array(n), UZ = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const k = MM[i];
      if (k >= 0) { const fr = Track.frameAt(tr, tr.mags[k], i); RX[i] = fr.rx; RY[i] = fr.ry; RZ[i] = fr.rz; UX[i] = fr.ux; UY[i] = fr.uy; UZ[i] = fr.uz; }
      else { RX[i] = -Math.cos(H[i]); RY[i] = tr.bank ? tr.bank[i] : 0; RZ[i] = Math.sin(H[i]); UX[i] = 0; UY[i] = 1; UZ[i] = 0; }
    }
    // carrefours à niveau. Le second passage est posé un rien plus haut pour ne pas scintiller, et aucun mur ne barre le croisement
    const XS = new Uint8Array(n); (tr.xings || []).forEach((x) => { for (let i = Math.max(0, x.ja - 40); i <= Math.min(n - 1, x.jb + 40); i++) if (FL[i] & FG.XING) XS[i] = Math.abs(i - x.ja) <= Math.abs(i - x.jb) ? 1 : 2; });
    const XL = new Float32Array(n); for (let i = 0; i < n; i++) if (XS[i] === 2) XL[i] = 0.06;
    for (let i = 1; i < n - 1; i++) if (!XL[i] && (XS[i - 1] === 2 || XS[i + 1] === 2)) XL[i] = 0.03;
    // raccourcis. Les murs du détour que la voiture survole sont retirés
    const CS = new Uint8Array(n); (tr.cuts || []).forEach((c) => { const fx = Math.sin(c.h), fz = Math.cos(c.h); for (let i = c.lip; i <= c.land; i++) [1, -1].forEach((o, k) => { const px = X[i] + RX[i] * W[i] * o, pz = Z[i] + RZ[i] * W[i] * o; const d = (px - c.ax) * fx + (pz - c.az) * fz; const lat = Math.abs((px - c.ax) * -Math.cos(c.h) + (pz - c.az) * Math.sin(c.h) - (c.u0 + c.u1) / 2); if (d > -2 && d < c.D + 2 && lat < (c.u1 - c.u0) / 2 + 3.5) CS[i] |= 1 << k; }); });
    const hole = (i) => (FL[i] | FL[i + 1]) & FG.GAP, bare = (i) => (FL[i] | FL[i + 1]) & FG.NOWALL, inMag = (i) => MM[i] >= 0 || MM[i + 1] >= 0;
    const FM = Track.forkMap(tr), MV = Track.moverMap(tr), VW = tr.vw || new Array(n).fill(0);
    const inFork = (i) => FM[i] >= 0 && FM[i + 1] >= 0 && FM[i] === FM[i + 1];
    const moving = (i) => MV[i] >= 0 || MV[i + 1] >= 0;
    const roadCol = [col(B.road), col(B.road).multiplyScalar(1.2).lerp(col("#9a6a3a"), 0.55), col(B.iceCol || "#9fdcff"), col("#ff9a1a"), col("#7a6a3a"), col("#b45aff"), col(B.vergeCol || B.ground), col(B.road).multiplyScalar(0.55).lerp(col("#3a3a30"), 0.4)];
    const magCol = col(B.toy ? "#ff6a00" : B.water ? "#3ac8e8" : "#6a5ae0");
    const pos = [], cols = [], pbrA = [], lane = []; let curA = [0, 1, 1], curL = null;
    // pour chaque surface, la rugosité ajoutée, la force du relief et celle de la variation de couleur. La glace est lisse, la terre est rugueuse
    const AFS = [[0, 1, 1], [0.08, 1.7, 1.6], [-0.4, 0.15, 0.3], [-0.45, 0, 0], [0.1, 1.5, 1.3], [-0.45, 0, 0], [0.1, 2.0, 1.6], [-0.35, 0.3, 0.5]];
    const quad = (a, b, c, d, color, arr, carr) => { arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], c[0], c[1], c[2], b[0], b[1], b[2], d[0], d[1], d[2]); for (let k = 0; k < 6; k++) carr.push(color.r, color.g, color.b); if (arr === pos) for (let k = 0; k < 6; k++) { pbrA.push(curA[0], curA[1], curA[2]); if (curL) { const q = curL; lane.push(q[0], k === 0 || k === 2 || k === 3 ? q[2] : q[3]); if (k === 2 || k === 3 || k === 5) lane[lane.length - 2] = q[1]; } else lane.push(9, 0); } };
    const L = (i, o, up) => [X[i] + RX[i] * W[i] * o + UX[i] * (up || 0), Y[i] + XL[i] + RY[i] * W[i] * o + UY[i] * (up || 0), Z[i] + RZ[i] * W[i] * o + UZ[i] * (up || 0)];
    // point à la position latérale absolue u, avec une hauteur ajoutée
    const P = (i, u, up) => [X[i] + RX[i] * u, Y[i] + XL[i] + (MM[i] >= 0 ? 0 : RY[i] * u) + (up || 0), Z[i] + RZ[i] * u];
    const cc = new T.Color();
    const surfCol = (s, i) => { cc.copy(roadCol[s] || roadCol[0]).multiplyScalar(0.95 + 0.07 * (i % 2)); if (s === 3) cc.copy(i % 4 < 2 ? col("#ff9a1a") : col("#ffd84a")); if (s === 5) cc.copy(i % 4 < 2 ? col("#b45aff") : col("#ff7af0")); return cc; };
    // géométrie d'un embranchement à l'indice i, voies, terre-plein et hauteur de chaque voie
    const fgeo = (i) => { const f = tr.forks[FM[i]]; const g = Track.forkGeo(f, i); return { f, m: g.m, a0: g.a0, a1: g.a1, b0: g.b0, b1: g.b1, dA: Track.forkDy(f, 0, i), dB: Track.forkDy(f, 1, i) }; };
    const RAL = !!tr.rally; const RUT = [[1, 0.78, 0.9], [0.78, 0.52, 1.0], [0.52, 0.34, 1.05], [0.34, 0.1, 0.8], [0.1, -0.1, 1.08], [-0.1, -0.34, 0.8], [-0.34, -0.52, 1.05], [-0.52, -0.78, 1.0], [-0.78, -1, 0.9]];
    const plank = col("#8a6538");
    for (let i = 0; i < (tr.chemin ? 0 : n - 1); i++) {
      if (hole(i) || moving(i)) continue;
      const s = tr.surf[i]; surfCol(s, i); curA = AFS[s] || AFS[0];
      if (RAL && bare(i)) { cc.copy(plank).multiplyScalar(i % 2 ? 0.8 : 1.0); }
      if (inMag(i)) cc.lerp(magCol, 0.38).multiplyScalar(i % 6 < 3 ? 1.12 : 0.9);
      if (inFork(i)) {
        const g0 = fgeo(i), g1 = fgeo(i + 1);
        if (g0.m < 0.05 && g1.m < 0.05) { quad(L(i, 1), L(i + 1, 1), L(i, -1), L(i + 1, -1), cc.clone(), pos, cols); continue; }
        const core = (FL[i] & FG.FORK) !== 0;
        [0, 1].forEach((k) => { const ln = g0.f.lanes[k]; const ls = core && ln.s ? ln.s : s; const c2 = surfCol(ls, i).clone(); const u0a = k ? g0.b0 : g0.a0, u1a = k ? g0.b1 : g0.a1, u0b = k ? g1.b0 : g1.a0, u1b = k ? g1.b1 : g1.a1, da = k ? g0.dB : g0.dA, db = k ? g1.dB : g1.dA; quad(P(i, u1a, da), P(i + 1, u1b, db), P(i, u0a, da), P(i + 1, u0b, db), c2, pos, cols); });
        // dessus du terre-plein
        if (g0.m > 0.05) { const gc = col(B.vergeCol || B.ground).multiplyScalar(0.92 + 0.06 * (i % 2)); const top = Math.max(0, Math.min(g0.dA, g0.dB, g1.dA, g1.dB)) + 0.25; quad(P(i, g0.b0, top), P(i + 1, g1.b0, top), P(i, g0.a1, top), P(i + 1, g1.a1, top), gc, pos, cols); }
        continue;
      }
      // droite a gauche. Le cap croissant tourne à gauche
      if (RAL && s !== 3 && s !== 5 && s !== 7 && !bare(i) && !inMag(i)) { const base = cc.clone(); const vv = 0.94 + 0.12 * ((Math.sin(i * 0.9) + Math.sin(i * 0.37 + 1.7)) * 0.25 + 0.5); RUT.forEach(([o0, o1, k]) => { const c2 = base.clone().multiplyScalar(k * vv); quad(L(i, o0), L(i + 1, o0), L(i, o1), L(i + 1, o1), c2, pos, cols); }); }
      else { curL = s === 0 && !inMag(i) ? [1, -1, i * tr.step, (i + 1) * tr.step] : null; quad(L(i, 1), L(i + 1, 1), L(i, -1), L(i + 1, -1), cc.clone(), pos, cols); curL = null; }
      // bas-côtés
      if (VW[i] > 0.05 || VW[i + 1] > 0.05) { curA = AFS[6]; const vc = col(B.vergeCol || B.ground).multiplyScalar(0.9 + 0.08 * ((i >> 1) % 2)); [1, -1].forEach((o) => { const a1 = P(i, o * W[i], -0.04), b1 = P(i + 1, o * W[i + 1], -0.04), a2 = P(i, o * (W[i] + VW[i]), -0.04), b2 = P(i + 1, o * (W[i + 1] + VW[i + 1]), -0.04); if (o > 0) quad(a2, b2, a1, b1, vc, pos, cols); else quad(a1, b1, a2, b2, vc, pos, cols); }); }
    }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(cols, 3)); geo.setAttribute("pbrA", new T.Float32BufferAttribute(pbrA, 3)); const worn = !tr.rally && (BKi.road === "asphalt" || BKi.road === "concrete"); if (worn) geo.setAttribute("aLane", new T.Float32BufferAttribute(lane, 2)); geo.computeVertexNormals();
    const road = new T.Mesh(geo, pb(new T.MeshStandardMaterial({ vertexColors: true, roughness: window.ZoomPBR && ZoomPBR.on ? BKi.wet : 0.9, flatShading: true, side: T.DoubleSide }), BKi.road, tr.rally ? { vattr: true, scale: 0.5, n: 0.42, r: 0.15, a: 0.1 } : { vattr: true, scale: 0.3, n: 0.3, r: 0.22, a: 0.3, lane: worn ? col(B.ground).lerp(col("#8a8378"), 0.5) : null })); road.receiveShadow = true; group.add(road);
    // lignes de bord et ligne centrale
    const lp = [], lc = []; const white = col("#ffffff");
    for (let i = 0; i < (tr.chemin ? 0 : n - 1); i++) {
      if (RAL && i > 6 && i < n - 8) continue; // une piste de rallye n'a pas de lignes peintes
      if (tr.surf[i] === 3 || tr.surf[i] === 5 || hole(i) || moving(i) || XS[i] === 1 || XS[i + 1] === 1) continue;
      if (inFork(i)) { const g0 = fgeo(i), g1 = fgeo(i + 1); if (g0.m > 0.05) { [[g0.a0 + 0.3, g1.a0 + 0.3, g0.dA, g1.dA], [g0.a1 - 0.3, g1.a1 - 0.3, g0.dA, g1.dA], [g0.b0 + 0.3, g1.b0 + 0.3, g0.dB, g1.dB], [g0.b1 - 0.3, g1.b1 - 0.3, g0.dB, g1.dB]].forEach(([ua, ub, da, db]) => quad(P(i, ua + 0.12, da + 0.03), P(i + 1, ub + 0.12, db + 0.03), P(i, ua - 0.12, da + 0.03), P(i + 1, ub - 0.12, db + 0.03), white, lp, lc)); continue; } }
      [0.93, -0.93].forEach((o) => { const a = L(i, o, 0.03), b = L(i + 1, o, 0.03); const a2 = L(i, o - Math.sign(o) * 0.05, 0.03), b2 = L(i + 1, o - Math.sign(o) * 0.05, 0.03); quad(a, b, a2, b2, white, lp, lc); });
      if (i % 4 < 2 && !inFork(i)) { const o = 0.012; quad(L(i, o, 0.03), L(i + 1, o, 0.03), L(i, -o, 0.03), L(i + 1, -o, 0.03), white, lp, lc); }
    }
    const lg = new T.BufferGeometry(); lg.setAttribute("position", new T.Float32BufferAttribute(lp, 3)); lg.setAttribute("color", new T.Float32BufferAttribute(lc, 3));
    group.add(new T.Mesh(lg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false })));
    // murs de bord, jupes sous la route, dessous des ponts
    const wp = [], wc = []; const WH = 0.95; const skirt = col(B.road).multiplyScalar(0.55); const deck = col(B.road).multiplyScalar(0.42);
    const lowCol = tr.rally ? col(tr.biome === "neige" ? "#d8e4ee" : "#8a6a42") : col(tr.vergeK === "neige" ? "#ffffff" : tr.vergeK === "herbe" ? "#f4f4f0" : tr.vergeK === "sable" ? "#d9a860" : tr.vergeK === "lave" ? "#2a2224" : tr.vergeK === "tapis" ? "#ffffff" : "#c8c8cc");
    // une route posée au-dessus d'une autre n'a pas de jupe jusqu'au sol, des piliers la portent
    // une portion de croisement bien au-dessus du sol est portée par des piliers, comme un pont
    const highArr = new Uint8Array(n); (tr.crosses || []).forEach((c) => { const base = Math.min(Y[c.a], Y[Math.min(n - 1, c.b)]); for (let i = c.a; i <= c.b && i < n; i++) if (Y[i] - base > 2.5) highArr[i] = 1; });
    const over = (i) => ((FL[i] | FL[i + 1]) & FG.OVER) || highArr[i];
    const wallSeg = (ua, ub, ya, yb, i, side, cA, h) => { // side 1 mur côté droit de la portion (u croissant), -1 côté gauche
      const a = P(i, ua, ya), b = P(i + 1, ub, yb), a2 = P(i, ua, ya + h), b2 = P(i + 1, ub, yb + h); const oa2 = P(i, ua + side * 0.35, ya + h), ob2 = P(i + 1, ub + side * 0.35, yb + h);
      if (side > 0) { quad(a, b, a2, b2, cA, wp, wc); quad(a2, b2, oa2, ob2, cA.clone().multiplyScalar(1.15), wp, wc); } else { quad(b, a, b2, a2, cA, wp, wc); quad(b2, a2, ob2, oa2, cA.clone().multiplyScalar(1.15), wp, wc); }
    };
    for (let i = 0; i < (tr.chemin ? 0 : n - 1); i++) {
      if (hole(i) || moving(i)) continue;
      const cA = col(B.curb[Math.floor(i / 2) % 2]); const mag = inMag(i);
      if (inFork(i)) {
        const g0 = fgeo(i), g1 = fgeo(i + 1);
        if (g0.m >= 0.05 || g1.m >= 0.05) {
          // une corniche n'a aucune barrière là où les voies sont séparées
          const core = g0.m >= 1.2 && g1.m >= 1.2 && (FL[i] & FG.FORK); const nwA = core && g0.f.lanes[0].nw, nwB = core && g0.f.lanes[1].nw;
          if (!nwB) wallSeg(g0.b1, g1.b1, g0.dB, g1.dB, i, 1, cA, WH); if (!nwA) wallSeg(g0.a0, g1.a0, g0.dA, g1.dA, i, -1, cA, WH);
          if (g0.m >= 1.2 && g1.m >= 1.2) { if (!nwA) wallSeg(g0.a1, g1.a1, g0.dA, g1.dA, i, 1, cA, 0.7); if (!nwB) wallSeg(g0.b0, g1.b0, g0.dB, g1.dB, i, -1, cA, 0.7); }
          // flancs des voies surélevées et jupes extérieures
          [[g0.a0, g1.a0, -1], [g0.b1, g1.b1, 1]].forEach(([ua, ub, o]) => { const a = P(i, ua, 0), b = P(i + 1, ub, 0), gnd = [a[0], tr.groundY, a[2]], gnd2 = [b[0], tr.groundY, b[2]]; if (o > 0) quad(a, b, gnd, gnd2, skirt, wp, wc); else quad(b, a, gnd2, gnd, skirt, wp, wc); });
          [[g0.a1, g1.a1, g0.dA, g1.dA, 1], [g0.a0, g1.a0, g0.dA, g1.dA, -1], [g0.b0, g1.b0, g0.dB, g1.dB, -1], [g0.b1, g1.b1, g0.dB, g1.dB, 1]].forEach(([ua, ub, da, db, o]) => { if (Math.abs(da) < 0.05 && Math.abs(db) < 0.05) return;
            // tranchée, des parois de roche qui dépassent un peu le niveau de la route
            if (da < 0 || db < 0) { const rk = col(B.lavaSea ? "#3a2a2c" : "#8a7a6a").multiplyScalar(0.85 + 0.1 * ((i >> 1) % 2)); const a = P(i, ua, Math.min(0, da)), b = P(i + 1, ub, Math.min(0, db)), a0 = P(i, ua, 1.1), b0 = P(i + 1, ub, 1.1); quad(a, b, a0, b0, rk, wp, wc); quad(b, a, b0, a0, rk, wp, wc); return; }
            const a = P(i, ua, da), b = P(i + 1, ub, db), a0 = P(i, ua, 0), b0 = P(i + 1, ub, 0); if (o > 0) quad(a, b, a0, b0, deck, wp, wc); else quad(b, a, b0, a0, deck, wp, wc); });
          continue;
        }
      }
      if (bare(i)) { // pont sans rebord, on voit juste l'épaisseur de la dalle
        const e1 = L(i, 1), e2 = L(i + 1, 1), f1 = L(i, -1), f2 = L(i + 1, -1), e1d = L(i, 1, -0.8), e2d = L(i + 1, 1, -0.8), f1d = L(i, -1, -0.8), f2d = L(i + 1, -1, -0.8);
        quad(e1d, e2d, e1, e2, deck, wp, wc); quad(f2d, f1d, f2, f1, deck, wp, wc); quad(f1d, f2d, e1d, e2d, deck.clone().multiplyScalar(0.8), wp, wc);
        continue;
      }
      if (VW[i] > 0.3 && VW[i + 1] > 0.3) { // bas-côté, une clôture basse loin du bord
        [1, -1].forEach((o) => { const ua = o * (W[i] + VW[i]), ub = o * (W[i + 1] + VW[i + 1]); wallSeg(ua, ub, -0.04, -0.04, i, o, lowCol.clone().multiplyScalar(0.9 + 0.1 * ((i >> 1) % 2)), 0.55); const a = P(i, ua, -0.04), b = P(i + 1, ub, -0.04), gnd = [a[0], tr.groundY, a[2]], gnd2 = [b[0], tr.groundY, b[2]]; if (o > 0) quad(a, b, gnd, gnd2, skirt, wp, wc); else quad(b, a, gnd2, gnd, skirt, wp, wc); });
        continue;
      }
      [1, -1].forEach((o, ok) => {
        if (XS[i] || XS[i + 1] || ((CS[i] | CS[i + 1]) & (1 << ok))) { const oa = L(i, o * 1.04), ob = L(i + 1, o * 1.04); if (!mag && !over(i)) { const gnd = [oa[0], tr.groundY, oa[2]], gnd2 = [ob[0], tr.groundY, ob[2]]; if (o > 0) quad(oa, ob, gnd, gnd2, skirt, wp, wc); else quad(ob, oa, gnd2, gnd, skirt, wp, wc); } return; }
        const a = L(i, o), b = L(i + 1, o), a2 = L(i, o, WH), b2 = L(i + 1, o, WH);
        const oa = L(i, o * 1.04), ob = L(i + 1, o * 1.04), oa2 = L(i, o * 1.04, WH), ob2 = L(i + 1, o * 1.04, WH);
        if (o > 0) { quad(a, b, a2, b2, cA, wp, wc); quad(a2, b2, oa2, ob2, cA.clone().multiplyScalar(1.15), wp, wc); } else { quad(b, a, b2, a2, cA, wp, wc); quad(b2, a2, ob2, oa2, cA.clone().multiplyScalar(1.15), wp, wc); }
        if (!mag && !over(i)) { const gnd = [oa[0], tr.groundY, oa[2]], gnd2 = [ob[0], tr.groundY, ob[2]]; if (o > 0) quad(oa, ob, gnd, gnd2, skirt, wp, wc); else quad(ob, oa, gnd2, gnd, skirt, wp, wc); }
        if (over(i)) { const oad = L(i, o * 1.04, -0.9), obd = L(i + 1, o * 1.04, -0.9); if (o > 0) quad(oa, ob, oad, obd, deck, wp, wc); else quad(ob, oa, obd, oad, deck, wp, wc); }
      });
      if (mag) { quad(L(i, -1.04, -0.5), L(i + 1, -1.04, -0.5), L(i, 1.04, -0.5), L(i + 1, 1.04, -0.5), skirt, wp, wc); }
      if (over(i)) { quad(L(i, -1.04, -0.9), L(i + 1, -1.04, -0.9), L(i, 1.04, -0.9), L(i + 1, 1.04, -0.9), deck, wp, wc); }
    }
    const wg = new T.BufferGeometry(); wg.setAttribute("position", new T.Float32BufferAttribute(wp, 3)); wg.setAttribute("color", new T.Float32BufferAttribute(wc, 3)); wg.computeVertexNormals();
    const walls = new T.Mesh(wg, pb(new T.MeshStandardMaterial({ vertexColors: true, roughness: BKi.wall === "metal" ? 0.5 : 0.8, metalness: BKi.wall === "metal" ? 0.35 : 0, flatShading: true, side: T.DoubleSide }), tr.rally && tr.biome !== "dunes" ? "dirt" : BKi.wall, tr.rally ? { scale: 0.45, n: 0.45, r: 0.15, a: 0.12 } : { scale: 0.3, n: 0.55, r: 0.2, a: 0.18 })); walls.castShadow = View.quality !== "low"; group.add(walls);
    // piliers sous les ponts et sous les routes qui en survolent une autre, jamais posés sur la route du dessous
    { const pm = mat("#8a8a96"); const under = []; for (let j = 0; j < n; j++) if (FL[j] & FG.UNDER) under.push(j);
      const clearOf = (px, pz) => !under.some((j) => Math.hypot(X[j] - px, Z[j] - pz) < W[j] + 1.6);
      for (let i = 4; i < n - 4; i += 9) {
        if (hole(i) || MM[i] >= 0) continue; const isOver = (FL[i] & FG.OVER) || highArr[i]; if (!(FL[i] & FG.NOWALL) && !isOver) continue; const hh = Y[i] - tr.groundY - 0.8; if (hh < 2) continue;
        const spots = isOver ? [[X[i] + RX[i] * (W[i] + 0.4), Z[i] + RZ[i] * (W[i] + 0.4)], [X[i] - RX[i] * (W[i] + 0.4), Z[i] - RZ[i] * (W[i] + 0.4)]] : [[X[i], Z[i]]];
        spots.forEach(([px, pz]) => { if (isOver && !clearOf(px, pz)) return; group.add(mesh(G.cyl(isOver ? 0.7 : 0.9, isOver ? 0.85 : 1.1, hh, 8), pm, px, tr.groundY + hh / 2, pz)); });
      } }
    // le Grand chemin du rallye, la route de chaque zone avec son bas-côté, son relief, ses troncs et ses flaques
    if (tr.chemin && window.ZoomChemin3D) { try { group.add(ZoomChemin3D.build(tr, { pb, quality: View.quality })); } catch (e) { console.error(e); } }
    // sol
    const gmat = B.lavaSea ? new T.MeshStandardMaterial({ color: col("#ff5a1a"), emissive: col("#ff3a00"), emissiveIntensity: 0.75, roughness: 0.6 }) : B.toy ? new T.MeshStandardMaterial({ map: parquetTexture(), roughness: 0.75 }) : new T.MeshStandardMaterial({ color: col(B.ground), roughness: B.storm ? 0.55 : 1 });
    pb(gmat, BKi.ground, { scale: 0.07, n: 0.6, r: 0.2, a: 0.3, fade: 320 }); const ground = new T.Mesh(new T.PlaneGeometry(4000, 4000), gmat); ground.rotation.x = -Math.PI / 2; ground.position.set(0, tr.groundY, 0); ground.receiveShadow = true; group.add(ground); groundM = ground;
    // volcan, une croûte sombre flotte sur la lave et la mer de lave monte et descend lentement sous la route, sans jamais l'atteindre
    lavaM = null; if (B.lavaSea) { const crust = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshStandardMaterial({ map: crustTexture(), transparent: true, roughness: 1, depthWrite: false })); crust.rotation.x = -Math.PI / 2; crust.position.set(0, tr.groundY + 0.05, 0); group.add(crust); lavaM = { g: ground, c: crust, y: tr.groundY }; }
    // fonds marins, des chevrons de bulles montrent le sens des courants qui poussent sur le côté
    if (B.water) { const cv = chevTexture("rgba(0,0,0,0)", "#bff4ff"); for (let i = 4; i < n - 4; i += 6) { if (MM[i] >= 0 || hole(i) || (FL[i] & FG.TUNNEL)) continue; const cu = Track.currentAt(tr, i); if (Math.abs(cu) < 0.6) continue; const pl = new T.Mesh(new T.PlaneGeometry(2.4, 3.2), new T.MeshBasicMaterial({ map: cv, transparent: true, opacity: Math.min(0.8, 0.25 + Math.abs(cu) * 0.22), depthWrite: false })); pl.rotation.order = "YXZ"; pl.rotation.y = H[i] + (cu > 0 ? Math.PI / 2 : -Math.PI / 2); pl.rotation.x = -Math.PI / 2; const p0 = P(i, 0, 0.06); pl.position.set(p0[0], p0[1], p0[2]); group.add(pl); } }
    // routes qui bougent, un maillage refait à chaque image
    movers = (tr.movers || []).map((mv) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true, side: T.DoubleSide })); m.receiveShadow = true; m.frustumCulled = false; group.add(m); return { mv, m, cA: B.curb.map((c) => col(c)), road: col(B.road), stripe: col("#ffb21a") }; });
    // spirales, une tour rayée au centre du tire-bouchon
    (tr.towers || []).forEach((tw) => { const h = tw.h - tr.groundY + (Y[0] || 0); const tg = new T.Group(); const H2 = Math.max(10, tw.h + 6); const n2 = 6; for (let q = 0; q < n2; q++) tg.add(mesh(G.cyl(tw.r * 0.55, tw.r * 0.6, H2 / n2, 14), mat(q % 2 ? "#ffffff" : (B.curb[0] || "#ff5a4a")), 0, H2 / n2 * (q + 0.5), 0)); tg.add(mesh(G.cone(tw.r * 0.75, 5, 14), mat(B.curb[1] === "#ffffff" ? "#2f78d1" : B.curb[1] || "#2f78d1"), 0, H2 + 2.5, 0)); tg.add(mesh(G.sph(1.1, 10, 8), mat("#ffe27a", { emissive: col("#ffcf3a"), emissiveIntensity: 0.9 }), 0, H2 + 5.6, 0)); tg.position.set(tw.x, tr.groundY, tw.z); group.add(tg); });
    // passages sous une colline, un grand dôme de terre recouvre la route enfoncée
    (tr.tunnels || []).forEach((tu) => { if (!tu.hill) return; const a = tu.a, b = tu.b, m = Math.floor((a + b) / 2); const len = Math.hypot(X[b] - X[a], Z[b] - Z[a]) + 6; const wd = W[m] * 2 + 26; const yTop = Math.max(Y[a - 8] || Y[a], Y[b + 8] || Y[b]) + 4.5; const hh = yTop - tr.groundY;
      const dome = new T.Mesh(new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: col(B.lavaSea ? "#3a2a2c" : B.toy ? "#ff9a3a" : B.water ? "#c8b48a" : B.ground).multiplyScalar(0.9), roughness: 1, flatShading: true })); dome.scale.set(wd / 2, hh, len / 2); dome.position.set((X[a] + X[b]) / 2, tr.groundY, (Z[a] + Z[b]) / 2); dome.rotation.y = Math.atan2(X[b] - X[a], Z[b] - Z[a]); dome.receiveShadow = true; group.add(dome); });
    // tunnels, une voûte au-dessus de la route ou d'une seule voie d'embranchement
    { const tcol = col(B.id === "volcan" ? "#3a2a2c" : B.id === "orage" ? "#3a4048" : B.id === "megapole" ? "#3a4a5e" : B.id === "jungle" ? "#2f7a3a" : B.id === "neige" ? "#cfe6f6" : B.id === "usine" ? "#5a5650" : B.id === "foraine" ? "#6a3a7a" : B.id === "dunes" ? "#c98e5a" : B.id === "neon" ? "#2a2470" : "#8a8f96");
      const lcol = col(B.id === "volcan" ? "#ff7a2a" : B.water ? "#bff4ff" : B.id === "megapole" ? "#5affff" : B.id === "neon" ? "#ff4a8a" : B.id === "jungle" ? "#c8ff8a" : "#fff2b0");
      const tp = [], tc = []; const lights = []; const glassTubes = [];
      (tr.tunnels || []).forEach((tu) => {
        for (let i = tu.a; i < tu.b && i < n - 1; i++) {
          let ua0, ua1, ub0, ub1, da = 0, db = 0; if (tu.lane >= 0 && FM[i] >= 0) { const g0 = fgeo(i), g1 = fgeo(i + 1); ua0 = tu.lane ? g0.b0 : g0.a0; ua1 = tu.lane ? g0.b1 : g0.a1; ub0 = tu.lane ? g1.b0 : g1.a0; ub1 = tu.lane ? g1.b1 : g1.a1; da = tu.lane ? g0.dB : g0.dA; db = tu.lane ? g1.dB : g1.dA; } else { ua0 = -W[i] - 0.4; ua1 = W[i] + 0.4; ub0 = -W[i + 1] - 0.4; ub1 = W[i + 1] + 0.4; }
          if (B.water) { glassTubes.push([i, ua0, ua1, ub0, ub1, da, db]); if ((i - tu.a) % 7 === 0) lights.push(P(i, (ua0 + ua1) / 2, da + Math.max(5.2, (ua1 - ua0) / 2 * 0.9) - 0.35)); continue; }
          const SEG = 8; const ca = (ua0 + ua1) / 2, ra = (ua1 - ua0) / 2 + 0.3, cb = (ub0 + ub1) / 2, rb = (ub1 - ub0) / 2 + 0.3; const ha = Math.max(5.2, ra * 0.9), hb = Math.max(5.2, rb * 0.9);
          for (let q = 0; q < SEG; q++) { const t0 = Math.PI * q / SEG, t1 = Math.PI * (q + 1) / SEG; const pa0 = P(i, ca + Math.cos(t0) * ra, da + Math.sin(t0) * ha), pa1 = P(i, ca + Math.cos(t1) * ra, da + Math.sin(t1) * ha), pb0 = P(i + 1, cb + Math.cos(t0) * rb, db + Math.sin(t0) * hb), pb1 = P(i + 1, cb + Math.cos(t1) * rb, db + Math.sin(t1) * hb); quad(pa0, pb0, pa1, pb1, tcol.clone().multiplyScalar(0.85 + 0.15 * ((i >> 2) % 2)), tp, tc); }
          if ((i - tu.a) % 7 === 0) lights.push(P(i, ca, da + ha - 0.35));
        }
        // butte de terre collée à la voûte, elle suit la route et s'amincit aux deux bouts
        if (B.id !== "megapole" && B.id !== "usine" && !B.water && tu.lane < 0 && !tu.hill) {
          const gcol = col(B.ground).multiplyScalar(0.82);
          for (let i = tu.a; i < tu.b && i < n - 1; i++) {
            const e0 = 1.5 * Math.min(1, Math.min(i - tu.a, tu.b - i) / 8), e1 = 1.5 * Math.min(1, Math.min(i + 1 - tu.a, tu.b - i - 1) / 8);
            const ra = W[i] + 0.7, rb = W[i + 1] + 0.7, ha = Math.max(5.2, ra * 0.9), hb = Math.max(5.2, rb * 0.9);
            for (let q = 0; q < 8; q++) { const t0 = Math.PI * q / 8, t1 = Math.PI * (q + 1) / 8; const pa0 = P(i, Math.cos(t0) * (ra + e0), Math.sin(t0) * (ha + e0) + 0.05), pa1 = P(i, Math.cos(t1) * (ra + e0), Math.sin(t1) * (ha + e0) + 0.05), pb0 = P(i + 1, Math.cos(t0) * (rb + e1), Math.sin(t0) * (hb + e1) + 0.05), pb1 = P(i + 1, Math.cos(t1) * (rb + e1), Math.sin(t1) * (hb + e1) + 0.05); quad(pa0, pb0, pa1, pb1, gcol.clone().multiplyScalar(0.92 + 0.08 * ((i >> 2) % 2)), tp, tc); }
          }
        }
      });
      if (tp.length) { const g2 = new T.BufferGeometry(); g2.setAttribute("position", new T.Float32BufferAttribute(tp, 3)); g2.setAttribute("color", new T.Float32BufferAttribute(tc, 3)); g2.computeVertexNormals(); const tm = new T.Mesh(g2, pb(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true, side: T.DoubleSide }), BKi.wall === "metal" ? "concrete" : BKi.wall, { scale: 0.3, n: 0.7, r: 0.2, a: 0.25 })); tm.castShadow = false; tm.receiveShadow = false; group.add(tm); }
      if (glassTubes.length) { const gp = [], gc = []; const gcol = col("#bff0ff"); glassTubes.forEach(([i, ua0, ua1, ub0, ub1, da, db]) => { const ca = (ua0 + ua1) / 2, ra = (ua1 - ua0) / 2 + 0.3, cb = (ub0 + ub1) / 2, rb = (ub1 - ub0) / 2 + 0.3; const ha = Math.max(5.2, ra * 0.9), hb = Math.max(5.2, rb * 0.9); for (let q = 0; q < 10; q++) { const t0 = Math.PI * q / 10, t1 = Math.PI * (q + 1) / 10; quad(P(i, ca + Math.cos(t0) * ra, da + Math.sin(t0) * ha), P(i + 1, cb + Math.cos(t0) * rb, db + Math.sin(t0) * hb), P(i, ca + Math.cos(t1) * ra, da + Math.sin(t1) * ha), P(i + 1, cb + Math.cos(t1) * rb, db + Math.sin(t1) * hb), gcol.clone().multiplyScalar(i % 6 < 1 ? 0.7 : 1), gp, gc); } });
        const g3 = new T.BufferGeometry(); g3.setAttribute("position", new T.Float32BufferAttribute(gp, 3)); g3.setAttribute("color", new T.Float32BufferAttribute(gc, 3)); g3.computeVertexNormals(); const gm = new T.Mesh(g3, new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.2, side: T.DoubleSide, depthWrite: false })); gm.renderOrder = 2; group.add(gm); }
      const lm = new T.MeshBasicMaterial({ color: lcol }); lights.forEach((p) => group.add(new T.Mesh(G.box(1.6, 0.18, 0.6), lm).translateX(p[0]).translateY(p[1]).translateZ(p[2])));
    }
    // pastilles turbo
    const chev = chevTexture(); let i = 0;
    const chevSup = chevTexture("#b45aff", "#ffd0ff");
    while (i < n) { if (tr.flags[i] & 1) { let j = i; while (j < n && (tr.flags[j] & 1)) j++; const mid = Math.floor((i + j) / 2); const len = (j - i) * tr.step; const pl = new T.Mesh(new T.PlaneGeometry(tr.w[mid] * 1.5, len), new T.MeshBasicMaterial({ map: tr.surf[mid] === 5 ? chevSup : chev })); pl.rotation.x = -Math.PI / 2; const wr = new T.Object3D(); wr.position.set(tr.x[mid], tr.y[mid] + 0.06, tr.z[mid]); wr.rotation.y = tr.h[mid] + Math.PI; wr.add(pl); group.add(wr); i = j; } else i++; }
    // tapis turbo posés sur une seule voie
    { const chevS = chevTexture("#b45aff", "#ffd0ff"); (tr.pads || []).forEach((pd) => { const mid = Math.floor((pd.a + pd.b) / 2); const len = (pd.b - pd.a + 1) * tr.step; const fg = FM[mid] >= 0 ? fgeo(mid) : null; const lane = fg ? (pd.u0 < 0 ? fg.dA : fg.dB) : 0; const pl = new T.Mesh(new T.PlaneGeometry(pd.u1 - pd.u0, len), new T.MeshBasicMaterial({ map: pd.k === 2 ? chevS : chev })); pl.rotation.x = -Math.PI / 2; const wr = new T.Object3D(); const c = (pd.u0 + pd.u1) / 2; wr.position.set(tr.x[mid] + RX[mid] * c, tr.y[mid] + lane + 0.07, tr.z[mid] + RZ[mid] * c); wr.rotation.y = tr.h[mid] + Math.PI; wr.add(pl); group.add(wr); }); }
    // repères de pilotage. Panneaux de freinage avant les virages lents, flèches à l'extérieur et vibreurs rouge et blanc à la corde
    {
      const cs = tr.corners || []; const step = tr.step; const kerbPos = [], kerbCol = []; const cRed = col("#e03a2f"), cWhite = col("#f4f1ea");
      const turnTex = { 1: turnTexture(1), "-1": turnTexture(-1) };
      cs.forEach((c) => {
        const d = c.d;
        // panneaux de freinage, deux pour un virage lent et un seul pour un virage moyen
        if (c.R < 70) {
          const marks = c.R < 45 ? [100, 50] : [50];
          marks.forEach((m) => {
            const j = c.a - Math.round(m / step); if (j < 2) return; if (hole(j) || inMag(j) || moving(j) || bare(j)) return;
            const su = d * (W[j] + 1.8);
            const post = mesh(G.box(0.16, 2.6, 0.16), mat("#4a4a52"), X[j] + RX[j] * su, Y[j] + RY[j] * su + 1.3, Z[j] + RZ[j] * su); group.add(post);
            const sg = new T.Mesh(new T.PlaneGeometry(2.4, 0.9), new T.MeshBasicMaterial({ map: signTexture(m + " m", "#e03a2f", "#ffffff"), side: T.DoubleSide })); sg.position.set(X[j] + RX[j] * su, Y[j] + RY[j] * su + 2.7, Z[j] + RZ[j] * su); sg.rotation.y = H[j] + Math.PI; group.add(sg);
          });
        }
        // flèches à l'extérieur, un panneau tous les 16 m dans les virages assez serrés
        if (c.R < 90) {
          for (let j = c.a + 2; j <= c.b - 2; j += Math.max(4, Math.round(16 / step))) {
            if (hole(j) || inMag(j) || moving(j) || bare(j)) continue;
            const su = d * (W[j] + 1.3);
            const post = mesh(G.box(0.14, 1.5, 0.14), mat("#4a4a52"), X[j] + RX[j] * su, Y[j] + RY[j] * su + 0.75, Z[j] + RZ[j] * su); group.add(post);
            const pl = new T.Mesh(new T.PlaneGeometry(2.4, 1.5), new T.MeshBasicMaterial({ map: turnTex[d > 0 ? 1 : -1], side: T.DoubleSide })); pl.position.set(X[j] + RX[j] * su, Y[j] + RY[j] * su + 1.9, Z[j] + RZ[j] * su); pl.rotation.y = H[j] + Math.PI; group.add(pl);
          }
        }
        // vibreur à la corde, du côté intérieur autour du sommet du virage
        if (c.R < 110) {
          const k = Math.max(4, Math.min(16, Math.round((c.b - c.a) * 0.3))); const i0 = Math.max(c.a, c.p - k), i1 = Math.min(c.b, c.p + k);
          for (let j = i0; j < i1; j++) {
            if (hole(j) || hole(j + 1) || inMag(j) || moving(j) || bare(j)) continue;
            const colr = Math.floor((j - i0) / 2) % 2 ? cWhite : cRed;
            const uo = -d * W[j], ui = -d * (W[j] - 1.5), uo2 = -d * W[j + 1], ui2 = -d * (W[j + 1] - 1.5);
            const a0 = P(j, uo, 0.05), a1 = P(j, ui, 0.05), b0 = P(j + 1, uo2, 0.05), b1 = P(j + 1, ui2, 0.05);
            quad(a0, a1, b0, b1, colr, kerbPos, kerbCol);
          }
        }
      });
      if (kerbPos.length) { const kg = new T.BufferGeometry(); kg.setAttribute("position", new T.Float32BufferAttribute(kerbPos, 3)); kg.setAttribute("color", new T.Float32BufferAttribute(kerbCol, 3)); kg.computeVertexNormals(); group.add(new T.Mesh(kg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))); }
    }
    // carrefours à niveau, hachures au milieu du croisement
    if ((tr.xings || []).length) { const jt = junctionTexture(); tr.xings.forEach((x) => { const i = x.ja; const sz = 2 * Math.max(W[x.ja], W[x.jb]) + 1; const pl = new T.Mesh(new T.PlaneGeometry(sz, sz), new T.MeshBasicMaterial({ map: jt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); pl.rotation.x = -Math.PI / 2; const wr = new T.Object3D(); wr.position.set((X[x.ja] + X[x.jb]) / 2, Math.max(Y[x.ja], Y[x.jb]) + 0.1, (Z[x.ja] + Z[x.jb]) / 2); wr.rotation.y = H[i]; wr.add(pl); group.add(wr); }); }
    // raccourcis, un tremplin jaune et noir d'un seul côté de la route, et un panneau
    (tr.cuts || []).forEach((c) => {
      const i = c.lip; const wdt = c.u1 - c.u0, mid = (c.u0 + c.u1) / 2; const Lr = 7, Hr = 0.55; const tex = chevTexture("#ffcf33", "#1c1c22");
      const top = new T.Mesh(new T.PlaneGeometry(wdt, Math.hypot(Lr, Hr)), new T.MeshStandardMaterial({ map: tex, roughness: 0.7 })); top.rotation.x = -Math.PI / 2 + Math.atan2(Hr, Lr);
      const wr = new T.Object3D(); wr.position.set(X[i] + RX[i] * mid - Math.sin(H[i]) * Lr / 2, Y[i] + Hr / 2 + 0.02, Z[i] + RZ[i] * mid - Math.cos(H[i]) * Lr / 2); wr.rotation.y = H[i] + Math.PI; wr.add(top); top.castShadow = View.quality !== "low"; group.add(wr);
      const front = mesh(G.box(wdt, Hr, 0.25), mat("#1c1c22"), X[i] + RX[i] * mid, Y[i] + Hr / 2, Z[i] + RZ[i] * mid); front.rotation.y = H[i]; group.add(front);
      const side = c.u0 > 0 ? 1 : -1; const j = Math.max(0, i - 14); const su = side * (W[j] + 1.6); const post = mesh(G.box(0.18, 3.2, 0.18), mat("#4a4a52"), X[j] + RX[j] * su, Y[j] + 1.6, Z[j] + RZ[j] * su); group.add(post);
      const sign = new T.Mesh(new T.PlaneGeometry(3.4, 1.28), new T.MeshBasicMaterial({ map: signTexture("RACCOURCI ↑", "#ffcf33", "#1c1c22"), side: T.DoubleSide })); sign.position.set(X[j] + RX[j] * su, Y[j] + 3.4, Z[j] + RZ[j] * su); sign.rotation.y = H[j] + Math.PI; group.add(sign);
    });
    // anneaux turbo
    ringsM = (tr.rings || []).map((rg) => { const m = new T.Mesh(new T.TorusGeometry(rg.r, 0.26, 8, 30), new T.MeshStandardMaterial({ color: col("#ffcf33"), emissive: col("#ff9a1a"), emissiveIntensity: 0.9 })); const i = rg.i; m.position.set(tr.x[i] + RX[i] * rg.u, rg.y, tr.z[i] + RZ[i] * rg.u); m.rotation.y = tr.h[i]; group.add(m); const inner = new T.Mesh(new T.CircleGeometry(rg.r - 0.2, 24), new T.MeshBasicMaterial({ color: col("#ffd84a"), transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false })); inner.position.copy(m.position); inner.rotation.y = tr.h[i]; group.add(inner); return { m, inner, rg }; });
    // arches de départ, d'arrivée et points de contrôle
    const arch = (idx, text, a, b, color, isGate) => {
      const g = new T.Group(); const w = tr.w[idx] + 0.6; const h = isGate ? 6.2 : 7.2;
      [1, -1].forEach((o) => g.add(mesh(G.box(0.7, h, 0.7), mat(color), o * w, h / 2, 0)));
      if (isGate) { const ring = mesh(new T.TorusGeometry(w, 0.28, 6, 24, Math.PI), new T.MeshStandardMaterial({ color: col(color), emissive: col(color), emissiveIntensity: 0.8 }), 0, h - 0.2, 0); g.add(ring); g.userData.ring = ring; }
      else if (window.ZoomPBR && ZoomPBR.on) { const bt = bannerTexture(text, a, b); const cloth = new T.MeshStandardMaterial({ map: bt, emissive: col("#ffffff"), emissiveMap: bt, emissiveIntensity: 0.3, roughness: 0.85, side: T.DoubleSide }); ZoomPBR.translucent(cloth, 0.9, w); cloth.side = T.FrontSide; const ban = new T.Mesh(new T.PlaneGeometry(w * 2, 1.5, 14, 1), cloth); ban.position.set(0, h + 0.2, 0); ban.castShadow = true; g.add(ban); const ban2 = new T.Mesh(ban.geometry, cloth); ban2.position.copy(ban.position); ban2.rotation.y = Math.PI; g.add(ban2); }
      else { const ban = mesh(G.box(w * 2, 1.5, 0.3), new T.MeshBasicMaterial({ map: bannerTexture(text, a, b) }), 0, h + 0.2, 0); g.add(ban); }
      g.position.set(tr.x[idx], tr.y[idx], tr.z[idx]); g.rotation.y = tr.h[idx] + Math.PI / 2 * 0; group.add(g); return g;
    };
    // les arches sont orientées pour que leur axe x soit la droite de la route
    const place = (g, idx) => { g.rotation.y = tr.h[idx]; };
    place(arch(tr.start.idx, "DÉPART", "#ffffff", "#222222", "#ffffff", false), tr.start.idx);
    place(arch(tr.n - 3, "ARRIVÉE", "#ffffff", "#222222", "#ffffff", false), tr.n - 3);
    tr.cps.forEach((c, k) => { const g = arch(c, "", "", "", "#33e0ff", true); place(g, c); g.userData.cp = k; gates.push(g); });
    // lignes peintes au départ et à l'arrivée
    { const ck = checkerTexture(); [tr.start.idx, tr.n - 3].forEach((idx) => { const pl = new T.Mesh(new T.PlaneGeometry(tr.w[idx] * 2 - 0.2, 3.2), new T.MeshBasicMaterial({ map: ck, color: new T.Color(0.62, 0.62, 0.62), transparent: true, opacity: 0.92 })); pl.rotation.x = -Math.PI / 2; const wr = new T.Object3D(); wr.position.set(tr.x[idx], tr.y[idx] + 0.07, tr.z[idx]); wr.rotation.y = tr.h[idx]; wr.add(pl); group.add(wr); }); }
    // obstacles posés sur la route
    (tr.obs || []).forEach((o) => {
      if (o.inv) return;
      const g = new T.Group(); const ty = Track.OBS_IDS[o.t];
      if (ty === "cone") { g.add(mesh(G.cone(0.75, 1.5, 10), mat("#ff7a1a"), 0, 0.75, 0)); g.add(mesh(G.cyl(0.42, 0.5, 0.25, 10), mat("#ffffff"), 0, 0.62, 0)); g.add(mesh(G.box(1.5, 0.12, 1.5), mat("#2a2a30"), 0, 0.06, 0)); }
      else if (ty === "barrel") { g.add(mesh(G.cyl(1.0, 1.0, 1.7, 14), mat("#d93a3a"), 0, 0.85, 0)); [0.35, 1.35].forEach((y) => g.add(mesh(G.cyl(1.04, 1.04, 0.14, 14), mat("#f2f2f2"), 0, y, 0))); }
      else if (ty === "crate") { const sd = o.r * 1.3; g.add(mesh(G.box(sd, 2.0, sd), mat("#b07a3a"), 0, 1.0, 0)); g.add(mesh(G.box(sd + 0.12, 0.2, sd + 0.12), mat("#7a5224"), 0, 0.1, 0)); g.add(mesh(G.box(sd + 0.12, 0.2, sd + 0.12), mat("#7a5224"), 0, 1.9, 0)); g.add(mesh(G.box(0.2, 2.0, sd + 0.12), mat("#7a5224"), 0, 1.0, 0)); }
      else if (ty === "tires") { [0.2, 0.62, 1.04].forEach((y, k) => g.add(mesh(G.cyl(1.05 - k * 0.06, 1.05 - k * 0.06, 0.4, 14), mat(k === 1 ? "#f2f2f2" : "#26262c"), 0, y, 0))); }
      else if (ty === "rock") { const m = mesh(G.dodeca(1.5), mat(tr.biome === "volcan" ? "#4a3a40" : tr.biome === "desert" ? "#b08a5a" : "#7a7f88"), 0, 1.0, 0); m.scale.set(1, 0.85, 1); g.add(m); }
      else if (ty === "bale") { const m = mesh(G.cyl(1.25, 1.25, 1.5, 14), mat("#e2c25a"), 0, 0.75, 0); g.add(m); [-0.45, 0.45].forEach((y) => g.add(mesh(G.cyl(1.27, 1.27, 0.12, 14), mat("#8a5a2a"), 0, 0.75 + y, 0))); }
      else if (ty === "ice") { const m = mesh(G.dodeca(1.25), mat("#bfe8ff", { roughness: 0.25 }), 0, 1.0, 0); m.scale.set(1, 1.35, 1); g.add(m); g.add(mesh(G.cone(0.5, 1.2, 5), mat("#e6f6ff", { roughness: 0.25 }), 0.5, 2.2, 0.2)); }
      else if (ty === "nose") { const hz = hazardTexture(); hz.wrapS = T.RepeatWrapping; const blk = new T.Mesh(G.box(2.2, 1.3, 2.2), new T.MeshStandardMaterial({ map: hz, roughness: 0.6 })); blk.position.y = 0.65; g.add(blk); g.add(mesh(G.cone(1.0, 1.0, 4), mat("#ffcf33"), 0, 1.8, 0)); const sign = new T.Mesh(G.box(3.6, 1.0, 0.15), new T.MeshBasicMaterial({ map: bannerTexture("⇦  ⇨", "#ffcf33", "#1c1c22") })); sign.position.y = 3.0; g.add(sign); g.add(mesh(G.box(0.15, 2.5, 0.15), mat("#3a3a40"), 0, 1.6, 0)); }
      else if (ty === "crystal") { const c = tr.biome === "bonbons" ? "#ff9ad5" : tr.biome === "volcan" ? "#ff7a3a" : tr.biome === "neon" ? "#5affd8" : "#9ad8ff"; const em = { emissive: col(c), emissiveIntensity: 0.55 }; [[0, 0, 2.2, 0.55], [0.55, 0.2, 1.4, 0.4], [-0.5, -0.25, 1.1, 0.35]].forEach(([x, z, h, r]) => g.add(mesh(G.cone(r, h, 5), mat(c, em), x, h / 2, z))); }
      else { g.add(mesh(G.cyl(0.95, 1.05, 5, 10), mat("#9aa0aa"), 0, 2.5, 0)); g.add(mesh(G.cyl(1.2, 1.2, 0.5, 10), mat("#6a707a"), 0, 5.1, 0)); g.add(mesh(G.cyl(0.97, 1.07, 0.35, 10), mat("#ffcf33"), 0, 1.0, 0)); g.add(mesh(G.cyl(0.97, 1.07, 0.35, 10), mat("#ffcf33"), 0, 2.4, 0)); }
      g.position.set(o.x, o.y, o.z); g.rotation.y = ty === "nose" ? tr.h[o.i] : (o.i * 1.7) % 6.28; group.add(g);
    });
    // trous à franchir. Un portique d'avertissement avant l'élan et un tapis vert à la réception
    { const hz = hazardTexture();
      (tr.gaps || []).forEach((gp) => {
        const w = tr.w[gp.lip] + 0.6; const g = new T.Group();
        [1, -1].forEach((o) => g.add(mesh(G.box(0.6, 6.4, 0.6), mat("#ffcf33"), o * w, 3.2, 0)));
        g.add(mesh(G.box(w * 2, 1.1, 0.3), new T.MeshBasicMaterial({ map: hz }), 0, 6.4, 0));
        g.position.set(tr.x[gp.lip - 3], tr.y[gp.lip - 3], tr.z[gp.lip - 3]); g.rotation.y = tr.h[gp.lip - 3]; group.add(g);
        const pl = new T.Mesh(new T.PlaneGeometry(tr.w[gp.land] * 1.9, 7), new T.MeshBasicMaterial({ color: col("#4cff7a"), transparent: true, opacity: 0.4, depthWrite: false })); pl.rotation.x = -Math.PI / 2; const wr = new T.Object3D(); wr.position.set(tr.x[gp.land + 3], tr.y[gp.land + 3] + 0.08, tr.z[gp.land + 3]); wr.rotation.y = tr.h[gp.land + 3]; wr.add(pl); group.add(wr);
      }); }
    // entrées et sorties des zones sans gravité, avec des anneaux lumineux le long du parcours
    { const ringMat = new T.MeshStandardMaterial({ color: col("#b57aff"), emissive: col("#8a4aff"), emissiveIntensity: 0.9 }); const m4 = new T.Matrix4();
      (tr.mags || []).forEach((mg) => {
        const step = mg.k === "roll" ? 5 : 6;
        for (let i = mg.a; i <= mg.b; i += step) {
          const edge = i === mg.a || i + step > mg.b; const ring = new T.Mesh(new T.TorusGeometry(tr.w[i] + 0.9, edge ? 0.3 : 0.12, 6, 28), edge ? ringMat : new T.MeshStandardMaterial({ color: col("#7a6aff"), emissive: col("#5a4aff"), emissiveIntensity: 0.55, transparent: true, opacity: 0.8 }));
          const fr = Track.frameAt(tr, mg, i);
          const left = new T.Vector3(fr.ux, fr.uy, fr.uz).cross(new T.Vector3(fr.tx, fr.ty, fr.tz)).normalize(); m4.makeBasis(left, new T.Vector3(fr.ux, fr.uy, fr.uz), new T.Vector3(fr.tx, fr.ty, fr.tz));
          ring.quaternion.setFromRotationMatrix(m4); ring.position.set(tr.x[i], tr.y[i], tr.z[i]); group.add(ring);
        }
      }); }
    decorMesh = bakeDecor(tr.decor, tr.biome); group.add(decorMesh); trackside = buildTrackside(tr); if (trackside) { group.add(trackside); fuse(trackside, 160); } if (tr.rally && window.ZoomRally) { try { group.add(ZoomRally.build(tr, B, { quality: View.quality })); } catch (e) { console.error(e); } } buildSky(B, tr);
    if (B.stars) { const m = 500, p = new Float32Array(m * 3); for (let k = 0; k < m; k++) { const a = Math.random() * 6.28, b = Math.random() * 1.2 + 0.05, r = 600; p[k * 3] = Math.cos(a) * Math.cos(b) * r; p[k * 3 + 1] = Math.sin(b) * r; p[k * 3 + 2] = Math.sin(a) * Math.cos(b) * r; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); stars = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, fog: false, sizeAttenuation: false })); group.add(stars); } else stars = null;
    batchTrack(); camInit = false; View.resetFollow();
  };
  // ---------- regroupement du décor fixe ----------
  // tout ce qui ne bouge pas est fusionné par matière et par carré de 160 m. Ce qui bouge ou change de couleur est marqué dyn et reste à part
  const fuse = (o, cell) => { if (o && window.PicuiteGL && PicuiteGL.batch) { try { View.stat = PicuiteGL.batch(T, o, { cell }); } catch (e) { console.warn("regroupement impossible", e); } } };
  function batchTrack() {
    const dyn = (o) => { if (o) o.userData.dyn = true; };
    ringsM.forEach((r) => dyn(r.m)); movers.forEach((m) => dyn(m.m)); gates.forEach((g) => { if (g.userData.ring && g.userData.ring.isObject3D) dyn(g.userData.ring); }); dyn(groundM); if (lavaM) dyn(lavaM.c); dyn(decorMesh); dyn(trackside); dyn(sky); fuse(group, 160);
    if (cloudsG) { fuse(cloudsG, 0); dyn(cloudsG); } fuse(sky, 0);
    // le sol immense et l'horizon sont dessinés après la route et le décor, leurs parties cachées ne coûtent alors plus rien
    if (groundM) groundM.renderOrder = 1; if (sky) sky.traverse((o) => { if (o.isMesh && !o.material.transparent) o.renderOrder = 2; });
  }
  // ---------- ciel, horizon et ambiance ----------
  function parquetTexture() { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); const tones = ["#c08a52", "#b47c46", "#c9955c", "#a8723f"]; for (let y = 0; y < 8; y++) { let x = -((y * 37) % 90); while (x < 256) { const w = 70 + ((x * 13 + y * 7) % 40); g.fillStyle = tones[(Math.abs(x) + y) % 4]; g.fillRect(x, y * 32, w, 32); g.fillStyle = "rgba(60,30,10,0.35)"; g.fillRect(x, y * 32, 2, 32); x += w; } g.fillStyle = "rgba(60,30,10,0.4)"; g.fillRect(0, y * 32, 256, 2); } const t = CT(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(220, 220); return t; }
  function crustTexture() { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const r = mulberryJS(77); for (let k = 0; k < 70; k++) { g.fillStyle = "rgba(" + (30 + Math.floor(r() * 20)) + ",20,22," + (0.75 + r() * 0.25) + ")"; g.beginPath(); const x = r() * 256, y = r() * 256, rr = 10 + r() * 26; for (let a = 0; a < 7; a++) { const ang = a / 7 * 6.28, d = rr * (0.7 + r() * 0.5); g.lineTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d); } g.closePath(); g.fill(); } const t = CT(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(90, 90); return t; }
  // nuages en images plates toujours tournées vers la caméra. Seize images remplacent une centaine de boules, avec un dessous ombré et des bords effilochés
  const cloudT = [];
  function cloudTexture(k) {
    if (cloudT[k]) return cloudT[k]; const W = 256, H = 112, rn = mulberryJS(k * 91 + 5); const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); const dens = new Float32Array(W * H), top = new Float32Array(W * H);
    for (let q = 0; q < 46; q++) { const t = q / 46, x = W * (0.16 + 0.68 * rn()), e = 1 - Math.pow(Math.abs(x / W - 0.5) * 2.4, 2); const rr = (9 + 21 * rn()) * (0.55 + 0.6 * Math.max(0, e)), y = H * 0.72 - rn() * H * 0.42 * Math.max(0.1, e) * (0.4 + t); for (let j = Math.max(0, y - rr | 0); j < Math.min(H, y + rr); j++) for (let i = Math.max(0, x - rr | 0); i < Math.min(W, x + rr); i++) { const d = Math.hypot(i - x, (j - y) * 1.25) / rr; if (d >= 1) continue; const f = Math.pow(1 - d * d, 1.6), o = j * W + i; dens[o] += f * 0.62; const li = clamp(0.62 + (y - j) / rr * 0.42 - (i - x) / rr * 0.12, 0, 1); top[o] = Math.max(top[o], li * f + top[o] * (1 - f)); } }
    const im = g.createImageData(W, H); for (let o = 0; o < W * H; o++) { const a = clamp(dens[o], 0, 1), n = 0.9 + 0.1 * Math.sin(o * 12.9898) , l = 150 + 105 * clamp(top[o] * 1.05, 0, 1); im.data[o * 4] = l * 0.98; im.data[o * 4 + 1] = l * 0.99; im.data[o * 4 + 2] = Math.min(255, l * 1.02); im.data[o * 4 + 3] = 255 * a * a * (3 - 2 * a) * n; } g.putImageData(im, 0, 0);
    return (cloudT[k] = CT(c));
  }
  let dotT = null; function dotTexture() { if (dotT) return dotT; const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, "#fff"); q.addColorStop(0.45, "rgba(255,255,255,0.85)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return (dotT = CT(c)); }
  function sunTexture(hex) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, hex); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return CT(c); }
  function checkerTexture() { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < 32; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#ffffff" : "#15171f"; g.fillRect(i * 8, j * 8, 8, 8); } const t = CT(c); t.anisotropy = 4; return t; }
  const AMBIENT = { volcan: { n: 160, color: "#ff8a3a", size: 0.3, vy: 2.2, drift: 0.8 }, abysses: { n: 200, color: "#d8f8ff", size: 0.32, vy: 2.6, drift: 0.6 }, chambre: { n: 70, color: "#fff4dc", size: 0.2, vy: -0.2, drift: 0.4 }, orage: { n: 520, color: "#a8c0ff", size: 0.22, vy: -26, drift: 3 }, neige: { n: 220, color: "#ffffff", size: 0.35, vy: -3.2, drift: 1.4 }, jungle: { n: 110, color: "#eaff8a", size: 0.4, vy: 0.3, drift: 0.8 }, dunes: { n: 140, color: "#f6dca0", size: 0.3, vy: -0.2, drift: 5 }, foraine: { n: 120, color: "#ff8ac8", size: 0.45, vy: -1.4, drift: 0.9 }, usine: { n: 90, color: "#ffb84a", size: 0.25, vy: 1.6, drift: 0.6 }, megapole: { n: 50, color: "#ffffff", size: 0.22, vy: 0.2, drift: 1.6 }, neon: { n: 160, color: "#5affd8", size: 0.4, vy: 0.8, drift: 1.2 }, cote: { n: 60, color: "#ffffff", size: 0.25, vy: 0.2, drift: 2 } };
  function buildSky(B, tr) {
    sky = new T.Group(); group.add(sky); const lowQ = View.quality === "low";
    const sdir = new T.Vector3(0.55, 0.42, -0.5).normalize().multiplyScalar(470);
    const sunSp = new T.Sprite(new T.SpriteMaterial({ map: sunTexture(B.sun), transparent: true, fog: false, depthWrite: false, opacity: B.stars ? 0.55 : 0.95 })); sunSp.scale.set(B.stars ? 160 : 120, B.stars ? 160 : 120, 1); sunSp.position.copy(sdir); sky.add(sunSp);
    if (B.stars) { const pl = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: col("#7a5ae0"), fog: false })); pl.scale.set(70, 70, 70); pl.position.set(-300, 210, 380); sky.add(pl); const ring = new T.Mesh(new T.TorusGeometry(1.7, 0.06, 4, 40), new T.MeshBasicMaterial({ color: col("#5affd8"), fog: false })); ring.scale.set(70, 70, 70); ring.position.copy(pl.position); ring.rotation.x = 1.2; ring.rotation.y = 0.3; sky.add(ring); }
    const gcol = col(B.ground).lerp(col(B.fog), 0.45).multiplyScalar(0.8); const mr = mulberryJS(tr.n * 7 + 3);
    const mcount = B.water || tr.chemin ? 0 : lowQ ? 14 : 28; for (let i = 0; i < mcount; i++) { const a = (i / mcount) * 6.283 + mr() * 0.2; const r = 430 + mr() * 90; const h = 40 + mr() * 90 * (B.id === "desert" || B.id === "cote" ? 0.6 : 1); const w = 50 + mr() * 70;
      const city = B.id === "megapole" || B.id === "usine"; const m = new T.Mesh(city ? new T.BoxGeometry(w * 0.5, h * (B.id === "megapole" ? 2.2 : 1.1), w * 0.5) : new T.ConeGeometry(w, h, 5 + Math.floor(mr() * 3)), new T.MeshBasicMaterial({ color: (city ? col(B.id === "megapole" ? "#8aa6c0" : "#8a7a6e") : gcol).clone().multiplyScalar(0.85 + mr() * 0.3), fog: false })); m.position.set(Math.cos(a) * r, tr.groundY + (city ? h * (B.id === "megapole" ? 1.1 : 0.55) : h / 2) - 4, Math.sin(a) * r); m.rotation.y = mr() * 3; sky.add(m); if (B.id === "neige") { const cap = new T.Mesh(new T.ConeGeometry(w * 0.34, h * 0.34, 5), new T.MeshBasicMaterial({ color: col(B.id === "neige" ? "#ffffff" : "#ff7a3a"), fog: false })); cap.position.set(m.position.x, tr.groundY + h * 0.84 - 4, m.position.z); sky.add(cap); } }
    if (B.id === "volcan") { const v = new T.Mesh(new T.ConeGeometry(120, 160, 9), new T.MeshBasicMaterial({ color: col("#2a1a1c"), fog: false })); v.position.set(200, tr.groundY + 60, 420); sky.add(v); const glow = new T.Mesh(new T.SphereGeometry(30, 10, 8), new T.MeshBasicMaterial({ color: col("#ff6a1a"), fog: false, transparent: true, opacity: 0.8 })); glow.position.set(200, tr.groundY + 142, 420); sky.add(glow); }
    if (B.id === "foraine") { const wheel = new T.Mesh(new T.TorusGeometry(60, 2.5, 6, 40), new T.MeshBasicMaterial({ color: col("#ff6a9a"), fog: false })); wheel.position.set(-260, tr.groundY + 70, 330); wheel.rotation.y = 0.7; sky.add(wheel); }
    cloudsG = new T.Group(); sky.add(cloudsG); if (!B.stars && !B.water && !B.toy) { const cc = B.storm ? col("#3a4258") : B.lavaSea ? col("#5a4040") : col("#ffffff").lerp(col(B.amb), 0.25); const ccount = lowQ ? 8 : 16; for (let i = 0; i < ccount; i++) { const cl = new T.Sprite(new T.SpriteMaterial({ map: cloudTexture(i % 4), color: cc, fog: false, transparent: true, depthWrite: false, opacity: B.storm ? 0.95 : 0.9 })); const a = mr() * 6.283, r = tr.chemin ? 700 + mr() * 110 : 300 + mr() * 160; cl.position.set(Math.cos(a) * r, (80 + mr() * 90) * (tr.chemin ? 2.5 : 1), Math.sin(a) * r); const sc = (110 + mr() * 120) * (tr.chemin ? 2.1 : 1); cl.scale.set(sc, sc * 0.42, 1); cloudsG.add(cl); } }
    // particules d'ambiance qui suivent la caméra
    const A = AMBIENT[B.id]; amb = null; if (A && View.quality !== "low") { const n = A.n; const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (mr() - 0.5) * 90; p[i * 3 + 1] = mr() * 36; p[i * 3 + 2] = (mr() - 0.5) * 90; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); amb = new T.Points(g, new T.PointsMaterial({ map: dotTexture(), color: col(A.color), size: A.size * 1.4, transparent: true, opacity: 0.85, depthWrite: false })); amb.frustumCulled = false; amb.userData = A; group.add(amb); }
  }
  function mulberryJS(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  View.flashGate = function (k) { const g = gates[k - 1]; if (g && g.userData.ring) { g.userData.ring.material.color.set("#7aff7a"); g.userData.ring.material.emissive.set("#2aff2a"); g.userData.flash = 1; } };
  View.resetGates = function () { gates.forEach((g) => { if (g.userData.ring) { g.userData.ring.material.color.set(g.userData.base || "#33e0ff"); g.userData.ring.material.emissive.set(g.userData.baseE || "#33e0ff"); } }); };

  // ---------- bord de piste, objets Kenney ----------
  // tribunes et tours à banderoles au départ, damiers à l'arrivée, réverbères en ville, tentes et panneaux à la fête et sur la côte
  function buildTrackside(tr) {
    const MD = window.ZoomModels && ZoomModels.decoReady ? ZoomModels : null; if (!MD || !MD.deco.grandStandCovered) return null;
    const g = new T.Group(); const n = tr.n, FL = tr.flags, FG = Track.FLAG; const VW = tr.vw || [];
    const bad = (i) => (FL[i] & (FG.MAG | FG.OVER | FG.UNDER | FG.NOWALL | FG.FORK | FG.XING | FG.CUT | FG.GAP | FG.TUNNEL | FG.MOVE | FG.BANK)) !== 0;
    const place = (k, i, side, off, face, s) => { const o = MD.decoObject(k); if (!o) return null; const u = side * (tr.w[i] + (VW[i] || 0) + off); o.position.set(tr.x[i] - Math.cos(tr.h[i]) * u, tr.y[i] - 0.05, tr.z[i] + Math.sin(tr.h[i]) * u); o.rotation.y = tr.h[i] + (face ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : 0); if (s) o.scale.setScalar(s); g.add(o); return o; };
    const B = tr.biome; const st = tr.start.idx;
    // départ
    [-1, 1].forEach((sd) => { const o = place(sd > 0 ? "bannerTowerRed" : "bannerTowerGreen", st + 6, sd, 1.4, false); });
    [16, 26].forEach((i) => { if (i < n - 10 && !bad(i)) place("grandStandCovered", i, (i === 16 ? 1 : -1) * (tr.biome === "neon" ? 1 : 1), 5.5, true, 1); });
    // arrivée
    [-1, 1].forEach((sd) => place("flagCheckers", n - 4, sd, 1.2, false));
    // drapeaux et bannières, la lumière les traverse à contre-jour
    if (window.ZoomPBR && ZoomPBR.on) g.children.forEach((o) => o.traverse((m) => { if (m.isMesh && m.material && !m.material.userData.sss) { m.material = m.material.clone(); m.material.userData.sss = 1; m.material.side = T.DoubleSide; ZoomPBR.translucent(m.material, 0.7); } }));
    // réverbères tous les 80 m en ville et dans l'espace
    if (B === "megapole" || B === "neon" || B === "usine") { for (let i = 40; i < n - 20; i += 40) { if (bad(i)) continue; const o = place(B === "usine" ? "lightPostLarge" : "lightPostModern", i, (i / 40) % 2 ? 1 : -1, 1.1, true); if (o && B === "neon") o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = new T.Color("#5affd8"); m.material.emissiveIntensity = 0.35; } }); } }
    // tentes et panneaux
    if (B === "foraine" || B === "cote") { [34, 46].forEach((i, k) => { if (i < n - 10 && !bad(i)) place("tent", i, k ? 1 : -1, 6, true); }); }
    if (B === "foraine" || B === "megapole" || B === "cote") { for (let i = 120; i < n - 40; i += 170) { if (bad(i)) continue; place("billboard", i, (i / 170) % 2 ? 1 : -1, 5, true, 1); } }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = View.quality !== "low"; m.receiveShadow = true; } });
    return g;
  }
  // quand les modèles arrivent, les voitures et les décors déjà posés sont remplacés
  function onDecoReady() {
    if (View.track && group && !View.track.chemin && !View.track.piste) { if (decorMesh) { group.remove(decorMesh); disposeDecor(decorMesh); } decorMesh = bakeDecor(View.track.decor, View.track.biome); group.add(decorMesh); if (trackside) group.remove(trackside); trackside = buildTrackside(View.track); if (trackside) { group.add(trackside); fuse(trackside, 160); }; }
  }
  // un modèle vient d'arriver, les voitures de ce type prennent leur vraie forme
  function remakeCars(carId) {
    Object.keys(View.cars).forEach((id) => { const o = View.cars[id]; if (o.carId !== carId) return; const c = makeCar(o.carId, o.hex, o.ghost, o.name); ["st", "tgt", "init", "rail", "air", "boost", "speed", "steer", "skid", "drTier", "draft", "hex", "name", "spin"].forEach((k) => { c[k] = o[k]; }); c.root.visible = o.root.visible; scene.remove(o.root); if (o.shadow) scene.remove(o.shadow); scene.add(c.root); if (c.shadow) scene.add(c.shadow); View.cars[id] = c; });
  }

  // ombre de contact, sombre et douce sous toute la caisse, elle pose la voiture sur la route
  let cTex = null, cGeo = null;
  function contactGeo() { return cGeo || (cGeo = new T.PlaneGeometry(3.1, 5.7)); }
  function contactTex() { if (cTex) return cTex; const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"), d = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x - 31.5) / 32, v = Math.abs(y - 63.5) / 64; const q = Math.pow(Math.pow(u, 3.2) + Math.pow(v, 3.6), 1 / 3.4); const a = clamp((1 - q) / 0.42, 0, 1); d.data[(y * 64 + x) * 4 + 3] = 255 * a * a * (3 - 2 * a); } g.putImageData(d, 0, 0); cTex = new T.CanvasTexture(c); return cTex; }

  // ---------- voitures ----------
  function makeCar(carId, hex, ghost, name) {
    const root = new T.Group(); const body = col(hex); const tr = ghost ? { transparent: true, opacity: 0.42, depthWrite: false } : {};
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: 0.55, metalness: 0.1, flatShading: true }, tr, o || {}));
    const mb = M(hex); const dark = M("#222a33"); const white = M("#f4f4f4"); const glass = M("#9fd8ff", { roughness: 0.2 });
    const add = (geo, m, x, y, z, rx, ry, rz) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; o.castShadow = !ghost; root.add(o); return o; };
    const wheels = []; if (window.ZoomMotos && ZoomMotos.is(carId)) { const mo = ZoomMotos.make(carId, hex, ghost); root.add(mo.root); const c = finishCar(root, wheels, carId, ghost, name, 2.5, M, mb, dark, true); c.moto = mo; c.setFar = (on) => mo.setFar(on); c.flame.scale.set(0.45, 0.45, 0.6); return c; }
    const KM = window.ZoomModels && ZoomModels.ready ? ZoomModels.car(carId, hex, ghost) : null;
    if (KM) { root.add(KM.root); KM.wheels.forEach((w) => wheels.push(w)); const c = finishCar(root, wheels, carId, ghost, name, KM.len, M, mb, dark, KM.baked); c.setFar = KM.setFar; return c; }
    const wheel = (x, y, z, r, wd) => { const w = new T.Mesh(G.cyl(r, r, wd, 10), dark); w.rotation.z = Math.PI / 2; w.castShadow = !ghost; const hub = new T.Mesh(G.cyl(r * 0.55, r * 0.55, wd * 1.05, 6), white); hub.rotation.z = Math.PI / 2; hub.position.x = Math.sign(x) * 0.02; const holder = new T.Group(); holder.rotation.order = "YXZ"; holder.position.set(x, y, z); holder.add(w); holder.add(hub); root.add(holder); wheels.push({ holder, front: z > 0 }); return w; };
    if (carId === "rallye") { add(G.box(2.1, 0.8, 4.0), mb, 0, 0.85, 0); add(G.box(1.8, 0.7, 2.0), glass, 0, 1.55, -0.2); add(G.box(1.9, 0.12, 2.1), white, 0, 1.95, -0.2); add(G.box(1.6, 0.18, 0.4), dark, 0, 1.2, 1.95); [[1.1, 1.3], [-1.1, 1.3], [1.1, -1.3], [-1.1, -1.3]].forEach(([x, z]) => wheel(x, 0.55, z, 0.55, 0.45)); for (let i = -1; i <= 1; i += 2) add(G.sph(0.14, 6, 5), M("#fff3a0", { emissive: col("#ffe060"), emissiveIntensity: 0.8 }), i * 0.55, 1.6, 2.0); }
    else if (carId === "toupie") { add(G.cyl(1.5, 1.6, 0.6, 14), mb, 0, 0.6, 0); const dome = add(new T.SphereGeometry(1.0, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, 0.9, 0.1); dome.scale.set(1, 0.9, 1.1); add(G.cyl(0.35, 0.35, 0.3, 8), white, 0, 1.0, -1.0); [[1.35, 1.0], [-1.35, 1.0], [1.35, -1.0], [-1.35, -1.0]].forEach(([x, z]) => wheel(x, 0.4, z, 0.4, 0.4)); }
    else if (carId === "bouboule") { const s = add(G.sph(1.25, 14, 10), mb, 0, 1.15, 0); s.scale.set(1, 0.85, 1.25); const dome = add(G.sph(0.8, 10, 8), glass, 0, 1.75, 0.2); dome.scale.set(1, 0.7, 1); [[1.15, 1.0], [-1.15, 1.0], [1.15, -1.0], [-1.15, -1.0]].forEach(([x, z]) => wheel(x, 0.5, z, 0.5, 0.45)); add(G.sph(0.2, 6, 5), white, 0.5, 1.05, 1.5); add(G.sph(0.2, 6, 5), white, -0.5, 1.05, 1.5); }
    else if (carId === "libellule") { add(G.box(1.3, 0.4, 4.0), mb, 0, 0.55, 0); add(G.sph(0.7, 10, 8), glass, 0, 0.95, 0.2).scale.set(1, 0.7, 1.5); add(G.box(3.3, 0.06, 0.9), mb, 0, 0.9, -1.4); add(G.box(0.1, 0.5, 0.9), mb, 1.6, 1.1, -1.4); add(G.box(0.1, 0.5, 0.9), mb, -1.6, 1.1, -1.4); add(G.cone(0.5, 1.2, 8), mb, 0, 0.55, 2.5).rotation.x = Math.PI / 2; [[0.95, 1.5], [-0.95, 1.5], [0.95, -1.4], [-0.95, -1.4]].forEach(([x, z]) => wheel(x, 0.38, z, 0.38, 0.34)); }
    else if (carId === "volt") { add(G.box(2.0, 0.42, 4.4), mb, 0, 0.55, 0); const nose = add(G.box(1.9, 0.3, 1.2), mb, 0, 0.5, 2.4); nose.rotation.x = 0.18; add(G.box(1.5, 0.42, 1.9), glass, 0, 0.95, -0.3); const glow = M("#9ff0ff", { emissive: col("#3ad8ff"), emissiveIntensity: 1 }); [-1, 1].forEach((sx) => add(G.box(0.08, 0.08, 4.2), glow, sx * 1.01, 0.62, 0)); const bolt = add(G.box(0.25, 0.04, 1.1), M("#ffe23a", { emissive: col("#ffcf1a"), emissiveIntensity: 0.6 }), 0, 0.78, 1.2); bolt.rotation.y = 0.5; add(G.box(2.0, 0.08, 0.5), dark, 0, 1.05, -2.1); [[1.05, 1.45], [-1.05, 1.45], [1.05, -1.45], [-1.05, -1.45]].forEach(([x, z]) => wheel(x, 0.45, z, 0.45, 0.4)); }
    else { add(G.box(2.0, 0.5, 4.2), mb, 0, 0.62, 0); add(G.box(1.45, 0.45, 1.7), glass, 0, 1.05, -0.35); add(G.box(1.2, 0.1, 0.5), dark, 0, 1.35, -2.0); add(G.box(0.12, 0.45, 0.12), dark, 0.7, 1.1, -1.9); add(G.box(0.12, 0.45, 0.12), dark, -0.7, 1.1, -1.9); add(G.box(1.9, 0.12, 0.9), dark, 0, 0.4, 2.1); [[1.05, 1.4], [-1.05, 1.4], [1.05, -1.4], [-1.05, -1.4]].forEach(([x, z]) => wheel(x, 0.48, z, 0.48, 0.42)); }
    // feux avant et arrière, et bandes de course
    { const D = { rallye: [2.0, -2.0, 0.95, 0.7], toupie: [1.55, -1.5, 0.65, 0.8], bouboule: [1.5, -1.4, 1.0, 0.6], libellule: [2.6, -2.0, 0.55, 0.45], volt: [2.95, -2.2, 0.55, 0.75], bolide: [2.1, -2.1, 0.62, 0.8] }[carId] || [2.1, -2.1, 0.62, 0.8];
      const head = M("#fff6c0", { emissive: col("#ffe890"), emissiveIntensity: 0.9 }), tail = M("#ff3030", { emissive: col("#ff1010"), emissiveIntensity: 0.9 });
      [-1, 1].forEach((sx) => { add(G.box(0.3, 0.14, 0.08), head, sx * D[3], D[2], D[0] + 0.02); add(G.box(0.34, 0.14, 0.08), tail, sx * D[3], D[2], D[1] - 0.02); });
      if (carId === "bolide") [-0.3, 0.3].forEach((sx) => add(G.box(0.18, 0.02, 3.6), white, sx, 0.89, 0)); }
    return finishCar(root, wheels, carId, ghost, name, 0, M, mb, dark);
  }
  // flamme de turbo, nom et ombre, communs aux deux sortes de voitures. Les modèles Kenney gardent quelques signes distinctifs de chaque voiture
  function finishCar(root, wheels, carId, ghost, name, len, M, mb, dark, baked) {
    const add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = !ghost; root.add(o); return o; };
    if (len && !baked) {
      const back = -len / 2;
      if (carId === "volt") { const glow = M("#9ff0ff", { emissive: col("#3ad8ff"), emissiveIntensity: 1.2 }); [-1, 1].forEach((sx) => add(G.box(0.07, 0.07, len * 0.8), glow, sx * 1.04, 0.55, 0)); }
      if (carId === "libellule") { add(G.box(2.6, 0.06, 0.6), mb, 0, 1.45, back + 0.5); }
    }
    const flame = new T.Mesh(flameGeo(), flameMat()); flame.position.set(0, 0.52, len ? -len / 2 + 0.12 : -2.1); flame.visible = false; flame.renderOrder = 6; root.add(flame);
    let label = null; if (name) { label = new T.Sprite(new T.SpriteMaterial({ map: labelTexture(name), depthTest: false, transparent: true })); label.scale.set(4.2, 1.05, 1); label.position.y = 3.3; label.renderOrder = 10; root.add(label); }
    const shadow = ghost ? null : new T.Mesh(contactGeo(), new T.MeshBasicMaterial({ map: contactTex(), color: 0, transparent: true, opacity: 0.62, depthWrite: false })); if (shadow) { shadow.rotation.x = -Math.PI / 2; }
    return { root, wheels, flame, label, shadow, carId, ghost, st: { x: 0, y: 0, z: 0, h: 0, p: 0 }, tgt: null, spin: 0, speed: 0, model: !!len, len: len || 4.2 };
  }
  // flammes de turbo, un jet bleu qui vire à l'orange à la sortie de chaque pot
  let flG = null, flM = null;
  function flameGeo() { if (flG) return flG; const P = [], U = [], I = []; [-0.42, 0.42].forEach((x) => [0, 1, 2].forEach((k) => { const a = k * Math.PI / 3, c = Math.cos(a) * 0.34, s = Math.sin(a) * 0.34, b = P.length / 3; P.push(x - c, -s, 0.1, x + c, s, 0.1, x - c, -s, -2.5, x + c, s, -2.5); U.push(0, 1, 1, 1, 0, 0, 1, 0); I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); })); flG = new T.BufferGeometry(); flG.setAttribute("position", new T.Float32BufferAttribute(P, 3)); flG.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); flG.setIndex(I); return flG; }
  function flameMat() { if (flM) return flM; const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"), im = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const t = y / 127, u = Math.abs(x / 63 - 0.5) * 2, w = 0.95 * Math.pow(1 - t, 0.75) * (0.55 + 0.9 * Math.min(1, t * 5)); const k = Math.max(0, 1 - u / Math.max(0.02, w)), a = Math.pow(k, 1.3) * Math.min(1, (1 - t) * 1.6); const o = (y * 64 + x) * 4, m = Math.min(1, t * 1.9); im.data[o] = 255 * (0.45 + 0.55 * m) * (0.4 + 0.6 * k); im.data[o + 1] = 255 * (0.75 - 0.33 * m) * (0.35 + 0.65 * k); im.data[o + 2] = 255 * (1 - 0.9 * m); im.data[o + 3] = 255 * a; } g.putImageData(im, 0, 0); const t = CT(c); flM = new T.MeshBasicMaterial({ map: t, color: new T.Color(2.4, 2.2, 2.0), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); return flM; }
  View.ensureCar = function (id, carId, hex, ghost, name) {
    let c = View.cars[id]; if (c && (c.carId !== carId || c.hex !== hex || c.ghost !== ghost || c.name !== name)) { scene.remove(c.root); if (c.shadow) scene.remove(c.shadow); c = null; }
    if (!c) { c = makeCar(carId, hex, ghost, name); c.hex = hex; c.name = name; try { const cd = window.ZoomCar && ZoomCar.CARS[carId]; c.vmax = cd ? cd.vmax : 52; } catch (e) { c.vmax = 52; } scene.add(c.root); if (c.shadow) scene.add(c.shadow); View.cars[id] = c; c.root.visible = false; }
    return c;
  };
  View.removeCar = function (id) { const c = View.cars[id]; if (c) { scene.remove(c.root); if (c.shadow) scene.remove(c.shadow); delete View.cars[id]; } };
  View.removeAllCars = function () { Object.keys(View.cars).forEach(View.removeCar); };
  View.setCarState = function (id, s, snap) {
    const c = View.cars[id]; if (!c) return; c.root.visible = true;
    if (snap || !c.init) { c.st = { x: s.x, y: s.y, z: s.z, h: s.h, p: s.p || 0 }; c.init = true; } else { c.st = { x: s.x, y: s.y, z: s.z, h: s.h, p: s.p || 0 }; }
    const rl = s.a === 2; if (rl !== !!c.rail) { c.rail = rl; c.st.h = s.h; } c.st.i = s.i || 0; c.air = s.a === 1 || s.a === true; c.boost = !!s.b; c.speed = s.speed || 0; c.steer = s.steer || 0; c.skid = s.skid || 0; c.drTier = s.dt || 0; c.draft = s.dr || 0; c.roll = s.r == null ? null : s.r; c.surf = s.sf; c.shk = s.sk || 0; c.fw = s.fw || null; c.up = s.up || null; c.bod = s.bod || null; c.gl = s.gl || 0; c.bk = s.bk || null; c.dwn = s.a === 3;
  };
  View.setCarTarget = function (id, s) { const c = View.cars[id]; if (!c) return; c.tgt = s; const rl = s.a === 2; if (!c.init || rl !== !!c.rail) { c.st = { x: s.x, y: s.y, z: s.z, h: s.h, p: s.p || 0, i: s.i || 0 }; c.init = true; } c.rail = rl; c.root.visible = true; c.air = s.a === 1 || s.a === true; c.dwn = s.a === 3; c.boost = !!s.b; };
  View.hideCar = function (id) { const c = View.cars[id]; if (c) { c.root.visible = false; c.init = false; if (c.shadow) c.shadow.visible = false; } };

  // ---------- route qui bouge, maillage recalculé à chaque image ----------
  function buildMover(mo, t) {
    const tr = View.track, mv = mo.mv; const a = Math.max(0, mv.a - 1), b = Math.min(tr.n - 1, mv.b + 1); const pos = mo.pos || (mo.pos = new Float32Array((b - a) * 18 * 7)), colr = mo.col || (mo.col = new Float32Array((b - a) * 18 * 7)); let k = 0;
    const put = (p, c) => { pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; colr[k] = c.r; colr[k + 1] = c.g; colr[k + 2] = c.b; k += 3; };
    const quad = (A, B2, C, D, c) => { put(A, c); put(B2, c); put(C, c); put(C, c); put(B2, c); put(D, c); };
    const Pt = (i, u, up) => { const dy = Track.moverDy(mv, i, t); return [tr.x[i] - Math.cos(tr.h[i]) * u, tr.y[i] + dy + (up || 0), tr.z[i] + Math.sin(tr.h[i]) * u]; };
    const rc = new T.Color(), cc2 = new T.Color();
    for (let i = a; i < b; i++) {
      const w0 = tr.w[i], w1 = tr.w[i + 1]; rc.copy(mo.road).multiplyScalar(0.95 + 0.07 * (i % 2)); if ((i >> 2) % 3 === 0) rc.lerp(mo.stripe, 0.25);
      quad(Pt(i, w0), Pt(i + 1, w1), Pt(i, -w0), Pt(i + 1, -w1), rc);
      cc2.copy(mo.cA[Math.floor(i / 2) % 2]);
      [1, -1].forEach((o) => { const A = Pt(i, o * w0), B2 = Pt(i + 1, o * w1), A2 = Pt(i, o * w0, 0.95), B3 = Pt(i + 1, o * w1, 0.95); if (o > 0) quad(A, B2, A2, B3, cc2); else quad(B2, A, B3, A2, cc2); const Ad = Pt(i, o * w0, -1.2), Bd = Pt(i + 1, o * w1, -1.2); if (o > 0) quad(A, B2, Ad, Bd, mo.road); else quad(B2, A, Bd, Ad, mo.road); });
    }
    const g = mo.m.geometry; if (!g.attributes.position) { g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(colr, 3)); } g.setDrawRange(0, k / 3); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  }
  View.moverClock = null;

  // ---------- particules ----------
  // Toute la fumée et la poussière tiennent dans un seul objet, dessiné d'un coup, au lieu d'une boule par grain. Même chose pour les étincelles.
  const SM_N = 900, SP_N = 200; let smoke = null, sparks = null; const free = [];
  function smokeTexture() {
    const S = 64, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), im = g.createImageData(S, S); const rn = mulberryJS(77), B = []; for (let k = 0; k < 15; k++) { const a = rn() * 6.28, d = rn() * 0.5; B.push([32 + Math.cos(a) * d * 30, 32 + Math.sin(a) * d * 30, 9 + rn() * 12]); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let q = 0; B.forEach(([bx, by, br]) => { const d = Math.hypot(x - bx, y - by) / br; if (d < 1) q += (1 - d * d) * 0.45; }); const e = clamp(1 - Math.hypot(x - 31.5, y - 31.5) / 32, 0, 1); const o = (y * S + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 205 + 50 * clamp(1 - y / S, 0, 1); im.data[o + 3] = 255 * clamp(q, 0, 1) * Math.min(1, e * 2.4); }
    g.putImageData(im, 0, 0); return new T.CanvasTexture(c);
  }
  function ensureParticles() {
    if (smoke) return; const dyn = (n, k) => new T.BufferAttribute(new Float32Array(n * k), k).setUsage(T.DynamicDrawUsage);
    const g = new T.BufferGeometry(); g.setAttribute("position", dyn(SM_N, 3)); g.setAttribute("aC", dyn(SM_N, 4)); g.setAttribute("aS", dyn(SM_N, 2)); g.setDrawRange(0, 0);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), { t: { value: smokeTexture() }, px: { value: 600 } }),
      vertexShader: "attribute vec4 aC; attribute vec2 aS; uniform float px; varying vec4 vC; varying float vR;\n#include <fog_pars_vertex>\nvoid main(){ vC = aC; vR = aS.y; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; float d = max(0.4, -mvPosition.z); vC.a *= clamp((d - 2.5) / 6.0, 0.0, 1.0); gl_PointSize = clamp(aS.x * px / d, 1.0, 220.0);\n#include <fog_vertex>\n}",
      fragmentShader: "uniform sampler2D t; varying vec4 vC; varying float vR;\n#include <fog_pars_fragment>\nvoid main(){ vec2 p = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); vec2 pr = vec2(c * p.x - s * p.y, s * p.x + c * p.y); vec4 k = texture2D(t, pr + 0.5); if (vR > 150.0) { k = vec4(vec3(1.0), 0.75 * smoothstep(0.5, 0.12, length(p * vec2(1.7, 1.0)))); } else if (vR > 50.0) { float an = atan(pr.y, pr.x * 1.9), rr = length(vec2(pr.x * 1.9, pr.y)); k = vec4(vec3(0.82 + 0.35 * p.y * -1.0), smoothstep(0.5, 0.36, rr * (1.0 + 0.22 * sin(an * 3.0 + vR * 7.0) + 0.14 * sin(an * 7.0 + vR * 3.0)))); } gl_FragColor = vec4(vC.rgb * k.rgb, vC.a * k.a); if (gl_FragColor.a < 0.004) discard;\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}" });
    smoke = new T.Points(g, m); smoke.frustumCulled = false; smoke.renderOrder = 5; scene.add(smoke);
    const h = new T.BufferGeometry(); h.setAttribute("position", dyn(SP_N * 2, 3)); h.setAttribute("color", dyn(SP_N * 2, 3)); h.setDrawRange(0, 0);
    sparks = new T.LineSegments(h, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sparks.frustumCulled = false; sparks.renderOrder = 6; scene.add(sparks);
  }
  const grab = (spark) => { ensureParticles(); let p = free.pop(); if (!p) { if (particles.length > SM_N + SP_N) return null; p = { v: new T.Vector3(), c: new T.Color() }; } particles.push(p); p.spark = !!spark; p.rot = Math.random() * 6.28; p.vr = (Math.random() - 0.5) * 1.6; return p; };
  function puff(x, y, z, color, n, speed, up, size) {
    let last = null;
    for (let i = 0; i < n; i++) {
      const p = grab(false); if (!p) return last;
      p.life = p.max = 0.4 + Math.random() * 0.5; p.c.set(color); p.alpha = 0.7; p.solid = false; p.wet = false; p.grav = 1.2; p.grow = 0.8; p.drag = 1.5; p.x = x; p.y = y; p.z = z; p.size = 0.72 * (size || 1) * (0.6 + Math.random() * 0.8);
      const a = Math.random() * 6.28, s = speed * (0.4 + Math.random() * 0.8); p.v.set(Math.cos(a) * s, up * (0.5 + Math.random()), Math.sin(a) * s); last = p;
    }
    return last;
  }
  View.puff = puff;
  // poussière derrière les roues, basse et transparente pour ne jamais cacher la route. Elle s'étale en retombant
  function dust(x, y, z, color, size) { const p = puff(x, y, z, color, 1, 1.0, 0.7, (size || 1.1) * 1.5); if (p) { p.alpha = 0.24; p.max = p.life = 0.7 + Math.random() * 0.6; p.grow = 1.5; p.grav = 0.25; } }
  // étincelles d'un choc contre un mur, des traits vifs qui retombent vite et rebondissent
  View.sparks = function (x, y, z, nx, nz, n) {
    for (let i = 0; i < (n || 12) * 2; i++) {
      const p = grab(true); if (!p) return; p.max = p.life = 0.22 + Math.random() * 0.45; p.c.set(Math.random() < 0.5 ? "#ffd27a" : "#ff8a2a").multiplyScalar(2.6); p.alpha = 1; p.grav = -19; p.grow = 0; p.drag = 0.6; p.x = x; p.y = y; p.z = z; p.floor = y - 0.5;
      const sp = 6 + Math.random() * 11; p.v.set(nx * sp * 0.6 + (Math.random() - 0.5) * 8, 1.5 + Math.random() * 5, nz * sp * 0.6 + (Math.random() - 0.5) * 8);
    }
  };
  function stepParticles(dt) {
    if (!smoke) return; let a = 0, b = 0; const sg = smoke.geometry, P = sg.attributes.position.array, C = sg.attributes.aC.array, S = sg.attributes.aS.array, lg = sparks.geometry, Q = lg.attributes.position.array, K = lg.attributes.color.array;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; if (p.life <= 0) { particles[i] = particles[particles.length - 1]; particles.pop(); free.push(p); continue; }
      const v = p.v, dr = Math.max(0, 1 - dt * p.drag); v.y += p.grav * dt; v.multiplyScalar(dr); p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; const k = p.life / p.max;
      if (p.spark) { if (p.y < p.floor && v.y < 0) { p.y = p.floor; v.y *= -0.35; } if (b >= SP_N) continue; const o = b++ * 6, l = 0.035; Q[o] = p.x; Q[o + 1] = p.y; Q[o + 2] = p.z; Q[o + 3] = p.x - v.x * l; Q[o + 4] = p.y - v.y * l; Q[o + 5] = p.z - v.z * l; K[o] = p.c.r * k; K[o + 1] = p.c.g * k; K[o + 2] = p.c.b * k; K[o + 3] = p.c.r * k * 0.15; K[o + 4] = p.c.g * k * 0.1; K[o + 5] = 0; continue; }
      p.size *= 1 + dt * p.grow; p.rot += p.vr * dt; if (a >= SM_N) continue; const fin = Math.min(1, (1 - k) * 9); P[a * 3] = p.x; P[a * 3 + 1] = p.y; P[a * 3 + 2] = p.z; C[a * 4] = p.c.r; C[a * 4 + 1] = p.c.g; C[a * 4 + 2] = p.c.b; C[a * 4 + 3] = p.solid ? p.alpha * Math.min(1, k * 4) : p.alpha * k * fin; S[a * 2] = p.size; S[a * 2 + 1] = p.solid ? (p.wet ? 200 : 100) + (p.rot % 6.283) : p.rot; a++;
    }
    sg.setDrawRange(0, a); lg.setDrawRange(0, b * 2); smoke.visible = a > 0; sparks.visible = b > 0; smoke.material.uniforms.px.value = renderer.domElement.height * 0.5 / Math.tan(camera.fov * Math.PI / 360);
    if (a) [["position", 3], ["aC", 4], ["aS", 2]].forEach(([n, z]) => { const t = sg.attributes[n]; t.updateRange.count = a * z; t.needsUpdate = true; }); if (b) ["position", "color"].forEach((n) => { const t = lg.attributes[n]; t.updateRange.count = b * 6; t.needsUpdate = true; });
  }
  // Traces de pneus. Chaque roue laisse un ruban continu avec le dessin de la gomme, plus ou moins marqué selon la glisse, qui commence et finit en fondu.
  // Sur le bitume elles n'apparaissent que quand ça glisse. Sur la terre, le sable et la neige les roues creusent toujours un sillon.
  const MK_N = 3200; let mkGeo = null, mkMesh = null, mkPos = null, mkCol = null, mkUv = null, mkHead = 0, mkLo = 1e9, mkHi = -1;
  function treadTexture() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"), im = g.createImageData(64, 128), rn = mulberryJS(9);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = x / 63, e = Math.min(u, 1 - u) * 2; let a = clamp(e * 7, 0, 1); [0.27, 0.5, 0.73].forEach((q) => { if (Math.abs(u - q) < 0.028) a *= 0.32; }); const lat = ((y + Math.abs(u - 0.5) * 34) % 16) / 16; if (lat < 0.16 && (u < 0.27 || u > 0.73)) a *= 0.45; a *= 0.72 + 0.28 * rn(); const o = (y * 64 + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = 255 * a; }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function ensureMarks() {
    if (mkMesh) return; mkGeo = new T.BufferGeometry(); mkPos = new Float32Array(MK_N * 12); mkCol = new Float32Array(MK_N * 16); mkUv = new Float32Array(MK_N * 8); const ix = new Uint16Array(MK_N * 6); for (let i = 0; i < MK_N; i++) { const a = i * 4; ix.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], i * 6); }
    mkGeo.setAttribute("position", new T.BufferAttribute(mkPos, 3).setUsage(T.DynamicDrawUsage)); mkGeo.setAttribute("color", new T.BufferAttribute(mkCol, 4).setUsage(T.DynamicDrawUsage)); mkGeo.setAttribute("uv", new T.BufferAttribute(mkUv, 2).setUsage(T.DynamicDrawUsage)); mkGeo.setIndex(new T.BufferAttribute(ix, 1)); mkGeo.setDrawRange(0, 0);
    mkMesh = new T.Mesh(mkGeo, new T.MeshBasicMaterial({ map: treadTexture(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide })); mkMesh.frustumCulled = false; mkMesh.renderOrder = 1; scene.add(mkMesh);
  }
  function clearMarks() { if (mkGeo) mkGeo.setDrawRange(0, 0); mkHead = 0; mkLo = 1e9; mkHi = -1; particles.splice(0).forEach((p) => free.push(p)); Object.values(View.cars).forEach((c) => { c.mk = null; }); }
  // a et b sont deux bords de ruban { l, r, v, k }, l et r les points gauche et droit, v la distance parcourue, k l'intensité
  function addMark(a, b, color) {
    ensureMarks(); const s = mkHead % MK_N; mkHead++; mkLo = Math.min(mkLo, s); mkHi = Math.max(mkHi, s); const p = s * 12, c = s * 16, u = s * 8;
    [a.l, a.r, b.l, b.r].forEach((q, j) => { mkPos[p + j * 3] = q[0]; mkPos[p + j * 3 + 1] = q[1]; mkPos[p + j * 3 + 2] = q[2]; const e = j < 2 ? a : b; mkCol[c + j * 4] = color.r; mkCol[c + j * 4 + 1] = color.g; mkCol[c + j * 4 + 2] = color.b; mkCol[c + j * 4 + 3] = e.k; mkUv[u + j * 2] = j % 2; mkUv[u + j * 2 + 1] = e.v; });
  }
  function flushMarks() {
    if (mkHi < 0) return; const n = mkHi - mkLo + 1; [["position", 12], ["color", 16], ["uv", 8]].forEach(([k, z]) => { const a = mkGeo.attributes[k]; a.updateRange.offset = mkLo * z; a.updateRange.count = n * z; a.needsUpdate = true; }); mkGeo.setDrawRange(0, Math.min(mkHead, MK_N) * 6); mkLo = 1e9; mkHi = -1;
  }
  const MK_ASPH = new T.Color("#08080a"), MK_DIRT = new T.Color("#2f2013"), MK_SNOW = new T.Color("#5d7590"), MK_VERGE = new T.Color();
  // sol sous une voiture, d'après le circuit. 0 bitume, 1 terre, 2 glace, 6 bas-côté
  function groundOf(c) { const tr = View.track; const i = Math.max(0, Math.min(tr.n - 1, Math.round(c.st.i || 0))); const s = c.st; const u = (s.x - tr.x[i]) * -Math.cos(tr.h[i]) + (s.z - tr.z[i]) * Math.sin(tr.h[i]); if (tr.vw && tr.vw[i] > 0.3 && Math.abs(u) > tr.w[i] - 0.25) return 6; return tr.surf[i]; }
  // un choc en l'air contre la limite de la piste. Une paroi de lumière apparaît un instant là où la voiture a tapé
  const SHD = { l: [], k: 0 };
  View.shield = function (x, y, z, nx, ny, nz, hex) {
    let m = SHD.l[SHD.k % 4]; if (!m) { const mt = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, c: { value: new T.Color() } }, vertexShader: "varying vec2 u; void main(){ u = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 u; uniform float a; uniform vec3 c; float hx(vec2 p){ p = abs(p); return max(dot(p, vec2(0.5, 0.8660254)), p.x); } void main(){ vec2 r = vec2(1.0, 1.7320508), p = u * 1.5; vec2 g1 = mod(p, r) - r * 0.5, g2 = mod(p - r * 0.5, r) - r * 0.5; vec2 g = dot(g1, g1) < dot(g2, g2) ? g1 : g2; float e = smoothstep(0.38, 0.49, hx(g)); float d = length(u / vec2(4.2, 2.6)); float ring = smoothstep(0.16, 0.0, abs(d - (1.0 - a) * 1.1)); float f = (1.0 - smoothstep(0.35, 1.0, d)); gl_FragColor = vec4(c * (e * 1.3 + 0.18 + ring) * f * a, 1.0); }" }); m = new T.Mesh(new T.PlaneGeometry(8.4, 5.2), mt); m.frustumCulled = false; m.renderOrder = 8; m.onBeforeRender = () => { const t = (performance.now() - m.userData.t) / 480; mt.uniforms.a.value = Math.max(0, 1 - t); if (t > 1) m.visible = false; }; SHD.l[SHD.k % 4] = m; }
    SHD.k++; m.position.set(x, y, z); m.lookAt(x + nx, y + ny, z + nz); m.material.uniforms.c.value.set(hex || "#38d8ff"); m.userData.t = performance.now(); m.visible = true; if (m.parent !== scene) scene.add(m);
  };
  // rallye. Poussière, boue projetée, neige soulevée, gerbes d'eau et ornières qui suivent le relief
  const NFX = { foret: ["#86694b", 0.3], campagne: ["#b89f76", 0.42], montagne: ["#b0a898", 0.42], falaise: ["#b8ae9a", 0.42], neige: ["#eef4fa", 0.42] }; const NMK = { foret: new T.Color("#2a1c10"), campagne: new T.Color("#3a2918"), montagne: new T.Color("#4a443a"), falaise: new T.Color("#4a443a"), neige: new T.Color("#7f92a6") }, NMUD = new T.Color("#140b05"), _mkc = new T.Color();
  const cid0 = (c) => c === View.cars[followId];
  function carFxNature(c, dt) {
    const tw = c.moto ? 0.02 : 0.84; const s = c.st; const tr = View.track, N = ZoomChemin3D; if (c.ghost || !c.root.visible) { c.mk = null; return; } const spd = Math.abs(c.speed || 0); const i = Math.max(0, Math.min(tr.n - 1, Math.round(s.i || 0))); const z = tr.zones[tr.zn[i]].id; const gnd = groundOf(c); const mud = gnd === 9, water = gnd === 7 || c.surf === 7, ice = gnd === 2; const fx = Math.sin(s.h), fz = Math.cos(s.h), rx = -Math.cos(s.h), rz = Math.sin(s.h), back = (c.len || 4.2) / 2 - 0.6; const slip = (c.skid > 0.5 || c.drTier > 0) && spd > 5;
    // la carrosserie se salit. Vite dans la boue, doucement ailleurs, et l'eau la rince
    { const u = c.mudU === undefined ? (c.mudU = (() => { let q = null; c.root.traverse((o) => { if (o.material && o.material.userData && o.material.userData.mud) q = o.material.userData; }); return q; })()) : c.mudU; c.dirtA = clamp((c.dirtA || 0) + dt * (c.air ? 0 : mud ? 0.42 * Math.min(1, spd / 12) : water ? -0.35 : z === "neige" ? 0.001 : 0.009 * Math.min(1, spd / 25)), 0, 1); if (u) { u.mud.value += (c.dirtA - u.mud.value) * Math.min(1, dt * 4); const tc = mud ? "#3e2916" : z === "neige" ? "#cfd8e2" : z === "foret" ? "#4a3220" : "#8a7452"; if (c.dirtC !== tc && c.dirtA < 0.4) { c.dirtC = tc; u.mudC.value.set(tc); } } }
    // gaz d'échappement, un filet gris qui s'épaissit quand le moteur force
    { const E0 = c.emi || (c.emi = {}); const acc = (spd - (c.exS || 0)) / Math.max(dt, 0.004); c.exS = spd; c.exA = (c.exA || 0) * 0.9 + Math.max(0, acc) * 0.1; const pr = spd < 3 ? 0.14 : clamp(c.exA / 26, 0, 1) * 0.5 * (1 - Math.min(1, spd / 45)); E0.x = Math.min(3, (E0.x || 0) + pr * 60 * dt); while (!c.air && E0.x >= 1) { E0.x--; const p = puff(s.x - fx * (back + 0.75) + rx * 0.6 * tw, s.y + 0.42, s.z - fz * (back + 0.75) + rz * 0.6 * tw, "#8d8f94", 1, 0.35, 0.5, 0.75); if (p) { p.alpha = 0.26; p.life = p.max = 0.7 + Math.random() * 0.6; p.grow = 2.1; p.grav = 0.7; p.v.x -= fx * 1.6; p.v.z -= fz * 1.6; } } }
    if (c.air) { c.mk = null; return; }
    const k = Math.min(1, spd / 34), wh = (o, d) => [s.x + fx * d + rx * o * tw, s.y + 0.16, s.z + fz * d + rz * o * tw];
    // les jets sont comptés par seconde, donc aussi fournis sur un ordinateur lent que sur un rapide. Les voitures lointaines en font moins
    const cd = camera.position.distanceTo(c.root.position), dk = (cid0(c) ? 1 : 0.55) * clamp(1.25 - cd / 90, 0, 1) * (View.quality === "low" ? 0.5 : 1); const E = c.emi || (c.emi = {});
    const em = (key, rate, f) => { E[key] = Math.min(9, (E[key] || 0) + rate * dk * dt); while (E[key] >= 1) { E[key]--; f(Math.random() * dt * spd); } };
    const drop = (w, back2, col, side, bk, up, size, life) => { const p = puff(w[0] - fx * back2, w[1], w[2] - fz * back2, col, 1, 0.7, up, size); if (p) { p.alpha = 1; p.solid = true; p.size *= 1.45; p.grav = -14; p.grow = 0; p.drag = 0.35; p.life = p.max = life; p.v.x += -fx * bk + rx * side; p.v.z += -fz * bk + rz * side; } return p; };
    if (water && spd > 4) {
      em("w1", 330 * (0.3 + k), (q) => { const o = Math.random() < 0.5 ? 1 : -1, w = wh(o, Math.random() < 0.6 ? 1.3 : -back); const d = drop(w, q, Math.random() < 0.5 ? "#e6eef0" : "#a9bcc0", o * (2.4 + 5.5 * k) * (0.4 + Math.random()), -spd * (0.4 + Math.random() * 0.3), 3 + 3.8 * k, 0.06 + Math.random() * Math.random() * 0.24, 0.5 + Math.random() * 0.4); if (d) d.wet = true; });
      em("w2", 60 * (0.3 + k), (q) => { const o = Math.random() < 0.5 ? 1 : -1, w = wh(o, 0.6); const p = puff(w[0] - fx * q, w[1], w[2] - fz * q, "#d3dfe2", 1, 1.4, 2.2 + 2 * k, 1.1 + 0.8 * k); if (p) { p.alpha = 0.46; p.grav = -7; p.grow = 1.8; p.drag = 0.8; p.v.x += rx * o * 3.8 * k + fx * spd * 0.5; p.v.z += rz * o * 3.8 * k + fz * spd * 0.5; } });
    } else if (mud && spd > 2.5) {
      em("m1", 330 * (0.3 + k), (q) => { const o = Math.random() < 0.5 ? 1 : -1, rear = Math.random() < 0.72, w = wh(o, rear ? -back : 1.35), big = Math.random(); drop(w, q, big < 0.45 ? "#24160c" : big < 0.8 ? "#352212" : "#412b18", o * (0.3 + Math.random() * (rear ? 2.2 : 5)), -spd * (rear ? 0.3 + Math.random() * 0.4 : 0.55 + Math.random() * 0.25), 2.6 + 3.8 * k, 0.1 + big * big * big * 0.4, 0.55 + Math.random() * 0.45); });
      em("m2", 60 * (0.35 + k), (q) => { const o = Math.random() < 0.5 ? 1 : -1, w = wh(o, -back); const p = puff(w[0] - fx * q, w[1] + 0.05, w[2] - fz * q, "#4a3220", 1, 0.9, 1.5 + 1.4 * k, 0.9 + 0.7 * k); if (p) { p.alpha = 0.5; p.grav = -5; p.grow = 1.8; p.drag = 0.8; p.v.x += fx * spd * 0.45; p.v.z += fz * spd * 0.45; p.life = p.max = 0.45 + Math.random() * 0.3; } });
    } else if (!ice && spd > 5) {
      const D = NFX[z];
      em("d1", (12 + 46 * k) * (slip ? 2.2 : 1), (q) => { const o = Math.random() < 0.5 ? 1 : -1, w = wh(o, -back); const p = puff(w[0] - fx * q, w[1] + 0.05, w[2] - fz * q, D[0], 1, 1.1 + (slip ? 1.6 : 0), 0.7 + 0.6 * k, 1.1 + 0.9 * k + (slip ? 0.6 : 0)); if (p) { p.alpha = D[1] * (slip ? 1.5 : 1); p.life = p.max = 0.9 + Math.random() * 1.0; p.grow = 1.5; p.v.x += fx * spd * 0.35; p.v.z += fz * spd * 0.35; p.grav = z === "neige" ? -0.8 : 0.35; } });
      em("d2", (z === "neige" ? 60 : 30) * k * (slip ? 2 : 1), (q) => { const o = Math.random() < 0.5 ? 1 : -1; drop(wh(o, -back), q, z === "neige" ? "#f2f6fb" : z === "foret" ? "#4a3420" : "#6e675a", o * Math.random() * 1.6, -spd * (0.2 + Math.random() * 0.4), 2 + 2.8 * k, 0.1 + Math.random() * 0.15, 0.4 + Math.random() * 0.35); });
    }
    c.mudy = mud ? 1 : Math.max(0, (c.mudy || 0) - spd * dt / 46 - (water ? dt * 3 : 0)); const my = c.mudy; if (my > 0.05 && !mud && spd > 5) em("m3", 150 * my * (0.3 + k), (q) => { const o = Math.random() < 0.5 ? 1 : -1; drop(wh(o, -back), q, "#3a2616", o * Math.random() * 1.6, -spd * (0.2 + Math.random() * 0.45), 2.4 + 3 * k, 0.11 + Math.random() * 0.22, 0.45 + Math.random() * 0.4); }); const want = water || spd < 1.5 ? 0 : ice ? 0.12 : mud ? 0.92 : Math.max(slip ? 0.66 : 0.36, my * 0.85); c.mkK = (c.mkK || 0) + (want - (c.mkK || 0)) * Math.min(1, dt * 9); if (c.mkK < 0.03) { c.mk = null; return; }
    const cl = mud ? NMUD : my > 0.02 ? _mkc.copy(NMK[z]).lerp(NMUD, Math.min(1, my * 1.3)) : NMK[z], hw = mud ? 0.21 : 0.17, M = c.mk || (c.mk = [null, null, null, null]), fr = (c.len || 4.2) / 2 - 0.75, gy = N.groundY;
    for (let w = 0; w < 4; w += c.moto ? 2 : 1) { const o = w % 2 ? -1 : 1, d = w < 2 ? -back : fr, cx = s.x + fx * d + rx * tw * o, cz = s.z + fz * d + rz * tw * o, q = M[w], kk = c.mkK * (w < 2 ? 1 : 0.6); if (!q) { const y = gy(cx, cz) + 0.035; M[w] = { l: [cx - rx * hw, y, cz - rz * hw], r: [cx + rx * hw, y, cz + rz * hw], v: 0, k: 0, x: cx, z: cz }; continue; } const mx = cx - q.x, mz = cz - q.z, ml = Math.hypot(mx, mz); if (ml < 0.62) continue; if (ml > 5) { M[w] = null; continue; } const ux = -mz / ml * hw, uz = mx / ml * hw; const e = { l: [cx - ux, gy(cx - ux, cz - uz) + 0.035, cz - uz], r: [cx + ux, gy(cx + ux, cz + uz) + 0.035, cz + uz], v: q.v + ml * 0.9, k: kk, x: cx, z: cz }; if (q.v === 0) { q.l = [q.x - ux, q.l[1], q.z - uz]; q.r = [q.x + ux, q.r[1], q.z + uz]; } addMark(q, e, cl); M[w] = e; }
  }
  // ---------- mode course, voitures et effets posés sur une route en 3D ----------
  const _pf = window.ZoomPiste ? ZoomPiste.newFrame() : null, _F = new T.Vector3(), _N = new T.Vector3(), _S = new T.Vector3(), _pq = new T.Quaternion(), _sh = new T.Vector3();
  // avant, dessus et droite d'une voiture. Ma voiture les donne, celles des autres se déduisent de la route sous leurs roues
  function pistePose(c, dt) {
    const s = c.st, tr = View.track; const V3 = c.v3 || (c.v3 = { f: new T.Vector3(0, 0, 1), n: new T.Vector3(0, 1, 0), r: new T.Vector3(-1, 0, 0), q: new T.Quaternion(), i: s.i || 0, ok: false });
    if (c.fw) { _F.set(c.fw[0], c.fw[1], c.fw[2]); _N.set(c.up[0], c.up[1], c.up[2]); V3.i = s.i || 0; }
    else {
      const hint = Math.abs((s.i || 0) - V3.i) > 14 ? s.i || 0 : V3.i; ZoomPiste.locate(tr, tr.piste.H, s.x, s.y, s.z, hint, 0, _pf); V3.i = _pf.idx; const o = _pf;
      if (c.air && !c.rail) { const p = clamp(s.p || 0, -0.9, 0.9), cp = Math.cos(p); _F.set(Math.sin(s.h) * cp, Math.sin(p), Math.cos(s.h) * cp); _N.set(0, 1, 0); }
      else { _N.set(o.nx, o.ny, o.nz); if (c.rail) { const ch = Math.cos(s.h), sh = Math.sin(s.h); _F.set(o.tx * ch - o.sx * sh, o.ty * ch - o.sy * sh, o.tz * ch - o.sz * sh); } else _F.set(Math.sin(s.h), 0, Math.cos(s.h)); }
      _N.addScaledVector(_F, 0); _F.addScaledVector(_N, -_F.dot(_N)).normalize(); if (c.air) _N.addScaledVector(_F, -_N.dot(_F)).normalize();
    }
    _S.crossVectors(_N, _F).normalize(); _N.crossVectors(_F, _S).normalize(); _m.makeBasis(_S, _N, _F); _pq.setFromRotationMatrix(_m); if (!V3.ok || c.fw) { V3.q.copy(_pq); V3.ok = true; } else V3.q.slerp(_pq, 1 - Math.exp(-dt * 16));
    c.root.quaternion.copy(V3.q); V3.f.set(0, 0, 1).applyQuaternion(V3.q); V3.n.set(0, 1, 0).applyQuaternion(V3.q); V3.r.set(-1, 0, 0).applyQuaternion(V3.q);
  }
  // ---------- les motos ----------
  // Inclinaison, roue levée, gestes du pilote et chute. Ma moto donne tout, celle des autres se devine à sa vitesse et à la façon dont elle tourne
  function motoPose(c, dt, PI3, NAT) {
    const m = c.moto, s = c.st, cross = m.kind === "cross", P = c.mp || (c.mp = { l: 0, w: 0, k: 0, hd: s.h, v: 0, a: 0, hang: 0, st: cross ? 0.4 : 0, up: 0, ft: 0, cp: 0, dv: 0, lk: 0, dn: 0, wh: 0, t: Math.random() * 9 }); const spd = Math.abs(c.speed || 0); P.t += dt; const E = (k, v, r) => { P[k] += (v - P[k]) * Math.min(1, dt * r); return P[k]; }; const parked = showroom && !podiumG;
    const acc = dt > 0 ? (spd - P.v) / dt : 0; P.v = spd; E("a", clamp(acc, -50, 40), 8); let ln = 0, wl = 0, tk = 0, brk = 0, whp = 0, comp = 0, dwn = 0;
    if (parked) { ln = 0; } else if (c.bk) { const b = c.bk; ln = -b.l; wl = b.w; tk = b.k; brk = b.b === 2 ? 1 : 0; whp = b.h; dwn = b.d; if (NAT) comp = clamp(-b.g, -0.2, 0.17); else if (c.bod) comp = clamp(-c.bod[0], -0.08, 0.15); }
    else { const w = dt > 0 ? wrap(s.h - P.hd) / dt : 0; const flat = !(PI3 && c.v3 && c.v3.n.y < 0.6); const LM = cross ? 0.8 : 0.98; ln = c.air || !flat || Math.abs(w) > 6 ? 0 : clamp(w * spd / (cross ? 26 : 34), -1, 1) * LM; wl = P.a > 14 && spd < 24 ? 0.2 : P.a < -26 ? -0.08 : 0; tk = P.a > -2 && spd > 34 && Math.abs(ln) < 0.2 ? 1 : 0; brk = P.a < -14 ? 1 : 0; dwn = c.dwn ? 60 : 0; if (NAT && c.air) comp = -0.12; }
    P.hd = s.h; const L = E("l", ln, c.bk ? 26 : 7), W = E("w", wl, c.bk ? 26 : 5), K = E("k", tk, 5), B = E("up", brk, 7), A = Math.abs(L), sg = L > 0 ? 1 : -1; const air = c.air ? 1 : 0;
    const q = { lean: L + whp * -0.75, wheel: W, tuck: K, spin: c.spin * 1.35, bob: Math.sin(P.t * 5.2) * 0.008 * (1 - K), nod: B * 0.08 };
    q.comp = E("cp", comp + (cross ? 0 : B * 0.01), 20) / m.root.scale.x; q.dive = E("dv", clamp(-P.a * 0.0011, -0.03, 0.05) + B * 0.02, 9); q.steer = -L * 0.06 + (c.steer || 0) * 0.42 * (1 - Math.min(1, spd / 13)) + (c.bk && c.bk.wb ? Math.sin(P.t * 38) * 0.12 * Math.min(1, c.bk.wb / 20) : 0); const h1 = clamp(L / (cross ? 0.8 : 0.9), -1, 1);
    if (cross) { q.stand = E("st", parked ? 0 : air ? 1 : A > 0.38 && spd < 30 ? 0.05 : clamp(0.55 + spd / 60 + (c.shk || 0), 0, 1), 5); q.sit = 1 - q.stand > 0.75 ? 0.6 * (1 - q.stand) : 0; q.hang = E("hang", -h1 * 0.55, 6); q.back = E("ft2", (B * 0.9 + (W > 0.1 ? 0.6 : 0) + (air && s.p < -0.1 ? 0.8 : 0) + (parked ? 0 : 0.15)), 5); q.up = B * 0.5; q.foot = E("ft", A > 0.42 && spd < 27 && !air ? sg * clamp((A - 0.42) * 4, 0, 1) : 0, 6); q.lean += 0; if (air) { q.rh = -0.12; q.fh = -0.12; } }
    else { q.hang = E("hang", h1, 5.5); q.up = B * 0.95 + (parked ? 0.25 : 0); q.fwd = K * 0.2; q.stand = air ? 0.7 : 0; }
    q.look = E("lk", h1, 7); q.level = -L * (cross ? 0.35 : 0.22);
    // chute, la moto se couche et glisse, le pilote roule à côté puis revient
    const D = E("dn", dwn > 12 ? 1 : 0, dwn > 12 ? 9 : 6); if (D > 0.01) { if (!P.fs) { P.fs = sg || 1; P.ft0 = P.t; } const el = P.t - P.ft0; q.lean = lerp(q.lean, P.fs * 1.38, D); q.free = D; q.hang = 0; q.tuck = 0; q.foot = 0; q.wheel *= 1 - D; m.pose(q, dt); const g = m.rg; const fly = Math.sin(clamp(el / 0.42, 0, 1) * Math.PI) * 0.7, tum = 5.2 * (1 - Math.exp(-el * 2.2)); if (g.parent !== m.root) m.root.add(g); g.position.set(P.fs * 1.15 * D, (-0.62 + fly) * D, 1.9 * D * (1 - Math.exp(-el * 3))); g.rotation.set(D * 1.35, 0, P.fs * tum * D, "YXZ"); { const hy = m.D.hip[1] - 0.25; g.position.y += hy * 0.28 * D; } }
    else { if (P.fs) { P.fs = 0; } if (m.rg.parent !== m.chas) { m.chas.add(m.rg); m.rg.position.set(0, 0, 0); m.rg.rotation.set(0, 0, 0); } m.pose(q, dt); }
    m.root.rotation.y = whp * -0.55; m.skin.visible = !m.far && !(camMode === 2 && cid0(c) && !showroom && !lookBack && !podiumG && !tvOn); c.lean = L; c.knee = c.bk ? !!c.bk.kn : A > 0.75 && spd > 20 && !cross; if (c.shadow) c.shadow.scale.set(0.46 + A * 0.35, 0.62, 1);
  }
  // la caisse bouge sur ses ressorts pendant que les roues restent au sol
  function pisteBody(c) {
    if (c.bodyO === undefined) { c.bodyO = null; if (c.wheels.length) { let o = c.wheels[0].holder; while (o.parent && o.parent !== c.root) o = o.parent; if (o.parent === c.root) { c.bodyO = o; c.bodyY = o.position.y; c.wheels.forEach((w) => { w.y0 = w.holder.position.y; const p = new T.Vector3(); w.holder.getWorldPosition(p); c.root.worldToLocal(p); w.lx = p.x; w.lz = p.z; const k = new T.Vector3(); w.holder.parent.getWorldScale(k); w.k = k.y || 1; }); } } }
    if (!c.bodyO) return; const b = c.bod || [0, 0, 0]; c.bodyO.position.y = c.bodyY + b[0]; c.bodyO.rotation.x = -b[1]; c.bodyO.rotation.z = -b[2]; c.wheels.forEach((w) => { w.holder.position.y = w.y0 - (b[0] + b[1] * w.lz - b[2] * w.lx) / w.k; });
  }
  function carFxPiste(c, dt) {
    const s = c.st, v = c.v3; if (!v || c.ghost || !c.root.visible) { c.mk = null; return; } const tw = c.moto ? 0.02 : 0.84; const spd = Math.abs(c.speed || 0), tr = View.track; const F = v.f, N = v.n, Rr = v.r, back = (c.len || 4.2) / 2 - 0.55; const E = c.emi || (c.emi = {}); const em = (k, rate, f) => { E[k] = Math.min(8, (E[k] || 0) + rate * dt); while (E[k] >= 1) { E[k]--; f(); } }; const at = (o, d, h) => [s.x + F.x * d + Rr.x * o + N.x * h, s.y + F.y * d + Rr.y * o + N.y * h, s.z + F.z * d + Rr.z * o + N.z * h];
    const i = clamp(Math.round(v.i), 0, tr.n - 1), g = c.fw ? c.surf || 0 : tr.surf[i]; const slip = (c.skid > 0.5 || c.drTier > 0) && spd > 7;
    if (c.air) { c.mk = null; return; }
    // au creux d'un looping la caisse racle la route et fait des étincelles
    if (c.gl > 3.4 && spd > 30) em("rac", 70 * (c.gl - 3), () => { const p = at((Math.random() - 0.5) * 1.5, -back + 0.3, 0.12); View.sparks(p[0], p[1], p[2], -F.x * 0.3, -F.z * 0.3, 0.5); });
    // le genou et le cale-pied frottent quand la moto est couchée au maximum
    if (c.moto && c.knee && !c.dwn) em("gen", 26, () => { const sd = c.lean > 0 ? -1 : 1, p = at(sd * 0.72, 0.05, 0.05); View.sparks(p[0], p[1], p[2], -F.x * 0.5, -F.z * 0.5, 0.5); }); if (c.dwn || (c.bk && c.bk.d > 20)) em("rcl", 90, () => { const p = at((Math.random() - 0.5), (Math.random() - 0.5) * 1.6, 0.1); View.sparks(p[0], p[1], p[2], -F.x * 0.4, -F.z * 0.4, 0.5); });
    if (slip && g !== 2) em("fum", 46, () => { const o = Math.random() < 0.5 ? tw : -tw, p = at(o, -back, 0.15); const q = puff(p[0], p[1], p[2], g === 1 ? "#a8845c" : "#e4e6ea", 1, 0.9, 0.6, 1.5); if (q) { q.alpha = 0.3; q.life = q.max = 0.7 + Math.random() * 0.7; q.grow = 2.1; q.grav = 0.4; q.v.x += F.x * spd * 0.3; q.v.y += F.y * spd * 0.3; q.v.z += F.z * spd * 0.3; } });
    if (c.drTier > 0) em("tur", 60, () => { const o = Math.random() < 0.5 ? tw : -tw, p = at(o, -back, 0.12); const q = puff(p[0], p[1], p[2], ["#5ad0ff", "#ffa21a", "#d65aff"][c.drTier - 1], 1, 2.4 + c.drTier, 1.6, 0.5 + c.drTier * 0.16); if (q) { q.v.x += F.x * spd * 0.45; q.v.y += F.y * spd * 0.45; q.v.z += F.z * spd * 0.45; } });
    if ((g === 1 || g === 6) && spd > 8) em("pou", 30, () => { const p = at(Math.random() < 0.5 ? tw : -tw, -back, 0.15); const q = puff(p[0], p[1], p[2], g === 1 ? "#a8845c" : tr.biome === "volcan" ? "#ff8a3a" : "#b8b4a4", 1, 1, 0.9, 1.4); if (q) { q.alpha = 0.34; q.grow = 1.7; q.life = q.max = 0.9; q.v.x += F.x * spd * 0.3; q.v.z += F.z * spd * 0.3; } });
    if (c.draft > 0.3 && Math.random() < c.draft * 0.7) puff(s.x + (Math.random() - 0.5) * 3, s.y + 0.6 + Math.random() * 1.4, s.z + (Math.random() - 0.5) * 3, "#e8f6ff", 1, 0.5, 0.1, 0.35);
    const want = spd < 2 ? 0 : slip ? 0.72 : g === 1 || g === 6 ? 0.4 : 0; c.mkK = (c.mkK || 0) + (want - (c.mkK || 0)) * Math.min(1, dt * 9); if (c.mkK < 0.03) { c.mk = null; return; }
    const cl = g === 1 ? MK_DIRT : g === 6 ? MK_VERGE.set("#3a342c") : g === 2 ? MK_SNOW : MK_ASPH, hw = 0.15, M = c.mk || (c.mk = [null, null, null, null]);
    for (let w = 0; w < 4; w += c.moto ? 2 : 1) { const o = w % 2 ? -tw : tw, d = w < 2 ? -back : back - 0.2, p = at(o, d, 0.035), q = M[w], kk = c.mkK * (w < 2 ? 1 : 0.55); if (!q) { M[w] = { p, v: 0, k: 0, l: null, r: null }; continue; } const mx = p[0] - q.p[0], my = p[1] - q.p[1], mz = p[2] - q.p[2], ml = Math.hypot(mx, my, mz); if (ml < 0.45) continue; if (ml > 5) { M[w] = null; continue; } _sh.set(N.y * mz - N.z * my, N.z * mx - N.x * mz, N.x * my - N.y * mx).multiplyScalar(hw / ml); const e = { p, l: [p[0] + _sh.x, p[1] + _sh.y, p[2] + _sh.z], r: [p[0] - _sh.x, p[1] - _sh.y, p[2] - _sh.z], v: q.v + ml * 0.9, k: kk }; if (!q.l) { q.l = [q.p[0] + _sh.x, q.p[1] + _sh.y, q.p[2] + _sh.z]; q.r = [q.p[0] - _sh.x, q.p[1] - _sh.y, q.p[2] - _sh.z]; } addMark(q, e, cl); M[w] = e; }
  }
  // caméra du mode course. Elle garde le ciel en haut sur le plat et bascule avec la route dans les grands blocs
  const cF = new T.Vector3(0, 0, 1), cU = new T.Vector3(0, 1, 0), _t1 = new T.Vector3(), _t2 = new T.Vector3(), _up0 = new T.Vector3(0, 1, 0); let cDip = 0, cDipV = 0, cAir = 0;
  function cameraPiste(c, dt) {
    const v = c.v3, s = c.st, spd = c.speed || 0; if (!v) return; const near = camMode === 2; const steep = 1 - clamp((v.n.y - 0.55) / 0.35, 0, 1);
    if (!camInit) { cF.copy(v.f); cU.copy(steep > 0 ? v.n : _up0); camInit = true; cDip = cDipV = 0; }
    cAir += ((c.air ? 1 : 0) - cAir) * Math.min(1, dt * 4); _t1.copy(v.f); if (c.air) _t1.y *= 0.55; cF.lerp(_t1, 1 - Math.exp(-dt * (near ? 24 : lerp(5.6, 11, steep)))).normalize();
    _t2.copy(_up0).lerp(v.n, near ? 1 : c.air ? 0.1 : lerp(0.35, 1, steep)); cU.lerp(_t2, 1 - Math.exp(-dt * (near ? 24 : lerp(4.5, 9, steep)))); cU.addScaledVector(cF, -cU.dot(cF)).normalize();
    if (introK > 0) introK = Math.max(0, introK - dt * 0.42); const ik = introK * introK * (3 - 2 * introK); let dist = camMode === 0 ? (c.moto ? 5.3 : 7.6) : camMode === 1 ? (c.moto ? 11 : 14) : 0.2, hgt = camMode === 0 ? (c.moto ? 2.2 : 2.75) : camMode === 1 ? 6.6 : c.moto ? 1.75 : 1.55;
    if (c.boost && !c.boostWas) boostKick = 1; c.boostWas = !!c.boost; boostKick = Math.max(0, boostKick - dt * 1.5); const sk = clamp((spd - 16) / 50, 0, 1.25); spdCam += (sk - spdCam) * Math.min(1, dt * 2.5); if (!near) { dist += spdCam * 1.5 + boostKick * boostKick * 1.7; hgt += -spdCam * 0.35 + cAir * 0.5; } dist = lerp(dist, 34, ik); hgt = lerp(hgt, 16, ik);
    // la caméra encaisse aussi les chocs et le poids
    const L = c.bod ? c.bod[0] : 0; cDipV += ((L * 1.7 - cDip) * 130 - cDipV * 13) * dt; cDip += cDipV * dt; hgt += clamp(cDip, -0.5, 0.3);
    if (lookBack) { camera.up.copy(cU); camera.position.set(s.x, s.y, s.z).addScaledVector(v.f, -2.4).addScaledVector(v.n, 2.1); _t1.set(s.x, s.y, s.z).addScaledVector(v.f, -22).addScaledVector(v.n, 1); camera.lookAt(_t1); if (Math.abs(camera.fov - 70) > 0.05) { camera.fov = 70; camera.updateProjectionMatrix(); } return; }
    camera.position.set(s.x, s.y, s.z).addScaledVector(cF, -dist).addScaledVector(cU, hgt); if (camera.position.y < 0.9) camera.position.y = 0.9;
    if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake * 0.7; shake = Math.max(0, shake - dt * 2.4); }
    _t1.set(s.x, s.y, s.z).addScaledVector(near ? v.f : cF, near ? 20 : 7).addScaledVector(cU, near ? 1.5 : 1.05); camera.up.copy(cU); camera.lookAt(_t1); { const rt = c.moto ? (c.lean || 0) * (near ? 0.72 : 0.26) * (c.dwn ? 0 : 1) : near ? 0 : (c.steer || 0) * 0.04 * clamp(spd / 35, 0, 1); camRoll += (rt - camRoll) * Math.min(1, dt * (c.moto ? 6 : 3)); camera.rotateZ(camRoll); }
    const wf = 58 + (c.moto ? 4 : 0) + clamp(spd / 62, 0, 1.3) * (c.moto ? 26 : 22) + (c.boost ? 9 : 0); fov += (wf - fov) * Math.min(1, dt * 4); if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }
  function carFx(c, dt) {
    if (View.track.piste) { carFxPiste(c, dt); return; }
    if (View.track.chemin) { carFxNature(c, dt); return; } const s = c.st; if (c.ghost || c.air || c.rail || !c.root.visible) { c.mk = null; return; } const spd = Math.abs(c.speed || 0); const tr = View.track; const B = Track.BIOMES[tr.biome];
    const gnd = groundOf(c); const fx = Math.sin(s.h), fz = Math.cos(s.h), rx = -Math.cos(s.h), rz = Math.sin(s.h); const back = (c.len || 4.2) / 2 - 0.5;
    // poussière sur la terre, le sable, l'herbe et la neige des bas-côtés
    if (gnd === 7 && spd > 5 && Math.random() < Math.min(0.9, spd / 40)) { const o = Math.random() < 0.5 ? 1 : -1; const q = puff(s.x - fx * back + rx * o * 0.9, s.y + 0.2, s.z - fz * back + rz * o * 0.9, "#cfe6f2", 2, 2.6, 3.2, 0.55); if (q) { q.alpha = 0.55; q.grav = -9; q.grow = 0.25; } }
    if ((gnd === 1 || gnd === 6 || (tr.rally && gnd === 0)) && spd > 9 && Math.random() < Math.min(0.4, spd / 90)) { const o = Math.random() < 0.5 ? 1 : -1; dust(s.x - fx * back + rx * o * 0.8, s.y + 0.25, s.z - fz * back + rz * o * 0.8, gnd === 6 ? (B.vergeCol || "#e8d4a0") : "#a8865a", 0.9 + Math.min(0.5, spd / 100)); }
    // traces de pneus, quatre rubans. L'intensité suit la glisse, avec un fondu au début et à la fin
    const slip = (c.skid > 0.5 || c.drTier > 0) && spd > 6; const soft = gnd === 1 || gnd === 2 || gnd === 6 || (tr.rally && gnd === 0);
    const want = gnd === 7 || spd < 2 ? 0 : slip ? (soft ? 0.62 : 0.8) : soft ? 0.3 : 0; c.mkK = (c.mkK || 0) + (want - (c.mkK || 0)) * Math.min(1, dt * 9);
    if (c.mkK < 0.03) { c.mk = null; return; }
    const snowy = gnd === 2 || tr.biome === "neige"; const col2 = gnd === 6 ? MK_VERGE.set(B.vergeCol || B.ground).multiplyScalar(0.45) : snowy ? MK_SNOW : soft ? MK_DIRT : MK_ASPH; const y = s.y + 0.045, hw = 0.15;
    const M = c.mk || (c.mk = [null, null, null, null]); const fr = (c.len || 4.2) / 2 - 0.75;
    for (let w = 0; w < 4; w++) {
      const o = w % 2 ? -1 : 1, d = w < 2 ? -back : fr, cx = s.x + fx * d + rx * 0.82 * o, cz = s.z + fz * d + rz * 0.82 * o, q = M[w]; const kk = c.mkK * (w < 2 ? 1 : 0.55);
      if (!q) { M[w] = { l: [cx - rx * hw, y, cz - rz * hw], r: [cx + rx * hw, y, cz + rz * hw], v: 0, k: 0, x: cx, z: cz }; continue; }
      const mx = cx - q.x, mz = cz - q.z, ml = Math.hypot(mx, mz); if (ml < 0.45) continue; if (ml > 5) { M[w] = null; continue; }
      const ux = -mz / ml * hw, uz = mx / ml * hw; const e = { l: [cx - ux, y, cz - uz], r: [cx + ux, y, cz + uz], v: q.v + ml * 0.9, k: kk, x: cx, z: cz }; if (q.v === 0) { q.l = [q.x - ux, q.l[1], q.z - uz]; q.r = [q.x + ux, q.r[1], q.z + uz]; } addMark(q, e, col2); M[w] = e;
    }
  }
  View.shake = (a) => { shake = Math.max(shake, a || 0.4); };

  // ---------- orientation dans une zone sans gravité ----------
  const _m = new T.Matrix4(), _fw = new T.Vector3(), _up = new T.Vector3(), _lf = new T.Vector3();
  // calcule l'avant, le haut et la gauche de la voiture au point idx avec le cap relatif hd, et remplit _m. Faux hors zone
  function railBasis(idx, hd) {
    const tr = View.track; if (!tr || !tr.mags) return false; const ids = Track.magMap(tr).id; const k = ids[Math.floor(clamp(idx, 0, tr.n - 2))]; if (k < 0) return false;
    const fr = Track.frameAt(tr, tr.mags[k], idx); const ch = Math.cos(hd), sh = Math.sin(hd);
    _fw.set(fr.tx * ch - fr.rx * sh, fr.ty * ch - fr.ry * sh, fr.tz * ch - fr.rz * sh).normalize(); _up.set(fr.ux, fr.uy, fr.uz); _lf.crossVectors(_up, _fw).normalize(); _m.makeBasis(_lf, _up, _fw); return true;
  }
  // replace une position sur la route déroulée. Les autres voitures et le fantôme sont lissés en ligne droite entre deux positions reçues,
  // dans un looping cette ligne droite coupe à travers la route. On garde donc seulement le décalage latéral et on recolle la voiture sur la route à l'indice lissé.
  const _rp = { x: 0, y: 0, z: 0 };
  function railSnap(s) {
    const tr = View.track; if (!tr || !tr.mags) return null; const ids = Track.magMap(tr).id; const k = ids[Math.floor(clamp(s.i, 0, tr.n - 2))]; if (k < 0) return null;
    const fr = Track.frameAt(tr, tr.mags[k], s.i); let u = (s.x - fr.px) * fr.rx + (s.y - fr.py) * fr.ry + (s.z - fr.pz) * fr.rz; const lim = (tr.w ? tr.w[Math.floor(clamp(s.i, 0, tr.n - 2))] : 8) ; u = clamp(u, -lim, lim);
    _rp.x = fr.px + fr.rx * u; _rp.y = fr.py + fr.ry * u; _rp.z = fr.pz + fr.rz * u; return _rp;
  }
  const _wantUp = new T.Vector3(); let wasRail = false;
  // ---------- caméra ----------
  View.follow = (id) => { followId = id; };
  View.resetFollow = () => { camInit = false; };
  View.cycleCam = () => { camMode = (camMode + 1) % 3; return camMode; };
  View.setOrbit = (o) => { orbit = o; };
  View.camMode = () => camMode;
  let lookBack = false, introK = 0, flyS = 0;
  View.lookBack = (b) => { lookBack = !!b; const e = document.getElementById("z-retro"); if (e) e.classList.toggle("hidden", !lookBack); };
  let tvOn = false; View.setTV = (b) => { tvOn = !!b; };
  View.intro = (k) => { introK = k == null ? 1 : k; };
  let viewOfs = false;
  function updateCamera(dt) {
    const c = followId && View.cars[followId];
    // au garage la voiture est remontée dans l'image, au-dessus des cartes des voitures
    const wantOfs = !!(showroom && !podiumG && c && c.init && c.root.visible); if (wantOfs !== viewOfs) { viewOfs = wantOfs; if (wantOfs) { const w = host.clientWidth || 1, h = host.clientHeight || 1; camera.setViewOffset(w, h, 0, h * 0.27, w, h); } else camera.clearViewOffset(); }
    if (podiumG) { // podium de fin de partie, la caméra se balance doucement devant les marches
      podT += dt; const P = podiumG.userData; const a = Math.sin(podT * 0.35) * 0.45; const fx = Math.sin(P.h + a), fz = Math.cos(P.h + a);
      camera.up.set(0, 1, 0); camera.position.set(P.x + fx * 15, P.y + 5.2, P.z + fz * 15); camera.lookAt(P.x, P.y + 2.4, P.z); if (Math.abs(camera.fov - 46) > 0.05) { camera.fov = 46; camera.updateProjectionMatrix(); }
      if (Math.random() < dt * 9) { const cc = ["#ff4a8a", "#ffd23f", "#5affd8", "#7aa8ff", "#7aff7a"][Math.floor(Math.random() * 5)]; const q = puff(P.x + (Math.random() - 0.5) * 12, P.y + 9 + Math.random() * 3, P.z + (Math.random() - 0.5) * 6, cc, 1, 0.6, 0, 1.1); if (q) { q.grav = -2.5; q.grow = 0; q.max = q.life = 2.4; q.alpha = 1; q.v.y = -1; } }
      return;
    }
    if (showroom && c && c.init && c.root.visible) { // garage, la voiture tourne sur un plateau
      showAng += dt * 0.55; const st = c.st; const h = View.track ? View.track.start.h : st.h; const fx = Math.sin(h + 0.75), fz = Math.cos(h + 0.75);
      camera.up.set(0, 1, 0); camera.position.set(st.x + fx * 10.5, st.y + 3.1, st.z + fz * 10.5); camera.lookAt(st.x, st.y + 0.8, st.z); if (Math.abs(camera.fov - 40) > 0.05) { camera.fov = 40; camera.updateProjectionMatrix(); }
      if (platform) { platform.position.set(st.x, st.y - 0.16, st.z); platform.rotation.y = showAng; }
      return;
    }
    if (orbit === "fly") { // survol du circuit pendant le garage, la caméra file le long de la route
      camera.up.set(0, 1, 0); const tr = View.track; flyS += dt * 26 / tr.step; if (flyS > tr.n - 8) flyS = 0; const i = Math.floor(flyS), j = Math.min(tr.n - 1, i + 22);
      const tx = tr.x[i] + Math.cos(tr.h[i]) * 10, ty = Math.max(tr.y[i], tr.y[j]) + 17, tz = tr.z[i] - Math.sin(tr.h[i]) * 10; if (!camInit) { camPos.set(tx, ty, tz); camInit = true; } camPos.x += (tx - camPos.x) * Math.min(1, dt * 2); camPos.y += (ty - camPos.y) * Math.min(1, dt * 2); camPos.z += (tz - camPos.z) * Math.min(1, dt * 2);
      camera.position.copy(camPos); camera.lookAt(tr.x[j], tr.y[j], tr.z[j]); if (camera.fov !== 58) { camera.fov = 58; camera.updateProjectionMatrix(); } return;
    }
    if (View.debugCam) { const d = View.debugCam; camera.up.set(0, 1, 0); camera.position.set(d.x, d.y, d.z); camera.lookAt(d.lx, d.ly, d.lz); camera.fov = 60; camera.updateProjectionMatrix(); return; }
    if (orbit) { camera.up.set(0, 1, 0); // vue de garage, la caméra tourne autour du départ
      const t = time * 0.35; const s = View.track.start; camera.position.set(s.x + Math.sin(t) * 14, s.y + 5.2, s.z + Math.cos(t) * 14); camera.lookAt(s.x, s.y + 0.8, s.z); camera.fov = 52; camera.updateProjectionMatrix(); return;
    }
    if (!c || !c.init) return;
    const st = c.st; const spd = c.speed || 0;
    if (View.track.piste && !tvOn) { cameraPiste(c, dt); return; }
    if (c.rail && railBasis(st.i, st.h)) { // la caméra suit la voiture et tourne avec elle, même la tête en bas
      const dist = camMode === 0 ? 8.2 : camMode === 1 ? 15 : 0.2, hgt = camMode === 0 ? 3.3 : camMode === 1 ? 7.5 : 1.7;
      const tx = st.x - _fw.x * dist + _up.x * hgt, ty = st.y - _fw.y * dist + _up.y * hgt, tz = st.z - _fw.z * dist + _up.z * hgt;
      if (!camInit || !wasRail) { camPos.set(tx, ty, tz); camInit = true; } const kk = Math.min(1, dt * (camMode === 2 ? 30 : 9));
      camPos.x += (tx - camPos.x) * kk; camPos.y += (ty - camPos.y) * kk; camPos.z += (tz - camPos.z) * kk;
      camera.up.lerp(_up, Math.min(1, dt * 5)).normalize(); camera.position.copy(camPos);
      camera.lookAt(st.x + _fw.x * 6 + _up.x * 1.3, st.y + _fw.y * 6 + _up.y * 1.3, st.z + _fw.z * 6 + _up.z * 1.3); wasRail = true;
      const wf = 62 + clamp(spd / 60, 0, 1) * 20; fov += (wf - fov) * Math.min(1, dt * 4); if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
      return;
    }
    if (tvOn) { // caméra télé, posée au bord du circuit tous les 70 m et qui suit la voiture du regard
      const tr = View.track; const k = clamp(Math.floor((st.i || 0) / 35) * 35 + 30, 2, tr.n - 3); const side = (Math.floor(k / 35) % 2) ? 1 : -1; const off = tr.w[k] + (tr.vw ? tr.vw[k] : 0) + 9;
      camera.up.set(0, 1, 0); camera.position.set(tr.x[k] - Math.cos(tr.h[k]) * off * side, Math.max(tr.y[k], st.y) + 6, tr.z[k] + Math.sin(tr.h[k]) * off * side); camera.lookAt(st.x, st.y + 1, st.z); if (Math.abs(camera.fov - 42) > 0.05) { camera.fov = 42; camera.updateProjectionMatrix(); } camInit = false; return;
    }
    if (wasRail) { wasRail = false; camHd = st.h; camPos.set(st.x - Math.sin(st.h) * 8, st.y + 3.3, st.z - Math.cos(st.h) * 8); }
    if (camera.up.y < 0.999) { _wantUp.set(0, 1, 0); camera.up.lerp(_wantUp, Math.min(1, dt * 6)).normalize(); }
    if (!camInit) { camHd = st.h; camInit = true; camPos.set(st.x - Math.sin(st.h) * 9, st.y + 4, st.z - Math.cos(st.h) * 9); }
    camHd += wrap(st.h - camHd) * Math.min(1, dt * (camMode === 2 ? 20 : 4.5));
    if (introK > 0) introK = Math.max(0, introK - dt * 0.42); const ik = introK * introK * (3 - 2 * introK);
    let dist = camMode === 0 ? (c.moto ? 6.1 : 8.2) : camMode === 1 ? 15 : 0.2; let hgt = camMode === 0 ? (c.moto ? 2.9 : 3.3) : camMode === 1 ? 7.5 : c.moto ? 2.0 : 1.7;
    // la caméra recule et s'abaisse un peu avec la vitesse, et prend un petit recul au déclenchement d'un turbo
    if (c.boost && !c.boostWas) boostKick = 1; c.boostWas = !!c.boost; boostKick = Math.max(0, boostKick - dt * 1.6);
    if (camMode !== 2) { const sk = clamp((spd - 18) / 42, 0, 1); spdCam += (sk - spdCam) * Math.min(1, dt * 2.5); dist += spdCam * (camMode === 0 ? 2.3 : 3) + boostKick * boostKick * 1.5; hgt -= spdCam * (camMode === 0 ? 0.4 : 0.8); }
    dist += (34 - dist) * ik; hgt += (16 - hgt) * ik;
    if (lookBack) { // rétroviseur, la caméra se place devant la voiture et regarde derrière
      const bx = st.x - Math.sin(st.h) * 2.4, bz = st.z - Math.cos(st.h) * 2.4; camera.up.set(0, 1, 0); camera.position.set(bx, st.y + 2.1, bz); camera.lookAt(st.x - Math.sin(st.h) * 22, st.y + 1.0, st.z - Math.cos(st.h) * 22); if (Math.abs(camera.fov - 70) > 0.05) { camera.fov = 70; camera.updateProjectionMatrix(); } camPos.set(st.x - Math.sin(camHd) * dist, st.y + hgt, st.z - Math.cos(camHd) * dist); return;
    }
    const NATC = !!(View.track.chemin && window.ZoomChemin3D); if (NATC) { if (camSY == null || Math.abs(camSY - st.y) > 9) camSY = st.y; camSY += (st.y - camSY) * Math.min(1, dt * (camMode === 2 ? 22 : 8)); hgt += camMode === 0 ? -0.35 : 0; } else camSY = null; const cy = NATC ? camSY : st.y;
    const tx = st.x - Math.sin(camHd) * dist, ty = cy + hgt, tz = st.z - Math.cos(camHd) * dist;
    camPos.x += (tx - camPos.x) * Math.min(1, dt * (camMode === 2 ? 30 : 10)); camPos.z += (tz - camPos.z) * Math.min(1, dt * (camMode === 2 ? 30 : 10)); camPos.y += (ty - camPos.y) * Math.min(1, dt * 6);
    if (ik > 0) { camPos.set(tx, ty, tz); }
    const g = View.track.groundY; if (camPos.y < g + 0.8) camPos.y = g + 0.8;
    if (NATC && camMode !== 2) { const gy = ZoomChemin3D.groundY(camPos.x, camPos.z) + 1.25; if (camPos.y < gy) camPos.y = gy; }
    camera.position.copy(camPos); if (NATC && c.shk > 0.02 && !c.air) { const k = c.shk * 0.05; camera.position.y += Math.sin(time * 71) * k; camera.position.x += Math.sin(time * 53) * k * 0.6; }
    if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake * 0.6; shake = Math.max(0, shake - dt * 2.4); }
    { const lk = camMode === 2 ? 20 : 6; let ly = cy + (camMode === 2 ? 1.5 : 1.3); if (NATC && camMode !== 1) { const ga = ZoomChemin3D.groundY(st.x + Math.sin(camHd) * 15, st.z + Math.cos(camHd) * 15); camAY += (clamp(ga - cy, -4, 4) * 0.42 - camAY) * Math.min(1, dt * 3.5); ly += camAY; } camera.lookAt(st.x + Math.sin(camHd) * lk, ly, st.z + Math.cos(camHd) * lk); }
    // la caméra penche très légèrement dans les virages
    { const rollT = c.moto ? (c.lean || 0) * (camMode === 2 ? 0.7 : 0.17) : camMode === 1 ? 0 : (c.steer || 0) * 0.032 * clamp(spd / 35, 0, 1); camRoll += (rollT - camRoll) * Math.min(1, dt * 3); if (Math.abs(camRoll) > 1e-4) camera.rotateZ(camRoll); }
    const wantFov = 60 + clamp(spd / 60, 0, 1) * 22 + (c.boost ? 8 : 0); fov += (wantFov - fov) * Math.min(1, dt * 4); if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }

  // lignes de vitesse, de fines traînées blanches qui filent autour de l'écran au turbo et à très haute vitesse
  function speedLinesUpdate(dt) {
    const f = followId && View.cars[followId]; let want = 0;
    if (f && !orbit && !showroom && !podiumG && !lookBack && camMode !== 2 && !(View.track && View.track.chemin)) { const vmax = (f.vmax || 52); const r = clamp(((f.speed || 0) / vmax - 0.82) / 0.3, 0, 1); want = Math.max(f.boost ? 0.55 : 0, r * 0.32); if (View.track && View.track.piste) want = 0; }
    if (!speedLines) { if (want <= 0) return; const N = 34; const pos = new Float32Array(N * 6); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); const m = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false });
      speedLines = new T.LineSegments(g, m); speedLines.frustumCulled = false; speedLines.renderOrder = 999; speedLines.userData = { N, z: [], x: [], y: [], a: 0 };
      for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = 1.15 + Math.random() * 1.6; speedLines.userData.x.push(Math.cos(a) * r * 1.6); speedLines.userData.y.push(Math.sin(a) * r); speedLines.userData.z.push(-2 - Math.random() * 14); } }
    if (!speedLines.parent && scene) scene.add(speedLines);
    const U = speedLines.userData; U.a += (want - U.a) * Math.min(1, dt * 5); speedLines.material.opacity = U.a; speedLines.visible = U.a > 0.01; if (!speedLines.visible) return;
    const p = speedLines.geometry.attributes.position.array; const v = 30 + (f ? f.speed || 0 : 0) * 0.8;
    for (let i = 0; i < U.N; i++) { U.z[i] += v * dt; if (U.z[i] > -1.2) { U.z[i] = -14 - Math.random() * 3; const a = Math.random() * Math.PI * 2, r = 1.15 + Math.random() * 1.6; U.x[i] = Math.cos(a) * r * 1.6; U.y[i] = Math.sin(a) * r; }
      const L = 1.2 + U.a * 2.4; p[i * 6] = U.x[i]; p[i * 6 + 1] = U.y[i]; p[i * 6 + 2] = U.z[i]; p[i * 6 + 3] = U.x[i]; p[i * 6 + 4] = U.y[i]; p[i * 6 + 5] = U.z[i] - L; }
    speedLines.geometry.attributes.position.needsUpdate = true; speedLines.position.copy(camera.position); speedLines.quaternion.copy(camera.quaternion);
  }

  const _qx = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
  // inclinaison de côté. Celle de la suspension pour ma voiture, celle du terrain pour les autres
  function rollOf(c, dt) { if (c.roll != null) return c.roll; const s = c.st, rx = -Math.cos(s.h), rz = Math.sin(s.h); const t = c.air ? 0 : clamp((ZoomChemin3D.groundY(s.x + rx, s.z + rz) - ZoomChemin3D.groundY(s.x - rx, s.z - rz)) / 2, -0.5, 0.5); c.rollA = (c.rollA || 0) + (t - (c.rollA || 0)) * Math.min(1, dt * 9); return c.rollA; }
  // ---------- boucle ----------
  let last = performance.now();
  function loop(now) { requestAnimationFrame(loop); PicuiteGL.frame(() => loopBody(now)); }
  // Le nombre de pixels calculés est plafonné, puis l'image est affinée. C'est ce qui pèse le plus sur une petite carte graphique.
  // Si l'ordinateur peine quand même, on allège par petits paliers, du moins visible au plus visible. Voitures, murs, obstacles et boosts ne sont jamais touchés. Rien ne bouge en qualité haute, choisie exprès.
  // r définition, d détails lointains, b halo, o ombres du décor
  const CALM = [{ r: 1, d: 1, b: 1, o: 1 }, { r: 0.92, d: 1.6, b: 1, o: 1 }, { r: 0.84, d: 2.2, b: 1, o: 1 }, { r: 0.84, d: 2.2, b: 1, o: 0 }, { r: 0.75, d: 3, b: 1, o: 0 }, { r: 0.68, d: 3, b: 0, o: 0 }];
  let sharp = 1, slowT = 0, slowN = 0, calm = 0, calmMs = 0, quick = 0, calmLock = false; const BUDGET = { high: 3.7e6, medium: 1.35e6, low: 1.0e6 };
  const baseRatio = () => { const w = (host && host.clientWidth) || window.innerWidth, h = (host && host.clientHeight) || window.innerHeight; return Math.min(window.devicePixelRatio || 1, View.quality === "high" ? 2 : 1.5, Math.sqrt((BUDGET[View.quality] || 1.35e6) / Math.max(1, w * h))); };
  function applyCalm(force) {
    const q = CALM[calm]; View.detail = q.d * (View.quality === "low" ? 1.6 : 1); if (q.r !== sharp || force) { sharp = q.r; View.resize(); } if (bloom) bloom.enabled = !!q.b; const cast = !!q.o; if (View.decorShadow !== cast) { View.decorShadow = cast; if (group) group.traverse((o) => { if (o.isMesh && (o.castShadow || o.userData.cs)) { o.userData.cs = true; o.castShadow = cast; } }); }
  }
  View.decorShadow = true; View.detail = 1;
  function keepSmooth(ms) {
    if (View.quality === "high") return; if (ms > 180 || document.hidden) return; slowT += ms; slowN++; if (slowT < 2200) return; const avg = slowT / slowN; slowT = slowN = 0;
    if (avg > 20.5) { quick = 0; if (calmLock) return; if (calm === 0) calmMs = avg; if (calm === 3 && avg > calmMs * 0.93) { calm = 1; calmLock = true; applyCalm(); return; } if (calm < CALM.length - 1) { calm++; applyCalm(); } } // si trois paliers n'apportent rien, ce n'est pas l'image qui ralentit (économie d'énergie du navigateur par exemple), on la remet belle
    else if (avg < 17.2 && calm) { if (++quick > 8) { quick = 0; calm--; applyCalm(); } } else quick = 0;
  }
  function loopBody(now) {
    const raw = now - last, dt = Math.min(0.05, raw / 1000); last = now; time += dt;
    if (!View.track || !renderer || View.paused) return;
    if (followId && !showroom && !orbit) keepSmooth(raw);
    if (View.onFrame) View.onFrame(dt);
    const B = Track.BIOMES[View.track.biome], NAT = !!View.track.chemin;
    // rallye, l'ambiance change d'une zone à l'autre
    if (View.track.chemin && window.ZoomChemin3D && followId && View.cars[followId] && View.cars[followId].st) { const fs = View.cars[followId].st; ZoomChemin3D.light(View.track, fs.x, fs.z, (L) => { if (scene.fog) { scene.fog.color.copy(L.fog); scene.fog.near = L.near; scene.fog.far = L.far; } hemi.color.copy(L.amb); hemi.groundColor.copy(L.gr); hemi.intensity = L.ambI; baseHemi = L.ambI; sun.color.copy(L.sun); sun.intensity = L.sunI * (View.quality === "low" ? 0.6 : 1); }); ZoomChemin3D.update(camera, dt, fs); }
    Object.keys(View.cars).forEach((cid) => {
      const c = View.cars[cid];
      if (View.sampler && cid !== "me" && c.tgt && !c.ghost && c.root.visible) { const smp = View.sampler(cid); if (smp) View.setCarTarget(cid, smp); }
      if (c.tgt) { const k = 1 - Math.exp(-(View.sampler && cid !== "me" ? 30 : 14) * dt); c.st.x += (c.tgt.x - c.st.x) * k; c.st.y += (c.tgt.y - c.st.y) * k; c.st.z += (c.tgt.z - c.st.z) * k; c.st.h += wrap(c.tgt.h - c.st.h) * k; c.st.p += ((c.tgt.p || 0) - c.st.p) * k; if (c.rail || View.track.piste) c.st.i += ((c.tgt.i || 0) - c.st.i) * k; }
      if (NAT && c.tgt && cid !== "me") c.st.i = ZoomChemin3D.idxAt(c.st.x, c.st.z);
      const s = c.st; const PI3 = !!View.track.piste; const sn = !PI3 && c.rail && c !== View.cars.me ? railSnap(s) : null; if (sn) c.root.position.set(sn.x, sn.y, sn.z); else c.root.position.set(s.x, s.y, s.z);
      if (c.hop > 0) { c.hop = Math.max(0, c.hop - dt * 2.2); c.root.position.y += Math.sin(c.hop * Math.PI * 2) * 0.12 * c.hop; }
      if (showroom && !podiumG && cid !== followId) { c.root.visible = false; if (c.shadow) c.shadow.visible = false; return; }
      if (showroom && cid === followId && !podiumG) { c.root.rotation.order = "YXZ"; c.root.rotation.set(0, s.h + showAng, 0); }
      else if (PI3 && !podiumG) { c.root.position.set(s.x, s.y, s.z); pistePose(c, dt); pisteBody(c); }
      else if (c.rail && railBasis(s.i, s.h)) c.root.quaternion.setFromRotationMatrix(_m); else { c.root.rotation.order = "YXZ"; c.root.rotation.y = s.h; c.root.rotation.x = -s.p * (c.air ? 0.4 : 1); if (NAT) c.root.rotation.x = -s.p; c.root.rotation.z = NAT ? -rollOf(c, dt) : -(c.steer || 0) * 0.06 * clamp((c.speed || 0) / 30, 0, 1) - (!c.air && View.track && View.track.bank ? Math.atan(Track.bankAt(View.track, s.i || 0)) : 0); }
      if (!PI3 && !c.rail && !(showroom && !podiumG)) {
        // la caisse se cabre à l'accélération, plonge au freinage, et s'écrase un instant à l'atterrissage
        const sp = c.speed || 0; const acc = dt > 0 ? (sp - (c.psp == null ? sp : c.psp)) / dt : 0; c.psp = sp;
        const pT = cid === followId && !c.air && !NAT ? clamp(-acc * 0.0032, -0.055, 0.045) : 0; c.pitchFx = (c.pitchFx || 0) + (pT - (c.pitchFx || 0)) * Math.min(1, dt * 7);
        if (c.wasAir && !c.air) c.landT = 1; c.wasAir = !!c.air; if (c.landT > 0) c.landT = Math.max(0, c.landT - dt * 3.4);
        const comp = c.landT > 0 && !NAT ? Math.sin(c.landT * Math.PI) * 0.17 : 0; if (comp) { c.root.position.y -= comp; }
        if (c.pitchFx) c.root.rotation.x += c.pitchFx;
        if (c.landT > 0.95 && cid === followId) { shake = Math.max(shake, 0.12); [-1, 1].forEach((o) => puff(s.x - Math.cos(s.h) * o * 1.2, s.y + 0.25, s.z + Math.sin(s.h) * o * 1.2, "#d8d2c4", 3, 2.4, 0.4, 0.9)); }
      }
      if (c.label) { const d = camera.position.distanceTo(c.root.position); c.label.visible = d > 9 && d < 170; const sc = 2.6 + d * 0.02; c.label.scale.set(sc, sc * 0.25, 1); c.label.position.y = 3.1; }
      if (c.setFar) c.setFar(!showroom && cid !== followId && camera.position.distanceTo(c.root.position) > 26 / Math.max(1, View.detail * 0.7));
      c.flame.visible = !!c.boost && !NAT; if (c.boost) { const k = 0.85 + Math.random() * 0.3; const mk0 = c.moto ? 0.42 : 1; c.flame.scale.set(k * mk0, k * mk0, (0.75 + Math.random() * 0.55) * (c.moto ? 0.6 : 1)); }
      c.spin += (c.speed || 0) * dt / 0.5; c.spin = c.spin % (Math.PI * 2); c.wheels.forEach((w) => { w.holder.rotation.x = c.spin; w.holder.rotation.y = w.front ? -(c.steer || 0) * 0.45 : 0; }); if (c.moto) motoPose(c, dt, PI3, NAT);
      if (c.shadow && PI3) { c.shadow.visible = c.root.visible && !c.air; if (c.v3) { c.shadow.position.set(s.x + c.v3.n.x * 0.045, s.y + c.v3.n.y * 0.045, s.z + c.v3.n.z * 0.045); c.shadow.quaternion.copy(c.root.quaternion).multiply(_qx); } }
      else if (c.shadow) { c.shadow.visible = c.root.visible && !c.air && !c.rail; if (NAT) { const gy = ZoomChemin3D.groundY(s.x, s.z); c.shadow.visible = c.root.visible && s.y - gy < 1.2; c.shadow.position.set(s.x, gy + 0.09, s.z); c.shadow.quaternion.copy(c.root.quaternion).multiply(_qx); } else { c.shadow.position.set(s.x, s.y + 0.06, s.z); c.shadow.rotation.set(-Math.PI / 2, 0, s.h); } }
      if (cid !== "me" && !c.ghost) { const mvx = s.x - (c.px == null ? s.x : c.px), mvz = s.z - (c.pz == null ? s.z : c.pz); const mv = Math.hypot(mvx, mvz); if (mv > 0.12 && dt > 0) { const slip = Math.abs(wrap(Math.atan2(mvx, mvz) - s.h)); c.skid = slip > 0.22 && slip < 2.5 && mv / dt > 10 ? 1 : 0; c.speed = (c.speed || 0) * 0.8 + Math.min(120, mv / dt) * 0.2; } else if (dt > 0 && mv < 0.01) c.speed = (c.speed || 0) * 0.9; c.px = s.x; c.pz = s.z; }
      carFx(c, dt); if (PI3) return;
      if (c.skid > 0.5 && !c.air && !c.rail && !NAT && Math.random() < 0.35 && groundOf(c) === 0) [-1, 1].forEach((o) => { const q = puff(s.x - Math.sin(s.h) * 1.7 - Math.cos(s.h) * o * 0.85, s.y + 0.25, s.z - Math.cos(s.h) * 1.7 + Math.sin(s.h) * o * 0.85, c.skidCol || "#d9dade", 1, 1.1, 0.9, 1.5); if (q) { q.alpha = 0.3; q.life = q.max = 0.9 + Math.random() * 0.7; q.grow = 1.9; q.grav = 0.5; } });
      // étincelles du turbo de dérapage, bleues, orange puis violettes
      if (c.drTier > 0 && !c.air && !c.rail && !NAT && Math.random() < 0.8) { const sc = ["#5ad0ff", "#ffa21a", "#d65aff"][c.drTier - 1]; [-1, 1].forEach((o) => puff(s.x - Math.sin(s.h) * 1.7 - Math.cos(s.h) * o * 0.9, s.y + 0.25, s.z - Math.cos(s.h) * 1.7 + Math.sin(s.h) * o * 0.9, sc, 1, 2.2 + c.drTier, 1.2, 0.6 + c.drTier * 0.15)); }
      // aspiration, de fines traînées de vent autour de la voiture
      if (c.draft > 0.3 && Math.random() < c.draft * 0.7) puff(s.x + (Math.random() - 0.5) * 3, s.y + 0.6 + Math.random() * 1.4, s.z + (Math.random() - 0.5) * 3, "#e8f6ff", 1, 0.5, 0.1, 0.35);
    });
    stepParticles(dt); flushMarks();
    ringsM.forEach((rg) => { rg.m.rotation.z += dt * 1.3; });
    if (movers.length) { const tm = View.moverClock ? View.moverClock() : time; movers.forEach((mo) => buildMover(mo, tm)); }
    gates.forEach((g) => { if (g.userData.flash > 0) { g.userData.flash -= dt * 0.6; if (g.userData.flash <= 0 && g.userData.ring) { g.userData.ring.material.emissive.set(g.userData.baseE || "#33e0ff"); g.userData.ring.material.color.set(g.userData.base || "#33e0ff"); } } });
    if (stars) stars.position.copy(camera.position);
    if (lavaM) { const y = lavaM.y - 0.35 + Math.sin(time * 0.35) * 0.45; lavaM.g.position.y = y; lavaM.c.position.y = y + 0.05; lavaM.g.material.emissiveIntensity = 0.65 + Math.sin(time * 1.7) * 0.12; }
    // orage, des éclairs illuminent le circuit de temps en temps, suivis du tonnerre
    if (B.storm) { nextFlash -= dt; if (nextFlash <= 0) { flashT = 0.55; nextFlash = 6 + Math.random() * 9; if (View.onThunder) setTimeout(() => View.onThunder(), 500 + Math.random() * 900); } if (flashT > 0) { flashT -= dt; const k = flashT > 0.42 || (flashT > 0.18 && flashT < 0.28) ? 1 : 0; hemi.intensity = baseHemi + k * 2.4; } else hemi.intensity = baseHemi; }
    if (sky) { sky.position.set(camera.position.x, 0, camera.position.z); if (cloudsG) cloudsG.rotation.y += dt * 0.004; }
    if (amb) { const A = amb.userData, a = amb.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + A.vy * dt, x = a.getX(i) + (Math.sin(time * 0.4 + i) * A.drift) * dt + A.drift * 0.4 * dt, z = a.getZ(i); if (y < 0) y += 36; if (y > 36) y -= 36; if (x > 45) x -= 90; if (x < -45) x += 90; a.setXYZ(i, x, y, z); } a.needsUpdate = true; amb.position.set(camera.position.x, camera.position.y - 14, camera.position.z); }
    const f = followId && View.cars[followId]; if (f) { sun.target.position.set(f.st.x, f.st.y, f.st.z); if (View.track.piste) sun.position.set(f.st.x + sunOff.x, f.st.y + sunOff.y, f.st.z + sunOff.z); else sun.position.set(f.st.x + 62, f.st.y + 72, f.st.z - 38); }
    if (View.track.piste && window.ZoomPiste3D) { ZoomPiste3D.update(camera, dt, time, View.moverClock ? View.moverClock() * 60 : null); ZoomPiste3D.lod(camera, 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(200, canvasEl.height), View.detail); }
    updateCamera(dt);
    speedLinesUpdate(dt);
    if (window.ZoomPBR) ZoomPBR.tick(now / 1000); PicuiteGL.frame(() => { if (composer && postOn) { const f2 = followId && View.cars[followId]; const kmh = f2 && !orbit && !showroom ? (f2.speed || 0) * 3.6 : 0; let amt = clamp((kmh - 150) / 140, 0, 1) * 0.9 + (f2 && f2.boost && kmh > 80 ? 0.22 : 0); if (NAT) amt *= 0.4; blurA += (amt - blurA) * Math.min(1, dt * 5); finalPass.uniforms.amount.value = camMode !== 1 ? blurA : 0; composer.render(); } else renderer.render(scene, camera); PicuiteGL.verify(renderer); });
  }
  View.carState = (id) => (View.cars[id] ? View.cars[id].st : null);
  // ---------- garage et podium ----------
  View.setShowroom = function (on) {
    showroom = !!on; if (on && !platform && scene) { platform = new T.Group(); const disc = new T.Mesh(new T.CylinderGeometry(3.4, 3.6, 0.3, 40), new T.MeshStandardMaterial({ color: col("#2a2f48"), roughness: 0.4, metalness: 0.4 })); disc.receiveShadow = true; platform.add(disc); const ring = new T.Mesh(new T.TorusGeometry(3.5, 0.07, 6, 60), new T.MeshBasicMaterial({ color: col("#5affd8") })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.16; platform.add(ring); for (let k = 0; k < 8; k++) { const d = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.12), new T.MeshBasicMaterial({ color: col("#ffd66b") })); const a = k / 8 * Math.PI * 2; d.position.set(Math.sin(a) * 2.9, 0.17, Math.cos(a) * 2.9); d.rotation.y = a; platform.add(d); } scene.add(platform); }
    if (platform) platform.visible = showroom;
  };
  // petit sursaut quand le moteur démarre, avec un nuage d'échappement
  View.carHop = function (id) { const c = View.cars[id]; if (!c) return; c.hop = 1; const s = c.st; const back = (c.len || 4.2) / 2; for (let k = 0; k < 4; k++) { const q = puff(s.x - Math.sin(s.h + showAng) * back, s.y + 0.5, s.z - Math.cos(s.h + showAng) * back, "#8a8a92", 1, 0.8, 0.6, 1.4); if (q) { q.alpha = 0.45; q.grow = 1.1; } } };
  // podium 3D de fin de partie. list est rangée par place, {carId, hex, name}
  View.podium = function (list) {
    View.podiumOff(); if (!View.track || !scene) return; View.removeAllCars(); const tr = View.track; const i = Math.min(tr.n - 2, tr.start.idx + 30); const h = tr.h[i] + Math.PI;
    podiumG = new T.Group(); podiumG.userData = { x: tr.x[i], y: tr.y[i], z: tr.z[i], h }; podT = 0; scene.add(podiumG);
    const rx = -Math.cos(h), rz = Math.sin(h); const spots = [{ u: 0, hgt: 2.0, c: "#ffd23f" }, { u: 3.9, hgt: 1.35, c: "#d8dde8" }, { u: -3.9, hgt: 0.85, c: "#d88a4a" }];
    spots.forEach((sp, k) => { const px = tr.x[i] + rx * sp.u, pz = tr.z[i] + rz * sp.u; const blk = new T.Mesh(new T.BoxGeometry(3.7, sp.hgt, 3.4), new T.MeshStandardMaterial({ color: col(sp.c), roughness: 0.35, metalness: 0.3, emissive: col(sp.c), emissiveIntensity: 0.12 })); blk.position.set(px, tr.y[i] + sp.hgt / 2, pz); blk.rotation.y = h; blk.castShadow = true; blk.receiveShadow = true; podiumG.add(blk);
      const num = new T.Mesh(new T.PlaneGeometry(1.4, 1.4), new T.MeshBasicMaterial({ map: signTexture(String(k + 1), "rgba(0,0,0,0)", "#14172b"), transparent: true })); num.position.set(px + Math.sin(h) * 1.72, tr.y[i] + sp.hgt / 2, pz + Math.cos(h) * 1.72); num.rotation.y = h; podiumG.add(num);
      const e = list[k]; if (!e) return; const id = "pod" + k; const car = View.ensureCar(id, e.carId, e.hex, false, e.name); View.setCarState(id, { x: px, y: tr.y[i] + sp.hgt, z: pz, h, p: 0, a: 0, b: 0, speed: 0 }, true); car.hop = 1 - k * 0.25; });
  };
  View.podiumOff = function () { if (podiumG) { scene.remove(podiumG); podiumG = null; ["pod0", "pod1", "pod2"].forEach((id) => View.removeCar(id)); } };
  View.dbg = () => ({ renderer, scene, camera, sun, group, draw() { if (composer && postOn) composer.render(); else renderer.render(scene, camera); }, get composer() { return composer; }, get bloom() { return bloom; }, get finalPass() { return finalPass; } });
  View.screenReady = () => !!View.track;
  window.ZoomView = View;
})();
