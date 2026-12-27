// ============================================================
// RICHISSIME DESTINY — Forme, équilibre et vie de tous les jours
// Des choix ouverts à tout le monde, quel que soit le don de naissance. Ils servent à retrouver la forme, la santé et le moral
// sans avoir fait de carrière dans le sport, et à varier les propositions de la vie (loisirs, maison, culture, voisinage).
// Tous les textes évitent les deux-points.
// ============================================================
const { reg, out, tier } = require("../lifekit");

const A = (min, max) => ({ ages: [min, max], noprison: true, nostudy: true });
const low = (k, lim, hi, mid) => (p) => (p.stats[k] < lim ? hi : p.stats[k] < lim + 20 ? mid : 0.5);
const tired = (p) => (p.stats.sport < 40 ? 2.4 : p.stats.sport < 58 ? 1.5 : 0.6);

// ---------- retrouver la forme ----------
reg({ id: "course_debuter", grp: "sport", l: "Se mettre à la course à pied", ic: "👟", d: "Des baskets neuves, dix minutes de footing et un point de côté. Un premier kilomètre, puis un deuxième.",
  need: A(16, 78), cost: 90, cool: 3, w: 5, fit: tired,
  outs: [
    out(0.6, "Au bout de quelques semaines, tu cours trente minutes sans t'arrêter. Ton souffle et ton moral te disent merci.", { sport: 6, sante: 3, bonheur: 3 }, true),
    out(0.28, "Tu cours deux fois, puis la pluie arrive et la motivation s'en va. Tu en gardes quand même un peu de souffle.", { sport: 2, sante: 1 }),
    out(0.12, "Une tendinite te cloue au canapé trois semaines. Tu avais trop voulu aller trop vite.", { sport: 1, sante: -2, bonheur: -2 }),
  ] });
reg({ id: "salle_abonnement", grp: "sport", l: "Prendre un abonnement à la salle de sport", ic: "🏋️", d: "Une carte, des machines qui ressemblent à des instruments de torture et un casier qui sent le vestiaire.",
  need: A(16, 75), cost: 420, cool: 3, w: 5, fit: tired,
  outs: [
    out(0.5, "Tu y vas trois fois par semaine, même quand il pleut. Tes muscles se dessinent et ta posture change.", { sport: 8, sante: 3, charme: 3, bonheur: 2 }, true),
    out(0.5, "Tu y vas avec ardeur jusqu'en mars, puis la carte dort dans ton portefeuille. Tu as quand même gagné un peu de tonus.", { sport: 2, bonheur: -1 }),
  ] });
reg({ id: "coach_sportif", grp: "sport", l: "T'offrir un coach sportif", ic: "📋", d: "Un programme sur mesure, des séances notées au carnet et quelqu'un qui te demande des comptes.",
  need: Object.assign(A(18, 80), { net: [60000, null] }), cost: 2800, cool: 4, w: 4, fit: (p) => (tier(p) >= 3 ? tired(p) * 1.3 : 0),
  outs: [
    out(0.85, "Avec quelqu'un pour t'attendre au pied de l'immeuble, tu ne sautes aucune séance. En un an, ton corps n'est plus le même.", { sport: 11, sante: 4, charme: 3, bonheur: 3 }, true),
    out(0.15, "Le programme est trop dur pour toi. Une blessure te force à lever le pied, mais le coach réajuste tout.", { sport: 4, sante: -2 }),
  ] });
reg({ id: "natation_matin", grp: "sport", l: "Aller nager avant le travail", ic: "🏊", d: "Six heures et demie, une eau fraîche et des longueurs en silence. Une habitude qui se prend ou qui se perd.",
  need: A(14, 85), cost: 140, cool: 3, w: 4, fit: (p) => (p.stats.sport < 55 ? 1.8 : 0.7),
  outs: [
    out(0.7, "Ça devient un rituel. Tu arrives au bureau détendu(e), avec le dos qui ne te fait plus souffrir.", { sport: 5, sante: 4, bonheur: 3 }),
    out(0.3, "Le réveil sonne trop tôt, trop souvent. Tu y vas la moitié du temps, ce qui vaut mieux que rien.", { sport: 2, sante: 1 }),
  ] });
