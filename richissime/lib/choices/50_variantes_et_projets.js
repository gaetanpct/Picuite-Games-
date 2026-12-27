// Variantes pour les actions qui n'avaient presque aucun effet, et projets réservés aux grandes fortunes.
// Tous les textes évitent les deux-points.
const { reg, byId, out, net } = require("../lifekit");
const C = require("../core");

// ---- ajoute des issues à des actions existantes, sans toucher à leurs effets de base
const more = (id, outs) => { const c = byId[id]; if (c && !c.outs) c.outs = outs; };
more("ecole_zen", [out(0.5, "Une année sans histoire, mais ton prof principal te félicite pour ta régularité.", { notes: 1, repute: 1 }), out(0.25, "Tu te découvres une passion pour une matière que tu avais ignorée.", { intel: 1, bonheur: 1 }), out(0.25, "Rien de marquant, mais un camarade devient un vrai ami.", { sociable: 1 })]);
more("chahut", [out(0.4, "Ton numéro de la fin d'année est devenu une légende de la cour.", { repute: 1, bonheur: 2 }), out(0.35, "Le proviseur te convoque. Tu t'en tires avec une heure de colle.", { notes: -1 }), out(0.25, "Un camarade timide ose enfin te parler grâce à toi.", { bonte: 1, sociable: 1 })]);
more("copains", [out(0.5, "Votre bande organise une fête mémorable. Tu en parleras longtemps.", { bonheur: 2, repute: 1 }), out(0.3, "Une dispute éclate, vous vous réconciliez vite.", { sociable: 1, rel: { ami: 3 } }), out(0.2, "Un nouveau venu rejoint la bande et change les habitudes.", { sociable: 2 })]);
more("lecture", [out(0.4, "Un roman te marque profondément. Tu le conseilles à tout le monde.", { creatif: 1, bonheur: 2 }), out(0.4, "Tu découvres un auteur que tu liras toute ta vie.", { intel: 1 }), out(0.2, "La bibliothécaire te confie le rayon des nouveautés.", { repute: 1 })]);
more("equilibre", [out(0.4, "Une année sereine, tu dors bien et tu manges mieux.", { sante: 1, bonheur: 1 }), out(0.3, "Un ami te propose une petite virée improvisée. Tu dis oui.", { bonheur: 2 }), out(0.3, "Tu retrouves du temps pour une vieille passion.", { creatif: 1 })]);
more("benevolat", [out(0.5, "Une association te remercie publiquement. On te propose de la présider un jour.", { repute: 2, bonheur: 1 }), out(0.3, "Tu rencontres quelqu'un de formidable pendant une collecte.", { sociable: 1, bonte: 1 }), out(0.2, "Une journée épuisante, mais tu es fier de toi.", { sante: -1, bonheur: 2 })]);
more("jardin", [out(0.4, "Tes tomates remportent le concours du village.", { repute: 1, bonheur: 2 }), out(0.4, "Un voisin te donne des graines rares. Ton jardin explose de couleurs.", { bonheur: 2 }), out(0.2, "La gelée tardive massacre tes semis. Tu recommences, têtu.", { bonheur: -1 })]);
more("petits", [out(0.5, "Tes petits-enfants dessinent ton portrait. Il est exposé sur le frigo.", { bonheur: 2 }), out(0.3, "Ils te font réviser leur jeu vidéo préféré. Tu perds, mais avec panache.", { creatif: 1, bonheur: 1 }), out(0.2, "Ils te cassent un vase ancien. Tu leur pardonnes sans hésiter.", { argent: -150, bonheur: 1 })]);
more("fanfare", [out(0.5, "Le défilé du quatorze juillet se passe sans fausse note, ou presque.", { bonheur: 2, repute: 1 }), out(0.3, "Une averse noie la kermesse, mais la fanfare joue jusqu'au bout.", { bonheur: 1 }), out(0.2, "On t'offre le solo de trompette. Tu tiens bon.", { creatif: 1, charme: 1 })]);
more("video_amis", [out(0.4, "Une vidéo fait rire toute la classe, puis tout le quartier.", { repute: 1, bonheur: 2 }), out(0.4, "La cascade à vélo finit dans une haie. Tout le monde va bien.", { sante: -1, bonheur: 2 }), out(0.2, "Quelqu'un partage ta vidéo, tu gagnes vingt abonnés.", { creatif: 1 })]);
more("montage_video", [out(0.5, "Ton premier montage est propre. Tu es étonné du résultat.", { creatif: 1, bonheur: 2 }), out(0.3, "Un tutoriel miraculeux t'apprend l'astuce qui manquait.", { intel: 1 }), out(0.2, "Le logiciel plante et tu perds trois heures de travail.", { bonheur: -1 })]);
more("club_sport", [out(0.4, "Ton équipe gagne un petit tournoi local.", { sport: 1, bonheur: 2, repute: 1 }), out(0.4, "Une saison honorable, tu progresses doucement.", { sport: 1 }), out(0.2, "Une petite blessure te met sur la touche quelques semaines.", { sante: -1 })]);
more("arts", [out(0.4, "Un voisin te commande un portrait de famille.", { argent: 120, creatif: 1 }), out(0.4, "Ton projet de l'année plaît aux professeurs.", { creatif: 1, bonheur: 1 }), out(0.2, "Tu perds confiance une semaine, puis tu repars.", { bonheur: -1 })]);
more("vie_etudiante", [out(0.4, "Une soirée d'intégration devient une aventure.", { bonheur: 3, sociable: 1 }), out(0.4, "Tu t'engages dans une association étudiante.", { repute: 1, sociable: 1 }), out(0.2, "Tu rates un partiel, mais gagnes une belle bande d'amis.", { notes: -1, sociable: 2 })]);

