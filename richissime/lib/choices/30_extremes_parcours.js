// Fichier regroupé. Chaque ancien fichier est un bloc isolé, dans l'ordre d'origine.

// ---------- 90_extremes ----------
{
// Fichier regroupé. Des vies hors norme, empire et cartels, passions.
// ---------- 90_extremes ----------
{
// Des vies qui sortent de la moyenne. Paris fous, emprunts démesurés, monde de la mafia et de ses longues peines.
const { reg, out, tier, net } = require("../lifekit");
const C = require("../core");

const adult = { ages: [20, 82], nostudy: true, noprison: true, school: false };
const bold = (p) => (p.traits.courage >= 55 ? 1.4 : 0.9);
const crooked = (p) => (p.traits.honnete < 45 ? 1.9 : p.traits.honnete < 65 ? 0.9 : 0.25);
const stake = (p) => Math.max(1500, Math.round(Math.max(p.cash, 0) * 0.8));
const cap = (n, m) => Math.round(Math.min(m, n));

reg({ id: "pari_fou", grp: "argent", l: "Tout miser sur une idée folle", ic: "🎰", d: "Tu mets presque tout ton argent liquide sur une idée que personne ne comprend. Une fois sur quarante, elle change ta vie. Le plus souvent, elle te la complique.",
  need: Object.assign({ money: [3000, null] }, adult), cool: 6, w: 5, j: true, fit: (p) => (p.traits.courage >= 45 ? 1.4 * bold(p) : 0.5),
  outs: [
    out(0.03, "L'impossible arrive. Ton idée devient une entreprise colossale, le genre dont on parle dans les écoles de commerce. Tu n'as plus jamais besoin de regarder le prix de rien.",
      { argent: (p) => -stake(p), item: { kind: "entreprise", name: "Empire né d'une idée folle", value: (p) => cap(Math.max(3000000, stake(p) * 120 + Math.max(0, net(p)) * 4), 2500000000) }, repute: 20, bonheur: 14, ambition: 6, pub: "🦄 $nom a tout misé sur une idée folle, et gagné." }, true),
    out(0.17, "Ton pari paie bien. Tu triples ta mise et tu t'offres un dîner dont tu te souviendras.", { argent: (p) => stake(p) * 2, bonheur: 7, courage: 2 }),
    out(0.4, "Ça marche à moitié. Tu récupères la moitié de ta mise et une belle histoire.", { argent: (p) => -Math.round(stake(p) / 2), bonheur: -2, courage: 2 }),
    out(0.4, "Tout est perdu. L'idée était brillante, le marché n'a jamais suivi.", { argent: (p) => -stake(p), bonheur: -8, prudent: 3 }, true),
  ] });

reg({ id: "emprunt_demesure", grp: "argent", l: "Emprunter énormément pour spéculer", ic: "💣", d: "Un prêt géant, une position à effet de levier. Si ça marche, tu changes de catégorie. Si ça rate, la dette te suit toute ta vie.",
  need: Object.assign({ net: [20000, null], ages: [24, 70] }, { nostudy: true, noprison: true, school: false }), cool: 8, w: 3, j: true,
  fit: (p) => (p.traits.courage >= 55 && p.traits.prudent < 60 ? 1.6 : 0.4),
  outs: [
    out(0.06, "Le coup de poker du siècle. Ton levier explose le plafond, tu rembourses tout, et il reste une fortune.", { argent: (p) => cap(Math.max(250000, net(p) * 12), 900000000), bonheur: 12, repute: 8, pub: "🚀 $nom empoche une fortune après un pari à effet de levier." }, true),
    out(0.34, "Le pari rapporte, sans miracle. Tu rembourses l'emprunt et tu gardes un joli bénéfice.", { argent: (p) => cap(Math.max(15000, net(p) * 0.6), 4000000), bonheur: 4 }),
    out(0.6, "Le marché se retourne. La banque te réclame tout, et les intérêts continuent de courir.", { dette: (p) => cap(Math.max(60000, net(p) * 3), 80000000), bonheur: -12, repute: -3, prudent: 4 }, true),
  ] });

reg({ id: "entrer_mafia", grp: "argent", l: "Rejoindre une organisation criminelle", ic: "🕴️", d: "Quelqu'un te propose de rejoindre la famille. L'argent coule vite, les amis sont fidèles, et le jour où la police frappe, on t'oublie longtemps dans une cellule.", tag: "mature",
  need: Object.assign({ noflag: ["mafia", "parrain"] }, adult, { ages: [18, 60] }), cool: 8, w: 5, j: true, fit: (p) => (C.hasFlag(p, "mafia") || C.hasFlag(p, "parrain") ? 0 : crooked(p) * (tier(p) <= 1 ? 1.5 : 1)),
  outs: [
    out(0.5, "On t'accueille avec un dîner silencieux. Tu es désormais dans la famille. Tu as de l'argent liquide, des obligations, et des amis qui ne posent pas de question.", { argent: 12000, honnete: -10, repute: -3, bonheur: 3, flag: "mafia", org: true }, true),
    out(0.3, "On te teste, puis on te laisse tranquille. Tu n'es pas retenu, mais tu gardes un petit billet.", { argent: 3000, honnete: -3 }),
    out(0.2, "Le dîner était piégé, la police était assise à la table d'à côté. Tu passes quelques années en prison.", { prison: 4, honnete: -6, repute: -10, bonheur: -8 }, true),
  ] });

reg({ id: "monter_en_grade", grp: "argent", l: "Grimper dans la famille", ic: "🪜", d: "Tu veux plus de territoire, plus de respect, plus de coups à jouer. L'échelle compte six grades, de recrue jusqu'à parrain. Chaque marche rapporte davantage, et la chute coûte plus cher.", tag: "mature", prio: 1,
  need: Object.assign({ flag: "mafia", fn: (p) => (p.org ? p.org.rank : 0) < 4 }, { noprison: true, nostudy: true, ages: [20, 80] }), cool: 2, w: 16, j: true, fit: (p) => (C.hasFlag(p, "mafia") && !C.hasFlag(p, "parrain") ? 2.2 : 0),
  outs: [
    out(0.58, "Tu as prouvé ta valeur. On te confie plus de territoire et davantage de monde sous tes ordres, et les enveloppes grossissent.", { rank: 1, argent: (p) => cap(Math.max(20000, 15000 * (1 + (p.org ? p.org.rank : 0)) ** 2), 900000), honnete: -3, repute: -2 }, true),
    out(0.3, "On te fait attendre. Tu restes à ton rang, mais les poches se remplissent un peu.", { argent: 15000, honnete: -2 }),
    out(0.12, "Un rival te dénonce. Perquisition, procès, verdict lourd.", { prison: 6, honnete: -4, repute: -12, bonheur: -10 }, true),
  ] });

reg({ id: "prendre_la_tete", grp: "argent", l: "Prendre la tête de la famille", ic: "👑", d: "Tu es le bras droit. Le vieux parrain vieillit et tout le monde le sait. Le coup est dangereux. Une fois en place, tu touches des millions par an.", tag: "mature", prio: 1,
  need: Object.assign({ flag: "mafia", fn: (p) => p.org && p.org.rank >= 4 }, { noprison: true, nostudy: true, ages: [25, 85] }), cool: 3, w: 16, j: true, fit: (p) => (C.hasFlag(p, "mafia") && !C.hasFlag(p, "parrain") ? 2.5 : 0),
  outs: [
    out(0.5, "Le vieux parrain s'efface, tu prends sa place. Désormais on baisse les yeux quand tu passes. Les gains se comptent en millions, et les années à prévoir en prison aussi.", { rank: 1, argent: (p) => cap(Math.max(500000, net(p) * 0.1), 30000000), honnete: -8, repute: -4, flag: "parrain", unflag: "mafia", pub: "🕴️ La rumeur dit que $nom est devenu le nouveau parrain." }, true),
    out(0.35, "La succession traîne. Tu restes dans l'ombre du patron, sans rien perdre.", { argent: 60000, honnete: -2 }),
    out(0.15, "Le coup de force échoue. Tes rivaux te livrent à la police.", { prison: 10, honnete: -4, repute: -15, bonheur: -12 }, true),
  ] });

require("../parcours").register(require("../lifekit"));

reg({ id: "benevolat_asso", grp: "social", l: "S'engager dans une association", ic: "🤲", d: "Quelques mois utiles auprès de gens qui en ont besoin. Gratuit, bon pour ta réputation et ton moral.",
  need: { ages: [15, 90], noprison: true, nostudy: false }, cool: 3, w: 6, fit: (p) => (p.stats.repute < 50 ? 2 : 1),
  outs: [
    out(0.75, "Ton engagement est remarqué. On parle de toi en bien dans le quartier.", { repute: 7, bonte: 3, bonheur: 4 }, true),
    out(0.25, "Une année discrète, mais agréable. Quelques nouveaux contacts.", { repute: 3, bonheur: 2 }),
  ] });

reg({ id: "reparer_image", grp: "social", l: "Redorer ton image", ic: "🪞", d: "Tu prends un conseiller en communication et tu fais profil bas. Coût 1 500 €. Utile quand ta réputation est basse.", cost: 1500,
  need: { ages: [18, 90], noprison: true, fn: (p) => p.stats.repute < 45 }, cool: 3, w: 12, prio: 1, fit: (p) => 2.5,
  outs: [
    out(0.65, "Les gens finissent par oublier tes erreurs. Ta réputation remonte nettement.", { repute: 13, bonheur: 3 }, true),
    out(0.35, "Le résultat est timide, mais la tendance est meilleure.", { repute: 6 }),
  ] });

reg({ id: "quitter_mafia", grp: "argent", l: "Tourner la page de la famille", ic: "🚪", d: "Tu dis que c'est fini. Certains te laissent partir, d'autres te le font payer.", tag: "mature", prio: 1,
  need: { noprison: true, nostudy: true, ages: [20, 90] }, cool: 3, w: 8, fit: (p) => ((C.hasFlag(p, "mafia") || C.hasFlag(p, "parrain")) && (p.mem.jailYears > 0 || p.age > 45) ? 1.6 : (C.hasFlag(p, "mafia") || C.hasFlag(p, "parrain")) ? 0.5 : 0),
  outs: [
    out(0.55, "On te laisse partir, avec un regard qui dit tout. Tu changes de ville et tu dors enfin.", { unflag: ["mafia", "parrain", "cartel_1", "cartel_2", "cartel_3"], org: false, honnete: 6, bonheur: 8, repute: 2 }, true),
    out(0.3, "On te laisse partir, mais pas sans une facture lourde.", { unflag: ["mafia", "parrain", "cartel_1", "cartel_2", "cartel_3"], org: false, argent: (p) => -Math.round(Math.max(0, net(p)) * 0.3), bonheur: 3 }),
    out(0.15, "Le départ tourne mal. On te fait comprendre que la porte reste fermée, avec ton portefeuille en prime.", { argent: (p) => -Math.round(Math.max(0, net(p)) * 0.25), bonheur: -8, repute: -3 }, true),
  ] });
}

// ---------- 91_empire ----------
{
// Deux voies vers des fortunes indécentes, l'une légale, l'autre pas. Chaque étape réussie ouvre la suivante,
// et à n'importe quel moment tout peut s'effondrer d'un coup.
const { reg, out, net } = require("../lifekit");
const C = require("../core");

const base = { nostudy: true, noprison: true, school: false, retired: false };
const pct = (f, cap) => (p) => Math.round(Math.min(cap, Math.max(0, net(p)) * f));
const lose = (f) => (p) => -Math.round(Math.max(0, net(p)) * f);
const has = (p, f) => C.hasFlag(p, f);
const ambitious = (p) => (p.traits.ambition >= 55 ? 1.6 : 0.8);

// ---------- la voie légale ----------
reg({ id: "empire_1", grp: "argent", l: "Bâtir un empire", ic: "🏗️", d: "Tu mets tout ce que tu as dans une entreprise qui vise le monde. Une fois sur trois, elle décolle. Si elle décolle, d'autres étapes s'ouvriront, de plus en plus grandes, et de plus en plus dangereuses.",
  need: Object.assign({ money: [25000, null], net: [40000, null], ages: [22, 62], noflag: ["empire_1", "empire_2", "empire_3", "empire_4", "empire_5"] }, base), cost: 20000, cool: 5, w: 2, j: true,
  fit: (p) => ambitious(p) * (p.stats.intel >= 55 ? 1.4 : 0.8),
  outs: [
    out(0.35, "Ton idée prend. Les clients arrivent, les investisseurs aussi. En deux ans, tu diriges une vraie scale-up avec des centaines de salariés.", { empire: { to: 1 }, repute: 8, bonheur: 8, ambition: 4, pub: "🚀 $nom lance une scale-up qui fait parler d'elle." }, true),
    out(0.4, "L'entreprise végète, ni succès ni faillite. Tu gardes la tête hors de l'eau et l'envie d'essayer autre chose.", { bonheur: -2, courage: 2 }),
    out(0.25, "Les ventes ne décollent jamais. Tu fermes au bout de dix-huit mois, avec des dettes et des leçons.", { argent: (p) => -Math.min(Math.max(0, p.cash), 15000), dette: 30000, bonheur: -8, prudent: 2 }, true),
  ] });

const LV = [
  null,
  null,
  { n: 2, from: 1, name: "Passer à l'échelle nationale", d: "Ta scale-up rachète ses concurrents et ouvre dans tous les grands pays voisins.", win: 0.42, flat: 0.38, ok: "Ton groupe écrase ses concurrents. Tu diriges un champion national, avec des milliers de salariés.", ko: "L'expansion est trop rapide, les comptes dérapent et un fonds vend ses parts. Ton groupe perd la moitié de sa valeur." },
  { n: 3, from: 2, name: "Rachats en série et introduction en bourse", d: "Tu enchaînes les rachats, puis tu entres en bourse. Les chiffres deviennent vertigineux, les ennemis aussi.", win: 0.38, flat: 0.42, ok: "Ton introduction en bourse est un triomphe. La valeur de ton groupe s'envole, et les journaux t'appellent par ton prénom.", ko: "Ton introduction en bourse déçoit et un rapport accuse ton groupe de maquiller ses comptes. L'action s'effondre." },
  { n: 4, from: 3, name: "Conquérir le marché mondial", d: "Tu vises le monde entier, avec des usines, des satellites et des gouvernements à convaincre.", win: 0.33, flat: 0.47, ok: "Tu deviens un acteur incontournable de ton secteur sur tous les continents. Les chefs d'État prennent ton appel.", ko: "Une enquête internationale, une amende record et des départs en cascade. Ton empire perd l'essentiel de sa valeur." },
  { n: 5, from: 4, name: "Devenir la première entreprise du monde", d: "Il n'y a plus de limite, sauf celle de ta chute. Chaque décision se compte en dizaines de milliards.", win: 0.28, flat: 0.5, ok: "Ton entreprise passe devant toutes les autres. Ta fortune dépasse celle de plusieurs pays.", ko: "Une faille que tu n'avais pas vue, un scandale mondial, et tout s'écroule en quelques semaines." },
];
LV.forEach((L) => {
  if (!L) return;
  reg({ id: "empire_" + L.n, grp: "argent", l: L.name, ic: "🏢", d: L.d + " Si ça rate, tu peux perdre l'essentiel d'un coup.",
    need: Object.assign({ flag: "empire_" + L.from, noflag: "empire_" + L.n, ages: [24, 85] }, base), cool: 3, w: 5, j: true, fit: (p) => (has(p, "empire_" + L.from) ? 2.2 : 0),
    outs: [
      out(L.win, L.ok, { empire: { to: L.n }, repute: 6, bonheur: 6, ambition: 2, pub: "🏆 $nom pousse son entreprise à un niveau jamais vu." }, true),
      out(L.flat, "L'étape se passe sans accroc majeur, mais rien ne change vraiment. Tu retentes plus tard.", { bonheur: -1 }),
      out(1 - L.win - L.flat, L.ko, { empire: { fall: 0.6, debt: 0 }, repute: -8, bonheur: -12, pub: "💥 L'empire de $nom vacille." }, true),
    ] });
});

// ---------- la voie illégale ----------
const CART = [
  null,
  { n: 1, name: "Étendre le territoire de la famille", d: "Un port, des camions, des élus qui ferment les yeux. Les gains explosent, les ennemis aussi.", win: 0.48, flat: 0.34, gain: 0.7, ok: "Tu prends le contrôle de tout un port. Les valises de billets arrivent par camions.", ko: "Un rival te trahit, les autorités saisissent un énorme chargement et tu passes de longues années en prison." },
  { n: 2, name: "Tisser un réseau international", d: "Des routes entre trois continents, des banques complaisantes et un nom qui fait trembler les enquêteurs.", win: 0.42, flat: 0.38, gain: 0.9, ok: "Ton réseau couvre trois continents. Tu pèses plus que bien des entreprises légales.", ko: "Une opération internationale démantèle ton réseau. Tu es arrêté, et on gèle tes comptes partout dans le monde." },
  { n: 3, name: "Devenir le roi de l'ombre", d: "Un cartel que personne n'ose défier, des États qui négocient avec toi, et un bunker pour dormir.", win: 0.36, flat: 0.4, gain: 1.1, ok: "Tu règnes sur un empire de l'ombre. Ta fortune est indécente, tes nuits sont courtes.", ko: "Un traître de ton cercle proche te livre. Tu tombes pour très longtemps, avec une fortune saisie en quelques heures." },
];
CART.forEach((L) => {
  if (!L) return;
  const crooked = (p) => (p.traits.honnete < 45 ? 1.8 : p.traits.honnete < 70 ? 1 : 0.4);
  reg({ id: "cartel_" + L.n, grp: "argent", tag: "mature", l: L.name, ic: "🕴️", d: L.d + " Chaque étape te rapporte énormément, et tout peut s'arrêter du jour au lendemain, avec des peines de prison très lourdes.",
    need: Object.assign({ flag: L.n === 1 ? "parrain" : ["parrain", "cartel_" + (L.n - 1)], noflag: "cartel_" + L.n, ages: [28, 85] }, base), cool: 3, w: 8, j: true, fit: (p) => (has(p, "parrain") ? 1.8 * crooked(p) : 0),
    outs: [
      out(L.win, L.ok, { argent: pct(L.gain, 1500000000), flag: "cartel_" + L.n, honnete: -6, repute: -3, bonheur: 4, pub: "🕴️ La rumeur dit que $nom dirige un réseau très puissant." }, true),
      out(L.flat, "Les affaires continuent, sans grand changement. Tu restes prudent.", { argent: pct(0.04, 80000000), honnete: -2 }),
      out(1 - L.win - L.flat, L.ko, { prison: 18 + L.n * 6, argent: lose(0.85), unflag: ["mafia", "parrain", "cartel_1", "cartel_2", "cartel_3"], repute: -30, bonheur: -15, pub: "🚔 Le réseau de $nom est démantelé, une peine historique est prononcée." }, true),
    ] });
});
}

// ---------- 93_passions ----------
{
// De quoi suivre une passion année après année dès l'enfance. Chaque domaine propose plusieurs façons de s'y investir.
const { reg, out } = require("../lifekit");

const young = { school: true, ages: [8, 17] };
const keen = (dom, f) => (p) => 0.8 + (p.interest && p.interest[dom] ? Math.min(p.interest[dom], 8) / 3 : 0) + (f ? f(p) : 0);

// ---- sport ----
reg({ id: "entrainement_extra", grp: "sport", dom: ["sport"], l: "T'entraîner en plus", ic: "🏃", d: "Des séances en plus après l'école. Tu progresses, tes devoirs un peu moins.", need: young, cool: 0, w: 6, fx: { sport: 6, sante: 1, courage: 1, notes: -2 }, fit: keen("sport", (p) => (p.stats.sport >= 50 ? 0.5 : 0)) });
reg({ id: "tournoi", grp: "sport", dom: ["sport"], l: "Disputer un tournoi", ic: "🥇", d: "Une compétition régionale, avec des vrais maillots et des gens qui crient depuis les gradins.", need: young, cool: 0, w: 6, fit: keen("sport"),
  outs: [out(0.3, "Tu gagnes le tournoi. On te porte en triomphe, et une coupe prend la place d'honneur sur la cheminée.", { sport: 5, repute: 4, bonheur: 7, courage: 2 }, true), out(0.5, "Tu finis en milieu de tableau, avec des progrès et quelques courbatures.", { sport: 4, bonheur: 2 }), out(0.2, "Tu te tords la cheville dès le premier match. Tu observes le reste depuis un banc.", { sport: -2, sante: -3, bonheur: -4 })] });
reg({ id: "stage_sportif", grp: "sport", dom: ["sport"], l: "Faire un stage sportif pendant les vacances", ic: "⛺", d: "Une semaine entière à t'entraîner avec des passionnés (300 €).", need: young, cost: 300, cool: 1, w: 4, fit: keen("sport"), fx: { sport: 7, sociable: 2, bonheur: 3 } });

// ---- arts ----
reg({ id: "atelier_dessin", grp: "arts", dom: ["arts"], l: "Suivre un atelier de dessin", ic: "🖌️", d: "Du fusain, de la peinture et des critiques gentilles.", need: young, cool: 0, w: 6, fx: { creatif: 5, bonheur: 3, notes: -1 }, fit: keen("arts", (p) => (p.traits.creatif >= 55 ? 0.5 : 0)) });
reg({ id: "expo_ecole", grp: "arts", dom: ["arts"], l: "Exposer tes œuvres à l'école", ic: "🖼️", d: "Tu accroches tes œuvres au mur du couloir. Tout le monde passe devant, et certains regardent.", need: young, cool: 1, w: 4, fit: keen("arts"),
  outs: [out(0.5, "On remarque ton travail, et une professeure te glisse que tu as du talent.", { creatif: 4, repute: 3, bonheur: 5 }, true), out(0.5, "Quelqu'un colle un chewing-gum sur ton chef-d'œuvre. Tu continues quand même.", { creatif: 2, courage: 2, bonheur: -1 })] });

// ---- musique ----
reg({ id: "cours_musique", grp: "arts", dom: ["music"], l: "Prendre des cours de musique", ic: "🎼", d: "Un instrument, un prof patient et des gammes à n'en plus finir (200 €).", need: young, cost: 200, cool: 0, w: 6, fx: { creatif: 4, intel: 1, bonheur: 2 }, fit: keen("music", (p) => (p.traits.creatif >= 55 ? 0.5 : 0)) });
reg({ id: "fanfare", grp: "arts", dom: ["music"], l: "Rejoindre la fanfare de la ville", ic: "🎺", d: "Défilés, kermesses et sourires crispés sous la pluie.", need: young, cool: 0, w: 5, fit: keen("music"), fx: { creatif: 3, sociable: 3, bonheur: 4 } });
reg({ id: "concert_ecole", grp: "arts", dom: ["music"], l: "Jouer au concert de l'école", ic: "🎤", d: "Tu montes sur scène devant tous les parents.", need: young, cool: 1, w: 4, fit: keen("music"),
  outs: [out(0.55, "Tu joues sans une fausse note et la salle applaudit longtemps.", { creatif: 4, repute: 3, bonheur: 6, courage: 2 }, true), out(0.45, "Ta corde casse au milieu du morceau. Tu finis en chantant, ce qui est pire.", { courage: 3, bonheur: -2 })] });

// ---- cinéma et vidéo ----
reg({ id: "video_amis", grp: "arts", dom: ["screen"], l: "Filmer des vidéos avec tes amis", ic: "📱", d: "Des scénarios improvisés, des cascades douteuses et des montages à la va-vite.", need: young, cool: 0, w: 6, fx: { creatif: 4, sociable: 2, bonheur: 4 }, fit: keen("screen", (p) => (p.traits.creatif >= 55 ? 0.5 : 0)) });
reg({ id: "montage_video", grp: "arts", dom: ["screen"], l: "Apprendre le montage vidéo", ic: "🎞️", d: "Des logiciels, des tutoriels et des nuits blanches devant l'écran.", need: young, cool: 0, w: 5, fx: { creatif: 4, intel: 2, notes: -1 }, fit: keen("screen") });

// ---- esprit ----
reg({ id: "club_sciences", grp: "ecole", dom: ["intel"], l: "Rejoindre le club de sciences", ic: "🔬", d: "Des expériences, des fumées colorées et un prof dont les cheveux se dressent.", need: young, cool: 0, w: 5, fx: { intel: 4, notes: 3, creatif: 1 }, fit: keen("intel", (p) => (p.stats.intel >= 55 ? 0.5 : 0)) });
reg({ id: "olympiades", grp: "ecole", dom: ["intel"], l: "Participer aux olympiades", ic: "🧮", d: "Un concours où l'on résout des problèmes que les adultes évitent.", need: { school: true, ages: [11, 17] }, cool: 1, w: 4, fit: keen("intel"),
  outs: [out(0.35, "Tu finis dans les premiers du département. Ton nom est lu à voix haute dans la cour.", { intel: 5, notes: 4, repute: 4, bonheur: 5 }, true), out(0.65, "Tu ne gagnes rien, mais tu rentres avec deux nouvelles idées et un stylo offert.", { intel: 3, notes: 1 })] });
}
}

