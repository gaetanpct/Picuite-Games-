// ============================================================
// RICHISSIME DESTINY — Cohérence des genres dans les scènes
// Beaucoup de textes ont été écrits avec « il » ou « elle » en dur pour la personne de la scène.
// Ce module devine le genre voulu par le texte, aide à choisir un personnage du même genre,
// et corrige les pronoms si le personnage est tout de même de l'autre genre.
// ============================================================
const IMPERS = /^(faut|y|est (?:temps|tard|tôt|trois|minuit|midi|\d|question|interdit|possible|impossible|vrai|évident|normal|grand temps|déjà|presque)|paraît|reste|ne reste|ne faut|se passe|s'agit|vaut|suffit|suffira|pleut|neige|manque|existe|n'y|arrive|semble|fait (?:nuit|jour|beau|froid|chaud|noir)|était (?:une|une fois|temps)|fallait|faudra|faudrait|ne fait|a plu|y aurait|y avait|n'est pas (?:question|temps)|s'est passé|se peut|se trouve|reste|vous reste)\b/i;
const NO_PICK = new Set(["pet"]);

const NOUNS = [
  ["ton meilleur ami", "ta meilleure amie"], ["mon meilleur ami", "ma meilleure amie"], ["ton meilleur pote", "ta meilleure pote"],
  ["ton ami", "ton amie"], ["ton pote", "ta pote"], ["ton copain", "ta copine"], ["ton voisin", "ta voisine"], ["le voisin", "la voisine"],
  ["ton rival", "ta rivale"], ["ton ennemi", "ton ennemie"], ["ton pire ennemi", "ta pire ennemie"], ["ton patron", "ta patronne"], ["le patron", "la patronne"], ["ton chef", "ta cheffe"],
  ["ton prof", "ta prof"], ["le prof", "la prof"], ["ton professeur", "ta professeure"], ["le professeur", "la professeure"], ["ton collègue", "ta collègue"], ["le collègue", "la collègue"],
  ["ton fiancé", "ta fiancée"], ["ton conjoint", "ta conjointe"], ["le petit ami", "la petite amie"],
];
function splitBraces(s) { return String(s).split(/(\{[^}]*\})/); }

// compte les pronoms sujets en dur, hors accolades et hors tournures impersonnelles
function marks(strings) {
  let m = 0, f = 0;
  strings.forEach((s) => {
    splitBraces(s).forEach((part, i) => {
      if (i % 2 === 1) return;
      const re = /(^|[^\p{L}'’])(qu['’])?(il|elle)(?![\p{L}-])\s*([^\s,.;:!?«»]*)/giu; let r;
      while ((r = re.exec(part))) {
        const w = r[3].toLowerCase();
        if (w === "il") { const rest = part.slice(r.index + r[0].length - (r[4] || "").length); if (IMPERS.test(rest)) continue; m++; }
        else f++;
      }
      const inv = /-(il|elle)(?![\p{L}-])/giu; let q;
      while ((q = inv.exec(part))) { if (q[1].toLowerCase() === "il") m++; else f++; }
    });
    NOUNS.forEach(([a, b]) => {
      if (new RegExp("(^|[^\\p{L}])" + a + "(?![\\p{L}])", "iu").test(s)) m++;
      if (b !== a && new RegExp("(^|[^\\p{L}])" + b + "(?![\\p{L}])", "iu").test(s)) f++;
    });
  });
  return { m, f };
}

function sceneStrings(e) {
  const out = [];
  const add = (v) => { if (typeof v === "string") out.push(v); };
  add(e.t);
  const c = Array.isArray(e.c) ? e.c : [];
  c.forEach((ch) => { add(ch.l); (ch.o || []).forEach((o) => add(o.t)); });
  return out;
}

const cache = new Map();
// analyse d'une scène, renvoie { want, ref } ou null
//  want est le genre que le texte suppose pour la personne unique de la scène
//  ref est le nom du slot ou de l'alias qui désigne cette personne
function analyse(e, ALIAS) {
  if (cache.has(e.id)) return cache.get(e.id);
  let res = null;
  const strs = sceneStrings(e);
  const refs = new Set(e.who ? Object.keys(e.who) : []);
  const rollKeys = new Set(e.roll ? Object.keys(e.roll) : []);
  strs.forEach((s) => { String(s).replace(/\$(\w+)/g, (m, k) => { if (!rollKeys.has(k) && (ALIAS[k] || (e.who && e.who[k]))) refs.add(k); return m; }); });
  if (refs.size === 1) {
    const ref = [...refs][0];
    const spec = e.who && e.who[ref] ? (typeof e.who[ref] === "string" ? { kind: e.who[ref] } : e.who[ref]) : { kind: ALIAS[ref] };
    if (!NO_PICK.has(spec.kind)) {
      const { m, f } = marks(strs);
      const want = m > 0 && f === 0 ? "m" : f > 0 && m === 0 ? "f" : null;
      if (want) res = { want, ref, pick: !!(e.who && e.who[ref]) };
    }
  }
  cache.set(e.id, res);
  return res;
}

// remplace les pronoms sujets en dur par ceux du genre demandé, hors accolades
function swapNouns(text, to) {
  let t = text;
  NOUNS.forEach(([a, b]) => {
    const from = to === "f" ? a : b, dest = to === "f" ? b : a;
    if (from === dest) return;
    t = t.replace(new RegExp("(^|[^\\p{L}])" + from + "(?![\\p{L}])", "giu"), (all, pre) => pre + (all.slice(pre.length)[0] === all.slice(pre.length)[0].toUpperCase() ? dest[0].toUpperCase() + dest.slice(1) : dest));
  });
  return t;
}
function swap(text, to) {
  return splitBraces(swapNouns(text, to)).map((part, i) => {
    if (i % 2 === 1) return part;
    part = part.replace(/-(il|elle)(?![\p{L}-])/giu, (all, w) => { const wanted = to === "f" ? "elle" : "il"; return w.toLowerCase() === wanted ? all : "-" + wanted; });
    return part.replace(/(^|[^\p{L}'’])(qu['’])?(il|elle)(?![\p{L}-])(\s*)([^\s,.;:!?«»]*)/giu, (all, pre, qu, w, sp, nxt) => {
      const low = w.toLowerCase();
      if (low === "il" && IMPERS.test(nxt + " ")) return all;
      if (low === "il" && IMPERS.test((nxt || "") + "")) return all;
      const wanted = to === "f" ? "elle" : "il";
      if (low === wanted) return all;
      const out = w[0] === w[0].toUpperCase() ? wanted[0].toUpperCase() + wanted.slice(1) : wanted;
      return pre + (qu || "") + out + sp + nxt;
    });
  }).join("");
}

module.exports = { analyse, swap, marks };
