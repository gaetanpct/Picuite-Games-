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
  // seuls les amis et les amours se prêtent à des actions. Famille, rivaux, stars et connaissances restent dans les scènes seulement.
  if (n.kind === "crush") return "crush";
  return null;
}
function bump(n, d) { n.close = clamp(n.close + d, 0, 100); }
function st(p, k, d) {
  // l'honnêteté et les autres traits ne sont pas des jauges de stats
  if (p.traits && p.traits[k] !== undefined) p.traits[k] = clamp(p.traits[k] + d, 0, 100);
  else if (p.stats[k] !== undefined) p.stats[k] = clamp(p.stats[k] + d, 0, 100);
}
function pay(p, c) { p.cash -= c; }
function log(p, text, ic, tag) { p.yearLog.push(text); p.journal.push({ age: p.age, text, ic: ic || "🫂", tag: tag || "amour" }); }
const GL = require("./gifts");
function chance(p, n, base, k) { return clamp(base + (n.close - 50) / 200 + (GL.charm(p) - 50) / 400 + GL.mod(p, "love") + (p.stats.repute - 50) / (k || 500), 0.05, 0.92); }

function couple(g, p, n, base) {
  if (g.rng() < chance(p, n, base)) {
    n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 65); st(p, "bonheur", 10);
    log(p, n.name + " a dit oui. Vous voilà en couple.", "💞"); return null;
  }
  bump(n, n.close >= 70 ? -6 : -12); st(p, "bonheur", -4);
  return n.name + " préfère que vous restiez comme avant. L'ambiance est un peu gênée.";
}

