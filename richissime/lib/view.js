// ============================================================
// RICHISSIME DESTINY — Vue filtrée par joueur
// Rien de ce que le joueur n'a pas le droit de savoir ne sort d'ici :
// fortunes des autres (selon le réglage), traits, drapeaux, journaux, offres des autres,
// choix en cours dans les scènes collectives.
// ============================================================
const R = require("./rules");
const C = require("./core");
const social = require("./social");
const feud = require("./feud");

const PROCHE = require("./proche");
const KIND_LABEL = {
  mere: ["Mère", "Mère"], pere: ["Père", "Père"], sibling: ["Frère", "Sœur"], friend: ["Ami", "Amie"], bestfriend: ["Meilleur ami", "Meilleure amie"],
  rival: ["Rival", "Rivale"], teacher: ["Professeur", "Professeure"], partner: ["Partenaire", "Partenaire"], spouse: ["Époux", "Épouse"], child: ["Enfant", "Enfant"],
  neighbor: ["Voisin", "Voisine"], mentor: ["Mentor", "Mentor"], ex: ["Ex", "Ex"], crush: ["Béguin", "Béguin"], boss: ["Patron", "Patronne"], colleague: ["Collègue", "Collègue"],
  grandparent: ["Grand-père", "Grand-mère"], enemy: ["Ennemi", "Ennemie"], pet: ["Compagnon", "Compagnon"], stranger: ["Connaissance", "Connaissance"], star: ["Star", "Star"], client: ["Client", "Cliente"],
};
const KIND_ICON = { mere: "👩", pere: "👨", sibling: "🧒", friend: "🙂", bestfriend: "🤝", rival: "😤", teacher: "🧑‍🏫", partner: "💘", spouse: "💍", child: "👶", neighbor: "🏡", mentor: "🧙", ex: "💔", crush: "😍", boss: "👔", colleague: "💼", grandparent: "👵", enemy: "😈", pet: "🐾", stranger: "👤", star: "🌟", client: "🧾" };
const SCHOOL_LABEL = { primaire: "École primaire", college: "Collège", lycee: "Lycée", sup: "Études supérieures", none: "Hors école" };

function relLabel(n) { const l = KIND_LABEL[n.kind] || ["Proche", "Proche"]; return (n.gender === "f" ? l[1] : l[0]) + (n.out ? (n.gender === "f" ? " · sortie de ta vie" : " · sorti de ta vie") : n.liaison ? " · liaison secrète" : ""); }

function marital(g, p) {
  if (!p.partner) return "Célibataire";
  let who = "";
  if (p.partner.player !== undefined) who = g.players[p.partner.player] ? g.players[p.partner.player].name : "";
  else { const n = p.npcs.find((x) => x.id === p.partner.npc); who = n ? n.name : ""; }
  return (p.partner.status === "marie" ? (p.gender === "f" ? "Mariée à " : "Marié à ") : "En couple avec ") + who;
}

function statusLine(g, p) {
  if (!p.alive) return "Décédé" + (p.gender === "f" ? "e" : "");
  if (p.prison) return "En prison";
  { const T = require("./parcours").title(p); if (T) return T; }
  if (p.job) return p.job.title + (p.job.club ? " · " + p.job.club : "");
  if (p.retired) return "Retraité" + (p.gender === "f" ? "e" : "");
  if (R.TRACKS && p.school.phase === "sup") return "Étudiant" + (p.gender === "f" ? "e" : "");
  if (["primaire", "college", "lycee"].includes(p.school.phase)) return p.age < 11 ? "Écolier" + (p.gender === "f" ? "ère" : "") : p.age < 15 ? "Collégien" + (p.gender === "f" ? "ne" : "") : "Lycéen" + (p.gender === "f" ? "ne" : "");
  return "Sans emploi";
}

function wealthPublic(g, q, viewerSeat) {
  const net = C.netWorth(q);
  const t = C.wealthTier(net);
  if (q.seat === viewerSeat || !q.alive) return { net: q.alive ? net : (q.finalWorth !== undefined ? q.finalWorth : net), tier: t.l, k: t.k };
  const wv = g.settings.wealthView;
  if (wv === "exact") return { net, tier: t.l, k: t.k };
  if (wv === "tiers") return { net: null, tier: t.l, k: t.k };
  return { net: null, tier: null, k: null };
}

