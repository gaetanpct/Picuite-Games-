"use strict";
// ============================================================
// RICHISSIME DESTINY — Les mandats et la vie d'un élu
// Maire et député sont des mandats que n'importe qui peut briguer, en plus de son métier. Ministre et président deviennent
// l'activité principale. Chaque mandat a une durée, une réélection se joue avant la fin, et un seul président règne à la fois.
// Le joueur garde aussi une fiche de pouvoir (p.pol) qui donne de la suite à ses choix.
//   pop      la cote de popularité, elle pèse sur la réélection
//   legacy   le bilan des vraies réformes
//   sleaze   le poids des combines, plus il est lourd plus une affaire peut éclater
//   media    le contrôle des médias, il étouffe une partie des scandales
//   affaire  une affaire en cours, avec son niveau, qui finit devant un juge si on ne la règle pas
// Les textes évitent les deux-points.
// ============================================================
const C = require("./core");
const RC = require("./recu");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const OFFICES = {
  maire: { l: "Maire", ic: "🏛️", term: 6, pay: [30000, 70000], flags: ["pol_1", "pol_2"] },
  depute: { l: "Député", ic: "🏟️", term: 5, pay: [90000, 150000], flags: ["pol_1", "pol_2", "pol_3"] },
  ministre: { l: "Ministre", ic: "📂", term: 4, job: 4, flags: ["pol_1", "pol_2", "pol_3", "pol_4"] },
  president: { l: "Président de la République", ic: "👑", term: 5, job: 5, flags: ["pol_1", "pol_2", "pol_3", "pol_4", "president"] },
};
const ORDER = ["maire", "depute", "ministre", "president"];

function S(p) {
  if (!p.pol) p.pol = { office: null, since: 0, until: 0, terms: {}, pop: 50, legacy: 0, sleaze: 0, media: 0, affaire: null, lastTry: {} };
  return p.pol;
}
const office = (p) => (p.pol && p.pol.office) || null;
// un ministre ou un président garde son poste politique tant qu'il est en fonction
const holdsTop = (p) => { const o = office(p); return o === "president" || o === "ministre"; };
const isPres = (p) => office(p) === "president" || !!(p.flags && p.flags.president);

// l'influence politique d'un joueur, de 0 à 1, faite de sa réputation, de son charme, de son intelligence et des trois jauges du métier
function clout(p) {
  const pr = p.pro || { skill: 0, net: 0, rep: 0 };
  return clamp(0.28 * (p.stats.repute / 100) + 0.14 * (p.stats.charme / 100) + 0.12 * (p.stats.intel / 100) + 0.16 * (pr.skill / 100) + 0.16 * (pr.net / 100) + 0.14 * (pr.rep / 100), 0, 1);
}
// les jauges comptent beaucoup dans une carrière, elles multiplient les chances de passer les échelons
function gaugeFactor(p) { return clamp(0.55 + 1.15 * clout(p), 0.55, 1.7); }

// une ligne du journal de l'année, dans le bilan en cours si c'est celui du joueur
function log(g, p, text) {
  try {
    const r = g && g.curRep;
    if (r && r.seat === p.seat) r.lines.push(text);
    else if (p.report && p.report.age === p.age) p.report.lines.push(text);
    else p.yearLog.push(text);
  } catch (e) { /* journal absent */ }
}
const note = (g, p, text) => { try { g.news(p, text, "monde"); } catch (e) { /* pas de nouvelles */ } };

// ---------- prendre et quitter un mandat ----------
function take(g, p, off, opt) {
  opt = opt || {};
  const O = OFFICES[off]; const s = S(p);
  if (!O || p.prison) return 0;
  // un président ne redevient pas ministre, et un autre mandat remplace proprement le précédent (drapeaux compris)
  if (s.office === "president" && off !== "president") return 0;
  if (s.office && s.office !== off) { p.flags["ex_" + s.office] = 1; if (s.office === "president") delete p.flags.president; }
  if (off === "president") {
    const old = (g.players || []).find((q) => q !== p && q.alive && q.flags && q.flags.president);
    if (old) leave(g, old, "defait", { by: p });
  }
  s.office = off; s.since = p.age; s.lost = false;
  s.terms[off] = (s.terms[off] || 0) + 1;
  s.until = opt.coup ? p.age + 99 : p.age + (off === "ministre" ? C.rint(g.rng, 2, 5) : O.term);
  O.flags.forEach((f) => { p.flags[f] = 1; });
  delete p.flags["ex_" + off];
  s.pop = clamp(Math.max(s.pop, off === "ministre" ? 50 : 56), 0, 100);
  if (O.job !== undefined) {
    const FX = require("./fx");
    try { FX.hire(p, "politique", O.job); } catch (e) { /* métier absent */ }
  }
  return 1;
}

