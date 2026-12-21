"use strict";
// Métiers d'entrée pour chaque grande voie, accessibles dès 16 ans, pour que l'apprentissage, les stages et les premiers emplois
// restent toujours dans le domaine choisi. Chaque échelle monte avec le diplôme.
// Tous les textes évitent les deux-points.
module.exports = {
  labo: { l: "Laboratoire et analyses", ic: "🧪", edu: 0, age: 16, stat: "intel", stress: 1, levels: [["Aide de laboratoire", 17000], ["Technicien de laboratoire", 26000], ["Ingénieur d'études", 43000], ["Responsable de plateau technique", 64000]], gate: [0, 2, 4, 5] },
  meteo: { l: "Météo et observatoires", ic: "🔭", edu: 0, age: 16, stat: "intel", stress: 1, levels: [["Opérateur d'observatoire", 17500], ["Technicien météo", 27000], ["Prévisionniste", 41000], ["Chef de station scientifique", 60000]], gate: [0, 2, 4, 5] },
  clerc_droit: { l: "Greffe et cabinets juridiques", ic: "📜", edu: 0, age: 16, stat: "intel", stress: 1, levels: [["Stagiaire de cabinet", 16000], ["Clerc d'avocat", 24000], ["Juriste", 39000], ["Responsable juridique", 62000]], gate: [0, 2, 4, 5] },
  cabinet_pol: { l: "Cabinets et assemblées", ic: "🏛️", edu: 0, age: 16, stat: "charme", stress: 2, levels: [["Stagiaire parlementaire", 15500], ["Assistant parlementaire", 24000], ["Chargé de mission", 38000], ["Directeur de cabinet", 72000]], gate: [0, 2, 4, 5] },
  aide_soin: { l: "Hôpitaux et soins", ic: "🏥", edu: 0, age: 16, stat: "bonte", stress: 3, levels: [["Brancardier", 17000], ["Aide-soignant", 22500], ["Infirmier", 31500], ["Cadre de santé", 47000]], gate: [0, 1, 3, 4] },
  prepa_pharma: { l: "Pharmacie d'officine", ic: "💊", edu: 0, age: 16, stat: "intel", stress: 1, levels: [["Rayonniste en pharmacie", 16500], ["Préparateur en pharmacie", 23000], ["Pharmacien adjoint", 52000]], gate: [0, 2, 5] },
  cadet_defense: { l: "Préparation militaire et engagement", ic: "🎖️", edu: 0, age: 16, stat: "courage", stress: 2, danger: 1, levels: [["Cadet de la défense", 14500], ["Engagé volontaire", 21500], ["Sous-officier", 30000], ["Adjudant-chef", 39000]], gate: [0, 0, 1, 2] },
  agent_securite: { l: "Sécurité privée", ic: "🛡️", edu: 0, age: 18, stat: "courage", stress: 2, levels: [["Agent de sécurité", 18500], ["Chef d'équipe sécurité", 26000], ["Responsable de site", 40000], ["Directeur de la sûreté", 72000]], gate: [0, 0, 2, 4] },
  gestion_admin: { l: "Gestion et administration", ic: "🗂️", edu: 0, age: 16, stat: "intel", stress: 1, levels: [["Assistant administratif", 17500], ["Gestionnaire", 25500], ["Contrôleur de gestion", 41000], ["Directeur administratif et financier", 80000]], gate: [0, 2, 4, 5] },
  paroisse: { l: "Paroisses et lieux de culte", ic: "⛪", edu: 0, age: 16, stat: "bonte", stress: 1, levels: [["Sacristain", 14000], ["Animateur pastoral", 21000], ["Responsable de communauté", 33000], ["Aumônier", 46000]], gate: [0, 1, 3, 4] },
  edition: { l: "Édition et rédaction", ic: "📚", edu: 0, age: 16, stat: "creatif", stress: 1, levels: [["Stagiaire de rédaction", 15000], ["Assistant d'édition", 23000], ["Éditeur", 37000], ["Directeur éditorial", 70000]], gate: [0, 2, 4, 5] },
  support_it: { l: "Support et systèmes informatiques", ic: "🖥️", edu: 0, age: 16, stat: "intel", stress: 2, levels: [["Technicien de support", 19000], ["Administrateur systèmes", 31000], ["Ingénieur réseaux", 46000], ["Directeur des systèmes d'information", 88000]], gate: [0, 2, 4, 5] },
};
