// ============================================================
// RICHISSIME DESTINY — Moteur de partie
// Une année = une manche. Tous les joueurs vivent la même année en parallèle.
// Phases : agenda → réponses → scène collective → événements → bilan.
// ============================================================
const R = require("./rules");
const VOIES = require("./voies");
const C = require("./core");
const GEN = require("./genre");
const GIFTS_M = require("./gifts");
const FX = require("./fx");
const kit = require("./content");
const { POOLS, pick, firstName } = require("./pools");
const settingsLib = require("./settings");
const social = require("./social");
const sys = require("./sys");
const life = require("./life");
const EXP = require("./experience");
const JU = require("./justice");
const PROCHE = require("./proche");
const SOC = require("./societes");
const GEST = require("./gestion");
const CELL = require("./prison");
const EXC = require("./exceptionnels");
const LIVE = require("./live");
const GF = require("./gifts");
const PERSO = require("./persona");
const BR = require("./cerveau");
const PL = require("./placements");
const RC = require("./recu");

const HABITS = {
  sport: { key: "sport", stat: "sport", spill: { charme: 1, sante: 1, courage: 0.4 }, ic: "💪", flag: "athletique", milestone: ["Trois ans de régularité. Ton corps change, ton allure aussi, et les regards avec.", "Six ans à t'entretenir. Ta silhouette et ta confiance te précèdent dans toutes les pièces.", "Dix ans de discipline. Tu es devenu(e) quelqu'un qu'on remarque dès l'entrée."], click: "Un déclic à la salle. Tu repousses tes limites, et ton charme grimpe avec ta forme." },
  sport_prison: { key: "sport", stat: "sport", spill: { courage: 0.6, charme: 0.4 }, ic: "💪", milestone: ["Trois ans de fonte en cellule. Les autres te regardent différemment.", "Six ans de pompes. Tu as un physique redoutable.", "Dix ans d'entraînement. Tu es une légende de la cour."], click: "Tu soulèves plus lourd que jamais, la cour s'en rend compte." },
  formation: { key: "intel", stat: "intel", spill: { ambition: 0.6, repute: 0.3 }, ic: "🎓", flag: "formation_recente", milestone: ["Trois formations de suite. Tu deviens la personne qu'on consulte pour les sujets difficiles.", "Six ans de formation continue. On te confie les dossiers que personne d'autre ne comprend.", "Dix ans d'apprentissage. On t'appelle pour ton avis dans les grandes décisions."], click: "Un cours te fait tout comprendre d'un coup. Ton cerveau passe à la vitesse supérieure." },
  formation_metier: { key: "intel", stat: "intel", spill: { ambition: 0.5 }, ic: "🎓", flag: "formation_recente", milestone: ["Trois ans de formations. Ton métier n'a plus de secrets.", "Six ans à te perfectionner. Tu formes les autres.", "Dix ans de savoir-faire accumulé. Tu es une référence."], click: "Tu comprends enfin un point technique qui bloquait tout. Tu progresses d'un coup." },
  lecture: { key: "intel", stat: "intel", spill: { creatif: 0.5 }, ic: "📖", milestone: ["Trois ans de lecture. Tu cites des auteurs sans y penser.", "Six ans de bibliothèque. Tu as une culture qui impressionne.", "Dix ans de livres. Tu es un puits de références."], click: "Un livre te bouleverse et change ta façon de penser." },
  langue: { key: "intel", stat: "intel", spill: { sociable: 0.5, charme: 0.3 }, ic: "🗣️", flag: "formation_recente", milestone: ["Trois ans de pratique. Tu rêves déjà dans une autre langue.", "Six ans de cours. Tu parles couramment et tu t'ouvres des portes.", "Dix ans de langues. Tu passes d'un pays à l'autre sans effort."], click: "Tu te mets à penser dans la langue étrangère. Tout devient plus simple." },
  theatre: { key: "charme", stat: "charme", spill: { sociable: 0.8, creatif: 0.6, courage: 0.4 }, ic: "🎭", milestone: ["Trois ans de scène. Tu captes une salle sans effort.", "Six ans de théâtre. Ta voix et ta présence marquent les esprits.", "Dix ans de planches. Tu as une présence incroyable."], click: "Un soir, la salle est suspendue à ta voix. Tu comprends ce que tu peux faire." },
  soiree_mondaine: { key: "charme", stat: "charme", spill: { sociable: 0.8, repute: 0.5 }, ic: "🍾", milestone: ["Trois ans de soirées. Ton carnet d'adresses est impressionnant.", "Six ans de mondanités. Tout le monde veut t'inviter.", "Dix ans de cocktails. Tu es un habitué de la haute société."], click: "Une conversation lors d'une soirée ouvre toutes les portes. Ton aura grandit." },
  arts: { key: "creatif", stat: "creatif", spill: { charme: 0.5, bonheur: 0.5 }, ic: "🎨", milestone: ["Trois ans de pratique. Ton style se dessine.", "Six ans d'art. Tu as un style reconnaissable.", "Dix ans de création. On parle de toi dans le milieu."], click: "Une idée géniale te traverse. Ta créativité bondit." },
};
const GRAND_BETA = { immo: 0.3, entreprise: 0.45, art: 0.55, or: -0.5, voiture: 0 };
const MARKET_BETA = { etf: 1, actions: 1.3, matieres: 0.6, crypto: 1.8, levier: 2, startup: 0.5, pierre: 0.25, art: 0.5 };
// Mode cinq ans par cinq ans, repère les scènes clés. Ce code vivait dans un fichier à part, regroupé ici pour garder moins de fichiers.
const KS = (() => {
// ============================================================
// Mode 5 ans par 5 ans. Repère les scènes qui changent vraiment une vie.
// Une scène est clé si elle est marquée key, ou si ses issues touchent
// beaucoup de choses d'un coup (métier, couple, justice, déménagement...).
// ============================================================
const STRUCT = new Set(["job", "quit", "fire", "promote", "demote", "retire", "prison", "record", "born", "adopt", "becomes", "drop", "kill", "item", "sell", "loseItem", "empire", "placer", "spe", "dipl", "school", "city", "home", "lifestyle", "pro", "sale", "escape", "org", "die", "free"]);
const STATS = ["sante", "bonheur", "intel", "charme", "sport", "repute"];

function fxScore(fx) {
  if (!fx) return 0;
  let s = 0;
  for (const k of Object.keys(fx)) {
    const v = fx[k];
    if (STRUCT.has(k)) s += 3;
    else if (k === "argent" || k === "dette") s += typeof v === "number" ? Math.min(3, Math.abs(v) / 6000) : 1.5;
    else if (k === "flag" || k === "later" || k === "forced" || k === "next") s += 1.2;
    else if (STATS.includes(k)) s += typeof v === "number" ? Math.min(2, Math.abs(v) / 6) : 0.8;
    else if (k === "rel") s += 0.8;
  }
  return s;
}

const memo = new Map();
function stakes(e) {
  if (memo.has(e.id)) return memo.get(e.id);
  let best;
  if (e.key === true) best = 99;
  else if (e.key === false) best = 0;
  else if (typeof e.c === "function") best = 3;
  else {
    best = 0;
    for (const c of e.c || []) {
      const tot = (c.o || []).reduce((a, b) => a + (typeof b.w === "number" ? b.w : 0.5), 0) || 1;
      let sc = 0;
      (c.o || []).forEach((o) => { sc += (typeof o.w === "number" ? o.w : 0.5) * fxScore(o.fx) / tot; });
      best = Math.max(best, sc);
    }
  }
  memo.set(e.id, best);
  return best;
}

// level 0 très sélectif, 1 un peu plus large, 2 tout ce qui compte un peu
const THRESHOLDS = [3, 2, 1];
const isKey = (e, level) => stakes(e) >= THRESHOLDS[Math.min(level || 0, 2)];

return { stakes, isKey, THRESHOLDS };
})();
// Les caps de l'année accélérée. Chaque cap pousse certains groupes de choix pour le pilote automatique, g est la liste des groupes, w le poids
const CAPS = {
  carriere: { l: "Carrière", ic: "💼", d: "Études, travail, promotions", g: /^(travail|emploi|etudes|carriere|pro_)/, w: 2.2 },
  argent: { l: "Argent", ic: "💰", d: "Placements, affaires, richesse", g: /^(argent|casino)/, w: 2.2 },
  amour: { l: "Amour et famille", ic: "💞", d: "Couple, enfants, proches", g: /^(amour|famille|social)/, w: 2.2 },
  aventure: { l: "Aventure", ic: "🧭", d: "Voyages, sport, arts, folies", g: /^(voyage|sport|arts|lunaire|parcours|loisir)/, w: 2 },
  calme: { l: "Tranquillité", ic: "🌿", d: "Santé, repos, routine", g: /^(sante|culture|loisir)/, w: 1.6, routine: 3, avoid: /^(louche|casino|prison)/ },
};
const SHADY = ["magouille", "contrebande", "faux_diplome", "detournement", "sabotage_collegue", "incendie_assurance", "casse_bande", "evasion", "fausse_maladie", "fausses_montres", "pari_clandestin", "soiree_clandestine"];
const PROJECT_FLAGS = ["cherche_amour", "en_voyage", "fete_annee", "magouille_annee", "side_annee", "travail_acharne", "famille_annee", "formation_annee", "epargne_annee", "sport_annee", "soin_annee"];

const DEATH_CAUSES = {
  enfance: ["d'une chute de toboggan légendaire", "d'une maladie très rare", "d'une grippe qui a mal tourné", "d'une pneumonie fulgurante", "d'une allergie imprévue", "d'une fièvre qui ne descend pas"],
  ado: ["d'un accident de trottinette", "d'une chute en skate", "d'une maladie foudroyante", "d'une infection mal soignée", "d'un malaise pendant un cours de sport", "d'une leucémie fulgurante"],
  jeune: ["d'un accident de la route", "d'une maladie soudaine", "d'une chute en randonnée", "d'un cancer découvert trop tard", "d'une infection sévère", "d'un malaise cardiaque inattendu", "d'un lymphome agressif"],
  adulte: ["d'une crise cardiaque", "d'une longue maladie", "d'un surmenage fatal", "d'un cancer du poumon", "d'un cancer du pancréas", "d'une cirrhose", "d'une insuffisance rénale", "d'une infection pulmonaire sévère", "d'un cancer du sein", "d'un cancer de la prostate", "d'un diabète mal soigné", "d'un lymphome", "d'un AVC"],
  senior: ["de vieillesse, paisiblement", "dans son sommeil", "d'une grippe tenace", "d'un cœur fatigué", "en faisant la sieste au soleil", "d'une pneumonie", "d'un cancer", "d'une insuffisance cardiaque", "d'une maladie neurodégénérative", "d'une insuffisance respiratoire", "d'une attaque cérébrale", "d'une infection urinaire non soignée", "de ses nombreuses années, entouré de ses proches"],
};

function incomeTax(s) {
  const br = [[18000, 0.12], [45000, 0.27], [110000, 0.38], [Infinity, 0.47]];
  let t = 0, prev = 0;
  for (const [lim, r] of br) { if (s > prev) t += (Math.min(s, lim) - prev) * r; prev = lim; }
  return Math.round(t);
}

class Game {
  constructor(opts) {
    this.settings = settingsLib.normalize(opts.settings);
    this.rng = opts.rng || Math.random;
    this.clock = opts.clock || (() => Date.now());
    this.timeScale = opts.timeScale || 1;
    this.players = [];
    this.gazette = [];
    this.offers = [];
    this.mailbox = [];
    this.loans = [];
    this.companies = [];
    this.bonds = {};
    this.group = null;
    this.minigames = require("./minigames");
    this.minis = [];
    this.round = 0;
    this.phase = "lobby";
    this.deadline = 0;
    this.chat = [];
    this.history = [];
    this.startAge = 8;
    this.step = (this.settings.pace === "biennal" || this.settings.pace === "quinquennal") ? 2 : 1;
    this.keyCount = Number(this.settings.keyCount) || 2;
    this.age = this.startAge;
    this.endedReason = null;
    (opts.players || []).forEach((info, seat) => this.players.push(this._newChar(info, seat)));
  }

  // ---------- compatibilité avec les anciennes parties sauvegardées ----------
  // Appelée à la restauration d'une partie. Elle met l'état à niveau sans jamais planter, chaque ajout de mise à jour y déclare sa conversion.
  migrateState() {
    const out = [];
    (this.players || []).forEach((p) => {
      if (!p) return;
      if (p.gift && !R.GIFTS[p.gift]) p.gift = GF.fix(p.gift);
      if (p.bot && !p.persona) p.persona = PERSO.roll(this.rng);
      // Miser sur quelqu'un n'existe plus, les parts sont rachetées à leur valeur actuelle
      if (Array.isArray(p.assets)) {
        const old = p.assets.filter((a) => a && a.destin);
        if (old.length) {
          const v = Math.round(old.reduce((t, a) => t + (Number(a.value) || 0), 0));
          p.cash = (Number(p.cash) || 0) + v;
          p.assets = p.assets.filter((a) => a && !a.destin);
          if (v > 0) (p.yearLog = p.yearLog || []).push("🎯 Miser sur quelqu'un n'existe plus, tes parts ont été rachetées pour " + C.fmt(v) + ".");
        }
      }
      delete p.goal;
      if (p.mem) delete p.mem.destinBets;
      if (Array.isArray(p.queue)) p.queue = p.queue.filter((q) => q && !/^destin_proche/.test(q.id) && (q.id.indexOf("sys:") === 0 || kit.byId[q.id]));
      if (Array.isArray(p.forced)) p.forced = p.forced.filter((f) => f && !/^destin_proche/.test(f.id));
    });
    if (!Array.isArray(this.mailbox)) this.mailbox = [];
    if (this.settings) {
      if (this.settings.pace === "quinquennal") this.settings.pace = "biennal";
      this.step = this.settings.pace === "biennal" ? 2 : 1;
      this.keyCount = Math.max(1, Math.min(4, Number(this.settings.keyCount) || 2));
      delete this.settings.goals;
      if (this.settings.ending === "objectif") this.settings.ending = "vote";
    }
    return out;
  }

