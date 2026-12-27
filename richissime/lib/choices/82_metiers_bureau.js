// ============================================================
// Les choix propres à chaque métier de bureau, de la blouse au conseil d'administration.
// Chaque métier a au moins dix choix écrits pour lui, avec ses échelons, ses suites et ses conséquences durables.
// Voir M dans prokit.js pour le format. Les textes évitent les deux-points.
// ============================================================
const { M } = require("../prokit");

// ---------- Santé ----------
{
  const t = M("sante");
  t("garde_nuit", "🌙", "Tenir une garde de nuit", "Douze heures dans un service plein, une sonnette qui ne s'arrête pas et un café qui refroidit à chaque appel.", [0, 1], [0.55, "prudent"],
    ["Tu tiens ton service avec calme. Une patiente âgée te remercie à l'aube et la cadre te propose un poste fixe.", { $: "s0.08", bonheur: 3, P: [3, 3, 3, 2], flag: { san_confiance: 5 } }],
    ["Tu enchaînes les soins sans accroc majeur. Tu rentres épuisé et fier.", { P: [2, 1, 1, 3] }],
    ["Tu te trompes de bracelet sur un patient. Rien de grave, mais la déclaration d'incident est longue.", { bonheur: -4, repute: -1, P: [0, 0, -2, 4], flag: { san_erreur: 5 } }]);
  t("erreur_medicale", "⚠️", "Déclarer une erreur médicale", "Une dose mal calculée, un patient surveillé de près et une conscience qui ne dort pas.", [1, 4], [0.55, "honnete"],
    ["Tu déclares l'incident et en parles au patient. La transparence te vaut le respect du service.", { honnete: 4, repute: 2, bonheur: 2, P: [2, 3, 3, 2] }],
    ["Tu consignes l'erreur discrètement dans le dossier. Rien n'est caché, mais rien n'est dit.", { honnete: -1, P: [0, 0, 0, 3] }],
    ["Tu caches l'erreur. Elle est découverte trois mois plus tard et la direction ouvre une enquête.", { $: "-s0.15", honnete: -4, repute: -6, bonheur: -6, P: [-2, -3, -6, 7], flag: { san_erreur: 5 } }], { req: "san_erreur", w: 9 });
  t("patient_difficile", "😤", "Calmer un patient agressif", "Un homme exige un traitement immédiat en insultant l'équipe. Les autres patients regardent.", [0, 3], [0.5, "charme"],
    ["Tu lui parles doucement jusqu'à ce qu'il pleure d'épuisement. Il s'excuse et tu le prends en charge.", { bonheur: 3, repute: 2, P: [3, 3, 3, 1] }],
    ["Tu appelles la sécurité qui le raccompagne. L'ambiance du service se tend un moment.", { P: [1, 1, 0, 3] }],
    ["Tu te laisses entraîner dans une dispute verbale. La direction t'adresse un avertissement.", { bonheur: -4, repute: -2, P: [0, -1, -2, 4] }]);
  t("urgence_vitale", "🚑", "Prendre la décision d'une urgence vitale", "Un arrêt cardiaque, trois secondes pour choisir entre deux gestes et une équipe qui te regarde.", [1, 4], [0.5, "intel"],
    ["Ton geste est le bon. Le patient revient, l'équipe applaudit en silence. Ton nom est cité en réunion de service.", { $: "s0.1", repute: 5, bonheur: 6, P: [4, 4, 6, 4], flag: { san_sauveur: 6 } }],
    ["Tu fais ce qu'il fallait, le patient survit avec des séquelles. Tu regardes longtemps ta paillasse vide ensuite.", { bonheur: -2, P: [3, 2, 2, 5] }],
    ["Tu hésites une seconde de trop. Le patient décède et le débriefing est dur.", { bonheur: -8, P: [0, -1, -2, 6], flag: { san_deuil: 6 } }]);
  t("deuil_patient", "🕯️", "Encaisser la perte d'un patient", "Tu l'as soigné pendant des mois. Il est mort un mardi, la veille de son anniversaire.", [0, 4], [0.5, "bonte"],
    ["Tu assistes à ses obsèques et parles à sa famille. Tu gardes cette part d'humanité qui fait de toi un bon soignant.", { bonte: 3, bonheur: -2, P: [2, 3, 3, 2] }],
    ["Tu continues à travailler comme si de rien n'était. Le chagrin se remet en route une nuit au calme.", { bonheur: -4, P: [0, 0, 0, 4] }],
    ["Tu t'effondres dans un couloir. La cadre t'accorde une semaine de congé et un entretien avec le psychologue.", { bonheur: -5, sante: -2, P: [-1, 0, 0, 5] }], { req: "san_deuil", w: 9 });
  t("garde_epidemie", "🦠", "Gérer un pic épidémique", "Les lits sont pleins, les masques manquent et l'équipe est à bout depuis trois semaines.", [1, 4], [0.5, "courage"],
    ["Tu tiens le service avec un moral de fer. Les familles te remercient par un mot sur la porte du bureau.", { $: "s0.25", sante: -3, repute: 4, bonheur: 3, P: [4, 4, 6, 6], flag: { san_epidemie: 7 } }],
    ["Tu tiens bon et tombes malade à la fin du pic. Dix jours de repos forcé.", { sante: -6, P: [2, 2, 3, 6] }],
    ["Tu craques en plein service. La direction t'envoie en congé et trois collègues te remplacent à la volée.", { sante: -6, bonheur: -6, P: [-1, 0, -1, 7] }]);
  t("cabinet_installe", "🩺", "T'installer en cabinet", "Un local au rez-de-chaussée, une plaque à visser et soixante patients inscrits sur une liste d'attente.", [2, 4], [0.5, "ambition"],
    ["Tu rénoves ton cabinet avec goût, les patients arrivent par le bouche à oreille. Tu embauches une secrétaire dès la deuxième année.", { $: "s0.3", bonheur: 4, P: [3, 5, 5, 2], flag: { san_cabinet: 7 } }],
    ["Tu tiens ton cabinet à flot, avec des journées longues et un agenda qui déborde.", { $: "s0.1", sante: -2, P: [2, 3, 2, 4] }],
    ["Un voisin ouvre un cabinet concurrent à côté. Tu perds un tiers de ta clientèle en six mois.", { $: "-s0.15", bonheur: -4, P: [0, -1, -1, 4] }]);
  t("plainte_patient", "⚖️", "Répondre à une plainte d'un patient", "Une famille conteste ton diagnostic. L'ordre des médecins t'envoie un courrier recommandé.", [2, 4], [0.5, "prudent"],
    ["Ton dossier est irréprochable et l'ordre classe l'affaire. Tu sors de cette épreuve avec plus de rigueur.", { honnete: 2, P: [2, 1, 3, 3] }],
    ["Tu obtiens un arrangement avec l'assurance. L'affaire coûte, mais elle est close.", { $: "-s0.1", P: [0, 0, 0, 4] }],
    ["L'ordre te sanctionne d'un blâme. Ta réputation en pâtit et tes patients se posent des questions.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -5, 6] }]);
  t("bloc_operatoire", "🔪", "Opérer un cas désespéré", "Une patiente de quarante ans, une tumeur mal placée, dix heures d'intervention et peu de chances.", [3, 4], [0.45, "intel"],
    ["L'opération réussit au-delà de tout espoir. La patiente t'envoie chaque Noël une carte avec ses enfants.", { $: "s0.3", repute: 6, bonheur: 7, P: [5, 4, 8, 5], flag: { san_miracle: 8 } }],
    ["L'opération est un succès partiel. La patiente vivra mais avec des séquelles.", { $: "s0.1", repute: 2, P: [3, 3, 3, 5] }],
    ["La patiente ne se réveille pas. Tu rentres chez toi le silence dans les mains.", { bonheur: -9, P: [-1, -1, -2, 7], flag: { san_deuil: 6 } }]);
  t("professeur_medecine", "🎓", "Transmettre à une nouvelle génération", "Tu accompagnes vingt internes en visite, entre deux urgences et un séminaire.", [3, 4], [0.55, "bonte"],
    ["Tes internes apprennent plus par ta façon d'être que par tes cours. L'un d'eux dira dans dix ans qu'il a choisi la médecine à cause de toi.", { $: "s0.1", bonheur: 6, repute: 3, P: [3, 5, 5, 0] }],
    ["Tu enseignes comme tu peux, entre deux urgences. Les internes te trouvent distant mais compétent.", { P: [2, 2, 2, 2] }],
    ["Un interne se plaint d'un mot déplacé. La faculté ouvre une enquête interne.", { repute: -3, bonheur: -3, P: [-1, -1, -3, 4] }]);
  t("revolution_soin", "💡", "Lancer un protocole de soins nouveau", "Tu proposes une méthode qui réduit les hospitalisations. Les confrères sont partagés.", [3, 4], [0.45, "creatif"],
    ["Le protocole est adopté par trois hôpitaux. Les revues spécialisées te citent comme pionnier.", { $: "s0.4", repute: 6, P: [5, 5, 8, 2], promote: true }],
    ["Le protocole est testé dans un seul service, avec succès. Il faudra des années pour s'étendre.", { P: [3, 3, 3, 2] }],
    ["Une étude montre des limites. Le protocole est suspendu et tes détracteurs s'enhardissent.", { repute: -4, bonheur: -4, P: [0, -1, -3, 4] }]);
}

// ---------- Droit ----------
{
  const t = M("droit");
  t("premier_dossier", "📁", "Plaider ton premier dossier", "Une affaire de voisinage, un juge sans sourire et trois dossiers mal rangés dans une serviette trop petite.", [0, 1], [0.45, "charme"],
    ["Tu gagnes sans éloquence ni éclat, grâce à une pièce que tu es le seul à avoir lue. Ton patron hausse un sourcil approbateur.", { $: "s0.1", repute: 2, P: [4, 3, 3, 1], flag: { droit_pied: 4 } }],
    ["Tu perds avec honneur. Le juge te félicite sur la forme.", { P: [2, 1, 1, 2] }],
    ["Tu confonds deux dossiers et plaides pour la mauvaise partie pendant dix minutes. L'audience en parle encore.", { bonheur: -5, repute: -2, P: [0, 0, -3, 3] }]);
  t("client_coupable", "🤐", "Défendre un client que tu crois coupable", "Il jure son innocence, tu sais lire entre les lignes. Le dossier est mince, la presse gronde.", [1, 4], [0.5, "honnete"],
    ["Tu défends le droit à un procès équitable avec tout ton talent. Tu obtiens une peine juste, ni plus ni moins.", { $: "s0.2", honnete: 2, repute: 3, P: [3, 3, 4, 3] }],
    ["Tu obtiens l'acquittement sur un vice de forme. Le client est libre, tu as la nausée.", { $: "s0.4", honnete: -2, repute: 1, P: [2, 2, 1, 4], flag: { droit_cynique: 6 } }],
    ["Tu abandonnes l'affaire en cours de route. Le client est furieux et le barreau te convoque.", { $: "-s0.1", repute: -4, bonheur: -3, P: [-1, -2, -3, 5] }]);
  t("clerc_pause", "🖋️", "Rédiger un acte sans erreur", "Quarante pages de clauses, un signataire pressé et deux témoins qui attendent depuis une heure.", [0, 1], [0.55, "prudent"],
    ["Tu repères une contradiction avant la signature et la fais corriger. Le notaire te remercie le soir.", { $: "s0.08", P: [4, 2, 3, 1], flag: { droit_oeil: 4 } }],
    ["L'acte est correct, sans éclat. Il est signé en vingt minutes.", { P: [2, 1, 0, 1] }],
    ["Une faute de date invalide une clause. Il faut refaire l'acte, le client râle.", { $: "-s0.03", bonheur: -3, P: [0, 0, -2, 3] }]);
  t("honoraires", "💶", "Fixer tes honoraires", "Le client est pauvre, l'affaire est lourde, le cabinet compte. Il va falloir choisir.", [1, 4], [0.5, "bonte"],
    ["Tu proposes un forfait réduit et une aide judiciaire. Le client pleure de reconnaissance et gagne.", { $: "-s0.03", bonte: 2, repute: 3, bonheur: 4, P: [2, 4, 4, 1] }],
    ["Tu appliques le tarif habituel. Le client paie à la hâte, sans amertume.", { $: "s0.15", P: [1, 1, 1, 1] }],
    ["Tu gonfles la note. Le client conteste et l'ordre des avocats te rappelle à l'ordre.", { $: "-s0.05", honnete: -2, repute: -4, P: [-1, -1, -4, 4] }]);
  t("affaire_mediatique", "📺", "Prendre une affaire médiatique", "Un client célèbre, une affaire explosive, des caméras jour et nuit devant le tribunal.", [2, 4], [0.45, "charme"],
    ["Tu domines l'audience et inverses la tendance. Les journaux parlent de ton « art de la plaidoirie ».", { $: "s0.5", repute: 6, P: [4, 5, 8, 5], flag: { droit_star: 7 } }],
    ["Tu plaides honorablement. L'affaire se règle à l'amiable, à ta satisfaction.", { $: "s0.2", repute: 2, P: [2, 3, 3, 4] }],
    ["Une déclaration maladroite à la presse te retourne l'opinion. Le client change d'avocat.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -5, 6] }]);
  t("conflit_associes", "🥊", "Gérer un conflit entre associés", "Deux associés se disputent le dossier d'un gros client. Tu es pris au milieu.", [2, 4], [0.5, "sociable"],
    ["Tu proposes une répartition équitable. Le cabinet retrouve sa paix et ta voix compte désormais.", { $: "s0.15", repute: 3, P: [2, 5, 4, 2] }],
    ["Tu te tiens à l'écart. Ils se réconcilient sans toi, un peu trop vite.", { P: [0, 1, 0, 3] }],
    ["Tu prends parti. L'un des associés te vouera une rancune de dix ans.", { repute: -3, bonheur: -3, P: [0, -3, -2, 4], flag: { droit_rancune: 8 } }]);
  t("erreur_prescription", "⏳", "Gérer une prescription dépassée", "Tu as oublié de déposer un acte avant l'échéance. Le client perd son droit à agir.", [1, 4], [0.5, "honnete"],
    ["Tu avoues l'erreur au client et à ton assureur. Tu es couvert, le client dédommagé, et ton honnêteté est reconnue.", { $: "-s0.08", honnete: 4, repute: 1, P: [1, 1, 1, 3] }],
    ["Tu tentes de rattraper l'erreur dans le dos du client. Le juge n'est pas dupe.", { $: "-s0.15", honnete: -3, repute: -4, P: [-1, -1, -3, 5], flag: { droit_faute: 6 } }],
    ["Le client s'en aperçoit tout seul. Il porte plainte contre toi.", { $: "-s0.25", honnete: -3, repute: -6, bonheur: -6, P: [-2, -3, -6, 7], flag: { droit_faute: 6 } }]);
  t("pro_bono", "🕊️", "Défendre une cause sans honoraires", "Une association de locataires menacés d'expulsion t'appelle. Le cabinet n'y voit aucun intérêt.", [1, 4], [0.5, "bonte"],
    ["Tu gagnes l'affaire. Soixante familles gardent leur logement et le quartier te surnomme « maître Robin ».", { bonte: 3, repute: 5, bonheur: 6, P: [3, 5, 7, 2] }],
    ["Tu obtiens un délai de six mois. Les locataires te sont reconnaissants, le cabinet plus tiède.", { bonheur: 3, P: [2, 3, 3, 2] }],
    ["Tu perds l'affaire. Les locataires s'inclinent, tu en gardes un poids sur le cœur.", { bonheur: -4, P: [0, 1, 0, 3] }]);
  t("associe_nomination", "🤝", "Briguer une place d'associé", "Le cabinet cherche un nouvel associé. Trois candidats, un vote, des années de dossiers à présenter.", [2, 4], [0.45, "ambition"],
    ["Tu es élu associé à l'unanimité. Ton nom rejoint la plaque en laiton à l'entrée du cabinet.", { $: "s0.6", repute: 4, bonheur: 6, P: [3, 5, 5, 3], promote: true }],
    ["Tu es élu après un second tour serré. Ton amertume s'efface sous les félicitations.", { $: "s0.35", P: [2, 3, 3, 3] }],
    ["Tu es battu par un confrère plus âgé. Tu rumines un an avant de changer de cabinet.", { bonheur: -6, P: [0, -2, -1, 3] }], { req: "droit_pied", w: 6 });
  t("grand_proces", "🏛️", "Plaider le procès du siècle", "Dix mille pièces, trois semaines d'audience et un pays suspendu à ta voix.", [3, 4], [0.45, "charme"],
    ["Ta plaidoirie finale est citée dans les facultés de droit. Le verdict suit ta thèse presque mot pour mot.", { $: "s1", repute: 9, bonheur: 8, P: [5, 5, 10, 4], promote: true, pub: "📣 $nom remporte le procès du siècle." }],
    ["Le verdict est mitigé. Tu obtiens des dommages, pas toute la reconnaissance que tu espérais.", { $: "s0.4", repute: 3, P: [3, 4, 4, 5] }],
    ["Tu perds le procès sur une pièce écartée. La presse te traite d'avocat fini.", { repute: -5, bonheur: -7, P: [-1, -2, -5, 6] }], { req: "droit_star", w: 6 });
}

// ---------- Informatique ----------
{
  const t = M("tech");
  t("premier_bug", "🐞", "Corriger un bug mystérieux", "Une fonction qui plante une fois sur mille, des logs inutiles et trois cafés refroidis.", [0, 1], [0.5, "intel"],
    ["Tu trouves un décalage d'horloge dans une bibliothèque. Le correctif est trois lignes, ton chef t'offre un déjeuner.", { $: "s0.08", P: [4, 3, 3, 1], flag: { tech_oeil: 4 } }],
    ["Tu contournes le bug sans le comprendre. Il reviendra.", { P: [2, 0, 0, 2] }],
    ["Ton correctif casse deux autres fonctions. L'équipe passe la nuit à réparer et te regarde avec bienveillance.", { bonheur: -4, repute: -2, P: [0, -1, -3, 4] }]);
  t("revue_code", "🔍", "Subir une revue de code sévère", "Un collègue senior commente chaque ligne de ton premier projet. Trente-quatre remarques.", [0, 2], [0.5, "prudent"],
    ["Tu prends chaque remarque comme un cours gratuit. Tu progresses de deux niveaux en un mois.", { P: [5, 3, 3, 1] }],
    ["Tu corriges ce qu'il faut, tu enrages sur le reste. L'équipe respecte ta persévérance.", { P: [3, 1, 1, 2] }],
    ["Tu te braques et réponds sèchement. La relation se refroidit et ton projet est repris par un autre.", { bonheur: -4, repute: -2, P: [0, -2, -2, 3] }]);
  t("dette_technique", "🧱", "Gérer la dette technique", "Un vieux module que personne n'ose toucher, trois fois plus de bugs chaque année.", [1, 3], [0.5, "prudent"],
    ["Tu obtiens un trimestre pour tout réécrire. Le module devient un modèle et les bugs fondent.", { $: "s0.12", repute: 3, P: [5, 4, 5, 2], flag: { tech_refonte: 6 } }],
    ["Tu proposes des correctifs petits et réguliers. Rien de spectaculaire, mais ça tient.", { P: [3, 2, 2, 1] }],
    ["Tu entames la réécriture sans accord. Elle prend neuf mois, le chef de projet est furieux.", { repute: -3, bonheur: -4, P: [1, -2, -2, 5] }]);
  t("astreinte", "📟", "Tenir une astreinte de week-end", "Un week-end de garde, un téléphone sur la table de nuit et une plateforme qui ne dort jamais.", [1, 3], [0.5, "prudent"],
    ["Le week-end est calme. Tu cuisines, tu lis, tu dors et reçois une prime pour avoir été disponible.", { $: "s0.03", bonheur: 3, P: [1, 1, 1, 0] }],
    ["Une alerte à deux heures du matin t'oblige à rebooter un serveur. Tu te recouches vite.", { P: [2, 1, 1, 3] }],
    ["Un incident majeur te cloue devant l'écran pendant trente heures. Tu sauves la plateforme, tu perds ton week-end.", { $: "s0.05", sante: -3, repute: 3, P: [3, 3, 5, 6] }]);
  t("startup_proposition", "🚀", "Rejoindre une startup", "Une jeune pousse t'offre des parts et un titre de directeur technique. Le salaire est moitié moindre.", [1, 3], [0.45, "ambition"],
    ["La startup lève dix millions. Tes parts valent soudain dix fois ce que tu avais imaginé.", { $: "s1.5", bonheur: 5, repute: 3, P: [4, 5, 6, 4], flag: { tech_startup: 7 } }],
    ["La startup tient trois ans sans lever. Tu repars avec de l'expérience et un salaire correct.", { $: "s0.15", P: [4, 3, 2, 4] }],
    ["La startup ferme au bout de dix-huit mois. Tes parts ne valent plus rien et ton salaire s'est arrêté trois mois avant.", { $: "-s0.3", bonheur: -6, P: [2, 1, -1, 5] }]);
  t("incident_securite", "🛡️", "Découvrir une faille de sécurité", "Une faille dans l'authentification. Si elle est exploitée, des millions d'utilisateurs sont en danger.", [1, 4], [0.55, "honnete"],
    ["Tu signales immédiatement et corriges la faille avant toute exploitation. La direction t'offre une prime.", { $: "s0.15", honnete: 3, repute: 5, P: [4, 3, 6, 4], flag: { tech_securite: 6 } }],
    ["Tu corriges sans rien dire. La faille disparaît, mais ton équipe ne l'apprendra jamais.", { honnete: -1, P: [2, 0, 1, 2] }],
    ["Tu attends le bon moment pour en parler. Un pirate l'exploite avant et ton entreprise est attaquée.", { $: "-s0.15", honnete: -3, repute: -6, bonheur: -6, P: [-2, -2, -6, 8] }]);
  t("conflit_produit", "🤼", "Arbitrer entre produit et technique", "Le directeur produit veut une fonction en deux semaines. Elle en demande dix si on veut qu'elle tienne.", [2, 4], [0.5, "courage"],
    ["Tu proposes une version réduite mais solide en quatre semaines. Tout le monde se retrouve dans le compromis.", { $: "s0.15", repute: 3, P: [4, 4, 4, 3] }],
    ["Tu cèdes sur le délai. La fonction sort à temps, avec des bugs qui coûteront deux fois plus à réparer.", { P: [0, 1, 0, 4] }],
    ["Tu refuses. Le directeur produit passe au-dessus de toi et la fonction est livrée sans ton accord.", { bonheur: -3, repute: -3, P: [0, -2, -2, 5] }]);
  t("open_source", "🌐", "Publier ton projet en open source", "Un outil que tu as écrit un soir de pluie. Le publier est aussi une façon de s'exposer.", [1, 4], [0.45, "creatif"],
    ["Le projet décolle. Des milliers de développeurs l'utilisent et une grande entreprise te contacte.", { $: "s0.3", repute: 5, P: [5, 5, 7, 2], flag: { tech_libre: 6 } }],
    ["Une poignée d'utilisateurs se manifeste et envoie des correctifs. Tu y prends goût.", { bonheur: 3, P: [3, 3, 3, 1] }],
    ["Personne ne regarde. Ton projet dort sur un dépôt vide et tu l'oublies doucement.", { bonheur: -2, P: [1, 0, 0, 0] }]);
  t("licenciement_equipe", "📉", "Annoncer des licenciements à ton équipe", "La direction impose de réduire l'équipe de moitié. Tu dois dire à six personnes que leur poste disparaît.", [2, 4], [0.5, "courage"],
    ["Tu leur parles en face, un par un, avec des solutions concrètes. Ils partent déçus mais respectés.", { honnete: 2, repute: 2, bonheur: -3, P: [1, 3, 3, 4] }],
    ["Tu laisses les RH faire. L'équipe te reproche ta froideur.", { repute: -2, bonheur: -2, P: [0, -2, -2, 3] }],
    ["Tu évites le sujet. La nouvelle fuite et deux membres clés démissionnent avant même l'annonce.", { repute: -4, bonheur: -5, P: [-1, -3, -3, 5] }]);
  t("licorne_tech", "🦄", "Mener l'introduction en bourse", "Cinq ans de travail, un milliard de valorisation et une sonnerie de bourse à actionner devant les caméras.", [3, 4], [0.4, "ambition"],
    ["L'introduction est un triomphe. Tes parts font de toi un multimillionnaire et ton visage est dans tous les journaux d'affaires.", { $: "s3", repute: 8, bonheur: 7, P: [4, 5, 9, 5], promote: true, pub: "📣 $nom fait entrer sa licorne en bourse." }],
    ["L'introduction se passe correctement. Le cours oscille, la presse se partage.", { $: "s0.6", repute: 3, P: [3, 4, 4, 5] }],
    ["L'introduction est reportée et la startup perd un tiers de sa valeur. Les investisseurs murmurent.", { $: "-s0.1", repute: -3, bonheur: -5, P: [0, -1, -2, 7] }], { req: "tech_startup", w: 6 });
}

// ---------- Finance ----------
{
  const t = M("finance");
  t("premier_ordre", "📈", "Passer ton premier ordre en salle de marché", "Un écran vert, un autre rouge, un chef de table qui compte les secondes entre deux phrases.", [0, 1], [0.5, "intel"],
    ["Ton ordre est exécuté au meilleur prix. Le chef te fait un signe de tête qui vaut médaille.", { $: "s0.1", P: [4, 3, 3, 3], flag: { fin_marche: 4 } }],
    ["L'ordre passe sans éclat. Tu respires, tu recommences.", { P: [2, 1, 0, 2] }],
    ["Tu inverses achat et vente. Le trader senior rattrape l'erreur en dix secondes et te toise.", { $: "-s0.03", bonheur: -4, repute: -2, P: [0, 0, -3, 4] }]);
  t("position_risquee", "🎲", "Prendre une position risquée", "Un pari à gros levier sur une devise. Si tu as raison, ton bonus double. Si tu as tort, le désk saigne.", [1, 3], [0.45, "courage"],
    ["Le pari paie. Ton bonus explose et la direction te propose une promotion.", { $: "s0.8", repute: 4, P: [3, 4, 5, 6], flag: { fin_gain: 6 } }],
    ["Tu sors de la position sans gain ni perte. Tu respires profondément.", { P: [1, 1, 0, 5] }],
    ["Le marché se retourne. Tu perds trois millions et la gestion des risques te convoque.", { $: "-s0.4", repute: -5, bonheur: -7, P: [-2, -2, -5, 8], flag: { fin_perte: 6 } }]);
  t("delit_initie", "🤫", "Refuser une information privilégiée", "Un ami d'un groupe coté te souffle une annonce à venir. Il suffirait d'acheter avant.", [1, 4], [0.55, "honnete"],
    ["Tu refuses de profiter de l'information et préviens la conformité. Ton éthique est inscrite dans ton dossier.", { honnete: 4, repute: 2, P: [2, 3, 3, 3] }],
    ["Tu gardes l'information pour toi sans agir. L'angoisse t'empêche de dormir plusieurs nuits.", { bonheur: -3, P: [0, 0, 0, 5] }],
    ["Tu achètes. Le gain est énorme, mais le régulateur remonte la piste six mois plus tard.", { $: "s0.6", honnete: -5, repute: -3, P: [-1, -2, -3, 8], flag: { fin_enquete: 8 } }]);
  t("enquete_regulateur", "🕵️", "Affronter l'enquête du régulateur", "Deux enquêteurs t'attendent un matin à ton bureau. Ils connaissent tes dates d'achat par cœur.", [1, 4], [0.45, "prudent"],
    ["Tu coopères, expliques, fournis les documents. L'affaire se règle par une amende et un blâme.", { $: "-s0.3", honnete: 2, repute: -3, bonheur: -5, P: [0, -1, -3, 6] }],
    ["Ton avocat obtient un classement pour vice de forme. Tu t'en tires de justesse, avec un frisson tenace.", { $: "-s0.1", bonheur: -3, P: [0, 0, -2, 5] }],
    ["Tu es condamné. Prison avec sursis, interdiction d'exercer cinq ans et un nom dans tous les journaux.", { $: "-s0.6", prison: 1, honnete: -3, repute: -9, bonheur: -9, P: [-3, -4, -9, 9], fire: true }], { req: "fin_enquete", w: 10 });
  t("krach", "💥", "Traverser un krach boursier", "Les écrans virent au rouge, les téléphones sonnent et la salle devient silencieuse en dix minutes.", [1, 4], [0.5, "courage"],
    ["Tu te couvres à temps et profites du rebond. Ton bonus est l'un des rares de l'année.", { $: "s0.5", repute: 4, P: [4, 3, 5, 7] }],
    ["Tu perds comme tout le monde, ni plus ni moins. La banque sauve les meubles.", { $: "-s0.1", P: [1, 1, 0, 6] }],
    ["Tu perds de grosses positions et ton poste. La banque te remercie en deux phrases.", { $: "-s0.3", bonheur: -8, repute: -3, P: [-2, -1, -3, 8], fire: true }]);
  t("fonds_lancement", "🏦", "Lancer ton propre fonds", "Deux associés, un bureau à Londres, vingt millions à lever et une stratégie que personne ne comprend encore.", [2, 4], [0.45, "ambition"],
    ["Le fonds lève cent millions. Tes investisseurs te félicitent, ton nom devient une marque.", { $: "s1", repute: 5, P: [4, 5, 7, 5], flag: { fin_fonds: 7 } }],
    ["Le fonds lève la moitié de son objectif. Tu tiens trois ans en gardant les frais bas.", { $: "s0.2", P: [3, 3, 3, 4] }],
    ["Le fonds ne lève rien. Tu retournes à un poste salarié et gardes une dette pour solde de tout compte.", { $: "-s0.2", bonheur: -6, P: [1, 0, -2, 4] }]);
  t("client_gros", "💼", "Gérer un client très important", "Une famille d'industriels te confie deux cents millions. Elle ne tolère aucune perte, même brève.", [2, 4], [0.5, "prudent"],
    ["Tu leur offres un rendement sûr et honnête. Ils te recommandent à d'autres familles.", { $: "s0.4", repute: 4, P: [3, 5, 6, 4] }],
    ["Tu prends un peu plus de risque pour augmenter le rendement. Ça passe de justesse.", { $: "s0.3", P: [2, 3, 3, 6] }],
    ["Un mauvais investissement fait perdre cinq pour cent à la famille. Elle retire tous ses fonds.", { $: "-s0.2", repute: -5, bonheur: -5, P: [-2, -3, -5, 7] }]);
  t("scandale_banque", "📰", "Gérer un scandale dans ta banque", "Un trader de la maison a falsifié des comptes. La presse remonte jusqu'à toi.", [2, 4], [0.5, "honnete"],
    ["Tu donnes ton témoignage sans hésiter. Ta franchise t'épargne et t'élève dans la banque.", { honnete: 3, repute: 3, P: [2, 3, 5, 5] }],
    ["Tu te tais en attendant que l'orage passe. Il passe, ton nom reste dans l'ombre des dossiers.", { P: [0, 0, 0, 5] }],
    ["Tu es éclaboussé par des mails retrouvés. La banque te met à pied en attendant l'enquête.", { $: "-s0.2", repute: -6, bonheur: -6, P: [-2, -3, -6, 8] }]);
  t("direction_financiere", "🏛️", "Accepter une direction financière", "Un grand groupe industriel te propose le poste de directeur financier. Le bureau est à Lyon et l'ambiance moins feutrée.", [2, 4], [0.5, "ambition"],
    ["Tu rassures les actionnaires par des comptes limpides. La direction te félicite et te donne le comité exécutif.", { $: "s0.5", repute: 4, bonheur: 4, P: [4, 5, 6, 4], promote: true }],
    ["Tu prends le poste et trouves ta place lentement. L'entreprise te laisse du temps.", { $: "s0.2", P: [3, 3, 3, 3] }],
    ["L'entreprise cache des pertes que tu découvres trois mois plus tard. Tu démissionnes avec fracas.", { $: "-s0.1", honnete: 2, repute: 2, bonheur: -3, P: [1, 0, 1, 6], quit: true }]);
  t("golden_boy", "👑", "Recevoir le titre de golden boy", "Une rétrospective de ta carrière dans la presse financière et un surnom qui te colle à la peau.", [3, 4], [0.5, "charme"],
    ["Tu assumes ce surnom avec humour et finis par le décliner en marque personnelle. Les conférences te réclament.", { $: "s0.6", repute: 6, bonheur: 5, P: [3, 5, 8, 3], promote: true }],
    ["Tu le subis comme un fardeau, entre fierté et agacement.", { $: "s0.2", repute: 3, P: [2, 3, 5, 4] }],
    ["Un confrère déterre une vieille affaire dans le même numéro. Le titre devient une ironie.", { repute: -4, bonheur: -5, P: [-1, -2, -4, 6] }], { req: "fin_fonds", w: 6 });
}

// ---------- Enseignement ----------
{
  const t = M("enseignement");
  t("premiere_classe", "🏫", "Affronter ta première classe", "Trente élèves de cinquième, un tableau blanc qui efface mal et un feutre qui sèche.", [0, 1], [0.5, "charme"],
    ["Tu captes l'attention dès la première minute avec une anecdote. Les élèves rient, apprennent, ne l'oublient pas.", { $: "s0.05", bonheur: 4, P: [3, 3, 3, 2], flag: { ens_classe: 4 } }],
    ["Tu tiens ta classe à l'arraché. Les élèves se calment quand tu élèves la voix.", { P: [1, 1, 0, 3] }],
    ["Un élève te défie et la classe suit. Tu quittes la salle avec des mains moites.", { bonheur: -4, P: [0, 0, -2, 4] }]);
  t("eleve_en_difficulte", "🧒", "Soutenir un élève en difficulté", "Un garçon qui ne lit pas, qui baisse la tête et que personne n'a vraiment regardé depuis deux ans.", [0, 3], [0.55, "bonte"],
    ["Tu passes du temps avec lui chaque jeudi. Il lit une phrase à voix haute en juin. Toute la classe applaudit.", { bonte: 3, bonheur: 6, repute: 2, P: [3, 4, 4, 1], flag: { ens_eleve: 8 } }],
    ["Tu l'encourages comme tu peux. Il progresse à peine, mais il sourit plus souvent.", { bonheur: 2, P: [2, 2, 1, 2] }],
    ["Tu n'as pas le temps de t'en occuper. Il décroche à l'automne et disparaît des registres.", { bonheur: -5, P: [-1, 0, -1, 3] }]);
  t("revoir_eleve", "🌟", "Retrouver un ancien élève", "Dix ans plus tard, il frappe à ta porte, cravaté, avec un livre à ton nom en dédicace.", [1, 4], [0.9, "bonte"],
    ["Il te remercie en public et te dit que tu as changé sa vie. Tu pleures dans le couloir en rentrant.", { bonheur: 9, repute: 4, P: [2, 5, 6, -2] }], null,
    ["Il passe en coup de vent, pressé. Tu y penses longtemps, avec une douce amertume.", { bonheur: 1, P: [0, 1, 1, 0] }], { req: "ens_eleve", w: 7 });
  t("conseil_classe", "🗂️", "Défendre un élève au conseil de classe", "L'équipe veut l'exclure. Tu penses qu'il mérite une seconde chance.", [1, 4], [0.5, "courage"],
    ["Tu obtiens un contrat de confiance et il se transforme. Le conseil te regarde différemment ensuite.", { bonte: 2, repute: 3, P: [2, 4, 4, 2] }],
    ["Tu perds le vote, tu le prends mal. Il part dans un autre collège et tu gardes un goût de cendre.", { bonheur: -3, P: [0, 1, 0, 3] }],
    ["Tu te disputes avec le principal en public. Ton dossier d'avancement s'en ressent.", { repute: -3, bonheur: -3, P: [0, -2, -2, 4] }]);
  t("parents_conflit", "👨‍👩‍👦", "Affronter des parents en colère", "Une mère exige un changement de note et menace d'écrire à l'inspection.", [0, 3], [0.5, "charme"],
    ["Tu l'écoutes puis lui montres la copie ligne à ligne. Elle repart calmée et même reconnaissante.", { repute: 2, P: [2, 3, 3, 2] }],
    ["Tu cèdes sur un point de forme. La paix revient mais ta rigueur y perd un peu.", { P: [0, 1, 0, 2] }],
    ["Tu t'énerves. La lettre part à l'inspection et l'entretien est long et gênant.", { repute: -3, bonheur: -4, P: [-1, -2, -3, 5] }]);
  t("voyage_scolaire", "🚌", "Organiser un voyage scolaire", "Quarante élèves, trois accompagnateurs, une semaine à Rome et un budget à tenir.", [1, 4], [0.5, "prudent"],
    ["Le voyage est un enchantement. Les élèves découvrent le Colisée, la glace au citron et leur propre curiosité.", { $: "-s0.02", bonheur: 6, repute: 3, P: [3, 5, 5, 2] }],
    ["Le voyage se déroule sans heurt majeur. Un élève perd son passeport, un autre sa casquette.", { bonheur: 2, P: [1, 3, 2, 3] }],
    ["Un élève se perd dans la foule. Il est retrouvé au bout de trois heures. Tu ne dors plus de la semaine.", { bonheur: -5, sante: -2, P: [0, -1, -2, 6] }]);
  t("reforme_programme", "📚", "Appliquer une réforme mal pensée", "Un nouveau programme impose trente notions de plus en quatre heures de moins.", [1, 4], [0.5, "creatif"],
    ["Tu inventes une méthode pour tout faire tenir. Ton collègue la copie et le rectorat la cite en exemple.", { repute: 3, P: [4, 4, 5, 3] }],
    ["Tu appliques sans conviction. Les élèves comprennent à moitié.", { P: [1, 1, 0, 3] }],
    ["Tu protestes publiquement. Ton inspecteur te met en garde et le ton se refroidit.", { repute: -2, bonheur: -3, P: [0, -2, -1, 4] }]);
  t("direction_ecole", "🏛️", "Prendre la direction de l'école", "Le directeur part. Trois candidats, une école de quatre cents élèves, un conseil des maîtres qui attend.", [2, 4], [0.5, "ambition"],
    ["Tu es nommé. Ta première année est un succès, les parents et les enseignants te soutiennent.", { $: "s0.3", repute: 4, bonheur: 4, P: [3, 5, 5, 3], promote: true }],
    ["Tu es nommé après un jeu d'influence tendu. Tu tiens, tu apprends.", { $: "s0.12", P: [2, 3, 2, 4] }],
    ["Un autre est nommé. Tu changes d'école, vexé mais debout.", { bonheur: -4, P: [0, -1, -1, 3] }]);
  t("harcelement_ecole", "🚸", "Traiter un cas de harcèlement", "Un élève de ta classe est isolé, moqué en ligne et ne veut plus venir.", [0, 4], [0.5, "courage"],
    ["Tu alertes l'équipe, parles à chaque élève et mets en place des médiateurs. Le calme revient et l'élève sourit à nouveau.", { bonte: 3, bonheur: 5, repute: 4, P: [3, 5, 5, 3] }],
    ["Tu sanctionnes les auteurs et espères que ça suffira. Le climat s'améliore à moitié.", { P: [1, 2, 1, 3] }],
    ["Tu n'as pas vu venir la gravité. L'élève quitte l'établissement en cours d'année et tu t'en veux longtemps.", { bonheur: -8, repute: -2, P: [-1, -1, -3, 6] }]);
  t("inspecteur_final", "🎖️", "Recevoir une distinction de l'académie", "Trente-cinq ans de carrière, un fauteuil à ton nom dans la salle des professeurs et un discours à préparer.", [3, 4], [0.6, "bonte"],
    ["Tes anciens élèves viennent en nombre. Tu pleures de joie en les voyant arriver, un par un.", { $: "s0.05", bonheur: 9, repute: 5, P: [2, 5, 7, -2] }], null,
    ["Le jour de la cérémonie, personne ne vient. Tu rentres chez toi avec la médaille et un goût d'amertume.", { bonheur: -3, P: [0, 0, 1, 1] }], { req: "ens_classe", w: 6 });
}

// ---------- Politique, les débuts et la vie locale ----------
{
  const t = M("politique");
  t("tractage", "📣", "Tracter un dimanche matin de marché", "Cinq cents tracts, un stand sous la pluie et des passants qui changent de trottoir quand ils te voient.", [0, 1], [0.5, "sociable"],
    ["Une dame s'arrête, te lit trois lignes à voix haute et te serre la main. Ton équipe te fait des yeux ronds.", { bonheur: 3, P: [2, 4, 3, 1], flag: { pol_terrain: 4 } }],
    ["Tu en distribues quatre cents. Un homme te dit tout le mal qu'il pense de ta couleur politique.", { P: [1, 2, 1, 2] }],
    ["Tu perds ton stand dans une rafale de vent. Les tracts s'envolent sur la place et un chien emporte une pile.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("reunion_publique", "🎤", "Tenir ta première réunion publique", "Une salle des fêtes, trente chaises, vingt-deux personnes, dont le fils du candidat adverse.", [0, 2], [0.45, "charme"],
    ["Ton discours est simple, direct et applaudi à la fin. Le journal local te consacre un entrefilet.", { repute: 3, P: [3, 4, 4, 2], flag: { pol_orateur: 5 } }],
    ["Tu perds ton fil mais tu finis. Les questions sont plus faciles que le discours.", { P: [1, 2, 1, 2] }],
    ["Un opposant te coupe la parole et la salle rit. La vidéo circule dans le canton.", { repute: -3, bonheur: -4, P: [0, 0, -3, 4] }]);
  t("campagne_municipales", "🗳️", "Mener une campagne municipale", "Soixante jours, cinq colistiers motivés, un budget serré et un adversaire sortant très installé.", [0, 2], [0.4, "ambition"],
    ["Ta liste progresse et tu arrives en tête au premier tour dans trois bureaux. Le sortant commence à trembler.", { repute: 4, P: [4, 5, 6, 4], flag: { pol_campagne: 6 } }],
    ["Tu fais un score honorable. Le sortant gagne, tu entres en opposition au conseil.", { repute: 2, P: [2, 3, 3, 3] }],
    ["Ta campagne est jugée trop agressive. Tu perds un tiers de tes voix en cours de route.", { repute: -3, bonheur: -5, P: [0, -2, -3, 5] }]);
  t("tribune_presse", "📰", "Signer une tribune dans la presse locale", "Une prise de position sur le projet de rocade. Tu risques d'être cité par tes adversaires pendant dix ans.", [0, 2], [0.5, "courage"],
    ["Ta tribune fait réagir et ton nom circule en bien. La mairie te convoque pour en parler.", { repute: 3, P: [3, 4, 5, 3] }],
    ["Personne ne réagit. Tu reçois une lettre d'un lecteur poli.", { P: [1, 1, 1, 1] }],
    ["Un passage est sorti de son contexte. Les réseaux locaux te prennent pour cible pendant trois semaines.", { repute: -4, bonheur: -4, P: [0, -1, -4, 5] }]);
  t("alliance_parti", "🤝", "Choisir une alliance", "Un parti voisin te propose de fusionner vos listes au second tour. Tu vois les avantages, tes colistiers moins.", [1, 2], [0.5, "prudent"],
    ["Tu négocies de haute lutte un partage des places. La liste fusionnée l'emporte de quelques voix.", { repute: 4, P: [3, 5, 6, 4], flag: { pol_allie: 6 } }],
    ["Tu refuses et tiens ta ligne. Tu perds de peu, mais ton honnêteté te vaut des soutiens.", { honnete: 2, repute: 2, P: [2, 2, 3, 3] }],
    ["Tu acceptes l'alliance sans négocier. Tes colistiers s'estiment trahis et deux démissionnent.", { repute: -3, bonheur: -4, P: [0, -2, -2, 4] }]);
  t("promesse_tenue", "📜", "Tenir une promesse de campagne", "La rénovation de l'école était dans ton programme. Le budget ne le permet qu'à moitié.", [1, 2], [0.5, "honnete"],
    ["Tu trouves des subventions et tiens ta promesse. L'école est refaite et les parents te remercient.", { honnete: 2, repute: 4, bonheur: 4, P: [3, 4, 6, 2] }],
    ["Tu tiens la promesse à moitié. Tu expliques pourquoi sur une réunion ouverte, avec tact.", { repute: 1, P: [2, 2, 2, 3] }],
    ["Tu renonces sans l'expliquer. Les parents se sentent trahis et le disent dans la presse.", { honnete: -2, repute: -4, P: [0, -2, -4, 5] }]);
  t("conflit_elu", "🥊", "Gérer un conflit avec un autre élu", "Un adjoint te reproche de lui voler la vedette. L'affaire devient publique au conseil municipal.", [1, 2], [0.5, "charme"],
    ["Tu réconcilies tout le monde dans un dîner chez toi. L'affaire se règle avec un sourire et un plat de lasagnes.", { repute: 2, bonheur: 3, P: [2, 4, 3, 2] }],
    ["Tu laisses l'orage passer. La tension reste en sourdine.", { P: [0, 0, 0, 3] }],
    ["Vous vous insultez en séance. La séance est suspendue, la presse relate le tout.", { repute: -4, bonheur: -4, P: [-1, -2, -4, 6] }]);
  t("militant_fidele", "🧢", "Entretenir tes réseaux de militants", "Tes militants sont fatigués. Il faut les remotiver, leur donner des raisons de continuer.", [0, 2], [0.5, "sociable"],
    ["Tu organises un banquet militant d'anthologie. Les retrouvailles font du bien à tous.", { $: "-s0.02", bonheur: 4, P: [2, 5, 3, 1], flag: { pol_reseau: 6 } }],
    ["Tu envoies quelques messages d'encouragement. Les plus fidèles restent.", { P: [1, 2, 1, 1] }],
    ["Tu les négliges pendant six mois. À la prochaine élection, la moitié a disparu.", { bonheur: -3, P: [0, -3, -2, 3] }]);
}

// ---------- Recherche ----------
{
  const t = M("science");
  t("premiere_manip", "🔬", "Réussir ta première manipulation", "Un protocole de vingt pages, un four capricieux et un directeur de thèse qui ne dit jamais bravo.", [0, 1], [0.5, "intel"],
    ["La manipulation est reproductible dès le deuxième essai. Ton directeur lâche un « pas mal » qui vaut une médaille.", { P: [4, 3, 3, 1], flag: { sci_labo: 4 } }],
    ["Tu rates trois essais avant la bonne mesure. Tu apprends à tenir un cahier de laboratoire sérieux.", { P: [3, 1, 1, 2] }],
    ["Tu contamines tout un lot d'échantillons. Trois semaines de travail partent à l'évier.", { bonheur: -4, P: [0, 0, -2, 3] }]);
  t("article_soumis", "📄", "Soumettre ton premier article", "Huit mois de travail, quarante-trois figures et un relecteur anonyme qui te dira tout le mal qu'il pense.", [0, 2], [0.45, "intel"],
    ["L'article est accepté avec modifications mineures. Ton nom figure en premier auteur.", { repute: 3, P: [4, 3, 5, 2], flag: { sci_publi: 5 } }],
    ["Le relecteur demande de refaire trois expériences. Tu reprends tes pipettes avec obstination.", { P: [3, 1, 1, 3] }],
    ["L'article est rejeté en deux phrases sèches. Tu te réfugies dans le café du couloir.", { bonheur: -5, P: [1, 0, -1, 3] }]);
  t("fraude_collegue", "🕵️", "Découvrir une donnée suspecte", "Une courbe trop propre dans l'article d'un collègue brillant. Tu doutes, tu regardes, tu comptes.", [1, 3], [0.5, "honnete"],
    ["Tu alertes la commission d'intégrité avec des preuves précises. L'article est retiré, tu es protégé.", { honnete: 4, repute: 3, bonheur: -2, P: [2, 2, 4, 5], flag: { sci_integrite: 7 } }],
    ["Tu en parles à ton directeur, qui te conseille de te taire. Tu te tais, avec un malaise.", { honnete: -2, bonheur: -3, P: [0, 0, 0, 4] }],
    ["Tu te trompes de cible, la donnée était légitime. Le collègue t'en veut longtemps.", { repute: -4, bonheur: -4, P: [-1, -3, -3, 5] }]);
  t("financement", "💶", "Défendre ton dossier de financement", "Un jury de dix personnes, quinze minutes pour convaincre, un budget de trois ans en jeu.", [1, 3], [0.45, "charme"],
    ["Tu obtiens le financement. Trois postes de doctorants sont ouverts dans ton équipe.", { $: "s0.15", repute: 3, P: [3, 5, 4, 3], flag: { sci_equipe: 6 } }],
    ["Tu obtiens la moitié du budget. Tu réduis le projet, tu avances malgré tout.", { $: "s0.05", P: [2, 3, 2, 3] }],
    ["Le dossier est refusé. Tu travailles à moitié temps avec une équipe réduite pendant un an.", { bonheur: -5, P: [0, -1, -1, 4] }]);
  t("decouverte", "💡", "Faire une découverte inattendue", "Un résultat qui contredit tout ce que tu savais. Il faut le vérifier trois fois avant d'en parler.", [1, 4], [0.4, "creatif"],
    ["Le résultat se confirme. Ton article fait la une des revues majeures et tes pairs t'invitent partout.", { $: "s0.3", repute: 7, bonheur: 7, P: [6, 5, 9, 3], flag: { sci_decouverte: 8 } }],
    ["Le résultat est partiellement confirmé. Il ouvre une piste intéressante pour dix ans de recherche.", { repute: 2, P: [4, 3, 3, 2] }],
    ["Le résultat est un artefact de ton protocole. Tu publies un erratum et tu rentres chez toi, silencieux.", { repute: -2, bonheur: -5, P: [1, 0, -1, 4] }]);
  t("conflit_signature", "✍️", "Régler un conflit de signature", "Ton directeur veut signer en dernier auteur un article que tu as écrit presque seul.", [0, 3], [0.5, "courage"],
    ["Tu poses tes arguments avec calme et obtiens la place de premier auteur. Ton directeur te respecte plus.", { honnete: 2, repute: 3, P: [3, 3, 4, 3] }],
    ["Tu cèdes pour garder la paix. L'article sort, ton nom au milieu. Tu te promets de ne plus t'effacer.", { bonheur: -3, P: [1, 1, 0, 3] }],
    ["Tu portes l'affaire devant une commission. Tu gagnes, mais le laboratoire te tourne le dos.", { repute: 1, bonheur: -4, P: [1, -3, 1, 5] }]);
  t("conference_internationale", "🌍", "Présenter à une conférence internationale", "Mille chercheurs, une salle froide, quinze minutes chrono et un chercheur renommé au troisième rang.", [1, 4], [0.45, "charme"],
    ["Ta présentation est très applaudie. Le chercheur du troisième rang t'invite à travailler dans son laboratoire.", { $: "s0.1", repute: 4, P: [3, 6, 6, 2], flag: { sci_invite: 6 } }],
    ["Tu tiens ton temps, répondes aux questions. Tu te sens à ta place, pour la première fois.", { P: [3, 4, 3, 2] }],
    ["Ton ordinateur plante au milieu de ta présentation. Tu improvises avec un marqueur sur un tableau voisin.", { bonheur: -3, P: [1, 1, -1, 3] }]);
  t("poste_etranger", "✈️", "Accepter un poste à l'étranger", "Un laboratoire célèbre propose de te recruter. Le salaire est élevé, l'exil est long.", [1, 4], [0.5, "ambition"],
    ["Tu pars, tu t'installes et tu fais tes meilleures années de recherche. Tu reviens avec un nom.", { $: "s0.4", repute: 5, bonheur: 3, P: [5, 5, 7, 3] }],
    ["Tu restes en France, par amour et par habitude. Le regret est léger et ta vie sociale intacte.", { bonheur: 3, P: [2, 3, 2, 1] }],
    ["Tu pars et le laboratoire ferme un an plus tard faute de budget. Tu rentres, plus sage.", { $: "-s0.1", bonheur: -4, P: [3, 2, 1, 4] }], { req: "sci_invite", w: 7 });
  t("academie_election", "🏛️", "Candidater à l'Académie", "Les fauteuils sont rares, les électeurs âgés et la politique de couloir d'une subtilité cruelle.", [2, 4], [0.4, "charme"],
    ["Tu es élu au premier tour. Ton épée d'académicien est forgée par un artisan de ta ville natale.", { $: "s0.2", repute: 8, bonheur: 8, P: [3, 6, 9, 2], promote: true, pub: "📣 $nom est élu à l'Académie des sciences." }],
    ["Tu perds de peu. Les académiciens te promettent le prochain fauteuil.", { repute: 2, P: [1, 3, 3, 3] }],
    ["Tu te brouilles avec un académicien influent. Ta candidature ne passe pas la première réunion.", { repute: -3, bonheur: -4, P: [0, -2, -2, 4] }], { req: "sci_decouverte", w: 6 });
  t("grand_prix", "🏆", "Attendre l'appel de Stockholm", "Ton nom circule dans les pronostics. Chaque octobre, le téléphone semble peser plus lourd.", [3, 4], [0.3, "intel"],
    ["Le téléphone sonne à cinq heures du matin. Tu raccroches, le souffle court, devant ta femme en pyjama. Tu es lauréat.", { $: "s1", repute: 10, bonheur: 10, P: [4, 6, 10, 2], promote: true, pub: "📣 $nom reçoit le plus grand prix scientifique." }],
    ["Le téléphone ne sonne pas. Tu enseignes avec joie, tu laisses la gloire à d'autres.", { bonheur: 3, P: [1, 3, 3, 0] }],
    ["Un rival est couronné pour une découverte que tu avais anticipée. Tu gardes ton nom et ta rancune.", { bonheur: -6, P: [0, -1, 0, 4] }], { req: "sci_decouverte", w: 5 });
}

// ---------- Fonction publique ----------
{
  const t = M("public");
  t("guichet_matin", "🏢", "Tenir le guichet un lundi matin", "Quarante personnes dans la file, un ordinateur lent et un formulaire que personne ne comprend.", [0, 1], [0.5, "sociable"],
    ["Tu règles chaque cas avec patience. Une dame te remercie par un pot de confiture dès le lendemain.", { bonheur: 3, repute: 2, P: [3, 3, 3, 2], flag: { pub_usager: 4 } }],
    ["Tu enchaînes les dossiers jusqu'à midi. Les usagers repartent mi-satisfaits, mi-grognons.", { P: [1, 1, 0, 3] }],
    ["Un usager s'énerve et te crie dessus. Ton chef de bureau te tape l'épaule, sans trop comprendre.", { bonheur: -4, P: [0, 0, -1, 4] }]);
  t("dossier_perdu", "📂", "Retrouver un dossier perdu", "Un retraité attend sa pension depuis quatre mois. Son dossier a disparu dans un tiroir.", [0, 2], [0.5, "prudent"],
    ["Tu retrouves le dossier au fond d'une armoire et le fais accélérer. L'homme est payé dans la semaine.", { bonte: 2, bonheur: 4, repute: 3, P: [3, 3, 4, 2] }],
    ["Tu lances une procédure de reconstitution. Il faudra deux mois, il le sait.", { P: [2, 1, 1, 2] }],
    ["Tu perds un autre dossier en cherchant celui-là. Tu n'en parles à personne, la nuit est longue.", { honnete: -2, bonheur: -3, P: [0, 0, -2, 4], flag: { pub_faute: 5 } }]);
  t("directive_absurde", "📋", "Appliquer une directive absurde", "Une nouvelle circulaire impose trois formulaires pour obtenir un document déjà numérisé.", [1, 3], [0.5, "courage"],
    ["Tu proposes une simplification qui est adoptée par ton service. La direction te félicite.", { repute: 3, P: [4, 4, 5, 2] }],
    ["Tu appliques la directive en grommelant. Les usagers te comprennent.", { P: [1, 2, 1, 2] }],
    ["Tu refuses d'appliquer la directive. Un rappel à l'ordre est consigné dans ton dossier.", { honnete: 2, repute: -2, bonheur: -3, P: [1, -1, -2, 5] }]);
  t("promotion_concours", "🎓", "Passer un concours interne", "Six mois de préparation le soir, une épreuve de note de synthèse et un oral de quinze minutes.", [0, 3], [0.45, "intel"],
    ["Tu es reçu dans les premiers. Ton poste évolue et ta famille est ravie.", { $: "s0.15", repute: 3, bonheur: 5, P: [4, 3, 4, 2], flag: { pub_concours: 6 } }],
    ["Tu échoues à un point près. Tu prépares la session suivante, plus lucide.", { bonheur: -3, P: [3, 1, 0, 3] }],
    ["Tu rates l'oral à cause du trac. Tu t'en veux pendant un an.", { bonheur: -5, P: [1, 0, -1, 4] }]);
  t("pot_de_vin_tente", "💶", "Refuser une enveloppe", "Un entrepreneur te laisse une enveloppe sur le bureau et un sourire. Ton dossier le concerne.", [1, 4], [0.6, "honnete"],
    ["Tu la rends sur-le-champ et notes l'incident. Ton chef te remercie, l'entrepreneur te hait.", { honnete: 4, repute: 3, P: [2, 1, 4, 3] }],
    ["Tu la gardes quelques jours avant de la rendre. Le doute te tient éveillé trois nuits.", { honnete: -1, bonheur: -3, P: [0, 0, -1, 5] }],
    ["Tu la gardes. Une enquête interne découvre l'affaire deux ans plus tard.", { $: "s0.3", honnete: -5, repute: -7, bonheur: -6, P: [-2, -3, -7, 9], flag: { pub_corrompu: 8 }, fire: true }]);
  t("reorganisation_service", "🏗️", "Réorganiser ton service", "Quinze agents, des procédures de 1978 et un directeur qui te dit « fais comme tu veux, mais sans bruit ».", [1, 3], [0.5, "creatif"],
    ["Tu rationalises les procédures et gagnes quatre jours sur chaque dossier. Les agents te remercient.", { $: "s0.1", repute: 4, P: [4, 5, 5, 3], flag: { pub_chef: 6 } }],
    ["Tu changes quelques habitudes. La moitié du service suit, l'autre fait comme avant.", { P: [2, 2, 1, 3] }],
    ["Tu bouscules les agents. Un syndicat te dénonce et la direction te retire le dossier.", { repute: -4, bonheur: -4, P: [0, -3, -3, 5] }]);
  t("greve_fonction", "🪧", "Faire face à une grève", "Tes agents font grève trois jours. Les usagers s'impatientent, la préfecture s'inquiète.", [1, 3], [0.5, "sociable"],
    ["Tu négocies un compromis avec les représentants. Le travail reprend et personne ne perd la face.", { repute: 3, P: [3, 5, 4, 3] }],
    ["Tu assures le service minimum avec les non-grévistes. La grève se termine sur une note amère.", { P: [1, 1, 1, 4] }],
    ["Tu prends une décision unilatérale qui enflamme tout le monde. Le conflit dure trois semaines.", { repute: -4, bonheur: -5, P: [-1, -3, -3, 6] }]);
  t("affaire_prefecture", "🏛️", "Gérer une crise locale", "Une inondation, des routes coupées, deux cents évacués et un maire qui téléphone toutes les dix minutes.", [2, 3], [0.5, "courage"],
    ["Tu coordonnes l'évacuation avec calme. Aucun blessé grave, la presse salue la gestion de crise.", { $: "s0.15", repute: 5, bonheur: 5, P: [4, 5, 7, 5], flag: { pub_crise: 6 } }],
    ["La crise est gérée sans éclat. Les dégâts sont lourds mais les vies sont sauves.", { P: [2, 3, 3, 5] }],
    ["Une erreur de communication retarde l'alerte d'une heure. L'enquête te met en cause.", { repute: -5, bonheur: -6, P: [-1, -2, -4, 7] }]);
  t("retraite_cadre", "🌇", "Préparer la transition de ton successeur", "Tu pars dans deux ans. Ta remplaçante est brillante et un peu impatiente.", [2, 3], [0.55, "bonte"],
    ["Tu transmets tout ce que tu sais. Elle te remercie lors de ton pot de départ avec une phrase juste.", { bonheur: 5, repute: 3, P: [2, 5, 4, -1] }],
    ["Tu laisses faire sans intervenir. Elle apprend vite, sans toi.", { P: [1, 2, 1, 1] }],
    ["Vous vous heurtez sur chaque décision. Tu pars deux ans plus tôt que prévu.", { bonheur: -4, P: [0, -2, -1, 4] }]);
  t("prefet_nomination", "🎖️", "Être nommé préfet", "Le ministre te reçoit un vendredi soir. Il parle de loyauté et de territoire.", [3, 3], [0.5, "ambition"],
    ["Tu es nommé préfet d'un département stratégique. Tes premières semaines sont un défilé de cérémonies.", { $: "s0.3", repute: 5, bonheur: 5, P: [3, 6, 7, 5], promote: true }],
    ["Tu es nommé dans un département lointain. Tu y trouves des gens et une vie plus calme.", { $: "s0.1", bonheur: 3, P: [2, 3, 3, 3] }],
    ["Une affaire locale éclate avant ta nomination. Le ministre te met en réserve pour six mois.", { bonheur: -5, P: [0, -2, -2, 5] }], { req: "pub_crise", w: 6 });
}

// ---------- Immobilier ----------
{
  const t = M("immo");
  t("premiere_visite", "🔑", "Faire ta première visite client", "Un deux-pièces au quatrième sans ascenseur, un couple qui hésite et un voisin qui fait du bruit.", [0, 1], [0.5, "charme"],
    ["Le couple tombe amoureux du balcon et signe une offre dans la semaine. Ta première commission te fait danser.", { $: "s0.12", bonheur: 3, P: [3, 3, 3, 1], flag: { immo_vente: 4 } }],
    ["Le couple repart sans promesse. Tu leur envoies un joli mail, ils répondent.", { P: [2, 2, 1, 1] }],
    ["Le voisin se met à jouer de la batterie pendant la visite. Le couple ne reviendra pas.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("vice_cache", "🧱", "Découvrir un défaut caché", "Une fissure maquillée, une odeur d'humidité, un propriétaire qui t'a menti sur la toiture.", [0, 3], [0.55, "honnete"],
    ["Tu en informes l'acheteur et négocies une baisse du prix. Il t'est reconnaissant à vie.", { $: "-s0.02", honnete: 3, repute: 3, P: [2, 4, 4, 1] }],
    ["Tu te tais, tu vends et ça passe. Tu gardes un nœud à l'estomac pendant six mois.", { $: "s0.12", honnete: -3, bonheur: -3, P: [0, 0, -1, 4], flag: { immo_secret: 8 } }],
    ["L'acheteur découvre le défaut. Procès, annulation de la vente, plainte contre toi et l'agence.", { $: "-s0.3", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -6, 7], flag: { immo_secret: 8 } }]);
  t("negociation_prix", "💬", "Négocier un prix difficile", "Le vendeur tient à son chiffre, l'acheteur à sa limite. Il faut un miracle de diplomatie.", [1, 3], [0.5, "charme"],
    ["Tu trouves un terrain d'entente et les deux repartent contents. Ta commission est confortable.", { $: "s0.3", repute: 3, P: [3, 4, 4, 2] }],
    ["Tu rapproches les positions mais la vente échoue de quelques milliers d'euros.", { P: [2, 2, 1, 3] }],
    ["Tu pousses trop. Le vendeur s'énerve, l'acheteur part et la vente est perdue.", { $: "-s0.05", bonheur: -3, P: [0, -1, -1, 3] }]);
  t("crise_marche", "📉", "Traverser un marché qui s'effondre", "Les ventes chutent de moitié, les banques serrent les crédits, les clients se terrent chez eux.", [1, 3], [0.5, "prudent"],
    ["Tu te réorientes vers la location et gardes ton chiffre d'affaires. Ta réputation de pragmatique s'étend.", { $: "s0.1", repute: 2, P: [3, 3, 3, 4] }],
    ["Tu serres les dépenses et attends. Tu tiens, de justesse.", { $: "-s0.1", P: [1, 1, 0, 5] }],
    ["Tu continues comme avant. Trois mois sans vente, l'agence te laisse partir.", { $: "-s0.2", bonheur: -6, repute: -2, P: [-1, -2, -1, 6], fire: true }]);
  t("chantier_promoteur", "🏗️", "Superviser un programme de construction", "Quarante appartements, trois ans de chantier, un maître d'œuvre fantasque.", [2, 3], [0.45, "prudent"],
    ["Le programme est livré à temps et se vend en six mois. Ton nom circule parmi les investisseurs.", { $: "s0.6", repute: 4, P: [4, 5, 5, 4], flag: { immo_prog: 7 } }],
    ["Le chantier prend un an de retard. Les acheteurs râlent, mais le projet aboutit.", { $: "s0.1", P: [2, 3, 1, 6] }],
    ["Un défaut de structure impose de tout reprendre. L'assurance paie à moitié, tu paies le reste.", { $: "-s0.4", repute: -5, bonheur: -6, P: [-1, -2, -4, 8] }]);
  t("locataire_impaye", "🏚️", "Gérer un locataire en impayé", "Un père de famille ne paie plus depuis trois mois. Le propriétaire réclame l'expulsion.", [0, 3], [0.55, "bonte"],
    ["Tu négocies un échelonnement. Le locataire rembourse, le propriétaire accepte. Tout le monde y gagne.", { bonte: 2, bonheur: 3, P: [2, 3, 3, 3] }],
    ["Tu suis la procédure sans passion. Le locataire part, tu gardes la paix de l'âme à moitié.", { P: [1, 1, 0, 3] }],
    ["Tu forces l'expulsion en plein hiver. Un article de presse t'accuse d'inhumanité.", { repute: -5, bonte: -3, bonheur: -5, P: [-1, -2, -5, 6] }]);
  t("agence_ouverture", "🏢", "Ouvrir ta propre agence", "Une rue passante, un local vide, une enseigne à choisir. La banque t'écoute, un peu sceptique.", [1, 3], [0.5, "ambition"],
    ["L'agence est un succès. Tes anciens clients et leurs amis la remplissent dès le premier trimestre.", { $: "s0.4", bonheur: 4, P: [3, 5, 5, 3], flag: { immo_agence: 7 } }],
    ["L'agence tient avec difficulté. Tu fais tout toi-même, jusqu'au ménage du vendredi soir.", { $: "s0.05", sante: -2, P: [2, 3, 2, 5] }],
    ["Le marché se retourne dans l'année. L'agence ferme et tu rembourses un emprunt qui traîne.", { $: "-s0.3", bonheur: -7, P: [0, 0, -2, 7] }]);
  t("tentation_marche_noir", "🤫", "Refuser une transaction opaque", "Un acheteur propose de payer une partie en liquide pour éviter les droits. L'agence s'en moque.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et prends le risque de perdre la vente. L'acheteur change d'avis et signe en bonne et due forme.", { honnete: 3, repute: 3, P: [2, 3, 4, 3] }],
    ["Tu acceptes un montage discret. La vente passe, mais l'inquiétude pointe.", { $: "s0.2", honnete: -3, P: [0, 1, -1, 5], flag: { immo_noir: 8 } }],
    ["Le fisc détecte l'opération. L'agence est redressée et ton nom figure dans le dossier.", { $: "-s0.3", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -6, 8], flag: { immo_noir: 8 } }]);
  t("quartier_renovation", "🏙️", "Monter une opération de rénovation d'un quartier", "Trois îlots à racheter, une mairie complice, des habitants inquiets pour leurs loyers.", [2, 3], [0.45, "ambition"],
    ["L'opération est un succès financier et esthétique. La ville te cite en exemple et les habitants sont relogés dignement.", { $: "s1", repute: 5, bonheur: 5, P: [4, 5, 7, 4], promote: true }],
    ["L'opération est rentable, mais froisse les habitants. Une pétition circule et ton nom est sali localement.", { $: "s0.6", repute: -3, bonte: -2, P: [2, 3, 0, 5] }],
    ["L'opération est bloquée par un recours. Tu perds deux ans de trésorerie.", { $: "-s0.3", bonheur: -6, P: [0, -1, -2, 7] }], { req: "immo_prog", w: 6 });
}

// ---------- Ingénierie ----------
{
  const t = M("ingenierie");
  t("calcul_structure", "📐", "Valider un calcul de structure", "Un pont de quarante mètres, des plans signés, un dernier contrôle que personne ne te demande.", [0, 1], [0.55, "prudent"],
    ["Tu refais le calcul une quatrième fois et trouves une erreur de signe. Le pont est sauvé, ton chef aussi.", { $: "s0.08", repute: 3, P: [5, 3, 4, 1], flag: { ing_rigueur: 5 } }],
    ["Le calcul est bon. Tu le signes, tu passes à autre chose.", { P: [2, 1, 1, 1] }],
    ["Tu laisses passer une erreur d'arrondi. Un contrôleur la repère avant les travaux. Tu bois un grand verre d'eau.", { bonheur: -4, repute: -2, P: [0, 0, -3, 4] }]);
  t("chantier_inspection", "🦺", "Superviser un chantier difficile", "Le sol est plus mou que prévu, le béton arrive en retard, un ouvrier se plaint d'un échafaudage.", [0, 2], [0.5, "courage"],
    ["Tu fais arrêter le chantier pour renforcer l'échafaudage. Le retard coûte, la sécurité gagne.", { $: "-s0.03", honnete: 2, repute: 3, P: [3, 4, 4, 3] }],
    ["Tu suis le calendrier et corriges sur la fin. Tout passe, avec quelques frayeurs.", { P: [2, 2, 1, 4] }],
    ["Tu fermes les yeux pour tenir les délais. Un ouvrier est blessé, une enquête est ouverte.", { $: "-s0.15", honnete: -3, repute: -5, bonheur: -6, P: [-2, -2, -5, 8], flag: { ing_accident: 8 } }]);
  t("brevet", "💡", "Déposer un brevet", "Un nouveau mécanisme de joint étanche. Ton employeur réclame la propriété, toi aussi.", [1, 3], [0.45, "creatif"],
    ["Tu négocies un partage des droits. Le brevet est déposé et te rapporte une redevance annuelle.", { $: "s0.2", repute: 4, P: [5, 4, 5, 2], flag: { ing_brevet: 7 } }],
    ["Tu cèdes ton invention à l'entreprise pour une prime modeste. Tu gardes ton poste, pas tes droits.", { $: "s0.08", P: [3, 2, 1, 1] }],
    ["Tu perds le procès avec ton employeur. Tu es licencié, le brevet est à lui.", { $: "-s0.15", bonheur: -6, P: [1, -2, -1, 5], fire: true }]);
  t("conflit_client_ing", "🤼", "Gérer un client qui change tout", "Il modifie le cahier des charges à chaque réunion. Le budget n'a pas bougé, lui non plus.", [1, 3], [0.5, "sociable"],
    ["Tu cadres les changements dans un avenant bien ficelé. Le client signe, soulagé, et le projet avance.", { $: "s0.15", repute: 3, P: [3, 4, 3, 3] }],
    ["Tu absorbes les changements en silence. Le chantier se termine sans marge.", { $: "-s0.05", P: [1, 1, 0, 4] }],
    ["Tu perds patience et claques la porte de la réunion. Le client te supprime du projet.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -2, -2, 5] }]);
  t("incident_usine", "⚙️", "Gérer un incident industriel", "Une fuite sur une ligne de production, trois ouvriers évacués, une sirène qui ne s'arrête pas.", [1, 4], [0.5, "courage"],
    ["Tu coordonnes l'arrêt de ligne et l'évacuation. Personne n'est blessé, l'usine rouvre en trois jours.", { repute: 5, bonheur: 4, P: [4, 4, 7, 6] }],
    ["Tu gères comme tu peux. Deux ouvriers sont légèrement blessés, l'enquête est modérée.", { sante: -2, P: [2, 2, 2, 6] }],
    ["Tu perds le contrôle de la situation. Un ouvrier est grièvement blessé et ton nom figure dans le rapport.", { sante: -4, repute: -6, bonheur: -8, P: [-2, -2, -6, 9], flag: { ing_accident: 8 } }]);
  t("proces_ingenieur", "⚖️", "Subir un procès après un accident", "Une famille te poursuit. Ton nom est sur la signature du plan.", [1, 4], [0.5, "honnete"],
    ["Tu coopères avec les experts. Le tribunal reconnaît ton professionnalisme et te décharge de toute faute.", { $: "-s0.08", honnete: 2, repute: 1, P: [2, 1, 2, 5] }],
    ["Tu es déclaré partiellement responsable. L'assurance paie, ta réputation en prend un coup.", { $: "-s0.15", repute: -3, bonheur: -5, P: [0, -1, -3, 6] }],
    ["Tu es condamné. Peine de prison avec sursis, interdiction d'exercer deux ans.", { $: "-s0.4", prison: 1, repute: -8, bonheur: -8, P: [-3, -3, -8, 9], fire: true }], { req: "ing_accident", w: 10 });
  t("projet_pharaonique", "🌉", "Piloter un projet pharaonique", "Un viaduc de trois kilomètres, vingt entreprises, un ministre qui coupera le ruban dans quatre ans.", [2, 4], [0.45, "ambition"],
    ["Le viaduc est livré avec trois mois d'avance. Tu es décoré et ton nom grave une plaque en bronze.", { $: "s0.6", repute: 7, bonheur: 7, P: [5, 6, 9, 5], flag: { ing_viaduc: 8 } }],
    ["Le projet dérape de six mois et dépasse son budget. Il aboutit, mais les critiques sont rudes.", { $: "s0.15", repute: 1, P: [3, 4, 2, 7] }],
    ["Un défaut de fondation impose de tout démolir. Le scandale éclate et l'enquête plane.", { $: "-s0.3", repute: -7, bonheur: -8, P: [-2, -3, -7, 9] }]);
  t("formation_jeunes_ing", "🎓", "Encadrer de jeunes ingénieurs", "Quatre jeunes diplômés, brillants et pressés, qui n'ont jamais vu un chantier.", [2, 4], [0.55, "bonte"],
    ["Tu leur apprends la prudence et l'audace. Trois d'entre eux deviendront chefs de projet.", { bonheur: 5, repute: 3, P: [3, 5, 4, 1] }],
    ["Tu enseignes entre deux réunions. Les jeunes apprennent surtout seuls.", { P: [1, 2, 1, 2] }],
    ["Un jeune commet une erreur grave sous ta supervision. Tu portes une part de la faute.", { repute: -3, bonheur: -3, P: [0, -1, -3, 5] }]);
  t("inventeur_celebre", "🌟", "Dévoiler l'invention de ta vie", "Quinze ans de recherche, un prototype qui tient dans une valise et un public de journalistes.", [3, 4], [0.4, "creatif"],
    ["L'invention est adoptée par l'industrie mondiale. Ton nom devient une unité de mesure dans les manuels.", { $: "s1", repute: 9, bonheur: 8, P: [6, 5, 10, 3], promote: true, pub: "📣 $nom dévoile l'invention de sa vie." }],
    ["L'invention est saluée mais ne trouve pas son marché. Elle dormira quinze ans avant de resservir.", { $: "s0.1", repute: 3, P: [4, 3, 4, 3] }],
    ["Un concurrent dépose un brevet quasi identique deux semaines avant toi. Procès, doutes, rancœurs.", { $: "-s0.2", repute: -3, bonheur: -6, P: [1, -2, -2, 7] }], { req: "ing_brevet", w: 6 });
}

// ---------- Journalisme ----------
{
  const t = M("presse");
  t("pige_chiens", "🐕", "Couvrir les chiens écrasés", "Un concours canin, une fête de village, un feu de poubelle. Ton rédacteur en chef veut sept feuillets pour demain.", [0, 1], [0.55, "creatif"],
    ["Tu trouves un angle drôle et humain sur le concours canin. Ton papier est repris par une radio nationale.", { $: "s0.08", repute: 3, P: [4, 3, 4, 1], flag: { presse_plume: 4 } }],
    ["Tu rends un papier correct et rapide. Le rédacteur en chef le coupe d'un quart.", { P: [2, 1, 1, 1] }],
    ["Tu confonds le nom du maire et celui de son chien. Le démenti de lundi est cuisant.", { bonheur: -3, repute: -2, P: [0, 0, -3, 3] }]);
  t("source_protegee", "🔒", "Protéger une source", "Un fonctionnaire t'a donné des documents explosifs. Un juge te demande son nom.", [1, 3], [0.5, "courage"],
    ["Tu refuses de parler, quitte à passer une nuit en garde à vue. Ta confidente te remercie et te confie un autre dossier.", { honnete: 3, repute: 4, P: [3, 5, 6, 5], flag: { presse_source: 8 } }],
    ["Tu protèges la source mais perds la face dans la procédure. L'affaire s'enlise.", { $: "-s0.05", P: [1, 3, 2, 5] }],
    ["Tu cèdes sous la pression. La source est licenciée et tes confrères te tournent le dos.", { honnete: -4, repute: -6, bonheur: -6, P: [-2, -4, -6, 7] }]);
  t("enquete_longue", "🔍", "Mener une enquête de six mois", "Un trafic de permis de construire, vingt entretiens, trois menaces anonymes et une rédaction impatiente.", [1, 3], [0.45, "intel"],
    ["L'enquête est publiée en cinq volets. Le maire démissionne, tu reçois un prix de la presse régionale.", { $: "s0.2", repute: 6, bonheur: 5, P: [5, 4, 8, 5], flag: { presse_scoop: 7 } }],
    ["L'enquête est publiée en deux volets, édulcorée par les avocats du journal.", { $: "s0.05", repute: 2, P: [3, 2, 3, 4] }],
    ["Un élément est faux. Le journal publie un démenti et tu es mis à pied.", { $: "-s0.15", repute: -6, bonheur: -6, P: [-2, -2, -6, 6] }]);
  t("fausse_nouvelle", "📰", "Résister à la course au scoop", "Une information explosive circule, déjà reprise par trois sites. Tu n'as qu'une source, très convaincante.", [0, 3], [0.55, "prudent"],
    ["Tu attends la seconde source. L'information était fausse, tu n'as pas publié. Ton chef te regarde avec une nouvelle estime.", { honnete: 3, repute: 3, P: [3, 2, 5, 2] }],
    ["Tu publies avec des réserves. L'information s'avère juste à moitié, tu l'as échappé belle.", { repute: 1, P: [1, 1, 1, 4] }],
    ["Tu publies sans vérifier. L'information est fausse et le journal doit présenter ses excuses.", { $: "-s0.1", honnete: -3, repute: -6, bonheur: -5, P: [-2, -2, -6, 6] }]);
  t("reportage_guerre", "🪖", "Partir en reportage de guerre", "Un pays en feu, un gilet pare-balles trop large et un fixeur qui prie avant de monter en voiture.", [1, 3], [0.45, "courage"],
    ["Tu rapportes des images et des témoignages d'une grande force. Ton reportage reçoit un prix international.", { $: "s0.3", repute: 7, bonheur: 5, P: [5, 5, 9, 7], flag: { presse_guerre: 8 } }],
    ["Tu rentres sain et sauf mais traumatisé. Tes papiers sont bien reçus.", { sante: -3, bonheur: -3, repute: 3, P: [3, 3, 4, 7] }],
    ["Tu es blessé par un éclat d'obus. Rapatriement en urgence, trois mois d'hôpital.", { sante: -9, bonheur: -6, P: [1, 1, 2, 7] }]);
  t("pression_annonceur", "💶", "Résister à un annonceur", "Un grand groupe menace de retirer sa publicité si tu publies l'enquête sur ses pratiques.", [1, 4], [0.5, "courage"],
    ["Ton rédacteur en chef te soutient. L'enquête est publiée, le groupe retire sa publicité, la rédaction applaudit.", { repute: 4, honnete: 3, P: [3, 4, 6, 4] }],
    ["Tu retardes la publication d'une semaine. Le groupe n'a pas retiré la pub, mais tu as un goût amer.", { honnete: -2, P: [0, 1, 0, 4] }],
    ["Le journal enterre l'enquête. Tu démissionnes en claquant la porte.", { $: "-s0.1", honnete: 3, repute: -1, bonheur: -3, P: [1, -2, 1, 4], quit: true }]);
  t("plateau_tele", "📺", "Passer à la télévision comme chroniqueur", "Une chaîne d'info te propose une chronique hebdomadaire. Le décor est brillant et les questions agressives.", [1, 3], [0.5, "charme"],
    ["Tu deviens un visage connu du public. Ta plume gagne en audience et tes tirages montent.", { $: "s0.25", repute: 4, P: [3, 4, 6, 3], flag: { presse_tele: 6 } }],
    ["Tu te sens mal à l'aise face à la caméra. Tu arrêtes après trois semaines.", { P: [1, 0, 0, 2] }],
    ["Une phrase mal calibrée t'attire une polémique. Le journal te met en retrait pour quelques semaines.", { repute: -4, bonheur: -4, P: [0, -1, -4, 5] }]);
  t("rachat_titre", "🏢", "Subir le rachat du journal", "Un milliardaire rachète le titre. Il promet l'indépendance de la rédaction, avec le sourire qui précède d'autres promesses.", [1, 4], [0.5, "prudent"],
    ["Le milliardaire tient parole et investit dans la rédaction. Le journal retrouve des forces.", { $: "s0.1", repute: 3, P: [3, 4, 4, 2] }],
    ["Tu observes, tu gardes ta ligne. Le milliardaire intervient peu, ça passe.", { P: [1, 1, 1, 3] }],
    ["Il impose un rédacteur en chef proche de ses intérêts. La moitié de la rédaction démissionne.", { bonheur: -5, repute: -2, P: [0, -3, -2, 6] }]);
  t("livre_enquete", "📖", "Publier ton livre d'enquête", "Quatre ans de travail, trois cents sources, un éditeur courageux et une menace de procès.", [2, 3], [0.45, "courage"],
    ["Le livre devient un best-seller et fait réagir le pays. Une commission d'enquête est ouverte.", { $: "s0.5", repute: 8, bonheur: 7, P: [5, 5, 9, 6], pub: "📣 $nom publie un livre qui secoue le pays." }],
    ["Le livre se vend modestement, mais il est lu par ceux qui comptent. Quelques effets discrets suivent.", { $: "s0.1", repute: 3, P: [4, 3, 4, 4] }],
    ["Le procès en diffamation te coûte cher. Tu gagnes, mais l'argent et l'énergie sont partis.", { $: "-s0.25", repute: 1, bonheur: -4, P: [3, 1, 2, 7] }], { req: "presse_scoop", w: 6 });
  t("patron_presse", "👑", "Prendre la tête d'un groupe de presse", "Les actionnaires te proposent la direction. Tu sais que tu devras trancher plus que tu n'écriras.", [2, 3], [0.5, "ambition"],
    ["Tu redresses le groupe sans sacrifier sa ligne éditoriale. Les journalistes te respectent, les actionnaires aussi.", { $: "s0.5", repute: 6, bonheur: 5, P: [4, 6, 7, 4], promote: true }],
    ["Tu tiens le groupe à flot en réduisant les coûts. L'ambiance se tend dans les rédactions.", { $: "s0.2", repute: 1, P: [2, 3, 2, 5] }],
    ["Tu cèdes aux pressions politiques. Le scandale éclate et tu es contraint de démissionner.", { $: "-s0.1", honnete: -3, repute: -6, bonheur: -6, P: [-2, -3, -6, 8], quit: true }]);
}

// ---------- Architecture ----------
{
  const t = M("archi");
  t("maquette_nuit", "🏛️", "Boucler une maquette de concours", "Trois nuits blanches, une colle qui prend mal, un projet que tu aimes et un jury qui ne regarde que les chiffres.", [0, 1], [0.45, "creatif"],
    ["Ton projet est retenu en finale. Le jury note la justesse de ta lumière. Ton patron te regarde autrement.", { $: "s0.1", repute: 3, P: [4, 3, 4, 2], flag: { archi_concours: 5 } }],
    ["Ton projet n'est pas retenu mais le jury salue ton originalité. Tu gardes la maquette sur ton étagère.", { P: [3, 2, 2, 2] }],
    ["Un pan de la maquette se décolle pendant la présentation. Le jury sourit avec bienveillance, tu rougis.", { bonheur: -3, P: [1, 0, -1, 3] }]);
  t("permis_construire", "📑", "Obtenir un permis de construire", "Un règlement local tatillon, un voisin opposé au projet et une mairie qui traîne.", [0, 2], [0.5, "prudent"],
    ["Tu ajustes le projet pour répondre aux objections. Le permis est accordé et le voisin devient un allié.", { $: "s0.1", repute: 2, P: [3, 4, 3, 2] }],
    ["Le permis est accordé après trois révisions. Tu as appris plus sur le droit que sur les plans.", { P: [2, 2, 1, 3] }],
    ["Le permis est refusé. Le client attendait ce chantier depuis deux ans et te le reproche.", { $: "-s0.1", bonheur: -4, repute: -2, P: [0, -1, -2, 4] }]);
  t("client_exigeant", "🤝", "Convaincre un client difficile", "Il veut une piscine sur le toit, un jardin d'hiver et un budget de maison de banlieue.", [1, 3], [0.5, "charme"],
    ["Tu proposes un projet plus sobre et plus beau. Le client est conquis et te laisse carte blanche pour la suite.", { $: "s0.25", repute: 4, bonheur: 3, P: [4, 4, 5, 2], flag: { archi_cliente: 5 } }],
    ["Tu cèdes sur les gros points. Le projet est moyen, le client content.", { $: "s0.1", P: [1, 2, 0, 3] }],
    ["Tu refuses de céder et le client part chez un concurrent. Tu perds le dossier.", { $: "-s0.1", honnete: 2, bonheur: -3, P: [1, -1, 0, 3] }]);
  t("effondrement", "🚧", "Gérer un défaut de structure", "Une fissure dans une dalle neuve, un expert qui hoche la tête, un client qui parle d'avocat.", [1, 3], [0.5, "honnete"],
    ["Tu reconnais le défaut, supervises la réparation et prends la facture à ta charge. Le client t'est reconnaissant.", { $: "-s0.15", honnete: 3, repute: 2, P: [3, 2, 3, 5] }],
    ["Tu rejettes la faute sur l'entreprise. Le litige dure deux ans et ne laisse que des perdants.", { $: "-s0.1", repute: -3, bonheur: -4, P: [0, -1, -3, 6] }],
    ["Tu nies jusqu'au tribunal. Condamné, tu perds ton assurance et ta réputation.", { $: "-s0.35", honnete: -3, repute: -7, bonheur: -7, P: [-2, -3, -7, 8] }]);
  t("patrimoine_historique", "🏰", "Rénover un monument historique", "Un château du seizième, des pierres fatiguées, un architecte des bâtiments de France qui scrute chaque détail.", [1, 3], [0.5, "prudent"],
    ["Ta rénovation respecte l'histoire et ose une touche contemporaine. Les experts applaudissent.", { $: "s0.25", repute: 5, P: [4, 4, 6, 3], flag: { archi_patrimoine: 7 } }],
    ["Tu rénoves à l'identique, avec rigueur. Personne ne remarque l'effort, ce qui est la plus belle réussite.", { $: "s0.12", P: [3, 3, 3, 2] }],
    ["Une réparation inadéquate abîme une fresque ancienne. L'enquête est longue et ton nom en sort entaché.", { $: "-s0.2", repute: -5, bonheur: -5, P: [0, -2, -5, 6] }]);
  t("plagiat_projet", "📎", "Réagir à un projet copié", "Un concurrent a gagné un concours avec un projet qui ressemble étrangement au tien.", [1, 3], [0.5, "courage"],
    ["Tu portes l'affaire devant la commission d'éthique. Le concours est annulé, ton projet reconnu.", { honnete: 2, repute: 4, P: [3, 3, 5, 4] }],
    ["Tu passes à autre chose, vexé. Tu apprends à protéger tes projets.", { bonheur: -3, P: [1, 0, 0, 3] }],
    ["Tu accuses publiquement sans preuves. Le concurrent t'attaque en diffamation.", { $: "-s0.15", repute: -4, bonheur: -5, P: [-1, -2, -4, 6] }]);
  t("agence_perso_archi", "🏢", "Ouvrir ton agence", "Un local sous les toits, deux collaborateurs, un premier gros client et un emprunt.", [1, 3], [0.5, "ambition"],
    ["L'agence trouve son rythme et son identité. Trois projets sont signés dès la première année.", { $: "s0.3", bonheur: 5, P: [4, 5, 5, 3], flag: { archi_agence: 7 } }],
    ["L'agence tient grâce à quelques projets de rénovation. Tu gardes la liberté, pas la fortune.", { $: "s0.05", bonheur: 2, P: [3, 3, 2, 4] }],
    ["Le gros client paie avec six mois de retard. L'agence frôle la faillite.", { $: "-s0.25", bonheur: -6, P: [0, -1, -2, 6] }]);
  t("concours_international", "🌍", "Remporter un concours international", "Mille cinq cents projets, un jury de stars, un site qui attend un geste architectural fort.", [2, 3], [0.4, "creatif"],
    ["Ton projet est retenu. Ton nom est cité dans toutes les revues d'architecture du monde.", { $: "s0.7", repute: 8, bonheur: 7, P: [5, 5, 10, 4], flag: { archi_etoile: 8 }, pub: "📣 $nom remporte un concours d'architecture international." }],
    ["Tu termines dans les cinq finalistes. Tu y gagnes en visibilité et en contacts.", { $: "s0.1", repute: 3, P: [4, 4, 5, 3] }],
    ["Ton projet est disqualifié pour une erreur de format. Tu rentres chez toi, vide.", { bonheur: -6, P: [0, 0, -2, 4] }]);
  t("collaboration_sculpteur", "🗿", "Travailler avec un artiste sur un projet", "Un sculpteur veut intégrer une œuvre dans la façade. Il refuse tout compromis technique.", [2, 3], [0.5, "creatif"],
    ["Vous trouvez un équilibre inattendu. L'œuvre devient le signe d'une ville et la couverture d'un magazine.", { $: "s0.3", repute: 5, bonheur: 5, P: [5, 4, 7, 2] }],
    ["Vous vous disputez, puis cédez chacun un peu. Le bâtiment est correct et un peu gris.", { P: [2, 2, 1, 3] }],
    ["Le sculpteur s'en va avec ses plans et ses idées. Tu finis sans lui, seul et meurtri.", { bonheur: -4, P: [0, -2, -2, 4] }]);
  t("monument", "🏙️", "Concevoir un monument", "Une tour, un musée, un stade, une œuvre qui doit rester debout cent ans et contenir un siècle d'ambitions.", [3, 3], [0.45, "creatif"],
    ["Le monument est inauguré par le chef de l'État. Il devient un symbole de la ville et un sujet de cartes postales.", { $: "s1", repute: 10, bonheur: 9, P: [5, 5, 10, 4], promote: true, pub: "📣 $nom signe un monument qui marque l'histoire de la ville." }],
    ["Le monument est jugé trop sage. La presse est tiède, le public s'y habitue.", { $: "s0.3", repute: 2, P: [3, 3, 3, 4] }],
    ["Une controverse sur le coût et la forme enflamme la ville. L'ouvrage est inauguré dans un climat de tension.", { $: "s0.2", repute: -3, bonheur: -3, P: [1, -1, -2, 7] }], { req: "archi_etoile", w: 6 });
}

// ---------- Médecine vétérinaire ----------
{
  const t = M("veto");
  t("premiere_urgence_veto", "🐶", "Soigner ta première urgence", "Un chien percuté par une voiture, un propriétaire en larmes, une salle d'opération prête en dix minutes.", [0, 1], [0.5, "courage"],
    ["Tu stabilises l'animal et opères avec ton chef. Le chien se réveille le lendemain en remuant la queue.", { $: "s0.05", bonheur: 5, P: [4, 3, 4, 4], flag: { veto_urgence: 4 } }],
    ["Tu fais ce que tu peux. Le chien survit mais boitera toute sa vie.", { P: [2, 2, 2, 4] }],
    ["Le chien ne survit pas à l'opération. Tu te réfugies dans la réserve, la blouse froissée.", { bonheur: -6, P: [0, 0, -1, 5] }]);
  t("euthanasie", "🕊️", "Accompagner une euthanasie", "Un vieux chat de dix-neuf ans, un propriétaire qui hésite, une décision qui te revient.", [0, 3], [0.55, "bonte"],
    ["Tu prends le temps d'expliquer, de dire adieu avec la famille. Les enfants repartent en paix.", { bonte: 3, bonheur: 2, repute: 3, P: [3, 4, 4, 2] }],
    ["Tu procèdes avec professionnalisme. La famille te remercie du bout des lèvres.", { P: [2, 1, 1, 3] }],
    ["Tu te trompes de mots. Le propriétaire s'effondre, tu te sens mal pour la semaine.", { bonheur: -5, P: [0, 0, -1, 4] }]);
  t("elevage_maltraitance", "🚨", "Signaler un élevage douteux", "Un éleveur garde ses chiens dans un hangar. Il est ton client le plus fidèle.", [1, 3], [0.55, "honnete"],
    ["Tu signales l'élevage. Les chiens sont saisis et tu reçois les remerciements d'une association.", { honnete: 3, repute: 3, P: [2, 3, 4, 3] }],
    ["Tu en parles à l'éleveur. Il promet de changer, sans le faire.", { P: [0, 0, 0, 4] }],
    ["Tu te tais pour garder ton client. L'affaire éclate un an plus tard avec ton nom dans le dossier.", { honnete: -3, repute: -5, bonheur: -4, P: [-2, -2, -5, 6] }]);
  t("clinique_garde", "🌙", "Tenir une nuit de garde", "Un chiot qui a avalé une chaussette, un hérisson dans une boîte et un lama qui vomit.", [0, 3], [0.55, "prudent"],
    ["Tu traites chaque cas avec calme. Le matin, une famille t'envoie un gâteau.", { $: "s0.05", bonheur: 3, P: [3, 3, 3, 2] }],
    ["Tu en traites cinq sur sept, tu envoies les autres chez un confrère. Tu dors dans ta voiture.", { P: [2, 2, 1, 4] }],
    ["Tu te trompes de dose sur un hamster. Le propriétaire est furieux, l'animal survit de justesse.", { $: "-s0.03", bonheur: -4, P: [0, 0, -3, 5] }]);
  t("cheval_champion", "🐴", "Soigner un cheval de course", "Un étalon de trois millions, une boiterie intermittente et un propriétaire qui attend la course dans deux jours.", [1, 3], [0.45, "intel"],
    ["Tu trouves l'origine de la boiterie et le cheval gagne la course. Le propriétaire te confie toute son écurie.", { $: "s0.4", repute: 5, P: [5, 5, 6, 4], flag: { veto_cheval: 7 } }],
    ["Tu proposes un repos. Le propriétaire est mécontent mais finit par te donner raison.", { P: [3, 2, 3, 3] }],
    ["Tu rates le diagnostic. Le cheval se blesse davantage et le propriétaire te coupe les ponts.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -3, -4, 6] }]);
  t("campagne_vaccination", "💉", "Organiser une campagne de vaccination", "Un village isolé, deux cents animaux à vacciner en deux jours, des fermiers méfiants.", [1, 3], [0.55, "sociable"],
    ["Tu convaincs les plus méfiants autour d'un café. Tous les animaux sont vaccinés et le village t'invite à dîner.", { bonheur: 4, repute: 3, P: [3, 5, 4, 2] }],
    ["Tu vaccines les trois quarts du cheptel. Les autres se rattraperont plus tard.", { P: [2, 3, 2, 2] }],
    ["Une rumeur affole le village et les fermiers refusent. Tu rentres bredouille.", { bonheur: -3, P: [0, -1, -1, 3] }]);
  t("clinique_ouvrir", "🏥", "Racheter une clinique", "Le vétérinaire du village prend sa retraite et te propose sa clinique, son matériel et sa clientèle.", [1, 3], [0.5, "ambition"],
    ["Tu rachètes à bon prix. La clinique prospère et ta clientèle est fidèle.", { $: "s0.3", bonheur: 5, P: [3, 5, 5, 3], flag: { veto_clinique: 7 } }],
    ["Tu rachètes avec un prêt lourd. Tu rembourses sans lever la tête pendant quatre ans.", { $: "-s0.05", P: [2, 3, 2, 5] }],
    ["Tu constates que le matériel est obsolète. Il faut tout remplacer, tu es à sec.", { $: "-s0.25", bonheur: -6, P: [0, 0, -1, 7] }]);
  t("animal_exotique", "🦎", "Soigner un animal exotique", "Un python albinos, un ara, un propriétaire anxieux et un manuel de dix pages.", [1, 3], [0.45, "intel"],
    ["Tu trouves le bon traitement et le python guérit. Ton nom circule chez les amateurs.", { $: "s0.1", repute: 3, P: [4, 4, 4, 2] }],
    ["Tu envoies l'animal chez un spécialiste. Tu apprends beaucoup en regardant.", { P: [2, 3, 1, 2] }],
    ["Tu te fais mordre. Trois jours d'antibiotiques et un respect renouvelé.", { sante: -3, P: [1, 1, 0, 4] }]);
  t("reseau_veto", "🤝", "Fédérer un réseau de cliniques", "Cinq cliniques te proposent de s'associer sous ton nom.", [2, 3], [0.5, "ambition"],
    ["Le réseau grandit et tu deviens une référence de la profession. Tu enseignes aussi aux jeunes confrères.", { $: "s0.5", repute: 5, P: [4, 6, 6, 3], promote: true }],
    ["Le réseau reste modeste mais solide. Tu gagnes un peu de temps pour ta famille.", { $: "s0.15", P: [3, 4, 3, 2] }],
    ["Deux cliniques quittent le réseau en claquant la porte. L'ambiance devient pesante.", { $: "-s0.1", bonheur: -4, P: [1, -2, -2, 5] }], { req: "veto_clinique", w: 7 });
  t("veterinaire_celebre", "🌟", "Soigner l'animal d'une célébrité", "Le perroquet d'un chanteur adulé est malade. Tu es le seul à avoir la bonne maladie dans ton livre.", [2, 3], [0.5, "intel"],
    ["Tu guéris le perroquet. Le chanteur t'invite sur scène lors d'un concert, ta clinique ne désemplit plus.", { $: "s0.4", repute: 6, bonheur: 5, P: [4, 5, 8, 2] }],
    ["Tu soignes l'oiseau sans fanfare. Une photo de toi avec lui circule sur les réseaux.", { $: "s0.1", repute: 2, P: [3, 3, 3, 2] }],
    ["L'oiseau ne survit pas. Le chanteur le dit dans une interview, avec ton nom.", { repute: -4, bonheur: -5, P: [0, -1, -4, 6] }]);
}

// ---------- Psychologie ----------
{
  const t = M("psy");
  t("premier_patient", "🛋️", "Recevoir ton premier patient", "Un divan acheté d'occasion, un fauteuil qui grince et un homme qui regarde le plafond pendant dix minutes.", [0, 1], [0.5, "bonte"],
    ["Tu laisses le silence travailler. Il commence à parler, il pleure, il te remercie en sortant.", { $: "s0.05", bonheur: 3, P: [3, 3, 3, 2], flag: { psy_confiance: 4 } }],
    ["Tu poses quelques questions. Il répond sans s'ouvrir. La séance est sans éclat.", { P: [1, 1, 0, 2] }],
    ["Tu parles trop et lui trop peu. Il ne reviendra pas.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("supervision", "🧑‍🏫", "Parler de tes cas en supervision", "Ton superviseur te demande de revenir sur un échange que tu as mal géré avec une patiente.", [0, 2], [0.55, "honnete"],
    ["Tu analyses honnêtement ton erreur et tu progresses vite. Ton superviseur te recommande à ses confrères.", { honnete: 3, repute: 2, P: [4, 3, 3, 1] }],
    ["Tu te justifies. La séance est plus tendue que prévu.", { P: [1, 0, 0, 3] }],
    ["Tu caches la gravité de l'incident. Un autre patient le révèle quelques mois plus tard.", { honnete: -3, repute: -3, P: [-1, -1, -3, 5] }]);
  t("patient_en_crise", "🚨", "Gérer une crise grave", "Un patient te dit au téléphone qu'il n'en peut plus. Il est seul, il a pris des cachets.", [1, 3], [0.55, "courage"],
    ["Tu restes en ligne, tu appelles les secours, tu lui parles jusqu'à leur arrivée. Il survit et te remercie un an plus tard.", { bonte: 3, bonheur: 4, repute: 3, P: [4, 4, 5, 6], flag: { psy_sauve: 7 } }],
    ["Tu appelles les secours sans quitter la ligne. L'issue est incertaine, tu attends deux jours.", { bonheur: -3, P: [2, 2, 2, 7] }],
    ["Tu rates le signal d'alarme à la séance précédente. Tu portes le poids pendant des années.", { bonheur: -9, P: [0, -1, -2, 8], flag: { psy_deuil: 8 } }]);
  t("burnout_soignant", "🕯️", "Prendre soin de toi", "Tu portes dix patients lourds par jour. Tes nuits sont mauvaises et ton sourire s'efface.", [1, 3], [0.5, "prudent"],
    ["Tu consultes toi-même un confrère et réduis ton agenda. Tu retrouves un souffle et ta patience.", { sante: 3, bonheur: 5, P: [3, 1, 2, -3] }],
    ["Tu continues en serrant les dents. Tu tiens, mais ça se paie.", { sante: -2, P: [1, 0, 0, 5] }],
    ["Tu t'effondres devant un patient. Tu arrêtes trois mois et te demandes s'il faut continuer.", { sante: -6, bonheur: -7, P: [-1, -1, -2, 6] }], { w: 7 });
  t("secret_professionnel", "🔐", "Garder un secret professionnel", "Un patient te confie un projet qui pourrait nuire à autrui. La loi t'oblige parfois à parler, parfois à te taire.", [1, 3], [0.5, "honnete"],
    ["Tu consultes la déontologie et trouves le bon geste. Tu alertes sans trahir et l'affaire est évitée.", { honnete: 3, repute: 2, P: [3, 3, 4, 5] }],
    ["Tu te tais par prudence. L'angoisse te poursuit des semaines.", { bonheur: -3, P: [0, 0, 0, 6] }],
    ["Tu en parles à un confrère par maladresse. La rumeur circule et ton patient porte plainte.", { $: "-s0.1", honnete: -3, repute: -5, bonheur: -5, P: [-2, -2, -5, 7] }]);
  t("passage_tele_psy", "📺", "Intervenir en plateau télé", "Une émission te propose de commenter un fait divers. Le décor est brillant et la question piège.", [1, 3], [0.5, "charme"],
    ["Tu poses des mots justes et sobres. Ta notoriété décolle et ton cabinet se remplit.", { $: "s0.2", repute: 4, P: [3, 4, 6, 2], flag: { psy_media: 6 } }],
    ["Tu te prêtes au jeu à moitié. L'émission te remercie et ne te rappelle pas.", { P: [1, 2, 1, 1] }],
    ["Tu diagnostiques à distance quelqu'un que tu ne connais pas. L'ordre te rappelle à la déontologie.", { repute: -5, honnete: -2, P: [-1, -2, -5, 6] }]);
  t("groupe_parole", "🗣️", "Animer un groupe de parole", "Douze personnes en cercle, un thème, des silences qui durent et une personne qui pleure en continu.", [1, 3], [0.55, "sociable"],
    ["Le groupe devient une famille. Deux participants se retrouvent chaque semaine, ils te remercient.", { bonheur: 4, bonte: 2, P: [3, 5, 4, 1] }],
    ["Le groupe fonctionne bien à moitié. Quelques fidèles, quelques absents.", { P: [2, 3, 2, 2] }],
    ["Un conflit éclate au milieu du cercle. Tu as du mal à rétablir le calme.", { bonheur: -3, P: [0, -1, -1, 4] }]);
  t("livre_developpement", "📚", "Écrire un livre grand public", "Un éditeur te propose un contrat. Il veut un titre accrocheur et trois conseils simples par page.", [2, 3], [0.5, "creatif"],
    ["Ton livre sonne juste et simple. Il devient un best-seller et ton cabinet déborde.", { $: "s0.5", repute: 6, P: [3, 5, 8, 2], flag: { psy_livre: 7 } }],
    ["Ton livre se vend honnêtement. Quelques confrères te reprochent le ton simpliste.", { $: "s0.1", repute: 1, P: [2, 3, 2, 2] }],
    ["Ton livre est critiqué par la profession pour ses raccourcis. Tu perds une partie de ton crédit.", { repute: -4, bonheur: -3, P: [0, -1, -4, 4] }]);
  t("evolution_therapie", "🌱", "Te former à une nouvelle approche", "Une thérapie venue d'ailleurs, un stage de six mois, des collègues sceptiques.", [2, 3], [0.5, "intel"],
    ["Tu intègres la méthode et tes résultats s'améliorent. Les confrères te demandent de former à ton tour.", { $: "-s0.05", repute: 3, P: [5, 4, 4, 1] }],
    ["Tu testes la méthode à petite dose. Elle n'a pas la portée annoncée, mais elle t'apprend.", { P: [3, 1, 1, 1] }],
    ["Tu te fais prendre pour un adepte d'une secte par des confrères. Tu mets du temps à rétablir la confiance.", { repute: -3, bonheur: -3, P: [1, -2, -3, 4] }]);
  t("derniere_seance", "🛋️", "Clore le suivi d'un patient de vingt ans", "Il a commencé à dix-huit ans en colère, il termine père de famille. Votre dernière séance est dans une heure.", [2, 3], [0.7, "bonte"],
    ["Vous vous quittez avec une poignée de mains et un livre dédicacé. Tu rentres seul, apaisé et heureux.", { bonheur: 8, repute: 2, P: [2, 3, 3, -2] }], null,
    ["Il ne se présente pas à la dernière séance. Tu l'attends un peu trop longtemps dans le cabinet vide.", { bonheur: -3, P: [0, 0, 0, 2] }], { req: "psy_confiance", w: 7 });
}

// ---------- Pharmacie ----------
{
  const t = M("pharmacien");
  t("ordonnance_illisible", "📝", "Déchiffrer une ordonnance illisible", "Un médecin pressé, un griffonnage en patte de mouche, une dose qui te semble suspecte.", [0, 2], [0.55, "prudent"],
    ["Tu appelles le médecin et rectifies une erreur de dosage. Le patient est sauvé d'une surdose, personne ne le saura jamais.", { honnete: 2, repute: 2, P: [4, 3, 3, 3], flag: { pharma_vigilance: 5 } }],
    ["Tu délivres la dose habituelle, par prudence. Tout va bien.", { P: [2, 1, 1, 2] }],
    ["Tu délivres ce que tu lis. Une pharmacovigilance relève l'erreur trois jours plus tard.", { bonheur: -5, repute: -3, P: [-1, 0, -3, 5] }]);
  t("client_ordonnance_fausse", "🕵️", "Repérer une fausse ordonnance", "Un homme au regard fuyant demande des opiacés avec un papier trop propre.", [0, 3], [0.5, "courage"],
    ["Tu vérifies discrètement auprès du médecin et appelles la police. L'homme est interpellé, tu reçois une lettre de remerciement.", { repute: 3, P: [3, 3, 4, 4] }],
    ["Tu refuses de délivrer sans explication. L'homme part avec un juron.", { P: [2, 1, 1, 3] }],
    ["Tu délivres. Quelques jours plus tard, la police revient avec un dossier.", { $: "-s0.1", honnete: -2, repute: -4, P: [-1, 0, -4, 6] }]);
  t("conseil_comptoir", "💊", "Conseiller un client au comptoir", "Un homme veut un médicament pour son fils de sept ans. Il hésite entre deux boîtes.", [0, 3], [0.55, "bonte"],
    ["Tu vérifies l'âge, le poids et les contre-indications. Tu choisis la bonne boîte et le père te remercie en souriant.", { bonheur: 2, repute: 2, P: [3, 3, 3, 1] }],
    ["Tu proposes la boîte la plus courante. Ça fonctionne, personne ne sait si c'était la meilleure.", { P: [1, 1, 0, 1] }],
    ["Tu te trompes de boîte. Le client revient le lendemain, furieux, l'enfant a eu mal au ventre.", { bonheur: -4, repute: -3, P: [-1, -1, -3, 5] }]);
  t("rupture_stock", "📦", "Gérer une rupture de médicament", "Un traitement vital manque depuis trois semaines. Les patients s'inquiètent, les grossistes bégaient.", [1, 3], [0.5, "prudent"],
    ["Tu fais le tour des pharmacies voisines et trouves un lot de dépannage. Dix patients sont soulagés.", { repute: 3, bonte: 2, P: [3, 5, 4, 3], flag: { pharma_confiance: 6 } }],
    ["Tu proposes des alternatives validées par les médecins. Les patients s'adaptent.", { P: [2, 3, 2, 3] }],
    ["Tu n'arrives pas à te procurer le traitement. Une patiente attend quinze jours et te le reproche.", { bonheur: -4, repute: -2, P: [0, 0, -2, 5] }]);
  t("titulaire_achat", "🏪", "Racheter une pharmacie", "Une officine de quartier, un titulaire qui part à la retraite et un prêt colossal.", [1, 3], [0.5, "ambition"],
    ["Tu rachètes et fidélises la clientèle. Ton équipe est soudée et la pharmacie tourne.", { $: "s0.3", bonheur: 5, P: [3, 5, 5, 3], flag: { pharma_titulaire: 7 } }],
    ["Tu rachètes avec un prêt lourd. Les années sont longues, mais tu tiens.", { $: "-s0.02", P: [2, 3, 2, 5] }],
    ["Une grande chaîne ouvre à côté. Tu perds la moitié de ta clientèle en six mois.", { $: "-s0.25", bonheur: -6, P: [0, -1, -2, 7] }]);
  t("conflit_groupement", "🤝", "Rejoindre ou refuser un groupement", "Un groupement de pharmaciens propose centrale d'achat et publicité commune, en échange d'une cotisation.", [2, 3], [0.5, "prudent"],
    ["Tu rejoins le groupement et négocies de meilleures marges. Ton chiffre d'affaires monte.", { $: "s0.2", P: [3, 4, 3, 2] }],
    ["Tu restes indépendant et gardes ta liberté. Le chiffre est stable.", { P: [1, 1, 1, 1] }],
    ["Tu rejoins le groupement et découvres des clauses étouffantes. Il faut un an pour en sortir.", { $: "-s0.1", bonheur: -4, P: [0, -1, -1, 4] }]);
  t("pandemie_pharma", "😷", "Faire face à une vague épidémique", "Les masques s'arrachent, les clients s'impatientent, les vaccins arrivent par palettes.", [1, 3], [0.5, "courage"],
    ["Tu organises une file d'attente digne et rassures tous tes clients. Ta pharmacie devient un point de repère du quartier.", { $: "s0.2", repute: 5, bonheur: 3, P: [4, 5, 7, 5] }],
    ["Tu tiens la boutique à bout de bras, épuisé et content.", { $: "s0.1", sante: -3, P: [2, 3, 3, 6] }],
    ["Un client s'énerve et te menace. Tu fermes la pharmacie une journée pour te reposer.", { bonheur: -4, P: [0, 0, -1, 5] }]);
  t("fraude_assurance_maladie", "🧾", "Résister à une fraude", "Un médecin te propose de partager des remboursements fictifs. Tu en gagnerais plusieurs milliers par an.", [1, 3], [0.6, "honnete"],
    ["Tu refuses et signales le médecin. La caisse t'envoie un courrier de remerciement.", { honnete: 4, repute: 3, P: [2, 3, 4, 3] }],
    ["Tu refuses sans signaler. Le médecin cesse de t'adresser ses patients.", { $: "-s0.05", honnete: 2, P: [1, -1, 1, 3] }],
    ["Tu acceptes. Un contrôle découvre l'affaire et ton officine est placée sous scellés.", { $: "-s0.5", honnete: -5, repute: -8, bonheur: -8, P: [-3, -3, -8, 9], prison: 1 }], { w: 4 });
  t("pharmacie_chaine", "🏬", "Monter un réseau d'officines", "Trois pharmacies, une centrale de livraison, des projets d'application mobile et un banquier enthousiaste.", [2, 3], [0.45, "ambition"],
    ["Le réseau s'impose dans la région. Tes marges triplent et ton nom devient une marque.", { $: "s1", repute: 5, P: [4, 6, 6, 4], promote: true }],
    ["Le réseau tient à quatre officines. Tu gères plus que tu soignes, avec un goût mitigé.", { $: "s0.3", P: [2, 4, 3, 5] }],
    ["Un rachat raté plombe le groupe. Tu vends deux officines pour rembourser.", { $: "-s0.3", bonheur: -6, P: [0, -1, -2, 7] }], { req: "pharma_titulaire", w: 6 });
}

// ---------- Dentisterie ----------
{
  const t = M("dentiste");
  t("premiere_carie", "🦷", "Soigner ta première dent difficile", "Une molaire infectée, un patient qui a peur et un fauteuil qui tremble à chaque geste.", [0, 1], [0.5, "prudent"],
    ["Tu soignes sans douleur apparente. Le patient te demande comment tu fais. Tu souris, tu ne sais pas.", { $: "s0.05", bonheur: 3, P: [3, 3, 3, 1], flag: { dent_main: 4 } }],
    ["Le soin est correct, le patient s'en tire avec une grimace. Rien à signaler.", { P: [2, 1, 1, 2] }],
    ["Tu casses un instrument dans la racine. Il faut le retirer en urgence, la sueur te dégouline sur le front.", { bonheur: -4, P: [0, 0, -2, 4] }]);
  t("enfant_peur", "👶", "Rassurer un enfant terrorisé", "Une petite fille de six ans, une mère inquiète, une fraise qui hurle dans l'air.", [0, 3], [0.55, "bonte"],
    ["Tu invites la petite à choisir la couleur de ton masque. Elle accepte l'examen et repart avec un autocollant.", { bonheur: 3, repute: 2, P: [3, 4, 4, 1] }],
    ["Tu fais le soin sous un jeu de ballons. Ça fonctionne à moitié.", { P: [2, 2, 1, 3] }],
    ["Tu perds patience. L'enfant hurle, la mère te reprend et la salle d'attente entière t'entend.", { repute: -3, bonheur: -4, P: [0, -1, -3, 4] }]);
  t("devis_implant", "💶", "Défendre un devis d'implants", "Un patient âgé hésite sur un devis de six mille euros. La mutuelle ne rembourse presque rien.", [1, 3], [0.5, "honnete"],
    ["Tu présentes les alternatives avec honnêteté. Le patient choisit une solution adaptée à son budget, et te recommande.", { $: "s0.1", honnete: 2, repute: 3, P: [2, 4, 4, 1] }],
    ["Tu pousses légèrement les implants. Le patient accepte avec soupir.", { $: "s0.3", honnete: -1, P: [1, 1, 0, 2] }],
    ["Tu en rajoutes. Le patient se renseigne et dépose une réclamation auprès de l'ordre.", { $: "-s0.1", honnete: -3, repute: -5, P: [-1, -2, -5, 5] }]);
  t("fraise_erreur", "⚠️", "Reconnaître une erreur de soin", "Une couronne mal ajustée, un patient qui souffre depuis deux semaines et te le dit poliment.", [1, 3], [0.55, "honnete"],
    ["Tu reconnais l'erreur et refais la couronne à tes frais. Le patient reste fidèle à ton cabinet.", { $: "-s0.05", honnete: 3, repute: 2, P: [3, 2, 3, 3] }],
    ["Tu proposes une retouche sans l'admettre. Le patient accepte, un peu méfiant.", { P: [1, 0, 0, 3] }],
    ["Tu rejettes la faute sur le patient. Il saisit l'ordre et l'affaire dure un an.", { $: "-s0.2", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -6, 7] }]);
  t("cabinet_equipement", "🔧", "Équiper ton cabinet", "Un scanner dentaire, une fraise numérique, un fauteuil neuf. Le tout vaut une petite maison.", [1, 3], [0.5, "ambition"],
    ["Tu investis intelligemment et attires des cas plus complexes. Le matériel est amorti en trois ans.", { $: "-s0.2", repute: 3, P: [4, 4, 5, 3], flag: { dent_moderne: 6 } }],
    ["Tu étales les achats sur plusieurs années. Tu vis, tu apprends, tu avances.", { P: [3, 2, 2, 2] }],
    ["Tu sur-investis. Les remboursements étouffent ta trésorerie pendant trois ans.", { $: "-s0.3", bonheur: -5, P: [2, 0, 0, 6] }]);
  t("patient_agressif", "😡", "Gérer un patient violent", "Un client ivre refuse de payer et hurle dans la salle d'attente.", [0, 3], [0.5, "courage"],
    ["Tu restes calme et appelles la police sans élever la voix. Le patient est escorté dehors.", { P: [2, 2, 2, 4] }],
    ["Tu cèdes et soignes sans exiger de paiement pour avoir la paix. Tu es furieux de ta propre faiblesse.", { $: "-s0.03", bonheur: -3, P: [0, -1, -1, 3] }],
    ["Le patient te bouscule et te blesse à l'épaule. Tu portes plainte, il t'en veut.", { sante: -3, bonheur: -4, P: [-1, 0, -1, 5] }]);
  t("orthodontie_spec", "😁", "Te spécialiser en orthodontie", "Trois ans d'études supplémentaires, un diplôme, et l'espoir de transformer des sourires.", [1, 3], [0.5, "intel"],
    ["Tu obtiens ton diplôme et ouvres ton cabinet d'orthodontie. Les familles font la queue pour tes appareils.", { $: "s0.5", repute: 4, P: [5, 4, 5, 2], promote: true }],
    ["Tu abandonnes à mi-parcours, trop de dettes. Tu reviens à ta pratique de généraliste.", { $: "-s0.1", bonheur: -3, P: [2, 0, 0, 3] }],
    ["Tu échoues à l'examen final et dois repasser. Tu rumines un an.", { bonheur: -4, P: [3, 0, 0, 3] }]);
  t("campagne_prevention", "📢", "Mener une campagne de prévention", "Une école primaire, deux cents enfants, des brosses à dents en cadeau et un spectacle de marionnettes.", [1, 3], [0.55, "bonte"],
    ["Les enfants rient et se brossent mieux. Le directeur te remercie, la mairie te soutient pour l'an prochain.", { bonheur: 4, repute: 4, P: [2, 5, 4, 0] }],
    ["Tu fais le tour des classes avec fatigue. L'effet est modeste mais réel.", { P: [1, 3, 2, 1] }],
    ["Une marionnette mord un enfant par accident. L'incident fait sourire les parents et grincer l'école.", { repute: -1, bonheur: -1, P: [0, 0, -1, 2] }]);
  t("star_dentiste", "😁", "Refaire le sourire d'une star", "Un acteur veut des facettes parfaites avant un grand film. Il t'appelle un dimanche.", [2, 3], [0.5, "charme"],
    ["Le sourire est une réussite. Il en parle dans un magazine, ta clientèle double.", { $: "s0.6", repute: 5, P: [4, 5, 7, 2] }],
    ["L'acteur est satisfait, discrètement. Un autre client en profite.", { $: "s0.2", P: [3, 3, 3, 1] }],
    ["Une facette tombe en pleine interview. L'acteur t'en veut et le dit.", { repute: -5, bonheur: -5, P: [0, -2, -5, 5] }]);
  t("roi_sourire", "👑", "Fonder un réseau de cliniques dentaires", "Dix cliniques, des équipes de jeunes confrères, un prêt colossal et une marque à ton nom.", [3, 3], [0.45, "ambition"],
    ["Le réseau s'impose partout. Tes marges et ta réputation montent ensemble.", { $: "s1.2", repute: 6, bonheur: 5, P: [4, 6, 8, 4], promote: true }],
    ["Le réseau reste raisonnable. Tu gagnes bien et dors un peu mieux.", { $: "s0.4", P: [3, 4, 3, 3] }],
    ["Un scandale sur la qualité d'une clinique éclabousse toute la marque. Plusieurs ferment.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -2, -6, 8] }], { req: "dent_moderne", w: 6 });
}

// ---------- Enquêtes privées ----------
{
  const t = M("detective");
  t("filature_premiere", "🕶️", "Filer un mari volage", "Trois jours de planque, un thermos de café, un appareil photo à grand zoom et une cliente qui pleure par avance.", [0, 1], [0.5, "prudent"],
    ["Tu obtiens trois clichés nets sans te faire repérer. La cliente paie et te recommande à trois amies.", { $: "s0.1", P: [3, 3, 3, 3], flag: { det_cliente: 4 } }],
    ["Tu perds ta cible dans le métro. Tu rentres avec un mal de dos et une note de frais.", { $: "-s0.02", P: [1, 0, 0, 3] }],
    ["Le mari te repère et te prend en photo à son tour. L'affaire se règle devant un avocat.", { $: "-s0.08", bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("fausse_piste", "🧩", "Éviter la fausse piste", "Un indice tombe du ciel, trop propre, trop simple. Ton instinct te dit que quelqu'un l'a placé là.", [0, 3], [0.5, "intel"],
    ["Tu creuses et découvres que le témoin est un faux. Ton enquête repart dans la bonne direction.", { $: "s0.1", repute: 3, P: [5, 3, 4, 3] }],
    ["Tu suis la piste et perds une semaine. Tu apprends à douter des cadeaux.", { P: [2, 1, 0, 3] }],
    ["Tu accuses un innocent dans ton rapport. Il porte plainte et l'affaire prend une tournure désagréable.", { $: "-s0.1", repute: -4, bonheur: -4, P: [-1, -2, -4, 6] }]);
  t("client_ambigu", "🤨", "Refuser un client trouble", "Un homme veut retrouver une femme qui a fui. Il parle vite, il parle fort, il paie en liquide.", [0, 3], [0.55, "honnete"],
    ["Tu refuses et préviens une association d'aide aux victimes. La femme est retrouvée par les bonnes personnes.", { honnete: 3, bonte: 2, repute: 2, P: [2, 3, 3, 4] }],
    ["Tu refuses sans autre geste. Tu te demandes longtemps ce qu'il est devenu.", { bonheur: -2, P: [0, 0, 0, 3] }],
    ["Tu acceptes. Tu comprends trop tard la gravité de ce que tu as fait.", { $: "s0.2", honnete: -4, bonheur: -7, repute: -4, P: [-2, -2, -4, 7], flag: { det_remords: 8 } }]);
  t("enquete_disparition", "🔎", "Retrouver une personne disparue", "Un adolescent a disparu depuis dix jours. La police est à court de pistes et la mère te supplie.", [1, 3], [0.45, "intel"],
    ["Tu retrouves le garçon dans un squat à deux villes de chez lui. La famille te serre dans ses bras, la presse en parle.", { $: "s0.15", repute: 6, bonheur: 7, P: [5, 4, 7, 4], flag: { det_retrouve: 7 } }],
    ["Tu remontes une piste utile et la police fait le reste. Tu ne seras mentionné nulle part, ça te va.", { P: [3, 3, 2, 3] }],
    ["Tu fais fausse route et le temps passe. La famille te remercie quand même, avec des larmes sèches.", { bonheur: -5, P: [1, 1, 0, 5] }]);
  t("police_rivalite", "👮", "Gérer la méfiance de la police", "Un inspecteur n'apprécie pas que tu marches sur ses plates-bandes. Il menace de t'enlever ta licence.", [1, 3], [0.5, "charme"],
    ["Tu lui offres une information précieuse. Il devient un allié discret et t'adresse quelques dossiers.", { repute: 2, P: [3, 5, 3, 2], flag: { det_flic: 6 } }],
    ["Tu restes poli et distant. La tension persiste sans éclat.", { P: [1, 0, 0, 3] }],
    ["Tu le provoques. Il t'inflige un contrôle de ta licence et un harcèlement administratif.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -3, -2, 6] }]);
  t("affaire_entreprise", "🏢", "Mener une enquête interne pour une société", "Un directeur suspecte un détournement dans sa comptabilité. Trois suspects, deux semaines.", [1, 3], [0.5, "intel"],
    ["Tu démasques le comptable fautif avec des preuves solides. L'entreprise te confie toutes ses enquêtes futures.", { $: "s0.3", repute: 4, P: [4, 5, 5, 3], flag: { det_societe: 7 } }],
    ["Tu trouves un coupable partiel et un système mal rodé. Le directeur est partagé entre satisfaction et dépit.", { $: "s0.1", P: [3, 2, 2, 3] }],
    ["Tu accuses le mauvais comptable. Il perd son emploi et te poursuit.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -3, -5, 6] }]);
  t("menace_nuit", "🌃", "Faire face à des menaces", "Une lettre sous la porte, un appel anonyme, une voiture noire qui reste garée sous ton fenêtre.", [1, 3], [0.5, "courage"],
    ["Tu portes plainte et l'affaire est traitée. Le harcèlement cesse en deux semaines.", { bonheur: 2, P: [2, 2, 2, 5] }],
    ["Tu ignores les menaces. Elles s'espacent, puis s'arrêtent d'elles-mêmes.", { P: [1, 0, 0, 5] }],
    ["Les menaces deviennent des actes. Ta voiture est incendiée, ton bureau saccagé.", { $: "-s0.15", sante: -2, bonheur: -6, P: [-1, -1, -1, 8] }]);
  t("agence_ouverture_det", "🏢", "Ouvrir ton agence", "Trois enquêteurs, un bureau dans le quartier de la gare et une enseigne discrète.", [1, 3], [0.5, "ambition"],
    ["L'agence trouve sa clientèle, entre avocats, assureurs et familles. Tu embauches une secrétaire.", { $: "s0.3", bonheur: 4, P: [4, 5, 5, 3], flag: { det_agence: 7 } }],
    ["L'agence tient grâce à quelques gros clients. Tu fais toujours les filatures toi-même.", { $: "s0.05", P: [3, 3, 2, 4] }],
    ["Un collaborateur fait une faute grave. L'agence perd son principal client.", { $: "-s0.2", bonheur: -5, repute: -3, P: [-1, -2, -3, 6] }]);
  t("affaire_celebre", "📺", "Résoudre une affaire célèbre", "Une disparition qui occupe les journaux depuis deux ans. Tu es le dernier à qui l'on demande d'enquêter.", [2, 3], [0.4, "intel"],
    ["Tu trouves la clé de l'affaire. Un témoin oublié raconte tout et ton nom fait la une des journaux.", { $: "s0.5", repute: 8, bonheur: 7, P: [6, 5, 9, 5], promote: true, pub: "📣 $nom résout une affaire qui hantait le pays." }],
    ["Tu éclaires une partie de l'affaire. La justice fait le reste, sans te citer.", { $: "s0.1", repute: 2, P: [4, 3, 3, 4] }],
    ["Tu te trompes de coupable devant les caméras. Tes confrères ne te le pardonneront pas.", { repute: -6, bonheur: -6, P: [-1, -3, -6, 8] }], { req: "det_retrouve", w: 6 });
  t("confession_detective", "🕯️", "Lever le voile sur un vieux secret", "Une vieille affaire que tu n'as jamais résolue te reprend la nuit. Tu as une dernière piste.", [2, 3], [0.5, "courage"],
    ["Tu clos enfin le dossier. Tu dors mieux et ton nom reste sans éclat.", { bonheur: 7, P: [3, 2, 3, -2] }], null,
    ["Tu ne trouves rien et apprends à vivre avec. La rumeur dit que tu es hanté.", { bonheur: -4, P: [1, 0, 0, 3] }], { req: "det_remords", w: 8 });
}

// ---------- Vie religieuse et spirituelle ----------
{
  const t = M("clerge");
  t("premiere_messe", "🕯️", "Célébrer ta première messe", "Une petite église, vingt fidèles, deux enfants de chœur sceptiques et un micro capricieux.", [0, 1], [0.55, "bonte"],
    ["Ton homélie touche juste. Une vieille dame t'embrasse sur les deux joues en sortant.", { bonheur: 4, repute: 2, P: [3, 4, 3, 1], flag: { clerge_paroisse: 4 } }],
    ["Tu tiens la messe sans accroc. Les fidèles te trouvent timide mais sincère.", { P: [2, 2, 1, 1] }],
    ["Le micro lâche en plein sermon. Tu poursuis d'une voix de tonnerre qui fait rire les enfants.", { bonheur: -1, P: [1, 1, 0, 2] }]);
  t("confession_lourde", "🤐", "Garder un secret de confession", "Un fidèle t'avoue un crime. Ni la loi des hommes ni ta conscience ne trouvent la même réponse.", [1, 3], [0.5, "honnete"],
    ["Tu persuades le fidèle de se livrer à la justice. Il le fait et te remercie en prison.", { bonte: 3, honnete: 3, repute: 2, P: [3, 3, 4, 5] }],
    ["Tu gardes le secret par fidélité à ta fonction. L'angoisse te tient plusieurs nuits.", { bonheur: -3, P: [1, 0, 0, 6] }],
    ["Tu en parles par imprudence à un confrère. L'affaire fuite et ton évêque t'interroge.", { repute: -5, honnete: -2, bonheur: -5, P: [-2, -2, -5, 8] }]);
  t("paroissiens_conflit", "👥", "Réconcilier deux paroissiens fâchés", "Deux voisins se disputent un mur depuis dix ans et ne se parlent plus, même à la messe.", [1, 3], [0.5, "bonte"],
    ["Tu les invites à dîner chez toi. Ils se parlent à la fin, puis se serrent la main. Le village en parle.", { bonheur: 4, repute: 3, P: [3, 5, 4, 1] }],
    ["Tu proposes une médiation. L'un des deux accepte, l'autre refuse. La querelle continue.", { P: [1, 2, 1, 2] }],
    ["Tu prends parti sans le vouloir. L'un des deux quitte la paroisse.", { repute: -2, bonheur: -3, P: [0, -2, -2, 3] }]);
  t("doute_foi", "🌫️", "Traverser une crise de foi", "Une nuit blanche devant l'autel, des prières qui sonnent creux et un silence qui pèse.", [1, 3], [0.5, "prudent"],
    ["Tu parles à un vieux confrère sage. Sa présence te rend la paix, sans réponse mais avec confiance.", { bonheur: 5, P: [3, 3, 2, -2], flag: { clerge_sage: 6 } }],
    ["Tu attends que ça passe. Ça passe à moitié, tu gardes un goût de cendre.", { bonheur: -2, P: [1, 0, 0, 3] }],
    ["Tu interromps tes fonctions pendant un an. Ta paroisse te regrette, tu rentres changé.", { $: "-s0.1", bonheur: -3, P: [0, -2, 0, -1] }]);
  t("entraide_hiver", "🥣", "Organiser l'accueil d'hiver", "Vingt sans-abri, une salle paroissiale, un poêle à bois et une marmite de soupe pour cinq jours.", [0, 3], [0.55, "bonte"],
    ["Les fidèles viennent en nombre apporter couvertures et plats. La salle déborde de chaleur humaine.", { bonte: 3, bonheur: 5, repute: 4, P: [2, 5, 5, 2], flag: { clerge_charite: 6 } }],
    ["L'accueil fonctionne, avec peu de bras et beaucoup d'énergie. Tu t'effondres le sixième soir.", { sante: -3, bonheur: 2, P: [2, 3, 3, 4] }],
    ["Un incident dans la salle interrompt l'accueil. La mairie te demande des explications.", { repute: -3, bonheur: -3, P: [0, -1, -2, 5] }]);
  t("restauration_eglise", "🛠️", "Sauver ton église", "Le toit fuit, les vitraux se fendent, la mairie n'a plus de budget et la paroisse non plus.", [1, 3], [0.5, "ambition"],
    ["Une campagne de dons fait le tour de la région. Les travaux commencent et le village vit une fête de la solidarité.", { $: "-s0.05", bonheur: 5, repute: 5, P: [3, 5, 6, 2] }],
    ["Tu obtiens des fonds partiels et fais les réparations les plus urgentes.", { P: [2, 3, 2, 3] }],
    ["Un mécène te propose un grand don en échange d'un droit de regard sur la paroisse. Tu refuses, l'église reste fermée.", { bonheur: -3, honnete: 2, P: [1, 0, 1, 3] }]);
  t("scandale_diocese", "📰", "Réagir à un scandale dans ton diocèse", "Un confrère a trahi sa mission. L'opinion publique est en colère et regarde tous les prêtres.", [1, 3], [0.5, "courage"],
    ["Tu prends la parole avec franchise et humilité. Tes fidèles apprécient et la paroisse reste soudée.", { honnete: 3, repute: 3, P: [2, 4, 5, 4] }],
    ["Tu te tais, par prudence. Quelques fidèles s'éloignent sans le dire.", { P: [0, -1, -1, 4] }],
    ["Tu défends le confrère sans nuance. La presse s'empare de ta phrase et le diocèse te retire un poste.", { repute: -6, bonheur: -5, P: [-1, -3, -6, 7] }]);
  t("mariages_enterrements", "💐", "Accompagner une famille en deuil", "Un jeune père est mort, sa femme et ses trois enfants ne savent plus où poser leur regard.", [0, 3], [0.55, "bonte"],
    ["Tu prononces les mots simples dont ils avaient besoin. La famille ne l'oubliera jamais.", { bonte: 3, bonheur: 3, repute: 3, P: [3, 4, 4, 3] }],
    ["Tu accomplis les rites avec dignité. Tu sens ton impuissance et tu le gardes pour toi.", { bonheur: -2, P: [1, 2, 1, 3] }],
    ["Tu te trompes de prénom dans l'homélie. L'erreur est pardonnée, mais elle te hante.", { bonheur: -4, P: [0, 0, -1, 3] }]);
  t("pelerinage", "🥾", "Conduire un pèlerinage", "Cent fidèles, trois semaines de marche, des ampoules, des chants et des chemins boueux.", [1, 3], [0.55, "courage"],
    ["Le pèlerinage soude le groupe. Tu reviens plus mince, plus joyeux, entouré de nouveaux amis.", { $: "-s0.02", bonheur: 6, repute: 3, P: [3, 6, 4, 1] }],
    ["Le pèlerinage se déroule avec quelques accrocs. Une fidèle se foule la cheville, une autre se perd un jour.", { P: [2, 3, 2, 3] }],
    ["Un orage disperse le groupe. Tu passes la nuit à retrouver les égarés.", { sante: -3, bonheur: -3, P: [1, 1, 1, 5] }]);
  t("grand_sage", "🕊️", "Devenir grand sage", "Les fidèles viennent de loin pour t'écouter. Tu hésites entre parler et te taire.", [2, 3], [0.6, "bonte"],
    ["Tu parles peu et bien. Tes paroles voyagent, simples et fortes. On écrit un livre de tes paroles.", { bonheur: 8, repute: 6, P: [3, 5, 8, -2], promote: true }],
    ["Tu continues à servir dans l'ombre, loin des projecteurs. Ta paix est entière.", { bonheur: 6, P: [2, 3, 3, -2] }],
    ["Tu te laisses griser par la reconnaissance. Un confrère te rappelle à l'humilité par une phrase cruelle.", { bonheur: -3, repute: -2, P: [0, -1, -1, 3] }], { req: "clerge_sage", w: 6 });
}

// ---------- Livres et bibliothèques ----------
{
  const t = M("biblio");
  t("premiere_commande", "📚", "Constituer ta première commande de librairie", "Trois mille titres parus à la rentrée, huit mètres de rayonnage et une caisse qui sonne creux.", [0, 1], [0.5, "creatif"],
    ["Tu choisis des titres que les clients adoptent. La caisse se remplit et le patron te donne carte blanche.", { $: "s0.08", repute: 2, P: [3, 3, 3, 1], flag: { biblio_choix: 4 } }],
    ["Tu commandes prudemment. Les meilleures ventes se vendent, le reste dort.", { P: [2, 1, 0, 1] }],
    ["Tu commandes trop de poésie. Cent exemplaires s'entassent à la cave jusqu'au retour.", { $: "-s0.05", bonheur: -3, P: [0, 0, -1, 3] }]);
  t("client_cherche_livre", "🔎", "Retrouver un livre dont personne ne se souvient", "Un client cherche un roman lu à douze ans, avec une couverture bleue et un héros qui s'appelait Léon.", [0, 3], [0.45, "intel"],
    ["Tu retrouves le titre après quatre jours de recherches. Le client pleure en le tenant.", { bonheur: 5, repute: 3, P: [4, 4, 4, 0], flag: { biblio_mythe: 5 } }],
    ["Tu proposes plusieurs pistes, aucune n'est la bonne. Il repart avec un autre livre, un peu consolé.", { P: [2, 2, 1, 1] }],
    ["Tu lui conseilles un livre au hasard. Il revient le rendre avec une moue polie.", { bonheur: -2, P: [0, 0, -1, 1] }]);
  t("rencontre_auteur", "🎤", "Organiser une rencontre avec un auteur", "Un écrivain connu accepte de venir, avec une exigence de six bouteilles d'eau gazeuse et un siège réglable.", [1, 3], [0.5, "sociable"],
    ["La rencontre fait salle comble. L'auteur est charmant, les ventes explosent et un autre éditeur te contacte.", { $: "s0.1", repute: 4, P: [3, 5, 5, 2], flag: { biblio_auteur: 6 } }],
    ["La rencontre attire vingt personnes, dont la moitié de ta famille. L'auteur est poli.", { P: [1, 2, 1, 1] }],
    ["L'auteur arrive en retard et ivre. La rencontre tourne court sous les rires et les téléphones.", { repute: -3, bonheur: -4, P: [0, -1, -3, 4] }]);
  t("censure_municipale", "🚫", "Résister à une demande de retrait", "Un conseiller municipal exige le retrait d'un livre jugé indécent des rayons jeunesse.", [1, 3], [0.55, "courage"],
    ["Tu défends le livre devant le conseil, avec arguments et douceur. Le livre reste en rayon.", { honnete: 3, repute: 4, P: [3, 4, 5, 3] }],
    ["Tu déplaces le livre dans un rayon adulte. Le compromis satisfait tout le monde à moitié.", { P: [1, 1, 0, 3] }],
    ["Tu cèdes et retires le livre. Les lecteurs te le reprochent dans le livre d'or.", { honnete: -2, repute: -3, bonheur: -4, P: [0, -1, -2, 4] }]);
  t("inondation_cave", "🌊", "Sauver les archives d'une inondation", "Un orage a noyé la cave. Huit mille volumes anciens flottent dans trente centimètres d'eau.", [1, 3], [0.5, "courage"],
    ["Tu mobilises les bénévoles, congèles les plus fragiles et sauves quatre-vingt-dix pour cent du fonds.", { $: "-s0.03", repute: 5, bonheur: 4, P: [4, 5, 6, 4] }],
    ["Tu sauves la moitié du fonds. Le reste est perdu, avec une peine réelle.", { bonheur: -3, P: [2, 3, 2, 5] }],
    ["Tu arrives trop tard. Les ouvrages les plus précieux sont irrécupérables, l'enquête te pose des questions.", { repute: -4, bonheur: -6, P: [0, -1, -3, 6] }]);
  t("numerisation", "💻", "Piloter la numérisation du fonds", "Trois ans de travail, un scanner capricieux, un budget qui fond et des ouvrages qui s'effritent.", [1, 3], [0.5, "prudent"],
    ["Le fonds est en ligne, consulté par des milliers de lecteurs. Tu reçois une lettre d'une chercheuse émue.", { $: "s0.1", repute: 4, P: [4, 4, 5, 2] }],
    ["Tu numérises à moitié. Le reste attendra un meilleur budget.", { P: [2, 2, 1, 3] }],
    ["Une erreur de manipulation abîme un manuscrit rare. L'affaire fait grand bruit dans le milieu.", { repute: -5, bonheur: -5, P: [-1, -2, -4, 6] }]);
  t("fonds_precieux", "📜", "Découvrir un manuscrit rare", "Un volume mal rangé, une écriture ancienne, un blason que tu ne reconnais pas.", [1, 3], [0.4, "intel"],
    ["Tu authentifies un manuscrit du quinzième siècle. L'État classe le fonds et la bibliothèque devient célèbre.", { $: "s0.2", repute: 6, bonheur: 6, P: [5, 5, 8, 2], flag: { biblio_tresor: 7 } }],
    ["Tu trouves un document intéressant mais sans grande valeur. Il enrichit ta culture.", { P: [3, 2, 2, 1] }],
    ["Tu abîmes le manuscrit en cherchant à l'ouvrir. Un expert te rappelle les règles de conservation.", { repute: -3, bonheur: -4, P: [0, -1, -2, 4] }]);
  t("lecture_enfants", "🧒", "Animer une heure du conte", "Quinze enfants en cercle, une histoire d'ogre, une voix qui doit monter et descendre comme un orage.", [0, 3], [0.55, "bonte"],
    ["Les enfants en redemandent. Leurs parents t'écrivent des mots gentils et le rendez-vous devient hebdomadaire.", { bonheur: 5, repute: 3, P: [3, 5, 4, 0] }],
    ["Les enfants écoutent à moitié. Un garçon s'endort, un autre pose des questions sans fin.", { bonheur: 1, P: [1, 2, 1, 1] }],
    ["Un enfant pleure de peur à la scène de l'ogre. Sa mère te regarde d'un œil noir.", { bonheur: -3, repute: -1, P: [0, 0, -1, 2] }]);
  t("fusion_bibliotheques", "🏛️", "Gérer une fusion de bibliothèques", "Trois bibliothèques de quartier vont fusionner. Les usagers manifestent, la mairie persiste.", [2, 3], [0.5, "sociable"],
    ["Tu organises des réunions d'information et obtiens des horaires élargis. La fusion est acceptée.", { repute: 3, P: [3, 5, 5, 4], flag: { biblio_fusion: 6 } }],
    ["La fusion a lieu avec grincements. Tu fais ce que tu peux pour aider les usagers.", { P: [2, 3, 2, 5] }],
    ["Tu perds ton sang-froid devant la mairie. Tu es mis en retrait, un temps.", { repute: -3, bonheur: -4, P: [0, -2, -2, 5] }]);
  t("grande_biblio", "🏛️", "Diriger une grande bibliothèque", "Un million de volumes, quarante employés, un budget public en baisse et un lectorat qui change.", [3, 3], [0.5, "ambition"],
    ["Tu transformes la bibliothèque en lieu de vie et de rencontres. Les entrées doublent en deux ans.", { $: "s0.2", repute: 6, bonheur: 6, P: [4, 6, 7, 3], promote: true }],
    ["Tu tiens ta bibliothèque avec rigueur. Rien ne change, tout reste vivant.", { P: [2, 3, 3, 3] }],
    ["Un scandale de gestion éclate, un employé détourne des fonds. Tu portes une part de la faute.", { repute: -5, bonheur: -5, P: [-1, -2, -4, 7] }], { req: "biblio_fusion", w: 6 });
}

// ---------- Conseil en entreprise ----------
{
  const t = M("consultant");
  t("premiere_mission", "💼", "Passer ta première mission", "Une entreprise qui perd de l'argent, un directeur sceptique, un rapport à rendre dans six semaines.", [0, 1], [0.5, "intel"],
    ["Tu repères trois économies simples et applicables dès le mois suivant. Le directeur t'invite à déjeuner.", { $: "s0.1", repute: 3, P: [4, 3, 3, 3], flag: { cons_client: 4 } }],
    ["Tu rends un rapport solide mais sans éclat. Le directeur le range dans un tiroir.", { P: [2, 1, 1, 3] }],
    ["Tu te trompes dans un tableau croisé dynamique. Le directeur le découvre en réunion, publiquement.", { bonheur: -5, repute: -3, P: [0, -1, -3, 5] }]);
  t("nuit_slides", "📊", "Boucler un diaporama de nuit", "Quarante pages, trois graphiques à refaire, un partenaire qui change d'avis toutes les heures.", [0, 2], [0.5, "prudent"],
    ["Le diaporama est impeccable. Le partenaire te félicite d'un mot qui vaut une promotion.", { $: "s0.08", P: [3, 3, 3, 4] }],
    ["Tu rends un diaporama correct, avec des fautes de frappe. Personne ne se plaint.", { sante: -2, P: [2, 1, 0, 4] }],
    ["Tu t'endors sur ton clavier à quatre heures du matin. La présentation est repoussée d'un jour.", { bonheur: -4, P: [0, 0, -2, 5] }]);
  t("client_difficile_cons", "😤", "Gérer un client qui ne veut rien changer", "Un directeur général t'invite à auditer son entreprise et refuse chacune de tes recommandations.", [1, 3], [0.5, "charme"],
    ["Tu trouves une façon de lui faire croire que l'idée est la sienne. Le projet avance et il te remercie.", { $: "s0.2", repute: 3, P: [3, 4, 4, 3] }],
    ["Tu rends ton rapport et laisses faire. Le client ne change rien, la facture est payée.", { $: "s0.05", P: [1, 0, 0, 3] }],
    ["Tu perds patience et lui dis ce que tu penses de son entreprise. Le client appelle ton patron.", { repute: -4, bonheur: -3, P: [0, -2, -3, 5] }]);
  t("promotion_manager", "📈", "Attendre ta promotion de manager", "Le comité de promotion se réunit en juin. Ton nom est sur la liste, avec cinq autres.", [1, 2], [0.45, "ambition"],
    ["Tu es promu manager. Tes premiers collaborateurs t'écoutent avec une attention déconcertante.", { $: "s0.4", repute: 4, bonheur: 5, P: [3, 5, 5, 3], promote: true }],
    ["Tu es repoussé à l'an prochain. Tu serres les dents et poursuis.", { bonheur: -3, P: [1, 1, 0, 3] }],
    ["Un collègue est promu à ta place. Tu quittes le cabinet pour un concurrent.", { bonheur: -4, P: [1, -2, 0, 4] }], { req: "cons_client", w: 7 });
  t("conflit_ethique", "⚖️", "Refuser une mission contraire à ton éthique", "Un client veut que tu l'aides à déguiser des licenciements en réorganisation volontaire.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et expliques. Le cabinet te soutient et perd le client, ta réputation en sort grandie.", { honnete: 4, repute: 3, bonheur: 3, P: [3, 3, 5, 3] }],
    ["Tu acceptes à contrecœur. Les licenciements sont mal vécus, tu rumines.", { $: "s0.2", honnete: -3, bonheur: -4, P: [0, 0, -2, 5] }],
    ["Tu refuses et on te retire du dossier. Ton avancement en pâtit pendant un an.", { honnete: 3, bonheur: -2, P: [1, -2, 1, 4] }]);
  t("cabinet_international", "🌍", "Partir en mission à l'étranger", "Six mois à Singapour pour restructurer une filiale, un climat humide et un fuseau horaire qui te détruit.", [1, 3], [0.5, "courage"],
    ["Tu réussis la mission, tu apprends l'anglais des affaires et reviens avec un réseau mondial.", { $: "s0.3", repute: 4, bonheur: 3, P: [4, 6, 5, 4], flag: { cons_monde: 6 } }],
    ["Tu t'en sors avec honneur. Le retour te laisse une pointe de nostalgie.", { $: "s0.1", P: [3, 3, 2, 3] }],
    ["Tu tombes malade en pleine mission. Tu rentres plus tôt, le client est mécontent.", { sante: -4, bonheur: -3, P: [0, 0, -2, 5] }]);
  t("fuite_client", "🕵️", "Gérer une fuite d'information", "Un document confidentiel d'un client apparaît dans un journal. Tu es l'un des rares à l'avoir eu.", [1, 3], [0.5, "honnete"],
    ["Tu prouves que la fuite ne vient pas de toi et aides à trouver le coupable. Le client te remercie.", { honnete: 3, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu es blanchi après une enquête interne. Le malaise persiste dans les couloirs.", { P: [0, -1, 0, 5] }],
    ["Tu es suspecté à tort. Ton cabinet te met en retrait et ta confiance en prend un coup.", { repute: -5, bonheur: -5, P: [-1, -3, -4, 7] }]);
  t("associe_fondateur", "🏢", "Quitter le cabinet pour fonder le tien", "Deux collègues te proposent de monter un cabinet à trois. Le salaire sera nul pendant un an.", [2, 3], [0.45, "ambition"],
    ["Le cabinet décroche trois gros clients en six mois. Vous embauchez dix personnes et devenez une marque.", { $: "s0.8", repute: 5, bonheur: 5, P: [4, 6, 6, 5], promote: true, flag: { cons_cabinet: 7 } }],
    ["Le cabinet tient avec des clients petits et fidèles. Tu apprends le métier de patron.", { $: "s0.2", P: [3, 4, 3, 5] }],
    ["Un conflit entre associés fait éclater le cabinet. Tu perds ton épargne.", { $: "-s0.3", bonheur: -7, P: [0, -2, -2, 7] }]);
  t("livre_methode", "📖", "Publier ta méthode", "Un éditeur te propose un livre sur ta méthode de transformation d'entreprise.", [2, 3], [0.5, "creatif"],
    ["Le livre est adopté par les écoles de commerce. Les invitations à donner des conférences affluent.", { $: "s0.3", repute: 5, P: [4, 5, 6, 2] }],
    ["Le livre se vend poliment, il plaît aux convaincus.", { $: "s0.05", repute: 1, P: [2, 3, 2, 1] }],
    ["Un confrère t'accuse de plagiat. L'affaire est classée, mais le doute reste.", { repute: -4, bonheur: -4, P: [0, -2, -3, 5] }]);
  t("retraite_conseiller", "🌅", "Devenir conseiller de l'ombre", "Tes anciens clients t'appellent pour des avis. Tu peux faire du conseil à distance, sans cabinet.", [2, 3], [0.55, "prudent"],
    ["Tu gardes quelques clients pour le plaisir. Tu travailles trois jours par semaine, avec bonheur.", { $: "s0.2", bonheur: 6, P: [3, 4, 3, -1] }],
    ["Tu arrêtes d'un coup. Les premiers mois sont étranges.", { bonheur: -2, P: [0, 0, 0, -3] }],
    ["Tu te fais piéger par un ancien client qui s'appuie sur ton nom sans te payer. L'histoire tourne vinaigre.", { $: "-s0.1", bonheur: -4, repute: -2, P: [0, -1, -2, 4] }], { req: "cons_cabinet", w: 6 });
}

// ---------- Conseils d'administration ----------
{
  const t = M("admin_ca");
  t("premiere_seance", "🪑", "Siéger à ton premier conseil", "Quinze fauteuils en cuir, un ordre du jour de trente points et trois présidents qui parlent en même temps.", [0, 1], [0.5, "prudent"],
    ["Tu poses une seule question, la bonne. Le président te regarde avec un sourire qui compte.", { $: "s0.08", repute: 3, P: [3, 4, 3, 2], flag: { ca_voix: 4 } }],
    ["Tu écoutes et notes. Tu apprends les codes avant d'avoir une opinion.", { P: [2, 2, 1, 2] }],
    ["Tu poses une question déjà traitée. Le silence est glacial et le président soupire.", { bonheur: -3, repute: -1, P: [0, 0, -2, 3] }]);
  t("vote_decisif", "🗳️", "Détenir la voix décisive", "Le conseil est divisé sur une OPA. Ton vote tranche, sans autre appui que ta conscience.", [1, 3], [0.5, "courage"],
    ["Tu votes selon l'intérêt à long terme de l'entreprise. L'opération échoue, les salariés te remercient.", { honnete: 3, repute: 4, P: [3, 4, 5, 5] }],
    ["Tu suis la majorité. Personne ne te le reproche, tu te le reproches.", { P: [1, 1, 0, 4] }],
    ["Tu votes avec un actionnaire influent contre ton instinct. L'opération se fait et tu doutes pour longtemps.", { $: "s0.2", honnete: -2, bonheur: -3, P: [0, 1, -1, 5] }]);
  t("conflit_interets", "🔗", "Déclarer un conflit d'intérêts", "L'une de tes sociétés est en discussion avec un concurrent de celle où tu sièges.", [1, 3], [0.55, "honnete"],
    ["Tu déclares tout au conseil et te retires du vote. La transparence te vaut le respect général.", { honnete: 4, repute: 3, P: [2, 4, 4, 2] }],
    ["Tu glisses l'information discrètement. Le conseil ne dit rien, mais note.", { honnete: -1, P: [0, 0, 0, 3] }],
    ["Tu caches le lien. Un journaliste le révèle et le conseil te demande de démissionner.", { $: "-s0.1", honnete: -4, repute: -6, bonheur: -5, P: [-2, -3, -6, 8], flag: { ca_scandale: 7 } }]);
  t("remuneration_dirigeants", "💰", "Voter la rémunération du patron", "Une prime de quinze millions pour le directeur général, malgré une année difficile pour les salariés.", [1, 3], [0.5, "honnete"],
    ["Tu votes contre et défends une prime raisonnable. Le patron t'en veut, les salariés le savent.", { honnete: 3, repute: 2, P: [2, -1, 4, 4] }],
    ["Tu votes pour. Le patron te sourit, les journaux grincent.", { $: "s0.1", honnete: -2, repute: -1, P: [0, 3, -1, 3] }],
    ["Tu t'abstiens. Personne ne te félicite, personne ne te reproche rien.", { P: [0, 0, 0, 3] }]);
  t("ceo_licencie", "🪑", "Débarquer un directeur général", "Les résultats s'effondrent. Le conseil doit décider de remplacer le patron en place depuis quinze ans.", [1, 3], [0.5, "courage"],
    ["Tu portes la motion de remplacement. Le nouveau patron redresse l'entreprise en dix-huit mois.", { $: "s0.2", repute: 4, P: [3, 4, 6, 6], flag: { ca_putsch: 7 } }],
    ["Tu votes pour un sursis d'un an. L'ancien patron fait de son mieux, avec des résultats mitigés.", { P: [1, 1, 1, 4] }],
    ["Tu défends le patron en place. Il tient bon un an de plus, puis part dans de pires conditions.", { honnete: -1, bonheur: -3, P: [-1, 1, -2, 5] }]);
  t("assemblee_generale", "🗣️", "Affronter l'assemblée générale", "Mille actionnaires, des micros qui grésillent, un petit porteur qui hurle contre ta présidence.", [2, 3], [0.5, "charme"],
    ["Tu réponds avec humour et précision. L'assemblée applaudit et le petit porteur est désarmé.", { repute: 4, P: [3, 5, 5, 3] }],
    ["Tu tiens bon et la séance se déroule sans incident majeur.", { P: [2, 2, 2, 3] }],
    ["Tu perds ton sang-froid. La vidéo de ta réponse tourne en boucle sur les réseaux.", { repute: -5, bonheur: -4, P: [-1, -2, -4, 6] }]);
  t("crise_reputation", "🔥", "Piloter une crise de réputation", "Un produit rappelé, des familles en deuil et une presse qui réclame des têtes.", [2, 3], [0.45, "courage"],
    ["Tu présentes tes excuses publiquement et indemnises sans attendre. La confiance est entamée, mais elle revient.", { $: "-s0.2", honnete: 3, repute: 3, P: [3, 4, 5, 8] }],
    ["Tu laisses la communication gérer. L'entreprise sort affaiblie de la crise.", { $: "-s0.1", repute: -2, P: [1, 1, -1, 7] }],
    ["Tu nies pendant trois semaines. La vérité éclate et tu démissionnes sous les huées.", { $: "-s0.15", honnete: -4, repute: -8, bonheur: -7, P: [-3, -4, -8, 9], quit: true }]);
  t("succession_patron", "👑", "Organiser une succession", "Le fondateur de quatre-vingts ans refuse de partir. Ses enfants se déchirent, l'entreprise attend.", [2, 3], [0.5, "prudent"],
    ["Tu orchestres une transition progressive qui satisfait tout le monde. L'entreprise passe le cap avec élégance.", { $: "s0.3", repute: 5, P: [4, 6, 6, 5], promote: true }],
    ["Tu tentes de convaincre chacun. La succession traîne trois ans et finit par se faire.", { P: [2, 3, 2, 6] }],
    ["Tu prends parti. La famille éclate et l'entreprise perd du terrain.", { repute: -4, bonheur: -5, P: [-1, -3, -3, 7] }]);
  t("fusion_geante", "🏢", "Mener une fusion géante", "Deux groupes mondiaux, cinquante mille salariés, un an de négociation et une presse qui scrute.", [2, 3], [0.4, "ambition"],
    ["La fusion est un succès. Le nouveau groupe devient un géant mondial, ta signature est sur l'acte.", { $: "s1.5", repute: 7, bonheur: 5, P: [4, 6, 8, 6], pub: "📣 $nom conclut une fusion géante." }],
    ["La fusion se fait avec des heurts, des départs et des économies mal anticipées.", { $: "s0.4", repute: 1, P: [2, 3, 2, 7] }],
    ["La fusion échoue à la dernière minute à cause d'une fuite. L'action s'effondre.", { $: "-s0.2", repute: -5, bonheur: -6, P: [-1, -2, -4, 8] }]);
  t("doyen_patrons", "🏛️", "Siéger parmi les doyens des grands patrons", "Un dîner annuel, une table ronde, une conversation qui oriente un pays.", [3, 3], [0.5, "charme"],
    ["Ton avis est entendu et suivi. Tu réconcilies deux camps et deux industries en une soirée.", { $: "s0.3", repute: 7, bonheur: 6, P: [3, 6, 9, 3], promote: true }],
    ["Tu écoutes et laisses faire. Les jeunes te trouvent distant, les anciens te respectent.", { P: [1, 3, 3, 2] }],
    ["Tu te brouilles avec un confrère devant tous. La table reste muette longtemps.", { repute: -3, bonheur: -3, P: [0, -2, -2, 4] }], { req: "ca_voix", w: 6 });
}

// ---------- Mécénat et fondations ----------
{
  const t = M("mecene_pro");
  t("premier_don", "🎁", "Faire ton premier gros don", "Une association de quartier réclame douze mille euros pour une salle d'activités.", [0, 1], [0.6, "bonte"],
    ["Tu donnes sans conditions. Les enfants inaugurent la salle en chantant ton nom, tu rougis.", { $: "-s0.15", bonte: 3, bonheur: 5, repute: 3, P: [2, 4, 4, 0], flag: { mec_don: 4 } }],
    ["Tu donnes la moitié et laisses la mairie compléter. L'association se débrouille.", { $: "-s0.07", bonheur: 2, P: [1, 2, 1, 0] }],
    ["Tu refuses, trouvant la demande mal ficelée. L'association en parle avec amertume.", { repute: -2, bonheur: -2, P: [0, -1, -1, 1] }]);
  t("inauguration_nom", "🏛️", "Associer ton nom à une salle", "Un musée te propose de baptiser une aile à ton nom en échange d'un don de trois cent mille euros.", [0, 2], [0.5, "ambition"],
    ["Ton nom orne le fronton. Les visiteurs le lisent, les journaux le citent et ta famille pleure d'émotion.", { $: "-s0.5", repute: 5, bonheur: 4, P: [2, 5, 6, 0], flag: { mec_nom: 6 } }],
    ["Tu offres le don sous un nom discret. L'aile s'appelle « des amis du musée ».", { $: "-s0.4", bonheur: 3, P: [1, 3, 3, 0] }],
    ["Tu refuses, jugeant l'exigence indélicate. Le musée trouve un autre mécène, plus empressé.", { P: [0, -1, 0, 1] }]);
  t("artiste_proteger", "🎨", "Protéger un jeune artiste", "Un peintre talentueux n'a plus de quoi payer son atelier. Tu peux le soutenir pendant trois ans.", [0, 2], [0.55, "bonte"],
    ["Tu paies son atelier et lui laisses sa liberté. Il devient célèbre, ton nom dans chaque catalogue.", { $: "-s0.1", bonte: 2, bonheur: 5, repute: 4, P: [3, 5, 5, 0], flag: { mec_protege: 8 } }],
    ["Tu le soutiens avec des conditions et des exigences. Il fait ce qu'il peut, sans joie.", { $: "-s0.08", P: [1, 2, 1, 1] }],
    ["Il disparaît avec l'argent, sans un mot. Tu l'apprends dans un magazine, il vit à Berlin.", { $: "-s0.1", bonheur: -4, P: [0, -1, -1, 2] }]);
  t("collection_privee", "🖼️", "Acheter une œuvre majeure", "Une toile rare passe en vente. Elle vaut une fortune, elle te fait pleurer d'émotion.", [1, 2], [0.5, "prudent"],
    ["Tu l'emportes aux enchères et l'exposes à ton salon. Les amateurs viennent la voir.", { $: "-s0.6", bonheur: 6, repute: 4, P: [3, 4, 5, 1], flag: { mec_oeuvre: 7 } }],
    ["Tu perds les enchères et en gardes un goût de cendre. La toile finit dans un musée américain.", { bonheur: -3, P: [1, 1, 0, 2] }],
    ["Tu découvres plus tard que la toile est un faux. L'affaire fait le tour des salons.", { $: "-s0.5", repute: -5, bonheur: -6, P: [0, -2, -4, 5] }]);
  t("fondation_naissance", "🏛️", "Créer ta fondation", "Un nom, un conseil, des statuts. Ta famille s'étonne que tu y consacres ainsi la moitié de ta fortune.", [1, 2], [0.5, "bonte"],
    ["Ta fondation soutient des projets d'éducation et de culture. Le préfet la décore d'un titre d'utilité publique.", { $: "-s0.3", bonte: 3, repute: 6, bonheur: 5, P: [3, 6, 7, 1], flag: { mec_fondation: 8 } }],
    ["Ta fondation fonctionne à minima. Les rapports annuels sont modestes, les satisfactions aussi.", { $: "-s0.15", P: [1, 3, 2, 1] }],
    ["Un conseiller détourne des fonds. Tu portes plainte, mais le scandale t'éclabousse.", { $: "-s0.2", repute: -5, bonheur: -6, P: [0, -2, -4, 6] }]);
  t("famille_heritage", "👨‍👩‍👧", "Expliquer tes choix à ta famille", "Tes enfants craignent que ta fondation mange leur héritage. Un dîner de famille tourne mal.", [1, 2], [0.5, "honnete"],
    ["Tu leur expliques ton choix avec douceur. Ils comprennent, avec le temps, et rejoignent ton conseil.", { bonheur: 5, P: [1, 4, 2, 1] }],
    ["Tu les écoutes sans céder. L'ambiance reste tendue au dessert pendant un an.", { bonheur: -3, P: [0, 0, 0, 3] }],
    ["Tu perds ton calme et claques la porte. Ta fille ne te parle plus pendant des mois.", { bonheur: -6, P: [-1, -2, -1, 4] }]);
  t("scandale_mecene", "📰", "Réagir à un scandale lié à un artiste", "L'artiste que tu soutiens est accusé de faits graves. La presse cherche ta réaction.", [1, 2], [0.5, "honnete"],
    ["Tu suspends ton soutien en attendant la justice. La presse salue ta prudence.", { honnete: 3, repute: 2, P: [1, 1, 3, 4] }],
    ["Tu le défends en bloc. Le scandale s'étend et une partie du public te tourne le dos.", { repute: -4, bonheur: -3, P: [0, -2, -3, 5] }],
    ["Tu retires ton soutien trop vite. L'artiste est innocenté et te le reproche.", { repute: -2, bonheur: -3, P: [0, -1, -1, 4] }], { req: "mec_protege", w: 7 });
  t("gala_benefice", "🥂", "Organiser un gala de bienfaisance", "Trois cents invités, un menu, une vente aux enchères et un animateur trop drôle pour son propre bien.", [1, 2], [0.55, "sociable"],
    ["Le gala lève un million. La soirée est mémorable et l'association t'adopte comme marraine.", { $: "s0.05", bonheur: 4, repute: 4, P: [2, 6, 5, 1] }],
    ["Le gala lève la moitié de l'objectif. Les invités s'amusent, les caisses restent maigres.", { $: "-s0.02", P: [1, 3, 2, 1] }],
    ["Un convive s'effondre au milieu du dîner. Le gala est suspendu, l'ambiance s'éteint.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("musee_creation", "🏛️", "Fonder un musée", "Un hôtel particulier, ta collection et dix ans de rêve. Le projet prendra trois ans et beaucoup d'avocats.", [2, 2], [0.4, "ambition"],
    ["Le musée est inauguré en grande pompe. Il devient un lieu culturel incontournable de la région.", { $: "-s0.5", repute: 8, bonheur: 8, P: [3, 6, 9, 1], promote: true, pub: "📣 $nom inaugure le musée qui porte sa collection." }],
    ["Le musée ouvre modestement. Quelques milliers de visiteurs par an, de fidèles amis.", { $: "-s0.3", bonheur: 4, P: [2, 4, 3, 1] }],
    ["Les travaux dérapent, le projet est suspendu. Ta collection retourne en caisse.", { $: "-s0.4", bonheur: -6, P: [0, -1, -2, 5] }], { req: "mec_oeuvre", w: 6 });
  t("heritage_cause", "🌍", "Transmettre ta fondation", "Tu vieillis. Il faut choisir un successeur qui poursuivra ton œuvre avec les mêmes valeurs.", [2, 2], [0.55, "bonte"],
    ["Tu confies la fondation à une jeune directrice dont l'élan te rappelle le tien. Tu pars en paix.", { bonheur: 8, repute: 4, P: [2, 5, 6, -2] }], null,
    ["Tu transmets à ton fils, qui n'a pas ta passion. La fondation se réduit lentement.", { bonheur: -3, P: [0, 0, -1, 2] }], { req: "mec_fondation", w: 7 });
}

// ---------- Diplomatie et réceptions ----------
{
  const t = M("diplomate_honneur");
  t("petits_fours", "🥂", "Superviser un cocktail diplomatique", "Cent cinquante invités, trois chefs d'État, des petits fours qui doivent tous porter le même drapeau.", [0, 1], [0.5, "prudent"],
    ["Tout se déroule sans accroc. Les invités oublient le service, ce qui est le plus beau des compliments.", { $: "s0.05", repute: 3, P: [3, 4, 3, 2], flag: { dip_soiree: 4 } }],
    ["Un petit four s'effondre sur la chaussure d'un ambassadeur. Tu rattrapes l'incident avec un sourire.", { P: [2, 2, 1, 3] }],
    ["Tu places deux diplomates ennemis côte à côte. L'incident fait le tour des chancelleries.", { repute: -4, bonheur: -4, P: [-1, -2, -3, 6] }]);
  t("protocole_nuance", "📜", "Respecter un protocole d'une extrême délicatesse", "Deux délégations, une table ronde, une chaise un centimètre plus haute que l'autre.", [0, 2], [0.5, "prudent"],
    ["Tu fais régler les sièges au millimètre. Personne ne remarque, tout le monde est calme.", { P: [3, 3, 4, 2] }],
    ["Tu passes la soirée à surveiller les chaises. L'ambiance est correcte, rien de plus.", { P: [2, 1, 1, 3] }],
    ["Une chaise oubliée provoque un froid entre deux délégations. Une semaine pour l'effacer.", { bonheur: -4, repute: -2, P: [0, -1, -2, 5] }]);
  t("traduction_gaffe", "🗣️", "Rattraper une gaffe d'un ministre", "Le ministre a plaisanté sur un sujet sensible. La traduction ne passe pas dans l'autre langue.", [1, 2], [0.5, "charme"],
    ["Tu interviens avec élégance, reformules sans trahir. L'incident est étouffé, le ministre ne sait rien.", { repute: 3, P: [3, 5, 5, 4], flag: { dip_secret: 6 } }],
    ["Tu laisses la traduction faire son travail. Un froid dure trois minutes.", { P: [1, 1, 0, 4] }],
    ["Tu ris à la plaisanterie sans réfléchir. L'ambassadeur étranger s'en offusque publiquement.", { repute: -4, bonheur: -3, P: [-1, -2, -3, 6] }]);
  t("diner_etat", "🍽️", "Organiser un dîner d'État", "Deux cents couverts, un menu secret, une salle des fêtes à peine rénovée et une invitée qui est allergique aux crustacés.", [1, 2], [0.5, "prudent"],
    ["Le dîner est un chef-d'œuvre d'équilibre. Le chef de l'État te serre la main avec un sourire complice.", { $: "s0.3", repute: 6, bonheur: 5, P: [4, 6, 7, 4], flag: { dip_diner: 6 } }],
    ["Le dîner passe sans fausse note. Tu es soulagé comme un funambule qui touche le sol.", { $: "s0.1", P: [2, 3, 3, 4] }],
    ["Un plat est servi dans le mauvais ordre. L'ambassadeur de la nation hôte hausse un sourcil qui sera retenu.", { repute: -3, bonheur: -3, P: [0, -1, -2, 5] }]);
  t("cadeau_diplomatique", "🎁", "Choisir un cadeau officiel", "Un chef d'État étranger aime la porcelaine, les chevaux et les anecdotes. Tu dois choisir un objet.", [0, 2], [0.5, "creatif"],
    ["Tu offres une porcelaine ancienne ornée d'un cheval. Le chef d'État l'expose dans son bureau.", { repute: 3, P: [3, 4, 4, 2] }],
    ["Tu offres un livre d'art. Il est poli, sans plus.", { P: [1, 1, 1, 1] }],
    ["Tu offres un objet qui évoque un souvenir pénible dans son pays. L'incident dure un mois.", { repute: -4, bonheur: -4, P: [-1, -2, -3, 6] }]);
  t("espion_reception", "🕵️", "Repérer un espion dans la salle", "Un invité pose des questions trop précises sur la délégation. Sa poche gonfle un peu.", [1, 2], [0.5, "intel"],
    ["Tu alertes discrètement le service de sécurité. L'homme est interpellé à la sortie, personne ne s'en doute.", { repute: 4, P: [4, 4, 5, 5] }],
    ["Tu observes et attends. L'homme disparaît, sans qu'on sache s'il était dangereux.", { P: [2, 2, 1, 4] }],
    ["Tu accuses publiquement un innocent. L'incident diplomatique est sérieux.", { repute: -6, bonheur: -5, P: [-1, -3, -5, 7] }]);
  t("conflit_ambassadeur", "😤", "Gérer l'humeur d'un ambassadeur", "Il est vexé de sa place à table et menace de quitter le dîner. Dix minutes avant le toast.", [1, 2], [0.5, "charme"],
    ["Tu inventes un honneur spécial pour lui. Il reste, flatté, et le dîner se poursuit.", { repute: 3, P: [3, 5, 4, 4] }],
    ["Tu le calmes avec des mots doux. Il reste, avec un air boudeur.", { P: [1, 2, 1, 4] }],
    ["Il quitte la salle. L'incident est consigné dans les archives des deux pays.", { repute: -5, bonheur: -5, P: [-1, -3, -4, 7] }]);
  t("sommet_international", "🌐", "Organiser un sommet international", "Vingt chefs d'État, un lieu sécurisé, trois mille journalistes et des agendas à concilier.", [2, 2], [0.45, "prudent"],
    ["Le sommet est un modèle d'organisation. Les chefs d'État te remercient, les journalistes aussi.", { $: "s0.5", repute: 7, bonheur: 5, P: [4, 6, 8, 5], promote: true, pub: "📣 $nom orchestre un sommet international sans accroc." }],
    ["Le sommet connaît quelques incidents mineurs. L'ensemble tient, la presse est clémente.", { $: "s0.2", repute: 2, P: [3, 4, 4, 5] }],
    ["Une fuite sur l'agenda révèle un lieu secret. Le sommet est perturbé et tu es mis en cause.", { repute: -5, bonheur: -6, P: [-1, -2, -4, 8] }], { req: "dip_diner", w: 6 });
  t("carnet_adresses", "📔", "Faire usage de tes contacts", "Ton carnet d'adresses compte les noms les plus rares de la planète. Une cause demande ton aide.", [1, 2], [0.5, "bonte"],
    ["Tu passes quelques coups de fil et ouvres des portes pour une association. Elle est sauvée.", { bonte: 3, bonheur: 5, repute: 3, P: [2, 5, 5, 2] }],
    ["Tu proposes un rendez-vous et laisses faire. Le résultat est mitigé.", { P: [1, 3, 2, 2] }],
    ["Tu abuses de ton carnet pour un cousin. Un scandale discret éclate.", { honnete: -2, repute: -4, bonheur: -3, P: [-1, -2, -3, 6] }]);
  t("dernier_discours", "🎤", "Prononcer ton dernier toast", "Quarante ans de réceptions, un dernier toast à porter devant les chefs d'État que tu as vus changer.", [2, 2], [0.55, "charme"],
    ["Tu trouves les mots justes, drôles et un peu tristes. La salle se lève et applaudit longuement.", { bonheur: 9, repute: 5, P: [2, 5, 7, -2] }], null,
    ["Tu perds ta voix à la moitié. Un ancien ambassadeur te souffle les derniers mots.", { bonheur: 3, P: [1, 3, 2, 1] }], { req: "dip_soiree", w: 6 });
}

// ---------- Conseil auprès de personnalités, versant absurde ----------
{
  const t = M("consultant_prince");
  t("licorne_prince", "🦄", "Conseiller le Prince sur l'achat d'une licorne", "Le Prince veut une licorne blanche, pas une licorne grise, et surtout pas une licorne qui parle.", [0, 1], [0.5, "creatif"],
    ["Tu trouves une licorne blanche, muette, d'un calme parfait. Le Prince te nomme conseiller du soir.", { $: "s0.15", repute: 3, P: [3, 4, 3, 1], flag: { prince_faveur: 4 } }],
    ["Tu proposes une licorne grise en prétendant qu'elle est blanche sous la lune. Le Prince hésite.", { P: [1, 1, 0, 3] }],
    ["Tu choisis une licorne qui parle. Elle insulte le Prince devant la cour. Ton audience est brève.", { bonheur: -3, repute: -3, P: [0, -1, -3, 5] }]);
  t("ceremonie_absurde", "🎭", "Inventer une cérémonie absurde", "Le Prince demande une cérémonie qui célèbre le jour où il a perdu son chapeau. Elle doit durer trois heures.", [0, 2], [0.5, "creatif"],
    ["La cérémonie, avec chapeau gigantesque et fanfare de sifflets, enchante le Prince et sa cour. On la fera tous les ans.", { $: "s0.15", repute: 3, bonheur: 3, P: [4, 4, 4, 1], flag: { prince_fete: 5 } }],
    ["La cérémonie dure trop longtemps. Le Prince s'endort sur son trône, la cour aussi.", { P: [1, 1, 0, 2] }],
    ["Un figurant oublie son rôle et chante l'hymne d'un royaume rival. Le Prince est vexé jusqu'au dessert.", { bonheur: -3, repute: -2, P: [0, -1, -2, 4] }]);
  t("devinette_cour", "🔮", "Interpréter un rêve du Prince", "Il a rêvé d'un hérisson portant une couronne. La cour attend ton interprétation.", [0, 2], [0.5, "charme"],
    ["Tu annonces que le hérisson symbolise un allié inattendu. Un ambassadeur hérisson débarque le lendemain, par pure coïncidence.", { $: "s0.2", repute: 4, P: [3, 4, 5, 1], flag: { prince_devin: 6 } }],
    ["Tu interprètes avec solennité. La cour hoche la tête sans comprendre.", { P: [1, 1, 1, 1] }],
    ["Tu annonces une catastrophe. Rien ne se passe et le Prince te regarde avec déception.", { bonheur: -3, repute: -2, P: [0, 0, -2, 3] }]);
  t("intrigue_cour", "🗡️", "Désamorcer une intrigue de cour", "Un comte jaloux murmure que tu es un charlatan. Il prépare un banquet de dénigrement.", [1, 2], [0.5, "prudent"],
    ["Tu retournes le banquet en ta faveur avec un toast spirituel. Le comte devient ton plus fidèle ami.", { repute: 4, P: [3, 5, 5, 3] }],
    ["Tu te tiens à l'écart. Le banquet se déroule dans un malaise poli.", { P: [1, 1, 0, 3] }],
    ["Tu réponds au comte par une chanson moqueuse. Le Prince est furieux, la cour hilare.", { repute: -3, bonheur: 2, P: [0, 1, -2, 4] }]);
  t("budget_royal_absurde", "💰", "Justifier une dépense royale", "Le Prince a commandé trois cents chaises en forme de poire. Le Trésor réclame une explication.", [1, 2], [0.5, "honnete"],
    ["Tu proposes de revendre les chaises au peuple en édition limitée. Le Trésor applaudit.", { $: "s0.25", repute: 3, P: [3, 4, 4, 2] }],
    ["Tu plaides le prestige. Le Trésor accepte, en haussant un sourcil.", { P: [1, 2, 1, 3] }],
    ["Tu avoues que tu n'y comprends rien. Le Prince te soupçonne de conspirer avec le Trésor.", { bonheur: -3, repute: -2, P: [0, -1, -2, 4] }]);
  t("voyage_prince", "🧳", "Organiser un voyage princier", "Le Prince voyage avec trente-deux malles, une licorne et un orchestre de kazoos. Il veut une escale en montagne.", [1, 2], [0.5, "prudent"],
    ["Le voyage est une parade joyeuse. Les villages se déplacent pour saluer le cortège.", { $: "s0.1", bonheur: 4, repute: 4, P: [3, 5, 5, 2] }],
    ["Le cortège s'embourbe un soir, rien de grave. Le Prince en rit.", { P: [1, 2, 1, 3] }],
    ["Les kazoos sont perdus dans une rivière. Le Prince boude pendant trois jours.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("discours_prince", "🎤", "Écrire un discours royal", "Le Prince doit s'adresser au peuple à propos des impôts. Il veut un discours qui fasse rire et pleurer en même temps.", [1, 2], [0.45, "creatif"],
    ["Le discours est un triomphe. Le peuple rit, pleure, paie ses impôts avec le sourire.", { $: "s0.3", repute: 5, P: [4, 5, 6, 2], flag: { prince_discours: 6 } }],
    ["Le discours est correct. Quelques rires, une larme, un impôt payé de mauvaise grâce.", { $: "s0.05", P: [2, 2, 2, 2] }],
    ["Le Prince improvise et gâche la chute. Le peuple siffle, le Trésor se désole.", { repute: -3, bonheur: -3, P: [0, -1, -3, 4] }]);
  t("devin_officiel", "🔮", "Devenir devin officiel du palais", "Le Prince te nomme devin, avec un chapeau pointu et un petit appartement dans la tour.", [1, 2], [0.5, "ambition"],
    ["Tu remplis la tour de bocaux, de cartes du ciel et de souvenirs du Prince. Tu es heureux comme un enfant.", { $: "s0.4", bonheur: 6, repute: 4, P: [3, 5, 5, 2], promote: true }],
    ["Tu prends le poste avec modestie. La cour te respecte, doucement.", { $: "s0.15", P: [2, 3, 3, 2] }],
    ["Une de tes prédictions échoue devant la cour. Tu passes une nuit dans un cachot confortable.", { bonheur: -4, repute: -3, P: [0, -1, -3, 5] }], { req: "prince_devin", w: 7 });
  t("couronne_perdue", "👑", "Retrouver la couronne perdue", "Le Prince a égaré sa couronne dans un banquet. Il la cherche depuis trois jours en pyjama.", [1, 2], [0.5, "intel"],
    ["Tu retrouves la couronne dans le chapeau d'un invité. Le Prince te nomme chevalier des chapeaux.", { $: "s0.2", repute: 5, bonheur: 4, P: [4, 5, 5, 2] }],
    ["Tu retrouves la couronne dans un pot de fleurs. Tu n'as aucune idée de la façon dont elle y est arrivée.", { P: [2, 2, 2, 2] }],
    ["Tu perds ton propre chapeau en cherchant. Le Prince te demande de rester loin des couronnes.", { bonheur: -2, P: [0, 0, -1, 2] }]);
  t("grand_maitre", "🎩", "Prendre le titre de grand maître des cérémonies absurdes", "Le Prince le décrète lors d'un banquet. Une médaille en chocolat t'est remise.", [1, 2], [0.5, "charme"],
    ["Tu acceptes avec un discours si absurde que le Prince te nomme aussi grand maître des discours.", { $: "s0.35", repute: 5, bonheur: 6, P: [3, 6, 6, 2], promote: true, pub: "📣 $nom devient grand maître des cérémonies absurdes." }],
    ["Tu portes ton titre avec noblesse et un peu de gêne. La médaille fond dans ta poche.", { $: "s0.1", bonheur: 3, P: [2, 3, 3, 1] }],
    ["Tu refuses par excès de modestie. Le Prince se vexe et offre le titre à un voisin.", { bonheur: -3, P: [0, -1, -1, 3] }], { req: "prince_fete", w: 7 });
}

// ---------- Éducation spécialisée ----------
{
  const t = M("educateur");
  t("premier_groupe", "🧒", "Prendre en charge ton premier groupe", "Huit adolescents, un foyer, des portes qui claquent et un règlement qui tient en deux pages.", [0, 1], [0.5, "bonte"],
    ["Tu poses un cadre calme et clair. Le soir, un garçon te dit merci sans lever les yeux. C'est le plus beau des diplômes.", { bonheur: 4, repute: 2, P: [3, 4, 3, 2], flag: { edu_lien: 5 } }],
    ["Tu tiens la soirée sans incident. Les ados te testent, tu encaisses.", { P: [2, 2, 1, 3] }],
    ["Tu élèves la voix et la soirée dégénère. Un meuble est cassé, un éducateur de nuit te regarde en silence.", { bonheur: -4, P: [0, -1, -2, 5] }]);
  t("fugue_nuit", "🌙", "Chercher un jeune en fugue", "Il est minuit, une chambre est vide, une fenêtre grande ouverte et le téléphone du garçon est éteint.", [0, 3], [0.5, "courage"],
    ["Tu le retrouves sur un banc de la gare et tu t'assois près de lui sans rien dire. Il rentre avec toi, sans un mot de reproche.", { bonte: 3, bonheur: 4, repute: 3, P: [4, 5, 4, 4], flag: { edu_lien: 7 } }],
    ["Tu alertes la police et attends. Le garçon revient au matin, seul, et ne dit rien.", { bonheur: -2, P: [2, 1, 1, 5] }],
    ["Tu ne le retrouves pas. Il réapparaît trois semaines plus tard, plus loin, plus fermé.", { bonheur: -6, P: [0, -1, -1, 7] }]);
  t("famille_dure", "🏠", "Rencontrer une famille fermée", "Une mère méfiante, un père absent, une grand-mère qui impose son silence. L'enfant se cache derrière elle.", [1, 3], [0.5, "charme"],
    ["Tu prends le café sans parler de rapport. La mère finit par raconter. Un dispositif d'aide est enfin possible.", { bonte: 2, repute: 3, P: [3, 5, 4, 3], flag: { edu_famille: 6 } }],
    ["Tu poses quelques questions. La famille répond par monosyllabes. Rien ne bouge.", { P: [1, 1, 0, 3] }],
    ["Tu parles de signalement trop tôt. La famille ferme la porte et ne rouvre plus.", { bonheur: -4, repute: -2, P: [0, -2, -1, 5] }]);
  t("signalement", "📄", "Rédiger un signalement", "Un enfant a des marques que personne n'explique. Ton chef préfère attendre, ta conscience non.", [1, 3], [0.55, "courage"],
    ["Tu rédiges un signalement précis, factuel, impeccable. L'enfant est protégé et ta hiérarchie te soutient.", { honnete: 3, repute: 3, P: [4, 4, 5, 6] }],
    ["Tu en parles à l'oral et attends que ça passe. L'enfant est protégé trop tard.", { bonheur: -5, P: [0, 0, -1, 6] }],
    ["Tu signales sans preuves suffisantes. L'enquête n'aboutit pas, la famille se retourne contre toi.", { bonheur: -5, repute: -3, P: [0, -2, -3, 7] }]);
  t("projet_theatre", "🎭", "Monter un atelier théâtre avec les jeunes", "Dix jeunes, une pièce de trois scènes, un public de familles et d'éducateurs et beaucoup de trac.", [1, 3], [0.5, "creatif"],
    ["Le spectacle est un triomphe. Une jeune fille que personne n'entendait récite un monologue qui fait pleurer toute la salle.", { bonheur: 6, repute: 4, P: [3, 6, 5, 1], flag: { edu_theatre: 6 } }],
    ["La pièce se déroule avec quelques trous de mémoire. Les jeunes sont fiers malgré tout.", { bonheur: 3, P: [2, 3, 3, 2] }],
    ["Un jeune s'enfuit au milieu de la représentation. Tu comprends que l'atelier lui faisait peur.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("collegue_epuise", "🪫", "Soutenir un collègue épuisé", "Une collègue de dix ans de métier pleure dans la salle de pause. Elle dit qu'elle n'y arrive plus.", [1, 3], [0.55, "bonte"],
    ["Tu prends son tour de garde et l'invites à parler. Elle demande un congé, tient bon et revient plus forte.", { bonte: 2, bonheur: 3, repute: 2, P: [2, 5, 3, 2] }],
    ["Tu lui dis de tenir bon. Elle tient, tant bien que mal.", { P: [1, 1, 0, 4] }],
    ["Tu ne remarques rien. Elle démissionne un mois plus tard, sans un mot.", { bonheur: -4, P: [0, -1, -1, 4] }]);
  t("reunion_synthese", "🗂️", "Défendre un jeune en réunion de synthèse", "Un jeune risque un placement plus dur. Le juge, le psychologue et l'assistante sociale hésitent.", [1, 3], [0.5, "charme"],
    ["Tu plaides pour un maintien avec un soutien renforcé. Le juge suit et le jeune garde sa chance.", { honnete: 2, repute: 3, P: [4, 4, 5, 3], flag: { edu_chance: 7 } }],
    ["Tu proposes un compromis. Le jeune est déplacé sans rupture totale.", { P: [2, 2, 2, 3] }],
    ["Tu n'arrives pas à convaincre. Le jeune est placé dans une structure plus stricte, il te le reproche.", { bonheur: -5, P: [0, -1, -1, 5] }]);
  t("ancien_eleve", "🎓", "Retrouver un ancien jeune", "Un homme t'aborde dans la rue. Il t'appelle par ton prénom, il a un costume et un bébé dans une poussette.", [2, 3], [0.7, "bonte"],
    ["Il te remercie. Il dit que sans toi il ne serait pas là. Tu rentres chez toi les yeux humides.", { bonheur: 9, repute: 3, P: [2, 4, 4, -2] }], null,
    ["Il te croise sans te voir. Tu te demandes ce qu'il est devenu.", { bonheur: -2, P: [0, 0, 0, 1] }], { req: "edu_lien", w: 7 });
  t("projet_structure", "🏠", "Fonder une petite structure", "Un appartement, six jeunes, trois éducateurs. Un projet à toi, à taille humaine.", [2, 3], [0.5, "ambition"],
    ["La structure ouvre et trouve son équilibre. Le département t'accorde un financement pérenne.", { $: "s0.3", bonheur: 6, repute: 5, P: [3, 6, 6, 3], promote: true }],
    ["La structure ouvre avec peu de moyens. Tu travailles beaucoup, tu tiens.", { $: "s0.05", bonheur: 2, P: [2, 4, 3, 5] }],
    ["Le financement est coupé en cours d'année. Tu dois fermer et replacer les jeunes.", { bonheur: -7, P: [0, -2, -2, 7] }]);
  t("distinction_social", "🏅", "Recevoir une distinction", "Une préfète te remet une médaille pour trente ans de service auprès des enfants.", [3, 3], [0.6, "bonte"],
    ["Tu reçois la médaille entouré de jeunes d'hier devenus adultes. Tu ne trouves pas tes mots.", { bonheur: 9, repute: 6, P: [2, 5, 7, -2], promote: true }], null,
    ["Tu refuses la médaille. Elle est pour toute l'équipe, dis-tu. L'équipe te félicite d'avoir refusé.", { bonheur: 4, honnete: 2, P: [1, 3, 3, 0] }], { req: "edu_theatre", w: 6 });
}

// ---------- Comptabilité ----------
{
  const t = M("comptable");
  t("premiere_cloture", "📒", "Boucler ta première clôture", "Une PME de plomberie, une boîte à chaussures de factures et un gérant qui oublie tout ce qui date d'avant mars.", [0, 1], [0.5, "prudent"],
    ["Tu retrouves chaque facture et le bilan tombe juste au centime. Le gérant t'offre une caisse de vin.", { $: "s0.05", repute: 2, P: [3, 3, 3, 3], flag: { compta_rigueur: 5 } }],
    ["Tu boucles avec un écart de deux cents euros. Tu le mets en divers en priant.", { P: [1, 1, 0, 3] }],
    ["Tu te trompes de signe sur une ligne. Le commissaire aux comptes relève l'erreur en pleine réunion.", { bonheur: -4, repute: -2, P: [0, 0, -2, 5] }]);
  t("tva_chasse", "🔍", "Traquer l'écart de TVA", "Un écart de trois cent douze euros sur la déclaration. Tu as passé trois nuits dessus.", [0, 2], [0.5, "intel"],
    ["Tu trouves l'écart, un avoir mal imputé. Tu t'offres un café, deux, trois.", { bonheur: 3, P: [4, 2, 2, 2] }],
    ["Tu régularises à la louche, en provisionnant. La déclaration part, l'écart dort.", { P: [2, 0, 0, 3] }],
    ["Tu retardes la déclaration. L'administration envoie une pénalité à ton client.", { $: "-s0.05", repute: -3, bonheur: -3, P: [0, -1, -3, 5] }]);
  t("client_fraude", "🎭", "Refuser de maquiller des comptes", "Un client te demande de gonfler son bénéfice pour obtenir un prêt. Il parle d'une prime de cinq mille euros.", [1, 3], [0.55, "honnete"],
    ["Tu refuses poliment et expliques le risque pénal. Le client te quitte, mais un banquier te recommande pour ton sérieux.", { honnete: 4, repute: 3, P: [3, 3, 4, 3] }],
    ["Tu refuses sans explication. Le client te traite de peureux et part chez un confrère moins regardant.", { honnete: 2, P: [1, -1, 0, 3] }],
    ["Tu acceptes. Un an plus tard, un contrôle fiscal arrive et ton nom figure dans le dossier.", { $: "-s0.35", honnete: -5, repute: -8, bonheur: -7, P: [-3, -3, -8, 9], flag: { compta_trouble: 8 } }]);
  t("controle_fiscal", "🧾", "Défendre un client en contrôle fiscal", "Trois inspecteurs, deux jours, cinquante classeurs et un gérant qui transpire.", [1, 3], [0.5, "prudent"],
    ["Tes dossiers sont si propres que les inspecteurs n'ont rien à redire. Le gérant t'embrasse presque.", { $: "s0.15", repute: 4, P: [4, 4, 5, 4], flag: { compta_rigueur: 6 } }],
    ["Le contrôle se termine sur un petit redressement. Tu négocies les pénalités à la baisse.", { P: [2, 2, 2, 4] }],
    ["Un classeur manquant cause un redressement lourd. Le gérant te reproche ta rigueur lacunaire.", { $: "-s0.1", repute: -4, bonheur: -4, P: [0, -2, -3, 7] }]);
  t("nuit_bilan", "🌙", "Boucler les comptes de fin d'année", "Le 31 décembre, minuit. Un client t'a envoyé ses pièces à vingt-trois heures. Il veut tout avant le premier de l'an.", [1, 3], [0.5, "prudent"],
    ["Tu boucles en trois heures avec un thermos de thé et une playlist. Tu t'endors heureux à l'aube.", { $: "s0.08", bonheur: 2, sante: -2, P: [3, 2, 2, 5] }],
    ["Tu boucles à moitié et expliques au client que le reste attendra. Il grogne, puis comprend.", { P: [1, 0, 0, 4] }],
    ["Tu fais une erreur d'inattention et le bilan est faux. Le client le découvre en février.", { $: "-s0.08", bonheur: -4, repute: -3, P: [-1, -1, -3, 6] }]);
  t("logiciel_compta", "💻", "Migrer vers un nouveau logiciel", "Un logiciel moderne, automatisé, qui lit les factures tout seul. Il fera dix fois ton travail ou dix fois ton erreur.", [1, 3], [0.5, "intel"],
    ["Tu migres sans heurts et gagnes deux jours par mois. Tes clients reçoivent des rapports lisibles.", { $: "-s0.03", repute: 3, P: [4, 4, 4, 1], flag: { compta_outil: 6 } }],
    ["Tu migres avec quelques bugs. Les écarts disparaissent au bout de trois mois.", { P: [2, 2, 1, 3] }],
    ["Le logiciel écrase deux mois de saisie. Tu récupères de justesse grâce à une sauvegarde de la veille.", { bonheur: -5, P: [0, -1, -2, 6] }]);
  t("fraude_decouverte", "🚨", "Découvrir un détournement", "Un trésorier de club détourne chaque mois cent cinquante euros. Les écritures sont trop propres pour être vraies.", [1, 3], [0.5, "courage"],
    ["Tu alertes le président avec les preuves. Le trésorier avoue et rembourse. L'association t'offre un dîner.", { honnete: 3, repute: 3, P: [4, 3, 4, 4] }],
    ["Tu en parles au trésorier en privé. Il rembourse en silence, l'honneur est sauf et le système aussi.", { P: [2, 1, 1, 4] }],
    ["Tu te tais, par peur. Le détournement dure trois ans de plus avant d'éclater.", { honnete: -3, repute: -3, bonheur: -3, P: [-1, -1, -3, 6] }]);
  t("cabinet_comptable", "🏢", "Ouvrir ton cabinet", "Une plaque en laiton, un ordinateur d'occasion, vingt-cinq clients récupérés et une assurance qui coûte plus que ton loyer.", [1, 3], [0.5, "ambition"],
    ["Le cabinet démarre fort. Tes clients te suivent et en ramènent d'autres. Tu embauches un collaborateur.", { $: "s0.3", bonheur: 5, P: [3, 5, 5, 3], flag: { compta_cabinet: 7 } }],
    ["Le cabinet tient avec tes fidèles. Tu travailles le dimanche et tu te dis que ça ira mieux.", { $: "s0.05", P: [2, 3, 2, 5] }],
    ["Un gros client part et fait basculer la trésorerie. Tu empruntes pour tenir.", { $: "-s0.2", bonheur: -5, P: [0, -1, -1, 6] }]);
  t("expert_judiciaire", "⚖️", "Être nommé expert judiciaire", "Un tribunal te demande d'expertiser la comptabilité d'une société en faillite. Les avocats se disputent chaque virgule.", [2, 3], [0.5, "honnete"],
    ["Ton rapport est précis, neutre et inattaquable. Le tribunal te cite en exemple.", { $: "s0.3", repute: 5, P: [5, 5, 6, 4], flag: { compta_expert: 7 } }],
    ["Ton rapport est contesté sur deux points. Le juge tranche à moitié en ta faveur.", { $: "s0.1", repute: 1, P: [3, 3, 2, 5] }],
    ["Une avocate démonte ton rapport en audience. Tu en sors rouge, mais plus prudent.", { repute: -4, bonheur: -4, P: [1, -1, -3, 6] }]);
  t("grand_commissaire", "🏛️", "Certifier les comptes d'un grand groupe", "Un groupe coté, dix mille pages de comptes, une signature qui engage ta réputation et ton cabinet.", [3, 3], [0.45, "prudent"],
    ["Tu certifies avec rigueur et honnêteté. Le groupe te reconduit, ta signature vaut de l'or.", { $: "s1", repute: 6, P: [4, 6, 7, 4], promote: true }],
    ["Tu certifies avec des réserves. Le groupe fait la moue, le marché n'y voit que du feu.", { $: "s0.3", P: [3, 3, 3, 5] }],
    ["Tu ne vois pas une manipulation. Le scandale éclate un an plus tard et ta signature est mise en cause.", { $: "-s0.5", honnete: -3, repute: -9, bonheur: -8, P: [-3, -4, -9, 9] }], { req: "compta_expert", w: 6 });
}

// ---------- Assistanat de direction ----------
{
  const t = M("assistant_direction");
  t("agenda_impossible", "🗓️", "Concilier un agenda impossible", "Le directeur a trois réunions au même créneau, un déjeuner avec un ministre et un rendez-vous chez le dentiste qu'il refuse de décaler.", [0, 1], [0.5, "prudent"],
    ["Tu jongles avec brio et personne ne s'aperçoit de rien. Ton directeur dit « tu me sauves » sans lever les yeux.", { $: "s0.05", repute: 2, P: [3, 4, 3, 4], flag: { ass_confiance: 5 } }],
    ["Tu sacrifies le dentiste. Il grogne mais il vient.", { P: [1, 1, 0, 3] }],
    ["Tu inverses deux rendez-vous. Le ministre attend dix minutes dans le hall, devant les caméras.", { bonheur: -4, repute: -3, P: [0, -1, -3, 6] }]);
  t("cafe_directeur", "☕", "Dompter les habitudes du patron", "Il boit un double expresso à neuf heures, un thé à quinze, ne supporte ni le sucre ni les questions avant midi.", [0, 3], [0.5, "charme"],
    ["Tu devines chacun de ses besoins avant qu'il ne les formule. Il en parle à ses amis, à qui il te présente.", { repute: 2, bonheur: 2, P: [3, 5, 3, 2] }],
    ["Tu t'en tiens aux rituels habituels. Il te remercie d'un geste.", { P: [1, 2, 1, 2] }],
    ["Tu oublies son thé, une fois. Le silence du patron dure jusqu'à seize heures.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("secret_confie", "🤫", "Garder un secret de direction", "Tu as vu le tableau des licenciements avant les intéressés. Une amie du service compta te demande si ça va aller.", [1, 3], [0.55, "honnete"],
    ["Tu te tais, tu écoutes, tu la soutiens avec douceur sans rien dire. Ton directeur apprend que tu sais te taire.", { honnete: 2, repute: 3, P: [3, 4, 4, 5], flag: { ass_confiance: 7 } }],
    ["Tu laisses entendre qu'elle devrait postuler ailleurs. L'indice est lu.", { bonheur: -2, honnete: -1, P: [0, 0, 0, 5] }],
    ["Tu lui racontes tout. La rumeur gagne l'entreprise et ton directeur sait d'où elle vient.", { honnete: -4, repute: -6, bonheur: -5, P: [-2, -3, -6, 8] }]);
  t("voyage_affaire", "✈️", "Organiser un voyage d'affaires", "Cinq jours, quatre villes, trois fuseaux horaires, un directeur allergique aux couloirs d'hôtel qui sentent la moquette.", [1, 3], [0.5, "prudent"],
    ["Tu orchestres tout au détail près, du chauffeur au dessert. Le directeur rentre ravi et te rapporte un foulard.", { $: "s0.1", repute: 3, bonheur: 3, P: [3, 5, 4, 3] }],
    ["Le voyage se déroule avec un retard de vol, un malentendu d'hôtel et un excellent restaurant.", { P: [2, 3, 2, 4] }],
    ["Tu réserves à la mauvaise date. Le directeur dort dans une chambre qui n'a pas de rideaux.", { bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("conflit_collegue", "😬", "Gérer la jalousie d'une collègue", "Une autre assistante estime que tu as obtenu ton poste par favoritisme. Elle te le fait savoir devant l'imprimante.", [1, 3], [0.5, "charme"],
    ["Tu lui proposes de te seconder sur un dossier. Elle accepte, vous devenez alliées.", { bonheur: 3, repute: 2, P: [2, 5, 3, 2] }],
    ["Tu ignores la remarque. Elle ricane, puis s'éloigne.", { P: [0, 0, 0, 3] }],
    ["Tu réponds sèchement. La tension s'installe et se voit à la machine à café.", { bonheur: -3, repute: -2, P: [0, -2, -1, 4] }]);
  t("erreur_courriel", "📨", "Rattraper un courriel envoyé par erreur", "Tu viens d'envoyer le brouillon d'un communiqué confidentiel à toute la liste de diffusion. Trente secondes pour réagir.", [0, 3], [0.5, "prudent"],
    ["Tu rappelles le message à temps. Deux personnes l'ont lu. Tu leur demandes l'oubli, ils sourient.", { bonheur: 2, P: [2, 2, 1, 4] }],
    ["Tu préviens ton directeur en premier. Il rit, ça arrive aux meilleurs.", { bonheur: -1, P: [1, 1, 0, 4] }],
    ["Tu tardes. Le communiqué se retrouve dans la presse le soir même, le patron cherche un coupable.", { repute: -5, bonheur: -6, P: [-2, -2, -5, 8] }]);
  t("gala_entreprise", "🥂", "Organiser la soirée annuelle", "Quatre cents invités, un thème imposé, un orchestre capricieux et un menu végétarien qui ne fait pas l'unanimité.", [1, 3], [0.55, "creatif"],
    ["La soirée est une réussite. Le PDG t'embrasse sur les deux joues devant tous. Tu rentres à l'aube sans chaussures.", { $: "s0.1", bonheur: 5, repute: 4, P: [3, 6, 5, 3], flag: { ass_soiree: 6 } }],
    ["La soirée est correcte. Quelques plats refroidis, un micro qui siffle, une ambiance agréable.", { P: [2, 3, 2, 3] }],
    ["Le traiteur n'arrive pas. Tu sauves la soirée avec cent pizzas, un miracle et un peu de honte.", { bonheur: -3, repute: 1, P: [1, 1, 0, 6] }]);
  t("promotion_assistante", "📈", "Négocier une promotion", "Cinq ans à ses côtés. Tu connais ses dossiers mieux que lui. Tu oses demander un titre de chef de cabinet.", [1, 3], [0.5, "ambition"],
    ["Il accepte tout de suite. Tu changes de bureau et d'étiquette, tu le remercies avec une pointe de colère.", { $: "s0.3", repute: 3, bonheur: 5, P: [2, 5, 4, 2], promote: true }],
    ["Il hésite et promet. Rien ne bouge pendant six mois.", { bonheur: -2, P: [0, 0, 0, 3] }],
    ["Il refuse net. Tu postules ailleurs, il te propose finalement une prime.", { $: "s0.05", bonheur: -3, P: [0, -1, 0, 4] }], { req: "ass_confiance", w: 7 });
  t("crise_entreprise", "🚨", "Tenir la maison pendant la crise", "Le patron est hospitalisé. Le comité de direction se tourne vers toi pour savoir quoi dire à la presse.", [2, 3], [0.45, "courage"],
    ["Tu proposes un communiqué sobre, rassurant, d'une clarté parfaite. La presse suit et l'action reste stable.", { $: "s0.3", repute: 6, P: [4, 5, 7, 7], flag: { ass_crise: 7 } }],
    ["Tu rédiges un communiqué prudent. Il passe sans éclat.", { P: [2, 3, 3, 6] }],
    ["Ton message laisse entendre une gravité excessive. L'action chute de quatre pour cent en une heure.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }]);
  t("chef_de_cabinet", "🏛️", "Devenir le bras droit incontournable", "Ton patron est nommé à la tête du groupe. Il veut t'emmener. Tu hésites entre fidélité et liberté.", [3, 3], [0.55, "ambition"],
    ["Tu le suis et deviens directrice de cabinet. Tout passe par ton bureau, tout le monde te salue.", { $: "s0.6", repute: 5, bonheur: 5, P: [3, 6, 7, 4], promote: true }],
    ["Tu restes dans ta maison. Ton patron comprend, tu gardes ta paix et ton équipe.", { $: "s0.1", bonheur: 3, P: [2, 3, 3, 1] }],
    ["Tu pars chez un concurrent. Ton ancien patron ne te le pardonne qu'à moitié.", { $: "s0.2", bonheur: -2, repute: -2, P: [1, -2, 0, 4] }], { req: "ass_crise", w: 6 });
}

// ---------- Assurances ----------
{
  const t = M("assureur");
  t("premiere_expertise", "🔍", "Expertiser ton premier sinistre", "Une cuisine incendiée, une famille en pleurs, un voisin qui dit avoir vu de la fumée dès le matin.", [0, 1], [0.5, "intel"],
    ["Tu retraces l'origine du feu et prouves la défaillance d'un four. La famille est indemnisée sans heurts.", { $: "s0.05", repute: 2, bonheur: 2, P: [4, 3, 3, 3], flag: { assur_honnete: 4 } }],
    ["Tu classes le dossier avec quelques réserves. L'indemnité est correcte.", { P: [2, 1, 1, 3] }],
    ["Tu te trompes sur la cause. La famille attend trois mois de plus et une enquête s'ouvre.", { bonheur: -3, repute: -2, P: [0, -1, -2, 5] }]);
  t("client_fraudeur", "🕵️", "Débusquer une fraude", "Un client déclare un vol de montre de luxe. Les dates se contredisent, la facture est floue.", [0, 3], [0.5, "intel"],
    ["Tu démontes la fraude avec trois recoupements. L'assuré renonce, l'entreprise te félicite.", { $: "s0.1", repute: 3, P: [4, 3, 4, 3] }],
    ["Tu transmets le dossier à l'enquêteur. L'assuré retire sa déclaration.", { P: [2, 1, 1, 3] }],
    ["Tu accuses à tort un client honnête. Il porte plainte et ton chef s'agace.", { $: "-s0.1", repute: -5, bonheur: -4, P: [-1, -2, -4, 6] }]);
  t("catastrophe_naturelle", "🌊", "Gérer une vague de sinistres", "Une tempête a fauchée deux mille toitures dans la région. Ton téléphone sonne depuis six heures, sans interruption.", [1, 3], [0.5, "courage"],
    ["Tu organises des équipes de terrain et traites les dossiers par urgence. Les familles te sont reconnaissantes, tu t'effondres en rentrant.", { $: "s0.2", repute: 5, sante: -3, P: [4, 5, 6, 6], flag: { assur_crise: 6 } }],
    ["Tu tiens bon et suis les procédures. L'entreprise est débordée, tu l'es aussi.", { sante: -2, P: [2, 2, 2, 6] }],
    ["Tu perds le fil de tes dossiers. Des familles attendent quatre mois, le journal local s'en mêle.", { repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }]);
  t("clause_cachee", "📜", "Découvrir une clause défavorable", "Un contrat écrit en petits caractères prive une famille de son indemnisation. Tu es le seul à le voir.", [1, 3], [0.55, "honnete"],
    ["Tu alertes ta direction et obtiens que la clause soit réécrite pour tous les clients. Tu es respecté.", { honnete: 4, repute: 4, P: [3, 4, 5, 4] }],
    ["Tu signales le cas et laisses la direction trancher. L'indemnisation est accordée à titre commercial.", { honnete: 1, P: [2, 3, 3, 4] }],
    ["Tu appliques la clause. La famille n'est pas indemnisée et le journal s'empare du dossier.", { honnete: -3, repute: -5, bonheur: -4, P: [-1, -2, -5, 7] }]);
  t("negociation_indemnite", "🤝", "Négocier une indemnité délicate", "Un artisan blessé réclame trois fois ce que les barèmes accordent. Son avocat est calme et précis.", [1, 3], [0.5, "charme"],
    ["Tu trouves un accord équilibré. L'artisan est dédommagé correctement, l'entreprise y gagne en image.", { $: "s0.15", repute: 3, P: [3, 5, 4, 4] }],
    ["Tu serres les cordons et l'accord est étroit. Chacun repart mécontent, signe pourtant.", { P: [1, 1, 0, 4] }],
    ["Tu refuses obstinément. L'affaire part au tribunal et coûte le double.", { $: "-s0.1", repute: -3, bonheur: -4, P: [0, -2, -2, 6] }]);
  t("controle_actuariel", "📊", "Passer un audit interne", "Un auditeur épluche tes dossiers de l'année. Un oubli pourrait ressembler à un favoritisme.", [1, 3], [0.55, "prudent"],
    ["Tes dossiers sont irréprochables. L'auditeur le note par écrit.", { repute: 3, P: [3, 3, 4, 3], flag: { assur_honnete: 6 } }],
    ["Deux erreurs mineures sont relevées et corrigées. L'audit passe sans trop de mal.", { P: [1, 1, 1, 4] }],
    ["Un dossier est jugé trop favorable à un client ami. L'audit te met en retrait.", { repute: -5, bonheur: -5, P: [-1, -3, -5, 7] }]);
  t("produit_nouveau", "💡", "Lancer un nouveau contrat", "Une assurance pour les vélos électriques. Le marché est vierge, les risques mal connus.", [2, 3], [0.5, "creatif"],
    ["Le produit explose. Les chiffres dépassent les prévisions et la direction te félicite.", { $: "s0.4", repute: 4, P: [4, 5, 5, 3], flag: { assur_produit: 7 } }],
    ["Le produit se vend modestement. Les sinistres sont peu nombreux et le bilan correct.", { $: "s0.1", P: [3, 3, 2, 3] }],
    ["Les vols de vélos explosent. Le contrat perd de l'argent et il faut le retirer.", { $: "-s0.15", repute: -3, bonheur: -4, P: [0, -1, -2, 6] }]);
  t("guerre_prix", "💰", "Résister à une guerre des prix", "Un concurrent casse les tarifs de vingt pour cent. Le directeur veut suivre, tu refuses.", [2, 3], [0.5, "prudent"],
    ["Tu proposes de valoriser le service et la rapidité d'indemnisation. Les clients restent fidèles, l'entreprise prospère.", { $: "s0.3", repute: 4, P: [4, 5, 5, 3] }],
    ["Tu suis à moitié, en rognant les marges. Le chiffre baisse, l'ambiance aussi.", { $: "-s0.05", P: [1, 1, 0, 5] }],
    ["La direction suit et casse les prix. Un an plus tard, les pertes explosent.", { $: "-s0.2", bonheur: -4, P: [0, -2, -2, 7] }]);
  t("directeur_regional", "🏢", "Prendre la direction régionale", "Dix agences, cent salariés et une région qui ne te connaît pas.", [2, 3], [0.5, "ambition"],
    ["Tu motives les agences et uniformises les pratiques. En deux ans, la région devient la meilleure du groupe.", { $: "s0.5", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true }],
    ["Tu tiens la région sans révolution. Les chiffres restent corrects.", { $: "s0.15", P: [3, 4, 3, 3] }],
    ["Une agence détourne des fonds sans que tu le saches. Le scandale t'éclabousse.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -3, -4, 8] }], { req: "assur_crise", w: 6 });
  t("assurer_l_impossible", "🎭", "Assurer l'impossible", "Un client veut assurer un voyage dans l'espace, un autre le sourire d'une actrice, un troisième le soupçon de pluie sur son mariage.", [3, 3], [0.5, "creatif"],
    ["Tu inventes un contrat sur mesure et le fais accepter par les réassureurs. Ta réputation devient légendaire.", { $: "s0.8", repute: 7, bonheur: 6, P: [4, 6, 8, 3], promote: true }],
    ["Tu proposes une assurance simplifiée. Le client accepte, sans enthousiasme.", { $: "s0.2", P: [2, 3, 2, 2] }],
    ["Le sinistre arrive. Le contrat était mal rédigé, la compagnie paie cher.", { $: "-s0.3", repute: -4, bonheur: -5, P: [0, -2, -3, 8] }], { req: "assur_produit", w: 6 });
}

// ---------- Ressources humaines ----------
{
  const t = M("ressources_humaines");
  t("premier_entretien", "🪑", "Mener ton premier entretien d'embauche", "Un candidat intimidé, une fiche de poste mal faite et un directeur qui lit son téléphone au fond de la salle.", [0, 1], [0.5, "charme"],
    ["Tu mets le candidat à l'aise et trouves ce qu'il vaut. Il est embauché et devient une valeur sûre.", { $: "s0.05", repute: 2, P: [3, 3, 3, 2], flag: { rh_nez: 5 } }],
    ["Tu suis la grille d'entretien. Le candidat est embauché, il est correct.", { P: [2, 1, 1, 2] }],
    ["Tu te fies à son sourire. Il démissionne au bout de quatre mois en laissant un dossier en retard.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("annonce_licenciement", "📄", "Annoncer un licenciement", "Un salarié de vingt ans d'ancienneté, une table de réunion en verre et une boîte de mouchoirs que tu poses sans y penser.", [1, 3], [0.55, "bonte"],
    ["Tu annonces avec humanité et proposes un accompagnement sérieux. Il part triste, sans rancune, et t'écrit trois mois plus tard.", { bonte: 3, repute: 3, bonheur: -2, P: [3, 4, 4, 5], flag: { rh_humain: 6 } }],
    ["Tu suis le protocole. Le salarié part froid, le silence est lourd.", { bonheur: -3, P: [1, 0, 0, 5] }],
    ["Tu te trompes de date. Le salarié apprend la nouvelle de la bouche d'un collègue, il prend un avocat.", { $: "-s0.08", bonheur: -5, repute: -4, P: [-1, -2, -4, 7] }]);
  t("harcelement_signale", "🚨", "Traiter un signalement de harcèlement", "Une salariée t'avoue des propos déplacés de la part d'un directeur. Il est apprécié, elle est discrète.", [1, 3], [0.55, "courage"],
    ["Tu ouvres une enquête rigoureuse et protèges la salariée. La vérité éclate, le directeur est écarté.", { honnete: 3, repute: 4, P: [4, 4, 6, 6], flag: { rh_enquete: 7 } }],
    ["Tu traites le dossier avec lenteur. La salariée demande sa mutation.", { bonheur: -3, P: [0, -1, 0, 6] }],
    ["Tu minimises par prudence. La salariée saisit l'inspection du travail et le dossier te revient en pleine figure.", { $: "-s0.1", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -6, 8] }]);
  t("conflit_equipe", "🌪️", "Rétablir la paix dans une équipe", "Deux responsables se détestent depuis trois ans. Les réunions ressemblent à des tribunaux.", [1, 3], [0.5, "charme"],
    ["Tu organises une médiation et un déjeuner à trois. Ils déposent les armes et se saluent à l'ascenseur.", { bonheur: 3, repute: 3, P: [3, 5, 4, 3] }],
    ["Tu changes les rôles. Le conflit s'adoucit sans disparaître.", { P: [2, 2, 1, 4] }],
    ["Tu prends parti pour l'un. L'autre démissionne en emmenant trois collègues.", { bonheur: -4, repute: -3, P: [0, -2, -3, 6] }]);
  t("negociation_syndicale", "✊", "Négocier avec les syndicats", "Un plan de réorganisation, trois syndicats, une grève qui menace pour lundi.", [1, 3], [0.5, "charme"],
    ["Tu obtiens un accord sans grève et un climat apaisé. La direction applaudit, les syndicats aussi.", { $: "s0.2", repute: 4, P: [4, 5, 5, 5], flag: { rh_dialogue: 7 } }],
    ["La grève dure deux jours. Tu finis par trouver un compromis.", { P: [2, 2, 2, 6] }],
    ["Les négociations échouent. Le conflit dure un mois, l'entreprise perd gros.", { $: "-s0.15", repute: -5, bonheur: -6, P: [-1, -3, -4, 8] }]);
  t("recrutement_difficile", "🔎", "Recruter un profil rare", "Un ingénieur spécialisé en cryptographie, deux autres entreprises sur le coup, un salaire à négocier à la hausse.", [1, 3], [0.5, "intel"],
    ["Tu le convaincs avec un projet et une équipe plutôt qu'avec un salaire. Il signe et fait gagner un marché à l'entreprise.", { $: "s0.15", repute: 4, P: [4, 4, 5, 3] }],
    ["Tu augmentes l'offre. Il accepte, les autres salariés grincent.", { $: "-s0.03", P: [2, 2, 1, 4] }],
    ["Tu le perds au profit d'un concurrent. Le poste reste vide six mois.", { bonheur: -3, P: [0, -1, -1, 4] }]);
  t("burn_out_equipe", "🪫", "Détecter un burn-out", "Une chef de projet répond aux courriels à trois heures du matin. Elle a perdu cinq kilos en deux mois.", [1, 3], [0.55, "bonte"],
    ["Tu la convoques doucement et organises un congé. Elle revient reposée et te remercie d'avoir osé.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 4, 4, 3] }],
    ["Tu lui conseilles de lever le pied. Elle sourit et ne change rien.", { P: [1, 0, 0, 4] }],
    ["Tu ne vois rien. Elle s'effondre en réunion, hospitalisée trois semaines.", { bonheur: -5, repute: -3, P: [-1, -2, -3, 7] }]);
  t("plan_social", "📉", "Piloter un plan social", "Cent vingt postes, une usine, des familles et un directeur qui t'impose les chiffres.", [2, 3], [0.5, "courage"],
    ["Tu obtiens des reclassements et des formations pour la plupart. Le plan est dur mais humain.", { $: "-s0.05", bonte: 2, repute: 4, bonheur: -3, P: [4, 5, 5, 8] }],
    ["Tu appliques le plan avec rigueur. Les conditions sont correctes, l'ambiance est glaciale.", { bonheur: -4, P: [1, 1, 0, 8] }],
    ["Le plan est attaqué en justice et annulé. Tu dois tout reprendre.", { $: "-s0.15", repute: -5, bonheur: -6, P: [-1, -3, -4, 9] }]);
  t("culture_entreprise", "🌱", "Réinventer la culture d'entreprise", "Un baromètre social au plus bas, des départs en cascade, un PDG qui t'ouvre sa porte.", [2, 3], [0.5, "creatif"],
    ["Tu lances quatre actions simples, concrètes. Le baromètre remonte et les départs s'arrêtent.", { $: "s0.3", repute: 5, bonheur: 4, P: [4, 6, 6, 4], flag: { rh_culture: 7 } }],
    ["Tu proposes des ateliers. L'effet est lent et diffus.", { $: "s0.05", P: [2, 3, 2, 3] }],
    ["Une initiative maladroite est moquée. Le malaise s'installe.", { bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("drh_groupe", "🏢", "Devenir directeur des ressources humaines", "Le groupe te nomme DRH. Dix mille salariés, une charte à écrire, un comité exécutif exigeant.", [3, 3], [0.5, "ambition"],
    ["Tu portes une politique humaine et ambitieuse. Le groupe recrute mieux, perd moins et devient un modèle.", { $: "s0.9", repute: 6, bonheur: 6, P: [4, 6, 8, 4], promote: true }],
    ["Tu tiens la fonction avec compétence. Les salariés ne te détestent pas, ce qui est déjà beaucoup.", { $: "s0.3", P: [3, 4, 4, 3] }],
    ["Un scandale managérial éclate. Tu es tenu pour responsable devant le comité.", { $: "-s0.2", repute: -6, bonheur: -6, P: [-1, -3, -5, 8] }], { req: "rh_culture", w: 6 });
}

// ---------- Urbanisme ----------
{
  const t = M("urbaniste");
  t("plan_quartier", "🗺️", "Dessiner le plan d'un quartier", "Un terrain vague, trois hectares, huit contraintes de plan local et un maire qui rêve d'une place ronde.", [0, 1], [0.5, "creatif"],
    ["Ton plan mêle logements, jardins et commerces. La concertation applaudit et le maire te félicite.", { $: "s0.08", repute: 3, P: [4, 3, 3, 2], flag: { urba_plan: 5 } }],
    ["Ton plan est conforme et sans relief. Il sera réalisé tel quel.", { P: [2, 1, 1, 2] }],
    ["Tu oublies un accès pompiers. Le service des risques te renvoie le plan avec trois feuilles rouges.", { bonheur: -3, P: [0, 0, -2, 4] }]);
  t("reunion_publique", "🗣️", "Affronter une réunion publique", "Deux cents habitants en colère, un projet de tramway, un micro qui grésille et un vieux monsieur qui hurle.", [0, 3], [0.5, "charme"],
    ["Tu écoutes, tu notes, tu réponds à chaque objection par une proposition. La salle applaudit et le monsieur te serre la main.", { repute: 4, P: [3, 5, 5, 3], flag: { urba_concert: 6 } }],
    ["Tu tiens la réunion sans éclat. Les opposants restent opposés.", { P: [1, 2, 1, 4] }],
    ["Tu perds ton calme. La vidéo de ta réponse fait le tour du quartier.", { repute: -4, bonheur: -4, P: [0, -2, -3, 6] }]);
  t("opposition_riverains", "🏘️", "Désamorcer l'opposition des riverains", "Un collectif conteste ton projet d'immeuble. Les pancartes poussent comme des champignons.", [1, 3], [0.5, "sociable"],
    ["Tu les invites à co-concevoir un jardin partagé. Le projet évolue et le collectif devient allié.", { repute: 4, bonheur: 3, P: [4, 5, 5, 3] }],
    ["Tu modifies le projet de façon cosmétique. Le collectif ne désarme pas.", { P: [1, 1, 0, 4] }],
    ["Tu refuses de les rencontrer. Ils portent plainte, le projet est suspendu un an.", { $: "-s0.05", repute: -3, bonheur: -4, P: [0, -2, -2, 6] }]);
  t("ecoquartier", "🌳", "Conduire un écoquartier", "Panneaux solaires, toits végétalisés, mobilités douces. Un budget serré et des promoteurs rétifs.", [1, 3], [0.5, "creatif"],
    ["L'écoquartier sort de terre, loué dans la presse. Les habitants y vivent bien, les promoteurs en font un modèle.", { $: "s0.3", repute: 5, bonheur: 4, P: [5, 5, 7, 3], flag: { urba_eco: 7 } }],
    ["L'écoquartier sort amputé de la moitié de ses ambitions. Il reste honorable.", { $: "s0.1", repute: 1, P: [3, 3, 3, 3] }],
    ["Le chantier dérape, les toits fuient. L'écoquartier devient un cas d'école à ne pas suivre.", { $: "-s0.1", repute: -4, bonheur: -5, P: [0, -2, -4, 7] }]);
  t("conflit_promoteur", "🏗️", "Résister à un promoteur influent", "Un promoteur veut doubler la hauteur d'un immeuble et promet un joli cadeau à la ville.", [1, 3], [0.55, "honnete"],
    ["Tu refuses la dérogation avec des arguments solides. Le maire te soutient, le promoteur sourit jaune.", { honnete: 3, repute: 4, P: [3, 3, 5, 5] }],
    ["Tu proposes un compromis sur la hauteur. Tout le monde râle un peu, c'est le signe d'un bon compromis.", { P: [2, 2, 2, 4] }],
    ["Tu cèdes. Le quartier se retrouve avec une tour qui bouche le ciel et une colère durable.", { $: "s0.2", honnete: -3, repute: -5, bonheur: -4, P: [0, 1, -4, 6], flag: { urba_corrompu: 8 } }]);
  t("friche_industrielle", "🏭", "Reconvertir une friche", "Cinq hectares de béton, une cheminée, un souvenir ouvrier et un budget qui fait grincer les dents.", [1, 3], [0.5, "creatif"],
    ["Ta reconversion mêle logements, ateliers d'artistes et un parc. Elle devient le cœur battant du quartier.", { $: "s0.35", repute: 6, bonheur: 5, P: [5, 5, 7, 3], flag: { urba_eco: 8 } }],
    ["Ta reconversion est sage, un peu terne. Elle donne vie à une zone morte.", { $: "s0.1", repute: 2, P: [3, 3, 3, 3] }],
    ["Un sol pollué est découvert, le budget explose. Le chantier s'arrête un an.", { $: "-s0.1", bonheur: -4, repute: -2, P: [0, -1, -1, 6] }]);
  t("transport_ville", "🚇", "Concevoir une ligne de transport", "Un métro, un tramway ou un bus à haut niveau de service. Chaque maire a son favori.", [2, 3], [0.5, "intel"],
    ["Tu proposes un tracé qui relie quartiers et emplois. La ligne est inaugurée et les habitants l'adoptent.", { $: "s0.4", repute: 5, bonheur: 4, P: [5, 5, 7, 4], flag: { urba_ligne: 7 } }],
    ["Tu réalises un compromis de tracé. Il dessert bien un tiers de la population.", { $: "s0.1", P: [3, 3, 3, 4] }],
    ["Une erreur d'estimation fait doubler le coût. Le maire te rend responsable devant le conseil.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -4, 7] }]);
  t("catastrophe_inondation", "🌊", "Repenser une ville inondable", "Une crue centennale vient d'inonder le centre. Il faut décider de reconstruire ou de déplacer.", [2, 3], [0.5, "courage"],
    ["Tu proposes un plan de zones tampons et de relogement choisi. Les habitants s'y rallient après un hiver difficile.", { $: "s0.3", repute: 5, P: [5, 5, 6, 7] }],
    ["Tu reconstruis en surélevant. La solution est correcte mais coûteuse.", { P: [2, 3, 2, 6] }],
    ["Tu reconstruis à l'identique par pression politique. Dix ans plus tard, la ville est sous l'eau à nouveau.", { honnete: -2, repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }]);
  t("livre_ville", "📘", "Écrire un livre sur la ville idéale", "Un éditeur te propose un essai. Tu as trente ans de projets à raconter et une obsession pour la place publique.", [2, 3], [0.5, "creatif"],
    ["Ton livre est acclamé par les élus et les étudiants. Il influence dix villes.", { $: "s0.3", repute: 6, bonheur: 5, P: [4, 5, 7, 2] }],
    ["Ton livre se vend aux convaincus. Quelques collègues le citent.", { $: "s0.05", repute: 1, P: [2, 3, 2, 1] }],
    ["Un critique te reproche un manifeste hors-sol. Tu rumines un moment.", { repute: -3, bonheur: -3, P: [0, -1, -2, 3] }]);
  t("grand_urbaniste", "🏙️", "Concevoir une capitale", "Un pays neuf, une capitale à bâtir, mille hectares et une vision à défendre devant un chef d'État.", [3, 3], [0.4, "ambition"],
    ["Ton plan est adopté. La capitale sort de terre et devient un sujet d'étude dans le monde entier.", { $: "s1.5", repute: 9, bonheur: 8, P: [5, 6, 10, 4], promote: true, pub: "📣 $nom dessine la capitale d'un pays neuf." }],
    ["Ton plan est adopté avec des coupes. La ville se fait, un peu moins belle que prévu.", { $: "s0.4", repute: 3, P: [3, 4, 4, 5] }],
    ["Un coup d'État interrompt le chantier. Tu rentres chez toi avec tes plans sous le bras.", { $: "-s0.1", bonheur: -6, P: [1, -1, 0, 7] }], { req: "urba_eco", w: 6 });
}

// ---------- Géomètre ----------
{
  const t = M("geometre");
  t("bornage_conflit", "📐", "Régler un conflit de bornage", "Deux voisins s'écharpent pour trente centimètres de haie. L'un des deux brandit un plan de 1952.", [0, 1], [0.5, "prudent"],
    ["Tu relèves trois repères anciens et prouves la limite exacte. Les deux voisins s'excusent et trinquent.", { $: "s0.05", repute: 3, P: [4, 4, 3, 3], flag: { geo_borne: 4 } }],
    ["Tu proposes un compromis géométrique. Chacun garde une dizaine de centimètres et râle.", { P: [2, 2, 1, 3] }],
    ["Tu te trompes de repère. Les voisins se disputent encore, désormais avec un avocat.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("terrain_difficile", "⛰️", "Mesurer un terrain accidenté", "Une pente à quarante pour cent, des ronces, un orage au loin et une station totale qui refuse de se synchroniser.", [0, 3], [0.5, "courage"],
    ["Tu boucles le relevé avant l'orage avec une précision au centimètre. Le client tape dans ses mains.", { $: "s0.05", repute: 2, P: [4, 3, 3, 3] }],
    ["Tu reviens le lendemain pour finir. Le relevé est correct, la pluie t'a trempé.", { sante: -1, P: [2, 1, 1, 3] }],
    ["Tu glisses dans la pente et casses ton instrument. La facture de remplacement te fait pâlir.", { $: "-s0.1", sante: -2, bonheur: -3, P: [0, 0, -1, 5] }]);
  t("erreur_plan", "⚠️", "Corriger une erreur sur un plan", "Un plan que tu as signé révèle un décalage de soixante centimètres. Un acheteur a déjà signé chez le notaire.", [1, 3], [0.55, "honnete"],
    ["Tu alertes immédiatement et proposes une rectification amiable. L'acheteur est dédommagé, l'affaire se règle.", { $: "-s0.08", honnete: 3, repute: 2, P: [3, 2, 3, 5] }],
    ["Tu corriges discrètement. L'acheteur ne s'en aperçoit pas, ta conscience si.", { honnete: -2, P: [0, 0, 0, 4] }],
    ["Tu caches l'erreur. Elle éclate en justice et ton assurance doit payer.", { $: "-s0.3", honnete: -4, repute: -6, bonheur: -5, P: [-2, -3, -6, 8] }]);
  t("lotissement_projet", "🏘️", "Diviser un terrain en lots", "Un propriétaire veut découper vingt hectares en soixante lots. Il ne parle que de rentabilité.", [1, 3], [0.5, "intel"],
    ["Tu proposes un découpage qui préserve une trame verte. Le propriétaire ronchonne, puis vend tout en un an.", { $: "s0.3", repute: 3, P: [4, 5, 4, 3], flag: { geo_lot: 6 } }],
    ["Tu appliques le découpage commandé. Le plan est conforme et sans âme.", { $: "s0.1", P: [2, 2, 1, 2] }],
    ["Tu oublies un accès à une parcelle. Le lot reste enclavé et un recours est déposé.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -1, -2, 5] }]);
  t("trouvaille_fouille", "🏺", "Découvrir un vestige pendant un relevé", "Ton piquet heurte un mur de pierre. Dessous, une pièce d'un siècle et trois tessons d'amphore.", [0, 3], [0.5, "honnete"],
    ["Tu signales la trouvaille. Les archéologues arrivent et révèlent une villa romaine. Ta photo fait la une locale.", { repute: 4, bonheur: 4, P: [3, 4, 5, 3], flag: { geo_vestige: 7 } }],
    ["Tu signales la trouvaille par écrit. Le chantier est suspendu trois semaines.", { P: [2, 2, 2, 4] }],
    ["Tu enterres la découverte pour ne pas retarder le chantier. Un ouvrier t'en parle des mois plus tard.", { honnete: -3, repute: -4, bonheur: -3, P: [-1, -2, -3, 6] }]);
  t("technologie_drone", "🚁", "Adopter un drone de relevé", "Un petit appareil à lidar relève un champ en dix minutes. Il remplace ta journée de marche.", [1, 3], [0.5, "intel"],
    ["Tu maîtrises la technique et doubles ton rythme. Tes clients te trouvent moderne et fiable.", { $: "-s0.05", repute: 3, P: [4, 4, 4, 1], flag: { geo_drone: 6 } }],
    ["Tu l'utilises avec méfiance, en recoupant à la main. Il t'aide, sans te remplacer.", { P: [2, 2, 2, 2] }],
    ["Le drone tombe dans un étang. Le client rigole, l'assurance moins.", { $: "-s0.08", bonheur: -3, P: [0, 0, -1, 4] }]);
  t("expertise_judiciaire_geo", "⚖️", "Être expert dans un procès de limite", "Un tribunal te nomme pour dire où passe la limite entre deux domaines vieux de quatre siècles.", [2, 3], [0.5, "prudent"],
    ["Ton expertise est limpide. Le juge la reprend mot pour mot et félicite l'expert.", { $: "s0.2", repute: 4, P: [5, 4, 5, 4] }],
    ["Ton expertise est contestée. Le tribunal tranche à égalité, les deux parties font appel.", { P: [3, 2, 2, 5] }],
    ["Tu relèves une limite qui ne plaît à personne. Les deux parties te menacent.", { repute: -2, bonheur: -3, P: [1, 0, 0, 6] }]);
  t("cabinet_geo", "🏢", "Ouvrir ton cabinet de géomètre", "Un camion équipé, un stagiaire et une clientèle à bâtir, parcelle après parcelle.", [1, 3], [0.5, "ambition"],
    ["Le cabinet prend dès la première année. Notaires et promoteurs te recommandent.", { $: "s0.3", bonheur: 5, P: [3, 5, 5, 3], flag: { geo_cabinet: 7 } }],
    ["Le cabinet démarre doucement, au rythme des bornages. Tu es ton propre patron.", { $: "s0.05", bonheur: 2, P: [3, 3, 2, 3] }],
    ["Un concurrent installé te casse les prix. Tu dois emprunter pour tenir.", { $: "-s0.15", bonheur: -4, P: [0, -1, -1, 6] }]);
  t("cadastre_historique", "🗺️", "Reconstituer un cadastre disparu", "Les archives d'un village ont brûlé. Il faut tout refaire, parcelle après parcelle, avec les souvenirs des anciens.", [2, 3], [0.5, "intel"],
    ["Tu recrées le cadastre à partir de témoignages, de bornes et de plans. Le village te nomme citoyen d'honneur.", { $: "s0.2", repute: 5, bonheur: 6, P: [5, 5, 6, 3], promote: true }],
    ["Tu fournis un travail honorable, avec quelques zones d'ombre. Le village te sait gré de ton effort.", { $: "s0.05", repute: 2, P: [3, 3, 3, 3] }],
    ["Un conflit d'héritage ressurgit à cause de ton travail. Deux familles se brouillent pour vingt ans.", { bonheur: -5, repute: -3, P: [0, -2, -3, 6] }], { req: "geo_borne", w: 6 });
  t("ligne_horizon", "🌅", "Arpenter ton dernier terrain", "Tu relèves une dernière parcelle avant la retraite. Un pré, un chêne, un ruisseau.", [3, 3], [0.7, "bonte"],
    ["Tu poses ton dernier piquet à l'ombre du chêne. Le propriétaire te sert un verre. Tu ne mesures plus rien, tu regardes.", { bonheur: 8, repute: 2, P: [1, 3, 3, -2] }], null,
    ["Tu perds ton carnet dans le ruisseau. Tu le repêches, tu en ris.", { bonheur: 3, P: [0, 1, 0, 0] }], { req: "geo_cabinet", w: 6 });
}

// ---------- Interprétation ----------
{
  const t = M("interprete");
  t("premiere_cabine", "🎧", "Entrer en cabine pour la première fois", "Quarante minutes, deux langues, un conférencier qui parle comme une mitrailleuse et un binôme qui te sourit.", [0, 1], [0.5, "intel"],
    ["Tu tiens le rythme, tu trouves l'équivalent des jeux de mots. Ton binôme te dit « tu es faite pour ça ».", { $: "s0.05", repute: 2, P: [4, 3, 3, 3], flag: { inter_cabine: 5 } }],
    ["Tu perds quelques phrases et rattrapes le fil. Personne ne le remarque.", { P: [2, 1, 1, 4] }],
    ["Tu te figes à un mot technique. Le silence dure quatre secondes qui paraissent une éternité.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("mot_intraduisible", "🗣️", "Traduire l'intraduisible", "Un diplomate emploie un proverbe que personne n'a jamais entendu. Tu as deux secondes.", [0, 3], [0.5, "creatif"],
    ["Tu trouves une image équivalente et fais rire la salle des deux côtés. Le diplomate te fait un clin d'œil.", { repute: 3, P: [4, 3, 4, 3] }],
    ["Tu traduis littéralement avec un sourire d'excuse. Les délégués fronçent les sourcils.", { P: [1, 0, 0, 3] }],
    ["Tu inventes une phrase qui n'a aucun sens. Les délégués s'interrogent longuement.", { bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("negociation_tendue", "🤝", "Interpréter une négociation tendue", "Deux délégations, un litige, des mots qui blessent. Ta traduction peut apaiser ou enflammer.", [1, 3], [0.5, "prudent"],
    ["Tu adoucis le ton sans trahir le fond. Les parties trouvent un accord et te remercient de ta mesure.", { $: "s0.15", repute: 4, P: [5, 5, 5, 5], flag: { inter_confiance: 7 } }],
    ["Tu traduis sec, sans nuance. La séance se tend puis retombe.", { P: [2, 1, 1, 5] }],
    ["Tu traduis une insulte avec trop de précision. La séance est suspendue.", { repute: -4, bonheur: -4, P: [0, -2, -3, 7] }]);
  t("mission_lointaine", "🌍", "Partir en mission à l'étranger", "Trois semaines au Kazakhstan, un rapport sur le climat et un hôtel où seul le thé marche.", [1, 3], [0.5, "courage"],
    ["Tu rapportes des souvenirs, des contacts et un goût pour les steppes. On te rappelle pour la mission suivante.", { $: "s0.2", bonheur: 4, repute: 3, P: [4, 5, 4, 3] }],
    ["La mission est longue et épuisante. Tu rentres plus riche en anecdotes qu'en économies.", { $: "s0.05", sante: -2, P: [2, 3, 2, 4] }],
    ["Tu tombes malade deux jours avant la conférence. Un confrère te remplace, tu t'en veux.", { sante: -4, bonheur: -3, P: [0, -1, -2, 5] }]);
  t("secret_confie_inter", "🤫", "Garder un secret d'État", "Tu as entendu ce que personne ne doit entendre. Un journaliste te propose un café et une enveloppe.", [1, 3], [0.55, "honnete"],
    ["Tu refuses poliment. Ta réputation de discrétion te rapporte de nouveaux contrats prestigieux.", { honnete: 3, repute: 4, P: [3, 4, 6, 4], flag: { inter_confiance: 8 } }],
    ["Tu refuses mais le journaliste insiste. Tu coupes court et déménages ton numéro.", { P: [1, 1, 1, 5] }],
    ["Tu cèdes à la curiosité et laisses échapper un détail. L'information fuite, ton agence te blacklist.", { $: "-s0.2", honnete: -4, repute: -8, bonheur: -6, P: [-3, -4, -8, 9] }]);
  t("terminologie_specialisee", "📖", "Préparer une conférence très technique", "Trois jours sur la chirurgie cardiaque, un glossaire de huit cents termes et une migraine.", [1, 3], [0.5, "intel"],
    ["Tu prépares ton glossaire à fond. En cabine, tu jongles avec les termes comme un chirurgien avec ses outils.", { $: "s0.1", repute: 3, P: [5, 3, 4, 3] }],
    ["Tu prépares à moitié. Quelques termes t'échappent, le contexte te sauve.", { P: [2, 1, 1, 4] }],
    ["Tu confonds deux mots. Un médecin dans la salle te corrige à voix haute.", { repute: -3, bonheur: -3, P: [0, 0, -2, 5] }]);
  t("fou_rire", "😂", "Gérer un fou rire en cabine", "Le conférencier fait une blague involontairement grivoise. Ton binôme a déjà éclaté en silence.", [0, 3], [0.5, "prudent"],
    ["Tu te mords la joue et traduis la plaisanterie avec gravité. La salle explose de rire, personne ne sait pourquoi.", { bonheur: 3, repute: 2, P: [2, 3, 3, 1] }],
    ["Tu étouffes ton rire et traduis avec une voix tremblante. L'incident passe.", { P: [1, 1, 0, 3] }],
    ["Ton micro est ouvert. Toute la salle t'entend rire aux larmes. Tu changes de couleur.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("concours_onu", "🏛️", "Passer le concours d'une institution internationale", "Six langues, un jury sévère, trois ans d'attente. La réussite te propulse dans un monde nouveau.", [2, 3], [0.45, "intel"],
    ["Tu es reçu. Ton nouveau badge ouvre des salles où se jouent des guerres et des traités.", { $: "s0.6", repute: 6, bonheur: 6, P: [5, 6, 7, 4], promote: true, flag: { inter_onu: 8 } }],
    ["Tu échoues de peu. Tu repasseras l'an prochain, plus sûr de toi.", { bonheur: -3, P: [3, 0, 0, 3] }],
    ["Tu t'effondres à l'oral. Tu te remets avec l'aide d'un confrère et d'un tilleul.", { bonheur: -5, P: [1, 0, -1, 4] }], { req: "inter_confiance", w: 7 });
  t("traduction_ecrite", "📚", "Traduire un livre", "Un roman de six cents pages, une langue rare, un auteur exigeant et un éditeur pressé.", [2, 3], [0.5, "creatif"],
    ["Ta traduction est saluée comme plus belle que l'original. Tu reçois un prix de traduction.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 1] }],
    ["Ta traduction est honorable. Le livre se vend bien et personne ne parle de toi.", { $: "s0.1", P: [3, 2, 2, 1] }],
    ["Une critique relève trois contresens. Tu rumines des semaines.", { repute: -3, bonheur: -4, P: [0, -1, -2, 3] }]);
  t("voix_historique", "🕊️", "Traduire un moment historique", "Un traité de paix, deux chefs d'État, des millions de téléspectateurs et ta voix qui porte leurs mots au monde.", [3, 3], [0.45, "courage"],
    ["Ta traduction est précise, sobre, juste. Les deux chefs d'État te remercient personnellement.", { $: "s0.8", repute: 9, bonheur: 8, P: [5, 6, 10, 5], promote: true, pub: "📣 $nom traduit un traité de paix historique." }],
    ["Tu traduis sans accident. Personne ne se souviendra de ta voix, et c'est la plus belle des réussites.", { $: "s0.3", repute: 3, P: [4, 4, 4, 5] }],
    ["Tu te trompes sur un mot clé. Une rectification est publiée le lendemain.", { repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }], { req: "inter_onu", w: 6 });
}

// ---------- Logistique ----------
{
  const t = M("logisticien");
  t("camion_perdu", "🚚", "Retrouver un camion disparu", "Un chargement de huit tonnes de yaourts, un chauffeur injoignable et un client qui téléphone toutes les dix minutes.", [0, 1], [0.5, "prudent"],
    ["Tu retrouves le camion sur une aire d'autoroute, le chauffeur dormait, le téléphone déchargé. Le client n'y voit que du feu.", { $: "s0.05", repute: 2, P: [3, 3, 3, 3], flag: { log_fiable: 4 } }],
    ["Tu le retrouves après six heures. Les yaourts sont encore frais, le client furieux.", { P: [1, 1, 0, 4] }],
    ["Le camion ne réapparaît que le lendemain. Les yaourts sont tièdes, la facture est salée.", { $: "-s0.08", bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("plan_entrepot", "🏭", "Réorganiser un entrepôt", "Les allées sont trop étroites, les rotations mal pensées et les chariots se frôlent avec bonne humeur.", [0, 3], [0.5, "intel"],
    ["Tu redessines les zones et gagnes vingt pour cent de rotation. Les caristes te remercient d'un coup de klaxon.", { $: "s0.1", repute: 3, P: [4, 4, 4, 2], flag: { log_flux: 5 } }],
    ["Tu rationalises quelques allées. Le gain est visible mais modeste.", { P: [2, 2, 2, 2] }],
    ["Ta nouvelle organisation fait doubler les temps d'attente. Il faut revenir à l'ancienne en une semaine.", { bonheur: -3, repute: -2, P: [0, -1, -2, 5] }]);
  t("rupture_stock_log", "📦", "Éviter une rupture de stock", "Un produit phare se vend quatre fois plus vite que prévu. Le fournisseur annonce six semaines de délai.", [1, 3], [0.5, "prudent"],
    ["Tu sécurises un second fournisseur en vingt-quatre heures. Les rayons restent pleins, le client te remercie.", { $: "s0.15", repute: 4, P: [4, 4, 4, 5] }],
    ["Tu rationnes les livraisons. Les magasins grognent, mais personne ne manque de tout.", { P: [2, 2, 1, 5] }],
    ["Tu sous-estimes la demande. Les rayons restent vides trois semaines, le client réclame des pénalités.", { $: "-s0.1", repute: -4, bonheur: -4, P: [-1, -2, -3, 7] }]);
  t("greve_transport", "✊", "Gérer une grève des transporteurs", "Les camions bloquent les ports, les marchandises s'empilent, le téléphone ne s'arrête plus de sonner.", [1, 3], [0.5, "charme"],
    ["Tu déroutes les flux par le rail et par les routes secondaires. Les marchandises arrivent, les clients sont ravis.", { $: "s0.2", repute: 4, P: [4, 5, 5, 6], flag: { log_flux: 7 } }],
    ["Tu retardes les livraisons de quelques jours en prévenant à l'avance. Les clients comprennent.", { P: [2, 2, 2, 6] }],
    ["Tu n'anticipes rien. Deux clients résilient leur contrat et dénoncent ta gestion de crise.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -3, -4, 8] }]);
  t("conteneur_douane", "🛃", "Libérer un conteneur bloqué", "Un conteneur de composants électroniques est bloqué en douane pour un papier manquant.", [1, 3], [0.5, "intel"],
    ["Tu retrouves le document, convaincs un douanier et libères le conteneur en deux jours. L'usine ne s'est jamais arrêtée.", { $: "s0.1", repute: 3, P: [4, 4, 4, 5] }],
    ["Tu perds quatre jours mais libères le conteneur. L'usine passe un week-end à ne rien faire.", { $: "-s0.03", P: [1, 1, 0, 5] }],
    ["Le conteneur est saisi pour fraude. Une enquête s'ouvre sur ton fournisseur.", { $: "-s0.15", repute: -4, bonheur: -5, P: [-1, -2, -3, 8] }]);
  t("optimisation_logiciel", "💻", "Mettre en place un logiciel de gestion des flux", "Un logiciel promet de réduire les coûts de dix pour cent. Il demande trois mois de saisie.", [1, 3], [0.5, "intel"],
    ["Tu pilotes le déploiement. Les coûts baissent de douze pour cent et ton équipe n'a plus à jongler avec des tableurs.", { $: "s0.2", repute: 4, P: [5, 4, 4, 3], flag: { log_outil: 6 } }],
    ["Tu déploies à moitié. Les bénéfices sont réels mais lents.", { P: [3, 2, 2, 3] }],
    ["Le logiciel plante pendant la période de pointe. Trois jours de retards, un client furieux.", { $: "-s0.1", repute: -4, bonheur: -4, P: [0, -1, -3, 7] }]);
  t("accident_chariot", "🚧", "Réagir à un accident d'entrepôt", "Un cariste blessé, un chariot renversé, un inspecteur du travail qui arrive dans une heure.", [1, 3], [0.55, "courage"],
    ["Tu gères l'urgence, préviens la famille et coopères pleinement avec l'enquête. Le cariste se remet, l'équipe te fait confiance.", { honnete: 3, bonte: 2, repute: 3, P: [3, 4, 4, 6] }],
    ["Tu appliques le protocole. L'enquête relève un défaut de formation.", { $: "-s0.05", P: [1, 1, 0, 7] }],
    ["Tu tentes de minimiser l'incident. L'inspecteur découvre le pot aux roses.", { $: "-s0.2", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -5, 9] }]);
  t("hub_international", "🌐", "Créer un hub de distribution", "Un entrepôt de quarante mille mètres carrés près d'un port, un contrat avec trois enseignes et un banquier qui hoche la tête.", [2, 3], [0.5, "ambition"],
    ["Le hub tourne à plein régime. Les enseignes y livrent chaque nuit, ta marge double.", { $: "s0.6", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true, flag: { log_hub: 7 } }],
    ["Le hub démarre lentement. Il trouve son rythme en dix-huit mois.", { $: "s0.15", P: [3, 4, 3, 4] }],
    ["Un incendie ravage un tiers du hub. L'assurance met un an à indemniser.", { $: "-s0.3", bonheur: -7, P: [0, -2, -2, 9] }]);
  t("crise_mondiale", "🌍", "Affronter une crise de la chaîne mondiale", "Un canal bloqué par un cargo, des ports saturés, des étagères vides dans trois continents.", [2, 3], [0.45, "courage"],
    ["Tu réinventes les routes en quelques jours. Ton nom circule dans les cercles du commerce mondial.", { $: "s0.5", repute: 6, P: [5, 5, 7, 8] }],
    ["Tu limites la casse. Les retards sont longs mais tu gardes tes clients.", { $: "s0.1", P: [3, 3, 3, 8] }],
    ["Tu perds le contrôle de la chaîne. Un grand client rompt le contrat et la presse se déchaîne.", { $: "-s0.25", repute: -6, bonheur: -6, P: [-1, -3, -5, 9] }], { req: "log_flux", w: 6 });
  t("roi_de_la_chaine", "👑", "Prendre la direction logistique d'un géant", "Un groupe mondial, mille entrepôts, un million de colis par jour. Tu décides par où passe le monde.", [3, 3], [0.45, "ambition"],
    ["Tu rationalises le réseau et deviens l'artisan d'un modèle imité partout. L'entreprise te le rend en actions.", { $: "s1.2", repute: 7, bonheur: 6, P: [5, 6, 8, 4], promote: true, pub: "📣 $nom prend la tête de la logistique d'un géant." }],
    ["Tu maintiens le cap. La machine tourne, personne ne te voit, tout fonctionne.", { $: "s0.4", P: [3, 4, 4, 3] }],
    ["Une panne informatique paralyse tout le réseau pendant six heures. Les journaux n'ont pas de pitié.", { $: "-s0.2", repute: -5, bonheur: -5, P: [-1, -3, -4, 9] }], { req: "log_hub", w: 6 });
}

// ---------- Contrôle aérien ----------
{
  const t = M("controleur_aerien");
  t("premiere_frequence", "🛫", "Prendre ta première fréquence", "Douze avions dans ton secteur, un radar qui bipe, un instructeur dans ton dos et des mains qui tremblent.", [0, 1], [0.5, "prudent"],
    ["Tu séquences tes avions avec une rigueur calme. Ton instructeur te laisse seul pour dix minutes.", { $: "s0.05", repute: 2, P: [4, 3, 3, 4], flag: { atc_calme: 5 } }],
    ["Tu tiens la fréquence avec deux instructions un peu trop longues. Rien de grave.", { P: [2, 1, 1, 4] }],
    ["Tu confonds deux indicatifs. Ton instructeur reprend la main en une seconde, tu dois tout reprendre.", { bonheur: -4, repute: -2, P: [0, 0, -2, 6] }]);
  t("tempete_arrivees", "⛈️", "Gérer les arrivées sous orage", "Un orage ferme deux pistes, dix avions tournent en attente et le carburant devient un sujet de conversation.", [1, 3], [0.5, "courage"],
    ["Tu organises un ballet d'attentes et de déroutements. Tous les avions se posent, l'un d'eux avec le dernier litre.", { $: "s0.15", repute: 4, P: [5, 4, 5, 8], flag: { atc_calme: 7 } }],
    ["Tu déroutes la moitié des avions vers un autre aéroport. Les compagnies grognent.", { P: [3, 2, 2, 7] }],
    ["Un avion déclare l'urgence carburant. Tu t'en sors, mais le rapport d'incident porte ton nom.", { bonheur: -5, repute: -2, P: [1, -1, -2, 9] }]);
  t("urgence_pilote", "🆘", "Répondre à un appel de détresse", "Un pilote de tourisme perd la visibilité et annonce « Mayday ». Il est à dix minutes de ta piste.", [1, 3], [0.5, "courage"],
    ["Tu guides le pilote pas à pas, voix calme, jusqu'à la piste. Il se pose, tremblant. Il t'appelle le lendemain.", { bonte: 3, bonheur: 6, repute: 5, P: [5, 4, 6, 7], flag: { atc_sauve: 8 } }],
    ["Tu le guides vers une piste voisine. Il se pose en sécurité, tu ne sauras jamais ce qui s'est passé ensuite.", { bonheur: 2, P: [3, 2, 3, 7] }],
    ["Tu perds le contact radio. L'avion se pose en urgence dans un champ, les occupants sont indemnes.", { bonheur: -5, P: [0, 0, -1, 9] }]);
  t("erreur_separation", "⚠️", "Reconnaître une perte de séparation", "Deux avions sont passés à trois milles l'un de l'autre au lieu de cinq. Personne n'a rien vu sauf toi.", [1, 3], [0.55, "honnete"],
    ["Tu déclares l'incident toi-même. L'enquête révèle une faille du système, corrigée en un mois.", { honnete: 4, repute: 3, P: [4, 3, 4, 6] }],
    ["Tu en parles à ton chef de salle. Il propose de l'oublier. Tu y penses la nuit.", { honnete: -1, bonheur: -3, P: [0, 0, 0, 6] }],
    ["Tu caches l'incident. Un pilote le signale, ton nom figure au rapport, tu es suspendu.", { honnete: -3, repute: -6, bonheur: -6, P: [-2, -3, -6, 9] }]);
  t("fatigue_nuit", "🌙", "Tenir une nuit de service", "Quatre heures du matin, trois avions en vol, un café froid et ta paupière qui tombe.", [0, 3], [0.55, "prudent"],
    ["Tu tiens bon avec des gestes simples, un pas de marche et un regard sur l'horloge. Les avions arrivent.", { sante: -2, P: [3, 2, 2, 5] }],
    ["Tu fais deux erreurs de lecture, rattrapées par ton collègue. Tu dors dans la voiture en rentrant.", { sante: -3, bonheur: -2, P: [1, 0, 0, 6] }],
    ["Tu t'endors pendant cinq secondes. Un pilote te rappelle à l'ordre à la radio.", { sante: -3, bonheur: -4, repute: -3, P: [-1, -1, -3, 8] }]);
  t("greve_aerien", "✊", "Faire grève ou non", "Le syndicat appelle à un arrêt de travail. Tes collègues te regardent, ta conscience aussi.", [1, 3], [0.5, "prudent"],
    ["Tu fais grève avec tes collègues. Une négociation se conclut par un compromis honorable.", { $: "-s0.03", repute: 2, P: [1, 4, 2, 5] }],
    ["Tu travailles et subis les regards. L'ambiance est polaire pendant quelques semaines.", { bonheur: -2, P: [1, -2, 0, 4] }],
    ["Tu t'exprimes publiquement contre la grève. Les collègues te tournent le dos pour longtemps.", { bonheur: -4, repute: -2, P: [0, -4, -1, 6] }]);
  t("simulateur", "🎮", "Réussir ton examen simulateur", "Un incident simulé, vingt avions, un examinateur qui te regarde sans cligner des yeux.", [1, 3], [0.5, "intel"],
    ["Tu résous la situation avec une élégance rare. L'examinateur sourit, puis note.", { $: "s0.1", repute: 3, P: [5, 3, 4, 4] }],
    ["Tu réussis de justesse. Ta qualification est prolongée, avec un commentaire.", { P: [3, 1, 1, 4] }],
    ["Tu échoues. Il faut repasser dans trois mois, une honte discrète.", { bonheur: -4, P: [1, 0, 0, 6] }]);
  t("collegue_stress", "🫂", "Soutenir un collègue après un incident", "Un collègue a vécu une quasi-collision. Il est livide et s'enferme dans la salle de repos.", [1, 3], [0.55, "bonte"],
    ["Tu t'assois avec lui, tu l'écoutes. Il retrouve peu à peu son calme. Il te le rendra un jour.", { bonte: 3, bonheur: 3, repute: 2, P: [2, 5, 3, 3] }],
    ["Tu lui offres un café et ne dis rien. Il hoche la tête, c'est déjà beaucoup.", { P: [1, 3, 1, 3] }],
    ["Tu minimises l'incident. Il se renferme et demande sa mutation.", { bonheur: -3, P: [0, -1, 0, 4] }]);
  t("tour_de_controle", "🗼", "Prendre la direction d'une tour", "L'aéroport régional cherche un chef de tour. Soixante mouvements par jour, vingt collègues et une presse locale.", [2, 3], [0.5, "ambition"],
    ["Tu modernises les procédures et fais gagner dix minutes à chaque rotation. Les compagnies te remercient.", { $: "s0.3", repute: 5, bonheur: 4, P: [4, 5, 5, 4], promote: true }],
    ["Tu tiens la tour avec calme. Tu apprends à diriger plus qu'à contrôler.", { $: "s0.1", P: [3, 4, 3, 4] }],
    ["Un incident grave arrive sous ta direction. L'enquête te disculpe mais te marque.", { bonheur: -5, repute: -2, P: [1, -1, -1, 9] }]);
  t("voix_legendaire", "📻", "Entrer dans la légende", "Ton nom circule parmi les pilotes comme celui d'une voix qui ne tremble jamais. Un documentaire veut te filmer.", [3, 3], [0.5, "charme"],
    ["Le documentaire est diffusé. Ta voix devient celle d'un métier invisible. Tu reçois des lettres de pilotes sauvés.", { bonheur: 8, repute: 7, P: [3, 5, 8, 2], promote: true }],
    ["Tu refuses la caméra, par pudeur. Tu continues dans l'ombre, heureux.", { bonheur: 5, P: [2, 3, 3, 2] }],
    ["Ton interview est mal montée. Un collègue y voit une critique. Il faut s'expliquer.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }], { req: "atc_sauve", w: 7 });
}

// ---------- Actuariat ----------
{
  const t = M("actuaire");
  t("premiere_table", "📈", "Construire ta première table de mortalité", "Cent ans de données, un tableur qui pèse quatre cents mégaoctets et une espérance de vie à estimer.", [0, 1], [0.5, "intel"],
    ["Ton modèle colle aux données et tes collègues te demandent ta méthode. Ton chef de service hoche la tête.", { $: "s0.08", repute: 2, P: [4, 3, 3, 2], flag: { actu_modele: 5 } }],
    ["Ton modèle fonctionne avec un écart de quelques pour cent. Il est jugé acceptable.", { P: [2, 1, 1, 2] }],
    ["Tu inverses deux colonnes. Le résultat est faux de dix pour cent. Un collègue le repère juste avant la remise.", { bonheur: -3, repute: -2, P: [0, 0, -2, 4] }]);
  t("pandemie_modele", "🦠", "Modéliser un risque de pandémie", "Le comité veut un chiffre. Il a peur, il veut un nombre rassurant.", [1, 3], [0.5, "honnete"],
    ["Tu présentes un intervalle honnête, avec ses incertitudes. Le comité n'aime pas, mais respecte.", { honnete: 3, repute: 3, P: [5, 3, 5, 5] }],
    ["Tu arrondis vers le bas pour rassurer. Le comité sourit, tu doutes.", { honnete: -2, P: [1, 1, 0, 4] }],
    ["Tu sous-estimes la pandémie. Quand elle arrive, l'assureur perd deux cents millions.", { $: "-s0.2", honnete: -2, repute: -6, bonheur: -5, P: [-1, -3, -5, 8] }]);
  t("reunion_direction", "📊", "Présenter à la direction", "Cinquante diapositives, deux directeurs financiers, un PDG qui n'aime pas les courbes.", [1, 3], [0.5, "charme"],
    ["Tu simplifies à l'extrême et racontes une histoire. Le PDG pose trois questions, et hoche la tête.", { $: "s0.15", repute: 4, P: [4, 5, 5, 3], flag: { actu_voix: 6 } }],
    ["Tu présentes avec rigueur et un peu trop de jargon. On te remercie poliment.", { P: [2, 1, 1, 3] }],
    ["Tu te perds dans une équation. Le PDG regarde son téléphone et sort au milieu.", { bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("erreur_provision", "⚠️", "Corriger une provision erronée", "Tu découvres que la provision pour sinistres de l'an passé était sous-évaluée de trois millions.", [1, 3], [0.55, "honnete"],
    ["Tu alertes immédiatement. L'entreprise corrige, tes chefs saluent ton intégrité.", { honnete: 4, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu en parles à ton chef qui te dit d'attendre le prochain exercice. Tu y penses la nuit.", { honnete: -1, bonheur: -3, P: [0, 0, 0, 5] }],
    ["Tu tais l'erreur. Elle est découverte lors d'un audit et ton nom est cité.", { $: "-s0.2", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -7, 9] }]);
  t("reglementation_solva", "📜", "Se plier à une nouvelle norme", "Une nouvelle directive européenne exige un recalcul de tous les fonds propres. Le dossier fait trois mille pages.", [1, 3], [0.5, "prudent"],
    ["Tu pilotes le chantier de mise en conformité avec méthode. L'entreprise est conforme avant tout le monde.", { $: "s0.2", repute: 4, P: [4, 4, 5, 4] }],
    ["Tu te mets en conformité à la dernière minute. Le régulateur ne dit rien.", { P: [2, 2, 1, 6] }],
    ["Tu rates la date limite. Une amende est infligée à l'entreprise.", { $: "-s0.1", repute: -4, bonheur: -4, P: [0, -2, -3, 7] }]);
  t("collegue_data", "🧑‍💻", "Travailler avec un data scientist", "Un jeune diplômé propose un algorithme d'apprentissage. Il veut remplacer tes formules.", [1, 3], [0.5, "intel"],
    ["Tu l'intègres à ton modèle, combines les approches et obtiens de meilleurs résultats. Vous publiez ensemble.", { $: "s0.1", repute: 3, P: [5, 4, 4, 2] }],
    ["Tu testes sans y croire. Les résultats sont proches, tu gardes ta méthode.", { P: [2, 1, 1, 2] }],
    ["Tu ignores sa proposition. Un concurrent l'adopte et gagne un appel d'offres contre toi.", { $: "-s0.08", repute: -3, bonheur: -3, P: [0, -1, -2, 5] }]);
  t("certification", "🎓", "Passer un examen de certification", "Dix examens, huit ans, une pile de manuels qui sert de table de nuit.", [1, 3], [0.5, "prudent"],
    ["Tu obtiens ta certification avec mention. Ton nom s'ajoute à la liste des actuaires de ton pays.", { $: "s0.25", repute: 4, bonheur: 4, P: [5, 3, 5, 2], promote: true }],
    ["Tu échoues d'un point. Tu retentes six mois plus tard, avec acharnement.", { bonheur: -3, P: [3, 0, 0, 3] }],
    ["Tu abandonnes. Tu te consoles avec une promotion plus modeste.", { bonheur: -4, P: [1, 0, 0, 3] }]);
  t("catastrophe_modele", "🌪️", "Évaluer un risque climatique", "Une compagnie veut assurer les côtes contre la montée des eaux. Les données sont incertaines, les enjeux immenses.", [2, 3], [0.5, "intel"],
    ["Tu proposes des tarifs différenciés et des seuils de couverture. L'entreprise reste rentable, les clients sont informés.", { $: "s0.3", repute: 5, P: [5, 5, 6, 4], flag: { actu_modele: 7 } }],
    ["Tu proposes un modèle prudent. Il coûte cher au client, protège l'entreprise.", { $: "s0.1", P: [3, 2, 2, 4] }],
    ["Ton modèle surestime le risque. L'entreprise perd un marché lucratif.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -1, -2, 6] }]);
  t("livre_probabilites", "🎲", "Écrire un livre sur le hasard", "Un éditeur t'invite à raconter pourquoi les humains comprennent si mal les probabilités.", [2, 3], [0.5, "creatif"],
    ["Ton livre devient un succès. Tu racontes avec humour et rigueur, on t'invite à la radio.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 4, 7, 1] }],
    ["Ton livre se vend aux étudiants et aux curieux. Quelques collègues sourient.", { $: "s0.05", P: [3, 2, 2, 1] }],
    ["Un confrère trouve une erreur dans ton exemple le plus célèbre. Il le dit sur les réseaux.", { repute: -3, bonheur: -3, P: [0, -1, -2, 4] }]);
  t("directeur_risques", "🏛️", "Devenir directeur des risques", "Le comité exécutif te nomme chief risk officer. Ta voix pèse autant que celle du directeur financier.", [3, 3], [0.5, "ambition"],
    ["Tu portes la culture du risque dans tout le groupe. Un an plus tard, la crise te donne raison et sauve le groupe.", { $: "s1", repute: 7, bonheur: 5, P: [5, 6, 8, 5], promote: true }],
    ["Tu tiens ton rôle avec rigueur. Tu es souvent la voix qui gêne, rarement celle qu'on applaudit.", { $: "s0.3", P: [3, 3, 3, 4] }],
    ["Tu alertes sur un risque que personne ne croit. La crise arrive et on te le reproche de ne pas avoir crié plus fort.", { bonheur: -5, repute: -2, P: [1, -1, 0, 7] }], { req: "actu_voix", w: 6 });
}

// ---------- Événementiel ----------
{
  const t = M("organisateur_events");
  t("premier_evenement", "🎪", "Monter ton premier événement", "Une soirée de quatre-vingts personnes, un traiteur, un DJ, une salle louée à l'heure et tes nerfs à vif.", [0, 1], [0.5, "creatif"],
    ["La soirée est parfaite. Les invités te demandent qui t'a formé, tu souris sans répondre.", { $: "s0.08", repute: 3, bonheur: 3, P: [4, 4, 3, 3], flag: { event_main: 5 } }],
    ["La soirée est correcte. Un plat arrive froid, une enceinte tombe en panne.", { P: [2, 2, 1, 4] }],
    ["Le DJ n'arrive pas. Tu passes la soirée à brancher ton propre téléphone aux haut-parleurs.", { bonheur: -3, repute: -2, P: [0, 0, -2, 6] }]);
  t("mariage_royal", "💍", "Organiser un mariage de rêve", "Deux cents invités, un château, un budget élastique et une mariée qui change d'avis toutes les dix minutes.", [1, 3], [0.5, "charme"],
    ["Tu transformes le château en conte de fées. La mariée pleure de joie, les invités aussi. Les magazines t'appellent.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 6, 6, 4], flag: { event_celebre: 6 } }],
    ["Le mariage se déroule bien, avec des rebondissements. Les mariés repartent heureux.", { $: "s0.1", P: [2, 3, 2, 5] }],
    ["Un orage détrempe la cérémonie en plein air. Tu improvises un abri et la mariée ne te le pardonne qu'à moitié.", { bonheur: -3, repute: -2, P: [1, 0, -1, 7] }]);
  t("festival_creation", "🎶", "Monter un festival", "Trois scènes, vingt mille spectateurs, un champ boueux et un maire sceptique.", [1, 3], [0.5, "ambition"],
    ["Le festival affiche complet dès la première année. Un reportage le qualifie de « révélation de l'été ».", { $: "s0.5", repute: 6, bonheur: 6, P: [4, 6, 7, 6], flag: { event_festival: 7 } }],
    ["Le festival attire six mille personnes, et frôle l'équilibre financier.", { $: "s0.05", P: [3, 4, 3, 6] }],
    ["Une pluie diluvienne vide le champ. Les pertes sont lourdes, la mairie veut des garanties.", { $: "-s0.3", bonheur: -6, repute: -2, P: [0, -1, -1, 8] }]);
  t("headline_annule", "🚨", "Remplacer la tête d'affiche au dernier moment", "À dix-huit heures, la chanteuse annonce qu'elle a une extinction de voix. Le concert est à vingt et une heures.", [1, 3], [0.5, "courage"],
    ["Tu appelles une artiste locale que tu connais. Elle chante comme une reine, le public l'adopte, le journal la consacre.", { repute: 4, bonheur: 4, P: [4, 5, 5, 8] }],
    ["Tu proposes un remboursement et un concert décalé. Les spectateurs râlent et repartent.", { $: "-s0.15", repute: -2, P: [1, 0, -1, 8] }],
    ["Tu improvises une soirée karaoké. Les spectateurs détestent ça. Les réseaux se déchaînent.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -4, 9] }]);
  t("budget_derape", "💸", "Rattraper un budget qui dérape", "Le traiteur a doublé son devis, l'éclairagiste demande un supplément et le client veut garder son prix.", [1, 3], [0.5, "prudent"],
    ["Tu renégocies chaque poste et sauves la marge. Le client n'a rien vu, l'événement non plus.", { $: "s0.15", P: [3, 4, 3, 5] }],
    ["Tu prends sur ta marge pour tenir. L'événement est beau, ta fiche de paie moins.", { $: "-s0.05", P: [1, 2, 1, 5] }],
    ["Tu dépasses le budget et le client refuse de payer. L'affaire part chez l'avocat.", { $: "-s0.2", repute: -4, bonheur: -5, P: [0, -2, -3, 8] }]);
  t("securite_foule", "🚧", "Gérer un mouvement de foule", "Dix mille personnes, un couloir étroit, un début de bousculade et un micro à ta portée.", [1, 3], [0.5, "courage"],
    ["Tu prends le micro, parles d'une voix calme et organises une dispersion progressive. Personne n'est blessé.", { repute: 5, bonheur: 3, P: [4, 4, 6, 8], flag: { event_securite: 7 } }],
    ["Tu fais évacuer en urgence. Quelques blessés légers, des critiques sur ton organisation.", { repute: -1, P: [2, 1, 0, 8] }],
    ["Une panique éclate. Plusieurs blessés, une enquête et une presse inflexible.", { $: "-s0.3", repute: -8, bonheur: -8, P: [-2, -4, -8, 10] }]);
  t("client_celebre", "🌟", "Gérer un client célèbre", "Une actrice organise son anniversaire. Elle veut des paparazzis dehors et personne à l'intérieur.", [1, 3], [0.5, "charme"],
    ["Tu orchestres une soirée discrète et glamour. Elle t'embrasse devant les caméras, tu es sur toutes les couvertures.", { $: "s0.4", repute: 6, P: [4, 5, 7, 4], flag: { event_celebre: 7 } }],
    ["Tu tiens la porte avec fermeté. Quelques photos fuitent, l'actrice fait semblant de ne pas voir.", { $: "s0.1", P: [2, 3, 3, 5] }],
    ["Un invité vend des photos à la presse. L'actrice t'accuse d'avoir mal filtré.", { repute: -5, bonheur: -4, P: [0, -2, -4, 7] }]);
  t("salon_international", "🌍", "Organiser un salon international", "Quatre jours, mille exposants, vingt pays, des délégations ministérielles et du jargon sur trois langues.", [2, 3], [0.5, "ambition"],
    ["Le salon bat tous les records. Les exposants renouvellent leur contrat, une ville voisine te propose un nouveau site.", { $: "s0.7", repute: 6, bonheur: 5, P: [4, 6, 7, 5], promote: true }],
    ["Le salon se déroule honorablement. Quelques stands vides, un couac de signalétique.", { $: "s0.2", P: [3, 4, 3, 5] }],
    ["Un exposant de premier plan se retire au dernier moment. Les journaux en parlent.", { $: "-s0.15", repute: -4, bonheur: -4, P: [0, -2, -3, 7] }]);
  t("jo_ceremonie", "🏟️", "Concevoir une cérémonie de masse", "Soixante mille spectateurs, deux milliards de téléspectateurs, un coup d'envoi à réussir en trois heures.", [3, 3], [0.4, "creatif"],
    ["La cérémonie fait pleurer et rire la planète entière. Ton nom est sur toutes les lèvres.", { $: "s1.5", repute: 9, bonheur: 9, P: [5, 6, 10, 6], promote: true, pub: "📣 $nom signe une cérémonie qui marque le monde." }],
    ["La cérémonie est correcte, sans éclat. Quelques effets spéciaux font mouche.", { $: "s0.4", repute: 2, P: [3, 4, 3, 6] }],
    ["Une panne d'éclairage plonge le stade dans le noir pendant dix minutes. Le monde entier s'en souvient.", { $: "-s0.2", repute: -6, bonheur: -6, P: [0, -2, -5, 9] }], { req: "event_festival", w: 6 });
  t("bilan_evenement", "🥂", "Fêter tes vingt ans de métier", "Tous tes anciens clients, tes équipes, tes artistes. Tu organises ta propre soirée pour la première fois.", [3, 3], [0.55, "sociable"],
    ["La soirée est parfaite. Cent personnes qui t'aiment, des toasts, une chanson dédiée. Tu pleures au dessert.", { bonheur: 8, repute: 3, P: [2, 5, 4, -1] }], null,
    ["Tu passes la soirée à surveiller que tout se passe bien. À minuit, tu t'aperçois que tu n'as pas dansé.", { bonheur: 2, P: [1, 3, 2, 3] }], { req: "event_main", w: 6 });
}

// ---------- Notariat ----------
{
  const t = M("notaire");
  t("premier_acte", "🖋️", "Rédiger ton premier acte", "Une vente de maison, deux parties, un acte de quarante pages et une fautes de frappe à ne jamais laisser passer.", [0, 1], [0.5, "prudent"],
    ["L'acte est parfait, l'enregistrement passe sans remarque. Le notaire senior hoche la tête sans un mot.", { $: "s0.05", repute: 2, P: [4, 3, 3, 2], flag: { not_acte: 4 } }],
    ["Tu corriges deux coquilles en dernière minute. L'acte est signé dans les temps.", { P: [2, 1, 1, 3] }],
    ["Tu oublies une servitude. Elle ressurgit un an plus tard, les voisins appellent.", { $: "-s0.05", bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("heritage_famille", "👨‍👩‍👧", "Régler une succession explosive", "Trois frères, une sœur, une maison et un testament contesté. La salle d'attente ressemble à un duel.", [0, 3], [0.5, "charme"],
    ["Tu écoutes chacun et fais émerger un partage que personne n'avait imaginé. Ils se serrent la main.", { $: "s0.1", bonte: 2, repute: 3, P: [4, 5, 4, 4], flag: { not_famille: 6 } }],
    ["Tu proposes un partage équitable. Chacun repart avec un sentiment d'injustice, c'est un bon partage.", { P: [2, 2, 2, 4] }],
    ["Un frère quitte la salle en claquant la porte. L'affaire part au tribunal, tu es cité comme témoin.", { bonheur: -4, repute: -2, P: [0, -1, -1, 6] }]);
  t("faux_testament", "📜", "Repérer un faux", "Un testament olographe trop beau, une écriture qui dérape sur les « t », un héritier qui sourit trop.", [1, 3], [0.55, "intel"],
    ["Tu fais examiner le document par un expert. Le faux est découvert, l'héritier avoué. La justice prend le relais.", { honnete: 3, repute: 4, P: [5, 3, 5, 5] }],
    ["Tu as un doute mais te contentes de suivre la procédure. Rien n'est jamais prouvé.", { P: [2, 1, 1, 4] }],
    ["Tu ne vois rien. Le faux passe, les vrais héritiers te poursuivent pour négligence.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-2, -3, -6, 8] }]);
  t("client_paye_pas", "💶", "Récupérer des honoraires impayés", "Un client fortuné s'obstine à ne pas régler une facture de douze mille euros.", [1, 3], [0.5, "courage"],
    ["Tu le relances avec fermeté et tact. Il paie dans la semaine et te dit qu'il était juste distrait.", { $: "s0.1", repute: 1, P: [2, 3, 2, 2] }],
    ["Tu laisses filer. Il paie la moitié, tu abandonnes le reste.", { $: "-s0.03", P: [0, 0, 0, 3] }],
    ["Tu le menaces d'un huissier. Il se vexe, répand la rumeur et change de notaire.", { $: "-s0.05", repute: -3, bonheur: -3, P: [0, -2, -2, 5] }]);
  t("conflit_interets_not", "⚖️", "Refuser un acte douteux", "Un promoteur te demande de signer une vente qui évince des locataires sans le dire.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et expliques à tout le monde ce que tu sais. L'ordre te félicite, les locataires te remercient.", { honnete: 4, repute: 5, P: [3, 4, 6, 5], flag: { not_acte: 7 } }],
    ["Tu refuses poliment et le promoteur trouve un autre notaire.", { honnete: 2, P: [1, 0, 1, 4] }],
    ["Tu signes sans lire attentivement. Les locataires te poursuivent, tu es sanctionné par l'ordre.", { $: "-s0.3", honnete: -4, repute: -8, bonheur: -7, P: [-2, -3, -8, 9] }]);
  t("vente_aux_encheres", "🔨", "Mener une vente aux enchères immobilière", "Un domaine de douze hectares, une mise à prix modeste, une salle pleine et un marteau.", [1, 3], [0.5, "charme"],
    ["Les enchères montent à trois fois la mise à prix. Le vendeur est ravi, tu es félicité.", { $: "s0.3", repute: 4, P: [3, 4, 5, 4] }],
    ["Les enchères s'arrêtent à un prix raisonnable. Tout le monde repart satisfait.", { $: "s0.08", P: [2, 2, 2, 3] }],
    ["Tu oublies un détail de procédure. Les enchères sont annulées, tout recommence.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("etude_rachat", "🏢", "Racheter une étude", "Le vieux notaire du centre-ville part à la retraite et te propose son étude, ses dossiers et sa clientèle.", [1, 3], [0.5, "ambition"],
    ["Tu rachètes à un bon prix. La clientèle te suit, le personnel te respecte. L'étude est à toi.", { $: "s0.3", bonheur: 5, repute: 3, P: [3, 5, 5, 3], flag: { not_etude: 7 } }],
    ["Tu rachètes avec un emprunt lourd. Tu rembourses sur quinze ans.", { $: "-s0.03", P: [2, 3, 2, 5] }],
    ["Tu découvres que des dossiers sont en retard et pourraient engager ta responsabilité. L'assurance couvre en grinçant.", { $: "-s0.2", bonheur: -5, P: [0, -1, -1, 7] }]);
  t("mariage_testament", "💍", "Conseiller un couple sur son régime matrimonial", "Un couple de quarante ans veut protéger l'un, sans fâcher l'autre. La conversation est délicate.", [1, 3], [0.55, "bonte"],
    ["Tu trouves une solution qui rassure les deux. Ils t'envoient une carte à Noël chaque année.", { bonheur: 3, repute: 3, P: [3, 5, 4, 2] }],
    ["Tu proposes un montage classique. Ils signent sans enthousiasme.", { P: [2, 2, 1, 2] }],
    ["Tu prends parti sans le vouloir. Le couple se brouille devant toi, puis quitte l'étude.", { bonheur: -4, repute: -2, P: [0, -1, -1, 4] }]);
  t("notaire_du_village", "🏡", "Devenir l'homme de confiance d'un village", "Chacun te raconte ses secrets, ses fâcheries, ses projets. Tu connais toutes les familles et leurs histoires.", [2, 3], [0.6, "bonte"],
    ["Tu gardes tous les secrets et rends service à tous. Le village te nomme maire honoraire.", { bonheur: 6, repute: 6, P: [3, 6, 7, 1], promote: true }],
    ["Tu observes, tu notes, tu conseilles discrètement. La vie suit son cours.", { P: [2, 4, 3, 1] }],
    ["Une indiscrétion fait le tour du village. Tu cherches un coupable et ne le trouves pas.", { bonheur: -4, repute: -3, P: [0, -2, -2, 5] }], { req: "not_famille", w: 6 });
  t("grand_notaire", "🏛️", "Diriger un office de renom", "Trente notaires, des clients venus de loin, un cabinet que l'on cite comme une institution.", [3, 3], [0.5, "ambition"],
    ["Tu portes le cabinet vers l'excellence. Il traite les successions les plus complexes de la région.", { $: "s1", repute: 6, bonheur: 5, P: [4, 6, 7, 3], promote: true }],
    ["Tu tiens l'office avec dignité. Le cabinet ronronne, ta signature vaut sceau.", { $: "s0.3", P: [3, 4, 4, 2] }],
    ["Un associé commet une faute grave. Tu en portes la part d'honneur et la part de dommages.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -3, -5, 8] }], { req: "not_etude", w: 6 });
}

// ---------- Lobbying ----------
{
  const t = M("lobbyiste");
  t("premiere_audition", "🏛️", "Assister à ta première audition parlementaire", "Un hémicycle, un projet de loi, trente minutes de parole et un député qui pose une question piège.", [0, 1], [0.5, "charme"],
    ["Tu réponds avec précision et élégance. Le député te serre la main à la sortie, intrigué.", { $: "s0.05", repute: 3, P: [3, 4, 3, 3], flag: { lob_reseau: 5 } }],
    ["Tu te tiens à ton argumentaire. L'audition passe sans éclat.", { P: [2, 1, 1, 3] }],
    ["Tu te contredis devant la commission. Une journaliste le note.", { bonheur: -3, repute: -3, P: [0, -1, -3, 5] }]);
  t("dejeuner_depute", "🍽️", "Déjeuner avec un député", "Un restaurant discret, une table du fond, une carte des vins que tu ne lis pas et un député affamé de dossiers.", [0, 3], [0.5, "charme"],
    ["Tu poses ton dossier comme une confidence. Le député s'en empare, tu ressors avec un rendez-vous au ministère.", { $: "s0.1", repute: 2, P: [3, 5, 3, 3], flag: { lob_reseau: 6 } }],
    ["Tu parles du match et des enfants. Le député est charmant, rien ne bouge.", { P: [1, 3, 1, 2] }],
    ["Tu pousses trop. Il se braque. Une photo de ton déjeuner circule dans la presse.", { repute: -4, bonheur: -3, P: [0, 0, -3, 6] }]);
  t("amendement_discret", "📝", "Glisser un amendement", "Un projet de loi de mille articles, un amendement de trois lignes qui change tout pour ton client.", [1, 3], [0.5, "prudent"],
    ["L'amendement est voté sans bruit. Ton client te remercie d'un contrat annuel renouvelé.", { $: "s0.3", repute: 2, P: [4, 4, 3, 5], flag: { lob_amendement: 6 } }],
    ["L'amendement est rejeté de peu. Tu retentes l'an prochain.", { P: [1, 1, 0, 4] }],
    ["Un journaliste révèle ton amendement. Le texte est retiré, ton client furieux, ton nom cité.", { $: "-s0.1", repute: -5, bonheur: -4, P: [-1, -2, -5, 8] }]);
  t("transparence_registre", "📋", "Remplir le registre de transparence", "Une loi t'oblige à déclarer tes contacts, tes budgets, tes clients. Tu hésites sur ce que tu oublies.", [1, 3], [0.55, "honnete"],
    ["Tu déclares tout, scrupuleusement. L'autorité te félicite, ton nom devient synonyme de sérieux.", { honnete: 3, repute: 3, P: [3, 3, 4, 2] }],
    ["Tu déclares l'essentiel. Un détail t'échappe, sans conséquence.", { P: [1, 1, 0, 3] }],
    ["Tu oublies volontairement un client. Un contrôle le découvre, l'amende pique.", { $: "-s0.15", honnete: -3, repute: -5, bonheur: -4, P: [-1, -2, -4, 7] }]);
  t("campagne_opinion", "📢", "Lancer une campagne d'opinion", "Une tribune dans un grand journal, un hashtag, trois influenceurs et une pétition qui doit atteindre cent mille signatures.", [1, 3], [0.5, "creatif"],
    ["La campagne prend. Les signatures s'accumulent, un ministre parle de ton sujet. Ton client est comblé.", { $: "s0.4", repute: 4, P: [4, 5, 6, 4], flag: { lob_opinion: 6 } }],
    ["La campagne fait un petit bruit. Quelques articles, dix mille signatures.", { $: "s0.05", P: [2, 2, 2, 3] }],
    ["La campagne est accusée de faux soutiens. Un fiasco médiatique éclate.", { $: "-s0.15", honnete: -2, repute: -6, bonheur: -5, P: [-1, -2, -5, 8] }]);
  t("cause_juste", "🌱", "Défendre une cause qui te tient à cœur", "Une association t'appelle. Elle n'a pas les moyens de te payer, la cause est belle et ton temps limité.", [1, 3], [0.55, "bonte"],
    ["Tu offres tes services. La cause obtient une loi. Tu es payé en remerciements, et ça te va très bien.", { $: "-s0.05", bonte: 3, bonheur: 5, repute: 3, P: [3, 5, 5, 2] }],
    ["Tu donnes quelques conseils gratuits. L'association se débrouille.", { bonheur: 2, P: [1, 2, 1, 1] }],
    ["Tu refuses, faute de temps. L'association dit ton nom avec amertume.", { repute: -2, bonheur: -2, P: [0, -1, -1, 2] }]);
  t("scandale_cadeaux", "🎁", "Résister à une tentation douteuse", "Un client te propose de distribuer des invitations à un match de football à des parlementaires.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et proposes une conférence ouverte à tous. Elle est un succès, sans soupçon.", { honnete: 3, repute: 3, P: [3, 4, 4, 3] }],
    ["Tu limites les invitations à un petit cercle, déclarées. Le résultat est ambigu.", { honnete: 0, P: [1, 2, 0, 4] }],
    ["Tu acceptes. La presse publie la liste des invités. Le scandale éclabousse ton cabinet.", { $: "-s0.3", honnete: -4, repute: -8, bonheur: -7, P: [-2, -4, -8, 9], flag: { lob_scandale: 8 } }]);
  t("conflit_clients", "⚔️", "Défendre deux clients concurrents", "Un laboratoire et un autre te demandent le même service. Ils veulent des lois opposées.", [2, 3], [0.5, "prudent"],
    ["Tu choisis un seul client et refuses l'autre, honnêtement. Le premier te reste fidèle toute ta carrière.", { honnete: 3, repute: 3, P: [3, 4, 4, 4] }],
    ["Tu tentes de les concilier. Aucun n'est tout à fait content.", { P: [1, 1, 0, 5] }],
    ["Tu joues les deux. Un des clients le découvre et te poursuit.", { $: "-s0.25", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -7, 9] }]);
  t("loi_historique", "📜", "Peser sur une grande loi", "Une réforme de fond, des mois de discussions, trois ministres, une rue qui gronde.", [2, 3], [0.45, "ambition"],
    ["Tu orientes discrètement la loi. Elle est votée dans une forme qui sert ton secteur. Tu n'es cité nulle part.", { $: "s0.9", repute: 5, P: [4, 6, 6, 6], promote: true }],
    ["Tu pèses un peu, la loi est votée à peu près comme prévu.", { $: "s0.2", P: [2, 3, 2, 5] }],
    ["Tu perds la bataille. Le texte passe contre ton secteur et ton client te quitte.", { $: "-s0.2", bonheur: -5, repute: -3, P: [0, -2, -2, 7] }], { req: "lob_reseau", w: 6 });
  t("grand_lobby", "🏢", "Fonder ton propre cabinet de lobbying", "Une plaque à Bruxelles, un associé, un réseau de trente élus et un budget de démarrage correct.", [3, 3], [0.5, "ambition"],
    ["Ton cabinet devient l'un des plus consultés d'Europe. Les clients se pressent, tu choisis ceux que tu défends.", { $: "s1.2", repute: 6, bonheur: 5, P: [4, 6, 7, 4], promote: true }],
    ["Ton cabinet tient honorablement. Quelques clients fidèles, quelques absences.", { $: "s0.3", P: [3, 4, 3, 3] }],
    ["Un scandale emporte l'un de tes associés. Le cabinet en pâtit et trois clients partent.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -3, -5, 8] }], { req: "lob_opinion", w: 6 });
}

// ---------- Gestion de fortune ----------
{
  const t = M("gestionnaire_fortune");
  t("premier_client_riche", "💎", "Accueillir ton premier client fortuné", "Un entrepreneur de soixante ans, une montre qui coûte ta voiture, trois questions sur ta façon de dormir la nuit.", [0, 1], [0.5, "charme"],
    ["Tu inspires confiance. Il te confie un premier portefeuille et te recommande à deux amis.", { $: "s0.1", repute: 3, P: [3, 5, 4, 2], flag: { fort_confiance: 5 } }],
    ["Tu gères prudemment, sans éclat. Il reste, sans enthousiasme.", { P: [1, 1, 1, 2] }],
    ["Tu te trompes sur sa tolérance au risque. Il perd cinq pour cent et change de banquier.", { bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("krach_boursier", "📉", "Traverser un krach", "Les marchés perdent vingt pour cent en trois jours. Tes clients appellent un par un, certains pleurent.", [1, 3], [0.5, "courage"],
    ["Tu appelles tous tes clients avant qu'ils ne t'appellent. Tu les rassures. Ils restent et la reprise vient.", { $: "s0.2", repute: 5, P: [3, 6, 6, 8], flag: { fort_confiance: 7 } }],
    ["Tu réponds aux appels un à un. Quelques clients vendent, d'autres tiennent.", { P: [1, 2, 1, 8] }],
    ["Tu paniques et vends au plus bas. Les clients perdent, tu perds leur confiance.", { $: "-s0.2", repute: -6, bonheur: -6, P: [-2, -3, -5, 9] }]);
  t("fraude_collegue_fort", "🚨", "Découvrir la triche d'un collègue", "Un collègue maquille les performances d'un fonds pour attirer des clients. Il est brillant et ami.", [1, 3], [0.55, "honnete"],
    ["Tu signales sa pratique à la compliance. Il est écarté, tu es respecté, mais seul.", { honnete: 4, repute: 3, bonheur: -3, P: [3, 2, 4, 5] }],
    ["Tu lui parles en privé. Il arrête, mais l'amitié se refroidit.", { bonheur: -2, P: [1, 0, 0, 5] }],
    ["Tu te tais. Un an plus tard, la fraude éclate et ton nom est cité comme témoin silencieux.", { honnete: -3, repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }]);
  t("heritage_milliardaire", "👑", "Gérer un héritage familial", "Une dynastie, quatre héritiers, une fortune qui s'effrite sous la fatigue des égos.", [1, 3], [0.5, "prudent"],
    ["Tu organises un conseil de famille et un pacte d'actionnaires. L'harmonie revient, la fortune se maintient.", { $: "s0.4", repute: 5, P: [4, 6, 6, 4], flag: { fort_famille: 7 } }],
    ["Tu proposes des mesures raisonnables. Les héritiers râlent mais signent.", { $: "s0.1", P: [2, 3, 2, 5] }],
    ["Tu prends parti entre deux frères. Une guerre juridique s'ouvre et tu en portes la responsabilité.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -3, -4, 8] }]);
  t("produit_exotique", "🧪", "Résister à un produit exotique", "Un banquier te vend un produit structuré aux rendements irréels. Ses collègues en ont mis partout.", [1, 3], [0.5, "prudent"],
    ["Tu refuses de le recommander, malgré les commissions. Il explose un an plus tard, pas chez toi.", { honnete: 3, repute: 4, P: [4, 3, 5, 3] }],
    ["Tu en glisses un tout petit peu dans quelques portefeuilles. La perte est supportable.", { $: "s0.05", P: [1, 1, 0, 4] }],
    ["Tu en fais la promotion pour la commission. Le produit s'effondre, tes clients aussi.", { $: "-s0.25", honnete: -4, repute: -8, bonheur: -7, P: [-3, -3, -8, 9] }]);
  t("client_scandaleux", "📰", "Refuser un client sulfureux", "Un homme d'affaires propose de te confier cent millions. Son nom sort dans des affaires depuis dix ans.", [1, 3], [0.55, "honnete"],
    ["Tu refuses poliment. Un an plus tard, il est arrêté. Ton refus est cité comme exemple.", { honnete: 3, repute: 5, P: [3, 3, 5, 5] }],
    ["Tu acceptes en prenant des précautions. Il paie bien, l'inquiétude ne te quitte plus.", { $: "s0.4", honnete: -1, bonheur: -2, P: [1, 2, 0, 6] }],
    ["Tu acceptes sans regarder de près. L'enquête arrive, ton cabinet est perquisitionné.", { $: "-s0.3", honnete: -4, repute: -8, bonheur: -7, P: [-2, -3, -8, 9], flag: { fort_scandale: 8 } }]);
  t("fonds_perso", "🏦", "Lancer ton propre fonds", "Une idée, dix clients convaincus, un cadre légal à respecter, des milliers de pages à signer.", [2, 3], [0.5, "ambition"],
    ["Le fonds attire quarante millions en un an. Ses performances t'imposent vite comme un nom du métier.", { $: "s0.8", repute: 5, bonheur: 5, P: [4, 6, 6, 5], promote: true, flag: { fort_fonds: 7 } }],
    ["Le fonds démarre modestement. Il traverse la crise suivante avec des pertes limitées.", { $: "s0.15", P: [3, 3, 3, 5] }],
    ["Le fonds sous-performe pendant deux ans. Les clients partent, tu fermes.", { $: "-s0.2", bonheur: -6, repute: -3, P: [0, -2, -2, 7] }]);
  t("cause_philanthropie", "🤲", "Orienter un client vers la philanthropie", "Un client vieillissant veut donner, sans savoir à qui. Tu as le temps de l'aider à y voir clair.", [2, 3], [0.55, "bonte"],
    ["Tu l'aides à monter une fondation qui lui ressemble. Il meurt apaisé, ses enfants te remercient.", { bonte: 3, bonheur: 5, repute: 4, P: [3, 5, 5, 1] }],
    ["Tu proposes quelques options simples. Il choisit une association connue et signe.", { P: [2, 3, 2, 1] }],
    ["Tu pousses un produit qui t'arrange. Il le voit, il en parle à ses enfants. La confiance est brisée.", { honnete: -3, repute: -4, bonheur: -3, P: [-1, -2, -3, 5] }]);
  t("conference_marche", "🎤", "Prendre la parole devant des investisseurs", "Mille personnes, une salle de congrès et une question piège sur la prochaine crise.", [2, 3], [0.5, "charme"],
    ["Tu cites trois chiffres, une citation de Buffett et une blague sur ton chat. La salle applaudit.", { $: "s0.15", repute: 4, P: [4, 5, 6, 3] }],
    ["Tu tiens ton discours, solidement. On applaudit poliment.", { P: [2, 2, 2, 3] }],
    ["Tu te trompes de chiffre et un analyste te corrige en direct. Le tweet fait le tour du métier.", { repute: -4, bonheur: -4, P: [0, -1, -3, 6] }]);
  t("fortune_ultime", "💰", "Gérer une fortune de milliardaire", "Un client milliardaire te confie l'ensemble. Cent milliards, une obsession pour la discrétion, un droit à l'erreur nul.", [3, 3], [0.45, "prudent"],
    ["Tu gères avec sérénité et intelligence. Le client et sa famille t'accordent leur confiance totale.", { $: "s2", repute: 7, bonheur: 6, P: [4, 6, 8, 5], promote: true }],
    ["Tu gères sans erreur, sans éclat. Le client te remercie par un cadeau modeste.", { $: "s0.5", P: [3, 4, 4, 4] }],
    ["Une erreur de transfert coûte quatre millions. Le client te garde, mais la confiance est tendue.", { $: "-s0.2", repute: -4, bonheur: -5, P: [0, -1, -3, 8] }], { req: "fort_famille", w: 6 });
}

// ---------- Négociation de crise ----------
{
  const t = M("negociateur_crise");
  t("premiere_prise_otage", "📞", "Prendre ton premier appel", "Un homme retranché chez lui avec un fusil, une ex-compagne et quatre heures de silence.", [0, 1], [0.5, "prudent"],
    ["Tu l'écoutes sans juger, tu le laisses parler de son chien. À la sixième heure, il sort les mains vides.", { bonte: 2, bonheur: 4, repute: 3, P: [4, 4, 4, 7], flag: { crise_ecoute: 5 } }],
    ["La situation se dénoue grâce aux hommes d'intervention. Ton rôle reste en retrait.", { P: [2, 2, 1, 6] }],
    ["Tu prononces un mot qui le fait basculer. Le groupe d'intervention donne l'assaut, ça aurait pu se terminer mieux.", { bonheur: -6, repute: -2, P: [0, -1, -2, 9] }]);
  t("ecoute_active", "👂", "Pratiquer l'écoute active", "Un homme menace de se jeter d'un pont. Tu as ton téléphone, ton calme et trois mots à choisir.", [0, 3], [0.55, "bonte"],
    ["Tu lui dis « je suis là » et tu le crois. Il descend de la rambarde en pleurant. Tu rentres chez toi sans parler.", { bonte: 3, bonheur: 5, repute: 4, P: [4, 5, 5, 7], flag: { crise_ecoute: 7 } }],
    ["Tu tiens la conversation pendant une heure. La police arrive et prend la relève.", { bonheur: 1, P: [2, 3, 2, 7] }],
    ["Tu poses une question maladroite. L'homme raccroche. Tu ne sauras jamais ce qu'il est devenu.", { bonheur: -9, P: [0, 0, -1, 10] }]);
  t("conflit_police", "👮", "Défendre ton rôle face à un commandant", "Un commandant veut donner l'assaut, tu demandes deux heures de plus.", [1, 3], [0.5, "courage"],
    ["Tu obtiens le délai. À la deuxième heure, le preneur d'otages cède. Le commandant te serre la main.", { repute: 5, P: [4, 5, 6, 6], flag: { crise_confiance: 7 } }],
    ["Le commandant accepte une heure. Tu fais ce que tu peux, la situation se règle.", { P: [2, 2, 2, 6] }],
    ["Le commandant te congédie. L'assaut est donné, il y a des blessés.", { bonheur: -6, repute: -3, P: [0, -2, -2, 9] }]);
  t("preneur_otage_famille", "🏠", "Négocier avec un père désespéré", "Un homme retient son fils de dix ans. Il veut juste le garder. Il ne dit rien d'autre.", [1, 3], [0.5, "bonte"],
    ["Tu trouves les mots. L'homme confie son fils à un voisin, puis te dit « merci ». La justice fera le reste.", { bonte: 3, bonheur: 6, repute: 5, P: [5, 5, 6, 8] }],
    ["Tu tiens le dialogue pendant la nuit. Le matin, tout est fini, sans toi.", { bonheur: -1, P: [2, 2, 2, 8] }],
    ["Le père coupe la communication. L'assaut libère l'enfant sain et sauf, tu doutes.", { bonheur: -4, P: [1, 0, 0, 9] }]);
  t("debrief_psy", "🛋️", "Faire le point après une crise", "Une prise d'otages réussie t'a laissé tremblant. Tu dois aller voir la psychologue du service.", [1, 3], [0.55, "prudent"],
    ["Tu y vas, tu parles, tu poses ce que tu portes. Tu retrouves ton sommeil.", { sante: 3, bonheur: 5, P: [3, 1, 1, -3] }],
    ["Tu passes. Tu dis que tout va bien. La psychologue sourit sans y croire.", { P: [1, 0, 0, 4] }],
    ["Tu refuses. Tu rumines, tu dors mal. Un matin, tu as des mains qui tremblent.", { sante: -4, bonheur: -5, P: [-1, -1, -1, 7] }]);
  t("formation_internationale", "🌍", "Partir en formation à l'étranger", "Un stage de deux semaines avec les négociateurs d'un pays réputé. Un fuseau horaire et des collègues impressionnants.", [1, 3], [0.5, "intel"],
    ["Tu en reviens avec une méthode inspirée et un réseau d'amis. Tu transmets à ton unité.", { $: "-s0.03", repute: 4, P: [5, 5, 4, 2], flag: { crise_methode: 6 } }],
    ["Tu assistes aux sessions avec attention. Quelques idées neuves, un peu de nostalgie.", { P: [3, 3, 2, 1] }],
    ["Tu tombes malade pendant le stage. Tu suis les deux dernières séances sous un plaid.", { sante: -3, P: [1, 1, 0, 3] }]);
  t("affaire_terroriste", "🚨", "Intervenir sur une prise d'otages à motivation politique", "Dix personnes retenues dans un bureau, un communiqué et un chef d'État au téléphone.", [2, 3], [0.45, "courage"],
    ["Tu parviens à désamorcer sans violence. Ta voix, calme et sans un mot de trop, est reprise dans les manuels.", { $: "s0.5", repute: 8, bonheur: 7, P: [6, 5, 9, 9], promote: true, pub: "📣 $nom dénoue une prise d'otages sans violence." }],
    ["La négociation échoue, le groupe d'intervention libère tout le monde. Ton rôle est discret.", { $: "s0.1", repute: 2, P: [3, 3, 3, 9] }],
    ["Un otage est tué avant l'assaut. Tu portes ce poids pendant des années.", { bonheur: -9, repute: -2, P: [0, -1, -2, 10], flag: { crise_deuil: 9 } }], { req: "crise_confiance", w: 6 });
  t("conseil_entreprise_crise", "🏢", "Conseiller une entreprise en crise", "Un enlèvement de cadre à l'étranger. L'entreprise cherche son sang-froid et une voix.", [2, 3], [0.5, "prudent"],
    ["Tu guides le comité de crise avec méthode. L'otage est libéré, l'entreprise t'engage comme conseiller permanent.", { $: "s0.5", repute: 5, P: [5, 5, 6, 6] }],
    ["Tu donnes des conseils et le dénouement dépend de facteurs hors de ton contrôle.", { $: "s0.15", P: [3, 3, 2, 7] }],
    ["L'entreprise ignore tes conseils et paie la rançon sans consulter. L'affaire tourne mal.", { bonheur: -5, repute: -2, P: [1, 0, -1, 8] }]);
  t("livre_negociateur", "📖", "Écrire sur ton métier", "Un éditeur te propose de raconter tes affaires. Tu hésites entre honnêteté et devoir de réserve.", [2, 3], [0.5, "honnete"],
    ["Tu écris avec pudeur et force. Le livre inspire une génération de jeunes policiers.", { $: "s0.2", repute: 5, bonheur: 4, P: [4, 5, 6, 2] }],
    ["Tu refuses, au nom de la discrétion. Tes collègues sourient, soulagés.", { bonheur: 1, P: [1, 1, 1, 1] }],
    ["Tu en dis trop. Un ancien preneur d'otages porte plainte, l'administration te rappelle à l'ordre.", { repute: -4, bonheur: -4, P: [0, -2, -3, 6] }]);
  t("voix_dernier_mot", "📞", "Prendre ton dernier appel", "Une dernière crise avant la retraite, une dernière voix, un homme sur un toit.", [3, 3], [0.55, "bonte"],
    ["Tu parles à l'homme comme à un frère. Il redescend. Tu raccroches, tu regardes ton téléphone, tu souris.", { bonheur: 9, repute: 4, P: [2, 5, 5, 3], promote: true }], null,
    ["Tu parles, il ne te répond pas. La fin se joue sans toi. Tu rentres chez toi, long à t'endormir.", { bonheur: -3, P: [0, 0, 0, 5] }], { req: "crise_ecoute", w: 7 });
}

// ---------- Poker professionnel ----------
{
  const t = M("poker_pro");
  t("premiere_table", "🃏", "Jouer ta première table", "Un casino de province, des jetons de plastique, un vieux joueur qui parle trop et qui bluffe mal.", [0, 1], [0.5, "prudent"],
    ["Tu lis ses tics, tu attends, tu frappes une fois. Tu repars avec trois cents euros et une idée précise de ce que tu veux faire.", { $: "s0.1", bonheur: 3, P: [4, 2, 2, 3], flag: { poker_lecture: 4 } }],
    ["Tu joues serré, tu sors à égalité. Tu bois un café en comptant.", { P: [2, 1, 0, 2] }],
    ["Tu te laisses tenter par un bluff mal pensé. Tu perds tout ton capital de départ.", { $: "-s0.15", bonheur: -4, P: [0, 0, -1, 4] }]);
  t("tilt", "😡", "Gérer un tilt", "Quatre mains perdues sur un « bad beat », un adversaire qui sourit, et ta main qui veut miser n'importe quoi.", [0, 4], [0.5, "prudent"],
    ["Tu te lèves, fais un tour dehors, reviens avec un plan. Tu gagnes les trois heures suivantes.", { $: "s0.1", bonheur: 2, P: [4, 1, 1, 3] }],
    ["Tu continues en serrant les dents. Tu perds peu, tu apprends beaucoup.", { $: "-s0.03", P: [2, 0, 0, 4] }],
    ["Tu mets tout sur un bluff absurde. Il te voit, tu perds ta semaine.", { $: "-s0.2", bonheur: -5, P: [-1, 0, -2, 6] }]);
  t("tournoi_regional", "🏆", "Jouer un tournoi régional", "Cent cinquante inscrits, un buy-in de deux cents euros, trois jours de jeu et une cote de trois mille euros pour le vainqueur.", [1, 4], [0.45, "intel"],
    ["Tu élimines un à un tes adversaires et tu remportes le titre. Tu empoches la bourse et un petit nom.", { $: "s0.5", repute: 4, bonheur: 5, P: [5, 3, 5, 4], flag: { poker_titre: 7 } }],
    ["Tu termines en table finale. Tu empoches un peu plus que ta mise.", { $: "s0.1", P: [3, 2, 2, 4] }],
    ["Tu sors dès le deuxième jour après un coup malheureux. Le chèque du buy-in est parti.", { $: "-s0.08", bonheur: -3, P: [1, 0, 0, 5] }]);
  t("bluff_historique", "🎭", "Tenter un bluff historique", "Une main décisive, un adversaire fort, un gros pot et un regard qui te dit qu'il n'a rien. Ou tout.", [1, 4], [0.45, "courage"],
    ["Tu pousses tout ton tapis. Il se couche. Tu dévoiles une paire de deux. La salle explose.", { $: "s0.4", repute: 5, bonheur: 6, P: [5, 4, 6, 6], flag: { poker_legende: 8 } }],
    ["Tu te couches, doutant. Il retourne un brelan. Tu avais raison.", { P: [3, 1, 1, 4] }],
    ["Il paie avec un carré. Tu quittes la table en silence, le portefeuille vide.", { $: "-s0.3", bonheur: -7, repute: -2, P: [1, 0, -1, 8] }]);
  t("dette_jeu", "💸", "Résister à la tentation de te refaire", "Tu as perdu trois mille euros. Un joueur te propose une partie privée avec de grosses mises.", [1, 4], [0.55, "prudent"],
    ["Tu refuses, quittes la salle et prends un week-end de repos. Tu reviens plus lucide.", { sante: 2, bonheur: 3, P: [3, 1, 1, 2] }],
    ["Tu joues petit et limites la casse. Tu perds peu, tu gagnes un peu.", { P: [1, 0, 0, 4] }],
    ["Tu te lances dans la partie privée. Tu perds dix mille euros et ton sommeil.", { $: "-s0.5", bonheur: -8, P: [-1, 0, -2, 9] }]);
  t("coach_en_ligne", "🖥️", "Entraîner un jeune joueur", "Un jeune de vingt ans te demande de lui apprendre le poker. Il a du talent et peu de discipline.", [1, 4], [0.5, "bonte"],
    ["Tu transmets une méthode et l'envie de rester humble. Il gagne son premier tournoi et te remercie.", { $: "s0.1", bonte: 2, bonheur: 4, repute: 3, P: [3, 5, 4, 1], flag: { poker_eleve: 6 } }],
    ["Tu lui donnes quelques conseils. Il part en ligne et se débrouille.", { P: [1, 2, 1, 1] }],
    ["Il perd son épargne en deux semaines. Tu te demandes si tu aurais dû l'arrêter.", { bonheur: -4, P: [0, -1, -1, 4] }]);
  t("triche_decouverte", "🕵️", "Repérer une tricherie", "Deux joueurs partagent leurs mains par des signes. Tu es le seul à le remarquer.", [1, 4], [0.5, "intel"],
    ["Tu alertes la direction du casino. Les tricheurs sont exclus, ton nom reste discret mais respecté.", { honnete: 3, repute: 4, P: [4, 3, 5, 5] }],
    ["Tu changes de table pour les éviter. L'affaire dure encore des mois.", { P: [1, 0, 0, 3] }],
    ["Tu accuses publiquement sans preuves. Le casino te demande de partir.", { $: "-s0.05", repute: -5, bonheur: -4, P: [-1, -2, -4, 7] }]);
  t("final_vegas", "🎰", "Atteindre la table finale d'un tournoi mondial", "Neuf joueurs, une salle bondée, cinq millions au premier et ton nom sur un écran géant.", [2, 4], [0.4, "intel"],
    ["Tu remportes le bracelet. Tu soulèves le trophée sous les caméras du monde entier.", { $: "s2", repute: 9, bonheur: 9, P: [6, 4, 10, 6], promote: true, flag: { poker_legende: 9 }, pub: "📣 $nom remporte un tournoi mondial de poker." }],
    ["Tu termines quatrième. Tu empoches quatre cent mille euros et une gloire discrète.", { $: "s0.6", repute: 4, bonheur: 5, P: [4, 3, 5, 6] }],
    ["Tu sors dès le début de la finale, dixième. Les caméras se tournent ailleurs.", { $: "s0.05", bonheur: -3, P: [2, 0, 1, 6] }], { req: "poker_titre", w: 6 });
  t("sponsor_poker", "💼", "Signer avec un sponsor", "Un site de jeux en ligne te propose un contrat. Ta photo sur des affiches, ta tête sur des maillots.", [2, 4], [0.5, "charme"],
    ["Tu signes un contrat honorable. Ton image se diffuse et tes revenus doublent.", { $: "s0.6", repute: 4, P: [3, 5, 6, 3] }],
    ["Tu négocies âprement. Le contrat est correct, sans plus.", { $: "s0.2", P: [2, 3, 2, 3] }],
    ["Tu signes sans lire. La clause d'exclusivité te colle pendant cinq ans et te coûte cher.", { $: "-s0.1", bonheur: -4, repute: -2, P: [0, -2, -1, 6] }]);
  t("retraite_poker", "🂡", "Raccrocher le jeu", "Vingt ans de tables. Tu as remporté des titres, perdu des millions, gagné une famille d'adversaires.", [4, 4], [0.55, "bonte"],
    ["Tu te retires avec honneur. Un dernier tournoi te rend hommage. Tu t'installes avec un livre et un café.", { bonheur: 9, repute: 4, P: [2, 3, 5, -3] }], null,
    ["Tu rejoues par habitude. Tu perds un peu, tu en ris.", { $: "-s0.03", bonheur: 3, P: [1, 0, 0, 1] }], { req: "poker_legende", w: 6 });
}

// ---------- Laboratoire d'analyses ----------
{
  const t = M("labo");
  t("premiere_serie", "🧫", "Passer ta première série d'analyses", "Cent tubes, un automate en rodage, un technicien tatillon qui regarde chacun de tes gestes.", [0, 1], [0.5, "prudent"],
    ["Tu boucles sans erreur, tes résultats sont validés du premier coup. Le technicien hoche la tête.", { $: "s0.05", repute: 2, P: [4, 3, 3, 3], flag: { labo_rigueur: 4 } }],
    ["Tu en refais deux sur cent. Rien de grave, tout est consigné.", { P: [2, 1, 1, 3] }],
    ["Tu inverses deux tubes. Le patient reçoit un résultat faux, la rectification arrive à temps.", { bonheur: -4, repute: -2, P: [0, 0, -2, 6] }]);
  t("resultat_critique", "🚨", "Annoncer un résultat critique", "Un taux dangereux, un patient hospitalisé, un médecin à joindre dans les cinq minutes.", [0, 3], [0.55, "courage"],
    ["Tu appelles le médecin sans perdre une minute. Le patient est pris en charge, il vit.", { repute: 4, bonheur: 4, P: [4, 4, 4, 6] }],
    ["Tu transmets le résultat avec un petit retard. Le patient s'en sort, de peu.", { bonheur: -1, P: [2, 1, 1, 6] }],
    ["Tu oublies d'appeler. Le patient est retrouvé trop tard, tu en gardes le poids.", { bonheur: -8, repute: -3, P: [-1, -1, -2, 9] }]);
  t("nouvelle_machine", "🤖", "Valider un nouvel automate", "Un automate de dernière génération, une validation de trois semaines, des tests croisés interminables.", [1, 3], [0.5, "intel"],
    ["La validation est parfaite. L'automate double le débit du laboratoire.", { $: "s0.15", repute: 3, P: [5, 4, 4, 2], flag: { labo_tech: 6 } }],
    ["Tu valides avec quelques ajustements. L'automate tourne correctement.", { P: [3, 2, 2, 3] }],
    ["Tu constates des dérives que le fabricant nie. La mise en service est retardée de deux mois.", { $: "-s0.05", bonheur: -3, P: [2, 0, 0, 5] }]);
  t("audit_qualite", "📋", "Passer un audit qualité", "Un auditeur inspecte chaque registre, chaque réfrigérateur, chaque calibration de balance.", [1, 3], [0.5, "prudent"],
    ["Tout est impeccable. L'accréditation est renouvelée avec les félicitations de l'auditeur.", { $: "s0.1", repute: 4, P: [4, 3, 5, 4], flag: { labo_rigueur: 6 } }],
    ["Deux non-conformités mineures. Tu les corriges en dix jours.", { P: [2, 1, 1, 5] }],
    ["Une non-conformité majeure suspend ton accréditation pendant un mois. Le laboratoire tourne au ralenti.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }]);
  t("pandemie_depistage", "😷", "Gérer un afflux de dépistages", "Dix mille tests par semaine, un laboratoire saturé, une file de voitures devant la porte.", [1, 3], [0.5, "courage"],
    ["Tu organises des équipes en trois-huit et un circuit simple. Tu tiens, les résultats tombent à temps.", { $: "s0.25", repute: 5, sante: -3, P: [4, 5, 6, 7] }],
    ["Tu fais ce que tu peux. Les retards s'accumulent, le moral aussi.", { sante: -3, P: [2, 2, 2, 8] }],
    ["Un lot de réactifs défectueux fausse deux mille résultats. L'enquête te vise.", { $: "-s0.1", repute: -5, bonheur: -6, P: [-1, -2, -4, 9] }]);
  t("decouverte_anomalie", "🔬", "Repérer une anomalie inattendue", "Un échantillon montre un marqueur que tu n'as jamais vu. Il se répète sur trois patients.", [1, 3], [0.4, "intel"],
    ["Tu fais analyser par un spécialiste. L'anomalie est une maladie rare, identifiée grâce à toi.", { $: "s0.2", repute: 5, bonheur: 5, P: [6, 4, 6, 3], flag: { labo_decouverte: 7 } }],
    ["Tu consignes et transmets le cas. Aucune suite, mais tu as noté.", { P: [3, 1, 1, 2] }],
    ["Tu ignores l'anomalie. Un confrère l'identifie six mois plus tard et le publie.", { bonheur: -3, repute: -1, P: [0, 0, 0, 3] }]);
  t("conflit_biologiste", "😤", "Gérer un biologiste sûr de lui", "Un médecin biologiste refuse d'admettre une erreur et te demande de modifier un résultat.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et consignes. La direction te soutient et le biologiste est recadré.", { honnete: 4, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu proposes de refaire l'analyse. Le résultat confirme la première valeur, il se vexe.", { P: [2, 1, 1, 4] }],
    ["Tu modifies le résultat sur sa demande. Un contrôle l'identifie, tu es sanctionné.", { $: "-s0.15", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -6, 9] }]);
  t("publication_labo", "📄", "Publier tes résultats", "Un article sur une nouvelle méthode, trois relecteurs, deux années de recherches clandestines entre deux séries.", [2, 3], [0.5, "intel"],
    ["L'article est publié dans une revue prestigieuse. Ton nom s'ajoute aux références du domaine.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 7, 2] }],
    ["L'article est accepté après trois révisions. Il passe presque inaperçu, mais il existe.", { repute: 1, P: [3, 2, 2, 2] }],
    ["L'article est rejeté pour un problème de méthode. Tu reprends tout à zéro.", { bonheur: -4, P: [1, 0, 0, 3] }]);
  t("diriger_labo", "🏢", "Prendre la direction du laboratoire", "Quarante techniciens, huit machines, un budget serré et des clients exigeants.", [2, 3], [0.5, "ambition"],
    ["Tu modernises, formes, recrutes. Le laboratoire devient la référence régionale.", { $: "s0.5", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true }],
    ["Tu tiens le laboratoire avec rigueur. Rien d'éclatant, tout fonctionne.", { $: "s0.15", P: [3, 4, 3, 3] }],
    ["Tu subis une grève de techniciens et une panne de machine. Le laboratoire flotte à peine.", { $: "-s0.15", bonheur: -5, repute: -3, P: [0, -2, -2, 8] }], { req: "labo_tech", w: 6 });
  t("prix_medecine", "🏅", "Être cité pour une découverte", "Un groupe de recherche te cite dans un article majeur. Sans ton analyse initiale, rien n'aurait été trouvé.", [3, 3], [0.6, "bonte"],
    ["Tu es félicité par la communauté scientifique. Tu invites ton équipe à fêter ça, une bouteille et trois verres.", { bonheur: 8, repute: 6, P: [3, 4, 8, 1], promote: true }], null,
    ["Ton nom est omis de la liste. Tu écris à l'équipe, qui rectifie. La note de bas de page te suffit.", { bonheur: 2, P: [1, 1, 2, 2] }], { req: "labo_decouverte", w: 6 });
}

// ---------- Météorologie ----------
{
  const t = M("meteo");
  t("premiere_prevision", "🌦️", "Faire ta première prévision", "Une carte pleine de lignes, un anticyclone hésitant et trois modèles qui se contredisent.", [0, 1], [0.5, "intel"],
    ["Tu annonces un ciel couvert avec éclaircies. Il en est ainsi. Ton chef te serre la main.", { $: "s0.05", repute: 2, P: [4, 3, 3, 3], flag: { meteo_fiable: 4 } }],
    ["Tu annonces du soleil, il pleut un peu. Personne ne te le reproche, tu te le reproches.", { P: [1, 1, 0, 3] }],
    ["Tu annonces du beau temps un jour de procession. Il pleut des cordes, les fidèles mouillés te saluent.", { bonheur: -3, repute: -2, P: [0, -1, -2, 5] }]);
  t("alerte_orage", "⛈️", "Déclencher une alerte orange", "Un front orageux approche, les modèles hésitent et la préfecture attend ton avis.", [0, 3], [0.5, "courage"],
    ["Tu déclenches l'alerte à temps. L'orage dévaste la région mais personne n'est surpris. Les secours sont prêts.", { repute: 5, bonheur: 3, P: [5, 4, 6, 7], flag: { meteo_fiable: 7 } }],
    ["Tu attends la confirmation du radar. L'alerte part avec une heure de retard. Les dégâts sont modérés.", { P: [2, 2, 2, 6] }],
    ["Tu retardes l'alerte, l'orage frappe sans prévenir. La préfecture te demande des comptes.", { bonheur: -5, repute: -4, P: [0, -2, -3, 8] }]);
  t("tempete_exceptionnelle", "🌪️", "Annoncer une tempête historique", "Les modèles convergent vers un cyclone. Tu hésites à parler de « tempête du siècle ».", [1, 3], [0.5, "honnete"],
    ["Tu annonces clairement le danger. Les gens se préparent, la tempête frappe, le bilan est réduit grâce à toi.", { repute: 6, bonheur: 4, P: [5, 5, 8, 8], flag: { meteo_sauve: 8 } }],
    ["Tu minimises par prudence. Les gens se préparent moins, la tempête fait davantage de dégâts.", { bonheur: -3, P: [1, 0, 0, 8] }],
    ["Tu cries au loup. Rien ne se passe, tes futures alertes sont prises à la légère.", { repute: -4, bonheur: -3, P: [0, -2, -3, 6] }]);
  t("plateau_meteo", "📺", "Présenter la météo en direct", "Une caméra, une carte tactile, trois minutes et un fou rire qui monte.", [1, 3], [0.5, "charme"],
    ["Tu présentes avec naturel et un trait d'humour. Le public s'attache à ta voix, la chaîne t'offre un créneau en prime time.", { $: "s0.25", repute: 4, P: [3, 5, 6, 2], flag: { meteo_visage: 6 } }],
    ["Tu tiens ton temps de parole. Tu n'es ni brillant ni mauvais.", { P: [1, 1, 1, 2] }],
    ["Ta carte plante en plein direct. Tu improvises avec un marqueur sur une vitre. Le clip fait le tour des réseaux.", { repute: 1, bonheur: -2, P: [0, 1, 1, 4] }]);
  t("canicule_secheresse", "☀️", "Alerter sur une canicule", "Quarante degrés en juin, des personnes âgées seules, une mairie qui hésite.", [1, 3], [0.5, "bonte"],
    ["Tu vas voir la mairie en personne. Un plan d'accueil est lancé. Peu de victimes, un bel hiver.", { bonte: 2, repute: 4, P: [4, 5, 6, 5] }],
    ["Tu émets l'alerte et attends. Le bilan est limité par la chance.", { P: [2, 2, 2, 5] }],
    ["Ton alerte arrive tard. Les services sont débordés, des drames surviennent.", { bonheur: -6, repute: -3, P: [0, -1, -2, 8] }]);
  t("climat_debat", "🌍", "Prendre la parole sur le climat", "Un débat télévisé, un climatosceptique, un animateur qui adore la polémique.", [1, 3], [0.5, "courage"],
    ["Tu réponds avec calme et chiffres. Le sceptique se tait, le public applaudit, ta vidéo est partagée.", { repute: 5, P: [4, 5, 6, 3], flag: { meteo_visage: 7 } }],
    ["Tu restes technique. Le public s'ennuie, le sceptique a gagné la soirée.", { P: [2, 1, 1, 3] }],
    ["Tu t'énerves. Ta phrase est coupée et diffusée hors contexte.", { repute: -4, bonheur: -4, P: [0, -2, -3, 6] }]);
  t("modele_nouveau", "💻", "Passer à un nouveau modèle numérique", "Un supercalculateur, un modèle à maillage fin, trois semaines de réglages et un comité sceptique.", [1, 3], [0.5, "intel"],
    ["Le nouveau modèle améliore tes prévisions de dix pour cent. Les agriculteurs et les aéroports le remarquent.", { $: "s0.15", repute: 4, P: [6, 4, 5, 3] }],
    ["Tu migres lentement et conserves l'ancien en parallèle. Le gain est modeste.", { P: [3, 2, 2, 3] }],
    ["Une erreur de paramétrage produit des prévisions farfelues. Une semaine de dérapages.", { repute: -4, bonheur: -3, P: [0, -1, -3, 6] }]);
  t("mission_polaire", "🧊", "Partir en mission polaire", "Six mois sur une base antarctique, des ballons-sondes dans le vent et des nuits sans fin.", [2, 3], [0.5, "courage"],
    ["Tu rapportes des mesures précieuses. Un article leur est consacré, tu reviens heureux et un peu étrange.", { $: "s0.2", bonheur: 5, repute: 4, P: [6, 4, 6, 4] }],
    ["Tu tiens la mission, des mesures utiles et un goût de glace dans la bouche.", { $: "s0.05", sante: -2, P: [4, 2, 3, 4] }],
    ["Une tempête te bloque à la base trois semaines de plus. Tu rentres amaigri et sombre.", { sante: -4, bonheur: -3, P: [3, 0, 1, 7] }]);
  t("directeur_meteo", "🏛️", "Prendre la direction du service météo", "Un budget national, cent cinquante prévisionnistes, un satellite à lancer et la vigilance des grandes crises.", [3, 3], [0.5, "ambition"],
    ["Tu modernises le service et obtiens un nouveau satellite. Le pays gagne en sécurité.", { $: "s0.6", repute: 6, bonheur: 5, P: [5, 6, 8, 5], promote: true }],
    ["Tu tiens ton poste avec rigueur. Les prévisions s'améliorent doucement.", { $: "s0.2", P: [3, 4, 4, 4] }],
    ["Un drame lié à une alerte manquée t'oblige à répondre devant une commission.", { repute: -5, bonheur: -6, P: [0, -2, -4, 9] }], { req: "meteo_sauve", w: 6 });
  t("dernier_ciel", "🌅", "Prononcer ta dernière prévision", "Quarante ans à regarder le ciel. Tu annonces ton dernier bulletin à une radio locale qui t'a invité.", [3, 3], [0.6, "charme"],
    ["Tu annonces un beau temps pour demain, et pour les années à venir. L'auditoire t'offre un parapluie.", { bonheur: 8, repute: 3, P: [2, 4, 4, -2] }], null,
    ["Tu te trompes sur la pluie. Tu en ris, l'auditoire aussi.", { bonheur: 3, P: [1, 2, 1, 0] }], { req: "meteo_fiable", w: 6 });
}

// ---------- Clerc de droit ----------
{
  const t = M("clerc_droit");
  t("premiere_audience", "⚖️", "Assister à ta première audience", "Une salle de tribunal, un juge austère, des avocats en robe et un dossier que tu as constitué.", [0, 1], [0.5, "prudent"],
    ["Tout se passe comme prévu. Le juge te remercie d'un geste, ton avocat te sourit.", { $: "s0.05", repute: 2, P: [3, 3, 3, 2], flag: { clerc_dossier: 4 } }],
    ["Tu oublies une pièce. L'avocat la retrouve en cherchant dans son sac. Tu rougis.", { P: [1, 0, 0, 3] }],
    ["Tu inverses deux dossiers. L'audience est suspendue, le juge soupire.", { bonheur: -4, repute: -3, P: [0, -1, -2, 5] }]);
  t("dossier_epais", "🗂️", "Constituer un dossier de mille pages", "Un procès économique, cent classeurs, trois copies, une date limite dans six jours.", [0, 3], [0.5, "prudent"],
    ["Tu classes tout avec une rigueur de chirurgien. L'avocat retrouve chaque pièce en dix secondes.", { $: "s0.08", repute: 3, P: [4, 3, 3, 3], flag: { clerc_dossier: 5 } }],
    ["Tu boucles à la dernière minute. Il manque trois pièces, l'avocat compense.", { P: [2, 1, 1, 4] }],
    ["Tu perds un classeur. Il ressurgit le lendemain, trop tard, le tribunal s'agace.", { bonheur: -4, repute: -3, P: [0, 0, -2, 5] }]);
  t("recherche_jurisprudence", "📚", "Chercher une jurisprudence rare", "Un arrêt de 1987, introuvable, qui pourrait changer l'issue du procès.", [1, 3], [0.5, "intel"],
    ["Tu retrouves l'arrêt après deux jours de recherches. L'avocat le cite à l'audience, le juge hoche la tête.", { $: "s0.1", repute: 3, P: [5, 3, 4, 3], flag: { clerc_trouve: 6 } }],
    ["Tu trouves un arrêt voisin. Il aide, sans convaincre.", { P: [3, 1, 1, 3] }],
    ["Tu cites un arrêt cassé depuis dix ans. L'avocat adverse le relève devant la cour.", { bonheur: -4, repute: -3, P: [0, -1, -3, 6] }]);
  t("erreur_delai", "⏰", "Respecter un délai de prescription", "Un recours doit être déposé avant vingt-quatre heures. Le greffe ferme dans trois heures.", [1, 3], [0.5, "courage"],
    ["Tu cours au greffe, déposes avec dix minutes d'avance. L'avocat te regarde comme un sauveur.", { repute: 3, bonheur: 3, P: [3, 3, 3, 6] }],
    ["Tu envoies le recours en urgence par voie électronique. Il arrive à minuit moins cinq.", { P: [2, 1, 1, 7] }],
    ["Tu rates le délai. Le client perd son recours, le cabinet est mis en cause pour faute.", { $: "-s0.2", bonheur: -7, repute: -5, P: [-2, -2, -4, 9] }]);
  t("client_nerveux", "😰", "Rassurer un client anxieux", "Un client qui passe en jugement demain, qui ne dort plus et t'appelle à trois heures du matin.", [1, 3], [0.55, "bonte"],
    ["Tu le rassures avec des mots simples, tu l'accompagnes jusqu'à la salle. Il t'écrit après, reconnaissant.", { bonte: 2, bonheur: 3, repute: 2, P: [2, 4, 3, 3] }],
    ["Tu lui conseilles de dormir. Il appelle à nouveau à cinq heures.", { P: [1, 1, 0, 4] }],
    ["Tu perds patience au téléphone. Il se plaint à ton patron.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("avocat_difficile", "😤", "Travailler avec un avocat colérique", "Il hurle, il jette des dossiers, il t'appelle « le petit ». Il gagne aussi tous ses procès.", [1, 3], [0.5, "prudent"],
    ["Tu tiens bon et lui tiens tête avec calme. Il finit par te respecter et te confier des dossiers de fond.", { repute: 3, P: [4, 4, 3, 4], flag: { clerc_patron: 6 } }],
    ["Tu encaisses en silence. Tu apprends beaucoup, tu dors mal.", { sante: -2, P: [3, 1, 1, 5] }],
    ["Tu perds ton calme et claques la porte. Tu quittes le cabinet sans préavis.", { bonheur: -3, repute: -3, P: [0, -2, -2, 5], quit: true }]);
  t("conflit_ethique_clerc", "🧭", "Signaler une anomalie", "Tu découvres qu'un client a menti dans ses conclusions. Ton patron préfère l'ignorer.", [1, 3], [0.55, "honnete"],
    ["Tu en parles à ton patron avec tact. Il rectifie la ligne de défense et te remercie pour ta vigilance.", { honnete: 3, repute: 3, P: [3, 3, 4, 4] }],
    ["Tu te tais, mal à l'aise. Tu y repenses souvent.", { bonheur: -3, P: [0, 0, 0, 5] }],
    ["Tu dénonces à l'ordre des avocats. Ton patron te licencie. Tu retrouves un poste ailleurs.", { honnete: 3, repute: 1, bonheur: -3, P: [1, -2, 1, 7], fire: true }]);
  t("concours_avocat", "🎓", "Passer l'examen d'entrée à l'école du barreau", "Trois épreuves, un oral, un taux de réussite de vingt pour cent. Tes cernes parlent d'eux-mêmes.", [2, 3], [0.45, "intel"],
    ["Tu es reçu. Tu quittes le greffe pour la barre, tu revêts la robe. Ton ancien patron t'offre une plume.", { $: "s0.3", repute: 4, bonheur: 6, P: [5, 3, 5, 3], promote: true, flag: { clerc_barreau: 7 } }],
    ["Tu échoues de peu. Tu retentes l'an prochain.", { bonheur: -3, P: [3, 0, 0, 3] }],
    ["Tu abandonnes, épuisé. Tu restes clerc avec une prime de fidélité.", { $: "s0.05", bonheur: -3, P: [1, 0, 0, 3] }]);
  t("affaire_marquante", "📰", "Participer à un procès historique", "Un procès de six mois, une salle comble, une presse omniprésente. Tu es le clerc de l'avocat vedette.", [2, 3], [0.5, "prudent"],
    ["Tu prépares chaque pièce avec une précision rare. Le procès est gagné, tu entends ton nom dans la bouche de l'avocat.", { $: "s0.3", repute: 5, bonheur: 5, P: [5, 4, 6, 6] }],
    ["Tu fais ton travail, sans bruit. Le procès est perdu, de peu.", { P: [3, 2, 2, 6] }],
    ["Une pièce capitale manque à l'audience. Le procès tourne mal, l'avocat t'en veut.", { repute: -4, bonheur: -5, P: [0, -2, -3, 8] }], { req: "clerc_dossier", w: 6 });
  t("clerc_royal", "👑", "Devenir le bras droit d'un grand cabinet", "Un associé te propose de rejoindre la direction du cabinet. Tu seras clerc en chef, secrétaire général et confident.", [3, 3], [0.5, "ambition"],
    ["Tu pilotes la mécanique du cabinet avec talent. Les associés disent qu'on ne peut plus se passer de toi.", { $: "s0.7", repute: 5, bonheur: 5, P: [4, 6, 6, 3], promote: true }],
    ["Tu acceptes avec prudence, tu gardes les pieds sur terre. Le poste est solide, sans éclat.", { $: "s0.2", P: [3, 4, 3, 3] }],
    ["Tu te brouilles avec un associé jaloux. Il te met des bâtons dans les roues pendant des mois.", { bonheur: -4, repute: -2, P: [1, -2, -1, 6] }], { req: "clerc_patron", w: 6 });
}

// ---------- Préparation en pharmacie ----------
{
  const t = M("prepa_pharma");
  t("premiere_preparation", "⚗️", "Préparer ta première gélule", "Une balance au dixième de milligramme, un mortier, une ordonnance à respecter au gramme près.", [0, 1], [0.5, "prudent"],
    ["Tu prépares la gélule sans erreur. Le pharmacien contrôle et la valide d'un hochement.", { $: "s0.05", repute: 2, P: [4, 3, 3, 3], flag: { prepa_precis: 4 } }],
    ["Tu en recommences une, il y avait un grumeau. Tout est conforme à la seconde tentative.", { P: [2, 1, 1, 2] }],
    ["Tu inverses deux ingrédients. Le pharmacien repère l'erreur à temps, ta sueur froide aussi.", { bonheur: -4, P: [0, 0, -2, 5] }]);
  t("stock_peremption", "📦", "Vérifier les dates de péremption", "Cinq cents boîtes, un tiroir oublié, un contrôle prévu demain.", [0, 2], [0.55, "prudent"],
    ["Tu retires tous les périmés et mets à jour le registre. Le contrôle est impeccable.", { repute: 2, P: [3, 3, 3, 3] }],
    ["Tu retires les plus anciens. Le contrôle relève une boîte oubliée sans gravité.", { P: [1, 1, 0, 3] }],
    ["Tu oublies un tiroir. Une boîte périmée est délivrée à un client. Il porte plainte.", { $: "-s0.08", bonheur: -4, repute: -4, P: [-1, -1, -3, 7] }]);
  t("cliente_dubitative", "🧓", "Expliquer un traitement à une patiente âgée", "Une dame de quatre-vingt-deux ans, sept boîtes, une horaire de prise compliquée et un tremblement dans la voix.", [0, 2], [0.55, "bonte"],
    ["Tu écris un tableau simple, avec des dessins de soleil et de lune. Elle l'affiche sur son frigo, elle te rapporte des gâteaux.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 5, 4, 1], flag: { prepa_coeur: 5 } }],
    ["Tu lui répètes les horaires à voix haute. Elle hoche la tête, tu n'es pas certain qu'elle ait tout retenu.", { P: [1, 2, 1, 2] }],
    ["Tu parles trop vite. Elle se trompe de dose le lendemain et sa fille vient te le dire.", { bonheur: -4, repute: -2, P: [0, -1, -2, 5] }]);
  t("erreur_etiquette", "🏷️", "Rattraper une erreur d'étiquette", "Tu réalises qu'un client est reparti avec un médicament étiqueté pour quelqu'un d'autre.", [0, 2], [0.55, "honnete"],
    ["Tu appelles le client, tu rattrapes l'échange, tu signales l'incident à ton chef. Rien n'est arrivé, la procédure est corrigée.", { honnete: 3, repute: 2, P: [3, 2, 3, 6] }],
    ["Tu appelles le client, il a pris le médicament. Rien de grave, mais tu transpires pendant des heures.", { bonheur: -3, P: [1, 0, 0, 7] }],
    ["Tu espères que ça passera. Le client revient deux jours plus tard, malade.", { honnete: -3, bonheur: -7, repute: -4, P: [-2, -2, -4, 9] }]);
  t("preparation_pediatrique", "🍼", "Préparer une préparation pour nourrisson", "Un bébé de trois semaines, une dose au centigramme, une mère épuisée qui attend.", [1, 2], [0.5, "prudent"],
    ["Tu prépares et contrôles trois fois. La mère repart rassurée, le bébé guérit.", { bonte: 2, bonheur: 4, repute: 3, P: [5, 4, 4, 5] }],
    ["Tu prépares et fais valider par le pharmacien. Un peu de stress, mais tout va bien.", { P: [3, 2, 2, 5] }],
    ["Tu te trompes d'une virgule. Le pharmacien rattrape l'erreur sur le fil. Tu revois la scène chaque nuit.", { bonheur: -6, P: [0, 0, -1, 8] }]);
  t("collegue_difficile_pharma", "😬", "Gérer une collègue autoritaire", "Elle rectifie ton geste devant les clients, elle soupire quand tu poses une question.", [1, 2], [0.5, "charme"],
    ["Tu lui demandes conseil, elle se détend. Vous finissez par déjeuner ensemble le vendredi.", { bonheur: 3, repute: 2, P: [2, 4, 2, 2] }],
    ["Tu te tais et tu travailles. L'ambiance reste fraîche.", { P: [1, 0, 0, 3] }],
    ["Tu lui réponds sèchement devant un client. Le pharmacien vous convoque tous les deux.", { bonheur: -3, repute: -2, P: [0, -2, -1, 5] }]);
  t("formation_continue", "📖", "Suivre une formation de pharmacien", "Un diplôme à passer en cours du soir, quatre ans, un travail le jour.", [1, 2], [0.5, "ambition"],
    ["Tu décroches ton diplôme avec mention. Tu deviens pharmacien assistant, ton salaire grimpe.", { $: "s0.3", repute: 3, bonheur: 5, P: [5, 3, 5, 2], promote: true }],
    ["Tu abandonnes à mi-chemin, épuisé. Tu gardes un bon souvenir des cours.", { bonheur: -3, P: [2, 0, 0, 3] }],
    ["Tu échoues à l'examen final. Tu retentes l'année suivante.", { bonheur: -4, P: [3, 0, 0, 3] }], { req: "prepa_precis", w: 7 });
  t("rupture_medicament", "🚨", "Faire face à une pénurie", "Un antibiotique manque depuis un mois. Tes clients s'inquiètent et te demandent des miracles.", [1, 2], [0.5, "courage"],
    ["Tu proposes des alternatives validées par les médecins. Tes clients reviennent avec reconnaissance.", { repute: 3, bonte: 2, P: [3, 5, 4, 4], flag: { prepa_coeur: 6 } }],
    ["Tu expliques la situation avec patience. La pénurie finit.", { P: [1, 2, 1, 5] }],
    ["Un client s'énerve, te menace. Le pharmacien doit intervenir.", { bonheur: -4, P: [0, -1, -1, 6] }]);
  t("preparation_rare", "🧪", "Préparer une formule rare", "Un dermatologue demande une crème introuvable. Il faut la fabriquer à la main, sur huit heures.", [1, 2], [0.5, "creatif"],
    ["Tu prépares la crème avec une précision de chimiste. Le patient guérit en trois semaines et recommande ton officine.", { $: "s0.15", repute: 4, bonheur: 4, P: [6, 4, 4, 3] }],
    ["Tu prépares une version acceptable. Le résultat est correct, sans éclat.", { P: [3, 2, 2, 3] }],
    ["Tu rates la consistance trois fois. Le dermatologue attend, impatient.", { bonheur: -3, P: [1, 0, -1, 5] }]);
  t("pharmacien_adjoint", "💊", "Devenir pharmacien adjoint", "Un diplôme tout neuf, un titre sur le badge, une équipe à superviser et des clients qui te saluent par ton prénom.", [2, 2], [0.5, "ambition"],
    ["Tu prends ta place avec naturel. Les clients t'adoptent, le titulaire te confie des responsabilités.", { $: "s0.4", repute: 4, bonheur: 6, P: [4, 5, 5, 2], promote: true }],
    ["Tu prends ton poste avec modestie. Les premiers mois sont une longue école.", { $: "s0.1", P: [3, 3, 3, 3] }],
    ["Tu te sens écrasé par les responsabilités. Tu hésites à rendre ton badge.", { bonheur: -4, P: [1, 0, 0, 5] }], { req: "prepa_coeur", w: 6 });
}

// ---------- Gestion administrative ----------
{
  const t = M("gestion_admin");
  t("premier_dossier", "🗃️", "Traiter ton premier dossier", "Une demande d'allocation, trois pièces manquantes, un guichet qui ferme à seize heures.", [0, 1], [0.5, "prudent"],
    ["Tu trouves toutes les pièces, tu valides en dix minutes. L'usager te remercie d'un sourire fatigué.", { $: "s0.03", repute: 1, P: [3, 3, 2, 2], flag: { adm_service: 4 } }],
    ["Tu transmets le dossier à un collègue. L'usager repart avec un récépissé.", { P: [1, 1, 0, 2] }],
    ["Tu perds une pièce. L'usager revient le lendemain en colère.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("tampon_manquant", "🔖", "Retrouver un tampon manquant", "Le service attend un tampon de la préfecture depuis trois semaines. Un dossier important est bloqué.", [0, 3], [0.5, "charme"],
    ["Tu téléphones à la préfecture et tombes sur une collègue d'école. Le tampon arrive le lendemain.", { repute: 2, P: [3, 4, 2, 3], flag: { adm_reseau: 5 } }],
    ["Tu envoies trois courriers. Le tampon finit par arriver.", { P: [1, 1, 0, 4] }],
    ["Tu envoies le dossier sans tampon. Il est refusé, tout recommence.", { bonheur: -3, P: [0, -1, -1, 5] }]);
  t("usager_difficile", "😠", "Calmer un usager en colère", "Un homme hurle devant ton guichet. Son dossier est refusé et il ne comprend pas pourquoi.", [0, 3], [0.55, "charme"],
    ["Tu expliques, tu proposes un recours. L'homme repart apaisé, même s'il n'a pas obtenu ce qu'il voulait.", { repute: 3, bonheur: 2, P: [3, 4, 3, 3] }],
    ["Tu appelles ton chef. L'usager est reçu en bureau, l'affaire est réglée.", { P: [1, 1, 1, 3] }],
    ["Tu perds patience. L'usager dépose une plainte, ton chef te convoque.", { bonheur: -4, repute: -3, P: [0, -2, -2, 5] }]);
  t("reforme_procedure", "🔄", "Appliquer une réforme", "Une nouvelle procédure arrive de Paris. Quatorze étapes, trois formulaires et une application plantée.", [1, 3], [0.5, "intel"],
    ["Tu simplifies la procédure localement et formes tes collègues. Le service gagne deux jours par dossier.", { $: "s0.1", repute: 4, P: [4, 5, 4, 3], flag: { adm_reforme: 6 } }],
    ["Tu appliques à la lettre. Le service peine mais tient.", { P: [2, 1, 1, 4] }],
    ["Tu fais une erreur de paramétrage. Cent dossiers sont à reprendre.", { bonheur: -4, repute: -3, P: [0, -1, -2, 6] }]);
  t("controle_hierarchique", "👔", "Subir un contrôle hiérarchique", "Un inspecteur général épluche tes dossiers depuis deux jours. Il n'a pas dit un mot.", [1, 3], [0.55, "prudent"],
    ["Ton service est exemplaire. L'inspecteur le note dans son rapport avec un trait de crayon rouge.", { repute: 4, P: [4, 3, 5, 4], flag: { adm_service: 6 } }],
    ["Deux remarques mineures. L'inspecteur repart sans commentaire.", { P: [2, 1, 1, 4] }],
    ["Un dossier mal traité est découvert. Il te vaut un avertissement.", { bonheur: -4, repute: -3, P: [0, -2, -3, 7] }]);
  t("concours_interne", "🎓", "Passer un concours interne", "Un poste de rédacteur, soixante candidats pour dix places, une épreuve de note de synthèse.", [1, 3], [0.5, "intel"],
    ["Tu réussis le concours. Tu changes de grade et d'indice. Ton service te félicite avec un gâteau.", { $: "s0.25", repute: 3, bonheur: 5, P: [4, 3, 4, 2], promote: true }],
    ["Tu échoues de peu. Tu le repasseras, tu y crois encore.", { bonheur: -3, P: [2, 0, 0, 3] }],
    ["Tu te trompes de sujet de note de synthèse. Tu rends copie blanche.", { bonheur: -5, P: [0, 0, -1, 4] }]);
  t("fraude_dossier", "🚨", "Découvrir une fraude à une allocation", "Un usager touche trois allocations avec trois noms différents. Ton collègue ferme les yeux.", [1, 3], [0.55, "honnete"],
    ["Tu signales la fraude avec preuves. L'usager est poursuivi, ton collègue est recadré, ton chef te félicite.", { honnete: 3, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu en parles à ton collègue. Il arrête de fermer les yeux.", { P: [1, 1, 0, 4] }],
    ["Tu t'abstiens de signaler. Un an plus tard, la fraude éclate et ton nom est cité.", { honnete: -3, repute: -4, bonheur: -4, P: [-1, -2, -3, 7] }]);
  t("bureau_chef", "🪑", "Devenir chef de bureau", "Dix agents sous ta direction, un budget de fonctionnement, un plan d'amélioration à construire.", [2, 3], [0.5, "ambition"],
    ["Tu reconstruis l'équipe, changes trois procédures et améliores l'accueil. Ton bureau devient le meilleur du département.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 6, 6, 3], promote: true }],
    ["Tu diriges avec calme. Les agents te respectent, les usagers te sourient poliment.", { $: "s0.1", P: [3, 4, 3, 3] }],
    ["Un agent te défie ouvertement. Tu le gères mal, il fait un recours.", { bonheur: -4, repute: -2, P: [1, -2, -1, 6] }], { req: "adm_reforme", w: 6 });
  t("depart_retraite_admin", "🌅", "Fêter un départ en retraite", "Un collègue part après trente-huit ans de guichet. Tu organises le pot, tu choisis le cadeau.", [2, 3], [0.55, "bonte"],
    ["Tu fais un discours simple, juste, plein de petits souvenirs. Tout le service pleure, puis rit.", { bonheur: 6, repute: 3, P: [2, 5, 3, 0] }],
    ["Tu organises un pot sans fioritures. Les collègues se retrouvent autour d'une galette.", { P: [1, 3, 1, 0] }],
    ["Tu oublies d'acheter le cadeau. Le collègue repart avec un pull du service. Il en rit.", { bonheur: -2, P: [0, 0, -1, 2] }], { req: "adm_service", w: 6 });
  t("prefecture_royale", "🏛️", "Diriger une préfecture", "Cent cinquante agents, une région, un préfet qui compte sur toi pour un gala et une manifestation à gérer.", [3, 3], [0.5, "courage"],
    ["Tu tiens la préfecture à bout de bras. Le gala se déroule sans accroc, la manifestation aussi. Le préfet te félicite.", { $: "s0.5", repute: 6, bonheur: 5, P: [4, 6, 7, 5], promote: true }],
    ["Tu fais ton travail avec rigueur. La préfecture ronronne.", { $: "s0.15", P: [3, 4, 4, 3] }],
    ["Un incident public te met sous les projecteurs. Le préfet désapprouve ta réaction.", { repute: -4, bonheur: -4, P: [0, -2, -3, 7] }], { req: "adm_reseau", w: 6 });
}

// ---------- Support informatique ----------
{
  const t = M("support_it");
  t("premier_ticket", "🎫", "Fermer ton premier ticket", "« Mon écran est noir. » Il est débranché. Tu souris, tu rebranches.", [0, 1], [0.5, "prudent"],
    ["Tu rebranches avec le sourire et une pointe d'humour. L'utilisatrice rit, te remercie, te bombarde de gâteaux.", { $: "s0.03", bonheur: 2, repute: 1, P: [3, 3, 2, 2], flag: { it_aimable: 4 } }],
    ["Tu rebranches sans un mot. L'utilisatrice rougit.", { P: [2, 1, 0, 2] }],
    ["Tu lâches un soupir audible. L'utilisatrice le raconte à la machine à café.", { bonheur: -2, repute: -2, P: [0, -1, -1, 3] }]);
  t("serveur_plante", "💥", "Redresser un serveur en panne", "Le serveur de fichiers est tombé à neuf heures. Cinquante personnes attendent devant leurs écrans noirs.", [0, 3], [0.5, "courage"],
    ["Tu diagnostiques en vingt minutes, redémarres le bon service et tout repart. Tu es applaudi.", { $: "s0.08", repute: 3, P: [5, 3, 4, 6], flag: { it_heros: 5 } }],
    ["Tu rétablis le service en deux heures, avec l'aide d'un prestataire.", { P: [3, 2, 2, 6] }],
    ["Tu redémarres le mauvais serveur. La panne dure toute la matinée, le directeur s'en mêle.", { bonheur: -5, repute: -3, P: [0, -1, -3, 8] }]);
  t("phishing", "🎣", "Repérer une campagne de phishing", "Un courriel prétend venir de la direction et demande un virement urgent. Trois collègues y ont déjà cliqué.", [0, 3], [0.5, "intel"],
    ["Tu isoles les postes touchés et envoies une alerte claire. Les pertes sont évitées, la direction te remercie.", { repute: 4, P: [5, 4, 5, 6], flag: { it_securite: 6 } }],
    ["Tu bloques l'expéditeur après coup. Un virement de deux mille euros est perdu.", { $: "-s0.03", P: [2, 1, 1, 6] }],
    ["Tu ignores le premier signalement. Cinquante mille euros partent chez un escroc.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -2, -4, 9] }]);
  t("migration_cloud", "☁️", "Migrer vers le cloud", "Un week-end pour déplacer dix ans de fichiers, un serveur qui hoquette et un prestataire qui promet monts et merveilles.", [1, 3], [0.5, "prudent"],
    ["La migration se passe sans accroc. Le lundi matin, tout fonctionne et personne ne remarque que tu as changé le monde.", { $: "s0.15", repute: 3, P: [5, 4, 4, 5], flag: { it_cloud: 6 } }],
    ["La migration est un peu bancale. Un jour de retard, quelques fichiers à retrouver.", { P: [3, 2, 2, 6] }],
    ["Tu perds deux semaines de données. La sauvegarde est corrompue. Le patron veut ta peau.", { $: "-s0.1", bonheur: -6, repute: -5, P: [-1, -2, -4, 9] }]);
  t("utilisateur_agressif", "😤", "Gérer un directeur qui hurle", "Son ordinateur est lent, il le dit à toute la salle. Il menace de te faire licencier.", [1, 3], [0.55, "charme"],
    ["Tu le calmes, tu règles son problème, tu lui demandes ce qu'il a dû vivre pour hurler comme ça. Il s'excuse.", { bonheur: 3, repute: 3, P: [3, 5, 3, 4] }],
    ["Tu règles le problème en silence. Il part sans un mot, un grognement en guise de merci.", { P: [2, 1, 1, 4] }],
    ["Tu perds patience et lui réponds. Il se plaint à la direction, qui te convoque.", { bonheur: -4, repute: -3, P: [0, -2, -2, 6] }]);
  t("nuit_ransomware", "🌙", "Affronter un rançongiciel", "Trois heures du matin, tous les écrans affichent une demande de rançon. Tu es seul de garde.", [1, 3], [0.45, "courage"],
    ["Tu coupes le réseau, restaures depuis tes sauvegardes isolées et l'entreprise ne perd qu'une demi-journée. Tu es un héros.", { $: "s0.4", repute: 6, bonheur: 4, P: [6, 4, 7, 9], flag: { it_heros: 7 } }],
    ["Tu limites la casse en deux jours. L'entreprise perd quelques fichiers, pas son âme.", { $: "s0.1", repute: 2, P: [3, 2, 3, 9] }],
    ["Tu paies la rançon sur ordre. Les fichiers ne sont jamais restitués. L'entreprise est sinistrée.", { $: "-s0.15", repute: -5, bonheur: -6, P: [-1, -3, -4, 10] }]);
  t("formation_collegues", "🧑‍🏫", "Former les collègues à la cybersécurité", "Cent personnes, un auditoire sceptique, des mots de passe qui s'appellent « 1234 » et des diapositives humoristiques.", [1, 3], [0.5, "charme"],
    ["Tu fais rire, tu fais peur, tu convaincs. Les mots de passe changent, un collègue te remercie d'avoir sauvé son compte.", { repute: 3, bonheur: 3, P: [4, 5, 4, 2], flag: { it_securite: 6 } }],
    ["Tu présentes sans éclat. Quelques-uns écoutent, la plupart dorment.", { P: [2, 2, 1, 2] }],
    ["Une démonstration plante devant tout le monde. Les collègues rient, les sceptiques se sentent confortés.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("bug_historique", "🐛", "Corriger un bug que personne n'avait vu en dix ans", "Un script oublié tourne chaque nuit et écrase trois fichiers par mois. Tu le découvres par hasard.", [1, 3], [0.5, "intel"],
    ["Tu retraces l'origine, répares et documentes. Ton nom reste attaché au « bug de 2014 », avec admiration.", { repute: 3, bonheur: 3, P: [5, 3, 4, 2] }],
    ["Tu désactives le script sans chercher à comprendre. Le problème cesse.", { P: [2, 1, 1, 2] }],
    ["Ta correction casse un autre module. Tu passes trois jours à réparer ta réparation.", { bonheur: -4, P: [1, 0, -1, 5] }]);
  t("administrateur_systeme", "🛠️", "Devenir administrateur système", "Une équipe de quatre personnes, un parc de mille machines, une astreinte de nuit une semaine sur quatre.", [2, 3], [0.5, "ambition"],
    ["Tu prends la direction de l'équipe, simplifies l'infrastructure et réduis les pannes de moitié. La direction te le rend en prime.", { $: "s0.4", repute: 5, bonheur: 5, P: [5, 5, 5, 3], promote: true }],
    ["Tu tiens ton poste, tu dors mal une semaine sur quatre. Le parc fonctionne.", { $: "s0.1", sante: -2, P: [3, 3, 3, 5] }],
    ["Une mise à jour mal testée bloque toute l'entreprise pendant deux heures. Le directeur pose des questions.", { bonheur: -4, repute: -3, P: [0, -2, -3, 8] }], { req: "it_cloud", w: 6 });
  t("retraite_it", "🖥️", "Éteindre le dernier serveur", "Un vieux serveur que tu as maintenu pendant vingt ans sera enfin remplacé. Tu y tiens, tu es seul à le comprendre.", [3, 3], [0.6, "bonte"],
    ["Tu l'éteins avec un petit mot. Ton équipe t'offre un clavier gravé « Maître du reboot ».", { bonheur: 8, repute: 3, P: [2, 4, 4, -2], promote: true }], null,
    ["Tu le rallumes par erreur. Il hoquette, puis se tait pour toujours. Tu souris.", { bonheur: 3, P: [1, 1, 1, 1] }], { req: "it_heros", w: 6 });
}
