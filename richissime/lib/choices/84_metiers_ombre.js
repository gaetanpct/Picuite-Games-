// Choix de métier, famille ombre et indépendants. Une série personnalisée par profession.
const { M } = require("../prokit");

// Les histoires de cette famille sont de la fiction de jeu. Elles racontent des destins, jamais des méthodes.

// ---------- Milieu ----------
{
  const t = M("crime");
  t("premier_coup_milieu", "🧤", "Faire ton premier coup", "Un marché bondé, un touriste distrait, un sac entrouvert et une main qui tremble avant de faire le premier geste.", [0, 1], [0.5, "courage"],
    ["Tu repars sans te presser, le cœur battant. Un vieux du quartier te regarde de loin, hoche la tête, te propose un café.", { $: "s0.08", honnete: -2, bonheur: 2, P: [3, 3, 1, 6], flag: { mil_nom: 4 } }],
    ["Tu renonces au dernier moment. Tu rentres bredouille, soulagé et un peu honteux.", { P: [1, 1, 0, 3] }],
    ["Une main te saisit le poignet. Tu es arrêté, tu passes une nuit au poste, ta mère n'en saura rien.", { $: "-s0.05", honnete: -1, bonheur: -5, repute: -3, prison: 1, P: [0, 0, -3, 8] }]);
  t("code_du_quartier", "🤐", "Apprendre la loi du silence", "Un policier t'offre un café et une promesse de clémence si tu lâches un nom. Le quartier te regarde par la vitre.", [0, 3], [0.55, "courage"],
    ["Tu ne dis rien, bois ton café, remercies poliment. Le soir, un ancien te tape l'épaule, ton nom compte désormais.", { honnete: -1, repute: 1, bonheur: 3, P: [3, 5, 2, 6], flag: { mil_nom: 6 } }],
    ["Tu donnes un nom sans importance, un homme déjà fini. Tu respires, tu sais que ça se saura.", { honnete: -2, bonheur: -2, P: [1, -1, -1, 6] }],
    ["Tu parles. Le quartier le sait avant la fin de la semaine, plus aucune porte ne s'ouvre pour toi.", { honnete: -2, bonheur: -5, repute: -4, P: [-2, -4, -4, 9] }]);
  t("dette_de_jeu_milieu", "🎲", "Régler une dette", "Un homme à qui tu dois de l'argent, un rendez-vous dans un café sans fenêtre, une conversation très calme.", [1, 3], [0.5, "prudent"],
    ["Tu payes, avec intérêts. L'homme te donne une poignée de main, te considère désormais comme un homme sérieux.", { $: "-s0.15", repute: 2, bonheur: 1, P: [3, 4, 2, 5] }],
    ["Tu demandes un délai, tu obtiens trois semaines. Tu travailles jour et nuit pour tenir.", { $: "-s0.08", bonheur: -3, P: [1, 1, 0, 7] }],
    ["Tu tentes de disparaître. On te retrouve en quinze jours, la leçon est coûteuse et douloureuse.", { $: "-s0.3", sante: -3, bonheur: -6, P: [-1, -2, -2, 10] }]);
  t("recrue_loyale", "🫂", "Prendre un jeune sous ton aile", "Un gamin de seize ans traîne dans ton café, il t'admire, il veut « faire comme toi ».", [1, 4], [0.55, "bonte"],
    ["Tu le renvoies à l'école avec un mot d'une dureté tendre. Des années plus tard, il te remercie, devenu cuisinier.", { bonte: 3, bonheur: 5, repute: 1, P: [2, 5, 2, 2] }],
    ["Tu le laisses traîner, sans l'aider ni l'écarter. Il disparaît un jour, tu ne sauras jamais où.", { bonheur: -2, P: [1, 1, 0, 3] }],
    ["Tu l'entraînes dans une affaire. Il est arrêté à ta place, sa mère te regarde dans la rue sans un mot.", { bonte: -3, bonheur: -6, repute: -3, P: [-1, -3, -3, 8] }]);
  t("police_pression", "🚔", "Subir la pression de la police", "Un commissaire connaît ton nom, vient s'asseoir à ta table, parle de ta mère et de ton frère sans te regarder.", [2, 4], [0.5, "intel"],
    ["Tu restes calme, parles de football, laisses le café refroidir. Il se lève, pas plus avancé, tu paies l'addition.", { repute: 2, bonheur: 2, P: [4, 4, 3, 6] }],
    ["Tu te laisses déstabiliser. Il comprend que tu hésites, tu passes des mois à regarder derrière toi.", { bonheur: -3, P: [1, 0, 0, 8] }],
    ["Tu perds ton sang-froid. Une perquisition suit, des preuves sont saisies, un juge te convoque.", { $: "-s0.2", bonheur: -6, repute: -5, prison: 1, P: [-1, -3, -4, 10] }]);
  t("affaire_honnete_facade", "🏪", "Ouvrir une affaire légale", "Un petit restaurant de quartier, une licence, un prête-nom, une comptabilité propre sur le papier.", [2, 4], [0.5, "ambition"],
    ["Ton restaurant devient une adresse. Le quartier y mange, les voisins sourient, tu manges toi aussi, tranquille.", { $: "s0.4", bonheur: 5, repute: 3, P: [3, 5, 4, 5], flag: { mil_facade: 7 } }],
    ["Ton restaurant tient, sans plus. Les charges sont lourdes, les clients fidèles.", { $: "s0.05", P: [2, 3, 2, 5] }],
    ["Un contrôle fiscal s'abat sur la salle. Ton comptable pâlit, tu paies sans broncher, l'affaire ferme.", { $: "-s0.3", bonheur: -5, repute: -3, P: [-1, -3, -2, 9] }]);
  t("trahison_associe", "🗡️", "Déjouer une trahison", "Un associé de vingt ans parle trop vite, déplace des sommes, évite ton regard à chaque dîner.", [2, 4], [0.5, "intel"],
    ["Tu reçois les preuves avant lui, lui offres la possibilité de partir. Il disparaît, tu ne reparles jamais de lui.", { $: "s0.05", repute: 3, bonheur: -1, P: [4, 3, 4, 7] }],
    ["Tu fais semblant de rien, surveilles, hésites. La tension grandit, le doute te ronge.", { bonheur: -3, P: [2, 0, 1, 8] }],
    ["Tu sous-estimes la menace. Il t'attaque en premier, tu perds une partie de tes affaires et de ton calme.", { $: "-s0.25", bonheur: -6, repute: -3, P: [-1, -3, -3, 10] }]);
  t("guerre_de_territoire", "⚔️", "Éviter une guerre de territoire", "Un clan voisin empiète sur ton quartier, des insultes, des messages codés, des silences lourds.", [3, 4], [0.5, "charme"],
    ["Tu proposes une rencontre à neutre. Un accord est trouvé, des mains sont serrées, la rue respire.", { $: "s0.2", repute: 4, bonheur: 4, P: [5, 6, 5, 7], flag: { mil_paix: 8 } }],
    ["Tu réponds par la force. La rue se couvre de rumeurs, la police s'en mêle, le bilan est lourd.", { $: "-s0.1", bonheur: -5, repute: -2, prison: 1, P: [1, -2, -2, 10] }],
    ["Tu cèdes une partie de ton territoire. Les tiens te reprochent ta faiblesse.", { $: "-s0.15", bonheur: -3, repute: -2, P: [2, -1, -1, 7] }]);
  t("ceremonie_mariage_milieu", "🎉", "Parrainer un mariage", "La fille d'un vieil ami se marie, toute la ville est invitée, tu es placé à la table d'honneur.", [3, 4], [0.55, "charme"],
    ["Tu offres un cadeau généreux, danses avec la mariée, fais honneur au repas. La ville parle de toi avec des sourires.", { $: "-s0.05", bonte: 1, repute: 4, bonheur: 6, P: [3, 6, 5, 3] }],
    ["Tu viens, tu salues, tu repars tôt. On note ton absence prolongée.", { P: [2, 2, 2, 3] }],
    ["Tu ne viens pas. L'ami le prend mal, un froid s'installe entre vos deux familles.", { bonheur: -3, repute: -2, P: [0, -1, -1, 4] }]);
  t("parrain_succession", "👑", "Prendre la place du parrain", "Le vieux chef s'efface, les clans te regardent, une réunion sans paroles s'annonce, tu entres dans la salle.", [4, 4], [0.45, "ambition"],
    ["Les clans te saluent d'un mot. Tu règnes avec douceur, une main de fer dans un gant de velours, ton nom devient un secret de rue.", { $: "s2", repute: 5, bonheur: 4, P: [5, 5, 6, 8], promote: true }],
    ["Tu prends la place à moitié. La rue se divise, tu gouvernes un royaume en miettes.", { $: "s0.3", P: [3, 3, 3, 8] }],
    ["Un rival prend la salle avant toi. Tu te retires, vivant, humilié, honnête avec toi-même.", { bonheur: -5, repute: -3, P: [1, -2, -2, 8] }], { req: "mil_nom", w: 6 });
  t("repentir_parrain", "🕯️", "Faire la paix avec toi-même", "Un soir de décembre, un vieux prêtre, une confession qui dure trois heures, un silence de plomb.", [4, 4], [0.6, "bonte"],
    ["Tu confesses, pleures, offres une partie de ta fortune à des œuvres. Le prêtre te sert la main, tu rentres plus léger.", { $: "-s0.3", bonte: 3, honnete: 3, bonheur: 8, repute: 2, P: [2, 3, 2, -3] }], null,
    ["Tu te tais. Tu sors dans la nuit sans tourner la tête, sans paix, sans regret affiché.", { bonheur: -2, P: [1, 0, 0, 3] }], { req: "mil_facade", w: 6 });
}

