// Noms d'entreprises et d'organisations. Le jeu utilise de vrais noms partout où le contexte est neutre ou positif.
// Pour les scènes sensibles (crime, fraude, faillite, mort), il utilise des jeux de mots qui rappellent directement le vrai nom.
// Tous les textes évitent les deux-points.
const GENERAL = [
  "Carrefour", "Leclerc", "Auchan", "Intermarché", "Décathlon", "Leroy Merlin", "Castorama", "Fnac", "Darty", "Ikea", "Amazon", "Zara", "H&M", "Kiabi", "Sephora",
  "Renault", "Peugeot", "Citroën", "Toyota", "Volkswagen", "Tesla", "Airbus", "Thales", "Safran", "Dassault", "Michelin", "Total Énergies", "EDF", "Engie", "Orange", "SFR", "Bouygues",
  "La Poste", "SNCF", "Air France", "Uber", "BlaBlaCar", "Doctolib", "Deezer", "Ubisoft", "Dailymotion", "Spotify", "Netflix", "Google", "Microsoft", "Apple", "Samsung", "Capgemini",
  "BNP Paribas", "Société Générale", "Crédit Agricole", "Crédit Mutuel", "AXA", "Allianz", "MAIF", "Groupama", "Boursorama", "Revolut",
  "LVMH", "Hermès", "Chanel", "L'Oréal", "Danone", "Nestlé", "Lactalis", "Bonduelle", "Michel et Augustin", "McDonald's", "Burger King", "Starbucks", "Paul", "Brioche Dorée",
  "TF1", "Canal Plus", "France Télévisions", "Radio France", "Le Monde", "Le Figaro", "Hachette", "Gallimard", "Disney", "Pathé", "Gaumont", "Universal", "Sony",
  "Accor", "Club Med", "Air Bnb", "Booking", "Vinci", "Eiffage", "Saint-Gobain", "Bouygues Construction", "Nexity", "Kaufman et Broad", "Pôle emploi", "Adecco", "Manpower", "Randstad",
];
// par famille de métier, des employeurs plus cohérents
const SECTORS = {
  finance: ["BNP Paribas", "Société Générale", "Crédit Agricole", "AXA", "Natixis", "Amundi", "Boursorama", "Allianz", "Rothschild"],
  tech: ["Capgemini", "Ubisoft", "Dassault Systèmes", "Google", "Microsoft", "Doctolib", "Criteo", "OVHcloud", "Mistral AI"],
  sante: ["Sanofi", "Assistance Publique des Hôpitaux de Paris", "Pasteur", "Servier", "Doctolib", "Ramsay Santé"],
  resto: ["Paul", "McDonald's", "Burger King", "Accor", "Sodexo", "Elior", "Le Fouquet's", "Lenôtre"],
  commerce: ["Carrefour", "Leclerc", "Auchan", "Décathlon", "Fnac", "Zara", "Kiabi", "Sephora", "Leroy Merlin"],
  btp: ["Vinci", "Eiffage", "Bouygues Construction", "Spie Batignolles", "Saint-Gobain", "Colas"],
  transport: ["Air France", "SNCF", "La Poste", "Geodis", "Uber", "Transdev", "Heppner"],
  media: ["TF1", "Canal Plus", "France Télévisions", "Radio France", "M6", "Le Monde", "Le Figaro"],
  arts: ["Gaumont", "Pathé", "Universal", "Sony", "Opéra de Paris", "Comédie-Française"],
  droit: ["Clifford Chance", "Gide Loyrette Nouel", "Linklaters", "Jeantet", "Dentons"],
  ingenierie: ["Airbus", "Safran", "Thales", "Dassault Aviation", "Michelin", "Renault", "Schneider Electric"],
};
const MAP = { finance: "finance", actuaire: "finance", consultant: "finance", tech: "tech", gamedev: "tech", ingenierie: "ingenierie", sante: "sante", dentiste: "sante", pharmacien: "sante", resto: "resto", patisserie: "resto", commerce: "commerce", btp: "btp", transport: "transport", media: "media", presse: "media", arts: "arts", cinema: "arts", acteur: "arts", cirque: "arts", droit: "droit" };

// jeux de mots à la manière de GTA, pour le crime, la fraude et les scènes sensibles
const PUNS = [
  "Enrone Energy", "Lemon Brothers", "Parmalate", "Volkswagon Diesel Truqué", "Madeoff Investment Securities", "Gaffa Barclays", "Cartel de Medaillon", "Wells Fargot", "Goldmann Snacks", "Lehmann Bankroutes",
  "Coca-Colombia Express", "Pfizzer Pirate", "Nestlé Mauvaise Pâte", "Bank of Contrefaçonie", "Crédit Agricolo", "Société Générale d'Arnaque", "BNP Pariba-bas", "Axa Pas Compris",
];
// organisations criminelles, jeux de mots sur les vraies
const ORGS = [
  "La Cosa Nostrilla", "La Camorra-mia", "La N'drangheta", "Les Yakuzazous", "Les Triades de Canton Pas Net", "Le Cartel de Médaillon", "La Mafia Kebabski", "Le Clan des Sicilitos",
  "La Bratva du Boulevard", "Les Loups du Bitume", "La Main Noire", "Le Syndicat du Port", "Les Cousins du Sud", "Le Réseau Santini", "La Famille Mortadelli", "Les Frères de la Cour",
];
const pick = (rng, a) => a[Math.floor(rng() * a.length)];
function employer(rng, track, illicit) {
  if (illicit) return pick(rng, PUNS);
  const k = MAP[track];
  const list = k && SECTORS[k] && rng() < 0.7 ? SECTORS[k] : GENERAL;
  return pick(rng, list);
}
module.exports = { GENERAL, SECTORS, PUNS, ORGS, employer, pick };
