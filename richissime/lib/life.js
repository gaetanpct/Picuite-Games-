// ============================================================
// RICHISSIME DESTINY — Les choix de vie proposés chaque année
// Au lieu d'une longue liste fixe, chaque joueur reçoit quelques propositions qui changent
// d'une année à l'autre et qui collent à sa vie (âge, travail, couple, argent, forme, goûts).
// Les étapes d'un parcours (rencontre, rendez-vous, mariage, bébé, examen, candidature...)
// restent proposées tant qu'elles sont possibles, pour ne jamais se retrouver coincé.
// ============================================================
const IN = require("./interests");
const C = require("./core");
const kit = require("./lifekit");
const VOIES = require("./voies");
require("./choices");

const LIST = kit.LIST;
const byId = kit.byId;

// Bandes de fortune cohérentes pour des choix existants (paliers de 0 sans le sou à 5 richissime, voir tier dans lifekit).
// Hors de la bande, le choix n'est plus proposé. Un millionnaire ne vend pas de fausses montres au coin de la rue.
const BANDS = {
  fausses_montres: [0, 3], brocante: [0, 3], magouille: [0, 3], contrebande: [0, 4], pari_clandestin: [0, 3], side: [0, 3], heures_sup: [0, 4],
  emploi_candidater: [0, 3], emploi_reseau: [0, 4], emploi_freelance: [0, 4], emploi_interim: [0, 2], emploi_concours: [0, 3], emploi_bilan: [0, 4],
  petit_boulot: [0, 2], baby_sitting: [0, 1], voyage_camping: [0, 3], fausse_maladie: [0, 4], sabotage_collegue: [0, 4], syndicat: [0, 3], loto: [0, 3],
  bj_table: [0, 4], poker_partie: [0, 4], roulette_soir: [0, 4], machines_sous: [0, 4], paris_match: [0, 4], poker_ligne: [0, 3],
  creer: [0, 3], vide_grenier: [0, 2], epargne: [0, 3], detournement: [0, 4], casse_bande: [0, 3], incendie_assurance: [0, 3], faux_diplome: [0, 4],
};
function inBand(p, pr) { const b = BANDS[pr.id]; if (!b) return true; const t = kit.tier(p); return t >= b[0] && t <= b[1]; }

// Les choix qui rapportent de l'argent ou font avancer une carrière vivent dans l'onglet Professionnel.
// Les autres restent dans les choix de vie (loisirs, amour, famille, santé, voyages, études, folies).
const PRO_GRP = new Set(["emploi", "travail", "louche", "parcours"]);
const PRO_IDS = new Set(["side", "creer", "creer_autre", "opportunite", "vide_grenier", "brocante", "petit_boulot", "baby_sitting", "bonbons", "creer_empire", "rachat_entreprise", "fonds_investissement", "reseau_clandestin", "racheter_club", "holding_familiale", "pari_fou", "entrer_mafia", "monter_en_grade", "quitter_mafia", "empire_1", "empire_2", "empire_3", "empire_4", "empire_5", "cartel_1", "cartel_2", "cartel_3", "formation_metier", "stage", "atelier_prison", "etudes_prison"]);
const NOT_PRO = new Set(["equilibre", "soiree_clandestine", "bonbons"]);
function isPro(pr) {
  if (NOT_PRO.has(pr.id)) return false; return pr.pro === true || (pr.pro !== false && (PRO_GRP.has(pr.grp) || PRO_IDS.has(pr.id))); }
LIST.forEach((pr) => {
  pr.isPro = isPro(pr);
  if (pr.isPro && pr.ill === undefined && (pr.grp === "louche" || /mafia|cartel|empire_|clandestin/.test(pr.id))) pr.ill = true;
});

// Une règle de choix qui plante ne doit jamais faire tomber la partie. Le choix devient simplement indisponible ou sans texte.
const EV_SEEN = new Set();
function ev(spec, key, p, g) {
  const v = spec[key];
  if (typeof v !== "function") return v;
  try { return v(p, g); } catch (e) {
    const k = (spec.id || "?") + "/" + key;
    if (!EV_SEEN.has(k)) { EV_SEEN.add(k); console.error("Choix de vie en erreur", k, e && e.message); }
    return key === "fit" ? 0 : key === "l" || key === "d" ? "" : undefined;
  }
}