// ---------- Piratage ----------
{
  const t = M("hacker");
  t("premier_defi_code", "💻", "Relever ton premier défi", "Un forum de passionnés, une énigme à déchiffrer en une nuit, une pizza froide et un écran qui scintille.", [0, 1], [0.5, "intel"],
    ["Tu résous l'énigme avant l'aube. Le forum t'applaudit, un ancien te glisse un message d'encouragement.", { $: "s0.03", bonheur: 4, repute: 2, P: [5, 3, 3, 3], flag: { hack_nom: 4 } }],
    ["Tu bloques sur la dernière étape. Tu t'endors sur le clavier, tu reprends le lendemain.", { P: [2, 1, 1, 3] }],
    ["Tu abandonnes. Un autre résout l'énigme pendant que tu dors, tu rumines.", { bonheur: -3, P: [0, 0, 0, 3] }]);
  t("alerte_ethique", "⚖️", "Choisir ton camp", "Tu découvres une faille dans le site d'une petite mairie. Tu peux la signaler, la garder, ou la montrer à tes amis.", [0, 3], [0.55, "honnete"],
    ["Tu préviens la mairie discrètement. Un technicien te remercie, la faille est comblée, ton nom reste secret.", { honnete: 3, bonheur: 3, repute: 3, P: [4, 3, 4, 3], flag: { hack_blanc: 7 } }],
    ["Tu gardes l'information pour toi. Tu t'en méfies, tu la jettes dans un tiroir.", { P: [2, 1, 0, 3] }],
    ["Tu montres la faille à des amis. L'un d'eux l'exploite, la mairie porte plainte, on remonte jusqu'à toi.", { honnete: -3, bonheur: -6, repute: -4, prison: 1, P: [-1, -2, -4, 9] }]);
  t("recrutement_entreprise", "🏢", "Recevoir une offre honnête", "Un grand groupe t'écrit, parle de « tests d'intrusion » payés, de contrats clairs, d'un bureau avec une plante verte.", [1, 3], [0.5, "prudent"],
    ["Tu acceptes. Tu passes des tests officiels, tu es payé pour déjouer des pirates. Ta mère comprend enfin ton métier.", { $: "s0.3", repute: 4, bonheur: 5, P: [5, 4, 5, 3], promote: true, flag: { hack_blanc: 7 } }],
    ["Tu refuses, préférant ta liberté. Le recruteur laisse une carte, tu la gardes.", { P: [2, 1, 1, 3] }],
    ["Tu ignores le message. Un autre y répond, la chance passe, tu y penses parfois.", { bonheur: -2, P: [1, 0, 0, 3] }]);
  t("traque_police_cyber", "🚓", "Sentir la police sur ta piste", "Un message inhabituel dans une boîte mail, des voitures banalisées dans ta rue, un silence suspect sur un forum.", [1, 3], [0.5, "prudent"],
    ["Tu coupes tout, efface tes traces, arrêtes les affaires un an. L'orage passe, tu respires.", { $: "-s0.05", bonheur: -1, P: [3, 2, 3, 5] }],
    ["Tu changes de ville, d'appareils, de réseau. Tu vis comme un fantôme quelques mois.", { $: "-s0.1", bonheur: -3, P: [2, 1, 1, 7] }],
    ["Tu te crois trop malin. La perquisition arrive un matin à l'aube, avec une équipe silencieuse.", { $: "-s0.3", bonheur: -7, repute: -5, prison: 1, P: [-2, -3, -5, 10] }]);
  t("fuite_donnees", "🔓", "Découvrir une fuite massive", "Un serveur oublié, des millions de noms, une tentation de tout copier et un frisson de devoir.", [1, 3], [0.55, "honnete"],
    ["Tu alertes l'autorité compétente et l'entreprise. Les données sont sécurisées, un journal te cite comme « lanceur d'alerte anonyme ».", { honnete: 3, repute: 5, bonheur: 4, P: [4, 3, 6, 5], flag: { hack_blanc: 8 } }],
    ["Tu fais comme si de rien n'était. Une semaine plus tard, un autre signale la fuite, tu te sens lâche.", { bonheur: -2, P: [1, 0, 0, 4] }],
    ["Tu copies les données pour « les protéger ». L'enquête te retrouve, le chef d'accusation est lourd.", { $: "-s0.3", honnete: -4, bonheur: -7, repute: -6, prison: 1, P: [-2, -3, -6, 10] }]);
  t("equipe_pirates", "🧑‍💻", "Rejoindre un collectif", "Un groupe de passionnés publie des failles, défend la liberté de l'information, se réunit dans une salle de cinéma abandonnée.", [1, 3], [0.5, "sociable"],
    ["Tu rejoins le collectif. Vous publiez ensemble des audits, vous aidez des associations. Tu te sens appartenir à quelque chose.", { bonte: 1, repute: 3, bonheur: 5, P: [4, 5, 4, 4], flag: { hack_nom: 7 } }],
    ["Tu participes de loin, sous pseudonyme. Tu apprends, tu donnes, tu ne te dévoiles pas.", { P: [3, 3, 2, 3] }],
    ["Un membre du collectif est arrêté, le groupe se dissout dans la méfiance. Tu restes seul face à l'écran.", { bonheur: -4, P: [1, -2, -1, 8] }]);
  t("concours_securite", "🏁", "Participer à un concours international", "Un concours de sécurité informatique en direct, mille équipes, des heures d'épreuves, un classement qui défile.", [2, 3], [0.45, "intel"],
    ["Ton équipe se classe dans les dix premières. Un grand groupe t'offre un contrat, ton nom circule dans le milieu.", { $: "s0.5", repute: 6, bonheur: 6, P: [6, 5, 7, 3], flag: { hack_nom: 8 } }],
    ["Ton équipe termine au milieu. Tu apprends dix techniques, tu repars heureux.", { $: "s0.03", P: [4, 3, 3, 3] }],
    ["Une panne de ta machine te coûte les trois dernières épreuves. Tu rentres brisé.", { bonheur: -4, P: [2, 0, 0, 4] }], { req: "hack_nom", w: 6 });
  t("victime_attaque", "😨", "Voir un proche attaqué", "Ta sœur te montre un message de menace, une extorsion, un site piraté qui diffuse sa photo.", [2, 3], [0.55, "bonte"],
    ["Tu l'aides à tout sécuriser, à porter plainte, à rester forte. L'attaquant est retrouvé, elle te serre dans ses bras.", { bonte: 3, bonheur: 4, repute: 3, P: [4, 5, 4, 5] }],
    ["Tu l'aides sans bruit à effacer les traces. Elle va mieux, la peur reste.", { P: [3, 3, 2, 5] }],
    ["Tu ne sais pas comment l'aider, tu t'en veux. Elle te regarde avec une tendresse blessée.", { bonheur: -5, P: [1, 0, 0, 5] }]);
  t("fantome_reseau", "👻", "Disparaître du réseau", "Un nom effacé, un compte supprimé, une vie sans trace numérique. Une ambition ou un exil.", [3, 3], [0.5, "prudent"],
    ["Tu disparais avec méthode, gardes quelques contacts de confiance. Tu vis calmement, sans être retrouvé.", { $: "s0.2", bonheur: 4, P: [3, 3, 3, -3] }],
    ["Tu hésites, tu laisses des traces, tu reviens. La vie numérique te rattrape, tu l'acceptes.", { P: [2, 2, 2, 3] }],
    ["Une erreur d'une seconde te dévoile. Un ancien rival te retrouve, tu paies cher cette seconde.", { $: "-s0.3", bonheur: -6, repute: -3, P: [0, -3, -3, 10] }], { req: "hack_nom", w: 6 });
  t("maitre_du_reseau", "👑", "Devenir une légende du réseau", "Ton nom circule en chuchotements, des jeunes t'imitent, des directeurs de sécurité te craignent.", [3, 3], [0.45, "intel"],
    ["Tu choisis le côté lumineux. Tu deviens consultant célèbre, conférencier, auteur. Ton nom devient synonyme d'expertise.", { $: "s1.5", honnete: 2, repute: 8, bonheur: 7, P: [6, 6, 9, 4], promote: true, pub: "📣 $nom devient une légende de la sécurité informatique." }],
    ["Tu poursuis ton chemin à l'ombre. L'argent coule, le sommeil se fait court.", { $: "s0.6", honnete: -1, P: [5, 3, 3, 7] }],
    ["Un ancien associé te dénonce. Une enquête internationale s'ouvre, ta chute est spectaculaire.", { $: "-s0.5", honnete: -3, bonheur: -8, repute: -8, prison: 1, P: [-3, -4, -8, 10] }], { req: "hack_blanc", w: 6 });
}

