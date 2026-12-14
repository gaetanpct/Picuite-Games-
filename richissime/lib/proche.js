"use strict";
// Interactions avec les proches (personnages secondaires) : conjoint, ex, amis, rivaux, famille.
const C = require("./core");

const FAMILY = ["sibling", "child", "mere", "pere"];
const clamp = C.clamp;

function group(n) {
  if (n.out) return null;
  if (n.kind === "partner" || n.kind === "spouse") return "couple";
  if (n.kind === "ex") return "ex";
  if (n.kind === "friend" || n.kind === "bestfriend") return "ami";
  if (n.kind === "rival" || n.kind === "enemy") return "rival";
  if (n.kind === "star") return "star";
  if (n.kind === "crush") return "crush";
  if (FAMILY.includes(n.kind)) return "famille";
  return null;
}
function bump(n, d) { n.close = clamp(n.close + d, 0, 100); }
function st(p, k, d) { p.stats[k] = clamp(p.stats[k] + d, 0, 100); }
function pay(p, c) { p.cash -= c; }
function log(p, text, ic, tag) { p.yearLog.push(text); p.journal.push({ age: p.age, text, ic: ic || "🫂", tag: tag || "amour" }); }
function chance(p, n, base, k) { return clamp(base + (n.close - 50) / 200 + (p.stats.charme - 50) / 400 + (p.stats.repute - 50) / (k || 500), 0.05, 0.92); }

function couple(g, p, n, base) {
  if (g.rng() < chance(p, n, base)) {
    n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 65); st(p, "bonheur", 10);
    log(p, n.name + " a dit oui. Vous voilà en couple.", "💞"); return null;
  }
  bump(n, n.close >= 70 ? -6 : -12); st(p, "bonheur", -4);
  return n.name + " préfère que vous restiez comme avant. L'ambiance est un peu gênée.";
}

