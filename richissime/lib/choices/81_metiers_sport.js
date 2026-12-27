// ============================================================
// Les choix propres à chaque métier du sport, de l'espoir du club à la légende des cimes.
// Chaque métier a au moins dix choix écrits pour lui, avec ses échelons, ses suites et ses conséquences durables.
// Voir M dans prokit.js pour le format. Les textes évitent les deux-points.
// ============================================================
const { M } = require("../prokit");

// ---------- Sport professionnel ----------
{
  const t = M("sportpro");
  t("detection", "🔭", "Passer un test de détection", "Un recruteur au bord du terrain, un carnet, un chronomètre et vingt gamins qui veulent tous la même place.", [0, 1], [0.4, "sport"],
    ["Le recruteur coche ton nom deux fois. On te convoque pour un stage d'essai d'une semaine.", { P: [3, 3, 2, 1], flag: { sp_detecte: 4 } }],
    ["Tu fais ce que tu peux. Le recruteur note un point à améliorer et te souhaite bonne chance.", { P: [2, 1, 0, 1] }],
    ["Tu te blesses à l'échauffement. Le recruteur a déjà les yeux sur un autre.", { sante: -2, bonheur: -3, P: [0, 0, -1, 2] }]);
  t("stage_essai", "🎽", "Réussir ta semaine d'essai", "Cinq jours dans un centre, des coéquipiers qui testent ton niveau et un entraîneur qui ne dit rien.", [0, 1], [0.5, "sport"],
    ["Tu tiens ta place et tu fais une passe décisive à l'entraînement. On te propose un contrat espoir.", { $: "s0.2", P: [4, 3, 3, 1], flag: { sp_contrat: 5 } }],
    ["Tu passes sous les radars. On te dit qu'on garde ton dossier au chaud.", { P: [2, 2, 0, 1] }],
    ["Tu te disputes avec un coéquipier devant l'entraîneur. Tu rentres chez toi le lendemain.", { bonheur: -4, repute: -1, P: [0, -1, -2, 3] }], { req: "sp_detecte", w: 8 });
  t("blessure_grave", "🩹", "Revenir d'une grosse blessure", "Un genou, une opération, huit mois d'arrêt et une peur que tu ne confies à personne.", [1, 3], [0.5, "courage"],
    ["Tu suis ta rééducation à la lettre. Tu reviens plus costaud et plus malin sur le terrain.", { sante: 3, bonheur: 3, P: [3, 2, 3, -1] }],
    ["Tu reprends trop vite et rechutes à moitié. Le club te ménage.", { sante: -3, P: [0, 0, 0, 3] }],
    ["Le genou lâche à nouveau. Le club ne renouvelle pas ton contrat.", { $: "-s0.2", sante: -8, bonheur: -7, P: [-2, -1, -2, 4], flag: { sp_fin_proche: 5 } }]);
  t("agent_sportif", "🧾", "Choisir un agent", "Trois agents t'appellent la même semaine. Un ancien joueur, un jeune loup et un cousin éloigné.", [1, 3], [0.5, "prudent"],
    ["Tu choisis l'ancien joueur, qui connaît les clubs et les pièges. Il te protège pendant dix ans.", { $: "s0.1", P: [2, 5, 3, 0], flag: { sp_agent: 8 } }],
    ["Tu prends le jeune loup, rapide et ambitieux. Il te trouve un bon transfert, il touche gros.", { $: "s0.25", P: [1, 3, 1, 1], flag: { sp_agent: 8 } }],
    ["Tu prends le cousin. Il te fait signer un contrat dont tu comprends à peine les clauses.", { $: "-s0.1", honnete: -1, bonheur: -3, P: [-1, 0, -1, 3], flag: { sp_agent: 8, sp_piege: 6 } }]);
  t("transfert_choix", "✈️", "Choisir entre deux clubs", "Un club de ton pays t'offre la titularisation. Un autre, à l'étranger, te propose le double mais une place de remplaçant.", [1, 3], [0.5, "ambition"],
    ["Tu pars à l'étranger, tu apprends la langue et tu finis par t'imposer. Ta carrière prend de l'ampleur.", { $: "s0.5", P: [3, 4, 4, 2] }],
    ["Tu restes titulaire chez toi. Moins d'argent, plus de plaisir, des supporters qui chantent ton nom.", { $: "s0.1", bonheur: 4, P: [3, 3, 3, 0] }],
    ["Tu pars et tu restes sur le banc dix mois. Ton niveau stagne et l'argent ne console pas.", { $: "s0.2", bonheur: -5, P: [-1, 1, -2, 2] }]);
  t("record_equipe", "🏟️", "Battre un record du club", "Ton nom est cité dans les commentaires. Une cérémonie t'attend, un maillot encadré aussi.", [1, 3], [0.5, "sport"],
    ["Tu bats le record sous les ovations. Le président te remet un trophée et le stade chante.", { $: "s0.15", repute: 4, bonheur: 5, P: [3, 4, 6, 2] }],
    ["Tu frôles le record. Les supporters te rassurent, tu rongeras ton frein.", { bonheur: -1, P: [2, 2, 2, 2] }],
    ["Une blessure te prive du record à une journée de la fin. Le championnat se termine sans toi.", { sante: -4, bonheur: -5, P: [0, 0, 0, 3] }]);
  t("capitaine", "🪖", "Accepter le brassard de capitaine", "Le vestiaire te regarde. L'entraîneur te le tend et personne ne parle.", [1, 3], [0.5, "sociable"],
    ["Tu portes le groupe avec calme. L'équipe te suit et la saison est belle.", { $: "s0.12", bonheur: 4, P: [3, 5, 5, 2], flag: { sp_capitaine: 6 } }],
    ["Tu portes le brassard sans éclat. Le vestiaire est partagé, l'entraîneur aussi.", { P: [1, 2, 1, 3] }],
    ["Un conflit explose dans le vestiaire et tu es rendu responsable. Tu rends le brassard à la fin de l'année.", { bonheur: -5, repute: -2, P: [-1, -2, -3, 4] }]);
  t("media_vestiaire", "🎙️", "Gérer une déclaration maladroite", "Tu as dit qu'un arbitre te donnait des « cadeaux ». La phrase tourne en boucle sur tous les écrans.", [1, 3], [0.5, "prudent"],
    ["Tu présentes des excuses franches. La fédération classe l'affaire et ton club te remercie.", { repute: 1, honnete: 2, P: [0, 1, 1, 1] }],
    ["Tu te tais pendant une semaine. La polémique finit par passer, une amende discrète tombe.", { $: "-s0.03", P: [0, 0, -1, 2] }],
    ["Tu persistes dans les médias. La fédération te suspend quatre matchs.", { $: "-s0.1", repute: -4, bonheur: -4, P: [-1, -1, -4, 4] }]);
  t("fin_de_carriere", "🌇", "Préparer la fin de ta carrière", "À trente-cinq ans, ton corps te parle plus fort que le calendrier. Il faut penser à demain.", [2, 4], [0.5, "prudent"],
    ["Tu passes tes diplômes d'entraîneur pendant ta dernière saison. Ton club t'offre un poste de formateur.", { $: "-s0.03", bonheur: 4, P: [3, 4, 3, -1] }],
    ["Tu investis dans un restaurant avec un ancien coéquipier. Ça démarre, doucement.", { $: "-s0.1", P: [1, 3, 1, 1] }],
    ["Tu ne prépares rien. À la dernière saison, le téléphone cesse de sonner.", { bonheur: -6, P: [-1, -2, -2, 2] }], { w: 7 });
  t("legende", "🏆", "Tenir une dernière saison de légende", "Tout le pays attend ton dernier match. Le stade est plein à craquer et tu n'as jamais autant tremblé.", [3, 4], [0.5, "courage"],
    ["Tu marques le but de la victoire. Le stade entier chante ton nom, et tu pleures en saluant ta famille.", { $: "s0.4", repute: 8, bonheur: 8, P: [3, 5, 9, 2], pub: "📣 $nom tire sa révérence sous les ovations." }],
    ["Le match est calme, un hommage sobre est rendu. Tu quittes le terrain la tête haute.", { $: "s0.15", repute: 3, bonheur: 5, P: [1, 3, 4, -1] }],
    ["Tu rates un penalty décisif. Les supporters applaudissent quand même, mais tu le revois en boucle.", { bonheur: -4, P: [0, 0, -1, 3] }]);
}

// ---------- Football ----------
{
  const t = M("foot");
  t("centre_formation", "🏫", "Tenir au centre de formation", "Six heures de cours, trois d'entraînement, un dortoir qui sent les crampons et dix gamins pour une place.", [0, 1], [0.5, "sport"],
    ["Tu es désigné meilleur espoir de ta promotion. Le coach te lance dans les gros matchs.", { $: "s0.15", P: [4, 3, 3, 1], flag: { foot_espoir: 5 } }],
    ["Tu progresses lentement. Le directeur du centre te garde une année de plus.", { P: [2, 2, 1, 1] }],
    ["Tu rates ton année scolaire et le club te met en garde. Un cousin se moque de toi au téléphone.", { bonheur: -4, intel: -1, P: [0, 0, -1, 2] }]);
  t("premier_match_pro", "🎫", "Disputer ton premier match pro", "Trente-huit minutes à jouer, un stade de quinze mille spectateurs et une chanson de supporters que tu connais par cœur.", [0, 2], [0.45, "sport"],
    ["Tu entres, touches trois ballons, tu tires sur le poteau. Le stade t'applaudit à la sortie.", { $: "s0.2", repute: 3, P: [4, 3, 4, 2], flag: { foot_debut: 5 } }],
    ["Tu joues proprement, sans éclat. L'entraîneur te dit « bien » sans te regarder.", { P: [2, 1, 1, 1] }],
    ["Tu perds un ballon dans ta moitié de terrain et l'adversaire marque. Les réseaux t'attendent.", { bonheur: -5, repute: -2, P: [0, 0, -3, 3] }]);
  t("derby", "🔥", "Jouer le derby", "La ville est partagée en deux, les ultras sont en tribunes et ta mère n'ose pas regarder.", [1, 3], [0.45, "courage"],
    ["Tu marques et courses jusqu'au virage sans pouvoir t'arrêter. La ville t'offre un statut de héros.", { $: "s0.2", repute: 5, bonheur: 6, P: [3, 4, 7, 3], flag: { foot_derby: 6 } }],
    ["Match nul et tendu. Tu sors de ta partie épuisé, sans reproches.", { P: [1, 1, 1, 2] }],
    ["Tu prends un carton rouge au vingtième minute. Les supporters te sifflent à la sortie.", { $: "-s0.05", repute: -3, bonheur: -5, P: [-1, 0, -3, 4] }]);
  t("mercato_rumeur", "📰", "Gérer une rumeur de transfert", "Un grand club te veut, dit la presse. Ton président dément, ton agent sourit.", [1, 3], [0.5, "prudent"],
    ["Tu restes concentré. Le transfert se fait au mercato suivant, dans de meilleures conditions.", { $: "s0.3", P: [2, 4, 3, 2] }],
    ["Tu te laisses distraire et tes performances baissent. Le transfert échoue.", { bonheur: -3, P: [-1, 1, -1, 3] }],
    ["Tu dis publiquement que tu veux partir. Les supporters te huent et le président te met sur la touche.", { repute: -4, bonheur: -5, P: [-1, -1, -3, 5] }]);
  t("penalty_final", "🥅", "Tirer le penalty décisif", "Finale de coupe, soixante-dix mille spectateurs, trente secondes de silence avant que tu ne frappes.", [1, 3], [0.5, "courage"],
    ["Le ballon file dans la lucarne. Ton nom est repris par le stade entier pendant dix minutes.", { $: "s0.3", repute: 6, bonheur: 7, P: [3, 4, 8, 3], pub: "📣 $nom offre la coupe sur penalty." }],
    ["Tu tires, le gardien le repousse, un coéquipier suit et marque. Tu es sauvé de justesse.", { $: "s0.1", repute: 2, P: [1, 3, 3, 4] }],
    ["Tu tires sur la barre. Le stade se tait et l'équipe perd. Tu es le visage de la défaite pendant un an.", { repute: -5, bonheur: -8, P: [-1, 0, -5, 5], flag: { foot_penalty: 6 } }]);
  t("apres_penalty", "🩹", "Remonter la pente après un penalty raté", "Les réseaux sociaux ne te lâchent pas. Un journaliste te cite chaque semaine.", [1, 3], [0.55, "courage"],
    ["Tu en parles à un psychologue du sport. Tu reviens plus fort et tu tires le penalty suivant avec calme.", { bonheur: 4, P: [3, 1, 3, -2] }],
    ["Tu t'accroches. Le temps fait son œuvre, lentement.", { bonheur: 1, P: [1, 0, 1, 1] }],
    ["Tu t'enfermes chez toi, tu te coupes de tes coéquipiers. Tu perds ton poste de titulaire.", { bonheur: -6, P: [-2, -2, -3, 4] }], { req: "foot_penalty", w: 9 });
  t("selection_nationale", "🇫🇷", "Être convoqué en équipe nationale", "Le sélectionneur t'appelle lui-même. Le maillot bleu, le logo, l'hymne.", [2, 3], [0.5, "sport"],
    ["Tu joues, tu tiens ta place. Ton premier match international est un moment que ta famille n'oubliera jamais.", { $: "s0.3", repute: 5, bonheur: 7, P: [3, 5, 7, 2], flag: { foot_bleu: 8 } }],
    ["Tu restes sur le banc pendant tout le rassemblement. Tu repars content, fier, et un peu frustré.", { $: "s0.05", bonheur: 3, P: [1, 3, 2, 1] }],
    ["Tu te blesses à l'entraînement le premier jour. Tu rentres chez toi avec le maillot dans le sac.", { sante: -4, bonheur: -5, P: [0, 0, 0, 3] }]);
  t("coupe_du_monde", "🌍", "Disputer la coupe du monde", "Un mois de compétition, un pays derrière toi et des tribunes qui vibrent.", [2, 4], [0.4, "courage"],
    ["Ton équipe remporte la coupe. Les Champs-Élysées débordent et ta vie ne sera plus jamais la même.", { $: "s1", repute: 9, bonheur: 9, P: [3, 5, 10, 3], promote: true, pub: "📣 $nom soulève la coupe du monde." }],
    ["Ton équipe est éliminée en quarts de finale. Le pays pleure et vous applaudit quand même.", { $: "s0.3", repute: 3, bonheur: 2, P: [2, 4, 4, 3] }],
    ["Tu loupes ton match décisif. L'élimination précoce t'est reprochée plusieurs années.", { repute: -5, bonheur: -7, P: [-1, 0, -5, 5] }], { req: "foot_bleu", w: 6 });
  t("argent_fortune", "💸", "Gérer ton premier gros salaire", "À vingt ans, ton compte en banque est plus gros que celui de tous les adultes que tu connais.", [1, 3], [0.5, "prudent"],
    ["Tu prends un conseiller indépendant, tu investis et tu aides ta famille. Ta fortune reste saine.", { $: "s0.1", bonheur: 3, P: [2, 3, 2, 0] }],
    ["Tu t'offres une voiture folle, un grand appartement et un voyage. Tu gardes un tiers.", { $: "-s0.1", bonheur: 3, P: [0, 1, 0, 1] }],
    ["Tu prêtes à des amis, tu investis dans un bar de cousin. Trois ans plus tard, il ne te reste presque rien.", { $: "-s0.4", bonheur: -6, P: [-1, 0, -1, 2] }]);
  t("reconversion_foot", "🧢", "Raccrocher les crampons", "À trente-quatre ans, tu sens que le moment est venu. Il faut décider de ce que tu seras ensuite.", [2, 4], [0.5, "ambition"],
    ["Tu deviens consultant, tes analyses font mouche. La chaîne te signe pour trois saisons.", { $: "s0.3", repute: 3, bonheur: 4, P: [3, 4, 4, 0] }],
    ["Tu entraînes les jeunes de ton club formateur. Le dimanche matin devient ton jour préféré.", { $: "s0.03", bonheur: 6, P: [3, 3, 3, -1] }],
    ["Tu ne fais rien pendant deux ans. L'ennui et les regrets te rongent.", { bonheur: -6, P: [-1, -1, -2, 2] }], { w: 6 });
}

