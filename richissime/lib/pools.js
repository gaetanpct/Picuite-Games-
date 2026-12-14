// ============================================================
// RICHISSIME DESTINY — Réserves de mots (prénoms, lieux, objets farfelus…)
// ============================================================
const POOLS = {
  prenomsM: ["Gaspard", "Hector", "Basile", "Lucien", "Mortimer", "Oscar", "Raoul", "Théophile", "Anatole", "Bastien", "Casimir", "Dorian", "Éloi", "Firmin", "Gustave", "Hubert", "Ignace", "Jules", "Kévin", "Léopold", "Maxence", "Noé", "Octave", "Prosper", "Quentin", "Rodolphe", "Sacha", "Tancrède", "Urbain", "Valentin", "Wilfrid", "Yanis", "Zacharie", "Armand", "Bruno", "Cédric", "Désiré", "Étienne", "Félix", "Gilbert"],
  prenomsF: ["Capucine", "Mélusine", "Gisèle", "Prudence", "Agathe", "Berthe", "Clothilde", "Daphné", "Eulalie", "Fantine", "Gwendoline", "Honorine", "Iris", "Joséphine", "Kenza", "Léonie", "Margaux", "Noémie", "Ophélie", "Philomène", "Quitterie", "Rosalie", "Solène", "Typhaine", "Ursule", "Violette", "Wendy", "Yolande", "Zoé", "Albertine", "Bérénice", "Colette", "Delphine", "Églantine", "Fleur", "Ginette", "Héloïse", "Inès", "Jeanne", "Lola"],
  noms: ["Pétoncle", "de la Brioche", "Moustache", "Larbalète", "Dugland", "Troufion", "Pampalune", "Cassebonbon", "Marmiton", "Lagaffe", "Bidouillard", "Fourchu", "Tournesol", "Ventrebleu", "Poulpinet", "Grattecul", "Dubois-Sec", "Camembert", "Zinzin", "Bellegueule", "Machinchose", "Trouduc-Belair", "Pinsonnet", "Vadrouille", "Cornichon"],
  plats: ["gratin de nouilles", "soufflé au fromage", "tarte à la courgette", "poulet aux pruneaux", "ratatouille", "crêpes au thon", "pot-au-feu", "quiche aux navets", "gâteau de semoule", "tartiflette", "riz au lait salé", "sandwich triangle", "pizza ananas", "soupe de poireaux", "omelette norvégienne"],
  betes: ["hamster", "chat", "chien", "lapin", "perruche", "tortue", "poisson rouge", "cochon d'Inde", "furet", "canard", "chèvre", "escargot de compagnie", "dragon miniature", "poule", "lama"],
  objets: ["trottinette", "cerf-volant", "accordéon", "télescope", "vélo à trois roues", "yoyo géant", "casque de viking", "ukulélé", "château gonflable", "robot ménager", "pédalo", "canne à pêche", "mixeur vintage", "luge en plastique", "diapason"],
  lieux: ["la cantine", "la cour de récréation", "le parking du supermarché", "la gare", "le marché", "la piscine municipale", "la bibliothèque", "le café du coin", "la plage", "la forêt", "le toit de l'immeuble", "la salle des fêtes", "le garage", "le grenier", "la mairie"],
  villes: ["Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille", "Rennes", "Reims", "Dijon", "Grenoble", "Annecy", "La Rochelle", "Biarritz", "Perpignan", "Metz", "Nancy", "Tours", "Angers", "Brest", "Limoges", "Clermont-Ferrand", "Avignon", "Aix-en-Provence", "Ajaccio", "Saint-Malo", "Colmar", "Chamonix"],
  boites: require("./entreprises").GENERAL,
  pays: ["le Japon", "le Canada", "l'Islande", "le Maroc", "le Pérou", "l'Italie", "la Thaïlande", "le Portugal", "l'Australie", "la Norvège", "le Brésil", "la Grèce", "l'Écosse", "la Tunisie", "le Mexique"],
  passions: ["la poterie", "le yoga du rire", "l'escalade", "la pétanque", "le tricot", "le dressage de puces", "le skate", "la cuisine moléculaire", "la photographie", "le bricolage", "la danse country", "les échecs", "le jardinage", "l'astronomie", "le karaoké"],
  instruments: ["saxophone", "violon", "batterie", "flûte à bec", "guitare", "harpe", "tuba", "piano", "trompette", "accordéon"],
  cadeaux: ["un pull moche", "une boîte à musique", "un vélo", "une montre cassée", "un jeu de société", "un poisson rouge", "un livre de recettes", "une paire de chaussettes", "un puzzle de 5000 pièces", "un bon pour un massage"],
  sports: ["football", "natation", "tennis", "judo", "basket", "danse", "escrime", "gymnastique", "athlétisme", "équitation"],
  fruits: ["pomme", "poire", "banane", "ananas", "cerise", "mangue", "kiwi", "raisin", "melon", "fraise"],
  fous: ["un gnome de jardin parlant", "un nuage qui vous suit", "un perroquet comptable", "une chaussette vivante", "un fantôme timide", "un pigeon voyageur de commerce", "une tarte en colère", "un moustique avocat", "un cactus philosophe", "un robot-aspirateur rebelle"],
};