function pubPlayer(g, q, viewerSeat, extra) {
  const w = wealthPublic(g, q, viewerSeat);
  const o = {
    seat: q.seat, name: q.name, gender: q.gender, avatar: q.avatar, age: q.alive ? q.age : (q.death ? q.death.age : q.age), alive: q.alive,
    status: statusLine(g, q), marital: marital(g, q), prison: !!q.prison, repute: Math.round(q.stats.repute),
    net: w.net, tier: w.tier, tierK: w.k, bot: !!q.bot, auto: !!q.auto, you: q.seat === viewerSeat,
    ready: g.phase === "agenda" || g.phase === "recap" ? !!q.ready : g.phase === "event" ? !!q.eventsDone : false,
    kids: q.npcs.filter((n) => n.kind === "child" && n.alive).length,
    persoTag: q.alive && g.round <= 3 && q.bot ? require("./persona").tag(q) : null,
    giftTag: q.alive && g.round <= 3 && R.GIFTS[q.gift] ? { ic: R.GIFTS[q.gift].ic, l: R.GIFTS[q.gift].l, adj: R.GIFTS[q.gift].adj } : null,
    cause: q.death ? q.death.cause : null, deathAge: q.death ? q.death.age : null, survivor: !!(q.death && q.death.survivor),
  };
  if (extra && extra[q.seat]) Object.assign(o, extra[q.seat]);
  const vp = g.players[viewerSeat];
  if (vp && vp !== q) { const r = feud.roleOf(g, vp, q); o.role = { word: r.word, ic: r.ic, tone: r.tone }; }
  return o;
}

function meView(g, p) {
  const T = p.job ? R.TRACKS[p.job.track] : null;
  const nw = C.netWorth(p);
  return {
    seat: p.seat, name: p.name, gender: p.gender, avatar: p.avatar, alive: p.alive, age: p.age, gift: p.gift, city: p.city,
    birth: g.round === 0 && p.birth && p.birth.text ? { ic: p.birth.ic, lab: p.birth.lab, text: p.birth.text, cash: p.birth.cash, gift: R.GIFTS[p.gift] ? { ic: R.GIFTS[p.gift].ic, l: R.GIFTS[p.gift].l, short: R.GIFTS[p.gift].short } : null } : null,
    stats: Object.keys(R.STATS).map((k) => ({ id: k, l: R.STATS[k].l, ic: R.STATS[k].ic, v: Math.round(p.stats[k]) })),
    traits: Object.keys(R.TRAITS).map((k) => ({ id: k, l: R.TRAITS[k].l, ic: R.TRAITS[k].ic, v: Math.round(p.traits[k]) })),
    liquid: require("./stake").liquidity(p), stakeCap: require("./stake").capacity(p), cash: Math.round(p.cash), dirty: Math.round(p.dirty || 0), org: p.org ? { name: p.org.name, rank: require("./justice").rankLabel(p) } : null, pris: p.prison && p.pris ? { gang: p.pris.gang, rep: Math.round(p.pris.rep), plan: Math.round(p.pris.plan), dossier: Math.round(p.pris.dossier), bribed: p.pris.bribed } : null, debt: Math.round(p.debt), net: nw, tier: C.wealthTier(nw).l, tierK: C.wealthTier(nw).k,
    home: p.home, prison: p.prison ? { left: p.prison.left, total: p.prison.total } : null, record: p.record,
    retired: !!p.retired, pension: Math.round(p.pension || 0),
    voie: p.voie ? { id: p.voie, l: require("./voies").byId[p.voie].l, ic: require("./voies").byId[p.voie].ic } : null,
    job: p.job ? { title: p.job.title + (p.job.club ? " · " + p.job.club : ""), salary: p.job.salary, level: p.job.level, since: p.job.since, perf: Math.round(p.job.perf), track: T.l, ic: T.ic, illicit: !!T.illicit, next: T.levels[p.job.level + 1] ? T.levels[p.job.level + 1][0] : null, levels: T.levels.map((l) => l[0]) } : null,
    school: { phase: SCHOOL_LABEL[p.school.phase] || "", grade: Math.round(p.school.grade), diplomas: p.school.diplomas.filter((d) => d !== "aucun").map((d) => R.DIPLOMAS[d].l), edu: p.school.edu, eduLabel: Object.values(R.DIPLOMAS).filter((d) => d.rank === p.school.edu).map((d) => d.l)[0] || "", studying: p.school.phase === "sup", inSchool: ["primaire", "college", "lycee"].includes(p.school.phase), endAge: p.school.endAge },
    relations: p.npcs.filter((n) => !n.out && n.alive && ["partner", "spouse", "ex", "crush", "friend", "bestfriend"].includes(n.kind)).map((n) => ({ id: n.id, name: n.name, age: n.alive ? n.age : n.deadAge, gender: n.gender, kind: n.kind, label: relLabel(n), ic: KIND_ICON[n.kind] || "👤", close: Math.round(n.close), g: n.g || null, alive: n.alive, tag: n.tag })),
    partner: marital(g, p),
    others: g.players.filter((q) => q.seat !== p.seat).map((q) => { const r = feud.roleOf(g, p, q); return { seat: q.seat, name: q.name, avatar: q.avatar, alive: q.alive, age: q.alive ? q.age : (q.death ? q.death.age : q.age), role: r.word, ic: r.ic, tone: r.tone, stage: r.stage, level: r.level, aff: r.aff, riv: r.riv, notes: r.notes, log: r.log }; }),
    assets: p.assets.map((a) => ({ id: a.id, kind: a.kind, name: a.name, value: Math.round(a.value), cost: Math.round(a.cost || 0), ic: (R.ASSET_KINDS[a.kind] || {}).ic || "📦", pool: !!a.pool, sellable: !a.pool && !a.partnerCompany && !a.destin, co: a.partnerCompany || null, onAuction: !!a.onAuction, income: a.income || 0, upkeep: a.upkeep || 0, shared: !!a.partnerCompany, venture: a.venture ? ventureSheet(a) : null })),
    heir: p.heir,
    history: p.wealthHistory.slice(),
    journal: p.journal.slice(-120).reverse(),
    flags: Object.keys(p.flags).filter((f) => ["fumeur", "ex_detenu", "ange_gardien", "fiducie", "mini_influenceur", "fantome_ami", "braqueur", "fraudeur", "peluche_geante"].includes(f)),
  };
}

