// ============================================================
// RICHISSIME DESTINY — Entreprises communes entre joueurs
// Une société commune appartient à deux joueurs, moitié chacun. Chaque année quelques actions tournent
// (on en propose 5 sur une douzaine). Les gestes qui engagent l'associé lui sont demandés.
// ============================================================
const C = require("./core");
const STK = require("./stake");
const { POOLS } = require("./pools");
const SK = require("./socialkit");

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const coOf = (g, p) => (g.companies || []).filter((co) => !co.dead && (co.a === p.seat || co.b === p.seat));
const partnerOf = (g, co, p) => g.players[co.a === p.seat ? co.b : co.a];
const shareAsset = (p, co) => p.assets.find((a) => a.partnerCompany === co.id);
const share = (co) => Math.round(co.value / 2);
const hash = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 2654435761); h ^= h >>> 15; return (h >>> 0); };

function syncAssets(g, co) {
  [g.players[co.a], g.players[co.b]].forEach((x) => { const as = x && shareAsset(x, co); if (as) as.value = share(co); });
}
// fonde une société commune, chacun met amt (payé avec le liquide puis les placements)
function create(g, f, t, amt, pay) {
  if (pay !== false) { STK.take(f, amt); STK.take(t, amt); }
  const id = "c" + (g.companies.length + 1) + "_" + g.round + "_" + Math.floor(g.rng() * 1000);
  const co = { id, a: f.seat, b: t.seat, value: amt * 2, name: pick(g.rng, ["Maison", "Atelier", "Établissements", "Groupe", "Compagnie", "Studio"]) + " " + pick(g.rng, POOLS.noms).replace(/^de la /, "").replace(/^de /, ""), born: g.round };
  g.companies.push(co);
  [f, t].forEach((x) => { x.assets.push({ id: "a" + (++x.assetSeq), kind: "entreprise", name: co.name + " (société commune)", value: amt, cost: amt, upkeep: 0, income: 0, partnerCompany: id }); });
  return co;
}
function remove(g, co) {
  co.dead = true;
  [g.players[co.a], g.players[co.b]].forEach((x) => { if (x) x.assets = x.assets.filter((s) => s.partnerCompany !== co.id); });
  g.companies = g.companies.filter((c) => !c.dead);
}
// un associé garde tout et devient seul propriétaire
function soloOwner(g, co, owner) {
  remove(g, co);
  owner.assets.push({ id: "a" + (++owner.assetSeq), kind: "entreprise", name: co.name, value: co.value, cost: Math.round(co.value / 2), upkeep: 0, income: 0 });
}
const log = (g, co, text, news) => {
  [g.players[co.a], g.players[co.b]].forEach((x) => { if (x && x.alive) x.yearLog.push(text); });
  if (news) g.news(g.players[co.a], news, "money");
};

