// ============================================================
// Les choix propres à chaque métier de la scène, des arts de rue aux grandes voix de la littérature.
// Chaque métier a au moins dix choix écrits pour lui, avec ses échelons, ses suites et ses conséquences durables.
// Les drapeaux posés par un choix ouvrent des suites que seuls ceux qui l'ont vécu verront.
// Voir M dans prokit.js pour le format. Les textes évitent les deux-points.
// ============================================================
const { M } = require("../prokit");

// ---------- Arts et spectacle ----------
{
  const t = M("arts");
  t("chapeau", "🎩", "Faire la manche sur la grande place", "Un jour de marché, un public pressé et un chapeau posé par terre.", [0, 2], [0.5, "charme"],
    ["La foule s'arrête, rit, applaudit, et le chapeau déborde. Une dame te glisse sa carte pour une fête privée.", { $: "s0.12", repute: 2, P: [2, 3, 1, 0], flag: { arts_fete: 3 } }],
    ["Quelques pièces et beaucoup de regards pressés. Tu rentres avec de quoi dîner.", { $: "s0.03", P: [1, 0, 0, 0] }],
    ["Un agent municipal te rappelle qu'il faut une autorisation. Amende, et matériel confisqué pour la soirée.", { $: "-s0.05", bonheur: -3, P: [0, 0, -1, 1] }]);
  t("fete_privee", "🥂", "Jouer à la fête privée de la dame de la place", "Une demeure, des lustres, des invités qui ne te regardent pas toujours.", [0, 3], [0.55, "charme"],
    ["La soirée est somptueuse. Tu repars avec un cachet généreux et trois contacts qui comptent.", { $: "s0.2", P: [2, 4, 2, 0] }], null,
    ["On te prend pour le personnel. Tu joues devant des dos tournés et le cachet est maigre.", { $: "s0.03", bonheur: -2, P: [0, 0, -1, 0] }], { req: "arts_fete" });
  t("residence", "🏛️", "Postuler à une résidence d'artiste", "Trois mois dans un atelier prêté, loin du loyer et des soucis, si le dossier plaît.", [1, 3], [0.3, "creatif"],
    ["Tu es retenu. Trois mois avec d'autres artistes qui te bousculent, tu en ressors transformé.", { bonheur: 4, P: [4, 3, 2, 0], flag: { arts_residence: 5 } }],
    ["Liste d'attente et lettre aimable. Ton dossier a plu, pour la prochaine fois.", { P: [1, 1, 0, 0] }],
    ["Refusé sans explication. Tu relis ton dossier pendant une semaine, le moral dans les chaussettes.", { bonheur: -3, P: [0, 0, -1, 0] }]);
  t("exposition_residence", "🖼️", "Présenter le travail de la résidence", "Les murs sont prêtés, le vernissage est dans une semaine et rien n'est encadré.", [1, 4], [0.5, "creatif"],
    ["Le vernissage est plein, la presse locale écrit un joli papier et une collectionneuse repart avec deux pièces.", { $: "s0.25", repute: 3, P: [2, 3, 4, 0] }], null,
    ["Peu de monde, beaucoup de petits fours. Tu apprends à encadrer plus vite la prochaine fois.", { bonheur: -1, P: [1, 0, 0, 0] }], { req: "arts_residence" });
  t("critique", "📰", "Affronter la critique d'un grand journal", "Un chroniqueur redouté vient voir ton spectacle, carnet en main, sourcil levé.", [2, 4], [0.45, "creatif"],
    ["L'article est élogieux et cite ta réplique la plus fine. Les billets partent comme des petits pains.", { $: "s0.3", repute: 5, P: [2, 2, 5, 0], flag: { arts_critique: 4 } }],
    ["Tiède, avec une remarque cruelle sur le deuxième acte. Tu t'en sers pour corriger.", { repute: 1, P: [2, 0, 1, 1] }],
    ["L'article te démolit en trois paragraphes. On te le cite pendant un an dans les dîners.", { repute: -4, bonheur: -5, P: [0, -1, -4, 2] }]);
  t("collectif", "🤝", "Fonder un collectif d'artistes", "Une vieille usine, six voisins talentueux et une idée un peu folle.", [1, 3], [0.4, "sociable"],
    ["Le collectif trouve son lieu et son public. Chaque semaine une soirée s'y passe et le quartier t'adopte.", { $: "s0.15", bonheur: 5, P: [2, 5, 3, 0], flag: { arts_collectif: 6 } }],
    ["L'enthousiasme est là, la logistique moins. Vous tenez, mais à bout de souffle.", { bonheur: 1, P: [1, 2, 0, 1] }],
    ["Les querelles de ton collectif finissent en dispute sur le loyer. Il se dissout dans les cris.", { $: "-s0.08", bonheur: -4, P: [0, -2, -1, 1] }]);
  t("collectif_fete", "🎪", "Monter le festival du collectif", "Le collectif veut son festival, deux jours de spectacles et de soupes populaires.", [1, 4], [0.5, "ambition"],
    ["Le festival rassemble des milliers de personnes et la ville vote une subvention pour l'an prochain.", { $: "s0.3", repute: 4, P: [2, 4, 5, 0] }], null,
    ["Il pleut deux jours sur trois. La buvette sauve les comptes et le moral de justesse.", { $: "-s0.05", bonheur: -2, P: [1, 1, 0, 1] }], { req: "arts_collectif", w: 8 });
  t("mecene", "💼", "Accepter l'argent d'un mécène encombrant", "Un homme d'affaires te propose de financer ton prochain spectacle. Il a des idées sur le contenu.", [1, 4], [0.5, "prudent"],
    ["Il paie sans trop s'en mêler et son nom en petits caractères ne dérange personne. Tu respires enfin.", { $: "s0.4", P: [2, 3, 1, 0], flag: { arts_mecene: 5 } }],
    ["Il s'invite aux répétitions et propose des changements. Tu cèdes sur la fin, pas sur le reste.", { $: "s0.3", bonheur: -2, P: [1, 2, -1, 1], flag: { arts_mecene: 5 } }],
    ["Ton mécène réécrit le deuxième acte et la critique y voit une œuvre de commande. Ta réputation prend le coup.", { $: "s0.2", repute: -3, P: [0, 1, -4, 2], flag: { arts_mecene: 5 } }]);
  t("mecene_rupture", "✂️", "Rompre avec le mécène", "Il en demande trop et son nom pèse sur ta liberté. Mais ses chèques font vivre ton équipe.", [1, 4], [0.5, "courage"],
    ["Tu le remercies avec élégance et trouves d'autres soutiens grâce à ton intégrité. L'équipe te suit.", { $: "-s0.05", repute: 4, honnete: 3, P: [3, 2, 4, 0] }], null,
    ["Il claque la porte avec bruit et les subventions suivent. Il faudra serrer la ceinture un an.", { $: "-s0.25", bonheur: -3, P: [1, -2, 1, 2] }], { req: "arts_mecene", w: 8 });
  t("tournee_monde", "🌍", "Partir en tournée internationale", "Dix villes, quatre langues et un décor qui voyage dans trois camions.", [3, 4], [0.5, "courage"],
    ["Les salles sont combles, la presse étrangère s'enflamme. Tu reviens avec des invitations pour deux ans.", { $: "s0.6", repute: 5, bonheur: 4, P: [3, 5, 6, 1], flag: { arts_international: 6 } }],
    ["La tournée tient ses promesses, à quelques salles vides près. Le décor revient abîmé.", { $: "s0.2", P: [2, 3, 2, 2] }],
    ["Un camion tombe en panne à la frontière, deux dates sont annulées et l'assureur traîne.", { $: "-s0.3", bonheur: -5, P: [0, 0, -2, 3] }]);
  t("panne_inspiration", "🌫️", "Traverser une panne d'inspiration", "Plus une idée depuis six mois. Les carnets restent blancs et l'atelier sent le renfermé.", [0, 4], [0.45, "creatif"],
    ["Un voyage au hasard, une conversation dans un train, et tout revient d'un coup. Le prochain spectacle s'écrit en trois semaines.", { bonheur: 5, creatif: 3, P: [4, 1, 1, -2] }],
    ["Tu te forces à produire du médiocre, ce qui finit par débloquer quelque chose. Lentement.", { P: [2, 0, 0, 1] }],
    ["Tu tournes en rond. Tu bois trop de café, tu dors mal et tu envisages sérieusement d'ouvrir un café.", { bonheur: -5, sante: -2, P: [0, 0, -1, 3] }]);
}

// ---------- Médias ----------
{
  const t = M("media");
  t("casting_plateau", "📺", "Passer un essai d'animateur", "Le directeur de la chaîne cherche un visage frais pour l'access prime time. Tu as dix minutes en direct dans un décor en carton.", [0, 3], [0.35, "charme"],
    ["Tu es naturel, drôle et à l'aise avec l'oreillette. On te propose une saison à l'essai.", { $: "s0.3", repute: 4, P: [3, 3, 4, 1], flag: { media_visage: 4 } }],
    ["Pas de contrat mais le directeur retient ton nom. Il t'appellera peut-être.", { P: [2, 2, 1, 0] }],
    ["Le prompteur plante, tu bafouilles et la vidéo circule sur les réseaux. Pas de rappel.", { repute: -3, bonheur: -4, P: [0, 0, -3, 2] }]);
  t("saison_essai", "🎙️", "Tenir ta première saison à l'antenne", "Cent émissions, des audiences en direct et un producteur qui regarde les chiffres chaque matin.", [1, 4], [0.5, "ambition"],
    ["Les audiences montent d'émission en émission. La chaîne reconduit et te donne une case plus belle.", { $: "s0.35", repute: 4, P: [3, 3, 5, 1], flag: { media_audience: 5 } }],
    ["Ni bien ni mal. La chaîne prolonge à moitié prix, avec un sourire poli.", { $: "s0.05", P: [1, 1, 0, 1] }],
    ["L'audience s'effondre et le producteur te retire le micro en pleine saison. Il y a plus doux comme licenciement.", { $: "-s0.1", repute: -4, bonheur: -6, P: [0, -1, -4, 3] }], { req: "media_visage", w: 8 });
  t("interview_choc", "🎤", "Mener l'interview d'un ministre en direct", "Il a promis de répondre à tout, ce qui est exactement ce qu'on dit avant de ne répondre à rien.", [1, 4], [0.45, "courage"],
    ["Tu poses la bonne question au bon moment et le ministre blêmit. La séquence tourne en boucle toute la semaine.", { repute: 5, P: [3, 3, 6, 2], flag: { media_scoop: 5 } }],
    ["Interview correcte, quelques esquives. On retiendra surtout ta cravate.", { P: [1, 1, 1, 0] }],
    ["Le ministre te fait passer pour un agressif. Son cabinet appelle ta direction avant la fin de l'émission.", { repute: -3, P: [0, -1, -3, 3] }]);
  t("fausse_info", "🗞️", "Relayer une information non vérifiée", "Un tuyau explosif arrive cinq minutes avant l'antenne. La source est unique mais très sûre, dit-on.", [1, 4], [0.4, "prudent"],
    ["La source était bonne et tu as l'exclusivité. Les confrères te citent à contrecœur toute la journée.", { repute: 4, P: [2, 3, 5, 2] }],
    ["L'information était à moitié vraie. Un rectificatif discret passe à minuit, personne ne t'en veut vraiment.", { repute: -1, honnete: -2, P: [0, 0, -1, 2] }],
    ["L'information est fausse et la personne visée t'attaque en justice. Excuses à l'antenne et amende.", { $: "-s0.2", repute: -6, honnete: -3, P: [-2, -1, -7, 4], flag: { media_fautif: 6 } }]);
  t("excuses_antenne", "🙏", "Présenter des excuses à l'antenne", "La direction attend de toi une phrase de regret. Tu peux la dire avec ou sans conviction.", [1, 4], [0.5, "honnete"],
    ["Tu t'excuses franchement, les yeux dans la caméra. Le public apprécie et l'affaire se dégonfle.", { repute: 3, honnete: 2, P: [1, 1, 3, -3] }], null,
    ["Ton ton sonne faux. Les réseaux se moquent de ta phrase préparée et le malaise s'installe.", { repute: -3, P: [0, 0, -2, 2] }], { req: "media_fautif", w: 9 });
  t("realite", "🏝️", "Accepter une émission de télé réalité", "Dix candidats, une île, des caméras partout et un cachet qui fait rêver.", [1, 4], [0.5, "charme"],
    ["Tu deviens le visage de la saison. Les marques t'appellent, ta messagerie explose.", { $: "s0.5", repute: 3, P: [1, 5, 3, 2], flag: { media_realite: 5 } }],
    ["Tu passes bien mais sans éclat. Le chèque est correct, les plaisanteries sur toi moins.", { $: "s0.2", repute: -1, P: [0, 2, 0, 1] }],
    ["Un montage cruel te donne le mauvais rôle. Tu sors de l'île avec un chèque et une mauvaise image.", { $: "s0.15", repute: -5, bonheur: -4, P: [0, 0, -4, 3] }]);
  t("realite_suite", "📱", "Gérer la célébrité après la télé réalité", "Ta messagerie déborde. Tu peux surfer sur la vague ou rester discret.", [1, 4], [0.5, "ambition"],
    ["Tu signes un contrat de marque et deux émissions de plateau. Ta notoriété s'installe.", { $: "s0.45", P: [1, 4, 3, 1] }], null,
    ["Tu enchaînes les apparitions sans stratégie. En six mois, plus personne ne t'invite.", { bonheur: -3, P: [0, -1, -2, 2] }], { req: "media_realite", w: 8 });
  t("syndicat", "🪧", "Rejoindre la grève de la chaîne", "La direction coupe les budgets. Les équipes votent la grève et attendent ta décision.", [1, 4], [0.5, "sociable"],
    ["Tu rejoins le mouvement, la direction recule et les équipes te regardent comme un des leurs.", { bonheur: 3, repute: 2, P: [1, 4, 2, 1] }], null,
    ["Tu perds trois semaines de salaire et la direction n'oublie pas qui a piqueté. Les promotions te fuient un moment.", { $: "-s0.08", bonheur: -2, P: [0, 2, -2, 2] }]);
  t("scoop_grave", "🔍", "Publier un dossier explosif", "Tes sources t'ont confié des documents sur un grand patron. La publication peut faire tomber un empire, ou toi.", [2, 4], [0.4, "courage"],
    ["Le dossier fait la une, le patron démissionne et tu reçois un prix de la presse.", { $: "s0.3", repute: 7, P: [3, 4, 8, 3], pub: "📣 $nom publie le dossier qui fait tomber un grand patron." }],
    ["L'affaire fait du bruit, sans effet. Le patron envoie ses avocats, tu es fatigué mais debout.", { $: "-s0.05", P: [2, 1, 2, 3] }],
    ["Un détail inexact fait capoter le dossier. Procès, excuses publiques et carrière dans le placard.", { $: "-s0.4", repute: -8, P: [-3, -2, -8, 5] }], { w: 4 });
  t("depart_concurrent", "🚪", "Passer chez le concurrent", "La chaîne d'en face te propose le double et une émission à ton nom. Le contrat actuel court encore.", [2, 4], [0.5, "ambition"],
    ["Tu rejoins la concurrence avec fracas. Ta nouvelle émission explose les audiences.", { $: "s0.6", repute: 3, P: [2, 3, 4, 1], promote: true }],
    ["Tu changes de maison, le public te suit à moitié. Les nouveaux collègues sont aimables et prudents.", { $: "s0.15", P: [1, 1, 0, 1] }],
    ["Ton ancienne chaîne te bloque par contrat. Tu restes un an sans antenne, payé à ne rien faire.", { $: "-s0.15", bonheur: -6, P: [-1, -1, -2, 3] }]);
  t("cesser_antenne", "🌅", "Prendre congé de l'antenne", "Tu es épuisé. Un an sans caméra, sans oreillette, sans les regards des gens dans la rue.", [2, 4], [0.5, "prudent"],
    ["Ton retour est un événement. Rien n'a vieilli et tu es plus serein.", { $: "s0.25", bonheur: 7, sante: 4, P: [1, 1, 3, -4] }], null,
    ["Le public passe à autre chose et ta case est donnée à un jeune. Tu reviens trop tard.", { $: "-s0.1", bonheur: -3, P: [-1, -2, -3, -2] }], { w: 5 });
}

// ---------- Cirque et magie ----------
{
  const t = M("cirque");
  t("numero_nouveau", "🤡", "Inventer un nouveau numéro", "Un chapeau, trois balles, un ballon de baudruche et une idée qui te démange depuis des mois.", [0, 4], [0.45, "creatif"],
    ["Le public éclate de rire dès la première minute. Le directeur écrit ton nom en lettres plus grandes sur l'affiche.", { $: "s0.18", repute: 3, P: [4, 2, 3, 0], flag: { cirque_numero: 6 } }],
    ["Le numéro marche à moitié. Il faudra raccourcir, retoucher, et recommencer.", { P: [2, 0, 0, 0] }],
    ["Une balle te tombe sur le pied, le ballon explose et personne ne rit. Tu retournes à l'atelier.", { bonheur: -3, sante: -1, P: [0, 0, -1, 1] }]);
  t("numero_rode", "🎪", "Roder le numéro sous le chapiteau", "Cent représentations pour polir le geste et trouver le bon tempo.", [0, 4], [0.55, "sport"],
    ["Le numéro devient ton emblème. Les spectateurs reviennent le voir et les affiches le citent.", { $: "s0.2", repute: 3, P: [3, 2, 4, 0] }], null,
    ["Une soirée sur deux le numéro tombe à plat. Le directeur te demande de prendre des cours.", { bonheur: -2, P: [1, 0, -1, 1] }], { req: "cirque_numero", w: 8 });
  t("trapeze", "🪂", "Tenter un saut sans filet", "La foule veut du frisson. Le directeur t'encourage à supprimer le filet pour une soirée.", [1, 4], [0.45, "courage"],
    ["Le saut est parfait. La salle retient son souffle, puis explose. Les journaux locaux en parlent le lendemain.", { $: "s0.3", repute: 4, P: [3, 2, 5, 3], flag: { cirque_filet: 5 } }],
    ["Tu rates ta première prise et rattrapes la seconde par miracle. Tu as la peur de ta vie.", { $: "s0.1", sante: -1, P: [1, 0, 1, 3] }],
    ["Chute. Bras cassé, trois mois d'arrêt, et un procès verbal contre le chapiteau.", { $: "-s0.15", sante: -12, bonheur: -5, P: [-1, 0, -2, 4] }], { w: 5 });
  t("tournee_village", "🚚", "Partir en tournée de village", "Quarante villages, des caravanes, des soirées de chapiteau dans le brouillard.", [0, 3], [0.55, "sociable"],
    ["Les villages t'adoptent. La tournée finit avec une recette honnête et des amis dans chaque ville.", { $: "s0.2", bonheur: 5, P: [2, 4, 2, 0] }],
    ["Les recettes sont modestes mais la troupe se soude. Vous finissez fauchés et heureux.", { $: "s0.04", bonheur: 3, P: [1, 3, 0, 0] }],
    ["Pluie, boue, un essieu cassé et trois dates annulées. Tu vends un projecteur pour payer l'essence.", { $: "-s0.12", bonheur: -4, P: [0, 0, 0, 3] }]);
  t("animaux", "🐘", "Monter un numéro avec des animaux", "Les chiens savants font fureur, mais la mode est aux numéros sans animaux.", [1, 3], [0.5, "bonte"],
    ["Ton numéro de chiens sauvés d'un refuge émeut la salle. Une association te cite en exemple.", { repute: 4, bonte: 2, P: [3, 3, 4, 0] }], null,
    ["Une association te poursuit pour mauvais traitements. Le jugement t'innocente mais la campagne d'affiches te marque.", { $: "-s0.1", repute: -4, bonheur: -3, P: [0, -1, -4, 3] }]);
  t("magie_secret", "🎩", "Protéger le secret d'un tour", "Un magicien rival publie une vidéo qui dévoile ton meilleur tour. Les secrets ne se vendent pas, ils se volent.", [2, 4], [0.5, "courage"],
    ["Tu inventes un deuxième tour encore meilleur et le public applaudit ta revanche. Le rival se tait.", { $: "s0.2", repute: 4, P: [4, 1, 4, 1] }],
    ["Vous vous arrangez par un coup de téléphone poli. Le tour change de décor, pas de truc.", { P: [1, 1, 0, 1] }],
    ["Le tour est copié partout. Ton agent te conseille de passer à autre chose, il a raison.", { bonheur: -4, P: [-1, 0, -2, 2] }]);
  t("tv_magie", "📹", "Passer à la télévision avec un grand tour", "Le direct est un cauchemar de magicien. Chaque caméra est un angle de plus pour voir le truc.", [2, 4], [0.45, "creatif"],
    ["Le tour passe, les téléspectateurs hurlent. Dès le lendemain tu signes pour dix soirées de gala.", { $: "s0.5", repute: 5, P: [3, 3, 6, 1], flag: { cirque_tele: 5 } }],
    ["Le tour fonctionne mais le réalisateur coupe au mauvais moment. Tu ressors sans enthousiasme.", { $: "s0.1", P: [1, 1, 1, 1] }],
    ["Une caméra montre le truc. Les réseaux sociaux ne parlent que de ça.", { repute: -5, bonheur: -5, P: [0, 0, -5, 3] }]);
  t("gala", "🥂", "Enchaîner les soirées de gala", "Mariages, arbres de Noël d'entreprise, anniversaires de millionnaires. L'argent coule mais le rire s'use.", [2, 4], [0.5, "sociable"],
    ["Les soirées s'enchaînent, ton agenda est plein pour dix-huit mois et ta fortune grandit.", { $: "s0.45", bonheur: -1, P: [1, 4, 2, 2] }], null,
    ["Tu perds le goût de la scène à force de refaire les mêmes tours devant des convives indifférents.", { $: "s0.1", bonheur: -5, P: [-1, 1, -1, 3] }], { req: "cirque_tele", w: 8 });
  t("ecole_cirque", "🎓", "Ouvrir une école de cirque", "Les enfants adorent. Les parents paient. Le toit fuit et le trapèze a besoin d'être refait.", [2, 4], [0.5, "bonte"],
    ["L'école est pleine, les parents te disent merci. Un élève devient ton premier espoir.", { $: "s0.25", bonheur: 5, repute: 3, P: [2, 4, 4, -1], flag: { cirque_ecole: 7 } }],
    ["Les inscriptions stagnent mais le lieu vit. Tu paies les murs avec un gala par trimestre.", { $: "s0.05", bonheur: 2, P: [1, 2, 1, 1] }],
    ["Un enfant se blesse et la mairie ferme l'école le temps d'une enquête. Les parents disparaissent.", { $: "-s0.3", repute: -4, bonheur: -6, P: [-1, -1, -4, 4] }]);
  t("eleve_star", "⭐", "Voir ton élève devenir une étoile", "Une jeune fille que tu as formée gagne un concours international.", [2, 4], [0.9, "bonte"],
    ["Elle te remercie à la télévision et ton école reçoit des centaines de demandes. Tu pleures un peu.", { $: "s0.2", repute: 6, bonheur: 6, P: [2, 5, 7, 0] }], null,
    ["Elle part chez le concurrent sans un mot. L'école survit, la rancune aussi.", { bonheur: -3, P: [0, -1, 0, 1] }], { req: "cirque_ecole", w: 6 });
  t("fermeture", "🌙", "Sauver le chapiteau de la faillite", "Le chapiteau est hypothéqué et la saison s'annonce mauvaise. Un notable propose de racheter, à ses conditions.", [2, 4], [0.5, "prudent"],
    ["Tu trouves un compromis avec le notable et le cirque survit. Tu gardes la tête de la troupe.", { $: "-s0.1", bonheur: 4, repute: 2, P: [2, 3, 3, 2] }],
    ["Tu vends une part et gardes la scène. Le cirque change de visage, pas de nom.", { $: "s0.1", bonheur: -2, P: [1, 1, 0, 1] }],
    ["Le chapiteau est saisi. Il reste le souvenir et quelques vieilles affiches dans un carton.", { $: "-s0.4", bonheur: -8, P: [-1, 0, -2, 4] }]);
}

// ---------- Danse ----------
{
  const t = M("danse");
  t("audition", "🩰", "Passer l'audition d'une grande compagnie", "Deux cents danseurs, vingt places, un jury de trois personnes qui ne sourit pas.", [0, 2], [0.35, "sport"],
    ["Ta variation est irréprochable. Le directeur te prend à l'essai, ce qui est déjà plus que ce que tu attendais.", { $: "s0.25", P: [4, 3, 3, 1], flag: { danse_compagnie: 5 } }],
    ["On te met en liste d'attente. Le directeur te rappellera, ou pas.", { P: [2, 1, 0, 1] }],
    ["Tu glisses sur un pas de bourrée devant le jury. Il ne dit rien, ce qui est pire que tout.", { bonheur: -5, P: [0, 0, -1, 2] }]);
  t("blessure", "🩹", "Travailler malgré une blessure", "Une douleur à la cheville depuis deux semaines. La première approche, dans quinze jours.", [0, 3], [0.4, "prudent"],
    ["Tu te reposes à temps et tu reviens plus fort, avec une meilleure hygiène de corps.", { sante: 3, P: [2, 0, 1, -2] }],
    ["Tu danses avec une orthèse. Ça passe, mais la douleur ne part pas.", { sante: -2, P: [1, 0, 1, 2] }],
    ["La cheville cède en plein spectacle. Opération, six mois d'arrêt et un remplaçant plus jeune que toi.", { $: "-s0.15", sante: -10, bonheur: -6, P: [-1, -1, -1, 3], flag: { danse_blessure: 5 } }]);
  t("retour_scene", "🔁", "Revenir sur scène après la blessure", "Six mois de rééducation, une cicatrice, et une peur sourde de recommencer.", [0, 3], [0.55, "courage"],
    ["Ton retour est un triomphe. La salle se lève, tu pleures sans retenue.", { repute: 4, bonheur: 6, P: [3, 3, 5, -1] }],
    ["Tu retrouves ton niveau lentement. Chaque saut est une victoire.", { bonheur: 2, P: [2, 1, 1, 0] }],
    ["Ton corps refuse certains pas. Tu t'orientes vers l'enseignement, par défaut puis par choix.", { bonheur: -2, P: [1, 1, 0, 0] }], { req: "danse_blessure", w: 9 });
  t("solo", "✨", "Obtenir un solo dans le ballet de la saison", "Le chorégraphe te regarde enfin. Un solo de trois minutes, dix jours de répétition.", [1, 3], [0.45, "creatif"],
    ["Ton solo est la surprise de la saison. Les critiques te citent en premier.", { $: "s0.3", repute: 5, P: [4, 2, 6, 2], flag: { danse_solo: 5 } }],
    ["Ton solo est propre, sans éclat. On te le confie encore en doublure.", { P: [2, 1, 1, 1] }],
    ["Le trac te fait perdre le tempo en pleine variation. Tu termines sur les rotules.", { bonheur: -5, P: [0, 0, -2, 3] }]);
  t("tournee_internationale", "🌐", "Partir en tournée avec la compagnie", "Dix pays, des tutus dans les valises et des hôtels qui se ressemblent.", [1, 3], [0.55, "sport"],
    ["La tournée consacre la compagnie. Tu rentres avec des contacts dans huit villes et une reconnaissance mondiale.", { $: "s0.3", bonheur: 4, P: [3, 5, 4, 2] }], null,
    ["Les voyages et les horaires t'épuisent. Tu rentres amaigri, content de dormir enfin dans ton lit.", { sante: -4, P: [1, 1, 0, 4] }]);
  t("chore_creation", "🎶", "Créer ta propre chorégraphie", "Un petit théâtre te donne deux soirées pour présenter ta pièce.", [1, 3], [0.4, "creatif"],
    ["La pièce se joue à guichets fermés. Un programmateur te commande une création pour l'an prochain.", { $: "s0.3", repute: 4, P: [4, 4, 5, 1], flag: { danse_creation: 6 } }],
    ["Le public est partagé. Quelques-uns pleurent, d'autres sortent. Tu apprends.", { P: [2, 1, 1, 0] }],
    ["Aucune presse, une salle à moitié vide. Tu te dis que tu danses mieux que tu chorégraphies.", { $: "-s0.05", bonheur: -3, P: [1, 0, -1, 1] }]);
  t("commande", "📜", "Honorer la commande d'un théâtre national", "La commande est prestigieuse, le délai impossible et le budget à peine suffisant.", [2, 3], [0.5, "ambition"],
    ["La création est saluée comme la meilleure de l'année. Ton nom circule dans toutes les compagnies.", { $: "s0.55", repute: 6, P: [4, 5, 7, 2], promote: true }], null,
    ["La pièce est jugée « honorable ». Les subventions suivent à moitié.", { $: "s0.1", bonheur: -2, P: [1, 1, 0, 2] }], { req: "danse_creation", w: 8 });
  t("anorexie", "🍎", "Résister à la pression du poids", "Le maître de ballet commente ton corps à voix haute devant les autres. Tu sais qu'il ne faut pas l'écouter.", [0, 3], [0.5, "prudent"],
    ["Tu choisis ton propre rythme et un médecin du sport t'accompagne. Ta danse gagne en solidité.", { sante: 4, bonheur: 3, P: [2, 0, 2, -2] }], null,
    ["Tu cèdes un temps et ta santé trinque. Une amie te force à consulter, tu lui dois beaucoup.", { sante: -7, bonheur: -5, P: [-1, 0, 0, 3] }]);
  t("enseigner", "🏫", "Donner un stage aux jeunes danseurs", "Une semaine d'été avec cinquante adolescents, des parquets cirés et des gamelles dans les couloirs.", [1, 3], [0.6, "bonte"],
    ["Les jeunes t'adorent. L'un d'eux te remercie dix ans plus tard dans une interview.", { $: "s0.1", bonheur: 4, repute: 3, P: [2, 3, 3, -1] }], null,
    ["La semaine tourne à la colonie de vacances. Tu rentres avec une extinction de voix et quelques cheveux blancs.", { bonheur: -1, P: [0, 1, 0, 2] }]);
  t("etoile", "🌟", "Briguer le titre de danseur étoile", "Le directeur ne nomme qu'un étoile tous les dix ans. Ta candidature est sur la table.", [2, 3], [0.3, "sport"],
    ["La nomination tombe un soir de gala sur scène, devant ta famille. Tu es étoile, et plus rien ne sera pareil.", { $: "s0.5", repute: 8, bonheur: 8, P: [4, 4, 8, 1], promote: true, pub: "📣 $nom est nommé danseur étoile." }],
    ["Pas cette saison. Le directeur te promet que ton heure viendra.", { P: [2, 1, 1, 2] }],
    ["Un rival est nommé à ta place. Tu danses encore sept ans, avec une pointe d'amertume.", { bonheur: -6, P: [0, 0, -2, 3] }], { w: 4 });
}