// ---------- Vente peu scrupuleuse ----------
{
  const t = M("vendeur_douteux");
  t("premier_client_vdt", "🚗", "Vendre ta première voiture", "Un client aux yeux hésitants, un modèle qui a connu des jours meilleurs, un compteur qui dit une chose et un moteur qui en murmure une autre.", [0, 1], [0.5, "charme"],
    ["Tu présentes la voiture avec franchise, avec ses défauts et ses qualités. Le client sourit, signe, te recommande à son voisin.", { $: "s0.08", honnete: 2, repute: 3, bonheur: 3, P: [3, 5, 4, 2], flag: { vdt_confiance: 5 } }],
    ["Tu enjolives un peu. Le client signe, tu dors un peu moins bien.", { $: "s0.12", honnete: -2, P: [2, 3, 0, 4] }],
    ["Tu enjolives beaucoup. Le client revient, furieux, avec un mécanicien et un huissier.", { $: "-s0.15", honnete: -3, repute: -5, bonheur: -4, P: [-1, -2, -4, 7] }]);
  t("client_pauvre", "🪙", "Résister à la pitié", "Une mère de famille, une voiture à vingt mille kilomètres de l'usure, un budget serré et un sourire fatigué.", [0, 2], [0.55, "bonte"],
    ["Tu lui proposes une voiture honnête, au juste prix. Elle te remercie, te serre la main, ton patron te regarde de travers mais sourit.", { $: "-s0.02", bonte: 3, bonheur: 5, repute: 4, P: [2, 5, 5, 2], flag: { vdt_confiance: 7 } }],
    ["Tu lui vends ce qu'elle peut payer. Elle part contente, tu te sens neutre.", { $: "s0.05", P: [2, 3, 1, 2] }],
    ["Tu lui vends une voiture bien trop chère. Elle revient trois fois pour les pannes, tu l'évites.", { $: "s0.2", bonte: -3, honnete: -3, bonheur: -3, repute: -4, P: [0, -1, -4, 5] }]);
  t("enquete_consommateurs", "🧾", "Subir un contrôle", "Un inspecteur de la répression des fraudes pousse la porte, lit tes contrats, s'arrête sur deux lignes.", [1, 2], [0.5, "prudent"],
    ["Tes contrats sont clairs. L'inspecteur repart, tu soupires, tu changes une formule pour la rendre plus limpide.", { honnete: 1, repute: 2, P: [3, 2, 3, 4] }],
    ["Il relève une petite irrégularité, tu paies une amende raisonnable. La leçon passe.", { $: "-s0.05", P: [1, 0, 0, 6] }],
    ["Il trouve des pratiques trompeuses. Une amende lourde, la presse locale, un silence glacial dans ton showroom.", { $: "-s0.25", honnete: -3, repute: -6, bonheur: -5, P: [-2, -3, -6, 9] }]);
  t("offre_exceptionnelle", "📣", "Lancer une offre « exceptionnelle »", "Un week-end d'affaires, des banderoles jaunes, un haut-parleur qui crie et un voisin qui sourit, goguenard.", [1, 2], [0.5, "creatif"],
    ["L'offre est claire, les prix sont réels, la foule arrive. Tu vends vingt voitures, ton voisin vient te féliciter.", { $: "s0.3", repute: 3, bonheur: 5, P: [3, 6, 4, 3] }],
    ["L'offre attire peu de monde. Tu vends quatre voitures, tu rentres reposé.", { $: "s0.05", P: [2, 2, 2, 2] }],
    ["L'offre est trompeuse, un client le prouve sur les réseaux. Une avalanche d'avis, le week-end vire au cauchemar.", { $: "-s0.15", honnete: -2, repute: -6, bonheur: -5, P: [-1, -2, -5, 8] }]);
  t("marchand_tapis", "🪄", "Vendre un « tapis volant »", "Un client curieux, un tapis ancien, une histoire que tu es en train d'inventer, des yeux qui s'illuminent.", [1, 2], [0.5, "charme"],
    ["Tu racontes une belle histoire, vraie ou presque. Le client achète le tapis et l'histoire, il rit, te le dit plus tard.", { $: "s0.15", repute: 3, bonheur: 5, P: [3, 6, 4, 2], flag: { vdt_conteur: 6 } }],
    ["Tu vends le tapis au prix du marché. Une vente propre, un peu fade.", { $: "s0.05", P: [2, 2, 2, 2] }],
    ["Tu inventes un pedigree complet. Un expert dément l'histoire, le client te fait un procès.", { $: "-s0.2", honnete: -3, repute: -5, bonheur: -4, P: [-1, -2, -4, 7] }]);
  t("concurrent_deloyal", "🥷", "Face à un concurrent déloyal", "Un confrère copie tes annonces, casse tes prix, raconte du mal de toi dans le quartier.", [1, 2], [0.5, "charme"],
    ["Tu réponds par la qualité, un service irréprochable. Les clients reviennent, le concurrent s'épuise.", { $: "s0.1", repute: 3, bonheur: 3, P: [3, 5, 4, 4] }],
    ["Tu baisses tes prix pour résister. La marge fond, les clients restent.", { $: "-s0.05", P: [1, 2, 0, 5] }],
    ["Tu réponds par des rumeurs. La guerre s'enflamme, un huissier vient chez vous deux.", { $: "-s0.1", honnete: -2, repute: -4, bonheur: -4, P: [-1, -2, -3, 8] }]);
  t("client_celebre_vdt", "⭐", "Servir un client célèbre", "Un footballeur passe à ton showroom, regarde trois voitures, demande un prix juste devant ses amis.", [1, 2], [0.5, "charme"],
    ["Tu lui fais un prix franc. Il achète, publie une photo, ton showroom devient la mode du mois.", { $: "s0.3", repute: 5, bonheur: 5, P: [3, 6, 6, 3] }],
    ["Tu lui fais un prix correct. Il achète et repart, sans bruit.", { $: "s0.1", P: [2, 3, 2, 2] }],
    ["Tu gonfles le prix en croyant qu'il ne remarquera pas. Il le dit à ses amis, ta réputation en pâtit.", { honnete: -2, repute: -4, bonheur: -3, P: [0, -1, -3, 5] }]);
  t("garantie_longue", "📜", "Proposer une garantie à vie", "Une idée simple, risquée, claire. Tu promets de réparer gratuitement la voiture tant que le client la possède.", [2, 2], [0.5, "ambition"],
    ["Les clients adorent. Tu gagnes en confiance, tu vends deux fois plus. Tu fais le calcul, ça tient.", { $: "s0.4", honnete: 2, repute: 5, bonheur: 5, P: [4, 6, 6, 4], flag: { vdt_confiance: 8 } }],
    ["La garantie pèse sur ta trésorerie. Tu la limites, tu rassures tes clients, tu continues.", { $: "s0.05", P: [2, 3, 3, 5] }],
    ["Trois pannes coûteuses arrivent le même mois. La garantie te met au bord de la faillite.", { $: "-s0.3", bonheur: -6, P: [0, -2, -1, 9] }]);
  t("roi_du_bon_plan", "👑", "Devenir le roi du bon plan", "Un nom dans la ville, une enseigne rouge, un sourire sur un panneau géant, un fils qui rêve de prendre la suite.", [2, 2], [0.5, "charme"],
    ["Tu règnes avec un sourire honnête. Les gens te saluent dans la rue, les concurrents t'envient et te respectent.", { $: "s1", honnete: 2, repute: 7, bonheur: 7, P: [4, 6, 8, 3], promote: true }],
    ["Tu tiens ton affaire avec ruse. Les clients viennent, certains reviennent, d'autres jurent de ne plus revenir.", { $: "s0.4", P: [3, 4, 4, 4] }],
    ["Un scandale éclate, un journal te surnomme « le roi des arnaques ». Tu te défends mal, l'enseigne ferme.", { $: "-s0.4", honnete: -3, repute: -8, bonheur: -7, P: [-2, -4, -8, 10] }], { req: "vdt_confiance", w: 6 });
  t("honnete_dernier", "🌅", "Faire amende honorable", "Un vieux client revient avec sa voiture, il te dit qu'elle l'a mené jusque chez sa petite-fille pendant vingt ans.", [2, 2], [0.65, "bonte"],
    ["Tu lui offres la révision, vous parlez deux heures. Tu avoues en riant tes premiers mensonges, il pardonne, vous trinquez.", { bonte: 2, honnete: 3, bonheur: 8, repute: 3, P: [2, 5, 4, -2] }], null,
    ["Tu lui offres un café et un sourire. Tu gardes l'histoire, tu la raconteras un jour.", { bonheur: 4, P: [1, 3, 2, 0] }], { req: "vdt_conteur", w: 6 });
}