reg({ id: "marche_quotidienne", grp: "sante", l: "Marcher chaque jour", ic: "🚶", d: "Une heure à pied, sans écouteurs, dans le quartier ou le long de la rivière. Rien d'héroïque, mais ça compte.",
  need: A(14, 110), cool: 2, w: 5, fit: (p) => (p.stats.sante < 60 || p.stats.sport < 45 ? 2.2 : p.age >= 50 ? 1.5 : 0.8),
  outs: [out(1, "Après quelques mois, tu connais les chiens du quartier par leur prénom. Ton cœur, ton dos et ton humeur s'en portent mieux.", { sante: 4, sport: 3, bonheur: 3 })] });
reg({ id: "randonnee_weekend", grp: "sport", l: "Partir en randonnée le week-end", ic: "🥾", d: "Des chaussures de marche, un sandwich dans le sac et un sommet qui n'a rien demandé.",
  need: A(12, 78), cost: 160, cool: 2, w: 4, fit: (p) => (p.stats.sport < 65 ? 1.4 : 0.9),
  outs: [
    out(0.75, "Le panorama te coupe le souffle, la descente aussi. Tu rentres fatigué(e), content(e) et avec les mollets en feu.", { sport: 4, sante: 2, bonheur: 5 }),
    out(0.25, "Le brouillard se lève, le sentier disparaît et la nuit tombe. Tu rentres tard, un peu frigorifié(e), mais fier(ère).", { sport: 3, courage: 2, bonheur: 1 }),
  ] });
reg({ id: "equipe_amateur", grp: "sport", l: "Rejoindre une équipe amateur", ic: "⚽", d: "Un entraînement le mardi, un match le dimanche et une buvette qui compte plus que le score.",
  need: A(16, 60), cost: 120, cool: 3, w: 4, fit: (p) => ((p.traits.sociable || 50) >= 45 ? 1.4 : 0.8) * (p.stats.sport < 60 ? 1.2 : 1),
  outs: [
    out(0.75, "Tu retrouves le plaisir de courir après un ballon. Les copains d'équipe deviennent de vrais amis.", { sport: 5, sociable: 3, bonheur: 4 }),
    out(0.13, "Un tacle un peu appuyé t'envoie chez le kiné. Tu en ris, plus tard.", { sport: 1, sante: -3, sociable: 2 }),
    out(0.12, "L'équipe se dispute pour une histoire de maillot. Tu quittes le club en gardant de bons souvenirs.", { sport: 2, bonheur: 0 }),
  ] });
reg({ id: "arts_martiaux_adulte", grp: "sport", l: "Pousser la porte d'un dojo", ic: "🥋", d: "Un kimono trop raide, une ceinture blanche et un maître qui ne sourit qu'une fois par an.",
  need: A(16, 65), cost: 300, cool: 4, w: 3, fit: (p) => (p.traits.courage >= 40 ? 1.3 : 0.8),
  outs: [
    out(0.8, "Tu apprends à tomber, à te relever et à garder ton calme. Ton corps et ton assurance gagnent en solidité.", { sport: 6, courage: 3, sante: 2, bonheur: 3 }),
    out(0.2, "Un partenaire un peu trop zélé te tord le poignet. Tu reviens plus prudent(e).", { sport: 2, sante: -3, prudent: 2 }),
  ] });
reg({ id: "escalade_salle", grp: "sport", l: "Grimper dans une salle d'escalade", ic: "🧗", d: "Des prises colorées, de la magnésie plein les doigts et le sol qui s'éloigne à chaque mètre.",
  need: A(12, 62), cost: 260, cool: 3, w: 3, fit: (p) => (p.stats.sport < 70 ? 1.2 : 0.8),
  outs: [
    out(0.85, "Tu débloques ta première voie bleue, puis la rouge. Tes avant-bras ressemblent enfin à quelque chose.", { sport: 6, courage: 3, bonheur: 4 }),
    out(0.15, "Une chute mal reçue te vaut un orteil douloureux et une leçon d'humilité.", { sport: 2, sante: -2, prudent: 1 }),
  ] });