// ---------- bilan de l'année, lignes rangées par thème ----------
// Chaque ligne reste lisible en entier. Les thèmes ont une icône, les lignes importantes sont affichées d'abord, le reste se déplie.
const RECAP_THEMES = [
  { k: "justice", ic: "🚔", l: "Justice et ombre", re: /^(🚔|🔒|🔓|🕶️|🕴️|⚖️|🧺|🔫|🏴)/ },
  { k: "sante", ic: "🩺", l: "Santé", re: /^(🩹|🤕|❤️|🏥|💊|😇|🤒|🧠|🦴|🩸)/ },
  { k: "proches", ic: "💞", l: "Proches et amour", re: /^(💞|💔|👶|💍|🤝|🫂|💑|🗣️|👪|🐾|👵|👴|🥀)/ },
  { k: "jeux", ic: "🃏", l: "Jeux et défis", re: /^(🃏|🎰|🎲|♠️|🎯|🏆)/ },
  { k: "travail", ic: "💼", l: "Travail et études", re: /^(💼|🎓|📚|🏁|🏃|📝|🏫|🛠️|🌟)/ },
  { k: "argent", ic: "💰", l: "Argent", re: /^(💰|📈|📉|💶|💸|💳|🪙|🏦|🏛️|📞|🦄|🥔|🚀|🥂|🚪|📸|💥)/ },
];
// les lignes qui n'ont pas de cause connue sont rangées d'après leur début
const THEME_TO_CAUSE = { justice: "evt", sante: "evt", proches: "rel", jeux: "evt", travail: "pro", argent: "monde" };
function recapGroups(lines, causes) {
  const RC = require("./recu");
  const seen = new Set(); const buckets = {};
  (lines || []).forEach((raw, i) => {
    let k = (causes && causes[i]) || "auto";
    if (k === "~") return;
    const l = String(raw || "").trim(); if (!l || seen.has(l)) return; seen.add(l);
    if (!RC.CAUSE_KEYS.includes(k)) {
      let th = RECAP_THEMES.find((t) => t.re.test(l));
      if (!th && /€|euros|dette|salaire|impôt/i.test(l)) th = RECAP_THEMES.find((t) => t.k === "argent");
      k = th ? THEME_TO_CAUSE[th.k] : "evt";
    }
    (buckets[k] = buckets[k] || []).push(l);
  });
  const out = [];
  RC.CAUSES.forEach((c) => { if (buckets[c.k] && buckets[c.k].length) out.push({ k: c.k, ic: c.ic, l: c.l, lines: buckets[c.k] }); });
  return out;
}
// les fiches de décision et les lignes restantes, rangées par cause
function recapSections(rep) {
  const RC = require("./recu");
  const groups = recapGroups(rep.lines, rep.lineCauses);
  return RC.CAUSES.map((c) => {
    const cards = (rep.cards || []).filter((x) => x.k === c.k);
    const g = groups.find((x) => x.k === c.k);
    return { k: c.k, ic: c.ic, l: c.l, cards, lines: g ? g.lines : [] };
  }).filter((s) => s.cards.length || s.lines.length);
}

