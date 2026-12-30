// Refait zoomalou/fichiers.json, la liste des empreintes des fichiers livrés. À lancer juste avant chaque livraison qui touche Zoomalou, avec le numéro de version.
// node zoomalou/empreintes.js 108
const fs = require("fs"), path = require("path"), crypto = require("crypto"); const out = {};
const walk = (d) => fs.readdirSync(path.join(__dirname, d), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((e) => {
  const f = d ? d + "/" + e.name : e.name; if (e.isDirectory()) return walk(f);
  if (["server.js", "empreintes.js"].includes(f) || !(/\.(js|html|css)$/.test(f) || /assets\/nature\//.test(f))) return;
  let b = fs.readFileSync(path.join(__dirname, f)); if (/\.(js|html|css)$/.test(f)) b = Buffer.from(b.toString("utf8").replace(/\r/g, "")); out[f] = crypto.createHash("sha1").update(b).digest("hex").slice(0, 12);
});
walk(""); fs.writeFileSync(path.join(__dirname, "fichiers.json"), JSON.stringify({ version: process.argv[2] || "", fichiers: out }, null, 1) + "\n"); console.log(Object.keys(out).length + " fichiers");