  // ---------- création ----------
  _newChar(info, seat) {
    const rng = this.rng;
    const gender = info.gender === "f" ? "f" : "m";
    const giftIds = Object.keys(R.GIFTS);
    const gift = this.settings.giftMode === "chaos" ? giftIds[Math.floor(rng() * giftIds.length)] : GF.fix(info.gift);
    const chaos = (v, opts) => (v === "chaos" ? opts[Math.floor(rng() * opts.length)] : v);
    const cfg = {
      startClass: chaos(this.settings.startClass, ["modeste", "moyenne", "aisee"]),
      danger: chaos(this.settings.danger, ["douce", "normal", "dure"]),
      loufoque: Number(chaos(this.settings.loufoque, ["0", "1", "2", "3"])),
    };
    const j = () => Math.floor(rng() * 7) - 3;
    const p = {
      seat, name: info.name, gender, bot: !!info.bot, auto: false, gift, cfg, persona: info.bot ? PERSO.roll(rng) : null,
      life: { income: 0, expenses: 0, gains: 0, losses: 0 },
      avatar: info.avatar || { acc: "🎩", color: "#c9a13b" },
      age: this.age, alive: true, death: null, dying: null,
      stats: { sante: 78 + j(), bonheur: 62 + j(), intel: 45 + j(), charme: 45 + j(), sport: 40 + j(), repute: 50 },
      traits: { courage: 50, bonte: 50, ambition: 50, sociable: 50, honnete: 50, creatif: 50, prudent: 50 },
      cash: 0, debt: 0, assets: [], assetSeq: 0,
      job: null, jobHistory: [], exp: {}, yearsWorked: 0, retired: false, pension: 0,
      school: { phase: "primaire", grade: 55, diplomas: ["aucun"], edu: 0, endAge: null, track: null },
      npcs: [], flags: {}, flagTtl: {}, queue: [], seen: {}, lastTag: null, badges: {}, bande: ({ off: 0, parfois: 0.4, souvent: 0.8, partout: 0.95 })[this.settings.bande] || 0,
      lifestyle: "normal", home: "parents", city: pick(rng, POOLS.villes),
      partner: null, prison: null, record: 0, heir: null,
      wealthHistory: [], journal: [], yearLog: [],
      plan: null, ready: false, scene: null, eventsLeft: 0, eventsDone: false, report: null,
      botAt: 0, missed: 0, pendingEvents: [],
      mem: { peakNet: 0, richYears: 0, poorYears: 0, bigLossAt: null, ruinedAt: null, divorces: 0, kidsLost: 0, jailYears: 0, fired: 0, tracksTried: {} }, arcs: {}, forced: [], lifeSeen: {}, lifeDone: {}, lifeOffer: [], socialOffer: [], project: null,
    };
    GF.applyStart(p);
    const cls = cfg.startClass;
    p.birth = require("./naissance").roll(this, p, cls); p.cash = p.birth.cash;
    p.flags["classe_" + cls] = 1;
    // la famille
    const nm = (n) => n;
    C.addNpc(p, rng, "mere", { gender: "f", age: this.age + C.rint(rng, 26, 36), close: C.rint(rng, 55, 85) });
    C.addNpc(p, rng, "pere", { gender: "m", age: this.age + C.rint(rng, 27, 38), close: C.rint(rng, 45, 80) });
    const sibs = rng() < 0.55 ? (rng() < 0.3 ? 2 : 1) : 0;
    for (let i = 0; i < sibs; i++) C.addNpc(p, rng, "sibling", { age: this.age + C.rint(rng, -4, 4) });
    C.addNpc(p, rng, "bestfriend", { age: this.age, close: C.rint(rng, 60, 85) });
    C.addNpc(p, rng, "friend", { age: this.age });
    C.addNpc(p, rng, "rival", { age: this.age, close: C.rint(rng, 5, 30) });
    C.addNpc(p, rng, "teacher", { age: C.rint(rng, 30, 58), close: C.rint(rng, 30, 60) });
    if (rng() < 0.3) C.addNpc(p, rng, "pet", { name: pick(rng, ["Pistache", "Biscotte", "Noisette", "Réglisse", "Gaufrette"]), age: 2, close: 85 });
    require("./naissance").tell(this, p, cls);
    // les autres joueurs sont dans la même classe
    return p;
  }

  alivePlayers() { return this.players.filter((p) => p.alive); }
  controlled(p) { return p.bot || p.auto; }

  // Un joueur reprend en cours de route la vie d'un robot ou d'un joueur parti. Le personnage reste le même.
  takeOver(seat) {
    const p = this.players[seat];
    if (!p || !p.alive) return;
    p.bot = false; p.auto = false; p.missed = 0;
    if (this.phase === "agenda" && !p.ready) {
      if (p.age >= 18) PL.ensureOffers(this, p);
      p.socialOffer = this.alivePlayers().length > 1 && social.offerActions ? social.offerActions(this, p, true) : [];
    }
  }
  timerMs(k) { const s = R.TIMERS[this.settings.timer]; return s ? s * 1000 * k * this.timeScale : 0; }
  now() { return this.clock(); }

  // ---------- Gazette (nouvelles publiques) ----------
  news(p, text, kind) {
    this.gazette.push({ age: this.age, round: this.round, seat: p ? p.seat : null, text, kind: kind || "info" });
    if (this.gazette.length > 400) this.gazette.shift();
  }

  // ---------- démarrage ----------
  start() {
    this.players.forEach((p) => BR.imprint(this, p));
    this.round = 0;
    this.age = this.startAge;
    this.news(null, "🎓 La rentrée ! " + this.players.map((p) => p.name).join(", ") + " entrent dans la même classe, à " + this.startAge + " ans.", "start");
    this._beginRound();
  }

  // Un humain mort, quel que soit son âge, reprend la vie d'une IA au hasard. Sa partie d'origine reste celle qui compte.
  _relayCheck() {
    if (!this.relay) { this.relay = {}; this.relayOf = {}; }
    this.players.forEach((h) => {
      if (h.bot || h.alive || h.relayDone || !h.death || h.death.survivor) return;
      h.relayDone = true;
      const cands = this.alivePlayers().filter((q) => q.bot && q.relayOf === undefined);
      if (!cands.length) return;
      const q = cands[Math.floor(this.rng() * cands.length)];
      q.bot = false; q.auto = false; q.relayOf = h.seat; q.missed = 0; q.ready = false;
      this.relay[h.seat] = q.seat; this.relayOf[q.seat] = h.seat;
      q.botAt = this.now() + 500;
      this.news(q, "🎭 " + h.name + " prend la suite de la vie de " + q.name + ".");
    });
  }

  _relayEnd() {
    if (!this.relay) return;
    Object.values(this.relay).forEach((s) => { const q = this.players[s]; if (q) { q.bot = true; q.auto = false; } });
    this.relay = {};
  }

  _beginRound() {
    this._relayCheck();
    this.age = this.startAge + this.round;
    this._economy();
    if (!this.alivePlayers().length) return this._finishGame("allDead");
    const cap = this.settings.ageCap;
    const capAge = cap === "none" ? 9999 : Number(cap);
    if (this.age > capAge || this.age > 111) return this._finishGame(this.age > 111 ? "age" : "cap");
    this.alivePlayers().forEach((p) => {
      p.age = this.age;
      if (p.prison && p.job && !/prison|détenu/i.test(p.job.title || "")) { p.jobHistory.push({ title: p.job.title, track: p.job.track, from: p.job.since, to: p.age, why: "prison" }); p.job = null; } // garde-fou, un détenu n'a pas son ancien poste
      { const PO0 = require("./pouvoir"); // garde-fou, un ministre ou un président a toujours son poste, et un retraité n'a plus de mandat
        if (PO0.holdsTop(p) && p.retired) PO0.leave(this, p, "fin");
        else if (PO0.holdsTop(p) && !p.job && !p.prison && PO0.OFFICES[p.pol.office].job !== undefined) { try { require("./fx").hire(p, "politique", PO0.OFFICES[p.pol.office].job); } catch (e) { /* métier absent */ } } }
      if (p.flags.cherche16 && p.age >= 16) { delete p.flags.cherche16; if (!p.job && !p.retired && !p.prison) p.forced.push({ id: "sys:jobhunt" }); }
      p.plan = null; p.draft = null; p.ready = false; p.scene = null; p.eventsDone = false; p.report = null;
      RC.newYear(p);
      p.botAt = this.now() + 300 + Math.floor(this.rng() * 900) * this.timeScale;
      p.keyLeft = this.step > 1 ? this.keyCount : 0;
      this._rollFate(p);
      p.lifeOffer = life.offer(this, p);
      p.proOffer = life.offerPro(this, p);
      EXC.rollOffers(this, p);
      if (!p.bot && p.age >= 18) PL.ensureOffers(this, p);
      p.socialOffer = this.alivePlayers().length > 1 && social.offerActions ? social.offerActions(this, p, !p.bot) : [];
    });
    this.offers = [];
    this.group = null;
    this.minis = []; this.miniHold = 0; this.lives = []; this.liveHold = 0;
    this.phase = "agenda";
    const ms = this.timerMs(0.9);
    this.deadline = ms ? this.now() + ms + 8000 * this.timeScale : 0;
    this.alivePlayers().forEach((p) => {
      if (p.prison) { /* peut quand même choisir un projet de prison */ }
    });
  }

  // L'économie de l'année. Chacun place son argent de son côté. Seuls de rares krachs touchent tout le monde d'un coup.
  _economy() {
    const e = this.eco = this.eco || { zero: 0, recession: 0 };
    const rng = this.rng;
    this.bigCrash = false; this.bubblePop = false; this.cryptoShift = 0;
    const mr = rng();
    this.market = mr < 0.05 ? -(0.22 + rng() * 0.25) : 0;
    if (this.market < 0) this.news(null, "📉 Krach boursier. Les marchés plongent pour tout le monde.", "eco");
    // grand krach, très rare, puis récession
    if (e.recession > 0) { e.recession--; this.market = Math.min(this.market, -0.06 - rng() * 0.08); }
    else if (rng() < 0.015) {
      this.bigCrash = true; this.market = -(0.38 + rng() * 0.27); e.recession = 1 + Math.floor(rng() * 2);
      this.news(null, "💥 GRAND KRACH. Les places financières s'effondrent, l'immobilier et les entreprises trinquent, seul l'or brille.", "eco");
    }
    require("./monde").economy(this);
  }

  // Les habitudes installent des qualités. Plus on répète le même choix d'année en année, plus ça se voit, avec des paliers et parfois un déclic.
  _habit(p, pr, rep) {
    const H = HABITS[pr.id];
    p.habits = p.habits || {};
    if (!H) return;
    const e = p.habits[H.key] = p.habits[H.key] || { streak: 0, last: -9, total: 0 };
    e.streak = this.round - e.last <= 2 ? e.streak + 1 : 1;
    e.last = this.round; e.total++;
    const rng = this.rng;
    const bump = (k, d) => { if (!d) return; if (k in p.stats) p.stats[k] = C.clamp(p.stats[k] + d, 0, 100); else if (k in p.traits) p.traits[k] = C.clamp(p.traits[k] + d, 0, 100); };
    // effet de la régularité, un peu plus fort chaque année de suite
    if (e.streak >= 2) { Object.keys(H.spill).forEach((k) => bump(k, Math.round(H.spill[k] * Math.min(e.streak, 4) / 2))); }
    // paliers
    if ([3, 6, 10].includes(e.streak)) {
      const big = e.streak === 3 ? 3 : e.streak === 6 ? 5 : 7;
      bump(H.stat, big); Object.keys(H.spill).forEach((k) => bump(k, Math.ceil(big * 0.7 * H.spill[k])));
      rep.lines.push(H.ic + " " + H.milestone[e.streak === 3 ? 0 : e.streak === 6 ? 1 : 2]);
      p.journal.push({ age: p.age, text: H.milestone[e.streak === 3 ? 0 : e.streak === 6 ? 1 : 2], ic: H.ic, tag: "habitude" });
      if (H.flag) { p.flags[H.flag] = 1; p.flagTtl[H.flag] = 6; }
    } else if (rng() < Math.min(0.5, 0.08 + 0.06 * (e.streak - 1))) {
      // déclic : un progrès soudain bien plus grand que d'habitude
      const gain = C.rint(rng, 5, 10);
      bump(H.stat, gain); Object.keys(H.spill).forEach((k) => bump(k, Math.round(gain * 0.6 * H.spill[k])));
      rep.lines.push("💥 " + H.click);
      if (H.flag) { p.flags[H.flag] = 1; p.flagTtl[H.flag] = 6; }
    }
  }

  // La mémoire de la vie, pour que les choix d'aujourd'hui tiennent compte de ce qui s'est passé il y a des années
  _remember(p, rep) {
    const m = p.mem; const nw = rep.netAfter;
    m.peakNet = Math.max(m.peakNet, nw);
    if (nw > 1000000) m.richYears++;
    if (nw < 2000) m.poorYears++;
    if (rep.netBefore > 60000 && nw < rep.netBefore * 0.6) m.bigLossAt = p.age;
    if (nw < 0 && !m.inRuin) { m.ruinedAt = p.age; m.inRuin = true; }
    if (nw >= 0) m.inRuin = false;
    if (p.prison) m.jailYears++;
    if (p.job) m.tracksTried[p.job.track] = (m.tracksTried[p.job.track] || 0) + 1;
    const kids = p.npcs.filter((n) => n.kind === "child" && !n.alive).length;
    m.kidsLost = Math.max(m.kidsLost, kids);
  }