// un choix qui prolonge une vraie passion peut revenir chaque année
function passion(p, pr) {
  const t = IN.top(p);
  return !!(t && t.v >= 0.9 && IN.domainsOfProject(pr).includes(t.d));
}

// Cohérence des propositions avec la vie réelle du joueur. Un sportif de haut niveau ne demande pas une augmentation à son patron,
// un adulte en activité ne passe pas en alternance, une star ne détourne pas un budget de bureau.
const EMPLOYEE_ONLY = new Set(["travail_carriere", "travail_augmentation", "travail_changer", "travail_demission", "travail_reseau", "heures_sup", "heures_sup_dette", "projet_fou", "syndicat", "mutation", "teletravail", "poste_prestige", "deux_boulots", "sabotage_collegue", "detournement", "fausse_maladie"]);
const STUDENT_ONLY = (id) => /^(e_|a_)/.test(id) || ["stage", "formation_metier", "e_alternance"].includes(id);
const SMALL_TRICKS = new Set(["magouille", "fausses_montres", "contrebande", "pari_clandestin", "faux_diplome", "casse_bande", "incendie_assurance", "fausse_maladie", "brocante", "vide_grenier", "entrer_mafia", "reseau_clandestin", "pari_fou"]);
function coherent(g, p, pr) {
  let PRO; try { PRO = require("./pro"); } catch (e) { return true; }
  const ctxs = PRO.contexts(p), main = PRO.mainContext(p);
  if (EMPLOYEE_ONLY.has(pr.id)) {
    // des salariés seulement. Un artiste, un sportif, un indépendant, un patron ou un criminel n'ont pas de patron à convaincre
    if (!p.job || !["bureau", "terrain"].includes(main)) return false;
  }
  if (STUDENT_ONLY(pr.id) && !ctxs.includes("etudes") && !ctxs.includes("apprenti")) return false;
  if (/^sci_/.test(pr.id) && !(p.job && p.job.track === "science") && !(p.school.edu >= 4 && p.stats.intel >= 60)) return false;
  if (/^esp_/.test(pr.id) && !(p.job && p.job.track === "astronaute") && !(p.school.edu >= 4 && p.stats.sport >= 55)) return false;
  if (SMALL_TRICKS.has(pr.id) && p.job && p.job.level >= 3 && p.stats.repute >= 72 && ["scene", "sport"].includes(main)) return false;
  return true;
}

function isEligible(g, p, pr) {
  if (!coherent(g, p, pr)) return false;
  if (VOIES.blocked(p, pr)) return false;
  const inPrison = !!p.prison;
  const prisonOnly = !!(pr.need && pr.need.prison === true);
  if (inPrison !== prisonOnly && !pr.anywhere) return false;
  if (pr.tag === "mature" && !g.settings.mature) return false;
  if (pr.tag === "loufoque" && p.cfg.loufoque === 0) return false;
  if (pr.need && !C.check(p, pr.need, g)) return false;
  const cost = ev(pr, "cost", p, g) || 0;
  if (cost && p.cash < cost && pr.id !== "routine") return false;
  if (pr.fit && !(pr.fit(p, g) > 0)) return false;
  if (!inBand(p, pr)) return false;
  return true;
}

// Les choix de vie qui reviennent d'une année sur l'autre sont dévalués, pour que la liste tourne.
function freshness(p, g, pr, sansPassion) {
  let f = 1;
  if (!sansPassion && passion(p, pr)) return 1.25;
  const seen = p.lifeSeen[pr.id];
  if (seen !== undefined) { const gap = g.round - seen; f *= gap <= 1 ? 0.15 : gap === 2 ? 0.4 : gap === 3 ? 0.7 : 1; }
  const done = p.lifeDone[pr.id];
  if (done !== undefined) { const gap = g.round - done; f *= gap <= 1 ? 0.2 : gap <= 3 ? 0.5 : 0.85; }
  return f;
}