// ---------- Tennis ----------
{
  const t = M("tennis");
  t("tournoi_junior", "🎾", "Disputer un tournoi junior", "Un court en terre battue, des parents anxieux dans les gradins et des raquettes qui se brisent.", [0, 1], [0.5, "sport"],
    ["Tu gagnes sans perdre un set. Un entraîneur régional te propose de te prendre sous son aile.", { $: "s0.1", P: [4, 3, 3, 1], flag: { ten_coach: 5 } }],
    ["Tu perds en demi-finale avec dignité. Ton père te serre l'épaule.", { P: [2, 1, 1, 1] }],
    ["Tu casses ta raquette en deux sur le court. Le juge arbitre te disqualifie et ton club en entend parler.", { repute: -2, bonheur: -4, P: [0, 0, -2, 3] }]);
  t("coach_perso", "🧑‍🏫", "Choisir ton entraîneur", "Un ancien top vingt exigeant et un jeune plus souple se proposent. Le premier t'imposera sa méthode.", [0, 2], [0.5, "prudent"],
    ["Tu prends l'ancien. Il te fait détester ton revers pendant un an, puis l'adorer. Ta progression est nette.", { $: "-s0.05", P: [5, 3, 2, 1], flag: { ten_methode: 6 } }],
    ["Tu prends le jeune. Il t'écoute, rigole avec toi, et tu stagnes agréablement.", { P: [2, 2, 1, 0] }],
    ["Tu changes trois fois de coach en un an. Ton jeu devient brouillon.", { bonheur: -3, P: [0, 0, -1, 3] }]);
  t("tie_break", "⏱️", "Jouer un tie-break décisif", "Cinq partout dans le dernier set. Le public retient son souffle, le juge de chaise aussi.", [1, 3], [0.5, "courage"],
    ["Tu gagnes le tie-break sur un coup droit gagnant. La salle explose, ton adversaire te serre la main avec respect.", { $: "s0.2", repute: 4, bonheur: 5, P: [3, 3, 5, 3] }],
    ["Tu perds de deux points. Tu quittes le court sans rien dire.", { bonheur: -3, P: [1, 0, 0, 3] }],
    ["Tu fais double faute sur la balle de match. L'écran géant te rejoue la scène.", { repute: -2, bonheur: -5, P: [-1, 0, -2, 4] }]);
  t("blessure_epaule", "💪", "Soigner une épaule douloureuse", "Un service sans douleur est devenu un souvenir. Le médecin recommande un arrêt de quatre mois.", [1, 3], [0.5, "prudent"],
    ["Tu t'arrêtes, tu suis la rééducation, et tu reviens avec un service plus économe.", { sante: 3, P: [3, 1, 1, -1] }],
    ["Tu joues avec des infiltrations. L'épaule tient, jusqu'au prochain gros tournoi.", { sante: -3, P: [1, 0, 1, 3] }],
    ["Tu joues malgré tout. L'épaule cède et il faut une opération, sept mois de convalescence.", { $: "-s0.15", sante: -9, bonheur: -6, P: [-2, -1, -2, 4], flag: { ten_epaule: 6 } }]);
  t("wild_card", "🃏", "Recevoir une invitation à un grand tournoi", "Les organisateurs t'offrent une wild card pour le tableau principal. Tu affronteras un top dix au premier tour.", [1, 2], [0.35, "courage"],
    ["Tu prends un set au favori et la foule te porte. Les médias découvrent ton nom en un après-midi.", { $: "s0.3", repute: 5, P: [3, 4, 6, 3], flag: { ten_percee: 5 } }],
    ["Tu perds en trois sets avec une belle résistance. Les organisateurs te remercient.", { $: "s0.05", repute: 1, P: [2, 2, 2, 2] }],
    ["Tu perds six-zéro, six-zéro, six-zéro en quarante-quatre minutes. Tu es la victime du soir.", { repute: -2, bonheur: -6, P: [0, 0, -2, 3] }]);
  t("arbitre_conflit", "🧑‍⚖️", "Contester un arbitre", "Une balle litigieuse, un juge de ligne qui ne bouge pas, ton adversaire qui sourit.", [1, 3], [0.5, "prudent"],
    ["Tu demandes calmement la vidéo. La balle est bonne et l'arbitre te présente des excuses.", { repute: 2, P: [1, 1, 2, 1] }],
    ["Tu perds ton sang-froid, tu mérites un avertissement, tu l'obtiens.", { $: "-s0.02", repute: -1, P: [0, 0, -1, 3] }],
    ["Tu insultes l'arbitre. Disqualification, amende et vidéo en boucle toute la semaine.", { $: "-s0.15", repute: -5, bonheur: -5, P: [-1, -1, -5, 5] }]);
  t("rivalite", "⚔️", "Vivre une grande rivalité", "Le même adversaire, tous les mois, dans les derniers tours. Votre histoire fait vendre des billets.", [2, 4], [0.5, "ambition"],
    ["Vous vous poussez à progresser. Le public vous adore l'un et l'autre et vous devenez amis sur le tard.", { $: "s0.4", repute: 5, bonheur: 4, P: [4, 4, 6, 3] }],
    ["La rivalité tourne à l'obsession. Tu perds le sommeil et l'appétit.", { sante: -3, P: [2, 1, 2, 4] }],
    ["Une pique dans la presse enflamme la guerre froide. Votre rencontre suivante vire à l'incident.", { repute: -3, bonheur: -4, P: [0, -1, -3, 4] }]);
  t("grand_chelem", "🏆", "Aborder la finale d'un grand chelem", "Cinq sets, un court central plein à craquer et le trophée posé sur une table, comme une tentation.", [2, 4], [0.4, "courage"],
    ["Tu gagnes en cinq sets. Tu t'effondres sur la terre battue, les mains sur le visage. La planète te regarde.", { $: "s1", repute: 9, bonheur: 9, P: [4, 5, 10, 3], promote: true, pub: "📣 $nom remporte un tournoi du grand chelem." }],
    ["Tu perds en cinq sets, à deux points de la victoire. Le public te rend un hommage ému.", { $: "s0.4", repute: 4, bonheur: -2, P: [2, 4, 5, 4] }],
    ["Tu te blesses au milieu du troisième set et abandonnes. Tu pleures dans le vestiaire.", { sante: -5, bonheur: -7, P: [0, 0, 0, 4] }], { req: "ten_percee", w: 6 });
  t("vie_privee_tennis", "📱", "Protéger ta vie privée", "Un journal à scandale publie des photos de ton mariage. Ton agent veut t'attaquer en justice.", [2, 4], [0.5, "prudent"],
    ["Tu gagnes le procès et le journal publie un communiqué d'excuses. Ton entourage te remercie.", { $: "s0.15", repute: 2, P: [1, 2, 3, 1] }],
    ["Tu laisses passer. L'affaire s'éteint toute seule.", { P: [0, 0, 0, 2] }],
    ["Tu réponds publiquement avec colère. Le journal en tire cinq articles de plus.", { repute: -3, bonheur: -4, P: [0, -1, -3, 4] }]);
  t("academie", "🏫", "Fonder une académie de tennis", "Douze courts, deux cents gamins, des parents qui rêvent et un toit à finir.", [2, 4], [0.5, "ambition"],
    ["L'académie sort une championne en quatre ans. Les inscriptions explosent et ton nom est partout.", { $: "s0.4", repute: 4, bonheur: 5, P: [3, 5, 6, 1], promote: true }],
    ["L'académie vit sans éclat. Quelques bons joueurs, des finances serrées, une belle ambiance.", { $: "s0.05", bonheur: 3, P: [2, 3, 2, 1] }],
    ["Un coach de l'académie est accusé d'abus. L'enquête ferme l'académie et ton nom est terni.", { $: "-s0.4", repute: -8, bonheur: -8, P: [-2, -3, -8, 6] }], { w: 4 });
}

// ---------- Rugby ----------
{
  const t = M("rugby");
  t("troisieme_mi_temps", "🍺", "Faire la troisième mi-temps", "Une fois le match fini, tout le monde se retrouve à la buvette, vainqueurs et vaincus mêlés.", [0, 3], [0.55, "sociable"],
    ["Tu chantes, tu trinques et tu te fais des amis dans les deux camps. Les anciens te prennent dans leur confidence.", { bonheur: 4, P: [1, 4, 2, 0], flag: { rug_famille: 5 } }],
    ["Tu rentres tôt pour dormir. Les anciens te regardent d'un drôle d'air.", { P: [0, -1, 0, 0] }],
    ["Tu bois trop et finis en tenue de bain dans la fontaine du village. La photo circule.", { repute: -2, bonheur: -2, P: [0, 1, -2, 2] }]);
  t("melee_premiere", "🧱", "Tenir ta première mêlée de première division", "Huit hommes de cent vingt kilos, une poussée dans le dos et ton cou qui rentre dans les épaules.", [0, 2], [0.5, "sport"],
    ["La mêlée recule de trente centimètres. L'entraîneur des avants te tape l'épaule comme un frère.", { $: "s0.15", P: [4, 3, 3, 2], flag: { rug_pack: 5 } }],
    ["Tu tiens bon, avec un peu de mal. Le pack te fait savoir qu'il attend plus.", { P: [2, 2, 1, 2] }],
    ["Une chute sur la nuque. Trois semaines de collier cervical et une peur durable.", { sante: -6, bonheur: -3, P: [0, 0, -1, 3] }]);
  t("commotion", "🧠", "Gérer une commotion", "Un choc à la tête, un vertige, des trous de mémoire. L'équipe te dit que ça va passer.", [1, 3], [0.5, "prudent"],
    ["Tu respectes le protocole, tu te reposes trois semaines. Le médecin te cite en exemple.", { sante: 2, P: [2, 1, 2, -1] }],
    ["Tu rejoues trop tôt avec un suivi léger. Rien de grave, mais tu regrettes ensuite.", { sante: -3, P: [0, 0, 0, 3] }],
    ["Tu ignores les symptômes. Une deuxième commotion t'éloigne des terrains pour un an.", { sante: -9, bonheur: -6, P: [-2, -1, -2, 4], flag: { rug_cervelle: 6 } }]);
  t("tournee_hemisphere", "🦘", "Partir en tournée dans l'hémisphère sud", "Cinq semaines, six matchs, des All Blacks et des Springboks qui n'ont jamais eu de pitié.", [1, 3], [0.45, "courage"],
    ["Tu tiens ta place face à la haka et ta performance fait trembler le pack adverse. La presse néo-zélandaise te cite.", { $: "s0.25", repute: 4, P: [4, 4, 5, 3] }],
    ["Tu perds de vingt points et tu apprends beaucoup. Le retour est long.", { P: [2, 2, 1, 2] }],
    ["Tu te déchires un ischio-jambier dès le deuxième match. Tu rentres seul, avec ta béquille.", { sante: -5, bonheur: -4, P: [0, 0, 0, 3] }]);
  t("clasher_entraineur", "😤", "Contredire l'entraîneur à la mi-temps", "Tu es sûr de ton analyse. Il est sûr de la sienne. Le vestiaire retient son souffle.", [1, 3], [0.5, "courage"],
    ["Tu proposes un changement de stratégie. Il t'écoute et vous gagnez grâce à ça. Un lien se crée.", { repute: 3, P: [3, 3, 4, 2] }],
    ["Tu te tais, tu joues comme demandé. Tu perds, et tu te dis que tu avais raison.", { bonheur: -2, P: [1, 0, 0, 2] }],
    ["Tu cries devant tout le monde. L'entraîneur te laisse sur le banc huit semaines.", { repute: -3, bonheur: -4, P: [-1, -2, -3, 4] }]);
  t("derby_regional", "🔥", "Jouer le derby du Sud-Ouest", "Deux villes rivales, cent ans de querelles et un stade où l'on entend les cloches des églises.", [1, 3], [0.5, "courage"],
    ["Tu marques l'essai de la victoire. La ville entière te tape dans le dos pendant des mois.", { $: "s0.15", repute: 5, bonheur: 6, P: [3, 5, 7, 3], flag: { rug_derby: 6 } }],
    ["Vous perdez de trois points. Les supporters rentrent dans un silence lourd.", { bonheur: -3, P: [1, 1, 0, 3] }],
    ["Tu prends un carton rouge pour un geste déplacé. Le club est furieux et la fédération sévère.", { $: "-s0.08", repute: -4, bonheur: -4, P: [-1, -1, -4, 4] }]);
  t("capitaine_xv", "🇫🇷", "Prendre le brassard du XV national", "Le sélectionneur te nomme capitaine devant tout le groupe. Ton discours est attendu.", [2, 3], [0.5, "sociable"],
    ["Tu prononces quelques mots simples. Le groupe se lève et la saison commence sous les meilleurs auspices.", { $: "s0.3", repute: 5, bonheur: 5, P: [3, 5, 7, 3], flag: { rug_cap: 7 } }],
    ["Ton discours est maladroit mais sincère. Le groupe te suit avec affection.", { P: [2, 4, 3, 3] }],
    ["Tu perds trois matchs d'affilée et les médias te taillent en pièces. Le sélectionneur te soutient du bout des lèvres.", { repute: -4, bonheur: -5, P: [0, 0, -3, 5] }]);
  t("coupe_monde_rug", "🏆", "Aborder la finale de la coupe du monde de rugby", "Soixante-dix mille spectateurs, un adversaire qui n'a jamais perdu, et un mois de préparation dans les jambes.", [2, 3], [0.4, "courage"],
    ["Tu soulèves le trophée sous une pluie de confettis. Le pays entier fête dans les rues jusqu'au matin.", { $: "s0.8", repute: 9, bonheur: 9, P: [3, 5, 10, 3], promote: true, pub: "📣 $nom remporte la coupe du monde de rugby." }],
    ["Vous perdez d'un point. Ton équipe est accueillie comme une championne malgré tout.", { $: "s0.3", repute: 4, bonheur: -2, P: [2, 4, 5, 4] }],
    ["Tu fais une erreur de placement qui coûte un essai. Tu t'en veux plusieurs saisons.", { repute: -4, bonheur: -7, P: [-1, 0, -4, 5] }], { req: "rug_cap", w: 6 });
  t("village_rugby", "🏡", "Rentrer jouer au club de ton village", "Tu as joué dans les plus grands stades. Ton club d'origine rêve de te revoir.", [1, 3], [0.55, "bonte"],
    ["Tu joues quelques matchs au pays et organises un tournoi caritatif. Le village t'adopte à vie.", { $: "-s0.02", bonheur: 6, repute: 3, P: [1, 5, 4, -1] }], null,
    ["Les anciens te trouvent changé. Un vieux coéquipier te reproche tes airs de star.", { bonheur: -3, P: [0, -1, 0, 1] }]);
  t("apres_carriere_rug", "🌅", "Choisir ta vie après le rugby", "À trente-cinq ans, les genoux te parlent la nuit. Il est temps de tourner la page.", [2, 3], [0.5, "ambition"],
    ["Tu deviens entraîneur des avants dans un grand club. Tu transmets enfin ta rage de mêlée.", { $: "s0.3", bonheur: 5, P: [3, 4, 4, 0] }],
    ["Tu reprends la ferme familiale. Le champ est plus dur que la mêlée mais plus doux pour les genoux.", { $: "s0.05", bonheur: 5, P: [1, 2, 1, -2] }],
    ["Tu enchaînes les galas et les opérations de sponsoring. L'argent entre, la tristesse aussi.", { $: "s0.2", bonheur: -3, P: [0, 2, 0, 2] }]);
}