reg({ id: "tennis_dimanche", grp: "sport", l: "Jouer au tennis le dimanche", ic: "🎾", d: "Un court en terre battue, un partenaire fidèle et des échanges qui durent longtemps quand ils ne durent pas du tout.",
  need: A(14, 80), cost: 220, cool: 3, w: 3, fit: (p) => (p.stats.sport < 65 ? 1.3 : 0.8),
  outs: [out(0.85, "Tu progresses un peu, tu ris beaucoup et tu dors mieux le dimanche soir.", { sport: 4, sociable: 2, bonheur: 4 }), out(0.15, "Une épaule capricieuse te rappelle que tu n'as plus vingt ans.", { sport: 1, sante: -2 })] });
reg({ id: "velo_ville", grp: "sport", l: "Remplacer la voiture par un vélo", ic: "🚴", d: "Les bouchons, tu les regardes de haut. Les cyclistes en colère, de plus près.",
  need: A(16, 70), cost: 450, cool: 4, w: 3, fit: (p) => (p.stats.sport < 60 ? 1.4 : 0.9),
  outs: [
    out(0.88, "En quelques semaines tu arrives plus vite que les autres et en meilleure forme. Ton portefeuille respire aussi.", { sport: 4, sante: 2, bonheur: 2, argent: 500 }),
    out(0.12, "Un portail s'ouvre au mauvais moment. Tu t'en sors avec une chute, des égratignures et un casque bien utile.", { sport: 1, sante: -4, prudent: 2 }),
  ] });
reg({ id: "danse_adulte", grp: "sport", l: "T'inscrire à des cours de danse", ic: "💃", d: "Une salle avec des miroirs, un professeur patient et des pieds qui ne vont pas où tu veux.",
  need: A(16, 80), cost: 260, cool: 3, w: 4, fit: (p) => (p.stats.sport < 60 ? 1.3 : 1) * ((p.traits.creatif || 50) >= 45 ? 1.2 : 1),
  outs: [out(0.85, "Après quelques mois, tu tiens la mesure et tu oses la piste de danse. Ton corps se délie, ton charme aussi.", { sport: 4, charme: 3, sociable: 2, bonheur: 5 }), out(0.15, "Tu te cognes dans ton partenaire, l'ambiance est gênée. Tu restes pourtant jusqu'à la fin de l'année.", { sport: 2, bonheur: 1 })] });
reg({ id: "pilates", grp: "sante", l: "S'essayer au pilates", ic: "🤸", d: "Des gestes lents, un ballon géant et des abdominaux dont tu ignorais l'existence.",
  need: A(18, 90), cost: 250, cool: 3, w: 3, fit: (p) => (p.stats.sport < 60 ? 1.5 : 0.8),
  outs: [out(1, "Ton dos se redresse, ton ventre se muscle et tu apprends à respirer en même temps. Une vraie remise à niveau, tout en douceur.", { sport: 4, sante: 3, bonheur: 2 })] });
reg({ id: "reeducation", grp: "sante", l: "Faire de la rééducation", ic: "🩹", d: "Un kinésithérapeute, des exercices ennuyeux et la promesse de remarcher comme avant.",
  need: A(14, 110), cost: 600, cool: 3, w: 6, fit: (p) => (p.stats.sante < 45 ? 3.2 : p.stats.sante < 60 ? 1.6 : 0),
  outs: [
    out(0.8, "Séance après séance, ton corps reprend sa place. Tu retrouves un souffle et une démarche dont tu avais perdu l'habitude.", { sante: 8, sport: 4, bonheur: 3 }, true),
    out(0.2, "La progression est lente et décourageante. Tu continues, et tu sens tout de même un petit mieux.", { sante: 3, sport: 1 }),
  ] });