// Goûts propres à chaque joueur et à chaque partie. Deux parties n'ont pas les mêmes propositions favorites, et une même proposition
// qui revient trop souvent s'use. La vie du moment (célibat, enfants, santé, dettes, âge) oriente aussi les propositions.
const frac = (seed, str) => { let h = seed | 0; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
function tune(g, p, pr) {
  if (p.tasteSeed === undefined) p.tasteSeed = Math.floor(g.rng() * 1e9);
  // le don de naissance oriente doucement, sans remplir toute la liste, et les goûts personnels pèsent moins qu'avant
  const pl = require("./gifts").pull(p, pr);
  let m = (0.6 + frac(p.tasteSeed, pr.id) * 0.9) * (0.7 + frac(p.tasteSeed, "g" + pr.grp) * 0.7) * (1 + (pl - 1) * 0.6);
  const cnt = (p.lifeCount && p.lifeCount[pr.id]) || 0;
  m /= 1 + 0.45 * cnt;
  if (p.lifeSeen[pr.id] === undefined) m *= 1.35;
  const kids = p.npcs.filter((n) => n.kind === "child" && n.alive && n.age < 18).length;
  const single = !p.partner;
  const t = pr.grp;
  if (single && p.age >= 18 && p.age <= 42 && t === "amour") m *= 1.4;
  if (p.partner && (t === "famille" || t === "voyage")) m *= 1.25;
  if (kids && t === "famille") m *= 1.4;
  if (p.stats.sante < 45 && t === "sante") m *= 2;
  if (p.debt > 15000 && (pr.id === "epargne" || pr.id === "side" || pr.id === "petit_boulot")) m *= 1.8;
  if (!p.job && !p.retired && p.age >= 18 && (t === "emploi" || t === "etudes")) m *= 1.5;
  if (p.age >= 60 && (t === "sante" || t === "famille" || t === "culture" || t === "voyage")) m *= 1.35;
  if (p.stats.bonheur < 35 && (t === "loisir" || t === "social" || t === "amour")) m *= 1.4;
  // la voie de vie oriente les projets, ceux qui prolongent la voie reviennent plus, ceux qui poussent vers une autre carrière de vedette moins
  { const v = VOIES.current(p); if (v) {
    const doms = IN.domainsOfProject(pr);
    if (doms.some((d) => v.dom.includes(d))) m *= 1.6;
    else if (doms.some((d) => ["sport", "music", "screen", "arts"].includes(d))) m *= 0.55;
  } }
  return m;
}
function noteSeen(p, ids) {
  p.lifeCount = p.lifeCount || {};
  ids.forEach((id) => { p.lifeCount[id] = (p.lifeCount[id] || 0) + 1; });
}

function chosenRecently(p, g, pr) {
  if (passion(p, pr)) return false;
  const done = p.lifeDone[pr.id];
  if (done === undefined) return false;
  const cool = pr.cool === undefined ? 2 : pr.cool;
  return g.round - done <= cool && cool > 0;
}

// Les propositions qui aident à remonter la forme, la santé ou le moral. Elles sont ouvertes à tous, quel que soit le don ou la carrière.
const RESTORE = {
  sport: ["sport", "course_debuter", "salle_abonnement", "coach_sportif", "natation_matin", "marche_quotidienne", "randonnee_weekend", "equipe_amateur", "arts_martiaux_adulte", "escalade_salle", "tennis_dimanche", "velo_ville", "danse_adulte", "pilates", "reeducation", "retraite_marche_club", "yoga"],
  sante: ["soigner", "check_up", "reeducation", "alimentation", "sommeil", "marche_quotidienne", "cure", "thermes", "thalasso", "pilates", "yoga", "retraite_marche_club", "sport"],
  bonheur: ["voir_psy", "meditation", "detox_ecrans", "sommeil", "week_end_nature", "thalasso", "cours_cuisine", "soiree_jeux", "theatre_amateur", "voisinage_fete", "atelier_creatif", "photo_amateur"],
};

// Calcule la liste des choix de l'année pour un joueur (identifiants, dans l'ordre d'affichage).
function offer(g, p) {
  const n = Math.max(2, Math.min(10, Number(g.settings.lifeChoices) || 5));
  const rng = g.rng;
  const pool = LIST.filter((pr) => pr.id !== "routine" && !pr.isPro && isEligible(g, p, pr) && !chosenRecently(p, g, pr));
  const picked = [];
  const used = {};
  // 1. les étapes de parcours, toujours proposées
  const sticky = pool.filter((pr) => pr.prio > 0).sort((a, b) => (b.prio - a.prio) || ((p.lifeSeen[a.id] === undefined ? -1 : p.lifeSeen[a.id]) - (p.lifeSeen[b.id] === undefined ? -1 : p.lifeSeen[b.id])));
  const stickyMax = p.prison ? 3 : n >= 5 ? 2 : 1;
  sticky.slice(0, stickyMax).forEach((pr) => { picked.push(pr); used[pr.grp] = (used[pr.grp] || 0) + 1; });
  // 1 bis. la passion du moment est presque toujours proposée sous une forme ou une autre
  const tp = IN.top(p);
  if (tp && tp.v >= 0.9 && rng() < Math.min(0.6, 0.25 + tp.v * 0.1)) {
    const cands = pool.filter((pr) => !picked.includes(pr) && IN.domainsOfProject(pr).includes(tp.d) && !pr.prio);
    if (cands.length) {
      // on évite de reproposer chaque année le même projet de la passion, la fraîcheur compte ici aussi
      const ws = cands.map((pr) => (pr.w === undefined ? 5 : pr.w) * freshness(p, g, pr, true) * (0.65 + rng() * 0.7));
      const tot = ws.reduce((x, y) => x + y, 0); let r = rng() * tot, i = ws.length - 1; for (let k = 0; k < ws.length; k++) { r -= ws[k]; if (r <= 0) { i = k; break; } }
      const pr = cands[i]; picked.push(pr); used[pr.grp] = (used[pr.grp] || 0) + 1;
    }
  }
  // 1 ter. les occasions de jeu. Elles reviennent régulièrement pour qui a le goût du risque, l'argent ou l'habitude, et très souvent pour un croupier.
  const gamble = pool.filter((pr) => pr.grp === "casino" && !pr.prio && !picked.includes(pr));
  if (gamble.length && !picked.some((pr) => pr.grp === "casino") && picked.length < n) {
    const arcJ = (p.arcs && p.arcs.jeu) || 0;
    let q = 0.04 + (p.traits.courage - 50) / 500 - (p.traits.prudent - 50) / 600 + (p.age >= 21 && p.age <= 55 ? 0.02 : 0) + Math.min(0.2, arcJ * 0.05) + (p.job && p.job.track === "casino" ? 0.3 : 0) + (tp && tp.d === "jeu" ? 0.15 : 0);
    // une occasion de jeu vue l'an dernier laisse sa place à autre chose
    const vuRecemment = gamble.some((pr) => p.lifeSeen[pr.id] !== undefined && g.round - p.lifeSeen[pr.id] <= 1);
    q = Math.max(0.02, Math.min(0.55, q)) * (p.cash < 150 ? 0.3 : p.cash < 1000 ? 0.7 : 1) * (vuRecemment ? 0.35 : 1);
    if (rng() < q) {
      const ws = gamble.map((pr) => (pr.w === undefined ? 5 : pr.w) * (pr.fit ? pr.fit(p, g) : 1) * freshness(p, g, pr) * (0.65 + rng() * 0.7));
      const tot = ws.reduce((x, y) => x + y, 0);
      if (tot > 0) { let r = rng() * tot, i = ws.length - 1; for (let k = 0; k < ws.length; k++) { r -= ws[k]; if (r <= 0) { i = k; break; } } picked.push(gamble[i]); used.casino = (used.casino || 0) + 1; }
    }
  }
  // 1 quater. un besoin vital. Quand la forme, la santé ou le moral sont bas, une proposition qui aide à les remonter est presque toujours
  // dans la liste, même si le don de naissance ou la carrière n'y poussent pas. Plus c'est bas, plus c'est sûr.
  {
    const urg = [["sport", 38], ["sante", 55], ["bonheur", 40]].map((x) => [x[0], p.stats[x[0]] < x[1] ? (x[1] - p.stats[x[0]]) / x[1] : 0]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1])[0];
    if (urg && picked.length < n && !p.prison) {
      const cands = pool.filter((pr) => RESTORE[urg[0]].includes(pr.id) && !picked.includes(pr) && !pr.prio);
      if (cands.length && rng() < Math.min(0.92, 0.5 + urg[1] * 1.2)) {
        const ws = cands.map((pr) => (pr.w === undefined ? 5 : pr.w) * (pr.fit ? pr.fit(p, g) : 1) * freshness(p, g, pr) * (0.65 + rng() * 0.7));
        const tot = ws.reduce((x, y) => x + y, 0);
        if (tot > 0) { let r = rng() * tot, i = ws.length - 1; for (let k = 0; k < ws.length; k++) { r -= ws[k]; if (r <= 0) { i = k; break; } } picked.push(cands[i]); used[cands[i].grp] = (used[cands[i].grp] || 0) + 1; }
      }
    }
  }
  // 1 quinquies. une réaction à ce qui vient de marquer la vie du joueur, un licenciement, un deuil, une rupture, une ruine, une naissance...
  // Les choix qui portent react: [...] sont favorisés pendant deux ans, la plupart du temps un seul, parfois deux.
  {
    const kinds = require("./ledger").recentKinds(p, 2);
    if (kinds.length && !p.prison) {
      for (let k = 0; k < 2; k++) {
        if (picked.length >= n || rng() >= (k === 0 ? 0.78 : 0.3)) break;
        const cands = pool.filter((pr) => Array.isArray(pr.react) && pr.react.some((r) => kinds.includes(r)) && !picked.includes(pr) && !pr.prio && (used[pr.grp] || 0) < 2);
        if (!cands.length) break;
        const ws = cands.map((pr) => (pr.w === undefined ? 5 : pr.w) * (pr.fit ? pr.fit(p, g) : 1) * freshness(p, g, pr) * (0.65 + rng() * 0.7));
        const tot = ws.reduce((x, y) => x + y, 0);
        if (tot <= 0) break;
        let r = rng() * tot, i = ws.length - 1; for (let q = 0; q < ws.length; q++) { r -= ws[q]; if (r <= 0) { i = q; break; } }
        picked.push(cands[i]); used[cands[i].grp] = (used[cands[i].grp] || 0) + 1;
      }
    }
  }
  // 2. le reste, tiré au sort selon la cohérence avec la vie du joueur
  const cap = Math.max(1, Math.ceil(n / 2.5));
  const rest = pool.filter((pr) => !picked.includes(pr));
  const target = p.prison ? Math.min(n, 4) : n;
  let guard = 0;
  while (picked.length < target && rest.length && guard++ < 50) {
    const ws = rest.map((pr) => {
      if ((used[pr.grp] || 0) >= cap) return 0;
      const base = pr.w === undefined ? 5 : pr.w;
      const fit = pr.fit ? pr.fit(p, g) : 1;
      let lf = 1;
      if (pr.tag === "loufoque") lf = C.lerp([0, 0.4, 1, 2.2], p.cfg.loufoque) || 1;
      return base * fit * lf * tune(g, p, pr) * freshness(p, g, pr) * (0.65 + rng() * 0.7);
    });
    const total = ws.reduce((a, b) => a + b, 0);
    if (total <= 0) break;
    let r = rng() * total, idx = ws.length - 1;
    for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) { idx = i; break; } }
    const pr = rest.splice(idx, 1)[0];
    picked.push(pr); used[pr.grp] = (used[pr.grp] || 0) + 1;
  }
  // pas plus de deux propositions qui collent au don de naissance, pour que la liste ne tourne pas toujours autour du même thème
  {
    const GF = require("./gifts");
    const favs = picked.filter((pr) => !pr.prio && GF.fits(p, pr) && !passion(p, pr));
    if (favs.length > 2) {
      const swap = pool.filter((pr) => !picked.includes(pr) && !pr.prio && !GF.fits(p, pr) && (used[pr.grp] || 0) < cap && (pr.fit ? pr.fit(p, g) : 1) > 0);
      if (swap.length) {
        const ws = swap.map((pr) => (pr.w === undefined ? 5 : pr.w) * (pr.fit ? pr.fit(p, g) : 1) * freshness(p, g, pr) * (0.65 + rng() * 0.7));
        const tot = ws.reduce((x, y) => x + y, 0);
        if (tot > 0) {
          let r = rng() * tot, i = ws.length - 1; for (let k = 0; k < ws.length; k++) { r -= ws[k]; if (r <= 0) { i = k; break; } }
          const out1 = favs[favs.length - 1]; picked[picked.indexOf(out1)] = swap[i]; used[out1.grp]--; used[swap[i].grp] = (used[swap[i].grp] || 0) + 1;
        }
      }
    }
  }
  // une carte surprise, hors du lot habituel, une année sur deux. Une chose que ce joueur n'a encore jamais vue, de préférence
  if (!p.prison && picked.length >= 3 && rng() < 0.5) {
    const fresh = pool.filter((pr) => !picked.includes(pr) && !pr.prio && p.lifeSeen[pr.id] === undefined && (pr.fit ? pr.fit(p, g) : 1) > 0);
    if (fresh.length) {
      const wild = fresh[Math.floor(rng() * fresh.length)];
      let k = picked.length - 1; while (k > 0 && picked[k].prio > 0) k--;
      picked[k] = wild;
    }
  }
  const ids = picked.map((pr) => pr.id);
  ids.forEach((id) => { p.lifeSeen[id] = g.round; });
  noteSeen(p, ids);
  return ids;
}

