"use strict";
// ============================================================
// RICHISSIME DESTINY — Les carrières qui changent le monde
// Quelques voies mènent à des sommets très rares. Tout en haut, on peut prendre une décision qui touche toute la table,
// déclarer la guerre, lancer un plan de relance, faire tomber une banque, révéler un scandale, organiser les Jeux.
// Le poids de chaque décision est dosé, de très rare et énorme (guerre, coup d'État, krach) à petit et plus fréquent (scoop, loi).
// Les échelons s'obtiennent un à un, comme les autres grands parcours, et chaque pouvoir demande un échelon précis.
// ============================================================
const C = require("./core");

const rint = C.rint;
const fmt = C.fmt;

// ---------- l'état du monde, partagé par toute la table ----------
function W(g) {
  g.world = g.world || { war: null, pending: {}, jeux: 0, lastWar: -99, lastKrach: -99 };
  return g.world;
}
const alive = (g) => g.alivePlayers();
const others = (g, p) => alive(g).filter((q) => q !== p);
function tell(q, text, ic) {
  (q.yearLog = q.yearLog || []).push(text);
  q.journal.push({ age: q.age, text: text.replace(/^[^\s]+\s/, ""), ic: ic || "🌍", tag: "monde" });
}
const presidentOf = (g) => alive(g).find((q) => q.flags && q.flags.president) || null;

// prélèvement qui peut aller jusqu'à la dette, pour ne jamais bloquer le jeu
function levy(q, amount) {
  const a = Math.max(0, Math.round(amount));
  const fromCash = Math.min(Math.max(0, q.cash), a);
  q.cash -= fromCash;
  if (a > fromCash) q.debt = (q.debt || 0) + (a - fromCash);
  return a;
}