// programme une suite des années plus tard, avec le rappel « parce que tu as choisi de ... »
function later(g, p, id, a, b, n, because, extra) {
  p.queue.push({ id, at: p.age + a + Math.floor(g.rng() * (b - a + 1)), slots: Object.assign({ proche: n.id }, extra || {}), because: { t: because, age: p.age } });
}
const L = (n, m, f) => (n.gender === "f" ? f : m);
// sortir quelqu'un de sa vie. Il ne fait plus partie des proches, jusqu'au jour où il revient peut-être
function pushOut(g, p, n) {
  if (!n || n.out) return;
  if (p.partner && p.partner.npc === n.id) { if (n.kind === "spouse") p.mem.divorces = (p.mem.divorces || 0) + 1; p.partner = null; }
  if (n.kind === "partner" || n.kind === "spouse") n.kind = "ex";
  n.out = true; n.outAge = p.age; n.liaison = false; n.close = Math.min(n.close, 3);
}
// rompre ou partir, avec le partage quand on était marié
function breakUp(g, p, n) {
  const wed = n.kind === "spouse";
  let cost = 0;
  if (wed && p.cash > 0) { cost = Math.round(p.cash * 0.3); p.cash -= cost; }
  pushOut(g, p, n);
  return cost;
}
function outAct(d, cond, extra) {
  return { id: "bannir", l: "Sortir de ta vie", d, cost: 0, cond,
    run(g, p, n) {
      const was = n.close; const fam = FAMILY.includes(n.kind);
      pushOut(g, p, n);
      if (was >= 60) { st(p, "bonheur", -8); } else { st(p, "bonheur", 5); }
      if (fam) st(p, "repute", -2);
      p.journal.push({ age: p.age, text: "Tu as sorti " + n.name + " de ta vie.", ic: "🚪", tag: "amour" });
      later(g, p, "proche_retour", 4, 11, n, "de sortir " + n.name + " de ta vie");
      if (extra) extra(g, p, n);
      return was >= 60 ? "Tu as sorti " + n.name + " de ta vie. Ça fait un vide immense, mais ta décision est prise." : "Tu as sorti " + n.name + " de ta vie. Tu respires mieux.";
    } };
}
// conquête amoureuse avec un grand geste, plus de chances mais plus de casse si ça rate
function grandGeste(base) {
  return { id: "geste", l: "Tout tenter pour l'amour", d: "Un grand geste romantique, des fleurs, un voyage surprise, une déclaration devant tout le monde. Coût 1 500 €. Bien plus de chances qu'un simple aveu, mais un refus peut tout briser.", cost: 1500,
    cond: (g, p, n) => !p.partner && p.age >= 18 && n.age >= 18,
    run(g, p, n) {
      if (g.rng() < chance(p, n, base, 300)) {
        n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 72); st(p, "bonheur", 12); st(p, "repute", 2);
        log(p, "Ton grand geste a fait chavirer " + n.name + ". Vous voilà en couple.", "💘");
        later(g, p, "proche_conquete_suite", 3, 6, n, "de tout tenter pour conquérir " + n.name);
        return null;
      }
      st(p, "bonheur", -7);
      if (g.rng() < 0.4) { pushOut(g, p, n); return n.name + " a très mal vécu ton grand geste. " + L(n, "Il", "Elle") + " ne veut plus jamais te voir."; }
      bump(n, -20); return n.name + " t'a dit non, devant tout le monde. Votre lien en prend un coup.";
    } };
}
// une liaison quand on est déjà en couple
const LIAISON = { id: "liaison", l: "Entamer une liaison secrète", d: "Tu es en couple, mais " + "cette personne t'attire. Coût 300 €. Si ça se sait, ton couple risque d'exploser.", cost: 300,
  cond: (g, p, n) => p.partner && p.partner.npc && p.partner.npc !== n.id && p.age >= 18 && n.age >= 18 && !n.liaison,
  run(g, p, n) {
    if (g.rng() < chance(p, n, 0.35, 400)) {
      n.liaison = true; bump(n, 12); st(p, "bonheur", 5); st(p, "honnete", -4);
      later(g, p, "proche_liaison", 1, 2, n, "d'entamer une liaison secrète avec " + n.name);
      return "Toi et " + n.name + ", c'est devenu une histoire secrète. Pour l'instant, personne ne sait rien.";
    }
    bump(n, -10); st(p, "bonheur", -2);
    if (g.rng() < 0.3) { const pn = p.npcs.find((x) => x.id === p.partner.npc); if (pn) { pn.close = clamp(pn.close - 15, 0, 100); return n.name + " t'a repoussé" + (p.gender === "f" ? "e" : "") + ", et ta moitié en a eu vent. L'ambiance à la maison est glaciale."; } }
    return n.name + " t'a repoussé" + (p.gender === "f" ? "e" : "") + " gentiment. Personne n'en saura rien.";
  } };