// Prénoms de la bande d'amis (liste fournie par Ines). Ils tombent au hasard comme personnages secondaires.
const BANDE = {
  f: ["Celia", "Philippine", "Ninon", "Dilek", "Niousha", "Houda", "Mae", "Apolline", "Eva", "Paloma", "Justine", "Léa", "Isaure", "Marie", "Inès", "Fernanda", "Angii", "Angelina", "Maxine", "Maud", "Camille", "Albane", "Maëlys", "Aliénor", "Melissa"],
  m: ["Tom", "Teddy", "Léon", "Gaétan", "Alban", "Enzo", "Sebastian", "Thomas", "Nathan", "Auguste", "Adrien", "Aymeric", "Ayoub", "Eliot", "Xavier", "Jules", "Stanel", "Luan", "Armand", "Push", "Geff", "Djily", "Florian", "Baptistin"],
};
POOLS.bande = BANDE;
// Stars et célébrités, de vrais noms légèrement parodiés à la manière de GTA
POOLS.stars = [
  { n: "Taylor Swiftie", g: "f", j: "la chanteuse pop aux milliards de fans" },
  { n: "Brad Pitié", g: "m", j: "la vedette de cinéma qui ne sourit jamais sur les photos" },
  { n: "Mamie Cardi B", g: "f", j: "la grand-mère devenue reine du rap" },
  { n: "MrBiest", g: "m", j: "le youtubeur le plus suivi du monde" },
  { n: "Maria Callasse", g: "f", j: "la diva d'opéra qui casse les verres à vin" },
  { n: "Cristiano Ronaldoux", g: "m", j: "le footballeur aux abdos légendaires" },
  { n: "Blanche Gardin-Gardin", g: "f", j: "l'humoriste qui fait hurler de rire les stades" },
  { n: "David Guettable", g: "m", j: "le DJ qui remplit les stades à lui tout seul" },
  { n: "Kim Kardachienne", g: "f", j: "l'influenceuse scandaleuse des tabloïds" },
  { n: "Gérard Depardieu-Dieu", g: "m", j: "le monstre sacré du cinéma" },
  { n: "Gisèle Bündchen", g: "f", j: "la mannequin des défilés les plus fous" },
  { n: "Stephen Kingue", g: "m", j: "l'écrivain qui fait peur à toute la planète" },
  { n: "Serena Williamsburg", g: "f", j: "la championne de tennis au service meurtrier" },
  { n: "Prince Harry Potter", g: "m", j: "le prince qui a quitté la famille royale" },
  { n: "Squeezie-Pie", g: "m", j: "le streamer qui joue vingt heures par jour" },
  { n: "Marion Cotillard-Cotillon", g: "f", j: "la comédienne qui pleure sur commande" },
];
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function firstName(rng, gender, bande) {
  if (bande && rng() < bande) return pick(rng, gender === "f" ? BANDE.f : BANDE.m);
  return pick(rng, gender === "f" ? POOLS.prenomsF : POOLS.prenomsM);
}
function fullName(rng, gender) { return firstName(rng, gender) + " " + pick(rng, POOLS.noms); }

module.exports = { POOLS, pick, firstName, fullName };