// ---------- ce que provoque chaque décision ----------
const EFFECTS = {
  // l'armée
  arm_op(g, p) {
    const w = W(g);
    w.pending.market = (w.pending.market || 0) - 0.02;
    const gain = rint(g.rng, 25000, 90000);
    p.cash += gain; p.stats.repute = C.clamp(p.stats.repute + 5, 0, 100);
    g.news(p, "🪖 " + p.name + " dirige une opération militaire à l'étranger. Les marchés frémissent.", "monde");
    tell(p, "🪖 Ton opération extérieure t'a rapporté une prime de " + fmt(gain) + " et du prestige.", "🪖");
  },
  arm_guerre(g, p) {
    const w = W(g);
    if (w.war) return;
    const left = rint(g.rng, 2, 4);
    w.war = { by: p.seat, byName: p.name, left, start: g.round };
    w.lastWar = g.round;
    w.pending.market = Math.min(w.pending.market || 0, -0.12);
    g.news(null, "⚔️ GUERRE. " + p.name + " déclare la guerre. Les bourses chutent, les matières premières s'envolent, tout le monde est concerné pour " + left + " ans environ.", "monde");
    alive(g).forEach((q) => tell(q, q === p ? "⚔️ Tu as déclaré la guerre. Pour " + left + " ans environ, le monde entier te regarde." : "⚔️ " + p.name + " a déclaré la guerre. Les marchés chutent, les prix montent, et le moral baisse pour tout le monde.", "⚔️"));
  },
  arm_paix(g, p) {
    const w = W(g);
    if (!w.war) return;
    w.war = null;
    p.stats.repute = C.clamp(p.stats.repute + 12, 0, 100);
    w.pending.market = (w.pending.market || 0) + 0.06;
    g.news(null, "🕊️ CESSEZ-LE-FEU. " + p.name + " impose la paix. Les marchés respirent.", "monde");
    alive(g).forEach((q) => { q.stats.bonheur = C.clamp(q.stats.bonheur + 4, 0, 100); tell(q, "🕊️ " + p.name + " a imposé la paix. Le monde respire enfin.", "🕊️"); });
  },
  arm_coup(g, p) {
    const pres = presidentOf(g);
    const w = W(g);
    if (pres && pres !== p) {
      ["president", "pol_4", "pol_3"].forEach((f) => { delete pres.flags[f]; });
      pres.stats.repute = C.clamp(pres.stats.repute - 25, 0, 100); pres.stats.bonheur = C.clamp(pres.stats.bonheur - 15, 0, 100);
      tell(pres, "🪖 " + p.name + " a pris le pouvoir par la force. Tu perds ta fonction et ton prestige.", "🪖");
    }
    p.flags.president = 1; p.flags.pol_4 = 1; p.flags.pol_3 = 1; p.flags.pol_2 = 1; p.flags.pol_1 = 1;
    p.stats.repute = C.clamp(p.stats.repute - 6, 0, 100);
    w.pending.market = (w.pending.market || 0) - 0.08;
    g.news(null, "🪖 COUP D'ÉTAT. " + p.name + " prend le pouvoir à la tête de l'armée.", "monde");
    others(g, p).forEach((q) => tell(q, "🪖 " + p.name + " a pris le pouvoir par un coup d'État. Les marchés se crispent.", "🪖"));
  },
  // la politique
  pol_loi(g, p) {
    const rich = others(g, p).filter((q) => C.netWorth(q) > 1500000);
    let tot = 0;
    rich.forEach((q) => { const t = levy(q, C.netWorth(q) * 0.012); tot += t; tell(q, "🏛️ Une loi votée par " + p.name + " crée une contribution sur les grandes fortunes, " + fmt(t) + " en moins.", "🏛️"); });
    p.stats.repute = C.clamp(p.stats.repute + 3, 0, 100);
    if (rich.length) g.news(null, "🏛️ " + p.name + " fait voter une contribution sur les grandes fortunes.", "monde");
    else g.news(p, "🏛️ " + p.name + " fait voter une loi, mais plus personne n'est assez riche pour payer.", "monde");
  },
  pol_relance(g, p) {
    const w = W(g);
    w.pending.market = (w.pending.market || 0) + 0.06;
    alive(g).forEach((q) => {
      const gain = rint(g.rng, 3000, 25000);
      q.cash += gain; q.stats.bonheur = C.clamp(q.stats.bonheur + 2, 0, 100);
      tell(q, "🏛️ Le plan de relance de " + p.name + " vous apporte " + fmt(gain) + " cette année.", "🏛️");
    });
    p.stats.repute = C.clamp(p.stats.repute + 6, 0, 100);
    g.news(null, "🏛️ " + p.name + " lance un grand plan de relance. Chacun touche une aide et les marchés se redressent.", "monde");
  },
  pol_impot(g, p) {
    let tot = 0;
    others(g, p).filter((q) => C.netWorth(q) > 500000).forEach((q) => { const t = levy(q, C.netWorth(q) * 0.03); tot += t; tell(q, "🏛️ L'impôt exceptionnel décidé par " + p.name + " te coûte " + fmt(t) + ".", "🏛️"); });
    const caisse = Math.round(tot * 0.2);
    p.cash += caisse; p.stats.repute = C.clamp(p.stats.repute - 8, 0, 100);
    g.news(null, "🏛️ " + p.name + " décrète un impôt exceptionnel sur les grandes fortunes. La colère gronde dans les beaux quartiers.", "monde");
    tell(p, "🏛️ L'impôt exceptionnel a rempli les caisses, et ta part de gestion s'élève à " + fmt(caisse) + ".", "🏛️");
  },
  pol_grace(g, p) {
    const jailed = alive(g).filter((q) => q.prison);
    jailed.forEach((q) => { q.prison = 0; tell(q, "🕊️ " + p.name + " a signé une grâce présidentielle. Tu sors de prison.", "🕊️"); });
    p.stats.repute = C.clamp(p.stats.repute + (jailed.length ? -2 : 3), 0, 100);
    g.news(null, jailed.length ? "🕊️ " + p.name + " signe une grâce présidentielle. Les prisonniers sont libérés." : "🕊️ " + p.name + " signe une grâce, mais plus personne ne manque à l'appel.", "monde");
  },
  // la banque
  ban_taux(g, p) {
    const w = W(g), e = (g.eco = g.eco || { zero: 0, recession: 0 });
    e.zero = Math.max(e.zero || 0, 2);
    w.pending.market = (w.pending.market || 0) + 0.07;
    p.stats.repute = C.clamp(p.stats.repute + 2, 0, 100);
    g.news(null, "🏦 " + p.name + " ramène les taux à zéro. L'épargne dort, la bourse s'enflamme.", "monde");
    alive(g).forEach((q) => tell(q, "🏦 " + p.name + " a ramené les taux à zéro. Le livret ne rapporte plus rien, les marchés montent.", "🏦"));
  },
  ban_krach(g, p) {
    const w = W(g), e = (g.eco = g.eco || { zero: 0, recession: 0 });
    const net = Math.max(0, C.netWorth(p));
    const gain = Math.min(3000000, Math.round(net * 0.18 + rint(g.rng, 80000, 400000)));
    p.cash += gain; p.stats.repute = C.clamp(p.stats.repute - 14, 0, 100);
    w.pending.crash = true; w.lastKrach = g.round; e.recession = Math.max(e.recession || 0, 1 + Math.floor(g.rng() * 2));
    g.news(null, "💥 " + p.name + " laisse tomber une grande banque. Les places financières s'effondrent.", "monde");
    others(g, p).forEach((q) => tell(q, "💥 La chute d'une grande banque, laissée tomber par " + p.name + ", va faire plonger les marchés l'an prochain.", "💥"));
    tell(p, "💥 En pariant contre la banque que tu laissais tomber, tu as empoché " + fmt(gain) + ".", "💥");
  },
  ban_renflouer(g, p) {
    const w = W(g), e = (g.eco = g.eco || { zero: 0, recession: 0 });
    e.recession = 0;
    w.pending.market = (w.pending.market || 0) + 0.05;
    p.stats.repute = C.clamp(p.stats.repute + 5, 0, 100);
    g.news(null, "🏦 " + p.name + " renfloue le système financier. La récession s'arrête net.", "monde");
    alive(g).forEach((q) => { if (q.debt > 0) { const d = Math.round(q.debt * 0.04); q.debt -= d; tell(q, "🏦 Le renflouement de " + p.name + " allège tes dettes de " + fmt(d) + ".", "🏦"); } });
  },
  // les médias
  med_scoop(g, p) {
    const cands = others(g, p).filter((q) => q.record > 0 || q.stats.repute >= 60 || C.netWorth(q) > 800000);
    const q = cands.length ? cands[Math.floor(g.rng() * cands.length)] : null;
    p.stats.repute = C.clamp(p.stats.repute + 5, 0, 100);
    p.cash += rint(g.rng, 8000, 40000);
    if (!q) { g.news(p, "📰 " + p.name + " publie une enquête qui fait du bruit, sans cible précise.", "monde"); return; }
    const fine = levy(q, Math.min(Math.max(0, q.cash), 25000 + C.netWorth(q) * 0.01));
    q.stats.repute = C.clamp(q.stats.repute - 12, 0, 100);
    tell(q, "📰 Une enquête de " + p.name + " révèle tes zones d'ombre. Ta réputation en prend un coup et tu perds " + fmt(fine) + " en démarches.", "📰");
    g.news(q, "📰 " + p.name + " publie une enquête explosive sur " + q.name + ".", "monde");
  },
  med_campagne(g, p) {
    const w = W(g);
    const qs = others(g, p);
    const q = qs.length ? qs[Math.floor(g.rng() * qs.length)] : null;
    const up = g.rng() < 0.5;
    if (q) {
      q.stats.repute = C.clamp(q.stats.repute + (up ? 25 : -25), 0, 100);
      if (up) q.cash += rint(g.rng, 20000, 90000);
      tell(q, up ? "📺 La chaîne de " + p.name + " fait de toi une star du moment. Réputation et contrats suivent." : "📺 La chaîne de " + p.name + " te traîne dans la boue toute l'année. Ta réputation s'effondre.", "📺");
      g.news(q, up ? "📺 " + p.name + " fait de " + q.name + " la coqueluche du pays." : "📺 " + p.name + " lance une campagne virulente contre " + q.name + ".", "monde");
    }
    w.pending.market = (w.pending.market || 0) + (up ? 0.03 : -0.03);
    p.stats.repute = C.clamp(p.stats.repute + 4, 0, 100); p.cash += rint(g.rng, 150000, 600000);
  },
  // le numérique
  tec_ia(g, p) {
    const w = W(g);
    w.pending.market = (w.pending.market || 0) + 0.08;
    alive(g).forEach((q) => {
      q.stats.intel = C.clamp(q.stats.intel + 1, 0, 100);
      if (q.job && q.job.track === "tech") { q.job.salary = Math.round(q.job.salary * 1.05); }
      tell(q, "🤖 L'intelligence artificielle lancée par " + p.name + " change tout. Les marchés s'emballent et tout le monde apprend vite.", "🤖");
    });
    const gain = rint(g.rng, 300000, 1500000); p.cash += gain; p.stats.repute = C.clamp(p.stats.repute + 6, 0, 100);
    g.news(null, "🤖 " + p.name + " lance une intelligence artificielle mondiale. La bourse s'enflamme.", "monde");
  },
  tec_fuite(g, p) {
    let tot = 0;
    others(g, p).forEach((q) => {
      const t = levy(q, Math.max(0, q.cash) * (0.02 + g.rng() * 0.03)); tot += t;
      tell(q, "💻 Une cyberattaque mondiale vide une partie de ton compte, " + fmt(t) + " envolés.", "💻");
    });
    const gain = Math.round(tot * 0.7) + rint(g.rng, 20000, 90000);
    p.cash += gain; p.stats.repute = C.clamp(p.stats.repute - 6, 0, 100); require("./pro").bump(p, { heat: 10 });
    g.news(null, "💻 Une cyberattaque mondiale touche toutes les banques. Personne ne sait encore qui est derrière.", "monde");
    tell(p, "💻 Ta cyberattaque t'a rapporté " + fmt(gain) + ", et il faut maintenant que personne ne remonte jusqu'à toi.", "💻");
  },
  // le sport
  spo_jeux(g, p) {
    const w = W(g);
    w.jeux = 2;
    w.pending.market = (w.pending.market || 0) + 0.03;
    alive(g).forEach((q) => { q.stats.bonheur = C.clamp(q.stats.bonheur + 4, 0, 100); tell(q, "🏟️ Grâce à " + p.name + ", tu vis des Jeux Olympiques près de chez toi. Toute la ville est en fête.", "🏟️"); });
    const gain = rint(g.rng, 500000, 2000000); p.cash += gain; p.stats.repute = C.clamp(p.stats.repute + 8, 0, 100);
    g.news(null, "🏟️ " + p.name + " obtient l'organisation des Jeux Olympiques. Les clubs et les collections prennent de la valeur.", "monde");
  },
  // la science
  sci_monde(g, p) {
    alive(g).forEach((q) => { q.stats.sante = C.clamp(q.stats.sante + 6, 0, 100); q.stats.bonheur = C.clamp(q.stats.bonheur + 3, 0, 100); tell(q, "🔬 La découverte de " + p.name + " sauve des vies. Ta santé s'en ressent.", "🔬"); });
    const w = W(g); w.pending.market = (w.pending.market || 0) + 0.03;
    const gain = rint(g.rng, 1000000, 3000000); p.cash += gain; p.stats.repute = C.clamp(p.stats.repute + 10, 0, 100);
    g.news(null, "🔬 " + p.name + " annonce une découverte qui change le monde. La santé de tous s'améliore.", "monde");
  },
};