function leave(g, p, why, opt) {
  const s = S(p); const o = s.office;
  if (!o) return;
  const O = OFFICES[o];
  s.office = null; s.until = 0;
  p.flags["ex_" + o] = 1;
  if (o === "president") delete p.flags.president;
  if (p.job && p.job.track === "politique" && (o === "president" || o === "ministre")) {
    if (p.age >= 62 && !p.retired) {
      // à cet âge là, la fin du mandat ouvre la retraite, avec la pension du dernier poste
      require("./fx").applyFx(g, p, { retire: true }, null);
    } else {
      p.jobHistory.push({ title: p.job.title, track: p.job.track, from: p.job.since, to: p.age, why: "fin de mandat" });
      p.job = null;
    }
  }
  const by = opt && opt.by ? opt.by.name : "";
  const T = {
    fin: "🏛️ Ton mandat de " + O.l.toLowerCase() + " s'achève. Tu rends l'écharpe, le bureau et les clés de la voiture de fonction.",
    defait: "🏛️ " + by + " est élu(e) à ta place. Tu quittes la présidence de la République.",
    battu: "🗳️ Battu(e) dans les urnes, tu quittes ton mandat de " + O.l.toLowerCase() + ".",
    demission: "🚪 Tu démissionnes de ton poste de " + O.l.toLowerCase() + ". Ta voiture de fonction repart sans toi.",
    renvoye: "📂 Le remaniement te laisse de côté. Tu n'es plus ministre.",
    condamne: "⚖️ La justice te rattrape. Tu perds ton mandat de " + O.l.toLowerCase() + ".",
    chute: "🪖 Tu es renversé(e). Tu perds le pouvoir.",
  };
  log(g, p, T[why] || T.fin);
  p.journal.push({ age: p.age, text: (T[why] || T.fin).replace(/^[^\s]+\s/, ""), ic: O.ic, tag: "travail" });
  if (why === "defait" || why === "chute") { p.stats.repute = clamp(p.stats.repute - (why === "chute" ? 25 : 4), 0, 100); p.stats.bonheur = clamp(p.stats.bonheur - (why === "chute" ? 15 : 6), 0, 100); }
}

// le titre affiché à côté du nom
function label(p) {
  const o = office(p);
  if (o) return OFFICES[o].l;
  const f = p.flags || {};
  if (f.ex_president) return "Ancien président de la République";
  if (f.ex_ministre) return "Ancien ministre";
  if (f.ex_depute) return "Ancien député";
  if (f.ex_maire) return "Ancien maire";
  return null;
}

// ---------- chances de victoire ----------
function chanceMaire(p) { return clamp(0.08 + 0.72 * clout(p) + (p.flags.pol_1 ? 0.06 : 0) + (p.flags.ex_maire ? 0.08 : 0), 0.05, 0.85); }
function chanceDepute(p) { return clamp(0.04 + 0.62 * clout(p) + (p.flags.pol_2 ? 0.1 : 0) + (p.flags.ex_depute ? 0.08 : 0), 0.04, 0.8); }
function chanceMinistre(p) { return clamp(0.12 + 0.6 * clout(p) + (S(p).pop - 50) / 400, 0.06, 0.75); }
function chancePresidence(g, p) {
  const sitting = (g.players || []).some((q) => q !== p && q.alive && q.flags && q.flags.president);
  const s = S(p);
  let c = 0.02 + 0.5 * Math.pow(clout(p), 1.25) + (p.flags.pol_4 ? 0.05 : 0) + (s.pop - 50) / 500 - s.sleaze * 0.01;
  if (sitting) c *= 0.65;
  return clamp(c, 0.02, 0.5);
}
function chanceReelection(p) {
  const s = S(p);
  const c = 0.42 + (s.pop - 50) / 110 + s.legacy * 0.02 + (clout(p) - 0.4) * 0.5 - s.sleaze * 0.04 + s.media * 0.03 + 0.05;
  return clamp(c, 0.06, 0.88);
}

