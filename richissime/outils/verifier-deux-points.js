// Cherche les deux-points dans les textes affichés des fichiers de contenu. Usage   node outils/verifier-deux-points.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const files = [];
(function walk(d) { fs.readdirSync(d).forEach((f) => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== "node_modules") walk(p); } else if (/\.js$/.test(f) && /lib|public/.test(p)) files.push(p); }); })(root);
let bad = 0;
files.forEach((f) => {
  const s = fs.readFileSync(f, "utf8");
  const re = /"((?:[^"\\\n]|\\.)*)"/g; let m;
  while ((m = re.exec(s))) {
    const t = m[1];
    if (!/ : |[a-zéèà]: [A-ZÉa-zà]/.test(t) || !/ /.test(t)) continue;
    if (/^(https?|data|[a-z]+\.[a-z]+)/.test(t) || /[{};=()<>]|\bfunction\b|px|rgba?\(/.test(t)) continue;
    if (t.length < 12) continue;
    bad++; if (bad <= 15) console.log(path.relative(root, f) + "  " + t.slice(0, 90));
  }
});
console.log(bad ? bad + " texte(s) suspect(s)" : "aucun deux-points dans les textes");