// ---------- les effets chaque année ----------
// L'économie du monde, appelée au début de chaque année
function economy(g) {
  const w = W(g);
  const pend = w.pending || {};
  if (pend.market) g.market = (g.market || 0) + pend.market;
  if (pend.crash) {
    g.bigCrash = true; g.market = -(0.38 + g.rng() * 0.2);
    g.news(null, "💥 GRAND KRACH. Les places financières s'effondrent à cause de la chute d'une banque.", "eco");
  }
  w.pending = {};
  if (w.war) { g.market = Math.min(g.market || 0, w.war.start === g.round ? -0.12 : -0.04); }
  if (w.jeux > 0) { g.market = (g.market || 0) + 0.015; }
}

// Les effets sur chaque joueur, appelés une fois par an et par joueur
function playerYear(g, p, rep) {
  const w = W(g);
  if (!p.alive) return;
  if (w.war) {
    p.stats.bonheur = C.clamp(p.stats.bonheur - 3, 0, 100);
    const soldier = p.job && ["militaire", "mercenaire_pro", "ordre"].includes(p.job.track);
    if (soldier && p.job) { const bonus = Math.round(p.job.salary * 0.15); p.cash += bonus; rep.income += bonus; rep.lines.push("🪖 La guerre te vaut une prime de " + fmt(bonus) + "."); }
    if (p.age >= 18 && p.age <= 40 && !p.prison && (soldier ? g.rng() < 0.16 : g.rng() < 0.05)) {
      p.stats.sante = C.clamp(p.stats.sante - 12, 0, 100); p.stats.bonheur = C.clamp(p.stats.bonheur - 5, 0, 100);
      rep.lines.push("⚔️ Mobilisé(e) cette année, tu reviens marqué(e) dans ta chair et dans ta tête.");
      if (soldier && g.rng() < 0.08) { p.dying = { cause: "tombé(e) au front", final: false }; g.news(p, "🪖 " + p.name + " tombe au front.", "monde"); }
    }
    if (p.cash > 20000) { const t = Math.round(p.cash * 0.012); p.cash -= t; rep.expenses += t; rep.lines.push("⚔️ L'effort de guerre te coûte " + fmt(t) + " cette année."); }
  }
  if (w.jeux > 0) {
    p.assets.forEach((a) => { if (["club", "collection"].includes(a.cat) || ["art"].includes(a.kind)) a.value = Math.round(a.value * 1.03); });
  }
}