// ---------- Chanson et musique ----------
{
  const t = M("chanteur");
  t("mariage_repertoire", "💍", "Chanter un mariage avec un répertoire imposé", "La mariée veut du Céline, le marié du Johnny, et la grand-mère de la musette. Tu as trois heures.", [0, 2], [0.55, "sociable"],
    ["Tu enchaînes les trois styles sans fausse note. La grand-mère danse sur la table et ton cachet est doublé en pourboires.", { $: "s0.1", bonheur: 3, P: [2, 3, 2, 0], flag: { chant_bouche: 4 } }],
    ["Tu t'en sors avec honneur, un couplet oublié, et le marié qui fredonne les paroles d'une autre chanson.", { $: "s0.04", P: [1, 1, 0, 0] }],
    ["Le micro lâche en plein slow. La mariée pleure, pas de joie. Le traiteur te regarde de travers jusqu'au dessert.", { bonheur: -3, P: [0, -1, -2, 1] }]);
  t("bouche_a_oreille", "📞", "Profiter du bouche à oreille des mariages", "Trois invités t'ont appelé pour leur propre fête. La saison des noces s'annonce chargée.", [0, 2], [0.6, "ambition"],
    ["Ton agenda se remplit d'avril à septembre. Tu embauches un pianiste et doubles ton chiffre.", { $: "s0.3", P: [2, 4, 2, 1] }], null,
    ["Tu acceptes trop de dates, tu t'enroues en août et tu annules deux soirées. Les mariés ne pardonnent pas.", { $: "-s0.05", sante: -3, P: [0, -1, -2, 3] }], { req: "chant_bouche", w: 8 });
  t("composer_titre", "🎼", "Écrire ta première chanson originale", "Un refrain trouvé dans le métro, des paroles griffonnées sur un ticket. Il faut maintenant en faire quelque chose.", [0, 3], [0.45, "creatif"],
    ["Tu enregistres une maquette qui plaît dès la première écoute. Une radio locale la passe dans son émission du samedi.", { repute: 2, P: [4, 3, 3, 0], flag: { chant_titre: 5 } }],
    ["La chanson est correcte, un peu sage. Tu la ranges pour la reprendre plus tard.", { P: [2, 0, 0, 0] }],
    ["Tu te rends compte que ton refrain ressemble beaucoup à un tube des années quatre-vingt. Tu jettes tout.", { bonheur: -3, P: [0, 0, -1, 0] }]);
  t("radio", "📻", "Passer en radio nationale", "Une programmatrice cherche un artiste pour une session en direct. Quatre minutes pour convaincre.", [1, 3], [0.4, "charme"],
    ["La session fait réagir les auditeurs et ta chanson monte dans le classement de la semaine.", { $: "s0.2", repute: 4, P: [3, 4, 5, 1], flag: { chant_radio: 5 } }],
    ["Tu chantes bien mais l'animateur coupe la fin. La session passera inaperçue.", { P: [1, 1, 1, 0] }],
    ["Un larsen au refrain et un trou de mémoire. La programmatrice remercie très poliment.", { repute: -2, bonheur: -3, P: [0, 0, -2, 2] }], { req: "chant_titre", w: 8 });
  t("label", "✒️", "Négocier ton premier contrat de disque", "Le label propose une avance et un contrat de cinq albums. Tu lis les petites lignes sans tout comprendre.", [1, 4], [0.5, "prudent"],
    ["Tu fais relire le contrat par un avocat et renégocies la durée et les droits. Le label te respecte.", { $: "s0.3", P: [3, 4, 3, 0], flag: { chant_label: 6 } }],
    ["Tu signes tel quel pour l'avance. La suite sera moins drôle.", { $: "s0.4", P: [2, 3, 1, 1], flag: { chant_label: 6, chant_piege: 6 } }],
    ["Une clause t'engage pour sept albums sans droit de regard. Ton avocat grimace en la lisant.", { $: "s0.3", bonheur: -3, P: [0, 0, -1, 2], flag: { chant_label: 6, chant_piege: 6 } }]);
  t("label_bras_de_fer", "🥊", "Sortir d'un contrat qui t'étouffe", "Le label impose les chansons, la pochette et le calendrier. Tes avocats parlent de résiliation.", [1, 4], [0.45, "courage"],
    ["Tu obtiens ta liberté et gardes tes chansons. La presse raconte ta bataille et le public suit.", { $: "-s0.15", repute: 4, bonheur: 4, P: [2, 2, 5, 1] }], null,
    ["Tu perds le procès, pas ta voix. Tu chantes en indépendant pour de longues années, sans ton répertoire.", { $: "-s0.3", bonheur: -5, P: [0, -1, -2, 3] }], { req: "chant_piege", w: 9 });
  t("festival_scene", "🎪", "Monter sur la grande scène d'un festival", "Cinquante mille personnes, quarante minutes, une setlist trop courte pour tout contenir.", [2, 4], [0.5, "charme"],
    ["Le public chante tes refrains avec toi. Une captation du concert devient virale en une nuit.", { $: "s0.6", repute: 5, bonheur: 5, P: [3, 4, 6, 2] }],
    ["Concert solide, un peu mou au milieu. Les photographes n'en retiennent qu'un cliché.", { $: "s0.2", P: [1, 2, 1, 1] }],
    ["Un orage coupe l'électricité en plein premier morceau. Vingt minutes de show, un cachet réduit.", { $: "s0.05", bonheur: -3, P: [0, 0, -1, 3] }]);
  t("duo_rival", "🎤", "Chanter en duo avec un rival", "Un artiste que tout le monde donne ennemi te propose un duo. Le public adorerait.", [2, 4], [0.5, "sociable"],
    ["Le duo devient le single de l'été. Vous vous découvrez des points communs et plus aucune rancune.", { $: "s0.45", repute: 4, P: [2, 5, 5, 1], flag: { chant_duo: 5 } }],
    ["Le titre marche honorablement. Vous ne vous parlerez plus jamais.", { $: "s0.15", P: [1, 1, 1, 1] }],
    ["Le rival vole la vedette sur scène à la télé. La vidéo tourne et les journaux t'appellent le second.", { repute: -4, bonheur: -4, P: [0, -1, -3, 3] }]);
  t("voix_perdue", "🤫", "Perdre ta voix avant la tournée", "Un nodule sur la corde vocale et un chirurgien qui prononce le mot silence sans rire.", [1, 4], [0.5, "prudent"],
    ["Tu observes six semaines de silence complet. Ta voix revient plus claire et tu apprends à la ménager.", { sante: 4, P: [2, 0, 1, -2] }],
    ["Tu chantes à demi-voix pendant la tournée. Les fans comprennent, la critique moins.", { sante: -3, P: [0, 0, -1, 3] }],
    ["Tu forces malgré les conseils. La voix se brise en plein concert et la tournée est annulée.", { $: "-s0.3", sante: -8, bonheur: -8, P: [-2, -1, -3, 4], flag: { chant_voix: 5 } }]);
  t("revenir_chanter", "🌅", "Remonter sur scène après l'arrêt", "Deux ans de silence, une nouvelle voix, plus grave, et des inquiétudes dans le public.", [1, 4], [0.5, "courage"],
    ["Le retour est bouleversant. Le public se lève avant le dernier refrain. Ton nouvel album sort en automne.", { $: "s0.4", repute: 5, bonheur: 7, P: [3, 3, 6, -1] }], null,
    ["La voix ne revient pas à l'identique. Tu continues, plus modeste, en jouant d'un autre registre.", { bonheur: -2, P: [1, 1, 0, 1] }], { req: "chant_voix", w: 9 });
  t("hymne", "🏆", "Chanter l'hymne d'un événement national", "La finale de la coupe, quatre-vingt mille spectateurs et quarante secondes de silence avant ta première note.", [2, 4], [0.5, "courage"],
    ["Ta voix traverse le stade sans micro, les gens pleurent. Les journaux parlent d'un moment de grâce.", { $: "s0.3", repute: 6, bonheur: 5, P: [2, 3, 7, 2], pub: "📣 $nom chante l'hymne devant le stade entier." }],
    ["Une note un peu courte, rien de grave. Le stade applaudit gentiment.", { $: "s0.1", P: [1, 1, 1, 2] }],
    ["Tu dérailles sur la dernière phrase. Ton nom devient un mot de passe pour se moquer.", { repute: -5, bonheur: -6, P: [0, 0, -4, 3] }]);
}

// ---------- Platines et musique électronique ----------
{
  const t = M("dj");
  t("premiere_soiree", "🎛️", "Mixer ta première soirée de club", "Les platines sont à toi pendant deux heures. Il faut tenir la piste sans la perdre.", [0, 2], [0.5, "creatif"],
    ["La piste ne se vide pas une seconde. Le patron te rappelle pour le samedi suivant.", { $: "s0.12", P: [3, 3, 2, 0], flag: { dj_resident: 4 } }],
    ["Une partie de la piste décroche au milieu. Tu rattrapes avec un classique.", { $: "s0.04", P: [1, 1, 0, 0] }],
    ["Tu enchaînes deux titres dans la mauvaise tonalité et le patron serre la mâchoire. Fin de la soirée.", { bonheur: -3, P: [0, 0, -2, 1] }]);
  t("residence_club", "🌃", "Prendre une résidence du samedi soir", "Tous les samedis pendant un an. Le club te donne carte blanche et un salaire modeste.", [0, 2], [0.55, "sociable"],
    ["Ton samedi devient un rendez-vous. Des clients viennent pour toi plus que pour le club.", { $: "s0.3", repute: 3, P: [3, 4, 4, 1], flag: { dj_public: 5 } }],
    ["La résidence tient mais le public s'use. Tu cherches des idées pour rafraîchir.", { $: "s0.1", P: [1, 1, 0, 1] }],
    ["Une rivalité avec un autre DJ du club tourne mal. On te retire le samedi sans prévenir.", { bonheur: -4, P: [-1, -1, -2, 2] }], { req: "dj_resident", w: 8 });
  t("morceau_original", "💿", "Produire un morceau original", "Une nuit de studio, un synthé emprunté, une basse qui se cherche encore.", [1, 3], [0.45, "creatif"],
    ["Le morceau fait danser la piste dès les premières mesures. Un label de maxis veut l'éditer.", { $: "s0.2", repute: 3, P: [4, 3, 4, 0], flag: { dj_track: 5 } }],
    ["Le morceau est bon sans être exceptionnel. Il reste dans ta pochette comme joker.", { P: [2, 1, 0, 0] }],
    ["Un plagiat involontaire t'est signalé par un producteur. Tu retires le titre de partout.", { repute: -2, bonheur: -3, P: [0, 0, -2, 1] }]);
  t("festival_dj", "🎆", "Passer au lever de soleil d'un festival", "Le créneau de six heures du matin est ingrat, mais c'est celui des fans fidèles.", [1, 3], [0.5, "charme"],
    ["Quatre mille personnes dansent face au soleil sur ton dernier morceau. On en parle pendant des mois.", { $: "s0.35", repute: 4, bonheur: 4, P: [3, 4, 5, 1] }],
    ["Une foule fatiguée et tendre. Tu fais ton travail, sans éclat.", { $: "s0.1", P: [1, 1, 1, 1] }],
    ["La clé USB est corrompue et tu mixes avec un téléphone prêté. Le public s'en souviendra.", { bonheur: -4, P: [0, 0, -2, 3] }]);
  t("remix_star", "🔁", "Remixer un tube planétaire", "La maison de disques t'offre un remix officiel. Une chance rare, un délai de trois jours.", [1, 3], [0.45, "creatif"],
    ["Ton remix dépasse l'original dans les clubs. Le chanteur te remercie lui-même sur les réseaux.", { $: "s0.35", repute: 5, P: [3, 5, 6, 1] }], null,
    ["Le remix est jugé trop bavard. La maison de disques retient une autre version.", { bonheur: -2, P: [1, 0, 0, 1] }], { req: "dj_track", w: 8 });
  t("afters", "🌅", "Accepter les afters qui durent trois jours", "Le patron de l'after te promet un cachet royal pour un set marathon dans une cave.", [0, 3], [0.5, "prudent"],
    ["Tu tiens bon avec des pauses et de l'eau. La cave ne te recevra plus que pour les belles occasions.", { $: "s0.25", sante: -2, P: [2, 2, 1, 2] }],
    ["Tu finis exténué, et le cachet couvre à peine tes lunettes de soleil.", { $: "s0.1", sante: -4, bonheur: -1, P: [1, 0, 0, 3] }],
    ["Tu t'effondres derrière les platines. Les secours s'en mêlent et la vidéo circule.", { sante: -8, repute: -3, bonheur: -5, P: [-1, 0, -3, 4] }]);
  t("drogue_backstage", "💊", "Refuser ce qu'on te tend en coulisses", "Un manager de la scène t'offre de quoi tenir la nuit. Tu connais des collègues qui ne se sont pas relevés.", [1, 3], [0.55, "courage"],
    ["Tu refuses sans jugement et on te respecte plus pour ça. Tu tiens la distance.", { sante: 3, honnete: 3, P: [1, 2, 2, -2] }],
    ["Tu goûtes une fois, puis tu fais le tri. L'expérience te coûte une nuit blanche.", { sante: -3, P: [0, 0, 0, 3] }],
    ["Tu enchaînes les mauvaises nuits. Une amie finit par te sortir de là, et tu lui dois beaucoup.", { sante: -8, bonheur: -6, P: [-2, -1, -3, 4], flag: { dj_exces: 6 } }]);
  t("cure", "🛌", "Faire une pause pour te remettre", "Ton médecin et ta mère parlent pour la première fois d'une seule voix. Tu t'arrêtes six mois.", [1, 3], [0.6, "prudent"],
    ["Tu reviens reposé, plus net, avec un son neuf. Les organisateurs te redonnent les meilleurs créneaux.", { sante: 6, bonheur: 5, P: [3, 1, 3, -4] }], null,
    ["Les organisateurs t'ont oublié pendant ton absence. Tu repars de plus bas.", { $: "-s0.1", bonheur: -2, P: [0, -2, -2, -2] }], { req: "dj_exces", w: 9 });
  t("label_perso", "🏷️", "Lancer ton propre label", "Trois amis producteurs, un petit local et une idée de sortie hebdomadaire.", [2, 3], [0.45, "ambition"],
    ["Le label sort une pépite par mois. Une chaîne de clubs t'achète tout le catalogue.", { $: "s0.5", repute: 4, P: [3, 5, 5, 1], flag: { dj_label: 6 } }],
    ["Le label tient, sans fortune. Tu paies les pressages avec tes cachets de week-end.", { $: "-s0.02", bonheur: 2, P: [2, 3, 1, 1] }],
    ["Un artiste signé claque la porte avec le catalogue. Le label coule en un an.", { $: "-s0.3", bonheur: -5, P: [-1, -1, -2, 3] }]);
  t("tete_affiche", "👑", "Accepter la tête d'affiche de la tournée mondiale", "Quarante dates, trente pays, une équipe de vingt personnes, et ton nom en rouge sur l'affiche.", [2, 3], [0.5, "ambition"],
    ["La tournée est un raz de marée. Tu rentres avec une fortune et un public mondial.", { $: "s0.9", repute: 6, bonheur: 4, P: [3, 5, 8, 3], promote: true }],
    ["La tournée fait salle comble partout, sauf deux villes. Tu rentres fatigué, plus riche.", { $: "s0.4", sante: -3, P: [2, 3, 3, 3] }],
    ["Une fausse note dans les contrats te coûte quatre dates et un procès avec un promoteur.", { $: "-s0.25", bonheur: -5, P: [0, -1, -3, 4] }]);
}

// ---------- Cinéma et télévision ----------
{
  const t = M("cinema");
  t("casting_sauvage", "🎬", "Passer un casting sauvage", "Deux cents inconnus dans un couloir, une scène à jouer en trente secondes devant une directrice de casting.", [0, 3], [0.35, "charme"],
    ["La directrice te retient pour la deuxième fois. Tu apprends que le rôle est presque à toi.", { P: [3, 3, 2, 0], flag: { cine_casting: 4 } }],
    ["Pas retenu, mais elle garde ta photo pour un autre projet.", { P: [2, 2, 0, 0] }],
    ["Tu oublies ton texte et tu t'excuses trois fois. La directrice note ton nom, mais pas en bien.", { bonheur: -4, P: [0, 0, -1, 1] }]);
  t("figuration_scene", "🎞️", "Figurer dans une scène de bataille", "Douze heures sur un plateau glacial, un casque trop grand et une réplique que tu espères obtenir.", [0, 1], [0.5, "courage"],
    ["Le réalisateur te remarque et te demande de dire une phrase face caméra. Ton nom apparaîtra au générique.", { $: "s0.1", repute: 2, P: [3, 3, 2, 0], flag: { cine_phrase: 5 } }],
    ["Douze heures de froid pour dix secondes à l'image, dans le fond, de dos.", { $: "s0.03", P: [1, 1, 0, 0] }],
    ["Tu tombes de cheval sur une prise. Entorse, indemnisation modeste et blagues de plateau.", { sante: -3, P: [0, 1, 0, 1] }]);
  t("replique", "💬", "Tourner ta première réplique", "Une seule phrase, vingt prises, un réalisateur perfectionniste. Il y a pire pour débuter.", [0, 2], [0.5, "charme"],
    ["La phrase est prise en deux fois, le réalisateur sourit. La monteuse la garde même quand elle pourrait la couper.", { $: "s0.1", repute: 2, P: [3, 3, 3, 0] }], null,
    ["Vingt prises plus tard, tu es épuisé. La phrase est coupée au montage.", { bonheur: -3, P: [1, 0, -1, 1] }], { req: "cine_phrase", w: 9 });
  t("second_role", "🎭", "Décrocher un second rôle marquant", "Le héros a un ami d'enfance qui meurt à la fin du premier acte. Le rôle est court, intense, et tout le monde le veut.", [1, 3], [0.4, "charme"],
    ["Ta mort fait pleurer toute la salle. La presse parle de ta performance en premier.", { $: "s0.3", repute: 5, P: [4, 4, 6, 1], flag: { cine_marque: 6 } }],
    ["Tu joues bien et on ne retient que l'acteur principal. Tu en tires un ou deux contacts.", { $: "s0.12", P: [2, 2, 1, 1] }],
    ["Le réalisateur coupe la moitié de ta scène au montage. Tu découvres le film en salle, à moitié effacé.", { bonheur: -4, P: [0, 0, -2, 1] }]);
  t("tournage_difficile", "🌧️", "Survivre à un tournage difficile", "Un réalisateur tyrannique, des journées de seize heures, un budget qui fond.", [1, 4], [0.5, "prudent"],
    ["Tu tiens la distance en jouant la carte de la sérénité. L'équipe te cite en exemple.", { $: "s0.2", bonheur: -1, P: [3, 4, 4, 2] }],
    ["Tu finis le tournage vidé, mais le film est sauvé. Tu dors trois jours.", { $: "s0.15", sante: -4, P: [2, 2, 1, 3] }],
    ["Tu craques sur le plateau devant tout le monde. Le réalisateur ne te rappellera pas.", { repute: -4, bonheur: -6, P: [0, -2, -3, 4], flag: { cine_craquage: 6 } }]);
  t("scandale_plateau", "📸", "Gérer une rumeur sur ton compte", "Une photo prise au mauvais endroit, une légende ambiguë. Les journaux te téléphonent avant l'aube.", [1, 4], [0.5, "prudent"],
    ["Ton attachée de presse désamorce l'affaire en vingt-quatre heures. Personne n'en parlera jamais plus.", { P: [0, 1, 0, -2] }],
    ["Tu démens maladroitement. L'histoire dure trois semaines et passe.", { repute: -2, P: [0, 0, -2, 2] }],
    ["Ta réaction est jugée arrogante. Deux producteurs te retirent leur confiance.", { $: "-s0.1", repute: -5, bonheur: -5, P: [-1, -2, -4, 4] }]);
  t("fiche_cesar", "🏆", "Concourir à une grande cérémonie", "Ton nom est cité dans les nominations. Tu dois choisir une robe, un discours et un état d'esprit.", [2, 4], [0.45, "charme"],
    ["Tu remportes la statuette. Ton discours bref et sincère devient la citation de la soirée.", { $: "s0.5", repute: 8, bonheur: 8, P: [4, 5, 9, 1], promote: true, pub: "📣 $nom reçoit la plus belle récompense du cinéma." }],
    ["Tu perds avec élégance et ton sourire passe très bien à l'écran. On te remarquera encore.", { repute: 2, P: [1, 3, 3, 0] }],
    ["Tu glisses dans les escaliers en montant sur scène. La vidéo fait le tour des réseaux.", { repute: -3, bonheur: -4, P: [0, 0, -2, 2] }], { req: "cine_marque", w: 7 });
  t("blockbuster", "💥", "Accepter un blockbuster américain", "Cinq mois à Los Angeles, une franchise, un contrat de sept films et très peu de liberté.", [2, 4], [0.5, "ambition"],
    ["Le film cartonne et tu deviens connu sur trois continents. Ta fortune change d'échelle.", { $: "s0.9", repute: 4, bonheur: 2, P: [2, 5, 6, 3], flag: { cine_franchise: 8 } }],
    ["Le film fait ses chiffres sans faire de bruit. Tu gagnes bien ta vie sans te sentir comédien.", { $: "s0.4", P: [1, 2, 2, 2] }],
    ["Le film fait un four et ton personnage est critiqué partout. Le contrat te cloue dans ce rôle.", { $: "s0.2", repute: -4, bonheur: -5, P: [-1, 0, -4, 3], flag: { cine_franchise: 8 } }]);
  t("film_perso", "🎥", "Produire un film personnel", "Un petit scénario écrit pour toi, un budget de trois millions, des amis à la caméra.", [2, 4], [0.4, "creatif"],
    ["Le film séduit le festival de Cannes et rapporte le double du budget. Tu es reconnu aussi comme auteur.", { $: "s0.7", repute: 6, bonheur: 5, P: [4, 4, 7, 2] }],
    ["Le film sort sans éclat. Quelques critiques l'aiment, le public l'ignore.", { $: "-s0.1", P: [2, 2, 1, 1] }],
    ["Le film est un désastre commercial et te coûte une partie de ta fortune.", { $: "-s0.5", bonheur: -6, P: [0, -1, -3, 4] }], { req: "cine_marque", w: 6 });
  t("retraite_scene", "🌇", "Choisir tes derniers rôles", "Les offres se raréfient, les rôles de grand-père arrivent. Tu peux accepter, ou créer ton propre chemin.", [2, 4], [0.5, "prudent"],
    ["Tu choisis cinq rôles de vieux sage qui valent des prix. Ta légende s'épaissit.", { $: "s0.3", repute: 4, bonheur: 5, P: [3, 3, 5, -1] }], null,
    ["Tu acceptes tout et finis dans des téléfilms sans âme. La notoriété s'érode.", { $: "s0.15", repute: -2, bonheur: -3, P: [0, 0, -2, 1] }]);
}

// ---------- Humour ----------
{
  const t = M("humour");
  t("scene_ouverte", "🎤", "Monter sur une scène ouverte", "Cinq minutes de texte dans un sous-sol de bar, devant quinze inconnus et un barman qui essuie ses verres.", [0, 1], [0.45, "charme"],
    ["La salle rit à la deuxième blague et ne s'arrête plus. Le patron te propose de revenir chaque semaine.", { $: "s0.1", P: [3, 3, 2, 0], flag: { hum_bar: 4 } }],
    ["Deux rires polis, un silence, un rire. Tu sors avec de quoi corriger tes cinq minutes.", { P: [2, 1, 0, 1] }],
    ["Le silence dure trois blagues. Tu quittes la scène en sueur et le barman ne lève même pas les yeux.", { bonheur: -4, P: [0, 0, -1, 2] }]);
  t("texte_perso", "✏️", "Réécrire ton spectacle de zéro", "Tes meilleures blagues sont devenues des habitudes. Il est temps d'écrire un nouveau texte.", [0, 3], [0.45, "creatif"],
    ["Le nouveau texte est plus personnel et plus drôle. Les salles te le disent à chaque soir.", { $: "s0.15", repute: 3, P: [4, 2, 3, 0] }],
    ["Le texte est inégal, mais cinq blagues deviennent des classiques. Tu raccommodes le reste.", { P: [2, 1, 1, 1] }],
    ["Le texte tombe à plat devant un public tendu. Tu reviens à ton ancien spectacle, humilié.", { bonheur: -4, P: [0, 0, -1, 2] }]);
  t("premiere_partie", "🎟️", "Faire la première partie d'une star", "Vingt minutes devant un public qui n'est pas venu pour toi et qui regarde sa montre.", [1, 3], [0.4, "courage"],
    ["Tu retournes la salle. La star te serre la main à la sortie et te cite sur les réseaux.", { $: "s0.2", repute: 4, P: [3, 5, 5, 1], flag: { hum_star: 5 } }],
    ["Les gens attendent poliment la suite. Tu t'en vas sans haine.", { P: [1, 1, 0, 1] }],
    ["Un spectateur te hue et la salle s'y met. Tu termines à moitié sur scène, à moitié sur ton orgueil.", { bonheur: -5, P: [0, 0, -2, 3] }]);
  t("blague_limite", "⚠️", "Assumer une blague qui choque", "Une vanne sur un sujet sensible fait scandale. Les réseaux sociaux s'enflamment avant le petit déjeuner.", [1, 3], [0.5, "courage"],
    ["Tu t'expliques avec humour et honnêteté. La polémique retombe et ton public se solidifie.", { repute: 2, honnete: 2, P: [2, 1, 3, 2], flag: { hum_polemique: 5 } }],
    ["Tu retires la blague et présentes des excuses mesurées. L'affaire s'éteint lentement.", { repute: -1, P: [1, 0, 0, 2] }],
    ["Tu t'enfonces avec une réponse sarcastique. Deux théâtres annulent tes dates.", { $: "-s0.15", repute: -6, bonheur: -5, P: [-1, -2, -5, 4], flag: { hum_polemique: 5 } }]);
  t("heckler", "🍺", "Répondre à un spectateur éméché", "Un homme au premier rang te coupe la parole à chaque phrase. La salle attend de voir.", [0, 3], [0.5, "charme"],
    ["Ta répartie le cloue sur place. La salle applaudit et sa propre blague se retourne contre lui.", { repute: 2, P: [3, 2, 3, 0] }],
    ["Tu ignores et tu continues. Le spectateur se calme au bout d'un quart d'heure.", { P: [1, 0, 0, 1] }],
    ["Tu perds ton sang-froid et réponds par une insulte. La vidéo circule dans la soirée.", { repute: -3, honnete: -2, P: [0, 0, -3, 3] }]);
  t("spectacle_tournee", "🚐", "Partir en tournée avec ton premier spectacle", "Quarante villes, un monte-charge trop petit, des salles de deux cents places.", [1, 3], [0.55, "sociable"],
    ["Les salles se remplissent au bouche à oreille. Tu finis la tournée avec un agenda plein pour un an.", { $: "s0.4", repute: 4, P: [3, 4, 5, 1], flag: { hum_tournee: 6 } }],
    ["La tournée est honorable. Tu gagnes ta vie sans te faire de nom.", { $: "s0.15", P: [2, 2, 1, 1] }],
    ["Quatre dates sont annulées faute de réservations. Tu rentres fauché et vexé.", { $: "-s0.1", bonheur: -5, P: [0, 0, -2, 3] }]);
  t("tele_plateau", "📺", "Passer dans une émission humoristique", "Cinq minutes en direct, un animateur qui sourit trop et un public de plateau chauffé à blanc.", [1, 3], [0.45, "charme"],
    ["Ton sketch devient le moment drôle de la semaine. Tu reçois trois propositions de chaînes.", { $: "s0.25", repute: 5, P: [3, 4, 6, 1] }],
    ["Le passage se déroule sans heurt. L'animateur te félicite machinalement.", { $: "s0.05", P: [1, 1, 1, 0] }],
    ["Le rire du public est enregistré mais ton sketch tombe à plat. Tu sens la salle respirer à l'envers.", { bonheur: -4, P: [0, 0, -2, 2] }], { req: "hum_star", w: 7 });
  t("sketch_ami", "🤝", "Écrire un sketch avec un ami", "Un vieux copain de l'école, une boîte à idées et dix heures dans une cuisine.", [0, 3], [0.55, "sociable"],
    ["Le sketch est vif et surprenant. Vous le jouez ensemble pendant des années.", { bonheur: 5, P: [3, 4, 3, 0], flag: { hum_duo: 6 } }],
    ["Le sketch est sympathique. Vous vous disputez sur la chute, puis sur le partage des cachets.", { $: "s0.05", P: [1, 2, 0, 1] }],
    ["Vous vous brouillez à la première scène et votre amitié n'y survit pas.", { bonheur: -5, P: [-1, -2, -1, 2] }]);
  t("dernier_spectacle", "🌠", "Remplir une salle de dix mille places", "Tes trois dates à l'arena sont déjà vendues. Il ne reste qu'à faire rire tout le monde en même temps.", [3, 3], [0.5, "charme"],
    ["L'arena explose de rire pendant deux heures. Ton nom est écrit en grand sur la façade.", { $: "s0.7", repute: 6, bonheur: 6, P: [3, 4, 8, 2], promote: true }],
    ["Le spectacle est maîtrisé, sans surprise. Les critiques le trouvent confortable.", { $: "s0.35", P: [1, 2, 2, 2] }],
    ["Une salle trop grande pour ton humour intimiste. Le public décroche au milieu.", { $: "s0.1", bonheur: -4, P: [0, 0, -2, 3] }]);
  t("serieux", "🎭", "Tenter un rôle dramatique", "Un réalisateur te propose un rôle sans aucune blague. Le défi est de taille, et le risque aussi.", [2, 3], [0.4, "creatif"],
    ["Tu bouleverses la critique qui te découvre sous un autre jour. Les offres changent de couleur.", { $: "s0.4", repute: 5, P: [4, 3, 6, 1] }],
    ["Tu joues correctement. Le public te préfère drôle.", { $: "s0.1", P: [2, 1, 1, 0] }],
    ["Le public rit à des scènes qui ne sont pas drôles. Le film est un échec et la blague te colle.", { bonheur: -4, P: [0, 0, -3, 2] }]);
}

