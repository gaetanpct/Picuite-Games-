// Le milieu de naissance. Une somme de départ variable, une phrase qui raconte la famille, puis de petits effets qui suivent le joueur
// (études, coup de main à 18 ans, premiers contacts, habitudes de dépense) sans jamais décider de la partie.
// Aucun texte ne contient de deux-points. $P est le prénom du père, $M celui de la mère.
const C = require("./core");

const HIST = {
  modeste: [
    "$P enchaîne les petits boulots et $M fait des ménages avant l'aube. Le frigo est rarement plein, la table toujours animée.",
    "$P dort dans sa voiture depuis des mois et passe te voir le dimanche. $M vous élève seule, sans jamais se plaindre.",
    "$M coud pour les voisins et $P répare des vélos sur le palier. Ici rien ne se jette, tout se rafistole.",
    "La petite entreprise de $P a coulé l'an dernier. $M a repris un poste de nuit et ton école se choisit à pied.",
    "$P est ouvrier de nuit, $M tient une caisse. Ils se croisent dans l'escalier et te disent la même chose, travaille.",
    "Vous vivez à cinq dans deux pièces. $M chante pour couvrir le bruit du périphérique et $P te fabrique tes jouets.",
    "$P a quitté la maison avec la télé. $M a gardé le canapé, les dettes et toi, et elle dit qu'elle a gagné au change.",
    "Tes grands-parents t'hébergent pendant que $M cherche du travail. $P envoie une carte postale par an.",
  ],
  moyenne: [
    "$P est professeur de technologie, $M travaille à la mairie. Vacances au camping, toujours le même emplacement.",
    "$M est infirmière et $P conduit des trains. Le pavillon sera payé dans dix-huit ans, tout le monde connaît la date.",
    "$P vend des cuisines, $M tient les comptes. On parle budget le lundi et crêpes le mercredi.",
    "$M dirige une petite agence de voyages et ne part jamais. $P tond la pelouse tous les samedis à dix heures.",
    "$P est comptable, $M est coiffeuse. Il y a un plan pour tout, même pour l'argent de poche.",
    "Tes parents ont un chien, un crédit et une vieille voiture bleue. $P jure qu'elle tiendra encore dix ans.",
    "$M enseigne le piano et $P répare des ascenseurs. Ta maison monte et descend en musique.",
  ],
  aisee: [
    "$P dirige une clinique privée et $M collectionne des tableaux que personne ne comprend. Ta chambre a une chambre d'amis.",
    "$M est avocate d'affaires, $P joue au golf avec ses clients. Le chauffeur te dépose à l'école, pas eux.",
    "La famille de $P vend du champagne depuis six générations. On te demande déjà si tu reprendras la maison.",
    "$M a revendu sa société avant tes trois ans. $P dit qu'il écrit un roman, personne ne l'a lu.",
    "$P est chirurgien, $M siège à plusieurs conseils. À table on parle de placements entre le fromage et le dessert.",
    "Tu grandis dans un hôtel particulier avec un jardinier plus présent que $P. $M t'appelle entre deux avions.",
  ],
  jackpot: [
    "Ta grand-tante a ouvert un livret à ton nom le jour de ta naissance et n'a jamais cessé de le remplir. $P a failli s'étouffer en lisant le relevé.",
    "$P a parié ta première tirelire sur un cheval, et le cheval a gagné. $M a tout mis à ton nom avant qu'il recommence.",
    "$M a placé un petit héritage à ton nom et l'a oublié. Le banquier, lui, s'en est souvenu.",
  ],
};
const LAB = { modeste: "un milieu modeste", moyenne: "la classe moyenne", aisee: "un milieu aisé" };
const IC = { modeste: "🏚️", moyenne: "🏠", aisee: "🏰" };
const between = (r, a, b, pow) => a + (b - a) * Math.pow(r(), pow || 1);
const nice = (v) => (v < 100 ? Math.round(v / 5) * 5 : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100);