// À la fin de chaque année, une fois tous les joueurs traités
function endYear(g) {
  const w = W(g);
  if (w.jeux > 0) w.jeux--;
  if (!w.war) return;
  w.war.left--;
  if (w.war.left > 0) return;
  const by = g.players[w.war.by];
  w.war = null;
  g.news(null, "🕊️ La guerre se termine, faute de combattants.", "monde");
  alive(g).forEach((q) => tell(q, "🕊️ La guerre est finie. Le monde panse ses plaies.", "🕊️"));
  if (by && by.alive) {
    const win = g.rng() < 0.55;
    if (win) {
      by.stats.repute = C.clamp(by.stats.repute + 18, 0, 100);
      const gain = rint(g.rng, 400000, 1800000); by.cash += gain;
      tell(by, "🏆 Tu sors vainqueur de la guerre. Les honneurs et " + fmt(gain) + " de contrats de reconstruction t'attendent.", "🏆");
      g.news(by, "🏆 " + by.name + " est célébré(e) comme le vainqueur de la guerre.", "monde");
    } else {
      by.stats.repute = C.clamp(by.stats.repute - 25, 0, 100); by.stats.bonheur = C.clamp(by.stats.bonheur - 10, 0, 100);
      if (g.rng() < 0.4 && !by.prison) {
        require("./fx").applyFx(g, by, { prison: rint(g.rng, 3, 8) }, null);
        tell(by, "⚖️ Tu es jugé(e) pour la défaite et condamné(e) à la prison.", "⚖️");
      } else tell(by, "📉 La guerre est perdue. Ta réputation s'effondre.", "📉");
      g.news(by, "📉 " + by.name + " est tenu(e) pour responsable de la défaite.", "monde");
    }
  }
}

// ---------- les échelons et les pouvoirs ----------
const S = (id, l, ic, d, req, set, ages, win, flat, ok, nul, ko, fit, fxWin, fxKo, extra) => Object.assign({ id, l, ic, d, req, set, ages, win, flat, ok, nul, ko, fit, fxWin, fxKo, cool: 4 }, extra || {});
const sc = (k, lo, hi) => (p) => { const v = k in p.stats ? p.stats[k] : p.traits[k]; return v >= hi ? 2.2 : v >= lo ? 1.1 : 0.3; };
const two = (a, b) => (p) => sc(a[0], a[1], a[2])(p) * 0.7 + sc(b[0], b[1], b[2])(p) * 0.5;