// ---- projets de grandes fortunes. Les portes s'ouvrent selon une graine propre à chaque joueur, pas selon un seuil fixe.
// Chaque joueur a son propre seuil de richesse et sa propre fenêtre d'invitation, ce qui évite la répétition.
const seed = (p) => (p.persona ? p.persona.seed : (p.seat + 1) * 7919 + (p.name ? p.name.length * 131 : 0));
const gate = (p, floor) => net(p) >= floor * (1 + (seed(p) % 9) / 3);
const window_ = (p, mod, keep) => ((p.age * 31 + seed(p)) % mod) < keep;
const pct = (p, k) => Math.round(Math.max(0, net(p)) * k);

reg({ id: "mega_projet", grp: "argent", l: "Lancer ton mégaprojet", ic: "🏗️", d: (p) => "Un projet hors norme, stade, hôpital, tour ou île privée. Il peut coûter jusqu'à " + C.fmt(pct(p, 0.2)) + " et il entre dans les livres d'histoire, ou dans ceux de la faillite.",
  need: { ages: [30, 95], nostudy: true, noprison: true }, cool: 12, w: 4, prio: 0,
  fit: (p) => (gate(p, 4000000) && window_(p, 5, 3) ? 1 : 0),
  cost: (p) => pct(p, 0.2),
  outs: [
    out(0.38, "Le mégaprojet ouvre ses portes devant la foule et les caméras. Tout le monde parle de toi.", { argent: (p) => pct(p, 0.1), repute: 12, bonheur: 10 }, true),
    out(0.32, "Le chantier dérape, mais il finit par ouvrir. Tu récupères une partie de ta mise.", { argent: (p) => pct(p, 0.03), repute: 4, bonheur: 2 }),
    out(0.18, "Les retards s'accumulent et les riverains s'opposent. Le projet est abandonné à moitié.", { repute: -4, bonheur: -5 }),
    out(0.12, "Scandale de financement et enquête. Les banques ferment le robinet.", { argent: (p) => -pct(p, 0.05), repute: -12, bonheur: -9 }),
  ] });