// ---------- Cyclisme ----------
{
  const t = M("cyclisme");
  t("course_amateur", "🚴", "Gagner une course d'amateurs", "Un peloton de cent coureurs, un col de seconde catégorie et le vent de face sur les derniers kilomètres.", [0, 1], [0.45, "sport"],
    ["Tu attaques à dix kilomètres de l'arrivée et lèves les bras sur la ligne. Un directeur sportif t'invite à déjeuner.", { $: "s0.15", P: [4, 3, 4, 1], flag: { cyc_remarque: 5 } }],
    ["Tu finis dans le peloton, rassuré et frustré. Le directeur sportif note ton nom.", { P: [2, 2, 1, 1] }],
    ["Tu chutes à vingt à l'heure dans un virage mouillé. Clavicule cassée, saison terminée.", { sante: -7, bonheur: -5, P: [0, 0, -1, 3] }]);
  t("equipier_sacrifice", "🤝", "Se sacrifier pour ton leader", "Tu dois donner ta roue arrière, ton bidon et ta place à ton chef de file pendant quatre heures.", [1, 2], [0.55, "sociable"],
    ["Tu le ramènes au pied de la dernière montée. Il gagne et te remercie publiquement, la gorge serrée.", { $: "s0.2", bonheur: 3, P: [3, 5, 4, 2], flag: { cyc_confiance: 6 } }],
    ["Tu fais ton travail dans l'ombre. Le directeur sportif t'adresse un signe de tête.", { P: [2, 3, 1, 2] }],
    ["Tu lâches avant le pied de la montée. Ton leader perd la course et le fait savoir.", { bonheur: -4, repute: -2, P: [-1, -2, -3, 3] }]);
  t("dopage_tentation", "💉", "Résister aux produits", "Un médecin d'équipe te propose une cure discrète. Il assure que tout le monde le fait.", [1, 3], [0.6, "honnete"],
    ["Tu refuses et menaces d'en parler. L'équipe te marginalise, mais tu gardes ta santé et ta conscience.", { honnete: 4, sante: 2, bonheur: 2, P: [1, -1, 2, 2] }],
    ["Tu fais semblant d'accepter, tu ne prends rien. Tu mènes une double vie fatigante.", { honnete: -1, P: [0, 0, 0, 4] }],
    ["Tu prends la cure. Un contrôle l'attrape trois mois plus tard et ta carrière s'arrête net.", { $: "-s0.3", honnete: -4, repute: -9, bonheur: -9, P: [-3, -3, -9, 8], flag: { cyc_dopage: 10 } }]);
  t("suspension", "⛔", "Accepter la suspension", "Deux ans loin du peloton, l'obligation de rembourser tes primes, et des collègues qui changent de trottoir.", [1, 3], [0.5, "courage"],
    ["Tu reconnais la faute, tu coopères avec les enquêteurs et tu témoignes. Ton retour est long mais honnête.", { $: "-s0.1", honnete: 3, repute: 2, bonheur: 2, P: [1, 1, 2, -2] }],
    ["Tu te tais et tu t'effaces. Deux ans plus tard, tu reviens dans une équipe de seconde zone.", { $: "-s0.1", bonheur: -3, P: [-1, -1, -3, 2] }],
    ["Tu nies jusqu'à la dernière audience. Le tribunal doublera ta peine et ta réputation ne s'en relèvera pas.", { $: "-s0.3", honnete: -3, repute: -8, bonheur: -8, P: [-3, -3, -8, 6] }], { req: "cyc_dopage", w: 10 });
  t("echappee", "🏃", "Tenir une échappée de deux cents kilomètres", "Tu pars au kilomètre zéro avec trois inconnus et tu ne sais pas si le peloton te laissera gagner.", [1, 3], [0.4, "courage"],
    ["Tu tiens jusqu'au bout et gagnes l'étape. Le village de l'arrivée te fête comme un enfant du pays.", { $: "s0.3", repute: 6, bonheur: 6, P: [4, 4, 7, 3], flag: { cyc_etape: 6 } }],
    ["Tu te fais reprendre à deux kilomètres de l'arrivée. Tu es élu combatif du jour.", { $: "s0.08", repute: 2, P: [2, 3, 3, 3] }],
    ["Tu te fais lâcher par tes compagnons et finis sept minutes derrière. Tu pleures de fatigue.", { sante: -3, bonheur: -4, P: [0, 0, 0, 3] }]);
  t("chute_grave", "🚑", "Te relever d'une chute grave", "Une descente à soixante-dix à l'heure, un virage trop serré, un aperçu de trottoir.", [1, 3], [0.5, "courage"],
    ["Tu te remets en quatre mois, plus prudent et plus lucide. Ton équipe te félicite pour ton retour.", { sante: -2, bonheur: 3, P: [2, 2, 3, 1] }],
    ["Tu reviens plus tôt que prévu. La peur te suit à chaque descente.", { sante: -3, P: [0, 0, 0, 4] }],
    ["Tu te remets mal. La caravane t'oublie et ton contrat n'est pas renouvelé.", { $: "-s0.2", sante: -9, bonheur: -6, P: [-2, -2, -2, 3] }]);
  t("col_legendaire", "⛰️", "Gravir le col mythique en tête", "Quinze kilomètres à huit pour cent, des spectateurs qui te frôlent et un maillot qui te brûle les épaules.", [2, 3], [0.45, "sport"],
    ["Tu passes en tête, seul, sous les cris. L'image fait la une des journaux.", { $: "s0.3", repute: 6, bonheur: 6, P: [4, 4, 8, 3] }],
    ["Tu passes dans le groupe des favoris. Ton équipe te félicite pour ta régularité.", { $: "s0.1", repute: 2, P: [2, 3, 3, 3] }],
    ["Tu crèves à cinq kilomètres du sommet. L'ambulance du dépannage te dépasse, tu serres les dents.", { bonheur: -5, P: [0, 0, -1, 4] }]);
  t("grand_tour", "🟡", "Prendre le maillot jaune", "Trois semaines, vingt et une étapes, des jambes qui doivent tenir et un leader qui t'écoute.", [2, 3], [0.4, "courage"],
    ["Tu portes le maillot jusqu'à Paris. Les Champs-Élysées scandent ton nom et ta carrière bascule.", { $: "s1", repute: 9, bonheur: 9, P: [4, 5, 10, 3], promote: true, pub: "📣 $nom remporte le grand tour." }],
    ["Tu perds le maillot dans la dernière semaine, mais fais le podium. Le public t'adore.", { $: "s0.4", repute: 5, bonheur: 3, P: [3, 4, 6, 4] }],
    ["Une défaillance dans les Pyrénées te fait perdre vingt minutes. Tu abandonnes en larmes.", { sante: -4, bonheur: -7, P: [-1, 0, -2, 5] }], { req: "cyc_etape", w: 6 });
  t("directeur_sportif", "🚐", "Devenir directeur sportif", "On te propose de passer de la selle à la voiture. Tu quittes le peloton pour devenir celui qui ordonne.", [2, 3], [0.5, "prudent"],
    ["Tu diriges ton équipe avec tact. Tes coureurs disent que tu parles comme un frère.", { $: "s0.2", bonheur: 5, repute: 3, P: [3, 5, 5, 1] }],
    ["Tu es trop doux et les coureurs te marchent sur les pieds. Il faudra apprendre.", { P: [1, 2, 0, 2] }],
    ["Tu perds un jeune coureur à cause d'une consigne mal comprise. Tu t'en veux longtemps.", { bonheur: -5, P: [-1, -1, -2, 4] }]);
  t("retour_amateur", "🌲", "Rouler pour le plaisir", "Plus de dossards, plus de maillots. Seulement la route, le vent et une bande de copains.", [2, 3], [0.6, "sociable"],
    ["Tu fondes un club de cyclo dans ton village. Une bande de vingt retraités te suit tous les dimanches.", { bonheur: 6, sante: 3, P: [1, 4, 2, -2] }], null,
    ["Tu te cognes aux nostalgiques qui te demandent toujours de raconter la même étape. Tu sors un peu moins.", { bonheur: -1, P: [0, 1, 0, 0] }]);
}

// ---------- Boxe et arts martiaux ----------
{
  const t = M("boxe");
  t("premier_combat", "🥊", "Monter sur ton premier ring", "Une salle de quartier, un public de copains, un adversaire qui fait un mètre quatre-vingt-dix.", [0, 1], [0.45, "courage"],
    ["Tu gagnes aux points après trois rounds serrés. Ton entraîneur te prend dans ses bras, les larmes aux yeux.", { $: "s0.1", P: [3, 3, 3, 2], flag: { box_coach: 5 } }],
    ["Tu perds de peu. Tu rentres avec un œil au beurre noir et beaucoup à apprendre.", { P: [2, 1, 1, 2] }],
    ["Tu es mis KO au deuxième round. L'arbitre compte, le public se tait, tu ouvres les yeux à l'hôpital.", { sante: -5, bonheur: -5, P: [0, 0, -1, 3] }]);
  t("entraineur_dur", "🥋", "Supporter les méthodes de ton entraîneur", "Il te fait courir à cinq heures, sauter à la corde jusqu'à l'épuisement, et ne dit jamais bravo.", [0, 2], [0.5, "courage"],
    ["Tu serres les dents jusqu'à l'été. Ton corps change, ton souffle aussi. Un jour il te lance un « pas mal ».", { sante: 3, P: [4, 2, 2, 2] }],
    ["Tu t'adaptes à moitié et reportes tes frustrations sur le sac de frappe.", { P: [2, 1, 0, 3] }],
    ["Tu craques et tu claques la porte de la salle. Il te faudra trois mois pour y revenir.", { bonheur: -4, P: [-1, -2, -1, 3] }]);
  t("regime_poids", "⚖️", "Faire le poids avant la pesée", "Deux kilos à perdre en vingt-quatre heures, un sauna, une bouteille d'eau et un contrôleur sans pitié.", [1, 3], [0.5, "prudent"],
    ["Tu perds tes deux kilos sans douleur, grâce à une préparation sérieuse. Tu montes sur la balance, tranquille.", { sante: 1, P: [3, 1, 2, 1] }],
    ["Tu fais la pesée avec cinquante grammes de marge. Tu es épuisé avant même le combat.", { sante: -3, P: [1, 0, 0, 3] }],
    ["Tu rates la pesée. Le combat est annulé, la bourse aussi.", { $: "-s0.15", bonheur: -5, repute: -2, P: [-1, 0, -2, 4] }]);
  t("revanche", "🔁", "Accepter une revanche", "L'adversaire qui t'a battu t'attend. Il est plus fort, plus léger et plus sûr de lui.", [1, 3], [0.45, "courage"],
    ["Tu l'emportes aux points après douze rounds acharnés. Le public te réserve une standing ovation.", { $: "s0.3", repute: 5, bonheur: 6, P: [4, 4, 6, 3], flag: { box_revanche: 6 } }],
    ["Tu perds à nouveau, mais de très peu. Tu gagnes le respect, pas la ceinture.", { $: "s0.08", repute: 2, P: [2, 2, 3, 3] }],
    ["Tu es mis KO en une minute. Le vestiaire est silencieux.", { sante: -6, bonheur: -6, P: [-1, 0, -2, 4] }]);
  t("promoteur", "💼", "Négocier avec un promoteur", "Il offre une bourse gonflée, mais veut dix pour cent à vie et le contrôle de ton calendrier.", [1, 3], [0.5, "prudent"],
    ["Tu obtiens une durée limitée et un droit de regard. Le promoteur grince mais accepte.", { $: "s0.2", P: [2, 4, 3, 1] }],
    ["Tu signes tel quel. Tu gagnes plus et tu perds en liberté.", { $: "s0.3", honnete: -1, P: [1, 2, 1, 2], flag: { box_piege: 6 } }],
    ["Tu te fais avoir par une clause d'exclusivité. Tu ne peux plus combattre pour personne d'autre pendant cinq ans.", { $: "-s0.05", bonheur: -4, P: [-1, -1, -1, 3], flag: { box_piege: 6 } }]);
  t("combat_truque", "🎭", "Refuser un combat arrangé", "Un homme t'offre dix fois ta bourse pour tomber au troisième round. Il connaît ton adresse.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et en parles à la fédération. L'homme disparaît des salles et ton nom est honoré.", { honnete: 4, repute: 3, P: [2, 2, 4, 4] }],
    ["Tu refuses sans en parler. Les menaces s'espacent mais ne disparaissent jamais complètement.", { honnete: 2, bonheur: -3, P: [1, 0, 1, 4] }],
    ["Tu acceptes l'argent et tombes au troisième round. Tu portes la honte, la rumeur te suit longtemps.", { $: "s0.5", honnete: -5, repute: -6, bonheur: -6, P: [-2, -2, -7, 5], flag: { box_truque: 8 } }]);
  t("titre_europeen", "🏅", "Disputer le titre européen", "Douze rounds, trois juges, un adversaire invaincu et une salle qui chante en italien.", [2, 3], [0.4, "courage"],
    ["Tu gagnes aux points et la ceinture te revient. Tes parents pleurent dans la salle.", { $: "s0.6", repute: 6, bonheur: 7, P: [4, 4, 8, 3], flag: { box_ceinture_eu: 8 } }],
    ["Tu perds de deux points sur un jugement serré. Les journalistes parlent de scandale.", { $: "s0.2", repute: 2, bonheur: -3, P: [2, 3, 3, 4] }],
    ["Tu tombes au sixième. La ceinture reste en Italie et ton nez aussi change de forme.", { sante: -5, bonheur: -6, P: [-1, 0, -1, 4] }]);
  t("combat_mondial", "🌍", "Défendre ta ceinture mondiale", "Le champion en titre, c'est toi, et les prétendants viennent de partout.", [3, 3], [0.5, "courage"],
    ["Tu défends ta ceinture par KO au neuvième round. Le stade te fait une ovation de cinq minutes.", { $: "s1", repute: 8, bonheur: 7, P: [3, 5, 9, 3], promote: true, pub: "📣 $nom défend sa ceinture mondiale." }],
    ["Tu gagnes aux points après douze rounds de guerre. Ton visage te rappelle la nuit pendant trois semaines.", { $: "s0.5", repute: 5, sante: -4, P: [2, 3, 5, 4] }],
    ["Tu perds ta ceinture. Le nouveau champion t'embrasse et te cite comme maître.", { $: "s0.2", bonheur: -6, P: [0, 0, -2, 4] }]);
  t("sequelles", "🧠", "Écouter les signes d'usure", "Des migraines, un oubli de mot au petit déjeuner. Le médecin te conseille d'arrêter avant qu'il ne soit trop tard.", [2, 3], [0.55, "prudent"],
    ["Tu raccroches les gants et deviens entraîneur de jeunes. Tu gardes ta mémoire et ton sourire.", { $: "-s0.03", sante: 3, bonheur: 5, P: [3, 4, 4, -2] }],
    ["Tu continues un an de plus avec un suivi. Rien de grave, mais le médecin ne te rassure pas.", { sante: -2, P: [1, 1, 1, 3] }],
    ["Tu poursuis sans t'écouter. Un KO violent te laisse des séquelles durables.", { sante: -12, bonheur: -8, P: [-3, -2, -2, 5], flag: { box_sequelles: 10 } }]);
  t("salle_quartier", "🥊", "Ouvrir une salle dans ton quartier", "Un hangar, un ring d'occasion, trente gamins à qui tu veux donner une raison de venir.", [1, 3], [0.55, "bonte"],
    ["Tu inscris cinquante jeunes dès la première année. Les parents te remercient et la mairie t'aide.", { $: "s0.05", bonheur: 6, repute: 3, P: [2, 5, 4, 0] }],
    ["Tu tiens la salle à bout de bras. Les cotisations couvrent à peine le loyer.", { $: "-s0.03", bonheur: 3, P: [1, 3, 1, 2] }],
    ["Un incident entre deux jeunes envenime l'ambiance. La mairie retire sa subvention.", { $: "-s0.1", bonheur: -4, P: [0, -1, -2, 4] }]);
}

// ---------- Sport mécanique ----------
{
  const t = M("f1");
  t("karting_champion", "🏎️", "Gagner une course de karting", "Un circuit de club, un père mécanicien, un moteur qui chauffe et une pole position à défendre.", [0, 1], [0.5, "courage"],
    ["Tu gagnes en dominant la course. Un recruteur d'une filière de pilotes t'écrit dans la semaine.", { $: "s0.1", P: [4, 3, 3, 2], flag: { f1_filiere: 5 } }],
    ["Tu finis deuxième après un accrochage. Tu rentres content du résultat, moins du pilotage.", { P: [2, 2, 1, 2] }],
    ["Tu pars en tête-à-queue au premier virage et finis dernier. Ton père ne dit rien sur la route du retour.", { bonheur: -4, P: [0, 0, -1, 3] }]);
  t("budget_famille", "💶", "Trouver l'argent pour la saison", "Une saison coûte cent mille euros, ta famille en a la moitié et les sponsors ne répondent pas.", [0, 2], [0.5, "ambition"],
    ["Un artisan du coin adopte ta cause et son logo orne ta combinaison. La saison est sauvée.", { $: "s0.1", P: [2, 4, 2, 1], flag: { f1_sponsor_local: 5 } }],
    ["Tu rognes sur les pneus et les tests. Tu cours, mais en dessous de ton niveau.", { $: "-s0.05", P: [0, 1, 0, 2] }],
    ["Tu t'endettes avec ta famille. La saison est belle, le remboursement lourd.", { $: "-s0.3", bonheur: -4, P: [1, 1, 1, 3] }]);
  t("filiere_pilote", "🧑‍🏫", "Intégrer une filière de jeunes pilotes", "Une école de pilotage, dix places, un directeur qui regarde tes chronos comme un horloger.", [1, 2], [0.45, "courage"],
    ["Tu fais partie des six retenus. Tes chronos s'améliorent tous les mois et un grand nom te remarque.", { $: "s0.3", repute: 3, P: [5, 4, 4, 2], flag: { f1_ecurie_contact: 6 } }],
    ["Tu es dans le haut du classement, sans exceller. Tu restes un candidat parmi d'autres.", { $: "s0.1", P: [3, 2, 1, 2] }],
    ["Tu te blesses à la nuque dans une sortie de piste. L'école te met à l'écart plusieurs mois.", { sante: -5, bonheur: -4, P: [0, 0, -1, 3] }]);
  t("crash_spectaculaire", "💥", "Survivre à un accident violent", "Un choc à deux cent cinquante à l'heure, un cockpit qui se brise et des secours qui accourent.", [1, 3], [0.5, "courage"],
    ["Tu sors indemne de la voiture détruite. L'équipe applaudit, la direction aussi. Ton sang-froid fait le tour du paddock.", { repute: 4, P: [2, 3, 5, 4] }],
    ["Tu t'en tires avec une fracture et un mois d'arrêt. Tu reviens avec une peur à dompter.", { sante: -5, P: [1, 1, 2, 4] }],
    ["Tu passes trois semaines à l'hôpital. Un doute s'installe et ta saison est fichue.", { $: "-s0.1", sante: -9, bonheur: -6, P: [-2, -1, -1, 5] }]);
  t("equipier_rival", "🤝", "Faire face à ton coéquipier", "Il va plus vite que toi en qualifications et l'équipe commence à lui donner les meilleures pièces.", [2, 3], [0.5, "sociable"],
    ["Tu proposes un partage des données. L'équipe en profite et vous finissez premier et deuxième du championnat.", { $: "s0.3", repute: 4, P: [3, 5, 5, 2] }],
    ["Vous vous évitez poliment. Le garage se divise discrètement en deux camps.", { P: [1, 1, 0, 3] }],
    ["Tu le serres dans un virage pour lui voler la pole. Les commissaires te sanctionnent et le garage se fige.", { $: "-s0.1", repute: -4, honnete: -2, P: [-1, -3, -4, 5] }]);
  t("strategie_course", "♟️", "Contredire la stratégie du muret", "Le muret te dit de rentrer aux stands. Ta voiture te dit de rester. Il pleut.", [2, 3], [0.5, "courage"],
    ["Tu restes en piste malgré les consignes et tu gagnes quinze secondes. Le muret reconnaît ton instinct.", { $: "s0.3", repute: 4, P: [4, 3, 6, 3] }],
    ["Tu rentres comme demandé et tu perds une place, sans polémique.", { P: [2, 1, 1, 1] }],
    ["Tu désobéis et ça tourne mal. Tu perds la course et l'équipe te le fait savoir devant les caméras.", { repute: -3, bonheur: -4, P: [-1, -2, -3, 4] }]);
  t("contrat_ecurie", "📜", "Signer avec une grande écurie", "Une écurie historique te propose un baquet pour deux ans. Un clausier de vingt pages t'attend.", [1, 3], [0.5, "prudent"],
    ["Tu lis le contrat avec un avocat et négocies une clause de performance. Ton avenir est solide.", { $: "s0.5", repute: 3, P: [3, 4, 4, 2], flag: { f1_baquet: 6 } }],
    ["Tu signes et décroches le volant avec joie. Les clauses sont dures et tu les découvriras plus tard.", { $: "s0.6", P: [2, 3, 3, 2], flag: { f1_baquet: 6, f1_clause: 6 } }],
    ["L'écurie fait faillite avant la signature. Tu te retrouves sans volant et sans plan.", { $: "-s0.1", bonheur: -6, P: [-1, -1, -2, 3] }]);
  t("podium", "🍾", "Monter sur ton premier podium", "Le champagne, l'hymne, la foule d'en bas qui crie ton prénom. Tu n'avais jamais rêvé aussi fort.", [2, 3], [0.45, "courage"],
    ["Tu montes sur la plus haute marche. Le champagne gicle et tu pleures sur le drapeau.", { $: "s0.5", repute: 7, bonheur: 8, P: [4, 5, 9, 3], flag: { f1_victoire: 7 } }],
    ["Tu finis troisième, ravi de ta place. Le podium est un pas, pas un aboutissement.", { $: "s0.2", repute: 3, bonheur: 4, P: [3, 3, 5, 3] }],
    ["Un problème moteur dans le dernier tour. Tu pousses ta voiture jusqu'à la ligne et finis quatrième.", { bonheur: -3, P: [1, 1, 1, 4] }]);
  t("polemique_course", "📺", "Réagir à une accusation de manipulation", "Une écurie t'accuse d'avoir freiné volontairement pour gêner un rival. La vidéo tourne en boucle.", [2, 3], [0.5, "honnete"],
    ["Tu expliques la manœuvre aux commissaires avec les données. Tu es blanchi et l'accusateur s'excuse.", { honnete: 2, repute: 3, P: [2, 2, 4, 3] }],
    ["Tu te tais. La polémique finit par passer, on te laisse un avertissement.", { P: [0, 0, -1, 3] }],
    ["Tu es sanctionné de dix places sur la grille. Les fans te sifflent à la course suivante.", { repute: -4, bonheur: -4, P: [-1, -2, -4, 5] }]);
  t("titre_mondial", "🏆", "Aborder le dernier Grand Prix du championnat", "Trois points d'avance, un tour de chauffe, une piste qui sent la gomme brûlée.", [3, 3], [0.4, "courage"],
    ["Tu gagnes le titre mondial au dernier tour. L'équipe te soulève et la planète pleure avec toi.", { $: "s1.5", repute: 10, bonheur: 10, P: [4, 5, 10, 3], promote: true, pub: "📣 $nom est sacré champion du monde de vitesse." }],
    ["Tu perds le titre de trois points. Ton rival te serre la main avec respect.", { $: "s0.5", repute: 4, bonheur: -3, P: [3, 4, 6, 4] }],
    ["Un accrochage dans le premier virage te sort de la course. Le titre s'envole.", { sante: -3, bonheur: -8, P: [0, 0, 0, 5] }], { req: "f1_victoire", w: 6 });
}