// ---------- manger, dormir, souffler ----------
reg({ id: "alimentation", grp: "sante", l: "Rééquilibrer ton alimentation", ic: "🥗", d: "Moins de plats tout faits, plus de légumes et un frigo qui ne ressemble plus à une cachette.",
  need: A(16, 100), cost: 200, cool: 3, w: 5, fit: low("sante", 60, 2, 1.1),
  outs: [
    out(0.62, "Tu cuisines, tu goûtes, tu apprends à lire les étiquettes. Ton énergie remonte et ta santé suit.", { sante: 5, sport: 1, bonheur: 2 }, true),
    out(0.38, "Les bonnes résolutions durent trois semaines, puis la pizza reprend ses droits. Il en reste quelque chose.", { sante: 1, bonheur: 1 }),
  ] });
reg({ id: "sommeil", grp: "sante", l: "Remettre de l'ordre dans ton sommeil", ic: "😴", d: "Des horaires fixes, un téléphone loin du lit et une chambre qui redevient une chambre.",
  need: A(14, 100), cool: 3, w: 4, fit: (p) => (p.stats.bonheur < 55 || p.stats.sante < 60 ? 2 : 0.8),
  outs: [out(0.8, "Au bout d'un mois, tu te réveilles avant le réveil. Tout paraît un peu plus léger.", { sante: 3, bonheur: 4, intel: 1 }), out(0.2, "Les nuits restent courtes, mais tu t'organises mieux. Un petit mieux, tout de même.", { sante: 1, bonheur: 1 })] });
reg({ id: "meditation", grp: "sante", l: "Méditer chaque matin", ic: "🧘", d: "Dix minutes de silence, un coussin et des pensées qui passent comme des nuages pressés.",
  need: A(14, 110), cool: 3, w: 4, fit: (p) => (p.stats.bonheur < 55 ? 2 : p.age >= 40 ? 1.2 : 0.8),
  outs: [out(0.75, "Les premiers jours tu ne penses qu'à ta liste de courses. Puis le calme s'installe, et tes colères deviennent rares.", { bonheur: 5, sante: 2, prudent: 2 }), out(0.25, "Tu t'endors à chaque séance. C'est reposant, à défaut d'être méditatif.", { bonheur: 2, sante: 1 })] });
reg({ id: "detox_ecrans", grp: "sante", l: "Passer une semaine sans écran", ic: "📵", d: "Plus de notifications, plus de fil sans fin. Un livre, un carnet et un silence qui fait un peu peur.",
  need: A(12, 100), cool: 3, w: 3, fit: (p) => (p.stats.bonheur < 60 ? 1.6 : 0.9),
  outs: [out(0.8, "Le premier soir est interminable, le troisième merveilleux. Tu retrouves ton attention et l'envie de parler aux gens.", { bonheur: 5, creatif: 3, intel: 1 }), out(0.2, "Tu craques au quatrième jour. Il te reste de bonnes idées pour la suite.", { bonheur: 1, creatif: 1 })] });
reg({ id: "voir_psy", grp: "sante", l: "Consulter un psychologue", ic: "🛋️", d: "Un fauteuil, un cabinet feutré et quelqu'un qui écoute sans interrompre.",
  need: A(14, 100), cost: 900, cool: 3, w: 5, fit: (p) => (p.stats.bonheur < 42 ? 3.2 : p.stats.bonheur < 58 ? 1.2 : 0),
  outs: [
    out(0.8, "Au bout de quelques séances, les nœuds se défont. Tu repars avec des mots pour ce que tu ressens, et des idées pour t'en sortir.", { bonheur: 9, sante: 2, prudent: 1 }, true),
    out(0.2, "Le courant ne passe pas, mais l'effort d'en parler t'a fait du bien.", { bonheur: 3 }),
  ] });
reg({ id: "thalasso", grp: "sante", l: "S'offrir un week-end de thalasso", ic: "🌊", d: "Eau de mer chaude, algues sur le dos et téléphone éteint pendant deux jours.",
  need: Object.assign(A(25, 100), { net: [30000, null] }), cost: 1400, cool: 3, w: 3, fit: (p) => (tier(p) >= 2 ? (p.stats.bonheur < 60 || p.stats.sante < 70 ? 1.8 : 0.9) : 0),
  outs: [out(1, "Tu reviens avec la peau douce, la nuque libérée et la sensation d'avoir dormi une semaine entière.", { sante: 4, bonheur: 6 })] });
