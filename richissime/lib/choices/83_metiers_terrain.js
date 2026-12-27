// Choix de métier, famille terrain. Une série personnalisée par profession.
const { M } = require("../prokit");

// ---------- Restauration ----------
{
  const t = M("resto");
  t("coup_de_feu", "🔥", "Tenir un coup de feu", "Samedi soir, quatre-vingts couverts, la plonge qui déborde, un bon de commande qui s'accroche et la voix du chef qui monte.", [0, 2], [0.5, "courage"],
    ["Tu enchaînes assiette après assiette sans lever la tête. À minuit, le chef te tape sur l'épaule en silence, ce qui vaut un diplôme.", { $: "s0.05", repute: 2, P: [4, 3, 3, 4], flag: { resto_brigade: 4 } }],
    ["Tu tiens le rythme avec deux assiettes renvoyées et un doigt brûlé. Le chef grogne mais ne dit rien.", { sante: -1, P: [2, 1, 1, 5] }],
    ["Tu laisses tomber une pile d'assiettes en plein service. Le silence dure trois secondes, le chef le fait durer plus longtemps.", { bonheur: -4, repute: -2, P: [0, -1, -2, 6] }]);
  t("critique_gastro", "📝", "Accueillir un critique incognito", "Un client seul à la table sept, un carnet sous la serviette, qui goûte chaque plat avec un air que tu ne sais pas lire.", [1, 3], [0.5, "prudent"],
    ["Tu sens le critique et prépares le plat qui te ressemble. Sa chronique te couvre d'éloges et les réservations se doublent.", { $: "s0.2", repute: 5, bonheur: 4, P: [4, 4, 7, 4], flag: { resto_critique: 6 } }],
    ["Tu sers comme d'habitude. La chronique est tiède, ni bonne ni mauvaise.", { P: [2, 1, 2, 3] }],
    ["Tu rates une cuisson sur son plat principal. Sa critique cite précisément l'erreur.", { $: "-s0.05", repute: -4, bonheur: -3, P: [0, -2, -4, 6] }]);
  t("fournisseur_malin", "🥩", "Rompre avec un fournisseur", "Ton boucher livre moins bien depuis un an, mais il est moins cher et ami du patron.", [1, 3], [0.55, "honnete"],
    ["Tu trouves un éleveur local qui livre mieux. Les clients goûtent la différence, le patron aussi.", { $: "s0.1", repute: 3, P: [3, 3, 4, 3] }],
    ["Tu en parles au patron, qui hésite et garde l'ami. Rien ne change.", { P: [1, 0, 0, 3] }],
    ["Tu négocies maladroitement. Le boucher se vexe et ne livre plus personne dans le quartier de ta part.", { $: "-s0.05", bonheur: -3, repute: -2, P: [0, -1, -1, 5] }]);
  t("rupture_chaine_froid", "🧊", "Gérer une panne de chambre froide", "Un week-end de fête, une chambre froide qui rend l'âme et trois cents kilos de viande qui commencent à réfléchir.", [1, 3], [0.5, "courage"],
    ["Tu réquisitionnes les voisins, trouves des camions frigorifiques et sauves l'essentiel. Le service ouvre à l'heure.", { $: "-s0.03", repute: 3, P: [4, 4, 3, 7] }],
    ["Tu sauves la moitié du stock. La carte est réduite pour le week-end, personne ne proteste.", { $: "-s0.08", P: [2, 2, 1, 7] }],
    ["Tu sers un plat douteux sans le vérifier. Trois clients sont malades, l'inspection débarque.", { $: "-s0.25", sante: -1, repute: -7, bonheur: -6, P: [-2, -3, -7, 10] }]);
  t("plat_signature", "🍽️", "Créer ton plat signature", "Un soir de calme, un fond de tiroir, une idée qui te trotte dans la tête depuis un an.", [2, 4], [0.5, "creatif"],
    ["Le plat devient celui qu'on commande en entrant. Les touristes le photographient, les voisins le défendent.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { resto_signature: 7 } }],
    ["Le plat plaît sans enflammer. Il reste à la carte une saison.", { $: "s0.03", P: [3, 2, 2, 2] }],
    ["Le plat divise. Deux critiques le détestent, un blogueur se moque de toi.", { repute: -3, bonheur: -3, P: [1, -1, -2, 4] }]);
  t("ouvrir_resto", "🏠", "Ouvrir ton propre restaurant", "Un local de trente places, un bail, un four d'occasion et une carte de dix lignes.", [2, 4], [0.5, "ambition"],
    ["La salle est pleine dès le premier mois. Un client fidèle te dit qu'il vient comme on rentre chez soi.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 5], flag: { resto_maison: 7 } }],
    ["Le restaurant tient grâce aux habitués. Tu travailles soixante heures par semaine.", { $: "s0.05", sante: -2, P: [3, 4, 3, 6] }],
    ["Les premiers mois sont vides. Tu piochais dans tes économies, tu dors dans l'arrière-boutique.", { $: "-s0.3", bonheur: -6, P: [1, -1, 0, 9] }]);
  t("inspection_hygiene", "🧼", "Passer l'inspection d'hygiène", "Deux inspecteurs, une planche à découper, une température de frigo relevée trois fois.", [1, 3], [0.55, "prudent"],
    ["Tout est irréprochable. Le restaurant affiche son score avec fierté, les clients le remarquent.", { repute: 3, P: [3, 3, 4, 3] }],
    ["Une remarque mineure. Tu corriges le lendemain.", { P: [1, 1, 1, 4] }],
    ["Une infraction grave est relevée. Fermeture de trois jours, la presse locale s'en empare.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -2, -5, 9] }]);
  t("etoile_michelin", "⭐", "Attendre l'étoile", "Un inspecteur est peut-être venu hier. Tu as cuisiné comme jamais depuis un mois sans fermer l'œil.", [3, 4], [0.4, "creatif"],
    ["Le guide t'accorde une étoile. Tu pleures dans la chambre froide, loin des regards, puis tu retournes en cuisine.", { $: "s0.8", repute: 8, bonheur: 8, P: [5, 5, 9, 5], promote: true, pub: "📣 $nom décroche une étoile." }],
    ["L'étoile n'est pas venue cette année. Tu la vises pour la prochaine, sans ressentiment.", { bonheur: -3, P: [3, 2, 2, 5] }],
    ["Tu perds la tête sous la pression et fais une erreur de service devant un inspecteur. L'étoile s'éloigne.", { bonheur: -6, repute: -2, P: [1, -1, -1, 8] }], { req: "resto_signature", w: 6 });
  t("brigade_conflit", "😠", "Régler un conflit de brigade", "Deux cuisiniers se disputent un poste, le sous-chef boude, la salle sent la rancune.", [2, 4], [0.5, "charme"],
    ["Tu réunis tout le monde après le service, autour d'une soupe. Les rancunes s'évaporent, le service du lendemain est limpide.", { repute: 3, bonheur: 3, P: [3, 5, 4, 3] }],
    ["Tu changes les postes. L'un des deux part, l'autre reste.", { P: [1, 1, 0, 5] }],
    ["Tu prends parti. Les deux cuisiniers quittent la brigade le même soir.", { bonheur: -5, repute: -3, P: [0, -3, -2, 8] }]);
  t("transmission_eleve", "🧑‍🍳", "Transmettre à un apprenti", "Un jeune de dix-sept ans arrive en cuisine, les mains tremblantes et les yeux grands.", [2, 4], [0.6, "bonte"],
    ["Tu lui apprends à tourner un jus, à respecter le produit. Quelques années plus tard, il t'invite à son propre restaurant.", { bonte: 3, bonheur: 6, repute: 3, P: [3, 6, 4, 1], flag: { resto_brigade: 8 } }],
    ["Tu lui donnes des tâches sans chaleur. Il apprend à sa manière.", { P: [1, 2, 1, 2] }],
    ["Tu cries trop. Il part au bout d'un mois et dit qu'il arrête la cuisine.", { bonheur: -4, repute: -1, P: [0, -1, -1, 4] }]);
}

// ---------- Commerce ----------
{
  const t = M("commerce");
  t("rayon_creve", "🛒", "Remplir un rayon à toute vitesse", "Dix palettes à ranger avant l'ouverture, une chef de rayon qui compte les minutes et un transpalette capricieux.", [0, 2], [0.5, "courage"],
    ["Tu fais tout avant huit heures. Le rayon est un tableau, la chef sourit pour la première fois du mois.", { $: "s0.05", repute: 2, P: [3, 3, 3, 4], flag: { com_sur: 4 } }],
    ["Tu termines à huit heures dix. Les premiers clients passent entre tes cartons.", { P: [1, 1, 0, 4] }],
    ["Tu renverses une palette d'huile. Le rayon glisse, un client aussi.", { $: "-s0.03", bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("client_difficile_com", "😤", "Calmer un client qui exige un remboursement", "Un homme brandit un ticket de caisse vieux de huit mois, avec une casserole dont le manche est cassé.", [0, 3], [0.55, "charme"],
    ["Tu écoutes, souris, trouves une solution créative. Il part avec un bon d'achat et revient chaque semaine.", { repute: 3, bonheur: 2, P: [3, 4, 3, 3] }],
    ["Tu refuses poliment et expliques la règle. Il repart en maugréant.", { P: [1, 0, 0, 3] }],
    ["Tu perds patience. Il fait une scène devant tout le magasin, filmée par un adolescent.", { bonheur: -3, repute: -3, P: [0, -2, -2, 5] }]);
  t("promotion_flash", "🏷️", "Lancer une promotion flash", "Un week-end, moins trente pour cent sur les produits de saison, un affichage à bricoler en urgence.", [1, 3], [0.5, "creatif"],
    ["Le magasin fait carton plein. La caisse déborde, le directeur te félicite devant l'équipe.", { $: "s0.2", repute: 4, P: [3, 5, 4, 5], flag: { com_sur: 6 } }],
    ["La promotion donne un petit coup de pouce. Les clients repartent avec le sourire.", { $: "s0.05", P: [2, 2, 2, 3] }],
    ["Tu te trompes de prix sur l'affiche. Des clients exigent le prix affiché, la marge saute.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -1, -2, 6] }]);
  t("vol_a_letalage", "🕵️", "Repérer un vol à l'étalage", "Une dame au manteau trop large, un paquet de café dans la manche, un regard fuyant près de la caisse.", [0, 3], [0.5, "prudent"],
    ["Tu abordes la dame avec tact. Elle remet le café, tu ne portes pas plainte. Elle revient plus tard pour t'acheter une bouteille.", { bonte: 2, repute: 2, P: [2, 3, 3, 3] }],
    ["Tu appelles la sécurité. La dame est interpellée, l'incident est consigné.", { P: [2, 1, 1, 4] }],
    ["Tu accuses à tort une cliente honnête devant tout le monde. Elle porte plainte.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -4, 7] }]);
  t("promotion_magasin", "📈", "Briguer la direction d'un magasin", "Un poste s'ouvre à Rouen. Dix candidats, un entretien avec le directeur régional et ton chiffre de l'année en poche.", [1, 3], [0.5, "ambition"],
    ["Tu décroches le poste. Tu repars avec une équipe, un budget et un bureau qui sent le café.", { $: "s0.4", repute: 3, bonheur: 5, P: [3, 5, 5, 3], promote: true }],
    ["Tu es pris en second. Le poste est occupé par un candidat extérieur.", { bonheur: -3, P: [2, 1, 0, 3] }],
    ["Tu perds tes moyens à l'entretien. Le directeur régional regrette ton choix de mots.", { bonheur: -4, repute: -2, P: [0, -1, -1, 4] }], { req: "com_sur", w: 7 });
  t("concurrent_ouvre", "🏬", "Affronter un concurrent qui ouvre en face", "Un hypermarché s'installe à cinq cents mètres. Les affiches sont déjà collées sur tes vitrines.", [2, 4], [0.5, "creatif"],
    ["Tu proposes un service de proximité que le géant ne peut pas égaler. Tes clients te restent fidèles.", { $: "s0.2", repute: 4, P: [3, 5, 5, 6], flag: { com_proximite: 7 } }],
    ["Tu baisses tes prix sur quelques produits. Tu limites la perte, la marge souffre.", { $: "-s0.05", P: [1, 1, 1, 7] }],
    ["Tu perds un tiers de ta clientèle en six mois. Il faut licencier deux personnes.", { $: "-s0.2", bonheur: -6, repute: -2, P: [0, -2, -1, 9] }]);
  t("inventaire", "📋", "Gérer l'inventaire annuel", "Trente mille références, une nuit entière, des scanners qui plantent et une démarque inconnue de trois pour cent.", [1, 3], [0.5, "prudent"],
    ["Tu finis avant l'aube et retrouves la source de la démarque, un fournisseur malhonnête. Le directeur te remercie.", { $: "s0.1", repute: 3, P: [4, 3, 4, 4] }],
    ["Tu finis à six heures, fourbu. Les chiffres sont à peu près cohérents.", { sante: -1, P: [2, 1, 1, 5] }],
    ["Une erreur de saisie fait croire à un manque énorme. Une enquête interne s'ouvre à tort.", { bonheur: -4, repute: -2, P: [0, -1, -2, 7] }]);
  t("salon_distribution", "🤝", "Négocier avec un grand fournisseur", "Un représentant d'un grand groupe veut te vendre une exclusivité contre un volume d'achat énorme.", [2, 4], [0.5, "charme"],
    ["Tu négocies des conditions que tes confrères t'envieront. L'exclusivité est un atout, pas une chaîne.", { $: "s0.3", repute: 4, P: [4, 6, 5, 4] }],
    ["Tu signes une version équilibrée. Le fournisseur est correct, sans plus.", { $: "s0.08", P: [2, 3, 2, 3] }],
    ["Tu signes l'exclusivité sans lire la clause de volume. Elle te coûte cher l'année suivante.", { $: "-s0.2", bonheur: -4, repute: -2, P: [0, -1, -1, 7] }]);
  t("grande_distribution", "🏢", "Prendre la direction régionale", "Quinze magasins, trois cents salariés, un tableau de bord de vingt indicateurs et un siège exigeant.", [3, 4], [0.5, "ambition"],
    ["Tu harmonises, formes, redresses les deux magasins les plus faibles. La région devient un modèle pour le groupe.", { $: "s0.6", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true }],
    ["Tu tiens la région sans révolution. Les chiffres bougent peu.", { $: "s0.15", P: [3, 4, 3, 4] }],
    ["Un scandale de conditions de travail éclate dans l'un de tes magasins. Tu portes une part de la faute.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }], { req: "com_proximite", w: 6 });
  t("roi_surgele", "🧊", "Régner sur le rayon des surgelés", "Un rayon de cent mètres, trente références de glaces, un marché qui change à chaque été.", [4, 4], [0.5, "creatif"],
    ["Tu lances une gamme originale qui devient culte. Les glaces à ton nom font la queue au congélateur.", { $: "s1", repute: 6, bonheur: 6, P: [4, 6, 7, 3], promote: true }],
    ["Tu règnes avec rigueur sur un empire frigorifique. Il fait froid mais le chiffre est bon.", { $: "s0.3", P: [3, 4, 3, 2] }],
    ["Une rupture de la chaîne du froid fait fondre un stock entier. Un hiver de dettes.", { $: "-s0.3", bonheur: -6, repute: -3, P: [0, -2, -2, 8] }]);
}

// ---------- Bâtiment ----------
{
  const t = M("btp");
  t("premier_mur", "🧱", "Monter ton premier mur", "Un fil à plomb, un compagnon sévère, des briques qui pèsent le double de ce que tu croyais et une truelle qui glisse.", [0, 1], [0.5, "prudent"],
    ["Ton mur est droit comme un i. Le compagnon passe la main dessus, ne dit rien, ce qui est un exploit.", { $: "s0.05", repute: 2, P: [4, 3, 3, 3], flag: { btp_main: 4 } }],
    ["Ton mur est correct, avec un léger dévers. Le compagnon te fait recommencer deux rangs.", { P: [2, 1, 1, 3] }],
    ["Ton mur s'écroule à la pose du dernier rang. Le compagnon te regarde, impassible.", { bonheur: -4, P: [0, 0, -2, 5] }]);
  t("chute_echafaudage", "🪜", "Éviter la chute", "Un échafaudage mal fixé, une planche qui plie, un collègue qui travaille juste en dessous.", [0, 3], [0.5, "courage"],
    ["Tu rattrapes la planche, préviens tout le monde et sécurises la zone. Personne n'est blessé, le chef te remercie.", { repute: 3, bonheur: 3, P: [3, 4, 4, 6] }],
    ["Tu tombes d'un étage avec le matériel. Un bras cassé, trois semaines d'arrêt.", { sante: -5, P: [1, 0, 0, 7] }],
    ["La planche cède sur un collègue. Il est blessé gravement, l'inspection du travail enquête sur toi.", { sante: -2, bonheur: -8, repute: -4, P: [-1, -2, -3, 10] }]);
  t("devis_chantier", "💶", "Établir un devis", "Une maison à rénover, un client méfiant, une charpente qui cache peut-être un problème et un budget serré.", [1, 3], [0.5, "prudent"],
    ["Ton devis est juste, chiffré au poste. Le client signe et te recommande à son frère.", { $: "s0.15", repute: 3, P: [3, 4, 4, 3], flag: { btp_devis: 5 } }],
    ["Tu chiffres large pour ne pas perdre d'argent. Le client négocie, vous vous retrouvez au milieu.", { $: "s0.05", P: [2, 2, 1, 3] }],
    ["Tu sous-estimes la charpente. Le chantier dérape de vingt pour cent, tu paies la différence.", { $: "-s0.15", bonheur: -4, repute: -2, P: [0, -1, -1, 7] }]);
  t("intemperies", "🌧️", "Reprendre un chantier après des inondations", "Trois semaines d'eau, une dalle gorgée, un client qui s'impatiente et un délai de livraison dans dix jours.", [1, 3], [0.5, "courage"],
    ["Tu organises un séchage express, doubles les équipes et livres à l'heure. Le client est reconnaissant.", { $: "s0.1", repute: 4, P: [4, 4, 5, 7] }],
    ["Tu négocies un délai de dix jours. Le client accepte avec une grimace.", { P: [2, 2, 1, 6] }],
    ["Tu coules sur une dalle trop humide. Quelques mois plus tard, des fissures apparaissent.", { $: "-s0.2", repute: -5, bonheur: -5, P: [-1, -2, -4, 9] }]);
  t("malfacon_cachee", "🕵️", "Découvrir une malfaçon d'un sous-traitant", "Un ferraillage sous-dimensionné, déjà bétonné. Personne ne le sait sauf toi.", [2, 4], [0.55, "honnete"],
    ["Tu le dénonces à l'ingénieur, tu fais casser et refaire. Le chantier prend du retard, mais ton nom est respecté.", { $: "-s0.1", honnete: 4, repute: 5, P: [4, 3, 5, 7], flag: { btp_integre: 8 } }],
    ["Tu négocies discrètement avec le sous-traitant. La réparation est faite sans bruit.", { honnete: -1, P: [1, 1, 0, 6] }],
    ["Tu te tais. Cinq ans plus tard, la dalle fissure et l'assurance cherche le responsable.", { $: "-s0.3", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -7, 10] }]);
  t("chef_de_chantier_promo", "👷", "Prendre la responsabilité d'un chantier", "Vingt ouvriers, trois corps de métier, un planning serré et un maître d'ouvrage sourcilleux.", [1, 3], [0.5, "ambition"],
    ["Tu coordonnes les équipes avec rigueur. Le chantier est livré avec deux jours d'avance, l'entreprise te propose un poste de conducteur de travaux.", { $: "s0.3", repute: 4, bonheur: 4, P: [4, 5, 5, 5], promote: true }],
    ["Tu livres avec une semaine de retard. Le patron grogne et te garde.", { P: [2, 2, 1, 6] }],
    ["Un conflit entre deux équipes bloque le chantier trois jours. Tu aurais dû anticiper.", { bonheur: -4, repute: -2, P: [0, -2, -2, 7] }], { req: "btp_main", w: 7 });
  t("syndicat_chantier", "🦺", "Gérer un accident mortel", "Un ouvrier est mort sur un de tes chantiers. L'enquête commence dans une heure.", [2, 4], [0.5, "courage"],
    ["Tu coopères pleinement, aides la famille et réformes les consignes de sécurité. L'équipe te soutient, la peine reste.", { $: "-s0.1", honnete: 3, bonte: 3, bonheur: -5, repute: 2, P: [3, 4, 4, 9] }],
    ["Tu laisses l'avocat gérer. Les conclusions de l'enquête relèvent des fautes partagées.", { $: "-s0.1", bonheur: -6, P: [1, 0, 0, 9] }],
    ["Tu esquives. L'enquête révèle des manquements graves et te met en cause pénalement.", { $: "-s0.4", bonheur: -9, repute: -8, P: [-3, -4, -8, 10], prison: 1 }], { w: 3 });
  t("creation_entreprise_btp", "🏗️", "Créer ton entreprise du bâtiment", "Un camion, quatre ouvriers, un premier chantier de lotissement et un crédit qui te réveille la nuit.", [2, 4], [0.5, "ambition"],
    ["L'entreprise démarre bien et décroche trois chantiers dès la première année. Tu emploies dix personnes.", { $: "s0.5", bonheur: 5, repute: 4, P: [4, 6, 5, 6], promote: true, flag: { btp_patron: 7 } }],
    ["L'entreprise tient à petite échelle. Tu travailles le week-end, tu gardes la barre.", { $: "s0.1", P: [3, 3, 2, 6] }],
    ["Un client fait faillite en ne payant pas tes factures. L'entreprise vacille.", { $: "-s0.3", bonheur: -7, P: [0, -2, -2, 10] }]);
  t("marche_public", "📑", "Répondre à un marché public", "Un lycée à construire, quatorze mois de chantier, un dossier de trois cents pages et dix concurrents.", [3, 4], [0.45, "intel"],
    ["Tu remportes le marché. L'entreprise passe à la vitesse supérieure, avec cent salariés.", { $: "s1", repute: 6, bonheur: 5, P: [4, 6, 7, 5], promote: true }],
    ["Tu perds de peu. Tu apprends à mieux construire ton prochain dossier.", { bonheur: -3, P: [3, 1, 1, 4] }],
    ["Tu remportes le marché en sous-évaluant. Les pertes plombent trois ans de ton entreprise.", { $: "-s0.3", bonheur: -6, repute: -2, P: [1, -2, -2, 9] }], { req: "btp_patron", w: 6 });
  t("magnat_beton", "🏙️", "Bâtir un empire", "Un quartier entier, mille ouvriers, un nom écrit sur les camions, les grues, les panneaux de chantier.", [4, 4], [0.45, "ambition"],
    ["Ton groupe construit des stades et des tours. Le ministre t'invite, le pays te connaît.", { $: "s2", repute: 8, bonheur: 6, P: [4, 6, 9, 5], promote: true, pub: "📣 $nom bâtit un empire du béton." }],
    ["Tu consolides ton groupe et refuses les projets risqués. Tu gardes la maîtrise.", { $: "s0.4", P: [3, 4, 4, 3] }],
    ["Un scandale de corruption éclate. Ton groupe est éclaboussé, des marchés s'envolent.", { $: "-s0.3", honnete: -3, repute: -8, bonheur: -7, P: [-2, -4, -8, 10] }], { req: "btp_patron", w: 6 });
}

// ---------- Sécurité publique ----------
{
  const t = M("ordre");
  t("premiere_patrouille", "🚓", "Faire ta première patrouille", "Une nuit calme, un équipier bavard, une radio qui grésille et un chat sur un capot de voiture.", [0, 1], [0.5, "prudent"],
    ["Tu observes, tu notes, tu ne fais aucune erreur. Ton équipier te dit « ça ira ».", { $: "s0.03", repute: 2, P: [3, 3, 3, 3], flag: { ordre_calme: 4 } }],
    ["Tu rates un panneau d'arrêt. Ton équipier le fait en riant.", { P: [1, 0, 0, 3] }],
    ["Tu perds la radio sur le trottoir. Une heure pour la retrouver, une honte pour la semaine.", { bonheur: -3, repute: -1, P: [0, 0, -1, 4] }]);
  t("conflit_voisinage", "🏠", "Intervenir dans une dispute", "Deux voisins s'écharpent pour un parking. L'un a une batte, l'autre un chien.", [0, 3], [0.55, "charme"],
    ["Tu désamorces avec un mot de bon sens. Ils se serrent la main à contrecœur. L'affaire est close.", { repute: 3, P: [3, 4, 4, 5] }],
    ["Tu sépares et notes l'incident. Ils portent plainte l'un contre l'autre le lendemain.", { P: [1, 1, 0, 4] }],
    ["Tu élèves la voix. L'un des deux te bouscule, la situation dégénère.", { sante: -2, bonheur: -3, P: [0, -1, -1, 7] }]);
  t("poursuite", "🚔", "Faire face à une course-poursuite", "Un fuyard en voiture, un carrefour dangereux, des passants qui ne regardent pas.", [1, 3], [0.5, "courage"],
    ["Tu sécurises le carrefour, coordonnes l'interception et le fuyard est arrêté sans accident.", { repute: 4, P: [4, 4, 5, 7] }],
    ["Tu perds le fuyard au bout de dix minutes. Aucun accident, aucun suspect.", { P: [2, 1, 1, 6] }],
    ["Tu percutes un véhicule en roulant trop vite. Un blessé léger, une enquête interne.", { sante: -2, bonheur: -5, repute: -4, P: [-1, -2, -3, 9] }]);
  t("temoin_difficile", "🗣️", "Recueillir le témoignage d'une victime", "Une jeune femme tremble, un café refroidit entre vous, l'enquête dépend de ce qu'elle dit.", [1, 3], [0.55, "bonte"],
    ["Tu laisses le silence travailler. Elle raconte, point par point. L'enquête progresse et elle te remercie.", { bonte: 3, repute: 3, bonheur: 3, P: [4, 4, 4, 5], flag: { ordre_confiance: 6 } }],
    ["Tu poses les questions comme un manuel. Elle répond à moitié.", { P: [2, 1, 1, 5] }],
    ["Tu la brusques. Elle se ferme et refuse de signer la déposition.", { bonheur: -3, repute: -2, P: [0, -1, -1, 6] }]);
  t("corruption_proposee", "💶", "Refuser une enveloppe", "Un commerçant te glisse une enveloppe pour oublier une infraction. Elle est épaisse.", [1, 4], [0.6, "honnete"],
    ["Tu refuses, notes, signales. Ta hiérarchie te regarde autrement, avec respect.", { honnete: 4, repute: 4, P: [3, 3, 5, 4], flag: { ordre_integre: 7 } }],
    ["Tu refuses sans signaler. Le commerçant n'ose plus te regarder.", { honnete: 2, P: [1, 1, 1, 3] }],
    ["Tu prends l'enveloppe. Une enquête interne découvre l'affaire des mois plus tard.", { $: "-s0.3", honnete: -5, repute: -8, bonheur: -7, P: [-3, -4, -8, 10], fire: true }]);
  t("manifestation", "🚧", "Tenir un cordon pendant une manifestation", "Dix mille personnes, des slogans, quelques casseurs et un ordre de tenir sans blesser personne.", [1, 4], [0.5, "courage"],
    ["Tu gardes ton sang-froid, ton cordon tient. La manifestation se disperse sans incident.", { repute: 4, P: [4, 4, 5, 7] }],
    ["Tu encaisses quelques projectiles. Le cordon tient, quelques collègues sont blessés.", { sante: -3, P: [2, 2, 2, 8] }],
    ["Tu réagis trop vite. Une vidéo de ton geste fait le tour des réseaux.", { repute: -6, bonheur: -5, P: [-1, -3, -5, 10] }]);
  t("enquete_cambriolages", "🔍", "Résoudre une série de cambriolages", "Quinze maisons, trois mois, une signature de cambrioleur à la craie dans les allées.", [2, 4], [0.5, "intel"],
    ["Tu repères le dénominateur commun, tends une souricière et arrêtes les coupables. La ville est soulagée.", { $: "s0.2", repute: 6, bonheur: 5, P: [6, 4, 7, 6], flag: { ordre_resolu: 7 } }],
    ["Tu en arrêtes un, les autres filent. L'enquête continue sans toi.", { P: [3, 2, 2, 6] }],
    ["Tu te trompes de suspect. Il est relâché après quarante-huit heures et dépose plainte.", { $: "-s0.05", repute: -4, bonheur: -4, P: [-1, -2, -3, 8] }]);
  t("formation_officier", "🎓", "Passer le concours d'officier", "Un concours exigeant, des mois de préparation et une promotion en jeu.", [1, 3], [0.5, "intel"],
    ["Tu es reçu. Tu rejoins l'école des officiers, ta famille est fière.", { $: "s0.3", repute: 4, bonheur: 5, P: [5, 4, 5, 3], promote: true }],
    ["Tu échoues de peu. Tu repasses l'an prochain, plus calme.", { bonheur: -3, P: [3, 0, 0, 3] }],
    ["Tu te blesses à l'épreuve physique. Tu manques le concours, tu rumines.", { sante: -3, bonheur: -4, P: [1, 0, 0, 4] }], { req: "ordre_calme", w: 7 });
  t("commissaire_crise", "🚨", "Diriger une opération de grande ampleur", "Un attentat déjoué, trois équipes, un ministre au téléphone et vingt heures pour tout arrêter.", [3, 4], [0.45, "courage"],
    ["Tu orchestres les interpellations. Tout se passe sans victime. Ton nom circule dans les couloirs du ministère.", { $: "s0.6", repute: 8, bonheur: 6, P: [5, 5, 9, 9], promote: true, pub: "📣 $nom dirige une opération qui déjoue un attentat." }],
    ["L'opération réussit à moitié. Quelques suspects s'échappent, la presse est mitigée.", { $: "s0.1", repute: 2, P: [3, 3, 3, 9] }],
    ["Une fuite compromet l'opération. Tu es tenu pour responsable devant la commission.", { repute: -6, bonheur: -6, P: [-1, -3, -5, 10] }], { req: "ordre_resolu", w: 6 });
  t("honneurs_republique", "🎖️", "Recevoir une décoration", "Après trente ans de service, une cérémonie à la préfecture, un drapeau, ta famille au premier rang.", [4, 4], [0.6, "bonte"],
    ["Tu reçois la décoration en silence, la gorge nouée. Ton petit-fils te regarde comme un héros.", { bonheur: 9, repute: 6, P: [2, 4, 8, -2], promote: true }], null,
    ["Tu refuses la décoration pour la remettre à ton équipe. Le préfet s'incline, ravi de ta modestie.", { bonheur: 5, honnete: 2, P: [2, 3, 6, -1] }], { req: "ordre_integre", w: 6 });
}

// ---------- Transport ----------
{
  const t = M("transport");
  t("premiere_tournee", "📦", "Faire ta première tournée", "Cent colis, un camion trop long, des adresses mal écrites et un quartier que tu ne connais pas.", [0, 1], [0.5, "prudent"],
    ["Tu optimises ton trajet et finis avec une heure d'avance. Le dépôt te félicite.", { $: "s0.05", repute: 2, P: [3, 3, 3, 3], flag: { trans_fiable: 4 } }],
    ["Tu termines à vingt heures. Il manque deux colis, retrouvés le lendemain.", { P: [1, 1, 0, 4] }],
    ["Tu te perds, rates une livraison importante et un client appelle ton chef.", { bonheur: -3, repute: -2, P: [0, -1, -2, 5] }]);
  t("nuit_autoroute", "🌙", "Rouler une nuit entière", "Quatre cents kilomètres, un brouillard épais, un café froid et un autoradio qui joue la même chanson.", [1, 3], [0.55, "prudent"],
    ["Tu tiens, tu fais une pause, tu arrives à l'heure. La route te laisse un calme étrange.", { sante: -1, P: [3, 2, 2, 4], flag: { trans_fiable: 6 } }],
    ["Tu somnoles quelques secondes. Tu te rabats sur une aire et dors vingt minutes.", { P: [1, 0, 0, 6] }],
    ["Tu t'endors au volant, la bande rugueuse te réveille. Le camion finit dans un fossé.", { sante: -5, $: "-s0.1", bonheur: -6, P: [-1, -1, -2, 10] }]);
  t("controle_routier", "🛑", "Passer un contrôle", "Un gendarme, une carte de conducteur, un chronotachygraphe qui affiche des chiffres que tu n'as pas envie d'expliquer.", [1, 3], [0.55, "honnete"],
    ["Tout est en règle. Le gendarme te remercie et te laisse repartir en deux minutes.", { repute: 2, P: [2, 2, 3, 3] }],
    ["Une infraction mineure. Tu paies l'amende et gardes ta bonne humeur.", { $: "-s0.02", P: [1, 0, 0, 4] }],
    ["Tu as triché sur les temps de repos. L'amende est lourde et ton permis est suspendu un mois.", { $: "-s0.15", honnete: -2, repute: -4, bonheur: -4, P: [-1, -2, -3, 8] }]);
  t("colis_precieux", "💎", "Livrer un chargement précieux", "Un camion de cent œuvres d'art, trois assurances, un convoi discret et des routes surveillées.", [1, 3], [0.5, "courage"],
    ["Tu livres sans incident. Le commissaire-priseur te serre la main avec chaleur.", { $: "s0.15", repute: 4, P: [4, 4, 5, 6] }],
    ["Tu livres avec une heure de retard. Le client ne dit rien, il note.", { P: [2, 2, 1, 6] }],
    ["Une tentative de vol est déjouée de justesse. Tu portes des traces de ton courage pendant des semaines.", { $: "s0.05", sante: -2, repute: 3, P: [3, 3, 4, 9] }]);
  t("simulateur_vol", "🛫", "Passer ta qualification de pilote", "Un simulateur, un instructeur sans pitié, des pannes simulées en cascade et une cabine qui bouge.", [2, 3], [0.45, "prudent"],
    ["Tu gères trois pannes à la suite sans perdre de vue ton plan. L'instructeur note « très bien ».", { $: "s0.2", repute: 4, P: [6, 3, 5, 5], flag: { trans_pilote: 7 } }],
    ["Tu réussis de justesse. Une remarque sur ta gestion du stress.", { P: [3, 1, 1, 5] }],
    ["Tu échoues. Il faut repasser dans trois mois, la compagnie te suspend le temps de ta mise à niveau.", { bonheur: -5, repute: -2, P: [1, -1, -1, 6] }]);
  t("atterrissage_vent", "💨", "Atterrir dans un vent de travers", "Quarante nœuds de travers, une piste glissante, deux cents passagers qui ne savent rien et un copilote tendu.", [2, 3], [0.5, "courage"],
    ["Tu poses l'appareil avec grâce. Les passagers applaudissent, tu souris poliment.", { repute: 5, bonheur: 4, P: [5, 3, 6, 8] }],
    ["Tu fais un atterrissage dur mais sûr. Les passagers râlent, aucun blessé.", { P: [2, 1, 1, 8] }],
    ["Tu remets les gaz et déroutes vers un autre aéroport. Les passagers sont furieux, la compagnie rembourse.", { $: "-s0.03", repute: -2, P: [2, 0, 0, 7] }]);
  t("passager_malade", "🩺", "Gérer une urgence médicale en vol", "Un passager s'effondre à trente mille pieds. Un médecin est à bord, l'hôpital le plus proche est à deux heures.", [2, 3], [0.55, "prudent"],
    ["Tu déroutes sur-le-champ et coordonnes avec le sol. Le passager survit grâce à ta décision.", { bonte: 2, repute: 5, bonheur: 5, P: [5, 4, 6, 8], flag: { trans_heros: 8 } }],
    ["Tu poursuis le vol avec assistance radio. Le passager arrive en vie à destination.", { P: [3, 2, 2, 8] }],
    ["Tu hésites avant de dérouter. Le passager n'y survit pas, l'enquête te blanchit, mais tu y penses.", { bonheur: -8, P: [1, 0, -1, 10] }]);
  t("greve_compagnie", "✊", "Prendre parti dans une grève", "La compagnie veut rogner les repos, le syndicat appelle à la grève. Les passagers attendent leurs vols.", [1, 3], [0.5, "courage"],
    ["Tu fais grève avec tes collègues. La direction cède, les repos sont maintenus.", { $: "-s0.03", honnete: 2, repute: 2, P: [1, 5, 3, 5] }],
    ["Tu continues à travailler. L'ambiance se tend, tes collègues se taisent.", { bonheur: -3, P: [1, -3, 0, 5] }],
    ["Tu t'exprimes contre la grève publiquement. La direction te remercie, les syndicats te le font payer.", { $: "s0.05", bonheur: -4, repute: -2, P: [0, -4, -1, 6] }]);
  t("commandant_naissance", "🎖️", "Devenir commandant de bord", "Quatre galons, un équipage de douze, un avion de trois cents tonnes et une phrase à dire au micro.", [3, 3], [0.5, "ambition"],
    ["Tu prends ton premier vol de commandant avec calme. À l'atterrissage, l'équipage t'applaudit en cabine.", { $: "s0.5", repute: 5, bonheur: 7, P: [4, 6, 6, 3], promote: true }],
    ["Tu gères le vol avec rigueur. Le calme d'un homme qui sait où il va.", { $: "s0.1", P: [3, 4, 3, 3] }],
    ["Tu te trompes de fréquence lors de l'approche. Le contrôle rectifie, tu rougis dans ton casque.", { bonheur: -3, P: [1, 0, -1, 5] }], { req: "trans_pilote", w: 7 });
  t("dernier_vol", "🌅", "Piloter ton dernier vol", "Quarante ans de ciel, un dernier aller-retour, un équipage qui murmure, une arche d'eau sur la piste à l'arrivée.", [3, 3], [0.65, "bonte"],
    ["Tu poses l'avion en douceur. Les pompiers t'aspergent d'une arche d'eau, tu pleures, tu ris, tu salues.", { bonheur: 9, repute: 4, P: [2, 5, 6, -3] }], null,
    ["Tu rates l'arche d'eau, trop occupé à sourire. Le chef d'escale te l'offre en privé.", { bonheur: 5, P: [1, 3, 3, -1] }], { req: "trans_heros", w: 6 });
}

// ---------- Agriculture ----------
{
  const t = M("agri");
  t("premiere_traite", "🐄", "Faire ta première traite", "Cinq heures, quarante vaches, des mains froides, une machine bruyante et une bête qui n'aime pas les débutants.", [0, 1], [0.5, "prudent"],
    ["Tu traites avec patience. La vache rumine, le fermier t'offre un bol de lait chaud.", { $: "s0.05", bonheur: 3, P: [3, 3, 2, 3], flag: { agri_terre: 4 } }],
    ["Tu en traites trente à temps, la fin se fait en retard. Le fermier hoche la tête.", { P: [1, 1, 0, 3] }],
    ["Une vache te donne un coup de sabot. Tu finis la traite en grimaçant, avec un bleu superbe.", { sante: -2, P: [0, 0, 0, 4] }]);
  t("recolte_orage", "⛈️", "Rentrer la récolte avant l'orage", "Cinquante hectares de blé mûr, un ciel noir à l'ouest et deux moissonneuses pour toute l'exploitation.", [0, 3], [0.5, "courage"],
    ["Tu organises un convoi avec tous les voisins. La récolte est rentrée à la dernière minute, personne ne te le fait payer.", { $: "s0.15", repute: 3, P: [4, 5, 4, 6], flag: { agri_voisins: 5 } }],
    ["Tu rentres les deux tiers. L'orage couche le reste, tu en pleures sans le dire.", { $: "s0.03", P: [2, 1, 1, 7] }],
    ["Une moissonneuse tombe en panne en plein champ. L'orage emporte toute la récolte.", { $: "-s0.2", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("sechere", "☀️", "Passer l'été de la sécheresse", "Trois mois sans pluie, des prés jaunis, un stock de foin qui fond et des bêtes qui souffrent.", [1, 3], [0.5, "prudent"],
    ["Tu anticipes, achètes du foin à l'avance et partages avec tes voisins. Les bêtes tiennent, tu sauves ton cheptel.", { $: "-s0.05", bonte: 2, repute: 3, P: [3, 4, 3, 7] }],
    ["Tu vends une partie du troupeau. Le bilan est amer mais gérable.", { $: "s0.03", bonheur: -3, P: [1, 0, 0, 8] }],
    ["Tu attends la pluie qui ne vient pas. Tu perds un tiers du troupeau et une partie de ton épargne.", { $: "-s0.3", bonheur: -7, P: [0, -2, -1, 10] }]);
  t("banque_credit", "🏦", "Négocier un prêt d'exploitation", "Un tracteur neuf, un silo à rénover, un conseiller bancaire qui a l'air de ne jamais avoir vu une botte de paille.", [1, 3], [0.5, "charme"],
    ["Tu obtiens le prêt aux conditions que tu espérais. Le banquier se déplace pour visiter l'exploitation.", { $: "s0.15", repute: 2, P: [3, 4, 3, 4] }],
    ["Tu obtiens un prêt réduit et un taux moyen. Tu réduis tes ambitions.", { P: [1, 1, 0, 4] }],
    ["Le prêt est refusé. Tu repars sans tracteur et sans illusions.", { bonheur: -4, P: [0, -1, -1, 6] }]);
  t("vente_directe", "🧺", "Lancer la vente directe", "Un étal sur le marché, un panneau écrit à la main, des œufs, du fromage et des légumes de saison.", [1, 3], [0.5, "charme"],
    ["Les gens font la queue. Ton fromage devient une référence du marché, un restaurateur t'en commande chaque semaine.", { $: "s0.2", repute: 4, bonheur: 5, P: [3, 5, 4, 3], flag: { agri_marche: 6 } }],
    ["Tu vends à peu près la moitié de ce que tu apportes. Tu finis la journée avec des légumes en trop.", { P: [1, 2, 1, 3] }],
    ["Un orage détruit ton étal un samedi. Tu perds ta marchandise, ton chapeau, ton moral.", { $: "-s0.03", bonheur: -3, P: [0, 0, -1, 5] }]);
  t("contrat_cooperative", "🤝", "Choisir une coopérative", "Une coopérative rachète ton lait trois centimes de plus, mais impose des règles. Tu hésites entre dépendance et sécurité.", [1, 3], [0.5, "prudent"],
    ["Tu rejoins la coopérative et participes aux décisions. Elle te protège lors d'une année difficile.", { $: "s0.1", repute: 3, P: [3, 5, 4, 3] }],
    ["Tu restes indépendant. Les prix fluctuent, ta liberté aussi.", { P: [2, 1, 1, 5] }],
    ["Tu signes sans lire. Une clause d'exclusivité te coûte quatre ans de liberté.", { $: "-s0.1", bonheur: -3, P: [0, -1, -1, 6] }]);
  t("maladie_troupeau", "🩺", "Faire face à une épizootie", "Une maladie dans l'étable voisine, le vétérinaire sur le départ et un arrêté préfectoral qui menace d'abattage.", [1, 3], [0.5, "courage"],
    ["Tu isoles les bêtes saines, désinfectes tout et sauves ton troupeau. Le vétérinaire te félicite.", { $: "-s0.03", repute: 3, P: [4, 4, 3, 9] }],
    ["Tu perds quelques bêtes malades. Le reste est protégé.", { $: "-s0.1", bonheur: -3, P: [1, 0, 0, 9] }],
    ["Tu arrives trop tard. Le troupeau entier doit être abattu. Tu restes assis longtemps sur une botte.", { $: "-s0.5", bonheur: -9, P: [-1, -2, -2, 10] }]);
  t("agrandissement", "🌾", "Racheter la terre du voisin", "Trente hectares au bout de ton champ, un voisin sans héritier et une opportunité qui ne se représentera pas.", [2, 3], [0.5, "ambition"],
    ["Tu rachètes à bon prix. L'exploitation double de taille, le village te regarde autrement.", { $: "s0.4", repute: 3, bonheur: 5, P: [3, 5, 4, 4], promote: true, flag: { agri_domaine: 7 } }],
    ["Tu loues les terres au lieu de les acheter. Un compromis prudent.", { $: "s0.05", P: [2, 2, 2, 3] }],
    ["Un concurrent plus riche rachète avant toi. Tu regardes ses tracteurs passer sur ton futur champ.", { bonheur: -4, P: [0, -1, -1, 4] }]);
  t("agriculture_bio", "🌿", "Passer en bio", "Trois ans de conversion, des rendements qui baissent, un label à obtenir et un marché qui s'ouvre.", [2, 3], [0.5, "creatif"],
    ["Tu obtiens le label après trois ans. Tes produits se vendent le double, tu deviens une référence locale.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 5, 6, 4] }],
    ["Tu passes en bio sur la moitié de l'exploitation. Le bilan est correct.", { $: "s0.05", P: [3, 2, 3, 4] }],
    ["Tu abandonnes à la deuxième année, les pertes étant trop lourdes.", { $: "-s0.15", bonheur: -5, repute: -1, P: [2, -1, 0, 7] }]);
  t("grand_domaine", "🏡", "Transmettre ton domaine", "Un grand domaine de deux cents hectares, un fils qui hésite, une petite-fille qui veut apprendre.", [3, 3], [0.55, "bonte"],
    ["Tu transmets à ta petite-fille avec confiance. Tu restes assis sur le banc devant la ferme, heureux comme un roi.", { bonheur: 9, repute: 4, P: [2, 5, 5, -2] }], null,
    ["Tu vends à un voisin. Le domaine est préservé, tu pars sans enfant pour reprendre la terre.", { $: "s0.5", bonheur: 2, P: [1, 1, 1, 2] }], { req: "agri_domaine", w: 6 });
}

// ---------- Hôtellerie ----------
{
  const t = M("hotel");
  t("premiere_arrivee", "🛎️", "Accueillir un client épuisé", "Minuit, une famille de cinq personnes, une réservation introuvable et un bébé qui hurle.", [0, 1], [0.5, "charme"],
    ["Tu retrouves la réservation, offres une boisson chaude et une chambre au calme. La famille te remercie avec une lettre.", { $: "s0.03", bonheur: 3, repute: 2, P: [3, 4, 3, 3], flag: { hotel_accueil: 4 } }],
    ["Tu trouves une chambre moins bien placée. La famille se contente de la nuit.", { P: [1, 1, 0, 3] }],
    ["Tu te trompes de numéro de chambre. La famille dort dans une chambre qui n'est pas la sienne.", { bonheur: -3, repute: -2, P: [0, -1, -2, 5] }]);
  t("client_exigeant_hotel", "😤", "Gérer un client capricieux", "Il veut une vue sur la mer depuis un hôtel de montagne, un oreiller spécial et un petit-déjeuner à trois heures du matin.", [0, 3], [0.5, "charme"],
    ["Tu inventes une solution élégante, un salon avec projection de la mer. Il rit et laisse un énorme pourboire.", { $: "s0.05", repute: 3, P: [3, 4, 3, 3] }],
    ["Tu satisfais la moitié de ses demandes. Il râle à moitié.", { P: [1, 1, 0, 4] }],
    ["Tu refuses sèchement. Il écrit une critique cinglante en ligne.", { repute: -3, bonheur: -3, P: [0, -1, -3, 5] }]);
  t("visite_inspecteur", "⭐", "Accueillir un inspecteur d'étoiles", "Un classement attendu depuis trois ans, un inspecteur qui se cache parmi les clients et un hôtel qui doit être parfait.", [1, 3], [0.5, "prudent"],
    ["Tu devines l'inspecteur et soignes chaque détail. L'hôtel reçoit une étoile supplémentaire.", { $: "s0.2", repute: 5, bonheur: 5, P: [4, 5, 6, 4], flag: { hotel_etoile: 7 } }],
    ["L'inspection est bonne, sans éclat. L'hôtel reste à son niveau.", { P: [2, 2, 2, 4] }],
    ["Une chambre est mal nettoyée. L'inspecteur le note, l'étoile s'envole.", { repute: -4, bonheur: -4, P: [0, -2, -3, 7] }]);
  t("incendie_hotel", "🔥", "Gérer une alarme incendie nocturne", "Trois heures du matin, une alarme qui hurle, cent vingt clients en pyjama dans la neige.", [1, 3], [0.5, "courage"],
    ["Tu évacues tout le monde en dix minutes, comptes chaque client et accueilles les pompiers. Faux départ de feu, personne n'est blessé.", { repute: 4, P: [4, 4, 5, 8] }],
    ["L'évacuation est chaotique mais complète. Quelques clients râlent.", { P: [2, 2, 1, 8] }],
    ["Tu oublies d'évacuer un étage. Un client est incommodé par la fumée. L'enquête te vise.", { bonheur: -6, repute: -4, P: [-1, -2, -3, 10] }]);
  t("conflit_equipe_hotel", "🧹", "Gérer un conflit entre réception et ménage", "Les chambres ne sont pas prêtes à l'heure, la réception s'impatiente, le ménage se plaint des consignes.", [1, 3], [0.55, "bonte"],
    ["Tu rapproches les équipes autour d'un planning commun. Les chambres sont prêtes à quinze heures, tout le monde sourit.", { repute: 3, P: [3, 5, 3, 3] }],
    ["Tu tranches. Les deux équipes râlent, puis s'adaptent.", { P: [1, 1, 0, 4] }],
    ["Tu prends parti pour la réception. Deux femmes de chambre démissionnent.", { bonheur: -4, repute: -2, P: [0, -2, -1, 6] }]);
  t("evenement_prive", "💍", "Accueillir un mariage de trois cents invités", "Une salle de bal, un traiteur capricieux, un orage qui menace et une mariée qui change le plan de table.", [1, 3], [0.5, "creatif"],
    ["Tu orchestres tout avec brio. Les mariés pleurent de joie, les invités chantent jusqu'à l'aube.", { $: "s0.25", repute: 5, bonheur: 4, P: [4, 6, 6, 5] }],
    ["Le mariage se passe avec quelques accrocs. Les mariés ne s'en aperçoivent presque pas.", { $: "s0.08", P: [2, 3, 2, 5] }],
    ["Une panne d'électricité plonge la salle dans le noir au moment du gâteau. Les invités rient, la mariée pleure.", { bonheur: -3, repute: -2, P: [1, 0, -1, 7] }]);
  t("star_discrete", "🕶️", "Héberger une célébrité incognito", "Une actrice voudrait la suite du dernier étage, aucune photo, aucun nom, un café noir à cinq heures.", [2, 3], [0.55, "prudent"],
    ["Tu garantis une discrétion absolue. L'actrice repasse chaque année et recommande l'hôtel à tous ses amis.", { $: "s0.3", repute: 5, P: [3, 5, 6, 3], flag: { hotel_vip: 7 } }],
    ["Un serveur tweete sa photo. Elle te le reproche avec calme et part.", { repute: -3, bonheur: -3, P: [0, -1, -2, 6] }],
    ["Tu vends l'information à un magazine. L'actrice ne l'oublie pas, ton nom circule dans le milieu.", { $: "s0.1", honnete: -3, repute: -7, bonheur: -5, P: [-2, -3, -7, 8] }]);
  t("rachat_hotel", "🏨", "Racheter un petit hôtel", "Un hôtel de quarante chambres, une façade fatiguée, un restaurant à l'abandon et un vrai potentiel.", [2, 3], [0.5, "ambition"],
    ["Tu rénoves avec goût et rends à l'hôtel son âme. En deux ans, il devient la table du coin.", { $: "s0.5", repute: 5, bonheur: 6, P: [4, 6, 6, 5], promote: true, flag: { hotel_proprio: 7 } }],
    ["Tu rénoves à moitié. L'hôtel tient mais peine à se remplir.", { $: "s0.05", P: [2, 3, 2, 6] }],
    ["Les travaux découvrent des vices cachés. Le chantier engloutit tes économies.", { $: "-s0.3", bonheur: -7, P: [0, -2, -2, 9] }]);
  t("palace", "🏛️", "Diriger un palace", "Trois cents chambres, mille salariés, une clientèle de têtes couronnées et un chef de réception qui connaît tous les secrets.", [3, 3], [0.5, "charme"],
    ["Tu portes le palace vers une nouvelle gloire. Il est classé parmi les meilleurs du monde, et ton nom suit.", { $: "s1.2", repute: 7, bonheur: 6, P: [4, 6, 8, 4], promote: true }],
    ["Tu tiens le palace avec élégance. L'histoire continue, discrète et fière.", { $: "s0.3", P: [3, 4, 4, 3] }],
    ["Un scandale touche un client de marque. La presse s'abat sur le palace, tu es sommé de t'expliquer.", { $: "-s0.15", repute: -5, bonheur: -5, P: [0, -2, -4, 8] }], { req: "hotel_etoile", w: 6 });
  t("derniere_nuit", "🌙", "Fermer l'hôtel pour la dernière fois", "Un siècle d'histoire, un dernier client dans la suite royale, une porte à fermer à clef.", [3, 3], [0.6, "bonte"],
    ["Tu éteins les lumières une à une. Le dernier client te serre la main et te raconte sa première nuit ici, il y a quarante ans.", { bonheur: 8, repute: 3, P: [2, 5, 5, -2] }], null,
    ["Tu cherches la clef quinze minutes avant de la retrouver dans ta poche. Tu en ris.", { bonheur: 4, P: [1, 2, 2, 0] }], { req: "hotel_accueil", w: 6 });
}

// ---------- Tatouage ----------
{
  const t = M("tatoueur");
  t("premier_trait", "🖋️", "Tatouer ton premier client", "Un ami courageux, un petit dessin sur l'épaule, des mains qui tremblent et une aiguille qui n'a jamais piqué personne.", [0, 1], [0.5, "prudent"],
    ["Ton trait est net, ton ami content. Le patron te regarde rangeant tes outils avec un demi-sourire.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 3], flag: { tat_main: 4 } }],
    ["Ton trait est un peu tremblé mais acceptable. L'ami te rassure à voix haute.", { P: [2, 1, 1, 3] }],
    ["Ton trait dérape sur une courbe. Il faudra retoucher, l'ami sourit avec une grimace.", { bonheur: -3, repute: -1, P: [0, 0, -1, 5] }]);
  t("client_regret", "😢", "Recevoir un client qui regrette", "Un homme veut effacer le prénom d'une ex tatoué sur son bras. Il pleure presque.", [0, 3], [0.55, "bonte"],
    ["Tu proposes un recouvrement élégant, un dessin qui dit tout autre chose. Il repart serein et revient avec des amis.", { bonte: 2, bonheur: 3, repute: 3, P: [4, 5, 4, 2] }],
    ["Tu proposes un laser et un rendez-vous chez un dermatologue. Il part songeur.", { P: [1, 1, 0, 2] }],
    ["Tu te moques gentiment. Il le prend mal et critique ton salon en ligne.", { bonheur: -2, repute: -3, P: [0, -1, -2, 4] }]);
  t("dessin_exigeant", "🎨", "Créer un dessin sur mesure", "Une cliente veut un tatouage qui raconte l'histoire de sa famille, sans cliché et sans texte.", [1, 3], [0.5, "creatif"],
    ["Tu dessines pendant trois jours. Le résultat est un poème, la cliente en pleure. Les photos font le tour du métier.", { $: "s0.1", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { tat_style: 6 } }],
    ["Tu proposes une version simple. La cliente la valide, sans éclat.", { P: [2, 2, 2, 2] }],
    ["Ton dessin déçoit. La cliente refuse, tu rends l'acompte.", { $: "-s0.03", bonheur: -3, repute: -1, P: [0, 0, -1, 4] }]);
  t("hygiene_controle", "🧼", "Passer le contrôle d'hygiène", "Une inspectrice, une autoclave, des gants jetables, des registres à vérifier.", [1, 3], [0.55, "prudent"],
    ["Tout est impeccable. L'inspectrice te le dit avec le sérieux d'un notaire.", { repute: 3, P: [3, 3, 4, 3] }],
    ["Une remarque mineure sur un classement de documents. Tu corriges sur le champ.", { P: [1, 1, 1, 3] }],
    ["Un défaut de stérilisation est relevé. Le salon ferme pour trois jours.", { $: "-s0.1", repute: -5, bonheur: -4, P: [-1, -2, -4, 8] }]);
  t("tatouage_mineur", "🚫", "Refuser un tatouage à un mineur", "Un jeune de quinze ans, une fausse autorisation, un dessin de dragon et une envie qui déborde.", [1, 3], [0.6, "honnete"],
    ["Tu refuses avec bienveillance. Il revient à dix-huit ans, avec sa vraie autorisation et un autre dessin.", { honnete: 3, repute: 2, P: [2, 3, 3, 2] }],
    ["Tu refuses sèchement. Il part furieux, un ami moins scrupuleux s'en charge.", { P: [1, 0, 0, 3] }],
    ["Tu cèdes. Un parent porte plainte, le salon passe devant le juge.", { $: "-s0.3", honnete: -4, repute: -7, bonheur: -6, P: [-2, -4, -7, 10] }]);
  t("convention_tatouage", "🎪", "Participer à une convention", "Trois jours, cent tatoueurs, une salle bruyante et un concours de tatouage en direct.", [1, 3], [0.5, "creatif"],
    ["Tu remportes un prix pour ton dessin. Ton carnet de rendez-vous se remplit pour l'année.", { $: "s0.2", repute: 6, bonheur: 5, P: [5, 5, 7, 3], flag: { tat_style: 7 } }],
    ["Tu rencontres des confrères et tu apprends. Pas de prix, pas de regret.", { P: [3, 4, 2, 2] }],
    ["Ton dessin est comparé à celui d'un autre, tu te sens copié. La polémique dure deux jours.", { bonheur: -3, repute: -1, P: [1, 0, 0, 5] }]);
  t("artiste_mur", "🏠", "Ouvrir ton propre salon", "Un local de vingt mètres carrés, deux fauteuils, une enseigne à faire fabriquer et un loyer sérieux.", [1, 3], [0.5, "ambition"],
    ["Ton salon se remplit en six mois. Les premiers clients reviennent, ils ramènent des amis.", { $: "s0.3", bonheur: 5, repute: 4, P: [4, 5, 5, 3], promote: true, flag: { tat_salon: 7 } }],
    ["Ton salon tient avec des clients fidèles. Tu rends ta liberté un peu chère.", { $: "s0.05", P: [3, 3, 2, 4] }],
    ["Un cambriolage vide ton salon la première semaine. L'assurance rembourse à moitié.", { $: "-s0.2", bonheur: -6, P: [0, -1, -1, 7] }]);
  t("tatouage_celebre", "🌟", "Tatouer un client célèbre", "Un sportif connu, des yeux partout, une demande étrange à garder secrète.", [2, 3], [0.5, "charme"],
    ["Tu tatoues avec calme et discrétion. Il publie la photo, ton salon est submergé d'appels.", { $: "s0.3", repute: 6, bonheur: 4, P: [4, 5, 7, 3] }],
    ["Le tatouage est un succès sans éclat médiatique. Une semaine plus tard, il revient pour un second.", { $: "s0.08", P: [3, 3, 3, 2] }],
    ["Le client te demande de retoucher dix fois sans payer. Tu le dis publiquement, la presse s'en empare.", { repute: -3, bonheur: -3, P: [1, -1, -2, 6] }]);
  t("peau_difficile", "🩹", "Tatouer une cicatrice", "Une femme veut couvrir une cicatrice douloureuse par un tatouage. Elle n'a jamais osé le montrer.", [2, 3], [0.55, "bonte"],
    ["Tu dessines une branche de glycine qui épouse la cicatrice. Elle pleure, rit, te serre dans ses bras.", { bonte: 3, bonheur: 7, repute: 4, P: [5, 5, 5, 2] }],
    ["Tu fais un tatouage correct. Elle te remercie poliment.", { P: [3, 2, 2, 2] }],
    ["La peau cicatricielle réagit mal. Le tatouage est flou, elle est déçue malgré tes efforts.", { bonheur: -4, P: [1, 0, 0, 4] }]);
  t("maitre_dessin", "🖌️", "Devenir maître du dessin sur peau", "Un musée te propose une exposition de tes dessins sur toile, des années d'archives de ton art.", [3, 3], [0.5, "creatif"],
    ["L'exposition est un triomphe. On la dit « le tatouage à l'honneur ». Tu te sens, enfin, artiste.", { $: "s0.8", repute: 8, bonheur: 8, P: [5, 5, 9, 2], promote: true }],
    ["L'exposition attire un public curieux. Elle est discrète, tu restes fier.", { $: "s0.2", repute: 3, P: [3, 3, 4, 2] }],
    ["Une critique cingle ton art, jugé « trop décoratif ». Tu t'en consoles avec un thé.", { repute: -3, bonheur: -3, P: [1, 0, -1, 4] }], { req: "tat_style", w: 6 });
}

// ---------- Coiffure ----------
{
  const t = M("coiffeur");
  t("premiere_coupe", "✂️", "Faire ta première coupe", "Un client sceptique, des ciseaux plus lourds que tu ne croyais et une coiffeuse qui regarde chacun de tes gestes.", [0, 1], [0.5, "prudent"],
    ["Ta coupe est nette. Le client se regarde dans le miroir et sourit. La coiffeuse hoche la tête.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 3], flag: { coif_main: 4 } }],
    ["Ta coupe est correcte, avec un côté trop court. La coiffeuse rectifie discrètement.", { P: [2, 1, 1, 3] }],
    ["Tu coupes trop court sur le côté. Le client se tait. La coiffeuse aussi.", { bonheur: -4, repute: -2, P: [0, 0, -2, 5] }]);
  t("couleur_ratee", "🎨", "Rattraper une couleur ratée", "Une cliente voulait un blond cendré, elle sort avec une nuance proche de la citrouille.", [0, 3], [0.5, "creatif"],
    ["Tu rattrapes avec une patine habile, tu offres le soin. Elle repart avec un blond superbe et un sourire.", { $: "-s0.02", repute: 3, P: [4, 4, 3, 4] }],
    ["Tu rattrapes à moitié. La cliente accepte, un peu déçue.", { P: [2, 1, 1, 4] }],
    ["Tu empires les choses. La cliente pleure et menace de se plaindre.", { $: "-s0.05", bonheur: -5, repute: -3, P: [0, -1, -3, 7] }]);
  t("mariage_coiffure", "👰", "Coiffer une mariée", "Samedi, neuf heures, une mariée qui panique, vingt invités qui défilent et un rendez-vous qui ne peut pas déborder.", [1, 3], [0.5, "charme"],
    ["Tu rassures la mariée tout en réalisant un chignon digne d'un magazine. Elle te fait la bise avec ses larmes.", { $: "s0.1", repute: 4, bonheur: 4, P: [4, 5, 5, 4], flag: { coif_mariee: 6 } }],
    ["Tu coiffes avec rigueur, sans fantaisie. La mariée est contente, rien de plus.", { P: [2, 2, 2, 4] }],
    ["Le chignon se défait pendant la cérémonie. La mariée t'appelle, hystérique, depuis l'église.", { bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("client_confident", "🗣️", "Écouter un client qui se confie", "Un client de soixante ans te raconte son divorce en cinquante minutes, ciseaux en l'air.", [0, 3], [0.55, "bonte"],
    ["Tu écoutes, tu hoches la tête, tu coupes sans accroc. Il repart plus léger et revient chaque mois.", { bonte: 2, bonheur: 3, repute: 2, P: [3, 5, 3, 1] }],
    ["Tu écoutes à moitié en coupant. Il continue à parler, l'ambiance est correcte.", { P: [1, 2, 1, 2] }],
    ["Tu laisses échapper un jugement. Le client se vexe, ne revient plus.", { bonheur: -3, repute: -2, P: [0, -1, -1, 3] }]);
  t("concours_coiffure", "🏆", "Participer à un concours de coiffure", "Dix candidats, un modèle, deux heures pour créer un chef-d'œuvre sous les caméras.", [1, 3], [0.5, "creatif"],
    ["Ta création est saluée par le jury. Tu remportes le titre et un contrat avec une marque de produits.", { $: "s0.3", repute: 6, bonheur: 6, P: [5, 5, 7, 4], flag: { coif_prix: 7 } }],
    ["Tu termines dans les cinq premiers. Tu retiens la leçon et retournes à ton salon.", { $: "s0.05", repute: 2, P: [3, 3, 3, 3] }],
    ["Ton modèle craque, la coupe tourne mal. Tu quittes la scène en silence.", { bonheur: -4, P: [0, 0, -1, 5] }]);
  t("salon_gerance", "💈", "Prendre la gérance d'un salon", "Cinq coiffeuses, un loyer à payer et un stock de produits à gérer. Tu passes du peigne aux tableurs.", [2, 3], [0.5, "ambition"],
    ["Tu redresses les comptes, fidélises la clientèle et instaures des soirées détente. Le salon devient la référence du quartier.", { $: "s0.3", repute: 4, bonheur: 5, P: [3, 6, 5, 4], promote: true, flag: { coif_salon: 7 } }],
    ["Tu tiens le salon sans révolution. Les clientes restent, les comptes aussi.", { $: "s0.08", P: [2, 3, 2, 4] }],
    ["Une employée vole dans la caisse. Tu découvres le manque sur deux mois, la confiance est rompue.", { $: "-s0.1", bonheur: -5, P: [0, -2, -1, 7] }]);
  t("chimique_allergie", "⚠️", "Gérer une réaction allergique", "Une cliente rougit, tousse, gonfle après une coloration. Les secours sont à dix minutes.", [1, 3], [0.55, "courage"],
    ["Tu rinces sur-le-champ, appelles le Samu, restes à ses côtés. Elle est sauvée, tu as agi vite.", { repute: 3, bonte: 2, P: [3, 3, 3, 8] }],
    ["Tu réagis avec un peu de retard. La cliente s'en sort avec une nuit à l'hôpital.", { $: "-s0.05", bonheur: -3, P: [1, 0, 0, 8] }],
    ["Tu n'avais pas fait de test préalable. La cliente porte plainte, l'assurance te coûte cher.", { $: "-s0.2", bonheur: -6, repute: -5, P: [-1, -2, -4, 9] }]);
  t("tendance_virale", "📱", "Lancer une tendance", "Une coupe osée que tu testes sur ton modèle, un cliché sur les réseaux, mille partages en une soirée.", [2, 3], [0.5, "creatif"],
    ["La coupe devient virale. Les jeunes la réclament dans ton salon, trois magazines t'appellent.", { $: "s0.3", repute: 6, bonheur: 5, P: [4, 6, 7, 3] }],
    ["La coupe attire quelques curieux. Elle fait un peu de bruit, rien de plus.", { P: [2, 3, 2, 2] }],
    ["Un confrère t'accuse de copie. Les commentaires s'enflamment, tu éteins le téléphone.", { bonheur: -3, repute: -3, P: [0, -1, -3, 5] }]);
  t("coiffeur_stars", "🌟", "Coiffer une star", "Une actrice avant un festival, une loge étroite, deux assistants, un photographe qui attend sur le seuil.", [3, 3], [0.5, "charme"],
    ["Tu la coiffes d'un geste, elle t'embrasse devant tout le monde. Le coiffeur des stars, murmure la presse.", { $: "s0.8", repute: 7, bonheur: 6, P: [4, 6, 8, 4], promote: true, pub: "📣 $nom coiffe une star sur un tapis rouge." }],
    ["Tu la coiffes avec élégance. Un photographe te remercie, son agent aussi.", { $: "s0.2", repute: 3, P: [3, 4, 4, 3] }],
    ["Le chignon se défait avant le tapis rouge. L'actrice en rit, ses agents moins.", { repute: -4, bonheur: -4, P: [0, -1, -3, 7] }], { req: "coif_prix", w: 6 });
  t("transmission_salon", "👩‍🎓", "Transmettre ton salon", "Tu arrives à la fin d'une carrière de quarante ans, avec une jeune coiffeuse qui rêve de reprendre.", [3, 3], [0.55, "bonte"],
    ["Tu lui cèdes le salon pour un prix doux. Elle te laisse la chaise du fond, tu viens y boire un café chaque matin.", { $: "s0.1", bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu vends à un groupe. Le salon change de nom, tu gardes la caisse et un goût de cendre.", { $: "s0.5", bonheur: -2, P: [1, 1, 1, 2] }], { req: "coif_salon", w: 6 });
}

// ---------- Pâtisserie ----------
{
  const t = M("patisserie");
  t("premiere_pate", "🥐", "Réussir ta première pâte feuilletée", "Cent cinquante tours, un beurre capricieux, une température de laboratoire à garder et un chef qui goûte sans parler.", [0, 1], [0.5, "prudent"],
    ["Ton feuilletage monte, doré, aérien. Le chef goûte, ferme les yeux, ne dit rien. C'est le plus beau des compliments.", { $: "s0.03", repute: 2, bonheur: 4, P: [4, 3, 3, 3], flag: { pat_main: 4 } }],
    ["Ton feuilletage monte moyennement. Le chef te fait recommencer, sans ménagement.", { P: [2, 1, 1, 3] }],
    ["Le beurre fond, la pâte s'affaisse. Tu jettes tout, tu recommences à l'aube.", { bonheur: -3, P: [0, 0, -1, 5] }]);
  t("gateau_mariage", "🎂", "Réaliser une pièce montée", "Cent trente choux, un caramel qui cuit à cent soixante degrés, un mariage dans quatre heures.", [1, 3], [0.5, "creatif"],
    ["Ta pièce montée est une tour parfaite. Les invités la photographient avant de la manger, la mariée t'embrasse.", { $: "s0.1", repute: 4, bonheur: 4, P: [5, 4, 5, 4], flag: { pat_art: 6 } }],
    ["Ta pièce montée penche un peu. Le caramel tient, tu arranges avec des fleurs.", { P: [2, 2, 2, 5] }],
    ["Le caramel se fige, la tour s'effondre dans le camion. Tu refais quatre-vingts choux à la hâte.", { $: "-s0.03", bonheur: -4, P: [0, 0, -1, 8] }]);
  t("allergie_cliente", "⚠️", "Gérer une allergie", "Une cliente demande un gâteau sans arachide, tu hésites sur un ingrédient mal étiqueté chez ton fournisseur.", [1, 3], [0.55, "honnete"],
    ["Tu appelles le fournisseur, vérifies, informes la cliente. Elle remercie ta rigueur, le gâteau est sans danger.", { honnete: 3, repute: 3, P: [3, 3, 4, 4] }],
    ["Tu fais un gâteau sans le produit douteux, par prudence. La cliente ne sait rien, tout va bien.", { P: [2, 2, 2, 3] }],
    ["Tu oublies de vérifier. La cliente fait une réaction, l'ambulance est appelée, ta boutique ferme trois jours.", { $: "-s0.2", repute: -6, bonheur: -7, P: [-2, -3, -5, 10] }]);
  t("concours_meilleur_ouvrier", "🏆", "Préparer un concours de Meilleur Ouvrier", "Un an d'entraînement, cinq pièces à présenter, un jury sévère et des nuits blanches à répétition.", [1, 3], [0.45, "creatif"],
    ["Tu décroches le titre. Un col bleu blanc rouge brodé, une carrière qui bascule.", { $: "s0.4", repute: 8, bonheur: 8, P: [6, 5, 9, 3], flag: { pat_titre: 8 }, pub: "📣 $nom est sacré Meilleur Ouvrier de France." }],
    ["Tu termines à quelques points du podium. Tu retentes dans quatre ans.", { bonheur: -3, P: [4, 2, 2, 4] }],
    ["Une pièce tombe lors de la présentation. Le jury note sans un mot, tu quittes la salle muet.", { bonheur: -6, repute: -1, P: [2, 0, 0, 6] }]);
  t("macaron_secret", "🍬", "Créer un macaron signature", "Un soir de calme, un parfum improbable, une garniture qui n'existe nulle part ailleurs.", [1, 3], [0.5, "creatif"],
    ["Le macaron devient le plus vendu de la boutique. Les touristes en rapportent des boîtes à l'étranger.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { pat_art: 7 } }],
    ["Le macaron plaît à quelques habitués. Il reste à la carte une saison.", { P: [3, 2, 2, 2] }],
    ["Le macaron divise, deux blogueurs le détestent. Il disparaît de la carte.", { bonheur: -3, repute: -2, P: [1, 0, -1, 4] }]);
  t("fete_rush", "🎄", "Tenir le rush de Noël", "Mille bûches à livrer en trois jours, une équipe épuisée, des fours qui chauffent jour et nuit.", [1, 3], [0.5, "courage"],
    ["Tu organises l'équipe en trois-huit, livres tout à l'heure et offres une prime à chacun. Noël est sauvé, la boutique aussi.", { $: "s0.2", repute: 4, bonheur: 4, P: [4, 6, 5, 8] }],
    ["Tu livres avec deux jours de retard sur la moitié. Les clients grognent poliment.", { sante: -2, P: [2, 2, 2, 8] }],
    ["Un four tombe en panne le 24 au matin. Cent clients reçoivent un bon d'avoir à la place de leur bûche.", { $: "-s0.15", repute: -4, bonheur: -5, P: [0, -1, -3, 10] }]);
  t("boutique_ouverture", "🏪", "Ouvrir ta pâtisserie", "Une vitrine sur rue, un laboratoire sous les escaliers, deux apprentis et une carte de douze gâteaux.", [2, 3], [0.5, "ambition"],
    ["Ta boutique est pleine dès le deuxième mois. Les habitués te réservent leur dimanche.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { pat_boutique: 7 } }],
    ["Ta boutique tient avec ses habitués. Tu te lèves à trois heures, tu te couches à vingt.", { $: "s0.05", sante: -2, P: [3, 3, 2, 6] }],
    ["Les ventes du premier mois couvrent à peine les matières premières. Tu dois réduire ton équipe.", { $: "-s0.2", bonheur: -5, P: [1, -2, -1, 8] }]);
  t("collaboration_chef", "🤝", "Collaborer avec un grand chef", "Un chef étoilé te demande un dessert pour son menu dégustation. Il est exigeant et visionnaire.", [2, 3], [0.5, "intel"],
    ["Ton dessert devient la signature du restaurant. Tu es cité dans le guide, ton nom est sur la carte.", { $: "s0.3", repute: 6, bonheur: 5, P: [5, 5, 7, 3] }],
    ["Tu proposes une première version, il en demande dix. Le dernier est le bon, tu es épuisé.", { $: "s0.08", P: [3, 3, 3, 5] }],
    ["Le chef refuse tous tes essais. Tu perds l'occasion et ta patience.", { bonheur: -3, P: [1, -1, -1, 5] }], { req: "pat_art", w: 6 });
  t("livre_recettes", "📖", "Publier un livre de recettes", "Un éditeur te propose un livre de desserts classiques revisités. Cinquante recettes, trois mois de tests.", [2, 3], [0.5, "creatif"],
    ["Le livre devient une référence. Il se vend dans tout le pays, les apprentis en offrent à leurs mères.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 5, 6, 2] }],
    ["Le livre se vend poliment. Quelques pâtissiers le feuillettent en fronçant les sourcils.", { $: "s0.05", P: [2, 3, 2, 2] }],
    ["Une recette contient une erreur de dosage. Les lecteurs te l'écrivent en nombre.", { repute: -3, bonheur: -3, P: [0, -1, -2, 4] }]);
  t("maitre_patissier", "👑", "Être sacré maître pâtissier", "Un titre prestigieux, une école qui porte ton nom, des élèves venus de dix pays.", [3, 3], [0.5, "creatif"],
    ["Tu ouvres une école et transmets ton art. Ton nom est cité dans les cuisines du monde entier.", { $: "s1", repute: 8, bonheur: 8, P: [5, 6, 9, 3], promote: true }],
    ["Tu continues à pétrir et à enseigner un peu. La gloire est discrète, le plaisir est entier.", { $: "s0.3", bonheur: 5, P: [3, 4, 5, 2] }],
    ["Une rivalité avec un autre grand pâtissier dégénère. La presse s'en repaît.", { repute: -4, bonheur: -4, P: [1, -1, -2, 6] }], { req: "pat_titre", w: 6 });
}

// ---------- Jeux et casinos ----------
{
  const t = M("casino");
  t("premiere_donne", "🃏", "Distribuer ta première donne", "Une table de blackjack, six joueurs, un chef de salle qui compte tes gestes et un sabot qui te paraît énorme.", [0, 1], [0.5, "prudent"],
    ["Tes gestes sont fluides, tes annonces claires. Le chef de salle n'a rien à redire, il hoche la tête.", { $: "s0.03", repute: 2, P: [4, 3, 3, 3], flag: { cas_main: 4 } }],
    ["Tu te trompes sur un paiement mais rectifies vite. Un joueur plaisante, le chef note.", { P: [2, 1, 1, 4] }],
    ["Tu distribues une carte de trop. La partie est annulée, le chef de salle te rappelle les règles.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("joueur_chanceux", "🍀", "Voir un joueur enchaîner les gains", "Un homme gagne depuis deux heures. Les mains des superviseurs se crispent, ton cœur aussi.", [0, 3], [0.5, "intel"],
    ["Tu gardes ton calme et suis la procédure. Le joueur est simplement chanceux, il part avec ses gains et un sourire.", { repute: 2, P: [3, 3, 3, 5] }],
    ["Tu appelles le superviseur trop tôt. Il vérifie les caméras, rien à signaler, le joueur est vexé.", { P: [1, 0, 0, 5] }],
    ["Tu rates un signe de triche. Le casino perd quarante mille euros avant que quelqu'un s'en aperçoive.", { $: "-s0.05", bonheur: -4, repute: -3, P: [-1, -1, -3, 8] }]);
  t("joueur_ruine", "💔", "Refuser de servir un joueur ruiné", "Un habitué dont les mains tremblent, une dernière mise, un regard que tu connais trop bien.", [1, 3], [0.55, "bonte"],
    ["Tu le prends à part et lui proposes l'auto-exclusion. Il pleure, accepte, te remercie des mois plus tard.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 4, 4, 4], flag: { cas_humain: 6 } }],
    ["Tu le laisses jouer, tu ne dis rien. Il perd, part, tu n'oses plus le regarder.", { bonheur: -4, P: [0, -1, 0, 5] }],
    ["Tu l'encourages à jouer un dernier coup. Il perd tout. Tu l'apprends dans un journal.", { honnete: -3, bonheur: -7, repute: -4, P: [-2, -2, -4, 8] }]);
  t("fraude_collegue_cas", "🕵️", "Repérer une fraude interne", "Un collègue paie des gains de manière trop généreuse à un ami. Les caméras le montrent en train de sourire.", [1, 3], [0.55, "honnete"],
    ["Tu signales ce que tu as vu à la sécurité. Il est licencié, tu en tires un avertissement du directeur sur la prudence.", { honnete: 3, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu lui parles directement. Il arrête, vous ne vous parlez plus.", { bonheur: -2, P: [1, 0, 0, 5] }],
    ["Tu fermes les yeux. Un contrôle découvre tout, ton nom figure dans le rapport.", { honnete: -3, repute: -5, bonheur: -5, P: [-2, -2, -4, 8] }]);
  t("nuit_tournoi", "♠️", "Organiser un tournoi", "Trois cents joueurs, une salle surchauffée, des tapis verts et une coupe à remettre à la fin.", [1, 3], [0.5, "charme"],
    ["Le tournoi est un succès, la salle est pleine, les joueurs repartent ravis. Le directeur te félicite.", { $: "s0.2", repute: 4, P: [4, 5, 5, 4] }],
    ["Le tournoi se passe sans accroc majeur. Quelques ajustements à prévoir pour l'an prochain.", { $: "s0.05", P: [2, 3, 2, 4] }],
    ["Deux joueurs en viennent aux mains dans la salle. La police intervient et la presse locale s'en mêle.", { repute: -4, bonheur: -4, P: [0, -2, -3, 8] }]);
  t("vip_exigeant", "💎", "Satisfaire un client VIP", "Un homme d'affaires qui joue trente mille euros par main, qui exige une table privée et un cigare cubain.", [2, 3], [0.5, "charme"],
    ["Tu orchestres la soirée à la perfection. Il revient avec ses amis et le casino gagne gros.", { $: "s0.3", repute: 4, P: [4, 5, 5, 4], flag: { cas_vip: 6 } }],
    ["Tu satisfais ses demandes avec rigueur. Il repart poli, sans éclat.", { $: "s0.1", P: [2, 3, 2, 4] }],
    ["Tu oublies son cigare préféré. Il le dit au directeur, devant témoins.", { bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("controle_blanchiment", "🧾", "Refuser un jeu douteux", "Un client veut changer cinq cent mille euros en jetons, jouer dix minutes et tout encaisser.", [2, 3], [0.55, "honnete"],
    ["Tu signales l'opération à la cellule de contrôle. Une enquête s'ouvre, ton casino est félicité pour sa vigilance.", { honnete: 4, repute: 5, P: [4, 4, 6, 6] }],
    ["Tu ralentis l'opération sans signaler. Le client part, mécontent.", { P: [1, 0, 0, 6] }],
    ["Tu fermes les yeux. Plus tard, un régulateur retrouve ton nom dans un dossier.", { $: "-s0.3", honnete: -4, repute: -8, bonheur: -6, P: [-3, -3, -8, 10] }]);
  t("licence_perdue", "📜", "Défendre la licence du casino", "Un régulateur menace de retirer la licence après une série d'incidents. Tu dois plaider devant une commission.", [2, 3], [0.5, "charme"],
    ["Tu plaides avec calme et chiffres à l'appui. La commission accorde un sursis et salue l'effort.", { $: "s0.2", repute: 4, P: [4, 5, 6, 8] }],
    ["Tu limites la casse, la licence est renouvelée avec des restrictions.", { P: [2, 2, 2, 8] }],
    ["La commission te voit comme un menteur. La licence est suspendue, le casino ferme un mois.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -3, -5, 10] }]);
  t("directeur_casino", "🎰", "Prendre la direction du casino", "Quatre cents employés, trois salles, un restaurant étoilé et un chiffre d'affaires qu'on suit comme un pouls.", [3, 3], [0.5, "ambition"],
    ["Tu rafraîchis l'offre, formes tes équipes et obtiens trois étoiles à l'hôtel voisin. Le casino rayonne.", { $: "s1.2", repute: 6, bonheur: 5, P: [4, 6, 7, 4], promote: true }],
    ["Tu diriges avec prudence. Le casino tourne, l'ambiance aussi.", { $: "s0.3", P: [3, 4, 3, 3] }],
    ["Un scandale de jeu truqué éclate dans une salle. Tu portes la responsabilité devant le conseil.", { $: "-s0.3", honnete: -2, repute: -7, bonheur: -6, P: [-1, -3, -6, 10] }], { req: "cas_vip", w: 6 });
  t("derniere_carte", "🂡", "Distribuer ta dernière carte", "Trente ans derrière la table, une dernière donne que tes collègues ont préparée, un tapis rouge au sol.", [3, 3], [0.6, "bonte"],
    ["Tu distribues la dernière donne. Tous les habitués sont là, applaudissent, tu pleures un peu.", { bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu perds un peu le fil mais personne ne s'en soucie. Un habitué te serre la main sans mot dire.", { bonheur: 4, P: [1, 3, 2, 0] }], { req: "cas_humain", w: 6 });
}

// ---------- Vie nocturne ----------
{
  const t = M("nuit");
  t("premiere_nuit_bar", "🍸", "Tenir ton premier service de nuit", "Vendredi, minuit, quarante clients, trois commandes en même temps et une musique à faire trembler les verres.", [0, 1], [0.5, "charme"],
    ["Tu enchaînes les cocktails avec le sourire. Le patron te laisse la caisse à deux heures, signe de confiance.", { $: "s0.05", repute: 2, P: [3, 4, 3, 4], flag: { nuit_confiance: 4 } }],
    ["Tu tiens le service avec deux erreurs de commande. Un client rigole, un autre non.", { P: [1, 1, 0, 5] }],
    ["Tu renverses un plateau sur un client. Le patron te suspend la nuit suivante.", { bonheur: -3, repute: -2, $: "-s0.02", P: [0, 0, -2, 6] }]);
  t("client_ivre", "🥴", "Gérer un client ivre", "Il titube, il chante, il veut un dernier verre. Ses amis te regardent, partagés.", [0, 3], [0.55, "courage"],
    ["Tu refuses avec calme et lui offres un verre d'eau. Il remercie, ses amis le raccompagnent, la soirée continue.", { repute: 3, P: [3, 4, 3, 4] }],
    ["Tu le laisses finir son verre. Il part en titubant, l'angoisse te reste.", { honnete: -1, P: [1, 0, 0, 5] }],
    ["Il s'énerve et casse un verre. L'incident dégénère en bagarre, la police est appelée.", { bonheur: -4, repute: -3, P: [0, -2, -2, 8] }]);
  t("bagarre_porte", "🥊", "Gérer une bagarre à la porte", "Trois hommes se disputent un taxi, l'un d'eux brandit une bouteille. Tu es de garde.", [1, 3], [0.5, "courage"],
    ["Tu interviens avec calme, désamorces sans coup. Les hommes repartent, tu gagnes le respect de la rue.", { repute: 4, P: [3, 5, 5, 7], flag: { nuit_respect: 6 } }],
    ["Tu appelles la police et attends. Elle arrive trop tard, le mal est fait, personne n'est grièvement blessé.", { P: [1, 1, 1, 7] }],
    ["Tu reçois un coup de bouteille. Cinq points de suture, trois jours d'arrêt, une rancune solide.", { sante: -4, bonheur: -3, P: [0, 0, 0, 9] }]);
  t("controle_licence", "📋", "Passer un contrôle de licence", "La police des débits de boissons, un carnet de contrôle, un rideau à baisser à une heure et un voisin qui a porté plainte.", [1, 3], [0.55, "prudent"],
    ["Tout est en règle, le contrôle est cordial. Tu offres un café aux policiers.", { repute: 2, P: [2, 3, 3, 3] }],
    ["Une remarque sur l'affichage. Tu rectifies dès le lendemain.", { P: [1, 1, 0, 4] }],
    ["Une infraction grave est constatée. Le bar ferme quinze jours, ton patron te regarde froid.", { $: "-s0.15", bonheur: -4, repute: -4, P: [-1, -2, -3, 8] }]);
  t("fete_privee", "🎉", "Organiser une soirée privée", "Un anniversaire de cent personnes, un DJ, un budget qui grimpe et un invité d'honneur capricieux.", [1, 3], [0.5, "creatif"],
    ["La soirée est inoubliable. Le bar fait un chiffre record, les invités reviennent la semaine suivante.", { $: "s0.2", repute: 5, bonheur: 5, P: [4, 6, 6, 5], flag: { nuit_roi: 6 } }],
    ["La soirée est correcte. Les invités s'amusent, sans plus.", { $: "s0.05", P: [2, 3, 2, 4] }],
    ["Une dispute éclate entre invités, la fête s'arrête à une heure. Le client demande un rabais.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -1, -2, 7] }]);
  t("nuit_drogue", "🚫", "Refuser un trafic dans le bar", "Un client te propose une commission pour laisser un petit trafic se faire dans les toilettes.", [1, 3], [0.6, "honnete"],
    ["Tu refuses et préviens la police discrètement. Le trafic cesse, le bar reste propre, tu es respecté.", { honnete: 3, repute: 4, P: [3, 3, 5, 6] }],
    ["Tu refuses sèchement. Le trafiquant va ailleurs, tu surveilles tes arrières.", { honnete: 2, P: [2, 1, 1, 6] }],
    ["Tu acceptes. Une descente de police découvre le trafic, ton bar ferme définitivement.", { $: "-s0.4", honnete: -5, repute: -9, bonheur: -8, P: [-3, -4, -9, 10], prison: 1 }], { w: 3 });
  t("gerance_bar", "🍻", "Prendre la gérance d'un bar", "Un bar de quartier, quatre salariés, un loyer, un stock de bière et des habitués qui t'attendent à dix-huit heures.", [2, 3], [0.5, "ambition"],
    ["Tu rafraîchis la carte, installes des soirées à thème. Le bar redevient le point de rendez-vous du quartier.", { $: "s0.3", repute: 4, bonheur: 5, P: [4, 6, 5, 5], promote: true, flag: { nuit_roi: 7 } }],
    ["Tu tiens le bar avec les habitués. Les nuits sont longues, les soirs tranquilles.", { $: "s0.05", sante: -2, P: [2, 3, 2, 5] }],
    ["Un voisin porte plainte pour le bruit. L'amende et les horaires réduits plombent ta marge.", { $: "-s0.15", bonheur: -4, P: [0, -1, -1, 7] }]);
  t("club_ouverture", "🪩", "Ouvrir un club", "Un sous-sol de huit cents mètres carrés, une sono hors de prix, un DJ de renom pour l'ouverture et un banquier sceptique.", [2, 3], [0.45, "creatif"],
    ["L'ouverture est un triomphe. La file d'attente descend la rue, le club est cité dans tous les magazines de la ville.", { $: "s0.8", repute: 7, bonheur: 6, P: [4, 6, 8, 6], flag: { nuit_club: 8 } }],
    ["L'ouverture est correcte. Le club trouve son public en deux mois.", { $: "s0.1", repute: 2, P: [3, 4, 3, 6] }],
    ["Une fuite d'eau inonde la piste le soir de l'ouverture. Tout est annulé, les créanciers appellent.", { $: "-s0.3", bonheur: -7, repute: -3, P: [0, -2, -1, 10] }]);
  t("roi_nuit", "👑", "Régner sur la nuit parisienne", "Cinq clubs, trois restaurants, une équipe de trois cents personnes et une rumeur dit que rien ne se passe sans toi.", [3, 3], [0.5, "charme"],
    ["Ton empire est un modèle. Tu sponsorises un festival, tu inspires un documentaire, tu règnes avec bonhomie.", { $: "s1.5", repute: 8, bonheur: 6, P: [4, 6, 9, 4], promote: true, pub: "📣 $nom règne sur la nuit parisienne." }],
    ["Tu consolides tes établissements. Rien de nouveau, tout fonctionne.", { $: "s0.4", P: [3, 4, 4, 3] }],
    ["Une descente de police touche deux de tes clubs. L'un ferme, la presse en fait ses choux gras.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -3, -5, 10] }], { req: "nuit_club", w: 6 });
  t("derniere_ronde", "🌅", "Fermer le bar pour la dernière fois", "Trente ans de nuits blanches. À l'aube, il ne reste que toi, un habitué et la première lumière dans les vitres.", [3, 3], [0.6, "bonte"],
    ["Tu sers un dernier verre à l'habitué. Vous trinquez en silence, puis il te serre la main longuement. Tu rentres à pied, léger.", { bonheur: 9, repute: 3, P: [2, 5, 4, -3] }], null,
    ["Tu oublies d'éteindre l'enseigne. Elle brille tout le reste de la semaine, comme un adieu.", { bonheur: 4, P: [1, 3, 2, 0] }], { req: "nuit_respect", w: 6 });
}

// ---------- Pompiers ----------
{
  const t = M("pompier");
  t("premiere_sortie", "🚒", "Partir pour ta première intervention", "La sirène à trois heures du matin, un camion qui dévale la rue, un feu de poubelle et ton cœur qui tape trop fort.", [0, 1], [0.5, "courage"],
    ["Tu éteins le feu avec ton équipe, sans accroc. Le sergent te tape sur l'épaule, tu respires enfin.", { $: "s0.03", repute: 2, P: [4, 3, 3, 5], flag: { pomp_equipe: 4 } }],
    ["Tu portes le tuyau, rien de plus. Le feu est éteint par les autres, tu apprends en regardant.", { P: [2, 2, 1, 5] }],
    ["Tu te brûles la main avec une braise. Un pansement, trois jours d'arrêt, un bon souvenir amer.", { sante: -2, P: [1, 0, 0, 5] }]);
  t("incendie_appartement", "🔥", "Entrer dans un appartement en feu", "Un troisième étage, une fumée noire, une voisine qui crie qu'un enfant est resté dedans.", [1, 3], [0.5, "courage"],
    ["Tu entres, trouves l'enfant caché sous un lit, le portes jusqu'à la rue. La mère s'effondre dans tes bras.", { sante: -2, bonte: 3, bonheur: 7, repute: 6, P: [5, 5, 8, 9], flag: { pomp_heros: 8 } }],
    ["Tu entres, trouves l'enfant, mais il est inconscient. Il revient à lui à l'hôpital.", { sante: -3, bonheur: 2, repute: 3, P: [4, 3, 4, 9] }],
    ["Tu arrives trop tard. L'enfant ne survit pas. Tu rentres chez toi sans dire un mot pendant deux jours.", { sante: -2, bonheur: -10, P: [1, 0, 0, 10], flag: { pomp_deuil: 9 } }]);
  t("accident_route", "🚑", "Désincarcérer une victime", "Une voiture pliée contre un platane, une conductrice coincée, des pinces hydrauliques et dix minutes devant toi.", [1, 3], [0.5, "prudent"],
    ["Tu coordonnes la désincarcération avec méthode. La conductrice sort vivante, le Samu la prend en charge.", { repute: 4, P: [5, 4, 5, 8] }],
    ["Tu dégages la conductrice avec du retard. Elle est gravement blessée mais survit.", { P: [3, 2, 2, 8] }],
    ["La structure cède lors de la découpe. La conductrice est blessée davantage, l'enquête te vise.", { bonheur: -6, repute: -3, P: [-1, -2, -2, 10] }]);
  t("canicule_foret", "🌲", "Combattre un feu de forêt", "Quarante degrés, un mistral qui souffle, un front de flammes à six kilomètres de maisons.", [1, 3], [0.5, "courage"],
    ["Tu tiens ton poste, aides à sauver un hameau et sors couvert de suie. Le maire te remercie en public.", { sante: -2, repute: 5, bonheur: 4, P: [5, 5, 6, 9] }],
    ["Tu tiens bon mais le feu avance. Trois maisons sont perdues, le hameau est évacué à temps.", { sante: -3, P: [3, 3, 3, 9] }],
    ["Un revirement de vent te pique. Une brûlure sévère te vaut un mois d'hôpital.", { sante: -7, bonheur: -4, P: [1, 0, 0, 10] }]);
  t("formation_sergent", "🎓", "Préparer l'examen de sergent", "Trois mois d'études, un oral devant un officier, un stage de commandement et des collègues qui te taquinent.", [1, 3], [0.5, "intel"],
    ["Tu réussis avec brio. Tu reçois ton premier galon devant ta famille, ton chef sourit.", { $: "s0.2", repute: 3, bonheur: 5, P: [5, 4, 4, 3], promote: true }],
    ["Tu échoues de peu. Tu repasses dans six mois avec une préparation plus calme.", { bonheur: -3, P: [3, 0, 0, 3] }],
    ["Tu oublies une procédure à l'oral. L'examinateur la rappelle d'une voix sèche.", { bonheur: -4, P: [1, -1, -1, 4] }], { req: "pomp_equipe", w: 7 });
  t("accident_collegue", "💔", "Perdre un collègue", "Un pompier de ta caserne est mort pendant une intervention. La caserne se tait, les larmes aussi.", [1, 3], [0.55, "bonte"],
    ["Tu prends la parole lors de l'hommage, sobre, juste. La caserne se soude autour de sa mémoire.", { bonte: 3, bonheur: -3, repute: 3, P: [2, 5, 4, 8] }],
    ["Tu te tais et portes le cercueil. Tu te retrouves seul dans les vestiaires, longtemps.", { bonheur: -6, P: [0, 1, 1, 9] }],
    ["Tu t'effondres devant l'équipe. Tes collègues te soutiennent, tu prends un mois de congé.", { bonheur: -5, sante: -2, P: [0, 3, 1, 8] }]);
  t("fete_pompier", "🥳", "Tenir le bal des pompiers", "Le 14 juillet, la caserne ouverte, la musique, les enfants sur le camion et un tonneau de bière à servir.", [0, 3], [0.55, "sociable"],
    ["Tu animes la soirée avec bonne humeur. Le village danse jusqu'à l'aube et la caserne récolte des fonds record.", { $: "s0.03", bonheur: 5, repute: 4, P: [2, 6, 5, 1] }],
    ["Tu tiens ton poste au stand de boissons. Un bon moment sans éclat.", { bonheur: 2, P: [1, 3, 2, 1] }],
    ["Tu bois un peu trop et casses une lance de démonstration. Le capitaine te regarde sans un mot.", { bonheur: -2, repute: -2, P: [0, -1, -1, 3] }]);
  t("sauvetage_riviere", "🌊", "Secourir une famille en crue", "Une rivière qui monte, une famille sur le toit de sa voiture, un canot et dix minutes avant que tout parte.", [2, 3], [0.5, "courage"],
    ["Tu évacues la famille, un par un, au bord de l'épuisement. Les enfants te serrent la main, tu pleures en silence.", { sante: -2, bonte: 3, bonheur: 7, repute: 6, P: [5, 5, 8, 9], flag: { pomp_heros: 9 } }],
    ["Tu sauves les enfants et un adulte. L'autre est récupéré plus loin, vivant.", { sante: -2, bonheur: 3, repute: 3, P: [4, 3, 4, 9] }],
    ["Le canot chavire. Tu t'en sors, un adulte est emporté, l'enquête relève un défaut de matériel.", { sante: -4, bonheur: -8, P: [1, -1, 0, 10] }]);
  t("capitaine_caserne", "🎖️", "Prendre le commandement d'une caserne", "Soixante pompiers, quatre camions, un budget serré et un maire qui téléphone souvent.", [2, 3], [0.5, "ambition"],
    ["Tu modernises la caserne, formes tes équipes et réduis les délais d'intervention. La caserne devient un modèle.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 6, 6, 5], promote: true }],
    ["Tu diriges avec calme. Les fidèles te respectent, la routine est préservée.", { $: "s0.1", P: [3, 4, 3, 4] }],
    ["Un accident d'entraînement blesse trois pompiers. Une enquête te questionne.", { bonheur: -5, repute: -3, P: [0, -2, -2, 8] }], { req: "pomp_heros", w: 6 });
  t("derniere_alarme", "🔔", "Entendre ta dernière alarme", "Trente-cinq ans de sirènes. Une dernière sortie, une retraite en poche, des collègues alignés devant le camion.", [3, 3], [0.65, "bonte"],
    ["Tu pars en tête de l'équipe, un dernier tour de ville, les habitants à leurs fenêtres. Tu pleures sous ton casque.", { bonheur: 9, repute: 4, P: [2, 5, 5, -3] }], null,
    ["Tu rends ton casque. L'équipe te l'offre en souvenir, gravé de ton nom.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "pomp_equipe", w: 6 });
}

// ---------- Armée ----------
{
  const t = M("militaire");
  t("classes_premieres", "🪖", "Passer tes premières classes", "Quatre heures du matin, un sergent qui hurle, des rangers neuves et un sac qui pèse vingt kilos.", [0, 1], [0.5, "courage"],
    ["Tu tiens bon sous les cris et les marches. À la fin du mois, tu fais partie de la section et tu le sens.", { $: "s0.03", sante: 1, repute: 2, P: [4, 4, 3, 6], flag: { mil_camaraderie: 4 } }],
    ["Tu encaisses, parfois en rechignant. Le sergent te remarque sans te le dire.", { P: [2, 2, 1, 6] }],
    ["Tu te foules la cheville en marche. Trois semaines à l'infirmerie, ton peloton part sans toi.", { sante: -3, bonheur: -3, P: [0, -1, -1, 6] }]);
  t("exercice_nuit", "🌙", "Participer à un exercice de nuit", "Dix kilomètres sous la pluie, une carte et une boussole, un objectif à atteindre avant l'aube.", [0, 3], [0.5, "prudent"],
    ["Tu guides ta section avec méthode. Vous atteignez l'objectif avec une heure d'avance.", { repute: 3, P: [4, 4, 4, 5] }],
    ["Tu te perds un peu, la section arrive avec une heure de retard. Le chef de peloton grogne.", { P: [1, 1, 0, 6] }],
    ["Tu perds la section dans le noir. L'exercice est annulé, tu portes le blâme.", { bonheur: -4, repute: -3, P: [-1, -2, -2, 7] }]);
  t("mission_exterieure", "🌍", "Partir en opération extérieure", "Six mois sur un théâtre lointain, une famille derrière, un équipement lourd et un ennemi qui ne dit pas son nom.", [1, 4], [0.5, "courage"],
    ["Tu tiens ton rang, reviens avec une médaille et des amis pour la vie. Ta famille te serre sans parler.", { $: "s0.3", repute: 5, bonheur: 4, P: [5, 5, 6, 9], flag: { mil_opex: 7 } }],
    ["Tu reviens avec des cauchemars mais une solide expérience. La vie reprend doucement.", { sante: -2, bonheur: -3, P: [3, 3, 3, 9] }],
    ["Tu es blessé lors d'une embuscade. Évacuation, hôpital militaire, une convalescence de huit mois.", { sante: -7, bonheur: -5, P: [2, 1, 1, 10] }]);
  t("ordre_discutable", "🧭", "Refuser un ordre douteux", "Un officier te demande d'effacer un rapport embarrassant. Tu sais ce qu'il contient.", [1, 4], [0.55, "honnete"],
    ["Tu refuses poliment et fais remonter l'affaire. L'officier est écarté, ton nom reste discret mais respecté.", { honnete: 4, repute: 4, P: [4, 3, 5, 6], flag: { mil_integre: 8 } }],
    ["Tu obéis à contrecœur. Tu y penses des mois, le rapport n'a jamais refait surface.", { honnete: -3, bonheur: -3, P: [0, 0, 0, 6] }],
    ["Tu refuses. Tu es muté dans une base reculée, sans un mot d'explication.", { honnete: 3, bonheur: -3, P: [1, -2, 1, 7] }]);
  t("soldat_blesse", "🩹", "Soigner un camarade blessé", "Un copain de section est touché, tu es le seul à portée. Les tirs continuent.", [1, 3], [0.5, "courage"],
    ["Tu le tires à couvert, arrêtes l'hémorragie. Il survit, vous restez frères pour la vie.", { sante: -2, bonte: 3, bonheur: 6, repute: 5, P: [5, 5, 7, 10], flag: { mil_camaraderie: 8 } }],
    ["Tu appelles les secours, restes à ses côtés. Il est évacué, tu apprends plus tard qu'il est vivant.", { P: [3, 3, 3, 9] }],
    ["Tu arrives trop tard. Tu portes ce moment dans ton sac pendant des années.", { bonheur: -9, P: [1, 0, 0, 10], flag: { mil_deuil: 9 } }]);
  t("candidat_officier", "🎓", "Passer le concours de sous-lieutenant", "Quatre épreuves, un oral devant des généraux, un classement serré et six cents candidats.", [1, 3], [0.5, "intel"],
    ["Tu es reçu dans les cent premiers. Tu rejoins l'école d'officiers, ton père te regarde sans pouvoir parler.", { $: "s0.3", repute: 4, bonheur: 6, P: [5, 4, 5, 3], promote: true }],
    ["Tu échoues à un point près. Tu retentes dans un an, avec rage.", { bonheur: -3, P: [3, 0, 0, 3] }],
    ["Tu paniques à l'oral. Tu repars sans un mot, l'estomac noué.", { bonheur: -5, P: [1, 0, -1, 4] }], { req: "mil_camaraderie", w: 7 });
  t("conflit_collegue_mil", "😠", "Régler un conflit dans ta section", "Deux soldats ne se supportent plus. Ils se provoquent dans les chambrées et se menacent à voix basse.", [1, 4], [0.5, "charme"],
    ["Tu les convoques ensemble, avec un thé, et laisses parler. Ils se serrent la main en grommelant.", { repute: 3, P: [3, 5, 3, 5] }],
    ["Tu changes l'un d'eux de section. Le conflit disparaît, l'amertume reste.", { P: [1, 1, 0, 5] }],
    ["Tu prends parti. L'un des deux dépose une plainte contre toi pour favoritisme.", { bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("commandement_compagnie", "🎖️", "Prendre le commandement d'une compagnie", "Cent trente hommes, un capitaine à la fin de son temps de commandement, une mission à venir et une cohésion à construire.", [2, 4], [0.5, "ambition"],
    ["Tu forges une compagnie soudée. Les hommes te suivraient n'importe où, ta hiérarchie le remarque.", { $: "s0.4", repute: 5, bonheur: 5, P: [4, 6, 6, 5], promote: true }],
    ["Tu commandes avec rigueur. La compagnie fait son travail, sans éclat.", { $: "s0.1", P: [3, 4, 3, 4] }],
    ["Un accident d'entraînement blesse un soldat. L'enquête te questionne sur tes choix de commandement.", { bonheur: -5, repute: -3, P: [0, -2, -2, 8] }], { req: "mil_opex", w: 6 });
  t("etat_major", "🗺️", "Intégrer l'état-major", "Une salle de cartes, des généraux, des rapports à rendre en deux heures et un monde qui se joue à voix basse.", [3, 4], [0.5, "intel"],
    ["Tu rédiges une note qui oriente une décision stratégique. Tu es cité dans le rapport final.", { $: "s0.5", repute: 6, bonheur: 5, P: [5, 5, 8, 7], promote: true }],
    ["Tu travailles dans l'ombre, sans reconnaissance publique. Tu vois ton nom écrit dans un dossier que personne ne lira.", { $: "s0.1", P: [3, 3, 3, 6] }],
    ["Une note erronée est reprise par un général. Une enquête t'interroge, la honte te colle.", { bonheur: -6, repute: -4, P: [0, -2, -3, 9] }]);
  t("fin_carriere_mil", "🎺", "Quitter l'uniforme", "Une cérémonie sur la cour d'honneur, un drapeau, la fanfare, ta famille au premier rang et des camarades de toutes les époques.", [4, 4], [0.65, "bonte"],
    ["Tu quittes l'uniforme avec dignité. Un vieux camarade te serre la main sans un mot, tu y vois tout ce qu'il faut.", { bonheur: 9, repute: 5, P: [2, 5, 7, -3] }], null,
    ["Tu ne retrouves pas ta médaille dans ta poche. Un jeune soldat te la tend en souriant.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "mil_integre", w: 6 });
}

// ---------- Mer et pêche ----------
{
  const t = M("marin");
  t("premiere_maree", "⚓", "Partir pour ta première marée", "Quatre heures du matin, un chalutier qui tangue, le mal de mer qui monte et un patron qui rit.", [0, 1], [0.5, "courage"],
    ["Tu tiens bon malgré les vagues, tu aides à remonter les filets. Au retour, le patron te serre la main, tu respires l'iode.", { $: "s0.03", sante: 1, repute: 2, P: [3, 3, 3, 5], flag: { marin_pied: 4 } }],
    ["Tu vomis par-dessus bord trois fois, tu tiens quand même. L'équipage sourit, pas méchamment.", { P: [1, 1, 0, 5] }],
    ["Tu glisses sur le pont et te cognes. Tu finis la marée assis, un œil gonflé.", { sante: -2, bonheur: -2, P: [0, 0, 0, 6] }]);
  t("filet_dechire", "🕸️", "Réparer un filet en pleine mer", "Une déchirure de trois mètres, un banc de poissons juste en dessous et un vent qui se lève.", [0, 3], [0.5, "prudent"],
    ["Tu raccommodes avec les gestes d'un ancien. Le filet tient, la pêche est bonne, le patron te le dit sans un mot.", { $: "s0.05", repute: 2, P: [4, 3, 3, 5] }],
    ["Tu raccommodes à moitié. Le filet fuit, la pêche est moyenne.", { P: [2, 1, 1, 5] }],
    ["Le filet part à l'eau. Tu perds un matériel coûteux et une marée entière.", { $: "-s0.1", bonheur: -4, P: [0, -1, -1, 7] }]);
  t("tempete_chalutier", "🌊", "Affronter une tempête", "Des vagues de huit mètres, un pont qui danse, la radio qui crépite et l'équipage qui prie.", [1, 3], [0.5, "courage"],
    ["Tu tiens la barre dans la tempête, ramènes le bateau au port sans une perte. Le village t'attend sur le quai.", { sante: -2, repute: 6, bonheur: 5, P: [5, 5, 8, 9], flag: { marin_tempete: 8 } }],
    ["Tu perds du matériel mais pas d'homme. Le bateau rentre cabossé, l'équipage vivant.", { $: "-s0.1", bonheur: 2, P: [3, 3, 3, 9] }],
    ["Une vague balaie un matelot. Il est récupéré de justesse, blessé. Tu te souviendras de son visage.", { sante: -3, bonheur: -7, P: [1, 0, 0, 10] }]);
  t("quotas_peche", "📉", "Respecter les quotas", "Un banc de merlus magnifique, un quota presque atteint et un contrôleur qui rôde.", [1, 3], [0.55, "honnete"],
    ["Tu respectes le quota, tu relâches le surplus. Ton honnêteté est notée, ta réputation grimpe chez les gardes-pêche.", { honnete: 3, repute: 3, P: [3, 3, 4, 4] }],
    ["Tu en gardes un peu plus et le déclares à moitié. Personne ne vérifie.", { $: "s0.05", honnete: -2, P: [1, 1, 0, 5] }],
    ["Tu dépasses le quota. Un contrôle te sanctionne d'une amende et d'une suspension de licence.", { $: "-s0.2", honnete: -3, repute: -5, bonheur: -4, P: [-1, -2, -4, 8] }]);
  t("crise_gasoil", "⛽", "Affronter la flambée du gazole", "Le prix du gazole double en trois mois. Chaque sortie coûte plus qu'elle ne rapporte.", [1, 3], [0.5, "prudent"],
    ["Tu organises avec les autres patrons des sorties groupées et une négociation avec la coopérative. Le bateau continue de sortir.", { $: "-s0.03", repute: 3, P: [3, 5, 4, 6], flag: { marin_coop: 6 } }],
    ["Tu réduis les sorties. Les revenus baissent, le bateau reste à quai plus souvent.", { $: "-s0.1", P: [1, 0, 0, 7] }],
    ["Tu continues comme avant. Tu perds de l'argent à chaque sortie, la banque s'inquiète.", { $: "-s0.25", bonheur: -5, P: [0, -1, -1, 9] }]);
  t("accident_matelot", "🚑", "Évacuer un blessé en mer", "Un matelot s'est coincé la main dans un treuil. La côte est à six heures, l'hélicoptère à deux.", [1, 3], [0.55, "courage"],
    ["Tu l'immobilises, appelles le Cross, guides l'hélicoptère. Il est sauvé, sa main aussi.", { bonte: 2, repute: 4, bonheur: 5, P: [4, 5, 5, 9] }],
    ["Tu rentres en urgence, le matelot perd deux doigts mais vit.", { sante: -1, bonheur: -3, P: [2, 2, 2, 9] }],
    ["Tu tardes à appeler. Le matelot perd sa main, la compagnie d'assurance demande des comptes.", { $: "-s0.1", bonheur: -7, repute: -3, P: [0, -1, -2, 10] }]);
  t("prise_exceptionnelle", "🐟", "Remonter une prise exceptionnelle", "Un thon rouge de deux cents kilos accroché à ta ligne, un équipage excité et un pêcheur qui lutte depuis trois heures.", [2, 3], [0.45, "courage"],
    ["Tu ramènes le thon, vendu à prix d'or sur le quai. Ton nom circule parmi les patrons de pêche.", { $: "s0.4", repute: 5, bonheur: 6, P: [5, 4, 6, 5], flag: { marin_prise: 7 } }],
    ["Tu perds le thon à la dernière seconde. Tu ris, tu jures, tu prends un café.", { bonheur: -2, P: [3, 1, 1, 4] }],
    ["Le fil casse et te fouette le bras. Une cicatrice, un souvenir, un thon qui file.", { sante: -2, bonheur: -3, P: [2, 0, 0, 5] }]);
  t("patron_bateau", "🚢", "Prendre un bateau à ton nom", "Un chalutier d'occasion de vingt mètres, un équipage de six hommes, un emprunt à rembourser en quinze ans.", [2, 3], [0.5, "ambition"],
    ["Ton bateau trouve son rythme. Les marées sont bonnes, l'équipage est fidèle, tu baptises le bateau à ton goût.", { $: "s0.4", repute: 4, bonheur: 6, P: [4, 6, 5, 5], promote: true, flag: { marin_patron: 7 } }],
    ["Ton bateau tient. Tu rembourses, tu pêches, tu rêves d'un deuxième.", { $: "s0.05", P: [3, 3, 3, 6] }],
    ["Une avarie moteur t'immobilise six semaines. L'emprunt courre, l'équipage cherche un autre bateau.", { $: "-s0.3", bonheur: -6, repute: -2, P: [1, -2, -1, 9] }]);
  t("armateur_flotte", "🏗️", "Constituer une flotte", "Quatre bateaux, une criée à ton nom, une équipe d'armement et des banques qui te sourient enfin.", [3, 3], [0.5, "ambition"],
    ["Tu bâtis une flotte moderne et respectueuse des quotas. Le port te cite comme un exemple.", { $: "s1", repute: 6, bonheur: 5, P: [4, 6, 7, 5], promote: true }],
    ["Tu gères ta flotte avec rigueur. Un navire de plus, un navire de moins, la mer reste la mer.", { $: "s0.3", P: [3, 4, 4, 4] }],
    ["Un naufrage emporte l'un de tes bateaux. Le port te soutient, le deuil te pèse.", { $: "-s0.3", bonheur: -8, repute: -2, P: [0, -2, -1, 10] }], { req: "marin_patron", w: 6 });
  t("adieu_mer", "🌅", "Dire adieu à la mer", "Cinquante ans de marées. Un dernier retour au port, le village aligné sur le quai, ta famille avec la bouée.", [3, 3], [0.6, "bonte"],
    ["Tu rentres au port en klaxonnant. Le village chante, ta petite-fille te jette une bouée de fleurs, tu pleures face à l'horizon.", { bonheur: 9, repute: 4, P: [2, 5, 5, -2] }], null,
    ["Tu rentres à l'aube, personne n'est là. Tu t'assois sur le quai, tu respires. Quelqu'un arrive avec un café.", { bonheur: 5, P: [1, 3, 3, -1] }], { req: "marin_tempete", w: 6 });
}

// ---------- Artisans du bâtiment ----------
{
  const t = M("artisan");
  t("premiere_fuite", "🚰", "Réparer ta première fuite", "Un sous-évier qui goutte, un client pressé, une clef à molette trop grande et un seau.", [0, 1], [0.5, "prudent"],
    ["Tu remplaces le joint sans bruit. Le client te propose un café et une rallonge de pourboire.", { $: "s0.03", repute: 2, P: [4, 3, 3, 3], flag: { art_main: 4 } }],
    ["Tu répares avec une heure de plus que prévu. Le client attend en lisant.", { P: [2, 1, 1, 3] }],
    ["Tu casses un raccord. La fuite devient une rivière. Le client court chercher des serpillières.", { bonheur: -3, repute: -2, P: [0, 0, -2, 6] }]);
  t("devis_loyal", "💶", "Établir un devis honnête", "Un client âgé ne comprend rien aux travaux, il te fait confiance. Tu pourrais gonfler ton devis.", [1, 3], [0.6, "honnete"],
    ["Tu chiffres juste, tu expliques chaque ligne. Il te remercie et recommande ton nom à tout son immeuble.", { $: "s0.1", honnete: 3, repute: 4, P: [3, 4, 5, 3], flag: { art_confiance: 6 } }],
    ["Tu gonfles de dix pour cent, par habitude. Le client ne dit rien.", { $: "s0.12", honnete: -2, P: [1, 1, 0, 4] }],
    ["Tu gonfles de quarante pour cent. Sa fille découvre la facture et porte plainte.", { $: "-s0.15", honnete: -4, repute: -6, bonheur: -5, P: [-2, -3, -6, 8] }]);
  t("urgence_nuit", "🌙", "Intervenir pour une urgence de nuit", "Trois heures du matin, une canalisation éclatée, un client en pyjama et une cave inondée.", [1, 3], [0.5, "courage"],
    ["Tu coupes l'eau, vides la cave, répares en deux heures. Le client te prépare un petit-déjeuner, tu dors dans ton camion.", { $: "s0.1", repute: 3, P: [4, 4, 4, 6] }],
    ["Tu coupes l'eau et reviens le matin. La cave est sauvée à moitié.", { $: "s0.03", P: [2, 2, 1, 6] }],
    ["Tu te trompes de vanne. La cave se remplit, le client hurle, l'assurance s'en mêle.", { $: "-s0.1", bonheur: -4, repute: -3, P: [-1, -1, -2, 8] }]);
  t("chantier_collectif", "🏢", "Travailler sur un grand chantier", "Une résidence de quatre-vingts logements, des normes strictes, vingt corps de métier qui se marchent dessus.", [1, 3], [0.5, "prudent"],
    ["Tu coordonnes ton lot avec rigueur. Le maître d'œuvre te cite comme exemple, un autre chantier te sollicite.", { $: "s0.2", repute: 3, P: [4, 4, 4, 5], flag: { art_chantier: 6 } }],
    ["Tu livres ton lot avec un jour de retard. Personne ne remarque, tu soupires.", { P: [2, 2, 1, 5] }],
    ["Une malfaçon est découverte à la réception. Tu dois démonter et refaire sur tes frais.", { $: "-s0.15", bonheur: -4, repute: -3, P: [0, -1, -2, 8] }]);
  t("installer_chaudiere", "🔥", "Installer une chaudière à gaz", "Un appareil de trente kilos, une cave étroite, un risque de monoxyde et une norme à respecter au millimètre.", [1, 3], [0.55, "prudent"],
    ["Tu installes avec rigueur, contrôles chaque raccord. Le diagnostiqueur te félicite pour ta précision.", { $: "s0.1", repute: 3, P: [5, 3, 4, 4] }],
    ["Tu installes avec trois retouches. Le diagnostiqueur valide.", { P: [3, 2, 2, 4] }],
    ["Tu oublies un contrôle. Un mois plus tard, une fuite de monoxyde intoxique la famille.", { $: "-s0.3", bonheur: -9, repute: -8, P: [-3, -3, -8, 10] }]);
  t("client_mauvais_payeur", "😤", "Se faire payer", "Un client refuse de régler une facture de trois mille euros sous prétexte d'une rayure sur la baignoire.", [1, 3], [0.5, "charme"],
    ["Tu négocies un geste commercial. Il paie le solde, tu gardes la face et un client de plus.", { $: "s0.08", repute: 2, P: [2, 3, 2, 3] }],
    ["Tu envoies une mise en demeure. Il paie après un mois, avec l'air d'un homme blessé.", { P: [1, 0, 0, 4] }],
    ["Tu abandonnes la facture. Tu perds mille euros et ton honneur, tu changes ton contrat type.", { $: "-s0.1", bonheur: -4, P: [0, -1, -1, 6] }]);
  t("mise_a_son_compte", "🛠️", "Te mettre à ton compte", "Un camion, une plaque, une assurance décennale et le premier chantier sous ton nom.", [2, 3], [0.5, "ambition"],
    ["Ton carnet de commandes se remplit. En six mois, tu refuses des chantiers et tu embauches un apprenti.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { art_patron: 7 } }],
    ["Tu tiens ton activité avec tes fidèles. Tu travailles beaucoup, tu es heureux.", { $: "s0.08", P: [3, 3, 3, 5] }],
    ["Tu paies une assurance qui engloutit le premier trimestre. Tu manges des pâtes en comptant.", { $: "-s0.15", bonheur: -4, P: [1, -1, -1, 8] }]);
  t("formation_apprenti", "🧑‍🔧", "Former un apprenti", "Un jeune de seize ans arrive, les mains molles, le regard candide. Tu lui montres ton atelier.", [2, 3], [0.6, "bonte"],
    ["Tu lui transmets ce que tu sais et ta fierté du travail propre. Il devient compagnon, t'invite à sa première inauguration.", { bonte: 3, bonheur: 6, repute: 3, P: [3, 6, 4, 1] }],
    ["Tu lui donnes des tâches ingrates, il apprend vite. Il part au bout de deux ans, sans rancune.", { P: [1, 3, 1, 2] }],
    ["Tu cries trop, il abandonne au bout de trois mois. Tu te demandes si tu as toujours été comme ça.", { bonheur: -4, P: [0, -1, -1, 4] }]);
  t("entreprise_renovation", "🏠", "Monter une entreprise de rénovation", "Quinze salariés, des chantiers dans trois départements, un logiciel de devis et une trésorerie sous surveillance.", [3, 3], [0.5, "ambition"],
    ["Ton entreprise devient un nom de la région. Tu as des camions floqués, des contrats annuels et le respect des anciens.", { $: "s1", repute: 6, bonheur: 5, P: [4, 6, 6, 5], promote: true }],
    ["Tu tiens ton entreprise à taille humaine. Tu dors mieux, tu gagnes moins.", { $: "s0.3", P: [3, 4, 4, 3] }],
    ["Un client majeur dépose le bilan. Tu perds quatre mois de trésorerie et deux salariés.", { $: "-s0.3", bonheur: -7, P: [0, -2, -2, 9] }], { req: "art_patron", w: 6 });
  t("dernier_chantier_art", "🧰", "Poser ton dernier robinet", "Quarante ans de tuyaux. Un dernier chantier chez une cliente de la première heure.", [3, 3], [0.6, "bonte"],
    ["Tu poses le dernier robinet, la cliente t'offre un thé et une photo de son mari qui t'avait appelé jadis. Tu pars sans mot.", { bonheur: 8, repute: 3, P: [2, 4, 4, -2] }], null,
    ["Tu oublies ta clef à molette chez elle. Tu reviens la chercher, elle te sert un autre thé. Tu ne repars plus avant la nuit.", { bonheur: 5, P: [1, 3, 2, 0] }], { req: "art_confiance", w: 6 });
}

// ---------- Chauffeur à la demande ----------
{
  const t = M("vtc");
  t("premiere_course", "🚕", "Faire ta première course", "Une borne de taxi, un client pressé qui cherche une adresse, un GPS capricieux et un ticket de caisse à imprimer.", [0, 1], [0.5, "sociable"],
    ["Tu trouves le chemin le plus court, tu parles météo avec le client. Il te laisse trois euros de pourboire.", { $: "s0.03", bonheur: 2, repute: 2, P: [3, 3, 3, 3], flag: { vtc_aimable: 4 } }],
    ["Tu te perds deux minutes, le client râle un peu. Tu arrives, il paie, tout va bien.", { P: [1, 1, 0, 3] }],
    ["Tu te trompes de sortie, tu fais un détour de dix kilomètres. Le compteur affiche une surprise désagréable.", { $: "-s0.02", bonheur: -3, repute: -2, P: [0, 0, -2, 4] }]);
  t("client_difficile_vtc", "😠", "Gérer un client agité", "Un passager ivre à l'arrière, des cris, des menaces et un siège qui prend un coup de pied.", [0, 2], [0.5, "courage"],
    ["Tu restes calme, tu t'arrêtes dans un endroit éclairé et lui demandes de descendre sans élever la voix. Il obtempère.", { P: [2, 3, 3, 5] }],
    ["Tu supportes jusqu'à destination. Tu fais la course en serrant les dents.", { sante: -1, P: [1, 1, 0, 5] }],
    ["Le passager te donne un coup de poing. Tu portes plainte, il disparaît, la caméra embarquée sert de preuve.", { sante: -3, bonheur: -4, P: [0, 0, 0, 8] }]);
  t("plateforme_note", "⭐", "Défendre ta note sur la plateforme", "Une mauvaise note injuste fait chuter ta moyenne. Un support te répond par un message automatique.", [1, 2], [0.5, "prudent"],
    ["Tu fournis la preuve de ton trajet, ton historique. La plateforme annule la note et te laisse en paix.", { repute: 2, P: [3, 3, 3, 3] }],
    ["Tu laisses passer. Ta note se rétablit en trois semaines.", { P: [1, 0, 0, 4] }],
    ["Tu te disputes avec le support. Ton compte est suspendu une semaine, ton chiffre d'affaires s'en ressent.", { $: "-s0.1", bonheur: -5, repute: -2, P: [-1, -2, -1, 7] }]);
  t("course_nuit", "🌙", "Rouler la nuit du Nouvel An", "Minuit, des clients joyeux, des tarifs majorés, des rues bloquées et des fêtards qui chantent à l'arrière.", [0, 2], [0.5, "sociable"],
    ["Tu enchaînes vingt courses, sans accroc. Un client te laisse un billet de cinquante en pourboire. Tu rentres à l'aube.", { $: "s0.1", bonheur: 3, P: [2, 3, 2, 4] }],
    ["Tu fais dix courses entre les files d'attente. Une soirée correcte, sans plus.", { $: "s0.03", P: [1, 1, 1, 4] }],
    ["Un client vomit sur ta banquette. La soirée est écourtée, tu nettoies à quatre heures.", { $: "-s0.03", bonheur: -3, P: [0, 0, -1, 6] }]);
  t("accident_vtc", "🚧", "Subir un accrochage", "Un feu rouge grillé par un scooter, un choc, un pare-chocs plié et un client qui regarde sa montre.", [0, 2], [0.5, "prudent"],
    ["Tu règles l'accrochage à l'amiable, tu offres une course au client. Tu repars en dix minutes.", { $: "-s0.03", repute: 2, P: [2, 2, 2, 5] }],
    ["Tu perds trois heures au commissariat. Le client file chercher un autre taxi.", { $: "-s0.05", P: [0, 0, 0, 6] }],
    ["Tu es blessé au cou. Trois semaines d'arrêt, la voiture au garage, les revenus à zéro.", { $: "-s0.25", sante: -4, bonheur: -5, P: [0, -1, -1, 8] }]);
  t("client_celebre_vtc", "🌟", "Transporter une personnalité", "Un chanteur à l'arrière, une casquette baissée, trois conseillers au téléphone et un trajet de vingt minutes.", [1, 2], [0.5, "charme"],
    ["Tu discutes sans le reconnaître, avec naturel. Il te laisse son numéro, tu deviens son chauffeur à la demande.", { $: "s0.3", repute: 4, bonheur: 4, P: [3, 5, 5, 3], flag: { vtc_flotte: 6 } }],
    ["Tu le reconnais et restes discret. Il te remercie d'un geste.", { $: "s0.03", P: [2, 2, 2, 2] }],
    ["Tu lui demandes un selfie. Il refuse, vexé. Tu t'excuses en ramenant la course gratuite.", { bonheur: -3, P: [0, -1, -1, 4] }]);
  t("mecanique_vtc", "🔧", "Gérer une panne de voiture", "Un moteur qui hoquette, un voyant orange, un client à l'aéroport dans vingt minutes.", [0, 2], [0.5, "prudent"],
    ["Tu trouves un garage ouvert, fais réparer en une heure et reprends la route. Le client attendait.", { $: "-s0.03", repute: 2, P: [3, 3, 2, 5] }],
    ["Tu appelles un confrère qui récupère le client. Tu perds la course, pas la face.", { P: [1, 2, 1, 5] }],
    ["Tu t'immobilises sur l'autoroute. Dépanneuse, retard, client furieux, journée perdue.", { $: "-s0.12", bonheur: -4, P: [0, -1, -2, 7] }]);
  t("flotte_creation", "🚗", "Monter une flotte de chauffeurs", "Dix voitures, huit chauffeurs, un logiciel de répartition et des clients entreprises prêts à signer.", [2, 2], [0.5, "ambition"],
    ["Ta flotte démarre fort. Une grande entreprise signe un contrat annuel, tu embauches un régulateur.", { $: "s0.5", repute: 4, bonheur: 5, P: [3, 6, 5, 5], promote: true }],
    ["Ta flotte tient. Tu gères les plannings le soir, les imprévus le matin.", { $: "s0.1", P: [2, 4, 3, 6] }],
    ["Un chauffeur cause un accident grave. L'assurance monte, la flotte est mise en difficulté.", { $: "-s0.25", bonheur: -6, repute: -3, P: [0, -2, -2, 9] }], { req: "vtc_flotte", w: 7 });
  t("regle_plateforme", "📱", "Affronter une nouvelle règle", "La plateforme baisse ses tarifs de vingt pour cent. Les chauffeurs râlent, certains manifestent.", [1, 2], [0.5, "courage"],
    ["Tu rejoins un collectif, tu négocies. La plateforme recule en partie, tu gagnes un peu de terrain.", { $: "s0.05", repute: 2, P: [2, 5, 3, 5] }],
    ["Tu continues à rouler en serrant les dents. Tes revenus baissent doucement.", { $: "-s0.08", P: [1, 0, 0, 6] }],
    ["Tu changes de plateforme. L'autre est pire, tu le regrettes un mois.", { $: "-s0.05", bonheur: -3, P: [0, -1, 0, 6] }]);
  t("patron_flotte_fin", "🛣️", "Passer le volant", "Vingt ans de routes, un fils chauffeur qui te remplace. Tu lui remets les clefs et la liste de tes clients.", [2, 2], [0.6, "bonte"],
    ["Tu lui cèdes ta voiture, il t'invite à la première course. Tu es passager, il te raconte la ville comme tu l'as aimée.", { bonheur: 8, repute: 3, P: [1, 4, 4, -2] }], null,
    ["Tu gardes ta voiture et continues, deux jours par semaine, pour les habitués. Tu ris en fermant la portière.", { bonheur: 5, P: [1, 3, 2, 0] }], { req: "vtc_aimable", w: 6 });
}

// ---------- Jardins et paysages ----------
{
  const t = M("paysagiste");
  t("premiere_taille", "🌳", "Tailler ta première haie", "Quarante mètres de thuyas, un taille-haie qui vibre, un propriétaire exigeant et une corde à nivelle.", [0, 1], [0.5, "prudent"],
    ["Ta haie est droite comme un i. Le propriétaire passe la main dessus et hoche la tête.", { $: "s0.03", repute: 2, P: [4, 3, 3, 3], flag: { pays_main: 4 } }],
    ["Ta haie est correcte avec deux creux. Le propriétaire les fait remarquer, poliment.", { P: [2, 1, 1, 3] }],
    ["Tu entailles un thuya. Il faudra une saison pour qu'il se remette, le propriétaire n'est pas ravi.", { bonheur: -3, repute: -2, P: [0, 0, -2, 4] }]);
  t("plan_jardin", "📐", "Concevoir un jardin pour une famille", "Trois cents mètres carrés, une pente, un chêne centenaire et une famille qui veut un potager, une piscine et un coin de calme.", [1, 3], [0.5, "creatif"],
    ["Tu proposes un jardin en terrasses, avec l'eau et le potager à portée du chêne. La famille pleure en voyant le plan.", { $: "s0.15", repute: 4, bonheur: 4, P: [5, 4, 5, 2], flag: { pays_creation: 6 } }],
    ["Tu proposes un jardin sage. La famille le valide, sans cri d'enthousiasme.", { P: [2, 2, 2, 2] }],
    ["Tu coupes le chêne dans ton plan sans le dire. La famille découvre le dessin et rompt le contrat.", { $: "-s0.05", bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("gelee_tardive", "❄️", "Sauver un jardin d'une gelée", "Une nuit d'avril à moins quatre degrés, des rosiers en fleurs, des fruitiers couverts de bourgeons.", [1, 3], [0.5, "courage"],
    ["Tu protèges chaque arbuste avec des voiles, allumes des brûleurs. Au matin, tout est vivant, ton client pleure de joie.", { $: "-s0.02", repute: 3, bonheur: 4, P: [4, 4, 4, 5] }],
    ["Tu sauves les plus précieux. Le reste souffre, il faudra attendre l'an prochain.", { P: [2, 2, 2, 5] }],
    ["Tu arrives trop tard, la gelée a tout brûlé. Le client refait un plan, tu refais ta chaleur.", { bonheur: -4, repute: -2, P: [0, -1, -1, 7] }]);
  t("conflit_voisin_haie", "🌿", "Arbitrer un conflit de haie", "Deux voisins, un arbre qui dépasse, un avocat et trois témoins. Ils t'appellent pour trancher.", [1, 3], [0.5, "charme"],
    ["Tu proposes une taille raisonnée et un remplacement progressif. Les voisins se serrent la main.", { repute: 3, P: [3, 5, 4, 3] }],
    ["Tu tailles à la demande du premier. Le second t'en veut.", { P: [1, 1, 0, 4] }],
    ["Tu coupes l'arbre sur ordre d'un seul voisin. Le second t'attaque pour dégradation.", { $: "-s0.1", repute: -4, bonheur: -4, P: [-1, -2, -3, 7] }]);
  t("parc_public", "🏞️", "Répondre à un appel d'offres pour un parc", "Une ville cherche un concepteur pour un parc de trois hectares. Les concurrents sont nombreux, tes idées plutôt audacieuses.", [2, 3], [0.45, "creatif"],
    ["Ton projet remporte l'appel. Un parc à ton nom prend forme, les enfants y jouent dès l'été.", { $: "s0.5", repute: 6, bonheur: 6, P: [5, 5, 7, 3], promote: true, flag: { pays_parc: 7 } }],
    ["Tu es retenu en finale. Le projet gagnant est moins audacieux, tu restes fier du tien.", { $: "s0.05", repute: 2, P: [4, 3, 3, 3] }],
    ["Ton projet est jugé trop cher. Tu rentres chez toi avec un dossier de trois cents pages inutiles.", { bonheur: -4, P: [2, 0, 0, 4] }]);
  t("espece_menacee", "🐝", "Préserver une espèce rare", "Une orchidée sauvage pousse sur le terrain d'un client. Elle bloque son projet de terrasse.", [1, 3], [0.55, "honnete"],
    ["Tu déplaces l'orchidée avec un botaniste et ajustes le plan. Le client accepte, l'espèce est sauvée.", { honnete: 3, repute: 4, bonheur: 3, P: [4, 4, 5, 3] }],
    ["Tu signales l'espèce à la mairie. Le client est furieux, tu perds le contrat.", { $: "-s0.05", honnete: 2, repute: 2, P: [2, 1, 1, 4] }],
    ["Tu tais l'orchidée. Elle disparaît sous la terrasse, un botaniste le découvre plus tard.", { honnete: -3, repute: -4, bonheur: -3, P: [-1, -2, -3, 6] }]);
  t("jardin_remarquable", "🌸", "Obtenir un label jardin remarquable", "Un jardin que tu as dessiné il y a dix ans et qui vit enfin. Une commission vient l'évaluer.", [2, 3], [0.5, "creatif"],
    ["Le label est accordé. Le jardin ouvre au public, les photographes se pressent à la porte.", { $: "s0.3", repute: 6, bonheur: 6, P: [5, 4, 7, 2] }],
    ["Le label est refusé de peu. Les évaluateurs suggèrent trois pistes pour l'an prochain.", { P: [3, 1, 1, 3] }],
    ["Un orage détruit les parterres la veille de la visite. Tu te présentes, à genoux dans la boue, avec quatre fleurs.", { bonheur: -3, P: [2, 0, 0, 5] }]);
  t("concours_jardin", "🏆", "Participer au concours des jardins éphémères", "Un festival de jardins, six semaines pour créer un monde en miniature sur cent mètres carrés.", [2, 3], [0.45, "creatif"],
    ["Ton jardin remporte le premier prix. Il est repris dans trois magazines, les mécènes appellent.", { $: "s0.3", repute: 7, bonheur: 6, P: [5, 5, 8, 3], flag: { pays_parc: 8 } }],
    ["Ton jardin plaît, sans prix. Quelques visiteurs te laissent leur carte.", { $: "s0.03", repute: 2, P: [3, 3, 3, 3] }],
    ["Une tempête dévaste ton jardin la nuit de l'ouverture. Tu le répares avec des bénévoles, à moitié.", { bonheur: -3, P: [2, 1, 1, 6] }]);
  t("jardinier_palais", "🏰", "Devenir jardinier d'un palais", "Un jardin à la française de trente hectares, des parterres du dix-septième siècle, un administrateur qui veut du neuf.", [3, 3], [0.5, "creatif"],
    ["Tu restaures les parterres avec respect et ajoutes un jardin contemporain. Les visiteurs doublent, les historiens applaudissent.", { $: "s1", repute: 8, bonheur: 8, P: [5, 6, 9, 3], promote: true }],
    ["Tu entretiens les jardins avec dévouement. La gloire est discrète, la satisfaction totale.", { $: "s0.3", bonheur: 5, P: [3, 4, 5, 2] }],
    ["Une taille trop sévère abîme un alignement d'ifs. L'administrateur t'écrit trois lettres.", { repute: -4, bonheur: -4, P: [0, -1, -3, 6] }], { req: "pays_parc", w: 6 });
}

// ---------- Vins et spiritueux ----------
{
  const t = M("sommelier");
  t("premiere_degustation", "🍷", "Réussir ta première dégustation à l'aveugle", "Six verres alignés, un jury muet, un cépage à deviner et une minute pour le millésime.", [0, 1], [0.45, "intel"],
    ["Tu trouves le cépage, la région, l'année à deux ans près. Le jury murmure, ton chef te regarde enfin avec un respect nouveau.", { $: "s0.05", repute: 3, P: [5, 3, 4, 3], flag: { somm_nez: 5 } }],
    ["Tu trouves le cépage, pas le millésime. Le jury note, ton chef hoche la tête.", { P: [3, 1, 1, 3] }],
    ["Tu confonds un pinot avec un gamay. Le jury échange un regard poli, tu rougis.", { bonheur: -3, P: [1, 0, -1, 4] }]);
  t("client_connaisseur", "🧐", "Conseiller un client qui s'y connaît trop", "Un collectionneur commande une bouteille rare. Il a lu tous les livres, il te teste à chaque phrase.", [0, 3], [0.5, "charme"],
    ["Tu lui proposes une bouteille inattendue et défends ton choix avec passion. Il la goûte, ferme les yeux, te félicite.", { $: "s0.08", repute: 3, P: [4, 5, 4, 3] }],
    ["Tu lui sers la bouteille qu'il demande, avec un commentaire sobre. Il paie sans un mot.", { P: [1, 2, 1, 2] }],
    ["Tu te trompes sur un détail d'appellation. Il le corrige à voix haute devant la table.", { bonheur: -3, repute: -2, P: [0, -1, -2, 4] }]);
  t("bouteille_bouchonnee", "🍾", "Gérer une bouteille bouchonnée", "Une table de huit personnes, une bouteille de grand cru, une odeur de carton mouillé qui te serre le cœur.", [1, 3], [0.55, "honnete"],
    ["Tu le dis franchement, remplaces la bouteille sans histoires. Le client t'applaudit pour ta lucidité.", { $: "-s0.02", honnete: 3, repute: 3, P: [3, 3, 4, 4] }],
    ["Tu hésites, laisses le client juger. Il trouve la bouteille correcte, vous en restez là.", { P: [1, 1, 0, 4] }],
    ["Tu sers sans goûter. La table grimace, un client hausse la voix et exige le patron.", { $: "-s0.03", bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("carte_des_vins", "📖", "Composer la carte des vins", "Trois cents références, un budget, un chef gourmand et une cave de deux cents mètres carrés.", [1, 3], [0.5, "creatif"],
    ["Tu proposes une carte équilibrée, découvertes et classiques, prix doux sur les belles bouteilles. Elle fait parler d'elle.", { $: "s0.15", repute: 4, P: [5, 4, 5, 3], flag: { somm_carte: 6 } }],
    ["Tu proposes une carte prudente. Elle vend bien, sans éclat.", { $: "s0.03", P: [3, 2, 2, 2] }],
    ["Tu surcharges de références rares. Elle est belle mais trop chère, les clients se rabattent sur le verre.", { $: "-s0.05", bonheur: -3, P: [2, 0, 0, 4] }]);
  t("faux_grand_cru", "🕵️", "Repérer une bouteille contrefaite", "Un lot de grands crus, un papier trop neuf, un bouchon qui ne vieillit pas comme il faut.", [1, 3], [0.5, "intel"],
    ["Tu repères la contrefaçon, signales le vendeur, sauves le restaurant d'une perte de trente mille euros.", { $: "s0.1", honnete: 3, repute: 5, P: [5, 3, 6, 5], flag: { somm_flair: 7 } }],
    ["Tu doutes, tu demandes une expertise. Le vendeur disparaît, ton doute est confirmé.", { P: [3, 2, 3, 5] }],
    ["Tu ne vois rien. Le restaurant achète le lot, un client averti le découvre plus tard.", { $: "-s0.15", repute: -5, bonheur: -4, P: [-1, -2, -4, 8] }]);
  t("vendange_visite", "🍇", "Participer aux vendanges d'un domaine", "Une semaine à couper des grappes, un dos qui plie, un vigneron qui te raconte chaque parcelle.", [1, 3], [0.55, "courage"],
    ["Tu rentres rompu mais plus fin. Tu sais désormais ce que raconte un millésime. Le vigneron t'envoie ses plus belles bouteilles.", { sante: -1, bonheur: 5, repute: 3, P: [5, 5, 4, 3], flag: { somm_nez: 6 } }],
    ["Tu tiens la semaine, sans éclat. Tu rapportes des courbatures et un panier de raisin.", { P: [3, 3, 2, 3] }],
    ["Tu te blesses avec un sécateur. Trois points de suture et un joli bandage de vendangeur.", { sante: -2, P: [2, 1, 0, 5] }]);
  t("repas_mariage_accord", "💍", "Créer l'accord mets et vins d'un mariage", "Cent vingt invités, cinq plats, six vins, un budget serré et une mariée qui aime le blanc.", [1, 3], [0.5, "creatif"],
    ["Tu orchestres les accords avec élégance. Les invités se souviennent de chaque verre, la mariée t'embrasse.", { $: "s0.1", repute: 4, bonheur: 4, P: [4, 5, 5, 3] }],
    ["Tu proposes des accords classiques. Tout est correct, rien d'éclatant.", { P: [2, 2, 2, 2] }],
    ["Tu te trompes de service. Un rouge arrive avec le poisson, le chef pâlit.", { bonheur: -3, repute: -2, P: [0, -1, -1, 5] }]);
  t("concours_meilleur_sommelier", "🏆", "Passer le concours de Meilleur Sommelier", "Trois jours d'épreuves, des centaines de bouteilles à identifier, des questions sur les vins du monde entier.", [2, 3], [0.4, "intel"],
    ["Tu décroches le titre. Ton nom s'inscrit dans le palmarès, les palaces t'appellent.", { $: "s0.6", repute: 9, bonheur: 8, P: [6, 5, 9, 4], flag: { somm_titre: 8 }, pub: "📣 $nom est sacré Meilleur Sommelier." }],
    ["Tu termines dans les cinq premiers. Tu retentes dans trois ans.", { $: "s0.1", repute: 3, P: [4, 3, 3, 4] }],
    ["Tu craques dans l'épreuve finale. Tu quittes la scène en silence, la gorge nouée.", { bonheur: -6, P: [2, 0, 0, 6] }], { req: "somm_nez", w: 6 });
  t("palace_chef_sommelier", "🏨", "Devenir chef sommelier d'un palace", "Une cave de vingt mille bouteilles, une équipe de six, une clientèle de têtes couronnées et un budget d'achat illimité en apparence.", [2, 3], [0.5, "ambition"],
    ["Tu rénoves la cave, formes l'équipe, instaures des soirées d'initiation. Le palace reçoit le prix de la meilleure carte.", { $: "s0.6", repute: 6, bonheur: 5, P: [5, 6, 7, 4], promote: true }],
    ["Tu tiens la cave avec méthode. Les habitués te respectent, le palace aussi.", { $: "s0.15", P: [3, 4, 4, 3] }],
    ["Une erreur d'inventaire fait disparaître soixante bouteilles de prix. L'enquête te vise un temps.", { $: "-s0.1", bonheur: -5, repute: -3, P: [0, -2, -2, 8] }], { req: "somm_carte", w: 6 });
  t("legende_verre", "🥂", "Servir le dernier verre", "Quarante ans de service. Un dîner privé, un hôte qui t'a connu jeune, une dernière bouteille que tu gardais pour un jour.", [3, 3], [0.65, "bonte"],
    ["Tu ouvres la bouteille, la sers à toute la table. L'hôte lève son verre à celui qui sait faire taire un vin. Tu pleures dans ta manche.", { bonheur: 9, repute: 5, P: [2, 5, 7, -3] }], null,
    ["Tu sers sans discours, comme toujours. L'hôte te prend la main, vous trinquez en silence, c'est parfait.", { bonheur: 6, P: [1, 4, 4, -1] }], { req: "somm_titre", w: 6 });
}

// ---------- Chocolaterie ----------
{
  const t = M("chocolatier");
  t("premier_temperage", "🍫", "Réussir ton premier tempérage", "Un marbre froid, un racloir, un thermomètre à trois degrés près et un chocolat qui doit briller à la sortie.", [0, 1], [0.5, "prudent"],
    ["Ton chocolat brille, croque, se démoule sans effort. Le maître hoche la tête, goûte, sourit.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 2], flag: { choco_main: 4 } }],
    ["Ton chocolat est terne et un peu mou. Le maître te fait recommencer, patient.", { P: [2, 1, 1, 3] }],
    ["Tu rates et jettes dix kilos. Le maître soupire, ton tablier est couvert de cacao.", { $: "-s0.03", bonheur: -3, P: [0, 0, -1, 5] }]);
  t("praline_secrete", "🌰", "Créer une praline qui n'existe pas", "Un soir seul, du praliné noisette, une pointe de poivre long et un doute sur le mariage des saveurs.", [1, 3], [0.5, "creatif"],
    ["La praline devient le produit culte de la maison. Les clients en achètent des boîtes pour leurs beaux-parents.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { choco_signature: 7 } }],
    ["La praline fait un petit bruit. Quelques fidèles la réclament.", { P: [3, 2, 2, 2] }],
    ["La praline divise, trop poivrée pour les uns. Elle disparaît de la carte en un mois.", { bonheur: -3, P: [1, 0, -1, 3] }]);
  t("noel_rush", "🎄", "Tenir le rush de Noël", "Mille ballotins à livrer, une équipe sur les rotules, trois nuits blanches de suite.", [1, 3], [0.5, "courage"],
    ["Tu organises tout comme une horloge. Les commandes partent à temps, la boutique encaisse un record.", { $: "s0.25", repute: 4, bonheur: 4, P: [4, 6, 5, 8] }],
    ["Tu livres avec retard sur deux cents commandes. Tu t'en excuses en offrant des chocolats.", { $: "s0.05", P: [2, 2, 1, 8] }],
    ["Le tempéreur tombe en panne le 22 au soir. Une partie des commandes est annulée.", { $: "-s0.15", repute: -4, bonheur: -5, P: [0, -1, -3, 10] }]);
  t("cacao_origine", "🌍", "Partir chercher du cacao", "Un voyage en Équateur, une petite coopérative, des fèves qui sentent le jasmin et un contrat à signer.", [1, 3], [0.5, "honnete"],
    ["Tu signes un contrat équitable, goûtes des fèves magnifiques, rentres avec des amis. Tes tablettes d'origine font parler.", { $: "-s0.03", bonte: 2, repute: 5, bonheur: 5, P: [5, 5, 6, 3], flag: { choco_origine: 7 } }],
    ["Tu rapportes quelques sacs sans engagement. Le chocolat est bon, la route était longue.", { P: [3, 3, 2, 3] }],
    ["Tu te fais avoir sur la qualité. Les fèves sont moisies, le contrat t'engage.", { $: "-s0.15", bonheur: -4, repute: -2, P: [1, -1, -1, 6] }]);
  t("allergene_oublie", "⚠️", "Gérer un étiquetage douteux", "Une praline contient de la noix, l'étiquette ne le dit pas. Un client allergique est dans la boutique.", [1, 3], [0.6, "honnete"],
    ["Tu alertes immédiatement, retires le lot et corriges l'étiquetage. Le client te remercie de ta franchise.", { honnete: 3, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu retires le lot sans prévenir. Personne ne tombe malade, tu y penses encore.", { honnete: -2, P: [1, 0, 0, 5] }],
    ["Tu laisses le lot en vente. Une cliente fait une réaction, l'enquête te ferme la boutique une semaine.", { $: "-s0.2", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -6, 10] }]);
  t("boutique_chocolat", "🏪", "Ouvrir ta chocolaterie", "Une vitrine avec des oiseaux en chocolat, un atelier visible depuis la rue et un loyer qui te regarde de travers.", [2, 3], [0.5, "ambition"],
    ["La boutique est un succès dès l'ouverture. Les habitants viennent pour l'odeur, restent pour le goût.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { choco_boutique: 7 } }],
    ["La boutique tient avec ses fidèles. Tu travailles sans compter, tu y prends goût.", { $: "s0.05", P: [3, 3, 3, 6] }],
    ["Une vague de chaleur fait fondre tout le stock de la vitrine. L'été est difficile, la banque aussi.", { $: "-s0.2", bonheur: -5, P: [1, -1, -1, 8] }]);
  t("concours_chocolat", "🏆", "Participer à un concours international", "Une sculpture de chocolat, six heures, une équipe de deux, des caméras et un jury exigeant.", [2, 3], [0.45, "creatif"],
    ["Ta pièce remporte le prix. Une photo de ton œuvre fait le tour des magazines du monde.", { $: "s0.3", repute: 8, bonheur: 7, P: [6, 5, 8, 4], flag: { choco_signature: 8 } }],
    ["Tu termines sur le podium. L'honneur est sauf, l'envie de recommencer aussi.", { $: "s0.05", repute: 3, P: [4, 3, 4, 4] }],
    ["Ta sculpture s'effondre à la pose. Tu ramasses les morceaux, le jury sourit avec gêne.", { bonheur: -4, P: [2, 0, 0, 6] }]);
  t("collab_grand_chef", "🤝", "Créer une gamme avec un grand chef", "Un chef étoilé te propose une gamme de pralinés signés ensemble. Il veut des saveurs de son enfance.", [2, 3], [0.5, "creatif"],
    ["La gamme est une réussite. Vos deux noms figurent sur la boîte, les boutiques de luxe la réclament.", { $: "s0.5", repute: 6, P: [5, 6, 7, 3] }],
    ["La gamme se vend en tirage limité. Un bel objet, une belle expérience.", { $: "s0.1", P: [3, 4, 3, 2] }],
    ["Vous vous disputez sur les saveurs. La gamme n'aboutit pas, le chef te le reproche en presse.", { bonheur: -3, repute: -3, P: [1, -2, -2, 5] }], { req: "choco_signature", w: 6 });
  t("maitre_chocolat", "👑", "Être sacré maître chocolatier", "Un titre, une école, des élèves, une marque à ton nom exportée dans vingt pays.", [3, 3], [0.5, "creatif"],
    ["Tu fondes une école et une marque. Le monde du chocolat te cite en exemple, ton atelier devient un lieu de pèlerinage.", { $: "s1.2", repute: 8, bonheur: 8, P: [5, 6, 9, 3], promote: true }],
    ["Tu continues à travailler à la main et refuses les expansions. La gloire est discrète, le plaisir intact.", { $: "s0.3", bonheur: 5, P: [3, 4, 5, 2] }],
    ["Un scandale de matières premières éclate chez un fournisseur. Ta marque est mise en cause à tort.", { $: "-s0.2", repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }], { req: "choco_boutique", w: 6 });
  t("recette_transmise", "📖", "Transmettre ta recette secrète", "Un apprenti que tu as formé depuis dix ans te regarde dans les yeux, une feuille de papier à la main.", [3, 3], [0.6, "bonte"],
    ["Tu lui transmets ta recette. Il pleure, tu ris, le monde continue de sentir bon.", { bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu gardes ta recette dans ta tête. Il l'invente seul, mieux que toi, tu l'admets avec joie.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "choco_origine", w: 6 });
}

// ---------- Sommeil et matelas ----------
{
  const t = M("testeur_matelas");
  t("premier_test", "🛏️", "Passer ta première nuit de test", "Une salle blanche, un matelas à mémoire de forme, des capteurs sur le front et un chronomètre à ton chevet.", [0, 1], [0.5, "bonheur"],
    ["Tu t'endors en huit minutes, rêves de nuages, te réveilles ravi. Ton rapport est salué pour sa poésie.", { $: "s0.05", bonheur: 4, repute: 2, P: [3, 3, 3, 1], flag: { mat_repos: 4 } }],
    ["Tu dors à moitié, te retournes douze fois. Ton rapport est honnête, un peu grincheux.", { P: [1, 1, 0, 2] }],
    ["Tu ronfles si fort que le capteur sonore sature. Le technicien note « sujet bruyant » en rouge.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("ressorts_bruyants", "🔩", "Dénoncer un ressort qui grince", "Un modèle prometteur, un ressort défectueux, un fabricant sûr de son succès et un rapport à signer.", [0, 2], [0.55, "honnete"],
    ["Tu signales le grincement avec précision. Le fabricant corrige le modèle, les clients te doivent leurs nuits.", { honnete: 3, repute: 3, P: [4, 3, 4, 2] }],
    ["Tu le signales à demi-mot. Le fabricant ne corrige qu'à moitié.", { P: [2, 1, 1, 2] }],
    ["Tu passes sous silence le défaut. Les clients grincent, le fabricant n'a rien su, tu dors mal.", { honnete: -2, bonheur: -3, P: [0, -1, -1, 4] }]);
  t("test_comparatif", "⚖️", "Comparer dix matelas en dix nuits", "Un duel de fabricants, une enquête pour un magazine, des sponsors qui surveillent et un chiffre de dos qui s'inquiète.", [1, 2], [0.5, "prudent"],
    ["Tu publies un comparatif honnête, avec humour. Les lecteurs l'adorent, les fabricants le citent à moitié.", { $: "s0.1", repute: 4, P: [4, 4, 5, 3], flag: { mat_comparatif: 6 } }],
    ["Tu publies un comparatif tiède pour ménager les sponsors. Il passe inaperçu.", { P: [1, 1, 0, 3] }],
    ["Tu favorises un sponsor sans le dire. Un confrère l'écrit, ton crédit prend un coup.", { $: "-s0.05", honnete: -3, repute: -4, P: [-1, -1, -3, 5] }]);
  t("sieste_au_bureau", "😴", "Défendre la sieste au travail", "Un congrès sur le sommeil, un auditorium plein, un orateur qui t'invite à plaider pour le repos des travailleurs.", [1, 2], [0.5, "charme"],
    ["Tu plaides avec humour, fais rire, convaincs. Une entreprise installe des fauteuils de sieste et t'invite à les inaugurer.", { $: "s0.15", bonheur: 4, repute: 4, P: [3, 5, 5, 2] }],
    ["Tu t'endors à moitié au milieu de ton discours. La salle applaudit en riant.", { bonheur: 3, repute: 1, P: [1, 3, 2, 1] }],
    ["Tu t'endors vraiment en coulisses. On te réveille sous l'œil d'une caméra amusée.", { bonheur: 1, repute: -1, P: [0, 1, 0, 2] }]);
  t("insomnie_voisin", "🌙", "Soigner l'insomnie d'un voisin", "Il ne dort plus depuis trois semaines, il te supplie de lui prêter ton oreiller d'expert.", [0, 2], [0.5, "bonte"],
    ["Tu lui prêtes ton oreiller et un conseil simple. Il dort comme un bébé, te remercie d'un panier de légumes.", { bonte: 2, bonheur: 4, P: [2, 4, 3, 1] }],
    ["Tu lui conseilles de consulter. Il te regarde, déçu, mais finit par y aller.", { P: [1, 2, 1, 2] }],
    ["Tu lui proposes de tester un matelas inconnu. Il se plaint du dos pendant un mois.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("salon_literie", "🏪", "Tenir un stand dans un salon", "Un salon de la literie, cent stands, un lit d'exposition et des visiteurs qui s'allongent par curiosité.", [1, 2], [0.5, "sociable"],
    ["Ton stand attire les foules. Tu fais dormir cent visiteurs en un jour, tu sors avec trois contrats.", { $: "s0.15", repute: 4, bonheur: 3, P: [3, 6, 4, 3] }],
    ["Ton stand reçoit quelques curieux. Tu t'ennuies avec élégance.", { P: [1, 2, 1, 2] }],
    ["Un visiteur ronfle sur ton lit pendant deux heures. Les autres visiteurs fuient.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("directeur_repos", "🛋️", "Prendre la direction d'un laboratoire du repos", "Dix testeurs, une salle de rêves, des machines étranges et une mission claire, faire dormir le monde.", [1, 2], [0.5, "ambition"],
    ["Tu diriges avec douceur. Le laboratoire obtient un label de qualité, tes testeurs t'adorent.", { $: "s0.4", bonheur: 5, repute: 4, P: [4, 5, 5, 2], promote: true, flag: { mat_labo: 7 } }],
    ["Tu diriges avec calme. Le laboratoire dort sur ses lauriers, au sens propre.", { $: "s0.1", P: [2, 3, 2, 2] }],
    ["Un fabricant te reproche une fuite d'informations. Tu t'excuses, tu bois une tisane, tu réfléchis.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("nuit_parfaite", "🌠", "Vivre la nuit parfaite", "Un lit inconnu, un oreiller de rêve, un silence total. Tu dors dix heures d'un seul bloc.", [1, 2], [0.4, "bonheur"],
    ["Tu te réveilles transformé. Ton rapport tient en trois mots, « j'ai tout compris ». Il devient un slogan.", { $: "s0.2", bonheur: 8, repute: 5, P: [3, 4, 6, 0] }],
    ["Tu dors très bien, sans révélation. Tu notes dix sur dix et vas déjeuner.", { bonheur: 4, P: [2, 2, 2, 0] }],
    ["Un réveil cassé sonne à trois heures. La nuit parfaite est une nuit parfaitement perturbée.", { bonheur: -2, P: [0, 0, 0, 2] }], { req: "mat_repos", w: 4 });
  t("fin_de_carriere_lit", "🌅", "Tester le dernier matelas", "Vingt ans de nuits en laboratoire. Un dernier modèle, une dernière étiquette, un oreiller qui s'appelle « Adieu ».", [2, 2], [0.6, "bonte"],
    ["Tu dors comme un loir. Tes collègues te réveillent avec un gâteau et un gong. Tu ris, ils pleurent.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu te réveilles à midi. Tes collègues t'ont laissé dormir, ils ont décoré le lit.", { bonheur: 6, P: [1, 3, 3, -1] }], { req: "mat_labo", w: 5 });
}

// ---------- Crieur public ----------
{
  const t = M("crieur_public");
  t("premier_cri", "📣", "Lancer ton premier cri", "La place du village, une cloche de cuivre, un parchemin plié en quatre et quarante passants qui font semblant de ne pas t'entendre.", [0, 1], [0.5, "sociable"],
    ["Ta voix résonne jusqu'à l'église. Les villageois s'arrêtent, sourient, applaudissent à la fin de l'annonce.", { $: "s0.03", bonheur: 3, repute: 2, P: [3, 4, 3, 1], flag: { crieur_voix: 4 } }],
    ["Ta voix tremble au début, puis se raffermit. Quelques passants s'arrêtent.", { P: [1, 2, 1, 2] }],
    ["Tu déchires le parchemin sur la première phrase. Tu improvises, le village rit, le maire aussi.", { bonheur: -1, P: [0, 1, 0, 3] }]);
  t("annonce_mariage", "💍", "Annoncer un mariage", "Deux familles rivales, une alliance inattendue, un ban à crier devant tout le monde.", [0, 2], [0.5, "charme"],
    ["Tu annonces avec solennité et un clin d'œil. Les deux familles se serrent la main, le village fait la fête.", { $: "s0.05", bonheur: 4, repute: 3, P: [3, 5, 4, 1] }],
    ["Tu annonces le ban. Un silence poli, une larme, un applaudissement tardif.", { P: [1, 2, 1, 1] }],
    ["Tu inverses les noms des mariés. Le village rit, les fiancés moins, tu te rattrapes avec un second cri.", { bonheur: -3, repute: -1, P: [0, 0, -1, 3] }]);
  t("mauvaise_nouvelle", "📜", "Crier une mauvaise nouvelle", "Une hausse de taxe sur le pain, un parchemin du seigneur, une foule qui t'accuse à moitié.", [0, 2], [0.55, "courage"],
    ["Tu annonces avec mesure, tu expliques, tu laisses le temps. Les villageois te remercient, l'orage passe.", { repute: 3, P: [3, 4, 3, 4] }],
    ["Tu annonces d'une voix neutre. Quelqu'un jette une pomme, mais elle te rate.", { P: [1, 1, 0, 4] }],
    ["Tu sautes un mot et la taxe semble doubler. La foule gronde, tu pars sous escorte.", { bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("concours_voix", "🎤", "Participer au concours des crieurs", "Cinquante crieurs, trois jours, des cloches de toutes tailles et un jury de villageois armés de gobelets.", [1, 2], [0.45, "sociable"],
    ["Tu remportes le concours. Ta voix résonne en légende, on te donne une cloche en or.", { $: "s0.2", repute: 6, bonheur: 6, P: [5, 5, 7, 2], flag: { crieur_voix: 7 } }],
    ["Tu termines troisième. Un bon rang, un bon dîner, un bon souvenir.", { $: "s0.03", repute: 2, P: [3, 3, 3, 2] }],
    ["Tu perds ta voix au milieu de l'épreuve. Tu mimes la fin, le jury s'amuse beaucoup.", { bonheur: -2, repute: 1, P: [1, 1, 1, 3] }]);
  t("histoire_vraie", "📖", "Raconter une histoire vraie", "Un vieux conte du village, une version édulcorée par le maire, une version vraie que tu connais.", [1, 2], [0.55, "honnete"],
    ["Tu racontes la vraie histoire avec respect. Les anciens pleurent, les jeunes apprennent, le maire sourit gêné.", { honnete: 3, repute: 4, bonheur: 4, P: [4, 4, 5, 2] }],
    ["Tu racontes la version officielle. Personne ne sait que tu en connais une autre.", { P: [1, 1, 0, 2] }],
    ["Tu racontes une version fantaisiste. Un historien du village te corrige devant tout le monde.", { bonheur: -2, repute: -2, P: [0, -1, -1, 4] }]);
  t("voyage_cries", "🚶", "Parcourir un royaume de village en village", "Sept jours de marche, quarante annonces, des auberges à la bonne humeur et un cheval qui boite.", [1, 2], [0.5, "courage"],
    ["Tu rentres avec une bourse bien garnie, une voix rauque, des amis dans chaque village. Le royaume t'a adopté.", { $: "s0.15", bonheur: 5, repute: 4, P: [3, 6, 4, 3], flag: { crieur_royaume: 6 } }],
    ["Tu rentres fatigué mais content. Tu as perdu un pied de chaussure et gagné un chapeau.", { P: [2, 3, 2, 3] }],
    ["Tu te perds dans un brouillard trois jours. Tu cries pour te faire retrouver, un berger t'entend.", { bonheur: -2, P: [1, 0, 0, 4] }]);
  t("voix_officielle", "👑", "Devenir la voix officielle du royaume", "Le roi te convoque, un trône, un manteau rouge, une cloche d'argent et une première annonce à crier devant mille sujets.", [2, 2], [0.5, "charme"],
    ["Tu annonces d'une voix de bronze. Mille sujets applaudissent, le roi te sourit, tu n'as jamais été si fier.", { $: "s0.5", repute: 6, bonheur: 7, P: [4, 6, 7, 2], promote: true }],
    ["Tu annonces avec émotion. Ton premier cri royal est plus calme que prévu, mais il porte.", { $: "s0.1", repute: 3, P: [3, 4, 4, 2] }],
    ["Tu éternues au milieu de la phrase. Le roi rit, la cour aussi, les sujets applaudissent par politesse.", { bonheur: 2, repute: 1, P: [1, 2, 1, 3] }], { req: "crieur_royaume", w: 6 });
  t("dernier_cri", "🔔", "Lancer ton dernier cri", "Une dernière annonce au pied de la tour, une cloche d'argent à rendre, un village qui s'est rassemblé en silence.", [2, 2], [0.6, "bonte"],
    ["Tu lances un dernier cri de tendresse. Le village reprend en chœur, la cloche tinte seule, tu souris.", { bonheur: 9, repute: 4, P: [2, 5, 5, -2] }], null,
    ["Tu perds ta voix dès les premiers mots. Le village crie à ta place, ta voix passe de génération en génération.", { bonheur: 7, P: [1, 4, 4, -1] }], { req: "crieur_voix", w: 6 });
  t("rumeur_enflee", "🗣️", "Étouffer une rumeur", "Un faux bruit court sur le boulanger. Il sera ruiné si tu n'interviens pas. Le village n'écoute que toi.", [0, 2], [0.5, "honnete"],
    ["Tu dénonces la rumeur d'une voix ferme, rappelles les faits. Le village s'excuse auprès du boulanger.", { honnete: 3, repute: 4, P: [3, 4, 4, 3] }],
    ["Tu en parles à quelques-uns. La rumeur s'éteint peu à peu, sans bruit.", { P: [1, 2, 1, 3] }],
    ["Tu ris de la rumeur sans la corriger. Elle enfle, le boulanger quitte le village.", { honnete: -2, bonheur: -3, repute: -2, P: [0, -1, -2, 5] }]);
}

// ---------- Plomberie et chauffage ----------
{
  const t = M("plombier");
  t("premier_siphon", "🚿", "Déboucher ton premier siphon", "Une salle de bain qui sent l'oubli, une cuvette pleine, un client qui se tient la tête à deux mains.", [0, 1], [0.5, "prudent"],
    ["Tu débouches sans éclabousser. Le client sourit, te tend un café, te demande ton numéro.", { $: "s0.03", repute: 2, P: [3, 3, 3, 3], flag: { plomb_main: 4 } }],
    ["Tu débouches avec deux seaux et une serpillière. Le client te regarde, résigné.", { P: [1, 1, 0, 3] }],
    ["Tu inondes la salle de bain. Le client t'aide à éponger en silence.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("fuite_nuit", "🌙", "Intervenir pour une fuite nocturne", "Deux heures du matin, une conduite éclatée, un client en caleçon et une cave qui se remplit.", [0, 3], [0.5, "courage"],
    ["Tu coupes l'eau en trois minutes, répares avant l'aube. Le client te paie en espèces et en gratitude.", { $: "s0.1", repute: 3, P: [4, 3, 4, 6] }],
    ["Tu coupes l'eau et reviens le matin. La cave est un peu mouillée.", { $: "s0.03", P: [2, 2, 1, 6] }],
    ["Tu te trompes de vanne. L'eau monte dans le salon, le client se met à prier.", { $: "-s0.08", bonheur: -4, repute: -3, P: [0, -1, -2, 8] }]);
  t("chaudiere_hiver", "🔥", "Réparer une chaudière en plein hiver", "Moins dix degrés, une famille avec un nouveau-né, une chaudière qui refuse de démarrer depuis trois jours.", [1, 3], [0.5, "intel"],
    ["Tu trouves la panne, une sonde défectueuse. La chaudière repart, la famille respire, le bébé aussi.", { $: "s0.1", bonte: 2, repute: 4, bonheur: 4, P: [5, 4, 5, 6] }],
    ["Tu proposes un chauffage de dépannage. La famille tient une nuit de plus.", { P: [2, 2, 2, 6] }],
    ["Tu changes la mauvaise pièce. La chaudière reste froide, tu reviens le lendemain, gêné.", { $: "-s0.03", bonheur: -3, repute: -2, P: [1, 0, -1, 7] }]);
  t("devis_salle_bain", "🛁", "Rénover une salle de bain", "Une salle de bain des années soixante-dix, des carreaux jaunes, un client qui veut tout changer en trois semaines.", [1, 3], [0.5, "creatif"],
    ["Tu proposes une rénovation équilibrée. Le client pleure en voyant la douche à l'italienne, il t'envoie dix voisins.", { $: "s0.2", repute: 4, P: [4, 4, 5, 4], flag: { plomb_confiance: 6 } }],
    ["Tu rénoves comme demandé, sans originalité. Le client est satisfait.", { $: "s0.08", P: [2, 2, 2, 3] }],
    ["Tu découvres une tuyauterie d'un autre âge sous les carreaux. Le budget explose, le client aussi.", { $: "-s0.1", bonheur: -3, P: [1, -1, -1, 7] }]);
  t("client_arnaque", "🕵️", "Dénoncer une arnaque", "Un faux plombier démarche des personnes âgées dans le quartier, avec des devis hors de prix. Tu l'as vu à l'œuvre.", [1, 3], [0.55, "honnete"],
    ["Tu préviens la police et les voisins. Le démarcheur est arrêté, ta réputation en sort grandie.", { honnete: 3, repute: 4, P: [3, 4, 5, 4] }],
    ["Tu informes quelques clients. Le faux plombier change de quartier.", { P: [1, 2, 1, 3] }],
    ["Tu ne dis rien. Une dame de quatre-vingts ans perd ses économies, tu l'apprends à la boulangerie.", { honnete: -2, bonheur: -5, repute: -3, P: [-1, -1, -2, 6] }]);
  t("normes_gaz", "📋", "Passer l'habilitation gaz", "Un examen théorique, un test pratique, un examinateur qui ne sourit jamais et des normes qui changent chaque année.", [1, 3], [0.5, "prudent"],
    ["Tu réussis l'habilitation sans faute. Ton patron te confie les chaudières à gaz, avec une prime.", { $: "s0.15", repute: 3, P: [5, 3, 4, 3], promote: true }],
    ["Tu réussis de peu. Tu étudies encore une semaine pour être sûr.", { P: [3, 1, 1, 3] }],
    ["Tu échoues à l'épreuve pratique. Tu reprends dans trois mois, vexé.", { bonheur: -4, P: [1, 0, 0, 4] }]);
  t("chantier_hotel", "🏨", "Équiper un hôtel entier", "Quatre-vingts chambres, quatre-vingts salles de bain, un planning serré et un directeur qui téléphone toutes les heures.", [2, 3], [0.5, "prudent"],
    ["Tu coordonnes ton équipe en chaîne. L'hôtel ouvre à l'heure, le directeur t'invite à dîner.", { $: "s0.3", repute: 4, P: [4, 5, 5, 6] }],
    ["Tu livres avec une semaine de retard. Le directeur grogne mais paie.", { $: "s0.1", P: [2, 3, 2, 7] }],
    ["Une malfaçon dans trois chambres inonde l'étage inférieur. Tu rembourses et recommences.", { $: "-s0.15", bonheur: -5, repute: -3, P: [0, -2, -2, 9] }]);
  t("patron_plomberie", "🏢", "Créer ton entreprise de plomberie", "Cinq camions, huit plombiers, un logiciel d'appels, une enseigne et une assurance qui coûte un loyer.", [2, 3], [0.5, "ambition"],
    ["Ton entreprise décolle, les contrats d'entretien tombent. Tu embauches un secrétaire et prends ton premier week-end.", { $: "s0.5", bonheur: 5, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { plomb_patron: 7 } }],
    ["Ton entreprise tient avec trois camions. Tu gardes la clef à molette à portée.", { $: "s0.08", P: [3, 3, 3, 5] }],
    ["Un employé commet une faute grave qui te coûte un client majeur. Tu le licencies, tu dors mal.", { $: "-s0.2", bonheur: -5, repute: -2, P: [0, -2, -1, 8] }]);
  t("transmission_plombier", "🧰", "Transmettre ton entreprise", "Quarante ans de tuyaux. Un chef d'équipe fidèle te propose de reprendre la boîte, un banquier hoche la tête.", [3, 3], [0.55, "bonte"],
    ["Tu cèdes l'entreprise à ton chef d'équipe, à un prix juste. Il t'offre une clef à molette gravée, tu pleures dans la camionnette.", { $: "s0.3", bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu vends à un groupe. L'entreprise change de logo, tu gardes le bonheur de ton tablier.", { $: "s0.6", bonheur: 2, P: [1, 2, 1, 1] }], { req: "plomb_patron", w: 6 });
}

// ---------- Électricité ----------
{
  const t = M("electricien");
  t("premier_tableau", "⚡", "Câbler ton premier tableau", "Un coffret gris, quarante fils de couleurs différentes, un chef de chantier qui compte tes erreurs.", [0, 1], [0.5, "prudent"],
    ["Ton tableau est un tableau de maître. Chaque fil est étiqueté, le contrôleur n'a rien à redire.", { $: "s0.03", repute: 2, P: [4, 3, 3, 3], flag: { elec_rigueur: 4 } }],
    ["Tu inverses deux disjoncteurs mais rectifies avant la mise sous tension. Le chef sourit à peine.", { P: [2, 1, 1, 4] }],
    ["Tu te prends une petite décharge. Tu pousses un cri, le chef rit, tu restes une heure sans parler.", { sante: -1, bonheur: -2, P: [0, 0, 0, 5] }]);
  t("panne_generale", "🌑", "Trouver la panne dans un immeuble", "Un immeuble de soixante lots plongé dans le noir, des habitants énervés, une nuit devant toi.", [0, 3], [0.5, "intel"],
    ["Tu remontes la panne à un compteur général, rétablis le courant en une heure. Les habitants t'applaudissent.", { $: "s0.08", repute: 3, P: [5, 3, 4, 5] }],
    ["Tu trouves la panne au petit matin, après trois heures de recherche. Les habitants dorment à moitié.", { P: [3, 2, 2, 6] }],
    ["Tu coupes le mauvais disjoncteur, plonges le voisinage dans le noir. L'immeuble en rit, pas toi.", { bonheur: -3, repute: -2, P: [0, 0, -2, 7] }]);
  t("norme_securite", "🛡️", "Refuser une installation dangereuse", "Un client veut une rallonge de cuisine bricolée, sans différentiel. Il dit « ça a toujours marché ».", [1, 3], [0.6, "honnete"],
    ["Tu refuses poliment, expliques le risque, proposes une installation sûre. Il râle, accepte, te remercie un an plus tard.", { honnete: 3, repute: 3, P: [4, 3, 4, 3], flag: { elec_rigueur: 6 } }],
    ["Tu fais le bricolage, le jour même. L'angoisse te reste jusqu'au prochain contrôle.", { honnete: -2, P: [1, 0, 0, 5] }],
    ["Tu installes tel quel. Un incendie éclate trois mois plus tard, l'assurance te cherche une faute.", { $: "-s0.3", honnete: -4, repute: -8, bonheur: -7, P: [-3, -3, -8, 10] }]);
  t("domotique", "🏠", "Installer une maison connectée", "Un chantier high-tech, des capteurs, des volets automatiques, un client qui veut piloter sa cave avec son téléphone.", [1, 3], [0.5, "intel"],
    ["Tu déploies le système avec rigueur. Le client rit en allumant sa cuisine d'un geste, il te recommande aux voisins.", { $: "s0.2", repute: 4, P: [5, 4, 5, 3], flag: { elec_domo: 6 } }],
    ["Tu installes avec deux bugs. Le client les résout avec une application.", { P: [3, 2, 2, 4] }],
    ["Le système se met à allumer toutes les lumières à trois heures du matin. Le client t'appelle, hagard.", { bonheur: -3, repute: -2, P: [1, 0, -1, 6] }]);
  t("chantier_nuit_elec", "🌙", "Intervenir sur une ligne sous tension", "Une ligne de moyenne tension, un orage qui s'éloigne, des habilitations spéciales et un chef d'équipe qui murmure ses consignes.", [1, 3], [0.5, "courage"],
    ["Tu suis la procédure à la lettre. Le courant est rétabli, l'équipe applaudit.", { $: "s0.1", repute: 3, P: [5, 4, 4, 8] }],
    ["Tu retardes l'intervention pour une vérification. Le courant revient avec deux heures de retard.", { P: [3, 2, 2, 7] }],
    ["Tu te brûles à l'avant-bras par un arc électrique. Trois semaines d'hôpital, une cicatrice, un sérieux avertissement.", { sante: -6, bonheur: -4, P: [1, 0, 0, 10] }]);
  t("recherche_incendie", "🔥", "Expertiser un incendie électrique", "Une maison brûlée, une famille en larmes, l'assureur qui soupçonne une installation défaillante.", [1, 3], [0.55, "honnete"],
    ["Tu analyses précisément l'origine du feu et fournis un rapport impartial. L'assurance paie, la famille te remercie.", { $: "s0.1", honnete: 3, repute: 4, P: [5, 3, 5, 6] }],
    ["Tu proposes un rapport prudent. Le litige se poursuit des mois entre les parties.", { P: [2, 1, 1, 6] }],
    ["Tu te trompes sur l'origine. Une contre-expertise t'oblige à rectifier, ta réputation s'en ressent.", { $: "-s0.1", repute: -4, bonheur: -4, P: [0, -2, -3, 8] }]);
  t("formation_apprenti_elec", "🧑‍🔧", "Former un apprenti prudent", "Un jeune qui doute de lui, qui lit chaque notice deux fois, qui t'arrête avant une bêtise.", [2, 3], [0.55, "bonte"],
    ["Tu lui apprends à garder la peur sans la subir. Il devient un excellent électricien, il t'envoie des cartes à Noël.", { bonte: 3, bonheur: 5, repute: 3, P: [3, 6, 4, 1] }],
    ["Tu lui donnes des tâches simples. Il apprend à son rythme, tu apprends la patience.", { P: [2, 3, 2, 2] }],
    ["Tu te moques de ses doutes. Il abandonne le métier, tu y repenses avec honte.", { bonheur: -4, repute: -1, P: [0, -1, -1, 4] }]);
  t("entreprise_electricite", "🏢", "Monter ton entreprise d'électricité", "Un camion, deux apprentis, un logo sur la portière et un contrat d'entretien avec trois copropriétés.", [2, 3], [0.5, "ambition"],
    ["Ton entreprise grandit. Tu décroches un grand chantier tertiaire, tu embauches six électriciens.", { $: "s0.5", bonheur: 5, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { elec_patron: 7 } }],
    ["Ton entreprise tient à petite taille. Les clients te sont fidèles, tu gardes un œil sur tout.", { $: "s0.08", P: [3, 3, 3, 5] }],
    ["Un employé laisse un défaut sur un chantier. L'incident te coûte un client majeur et une prime d'assurance.", { $: "-s0.2", bonheur: -5, repute: -3, P: [0, -2, -2, 9] }]);
  t("energie_verte", "🌞", "Passer aux énergies renouvelables", "Un marché qui s'ouvre, des panneaux, des bornes de recharge, des clients curieux et des formations à suivre.", [2, 3], [0.5, "intel"],
    ["Tu te formes et décroches les premiers chantiers. Ton entreprise s'impose dans la transition énergétique.", { $: "s0.3", repute: 5, bonheur: 4, P: [5, 5, 6, 3] }],
    ["Tu fais quelques installations de bornes. Un marché de niche, pour l'instant.", { $: "s0.05", P: [3, 2, 2, 3] }],
    ["Tu investis dans un matériel qui se révèle obsolète en deux ans. L'argent est perdu.", { $: "-s0.15", bonheur: -4, P: [1, -1, -1, 6] }], { req: "elec_domo", w: 6 });
  t("dernier_branchement", "🔌", "Débrancher une dernière fois", "Quarante ans de courant. Un dernier compteur, un petit chantier, le client t'attend avec du café.", [3, 3], [0.6, "bonte"],
    ["Tu rebranches le dernier fil. La lumière jaillit, le client applaudit, tu poses ton tournevis sans bruit.", { bonheur: 9, repute: 4, P: [2, 5, 4, -2] }], null,
    ["Tu cherches ta pince avant de la retrouver dans ta poche. Tu en ris, le client aussi.", { bonheur: 5, P: [1, 3, 3, 0] }], { req: "elec_rigueur", w: 6 });
}

// ---------- Menuiserie et ébénisterie ----------
{
  const t = M("menuisier");
  t("premier_assemblage", "🪚", "Faire ton premier assemblage à queue d'aronde", "Un morceau de chêne, un trait de scie, un ciseau à bois bien affûté et un maître qui garde ses remarques pour la fin.", [0, 1], [0.5, "prudent"],
    ["Ton assemblage s'emboîte à la main, sans jeu. Le maître passe son pouce dessus, hoche la tête.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 2], flag: { men_main: 4 } }],
    ["Ton assemblage a un jour d'un millimètre. Le maître te le fait refaire, patient.", { P: [2, 1, 1, 3] }],
    ["Tu fends la planche en frappant au maillet. Le maître soupire, tu cherches une autre planche.", { $: "-s0.02", bonheur: -3, P: [0, 0, -1, 4] }]);
  t("escalier_courbe", "🪜", "Construire un escalier courbe", "Un escalier hélicoïdal, vingt-deux marches, un propriétaire exigeant et un plan qui change tous les jours.", [1, 3], [0.5, "creatif"],
    ["Ton escalier est une sculpture. Les invités s'arrêtent pour le toucher, le propriétaire te le fait signer.", { $: "s0.2", repute: 5, bonheur: 4, P: [5, 4, 6, 3], flag: { men_chef_oeuvre: 6 } }],
    ["Ton escalier est solide et correct. Il fait son travail, sans fantaisie.", { P: [3, 2, 2, 2] }],
    ["Une marche craque dès le premier passage. Le propriétaire te le dit sans colère, avec une grande tristesse.", { $: "-s0.08", bonheur: -4, repute: -3, P: [1, -1, -2, 5] }]);
  t("restauration_meuble", "🪑", "Restaurer un meuble ancien", "Une commode Louis XV, des vernis jaunis, une marqueterie fragile, une héritière attendrie.", [1, 3], [0.5, "prudent"],
    ["Tu restaures avec patience, retrouves les couleurs d'origine. L'héritière pleure devant la commode, elle t'offre un thé.", { $: "s0.12", repute: 4, bonheur: 5, P: [5, 4, 5, 2] }],
    ["Tu restaures sobrement. Le meuble est propre, un peu muet.", { $: "s0.04", P: [3, 2, 2, 2] }],
    ["Tu ponces trop fort la marqueterie. Un morceau de nacre part, tu t'excuses en rougissant.", { $: "-s0.05", bonheur: -4, repute: -3, P: [0, -1, -2, 5] }]);
  t("bois_exotique", "🌳", "Refuser un bois interdit", "Un client veut une table en bois exotique protégé. Il propose le double du prix.", [1, 3], [0.6, "honnete"],
    ["Tu refuses poliment, proposes un bois certifié. Le client accepte, séduit par ton engagement.", { honnete: 3, repute: 3, P: [3, 3, 4, 3] }],
    ["Tu proposes une alternative à moitié enthousiaste. Le client choisit un autre menuisier.", { $: "-s0.05", P: [1, 0, 0, 3] }],
    ["Tu acceptes. Un contrôle des douanes saisit le bois, ton nom est dans un dossier.", { $: "-s0.3", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -7, 9] }]);
  t("atelier_incendie", "🔥", "Sauver ton atelier d'un début de feu", "Une poussière de bois, une étincelle de meuleuse, un coin de rabot qui prend feu.", [1, 3], [0.5, "courage"],
    ["Tu étouffes le feu avec une couverture, tu appelles les pompiers, tu sauves l'atelier. Il en reste une odeur et une leçon.", { $: "-s0.03", repute: 2, P: [3, 3, 3, 7] }],
    ["Tu éteins avec un extincteur, tu perds une demi-journée. Les pompiers valident ta réaction.", { P: [2, 1, 1, 7] }],
    ["Le feu gagne le stock de bois. L'atelier brûle à moitié, l'assurance te rembourse à demi.", { $: "-s0.3", bonheur: -7, P: [0, -2, -2, 10] }]);
  t("commande_exigeante", "🪵", "Réaliser un bureau sur mesure", "Un architecte veut un bureau de trois mètres en noyer massif, sans un clou, avec un tiroir secret.", [1, 3], [0.5, "creatif"],
    ["Tu livres le bureau avec son tiroir caché dans le plateau. L'architecte le montre à tous ses clients, tu reçois cinq commandes.", { $: "s0.2", repute: 5, P: [5, 5, 6, 3], flag: { men_chef_oeuvre: 7 } }],
    ["Tu livres un bureau honnête, sans tiroir secret. L'architecte accepte, un peu déçu.", { $: "s0.05", P: [2, 2, 2, 2] }],
    ["Le noyer travaille et le plateau se fend une semaine après la livraison. Tu refais tout à tes frais.", { $: "-s0.15", bonheur: -5, repute: -3, P: [1, -1, -2, 6] }]);
  t("atelier_ouverture", "🏠", "Ouvrir ton atelier", "Un garage reconverti, une scie à ruban d'occasion, un établi de ton grand-père et un panneau peint à la main.", [1, 3], [0.5, "ambition"],
    ["Ton atelier trouve sa clientèle en trois mois. Les voisins défilent, tu enchaînes les commandes de bibliothèques.", { $: "s0.3", bonheur: 6, repute: 4, P: [4, 5, 4, 4], promote: true, flag: { men_atelier: 7 } }],
    ["Ton atelier tient avec quelques fidèles. Tu travailles à ton rythme.", { $: "s0.05", bonheur: 3, P: [3, 3, 2, 4] }],
    ["Les premiers mois sont silencieux. Tu vis sur tes économies et apprends à faire des cadres.", { $: "-s0.2", bonheur: -4, P: [1, -1, 0, 7] }]);
  t("concours_ebeniste", "🏆", "Participer à un concours d'ébénisterie", "Une commode de marqueterie, quatre mois de travail, un jury de maîtres artisans.", [2, 3], [0.45, "creatif"],
    ["Ta commode remporte le premier prix. Elle trône dans un musée, ton nom est cité dans les revues.", { $: "s0.4", repute: 8, bonheur: 7, P: [6, 4, 8, 3], flag: { men_chef_oeuvre: 8 } }],
    ["Ta commode obtient une mention. Tu repars avec un diplôme et un goût de revanche.", { $: "s0.05", repute: 3, P: [4, 3, 4, 3] }],
    ["Un tiroir coince à la présentation. Le jury sourit avec bienveillance, tu rentres déçu.", { bonheur: -4, P: [2, 0, 0, 5] }]);
  t("maitre_ebeniste", "👑", "Être reconnu maître ébéniste", "Un titre, une école, des élèves, une commande pour un palais.", [3, 3], [0.5, "creatif"],
    ["Tu meubles un palais, transmets à dix élèves, tes œuvres sont exposées. Le monde du bois te salue.", { $: "s1", repute: 8, bonheur: 8, P: [5, 6, 9, 3], promote: true }],
    ["Tu continues à travailler dans ton atelier, sans éclat. Tes élèves sont ta plus belle œuvre.", { $: "s0.3", bonheur: 6, P: [3, 5, 5, 2] }],
    ["Un différend avec un client célèbre fait la une d'un magazine. Tu t'expliques en vain.", { repute: -4, bonheur: -4, P: [1, -1, -2, 6] }], { req: "men_chef_oeuvre", w: 6 });
  t("dernier_meuble", "🪑", "Fabriquer ton dernier meuble", "Une chaise, simple, pour ta petite-fille. Quarante ans d'atelier tiennent dans ses quatre pieds.", [3, 3], [0.6, "bonte"],
    ["Tu poses la dernière cheville. Ta petite-fille s'assoit, balance les jambes, te regarde avec ses grands yeux. Tu y vois tout.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu oublies de poncer un pied. Elle te le fait remarquer en riant, tu reprends le papier de verre jusqu'à la nuit.", { bonheur: 5, P: [1, 3, 2, 0] }], { req: "men_main", w: 6 });
}

// ---------- Boulangerie ----------
{
  const t = M("boulanger");
  t("premiere_fournee", "🥖", "Sortir ta première fournée", "Trois heures du matin, un pétrin qui ronronne, un four à bois qui crépite et une baguette qui doit être dorée à point.", [0, 1], [0.5, "prudent"],
    ["Tes baguettes sortent dorées, croustillantes, sonores. Le patron en casse une, hume, se tait. C'est une victoire.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 3], flag: { boul_main: 4 } }],
    ["Tes baguettes sont un peu pâles. Le patron en mange une avec le sourire et te dit de les laisser cuire plus longtemps.", { P: [2, 1, 1, 3] }],
    ["Tu oublies d'enfourner la deuxième plaque. Un client frappe à la porte, le pain n'est pas prêt, il repart.", { bonheur: -3, repute: -2, P: [0, 0, -2, 5] }]);
  t("levain_mort", "🫙", "Sauver ton levain", "Un levain de dix ans, un week-end de canicule, un frigo qui tombe en panne et un pétrin sans vie.", [0, 3], [0.5, "prudent"],
    ["Tu le ranimes à la farine et au miel. Il repart, plus pétillant qu'avant. Tes clients goûtent la différence.", { repute: 3, bonheur: 3, P: [4, 3, 4, 4], flag: { boul_levain: 6 } }],
    ["Tu le sauves à moitié. Le levain est vivant mais capricieux, tes pains sont irréguliers un mois.", { P: [2, 1, 1, 5] }],
    ["Le levain meurt. Tu repars de zéro, tes clients patientent avec des pains plus fades.", { bonheur: -5, repute: -2, P: [0, -1, -1, 6] }]);
  t("client_fidele", "🧓", "Servir un client qui vient chaque matin", "Un vieux monsieur qui vient à sept heures, demande une demi-baguette bien cuite et te raconte sa vie.", [0, 3], [0.55, "bonte"],
    ["Tu gardes sa baguette de côté, tu l'écoutes. Il te laisse un mot touchant le jour de sa retraite.", { bonte: 2, bonheur: 4, repute: 2, P: [2, 4, 3, 1] }],
    ["Tu le sers vite, tu as la queue derrière. Il hoche la tête, un peu triste.", { P: [1, 1, 0, 2] }],
    ["Tu oublies sa baguette bien cuite. Il revient le lendemain, silencieux, tu lui offres la suivante.", { bonheur: -2, P: [0, 0, -1, 2] }]);
  t("concours_baguette", "🏆", "Participer au concours de la meilleure baguette", "Cent boulangers, un jury sévère, une baguette à présenter sous le regard du maire.", [1, 3], [0.45, "creatif"],
    ["Ta baguette remporte le prix de ta ville. La boulangerie fournit l'Élysée pendant un an.", { $: "s0.3", repute: 8, bonheur: 7, P: [5, 5, 8, 3], flag: { boul_titre: 7 }, pub: "📣 $nom remporte le concours de la meilleure baguette." }],
    ["Tu termines dans les dix premiers. La clientèle augmente doucement, tu es heureux.", { $: "s0.05", repute: 3, P: [4, 3, 4, 3] }],
    ["Ta baguette s'affaisse au refroidissement. Le jury note, tu rentres chez toi en rongeant ton frein.", { bonheur: -4, P: [2, 0, 0, 5] }]);
  t("farine_cher", "🌾", "Absorber une flambée du prix de la farine", "Le blé double en trois mois. Un fournisseur propose un contrat à prix fixe, mais engageant.", [1, 3], [0.5, "prudent"],
    ["Tu signes un contrat à prix fixe avec un meunier local. Tu traverses la crise sans augmenter tes prix.", { $: "s0.05", repute: 3, P: [3, 4, 4, 5] }],
    ["Tu augmentes le prix de la baguette de cinq centimes. Les clients râlent, puis s'y font.", { P: [1, 1, 1, 6] }],
    ["Tu négocies mal. Tu perds de l'argent chaque jour pendant six mois.", { $: "-s0.2", bonheur: -5, P: [0, -1, -1, 8] }]);
  t("travail_nuit", "🌙", "Tenir le rythme de nuit", "Dix ans de réveils à deux heures. Ton corps te le fait remarquer, ta famille aussi.", [1, 3], [0.55, "prudent"],
    ["Tu réorganises ton emploi du temps, embauches un apprenti de nuit. Tu retrouves un souffle et des soirées.", { $: "-s0.03", sante: 2, bonheur: 5, P: [3, 3, 2, 2] }],
    ["Tu continues comme avant, avec une sieste à quatorze heures. Tu tiens, doucement.", { sante: -1, P: [1, 1, 1, 5] }],
    ["Tu t'effondres derrière le comptoir un matin. Une semaine d'arrêt, un médecin sévère.", { sante: -4, bonheur: -4, P: [0, -1, -1, 7] }]);
  t("boulangerie_reprise", "🏠", "Reprendre une boulangerie", "Une boutique de village, un four centenaire, un boulanger qui part à la retraite sans repreneur.", [2, 3], [0.5, "ambition"],
    ["Tu reprends, rafraîchis la devanture, gardes les recettes. Le village te rend sa fidélité au centuple.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 4], promote: true, flag: { boul_maison: 7 } }],
    ["Tu reprends avec un lourd prêt. Les premiers mois sont durs, tu tiens grâce aux habitués.", { $: "s0.03", P: [3, 3, 3, 6] }],
    ["Le four tombe en panne en pleine semaine de fêtes. La réparation te coûte une année de marge.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("pain_special", "🌿", "Lancer un pain bio", "Une farine ancienne, un levain particulier, un pain que tu as rêvé trois ans et que tu hésites à vendre.", [2, 3], [0.5, "creatif"],
    ["Le pain devient la star de la boulangerie. Les clients viennent de trois communes, tu manques de farine le samedi.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3] }],
    ["Le pain trouve un petit public. Quelques fidèles le réclament chaque dimanche.", { $: "s0.03", P: [3, 3, 3, 2] }],
    ["Le pain se vend mal. Tu en donnes la moitié aux associations, tu en retiens la leçon.", { $: "-s0.05", bonheur: -2, P: [2, 0, 0, 4] }], { req: "boul_levain", w: 6 });
  t("meilleur_ouvrier_baguette", "👑", "Être sacré Meilleur Ouvrier de la baguette", "Un titre national, un col tricolore, trois jours de concours et un four qui chauffe sous les caméras.", [3, 3], [0.4, "creatif"],
    ["Tu remportes le titre. Tu portes le col tricolore, ta boulangerie ne désemplit plus, tu pleures dans les bras de ton patron.", { $: "s1", repute: 9, bonheur: 9, P: [6, 5, 9, 3], promote: true, pub: "📣 $nom est sacré Meilleur Ouvrier de France boulanger." }],
    ["Tu termines deuxième. Tu rentres avec un beau diplôme et l'envie de recommencer.", { $: "s0.1", repute: 3, P: [4, 3, 4, 4] }],
    ["Ton four est mal réglé le jour du concours. Tes baguettes brûlent, tu sors en silence.", { bonheur: -6, P: [2, 0, 0, 7] }], { req: "boul_titre", w: 6 });
  t("derniere_fournee", "🔔", "Sortir ta dernière fournée", "Quarante ans de nuits dans la farine. Une dernière fournée, un apprenti qui prend ta place, un village qui fait la queue dès six heures.", [3, 3], [0.6, "bonte"],
    ["Tu sors la fournée dorée. Les habitants applaudissent, l'apprenti t'embrasse, tu rentres dormir pour la première fois un matin.", { bonheur: 9, repute: 4, P: [2, 5, 5, -2] }], null,
    ["Tu sors la fournée un peu trop cuite. Les habitants la mangent avec dévotion, c'est le meilleur pain que tu aies jamais raté.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "boul_maison", w: 6 });
}

// ---------- Boucherie ----------
{
  const t = M("boucher");
  t("premiere_decoupe", "🔪", "Réussir ta première découpe", "Une épaule d'agneau, un couteau bien aiguisé, un patron silencieux et un morceau à débiter avec élégance.", [0, 1], [0.5, "prudent"],
    ["Tes gestes sont nets, ton morceau parfait. Le patron te regarde, note, hoche la tête, tu respires enfin.", { $: "s0.03", repute: 2, P: [4, 3, 3, 3], flag: { bouch_main: 4 } }],
    ["Tu gâches un peu de viande mais tu t'en sors honorablement. Le patron te montre le bon geste.", { P: [2, 1, 1, 3] }],
    ["Tu te coupes le doigt. Un pansement, trois jours d'arrêt, un respect nouveau pour la lame.", { sante: -2, P: [0, 0, 0, 5] }]);
  t("client_cuisson", "🥩", "Conseiller un client sur une cuisson", "Un homme veut un rôti pour douze personnes, il n'a jamais cuisiné de sa vie et il a peur de rater.", [0, 3], [0.55, "charme"],
    ["Tu lui expliques chaque étape, lui prépares le rôti, lui prêtes une sonde. Le dîner est un triomphe, il revient te le raconter.", { bonte: 2, repute: 3, P: [3, 4, 4, 2], flag: { bouch_conseil: 5 } }],
    ["Tu lui donnes une fiche de cuisson. Il repart avec une feuille et une pointe d'inquiétude.", { P: [1, 1, 1, 2] }],
    ["Tu lui conseilles trop long. Le rôti est trop cuit, il revient, ronchon.", { bonheur: -2, repute: -1, P: [0, 0, -1, 3] }]);
  t("fournisseur_viande", "🐄", "Choisir un éleveur", "Un éleveur local propose un bœuf d'exception, mais cher. Le grossiste offre un prix doux et une qualité moyenne.", [1, 3], [0.55, "honnete"],
    ["Tu choisis l'éleveur, expliques ton choix à tes clients. Ils paient un peu plus, goûtent la différence, s'en souviennent.", { $: "s0.1", repute: 4, P: [4, 4, 5, 3], flag: { bouch_eleveur: 6 } }],
    ["Tu panaches les deux. Le résultat est correct, la clientèle ne sait rien.", { P: [2, 2, 1, 3] }],
    ["Tu choisis le grossiste. Un client trouve la viande tendre mais sans âme, il le dit à ses voisins.", { $: "s0.05", repute: -2, P: [1, 0, -1, 4] }]);
  t("fete_barbecue", "🔥", "Tenir le rush de l'été", "Samedi, quatorze heures, une file de trente personnes qui veulent des merguez, des côtes d'agneau et des brochettes.", [1, 3], [0.5, "courage"],
    ["Tu organises la file, trois bras sur l'étal, un sourire pour chaque client. Tu vends tout en deux heures.", { $: "s0.15", repute: 3, P: [3, 5, 4, 7] }],
    ["Tu tiens le rythme avec un peu de retard. Les clients râlent à moitié, mangent avec appétit.", { $: "s0.05", P: [2, 2, 2, 7] }],
    ["Tu te trompes sur une commande de traiteur. Un anniversaire se retrouve sans viande, le client te le reproche.", { $: "-s0.05", bonheur: -3, repute: -3, P: [0, -1, -2, 8] }]);
  t("normes_hygiene_bouch", "🧼", "Passer l'inspection sanitaire", "Un inspecteur, un thermomètre, une chambre froide à ouvrir et un carnet de traçabilité à présenter.", [1, 3], [0.55, "prudent"],
    ["Tout est irréprochable. L'inspecteur laisse un mot élogieux sur le registre, ta boutique passe en vitrine.", { repute: 3, P: [3, 3, 4, 3] }],
    ["Une remarque mineure. Tu corriges dans la semaine.", { P: [1, 1, 1, 4] }],
    ["Un défaut de traçabilité est relevé. Une amende et un contrôle supplémentaire plombent le mois.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -1, -2, 7] }]);
  t("vegetarisme_clients", "🥬", "Faire face à la mode végétarienne", "Un nouveau commerce végétarien ouvre en face, tes clients te disent qu'ils réduisent la viande.", [1, 3], [0.5, "creatif"],
    ["Tu proposes une gamme de plats cuisinés, des légumes locaux, des conseils. Ta clientèle reste fidèle et se diversifie.", { $: "s0.1", repute: 3, P: [3, 4, 4, 4] }],
    ["Tu ne changes rien. Ta clientèle baisse doucement, de dix pour cent en un an.", { $: "-s0.08", P: [1, 0, 0, 5] }],
    ["Tu critiques publiquement tes concurrents. La presse s'en saisit, ton image se fige.", { bonheur: -2, repute: -4, P: [0, -1, -3, 6] }]);
  t("boucherie_reprise", "🏠", "Reprendre la boucherie du quartier", "Le vieux boucher part à la retraite, ses clients sont tes habitués, son étal est un monument.", [2, 3], [0.5, "ambition"],
    ["Tu reprends, gardes l'esprit de la maison, ajoutes une rôtisserie. Le quartier t'adopte, la file déborde sur le trottoir.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 4], promote: true, flag: { bouch_maison: 7 } }],
    ["Tu reprends avec un gros prêt. Tu travailles soixante heures par semaine, sans te plaindre.", { $: "s0.03", P: [3, 3, 3, 6] }],
    ["Un contrôle sanitaire te vise le premier mois. Le quartier te regarde avec méfiance.", { $: "-s0.15", bonheur: -5, repute: -3, P: [0, -1, -2, 8] }]);
  t("concours_boucher", "🏆", "Passer le concours du meilleur boucher", "Un jury de maîtres, un morceau mystère à découper en une heure, un public qui retient son souffle.", [2, 3], [0.45, "prudent"],
    ["Tu remportes le titre. Tes gestes sont cités en exemple, ta boucherie reçoit les chefs étoilés de la région.", { $: "s0.3", repute: 8, bonheur: 6, P: [6, 4, 8, 3], flag: { bouch_titre: 7 } }],
    ["Tu termines sur le podium. Un joli diplôme, une belle histoire.", { $: "s0.05", repute: 3, P: [4, 3, 4, 3] }],
    ["Un coup de couteau dérape en finale. Tu rends un morceau décevant, le jury note sans un mot.", { bonheur: -5, P: [2, 0, 0, 5] }]);
  t("roi_cote_boeuf", "👑", "Régner sur la côte de bœuf", "Ta boucherie fournit les meilleurs restaurants de la région, ton nom est gravé sur la façade.", [3, 3], [0.5, "creatif"],
    ["Tu deviens la référence de la côte de bœuf. Les chefs étoilés te passent commande, ta boutique est un lieu de pèlerinage.", { $: "s1", repute: 8, bonheur: 7, P: [5, 6, 9, 3], promote: true }],
    ["Tu continues à servir ta clientèle avec rigueur. Le titre est modeste, l'honneur est entier.", { $: "s0.3", bonheur: 5, P: [3, 4, 4, 2] }],
    ["Un scandale sur la viande de ton fournisseur t'éclabousse. Tu t'expliques, la clientèle revient doucement.", { $: "-s0.2", repute: -5, bonheur: -5, P: [0, -2, -3, 8] }], { req: "bouch_titre", w: 6 });
}

// ---------- Fleuristerie ----------
{
  const t = M("fleuriste");
  t("premier_bouquet", "💐", "Composer ton premier bouquet", "Des pivoines, du feuillage, du raphia, une cliente qui hésite entre rose et blanc.", [0, 1], [0.5, "creatif"],
    ["Ton bouquet est aérien, plein de nuances. La cliente sourit, pose la main dessus, achète deux autres.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 2], flag: { fleur_oeil: 4 } }],
    ["Ton bouquet est correct, un peu serré. La cliente le prend poliment.", { P: [2, 1, 1, 2] }],
    ["Tu piques ton doigt sur une épine, saignes sur un ruban. La cliente n'a rien vu, tu gardes le bouquet.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("saint_valentin", "🌹", "Tenir le rush de la Saint-Valentin", "Trois cents bouquets en une journée, des roses importées qui n'arrivent pas, un téléphone qui ne s'arrête pas.", [0, 3], [0.5, "courage"],
    ["Tu organises une chaîne de montage, livres tous les bouquets à l'heure. Vingt clients te serrent la main, ton stock est vide.", { $: "s0.2", repute: 3, bonheur: 4, P: [3, 5, 4, 7] }],
    ["Tu livres avec des retards et quelques excuses. Les clients te pardonnent.", { $: "s0.05", P: [2, 2, 2, 8] }],
    ["Tu te trompes de bouquet sur une commande importante. Un mari reçoit les fleurs destinées à une autre.", { bonheur: -4, repute: -3, P: [0, -1, -2, 9] }]);
  t("mariage_floral", "💍", "Décorer un mariage", "Une salle de bal, deux cents invités, un thème champêtre et une mariée qui adore les glycines.", [1, 3], [0.5, "creatif"],
    ["Tu transformes la salle en jardin suspendu. Les invités te félicitent, la mariée pleure, ton carnet se remplit.", { $: "s0.25", repute: 5, bonheur: 5, P: [5, 5, 6, 4], flag: { fleur_mariage: 6 } }],
    ["Tu décores avec soin, sans éclat. La mariée est contente, le budget aussi.", { $: "s0.08", P: [3, 3, 3, 4] }],
    ["Les glycines fanent en trois heures dans la chaleur. Tu les remplaces par des feuillages en urgence.", { bonheur: -3, repute: -2, P: [1, 0, -1, 7] }]);
  t("enterrement_deuil", "🕊️", "Composer une gerbe pour un enterrement", "Une famille en larmes, un défunt aimé, des souhaits à peine audibles et une cérémonie dans deux heures.", [0, 3], [0.55, "bonte"],
    ["Tu composes une gerbe simple, de jasmin et de roses blanches. La famille te remercie en silence, les yeux humides.", { bonte: 2, repute: 3, bonheur: 2, P: [3, 4, 4, 3] }],
    ["Tu composes avec les fleurs disponibles. La gerbe est correcte, la famille n'y prête pas attention.", { P: [1, 1, 1, 3] }],
    ["Tu inverses le nom sur le ruban. La famille s'en aperçoit à l'église, elle te pardonne, toi pas.", { bonheur: -4, repute: -2, P: [0, -1, -2, 6] }]);
  t("fournisseur_fleurs", "🚚", "Gérer une livraison abîmée", "Un camion de roses arrive avec une chaîne du froid cassée. La moitié du stock penche déjà.", [1, 3], [0.55, "honnete"],
    ["Tu documentes tout, négocies un avoir, sauves ce qui peut l'être. Tu ne perds pas ta semaine.", { $: "s0.03", repute: 2, P: [3, 3, 3, 5] }],
    ["Tu jettes la moitié du stock, absorbes la perte. Tu te promets de changer de fournisseur.", { $: "-s0.08", P: [1, 0, 0, 6] }],
    ["Tu vends les fleurs fatiguées en bouquets rapides. Un client les rapporte, indigné.", { $: "-s0.03", honnete: -2, repute: -3, bonheur: -3, P: [0, -1, -2, 6] }]);
  t("fleuriste_concours", "🏆", "Participer au concours du meilleur fleuriste", "Un décor à composer en trois heures, des fleurs imposées, un jury qui regarde chaque tige.", [1, 3], [0.45, "creatif"],
    ["Ta composition remporte le prix. Elle est exposée dans un hall d'hôtel, ton nom circule parmi les décorateurs.", { $: "s0.2", repute: 7, bonheur: 6, P: [6, 4, 7, 3], flag: { fleur_prix: 7 } }],
    ["Tu termines dans les cinq premiers. Tu repars avec un bon diplôme et une belle gerbe de compliments.", { $: "s0.03", repute: 3, P: [4, 3, 3, 3] }],
    ["Ton vase se renverse en pleine épreuve. Le jury sourit, tu rassembles les fleurs à genoux.", { bonheur: -3, P: [2, 0, 0, 5] }]);
  t("boutique_ouverture_fleur", "🌸", "Ouvrir ta boutique de fleurs", "Une vitrine de fleurs fraîches, une odeur de terre mouillée, un loyer et une clientèle à bâtir.", [2, 3], [0.5, "ambition"],
    ["Ta boutique devient le rendez-vous du quartier. Les habitués viennent chaque semaine, les entreprises t'abonnent.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 4], promote: true, flag: { fleur_boutique: 7 } }],
    ["Ta boutique tient avec ses habitués. Tu travailles beaucoup, tu ris souvent.", { $: "s0.05", bonheur: 3, P: [3, 3, 3, 5] }],
    ["Un été caniculaire fait faner la moitié du stock. La banque appelle.", { $: "-s0.2", bonheur: -5, P: [1, -1, -1, 8] }]);
  t("chantier_hotel_fleur", "🏨", "Décorer un grand hôtel", "Cent bouquets par semaine, un hall à habiller, un directeur exigeant et un thème qui change chaque saison.", [2, 3], [0.5, "creatif"],
    ["Ton hall devient une signature. Les clients photographient, le directeur renouvelle ton contrat pour trois ans.", { $: "s0.4", repute: 5, P: [5, 5, 6, 4] }],
    ["Tu décores avec rigueur. Le directeur est content, sans enthousiasme.", { $: "s0.1", P: [3, 3, 3, 4] }],
    ["Une rose pique un client. L'incident prend une ampleur absurde, tu perds le contrat.", { $: "-s0.15", bonheur: -3, repute: -3, P: [0, -1, -2, 7] }], { req: "fleur_boutique", w: 6 });
  t("mariage_royal_fleurs", "👑", "Décorer un mariage royal", "Cinq mille fleurs, une cathédrale, trois jours de montage et un cortège de carrosses.", [3, 3], [0.4, "creatif"],
    ["Tu transformes la cathédrale en forêt enchantée. Le monde entier t'admire, la presse parle de toi comme d'un poète.", { $: "s1.5", repute: 9, bonheur: 8, P: [6, 6, 10, 4], promote: true, pub: "📣 $nom décore un mariage royal." }],
    ["Tu décores avec splendeur. Le mariage est un succès, ton nom reste discret.", { $: "s0.3", repute: 3, P: [4, 4, 4, 4] }],
    ["Une fleur tombe du carrosse sous l'objectif. Les journaux en font une plaisanterie dont tu te remets lentement.", { bonheur: -3, repute: -2, P: [1, -1, -1, 6] }], { req: "fleur_mariage", w: 6 });
}

// ---------- Mécanique automobile ----------
{
  const t = M("mecano");
  t("premiere_vidange", "🛢️", "Faire ta première vidange", "Une vieille berline, un bouchon de carter récalcitrant, une cuve qui déborde et un patron qui t'observe.", [0, 1], [0.5, "prudent"],
    ["Tu changes l'huile et le filtre sans une goutte au sol. Le patron hoche la tête, rend la voiture au client.", { $: "s0.03", repute: 2, P: [4, 3, 3, 3], flag: { meca_main: 4 } }],
    ["Tu renverses un peu d'huile, essuies à la hâte. Le patron te donne la serpillière, sans un mot.", { P: [2, 1, 1, 3] }],
    ["Tu oublies de remettre le bouchon. Le client fait cinq cents mètres et appelle, paniqué.", { $: "-s0.05", bonheur: -4, repute: -3, P: [0, 0, -2, 6] }]);
  t("panne_introuvable", "🔍", "Trouver une panne introuvable", "Une voiture qui cale par intermittence, trois garages visités, un client agacé et une valise de diagnostic inutile.", [0, 3], [0.5, "intel"],
    ["Tu trouves la panne, un faux contact dans un faisceau. Le client est stupéfait, les autres garages aussi.", { $: "s0.08", repute: 4, P: [5, 3, 5, 4], flag: { meca_flair: 6 } }],
    ["Tu changes trois pièces avant de trouver la bonne. Le client paie la note sans sourire.", { P: [2, 1, 1, 5] }],
    ["Tu abandonnes. Le client repart, la voiture cale encore, il dit du mal de ton garage.", { bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("controle_technique", "✔️", "Préparer une voiture au contrôle technique", "Une vieille voiture, dix défauts mineurs, trois majeurs, un client qui veut l'avoir ce soir.", [1, 3], [0.55, "honnete"],
    ["Tu répares ce qui est réparable, expliques le reste. La voiture passe le contrôle, le client te remercie de ta franchise.", { $: "s0.1", honnete: 2, repute: 3, P: [3, 3, 4, 3] }],
    ["Tu bricoles les défauts les plus visibles. La voiture passe de justesse, tu as des remords.", { honnete: -1, P: [1, 0, 0, 4] }],
    ["Tu signes un certificat complaisant. Un accident survient, l'enquête te rattrape.", { $: "-s0.3", honnete: -5, repute: -8, bonheur: -7, P: [-3, -3, -8, 10], fire: true }]);
  t("voiture_collection", "🚗", "Restaurer une voiture de collection", "Une Citroën DS de 1968, un moteur à refaire, des pièces introuvables et un propriétaire très ému.", [1, 3], [0.5, "creatif"],
    ["Tu retrouves chaque pièce, restaures la DS avec amour. Le propriétaire pleure en la voyant rouler, elle remporte un concours.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { meca_collec: 7 } }],
    ["Tu restaures honnêtement, avec quelques pièces modernes. Le propriétaire est content, un peu nostalgique.", { $: "s0.08", P: [3, 2, 3, 3] }],
    ["Tu perds une pièce rare lors du démontage. Il faut la faire refaire en Allemagne, la facture vous fait sourire jaune.", { $: "-s0.1", bonheur: -4, P: [1, -1, -1, 6] }]);
  t("client_arnaque_meca", "😠", "Gérer un client de mauvaise foi", "Un client refuse de payer une réparation qu'il a demandée et conteste chaque ligne de la facture.", [1, 3], [0.5, "charme"],
    ["Tu lui montres les pièces remplacées, expliques le travail. Il comprend et paie, un peu gêné.", { $: "s0.05", repute: 2, P: [2, 3, 2, 3] }],
    ["Tu consens un geste commercial. Il paie, tu perds un peu d'argent et beaucoup de patience.", { $: "-s0.03", P: [1, 1, 0, 4] }],
    ["Tu retiens sa voiture jusqu'au paiement. Il appelle la police, l'affaire fait un petit bruit.", { $: "-s0.05", bonheur: -3, repute: -3, P: [0, -1, -2, 7] }]);
  t("voiture_electrique", "🔋", "Te former à l'électrique", "Un moteur sans huile, des batteries haute tension, une habilitation à passer et des clients qui t'interrogent.", [1, 3], [0.5, "intel"],
    ["Tu passes l'habilitation, répares tes premières électriques. Ton garage devient une référence locale.", { $: "s0.2", repute: 4, P: [5, 4, 5, 3], flag: { meca_elec: 6 } }],
    ["Tu te formes à moitié, tu proposes des services simples. Tu apprends en répondant à tes clients.", { P: [3, 2, 2, 3] }],
    ["Tu touches un câble sans consignation. La décharge te laisse un souvenir, une peur et une cicatrice.", { sante: -4, bonheur: -3, P: [1, 0, 0, 8] }]);
  t("garage_reprise", "🏢", "Reprendre un garage", "Un garage de quartier, six salariés, un parc de clients fidèles et un vieux patron qui part sans regret.", [2, 3], [0.5, "ambition"],
    ["Tu reprends et modernises. Les clients restent, les entreprises du coin te confient leurs flottes.", { $: "s0.4", bonheur: 5, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { meca_patron: 7 } }],
    ["Tu reprends avec prudence. Rien ne change, tout fonctionne.", { $: "s0.05", P: [3, 3, 3, 4] }],
    ["Tu découvres des dettes cachées. Tu mets six mois à les éponger, ton sourire aussi.", { $: "-s0.25", bonheur: -6, P: [0, -2, -1, 9] }]);
  t("course_rally_meca", "🏁", "Préparer une voiture de course", "Un rallye amateur, une Peugeot préparée à la main, un pilote ami et deux nuits pour tout régler.", [2, 3], [0.5, "intel"],
    ["La voiture tient tout le rallye. Ton ami finit sur le podium, vous fêtez toute la nuit autour d'une clef à molette.", { $: "s0.1", repute: 4, bonheur: 5, P: [5, 5, 5, 4] }],
    ["La voiture tient jusqu'au dernier spécial, puis s'arrête. Vous poussez jusqu'à la ligne, riant.", { bonheur: 3, P: [3, 3, 2, 4] }],
    ["Un roulement lâche en pleine spéciale. La voiture est détruite, ton ami s'en sort miraculeusement.", { $: "-s0.15", bonheur: -6, P: [1, -1, -1, 9] }], { req: "meca_flair", w: 6 });
  t("patron_garage_dernier", "🔧", "Transmettre ton garage", "Quarante ans d'huile et de clés, un fils qui hésite, un chef d'atelier qui rêve de reprendre.", [3, 3], [0.55, "bonte"],
    ["Tu cèdes ton garage à ton chef d'atelier. Il t'offre la clef de la fosse, tu reviens chaque jeudi t'asseoir sur le tabouret.", { $: "s0.3", bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu vends à un groupe. Le garage change d'enseigne, tu gardes le tournevis de ton père.", { $: "s0.6", bonheur: 1, P: [1, 1, 1, 1] }], { req: "meca_patron", w: 6 });
}

// ---------- Courrier et colis ----------
{
  const t = M("facteur");
  t("premiere_tournee", "📮", "Faire ta première tournée", "Un vélo électrique, une sacoche de courrier, trois cents boîtes aux lettres et un chien qui te regarde avec intérêt.", [0, 1], [0.5, "prudent"],
    ["Tu termines ta tournée avec une heure d'avance. Les habitants te saluent, les chiens aussi.", { $: "s0.03", repute: 2, P: [3, 3, 3, 3], flag: { fact_aime: 4 } }],
    ["Tu te perds deux fois, tu finis en retard. Un vieux monsieur te sert un café sur sa terrasse.", { P: [1, 1, 0, 3] }],
    ["Tu glisses dans une flaque, te couvres de boue. Tu distribues le courrier avec dignité et un pantalon trempé.", { bonheur: -2, P: [0, 0, -1, 4] }]);
  t("chien_mechant", "🐕", "Affronter un chien méchant", "Une maison au bout d'un chemin, un molosse qui grogne derrière la clôture, un colis à remettre en main propre.", [0, 3], [0.5, "courage"],
    ["Tu parles doucement, tends un biscuit, le chien se détend. Le propriétaire te remercie, le chien te suit dans la tournée suivante.", { bonheur: 3, repute: 2, P: [3, 4, 3, 4] }],
    ["Tu poses le colis devant la clôture et l'indiques sur l'avis. Le propriétaire le récupère plus tard.", { P: [1, 1, 1, 3] }],
    ["Le chien saute la barrière et te mord le mollet. Trois points de suture, un arrêt d'une semaine.", { sante: -3, bonheur: -3, P: [0, 0, 0, 7] }]);
  t("canicule_tournee", "🔥", "Tenir une tournée en canicule", "Trente-huit degrés, une sacoche pleine, des personnes âgées sur ton trajet et un jour de paye qui approche.", [0, 3], [0.5, "courage"],
    ["Tu prends des pauses régulières et vérifies chaque personne âgée isolée. Tu en sauves une, déshydratée, tu pleures dans la camionnette.", { sante: -1, bonte: 3, repute: 4, bonheur: 4, P: [3, 5, 4, 5], flag: { fact_aime: 6 } }],
    ["Tu tiens ta tournée avec trois bouteilles d'eau et un chapeau. Rien de grave, tout est fini à quinze heures.", { sante: -2, P: [2, 2, 2, 5] }],
    ["Tu fais un malaise dans une cage d'escalier. Un habitant t'aide, tu passes la soirée aux urgences.", { sante: -5, bonheur: -3, P: [0, 0, 0, 8] }]);
  t("colis_perdu", "📦", "Retrouver un colis important", "Un paquet de médicaments pour une dame âgée, introuvable depuis trois jours, un centre de tri qui hausse les épaules.", [1, 3], [0.55, "intel"],
    ["Tu retrouves le colis dans un casier mal étiqueté. Tu le livres toi-même, la dame t'embrasse et te donne un pot de confiture.", { bonte: 2, bonheur: 4, repute: 3, P: [3, 4, 4, 4] }],
    ["Tu retrouves le colis le lendemain. La dame a pu se faire dépanner par une voisine.", { P: [2, 2, 2, 4] }],
    ["Tu ne retrouves jamais le colis. Tu t'excuses, la dame te pardonne, toi pas.", { bonheur: -4, repute: -1, P: [0, -1, 0, 5] }]);
  t("reforme_poste", "🏢", "Subir une réorganisation", "La direction supprime deux tournées. Tes collègues sont inquiets, le syndicat réclame une réunion.", [1, 3], [0.5, "courage"],
    ["Tu portes la parole de tes collègues avec calme. La direction cède sur une tournée, vous gardez vos postes.", { repute: 3, P: [2, 5, 3, 5] }],
    ["Tu suis le mouvement. L'issue est incertaine, les tournées s'allongent.", { P: [1, 1, 0, 6] }],
    ["Tu perds un poste, tu es réaffecté à un centre de tri lointain. Tu t'y adaptes, mal d'abord.", { bonheur: -4, P: [0, -1, 0, 7] }]);
  t("fraude_courrier", "🕵️", "Repérer un courrier suspect", "Plusieurs lettres adressées à des personnes âgées, un expéditeur douteux, des demandes d'argent déguisées en lots de loterie.", [1, 3], [0.55, "honnete"],
    ["Tu signales les lettres à la police. Un réseau est démantelé, ton chef te félicite devant tout le centre.", { honnete: 3, repute: 4, P: [4, 3, 5, 4] }],
    ["Tu préviens quelques personnes âgées à ta tournée. Elles te remercient d'un geste.", { bonte: 2, P: [2, 3, 2, 3] }],
    ["Tu distribues sans rien dire. Une dame perd mille euros, tu apprends la nouvelle chez la boulangère.", { honnete: -2, bonheur: -5, repute: -2, P: [0, -1, -1, 6] }]);
  t("centre_tri", "📮", "Prendre la direction d'un centre de tri", "Trente agents, des machines qui crépitent, un volume de colis qui double à Noël et un planning à tenir.", [2, 3], [0.5, "ambition"],
    ["Tu organises le flux, formes les équipes, anticipes la période de fêtes. Le centre est un modèle de régularité.", { $: "s0.3", repute: 4, bonheur: 4, P: [4, 6, 5, 6], promote: true, flag: { fact_chef: 7 } }],
    ["Tu tiens le centre avec calme. Noël est dur, comme toujours, tu t'en sors.", { $: "s0.08", P: [3, 3, 3, 6] }],
    ["Une panne de machine bloque deux mille colis pendant trois jours. La presse locale s'en empare.", { repute: -4, bonheur: -5, P: [0, -2, -3, 9] }]);
  t("noel_colis", "🎄", "Livrer pendant le pic de Noël", "Cinq cents colis par jour, un camion trop petit, des habitants impatients et un lutin qui te colle aux basques.", [1, 3], [0.5, "courage"],
    ["Tu optimises ta tournée avec les petites ruelles, livres tout à temps. Un client te laisse du chocolat et un mot gentil.", { $: "s0.1", repute: 3, bonheur: 3, P: [3, 4, 3, 7] }],
    ["Tu livres en trois jours ce que tu aurais dû faire en deux. Les clients te comprennent.", { P: [2, 2, 1, 7] }],
    ["Tu perds un colis cadeau dans la neige. Une famille t'en veut, tu en gardes un souvenir cuisant.", { bonheur: -4, repute: -2, P: [0, -1, -1, 8] }]);
  t("directeur_poste_quartier", "🏛️", "Diriger la poste du quartier", "Un bureau, six guichets, un public d'habitués, un maire amical et des réformes qui tombent du ciel.", [3, 3], [0.5, "charme"],
    ["Tu transformes la poste en lieu de vie, avec café et ateliers. Le quartier te remercie, les anciens t'adoptent.", { $: "s0.3", repute: 6, bonheur: 6, P: [3, 6, 6, 3], promote: true }],
    ["Tu diriges avec calme et rigueur. Le quartier te connaît, te salue, te fait confiance.", { $: "s0.1", P: [3, 4, 4, 2] }],
    ["Une fermeture de bureau est annoncée. Tu portes la nouvelle, tu es la cible de la colère de tous.", { bonheur: -5, repute: -2, P: [1, -2, -1, 8] }], { req: "fact_chef", w: 6 });
  t("dernier_courrier", "✉️", "Distribuer ton dernier courrier", "Trente-cinq ans de tournées. Ton dernier jour, les habitants t'attendent sur leurs seuils avec des fleurs et des gâteaux.", [3, 3], [0.65, "bonte"],
    ["Tu distribues avec émotion. À chaque porte, un mot, un cadeau, une larme. Tu rentres chargé comme un mulet de fleurs.", { bonheur: 9, repute: 5, P: [2, 5, 5, -3] }], null,
    ["Tu pleures à la deuxième rue. Les habitants te rendent ton sac à la dernière, tu souris.", { bonheur: 7, P: [1, 4, 4, -1] }], { req: "fact_aime", w: 6 });
}

// ---------- Conduite de bus et de trains ----------
{
  const t = M("chauffeur_bus");
  t("premier_tour", "🚌", "Conduire ta première ligne", "Un bus de douze mètres, une ligne de trente arrêts, des passagers pressés et un rétroviseur à ajuster trois fois.", [0, 1], [0.5, "prudent"],
    ["Tu passes tous les arrêts avec douceur. Les passagers te saluent en descendant, tu sens le métier te prendre.", { $: "s0.03", repute: 2, P: [3, 3, 3, 3], flag: { bus_calme: 4 } }],
    ["Tu rates un arrêt. Un passager frappe sur la vitre, tu t'arrêtes deux cents mètres plus loin avec une excuse.", { P: [1, 1, 0, 4] }],
    ["Tu freines trop fort. Une passagère glisse, personne n'est blessé, tout le monde te regarde.", { bonheur: -3, repute: -2, P: [0, 0, -2, 6] }]);
  t("passager_agressif", "😠", "Gérer un passager agressif", "Un homme refuse de présenter son titre de transport, insulte les voyageurs et menace de casser une vitre.", [0, 3], [0.55, "courage"],
    ["Tu restes calme, appelles le poste de contrôle, laisses faire le temps. Il descend à l'arrêt suivant, sans casse.", { repute: 3, P: [3, 4, 3, 6] }],
    ["Tu le laisses voyager sans titre. La situation s'apaise, tu perds le fil de ton horaire.", { P: [1, 0, 0, 5] }],
    ["Il casse une vitre et te jette un objet. Tu portes plainte, tu rentres en tremblant.", { sante: -2, bonheur: -4, P: [0, 0, 0, 8] }]);
  t("neige_verglas", "❄️", "Conduire sur verglas", "Une route glissante, une côte à monter, trente passagers qui comptent sur toi pour arriver à l'heure.", [1, 3], [0.5, "prudent"],
    ["Tu choisis une route plus longue mais sûre, arrives avec vingt minutes de retard et tous les passagers sains et saufs.", { repute: 3, P: [4, 3, 4, 6] }],
    ["Tu patines à mi-côte, recules en douceur, trouves un autre chemin. Tout le monde descend, sourit, applaudit.", { P: [2, 2, 2, 6] }],
    ["Le bus glisse, finit dans un fossé. Aucun blessé grave, une enquête te questionne, une dépanneuse te remorque.", { sante: -2, bonheur: -5, repute: -3, P: [-1, -1, -2, 9] }]);
  t("malaise_passager", "🩺", "Aider un passager en malaise", "Une dame s'effondre au fond du bus, les passagers crient, tu es à l'autre bout de la rame.", [1, 3], [0.55, "courage"],
    ["Tu t'arrêtes, appelles les secours, restes près d'elle. Un passager est médecin, la dame est sauvée.", { bonte: 2, repute: 4, bonheur: 4, P: [4, 4, 5, 7], flag: { bus_calme: 6 } }],
    ["Tu t'arrêtes et attends les secours. La dame est prise en charge, tu reprends la route avec retard.", { P: [2, 2, 2, 6] }],
    ["Tu hésites à t'arrêter sur la voie. La dame est secourue tard, tu y penses des semaines.", { bonheur: -4, repute: -2, P: [0, -1, -1, 8] }]);
  t("greve_transports", "✊", "Faire face à une grève", "Un mouvement social bloque toute la ville. Tes collègues te regardent, tes passagers aussi.", [1, 3], [0.5, "prudent"],
    ["Tu fais grève avec ton équipe. La direction négocie, tu obtiens une revalorisation partielle.", { $: "-s0.02", repute: 2, P: [1, 5, 2, 5] }],
    ["Tu travailles, malgré les regards de tes collègues. L'ambiance se refroidit, tu supportes.", { bonheur: -3, P: [1, -3, 0, 5] }],
    ["Tu te retrouves pris entre les deux camps, tu es suspendu. Tu en sors rincé.", { bonheur: -4, repute: -2, P: [0, -2, -1, 6] }]);
  t("tramway_conduite", "🚋", "Passer au tramway", "Une rame de quarante mètres, une conduite à vue, un tracé urbain plein de piétons, de vélos, de poussettes.", [1, 3], [0.5, "prudent"],
    ["Tu domptes le tram avec une douceur remarquée. Les passagers ne sentent aucun à-coup, ton chef note ton nom dans son carnet.", { $: "s0.1", repute: 3, P: [5, 3, 4, 4], flag: { bus_tram: 6 } }],
    ["Tu te familiarises peu à peu avec la rame. Quelques freinages sec, tout va bien.", { P: [3, 2, 2, 5] }],
    ["Un cycliste coupe devant la rame. Tu freines à fond, personne n'est blessé, tes mains tremblent une heure.", { sante: -1, bonheur: -3, P: [1, 0, 0, 8] }]);
  t("conduite_train", "🚆", "Conduire un train de voyageurs", "Quatre cents passagers, deux cents kilomètres, un signal rouge à respecter et une vitesse de cent soixante.", [2, 3], [0.5, "prudent"],
    ["Tu conduis avec sérénité. Les passagers arrivent à l'heure, l'un d'eux te laisse un mot sur le carnet de bord.", { $: "s0.15", repute: 3, P: [5, 3, 4, 5], flag: { bus_train: 7 } }],
    ["Tu conduis avec rigueur, un retard de quinze minutes dû à un signal. Les passagers pardonnent.", { P: [3, 2, 2, 6] }],
    ["Tu franchis un signal par inattention. Un freinage d'urgence, une enquête de sécurité, un blâme.", { bonheur: -5, repute: -4, P: [0, -2, -3, 10] }]);
  t("accident_passage", "🚧", "Subir un accident de passage à niveau", "Une voiture bloquée sur les rails, un coup de klaxon, un freinage d'urgence qui ne suffira peut-être pas.", [2, 3], [0.45, "courage"],
    ["Tu freines à temps. La voiture est évacuée, le conducteur s'est jeté de côté. Tu trembles encore, il te serre la main plus tard.", { bonheur: 2, repute: 4, P: [4, 3, 5, 9] }],
    ["Tu ne peux pas éviter le choc. La voiture est détruite, son conducteur indemne. Tu passes trois jours sous soutien psychologique.", { bonheur: -5, P: [2, 0, 0, 10] }],
    ["Tu percutes la voiture. Le conducteur est blessé, tu es en arrêt traumatique pendant des mois.", { sante: -2, bonheur: -9, P: [0, -1, -1, 10], flag: { bus_trauma: 9 } }]);
  t("chef_de_ligne", "🎖️", "Devenir chef de ligne", "Une ligne de trente kilomètres, quarante conducteurs, des plannings à jongler et un directeur exigeant.", [3, 3], [0.5, "ambition"],
    ["Tu rationalises la ligne, instaures un climat de confiance. Les retards chutent, ton équipe te le rend.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true }],
    ["Tu tiens la ligne avec une main de fer et un gant de velours. Rien d'éclatant, tout fonctionne.", { $: "s0.1", P: [3, 4, 4, 3] }],
    ["Une panne géante bloque ta ligne pendant une journée. Tu t'excuses sur les ondes, tu te défends sans conviction.", { repute: -4, bonheur: -5, P: [0, -2, -3, 9] }], { req: "bus_train", w: 6 });
}

// ---------- Maraîchage ----------
{
  const t = M("maraicher");
  t("premiere_recolte", "🥕", "Faire ta première récolte", "Un rang de carottes, de la terre sous les ongles, un dos qui chante et une caisse à remplir avant midi.", [0, 1], [0.5, "courage"],
    ["Tu récoltes avec le geste juste, le panier est plein à midi. Le maraîcher te donne une carotte, tu la croques, elle est sucrée.", { $: "s0.03", bonheur: 3, repute: 2, P: [3, 3, 3, 2], flag: { mara_terre: 4 } }],
    ["Tu récoltes avec lenteur, un rang de moins que prévu. Le maraîcher te dit de ne pas t'en faire.", { P: [1, 1, 0, 3] }],
    ["Tu abîmes la moitié des carottes en tirant trop fort. Le maraîcher soupire, tu rougis.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("gel_printemps", "🥶", "Sauver tes plants d'un gel tardif", "Un matin d'avril à moins trois degrés, mille plants de tomates dehors et un voile à poser en urgence.", [0, 3], [0.5, "courage"],
    ["Tu poses les voiles avant l'aube, allumes des bougies dans les rangs. Les plants tiennent, la saison est sauvée.", { $: "-s0.02", repute: 2, bonheur: 3, P: [4, 3, 3, 6] }],
    ["Tu sauves la moitié des plants. Tu replantes en urgence, une récolte plus tardive.", { $: "-s0.05", P: [2, 1, 1, 6] }],
    ["Tu te réveilles trop tard. Les plants sont noirs, tu replantes tout, tu perds un mois.", { $: "-s0.2", bonheur: -5, P: [0, -1, -1, 8] }]);
  t("marche_stand", "🧺", "Tenir ton stand au marché", "Un samedi de juillet, trente variétés de légumes, une balance capricieuse et des clients qui veulent tout goûter.", [0, 3], [0.5, "charme"],
    ["Tu vends tout avant midi. Des clients te racontent leurs recettes, tu rentres avec dix idées et une caisse pleine.", { $: "s0.1", bonheur: 4, repute: 3, P: [3, 5, 4, 3], flag: { mara_marche: 5 } }],
    ["Tu vends les deux tiers, tu rapportes des légumes en trop. Ta cuisine sent la ratatouille pendant trois jours.", { $: "s0.03", P: [2, 2, 2, 3] }],
    ["Un orage détruit ton stand. Tu perds ta marchandise, tu retournes sous la pluie avec un parapluie en bandoulière.", { $: "-s0.05", bonheur: -3, P: [0, 0, 0, 5] }]);
  t("parasite_serre", "🐛", "Combattre un parasite", "Des pucerons dans la serre, une invasion de limaces dans le potager, aucune envie de chimie.", [1, 3], [0.5, "creatif"],
    ["Tu libères des coccinelles, installes des pièges. Les parasites reculent, ta récolte est préservée et bio.", { $: "-s0.01", repute: 3, P: [5, 3, 4, 4], flag: { mara_bio: 6 } }],
    ["Tu perds quelques plants mais sauves l'essentiel. La saison est correcte.", { P: [2, 1, 1, 5] }],
    ["Tu perds la moitié de la serre. Les clients te trouvent moins de tomates, tu cherches un remède.", { $: "-s0.15", bonheur: -4, P: [0, -1, -1, 7] }]);
  t("panier_abonnement", "🥬", "Lancer des paniers par abonnement", "Un système de paniers hebdomadaires, cinquante abonnés potentiels, un logiciel simple et trois jours de livraison.", [1, 3], [0.5, "ambition"],
    ["Cent abonnés s'inscrivent en un mois. Tu planifies tes cultures en fonction, ta ferme devient plus stable.", { $: "s0.2", repute: 4, bonheur: 4, P: [4, 5, 5, 3], flag: { mara_marche: 7 } }],
    ["Trente abonnés fidèles. Le système est modeste mais rassurant.", { $: "s0.05", P: [3, 3, 3, 3] }],
    ["Tu te trompes de planning. Des paniers sont livrés vides une semaine, les abonnés t'écrivent, tu t'excuses en offrant des légumes.", { $: "-s0.05", bonheur: -3, repute: -2, P: [1, 0, -1, 5] }]);
  t("canicule_irrigation", "☀️", "Gérer l'eau en canicule", "Un puits qui baisse, un arrosage limité, des cultures qui flétrissent sous quarante degrés.", [1, 3], [0.5, "prudent"],
    ["Tu pailles, arroses à l'aube, concentres l'eau sur les cultures sensibles. Tu sauves l'essentiel de la saison.", { $: "-s0.03", repute: 2, P: [4, 3, 3, 6] }],
    ["Tu sauves la moitié des cultures. L'année est difficile mais tu tiens.", { $: "-s0.08", P: [2, 1, 1, 7] }],
    ["Ton puits s'assèche en plein juillet. Tu perds un tiers de ta production, le prêt te réveille la nuit.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("agrandir_ferme", "🌱", "Agrandir ta ferme", "Deux hectares de plus en bordure de rivière, un prêt à contracter et une serre à construire.", [2, 3], [0.5, "ambition"],
    ["Tu étends ta ferme avec prudence. Les nouvelles parcelles prospèrent, tu embauches un ouvrier.", { $: "s0.3", bonheur: 5, repute: 3, P: [4, 5, 4, 4], promote: true, flag: { mara_ferme: 7 } }],
    ["Tu étends à petite échelle. La ferme grandit doucement, tu aimes ce rythme.", { $: "s0.05", P: [3, 3, 3, 4] }],
    ["Une crue emporte une partie des parcelles. L'assurance rembourse peu, tu repars de zéro.", { $: "-s0.3", bonheur: -7, P: [0, -2, -1, 10] }]);
  t("tomate_ancienne", "🍅", "Sauver une tomate ancienne", "Une variété oubliée, quelques graines données par un voisin, un savoir qui va disparaître avec lui.", [2, 3], [0.5, "bonte"],
    ["Tu cultives la variété avec soin, produis des graines, les partages. La tomate devient une fierté locale, les restaurants la réclament.", { $: "s0.2", bonte: 2, repute: 6, bonheur: 6, P: [5, 4, 7, 2], flag: { mara_tomate: 8 } }],
    ["Tu en cultives quelques pieds. La variété survit, sans éclat.", { P: [3, 2, 3, 1] }],
    ["Les graines ne germent pas. Tu t'excuses auprès du voisin, il te sourit tristement.", { bonheur: -3, P: [1, 0, 0, 3] }]);
  t("roi_tomate", "👑", "Être sacré roi de la tomate ancienne", "Un concours régional, deux cents variétés, des chefs qui goûtent à l'aveugle et un diplôme qui change tout.", [3, 3], [0.45, "creatif"],
    ["Tu remportes le concours. Les chefs se disputent ta production, ton nom est affiché dans les restaurants.", { $: "s1", repute: 8, bonheur: 8, P: [6, 5, 9, 3], promote: true }],
    ["Tu termines sur le podium. Quelques chefs t'appellent, tu es heureux.", { $: "s0.2", repute: 3, P: [4, 4, 4, 3] }],
    ["Une maladie touche tes plants la veille du concours. Tu présentes un panier modeste, le jury te regarde avec bienveillance.", { bonheur: -3, P: [2, 0, 0, 6] }], { req: "mara_tomate", w: 6 });
}

// ---------- Pêche et criée ----------
{
  const t = M("pecheur");
  t("premier_filet", "🎣", "Remonter ton premier filet", "Une nuit au large, des mouettes, un treuil qui grince et un filet lourd qui remonte à l'aube.", [0, 1], [0.5, "courage"],
    ["Tu remontes un filet argenté de sardines. Le patron rit, te tend un café, tu respires l'embrun avec une fierté nouvelle.", { $: "s0.03", bonheur: 3, repute: 2, P: [3, 3, 3, 4], flag: { pech_marin: 4 } }],
    ["Tu remontes un filet à moitié vide mais intact. Le patron te dit que c'est comme ça la mer.", { P: [1, 1, 0, 4] }],
    ["Tu te coinces la main dans un filin. Trois jours de repos, une cicatrice, un nouveau respect pour la mer.", { sante: -2, P: [0, 0, 0, 6] }]);
  t("criee_vente", "🐟", "Négocier à la criée", "Cinquante caisses de merlu, trois acheteurs qui jouent des coudes, un prix qui chute à chaque minute.", [1, 3], [0.5, "charme"],
    ["Tu bouscules le marché, obtiens un prix honnête. Les acheteurs te saluent, tu es redevenu un nom respecté.", { $: "s0.15", repute: 3, P: [3, 5, 4, 3], flag: { pech_criee: 6 } }],
    ["Tu vends à un prix moyen. Les acheteurs sont corrects, le prix aussi.", { $: "s0.03", P: [2, 2, 2, 3] }],
    ["Tu rates la fenêtre de vente. Tes poissons partent à bas prix, tu rentres de mauvaise humeur.", { $: "-s0.05", bonheur: -3, P: [0, -1, -1, 5] }]);
  t("tempete_peche", "🌊", "Rentrer dans la tempête", "Un coup de vent à force huit, des vagues de quatre mètres, un équipage qui regarde l'horizon.", [1, 3], [0.5, "courage"],
    ["Tu tiens la barre, rentres au port avec tout l'équipage. Le village t'attend sur le quai, les femmes pleurent.", { sante: -2, repute: 6, bonheur: 5, P: [5, 4, 7, 9], flag: { pech_marin: 8 } }],
    ["Tu perds un filet mais rentres avec tout le monde. Le patron te serre l'épaule, il ne dit rien.", { $: "-s0.05", bonheur: 2, P: [3, 3, 3, 9] }],
    ["Une vague balaie un marin. Il est récupéré de justesse, un bras cassé, un cœur en miettes.", { sante: -3, bonheur: -7, P: [1, 0, 0, 10] }]);
  t("quota_amende", "📉", "Gérer un contrôle de quotas", "Un bateau des affaires maritimes accoste à côté du tien, un inspecteur te demande tes carnets de pêche.", [1, 3], [0.55, "honnete"],
    ["Tes carnets sont impeccables. L'inspecteur te sert la main, te dit que les autres devraient t'imiter.", { honnete: 3, repute: 3, P: [3, 3, 4, 3] }],
    ["Une petite erreur de saisie. L'inspecteur la fait corriger sans sanction.", { P: [1, 1, 1, 4] }],
    ["Tu as dépassé ton quota. L'amende est lourde, ton permis suspendu un mois.", { $: "-s0.2", honnete: -3, repute: -4, bonheur: -4, P: [-1, -2, -3, 8] }]);
  t("poisson_rare", "🐡", "Remonter un poisson rare", "Un thon de deux cents kilos, un fil tendu à craquer, une nuit pour l'amener au bord.", [1, 3], [0.45, "courage"],
    ["Tu bats le thon après deux heures. Il est vendu à prix d'or, tu deviens la légende de la criée.", { $: "s0.4", repute: 5, bonheur: 6, P: [5, 4, 6, 6], flag: { pech_legende: 7 } }],
    ["Tu perds le thon à la dernière seconde. Tu ris, tu jures, tu bois un café.", { bonheur: -2, P: [3, 1, 1, 4] }],
    ["Le fil casse et te fouette le bras. Un grand souvenir, une grande douleur, un grand silence.", { sante: -2, bonheur: -3, P: [2, 0, 0, 5] }]);
  t("bateau_achat", "⚓", "Acheter ton propre bateau", "Un chalutier de douze mètres d'occasion, un équipage de trois, un emprunt de quinze ans, un nom à choisir.", [2, 3], [0.5, "ambition"],
    ["Tu baptises ton bateau du nom de ta mère. La première marée est belle, l'équipage te suit avec confiance.", { $: "s0.4", repute: 4, bonheur: 6, P: [4, 6, 5, 5], promote: true, flag: { pech_patron: 7 } }],
    ["Tu rembourses sur trois ans, sans éclat. Le bateau est honnête, tu l'es aussi.", { $: "s0.05", P: [3, 3, 3, 6] }],
    ["Une avarie moteur te cloue au port deux mois. Les remboursements courent, la banque patiente.", { $: "-s0.25", bonheur: -6, P: [1, -2, -1, 9] }]);
  t("conflit_plaisanciers", "⛵", "Gérer un conflit avec des plaisanciers", "Un voilier a coupé ta ligne de palangre, le skipper ne veut rien entendre et l'équipage ricane.", [2, 3], [0.5, "charme"],
    ["Tu discutes avec calme, le skipper s'excuse et t'offre une bouteille de vin. La ligne est réparée.", { repute: 2, P: [2, 4, 2, 4] }],
    ["Tu portes plainte, l'affaire traîne trois mois et se règle à l'amiable.", { P: [1, 1, 0, 5] }],
    ["Tu perds ton sang-froid, insultes le skipper. Il te poursuit pour menaces, tu paies une amende.", { $: "-s0.1", bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("armateur_pecheur", "🚢", "Devenir armateur", "Trois bateaux, une criée à ton nom, une équipe de quinze marins et un banquier enfin souriant.", [3, 3], [0.5, "ambition"],
    ["Tu diriges ta flotte avec rigueur et équité. Le port te cite comme un exemple, tes marins te suivraient en mer.", { $: "s1", repute: 6, bonheur: 6, P: [4, 6, 7, 5], promote: true }],
    ["Tu tiens ta flotte au prix d'un surmenage. Tu dors peu, tu gagnes bien.", { $: "s0.3", sante: -2, P: [3, 4, 4, 5] }],
    ["Un naufrage emporte l'un de tes bateaux. Le port te soutient, le deuil pèse sur toi pendant des années.", { $: "-s0.3", bonheur: -8, repute: -2, P: [0, -2, -1, 10] }], { req: "pech_patron", w: 6 });
  t("dernier_quai", "🌅", "Poser pied à terre pour la dernière fois", "Quarante ans de marées. Un dernier retour, un village sur le quai, un petit-fils qui t'attend avec une corde.", [3, 3], [0.65, "bonte"],
    ["Tu accostes sous les applaudissements. Ton petit-fils te tend la corde, tu l'amarres avec lui, les yeux brillants.", { bonheur: 9, repute: 4, P: [2, 5, 5, -3] }], null,
    ["Tu amarres seul, sans cérémonie. Le port est vide, un vieux copain te tape sur l'épaule.", { bonheur: 5, P: [1, 3, 3, -1] }], { req: "pech_marin", w: 6 });
}

// ---------- Bijouterie et horlogerie ----------
{
  const t = M("bijoutier");
  t("premiere_vente", "💍", "Vendre ta première bague", "Un jeune homme nerveux, un écrin ouvert, un diamant de quarante centièmes et un budget qui flotte.", [0, 1], [0.5, "charme"],
    ["Tu le rassures, l'aides à choisir la bague qui lui ressemble. Il revient avec sa fiancée, elle pleure en la voyant.", { $: "s0.05", bonheur: 3, repute: 3, P: [3, 4, 3, 2], flag: { bij_coeur: 4 } }],
    ["Tu vends la bague, sans éclat. Le jeune homme la glisse dans sa poche, ému.", { P: [1, 1, 1, 2] }],
    ["Tu te trompes sur une taille. Il revient, vexé, le soir de sa demande, tu offres la retouche.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("montre_ancienne", "⌚", "Réparer une montre ancienne", "Un calibre de 1920, trois rouages cassés, un horloger mort depuis longtemps et un propriétaire attendri.", [1, 3], [0.5, "intel"],
    ["Tu fabriques les rouages à la main. La montre tic-tac à nouveau, le propriétaire la porte comme une relique.", { $: "s0.15", repute: 4, bonheur: 4, P: [6, 4, 5, 3], flag: { bij_horloger: 6 } }],
    ["Tu répares avec des pièces d'époque. La montre fonctionne, pas à la perfection.", { $: "s0.05", P: [3, 2, 2, 3] }],
    ["Tu forces un pignon, il casse. Le propriétaire soupire, tu cherches la pièce pendant un an.", { bonheur: -4, repute: -2, P: [1, -1, -1, 6] }]);
  t("diamant_faux", "💎", "Repérer un faux diamant", "Un client veut vendre un solitaire présenté comme un diamant exceptionnel. La loupe ne ment pas.", [1, 3], [0.55, "honnete"],
    ["Tu examines à la loupe, repères la zircone et expliques calmement au client. Il repart pâle, tu t'es évité une perte de vingt mille euros.", { $: "s0.05", honnete: 3, repute: 3, P: [5, 3, 4, 4] }],
    ["Tu demandes une expertise extérieure. Le doute se confirme, le vendeur disparaît.", { P: [3, 2, 2, 4] }],
    ["Tu achètes sans vérifier. Tu revends en perdant gros, ta confiance en prend un coup.", { $: "-s0.2", bonheur: -5, repute: -3, P: [0, -1, -2, 7] }]);
  t("vol_vitrine", "🚨", "Faire face à un vol", "Un homme encagoulé, une masse contre ta vitrine, une alarme qui hurle et dix secondes pour réagir.", [1, 3], [0.5, "courage"],
    ["Tu actives le sas, appelles la police, restes derrière le comptoir. Les voleurs fuient avec trois montres, tout est assuré.", { $: "-s0.05", repute: 2, P: [3, 3, 3, 8] }],
    ["Tu te fais menacer, tu laisses faire. L'assurance couvre, tu rêves de l'homme encagoulé pendant des semaines.", { $: "-s0.1", bonheur: -5, P: [1, 0, 0, 9] }],
    ["Tu tentes de t'interposer. Tu es blessé à la tête, tu passes une nuit à l'hôpital.", { sante: -4, bonheur: -4, P: [0, 0, 0, 10] }]);
  t("collection_creation", "🎨", "Créer ta propre collection", "Quinze pièces uniques, un thème de feuilles de ginkgo, un atelier de fonte et une inauguration dans un mois.", [1, 3], [0.5, "creatif"],
    ["Ta collection est une révélation. Une influenceuse la porte, les commandes explosent, ta boutique est submergée.", { $: "s0.3", repute: 6, bonheur: 5, P: [5, 5, 7, 3], flag: { bij_coeur: 7 } }],
    ["Ta collection se vend bien aux connaisseurs. Elle reste confidentielle, ton nom y gagne.", { $: "s0.08", repute: 2, P: [4, 3, 3, 2] }],
    ["Ta collection est jugée trop sage. Les ventes sont modestes, les critiques aimables.", { $: "-s0.03", bonheur: -2, P: [2, 0, 0, 4] }]);
  t("client_celebre_bij", "🌟", "Équiper une célébrité", "Une chanteuse, un tapis rouge dans trois jours, un collier à créer en secret et une demande étrange de saphir.", [2, 3], [0.5, "creatif"],
    ["Tu crées un collier unique en soixante-douze heures. La chanteuse le porte devant les caméras, ton nom est partout.", { $: "s0.6", repute: 7, bonheur: 5, P: [5, 5, 8, 5], pub: "📣 $nom signe le collier d'une star." }],
    ["Tu livres un collier plus sage. La chanteuse le porte discrètement, l'effet est modeste.", { $: "s0.15", P: [3, 3, 3, 5] }],
    ["Un fermoir lâche avant le tapis rouge. La chanteuse en rit, ses assistants beaucoup moins.", { repute: -5, bonheur: -4, P: [0, -2, -3, 8] }], { req: "bij_coeur", w: 6 });
  t("maitre_horloger", "🕰️", "Devenir maître horloger", "Un calibre à créer de A à Z, deux ans de travail, une pièce unique et un jury de maîtres.", [2, 3], [0.45, "intel"],
    ["Ton calibre est une merveille, adoptée par une grande maison. Ton nom est gravé sur le fond de la boîte.", { $: "s1", repute: 8, bonheur: 7, P: [6, 5, 8, 3], promote: true }],
    ["Ton calibre est apprécié, sans plus. Il reste dans ta vitrine, tu l'aimes.", { $: "s0.1", repute: 3, P: [4, 3, 3, 2] }],
    ["Un défaut apparaît au dernier test. Le jury repousse, tu repars sur six mois de travail.", { bonheur: -5, P: [3, 0, 0, 5] }], { req: "bij_horloger", w: 6 });
  t("place_vendome", "🏛️", "Ouvrir à la place Vendôme", "Une boutique aux vitres blindées, des clients venus des cinq continents, des bagues à des prix qui font tousser.", [3, 3], [0.45, "ambition"],
    ["Tu installes ta maison place Vendôme. Les têtes couronnées te rendent visite, ta marque traverse les décennies.", { $: "s2", repute: 9, bonheur: 7, P: [5, 6, 10, 4], promote: true, pub: "📣 $nom ouvre sa joaillerie place Vendôme." }],
    ["Tu gardes ta boutique plus modeste, à l'ombre de la place. Tes clients te sont fidèles, tu dors tranquille.", { $: "s0.4", bonheur: 5, P: [3, 4, 5, 3] }],
    ["Un scandale d'origine de pierres touche ta maison. Tu t'expliques, tu perds un grand client.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -3, -5, 9] }], { req: "bij_horloger", w: 6 });
  t("transmission_joaillier", "💍", "Transmettre ton atelier", "Un apprenti prodige regarde tes mains travailler. Tu lui confies une loupe, une pince et un secret.", [3, 3], [0.55, "bonte"],
    ["Tu lui transmets ton savoir, il te promet de ne jamais le perdre. Tu quittes l'atelier léger, ta loupe à son cou.", { bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu gardes ton atelier jusqu'au dernier jour. L'apprenti reprend à ta mort, ton nom reste à la vitrine.", { bonheur: 4, P: [1, 3, 3, 0] }], { req: "bij_coeur", w: 6 });
}

// ---------- Couture ----------
{
  const t = M("couturier");
  t("premiere_retouche", "🪡", "Réussir ta première retouche", "Un pantalon trop long, une cliente impatiente, un ourlet à faire en vingt minutes avec une machine bruyante.", [0, 1], [0.5, "prudent"],
    ["Ton ourlet est invisible. La cliente essaie, se regarde, remercie, repart avec trois pantalons à retoucher.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 2], flag: { cout_main: 4 } }],
    ["Ton ourlet est un peu inégal. La cliente le remarque, tu rectifies avec un sourire gêné.", { P: [2, 1, 1, 3] }],
    ["Tu coupes trop court. La cliente te dévisage, tu lui offres un autre pantalon.", { $: "-s0.03", bonheur: -3, repute: -2, P: [0, 0, -2, 4] }]);
  t("robe_mariee", "👰", "Retoucher une robe de mariée", "Une robe de dentelle ancienne, quarante boutons, une mariée qui a pris trois kilos et un mariage dans six jours.", [1, 3], [0.5, "prudent"],
    ["Tu retouches la robe avec délicatesse, ajoutes un panneau de dentelle invisible. La mariée pleure de joie.", { $: "s0.1", repute: 4, bonheur: 4, P: [5, 4, 5, 5], flag: { cout_mariee: 6 } }],
    ["Tu ajustes de ton mieux. La robe est belle, un peu serrée à la taille.", { P: [3, 2, 2, 5] }],
    ["La dentelle se déchire pendant l'essayage. Tu restaures de nuit, la mariée n'en saura rien.", { bonheur: -3, repute: -1, P: [1, 0, 0, 8] }]);
  t("tailleur_homme", "🧥", "Réaliser un costume sur mesure", "Un homme d'affaires, un costume trois pièces, une prise de mesures de quarante-deux points et un tissu italien.", [1, 3], [0.5, "creatif"],
    ["Ton costume tombe comme une seconde peau. Le client l'enfile, se redresse, se regarde et dit « enfin ».", { $: "s0.2", repute: 5, bonheur: 4, P: [5, 4, 6, 3], flag: { cout_sur_mesure: 6 } }],
    ["Ton costume est correct, avec une retouche sur l'épaule. Le client est content.", { $: "s0.05", P: [3, 2, 2, 3] }],
    ["Tu te trompes sur la longueur de manche. Le tissu coûteux est gâché, tu rembourses de ta poche.", { $: "-s0.15", bonheur: -4, repute: -2, P: [1, -1, -1, 6] }]);
  t("commande_theatre", "🎭", "Coudre pour une troupe de théâtre", "Vingt costumes d'époque, un budget minuscule, une première dans un mois et un metteur en scène très exalté.", [1, 3], [0.5, "creatif"],
    ["Tu inventes un système de patrons malins, tu livres vingt costumes à l'heure. Le metteur en scène te cite dans le programme.", { $: "s0.1", repute: 4, bonheur: 5, P: [4, 5, 5, 5] }],
    ["Tu livres avec deux jours de retard. La troupe répète en costume provisoire, ravie.", { P: [2, 3, 2, 6] }],
    ["Tu te trompes de taille sur trois costumes. La première est un festival de plis et de rires.", { bonheur: -3, repute: -2, P: [1, 0, -1, 7] }]);
  t("tissu_precieux", "🧵", "Travailler un tissu précieux", "Cinq mètres de soie sauvage, un client fortuné, aucune erreur permise et un fil qui s'accroche.", [1, 3], [0.55, "prudent"],
    ["Tu coupes d'un geste, ne laisses aucun fil tirer. Le client te serre la main avec respect.", { $: "s0.12", repute: 3, P: [5, 3, 4, 4] }],
    ["Tu coupes avec lenteur, rattrapes un fil à temps. Le résultat est parfait, tu as des sueurs froides.", { P: [3, 2, 2, 5] }],
    ["Tu perds un fil et la soie se déchire. Tu rembourses le tissu, tu fermes l'atelier pour une semaine.", { $: "-s0.2", bonheur: -5, repute: -3, P: [0, -1, -2, 8] }]);
  t("atelier_couture_ouverture", "🏠", "Ouvrir ton atelier de couture", "Un petit local, une machine ancienne, des rouleaux de tissu, un panneau « sur mesure » et un loyer.", [2, 3], [0.5, "ambition"],
    ["Ton atelier se remplit. Les clients viennent de la ville voisine, tu embauches une apprentie.", { $: "s0.3", bonheur: 5, repute: 4, P: [4, 5, 4, 4], promote: true, flag: { cout_atelier: 7 } }],
    ["Ton atelier tient avec tes retouches et quelques sur mesure. Tu couds à ton rythme.", { $: "s0.05", P: [3, 3, 3, 4] }],
    ["Un cambriolage emporte tes tissus les plus chers. L'assurance couvre à demi.", { $: "-s0.2", bonheur: -5, P: [1, -1, -1, 8] }]);
  t("defile_createur", "👗", "Habiller un défilé", "Un créateur te confie la réalisation de dix pièces pour une fashion week. Les tissus arrivent la veille.", [2, 3], [0.5, "creatif"],
    ["Tu boucles les dix pièces en une nuit, avec tes assistantes. Le défilé fait la une des magazines, ton nom est cité.", { $: "s0.4", repute: 7, bonheur: 5, P: [5, 5, 8, 5] }],
    ["Tu livres neuf pièces sur dix. Le défilé est un succès, la dixième est cachée sous un manteau.", { $: "s0.1", repute: 2, P: [3, 3, 3, 6] }],
    ["Une pièce se défait sur le podium. Le créateur te l'en veut, tu t'en veux plus.", { repute: -4, bonheur: -5, P: [1, -2, -3, 9] }], { req: "cout_sur_mesure", w: 6 });
  t("maitre_tailleur", "👑", "Être reconnu maître tailleur", "Une maison de couture, des clients ministres, un atelier de quinze personnes et des costumes qui font le tour du monde.", [3, 3], [0.5, "creatif"],
    ["Tu ouvres une maison à ton nom. Chefs d'État et acteurs t'appellent, tes costumes se transmettent de père en fils.", { $: "s1", repute: 8, bonheur: 7, P: [5, 6, 9, 3], promote: true }],
    ["Tu gardes un atelier modeste mais renommé. Tes clients sont fidèles, tes apprentis sont ta fierté.", { $: "s0.3", bonheur: 6, P: [4, 4, 5, 2] }],
    ["Un contrefacteur copie ton étiquette. Tu portes plainte, l'affaire dure trois ans.", { $: "-s0.15", repute: -2, bonheur: -4, P: [1, -1, -1, 7] }], { req: "cout_atelier", w: 6 });
  t("derniere_aiguille", "🧵", "Enfiler ta dernière aiguille", "Quarante ans de fils. Une dernière robe, pour ta petite-fille, un jour de rentrée.", [3, 3], [0.6, "bonte"],
    ["Tu coupes le dernier fil, la robe tombe parfaitement. Ta petite-fille tourne sur elle-même, tu comprends que tout valait la peine.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu rates un point, tu le rattrapes avec une broderie. Ta petite-fille adore la fleur imprévue.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "cout_main", w: 6 });
}

// ---------- Fromagerie ----------
{
  const t = M("fromager");
  t("premiere_coupe_fromage", "🧀", "Couper ta première meule", "Une tomme de quinze kilos, un fil à couper, une cliente qui veut exactement deux cent cinquante grammes sans croûte.", [0, 1], [0.5, "prudent"],
    ["Tu tranches au gramme près. La cliente pèse, sourit, te fait confiance pour le reste de ta carrière.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 2], flag: { from_main: 4 } }],
    ["Tu coupes trois cents grammes. La cliente garde le surplus avec un sourire de bonne composition.", { P: [2, 1, 1, 2] }],
    ["Tu écrases un coin du fromage en coupant. Le patron le met de côté pour les clients pressés.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("affinage_cave", "🕳️", "Gérer la cave d'affinage", "Trois cents meules, une cave humide, un hygromètre capricieux et des croûtes qui font des mines.", [1, 3], [0.5, "prudent"],
    ["Tu retournes, brosses, ajustes l'humidité avec patience. Tes fromages atteignent une maturité que les connaisseurs remarquent.", { $: "s0.12", repute: 4, P: [5, 3, 5, 3], flag: { from_cave: 6 } }],
    ["Tu gères la cave avec méthode. Les résultats sont corrects, parfois irréguliers.", { P: [3, 2, 2, 3] }],
    ["Un acarien envahit un lot entier. Tu jettes cinquante meules, le patron se tait longtemps.", { $: "-s0.15", bonheur: -5, repute: -2, P: [1, -1, -1, 7] }]);
  t("lait_cru", "🐄", "Défendre le lait cru", "Un contrôle sanitaire, une norme européenne qui menace ta tradition, des agriculteurs qui comptent sur toi.", [1, 3], [0.5, "courage"],
    ["Tu documentes chaque lot, prouves la sécurité, plaides pour la tradition. L'inspecteur repart avec un sourire poli et un morceau de tomme.", { honnete: 2, repute: 4, P: [4, 4, 5, 5] }],
    ["Tu te plies aux nouvelles normes avec réticence. Le goût change légèrement, tu t'en accommodes.", { P: [1, 1, 0, 5] }],
    ["Un lot est jugé non conforme. Tu rappelles les fromages vendus, la presse locale s'en mêle.", { $: "-s0.15", repute: -4, bonheur: -4, P: [-1, -2, -3, 9] }]);
  t("plateau_fromages", "🍽️", "Composer un plateau pour un grand dîner", "Un client veut sept fromages pour trente convives, un équilibre de textures et de saisons.", [1, 3], [0.5, "creatif"],
    ["Tu composes un plateau qui raconte une histoire, de la chèvre fraîche au bleu puissant. Le client reçoit une ovation de ses invités.", { $: "s0.1", repute: 4, bonheur: 4, P: [4, 5, 5, 3] }],
    ["Tu composes un plateau classique, sans erreur. Les invités sont contents, un peu rassasiés.", { P: [2, 2, 2, 2] }],
    ["Un fromage coule en route. Le plateau arrive en désordre, le client te le reproche gentiment.", { bonheur: -3, repute: -2, P: [0, 0, -1, 4] }]);
  t("allergie_fromage", "⚠️", "Gérer une intolérance", "Une cliente allergique aux noix demande un fromage sans trace, sans certitude sur une croûte aromatisée.", [1, 3], [0.55, "honnete"],
    ["Tu vérifies chaque étiquette, expliques ce que tu ne peux pas garantir, orientes vers un fromage sûr. La cliente repart rassurée.", { honnete: 3, repute: 2, P: [3, 3, 3, 3] }],
    ["Tu conseilles à l'instinct. La cliente est satisfaite, tu respires.", { P: [1, 1, 0, 4] }],
    ["Tu te trompes de croûte. La cliente fait une réaction, une enquête s'ouvre, la boutique ferme trois jours.", { $: "-s0.2", repute: -6, bonheur: -6, P: [-2, -2, -5, 10] }]);
  t("concours_fromager", "🏆", "Participer au concours du meilleur fromager", "Une cave à présenter, un plateau à composer, un jury de chefs et vingt fromagers sur les nerfs.", [1, 3], [0.45, "creatif"],
    ["Tu remportes le titre. Les chefs se pressent à ta porte, ta boutique devient un lieu de pèlerinage.", { $: "s0.4", repute: 8, bonheur: 7, P: [6, 5, 8, 3], flag: { from_titre: 7 }, pub: "📣 $nom est sacré meilleur fromager." }],
    ["Tu termines dans les cinq premiers. Un beau diplôme et un goût de revanche.", { $: "s0.05", repute: 3, P: [4, 3, 4, 3] }],
    ["Tu oublies un fromage essentiel dans ton plateau. Le jury le note, tu rentres rouge.", { bonheur: -4, P: [2, 0, 0, 5] }]);
  t("visite_producteur", "🏔️", "Visiter un producteur de montagne", "Un chalet, une vieille fromagère, un chaudron en cuivre et un fromage qui n'existe qu'ici.", [1, 3], [0.55, "bonte"],
    ["Tu l'écoutes, goûtes, rapportes le fromage dans ta boutique. Il devient la star des tables, la fromagère t'écrit chaque Noël.", { bonte: 2, repute: 4, bonheur: 5, P: [5, 5, 5, 2], flag: { from_cave: 7 } }],
    ["Tu achètes quelques meules, tu repars heureux. Le fromage est apprécié, sans plus.", { $: "-s0.02", P: [3, 3, 2, 2] }],
    ["Tu paies au prix fort un fromage défectueux. Tu apprends que la belle histoire ne suffit pas.", { $: "-s0.08", bonheur: -3, P: [1, 0, 0, 4] }]);
  t("boutique_fromage", "🏪", "Ouvrir ta fromagerie", "Un local étroit, une cave sous le sol, une vitrine de meules, un loyer et un nom à trouver.", [2, 3], [0.5, "ambition"],
    ["Ta fromagerie devient le rendez-vous des gourmets. Un restaurateur t'achète tout, un autre te rend visite.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 4], promote: true, flag: { from_boutique: 7 } }],
    ["Ta fromagerie tient avec ses habitués. Tu apprends à jongler entre tradition et gestion.", { $: "s0.05", P: [3, 3, 3, 4] }],
    ["Une panne de frigo détruit tout le stock de la semaine. L'assurance rembourse tard, tu manges de la raclette tous les soirs.", { $: "-s0.2", bonheur: -4, P: [1, -1, -1, 8] }]);
  t("roi_fromage", "👑", "Être sacré meilleur fromager de France", "Un titre rare, une semaine d'épreuves, un jury de dix grands chefs et des fromages venus de trente régions.", [3, 3], [0.4, "creatif"],
    ["Tu remportes le titre. Ta boutique est prise d'assaut, les chefs te nomment ambassadeur du fromage français.", { $: "s1", repute: 9, bonheur: 8, P: [6, 5, 10, 3], promote: true }],
    ["Tu termines au pied du podium. Tu repars heureux de ton parcours, plus serein.", { $: "s0.15", repute: 3, P: [4, 3, 4, 3] }],
    ["Une négligence de fraîcheur te disqualifie. Tu rentres chez toi avec un sourire courageux.", { bonheur: -6, repute: -1, P: [2, 0, 0, 6] }], { req: "from_titre", w: 6 });
}

// ---------- Apiculture ----------
{
  const t = M("apiculteur");
  t("premiere_ruche", "🐝", "Visiter ta première ruche", "Un voile, un enfumoir, quarante mille abeilles, un vieux maître au geste calme et ton cœur qui bat.", [0, 1], [0.5, "bonte"],
    ["Tu ouvres sans te faire piquer, observes la reine, comprends le silence. Le maître sourit à peine, tu es heureux.", { $: "s0.03", bonheur: 4, repute: 2, P: [4, 3, 3, 2], flag: { api_main: 4 } }],
    ["Tu te fais piquer trois fois à travers les gants. Le maître te dit que c'est le prix d'entrée.", { sante: -1, P: [2, 1, 1, 4] }],
    ["Tu secoues le cadre trop vite. Les abeilles s'énervent, tu t'enfuis sous les rires du maître.", { sante: -2, bonheur: -2, P: [0, 0, 0, 5] }]);
  t("essaimage", "🌀", "Gérer un essaimage", "Une grappe d'abeilles sur une branche, trente mètres de hauteur, un voisin affolé et un essaim à capturer.", [0, 3], [0.5, "courage"],
    ["Tu secoues la branche dans une caisse, ramènes l'essaim à la ruche. Le voisin t'offre une bouteille de vin et ton premier pot de miel.", { $: "s0.05", repute: 3, bonheur: 4, P: [4, 4, 3, 4] }],
    ["Tu en récupères la moitié, l'autre part vers la forêt. Tu te consoles.", { P: [2, 2, 1, 4] }],
    ["Tu tombes de l'échelle. Un bras foulé, un essaim parti, un voisin hilare.", { sante: -2, bonheur: -3, P: [0, 0, 0, 6] }]);
  t("hiver_dur", "❄️", "Faire passer l'hiver à tes ruches", "Moins douze degrés, des ruches à isoler, des réserves de sucre à vérifier et une mortalité qui guette.", [1, 3], [0.5, "prudent"],
    ["Tu isoles, nourris, surveilles. Au printemps, trente ruches sur trente sortent vivantes, tu pleures de joie.", { $: "-s0.02", repute: 3, bonheur: 5, P: [5, 3, 4, 4], flag: { api_hiver: 6 } }],
    ["Tu perds quelques ruches. La saison redémarre, plus modeste.", { $: "-s0.05", P: [2, 1, 1, 5] }],
    ["Tu perds la moitié du rucher. Tu comprends que le métier ne pardonne pas.", { $: "-s0.2", bonheur: -6, P: [0, -1, -1, 8] }]);
  t("varroa", "🕷️", "Combattre le varroa", "Un parasite minuscule, des colonies qui s'affaiblissent, des traitements chers et un doute sur la bonne méthode.", [1, 3], [0.5, "intel"],
    ["Tu appliques un traitement naturel au bon moment, surveilles chaque ruche. Les colonies tiennent, les abeilles aussi.", { $: "-s0.02", repute: 3, P: [5, 3, 4, 5] }],
    ["Tu traites tardivement. Une partie du rucher s'affaiblit, tu sauves les plus fortes.", { $: "-s0.08", P: [2, 1, 1, 6] }],
    ["Tu rates le moment du traitement. Quinze ruches meurent en deux mois.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("miel_exceptionnel", "🍯", "Récolter un miel d'exception", "Un coin de montagne, des rhododendrons en fleurs, une miellée rare, trente kilos par ruche et une couleur ambrée.", [1, 3], [0.45, "creatif"],
    ["Ton miel est un chef-d'œuvre. Il remporte une médaille, les chefs se l'arrachent, tu t'en réserves un pot.", { $: "s0.3", repute: 6, bonheur: 6, P: [5, 4, 7, 3], flag: { api_miel: 7 } }],
    ["Ton miel est bon, sans éclat. Les clients du marché l'adoptent, c'est déjà beaucoup.", { $: "s0.05", P: [3, 3, 3, 2] }],
    ["Une pluie noie la miellée. Tu récoltes à peine dix kilos par ruche, tu te consoles avec du pain.", { $: "-s0.05", bonheur: -3, P: [1, 0, 0, 5] }]);
  t("pesticides_voisin", "🧪", "Affronter un voisin qui traite", "Un champ de colza voisin, un traitement en pleine floraison, des abeilles qui meurent à la sortie de la ruche.", [1, 3], [0.55, "courage"],
    ["Tu portes plainte, discutes avec l'agriculteur, obtiens un changement de pratiques. Il t'offre un pot de ses confitures par gêne.", { honnete: 2, repute: 3, P: [4, 4, 4, 5] }],
    ["Tu en parles au voisin sans suite. Il s'excuse, ne change rien.", { P: [1, 0, 0, 5] }],
    ["Tu perds vingt ruches. Tu ouvres une procédure, l'affaire dure trois ans.", { $: "-s0.15", bonheur: -6, P: [0, -1, 0, 9] }]);
  t("vente_directe_miel", "🧺", "Vendre ton miel sur les marchés", "Cinq marchés par semaine, des pots étiquetés à la main, des dégustations et des enfants fascinés.", [1, 3], [0.5, "charme"],
    ["Tu fais salle comble chaque samedi. Ton miel devient le cadeau préféré de la région, tes pots s'arrachent.", { $: "s0.2", bonheur: 5, repute: 4, P: [3, 6, 4, 3], flag: { api_miel: 6 } }],
    ["Tu vends honorablement, avec des fidèles. Tu tiens le rythme, tu aimes ça.", { $: "s0.05", P: [2, 3, 2, 3] }],
    ["Un orage détruit ton stand, trente pots se brisent. Le miel coule dans le caniveau.", { $: "-s0.05", bonheur: -3, P: [0, 0, 0, 5] }]);
  t("producteur_exception", "🌸", "Devenir producteur de miel d'exception", "Trois cents ruches, des miellées en altitude, un label à décrocher et une clientèle de restaurants étoilés.", [2, 3], [0.5, "ambition"],
    ["Tu obtiens le label et signes avec trois grands chefs. Ton miel est servi dans la haute gastronomie, ton nom est connu.", { $: "s0.5", repute: 6, bonheur: 6, P: [5, 6, 7, 4], promote: true, flag: { api_label: 8 } }],
    ["Tu tiens ton rucher à cent ruches. Rien de grandiose, tout est équilibré.", { $: "s0.1", P: [3, 3, 3, 3] }],
    ["Un hiver rude emporte un tiers du rucher. Tu repars, plus humble.", { $: "-s0.25", bonheur: -5, P: [1, -1, -1, 8] }], { req: "api_miel", w: 6 });
  t("transmission_ruche", "🌱", "Transmettre ton rucher", "Une jeune apicultrice t'écoute des heures, des abeilles sur ses mains, une envie dans les yeux.", [2, 3], [0.6, "bonte"],
    ["Tu lui confies tes ruches et tes secrets. Elle te rend visite chaque semaine avec un pot de miel, tu souris.", { bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu continues à travailler un peu à ses côtés. Vous partagez le soleil, vous partagez le miel.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "api_main", w: 6 });
  t("roi_miel_montagne", "👑", "Être sacré roi du miel de montagne", "Un concours, une médaille, une récolte unique qui porte le nom de ta vallée.", [3, 3], [0.5, "creatif"],
    ["Tu remportes le prix. Ton miel est servi aux hôtes d'État, ta vallée fait la une, tu pleures devant les abeilles.", { $: "s1", repute: 8, bonheur: 8, P: [5, 5, 9, 3], promote: true }],
    ["Tu obtiens une médaille d'argent. Tu l'accroches dans ta cuisine.", { $: "s0.2", repute: 3, P: [4, 3, 4, 2] }],
    ["Une maladie frappe tes ruches la veille du concours. Tu présentes un petit pot, un grand silence.", { bonheur: -4, P: [2, 0, 0, 5] }], { req: "api_label", w: 6 });
}

// ---------- Brasserie artisanale ----------
{
  const t = M("brasseur");
  t("premier_brassin", "🍺", "Brasser ton premier lot", "Cinq cents litres, du malt qui macère, du houblon qui parfume la pièce et un densimètre que tu ne sais pas lire.", [0, 1], [0.5, "prudent"],
    ["Ta bière est claire, parfumée, bien équilibrée. Le brasseur en boit une gorgée, ferme les yeux, ne dit rien.", { $: "s0.03", repute: 2, bonheur: 4, P: [4, 3, 3, 2], flag: { bras_main: 4 } }],
    ["Ta bière est correcte, un peu fade. Le brasseur te conseille un houblonnage plus généreux.", { P: [2, 1, 1, 3] }],
    ["Ta bière est infectée. Cinq cents litres partent dans l'évier, tu apprends l'humilité.", { $: "-s0.05", bonheur: -4, P: [0, 0, -1, 5] }]);
  t("recette_nouvelle", "🌿", "Inventer une recette", "Une bière au miel de châtaignier, une pointe de thym, un soir de pleine lune et une intuition.", [1, 3], [0.5, "creatif"],
    ["Ta recette devient la bière phare de la brasserie. Les clients la réclament, les bars la mettent en tête de carte.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { bras_signature: 7 } }],
    ["Ta recette plaît à quelques amateurs. Elle reste dans la gamme, discrète.", { P: [3, 2, 2, 2] }],
    ["Ta recette est trop sucrée, les clients grimacent. Tu en bois seul, avec ténacité.", { bonheur: -2, P: [1, 0, 0, 3] }]);
  t("fut_explose", "💥", "Gérer une cuve qui explose", "Une fermentation trop vive, une soupape qui lâche, un bruit sourd et une mousse dorée qui recouvre le plafond.", [1, 3], [0.5, "courage"],
    ["Tu coupes l'alimentation, fais évacuer l'atelier, nettoies en équipe. Rien n'est blessé, tout est collant.", { $: "-s0.03", bonheur: 1, P: [3, 3, 2, 6] }],
    ["Tu perds un lot entier, mais sauves le reste. Tu ris jaune en nettoyant le plafond.", { $: "-s0.08", P: [2, 1, 1, 6] }],
    ["Un éclat te blesse au bras. Trois semaines d'arrêt, l'atelier fermé, une odeur de malt durable.", { sante: -3, $: "-s0.1", bonheur: -4, P: [0, -1, -1, 8] }]);
  t("concours_biere", "🏆", "Participer à un concours de bières", "Trois cents brasseurs, des jurés à l'aveugle, une médaille convoitée et une bouteille à emporter.", [1, 3], [0.45, "creatif"],
    ["Ta bière remporte une médaille d'or. Tu l'affiches sur chaque étiquette, les commandes affluent.", { $: "s0.3", repute: 7, bonheur: 6, P: [5, 5, 8, 3], flag: { bras_signature: 8 } }],
    ["Ta bière obtient une mention. Tu apprends des jurés, tu repars content.", { $: "s0.03", repute: 2, P: [3, 3, 3, 3] }],
    ["Ta bière arrive tiède et plate. Le jury sourit avec bienveillance, tu rentres en silence.", { bonheur: -4, P: [1, 0, 0, 5] }]);
  t("distribution_bars", "🍻", "Trouver tes premiers bars", "Dix bars de la ville, un fût à déposer, un gérant qui hausse un sourcil et qui goûte sans enthousiasme.", [1, 3], [0.5, "charme"],
    ["Tu convaincs six bars en une semaine. Ta bière devient la signature des soirées d'été.", { $: "s0.2", repute: 4, P: [3, 6, 4, 3] }],
    ["Tu en convaincs deux. Le reste préfère les marques connues, tu insistes sans fléchir.", { $: "s0.03", P: [1, 3, 2, 3] }],
    ["Un barman te renvoie un fût entier. Tu perds de l'argent, tu perds un peu de confiance.", { $: "-s0.05", bonheur: -3, P: [0, 0, -1, 5] }]);
  t("taxes_alcool", "📑", "Se débrouiller avec la paperasse", "Un entrepôt sous douane, des déclarations mensuelles, une réglementation compliquée et un inspecteur sans humour.", [1, 3], [0.5, "prudent"],
    ["Tu tiens un registre impeccable. L'inspecteur repart satisfait, tu continues à brasser tranquille.", { repute: 2, P: [3, 3, 3, 3] }],
    ["Une erreur de déclaration est relevée. Tu la corriges, paies une petite pénalité.", { $: "-s0.03", P: [1, 0, 0, 4] }],
    ["Tu oublies de déclarer un lot entier. Une amende, une visite, une honte.", { $: "-s0.15", bonheur: -4, repute: -3, P: [0, -1, -2, 8] }]);
  t("brasserie_ouverture", "🏭", "Ouvrir ta brasserie", "Un hangar reconverti, des cuves en inox, un bar pour la dégustation et une enseigne qui scintille.", [2, 3], [0.5, "ambition"],
    ["Ta brasserie devient un lieu de vie. Le week-end, la file de clients dépasse la porte, ta bière est servie dans dix bars.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 4], promote: true, flag: { bras_maison: 7 } }],
    ["Ta brasserie tient grâce à tes fidèles. Tu brasses, tu sers, tu dors peu.", { $: "s0.05", P: [3, 3, 3, 5] }],
    ["Une fuite d'eau bloque la brasserie un mois. La banque s'agite, tu brasses des idées plus que de la bière.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("collab_brasseur", "🤝", "Collaborer avec un restaurant étoilé", "Un chef te demande une bière sur mesure pour accompagner son menu. Il est exigeant et visionnaire.", [2, 3], [0.5, "creatif"],
    ["Tu crées une bière qui sublime le menu. Elle est servie au restaurant, ton nom est inscrit sur la carte.", { $: "s0.2", repute: 6, P: [5, 5, 7, 3] }],
    ["Tu proposes une bière simple, le chef l'accepte avec un rictus poli.", { P: [2, 2, 2, 3] }],
    ["Le chef rejette ta recette dix fois. Tu abandonnes, il te le fait payer dans la presse.", { bonheur: -3, repute: -2, P: [1, -2, -1, 6] }], { req: "bras_signature", w: 6 });
  t("patron_brasserie", "👑", "Devenir le patron de la brasserie du coin", "Trente salariés, un site de production, une marque connue de tout le département et une fête de la bière annuelle.", [3, 3], [0.5, "ambition"],
    ["Tu diriges avec rigueur et convivialité. Ta fête de la bière réunit dix mille personnes, ton nom est une marque.", { $: "s1", repute: 7, bonheur: 7, P: [4, 6, 8, 3], promote: true }],
    ["Tu tiens ta brasserie avec sérieux. Rien d'extraordinaire, tout est sain.", { $: "s0.3", P: [3, 4, 4, 3] }],
    ["Un lot contaminé est mis sur le marché par erreur. Un rappel coûteux, un scandale local.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-1, -3, -5, 10] }], { req: "bras_maison", w: 6 });
}

// ---------- Brocante et antiquités ----------
{
  const t = M("brocanteur");
  t("premier_vide_grenier", "🪑", "Faire ton premier vide-grenier", "Cinq heures du matin, un emplacement de trois mètres, une table à tréteaux et un monsieur qui hume tes tasses en faïence.", [0, 1], [0.5, "charme"],
    ["Tu vends une tasse ancienne à un collectionneur. Il te laisse une carte, un compliment et un regard complice.", { $: "s0.05", bonheur: 3, repute: 2, P: [3, 4, 3, 2], flag: { broc_oeil: 4 } }],
    ["Tu vends trois objets, tu discutes beaucoup, tu rentres léger de cinquante euros.", { $: "s0.02", P: [1, 3, 1, 2] }],
    ["Une averse noie ta table. Tu rentres détrempé, les tasses aussi.", { bonheur: -3, P: [0, 0, 0, 4] }]);
  t("trouvaille_cave", "🕯️", "Dénicher une trouvaille dans une cave", "Une maison de succession, une cave pleine, un tableau couvert de poussière et un frisson dans la nuque.", [0, 3], [0.45, "intel"],
    ["Tu reconnais une toile du dix-neuvième siècle, signée, valant vingt mille euros. Tu la fais authentifier, tu pleures de joie.", { $: "s0.6", repute: 5, bonheur: 6, P: [5, 4, 5, 3], flag: { broc_tresor: 7 } }],
    ["Tu trouves un objet sympathique, une horloge comtoise. Tu la revends bien, sans fortune.", { $: "s0.1", P: [3, 2, 2, 2] }],
    ["Tu te blesses en descendant, trois côtes fêlées, aucune trouvaille. La cave vide t'a eu.", { sante: -3, bonheur: -3, P: [1, 0, 0, 5] }]);
  t("faux_meuble", "🕵️", "Repérer un faux meuble", "Une commode « Louis XV » trop propre, des clous trop récents, un vendeur qui parle un peu vite.", [1, 3], [0.55, "intel"],
    ["Tu repères les vis modernes, refuses l'achat, préviens un confrère. Ta réputation d'œil sûr grandit.", { honnete: 2, repute: 4, P: [5, 3, 5, 3], flag: { broc_oeil: 6 } }],
    ["Tu hésites, achètes à un prix bas. Le meuble est vraisemblablement faux, la perte est limitée.", { $: "-s0.05", P: [2, 0, 0, 4] }],
    ["Tu achètes au prix fort. Un expert te confirme que c'est un faux, tu étouffes un cri.", { $: "-s0.2", bonheur: -5, repute: -3, P: [0, -1, -2, 7] }]);
  t("client_marchandage", "🤝", "Gérer un marchandage féroce", "Une acheteuse veut une pendule à moitié prix, elle a une voix de commissaire et un sourire de mamie.", [1, 3], [0.5, "charme"],
    ["Tu proposes un prix honnête, avec l'histoire de l'objet. Elle sourit, achète, te raconte la sienne.", { $: "s0.08", bonheur: 3, repute: 3, P: [3, 5, 3, 2] }],
    ["Tu cèdes une remise de quinze pour cent. Elle part contente, tu vends à perte.", { $: "-s0.02", P: [1, 1, 0, 3] }],
    ["Tu t'énerves. Elle part en claquant la porte, deux acheteurs te regardent avec méfiance.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("objet_vole", "🚨", "Détecter un objet volé", "Un bibelot suspect dans ton stock, un vendeur anonyme, un numéro de série limé et une enquête en cours.", [1, 3], [0.55, "honnete"],
    ["Tu préviens la police, rends l'objet au propriétaire. Il pleure, te serre la main, ta réputation d'honnêteté grandit.", { honnete: 3, repute: 4, P: [3, 4, 5, 5] }],
    ["Tu retires l'objet de ta vitrine en silence. Tu restes soupçonneux plusieurs semaines.", { P: [1, 0, 0, 5] }],
    ["Tu vends l'objet. La police le retrouve, remonte jusqu'à toi, ton stand est fouillé.", { $: "-s0.2", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -5, 9] }]);
  t("salon_antiquaires", "🏛️", "Exposer dans un salon d'antiquaires", "Trois jours, un stand de six mètres, les plus grands collectionneurs, un loyer qui pique et une rumeur de vente historique.", [1, 3], [0.5, "ambition"],
    ["Tu vends trois pièces majeures. Un musée te demande un prêt pour une exposition, ton nom passe dans la presse spécialisée.", { $: "s0.4", repute: 6, bonheur: 5, P: [4, 6, 7, 4], flag: { broc_salon: 7 } }],
    ["Tu rentres dans tes frais, tu rencontres des confrères. Tu reviens l'an prochain.", { $: "s0.03", P: [3, 4, 3, 3] }],
    ["Tu ne vends rien. Le loyer du stand te coûte un mois de salaire.", { $: "-s0.15", bonheur: -5, P: [1, 0, 0, 6] }]);
  t("boutique_antiquaire", "🏪", "Ouvrir ta boutique d'antiquités", "Une vitrine sur rue, trois cents objets, des tapis, des lustres, un parfum de cire et d'histoire.", [2, 3], [0.5, "ambition"],
    ["Ta boutique devient une destination. Les décorateurs te rendent visite, les collectionneurs t'appellent le soir.", { $: "s0.4", bonheur: 6, repute: 4, P: [4, 6, 5, 4], promote: true, flag: { broc_boutique: 7 } }],
    ["Ta boutique tient avec ses habitués. Tu vends peu, tu aimes beaucoup.", { $: "s0.03", bonheur: 3, P: [3, 3, 3, 4] }],
    ["Une inondation endommage la moitié du stock. L'assurance rembourse tard, tu recommences à zéro.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("vente_enchere_expert", "🔨", "Expertiser en salle des ventes", "Un commissaire-priseur te sollicite, une collection d'arts décoratifs, deux cents lots, un marteau prêt à tomber.", [2, 3], [0.5, "intel"],
    ["Ton expertise est juste. La vente dépasse les estimations, tu es félicité par le commissaire-priseur.", { $: "s0.3", repute: 5, P: [6, 4, 6, 4], flag: { broc_expert: 7 } }],
    ["Ton expertise est prudente. La vente est correcte, sans éclat.", { $: "s0.08", P: [3, 3, 3, 4] }],
    ["Tu te trompes sur l'attribution d'un lot. Un confrère te corrige, la vente en souffre, ta réputation aussi.", { $: "-s0.1", repute: -5, bonheur: -4, P: [0, -2, -3, 7] }]);
  t("roi_enchere", "👑", "Devenir expert de grandes ventes", "Un palace de collections, des enchères à plusieurs millions, des acheteurs de quatre continents et un marteau qui pèse lourd.", [3, 3], [0.45, "intel"],
    ["Tu orchestres la vente du siècle. Une pièce rare dépasse dix millions, ton nom est cité par tous les magazines.", { $: "s1.5", repute: 9, bonheur: 7, P: [6, 6, 10, 4], promote: true, pub: "📣 $nom expertise une vente historique." }],
    ["Tu tiens ton rôle avec rigueur. La vente est solide, ton nom est connu des professionnels.", { $: "s0.4", P: [4, 5, 5, 3] }],
    ["Une pièce attribuée par toi est contestée. L'affaire fait la une, l'enquête te blanchit mais t'éprouve.", { $: "-s0.2", repute: -6, bonheur: -6, P: [0, -2, -5, 9] }], { req: "broc_expert", w: 6 });
  t("derniere_vente", "🪑", "Fermer ta boutique", "Quarante ans d'objets, une dernière vente, un tapis déroulé et des amis qui défilent.", [3, 3], [0.6, "bonte"],
    ["Tu vends l'essentiel, gardes une pendule. Chaque client repart avec une histoire que tu lui as racontée, c'est ton plus beau cadeau.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu gardes tout, sans rien vendre, en refusant tous les prix. Tu meurs un jour entouré de tes objets, souriant.", { bonheur: 5, P: [1, 3, 3, 0] }], { req: "broc_oeil", w: 6 });
}

// ---------- Librairie ----------
{
  const t = M("libraire");
  t("premiere_vente_livre", "📚", "Conseiller ton premier client", "Un homme cherche « un livre qui change la vie ». Il a quarante-trois ans, un manteau gris et une envie vague.", [0, 1], [0.5, "intel"],
    ["Tu lui proposes un roman inattendu. Il le lit en trois nuits, revient avec les yeux brillants, te demande le suivant.", { $: "s0.03", bonheur: 3, repute: 3, P: [4, 3, 3, 2], flag: { libr_conseil: 4 } }],
    ["Tu lui proposes un classique. Il le prend poliment, tu ne sauras jamais s'il l'a lu.", { P: [2, 1, 1, 2] }],
    ["Tu lui proposes un livre trop dense. Il revient le rendre, vexé, tu te promets d'écouter mieux.", { bonheur: -2, P: [0, 0, -1, 3] }]);
  t("rentree_litteraire", "🍂", "Gérer la rentrée littéraire", "Quatre cents nouveautés, des cartons empilés jusqu'au plafond, un chariot qui grince et une équipe en pleine fièvre.", [0, 3], [0.5, "prudent"],
    ["Tu organises un classement malin, mets en avant les coups de cœur. Les ventes décollent, les clients te félicitent.", { $: "s0.1", repute: 3, P: [4, 4, 4, 4] }],
    ["Tu ranges avec méthode. Les clients se perdent un peu, les livres trouvent leur chemin.", { P: [2, 2, 2, 4] }],
    ["Tu commandes cent exemplaires d'un titre qui ne se vend pas. Les cartons dorment dans la réserve.", { $: "-s0.08", bonheur: -3, P: [0, 0, -1, 5] }]);
  t("dedicace_auteur", "✒️", "Organiser une dédicace", "Un auteur de renom, une file de quarante lecteurs, un stylo qui coule et une libraire qui court partout.", [1, 3], [0.5, "sociable"],
    ["La dédicace fait salle comble. L'auteur est charmant, la librairie vend deux cents exemplaires.", { $: "s0.12", repute: 4, bonheur: 4, P: [3, 6, 5, 3], flag: { libr_auteur: 6 } }],
    ["La dédicace attire une vingtaine de lecteurs. L'auteur est poli, les ventes honorables.", { $: "s0.03", P: [2, 3, 2, 2] }],
    ["L'auteur arrive avec trois heures de retard. La moitié de la file est partie, tu t'excuses avec un sourire tendu.", { bonheur: -3, repute: -2, P: [0, -1, -1, 5] }]);
  t("amazon_concurrent", "🛒", "Affronter la vente en ligne", "Un géant du web casse les prix. Tes clients te disent qu'ils sont désolés, ils commandent quand même.", [1, 3], [0.5, "creatif"],
    ["Tu proposes des rencontres, des clubs de lecture, un service de conseil. Tes clients reviennent, fidèles.", { $: "s0.1", repute: 4, P: [3, 6, 5, 4], flag: { libr_lieu: 6 } }],
    ["Tu baisses légèrement tes prix. Tu perds en marge, tu gagnes un peu en clientèle.", { $: "-s0.05", P: [1, 1, 0, 5] }],
    ["Tu ne changes rien. Tes ventes s'érodent de dix pour cent en un an.", { $: "-s0.12", bonheur: -3, P: [0, -1, -1, 6] }]);
  t("livre_interdit", "🚫", "Défendre un livre contesté", "Un parent s'indigne contre un roman jeunesse, une association demande le retrait, la presse locale s'en mêle.", [1, 3], [0.55, "courage"],
    ["Tu défends le livre avec calme, en invitant le parent à le lire. Il revient, t'en veut moins, le livre reste.", { honnete: 3, repute: 4, P: [3, 4, 5, 4] }],
    ["Tu retires le livre de la vitrine mais le gardes en rayon. Le compromis ne satisfait personne.", { P: [1, 0, 0, 4] }],
    ["Tu cèdes et retires le livre. Des lecteurs te le reprochent dans le livre d'or.", { honnete: -2, repute: -3, bonheur: -3, P: [0, -1, -1, 5] }]);
  t("club_lecture", "📖", "Créer un club de lecture", "Une table, douze fauteuils, un thé, un livre choisi par le groupe et des opinions qui se bousculent.", [1, 3], [0.5, "sociable"],
    ["Le club devient un rendez-vous incontournable. On s'y dispute avec chaleur, on s'y réconcilie avec des gâteaux.", { bonheur: 5, repute: 3, P: [3, 6, 4, 1], flag: { libr_lieu: 7 } }],
    ["Le club réunit six fidèles. Les discussions sont douces, la table est petite.", { bonheur: 2, P: [2, 3, 2, 1] }],
    ["Une dispute éclate sur un roman, deux membres se brouillent. Le club se disperse.", { bonheur: -3, P: [0, 0, -1, 3] }]);
  t("libraire_reprise", "🏠", "Reprendre la librairie", "Une librairie centenaire, un vieux libraire qui part, une cave pleine de livres rares et un bail à reprendre.", [2, 3], [0.5, "ambition"],
    ["Tu reprends, rénoves doucement, gardes l'âme de la maison. Les clients historiques te félicitent, les jeunes découvrent l'endroit.", { $: "s0.3", bonheur: 6, repute: 4, P: [4, 6, 5, 3], promote: true, flag: { libr_maison: 7 } }],
    ["Tu reprends avec un lourd prêt. La librairie tient, tu serres les dents.", { $: "s0.03", P: [3, 3, 3, 5] }],
    ["Tu découvres des dettes cachées dans les comptes. Tu mets trois ans à les rembourser.", { $: "-s0.25", bonheur: -6, P: [1, -1, -1, 8] }]);
  t("prix_litteraire", "🏆", "Faire gagner un livre à un prix", "Un roman que tu as défendu pendant six mois est en lice pour un prix. Tu as vendu cent exemplaires à toi seul.", [2, 3], [0.4, "intel"],
    ["Le roman remporte le prix. L'auteur te remercie en direct à la télévision, ta librairie est prise d'assaut.", { $: "s0.3", repute: 8, bonheur: 7, P: [5, 5, 8, 3], flag: { libr_flair: 8 }, pub: "📣 $nom a défendu le roman qui remporte un grand prix." }],
    ["Le roman termine finaliste. Ta librairie profite d'un petit regain d'intérêt.", { $: "s0.05", repute: 3, P: [4, 3, 4, 2] }],
    ["Le roman est oublié dès la première sélection. Tu t'en consoles avec ses lecteurs fidèles.", { bonheur: -3, P: [2, 0, 0, 3] }], { req: "libr_conseil", w: 6 });
  t("pilier_rue_livres", "👑", "Devenir le pilier de la rue des livres", "Un siècle de librairie, des auteurs qui passent, une réputation de conseil et un fauteuil derrière le comptoir.", [3, 3], [0.55, "bonte"],
    ["Tu règnes avec bonhomie sur le quartier des livres. Les auteurs te dédicacent leurs romans, les étudiants t'appellent « tonton Dostoïevski ».", { $: "s0.4", bonheur: 8, repute: 6, P: [4, 6, 7, 2], promote: true }],
    ["Tu tiens ta librairie avec dignité. Tes clients vieillissent avec toi, c'est ton plus beau métier.", { $: "s0.1", bonheur: 5, P: [3, 4, 4, 2] }],
    ["Un loyer qui explose menace la rue entière. Tu mènes la bataille avec les voisins, l'issue est incertaine.", { bonheur: -4, repute: 2, P: [1, 2, 1, 7] }], { req: "libr_maison", w: 6 });
}

// ---------- Guide touristique ----------
{
  const t = M("guide_tourisme");
  t("premiere_visite", "🗺️", "Mener ta première visite", "Vingt touristes, un parapluie jaune, trois siècles d'histoire à raconter en une heure et un monsieur qui interrompt tout.", [0, 1], [0.5, "sociable"],
    ["Tu captives le groupe avec des anecdotes et un peu de théâtre. Ils applaudissent, te laissent des pourboires et des sourires.", { $: "s0.03", bonheur: 3, repute: 2, P: [3, 5, 3, 2], flag: { guide_voix: 4 } }],
    ["Tu récites le programme. Le groupe suit, poliment, sans émotion.", { P: [1, 2, 1, 2] }],
    ["Tu te trompes de siècle devant tout le monde. Le monsieur te corrige, tu ris pour ne pas pleurer.", { bonheur: -3, repute: -2, P: [0, 0, -1, 4] }]);
  t("groupe_difficile", "😵", "Gérer un groupe difficile", "Quarante touristes, un enfant qui court, un monsieur qui dit « c'est mieux chez nous » et une dame qui se perd toutes les cinq minutes.", [0, 3], [0.5, "charme"],
    ["Tu gardes ton calme, plaisantes, réorganises le groupe. Tout le monde finit par rire, tu repars avec un joli pourboire.", { $: "s0.05", repute: 3, P: [3, 5, 3, 4] }],
    ["Tu tiens bon, un peu rouge. Le groupe te remercie à moitié.", { P: [1, 1, 1, 5] }],
    ["Tu perds un touriste. Il est retrouvé quarante minutes plus tard dans une boulangerie, heureux.", { bonheur: -3, P: [0, 0, -1, 6] }]);
  t("histoire_complexe", "📜", "Raconter une histoire sensible", "Un lieu de mémoire douloureuse, des descendants dans le groupe, une version officielle que tu trouves incomplète.", [1, 3], [0.55, "honnete"],
    ["Tu racontes avec précision et respect, sans emphase. Une vieille dame te serre la main, les yeux humides.", { honnete: 3, bonte: 2, repute: 4, P: [4, 4, 5, 3] }],
    ["Tu racontes la version officielle. Le groupe est calme, la visite est correcte.", { P: [2, 2, 1, 2] }],
    ["Tu romances, une inexactitude passe. Un historien dans le groupe te reprend, la visite devient pénible.", { bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("langue_etrangere", "🗣️", "Guider en langue étrangère", "Un groupe japonais, un interprète indisponible, trente mots appris en vitesse et un dictionnaire de poche.", [1, 3], [0.5, "intel"],
    ["Tu improvises avec gestes, sourires et quelques mots. Le groupe t'adopte, t'offre des petits cadeaux.", { $: "s0.05", repute: 3, bonheur: 4, P: [4, 5, 4, 3], flag: { guide_langues: 6 } }],
    ["Tu te débrouilles à moitié. Le groupe est poli, un peu perdu.", { P: [2, 2, 2, 4] }],
    ["Tu inverses deux mots et dis une phrase très étrange. Le groupe éclate de rire, le guide japonais aussi.", { bonheur: 1, repute: -1, P: [1, 1, 0, 3] }]);
  t("intemperies_visite", "🌧️", "Maintenir une visite sous la pluie", "Un orage, un site extérieur, un groupe en ponchos, une mine de plus en plus sombre.", [1, 3], [0.5, "creatif"],
    ["Tu transformes la pluie en décor, racontes les histoires les plus sombres sous ton parapluie. Le groupe applaudit en trempant ses chaussures.", { $: "s0.05", repute: 3, bonheur: 3, P: [3, 5, 4, 4] }],
    ["Tu raccourcis la visite, tu offres un café. Le groupe est content, un peu trempé.", { P: [2, 3, 2, 4] }],
    ["Tu glisses et tombes en pleine explication. Le groupe hésite entre rire et inquiétude, un touriste te tend la main.", { bonheur: -2, sante: -1, P: [0, 0, -1, 5] }]);
  t("office_tourisme", "🏢", "Prendre la tête d'un office du tourisme", "Cinq salariés, un budget de promotion, une saison à préparer et une ville qui hésite entre charme et clichés.", [2, 3], [0.5, "ambition"],
    ["Tu lances une campagne originale, valorises des lieux inattendus. La fréquentation grimpe de vingt pour cent.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true, flag: { guide_office: 7 } }],
    ["Tu renouvelles la brochure. La fréquentation tient, rien de plus.", { $: "s0.05", P: [2, 3, 2, 3] }],
    ["Une campagne maladroite provoque la colère des habitants. Tu t'excuses publiquement, la saison démarre mal.", { repute: -4, bonheur: -4, P: [0, -2, -2, 7] }]);
  t("visite_celebre", "🌟", "Guider une personnalité", "Un acteur incognito, deux gardes du corps, un parcours à improviser et une envie de selfie que tu dois contenir.", [2, 3], [0.5, "charme"],
    ["Tu le guides avec naturel, sans le reconnaître. Il te remercie, te laisse un mot, publie une photo avec toi.", { $: "s0.3", repute: 5, bonheur: 4, P: [4, 5, 6, 3] }],
    ["Tu fais une visite polie. Il te remercie d'un geste, tu gardes le secret.", { $: "s0.05", P: [2, 2, 2, 2] }],
    ["Tu demandes un selfie. Il refuse froidement, tu rentres dépité.", { bonheur: -3, P: [0, -1, -1, 4] }]);
  t("campagne_ville", "📣", "Lancer une campagne de la ville", "Un slogan, une affiche, un clip de trente secondes et un maire qui tient à son idée de « ville du sourire ».", [2, 3], [0.5, "creatif"],
    ["Ta campagne devient virale. Les réseaux sociaux la relaient, la ville est sur toutes les lèvres.", { $: "s0.2", repute: 6, bonheur: 5, P: [4, 6, 7, 3] }],
    ["Ta campagne passe inaperçue. Quelques sourires, quelques pins, peu d'effets.", { P: [2, 2, 2, 3] }],
    ["Ta campagne est détournée sur les réseaux. La ville devient un mème, tu apprends à rire.", { bonheur: -2, repute: -2, P: [1, -1, 0, 5] }], { req: "guide_office", w: 6 });
  t("roi_visites", "👑", "Devenir le roi des visites guidées", "Un nom connu, un livre, des visites réservées trois mois à l'avance et un public qui te suit de ville en ville.", [3, 3], [0.5, "charme"],
    ["Tu règnes sur les visites guidées. Tes tours sont complets, ton livre fait référence, tu inspires une génération de guides.", { $: "s0.5", repute: 7, bonheur: 7, P: [4, 6, 8, 3], promote: true }],
    ["Tu continues à guider avec le sourire. La gloire est modeste, la joie est vraie.", { $: "s0.15", bonheur: 5, P: [3, 4, 4, 2] }],
    ["Un concurrent copie ton parcours, t'accuse de plagiat. L'affaire est classée, tu en gardes un goût amer.", { repute: -3, bonheur: -4, P: [1, -1, -1, 6] }], { req: "guide_voix", w: 6 });
}

// ---------- Aviation et voyages ----------
{
  const t = M("hotesse_air");
  t("premier_embarquement", "🛫", "Gérer ton premier embarquement", "Cent quatre-vingts passagers, un vol en retard, un monsieur qui refuse de laisser son bagage et une file qui s'allonge.", [0, 1], [0.5, "charme"],
    ["Tu règles le problème avec un sourire et trois mots bien placés. L'embarquement se termine dans les temps, ton chef t'adresse un clin d'œil.", { $: "s0.03", repute: 2, P: [3, 4, 3, 5], flag: { air_calme: 4 } }],
    ["Tu perds dix minutes mais tout le monde monte. Le monsieur grommelle.", { P: [1, 1, 0, 5] }],
    ["Tu te trompes de porte. Quinze passagers se retrouvent dans le mauvais terminal, le vol part sans eux.", { bonheur: -4, repute: -3, P: [0, -1, -2, 8] }]);
  t("passager_stresse", "😰", "Rassurer un passager qui a peur de voler", "Une dame de soixante ans, des mains qui tremblent, une turbulence qui approche et un sac en papier à portée.", [0, 3], [0.55, "bonte"],
    ["Tu t'assois près d'elle, parles de ses enfants. Elle pleure, rit, se calme, te remercie en descendant.", { bonte: 2, bonheur: 4, repute: 3, P: [3, 5, 4, 4] }],
    ["Tu lui apportes un verre d'eau et un sourire. Elle serre les dents jusqu'à l'atterrissage.", { P: [1, 2, 1, 5] }],
    ["Tu es débordé et la laisse seule. Elle fait un malaise léger, le commandant rapporte l'incident.", { bonheur: -3, repute: -2, P: [0, -1, -1, 7] }]);
  t("turbulences_severes", "🌪️", "Tenir sous de fortes turbulences", "Le plateau des repas qui vole, des passagers qui crient, un chariot à sécuriser et un commandant qui t'appelle.", [1, 3], [0.5, "courage"],
    ["Tu sécurises la cabine, rassures chaque rangée, gardes ton calme. Les passagers applaudissent à l'atterrissage.", { repute: 4, bonheur: 3, P: [4, 5, 5, 8] }],
    ["Tu te cognes dans un coin de chariot mais tiens ton poste. Un bleu, un sourire forcé.", { sante: -1, P: [2, 2, 2, 8] }],
    ["Tu es projeté contre un siège, te fractures un poignet. Tu finis le vol sans un mot, soutenu par ton collègue.", { sante: -4, bonheur: -3, P: [1, 0, 0, 9] }]);
  t("passager_ivre_air", "🥴", "Gérer un passager ivre en vol", "Un homme bruyant, deux verres de trop, des insultes à la cabine et un vol de huit heures devant vous.", [1, 3], [0.5, "courage"],
    ["Tu le recadres avec calme, appelles le commandant, l'installes dans un siège isolé. Il s'endort, tu respires.", { repute: 3, P: [3, 4, 3, 7] }],
    ["Tu l'ignores, il continue. Une autre hôtesse vient t'aider, la nuit est longue.", { bonheur: -2, P: [1, 1, 0, 7] }],
    ["Il te bouscule et jette un plateau. Le commandant demande un déroutement, la police l'attend à l'arrivée.", { sante: -1, bonheur: -3, repute: 1, P: [1, 0, 1, 9] }]);
  t("urgence_cabine", "🩺", "Gérer une urgence médicale en vol", "Un homme s'effondre en classe économique. Un médecin se lève, le défibrillateur est dans le placard du fond.", [1, 3], [0.5, "courage"],
    ["Tu coordonnes l'équipe, installes le défibrillateur, assistes le médecin. L'homme revient à lui, vous êtes tous là, soufflés.", { bonte: 2, repute: 5, bonheur: 5, P: [5, 5, 6, 9], flag: { air_calme: 7 } }],
    ["Tu apportes le matériel et laisses le médecin gérer. L'homme est stabilisé, le vol dévié.", { P: [3, 3, 3, 9] }],
    ["Tu perds du temps à trouver le défibrillateur. L'homme n'y survit pas malgré tout, tu pleures dans l'office.", { bonheur: -9, P: [0, -1, 0, 10] }]);
  t("aeroport_galere", "🏢", "Gérer un retard massif", "Une tempête, trois cents passagers bloqués, des compagnies qui ne répondent plus et des cafés à épuisement.", [1, 3], [0.5, "charme"],
    ["Tu organises des bons de repas, des chambres d'hôtel, des explications. Les passagers t'en savent gré, certains te font la bise.", { $: "s0.05", repute: 4, P: [3, 5, 4, 7] }],
    ["Tu fais ce que tu peux, avec une équipe réduite. Les passagers râlent, comprennent à moitié.", { P: [2, 2, 2, 8] }],
    ["Tu craques à minuit et pleures derrière un comptoir. Une passagère te serre dans ses bras, tu rentres chez toi vidé.", { bonheur: -3, P: [1, 1, 0, 9] }]);
  t("chef_cabine", "🎖️", "Devenir chef de cabine", "Une équipe de douze, une responsabilité sur les passagers et les protocoles, une casquette en plus.", [2, 3], [0.5, "ambition"],
    ["Tu diriges ton équipe avec douceur et rigueur. Les vols sont fluides, tes collègues te suivent avec joie.", { $: "s0.3", repute: 4, bonheur: 5, P: [4, 6, 5, 5], promote: true, flag: { air_chef: 7 } }],
    ["Tu prends ton poste avec modestie. Tu apprends à dire non sans lever la voix.", { $: "s0.08", P: [3, 4, 3, 5] }],
    ["Un conflit éclate dans ton équipe en plein vol. Le commandant s'en mêle, ton autorité en prend un coup.", { bonheur: -4, repute: -2, P: [1, -2, -1, 7] }]);
  t("vol_cinema", "🎬", "Accueillir une star en première classe", "Un acteur connu, une demande d'oreiller spécial, un selfie qu'un passager tente d'obtenir et un cocktail interdit.", [2, 3], [0.5, "charme"],
    ["Tu gères avec discrétion, l'acteur te laisse un mot signé, une photo avec ton équipe circule.", { $: "s0.1", repute: 4, bonheur: 4, P: [3, 5, 5, 3] }],
    ["Tu le sers avec élégance. Il te remercie d'un geste, tu gardes ton secret.", { P: [2, 3, 2, 2] }],
    ["Tu te trompes de cocktail. L'acteur le goûte, grimace, sourit poliment, tu rentres rouge.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("commandant_voyage", "✈️", "Devenir commandant de bord", "Quatre galons, trois cents passagers, une cabine qui sent le café et une voix qui doit rester calme.", [3, 3], [0.5, "ambition"],
    ["Tu prends les commandes de ton premier vol de commandant. À l'atterrissage, l'équipage t'applaudit, ton père t'envoie un télégramme.", { $: "s1", repute: 6, bonheur: 7, P: [5, 6, 7, 4], promote: true }],
    ["Tu gères le vol avec rigueur, sans éclat. Tu apprends à porter la casquette.", { $: "s0.3", P: [3, 4, 4, 4] }],
    ["Tu te trompes de fréquence à l'approche. Le contrôle rectifie, tu rougis dans ton casque.", { bonheur: -3, P: [1, 0, -1, 5] }], { req: "air_chef", w: 6 });
  t("dernier_vol_air", "🌅", "Voler une dernière fois", "Trente ans de ciel, un dernier vol, une arche d'eau à l'arrivée et ta famille dans la salle d'embarquement.", [3, 3], [0.65, "bonte"],
    ["Tu salues les passagers en cabine, une dernière annonce, les applaudissements, l'arche d'eau. Tu pleures sous ta casquette.", { bonheur: 9, repute: 4, P: [2, 5, 5, -3] }], null,
    ["Tu dis au revoir à ton équipe, sans bruit. Un jeune steward te tend un petit paquet, une étoile en carton.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "air_calme", w: 6 });
}

// ---------- Animation et colonies ----------
{
  const t = M("animateur");
  t("premier_jeu", "🎲", "Animer ton premier grand jeu", "Quarante enfants, un pré, une chasse au trésor à inventer sur le moment et un moniteur qui compte sur toi.", [0, 1], [0.5, "creatif"],
    ["Tu inventes un trésor, des indices, un pirate à moustache. Les enfants hurlent de joie, un parent te serre la main.", { $: "s0.03", bonheur: 4, repute: 2, P: [3, 5, 3, 3], flag: { anim_jeu: 4 } }],
    ["Tu improvises une version plus simple. Les enfants jouent, sans passion.", { P: [1, 2, 1, 3] }],
    ["Les indices sont trop difficiles. Deux enfants pleurent, un groupe s'égare, tu cours rassembler tout le monde.", { bonheur: -3, repute: -2, P: [0, 0, -1, 6] }]);
  t("enfant_malade", "🤒", "Gérer un enfant malade", "Un enfant de huit ans, fiévreux, des parents injoignables, un infirmier qui n'est pas là et une nuit à passer.", [0, 3], [0.55, "bonte"],
    ["Tu restes à son chevet, appelles le médecin de garde, rassures l'enfant. Il guérit en deux jours, ses parents t'écrivent une longue lettre.", { bonte: 3, bonheur: 3, repute: 3, P: [3, 4, 4, 5] }],
    ["Tu le surveilles, lui donnes de l'eau. La fièvre tombe au matin, tu t'endors sur la chaise.", { P: [2, 2, 2, 6] }],
    ["Tu tardes à appeler les secours. L'enfant est hospitalisé, tu y repenses de longues nuits.", { bonheur: -6, repute: -3, P: [0, -1, -2, 9] }]);
  t("conflit_enfants", "🥊", "Régler une bagarre", "Deux garçons de douze ans se bagarrent derrière le réfectoire, l'un d'eux saigne du nez, tout le monde regarde.", [0, 3], [0.5, "charme"],
    ["Tu sépares calmement, écoutes chacun, trouves un terrain d'entente. Ils jouent ensemble le lendemain.", { repute: 3, bonheur: 2, P: [3, 5, 3, 4] }],
    ["Tu sépares et sanctionnes. La tension persiste, tu surveilles de loin.", { P: [1, 1, 0, 5] }],
    ["Tu élèves la voix trop fort. Un enfant te répond, un parent s'en plaint, ta direction te convoque.", { bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("veillee_feu", "🔥", "Animer la veillée du feu de camp", "Trente enfants autour du feu, un accordéon, des chansons, des histoires qui font peur et des guimauves.", [1, 3], [0.5, "sociable"],
    ["Tu racontes une histoire de fantôme à rire et à frissons. Les enfants chantent jusqu'à minuit, tu rentres heureux.", { $: "s0.03", bonheur: 5, repute: 3, P: [3, 6, 4, 2], flag: { anim_jeu: 6 } }],
    ["Tu animes à moitié, avec un peu de fatigue. Les enfants s'endorment au bout d'une heure.", { P: [1, 2, 1, 2] }],
    ["Une guimauve enflammée tombe sur une chaussure. Panique, rires, pas de blessé, tu es mort de honte.", { bonheur: -2, P: [0, 0, 0, 4] }]);
  t("projet_pedagogique", "📚", "Monter un projet pédagogique", "Un séjour sur le thème de l'espace, trois mois de préparation, une direction sceptique et des parents attentifs.", [1, 3], [0.5, "creatif"],
    ["Ton projet est validé, financé, remarqué. Les enfants fabriquent des fusées, tu es félicité par l'inspecteur.", { $: "s0.1", repute: 4, bonheur: 4, P: [4, 5, 5, 3], flag: { anim_projet: 6 } }],
    ["Ton projet est validé avec des coupes. Il reste charmant, un peu court.", { P: [2, 3, 2, 3] }],
    ["Ton projet est refusé pour manque de sécurité. Tu le reprends en trois semaines, tu apprends la paperasse.", { bonheur: -3, P: [2, 0, 0, 5] }]);
  t("accident_sortie", "🚑", "Gérer un accident en sortie", "Un enfant se tord la cheville dans la montagne, trois heures de marche pour redescendre, un téléphone sans réseau.", [1, 3], [0.55, "courage"],
    ["Tu l'immobilises, organises le groupe, envoies deux adultes chercher du secours. L'enfant est évacué, tout le monde est sain et sauf.", { repute: 4, bonheur: 3, P: [4, 5, 5, 8] }],
    ["Tu portes l'enfant avec un collègue, redescends à la nuit tombée. Tout le monde est épuisé, content.", { sante: -2, P: [3, 3, 3, 8] }],
    ["Tu perds un groupe dans le brouillard. Les secours les retrouvent, l'enquête te questionne.", { bonheur: -6, repute: -4, P: [0, -2, -3, 10] }]);
  t("directeur_centre", "🏛️", "Devenir directeur de centre", "Soixante enfants, quinze animateurs, un budget et une équipe à fédérer.", [2, 3], [0.5, "ambition"],
    ["Tu diriges avec douceur et fermeté. Le centre devient une référence, les parents s'inscrivent en liste d'attente.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true, flag: { anim_centre: 7 } }],
    ["Tu tiens le centre. Les enfants sourient, les comptes sont justes, c'est une victoire.", { $: "s0.08", P: [3, 4, 3, 4] }],
    ["Une inspection relève des défauts de sécurité. Tu les corriges en quinze jours, ta confiance en prend un coup.", { $: "-s0.05", bonheur: -4, repute: -2, P: [1, -1, -1, 7] }]);
  t("festival_enfance", "🎪", "Organiser le festival de l'enfance", "Mille enfants, vingt stands, un spectacle de marionnettes, un orage possible et un maire enthousiaste.", [2, 3], [0.5, "creatif"],
    ["Le festival est un triomphe. Les enfants rient, les parents s'attardent, le maire te remercie en public.", { $: "s0.15", repute: 6, bonheur: 5, P: [4, 6, 6, 5], flag: { anim_festival: 7 } }],
    ["Le festival se déroule bien, avec un orage qui chasse la moitié des visiteurs.", { $: "s0.03", P: [2, 3, 2, 6] }],
    ["Un stand s'effondre, un enfant est légèrement blessé. L'enquête te questionne, le festival est arrêté.", { $: "-s0.1", bonheur: -6, repute: -4, P: [0, -2, -3, 9] }], { req: "anim_centre", w: 6 });
  t("responsable_enfance", "👑", "Devenir responsable de l'enfance de la ville", "Dix centres de loisirs, cent animateurs, une politique éducative à écrire et un conseil municipal attentif.", [3, 3], [0.5, "ambition"],
    ["Tu construis une politique ambitieuse, bien financée. La ville devient un modèle, les enfants te saluent dans la rue.", { $: "s0.4", repute: 7, bonheur: 7, P: [4, 6, 8, 3], promote: true }],
    ["Tu tiens ton poste avec soin. Les parents sont contents, les animateurs aussi.", { $: "s0.1", P: [3, 4, 4, 3] }],
    ["Une polémique sur un séjour éclate. Tu t'expliques longuement devant la presse, le conseil te soutient du bout des lèvres.", { repute: -4, bonheur: -4, P: [1, -2, -2, 7] }], { req: "anim_festival", w: 6 });
  t("retrouvailles_colo", "🏕️", "Retrouver d'anciens enfants", "Un homme de trente ans te reconnaît à la gare, il se souvient de ton nom et de ta chanson de colo.", [2, 3], [0.7, "bonte"],
    ["Il te remercie. Il dit que ces vacances lui ont appris à croire en lui. Tu rentres chez toi avec un sourire immense.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Il te serre la main sans te reconnaître. Tu ris, tu fredonnes la chanson dans le train.", { bonheur: 3, P: [0, 2, 1, 0] }], { req: "anim_jeu", w: 7 });
}

// ---------- Aide à domicile ----------
{
  const t = M("aide_domicile");
  t("premiere_visite_dom", "🏠", "Faire ta première visite", "Une dame de quatre-vingt-sept ans, une maison pleine de photos, un thé offert et un cœur qui bat un peu trop vite.", [0, 1], [0.5, "bonte"],
    ["Tu écoutes ses histoires, l'aides à faire sa toilette, ranges sans bruit. Elle t'appelle « ma petite » et te confie sa recette de confiture.", { $: "s0.03", bonte: 2, bonheur: 4, repute: 2, P: [3, 5, 3, 3], flag: { dom_lien: 4 } }],
    ["Tu fais les gestes avec application. Elle te remercie poliment, un peu silencieuse.", { P: [2, 2, 1, 3] }],
    ["Tu renverses de l'eau sur le tapis, tu t'excuses cent fois. Elle rit, tu rougis.", { bonheur: -2, P: [1, 0, 0, 4] }]);
  t("chute_domicile", "🆘", "Réagir à une chute", "Un monsieur est tombé dans sa salle de bain, il ne peut pas se relever, il t'appelle d'une voix faible.", [0, 3], [0.55, "courage"],
    ["Tu l'allonges avec précaution, appelles les secours, restes près de lui. Il sort de l'hôpital en bonne forme, te remercie.", { bonte: 3, repute: 4, bonheur: 4, P: [4, 5, 5, 7] }],
    ["Tu l'aides à se relever, appelles sa fille. Il refuse de consulter, tu t'inquiètes pendant trois jours.", { P: [2, 2, 2, 7] }],
    ["Tu tardes à réagir. Le monsieur reste une heure au sol, l'hôpital te le rappelle gentiment.", { bonheur: -5, repute: -2, P: [0, -1, -1, 8] }]);
  t("famille_exigeante", "😤", "Gérer une famille exigeante", "Une fille qui téléphone dix fois par jour, des reproches sur chaque geste, un ton sec qui monte à la moindre erreur.", [0, 3], [0.5, "charme"],
    ["Tu l'écoutes, tu la rassures, tu lui proposes un carnet de suivi. Elle se détend, te remercie du bout des lèvres.", { repute: 3, bonheur: 2, P: [3, 5, 3, 4] }],
    ["Tu encaisses en silence. Les reproches continuent, ta patience aussi.", { bonheur: -2, P: [1, 1, 0, 5] }],
    ["Tu te laisses aller à répondre. Elle appelle ta direction, une réunion te convoque.", { bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("maladie_alzheimer", "🧠", "Accompagner un malade d'Alzheimer", "Un ancien professeur qui ne reconnaît plus sa fille, qui te prend pour sa sœur, qui récite Racine à voix haute.", [1, 3], [0.55, "bonte"],
    ["Tu entres dans son monde avec douceur, récites Racine avec lui. Il rit, te serre la main. Sa fille t'écrit une lettre bouleversante.", { bonte: 3, bonheur: 5, repute: 3, P: [4, 6, 4, 5], flag: { dom_lien: 7 } }],
    ["Tu fais les gestes avec patience, sans entrer dans son récit. Il reste calme.", { P: [2, 3, 2, 5] }],
    ["Tu le contredis plusieurs fois. Il s'agite, pleure, tu t'en veux toute la nuit.", { bonheur: -5, P: [0, 0, -1, 7] }]);
  t("epuisement_aide", "🪫", "Gérer l'épuisement", "Douze visites par jour, des escaliers sans ascenseur, un dos qui chante et des familles qui comptent sur toi.", [1, 3], [0.5, "prudent"],
    ["Tu en parles à ta responsable, réorganises tes tournées, prends un jour de repos. Tu retrouves un peu d'énergie.", { sante: 2, bonheur: 4, P: [3, 2, 2, 2] }],
    ["Tu continues, tu serres les dents. Ton dos te le rappelle, ta bonne humeur aussi.", { sante: -2, P: [1, 1, 0, 6] }],
    ["Tu t'effondres un matin devant une porte. Un mois d'arrêt, un médecin sévère, des regrets.", { sante: -5, bonheur: -4, P: [0, -1, -1, 8] }]);
  t("fin_de_vie", "🕯️", "Accompagner une fin de vie", "Une femme de quatre-vingt-quinze ans, entourée de sa famille, qui te demande de rester à son chevet cette nuit.", [1, 3], [0.55, "bonte"],
    ["Tu restes, lui tiens la main, écoutes son dernier souvenir. Elle part en paix, sa famille te remercie en silence.", { bonte: 3, bonheur: -1, repute: 4, P: [4, 5, 5, 6] }],
    ["Tu restes un moment puis rentres. Elle part au matin, tu y penses longtemps.", { bonheur: -3, P: [2, 2, 2, 7] }],
    ["Tu n'oses pas rester, trop ému. Tu te le reproches des mois durant.", { bonheur: -6, P: [0, -1, -1, 8] }]);
  t("responsable_secteur", "📋", "Prendre la responsabilité d'un secteur", "Vingt aides à domicile, trois cents bénéficiaires, des plannings à tenir, des remplacements à trouver chaque jour.", [2, 3], [0.5, "ambition"],
    ["Tu organises les tournées avec justesse, formes les nouvelles. Le secteur devient une référence, les familles te remercient.", { $: "s0.2", repute: 4, bonheur: 4, P: [4, 6, 5, 5], promote: true, flag: { dom_chef: 7 } }],
    ["Tu tiens ton secteur avec rigueur. Les plannings sont lourds, tout est assuré.", { $: "s0.05", P: [3, 4, 3, 6] }],
    ["Une aide quitte le secteur en pleine nuit, plusieurs familles se retrouvent sans aide. Tu cours pendant quarante-huit heures.", { bonheur: -5, repute: -2, P: [0, -2, -1, 9] }]);
  t("formation_aidants", "🧑‍🏫", "Former de jeunes aides", "Dix recrues, un module de gestes qui sauvent, une salle de formation, des jeunes qui hésitent.", [2, 3], [0.55, "bonte"],
    ["Tu leur apprends les gestes et l'écoute. L'une d'elles te dit que tu lui as montré le sens du métier.", { bonte: 3, bonheur: 5, repute: 3, P: [4, 6, 4, 2] }],
    ["Tu enseignes avec sérieux, sans magie. Les jeunes apprennent, un peu raides.", { P: [3, 3, 3, 2] }],
    ["Tu t'énerves sur une erreur. Trois jeunes abandonnent la formation, tu t'en veux.", { bonheur: -3, repute: -1, P: [1, -1, -1, 4] }], { req: "dom_chef", w: 6 });
  t("directeur_service_aide", "🏢", "Diriger le service d'aide", "Cent salariés, deux mille bénéficiaires, un budget départemental serré et une pression qui monte.", [3, 3], [0.5, "ambition"],
    ["Tu diriges avec humanité et rigueur. Le service est cité en exemple, les salariés te respectent, les familles t'écrivent.", { $: "s0.4", repute: 6, bonheur: 6, P: [4, 6, 7, 4], promote: true }],
    ["Tu tiens le service dans un cadre étroit. Les chiffres sont justes, l'épuisement guette.", { $: "s0.1", P: [3, 4, 4, 5] }],
    ["Une baisse de budget brutale t'oblige à supprimer des heures. Tu portes le poids de chaque annonce.", { bonheur: -6, repute: -2, P: [1, -2, -1, 9] }], { req: "dom_chef", w: 6 });
}

// ---------- Énergies vertes ----------
{
  const t = M("installateur_solaire");
  t("premiers_panneaux", "☀️", "Poser tes premiers panneaux", "Un toit de tuiles, vingt panneaux de dix-huit kilos, un harnais, un vent qui monte et un propriétaire qui regarde d'en bas.", [0, 1], [0.5, "courage"],
    ["Tu poses sans accroc, câbles proprement. Le propriétaire te tend une bière, tu admires ton ouvrage sous le soleil.", { $: "s0.03", repute: 2, bonheur: 3, P: [4, 3, 3, 4], flag: { sol_main: 4 } }],
    ["Tu poses avec lenteur, retouches deux fixations. Le propriétaire ne dit rien, il compte les heures.", { P: [2, 1, 1, 4] }],
    ["Tu casses un panneau en le descendant. Le propriétaire soupire, le patron aussi.", { $: "-s0.05", bonheur: -3, repute: -2, P: [0, 0, -1, 5] }]);
  t("devis_solaire", "💶", "Défendre un devis honnête", "Une famille veut des panneaux, hésite sur la rentabilité, a peur des démarcheurs et demande ta franchise.", [1, 3], [0.55, "honnete"],
    ["Tu leur montres un calcul réaliste, sans promesses folles. Ils signent, te recommandent à toute leur rue.", { $: "s0.12", honnete: 3, repute: 4, P: [4, 4, 5, 3], flag: { sol_confiance: 6 } }],
    ["Tu enjolives un peu la rentabilité. Ils signent, tu ne dors pas très bien.", { $: "s0.2", honnete: -2, P: [1, 1, 0, 4] }],
    ["Tu promets des économies irréalistes. La famille découvre la vérité, vous finissez au tribunal.", { $: "-s0.2", honnete: -4, repute: -6, bonheur: -5, P: [-2, -2, -6, 8] }]);
  t("chantier_toiture", "🏠", "Gérer un chantier difficile", "Une toiture ancienne, des tuiles friables, une charpente douteuse, une pluie qui menace.", [1, 3], [0.5, "prudent"],
    ["Tu consolides, ajustes le plan, termines à l'heure. Le client est impressionné par ta rigueur.", { $: "s0.1", repute: 3, P: [5, 3, 4, 5] }],
    ["Tu repousses d'une journée. Le client comprend, la pluie aussi.", { P: [2, 2, 2, 5] }],
    ["Une tuile cède sous ton pied, tu te rattrapes de justesse à une poutre. Un grand frisson, un bleu et une journée perdue.", { sante: -2, bonheur: -3, P: [1, 0, 0, 8] }]);
  t("normes_electriques_sol", "📋", "Passer l'habilitation", "Un examen théorique, une pratique, un examinateur qui vérifie chaque câble et un certificat qui t'ouvre les grands chantiers.", [1, 3], [0.5, "intel"],
    ["Tu réussis l'habilitation avec les félicitations. Tu es promu chef d'équipe, ton patron te confie les chantiers industriels.", { $: "s0.2", repute: 3, P: [5, 3, 4, 3], promote: true }],
    ["Tu réussis de justesse. Tu étudies encore un mois pour être serein.", { P: [3, 1, 1, 3] }],
    ["Tu échoues à la pratique. Tu repasses dans trois mois, tu serres les dents.", { bonheur: -4, P: [1, 0, 0, 4] }]);
  t("arnaque_demarcheur", "🕵️", "Dénoncer une arnaque", "Un démarcheur du quartier vend des panneaux surpayés à des retraités, dans des contrats illisibles.", [1, 3], [0.55, "honnete"],
    ["Tu alertes la répression des fraudes et prévenez les victimes. L'escroc est arrêté, ta réputation d'honnête homme grandit.", { honnete: 3, repute: 5, P: [4, 4, 5, 4] }],
    ["Tu préviens quelques retraités autour de toi. Le démarcheur disparaît.", { bonte: 2, P: [2, 2, 2, 3] }],
    ["Tu ne dis rien, tu ne veux pas d'histoires. Une dame perd huit mille euros, tu l'apprends par un voisin.", { honnete: -2, bonheur: -4, repute: -2, P: [0, -1, -1, 5] }]);
  t("ferme_solaire", "🌾", "Équiper une ferme", "Mille mètres carrés de toiture, un agriculteur méfiant, un financement complexe et un chantier de six semaines.", [2, 3], [0.5, "prudent"],
    ["Tu orchestres le chantier avec rigueur. La ferme devient autonome, l'agriculteur t'offre un fromage tous les mois.", { $: "s0.3", repute: 5, bonheur: 4, P: [5, 5, 6, 4], flag: { sol_ferme: 7 } }],
    ["Tu livres avec deux semaines de retard. L'agriculteur râle, signe, te pardonne.", { $: "s0.08", P: [3, 3, 3, 5] }],
    ["Un défaut d'étanchéité provoque une fuite dans la grange. Tu rembourses les dégâts, tu te surveilles.", { $: "-s0.15", bonheur: -4, repute: -2, P: [1, -1, -1, 7] }]);
  t("entreprise_solaire", "🏢", "Créer ton entreprise solaire", "Un camion, une équipe de quatre, un site web et un carnet de commandes qui se remplit de rumeurs.", [2, 3], [0.5, "ambition"],
    ["Ton entreprise décolle. Les contrats se multiplient, tu embauches douze personnes, tu inaugures un entrepôt.", { $: "s0.6", bonheur: 5, repute: 4, P: [4, 6, 5, 6], promote: true, flag: { sol_patron: 7 } }],
    ["Ton entreprise tient à petite taille. Tu travailles toi-même sur les toits, tu aimes ça.", { $: "s0.08", P: [3, 3, 3, 5] }],
    ["Une loi change brutalement les aides, les commandes s'effondrent. Tu cherches un autre créneau.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("centrale_citoyenne", "🌍", "Monter une centrale citoyenne", "Cent habitants qui financent ensemble une toiture, une association, des réunions publiques et un maire curieux.", [2, 3], [0.5, "sociable"],
    ["La centrale est inaugurée avec fanfare. Les habitants touchent leurs premiers dividendes, ton nom est cité en exemple.", { $: "s0.2", bonte: 2, repute: 6, bonheur: 6, P: [4, 6, 7, 3] }],
    ["La centrale voit le jour avec un an de retard. Elle fonctionne, elle est aimée.", { $: "s0.03", P: [3, 4, 4, 3] }],
    ["Un conflit entre associés fait éclater le projet. Tu rembourses ceux qui t'ont fait confiance.", { $: "-s0.15", bonheur: -5, repute: -3, P: [1, -2, -1, 7] }], { req: "sol_confiance", w: 6 });
  t("parc_solaire", "🏞️", "Construire un parc solaire géant", "Vingt hectares, dix mille panneaux, un permis contesté, des riverains en colère et un investisseur pressé.", [3, 3], [0.45, "ambition"],
    ["Tu réalises le parc dans les temps, aménages une zone pour les abeilles. Les riverains se réconcilient avec le projet, la presse parle de toi.", { $: "s1.5", repute: 7, bonheur: 6, P: [5, 6, 8, 5], promote: true }],
    ["Tu livres le parc avec un an de retard. Il produit, il est moche, il est utile.", { $: "s0.3", P: [3, 4, 4, 6] }],
    ["Une contestation judiciaire bloque le parc pendant deux ans. L'investisseur se retire.", { $: "-s0.3", bonheur: -6, repute: -3, P: [0, -2, -2, 9] }], { req: "sol_patron", w: 6 });
  t("dernier_panneau", "🌅", "Poser ton dernier panneau", "Trente ans de toits. Un dernier chantier, un panneau à fixer sous le soleil d'été, ta fille qui t'aide.", [3, 3], [0.6, "bonte"],
    ["Tu poses le dernier panneau avec ta fille. Vous vous asseyez sur le toit, vous regardez la ville, elle te dit qu'elle reprendra l'entreprise.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu poses le dernier panneau en silence. Le soleil se couche, tu descends lentement l'échelle.", { bonheur: 5, P: [1, 3, 3, -1] }], { req: "sol_main", w: 6 });
}

// ---------- Vignes et grands crus ----------
{
  const t = M("viticulteur");
  t("premieres_vendanges", "🍇", "Faire tes premières vendanges", "Dix jours de coupe, un sécateur qui t'écorche, un dos qui gémit, des chants à midi et un vigneron qui goûte les raisins.", [0, 1], [0.5, "courage"],
    ["Tu coupes avec précision, tu portes les caisses en riant. Le soir, le vigneron te donne un verre de moût, tu pleures presque.", { $: "s0.03", bonheur: 4, repute: 2, P: [3, 4, 3, 4], flag: { vit_terre: 4 } }],
    ["Tu te coupes deux fois, tu tiens le rythme. Le vigneron te dit que c'est un baptême.", { sante: -1, P: [2, 2, 1, 4] }],
    ["Tu renverses une caisse sur une pente. Les raisins roulent, le vigneron soupire, les autres rient.", { bonheur: -3, P: [0, 0, 0, 5] }]);
  t("gelee_vigne", "🥶", "Sauver la vigne d'une gelée", "Un matin d'avril à moins quatre degrés, des bourgeons ouverts, des bougies à allumer dans les rangs.", [0, 3], [0.5, "courage"],
    ["Tu allumes des centaines de bougies avec le village. La vigne est sauvée, l'aube est dorée, tu sers du café à tout le monde.", { $: "-s0.03", repute: 4, bonheur: 5, P: [4, 5, 4, 7], flag: { vit_terre: 7 } }],
    ["Tu sauves la moitié des parcelles. La récolte sera réduite, le vin sera bon.", { $: "-s0.08", P: [2, 2, 2, 8] }],
    ["Tu te réveilles trop tard. La moitié de la récolte est perdue, la banque aussi s'en inquiète.", { $: "-s0.25", bonheur: -6, P: [0, -1, -1, 10] }]);
  t("grele", "🌩️", "Affronter la grêle", "Dix minutes d'orage de grêlons gros comme des noix, un rang de vigne déchiqueté et un vigneron qui fixe l'horizon.", [1, 3], [0.5, "prudent"],
    ["Tu avais pris une assurance. L'indemnisation te sauve l'année, tu réfléchis à un système de filets.", { $: "-s0.03", repute: 2, P: [3, 3, 2, 7] }],
    ["Tu sauves un tiers de la récolte. L'année est difficile, le vin sera rare.", { $: "-s0.12", bonheur: -3, P: [2, 1, 1, 8] }],
    ["Tu n'étais pas assuré. Le domaine perd trois quarts de la récolte, tu vends un tracteur.", { $: "-s0.3", bonheur: -7, P: [0, -2, -1, 10] }]);
  t("vinification", "🍷", "Vinifier ton premier grand vin", "Une cuve, un levain choisi, un assemblage à imaginer, une grande année et la peur de tout gâcher.", [1, 3], [0.5, "creatif"],
    ["Ton vin est une merveille. Il remporte une médaille, les cavistes te téléphonent, ton père en pleure.", { $: "s0.3", repute: 6, bonheur: 6, P: [5, 4, 7, 3], flag: { vit_cru: 7 } }],
    ["Ton vin est honnête, bien fait. Il se vend, sans éclat.", { $: "s0.05", P: [3, 3, 3, 2] }],
    ["Une cuve vire à l'acétique. Tu perds trois mille bouteilles, tu apprends la vigilance.", { $: "-s0.15", bonheur: -5, P: [1, -1, -1, 7] }]);
  t("negociant_prix", "💶", "Négocier avec un négociant", "Un grand négociant propose de racheter ta récolte à un prix fixe, deux ans, sans possibilité de te dédire.", [1, 3], [0.5, "prudent"],
    ["Tu négocies une clause de revalorisation. Tu signes un contrat solide, ton domaine est à l'abri des crises.", { $: "s0.15", repute: 3, P: [3, 5, 3, 4] }],
    ["Tu signes sans enthousiasme. Le prix est correct, ta liberté s'amenuise.", { $: "s0.05", P: [1, 2, 1, 4] }],
    ["Tu refuses et vends en direct. La saison est difficile, ton frigo se remplit de cartons de bouteilles.", { $: "-s0.1", bonheur: -3, P: [1, 0, 0, 7] }]);
  t("enotourisme", "🥂", "Ouvrir le domaine aux visiteurs", "Une salle de dégustation, des visites de cave, un gîte à retaper et des bus de touristes à accueillir.", [1, 3], [0.5, "charme"],
    ["Le domaine devient une adresse. Les touristes achètent par caisses, ta mère fait les gougères, ton père raconte l'histoire.", { $: "s0.25", repute: 4, bonheur: 5, P: [3, 6, 5, 4], flag: { vit_cru: 6 } }],
    ["Tu accueilles quelques groupes. Rien de spectaculaire, c'est agréable.", { $: "s0.05", P: [2, 3, 2, 3] }],
    ["Un visiteur ivre chute dans la cave. L'assurance joue, le gîte ferme un mois.", { $: "-s0.1", bonheur: -4, P: [0, -1, -1, 7] }]);
  t("domaine_heritage", "🏡", "Hériter ou racheter un domaine", "Trente hectares, un château de poche, des cuves à rénover, des cousins qui se disputent.", [2, 3], [0.5, "ambition"],
    ["Tu rachètes la part des cousins, modernises sans trahir. Le domaine est une fierté familiale, tes enfants y jouent.", { $: "s0.5", bonheur: 6, repute: 4, P: [4, 6, 5, 5], promote: true, flag: { vit_domaine: 7 } }],
    ["Tu te contentes de maintenir. Le domaine tient, ses charges aussi.", { $: "s0.05", P: [3, 3, 3, 5] }],
    ["Un conflit juridique avec les cousins dure trois ans. Le domaine se dégrade, ton sommeil aussi.", { $: "-s0.2", bonheur: -6, P: [0, -2, -1, 8] }]);
  t("classement_cru", "🏅", "Viser le classement en grand cru", "Une commission d'experts, des échantillons sur dix millésimes, un siècle de prétention et un test final.", [2, 3], [0.4, "prudent"],
    ["Ton domaine est classé grand cru. Tu bois un verre avec tes ancêtres en pensée, la salle de dégustation est inondée de fleurs.", { $: "s1.5", repute: 9, bonheur: 8, P: [6, 5, 10, 3], promote: true, flag: { vit_grand: 8 }, pub: "📣 $nom voit son domaine classé grand cru." }],
    ["Ton domaine est reconnu en premier cru. Tu retentes dans dix ans, serein.", { $: "s0.3", repute: 4, P: [4, 4, 4, 3] }],
    ["Le classement est refusé. Tu comprends qu'il manque dix ans de patience.", { bonheur: -5, P: [2, 0, 0, 5] }], { req: "vit_cru", w: 6 });
  t("grand_cru_classe", "👑", "Porter un grand cru classé", "Une étiquette qui se vend à mille euros, des importateurs asiatiques, des contrefaçons et un devoir de transmission.", [3, 3], [0.45, "prudent"],
    ["Tu gères le prestige avec modestie. Ton vin est servi aux grandes tables du monde, ton nom est dans les caves de chefs d'État.", { $: "s2", repute: 8, bonheur: 7, P: [5, 6, 9, 4], promote: true }],
    ["Tu tiens le cap, sans changer un millimètre. Le domaine vieillit avec grâce.", { $: "s0.5", P: [3, 4, 5, 3] }],
    ["Une affaire de contrefaçons ternit ta marque. Tu mènes une enquête, tu te défends, tu perds six mois.", { $: "-s0.2", repute: -5, bonheur: -5, P: [1, -2, -3, 8] }], { req: "vit_grand", w: 6 });
  t("derniere_vendange", "🍇", "Cueillir ta dernière grappe", "Quarante ans de ceps. Une dernière grappe cueillie avec ton fils qui prend le sécateur.", [3, 3], [0.65, "bonte"],
    ["Tu cueilles la dernière grappe, tu la partages avec ton fils. Il te dit que le domaine continuera comme tu l'as aimé.", { bonheur: 9, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu cueilles seul, sans cérémonie. Le soir, tu bois un verre de ta première cuvée en regardant les rangs.", { bonheur: 5, P: [1, 3, 3, -1] }], { req: "vit_terre", w: 6 });
}

// ---------- Action humanitaire ----------
{
  const t = M("ong_humanitaire");
  t("premiere_mission_ong", "🎒", "Partir pour ta première mission", "Un avion, un sac de trente kilos, un pays en crise, des vaccins à distribuer et une chaleur qui te frappe en descendant.", [0, 1], [0.5, "courage"],
    ["Tu t'adaptes, aides à monter une clinique mobile. À la fin, un enfant te tend un dessin, tu le gardes toute ta vie.", { $: "s0.03", bonte: 2, bonheur: 4, repute: 3, P: [4, 4, 4, 6], flag: { ong_terrain: 4 } }],
    ["Tu tiens le coup malgré la chaleur et la fatigue. Tu rentres amaigri et décidé.", { sante: -2, P: [2, 3, 2, 7] }],
    ["Tu tombes malade les premiers jours. Tu passes trois semaines à l'hôpital de campagne, honteux.", { sante: -5, bonheur: -3, P: [1, 0, 0, 7] }]);
  t("camp_refugies", "⛺", "Gérer un camp de réfugiés", "Dix mille personnes, une file pour l'eau, un chef de tribu qui veut des garanties et un hiver qui approche.", [1, 3], [0.5, "charme"],
    ["Tu organises la distribution avec les chefs de famille. L'eau coule, les tentes tiennent, les enfants vont à l'école de fortune.", { bonte: 2, repute: 5, bonheur: 4, P: [5, 5, 6, 8], flag: { ong_camp: 7 } }],
    ["Tu tiens le camp avec les moyens du bord. Des tensions éclatent, tu les apaises à moitié.", { P: [3, 3, 3, 9] }],
    ["Une rixe éclate à la distribution. Plusieurs blessés, l'ONG suspend ton poste le temps de l'enquête.", { bonheur: -6, repute: -3, P: [0, -2, -2, 10] }]);
  t("fonds_detournes", "💸", "Découvrir un détournement", "Un partenaire local détourne dix pour cent de l'aide. Il est l'ami du ministre et le seul à connaître les routes.", [1, 3], [0.55, "honnete"],
    ["Tu documentes, remontes à la direction, suspends les versements. L'affaire éclate, tu reçois des menaces mais tu tiens.", { honnete: 4, repute: 5, P: [4, 3, 5, 9] }],
    ["Tu négocies discrètement. Le partenaire arrête, l'amitié du ministre est préservée, ta conscience pas tout à fait.", { honnete: -1, P: [1, 1, 0, 7] }],
    ["Tu fermes les yeux pour ne pas fâcher. Une enquête de bailleurs révèle tout, ton nom est cité.", { honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -5, 10] }]);
  t("catastrophe_naturelle_ong", "🌊", "Réagir à un séisme", "Une ville rasée, cent mille sinistrés, deux avions de fret en attente et trois jours pour sauver ceux qui respirent encore.", [1, 3], [0.5, "courage"],
    ["Tu coordonnes les secours, les équipes cynophiles, les chirurgiens. Tu sauves des dizaines de vies, tu dors trois heures sur une bâche.", { sante: -2, bonte: 3, repute: 6, bonheur: 4, P: [5, 6, 8, 10], flag: { ong_camp: 8 } }],
    ["Tu fais ce que tu peux avec peu de moyens. Quelques vies sauvées, beaucoup d'impuissance.", { sante: -2, bonheur: -3, P: [3, 3, 3, 10] }],
    ["Tu te blesses lors d'une réplique. Rapatrié, tu apprends la nouvelle des bilans à l'hôpital.", { sante: -5, bonheur: -5, P: [1, 0, 0, 10] }]);
  t("retour_difficile", "🏠", "Rentrer chez toi", "Six mois de terrain, un appartement vide, des amis qui parlent de séries, un frigo plein de choses banales.", [1, 3], [0.5, "prudent"],
    ["Tu en parles à un psychologue de l'ONG, tu reprends tranquillement. Tu mets des mois à retrouver le goût des supermarchés.", { sante: 2, bonheur: 3, P: [3, 2, 2, -3] }],
    ["Tu te réfugies dans le travail. Tu te sens étranger partout, tu repars en mission plus vite que prévu.", { bonheur: -3, P: [1, 1, 1, 6] }],
    ["Tu t'isoles. Ta compagne te le reproche, vous vous séparez au bout de huit mois.", { bonheur: -7, P: [0, 0, 0, 7] }]);
  t("levee_de_fonds", "💰", "Lever des fonds", "Un gala, un mécène, un discours à prononcer, des images de terrain à montrer sans sombrer dans le pathos.", [2, 3], [0.5, "charme"],
    ["Tu racontes une histoire vraie, sans fard. La salle pleure, le mécène double sa promesse, le projet est sauvé.", { $: "s0.2", bonte: 2, repute: 5, P: [4, 6, 6, 4], flag: { ong_donateurs: 7 } }],
    ["Tu recueilles la moitié de ce que tu espérais. Le projet démarre petit.", { $: "s0.03", P: [2, 3, 3, 4] }],
    ["Un malaise s'installe pendant ton discours. La salle se tait, le mécène hésite, tu n'obtiens presque rien.", { bonheur: -4, repute: -2, P: [1, -1, -1, 6] }]);
  t("direction_association", "🏢", "Prendre la direction de l'association", "Cent salariés, un budget de dix millions, des bailleurs exigeants et des équipes éparpillées sur quatre continents.", [2, 3], [0.5, "ambition"],
    ["Tu structures l'association, impliques les terrains. Elle devient une référence, les dons augmentent, les équipes te suivent.", { $: "s0.4", repute: 5, bonheur: 5, P: [4, 6, 6, 6], promote: true, flag: { ong_direction: 8 } }],
    ["Tu tiens l'association avec méthode. Les crises passent, les dons stagnent.", { $: "s0.1", P: [3, 4, 3, 6] }],
    ["Un scandale éclate dans une mission, tu es désigné responsable. L'association perd la moitié de ses dons.", { $: "-s0.25", repute: -6, bonheur: -6, P: [-1, -3, -5, 10] }], { req: "ong_terrain", w: 6 });
  t("reconnaissance_internationale", "🏆", "Être récompensé", "Un prix humanitaire, une remise à Genève, des centaines de visages d'enfants dans ton esprit.", [3, 3], [0.5, "bonte"],
    ["Tu reçois le prix au nom de toute l'équipe. Tu dédies ton discours aux bénévoles, la salle se lève.", { $: "s0.3", repute: 8, bonheur: 8, P: [4, 6, 9, 3], promote: true }],
    ["Tu refuses le prix, jugeant qu'il revient aux équipes de terrain. L'association applaudit, le comité hésite.", { repute: 4, bonheur: 5, P: [3, 5, 5, 2] }],
    ["Tu es critiqué pour des échecs passés. Un journaliste ressort un vieux dossier, le prix est contesté.", { repute: -3, bonheur: -4, P: [1, -1, -2, 7] }], { req: "ong_direction", w: 6 });
  t("fondation_ong", "🌍", "Fonder ta propre ONG", "Un nom, un logo, un premier projet d'écoles en Afrique de l'Ouest, des soutiens, un compte en banque à ouvrir.", [3, 3], [0.5, "ambition"],
    ["Ton ONG se développe. Dix écoles ouvrent en trois ans, les enfants chantent ton nom sur un air de fête.", { $: "s1", bonte: 3, repute: 8, bonheur: 8, P: [4, 6, 8, 5], promote: true }],
    ["Ton ONG tient à petite échelle. Trois écoles, deux cents enfants, une grande fierté.", { $: "s0.2", bonheur: 5, P: [3, 4, 4, 4] }],
    ["Un partenaire local s'enfuit avec les fonds. Tu portes plainte, tu reconstruis péniblement.", { $: "-s0.25", bonheur: -6, repute: -2, P: [1, -2, -1, 9] }], { req: "ong_donateurs", w: 6 });
}

// ---------- Chasse de talents ----------
{
  const t = M("chasseur_tetes");
  t("premiere_approche", "📞", "Passer ton premier appel de chasse", "Un directeur financier en poste, une secrétaire qui filtre, un discours d'approche à répéter et un cœur qui bat.", [0, 1], [0.5, "charme"],
    ["Tu passes la barrière, intéresses le directeur à une conversation. Il te rappelle le soir, tu as ton premier entretien.", { $: "s0.05", repute: 2, P: [3, 4, 3, 3], flag: { chasse_voix: 4 } }],
    ["Tu laisses un message. Il ne rappelle pas, tu recommences à froid le lendemain.", { P: [1, 1, 0, 3] }],
    ["Tu te trompes de nom. Le secrétaire te fait répéter trois fois, tu raccroches en nage.", { bonheur: -3, repute: -1, P: [0, 0, -1, 4] }]);
  t("entretien_candidat", "🪑", "Mener un entretien décisif", "Une candidate brillante, un ego fragile, une entreprise cliente qui veut un profil rare et un CV qui ne ment pas.", [1, 3], [0.5, "intel"],
    ["Tu poses les bonnes questions, repères la perle. La candidate est embauchée, elle te remercie pendant dix ans.", { $: "s0.15", repute: 3, P: [4, 4, 4, 3], flag: { chasse_flair: 6 } }],
    ["Tu proposes la candidate sans enthousiasme. Elle est prise, avec des réserves.", { $: "s0.05", P: [2, 2, 2, 3] }],
    ["Tu te laisses séduire par un beau parleur. Il part au bout de trois mois, le client est furieux.", { $: "-s0.08", repute: -4, bonheur: -3, P: [0, -1, -3, 6] }]);
  t("client_exigeant_chasse", "😤", "Gérer un client capricieux", "Un PDG cherche un directeur marketing idéal, rejette tous les candidats et change le profil chaque semaine.", [1, 3], [0.5, "charme"],
    ["Tu refais le cahier des charges avec lui. Le profil devient clair, le candidat est trouvé en trois semaines.", { $: "s0.2", repute: 4, P: [4, 5, 4, 4] }],
    ["Tu proposes dix profils, il en rejette neuf. Le dixième est le bon, par chance.", { $: "s0.05", P: [2, 2, 1, 5] }],
    ["Tu perds patience, le PDG te retire le mandat. Tu perds un bon client.", { $: "-s0.08", bonheur: -3, repute: -2, P: [0, -1, -1, 6] }]);
  t("candidat_trop_beau", "🎭", "Démasquer un CV truqué", "Un diplôme d'une école inexistante, un parcours trop parfait, un ancien employeur qui ne répond pas.", [1, 3], [0.55, "honnete"],
    ["Tu vérifies, trouves les mensonges, préviens le client. Il te remercie, tu gagnes un nouveau contrat.", { honnete: 3, repute: 4, P: [5, 3, 5, 3] }],
    ["Tu poses des questions précises. Le candidat se dérobe, tu le laisses de côté.", { P: [2, 2, 2, 3] }],
    ["Tu proposes le candidat sans vérifier. Il est embauché, le mensonge éclate, l'entreprise te poursuit.", { $: "-s0.2", honnete: -3, repute: -6, bonheur: -5, P: [-2, -2, -6, 8] }]);
  t("debauchage", "🪝", "Débaucher un cadre clef", "Un directeur commercial d'un concurrent, un salaire doublé en jeu, une clause de non-concurrence et un mois de discussions.", [1, 3], [0.5, "charme"],
    ["Tu le convaincs de rejoindre ton client. Il apporte vingt clients, ton honoraire se compte en dizaines de milliers d'euros.", { $: "s0.4", repute: 4, P: [4, 6, 5, 4], flag: { chasse_reseau: 7 } }],
    ["Tu rates le candidat de justesse, il reste chez son employeur. Tu gardes un contact précieux.", { P: [2, 3, 2, 4] }],
    ["Le concurrent découvre ta manœuvre. Une plainte, un scandale, l'affaire fait la une des journaux d'affaires.", { $: "-s0.15", repute: -5, bonheur: -4, P: [-1, -2, -4, 8] }]);
  t("candidat_dechire", "💔", "Gérer un candidat déçu", "Un homme de cinquante ans, deux ans de chômage, ton refus à lui annoncer, une voix qui tremble.", [1, 3], [0.55, "bonte"],
    ["Tu lui parles avec franchise et douceur, lui donnes trois pistes concrètes. Il te remercie et te rappelle six mois plus tard, embauché.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 5, 4, 3] }],
    ["Tu envoies un message poli. Il ne répond pas, tu y penses encore.", { bonheur: -2, P: [1, 0, 0, 3] }],
    ["Tu oublies de le rappeler. Il t'écrit une lettre amère, tu la gardes dans un tiroir.", { bonheur: -4, repute: -2, P: [0, -1, -1, 4] }]);
  t("associe_cabinet", "🏢", "Devenir associé d'un cabinet", "Une plaque en laiton, un bureau avec vue, vingt consultants à diriger et un réseau à entretenir.", [2, 3], [0.5, "ambition"],
    ["Tu deviens associé. Ton réseau fait la différence, le cabinet double de taille en trois ans.", { $: "s0.8", repute: 5, bonheur: 5, P: [4, 6, 6, 4], promote: true, flag: { chasse_cabinet: 7 } }],
    ["Tu deviens associé avec une part modeste. Tu apprends le métier de la gestion.", { $: "s0.2", P: [3, 4, 3, 5] }],
    ["Un conflit avec un associé te coûte ton siège. Tu pars fonder ton propre cabinet, la gorge nouée.", { bonheur: -5, repute: -2, P: [1, -2, -1, 7] }], { req: "chasse_reseau", w: 6 });
  t("recrutement_ceo", "👑", "Recruter un directeur général", "Un groupe du CAC 40, vingt candidats d'exception, un conseil d'administration tendu et une décision qui engage dix mille salariés.", [2, 3], [0.45, "intel"],
    ["Tu trouves le bon profil, inattendu, audacieux. Le groupe redémarre, la presse te cite comme faiseur de rois.", { $: "s1.2", repute: 8, bonheur: 6, P: [5, 6, 8, 5], flag: { chasse_flair: 8 }, pub: "📣 $nom place un nouveau directeur général à la tête d'un grand groupe." }],
    ["Tu proposes un profil classique. Le conseil le choisit, sans bruit.", { $: "s0.3", P: [3, 4, 3, 5] }],
    ["Tu proposes un profil qui échoue en dix-huit mois. Le groupe vacille, ton nom est cité dans la presse économique.", { $: "-s0.2", repute: -6, bonheur: -5, P: [0, -3, -4, 9] }], { req: "chasse_cabinet", w: 6 });
  t("faiseur_carrieres", "👑", "Devenir le faiseur de carrières", "Un carnet d'adresses que tout le monde veut, un nom qui ouvre toutes les portes, un téléphone qui sonne à sept heures du matin.", [3, 3], [0.5, "charme"],
    ["Tu règnes sur le marché, formes ta relève, choisis tes mandats. Ton nom est une signature, les jeunes te regardent avec admiration.", { $: "s2", repute: 8, bonheur: 7, P: [5, 6, 9, 4], promote: true }],
    ["Tu continues à placer des talents, sans changer ta méthode. Le métier te va comme un gant.", { $: "s0.5", P: [3, 5, 5, 3] }],
    ["Une rumeur de favoritisme fait trembler ton nom. Tu te défends en trois interviews, le doute reste.", { repute: -4, bonheur: -4, P: [1, -2, -2, 7] }], { req: "chasse_flair", w: 6 });
}

// ---------- Accompagnement de vie ----------
{
  const t = M("coach_de_vie");
  t("premier_atelier", "🌱", "Animer ton premier atelier", "Douze personnes en cercle, un paperboard, un thème « oser changer » et un participant qui lève les yeux au ciel.", [0, 1], [0.5, "sociable"],
    ["Tu mènes l'atelier avec chaleur. Trois participants te serrent les mains, un autre s'inscrit à la session suivante.", { $: "s0.03", bonheur: 3, repute: 2, P: [3, 4, 3, 2], flag: { coach_voix: 4 } }],
    ["Tu déroules ton plan à la lettre. Les participants sont polis, un peu absents.", { P: [1, 2, 1, 2] }],
    ["Tu perds le fil, tu cherches ton paperboard. Une participante te rassure, tu rougis.", { bonheur: -3, P: [0, 0, -1, 4] }]);
  t("client_difficile_coach", "🧩", "Accompagner un client qui résiste", "Un cadre de quarante-cinq ans, des silences, des réponses toutes faites, une réticence palpable à chaque séance.", [1, 3], [0.5, "bonte"],
    ["Tu poses une question simple qui désarme. Il pleure, parle, avance. Quelques mois plus tard, il change de vie.", { $: "s0.1", bonte: 2, bonheur: 4, repute: 3, P: [4, 5, 4, 3], flag: { coach_trace: 6 } }],
    ["Tu pousses doucement, sans succès. La séance se termine sur un sourire poli.", { P: [1, 1, 0, 3] }],
    ["Tu lui donnes un conseil direct. Il se braque, ne revient plus, laisse un avis acerbe.", { bonheur: -3, repute: -3, P: [0, -1, -2, 5] }]);
  t("promesse_miracle", "🪄", "Résister à la promesse de miracle", "Un client veut des résultats en trois séances. Un confrère promet « dix fois plus de revenus en un mois ». La tentation grandit.", [1, 3], [0.55, "honnete"],
    ["Tu refuses de promettre l'impossible, tu proposes un travail honnête sur six mois. Le client s'engage, tu gagnes sa confiance.", { honnete: 3, repute: 3, P: [3, 4, 4, 3] }],
    ["Tu enjolives un peu. Le client est content, un mois, puis déçu.", { honnete: -2, P: [1, 1, 0, 4] }],
    ["Tu promets monts et merveilles. Le client demande à être remboursé, la presse locale s'empare de l'affaire.", { $: "-s0.15", honnete: -4, repute: -6, bonheur: -5, P: [-2, -2, -6, 8] }]);
  t("burnout_coach", "🪫", "Gérer ton propre épuisement", "Dix clients par jour, des histoires lourdes, un téléphone qui sonne le soir et un besoin urgent de silence.", [1, 3], [0.5, "prudent"],
    ["Tu reprends rendez-vous avec un confrère, limites ton agenda. Tu retrouves un équilibre, tu respires.", { sante: 2, bonheur: 5, P: [3, 1, 1, -2] }],
    ["Tu continues en serrant les dents. Tu écoutes plus de plaintes que tu n'en dors.", { sante: -2, P: [1, 0, 0, 6] }],
    ["Tu t'effondres devant un client. Tu prends un mois de congé, tu rumines.", { sante: -4, bonheur: -5, repute: -1, P: [0, -1, 0, 7] }]);
  t("livre_methode_coach", "📖", "Publier ta méthode", "Un livre qui promet de « changer votre vie en sept étapes », un éditeur enthousiaste, un titre coloré.", [1, 3], [0.5, "creatif"],
    ["Ton livre devient un best-seller. Tu donnes des conférences, ton agenda explose, tu te demandes qui est le coach.", { $: "s0.5", repute: 6, bonheur: 5, P: [3, 5, 7, 3], flag: { coach_livre: 7 } }],
    ["Ton livre se vend honnêtement. Quelques lecteurs te remercient par courrier.", { $: "s0.08", P: [2, 3, 2, 2] }],
    ["Un critique te reproche un contenu superficiel. Le papier circule, tu te défends sans conviction.", { repute: -3, bonheur: -3, P: [0, -1, -2, 4] }]);
  t("entreprise_coaching", "🏢", "Coacher une équipe d'entreprise", "Quarante salariés, un climat tendu, un PDG sceptique, deux jours de séminaire et un budget pour des activités de cohésion.", [1, 3], [0.5, "charme"],
    ["Tu fais naître l'écoute, rapproches les équipes. Le climat s'adoucit, le PDG te rappelle pour six autres séminaires.", { $: "s0.25", repute: 4, P: [4, 5, 5, 4] }],
    ["Le séminaire se déroule poliment. L'effet est limité, la satisfaction polie.", { $: "s0.05", P: [2, 2, 2, 3] }],
    ["Une activité blesse un salarié par maladresse. Un conflit éclate, tu quittes la salle sous les murmures.", { bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("podcast_coach", "🎧", "Lancer ton podcast", "Un micro, un studio improvisé dans le placard, des invités surprenants, des auditeurs qui t'écrivent.", [2, 3], [0.5, "charme"],
    ["Ton podcast devient une référence. Dix mille auditeurs par épisode, des sponsors, des lettres bouleversantes.", { $: "s0.3", repute: 6, bonheur: 6, P: [3, 6, 7, 3], flag: { coach_livre: 8 } }],
    ["Ton podcast attire une communauté fidèle. Elle est modeste, tu l'aimes.", { $: "s0.03", P: [2, 4, 3, 2] }],
    ["Tu dis une bêtise sur l'anxiété. Un clip circule, la polémique dure trois jours.", { repute: -4, bonheur: -4, P: [0, -2, -2, 6] }]);
  t("auteur_methodes", "🌟", "Devenir auteur de méthodes à succès", "Une collection de livres, une marque, une application, un public qui te réclame et un rythme qui s'emballe.", [2, 3], [0.45, "ambition"],
    ["Ta marque devient un empire du développement personnel. Tu embauches vingt coaches, ton nom est partout.", { $: "s1", repute: 7, bonheur: 5, P: [3, 6, 8, 5], promote: true }],
    ["Tu gardes une activité raisonnable. Tu publies, tu guides, tu vis tranquille.", { $: "s0.2", P: [3, 4, 4, 3] }],
    ["Un ancien client t'accuse d'avoir déformé son histoire dans un livre. L'affaire fait grand bruit.", { $: "-s0.15", honnete: -2, repute: -5, bonheur: -5, P: [0, -2, -4, 8] }], { req: "coach_livre", w: 6 });
  t("gourou_bienveillant", "🧘", "Devenir un gourou bienveillant", "Une communauté de milliers de personnes, un lieu de retraite, des disciples qui t'appellent maître et un doute grandissant.", [3, 3], [0.5, "bonte"],
    ["Tu refuses le titre de maître, fais de ta communauté un cercle d'égaux. Ton influence est réelle, saine, durable.", { $: "s0.6", bonte: 3, repute: 7, bonheur: 8, P: [3, 6, 8, 2], promote: true }],
    ["Tu continues à guider avec humilité. Les disciples sont fidèles, le doute reste.", { $: "s0.2", bonheur: 4, P: [2, 4, 4, 2] }],
    ["Un ancien membre dénonce des dérives. Une enquête s'ouvre, tu défends ton honneur, la presse n'a pas de pitié.", { $: "-s0.3", repute: -7, bonheur: -7, P: [0, -3, -6, 10] }], { req: "coach_trace", w: 6 });
}

// ---------- Animaux de cinéma ----------
{
  const t = M("dresseur_cine");
  t("premier_plateau", "🎬", "Entrer sur ton premier plateau", "Un tournage de film d'aventure, un chien qui doit aboyer sur commande, un metteur en scène nerveux et soixante personnes qui attendent.", [0, 1], [0.5, "bonte"],
    ["Ton chien fait exactement ce qu'on attend, du premier coup. Le metteur en scène hurle « formidable », tu essuies une larme de joie.", { $: "s0.05", bonheur: 4, repute: 3, P: [4, 4, 3, 3], flag: { dres_lien: 4 } }],
    ["Ton chien met trois prises à aboyer. Le plateau s'impatiente, l'équipe patiente.", { P: [2, 2, 1, 5] }],
    ["Ton chien s'échappe sur le plateau. La poursuite dure vingt minutes, le tournage est suspendu.", { bonheur: -4, repute: -2, P: [0, -1, -2, 7] }]);
  t("animal_capricieux", "🐈", "Gérer un chat qui refuse de jouer", "Une scène de salon, un chat censé s'asseoir sur les genoux de l'actrice, qui s'obstine à observer le plafond.", [0, 2], [0.5, "creatif"],
    ["Tu trouves l'astuce, une croquette cachée dans le décor. Le chat s'installe, ronronne, vole la scène.", { $: "s0.05", repute: 3, P: [4, 4, 3, 4] }],
    ["Tu abandonnes la scène et la tournes autrement. L'acteur est content, le chat aussi.", { P: [2, 2, 1, 4] }],
    ["Le chat griffe l'actrice. Un pansement, une scène coupée, un producteur soupçonneux.", { bonheur: -3, repute: -2, P: [0, -1, -2, 6] }]);
  t("welfare_plateau", "🛡️", "Défendre le bien-être animal", "Un producteur veut un cheval au galop dans un décor trop glissant. Tu sens le danger, l'équipe attend ton verdict.", [1, 2], [0.55, "courage"],
    ["Tu refuses la scène, proposes une alternative numérique. Le producteur tousse, accepte, le cheval est épargné.", { honnete: 3, bonte: 2, repute: 5, P: [4, 4, 6, 4], flag: { dres_ethique: 7 } }],
    ["Tu proposes de sécuriser le sol. La scène se tourne avec quelques ajustements.", { P: [2, 2, 2, 5] }],
    ["Tu cèdes sous la pression. Le cheval glisse, se blesse légèrement, l'affaire est étouffée, tu t'en veux.", { honnete: -3, bonheur: -5, repute: -3, P: [-1, -2, -2, 8] }]);
  t("animal_vedette", "⭐", "Faire d'un animal une vedette", "Un berger australien intelligent, un rôle principal dans un film familial, une presse qui veut le rencontrer.", [1, 2], [0.5, "charme"],
    ["Ton chien devient une star. Il reçoit des fans, des cadeaux, une statuette en carton. Tu restes humble, souriant.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 5, 6, 3], flag: { dres_vedette: 7 } }],
    ["Ton chien joue bien, le film passe, tu rentres chez toi avec un joli chèque.", { $: "s0.1", P: [3, 3, 3, 2] }],
    ["Ton chien mord un journaliste en pleine interview. L'incident fait le tour des réseaux, tu t'excuses.", { repute: -3, bonheur: -3, P: [0, -1, -1, 6] }]);
  t("animal_exotique_cine", "🐯", "Gérer un animal exotique sur le plateau", "Un tigre de six ans, un cirque partenaire, une scène de poursuite en studio et une assurance qui frémit.", [1, 2], [0.45, "courage"],
    ["Tu connais le tigre, tu lui parles, la scène se tourne avec calme et maîtrise. Le plateau applaudit, tu respires enfin.", { $: "s0.2", repute: 5, bonheur: 4, P: [5, 5, 6, 8] }],
    ["Tu limites la scène à des plans serrés. Le résultat est correct, sans éclat.", { P: [3, 2, 2, 7] }],
    ["Le tigre claque la porte de sa cage, la scène est interrompue, une équipe est évacuée. Tout le monde est sain et sauf.", { $: "-s0.05", bonheur: -5, repute: -3, P: [1, -1, -2, 10] }]);
  t("dressage_secret", "🔒", "Garder tes méthodes secrètes", "Une grande production veut connaître tes techniques, un concurrent t'espionne, un journaliste insiste.", [1, 2], [0.5, "prudent"],
    ["Tu proposes un contrat qui protège ta méthode. La production accepte, ton nom est protégé.", { $: "s0.1", repute: 3, P: [3, 4, 4, 3] }],
    ["Tu en dis un peu, le reste est ton secret. Tout le monde y gagne un peu.", { P: [2, 2, 2, 2] }],
    ["Tu te fais voler une technique par un concurrent. Tu ne dis rien, tu apprends à fermer les portes.", { bonheur: -3, P: [1, -1, -1, 4] }]);
  t("reconversion_animal", "🐾", "Accueillir un animal retraité", "Un vieux cheval qui a tourné dans vingt films, une retraite à organiser, une grange à aménager.", [1, 2], [0.6, "bonte"],
    ["Tu l'accueilles dans ton pré, lui donnes des pommes et des soins. Il vit ses dernières années en paix, l'équipe t'envoie des cartes.", { $: "-s0.03", bonte: 3, bonheur: 6, repute: 3, P: [3, 5, 4, 1], flag: { dres_ethique: 6 } }],
    ["Tu le places dans un refuge de confiance. Tu rends visite chaque dimanche.", { bonheur: 3, P: [2, 3, 2, 1] }],
    ["Tu n'as pas de place, le cheval part dans un autre refuge. Tu y penses pendant des mois.", { bonheur: -4, P: [0, -1, 0, 3] }]);
  t("chef_dresseur", "🎞️", "Devenir dresseur en chef", "Un grand studio, vingt animaux sous contrat, des plateaux sur trois continents et des assistants à former.", [2, 2], [0.5, "ambition"],
    ["Tu diriges une équipe de dresseurs réputée. Les studios te sollicitent, les animaux sont heureux, ton agenda est plein.", { $: "s0.6", repute: 6, bonheur: 6, P: [4, 6, 7, 4], promote: true }],
    ["Tu diriges ton équipe avec sérieux. Rien d'éclatant, tout est solide.", { $: "s0.15", P: [3, 4, 4, 3] }],
    ["Un accident sur un plateau te met en cause. L'enquête te blanchit, ta confiance s'en ressent.", { bonheur: -5, repute: -3, P: [1, -2, -2, 8] }], { req: "dres_lien", w: 6 });
  t("dresseur_stars", "🌟", "Devenir le dresseur des stars à quatre pattes", "Un nom connu des producteurs, une agence d'animaux, un chien oscarisé en rêve, un perroquet qui parle français.", [2, 2], [0.45, "charme"],
    ["Ton nom est synonyme d'animaux de talent. Les plus grandes productions te sollicitent, un animal de ton écurie reçoit un prix.", { $: "s1", repute: 8, bonheur: 8, P: [5, 6, 9, 3], promote: true, pub: "📣 $nom signe le dresseur des stars à quatre pattes." }],
    ["Tu règnes sur un petit cercle d'animaux et d'amis. Les journaux t'oublient, les animaux non.", { $: "s0.3", bonheur: 5, P: [3, 4, 4, 2] }],
    ["Un de tes animaux provoque un scandale en soirée. Tu paies l'addition, tu sauves la mise de justesse.", { $: "-s0.1", repute: -3, bonheur: -3, P: [1, -1, -1, 6] }], { req: "dres_vedette", w: 6 });
}

// ---------- Cinéma et théâtre ----------
{
  const t = M("acteur");
  t("premier_casting", "🎭", "Passer ton premier casting", "Quarante comédiens dans un couloir, un texte de dix lignes appris par cœur, une directrice de casting qui note sans lever les yeux.", [0, 1], [0.5, "charme"],
    ["Tu joues la scène avec une sincérité désarmante. La directrice lève enfin les yeux, sourit, te rappelle le lendemain.", { $: "s0.05", bonheur: 4, repute: 3, P: [4, 4, 3, 3], flag: { act_regard: 4 } }],
    ["Tu oublies une phrase, la rattrapes. On te dit « merci, on vous rappellera », sans conviction.", { P: [2, 1, 1, 3] }],
    ["Tu perds ton texte au milieu de la scène. Silence, tousse, tu quittes la salle sans te retourner.", { bonheur: -4, P: [0, 0, -1, 5] }]);
  t("role_figurant_nuit", "🌙", "Tenir un tournage de nuit", "Douze heures dans la pluie artificielle, un costume trempé, un assistant qui répète « on la refait » et un café tiède.", [0, 1], [0.5, "prudent"],
    ["Tu tiens le rythme, ne te plains pas. Le réalisateur remarque ton calme, te glisse une réplique sur la dernière prise.", { $: "s0.05", repute: 2, P: [3, 3, 3, 5], flag: { act_regard: 5 } }],
    ["Tu grelottes, tu finis la nuit, tu rentres à l'aube sans un mot. Tu y es.", { sante: -1, P: [2, 1, 1, 6] }],
    ["Tu tombes malade, tu rates deux jours de tournage. L'assistant te remplace sans bruit.", { sante: -3, bonheur: -3, P: [0, -1, -1, 6] }]);
  t("replique_cle", "💬", "Défendre ta réplique clé", "Trois lignes qui font basculer la scène, un partenaire de jeu plus célèbre, un metteur en scène qui t'observe.", [1, 3], [0.5, "creatif"],
    ["Ta réplique fait mouche. La salle de montage la garde, la presse la cite, ton agent te rappelle plus vite.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 3], flag: { act_regard: 7 } }],
    ["Tu dis ta réplique correctement. Elle passe, sans écho.", { P: [3, 2, 2, 2] }],
    ["Tu bégaies au pire moment. Le metteur en scène coupe la scène, tu rentres en silence.", { bonheur: -4, repute: -2, P: [1, 0, -1, 4] }]);
  t("agent_artistique", "📇", "Choisir ton agent", "Deux agents te proposent un contrat. L'un est célèbre, froid, pressé. L'autre est modeste, passionné, loyal.", [1, 3], [0.5, "prudent"],
    ["Tu choisis le modeste. Il se bat pour toi, te trouve des rôles de caractère, vous grandissez ensemble.", { bonte: 1, repute: 3, bonheur: 4, P: [3, 5, 4, 3], flag: { act_agent: 7 } }],
    ["Tu choisis le célèbre. Il te place dans trois castings, puis t'oublie.", { $: "s0.05", P: [2, 3, 2, 4] }],
    ["Tu signes les deux contrats par erreur. Un conflit éclate, un procès, une soirée de honte.", { $: "-s0.1", bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("scene_partenaire", "💞", "Jouer une scène intime avec un partenaire", "Une scène d'amour à jouer avec un acteur que tu connais à peine, un plateau fermé, une coordinatrice présente.", [1, 3], [0.55, "bonte"],
    ["Vous parlez d'abord, vous fixez des limites, vous jouez avec confiance. La scène est belle, le plateau respire.", { bonte: 2, repute: 4, bonheur: 4, P: [4, 5, 5, 2] }],
    ["Vous répétez en silence, la scène est correcte. Un malaise léger demeure.", { P: [2, 2, 2, 3] }],
    ["Tu ne dis pas que tu es mal à l'aise. La scène passe, tu en gardes un goût amer.", { bonheur: -5, P: [1, 0, 0, 4] }]);
  t("tournage_difficile", "🎬", "Survivre à un réalisateur tyrannique", "Un réalisateur qui hurle, des prises à quinze reprises, des assistants terrifiés et un budget qui explose.", [1, 3], [0.5, "courage"],
    ["Tu gardes ton calme, proposes des solutions, calmes le plateau. Le réalisateur t'adresse un « merci » rare.", { repute: 4, bonheur: 3, P: [5, 4, 5, 6] }],
    ["Tu encaisses, tu tiens la durée. Le film sort, honorable, tu n'y reviens pas.", { bonheur: -2, P: [2, 2, 2, 6] }],
    ["Tu craques en pleine prise et quittes le plateau. La production te remplace, la presse en parle.", { bonheur: -5, repute: -3, P: [-1, -2, -2, 8] }]);
  t("premiere_festival", "🌟", "Défendre ton film en festival", "Une montée des marches, un smoking prêté, une salle de mille personnes, un film qui peut tout changer.", [2, 4], [0.5, "charme"],
    ["Le film est ovationné douze minutes. Les critiques te citent, les offres affluent, ton agent ne dort plus.", { $: "s0.6", repute: 8, bonheur: 7, P: [5, 6, 9, 4], flag: { act_etoile: 7 }, pub: "📣 $nom est ovationné lors d'une montée des marches." }],
    ["Le film reçoit un accueil poli. Tu rencontres des producteurs, tu repars avec trois cartes.", { $: "s0.05", repute: 2, P: [3, 4, 3, 3] }],
    ["Le film est sifflé. Tu sors par la porte de service, la presse lâche des mots durs.", { bonheur: -5, repute: -4, P: [0, -2, -3, 7] }], { req: "act_regard", w: 6 });
  t("role_contre_emploi", "🎭", "Jouer contre ton emploi", "On te propose un rôle d'homme cruel alors que tu es connu pour ta douceur. Un pari, un risque.", [2, 4], [0.5, "creatif"],
    ["Tu te transformes. Les critiques sont stupéfaites, la presse parle de révélation, tu gagnes un nouveau public.", { $: "s0.3", repute: 7, bonheur: 5, P: [6, 4, 8, 4], flag: { act_etoile: 7 } }],
    ["Tu joues le rôle sans révolutionner ta carrière. Les critiques sont tièdes.", { $: "s0.05", P: [3, 3, 3, 3] }],
    ["Le public refuse ta transformation. Le film ne marche pas, ton image souffre un temps.", { repute: -4, bonheur: -4, P: [1, -2, -3, 6] }]);
  t("oscar_cesar", "🏆", "Être nommé pour un grand prix", "Une cérémonie, un smoking, une enveloppe, quatre autres nommés et une caméra qui te fixe.", [3, 4], [0.45, "charme"],
    ["Ton nom est annoncé. Tu montes sur scène, bredouilles un remerciement à ta mère, la salle se lève.", { $: "s1.5", repute: 10, bonheur: 9, P: [5, 6, 10, 3], promote: true, flag: { act_trophee: 10 }, pub: "📣 $nom reçoit un prix prestigieux." }],
    ["Un autre gagne. Tu applaudis, tu souris, tu rentres, tu y retournes dans cinq ans.", { $: "s0.2", repute: 3, bonheur: 1, P: [4, 4, 4, 3] }],
    ["Tu trébuches sur le tapis rouge devant mille caméras. Tu ris, l'image tourne en boucle, tu en fais une force.", { bonheur: -2, repute: 1, P: [2, 1, 2, 5] }], { req: "act_etoile", w: 6 });
  t("derniere_scene", "🎞️", "Jouer ta dernière scène", "Quarante ans de cinéma, une dernière scène sur un plateau, une équipe qui retient son souffle.", [4, 4], [0.6, "bonte"],
    ["Tu dis la dernière réplique. Le plateau applaudit debout, le réalisateur pleure, tu emportes ta chaise de tournage.", { bonheur: 9, repute: 5, P: [3, 6, 7, -3] }], null,
    ["Tu joues la scène en silence, tu salues d'un geste. Le soir, tu rentres à pied, sans cérémonie.", { bonheur: 6, P: [2, 4, 4, -2] }], { req: "act_trophee", w: 6 });
}

// ---------- Création de contenu adulte ----------
{
  const t = M("createur_adulte");
  t("premiere_publication_ca", "📱", "Lancer ton premier compte", "Une plateforme, un pseudonyme, un profil à créer, une hésitation avant de publier et une promesse faite à toi-même.", [0, 1], [0.5, "prudent"],
    ["Tu fixes tes règles, ce que tu montres et ce que tu gardes. Ta communauté démarre doucement, tu te sens maître du jeu.", { $: "s0.05", bonheur: 3, P: [3, 4, 2, 4], flag: { ca_regles: 5 } }],
    ["Tu te lances sans plan précis. Quelques abonnés, beaucoup de doutes.", { $: "s0.01", P: [1, 1, 0, 5] }],
    ["Tu publies trop vite sous ton vrai nom. Une connaissance te reconnaît, la gêne dure des semaines.", { bonheur: -5, repute: -3, P: [0, 0, -2, 7] }]);
  t("anonymat_ca", "🎭", "Protéger ton anonymat", "Un voisin qui te regarde bizarrement, un message d'un inconnu qui connaît ton quartier et une vie double à gérer.", [0, 3], [0.55, "prudent"],
    ["Tu changes d'adresse numérique, verrouilles tes comptes, installes des règles strictes. Ta tranquillité revient.", { bonheur: 3, P: [3, 2, 3, -2] }],
    ["Tu changes quelques mots de passe. L'inquiétude persiste, sans suites.", { P: [1, 1, 1, 4] }],
    ["Un abonné te retrouve. Il te harcèle quelques semaines, tu portes plainte et déménages.", { $: "-s0.1", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("famille_secret", "🤐", "Parler de ton activité à ta famille", "Un déjeuner du dimanche, ta mère qui demande des nouvelles du travail, ton frère qui plaisante et un cœur qui s'emballe.", [1, 3], [0.55, "honnete"],
    ["Tu parles avec calme. Ta mère met longtemps à répondre, puis te serre la main. Elle te dit qu'elle t'aime d'abord.", { honnete: 3, bonheur: 5, P: [2, 4, 2, 3], flag: { ca_regles: 7 } }],
    ["Tu éludes, tu mens par omission. Le secret reste, la distance grandit un peu.", { bonheur: -2, P: [1, 0, 0, 4] }],
    ["Ton frère découvre ton compte et le dit à toute la famille. Les cris s'éternisent, le silence aussi.", { bonheur: -7, repute: -2, P: [0, -1, -2, 8] }]);
  t("collab_createur", "🤝", "Accepter une collaboration", "Un créateur connu te propose une collaboration. Il est charmant, un peu pressant, ses conditions sont floues.", [1, 3], [0.55, "prudent"],
    ["Tu fixes les conditions par écrit, refuses ce qui te met mal à l'aise. La collaboration est un succès, vous restez amis.", { $: "s0.2", repute: 3, bonheur: 4, P: [3, 5, 4, 3] }],
    ["Tu acceptes avec réserve. Le résultat est correct, sans plus.", { $: "s0.05", P: [2, 2, 1, 3] }],
    ["Tu te laisses entraîner sans cadre. Le résultat te met mal à l'aise, tu le retires, l'amitié se fissure.", { bonheur: -5, repute: -2, P: [0, -1, -1, 5] }]);
  t("fuite_contenu", "💧", "Gérer une fuite de contenu", "Tes contenus payants circulent gratuitement sur un forum, des centaines de captures, une colère qui monte.", [1, 3], [0.5, "prudent"],
    ["Tu actives les demandes de retrait, fais appel à un service spécialisé. La plupart des liens disparaissent en deux semaines.", { $: "-s0.03", bonheur: 1, P: [3, 2, 2, 5] }],
    ["Tu en retires une partie, laisses le reste. Le manque à gagner est limité, la lassitude est grande.", { $: "-s0.05", bonheur: -2, P: [1, 0, 0, 6] }],
    ["Tu paniques, publies une diatribe. Elle alimente le sujet, tes abonnés se partagent entre soutien et moqueries.", { bonheur: -4, repute: -3, P: [0, -1, -2, 7] }]);
  t("harcelement_ligne", "🛡️", "Faire face aux insultes", "Des commentaires haineux, un compte qui te cible, des messages que tu n'oses plus lire.", [1, 3], [0.55, "courage"],
    ["Tu bloques, signales, parles à une amie et à un avocat. Tu portes plainte, la communauté te soutient en masse.", { bonte: 1, bonheur: 2, repute: 3, P: [3, 3, 4, 5] }],
    ["Tu te protèges en limitant les commentaires. Le calme revient, sans réponse.", { P: [2, 1, 1, 5] }],
    ["Tu réponds à chaud, la situation empire. Tu fermes le compte quelques semaines.", { $: "-s0.08", bonheur: -6, repute: -2, P: [0, -1, -1, 8] }]);
  t("banque_compte_ferme", "🏦", "Se faire fermer un compte", "Ta banque te prévient qu'elle clôture ton compte à cause de la nature de tes revenus. Aucun recours clair.", [1, 3], [0.5, "prudent"],
    ["Tu as déjà un second compte dans une banque neutre. Le virement se fait, tu changes les prélèvements en trois jours.", { $: "-s0.02", P: [3, 2, 2, 4] }],
    ["Tu perds quelques semaines à ouvrir un nouveau compte. Un conseiller s'excuse en rougissant.", { $: "-s0.05", bonheur: -3, P: [1, 0, 0, 5] }],
    ["Plusieurs virements sont bloqués. Tu mets deux mois à récupérer tes revenus, ton loyer en paie le prix.", { $: "-s0.2", bonheur: -6, P: [0, -1, -1, 8] }]);
  t("agence_gestion", "📊", "Déléguer à une agence", "Une agence propose de gérer tes réseaux, ta promotion et ta modération contre trente pour cent. Elle est sympathique.", [2, 4], [0.5, "prudent"],
    ["Tu signes avec une clause de sortie, un droit de regard sur tout. L'agence fait doubler tes revenus, tu respires.", { $: "s0.4", repute: 3, bonheur: 4, P: [4, 5, 4, 3], flag: { ca_agence: 7 } }],
    ["Tu signes sans lire la fin. L'agence prend sa part, tu reprends le contrôle plus tard.", { $: "s0.1", P: [2, 2, 2, 4] }],
    ["L'agence détourne une partie de tes revenus. Un avocat te sauve, tu perds six mois.", { $: "-s0.2", bonheur: -5, repute: -2, P: [0, -2, -2, 8] }]);
  t("star_plateforme_ca", "🌟", "Devenir une star de la plateforme", "Des centaines de milliers d'abonnés, un nom connu, des offres de marques et un équilibre fragile à protéger.", [3, 4], [0.5, "ambition"],
    ["Tu refuses les pressions et fixes tes propres règles. Ton audience te suit, tes revenus triplent, tu gardes ton intimité.", { $: "s1.5", repute: 6, bonheur: 6, P: [3, 6, 7, 4], promote: true, flag: { ca_empire: 8 } }],
    ["Tu continues à ton rythme. Tes revenus sont confortables, ta vie privée aussi.", { $: "s0.3", P: [3, 4, 4, 3] }],
    ["Une rumeur déforme ton parcours, les médias s'en emparent. Tu réponds avec dignité, la tension reste.", { repute: -4, bonheur: -5, P: [1, -2, -3, 8] }], { req: "ca_agence", w: 6 });
  t("reconversion_ca", "🌱", "Préparer ta reconversion", "Dix ans de contenu derrière toi, un capital accumulé, une envie de monter une marque de vêtements.", [3, 4], [0.55, "prudent"],
    ["Tu lances ta marque, avec une équipe fiable. Les ventes démarrent bien, tu apprends un nouveau métier avec bonheur.", { $: "s0.5", bonheur: 7, repute: 4, P: [4, 5, 5, 3] }],
    ["Tu lances ta marque à petite échelle. Les ventes sont timides, la fierté réelle.", { $: "s0.05", bonheur: 3, P: [2, 3, 3, 3] }],
    ["Une marque partenaire te lâche en apprenant ton passé. Tu apprends à ne plus te cacher.", { bonheur: -3, P: [1, -1, -1, 5] }], { req: "ca_regles", w: 6 });
}

// ---------- Cascades et effets spéciaux ----------
{
  const t = M("cascadeur_pro");
  t("premiere_chute", "🧗", "Réussir ta première chute", "Un décor de six mètres, un matelas géant, un coordinateur qui te dit « tu n'as qu'à fermer les yeux et sauter ».", [0, 1], [0.5, "courage"],
    ["Tu sautes, tu retombes en position parfaite. L'équipe applaudit, le coordinateur te serre la main, tu souris sans bruit.", { $: "s0.05", bonheur: 4, repute: 3, P: [4, 3, 3, 5], flag: { casc_sang_froid: 4 } }],
    ["Tu sautes en hésitant, retombes de travers. Un bleu au dos, une deuxième prise à tourner.", { sante: -1, P: [2, 1, 1, 6] }],
    ["Tu rates ton atterrissage. Une côte fêlée, trois semaines d'arrêt, un coordinateur inquiet.", { sante: -3, bonheur: -3, P: [0, 0, -1, 8] }]);
  t("scene_voiture", "🚗", "Cascader une voiture", "Un virage à cent à l'heure, un tonneau préparé, une équipe de quinze personnes qui retient son souffle.", [1, 3], [0.5, "prudent"],
    ["Le tonneau est parfait. Le réalisateur crie « coupez » et tout le monde applaudit, tu sors de la voiture en tremblant de joie.", { $: "s0.2", repute: 5, bonheur: 5, P: [5, 4, 6, 8], flag: { casc_sang_froid: 6 } }],
    ["Tu réussis la scène en deux prises, un peu raide. Le coordinateur te donne une tape dans le dos.", { $: "s0.05", P: [3, 2, 3, 8] }],
    ["La voiture part de travers et s'arrête contre un mur. Tu sors avec une entorse, le plan est refait avec une doublure numérique.", { sante: -3, bonheur: -3, P: [1, 0, 0, 9] }]);
  t("feu_cascade", "🔥", "Traverser un mur de feu", "Un gel ignifuge, deux pompiers à proximité, une consigne de douze secondes et un grand souffle de chaleur.", [1, 3], [0.5, "courage"],
    ["Tu traverses, tu cours, tu t'effondres dans les bras des pompiers, indemne, hilare.", { $: "s0.15", repute: 5, bonheur: 5, P: [5, 4, 6, 9] }],
    ["Tu traverses en retenant ton souffle, la cheville légèrement brûlée. Le coordinateur s'excuse.", { sante: -2, P: [3, 2, 3, 9] }],
    ["Ton gant prend feu trop tôt. Une brûlure sérieuse, quinze jours d'arrêt, un silence glacial.", { sante: -5, bonheur: -4, P: [1, -1, -1, 10] }]);
  t("blessure_cascade", "🩹", "Gérer une blessure grave", "Une fracture ouverte, un hôpital, un chirurgien sévère, un contrat en suspens et une peur sourde.", [1, 4], [0.5, "courage"],
    ["Tu rééduques avec rigueur, reviens au bout de huit mois. Le coordinateur t'offre un rôle plus technique, tu rebondis.", { sante: -1, bonheur: 2, repute: 3, P: [4, 3, 4, 4], flag: { casc_cicatrice: 6 } }],
    ["Tu reviens trop vite, tu travailles à moitié. Tu apprends à écouter ton corps, durement.", { sante: -3, P: [2, 1, 1, 5] }],
    ["La blessure te laisse une raideur durable. Tu abandonnes les plus grosses cascades, un deuil.", { sante: -5, bonheur: -5, P: [1, -1, -1, 7] }]);
  t("assurance_cascade", "📑", "Négocier ton assurance", "Un contrat qui limite les risques couverts, une production pressée, un assureur méfiant, une clause en petites lettres.", [1, 3], [0.5, "prudent"],
    ["Tu lis chaque ligne, exiges des couvertures claires. La production cède, tu es rassuré pour les trois prochains films.", { $: "s0.05", honnete: 1, repute: 3, P: [3, 4, 3, 3] }],
    ["Tu signes en faisant confiance. Aucun incident, mais la clause te trotte dans la tête.", { P: [1, 1, 0, 4] }],
    ["Une cascade tourne mal, l'assurance refuse de payer. Tu t'endettes pour tes soins.", { $: "-s0.25", sante: -2, bonheur: -6, P: [0, -2, -1, 8] }]);
  t("conseil_acteur", "🎬", "Doubler une star", "Un acteur célèbre te demande ta doublure pour une scène de combat. Il a peur, il veut bien paraître, il te regarde droit dans les yeux.", [1, 4], [0.5, "charme"],
    ["Tu fais la cascade avec grâce. L'acteur te remercie, te présente à son agent, te cite dans un entretien.", { $: "s0.2", repute: 5, bonheur: 4, P: [4, 5, 5, 6] }],
    ["Tu fais la cascade dans l'ombre, sans bruit. Le film sort, ton nom n'apparaît pas.", { $: "s0.08", P: [3, 2, 2, 6] }],
    ["L'acteur change d'avis en pleine prise, exige de la faire lui-même. Il se blesse légèrement, la production te rend responsable.", { $: "-s0.05", repute: -3, bonheur: -3, P: [1, -1, -2, 8] }]);
  t("equipe_cascade", "🧑‍🤝‍🧑", "Monter ton équipe", "Cinq cascadeurs fidèles, une idée d'agence, un nom à trouver et un carnet d'adresses de réalisateurs.", [2, 4], [0.5, "sociable"],
    ["Ton équipe est fiable, respectée. Les productions la réclament, vous partagez les risques et les dîners.", { $: "s0.3", repute: 4, bonheur: 5, P: [4, 6, 5, 6], promote: true, flag: { casc_equipe: 7 } }],
    ["Ton équipe fonctionne avec des hauts et des bas. Vous tenez bon, vous grandissez doucement.", { $: "s0.05", P: [3, 4, 3, 6] }],
    ["Un membre de ton équipe se blesse gravement. Tu portes la culpabilité, l'équipe se disperse.", { sante: 0, bonheur: -6, repute: -2, P: [1, -2, -1, 9] }]);
  t("superproduction", "💥", "Coordonner une scène de superproduction", "Trente cascadeurs, des explosions, des hélicoptères, un budget de dix millions de dollars pour trois minutes d'écran.", [3, 4], [0.45, "intel"],
    ["Tu coordonnes la scène avec précision. Aucun blessé, les images sont spectaculaires, le réalisateur te cite aux remerciements.", { $: "s1", repute: 8, bonheur: 7, P: [6, 5, 8, 8], promote: true, flag: { casc_legende: 8 }, pub: "📣 $nom coordonne une scène de superproduction." }],
    ["Tu livres la scène avec deux jours de retard. La production râle, valide, tu respires.", { $: "s0.3", P: [4, 4, 4, 8] }],
    ["Un cascadeur se brise le bras sur une explosion. L'enquête te blanchit, la nuit est longue.", { $: "-s0.1", sante: -1, bonheur: -5, repute: -2, P: [1, -2, -2, 10] }], { req: "casc_equipe", w: 6 });
  t("prix_cascade", "🏅", "Recevoir un prix de la profession", "Une cérémonie de cascadeurs, des anciens qui boitent, un trophée en forme de casque, une salle qui te connaît.", [3, 4], [0.5, "bonte"],
    ["Tu reçois le prix des mains d'un ancien que tu admires. Tu le dédies à ceux qui ne sont pas revenus, la salle se tait puis applaudit.", { $: "s0.2", repute: 7, bonheur: 7, P: [4, 5, 8, 3] }],
    ["Tu reçois un prix honorifique, tu remercies ton équipe en trois phrases.", { repute: 3, bonheur: 4, P: [3, 4, 4, 3] }],
    ["Tu refuses le prix par superstition. Un ancien te regarde avec compassion, tu rentres perplexe.", { bonheur: -2, P: [1, 0, 0, 3] }], { req: "casc_cicatrice", w: 6 });
  t("legende_risque", "👑", "Devenir une légende du risque", "Trente ans de chutes, un corps cabossé, des anciens qui te saluent, un jeune cascadeur qui te demande conseil.", [4, 4], [0.55, "bonte"],
    ["Tu transmets ton savoir, tu formes la relève. Une jeune te dit un jour qu'elle a choisi le métier à cause de toi.", { $: "s2", bonte: 2, repute: 9, bonheur: 9, P: [5, 6, 10, 3], promote: true }],
    ["Tu prends ta retraite avec une montre et des souvenirs. Tu ris à l'idée de tout ce que tu as traversé.", { $: "s0.3", bonheur: 6, P: [3, 4, 5, 0] }],
    ["Une vieille blessure te rattrape, tu arrêtes brusquement. Un deuil, un nouveau départ.", { sante: -3, bonheur: -4, P: [1, 0, 1, 5] }], { req: "casc_legende", w: 6 });
}

// ---------- Archéologie sous-marine ----------
{
  const t = M("chasseur_epaves");
  t("premiere_plongee_epave", "🤿", "Faire ta première plongée sur une épave", "Quarante mètres, un navire du dix-huitième siècle, une visibilité de trois mètres et un souffle qui s'emballe.", [0, 1], [0.5, "courage"],
    ["Tu te laisses guider par ton binôme, regardes la coque sans te presser. En remontant, tu pleures de joie dans ton détendeur.", { $: "s0.05", bonheur: 5, repute: 2, P: [4, 3, 3, 6], flag: { eve_mer: 4 } }],
    ["Tu paniques un instant à trente mètres, remontes lentement. Le binôme sourit, tu respires.", { P: [2, 1, 1, 7] }],
    ["Une panne de lampe te fait perdre ton binôme dans le noir. Il te retrouve en quelques minutes, tu en gardes une peur durable.", { sante: -2, bonheur: -4, P: [0, 0, -1, 9] }]);
  t("fouille_amphore", "🏺", "Fouiller un site d'amphores", "Un carré de dix mètres, des amphores romaines couchées dans le sable, une brosse fine et des mains qui tremblent.", [0, 3], [0.5, "prudent"],
    ["Tu dégages une amphore intacte, scellée, avec sa dédicace. L'équipe te félicite, un conservateur arrive le lendemain.", { $: "s0.1", repute: 4, bonheur: 5, P: [5, 4, 5, 4], flag: { eve_trouvaille: 6 } }],
    ["Tu dégages des tessons, patiemment. Chaque pièce est cataloguée, la journée s'achève à bout de souffle.", { P: [3, 2, 2, 4] }],
    ["Tu brises une amphore en la soulevant. L'archéologue ne dit rien, il regarde longtemps les morceaux.", { bonheur: -4, repute: -2, P: [0, -1, -1, 5] }]);
  t("pillards", "🏴‍☠️", "Face aux pilleurs d'épaves", "Un bateau de plongeurs sans autorisation sur ton site, des sacs de butin visibles, une radio qui crachote.", [1, 3], [0.55, "courage"],
    ["Tu préviens les garde-côtes, filmes les plongeurs, tiens bon. Ils sont arrêtés, ton site est protégé, la presse t'appelle.", { honnete: 2, repute: 5, P: [4, 4, 6, 7], flag: { eve_mer: 7 } }],
    ["Tu les fais fuir en approchant, sans preuve. Ils reviendront, tu le sais.", { P: [2, 1, 1, 7] }],
    ["Tu les affrontes en bateau. Un coup de rame, une côte fêlée, ils s'en vont avec du butin.", { sante: -3, bonheur: -4, P: [0, -1, -1, 9] }]);
  t("tempete_mer", "🌊", "Affronter une tempête sur le site", "Un front qui arrive, un bateau à rapatrier, trois plongeurs en immersion et un capitaine qui dit « maintenant ».", [1, 3], [0.5, "courage"],
    ["Tu rappelles les plongeurs, remontes le matériel en trente minutes. Vous rentrez au port sous les vagues, tout le monde est sain et sauf.", { repute: 4, bonheur: 4, P: [4, 5, 5, 9] }],
    ["Tu rapatries ton équipe mais perds un compresseur. L'équipement coûte cher, les vies comptent plus.", { $: "-s0.08", P: [3, 3, 3, 9] }],
    ["Un plongeur remonte trop vite, un accident de décompression l'envoie au caisson. Il s'en sort, l'enquête te questionne.", { sante: -1, bonheur: -6, repute: -3, P: [0, -2, -2, 10] }]);
  t("autorisation_fouille", "📑", "Obtenir l'autorisation de fouiller", "Un dossier de deux cents pages, un comité de patrimoine, un budget serré et un ministère qui prend son temps.", [1, 3], [0.5, "intel"],
    ["Ton dossier est validé du premier coup. L'équipe se met au travail, tu offres des croissants à la préfecture.", { $: "s0.1", repute: 4, P: [5, 3, 5, 3] }],
    ["Ton dossier revient avec des remarques. Tu corriges, patientes six mois, tu obtiens ton permis.", { P: [3, 2, 2, 4] }],
    ["Ton dossier est refusé. Un rival obtient le site, tu apprends l'amertume.", { bonheur: -5, repute: -2, P: [1, -1, -1, 5] }]);
  t("tresor_decouvert", "💰", "Découvrir un trésor", "Un coffre au fond du sable, des pièces d'or, un lingot qui reflète ta lampe, un silence intense.", [2, 4], [0.4, "courage"],
    ["Tu fais déclarer le trésor, signes un accord de partage avec l'État. Ton nom est cité dans les journaux, la gloire est douce.", { $: "s2", repute: 9, bonheur: 8, P: [6, 5, 10, 4], promote: true, flag: { eve_gloire: 8 }, pub: "📣 $nom découvre un trésor sous la mer." }],
    ["Tu documentes la découverte, sans fanfare. Le musée récupère les pièces, ton nom figure en petite ligne.", { $: "s0.3", repute: 4, bonheur: 4, P: [5, 3, 5, 4] }],
    ["Le coffre est un leurre, une fausse piste d'un ancien pilleur. Tu repars sans rien, dépité.", { bonheur: -4, P: [1, 0, 0, 5] }], { req: "eve_trouvaille", w: 6 });
  t("mecene_epave", "💼", "Trouver un mécène", "Un homme d'affaires passionné d'histoire, une proposition de financement, une clause d'exclusivité qui t'inquiète.", [2, 4], [0.5, "prudent"],
    ["Tu négocies une charte claire. Le mécène finance deux saisons, vous partagez des dîners et des cartes anciennes.", { $: "s0.4", repute: 4, bonheur: 4, P: [4, 5, 5, 4], flag: { eve_mecene: 7 } }],
    ["Tu acceptes un petit financement sans exclusivité. Tu avances à ton rythme.", { $: "s0.1", P: [3, 3, 3, 4] }],
    ["Le mécène veut garder les pièces. Tu refuses, il te retire son aide, l'amertume dure.", { $: "-s0.1", bonheur: -3, P: [1, -1, -1, 6] }]);
  t("documentaire_epave", "🎥", "Tourner un documentaire", "Une équipe de télévision à bord, un narrateur célèbre, des plans d'épaves en lumière naturelle et un budget confortable.", [2, 4], [0.5, "charme"],
    ["Le film est un succès. Ton site devient une destination, les dons arrivent, les musées t'invitent.", { $: "s0.4", repute: 7, bonheur: 6, P: [4, 5, 7, 4] }],
    ["Le film passe sur une petite chaîne. Les images sont belles, l'audience limitée.", { $: "s0.05", repute: 2, P: [3, 3, 3, 3] }],
    ["Un montage trompeur te fait passer pour un chasseur de trésors cupide. Tu t'en défends longtemps.", { repute: -4, bonheur: -4, P: [1, -2, -3, 6] }], { req: "eve_mecene", w: 6 });
  t("musee_maritime", "🏛️", "Ouvrir une exposition", "Un musée maritime, trois cents objets restaurés, une vitrine avec ton nom en dessous et ta fille qui tient ta main.", [3, 4], [0.55, "bonte"],
    ["L'exposition attire des milliers de visiteurs. Un enfant te demande de dédicacer une amphore en carton, tu t'exécutes avec émotion.", { $: "s1", repute: 7, bonheur: 8, P: [5, 6, 8, 3], promote: true }],
    ["L'exposition est belle, modeste. Tu y retournes le dimanche.", { $: "s0.2", bonheur: 5, P: [4, 4, 5, 2] }],
    ["Un différend sur la propriété des objets retarde l'ouverture d'un an. Tu t'accroches à la patience.", { bonheur: -4, P: [2, 0, 1, 6] }], { req: "eve_trouvaille", w: 6 });
  t("legende_abysses", "👑", "Devenir une légende des abysses", "Quarante ans de plongées, une trentaine d'épaves, des jeunes archéologues qui te réclament, un dernier site à explorer.", [4, 4], [0.5, "courage"],
    ["Tu explores le site final avec une équipe de jeunes. Tu remontes avec une cloche en bronze, tu souris, tu pleures, tu es chez toi.", { $: "s2", bonte: 2, repute: 9, bonheur: 9, P: [6, 6, 10, 4], promote: true }],
    ["Tu ranges tes bouteilles avec émotion. Le dernier plongeur du village te prend dans ses bras.", { $: "s0.3", bonheur: 6, P: [3, 5, 5, 0] }],
    ["Un malaise en plongée t'oblige à t'arrêter. Tu écoutes ton corps, tu laisses la mer aux jeunes.", { sante: -3, bonheur: -3, P: [2, 1, 1, 5] }], { req: "eve_gloire", w: 6 });
}

// ---------- Cabinets et assemblées ----------
{
  const t = M("cabinet_pol");
  t("premier_dossier", "📁", "Rédiger ton premier dossier", "Une note d'une page sur une loi agricole, un patron qui lit en diagonale, un député qui attend sa synthèse pour onze heures.", [0, 1], [0.5, "intel"],
    ["Ta note est limpide. Le député la lit à voix haute en réunion, ton patron hoche la tête, tu rougis.", { $: "s0.05", repute: 3, bonheur: 3, P: [4, 4, 3, 3], flag: { cab_plume: 4 } }],
    ["Ta note est correcte, un peu longue. Le patron la réécrit en deux lignes.", { P: [2, 1, 1, 3] }],
    ["Ta note contient une erreur de chiffre. Le député la cite, un journaliste la relève, tu te fais tout petit.", { bonheur: -4, repute: -3, P: [0, -1, -2, 6] }]);
  t("permanence_electeurs", "🪑", "Tenir la permanence", "Un lundi matin, une file de dix électeurs, une dame qui ne comprend plus ses papiers, un homme furieux contre sa mairie.", [0, 3], [0.5, "bonte"],
    ["Tu écoutes chacun, notes tout, rappelles le soir même. L'électeur furieux t'envoie une lettre de remerciement.", { bonte: 2, repute: 3, bonheur: 3, P: [4, 5, 4, 3] }],
    ["Tu fais ce que tu peux, en notant les dossiers. Certains attendront, tu les relances.", { P: [2, 3, 2, 4] }],
    ["Tu t'agaces contre un électeur insistant. Il le dit à la presse locale, tu t'excuses.", { bonheur: -3, repute: -3, P: [0, -1, -2, 6] }]);
  t("amendement_nuit", "🌙", "Rédiger un amendement de nuit", "Trois heures du matin, un hémicycle qui bruisse, un amendement à rédiger avant le vote et un député qui s'endort.", [1, 3], [0.5, "creatif"],
    ["Ton amendement est précis, habile. Il est adopté, le ministre te regarde avec respect.", { $: "s0.2", repute: 5, bonheur: 4, P: [5, 4, 5, 5], flag: { cab_plume: 7 } }],
    ["Ton amendement est correct, il est rejeté de justesse. Tu rentres à l'aube, content de toi.", { P: [3, 2, 2, 5] }],
    ["Ton amendement contient une contradiction. Un opposant le démonte en trente secondes, le député te dévisage.", { bonheur: -4, repute: -3, P: [0, -1, -2, 7] }]);
  t("fuite_presse_cab", "📰", "Gérer une fuite dans la presse", "Un document confidentiel dans un journal, un patron furieux, un cabinet tout entier suspecté.", [1, 3], [0.55, "honnete"],
    ["Tu proposes une enquête interne, sans accuser. Le coupable se dénonce, l'équipe est soudée, tu respires.", { honnete: 2, repute: 4, P: [4, 4, 4, 7] }],
    ["Tu te tais, tu surveilles. La fuite s'éteint, la méfiance reste.", { bonheur: -2, P: [1, 0, 0, 7] }],
    ["Tu es soupçonné à tort. Ton patron te lance un regard glacial, tu mets des semaines à dissiper le doute.", { bonheur: -5, repute: -3, P: [0, -2, -2, 9] }]);
  t("reunion_conflit", "🗣️", "Arbitrer un conflit de couloir", "Deux conseillers se détestent, un dossier bloqué, un patron qui exige une solution avant la fin de la semaine.", [1, 3], [0.5, "charme"],
    ["Tu les réunis, écoutes chacun, proposes un compromis. Ils signent, se serrent la main du bout des doigts.", { repute: 4, bonheur: 3, P: [4, 6, 4, 5] }],
    ["Tu fais passer le dossier par un autre circuit. Le conflit demeure, le travail avance.", { P: [2, 2, 1, 5] }],
    ["Tu prends parti sans le vouloir. L'un des conseillers te traite de vendu, la rumeur court.", { bonheur: -4, repute: -3, P: [0, -2, -2, 7] }]);
  t("tentation_cadeau", "🎁", "Refuser un cadeau d'un lobbyiste", "Une montre de grande marque, un déjeuner dans un restaurant étoilé, un mot sur le dossier qui t'intéresse.", [1, 3], [0.6, "honnete"],
    ["Tu refuses poliment, déclares l'invitation, tout est limpide. Le lobbyiste sourit, respecte, revient avec des arguments propres.", { honnete: 3, repute: 4, P: [3, 3, 4, 3] }],
    ["Tu acceptes le déjeuner, refuses la montre. Un petit doute demeure, tu le portes.", { honnete: -1, P: [1, 2, 0, 4] }],
    ["Tu acceptes la montre. Un journaliste l'apprend, l'affaire éclate, ton patron te lâche.", { $: "-s0.1", honnete: -4, repute: -7, bonheur: -6, P: [-2, -3, -6, 10] }]);
  t("campagne_cabinet", "🗳️", "Piloter une campagne locale", "Une élection dans trois mois, un candidat touchant mais maladroit, des tracts à imprimer, des militants à motiver.", [2, 3], [0.5, "ambition"],
    ["Tu structures la campagne, soignes le message. Le candidat l'emporte avec trois points d'avance, tu pleures dans un café.", { $: "s0.3", repute: 6, bonheur: 6, P: [5, 6, 7, 5], promote: true, flag: { cab_victoire: 8 } }],
    ["La campagne est honorable. Le candidat perd de justesse, tu te promets de recommencer.", { $: "s0.05", repute: 2, bonheur: -2, P: [3, 4, 3, 5] }],
    ["Une gaffe du candidat fait basculer le scrutin. Il perd lourdement, tu portes la culpabilité.", { bonheur: -6, repute: -3, P: [1, -2, -2, 8] }], { req: "cab_plume", w: 6 });
  t("crise_gouvernement", "🚨", "Gérer une crise au sommet", "Un ministre dans la tourmente, une conférence de presse dans deux heures, des chiffres contradictoires et un téléphone qui chauffe.", [2, 3], [0.5, "intel"],
    ["Tu trouves la ligne, prépares trois réponses claires. Le ministre s'en sort avec les honneurs, tu es nommé directeur adjoint.", { $: "s0.4", repute: 6, bonheur: 5, P: [6, 5, 7, 8], promote: true }],
    ["Tu gères la crise avec méthode. Les journalistes repartent, la tension reste.", { $: "s0.08", P: [4, 3, 3, 8] }],
    ["Une réponse mal calibrée alimente la polémique. Le ministre est fragilisé, le cabinet aussi.", { bonheur: -5, repute: -4, P: [1, -2, -3, 10] }], { req: "cab_victoire", w: 6 });
  t("directeur_cabinet_ministre", "👑", "Devenir directeur de cabinet", "Un ministre qui te fait confiance, trente conseillers, un agenda de dix-huit heures par jour et un destin d'État entre les mains.", [3, 3], [0.5, "ambition"],
    ["Tu diriges le cabinet avec fermeté et discrétion. Le ministre réussit son mandat, tu es cité comme l'homme de l'ombre.", { $: "s1", repute: 8, bonheur: 6, P: [5, 6, 9, 6], promote: true }],
    ["Tu gères avec rigueur. Le mandat est sans éclat, les dossiers avancent.", { $: "s0.3", P: [4, 5, 5, 6] }],
    ["Une affaire éclate, le ministre doit démissionner. Tu quittes ton poste en silence, la tête haute.", { $: "-s0.1", bonheur: -6, repute: -3, P: [2, -2, -2, 9] }], { req: "cab_victoire", w: 6 });
}

// ---------- Hôpitaux et soins ----------
{
  const t = M("aide_soin");
  t("premiere_toilette", "🧼", "Faire ta première toilette", "Un patient âgé, une chambre de nuit, une pudeur à respecter et des gestes à apprendre, sous le regard d'une infirmière.", [0, 1], [0.5, "bonte"],
    ["Tu parles doucement, expliques chaque geste, respectes le silence. Le patient te dit merci, la tutrice sourit.", { $: "s0.03", bonte: 2, bonheur: 3, repute: 2, P: [3, 4, 3, 3], flag: { soin_main: 4 } }],
    ["Tu fais les gestes avec application, sans parole. Le patient se laisse faire.", { P: [2, 2, 1, 4] }],
    ["Tu te trompes de séquence, tu confonds deux patients. La tutrice reprend calmement, tu te sens minuscule.", { bonheur: -3, P: [0, -1, -1, 6] }]);
  t("nuit_garde", "🌙", "Tenir une garde de nuit", "Douze heures, trente patients, deux sonnettes qui retentissent en même temps, un patient qui chute.", [0, 3], [0.5, "courage"],
    ["Tu cours d'un lit à l'autre, restes calme, rassures chacun. À l'aube, l'équipe te serre l'épaule, tu souris.", { sante: -1, repute: 3, bonheur: 3, P: [4, 5, 4, 8] }],
    ["Tu tiens bon, un peu étourdi. Un patient attend longtemps, tu t'en excuses.", { sante: -1, P: [2, 2, 2, 8] }],
    ["Tu t'endors debout à l'aube, laissant tomber un plateau. Le cadre te regarde avec bienveillance, tu rentres épuisé.", { sante: -3, bonheur: -3, P: [0, -1, -1, 9] }]);
  t("patient_agressif", "😡", "Gérer un patient agressif", "Un homme désorienté, une voix qui monte, un geste brusque, une collègue qui se place derrière toi.", [0, 3], [0.55, "courage"],
    ["Tu baisses la voix, nommes ce que tu vois, tends un verre d'eau. Il se calme, s'excuse en pleurant.", { bonte: 2, repute: 3, P: [4, 5, 4, 6] }],
    ["Tu appelles du renfort, tu protèges la chambre. L'incident est rapporté, la nuit continue.", { P: [2, 3, 2, 7] }],
    ["Il te frappe au visage. Un œil au beurre noir, un arrêt de trois jours, une colère que tu avales.", { sante: -3, bonheur: -4, P: [0, -1, -1, 9] }]);
  t("erreur_soin", "⚠️", "Reconnaître une erreur", "Tu viens de donner un mauvais traitement à un patient. Il est stable, personne ne s'en est aperçu pour l'instant.", [1, 3], [0.6, "honnete"],
    ["Tu préviens l'infirmière tout de suite, l'équipe agit, le patient est surveillé. Il va bien, tu apprends, on te remercie.", { honnete: 3, bonheur: 1, repute: 3, P: [4, 3, 4, 7], flag: { soin_probe: 7 } }],
    ["Tu attends dix minutes avant de le dire. L'infirmière souffle, corrige, ne te le reproche pas.", { P: [2, 1, 1, 7] }],
    ["Tu te tais. Le patient fait une réaction, l'enquête remonte jusqu'à toi, l'établissement te sanctionne.", { honnete: -4, repute: -6, bonheur: -6, P: [-2, -3, -5, 10] }]);
  t("deuil_patient", "🕯️", "Perdre un patient attachant", "Un homme de quatre-vingts ans, un sourire fidèle, une photo de ses petits-enfants sur la table de nuit, un matin vide.", [1, 3], [0.55, "bonte"],
    ["Tu accompagnes sa famille, ranges la photo avec soin. Tu pleures dans le couloir, une collègue te serre fort.", { bonte: 2, bonheur: -3, repute: 3, P: [3, 4, 4, 5] }],
    ["Tu te concentres sur la suite du service. Le soir, tu pleures sous la douche.", { bonheur: -4, P: [2, 2, 2, 6] }],
    ["Tu t'enfermes dans le silence, refuses d'en parler. Tu y repenses des mois, l'épuisement guette.", { bonheur: -6, sante: -2, P: [0, 0, 0, 8] }]);
  t("formation_ide", "🎓", "Passer le concours d'infirmier", "Un an de révisions, des cours le soir, une famille qui t'encourage, un concours à réussir.", [1, 2], [0.5, "intel"],
    ["Tu réussis, avec un rang honorable. Tu pleures de joie, ta mère aussi, tu portes bientôt une blouse blanche.", { $: "s0.15", repute: 3, bonheur: 6, P: [5, 3, 4, 3], promote: true }],
    ["Tu échoues de peu. Tu retentes l'an prochain, plus fort, plus serein.", { bonheur: -3, P: [3, 1, 1, 4] }],
    ["Tu abandonnes à mi-parcours, épuisé par le travail et les cours. Tu reprends peut-être un jour.", { bonheur: -4, P: [1, 0, 0, 5] }]);
  t("urgence_vitale", "🚑", "Intervenir sur un arrêt cardiaque", "Un patient s'effondre dans un couloir, le chariot est à l'autre bout, l'équipe arrive en courant.", [2, 3], [0.5, "courage"],
    ["Tu commences le massage immédiatement, tiens le rythme. Le patient revient, vous respirez tous ensemble, vous riez nerveusement.", { bonte: 2, repute: 5, bonheur: 5, P: [6, 5, 6, 9], flag: { soin_probe: 8 } }],
    ["Tu aides l'équipe à stabiliser le patient. Il est transféré en réanimation, tu ne sauras jamais la suite.", { P: [4, 3, 3, 9] }],
    ["Tu paniques quelques secondes, retardes le massage. Le patient est sauvé, tu t'en veux longtemps.", { bonheur: -5, P: [1, 0, 0, 9] }]);
  t("syndicat_greve", "✊", "Choisir ton camp lors d'une grève", "Une grève de l'hôpital, des collègues épuisées, une direction qui promet, un service minimum à assurer.", [2, 3], [0.5, "courage"],
    ["Tu portes la parole de tes collègues, négocies avec la direction. Une partie des revendications est obtenue, l'équipe te salue.", { $: "s0.05", repute: 4, bonheur: 4, P: [3, 5, 5, 6] }],
    ["Tu assures le service minimum, sans prendre parti. Le calme revient, personne n'est tout à fait content.", { P: [2, 2, 1, 6] }],
    ["Tu prends la parole en public, la direction te sanctionne. Un blâme, un soutien discret, une fierté intacte.", { bonheur: -3, repute: 1, P: [1, 1, 1, 7] }]);
  t("cadre_sante", "👑", "Devenir cadre de santé", "Un service de cinquante soignants, un budget à tenir, des plannings à jongler, des patients à protéger.", [3, 3], [0.5, "ambition"],
    ["Tu dirigeras avec humanité et rigueur. Le service devient un modèle, les équipes te suivent, les familles t'écrivent.", { $: "s0.4", bonte: 2, repute: 6, bonheur: 6, P: [4, 6, 7, 5], promote: true }],
    ["Tu tiens ton service. Les contraintes sont lourdes, les sourires aussi.", { $: "s0.1", P: [3, 4, 4, 6] }],
    ["Une baisse de moyens t'oblige à fermer quelques lits. Tu portes la décision comme un poids.", { bonheur: -5, repute: -2, P: [1, -1, -1, 9] }], { req: "soin_probe", w: 6 });
}

// ---------- Armée et engagement ----------
{
  const t = M("cadet_defense");
  t("premiere_marche", "🥾", "Faire ta première marche forcée", "Vingt kilomètres, un sac de quinze kilos, une pluie fine, un sergent qui compte les foulées et un camarade qui boite.", [0, 1], [0.5, "courage"],
    ["Tu portes le sac de ton camarade sur les trois derniers kilomètres. Le sergent le voit, ne dit rien, te regarde différemment.", { sante: 1, bonte: 2, repute: 3, bonheur: 4, P: [4, 5, 4, 6], flag: { cad_corps: 4 } }],
    ["Tu tiens ton rang, pas plus. Tu arrives, tu t'effondres sur ton lit, tu ris.", { sante: -1, P: [2, 2, 2, 6] }],
    ["Tu cèdes au quinzième kilomètre. Le sergent te fait monter en camion, tu rumines.", { bonheur: -4, repute: -2, P: [0, -1, -1, 7] }]);
  t("tir_instruction", "🎯", "Réussir ta première séance de tir", "Un stand extérieur, un fusil d'instruction, un sergent qui répète « respire », trois cibles à toucher.", [0, 3], [0.5, "prudent"],
    ["Tu respires, tires, touches trois fois au centre. Le sergent hoche la tête, tu souris sous ton casque.", { repute: 3, bonheur: 4, P: [4, 3, 4, 4], flag: { cad_tir: 5 } }],
    ["Tu touches la cible, loin du centre. Le sergent te corrige, tu t'appliques.", { P: [2, 1, 1, 4] }],
    ["Tu manques les trois cibles. Le sergent soupire, tu retentes l'après-midi avec soin.", { bonheur: -3, P: [0, 0, -1, 5] }]);
  t("camarade_fragile", "🫂", "Soutenir un camarade qui craque", "Un jeune de ta chambrée pleure la nuit, rate ses exercices, un chef qui commence à le moquer.", [0, 3], [0.55, "bonte"],
    ["Tu lui parles à voix basse, restes à ses côtés, le défends devant le chef. Il tient, vous devenez amis pour la vie.", { bonte: 3, bonheur: 5, repute: 3, P: [3, 6, 4, 4], flag: { cad_corps: 7 } }],
    ["Tu lui offres un mot gentil, sans plus. Il reste fragile, tu y penses.", { P: [1, 3, 2, 4] }],
    ["Tu rigoles avec les autres. Il quitte l'armée le mois suivant, tu portes le poids.", { bonte: -2, bonheur: -4, P: [0, -1, -1, 5] }]);
  t("ordre_discutable", "⚖️", "Recevoir un ordre discutable", "Un chef te demande de signer un rapport légèrement truqué pour éviter un blâme à l'unité.", [1, 3], [0.55, "honnete"],
    ["Tu refuses poliment, proposes une version fidèle. Le chef te regarde, s'incline, une estime nouvelle naît.", { honnete: 3, repute: 4, P: [3, 3, 5, 4] }],
    ["Tu signes en rechignant. Tu portes ça comme une petite pierre dans la poche.", { honnete: -2, P: [1, 1, -1, 4] }],
    ["Tu signes puis le rapport est contrôlé. L'affaire te retombe dessus, une sanction exemplaire.", { honnete: -3, repute: -5, bonheur: -5, P: [-1, -2, -4, 8] }]);
  t("mission_exterieure", "🌍", "Partir en mission extérieure", "Six mois à l'étranger, un convoi à escorter, un climat sec, une sentinelle à tenir et un téléphone qui capte mal.", [1, 3], [0.5, "courage"],
    ["Tu tiens ton poste, aides un village en difficulté, reviens avec une médaille et une amitié. Tu as grandi.", { $: "s0.15", repute: 5, bonheur: 5, P: [5, 5, 6, 8], flag: { cad_mission: 7 } }],
    ["Tu accomplis ta mission sans éclat. Tu rentres bronzé, silencieux, content.", { $: "s0.05", P: [3, 3, 3, 8] }],
    ["Un accident de convoi te blesse légèrement. Tu es rapatrié, tu rumines d'avoir laissé tes frères d'armes.", { sante: -4, bonheur: -5, P: [2, 0, 1, 9] }]);
  t("promotion_sous_off", "🎖️", "Passer le concours de sous-officier", "Un examen écrit, une épreuve sportive, une présentation devant un jury, un grade qui change tout.", [1, 3], [0.5, "intel"],
    ["Tu réussis avec les honneurs. Tes galons sont cousus sur ta veste par ton père, il pleure sans mot dire.", { $: "s0.2", repute: 4, bonheur: 6, P: [5, 4, 5, 4], promote: true }],
    ["Tu réussis de justesse. Tu passes des semaines à rattraper ce qui t'avait échappé.", { $: "s0.05", P: [3, 2, 2, 4] }],
    ["Tu échoues à l'épreuve sportive. Tu retentes l'année suivante, plus entraîné.", { bonheur: -4, P: [2, 0, 0, 4] }]);
  t("retour_famille_armee", "🏠", "Rentrer après une longue absence", "Cinq mois partis, une compagne qui a appris à vivre sans toi, un enfant qui te regarde comme un inconnu.", [2, 3], [0.55, "bonte"],
    ["Tu prends ton temps, joues au sol avec lui, écoutes ta compagne. Vous réapprenez à vivre ensemble, un soir à la fois.", { bonte: 1, bonheur: 6, P: [2, 5, 2, -2] }],
    ["Tu replonges dans le travail pour t'étourdir. La distance se creuse, discrètement.", { bonheur: -3, P: [1, 0, 0, 4] }],
    ["Une dispute explose dès le premier soir. Tu dors à l'hôtel, tu reviens humble.", { bonheur: -5, P: [0, -1, -1, 5] }], { req: "cad_mission", w: 6 });
  t("exercice_grande_echelle", "🧭", "Commander un exercice", "Cinquante hommes, une nuit entière, un terrain boueux, des consignes à transmettre en trois phrases.", [2, 3], [0.5, "intel"],
    ["Tu donnes des ordres clairs, vérifies chaque poste. L'exercice est un succès, le colonel te félicite d'un mot.", { $: "s0.2", repute: 5, bonheur: 4, P: [5, 5, 6, 6], promote: true, flag: { cad_commandement: 7 } }],
    ["L'exercice se déroule, sans éclat. Tu apprends de tes erreurs de timing.", { $: "s0.05", P: [3, 3, 3, 6] }],
    ["Tu te trompes de point de rendez-vous. Un groupe attend trois heures sous la pluie, tu t'excuses devant tous.", { bonheur: -4, repute: -3, P: [1, -1, -2, 7] }], { req: "cad_corps", w: 6 });
  t("adjudant_chef_honneur", "👑", "Recevoir la Légion d'honneur", "Une cérémonie sur la cour d'honneur, une décoration épinglée par un général, des camarades alignés, ta mère au premier rang.", [3, 3], [0.55, "bonte"],
    ["Tu reçois la décoration avec une émotion contenue. Ta mère te tient la main toute la soirée, ton fils veut un képi.", { $: "s0.3", repute: 8, bonheur: 8, P: [4, 5, 8, 2], promote: true }],
    ["Tu reçois une médaille militaire, simplement. Le plus beau vient de tes hommes, qui te font un chant à leur façon.", { $: "s0.1", repute: 4, bonheur: 6, P: [3, 4, 5, 2] }],
    ["Tu refuses la décoration, jugeant qu'elle revient à ceux qui ne sont pas rentrés. La salle applaudit en silence.", { bonte: 2, repute: 3, bonheur: 4, P: [3, 4, 4, 2] }], { req: "cad_commandement", w: 6 });
}

// ---------- Sécurité privée ----------
{
  const t = M("agent_securite");
  t("premiere_ronde", "🔦", "Faire ta première ronde de nuit", "Un entrepôt vide, une lampe torche, un bruit au fond du hangar et un cœur qui bat plus fort que tes bottes.", [0, 1], [0.5, "courage"],
    ["Tu vérifies chaque porte, trouves un chat coincé, le libères. Tu souris à l'aube, tu le nommes « Gérard ».", { $: "s0.02", bonheur: 3, repute: 2, P: [3, 3, 3, 4], flag: { sec_regard: 4 } }],
    ["Tu fais ta ronde, te méfies de chaque ombre. Rien ne se passe, tu es épuisé.", { P: [2, 1, 1, 4] }],
    ["Tu glisses dans une flaque, te cognes le genou. Le bruit réveille tout le quartier, tu rougis.", { sante: -1, bonheur: -3, P: [0, 0, -1, 6] }]);
  t("client_ivre", "🍷", "Gérer un client ivre", "Un homme titubant, une file derrière lui, des mots grossiers à une passante et un regard qui s'embrume.", [0, 3], [0.55, "charme"],
    ["Tu lui parles doucement, l'accompagnes dehors, appelles un taxi. Il te remercie le lendemain, penaud.", { repute: 3, P: [3, 5, 3, 5] }],
    ["Tu le raccompagnes avec fermeté. Il hurle, s'en va, tu respires.", { P: [2, 2, 2, 6] }],
    ["Tu perds patience, tu le pousses trop fort. Une vidéo circule, ton patron te convoque.", { bonheur: -4, repute: -5, P: [0, -2, -3, 8] }]);
  t("bagarre_bar", "🥊", "Séparer une bagarre", "Deux groupes qui s'insultent, un verre qui vole, un barman qui crie, un cercle qui se resserre.", [0, 3], [0.5, "courage"],
    ["Tu te places entre eux, parles bas, désamorces. Aucun coup, tout le monde repart, le barman t'offre un thé.", { repute: 4, bonheur: 3, P: [4, 5, 4, 7] }],
    ["Tu sépares les deux plus agités. Un coup d'épaule, un bleu, la soirée se termine.", { sante: -1, P: [2, 2, 2, 8] }],
    ["Tu reçois un coup de poing involontaire. Un arrêt de trois jours, une cicatrice, une bonne histoire.", { sante: -3, bonheur: -2, P: [1, 0, 0, 9] }]);
  t("intrusion_nuit", "🚨", "Surprendre un intrus", "Un homme glisse par une fenêtre, un entrepôt rempli d'ordinateurs, ton talkie à la main.", [1, 3], [0.55, "courage"],
    ["Tu alertes la police, le suis à distance, restes calme. Il est arrêté, le directeur te remercie en public.", { $: "s0.1", repute: 5, bonheur: 4, P: [5, 4, 6, 7], flag: { sec_regard: 7 } }],
    ["Tu le surprends, il s'enfuit sans rien prendre. Un rapport, un café, un soulagement.", { P: [3, 2, 3, 7] }],
    ["Tu tentes de l'attraper seul. Il te bouscule, s'enfuit avec un ordinateur, ton chef n'apprécie pas.", { sante: -2, bonheur: -4, repute: -3, P: [0, -1, -2, 9] }]);
  t("evacuation_incendie", "🔥", "Gérer une évacuation", "Une alarme incendie dans un centre commercial, trois mille personnes, un escalier bouché, une consigne à crier.", [1, 3], [0.5, "courage"],
    ["Tu diriges la foule avec calme, ouvres une issue de secours. Tout le monde sort, l'incendie est maîtrisé, les pompiers te félicitent.", { repute: 6, bonheur: 5, P: [6, 5, 7, 9], flag: { sec_regard: 8 } }],
    ["Tu organises ton secteur du mieux possible. L'évacuation prend vingt minutes, personne n'est blessé.", { P: [4, 3, 4, 9] }],
    ["Tu te trompes de sortie. Un groupe se retrouve dans un couloir fermé, quelques personnes sont légèrement incommodées.", { bonheur: -5, repute: -3, P: [1, -1, -2, 10] }]);
  t("corruption_site", "💶", "Refuser un pot-de-vin", "Un homme glisse une enveloppe pour entrer sans badge, il parle de « petit service » et regarde ta montre.", [1, 3], [0.6, "honnete"],
    ["Tu refuses, signales, remets l'enveloppe à ta hiérarchie. Le directeur te félicite, ta réputation grandit.", { honnete: 3, repute: 4, P: [3, 3, 4, 4] }],
    ["Tu refuses sans signaler. L'homme repart, tu gardes l'histoire pour toi.", { honnete: 1, P: [2, 1, 1, 4] }],
    ["Tu acceptes l'enveloppe. Une caméra te filme, tu es licencié sur-le-champ.", { $: "-s0.2", honnete: -4, repute: -7, bonheur: -6, fire: true, P: [-2, -3, -6, 10] }]);
  t("chef_equipe_secu", "🎖️", "Devenir chef d'équipe", "Dix agents sous tes ordres, un planning à tenir, un site sensible à garder, des nouveaux à encadrer.", [1, 3], [0.5, "ambition"],
    ["Tu organises, formes, soutiens ton équipe. Le site est impeccable, ton chef te félicite.", { $: "s0.2", repute: 4, bonheur: 5, P: [4, 6, 5, 5], promote: true, flag: { sec_equipe: 7 } }],
    ["Tu prends ton rôle avec modestie. Tu apprends à dire non sans élever la voix.", { $: "s0.05", P: [3, 4, 3, 5] }],
    ["Un agent s'endort pendant son poste, un incident survient. Tu assumes, l'équipe se fige.", { bonheur: -4, repute: -3, P: [1, -2, -2, 7] }]);
  t("evenement_grand", "🎤", "Sécuriser un grand événement", "Un concert de trente mille personnes, des barrières, des fouilles, un artiste qui arrive par la porte de service.", [2, 3], [0.5, "intel"],
    ["Tu orchestres la sécurité, anticipes trois incidents, remets la foule en ordre. L'organisateur te prend en note pour tous ses événements.", { $: "s0.4", repute: 6, bonheur: 5, P: [5, 6, 7, 8], flag: { sec_equipe: 8 } }],
    ["L'événement se passe sans accroc majeur. Quelques blessés légers, aucun drame.", { $: "s0.1", P: [4, 4, 4, 8] }],
    ["Un mouvement de foule fait des blessés. L'enquête te questionne, ton chef te couvre à moitié.", { $: "-s0.1", bonheur: -6, repute: -4, P: [0, -2, -3, 10] }]);
  t("directeur_surete", "👑", "Devenir directeur de la sûreté", "Un grand groupe, des dizaines de sites, des audits, un budget et la responsabilité de milliers d'employés.", [3, 3], [0.5, "ambition"],
    ["Tu dessines un dispositif solide, adapté, humain. Les employés se sentent protégés, ta direction te cite en exemple.", { $: "s1", repute: 7, bonheur: 6, P: [5, 6, 8, 5], promote: true }],
    ["Tu tiens ton poste avec rigueur. Les incidents sont rares, les rapports épais.", { $: "s0.3", P: [4, 4, 5, 5] }],
    ["Une faille de sécurité est exploitée. L'enquête te questionne, tu assumes, tu changes tout en six mois.", { $: "-s0.15", repute: -4, bonheur: -5, P: [1, -2, -3, 9] }], { req: "sec_equipe", w: 6 });
  t("retraite_garde", "🌅", "Raccrocher la veste", "Trente ans de nuit, des milliers de rondes, un dernier poste, un chat qui t'attend dans le hangar.", [3, 3], [0.6, "bonte"],
    ["Tu fais ta dernière ronde, laisses ton badge sur le bureau. Les collègues t'ont préparé un gâteau, le chat s'installe sur tes genoux.", { bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu dis au revoir sans bruit. Le lendemain, tu dors jusqu'à midi pour la première fois depuis longtemps.", { bonheur: 5, P: [1, 3, 3, -1] }], { req: "sec_regard", w: 6 });
}

// ---------- Paroisses et lieux de culte ----------
{
  const t = M("paroisse");
  t("premiere_messe", "🔔", "Préparer ta première messe", "Une église pleine, un autel à dresser, des cierges à allumer, un curé qui regarde l'horloge.", [0, 1], [0.5, "prudent"],
    ["Tu prépares chaque détail avec soin. La messe se déroule sans accroc, le curé te serre la main d'un geste ému.", { $: "s0.02", bonte: 1, bonheur: 4, repute: 2, P: [4, 4, 3, 2], flag: { par_communaute: 4 } }],
    ["Tu oublies les burettes. Un enfant de chœur court en chercher, tout est rattrapé.", { P: [2, 1, 1, 4] }],
    ["Tu renverses le vin sur la nappe. Le curé sourit, les fidèles chuchotent, tu te fais tout petit.", { bonheur: -3, P: [0, 0, -1, 5] }]);
  t("catechisme_enfants", "🕊️", "Animer le catéchisme", "Vingt enfants de huit ans, un après-midi de pluie, une histoire à raconter et des questions à n'en plus finir.", [0, 3], [0.5, "creatif"],
    ["Tu racontes une parabole avec des marionnettes. Les enfants rient, posent des questions profondes, une fille dessine un cœur pour toi.", { bonte: 2, bonheur: 5, repute: 3, P: [3, 6, 4, 2], flag: { par_communaute: 5 } }],
    ["Tu enseignes avec sérieux. Les enfants écoutent à moitié, tu apprends la patience.", { P: [2, 2, 2, 3] }],
    ["Un enfant te demande pourquoi on meurt. Tu ne trouves pas les mots, tu t'en veux, tu y réfléchis longtemps.", { bonheur: -3, P: [1, 1, 1, 4] }]);
  t("visite_malade", "🏥", "Visiter un paroissien malade", "Une dame de quatre-vingt-douze ans, une chambre d'hôpital, un chapelet entre ses doigts, une voix qui tremble.", [0, 3], [0.55, "bonte"],
    ["Tu t'assois, écoutes son histoire, partages un silence paisible. Elle te serre la main, sourit, murmure un merci.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 6, 4, 3] }],
    ["Tu récites une prière, lui apportes un livre. Elle est polie, un peu fatiguée.", { P: [2, 3, 2, 3] }],
    ["Tu es pressé, tu rentres tôt. Elle meurt le lendemain, tu y penses chaque soir.", { bonheur: -5, P: [0, 0, 0, 5] }]);
  t("conflit_paroissiens", "🗣️", "Apaiser un conflit entre fidèles", "Deux familles en froid depuis dix ans, une fête paroissiale à organiser, un banc de première rangée à partager.", [1, 3], [0.55, "bonte"],
    ["Tu les invites à un goûter, sans arrière-pensée. Une grand-mère propose le premier geste, les enfants jouent ensemble, la paix revient.", { bonte: 2, repute: 4, bonheur: 5, P: [4, 6, 4, 4] }],
    ["Tu leur parles séparément, ils restent sur leur position. Un frémissement, rien de plus.", { P: [2, 3, 2, 4] }],
    ["Tu prends parti sans le vouloir. Une des familles quitte la paroisse, le curé te regarde tristement.", { bonheur: -4, repute: -3, P: [0, -1, -2, 6] }]);
  t("doute_foi", "🌫️", "Traverser un doute", "Une nuit sans sommeil, une prière qui reste sans réponse, un ami qui te demande si tu crois encore.", [1, 3], [0.55, "honnete"],
    ["Tu en parles à un ancien, sans honte. Il te répond par une promenade et un silence, tu reviens plus serein.", { bonheur: 3, bonte: 1, P: [3, 3, 2, 3] }],
    ["Tu gardes ton doute pour toi, tu continues à servir. Il reste, sans te détruire.", { P: [2, 2, 1, 4] }],
    ["Tu prends trois mois d'absence, sans prévenir. La communauté s'inquiète, tu reviens humble.", { bonheur: -3, repute: -2, P: [0, -1, -1, 5] }]);
  t("restauration_eglise", "🏛️", "Sauver l'église", "Une toiture qui fuit, un vitrail brisé, un budget de la commune qui hésite, un mécène hypothétique.", [1, 3], [0.5, "ambition"],
    ["Tu lances une souscription, organises un concert, mobilises les habitants. En un an, la toiture est refaite, l'église rayonne.", { $: "s0.1", repute: 5, bonheur: 6, P: [4, 6, 5, 4], flag: { par_travaux: 7 } }],
    ["Tu obtiens une subvention partielle. Les travaux avancent, par étapes.", { P: [3, 4, 3, 4] }],
    ["Un orage finit par abîmer l'autel. Tu pleures devant les fidèles, tu relances l'appel avec plus de force.", { bonheur: -4, P: [2, 2, 2, 6] }]);
  t("fete_paroissiale", "🎉", "Organiser la fête paroissiale", "Un barbecue, une kermesse, des stands de gâteaux, un orage possible et un curé qui joue de l'accordéon.", [1, 3], [0.5, "sociable"],
    ["La fête rassemble tout le village. Des familles se retrouvent, une chorale chante, tu rentres épuisé et comblé.", { $: "s0.03", bonte: 1, repute: 4, bonheur: 6, P: [3, 7, 4, 4], flag: { par_communaute: 7 } }],
    ["La fête est sympathique, modeste. Les gâteaux se vendent, les rires fusent.", { P: [2, 4, 3, 4] }],
    ["Un orage inonde les stands. Tout le monde se réfugie dans l'église, on mange des gâteaux sur les bancs, c'est un souvenir.", { bonheur: 2, P: [2, 3, 2, 5] }]);
  t("accompagner_deuil", "🕯️", "Accompagner une famille en deuil", "Une jeune veuve, deux enfants, des obsèques à préparer, un cercueil à choisir, un mot à dire devant l'assemblée.", [2, 3], [0.55, "bonte"],
    ["Tu trouves les mots justes, simples, vrais. La famille te remercie, les enfants s'accrochent à ta main, tu pleures en silence.", { bonte: 3, bonheur: -1, repute: 5, P: [4, 6, 6, 5], flag: { par_communaute: 8 } }],
    ["Tu accomplis le rite avec dignité. La famille est reconnaissante, tu te sens vide.", { P: [3, 4, 4, 5] }],
    ["Tu t'étrangles pendant l'éloge. Un silence gêné, une fidèle te tend un verre d'eau, tu termines à voix basse.", { bonheur: -4, P: [1, 0, 0, 6] }]);
  t("aumonier_hopital", "🕊️", "Devenir aumônier", "Un hôpital, des couloirs blancs, des chambres de toutes confessions, un chariot de livres et un sourire à offrir.", [3, 3], [0.5, "bonte"],
    ["Tu accompagnes les patients avec respect, sans imposer. Ils t'appellent « le monsieur qui écoute », l'hôpital te remercie.", { $: "s0.2", bonte: 3, repute: 6, bonheur: 7, P: [4, 6, 7, 3], promote: true }],
    ["Tu remplis ta mission avec discrétion. Quelques patients te serrent la main, d'autres te saluent poliment.", { $: "s0.05", bonheur: 4, P: [3, 4, 4, 3] }],
    ["Un patient te reproche d'avoir prié sans demande. Tu t'excuses, tu apprends la retenue.", { bonheur: -3, repute: -1, P: [1, 1, 0, 5] }], { req: "par_communaute", w: 6 });
  t("derniere_homelie", "🌅", "Prononcer ta dernière homélie", "Quarante ans de service. Une église pleine, un vieux banc, un enfant au fond qui te reconnaît.", [3, 3], [0.65, "bonte"],
    ["Tu parles simplement, tu remercies chaque visage, tu ris, tu pleures. Les fidèles te font une haie d'honneur à la sortie.", { bonheur: 9, repute: 4, P: [2, 6, 5, -3] }], null,
    ["Tu salues l'assemblée, tu rentres chez toi en silence. Le soir, un voisin frappe à la porte avec une tarte.", { bonheur: 6, P: [1, 4, 3, -1] }], { req: "par_travaux", w: 6 });
}