// ---------- Mode et mannequinat ----------
{
  const t = M("mannequin");
  t("book_photo", "📷", "Constituer ton premier book", "Une photographe débutante propose un échange de séances. Il te faut des images qui te ressemblent.", [0, 1], [0.5, "charme"],
    ["Le book est sobre et frappant. Une agence te rappelle dès la première semaine.", { P: [3, 3, 2, 0], flag: { mod_book: 4 } }],
    ["Le book est correct mais interchangeable. Tu continues à frapper aux portes.", { P: [1, 1, 0, 0] }],
    ["Les photos sont retouchées à l'excès et tu ne te reconnais pas. Les agences te trouvent « trop lisse ».", { bonheur: -3, P: [0, 0, -1, 1] }]);
  t("casting_defile", "🚶", "Passer un casting de défilé", "Cent filles et garçons dans un couloir, un styliste qui compte les secondes et les épaules.", [0, 2], [0.4, "charme"],
    ["Tu es pris pour le défilé de la saison. Le styliste te demande de conserver ton allure.", { $: "s0.2", P: [3, 4, 3, 1], flag: { mod_defile: 4 } }],
    ["On te dit non en trois secondes. Le suivant, s'il te plaît.", { bonheur: -2, P: [1, 1, 0, 1] }],
    ["On te trouve trop grand, trop petit, trop tout. Tu rentres sous la pluie.", { bonheur: -4, P: [0, 0, -1, 2] }], { req: "mod_book", w: 8 });
  t("defile_backstage", "👗", "Tenir le choc d'un défilé", "Cinq changements de tenue en deux minutes, des talons trop hauts et un styliste qui crie en coulisses.", [1, 3], [0.55, "prudent"],
    ["Tu enchaînes sans faute. La presse mode écrit quelques lignes élogieuses sur ton allure.", { $: "s0.25", repute: 3, P: [3, 4, 4, 1] }],
    ["Un bouton saute, une manche glisse, personne n'a rien vu. Tu respires enfin.", { $: "s0.08", P: [1, 2, 1, 2] }],
    ["Tu trébuches sur le podium. Le styliste est blême, les photographes cadrent juste à temps.", { repute: -3, bonheur: -4, P: [0, 0, -2, 3] }], { req: "mod_defile", w: 8 });
  t("regime_agence", "⚖️", "Refuser un régime imposé par l'agence", "L'agence veut cinq kilos de moins avant la fashion week. Ton médecin n'est pas d'accord.", [0, 3], [0.55, "courage"],
    ["Tu tiens bon, un médecin t'appuie, et l'agence recule. Tu gagnes le respect de l'équipe.", { sante: 3, honnete: 2, P: [2, 2, 2, -1] }],
    ["Tu cèdes à moitié, avec un suivi médical. Tu perds un contrat, pas ta santé.", { sante: -1, $: "-s0.05", P: [0, 0, 0, 2] }],
    ["Tu cèdes entièrement. Épuisée, tu finis à l'hôpital après le défilé.", { sante: -9, bonheur: -6, P: [-1, 0, -2, 4], flag: { mod_sante: 6 } }]);
  t("campagne_pub", "📢", "Signer une campagne publicitaire", "Une marque de parfum veut ton visage pour les panneaux du métro et du monde.", [1, 3], [0.45, "charme"],
    ["La campagne est un succès. Ton visage est partout et ta fortune suit.", { $: "s0.7", repute: 4, P: [2, 4, 6, 1], flag: { mod_egerie: 6 } }],
    ["La campagne est correcte, sans être un événement. Le cachet te suffit.", { $: "s0.3", P: [1, 2, 2, 1] }],
    ["Une retouche numérique te rend méconnaissable. Les réseaux se moquent de l'affiche.", { $: "s0.1", repute: -3, bonheur: -4, P: [0, 0, -3, 3] }]);
  t("harcelement", "🚫", "Dénoncer un photographe insistant", "Une séance a dérapé. Tu sais qu'il l'a déjà fait à d'autres, et que sa réputation te dépasse.", [0, 3], [0.5, "courage"],
    ["Tu portes plainte. D'autres modèles te rejoignent et la profession se saisit de l'affaire.", { $: "-s0.1", honnete: 4, repute: 3, P: [1, 3, 3, 3], pub: "📣 $nom ose dénoncer un photographe de renom." }],
    ["Tu en parles à ton agent, qui te conseille la prudence. Tu te tais, avec un goût amer.", { bonheur: -5, honnete: -2, P: [0, 0, 0, 3] }],
    ["Ta plainte est classée sans suite. Le photographe te fait blacklister par ses amis.", { $: "-s0.15", bonheur: -6, P: [-1, -2, -2, 4] }]);
  t("couverture", "📖", "Décrocher la couverture d'un grand magazine", "Le rédacteur en chef te voit comme le visage de l'année. Tu as une semaine pour te préparer.", [2, 3], [0.4, "charme"],
    ["La couverture est un triomphe. Les demandes affluent de tous les continents.", { $: "s0.6", repute: 6, P: [3, 5, 8, 2], promote: true }],
    ["La couverture est belle mais discrète. Elle te sert surtout de carte de visite.", { $: "s0.2", P: [2, 3, 3, 1] }],
    ["Le magazine publie une photo retouchée sans ton accord. Tu perds ton sang-froid en public.", { repute: -3, bonheur: -5, P: [0, -1, -3, 4] }], { req: "mod_egerie", w: 6 });
  t("tournage_exotique", "🏝️", "Partir en séance sous les tropiques", "Dix jours sur une île, une équipe de quinze personnes et des horaires de lever de soleil.", [1, 3], [0.55, "sociable"],
    ["La séance est un rêve. Tu rentres bronzé, reposé, avec des amis dans le monde entier.", { $: "s0.25", bonheur: 6, P: [2, 5, 3, 0] }], null,
    ["Un typhon retarde tout. L'assurance paie, mais ton planning explose.", { $: "-s0.05", bonheur: -3, P: [0, 0, -1, 3] }]);
  t("derniere_saison", "⏳", "Préparer la suite de ta carrière", "Le métier est cruel avec les années. Tu peux investir dans une agence, une marque, une école, ou tout laisser.", [1, 3], [0.5, "ambition"],
    ["Tu ouvres une agence de jeunes talents avec une associée. Ton expérience devient un atout.", { $: "-s0.1", bonheur: 5, P: [2, 5, 4, 0], flag: { mod_agence: 8 } }],
    ["Tu investis dans une marque de vêtements, qui fait honnêtement ses frais.", { $: "-s0.05", P: [1, 3, 1, 1] }],
    ["Tu mets de côté sans plan précis et tu découvres, trois ans plus tard, un compte presque vide.", { $: "-s0.2", bonheur: -4, P: [0, 0, -1, 3] }]);
  t("retour_defile", "🔙", "Défiler à nouveau après la pause", "Tu étais parti, on te rappelle. Le créateur veut ton visage mûr pour sa collection.", [2, 3], [0.5, "charme"],
    ["Le public adore ta présence. Les magazines parlent d'un retour grandiose.", { $: "s0.4", repute: 4, bonheur: 5, P: [2, 3, 5, 1] }], null,
    ["Le podium est devenu étranger. Tu te sens vieux au milieu des vingt ans.", { bonheur: -3, P: [0, 0, -1, 2] }], { req: "mod_sante", w: 8 });
}