// ---------- ce qui change chaque année ----------
function pay(g, p, rep) {
  const s = S(p); const o = s.office;
  if (!o) {
    if (p.flags.ex_president && !p.prison) {
      const gain = C.rint(g.rng, 110000, 190000);
      p.cash += gain; rep.income += gain; RC.tk(p, "rev", "Indemnité d'ancien président", gain);
    }
    return;
  }
  const O = OFFICES[o];
  if (O.pay) {
    const gain = C.rint(g.rng, O.pay[0], O.pay[1]);
    p.cash += gain; rep.income += gain; RC.tk(p, "rev", "Indemnités d'élu, " + O.l.toLowerCase(), gain);
  }
}

function yearly(g, p, rep) {
  if (!p.alive) return;
  const s = S(p); const rng = g.rng;
  if (p.prison) {
    // un élu qui part en prison perd son mandat
    if (s.office) leave(g, p, "condamne");
    return;
  }
  pay(g, p, rep);
  const o = s.office;
  if (!o) { s.pop += (50 - s.pop) * 0.2; return; }
  // un ministre ou un président a toujours son poste, même si un licenciement ou un autre effet l'a retiré
  if ((o === "president" || o === "ministre") && !p.job && OFFICES[o].job !== undefined) {
    try { require("./fx").hire(p, "politique", OFFICES[o].job); } catch (e) { /* métier absent */ }
  }
  if (!s.affaire && s.sleaze > 0) s.sleaze = Math.max(0, s.sleaze - 0.2);
  // la popularité revient lentement vers la moyenne, elle suit aussi la réputation
  s.pop = clamp(s.pop + (50 - s.pop) * 0.12 + (p.stats.repute - 50) * 0.04, 0, 100);
  p.stats.repute = clamp(p.stats.repute + (o === "maire" ? 0.6 : 1), 0, 100);
  // la popularité d'un président ou d'un ministre fait les gros titres
  if (o === "president" || o === "ministre") rep.lines.push("📊 Ta cote de popularité est de " + Math.round(s.pop) + " pour cent cette année.");
  // l'affaire en cours, jusqu'au procès
  if (s.affaire) {
    s.affaire.years++;
    if (s.affaire.years >= 3) { trial(g, p, rep); return; }
  } else if (s.sleaze > 0) {
    const risk = clamp(0.05 * s.sleaze * (1 - 0.18 * Math.min(4, s.media)) + (p.stats.repute < 40 ? 0.05 : 0), 0, 0.55);
    if (rng() < risk) {
      s.affaire = { age: p.age, level: clamp(Math.ceil(s.sleaze / 2), 1, 4), years: 0 };
      p.flags.affaire_politique = 1; p.flagTtl.affaire_politique = 4;
      p.stats.repute = clamp(p.stats.repute - 10, 0, 100); s.pop = clamp(s.pop - 14, 0, 100);
      rep.lines.push("🗞️ Une affaire éclate, des factures, des virements, des témoins. La presse ne parle plus que de toi.");
      note(g, p, "🗞️ Affaire d'État, " + p.name + " est visé(e) par une enquête.");
    }
  }
  // fin de mandat
  if (p.age >= s.until) {
    if (s.lost) leave(g, p, "battu");
    else if (o === "ministre") leave(g, p, "renvoye");
    else leave(g, p, "fin");
  } else if (o === "ministre") {
    const drop = 0.07 + s.sleaze * 0.04 - (clout(p) - 0.4) * 0.1;
    if (rng() < clamp(drop, 0.02, 0.5)) leave(g, p, "renvoye");
  }
}