// ---------- les actions ----------
const EXIT = ["vendre_parts", "racheter_parts", "encheres_parts", "dissoudre"];
const GEST = ["capital", "dividende", "produit", "recruter", "restructurer", "contrat", "second_site"];
const A = {
  vendre_parts: { l: "Revendre mes parts à l'associé", ic: "🤝", consent: true, amount: (co) => ({ min: 100, max: co.value, hint: share(co), label: "Prix demandé" }), d: "Tu proposes à ton associé de te racheter ta moitié, au prix que tu fixes. Il peut refuser." },
  racheter_parts: { l: "Racheter les parts de l'associé", ic: "💼", consent: true, amount: (co, p) => ({ min: 100, max: Math.max(100, STK.liquidity(p)), hint: Math.min(share(co), STK.liquidity(p)), label: "Prix proposé" }), d: "Tu proposes de devenir seul propriétaire en rachetant sa moitié. Il peut refuser.", ok: (g, co, p) => STK.liquidity(p) >= 500 },
  encheres_parts: { l: "Mettre mes parts aux enchères", ic: "🔨", consent: false, ok: (g, co) => share(co) >= 50000, d: "Tout le monde peut enchérir pour prendre ta place d'associé, ton associé compris. Tu touches le prix final." },
  dissoudre: { l: "Dissoudre la société", ic: "🧨", consent: true, d: "Vous fermez tout et partagez ce qui reste. Il faut que l'associé soit d'accord." },
  capital: { l: "Augmenter le capital", ic: "🏗️", consent: true, amount: (co, p) => ({ min: 500, max: Math.max(500, STK.liquidity(p)), hint: Math.min(Math.round(co.value * 0.2), STK.liquidity(p)), label: "Apport de chacun" }), d: "Chacun remet de l'argent dans la société pour la faire grandir. Il faut que l'associé suive." , ok: (g, co, p) => STK.liquidity(p) >= 1000 },
  dividende: { l: "Verser un dividende", ic: "💸", consent: false, d: "La société verse 10 % de sa valeur à ses deux associés. Tout le monde touche un peu, mais l'entreprise grandit moins." },
  produit: { l: "Lancer un nouveau produit", ic: "🧪", consent: false, amount: (co, p) => ({ min: 500, max: Math.max(500, STK.liquidity(p)), hint: Math.min(Math.round(co.value * 0.1), STK.liquidity(p)), label: "Investissement de ta poche" }), d: "Tu finances un lancement de ta poche. Ça peut tout changer, ou ne rien rapporter.", ok: (g, co, p) => STK.liquidity(p) >= 1000 },
  recruter: { l: "Recruter un directeur", ic: "🧑‍💼", consent: false, d: "Un directeur expérimenté coûte 4 % de la valeur, payé par toi. Il apporte de l'ordre, mais il arrive qu'il déçoive.", ok: (g, co, p) => STK.liquidity(p) >= co.value * 0.04 + 200 },
  restructurer: { l: "Restructurer l'entreprise", ic: "✂️", consent: false, d: "Tu coupes dans les coûts. La société s'en porte mieux, mais l'ambiance en prend un coup." },
  contrat: { l: "Courir après un gros contrat", ic: "📑", consent: false, d: "Un énorme client est à portée. Si tu le décroches, la société bondit. Sinon tu auras dépensé pour rien." },
  second_site: { l: "Ouvrir un second site", ic: "🏬", consent: false, amount: (co, p) => ({ min: 1000, max: Math.max(1000, STK.liquidity(p)), hint: Math.min(Math.round(co.value * 0.15), STK.liquidity(p)), label: "Investissement de ta poche" }), d: "Un deuxième lieu, de la place pour grandir. Tu finances de ta poche.", ok: (g, co, p) => STK.liquidity(p) >= 2000 },
};

// cinq actions par société et par année, une de sortie et quatre de gestion
function actsFor(g, co, p) {
  const seed = hash(co.id + "|" + g.round + "|" + p.seat);
  const okf = (id) => !A[id].ok || A[id].ok(g, co, p);
  const exits = EXIT.filter(okf), gest = GEST.filter(okf);
  const out = [];
  if (exits.length) out.push(exits[seed % exits.length]);
  let s = seed;
  const rest = gest.slice();
  while (out.length < 5 && rest.length) { s = Math.imul(s, 1103515245) + 12345 >>> 0; out.push(rest.splice(s % rest.length, 1)[0]); }
  return out;
}
function offer(g, p) {
  if (p.prison) return [];
  return coOf(g, p).map((co) => {
    const q = partnerOf(g, co, p);
    return { co: co.id, name: co.name, value: co.value, share: share(co), partner: { seat: q.seat, name: q.name }, acts: actsFor(g, co, p).map((id) => {
      const a = A[id]; const am = a.amount ? a.amount(co, p) : null;
      return { id, l: a.l, ic: a.ic, d: a.d, consent: !!a.consent, amount: am };
    }) };
  });
}
function validate(g, p, sel) {
  if (!sel || !sel.co) return { ok: false, error: "Société inconnue." };
  const co = coOf(g, p).find((c) => c.id === sel.co);
  if (!co) return { ok: false, error: "Tu n'es plus associé de cette société." };
  const q = partnerOf(g, co, p);
  if (!q.alive) return { ok: false, error: "L'associé n'est plus là." };
  if (!actsFor(g, co, p).includes(sel.act)) return { ok: false, error: "Cette action n'est pas proposée cette année." };
  const a = A[sel.act]; const out = { co: co.id, act: sel.act };
  if (a.amount) {
    const am = a.amount(co, p);
    out.amount = Math.max(am.min, Math.min(am.max, Math.floor(Number(sel.amount) || am.hint)));
  }
  return { ok: true, sel: out };
}