// ---------- Contenu en ligne ----------
{
  const t = M("createur");
  t("premiere_video", "▶️", "Mettre ta première vidéo en ligne", "Un trépied emprunté, un micro cassé et une idée que tu portes depuis un an.", [0, 1], [0.5, "creatif"],
    ["La vidéo atteint dix mille vues en trois jours. Tu reçois ton premier commentaire d'inconnu et tu danses dans le salon.", { $: "s0.05", P: [3, 3, 2, 0], flag: { crea_vue: 4 } }],
    ["Quarante vues, dont ta mère et ta sœur. Tu recommences, un peu moins gêné.", { P: [2, 0, 0, 0] }],
    ["Un commentaire cruel te marque. Tu retires la vidéo, puis tu la remets, puis tu la retires.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("algorithme", "🔮", "Comprendre l'algorithme de la plateforme", "Les miniatures, les titres, les premières secondes. Tu passes des nuits à tester.", [0, 3], [0.5, "prudent"],
    ["Tu trouves le bon format et tes vues doublent chaque mois. Ta niche te reconnaît.", { $: "s0.15", P: [4, 3, 3, 1], flag: { crea_niche: 5 } }],
    ["Tu progresses lentement avec des miniatures plus fines. Aucune catastrophe, aucun miracle.", { $: "s0.03", P: [2, 1, 0, 1] }],
    ["Tu changes de ligne trois fois en un mois. Ta communauté ne te suit plus et les vues s'effondrent.", { $: "-s0.05", bonheur: -3, P: [0, -1, -2, 2] }]);
  t("sponsoring", "🛍️", "Accepter un sponsoring douteux", "Une marque te propose le double de ton revenu mensuel pour vanter un produit dont tu doutes.", [1, 3], [0.5, "honnete"],
    ["Tu testes le produit avant de te prononcer. Il est correct, tu le dis, et ta communauté apprécie ta franchise.", { $: "s0.25", honnete: 3, repute: 2, P: [2, 3, 3, 0] }],
    ["Tu le recommandes sans conviction. Le cachet tombe, et un abonné s'en doute.", { $: "s0.3", honnete: -2, repute: -1, P: [0, 0, -1, 2], flag: { crea_pub: 5 } }],
    ["Le produit est une arnaque. Des abonnés te le reprochent publiquement, la presse relaie.", { $: "s0.1", repute: -6, honnete: -4, P: [-2, -2, -6, 5], flag: { crea_pub: 5, crea_scandale: 6 } }]);
  t("bad_buzz", "🔥", "Répondre à un bad buzz", "Une vidéo sortie de son contexte tourne en boucle. Ton nom est le premier sujet du jour.", [1, 4], [0.5, "prudent"],
    ["Tu publies une explication posée et sincère. Beaucoup de gens changent d'avis dans la journée.", { repute: 2, honnete: 2, P: [1, 1, 2, 1] }],
    ["Tu te tais pendant quarante-huit heures. La tempête passe, avec quelques désabonnements.", { repute: -1, P: [0, -1, -1, 2] }],
    ["Tu réponds à chaud, en colère. Ta vidéo d'excuses est pire que la première polémique.", { repute: -5, bonheur: -5, P: [-1, -2, -5, 4] }], { req: "crea_scandale", w: 8 });
  t("burnout_crea", "🕯️", "Gérer l'épuisement de la publication quotidienne", "Une vidéo par jour depuis huit cents jours. Tu n'as plus d'idée et plus de sommeil.", [1, 4], [0.5, "prudent"],
    ["Tu annonces une pause, tu t'y tiens. Ta communauté te félicite et t'attend sans rancune.", { sante: 4, bonheur: 5, P: [2, 1, 2, -4] }],
    ["Tu espaces les vidéos et ralentis. Les chiffres baissent, le sommeil revient.", { sante: 2, $: "-s0.05", P: [1, 0, 0, -2] }],
    ["Tu continues à tout prix. Tu craques en direct, un soir, devant quarante mille spectateurs.", { sante: -7, bonheur: -7, P: [-1, 0, -2, 5] }]);
  t("collab", "🤝", "Faire une collaboration avec une grosse chaîne", "Une star de la plateforme t'invite à tourner avec elle. Ton audience double si ça marche.", [1, 3], [0.5, "sociable"],
    ["La collaboration est un succès. Tu gagnes des dizaines de milliers d'abonnés et un réseau.", { $: "s0.2", repute: 3, P: [2, 5, 4, 1], flag: { crea_collab: 5 } }],
    ["La vidéo marche, sans plus. Ses fans te regardent, ne te suivent pas.", { P: [1, 2, 1, 1] }],
    ["Elle te laisse dans un angle et le montage te met mal à l'aise. Tes fans trouvent ça humiliant.", { repute: -3, bonheur: -3, P: [0, 0, -3, 2] }]);
  t("monetisation", "💰", "Négocier ta monétisation", "La plateforme change ses règles et vide les revenus des petites chaînes. Tu peux diversifier ou rester.", [1, 4], [0.5, "ambition"],
    ["Tu lances une boutique et un abonnement payant. Tes revenus deviennent moins fragiles.", { $: "s0.35", P: [2, 3, 3, 1], flag: { crea_boutique: 6 } }],
    ["Tu te contentes de la publicité et ajustes tes dépenses. Tu tiens bon.", { $: "s0.02", P: [1, 0, 0, 1] }],
    ["Tu perds la monétisation sur trois vidéos à cause d'un mot jugé sensible. Un mois d'appel sans réponse.", { $: "-s0.15", bonheur: -4, P: [0, 0, -1, 3] }]);
  t("live", "🔴", "Faire un direct de douze heures", "Un marathon pour une cause, un compteur de dons et un chat qui défile à toute vitesse.", [1, 4], [0.5, "sociable"],
    ["Le direct lève une somme énorme. Ta communauté s'en souvient avec fierté.", { $: "s0.1", bonheur: 5, repute: 4, P: [2, 4, 5, 2] }], null,
    ["Un troll inonde le chat et tu quittes le direct à la sixième heure. La cause obtient moins.", { bonheur: -4, P: [0, 0, -2, 3] }], { req: "crea_collab", w: 8 });
  t("equipe", "👥", "Monter une équipe pour ta chaîne", "Un monteur, une assistante, un cadreur. Ta chaîne devient une petite entreprise.", [2, 4], [0.45, "ambition"],
    ["L'équipe double ta production et tu gardes du temps pour créer. Ton chiffre d'affaires grimpe.", { $: "s0.5", bonheur: 3, P: [3, 5, 4, 1], flag: { crea_equipe: 7 } }],
    ["L'équipe coûte plus qu'elle ne rapporte au début. Tu apprends à manager.", { $: "-s0.05", P: [2, 3, 1, 3] }],
    ["Tu paies tes employés avec des revenus qui chutent. Il faut licencier en pleine saison.", { $: "-s0.2", bonheur: -6, P: [-1, -2, -2, 4] }]);
  t("marque_perso", "👟", "Lancer ta propre marque", "Ta communauté réclame un produit à ton nom. Vêtements, café, jeu de société, tout est envisageable.", [2, 4], [0.45, "ambition"],
    ["Le produit se vend en deux heures et tu sors une deuxième collection. Les ventes durent.", { $: "s0.8", repute: 3, P: [2, 4, 4, 2] }],
    ["Les ventes sont correctes. Le stock traîne un peu dans le garage.", { $: "s0.1", P: [1, 2, 1, 2] }],
    ["Un défaut de fabrication déclenche des retours et des plaintes en ligne. Ton nom est sali.", { $: "-s0.3", repute: -5, bonheur: -5, P: [-1, -1, -5, 4] }], { req: "crea_boutique", w: 8 });
}

// ---------- Photographie ----------
{
  const t = M("photo");
  t("mariage_marathon", "💒", "Couvrir un mariage de douze heures", "De la préparation de la mariée à la dernière danse, tu portes deux boîtiers et trois objectifs.", [0, 1], [0.55, "prudent"],
    ["Tu captes des instants que personne n'a vus, dont le regard du père à l'église. Les mariés pleurent en voyant l'album.", { $: "s0.12", bonheur: 3, P: [3, 3, 3, 0], flag: { photo_album: 4 } }],
    ["Les photos sont bonnes, un peu convenues. Tu tiens le contrat sans éclat.", { $: "s0.05", P: [1, 1, 0, 0] }],
    ["Une carte mémoire corrompue emporte la cérémonie. Tu rembourses et tu dors mal.", { $: "-s0.12", bonheur: -5, P: [0, 0, -3, 2], flag: { photo_carte: 5 } }]);
  t("sauvegarde", "💾", "Doubler tes sauvegardes", "L'incident de la carte t'a marqué. Tu peux t'équiper sérieusement ou continuer comme avant.", [0, 3], [0.6, "prudent"],
    ["Deux boîtiers à double carte et un disque de secours. Tu ne perdras plus jamais une image, et la rumeur circule.", { $: "-s0.03", P: [2, 2, 2, -1] }], null,
    ["Tu ne changes rien et perds à nouveau un lot de photos, cette fois d'un baptême.", { $: "-s0.08", repute: -3, P: [-1, -1, -3, 2] }], { req: "photo_carte", w: 9 });
  t("reportage_terrain", "🪖", "Partir en reportage sur une zone sensible", "Une rédaction t'envoie couvrir une manifestation qui vire au chaos.", [1, 3], [0.45, "courage"],
    ["Ton cliché fait la une du journal le lendemain. Il sera repris dans le monde entier.", { $: "s0.3", repute: 5, P: [4, 4, 6, 4], flag: { photo_cliche: 6 } }],
    ["Tu rentres avec quelques images utiles et un casque cabossé. L'agence te paie le minimum.", { $: "s0.08", P: [2, 2, 1, 3] }],
    ["Un projectile brise ton boîtier et te blesse à l'épaule. Trois semaines à l'hôpital.", { $: "-s0.1", sante: -7, bonheur: -3, P: [-1, 0, 0, 4] }]);
  t("droit_image", "⚖️", "Défendre ton droit d'auteur", "Un grand magazine publie ta photo sans te citer ni te payer. Tu as les preuves.", [1, 3], [0.5, "courage"],
    ["Tu obtiens des dommages et une mention. Le magazine t'appelle même pour une commande.", { $: "s0.4", repute: 3, P: [2, 3, 4, 1] }],
    ["Un arrangement à l'amiable te rapporte un chèque modeste. Tu as défendu ton nom.", { $: "s0.1", P: [1, 1, 1, 1] }],
    ["Le magazine nie, ton avocat coûte cher et tu perds. Tu apprends à mieux filigraner.", { $: "-s0.15", bonheur: -4, P: [0, -1, 0, 3] }], { req: "photo_cliche", w: 8 });
  t("portrait_celebre", "🧑‍🎤", "Réaliser le portrait d'une célébrité", "Quinze minutes seulement avec un artiste difficile, un studio loué et un assistant qui tremble.", [1, 3], [0.45, "charme"],
    ["Elle sourit, se détend, te confie un secret. Ton portrait devient l'image officielle de sa tournée.", { $: "s0.4", repute: 5, P: [4, 5, 6, 1] }],
    ["Le portrait est joli, mais elle ne regarde jamais l'objectif. Tu fais ce que tu peux.", { $: "s0.1", P: [2, 2, 1, 1] }],
    ["Elle jette un œil à l'écran et te fait refaire la séance cinq fois. Tu quittes le studio épuisé.", { bonheur: -3, P: [1, 1, -1, 3] }]);
  t("expo_photo", "🖼️", "Monter ta propre exposition", "Une galerie du quartier t'offre ses murs pour trois semaines. À toi de choisir quarante images.", [1, 3], [0.45, "creatif"],
    ["L'exposition attire un public inattendu. Un collectionneur achète six tirages et ta cote grimpe.", { $: "s0.3", repute: 4, P: [4, 3, 5, 0], flag: { photo_expo: 6 } }],
    ["Vernissage tranquille, ventes modestes, mais de beaux commentaires dans le livre d'or.", { $: "s0.05", P: [2, 2, 2, 0] }],
    ["Une erreur d'impression ruine la moitié des tirages. Tu paies la différence.", { $: "-s0.12", bonheur: -4, P: [0, 0, -1, 2] }]);
  t("photo_mode", "👠", "Shooter un éditorial de mode", "Un grand magazine t'invite pour une série de dix pages. Un styliste exigeant, un décor cher, un mannequin déjà célèbre.", [2, 3], [0.45, "creatif"],
    ["La série fait l'unanimité. Les marques te demandent à la fois ton style et ton agenda.", { $: "s0.5", repute: 5, P: [4, 5, 7, 2] }],
    ["Le résultat est joli et un peu sage. La rédactrice en chef trouve ça « propre ».", { $: "s0.15", P: [2, 3, 2, 1] }],
    ["Tu te disputes avec le styliste sur le plateau. La série est publiée à moitié, sans ton nom.", { repute: -3, bonheur: -5, P: [0, -2, -3, 4] }]);
  t("post_retouche", "🖥️", "Résister à l'excès de retouche", "Une marque t'impose un lissage extrême. Tu sais que c'est un mensonge.", [1, 3], [0.5, "honnete"],
    ["Tu proposes une retouche subtile qui plaît au public. La marque, étonnée, te suit.", { honnete: 3, repute: 2, P: [3, 2, 3, 0] }],
    ["Tu cèdes en soupirant. Le cachet tombe, et un gros morceau de ta fierté aussi.", { $: "s0.2", honnete: -2, P: [0, 0, -1, 1] }],
    ["Tu refuses et la marque te remplace par un confrère. Tu perds un client fidèle.", { $: "-s0.1", honnete: 3, bonheur: -2, P: [1, -1, 1, 2] }]);
  t("vente_archive", "🗃️", "Vendre tes archives à une agence", "Quarante ans de photos, une agence propose un million, mais en cédant tes droits.", [3, 3], [0.5, "prudent"],
    ["Tu négocies une cession partielle et gardes tes tirages d'artiste. L'agence t'ajoute un prix en fin d'année.", { $: "s0.9", repute: 3, P: [2, 3, 3, 0] }],
    ["Tu signes tout, tu encaisses. Tu retrouveras des clichés à ton nom sur des affiches publicitaires.", { $: "s0.6", honnete: -1, P: [0, 0, 0, 1] }],
    ["L'agence fait faillite avant le versement final. Tu perds une partie des droits et la moitié du chèque.", { $: "-s0.2", bonheur: -6, P: [0, 0, -2, 3] }]);
  t("oeuvre_vie", "🏅", "Recevoir un prix pour l'œuvre d'une vie", "Un musée t'offre une rétrospective et un prix prestigieux. Tu dois choisir cent images dans cinquante ans d'archives.", [3, 3], [0.6, "creatif"],
    ["La rétrospective est un événement. Ton nom entre pour de bon dans les livres d'histoire de la photographie.", { $: "s0.3", repute: 7, bonheur: 8, P: [3, 4, 9, -1], pub: "📣 $nom reçoit un prix pour l'œuvre d'une vie." }], null,
    ["Les critiques trouvent la sélection sage, trop lisse. Tu t'en moques, tu as vécu tout ça pour de vrai.", { bonheur: 2, P: [1, 1, 2, 0] }], { req: "photo_expo", w: 8 });
}

// ---------- Arts plastiques ----------
{
  const t = M("peintre");
  t("atelier_toit", "🏚️", "Trouver un atelier abordable", "Une ancienne usine, des plafonds hauts, un loyer qui ne ruine pas, mais pas de chauffage.", [0, 1], [0.5, "prudent"],
    ["Tu signes pour douze mètres de plafond, de la lumière du nord et des voisins artistes. Tu travailles mieux que jamais.", { $: "-s0.08", bonheur: 5, P: [3, 4, 1, 0], flag: { peint_atelier: 6 } }],
    ["L'atelier est humide, mais tu t'en accommodes avec un poêle d'appoint et deux pulls.", { $: "-s0.05", sante: -1, P: [2, 1, 0, 1] }],
    ["Une fuite détruit trois toiles en cours. Le propriétaire plaide l'ignorance.", { $: "-s0.1", bonheur: -5, P: [0, 0, -1, 2] }]);
  t("serie", "🖌️", "Peindre une série cohérente", "Vingt toiles autour d'un même thème. Un galeriste t'a dit qu'il fallait une ligne.", [0, 3], [0.45, "creatif"],
    ["La série est d'une cohérence frappante. Un galeriste visite l'atelier et reste trois heures.", { repute: 3, P: [5, 3, 4, 0], flag: { peint_serie: 6 } }],
    ["La série est inégale, avec trois chefs-d'œuvre. Tu retires le reste.", { P: [3, 1, 1, 0] }],
    ["Tu perds le fil en route. Les dernières toiles ne ressemblent plus aux premières et tu les brûles.", { bonheur: -4, P: [1, 0, -1, 2] }]);
  t("vernissage", "🥂", "Affronter ton premier vernissage", "Une galerie du quartier, un buffet généreux et des inconnus qui ne disent rien sur ce qu'ils pensent.", [1, 2], [0.5, "sociable"],
    ["Les gens parlent de ton travail avec un enthousiasme sincère. Trois toiles sont vendues dès la première heure.", { $: "s0.3", repute: 3, P: [3, 4, 4, 0], flag: { peint_galerie: 6 } }],
    ["Vernissage poli. Une toile vendue, à un oncle.", { $: "s0.05", P: [1, 2, 0, 0] }],
    ["Un critique prononce le mot « décoratif » devant tout le monde. Tu bois trop de vin blanc.", { repute: -2, bonheur: -4, P: [0, 0, -2, 2] }], { req: "peint_serie", w: 8 });
  t("galeriste_pourcentage", "📜", "Discuter les conditions de ton galeriste", "Il prend soixante pour cent, ce qui te paraît raisonnable jusqu'au jour où tu fais le calcul.", [1, 3], [0.5, "prudent"],
    ["Tu obtiens quarante pour cent et une exposition annuelle. Le galeriste respecte ton sérieux.", { $: "s0.1", P: [2, 3, 2, 0] }],
    ["Tu signes sans discuter. Tu es lié pour cinq ans à un homme charmant et très fatigué.", { P: [1, 1, 0, 1], flag: { peint_contrat: 6 } }],
    ["Il te lâche pour un peintre plus docile. Ton nom disparaît des vitrines.", { bonheur: -5, P: [-1, -2, -2, 2] }], { req: "peint_galerie", w: 8 });
  t("copie", "🕵️", "Découvrir une copie de ton œuvre", "Une galerie étrangère vend des toiles qui sont presque les tiennes, à la signature près.", [1, 4], [0.5, "courage"],
    ["Tu portes l'affaire en justice et gagnes. L'histoire fait le tour des journaux d'art.", { $: "s0.2", repute: 4, P: [1, 3, 5, 3] }],
    ["Tu signales le faux et l'affaire s'éteint sans bruit. Tu respires.", { P: [1, 1, 1, 1] }],
    ["Tu n'as pas de preuve assez nette. Le copieur vend ses toiles et prospère avec ton style.", { bonheur: -5, P: [0, -1, -2, 2] }]);
  t("commande_publique", "🏙️", "Répondre à une commande publique", "Une fresque de vingt mètres sur la façade de la mairie, un budget serré et un comité de relecture.", [1, 3], [0.5, "ambition"],
    ["La fresque est inaugurée en présence du maire. Les habitants la photographient chaque dimanche.", { $: "s0.45", repute: 4, P: [3, 4, 5, 1], flag: { peint_fresque: 6 } }],
    ["Le comité édulcore ton dessin. La fresque est jolie, sans âme.", { $: "s0.25", bonheur: -2, P: [1, 2, 1, 1] }],
    ["Un riverain porte plainte contre la fresque, une pétition circule. La mairie la fait recouvrir.", { $: "-s0.05", repute: -3, bonheur: -5, P: [0, -1, -2, 3] }]);
  t("enchere", "🔨", "Voir ton œuvre passer en vente aux enchères", "Une de tes toiles revendue par un collectionneur. Estimation basse, mise à prix inférieure à ton prix d'origine.", [2, 3], [0.5, "charme"],
    ["Les enchères montent à dix fois l'estimation. Ta cote double d'un coup, tu n'en vois pas un centime.", { $: "s0.1", repute: 6, P: [2, 3, 8, 1] }],
    ["La toile se vend au prix estimé. Tu es soulagé, pas enrichi.", { P: [1, 1, 2, 0] }],
    ["La toile reste invendue. Le milieu murmure que ta cote s'effrite.", { repute: -3, bonheur: -4, P: [0, 0, -3, 2] }]);
  t("blocage", "🪞", "Dépasser une crise de doute", "Tu n'aimes plus rien de ce que tu fais depuis des mois. L'atelier ressemble à une salle d'attente.", [0, 3], [0.45, "creatif"],
    ["Un voyage dans un pays inconnu te donne de nouvelles couleurs. Tu reviens avec cent croquis et une envie folle.", { bonheur: 5, creatif: 3, P: [4, 1, 1, -2] }],
    ["Tu changes de médium et te remets à la gravure. Les premiers essais sont moches, puis moins.", { P: [2, 0, 0, 1] }],
    ["Tu abandonnes la peinture pour six mois et ton atelier devient un débarras.", { bonheur: -5, P: [-1, -1, -1, 2] }]);
  t("musee", "🏛️", "Entrer dans la collection d'un musée", "Un conservateur veut acquérir une de tes toiles. Il propose un prix symbolique et un mur permanent.", [2, 3], [0.55, "prudent"],
    ["Tu acceptes. Ta toile est accrochée entre deux géants de l'histoire et ton nom en lettres modestes.", { $: "s0.2", repute: 7, bonheur: 5, P: [3, 4, 8, 0], flag: { peint_musee: 8 } }],
    ["Tu demandes un meilleur prix. Le musée hésite un an, puis achète à moitié.", { $: "s0.3", repute: 3, P: [2, 2, 3, 1] }],
    ["Tu refuses par orgueil. Le conservateur achète ton rival et ne te rappelle plus.", { bonheur: -4, P: [0, -1, -1, 2] }]);
  t("heritage_style", "🎓", "Former une jeune génération d'artistes", "Une école d'art te propose un atelier mensuel. Tes élèves te regardent comme un modèle.", [2, 3], [0.55, "bonte"],
    ["Un de tes élèves devient une révélation. Il dit partout que tu es son maître.", { $: "s0.1", bonheur: 6, repute: 3, P: [2, 4, 4, -1] }], null,
    ["Les élèves copient tout, jusqu'à ta signature. Tu soupires, tu changes d'atelier.", { bonheur: -2, P: [0, 1, 0, 1] }], { req: "peint_musee", w: 8 });
}

// ---------- Création de jeux vidéo ----------
{
  const t = M("gamedev");
  t("testeur_bug", "🐛", "Dénicher un bug majeur avant la sortie", "Trois jours avant la date de sortie, tu trouves un défaut qui corrompt les sauvegardes.", [0, 1], [0.5, "prudent"],
    ["Tu documentes le bug à la perfection. L'équipe le corrige à temps et le directeur te remercie devant tous.", { $: "s0.1", P: [4, 3, 3, 1], flag: { jv_bug: 4 } }],
    ["Tu le signales, personne ne te croit pendant une journée. Le patch passe la veille de la sortie.", { P: [2, 1, 1, 2] }],
    ["On te dit de ne rien dire pour tenir la date. Tu obéis, puis tu le regrettes à la sortie.", { honnete: -3, bonheur: -4, P: [0, 0, -2, 3] }]);
  t("prototype_nuit", "🌙", "Coder un prototype de nuit", "Une idée de mécanique de jeu. Il te faut une semaine de soirées pour la tester.", [0, 3], [0.45, "creatif"],
    ["Le prototype est drôle dès la première minute. Tes collègues se battent pour y jouer à la pause.", { P: [5, 3, 3, 1], flag: { jv_proto: 5 } }],
    ["Le prototype est amusant dix minutes. Tu le ranges dans ton dossier d'idées.", { P: [2, 0, 0, 1] }],
    ["Le code est un plat de spaghettis que même toi tu ne comprends plus. Tu recommences à zéro.", { bonheur: -3, P: [1, 0, 0, 2] }]);
  t("pitch_directeur", "🧑‍💼", "Présenter ton prototype au directeur", "Quinze minutes, une démo en direct, et un directeur qui a déjà vu mille prototypes.", [1, 3], [0.45, "charme"],
    ["Le directeur te donne un budget et une équipe de trois. Ton prototype devient un projet officiel.", { $: "s0.2", repute: 3, P: [4, 4, 4, 2], flag: { jv_projet: 6 } }],
    ["Il hoche la tête poliment et range le dossier. Peut-être un jour.", { P: [2, 1, 0, 1] }],
    ["La démo plante au moment fatidique. Le directeur regarde sa montre et passe au point suivant.", { bonheur: -4, P: [0, 0, -2, 2] }], { req: "jv_proto", w: 8 });
  t("crunch", "⏰", "Traverser un crunch de trois mois", "Quatre-vingt heures par semaine, des pizzas froides et une date de sortie impossible à décaler.", [1, 3], [0.5, "prudent"],
    ["Le jeu sort à l'heure, solide, avec une équipe épuisée et soudée. Une prime tombe pour les survivants.", { $: "s0.2", sante: -4, bonheur: 2, P: [3, 4, 4, 4] }],
    ["Le jeu sort avec des bugs et la critique est tiède. L'équipe perd trois personnes dans la foulée.", { sante: -5, bonheur: -3, P: [1, 1, 0, 5] }],
    ["Tu t'effondres en plein crunch. Arrêt de six semaines, un autre développeur prend ta place.", { sante: -9, bonheur: -6, P: [-1, -1, -2, 5], flag: { jv_epuise: 6 } }]);
  t("accueil_sortie", "🚀", "Voir ton jeu sortir", "Le jour J, les avis arrivent par centaines. Les notes font ou défont une équipe.", [1, 3], [0.5, "creatif"],
    ["Les notes sont excellentes, les ventes explosent. Ton nom est cité dans les critiques.", { $: "s0.6", repute: 5, bonheur: 6, P: [4, 4, 7, 2], flag: { jv_hit: 7 } }],
    ["Le jeu a son public, tiède. Les ventes couvrent juste les coûts.", { $: "s0.1", P: [2, 2, 1, 2] }],
    ["Les joueurs détestent la fin. Les critiques en ligne sont féroces et l'équipe est éclatée.", { $: "-s0.1", repute: -4, bonheur: -6, P: [0, -1, -4, 4] }], { req: "jv_projet", w: 8 });
  t("mod_communaute", "🛠️", "Soutenir la communauté de modeurs", "Des joueurs créent des extensions gratuites pour ton jeu. Tu peux les aider ou les laisser faire.", [1, 3], [0.55, "bonte"],
    ["Tu ouvres des outils officiels et la communauté explose. Ton jeu vit trois ans de plus.", { $: "s0.2", repute: 3, P: [3, 5, 4, 0] }], null,
    ["Un mod devient plus populaire que le jeu. Tu hésites entre fierté et vexation.", { bonheur: 1, P: [1, 3, 1, 0] }], { req: "jv_hit", w: 8 });
  t("licence_rachat", "🏢", "Choisir entre ton studio et un rachat", "Un géant propose de racheter le studio. Le chèque est énorme, la liberté créative pas garantie.", [2, 3], [0.5, "prudent"],
    ["Tu négocies une clause d'indépendance. Le chèque change ta vie et ton équipe reste en place.", { $: "s0.9", bonheur: 5, P: [2, 3, 4, 1] }],
    ["Tu vends et restes un an. Ton studio devient une ligne de plus dans leur organigramme.", { $: "s0.7", bonheur: -3, P: [1, 1, 1, 2] }],
    ["Tu refuses et les ventes déclinent. Il faudra licencier la moitié du studio.", { $: "-s0.3", bonheur: -6, P: [-1, -1, -2, 4] }]);
  t("concurrent_clone", "🎮", "Voir ton jeu cloné", "Un studio étranger sort un clone presque parfait de ton jeu, plus cher et mieux emballé.", [1, 3], [0.5, "courage"],
    ["Tu sors une mise à jour dynamique qui reprend la main. Les joueurs te félicitent pour ton audace.", { $: "s0.2", repute: 3, P: [4, 2, 4, 2] }],
    ["Tu gardes ta ligne. Le clone vend plus et tu apprends à protéger ton œuvre.", { P: [2, 1, 0, 2] }],
    ["Tu perds la moitié de ton public en six mois. La concurrence est impitoyable.", { $: "-s0.15", bonheur: -5, P: [0, -1, -2, 3] }], { req: "jv_hit", w: 7 });
  t("microtransactions", "💳", "Refuser les microtransactions imposées", "Les actionnaires veulent des achats dans le jeu. Tu pressens la colère des joueurs.", [2, 3], [0.5, "honnete"],
    ["Tu défends un modèle sans pièges. Le jeu est applaudi pour son honnêteté et se vend longtemps.", { $: "s0.2", honnete: 3, repute: 4, P: [3, 3, 5, 1] }],
    ["Tu glisses quelques achats cosmétiques inoffensifs. Tout le monde est mécontent à moitié.", { $: "s0.15", P: [1, 1, 0, 1] }],
    ["Tu cèdes. Les joueurs te huent sur tous les forums et ta note chute à zéro.", { $: "s0.3", repute: -5, honnete: -3, P: [-1, -1, -6, 4] }]);
  t("studio_culte", "🌟", "Sortir le jeu culte de ta carrière", "Dix ans de travail pour un jeu que personne n'attend et que tout le monde recommande.", [3, 3], [0.45, "creatif"],
    ["Le jeu devient un classique. Il est joué, cité, étudié, et ton studio ne désemplit plus.", { $: "s0.9", repute: 8, bonheur: 8, P: [4, 5, 9, 1], pub: "📣 $nom sort le jeu qui marque une génération." }],
    ["Le jeu a ses fidèles, trop peu pour te rendre riche, assez pour te rendre heureux.", { $: "s0.1", bonheur: 4, P: [3, 3, 3, 0] }],
    ["Le jeu sort au pire moment, face à un blockbuster. Il passe inaperçu et le studio ferme.", { $: "-s0.5", bonheur: -8, P: [-1, -2, -2, 4] }]);
}

// ---------- Stylisme et couture ----------
{
  const t = M("mode");
  t("retouches", "🧵", "Faire des retouches pour payer le loyer", "Un pantalon à raccourcir, une robe à ajuster, une veste d'enterrement en urgence.", [0, 1], [0.6, "prudent"],
    ["Une cliente fidèle te recommande à ses amies. L'atelier ne désemplit plus.", { $: "s0.12", bonheur: 2, P: [2, 3, 2, 0], flag: { mode_clientele: 4 } }],
    ["Le travail est honnête, les clients paient en retard. Tu tiens.", { $: "s0.04", P: [1, 1, 0, 1] }],
    ["Tu mesures mal une veste de mariage et le client menace de porter plainte. Tu rembourses.", { $: "-s0.08", bonheur: -3, P: [0, -1, -2, 2] }]);
  t("collection_capsule", "🧥", "Créer ta première collection capsule", "Douze pièces, une esquisse par nuit, trois mannequins amis et un shooting dans un parking.", [0, 2], [0.45, "creatif"],
    ["La collection est remarquée par une boutique concept. Elle en prend toute la série.", { $: "s0.3", repute: 3, P: [4, 3, 4, 1], flag: { mode_collection: 6 } }],
    ["Les pièces se vendent bien à tes amis et un peu à leurs voisins.", { $: "s0.05", P: [2, 1, 1, 1] }],
    ["Une couturière te rend les pièces cousues de travers. La collection est annulée.", { $: "-s0.12", bonheur: -4, P: [0, 0, -1, 2] }]);
  t("tissu_fournisseur", "🧶", "Choisir un fournisseur de tissu", "Un fabricant lyonnais, un importateur italien et un entrepôt de coton bio en Inde.", [0, 3], [0.5, "prudent"],
    ["Tu choisis le fabricant lyonnais. Les tissus coûtent plus cher et se vendent comme des petits pains.", { $: "-s0.03", repute: 2, honnete: 2, P: [3, 3, 3, 0] }],
    ["Tu prends l'importateur italien. Prix correct, livraisons ponctuelles.", { P: [2, 2, 1, 0] }],
    ["Tu prends l'entrepôt le moins cher. Le coton déteint et une partie du stock est détruite.", { $: "-s0.15", bonheur: -3, P: [0, 0, -2, 2] }]);
  t("fashion_week", "👠", "Défiler pendant la fashion week", "Un créneau à midi, entre deux grandes maisons, vingt minutes pour exister.", [1, 3], [0.45, "creatif"],
    ["Tes pièces font sensation. Les acheteurs te réservent leurs commandes de l'année.", { $: "s0.6", repute: 5, P: [4, 5, 7, 2], flag: { mode_fw: 6 } }],
    ["Défilé honnête, applaudi poliment, vite oublié.", { $: "s0.1", P: [2, 2, 1, 2] }],
    ["Un mannequin déchire une veste en montant sur le podium. L'incident se retrouve sur les réseaux.", { repute: -3, bonheur: -4, P: [0, 0, -2, 3] }]);
  t("plagiat", "📎", "Réagir à une accusation de plagiat", "Une grande maison dit que ta robe phare ressemble trait pour trait à l'une de ses pièces.", [1, 4], [0.5, "honnete"],
    ["Tu montres tes croquis datés. La maison reconnaît son erreur et l'affaire se tait.", { honnete: 2, repute: 2, P: [2, 1, 3, 1] }],
    ["Tu retires la pièce de la vente. Tu y perds quelques commandes.", { $: "-s0.08", P: [0, 0, 0, 2] }],
    ["La maison t'attaque en justice. Un an de procédure, des frais, une réputation écornée.", { $: "-s0.3", repute: -4, bonheur: -6, P: [-1, -1, -4, 5] }]);
  t("star_porte", "🌟", "Habiller une star pour un tapis rouge", "Une actrice a vu ta collection et veut une robe sur mesure pour une cérémonie dans huit jours.", [1, 3], [0.45, "creatif"],
    ["La robe fait la une des journaux de mode. Les commandes affluent de trois continents.", { $: "s0.6", repute: 6, P: [4, 5, 8, 2], flag: { mode_star: 6 } }],
    ["La robe passe sans éclat sous les flashs. L'actrice te remercie, sans plus.", { $: "s0.2", P: [2, 2, 2, 2] }],
    ["Une fermeture éclair lâche sur le tapis rouge. Les photographes immortalisent la scène.", { repute: -4, bonheur: -5, P: [0, -1, -4, 4] }]);
  t("boutique_perso", "🏬", "Ouvrir ta boutique", "Un local en rez-de-chaussée dans une rue qui monte, un bail de neuf ans, une vitrine à imaginer.", [1, 3], [0.5, "ambition"],
    ["La boutique devient le rendez-vous du quartier. Tes clients te suivent de saison en saison.", { $: "s0.35", bonheur: 4, P: [3, 4, 4, 2], flag: { mode_boutique: 7 } }],
    ["La boutique fait ses frais sans plus. Tu y passes tes dimanches.", { $: "s0.05", P: [1, 2, 1, 3] }],
    ["Le quartier ne suit pas et le bail pèse. Tu fermes après quatorze mois avec des dettes.", { $: "-s0.35", bonheur: -7, P: [-1, -1, -2, 4] }]);
  t("fast_fashion", "🏭", "Refuser un contrat de mode rapide", "Une enseigne propose de produire ta collection en masse. Le prix de vente serait divisé par dix.", [1, 3], [0.5, "honnete"],
    ["Tu refuses et lances une ligne éthique à tirage limité. Le public applaudit ta cohérence.", { $: "-s0.05", honnete: 3, repute: 4, P: [3, 3, 5, 0] }],
    ["Tu acceptes une capsule limitée. L'argent rentre, les puristes grincent.", { $: "s0.5", honnete: -2, repute: -1, P: [1, 2, 0, 2] }],
    ["Tu signes pour la production complète. Les ventes sont énormes et ta réputation d'artiste s'évapore.", { $: "s0.9", honnete: -4, repute: -4, P: [-2, 1, -5, 3] }]);
  t("directeur_art", "🎨", "Prendre la direction artistique d'une maison", "Une maison historique te propose la direction. Tu hérites d'un nom, d'un atelier et d'un passé lourd.", [2, 3], [0.45, "creatif"],
    ["Ta première collection réconcilie tradition et audace. La presse parle de renaissance.", { $: "s0.8", repute: 6, P: [4, 5, 8, 3], promote: true }],
    ["Ta collection est jugée respectueuse et un peu timide. Tu apprends à gérer la maison.", { $: "s0.3", P: [2, 3, 2, 3] }],
    ["La collection est un four. Le conseil d'administration se réunit en urgence.", { $: "s0.1", repute: -4, bonheur: -5, P: [-1, -2, -4, 5] }], { req: "mode_fw", w: 7 });
  t("defile_hommage", "🕊️", "Organiser un défilé hommage", "Pour les cinquante ans de ta maison, tu veux rendre hommage à ta première couturière, partie à la retraite.", [3, 3], [0.6, "bonte"],
    ["Le défilé est une soirée de larmes et d'applaudissements. Les anciennes couturières sont au premier rang.", { $: "-s0.05", bonheur: 8, repute: 5, P: [3, 4, 6, 0] }], null,
    ["Le budget explose et le défilé est reporté. Tu t'excuses auprès d'une vieille amie.", { $: "-s0.15", bonheur: -3, P: [0, 0, -1, 2] }]);
}

// ---------- Cabaret ----------
{
  const t = M("cabaret");
  t("audition_revue", "💃", "Passer l'audition de la revue", "Une salle sombre, une directrice de troupe qui note tout et une chorégraphie à apprendre en vingt minutes.", [0, 1], [0.4, "charme"],
    ["Tu enchaînes la chorégraphie avec un sourire qui tient jusqu'au bout. La directrice te prend dans la troupe.", { $: "s0.15", P: [3, 3, 2, 0], flag: { cab_troupe: 5 } }],
    ["Tu es retenu en doublure. Tu apprends le spectacle en regardant de côté.", { P: [2, 2, 0, 0] }],
    ["Tu perds le compte des temps et tu te cognes à ta voisine. La directrice dit merci, sans une once d'ironie.", { bonheur: -4, P: [0, 0, -1, 1] }]);
  t("costume_lourd", "🪶", "Tenir le numéro avec un costume de quinze kilos", "Plumes, strass, talons de douze centimètres. Le finale se danse dans l'escalier.", [0, 2], [0.5, "sport"],
    ["Tu descends l'escalier avec grâce et sans regarder tes pieds. Le public se lève.", { $: "s0.1", repute: 2, P: [3, 2, 3, 1] }],
    ["Tu tiens, mais ton dos te le fait payer à chaque rideau.", { sante: -2, P: [1, 1, 1, 2] }],
    ["Tu rates une marche. Tu t'en tires avec une cheville foulée, tu danses malgré tout au rideau final.", { sante: -4, bonheur: -3, P: [0, 0, 0, 3] }]);
  t("client_insistant", "🚪", "Faire face à un spectateur insistant", "Un habitué t'attend à la sortie des artistes chaque soir avec des fleurs et des questions.", [0, 3], [0.5, "courage"],
    ["La direction le raccompagne et lui interdit l'entrée. Tu te sens protégé et le fais savoir à la troupe.", { honnete: 2, P: [1, 3, 1, -2] }],
    ["Tu le remets à sa place avec calme. Il disparaît du cabaret en une semaine.", { P: [1, 1, 1, 1] }],
    ["Tu ignores. Il continue, devient pressant et la police est appelée un soir de grande salle.", { bonheur: -5, P: [-1, 0, -1, 4], flag: { cab_harcele: 5 } }]);
  t("porter_plainte", "📋", "Déposer plainte contre l'homme qui te suit", "Il connaît ton adresse. La troupe te soutient, la directrice te prévient que le dossier peut faire du bruit.", [0, 3], [0.55, "courage"],
    ["Tu déposes plainte. Une ordonnance l'éloigne de toi et le cabaret renforce la sécurité.", { bonheur: 3, honnete: 3, P: [1, 3, 2, -3] }], null,
    ["La plainte est classée. Tu changes d'adresse et de trajet, sans te taire.", { bonheur: -3, P: [0, 1, 0, 3] }], { req: "cab_harcele", w: 9 });
  t("tournee_etrangere", "✈️", "Partir en tournée à l'étranger", "Deux mois dans des théâtres que tu ne connais pas, avec toute la troupe.", [1, 3], [0.5, "sociable"],
    ["La tournée est un triomphe. Un impresario te propose de prendre la tête d'une revue.", { $: "s0.4", repute: 4, P: [3, 5, 5, 1], flag: { cab_vedette: 6 } }],
    ["La tournée est honnête. Tu rentres avec des souvenirs et un nouveau passeport.", { $: "s0.12", bonheur: 3, P: [2, 3, 2, 1] }],
    ["Un promoteur disparaît avec la caisse. Tu rentres à tes frais, la troupe fait grise mine.", { $: "-s0.15", bonheur: -5, P: [0, -1, -1, 3] }]);
  t("direction_revue", "🎼", "Prendre la direction artistique de la revue", "La directrice part en retraite et te propose la suite. Les danseurs te regardent autrement.", [2, 3], [0.5, "ambition"],
    ["Tu écris un nouveau spectacle, audacieux et sensible. La salle fait le plein pour la saison.", { $: "s0.5", repute: 5, P: [4, 4, 6, 2], promote: true }],
    ["Tu reconduis le spectacle avec quelques ajustements. La salle reste fidèle.", { $: "s0.2", P: [2, 3, 2, 2] }],
    ["Les anciens te reprochent de tout changer et trois danseurs partent. La saison est laborieuse.", { $: "-s0.1", bonheur: -5, P: [0, -2, -2, 4] }], { req: "cab_vedette", w: 7 });
  t("police_inspection", "🕵️", "Affronter un contrôle administratif", "Un inspecteur du travail surgit un samedi, carnet en main, et pose des questions sur les contrats.", [1, 3], [0.55, "prudent"],
    ["Tes contrats sont en règle. L'inspecteur repart avec les félicitations du syndicat.", { honnete: 2, P: [1, 2, 2, -1] }],
    ["Quelques erreurs de forme. Une amende modeste et une promesse de régulariser.", { $: "-s0.05", P: [0, 0, -1, 2] }],
    ["Plusieurs danseurs ne sont pas déclarés. Amende lourde, scandale dans la presse locale.", { $: "-s0.3", repute: -4, bonheur: -5, P: [-1, -2, -4, 5], flag: { cab_amende: 6 } }]);
  t("syndicat_artiste", "🪧", "Défendre les droits des danseurs", "Les salaires sont gelés depuis trois ans. Les artistes parlent de grève, la direction de fermeture.", [1, 3], [0.5, "courage"],
    ["Tu portes la voix de la troupe. La direction cède sur les salaires et la sécurité.", { $: "s0.1", bonheur: 4, repute: 3, P: [1, 4, 3, 2] }], null,
    ["La grève échoue et plusieurs danseurs sont renvoyés. Tu échappes de peu au licenciement.", { $: "-s0.1", bonheur: -5, P: [0, 2, -1, 4] }]);
  t("immeuble_gala", "🏰", "Danser pour un gala privé fastueux", "Un milliardaire loue la salle une nuit. Le cachet est énorme, les demandes un peu floues.", [1, 3], [0.5, "prudent"],
    ["Tu poses tes limites avec clarté et la soirée se déroule dans le respect. Le cachet est généreux.", { $: "s0.3", P: [1, 3, 2, 1] }],
    ["Tu refuses un numéro ajouté à la dernière minute. Le milliardaire hausse les épaules.", { $: "s0.08", honnete: 2, P: [0, 1, 1, 1] }],
    ["On te demande de te mêler aux invités et le ton monte. Tu pars en claquant la porte, sans le cachet.", { bonheur: -4, honnete: 2, P: [0, 0, 0, 3] }]);
  t("rachat_salle", "🏛️", "Racheter la salle du cabaret", "Le propriétaire part à la retraite. Ses murs et son nom sont à vendre, et toi tu es le seul à y croire.", [3, 3], [0.5, "ambition"],
    ["Tu rachètes avec deux associés. La salle revit, plus belle que jamais.", { $: "s0.4", bonheur: 7, P: [3, 5, 5, 3], promote: true }],
    ["Tu rachètes seul et vacille un an. La salle tient grâce à quelques mécènes.", { $: "-s0.1", bonheur: 2, P: [2, 3, 2, 4] }],
    ["Un promoteur te dépasse au dernier moment. La salle devient un immeuble de bureaux.", { bonheur: -8, P: [-1, -1, -1, 3] }]);
}

// ---------- Contenu pour adultes en ligne ----------
{
  const t = M("adulte");
  t("premier_compte", "🔐", "Créer ton compte sur la plateforme", "Une carte d'identité, un pseudo, une photo de profil. Tu hésites entre ton vrai nom et un personnage.", [0, 1], [0.55, "prudent"],
    ["Tu choisis un pseudo et gardes une vie privée étanche. Tu démarres avec une base d'abonnés prudents et fidèles.", { $: "s0.1", P: [2, 2, 1, -1], flag: { adu_pseudo: 6 } }],
    ["Tu utilises ton vrai prénom. La plateforme est tolérante, ton entourage moins.", { $: "s0.08", bonheur: -1, P: [1, 1, 0, 2], flag: { adu_expose: 6 } }],
    ["Tu oublies de masquer une image qui permet de te retrouver. Un collègue t'écrit.", { bonheur: -4, P: [0, 0, -2, 4], flag: { adu_expose: 6 } }]);
  t("anonymat", "🕶️", "Protéger ton anonymat", "Un lecteur curieux a retrouvé ton profil sur un réseau. La plateforme te conseille de verrouiller.", [0, 3], [0.55, "prudent"],
    ["Tu verrouilles tes comptes, bloques les curieux et changes tes habitudes. Plus personne ne te retrouve.", { honnete: 1, bonheur: 3, P: [1, 1, 1, -3] }],
    ["Tu en parles à un ami de confiance, qui t'aide à nettoyer ton historique. Ça tient.", { P: [0, 1, 0, -1] }],
    ["Un proche découvre tes publications. La discussion est difficile, longue et pleine de silences.", { bonheur: -6, P: [-1, 0, -2, 4], flag: { adu_famille: 6 } }], { req: "adu_expose", w: 9 });
  t("famille_decouvre", "🏠", "Parler à ta famille de ton métier", "Ils l'ont su par quelqu'un d'autre. Tu peux t'expliquer ou tourner autour du sujet.", [0, 3], [0.5, "courage"],
    ["Tu leur expliques calmement. Il y a des larmes et des silences, puis une phrase pour dire que tu restes leur enfant.", { bonheur: 5, honnete: 3, P: [0, 1, 1, -3] }],
    ["La discussion tourne court et chacun garde ses distances. Les fêtes de famille sont un peu raides.", { bonheur: -3, P: [0, 0, 0, 2] }],
    ["On te ferme la porte. Tu perds des proches et le temps ne rattrape pas tout.", { bonheur: -9, P: [-1, -2, -1, 4] }], { req: "adu_famille", w: 9 });
  t("fan_toxique", "🚨", "Faire face à un fan obsessionnel", "Il envoie des centaines de messages par jour et connaît trop de détails sur ta vie.", [0, 3], [0.5, "prudent"],
    ["Tu signales, bloques et conserves les preuves. La plateforme supprime son accès et la police prend note.", { bonheur: 2, P: [1, 1, 1, -2] }],
    ["Tu changes de pseudo et recommences. Le fan te retrouve en un mois.", { bonheur: -3, P: [0, 0, 0, 3] }],
    ["Il te retrouve devant chez toi un soir. Tu déménages en urgence, avec une grande fatigue.", { $: "-s0.15", sante: -4, bonheur: -7, P: [-1, 0, -1, 5], flag: { adu_demenage: 5 } }]);
  t("contenu_limite", "🧱", "Refuser une demande à la limite", "Un abonné généreux propose un gros montant pour un contenu qui te met mal à l'aise.", [0, 3], [0.55, "courage"],
    ["Tu refuses sans te justifier. Il part, un autre prend sa place et personne n'en parle plus.", { honnete: 2, bonheur: 2, P: [1, 1, 1, 0] }],
    ["Tu négocies une version qui te convient. Il paie, tu gardes la tête haute.", { $: "s0.12", P: [1, 1, 0, 1] }],
    ["Tu cèdes pour l'argent et tu le regrettes pendant des semaines.", { $: "s0.2", bonheur: -6, honnete: -2, P: [-1, 0, -1, 3] }]);
  t("abonnes", "🧾", "Gérer ta communauté d'abonnés", "Trois mille personnes paient chaque mois. Elles veulent du nouveau, de la proximité, de la régularité.", [1, 3], [0.5, "sociable"],
    ["Tu instaures un calendrier clair et des échanges soignés. Les abonnés se fidélisent et ton revenu se lisse.", { $: "s0.3", repute: 2, P: [2, 4, 3, 1] }],
    ["Tu répartis tes efforts sans méthode. Quelques abonnés partent, d'autres arrivent.", { $: "s0.03", P: [1, 1, 0, 2] }],
    ["Tu te fais submerger de messages et lâches un mois. Un tiers des abonnés ne revient pas.", { $: "-s0.15", bonheur: -4, P: [0, -1, -2, 4] }]);
  t("fuite", "💧", "Gérer une fuite de contenus", "Des images payantes circulent gratuitement sur un forum. Les abonnés se demandent pourquoi payer.", [1, 3], [0.5, "prudent"],
    ["Tu fais retirer les liens, prouves la fuite et gardes ta communauté. La plateforme te soutient.", { P: [1, 2, 2, 1] }],
    ["Tu perds quelques abonnés mais retrouves le fautif. Il est banni de la plateforme.", { $: "-s0.05", P: [0, 0, 0, 3] }],
    ["La fuite est massive et irréparable. Ton revenu fond de moitié en deux mois.", { $: "-s0.3", bonheur: -6, P: [-1, -1, -2, 4] }]);
  t("agence_gestion", "🗂️", "Confier ton compte à une agence de gestion", "Une agence promet de doubler tes revenus en échange d'une commission de la moitié.", [1, 3], [0.5, "prudent"],
    ["Tu lis chaque ligne et obtiens trente pour cent. L'agence travaille bien et ton revenu monte.", { $: "s0.35", P: [2, 4, 3, 0], flag: { adu_agence: 6 } }],
    ["Tu signes la commission de moitié. Les revenus montent, ta marge fond.", { $: "s0.2", honnete: -1, P: [1, 3, 1, 2], flag: { adu_agence: 6 } }],
    ["L'agence retient tes paiements trois mois. Le retard te coûte cher et plusieurs abonnés.", { $: "-s0.2", bonheur: -6, P: [-1, -2, -2, 4] }]);
  t("reconversion", "🧳", "Préparer ta reconversion", "Tu sais que le métier ne dure pas toujours. Une formation te tend les bras, ton passé fait peur aux recruteurs.", [1, 3], [0.5, "ambition"],
    ["Tu suis une formation et réussis un concours. Ton passé ne ressort pas et tu changes de vie sans bruit.", { $: "-s0.1", bonheur: 6, honnete: 1, P: [2, 2, 2, -3] }],
    ["Tu prépares un projet de boutique en ligne avec un ami. Ça démarre doucement.", { $: "-s0.05", bonheur: 2, P: [1, 2, 0, 0] }],
    ["Ton passé ressurgit pendant un entretien. Tu es refusé poliment et tu mets longtemps à t'en remettre.", { bonheur: -6, P: [-1, 0, -2, 3] }], { w: 6 });
  t("plateforme_regles", "📜", "Affronter un changement de règles", "La plateforme interdit de nouvelles catégories de contenu du jour au lendemain. Ton contenu devient hors-la-loi.", [1, 3], [0.5, "prudent"],
    ["Tu adaptes ton contenu en une semaine et publies en avance un message à tes abonnés. Ils te suivent.", { $: "s0.05", P: [2, 2, 2, 1] }],
    ["Tu perds les contenus interdits, donc la moitié des revenus. Le reste compense à moitié.", { $: "-s0.15", P: [0, 0, -1, 2] }],
    ["Ton compte est suspendu sans préavis. Il faut un mois de courriers pour le récupérer.", { $: "-s0.25", bonheur: -5, P: [-1, -2, -2, 4] }]);
}

// ---------- Voyance et mystères ----------
{
  const t = M("voyante");
  t("premiere_cliente", "🔮", "Recevoir ta première cliente", "Une dame de soixante ans, un mouchoir dans la main, qui veut savoir si son fils va revenir.", [0, 1], [0.55, "charme"],
    ["Tu lis la tristesse sur son visage et trouves les mots justes. Elle repart apaisée et te recommande à ses amies.", { $: "s0.1", bonheur: 3, P: [3, 3, 3, 0], flag: { voy_clientele: 4 } }],
    ["Tu prédis un retour imprécis et le fils ne revient pas. Elle revient trois fois, sans te blâmer.", { $: "s0.05", P: [1, 1, 0, 1] }],
    ["Tu te trompes avec assurance et elle te le reproche à voix haute devant la place du marché.", { repute: -3, bonheur: -3, P: [0, -1, -2, 2] }]);
  t("honnetete", "🃏", "Dire la vérité sur ce que tu sais faire", "Un client te demande si tu vois vraiment l'avenir. Tu peux lui répondre honnêtement ou jouer le grand jeu.", [0, 3], [0.5, "honnete"],
    ["Tu lui dis que tu lis surtout les gens, pas le destin. Il revient chaque mois pour discuter, et te paie bien.", { $: "s0.08", honnete: 3, repute: 2, P: [2, 2, 3, -1] }],
    ["Tu joues la mystique. Il est ravi et te recommande.", { $: "s0.12", honnete: -2, P: [1, 3, 1, 1], flag: { voy_charlatan: 5 } }],
    ["Tu promets monts et merveilles. Il réclame un remboursement trois mois plus tard devant ses avocats.", { $: "-s0.2", honnete: -3, repute: -4, P: [-1, -1, -4, 4], flag: { voy_charlatan: 5 } }]);
  t("soupcon_arnaque", "🕵️", "Répondre à une enquête de la répression des fraudes", "Un inspecteur s'est assis dans ton salon, calepin ouvert, sourire pincé.", [1, 3], [0.5, "prudent"],
    ["Ton affichage est en règle et tu ne promets aucun miracle. L'inspecteur repart sans rien noter.", { honnete: 2, P: [1, 1, 2, -1] }],
    ["Tu reçois un avertissement et rédiges des conditions plus claires. Les clients adorent.", { $: "-s0.03", P: [1, 1, 1, 1] }],
    ["Tu as promis une guérison à une cliente fragile. L'amende est lourde et la presse locale en parle.", { $: "-s0.3", honnete: -2, repute: -6, P: [-2, -2, -6, 5] }], { req: "voy_charlatan", w: 8 });
  t("salon_chic", "🏡", "Ouvrir un salon de consultation", "Un local feutré, des tentures et un bureau de merisier. Les clients de passage deviennent des habitués.", [1, 3], [0.5, "ambition"],
    ["Le salon devient une adresse. Les cadres y viennent entre deux réunions et laissent de gros pourboires.", { $: "s0.3", bonheur: 3, P: [3, 4, 4, 1], flag: { voy_salon: 6 } }],
    ["Le salon fait ses frais. Tu y passes de belles heures calmes.", { $: "s0.06", P: [1, 2, 1, 1] }],
    ["Le loyer est trop haut pour la clientèle. Tu fermes après un an et gardes les tentures.", { $: "-s0.2", bonheur: -4, P: [0, 0, -1, 3] }]);
  t("tele_astro", "📺", "Passer à la télévision en astrologue", "Une chronique hebdomadaire de trois minutes, un fond étoilé et une animatrice sceptique.", [2, 3], [0.45, "charme"],
    ["Ta chronique devient la rubrique favorite des téléspectateurs. Les horoscopes de ta voix sont partout.", { $: "s0.5", repute: 4, P: [2, 4, 6, 1], flag: { voy_tele: 6 } }],
    ["Tu tiens ta chronique sans éclat. La chaîne la renouvelle d'un trimestre à l'autre.", { $: "s0.2", P: [1, 2, 2, 1] }],
    ["Tu prédis un beau temps le jour d'une tempête historique. Les réseaux se moquent de toi pendant des semaines.", { repute: -5, bonheur: -4, P: [0, -1, -4, 3] }]);
  t("star_cliente", "💎", "Conseiller une star", "Une actrice très connue te confie ses doutes. Elle n'avoue à personne qu'elle te consulte.", [2, 3], [0.5, "prudent"],
    ["Tu gardes le secret et le conseil la rend plus sereine. Elle te recommande à ses proches en silence.", { $: "s0.4", repute: 3, P: [2, 5, 3, 0], flag: { voy_secret: 6 } }],
    ["Tu ne dis rien, mais la rumeur circule quand même. Elle t'en veut un peu.", { $: "s0.1", P: [0, 1, 0, 2] }],
    ["Tu révèles un détail à une amie, qui le répète à un journaliste. La star ne te parle plus jamais.", { $: "-s0.1", honnete: -3, repute: -4, P: [-1, -3, -4, 4] }]);
  t("cliente_fragile", "🕯️", "Détourner une cliente d'une mauvaise décision", "Une jeune femme veut tout vendre pour suivre un homme à l'autre bout du monde. Elle attend que tu lui dises oui.", [1, 3], [0.55, "bonte"],
    ["Tu lui poses des questions, jusqu'à ce qu'elle trouve sa propre réponse. Elle te remerciera un an plus tard.", { bonte: 2, bonheur: 4, P: [2, 3, 3, 0] }],
    ["Tu la mets en garde. Elle part quand même, sans rancune.", { P: [1, 1, 1, 1] }],
    ["Tu la confortes dans son idée, par facilité. Elle revient ruinée six mois après et t'accuse.", { $: "-s0.1", bonte: -3, bonheur: -5, P: [-1, -2, -3, 3] }]);
  t("rival_medium", "⚡", "Affronter un confrère jaloux", "Un autre médium du quartier dit partout que tu es un imposteur. Il organise même un débat.", [1, 3], [0.5, "charme"],
    ["Tu relèves le défi avec humour. Le débat te donne une audience que tu n'aurais jamais eue.", { $: "s0.15", repute: 4, P: [2, 3, 5, 2] }],
    ["Tu ne réponds pas. La rumeur s'éteint d'elle-même au fil des semaines.", { P: [0, 0, 0, 1] }],
    ["Tu te laisses piéger devant la salle. Ton prestige en prend un coup et le confrère exulte.", { repute: -4, bonheur: -4, P: [0, -1, -4, 3] }]);
  t("livre_prophetie", "📖", "Publier un livre de prophéties", "Un éditeur te propose une publication, à condition de prévoir des dates précises.", [2, 3], [0.45, "creatif"],
    ["Le livre devient un best-seller du genre. Deux de tes prédictions se réalisent, on en parle dans toutes les émissions.", { $: "s0.6", repute: 5, P: [2, 3, 6, 2] }],
    ["Le livre se vend correctement. Les prédictions sont assez vagues pour n'avoir aucun tort.", { $: "s0.15", P: [1, 1, 1, 1] }],
    ["Tu donnes trois dates précises. Elles passent sans événement. Le livre devient une moquerie.", { $: "-s0.05", repute: -5, bonheur: -4, P: [-1, -1, -5, 3] }]);
  t("derniere_vision", "🌌", "Annoncer ta retraite aux clients", "Tu as lu le monde pendant quarante ans. Tu choisis de fermer les rideaux, en beauté ou en douce.", [2, 3], [0.55, "prudent"],
    ["Tu organises une soirée d'adieu où chacun te raconte sa plus belle histoire. Tu pars sous les applaudissements.", { bonheur: 8, repute: 4, P: [2, 3, 5, -3] }], null,
    ["Tu fermes sans rien dire. Les clients te cherchent et ne te retrouvent jamais.", { bonheur: -2, P: [0, -1, -1, 0] }], { req: "voy_clientele", w: 7 });
}

// ---------- Critique gastronomique ----------
{
  const t = M("critique_gastro");
  t("blog_premier", "🍽️", "Publier ta première critique de restaurant", "Un bistrot de quartier, une blanquette trop salée et une plume qui te démange.", [0, 1], [0.5, "creatif"],
    ["Ton billet est drôle et juste. Le patron l'affiche dans sa vitrine, malgré la remarque sur le sel.", { $: "s0.05", repute: 2, P: [3, 3, 3, 0], flag: { crit_plume: 4 } }],
    ["Dix lecteurs, dont ta tante. Tu trouves ton ton, peu à peu.", { P: [2, 0, 0, 0] }],
    ["Le patron te répond par un commentaire vexé de quarante lignes, qui devient plus lu que ton article.", { repute: -2, bonheur: -3, P: [0, 0, -1, 2] }]);
  t("repas_offert", "🎁", "Accepter une invitation d'un chef", "Un chef étoilé t'offre un menu dégustation. Il espère un article favorable, sans le dire.", [0, 3], [0.5, "honnete"],
    ["Tu dis dans ton article que le repas était offert, et tu écris ce que tu as pensé. Ta franchise est remarquée.", { honnete: 3, repute: 3, P: [3, 2, 4, 0] }],
    ["Tu écris un compte rendu bienveillant. Le chef te remercie, la rédaction fronce un sourcil.", { honnete: -1, P: [1, 3, 0, 1] }],
    ["Tu encenses sans nuance. Un confrère révèle l'invitation et l'article se retourne contre toi.", { repute: -5, honnete: -3, P: [-1, -1, -4, 3], flag: { crit_complaisant: 6 } }]);
  t("assassiner_resto", "🔥", "Descendre un restaurant très en vue", "Le plat signature est raté, le service méprisant, et la maison est adorée de tous.", [1, 3], [0.5, "courage"],
    ["Ton article cinglant et précis fait réfléchir. Le chef corrige ses plats et t'écrit pour te remercier.", { $: "s0.1", repute: 4, P: [3, 3, 5, 1] }],
    ["L'article est un peu trop sévère. Une vingtaine de lecteurs te le reprochent, la plupart te lisent encore.", { repute: 1, P: [1, 1, 1, 2] }],
    ["Le restaurant porte plainte pour diffamation et tu perds ta rubrique le temps du procès.", { $: "-s0.2", repute: -4, bonheur: -5, P: [-1, -1, -3, 5], flag: { crit_proces: 6 } }]);
  t("menu_mystere", "🕶️", "Visiter un restaurant incognito", "Ton visage est connu des grands chefs. Tu peux porter une perruque, une fausse identité ou une moustache.", [1, 3], [0.5, "prudent"],
    ["Tu passes inaperçu et mesures l'accueil réservé à un client normal. Ton article est plus juste que jamais.", { honnete: 2, repute: 3, P: [3, 2, 4, 1] }],
    ["On te reconnaît au dessert, la cuisine envoie un plat de plus. Ton papier sera nuancé.", { P: [1, 2, 1, 1] }],
    ["On te reconnaît dès l'entrée. Tout est miraculeusement parfait et ton article tombe dans le vide.", { bonheur: -2, P: [0, 0, 0, 1] }]);
  t("guide_etoiles", "⭐", "Rejoindre l'équipe d'un grand guide", "Un guide international cherche un inspecteur. Cent dîners par an, aucun ami dans la profession.", [1, 3], [0.5, "ambition"],
    ["Tu rejoins le guide. Ton nom reste secret, ta signature décide du destin de dizaines de tables.", { $: "s0.3", repute: 4, P: [4, 4, 6, 2], flag: { crit_guide: 7 } }],
    ["Tu refuses, trop attaché à ta liberté de ton. Tu gardes ta plume.", { P: [1, 1, 1, 0] }]);
  t("retrait_etoile", "📉", "Retirer ou garder une étoile", "Une institution à bout de souffle garde sa distinction par habitude. Ton verdict compte.", [1, 3], [0.5, "courage"],
    ["Tu proposes le retrait avec des arguments précis. La profession respecte la rigueur, le chef pleure.", { honnete: 3, repute: 3, P: [3, 2, 4, 3] }],
    ["Tu temporises. Le guide garde l'étoile une année de plus, avec un avertissement.", { P: [1, 1, 0, 2] }],
    ["Tu cèdes à la pression et gardes tout. Un confrère dénonce le copinage dans la presse.", { repute: -4, honnete: -3, P: [-1, -1, -3, 3] }], { req: "crit_guide", w: 9 });
  t("chef_suicide", "🕯️", "Gérer l'onde de choc d'une critique cruelle", "Un jeune chef, atteint par ton article, sombre dans le silence. La profession te regarde.", [1, 3], [0.55, "bonte"],
    ["Tu lui écris et vas le voir. Il se relève et vous devenez amis. Ton ton gagne en humanité.", { bonte: 3, bonheur: 4, repute: 2, P: [2, 3, 3, -1] }],
    ["Tu fais amende honorable dans un second article, plus doux. L'incident se tasse.", { P: [1, 1, 1, 1] }],
    ["Tu te réfugies dans le professionnalisme. Le chef ferme son restaurant. Ta conscience te le rappelle.", { bonheur: -5, bonte: -2, P: [0, -1, -1, 3] }], { req: "crit_proces", w: 6 });
  t("emission_cuisine", "📺", "Devenir juge d'une émission culinaire", "Une chaîne te cherche pour la table du jury. Tu peux rester gourmet ou devenir un personnage.", [1, 3], [0.5, "charme"],
    ["Tes remarques font mouche et ton franc-parler plaît. L'émission fait de toi un visage connu.", { $: "s0.5", repute: 3, P: [2, 4, 5, 2], flag: { crit_tele: 6 } }],
    ["Tu joues le jeu sans te trahir. L'audience est correcte et le cachet aussi.", { $: "s0.2", P: [1, 3, 1, 1] }],
    ["Tu perds ton sérieux d'écrivain et la presse t'accuse de t'être vendu. Tu doutes.", { $: "s0.3", repute: -3, honnete: -2, P: [0, 1, -3, 2] }]);
  t("livre_recettes", "📚", "Publier ton propre livre de cuisine", "Les chefs te traitent de théoricien. Tu veux montrer que tu sais cuisiner.", [1, 3], [0.45, "creatif"],
    ["Le livre est un succès et prouve ta main. Les chefs te rendent hommage à la sortie.", { $: "s0.4", repute: 4, bonheur: 4, P: [4, 3, 5, 0] }],
    ["Le livre se vend raisonnablement et les chefs te trouvent « très honnête ».", { $: "s0.08", P: [2, 1, 1, 0] }],
    ["Un chef te démontre publiquement une erreur de cuisson dans trois recettes. Le livre est retiré.", { $: "-s0.1", repute: -4, bonheur: -5, P: [0, -1, -4, 2] }]);
  t("pape", "👑", "Prendre la tête de la critique gastronomique", "Un journal te donne la plus grande page de gastronomie. Les chefs attendent ton jugement avec crainte.", [2, 2], [0.5, "ambition"],
    ["Ta rubrique devient la référence du pays. Une table réservée trois mois à l'avance, pour toi qui ne paies jamais.", { $: "s0.4", repute: 6, bonheur: 5, P: [3, 5, 8, 2], promote: true }], null,
    ["Les grandes tables te préviennent qu'elles ne t'accepteront plus. L'amitié de la cuisine s'éloigne.", { bonheur: -3, P: [0, -2, 0, 2] }], { w: 6 });
}

// ---------- Chasseurs de fantômes ----------
{
  const t = M("chasseur_fantomes");
  t("appel_grenier", "👻", "Répondre à ton premier appel de grenier hanté", "Une famille entend des pas au-dessus de la chambre des enfants. Ça sent la poussière et le fer rouillé.", [0, 1], [0.5, "courage"],
    ["Tu trouves un nid de martres et un vrai courant d'air froid. Tu rassures tout le monde et personne ne sait si tu as tout vu.", { $: "s0.1", P: [3, 3, 2, 0], flag: { fant_famille: 4 } }],
    ["Tu entends un bruit que tu ne sais pas expliquer, tu t'en vas sans conclure. La famille te paie quand même.", { $: "s0.05", P: [1, 1, 0, 2] }],
    ["Une planche cède sous tes pieds et tu traverses le plafond. Tu t'excuses, avec un bras plâtré.", { sante: -4, bonheur: -3, P: [0, 0, -1, 2] }]);
  t("detecteur", "📡", "Acheter un détecteur de spectres", "Un vendeur d'occasion jure que l'appareil a capté un fantôme dans un château écossais.", [0, 2], [0.5, "prudent"],
    ["L'appareil est vraiment excellent et te sert à repérer les courants d'air et les variations de température. Tu gagnes en rigueur.", { $: "-s0.05", P: [3, 1, 1, 0] }],
    ["L'appareil bipe de temps en temps, sans raison. Tu t'y habitues.", { $: "-s0.03", P: [1, 0, 0, 1] }],
    ["Le détecteur bipe en continu dans ton salon. Il est détraqué, ou alors ta maison est hantée.", { $: "-s0.05", bonheur: -2, P: [0, 0, -1, 2] }]);
  t("nuit_manoir", "🏚️", "Passer une nuit dans un manoir maudit", "Une rumeur, un testament et un propriétaire qui paie pour un rapport sérieux.", [1, 3], [0.45, "courage"],
    ["À trois heures du matin, un rideau bouge sans vent et une voix murmure ton prénom. Tu fais ton rapport avec dignité.", { $: "s0.3", repute: 3, P: [3, 3, 4, 3], flag: { fant_manoir: 5 } }],
    ["Une nuit sans bruit et trois mauvaises heures de sommeil sur un fauteuil. Ton rapport est maigre.", { $: "s0.1", P: [1, 1, 0, 2] }],
    ["Tu fuis à quatre heures du matin en pyjama, pieds nus dans la boue. Le propriétaire te réclame ses clés.", { $: "-s0.05", bonheur: -4, P: [-1, 0, -2, 3] }]);
  t("fantome_ami", "🫂", "Faire la paix avec un esprit tenace", "Un fantôme réclame sa place au salon d'un couple. Il n'est pas méchant, seulement bavard.", [1, 3], [0.5, "bonte"],
    ["Tu négocies un partage des pièces avec le spectre. Le couple l'invite le dimanche et le fantôme s'apaise.", { bonte: 2, bonheur: 4, P: [3, 3, 4, 0] }],
    ["Tu l'écoutes quatre heures. Il s'en va content, les voisins aussi.", { $: "s0.1", P: [2, 2, 2, 1] }],
    ["Il se vexe et casse le service en porcelaine. Tu rembourses le couple, avec les excuses du revenant.", { $: "-s0.08", bonheur: -3, P: [0, 0, -1, 2] }]);
  t("canular", "🎭", "Démasquer un canular", "Le propriétaire d'une auberge truque ses fantômes avec des enceintes cachées pour attirer des touristes.", [1, 3], [0.55, "honnete"],
    ["Tu prouves le montage et l'auberge change de formule. La presse apprécie ton honnêteté.", { honnete: 3, repute: 3, P: [3, 2, 4, 1] }],
    ["Tu le laisses faire contre une commission. L'auberge prospère et ton rapport tait des détails.", { $: "s0.2", honnete: -3, P: [0, 1, 0, 2], flag: { fant_complice: 6 } }],
    ["Le propriétaire t'agresse en pleine nuit avec un drap. Tu t'en sors avec une belle chute.", { sante: -3, P: [1, 0, 0, 3] }]);
  t("tele_reportage", "📺", "Tourner un reportage télévisé en direct", "Une chaîne installe ses caméras dans un château. Tu as quatre heures pour provoquer un phénomène.", [1, 3], [0.4, "charme"],
    ["À vingt-deux heures, une porte claque devant les caméras. Le direct bat des records d'audience.", { $: "s0.4", repute: 5, P: [3, 4, 6, 2], flag: { fant_direct: 6 } }],
    ["Quatre heures sans rien. L'animateur meuble habilement et l'audience s'en contente.", { $: "s0.12", P: [1, 2, 1, 1] }],
    ["On te voit agiter un fil devant la caméra. La séquence devient la blague de l'année.", { repute: -5, bonheur: -5, P: [0, -1, -5, 3] }]);
  t("exorcisme", "✝️", "Procéder à un exorcisme", "Un prêtre refuse, une famille supplie, et un esprit de boulanger refuse de quitter sa cuisine.", [2, 3], [0.45, "courage"],
    ["Après trois heures de prières, de sel et de pain frais, l'esprit consent à partir. Il laisse une odeur de croissant.", { $: "s0.3", repute: 4, P: [4, 3, 5, 2] }],
    ["L'esprit s'en va à moitié. La famille garde un voisin fantomatique mais discret.", { $: "s0.12", P: [2, 1, 1, 2] }],
    ["L'esprit se vexe et fait tomber la vaisselle sur ta tête. Séance annulée, pansement.", { sante: -3, bonheur: -3, P: [0, 0, -1, 3] }]);
  t("association", "🤝", "Fonder une association de chasseurs", "Une dizaine de passionnés veulent un lieu de réunion, un forum et des sorties régulières.", [1, 3], [0.5, "sociable"],
    ["L'association devient le rendez-vous des curieux. Tu trouves des collègues, des témoignages et des clients.", { $: "s0.15", bonheur: 5, P: [3, 5, 3, 0], flag: { fant_asso: 6 } }],
    ["L'association vit sur cinq fidèles. Les réunions tournent à la soupe populaire.", { bonheur: 2, P: [1, 2, 0, 0] }],
    ["Deux membres se disputent la direction et partent avec le fichier. L'association se disloque.", { bonheur: -4, P: [0, -2, -1, 2] }]);
  t("hante_ta_maison", "🏠", "Découvrir un fantôme chez toi", "Après des années à chasser, un spectre s'installe dans ta propre cuisine. Il est très curieux de ton travail.", [2, 3], [0.55, "courage"],
    ["Tu le prends en copain et il devient un conseiller. Il te souffle des adresses de maisons à visiter.", { bonheur: 6, P: [4, 3, 3, 0], flag: { fant_ami: 8 } }],
    ["Tu le tolères en négociant des horaires. La paix revient peu à peu.", { bonheur: 2, P: [2, 0, 0, 1] }],
    ["Il te réveille chaque nuit à trois heures. Tu dors mal et lui parles de moins en moins poliment.", { sante: -4, bonheur: -4, P: [0, 0, 0, 4] }]);
  t("legende_manoir", "🏰", "Acheter le manoir le plus hanté du pays", "Les fantômes y sont nombreux, bavards et territoriaux. Le prix est ridicule, par bonheur.", [3, 3], [0.5, "ambition"],
    ["Tu transformes le manoir en maison d'hôtes pour visiteurs curieux. Les fantômes y font des animations.", { $: "s0.7", repute: 6, bonheur: 6, P: [3, 5, 7, 1], promote: true }],
    ["Tu rénoves à moitié et gardes la maison pour toi. Les esprits te laissent une aile.", { $: "-s0.1", bonheur: 5, P: [2, 1, 3, 1] }],
    ["Une vieille querelle entre deux fantômes provoque un incendie. Le manoir brûle.", { $: "-s0.4", bonheur: -6, P: [-1, -1, -2, 3] }]);
}

// ---------- Dressage de licornes ----------
{
  const t = M("dresseur_licornes");
  t("premiere_corne", "🦄", "Brosser ta première licorne", "Elle a dix ans, un pelage couleur d'aube et un caractère d'artiste.", [0, 1], [0.55, "bonte"],
    ["Elle pose son museau sur ton épaule. Les palefreniers disent qu'elle ne le fait jamais.", { bonheur: 4, P: [3, 2, 2, 0], flag: { lic_lien: 5 } }],
    ["Elle te tolère. Tu apprends à lire ses oreilles, un ennui à la fois.", { P: [2, 1, 0, 0] }],
    ["Elle te soulève d'un coup de corne et te dépose dans l'abreuvoir. Les palefreniers rient sous cape.", { bonheur: -2, sante: -1, P: [0, 0, -1, 1] }]);
  t("corne_polir", "✨", "Polir une corne sans la vexer", "Une corne se polit à la main, au chiffon de soie, en chantant. Elle déteste le chant faux.", [0, 2], [0.5, "creatif"],
    ["Ta berceuse est juste. La corne brille comme un diamant et la licorne s'endort.", { P: [3, 1, 1, 0] }],
    ["Tu poursuis le polissage en silence. Elle le tolère, sans plus.", { P: [1, 0, 0, 0] }],
    ["Tu chantes faux et elle te lance un regard glacial. La corne reste terne trois semaines.", { bonheur: -2, P: [0, 0, -1, 1] }]);
  t("dressage_cirque", "🎪", "Préparer la parade royale", "Dix licornes, dix cavaliers, un défilé de cinquante mètres devant le roi et la presse.", [1, 3], [0.5, "creatif"],
    ["La parade est un chef-d'œuvre. Le roi se lève et les licornes saluent d'un même mouvement.", { $: "s0.3", repute: 5, P: [4, 4, 6, 1], flag: { lic_parade: 6 } }],
    ["La parade se passe correctement. Une licorne dévie du protocole pour manger une fleur.", { $: "s0.1", P: [2, 2, 1, 1] }],
    ["Deux licornes se disputent le même rang et les cavaliers finissent au sol. La presse est ravie.", { repute: -3, bonheur: -3, P: [0, -1, -3, 3] }]);
  t("licorne_malade", "🌡️", "Soigner une licorne malade", "Une jument d'argent ne mange plus. Le vétérinaire du palais hausse les épaules.", [1, 3], [0.5, "bonte"],
    ["Tu passes trois nuits à son chevet avec des herbes de lune. Elle guérit et te suit partout désormais.", { bonte: 2, bonheur: 5, P: [3, 3, 3, 1], flag: { lic_lien: 5 } }],
    ["Tu appelles un confrère de la montagne. Elle se remet sans éclat.", { $: "-s0.05", P: [1, 2, 1, 1] }],
    ["Elle s'éteint un matin de brume. Tu reçois un regard sombre de l'écurie entière.", { bonheur: -8, P: [-1, 0, -2, 3] }]);
  t("licorne_sauvage", "🌲", "Apprivoiser une licorne sauvage", "Un mâle blanc, pas ferré, vu dans la forêt à la tombée de la nuit.", [1, 3], [0.4, "courage"],
    ["Tu attends sept nuits et il vient manger dans ta main. Il te suit jusqu'à l'écurie, avec dignité.", { $: "s0.2", repute: 4, bonheur: 5, P: [4, 3, 5, 2], flag: { lic_sauvage: 6 } }],
    ["Il s'approche, regarde, repart. Tu notes que patience et poésie ne suffisent pas toujours.", { P: [2, 1, 0, 1] }],
    ["Il t'encorne légèrement l'épaule et disparaît. Tu rentres boiteux, humilié.", { sante: -5, bonheur: -3, P: [0, 0, -1, 3] }]);
  t("concours_corne", "🏅", "Présenter une licorne au grand concours", "Les juges notent la corne, le port, la crinière et l'intelligence dans les yeux.", [1, 3], [0.45, "charme"],
    ["La licorne remporte le premier prix. Le jury loue la complicité entre elle et toi.", { $: "s0.4", repute: 5, bonheur: 5, P: [3, 4, 6, 1] }],
    ["Troisième place, la crinière était trop sage. Tu repars content.", { $: "s0.1", P: [2, 2, 2, 1] }],
    ["La licorne refuse d'avancer devant le jury et mange la couronne de la présidente. Disqualification.", { repute: -3, bonheur: -4, P: [0, -1, -3, 3] }], { req: "lic_lien", w: 8 });
  t("cour_royale", "👑", "Obtenir la confiance d'un souverain", "Le roi veut une licorne pour sa fille. Le choix de l'animal te revient.", [2, 3], [0.5, "prudent"],
    ["Tu choisis un jeune mâle doux et la princesse l'adore. Le roi te nomme maître écuyer.", { $: "s0.5", repute: 5, P: [3, 5, 6, 1], promote: true }],
    ["Tu proposes une jument âgée et sage. La princesse la trouve ennuyeuse.", { $: "s0.2", P: [2, 3, 2, 1] }],
    ["Tu offres une licorne vive et la princesse tombe dans les roses. Le roi est furieux.", { repute: -4, bonheur: -4, P: [0, -1, -3, 4] }], { req: "lic_parade", w: 8 });
  t("braconniers", "🏹", "Défendre les licornes contre des braconniers", "Des étrangers cherchent des cornes à vendre au marché noir. Ils viennent la nuit.", [1, 3], [0.5, "courage"],
    ["Tu rassembles les palefreniers et les chassez à la fourche. Le roi te félicite et double la garde.", { honnete: 2, repute: 4, P: [3, 4, 5, 3] }],
    ["Tu les fais arrêter par la garde royale. Le procès dure un an, sans éclat.", { P: [1, 2, 2, 2] }],
    ["Une licorne est blessée. Tu t'en veux de ne pas avoir veillé plus tôt.", { bonheur: -6, P: [0, 0, -1, 3] }]);
  t("poulain", "🍼", "Accueillir un poulain licorne", "Une naissance par nuit d'orage, un poulain tremblant, une écurie entière qui retient son souffle.", [1, 3], [0.55, "bonte"],
    ["Le poulain naît sans encombre et tète en dix minutes. L'écurie fête l'heureux événement jusqu'à l'aube.", { bonheur: 7, P: [3, 4, 4, -1], flag: { lic_lien: 5 } }], null,
    ["La mise bas est difficile, il faut l'aide du vétérinaire. Le poulain et la jument survivent de justesse.", { $: "-s0.05", bonheur: -2, P: [1, 1, 1, 3] }]);
  t("grande_ecurie", "🏇", "Prendre la tête de la grande écurie", "Le roi cherche un successeur au vieux maître. Il te propose les clés des cinquante boxes.", [3, 3], [0.55, "prudent"],
    ["Tu organises l'écurie avec bienveillance et rigueur. Les licornes semblent plus heureuses.", { $: "s0.4", repute: 5, bonheur: 6, P: [3, 5, 7, 1], promote: true }], null,
    ["Les anciens palefreniers te détestent et deux licornes sont mal soignées. Tu perds le contrôle.", { bonheur: -5, P: [-1, -2, -3, 4] }]);
}

// ---------- Sculpture de beurre ----------
{
  const t = M("sculpteur_beurre");
  t("temperature", "🌡️", "Maîtriser la température de l'atelier", "Le beurre fond à vingt-deux degrés et se casse à quatre. La fenêtre de travail est étroite.", [0, 1], [0.5, "prudent"],
    ["Tu règles la chambre froide à seize degrés pile. Ta première rose tient dix jours.", { P: [3, 1, 1, 0], flag: { beu_froid: 4 } }],
    ["Tu sculptes en grelottant avec des gants. Le résultat est correct.", { sante: -1, P: [2, 0, 0, 1] }],
    ["Un coup de chaud et ton lapin s'affaisse sur la table. Le client demande un remboursement.", { $: "-s0.05", bonheur: -3, P: [0, 0, -1, 1] }]);
  t("concours_regional", "🏆", "Participer au concours régional de beurre", "Dix sculpteurs, une chambre froide commune, deux jours pour terminer une pièce de quarante kilos.", [0, 2], [0.45, "creatif"],
    ["Ta vache grandeur nature fait sensation. Le jury te donne le premier prix et un jambon.", { $: "s0.2", repute: 3, P: [4, 3, 4, 1], flag: { beu_prix: 5 } }],
    ["Tu termines quatrième avec un coq honnête. Tu gagnes un pot de beurre salé.", { $: "s0.03", P: [2, 2, 1, 1] }],
    ["Ta sculpture s'effondre à la veille du jugement. Tu bois un lait chaud en larmes.", { bonheur: -5, P: [0, 0, -2, 2] }]);
  t("buffet_mariage", "💒", "Réaliser la pièce montée d'un buffet de mariage", "Un cygne de beurre de soixante centimètres qui doit tenir cinq heures sous des lustres tièdes.", [1, 3], [0.5, "prudent"],
    ["Le cygne tient jusqu'au gâteau et les invités se photographient avec lui. La mariée pleure de joie.", { $: "s0.2", bonheur: 3, P: [3, 3, 3, 1] }],
    ["Le cygne perd un cou vers la fin. Un invité prétend que c'est mieux ainsi.", { $: "s0.08", P: [1, 1, 0, 2] }],
    ["Le cygne fond en plein discours du père. La salle a un instant de silence, puis éclate de rire.", { bonheur: -3, repute: -2, P: [0, 0, -2, 2] }]);
  t("fournisseur_beurre", "🧈", "Choisir ton beurre", "Un beurre fermier mou, un beurre d'industrie dur, un beurre d'alpage qui coûte le double.", [0, 3], [0.5, "creatif"],
    ["Tu retiens le beurre d'alpage. La texture est idéale et ta sculpture devient plus fine.", { $: "-s0.04", P: [4, 1, 2, 0] }],
    ["Tu prends le beurre d'industrie, correct et peu cher. Personne ne remarque.", { P: [1, 0, 0, 0] }],
    ["Tu choisis le beurre fermier, trop mou. Ta pièce se déforme avant la fin du travail.", { $: "-s0.03", bonheur: -2, P: [0, 0, -1, 1] }]);
  t("commande_hotel", "🏨", "Livrer une sculpture à un grand hôtel", "Un palace commande une réplique de sa façade en beurre. Il y aura cent invités et un ministre.", [1, 3], [0.45, "ambition"],
    ["La façade en beurre fait le tour des gazettes. Le palace te signe un contrat annuel.", { $: "s0.5", repute: 4, P: [3, 4, 5, 2], flag: { beu_palace: 6 } }],
    ["La façade est jolie mais a perdu une tourelle. Le directeur demande à ne pas en parler.", { $: "s0.2", P: [2, 2, 1, 2] }],
    ["Une panne de climatisation transforme la façade en flaque. Le directeur te fait payer la serpillière.", { $: "-s0.15", repute: -3, bonheur: -5, P: [0, -1, -3, 3] }]);
  t("record", "🥇", "Tenter un record du monde de sculpture", "Une tonne de beurre, un entrepôt réfrigéré et deux semaines d'efforts à plusieurs.", [2, 3], [0.4, "ambition"],
    ["Ta statue de trois mètres bat le record et les téléspectateurs t'applaudissent. Tu entres au livre des records.", { $: "s0.3", repute: 6, bonheur: 6, P: [4, 5, 7, 2] }],
    ["Tu tiens quatre jours et la statue se tasse. Tu rates le record de peu.", { $: "-s0.05", bonheur: -2, P: [2, 3, 2, 2] }],
    ["La structure intérieure cède et la tête de la statue s'écrase sur un journaliste. Excuses et remboursement.", { $: "-s0.15", repute: -3, bonheur: -4, P: [0, -1, -2, 4] }]);
  t("allergie", "🤧", "Gérer une allergie aux produits laitiers", "Tes doigts gonflent et tes yeux rougissent. Le médecin parle de se reconvertir dans la pierre.", [1, 3], [0.5, "prudent"],
    ["Tu changes de gants, de protocole et de ventilation. L'allergie se calme et tu continues avec précaution.", { sante: 2, P: [2, 0, 1, 1] }],
    ["Tu prends des antihistaminiques et sculptes avec un masque. Ça passe, avec de la fatigue.", { sante: -2, P: [1, 0, 0, 3] }],
    ["Tu persistes sans protection. Une crise t'envoie aux urgences devant les invités d'un banquet.", { sante: -7, bonheur: -5, P: [-1, 0, -2, 4] }]);
  t("concurrent_marbre", "🪨", "Répondre aux moqueries d'un sculpteur de marbre", "Il dit que le beurre n'est pas de l'art, qu'il n'y a pas de postérité dans une chose qui fond.", [1, 3], [0.55, "creatif"],
    ["Tu invites le sculpteur à l'atelier et lui apprends à fendre une plaque. Il repart converti et muet d'admiration.", { repute: 3, bonheur: 3, P: [3, 3, 4, 0] }],
    ["Tu hausses les épaules. La beauté qui s'efface est aussi une beauté.", { bonheur: 2, P: [1, 0, 1, 0] }],
    ["Tu te laisses piquer et lui offres un défi. Il perd, mais la presse se moque de vous deux.", { repute: -2, P: [0, 0, -1, 2] }]);
  t("exposition_froid", "❄️", "Monter une exposition dans un hangar frigorifique", "Quarante sculptures, des visiteurs en manteau et une chaleur à tenir à quinze degrés.", [2, 3], [0.5, "ambition"],
    ["L'exposition est un événement. Les visiteurs font la queue dehors et la mairie t'offre un prix.", { $: "s0.4", repute: 5, P: [3, 5, 6, 1], flag: { beu_expo: 6 } }],
    ["L'exposition est calme. Quelques journalistes frigorifiés écrivent des articles chaleureux.", { $: "s0.1", P: [2, 3, 2, 1] }],
    ["Le compresseur lâche pendant le week-end. Quarante sculptures en flaques et un hangar en crème.", { $: "-s0.25", bonheur: -6, P: [-1, -1, -2, 4] }]);
  t("maitre_buffet", "👑", "Réaliser le buffet royal", "Une réception d'État, deux cents invités, et un chef de protocole qui chronomètre.", [3, 3], [0.5, "creatif"],
    ["Ton buffet est cité dans toute la presse. Le chef d'État t'adresse un mot personnel.", { $: "s0.5", repute: 7, bonheur: 7, P: [4, 5, 9, 2], promote: true }],
    ["Le buffet est impeccable et personne ne le remarque, ce qui est le plus beau compliment du protocole.", { $: "s0.3", P: [2, 3, 3, 1] }],
    ["Un diplomate pose son manteau sur une licorne de beurre. Tu lèves les yeux au ciel et rattrapes ce que tu peux.", { $: "s0.1", bonheur: -2, P: [1, 1, 0, 2] }]);
}

// ---------- Communication avec les animaux ----------
{
  const t = M("traducteur_chats");
  t("premier_miaou", "🐱", "Traduire ton premier miaulement", "Une dame veut savoir pourquoi son chat refuse la nouvelle gamelle et la regarde fixement.", [0, 1], [0.5, "creatif"],
    ["Tu comprends qu'il déteste la couleur de la gamelle et réclame l'ancienne. La dame t'adopte comme conseiller.", { $: "s0.08", bonheur: 3, P: [3, 3, 3, 0], flag: { chat_cliente: 4 } }],
    ["Tu proposes quelque chose de vague, le chat bâille. La dame sourit.", { $: "s0.03", P: [1, 1, 0, 0] }],
    ["Tu traduis une insulte. La dame en reste interdite, le chat regarde au loin.", { repute: -2, bonheur: -2, P: [0, 0, -1, 1] }]);
  t("dictionnaire", "📖", "Dresser ton dictionnaire des miaulements", "Trois cents sons, quarante intonations, des centaines d'heures d'écoute et de notes.", [0, 3], [0.45, "creatif"],
    ["Ton dictionnaire devient une référence. Tu découvres que les chats parlent surtout de nourriture et d'orgueil.", { $: "s0.1", P: [5, 2, 3, 0], flag: { chat_dico: 6 } }],
    ["Tu avances lentement. Chaque chat a son accent, ce qui complique tout.", { P: [2, 0, 0, 1] }],
    ["Tu te perds dans les variantes et finis par traduire les ronrons en recettes. Ton dictionnaire est inutilisable.", { bonheur: -3, P: [0, 0, -1, 1] }]);
  t("chien_jaloux", "🐕", "Démêler une querelle chien et chat", "Un teckel et un maine coon se disputent le canapé depuis un an. Le couple propriétaire est à bout.", [1, 3], [0.5, "bonte"],
    ["Tu organises un partage de coussin et un jour sur deux. La paix revient et le couple te paie en croquettes de luxe.", { $: "s0.15", bonheur: 3, P: [3, 3, 3, 0] }],
    ["Tu obtiens une trêve fragile. La querelle reprend deux mois plus tard.", { $: "s0.05", P: [1, 1, 0, 1] }],
    ["Tu traduis tout trop fidèlement. Les deux animaux se jettent sur toi, la dispute s'aggrave.", { sante: -2, bonheur: -3, P: [0, 0, -2, 2] }]);
  t("chat_celebre", "😸", "Traduire le chat d'une célébrité", "Un chat d'influenceur, un million d'abonnés, un monologue de trois minutes à traduire pour la presse.", [1, 3], [0.4, "charme"],
    ["La vidéo explose. Tes sous-titres sont repris partout et le chat est ravi.", { $: "s0.4", repute: 4, P: [3, 5, 6, 1], flag: { chat_star: 6 } }],
    ["Le chat se montre peu loquace. Ta traduction est creuse mais aimable.", { $: "s0.1", P: [1, 2, 1, 1] }],
    ["Le chat griffe l'influenceur en direct. Les fans t'accusent d'avoir mal traduit.", { repute: -3, bonheur: -3, P: [0, 0, -3, 3] }]);
  t("alerte_chat", "🔔", "Comprendre un avertissement", "Un chat hurle chaque nuit devant une porte. Tu comprends qu'il parle d'un danger.", [1, 3], [0.5, "courage"],
    ["Tu persuades la famille de vérifier. Une fuite de gaz est découverte et l'immeuble est évacué à temps.", { honnete: 2, repute: 5, bonheur: 5, P: [3, 4, 6, 3], pub: "📣 $nom comprend l'alerte d'un chat qui sauve un immeuble." }],
    ["Tu alertes la propriétaire, qui ne te croit pas. Le chat a raison, mais il est trop tard pour en tirer fierté.", { repute: -1, P: [1, 1, 0, 2] }],
    ["Tu ne comprends pas le sens de l'alerte. Un problème de plomberie fait un dégât des eaux.", { bonheur: -3, P: [0, 0, -1, 2] }]);
  t("consultation_ia", "🤖", "Faire face à un logiciel de traduction", "Une application promet de traduire tous les chats pour cinq euros par mois.", [1, 3], [0.5, "ambition"],
    ["Tu testes l'application, trouves ses erreurs et publies une comparaison. Les clients reviennent à toi.", { $: "s0.15", repute: 3, P: [3, 2, 4, 1] }],
    ["Tu ignores. L'application plafonne vite et les propriétaires reviennent.", { P: [1, 1, 0, 1] }],
    ["L'application est meilleure que prévu et te prend la moitié de tes clients.", { $: "-s0.2", bonheur: -4, P: [-1, -1, -2, 3] }]);
  t("conference_animaux", "🎤", "Donner une conférence", "Un congrès de vétérinaires t'invite à parler de la communication féline. L'assistance est sceptique.", [1, 3], [0.45, "charme"],
    ["Ta démonstration en direct avec un chat de la salle emporte la conviction. Les vétérinaires t'ovationnent.", { $: "s0.25", repute: 4, P: [3, 4, 5, 1] }],
    ["La salle écoute poliment et pose des questions techniques. Tu t'en sors.", { $: "s0.08", P: [2, 2, 1, 1] }],
    ["Le chat de la démonstration refuse de collaborer et s'endort. La salle ricane.", { repute: -3, bonheur: -3, P: [0, 0, -2, 2] }]);
  t("autres_animaux", "🦜", "Élargir aux autres animaux", "Un perroquet, un furet, un cochon d'Inde réclament eux aussi un interprète.", [1, 3], [0.5, "creatif"],
    ["Tu apprends vite les nuances et ta clientèle triple. Le perroquet devient ton assistant.", { $: "s0.25", bonheur: 4, P: [4, 4, 3, 0], flag: { chat_zoo: 5 } }],
    ["Tu te trompes de rôle entre un furet et un hamster. Tu rattrapes l'erreur dans la semaine.", { P: [2, 1, 0, 1] }],
    ["Le perroquet répète tes erreurs devant les clients. Tu en rougis.", { repute: -2, bonheur: -2, P: [0, 0, -2, 1] }]);
  t("conseiller_stars", "🎬", "Devenir le conseiller d'un chat de cinéma", "Un chat vedette de film refuse de jouer sa scène. Le réalisateur compte sur toi.", [2, 2], [0.5, "charme"],
    ["Tu obtiens la scène en promettant des sardines et du respect. Le chat reçoit un prix d'interprétation.", { $: "s0.5", repute: 6, P: [3, 5, 7, 2], promote: true }], null,
    ["Le chat prend ton conseil pour une insulte et quitte le plateau. Le film perd deux semaines.", { $: "-s0.1", repute: -3, bonheur: -3, P: [0, -1, -3, 3] }], { req: "chat_star", w: 7 });
  t("dernier_ronron", "🕊️", "Accompagner un vieux chat", "Un vieux chat de dix-neuf ans veut dire adieu à sa famille. Tu es la seule à pouvoir l'écouter.", [1, 3], [0.7, "bonte"],
    ["Tu transmets ses mots avec douceur. La famille pleure, rit, et garde cette heure comme un trésor.", { bonte: 3, bonheur: 5, P: [3, 4, 4, -1] }], null,
    ["Les mots te manquent. Tu te contentes de tenir la main de la fillette qui pleure.", { bonheur: 1, P: [1, 2, 1, 0] }]);
}

// ---------- Médiums de télévision ----------
{
  const t = M("medium_tele");
  t("plateau_premiere", "🔮", "Prédire en direct pour la première fois", "Une animatrice sceptique, un public de plateau et un cadre sur lequel tu dois avoir l'air inspiré.", [0, 1], [0.5, "charme"],
    ["Tu devines le prénom du frère d'un spectateur et l'émission sourit. Tu es réinvité la semaine suivante.", { $: "s0.12", repute: 2, P: [3, 3, 3, 1], flag: { mtv_plateau: 4 } }],
    ["Tu proposes des visions floues. Le public applaudit poliment.", { P: [1, 1, 0, 1] }],
    ["Tu prédis un mariage à une dame veuve. Elle fond en larmes en direct. La régie coupe à la pub.", { repute: -3, bonheur: -4, P: [0, 0, -2, 3] }]);
  t("fiche_regie", "📎", "Utiliser les fiches de la régie", "Un assistant te glisse des informations sur les invités avant l'émission. C'est interdit, mais efficace.", [0, 2], [0.5, "honnete"],
    ["Tu refuses poliment. Tes visions sont plus modestes, mais personne ne peut te reprocher quoi que ce soit.", { honnete: 3, P: [1, 1, 2, -1] }],
    ["Tu glisses la fiche dans ta poche et tu t'en sers à moitié. L'effet est saisissant.", { $: "s0.1", honnete: -2, P: [1, 2, 1, 2], flag: { mtv_triche: 6 } }],
    ["Un journaliste filme les fiches dans ta main. Le scandale éclate au journal du soir.", { $: "-s0.15", honnete: -3, repute: -6, P: [-2, -2, -6, 5], flag: { mtv_triche: 6, mtv_scandale: 6 } }]);
  t("audience_prime", "📈", "Tenir un prime time", "Trois heures d'émission, quatre millions de téléspectateurs et un décor qui tourne autour de toi.", [1, 2], [0.45, "charme"],
    ["Le prime time bat tous les records de la saison. Les annonceurs font la queue.", { $: "s0.5", repute: 4, P: [2, 4, 6, 2], flag: { mtv_prime: 6 } }],
    ["L'audience est correcte mais en baisse. Le producteur te recommande de changer de coiffure.", { $: "s0.12", P: [1, 2, 1, 2] }],
    ["Une vision ratée en direct déclenche une avalanche de railleries. L'audience chute de moitié.", { $: "-s0.1", repute: -4, bonheur: -4, P: [0, -1, -4, 4] }]);
  t("rivale", "⚔️", "Défier une rivale d'une autre chaîne", "La médium vedette de la chaîne concurrente propose un face à face. Les audiences s'enflamment.", [1, 2], [0.5, "courage"],
    ["Tu gagnes le face à face avec une prédiction que le lendemain confirme. Ta rivale se tait.", { $: "s0.3", repute: 5, P: [2, 3, 6, 3] }],
    ["Match nul, applaudissements polis, retour à la pub.", { $: "s0.08", P: [1, 1, 1, 2] }],
    ["Elle te prend de vitesse et dévoile l'un de tes trucs. La presse s'en donne à cœur joie.", { repute: -5, bonheur: -5, P: [-1, -1, -5, 4] }]);
  t("fausse_prophetie", "⚠️", "Assumer une prédiction ratée", "Tu as annoncé la victoire d'un candidat, il perd largement. Les réseaux sociaux se déchaînent.", [1, 2], [0.5, "honnete"],
    ["Tu admets l'erreur avec humour. Le public te pardonne et les audiences ne bougent pas.", { honnete: 3, repute: 1, P: [1, 1, 1, 1] }],
    ["Tu changes de sujet. L'erreur est vite oubliée par un nouveau scandale.", { P: [0, 0, -1, 2] }],
    ["Tu prétends avoir été mal compris. L'extrait de ta prédiction, remonté en boucle, ruine ta crédibilité.", { repute: -5, honnete: -3, P: [-1, -1, -5, 4] }]);
  t("cliente_en_deuil", "🕯️", "Recevoir une personne en deuil", "Une femme est venue avec la photo de son fils. Elle attend un message de l'au-delà.", [0, 2], [0.55, "bonte"],
    ["Tu lui dis que tu ne peux pas promettre d'entendre son fils, mais tu lui proposes de te parler de lui. Elle pleure et te remercie.", { bonte: 3, honnete: 2, bonheur: 4, P: [2, 3, 3, -1] }],
    ["Tu improvises quelques phrases rassurantes. Elle repart mi-soulagée, mi-troublée.", { $: "s0.05", P: [0, 0, 0, 2] }],
    ["Tu joues le grand jeu et elle te croit mot à mot. Elle revient te voir chaque semaine et se ruine.", { $: "s0.2", bonte: -3, honnete: -3, bonheur: -5, P: [-1, 0, -3, 4] }]);
  t("magazine_une", "📖", "Faire la une d'un magazine", "Un hebdomadaire consacre sa couverture aux médiums qui ont raison. Tu es en première ligne.", [1, 2], [0.5, "charme"],
    ["La une est un succès. Ton nom devient un mot de passe dans les dîners.", { $: "s0.25", repute: 4, P: [2, 4, 5, 1] }],
    ["L'article est neutre. Tu es cité deuxième derrière un confrère.", { $: "s0.05", P: [1, 1, 1, 0] }],
    ["Le magazine publie une enquête cruelle sur ton passé de vendeur d'aspirateurs. La semaine est longue.", { repute: -4, bonheur: -4, P: [0, -1, -4, 3] }]);
  t("fan_inquiet", "😰", "Calmer un fan dépendant de tes prédictions", "Un homme ne prend plus aucune décision sans t'appeler. Il envoie des messages la nuit.", [0, 2], [0.55, "bonte"],
    ["Tu lui conseilles de consulter un spécialiste. Il le fait, te remercie et reprend sa vie en main.", { bonte: 2, bonheur: 3, P: [1, 2, 2, 0] }],
    ["Tu changes de numéro. Il te retrouve et recommence deux mois plus tard.", { P: [0, 0, 0, 3] }],
    ["Tu lui donnes des conseils que tu inventes. Il perd son emploi en suivant l'un d'eux.", { bonte: -3, repute: -3, bonheur: -5, P: [-1, 0, -3, 4] }]);
  t("tournee_theatres", "🎭", "Partir en tournée de théâtres", "Trente villes, une salle par soir et des spectateurs qui paient pour sourire d'avance.", [1, 2], [0.5, "sociable"],
    ["Les salles sont combles et la tournée prolongée. Tu gagnes une fortune et quelques amis.", { $: "s0.5", bonheur: 3, P: [2, 4, 4, 2] }],
    ["La tournée est honnête. Tu reconnais des visages d'un soir à l'autre.", { $: "s0.15", P: [1, 3, 1, 2] }],
    ["Un spectateur te défie de démontrer tes dons et la salle le soutient. Tu quittes la scène sous les huées.", { repute: -4, bonheur: -5, P: [0, -1, -4, 4] }]);
  t("prophete_prime_time", "🌟", "Devenir la prophète du prime time", "La chaîne te donne ta propre émission du dimanche soir. L'équipe de production t'entoure comme une reine.", [2, 2], [0.5, "ambition"],
    ["Ton émission est le rendez-vous du dimanche. Les annonceurs te surnomment « la valeur sûre ».", { $: "s0.7", repute: 6, bonheur: 5, P: [2, 5, 8, 3], promote: true }],
    ["L'émission tient, sans éclat. La chaîne la prolonge un an à la fois.", { $: "s0.25", P: [1, 3, 2, 3] }],
    ["Un confrère révèle tes méthodes. L'émission est suspendue en urgence.", { $: "-s0.2", repute: -6, bonheur: -6, P: [-2, -2, -6, 5] }], { req: "mtv_prime", w: 7 });
  t("retraite_etoiles", "🌙", "Dire adieu à l'antenne", "Tu choisis de te retirer en pleine gloire, ou de t'accrocher.", [2, 2], [0.55, "prudent"],
    ["Tu fais un dernier direct sobre et émouvant. Le public te regrette et ta légende se fige.", { bonheur: 7, repute: 4, P: [1, 2, 5, -3] }], null,
    ["Tu restes un an de trop et l'audience fond. On te remercie sans cérémonie.", { bonheur: -4, P: [-1, -1, -3, 2] }], { w: 5 });
}

// ---------- Photographes de people ----------
{
  const t = M("paparazzi");
  t("planque_nuit", "🌃", "Faire ta première planque", "Une nuit dans une voiture garée devant un restaurant branché, un appareil sur les genoux.", [0, 1], [0.5, "courage"],
    ["À deux heures du matin, une actrice sort avec un acteur marié. Tu prends la photo, tu sors de la voiture avec le cœur battant.", { $: "s0.25", P: [3, 2, 2, 3], flag: { pap_scoop: 5 } }],
    ["Une nuit blanche, trois photos floues de personnes anonymes et un mal de dos.", { sante: -1, P: [1, 0, 0, 2] }],
    ["Un vigile te repère, te colle contre la voiture et efface ta carte. Tu pars avec un hématome.", { sante: -3, bonheur: -3, P: [0, 0, -1, 3] }]);
  t("agence_vente", "💶", "Vendre ta photo à une agence", "Trois agences se disputent la photo. Chacune propose des conditions très différentes.", [0, 2], [0.5, "prudent"],
    ["Tu mets les enchères en route. La photo part pour un chiffre à quatre zéros.", { $: "s0.4", P: [2, 3, 2, 2] }],
    ["Tu vends rapidement, sans négocier. Le montant est correct et l'agence plus fidèle.", { $: "s0.15", P: [1, 2, 1, 1] }],
    ["Tu te fais doubler, une autre agence publie un cliché presque identique. Tu touches la moitié.", { $: "s0.05", bonheur: -3, P: [0, -1, -1, 2] }], { req: "pap_scoop", w: 8 });
  t("vie_privee", "🚪", "Choisir ce qu'il faut publier", "Une photo d'un homme politique avec un enfant malade. Elle n'a rien de scandaleux, elle est seulement très humaine.", [0, 2], [0.55, "honnete"],
    ["Tu choisis de ne pas la vendre. La famille l'apprend, te remercie à demi-mot. Tu y gagnes en sérénité.", { honnete: 3, bonte: 2, bonheur: 3, P: [1, 2, 2, -1] }],
    ["Tu la vends sans légende scandaleuse. La photo est utilisée avec mesure.", { $: "s0.15", honnete: -1, P: [0, 1, 0, 2] }],
    ["Tu la vends pour le plus offrant qui l'accompagne d'un titre cruel. L'enfant est exposé et les lecteurs se fâchent.", { $: "s0.3", honnete: -4, bonte: -3, repute: -4, P: [-1, 0, -5, 5], flag: { pap_honte: 6 } }]);
  t("poursuite", "🏍️", "Poursuivre une voiture à moto", "Une célébrité fuit la presse en berline noire. Tu es le seul à la suivre dans les ruelles.", [1, 2], [0.45, "courage"],
    ["Tu prends la photo sans causer d'accident. La voiture s'arrête et la star te sourit, étonnamment.", { $: "s0.3", repute: 2, P: [3, 3, 3, 3] }],
    ["Tu perds la voiture dans un tunnel et rentres bredouille.", { P: [1, 0, 0, 2] }],
    ["Tu chutes dans un virage et ta moto glisse sous un camion. Tu en réchappes de peu.", { sante: -9, $: "-s0.1", bonheur: -5, P: [-1, 0, -1, 5] }]);
  t("proces_image", "⚖️", "Subir un procès pour atteinte à la vie privée", "Une actrice te poursuit. Son avocat est redouté. Tu as des clichés d'elle sur une plage privée.", [1, 2], [0.45, "prudent"],
    ["Ton avocat prouve que la plage était publique. Tu gagnes et l'actrice paie les frais.", { $: "s0.1", repute: 2, P: [1, 1, 2, 3] }],
    ["Un arrangement à l'amiable, une amende réduite, un engagement de ne plus la suivre.", { $: "-s0.1", P: [0, 0, 0, 3] }],
    ["Tu perds. Lourde amende, interdiction de photographier l'actrice pendant cinq ans.", { $: "-s0.4", repute: -3, bonheur: -5, P: [-1, -1, -3, 5], flag: { pap_honte: 6 } }]);
  t("vendre_secret", "🤐", "Vendre le silence plutôt que la photo", "Un acteur te propose un chèque pour que tu gardes pour toi une photo compromettante.", [1, 2], [0.5, "honnete"],
    ["Tu refuses de te laisser acheter et publies la photo. Le scandale est immense, ton agence te remercie.", { $: "s0.4", honnete: 1, repute: 2, P: [2, 2, 3, 4] }],
    ["Tu acceptes l'argent et gardes la photo. L'acteur t'a toujours en travers de la gorge.", { $: "s0.5", honnete: -3, P: [0, 1, -1, 2], flag: { pap_chantage: 6 } }],
    ["Tu acceptes l'argent puis tu revends la photo. L'acteur découvre la manœuvre et te poursuit pour chantage.", { $: "-s0.3", honnete: -5, repute: -6, P: [-2, -2, -6, 6], flag: { pap_chantage: 6 }, prison: 1 }], { w: 5 });
  t("scoop_mariage", "💍", "Obtenir les photos d'un mariage secret", "Un couple d'acteurs se marie en secret sur une île grecque. Tu loues une barque.", [1, 2], [0.45, "courage"],
    ["Tu obtiens trois clichés parfaits depuis la mer. Les magazines se les arrachent.", { $: "s0.6", repute: 3, P: [3, 3, 4, 3], flag: { pap_scoop: 5 } }],
    ["Un coup de vent chavire ta barque. Tu sauves ton appareil à la nage, perds le reste.", { $: "-s0.05", bonheur: -3, P: [0, 0, 0, 3] }],
    ["Le service d'ordre te repère et te force à jeter ta carte mémoire. Tu rentres furieux.", { bonheur: -4, P: [0, 0, -1, 3] }]);
  t("source_secrete", "🕵️", "Protéger une source", "Un employé d'hôtel te livre les emplois du temps des célébrités. Il craint d'être découvert.", [1, 2], [0.5, "honnete"],
    ["Tu protèges ton informateur même sous pression. Il te lègue des tuyaux pendant dix ans.", { honnete: 2, P: [2, 4, 3, 2], flag: { pap_source: 8 } }],
    ["Tu lâches un nom par maladresse. Il perd son emploi et se fâche.", { bonte: -2, P: [0, -1, -1, 3] }],
    ["Tu le vends à un concurrent qui le paie mieux. Il est renvoyé et te fait une réputation d'ordure.", { honnete: -4, repute: -3, P: [-1, -3, -4, 4] }]);
  t("harcelement_star", "🧱", "Répondre à une campagne contre les paparazzis", "Une pétition réclame l'interdiction des photographes devant les domiciles. Elle prend de l'ampleur.", [0, 2], [0.5, "prudent"],
    ["Tu t'engages à respecter une charte. Ton agence en fait un argument commercial.", { repute: 2, honnete: 2, P: [1, 2, 3, -1] }],
    ["Tu ne changes rien et gardes tes habitudes. La loi arrive.", { $: "-s0.05", P: [0, 0, 0, 3] }],
    ["Tu défies la pétition en publiant des photos choc. La campagne se retourne contre toi.", { repute: -4, bonheur: -3, P: [-1, -1, -4, 4] }]);
  t("incident_mort", "🚨", "Faire face à un drame provoqué par la course aux images", "Une célébrité a un accident en fuyant les photographes. La presse cherche des coupables.", [1, 2], [0.5, "honnete"],
    ["Tu témoignes sincèrement à la justice et quittes le métier pour un an. Ton honnêteté te vaut le respect.", { honnete: 4, bonheur: -3, repute: 2, P: [0, 1, 1, 2] }],
    ["Tu te caches derrière ton agence. L'affaire se règle sans toi, mais le malaise te poursuit.", { bonheur: -5, P: [-1, 0, -2, 3] }],
    ["Tu es inculpé de mise en danger d'autrui. Procès, amende et nom dans tous les journaux.", { $: "-s0.3", repute: -7, bonheur: -7, P: [-2, -2, -7, 6], prison: 1 }], { w: 4, req: "pap_honte" });
  t("roi_revelations", "👑", "Révéler le scandale de l'année", "Tu détiens la preuve d'une liaison qui peut faire tomber un ministre. Le journal te propose une enveloppe à six chiffres.", [2, 2], [0.45, "courage"],
    ["Le scandale fait chuter le ministre. Tu es salué comme un Pulitzer du caniveau.", { $: "s0.8", repute: 4, P: [3, 4, 7, 5], promote: true }],
    ["Le journal publie sans te mentionner. Tu touches ton enveloppe en silence.", { $: "s0.4", P: [1, 2, 2, 3] }],
    ["Le ministre prouve que la photo est un montage. Tu es poursuivi pour faux, avec ton nom en une.", { $: "-s0.5", repute: -8, bonheur: -8, P: [-3, -3, -8, 6] }]);
}

// ---------- Agent d'artistes ----------
{
  const t = M("agent_artistes");
  t("premier_client", "📇", "Signer ton premier artiste", "Un jeune chanteur de bar, une voix qui accroche et aucun carnet d'adresses.", [0, 1], [0.5, "charme"],
    ["Tu lui obtiens trois concerts en deux mois. Il te remercie par un SMS tout en majuscules.", { $: "s0.1", bonheur: 3, P: [3, 3, 2, 0], flag: { agt_client: 5 } }],
    ["Tu poses les bases d'une carrière. Le démarrage est laborieux.", { P: [2, 2, 0, 1] }],
    ["Il te lâche pour un agent plus prestigieux, avant même le premier contrat.", { bonheur: -4, P: [0, -1, -1, 2] }]);
  t("contrat_rediger", "📜", "Rédiger un contrat solide", "Un artiste crédule, un producteur retors et une clause d'exclusivité qui se glisse dans la cinquième page.", [0, 2], [0.5, "prudent"],
    ["Tu fais ajouter une clause de sortie et une clause de plafond. Le producteur te regarde avec respect.", { $: "s0.12", P: [3, 3, 3, 0] }],
    ["Tu laisses passer une clause floue. Elle ne servira qu'à moitié.", { P: [1, 1, 0, 1] }],
    ["Tu laisses l'exclusivité à vie. L'artiste le découvre trois ans plus tard et te traîne devant les tribunaux.", { $: "-s0.25", honnete: -2, repute: -4, P: [-1, -2, -4, 4], flag: { agt_proces: 6 } }]);
  t("negociation_cachet", "💰", "Négocier un cachet record", "Un festival veut ton artiste. Il propose quarante mille. Tu en réclames cent.", [1, 3], [0.5, "charme"],
    ["Tu obtiens quatre-vingt-cinq mille et une loge confortable. L'artiste hurle de joie, ta commission aussi.", { $: "s0.35", P: [3, 3, 4, 1] }],
    ["Tu conclus à soixante mille. Le compromis plaît aux deux parties.", { $: "s0.18", P: [2, 2, 2, 0] }],
    ["Le festival se retire. Ton artiste est furieux et accuse ta cupidité.", { bonheur: -5, repute: -2, P: [0, -2, -2, 2] }]);
  t("dumper_artiste", "🪂", "Lâcher un artiste en perte de vitesse", "Il ne vend plus, il boit, il appelle à trois heures du matin. Tu l'as signé il y a dix ans.", [1, 3], [0.5, "bonte"],
    ["Tu le soutiens quelques mois de plus et l'aides à trouver un dernier contrat. Il te remercie, brisé et reconnaissant.", { bonte: 3, bonheur: 3, P: [1, 3, 2, 1] }],
    ["Tu romps proprement, avec une lettre soignée. Il s'en remet.", { P: [0, 0, 0, 1] }],
    ["Tu le laisses tomber sans un mot. La presse raconte l'histoire du fidèle abandonné.", { bonte: -3, repute: -4, bonheur: -3, P: [-1, -2, -4, 3] }]);
  t("star_scandale", "📸", "Étouffer le scandale d'une star", "Une photo compromettante d'un de tes clients est sur le point de sortir. La nuit sera longue.", [1, 3], [0.5, "prudent"],
    ["Tu appelles le directeur du journal, un vieil ami, et obtiens la suppression. Ton client te doit une fière chandelle.", { $: "s0.2", P: [2, 4, 3, 2] }],
    ["Tu gères la communication à chaud. Le scandale dure trois jours.", { $: "s0.05", P: [1, 2, 1, 3] }],
    ["Ton client panique et publie une explication maladroite. La presse s'enflamme.", { repute: -4, bonheur: -4, P: [-1, -1, -4, 5] }]);
  t("pitch_producteur", "🎬", "Pitcher ton client à un grand producteur", "Un grand rôle dans un film à gros budget. Il y a six candidats, tous représentés par des agents redoutables.", [1, 3], [0.45, "charme"],
    ["Ton client décroche le rôle. Sa carrière change d'échelle, ta commission aussi.", { $: "s0.6", repute: 3, P: [3, 5, 5, 1], flag: { agt_star: 6 } }],
    ["Ton client est retenu en second choix. Le producteur promet de penser à lui.", { P: [2, 3, 1, 1] }],
    ["Ton client se présente en retard et mal préparé. Le producteur te regarde avec regret.", { bonheur: -4, repute: -2, P: [0, -1, -2, 3] }]);
  t("conflit_clients", "⚖️", "Arbitrer entre deux clients rivaux", "Deux de tes artistes veulent le même rôle. Tu ne peux en proposer qu'un.", [1, 3], [0.5, "honnete"],
    ["Tu leur dis la vérité à tous les deux et proposes des alternatives. Ils te respectent pour ça.", { honnete: 3, P: [2, 3, 3, 1] }],
    ["Tu choisis le plus rentable, sans le dire. L'autre devine et claque la porte.", { $: "s0.2", honnete: -2, P: [0, -1, 0, 2] }],
    ["Tu joues les deux en secret. Les artistes le découvrent et te quittent tous les deux.", { $: "-s0.15", honnete: -4, repute: -5, P: [-2, -3, -5, 4] }]);
  t("agence_perso", "🏢", "Monter ta propre agence", "Tu quittes la grande maison avec six clients et une mallette. Le loyer, c'est pour dans un mois.", [1, 3], [0.5, "ambition"],
    ["Tes six clients te suivent, d'autres arrivent. L'agence devient une marque.", { $: "s0.4", bonheur: 4, P: [3, 5, 4, 2], flag: { agt_agence: 7 } }],
    ["L'agence tient au jour le jour. Tu apprends à ne plus payer le loyer avec ta carte.", { $: "-s0.05", P: [2, 3, 1, 3] }],
    ["Ton ancienne agence te poursuit pour concurrence déloyale. Tu perds trois clients et un an de revenus.", { $: "-s0.3", bonheur: -6, P: [-1, -2, -3, 5] }]);
  t("dernier_contrat", "🌠", "Piloter la carrière d'une légende", "Une star mondiale te cherche pour sa dernière tournée. Tu dois tout gérer, du budget à l'ego.", [3, 3], [0.5, "ambition"],
    ["La tournée est historique. Ton nom circule dans toutes les maisons de disques.", { $: "s0.8", repute: 6, P: [3, 5, 8, 2], promote: true }],
    ["La tournée tient, sans éclat. Tu gagnes bien ta vie et peu de reconnaissance.", { $: "s0.4", P: [1, 3, 2, 3] }],
    ["La star annule la moitié des dates la veille de chaque concert. Procès, factures et épuisement.", { $: "-s0.3", bonheur: -6, P: [-1, -2, -3, 5] }], { req: "agt_star", w: 7 });
  t("formation_juniors", "🎓", "Former de jeunes agents", "Trois recrues motivées et maladroites te demandent de leur enseigner le métier.", [2, 3], [0.55, "bonte"],
    ["Tes recrues deviennent des bons agents. Elles te citent toujours comme leur maître.", { bonheur: 5, repute: 3, P: [2, 5, 4, 0] }], null,
    ["Elles te quittent avec tes contacts. Tu apprends que la reconnaissance n'est pas un contrat.", { $: "-s0.1", bonheur: -3, P: [0, -2, 0, 2] }]);
}

// ---------- Musique classique ----------
{
  const t = M("chef_orchestre");
  t("audition_pupitre", "🎻", "Passer l'audition d'un grand orchestre", "Un paravent cache le jury, trois pièces imposées et une salle vide qui résonne de ta peur.", [0, 1], [0.4, "prudent"],
    ["Derrière le paravent, ton archet tient sa note et le jury applaudit sans te voir. Tu es pris au pupitre des seconds violons.", { $: "s0.3", P: [4, 3, 3, 1], flag: { clas_orchestre: 6 } }],
    ["Tu es retenu en remplacement. Tu sauras en saison si on te garde.", { $: "s0.05", P: [2, 2, 0, 1] }],
    ["Un doigt glisse dans le passage rapide, tu perds ta place devant quarante autres candidats.", { bonheur: -5, P: [0, 0, -1, 2] }]);
  t("solo_inattendu", "🎺", "Remplacer un soliste au pied levé", "Le premier violon est malade ce soir. Le chef te regarde, tu connais le concerto par cœur.", [0, 2], [0.45, "courage"],
    ["Tu joues le soir même, sans partition, avec un souffle d'orage. La salle se lève et le chef te serre dans ses bras.", { $: "s0.3", repute: 5, P: [5, 3, 6, 2], flag: { clas_soliste: 6 } }],
    ["Tu joues correctement, un peu raide. L'orchestre te félicite poliment.", { $: "s0.1", P: [2, 2, 2, 2] }],
    ["Un trou de mémoire dans le deuxième mouvement. Tu t'effondres dans les coulisses.", { bonheur: -6, P: [0, 0, -2, 4] }]);
  t("conflit_chef", "🎼", "Défier le chef sur une interprétation", "Il veut jouer ce mouvement plus vite que tu ne le conçois. L'orchestre retient son souffle.", [0, 3], [0.5, "courage"],
    ["Tu proposes une autre lecture avec calme. Le chef t'écoute et change son tempo. Il te le rendra en confiance.", { repute: 3, P: [4, 3, 4, 1] }],
    ["Tu te tais, tu joues comme demandé. L'amertume tient jusqu'à la fin du concert.", { bonheur: -2, P: [1, 0, 0, 1] }],
    ["Tu t'emportes devant tout l'orchestre. Le chef te regarde sans un mot et ne te demande plus rien.", { repute: -3, bonheur: -4, P: [0, -2, -3, 3] }]);
  t("concours_international", "🏆", "Affronter un concours international", "Trois tours, soixante candidats de trente pays, un jury qui garde le silence.", [1, 3], [0.4, "prudent"],
    ["Tu remportes le premier prix après une finale bouleversante. On te propose une tournée mondiale.", { $: "s0.6", repute: 7, bonheur: 7, P: [5, 5, 9, 2], promote: true, flag: { clas_prix: 8 } }],
    ["Tu accèdes à la finale. Un jury te remarque et te propose un enregistrement.", { $: "s0.2", repute: 3, P: [3, 4, 4, 2] }],
    ["Tu es éliminé au premier tour. Tu rentres, tu rejoues le morceau cinquante fois et tu n'oses pas en parler.", { bonheur: -5, P: [1, 0, -1, 3] }]);
  t("tournee_orchestre", "🚌", "Partir en tournée avec l'orchestre", "Vingt villes, cent musiciens, des concerts de nuit et des hôtels aux plafonds bas.", [0, 3], [0.55, "sociable"],
    ["La tournée soude l'orchestre. Un violoncelliste devient ton meilleur ami et la presse étrangère te cite.", { $: "s0.2", bonheur: 4, repute: 2, P: [3, 5, 4, 1] }],
    ["La tournée est fatigante. Tu ne dors que dans les cars et tu joues mal une soirée sur deux.", { $: "s0.1", sante: -2, P: [1, 2, 0, 3] }],
    ["Un instrument précieux est abîmé en soute. L'assurance traîne, tu rembourses la franchise.", { $: "-s0.12", bonheur: -4, P: [0, 0, -1, 3] }]);
  t("tendinite", "🩺", "Gérer une blessure de musicien", "Une tendinite au poignet. Les doigts ne répondent plus aux traits rapides.", [0, 3], [0.5, "prudent"],
    ["Tu arrêtes trois mois, tu te fais soigner, tu reprends en douceur. Tu joues désormais avec plus de souplesse.", { sante: 3, P: [3, 0, 1, -2] }],
    ["Tu joues avec une attelle et allèges ton programme. Ça tient, mais tu dois ménager le geste.", { sante: -2, P: [1, 0, 0, 3] }],
    ["Tu forces. Le poignet lâche en plein concert et tu es forcé d'arrêter un an.", { $: "-s0.2", sante: -8, bonheur: -7, P: [-2, -1, -2, 4], flag: { clas_blessure: 6 } }]);
  t("direction_debut", "🪄", "Diriger un orchestre pour la première fois", "Le chef titulaire est enroué. Tu as une répétition et un concert pour convaincre quatre-vingts musiciens.", [1, 3], [0.4, "courage"],
    ["Les musiciens te suivent. Au concert, un éclat de ton geste ouvre un passage qui émeut la salle.", { $: "s0.4", repute: 5, P: [5, 4, 6, 2], flag: { clas_baguette: 6 } }],
    ["Tu dirigeras proprement. Les musiciens te trouvent trop appliqué.", { $: "s0.1", P: [2, 2, 1, 2] }],
    ["Tu ouvres trop tôt. Le cor te regarde, la timbale aussi. L'erreur se voit dans la salle.", { repute: -3, bonheur: -5, P: [0, -1, -3, 4] }]);
  t("repertoire_audace", "🆕", "Programmer une œuvre contemporaine", "Le public vieillissant préfère Beethoven. Tu veux faire jouer une création.", [2, 3], [0.5, "creatif"],
    ["Le public s'étonne puis applaudit. Le compositeur te remercie par un manuscrit dédicacé.", { repute: 4, P: [4, 4, 5, 1] }],
    ["Une moitié de la salle est partie à l'entracte. L'autre moitié a adoré.", { P: [2, 2, 1, 2] }],
    ["La création est un four total. Le conseil d'administration te rappelle à l'ordre.", { $: "-s0.1", repute: -3, bonheur: -4, P: [0, -1, -3, 3] }]);
  t("enregistrement", "💿", "Enregistrer un disque de référence", "Trois jours de studio, un ingénieur du son maniaque et une symphonie à graver.", [2, 3], [0.5, "prudent"],
    ["Le disque est salué comme une référence. Les critiques l'inscrivent au palmarès de l'année.", { $: "s0.4", repute: 6, bonheur: 5, P: [4, 4, 8, 0], flag: { clas_disque: 8 } }],
    ["Le disque est correct et bien reçu. Il se vend peu mais durablement.", { $: "s0.1", P: [2, 2, 2, 1] }],
    ["Une prise ratée oblige à tout recommencer. Les frais explosent et le label perd patience.", { $: "-s0.15", bonheur: -4, P: [0, -1, -2, 4] }]);
  t("maestro", "🏛️", "Prendre la direction d'un grand orchestre", "Le directeur part en retraite. La salle te voit à sa place, l'orchestre aussi, à peu près.", [2, 3], [0.45, "ambition"],
    ["Tu es nommé directeur musical. Ta première saison est un enchantement et l'orchestre tient à toi.", { $: "s0.5", repute: 6, bonheur: 6, P: [4, 5, 8, 3], promote: true }],
    ["Tu obtiens le poste après une longue négociation. L'orchestre doute encore, la salle suit.", { $: "s0.2", P: [2, 3, 3, 3] }],
    ["Le conseil nomme un candidat étranger. Tu apprends la nouvelle dans un journal.", { bonheur: -7, P: [0, -2, -2, 3] }], { req: "clas_baguette", w: 7 });
}

// ---------- Scénario et séries ----------
{
  const t = M("scenariste");
  t("pitch_serie", "📝", "Pitcher ta première série", "Un producteur t'offre quinze minutes. Une page de synopsis, un titre, une bible à moitié écrite.", [0, 1], [0.4, "creatif"],
    ["Le producteur te demande un pilote. Tu écris trois nuits sans dormir, il en veut un second.", { $: "s0.2", P: [4, 3, 3, 2], flag: { scen_pilote: 5 } }],
    ["Le producteur aime l'idée mais pas la forme. Tu retravailles pendant des semaines.", { P: [3, 1, 1, 1] }],
    ["Il te dit qu'une série semblable existe déjà. Tu rentres chez toi et tu rouvres ton ordinateur.", { bonheur: -4, P: [1, 0, -1, 2] }]);
  t("salle_ecriture", "🪑", "Rejoindre une salle d'écriture", "Cinq scénaristes, un showrunner, des post-it sur les murs et des biscuits à toute heure.", [0, 2], [0.55, "sociable"],
    ["Ta blague finit dans le pilote. Le showrunner te confie un épisode entier.", { $: "s0.2", bonheur: 3, P: [4, 4, 3, 1], flag: { scen_episode: 5 } }],
    ["Tes idées sont reprises, retouchées, signées par quelqu'un d'autre. Tu apprends à t'en accommoder.", { $: "s0.08", P: [3, 2, 0, 1] }],
    ["Tu proposes une idée qui fait un silence. Le showrunner la raye en deux traits.", { bonheur: -3, P: [1, 0, -1, 2] }]);
  t("episode_ecrit", "📺", "Voir ton épisode tourné", "Tu assistes au tournage. Une réplique est coupée, une scène réécrite sur le plateau.", [1, 3], [0.5, "creatif"],
    ["L'épisode devient l'un des plus aimés de la saison. Les critiques te citent avant l'acteur principal.", { $: "s0.3", repute: 4, P: [4, 4, 6, 1], flag: { scen_culte: 6 } }],
    ["L'épisode passe sans éclat. Il est respectable et oublié.", { P: [2, 2, 1, 1] }],
    ["L'acteur improvise une réplique qui détruit ta scène. Tu te tais, le sourire figé.", { bonheur: -4, P: [0, 0, -2, 2] }], { req: "scen_episode", w: 8 });
  t("showrunner_conflit", "🥊", "Défendre ta vision face à la chaîne", "La chaîne réclame un personnage plus sympathique. Tu penses que ça tuera la série.", [1, 3], [0.45, "courage"],
    ["Tu défends ton personnage avec passion. La chaîne cède et la série devient culte.", { $: "s0.2", repute: 4, P: [4, 3, 6, 2] }],
    ["Tu trouves un compromis habile. Le personnage reste sombre, mais gagne une faiblesse.", { P: [3, 2, 2, 1] }],
    ["La chaîne impose sa version et la série s'effondre. Tu quittes l'équipe avant la fin.", { bonheur: -5, repute: -2, P: [0, -1, -2, 3] }]);
  t("fin_serie", "🏁", "Écrire la fin de ta série", "Sept saisons, un million de fans, une dernière scène qui doit contenter tout le monde.", [2, 3], [0.4, "creatif"],
    ["La fin est saluée comme l'une des plus belles de l'histoire de la télévision. Les fans pleurent en chœur.", { $: "s0.5", repute: 7, bonheur: 7, P: [4, 5, 9, 1], pub: "📣 $nom signe une fin de série qui bouleverse le monde entier." }],
    ["La fin divise. Les réseaux sociaux s'engueulent pendant des semaines.", { $: "s0.2", P: [2, 3, 3, 2] }],
    ["La fin est détestée de tous. Une pétition réclame sa réécriture.", { repute: -5, bonheur: -6, P: [0, -2, -5, 4] }], { req: "scen_culte", w: 7 });
  t("plagiat_scen", "⚖️", "Répondre à une accusation de plagiat", "Un auteur inconnu affirme que ta série reprend son scénario. Il a une copie datée.", [1, 3], [0.5, "honnete"],
    ["Tu prouves que ta bible est antérieure. L'affaire s'éteint et ton accusateur s'excuse.", { honnete: 2, P: [1, 1, 2, 2] }],
    ["Un arrangement discret met fin à la querelle. Tu paies et signes le silence.", { $: "-s0.1", P: [0, 0, 0, 2] }],
    ["Le tribunal juge l'accusation fondée en partie. Dommages et crédits ajoutés au générique.", { $: "-s0.3", repute: -4, bonheur: -5, P: [-1, -1, -4, 4] }]);
  t("rachat_streaming", "💻", "Vendre ta série à une plateforme", "Un géant du streaming propose de racheter les droits. Le chèque est énorme, mais tu perds le contrôle.", [2, 3], [0.5, "prudent"],
    ["Tu négocies un droit de regard sur les épisodes. Le chèque change ta vie et la série garde son âme.", { $: "s0.9", repute: 3, P: [3, 4, 4, 1] }],
    ["Tu cèdes tout contre le chèque. La plateforme la modifie, sans te le dire.", { $: "s0.7", honnete: -1, bonheur: -3, P: [1, 1, 0, 2] }],
    ["Tu refuses et la chaîne d'origine abandonne la série. Elle finit dans un tiroir.", { bonheur: -6, P: [-1, 0, -2, 3] }]);
  t("greve_scenaristes", "🪧", "Rejoindre une grève de scénaristes", "Les auteurs réclament une meilleure part des revenus. Tous les studios sont à l'arrêt.", [1, 3], [0.5, "courage"],
    ["Tu tiens le piquet et le syndicat obtient gain de cause. Tu retrouves un travail plus juste.", { bonheur: 4, repute: 2, P: [1, 4, 3, 2] }],
    ["Tu perds quatre mois de revenus. La grève se conclut sur un compromis tiède.", { $: "-s0.2", P: [0, 2, 1, 2] }],
    ["Tu continues à écrire en cachette pour un studio. Le syndicat l'apprend et te coupe.", { $: "s0.2", honnete: -3, repute: -4, P: [0, -3, -3, 4] }]);
  t("panne_page", "📄", "Affronter la page blanche d'une saison", "Neuf épisodes à écrire et aucune idée pour le sixième. Le planning tient au jour près.", [1, 3], [0.5, "creatif"],
    ["Un souvenir d'enfance fait tout basculer. L'épisode devient le plus intime de la série.", { bonheur: 4, creatif: 3, P: [5, 1, 3, 1] }],
    ["Tu empruntes la structure d'une vieille série. Personne ne remarque.", { P: [2, 0, 0, 2] }],
    ["Tu rends une version bâclée. Le showrunner la réécrit en une nuit et te fait comprendre qu'il l'a fait.", { bonheur: -4, P: [0, -1, -2, 3] }]);
  t("showrunner_sacre", "🏆", "Recevoir le prix de la meilleure série", "Ton nom est cité dans cinq catégories. Il faut préparer un discours que tu ne diras peut-être jamais.", [2, 3], [0.45, "charme"],
    ["Tu gagnes. Ton discours drôle et émouvant devient viral. La profession t'adopte pour de bon.", { $: "s0.5", repute: 8, bonheur: 8, P: [3, 5, 9, 1], promote: true }],
    ["Tu perds, avec le sourire. L'équipe fête quand même.", { bonheur: 3, repute: 2, P: [1, 3, 3, 0] }],
    ["Tu oublies le nom de l'actrice principale dans ton discours. La salle rit jaune.", { repute: -2, bonheur: -4, P: [0, 0, -2, 2] }], { req: "scen_culte", w: 7 });
}

// ---------- Production musicale ----------
{
  const t = M("producteur_musical");
  t("assistant_nuit", "🎚️", "Veiller sur une session de nuit", "Un artiste en roue libre, un micro à régler, un café froid et trois heures du matin.", [0, 1], [0.5, "prudent"],
    ["Tu règles tout sans bruit. L'artiste a une prise magique à quatre heures et note ton nom sur la porte.", { $: "s0.08", P: [3, 3, 2, 1], flag: { prod_oreille: 4 } }],
    ["La nuit se passe correctement. Tu t'endors debout sur le canapé.", { P: [1, 1, 0, 1] }],
    ["Tu effaces par erreur une prise parfaite. L'artiste hurle et le studio te rappelle à l'ordre.", { bonheur: -5, P: [0, 0, -2, 3] }]);
  t("mixer_morceau", "🔊", "Mixer un morceau sans l'abîmer", "Un titre de pop sensible qui supporte mal la compression. Le label attend un rendu radio.", [0, 2], [0.5, "creatif"],
    ["Ton mixage garde l'émotion et passe en radio. Le label t'envoie trois nouveaux morceaux.", { $: "s0.12", repute: 2, P: [4, 3, 3, 0] }],
    ["Le mix est efficace, un peu froid. Le label l'accepte.", { $: "s0.04", P: [2, 1, 0, 1] }],
    ["Tu écrases la dynamique et le titre perd son âme. L'artiste refuse la version.", { bonheur: -3, P: [0, 0, -2, 2] }]);
  t("premier_hit", "📈", "Produire un single qui passe en radio", "Une chanteuse inconnue, un refrain sur lequel tu parierais ta chemise.", [1, 3], [0.45, "creatif"],
    ["Le single devient tube de l'été. Ton nom est cité en tête des crédits.", { $: "s0.5", repute: 5, P: [4, 4, 7, 1], flag: { prod_hit: 6 } }],
    ["Le single passe en radio, sans éclat. Il lance quand même la carrière de la chanteuse.", { $: "s0.12", P: [2, 3, 2, 1] }],
    ["Le single est un four. Le label impute l'échec à la production.", { $: "-s0.05", repute: -3, bonheur: -4, P: [0, -1, -3, 3] }]);
  t("artiste_difficile", "😤", "Travailler avec un artiste difficile", "Il refuse tes arrangements, change tout la veille et arrive avec quatre heures de retard.", [1, 3], [0.5, "sociable"],
    ["Tu trouves la clé de son ego. L'album est un chef-d'œuvre et il te dédie le disque.", { $: "s0.3", bonheur: 3, repute: 3, P: [4, 4, 5, 2] }],
    ["Tu tiens la distance et achèves l'album, vidé. Il le déteste, le public l'adore.", { $: "s0.1", sante: -2, P: [2, 2, 2, 3] }],
    ["Tu lui lances un casque. Le label te retire du projet et l'incident se retrouve en ligne.", { repute: -4, bonheur: -4, P: [-1, -2, -4, 4] }]);
  t("sample_droit", "⚖️", "Régler un problème de droit d'auteur", "Un sample non crédité de ton dernier tube. Son auteur réclame des droits et une part.", [1, 3], [0.5, "honnete"],
    ["Tu contactes l'auteur, partages les droits et il devient un ami. L'affaire se règle sans avocat.", { $: "-s0.08", honnete: 3, P: [2, 3, 3, 1] }],
    ["Tu paies une somme forfaitaire pour clore l'affaire. Tu apprends à tout déclarer.", { $: "-s0.15", P: [1, 0, 0, 2] }],
    ["Tu nies. Le tribunal te condamne à de lourds dommages et ton nom devient un cas d'école.", { $: "-s0.4", repute: -5, honnete: -2, P: [-1, -2, -5, 5] }], { req: "prod_hit", w: 7 });
  t("studio_perso", "🏠", "Monter ton propre studio", "Un entrepôt, un mur isolé, des consoles d'occasion et un loyer qui te glace le sang.", [1, 3], [0.45, "ambition"],
    ["Le studio devient un lieu de passage pour les artistes du moment. Ton agenda est plein.", { $: "s0.3", bonheur: 3, P: [3, 5, 4, 2], flag: { prod_studio: 7 } }],
    ["Le studio tourne à moitié. Tu gardes les nuits pour toi et tes disques.", { $: "-s0.05", P: [2, 2, 1, 2] }],
    ["Une fuite noie la console centrale et les enregistrements en cours. L'assurance traîne.", { $: "-s0.3", bonheur: -6, P: [-1, 0, -2, 4] }]);
  t("nouvelle_vague", "🌊", "Découvrir un jeune talent", "Une inconnue chante sur un trottoir. Sa voix te cloue sur place.", [1, 3], [0.5, "charme"],
    ["Tu la signes, la produis, la révèles. Elle t'est reconnaissante et ton nom reste attaché à sa gloire.", { $: "s0.4", repute: 4, bonheur: 5, P: [3, 5, 6, 1], flag: { prod_decouverte: 7 } }],
    ["Tu la proposes au label qui hésite. Elle part chez un autre, plus rapide.", { P: [1, 1, 0, 1] }],
    ["Tu l'as aidée sans contrat. Elle devient célèbre et ne te rappelle jamais.", { bonheur: -4, honnete: -1, P: [0, -1, -1, 2] }]);
  t("machine_vs_humain", "🤖", "Choisir entre musiciens et logiciel", "Le label veut baisser les coûts. Un logiciel imite les cuivres pour le dixième du prix.", [1, 3], [0.5, "honnete"],
    ["Tu défends les musiciens et trouves une formule hybride. Le label est étonné du résultat.", { honnete: 2, repute: 3, P: [3, 4, 4, 1] }],
    ["Tu utilises le logiciel sur les maquettes seulement. Personne n'est vraiment content.", { P: [1, 1, 0, 1] }],
    ["Tu remplaces les musiciens. Ils te le reprochent publiquement et ton réseau se fissure.", { $: "s0.1", repute: -3, honnete: -2, P: [0, -3, -3, 3] }]);
  t("album_marathon", "💿", "Tenir un album de bout en bout", "Quatorze titres, onze semaines de studio, un artiste qui hésite sur la liste finale.", [2, 3], [0.5, "prudent"],
    ["L'album est un monument. Les récompenses pleuvent et ton nom est cité partout.", { $: "s0.6", repute: 6, bonheur: 5, P: [4, 5, 8, 2] }],
    ["L'album sort sans éclat. Deux titres sont des hits discrets.", { $: "s0.2", P: [2, 3, 3, 2] }],
    ["L'artiste fait une dépression en plein enregistrement. L'album est gelé.", { $: "-s0.15", bonheur: -6, P: [-1, 0, -2, 4] }]);
  t("faiseur_tubes", "🎹", "Devenir le faiseur de tubes du moment", "Les artistes te rappellent, le label te demande ton prix, les journalistes te demandent ton secret.", [3, 3], [0.5, "ambition"],
    ["Tu signes un contrat exclusif avec une grande maison. Ton nom devient une marque.", { $: "s0.9", repute: 5, P: [3, 5, 8, 2], promote: true }],
    ["Tu continues à choisir tes projets. Tu gagnes moins, tu t'amuses plus.", { $: "s0.3", bonheur: 5, P: [3, 4, 4, 0] }],
    ["Tu enchaînes les commandes. La qualité baisse, la critique remarque et les tubes se font rares.", { $: "s0.2", repute: -3, bonheur: -3, P: [-1, 0, -3, 3] }]);
}

// ---------- Écriture de romans ----------
{
  const t = M("romancier");
  t("manuscrit_refus", "📚", "Recevoir ton premier refus d'éditeur", "Trente envois, vingt-neuf lettres types et une lettre d'une page qui commence par « Malheureusement ».", [0, 1], [0.5, "prudent"],
    ["Une éditrice écrit trois lignes manuscrites en marge. Elle te demande de retravailler la fin et de revenir.", { bonheur: 3, P: [3, 3, 2, 0], flag: { rom_edit: 5 } }],
    ["Tu classes la lettre dans un dossier et réécris le premier chapitre.", { P: [2, 0, 0, 1] }],
    ["Tu envoies un message agacé à l'éditeur. Il le montre à ses collègues. Ton nom circule pour de mauvaises raisons.", { repute: -3, bonheur: -3, P: [0, -1, -2, 2] }]);
  t("autoedition", "💻", "Publier à compte d'auteur", "Une plateforme en ligne, une couverture faite par ton cousin, trois cents exemplaires au prix d'un loyer.", [0, 1], [0.5, "ambition"],
    ["Ton livre se vend par le bouche à oreille. Une libraire t'invite à une dédicace.", { $: "s0.15", repute: 2, P: [3, 4, 3, 0], flag: { rom_public: 5 } }],
    ["Tu vends quarante exemplaires, dont dix à tes parents.", { $: "-s0.02", P: [2, 1, 0, 0] }],
    ["Une faute en couverture fait fuir les lecteurs. Tu mets des mois à la corriger.", { $: "-s0.05", bonheur: -4, P: [0, 0, -2, 1] }]);
  t("salon_livre", "📖", "Tenir un stand au salon du livre", "Un stand de deux mètres, des lecteurs pressés et un voisin qui vend plus que toi.", [0, 2], [0.5, "sociable"],
    ["Tu discutes avec chaque visiteur. Un libraire commande cent exemplaires et une journaliste t'interroge.", { $: "s0.12", repute: 3, P: [3, 5, 4, 0] }],
    ["Trois dédicaces et un thé tiède. Tu repars content, malgré tout.", { $: "s0.03", P: [1, 2, 0, 0] }],
    ["Personne ne vient à ton stand. Tu lis ton propre livre pour passer le temps.", { bonheur: -4, P: [0, 0, -1, 1] }]);
  t("contrat_edition", "✒️", "Signer ton premier contrat d'édition", "Une maison respectable propose une avance modeste et dix pour cent de droits.", [1, 3], [0.5, "prudent"],
    ["Tu fais relire le contrat par la Société des gens de lettres et signes sereinement. L'éditrice devient une alliée.", { $: "s0.2", P: [3, 4, 3, 0], flag: { rom_editeur: 6 } }],
    ["Tu signes sans lire les clauses annexes. La suite te réserve des surprises.", { $: "s0.25", P: [2, 3, 1, 1], flag: { rom_editeur: 6, rom_piege: 6 } }],
    ["Une clause d'option t'engage sur trois livres au même tarif. Tu t'en aperçois quand le premier se vend bien.", { $: "s0.2", bonheur: -3, P: [1, 2, 0, 2], flag: { rom_editeur: 6, rom_piege: 6 } }]);
  t("rentree_litteraire", "🍂", "Affronter la rentrée littéraire", "Six cents romans, un seul mois, et ton livre sur la même table que les grandes plumes.", [1, 3], [0.4, "creatif"],
    ["Ton roman est cité parmi les révélations de la rentrée. La presse t'accueille chaleureusement.", { $: "s0.3", repute: 5, P: [3, 4, 7, 1], flag: { rom_succes: 6 } }],
    ["Ton roman reçoit de bonnes critiques et peu de lecteurs. Il se vendra en poche.", { $: "s0.08", repute: 2, P: [2, 2, 3, 1] }],
    ["Un critique influent l'éreinte en une phrase. Ton livre disparaît des tables en trois semaines.", { repute: -4, bonheur: -5, P: [0, 0, -4, 2] }]);
  t("page_blanche", "🌫️", "Écrire le deuxième roman", "Tout le monde attend ton deuxième livre et ton esprit refuse de produire un mot.", [1, 3], [0.45, "creatif"],
    ["Tu changes de ville, de bureau, d'habitudes. Le livre sort en neuf mois, plus audacieux que le premier.", { bonheur: 4, creatif: 3, P: [5, 1, 3, 1] }],
    ["Tu écris cinq cents pages dont tu garderas deux cents. Le résultat est correct.", { P: [3, 0, 1, 2] }],
    ["Tu tournes en rond pendant deux ans. Ton éditrice appelle de moins en moins.", { bonheur: -5, P: [0, -1, -2, 3] }]);
  t("adaptation", "🎞️", "Vendre les droits d'adaptation au cinéma", "Un producteur veut adapter ton roman. Il propose un chèque modeste et des promesses de scénario.", [1, 3], [0.5, "prudent"],
    ["Tu participes à l'écriture du scénario. Le film est un succès et ton roman repart en tête des ventes.", { $: "s0.5", repute: 4, P: [3, 5, 6, 1] }],
    ["Tu encaisses et regardes de loin. Le film est tiède, le livre se vend un peu mieux.", { $: "s0.2", P: [1, 3, 2, 1] }],
    ["Le film dénature ton histoire. Les lecteurs te reprochent la trahison.", { $: "s0.2", repute: -3, bonheur: -4, P: [0, 0, -3, 2] }]);
  t("polemique_livre", "🔥", "Assumer un livre qui fait polémique", "Un personnage de ton roman est jugé offensant par un groupe. Les réseaux s'enflamment.", [1, 3], [0.5, "courage"],
    ["Tu défends ton propos avec nuance. La polémique fait vendre et ton éditrice te soutient.", { $: "s0.2", repute: 2, P: [2, 2, 3, 3] }],
    ["Tu te tais. La polémique retombe, tes ventes aussi.", { P: [0, 0, 0, 2] }],
    ["Tu réponds sèchement. Plusieurs libraires déréférencent ton livre.", { $: "-s0.1", repute: -4, bonheur: -4, P: [-1, -2, -4, 4] }]);
  t("resid_ecriture", "🏡", "Partir en résidence d'écriture", "Un mois dans un moulin de Bretagne, sans internet, avec trois autres auteurs et un lapin.", [1, 3], [0.55, "creatif"],
    ["Tu écris cent pages en un mois. Ton colocataire devient ton premier lecteur et ton meilleur ami.", { bonheur: 5, P: [4, 3, 3, -1] }],
    ["Tu écris peu mais lis beaucoup. Tu rentres reposé et plein d'idées.", { bonheur: 3, P: [2, 1, 1, -1] }],
    ["Un conflit éclate avec un autre auteur. Le mois se termine dans le silence.", { bonheur: -3, P: [0, -1, -1, 2] }]);
  t("prix_majeur", "🏆", "Concourir pour un prix littéraire majeur", "Quatre finalistes, un jury de dix personnes, un dîner où tout se joue autour du fromage.", [2, 3], [0.4, "creatif"],
    ["Tu remportes le prix. Ton livre est réimprimé cent mille fois et ton nom devient une marque.", { $: "s0.8", repute: 8, bonheur: 8, P: [4, 5, 9, 1], promote: true, pub: "📣 $nom remporte le grand prix littéraire." }],
    ["Tu termines finaliste. Les ventes décollent à peine moins que si tu avais gagné.", { $: "s0.3", repute: 3, P: [2, 3, 4, 1] }],
    ["Tu es éliminé au premier tour. Le jury a préféré un autre livre, plus prudent.", { bonheur: -4, P: [0, 0, -1, 2] }], { req: "rom_succes", w: 6 });
}

// ---------- Restauration d'œuvres d'art ----------
{
  const t = M("restaurateur_art");
  t("nettoyage_tableau", "🖼️", "Nettoyer un tableau ancien", "Un portrait du dix-septième siècle, trois couches de vernis jauni, un coton-tige et douze heures de patience.", [0, 1], [0.5, "prudent"],
    ["Sous le vernis, un sourire apparaît. La conservatrice t'observe en silence, puis te confie un autre tableau.", { $: "s0.1", P: [4, 3, 3, 0], flag: { rest_confiance: 5 } }],
    ["Le nettoyage est correct. Le portrait est plus clair, un peu moins mystérieux.", { P: [2, 1, 0, 1] }],
    ["Un coup de solvant trop fort emporte une glaçure. Tu appelles la conservatrice, la voix blanche.", { $: "-s0.1", bonheur: -5, P: [-1, -1, -3, 3], flag: { rest_faute: 6 } }]);
  t("atelier_musee", "🏛️", "Travailler pour le musée", "Un bureau sans fenêtre, un microscope, une centaine d'œuvres en attente de soins.", [0, 2], [0.55, "prudent"],
    ["Tu organises un plan de travail et dépasses tes objectifs. Le musée te propose un poste durable.", { $: "s0.12", P: [3, 3, 3, 0] }],
    ["Tu avances à ton rythme. La liste d'attente ne raccourcit pas.", { P: [1, 1, 0, 1] }],
    ["Un oubli d'étiquette te fait confondre deux œuvres. Il faut dix jours pour tout reclasser.", { bonheur: -3, P: [0, -1, -2, 2] }]);
  t("faux_decouvert", "🕵️", "Détecter un faux", "Un tableau acheté par un grand collectionneur semble trop parfait. Tu as des doutes que personne n'écoute.", [1, 3], [0.5, "honnete"],
    ["Tu démontres l'anachronisme d'un pigment. Le collectionneur te remercie et te recommande à ses amis.", { $: "s0.3", honnete: 3, repute: 4, P: [4, 4, 5, 3] }],
    ["Tu signales tes doutes. On ne te croit pas, mais on garde ton rapport.", { P: [2, 1, 1, 2] }],
    ["Tu te tais pour ne pas froisser le musée. Un expert découvre le faux deux ans plus tard.", { honnete: -3, repute: -3, bonheur: -3, P: [-1, 0, -3, 3] }]);
  t("incendie_eglise", "🔥", "Sauver les fresques d'une église", "Un incendie a noirci les murs d'une chapelle. Tu as six mois pour sauver ce qui reste.", [1, 3], [0.45, "courage"],
    ["Tu retrouves sous la suie les couleurs d'origine. La commune te remercie et la presse parle de miracle.", { $: "s0.3", repute: 5, bonheur: 5, P: [4, 4, 6, 2], flag: { rest_sauvetage: 6 } }],
    ["Tu sauves la moitié des fresques. Le reste sera restitué à l'identique.", { $: "s0.1", P: [3, 2, 2, 2] }],
    ["Une infiltration d'eau détruit une partie de ton travail. Tu repars de zéro, épuisé.", { bonheur: -5, P: [0, 0, -2, 4] }]);
  t("faute_irreversible", "😰", "Avouer une erreur irréversible", "Une retouche a modifié le visage d'une madone. Personne ne l'a vu, sauf toi.", [1, 3], [0.55, "honnete"],
    ["Tu avoues à la conservatrice. Elle t'écoute, te remercie et te garde. La loyauté vaut plus que la perfection.", { honnete: 4, bonheur: 3, P: [2, 3, 3, 1] }],
    ["Tu rattrapes la retouche de ton mieux et tu te tais. Tu y penseras longtemps.", { honnete: -2, bonheur: -3, P: [1, 0, 0, 2] }],
    ["Un expert découvre la retouche trois ans plus tard. Tu es mis à pied.", { $: "-s0.2", honnete: -3, repute: -6, P: [-2, -2, -6, 5] }], { req: "rest_faute", w: 9 });
  t("technique_nouvelle", "🔬", "Adopter une technologie de restauration", "Un laser, une analyse chimique par infrarouge, des logiciels. Le métier change vite.", [1, 3], [0.5, "ambition"],
    ["Tu te formes à la méthode. Tes interventions sont plus fines et le musée te cite comme référence.", { $: "-s0.03", repute: 3, P: [5, 3, 4, 0] }],
    ["Tu laisses les jeunes l'utiliser. Tu gardes tes mains pour les gestes anciens.", { P: [2, 1, 1, 0] }],
    ["Tu refuses la nouveauté et tes confrères avancent. Tu es dépassé en deux saisons.", { bonheur: -3, P: [-1, 0, -2, 1] }]);
  t("collectionneur_prive", "💎", "Travailler pour un collectionneur privé", "Il paie triple, ne veut aucun rapport écrit, et garde ses tableaux dans une cave.", [1, 3], [0.5, "honnete"],
    ["Tu poses tes conditions et exiges un rapport. Le collectionneur accepte, avec un sourire.", { $: "s0.3", honnete: 2, P: [3, 3, 3, 1] }],
    ["Tu acceptes sans papiers. Le travail est magnifique, le doute reste.", { $: "s0.4", honnete: -2, P: [2, 1, 0, 3], flag: { rest_cave: 6 } }],
    ["Les tableaux se révèlent volés. Interrogatoire à la brigade, nom dans la presse.", { $: "-s0.25", repute: -7, bonheur: -6, P: [-2, -3, -7, 6], flag: { rest_cave: 6 } }]);
  t("chef_atelier", "🧑‍🎨", "Prendre la direction de l'atelier", "L'ancien responsable part à la retraite. Sept restaurateurs attendent de savoir qui les dirigera.", [1, 3], [0.5, "prudent"],
    ["Tu es nommé. Ta méthode est juste, les équipes te suivent et les chantiers avancent.", { $: "s0.3", repute: 3, P: [3, 4, 4, 2], promote: true }],
    ["Tu es nommé du bout des lèvres. Il te faudra un an pour te faire respecter.", { $: "s0.12", P: [2, 2, 1, 3] }],
    ["Un collègue reçoit le poste. Tu quittes l'atelier pour un autre musée.", { bonheur: -4, P: [0, -1, 0, 2] }]);
  t("chef_oeuvre_sauve", "🌟", "Sauver un chef-d'œuvre", "Un tableau célèbre se décolle de sa toile. Le monde entier attend ton verdict.", [2, 3], [0.45, "creatif"],
    ["Tu consolides l'œuvre avec une technique inventée par toi. La presse internationale t'acclame.", { $: "s0.5", repute: 7, bonheur: 7, P: [5, 5, 9, 3], promote: true, pub: "📣 $nom sauve un chef-d'œuvre de la ruine." }],
    ["Tu stabilises l'œuvre sans éclat. Le musée te remercie discrètement.", { $: "s0.15", repute: 2, P: [3, 3, 3, 3] }],
    ["Une fissure se creuse sous ton intervention. L'œuvre doit partir en réserve pour dix ans.", { repute: -4, bonheur: -7, P: [-1, -2, -4, 5] }], { req: "rest_sauvetage", w: 6 });
  t("transmission", "👵", "Transmettre ton savoir à une apprentie", "Une jeune femme te regarde travailler six heures de suite, sans un mot.", [2, 3], [0.55, "bonte"],
    ["Elle a la patience et la main. Elle reprendra ton atelier et dira partout qui l'a formée.", { bonheur: 6, repute: 3, P: [2, 4, 4, -1] }], null,
    ["Elle se lasse et part pour un métier plus rapide. Tu gardes ton secret et ton regret.", { bonheur: -3, P: [0, 0, 0, 1] }]);
}

// ---------- Streaming et e-sport ----------
{
  const t = M("streamer_esport");
  t("premier_direct", "🎮", "Lancer ton premier direct", "Une webcam, un micro bas de gamme, une partie à commenter pour personne.", [0, 1], [0.5, "charme"],
    ["Un inconnu passe, reste deux heures et te suit. Il t'envoie des messages tout le long.", { P: [3, 3, 2, 0], flag: { strm_fan: 4 } }],
    ["Zéro spectateur pendant trois heures. Tu parles quand même, par principe.", { P: [1, 0, 0, 1] }],
    ["Tu oublies de couper le micro en allant chercher à manger. Ta mère te parle à l'antenne.", { bonheur: -3, P: [0, 0, -1, 1] }]);
  t("regularite", "📆", "Tenir un rythme de diffusion", "Cinq soirs par semaine, trois heures chacun, quoi qu'il arrive.", [0, 2], [0.5, "prudent"],
    ["Ton planning devient un rendez-vous. Une communauté se forme autour de ton humour.", { $: "s0.12", P: [3, 4, 3, 1], flag: { strm_comm: 5 } }],
    ["Tu tiens trois semaines puis tu relâches. Les spectateurs fidèles attendent, un peu moins nombreux.", { $: "s0.03", P: [1, 1, 0, 1] }],
    ["Tu t'épuises, tu dors mal, tu perds le goût du jeu. Tu cesses tout pendant un mois.", { sante: -3, bonheur: -4, P: [0, -1, -1, 3] }]);
  t("tournoi_ligue", "🏆", "Disputer un tournoi en ligne", "Soixante-quatre équipes, un arbre à élimination directe et une cagnotte qui fait rêver.", [1, 3], [0.45, "ambition"],
    ["Ton équipe remporte le tournoi. Une organisation te propose un contrat de joueur.", { $: "s0.3", repute: 4, P: [4, 4, 5, 2], flag: { strm_contrat: 6 } }],
    ["Vous atteignez les quarts de finale. Quelques spectateurs se souviennent de toi.", { $: "s0.05", P: [2, 2, 1, 1] }],
    ["Une panne de connexion t'élimine au premier tour devant dix mille personnes. Le replay est partagé partout.", { bonheur: -5, repute: -2, P: [0, 0, -2, 3] }]);
  t("toxicite_chat", "🧯", "Gérer un chat devenu toxique", "Quelques fans insultent les nouveaux venus. Des modérateurs te demandent un cadre.", [1, 3], [0.5, "sociable"],
    ["Tu fixes des règles claires et recrutes une équipe de modérateurs. L'ambiance devient bienveillante.", { bonheur: 3, repute: 2, P: [2, 4, 3, 0] }],
    ["Tu laisses faire un temps. Les plus virulents partent, les autres restent.", { P: [1, 1, 0, 2] }],
    ["Tu ignores et la toxicité s'installe. Un journaliste cite ta chaîne comme exemple dans un article.", { repute: -4, bonheur: -3, P: [0, -2, -4, 4] }]);
  t("sponsor_gaming", "🧃", "Signer avec une marque de boissons énergisantes", "La marque offre un contrat d'un an, un logo sur ton maillot et des cartons de canettes.", [1, 3], [0.5, "ambition"],
    ["Tu négocies un cachet fixe et une clause de santé. Le contrat te rend plus serein.", { $: "s0.35", P: [2, 3, 3, 1] }],
    ["Tu signes sans négocier. Les canettes envahissent ton bureau, le compte en banque aussi, un peu.", { $: "s0.2", sante: -1, P: [1, 2, 1, 1] }],
    ["Tu abuses des boissons. Un malaise te cloue au lit pendant une semaine, en plein tournoi.", { sante: -5, bonheur: -3, P: [-1, 0, -1, 4] }]);
  t("triche_soupcon", "🕶️", "Faire face à des accusations de triche", "Un joueur te soupçonne d'utiliser un logiciel d'aide. La vidéo de ta dernière partie circule.", [1, 3], [0.5, "honnete"],
    ["Tu publies tes enregistrements, ton écran et ta souris. L'affaire se dégonfle et ta cote monte.", { honnete: 3, repute: 3, P: [2, 2, 4, 1] }],
    ["Tu nies sèchement. Les réseaux se partagent entre fans et accusateurs.", { P: [0, -1, -1, 3] }],
    ["Une enquête confirme un logiciel interdit sur ta machine, installé par un coéquipier. Tu es banni six mois.", { $: "-s0.2", repute: -7, honnete: -2, bonheur: -6, P: [-1, -3, -7, 6] }]);
  t("mondial", "🌍", "Qualifier ton équipe pour le mondial", "Une arène de vingt mille places, un trophée de deux mètres et ton équipe qui tremble.", [2, 4], [0.4, "courage"],
    ["Ton équipe remporte le mondial. Un million de personnes regardent le dernier round.", { $: "s1.2", repute: 8, bonheur: 8, P: [4, 5, 9, 3], promote: true, pub: "📣 $nom remporte le mondial d'e-sport." }],
    ["Vous finissez dans le top cinq. Le public applaudit et les sponsors prolongent.", { $: "s0.3", repute: 3, P: [2, 4, 4, 3] }],
    ["Vous perdez dès le premier tour devant tout le monde. Un coéquipier pleure à l'antenne.", { bonheur: -6, repute: -2, P: [0, -1, -2, 4] }]);
  t("burnout_pro", "🕯️", "Prévenir l'épuisement des joueurs", "Quatorze heures de jeu par jour, des lunettes teintées et des poignets en vrac.", [2, 4], [0.5, "prudent"],
    ["Tu instaures des pauses, de la musculation et un suivi médical. Ton équipe gagne plus et dure plus longtemps.", { sante: 3, P: [3, 3, 3, -2] }],
    ["Tu changes d'horaires. L'équipe tient, mais deux joueurs partent.", { P: [1, 0, 0, 2] }],
    ["Tu ignores les signes. Un joueur s'effondre à l'entraînement et la polémique éclate.", { sante: -5, repute: -4, bonheur: -4, P: [-1, -2, -4, 5] }]);
  t("collab_mondiale", "🤝", "Faire un direct avec un streamer mondial", "Quatre millions d'abonnés, un anglais précipité et un rôle de faire-valoir.", [2, 4], [0.5, "charme"],
    ["Ton humour passe la barrière de la langue. Son public te suit et tu gagnes un demi-million d'abonnés.", { $: "s0.4", repute: 4, P: [2, 5, 5, 2] }],
    ["Tu tiens ton rôle. L'effet est limité mais agréable.", { $: "s0.1", P: [1, 3, 2, 1] }],
    ["Une blague mal traduite fait scandale à l'étranger. Tu t'excuses, les articles sont durs.", { repute: -4, bonheur: -4, P: [0, -1, -4, 4] }]);
  t("icone", "👑", "Devenir l'icône du jeu vidéo", "Ton nom est un mot de passe. Les marques, les studios et les chaînes se battent pour ta signature.", [3, 4], [0.5, "ambition"],
    ["Tu lances ta propre structure e-sport. Tu deviens un patron au milieu de ses joueurs, avec bonheur.", { $: "s1.2", repute: 4, bonheur: 5, P: [3, 5, 7, 2], promote: true }],
    ["Tu continues à streamer en solo. Moins d'argent, plus de liberté.", { $: "s0.4", bonheur: 5, P: [3, 4, 4, 0] }],
    ["Tu t'éparpilles en projets. Ta chaîne se vide à mesure que ton agenda se remplit.", { $: "-s0.1", repute: -3, bonheur: -4, P: [-1, -2, -3, 4] }]);
}

// ---------- Édition et rédaction ----------
{
  const t = M("edition");
  t("relecture_nuit", "🖊️", "Relire un manuscrit en une nuit", "Un auteur impatient, un éditeur pressé et trois cents pages de virgules en désordre.", [0, 1], [0.55, "prudent"],
    ["Tu repères les incohérences, harmonises le style et rends le texte avant le matin. L'éditeur te félicite.", { $: "s0.08", P: [4, 3, 3, 1], flag: { edit_confiance: 4 } }],
    ["Tu rends le texte propre, avec quelques fautes. L'éditeur ne dit rien.", { P: [2, 1, 0, 1] }],
    ["Une coquille géante passe en couverture. Le livre doit être réimprimé et tu as une explication à donner.", { $: "-s0.1", bonheur: -5, P: [0, 0, -3, 3] }]);
  t("auteur_difficile", "🙄", "Travailler avec un auteur sensible", "Il refuse chaque correction, pleure à chaque remarque et appelle à minuit.", [0, 2], [0.5, "sociable"],
    ["Tu trouves les mots justes. Il accepte quatre-vingt-dix pour cent des corrections et te dédie le livre.", { bonheur: 3, repute: 2, P: [3, 4, 3, 1] }],
    ["Tu cèdes sur la moitié. Le livre est inégal et il t'en veut un peu.", { P: [1, 2, 0, 2] }],
    ["Il se plaint à ta direction. Tu es retiré du projet et ta réputation de diplomate prend un coup.", { repute: -3, bonheur: -4, P: [0, -1, -3, 3] }]);
  t("decouvrir_talent", "🌱", "Repérer un manuscrit dans la pile", "Parmi trois cents envois, un texte te retient. L'écriture est maladroite et frappe en plein cœur.", [1, 3], [0.5, "creatif"],
    ["Tu défends le manuscrit en réunion. Il est publié et devient la surprise de la rentrée.", { $: "s0.2", repute: 4, bonheur: 5, P: [4, 4, 6, 1], flag: { edit_decouverte: 6 } }],
    ["Tu le défends sans succès. L'auteur est publié ailleurs, un an plus tard.", { P: [2, 1, 1, 1] }],
    ["Tu le laisses dans la pile par prudence. Un concurrent le publie et remporte un prix.", { bonheur: -5, repute: -2, P: [0, 0, -2, 2] }]);
  t("budget_serre", "💶", "Défendre un livre exigeant face au directeur commercial", "Il veut des romans de plage. Tu veux un recueil de poèmes.", [1, 3], [0.5, "courage"],
    ["Tu obtiens une collection à part, petite et prestigieuse. Le recueil reçoit un prix.", { $: "s0.1", repute: 3, P: [3, 3, 4, 1] }],
    ["Tu cèdes un compromis. Le recueil sort à tirage limité.", { P: [1, 2, 1, 1] }],
    ["Le directeur annule le projet. Tu rédiges une lettre d'excuses à l'auteur.", { bonheur: -5, P: [0, -1, -1, 3] }]);
  t("foire_francfort", "🛫", "Vendre des droits à Francfort", "Cinq jours de salon, des rendez-vous toutes les trente minutes et des agents littéraires qui sourient avec les dents.", [1, 3], [0.5, "charme"],
    ["Tu vends les droits en trois langues et décroches un contrat avec un grand éditeur anglais.", { $: "s0.4", repute: 3, P: [3, 5, 4, 1] }],
    ["Tu rapportes deux options et un mal aux pieds. Les ventes arriveront plus tard.", { $: "s0.08", P: [2, 3, 1, 1] }],
    ["Tu perds ton portefeuille et ta valise. Tu rentres épuisé et sans contrat.", { $: "-s0.08", bonheur: -4, P: [0, 0, -1, 3] }]);
  t("censure", "🚫", "Résister à une pression sur un livre", "Un groupe demande le retrait d'un ouvrage de ton catalogue. Les libraires s'inquiètent.", [1, 3], [0.5, "courage"],
    ["Tu défends la publication avec arguments et courage. Le livre se vend mieux et la maison gagne en prestige.", { repute: 4, honnete: 2, P: [3, 3, 5, 2] }],
    ["Tu retires les passages les plus contestés après discussion. Le livre survit, amoindri.", { honnete: -1, P: [1, 1, 0, 2] }],
    ["Tu retires le livre. L'auteur te quitte et les journaux dénoncent la reculade.", { repute: -4, honnete: -3, bonheur: -3, P: [-1, -2, -4, 3] }]);
  t("collection_creer", "📚", "Lancer ta propre collection", "Un format, un logo, une charte. Tu vas choisir dix livres par an.", [2, 3], [0.45, "ambition"],
    ["La collection est vite reconnue. Les libraires la mettent en vitrine et ton nom circule dans le métier.", { $: "s0.3", repute: 4, P: [4, 4, 6, 1], flag: { edit_collection: 6 } }],
    ["La collection se vend modestement mais durablement. Tu t'y attaches.", { $: "s0.05", P: [2, 2, 2, 1] }],
    ["Deux titres sont des échecs et la direction arrête la collection. Tu changes de service.", { $: "-s0.05", bonheur: -5, P: [0, -1, -2, 3] }]);
  t("numerique", "💻", "Piloter la transition numérique", "Les ventes de papier baissent. Le directeur te demande un plan d'édition numérique.", [2, 3], [0.5, "ambition"],
    ["Ton plan est adopté. Le catalogue numérique devient rentable en deux ans.", { $: "s0.3", repute: 3, P: [3, 4, 4, 2] }],
    ["Tu proposes une transition lente. La direction la trouve timide, la maison s'y prête.", { P: [1, 2, 1, 1] }],
    ["Le plan est mal reçu en interne. Des libraires nous boycottent et le projet est abandonné.", { bonheur: -4, repute: -2, P: [0, -1, -2, 3] }]);
  t("prix_maison", "🏅", "Faire entrer un auteur dans la liste d'un grand prix", "Ton auteur est sur la longue liste. Le jury déjeune avec tes concurrents.", [2, 3], [0.45, "charme"],
    ["Ton auteur reçoit le prix. La maison fait un bond de notoriété et tu es cité dans toute la presse.", { $: "s0.5", repute: 6, P: [3, 5, 8, 2], promote: true }],
    ["Il est finaliste. Le catalogue en profite tout de même.", { $: "s0.15", P: [2, 3, 3, 1] }],
    ["Une rumeur de copinage entache la sélection. Le prix est retiré à ton auteur.", { repute: -5, bonheur: -5, P: [-1, -2, -5, 5] }], { req: "edit_decouverte", w: 6 });
  t("directeur_editorial", "🏛️", "Devenir directeur éditorial", "La directrice part. Les auteurs t'appellent pour te féliciter avant même que tu sois nommé.", [2, 3], [0.5, "ambition"],
    ["Tu prends la tête de la maison. Ton premier catalogue mêle prudence et audace et les libraires adorent.", { $: "s0.4", repute: 5, bonheur: 5, P: [3, 5, 7, 3], promote: true }], null,
    ["Les actionnaires choisissent un gestionnaire. Tu restes éditeur, plus libre mais moins puissant.", { bonheur: -3, P: [1, 1, 0, 2] }], { req: "edit_collection", w: 7 });
}