function trial(g, p, rep) {
  const s = S(p); const a = s.affaire; const rng = g.rng;
  s.affaire = null; delete p.flags.affaire_politique; delete p.flagTtl.affaire_politique;
  const conv = clamp(0.3 + a.level * 0.1 + s.sleaze * 0.03 - s.media * 0.07 - (p.pro ? p.pro.net / 500 : 0), 0.1, 0.9) * (a.demi ? 0.5 : 1);
  if (rng() < conv) {
    const yrs = C.rint(rng, 1, 2 + a.level * 2);
    const was = s.office;
    leave(g, p, "condamne");
    const FX = require("./fx");
    FX.applyFx(g, p, { prison: yrs, repute: -20, bonheur: -10 }, null);
    rep.lines.push("⚖️ Le tribunal te condamne à " + yrs + " an" + (yrs > 1 ? "s" : "") + " de prison pour avoir trahi la confiance des électeurs.");
    note(g, p, "⚖️ " + p.name + " est condamné(e) pour corruption" + (was ? ", fin de carrière politique" : "") + ".");
    s.sleaze = Math.max(0, s.sleaze - 3);
    return true;
  }
  s.sleaze = Math.max(0, s.sleaze - 2); s.pop = clamp(s.pop + 8, 0, 100);
  p.stats.repute = clamp(p.stats.repute + 4, 0, 100);
  rep.lines.push("⚖️ L'affaire se termine par un non-lieu. Tu sors de là affaibli(e), mais libre et toujours en place.");
  return false;
}

// ---------- ce que changent les choix ----------
function bump(p, d) {
  const s = S(p);
  if (d.pop) s.pop = clamp(s.pop + d.pop, 0, 100);
  if (d.legacy) s.legacy = clamp(s.legacy + d.legacy, 0, 30);
  if (d.sleaze) s.sleaze = clamp(s.sleaze + d.sleaze, 0, 12);
  if (d.media) s.media = clamp(s.media + d.media, 0, 6);
  if (d.sleaze > 0) { p.flags.pres_corrompu = 1; }
  return 1;
}
function startAffaire(p, level) {
  const s = S(p);
  if (s.affaire) { s.affaire.level = clamp(s.affaire.level + 1, 1, 4); return; }
  s.affaire = { age: p.age, level: level || 1, years: 0 };
  p.flags.affaire_politique = 1; p.flagTtl.affaire_politique = 4;
}
function clearAffaire(p) { const s = S(p); s.affaire = null; delete p.flags.affaire_politique; delete p.flagTtl.affaire_politique; }

// les décisions d'un élu touchent aussi les autres joueurs, par le marché et l'humeur
function world(g, d) {
  g.world = g.world || { war: null, pending: {}, jeux: 0, lastWar: -99, lastKrach: -99 };
  g.world.pending = g.world.pending || {};
  if (d.market) g.world.pending.market = (g.world.pending.market || 0) + d.market;
}
function tellAll(g, p, text, fx) {
  (g.alivePlayers ? g.alivePlayers() : []).forEach((q) => {
    if (q === p) return;
    try { q.yearLog.push(text); } catch (e) { /* journal absent */ }
    if (fx) {
      if (fx.sante) q.stats.sante = clamp(q.stats.sante + fx.sante, 0, 100);
      if (fx.bonheur) q.stats.bonheur = clamp(q.stats.bonheur + fx.bonheur, 0, 100);
      if (fx.intel && q.age < 30) q.stats.intel = clamp(q.stats.intel + fx.intel, 0, 100);
    }
  });
}

