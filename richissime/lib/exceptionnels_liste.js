// ============================================================
// RICHISSIME DESTINY — Les situations exceptionnelles d'un seul joueur
// Chaque situation a une condition, un poids et un effet. Le moteur est dans exceptionnels.js.
// run renvoie le texte du joueur et le texte de la bannière montrée à toute la table.
// Les situations entre plusieurs joueurs sont dans exceptionnels.js.
// Tous les textes évitent les deux-points.
// ============================================================
const C = require("./core");
const IN = require("./interests");
const JU = require("./justice");

const clamp = C.clamp, fmt = C.fmt;
const FX = () => require("./fx");
const net = (p) => C.netWorth(p);
const REF = require("./exceptionnels_ref");
const sum = REF.sum, cost = REF.cost, loss = REF.loss, lossScale = REF.lossScale, boost = REF.boost;
const jt = (p, L) => !!p.job && L.includes(p.job.track);
const dom = (p, k) => IN.val(p, k) >= 2;
const st = (p, k) => (k in p.stats ? p.stats[k] : p.traits[k]);
const bump = (p, k, d) => { if (k in p.stats) p.stats[k] = clamp(p.stats[k] + d, 0, 100); else p.traits[k] = clamp(p.traits[k] + d, 0, 100); };
const fx = (g, p, o) => FX().applyFx(g, p, o, { slots: {}, vals: {}, hard: true });
const pro = (g, p, o) => fx(g, p, { pro: o });
const asset = (p, name, ic, value, income) => { p.assets.push({ id: "a" + (++p.assetSeq), kind: "entreprise", name, ic, value: Math.round(value), cost: 0, upkeep: 0, income: Math.round(income || 0) }); };
const pools = (p, kinds) => p.assets.filter((a) => a.pool && kinds.includes(a.kind) && a.value >= 10000);
const kids = (p, a, b) => p.npcs.filter((n) => n.alive && n.kind === "child" && n.age >= a && n.age <= b);
const pick = (g, arr) => arr[Math.floor(g.rng() * arr.length)];
const flag = (p, f, ttl) => { p.flags[f] = 1; if (ttl) p.flagTtl[f] = ttl; };