// ---------- Sports d'hiver ----------
{
  const t = M("ski");
  t("saison_moniteur", "🎿", "Faire la saison de moniteur", "Quatre mois en station, des élèves de toutes nationalités et un chef d'école qui chronomètre tes retards.", [0, 0], [0.55, "sociable"],
    ["Ta classe te réclame pour sa semaine de vacances. Ton chef d'école te propose le poste d'adjoint.", { $: "s0.15", bonheur: 3, P: [3, 4, 3, 0], flag: { ski_ecole: 5 } }],
    ["Tu enchaînes les cours dans le froid, le sourire encore bien vissé.", { $: "s0.05", P: [2, 2, 1, 1] }],
    ["Tu perds un enfant de vue pendant dix minutes. Il est retrouvé sain et sauf, ta nuit est longue.", { bonheur: -4, P: [0, 0, -2, 3] }]);
  t("detection_equipe", "🏔️", "Tenter ta chance dans l'équipe régionale", "Un slalom de sélection, des portillons cassés et des entraîneurs qui lèvent un chronomètre.", [0, 1], [0.45, "courage"],
    ["Tu fais le deuxième temps et l'entraîneur t'ouvre les portes de l'équipe. Un nouveau monde commence.", { $: "s0.1", P: [4, 3, 3, 2], flag: { ski_equipe: 5 } }],
    ["Tu es retenu en réserve. Il faudra attendre la saison prochaine.", { P: [2, 2, 1, 1] }],
    ["Tu enfourches un piquet et tombes de tout ton long. Aucun mal, mais la sélection est faite sans toi.", { bonheur: -4, P: [0, 0, -1, 2] }], { req: "ski_ecole", w: 6 });
  t("chute_descente", "💥", "Chuter en vitesse", "Quatre-vingt-dix à l'heure sur la glace, un bord de piste qui se rapproche, un filet qui attend.", [1, 3], [0.5, "courage"],
    ["Tu glisses dans le filet sans mal, puis tu repars. Le public applaudit ta réaction.", { repute: 2, P: [2, 1, 3, 3] }],
    ["Tu te déchires le ligament croisé et passes six mois à rééduquer ton genou.", { $: "-s0.1", sante: -7, bonheur: -4, P: [0, 0, 0, 3], flag: { ski_genou: 6 } }],
    ["Tu finis à l'hôpital, avec une fracture ouverte et des ligaments. Ta carrière est en balance.", { $: "-s0.2", sante: -12, bonheur: -8, P: [-2, -1, -2, 5], flag: { ski_genou: 6 } }]);
  t("retour_genou", "🩹", "Revenir sur les skis après le genou", "Six mois sans glisser. Le premier virage te paraît un sommet.", [1, 3], [0.5, "courage"],
    ["Tu reprends en douceur puis enchaînes tes premières portes. Ton retour est applaudi par l'équipe.", { sante: 3, bonheur: 5, P: [3, 2, 3, 0] }],
    ["Tu reprends avec une orthèse et un suivi serré. Les chronos reviennent peu à peu.", { sante: 1, P: [1, 1, 1, 2] }],
    ["Tu forces. Le genou se fatigue et il faut te remettre sur la table d'opération.", { $: "-s0.15", sante: -8, bonheur: -6, P: [-2, -1, -2, 4] }], { req: "ski_genou", w: 9 });
  t("fartage_nuit", "🧴", "Choisir le fart de la nuit", "La neige est fraîche, la température a chuté. Le technicien et toi ne sont pas d'accord sur le fart.", [1, 3], [0.5, "prudent"],
    ["Tu suis ton instinct et choisis un fart plus froid. Tes skis volent. Le technicien te serre la main.", { $: "s0.15", P: [3, 3, 4, 1] }],
    ["Tu suis l'avis du technicien. Les skis sont corrects, sans plus.", { P: [2, 3, 1, 1] }],
    ["Vous vous trompez tous les deux. Tes skis collent à la neige et ta manche est un fiasco.", { bonheur: -4, P: [0, -1, -1, 3] }]);
  t("coupe_monde_ski", "🌍", "Disputer une manche de coupe du monde", "Trois mille spectateurs, des cloches de vaches, un portillon qui t'attend et une peur à ranger dans la botte.", [2, 3], [0.45, "courage"],
    ["Tu signes un top dix. La station chante ton nom et le comité te propose une place pour toute la saison.", { $: "s0.25", repute: 5, bonheur: 5, P: [4, 4, 6, 3], flag: { ski_coupe: 6 } }],
    ["Tu te places au milieu du classement. Les points arrivent peu à peu.", { $: "s0.08", P: [2, 3, 3, 2] }],
    ["Tu sors de la piste au troisième intermédiaire. L'entraîneur te dit qu'il reste du travail.", { bonheur: -4, P: [0, 0, -1, 3] }]);
  t("avalanche_entrainement", "🏔️", "Gérer un risque d'avalanche", "Un bulletin orange, une piste hors-piste que tu connais par cœur, et un coéquipier qui insiste pour y aller.", [1, 3], [0.55, "prudent"],
    ["Tu refuses et vous restez sur la piste. Une coulée emporte le versant une heure plus tard.", { repute: 2, bonheur: 3, P: [3, 2, 3, -1] }],
    ["Vous y allez avec un équipement complet. Tout se passe bien, votre sang-froid vous aide.", { P: [2, 2, 1, 3] }],
    ["Tu cèdes à l'insistance. Une plaque se détache et vous êtes enterrés pendant vingt minutes avant d'être secourus.", { sante: -8, bonheur: -7, P: [-2, -1, -2, 6] }]);
  t("slalom_geant_final", "🏁", "Aborder la manche décisive", "Le premier a mis une seconde d'avance. Il te faut tout risquer sur les cinquante dernières portes.", [2, 3], [0.4, "courage"],
    ["Tu flirtes avec chaque piquet et reprends la seconde. Tu signes la victoire au centième.", { $: "s0.5", repute: 8, bonheur: 8, P: [4, 4, 9, 3], flag: { ski_victoire: 7 } }],
    ["Tu prends la deuxième place avec les honneurs. Les médias te chantent déjà pour l'an prochain.", { $: "s0.2", repute: 4, P: [3, 3, 5, 3] }],
    ["Tu enfourches à dix portes de la fin. Le public pousse un cri de désespoir.", { bonheur: -6, P: [0, 0, -1, 4] }]);
  t("jo_hiver", "🥇", "Disputer les Jeux olympiques d'hiver", "Une piste mythique, la flamme au loin, quatre ans de préparation pour une minute et demie de glisse.", [3, 3], [0.4, "courage"],
    ["Tu décroches la médaille. Sur le podium tu pleures sans retenue. Le pays entier te remercie.", { $: "s0.8", repute: 9, bonheur: 10, P: [3, 5, 10, 3], promote: true, pub: "📣 $nom monte sur le podium olympique." }],
    ["Tu termines quatrième, à trois centièmes du podium. Tu as le cœur lourd, mais la tête haute.", { $: "s0.2", repute: 4, bonheur: -3, P: [2, 4, 5, 4] }],
    ["Tu tombes en pleine ligne droite. Les images te hantent des années.", { sante: -4, repute: -1, bonheur: -8, P: [-1, 0, -1, 5] }], { req: "ski_coupe", w: 6 });
  t("reconversion_ski", "🌲", "Rester sur les pistes après la compétition", "Tes jambes ne supportent plus la vitesse, mais la montagne est ton foyer.", [2, 3], [0.55, "prudent"],
    ["Tu ouvres une école de ski et de freeride. Les clients te réclament et ton nom est un argument.", { $: "s0.2", bonheur: 6, P: [3, 5, 4, 0] }],
    ["Tu deviens entraîneur de l'équipe régionale. Tu fabriques ta première génération de champions.", { $: "s0.1", bonheur: 5, P: [3, 4, 4, 0] }],
    ["Tu enchaînes les apparitions de station sans véritable projet. L'ennui s'installe.", { bonheur: -4, P: [0, 0, -1, 1] }]);
}