const LADDERS = [
  {
    id: "arm", voie: "armee", order: ["arm_1", "arm_2", "arm_3", "arm_4", "arm_5"],
    income: [[12000, 22000], [26000, 45000], [55000, 95000], [100000, 180000], [180000, 320000]],
    label: ["Engagé volontaire", "Sous-officier", "Officier supérieur", "Général", "Chef d'état-major"], line: "🎖️ Ta carrière militaire t'a rapporté ",
    steps: [
      S("arm_engager", "T'engager dans l'armée", "🪖", "Un centre de recrutement, un uniforme et une discipline de fer. Tout commence par le rang.", null, "arm_1", [17, 45], 0.6, 0.3,
        "Tu signes ton engagement. Le premier mois, tu apprends à plier un lit et à obéir sans discuter.", "Le dossier traîne dans un bureau. On te rappellera.", "La visite médicale écarte ta candidature cette année.", two(["sport", 50, 65], ["courage", 45, 60]), { courage: 2, sport: 2 }, { bonheur: -2 }, { w: 1.2 }),
      S("arm_sousoff", "Passer sous-officier", "🎖️", "Des examens, des manœuvres de nuit et une équipe à diriger. Les galons arrivent à qui tient la distance.", "arm_1", "arm_2", [19, 50], 0.5, 0.35,
        "Tu portes tes premiers galons. Dix hommes et femmes te suivent sans discuter, ou presque.", "Le classement te laisse au pied du podium. La session prochaine sera la bonne.", "Une erreur pendant un exercice te coûte la promotion cette année.", two(["courage", 50, 65], ["intel", 45, 60]), { courage: 2, repute: 2 }, { repute: -3 }),
      S("arm_officier", "Entrer à l'école de guerre", "🏫", "Deux ans de stratégie, de cartes et de dîners de gala. On y forme ceux qui commandent.", "arm_2", "arm_3", [24, 55], 0.38, 0.4,
        "Tu sors major de ta promotion. Tu commandes désormais un régiment entier.", "Tu es classé honorablement, mais pas assez pour monter tout de suite.", "Tu te blesses gravement pendant un stage, la promotion saute.", two(["intel", 52, 66], ["courage", 50, 62]), { intel: 2, repute: 4, argent: 4000 }, { sante: -6 }),
      S("arm_general", "Obtenir tes étoiles de général", "⭐", "Le conseil de défense examine ton parcours. Il choisit un seul nom pour chaque place.", "arm_3", "arm_4", [38, 70], 0.26, 0.5,
        "Tu portes tes étoiles. Les ministres te serrent la main, et les soldats se figent à ton passage.", "Un autre officier est choisi. Tes chances restent entières pour la prochaine fois.", "Une affaire de marchés truqués éclabousse ton état-major. Tu perds du crédit.", two(["intel", 55, 68], ["charme", 50, 62]), { repute: 8, bonheur: 5 }, { repute: -8 }, { cool: 5 }),
      S("arm_etatmajor", "Prendre la tête de l'état-major", "🏛️", "Le plus haut poste de l'armée. Un seul nom, un seul bureau, et le sort de milliers de personnes entre tes mains.", "arm_4", "arm_5", [45, 75], 0.2, 0.55,
        "Tu deviens chef d'état-major. Tout le pays attend désormais tes ordres.", "Le gouvernement hésite. Il te demande de patienter encore un an.", "Un rival te grille auprès du président. Tu restes général.", two(["intel", 58, 70], ["charme", 52, 64]), { repute: 10, bonheur: 6 }, { repute: -5 }, { cool: 6 }),
    ],
    powers: [
      { id: "arm_op", at: "arm_3", l: "Mener une opération extérieure", ic: "🪖", d: "Un déploiement rapide, un objectif précis et un monde qui regarde. Bien menée, elle rapporte du prestige et une prime. Mal menée, elle fait des vagues.", win: 0.6, flat: 0.15, cool: 4, w: 4,
        ok: "L'opération est un succès net. Les marchés frémissent, les caméras te suivent et ta prime tombe.", nul: "L'opération s'enlise sans éclat. Rien de grave, rien de glorieux.", ko: "Des civils sont touchés. L'opinion s'indigne et tu perds du crédit.", fxKo: { repute: -10 } },
      { id: "arm_guerre", at: "arm_4", l: "Déclarer la guerre", ic: "⚔️", d: "Les ordres sont prêts, les troupes aussi. Si tu appuies, tout le monde le sentira, les marchés, les prix, le moral de chacun.", win: 0.8, flat: 0.0, cool: 12, w: 2, noWar: true,
        ok: "La guerre est déclarée. Les bourses plongent, les matières premières s'envolent et le monde entier retient son souffle.", nul: "", ko: "Le parlement refuse d'aller plus loin. Ton projet est enterré et tu perds du crédit.", fxKo: { repute: -8 } },
      { id: "arm_paix", at: "arm_4", l: "Imposer un cessez-le-feu", ic: "🕊️", d: "Une guerre est en cours. Tu peux peser pour y mettre fin, au risque de te faire des ennemis dans ton propre camp.", win: 0.7, flat: 0.1, cool: 3, w: 6, needWar: true,
        ok: "Le cessez-le-feu est signé. Les marchés respirent et ton nom circule comme celui du pacificateur.", nul: "Les négociations traînent. La guerre continue pour l'instant.", ko: "Tes pairs te taxent de faiblesse. Tu perds de l'influence.", fxKo: { repute: -5 } },
      { id: "arm_coup", at: "arm_5", l: "Renverser le gouvernement", ic: "🪖", d: "Une nuit, quelques régiments, et un pays qui s'endort sous un autre pouvoir. Si le coup échoue, c'est la prison pour de longues années.", win: 0.35, flat: 0.0, cool: 15, w: 1.5,
        ok: "Au petit matin, le palais est à toi. Tu es aux commandes du pays et personne n'ose te contredire.", nul: "", ko: "Le coup échoue. Tu es arrêté(e) à l'aube et jugé(e) pour haute trahison.", fxKo: { prison: 10, repute: -30, unflag: ["arm_5", "arm_4"] } },
    ],
  },
  {
    id: "ban", voie: "affaires", order: ["ban_1", "ban_2", "ban_3", "ban_4", "ban_5"],
    income: [[25000, 50000], [70000, 140000], [180000, 380000], [400000, 900000], [900000, 2200000]],
    label: ["Trader junior", "Gérant de salle de marché", "Banquier d'affaires", "Directeur d'une grande banque", "Gouverneur de la banque centrale"], line: "🏦 Ta carrière dans la banque t'a rapporté ",
    steps: [
      S("ban_entrer", "Entrer dans une salle de marché", "📈", "Des écrans partout, des cris, et des positions qui se jouent à la seconde. On y entre jeune et on y use ses nerfs.", null, "ban_1", [21, 50], 0.5, 0.35,
        "Tu décroches ta place devant les écrans. Dès le premier mois, tu apprends à ne plus regarder ton compte.", "Les recruteurs préfèrent un profil plus aguerri. Tu retentes plus tard.", "Un test de calcul mental te laisse sur le carreau.", two(["intel", 55, 68], ["courage", 48, 60]), { intel: 2, argent: 8000 }, { bonheur: -2 }, { w: 1 }),
      S("ban_salle", "Diriger une salle de marché", "🖥️", "Vingt traders sous tes ordres, des positions à la minute et un patron qui ne pardonne pas.", "ban_1", "ban_2", [25, 60], 0.4, 0.4,
        "Tes équipes gagnent trois trimestres de suite. On te confie toute la salle.", "Le trimestre est moyen. La direction te garde en observation.", "Une grosse perte te coûte la place cette année.", two(["intel", 57, 70], ["courage", 50, 62]), { repute: 3, argent: 20000 }, { argent: -15000, repute: -4 }),
      S("ban_affaires", "Devenir banquier d'affaires", "💼", "Fusions, rachats, introductions en bourse. Les dossiers pèsent des centaines de millions.", "ban_2", "ban_3", [28, 65], 0.3, 0.45,
        "Ton premier grand rachat est un triomphe. Les clients te réclament et les journaux t'invitent.", "Le dossier se négocie encore. Tu gardes patience.", "Un concurrent te souffle le contrat le plus important de l'année.", two(["intel", 58, 70], ["charme", 52, 64]), { repute: 4, argent: 60000 }, { repute: -4 }),
      S("ban_directeur", "Diriger une grande banque", "🏦", "Le conseil d'administration doit voter ta nomination. Des milliers de salariés, des milliards à gérer.", "ban_3", "ban_4", [35, 70], 0.22, 0.5,
        "Tu prends la tête de la banque. Les ministres te rappellent à la première heure.", "Le conseil préfère un autre candidat cette année. Tu restes dans la course.", "Un scandale de frais éclabousse ta candidature.", two(["intel", 60, 72], ["charme", 55, 66]), { repute: 6, argent: 150000 }, { repute: -8 }, { cool: 5 }),
      S("ban_gouverneur", "Devenir gouverneur de la banque centrale", "🏛️", "La banque des banques. Un mot de toi et les taux bougent, les bourses tremblent et les épargnants s'inquiètent.", "ban_4", "ban_5", [45, 75], 0.15, 0.6,
        "Tu es nommé(e) gouverneur. Désormais, tout le monde attend ton premier discours.", "Le gouvernement hésite encore sur ton nom. Il faudra patienter.", "Un rival te coiffe au poteau. Il faudra retenter plus tard.", two(["intel", 62, 74], ["charme", 55, 66]), { repute: 8, bonheur: 6 }, { repute: -4 }, { cool: 6 }),
    ],
    powers: [
      { id: "ban_taux", at: "ban_4", l: "Ramener les taux à zéro", ic: "🏦", d: "Le crédit devient gratuit, les marchés grimpent, mais l'épargne ne rapporte plus rien. Tout le monde le sent.", win: 0.7, flat: 0.15, cool: 6, w: 3,
        ok: "Les taux tombent à zéro. La bourse grimpe, les épargnants grincent des dents.", nul: "Le comité ne suit pas. Les taux restent où ils sont.", ko: "Les marchés doutent de ta décision. Tu perds du crédit.", fxKo: { repute: -5 } },
      { id: "ban_renflouer", at: "ban_5", l: "Renflouer le système financier", ic: "🛟", d: "Un plan de sauvetage pour mettre fin à la récession et alléger les dettes. Les marchés adorent, l'opinion un peu moins.", win: 0.65, flat: 0.2, cool: 6, w: 3,
        ok: "Le plan de sauvetage rassure tout le monde. La récession s'arrête et les dettes s'allègent un peu.", nul: "Le plan est discuté pendant des mois sans être voté.", ko: "On t'accuse de sauver les banques avec l'argent de tous. Tu perds du crédit.", fxKo: { repute: -6 } },
      { id: "ban_krach", at: "ban_5", l: "Laisser tomber une grande banque", ic: "💥", d: "Tu peux refuser d'intervenir et parier contre elle. Si tout se passe comme prévu, le marché s'effondre et tu t'enrichis. Si on te démasque, c'est la prison.", win: 0.45, flat: 0.0, cool: 15, w: 1.5, noKrach: true, tag: "louche",
        ok: "La banque tombe. Les bourses s'effondrent, pendant que ton portefeuille engrange les bénéfices.", nul: "", ko: "Un enquêteur remonte jusqu'à tes paris. Tu es condamné(e) pour délit d'initié.", fxKo: { prison: 6, repute: -30, unflag: ["ban_5"] } },
    ],
  },
  {
    id: "med", voie: "savoir", order: ["med_1", "med_2", "med_3", "med_4", "med_5"],
    income: [[10000, 25000], [30000, 65000], [80000, 170000], [200000, 500000], [500000, 1500000]],
    label: ["Pigiste", "Journaliste reconnu", "Rédacteur en chef", "Directeur d'une grande chaîne", "Magnat des médias"], line: "📰 Ta carrière dans les médias t'a rapporté ",
    steps: [
      S("med_pige", "Écrire tes premiers papiers", "✍️", "Un petit journal, des piges mal payées et un carnet toujours dans la poche.", null, "med_1", [18, 55], 0.55, 0.3,
        "Ton premier article est publié. Ton nom apparaît en petit, mais il apparaît.", "Le rédacteur en chef coupe ton papier au dernier moment.", "Un article trop vite écrit te vaut une rectification.", two(["intel", 48, 60], ["creatif", 48, 60]), { creatif: 2, intel: 1 }, { repute: -2 }, { w: 1 }),
      S("med_enquete", "Mener une grande enquête", "🕵️", "Des mois de travail, des sources prudentes et un sujet que personne n'ose toucher.", "med_1", "med_2", [22, 65], 0.4, 0.4,
        "Ton enquête fait la une. On te cite, on te contacte et on te propose un poste.", "L'enquête avance, mais manque de preuves solides pour être publiée.", "Un avocat menace ton journal. L'enquête est enterrée.", two(["intel", 52, 65], ["courage", 48, 60]), { repute: 6, intel: 2 }, { repute: -4 }),
      S("med_chef", "Devenir rédacteur en chef", "📰", "Une équipe, un journal et un bouclage chaque soir. Les décisions finissent sur ton bureau.", "med_2", "med_3", [28, 68], 0.3, 0.45,
        "Tu diriges le journal. Chaque matin, ce que tu décides se lit dans tout le pays.", "Le poste va à un autre candidat, plus ancien que toi.", "Une erreur publiée te coûte ta crédibilité cette année.", two(["intel", 55, 68], ["sociable", 50, 62]), { repute: 4, argent: 15000 }, { repute: -5 }),
      S("med_chaine", "Prendre la tête d'une grande chaîne", "📺", "Des audiences à la minute, des annonceurs exigeants et des millions de téléspectateurs.", "med_3", "med_4", [35, 70], 0.22, 0.5,
        "Tu diriges la chaîne. Chaque soir, tu décides de ce que le pays regarde.", "Le conseil hésite à te confier les rênes. Il faudra patienter.", "Une audience en berne te coûte le poste.", two(["charme", 55, 66], ["intel", 55, 66]), { repute: 6, argent: 60000 }, { repute: -5 }, { cool: 5 }),
      S("med_magnat", "Bâtir un empire de médias", "👑", "Chaînes, journaux, plateformes. Tu rachètes les uns, tu fusionnes les autres, et tu façonnes l'opinion.", "med_4", "med_5", [42, 80], 0.15, 0.6,
        "Tu règnes sur un empire de médias. Les politiques te rappellent avant même de rappeler leurs familles.", "Les autorités bloquent ton rachat. Tu devras patienter.", "Ton dernier rachat tourne mal. Les actionnaires t'en veulent.", two(["charme", 58, 70], ["intel", 58, 70]), { repute: 8, bonheur: 6 }, { repute: -6 }, { cool: 6 }),
    ],
    powers: [
      { id: "med_scoop", at: "med_2", l: "Publier une enquête explosive", ic: "📰", d: "Tu tiens quelque chose sur un puissant. En le publiant, tu fais du bruit, tu te fais une réputation et tu t'attires aussi des ennemis.", win: 0.6, flat: 0.2, cool: 4, w: 5,
        ok: "L'enquête fait la une dans tout le pays. Quelqu'un en paie le prix, et ton nom monte.", nul: "On t'écoute poliment, mais la presse suit à peine.", ko: "L'enquête est contestée. On t'accuse d'avoir été manipulé(e).", fxKo: { repute: -8 } },
      { id: "med_campagne", at: "med_5", l: "Lancer une campagne d'opinion", ic: "📺", d: "Avec tes chaînes et tes journaux, tu peux faire d'un inconnu une star ou détruire une réputation. L'effet se fait sentir sur toute la table.", win: 0.75, flat: 0.1, cool: 6, w: 3,
        ok: "Ta campagne change l'opinion en quelques semaines. Quelqu'un en sort grandi ou brisé, et ton empire prospère.", nul: "L'opinion reste de marbre cette fois.", ko: "Ta campagne est dénoncée comme une manipulation. Tu perds du crédit.", fxKo: { repute: -8 } },
    ],
  },
  {
    id: "tec", voie: "numerique", order: ["tec_1", "tec_2", "tec_3", "tec_4", "tec_5"],
    income: [[22000, 45000], [55000, 100000], [120000, 240000], [300000, 900000], [1000000, 3000000]],
    label: ["Développeur", "Développeur principal", "Directeur technique", "Fondateur d'une licorne", "Maître d'un géant du numérique"], line: "💻 Ta carrière dans le numérique t'a rapporté ",
    steps: [
      S("tec_dev", "Entrer dans une équipe de développeurs", "⌨️", "Un open space, des écrans à n'en plus finir et du café à toute heure. Le code ne dort jamais.", null, "tec_1", [18, 50], 0.55, 0.3,
        "Ton premier programme tourne en production. Tout le service t'applaudit en silence.", "Ton dossier est retenu, mais le poste est gelé pour l'instant.", "Un test technique te met en difficulté.", two(["intel", 52, 65], ["creatif", 45, 58]), { intel: 2 }, { bonheur: -2 }, { w: 1 }),
      S("tec_lead", "Devenir développeur principal", "🧑‍💻", "Tu relis tous les codes, tu formes les nouveaux et tu décides de l'architecture.", "tec_1", "tec_2", [22, 55], 0.4, 0.4,
        "Tu prends la tête de l'équipe technique. Les autres te posent toutes leurs questions.", "Un autre développeur est promu avant toi.", "Un bogue majeur tombe sur ton projet. Il faudra se faire oublier.", two(["intel", 55, 68], ["creatif", 48, 60]), { intel: 2, repute: 3, argent: 20000 }, { repute: -4 }),
      S("tec_cto", "Devenir directeur technique", "🧠", "Tu diriges toute la technique d'une entreprise en croissance. Tu dors peu et tu décides vite.", "tec_2", "tec_3", [27, 60], 0.3, 0.45,
        "Tu diriges la technique d'une entreprise qui grandit à toute vitesse.", "Le poste est confié à un ancien d'une grande maison. Tu patientes.", "Un incident de sécurité te coûte la place.", two(["intel", 58, 70], ["ambition", 52, 64]), { repute: 4, argent: 60000 }, { repute: -6 }),
      S("tec_licorne", "Fonder une licorne", "🦄", "Une idée, une levée de fonds de plusieurs centaines de millions, et une équipe qui croit en toi.", "tec_3", "tec_4", [28, 65], 0.2, 0.5,
        "Ta start-up devient une licorne. Les investisseurs te courent après et ta valorisation grimpe.", "La levée de fonds se fait attendre. Tu continues de convaincre.", "Un concurrent copie ton produit en six mois. Tu perds du terrain.", two(["intel", 60, 72], ["ambition", 55, 66]), { repute: 6, argent: 400000 }, { argent: -30000, repute: -4 }, { cool: 5 }),
      S("tec_geant", "Bâtir un géant du numérique", "🌐", "Des milliards d'utilisateurs, des serveurs partout et un produit que tout le monde connaît.", "tec_4", "tec_5", [35, 75], 0.13, 0.6,
        "Ton entreprise est devenue un géant du numérique. Les gouvernements te convoquent comme un chef d'État.", "Les régulateurs bloquent ta dernière acquisition. Tu patientes.", "Un scandale de données ébranle ton entreprise.", two(["intel", 62, 74], ["ambition", 58, 68]), { repute: 8, bonheur: 6 }, { repute: -8 }, { cool: 6 }),
    ],
    powers: [
      { id: "tec_ia", at: "tec_4", l: "Lancer une intelligence artificielle mondiale", ic: "🤖", d: "Un produit qui change la vie de tout le monde. La bourse l'adore, les concurrents l'étudient et chacun apprend plus vite.", win: 0.6, flat: 0.2, cool: 8, w: 3,
        ok: "Ton intelligence artificielle est adoptée dans le monde entier. La bourse s'enflamme et tu encaisses.", nul: "Le lancement est repoussé de quelques mois, il manque encore une version.", ko: "Un défaut grave est découvert au lancement. Tu perds du crédit.", fxKo: { repute: -6, argent: -50000 } },
      { id: "tec_fuite", at: "tec_3", l: "Piloter une cyberattaque mondiale", ic: "💻", d: "Tu connais les failles des grandes banques. Tu peux en tirer un butin colossal, mais si on remonte jusqu'à toi, c'est la prison.", win: 0.45, flat: 0.0, cool: 12, w: 1.5, tag: "mature",
        ok: "Les comptes de milliers de clients se vident sans bruit. Personne ne sait encore qui est derrière.", nul: "", ko: "Des enquêteurs remontent jusqu'à toi. Tu es arrêté(e) pour cybercriminalité.", fxKo: { prison: 6, repute: -25 } },
    ],
  },
  {
    id: "spo", voie: "sport", order: ["spo_1", "spo_2", "spo_3", "spo_4"],
    income: [[20000, 45000], [55000, 110000], [150000, 350000], [350000, 900000]],
    label: ["Cadre de club", "Dirigeant de ligue", "Président de fédération", "Membre du comité international"], line: "🏟️ Ta carrière de dirigeant sportif t'a rapporté ",
    steps: [
      S("spo_club", "Entrer dans l'administration d'un club", "🏟️", "Billetterie, contrats, relations avec les supporters. Le sport vu de l'autre côté des tribunes.", null, "spo_1", [22, 60], 0.5, 0.35,
        "Tu intègres l'administration du club. Les entraîneurs te saluent et les supporters te reconnaissent.", "Le club n'a pas de poste libre cette saison.", "Un conflit avec un joueur te ferme la porte.", two(["sport", 48, 60], ["sociable", 48, 60]), { sociable: 2 }, { repute: -2 }, { w: 1 }),
      S("spo_ligue", "Diriger une ligue régionale", "📋", "Calendriers, arbitrage, subventions. Chacun veut une part du gâteau, et toi tu dois trancher.", "spo_1", "spo_2", [28, 65], 0.35, 0.45,
        "Tu diriges la ligue régionale. Les présidents de clubs t'écoutent, parfois avec méfiance.", "Un autre candidat obtient plus de voix cette fois.", "Une affaire de subventions te met en difficulté.", two(["sociable", 52, 64], ["intel", 48, 60]), { repute: 4, argent: 20000 }, { repute: -5 }),
      S("spo_fede", "Présider une fédération nationale", "🏅", "Des milliers de licenciés, des sélections et des sponsors. Une élection à gagner contre des rivaux coriaces.", "spo_2", "spo_3", [35, 72], 0.25, 0.5,
        "Tu es élu(e) président(e) de la fédération. Les sponsors viennent te voir un par un.", "Tu perds l'élection de peu. Le scrutin est serré.", "Un scandale de financement éclabousse ta liste.", two(["sociable", 55, 66], ["charme", 52, 64]), { repute: 6, argent: 80000 }, { repute: -8 }, { cool: 5 }),
      S("spo_cio", "Entrer au comité international", "🌍", "Quelques dizaines de membres décident du sort des plus grands événements sportifs du monde.", "spo_3", "spo_4", [42, 80], 0.15, 0.6,
        "Tu entres au comité international. À partir de maintenant, c'est toi qui décides où se joue le sport mondial.", "Le comité repousse ta candidature. Il faut du temps pour y entrer.", "Une enquête sur des cadeaux douteux écarte ta candidature.", two(["charme", 56, 68], ["sociable", 55, 66]), { repute: 8, bonheur: 5 }, { repute: -8 }, { cool: 6 }),
    ],
    powers: [
      { id: "spo_jeux", at: "spo_4", l: "Obtenir l'organisation des Jeux Olympiques", ic: "🏟️", d: "Une candidature, des votes et un pays tout entier en fête si elle passe. Les clubs et les collections de toute la table prennent de la valeur.", win: 0.6, flat: 0.25, cool: 10, w: 3,
        ok: "Ta ville obtient les Jeux. La fête dure des mois, les clubs et les collections prennent de la valeur et le sourire se voit partout.", nul: "Le vote tourne en faveur d'une autre ville cette fois.", ko: "Une affaire de pots-de-vin éclate au grand jour. Tu perds du crédit.", fxKo: { repute: -12 } },
    ],
  },
];