const PLC = require("./placements");
function ventureSheet(a) {
  const v = a.venture; const mg = PLC.MGR[v.mgr] || PLC.MGR.hon;
  const CAT = { commerce: "Commerce", terres: /^foret/.test(v.type) ? "Forêt" : "Terres", collection: "Collection", club: "Club de sport", ressource: "Ressources", pret: "Prêt au noir" };
  return { cat: v.cat, catL: CAT[v.cat] || "Placement", mgr: v.mgr, mgrL: mg.l, since: v.since, last: v.lastProfit === undefined ? null : v.lastProfit, log: v.log.slice(), info: a.info || "", level: v.level, city: v.city, producing: !!v.producing, canDrill: v.cat === "ressource", hasMgr: v.cat !== "collection" && v.cat !== "pret" };
}
function financeInfo(g, p) {
  return {
    kinds: R.INVEST_KINDS.map((k) => { const K = R.ASSET_KINDS[k]; const RS = R.returnStats()[k]; return { id: k, l: K.l, ic: K.ic, rate: Math.round(RS.mean * 1000) / 1000, loss: Math.round(RS.loss * 10), worst: Math.round(RS.worst * 100), best: Math.round(RS.best * 100), vol: K.v, risk: K.risk, d: K.d || "", jackpot: K.jackpot ? K.jackpot[1] : 0, jackpotP: K.jackpot ? K.jackpot[0] : 0, fee: k === "startup" ? 0.1 : 0 }; }),
    lifestyles: [],
    cache: (p.dirty || 0) > 0 || p.org || p.flags.mafia ? { dirty: Math.round(p.dirty || 0), auto: !p.noAutoLaunder, spendLeft: Math.max(0, require("./justice").DIRTY_SPEND_CAP - (p.dirtySpent || 0)), channels: Object.keys(require("./justice").CHANNELS).map((k) => { const c = require("./justice").CHANNELS[k]; return { id: k, l: c.l, ic: c.ic, fee: Math.round(c.fee * (require("./justice").feeFactor ? require("./justice").feeFactor(p) : 1) * 1000) / 10, d: c.d }; }) } : null,
    canInherit: !!g.settings.inheritance,
    place: p.age >= 18 && !p.bot ? { bankrupt: p.bankrupt ? { until: p.bankrupt.until } : null, dirty: Math.round(p.dirty || 0),
      offers: (p.placeOffers || []).map((o) => ({ oid: o.oid, name: o.name, ic: o.ic, cat: o.cat, cost: o.cost, d: o.d || "", tier: o.tier || 0, m: o.m || 0, risk: o.risk || 0, credit: o.cat === "ressource" || o.cat === "club" || o.cat === "commerce" })),
      mgrs: [] } : null,
  };
}

function socialInfo(g, p) {
  const actions = (p.socialOffer || []).map((o) => social.describeAction(g, p, o)).filter(Boolean);
  return {
    actions, duels: Object.keys(social.DUELS).map((k) => ({ id: k, l: social.DUELS[k].l, ic: social.DUELS[k].ic })),
    blocked: p.prison ? "Impossible depuis la prison." : (g.alivePlayers().length < 2 ? "Tu es seul en piste cette année." : null),
    max: Number(g.settings.socialChoices) || 5,
  };
}