  // Le destin frappe parfois (perte d'argent, coup dur familial, bonne surprise). Plus on a à perdre, plus il y a de prises.
  _rollFate(p) {
    if (p.age < 16 || p.prison || p.retired && p.age > 90) return;
    if (p.lastFate !== undefined && this.round - p.lastFate < 3) return;
    const nw = C.netWorth(p);
    let prob = 0.12;
    if (nw > 80000) prob += 0.02;
    if (nw > 300000) prob += 0.03;
    if (nw > 1000000) prob += 0.04;
    if (nw > 4000000) prob += 0.04;
    if (nw < 3000) prob += 0.02;
    if (this.rng() >= prob) return;
    const pool = kit.EVENTS.filter((e) => e.shock && this._eligible(p, e));
    if (!pool.length) return;
    // plus on est riche, moins les bonnes surprises dépendent d'un hasard pur (elles ciblent les petits patrimoines via leurs conditions)
    const ws = pool.map((e) => (e.w === undefined ? 5 : e.w));
    let r = this.rng() * ws.reduce((a, b) => a + b, 0), pick = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) { pick = pool[i]; break; } }
    p.forced.push({ id: pick.id });
    p.lastFate = this.round;
  }

  // ---------- boucle ----------
  tick() {
    const t = this.now();
    let changed = false;
    if (this.phase === "agenda") {
      for (const p of this.alivePlayers()) {
        if (!p.ready && this.controlled(p) && t >= p.botAt) { this._botAgenda(p); changed = true; }
      }
      const all = this.alivePlayers().every((p) => p.ready);
      if (all || (this.deadline && t >= this.deadline)) { this._closeAgenda(); changed = true; }
    } else if (this.phase === "respond") {
      for (const o of this.offers.filter((o) => o.status === "pending")) {
        const tp = this.players[o.to];
        if (this.controlled(tp) && t >= tp.botAt) { social.botRespond(this, o); changed = true; }
      }
      const pend = this.offers.some((o) => o.status === "pending");
      if (!pend || (this.deadline && t >= this.deadline)) { this._closeRespond(); changed = true; }
    } else if (this.phase === "mini") {
      if (this.minigames.tick(this, t)) changed = true;
      if (!this.minigames.pending(this)) { this._afterMini(); changed = true; }
    } else if (this.phase === "live") {
      if (LIVE.tick(this, t)) changed = true;
      if (!LIVE.pending(this)) { this._afterLive(); changed = true; }
    } else if (this.phase === "group") {
      if (social.groupTick(this, t)) changed = true;
    } else if (this.phase === "event") {
      for (const p of this.alivePlayers()) {
        if (p.eventsDone) continue;
        const sc = p.scene;
        if (!sc) { this._nextScene(p); changed = true; continue; }
        const lateHuman = !this.controlled(p) && sc.deadline && t >= sc.deadline;
        if (sc.state === "choose" && ((this.controlled(p) && t >= p.botAt) || lateHuman)) {
          if (lateHuman && !this.turbo) { p.missed++; this._maybeAuto(p); }
          this._autoChoose(p); changed = true;
        } else if (sc.state === "result" && ((this.controlled(p) && t >= p.botAt) || (sc.deadline && t >= sc.deadline))) {
          this._continueScene(p); changed = true;
        }
      }
      if (this.alivePlayers().every((p) => p.eventsDone)) { this._closeEvents(); changed = true; }
    } else if (this.phase === "review") {
      if (this._reviewTick(t)) changed = true;
    } else if (this.phase === "recap") {
      for (const p of this.alivePlayers()) if (!p.ready && this.controlled(p) && t >= p.botAt) { p.ready = true; changed = true; }
      const all = this.alivePlayers().every((p) => p.ready);
      if (all || (this.deadline && t >= this.deadline)) { this._advance(); changed = true; }
    }
    return changed;
  }

  _maybeAuto(p) { if (p.missed >= 3 && !p.bot && !this.turbo) p.auto = true; }

  // ---------- agenda ----------
  // Les choix de l'année pour ce joueur, déjà décrits, avec l'année tranquille toujours en dernier
  availableProjects(p) {
    const list = (p.lifeOffer || []).map((id) => life.describe(this, p, id)).filter(Boolean);
    list.push(life.describe(this, p, "routine"));
    return list;
  }

  // Les options de l'onglet Professionnel, décrites, sans "aucune" (elle se choisit en ne cliquant rien)
  availablePro(p) {
    return (p.proOffer || []).map((id) => life.describe(this, p, id)).filter(Boolean);
  }

  // Démission à tout moment de l'agenda, sans passer par les choix de vie. Le salaire de l'année est perdu.
  quitJob(seat) {
    const p = this.players[seat];
    if (!p || !p.alive || this.phase !== "agenda" || p.ready) return { ok: false, error: "Pas le moment." };
    if (!p.job) return { ok: false, error: "Tu n'as pas d'emploi à quitter." };
    if (p.prison) return { ok: false, error: "Impossible depuis la prison." };
    const title = p.job.title, years = p.age - p.job.since;
    FX.applyFx(this, p, { quit: true, bonheur: years >= 3 ? 1 : 3 }, null);
    if (years < 1) FX.applyFx(this, p, { repute: -2 }, null);
    p.mem.quits = (p.mem.quits || 0) + 1;
    p.proOffer = ["emploi_candidater"].concat((p.proOffer || []).filter((id) => id !== "emploi_candidater"));
    p.yearLog.push("🚪 Tu quittes ton poste de " + title.toLowerCase() + ". Tu ne toucheras pas de salaire cette année.");
    p.journal.push({ age: p.age, text: "Tu as quitté ton emploi de " + title.toLowerCase() + ".", ic: "🚪", tag: "travail" });
    if (p.plan && p.plan.project && !(p.lifeOffer || []).includes(p.plan.project)) p.plan = null;
    if (p.plan && p.plan.pro && !(p.proOffer || []).includes(p.plan.pro)) p.plan.pro = null;
    return { ok: true };
  }

  // Construit le plan de l'année à partir de ce que le joueur a choisi. Utilisé pour la validation et pour le brouillon.
  _buildPlan(p, plan, strict) {
    plan = plan || {};
    const avail = this.availableProjects(p);
    let project = avail.find((x) => x.id === plan.project);
    if (!project) project = avail.find((x) => x.id === "routine");
    let act = null;
    if (plan.social && plan.social.kind) {
      const v = social.validate(this, p, plan.social);
      if (!v.ok) { if (strict) return { ok: false, error: v.error }; }
      else act = v.action;
    }
    let pro = null;
    if (plan.pro) {
      const pp = this.availablePro(p).find((x) => x.id === plan.pro);
      if (pp) pro = pp.id;
      else if (strict) return { ok: false, error: "Cette option professionnelle n'est plus disponible." };
    }
    let proche = null;
    if (plan.proche && plan.proche.npc) {
      const v = PROCHE.validate(this, p, plan.proche);
      if (v.ok) proche = v.sel; else if (strict) return { ok: false, error: v.error || "Action impossible." };
    }
    let company = null;
    if (plan.company && plan.company.co) {
      const v = SOC.validate(this, p, plan.company);
      if (v.ok) company = v.sel; else if (strict) return { ok: false, error: v.error || "Action impossible pour la société." };
    }
    let gestion = null;
    if (Array.isArray(plan.gestion) && plan.gestion.length) gestion = GEST.validate(this, p, plan.gestion).sel;
    const exc = plan.exc ? EXC.validate(this, p, plan.exc) : null;
    const cell = Array.isArray(plan.cell) && plan.cell.length ? CELL.validate(this, p, plan.cell) : null;
    const cap = CAPS[plan.cap] ? plan.cap : (p.cap || null);
    if (cap) p.cap = cap;
    return { ok: true, plan: { project: project.id, social: act, pro, proche, company, gestion, cell, exc, cap } };
  }

  submitAgenda(seat, plan) {
    const p = this.players[seat];
    if (!p || !p.alive || this.phase !== "agenda" || p.ready) return { ok: false };
    const b = this._buildPlan(p, plan, true);
    if (!b.ok) return b;
    p.plan = b.plan; p.draft = null;
    this._noteHabit(p, "plan", b.plan);
    p.ready = true; p.missed = 0; p.auto = p.auto && p.bot;
    return { ok: true };
  }

  // Le brouillon garde les clics du joueur. Si le chrono s'arrête avant qu'il valide, ce brouillon devient son année.
  saveDraft(seat, plan) {
    const p = this.players[seat];
    if (!p || !p.alive || this.phase !== "agenda" || p.ready) return { ok: false };
    if (!plan || typeof plan !== "object") return { ok: false };
    const clean = { project: String(plan.project || "").slice(0, 60), pro: plan.pro ? String(plan.pro).slice(0, 60) : null };
    if (plan.social && plan.social.kind) clean.social = Object.assign({}, plan.social, { kind: String(plan.social.kind).slice(0, 60) });
    if (plan.proche && plan.proche.npc) clean.proche = { npc: String(plan.proche.npc).slice(0, 40), act: String(plan.proche.act || "").slice(0, 40) };
    if (plan.company && plan.company.co) clean.company = { co: String(plan.company.co).slice(0, 40), act: String(plan.company.act || "").slice(0, 40), amount: Number(plan.company.amount) || 0 };
    if (plan.exc && plan.exc.id) clean.exc = { id: String(plan.exc.id).slice(0, 40), target: plan.exc.target === null || plan.exc.target === undefined ? null : Number(plan.exc.target) };
    if (Array.isArray(plan.cell)) clean.cell = plan.cell.slice(0, 8).map((x) => String(x).slice(0, 30));
    if (Array.isArray(plan.gestion)) clean.gestion = plan.gestion.slice(0, 20).map((x) => ({ asset: String(x.asset || "").slice(0, 20), act: String(x.act || "").slice(0, 30) }));
    p.draft = clean;
    return { ok: true };
  }

  // Mémoire des habitudes du joueur humain. Sert au pilote automatique du mode accéléré, pour qu'il joue comme lui.
  _noteHabit(p, kind, v) {
    if (p.bot) return;
    const h = p.hab || (p.hab = { proj: {}, grp: {}, pro: {}, risk: 0, n: 0, invest: {}, social: 0, years: 0 });
    if (kind === "plan") {
      h.years++;
      h.proj[v.project] = (h.proj[v.project] || 0) + 1;
      const pr = life.byId[v.project]; if (pr && pr.grp) h.grp[pr.grp] = (h.grp[pr.grp] || 0) + 1;
      if (v.pro) { h.pro[v.pro] = (h.pro[v.pro] || 0) + 1; const pp = life.byId[v.pro]; if (pp && pp.grp) h.grp[pp.grp] = (h.grp[pp.grp] || 0) + 1; }
      if (v.social || v.proche) h.social++;
    } else if (kind === "choice") {
      h.n++; h.risk += (v.risk || 0);
    }
  }
  _habRisk(p) { const h = p.hab; return h && h.n >= 3 ? h.risk / h.n : 1; }
  // un joueur est piloté quand l'accélération joue à sa place ou qu'il est absent
  _piloted(p) { return !p.bot && (this.turbo || p.auto); }

  // Gère l'argent à sa place, avec des placements dans ses habitudes
  // les robots blanchissent une partie de leur liquide caché quand il devient gros
  _botLaunder(p) {
    const d = JU.dirty(p);
    if (d < 8000 || this.rng() < 0.35) return;
    const ch = this.rng() < 0.5 ? "resto" : this.rng() < 0.6 ? "immo" : "facade";
    const r = this.finance(p.seat, { op: "launder", channel: ch, amount: Math.round(d * 0.5) });
    if (!r.ok && ch !== "resto") this.finance(p.seat, { op: "launder", channel: "resto", amount: Math.round(d * 0.5) });
  }
  _pilotFinance(p) {
    const h = p.hab;
    const cost = Math.max(6000, (p.lastNetSalary || 0) * 0.5);
    const liq = p.assets.filter((a) => a.pool && a.value > 0);
    if (p.cash < 800 && liq.length) {
      const a = liq.slice().sort((x, y) => y.value - x.value)[0];
      this.finance(p.seat, { op: "withdraw", id: a.id, amount: Math.min(a.value, Math.max(2000, cost * 0.5)) });
    }
    if (p.debt > 0 && p.cash > cost * 2 + p.debt * 0.2) this.finance(p.seat, { op: "repay", amount: Math.min(p.debt, Math.floor(p.cash - cost)) });
    const spare = p.cash - cost * 1.5;
    if (spare > 5000) {
      const risk = this._habRisk(p);
      const used = h && Object.keys(h.invest || {}).sort((a, b) => h.invest[b] - h.invest[a])[0];
      const kind = used || (risk >= 1.8 ? "actions" : risk >= 1 ? "etf" : "livret");
      this.finance(p.seat, { op: "invest", kind, amount: Math.floor(spare * (risk >= 1.8 ? 0.5 : 0.35)) });
    }
  }

  _botAgenda(p, silent) {
    const rng = this.rng;
    const careful = (!!silent || this._piloted(p)) && !p.bot;
    const ST0 = BR.sid(this, p), AI = ST0 === "sage" ? { shady: 0.12, ill: 0.1 } : ST0 === "enfer" ? { shady: 4, ill: 3.5 } : { shady: 2.5, ill: 2 };
    AI.shady *= PERSO.f(p, "shady", 1); AI.ill *= PERSO.f(p, "ill", 1);
    const riskOk = careful && this._habRisk(p) >= 2 ? 0.12 : 0;
    const avail = this.availableProjects(p).filter((x) => !SHADY.includes(x.id) || (!careful && rng() < Math.min(0.85, 0.15 * AI.shady)) || rng() < riskOk);
    // les robots aiment avancer dans leur parcours (examen, rendez-vous, candidature)
    const H = careful ? p.hab : null;
    const habW = (x) => { if (!H) return 1; const gsum = Math.max(1, Object.values(H.grp).reduce((a, b) => a + b, 0)); return 1 + Math.min(3, (H.proj[x.id] || 0) * 0.8) + 3 * ((H.grp[x.grp] || 0) / gsum); };
    const CP = silent ? CAPS[p.cap] : null;
    const capW = (x) => (!CP ? 1 : (CP.g.test(x.grp || "") ? CP.w : 1) * (CP.avoid && CP.avoid.test(x.grp || "") ? 0.3 : 1) * (CP.routine && x.id === "routine" ? CP.routine : 1));
    const ws = avail.map((x) => capW(x) * habW(x) * PERSO.grpWeight(p, x.grp) * GIFTS_M.pull(p, x) * (x.step ? 3 : 1) * (/mafia|monter_en_grade|prendre_la_tete|cartel_|pari_fou/.test(x.id) ? AI.ill * 1.5 : 1) * (x.id === "routine" ? 0.3 : 1) * (x.cost && x.cost > p.cash * 0.5 ? 0.3 : 1) * (p.bot ? BR.projectWeight(this, p, x) : 1));
    let r = rng() * ws.reduce((a, b) => a + b, 0), pr = avail[avail.length - 1];
    if (p.bot) pr = BR.sample(this, avail.map((x, i) => ({ x, w: ws[i] })), (y) => y.w, 1 + (BR.styleOf(this, p).sharp - 1) * 0.5).x;
    else for (let i = 0; i < avail.length; i++) { r -= ws[i]; if (r <= 0) { pr = avail[i]; break; } }
    // pendant les années silencieuses, on garde le cap choisi par le joueur quand c'est encore possible
    const keep = (silent || careful) && p.lastPick && p.lastPick.project ? avail.find((x) => x.id === p.lastPick.project && x.id !== "routine") : null;
    if (keep && rng() < 0.6) pr = keep;
    // le bot gère un peu son argent
    this._botLaunder(p);
    if (p.bot) PL.botPlay(this, p);
    if (careful) this._pilotFinance(p); else { if (p.cash > 8000 && rng() < 0.4) social.botFinance(this, p); }
    let act = null;
    if ((!silent || p.bot) && this.alivePlayers().length > 1 && rng() < (careful ? 0.45 : social.botActChance(this, p)) * PERSO.f(p, "act", 1)) act = social.botAction(this, p, careful);
    // et une option professionnelle dans la plupart des années
    let pro = null;
    const opts = this.availablePro(p).filter((x) => (!SHADY.includes(x.id) || (!careful && rng() < Math.min(0.85, 0.2 * AI.shady))) && !(careful && x.ill) && !(x.cost && x.cost > p.cash * 0.6));
    if (opts.length && p.bot && rng() < (BR.isHell(this, p) ? 0.97 : 0.9)) {
      pro = BR.pickPro(this, p, opts).id;
    } else if (opts.length && rng() < 0.75) {
      const w = opts.map((x) => (x.step ? 3 : 1) * (x.ill ? (p.traits.honnete < 45 ? 1 : 0.25) * AI.ill : 1));
      let r2 = rng() * w.reduce((a, b) => a + b, 0), pick = opts[opts.length - 1];
      for (let i = 0; i < opts.length; i++) { r2 -= w[i]; if (r2 <= 0) { pick = opts[i]; break; } }
      pro = pick.id;
    }
    const keepPro = (silent || careful) && p.lastPick && p.lastPick.pro ? opts.find((x) => x.id === p.lastPick.pro) : null;
    if (keepPro && rng() < 0.6) pro = keepPro.id;
    let proche = null;
    if (!careful || rng() < 0.3) proche = PROCHE.botPick(this, p, careful);
    const company = SOC.botPick(this, p);
    p.plan = { project: pr.id, social: act, pro, proche, company, gestion: GEST.botPick(this, p), cell: p.prison ? CELL.botPick(this, p) : null, exc: EXC.botPick(this, p) };
    p.ready = true;
  }

  _closeAgenda() {
    const alive = this.alivePlayers();
    alive.forEach((p) => {
      if (!p.plan) {
        // joueur trop lent : on retient ses clics non validés, sinon une année tranquille
        const b = p.draft && !this.controlled(p) ? this._buildPlan(p, p.draft, false) : null;
        if (b && b.ok && (b.plan.project !== "routine" || b.plan.social || b.plan.pro || b.plan.proche || b.plan.company || (b.plan.gestion && b.plan.gestion.length) || (b.plan.cell && b.plan.cell.length) || b.plan.exc)) {
          p.plan = b.plan;
          p.yearLog.push("⏱️ Le temps était écoulé. Tes choix non validés ont été retenus pour cette année.");
          p.missed = 0;
        } else if (this.turbo && !p.bot) {
          // l'accélération joue pour lui, dans ses habitudes
          this._botAgenda(p, false);
        } else {
          p.plan = { project: "routine", social: null, pro: null };
          if (!this.controlled(p) && !this.turbo) { p.missed++; this._maybeAuto(p); }
        }
      }
      p.draft = null;
      this._startPlan(p);
    });
    if (this.step > 1) alive.forEach((p) => { if (p.plan) p.lastPick = { project: p.plan.project, pro: p.plan.pro }; });
    RC.socialWindow(this, () => social.resolveActions(this));
    // le courrier reçu pendant l'année accélérée arrive avec les propositions de cette année
    (this.mailbox || []).forEach((m) => { const f = this.players[m.from], t = this.players[m.to]; if (f && t && f.alive && t.alive) this.offers.push({ id: 1000 + this.offers.length, from: m.from, to: m.to, a: m.a, status: "pending", mail: true }); });
    this.mailbox = [];
    const pend = this.offers.some((o) => o.status === "pending");
    if (pend) {
      this.phase = "respond";
      this.deadline = this.timerMs(0.6) ? this.now() + this.timerMs(0.6) : 0;
      this.alivePlayers().forEach((p) => { p.botAt = this.now() + 400 + Math.floor(this.rng() * 800) * this.timeScale; });
    } else this._afterRespond();
  }

  // Démarre le plan choisi d'un joueur pour l'année (paiement, projet, option professionnelle)
  _startPlan(p) {
    let pr = life.byId[p.plan.project] || life.ROUTINE;
    const cost = life.ev(pr, "cost", p, this) || 0;
    const illL = this._isIll(pr);
    if (cost) { if (JU.canPay(p, cost, illL)) { JU.pay(p, cost, illL); RC.tk(p, "dec", "Coût, " + (life.ev(pr, "l", p, this) || "ton choix de vie"), -cost); } else pr = life.ROUTINE; }
    this._startProject(p, pr);
    // l'option professionnelle de l'année, payée à part
    let pp = p.plan.pro ? life.byId[p.plan.pro] : null;
    if (pp) {
      const c2 = life.ev(pp, "cost", p, this) || 0;
      const illP = this._isIll(pp);
      if (c2) { if (JU.canPay(p, c2, illP)) { JU.pay(p, c2, illP); RC.tk(p, "dec", "Coût, " + (life.ev(pp, "l", p, this) || "ton option pro"), -c2); } else pp = null; }
    }
    p.projectPro = pp ? pp.id : null;
    if (pp) this._startProject(p, pp, true);
    if (p.plan.proche) PROCHE.run(this, p, p.plan.proche);
  }

  // une option qui relève de l'ombre se paie et rapporte en argent sale
  _isIll(pr) { return !!(pr && (pr.ill || (Array.isArray(pr.ctx) && pr.ctx.some((c) => c === "ombre" || c === "mafia")))); }

  _closeRespond() {
    social.expireOffers(this);
    this._afterRespond();
  }

  _afterRespond() {
    this.deadline = 0;
    LIVE.rollTable(this);
    if (this.minigames.pending(this)) { RC.winOpen(this, "Jeux à deux et mises entre joueurs"); this.minigames.open(this); return; }
    this._afterMini();
  }

  _afterMini() {
    this.deadline = 0;
    RC.winClose(this);
    if (LIVE.pending(this)) { RC.winOpen(this, "Enchères et procès entre joueurs"); LIVE.open(this); return; }
    this._afterLive();
  }

  _afterLive() {
    this.deadline = 0;
    RC.winClose(this);
    if (social.planGroup(this)) { RC.winOpen(this, "Scène collective entre joueurs"); this.phase = "group"; return; }
    this._startEvents();
  }

  _startProject(p, pr, isPro) {
    const hookFlags = { love: "cherche_amour", trip: "en_voyage", party: "fete_annee", scam: "magouille_annee", side: "side_annee", work: "travail_acharne", family: "famille_annee", formation: "formation_annee", save: "epargne_annee", gym: "sport_annee", care: "soin_annee" };
    if (pr.hook && hookFlags[pr.hook]) { p.flags[hookFlags[pr.hook]] = 1; p.flagTtl[hookFlags[pr.hook]] = 1; }
    if (!isPro) p.project = pr.id;
    p.lifeDone[pr.id] = this.round;
    this._planEcho(p, pr);
    if (pr.flag) { p.flags[pr.flag] = 1; p.flagTtl[pr.flag] = 1; }
    if (pr.scene) {
      const s = typeof pr.scene === "function" ? pr.scene(p, this) : pr.scene;
      (Array.isArray(s) ? s : [s]).forEach((f) => { if (f) p.forced.push(typeof f === "string" ? { id: f } : f); });
    }
  }

  // Un choix peut avoir un écho des années plus tard, avec la phrase « parce que tu as choisi ... »
  _planEcho(p, pr) {
    try {
      const pending = p.queue.filter((q) => /^echo_/.test(q.id));
      // un écho vient d'un vrai choix de vie. Pas de choix sans relief, et jamais plus de deux en attente
      if (pending.length >= 2 || p.prison || pr.id === "routine" || this.rng() > 0.3) return;
      const seen = p.seen || {};
      const all = kit.EVENTS.filter((e) => e.echo === pr.grp && !pending.some((q) => q.id === e.id));
      // une scène déjà vue dans cette vie ne revient que si toutes les autres du groupe ont été vues
      let cands = all.filter((e) => seen[e.id] === undefined);
      if (!cands.length) cands = all.filter((e) => this.round - seen[e.id] >= 15);
      if (!cands.length) return;
      const e = cands[Math.floor(this.rng() * cands.length)];
      const lab = typeof pr.l === "function" ? pr.l(p, this) : pr.l;
      const d = 2 + Math.floor(this.rng() * 8);
      p.queue.push({ id: e.id, at: p.age + d, slots: null, because: FX.becauseText(p, { choiceLabel: lab }, {}, d) });
    } catch (err) { /* un écho manqué ne bloque jamais l'année */ }
  }

  // ---------- finance (instantané pendant l'agenda) ----------
  finance(seat, op) {
    const p = this.players[seat];
    if (!p || !p.alive || this.phase !== "agenda" || p.ready) return { ok: false, error: "Pas le moment." };
    const num = (v) => Math.max(0, Math.floor(Number(v) || 0));
    switch (op.op) {
      case "invest": {
        const kind = op.kind; const amt = Math.min(num(op.amount), Math.floor(p.cash));
        if (!R.INVEST_KINDS.includes(kind) || amt < 100) return { ok: false, error: "Montant minimal 100 €." };
        let a = p.assets.find((x) => x.kind === kind && x.liquid !== false && x.pool);
        if (!a) { a = { id: "a" + (++p.assetSeq), kind, name: R.ASSET_KINDS[kind].l, value: 0, cost: 0, upkeep: 0, income: 0, pool: true }; p.assets.push(a); }
        p.cash -= amt; a.value += amt; a.cost += amt;
        if (!p.bot) { const hh = p.hab || (p.hab = { proj: {}, grp: {}, pro: {}, risk: 0, n: 0, invest: {}, social: 0, years: 0 }); hh.invest[kind] = (hh.invest[kind] || 0) + 1; }
        return { ok: true };
      }
      case "withdraw": {
        const a = p.assets.find((x) => x.id === op.id);
        if (!a || !a.pool) return { ok: false, error: "Placement introuvable." };
        const amt = Math.min(num(op.amount) || a.value, Math.floor(a.value));
        const fee = (R.ASSET_KINDS[a.kind] || {}).jackpot && a.kind === "startup" ? 0.1 : 0;
        a.value -= amt; p.cash += Math.round(amt * (1 - fee));
        if (a.value < 1) p.assets = p.assets.filter((x) => x !== a);
        return { ok: true };
      }
      case "sell": {
        const a = p.assets.find((x) => x.id === op.id);
        if (!a || a.pool) return { ok: false, error: "Bien introuvable." };
        if (a.partnerCompany) return { ok: false, error: "Une entreprise commune se liquide autrement." };
        p.cash += Math.round(a.value * 0.9);
        p.assets = p.assets.filter((x) => x !== a);
        p.yearLog.push("Tu as vendu " + a.name + " pour " + C.fmt(a.value * 0.9) + ".");
        return { ok: true };
      }
      case "auction": {
        const a = p.assets.find((x) => x.id === op.id);
        if (!a || a.pool || a.partnerCompany || a.onAuction) return { ok: false, error: "Ce bien ne peut pas être mis aux enchères." };
        if (this.alivePlayers().filter((q) => q !== p).length < 1) return { ok: false, error: "Il faut au moins un autre joueur en vie." };
        if (!LIVE.queueAsset(this, p, a)) return { ok: false, error: "Les enchères commencent à 50 000 € de valeur." };
        p.yearLog.push("🔨 Tu mets " + a.name + " aux enchères. La vente se tient cette année, devant toute la table.");
        return { ok: true };
      }
      case "repay": {
        const amt = Math.min(num(op.amount), Math.floor(p.cash), Math.ceil(p.debt));
        if (amt < 1) return { ok: false, error: "Rien à rembourser." };
        p.cash -= amt; p.debt -= amt;
        return { ok: true };
      }
      case "venture": return PL.buy(this, p, op);
      case "venturesell": { const a = p.assets.find((x) => x.id === op.id && x.venture); if (!a) return { ok: false, error: "Placement introuvable." }; return PL.sell(this, p, a); }
      case "drill": return PL.drill(this, p, op);
      case "launder": return JU.launderVia(this, p, op.amount, op.channel);
      case "autolaunder": p.noAutoLaunder = !op.value; return { ok: true };
      case "heir": {
        if (op.seat === null || op.seat === undefined || op.seat === "") { p.heir = null; return { ok: true }; }
        const t = this.players[Number(op.seat)];
        if (!t || t === p) return { ok: false, error: "Héritier invalide." };
        p.heir = t.seat; return { ok: true };
      }
      default: return { ok: false };
    }
  }

  // ---------- événements ----------
  _startEvents() {
    RC.winClose(this);
    this.phase = "event";
    this.deadline = 0;
    this.alivePlayers().forEach((p) => {
      p.scene = null; p.eventsDone = false;
      const extra = this.rng() < (R.stageOf(p.age) === "enfance" ? 0.2 : 0.3) ? 1 : 0;
      // une scène préparée par le choix de l'année remplace le tirage au hasard, mais les jalons (bac, diplôme...) passent toujours
      const due = p.queue.filter((q) => q.at <= p.age).length + kit.EVENTS.filter((e) => e.must && this._eligible(p, e)).length;
      p.eventsLeft = Math.max(p.forced.length ? extra : 1 + extra, Math.min(due, 4));
      if (this.step > 1) p.eventsLeft = this.keyCount + Math.min(due, 3);
      p.botAt = this.now() + 300;
    });
  }

  _eligible(p, e) {
    if (e.ages && (p.age < e.ages[0] || p.age > e.ages[1])) return false;
    if (e.once && p.seen[e.id]) return false;
    if (!e.once && p.seen[e.id] && e.cool !== undefined && this.round + 1 - p.seen[e.id] < e.cool) return false;
    if (!e.once && p.seen[e.id] && e.cool === undefined && this.round + 1 - p.seen[e.id] < 5) return false;
    const mature = e.tags && e.tags.includes("mature");
    if (mature && !this.settings.mature) return false;
    if (e.tags && e.tags.includes("loufoque") && p.cfg.loufoque === 0) return false;
    if (p.prison && !(e.need && e.need.prison)) return false;
    if (e.need && !C.check(p, e.need, this)) return false;
    if (VOIES.blocked(p, e)) return false;
    if (e.multi && this.alivePlayers().length < 2) return false;
    return true;
  }

  _weight(p, e) {
    let w = e.w === undefined ? 5 : e.w;
    const tags = e.tags || [];
    if (tags.includes("loufoque")) w *= C.lerp([0, 0.35, 1, 2.6], p.cfg.loufoque);
    w *= GIFTS_M.sceneMult(p, e);
    if (tags.length && tags[0] === p.lastTag) w *= 0.45;
    if (!e.once && p.seen[e.id]) w *= 0.5;
    const nf = e.need && e.need.flag;
    if (nf) { const arr = Array.isArray(nf) ? nf : [nf]; if (arr.some((f) => PROJECT_FLAGS.includes(f) && C.hasFlag(p, f))) w *= 5; }
    return w;
  }

  _pickEvent(p) {
    // 1. scènes programmées
    for (let i = 0; i < p.queue.length; i++) {
      const q = p.queue[i];
      if (q.at <= p.age) {
        if (this.silentNow && kit.byId[q.id] && KS.isKey(kit.byId[q.id], 1)) continue;
        p.queue.splice(i, 1);
        const e = kit.byId[q.id];
        if (!e) continue;
        // une décision à retardement n'est jamais perdue, si elle tombe en prison ou hors condition elle est repoussée d'un an, et abandonnée proprement après dix reports
        const report = () => { if (!/^retard_.*_fin$/.test(q.id)) return; q.tries = (q.tries || 0) + 1; if (q.tries <= 10) { q.at = p.age + 1; p.queue.push(q); } else delete p.flags[q.id.replace(/_fin$/, "")]; };
        if (e.need && !C.check(p, e.need, this)) { report(); continue; }
        if (p.prison && !(e.need && e.need.prison) && !e.anywhere) { report(); continue; }
        return { e, saved: q.slots, because: q.because || null };
      }
    }
    // 2. jalons obligatoires
    const musts = kit.EVENTS.filter((e) => e.must && this._eligible(p, e) && !(this.silentNow && KS.isKey(e, 1)));
    if (musts.length) { musts.sort((a, b) => (b.must === true ? 1 : b.must) - (a.must === true ? 1 : a.must)); return { e: musts[0] }; }
    // 3. tirage pondéré
    let pool = kit.EVENTS.filter((e) => !e.must && !e.chainOnly && this._eligible(p, e));
    if (this.step > 1) pool = this._keyPool(pool, p, this.silentNow ? -1 : 1);
    let total = 0;
    const ws = pool.map((e) => { const w = this._weight(p, e); total += w; return w; });
    if (!pool.length || total <= 0) return this.step > 1 && !this.silentNow ? { e: null } : { e: kit.byId.annee_tranquille };
    let r = this.rng() * total;
    for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) return { e: pool[i] }; }
    return { e: pool[pool.length - 1] };
  }

  _makeCtx(p, e, prev, saved, preset) {
    const rng = this.rng;
    const x = { slots: {}, vals: {}, next: null };
    const gan = GEN.analyse(e, C.NPC_ALIAS);
    if (gan) { x.gwant = gan.want; x.gref = gan.ref; }
    if (prev) { Object.assign(x.slots, prev.slots); Object.assign(x.vals, prev.vals); }
    if (saved) Object.keys(saved).forEach((k) => { const n = p.npcs.find((q) => q.id === saved[k]); if (n) x.slots[k] = n; });
    if (e.who) {
      Object.keys(e.who).forEach((slot) => {
        let spec = e.who[slot];
        if (typeof spec === "string") spec = { kind: spec };
        if (x.slots[slot] && !spec.fresh) return;
        if (spec.fresh) {
          const ag = typeof spec.age === "function" ? spec.age(p, rng, this) : spec.age;
          const n = C.addNpc(p, rng, spec.kind, { age: ag !== undefined ? ag : p.age + C.rint(rng, -2, 4), close: spec.close !== undefined ? spec.close : C.rint(rng, 20, 50), gender: spec.gender || (gan && gan.pick && gan.ref === slot ? gan.want : undefined) });
          x.slots[slot] = n;
        } else x.slots[slot] = C.getOrMakeNpc(p, rng, spec.kind, gan && gan.pick && gan.ref === slot ? gan.want : undefined);
      });
    }
    if (e.roll) {
      Object.keys(e.roll).forEach((k) => {
        const spec = e.roll[k];
        if (typeof spec === "string") x.vals[k] = pick(rng, POOLS[spec]);
        else if (Array.isArray(spec) && typeof spec[0] === "number") {
          const step = spec[2] || 1;
          const n = Math.floor((spec[1] - spec[0]) / step) + 1;
          x.vals[k] = spec[0] + Math.floor(rng() * n) * step;
        } else if (Array.isArray(spec)) x.vals[k] = pick(rng, spec);
        else if (typeof spec === "function") x.vals[k] = spec(p, rng, this);
      });
    }
    if (preset) Object.assign(x.vals, preset);
    // quelques valeurs toujours disponibles
    if (!x.vals.ville) x.vals.ville = p.city;
    x.vals.n_age = p.age;
    return x;
  }

  _nextScene(p) {
    let picked = null;
    let prevCtx = null;
    while (!picked) {
      if (p.chainNext) { const id = p.chainNext.id; prevCtx = p.chainNext.ctx; p.chainNext = null; picked = { e: kit.byId[id] }; if (!picked.e) throw new Error("scène suivante inconnue " + id); }
      else if (p.forced.length) {
        const f = p.forced.shift();
        if (f.id.indexOf("sys:") === 0) {
          const name = f.id.slice(4);
          if (!sys[name]) throw new Error("scène système inconnue " + f.id);
          if (name === "jobhunt" && (p.job || p.retired || p.prison)) continue;
          if (name === "jobhunt" && p.age < 16) { p.flags.cherche16 = 1; continue; }
          if (name === "jobswitch" && (!p.job || p.prison)) continue;
          if (name === "startup" && (p.prison || p.cash < 1000)) continue;
          picked = { e: sys[name](this, p, f.vals || {}) };
        } else {
          const e0 = kit.byId[f.id];
          if (!e0) throw new Error("scène préparée inconnue " + f.id);
          if (e0.need && !C.check(p, e0.need, this)) continue;
          if (p.prison && !(e0.need && e0.need.prison) && !e0.anywhere) continue;
          picked = { e: e0, preset: f.vals };
        }
      }
      else if (p.eventsLeft > 0) { p.eventsLeft--; picked = this._pickEvent(p); if (!picked.e) { p.eventsDone = true; return; } }
      else { p.eventsDone = true; return; }
    }
    const e = picked.e;
    const x = this._makeCtx(p, e, prevCtx, picked.saved, picked.preset);
    x.render = (t) => C.render(t, p, x);
    let choices = typeof e.c === "function" ? e.c(p, x, this) : e.c;
    choices = (choices || []).map((c, i) => {
      const cost = typeof c.cost === "function" ? c.cost(p, x) : c.cost || 0;
      let ok = true, why = "";
      if (cost && p.cash < cost && !c.credit) { ok = false; why = "Pas assez d'argent"; }
      if (c.need && !C.check(p, c.need, this, x)) { ok = false; why = c.why || "Tu ne remplis pas les conditions"; }
      return { i, def: c, l: C.render(c.l, p, x), ic: c.ic || "", hint: c.hint ? C.render(c.hint, p, x) : "", cost, ok, why, risk: c.risk || 0, hid: !!(c.hid && !ok) };
    });
    if (!choices.some((c) => c.ok)) {
      // sécurité : toujours un choix possible
      choices.push({ i: choices.length, def: { l: "Laisser faire", o: [{ w: 1, t: "Tu laisses les choses suivre leur cours.", fx: {} }] }, l: "Laisser faire", ic: "🤷", cost: 0, ok: true, why: "", risk: 0, hid: false });
    }
    p.seen[e.id] = this.round + 1;
    if (e.tags && e.tags.length) p.lastTag = e.tags[0];
    const dl = this.timerMs(1);
    p.scene = {
      id: e.id, ev: e, x, state: "choose", ic: e.ic || "🎲", tags: e.tags || [], title: e.title ? C.render(e.title, p, x) : null,
      text: C.render(typeof e.t === "function" ? e.t(p, x, this) : (e.alt && e.alt.length && this.rng() < 0.75 ? e.alt[Math.floor(this.rng() * e.alt.length)] : e.t), p, x), choices, because: picked.because || null,
      deadline: dl ? this.now() + dl : 0, result: null, depth: prevCtx ? (p.sceneDepth || 0) + 1 : 0,
    };
    p.sceneDepth = p.scene.depth;
    p.botAt = this.now() + 400 + Math.floor(this.rng() * 1200) * this.timeScale;
  }

  chooseScene(seat, idx) {
    const p = this.players[seat];
    if (!p || !p.alive || this.phase !== "event" || !p.scene || p.scene.state !== "choose") return { ok: false };
    const ch = p.scene.choices[idx];
    if (!ch || !ch.ok) return { ok: false, error: ch ? ch.why : "" };
    p.missed = 0; if (!p.bot) p.auto = false;
    this._noteHabit(p, "choice", ch);
    this._resolveChoice(p, ch);
    return { ok: true };
  }

  _autoChoose(p) {
    const sc = p.scene;
    const ok = sc.choices.filter((c) => c.ok && c.risk < 3);
    const pool = ok.length ? ok : sc.choices.filter((c) => c.ok);
    if (!p.bot && pool.length > 1 && sc.id !== "choix_filiere") {
      // un joueur piloté choisit comme il le fait d'habitude, avec le même goût du risque et sans dépenser tout son argent
      const avg = this._habRisk(p);
      const ws = pool.map((c) => Math.exp(-Math.abs((c.risk || 0) - avg)) * (c.cost && c.cost > p.cash * 0.6 ? 0.3 : 1));
      let r = this.rng() * ws.reduce((a, b) => a + b, 0), idx = pool.length - 1;
      for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) { idx = i; break; } }
      return this._resolveChoice(p, pool[idx]);
    }
    if (sc.id === "choix_filiere" && pool.length > 1) {
      // une spécialisation choisie par défaut reste cohérente avec les goûts et les qualités
      const FIL = require("./filieres");
      const ws = pool.map((c) => { const o = c.def.o && c.def.o[0]; const id = o && o.fx && o.fx.spe; return id ? FIL.fitScore(p, id) : 0.6; });
      let r = this.rng() * ws.reduce((a, b) => a + b, 0), idx = pool.length - 1;
      for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) { idx = i; break; } }
      return this._resolveChoice(p, pool[idx]);
    }
    if (p.bot && pool.length > 1) return this._resolveChoice(p, BR.pickScene(this, p, BR.isHell(this, p) ? sc.choices.filter((c) => c.ok) : pool));
    this._resolveChoice(p, pick(this.rng, pool));
  }

  _resolveChoice(p, ch) {
    const sc = p.scene; const x = sc.x; const rng = this.rng;
    const def = ch.def;
    const before = snapshot(p);
    const n0 = C.netWorth(p); const prevCause = RC.cause(RC.sceneCat(sc));
    if (ch.cost) {
      if (p.cash >= ch.cost) p.cash -= ch.cost;
      else { const miss = ch.cost - Math.max(0, p.cash); p.cash = Math.max(0, p.cash - ch.cost); p.debt += miss; }
    }
    // issue
    const outs = def.o;
    const wts = GF.tilt(this, p, outs, outs.map((o) => Math.max(0, typeof o.w === "function" ? o.w(p, x, this) : o.w)), x, null);
    let total = 0; wts.forEach((w) => { total += w; });
    let r = rng() * (total || 1); let out = outs[outs.length - 1];
    for (let i = 0; i < outs.length; i++) { r -= wts[i]; if (r <= 0) { out = outs[i]; break; } }
    x.next = null; x.choiceLabel = ch.l;
    let outFx = out.fx;
    // un malheur fixe grandit avec la fortune, sauf au jeu où la mise décide de tout
    if (outFx && typeof outFx.argent === "number" && outFx.argent < 0 && !/casino|jeu|pari|poker/.test((sc.tags || []).concat([sc.id]).join(" "))) {
      outFx = Object.assign({}, outFx, { argent: C.scaledLoss(p, outFx.argent) });
    }
    FX.applyFx(this, p, outFx, x);
    const text = C.render(out.t, p, x);
    // ange gardien
    let saved = false;
    if (p.dying && !p.dying.final && p.flags.ange_gardien) {
      delete p.flags.ange_gardien; saved = true;
      p.stats.sante = Math.max(p.stats.sante, 30);
      p.dying = null;
    }
    let death = null;
    if (p.dying) { death = this.die(p, p.dying.cause); }
    const after = snapshot(p);
    const chips = diffChips(before, after, p, ch.cost);
    if (saved) chips.push({ k: "ange", t: "😇 Ton ange gardien t'a sauvé la vie !" });
    sc.state = "result";
    sc.result = { text, chips, death, saved, choiceLabel: ch.l, hasNext: !!x.next && !death };
    const dl = this.timerMs(0.6);
    sc.deadline = dl ? this.now() + dl : 0;
    p.botAt = this.now() + 300 + Math.floor(rng() * 700) * this.timeScale;
    if (x.next && !death) p.chainNext = { id: x.next, ctx: x };
    p.journal.push({ age: p.age, text, ic: sc.ic, tag: (sc.tags && sc.tags[0]) || null });
    p.yearLog.push(text); RC.consume(p.yearLog);
    RC.sceneCard(this, p, sc, text, chips, C.netWorth(p) - n0); RC.cause(prevCause);
    require("./histoire").choice(this, p, sc, ch, C.netWorth(p) - n0);
    if (death) { p.chainNext = null; p.eventsLeft = 0; p.forced = []; }
  }

  continueScene(seat) {
    const p = this.players[seat];
    if (!p || !p.scene || p.scene.state !== "result") return { ok: false };
    if (p.alive && this.phase !== "event") return { ok: false };
    p.missed = 0;
    this._continueScene(p);
    return { ok: true };
  }

  _continueScene(p) {
    const dead = !p.alive;
    p.scene = null;
    if (dead) { p.eventsDone = true; p.eventsLeft = 0; }
  }

  // ---------- mode 5 ans par 5 ans ----------
  // Choisit dans le tirage les scènes qui comptent vraiment. Pendant les années silencieuses, on prend les petites scènes.
  _keyPool(pool, p, mode) {
    if (mode < 0) return pool.filter((e) => !KS.isKey(e, 1));
    for (let lv = 0; lv <= 2; lv++) {
      const sel = pool.filter((e) => KS.isKey(e, lv));
      if (sel.length >= 4 || (lv === 2 && sel.length)) return sel;
    }
    return [];
  }

  _capReached() {
    const cap = this.settings.ageCap;
    const capAge = cap === "none" ? 9999 : Number(cap);
    if (this.age > capAge || this.age > 111) { this._finishGame(this.age > 111 ? "age" : "cap"); return true; }
    return false;
  }

  // Passe à l'année suivante. En mode 5 ans, les années entre deux décisions clés se jouent toutes seules.
  _advance() {
    this.round++;
    if (this.step > 1) {
      this.players.forEach((p) => { p.cycleLog = []; });
      while (this.round % this.step !== 0) {
        this.age = this.startAge + this.round;
        if (!this.alivePlayers().length) return this._finishGame("allDead");
        if (this._capReached()) return;
        const r = this._silentYear();
        if (r === "end" || r === "death") return;
        this.round++;
      }
    }
    this._beginRound();
  }

  _runScenes(p) {
    let guard = 0;
    while (!p.eventsDone && guard++ < 14) {
      if (!p.scene) { this._nextScene(p); continue; }
      if (p.scene.state === "choose") this._autoChoose(p); else this._continueScene(p);
    }
    p.scene = null; p.eventsDone = true;
  }

  _silentYear() {
    this.silentNow = true;
    try {
      this._economy();
      const alive = this.alivePlayers();
      alive.forEach((p) => {
        p.age = this.age; p.plan = null; p.draft = null; p.ready = false; p.scene = null; p.eventsDone = false; p.report = null; RC.newYear(p);
        this._rollFate(p);
        p.lifeOffer = life.offer(this, p);
        p.proOffer = life.offerPro(this, p);
        EXC.rollOffers(this, p);
      if (!p.bot && p.age >= 18) PL.ensureOffers(this, p);
        p.socialOffer = p.bot && alive.length > 1 && social.offerActions ? social.offerActions(this, p) : [];
      });
      this.offers = []; this.group = null; this.minis = []; this.miniHold = 0;
      alive.forEach((p) => { this._botAgenda(p, true); this._startPlan(p); });
      // les robots agissent aussi pendant l'année accélérée. Ce qui vise un humain attend dans son courrier, le reste se règle tout de suite
      RC.socialWindow(this, () => social.resolveActions(this));
      this.mailbox = this.mailbox || [];
      this.offers.filter((o) => o.status === "pending").forEach((o) => {
        const tp = this.players[o.to];
        if (this.controlled(tp)) social.botRespond(this, o);
        else { this.mailbox.push({ from: o.from, to: o.to, a: o.a, round: this.round }); o.status = "mail"; }
      });
      this.offers = [];
      alive.forEach((p) => {
        // les décisions clés attendent la prochaine année de choix
        const keep = p.forced.filter((f) => f.id.indexOf("sys:") === 0 || (kit.byId[f.id] && KS.isKey(kit.byId[f.id], 1)));
        p.forced = p.forced.filter((f) => !keep.includes(f));
        p.eventsLeft = 2 + (this.rng() < 0.5 ? 1 : 0);
        p.scene = null; p.eventsDone = false;
        this._runScenes(p);
        const seen = {}; p.forced = keep.concat(p.forced).filter((f) => (seen[f.id] ? false : (seen[f.id] = true)));
      });
      require("./feud").tick(this);
      require("./statut").tick(this);
      alive.forEach((p) => this._yearEnd(p));
      social.yearEnd(this);
      require("./monde").endYear(this);
    } finally { this.silentNow = false; }
    this.players.forEach((p) => {
      if (!p.report) return;
      const r = p.report;
      (p.cycleLog = p.cycleLog || []).push({ age: r.age, lines: r.lines.slice(0, 9), net: r.netAfter, d: r.netAfter - r.netBefore, dead: !p.alive });
    });
    if (!this.alivePlayers().length) { this._finishGame("allDead"); return "end"; }
    const died = this.players.some((p) => !p.alive && p.death && p.death.round === this.round);
    if (died) { this._toRecap(); return "death"; }
    return null;
  }

  _toRecap() {
    this.phase = "recap";
    const ms = this.timerMs(0.5);
    this.deadline = ms ? this.now() + Math.max(ms, 10000 * this.timeScale) : 0;
    this.players.forEach((p) => { p.ready = !p.alive || false; p.botAt = this.now() + 500 + Math.floor(this.rng() * 900) * this.timeScale; });
    this.players.forEach((p) => { if (!p.alive && p.death && p.death.round === this.round) p.ready = false; });
    if (this.step > 1) this.players.forEach((p) => { if (p.report) p.report.cycle = (p.cycleLog || []).slice(); });
  }

  // ---------- fin de l'événementiel → bilan ----------
  _closeEvents() {
    require("./feud").tick(this);
    require("./statut").tick(this);
    this.alivePlayers().forEach((p) => this._yearEnd(p));
    social.yearEnd(this);
    require("./monde").endYear(this);
    if (!this.alivePlayers().length) { this._finishGame("allDead"); return; }
    this._toRecap();
  }

  // ---------- bilan de fin d'année pour un joueur ----------
  _yearEnd(p) {
    const rng = this.rng;
    const rep = { age: p.age, seat: p.seat, lines: RC.lines(p.yearLog), income: 0, expenses: 0, assetDelta: 0, flashes: [], netBefore: C.netWorth(p) };
    this.curRep = rep;
    RC.settle(p);
    const st0 = Object.assign({}, p.stats);
    const pr = life.byId[p.project] || life.ROUTINE;
    // projet de vie de l'année, puis option professionnelle
    this._runProject(p, pr, rep);
    const ppr = p.projectPro ? life.byId[p.projectPro] : null;
    if (ppr) this._runProject(p, ppr, rep, true);
    p.projectPro = null;
    let end = RC.sec(p, "Évolution de ta carrière");
    RC.cause("pro"); require("./pro").tick(this, p, rep); end();
    end = RC.sec(p, "Souvenirs et expériences de l'année");
    RC.cause("vie"); require("./experience").echo.tick(this, p, rep); end();
    end = RC.sec(p, "Tes lieux et ta maison");
    RC.cause("evt"); require("./lieux").sync(this, p, rep); end();
    // école
    this._schoolTick(p, rep);
    // vie professionnelle et argent
    RC.cause("pro"); this._money(p, rep);
    end = RC.sec(p, "Vie de l'année");
    RC.cause("vie"); GF.yearly(this, p, rep); require("./naissance").yearly(this, p, rep); end();
    // vieillissement
    RC.cause("evt"); this._aging(p);
    // personnages secondaires
    RC.cause("rel"); this._npcTick(p);
    // petite nouvelle de l'année
    end = RC.sec(p, "Nouvelles du monde");
    RC.cause("monde"); this._flashes(p, rep); end();
    end = RC.sec(p, "Justice et affaires");
    RC.cause("evt"); JU.yearly(this, p, rep); end();
    end = RC.sec(p, "Situations exceptionnelles de l'année");
    RC.cause("exc"); require("./exceptionnels").yearly(this, p, rep); end();
    // une situation exceptionnelle peut vider le compte, ce qui manque devient une dette
    if (p.cash < 0) { p.debt += Math.round(-p.cash); p.cash = 0; }
    RC.cause("evt");
    // fin de peine
    if (p.prison) JU.prisonYear(this, p, rep);
    if (p.prison) { p.prison.left--; if (p.prison.left <= 0) { JU.onRelease(this, p, rep); p.prison = null; rep.lines.push("🔓 Tu sors de prison. Il faut reprendre une vie normale."); p.journal.push({ age: p.age, text: "Libéré après sa peine.", ic: "🔓", tag: "justice" }); this.news(p, "🔓 " + p.name + " est sorti(e) de prison."); } }
    // drapeaux à durée
    Object.keys(p.flagTtl).forEach((f) => { p.flagTtl[f]--; if (p.flagTtl[f] <= 0) { delete p.flags[f]; delete p.flagTtl[f]; } });
    // mort naturelle
    if (!p.dying) this._naturalDeath(p, rep);
    if (p.dying) {
      if (!p.dying.final && p.flags.ange_gardien) { delete p.flags.ange_gardien; p.stats.sante = Math.max(p.stats.sante, 30); rep.lines.push("😇 Ton ange gardien t'a sauvé de justesse cette année."); p.dying = null; }
      else this.die(p, p.dying.cause);
    }
    rep.netAfter = C.netWorth(p);
    this._remember(p, rep);
    require("./ledger").scan(this, p);
    rep.cash = Math.round(p.cash); rep.debt = Math.round(p.debt);
    rep.stats = {};
    Object.keys(p.stats).forEach((k) => { rep.stats[k] = { v: Math.round(p.stats[k]), d: Math.round(p.stats[k]) - Math.round(st0[k]) }; });
    const prevNet = p.wealthHistory.length ? p.wealthHistory[p.wealthHistory.length - 1].net : rep.netBefore;
    p.wealthHistory.push({ age: p.age, net: rep.netAfter });
    p.life.income += rep.income || 0; p.life.expenses += rep.expenses || 0;
    RC.finish(p, rep);
    require("./histoire").yearEnd(this, p, rep, prevNet);
    this.curRep = null;
    RC.cause("auto");
    p.report = rep;
    p.yearsWorked += p.job ? 1 : 0;
    if (p.job) p.exp[p.job.track] = (p.exp[p.job.track] || 0) + 1;
  }

  // Les actions simples, celles qu'on choisit peu, rapportent davantage que ce qui est écrit sur le papier
  _basicBoost(p, pr, rep) {
    const rng = this.rng;
    if (p.prison) return;
    const STATS_ = ["sante", "bonheur", "intel", "charme", "sport", "repute"];
    const simple = !(pr.outs && pr.outs.length) && !pr.scene && !pr.ill;
    if (pr.id === "routine") {
      if (rng() < 0.45) { p.stats.bonheur = C.clamp(p.stats.bonheur + 3, 0, 100); p.stats.sante = C.clamp(p.stats.sante + 2, 0, 100); rep.lines.push("🌤️ Une année calme te fait du bien. Tu te reposes, tu prends du recul et tu retrouves de l'énergie."); }
      return;
    }
    if (!simple || !pr.fx) return;
    // bonus proportionnel aux effets positifs déjà prévus
    const extra = {};
    STATS_.forEach((k) => { const v = pr.fx[k]; if (typeof v === "number" && v > 0) extra[k] = Math.max(1, Math.round(v * 0.7)); });
    if (typeof pr.fx.notes === "number" && pr.fx.notes > 0) extra.notes = Math.round(pr.fx.notes * 0.5);
    const cost = life.ev(pr, "cost", p, this) || 0;
    // les options payantes rapportent plus
    const k = cost >= 200 ? 1.5 : 1;
    if (Object.keys(extra).length) { Object.keys(extra).forEach((s) => { extra[s] = Math.round(extra[s] * k); }); FX.applyFx(this, p, extra, null); }
    // un petit coup de chance, pas à chaque fois
    if (rng() < 0.3) {
      const bonus = { bonheur: 3 + (cost >= 200 ? 2 : 0) };
      if (pr.hook === "work" || pr.id === "bosser") {
        if (p.job) { p.job.perf = C.clamp(p.job.perf + 4, 0, 100); const prime = Math.round((p.lastNetSalary || 0) * 0.06 / 100) * 100; if (prime > 0 && rng() < 0.5) { p.cash += prime; rep.income += prime; rep.lines.push("💼 Ton travail acharné est remarqué. Tu touches une prime de " + C.fmt(prime) + "."); } }
        else { bonus.intel = 2; bonus.notes = 4; }
        bonus.repute = 2;
      } else if (cost >= 200) { bonus.sante = 3; bonus.repute = 1; }
      FX.applyFx(this, p, bonus, null);
      rep.lines.push("🍀 Cette année a donné plus que prévu. " + (cost >= 200 ? "L'investissement a payé." : "Tu t'es investi{e} et ça se voit.").replace("{e}", p.gender === "f" ? "e" : ""));
    }
  }

  _runProject(p, pr, rep, second) {
    const s0 = RC.open(p), l0 = rep.lines.length, cat = RC.causeOfProject(pr, second);
    const prev = RC.cause(cat);
    try { this._runProject0(p, pr, rep, second); } finally { RC.cause(prev); }
    const pcard = RC.card(this, p, rep, s0, l0, { cat, t: pr.l || "Une année tranquille", ic: pr.ic });
    if (pcard) require("./histoire").project(this, p, pr, pcard);
  }

  _runProject0(p, pr, rep, second) {
    if (pr.fx && Object.keys(pr.fx).length) FX.applyFx(this, p, pr.fx, null);
    this._basicBoost(p, pr, rep);
    this._habit(p, pr, rep);
    require("./interests").update(p, pr, second);
    if (pr.id.startsWith("par_")) { p.parTry = p.parTry || {}; p.parTry[pr.id] = (p.parTry[pr.id] || 0) + 1; }
    this._lifeOutcome(p, pr, rep);
    EXP.variance(this, p, pr, rep);
    this._projectHook(p, pr, rep);
  }

  // Issue tirée au sort du choix de vie, quand il n'a pas de scène dédiée
  _lifeOutcome(p, pr, rep) {
    if (!pr.outs || !pr.outs.length || p.dying) return;
    const x = { slots: {}, vals: {}, next: null };
    x.render = (t) => C.render(t, p, x);
    x.dirty = this._isIll(pr);
    const base = pr.outs.map((o) => Math.max(0, typeof o.w === "function" ? o.w(p, x, this) : o.w));
    const info = EXP.tilt(this, p, pr, pr.outs, GF.tilt(this, p, pr.outs, base, x, pr), x);
    const ws = info.ws;
    const total = ws.reduce((a, b) => a + b, 0);
    if (total <= 0) return;
    let r = this.rng() * total, o = pr.outs[pr.outs.length - 1], oi = pr.outs.length - 1;
    for (let i = 0; i < pr.outs.length; i++) { r -= ws[i]; if (r <= 0) { o = pr.outs[i]; oi = i; break; } }
    const pre = EXP.record(this, p, pr, info.risky ? info.tones[oi] : 0, info);
    FX.applyFx(this, p, o.fx, x);
    const text = pre + C.render(typeof o.t === "function" ? o.t(p, x, this) : o.t, p, x);
    rep.lines.push(text);
    if (o.j) p.journal.push({ age: p.age, text, ic: pr.ic, tag: "projet" });
  }

  _projectHook(p, pr, rep) {
    const rng = this.rng;
    switch (pr.hook) {
      case "study": if (p.job) p.job.perf = C.clamp(p.job.perf + 2, 0, 100); break;
      case "petitboulot": { const g = C.rint(rng, 8, 22) * 100; p.cash += g; rep.income += g; rep.lines.push("💶 Ton petit boulot t'a rapporté " + C.fmt(g) + "."); break; }
      case "work": if (p.job) { p.job.perf = C.clamp(p.job.perf + 9, 0, 100); } break;
      case "formation": if (p.job) p.job.perf = C.clamp(p.job.perf + 6, 0, 100); p.stats.intel = C.clamp(p.stats.intel + 1, 0, 100); break;
      case "party": if (rng() < 0.25) { p.stats.repute = C.clamp(p.stats.repute + (rng() < 0.5 ? 4 : -5), 0, 100); } break;
      case "gym": if (rng() < 0.12) { p.stats.sante -= 5; rep.lines.push("🤕 Tu t'es blessé(e) à l'entraînement."); } break;
      case "side": { const g = C.rint(rng, 0, 60) * 100; p.cash += g; rep.income += g; rep.lines.push(g > 0 ? "🛠️ Ton business parallèle a rapporté " + C.fmt(g) + "." : "🛠️ Ton business parallèle n'a rien rapporté."); break; }
      case "scam": {
        const win = rng() < 0.5 + (p.stats.intel - 50) / 200;
        if (win) { const g = C.rint(rng, 20, 120) * 100; p.cash += g; rep.income += g; rep.lines.push("🕶️ Une magouille a rapporté " + C.fmt(g) + "."); }
        else if (rng() < 0.35 + p.record * 0.05) { FX.applyFx(this, p, { prison: C.rint(rng, 1, 2), repute: -12, bonheur: -8 }, null); rep.lines.push("🚔 Tu t'es fait attraper. Direction la prison."); this.news(p, "🚔 " + p.name + " a été arrêté(e) pour magouilles."); p.journal.push({ age: p.age, text: "Arrêté(e) pour magouilles, tu fais de la prison.", ic: "🚔", tag: "justice" }); }
        else rep.lines.push("🕶️ La magouille a mal tourné, mais personne ne t'a attrapé.");
        break;
      }
      case "goodbehavior": if (p.prison && rng() < 0.55) { p.prison.left = Math.max(0, p.prison.left - 1); } break;
      case "escape": {
        if (p.prison && rng() < 0.18) { p.prison = null; p.flags.fugitif = 1; p.flagTtl.fugitif = 4; rep.lines.push("🏃 Tu t'es évadé(e) ! Tu es recherché(e)."); this.news(p, "🏃 " + p.name + " s'est évadé(e) de prison !", "crime"); p.journal.push({ age: p.age, text: "Évasion de prison !", ic: "🏃", tag: "justice" }); }
        else if (p.prison) { p.prison.left += 1; p.stats.bonheur = C.clamp(p.stats.bonheur - 4, 0, 100); rep.lines.push("🔒 Ta tentative d'évasion a échoué. Un an de plus."); }
        break;
      }
      default: break;
    }
  }

  _schoolTick(p, rep) {
    const s = p.school;
    require("./filieres").tick(this, p, rep);
    if (s.phase === "sup" && s.endAge !== null && p.age + 1 >= s.endAge) { p.queue.push({ id: "diplome_sup", at: p.age + 1 }); s.endAge = null; }
    // les notes reviennent doucement vers l'intelligence
    if (["primaire", "college", "lycee", "sup"].includes(s.phase)) {
      s.grade = C.clamp(s.grade + (p.stats.intel - 50) * 0.04, 0, 100);
    }
  }

  // Effets du train de vie. Le luxe ouvre des portes mais coûte et expose
  _lifestyleYear() {}

  // La réputation revient vers un niveau moyen, plus vite quand elle est basse. Elle pèse sur les offres et les promotions
  _reputationYear(p, rep) {
    const rng = this.rng, r0 = p.stats.repute;
    if (p.age < 14) return;
    let d = 0;
    if (r0 < 50) d = (50 - r0) * 0.12 + 0.4;
    else if (r0 > 72) d = -(r0 - 72) * 0.04;
    if (p.prison) d = Math.min(d, 0);
    p.stats.repute = C.clamp(r0 + d, 0, 100);
    if (r0 >= 68 && !p.prison && rng() < 0.12) {
      const gain = C.rint(rng, 1500, 9000) * (r0 >= 85 ? 2 : 1);
      p.cash += gain; rep.income += gain;
      rep.lines.push("🌟 Ta bonne réputation t'ouvre une porte. On te propose une collaboration bien payée, " + C.fmt(gain) + " cette année.");
    }
    if (r0 < 25 && !p.prison && rng() < 0.15) {
      p.stats.bonheur = C.clamp(p.stats.bonheur - 3, 0, 100);
      rep.lines.push("🚪 Ta mauvaise réputation te ferme des portes cette année. On te rappelle moins et on t'invite moins.");
    }
  }

  _money(p, rep) {
    const rng = this.rng;
    p.dirtySpent = 0; p.launderedFacade = 0;
    // salaire ou pension
    if (p.job && !p.prison && R.TRACKS[p.job.track].maxAge && p.age > R.TRACKS[p.job.track].maxAge && !require("./pouvoir").holdsTop(p)) {
      const T0 = R.TRACKS[p.job.track];
      p.jobHistory.push({ title: p.job.title, track: p.job.track, from: p.job.since, to: p.age, why: "fin de carrière" });
      rep.lines.push("🏁 Ta carrière de " + p.job.title.toLowerCase() + " s'achève, le corps ne suit plus. Il faut se réinventer.");
      p.journal.push({ age: p.age, text: "Fin de carrière dans " + T0.l.toLowerCase() + ".", ic: "🏁", tag: "travail" });
      p.job = null; p.flags.ancienne_gloire = 1; p.stats.bonheur = C.clamp(p.stats.bonheur - 5, 0, 100);
    }
    if (p.job && !p.prison) {
      const T = R.TRACKS[p.job.track];
      let sal = p.job.salary * (0.9 + p.job.perf / 500);
      if (T.variable) sal = p.job.salary * Math.max(0, 1 + T.variable * (rng() - 0.45) * 1.6);
      if (C.hasFlag(p, "travail_acharne")) sal *= 1.08;
      sal *= 1 + GF.mod(p, "salary");
      // performance
      const statv = T.stat in p.traits ? p.traits[T.stat] : p.stats[T.stat];
      p.job.perf = C.clamp(p.job.perf + (statv - 50) * 0.06 + (rng() - 0.5) * 8, 0, 100);
      sal = Math.round(sal * 1.4); // échelle des chiffres de la v81
      const net = sal - incomeTax(sal);
      let dirtyPart = 0;
      if (T.illicit) dirtyPart = JU.earn(p, net, 0.7); else p.cash += net;
      RC.tk(p, "rev", "Salaire net, " + p.job.title, net);
      rep.income += net; rep.tax = (rep.tax || 0) + (sal - net);
      p.lastNetSalary = net - dirtyPart;
      if (T.illicit && rng() < 0.08 + p.job.level * 0.03 - (p.flags.ville_achetee ? 0.05 : 0) - (p.stats.intel - 50) / 500 + require("./pro").state(p).heat / 700 - GF.mod(p, "heat") * 0.12) {
        const jt = p.job.title;
        FX.applyFx(this, p, { prison: C.rint(rng, 1, 3 + p.job.level), repute: -15, bonheur: -8 }, null);
        rep.lines.push("🚔 Ton activité illégale a été découverte, tu es arrêté(e).");
        this.news(p, "🚔 " + p.name + " (" + jt.toLowerCase() + ") est tombé(e) dans un coup de filet.", "crime");
        p.journal.push({ age: p.age, text: "Arrêté(e) par la police, direction la prison.", ic: "🚔", tag: "justice" });
      }
    } else if (p.retired) {
      const pn = p.pension - Math.round(incomeTax(p.pension) * 0.5);
      p.cash += pn; rep.income += pn; p.lastNetSalary = pn; RC.tk(p, "rev", "Pension de retraite", pn);
    } else if (C.studying(p) && !p.prison) {
      const bourse = 2600 + (p.cfg && p.cfg.startClass === "modeste" ? 1400 : 0); p.cash += bourse; rep.income += bourse; RC.tk(p, "rev", "Bourse d'études", bourse); p.lastNetSalary = Math.round((p.lastNetSalary || 0) * 0.5);
    } else if (p.age >= 18 && !p.job && !p.prison) {
      // aides minimales. Le niveau de vie suit le dernier salaire, il redescend quand on ne travaille plus
      const aide = 4500; p.cash += aide; rep.income += aide; RC.tk(p, "rev", "Aides sociales", aide); p.lastNetSalary = Math.round((p.lastNetSalary || 0) * 0.55);
    } else if (p.prison) p.lastNetSalary = Math.round((p.lastNetSalary || 0) * 0.5);
    // la mafia paie bien, jusqu'au jour de la chute
    if (!p.prison && (C.hasFlag(p, "mafia") || C.hasFlag(p, "parrain"))) {
      const boss = C.hasFlag(p, "parrain");
      const cl = [1, 2, 3].filter((i) => C.hasFlag(p, "cartel_" + i)).length;
      const PS = require("./pro").state(p);
      const respect = 1 + PS.rep / 220;
      // revenu annuel selon le grade. Du petit soldat aux parrains qui gagnent des dizaines de millions
      const rk = boss ? 5 : (p.org ? p.org.rank : 0);
      const TAB = [[20000, 60000], [50000, 130000], [120000, 300000], [300000, 800000], [800000, 2500000], [2000000, 5000000]];
      const base = C.rint(rng, TAB[rk][0], TAB[rk][1]) * (boss ? 1 + cl * 1.1 : 1);
      const gain = Math.round(base * respect);
      JU.earn(p, gain, 0.85); rep.income += gain; RC.tk(p, "rev", "Revenus de la famille", gain);
      rep.lines.push("🕴️ La famille t'a rapporté " + C.fmt(gain) + " en liquide cette année.");
      if (rng() < (boss ? 0.05 + cl * 0.02 : 0.035 + rk * 0.004) - (p.stats.intel - 50) / 900 + PS.heat / 900 - PS.net / 2500) {
        const yrs = boss ? C.rint(rng, 12 + cl * 3, 30 + cl * 5) : C.rint(rng, 5, 14);
        FX.applyFx(this, p, { prison: yrs, repute: -20, bonheur: -12, unflag: ["mafia", "parrain", "cartel_1", "cartel_2", "cartel_3"] }, { slots: {}, vals: {}, heavy: true });
        JU.seize(this, p, cl ? 0.55 : 0.3, rep.lines, "coup de filet");
        rep.lines.push("🚔 Le coup de filet a eu lieu. Tu es condamné(e) à " + yrs + " ans de prison, et la justice saisit une grande partie de tes biens.");
        this.news(p, "🚔 " + p.name + " tombe pour " + yrs + " ans après le démantèlement de son organisation.", "crime");
        p.journal.push({ age: p.age, text: "Condamné(e) à " + yrs + " ans de prison pour appartenance à la mafia.", ic: "🚔", tag: "justice" });
      } else if (rng() < 0.014) {
        p.dying = { cause: "un règlement de comptes entre familles", final: false };
        this.news(p, "🔫 " + p.name + " est retrouvé(e) sans vie, règlement de comptes.", "crime");
      }
    }
    let sc = RC.sec(p, "Le monde autour de toi");
    RC.cause("monde"); require("./monde").playerYear(this, p, rep); sc();
    sc = RC.sec(p, "Carrière, mandats et grandes voies");
    RC.cause("pro"); require("./parcours").yearly(this, p, rep); sc();
    RC.cause("monde");
    // revenus et coûts des actifs
    const endAs = RC.sec(p, "Parts de sociétés et autres biens, variation de valeur");
    let assetDelta = 0, taxGain = 0;
    if (this.market && p.assets.some((a) => MARKET_BETA[a.kind] && !a.partnerCompany)) rep.lines.push(this.bigCrash ? "💥 GRAND KRACH mondial. Presque tout s'effondre, même les biens les plus solides." : this.market < 0 ? "📉 Krach sur les marchés cette année. Les placements en bourse prennent cher." : "📈 Belle année sur les marchés, les placements en bourse en profitent.");
    p.assets.forEach((a) => {
      if (a.partnerCompany) return;
      const tv0 = a.value, tc0 = p.cash, td0 = p.debt, tz0 = p.dirty || 0;
      const K = R.ASSET_KINDS[a.kind];
      // qui a appris à lire les marchés subit un peu moins les secousses et gagne un peu mieux sa vie
      const vv = p.flags.analyste && (K.risk || 0) >= 2 && (K.risk || 0) <= 4 ? K.v * 0.8 : K.v; const gg = p.flags.analyste && (K.risk || 0) >= 2 && (K.risk || 0) <= 4 ? K.g + 0.006 : K.g;
      let rate = gg + vv * gauss(rng);
      if (a.rate !== undefined) rate = a.rate + vv * gauss(rng);
      if (this.market && MARKET_BETA[a.kind]) rate += this.market * MARKET_BETA[a.kind];
      if (this.bigCrash && GRAND_BETA[a.kind] !== undefined) rate += this.market * GRAND_BETA[a.kind];
      if (a.kind === "crypto") rate += this.cryptoShift;
      if ((a.kind === "livret" || a.kind === "obligations") && this.eco.zero > 0) rate = a.kind === "livret" ? 0 : -0.005;
      else if (a.kind === "livret" && rng() < 0.12) rate = 0;
      if (a.kind === "voiture" && a.rate === undefined) rate = -0.12;
      if (a.kind === "loufoque") rate = K.g + 0.25 * gauss(rng);
      if (a.empire) {
        // un empire est volatil, il peut doubler comme s'effondrer en une année
        rate = 0.1 + 0.3 * gauss(rng);
        if (rng() < 0.04 + a.level * 0.008) {
          rate = -(0.6 + rng() * 0.38);
          rep.lines.push("💥 Scandale, fraude découverte ou mauvais pari. Ton empire perd presque toute sa valeur en quelques semaines.");
          this.news(p, "💥 L'empire de " + p.name + " s'effondre brutalement.", "eco");
          p.flags["empire_" + a.level] && delete p.flags["empire_" + a.level];
        } else if (rate > 0.4) rep.lines.push("📈 Ton empire connaît une année extraordinaire.");
        const div = Math.round(Math.max(0, a.value) * 0.02); p.cash += div; rep.income += div;
      } else if (a.kind === "entreprise" && !a.partnerCompany && a.value >= 30000 && rng() < 0.010) {
        // plus l'entreprise est déjà grosse, moins le saut est spectaculaire
        const sf = Math.min(1, Math.sqrt(6000000 / Math.max(1, a.value)));
        const m = 1 + (4 + rng() * 18) * sf; rate = m - 1;
        rep.lines.push("🦄 Ton entreprise devient une licorne. Sa valeur est multipliée par " + Math.round(m) + ".");
        this.news(p, "🦄 L'entreprise de " + p.name + " explose, valorisation multipliée par " + Math.round(m) + ".", "eco");
      }
      if (a.pool) {
        // placements risqués, un coup de génie ou un effondrement peuvent tout changer en une année
        if (K.jackpot && rng() < K.jackpot[0]) { const m = K.jackpot[1] * (rng() < 0.12 ? 4 : 1); rate = m - 1; rep.lines.push("🚀 " + K.ic + " " + K.l + " ont frappé un grand coup, ta position a été multipliée par " + m + "."); this.news(p, "🚀 " + p.name + " touche le gros lot avec ses " + K.l.toLowerCase() + ", position multipliée par " + m + ".", "eco"); }
        else if (K.crash && rng() < K.crash[0]) { rate = -K.crash[1]; rep.lines.push("📉 " + K.ic + " " + K.l + " s'effondrent cette année. Tu perds une bonne partie de ta mise."); }
        if (a.kind === "levier" && this.bigCrash) { const call = Math.round(a.value * (1 + rng() * 1.5)); p.debt += call; rep.lines.push("📞 Appel de marge. Ton courtier te réclame " + C.fmt(call) + " en plus de la mise perdue."); rate = -0.95; }
      }
      if (K.floor !== undefined) rate = Math.max(K.floor, rate);
      let nv = Math.max(0, Math.round(a.value * (1 + rate + GF.mod(p, "place"))));
      // impôt sur les plus-values des placements financiers, avec report des pertes passées
      if (R.GAIN_TAXED.has(a.kind) && !a.empire && a.value > 0 && a.kind !== "loufoque") {
        const t = R.taxStep(nv / a.value - 1, a.carry || 0);
        const nv2 = Math.max(0, Math.round(a.value * (1 + t.r)));
        taxGain += Math.max(0, nv - nv2); nv = nv2; a.carry = Math.round(t.c * 1000) / 1000;
      }
      assetDelta += nv - a.value;
      a.value = nv;
      if (a.income) { p.cash += a.income; rep.income += a.income; }
      if (a.upkeep) { p.cash -= a.upkeep; rep.expenses += a.upkeep; }
      if (a.kind === "immo" && a.rent) { p.cash += a.rent; rep.income += a.rent; }
      RC.tk(p, "plac", a.name, (a.value - tv0) + (p.cash - tc0) - (p.debt - td0) + ((p.dirty || 0) - tz0));
    });
    p.assets = p.assets.filter((a) => a.value > 0 || a.income || a.partnerCompany);
    if (taxGain > 0) { rep.tax = (rep.tax || 0) + taxGain; if (taxGain >= 2000) rep.lines.push("🧾 Impôt sur les plus-values de tes placements, " + C.fmt(taxGain) + " déjà retirés de leur valeur."); }
    PL.yearly(this, p, rep);
    endAs();
    rep.assetDelta = assetDelta;
    // dépenses de vie
    let cost = 0;
    if (!p.prison && p.age >= 18) {
      p.lifestyle = "normal"; const L = R.LIFESTYLES.normal;
      // le train de vie suit le revenu net propre, jamais l'argent sale
      const ns = p.lastNetSalary || 0;
      let base = 14500 * (L.needs || 1) + R.comfortOf(ns) * (L.comfort || 1);
      const homeF = p.home === "parents" ? (p.age < 25 ? 0.7 : p.age < 30 ? 0.9 : 1) : p.home === "own" ? 0.85 : p.home === "street" ? 0.4 : 1;
      base *= homeF;
      if (p.home === "own") base += 0.012 * p.assets.filter((a) => a.kind === "immo").reduce((s, a) => s + a.value, 0);
      const kids = p.npcs.filter((n) => n.kind === "child" && n.alive && n.age < 19).length;
      base += kids * 4200;
      if (p.partner) base *= 0.82;
      if (C.hasFlag(p, "epargne_annee")) base *= 0.7;
      const pets = p.npcs.filter((n) => n.kind === "pet" && n.alive).length;
      base += pets * 500;
      if (C.studying(p)) base *= 0.8;
      if (p.retired) base *= 0.9;
      base *= 1 + GF.mod(p, "expense") + require("./naissance").habit(p);
      cost = Math.round(base);
      // quand les revenus sont faibles, on se serre la ceinture au lieu de s'endetter, sauf si on a de l'argent de côté
      cost = Math.min(cost, Math.round(Math.max(7500, 0.92 * Math.max(0, rep.income) + 0.05 * Math.max(0, p.cash))));
      // charge sur la fortune propre des trains de vie hauts (résidences, personnel, yacht)
      if (L.wealth) cost += Math.round(L.wealth * Math.max(0, JU.cleanWorth(p) - 200000));
    } else if (p.age < 18) {
      // l'argent de poche
      const ap = p.flags.classe_aisee ? 400 : p.flags.classe_modeste ? 90 : 200;
      if (p.age >= 8) { p.cash += ap; rep.income += ap; RC.tk(p, "rev", "Argent de poche", ap); }
      cost = p.age >= 8 ? Math.round(ap * 0.8 * 1) : 0;
    }
    p.cash -= cost; rep.expenses += cost; RC.tk(p, "dep", "Vie courante, logement, repas et sorties", -cost);
    // inflation sur l'argent qui dort, et charges des grandes fortunes
    if (p.cash > 5000) { const infl = Math.round(p.cash * 0.015); p.cash -= infl; rep.expenses += infl; RC.tk(p, "dep", "Inflation sur l'argent qui dort", -infl); }
    const nw = C.netWorth(p);
    if (nw > 150000) {
      // charges d'une fortune, qui s'allègent chez les très grandes fortunes (elles s'organisent)
      const seg = (lo, hi, r) => Math.max(0, Math.min(nw, hi) - lo) * r;
      let wt = Math.round(seg(150000, 1e6, 0.005) + seg(1e6, 4e6, 0.012) + seg(4e6, 3e7, 0.011) + seg(3e7, 3e8, 0.006) + seg(3e8, 1e12, 0.004));
      // le train de vie des grandes fortunes, résidences, personnel, voyages, gonfle avec la fortune
      wt += Math.round(Math.min(0.02 * nw, 0.004 * Math.max(0, nw - 2e6)));
      wt = Math.min(wt, Math.round(0.02 * nw + 0.3 * Math.max(0, rep.income)));
      p.cash -= wt; rep.expenses += wt; RC.tk(p, "dep", "Impôts et charges liés à ta fortune", -wt);
      if (wt >= 5000) rep.lines.push("🏛️ Impôts et charges liés à ta fortune, " + C.fmt(wt) + " cette année.");
    }
    // bonheur selon le niveau de vie
    p.stats.bonheur = C.clamp(p.stats.bonheur, 0, 100);
    this._lifestyleYear(p, rep);
    this._reputationYear(p, rep);
    // découvert, ensuite couvert par la vente d'actifs liquides
    if (p.cash < 0) {
      const liq = p.assets.filter((a) => (R.ASSET_KINDS[a.kind] || {}).liquid && a.value > 0).sort((a, b) => b.value - a.value);
      let sold = 0; const names = [];
      for (const a of liq) {
        if (p.cash >= 0) break;
        const take = Math.min(a.value, -p.cash);
        a.value -= take; p.cash += take; sold += take; names.push((R.ASSET_KINDS[a.kind] || {}).l || a.name);
      }
      if (sold > 0) rep.lines.push("💳 Tes dépenses de l'année dépassaient ton argent disponible. Pour éviter un découvert, " + C.fmt(Math.round(sold)) + " de placements ont été vendus automatiquement (" + names.join(", ").toLowerCase() + "). Garde plus de liquidités pour l'éviter.");
      p.assets = p.assets.filter((a) => a.value > 0 || a.income || a.partnerCompany);
    }
    // en dernier recours seulement, l'argent sale passe par des circuits discrets (avec une commission), sauf si le joueur l'a interdit
    JU.coverDeficit(p, rep);
    // découvert et intérêts
    if (p.cash < 0) { p.debt += Math.round(-p.cash); p.cash = 0; }
    if (p.debt > 0) {
      const interest = Math.round(p.debt * 0.055);
      p.debt += interest; rep.expenses += interest; RC.tk(p, "dep", "Intérêts de ta dette", -interest);
      // rembourse automatiquement quand il y a de l'argent
      const pay = Math.min(p.debt, Math.max(0, p.cash - 300));
      if (pay > 0 && p.age >= 18) { p.debt -= pay; p.cash -= pay; }
    }
    PL.debtCheck(this, p, rep);
    p.debt = Math.round(p.debt); p.cash = Math.round(p.cash);
    // prêts entre joueurs
    social.loanTick(this, p, rep);
    if (p.debt > 60000 && !p.flags.surendette) { p.flags.surendette = 1; p.queue.push({ id: "surendette", at: p.age + 1 }); }
    if (p.debt < 5000 && p.flags.surendette) delete p.flags.surendette;
  }

  _aging(p) {
    const rng = this.rng;
    const a = p.age;
    let drift = 0;
    if (a > 30) drift -= (a - 30) * 0.045;
    drift += (p.stats.sport - 50) * 0.012;
    if (p.stats.bonheur < 25) drift -= 1;
    if (p.stats.bonheur > 75) drift += 0.4;
    drift += (rng() - 0.5) * 2 + GF.mod(p, "health");
    p.stats.bonheur = C.clamp(p.stats.bonheur + GF.mod(p, "happy"), 0, 100);
    p.stats.sante = C.clamp(p.stats.sante + drift, 0, 100);
    // l'usure du corps
    if (a > 25 && !GF.mod(p, "sportKeep")) p.stats.sport = C.clamp(p.stats.sport - 0.4 - (a > 50 ? 0.5 : 0), 0, 100);
    if (a > 65 && !GF.mod(p, "charmeKeep")) p.stats.charme = C.clamp(p.stats.charme - 0.6, 0, 100);
    if (a > 75 && !GF.mod(p, "intelKeep")) p.stats.intel = C.clamp(p.stats.intel - 0.6, 0, 100);
    // le bonheur revient lentement vers 55
    p.stats.bonheur = C.clamp(p.stats.bonheur + (55 - p.stats.bonheur) * 0.06, 0, 100);
    if (p.stats.sante <= 0) p.dying = { cause: "d'épuisement total", final: false };
  }

  _naturalDeath(p, rep) {
    if (require("./parcours").immortal(p)) return;
    const rng = this.rng;
    const lifespanAdj = 1;
    const base = R.baseMortality(p.age * lifespanAdj);
    const hf = C.clamp(1 + (50 - p.stats.sante) / 38, 0.35, 5);
    const dm = p.cfg.danger === "douce" ? 0.55 : p.cfg.danger === "dure" ? 1.7 : 1;
    let pr = base * hf * dm * (1 - GF.mod(p, "safe") * 0.5);
    if (p.age < 14) pr *= 0.5;
    if (p.age > 100) pr = Math.max(pr, 0.4);
    if (rng() < pr) {
      const st = R.stageOf(p.age);
      p.dying = { cause: pick(rng, DEATH_CAUSES[st]), final: false };
      return;
    }
    // un accident ou un coup du sort, même quand tout va bien
    let acc = require("./mort").roll(this, p); if (acc && GF.mod(p, "safe") && rng() < GF.mod(p, "safe")) acc = null;
    if (acc) {
      p.dying = { cause: acc.cause, final: false, story: acc.story };
      if (rep) rep.lines.push("💥 " + acc.story);
    }
  }

  _npcTick(p) {
    const rng = this.rng;
    PROCHE.sync(p);
    // si la personne aimée est morte par un autre chemin, le couple ne peut pas continuer
    if (p.partner && p.partner.npc) {
      const lov = p.npcs.find((q) => q.id === p.partner.npc);
      if (!lov || !lov.alive) { p.partner = null; p.stats.bonheur = C.clamp(p.stats.bonheur - 10, 0, 100); }
    }
    p.npcs.forEach((n) => {
      if (!n.alive) return;
      n.age++;
      if (n.kind === "pet") { if (n.age > 14 && rng() < 0.15) { n.alive = false; n.deadAge = n.age; p.queue.push({ id: "deuil_animal", at: p.age + 1, slots: { pet: n.id } }); } return; }
      // décès naturels des proches
      if (n.age > 65) {
        const pr = R.baseMortality(n.age) * 0.9;
        if (rng() < pr) {
          n.alive = false; n.deadAge = n.age;
          if (n.kind === "mere" || n.kind === "pere" || n.kind === "spouse" || n.kind === "partner" || n.kind === "grandparent") p.queue.push({ id: "deuil_proche", at: p.age + 1, slots: { proche: n.id }, because: n.out ? { t: "de sortir " + n.name + " de ta vie", age: n.outAge || p.age } : null });
          if ((n.kind === "spouse" || n.kind === "partner") && p.partner && p.partner.npc === n.id) { p.partner = null; p.stats.bonheur = C.clamp(p.stats.bonheur - 12, 0, 100); }
        }
      }
      // l'amitié s'effrite sans entretien
      if (["friend", "bestfriend", "sibling"].includes(n.kind) && rng() < 0.2) n.close = C.clamp(n.close - 2, 0, 100);
    });
    // les enfants grandissent : étiquette
  }

  _flashes(p, rep) {
    const rng = this.rng;
    if (rng() > 0.62) return;
    const pool = kit.FLASHES.filter((f) => (!f.ages || (p.age >= f.ages[0] && p.age <= f.ages[1])) && (!f.need || C.check(p, f.need, this)) && !(f.tag === "loufoque" && p.cfg.loufoque === 0) && !(f.tag === "mature" && !this.settings.mature) && (!p.prison || (f.need && f.need.prison)));
    if (!pool.length) return;
    const f = pick(rng, pool);
    const x = { slots: {}, vals: { ville: p.city } };
    if (f.who) Object.keys(f.who).forEach((slot) => { x.slots[slot] = C.getOrMakeNpc(p, rng, f.who[slot]); });
    FX.applyFx(this, p, f.fx, x);
    const text = C.render(f.t, p, x);
    rep.flashes.push({ t: text, ic: f.ic || "📰" });
    p.journal.push({ age: p.age, text, ic: f.ic || "📰", tag: "flash" });
  }

  // ---------- mort ----------
  die(p, cause) {
    p.alive = false;
    p.dying = null;
    const net = C.netWorth(p);
    p.death = { age: p.age, cause, round: this.round, net, survivor: false };
    p.finalWorth = net;
    p.eventsDone = true;
    this.news(p, "☠️ " + p.name + " est mort" + (p.gender === "f" ? "e" : "") + " à " + p.age + " ans, " + cause + ".", "death");
    p.journal.push({ age: p.age, text: "Tu es mort" + (p.gender === "f" ? "e" : "") + " à " + p.age + " ans, " + cause + ".", ic: "⚰️", tag: "mort" });
    social.onDeath(this, p, net);
    return { cause, age: p.age, net };
  }

  _finishGame(reason) {
    this.endedReason = reason;
    this._relayEnd();
    this.alivePlayers().forEach((p) => {
      p.alive = false;
      const net = C.netWorth(p);
      p.death = { age: p.age, cause: reason === "cap" ? "arrêté(e) en pleine forme (fin de partie anticipée)" : "d'un grand âge de légende", round: this.round, net, survivor: true };
      p.finalWorth = net;
      p.wealthHistory.push({ age: p.age, net });
    });
    this.results = this._results();
    if (this.settings.ending === "vote") this._startReview();
    else this.phase = "over";
  }

  // ---------- fin par vote ----------
  _startReview() {
    this._relayEnd();
    this.phase = "review";
    // personne ne doit voir son vote joué par le pilote automatique à cause de l'accélération ou de rendez-vous manqués
    this.players.forEach((p) => { if (!p.bot) { p.auto = false; p.missed = 0; } });
    const order = this.players.slice().sort((a, b) => ((a.death ? a.death.age : a.age) - (b.death ? b.death.age : b.age)) || (a.seat - b.seat)).map((p) => p.seat);
    this.review = { order, idx: 0, ratings: {}, deadline: 0, minUntil: 0 };
    order.forEach((t) => { this.review.ratings[t] = {}; });
    this._beginLife();
  }

  _beginLife() {
    const R_ = this.review;
    const ms = this.settings.reviewTime === "none" ? 0 : Number(this.settings.reviewTime) * 1000 * this.timeScale;
    R_.deadline = ms ? this.now() + ms : 0;
    R_.minUntil = this.now() + 5000 * this.timeScale;
    this.players.forEach((p) => { p.botAt = this.now() + (1800 + Math.floor(this.rng() * 4000)) * this.timeScale; });
  }

  reviewTarget() { return this.review ? this.review.order[this.review.idx] : null; }
  canRate(seat, target) {
    if (seat === target) return this.settings.selfRate || this.players.length === 1;
    return !!this.players[seat];
  }
  raters(target) { return this.players.filter((p) => this.canRate(p.seat, target)); }

  rate(seat, score) {
    if (this.phase !== "review") return { ok: false };
    const t = this.reviewTarget();
    const n = Math.round(Number(score));
    if (!(n >= 1 && n <= 10) || !this.canRate(seat, t)) return { ok: false, error: "Tu ne peux pas noter cette vie." };
    this.review.ratings[t][seat] = n;
    this.players[seat].missed = 0;
    return { ok: true };
  }

  // Le jury d'une IA lit la vie en entier. Chaque IA a ses goûts (argent, bonheur, amour, morale, aventure),
  // mais personne ne peut donner un grand score à une vie passée en prison, ruinée ou gâchée.
  _botRate(p) {
    const t = this.players[this.reviewTarget()];
    const rng = this.rng;
    const net = t.finalWorth !== undefined ? t.finalWorth : C.netWorth(t);
    const age = t.death ? t.death.age : t.age;
    const m = t.mem || {};
    const taste = (k) => 0.55 + (((p.seat * 7919 + k * 104729 + (this.seed || 0)) >>> 0) % 1000) / 1000 * 0.9;
    const wMoney = taste(1), wHappy = taste(2), wLove = taste(3), wMoral = taste(4), wAdv = taste(5), wAmb = taste(6);
    let sc = 1.4;
    // fortune, avec un effet qui s'écrase vite
    sc += (net <= 0 ? -0.8 : Math.min(2.2, Math.log10(1 + net / 50000) * 1.1)) * wMoney;
    if (m.poorYears > 15) sc -= 0.8;
    // bonheur moyen sur toute la vie
    const hap = m.bhN ? m.bhSum / m.bhN : t.stats.bonheur;
    sc += C.clamp((hap - 82) / 10, -2.6, 1.2) * wHappy;
    // prison
    const jail = m.jailYears || 0;
    sc -= Math.min(4.8, jail * 0.3) * (0.8 + wMoral * 0.5);
    sc -= Math.max(0, (m.sentences || 1) - 1) * 0.3;
    // morale
    sc -= Math.min(1.5, (t.record || 0) * 0.25) * wMoral;
    // durée de vie
    sc += C.clamp((age - 55) / 30, -1.6, 0.6);
    // amour et famille
    sc += Math.min(1.0, (m.partnerYears || 0) / 40) * wLove;
    sc += Math.min(0.75, t.npcs.filter((n) => n.kind === "child" && n.alive).length * 0.25) * wLove;
    sc -= Math.min(0.6, (m.divorces || 0) * 0.2);
    // réussites racontées par le registre
    const wins = (t.ledger || []).filter((l) => ["metier", "argent", "etudes", "carriere"].includes(l.kind)).reduce((s, l) => s + l.w, 0);
    sc += Math.min(1.4, wins / 30) * wAmb;
    // vie remplie
    sc += Math.min(1.0, t.journal.length / 160) * wAdv;
    sc += gauss(rng) * 0.7;
    this.rate(p.seat, C.clamp(Math.round(sc), 1, 10));
  }

  _reviewTick(t) {
    const R_ = this.review;
    const target = this.reviewTarget();
    let changed = false;
    for (const p of this.raters(target)) {
      if (R_.ratings[target][p.seat] === undefined && this.controlled(p) && t >= p.botAt) { this._botRate(p); changed = true; }
    }
    const done = this.raters(target).every((p) => R_.ratings[target][p.seat] !== undefined);
    if ((done && t >= R_.minUntil) || (R_.deadline && t >= R_.deadline)) {
      R_.idx++;
      if (R_.idx >= R_.order.length) this._endReview();
      else this._beginLife();
      changed = true;
    }
    return changed;
  }

  _endReview() {
    this.results = this._results();
    this.phase = "over";
  }

  _results() {
    const list = this.players.map((p) => {
      const rs = this.review ? Object.values(this.review.ratings[p.seat] || {}) : [];
      const avg = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null;
      return { seat: p.seat, name: p.name, net: p.finalWorth !== undefined ? p.finalWorth : C.netWorth(p), age: p.death ? p.death.age : p.age, cause: p.death ? p.death.cause : "", survivor: !!(p.death && p.death.survivor), avg, votes: rs.length };
    });
    if (this.settings.ending === "vote") list.sort((a, b) => ((b.avg === null ? 5 : b.avg) - (a.avg === null ? 5 : a.avg)) || (b.votes - a.votes) || (b.net - a.net));
    else list.sort((a, b) => b.net - a.net);
    return list;
  }

  // prochaine action quand tout est mort (déclenché par tick)
  checkOver() {
    if (this.phase === "recap" && !this.alivePlayers().length) {
      // tous les joueurs ont vu leur bilan ou le délai est passé
      this._finishGame("allDead");
      return true;
    }
    return false;
  }

  readyRecap(seat) {
    const p = this.players[seat];
    if (!p || this.phase !== "recap") return { ok: false };
    p.ready = true; p.missed = 0;
    return { ok: true };
  }
}