const ACTS = {
  couple: [
    { id: "soiree", l: "Soirée romantique", d: "Un dîner à deux. Coût 80 €. Rapproche et fait du bien au moral.", cost: 80,
      run(g, p, n) { bump(n, 7); st(p, "bonheur", 4); return "Tu as passé une soirée romantique avec " + n.name + "."; } },
    { id: "voyage", l: "Voyage à deux", d: "Une escapade qui compte. Coût 1 500 €. Gros gain de complicité.", cost: 1500,
      run(g, p, n) { bump(n, 14); st(p, "bonheur", 8); st(p, "sante", 2); return "Votre voyage avec " + n.name + " vous a rapprochés."; } },
    { id: "cadeau", l: "Offrir un beau cadeau", d: "Un présent choisi avec soin. Coût 400 €.", cost: 400,
      run(g, p, n) { bump(n, 9); st(p, "bonheur", 2); return n.name + " a été très touché" + (n.gender === "f" ? "e" : "") + " par ton cadeau."; } },
    { id: "parler", l: "Avoir une vraie discussion", d: "Mettre les choses à plat. Gratuit, mais cela peut mal tourner si le lien est faible.", cost: 0,
      run(g, p, n) { if (g.rng() < chance(p, n, 0.6)) { bump(n, 7); st(p, "bonheur", 3); return "Votre discussion avec " + n.name + " a fait du bien."; } bump(n, -6); st(p, "bonheur", -3); return "La discussion avec " + n.name + " a dégénéré en dispute."; } },
    { id: "rompre", l: "Rompre du jour au lendemain", d: "Partir sans se retourner. Si vous êtes mariés, le divorce te coûte 30 % de ton argent disponible. Ça peut revenir te hanter.", cost: 0,
      run(g, p, n) {
        const was = n.close; const cost = breakUp(g, p, n);
        st(p, "bonheur", was >= 55 ? -10 : 6);
        p.journal.push({ age: p.age, text: "Tu as quitté " + n.name + " du jour au lendemain.", ic: "💔", tag: "amour" });
        later(g, p, "proche_retour", 3, 9, n, "de quitter " + n.name + " du jour au lendemain");
        return "Tu as quitté " + n.name + " du jour au lendemain" + (cost ? ". Le divorce t'a coûté " + C.fmt(cost) : "") + ".";
      } },
  ],
  ex: [
    { id: "reconquerir", l: "Tenter de reconquérir", d: "Retenter sa chance. Les chances dépendent du lien restant, de ton charme et de ta réputation. Impossible si tu es déjà en couple.", cost: 100,
      cond: (g, p) => !p.partner,
      run(g, p, n) {
        if (g.rng() < chance(p, n, 0.18, 400)) {
          n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 62);
          st(p, "bonheur", 10); log(p, "Tu as reconquis " + n.name + ". Vous voilà de nouveau ensemble.", "💞"); return null;
        }
        bump(n, -5); st(p, "bonheur", -4); return n.name + " t'a repoussé" + (p.gender === "f" ? "e" : "") + ". Ce n'est pas encore le bon moment.";
      } },
    { id: "excuses", l: "Présenter des excuses", d: "Faire la paix sans arrière-pensée. Gratuit.", cost: 0,
      run(g, p, n) { bump(n, 10); st(p, "bonheur", 2); return "Tu as présenté tes excuses à " + n.name + ". L'ambiance s'est apaisée."; } },
    { id: "tourner", l: "Tourner la page", d: "Couper les ponts proprement. Tu retrouves de la sérénité.", cost: 0,
      run(g, p, n) { n.close = Math.min(n.close, 6); st(p, "bonheur", 4); return "Tu as tourné la page avec " + n.name + "."; } },
    { id: "vengeance", l: "Se venger discrètement", d: "Un mauvais coup à ton ex. Risqué pour ta réputation.", cost: 0, mature: true,
      run(g, p, n) { bump(n, -20); if (g.rng() < 0.45) { st(p, "repute", -8); return "Ta petite vengeance contre " + n.name + " a fait du bruit et t'a nui."; } st(p, "bonheur", 2); return "Ta vengeance contre " + n.name + " est restée secrète."; } },
  ],
  ami: [
    { id: "soiree", l: "Sortie entre amis", d: "Une bonne soirée. Coût 60 €.", cost: 60,
      run(g, p, n) { bump(n, 6); st(p, "bonheur", 4); return "Tu as passé une super soirée avec " + n.name + "."; } },
    { id: "service", l: "Demander un gros service", d: "Un prêt entre amis. Accepté surtout si le lien est solide, sinon cela refroidit.", cost: 0,
      run(g, p, n) { if (n.close >= 55 && g.rng() < chance(p, n, 0.6)) { const s = C.rint(g.rng, 500, 3000); p.cash += s; bump(n, -6); return n.name + " t'a prêté " + s + " €."; } bump(n, -6); return n.name + " a refusé de t'aider, et c'était gênant."; } },
    { id: "affaire", l: "Proposer une affaire", d: "Un projet en commun. Il faut un lien fort. Coût 1 000 €, gain possible plus important.", cost: 1000,
      cond: (g, p, n) => n.close >= 60,
      run(g, p, n) { if (g.rng() < chance(p, n, 0.5)) { const s = C.rint(g.rng, 2500, 9000); p.cash += s; bump(n, 6); st(p, "repute", 2); return "L'affaire avec " + n.name + " a bien marché. Tu récupères " + s + " €."; } bump(n, -10); return "L'affaire avec " + n.name + " a tourné court et le lien en a souffert."; } },
    { id: "reconcilier", l: "Renouer le contact", d: "Pour un lien devenu faible. Gratuit.", cost: 0,
      cond: (g, p, n) => n.close < 45,
      run(g, p, n) { bump(n, 13); return "Tu as renoué avec " + n.name + "."; } },
    { id: "couple", l: "Proposer de se mettre en couple", d: "Transformer l'amitié en histoire d'amour. Possible seulement si tu es seul. Si cela ne marche pas, l'amitié en souffre.", cost: 0,
      cond: (g, p, n) => !p.partner && p.age >= 15 && n.age >= 15 && n.close >= 40,
      run(g, p, n) { return couple(g, p, n, 0.12); } },
  ],
  rival: [
    { id: "coup_bas", l: "Lui jouer un mauvais tour", d: "Saboter discrètement. Il peut se retourner contre toi.", cost: 0, mature: true,
      run(g, p, n) { bump(n, -10); if (g.rng() < 0.3) { st(p, "repute", -8); return "Ton coup bas contre " + n.name + " a été découvert."; } st(p, "ambition", 0); st(p, "bonheur", 2); return "Ton coup bas contre " + n.name + " a fait mouche."; } },
    { id: "paix", l: "Proposer la paix", d: "Enterrer la hache de guerre. La réussite n'est pas garantie.", cost: 0,
      run(g, p, n) { if (g.rng() < chance(p, n, 0.4, 400)) { n.kind = "friend"; n.close = Math.max(n.close, 45); st(p, "bonheur", 4); return n.name + " a accepté la paix. Vous êtes désormais amis."; } bump(n, -3); return n.name + " a refusé ta main tendue."; } },
    { id: "defi", l: "Lancer un défi", d: "Un duel amical pour trancher. Gagner donne de la réputation, perdre en retire.", cost: 0,
      run(g, p, n) { const win = g.rng() < clamp((p.stats.intel + p.stats.sport + p.stats.charme) / 300, 0.15, 0.85); if (win) { st(p, "repute", 5); st(p, "bonheur", 3); bump(n, -4); return "Tu as battu " + n.name + " lors de votre défi."; } st(p, "repute", -3); bump(n, 3); return n.name + " a gagné votre défi."; } },
  ],
  star: [
    { id: "contacter", l: "Tenter de la contacter", d: "Un message, une lettre, un contact commun. Ça peut ne mener à rien et, si elle te recale, tu perds le contact. Plus ta réputation est haute, plus tu as de chances.", cost: 0,
      cond: (g, p, n) => n.close < 40,
      run(g, p, n) {
        const pr = clamp(0.1 + (p.stats.repute - 50) / 250 + (p.stats.charme - 50) / 400 + (p.job && p.job.level >= 2 ? 0.08 : 0), 0.04, 0.6);
        if (g.rng() < pr) { n.close = Math.max(n.close, 45); st(p, "repute", 5); st(p, "bonheur", 5); const PS = require("./pro").state(p); PS.net = Math.min(100, PS.net + 8); return n.name + " a répondu à ton message. Vous échangez désormais de temps en temps."; }
        n.alive = false; n.deadAge = undefined; p.npcs = p.npcs.filter((x) => x !== n); st(p, "bonheur", -3);
        return n.name + " t'a recalé" + (p.gender === "f" ? "e" : "") + ". Vous n'avez plus aucun contact.";
      } },
    { id: "collab", l: "Proposer une collaboration", d: "Un projet à deux, avec un gros potentiel pour ta carrière. Il faut déjà un bon contact.", cost: 0,
      cond: (g, p, n) => n.close >= 40,
      run(g, p, n) {
        if (g.rng() < chance(p, n, 0.4)) { const s = C.rint(g.rng, 5000, 50000); p.cash += s; st(p, "repute", 8); const PS = require("./pro").state(p); PS.net = Math.min(100, PS.net + 10); bump(n, 5); return "Ta collaboration avec " + n.name + " fait du bruit. Tu gagnes " + s + " € et ta notoriété grimpe."; }
        bump(n, -8); return n.name + " a décliné ta proposition, poliment.";
      } },
  ],
  crush: [
    { id: "declarer", l: "Se déclarer", d: "Dire enfin ce que tu ressens. Possible seulement si tu es seul.", cost: 0,
      cond: (g, p) => !p.partner && p.age >= 15,
      run(g, p, n) { return couple(g, p, n, 0.3); } },
    { id: "sortir", l: "Inviter à sortir", d: "Une sortie pour mieux se connaître. Gratuit.", cost: 0,
      run(g, p, n) { bump(n, 8); st(p, "bonheur", 3); return "Ta sortie avec " + n.name + " s'est bien passée."; } },
  ],
  famille: [
    { id: "temps", l: "Passer du temps ensemble", d: "Un week-end en famille. Gratuit.", cost: 0,
      run(g, p, n) { bump(n, 6); gau(n, 2, 5, 1); st(p, "bonheur", 3); return "Tu as passé du temps avec " + n.name + "."; } },
    { id: "cadeau", l: "Faire un cadeau", d: "Coût 300 €.", cost: 300,
      run(g, p, n) { bump(n, 8); st(p, "bonheur", 2); return n.name + " a adoré ton cadeau."; } },
    { id: "aide", l: "Aider financièrement", d: "Donner 1 000 € à ce proche. Le lien se renforce beaucoup.", cost: 1000,
      run(g, p, n) { bump(n, 12); st(p, "repute", 1); return "Tu as aidé " + n.name + " financièrement."; } },
    { id: "renouer", l: "Renouer le contact", d: "Pour un lien devenu faible. Gratuit.", cost: 0,
      cond: (g, p, n) => n.close < 45,
      run(g, p, n) { bump(n, 13); return "Tu as repris contact avec " + n.name + "."; } },
  ],
};