function sceneView(g, p) {
  const sc = p.scene; if (!sc) return null;
  return {
    id: sc.id, ic: sc.ic, title: sc.title, text: sc.text, state: sc.state, tags: sc.tags, depth: sc.depth, because: sc.because ? { t: sc.because.t, ago: Math.max(0, p.age - sc.because.age) } : null,
    choices: sc.choices.filter((c) => !c.hid).map((c) => ({ i: c.i, l: c.l, ic: c.ic, cost: c.cost || 0, ok: c.ok, why: c.why, hint: c.hint || "", risk: g.settings.hints ? c.risk : 0 })),
    result: sc.result ? { text: sc.result.text, chips: sc.result.chips, death: sc.result.death, saved: sc.result.saved, choice: sc.result.choiceLabel, hasNext: sc.result.hasNext } : null,
    deadline: sc.deadline || 0,
  };
}

function groupView(g, seat) {
  const grp = g.group; if (!grp || g.phase !== "group") return null;
  const inside = grp.seats.includes(seat);
  const p = g.players[seat];
  const v = {
    kind: grp.kind, ic: grp.ic, text: grp.text, state: grp.state, seats: grp.seats.map((s) => ({ seat: s, name: g.players[s].name, avatar: g.players[s].avatar, chose: grp.choices[s] !== undefined })),
    inside, deadline: grp.deadline || 0, stake: Math.round(grp.stake), title: grp.skin.title || null,
  };
  if (inside && grp.state === "choose") {
    v.options = social.groupOptions(g, p).map((o) => ({ v: o.v, l: o.l, ic: o.ic, d: o.d, ok: o.ok !== false, cost: o.cost || 0 }));
    v.myChoice = grp.choices[seat] !== undefined ? grp.choices[seat] : null;
  }
  if (grp.state === "result" && grp.result) {
    v.result = { line: grp.result.lines[seat] || null, public: grp.result.public };
    v.iAmReady = !!(grp.ready && grp.ready[seat]);
  }
  return v;
}


// ---------- Bilan de vie : un titre et une épitaphe, calculés à partir de ce que le joueur a réellement vécu ----------
const ARCHETYPES = [
  ["Fripouille", (p) => p.record >= 2 || (p.traits.honnete < 25 && p.record >= 1)],
  ["Cœur d'or", (p) => p.traits.bonte >= 72],
  ["Ambitieux sans scrupules", (p) => p.traits.ambition >= 72 && p.traits.honnete < 40],
  ["Bourreau de travail", (p) => p.traits.ambition >= 72],
  ["Aventurier", (p) => p.traits.courage >= 72],
  ["Artiste dans l'âme", (p) => p.traits.creatif >= 72],
  ["Âme de la fête", (p) => p.traits.sociable >= 72],
  ["Prudent invétéré", (p) => p.traits.prudent >= 72],
  ["Honnête jusqu'au bout", (p) => p.traits.honnete >= 72],
  ["Rescapé de la vie", (p) => p.flags.rescape || p.flags.survivant],
  ["Éternel rêveur", (p) => p.stats.bonheur >= 70],
];
function mainTrack(p) {
  let best = null, n = 0;
  Object.keys(p.exp || {}).forEach((k) => { if (R.TRACKS[k] && p.exp[k] > n) { n = p.exp[k]; best = k; } });
  if (!best && p.job) best = p.job.track;
  return best;
}
function lifeTitle(g, p, survivor) {
  const arche = (ARCHETYPES.find((a) => a[1](p)) || ["Vie tranquille"])[0];
  const tr = mainTrack(p);
  const career = tr ? R.TRACKS[tr].l : (p.school.edu >= 5 ? "Études et savoirs" : "Sans métier fixe");
  const net = p.finalWorth !== undefined ? p.finalWorth : C.netWorth(p);
  const tier = C.wealthTier(net).l;
  const age = p.death ? p.death.age : p.age;
  const kids = p.npcs.filter((n) => n.kind === "child").length;
  let tail = age < 35 ? "parti{|e} bien trop tôt" : age < 60 ? "disparu{|e} en pleine vie" : age >= 90 ? "centenaire dans l'âme" : "au terme d'une longue vie";
  if (survivor) tail = "toujours en vie à la fin de la partie";
  tail = tail.replace(/\{\|e\}/g, p.gender === "f" ? "e" : "");
  const bits = [arche + " du secteur " + career.toLowerCase(), tier.toLowerCase(), kids >= 3 ? "grande famille" : kids === 0 ? "sans enfant" : kids + " enfant" + (kids > 1 ? "s" : ""), tail];
  return { arche, career, tier, text: bits.join(", ") };
}


