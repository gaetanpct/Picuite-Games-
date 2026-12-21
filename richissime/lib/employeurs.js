"use strict";
// ============================================================
// RICHISSIME DESTINY — Employeurs cohérents avec chaque métier
// Chaque carrière a ses vraies maisons. Les sportifs jouent dans des clubs, les artistes dans des salles et des labels.
// Les titres des sportifs citent le club, par exemple « Vedette nationale du club de Toulouse ».
// Tous les textes évitent les deux-points.
// ============================================================
const E = require("./entreprises");

const S = E.SECTORS;
const F = {
  enseignement: ["l'Éducation nationale", "le lycée Henri-IV", "l'université Paris-Saclay", "Sciences Po", "l'école Alsacienne", "l'Académie de Versailles"],
  science: ["le CNRS", "l'Institut Pasteur", "l'INRIA", "le CEA", "l'Inserm", "l'université de Strasbourg"],
  politique: ["l'Assemblée nationale", "le Sénat", "la mairie de Lyon", "la région Occitanie", "le parti Horizons", "le conseil départemental du Nord"],
  ordre: ["la Police nationale", "la Gendarmerie nationale", "Securitas", "la police municipale de Nice", "Brink's"],
  public: ["la mairie de Bordeaux", "le ministère de la Culture", "Pôle emploi", "la préfecture de Seine-Maritime", "la Caisse d'allocations familiales", "les impôts"],
  agri: ["la coopérative Agrial", "Lactalis", "Limagrain", "la ferme de la Bergerie", "Terrena", "la Chambre d'agriculture"],
  hotel: ["Accor", "le Ritz Paris", "Club Med", "le Meurice", "Hilton", "le Plaza Athénée"],
  immo: ["Century 21", "Nexity", "Orpi", "Foncia", "Laforêt", "Barnes"],
  libre: ["ton propre cabinet"],
  labo: ["le CNRS", "l'Institut Pasteur", "le CEA", "l'Inserm", "l'INRAE", "Sanofi", "Servier", "Bureau Veritas"],
  meteo: ["Météo-France", "l'Observatoire de Paris", "l'Institut de physique du globe", "le CNES", "l'Observatoire de la Côte d'Azur"],
  clerc_droit: ["le cabinet Gide", "le cabinet Linklaters", "Clifford Chance", "le tribunal judiciaire de Paris", "le cabinet August Debouzy", "l'étude Lefèvre et associés"],
  cabinet_pol: ["l'Assemblée nationale", "le Sénat", "la mairie de Lyon", "le conseil régional d'Occitanie", "un cabinet ministériel", "le conseil départemental du Nord"],
  aide_soin: ["l'AP-HP", "le CHU de Lille", "le CHU de Bordeaux", "la clinique Saint-Jean", "Korian", "la Croix-Rouge française"],
  prepa_pharma: ["la pharmacie du Parc", "la Pharmacie Lafayette", "la pharmacie Giphar de la gare", "la pharmacie de la Mairie", "Plus Pharmacie"],
  cadet_defense: ["l'Armée de terre", "la Marine nationale", "l'Armée de l'air", "la Gendarmerie nationale", "le Service militaire volontaire"],
  agent_securite: ["Securitas", "Brink's", "Onet Sécurité", "Seris", "la sécurité du Stade de France"],
  gestion_admin: ["Axa", "BNP Paribas", "la Société Générale", "le Crédit Agricole", "Deloitte", "KPMG", "EY", "LVMH"],
  paroisse: ["le diocèse de Lyon", "la paroisse Saint-Sulpice", "l'abbaye de Solesmes", "la cathédrale de Chartres", "le sanctuaire de Lourdes"],
  edition: ["Gallimard", "Hachette", "Actes Sud", "Le Monde", "Radio France", "France Télévisions", "Albin Michel"],
  support_it: ["Orange", "Capgemini", "OVHcloud", "Atos", "Thales", "Dassault Systèmes", "Ubisoft"],
  mercenaire_pro: ["une société militaire privée de Dubaï", "un groupe de sécurité maritime", "une compagnie de protection d'exploration minière", "une agence de conseil armé de Malte"],
  cinema: ["Gaumont", "Pathé", "EuropaCorp", "Universal Pictures France", "Canal Plus", "Studiocanal"],
  acteur: ["la Comédie-Française", "le théâtre de l'Odéon", "Gaumont", "Pathé", "le théâtre du Rond-Point"],
  cirque: ["le Cirque du Soleil", "le Cirque Pinder", "le Cirque Arlette Gruss", "le Cirque Phénix"],
  biblio: ["la Bibliothèque nationale de France", "la médiathèque de Nantes", "la Bibliothèque publique d'information", "la bibliothèque municipale de Lille"],
  chanteur: ["Universal Music France", "Sony Music", "Warner Music", "Because Music", "l'Olympia", "le Zénith de Paris"],
  dj: ["le Rex Club", "le Concrete", "la Cité de la Musique", "Tomorrowland", "le festival Ultra Music", "Cercle"],
  humour: ["le Jamel Comedy Club", "le Théâtre du Splendid", "le Point-Virgule", "l'Olympia", "Canal Plus"],
  mannequin: ["Elite Model Management", "Women Management", "Chanel", "Dior", "Louis Vuitton", "Viva Paris"],
  createur: ["YouTube", "TikTok", "Instagram", "Webedia", "Brut", "Twitch"],
  photo: ["le studio Harcourt", "Paris Match", "Magnum Photos", "l'Agence France-Presse", "Vogue", "Le Monde"],
  peintre: ["la galerie Perrotin", "la galerie Templon", "la galerie Kamel Mennour", "le Centre Pompidou", "l'atelier des Beaux-Arts"],
  mode: ["Dior", "Chanel", "Hermès", "Louis Vuitton", "Saint Laurent", "la maison Lanvin"],
  archi: ["les Ateliers Jean Nouvel", "Dominique Perrault Architecture", "Chaix et Morel", "Wilmotte et Associés", "Vinci Construction"],
  tatoueur: ["le studio Black Lotus", "l'atelier Ink Belleville", "le salon Tattoo Rive Gauche", "le salon Encre et Aiguille"],
  coiffeur: ["Jean Louis David", "Franck Provost", "Dessange", "Camille Albane", "Saint Algue"],
  cabaret: ["le Moulin Rouge", "le Crazy Horse", "le Lido de Paris", "les Folies Bergère", "le Paradis Latin"],
  adulte: ["OnlyFans", "Fansly", "une agence indépendante"],
  createur_adulte: ["OnlyFans", "Fansly", "une agence indépendante"],
  casino: ["Barrière", "Partouche", "le casino de Monte-Carlo", "Joa", "le Cercle Cadet"],
  nuit: ["le Queen", "les Bains", "le Duplex", "le Buddha-Bar", "l'hôtel Costes"],
  pompier: ["la brigade de sapeurs-pompiers de Paris", "le SDIS 13", "le SDIS 69", "les marins-pompiers de Marseille"],
  militaire: ["l'Armée de terre", "la Marine nationale", "l'Armée de l'air", "la Légion étrangère", "la Gendarmerie nationale"],
  astronaute: ["l'Agence spatiale européenne", "le CNES", "la NASA", "SpaceX", "Arianespace"],
  marin: ["CMA CGM", "la Compagnie du Ponant", "Louis Dreyfus Armateurs", "la marine marchande", "Brittany Ferries"],
  pecheur: ["la criée de Boulogne-sur-Mer", "la criée de Lorient", "la coopérative maritime d'Étaples", "la pêcherie de Concarneau"],
  artisan: ["Bouygues Bâtiment", "Vinci Construction", "Eiffage", "l'entreprise Martin et Fils", "Léon Grosse"],
  veto: ["la clinique vétérinaire de l'Alma", "Vetopole", "le cabinet vétérinaire du Parc", "l'école vétérinaire d'Alfort"],
  psy: ["l'hôpital Sainte-Anne", "un centre médico-psychologique", "le cabinet Mandel", "la clinique de la Porte Verte"],
  detective: ["l'agence Lefèvre", "le cabinet Argus", "le cabinet Delmas Investigations", "l'agence Securitas Enquêtes"],
  clerge: ["le diocèse de Paris", "le diocèse de Lyon", "l'abbaye de Solesmes", "la paroisse Saint-Sulpice", "le sanctuaire de Lourdes"],
  voyante: ["le cabinet de Mademoiselle Irma", "la Maison des Songes", "le cabinet Astra", "la rue Mouffetard"],
  vtc: ["Uber", "Bolt", "Heetch", "G7", "Marcel"],
  explorateur: ["National Geographic", "les Expéditions polaires françaises", "la Société de géographie", "l'Institut polaire", "Ushuaïa"],
  paysagiste: ["Villaverde", "l'agence Ter", "Truffaut", "Botanic", "Jardiland"],
  admin_ca: ["TotalEnergies", "LVMH", "Danone", "Vivendi", "Bouygues"],
  mecene_pro: ["la Fondation Cartier", "la Fondation Louis Vuitton", "la Fondation de France", "la Fondation Bettencourt Schueller", "la Fondation Carasso"],
  diplomate_honneur: ["le Quai d'Orsay", "une ambassade de France", "le palais de l'Élysée", "le ministère de l'Europe et des Affaires étrangères"],
  critique_gastro: ["le Guide Michelin", "Gault et Millau", "Le Figaro", "Le Fooding", "Télérama"],
  sommelier: ["la maison Taittinger", "l'hôtel de Crillon", "le Meurice", "la Tour d'Argent", "le Plaza Athénée"],
  chocolatier: ["Pierre Hermé", "Jean-Paul Hévin", "la maison Lenôtre", "Patrick Roger", "Valrhona"],
  golf_pro: ["le Golf National", "le Golf de Saint-Cloud", "le Golf de Chantilly", "le Golf du Médoc", "le Golf de Morfontaine"],
  testeur_matelas: ["Bultex", "Tempur", "Simmons", "Emma", "Épéda"],
  chasseur_fantomes: ["le Bureau des phénomènes inexplicables", "l'agence Fantôme et Compagnie", "la Société d'étude des apparitions"],
  dresseur_licornes: ["les Écuries royales de Brocéliande", "le Haras des Licornes", "le parc Arc-en-Ciel"],
  sculpteur_beurre: ["la fromagerie Président", "le Salon de l'Agriculture", "le beurre Bordier", "Isigny Sainte-Mère", "le Concours général agricole"],
  traducteur_chats: ["un refuge de la SPA", "le café des Chats", "la fondation 30 Millions d'Amis", "la clinique Miaou"],
  crieur_public: ["la mairie de Paris", "l'office de tourisme de Bordeaux", "le marché de Rungis", "le Festival d'Avignon"],
  testeur_toboggans: ["Aquaboulevard", "le parc Astérix", "Disneyland Paris", "Center Parcs", "le Futuroscope"],
  consultant_prince: ["la maison Rothschild", "McKinsey", "Havas", "le cabinet Image Royale"],
  medium_tele: ["TF1", "M6", "C8", "W9", "Canal Plus"],
  paparazzi: ["Paris Match", "Closer", "Voici", "Gala", "l'agence Bestimage"],
  vendeur_douteux: ["Téléachat Express", "Cash Express", "la boutique Bonne Affaire", "la Foire de Paris"],
  recouvrement: ["Intrum", "Hoist Finance", "le cabinet Delta Recouvrement", "le cabinet Gaillard"],
  chasseur_primes: ["l'agence Bounty", "le cabinet Sigma Recherche", "l'agence Fugitif Réseau"],
  plombier: ["Engie Home Services", "Dalkia", "Idex", "Chauffage Rousseau et Fils", "Plomberie Express"],
  electricien: ["Spie", "Vinci Energies", "Engie Solutions", "Bouygues Énergies et Services", "Électricité Laurent et Fils"],
  menuisier: ["Lapeyre", "les Compagnons du Devoir", "Point P", "l'atelier Lefèvre", "l'ébénisterie de Montmartre"],
  boulanger: ["Paul", "Maison Kayser", "le Fournil de Pierre", "Poilâne", "la Brioche Dorée"],
  boucher: ["la boucherie Lafayette", "Carrefour Marché", "la boucherie Metzger", "Metro", "la maison Verot"],
  fleuriste: ["Interflora", "Monceau Fleurs", "Aquarelle", "Au Nom de la Rose", "la maison Lachaume"],
  mecano: ["Midas", "Norauto", "Renault Retail Group", "Speedy", "Feu Vert"],
  facteur: ["La Poste", "Chronopost", "Colissimo", "Geodis"],
  chauffeur_bus: ["la RATP", "Keolis", "Transdev", "SNCF Voyageurs", "Flixbus"],
  maraicher: ["Biocoop", "le marché de Rungis", "l'AMAP du Vexin", "la coopérative bio du Sud-Ouest"],
  bijoutier: ["Cartier", "Boucheron", "Chaumet", "Mauboussin", "la maison Mellerio"],
  couturier: ["les Galeries Lafayette", "Retouches Express", "la maison Lanvin", "l'atelier du Marais"],
  fromager: ["la maison Quatrehomme", "Androuet", "la fromagerie Barthélémy", "Lactalis", "Président"],
  apiculteur: ["la maison Famille Mary", "la coopérative des apiculteurs de Bretagne", "Miel de Provence", "Lune de Miel"],
  brasseur: ["la brasserie Gallia", "la brasserie de la Goutte d'Or", "Meteor", "Kronenbourg", "la brasserie Saint-Germain"],
  brocanteur: ["le marché aux puces de Saint-Ouen", "Drouot", "Emmaüs", "la brocante de Lille"],
  libraire: ["la Fnac", "Gibert Joseph", "Cultura", "la librairie Mollat", "la librairie Gallimard"],
  guide_tourisme: ["l'office de tourisme de Paris", "le château de Versailles", "le musée du Louvre", "Voyageurs du Monde", "Club Med"],
  hotesse_air: ["Air France", "Transavia", "easyJet", "Corsair", "Emirates"],
  animateur: ["l'UCPA", "les Francas", "la Ligue de l'enseignement", "Club Med", "la mairie de Rennes"],
  aide_domicile: ["Domidom", "Adhap Services", "Petits-fils", "l'ADMR", "la Mutualité Française"],
  educateur: ["les Apprentis d'Auteuil", "la Croix-Rouge française", "la Fondation Père Favron", "le conseil départemental"],
  installateur_solaire: ["Engie Green", "TotalEnergies Renewables", "Voltalia", "Enercoop", "Sunpower"],
  comptable: ["Deloitte", "KPMG", "EY", "PwC", "Mazars"],
  assistant_direction: ["LVMH", "Sanofi", "Capgemini", "L'Oréal", "Linklaters"],
  assureur: ["AXA", "Allianz", "MAIF", "Groupama", "la Société Générale"],
  ressources_humaines: ["Randstad", "Adecco", "ManpowerGroup", "Michael Page", "Hays"],
  urbaniste: ["la mairie de Paris", "la métropole de Lyon", "Grand Paris Aménagement", "Euroméditerranée", "Nexity"],
  geometre: ["le cabinet Geofit", "Axis Conseil", "Vinci Construction", "la mairie de Grenoble"],
  interprete: ["l'Union européenne", "l'ONU", "Berlitz", "le Parlement européen"],
  logisticien: ["Geodis", "Amazon Logistics", "DHL", "Kuehne et Nagel", "Gefco"],
  controleur_aerien: ["la Direction générale de l'aviation civile", "Eurocontrol", "Aéroports de Paris", "la DSNA"],
  organisateur_events: ["Havas Events", "Publicis Events", "GL Events", "l'agence Mariages de Rêve"],
  notaire: ["l'office notarial Dupuis", "l'étude de maître Berthier", "le cabinet Thibierge", "les Notaires de France"],
  lobbyiste: ["Havas Paris", "Burson Cohn et Wolfe", "le cabinet Image Sept", "Euro RSCG"],
  agent_artistes: ["l'agence Artmedia", "l'agence Adéquat", "l'agence Cinéart", "l'agence Dumont"],
  chef_orchestre: ["l'Orchestre de Paris", "l'Opéra de Paris", "l'Orchestre national de France", "la Philharmonie de Paris"],
  scenariste: ["Canal Plus", "Netflix France", "TF1", "Gaumont Télévision", "Mediawan"],
  guide_montagne: ["la Compagnie des guides de Chamonix", "la Compagnie des Alpes", "l'UCPA", "l'École nationale de ski et d'alpinisme"],
  viticulteur: ["le château Margaux", "le domaine de la Romanée-Conti", "la maison Taittinger", "le château Lafite", "le domaine Leflaive"],
  ong_humanitaire: ["Médecins Sans Frontières", "la Croix-Rouge", "Action contre la Faim", "Médecins du Monde", "Handicap International"],
  producteur_musical: ["Universal Music France", "Because Music", "Sony Music", "Warner Music", "le studio Ferber"],
  romancier: ["Gallimard", "Hachette", "Albin Michel", "Le Seuil", "Flammarion"],
  gestionnaire_fortune: ["Rothschild", "Lazard", "Edmond de Rothschild", "Amundi", "Natixis Wealth"],
  chasseur_tetes: ["Michael Page", "Robert Walters", "Spencer Stuart", "Korn Ferry", "Heidrick et Struggles"],
  negociateur_crise: ["le GIGN", "le ministère de l'Intérieur", "un cabinet de crise de Genève", "l'ONU"],
  restaurateur_art: ["le musée du Louvre", "le Centre de recherche et de restauration des musées de France", "l'atelier Mérimée", "la Fondation du patrimoine"],
  secouriste_montagne: ["le peloton de gendarmerie de haute montagne", "la Sécurité civile", "les secours en montagne de Chamonix", "les pompiers des Alpes"],
  coach_de_vie: ["l'institut Altitude", "le cabinet Excellis", "Mon Coach de Vie", "Coaching Corporation"],
  dresseur_cine: ["Gaumont", "les studios de Boulogne", "Pathé", "l'agence Cheval de Cinéma"],
  cascadeur_pro: ["Gaumont", "EuropaCorp", "les studios de Bry", "le bureau des cascadeurs", "Pinewood Studios"],
  chasseur_epaves: ["le Département de recherches archéologiques subaquatiques", "l'Ifremer", "la Fondation Cousteau", "la Comex", "Ocean Infinity"],
  poker_pro: ["Winamax", "PokerStars", "le Partouche Poker Tour", "le Cercle Clichy-Montmartre"],
  streamer_esport: ["Twitch", "YouTube", "Webedia", "Solary", "Karmine Corp"],
  coach: ["Basic-Fit", "Fitness Park", "Neoness", "Keep Cool", "Club Med Gym"],
  tennis: ["la Fédération française de tennis", "l'académie Mouratoglou", "le Tennis Club de Paris", "le Racing Club de France", "l'Open Sud de France"],
  boxe: ["la Fédération française de boxe", "le Boxing Club de Belleville", "le club de boxe de Marseille", "la team Sorbonne Boxe"],
  f1: ["Alpine Racing", "Prema Racing", "l'écurie du Mans", "ART Grand Prix", "Hitech Racing"],
  pilote_course: ["Alpine Racing", "Prema Racing", "l'écurie du Mans", "ART Grand Prix", "Hitech Racing"],
  ski: ["la Fédération française de ski", "l'équipe de France de ski", "le club des sports de Val d'Isère", "la Compagnie des Alpes", "l'École du ski français"],
  natation: ["la Fédération française de natation", "le Cercle des nageurs de Marseille", "le Racing Club de France", "l'INSEP"],
  danse: ["l'Opéra de Paris", "le Ballet de l'Opéra de Lyon", "le Ballet de Marseille", "la compagnie Käfig", "le théâtre du Châtelet"],
};
// carrières où le lieu de travail est un club avec une ville
const CLUB = { foot: 1, rugby: 1, sportpro: 1, cyclisme: 1, esport: 1 };
// carrières d'un métier déjà couvert par les familles de entreprises.js
const SEC = { finance: "finance", actuaire: "finance", consultant: "finance", tech: "tech", gamedev: "tech", ingenierie: "ingenierie", sante: "sante", dentiste: "sante", pharmacien: "sante", resto: "resto", patisserie: "resto", commerce: "commerce", btp: "btp", transport: "transport", media: "media", presse: "media", arts: "arts", droit: "droit" };

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// « la mairie de Lyon » devient « la mairie de Lyon » à l'intérieur d'une phrase, et « La mairie de Lyon » en début
function listFor(track) {
  if (SEC[track]) return S[SEC[track]];
  if (F[track]) return F[track];
  return null;
}