reg({ id: "retraite_marche_club", grp: "sante", l: "Rejoindre un club de marche pour seniors", ic: "🌳", d: "Des chaussures de marche, un thermos de thé et des copains qui racontent mieux que la radio.",
  need: A(58, 120), cool: 2, w: 5, fit: (p) => (p.stats.sport < 60 ? 2 : 1.1),
  outs: [out(1, "Chaque jeudi, quinze personnes parcourent les chemins du coin. Les genoux grincent moins, et les conversations sont savoureuses.", { sante: 4, sport: 3, sociable: 3, bonheur: 5 })] });

// ---------- la vie de tous les jours ----------
reg({ id: "cours_cuisine", grp: "loisir", l: "Suivre un cours de cuisine", ic: "👩‍🍳", d: "Un tablier, un chef qui goûte tout et des soufflés qui retombent en silence.",
  need: A(14, 100), cost: 220, cool: 3, w: 4, fit: () => 1,
  outs: [out(0.8, "Tu maîtrises enfin une sauce qui ne tourne pas. Tes amis réclament l'invitation suivante.", { creatif: 3, bonheur: 4, sociable: 2 }), out(0.2, "Le gâteau s'effondre devant toute la classe, mais le rire est contagieux.", { creatif: 2, bonheur: 3 })] });
reg({ id: "club_lecture", grp: "culture", l: "Rejoindre un club de lecture", ic: "📖", d: "Un livre par mois, un salon plein de gens qui ont tous un avis et des biscuits.",
  need: A(14, 110), cool: 3, w: 3, fit: (p) => (p.stats.intel >= 45 ? 1.2 : 0.8),
  outs: [out(0.85, "Tu lis ce que tu n'aurais jamais ouvert et tu défends ton avis comme un avocat. Les discussions te tiennent éveillé(e).", { intel: 3, sociable: 2, bonheur: 3 }), out(0.15, "Le livre du mois est un pavé interminable. Tu fais semblant de l'avoir fini.", { intel: 1, bonheur: 1 })] });
reg({ id: "theatre_amateur", grp: "culture", l: "Monter sur les planches avec une troupe amateur", ic: "🎭", d: "Des répétitions le jeudi soir, un costume trop grand et le trac qui serre l'estomac.",
  need: A(14, 85), cost: 150, cool: 4, w: 3, fit: (p) => ((p.traits.sociable || 50) >= 45 ? 1.3 : 0.8),
  outs: [out(0.8, "Le soir de la première, le rideau se lève, ta voix tremble puis tient. Les applaudissements te font un bien fou.", { charme: 3, creatif: 3, courage: 3, bonheur: 5 }), out(0.2, "Tu oublies ton texte au pire moment. Le public rit, et c'est presque mieux que prévu.", { courage: 2, bonheur: 2, creatif: 1 })] });
reg({ id: "photo_amateur", grp: "arts", l: "Se mettre à la photo", ic: "📷", d: "Un boîtier d'occasion, des promenades au lever du jour et un œil qui apprend à voir.",
  need: A(12, 100), cost: 350, cool: 4, w: 3, fit: (p) => ((p.traits.creatif || 50) >= 45 ? 1.3 : 0.8),
  outs: [out(0.85, "Tes photos s'améliorent, et ton regard sur le quotidien avec. Une de tes images finit encadrée chez un ami.", { creatif: 4, bonheur: 4 }), out(0.15, "Une de tes photos est partagée largement, on te propose même d'exposer. Ta réputation en profite un peu.", { creatif: 4, bonheur: 5, repute: 2 })] });
reg({ id: "soiree_jeux", grp: "social", l: "Organiser une soirée jeux de société", ic: "🎲", d: "Des cartes, des pions, de la mauvaise foi et des chips partout dans le canapé.",
  need: A(14, 100), cost: 60, cool: 2, w: 4, fit: (p) => ((p.traits.sociable || 50) >= 40 ? 1.2 : 0.8),
  outs: [out(0.85, "La soirée s'étire jusqu'au matin, les fous rires s'enchaînent et ceux qui boudaient réclament une revanche.", { sociable: 3, bonheur: 5 }), out(0.15, "Une partie de plateau finit en dispute, mais tout le monde se rappelle le lendemain que c'était pour rire.", { sociable: 1, bonheur: 2 })] });