function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

RC.use({ snapshot: (p) => snapshot(p), diffChips: (a, b, p) => diffChips(a, b, p) });
function snapshot(p) {
  return {
    stats: Object.assign({}, p.stats), traits: Object.assign({}, p.traits), cash: p.cash, debt: p.debt, grade: p.school.grade,
    job: p.job ? p.job.title + "|" + p.job.salary : null, jobTitle: p.job ? p.job.title : null, assets: p.assets.map((a) => a.id + "|" + a.name), prison: !!p.prison,
    npcs: p.npcs.map((n) => ({ id: n.id, close: n.close, alive: n.alive, kind: n.kind, name: n.name })), edu: p.school.edu, record: p.record, home: p.home,
  };
}

function diffChips(b, a, p, cost) {
  const chips = [];
  Object.keys(R.STATS).forEach((k) => { const d = Math.round(a.stats[k]) - Math.round(b.stats[k]); if (d) chips.push({ k: "stat", id: k, ic: R.STATS[k].ic, l: R.STATS[k].l, d }); });
  Object.keys(R.TRAITS).forEach((k) => { const d = Math.round(a.traits[k]) - Math.round(b.traits[k]); if (Math.abs(d) >= 1) chips.push({ k: "trait", id: k, ic: R.TRAITS[k].ic, l: R.TRAITS[k].l, d }); });
  const dc = Math.round(a.cash - b.cash);
  if (dc) chips.push({ k: "cash", ic: "💰", l: "Argent", d: dc, money: true });
  const dd = Math.round(a.debt - b.debt);
  if (dd) chips.push({ k: "debt", ic: "📉", l: "Dettes", d: dd, money: true, bad: dd > 0 });
  const dg = Math.round(a.grade - b.grade);
  if (dg) chips.push({ k: "notes", ic: "📝", l: "Niveau scolaire", d: dg });
  if (b.job !== a.job) {
    if (!b.job && a.job) chips.push({ k: "job", t: "💼 Nouveau métier " + a.jobTitle + " (" + C.fmt(Number(a.job.split("|")[1])) + " par an)" });
    else if (b.job && !a.job) chips.push({ k: "job", t: "💼 Tu n'as plus d'emploi" });
    else if (b.jobTitle !== a.jobTitle) chips.push({ k: "job", t: "💼 Nouveau poste " + a.jobTitle });
    else chips.push({ k: "job", t: "💼 Salaire modifié (" + C.fmt(Number(a.job.split("|")[1])) + " par an)" });
  }
  const bIds = new Set(b.assets); const aIds = new Set(a.assets);
  a.assets.forEach((s) => { if (!bIds.has(s)) chips.push({ k: "item", t: "🎁 Tu acquiers " + s.split("|")[1] }); });
  b.assets.forEach((s) => { if (!aIds.has(s)) chips.push({ k: "item", t: "🧳 Tu perds " + s.split("|")[1], bad: true }); });
  if (!b.prison && a.prison) chips.push({ k: "prison", t: "⛓️ Direction la prison", bad: true });
  if (b.prison && !a.prison) chips.push({ k: "prison", t: "🔓 Tu es libre" });
  a.npcs.forEach((n) => {
    const o = b.npcs.find((q) => q.id === n.id);
    if (!o) { if (n.kind !== "pet") chips.push({ k: "rel", t: "🤝 Nouvelle rencontre " + n.name }); else chips.push({ k: "rel", t: "🐾 " + n.name + " rejoint ta vie" }); return; }
    if (o.alive && !n.alive) chips.push({ k: "rel", t: "🕯️ " + n.name + " n'est plus là", bad: true });
    else if (n.close - o.close >= 5) chips.push({ k: "rel", t: "💞 Plus proche de " + n.name });
    else if (n.close - o.close <= -5) chips.push({ k: "rel", t: "💔 Moins proche de " + n.name, bad: true });
    if (o.kind !== n.kind && n.kind === "partner") chips.push({ k: "rel", t: "💘 " + n.name + " devient ton ou ta partenaire" });
    if (o.kind !== n.kind && n.kind === "spouse") chips.push({ k: "rel", t: "💍 Tu épouses " + n.name });
    if (o.kind !== n.kind && n.kind === "ex") chips.push({ k: "rel", t: "💔 Tu quittes " + n.name, bad: true });
  });
  if (b.edu !== a.edu) chips.push({ k: "edu", t: "🎓 Nouveau diplôme" });
  if (b.home !== a.home) chips.push({ k: "home", t: "🏠 Nouveau logement" });
  return chips;
}

module.exports = { Game, PROJECT_FLAGS };