// retourne { boss, city, club } pour une carrière et un niveau
function bossFor(rng, track, level, illicit) {
  if (illicit) return { boss: pick(rng, E.PUNS) };
  if (CLUB[track]) {
    const LI = require("./lieux");
    const c = LI.clubFor(track, level, rng);
    if (c) return { boss: c[0], city: c[1], club: c[0] };
  }
  const l = listFor(track);
  if (l) return { boss: pick(rng, l) };
  return { boss: pick(rng, E.GENERAL) };
}

// titres qui parlent d'une sélection nationale ou d'une distinction, qu'on ne rattache pas à un club
const NO_CLUB_TITLE = /équipe nationale|xv national|ballon|légende|champion|numéro|vainqueur|médaillé/i;
// « Vedette nationale » devient « Vedette nationale du club de Toulouse »
function titleFor(track, level, base, city) {
  if (!CLUB[track] || !city) return base;
  if (NO_CLUB_TITLE.test(base) && !/^vedette/i.test(base)) return base;
  if (track === "cyclisme" || track === "esport" || /club/i.test(base)) return base;
  const art = /^[AEIOUYÉÈÊH]/.test(city) ? "d'" : "de ";
  return base + " du club " + art + city;
}

// applique employeur et titre au poste du joueur
function apply(p, T, rng, level, given) {
  const r = given && given.boss ? given : bossFor(rng, p.job.track, level, !!T.illicit);
  p.job.boss = r.boss;
  p.job.city = r.city || undefined;
  p.job.club = r.club || undefined;
  p.job.title = titleFor(p.job.track, level, T.levels[level][0], p.job.city);
}

// « chez Carrefour », « à l'Éducation nationale », « au club Stade Toulousain »
function chez(track, boss) {
  if (!boss) return "";
  if (track === "cyclisme" || track === "esport") return "dans l'équipe " + boss;
  if (CLUB[track]) return "au club " + boss;
  if (/^le /.test(boss)) return "au " + boss.slice(3);
  if (/^les /.test(boss)) return "aux " + boss.slice(4);
  if (/^la /.test(boss)) return "à la " + boss.slice(3);
  if (/^l'/.test(boss)) return "à l'" + boss.slice(2);
  if (/^une? /.test(boss)) return "dans " + boss;
  if (/^ton /.test(boss)) return "dans " + boss;
  return "chez " + boss;
}

module.exports = { chez, bossFor, titleFor, apply, CLUB, listFor, F, SEC };