// ============================================================
// Les mauvais chemins des carrières d'exception
// Un choix illégal ou honteux (dopage, délit d'initié, fausses informations, ventes de données, pots-de-vin) laisse une trace.
// Chaque année, un risque proportionnel à cette trace pèse sur le joueur. Quand il tombe, la carrière en porte les conséquences,
// puis la trace s'efface. Sans nouvelle faute, elle s'efface aussi toute seule avec le temps.
// ============================================================
// Chaque chemin, avec le risque de départ, la hausse à chaque faute supplémentaire et ce qui arrive quand il tombe.
// fall(g, p, rep, n) applique la chute et renvoie le texte du bilan
const DARK = {
  dopage: { r: 0.1, grow: 0.06, fall(g, p, rep) {
    const FX = require("./fx");
    FX.applyFx(g, p, { repute: -26, bonheur: -12, pro: { rep: -18, net: -8 }, fire: true, flag: { suspendu: 3 } }, null);
    g.news(p, "🧪 " + p.name + " est contrôlé(e) positif(ve) et suspendu(e) plusieurs années.", "monde");
    return "🧪 Un contrôle antidopage ressort positif. Tu es suspendu(e), tes sponsors te lâchent et ton club rompt ton contrat.";
  } },
  scandale_star: { r: 0.09, grow: 0.05, fall(g, p, rep) {
    const loss = Math.round(Math.max(0, C.netWorth(p)) * 0.04);
    p.cash -= loss; rep.expenses += loss;
    if (p.job) p.job.perf = clamp(p.job.perf - 30, 0, 100);
    p.stats.repute = clamp(p.stats.repute - 22, 0, 100); p.stats.bonheur = clamp(p.stats.bonheur - 10, 0, 100);
    require("./pro").bump(p, { rep: -12 });
    g.news(p, "📸 Une vidéo de " + p.name + " fait le tour des réseaux.", "monde");
    return "📸 Une vidéo de ta soirée circule partout. Des contrats sont annulés, tu perds " + C.fmt(loss) + " et tu te fais discret(e) quelque temps.";
  } },
  delit_initie: { r: 0.09, grow: 0.06, fall(g, p, rep) {
    const FX = require("./fx"); const loss = Math.round(Math.max(0, C.netWorth(p)) * 0.12);
    p.cash -= loss; rep.expenses += loss;
    FX.applyFx(g, p, { prison: C.rint(g.rng, 2, 5), repute: -30, bonheur: -12, fire: true, pro: { rep: -20 } }, null);
    g.news(p, "💼 " + p.name + " est condamné(e) pour délit d'initié.", "monde");
    return "💼 Le gendarme de la bourse a retrouvé tes ordres passés la veille d'une annonce. Amende de " + C.fmt(loss) + ", prison et fin de carrière dans la finance.";
  } },
  fake_news: { r: 0.1, grow: 0.05, fall(g, p, rep) {
    const loss = Math.round(Math.max(0, C.netWorth(p)) * 0.03);
    p.cash -= loss; rep.expenses += loss;
    p.stats.repute = clamp(p.stats.repute - 20, 0, 100); require("./pro").bump(p, { rep: -15, net: -5 });
    g.news(p, "📰 " + p.name + " est condamné(e) pour diffusion de fausses informations.", "monde");
    return "📰 Un tribunal te condamne pour diffusion de fausses informations. Amende de " + C.fmt(loss) + " et une crédibilité en miettes.";
  } },
  donnees_vendues: { r: 0.09, grow: 0.05, fall(g, p, rep) {
    const loss = Math.round(Math.max(0, C.netWorth(p)) * 0.06);
    p.cash -= loss; rep.expenses += loss;
    p.stats.repute = clamp(p.stats.repute - 20, 0, 100); require("./pro").bump(p, { rep: -14 });
    g.news(p, "💻 " + p.name + " écope d'une amende record pour avoir vendu des données personnelles.", "monde");
    return "💻 Un lanceur d'alerte révèle la vente des données de tes utilisateurs. Amende de " + C.fmt(loss) + " et audition devant le parlement.";
  } },
  corruption_fed: { r: 0.11, grow: 0.06, fall(g, p, rep) {
    const FX = require("./fx");
    FX.applyFx(g, p, { prison: C.rint(g.rng, 1, 3), repute: -28, fire: true, unflag: ["spo_3", "spo_4"] }, null);
    g.news(p, "🏅 " + p.name + " est radié(e) du sport pour corruption.", "monde");
    return "🏅 Une enquête sur des votes achetés remonte jusqu'à toi. Tu es radié(e) des instances du sport et condamné(e).";
  } },
  match_truque: { r: 0.1, grow: 0.06, fall(g, p, rep) {
    const FX = require("./fx");
    FX.applyFx(g, p, { prison: C.rint(g.rng, 1, 3), repute: -32, bonheur: -10, fire: true }, null);
    g.news(p, "🎲 " + p.name + " est radié(e) à vie après un match truqué.", "monde");
    return "🎲 Une enquête sur des paris suspects remonte jusqu'à toi. Tu es radié(e) à vie et condamné(e).";
  } },
  armement_illegal: { r: 0.08, grow: 0.06, fall(g, p, rep) {
    const FX = require("./fx");
    FX.applyFx(g, p, { prison: C.rint(g.rng, 3, 7), repute: -32, fire: true }, null);
    g.news(p, "🎖️ " + p.name + " est condamné(e) pour trafic d'armes.", "monde");
    return "🎖️ Des livraisons d'armes qui n'auraient jamais dû partir sont retrouvées. Tribunal militaire, prison et radiation.";
  } },
  donnees_truquees: { r: 0.1, grow: 0.06, fall(g, p, rep) {
    p.stats.repute = clamp(p.stats.repute - 24, 0, 100); require("./pro").bump(p, { rep: -22, skill: -8 });
    if (p.job) p.job.perf = clamp(p.job.perf - 35, 0, 100);
    g.news(p, "🔬 Un article de " + p.name + " est rétracté pour données truquées.", "monde");
    return "🔬 Une équipe rivale refait tes expériences et conclut à des données arrangées. Tes articles sont rétractés et ton laboratoire te regarde autrement.";
  } },
  scandale_royal: { r: 0.09, grow: 0.05, fall(g, p, rep) {
    p.stats.repute = clamp(p.stats.repute - 16, 0, 100); p.stats.bonheur = clamp(p.stats.bonheur - 12, 0, 100);
    g.news(p, "👑 Un scandale éclabousse la famille de " + p.name + ".", "monde");
    return "👑 Un scandale de famille éclabousse la couronne. Les tabloïds s'en donnent à cœur joie et tes proches ne te le pardonnent pas.";
  } },
  fraude_culte: { r: 0.1, grow: 0.06, fall(g, p, rep) {
    const FX = require("./fx");
    FX.applyFx(g, p, { prison: C.rint(g.rng, 2, 5), repute: -28, bonheur: -10 }, null);
    g.news(p, "🙏 " + p.name + " est condamné(e) pour abus de confiance, les fidèles s'éparpillent.", "monde");
    return "🙏 Une enquête sur les dons de tes fidèles aboutit. Tu es condamné(e) pour abus de confiance et la communauté se disperse.";
  } },
};