reg({ id: "mega_crypto", grp: "argent", l: "Lancer ta propre cryptomonnaie", ic: "🪙", d: "Un jeton à ton nom, un site brillant et une communauté qui espère. Tu peux gagner énormément, ou tout perdre en une nuit.",
  need: { ages: [18, 80], nostudy: true, noprison: true }, cool: 8, w: 4,
  fit: (p) => (gate(p, 900000) && window_(p, 4, 2) ? 1 : 0),
  cost: (p) => Math.max(5000, pct(p, 0.05)),
  outs: [
    out(0.07, "Ton jeton explose. Les gens se l'arrachent, les journalistes te comparent à un génie.", { argent: (p) => pct(p, 0.9), repute: 8, bonheur: 10 }, true),
    out(0.28, "Le jeton se vend honorablement. Tu fais un joli bénéfice.", { argent: (p) => pct(p, 0.07), bonheur: 3 }),
    out(0.4, "La communauté s'essouffle et le cours s'effondre doucement.", { bonheur: -3 }),
    out(0.25, "Le jeton plonge en une nuit et les investisseurs hurlent. Ta réputation en prend un coup.", { argent: (p) => -pct(p, 0.03), repute: -9, bonheur: -6 }),
  ] });

// ---- sommets de l'Âme de baron. Ils s'ouvrent après le troisième cartel, et seulement pour ce don.
const baron = (p) => (p.gift === "baron" ? 1 : 0);
const top = { ages: [30, 95], flag: "cartel_3", noprison: true, nostudy: true };
reg({ id: "baron_empire", grp: "louche", l: "Bâtir un empire mondial", ic: "🌍", d: "Des ports, des banques et des politiques dans ta poche. Le plus grand empire du milieu.", need: top, cool: 10, w: 5, fit: baron, cost: (p) => Math.round(Math.max(0, net(p)) * 0.1),
  outs: [out(0.45, "Ton empire s'étend sur trois continents. Les journaux parlent d'un fantôme que personne n'a vu.", { argent: (p) => Math.round(Math.max(0, net(p)) * 0.3), repute: -6, bonheur: 6 }, true), out(0.35, "L'expansion coûte cher et se heurte à des rivaux. Tu tiens.", { argent: (p) => Math.round(Math.max(0, net(p)) * 0.04), bonheur: 1 }), out(0.2, "Une coalition de polices internationales te met sous pression.", { argent: (p) => -Math.round(Math.max(0, net(p)) * 0.12), repute: -10, bonheur: -6 })] });
reg({ id: "baron_prison_luxe", grp: "louche", l: "Négocier une prison de luxe", ic: "🏝️", d: "Si la justice te rattrape un jour, mieux vaut préparer une cellule avec vue sur la mer.", need: top, cool: 15, w: 3, fit: baron, cost: (p) => Math.round(Math.max(0, net(p)) * 0.03),
  outs: [out(0.6, "Les arrangements sont signés. En cas de chute, tu purgeras ta peine dans une résidence surveillée.", { flag: "prison_luxe", prudent: 2, bonheur: 3 }), out(0.4, "Un greffier honnête ébruite l'arrangement. Il faut tout recommencer.", { repute: -6, bonheur: -3 })] });
reg({ id: "baron_dette_pays", grp: "louche", l: "Racheter la dette d'un petit pays", ic: "🏛️", d: "Un pays au bord de la faillite, des ministres compréhensifs et une dette à racheter avec ton argent sale.", need: Object.assign({}, top, { ages: [40, 95] }), cool: 25, w: 2, fit: (p) => (baron(p) && net(p) > 20000000 ? 1 : 0), cost: (p) => Math.round(Math.max(0, net(p)) * 0.2),
  outs: [out(0.5, "Le pays te remercie par une plaque d'immatriculation en or et un passeport diplomatique.", { argent: (p) => Math.round(Math.max(0, net(p)) * 0.4), repute: -3, bonheur: 8 }, true), out(0.5, "Le gouvernement tombe, la dette est annulée. Tu perds une fortune.", { argent: (p) => -Math.round(Math.max(0, net(p)) * 0.1), bonheur: -8 })] });