// ---------- fiche de vie (fin par vote) ----------
const MOMENT_W = { mort: 10, naissance: 10, jalon: 6, saga: 6, justice: 6, amour: 5, famille: 4, argent: 4, sante: 4, travail: 3, social: 3, ecole: 2, flash: 1 };
function lifeFacts(p, age) {
  const m = p.mem || {};
  return {
    jail: m.jailYears || 0, sentences: m.sentences || 0,
    happy: m.bhN ? Math.round(m.bhSum / m.bhN) : Math.round(p.stats.bonheur),
    partnerYears: m.partnerYears || 0, divorces: m.divorces || 0,
    kidsLost: m.kidsLost || 0, richYears: m.richYears || 0, poorYears: m.poorYears || 0,
    fired: m.fired || 0, peak: Math.round(m.peakNet || 0), age,
  };
}
function lifeFile(g, p) {
  if (p._lf && p._lfAge === (p.death ? p.death.age : p.age)) return p._lf;
  const net = p.finalWorth !== undefined ? p.finalWorth : C.netWorth(p);
  const age = p.death ? p.death.age : p.age;
  const wh = p.wealthHistory.length ? p.wealthHistory : [{ age, net }];
  const peak = wh.reduce((a, b) => (b.net > a.net ? b : a), wh[0]);
  const low = wh.reduce((a, b) => (b.net < a.net ? b : a), wh[0]);
  const moments = require("./ledger").keyMoments(p, p.journal, 14).map((x) => ({ age: x.age, ic: x.ic, text: x.text, big: x.w >= 9 }));
  const jobs = p.jobHistory.map((j) => j.title).concat(p.job ? [p.job.title] : []);
  const uniqJobs = jobs.filter((t, i) => jobs.indexOf(t) === i);
  const kids = p.npcs.filter((n) => n.kind === "child");
  const lt = lifeTitle(g, p, !!(p.death && p.death.survivor));
  const curve = require("./histoire").build(p, wh, age);
  p._lfAge = age;
  p._lf = {
    seat: p.seat, name: p.name, avatar: p.avatar, gender: p.gender, age, cause: p.death ? p.death.cause : "", survivor: !!(p.death && p.death.survivor),
    title: lt.text, arche: lt.arche, birth: p.cfg ? p.cfg.startClass : null,
    money: { net, peak: Math.round(peak.net), peakAge: peak.age, low: Math.round(low.net), lowAge: low.age, income: Math.round(p.life.income), expenses: Math.round(p.life.expenses), gains: Math.round(p.life.gains), losses: Math.round(p.life.losses), debt: Math.round(p.debt) },
    stats: Object.keys(R.STATS).map((k) => ({ id: k, ic: R.STATS[k].ic, l: R.STATS[k].l, v: Math.round(p.stats[k]) })),
    jobs: uniqJobs.slice(0, 8), jobCount: uniqJobs.length, yearsWorked: p.yearsWorked,
    diplomas: (p.school.diplomas || []).filter((d) => d !== "aucun").slice(-3),
    assets: p.assets.slice().sort((a, b) => b.value - a.value).slice(0, 5).map((a) => a.name),
    love: p.npcs.filter((n) => ["spouse", "partner"].includes(n.kind)).map((n) => n.name).concat(p.partner && p.partner.player !== undefined && g.players[p.partner.player] ? [g.players[p.partner.player].name] : []).slice(0, 3),
    exes: p.npcs.filter((n) => n.kind === "ex").length,
    kids: kids.length, kidNames: kids.slice(0, 5).map((n) => n.name),
    record: p.record, prison: !!p.flags.ex_detenu,
    facts: lifeFacts(p, age),
    moments, wealth: wh.map((w) => ({ age: w.age, net: Math.round(w.net) })),
    curve: curve,
  };
  return p._lf;
}