// ---------- choix forts, ajoutés à chaque cercle ----------

// Quatre gestes permanents, disponibles pour le couple, les amis et la famille
// Trois jauges par proche, confiance, complicité et respect. Elles partent du lien général et bougent avec les gestes permanents.
function gau(n, a, b, c) {
  if (!n.g) n.g = { conf: Math.round(n.close || 40), comp: Math.round(n.close || 40), resp: Math.round(n.close || 40) };
  n.g.conf = clamp(n.g.conf + a, 0, 100); n.g.comp = clamp(n.g.comp + b, 0, 100); n.g.resp = clamp(n.g.resp + c, 0, 100);
}
const PERM = [
  { id: "nouvelles", l: "Prendre des nouvelles", d: "Un appel ou un message, rien de plus. Gratuit et toujours apprécié.", cost: 0,
    run(g, p, n) { bump(n, 3 + (n.close < 40 ? 2 : 0)); gau(n, 1, 3, 1); st(p, "bonheur", 1); return "Tu as pris des nouvelles de " + n.name + ". Ça réchauffe un peu le lien."; } },
  { id: "temps", l: "Passer du temps ensemble", d: "Une balade, un repas, un après-midi sans écran. Coût 40 €.", cost: 40,
    run(g, p, n) { bump(n, 6); st(p, "bonheur", 3); st(p, "sante", 1); return "Tu as passé un bon moment avec " + n.name + "."; } },
  { id: "conseil", l: "Demander conseil", d: "Tu confies un souci et " + "tu écoutes la réponse. Gratuit. Plus le lien est fort, plus le conseil est précieux.", cost: 0,
    run(g, p, n) {
      if (g.rng() < clamp(0.4 + n.close / 150, 0.3, 0.9)) {
        const k = ["prudent", "honnete", "bonte", "sociable"][Math.floor(g.rng() * 4)]; p.traits[k] = clamp(p.traits[k] + 2, 0, 100); st(p, "bonheur", 2); bump(n, 3); gau(n, 5, 1, 3);
        return n.name + " te donne un conseil qui te fait réfléchir. Tu t'en souviendras.";
      }
      bump(n, -1); gau(n, -2, 0, -1); return n.name + " n'a pas vraiment su t'aider, mais l'intention y était.";
    } },
  { id: "present", l: "Faire un petit présent", d: "Un livre, des fleurs, un bon petit plat. Coût 60 €.", cost: 60,
    run(g, p, n) { bump(n, 5); gau(n, 1, 2, 4); st(p, "bonheur", 2); return n.name + " a beaucoup aimé ton attention."; } },
];
["couple", "ami", "famille"].forEach((k) => { if (ACTS[k]) ACTS[k].push(...PERM); });
ACTS.famille.push(outAct("Couper définitivement les ponts. Plus de repas de famille, plus d'obligations. Ça soulage ou ça déchire selon le lien, et la famille finit toujours par en reparler, parfois des années plus tard.", (g, p, n) => n.kind !== "child" || n.age >= 18));
ACTS.ami.push(grandGeste(0.3), LIAISON, outAct("Mettre fin à cette amitié pour de bon. Tu ne lui dois plus rien, mais les vieux amis savent où te trouver."));
ACTS.crush.push(grandGeste(0.45), LIAISON);
ACTS.ex.push(
  { id: "toutquitter", l: "Tout quitter pour reconquérir ton ex", d: "Quitter ta moitié actuelle pour retenter ta chance avec ton ex. Si ça rate, tu te retrouves seul.", cost: 0,
    cond: (g, p, n) => p.partner && p.partner.npc && p.partner.npc !== n.id && n.close >= 25,
    run(g, p, n) {
      const cur = p.npcs.find((x) => x.id === p.partner.npc);
      const curName = cur ? cur.name : "ta moitié";
      const cost = cur ? breakUp(g, p, cur) : 0;
      if (cur) later(g, p, "proche_retour", 4, 10, cur, "de quitter " + cur.name + " pour " + n.name);
      if (g.rng() < chance(p, n, 0.32, 400)) {
        n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 70); n.out = false; st(p, "bonheur", 9);
        log(p, "Tu as tout quitté pour " + n.name + ", et ça a marché. Vous êtes de nouveau ensemble.", "💞");
        return cost ? "Le divorce d'avec " + curName + " t'a coûté " + C.fmt(cost) + "." : null;
      }
      st(p, "bonheur", -12); bump(n, -10);
      return "Tu as quitté " + curName + " pour " + n.name + ", qui t'a refusé" + (p.gender === "f" ? "e" : "") + ". Te voilà seul" + (p.gender === "f" ? "e" : "") + (cost ? ", et le divorce t'a coûté " + C.fmt(cost) : "") + ".";
    } },
  LIAISON,
  outAct("Le rayer de ta vie, sans retour. Plus de messages, plus de nouvelles."));
