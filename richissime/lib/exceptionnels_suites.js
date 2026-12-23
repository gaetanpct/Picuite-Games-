// ============================================================
// RICHISSIME DESTINY — Les suites des situations exceptionnelles
// Un exceptionnel n'est plus un coup unique. Chaque situation laisse des suites sur plusieurs années.
// Heureuses, des revenus, des honneurs, une santé qui tient, des jaloux. Malheureuses, des soins, des procès,
// un moral qui remonte lentement, des remboursements partiels, parfois une rechute ou un coup de théâtre.
// Chaque suite est décrite par un petit tableau (voir tick plus bas). Tous les textes évitent les deux-points.
// ============================================================
const C = require("./core");
const JU = require("./justice");

const clamp = C.clamp, fmt = C.fmt;
const net = (p) => C.netWorth(p);
const REF = require("./exceptionnels_ref");
const sum = REF.sum, cost = REF.cost;
const bump = (p, k, d) => { if (k in p.stats) p.stats[k] = clamp(p.stats[k] + d, 0, 100); };
const FX = () => require("./fx");
const fx = (g, p, o) => FX().applyFx(g, p, o, { slots: {}, vals: {}, hard: true });
const bigCo = (p) => p.assets.filter((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire).sort((a, b) => b.value - a.value)[0];
const bigAsset = (p) => p.assets.filter((a) => !a.pool && !a.partnerCompany).sort((a, b) => b.value - a.value)[0];

// montant d'un événement, en positif ou en négatif
function amount(p, d, ev) {
  let m = 0;
  if (ev.lost) m += Math.round((d.lost || 0) * ev.lost);
  if (ev.gain) m += Math.round((d.gain || 0) * ev.gain);
  if (ev.cash) m += ev.cash[0] < 0 ? -cost(p, Math.abs(ev.cash[0]), ev.cash[1], ev.cash[2]) : sum(p, ev.cash[0], ev.cash[1], ev.cash[2]);
  return m;
}
const say = (t, m) => (typeof t === "string" ? t.replace("{m}", fmt(Math.abs(m))) : t);

// applique un tableau de suite pour une année. Renvoie un texte, ou rien.
function tickSpec(spec, g, p, d, e) {
  const k = e.k, last = k >= spec.y;
  let out = [];
  // effets de chaque année
  if (spec.cash) { const m = (spec.cash[0] < 0 ? -cost(p, Math.abs(spec.cash[0]), spec.cash[1], spec.cash[2]) : sum(p, spec.cash[0], spec.cash[1], spec.cash[2])) * (spec.decay ? Math.pow(spec.decay, k - 1) : 1); p.cash += Math.round(m); d.run = (d.run || 0) + m; }
  if (spec.stat) Object.keys(spec.stat).forEach((s) => bump(p, s, spec.stat[s]));
  if (spec.floors) Object.keys(spec.floors).forEach((s) => { if (s in p.stats && p.stats[s] < spec.floors[s]) p.stats[s] = spec.floors[s]; });
  if (spec.caps && k <= (spec.capYears || spec.y)) Object.keys(spec.caps).forEach((s) => { if (s in p.stats && p.stats[s] > spec.caps[s]) p.stats[s] = spec.caps[s]; });
  if (spec.pro) { try { fx(g, p, { pro: spec.pro }); } catch (er) { /* pas de métier */ } }
  if (spec.bond) { const n = p.partner ? p.npcs.find((q) => q.id === p.partner.npc) : null; if (n) n.close = Math.max(n.close, spec.bond); }
  if (spec.grow) { const a = spec.grow === "co" ? bigCo(p) : null; if (a) a.value = Math.round(a.value * (1 + (spec.rate || 0.1))); if (spec.grow === "pools") p.assets.forEach((x) => { if (x.pool) x.value = Math.round(x.value * (1 + (spec.rate || 0.05))); }); if (spec.grow === "assets") p.assets.forEach((x) => { if (!x.pool && !x.partnerCompany) x.value = Math.round(x.value * (1 + (spec.rate || 0.05))); }); }
  if (spec.dirty) JU.addDirty(p, Math.round(spec.dirty * (JU.dirty(p) || 0)) || 0);
  // événements possibles
  let ended = false;
  (spec.ev || []).forEach((ev) => {
    if (ended && !ev.always) return;
    if (ev.from && k < ev.from) return;
    if (ev.to && k > ev.to) return;
    if (ev.once && d.done && d.done[ev.id]) return;
    if (ev.need && !ev.need(g, p, d)) return;
    if (g.rng() >= ev.p) return;
    d.done = d.done || {}; d.done[ev.id || ev.t] = 1;
    const m = amount(p, d, ev);
    p.cash += m;
    if (ev.stat) Object.keys(ev.stat).forEach((s) => bump(p, s, ev.stat[s]));
    if (ev.set) Object.keys(ev.set).forEach((s) => { if (s in p.stats) p.stats[s] = clamp(ev.set[s], 0, 100); });
    if (ev.dirty) JU.addDirty(p, Math.round(ev.dirty * (JU.dirty(p) || 0)));
    if (ev.fn) { try { ev.fn(g, p, d); } catch (er) { /* non applicable */ } }
    if (ev.prison) { try { fx(g, p, { prison: ev.prison }); } catch (er) { /* déjà en prison */ } }
    out.push(say(ev.t, m));
    if (ev.end) { ended = true; e.left = 0; }
  });
  if (k === 1 && spec.first) out.unshift(say(spec.first, d.run || 0));
  if (!out.length && !last && spec.mid && k % (spec.midEvery || 1) === 0) out.push(say(spec.mid, d.run || 0));
  if (last && !ended && spec.last) out.push(say(spec.last, d.run || 0));
  return out.length ? out.join(" ") : null;
}

// ------------------------------------------------------------
// Les tableaux de suites. y = nombre d'années. Les montants suivent la fortune, avec un plancher et un plafond.
// ------------------------------------------------------------
const S = {
  // ---------- les malheurs ----------
  ponzi: { y: 3, stat: {}, ev: [
    { id: "collectif", p: 0.4, lost: 0.12, t: "L'action collective des victimes aboutit et te rend {m}.", once: true },
    { id: "saisie", p: 0.25, lost: 0.06, t: "Les enquêteurs saisissent des comptes cachés de l'escroc, tu en touches {m}.", once: true },
    { id: "honte", p: 0.3, stat: { bonheur: -3 }, t: "Tes amis te font sentir que tu aurais dû te méfier." },
  ], last: "Le dossier est clos. Tu ne reverras pas le reste." },
  incendie: { y: 2, ev: [
    { id: "assur", p: 0.55, lost: 0.25, t: "Après une longue bataille, l'assurance finit par verser {m}.", once: true },
    { id: "ruines", p: 0.35, lost: 0.12, from: 2, t: "Les ruines cachaient un terrain constructible, il rapporte {m}.", once: true },
  ], first: "Les experts d'assurance défilent et tout traîne.", last: "Tu tournes la page, il ne reste que des cendres." },
  divorce_siecle: { y: 3, cash: [-0.006, 5000, 70000], caps: { bonheur: 55 }, capYears: 2, ev: [
    { id: "presse", p: 0.2, stat: { repute: -3 }, t: "Ton ex raconte tout à la presse." },
    { id: "libre", p: 0.7, from: 3, stat: { bonheur: 8, repute: 2 }, t: "Tu retrouves goût à la vie, seul(e) et libre." },
  ], mid: "La pension et les frais d'avocat pèsent encore sur tes comptes." },
  scandale: { y: 4, caps: { repute: 50 }, capYears: 2, ev: [
    { id: "livre", p: 0.3, cash: [0.012, 8000, 120000], stat: { repute: -2 }, t: "Un éditeur te paie {m} pour ta version des faits.", once: true },
    { id: "retour", p: 0.4, from: 3, stat: { repute: 18, bonheur: 6 }, t: "Un portrait sincère dans la presse relance ton image. Le public pardonne.", once: true, end: true },
  ], last: "L'affaire s'efface, mais pas tout à fait." },
  deepfake: { y: 3, caps: { repute: 55 }, capYears: 1, ev: [
    { id: "justice", p: 0.45, from: 2, cash: [0.02, 10000, 200000], stat: { repute: 22, bonheur: 6 }, t: "L'auteur de la fausse vidéo est identifié et condamné. Tu obtiens {m} de dommages.", once: true, end: true },
  ], last: "La plainte est classée. Le doute restera toujours un peu." },
  accident_grave: { y: 4, cash: [-0.004, 3000, 50000], floors: {}, ev: [
    { id: "r1", p: 1, from: 1, to: 3, fn: (g, p) => { if (p.stats.sante < 60) p.stats.sante = clamp(p.stats.sante + 7, 0, 60); }, t: "La rééducation avance et ton corps reprend peu à peu des forces." },
    { id: "ambassadeur", p: 0.5, from: 4, stat: { repute: 5, bonheur: 5, sport: 8 }, t: "Ton parcours inspire. On t'invite comme ambassadeur(drice) d'une association de blessés.", once: true },
  ], last: "Tu as fini la rééducation. Tu vis autrement, mais tu vis." },
  maladie_rare: { y: 6, cash: [-0.012, 5000, 90000], caps: { sante: 45 }, capYears: 6, ev: [
    { id: "cure", p: 0.22, from: 2, set: { sante: 75 }, stat: { bonheur: 15 }, t: "Un essai clinique réussit et change tout. Tu es guéri(e) ou presque.", once: true, end: true },
    { id: "asso", p: 0.25, from: 2, stat: { bonheur: 3, repute: 2 }, t: "Tu fondes un groupe de patients, l'entraide fait du bien.", once: true },
  ], mid: "Les soins continuent, longs et coûteux.", last: "Ta maladie se stabilise. Tu apprends à vivre avec." },
  redressement: { y: 3, dirty: -0.06, ev: [
    { id: "penal", p: 0.35, cash: [-0.015, 10000, 150000], t: "Le fisc ajoute des pénalités de retard, {m} de plus.", once: true },
    { id: "radar", p: 0.2, from: 2, prison: 1, stat: { repute: -3 }, t: "Un juge relève des irrégularités et te condamne à un an ferme.", once: true },
  ], mid: "Le fisc garde un oeil sur tes comptes.", last: "Le dossier est enfin clos." },
  banque_faillite: { y: 3, ev: [
    { id: "garantie", p: 0.85, from: 2, lost: 0.22, t: "Le fonds de garantie te rembourse enfin {m}.", once: true },
    { id: "liquid", p: 0.5, from: 3, lost: 0.1, t: "La liquidation de la banque verse un dernier dividende de {m}.", once: true },
  ], first: "Tes comptes sont gelés le temps de l'enquête." },
  associe_disparu: { y: 3, grow: "co", rate: 0.12, ev: [
    { id: "retrouve", p: 0.4, lost: 0.35, t: "Un détective retrouve ton associé à l'autre bout du monde et récupère {m}.", once: true, stat: { bonheur: 5 } },
    { id: "plainte", p: 0.2, stat: { repute: 2 }, t: "Le procès de ton ancien associé fait de toi la victime idéale." },
  ], mid: "Tu reconstruis ton entreprise, un client après l'autre.", last: "L'entreprise tient debout, sans lui." },
  kidnapping: { y: 5, cash: [-0.003, 3000, 60000], caps: { bonheur: 62 }, capYears: 2, ev: [
    { id: "arrest", p: 0.3, from: 2, to: 4, lost: 0.12, stat: { repute: 3, bonheur: 5 }, t: "Les ravisseurs sont arrêtés, la police te rend {m}.", once: true },
  ], mid: "Gardes du corps et alarmes, la sécurité te coûte cher.", midEvery: 2, last: "Tu dors enfin sans regarder derrière toi." },
  cambriolage: { y: 2, cash: [-0.002, 2000, 30000], ev: [
    { id: "assur", p: 0.5, lost: 0.3, t: "L'assurance finit par rembourser {m}.", once: true },
    { id: "bande", p: 0.25, from: 2, lost: 0.1, t: "La bande est arrêtée et la police te rend une partie du butin, {m}.", once: true },
  ], first: "Alarmes, grilles, caméras. Tu fais blinder la maison." },
  burnout: { y: 3, caps: { bonheur: 48, sante: 58 }, capYears: 2, ev: [
    { id: "reconv", p: 0.35, from: 2, stat: { bonheur: 10, intel: 2 }, t: "Tu te reconvertis dans une activité plus douce, et ça te réussit.", once: true },
    { id: "reprise", p: 0.8, from: 3, stat: { bonheur: 10, sante: 8 }, t: "Tu reprends le travail doucement, sans te perdre.", once: true },
  ], mid: "La reprise est lente, tu apprends à dire non." },
  proces_monstre: { y: 2, ev: [
    { id: "appel", p: 0.38, from: 2, lost: 0.45, stat: { repute: 6 }, t: "Tu gagnes en appel et récupères {m}.", once: true },
    { id: "perdu", p: 0.62, from: 2, cash: [-0.012, 5000, 90000], t: "Tu perds en appel. Les frais s'ajoutent, {m} de plus.", once: true },
  ], first: "Tes avocats préparent l'appel." },
  escroc_romantique: { y: 3, caps: { bonheur: 62 }, capYears: 1, ev: [
    { id: "arrete", p: 0.22, from: 2, lost: 0.25, stat: { bonheur: 5 }, t: "L'escroc est arrêté. La justice te rend {m}.", once: true },
    { id: "confiance", p: 0.8, from: 3, stat: { bonheur: 8 }, t: "Tu recommences à faire confiance, avec prudence.", once: true },
  ] },
  catastrophe: { y: 2, ev: [
    { id: "aide", p: 0.7, lost: 0.2, t: "Une aide d'État et l'assurance te versent {m}.", once: true },
  ], grow: "assets", rate: 0.12, mid: "La reconstruction avance.", last: "Tout est reconstruit, un peu mieux qu'avant." },
  spirale_jeu: { y: 5, ev: [
    { id: "rechute", p: 0.35, to: 4, cash: [-0.02, 5000, 100000], stat: { bonheur: -5, repute: -2 }, t: "Une rechute, une soirée de trop et {m} de perdus." },
    { id: "gueri", p: 0.3, from: 3, stat: { bonheur: 12, repute: 3 }, t: "Tu te fais aider et tu t'en sors. Plus un euro au casino.", once: true, end: true },
  ], last: "Tu tiens bon, un jour après l'autre." },

  // ---------- les situations heureuses de l'enfance et de la famille ----------
  prodige: { y: 6, stat: { intel: 2, repute: 1 }, ev: [{ id: "prix", p: 0.3, cash: [0.004, 5000, 40000], t: "Un prix de jeunes talents te rapporte {m}." }] },
  talent: { y: 5, pro: { skill: 3 }, ev: [{ id: "match", p: 0.3, cash: [0.006, 8000, 80000], stat: { repute: 3 }, t: "Un grand rendez-vous te met en lumière et te rapporte {m}." }] },
  mecene_ecole: { y: 4, stat: { intel: 1 }, last: "Tu finis tes études sans dette, grâce à ton mécène." },
  foudre: { y: 6, bond: 90, stat: { bonheur: 2 }, ev: [{ id: "voeux", p: 0.2, stat: { repute: 2, bonheur: 4 }, t: "Un magazine publie votre histoire d'amour." }] },
  jumeau: { y: 4, stat: { bonheur: 2 }, ev: [{ id: "affaire", p: 0.25, cash: [0.008, 8000, 80000], t: "Vous montez une petite affaire ensemble, elle rapporte {m}.", once: true }] },
  heritage_inconnu: { y: 3, ev: [
    { id: "cousin", p: 0.45, cash: [-0.005, 3000, 50000], stat: { bonheur: 1 }, t: "Un cousin éloigné te demande de l'aide, tu lui donnes {m}." },
    { id: "succession", p: 0.2, cash: [-0.01, 5000, 80000], t: "Une branche de la famille conteste la succession, ça coûte {m}.", once: true },
  ] },
  amour_triomphe: { y: 4, bond: 88, stat: { bonheur: 2 } },

  // ---------- l'argent ----------
  chasseur_tetes: { y: 3, pro: { skill: 3, net: 3 }, stat: { repute: 1 } },
  brevet_miracle: { y: 4, cash: [0.01, 10000, 150000], ev: [{ id: "copie", p: 0.2, cash: [-0.01, 5000, 80000], t: "Un concurrent copie ton brevet, l'avocat coûte {m}." }], mid: "Les royalties continuent de tomber." },
  mise_gagnante: { y: 3, ev: [
    { id: "rejoue", p: 0.45, from: 2, to: 3, fn: (g, p) => { const m = sum(p, 0.04, 5000, 200000); p.cash += g.rng() < 0.5 ? m : -m; }, stat: { bonheur: 2 }, t: "Tu rejoues un peu, et le hasard décide.", once: true },
  ] },
  tableau_grenier: { y: 3, stat: { repute: 1 }, ev: [{ id: "musee", p: 0.4, cash: [0.008, 8000, 100000], t: "Un musée emprunte le tableau et te verse {m}." }] },
  tresor: { y: 2, ev: [{ id: "etat", p: 0.8, gain: -0.12, t: "L'État réclame sa part du trésor, {m} de droits.", once: true }] },
  contrat_siecle: { y: 4, cash: [0.012, 15000, 300000], pro: { skill: 2 }, mid: "Le contrat porte ses fruits, année après année." },
  startup_rachetee: { y: 3, cash: [0.008, 10000, 250000], ev: [{ id: "debarque", p: 0.35, from: 3, stat: { bonheur: -3 }, t: "Les nouveaux patrons te poussent vers la sortie, mais avec les honneurs.", once: true }] },
  krach_evite: { y: 3, grow: "pools", rate: 0.05, stat: { repute: 1 } },
  davos: { y: 5, pro: { net: 2 }, ev: [{ id: "tuyau", p: 0.35, fn: (g, p) => p.assets.forEach((x) => { if (x.pool) x.value = Math.round(x.value * 1.1); }), t: "Un tuyau glané dans les couloirs de Davos fait gonfler tes placements." }] },
  societe_sauvee: { y: 3, grow: "co", rate: 0.12, stat: { repute: 1 }, mid: "L'entreprise sauvée prend de la valeur." },
  crowdfunding: { y: 3, cash: [0.006, 8000, 120000], stat: { repute: 1 } },
  mecene_projet: { y: 3, cash: [0.006, 8000, 100000], stat: { repute: 1 } },
  loterie: { y: 5, ev: [
    { id: "demandes", p: 0.5, cash: [-0.006, 3000, 80000], stat: { bonheur: 1 }, t: "Famille, amis et inconnus te réclament une part du gros lot, tu donnes {m}." },
    { id: "ami", p: 0.2, stat: { bonheur: 6 }, t: "Un vrai ami t'aide à garder la tête froide.", once: true },
    { id: "malediction", p: 0.15, to: 3, cash: [-0.02, 5000, 150000], stat: { bonheur: -4 }, t: "Un placement douteux dévore {m}, comme la malédiction des gagnants.", once: true },
  ] },
  idee_douche: { y: 4, cash: [0.008, 8000, 150000], mid: "Ton idée géniale se vend toujours aussi bien." },
  gisement: { y: 5, cash: [0.01, 10000, 200000], decay: 0.9, mid: "Le gisement rapporte encore." },
  titre_noblesse: { y: 5, stat: { repute: 1 }, ev: [{ id: "gala", p: 0.4, cash: [-0.003, 3000, 40000], stat: { repute: 2 }, t: "Les galas de la haute société coûtent {m}, et ouvrent des portes." }] },
  fondation: { y: 6, cash: [-0.003, 3000, 50000], stat: { repute: 2, bonheur: 2 }, ev: [{ id: "dons", p: 0.4, cash: [0.008, 8000, 100000], t: "Ton gala annuel attire des donateurs, ils versent {m}." }] },
  mariage_vegas: { y: 3, ev: [
    { id: "annule", p: 0.45, from: 2, stat: { bonheur: -4, repute: -1 }, fn: (g, p) => { const n = p.partner ? p.npcs.find((q) => q.id === p.partner.npc) : null; if (n) { n.kind = "ex"; n.close = 20; p.partner = null; } }, t: "Le mariage éclair est annulé, vous étiez tous les deux d'accord pour ne plus en parler.", once: true, end: true },
    { id: "reste", p: 0.8, from: 3, stat: { bonheur: 8 }, t: "Contre toute attente, vous êtes toujours ensemble.", once: true },
  ] },

  // ---------- la santé ----------
  guerison: { y: 5, floors: { sante: 70 }, stat: { bonheur: 2 } },
  centenaire: { y: 5, floors: { sante: 62 }, stat: { bonheur: 2 }, ev: [{ id: "visites", p: 0.4, stat: { repute: 2 }, t: "Les journalistes viennent te voir pour connaître ton secret." }] },
  greffe: { y: 5, floors: { sante: 65 }, ev: [{ id: "rejet", p: 0.12, to: 4, stat: { sante: -15, bonheur: -5 }, t: "Ton corps montre des signes de rejet, il faut tout reprendre.", once: true }], last: "Ton greffon a pris, tu peux enfin y croire." },

  // ---------- sport, arts, sciences ----------
  consecration: { y: 4, floors: { repute: 70 }, cash: [0.01, 10000, 250000] },
  tube: { y: 5, floors: { repute: 65 }, cash: [0.01, 10000, 250000], decay: 0.8, mid: "Le tube passe encore partout." },
  oeuvre_culte: { y: 6, floors: { repute: 60 }, cash: [0.006, 8000, 150000], decay: 0.9 },
  decouverte: { y: 5, stat: { repute: 1 }, cash: [0.008, 10000, 150000], mid: "Les conférences et les invitations s'enchaînent." },
  nobel: { y: 5, floors: { repute: 80 }, cash: [0.008, 10000, 150000] },
  michelin: { y: 5, cash: [0.008, 10000, 150000], ev: [{ id: "etoile", p: 0.15, cash: [-0.01, 8000, 100000], stat: { bonheur: -5, repute: -3 }, t: "Le guide menace de retirer une étoile et tu investis {m} pour la sauver." }] },
  mission_historique: { y: 3, floors: { repute: 70 }, cash: [0.006, 8000, 100000] },
  casting_mondial: { y: 4, cash: [0.012, 15000, 250000], stat: { repute: 2 } },
  selection: { y: 4, floors: { repute: 65 }, cash: [0.006, 8000, 100000] },
  marque_legende: { y: 5, cash: [0.01, 15000, 250000] },
  one_man_show: { y: 4, cash: [0.01, 10000, 200000], stat: { repute: 1 } },
  sponsor_vie: { y: 5, cash: [0.008, 10000, 200000] },
  heros_direct: { y: 3, floors: { repute: 68 }, ev: [{ id: "invit", p: 0.4, cash: [0.004, 5000, 60000], t: "Les plateaux télé t'invitent et te paient {m}." }] },
  tour_monde: { y: 2, stat: { repute: 2 }, ev: [{ id: "recit", p: 0.7, cash: [0.008, 8000, 100000], t: "Le récit de ton tour du monde se vend très bien, {m} de droits.", once: true }] },
  everest: { y: 3, stat: { repute: 2 }, ev: [{ id: "conf", p: 0.35, cash: [0.006, 6000, 80000], t: "Les entreprises te paient {m} pour parler de dépassement de soi." }] },

  // ---------- pouvoir, crime et prison ----------
  gouvernement: { y: 4, floors: { repute: 65 }, pro: { net: 2 }, ev: [{ id: "remaniement", p: 0.25, stat: { repute: -4 }, t: "Un remaniement te met sur la sellette." }] },
  conseiller_ombre: { y: 4, cash: [0.01, 10000, 200000], ev: [{ id: "affaire", p: 0.2, stat: { repute: -10 }, t: "Un scandale d'État éclabousse ton nom, toi qui devais rester discret." }] },
  lanceur_alerte: { y: 4, ev: [
    { id: "menaces", p: 0.3, to: 3, stat: { bonheur: -3 }, cash: [-0.005, 3000, 50000], t: "Menaces, filatures, avocats. Ta vie est surveillée et ça te coûte {m}." },
    { id: "honneur", p: 1, from: 4, stat: { repute: 10, bonheur: 6 }, t: "Une grande ONG te décerne un prix pour ton courage.", once: true },
  ] },
  repenti_star: { y: 3, cash: [0.006, 8000, 120000], ev: [{ id: "clan", p: 0.15, cash: [-0.01, 5000, 80000], stat: { bonheur: -4 }, t: "Ton ancien clan fait passer un message et il te coûte {m} en protection." }] },
  disparition: { y: 3, stat: { bonheur: 4 }, ev: [{ id: "reconnu", p: 0.2, stat: { bonheur: -2 }, t: "Un voyageur te reconnaît dans ton village et promet de se taire." }] },
  casse_cellule12: { y: 4, ev: [
    { id: "piste", p: 0.2, dirty: -0.25, t: "Les enquêteurs remontent la piste et saisissent une partie du butin." },
    { id: "pris", p: 0.07, from: 2, prison: 2, stat: { repute: -5 }, t: "La police finit par te cueillir à l'aube.", once: true },
  ], mid: "Tu fais profil bas." },
  cavale_doree: { y: 5, cash: [-0.008, 5000, 100000], stat: { bonheur: 3 }, ev: [{ id: "rattrape", p: 0.12, prison: 1, t: "Les autorités te rattrapent à l'aéroport.", once: true, end: true }], mid: "La belle vie, loin de tout, coûte cher." },
  nouvelle_identite: { y: 4, ev: [{ id: "ancien", p: 0.15, cash: [-0.02, 5000, 100000], stat: { bonheur: -4 }, t: "Un ancien complice te retrouve et t'extorque {m}.", once: true }], last: "Tu es devenu(e) quelqu'un d'autre pour de bon." },
  erreur_judiciaire: { y: 2, ev: [{ id: "indemn", p: 0.8, cash: [0.02, 15000, 250000], stat: { repute: 4, bonheur: 5 }, t: "L'État t'indemnise de {m} pour l'erreur commise.", once: true }] },
  micronation: { y: 5, cash: [0.005, 5000, 100000], ev: [{ id: "incident", p: 0.2, cash: [-0.01, 5000, 80000], stat: { repute: -3 }, t: "Un incident diplomatique avec un pays voisin te coûte {m} d'avocats." }] },
  parrain_parrains: { y: 5, ev: [
    { id: "tribut", p: 0.7, fn: (g, p) => JU.addDirty(p, sum(p, 0.012, 20000, 300000)), t: "Les clans te versent un tribut en argent sale." },
    { id: "guerre", p: 0.2, dirty: -0.15, stat: { sante: -5 }, t: "Une guerre de succession éclate et tu y laisses des plumes." },
    { id: "pris", p: 0.06, prison: 3, t: "Un procureur courageux obtient ta condamnation.", once: true, end: true },
  ] },
  hacker_siecle: { y: 4, ev: [
    { id: "prime", p: 0.5, cash: [0.008, 8000, 120000], t: "Des entreprises te paient {m} pour tester leur sécurité." },
    { id: "traque", p: 0.1, from: 2, prison: 2, t: "Une unité spécialisée finit par te retrouver.", once: true, end: true },
  ] },
  grace_presidentielle: { y: 3, stat: { repute: 1 }, ev: [{ id: "surveille", p: 0.2, stat: { bonheur: -2 }, t: "La presse rappelle ton passé à chaque occasion." }] },
};

// attache la suite à chaque situation. Chaque tick renvoie un texte pour le bilan de l'année, ou rien.
function attach(ALL) {
  ALL.forEach((x) => {
    const spec = S[x.id];
    if (!spec) return;
    x.after = { y: spec.y, tick: (g, p, d, e) => tickSpec(spec, g, p, d, e) };
  });
  return ALL;
}

module.exports = { attach, S, tickSpec };