function reviewView(g, seat) {
  const Rv = g.review;
  const t = g.reviewTarget();
  const target = g.players[t];
  return {
    idx: Rv.idx, total: Rv.order.length, target: t, file: lifeFile(g, target),
    deadline: Rv.deadline || 0, totalMs: g.settings.reviewTime === "none" ? 0 : Number(g.settings.reviewTime) * 1000 * g.timeScale,
    canRate: g.canRate(seat, t), mine: Rv.ratings[t][seat] || 0,
    raters: g.raters(t).map((p) => ({ seat: p.seat, name: p.name, avatar: p.avatar, done: Rv.ratings[t][p.seat] !== undefined, bot: g.controlled(p) })),
    order: Rv.order.map((o) => ({ seat: o, name: g.players[o].name, avatar: g.players[o].avatar })),
    selfRate: !!g.settings.selfRate,
  };
}

function awards(g) {
  const list = g.players.map((p) => ({
    p, net: p.finalWorth !== undefined ? p.finalWorth : C.netWorth(p), age: p.death ? p.death.age : p.age,
    bonte: p.traits.bonte, honnete: p.traits.honnete, repute: p.stats.repute, record: p.record, bonheur: p.stats.bonheur,
    level: p.jobHistory.length + (p.job ? 1 : 0), kids: p.npcs.filter((n) => n.kind === "child").length,
    diplomas: p.school.edu,
  }));
  const best = (f, min) => { const s = list.slice().sort((a, b) => f(b) - f(a)); return s[0] && f(s[0]) >= (min || -Infinity) ? s[0].p : null; };
  const out = [];
  const add = (ic, l, d, p) => { if (p) out.push({ ic, l, d, seat: p.seat, name: p.name }); };
  add("💰", "Le plus riche", "A fini avec la plus belle fortune.", best((x) => x.net));
  add("🕰️", "La plus longue vie", "A vécu le plus longtemps.", best((x) => x.age));
  add("💗", "Grand cœur", "La bonté personnifiée.", best((x) => x.bonte, 60));
  add("📣", "Star incontestée", "La plus belle réputation.", best((x) => x.repute, 60));
  add("🦹", "Casier chargé", "A fait le plus de bêtises avec la justice.", best((x) => x.record, 1));
  add("👨‍👩‍👧‍👦", "Famille nombreuse", "A eu le plus d'enfants.", best((x) => x.kids, 1));
  add("🎓", "Tête bien faite", "Le plus haut niveau d'études.", best((x) => x.diplomas, 3));
  add("🤪", "Bonne humeur", "Le plus heureux à la fin de sa vie.", best((x) => x.bonheur, 60));
  add("🧳", "Touche-à-tout", "A enchaîné le plus de métiers.", best((x) => x.level, 4));
  return out;
}

function finalView(g) {
  return {
    mode: g.settings.ending,
    files: g.players.map((p) => lifeFile(g, p)),
    ranking: g.results.map((r, i) => ({ rank: i + 1, avg: r.avg === null || r.avg === undefined ? null : Math.round(r.avg * 100) / 100, votes: r.votes || 0, scores: g.review ? Object.keys(g.review.ratings[r.seat] || {}).map((k) => ({ from: g.players[Number(k)].name, v: g.review.ratings[r.seat][k] })) : [], seat: r.seat, name: r.name, avatar: g.players[r.seat].avatar, net: r.net, tier: C.wealthTier(r.net).l, age: r.age, cause: r.cause, survivor: r.survivor, status: g.players[r.seat].job ? g.players[r.seat].job.title : "", life: lifeTitle(g, g.players[r.seat], r.survivor) })),
    histories: g.players.map((p) => ({ seat: p.seat, name: p.name, avatar: p.avatar, points: p.wealthHistory.slice() })),
    awards: awards(g),
    reason: g.endedReason,
    highlights: g.players.map((p) => ({ seat: p.seat, name: p.name, lines: p.journal.filter((j) => !["flash"].includes(j.tag)).slice(-40).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 6)) === 0).slice(0, 6) })),
  };
}

function proInfo(g, p) {
  const PRO = require("./pro");
  const S = PRO.state(p);
  const ctxs = PRO.contexts(p).filter((c) => c !== "tous").map((c) => ({ id: c, l: PRO.CONTEXTS[c].l, ic: PRO.CONTEXTS[c].ic }));
  const main = ctxs[0] || { id: "tous", l: PRO.CONTEXTS.tous.l, ic: PRO.CONTEXTS.tous.ic };
  const illegal = ctxs.some((c) => c.id === "ombre" || c.id === "mafia");
  return {
    contexts: ctxs, main,
    meters: { skill: Math.round(S.skill), net: Math.round(S.net), rep: Math.round(S.rep), heat: Math.round(S.heat), showHeat: illegal || S.heat > 0 },
    options: g.availablePro(p).map((pr) => ({ gift: require("./gifts").fits(p, pr), id: pr.id, l: pr.l, ic: pr.ic, d: pr.d, cost: pr.cost || 0, step: !!pr.step, ill: !!pr.ill, risk: pr.risk === undefined ? -1 : pr.risk, gain: pr.gain || "", build: pr.build || "" })),
    spe: p.spe ? { l: p.spe.l, ic: p.spe.ic, xp: p.spe.xp, done: !!p.spe.done } : null,
  };
}