ACTS.rival.push(
  { id: "ecraser", l: "L'écraser pour de bon", d: "Une campagne méthodique pour le faire tomber, contacts, dossiers, rumeurs. Coût 3 000 €. S'il s'en relève un jour, il s'en souviendra.", cost: 3000,
    run(g, p, n) {
      const pr = clamp(0.35 + (p.stats.intel - 50) / 250 + (p.stats.repute - 50) / 300, 0.12, 0.8);
      if (g.rng() < pr) {
        pushOut(g, p, n); st(p, "repute", 4); st(p, "bonheur", 4); st(p, "bonte", -4);
        later(g, p, "proche_revanche", 5, 12, n, "d'écraser " + n.name + " pour de bon");
        return n.name + " est tombé" + L(n, "", "e") + ". Ruiné" + L(n, "", "e") + ", humilié" + L(n, "", "e") + ", " + L(n, "il", "elle") + " disparaît de ta vie.";
      }
      bump(n, -15); st(p, "repute", -8); return "Ta campagne contre " + n.name + " a été éventée. C'est toi qui passes pour le méchant de l'histoire.";
    } },
  { id: "passion", l: "Transformer la rivalité en passion", d: "Entre vous, il y a toujours eu de l'électricité. Possible seulement si tu es seul. Si ça rate, la rivalité redouble.", cost: 0,
    cond: (g, p, n) => !p.partner && p.age >= 18 && n.age >= 18,
    run(g, p, n) {
      if (g.rng() < chance(p, n, 0.16, 300) + 0.06) { n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 65); st(p, "bonheur", 10); log(p, "Ta rivalité avec " + n.name + " s'est changée en passion. Vous voilà en couple.", "🔥"); later(g, p, "proche_conquete_suite", 3, 6, n, "de transformer ta rivalité avec " + n.name + " en passion"); return null; }
      bump(n, -8); st(p, "bonheur", -3); return n.name + " a éclaté de rire. La rivalité repart de plus belle.";
    } },
  outAct("L'ignorer définitivement. Tu ne joues plus à son jeu."));