// pouvoirs ajoutés aux parcours existants
const EXTRA_POWERS = [
  { id: "pol_loi", at: "pol_3", l: "Faire voter une contribution sur les grandes fortunes", ic: "🏛️", d: "Un texte, une majorité et des gens très riches qui grincent des dents. Les plus fortunés de la table paient un peu, et ton nom circule.", win: 0.55, flat: 0.25, cool: 5, w: 4,
    ok: "La loi est votée. Les grandes fortunes paient une petite contribution et la presse t'applaudit ou te maudit.", nul: "Le texte est repoussé en commission.", ko: "Ta majorité se fissure. Tu perds du crédit.", fxKo: { repute: -5 } },
  { id: "pol_relance", at: "president", l: "Lancer un plan de relance", ic: "🏛️", d: "Une grande aide pour tout le monde, des marchés qui se redressent et une popularité qui grimpe. Cela coûte cher et ne dure qu'un temps.", win: 0.65, flat: 0.2, cool: 5, w: 4,
    ok: "Chacun reçoit une aide et les marchés se redressent. Ta popularité grimpe.", nul: "Le plan est amendé, retardé, puis enterré.", ko: "Ta majorité refuse de voter le budget. Tu perds du crédit.", fxKo: { repute: -6 } },
  { id: "pol_impot", at: "president", l: "Décréter un impôt exceptionnel", ic: "🏛️", d: "Les plus fortunés devront payer une part importante de leur patrimoine. Les caisses se remplissent, mais l'impopularité guette.", win: 0.6, flat: 0.2, cool: 6, w: 3,
    ok: "L'impôt exceptionnel est décrété. Les beaux quartiers hurlent, les caisses se remplissent.", nul: "Le conseil constitutionnel retoque le texte.", ko: "La rue gronde et ta majorité vacille. Tu perds du crédit.", fxKo: { repute: -8 } },
  { id: "pol_grace", at: "president", l: "Signer une grâce présidentielle", ic: "🕊️", d: "Un trait de plume suffit à ouvrir les portes des prisons. Les uns te remercieront, les autres crieront au scandale.", win: 0.8, flat: 0.1, cool: 5, w: 3,
    ok: "La grâce est signée. Les prisonniers sortent le soir même.", nul: "Le dossier est renvoyé à plus tard.", ko: "La grâce provoque un tollé. Tu perds du crédit.", fxKo: { repute: -6 } },
  { id: "sci_monde", at: "nobel", l: "Annoncer une découverte qui change le monde", ic: "🔬", d: "Ton prix Nobel te donne le micro. Une découverte, une conférence mondiale, et la santé de tout le monde s'améliore.", win: 0.6, flat: 0.25, cool: 8, w: 3,
    ok: "Ta découverte est confirmée dans les laboratoires du monde entier. La santé de tous s'améliore et ta fortune aussi.", nul: "Les autres laboratoires veulent d'abord refaire les mesures.", ko: "On découvre une faille dans ton protocole. Tu perds du crédit.", fxKo: { repute: -8 } },
];