function getStateFor(g, seat, now) {
  const p = g.players[seat];
  g.players.forEach((q) => PROCHE.sync(q));
  const st = {
    phase: g.phase, round: g.round, age: g.age, startAge: g.startAge, deadline: g.deadline || 0, settings: g.settings,
    players: g.players.map((q) => pubPlayer(g, q, seat)),
    me: p ? meView(g, p) : null,
    relay: g.relayOf && g.relayOf[seat] !== undefined && g.relay && Object.values(g.relay).includes(seat) ? { from: g.players[g.relayOf[seat]].name, age: g.players[g.relayOf[seat]].death ? g.players[g.relayOf[seat]].death.age : null } : null,
    gazette: g.gazette.slice(-40).reverse(),
    exceptionnels: require("./exceptionnels").banner(g),
    world: g.world && g.world.war ? { war: { by: g.world.war.byName, left: g.world.war.left } } : null,
    seat,
  };
  if (!p) return st;
  st.scene = sceneView(g, p);
  if (g.phase === "agenda") {
    st.agenda = {
      ready: !!p.ready, cap: p.cap || null, plan: p.plan ? { project: p.plan.project, social: p.plan.social || null, pro: p.plan.pro || null, proche: p.plan.proche || null, company: p.plan.company || null, gestion: p.plan.gestion || null, cell: p.plan.cell || null, exc: p.plan.exc || null } : null,
      gestion: require("./gestion").offer(g, p),
      cell: require("./prison").view(g, p),
      exc: require("./exceptionnels").offerView(g, p),
      societes: require("./societes").offer(g, p),
      proches: PROCHE.offer(g, p).map((o) => Object.assign(o, { label: relLabel({ kind: o.kind, gender: (p.npcs.find((x) => x.id === o.npc) || {}).gender }), ic: KIND_ICON[o.kind] || "🙂" })),
      pro: proInfo(g, p),
      projects: g.availableProjects(p).map((pr) => ({ id: pr.id, l: pr.l, ic: pr.ic, d: pr.d, cost: pr.cost || 0, step: !!pr.step, gift: require("./gifts").fits(p, pr) })),
      finance: financeInfo(g, p), social: socialInfo(g, p),
    };
  }
  if (g.phase === "respond") {
    st.offers = g.offers.filter((o) => o.to === seat && o.status === "pending").map((o) => ({ id: o.id, from: o.from, fromName: g.players[o.from].name, kind: o.a.kind, text: social.offerText(g, o), canHalf: o.a.kind === "ask" }));
    st.waitingOffers = g.offers.filter((o) => o.status === "pending").length;
    st.myOffers = g.offers.filter((o) => o.from === seat).map((o) => ({ id: o.id, toName: g.players[o.to].name, kind: o.a.kind, status: o.status }));
  }
  if (g.phase === "group") st.group = groupView(g, seat);
  if (g.phase === "mini") st.minis = g.minigames.viewFor(g, seat);
  if (g.phase === "live") st.live = require("./live").viewFor(g, seat);
  if (g.phase === "recap" || g.phase === "event") {
    if (p.report && g.phase === "recap") st.report = p.report;
  }
  if (g.phase === "recap") {
    st.recap = { ready: !!p.ready, report: p.report ? Object.assign({}, p.report, { sections: recapSections(p.report) }) : null, death: p.death || null };
  }
  if (g.phase === "review") st.review = reviewView(g, seat);
  if (g.phase === "over") st.final = finalView(g);
  st.me && (st.me.deathInfo = p.death ? { age: p.death.age, cause: p.death.cause, net: p.death.net, survivor: !!p.death.survivor } : null);
  return st;
}

module.exports = { getStateFor, KIND_LABEL, lifeFile };
