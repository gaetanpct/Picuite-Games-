// Variantes de texte pour les événements qui reviennent. Le moteur tire au hasard entre le texte d'origine et ses variantes.
// Les choix et les effets restent identiques, seule la façon de raconter change.
// Tous les textes évitent les deux-points.
const kit = require("../kit");
const ALT = {
  annee_tranquille: [
    "Rien de spécial ne se passe cette année. Tu en profites pour regarder la vie défiler par la fenêtre.",
    "Une année calme, presque suspecte. Tu cherches le piège, il n'y en a pas.",
    "Les mois s'enchaînent sans fracas. Ton agenda est étonnamment vide et ça ne te déplaît pas.",
    "Il ne se passe rien, ou presque. Même le facteur semble en vacances.",
  ],
  choc_controle_fiscal: [
    "Une enveloppe de l'administration fiscale traîne sur ton paillasson. Elle annonce un contrôle sur dix ans, et le ton est glacial.",
    "Un inspecteur des impôts s'invite chez toi avec une mallette et un sourire minuscule. Il veut voir tes comptes depuis dix ans.",
    "Le fisc s'intéresse à toi. Un courrier très poli te demande de justifier une décennie de dépenses.",
    "On sonne à la porte. C'est l'administration fiscale, avec des questions très précises sur des factures que tu avais oubliées.",
  ],
  choc_associe_disparu: [
    "Ton associé est injoignable depuis trois jours. Le compte de la société est vide et sa boîte aux lettres déborde.",
    "Plus de nouvelles de ton associé. Son bureau est nu, son téléphone coupé et la caisse de l'entreprise s'est évaporée.",
    "Tu appelles ton associé pour la dixième fois. Messagerie. Son appartement est vide et les comptes aussi.",
    "Ton associé a disparu avec l'argent. Il ne reste qu'un mug à son nom et une plante qui meurt doucement.",
  ],
  choc_krach: [
    "Un lundi noir sur les marchés. Les graphiques plongent, les experts balbutient et ton portefeuille fond sous tes yeux.",
    "Les bourses s'effondrent dès l'ouverture. Ton téléphone vibre de notifications rouges et ton café refroidit.",
    "Panique sur les places financières. Tout le monde vend, personne ne comprend, et tes placements dégringolent.",
    "Le marché perd la tête. Les écrans clignotent en rouge et un présentateur parle de crise avec une voix de pompes funèbres.",
  ],
  choc_arnaque_romantique: [
    "$fiancee, rencontré(e) en ligne, a l'air parfait(e). Puis un problème urgent surgit, un colis bloqué, un virement à faire vite.",
    "Depuis des semaines, $fiancee t'écrit des mots tendres. Ce soir, un ennui de douane exige un petit versement tout de suite.",
    "$fiancee, rencontrée sur internet, est merveilleuse. Une urgence d'argent vient pourtant de tomber, juste au bon moment.",
    "Tout allait bien avec $fiancee jusqu'au message de ce matin. Un imprévu coûteux, une demande d'aide, et ton cœur qui s'emballe.",
  ],
  choc_proces: [
    "Un huissier te remet une assignation. Une vieille connaissance réclame une somme énorme pour un contrat que tu avais oublié.",
    "Le courrier du tribunal est arrivé. Quelqu'un t'attaque pour une histoire de contrat vieille de plusieurs années.",
    "Tu reçois une convocation devant le juge. Un ancien contact estime que tu lui dois beaucoup d'argent.",
    "Un avocat t'écrit en recommandé. On te poursuit pour un accord que tu avais classé sans suite dans ta mémoire.",
  ],
  choc_cambriolage: [
    "Tu rentres et la porte est ouverte. Les placards sont vidés et ta télé a pris la clé des champs.",
    "Un cambriolage pendant ton absence. Les tiroirs sont retournés et les voisins n'ont rien entendu.",
    "Ton appartement ressemble à un champ de bataille polie. On a pris l'essentiel et laissé un désordre impeccable.",
    "En ouvrant la porte, tu devines tout de suite. Quelqu'un est passé avant toi et a servi tout ce qu'il pouvait.",
  ],
  choc_incendie: [
    "Une odeur de brûlé en pleine nuit. Les pompiers éteignent le feu, mais ta maison garde de belles traces de suie.",
    "Un court-circuit met le feu aux rideaux. Les secours arrivent vite, la cuisine beaucoup moins entière.",
    "Des flammes dans le salon. Les voisins hurlent, les pompiers courent et tes souvenirs fument.",
    "Le feu a pris pendant que tu dormais. Tout le monde est sorti, mais ton logement ressemble à un barbecue raté.",
  ],
  choc_ponzi: [
    "$copain jure avoir trouvé un placement miracle à quarante pour cent par an, garanti. Il te demande surtout d'en parler autour de toi.",
    "Un placement qui rapporte quarante pour cent sans risque, selon $copain. Il te le répète avec des yeux brillants.",
    "$copain te propose d'entrer dans un système fabuleux. Garanti, très rentable, et il faut recruter ses amis.",
    "Au dîner, $copain sort un tableau de chiffres éblouissants. Il parle de gains énormes et de liste d'attente.",
  ],
  choc_heritier_cache: [
    "Un inconnu sonne à ta porte avec un avocat. Il se dit enfant caché de ton parent et réclame sa part.",
    "Une personne que tu n'as jamais vue affirme être de ta famille. Elle a un test, des photos et beaucoup d'aplomb.",
    "Un avocat t'écrit au nom d'un enfant caché de ton parent. Il demande une part de l'héritage.",
    "Un visiteur inattendu prétend être ton demi-frère ou ta demi-sœur. Les documents sont soignés et l'ambiance électrique.",
  ],
  choc_addiction_paris: [
    "Tu te dis un dernier pari. Puis un autre. Ton téléphone est devenu un guichet qui ne ferme jamais.",
    "Les paris en ligne ont pris trop de place. Tu t'ennuies, tu rejoues, tu te promets que c'est la dernière fois.",
    "Un petit jeu pour s'amuser est devenu une habitude lourde. Chaque notification te serre l'estomac.",
    "Tu regardes ton solde et tes paris de la semaine. Quelque chose s'est détraqué sans que tu t'en rendes compte.",
  ],
  choc_rug_pull: [
    "Ta cryptomonnaie favorite a disparu du jour au lendemain. Site vide, équipe envolée et aucun message.",
    "Page blanche sur le site de ton jeton. L'équipe s'est évaporée avec la caisse et ton application ne répond plus.",
    "Le projet crypto dans lequel tu croyais n'existe plus. Fondateur injoignable, fonds envolés, forums silencieux.",
    "Ton jeton s'effondre à zéro en quelques heures. Les fondateurs ont quitté les discussions sans un mot.",
  ],
  choc_faillite_boite: [
    "Depuis des semaines, l'ambiance est lourde. Un matin, l'entreprise dépose le bilan et tout le monde récupère ses affaires.",
    "L'entreprise ferme du jour au lendemain. Un avis sur la porte, des cartons, des regards fuyants.",
    "Ton employeur est en faillite. Le tribunal envoie un administrateur et chacun repart avec un carton.",
    "Les salaires étaient en retard, tu t'en doutais. Ce matin, la boîte met la clé sous la porte.",
  ],
  choc_burnout: [
    "Tu t'effondres un matin, incapable de te lever. Ton médecin prononce un mot que tu redoutais, épuisement.",
    "Tes forces te lâchent. Chaque mail te fait peur et ton corps refuse de coopérer.",
    "Un matin, le réveil sonne dans le vide. Tu n'y arrives plus, et le médecin le confirme.",
    "Tu as tenu trop longtemps. Un soir, tu pleures devant un tableau Excel et tu comprends que ça suffit.",
  ],
  choc_scandale_presse: [
    "Un article te met en cause. Photos volées, vieux messages ressortis et un titre qui ne fait pas dans la nuance.",
    "La presse te tombe dessus. Un grand journal publie une enquête sur ta vie, et tout le monde en parle.",
    "Ton nom fait la une pour de mauvaises raisons. Le téléphone sonne sans arrêt et tes voisins chuchotent.",
    "Un journaliste a fouillé ton passé. Le papier est publié ce matin et les réseaux s'enflamment.",
  ],
  choc_conjoint_infidele: [
    "Un message lu par erreur, une note d'hôtel, une excuse bancale. Tu surprends $conjoint avec quelqu'un d'autre.",
    "Tu as des doutes sur $conjoint depuis des semaines. Un soir, la vérité s'impose devant tes yeux.",
    "$conjoint rentre tard, parle peu et sent un parfum inconnu. Tu finis par comprendre pourquoi.",
    "Des petits détails s'accumulent. Puis tu aperçois $conjoint à la terrasse d'un café avec une autre personne.",
  ],
  choc_secret_decouvert: [
    "Ton secret éclate au grand jour. $conjoint te regarde en silence et attend que tu parles.",
    "Un reçu oublié, un message mal effacé. $conjoint a tout compris et patiente sans rien dire.",
    "Quelqu'un a parlé. $conjoint te fixe depuis dix minutes avec un calme redoutable.",
    "Ton vieux secret ressurgit à l'instant le plus mal choisi. $conjoint attend tes explications.",
  ],
  choc_tentation: [
    "Un dîner pro, un verre de plus, et $collegue te regarde avec insistance. Tout peut basculer.",
    "La soirée s'éternise. $collegue se rapproche et tu sens que la sagesse chancelle.",
    "$collegue te sourit un peu trop longtemps. Il est tard, personne ne regarde.",
    "Après le travail, $collegue propose un dernier verre. Tu sais très bien où cela peut mener.",
  ],
  choc_enfant_maladie: [
    "Les résultats tombent, et le médecin baisse la voix. $enfant est malade, et le monde s'arrête un instant.",
    "Un diagnostic sérieux pour $enfant. Tout ce qui te semblait urgent devient soudain dérisoire.",
    "L'hôpital t'appelle. Les analyses de $enfant ne sont pas bonnes et il faut décider vite.",
    "Une longue nuit d'attente et un verdict difficile pour $enfant. Tu serres les poings en silence.",
  ],
  choc_ami_trahit: [
    "Tu apprends que $copain a trahi ta confiance. Secrets racontés, argent emprunté sous ton nom, signature imitée.",
    "$copain, ton meilleur ami, a parlé dans ton dos et utilisé ton identité pour un prêt. Tu tombes des nues.",
    "Un coup de téléphone et tu comprends. $copain a révélé tes secrets et signé à ta place.",
    "Rien ne va plus entre toi et $copain. Tu viens de découvrir ce qu'il a fait à ton insu.",
  ],
  choc_loterie: [
    "Un ticket oublié dans une poche. En vérifiant les numéros, tu relis trois fois avant de t'asseoir.",
    "Tu avais acheté un ticket pour rire. Les numéros s'affichent à l'écran et ton cœur cogne.",
    "Un soir, par curiosité, tu vérifies ton vieux ticket. Il y a quelque chose d'étrange avec les chiffres.",
    "Le tirage du soir te laisse bouche bée. Ton ticket porte les bons numéros, tous les bons.",
  ],
  choc_heritage_surprise: [
    "Un notaire t'écrit. Un grand-oncle presque inconnu t'a laissé sa maison et son perroquet.",
    "Une lettre officielle t'annonce un héritage. Un parent éloigné t'a couché sur son testament.",
    "Tu reçois un appel du notaire. Un grand-oncle, un perroquet et une maison pleine de poussière t'attendent.",
    "Un oncle dont tu te souviens à peine t'a légué ses biens. Le notaire ouvre le dossier avec solennité.",
  ],
  choc_idee_virale: [
    "Ta vidéo faite pour rire explose, dix millions de vues en quelques jours. Les messages affluent.",
    "Un extrait de toi devient viral. Des marques t'écrivent et ton téléphone chauffe.",
    "Sans l'avoir prévu, tu deviens célèbre sur internet. Des inconnus te reconnaissent dans la rue.",
    "Une blague en ligne cartonne. Les agences te contactent et tes notifications ne s'arrêtent plus.",
  ],
  choc_voiture_panne: [
    "Ta voiture tombe en panne en pleine autoroute. Le garagiste siffle en regardant le moteur et annonce un chiffre.",
    "Un bruit de casseroles, un nuage de fumée, et ta voiture s'arrête net. Le devis qui suit est salé.",
    "Panne grave sur la route. Le mécanicien secoue la tête, annonce un chiffre et te regarde avec compassion.",
    "Ta vieille voiture rend l'âme. Le garagiste propose une réparation qui coûte presque autant que la voiture.",
  ],
  choc_frais_medicaux: [
    "Une mauvaise chute et une opération. La mutuelle rembourse presque rien et la facture est vertigineuse.",
    "Tu sors de l'hôpital soulagé, puis tu reçois la note. Ta mutuelle couvre à peine une fraction.",
    "Une opération imprévue et un reste à charge énorme. L'accueil te sourit en tendant la facture.",
    "Des frais médicaux s'abattent sur toi. La mutuelle prend quelques lignes, le reste est pour toi.",
  ],
  choc_credit_conso: [
    "Tu ouvres ton relevé et tu vois la somme des mensualités. Petits crédits et grosses surprises.",
    "Plusieurs petits crédits s'additionnent. Le total ressemble soudain à un sérieux problème.",
    "Les mensualités s'accumulent. Un matin, tu additionnes tout et tu pâlis.",
    "Un crédit, puis un autre, puis un renouvellement. Tu regardes la colonne des dettes sans parler.",
  ],
  choc_licenciement_sec: [
    "Ton patron te convoque avec les ressources humaines. Ton poste est supprimé, avec effet immédiat.",
    "Une réunion imprévue, un café froid et une enveloppe. Tu es licencié sur-le-champ.",
    "On t'annonce la fin de ton contrat avec une phrase préparée. Tu récupères tes affaires dans un carton.",
    "Le directeur des ressources humaines est très aimable. Il t'annonce que ton poste n'existe plus.",
  ],
  choc_caution_ami: [
    "La banque t'appelle. $copain ne rembourse plus et ta signature de caution te rattrape.",
    "Tu te souviens d'avoir signé pour $copain, il y a longtemps. Aujourd'hui, la banque réclame son dû.",
    "Un conseiller bancaire t'explique que $copain est en défaut. La caution, c'est toi.",
    "$copain a cessé de payer son prêt. La banque se tourne maintenant vers toi, très poliment.",
  ],
  choc_expulsion: [
    "Les loyers impayés s'accumulent. Une lettre officielle annonce une expulsion prochaine.",
    "Le propriétaire n'attend plus. Une procédure d'expulsion est lancée contre toi.",
    "Une huissière vient apposer un avis sur ta porte. Tu risques de perdre ton logement.",
    "Tu reçois un recommandé terrible. Le propriétaire veut récupérer son bien et te laisse peu de temps.",
  ],
  chomage_premier: [
    "Les mois passent sans réponse aux candidatures. Ta boîte mail ressemble à un désert poli.",
    "Chaque matin, tu envoies un CV. Chaque soir, personne n'a répondu.",
    "Le chômage dure plus que prévu. Les offres se font rares et les refus ne sont même plus personnels.",
    "Tu cherches un emploi depuis longtemps. Les entretiens sont rares et les silences de plus en plus longs.",
  ],
  noel_famille: [
    "C'est Noël. La dinde brûle, l'oncle radote, et un cadeau mystère t'attend sous le sapin.",
    "Le repas de Noël tourne au chaos joyeux. Les enfants crient de joie et quelqu'un a oublié le dessert.",
    "Toute la famille se retrouve autour du sapin. Les cadeaux s'ouvrent et les anecdotes se répètent.",
    "Un Noël en famille, avec une dinde trop cuite, des chants approximatifs et un paquet qui intrigue.",
  ],
  promotion_proposee: [
    "Ta direction te convoque. Un poste plus gros, plus de responsabilités et une réunion de plus par jour.",
    "On t'annonce une promotion avec un sourire de circonstance. Le salaire monte, le temps libre non.",
    "Ton travail a été remarqué. Un nouveau poste t'attend, avec plus de pouvoir et plus de stress.",
    "Un directeur t'offre un poste supérieur. Il parle d'opportunité, tu penses surtout à ton agenda.",
  ],
  augmentation_demande: [
    "Les prix grimpent et ton salaire reste. Tu répètes ton discours devant le miroir.",
    "Tu hésites depuis des semaines. Il est temps de demander une augmentation, ou d'y renoncer.",
    "Ton salaire n'a pas bougé depuis longtemps. Ton reflet te dit d'oser.",
    "Une année de plus sans augmentation. Tu prépares tes arguments et tu avales ta salive.",
  ],
  nouveau_job_offre: [
    "Un chasseur de têtes te contacte. Une grande entreprise propose un meilleur salaire et un babyfoot.",
    "Une offre arrive dans ta boîte mail. Plus d'argent, plus de promesses, et des locaux flambant neufs.",
    "Un recruteur te repère. Le poste est séduisant et l'entreprise soigne son image.",
    "Un appel inattendu, une offre alléchante. Tu te demandes si l'herbe est plus verte ailleurs.",
  ],
};
let n = 0;
Object.keys(ALT).forEach((id) => { const e = kit.byId[id]; if (e) { e.alt = ALT[id]; n += ALT[id].length; } });
module.exports = { ALT, count: n };