// ---------- exécution ----------
function exec(g, p, sel) {
  const co = coOf(g, p).find((c) => c.id === sel.co);
  if (!co) return;
  const q = partnerOf(g, co, p);
  const a = A[sel.act]; if (!a || !q.alive) return;
  const nm = co.name;
  if (a.consent) {
    g.offers.push({ id: 5000 + g.offers.length, from: p.seat, to: q.seat, a: { kind: "co_act", co: co.id, act: sel.act, amount: sel.amount || 0 }, status: "pending" });
    p.yearLog.push("📨 Tu fais une proposition à " + q.name + " pour " + nm + ".");
    return;
  }
  const rng = g.rng;
  const told = (t) => { p.yearLog.push(t); q.yearLog.push("🏢 " + p.name + " a pris une décision pour " + nm + ". " + t.replace(/^[^ ]+ /, "")); };
  switch (sel.act) {
    case "dividende": {
      const d = Math.round(co.value * 0.1); co.value -= d; const each = Math.round(d / 2);
      p.cash += each; q.cash += each; syncAssets(g, co);
      told("💸 " + nm + " verse un dividende, " + C.fmt(each) + " pour chacun.");
      break;
    }
    case "produit": {
      const amt = STK.take(p, sel.amount || 0); const r = rng(); const skill = (p.stats.intel + p.traits.ambition) / 200;
      let mult, tx;
      if (r < 0.3 + skill * 0.15) { mult = 3 + rng() * 1.5; tx = "C'est un succès, le produit cartonne"; }
      else if (r < 0.7) { mult = 1 + rng() * 0.4; tx = "Le produit trouve un petit public"; }
      else { mult = rng() * 0.3; tx = "Le produit fait un flop"; }
      co.value += Math.round(amt * mult); syncAssets(g, co);
      told("🧪 " + tx + " pour " + nm + ", la société " + (mult >= 1 ? "gagne" : "perd") + " " + C.fmt(Math.abs(Math.round(amt * mult - amt))) + " de valeur nette.");
      if (mult >= 3) g.news(p, "🧪 Le nouveau produit de " + nm + " (" + p.name + " et " + q.name + ") fait un carton.", "money");
      break;
    }
    case "recruter": {
      const cost = STK.take(p, Math.round(co.value * 0.04)); const good = rng() < 0.75;
      co.value = Math.round(co.value * (good ? 1.09 : 0.97)) ; syncAssets(g, co);
      told(good ? "🧑‍💼 Le nouveau directeur remet de l'ordre dans " + nm + ", la valeur monte. Coût " + C.fmt(cost) + "." : "🧑‍💼 Le nouveau directeur déçoit chez " + nm + ". Coût " + C.fmt(cost) + " pour rien.");
      break;
    }
    case "restructurer": {
      const bad = rng() < 0.25;
      co.value = Math.round(co.value * (bad ? 0.96 : 1.07)); syncAssets(g, co);
      p.stats.repute = C.clamp(p.stats.repute - 2, 0, 100); q.stats.bonheur = C.clamp(q.stats.bonheur - 3, 0, 100);
      SK.touch(g, p.seat, q.seat, { aff: -2 });
      told(bad ? "✂️ La restructuration de " + nm + " tourne à la grève, la valeur baisse." : "✂️ La restructuration de " + nm + " porte ses fruits, mais l'ambiance est tendue.");
      break;
    }
    case "contrat": {
      const win = rng() < 0.33 + (p.stats.charme + p.stats.intel) / 600;
      co.value = Math.round(co.value * (win ? 1.3 : 0.95)); syncAssets(g, co);
      told(win ? "📑 " + nm + " décroche un énorme contrat, la valeur bondit." : "📑 " + nm + " rate le gros contrat après des frais de déplacement et d'avocats.");
      if (win) g.news(p, "📑 " + nm + " (" + p.name + " et " + q.name + ") décroche un gros contrat.", "money");
      break;
    }
    case "second_site": {
      const amt = STK.take(p, sel.amount || 0); const bad = rng() < 0.28;
      co.value += Math.round(amt * (bad ? 0.5 : 1.5)); syncAssets(g, co);
      told(bad ? "🏬 Le second site de " + nm + " peine à trouver sa clientèle." : "🏬 Le second site de " + nm + " ouvre avec succès.");
      break;
    }
    case "encheres_parts": {
      const live = require("./live");
      live.queueShare(g, co, p);
      p.yearLog.push("🔨 Tes parts de " + nm + " vont être mises aux enchères.");
      q.yearLog.push("🔨 " + p.name + " met ses parts de " + nm + " aux enchères. Tu peux enchérir toi aussi.");
      break;
    }
  }
}