reg({ id: "grand_tri", grp: "loisir", l: "Faire le grand tri de la maison", ic: "📦", d: "Des cartons, des sacs poubelle et mille objets dont tu ne savais plus que tu les possédais.",
  need: A(18, 100), cool: 3, w: 3, fit: (p) => (p.stats.bonheur < 60 ? 1.4 : 0.9),
  outs: [out(0.8, "Tu remplis dix cartons, tu en revends quelques uns et il te reste de la place. L'esprit est plus léger.", { bonheur: 4, argent: 450, prudent: 1 }), out(0.2, "Tu retrouves des vieilles photos et tu passes la journée à tout relire. Pas de tri, mais un joli moment.", { bonheur: 5 })] });
reg({ id: "bricolage_maison", grp: "loisir", l: "Retaper une pièce de la maison toi-même", ic: "🔨", d: "Un pot de peinture, un escabeau instable et des tutoriels qui promettent un résultat de magazine.",
  need: A(20, 80), cost: 400, cool: 3, w: 3, fit: (p) => (p.traits.creatif >= 45 ? 1.2 : 0.9),
  outs: [out(0.7, "La pièce est méconnaissable, les voisins te félicitent et tu es fier(ère) de chaque coup de pinceau.", { bonheur: 5, creatif: 2, prudent: 1 }), out(0.3, "La peinture est partout sauf sur les murs. Il faut tout recommencer, mais tu y as pris goût.", { bonheur: 1, argent: -250 })] });
reg({ id: "voisinage_fete", grp: "social", l: "Organiser la fête des voisins", ic: "🏘️", d: "Des tables dans la rue, des plats de chacun et un voisin qui sort enfin de chez lui.",
  need: A(20, 100), cost: 120, cool: 3, w: 3, fit: (p) => ((p.traits.sociable || 50) >= 40 ? 1.2 : 0.8),
  outs: [out(0.85, "Toute la rue se retrouve. Tu repars avec des nouvelles recettes, des numéros de téléphone et la certitude que le quartier est vivant.", { sociable: 4, bonheur: 5, repute: 1 }), out(0.15, "La pluie gâche tout, mais vous finissez dans un garage à chanter en chœur.", { sociable: 2, bonheur: 3 })] });
reg({ id: "week_end_nature", grp: "voyage", l: "Partir un week-end au vert", ic: "🏕️", d: "Un gîte, un feu de cheminée et pas de réseau. Tout le monde en a besoin de temps en temps.",
  need: A(14, 100), cost: 280, cool: 2, w: 4, fit: (p) => (p.stats.bonheur < 65 ? 1.5 : 1),
  outs: [out(0.9, "Tu rentres avec des couleurs et l'envie de recommencer. Rien de spectaculaire, juste un bon bol d'air.", { bonheur: 5, sante: 2 }), out(0.1, "Il pleut trois jours sur quatre. Vous jouez aux cartes, et c'est finalement un des meilleurs souvenirs.", { bonheur: 3, sociable: 1 })] });
reg({ id: "atelier_creatif", grp: "arts", l: "Suivre un atelier de poterie ou de peinture", ic: "🏺", d: "Les mains dans l'argile, un tablier plein de taches et une création qui ressemble à tout sauf à ce que tu voulais.",
  need: A(14, 100), cost: 280, cool: 3, w: 3, fit: (p) => ((p.traits.creatif || 50) >= 40 ? 1.3 : 0.8),
  outs: [out(0.85, "Ton premier bol penche, le deuxième tient debout. Tu rentres avec les doigts propres et l'esprit libre.", { creatif: 4, bonheur: 5 }), out(0.15, "Une de tes pièces est choisie pour l'exposition de fin d'année. Tu es plus fier(ère) que tu ne le dis.", { creatif: 5, bonheur: 6, repute: 1 })] });
