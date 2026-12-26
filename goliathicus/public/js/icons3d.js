// ============================================================
// GOLIATHICUS — Vignettes 3D des pièces (remplacent les émojis dans les panneaux quand la 3D est disponible)
// Une seule petite scène hors écran, chaque vignette est rendue une fois puis gardée en mémoire.
// ============================================================
(function () {
  const cache = {}; let r = null, scene = null, cam = null, tried = false;
  function setup() {
    if (tried) return !!r; tried = true;
    if (typeof THREE === "undefined" || !window.GoliathFigs || !window.Board || !window.Board.is3d) return false;
    try {
      const T = THREE; const c = document.createElement("canvas"); c.width = c.height = 128;
      r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
      if (T.SRGBColorSpace) r.outputColorSpace = T.SRGBColorSpace;
      r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.95; r.setPixelRatio(1); r.setSize(128, 128, false); r.setClearColor(0x000000, 0);
      scene = new T.Scene(); scene.add(new T.HemisphereLight(0xffe8cc, 0x6a5290, 0.75));
      const d = new T.DirectionalLight(0xffe2b8, 1.5); d.position.set(-3, 6, 5); scene.add(d);
      const rim = new T.DirectionalLight(0xa8b0ff, 0.5); rim.position.set(4, 2, -4); scene.add(rim);
      cam = new T.PerspectiveCamera(26, 1, 0.1, 50); return true;
    } catch (e) { r = null; return false; }
  }
  // type null ou "seal" pour le pion caché. house, indice de la maison.
  function url(type, house) {
    const key = (type || "seal") + ":" + house; if (key in cache) return cache[key];
    let out = null;
    if (setup()) {
      try {
        const T = THREE; const g = GoliathFigs.make(type === "seal" ? null : type, house); scene.add(g);
        const box = new T.Box3().setFromObject(g); const ctr = box.getCenter(new T.Vector3()); const sz = box.getSize(new T.Vector3()); const rad = Math.max(sz.y * 0.54, Math.max(sz.x, sz.z) * 0.54, 0.3);
        const dist = rad / Math.tan(cam.fov * Math.PI / 360) * 1.05;
        cam.position.set(ctr.x + Math.sin(0.55) * dist * 0.94, ctr.y + dist * 0.36, ctr.z + Math.cos(0.55) * dist * 0.94); cam.lookAt(ctr.x, ctr.y - sz.y * 0.02, ctr.z);
        r.render(scene, cam); out = r.domElement.toDataURL("image/png"); scene.remove(g);
      } catch (e) { out = null; }
    }
    cache[key] = out; return out;
  }
  // élément image, ou le texte de secours si la 3D n'existe pas
  function pic(type, house, fallback, cls) {
    const u = url(type, house == null ? (UI.houseNow || 0) : house);
    if (!u) return document.createTextNode(fallback || "");
    const i = document.createElement("img"); i.src = u; i.alt = ""; i.draggable = false; i.className = "pic3d" + (cls ? " " + cls : ""); i.dataset.pt = type || "seal"; i.dataset.ph = house == null ? (UI.houseNow || 0) : house; return i;
  }
  function html(type, house, fallback, cls) {
    const h = house == null ? (UI.houseNow || 0) : house; const u = url(type, h);
    if (!u) return fallback || "";
    return `<img class="pic3d${cls ? " " + cls : ""}" src="${u}" alt="" draggable="false" data-pt="${type || "seal"}" data-ph="${h}">`;
  }
  // quand les figurines modélisées arrivent, les vignettes déjà dessinées sont refaites
  window.addEventListener("goliath-figs-ready", () => {
    if (!window.GoliathFigs || !GoliathFigs.hasAI) return;
    Object.keys(cache).forEach((k) => { const t = k.split(":")[0]; if (t !== "seal" && GoliathFigs.hasAI(t)) delete cache[k]; });
    document.querySelectorAll("img.pic3d[data-pt]").forEach((im) => {
      const t = im.dataset.pt; if (t === "seal" || !GoliathFigs.hasAI(t)) return;
      const u = url(t, +im.dataset.ph); if (u) im.src = u;
    });
  });
  window.UI = window.UI || {}; window.UI.pic = pic; window.UI.picHtml = html; window.UI.houseNow = 0;
})();