// l'associé répond à une proposition
function offerText(g, o) {
  const f = g.players[o.from], a = o.a, co = (g.companies || []).find((c) => c.id === a.co); if (!co) return "";
  switch (a.act) {
    case "vendre_parts": return f.name + " veut te revendre ses parts de " + co.name + " pour " + C.fmt(a.amount) + ". Valeur de sa moitié, environ " + C.fmt(share(co)) + ".";
    case "racheter_parts": return f.name + " veut racheter tes parts de " + co.name + " pour " + C.fmt(a.amount) + ". Valeur de ta moitié, environ " + C.fmt(share(co)) + ".";
    case "capital": return f.name + " propose d'augmenter le capital de " + co.name + ", avec " + C.fmt(a.amount) + " chacun.";
    case "dissoudre": return f.name + " veut dissoudre " + co.name + ".";
  }
  return "";
}
function botAnswer(g, o) {
  const t = g.players[o.to], a = o.a, co = (g.companies || []).find((c) => c.id === a.co); if (!co) return false;
  const r = g.rng();
  const bd = SK.bond(g, o.from, o.to);
  const mood = 0.5 + bd.aff / 300 - bd.riv / 200;
  switch (a.act) {
    case "vendre_parts": { if (STK.liquidity(t) < a.amount) return false; const f = a.amount / Math.max(1, share(co)); return r < (f <= 1 ? 0.85 : f <= 1.3 ? 0.45 : 0.12); }
    case "racheter_parts": { const f = a.amount / Math.max(1, share(co)); return r < (f >= 1.2 ? 0.8 : f >= 0.9 ? 0.45 : 0.1); }
    case "capital": return STK.liquidity(t) >= a.amount * 1.1 && r < mood + 0.1;
    case "dissoudre": return r < 0.25 + bd.riv / 150;
  }
  return false;
}
function answer(g, o, yes) {
  const f = g.players[o.from], t = g.players[o.to], a = o.a;
  const co = (g.companies || []).find((c) => c.id === a.co);
  o.status = yes ? "yes" : "no";
  if (!co || co.dead || !f.alive || !t.alive) { o.status = "void"; return; }
  if (!yes) { f.yearLog.push("❌ " + t.name + " refuse ta proposition pour " + co.name + "."); SK.touch(g, f.seat, t.seat, { aff: -2 }); return; }
  const nm = co.name;
  switch (a.act) {
    case "vendre_parts": {
      if (STK.liquidity(t) < a.amount) { o.status = "void"; f.yearLog.push("🪙 " + t.name + " n'a pas assez d'argent pour te racheter tes parts."); return; }
      const paid = STK.settle(t, f, a.amount); soloOwner(g, co, t);
      f.yearLog.push("🤝 Tu revends tes parts de " + nm + " à " + t.name + " pour " + C.fmt(paid) + ".");
      t.yearLog.push("🏢 Tu deviens seul propriétaire de " + nm + " pour " + C.fmt(paid) + ".");
      g.news(f, "🏢 " + t.name + " rachète les parts de " + f.name + " dans " + nm + ".", "money");
      break;
    }
    case "racheter_parts": {
      if (STK.liquidity(f) < a.amount) { o.status = "void"; return; }
      const paid = STK.settle(f, t, a.amount); soloOwner(g, co, f);
      t.yearLog.push("🤝 Tu revends tes parts de " + nm + " à " + f.name + " pour " + C.fmt(paid) + ".");
      f.yearLog.push("🏢 Tu deviens seul propriétaire de " + nm + " pour " + C.fmt(paid) + ".");
      g.news(f, "🏢 " + f.name + " rachète les parts de " + t.name + " dans " + nm + ".", "money");
      break;
    }
    case "capital": {
      if (STK.liquidity(f) < a.amount || STK.liquidity(t) < a.amount) { o.status = "void"; f.yearLog.push("🪙 L'augmentation de capital de " + nm + " échoue faute de fonds."); return; }
      STK.take(f, a.amount); STK.take(t, a.amount); co.value += a.amount * 2; syncAssets(g, co);
      [f, t].forEach((x) => { const as = shareAsset(x, co); if (as) as.cost += a.amount; });
      log(g, co, "🏗️ Le capital de " + nm + " augmente de " + C.fmt(a.amount * 2) + ".");
      break;
    }
    case "dissoudre": {
      const each = Math.round(co.value * 0.45);
      f.cash += each; t.cash += each; remove(g, co);
      f.yearLog.push("🧨 " + nm + " est dissoute, tu récupères " + C.fmt(each) + "."); t.yearLog.push("🧨 " + nm + " est dissoute, tu récupères " + C.fmt(each) + ".");
      g.news(f, "🧨 " + f.name + " et " + t.name + " dissolvent " + nm + ".", "money");
      break;
    }
  }
}
// débauchage, l'associé B d'une autre société rejoint A avec une prime
function debauche(g, A, B, amount) {
  const co = (g.companies || []).find((c) => !c.dead && (c.a === B.seat || c.b === B.seat) && c.a !== A.seat && c.b !== A.seat);
  if (!co) return false;
  const C0 = g.players[co.a === B.seat ? co.b : co.a];
  const bonus = STK.take(A, amount);
  const each = Math.round(co.value * 0.45);
  B.cash += each; if (C0.alive) C0.cash += each;
  remove(g, co);
  const put = Math.max(100, Math.min(bonus, STK.liquidity(B)));
  A.cash += bonus - put;
  STK.take(B, put);
  const nc = create(g, A, B, put, false);
  A.yearLog.push("🧲 " + B.name + " rejoint ta société " + nc.name + ", après avoir quitté " + co.name + ".");
  B.yearLog.push("🧲 Tu quittes " + co.name + " pour fonder " + nc.name + " avec " + A.name + ", qui met " + C.fmt(put) + " dans l'affaire.");
  if (C0.alive) { C0.yearLog.push("😡 " + A.name + " a débauché ton associé " + B.name + ". " + co.name + " est dissoute, tu touches " + C.fmt(each) + "."); SK.touch(g, A.seat, C0.seat, { riv: 20, aff: -12 }); }
  g.news(A, "🧲 " + A.name + " débauche " + B.name + " de chez " + C0.name + ".", "gossip");
  return true;
}
function botPick(g, p) {
  const BR = require("./cerveau");
  const o = offer(g, p); if (!o.length || g.rng() > BR.socRate(g, p)) return null;
  const co = o[Math.floor(g.rng() * o.length)];
  const wl = { dividende: 3, produit: 3, capital: 2, recruter: 2, restructurer: 1, contrat: 2, second_site: 2, vendre_parts: 0.4, racheter_parts: 0.5, encheres_parts: 0.3, dissoudre: 0.15 };
  const ws = co.acts.map((x) => (wl[x.id] || 1) * BR.socWeight(p, x.id)); const tot = ws.reduce((x, y) => x + y, 0);
  let r = g.rng() * tot, idx = 0; for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) { idx = i; break; } }
  const act = co.acts[idx];
  const v = validate(g, p, { co: co.co, act: act.id, amount: act.amount ? Math.round(act.amount.hint * (act.id === "vendre_parts" ? 0.9 + g.rng() * 0.4 : act.id === "racheter_parts" ? 0.8 + g.rng() * 0.4 : 0.6 + g.rng() * 0.5)) : 0 });
  return v.ok ? v.sel : null;
}
module.exports = { create, remove, soloOwner, syncAssets, offer, validate, exec, offerText, botAnswer, answer, debauche, botPick, coOf, share, shareAsset };
