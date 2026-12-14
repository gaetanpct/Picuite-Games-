// Variantes pour les actions qui n'avaient presque aucun effet, et projets réservés aux grandes fortunes.
// Tous les textes évitent les deux-points.
const { reg, byId, out, net } = require("../lifekit");
const C = require("../core");

// ---- ajoute des issues à des actions existantes, sans toucher à leurs effets de base
const more = (id, outs) => { const c = byId[id]; if (c && !c.outs) c.outs = outs; };
more("ecole_zen", [out(0.5, "Une année sans histoire, mais ton prof principal te félicite pour ta régularité.", { notes: 1, repute: 1 }), out(0.25, "Tu te découvres une passion pour une matière que tu avais ignorée.", { intel: 1, bonheur: 1 }), out(0.25, "Rien de marquant, mais un camarade devient un vrai ami.", { sociable: 1 })]);
more("chahut", [out(0.4, "Ton numéro de la fin d'année est devenu une légende de la cour.", { repute: 1, bonheur: 2 }), out(0.35, "Le proviseur te convoque. Tu t'en tires avec une heure de colle.", { notes: -1 }), out(0.25, "Un camarade timide ose enfin te parler grâce à toi.", { bonte: 1, sociable: 1 })]);
more("copains", [out(0.5, "Votre bande organise une fête mémorable. Tu en parleras longtemps.", { bonheur: 2, repute: 1 }), out(0.3, "Une dispute éclate, vous vous réconciliez vite.", { sociable: 1 }), out(0.2, "Un nouveau venu rejoint la bande et change les habitudes.", { sociable: 2 })]);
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