// Les options de l'onglet Professionnel. Elles dépendent du contexte du moment (métier, études, milieu, retraite...).
// Les options propres au contexte passent avant les options générales.
function offerPro(g, p) {
  const PRO = require("./pro");
  const n = Math.max(2, Math.min(9, Number(g.settings.proChoices) || 5));
  const rng = g.rng;
  const ctxs = PRO.contexts(p);
  const specific = (pr) => Array.isArray(pr.ctx) && pr.ctx.some((c) => c !== "tous" && ctxs.includes(c));
  const universal = (pr) => !Array.isArray(pr.ctx) || pr.ctx.includes("tous");
  const pool = LIST.filter((pr) => pr.isPro && isEligible(g, p, pr) && !chosenRecently(p, g, pr) && (specific(pr) || (universal(pr) && (!pr.ctx || ctxs.includes("tous")))));
  const picked = [];
  const used = {};
  const add = (pr) => { picked.push(pr); used[pr.grp] = (used[pr.grp] || 0) + 1; };
  // 1. les étapes d'un parcours restent proposées
  const sticky = pool.filter((pr) => pr.prio > 0).sort((a, b) => (b.prio - a.prio));
  sticky.slice(0, 2).forEach(add);
  // 2. tirage pondéré, avec un poids supplémentaire pour ce qui colle au contexte principal
  const main = PRO.mainContext(p);
  const own = p.job && !p.retired ? "t:" + p.job.track : null;
  const target = Math.min(n, p.prison ? 5 : n);
  const draw = (cands, want) => {
    let guard = 0;
    while (picked.length < want && cands.length && guard++ < 60) {
      const ws = cands.map((pr) => {
        const base = pr.w === undefined ? 5 : pr.w;
        const fit = pr.fit ? pr.fit(p, g) : 1;
        let lf = 1;
        if (pr.tag === "loufoque") lf = C.lerp([0, 0.4, 1, 2.2], p.cfg.loufoque) || 1;
        const cap = Math.max(2, Math.ceil(n / 2));
        if ((used[pr.grp] || 0) >= cap) return 0;
        const mainBoost = Array.isArray(pr.ctx) && (pr.ctx.includes(main) || (own && pr.ctx.includes(own))) ? 1.5 : 1;
        return base * fit * lf * mainBoost * tune(g, p, pr) * freshness(p, g, pr) * (0.65 + rng() * 0.7);
      });
      const total = ws.reduce((a, b) => a + b, 0);
      if (total <= 0) break;
      let r = rng() * total, idx = ws.length - 1;
      for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) { idx = i; break; } }
      add(cands.splice(idx, 1)[0]);
    }
  };
  const rest = pool.filter((pr) => !picked.includes(pr));
  const spec = rest.filter(specific);
  const gen = rest.filter((pr) => !specific(pr));
  draw(spec, Math.min(target, picked.length + Math.max(2, Math.ceil(target * 0.7))));
  draw(gen, target);
  draw(spec.filter((pr) => !picked.includes(pr)), target);
  const ids = picked.map((pr) => pr.id);
  ids.forEach((id) => { p.lifeSeen[id] = g.round; });
  noteSeen(p, ids);
  return ids;
}

// Description complète d'un choix pour le client
function describe(g, p, id) {
  const pr = id === "routine" ? ROUTINE : byId[id];
  if (!pr) return null;
  return { id: pr.id, l: ev(pr, "l", p, g), ic: pr.ic, d: ev(pr, "d", p, g), cost: ev(pr, "cost", p, g) || 0, step: pr.prio > 0, grp: pr.grp, pro: !!pr.isPro, ill: !!pr.ill, risk: pr.risk === undefined ? -1 : pr.risk, gain: pr.gain || "", build: pr.build || "" };
}

const ROUTINE = { id: "routine", grp: "divers", l: "Année tranquille", ic: "🌤️", d: "Tu laisses la vie venir, sans rien forcer.", need: {}, fx: {}, cost: 0 };
LIST.push(ROUTINE);
byId.routine = ROUTINE;

module.exports = { LIST, byId, offer, offerPro, describe, isPro, isEligible, ROUTINE, ev };