// ---------- Recouvrement ----------
{
  const t = M("recouvrement");
  t("premier_appel_rec", "📞", "Passer ton premier appel", "Un dossier de dix mille euros, un homme qui décroche, une voix éteinte, un script à respecter.", [0, 1], [0.5, "charme"],
    ["Tu écoutes, proposes un échéancier réaliste. L'homme te remercie, il a l'air soulagé, tu notes un premier paiement.", { $: "s0.05", bonte: 1, honnete: 1, bonheur: 3, repute: 3, P: [4, 5, 4, 3], flag: { rec_humain: 5 } }],
    ["Tu suis le script à la lettre. L'homme raccroche, tu rappelles le lendemain.", { P: [2, 1, 1, 4] }],
    ["Tu hausses le ton. Il raccroche, dépose une plainte, ta responsable te convoque.", { bonheur: -4, repute: -3, P: [0, -1, -2, 6] }]);
  t("debiteur_en_larmes", "😢", "Entendre un débiteur pleurer", "Une femme de soixante-huit ans, une facture d'hôpital, une pension minuscule, une phrase qui s'étrangle.", [0, 2], [0.55, "bonte"],
    ["Tu suspends le dossier, cherches une solution avec une assistante sociale. Elle te remercie, tu pleures un peu à ton tour.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 5, 4, 3], flag: { rec_humain: 7 } }],
    ["Tu proposes un nouvel échéancier, tu respires, tu raccroches avec un nœud dans le ventre.", { P: [2, 2, 2, 5] }],
    ["Tu appliques la procédure sans état d'âme. Elle règle, tu t'en veux, tu repenses à sa voix pendant des semaines.", { $: "s0.1", bonte: -2, bonheur: -5, P: [1, 0, -1, 6] }]);
  t("pression_hierarchie", "📈", "Résister à la pression des chiffres", "Ton chef veut dix pour cent de plus, il parle de primes, il parle de « méthodes plus efficaces ».", [1, 2], [0.55, "honnete"],
    ["Tu proposes des résultats par la négociation, pas par la pression. Les chiffres montent, ton chef ravale ses mots.", { $: "s0.1", honnete: 2, repute: 4, P: [4, 4, 5, 5] }],
    ["Tu augmentes le rythme sans changer ta méthode. Tu atteins presque la cible, tu te fatigues.", { sante: -1, P: [2, 1, 1, 6] }],
    ["Tu dépasses les bornes pour gagner ta prime. Une plainte aboutit, tu es mis à pied, tu te sens sale.", { honnete: -3, bonheur: -5, repute: -5, P: [-1, -2, -4, 9], fire: true }]);
  t("huissier_expulsion", "🚪", "Assister à une expulsion", "Une famille, des cartons, un petit garçon qui regarde sa chambre vide, deux policiers qui attendent.", [1, 2], [0.5, "courage"],
    ["Tu proposes à la famille un relogement temporaire, tu obtiens un délai de quinze jours. La mère te serre la main sans parler.", { bonte: 3, bonheur: 4, repute: 3, P: [3, 5, 4, 5] }],
    ["Tu fais ton travail, rapidement. La famille s'en va, tu rentres chez toi vidé.", { bonheur: -4, P: [1, 0, 0, 6] }],
    ["Tu t'énerves face à un homme qui refuse de partir. L'incident tourne mal, une enquête s'ouvre.", { $: "-s0.1", bonheur: -5, repute: -4, P: [0, -2, -3, 9] }]);
  t("debiteur_arrogant", "🧥", "Affronter un débiteur arrogant", "Un homme riche qui doit quatre-vingt mille euros, des yeux moqueurs, un avocat qui sourit.", [1, 2], [0.5, "intel"],
    ["Tu prépares ton dossier, tes pièces. L'avocat se tait, l'homme paie en trois fois, tu rentres avec un sourire d'enfant.", { $: "s0.3", repute: 5, bonheur: 4, P: [5, 4, 5, 5], flag: { rec_flair: 7 } }],
    ["Tu obtiens un accord partiel. Tu récupères la moitié, tu laisses le reste à un juge.", { $: "s0.1", P: [3, 3, 3, 5] }],
    ["Tu te laisses piéger par une clause. L'homme gagne, tu rentres humilié.", { bonheur: -4, repute: -3, P: [1, -1, -2, 6] }]);
  t("fraude_decouverte", "🕵️", "Découvrir une fraude", "Un dossier trop propre, une société fantôme, un « débiteur » qui n'existe pas. Un détail te frappe.", [1, 2], [0.55, "honnete"],
    ["Tu signales, remontes la piste. L'affaire est démantelée, ton nom est cité dans un rapport, tu rougis.", { $: "s0.2", honnete: 3, repute: 5, bonheur: 4, P: [5, 4, 6, 5], flag: { rec_flair: 7 } }],
    ["Tu en parles à ton chef, il hausse les épaules. L'affaire s'éteint, un doute reste.", { P: [2, 1, 1, 5] }],
    ["Tu ignores l'indice. L'affaire éclate un an plus tard, ton nom est cité parmi ceux qui ont traité les dossiers.", { honnete: -1, repute: -3, bonheur: -3, P: [0, -1, -2, 7] }]);
  t("formation_jeunes_rec", "🧑‍🏫", "Former les nouveaux", "Cinq jeunes recrues, un salon de formation, un jeu de rôle où tu joues le débiteur, des yeux écarquillés.", [1, 2], [0.5, "bonte"],
    ["Tu leur montres la patience, l'écoute, la fermeté polie. Les chiffres s'améliorent, l'ambiance aussi.", { bonte: 1, bonheur: 4, repute: 3, P: [4, 5, 4, 3] }],
    ["Tu les formes à la méthode. Ils appliquent, sans âme, ça marche à peu près.", { P: [3, 3, 3, 3] }],
    ["Tu leur donnes des conseils trop durs. L'un d'eux démissionne en larmes, tu t'en veux.", { bonheur: -4, repute: -2, P: [1, -1, -1, 5] }]);
  t("audit_ethique_rec", "📋", "Passer un audit éthique", "Une ONG de consommateurs épluche les méthodes du secteur, une journaliste te pose des questions franches.", [2, 2], [0.55, "honnete"],
    ["Tu réponds avec transparence, expliques tes méthodes. L'article te cite comme un modèle d'équilibre.", { honnete: 2, repute: 6, bonheur: 4, P: [4, 4, 6, 4], flag: { rec_humain: 8 } }],
    ["Tu te protèges derrière les procédures. L'article est neutre, tu gardes la face.", { P: [3, 2, 3, 4] }],
    ["Tu te braques. Ta phrase est citée hors contexte, un scandale éclate, ton employeur te lâche.", { bonheur: -5, repute: -6, P: [-1, -3, -5, 8] }]);
  t("directeur_creances", "👑", "Prendre la direction des créances", "Cent agents, des milliers de dossiers, un conseil d'administration, une culture d'entreprise à écrire.", [2, 2], [0.5, "ambition"],
    ["Tu changes la culture, la rends humaine. Les résultats montent, les plaintes baissent, les agents restent.", { $: "s0.6", bonte: 1, repute: 6, bonheur: 6, P: [5, 6, 7, 4], promote: true }],
    ["Tu tiens le service avec rigueur. Les chiffres sont bons, les cœurs froids.", { $: "s0.2", P: [3, 3, 4, 4] }],
    ["Un scandale de méthodes éclate. Une enquête, un changement de direction, tu quittes la maison sans fanfare.", { $: "-s0.2", bonheur: -6, repute: -5, P: [0, -3, -4, 9] }], { req: "rec_humain", w: 6 });
}

// ---------- Chasse de primes ----------
{
  const t = M("chasseur_primes");
  t("premiere_traque", "🐎", "Faire ta première traque", "Un fugitif de petite envergure, un champ de maïs, un cheval fatigué, un shérif qui t'a prêté un revolver sans conviction.", [0, 1], [0.5, "courage"],
    ["Tu le surprends au point d'eau, sans violence, avec des mots clairs. Il lève les mains, tu le ramènes, le shérif te paie une bière.", { $: "s0.1", repute: 3, bonheur: 4, P: [4, 4, 3, 6], flag: { prim_nom: 4 } }],
    ["Tu le poursuis trois jours sans le trouver. Tu rentres à vide, épuisé, motivé.", { sante: -1, P: [2, 1, 1, 6] }],
    ["Il te prend de court, te frappe au visage, s'échappe. Tu rentres boiteux, le shérif rit sous cape.", { sante: -3, bonheur: -4, P: [0, -1, -1, 8] }]);
  t("piste_boue", "🌧️", "Suivre une piste dans la boue", "Des traces effacées par la pluie, un village muet, un enfant qui sait quelque chose et ne dit rien.", [0, 2], [0.5, "intel"],
    ["Tu offres un bonbon à l'enfant, écoutes ses silences. Il t'indique du doigt un vieux moulin, tu y trouves l'homme.", { $: "s0.15", repute: 3, bonheur: 4, P: [5, 4, 4, 5] }],
    ["Tu interroges le village à la dure. Personne ne dit rien, tu t'en vas dépité.", { bonheur: -2, P: [1, -1, 0, 5] }],
    ["Tu suis une fausse piste. Le fugitif te double et disparaît vers le nord, tu perds un mois.", { $: "-s0.05", bonheur: -3, P: [0, -1, -1, 6] }]);
  t("dilemme_prisonnier", "⚖️", "Livrer un homme peut-être innocent", "Un homme que tu ramènes jure qu'il a été accusé à tort, il a des yeux fatigués, une alliance et des mains calleuses.", [1, 2], [0.55, "honnete"],
    ["Tu cherches les preuves avant de le livrer. Tu découvres la vérité, tu le libères, le vrai coupable est capturé.", { honnete: 3, bonte: 2, repute: 5, bonheur: 5, P: [5, 4, 6, 6], flag: { prim_nom: 7 } }],
    ["Tu le livres, mais tu lui remets une lettre pour son avocat. Tu rumines quelques semaines.", { $: "s0.1", P: [2, 2, 2, 5] }],
    ["Tu le livres sans te poser de questions. Un an plus tard, tu apprends son innocence, ton honneur s'effrite.", { $: "s0.15", honnete: -2, bonheur: -6, repute: -3, P: [0, -2, -2, 6] }]);
  t("duel_saloon", "🥃", "Affronter un duel de saloon", "Un homme que tu poursuis entre dans le saloon, se tourne vers toi, une salle qui se vide, un piano qui se tait.", [1, 2], [0.45, "courage"],
    ["Tu parles calmement, le désarmes avec des mots plus qu'avec la poudre. Il cède, se rend, la salle respire.", { $: "s0.2", repute: 6, bonheur: 5, P: [5, 5, 6, 9], flag: { prim_nom: 8 } }],
    ["Tu le blesses à l'épaule, il tombe, la salle sort de sa torpeur. Tu le ramènes, tu trembles.", { $: "s0.15", sante: -1, P: [4, 3, 4, 9] }],
    ["Tu es touché au bras. Le médecin du village te soigne, ton adversaire s'enfuit par la porte de derrière.", { sante: -4, bonheur: -4, P: [1, -1, 0, 10] }]);
  t("recompense_partagee", "💰", "Partager la prime", "Un coéquipier t'a sauvé la vie, la prime est de mille dollars, tu peux la garder, la partager, l'oublier.", [1, 2], [0.55, "bonte"],
    ["Tu partages en deux, sans compter. Vous devenez frères d'armes, il te dit un jour qu'il t'aurait suivi n'importe où.", { $: "s0.1", bonte: 2, bonheur: 5, repute: 3, P: [3, 6, 4, 3] }],
    ["Tu lui offres un cheval et un fusil à la place. Il accepte avec un grand sourire.", { $: "-s0.03", bonheur: 3, P: [2, 4, 3, 3] }],
    ["Tu gardes tout, en inventant une dette. Il s'en va, silencieux, tu ne le revois plus.", { $: "s0.1", bonte: -3, bonheur: -4, repute: -2, P: [0, -2, -1, 4] }]);
  t("recompense_piege", "🪤", "Éviter un piège", "Une prime trop belle, un avis de recherche douteux, un commanditaire qui sourit trop, un hôtel isolé.", [1, 2], [0.5, "intel"],
    ["Tu remarques la ruse à temps, envoies un télégramme au shérif. Le piège est déjoué, la bande est arrêtée.", { $: "s0.3", repute: 6, bonheur: 5, P: [6, 4, 6, 7] }],
    ["Tu te méfies, tu renonces. Tu ne sauras jamais ce qui t'attendait.", { P: [3, 2, 2, 4] }],
    ["Tu tombes dans le piège, tu t'en sors à moitié. Un cheval tué, une blessure, une leçon durable.", { $: "-s0.15", sante: -3, bonheur: -5, P: [1, -2, -1, 10] }]);
  t("bande_celebre", "🏴", "Traquer une bande célèbre", "Une bande qui braque les diligences depuis cinq ans, un chef romantique, un peuple qui l'admire.", [2, 2], [0.45, "ambition"],
    ["Tu retournes l'un d'eux sans violence, remontes la piste. La bande est arrêtée, la presse chante ton nom.", { $: "s1", repute: 8, bonheur: 6, P: [6, 5, 8, 8], flag: { prim_legende: 8 }, pub: "📣 $nom capture une bande célèbre." }],
    ["Tu captures deux membres, laisses échapper le chef. La bande se disperse, la légende demeure.", { $: "s0.3", repute: 3, P: [4, 3, 4, 8] }],
    ["La bande te tend une embuscade. Tu t'en sors vivant, les poches vides, honteux.", { $: "-s0.2", sante: -3, bonheur: -5, repute: -3, P: [0, -2, -2, 10] }], { req: "prim_nom", w: 6 });
  t("retraite_etoile", "⭐", "Raccrocher l'étoile", "Un shérif te propose son poste, une femme t'invite à rester, un ranch à vendre, un cheval qui vieillit.", [2, 2], [0.55, "bonte"],
    ["Tu acceptes l'étoile, un ranch, une femme au sourire franc. Tu vieillis sur ton porche, tu racontes tes histoires aux enfants.", { $: "s0.3", bonte: 2, bonheur: 8, repute: 4, P: [3, 5, 5, 2] }],
    ["Tu continues à voyager, un dernier tour, puis un autre. Ton cheval t'attend, tu l'aimes.", { $: "s0.2", P: [3, 3, 4, 5] }],
    ["Tu refuses tout, repars vers l'ouest. Tu disparais des cartes, légendaire et seul.", { bonheur: 2, P: [2, 1, 3, 3] }], { req: "prim_legende", w: 6 });
  t("legende_far_west", "👑", "Entrer dans la légende", "Une chanson sur toi circule dans les saloons, un journaliste de l'Est te rencontre, une statue en bois te ressemble vaguement.", [2, 2], [0.5, "charme"],
    ["Tu racontes tes aventures avec humour et humilité. Le journaliste écrit un livre, ton nom traverse l'océan.", { $: "s1.2", repute: 8, bonheur: 8, P: [4, 6, 9, 3], promote: true }],
    ["Tu laisses la légende vivre sa vie. Tu restes un homme de la plaine, simple.", { $: "s0.3", bonheur: 5, P: [3, 4, 5, 2] }],
    ["Un rival t'accuse de mensonge dans la presse. Un duel de plume s'ensuit, personne n'en sort grandi.", { repute: -3, bonheur: -4, P: [1, -1, -2, 7] }], { req: "prim_legende", w: 6 });
}

// ---------- Braquages ----------
{
  const t = M("braqueur_pro");
  t("premier_guet", "👀", "Faire ton premier guet", "Un coin de rue, un talkie, une mission simple, quarante minutes à regarder passer des gens ordinaires.", [0, 1], [0.5, "prudent"],
    ["Tu tiens ta position avec sang-froid, signales juste ce qu'il faut. L'équipe sort, tu respires, le chef te regarde.", { $: "s0.08", honnete: -2, bonheur: 2, P: [4, 3, 2, 6], flag: { braq_equipe: 4 } }],
    ["Tu perds ta concentration, une voiture passe deux fois. Rien ne se passe, tu te fais copieusement remonter les bretelles.", { P: [1, 0, 0, 6] }],
    ["Tu paniques, quittes ton poste. L'équipe annule tout, ton chef te fait comprendre que c'est fini.", { bonheur: -4, repute: -2, P: [-1, -2, -2, 8] }]);
  t("plan_prepare", "🗺️", "Préparer un plan en secret", "Une nuit de planification, un tableau noir, des plans de bâtiment, un thermos de café et une équipe qui retient son souffle.", [1, 3], [0.5, "intel"],
    ["Ton plan est tel un jeu d'échecs, élégant, sans risque inutile. L'équipe te suit les yeux fermés.", { repute: 3, bonheur: 4, P: [6, 4, 4, 6], flag: { braq_plan: 7 } }],
    ["Ton plan est correct, perfectible. L'équipe te corrige, tu apprends la modestie.", { P: [3, 3, 2, 6] }],
    ["Ton plan comporte un trou majeur. Un confrère le relève à la dernière minute, tu as honte.", { bonheur: -4, repute: -2, P: [1, -1, -1, 7] }]);
  t("loyaute_equipe", "🫱", "Tenir parole", "Un des tiens est arrêté, la police propose un marché, ton nom pourrait lui sauver cinq ans.", [1, 3], [0.55, "courage"],
    ["Tu envoies de l'argent à sa famille, une lettre à son avocat, refuses de parler. Sa loyauté te revient décuplée.", { $: "-s0.1", bonte: 2, bonheur: 3, repute: 2, P: [3, 6, 3, 6], flag: { braq_equipe: 7 } }],
    ["Tu disparais quelques mois, tu laisses l'orage passer. Tu n'es pas fier, tu es en vie.", { bonheur: -3, P: [2, -1, 0, 7] }],
    ["Tu cèdes à la pression, donnes un nom secondaire. L'équipe l'apprend, plus personne ne t'appelle.", { honnete: -2, bonheur: -6, repute: -5, P: [-2, -4, -4, 9] }]);
  t("police_surveillance", "🕶️", "Remarquer une filature", "Une voiture bleue qui revient trois fois, un homme qui lit le même journal, un instinct qui te pique le cou.", [1, 3], [0.5, "intel"],
    ["Tu remarques le truc à temps, annules, rentres chez toi par un chemin détourné. Tu dors mal, mais libre.", { bonheur: -1, P: [4, 2, 3, 6] }],
    ["Tu changes de rue, de rythme. La filature se relâche, tu restes sur tes gardes.", { P: [2, 1, 1, 7] }],
    ["Tu ne vois rien. Un matin, la porte s'ouvre sous un coup de bélier, la machine judiciaire se met en route.", { $: "-s0.3", bonheur: -7, repute: -5, prison: 1, P: [-2, -3, -4, 10] }]);
  t("dilemme_otage", "🕊️", "Éviter la violence", "Un employé s'évanouit de peur, un autre pleure, un troisième hésite à bouger, un moment qui peut tout faire basculer.", [1, 3], [0.55, "bonte"],
    ["Tu parles doucement, rassures, laisses sortir l'employé qui défaille. Personne n'est blessé, l'équipe te respecte plus.", { bonte: 2, bonheur: 3, repute: 2, P: [4, 5, 3, 8], flag: { braq_code: 7 } }],
    ["Tu gardes le contrôle, sans mots. Tout se termine rapidement, sans blessé.", { P: [3, 2, 2, 8] }],
    ["Un collègue s'énerve, un coup part. Personne n'est touché mais la peur ne te quitte plus.", { bonheur: -6, repute: -2, P: [0, -2, -2, 10] }]);
  t("partage_butin", "💼", "Partager le butin", "Un sac, six personnes, un calcul sur une nappe. Quelqu'un voudrait changer les parts.", [1, 3], [0.5, "charme"],
    ["Tu proposes un partage équitable, fidèle aux règles. L'équipe rit de soulagement, personne ne proteste.", { $: "s0.3", bonte: 1, repute: 3, bonheur: 3, P: [3, 5, 3, 5] }],
    ["Tu prends une part plus grosse, au nom du risque. Un silence tendu, quelqu'un en parle plus tard.", { $: "s0.5", honnete: -2, bonheur: -1, P: [2, 0, 0, 6] }],
    ["Tu tentes de te servir en premier. L'équipe te rappelle brutalement à l'ordre, tu perds la moitié de ta part.", { $: "s0.1", honnete: -3, bonheur: -5, repute: -3, P: [0, -3, -2, 7] }]);
  t("grande_banque", "🏦", "Rêver d'un grand coup", "Un coffre légendaire, un réseau de sécurité réputé infaillible, un nom qui revient dans les conversations.", [2, 4], [0.4, "intel"],
    ["Le coup est exécuté à la perfection, sans un blessé. Les journaux parlent d'un chef-d'œuvre, tu n'es jamais retrouvé.", { $: "s2", honnete: -3, bonheur: 5, repute: 3, P: [7, 5, 3, 9], promote: true, flag: { braq_legende: 9 } }],
    ["Le coup est annulé, un détail t'arrête. Tu y renonces, vivant, libre, intact.", { P: [4, 2, 3, 7] }],
    ["Le coup échoue, une alarme que personne n'avait prévue. Tu t'en sors de justesse, ton équipe est décimée.", { $: "-s0.3", bonheur: -7, repute: -3, prison: 1, P: [0, -3, -3, 10] }], { req: "braq_plan", w: 6 });
  t("recrue_talentueuse", "🧑‍🎓", "Former une recrue", "Une jeune femme brillante, ingénieure, intriguée par ton monde, trop honnête pour ton métier.", [2, 4], [0.55, "bonte"],
    ["Tu la détournes de ce chemin, la pousses vers un métier propre. Elle devient experte en sécurité, vous restez amis.", { bonte: 3, bonheur: 5, repute: 2, P: [3, 5, 4, 2] }],
    ["Tu la laisses tenter un petit coup à tes côtés. Elle apprend vite, tu t'inquiètes.", { $: "s0.1", P: [4, 3, 2, 6] }],
    ["Tu l'embarques dans une affaire trop grosse. Elle est arrêtée, tu en gardes un remords tenace.", { bonte: -2, bonheur: -6, repute: -3, P: [-1, -3, -3, 8] }]);
  t("cerveau_retraite", "🌴", "Planifier ta retraite", "Un compte bien rempli, une île au soleil, un passeport impeccable, un dernier regard sur les photos de tes complices.", [3, 4], [0.5, "prudent"],
    ["Tu pars sans un mot, vis modestement, fais du bien autour de toi. Les années passent, tu n'es jamais retrouvé.", { $: "s0.6", bonheur: 8, P: [3, 4, 3, -3] }],
    ["Tu pars mais tu t'ennuies, tu reviens pour un dernier tour. Tu comprends que tu n'es pas fait pour l'oisiveté.", { P: [3, 2, 3, 5] }],
    ["Tu trahis ta propre règle, reviens pour « un dernier coup ». Une équipe de police t'attend à la sortie.", { $: "-s0.4", bonheur: -8, repute: -6, prison: 1, P: [-2, -4, -5, 10] }], { req: "braq_legende", w: 6 });
  t("legende_des_casses", "👑", "Entrer dans la légende des casses", "Des livres sont écrits sur toi, des films te prêtent des traits que tu n'as pas, un vieux policier te cite avec respect.", [4, 4], [0.5, "charme"],
    ["Tu choisis de te taire à jamais. Ton nom reste une rumeur, tu meurs en paix, ta légende te survit.", { $: "s2", bonheur: 7, repute: 6, P: [5, 5, 7, -3], promote: true }],
    ["Tu écris une confession romancée, signée d'un pseudonyme. Elle devient un best-seller, tu ris dans ta barbe.", { $: "s1", bonheur: 6, repute: 5, P: [4, 5, 6, 2] }],
    ["Tu te laisses interviewer. Un journaliste recoupe, ton identité fuit, la dernière année est une cavale.", { $: "-s0.3", bonheur: -6, repute: -4, prison: 1, P: [0, -3, -3, 10] }], { req: "braq_legende", w: 6 });
}

// ---------- Faux d'art ----------
{
  const t = M("faussaire_art");
  t("premiere_copie", "🖼️", "Réussir ta première copie", "Un tableau du dix-neuvième siècle, une toile vierge, un pinceau fin, des nuits de patience.", [0, 1], [0.5, "creatif"],
    ["Ta copie est impeccable. Ton maître la place à côté de l'original, personne ne distingue, il hoche la tête avec fierté.", { $: "s0.05", bonheur: 5, repute: 2, P: [5, 3, 3, 3], flag: { faus_main: 4 } }],
    ["Ta copie est honorable, un peu timide. Ton maître te demande de la refaire.", { P: [3, 1, 1, 3] }],
    ["Ta copie est maladroite, une main trop lourde. Ton maître la retire sans dire un mot, tu comprends.", { bonheur: -3, P: [1, 0, 0, 4] }]);
  t("amour_du_trait", "✒️", "Trouver ta propre main", "Dix ans à imiter les maîtres, une envie de peindre autrement, une toile qui t'appartient enfin.", [0, 3], [0.5, "creatif"],
    ["Tu exposes ta toile, signée de ton nom. Un critique la remarque, un acheteur te sourit, tu pleures dans l'escalier.", { $: "s0.2", honnete: 2, bonheur: 7, repute: 4, P: [5, 4, 5, 3], flag: { faus_nom: 7 } }],
    ["Tu continues les copies, tu peins ton tableau la nuit. Personne ne le verra, tu l'aimes.", { bonheur: 3, P: [3, 1, 1, 3] }],
    ["Tu abandonnes ton projet, trop peur du vide. Tu rumines des mois, la copie continue.", { bonheur: -4, P: [2, 0, 0, 4] }]);
  t("expertise_menace", "🔬", "Éviter une expertise", "Un expert du musée examine une toile, regarde le craquelé, passe un doigt gantelé sur le vernis, fronce un sourcil.", [1, 3], [0.5, "intel"],
    ["Ton travail résiste à l'examen. L'expert signe l'authenticité, tu le regardes sans trembler, tu le salues poliment.", { $: "s0.3", honnete: -3, bonheur: 2, repute: 2, P: [6, 3, 2, 8] }],
    ["L'expert hésite, demande un second avis. Tu disparais quelques mois, tu laisses l'orage passer.", { bonheur: -3, P: [3, 0, 0, 8] }],
    ["L'expert détecte une anomalie moderne. L'affaire est confiée à un juge, la police frappe à ta porte.", { $: "-s0.4", honnete: -3, bonheur: -7, repute: -6, prison: 1, P: [-2, -3, -6, 10] }]);
  t("collectionneur_naif", "🎩", "Rencontrer un collectionneur naïf", "Un homme riche et passionné, des yeux brillants, un désir de posséder un « inédit » que tu pourrais lui fournir.", [1, 3], [0.55, "honnete"],
    ["Tu lui avoues que c'est une copie d'atelier, le lui fais payer le juste prix. Il rit, l'accroche dans son bureau, vous devenez amis.", { $: "s0.1", honnete: 3, bonheur: 5, repute: 3, P: [3, 5, 4, 3] }],
    ["Tu éludes, tu laisses un doute. Il achète, tu dors un peu mal.", { $: "s0.3", honnete: -2, P: [2, 1, 0, 5] }],
    ["Tu lui vends comme un original. Il découvre tout à l'assurance, une plainte, un procès.", { $: "-s0.3", honnete: -4, repute: -7, bonheur: -6, prison: 1, P: [-2, -3, -7, 9] }]);
  t("musee_demande", "🏛️", "Recevoir une commande officielle", "Un musée cherche une copie parfaite d'une œuvre trop fragile pour voyager, un contrat honnête et un prix confortable.", [1, 3], [0.5, "creatif"],
    ["Tu réalises la copie avec amour. Le musée l'expose avec ton nom en petites lettres, tu en tires une fierté inattendue.", { $: "s0.4", honnete: 2, repute: 6, bonheur: 7, P: [6, 4, 6, 2], flag: { faus_nom: 8 } }],
    ["Tu livres une copie honorable. Le musée est satisfait, sans plus.", { $: "s0.1", P: [3, 3, 3, 2] }],
    ["Tu manques le délai de trois semaines. Le musée résilie, un autre faussaire prend ta place, ton nom s'efface.", { bonheur: -4, repute: -2, P: [1, -1, -1, 5] }]);
  t("complice_marchand", "🤝", "Choisir un marchand", "Un marchand charmant propose de « placer » tes œuvres, de garder un silence discret, de prendre soixante pour cent.", [1, 3], [0.5, "prudent"],
    ["Tu lui poses des conditions, tu gardes les originaux. Un partenariat sain, tu gagnes ta vie sans risque.", { $: "s0.2", repute: 3, bonheur: 3, P: [3, 5, 3, 5] }],
    ["Tu acceptes à moitié, tu lui fais confiance. Il te paie en retard, tu t'en accommodes.", { $: "s0.1", P: [2, 2, 1, 5] }],
    ["Il te trahit. Il vend sans te payer, te menace de te dénoncer, tu te retrouves coincé.", { $: "-s0.2", bonheur: -6, repute: -3, P: [0, -3, -2, 9] }]);
  t("conscience_faux", "🫂", "Affronter ta conscience", "Une veuve te raconte avoir vendu un tableau « de son mari » pour payer sa maison, sans savoir qu'il était faux.", [2, 4], [0.55, "bonte"],
    ["Tu retrouves l'acheteur, lui rends la différence anonymement. Tu dors mieux, tu regardes tes pinceaux avec un respect différent.", { $: "-s0.15", bonte: 3, honnete: 2, bonheur: 5, P: [3, 4, 3, 3] }],
    ["Tu envoies de l'argent à la veuve par un tiers. Tu gardes ton secret, ta conscience demeure mal à l'aise.", { $: "-s0.05", bonte: 1, bonheur: 1, P: [2, 2, 1, 4] }],
    ["Tu ne fais rien. Tu vis avec ça, de plus en plus lourd chaque année.", { bonheur: -5, P: [1, 0, -1, 5] }]);
  t("grand_maitre_faux", "🎭", "Imiter un grand maître", "Une toile jamais retrouvée d'un artiste célèbre, un rêve d'imitation, une commande secrète d'un collectionneur.", [2, 4], [0.4, "creatif"],
    ["Ton œuvre est si belle que l'expert la déclare « possible original ». Tu empoches une fortune, tu disparais.", { $: "s2", honnete: -4, bonheur: 4, repute: 2, P: [8, 3, 2, 10], promote: true, flag: { faus_legende: 9 } }],
    ["Tu abandonnes à la dernière minute, trop inquiet. Tu gardes la toile dans un tiroir.", { bonheur: -1, P: [4, 1, 1, 6] }],
    ["Un détail trahit ton œuvre. L'expert te démasque, tu comparais devant un tribunal, tu y laisses tes économies.", { $: "-s0.5", honnete: -4, bonheur: -8, repute: -8, prison: 1, P: [-2, -4, -8, 10] }], { req: "faus_main", w: 6 });
  t("legende_du_faux", "👑", "Devenir une légende du faux", "Un livre sur toi, un surnom, un public qui admire ton audace, un juge qui n'a jamais eu de preuve.", [3, 4], [0.45, "charme"],
    ["Tu publies un recueil de « faux avoués », signés de ton nom. Les musées te commandent des copies, ton nom devient un art.", { $: "s1.5", honnete: 3, repute: 8, bonheur: 8, P: [6, 5, 9, 3], promote: true }],
    ["Tu te retires dans un village du sud, peins pour toi, sans signer. Un calme profond.", { $: "s0.3", bonheur: 7, P: [4, 3, 4, -2] }],
    ["Un journaliste rouvre un vieux dossier. L'enquête te rattrape, la fin de ta carrière est un procès public.", { $: "-s0.4", honnete: -2, bonheur: -7, repute: -6, prison: 1, P: [0, -3, -5, 10] }], { req: "faus_legende", w: 6 });
  t("dernier_pinceau", "🌅", "Poser ton dernier pinceau", "Une dernière toile, une signature à ton nom, un jeune apprenti qui prépare les couleurs.", [4, 4], [0.65, "bonte"],
    ["Tu signes de ton vrai nom, pour la première fois. L'apprenti te regarde, ému, tu lui tends ta palette en souriant.", { bonheur: 9, honnete: 3, repute: 4, P: [3, 6, 5, -3] }], null,
    ["Tu poses ton pinceau, tu rentres à pied sous le soir doux. Tu n'as rien à prouver à personne.", { bonheur: 6, P: [2, 3, 3, -2] }], { req: "faus_nom", w: 6 });
}

// ---------- Mercenariat ----------
{
  const t = M("mercenaire_pro");
  t("premiere_mission_merc", "🪖", "Signer ton premier contrat", "Un bureau discret, un contrat de six mois, un pays que tu ne sais pas placer sur la carte, un sac que tu fais en vingt minutes.", [0, 1], [0.5, "courage"],
    ["Tu poses des questions précises, lis chaque ligne, signes en connaissance de cause. Ton chef apprécie ta rigueur.", { $: "s0.1", repute: 2, bonheur: 3, P: [4, 3, 3, 6], flag: { merc_prudence: 4 } }],
    ["Tu signes vite, sans trop te poser de questions. Le départ est trop rapide, tu en gardes un doute.", { $: "s0.12", P: [2, 1, 1, 7] }],
    ["Tu signes un contrat flou. Sur place, les conditions changent, tu rentres amer et les mains vides.", { $: "-s0.05", bonheur: -4, P: [0, 0, -1, 8] }]);
  t("chaleur_terrain", "☀️", "Tenir sous la chaleur", "Quarante-cinq degrés, des journées de garde à observer un horizon identique, une bouteille d'eau tiède.", [0, 3], [0.5, "courage"],
    ["Tu tiens bon, aides un camarade qui flanche. Le soir, vous partagez une boîte de conserve, vous riez de trop peu.", { sante: -1, bonte: 1, bonheur: 3, P: [4, 5, 3, 6], flag: { merc_camarade: 5 } }],
    ["Tu endures, sans histoire. Tu perds trois kilos, tu y gagnes en dureté.", { sante: -1, P: [2, 2, 2, 6] }],
    ["Un coup de chaleur te foudroie, tu es évacué à l'infirmerie. Un camarade te remplace, tu rumines.", { sante: -3, bonheur: -3, P: [1, 0, 0, 8] }]);
  t("ordre_conscience", "⚖️", "Refuser un ordre", "Un chef te demande de laisser un village sans protection, tu sais ce que cela signifie, il ne te regarde pas.", [1, 3], [0.55, "honnete"],
    ["Tu refuses calmement, proposes une alternative, exposes tes raisons. Le chef cède, le village est protégé, il te dit « bien joué ».", { honnete: 3, bonte: 2, repute: 4, bonheur: 4, P: [4, 4, 5, 7], flag: { merc_prudence: 7 } }],
    ["Tu obéis en silence, tu t'en veux. Tu apprends à choisir tes contrats.", { honnete: -1, bonheur: -3, P: [2, 0, 0, 6] }],
    ["Tu désobéis ouvertement. Ton contrat est résilié, tu es renvoyé chez toi, ton honneur intact, ton compte en banque moins.", { $: "-s0.1", honnete: 2, bonheur: -2, repute: -1, P: [1, -1, 1, 7] }]);
  t("embuscade_route", "💥", "Survivre à une embuscade", "Un convoi sur une piste, un bruit sec, une fumée noire, des cris, un camarade à terre.", [1, 3], [0.5, "courage"],
    ["Tu prends le commandement du groupe, rassures, ramènes tout le monde. Tu pleures de soulagement à l'arrivée, tu es salué.", { sante: -2, bonte: 2, repute: 5, bonheur: 4, P: [6, 5, 5, 9], flag: { merc_camarade: 7 } }],
    ["Tu survis, avec une légère blessure. Le convoi arrive, le bilan est lourd, le silence aussi.", { sante: -3, bonheur: -3, P: [4, 3, 3, 10] }],
    ["Tu es blessé sérieusement, évacué. La convalescence dure des mois, un camarade te tient la main.", { sante: -5, bonheur: -5, P: [1, 1, 1, 10] }]);
  t("paie_en_retard", "💶", "Réclamer ton salaire", "Deux mois sans paie, une compagnie qui promet, un comptable qui s'excuse, des factures qui s'accumulent chez toi.", [1, 3], [0.5, "charme"],
    ["Tu négocies avec calme, obtiens un versement partiel et une garantie écrite. Tu tiens bon, la compagnie respecte.", { $: "s0.15", repute: 2, P: [3, 4, 3, 5] }],
    ["Tu patientes, tu reçois le tout trois semaines plus tard. Tu apprends à garder une réserve.", { $: "s0.05", P: [2, 2, 1, 5] }],
    ["La compagnie fait faillite. Tu ne revois jamais la paie, tu rentres endetté.", { $: "-s0.2", bonheur: -5, P: [0, -1, -1, 7] }]);
  t("retour_foyer_merc", "🏠", "Rentrer chez toi", "Sept mois de terrain, un appartement silencieux, un ami qui parle de séries, un lit trop mou.", [2, 4], [0.55, "bonte"],
    ["Tu prends ton temps, marches beaucoup, parles à un thérapeute. Tu retrouves peu à peu l'envie de rire.", { sante: 2, bonheur: 4, P: [3, 3, 2, -2] }],
    ["Tu te réfugies dans le travail et les contrats. Tu repars deux mois plus tard, sans avoir dormi.", { bonheur: -3, P: [2, 1, 1, 6] }],
    ["Tu t'isoles, tu bois trop, tu t'effaces. Une amie te sauve, tu lui dois la vie.", { sante: -3, bonheur: -5, P: [0, -1, -1, 7] }]);
  t("chef_section_merc", "🎖️", "Commander une section", "Douze hommes, des ordres à transmettre, un contrat de dix mois, un commandant que tu respectes à moitié.", [2, 4], [0.5, "ambition"],
    ["Tu diriges avec fermeté et écoute. Ta section revient entière, ton chef te le dit devant tous.", { $: "s0.3", repute: 5, bonheur: 5, P: [5, 6, 6, 8], promote: true, flag: { merc_commandement: 7 } }],
    ["Tu tiens la section, sans éclat. Quelques blessés légers, aucun drame.", { $: "s0.1", P: [3, 4, 3, 8] }],
    ["Une erreur de jugement coûte la vie à un jeune homme de ta section. Tu écris à sa mère, tu n'as jamais cessé d'y penser.", { bonheur: -8, repute: -3, P: [1, -2, -2, 10] }], { req: "merc_camarade", w: 6 });
  t("contrat_douteux", "📜", "Refuser un contrat douteux", "Un client riche, un pays en crise, une mission à « sécuriser une zone », une prime triple, des silences autour.", [2, 4], [0.55, "honnete"],
    ["Tu poses des questions, comprends l'enjeu, refuses. Un ancien te remercie plus tard, le contrat est confié à un autre, tu dors paisible.", { honnete: 3, bonheur: 3, repute: 3, P: [4, 3, 5, 5] }],
    ["Tu acceptes une version allégée, sans les clauses douteuses. Tu restes prudent.", { $: "s0.2", P: [3, 2, 2, 7] }],
    ["Tu acceptes sans trop regarder. Tu découvres sur place l'ampleur des abus, tu démissionnes dans la honte.", { $: "s0.3", honnete: -3, bonheur: -7, repute: -5, P: [0, -3, -4, 10] }]);
  t("commandant_compagnie", "👑", "Devenir commandant de compagnie", "Deux cents hommes, des contrats de plusieurs pays, des juristes, une réputation à tenir à l'international.", [3, 4], [0.5, "ambition"],
    ["Tu diriges avec des règles claires, une éthique visible. Les clients te recommandent, les États te respectent, tes hommes te suivent.", { $: "s1.5", honnete: 2, repute: 7, bonheur: 6, P: [5, 6, 8, 6], promote: true, flag: { merc_legende: 8 } }],
    ["Tu tiens ta compagnie à bout de bras. Les contrats sont rentables, les risques aussi.", { $: "s0.5", P: [4, 4, 5, 7] }],
    ["Un incident dans un contrat éclate dans la presse internationale. Une enquête, un procès, ta compagnie s'effondre.", { $: "-s0.5", bonheur: -8, repute: -8, prison: 1, P: [-1, -4, -8, 10] }], { req: "merc_commandement", w: 6 });
  t("legende_terrains_chauds", "🌍", "Quitter le terrain", "Trente ans, des cartes jaunies, des visages dans un carnet, une fondation d'aide aux orphelins de guerre à créer.", [4, 4], [0.6, "bonte"],
    ["Tu fondes une association pour les familles des anciens. Tu y passes tes dernières années à écouter, à aider. Ta légende devient bonté.", { $: "s0.5", bonte: 3, repute: 7, bonheur: 9, P: [3, 6, 8, 0], promote: true }],
    ["Tu rentres au pays, tu achètes une maison, tu ne parles plus de tes années. Ton jardin est ton dernier champ de bataille.", { $: "s0.2", bonheur: 6, P: [3, 3, 4, -3] }],
    ["Tu repars pour un dernier contrat, trop vieux, trop fier. Il tourne mal, tu rentres blessé, humble.", { sante: -4, bonheur: -3, P: [1, 0, 1, 8] }], { req: "merc_legende", w: 6 });
}

// ---------- Indépendants ----------
{
  const t = M("libre");
  t("premiere_facture", "🧾", "Envoyer ta première facture", "Un client satisfait, un montant à fixer, une hésitation de dix minutes avant de cliquer sur « envoyer ».", [0, 1], [0.5, "ambition"],
    ["Tu fixes un prix juste, ni trop bas, ni trop haut. Le client paie en trois jours, te propose un deuxième contrat.", { $: "s0.08", bonheur: 4, repute: 2, P: [4, 4, 3, 3], flag: { lib_prix: 4 } }],
    ["Tu te brades par peur. Le client paie, content, tu comprends trois mois plus tard que tu t'es sous-payé.", { $: "s0.03", P: [2, 2, 1, 4] }],
    ["Tu oublies de joindre un justificatif. La facture se perd, tu relances deux fois, tu apprends la rigueur.", { bonheur: -2, P: [1, 0, 0, 5] }]);
  t("client_mauvais_payeur", "💸", "Relancer un mauvais payeur", "Soixante jours de retard, un client sympathique qui s'excuse, un mois de loyer à payer.", [0, 3], [0.5, "charme"],
    ["Tu relances avec courtoisie et fermeté, proposes un paiement échelonné. Le client règle, tu le gardes, il devient fidèle.", { $: "s0.1", repute: 2, P: [3, 5, 3, 4] }],
    ["Tu patientes, tu attends encore, tu paies ton loyer sur ton épargne. Il règle enfin, tu le laisses partir.", { $: "-s0.03", bonheur: -2, P: [1, 1, 0, 6] }],
    ["Le client disparaît. Tu perds la facture, tu en tires une règle d'or, tu la colles sur ton écran.", { $: "-s0.15", bonheur: -4, P: [1, 0, 0, 7] }]);
  t("solitude_independant", "🪑", "Combattre la solitude", "Dix heures chez toi, un café refroidi, pas un collègue, des appels visio qui s'enchaînent.", [0, 3], [0.5, "sociable"],
    ["Tu rejoins un espace partagé, rencontres des freelances. Tu trouves un ami, un client, un déjeuner du mardi.", { $: "-s0.02", bonheur: 5, repute: 2, P: [3, 6, 3, 2], flag: { lib_reseau: 6 } }],
    ["Tu t'organises des promenades, des cafés. Tu tiens, c'est un peu terne.", { bonheur: 1, P: [2, 2, 1, 3] }],
    ["Tu t'enfermes dans ton salon. Tu travailles plus, tu vis moins, le moral s'effrite.", { sante: -2, bonheur: -5, P: [1, 0, 0, 5] }]);
  t("gros_client_dependance", "🪤", "Dépendre d'un seul client", "Un grand groupe t'offre un contrat à l'année, représente soixante-dix pour cent de ton chiffre, te fait un sourire poli.", [1, 3], [0.5, "prudent"],
    ["Tu signes mais continues à prospecter. Quand le groupe coupe, tu es à l'abri, d'autres clients prennent le relais.", { $: "s0.2", repute: 3, P: [4, 4, 3, 5], flag: { lib_reseau: 7 } }],
    ["Tu signes, tu t'installes. Le contrat dure deux ans, puis s'arrête, tu repars de zéro.", { $: "s0.1", bonheur: -2, P: [2, 1, 1, 7] }],
    ["Le groupe te lâche du jour au lendemain. Tu perds les deux tiers de ton revenu, tu serres les dents.", { $: "-s0.3", bonheur: -6, P: [0, -1, -1, 9] }]);
  t("recruter_premier", "🧑‍💼", "Embaucher ton premier salarié", "Un jeune motivé, un contrat à rédiger, des charges à calculer, la peur d'être patron pour de vrai.", [1, 3], [0.5, "ambition"],
    ["Tu embauches, formes, délègues peu à peu. Il devient ton bras droit, l'entreprise respire.", { $: "-s0.08", bonte: 1, bonheur: 4, repute: 3, P: [4, 5, 4, 5], promote: true, flag: { lib_equipe: 7 } }],
    ["Tu embauches, tu tâtonnes. Tu comprends que gérer, c'est un autre métier.", { $: "-s0.1", P: [3, 3, 2, 6] }],
    ["Le jeune démissionne au bout de trois mois, déçu. Tu perds du temps, de l'argent et un peu de confiance.", { $: "-s0.15", bonheur: -4, P: [1, -1, -1, 7] }]);
  t("burn_out_patron", "🪫", "Éviter le burn-out", "Soixante-dix heures par semaine, un téléphone qui sonne à minuit, un sommeil en miettes, un médecin qui te regarde fixement.", [1, 4], [0.5, "prudent"],
    ["Tu délègues, tu coupes, tu prends une semaine de vacances. Tu retrouves un souffle, ton entreprise aussi.", { sante: 2, bonheur: 5, P: [3, 3, 2, -2] }],
    ["Tu ralentis un peu, sans changer le fond. La fatigue demeure, plus supportable.", { sante: 1, P: [2, 1, 1, 5] }],
    ["Tu t'effondres un matin, trois semaines d'arrêt. Tu changes ton rythme pour de bon, mais la leçon est rude.", { sante: -4, bonheur: -5, P: [1, -1, -1, 8] }]);
  t("levee_credit", "🏦", "Négocier un crédit professionnel", "Un banquier méfiant, un dossier de cinquante pages, un projet d'agrandissement, une réponse à l'horizon.", [2, 4], [0.5, "charme"],
    ["Tu convaincs le banquier avec des chiffres solides et un sourire franc. Tu obtiens le crédit, tu respires.", { $: "s0.4", repute: 3, bonheur: 4, P: [4, 5, 4, 5], flag: { lib_croissance: 7 } }],
    ["Tu obtiens un prêt plus petit que prévu. Tu ajustes ton projet, tu avances par paliers.", { $: "s0.1", P: [3, 3, 3, 5] }],
    ["Le banquier refuse. Tu repars à l'aube, tu cherches un autre financement, tu perds six mois.", { bonheur: -4, P: [1, -1, -1, 6] }]);
  t("concurrent_geant", "🦖", "Affronter un géant du secteur", "Un grand groupe s'installe sur ton créneau, casse les prix, séduit tes clients avec des promesses.", [2, 4], [0.5, "creatif"],
    ["Tu te spécialises, offres un service que le géant ne peut pas imiter. Tes clients te restent, d'autres te rejoignent.", { $: "s0.3", repute: 5, bonheur: 4, P: [5, 5, 6, 6], flag: { lib_croissance: 8 } }],
    ["Tu baisses tes marges pour tenir. Le choc passe, tu en gardes une cicatrice dans les comptes.", { $: "-s0.1", P: [2, 1, 1, 7] }],
    ["Le géant rachète tes meilleurs clients un à un. Tu licencies quelques personnes, tu pleures en rentrant.", { $: "-s0.3", bonheur: -6, repute: -2, P: [0, -2, -2, 9] }]);
  t("rachat_entreprise", "🤝", "Recevoir une offre de rachat", "Un fonds d'investissement te propose trois millions, une période de transition de deux ans, un poste honorifique.", [3, 4], [0.5, "ambition"],
    ["Tu négocies, obtiens une clause protégeant tes salariés. Tu signes, tu respires, tu pars sur un voyage de six mois.", { $: "s3", repute: 5, bonheur: 8, P: [4, 5, 5, 3], flag: { lib_croissance: 9 } }],
    ["Tu refuses, tu gardes ta liberté. Tu continues ton chemin, un peu plus seul.", { bonheur: 2, P: [3, 3, 3, 5] }],
    ["Tu acceptes sans lire les petites lignes. Le fonds change tout en six mois, tu quittes la maison, amer.", { $: "s1.5", bonheur: -5, repute: -2, P: [1, -2, -1, 7] }]);
  t("empire_magnat", "👑", "Bâtir ton empire", "Dix entreprises, mille salariés, un nom affiché dans le métro, un jet que tu n'as jamais pris, un fils qui te regarde.", [4, 4], [0.5, "ambition"],
    ["Tu règnes avec lucidité, gardes ton équipe, formes ta relève. Ton empire devient un modèle, ta fondation aide des centaines de projets.", { $: "s3", bonte: 2, repute: 9, bonheur: 8, P: [5, 6, 9, 4], promote: true }],
    ["Tu règnes avec fermeté, sans sourire. L'empire grandit, le cercle rétrécit.", { $: "s1", bonheur: 2, repute: 4, P: [4, 4, 6, 5] }],
    ["Une crise financière mal anticipée frappe le groupe. Tu vends la moitié, tu repars plus sobre, plus sage.", { $: "-s0.4", bonheur: -5, repute: -3, P: [1, -2, -2, 9] }], { req: "lib_croissance", w: 6 });
}