function powerSpec(lk, P, pw) {
  const { reg, out } = lk;
  const need = { ages: [pw.ages ? pw.ages[0] : 25, 95], noprison: true, nostudy: true, flag: pw.at };
  const fn = (p, g) => {
    const w = g && g.world;
    if (pw.needWar && !(w && w.war)) return false;
    if (pw.noWar && w && w.war) return false;
    if (pw.noKrach && w && g.round - (w.lastKrach || -99) < 12) return false;
    return true;
  };
  need.fn = fn;
  const win = pw.win, flat = pw.flat || 0;
  const outs = [out(win, pw.ok, { world: pw.id }, true)];
  if (flat > 0) outs.push(out(flat, pw.nul, {}));
  outs.push(out(Math.max(0.02, 1 - win - flat), pw.ko, pw.fxKo || {}, true));
  const spec = { id: pw.id, grp: "parcours", l: pw.l, ic: pw.ic, d: pw.d, need, cool: pw.cool || 5, w: pw.w || 3, j: true, prio: 0, fit: () => 1.2, outs };
  if (pw.tag) spec.tag = pw.tag;
  reg(spec);
}

function register(lk) {
  LADDERS.forEach((P) => P.powers.forEach((pw) => powerSpec(lk, P, pw)));
  EXTRA_POWERS.forEach((pw) => powerSpec(lk, null, pw));
}

function apply(g, p, id) {
  const f = EFFECTS[id];
  if (f) f(g, p);
}

module.exports = { LADDERS, EXTRA_POWERS, register, apply, economy, playerYear, endYear, W };