// la somme de départ, jamais la même. Très rarement, un enfant de milieu aisé naît avec un vrai magot
function roll(g, p, cls) {
  const r = g.rng; const jackpot = cls === "aisee" && r() < 0.04;
  const cash = jackpot ? between(r, 4300, 6000) : cls === "aisee" ? between(r, 320, 1300, 1.7) : cls === "modeste" ? between(r, 5, 130, 1.4) : between(r, 90, 380, 1.3);
  return { cls, cash: nice(cash), jackpot };
}
function tell(g, p, cls) {
  const nm = (k) => { const n = p.npcs.find((x) => x.kind === k); return n ? n.name : k === "pere" ? "Ton père" : "Ta mère"; };
  const L = p.birth.jackpot ? HIST.jackpot : HIST[cls]; const t = L[Math.floor(g.rng() * L.length)];
  // une première mention explicite, ton père Untel, ta mère Unetelle
  const rep = (s, k, w, who) => { let first = true; return s.split(k).reduce((a, b) => { const head = first ? (/(^|[.] )$/.test(a) ? w.charAt(0).toUpperCase() + w.slice(1) : w) + " " + who : who; first = false; return a + head + b; }); };
  p.birth.text = rep(rep(t, "$P", "ton père", nm("pere")), "$M", "ta mère", nm("mere"));
  p.birth.lab = LAB[cls]; p.birth.ic = p.birth.jackpot ? "💎" : IC[cls];
  if (cls === "modeste") { p.traits.courage = Math.min(100, p.traits.courage + 5); p.traits.ambition = Math.min(100, p.traits.ambition + 6); }
  else if (cls === "aisee") { p.stats.intel = Math.min(100, p.stats.intel + 2); p.traits.prudent = Math.max(0, p.traits.prudent - 4); }
  p.journal.push({ age: g.age, text: "Tu nais dans " + LAB[cls] + ". " + p.birth.text, ic: p.birth.ic, tag: "naissance" });
}
// les habitudes prises enfant s'effacent vers trente-cinq ans
function habit(p) { const c = p.cfg && p.cfg.startClass; const k = Math.max(0, Math.min(1, (38 - p.age) / 12)); return c === "aisee" ? 0.07 * k : c === "modeste" ? -0.07 * k : 0; }

// appelé chaque année vécue
function yearly(g, p, rep) {
  const c = p.cfg && p.cfg.startClass; if (!c || !p.mem) return; const r = g.rng, M = p.mem.nais || (p.mem.nais = {});
  const give = (v, line) => { v = Math.round(v); p.cash += v; rep.income += v; rep.lines.push(line.replace("$V", C.fmt(v))); };
  const parent = p.npcs.some((n) => (n.kind === "mere" || n.kind === "pere") && n.alive);
  if (p.age >= 11 && p.age <= 17 && !p.prison) {
    if (c === "aisee" && parent && r() < 0.5) give(between(r, 60, 420), "🏰 Tes parents arrondissent ton argent de poche de $V.");
    else if (c === "modeste" && p.age >= 14 && r() < 0.45) { give(between(r, 80, 380), "🧺 Tu rends service dans le quartier et tu ramènes $V à la maison."); p.traits.courage = Math.min(100, p.traits.courage + 1); }
  }
  if (p.age === 18 && !M.dixhuit) {
    M.dixhuit = 1;
    if (c === "aisee" && parent) { if (r() < 0.12) { rep.lines.push("🏚️ Les affaires de tes parents tournent mal l'année de tes 18 ans. Il n'y aura pas de coup de pouce, et l'ambiance à la maison change d'un coup."); p.stats.bonheur = Math.max(0, p.stats.bonheur - 6); M.ruine = 1; } else give(between(r, 1800, 9000, 1.6), "🏰 Pour tes 18 ans, tes parents te versent $V et un discours beaucoup trop long."); }
    else if (c === "moyenne" && parent) give(between(r, 250, 1500), "🏠 Tes parents avaient mis $V de côté pour tes 18 ans.");
    else if (c === "modeste") { rep.lines.push("🏚️ À 18 ans tu ne reçois pas d'argent, mais tu sais déjà te débrouiller seul mieux que la plupart."); p.traits.ambition = Math.min(100, p.traits.ambition + 4); p.traits.courage = Math.min(100, p.traits.courage + 3); }
  }
  if (p.job && !M.job && p.age >= 18) {
    M.job = 1; const S = require("./pro").state(p);
    if (c === "aisee" && !M.ruine) { S.net += 9; rep.lines.push("🏰 Le carnet d'adresses de ta famille t'ouvre quelques portes dès ton premier emploi."); }
    else if (c === "modeste") { p.job.perf = Math.min(100, p.job.perf + 9); S.skill += 4; rep.lines.push("🏚️ Personne ne t'a rien donné, et ça se voit dès ton premier emploi. Tu travailles plus dur que les autres."); }
  }
}
module.exports = { roll, tell, habit, yearly, HIST };