// programme une suite des années plus tard, avec le rappel « parce que tu as choisi de ... »
// Les proches sont surtout des personnages secondaires. Leurs suites restent rares, réservées aux liens forts,
// jamais deux en même temps, et plus on en a déjà vu, moins elles reviennent.
const STRONG = ["partner", "spouse", "mere", "pere", "child", "bestfriend"];
function allowEcho(g, p, n, id) {
  if (!n) return false;
  const m = p.mem || (p.mem = {});
  const strong = STRONG.includes(n.kind) || (n.kind === "ex" && n.close >= 55) || (n.close >= 80);
  if ((p.queue || []).some((q) => /^proche_/.test(q.id))) return false;
  if (m.procheEchoAt !== undefined && p.age - m.procheEchoAt < 8) return false;
  const seen = (m.procheEchoN = m.procheEchoN || {});
  const prob = (strong ? 0.35 : 0.06) * Math.pow(0.5, seen[id] || 0);
  if (g.rng() >= prob) return false;
  seen[id] = (seen[id] || 0) + 1; m.procheEchoAt = p.age;
  return true;
}
function later(g, p, id, a, b, n, because, extra) {
  if (!allowEcho(g, p, n, id)) return;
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
// ---------- échelle des prix, tout est proportionnel au niveau de vie du joueur ----------
function unit(p) {
  const inc = p.job ? (p.job.salary || 0) : 0;
  const base = Math.max(inc, 0.012 * Math.max(0, C.netWorth(p)), 3000);
  return clamp(Math.round(base / 40 / 10) * 10, 30, 40000);
}
function price(p, k) {
  if (!k) return 0;
  const u = unit(p);
  if (p.age < 16) return clamp(Math.round(k * u * 0.2 / 5) * 5, 5, 60);
  return Math.max(10, Math.round(k * u / 10) * 10);
}
function hash(s) { let h = 2166136261; const t = String(s); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const mem = (n) => (n.mem = n.mem || {});
const PS = (p) => require("./pro").state(p);
const sfx = (p) => (p.gender === "f" ? "e" : "");

// conquête amoureuse avec un grand geste, plus de chances mais plus de casse si ça rate
const GESTE = {
  id: "geste", l: "Tout tenter pour l'amour", d: "Un grand geste romantique devant tout le monde. Bien plus de chances qu'un simple aveu, mais bien plus de casse si ça rate.", k: 8,
  cond: (g, p, n) => !p.partner && p.age >= 18 && n.age >= 18,
  run(g, p, n) {
    if (g.rng() < chance(p, n, n.kind === "crush" ? 0.45 : 0.3, 300)) {
      n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 72); st(p, "bonheur", 12); st(p, "repute", 2);
      log(p, "Ton grand geste a fait chavirer " + n.name + ". Vous voilà en couple.", "💘");
      later(g, p, "proche_conquete_suite", 3, 6, n, "de tout tenter pour conquérir " + n.name);
      return null;
    }
    st(p, "bonheur", -7);
    if (g.rng() < 0.4) { pushOut(g, p, n); return n.name + " a très mal vécu ton grand geste. " + L(n, "Il", "Elle") + " ne veut plus jamais te voir."; }
    bump(n, -20); return n.name + " t'a dit non, devant tout le monde. Votre lien en prend un coup.";
  } };
// une liaison quand on est déjà en couple
const LIAISON = { id: "liaison", l: "Entamer une liaison secrète", d: "Tu es en couple, mais cette personne t'attire. Si ça se sait, ton couple risque d'exploser.", k: 1.5,
  cond: (g, p, n) => p.partner && p.partner.npc && p.partner.npc !== n.id && p.age >= 18 && n.age >= 18 && !n.liaison && hash(n.id + "|l|" + p.age) % 4 === 0,
  run(g, p, n) {
    if (g.rng() < chance(p, n, 0.35, 400)) {
      n.liaison = true; bump(n, 12); st(p, "bonheur", 5); st(p, "honnete", -4);
      later(g, p, "proche_liaison", 1, 2, n, "d'entamer une liaison secrète avec " + n.name);
      return "Toi et " + n.name + ", c'est devenu une histoire secrète. Pour l'instant, personne ne sait rien.";
    }
    bump(n, -10); st(p, "bonheur", -2);
    if (g.rng() < 0.3) { const pn = p.npcs.find((x) => x.id === p.partner.npc); if (pn) { pn.close = clamp(pn.close - 15, 0, 100); return n.name + " t'a repoussé" + sfx(p) + ", et ta moitié en a eu vent. L'ambiance à la maison est glaciale."; } }
    return n.name + " t'a repoussé" + sfx(p) + " gentiment. Personne n'en saura rien.";
  } };

// trois jauges par proche, confiance, complicité et respect
function gau(n, a, b, c) {
  if (!n.g) n.g = { conf: Math.round(n.close || 40), comp: Math.round(n.close || 40), resp: Math.round(n.close || 40) };
  n.g.conf = clamp(n.g.conf + a, 0, 100); n.g.comp = clamp(n.g.comp + b, 0, 100); n.g.resp = clamp(n.g.resp + c, 0, 100);
}

// ---------- gestes réguliers, peu nombreux mais lourds de sens ----------
const ACTS = {
  couple: [
    { id: "voyage", l: "Un grand voyage à deux", d: "Une escapade qui compte. Vous en reparlerez longtemps.", k: 5, cond: (g, p, n) => p.age >= 16,
      run(g, p, n) {
        bump(n, 14); st(p, "bonheur", 8); st(p, "sante", 2); gau(n, 2, 6, 2); mem(n).trip = p.age;
        if (g.rng() < 0.55) later(g, p, "proche_souvenir", 4, 11, n, "de partir en voyage avec " + n.name);
        return "Votre voyage avec " + n.name + " vous a rapprochés.";
      } },
    { id: "avenir", l: "Parler de votre avenir", d: "Enfants, maison, projets, argent. Une vraie discussion, qui peut rapprocher comme révéler des désaccords.", k: 0, cond: (g, p, n) => p.age >= 18,
      run(g, p, n) {
        if (g.rng() < chance(p, n, 0.55)) {
          bump(n, 9); st(p, "bonheur", 4); gau(n, 4, 3, 3); mem(n).avenir = "projet";
          later(g, p, "proche_avenir_suite", 3, 7, n, "de parler d'avenir avec " + n.name);
          return "Vous avez parlé d'avenir avec " + n.name + " et vous avez imaginé un vrai projet à deux.";
        }
        bump(n, -5); st(p, "bonheur", -2); gau(n, -3, -2, 1); mem(n).avenir = "desaccord";
        later(g, p, "proche_avenir_suite", 2, 5, n, "de parler d'avenir avec " + n.name);
        return "Votre discussion avec " + n.name + " a fait apparaître des désaccords que vous aviez évités jusque là.";
      } },
    { id: "mariage", l: "Demander en mariage", d: "Passer de la vie à deux à la vie commune officielle. Une demande ratée laisse des traces.", k: 4,
      cond: (g, p, n) => n.kind === "partner" && p.partner && p.partner.since !== undefined && p.age - p.partner.since >= 2 && n.close >= 55 && p.age >= 20 && n.age >= 20,
      run(g, p, n) {
        if (g.rng() < chance(p, n, 0.6, 500)) {
          n.kind = "spouse"; p.partner = { npc: n.id, status: "marie", since: p.partner.since, wed: p.age }; n.close = Math.max(n.close, 75); st(p, "bonheur", 12); st(p, "repute", 2);
          log(p, "Tu as épousé " + n.name + ".", "💍");
          later(g, p, "proche_mariage_suite", 5, 12, n, "d'épouser " + n.name);
          return null;
        }
        bump(n, -12); st(p, "bonheur", -6); gau(n, -4, -3, 0);
        return n.name + " n'est pas prêt" + L(n, "", "e") + " à franchir le pas. Le silence qui suit pèse longtemps.";
      } },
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
    { id: "parler", l: "Se parler enfin", d: "Une conversation que vous n'avez jamais eue. Elle peut apaiser, rouvrir des plaies, ou réveiller des sentiments.", k: 0,
      run(g, p, n) {
        const r = g.rng();
        if (r < 0.55) { bump(n, 10); st(p, "bonheur", 3); return "Votre conversation avec " + n.name + " a apaisé bien des choses. Vous vous quittez sans rancune."; }
        if (r < 0.8) { bump(n, -6); st(p, "bonheur", -3); return "Les vieux reproches ont ressurgi. Vous êtes repartis plus fâchés qu'avant."; }
        bump(n, 16); st(p, "bonheur", 2); return "Au détour d'une phrase, vous avez compris qu'il reste quelque chose entre " + n.name + " et toi. Aucun de vous deux n'a osé le dire."; 
      } },
    { id: "reconquerir", l: "Tenter de reconquérir", d: "Retenter sa chance. Impossible si tu es déjà en couple. Les chances dépendent du lien restant, de ton charme et de ta réputation.", k: 1,
      cond: (g, p) => !p.partner,
      run(g, p, n) {
        if (g.rng() < chance(p, n, 0.18, 400)) {
          n.kind = "partner"; p.partner = { npc: n.id, status: "couple", since: p.age }; n.close = Math.max(n.close, 62);
          st(p, "bonheur", 10); log(p, "Tu as reconquis " + n.name + ". Vous voilà de nouveau ensemble.", "💞");
          later(g, p, "proche_conquete_suite", 3, 6, n, "de reconquérir " + n.name);
          return null;
        }
        bump(n, -5); st(p, "bonheur", -4); return n.name + " t'a repoussé" + sfx(p) + ". Ce n'est pas encore le bon moment.";
      } },
    { id: "vengeance", l: "Se venger discrètement", d: "Un mauvais coup à ton ex. Risqué pour ta réputation.", cost: 0, mature: true,
      run(g, p, n) { bump(n, -20); if (g.rng() < 0.45) { st(p, "repute", -8); return "Ta petite vengeance contre " + n.name + " a fait du bruit et t'a nui."; } st(p, "bonheur", 2); return "Ta vengeance contre " + n.name + " est restée secrète."; } },
  ],
  ami: [
    // le même coup bas que celui des actions entre joueurs, ouvert à tes amis comme à tes meilleurs amis. Le lien change de nature.
    { id: "coup_bas", l: "Faire un coup bas", d: "Une trahison, une rumeur, un mauvais tour. Même à un ami, même à un meilleur ami. Le lien n'en sortira pas intact.", cost: 0,
      cond: (g, p, n) => g.settings.hostile !== false && p.age >= 10 && n.close > 0,
      run(g, p, n) {
        const best = n.kind === "bestfriend";
        const drop = Math.round(25 + g.rng() * 30 + (best ? 10 : 0));
        const seen = g.rng() < 0.4;
        bump(n, -drop);
        if (seen) { st(p, "repute", -4); st(p, "bonheur", -3); } else st(p, "bonheur", 1);
        p.traits.bonte = clamp(p.traits.bonte - 2, 0, 100); p.traits.honnete = clamp(p.traits.honnete - 2, 0, 100);
        if (n.close <= 12) { n.kind = "rival"; n.out = true; n.outAge = p.age; return "Ton coup bas contre " + n.name + " a tout brisé. " + L(n, "Il", "Elle") + " ne te parle plus, vous êtes désormais rivaux."; }
        if (best && n.close < 55) n.kind = "friend";
        return seen ? n.name + " a compris que le coup venait de toi. " + L(n, "Il", "Elle") + " ne te le pardonnera pas de sitôt." : "Ton coup bas contre " + n.name + " est passé inaperçu, mais l'amitié s'est un peu fissurée sans que " + L(n, "il", "elle") + " sache pourquoi.";
      } },
    { id: "confier", l: "Se confier", d: "Raconter ce que tu gardes pour toi. Tout dépend de la solidité du lien, et la suite peut se jouer des années plus tard.", k: 0, cond: (g, p) => p.age >= 9,
      run(g, p, n) {
        if (g.rng() < clamp(0.35 + n.close / 130, 0.3, 0.9)) {
          const kk = ["prudent", "honnete", "bonte", "sociable"][Math.floor(g.rng() * 4)]; p.traits[kk] = clamp(p.traits[kk] + 2, 0, 100);
          bump(n, 9); st(p, "bonheur", 3); gau(n, 6, 2, 3); mem(n).confidence = p.age;
          later(g, p, "proche_confidence_suite", 3, 9, n, "de te confier à " + n.name);
          return "Tu t'es confié" + sfx(p) + " à " + n.name + ". " + L(n, "Il", "Elle") + " t'a écouté" + sfx(p) + " sans juger et t'a donné un conseil dont tu te souviendras.";
        }
        bump(n, -3); gau(n, -3, 0, -1); return n.name + " n'a pas vraiment su t'écouter, et tu regrettes un peu d'en avoir trop dit.";
      } },
    { id: "escapade", l: "Partir ensemble quelques jours", d: "Un week-end ou une semaine, loin de tout. Des souvenirs, parfois des galères.", k: 3, cond: (g, p, n) => p.age >= 16 && n.age >= 16,
      run(g, p, n) {
        bump(n, 11); st(p, "bonheur", 6); st(p, "sante", 1); gau(n, 2, 6, 1); mem(n).trip = p.age;
        if (g.rng() < 0.6) later(g, p, "proche_souvenir", 4, 11, n, "de partir quelques jours avec " + n.name);
        if (g.rng() < 0.25) { bump(n, -5); st(p, "repute", -1); return "Votre escapade avec " + n.name + " a viré au grand n'importe quoi, avec une dispute en prime. Vous en rirez peut-être un jour."; }
        return "Votre escapade avec " + n.name + " restera un excellent souvenir.";
      } },
    { id: "service", l: "Demander un coup de pouce financier", d: "Tu es dans le besoin et tu comptes sur lui. Il faudra rendre, et un ami qui doit de l'argent le sait longtemps.", cost: 0,
      cond: (g, p, n) => p.age >= 18 && n.age >= 18 && n.close >= 50 && (p.cash < price(p, 2) || p.debt > 0),
      run(g, p, n) {
        if (g.rng() < chance(p, n, 0.55)) {
          const amt = price(p, 6); p.cash += amt; bump(n, -4); mem(n).dette = { amt, age: p.age };
          later(g, p, "proche_dette", 2, 5, n, "de demander de l'argent à " + n.name);
          return n.name + " t'a prêté " + C.fmt(amt) + " sans te faire la leçon. Tu le lui rendras.";
        }
        bump(n, -7); return n.name + " a refusé de t'aider, et c'était gênant des deux côtés.";
      } },
    { id: "couple", l: "Proposer de se mettre en couple", d: "Transformer l'amitié en histoire d'amour. Possible seulement si tu es seul. Si ça rate, l'amitié en souffre.", cost: 0,
      cond: (g, p, n) => !p.partner && p.age >= 15 && n.age >= 15 && n.close >= 40,
      run(g, p, n) { return couple(g, p, n, 0.12); } },
    { id: "renouer", l: "Renouer pour de bon", d: "Le lien s'est distendu. Un vrai effort pour le reconstruire.", k: 0.5, cond: (g, p, n) => n.close < 45,
      run(g, p, n) { bump(n, 16); st(p, "bonheur", 2); return "Tu as renoué avec " + n.name + ". Il y a eu des silences, puis des rires."; } },
  ],
  crush: [
    { id: "declarer", l: "Se déclarer", d: "Dire enfin ce que tu ressens. Possible seulement si tu es seul.", cost: 0,
      cond: (g, p) => !p.partner && p.age >= 15,
      run(g, p, n) { return couple(g, p, n, 0.3 + (mem(n).rdv ? 0.15 : 0)); } },
    { id: "rdv", l: "Un vrai premier rendez-vous", d: "Apprendre à se connaître. Ça se passe bien ou ça tourne à la catastrophe, et ça change tes chances ensuite.", k: 1,
      run(g, p, n) {
        if (g.rng() < clamp(0.72 + GL.mod(p, "love") + (p.stats.charme - 50) / 300, 0.4, 0.9)) { bump(n, 12); st(p, "bonheur", 4); mem(n).rdv = true; return "Ton rendez-vous avec " + n.name + " était parfait. Vous ne vous quittez qu'à regret."; }
        bump(n, -4); st(p, "bonheur", -2); return "Le rendez-vous avec " + n.name + " a été un peu maladroit. Rien de grave, mais l'élan est retombé.";
      } },
    GESTE, LIAISON,
  ],
};

// ---------- situations de l'année, propres à chaque personne, pour des actions qui collent à sa vie ----------
const SITS = [
  { id: "rupture", grp: ["ami"], cond: (p, n) => p.age >= 16 && n.age >= 16, label: (n) => n.name + " traverse une rupture douloureuse.",
    acts: [
      { id: "rupture_la", l: (g, p, n) => "Être là pour " + n.name, d: "Écouter, rester, proposer un café quand il le faut. Ça ne coûte presque rien et ça se retient longtemps.", k: 0.3,
        run(g, p, n) { bump(n, 10); st(p, "bonheur", 1); gau(n, 5, 3, 4); mem(n).soutien = p.age; later(g, p, "proche_soutien_suite", 3, 9, n, "d'être là pour " + n.name + " quand ça n'allait pas"); return "Tu as été là pour " + n.name + ", soir après soir. " + L(n, "Il", "Elle") + " ne l'oubliera pas."; } },
      { id: "rupture_sortir", l: () => "Lui changer les idées, grande soirée", d: "Un resto, une boîte, une folie. Ça peut le remettre sur pied, ou finir en bêtise.", k: 1.5,
        run(g, p, n) {
          const r = g.rng();
          if (r < 0.6) { bump(n, 7); st(p, "bonheur", 3); return "Ta soirée avec " + n.name + " a fait un bien fou. Il y a eu des rires pour la première fois depuis des semaines."; }
          if (r < 0.85) { bump(n, 4); st(p, "repute", -3); return "La soirée avec " + n.name + " a dérapé, et il y a des photos. Vous avez bien ri, un peu moins le lendemain."; }
          bump(n, 11); st(p, "bonheur", 4); return "Pendant la soirée, " + n.name + " a rencontré quelqu'un grâce à toi. Tu es devenu" + sfx(p) + " son héros."; 
        } },
    ] },
  { id: "argent", grp: ["ami"], cond: (p, n) => p.age >= 18 && n.age >= 18, label: (n) => n.name + " a de gros soucis d'argent.",
    acts: [
      { id: "argent_depanner", l: (g, p, n) => "Dépanner " + n.name, d: "Une somme importante, qui sera rendue ou pas. L'amitié s'en trouve soudée, ou compliquée.", k: 3,
        run(g, p, n) { const amt = price(p, 3); bump(n, 11); gau(n, 6, 2, 4); mem(n).pret = { amt, age: p.age }; later(g, p, "proche_remboursement", 2, 6, n, "de dépanner " + n.name); return "Tu as dépanné " + n.name + " de " + C.fmt(amt) + ". " + L(n, "Il", "Elle") + " avait les larmes aux yeux."; } },
      { id: "argent_franc", l: () => "Lui dire ses quatre vérités", d: "Parler franchement de ses dépenses et de ses choix. Un vrai ami le supporte, un lien fragile le casse.", k: 0,
        run(g, p, n) {
          if (n.close >= 55) { bump(n, 7); st(p, "honnete", 1); gau(n, 3, 0, 5); return n.name + " a encaissé, puis t'a remercié" + sfx(p) + ". " + L(n, "Il", "Elle") + " va essayer de changer."; }
          bump(n, -12); gau(n, -4, -3, -3); return n.name + " l'a très mal pris. Tu n'avais peut-être pas encore assez de crédit pour dire ça."; } },
    ] },
  { id: "projet", grp: ["ami", "couple"], cond: (p, n) => p.age >= 20 && n.age >= 20, label: (n) => n.name + " se lance dans un grand projet.",
    acts: [
      { id: "projet_investir", l: (g, p, n) => "Investir dans le projet de " + n.name, d: "Tu mets de l'argent sur la table. Le résultat se saura dans quelques années, et pas forcément pour le meilleur.", k: 5,
        run(g, p, n) {
          const amt = price(p, 5); const ok = g.rng() < chance(p, n, 0.45, 500); const mult = 1.6 + g.rng() * 2.2;
          mem(n).proj = { mise: amt, ok, mult: Math.round(mult * 10) / 10, age: p.age }; bump(n, 9); gau(n, 4, 3, 5);
          later(g, p, "proche_projet_suite", 3, 7, n, "d'investir dans le projet de " + n.name);
          return "Tu as misé " + C.fmt(amt) + " sur le projet de " + n.name + ". Tout se jouera dans les prochaines années."; } },
      { id: "projet_aider", l: (g, p, n) => "L'aider à monter son dossier", d: "Du temps, des idées, des contacts. Aucun argent en jeu.", k: 0,
        run(g, p, n) { mem(n).proj = { mise: 0, ok: g.rng() < 0.55, mult: 1, age: p.age }; bump(n, 7); PS(p).net = Math.min(100, PS(p).net + 2); later(g, p, "proche_projet_suite", 3, 6, n, "d'aider " + n.name + " à monter son projet"); return "Tu as passé des soirées entières à aider " + n.name + " sur son projet."; } },
    ] },
  { id: "emploi", grp: ["ami"], cond: (p, n) => p.age >= 18 && n.age >= 18, label: (n) => n.name + " cherche du travail.",
    acts: [
      { id: "emploi_reco", l: (g, p, n) => "Recommander " + n.name, d: "Tu mets ton nom en jeu. Si " + "ça se passe bien, c'est un vrai service, sinon tu en portes une part.", k: 0, cond: (g, p) => !!p.job,
        run(g, p, n) {
          const ok = g.rng() < clamp(0.45 + p.stats.repute / 250 + n.close / 300, 0.3, 0.85); mem(n).reco = { ok, age: p.age }; bump(n, ok ? 13 : 4);
          later(g, p, "proche_emploi_suite", 2, 5, n, "de recommander " + n.name);
          return ok ? n.name + " a décroché un entretien grâce à ton nom, et ça s'est bien passé." : n.name + " a eu un entretien grâce à toi, sans suite pour l'instant."; } },
      { id: "emploi_prepa", l: (g, p, n) => "Préparer ses entretiens avec " + n.name, d: "Des simulations, un CV repris ligne par ligne. Gratuit, et utile.", k: 0,
        run(g, p, n) { const ok = g.rng() < 0.5; mem(n).reco = { ok, age: p.age }; bump(n, 8); st(p, "intel", 0); later(g, p, "proche_emploi_suite", 2, 5, n, "d'aider " + n.name + " à préparer ses entretiens"); return "Tu as préparé " + n.name + " à ses entretiens, un bon moment à deux."; } },
    ] },
  { id: "sante", grp: ["ami", "couple"], cond: (p, n) => true, label: (n) => n.name + " traverse une épreuve de santé.",
    acts: [
      { id: "sante_chevet", l: (g, p, n) => "Être à son chevet", d: "Visites, courses, présence. Ça use, et ça rapproche.", k: 0.3,
        run(g, p, n) { bump(n, 12); st(p, "bonheur", -1); gau(n, 6, 4, 4); mem(n).soutien = p.age; later(g, p, "proche_soutien_suite", 3, 9, n, "d'être au chevet de " + n.name); return "Tu as été au chevet de " + n.name + " pendant toute cette épreuve."; } },
      { id: "sante_payer", l: () => "Prendre ses soins en charge", d: "Un traitement, une aide à domicile, des frais qui pèsent. Un geste énorme qui ne s'oublie pas.", k: 4,
        run(g, p, n) { bump(n, 17); st(p, "repute", 1); p.traits.bonte = clamp(p.traits.bonte + 2, 0, 100); gau(n, 6, 3, 8); mem(n).soutien = p.age; later(g, p, "proche_soutien_suite", 4, 10, n, "de prendre en charge les soins de " + n.name); return "Tu as pris en charge les soins de " + n.name + ". " + L(n, "Il", "Elle") + " ne sait pas comment te remercier."; } },
    ] },
  { id: "fete", grp: ["ami", "couple"], cond: (p, n) => true, label: (n) => n.name + " va fêter un grand moment.",
    acts: [
      { id: "fete_surprise", l: () => "Organiser une fête surprise", d: "Beaucoup d'énergie, un peu d'argent. Si " + "la surprise rate, ça fait aussi des souvenirs.", k: 2,
        run(g, p, n) { if (g.rng() < 0.7) { bump(n, 10); st(p, "bonheur", 4); st(p, "repute", 1); return "La fête surprise pour " + n.name + " a fait un triomphe. Tout le monde en parle encore."; } bump(n, 3); return n.name + " déteste les surprises, il y a eu un blanc. Ça s'est arrangé avec le gâteau."; } },
      { id: "fete_cadeau", l: () => "Offrir un cadeau marquant", d: "Quelque chose de choisi pour lui, pas pour faire plaisir à tout le monde.", k: 1.5,
        run(g, p, n) { bump(n, 8); gau(n, 1, 3, 4); st(p, "bonheur", 2); return n.name + " n'est pas près d'oublier ton cadeau."; } },
    ] },
  { id: "conflit", grp: ["ami"], cond: (p, n) => p.age >= 8, label: (n) => n.name + " est en conflit avec quelqu'un.",
    acts: [
      { id: "conflit_parti", l: (g, p, n) => "Prendre le parti de " + n.name, d: "Tu choisis ton camp, au risque de te fâcher avec l'autre.", k: 0,
        run(g, p, n) { bump(n, 11); gau(n, 5, 2, 3); if (g.rng() < 0.4) { st(p, "repute", -3); return "Tu as pris le parti de " + n.name + ". Ça t'a valu quelques regards noirs."; } return "Tu as pris le parti de " + n.name + ". Tu l'as aidé" + L(n, "", "e") + " à tenir bon."; } },
      { id: "conflit_mediateur", l: () => "Jouer les médiateurs", d: "Réunir les deux côtés. Ça demande du doigté, et ça peut mal tourner.", k: 0,
        run(g, p, n) { if (g.rng() < clamp(0.4 + (p.stats.charme + p.stats.intel - 100) / 400, 0.25, 0.8)) { bump(n, 8); st(p, "repute", 3); p.traits.sociable = clamp(p.traits.sociable + 2, 0, 100); return "Ta médiation a marché. Le conflit de " + n.name + " est retombé, et on te cite en exemple."; } bump(n, -3); st(p, "repute", -1); return "Ta tentative de médiation n'a rien réglé, et chacun t'en veut un peu."; } },
    ] },
  { id: "tension", grp: ["couple"], cond: (p, n) => p.age >= 18, label: (n) => "Ça tangue un peu entre " + n.name + " et toi.",
    acts: [
      { id: "tension_parler", l: () => "Mettre les choses à plat", d: "Une discussion franche, sans fuir. Ça marche quand le lien est solide.", k: 0,
        run(g, p, n) { if (g.rng() < chance(p, n, 0.55)) { bump(n, 10); st(p, "bonheur", 3); gau(n, 4, 3, 4); return "Votre discussion avec " + n.name + " a remis les choses d'aplomb."; } bump(n, -8); st(p, "bonheur", -3); gau(n, -3, -3, -2); return "La discussion avec " + n.name + " a dégénéré en dispute."; } },
      { id: "tension_therapie", l: () => "Consulter un thérapeute de couple", d: "Un cadre neutre pour dire ce qui ne va pas. Ça coûte, mais ça marche bien plus souvent que ça échoue.", k: 2,
        run(g, p, n) { if (g.rng() < 0.8) { bump(n, 13); st(p, "bonheur", 4); gau(n, 6, 5, 5); return "La thérapie a aidé " + n.name + " et toi à vous réentendre."; } bump(n, 2); return "La thérapie n'a rien révolutionné, mais vous avez au moins parlé."; } },
    ] },
  { id: "carriere", grp: ["couple"], cond: (p, n) => p.age >= 20 && n.age >= 20, label: (n) => n.name + " reçoit une grosse opportunité professionnelle.",
    acts: [
      { id: "carriere_soutenir", l: () => "L'encourager à foncer", d: "Même si ça bouscule votre vie commune. Si ça réussit, tout le foyer en profite.", k: 0,
        run(g, p, n) { bump(n, 9); gau(n, 4, 2, 6); mem(n).promo = { ok: g.rng() < 0.65 }; later(g, p, "proche_carriere_suite", 2, 5, n, "d'encourager " + n.name + " à saisir une opportunité"); return "Tu as encouragé " + n.name + " à foncer, malgré les changements que ça annonce."; } },
      { id: "carriere_frein", l: () => "Lui demander de refuser", d: "Tu préfères que rien ne change. Ça se paie souvent plus tard.", k: 0,
        run(g, p, n) { bump(n, -9); st(p, "bonheur", -1); gau(n, -3, -2, -6); mem(n).promo = { ok: false, rancune: true }; later(g, p, "proche_carriere_suite", 2, 6, n, "de demander à " + n.name + " de refuser une opportunité"); return n.name + " a renoncé à l'opportunité, mais ne l'a pas oublié."; } },
    ] },
];

function sitFor(g, p, n, gr) {
  if (p.age < 8) return null;
  const list = SITS.filter((s) => s.grp.includes(gr) && (!s.cond || s.cond(p, n)));
  if (!list.length) return null;
  const h = hash(n.id + "|" + p.age + "|" + p.seat);
  if (h % 10 >= 8) return null;
  return list[Math.floor(h / 10) % list.length];
}
// sortir quelqu'un de sa vie, proposé à part pour les amis, les béguins et les ex
function outFor(gr) {
  const o = {
    ami: outAct("Mettre fin à cette amitié pour de bon. Tu ne lui dois plus rien, mais les vieux amis savent où te trouver."),
    crush: outAct("Passer à autre chose et ne plus penser à cette personne. Ça libère de la place, même si on y repense parfois."),
    ex: outAct("Le rayer de ta vie, sans retour. Plus de messages, plus de nouvelles."),
  }[gr];
  if (o) { if (gr === "crush") o.l = "Passer à autre chose"; if (gr === "ex") o.l = "Tourner la page"; if (gr === "ami") o.l = "Mettre fin à l'amitié"; }
  return o;
}
ACTS.ex.push({
  id: "toutquitter", l: "Tout quitter pour reconquérir ton ex", d: "Quitter ta moitié actuelle pour retenter ta chance avec ton ex. Si ça rate, tu te retrouves seul.", cost: 0,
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
    return "Tu as quitté " + curName + " pour " + n.name + ", qui t'a refusé" + sfx(p) + ". Te voilà seul" + sfx(p) + (cost ? ", et le divorce t'a coûté " + C.fmt(cost) : "") + ".";
  } });