reg({ id: "baron_police_ville", grp: "louche", l: "Tenir la police d'une ville", ic: "🚓", d: "Un commissaire, trois juges, un maire. La ville dort tranquille, pour toi.", need: top, cool: 12, w: 4, fit: baron, cost: (p) => Math.round(Math.max(0, net(p)) * 0.02),
  outs: [out(0.65, "La ville ne te dérange plus. Les arrestations disparaissent pendant des années.", { flag: "ville_achetee", bonheur: 3, repute: -2 }), out(0.35, "Un journaliste têtu publie un dossier. Il faut calmer l'affaire à grands frais.", { argent: (p) => -Math.round(Math.max(0, net(p)) * 0.03), repute: -8, bonheur: -3 })] });
reg({ id: "baron_barils", grp: "louche", l: "Enterrer des barils de billets", ic: "🛢️", d: "Du liquide à l'abri dans des barils, au fond de ta propriété. L'humidité grignote deux pour cent par an.", need: top, cool: 6, w: 4, fit: baron,
  outs: [out(1, "Tu enterres le liquide. Il perd un peu de valeur chaque année, mais personne ne le trouvera.", { argent: (p) => -Math.round((p.dirty || 0) * 0.02), bonheur: 2 })] });

// ---- petites nouvelles liées aux nouveaux systèmes
const { flash } = require("../kit");
const J = (need) => ({ need });
flash("Ton gérant t'envoie un bilan trimestriel en trois pages. Tu comprends à peu près la moitié, mais les chiffres ont l'air contents.", { bonheur: 1 }, J({ ages: [22, 95], money: [50000, null] }));
flash("Un client de ton commerce te laisse un avis cinq étoiles et un gâteau fait maison.", { bonheur: 2, repute: 1 }, J({ ages: [20, 95], money: [30000, null] }));
flash("Une vieille connaissance te propose de racheter une boulangerie. Tu lui réponds que tu y réfléchis, comme tout le monde.", { bonheur: 1 }, J({ ages: [25, 70], money: [60000, null] }));
flash("Un expert estime ta collection plus haut que prévu. Tu fais encadrer le certificat.", { bonheur: 2 }, J({ ages: [25, 95], money: [100000, null] }));
flash("Un cousin éloigné découvre que tu possèdes des vignes. Il arrive le week-end avec une glacière et beaucoup d'espoir.", { bonheur: 1, argent: -80 }, J({ ages: [30, 95], money: [300000, null] }));
flash("Tu te surprends à lire les pages économie du journal avant les pages sport. Tu vieillis, ou tu t'enrichis.", { intel: 1 }, J({ ages: [25, 95], money: [100000, null] }));
flash("Un banquier t'invite à déjeuner et commande le plus petit plat de la carte. Tu devines qu'il veut quelque chose.", { prudent: 1 }, J({ ages: [28, 95], money: [200000, null] }));
flash("Ton comptable te regarde avec le sourire fatigué de ceux qui ont tout vu. Tu décides de payer ses honoraires sans discuter.", { repute: 1 }, J({ ages: [28, 95], money: [100000, null] }));
flash("Un ami te demande conseil pour placer ses économies. Tu lui réponds avec un air grave qui ne rassure personne.", { repute: 1 }, J({ ages: [25, 95], money: [30000, null] }));
flash("Une année sans dette. Tu te sens plus léger, tu dors mieux et tu te surprends à chanter sous la douche.", { bonheur: 3, sante: 1 }, J({ ages: [22, 95], money: [20000, null] }));
flash("Un ancien camarade te reconnaît dans la rue et te lance, tu as réussi, non ? Tu dis oui sans trop savoir à quoi.", { bonheur: 1 }, J({ ages: [28, 95] }));
flash("Tu notes tes résolutions de l'année sur un carnet neuf. À la page trois, tu les as déjà oubliées.", { prudent: -1, bonheur: 1 }, J({ ages: [16, 95] }));