ACTS.star.push({ id: "seduire", l: "Tenter de la séduire", d: "Une star, en couple avec toi ? Il faut déjà un bon contact, un charme certain et un peu de folie. Possible seulement si tu es seul.", cost: 500,
  cond: (g, p, n) => n.close >= 40 && !p.partner && p.age >= 18 && n.age >= 18,
  run(g, p, n) {
    const pr = clamp(0.06 + (p.stats.charme - 50) / 250 + (p.stats.repute - 50) / 350 + (n.close - 40) / 300, 0.03, 0.4);
    if (g.rng() < pr) { n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 70); st(p, "bonheur", 14); st(p, "repute", 12); g.news(p, "📸 " + p.name + " en couple avec la star " + n.name + ". Les photos font la une.", "love"); log(p, "Toi et la star " + n.name + ", c'est officiel.", "📸"); later(g, p, "proche_conquete_suite", 2, 5, n, "de séduire la star " + n.name); return null; }
    bump(n, -12); st(p, "bonheur", -4); return n.name + " a gentiment décliné. Tu restes une connaissance parmi d'autres.";
  } });

function actsFor(g, p, n) {
  const gr = group(n);
  if (!gr) return [];
  return ACTS[gr].filter((a) => (!a.mature || g.settings.mature) && (!a.cond || a.cond(g, p, n)) && (a.cost || 0) <= p.cash);
}
function eligible(g, p) {
  if (p.prison) return [];
  const ord = { partner: 0, spouse: 0, ex: 1, crush: 2, bestfriend: 3, friend: 4, sibling: 5, rival: 6, enemy: 6, star: 7, child: 8 };
  return p.npcs.filter((n) => n.alive && group(n) && (n.kind !== "star" || n.close > 0 || true)).sort((a, b) => (ord[a.kind] === undefined ? 9 : ord[a.kind]) - (ord[b.kind] === undefined ? 9 : ord[b.kind]));
}
// Un seul conjoint, soit un autre joueur soit un personnage. On range les doublons
function sync(p) {
  if (!p.npcs) return;
  const loveN = p.npcs.filter((n) => n.alive && (n.kind === "partner" || n.kind === "spouse"));
  if (p.partner && p.partner.player !== undefined) {
    loveN.forEach((n) => { n.kind = "ex"; n.close = Math.min(n.close, 10); });
  } else if (p.partner && p.partner.npc) {
    const cur = p.npcs.find((n) => n.id === p.partner.npc && n.alive);
    if (!cur) p.partner = null;
    else loveN.filter((n) => n !== cur).forEach((n) => { n.kind = "ex"; n.close = Math.min(n.close, 10); });
  }
  if (!p.partner && loveN.length) {
    const n = loveN[0];
    p.partner = n.kind === "spouse" ? { npc: n.id, status: "marie", since: p.age, wed: p.age } : { npc: n.id, status: "couple", since: p.age };
    loveN.slice(1).forEach((m) => { m.kind = "ex"; m.close = Math.min(m.close, 10); });
  }
}