// ---------- 92_parcours ----------
{
// Des parcours en boule de neige. Une passion suivie année après année ouvre des occasions, qui en ouvrent d'autres,
// et à chaque marche un accident peut tout casser. Sport de haut niveau, cinéma, musique.
const { reg, out } = require("../lifekit");
const IN = require("../interests");
const C = require("../core");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const flagOf = (lad, n) => "par_" + lad + "_" + n;

// Chaque marche a une chance de réussite qui dépend de la qualité du joueur, de son intérêt et du chemin déjà parcouru.
function chance(base, stat, dom) {
  return (p) => {
    const sv = stat in p.stats ? p.stats[stat] : p.traits[stat];
    return clamp(base + (sv - 55) / 320 + Math.min(10, IN.val(p, dom)) / 130, 0.06, 0.85);
  };
}

// les métiers pour lesquels chaque parcours a du sens
const TRACKS_OF = {
  sport: ["sportpro", "foot", "tennis", "rugby", "cyclisme", "boxe", "f1", "ski", "natation", "coach", "golf_pro", "testeur_toboggans", "explorateur", "esport", "danse"],
  cine: ["cinema", "humour", "mannequin", "arts", "media", "createur", "photo", "cabaret", "medium_tele", "cirque", "voyante", "presse"],
  music: ["chanteur", "dj", "arts", "danse", "cabaret", "createur", "media"],
};

function ladder(L) {
  L.steps.forEach((S, i) => {
    const n = i + 1;
    const win = chance(S.base, L.stat, L.dom);
    const failShare = S.fail;
    const need = Object.assign({ noprison: true }, S.need || {});
    if (n > 1) { need.flag = flagOf(L.id, n - 1); }
    need.noflag = flagOf(L.id, n);
    const fx = (S.fx || {});
    reg({ id: "par_" + L.id + "_" + n, grp: "parcours", dom: [L.dom], l: S.l, ic: S.ic, d: S.d, need, cool: S.cool === undefined ? (n >= 4 ? 3 : n === 3 ? 2 : 1) : S.cool, w: S.w || 12, prio: 0, j: true, tag: S.tag,
      fit: (p) => {
        if (IN.val(p, L.dom) < (S.minInterest || 0)) return 0;
        // les marches professionnelles ne se proposent pas à quelqu'un dont le métier n'a rien à voir avec le parcours
        if (n >= 3 && p.job && p.job.track !== "libre" && !TRACKS_OF[L.id].includes(p.job.track)) return 0;
        if (((p.parTry || {})["par_" + L.id + "_" + n] || 0) >= (n <= 1 ? 4 : n === 2 ? 3 : n === 3 ? 3 : 2)) return 0;
        if (S.minStat && (S.minStat[0] in p.stats ? p.stats[S.minStat[0]] : p.traits[S.minStat[0]]) < S.minStat[1]) return 0;
        // plus on s'est investi, plus l'occasion se présente
        return 0.8 + Math.min(IN.val(p, L.dom), 12) / 4;
      },
      outs: [
        out((p) => win(p), S.ok, Object.assign({ flag: flagOf(L.id, n) }, fx, S.pub ? { pub: S.pub } : {}), true),
        out((p) => Math.max(0.02, 1 - win(p) - failShare), S.flat, S.flatFx || { bonheur: -1 }),
        out(failShare, S.ko, Object.assign({}, L.fail.fx, S.koFx || {}, { unflag: S.dropTo ? resetFrom(L.id, S.dropTo, L.steps.length) : [] }), true),
      ] });
  });
}

const resetFrom = (id, n, total) => { const a = []; for (let k = n; k <= total; k++) a.push(flagOf(id, k)); return a; };

ladder({ id: "sport", dom: "sport", stat: "sport", fail: { fx: {} },
  steps: [
    { l: "Entrer en section sport-études", ic: "🏟️", d: "Tu aménages tes études autour de ton sport. Entraînements tous les jours, cours le reste du temps. Si tu t'accroches, des portes s'ouvrent.",
      need: { school: true, ages: [11, 17] }, minInterest: 2.5, minStat: ["sport", 45], base: 0.5, fail: 0.05,
      ok: "On t'accepte en sport-études. Tes journées tournent autour des entraînements, ton corps change, et ton niveau grimpe très vite.", fx: { sport: 7, sante: 2, courage: 3, notes: -3, repute: 2 },
      flat: "Le dossier est refusé cette année, faute de places. Tu t'entraînes encore plus fort pour l'an prochain.", flatFx: { sport: 3, courage: 1 },
      ko: "Tu te blesses à l'entraînement avant même le concours. Tu rates l'année.", koFx: { sport: -6, sante: -4, bonheur: -6 } },
    { l: "Être repéré par un centre de formation", ic: "🔭", d: "Un recruteur vient te voir jouer. Si tu brilles ce jour-là, ton nom circule dans le milieu.",
      need: { ages: [13, 24] }, minInterest: 4, minStat: ["sport", 55], base: 0.42, fail: 0.12,
      ok: "Un recruteur te repère et te fait intégrer un centre de formation. Tu quittes la maison pour vivre pour ton sport.", fx: { sport: 6, repute: 6, courage: 3, bonheur: 5, argent: 2000 }, pub: "🏅 $nom est repéré(e) par un centre de formation.",
      flat: "Le recruteur note ton nom mais ne dit rien. Tu restes sur la liste d'attente.", flatFx: { sport: 3, bonheur: -1 },
      ko: "Tu te blesses au genou le jour du match devant le recruteur. La saison est perdue, ton élan aussi.", koFx: { sport: -14, sante: -10, bonheur: -12, repute: -2 }, dropTo: 0 },
    { l: "Signer un contrat professionnel", ic: "✍️", d: "Un club te propose un vrai contrat. Fini l'amateurisme, tu es payé pour ton sport, et sous surveillance à chaque match.",
      need: { ages: [16, 34], nostudy: true, retired: false }, minInterest: 5, minStat: ["sport", 58], base: 0.28, fail: 0.2,
      ok: "Tu signes ton premier contrat professionnel. Les maillots à ton nom se vendent dans la boutique du club.", fx: { job: { track: "sportpro", level: 1 }, repute: 8, bonheur: 8, argent: 8000, courage: 2 }, pub: "✍️ $nom signe un contrat professionnel.",
      flat: "Le club te garde en réserve cette année. Tu joues peu, mais tu progresses.", flatFx: { sport: 2 },
      ko: "Une rupture des ligaments croisés te met sur la touche pour deux saisons. Le club ne te prolonge pas.", koFx: { fire: true, sport: -20, sante: -14, bonheur: -15, repute: -4 }, dropTo: 2 },
    { l: "Devenir la vedette de ton sport", ic: "🏆", d: "Une saison où tout se joue. Si tu y arrives, tu deviens un nom connu de tout le pays, avec les sponsors qui vont avec.",
      need: { ages: [18, 36], nostudy: true, retired: false }, minInterest: 6, minStat: ["sport", 62], base: 0.15, fail: 0.28,
      ok: "Tu réalises la saison de ta vie. Titre, médias, sponsors et affiches géantes, ton nom est connu de tout le pays.", fx: { job: { track: "sportpro", level: 3 }, repute: 16, charme: 5, bonheur: 10, argent: 250000 }, pub: "🏆 $nom devient la vedette de son sport.",
      flat: "Une belle saison, sans exploit. Tu restes un joueur respecté.", flatFx: { repute: 2, argent: 6000 },
      ko: "Une blessure grave en pleine saison brise ta carrière. On parle de toi aux informations, mais pour de mauvaises raisons.", koFx: { fire: true, sport: -28, sante: -18, bonheur: -22, repute: -3 }, dropTo: 3 },
  ] });

ladder({ id: "cine", dom: "screen", stat: "creatif", fail: { fx: {} },
  steps: [
    { l: "Tourner des courts métrages dans ton garage", ic: "🎬", d: "Un téléphone, des amis, des idées. Tu écris et tu tournes tes propres histoires.",
      need: { ages: [11, 70] }, minInterest: 1.5, base: 0.55, fail: 0.05, w: 10,
      ok: "Ton court métrage fait rire ou pleurer tous ceux qui le voient. Tes amis le partagent, et quelques inconnus aussi.", fx: { creatif: 6, charme: 2, bonheur: 6, repute: 2 },
      flat: "Personne ne regarde ton film, sauf ta famille. Tu apprends quand même énormément.", flatFx: { creatif: 3 },
      ko: "Le film part en vrille, ton matériel casse et ton budget s'envole.", koFx: { argent: -300, bonheur: -3 } },
    { l: "Présenter ton film à un petit festival", ic: "🎞️", d: "Une salle, un jury et du public. Une première occasion pour que quelqu'un d'influent te voie.",
      need: { ages: [13, 75] }, minInterest: 3, base: 0.42, fail: 0.15,
      ok: "Ton film obtient un prix du public. Une critique locale parle de toi, et plusieurs personnes te laissent leur carte.", fx: { repute: 7, creatif: 4, charme: 3, bonheur: 8, argent: 800 }, pub: "🎞️ Le court métrage de $nom marque un petit festival.",
      flat: "Ton film passe, sans éclat. Tu rencontres quand même quelques passionnés.", flatFx: { sociable: 2, creatif: 2 },
      ko: "La projection est un fiasco. Le son lâche, la salle rit au mauvais moment, et ton nom est associé à l'incident.", koFx: { repute: -4, bonheur: -8 }, dropTo: 0 },
    { l: "Un producteur te remarque", ic: "🤝", d: "Quelqu'un du métier a vu ton film et te propose un rendez-vous. Il faut convaincre.",
      need: { ages: [16, 75], nostudy: true }, minInterest: 4, base: 0.28, fail: 0.2,
      ok: "Le producteur te confie un petit rôle dans un projet professionnel. Tu passes de ton garage aux vrais plateaux.", fx: { job: { track: "cinema", level: 0 }, repute: 8, bonheur: 8, argent: 3000, charme: 3 }, pub: "🤝 $nom décroche un premier rôle professionnel.",
      flat: "Le producteur te promet de te rappeler. Tu attends longtemps.", flatFx: { bonheur: -2 },
      ko: "Le producteur disparaît avec ton scénario, que tu retrouves dans un film sans que ton nom y figure.", koFx: { repute: -3, bonheur: -9, honnete: -1 }, dropTo: 2 },
    { l: "Décrocher un rôle principal", ic: "🌟", d: "Un casting où des centaines de personnes se battent pour le même rôle. Une seule gagne.",
      need: { ages: [18, 78], nostudy: true }, minInterest: 5, base: 0.15, fail: 0.28,
      ok: "On te choisit pour le rôle principal. Le film sort, il marche, et les magazines t'envoient des photographes.", fx: { job: { track: "cinema", level: 3 }, repute: 14, charme: 6, bonheur: 10, argent: 150000 }, pub: "🌟 $nom devient une tête d'affiche.",
      flat: "On te donne un bon second rôle, qui t'apporte un peu de notoriété.", flatFx: { repute: 3, argent: 12000 },
      ko: "Le tournage tourne au scandale, le film est retiré de l'affiche et ton nom est cité partout pour de mauvaises raisons.", koFx: { fire: true, repute: -15, bonheur: -15, argent: -20000 }, dropTo: 3 },
    { l: "Devenir une star mondiale", ic: "💫", d: "Les plus grandes productions du monde te contactent. Tu changes de statut, et tu te fais des ennemis.",
      need: { ages: [20, 80], nostudy: true }, minInterest: 6, base: 0.09, fail: 0.34,
      ok: "Ton film bat des records mondiaux. Tu deviens une star, dont le nom attire les foules et dont les cachets donnent le vertige.", fx: { job: { track: "cinema", level: 4 }, repute: 20, charme: 8, bonheur: 10, argent: 3000000 }, pub: "💫 $nom devient une star mondiale du cinéma.",
      flat: "Tu enchaînes les rôles, sans percée mondiale. Ta carrière reste solide.", flatFx: { repute: 2, argent: 40000 },
      ko: "Une affaire privée sort dans la presse. Les studios coupent les ponts, et tu disparais des écrans pendant des années.", koFx: { fire: true, repute: -22, bonheur: -20, argent: -150000 }, dropTo: 4 },
  ] });

ladder({ id: "music", dom: "music", stat: "creatif", fail: { fx: {} },
  steps: [
    { l: "Monter un groupe dans ton garage", ic: "🎸", d: "Des amis, des instruments et un voisin très patient. C'est le début d'une aventure qui peut mener loin.",
      need: { ages: [11, 70] }, minInterest: 1.5, base: 0.6, fail: 0.04, w: 10,
      ok: "Ton groupe trouve un son et quelques chansons à vous. Vos répétitions attirent déjà un petit public dans la rue.", fx: { creatif: 6, sociable: 3, bonheur: 7 },
      flat: "Vous avez beaucoup de bruit et peu de chansons. Les voisins demandent un autre créneau.", flatFx: { creatif: 3 },
      ko: "Le groupe se sépare en pleine répétition pour une histoire de couleur de pochette.", koFx: { bonheur: -5, sociable: -1 } },
    { l: "Jouer vos premiers concerts", ic: "🎤", d: "Un bar, une scène ouverte, une fête de quartier. Il faut tenir devant du vrai public.",
      need: { ages: [13, 75] }, minInterest: 3, base: 0.45, fail: 0.12,
      ok: "Votre premier concert fait salle comble. Tout le monde chante vos refrains, et des inconnus vous demandent vos disques.", fx: { repute: 6, charme: 3, creatif: 4, bonheur: 8, argent: 600 }, pub: "🎤 Le groupe de $nom électrise une petite salle.",
      flat: "Le public est tiède. Vous jouez, vous apprenez.", flatFx: { creatif: 2, courage: 2 },
      ko: "Une panne de courant et un micro qui crache. Vous finissez a cappella devant dix personnes.", koFx: { repute: -3, bonheur: -6 }, dropTo: 0 },
    { l: "Signer chez un label", ic: "💿", d: "Un petit label te propose un contrat. Studio, clips, distribution, mais en échange de ton temps et de tes droits.",
      need: { ages: [16, 75], nostudy: true }, minInterest: 4, base: 0.28, fail: 0.2,
      ok: "Le label sort ton premier disque. Les radios locales le passent, et tu vis enfin de ta musique.", fx: { job: { track: "chanteur", level: 1 }, repute: 8, bonheur: 9, argent: 4000, charme: 3 }, pub: "💿 $nom signe chez un label.",
      flat: "Le label temporise, la maquette dort dans un tiroir.", flatFx: { bonheur: -2 },
      ko: "Le contrat cache des clauses terribles. Tu perds tes droits et une grande partie de tes premiers revenus.", koFx: { argent: -2000, repute: -3, bonheur: -9 }, dropTo: 2 },
    { l: "Sortir un tube", ic: "🎶", d: "Une chanson, un clip, un coup de chance. Si ça prend, tu passes en boucle partout.",
      need: { ages: [18, 78], nostudy: true }, minInterest: 5, base: 0.15, fail: 0.28,
      ok: "Ta chanson devient le tube de l'été. On la fredonne dans les supermarchés, les stades et les mariages.", fx: { job: { track: "chanteur", level: 3 }, repute: 15, charme: 6, bonheur: 10, argent: 120000 }, pub: "🎶 $nom sort le tube de l'été.",
      flat: "La chanson passe bien, sans devenir un phénomène.", flatFx: { repute: 3, argent: 9000 },
      ko: "Une polémique éclate autour de ta chanson, accusée d'être copiée. Les radios la retirent.", koFx: { fire: true, repute: -12, bonheur: -13, argent: -15000 }, dropTo: 3 },
    { l: "Remplir les stades du monde entier", ic: "🌍", d: "Une tournée mondiale, des millions de fans, un entourage énorme. La gloire coûte cher à tenir.",
      need: { ages: [20, 80], nostudy: true }, minInterest: 6, base: 0.09, fail: 0.34,
      ok: "Ta tournée mondiale affiche complet partout. Tu deviens une superstar, avec les cachets qui vont avec.", fx: { job: { track: "chanteur", level: 4 }, repute: 20, charme: 8, bonheur: 10, argent: 2500000 }, pub: "🌍 $nom remplit des stades sur tous les continents.",
      flat: "La tournée remplit les salles, sans fièvre mondiale.", flatFx: { repute: 2, argent: 50000 },
      ko: "Une extinction de voix, un procès, une rupture avec ton producteur. La tournée est annulée, et ton image avec.", koFx: { fire: true, repute: -18, bonheur: -18, argent: -250000 }, dropTo: 4 },
  ] });
}
