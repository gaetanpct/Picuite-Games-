// Charge les fichiers de choix de vie listés ici. Un fichier absent de la liste est ignoré, ce qui évite qu'un ancien fichier resté dans le dépôt provoque des doublons.
const fs = require("fs");
const path = require("path");
const FILES = [
  "10_vie_ecole_amour_argent.js",
  "20_lunaire_senior_richesse.js",
  "30_extremes_parcours.js",
  "40_options_professionnelles.js",
  "50_variantes_et_projets.js",
  "70_pouvoir_et_politique.js",
  "71_carrieres_exception.js",
  "72_ages_et_reactions.js",
  "80_metiers_scene.js",
  "81_metiers_sport.js",
  "82_metiers_bureau.js", "83_metiers_terrain.js", "84_metiers_ombre.js", "85_echelons.js", "86_retard.js",
];
FILES.forEach((f) => require(path.join(__dirname, f)));