const SPORT = ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "f1", "ski", "natation", "golf_pro", "pilote_course", "cascadeur_pro"];
const GAME = ["esport", "poker_pro", "streamer_esport"];
const MUSIC = ["chanteur", "dj", "producteur_musical", "chef_orchestre"];
const SCREEN = ["cinema", "acteur", "scenariste", "humour", "dresseur_cine"];
const ART = ["peintre", "sculpteur_beurre", "photo", "romancier", "edition", "createur", "arts"];
const ADV = ["explorateur", "marin", "pecheur", "guide_montagne", "chasseur_epaves", "secouriste_montagne", "astronaute"];
const SCI = ["science", "labo", "meteo", "ingenierie", "tech", "hacker", "gamedev", "support_it", "sante"];
const POL = ["politique", "droit", "ordre", "public", "lobbyiste", "diplomate_honneur", "consultant", "cabinet_pol", "negociateur_crise", "diplomate"];
const BIZ = ["libre", "consultant", "agent_artistes", "createur", "commerce", "resto", "immo", "finance"];
const hasCo = (p) => p.assets.some((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire && a.value >= 30000);
// la plus grosse entreprise du joueur, et ce que sa valeur dit de ses chances
const bigCo = (p) => p.assets.filter((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire).sort((x, y) => y.value - x.value)[0] || null;
const coLog = (p) => { const c = bigCo(p); return c ? Math.log10(Math.max(1, c.value) / 100000) : -1; };
const celeb = (p) => jt(p, SPORT.concat(GAME, MUSIC, SCREEN, ["mannequin", "danse", "cirque", "medium_tele"])) && p.stats.repute >= 60;
const PS = (p) => require("./pro").state(p);

const LIST = [
  // ---------- enfance et école ----------
  { id: "prodige", grp: "enfance", ic: "🧠", t: "L'enfant prodige", w: 1.2, cond: (g, p) => p.age >= 7 && p.age <= 17 && p.stats.intel >= 66,
    run: (g, p) => { bump(p, "intel", 12); bump(p, "repute", 6); p.school.grade = clamp(p.school.grade + 25, 0, 100); if (p.age >= 14 && !p.school.diplomas.includes("bac")) { try { fx(g, p, { dipl: "bac" }); } catch (e) { /* diplôme absent */ } } flag(p, "prodige");
      return ["Un test de QI laisse les enseignants sans voix. Tu sautes des classes et l'université te fait déjà les yeux doux.", p.name + " est un enfant prodige. L'université l'attend avant ses quinze ans."]; } },
  { id: "talent", grp: "enfance", ic: "🌟", t: "Le talent repéré", w: 1.2, cond: (g, p) => p.age >= 8 && p.age <= 18 && (p.stats.sport >= 72 || (dom(p, "music") && p.traits.creatif >= 65)),
    run: (g, p) => { const sp = p.stats.sport >= 72; bump(p, sp ? "sport" : "creatif", 10); bump(p, "repute", 5); p.cash += sum(p, 0.3, 30000, 30000); pro(g, p, { skill: 8, net: 5 }); flag(p, "talent_repere");
      return [sp ? "Un recruteur d'un grand club te voit jouer un samedi et te propose un contrat de jeune. Ta vie vient de changer." : "Un professeur du conservatoire t'entend et obtient pour toi une place très convoitée.", p.name + " est repéré(e) très jeune par un grand club ou un conservatoire."]; } },
  { id: "mecene_ecole", grp: "enfance", ic: "🎓", t: "Le mécène de l'école", w: 0.8, cond: (g, p) => p.age >= 12 && p.age <= 22 && p.stats.intel >= 58 && net(p) < 60000,
    run: (g, p) => { p.cash += sum(p, 0.5, 80000, 80000); bump(p, "intel", 5); bump(p, "repute", 3); flag(p, "mecene_etudes");
      return ["Un mécène inconnu lit ton dossier et finance tes études de bout en bout. Tu n'auras jamais à choisir entre l'école et les fins de mois.", p.name + ", brillant(e) et sans argent, reçoit le soutien d'un mécène pour ses études."]; } },
  { id: "brevet_jeune", grp: "enfance", ic: "💡", t: "L'invention du lycéen", w: 0.8, cond: (g, p) => p.age >= 14 && p.age <= 24 && p.stats.intel >= 62 && p.traits.creatif >= 55,
    run: (g, p) => { asset(p, "Brevet déposé au lycée", "💡", sum(p, 0.8, 150000, 150000), 6000); bump(p, "repute", 4); flag(p, "brevet_jeune");
      return ["Un objet que tu as bricolé pour ton propre usage intéresse une entreprise. Ton brevet te rapportera des royalties pendant des années.", p.name + " dépose un brevet avant même d'avoir fini ses études."]; } },
  // ---------- amour et famille ----------
  { id: "foudre", grp: "famille", ic: "💞", t: "Le coup de foudre légendaire", w: 3, cond: (g, p) => !!p.partner && p.partner.npc !== undefined && p.age >= 20 && p.age <= 80 && (p.npcs.find((n) => n.id === p.partner.npc) || { close: 0 }).close >= 78 && p.stats.charme >= 52,
    run: (g, p) => { const n = p.npcs.find((q) => q.id === p.partner.npc); n.close = 100; bump(p, "bonheur", 15); bump(p, "repute", 5); flag(p, "couple_legende");
      return ["Vous êtes de ces couples dont on parle encore trente ans plus tard. Il ne manque rien entre vous.", p.name + " et " + n.name + " forment un couple légendaire. Tout le monde cite leur histoire."]; } },
  { id: "jumeau", grp: "famille", ic: "👯", t: "Le jumeau retrouvé", w: 1.2, free: true, cond: (g, p) => p.age >= 18 && p.age <= 75,
    run: (g, p) => { const n = C.addNpc(p, g.rng, "sibling", { age: p.age, close: 60 }); bump(p, "bonheur", 10); p.cash += sum(p, 0.02, 20000, 200000); flag(p, "jumeau");
      return ["Une lettre d'un cabinet de généalogie t'annonce que tu as un jumeau, séparé de toi à la naissance. " + n.name + " a réussi sa vie et veut tout rattraper.", p.name + " retrouve un jumeau dont il ignorait l'existence."]; } },
  { id: "heritage_inconnu", grp: "famille", ic: "🏰", t: "L'héritage d'un inconnu", w: 1.4, free: true, cond: (g, p) => p.age >= 25 && p.age <= 80,
    run: (g, p) => { const c = sum(p, 0.6, 300000, 20000000); p.cash += c; asset(p, "Domaine hérité d'un lointain parent", "🏰", sum(p, 0.35, 200000, 10000000), sum(p, 0.006, 6000, 150000)); bump(p, "repute", 3);
      return ["Un notaire t'annonce que le parent d'un parent, dont tu ignorais tout, te lègue " + fmt(c) + " et un domaine.", p.name + " hérite d'une fortune d'un parent lointain qu'il n'avait jamais rencontré."]; } },
  { id: "amour_triomphe", grp: "famille", ic: "💘", t: "L'amour qui triomphe", w: 2, cond: (g, p) => !p.partner && p.age >= 22 && p.age <= 75 && p.npcs.some((n) => n.alive && !n.out && (n.kind === "ex" || n.kind === "rival")),
    run: (g, p) => { const n = pick(g, p.npcs.filter((q) => q.alive && !q.out && (q.kind === "ex" || q.kind === "rival"))); n.kind = "partner"; n.close = 90; p.partner = { npc: n.id, status: "couple", since: p.age }; bump(p, "bonheur", 12);
      return ["Tout vous séparait, tout vous réunit. " + n.name + " et toi vous retrouvez, et cette fois c'est pour de bon.", p.name + " et " + n.name + " se retrouvent, après tout ce qui les séparait."]; } },
  // ---------- carrière et argent ----------
  { id: "chasseur_tetes", grp: "argent", ic: "🎯", t: "Le chasseur de têtes du siècle", w: 3, cond: (g, p) => !!p.job && p.age >= 28 && p.age <= 58 && PS(p).skill >= 25,
    run: (g, p) => { try { fx(g, p, { promote: true }); } catch (e) { /* pas de niveau supérieur */ } p.cash += sum(p, 0.12, 200000, 5000000); asset(p, "Stock-options d'un géant", "📈", sum(p, 0.25, 300000, 8000000), 0); pro(g, p, { skill: 10, net: 10, rep: 8 }); bump(p, "repute", 8);
      return ["Un géant de ton secteur t'appelle personnellement. Prime d'arrivée, stock-options, poste de direction. Tu ne dis pas non.", p.name + " est débauché(e) par l'un des plus grands groupes de son secteur."]; } },
  { id: "brevet_miracle", grp: "argent", ic: "🔬", t: "Le brevet miracle", w: 3, cond: (g, p) => p.age >= 25 && p.age <= 70 && (jt(p, SCI) || (p.stats.intel >= 72 && dom(p, "tech"))),
    run: (g, p) => { const v = sum(p, 0.9, 600000, 30000000); asset(p, "Royalties d'un brevet mondial", "🔬", v, Math.round(v * 0.07)); bump(p, "repute", 6); pro(g, p, { skill: 8, rep: 8 }); flag(p, "brevet_mondial");
      return ["Une idée sur laquelle tu travaillais depuis des années devient un standard de l'industrie. Chaque année, les royalties arrivent.", p.name + " dépose un brevet que tout le secteur va devoir payer."]; } },
  { id: "mise_gagnante", grp: "argent", ic: "🚀", t: "La mise gagnante", w: 3, cond: (g, p) => p.age >= 24 && pools(p, ["actions", "crypto", "startup", "matieres", "levier"]).length > 0,
    run: (g, p) => { const a = pools(p, ["actions", "crypto", "startup", "matieres", "levier"]).sort((x, y) => y.value - x.value)[0]; const gain = boost(Math.round(a.value * (2.5 + g.rng() * 3)), 5000000); a.value += gain; a.cost = Math.max(a.cost, 1);
      return ["Un placement que tout le monde disait fou explose. Ta position vaut maintenant " + fmt(a.value) + ".", p.name + " voit un pari risqué multiplier sa mise."]; } },
  { id: "tableau_grenier", grp: "argent", ic: "🖼️", t: "Le tableau du grenier", w: 1.4, free: true, cond: (g, p) => p.age >= 30 && p.age <= 85,
    run: (g, p) => { const v = sum(p, 0.5, 400000, 15000000); asset(p, "Toile de maître trouvée au grenier", "🖼️", v, 0); bump(p, "repute", 3);
      return ["En vidant un grenier, tu trouves une toile que les experts datent de trois siècles. Elle vaut " + fmt(v) + ".", p.name + " découvre un tableau de maître dans un grenier."]; } },
  { id: "tresor", grp: "argent", ic: "🪙", t: "Le trésor retrouvé", w: 2.5, cond: (g, p) => p.age >= 22 && p.age <= 70 && (jt(p, ADV) || (dom(p, "nature") && p.traits.courage >= 60)),
    run: (g, p) => { const c = sum(p, 1, 600000, 40000000); p.cash += c; bump(p, "repute", 8); bump(p, "bonheur", 8); flag(p, "tresor");
      return ["Après des années de recherches, tu remontes ce que tous croyaient perdu. La cargaison est estimée à " + fmt(c) + ".", p.name + " met la main sur un trésor que l'on cherchait depuis des siècles."]; } },
  { id: "contrat_siecle", grp: "argent", ic: "📑", t: "Le contrat du siècle", w: 3, cond: (g, p) => p.age >= 26 && p.age <= 68 && (hasCo(p) || jt(p, BIZ)),
    run: (g, p) => { const c = sum(p, 0.5, 400000, 20000000); p.cash += c; const co = p.assets.find((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire); if (co) co.value = Math.round(co.value * 1.6); pro(g, p, { skill: 6, net: 8, rep: 6 }); bump(p, "repute", 5);
      return ["Un client géant signe pour plusieurs années. Tu encaisses " + fmt(c) + " et ton entreprise change de dimension.", p.name + " décroche un contrat qui change tout pour son entreprise."]; } },
  { id: "startup_rachetee", grp: "argent", ic: "🦄", t: "La start-up rachetée", w: 3, cond: (g, p) => p.age >= 24 && p.age <= 62 && (hasCo(p) || pools(p, ["startup"]).length > 0),
    run: (g, p) => {
      // le prix suit la valeur de l'entreprise vendue, entre deux fois et quatre fois et demie, et l'entreprise disparaît du patrimoine
      const co = p.assets.filter((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire && a.value >= 30000).sort((x, y) => y.value - x.value)[0];
      const stp = pools(p, ["startup"]).sort((x, y) => y.value - x.value)[0];
      const mul = 2 + g.rng() * 2.5 + (p.stats.repute >= 60 ? 0.3 : 0);
      let c, nm;
      if (!co && !stp) { c = sum(p, 0.3, 1000000, 40000000); nm = "ton projet"; }
      else if (co && (!stp || co.value >= stp.value)) {
        nm = co.name; c = Math.max(Math.round(co.value * mul / 1000) * 1000, sum(p, 0.3, 1000000, 40000000));
        p.assets = p.assets.filter((x) => x !== co);
      } else {
        nm = "ta part dans la start-up"; c = Math.max(Math.round(stp.value * (mul + 2) / 1000) * 1000, sum(p, 0.3, 1000000, 40000000));
        stp.value = 0;
        p.assets = p.assets.filter((x) => x !== stp);
      }
      p.cash += c; bump(p, "repute", 8); pro(g, p, { skill: 6, net: 12, rep: 10 }); flag(p, "licorne");
      return ["Un géant rachète " + nm + " pour " + fmt(c) + ". L'entreprise n'est plus à toi, l'argent est sur ton compte et tout le milieu parle de toi.", p.name + " vend " + nm + " à un géant pour " + fmt(c) + ", une somme record."]; } },
  { id: "krach_evite", grp: "argent", ic: "📉", t: "Le krach évité", w: 2, cond: (g, p) => p.age >= 30 && pools(p, ["actions", "etf", "crypto", "matieres"]).reduce((s, a) => s + a.value, 0) >= 50000 && p.traits.prudent >= 55,
    run: (g, p) => { const c = sum(p, 0.1, 150000, 5000000); p.cash += c; bump(p, "repute", 4); pro(g, p, { skill: 4, net: 4 });
      return ["Tu as vendu la semaine d'avant le krach. Tes amis ont perdu la moitié, toi tu as sauvé et gagné " + fmt(c) + ".", p.name + " vend tout la veille d'un krach. Le marché en parle encore."]; } },
  { id: "davos", grp: "argent", ic: "🏔️", t: "Le Cercle de Davos", w: 3, cond: (g, p) => net(p) >= 3000000 && p.stats.repute >= 62 && p.age >= 40,
    run: (g, p) => { const c = sum(p, 0.1, 400000, 10000000); p.cash += c; bump(p, "repute", 10); pro(g, p, { net: 20, rep: 10 }); flag(p, "cercle_davos");
      if (p.prison) { try { fx(g, p, { shorten: Math.max(1, Math.floor(p.prison.left / 2)) }); } catch (e) { /* hors prison */ } }
      return ["Une invitation tombe, très discrète. À Davos, les gens qui décident du monde te reçoivent comme l'un des leurs. Un service rendu te rapporte " + fmt(c) + ".", p.name + " est invité(e) dans le cercle fermé de Davos."]; } },
  { id: "societe_sauvee", grp: "argent", ic: "🛟", t: "La société sauvée", w: 3, cond: (g, p) => hasCo(p) && p.debt > 20000 && p.age >= 25,
    run: (g, p) => { const eff = Math.round(p.debt * 0.6); p.debt -= eff; const co = p.assets.find((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire); if (co) co.value = Math.round(co.value * 1.3); bump(p, "repute", 5);
      return ["Tout allait s'écrouler, puis un repreneur, un contrat et une banque conciliante ont tout remis d'aplomb. " + fmt(eff) + " de dettes disparaissent.", p.name + " sauve son entreprise de justesse, au dernier moment."]; } },
  // ---------- santé et longévité ----------
  { id: "guerison", grp: "sante", ic: "🕯️", t: "La guérison miraculeuse", w: 3, free: true, cond: (g, p) => p.age >= 25 && p.stats.sante <= 38,
    run: (g, p) => { p.stats.sante = 88; bump(p, "bonheur", 15); flag(p, "miracule");
      return ["Les analyses reviennent propres, contre toute attente. Les médecins parlent d'un cas rarissime.", "Les médecins parlent de miracle pour " + p.name + ". Sa maladie a disparu."]; } },
  { id: "centenaire", grp: "sante", ic: "🎂", t: "Le centenaire", w: 3, free: true, cond: (g, p) => p.age >= 95 && p.stats.sante >= 35,
    run: (g, p) => { p.stats.sante = clamp(p.stats.sante + 30, 0, 100); bump(p, "repute", 10); bump(p, "bonheur", 10); flag(p, "centenaire");
      return ["Tu souffles tes cent bougies, puis d'autres encore. Les journalistes font la queue pour te demander ton secret.", p.name + " dépasse les cent ans en pleine forme. Tout le monde veut connaître son secret."]; } },
  { id: "greffe", grp: "sante", ic: "🫀", t: "La greffe providentielle", w: 2, cond: (g, p) => p.age >= 20 && p.age <= 75 && p.stats.sante <= 30,
    run: (g, p) => { p.stats.sante = 82; bump(p, "bonheur", 10); flag(p, "greffe");
      return ["À la dernière minute, un donneur compatible est trouvé. Tu repars avec un nouveau souffle.", "Un donneur compatible sauve " + p.name + " in extremis."]; } },
  // ---------- sport, arts et aventure ----------
  { id: "consecration", grp: "sport", ic: "🏆", t: "La nuit de la consécration", w: 4, cond: (g, p) => jt(p, SPORT.concat(SCREEN, MUSIC)) && p.stats.repute >= 72 && PS(p).skill >= 35 && p.age >= 20 && p.age <= 65,
    run: (g, p) => { const sp = jt(p, SPORT), sc = jt(p, SCREEN); const c = sum(p, 0.25, 600000, 10000000); p.cash += c; bump(p, "repute", 15); pro(g, p, { skill: 10, rep: 15 }); flag(p, "consecration");
      const w = sp ? "le Ballon d'or ou l'or olympique" : sc ? "un Oscar" : "un Grammy";
      return ["Une soirée, une enveloppe, ton nom. Tu reçois " + w + " et les contrats suivent pour " + fmt(c) + ".", p.name + " reçoit la plus haute récompense de sa discipline (" + w + ")."]; } },
  { id: "tube", grp: "sport", ic: "🎵", t: "Le tube planétaire", w: 4, cond: (g, p) => jt(p, MUSIC) && PS(p).skill >= 28 && p.age >= 18 && p.age <= 65,
    run: (g, p) => { const v = sum(p, 0.5, 400000, 20000000); asset(p, "Droits d'un tube mondial", "🎵", v, Math.round(v * 0.06)); p.cash += Math.round(v * 0.3); bump(p, "repute", 12); flag(p, "tube");
      return ["Ton titre passe partout, dans toutes les langues, sur tous les écrans. Les droits te rapporteront longtemps.", "Le titre de " + p.name + " est numéro un dans le monde entier."]; } },
  { id: "oeuvre_culte", grp: "sport", ic: "🎬", t: "L'œuvre culte", w: 3, cond: (g, p) => jt(p, SCREEN.concat(ART)) && PS(p).skill >= 28 && p.age >= 20 && p.age <= 80,
    run: (g, p) => { const v = sum(p, 0.4, 400000, 15000000); asset(p, "Droits d'une œuvre culte", "🎬", v, Math.round(v * 0.06)); bump(p, "repute", 12); pro(g, p, { skill: 8, rep: 10 }); flag(p, "oeuvre_culte");
      return ["Ton film, ton livre ou ton tableau entre dans l'histoire. On l'étudie dans les écoles et les droits ne s'arrêtent plus.", p.name + " signe une œuvre qui entre dans l'histoire."]; } },
  { id: "decouverte", grp: "sport", ic: "🦴", t: "La découverte du siècle", w: 3, cond: (g, p) => jt(p, SCI.concat(["explorateur"])) && p.stats.intel >= 62 && p.age >= 25 && p.age <= 75,
    run: (g, p) => { bump(p, "repute", 12); p.cash += sum(p, 0.1, 150000, 3000000); pro(g, p, { skill: 8, rep: 14 }); flag(p, "decouverte");
      return ["Une espèce, un site ou une loi de la nature porte désormais ton nom. Les prix et les invitations pleuvent.", "Une découverte majeure porte désormais le nom de " + p.name + "."]; } },
  // ---------- pouvoir et société ----------
  { id: "gouvernement", grp: "pouvoir", ic: "🏛️", t: "Appelé au gouvernement", w: 3, cond: (g, p) => p.age >= 35 && p.age <= 72 && p.stats.repute >= 68 && (jt(p, POL) || net(p) >= 1000000),
    run: (g, p) => { bump(p, "repute", 12); pro(g, p, { net: 15, rep: 10 }); p.cash += sum(p, 0.01, 30000, 300000); flag(p, "ministre"); require("./pouvoir").take(g, p, "ministre"); // un vrai poste de ministre, avec son titre et son salaire
      return ["Le téléphone sonne et la voix du président est à l'autre bout. Un ministère t'est proposé, et tu l'acceptes.", p.name + " entre au gouvernement."]; } },
  { id: "conseiller_ombre", grp: "pouvoir", ic: "🕴️", t: "Le conseiller de l'ombre", w: 3, cond: (g, p) => p.age >= 40 && PS(p).net >= 35 && (jt(p, POL) || p.stats.repute >= 72),
    run: (g, p) => { p.cash += sum(p, 0.1, 200000, 5000000); pro(g, p, { net: 15, rep: 8 }); bump(p, "repute", 6); flag(p, "conseiller_ombre");
      return ["Personne ne sait ton nom, mais les décisions les plus importantes passent par ta table. Les remerciements arrivent sous la forme de contrats.", p.name + " est devenu(e) le conseiller de l'ombre d'un chef d'État."]; } },
  { id: "lanceur_alerte", grp: "pouvoir", ic: "📣", t: "Le lanceur d'alerte", w: 3, cond: (g, p) => p.age >= 25 && p.age <= 62 && p.traits.honnete >= 58 && jt(p, ["finance", "droit", "tech", "hacker", "presse", "public", "ordre", "media", "science", "ingenierie"]),
    run: (g, p) => { bump(p, "repute", 20); bump(p, "sante", -3); bump(p, "bonheur", -4); const c = sum(p, 0.04, 20000, 400000); p.cash += Math.round(c * 1.5) - c; flag(p, "lanceur_alerte");
      return ["Tu révèles un scandale mondial. Les menaces, les procès et les soutiens arrivent le même jour. Ton nom ne sera jamais oublié.", p.name + " lance l'alerte sur un scandale mondial. Le monde entier en parle."]; } },
  { id: "repenti_star", grp: "pouvoir", ic: "✍️", t: "Le repenti star", w: 3, cond: (g, p) => !p.prison && p.age >= 30 && (p.flags.ex_detenu || p.record >= 1 || !!p.org),
    run: (g, p) => { bump(p, "repute", 10); p.cash += sum(p, 0.06, 80000, 1500000); if (p.org) { p.org = null; delete p.flags.mafia; bump(p, "sante", -4); } flag(p, "repenti_star");
      return ["Ton livre de confessions devient un best-seller et une série. Certains anciens ne te le pardonnent pas.", "Le livre de " + p.name + " sur son passé de criminel fait scandale et bat tous les records de vente."]; } },
  { id: "disparition", grp: "pouvoir", ic: "🌴", t: "La disparition volontaire", w: 2, cond: (g, p) => net(p) >= 2000000 && p.stats.bonheur <= 48 && p.age >= 40 && !p.prison,
    run: (g, p) => { p.stats.bonheur = 85; bump(p, "repute", -12); p.npcs.forEach((n) => { if (n.alive) n.close = clamp(n.close - 20, 0, 100); }); flag(p, "disparu");
      return ["Un matin, tu laisses tout derrière toi pour une vie simple, au soleil, sous un autre nom. Tu es plus heureux que jamais, et tes proches ne te reverront pas de sitôt.", p.name + " a disparu. On le dit parti(e) vivre ailleurs."]; } },
  // ---------- banditisme et prison ----------
  { id: "casse_cellule12", grp: "crime", ic: "🏦", t: "Le casse de la cellule 12", w: 4, cond: (g, p) => !p.prison && p.flags.ex_detenu && p.record >= 1 && p.age >= 25 && p.age <= 62 && (JU.dirty(p) >= 20000 || !!p.org || p.traits.honnete <= 45),
    run: (g, p) => { if (g.rng() < 0.55) { const c = sum(p, 0.9, 800000, 25000000); JU.addDirty(p, c); bump(p, "repute", -3); flag(p, "casse_reussi");
      return ["L'équipe que tu as formée en cellule frappe un samedi à l'aube. Tout se passe exactement comme prévu et " + fmt(c) + " en liquide disparaissent dans la nature.", p.name + " et son équipe réussissent le casse du siècle."]; }
      fx(g, p, { prison: 5 + Math.floor(g.rng() * 3), repute: -10 });
      return ["Le plan était parfait, sauf un détail. Les policiers t'attendaient à la sortie de la banque.", p.name + " est arrêté(e) après un casse spectaculaire qui a mal tourné."]; } },
  { id: "cavale_doree", grp: "crime", ic: "🚁", t: "La cavale dorée", w: 4, cond: (g, p) => !!p.prison && p.prison.left >= 2 && !!p.pris && p.pris.plan >= 45 && (JU.dirty(p) >= 80000 || (!!p.org && p.org.rank >= 3)),
    run: (g, p) => { fx(g, p, { escape: true }); flag(p, "cavale_doree", 12); p.stats.bonheur = clamp(p.stats.bonheur + 5, 0, 100);
      return ["Un hélicoptère se pose dans la cour pendant la promenade. Dix minutes plus tard, tu es dans un avion. Tu vivras en cavale, mais loin des barreaux.", p.name + " s'évade en hélicoptère. La police est sur les dents."]; } },
  { id: "nouvelle_identite", grp: "crime", ic: "🪪", t: "La nouvelle identité", w: 3, cond: (g, p) => (!!p.flags.balance || (!!p.pris && !!p.pris.snitch)) && p.record >= 1 && p.age >= 25,
    run: (g, p) => { const loss = Math.min(Math.max(0, p.cash), Math.round(Math.max(0, p.cash) * 0.4)); p.cash -= loss; JU.addDirty(p, -Math.round(JU.dirty(p) * 0.5)); p.org = null; delete p.flags.mafia; delete p.flags.balance; delete p.flags.ex_detenu; p.record = 0; p.stats.repute = 50; p.npcs.forEach((n) => { if (n.alive) n.close = clamp(n.close - 30, 0, 100); });
      if (p.prison) { try { fx(g, p, { free: true }); } catch (e) { /* déjà libre */ } }
      return ["Un programme de protection t'offre une autre vie contre ton témoignage. Casier effacé, nouveau nom, " + fmt(loss) + " laissés derrière toi. Tes anciens proches ne sauront plus où te trouver.", "Un témoin protégé, " + p.name + ", disparaît avec une nouvelle identité."]; } },
  { id: "erreur_judiciaire", grp: "crime", ic: "⚖️", t: "L'erreur judiciaire reconnue", w: 4, cond: (g, p) => !!p.prison && p.prison.left >= 2 && p.traits.honnete >= 55 && !p.org && !(p.pris && p.pris.gang),
    run: (g, p) => { const c = sum(p, 0.1, 200000, 5000000); fx(g, p, { free: true }); p.cash += c; bump(p, "repute", 12); p.record = Math.max(0, p.record - 1); flag(p, "innocente");
      return ["Un nouvel élément prouve que tu n'aurais jamais dû être là. Tu sors la tête haute et l'État te verse " + fmt(c) + ".", "La justice reconnaît son erreur. " + p.name + ", innocent(e), est libéré(e) et indemnisé(e)."]; } },
  { id: "micronation", grp: "crime", ic: "🏝️", t: "La micronation", w: 4, cond: (g, p) => net(p) >= 15000000 && p.cash >= 3000000 && p.age >= 40 && !p.prison,
    run: (g, p) => { const c = Math.min(Math.max(0, p.cash), cost(p, 0.1, 100000, 3000000)); p.cash -= c; asset(p, "Micronation indépendante", "🏝️", Math.round(c * 0.75), Math.round(c * 0.01)); bump(p, "repute", 15); flag(p, "micronation");
      return ["Une île, un drapeau, un passeport et une loi à toi. Cela t'a coûté " + fmt(c) + ", et ta signature est désormais celle d'un chef d'État.", p.name + " fonde sa propre micronation sur une île privée."]; } },
  { id: "parrain_parrains", grp: "crime", ic: "👑", t: "Le parrain des parrains", w: 4, cond: (g, p) => !!p.org && p.org.rank >= 4 && !p.prison && p.age >= 35,
    run: (g, p) => { const c = sum(p, 1, 1000000, 30000000); JU.addDirty(p, c); p.org.rank = 5; flag(p, "parrain"); bump(p, "repute", -4);
      return ["Les grands clans cessent de se faire la guerre et te reconnaissent comme arbitre. " + fmt(c) + " en liquide t'attendent.", p.name + " unifie plusieurs clans sous un seul nom. La police parle du plus gros réseau de l'histoire."]; } },
  { id: "hacker_siecle", grp: "crime", ic: "💻", t: "Le hacker du siècle", w: 3, cond: (g, p) => !p.prison && p.age >= 18 && p.age <= 55 && (jt(p, ["hacker"]) || (p.stats.intel >= 66 && dom(p, "tech") && p.traits.honnete <= 50)),
    run: (g, p) => { const c = sum(p, 0.7, 800000, 25000000); JU.addDirty(p, c); pro(g, p, { skill: 8, heat: 12 }); flag(p, "hacker_siecle");
      let t = ["Un seul code, des millions de comptes. Tu repars avec " + fmt(c) + ", sans laisser une trace, ou presque.", p.name + " réussit un piratage mondial. Les experts sont sans voix."];
      if (g.rng() < 0.4) { fx(g, p, { prison: 2 + Math.floor(g.rng() * 3) }); t[0] += " Quelques mois plus tard, la justice te retrouve."; }
      return t; } },

  // ---------- nouvelles situations positives ----------
  { id: "tour_monde", grp: "vie", ic: "⛵", t: "Le tour du monde en voilier", w: 3, cond: (g, p) => p.age >= 20 && p.age <= 66 && net(p) >= 80000 && !p.prison,
    opt: { tab: "vie", l: "Faire le tour du monde en voilier", d: "Un bateau, un an de mer et des escales dans tous les ports. Ça coûte cher et ça ne pardonne rien.", cost: 40000, win: 0.55, ko: "Une tempête te force à abandonner à mi-chemin. Tu rentres épuisé(e) et plus pauvre.", kofx: (g, p) => bump(p, "sante", -8) },
    run: (g, p) => { bump(p, "bonheur", 20); bump(p, "repute", 8); bump(p, "courage", 6); p.cash += sum(p, 0.02, 30000, 300000); flag(p, "tour_monde");
      return ["Après un an de mer, tu rentres avec un récit que les éditeurs s'arrachent et des souvenirs pour toute une vie.", p.name + " boucle un tour du monde en solitaire."]; } },
  { id: "everest", grp: "vie", ic: "🏔️", t: "L'ascension de l'Everest", w: 3, cond: (g, p) => p.age >= 22 && p.age <= 56 && p.stats.sport >= 60 && p.traits.courage >= 58 && !p.prison,
    opt: { tab: "vie", l: "Tenter l'ascension de l'Everest", d: "Des mois d'entraînement, un sherpa, deux mille euros d'oxygène et la montagne qui décide.", cost: 50000, win: 0.45, ko: "Tu fais demi-tour à 8 000 mètres, les doigts gelés. Tu y laisses de la santé et deux orteils.", kofx: (g, p) => bump(p, "sante", -25) },
    run: (g, p) => { bump(p, "repute", 15); bump(p, "sport", 5); bump(p, "bonheur", 12); p.cash += sum(p, 0.04, 60000, 500000); flag(p, "everest");
      return ["Tu foules le toit du monde. Les médias, les sponsors et les conférences suivent.", p.name + " plante son drapeau au sommet de l'Everest."]; } },
  { id: "fondation", grp: "argent", ic: "🏛️", t: "La fondation à ton nom", w: 2, cond: (g, p) => net(p) >= 1500000 && p.age >= 40 && !p.prison,
    opt: { tab: "argent", l: "Créer une fondation à ton nom", d: "Une partie de ta fortune pour une grande cause. Ton nom sera sur les murs.", cost: (p) => cost(p, 0.05, 100000, 1000000), win: 0.85, ko: "Les statuts sont bloqués par l'administration. Ton don est remboursé, mais l'élan est retombé." },
    run: (g, p) => { bump(p, "repute", 22); bump(p, "bonheur", 10); pro(g, p, { net: 15, rep: 10 }); flag(p, "fondation");
      return ["Ta fondation ouvre ses portes. Écoles, hôpitaux, bourses. Ton nom est partout, pour de bonnes raisons.", p.name + " crée une fondation qui porte son nom."]; } },
  { id: "loterie", grp: "argent", ic: "🎰", t: "Le gros lot", w: 1.4, free: true, cond: (g, p) => p.age >= 20 && p.age <= 85,
    run: (g, p) => { const c = sum(p, 2, 700000, 60000000); p.cash += c; let t = "Ton ticket sort. Tu gagnes " + fmt(c) + " et ton téléphone n'arrête plus de sonner.";
      if (g.rng() < 0.3) { p.npcs.forEach((n) => { if (n.alive && n.kind !== "child") n.close = clamp(n.close - 15, 0, 100); }); t += " Beaucoup d'amis se révèlent intéressés."; }
      return [t, p.name + " remporte le gros lot."]; } },
  { id: "idee_douche", grp: "argent", ic: "🚿", t: "L'idée géniale", w: 1.8, free: true, cond: (g, p) => p.age >= 20 && p.age <= 70 && p.stats.intel >= 55,
    run: (g, p) => { const v = sum(p, 0.2, 200000, 6000000); asset(p, "Royalties d'une idée géniale", "💡", v, Math.round(v * 0.08)); bump(p, "repute", 4);
      return ["Une idée te vient un matin sous la douche. Un an plus tard, une entreprise te la rachète et te verse des royalties.", p.name + " a une idée géniale qui lui rapportera des royalties."]; } },
  { id: "nobel", grp: "pro", ic: "🥇", t: "Le prix Nobel", w: 3, cond: (g, p) => jt(p, SCI.concat(["explorateur"])) && p.stats.intel >= 72 && p.age >= 45 && p.age <= 85,
    opt: { tab: "pro", l: "Se porter candidat à la plus haute distinction scientifique", d: "Des années de travaux, des lettres de soutien et un comité qui se réunit une fois par an.", cost: 0, win: (g, p) => 0.2 + p.stats.intel / 500, ko: "Ton nom circule parmi les nominés, mais pas cette année." },
    run: (g, p) => { const c = sum(p, 0.15, 1000000, 4000000); p.cash += c; bump(p, "repute", 25); pro(g, p, { skill: 10, rep: 20 }); flag(p, "nobel");
      return ["Un appel de Stockholm à six heures du matin. Tu reçois le prix Nobel et " + fmt(c) + ".", p.name + " reçoit le prix Nobel."]; } },
  { id: "michelin", grp: "pro", ic: "⭐", t: "La table étoilée", w: 3, cond: (g, p) => jt(p, ["resto", "patisserie", "chocolatier", "sommelier", "restaurateur", "brasseur", "fromager", "boulanger", "viticulteur", "critique_gastro"]) && PS(p).skill >= 30,
    opt: { tab: "pro", l: "Viser les étoiles du guide gastronomique", d: "Une carte entièrement repensée, une salle refaite et un inspecteur qui passe peut-être.", cost: 10000, win: 0.3, ko: "L'inspecteur est passé, il n'a rien dit, et le guide n'a rien publié." },
    run: (g, p) => { const v = sum(p, 0.12, 250000, 4000000); asset(p, "Table étoilée", "⭐", v, Math.round(v * 0.07)); bump(p, "repute", 15); pro(g, p, { skill: 8, rep: 12 }); flag(p, "etoile");
      return ["Le guide t'attribue ses étoiles. Les réservations sont complètes pour un an.", p.name + " obtient des étoiles au guide gastronomique."]; } },
  { id: "mission_historique", grp: "pro", ic: "🚀", t: "La mission historique", w: 3, cond: (g, p) => (jt(p, ["astronaute"]) || (jt(p, ["militaire", "pilote_course", "controleur_aerien"]) && p.stats.sport >= 60 && p.stats.intel >= 60)) && p.age >= 25 && p.age <= 52,
    opt: { tab: "pro", l: "Se porter volontaire pour une mission historique", d: "Une sélection féroce, des mois d'entraînement, et une chance sur quelques centaines.", cost: 0, win: 0.4, ko: "Tu es retenu(e) comme doublure, pas comme titulaire. Tu t'en sors avec un beau dossier." },
    run: (g, p) => { bump(p, "repute", 20); bump(p, "bonheur", 10); p.cash += sum(p, 0.08, 100000, 1500000); pro(g, p, { skill: 8, rep: 14 }); flag(p, "mission_historique");
      return ["Tu es choisi(e) pour la mission que le monde entier va suivre en direct.", p.name + " part pour une mission historique suivie par le monde entier."]; } },
  { id: "casting_mondial", grp: "pro", ic: "🎬", t: "Le casting de la vie", w: 3, cond: (g, p) => jt(p, ["cinema", "acteur", "mannequin", "danse", "humour"]) && PS(p).skill >= 25 && p.age >= 18 && p.age <= 60,
    opt: { tab: "pro", l: "Tenter le casting d'un film mondial", d: "Trois cents candidats pour un seul rôle, et un réalisateur dont tout le monde parle.", cost: 3000, win: 0.3, ko: "Tu es dans les trois derniers, mais c'est un autre qui est choisi." },
    run: (g, p) => { const c = sum(p, 0.4, 600000, 12000000); p.cash += c; bump(p, "repute", 18); pro(g, p, { skill: 8, rep: 14 }); flag(p, "casting_mondial");
      return ["Le rôle est pour toi. Le film sort dans cent pays, et " + fmt(c) + " arrivent sur ton compte.", p.name + " décroche le rôle principal d'un film mondial."]; } },
  { id: "selection", grp: "pro", ic: "🇫🇷", t: "La sélection nationale", w: 3, cond: (g, p) => jt(p, SPORT) && PS(p).skill >= 25 && p.age >= 17 && p.age <= 38,
    opt: { tab: "pro", l: "Postuler à la sélection nationale", d: "Un stage de détection, un sélectionneur et un maillot à gagner.", cost: 0, win: 0.3, ko: "Le sélectionneur te remercie poliment. Tu seras réserviste." },
    run: (g, p) => { bump(p, "repute", 15); p.cash += sum(p, 0.05, 60000, 600000); pro(g, p, { skill: 8, rep: 12 }); flag(p, "selection");
      return ["Tu enfiles le maillot de l'équipe nationale. Ta vie ne sera plus jamais la même.", p.name + " est sélectionné(e) en équipe nationale."]; } },
  { id: "marque_legende", grp: "pro", ic: "👗", t: "La marque de légende", w: 3, cond: (g, p) => jt(p, ["createur", "mode", "couturier", "mannequin", "coiffeur", "bijoutier", "tatoueur"]) && PS(p).skill >= 28,
    opt: { tab: "pro", l: "Lancer ta propre marque", d: "Une collection, un nom et un budget de lancement. Le marché est impitoyable.", cost: 20000, win: 0.3, ko: "La marque se vend à peine. Tu fermes l'atelier avant l'hiver." },
    run: (g, p) => { const v = sum(p, 0.8, 500000, 25000000); asset(p, "Maison de mode à ton nom", "👗", v, Math.round(v * 0.06)); bump(p, "repute", 10); pro(g, p, { skill: 6, rep: 10 }); flag(p, "marque_legende");
      return ["Ta marque devient celle que tout le monde veut porter.", "La marque de " + p.name + " devient une référence mondiale."]; } },
  { id: "mecene_projet", grp: "argent", ic: "💼", t: "Le mécène du projet", w: 3, cond: (g, p) => p.age >= 22 && p.age <= 70 && net(p) < 2000000 && !p.prison,
    opt: { tab: "argent", l: "Convaincre un mécène de financer ton projet", d: "Un dossier soigné, des dîners et une chance de tomber sur la bonne personne.", cost: 0, win: 0.35, ko: "Personne ne te rappelle. Tu as perdu quelques soirées et un peu de fierté." },
    run: (g, p) => { const c = sum(p, 0.08, 80000, 1500000); p.cash += c; bump(p, "repute", 6); bump(p, "bonheur", 6); flag(p, "mecene_projet");
      return ["Un mécène croit en toi et signe un chèque de " + fmt(c) + ".", p.name + " convainc un mécène de financer son projet."]; } },
  { id: "heros_direct", grp: "vie", ic: "🦸", t: "Le héros du direct", w: 1.6, free: true, cond: (g, p) => p.age >= 18 && p.age <= 70 && p.traits.courage >= 62,
    run: (g, p) => { bump(p, "repute", 16); bump(p, "bonheur", 8); p.cash += sum(p, 0.01, 10000, 60000); flag(p, "heros");
      return ["Tu sauves un inconnu sous l'œil d'une caméra. La vidéo fait le tour du monde et la République te décore.", p.name + " sauve un inconnu en direct. Tout le monde en parle."]; } },
  { id: "gisement", grp: "argent", ic: "🛢️", t: "Le gisement sous tes pieds", w: 3, cond: (g, p) => p.assets.some((a) => a.venture && a.venture.cat === "ressource"),
    run: (g, p) => { const a = p.assets.filter((x) => x.venture && x.venture.cat === "ressource").sort((x, y) => y.value - x.value)[0]; const d = boost(Math.round(a.value * (2.5 + g.rng() * 3.5)), 60000000, 600000); a.value += d; bump(p, "repute", 5);
      return ["Les sondages révèlent sous ton site un gisement bien plus riche que prévu. La valeur de " + a.name + " bondit de " + fmt(d) + ".", p.name + " découvre un gisement colossal sur sa concession."]; } },
  { id: "grace_presidentielle", grp: "crime", ic: "🖋️", t: "La grâce présidentielle", w: 3, cond: (g, p) => !!p.prison && p.prison.left >= 3 && p.stats.repute >= 45,
    opt: { tab: "pro", l: "Déposer un recours en grâce présidentielle", d: "Un dossier, des soutiens et un bureau à l'Élysée. Presque personne n'y arrive.", cost: 0, win: (g, p) => clamp(0.15 + (p.pris ? p.pris.dossier : 0) / 300, 0.1, 0.5), ko: "Le recours est rejeté sans un mot. Tu attendras.", kofx: (g, p) => bump(p, "bonheur", -6) },
    run: (g, p) => { fx(g, p, { free: true }); bump(p, "repute", 6); bump(p, "bonheur", 15);
      return ["Une lettre du palais présidentiel t'annonce que tu es libre. Tu sors dès demain.", p.name + " bénéficie d'une grâce présidentielle."]; } },
  { id: "titre_noblesse", grp: "argent", ic: "👑", t: "Le titre de noblesse", w: 2, cond: (g, p) => net(p) >= 1000000 && p.age >= 35 && !p.prison,
    opt: { tab: "argent", l: "Acquérir un titre de noblesse", d: "Un château en Europe, un titre qui va avec et un salon où l'on te dit Monsieur le Comte.", cost: (p) => cost(p, 0.06, 60000, 800000), win: 0.9, ko: "Le vendeur disparaît avec ton acompte. Tu apprends qu'un titre ne s'achète pas à n'importe qui." },
    run: (g, p) => { bump(p, "repute", 15); bump(p, "charme", 4); pro(g, p, { net: 15 }); flag(p, "titre_noblesse");
      return ["Désormais, on t'appelle Monsieur le Comte ou Madame la Comtesse. Les portes des salons s'ouvrent.", p.name + " acquiert un titre de noblesse."]; } },
  { id: "one_man_show", grp: "pro", ic: "🎤", t: "Le spectacle à guichets fermés", w: 3, cond: (g, p) => jt(p, ["humour", "chanteur", "cirque", "cabaret", "danse"]) && PS(p).skill >= 25,
    opt: { tab: "pro", l: "Louer une salle immense pour ton spectacle", d: "Vingt mille places, ton nom en grand et aucune excuse si la salle est vide.", cost: 5000, win: 0.3, ko: "La salle est à moitié vide. Tu paies la location de ta poche." },
    run: (g, p) => { const c = sum(p, 0.15, 200000, 5000000); p.cash += c; bump(p, "repute", 14); pro(g, p, { skill: 6, rep: 12 }); flag(p, "one_man_show");
      return ["Complet en quelques heures, et pour des dates supplémentaires. Les recettes atteignent " + fmt(c) + ".", p.name + " fait salle comble dans la plus grande salle du pays."]; } },
  { id: "sponsor_vie", grp: "pro", ic: "🏷️", t: "Le sponsor providentiel", w: 3, cond: (g, p) => jt(p, SPORT.concat(GAME)) && PS(p).skill >= 20 && p.age <= 42,
    opt: { tab: "pro", l: "Approcher la marque de tes rêves", d: "Un agent, un dossier et un rendez-vous avec la direction marketing.", cost: 0, win: 0.35, ko: "La marque choisit quelqu'un d'autre pour sa campagne." },
    run: (g, p) => { const v = sum(p, 0.15, 250000, 6000000); asset(p, "Contrat de sponsoring à vie", "🏷️", v, Math.round(v * 0.09)); bump(p, "repute", 8);
      return ["Une marque mondiale t'offre un contrat de sponsoring qui te garantit un revenu pour de longues années.", p.name + " signe un contrat de sponsoring à vie avec une marque mondiale."]; } },
  { id: "mariage_vegas", grp: "famille", ic: "💍", t: "Le mariage éclair à Las Vegas", w: 2, cond: (g, p) => p.age >= 20 && p.age <= 62 && p.stats.charme >= 60 && !p.partner && !p.prison,
    opt: { tab: "vie", l: "Un week-end à Las Vegas, et qui sait", d: "Une chapelle ouverte vingt-quatre heures sur vingt-quatre, une soirée trop longue et peut-être une décision folle.", cost: 5000, win: 0.5, ko: "Tu te réveilles seul(e), la tête lourde, un reçu de chapelle dans la poche et une photo gênante en ligne.", kofx: (g, p) => { bump(p, "bonheur", -10); bump(p, "repute", -5); } },
    run: (g, p) => { const n = C.addNpc(p, g.rng, "spouse", { age: p.age, close: 85 }); p.partner = { npc: n.id, status: "marie", since: p.age, wed: p.age }; bump(p, "bonheur", 15); bump(p, "repute", 10); pro(g, p, { net: 20 }); p.cash += sum(p, 0.02, 20000, 300000);
      return ["Une chapelle, un inconnu devenu une star, un oui. " + n.name + " est désormais ton conjoint et tout le monde en parle.", p.name + " épouse une célébrité lors d'un mariage éclair à Las Vegas."]; } },
  { id: "crowdfunding", grp: "argent", ic: "📱", t: "Le financement record", w: 3, cond: (g, p) => (jt(p, ["createur", "tech", "gamedev", "streamer_esport", "libre", "support_it"]) || hasCo(p)) && p.age >= 18 && p.age <= 60,
    opt: { tab: "argent", l: "Lancer une campagne de financement participatif", d: "Une vidéo, des contreparties et une communauté à convaincre en trente jours.", cost: 2000, win: 0.35, ko: "La campagne s'arrête à trente pour cent de l'objectif. Les contributeurs sont remboursés." },
    run: (g, p) => { const c = sum(p, 0.1, 150000, 3000000); p.cash += c; bump(p, "repute", 6); pro(g, p, { net: 6 }); flag(p, "crowdfunding");
      return ["Ta campagne explose tous les records de sa catégorie. Elle récolte " + fmt(c) + " en un mois.", p.name + " bat le record de financement participatif de sa catégorie."]; } },
  // ---------- les malheurs qui frappent d'un coup, tombés du ciel ----------
  { id: "ponzi", grp: "malheur", ic: "🕳️", t: "L'escroquerie de la finance", w: 2.2, bad: true, cond: (g, p) => p.age >= 25 && p.assets.filter((a) => a.pool).reduce((s, a) => s + a.value, 0) >= 100000,
    run: (g, p) => { let lost = 0; const pl = p.assets.filter((a) => a.pool); const m = lossScale(pl.reduce((z, a) => z + a.value * 0.6, 0), pl.reduce((z, a) => z + a.value, 0)); pl.forEach((a) => { const l = Math.round(a.value * 0.6 * m); a.value -= l; lost += l; }); bump(p, "bonheur", -12); bump(p, "repute", -3);
      return ["Ton gestionnaire de patrimoine était un escroc. Le fonds s'effondre, et " + fmt(lost) + " de tes placements s'évaporent.", p.name + " fait partie des victimes d'une gigantesque escroquerie financière."]; } },
  { id: "incendie", grp: "malheur", ic: "🔥", t: "L'incendie du domaine", w: 2, bad: true, cond: (g, p) => p.age >= 20 && p.assets.some((a) => !a.pool && !a.partnerCompany && a.value >= 150000),
    run: (g, p) => { const a = p.assets.filter((x) => !x.pool && !x.partnerCompany).sort((x, y) => y.value - x.value)[0]; const l = loss(a.value * 0.85, a.value); a.value -= l; bump(p, "bonheur", -10);
      return ["Un court-circuit, une nuit de vent et " + a.name + " part en fumée. L'assurance ne couvre presque rien, tu perds " + fmt(l) + ".", "Un incendie détruit " + a.name + ", propriété de " + p.name + "."]; } },
  { id: "divorce_siecle", grp: "malheur", ic: "💔", t: "Le divorce du siècle", w: 2.2, bad: true, cond: (g, p) => !!p.partner && p.partner.npc !== undefined && net(p) >= 400000 && p.age >= 30 && p.age <= 72,
    run: (g, p) => { const n = p.npcs.find((q) => q.id === p.partner.npc); const l = loss(Math.max(0, p.cash) * 0.5, Math.max(0, p.cash)); p.cash -= l; const bi = p.assets.filter((a) => !a.pool && !a.partnerCompany); const mb = lossScale(bi.reduce((z, a) => z + a.value * 0.2, 0), bi.reduce((z, a) => z + a.value, 0)); bi.forEach((a) => { a.value = Math.round(a.value * (1 - 0.2 * mb)); }); if (n) { n.kind = "ex"; n.close = 8; } p.partner = null; bump(p, "bonheur", -20); bump(p, "repute", -6);
      return ["Les avocats se déchirent pendant deux ans. Tu perds la moitié de ton liquide, un cinquième de tes biens et tout ce qu'il restait de tendresse.", p.name + " vit un divorce spectaculaire, étalé dans la presse."]; } },
  { id: "scandale", grp: "malheur", ic: "📰", t: "Le scandale public", w: 2, bad: true, cond: (g, p) => p.age >= 25 && p.stats.repute >= 55 && !!p.job,
    run: (g, p) => { p.stats.repute = 18; bump(p, "bonheur", -12); try { fx(g, p, { fire: true }); } catch (e) { /* plus d'emploi */ }
      return ["Une enquête de presse révèle un secret que tu espérais bien enterré. Ton employeur te lâche, tes amis aussi.", "Un scandale éclate autour de " + p.name + ". Sa réputation s'effondre."]; } },
  { id: "deepfake", grp: "malheur", ic: "🎭", t: "La fausse vidéo", w: 1.8, bad: true, cond: (g, p) => p.age >= 20 && p.stats.repute >= 40,
    run: (g, p) => { bump(p, "repute", -35); bump(p, "bonheur", -10); pro(g, p, { rep: -15 });
      return ["Une fausse vidéo très crédible circule partout. Tu as beau démentir, tout le monde l'a vue.", "Une fausse vidéo détruit la réputation de " + p.name + "."]; } },
  { id: "accident_grave", grp: "malheur", ic: "🚑", t: "L'accident grave", w: 2, bad: true, cond: (g, p) => p.age >= 18 && p.stats.sante >= 50,
    run: (g, p) => { p.stats.sante = Math.min(p.stats.sante - 45, 22); p.stats.sante = Math.max(8, p.stats.sante); bump(p, "sport", -15); bump(p, "bonheur", -10);
      return ["Un choc, un hôpital, des mois de rééducation. Tu t'en sors, mais ton corps ne sera plus jamais le même.", p.name + " est victime d'un accident très grave."]; } },
  { id: "maladie_rare", grp: "malheur", ic: "🧬", t: "La maladie rare", w: 1.8, bad: true, cond: (g, p) => p.age >= 30 && p.stats.sante >= 45,
    run: (g, p) => { p.stats.sante = Math.min(p.stats.sante, 28); bump(p, "bonheur", -15); const c = cost(p, 0.03, 10000, 150000); p.cash -= c; flag(p, "maladie_rare");
      return ["Après des mois d'examens, le verdict tombe, une maladie rare. Les traitements coûtent " + fmt(c) + " cette année et le moral suit mal.", p.name + " apprend qu'elle ou il souffre d'une maladie rare."]; } },
  { id: "redressement", grp: "malheur", ic: "🧾", t: "Le redressement fiscal monstre", w: 2.2, bad: true, cond: (g, p) => net(p) >= 500000 && p.age >= 25,
    run: (g, p) => { const l = loss(Math.max(0, p.cash) * 0.35, Math.max(0, p.cash)); p.cash -= l; const d = Math.round(JU.dirty(p) * 0.6); JU.addDirty(p, -d); bump(p, "repute", -6); bump(p, "bonheur", -8);
      return ["Un contrôle fiscal remonte dix ans en arrière. Tu paies " + fmt(l) + " en liquide et le fisc met la main sur " + fmt(d) + " d'argent caché.", p.name + " subit un redressement fiscal record."]; } },
  { id: "banque_faillite", grp: "malheur", ic: "🏦", t: "La faillite de la banque", w: 2, bad: true, cond: (g, p) => p.cash >= 100000 && p.age >= 22,
    run: (g, p) => { const l = loss(p.cash * 0.6, p.cash); p.cash -= l; bump(p, "bonheur", -8);
      return ["Ta banque s'effondre un lundi matin. La garantie des dépôts ne couvre qu'une partie de ton argent. Tu perds " + fmt(l) + ".", "Une banque fait faillite et " + p.name + " y perd une fortune."]; } },
  { id: "associe_disparu", grp: "malheur", ic: "🏃", t: "L'associé qui disparaît avec la caisse", w: 2.4, bad: true, cond: (g, p) => hasCo(p) && p.age >= 22,
    run: (g, p) => { const co = p.assets.find((a) => a.kind === "entreprise" && !a.partnerCompany && !a.empire && a.value >= 30000); const lc = loss(co.value * 0.6, co.value); co.value = Math.round(co.value - lc); const l = loss(Math.max(0, p.cash) * 0.25, Math.max(0, p.cash)); p.cash -= l; bump(p, "repute", -4); bump(p, "bonheur", -10);
      return ["Ton associé disparaît un vendredi avec les comptes. Ton entreprise perd " + fmt(lc) + " de sa valeur, et tu perds " + fmt(l) + " en liquide.", p.name + " se fait trahir par son associé, qui disparaît avec la caisse."]; } },
  { id: "kidnapping", grp: "malheur", ic: "🚨", t: "Le kidnapping", w: 1.6, bad: true, cond: (g, p) => net(p) >= 1000000 && p.age >= 25 && !p.prison,
    run: (g, p) => { const l = loss(Math.min(Math.max(0, p.cash), net(p) * 0.15), Math.max(0, p.cash)); p.cash -= l; bump(p, "bonheur", -15); bump(p, "sante", -5);
      return ["Trois jours dans une cave, puis une rançon de " + fmt(l) + ". Tu en reviens vivant(e), mais plus jamais tranquille.", p.name + " est enlevé(e), puis libéré(e) contre une rançon."]; } },
  { id: "cambriolage", grp: "malheur", ic: "🕶️", t: "Le cambriolage du siècle", w: 2, bad: true, cond: (g, p) => p.age >= 20 && p.assets.some((a) => !a.pool && !a.partnerCompany && a.value >= 100000),
    run: (g, p) => { const a = p.assets.filter((x) => !x.pool && !x.partnerCompany).sort((x, y) => y.value - x.value)[0]; const l = loss(a.value * 0.5, a.value); a.value -= l; const c = loss(Math.max(0, p.cash) * 0.1, Math.max(0, p.cash)); p.cash -= c; bump(p, "bonheur", -8);
      return ["Des cambrioleurs très bien renseignés visitent ta propriété. Ils repartent avec la moitié de " + a.name + " (" + fmt(l) + ") et " + fmt(c) + " en liquide.", "Un cambriolage spectaculaire frappe " + p.name + "."]; } },
  { id: "burnout", grp: "malheur", ic: "🪫", t: "L'effondrement", w: 2, bad: true, cond: (g, p) => !!p.job && p.age >= 25 && p.age <= 62,
    run: (g, p) => { try { fx(g, p, { fire: true }); } catch (e) { /* plus d'emploi */ } bump(p, "sante", -20); p.stats.bonheur = 22; flag(p, "burnout");
      return ["Un matin, ton corps refuse de te lever. Burn-out total, arrêt de longue durée, et ton poste est repris par un autre.", p.name + " s'effondre, victime d'un burn-out total."]; } },
  { id: "proces_monstre", grp: "malheur", ic: "⚖️", t: "Le procès monstre", w: 2, bad: true, cond: (g, p) => net(p) >= 300000 && p.age >= 25 && !p.prison,
    run: (g, p) => { const l = loss(Math.max(0, p.cash) * 0.3, Math.max(0, p.cash)); p.cash -= l; bump(p, "repute", -15); let t = "Un concurrent t'attaque en justice. Les frais et les dommages te coûtent " + fmt(l) + " et ta réputation en prend un coup.";
      if (g.rng() < 0.25) { fx(g, p, { prison: 1 + Math.floor(g.rng() * 3) }); t += " Le verdict tombe, avec de la prison ferme."; }
      return [t, p.name + " perd un procès retentissant."]; } },
  { id: "escroc_romantique", grp: "malheur", ic: "🥀", t: "L'amour qui coûte cher", w: 2, bad: true, cond: (g, p) => p.age >= 25 && p.cash >= 30000 && !p.prison,
    run: (g, p) => { const l = loss(p.cash * 0.4, p.cash); p.cash -= l; const n = p.partner ? p.npcs.find((q) => q.id === p.partner.npc) : null; if (n) { n.kind = "ex"; n.close = 5; p.partner = null; } bump(p, "bonheur", -20); bump(p, "repute", -3);
      return ["Une rencontre magique, des promesses, des virements. Puis plus personne. Tu perds " + fmt(l) + " et une belle illusion.", p.name + " se fait escroquer par un faux amour."]; } },
  { id: "catastrophe", grp: "malheur", ic: "🌊", t: "La catastrophe naturelle", w: 1.8, bad: true, cond: (g, p) => p.age >= 20 && p.assets.some((a) => !a.pool && !a.partnerCompany && a.value >= 80000),
    run: (g, p) => { let l = 0; const ba = p.assets.filter((a) => !a.pool && !a.partnerCompany); const mc = lossScale(ba.reduce((z, a) => z + a.value * 0.3, 0), ba.reduce((z, a) => z + a.value, 0)); ba.forEach((a) => { const d = Math.round(a.value * 0.3 * mc); a.value -= d; l += d; }); p.cash -= loss(Math.max(0, p.cash) * 0.1, Math.max(0, p.cash)); bump(p, "bonheur", -10);
      return ["Inondation, tempête et rien n'est épargné. Tes biens perdent " + fmt(l) + " de valeur.", "Une catastrophe naturelle ravage les biens de " + p.name + "."]; } },
  { id: "spirale_jeu", grp: "malheur", ic: "🎲", t: "La spirale du jeu", w: 2, bad: true, cond: (g, p) => p.age >= 22 && p.cash >= 20000 && (dom(p, "jeu") || jt(p, ["casino", "poker_pro"])),
    run: (g, p) => { const l = loss(p.cash * 0.75, p.cash); p.cash -= l; p.debt += Math.round(l * 0.2); bump(p, "bonheur", -15); bump(p, "repute", -4); flag(p, "spirale_jeu");
      return ["Une nuit de trop, puis dix. Quand tu relèves la tête, " + fmt(l) + " ont fondu et tu dois encore de l'argent.", p.name + " s'enfonce dans la spirale du jeu."]; } },
];


// Les situations ci-dessous se déclenchent par un choix du joueur dans le menu indiqué. Sans ce choix, il n'y a pas accès.
// tab est le menu (vie, pro, rel, argent), cost le prix, win la chance de réussir, ko le texte d'un échec.
const OPT = {
  amour_triomphe: { tab: "rel", l: "Tenter de reconquérir un ancien amour", d: "Un message, un rendez-vous, et peut-être une seconde chance.", cost: 0, win: (g, p) => 0.4 + p.stats.charme / 300, ko: "La réponse ne vient jamais. Tu en sors un peu humilié(e).", kofx: (g, p) => bump(p, "bonheur", -4) },
  chasseur_tetes: { tab: "pro", l: "Faire savoir aux plus grands groupes que tu es disponible", d: "Un café avec un chasseur de têtes, un CV remis à jour et un peu de chance.", cost: 2000, win: (g, p) => 0.35 + PS(p).skill / 200, ko: "Personne ne te rappelle. Tu continues ton chemin." },
  brevet_miracle: { tab: "pro", l: "Déposer le brevet de ta vie", d: "Des années de travail à protéger, avant que quelqu'un d'autre ne l'ait fait.", cost: 20000, win: (g, p) => 0.3 + p.stats.intel / 400, ko: "L'office des brevets te répond qu'une idée voisine existe déjà. Tu as perdu tes frais." },
  mise_gagnante: { tab: "argent", l: "Tout miser sur un pari fou", d: "Tu mets le plus gros de tes placements risqués sur une idée que tout le monde juge folle.", cost: 0, win: 0.22, ko: "Le pari tourne mal. Près de la moitié de ta mise s'évapore.", kofx: (g, p) => { const a = pools(p, ["actions", "crypto", "startup", "matieres", "levier"]).sort((x, y) => y.value - x.value)[0]; if (a) a.value = Math.round(a.value * 0.55); } },
  tresor: { tab: "vie", l: "Partir à la recherche d'un trésor légendaire", d: "Une carte ancienne, un navire, une équipe de plongeurs et des mois d'expédition.", cost: 30000, win: (g, p) => 0.25 + p.traits.courage / 400, ko: "L'expédition revient bredouille, avec une facture salée." },
  contrat_siecle: { tab: "pro", l: "Courir après le contrat du siècle", d: "Un client géant lance un appel d'offres. Tu mises beaucoup pour le gagner.", cost: 15000, win: (g, p) => clamp(0.24 + 0.06 * coLog(p) + PS(p).net / 450 + PS(p).skill / 600, 0.12, 0.68), ko: "Un concurrent plus gros l'emporte. Tu as dépensé tes frais de réponse pour rien." },
  startup_rachetee: { tab: "argent", l: "Mettre ton entreprise en vente aux géants du secteur", d: "Une banque d'affaires, une plaquette et une dizaine de géants qui regardent.", cost: 0, win: (g, p) => clamp(0.24 + 0.08 * coLog(p) + PS(p).net / 500, 0.12, 0.7), ko: "Aucun géant ne mord. Ton entreprise en ressort un peu fragilisée.", kofx: (g, p) => bump(p, "repute", -3) },
  societe_sauvee: { tab: "argent", l: "Tenter un sauvetage de la dernière chance", d: "Un plan de restructuration, un repreneur à convaincre et une banque à faire patienter.", cost: 30000, win: (g, p) => { const c = bigCo(p); const ratio = c ? p.debt / Math.max(1, c.value + p.debt) : 0.5; return clamp(0.55 - 0.4 * ratio + PS(p).skill / 500 + PS(p).net / 800, 0.12, 0.75); }, ko: "Le sauvetage échoue et les créanciers durcissent le ton." },
  consecration: { tab: "pro", l: "Viser la plus haute récompense de ta discipline", d: "Une saison entière dédiée à un seul objectif, au détriment de tout le reste.", cost: 5000, win: (g, p) => 0.2 + PS(p).skill / 250, ko: "Tu passes tout près, et c'est un autre qui monte sur le podium." },
  tube: { tab: "pro", l: "Enregistrer le titre de ta vie", d: "Un studio, un producteur et un morceau que tu portes depuis des années.", cost: 10000, win: (g, p) => 0.25 + PS(p).skill / 250, ko: "Le titre passe inaperçu. Les radios ne le jouent pas." },
  oeuvre_culte: { tab: "pro", l: "Te consacrer à l'œuvre de ta vie", d: "Un an de travail acharné sur une œuvre ambitieuse, au risque de ne pas être comprise.", cost: 8000, win: (g, p) => 0.25 + PS(p).skill / 250, ko: "L'œuvre sort, quelques critiques la saluent, le public s'en détourne." },
  decouverte: { tab: "pro", l: "Lancer l'expédition scientifique de ta vie", d: "Une équipe, un bateau ou un laboratoire et une hypothèse que personne n'ose vérifier.", cost: 40000, win: 0.3, ko: "L'hypothèse ne tient pas. Tu publies un article honnête et sans écho." },
  gouvernement: { tab: "pro", l: "Te lancer en politique au plus haut niveau", d: "Un parti, une campagne et des adversaires qui t'attendent de pied ferme.", cost: 20000, win: 0.35, ko: "Tu n'es pas retenu(e) pour le gouvernement. Les journaux parlent d'un autre." },
  conseiller_ombre: { tab: "pro", l: "Proposer tes services à un chef d'État", d: "Un dossier remis en main propre, un conseil discret qui s'est avéré juste.", cost: 0, win: 0.35, ko: "Ton offre est restée sur un bureau." },
  lanceur_alerte: { tab: "pro", l: "Révéler le scandale que tu as découvert", d: "Tu as les preuves, les journalistes sont prêts et les menaces aussi.", cost: 0, win: 0.85, ko: "Les journalistes ne publient pas. Tu es grillé(e) sans le moindre bénéfice.", kofx: (g, p) => { bump(p, "repute", -6); bump(p, "bonheur", -8); } },
  repenti_star: { tab: "pro", l: "Écrire tes confessions", d: "Un éditeur, un nègre, des chapitres sans filtre. Tes anciens amis ne vont pas aimer.", cost: 0, win: 0.6, ko: "Le livre ne trouve pas de public. Tes anciens amis, eux, l'ont lu.", kofx: (g, p) => bump(p, "sante", -4) },
  disparition: { tab: "vie", l: "Tout quitter pour une autre vie", d: "Un billet d'avion, un autre nom et personne pour te chercher.", cost: 0, win: 0.95, ko: "Un proche te retrouve avant le départ. Tu renonces." },
  casse_cellule12: { tab: "pro", l: "Monter le casse de ta vie avec tes anciens codétenus", d: "Trois années de préparation et une équipe qui a tout appris en cellule.", cost: 20000, win: 1, ko: "Le plan est abandonné." },
  cavale_doree: { tab: "pro", l: "Tenter la grande évasion", d: "Un hélicoptère, des complices et un seul créneau de dix minutes.", cost: 0, win: (g, p) => clamp(0.5 + (p.pris ? p.pris.plan : 0) / 200, 0.4, 0.9), ko: "L'évasion avorte à la dernière seconde. Une année s'ajoute à ta peine et le plan est grillé.", kofx: (g, p) => { try { fx(g, p, { extend: 1 }); } catch (e) { /* hors prison */ } if (p.pris) p.pris.plan = Math.max(0, p.pris.plan - 25); } },
  nouvelle_identite: { tab: "pro", l: "Demander un programme de protection des témoins", d: "Tu offres ton témoignage contre une autre vie, loin de tes anciens amis.", cost: 0, win: 0.7, ko: "Le procureur juge ton témoignage insuffisant. Les menaces s'accumulent.", kofx: (g, p) => bump(p, "bonheur", -6) },
  micronation: { tab: "argent", l: "Fonder ta micronation sur une île privée", d: "Un drapeau, une monnaie, un passeport et un cabinet d'avocats spécialisé en droit international.", cost: 0, win: 0.6, ko: "L'ONU, la France et la presse se liguent contre toi. L'idée meurt dans l'œuf, avec de gros frais d'avocat.", kofx: (g, p) => { p.cash -= Math.round(Math.max(0, p.cash) * 0.05); } },
  parrain_parrains: { tab: "pro", l: "Réunir les grands clans autour d'une table", d: "Une médiation de haut niveau entre des chefs qui se haïssent.", cost: 15000, win: 0.45, ko: "La réunion tourne au règlement de comptes. Tu perds des hommes et une partie de ta caisse.", kofx: (g, p) => { JU.addDirty(p, -Math.round(JU.dirty(p) * 0.2)); } },
  hacker_siecle: { tab: "pro", l: "Tenter le coup du siècle depuis ton clavier", d: "Une faille inconnue, une banque et la nuit devant toi.", cost: 0, win: 0.5, ko: "La police remonte ta trace en une semaine.", kofx: (g, p) => { fx(g, p, { prison: 1 + Math.floor(g.rng() * 2) }); } },
};
LIST.forEach((x) => { if (OPT[x.id]) x.opt = OPT[x.id]; });

module.exports = { LIST };