function offer(g, p) {
  return eligible(g, p).slice(0, 10).map((n) => ({ npc: n.id, name: n.name, kind: n.kind, close: Math.round(n.close), acts: actsFor(g, p, n).map((a) => ({ id: a.id, l: a.l, d: a.d, cost: a.cost || 0 })) })).filter((o) => o.acts.length);
}
function validate(g, p, sel) {
  if (!sel || !sel.npc) return { ok: false };
  const n = p.npcs.find((x) => x.id === sel.npc);
  if (!n || !n.alive) return { ok: false, error: "Ce proche n'est plus là." };
  const a = actsFor(g, p, n).find((x) => x.id === sel.act);
  if (!a) return { ok: false, error: "Cette action n'est plus possible." };
  return { ok: true, sel: { npc: n.id, act: a.id } };
}
function run(g, p, sel) {
  const n = p.npcs.find((x) => x.id === sel.npc);
  if (!n) return;
  const a = actsFor(g, p, n).find((x) => x.id === sel.act);
  if (!a) return;
  if (a.cost) pay(p, a.cost);
  const t = a.run(g, p, n);
  if (t) log(p, t, "🫂");
}
// Choix d'un robot. L'IA piquante ose davantage, l'IA sage reste calme.
function botPick(g, p, peaceful) {
  const style = (g.settings && g.settings.aiStyle) || "piquant";
  const base = style === "sage" ? 0.15 : style === "enfer" ? 0.5 : 0.32;
  if (g.rng() > base) return null;
  const os = offer(g, p);
  if (!os.length) return null;
  const pool = [];
  os.forEach((o) => o.acts.forEach((a) => {
    let w = 1;
    if (a.id === "reconquerir") w = style === "sage" ? 1 : 4;
    if (peaceful && (a.id === "coup_bas" || a.id === "vengeance")) w = 0;
    else if (a.id === "coup_bas" || a.id === "vengeance") w = style === "sage" ? 0 : style === "enfer" ? 5 : 2;
    if (a.id === "paix" || a.id === "excuses") w = style === "enfer" ? 0.5 : 2;
    if (a.id === "bannir" || a.id === "rompre" || a.id === "toutquitter") w = style === "enfer" ? 0.3 : style === "sage" ? 0.02 : 0.08;
    if (a.id === "liaison" || a.id === "ecraser") w = peaceful || style === "sage" ? 0 : style === "enfer" ? 0.8 : 0.2;
    if (a.id === "geste" || a.id === "passion" || a.id === "seduire") w = 1;
    if (a.cost > p.cash * 0.3) w = 0;
    if (w) pool.push({ sel: { npc: o.npc, act: a.id }, w });
  }));
  let r = g.rng() * pool.reduce((s, x) => s + x.w, 0);
  for (const x of pool) { r -= x.w; if (r <= 0) return x.sel; }
  return pool.length ? pool[pool.length - 1].sel : null;
}
module.exports = { offer, validate, run, botPick, group, sync, pushOut };