// ---------- Natation et athlétisme ----------
{
  const t = M("natation");
  t("six_heures", "⏰", "Tenir le rythme des entraînements à six heures", "Quatre kilomètres avant l'école, trois après, un goût de chlore permanent.", [0, 1], [0.5, "sport"],
    ["Tu progresses de trois secondes sur le cent mètres. Ton entraîneur te prend au sérieux.", { P: [4, 2, 2, 2], flag: { nat_coach: 5 } }],
    ["Tu tiens à moitié. Les résultats stagnent, la fatigue s'accumule.", { sante: -1, P: [1, 0, 0, 3] }],
    ["Tu t'endors en cours et rates un examen. Ta mère te rappelle que l'école aussi compte.", { intel: -1, bonheur: -3, P: [0, 0, -1, 3] }]);
  t("record_departemental", "⌚", "Battre un record départemental", "Le chronomètre affiche quarante-huit secondes pile. L'entraîneur retient son souffle.", [0, 2], [0.45, "sport"],
    ["Tu bats le record d'une demi-seconde. Le journal local te consacre un article et ton club une banderole.", { $: "s0.1", repute: 3, P: [3, 3, 5, 2], flag: { nat_record: 5 } }],
    ["Tu rates le record de deux centièmes. Tu te jures de recommencer.", { P: [2, 1, 1, 2] }],
    ["Tu pars trop vite et t'écroules dans les derniers mètres. Tu finis cinquième.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("selection_nationale_nat", "🇫🇷", "Entrer dans l'équipe de France", "Une convocation, un stage de dix jours, un bonnet à tes initiales.", [1, 2], [0.45, "sport"],
    ["Tu intègres le relais. Ton premier meeting international t'ouvre les yeux sur le niveau du monde.", { $: "s0.2", repute: 4, bonheur: 5, P: [4, 5, 5, 3], flag: { nat_bleu: 6 } }],
    ["Tu es retenu comme remplaçant. Tu te nourris de chaque course vue depuis le bord.", { $: "s0.05", P: [2, 4, 2, 1] }],
    ["Tu te blesses à l'épaule pendant le stage. Tu rentres, convaincu qu'il y aura d'autres chances.", { sante: -4, bonheur: -3, P: [0, 0, 0, 3] }], { req: "nat_record", w: 7 });
  t("crampe_finale", "😖", "Gérer une crampe en pleine finale", "Cinquante mètres, un adversaire qui te dépasse, et ton mollet qui se bloque d'un coup.", [1, 3], [0.5, "courage"],
    ["Tu serres les dents et finis à la nage, ton chrono n'est pas là mais la course est bouclée. Le public t'applaudit.", { repute: 2, bonheur: 2, P: [2, 1, 3, 3] }],
    ["Tu abandonnes, dépité. L'entraîneur te dit qu'il vaut mieux préserver la jambe.", { bonheur: -3, P: [0, 0, 0, 2] }],
    ["Tu t'accroches à la ligne d'eau et le juge te disqualifie. L'humiliation te colle à la peau.", { repute: -2, bonheur: -5, P: [-1, 0, -2, 4] }]);
  t("controle_antidopage", "🧪", "Passer un contrôle antidopage surprise", "Un contrôleur sonne à six heures du matin et ne te quitte plus des yeux jusqu'au flacon.", [1, 3], [0.6, "prudent"],
    ["Tu te prêtes au contrôle avec calme. Tout est en règle, ta rigueur t'est reconnue.", { honnete: 2, P: [1, 1, 2, 0] }],
    ["Tu rates ton créneau de localisation et reçois un avertissement. Tu apprends à mieux remplir ton agenda.", { P: [0, 0, -1, 3] }],
    ["Un produit contaminé dans un complément est détecté. Tu es suspendu en attendant l'enquête.", { $: "-s0.2", repute: -5, bonheur: -7, P: [-2, -2, -6, 6], flag: { nat_suspect: 6 } }]);
  t("finale_mondiale_nat", "🌊", "Atteindre la finale mondiale", "Le bassin est bleu pétrole, l'hymne se prépare et sept adversaires se tiennent dans le couloir d'à côté.", [2, 3], [0.4, "sport"],
    ["Tu nages la course de ta vie. Tu finis sur le podium sous la caméra des télévisions du monde entier.", { $: "s0.5", repute: 7, bonheur: 8, P: [4, 5, 9, 3], flag: { nat_podium: 7 } }],
    ["Tu finis cinquième. Ton chrono est personnel, ton moral aussi.", { $: "s0.12", repute: 3, bonheur: 3, P: [3, 3, 4, 3] }],
    ["Tu rates ton plongeon et finis dernier. Tu pleures sous la douche, sans bruit.", { bonheur: -6, P: [0, 0, -1, 4] }]);
  t("rival_nageur", "🤼", "Gérer une rivalité avec un coéquipier", "Vous êtes les deux meilleurs du club, vous partagez le même relais et le même entraîneur.", [1, 3], [0.5, "sociable"],
    ["Vous vous poussez ensemble. Vos temps baissent et vous devenez amis pour la vie.", { $: "s0.2", bonheur: 4, P: [4, 5, 4, 2] }],
    ["Vous vous ignorez poliment. Le club s'accommode de votre froideur.", { P: [2, 1, 1, 3] }],
    ["Une querelle éclate dans le vestiaire. L'entraîneur vous sépare et vous punit tous les deux.", { bonheur: -4, repute: -2, P: [-1, -2, -2, 4] }]);
  t("blessure_dos", "🩻", "Écouter un mal de dos persistant", "Chaque virage te coûte. Le kiné te recommande un repos, le calendrier t'en empêche.", [1, 3], [0.5, "prudent"],
    ["Tu pars trois semaines au repos et reviens avec un geste plus propre. Ton dos te remercie.", { sante: 3, P: [3, 0, 1, -2] }],
    ["Tu continues avec des infiltrations. Ça tient jusqu'à la fin de la saison.", { sante: -3, P: [1, 0, 1, 3] }],
    ["Tu ignores la douleur. Une hernie discale t'envoie sur la table d'opération.", { $: "-s0.15", sante: -9, bonheur: -6, P: [-2, -1, -2, 5] }]);
  t("finale_olympique", "🥇", "Disputer la finale olympique", "La vasque brille, l'hymne retentit, et ton couloir te paraît soudain le plus étroit du monde.", [3, 3], [0.4, "courage"],
    ["Tu touches le mur en premier. Les caméras te cadrent, tu cries en pleurant. Un pays entier t'acclame.", { $: "s1", repute: 10, bonheur: 10, P: [4, 5, 10, 3], promote: true, pub: "📣 $nom devient champion olympique de natation." }],
    ["Tu prends l'argent à un centième. L'amertume se mêle à la fierté.", { $: "s0.4", repute: 6, bonheur: 3, P: [3, 4, 7, 4] }],
    ["Tu rates la finale de peu. Quatre ans de travail s'envolent en vingt secondes.", { bonheur: -8, P: [0, 0, 0, 5] }], { req: "nat_podium", w: 6 });
  t("apres_bassin", "🌅", "Raccrocher le bonnet", "À vingt-huit ans, tu sais que ton temps de nageur est écoulé. Il faut choisir une autre ligne d'eau.", [2, 3], [0.55, "ambition"],
    ["Tu deviens entraîneur de jeunes avec une patience que tu ne te connaissais pas. Un de tes élèves ira plus loin que toi.", { $: "s0.2", bonheur: 6, P: [3, 4, 4, -1] }],
    ["Tu passes dans les médias comme consultant. Le micro te plaît plus que tu ne l'aurais cru.", { $: "s0.3", bonheur: 3, repute: 2, P: [2, 3, 3, 1] }],
    ["Tu cherches un sens à ta vie et tournes en rond une année. Une amie te pousse à te lancer.", { bonheur: -5, P: [-1, -1, -1, 2] }]);
}

// ---------- Jeux vidéo compétitifs ----------
{
  const t = M("esport");
  t("classement_ladder", "📈", "Grimper dans le classement en ligne", "Mille parties, un rang qui monte, une souris qui chauffe et une mère qui frappe à la porte.", [0, 1], [0.5, "intel"],
    ["Tu atteins le top cent du pays. Une équipe semi-pro t'envoie un message poli.", { P: [4, 3, 3, 2], flag: { esp_remarque: 5 } }],
    ["Tu stagnes dans le milieu du tableau. Tu apprends à analyser tes parties.", { P: [2, 1, 1, 1] }],
    ["Tu joues sans dormir pendant trois jours. Tu perds tes points, ton sommeil et ton emploi du temps.", { sante: -3, bonheur: -3, P: [0, 0, -1, 3] }]);
  t("essai_equipe", "🎯", "Faire un essai en équipe", "Cinq joueurs, un entraîneur qui regarde ton écran et un test de communication sous pression.", [0, 2], [0.5, "sociable"],
    ["Tu t'intègres tout de suite. Ton sang-froid et ta voix calme font mouche. L'équipe te propose un contrat.", { $: "s0.25", P: [4, 5, 3, 2], flag: { esp_equipe: 6 } }],
    ["Tu tiens ta place sans éclat. L'équipe prend un autre joueur.", { P: [2, 2, 0, 1] }],
    ["Tu t'énerves après une erreur et insultes un joueur. Le coach te remercie et ne te rappellera pas.", { repute: -3, bonheur: -4, P: [0, -2, -3, 3] }], { req: "esp_remarque", w: 8 });
  t("sponsor_peripherique", "🖱️", "Choisir un sponsor de matériel", "Une marque de souris, une de casques, une de chaises. Chacune propose une enveloppe et des exigences.", [1, 3], [0.5, "prudent"],
    ["Tu négocies une enveloppe confortable et des conditions raisonnables. Tout le monde y gagne.", { $: "s0.25", P: [2, 4, 3, 1] }],
    ["Tu prends la marque de souris. Tu gagnes moins, mais tu aimes leurs produits.", { $: "s0.1", P: [2, 2, 1, 1] }],
    ["Tu signes pour une marque qui dépose le bilan six mois plus tard. Tu perds le reste du contrat.", { $: "-s0.1", bonheur: -3, P: [0, -1, -1, 2] }]);
  t("lan_party", "🏟️", "Jouer en finale d'une grande LAN", "Quatre mille spectateurs, un casque insonorisé, une table basse et une caméra au-dessus de ton clavier.", [1, 3], [0.45, "courage"],
    ["Ton équipe remporte la finale. Les spectateurs hurlent, tes parents sont en larmes devant leur ordinateur.", { $: "s0.5", repute: 6, bonheur: 7, P: [4, 5, 7, 3], flag: { esp_trophee: 6 } }],
    ["Vous perdez en cinq manches, avec les honneurs. Un sponsor note votre prestation.", { $: "s0.1", repute: 3, P: [3, 3, 3, 3] }],
    ["Une panne de courant gèle ton jeu en pleine manche décisive. Vous perdez par forfait.", { bonheur: -6, P: [0, 0, -1, 4] }]);
  t("tendinite_pro", "🖐️", "Soigner un canal carpien", "Tes mains s'engourdissent, tes poignets craquent et ton médecin te parle d'une opération.", [1, 3], [0.5, "prudent"],
    ["Tu changes de posture, de clavier et suis une rééducation. Tes mains reviennent, tes réflexes aussi.", { sante: 3, P: [2, 0, 1, -1] }],
    ["Tu joues avec des attelles et des antidouleurs. Ton niveau stagne.", { sante: -3, P: [0, 0, 0, 3] }],
    ["Tu forces. Le canal carpien est tellement atteint qu'une opération et six mois d'arrêt sont nécessaires.", { $: "-s0.15", sante: -8, bonheur: -6, P: [-2, -1, -2, 4] }]);
  t("remplacement_roster", "🔁", "Être remplacé dans l'équipe", "Le manager veut recruter un jeune prodige coréen. Ton nom n'est pas dans le prochain roster.", [1, 3], [0.5, "courage"],
    ["Tu rebondis en coach d'une équipe de jeunes. Ton regard tactique est reconnu et ton nom circule.", { $: "s0.1", bonheur: 3, P: [3, 4, 3, 1] }],
    ["Tu trouves une autre équipe, moins prestigieuse. Tu es titulaire et tu joues.", { $: "s0.05", P: [2, 1, 0, 1] }],
    ["Tu ne trouves personne. Tu arrêtes six mois et te remets en question.", { bonheur: -6, P: [-1, -2, -2, 3] }]);
  t("mondial_esport", "🌐", "Aborder le mondial", "Quarante équipes, un cinquième de million de spectateurs en direct, trois jours de compétition.", [2, 3], [0.4, "intel"],
    ["Ton équipe remporte le titre. Des feux d'artifice virtuels et un trophée, des parents fiers jusqu'aux larmes.", { $: "s1.2", repute: 9, bonheur: 9, P: [4, 5, 10, 3], promote: true, pub: "📣 $nom devient champion du monde." }],
    ["Vous finissez troisième. Une belle place, le goût d'inachevé.", { $: "s0.4", repute: 4, P: [3, 4, 5, 3] }],
    ["Vous perdez dès les poules à cause d'une erreur de stratégie que tu portes personnellement.", { repute: -3, bonheur: -6, P: [-1, 0, -2, 4] }], { req: "esp_trophee", w: 6 });
  t("toxicite_pro", "🧯", "Faire face au harcèlement en ligne", "Après une défaite, des milliers de messages t'accusent d'avoir fait perdre l'équipe.", [1, 3], [0.5, "prudent"],
    ["Tu limites tes réseaux, en parles à ton équipe et recevez le soutien du club. Le calme revient.", { bonheur: 3, P: [1, 3, 2, -2] }],
    ["Tu supportes. Le flot finit par décroître et tu t'endurcis à ta façon.", { bonheur: -2, P: [0, 0, 0, 3] }],
    ["Tu réponds publiquement à chaque insulte. Tu deviens le sujet du jour et le club te met à l'écart.", { repute: -4, bonheur: -5, P: [-1, -2, -4, 5] }]);
  t("reconversion_esport", "🔄", "Préparer ta carrière après le jeu", "À vingt-six ans, tu es déjà un ancien. Les réflexes baissent, la vie commence.", [2, 3], [0.55, "ambition"],
    ["Tu deviens coach d'une grande équipe. Ta lecture du jeu est admirée par les nouveaux.", { $: "s0.3", bonheur: 5, P: [3, 4, 4, 1] }],
    ["Tu lances ta chaîne de diffusion et attires une communauté fidèle.", { $: "s0.2", P: [2, 4, 3, 1] }],
    ["Tu n'as pas préparé la suite. Tu enchaînes les petits emplois et rumines.", { bonheur: -5, P: [-1, -1, -2, 2] }]);
  t("champion_monde_esp", "👑", "Défendre ton titre mondial", "Tu es le champion en titre, tout le monde veut te battre et la pression est écrasante.", [3, 3], [0.5, "courage"],
    ["Tu conserves ton titre dans une finale mémorable. Tu deviens une légende vivante du jeu.", { $: "s1", repute: 8, bonheur: 7, P: [3, 5, 9, 3] }],
    ["Tu perds en demi-finale contre un jeune prodige. Tu lui offres tes félicitations.", { $: "s0.3", bonheur: -2, P: [1, 3, 3, 3] }],
    ["Tu es pris dans un scandale de triche monté par un rival. Tu es innocenté, mais l'image est abîmée.", { $: "-s0.1", repute: -5, bonheur: -6, P: [-1, -2, -5, 5] }]);
}

// ---------- Coaching sportif ----------
{
  const t = M("coach");
  t("premier_client_coach", "🏋️", "Prendre ton premier client personnel", "Une cadre stressée, un objectif flou, une salle louée à l'heure et des promesses trop optimistes.", [0, 1], [0.55, "sociable"],
    ["Tu lui fixes un objectif simple. Elle revient chaque semaine et en parle à trois collègues.", { $: "s0.1", bonheur: 3, P: [3, 4, 3, 0], flag: { coa_bouche: 4 } }],
    ["Elle progresse, mais lentement. Elle te dit qu'elle réfléchit.", { P: [1, 1, 0, 1] }],
    ["Tu lui fais faire un exercice trop dur. Elle se blesse le dos et menace de te poursuivre.", { $: "-s0.08", bonheur: -4, repute: -2, P: [0, -1, -3, 3] }]);
  t("salle_rush", "🏃", "Tenir la rentrée de janvier", "Les résolutions affluent, la salle déborde, les machines grincent et trois collègues sont en arrêt.", [0, 2], [0.5, "prudent"],
    ["Tu organises des créneaux courts et des petits groupes. La salle fait une année record.", { $: "s0.2", repute: 2, P: [3, 4, 3, 2] }],
    ["Tu tiens bon à moitié, un peu dépassé. Les abonnés sont satisfaits sans plus.", { $: "s0.05", P: [1, 2, 0, 3] }],
    ["Tu enchaînes les douze heures de travail et tombes malade. La salle fait appel à un remplaçant.", { sante: -4, bonheur: -3, P: [0, 0, -1, 4] }]);
  t("methode", "📘", "Imposer ta méthode", "Une approche originale que tu as peaufinée seul. Un confrère te traite de charlatan.", [1, 3], [0.45, "creatif"],
    ["Ta méthode est validée par une étude locale. Les médecins du coin t'adressent des patients.", { $: "s0.25", repute: 4, P: [4, 4, 5, 1], flag: { coa_methode: 6 } }],
    ["Ta méthode marche, mais personne ne l'écrit. Tes clients sont satisfaits, c'est déjà beaucoup.", { $: "s0.05", P: [3, 2, 1, 1] }],
    ["Un client se blesse en appliquant ta méthode. Tu es poursuivi et ta réputation en pâtit.", { $: "-s0.15", repute: -4, bonheur: -4, P: [-1, -1, -4, 4] }]);
  t("blessure_client", "🚑", "Gérer un accident à l'entraînement", "Un client chute pendant une séance. Il se plaint du genou et réclame une explication.", [1, 3], [0.5, "honnete"],
    ["Tu appelles immédiatement les secours, tu accompagnes ton client, tu proposes de l'aider financièrement. Il te remercie.", { $: "-s0.05", honnete: 3, repute: 2, P: [1, 2, 3, 2] }],
    ["Tu minimises l'incident. Il revient deux semaines plus tard avec un avocat.", { $: "-s0.15", repute: -2, P: [-1, -1, -1, 4] }],
    ["Tu t'enfuis de la salle, paniqué. Tu perds ton employeur et ta clientèle.", { $: "-s0.3", honnete: -3, repute: -6, bonheur: -6, P: [-2, -3, -6, 6] }]);
  t("star_cliente_coach", "🌟", "Entraîner une célébrité", "Une actrice veut une transformation en trois mois pour un rôle. Son agent est présent à chaque séance.", [1, 3], [0.45, "charme"],
    ["Elle atteint son objectif et le crédite à ta méthode dans un magazine. Ta clientèle triple.", { $: "s0.5", repute: 5, P: [3, 5, 6, 2], flag: { coa_star: 6 } }],
    ["Elle est contente, discrète. Tu gagnes bien ta vie sans publicité.", { $: "s0.25", P: [2, 3, 2, 1] }],
    ["Elle abandonne le programme avant le terme et te critique en interview. Tes clients s'inquiètent.", { repute: -4, bonheur: -4, P: [0, -1, -4, 3] }]);
  t("complements_vente", "💊", "Refuser de vendre des compléments douteux", "Un fabricant te propose trente pour cent de commission sur une poudre miracle. Tu as des doutes.", [1, 3], [0.55, "honnete"],
    ["Tu refuses et préviens tes clients. Ils apprécient et ta réputation d'honnêteté grandit.", { honnete: 3, repute: 3, P: [2, 3, 4, 0] }],
    ["Tu en proposes une marque que tu as testée. Le revenu est modeste et ta conscience tranquille.", { $: "s0.1", P: [1, 2, 1, 1] }],
    ["Tu vends la poudre. Un client se plaint d'effets indésirables et la presse locale s'en empare.", { $: "s0.2", honnete: -3, repute: -5, P: [-1, -2, -5, 5] }]);
  t("reseau_social_coach", "📱", "Lancer ta chaîne de conseils", "Un format court, tes dix meilleurs exercices, un éclairage de fortune et ta salle comme décor.", [1, 3], [0.5, "charme"],
    ["Une vidéo explose et tu gagnes cent mille abonnés en un mois. Ton planning est plein à six mois.", { $: "s0.3", repute: 4, P: [2, 5, 5, 2], flag: { coa_ligne: 6 } }],
    ["Tu gagnes une audience modeste. Tu finis par en tirer quelques clients.", { $: "s0.05", P: [1, 3, 1, 1] }],
    ["Un exercice mal expliqué provoque un bad buzz. Un médecin te reprend en public.", { repute: -4, bonheur: -3, P: [0, -1, -3, 3] }]);
  t("equipe_pro_coach", "🏆", "Préparer une équipe pro", "Un club de première division te sollicite pour la préparation physique. Le calendrier est infernal.", [2, 3], [0.5, "prudent"],
    ["Tes joueurs se blessent deux fois moins. Le club cite ta méthode comme un facteur de réussite.", { $: "s0.4", repute: 5, P: [4, 5, 6, 2] }],
    ["Tu fais ton travail dans l'ombre. L'équipe réussit et personne ne le sait.", { $: "s0.2", P: [2, 4, 3, 2] }],
    ["Un joueur vedette se blesse à l'entraînement. On te reproche une charge trop lourde.", { repute: -4, bonheur: -4, P: [-1, -2, -4, 5] }]);
  t("burnout_coach", "🕯️", "Gérer ton propre épuisement", "À force de motiver les autres, tu n'as plus de souffle pour toi. Tes clients te voient fatigué.", [1, 3], [0.5, "prudent"],
    ["Tu prends des vacances, tu déléguais enfin. Tu reviens meilleur coach, plus patient.", { sante: 3, bonheur: 5, P: [2, 1, 2, -3] }],
    ["Tu réduis tes horaires et ta clientèle suit. Tu gagnes moins, tu vis mieux.", { $: "-s0.08", bonheur: 3, P: [1, 0, 0, -2] }],
    ["Tu t'effondres devant un client en pleine séance. L'événement fait le tour de la salle.", { sante: -5, bonheur: -5, repute: -2, P: [-1, -1, -2, 5] }]);
  t("gourou_fitness", "👑", "Lancer ta marque de fitness", "Des salles à ton nom, une application, un programme de cinquante semaines.", [2, 3], [0.45, "ambition"],
    ["Ta marque dépasse le million d'abonnés. Tu deviens une référence mondiale du fitness.", { $: "s1", repute: 6, bonheur: 5, P: [3, 5, 8, 3], promote: true }],
    ["La marque se vend correctement. Tu en tires un petit confort et tu restes sur le terrain.", { $: "s0.3", P: [2, 4, 3, 2] }],
    ["Une polémique sur tes méthodes abîme la marque. Plusieurs salles ferment dans l'année.", { $: "-s0.3", repute: -5, bonheur: -5, P: [-1, -2, -5, 5] }], { req: "coa_ligne", w: 7 });
}

// ---------- Espace ----------
{
  const t = M("astronaute");
  t("selection_dossier", "📄", "Déposer ta candidature à l'agence spatiale", "Douze mille candidats, six places, un dossier de quarante pages et une photo où tu ne souris pas assez.", [0, 1], [0.35, "intel"],
    ["Ton dossier traverse la première sélection. Tu es convoqué pour un test d'une semaine à Cologne.", { P: [4, 3, 3, 1], flag: { esp_selection: 5 } }],
    ["Tu es refusé avec une lettre bienveillante qui t'encourage à retenter dans deux ans.", { P: [2, 1, 0, 1] }],
    ["Tu oublies une pièce du dossier. La commission te classe en bas de pile.", { bonheur: -4, P: [0, 0, -1, 2] }]);
  t("tests_psycho", "🧠", "Passer les tests de sélection", "Isolement de trois jours, centrifugeuse, épreuves de mémoire et entretien avec un psychologue.", [0, 2], [0.4, "prudent"],
    ["Tu gardes ton calme dans la centrifugeuse et ton humour dans l'isolement. Tu es retenu parmi les six.", { $: "s0.2", repute: 3, P: [5, 4, 4, 2], flag: { esp_retenu: 6 } }],
    ["Tu passes de justesse, un cran au-dessous des autres. Tu comptes sur ta persévérance.", { P: [3, 2, 1, 3] }],
    ["Tu craques au deuxième jour de l'isolement. Le psychologue note ton nom, avec une croix.", { bonheur: -5, P: [0, 0, -1, 4] }], { req: "esp_selection", w: 8 });
  t("entrainement_apesanteur", "🪂", "Subir un vol parabolique", "Vingt-cinq paraboles, vingt secondes d'apesanteur chacune, une poche à portée de main.", [1, 2], [0.5, "courage"],
    ["Tu flottes comme si tu étais né pour ça. L'instructeur te félicite pour ta lucidité.", { P: [4, 3, 3, 1] }],
    ["Tu tiens bon malgré les nausées. Tu t'en tires avec un sourire jaune.", { P: [2, 2, 1, 2] }],
    ["Tu vomis les neuf dernières paraboles et perds ton casque. L'équipe en rit un moment.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("russe_langue", "🗣️", "Apprendre la langue de la station", "Un mois de cours intensifs de russe, des manuels qui sentent le café froid et un instructeur sans pitié.", [1, 2], [0.5, "intel"],
    ["Tu progresses vite et finis par plaisanter en russe avec ton instructeur. L'équipe est impressionnée.", { P: [4, 3, 3, 0] }],
    ["Tu te débrouilles avec les termes techniques et quelques jurons. Ça suffira.", { P: [2, 1, 0, 1] }],
    ["Tu ne retiens rien. Ton instructeur soupire, l'agence s'inquiète.", { bonheur: -3, P: [0, 0, -2, 3] }]);
  t("lancement", "🚀", "Attendre ton premier décollage", "Cinq heures dans la capsule, un cœur qui bat à cent trente, un compte à rebours au-dessus de la mer.", [1, 3], [0.5, "courage"],
    ["Le décollage se déroule parfaitement. Tu vois la Terre de tes propres yeux et pleures sans pouvoir t'essuyer.", { $: "s0.3", repute: 7, bonheur: 8, P: [4, 5, 8, 4], flag: { esp_vol: 8 } }],
    ["Le lancement est repoussé d'une semaine à cause d'une alarme. Tu tiens la distance.", { P: [2, 2, 1, 4] }],
    ["Une anomalie fait interrompre le décollage à dix secondes. Tu t'en sors, secoué.", { sante: -2, bonheur: -3, P: [1, 1, 1, 5] }]);
  t("sortie_extravehiculaire", "🧑‍🚀", "Réaliser une sortie dans le vide", "Six heures dehors, un câble qui défile, la Terre en dessous et une réparation à faire à deux mains.", [2, 3], [0.45, "courage"],
    ["La réparation réussit. Ton nom est mentionné dans le rapport de l'agence comme exemplaire.", { $: "s0.3", repute: 6, P: [5, 4, 7, 4], flag: { esp_sortie: 8 } }],
    ["Tu accomplis la tâche, un peu en retard. Le centre de contrôle reste calme.", { $: "s0.1", P: [3, 3, 2, 4] }],
    ["Un outil s'échappe et part dans le vide. Il faudra un mois pour remplacer la pièce.", { bonheur: -4, P: [0, -1, -1, 5] }]);
  t("isolement_station", "🌍", "Tenir six mois à bord", "Trois collègues, un hublot, un horaire strict et un café qui se boit avec une paille.", [2, 3], [0.5, "sociable"],
    ["Vous formez un équipage soudé. Vous redescendez en amis et gardez le lien toute la vie.", { bonheur: 6, P: [3, 5, 4, 1] }],
    ["Les tensions montent à mi-parcours, mais l'équipage tient. Le retour est un soulagement.", { bonheur: 1, P: [2, 3, 2, 3] }],
    ["Une dispute éclate avec un coéquipier. Le centre de contrôle doit s'en mêler.", { bonheur: -5, repute: -2, P: [0, -2, -2, 5] }]);
  t("incident_station", "⚠️", "Gérer une fuite de la station", "Une alarme à trois heures du matin, une fuite d'air minuscule et dix minutes avant de devoir choisir.", [2, 3], [0.5, "courage"],
    ["Tu trouves la fuite, la colmates avec le kit d'urgence et sauves la station. Ton sang-froid est loué dans le monde entier.", { $: "s0.4", repute: 8, P: [5, 4, 9, 5], pub: "📣 $nom colmate une fuite et sauve la station." }],
    ["Tu isoles le module touché. La station tient mais la mission est raccourcie.", { $: "s0.1", repute: 3, P: [3, 3, 4, 5] }],
    ["La fuite s'aggrave et l'équipage évacue. La mission est un échec et l'enquête durera deux ans.", { $: "-s0.1", bonheur: -6, repute: -2, P: [0, 0, -2, 6] }], { req: "esp_vol", w: 6 });
  t("conference_retour", "🎤", "Raconter ta mission au public", "Un amphithéâtre rempli d'enfants qui lèvent la main avant que tu aies fini ta phrase.", [2, 3], [0.55, "bonte"],
    ["Tu leur parles de la fragilité de la Terre. Un enfant te demande si tu as eu peur, tu réponds honnêtement.", { bonheur: 5, repute: 3, P: [2, 4, 5, -1] }],
    ["Tu enchaînes les conférences avec fatigue. Les organisateurs sont ravis, tu l'es moins.", { $: "s0.15", P: [1, 3, 2, 2] }],
    ["Tu perds ton sang-froid devant une question insistante sur le coût des missions. La vidéo circule.", { repute: -2, bonheur: -3, P: [0, 0, -2, 3] }]);
  t("lune_mission", "🌕", "Mener la mission lunaire", "Quatre astronautes, une capsule, deux cent quatre-vingt mille kilomètres et un monde qui regarde.", [3, 3], [0.5, "courage"],
    ["Tu poses le pied sur la Lune après un alunissage parfait. Ton premier pas est cité dans tous les manuels.", { $: "s1", repute: 10, bonheur: 10, P: [4, 5, 10, 4], promote: true, pub: "📣 $nom foule le sol lunaire." }],
    ["La mission tourne autour de la Lune sans alunir, par prudence. Tu reviens avec des données précieuses.", { $: "s0.3", repute: 4, bonheur: 3, P: [3, 4, 5, 4] }],
    ["Un système tombe en panne et la mission est interrompue. L'équipage rentre sain et sauf, déçu.", { bonheur: -5, P: [1, 1, 1, 6] }], { req: "esp_sortie", w: 6 });
}

// ---------- Exploration ----------
{
  const t = M("explorateur");
  t("randonnee_guide", "🥾", "Guider ton premier groupe de randonneurs", "Douze marcheurs, une carte, un ciel qui tourne au gris et une gourde qui fuit.", [0, 1], [0.55, "sociable"],
    ["Tu amènes tout le monde au sommet sans une ampoule. Le groupe te laisse un pourboire et un avis élogieux.", { $: "s0.08", bonheur: 3, P: [3, 3, 3, 1], flag: { exp_guide: 4 } }],
    ["Une marcheuse se tord la cheville. Tu l'aides à redescendre sans heurt.", { P: [2, 2, 1, 2] }],
    ["Tu prends le mauvais sentier. Le groupe rentre à la nuit tombée, glacé, et un avis acide t'attend en ligne.", { repute: -3, bonheur: -3, P: [0, 0, -2, 3] }]);
  t("grotte_inconnue", "🕳️", "Explorer une grotte non cartographiée", "Un boyau étroit, une lampe frontale, le bruit d'une rivière sous la roche et un guide qui ne répond plus.", [1, 2], [0.45, "courage"],
    ["Tu trouves une salle immense ornée de concrétions. Ton nom est inscrit sur la carte et la presse locale t'interroge.", { $: "s0.15", repute: 4, P: [4, 3, 5, 3], flag: { exp_decouverte: 6 } }],
    ["Tu explores une centaine de mètres et rebrousses chemin par prudence. La suite attendra.", { P: [2, 1, 1, 3] }],
    ["Tu te perds un jour et une nuit dans le noir. Les secours te sortent frigorifié et honteux.", { sante: -5, bonheur: -5, P: [0, 0, -2, 5] }]);
  t("carte_tresor", "🗺️", "Suivre une vieille carte", "Un grimoire trouvé chez un brocanteur, un croquis d'île et une croix à l'encre rouge.", [1, 3], [0.4, "ambition"],
    ["Tu retrouves un coffre de pièces anciennes. Le musée t'en offre un prix honnête.", { $: "s0.5", repute: 4, bonheur: 5, P: [3, 3, 5, 2], flag: { exp_butin: 6 } }],
    ["Tu retrouves un village abandonné, sans trésor mais avec une belle histoire à raconter.", { bonheur: 3, P: [2, 2, 2, 1] }],
    ["La croix désigne un terrain privé. Tu es poursuivi pour violation de domicile.", { $: "-s0.12", repute: -3, bonheur: -4, P: [0, 0, -2, 4] }]);
  t("partage_butin", "⚖️", "Partager ou garder ton butin", "Ta découverte a de la valeur. Le propriétaire du terrain et l'État réclament chacun leur part.", [1, 3], [0.55, "honnete"],
    ["Tu déclares tout et obtiens une part honnête. L'État t'inscrit dans le registre des découvreurs.", { $: "s0.15", honnete: 3, repute: 3, P: [2, 3, 4, 0] }],
    ["Tu gardes une petite part pour toi, discrètement. L'ombre de cette décision te suit un temps.", { $: "s0.3", honnete: -3, P: [0, 0, -1, 3] }],
    ["Tu vends tout à un collectionneur privé. L'État l'apprend et te tombe dessus.", { $: "-s0.2", honnete: -4, repute: -6, P: [-2, -2, -6, 6] }], { req: "exp_butin", w: 9 });
  t("expedition_polaire", "🧊", "Monter une expédition polaire", "Quarante jours sur la banquise, huit traîneaux, des sponsors qui veulent des images et une tempête qui s'annonce.", [1, 3], [0.45, "courage"],
    ["Vous atteignez le pôle. Les images font le tour du monde et le documentaire se vend à trois chaînes.", { $: "s0.6", repute: 6, bonheur: 7, P: [4, 5, 8, 4], flag: { exp_pole: 7 } }],
    ["Vous renoncez à vingt kilomètres du but à cause du vent. Le sponsor est compréhensif.", { $: "s0.08", repute: 2, bonheur: 2, P: [3, 3, 3, 4] }],
    ["Un coéquipier tombe dans une crevasse. Il est sauvé, l'expédition arrêtée, l'enquête sévère.", { $: "-s0.15", sante: -4, bonheur: -6, P: [0, -1, -2, 6] }]);
  t("tribu_rencontre", "🌿", "Rencontrer une communauté isolée", "Un village au bout d'un fleuve, des habitants curieux et un ancien qui t'invite à partager le repas.", [1, 3], [0.55, "bonte"],
    ["Tu apprends leur langue, respectes leurs coutumes et repars en ami. Ton récit est un modèle de respect.", { bonte: 3, bonheur: 5, repute: 3, P: [3, 4, 5, 1] }],
    ["Tu documentes ta visite avec une équipe de tournage. Les villageois se prêtent au jeu avec méfiance.", { $: "s0.2", P: [2, 2, 2, 2] }],
    ["Ton drone effraie le village. Les habitants te demandent de partir et un message d'excuse part trop tard.", { honnete: -1, repute: -3, bonheur: -4, P: [0, -1, -3, 3] }]);
  t("maladie_tropicale", "🦟", "Tomber malade en pleine jungle", "Une fièvre à quarante, un moustique en cause, deux jours de marche jusqu'au premier village.", [1, 3], [0.5, "courage"],
    ["Tu te fais évacuer à temps et te remets en trois semaines. Ton équipe te félicite de ton sang-froid.", { sante: -3, P: [1, 2, 2, 3] }],
    ["Tu te soignes sur place avec ta trousse. La fièvre tombe lentement et tu poursuis, amaigri.", { sante: -5, P: [1, 0, 1, 4] }],
    ["Tu ignores la fièvre et t'effondres au bord du chemin. Tu passes un mois à l'hôpital.", { $: "-s0.1", sante: -9, bonheur: -5, P: [-2, -1, -2, 5] }]);
  t("livre_recit", "📖", "Raconter tes aventures", "Un éditeur te propose un contrat pour un récit. Il te veut drôle, spectaculaire et un peu fanfaron.", [2, 3], [0.5, "creatif"],
    ["Ton livre est un best-seller de voyage. Tu es invité dans toutes les émissions de littérature.", { $: "s0.5", repute: 5, P: [3, 4, 6, 1] }],
    ["Ton livre se vend modestement. Les critiques saluent la sincérité de ton ton.", { $: "s0.1", repute: 2, P: [2, 2, 3, 0] }],
    ["Un confrère t'accuse d'avoir inventé des passages. Tu perds une partie de ton crédit.", { repute: -4, bonheur: -4, P: [-1, -1, -4, 3] }]);
  t("fondation_terrain", "🏕️", "Créer une fondation pour la nature", "Ton nom ouvre des portes. Tu peux consacrer ton influence à la protection des lieux que tu as aimés.", [2, 3], [0.5, "bonte"],
    ["Ta fondation protège cent mille hectares en cinq ans. Les gouvernements t'écoutent et ton nom devient un symbole.", { $: "-s0.05", bonte: 3, repute: 6, bonheur: 7, P: [3, 5, 8, 0] }],
    ["Ta fondation lance quelques actions locales. Les résultats sont modestes et durables.", { $: "-s0.03", bonheur: 3, P: [2, 3, 3, 0] }],
    ["Un scandale de gestion éclabousse ta fondation. Tu dois en démissionner et rembourser.", { $: "-s0.3", repute: -6, bonheur: -6, P: [-2, -2, -6, 5] }]);
  t("derniere_expedition", "🌄", "Partir pour ta dernière grande expédition", "Une région que personne n'a jamais cartographiée, des jeunes qui t'accompagnent et un genou capricieux.", [2, 3], [0.5, "courage"],
    ["Tu guides les jeunes à travers le massif. Leur émerveillement te fait comprendre que tu as transmis quelque chose.", { $: "s0.2", bonheur: 8, repute: 5, P: [3, 5, 7, 1], pub: "📣 $nom conclut sa carrière d'explorateur sur une dernière expédition." }],
    ["Tu renonces à la dernière étape et laisses les jeunes l'accomplir. Tu les regardes partir avec fierté.", { bonheur: 4, P: [2, 3, 3, 0] }],
    ["Ton genou lâche dès le premier col. Tu rentres, frustré et en colère contre ton âge.", { sante: -5, bonheur: -5, P: [0, 0, 0, 3] }]);
}

// ---------- Golf et clubs privés ----------
{
  const t = M("golf_pro");
  t("caddie_matin", "⛳", "Porter les sacs du matin", "Six heures, la rosée sur le fairway, des membres qui ne te regardent pas mais voient tout.", [0, 1], [0.55, "sociable"],
    ["Un membre te prend en sympathie et te donne les clés de sa résidence d'été en guise de remerciement.", { $: "s0.08", bonheur: 3, P: [2, 4, 2, 0], flag: { golf_membre: 5 } }],
    ["Tu fais ton travail sans heurt. On te remercie d'un signe de tête.", { P: [1, 1, 0, 0] }],
    ["Tu donnes le mauvais fer à un membre influent. Il rate un coup et te le fait payer devant tout le monde.", { repute: -2, bonheur: -3, P: [0, -1, -2, 2] }]);
  t("lecon_membre", "🏌️", "Donner une leçon à un membre", "Un banquier de soixante ans veut baisser son handicap avant le trophée du club. Il ne supporte pas les reproches.", [1, 2], [0.5, "bonte"],
    ["Tu corriges son swing en douceur. Il baisse de six points de handicap et te recommande à toute la salle.", { $: "s0.12", repute: 3, P: [3, 4, 3, 0] }],
    ["Tu gères son humeur plus que son jeu. Il paie, il est content, tu es fatigué.", { $: "s0.05", P: [1, 2, 0, 1] }],
    ["Tu lui lances une remarque cinglante. Il se vexe, appelle le directeur et exige ton remplacement.", { bonheur: -4, repute: -3, P: [0, -2, -3, 3] }]);
  t("tournoi_club", "🏆", "Organiser le tournoi annuel du club", "Cent vingt joueurs, un buffet, un sponsor de Rolex et un directeur qui compte chaque dépense.", [1, 3], [0.5, "prudent"],
    ["Le tournoi se déroule à merveille. Le club obtient un record de participants et ton nom est salué.", { $: "s0.2", repute: 4, P: [3, 5, 5, 2], flag: { golf_tournoi: 6 } }],
    ["Le tournoi passe sans accroc. Personne ne se plaint, c'est déjà une réussite.", { $: "s0.05", P: [2, 3, 2, 2] }],
    ["Un orage coupe la journée en deux. Le buffet est détrempé et l'assureur discute le remboursement.", { $: "-s0.05", bonheur: -3, P: [0, 0, -1, 3] }]);
  t("trou_en_un", "🎯", "Réussir un trou en un", "Un par trois, cent soixante mètres, un vent traître et six membres qui regardent.", [1, 3], [0.15, "sport"],
    ["La balle rebondit une fois et disparaît dans le trou. Les membres hurlent et te payent une tournée générale.", { $: "s0.05", repute: 3, bonheur: 5, P: [3, 4, 5, 0] }],
    ["La balle finit à dix centimètres du drapeau. Tu rates le putt, les membres compatissent.", { P: [1, 1, 1, 0] }],
    ["Tu envoies la balle dans l'étang. Tu prends cinq coups et ta patience.", { bonheur: -2, P: [0, 0, 0, 1] }]);
  t("tricherie_membre", "🕵️", "Voir un membre tricher", "Un membre influent déplace sa balle dans le rough en pensant que personne ne regarde. Tu es à vingt mètres.", [1, 3], [0.5, "honnete"],
    ["Tu le préviens discrètement. Il s'excuse, cesse et te remercie plus tard par un pourboire.", { honnete: 2, P: [1, 2, 2, 1] }],
    ["Tu fais semblant de ne rien voir. Tu as la paix, un petit goût d'amertume en plus.", { honnete: -2, P: [0, 1, 0, 2] }],
    ["Tu le dénonces devant le comité. Le membre est blâmé mais il te le fait payer.", { $: "-s0.08", honnete: 3, repute: -1, P: [1, -3, 1, 5], flag: { golf_ennemi: 6 } }]);
  t("revanche_membre", "😠", "Subir la rancune d'un membre influent", "L'homme que tu as dénoncé fait courir une rumeur sur ta compétence. Le directeur t'interroge.", [1, 3], [0.5, "courage"],
    ["Tu présentes les faits calmement et le directeur te soutient. L'homme finit par quitter le club.", { honnete: 2, repute: 3, P: [2, 3, 4, 2] }],
    ["Tu te tais, l'orage passe, mais ton planning est vidé de moitié.", { $: "-s0.1", P: [0, -1, -1, 3] }],
    ["On te renvoie sans rien dire. Le club préfère garder son membre et perdre son moniteur.", { $: "-s0.2", bonheur: -6, repute: -2, P: [-1, -2, -2, 4], fire: true }], { req: "golf_ennemi", w: 9 });
  t("circuit_senior", "🌴", "Tenter une carte sur le circuit senior", "Trois jours de qualification, cent quarante joueurs, dix places, un caddie loué à la dernière minute.", [2, 3], [0.4, "sport"],
    ["Tu décroches ta carte pour la saison. Tu joues contre des légendes dont tu avais les posters.", { $: "s0.4", repute: 4, bonheur: 6, P: [4, 4, 5, 2], flag: { golf_circuit: 6 } }],
    ["Tu manques la qualification d'un coup. Tu repars avec le même plaisir qu'à l'aller.", { bonheur: 2, P: [2, 2, 1, 2] }],
    ["Tu cumules les doubles bogeys et abandonnes au troisième jour. La honte te suit.", { bonheur: -4, P: [0, 0, -1, 3] }]);
  t("club_prive_dirigeant", "🏛️", "Prendre la direction du club", "Le directeur part. Le conseil d'administration, en tenue de golf, te reçoit dans le bureau d'acajou.", [2, 3], [0.5, "ambition"],
    ["Tu obtiens le poste et rajeunis les cours, la communication et les membres. Le club revit.", { $: "s0.3", bonheur: 4, P: [3, 5, 5, 3], promote: true }],
    ["Tu obtiens le poste, mais le conseil te surveille chaque semaine. Tu apprends la diplomatie.", { $: "s0.15", P: [2, 3, 2, 4] }],
    ["Le poste revient à un cousin du président. Tu fais tes bagages avec élégance.", { bonheur: -5, P: [0, -1, -1, 3] }], { req: "golf_tournoi", w: 7 });
  t("legende_green", "🌟", "Tenir ta dernière ronde de légende", "Le public rassemblé sur le dix-huit, les caddies en cercle et un putt de trois mètres pour entrer dans l'histoire.", [3, 3], [0.5, "courage"],
    ["Ta balle disparaît dans le trou. Le green se couvre de gens qui crient ton nom, un siècle de golf te regarde.", { $: "s0.5", repute: 7, bonheur: 8, P: [3, 5, 9, 2], promote: true, pub: "📣 $nom entre dans la légende du golf." }],
    ["Tu rates de peu. La foule applaudit quand même et ton adversaire t'embrasse.", { $: "s0.15", repute: 3, bonheur: 4, P: [1, 4, 4, 2] }],
    ["Tu glisses au dernier moment et le public ricane doucement. La légende est un peu froissée.", { bonheur: -3, P: [0, 0, -1, 3] }]);
}

// ---------- Testeur de toboggans ----------
{
  const t = M("testeur_toboggans");
  t("premier_tuyau", "🛝", "Descendre ton premier toboggan officiel", "Trente-deux mètres de plastique, une pente de soixante pour cent et un chronomètre qui te regarde.", [0, 1], [0.55, "sport"],
    ["Tu glisses avec grâce et notes chaque virage. Ton rapport est jugé exemplaire par le fabricant.", { $: "s0.1", P: [3, 3, 3, 1], flag: { tob_rapport: 4 } }],
    ["Tu finis dans une flaque, ravi. Ton rapport est correct et plein de points d'exclamation.", { P: [2, 1, 1, 1] }],
    ["Tu te cognes la tête au sommet. L'infirmerie du parc te soigne avec un sourire.", { sante: -2, bonheur: -2, P: [0, 0, -1, 2] }]);
  t("question_securite", "🧯", "Signaler un défaut de sécurité", "Une jointure qui racle, un virage trop serré, un accès glissant. Le parc ouvre dans une semaine.", [0, 2], [0.55, "honnete"],
    ["Tu signales le défaut et l'équipe répare. Le parc ouvre dans les temps et ton rapport sauve des genoux.", { honnete: 3, repute: 3, P: [3, 3, 4, 0] }],
    ["Tu en parles à ton chef, qui promet de le faire. Il oublie, un enfant se fait une bosse.", { bonheur: -3, P: [0, 0, -1, 3] }],
    ["Tu te tais pour ne pas retarder l'ouverture. Un incident arrive dès le deuxième jour.", { honnete: -4, repute: -4, bonheur: -6, P: [-2, -2, -4, 6], flag: { tob_faute: 6 } }]);
  t("accident_parc", "🚑", "Gérer un accident dans le parc", "Un enfant s'est blessé au poignet. Les parents sont en colère et le directeur te regarde.", [1, 2], [0.5, "bonte"],
    ["Tu prends les choses en main. Les secours arrivent vite, les parents te remercient, l'assurance paie.", { honnete: 2, repute: 3, P: [2, 3, 4, 3] }],
    ["Tu appelles les secours en tremblant. L'enfant va bien, mais les parents te le reprochent.", { bonheur: -3, P: [0, 0, 0, 4] }],
    ["Tu paniques et disparais dans le vestiaire. Le directeur te retire de la rotation.", { bonheur: -5, repute: -4, P: [-1, -2, -4, 5] }], { req: "tob_faute", w: 9 });
  t("record_vitesse", "⚡", "Établir le record de vitesse", "Un nouveau toboggan à lancement, trois secondes de descente verticale et un scotch sur les genoux.", [1, 2], [0.45, "courage"],
    ["Tu pulvérises le record et reçois un trophée en forme de bouée. Le fabricant te propose un partenariat.", { $: "s0.2", repute: 4, bonheur: 5, P: [3, 4, 6, 3], flag: { tob_record: 6 } }],
    ["Tu rates le record de justesse. Tu tentes à nouveau le lendemain.", { P: [2, 1, 2, 2] }],
    ["Tu perds ton maillot en pleine descente. Un enfant filme la scène et la vidéo fait le tour du parc.", { repute: -2, bonheur: -4, P: [0, 0, -2, 3] }]);
  t("fabricant_visite", "🏭", "Visiter l'usine d'un fabricant", "Une chaîne de moulage, un ingénieur qui parle de polymères, et un prototype qui attend ton avis.", [1, 2], [0.5, "intel"],
    ["Tu proposes une amélioration de courbe. L'ingénieur l'adopte et te propose un poste de conseiller.", { $: "s0.2", repute: 3, P: [4, 4, 4, 1] }],
    ["Tu notes ton avis, sans plus. L'ingénieur te remercie poliment.", { P: [2, 2, 1, 0] }],
    ["Tu renverses un bidon de colorant dans l'atelier. On te fait nettoyer pendant trois heures.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("fete_inauguration", "🎉", "Participer à une inauguration", "Un parc, un ministre, un ruban à couper et le toboggan que tu as testé.", [1, 2], [0.5, "charme"],
    ["Tu descends en premier devant le ministre. La photo fait la une du journal local.", { $: "s0.1", repute: 3, bonheur: 4, P: [2, 4, 5, 2] }],
    ["Tu descends en deuxième, sans éclat. Le ministre prend ta place pour la photo.", { P: [1, 2, 1, 1] }],
    ["Tu glisses trop vite et finis dans le bassin avec le chapeau du ministre. Un incident diplomatique.", { repute: -3, bonheur: -3, P: [0, 0, -3, 3] }]);
  t("enfants_testeurs", "🧒", "Former les enfants testeurs", "Une fête d'école, cinquante petits témoins et un manuel à écrire en langage simple.", [0, 2], [0.55, "bonte"],
    ["Les enfants adorent ta méthode. Leurs rapports sont plus précis que ceux des ingénieurs.", { bonheur: 5, repute: 3, P: [3, 4, 4, 0] }],
    ["Tu fais ton travail sans gloire, entouré de rires.", { P: [1, 2, 1, 1] }],
    ["Un enfant lâche prise en plein milieu de la descente. Il est choqué, tu es écrasé de culpabilité.", { bonheur: -6, P: [-1, -1, -3, 4] }]);
  t("toboggan_geant", "🌈", "Tester le plus grand toboggan du monde", "Quatre cents mètres, trois loopings, une chute finale de vingt mètres et un baptême devant les caméras.", [2, 2], [0.45, "courage"],
    ["Tu tiens le parcours, ravi, ébouriffé et applaudi. L'événement est repris dans le monde entier.", { $: "s0.5", repute: 6, bonheur: 7, P: [3, 5, 8, 3], promote: true, pub: "📣 $nom teste le plus grand toboggan du monde." }],
    ["Tu perds ton casque en route mais le finis. Le public rit et applaudit en même temps.", { $: "s0.1", repute: 2, P: [2, 3, 3, 3] }],
    ["Le toboggan est fermé après ton passage pour défaut. Tu es cité dans l'enquête, sans faute.", { bonheur: -4, P: [0, 0, -1, 4] }], { req: "tob_record", w: 7 });
  t("departement_securite", "📋", "Prendre la tête du département glissades", "Dix testeurs, un budget, une obligation de résultats et un directeur qui dit toujours « urgent ».", [2, 2], [0.5, "prudent"],
    ["Tu structures le département et les accidents baissent de moitié. Le parc te nomme au comité de direction.", { $: "s0.3", repute: 4, P: [3, 5, 5, 2], promote: true }], null,
    ["Tu te noies dans l'administratif et oublies ce qui t'a plu dans le métier. La glissade te manque.", { bonheur: -4, P: [0, 1, 0, 3] }]);
  t("hommage_testeur", "🏅", "Recevoir le prix du testeur de l'année", "Une cérémonie sobre, des collègues qui te chantent une chanson et un trophée en forme de bouée.", [1, 2], [0.6, "charme"],
    ["Tu pleures de rire en recevant le prix. Ton discours devient culte dans le milieu.", { $: "s0.1", repute: 3, bonheur: 6, P: [2, 4, 5, 0] }], null,
    ["Tu oublies ton discours et improvises une comptine. La salle est pliée, ton chef rougit.", { bonheur: 2, P: [1, 2, 1, 1] }], { req: "tob_rapport", w: 7 });
}

// ---------- Haute montagne ----------
{
  const t = M("guide_montagne");
  t("premiere_cordee", "🧗", "Mener ta première cordée", "Quatre clients, un glacier, une aube grise et un client qui n'a jamais mis de crampons.", [0, 1], [0.5, "courage"],
    ["Tu amènes tout le monde au sommet. Les clients te demandent un autographe sur le piolet.", { $: "s0.1", bonheur: 4, P: [4, 3, 3, 3], flag: { gui_cordee: 5 } }],
    ["Vous renoncez à cent mètres du sommet à cause du vent. Les clients te remercient de ta prudence.", { P: [3, 2, 2, 2] }],
    ["Un client tombe dans une petite crevasse. Il s'en sort avec une entorse, toi avec le cœur serré.", { sante: -2, bonheur: -4, P: [1, 0, -1, 4] }]);
  t("meteo_decision", "🌩️", "Décider de renoncer ou de monter", "Un ciel qui se couvre, des prévisions contradictoires, un groupe qui a payé trois mille euros pour le sommet.", [0, 3], [0.55, "prudent"],
    ["Tu rebrousses chemin. Une heure plus tard, le ciel s'effondre. Le groupe te remercie à genoux.", { repute: 3, bonheur: 3, P: [3, 3, 4, 1] }],
    ["Tu montes en accélérant. Vous redescendez trempés mais intacts, avec une histoire à raconter.", { $: "s0.05", P: [1, 1, 1, 4] }],
    ["Tu cèdes à la pression. Un orage vous surprend, un client est foudroyé de loin et tu passes la nuit en refuge.", { sante: -4, bonheur: -6, repute: -3, P: [-1, -1, -3, 6] }]);
  t("avalanche_guide", "❄️", "Réagir à une avalanche", "Une plaque se détache au-dessus de ta cordée. Cinq secondes pour crier, deux pour décider.", [1, 3], [0.5, "courage"],
    ["Tu entraînes ton groupe sur le côté. Personne n'est pris, la coulée passe à vingt mètres. Les secours viennent ensuite vérifier.", { repute: 5, bonheur: 4, P: [4, 3, 6, 5] }],
    ["Un client est emporté sur trente mètres. Tu le retrouves grâce au détecteur, indemne.", { sante: -3, repute: 2, P: [2, 3, 3, 6] }],
    ["Deux clients sont ensevelis. Tu les sauves, l'un d'eux est blessé gravement. L'enquête te blanchit, pas ton cœur.", { sante: -5, bonheur: -9, P: [0, 0, -2, 7], flag: { gui_drame: 8 } }]);
  t("poids_drame", "🕯️", "Porter le poids d'un drame", "Un client est mort dans ta cordée. La famille, les médias et ta conscience attendent ta parole.", [1, 3], [0.5, "honnete"],
    ["Tu vas voir la famille, tu dis tout, tu écoutes. Ils comprennent et te serrent dans leurs bras. Tu continues le métier avec une autre gravité.", { honnete: 3, bonheur: -2, P: [2, 2, 3, 3] }],
    ["Tu te réfugies derrière les conclusions de l'enquête. Tu poursuis le métier, plus froid.", { bonheur: -5, P: [0, 0, -1, 3] }],
    ["Tu arrêtes toute activité pendant un an. Ta clientèle t'oublie et ton moral ne remonte que lentement.", { $: "-s0.2", bonheur: -7, P: [-1, -2, -1, 4] }], { req: "gui_drame", w: 10 });
  t("voie_nouvelle", "🧭", "Ouvrir une voie nouvelle", "Une face que personne n'a jamais gravie, six jours de préparation, un camp de base et un partenaire de cordée.", [1, 3], [0.4, "courage"],
    ["Vous ouvrez la voie. Elle portera ton nom dans les guides du monde entier.", { $: "s0.2", repute: 6, bonheur: 7, P: [5, 5, 8, 4], flag: { gui_voie: 8 } }],
    ["Vous gravissez les deux tiers de la face avant de renoncer. Tu reviendras.", { P: [3, 3, 3, 4] }],
    ["Un rocher se détache et blesse ton partenaire. Il faut un hélicoptère et trois jours pour tout régler.", { sante: -3, bonheur: -6, P: [0, 0, -1, 6] }]);
  t("assurance_clientele", "🧾", "Refuser un client trop confiant", "Un homme d'affaires veut le sommet, sans entraînement, avec des chaussures de ville. Il paie le triple.", [0, 3], [0.55, "honnete"],
    ["Tu refuses poliment et le diriges vers un coach. Il s'en va furieux, puis te remercie un an plus tard.", { honnete: 3, repute: 2, P: [2, 2, 3, 1] }],
    ["Tu acceptes avec un programme préparatoire. Il se met à l'entraînement, il y gagne.", { $: "s0.1", P: [2, 2, 2, 2] }],
    ["Tu cèdes à l'argent. La montée tourne à la catastrophe et l'homme est redescendu en civière.", { $: "s0.1", honnete: -3, repute: -5, bonheur: -5, P: [-1, -1, -5, 6] }]);
  t("refuge_gardien", "🏠", "Reprendre la gérance d'un refuge", "Un refuge en altitude, trente couchettes, un poêle qui fume et un gardien âgé qui part à la retraite.", [1, 3], [0.5, "ambition"],
    ["Tu rénoves le refuge et le rends convivial. Les alpinistes en font leur étape préférée.", { $: "s0.25", bonheur: 5, repute: 3, P: [3, 5, 5, 2] }],
    ["Tu tiens la saison à la force de tes bras. Le résultat est correct, la fatigue importante.", { $: "s0.08", sante: -2, P: [2, 3, 2, 3] }],
    ["Une tempête détruit la toiture et ruine la saison. L'assurance grince.", { $: "-s0.25", bonheur: -5, P: [-1, 0, -1, 4] }]);
  t("film_montagne", "🎥", "Guider une équipe de tournage", "Un réalisateur veut filmer un sommet à l'aube. Ses caméras pèsent trente kilos et il a peur du vide.", [1, 3], [0.5, "sociable"],
    ["Le film est un succès. Ton nom est cité dans le générique et ta cote monte.", { $: "s0.3", repute: 4, P: [3, 5, 6, 2] }],
    ["Le tournage prend deux jours de plus que prévu, mais le résultat est correct.", { $: "s0.12", P: [2, 3, 2, 3] }],
    ["Le réalisateur t'impose un angle dangereux. Tu refuses et il te remplace sur le tournage.", { honnete: 2, bonheur: -2, P: [1, -1, 0, 3] }]);
  t("ecole_alpinisme", "🎓", "Former de jeunes guides", "Dix stagiaires, trois semaines d'examen, un glacier pour salle de classe.", [2, 3], [0.55, "bonte"],
    ["Huit stagiaires réussissent l'examen. Ils t'écrivent chaque année depuis leurs sommets.", { $: "s0.1", bonheur: 6, repute: 3, P: [3, 5, 4, 0] }],
    ["Cinq stagiaires réussissent. Tu en gardes un en tête pour la saison prochaine.", { P: [2, 3, 2, 1] }],
    ["Un stagiaire se blesse en exercice. Tu es mis en cause par la commission.", { $: "-s0.1", bonheur: -4, repute: -3, P: [0, -1, -3, 5] }]);
  t("legende_cimes", "🏔️", "Dire adieu aux grands sommets", "À soixante ans, ton cœur te rappelle que chaque montée est une négociation. Un dernier sommet pour la route.", [3, 3], [0.55, "courage"],
    ["Tu atteins le sommet avec tes anciens clients. Une photo, des larmes, un silence immense. Tu redescends en paix.", { $: "s0.2", repute: 6, bonheur: 9, P: [2, 5, 8, -2], pub: "📣 $nom gravit son dernier sommet entouré des siens." }],
    ["Tu renonces avant la fin, sans amertume. Tu passes le relais aux jeunes qui s'en chargent.", { bonheur: 5, P: [1, 4, 4, -2] }],
    ["Une alerte cardiaque te cloue au refuge. Il faut descendre en hélicoptère, la tête basse.", { sante: -7, bonheur: -5, P: [0, 0, -1, 4] }], { req: "gui_voie", w: 7 });
}

// ---------- Secours en montagne ----------
{
  const t = M("secouriste_montagne");
  t("pisteur_matin", "🎿", "Ouvrir les pistes à l'aube", "Quatre heures du matin, de la neige fraîche, des filets à déplier et un thermos de café pour tenir.", [0, 1], [0.55, "prudent"],
    ["Tu sécurises toutes les zones avant l'ouverture. Aucune chute grave de la journée, ton chef te félicite.", { $: "s0.05", P: [3, 3, 3, 1], flag: { sec_pisteur: 4 } }],
    ["Tu oublies un panneau sur une piste raide. Un skieur chute sans gravité, tu t'en veux.", { P: [1, 0, -1, 3] }],
    ["Un skieur ignore tes consignes et s'engage hors piste. Tu dois le secourir en urgence.", { sante: -2, P: [2, 1, 1, 4] }]);
  t("premiere_evacuation", "🚑", "Évacuer un blessé grave", "Un skieur étendu dans la neige, la jambe tordue, de la nuit qui tombe et un traîneau à tirer sur quatre kilomètres.", [0, 2], [0.5, "courage"],
    ["Tu stabilises et évacues le blessé en moins d'une heure. Sa famille t'écrit une lettre de remerciements.", { bonheur: 4, repute: 3, P: [4, 3, 4, 3], flag: { sec_sauvetage: 5 } }],
    ["Tu l'évacues, mais la descente est lente. Le blessé se plaint, l'hôpital le prend.", { P: [2, 2, 1, 3] }],
    ["Une erreur de manipulation aggrave la fracture. L'enquête interne te rappelle à l'ordre.", { bonheur: -5, repute: -2, P: [-1, 0, -2, 5] }]);
  t("avalanche_recherche", "🐕", "Fouiller une coulée avec ton chien", "Un groupe ensevelli, quatre-vingt-dix minutes de survie, un chien qui renifle le vent.", [1, 3], [0.5, "courage"],
    ["Ton chien marque l'endroit en vingt minutes. Deux vivants sont sortis, un troisième est ramené sain et sauf.", { repute: 6, bonheur: 7, P: [4, 4, 7, 5], flag: { sec_avalanche: 6 } }],
    ["Vous sauvez une personne sur trois. La fatigue est immense, le deuil des autres lourd.", { bonheur: -3, repute: 3, P: [3, 3, 3, 6] }],
    ["Le chien s'épuise et les secours arrivent trop tard. Personne n'est sorti vivant. Tu te tais longtemps.", { bonheur: -9, P: [0, -1, -2, 7], flag: { sec_drame: 8 } }]);
  t("traumatisme_secours", "🧠", "Soigner le choc psychologique", "Après trois sauvetages ratés, tu dors mal et fais des cauchemars.", [1, 3], [0.5, "prudent"],
    ["Tu consultes une psychologue et participes à un groupe de parole. Les nuits s'apaisent.", { sante: 2, bonheur: 4, P: [2, 3, 2, -3] }],
    ["Tu te réfugies dans l'humour de la caserne. Ça aide un temps.", { bonheur: 1, P: [0, 2, 0, 1] }],
    ["Tu tais ton malaise et continues. Il éclate un soir de repas de famille, devant tout le monde.", { bonheur: -6, P: [-1, -1, -1, 5] }], { req: "sec_drame", w: 9 });
  t("helicoptere_treuillage", "🚁", "Être treuillé sous un hélicoptère", "Cinquante mètres de câble, un vent qui secoue, un blessé qui n'attend que toi.", [1, 3], [0.5, "courage"],
    ["Tu attrapes le blessé et le remontes en moins de deux minutes. Le pilote te félicite à la radio.", { repute: 4, P: [4, 4, 5, 4] }],
    ["Tu fais ton travail dans le bruit des pales. Le blessé est sauvé, tu respires enfin.", { P: [3, 3, 3, 4] }],
    ["Un coup de vent te fait cogner contre la paroi. Tu rentres avec trois côtes cassées.", { sante: -6, bonheur: -3, P: [1, 0, 0, 5] }]);
  t("formation_continue", "🏫", "Passer l'examen de secouriste en haute montagne", "Dix jours sur le glacier, des simulations de sauvetage, un jury exigeant et un sac de dix kilos.", [0, 2], [0.5, "prudent"],
    ["Tu réussis avec les honneurs. Le jury te propose de devenir instructeur au bout de deux ans.", { $: "s0.15", repute: 3, P: [5, 3, 4, 1], flag: { sec_diplome: 6 } }],
    ["Tu réussis de justesse. Tu retravailles trois épreuves, calmement.", { P: [3, 2, 1, 2] }],
    ["Tu rates l'épreuve de réanimation. Il faudra repasser l'an prochain.", { bonheur: -4, P: [1, 0, -1, 3] }]);
  t("touristes_imprudents", "😰", "Secourir des touristes imprudents", "Quatre jeunes en baskets, dans la brume, au pied du col. Leur téléphone n'a plus de batterie.", [1, 3], [0.55, "bonte"],
    ["Tu les retrouves, les couvres, les ramènes. Ils t'écrivent un mot gêné, ravis d'être vivants.", { bonheur: 3, P: [3, 3, 3, 3] }],
    ["Tu les retrouves transis mais en forme. Tu leur fais une petite leçon sans les accabler.", { P: [2, 2, 2, 2] }],
    ["L'un d'eux refuse de te suivre et part seul. Il faut un second sauvetage au milieu de la nuit.", { sante: -3, bonheur: -4, P: [1, 0, 0, 5] }]);
  t("conflit_prefecture", "🏛️", "Défendre le budget du secours", "La préfecture veut fusionner deux postes de secours. Tu crains pour la sécurité des vallées.", [1, 3], [0.5, "courage"],
    ["Tu défends ton dossier avec des chiffres et des témoignages. Les postes sont maintenus.", { repute: 4, P: [2, 5, 5, 3] }],
    ["Tu te fais entendre, la fusion est repoussée d'un an. Le poste vit sur sa réserve.", { P: [1, 3, 2, 3] }],
    ["Tu t'opposes publiquement et la préfecture t'en veut. Ton avancement est gelé.", { repute: -2, bonheur: -3, P: [0, -2, 1, 4] }]);
  t("chef_secours_decision", "📻", "Décider d'envoyer ou non une équipe", "Une tempête à venir, un appel de détresse, trois hommes à risquer pour en sauver un.", [2, 3], [0.5, "prudent"],
    ["Tu envoies l'équipe à la fenêtre météo la plus sûre. Le blessé est sauvé et personne n'est blessé.", { repute: 5, bonheur: 5, P: [4, 4, 6, 5], flag: { sec_chef: 7 } }],
    ["Tu attends l'accalmie. Le blessé survit de justesse, les équipes sont saines.", { bonheur: 2, P: [3, 3, 3, 5] }],
    ["Tu envoies l'équipe trop vite. Un secouriste est blessé et le sauvetage échoue.", { sante: -2, bonheur: -8, repute: -3, P: [-1, -2, -4, 7] }]);
  t("legende_sommets", "🏔️", "Recevoir la médaille du courage", "La préfecture te remet une médaille devant la vallée entière. Ta mère est au premier rang et ne dit rien.", [3, 3], [0.6, "bonte"],
    ["Tu reçois la médaille sans bruit. Ta mère te serre la main plus longtemps que prévu et c'est tout.", { bonheur: 8, repute: 6, P: [2, 4, 8, -2], pub: "📣 $nom reçoit une médaille pour ses années de secours en montagne." }], null,
    ["Tu refuses la médaille par modestie. La vallée trouve ça admirable, ta mère trouve ça bête.", { bonheur: 2, repute: 3, P: [1, 3, 4, 0] }], { req: "sec_chef", w: 7 });
}

// ---------- Sport automobile ----------
{
  const t = M("pilote_course");
  t("essais_libres", "🏁", "Réussir tes essais libres", "Un chrono, un ingénieur qui te regarde dans les yeux et un baquet qui sent la sueur de ton prédécesseur.", [0, 1], [0.5, "sport"],
    ["Tu signes le troisième temps. L'ingénieur te fait signe de la tête et l'équipe te donne ta chance en course.", { $: "s0.1", P: [4, 3, 3, 2], flag: { pil_chrono: 5 } }],
    ["Tu tournes proprement. L'ingénieur note des pistes de réglage.", { P: [2, 2, 1, 1] }],
    ["Tu sors à la première chicane. L'équipe répare pendant que tu rumines sur le talus.", { $: "-s0.03", bonheur: -3, P: [0, 0, -1, 3] }]);
  t("depart_course", "🚦", "Prendre un départ en deuxième ligne", "Les feux s'éteignent, le moteur hurle, deux voitures te serrent de chaque côté.", [1, 3], [0.5, "courage"],
    ["Tu passes deux voitures au premier virage et t'installes en tête. La foule est debout.", { $: "s0.15", repute: 3, P: [3, 3, 4, 3], flag: { pil_tete: 5 } }],
    ["Tu perds une place et la reprends au tour suivant. Une course en dents de scie.", { P: [2, 1, 1, 3] }],
    ["Un accrochage dès le premier virage t'envoie dans les pneus. Tu abandonnes.", { $: "-s0.05", bonheur: -4, P: [0, 0, -1, 4] }]);
  t("pluie_course", "🌧️", "Courir sous la pluie", "Une piste glissante, un rétroviseur qui ne sert plus à rien, un pied qui doit rester stable.", [1, 3], [0.5, "courage"],
    ["Tu domines la course sous les gouttes. Les commentateurs parlent d'un « maître de la pluie ».", { $: "s0.2", repute: 5, P: [4, 3, 6, 3], flag: { pil_pluie: 6 } }],
    ["Tu finis dans les points, dans une course de survie. Tu es content du résultat.", { $: "s0.05", P: [2, 2, 2, 3] }],
    ["Tu aquaplanes dans la ligne droite et t'écrases dans les barrières. Tu sors indemne, humilié.", { $: "-s0.08", bonheur: -4, P: [0, 0, -2, 4] }]);
  t("budget_sponsor", "💶", "Défendre ton budget face aux sponsors", "Une marque t'impose son logo sur le casque, une autre ses horaires. Les deux exigent des résultats.", [1, 3], [0.5, "prudent"],
    ["Tu maintiens l'équilibre. Les deux sponsors restent et ta saison est assurée.", { $: "s0.3", P: [2, 4, 3, 1] }],
    ["Tu perds l'un des deux. La saison est réduite mais la liberté augmente.", { $: "s0.08", P: [1, 1, 1, 2] }],
    ["Les deux sponsors se retirent après un mauvais résultat. Tu cherches un budget en urgence.", { $: "-s0.15", bonheur: -6, P: [0, -1, -2, 4] }]);
  t("rival_circuit", "🤜", "Gérer un rival qui te serre en piste", "Il te colle depuis deux courses et te ferme la porte à chaque dépassement.", [1, 3], [0.5, "courage"],
    ["Tu le dépasses proprement dans une courbe rapide. Ton coup de volant devient une référence de pilotage.", { repute: 4, P: [4, 3, 5, 3] }],
    ["Vous vous touchez légèrement et finissez ensemble. Le règlement vous épargne tous les deux.", { P: [2, 1, 1, 3] }],
    ["Vous vous accrochez. Il t'accuse devant les commissaires et vous écopez tous deux d'une pénalité.", { $: "-s0.05", repute: -2, P: [0, -1, -2, 4] }]);
  t("endurance_nuit", "🌙", "Tenir un relais de nuit", "Deux heures à trois heures du matin, des phares plein les rétroviseurs et un copilote qui dort pendant ce temps.", [1, 3], [0.5, "sport"],
    ["Tu tiens le rythme et rends la voiture en meilleur état que tu l'as prise. Ton équipe te le dit au lever du soleil.", { $: "s0.2", repute: 3, P: [3, 5, 4, 2] }],
    ["Tu perds un tour au passage d'un attardé. Rien de grave.", { P: [2, 2, 1, 2] }],
    ["Tu t'endors au volant pendant une demi-seconde. Une sortie de piste et une frayeur terrible.", { sante: -2, bonheur: -4, P: [0, 0, -1, 5] }]);
  t("accident_grave", "🚨", "Revenir d'un accident grave", "Une collision à cent quatre-vingts à l'heure, un cockpit froissé et trois mois d'hôpital.", [1, 4], [0.5, "courage"],
    ["Tu reviens plus lucide et plus fort. Le public applaudit ton courage à ta première course.", { sante: -2, bonheur: 4, repute: 3, P: [3, 3, 5, 2] }],
    ["Tu reviens avec des gestes plus prudents. Tu apprends à vivre avec cette peur.", { sante: -3, P: [1, 1, 1, 4] }],
    ["Tu abandonnes la compétition à contrecœur. L'écurie t'offre un poste de conseiller.", { bonheur: -6, P: [-1, 1, -1, 3] }]);
  t("formule_un_entree", "🌍", "Recevoir un volant en Formule 1", "Une écurie de milieu de tableau t'offre un baquet pour la prochaine saison. Un contrat de deux ans.", [2, 3], [0.45, "ambition"],
    ["Tu signes, tu t'imposes dès la première course et tu marques tes premiers points. Le paddock découvre ton nom.", { $: "s0.7", repute: 6, bonheur: 7, P: [4, 5, 8, 4], flag: { pil_f1: 7 } }],
    ["Tu signes mais la voiture est en retrait. Tu apprends, sans résultats.", { $: "s0.4", P: [2, 3, 2, 3] }],
    ["L'écurie fait faillite avant la première course. Le baquet disparaît avec elle.", { $: "-s0.1", bonheur: -7, P: [-1, 0, -2, 4] }]);
  t("consigne_equipe", "📻", "Obéir à une consigne d'équipe", "La radio grésille « laisse passer ton coéquipier ». Tu es à dix points du titre.", [2, 4], [0.5, "honnete"],
    ["Tu obéis. Ton coéquipier gagne et te dédie la victoire. L'équipe gagne le championnat constructeurs.", { $: "s0.3", honnete: 2, repute: 3, P: [2, 5, 4, 3] }],
    ["Tu obéis en maugréant. L'ambiance reste tendue mais le règlement est respecté.", { $: "s0.1", P: [1, 2, 1, 3] }],
    ["Tu désobéis et gardes la place. L'écurie te sanctionne et le public se divise.", { $: "-s0.1", repute: -2, bonheur: 2, P: [0, -3, -1, 5] }], { req: "pil_f1", w: 7 });
  t("champion_course", "🏆", "Disputer le titre mondial", "Dernière course, deux points d'avance, un pit-stop de deux secondes et une piste qui sent la victoire.", [3, 4], [0.4, "courage"],
    ["Tu franchis la ligne en vainqueur. L'équipe t'engloutit sous les bras et le monde entier crie ton nom.", { $: "s2", repute: 10, bonheur: 10, P: [4, 5, 10, 3], promote: true, pub: "📣 $nom est sacré champion du monde de sport automobile." }],
    ["Tu perds le titre de deux points. Le vainqueur te serre la main avec respect.", { $: "s0.8", repute: 5, bonheur: -3, P: [3, 4, 6, 4] }],
    ["Tu perds un moteur à trois tours de la fin. Le titre s'envole et tu t'effondres.", { bonheur: -8, P: [0, 0, 0, 5] }], { req: "pil_f1", w: 6 });
}
