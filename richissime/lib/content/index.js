// Charge les fichiers de scènes listés ici. Un fichier absent de la liste est ignoré, ce qui évite qu'un ancien fichier resté dans le dépôt provoque des doublons.
const fs = require("fs");
const path = require("path");
const FILES = [
  "10_vie_et_chocs.js",
  "20_jeunesse_ecole.js",
  "30_adulte_senior_metiers.js",
  "40_crime_justice_casino.js",
  "50_amour_sante_monde_sagas.js",
  "60_carrieres_exceptionnelles.js",
  "70_variantes_evenements.js",
  "80_echos.js",
  "82_proches.js",
  "84_plans.js",
];
const kit = require("../kit");
const { ev, flash, O, C, D } = kit;

ev("annee_tranquille", {
  chainOnly: true, once: false, tags: ["calme"], ic: "🌤️",
  t: "Une année sans grand événement. Les saisons passent, tu observes la vie autour de toi.",
  c: [
    D("Profiter de la routine", "☕", "Tu savoures le calme. Il y a des années comme ça.", { bonheur: 2 }),
    D("Tenter quelque chose de nouveau", "✨", "Tu essaies une nouveauté. Ça ne change pas ta vie, mais ça amuse.", { creatif: 2, bonheur: 1 }),
  ],
});

FILES.forEach((f) => require(path.join(__dirname, f)));
module.exports = kit;