// pose une trace, depuis un choix (fx run)
function trace(name, n) {
  return (p) => {
    p.mem = p.mem || {}; p.mem.dark = p.mem.dark || {};
    p.mem.dark[name] = (p.mem.dark[name] || 0) + (n || 1);
    p.flags[name] = 1;
    return 1;
  };
}

function darkYearly(g, p, rep) {
  if (!p.alive || !p.mem || !p.mem.dark) return;
  const rng = g.rng;
  Object.keys(p.mem.dark).forEach((name) => {
    const n = p.mem.dark[name]; const D = DARK[name];
    if (!D || n <= 0) { delete p.mem.dark[name]; return; }
    if (p.prison) return;
    const risk = clamp(D.r + D.grow * (n - 1) - (p.stats.intel - 50) / 600 - (p.pro ? p.pro.net / 900 : 0), 0.03, 0.6);
    if (rng() < risk) {
      const text = D.fall(g, p, rep, n);
      rep.lines.push(text);
      p.journal.push({ age: p.age, text: text.replace(/^[^\s]+\s/, ""), ic: text.split(" ")[0], tag: "justice" });
      delete p.mem.dark[name]; delete p.flags[name];
      return;
    }
    // sans nouvelle faute, la trace s'efface lentement
    if (rng() < 0.18) { p.mem.dark[name] = n - 1; if (p.mem.dark[name] <= 0) { delete p.mem.dark[name]; delete p.flags[name]; } }
  });
}

module.exports = { holdsTop, DARK, trace, darkYearly, OFFICES, ORDER, S, office, isPres, clout, gaugeFactor, take, leave, label, chanceMaire, chanceDepute, chanceMinistre, chancePresidence, chanceReelection, yearly, bump, startAffaire, clearAffaire, world, tellAll, trial };