ACTS.ami.push(LIAISON);
ACTS.ex.push(LIAISON);

function inst(a, g, p, n) {
  const cost = a.k !== undefined ? price(p, a.k) : (typeof a.cost === "function" ? a.cost(g, p, n) : a.cost || 0);
  return Object.assign({}, a, { cost, l: typeof a.l === "function" ? a.l(g, p, n) : a.l, d: typeof a.d === "function" ? a.d(g, p, n) : a.d });
}
function candidates(g, p, n) {
  const gr = group(n);
  if (!gr) return { list: [], sit: null };
  const s = sitFor(g, p, n, gr);
  let raw = (s ? s.acts : []).concat(ACTS[gr]);
  const o = outFor(gr); if (o) raw = raw.concat([o]);
  return { list: raw, sit: s };
}

function actsFor(g, p, n) {
  return candidates(g, p, n).list.map((a) => inst(a, g, p, n)).filter((a) => (!a.mature || g.settings.mature) && (!a.cond || a.cond(g, p, n)) && a.cost <= p.cash);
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
  return eligible(g, p).slice(0, 8).map((n) => {
    const sit = candidates(g, p, n).sit;
    return { npc: n.id, name: n.name, kind: n.kind, close: Math.round(n.close), sit: sit ? sit.label(n) : null, acts: actsFor(g, p, n).map((a) => ({ id: a.id, l: a.l, d: a.d, cost: a.cost || 0 })) };
  }).filter((o) => o.acts.length);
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
  const style = require("./cerveau").sid(g, p);
  const base = Math.min(0.95, (style === "sage" ? 0.15 : style === "enfer" ? 0.5 : 0.32) * (0.6 + 0.5 * require("./cerveau").psy(p).love + 0.3 * require("./cerveau").psy(p).power));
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
    if (w) w *= require("./cerveau").procheWeight(p, a.id);
    if (a.cost > p.cash * 0.3) w = 0;
    if (w && style === "enfer" && require("./cerveau").ruthless(g, p) >= 1.2 && (a.id === "paix" || a.id === "excuses")) w = 0;
    if (w) pool.push({ sel: { npc: o.npc, act: a.id }, w });
  }));
  let r = g.rng() * pool.reduce((s, x) => s + x.w, 0);
  for (const x of pool) { r -= x.w; if (r <= 0) return x.sel; }
  return pool.length ? pool[pool.length - 1].sel : null;
}
module.exports = { offer, validate, run, botPick, group, sync, pushOut, allowEcho };
