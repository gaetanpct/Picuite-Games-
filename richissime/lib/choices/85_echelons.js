// ============================================================
// Les choix de chaque échelon de chaque métier.
// La mesure avait montré que le premier échelon de presque tous les métiers et le dernier échelon de beaucoup d'entre eux
// avaient très peu de choix à eux. Ce fichier comble ces trous. Pour chaque métier, il ajoute au premier échelon, au dernier
// et aux rares échelons du milieu trop pauvres un petit lot de choix écrits avec le vrai nom des postes du métier
// (le poste de départ, le poste suivant, le sommet) et le décor de son univers. Les textes évitent les deux-points.
// ============================================================
const { M } = require("../prokit");
const R = require("../rules");

// nombre de choix libres déjà présents au premier et au dernier échelon, mesuré avant l'écriture de ce fichier
const FREE = {};
"resto:1,4 commerce:3,3 btp:2,3 sante:2,7 droit:2,6 tech:2,4 finance:1,6 enseignement:4,5 arts:2,4 sportpro:1,2 politique:5,0 ordre:2,3 science:3,2 libre:3,4 transport:1,7 media:1,7 agri:2,8 cirque:2,6 public:3,7 hotel:2,7 immo:3,7 ingenierie:2,3 presse:2,8 crime:2,6 foot:2,1 tennis:2,3 rugby:2,8 cyclisme:1,6 boxe:2,8 f1:2,6 ski:1,6 natation:2,6 esport:1,7 danse:3,7 coach:2,7 chanteur:2,5 dj:2,6 cinema:2,4 humour:4,8 mannequin:3,5 createur:2,3 photo:1,6 peintre:3,6 gamedev:2,5 mode:3,7 archi:2,7 tatoueur:2,8 coiffeur:3,7 patisserie:1,7 cabaret:3,6 adulte:3,7 casino:2,7 nuit:2,7 hacker:2,6 pompier:2,6 militaire:2,4 astronaute:1,4 marin:2,7 artisan:1,7 veto:3,8 psy:2,7 pharmacien:3,7 dentiste:3,8 detective:3,7 clerge:3,8 voyante:2,7 vtc:5,7 explorateur:1,7 paysagiste:1,7 biblio:3,8 consultant:2,6 admin_ca:1,8 mecene_pro:3,6 diplomate_honneur:3,7 critique_gastro:2,7 sommelier:2,6 chocolatier:1,6 golf_pro:1,5 testeur_matelas:3,6 chasseur_fantomes:2,8 dresseur_licornes:2,6 sculpteur_beurre:3,8 traducteur_chats:2,8 crieur_public:4,6 testeur_toboggans:3,6 consultant_prince:3,7 medium_tele:4,9 paparazzi:3,8 vendeur_douteux:2,7 recouvrement:2,7 chasseur_primes:2,5 plombier:2,7 electricien:2,7 menuisier:1,7 boulanger:3,6 boucher:2,7 fleuriste:3,6 mecano:2,6 facteur:3,7 chauffeur_bus:2,7 maraicher:3,7 pecheur:1,6 bijoutier:1,4 couturier:1,5 fromager:1,7 apiculteur:2,6 brasseur:1,6 brocanteur:2,7 libraire:2,6 guide_tourisme:2,6 hotesse_air:2,7 animateur:3,6 aide_domicile:3,6 educateur:2,7 installateur_solaire:1,6 comptable:2,7 assistant_direction:3,7 assureur:2,7 ressources_humaines:1,8 urbaniste:2,8 geometre:3,7 interprete:3,7 logisticien:2,7 controleur_aerien:2,8 actuaire:1,8 organisateur_events:1,7 notaire:2,7 lobbyiste:2,7 agent_artistes:2,7 chef_orchestre:5,7 scenariste:2,5 guide_montagne:3,7 viticulteur:2,6 ong_humanitaire:1,5 producteur_musical:2,7 romancier:3,6 gestionnaire_fortune:1,8 chasseur_tetes:1,5 negociateur_crise:2,7 restaurateur_art:2,6 secouriste_montagne:3,5 coach_de_vie:1,6 dresseur_cine:2,6 acteur:2,1 createur_adulte:2,1 braqueur_pro:1,1 pilote_course:1,1 poker_pro:2,7 streamer_esport:2,4 faussaire_art:2,1 mercenaire_pro:2,2 cascadeur_pro:1,3 chasseur_epaves:2,1 labo:2,7 meteo:2,7 clerc_droit:2,7 cabinet_pol:2,5 aide_soin:3,6 prepa_pharma:4,7 cadet_defense:3,5 agent_securite:3,7 gestion_admin:3,6 paroisse:3,7 edition:2,6 support_it:3,7".split(" ").forEach((s) => { const [k, v] = s.split(":"); const [a, b] = v.split(","); FREE[k] = [Number(a), Number(b)]; });
// échelons du milieu trop pauvres, métier:échelon:choix libres
const MID = { politique: [[3, 0], [4, 0]], ski: [[1, 3]], gamedev: [[1, 3]] };

// ---------- les univers, le décor des textes ----------
// lieu  où l'on travaille, g  ceux qu'on côtoie (tel quel, puis précédé de de), tache  le travail du moment, chef  qui commande,
// pair  un collègue du même rang, bruit  les rumeurs du lieu, diff  une personne difficile, regle  une règle à contourner, emp  qui emploie, conc  le concurrent
const WORLDS = {
  cuisine: { lieu: "en cuisine", g: ["les clients", "des clients"], tache: "le service du soir", chef: "le chef", pair: "un commis de ton âge", bruit: "les rumeurs de la cuisine", diff: "un client capricieux", regle: "une règle d'hygiène", emp: "ton employeur", conc: "un autre restaurant" },
  boutique: { lieu: "en boutique", g: ["les clients", "des clients"], tache: "la journée de vente", chef: "ton responsable", pair: "un vendeur de ton âge", bruit: "les bruits de la réserve", diff: "un client furieux", regle: "une règle de caisse", emp: "ton employeur", conc: "une enseigne concurrente" },
  atelier: { lieu: "à l'atelier", g: ["les clients", "des clients"], tache: "la commande en cours", chef: "le patron de l'atelier", pair: "un autre apprenti", bruit: "les rumeurs du métier", diff: "un client exigeant", regle: "une règle de sécurité", emp: "ton employeur", conc: "un autre atelier" },
  chantier: { lieu: "sur le chantier", g: ["tes collègues", "de tes collègues"], tache: "la journée de travail", chef: "le chef de chantier", pair: "un compagnon de ton âge", bruit: "les bruits de chantier", diff: "un client tatillon", regle: "une consigne de sécurité", emp: "ton employeur", conc: "une entreprise concurrente" },
  terre: { lieu: "sur l'exploitation", g: ["les gens du coin", "des gens du coin"], tache: "la saison", chef: "l'exploitant", pair: "un voisin de ton âge", bruit: "les nouvelles du village", diff: "un voisin procédurier", regle: "une règle sanitaire", emp: "ton employeur", conc: "une exploitation voisine" },
  soin: { lieu: "au contact des patients", g: ["les patients", "des patients"], tache: "ta garde", chef: "le cadre du service", pair: "un jeune collègue du service", bruit: "les bruits de service", diff: "un patient agressif", regle: "un protocole", emp: "ton employeur", conc: "une autre structure" },
  bureau: { lieu: "au bureau", g: ["les clients", "des clients"], tache: "le dossier du moment", chef: "ton responsable", pair: "un collègue de ton âge", bruit: "les bruits de couloir", diff: "un client furieux", regle: "une procédure interne", emp: "ton employeur", conc: "une société concurrente" },
  savoir: { lieu: "dans ton service", g: ["tes collègues", "de tes collègues"], tache: "ton dossier du moment", chef: "ton responsable", pair: "un collègue de ton âge", bruit: "les bruits de couloir", diff: "un collègue envieux", regle: "un règlement intérieur", emp: "ton employeur", conc: "un autre établissement" },
  scene: { lieu: "sur scène", g: ["les spectateurs", "des spectateurs"], tache: "ton prochain spectacle", chef: "le directeur de la salle", pair: "un autre artiste débutant", bruit: "les rumeurs de coulisses", diff: "un spectateur qui hue", regle: "une règle de la salle", emp: "ton producteur", conc: "une autre troupe" },
  image: { lieu: "devant la caméra", g: ["tes abonnés", "de tes abonnés"], tache: "ton prochain contenu", chef: "ton agent", pair: "un autre créateur de ton âge", bruit: "les rumeurs du milieu", diff: "un commentateur haineux", regle: "une règle de la plateforme", emp: "ton agent", conc: "une autre plateforme" },
  sport: { lieu: "à l'entraînement", g: ["tes coéquipiers", "de tes coéquipiers"], tache: "la prochaine compétition", chef: "ton entraîneur", pair: "un coéquipier de ton âge", bruit: "les rumeurs du vestiaire", diff: "un coéquipier jaloux", regle: "une règle d'entraînement", emp: "ton club", conc: "un autre club" },
  ordre: { lieu: "en service", g: ["tes camarades", "de tes camarades"], tache: "la prochaine mission", chef: "ton supérieur", pair: "un camarade de ta promotion", bruit: "les rumeurs de la caserne", diff: "un supérieur injuste", regle: "un règlement", emp: "ta hiérarchie", conc: "un autre corps" },
  voyage: { lieu: "sur la route", g: ["les gens que tu croises", "des gens que tu croises"], tache: "ta tournée", chef: "ton responsable", pair: "un collègue de la compagnie", bruit: "les rumeurs du réseau", diff: "un client odieux", regle: "une règle de sécurité", emp: "ton employeur", conc: "une compagnie concurrente" },
  expedition: { lieu: "en expédition", g: ["tes équipiers", "de tes équipiers"], tache: "la prochaine sortie", chef: "le chef d'expédition", pair: "un équipier de ton âge", bruit: "les nouvelles du camp de base", diff: "un équipier têtu", regle: "une consigne de sécurité", emp: "ton organisation", conc: "une autre expédition" },
  ombre: { lieu: "dans l'ombre", g: ["tes complices", "de tes complices"], tache: "le prochain coup", chef: "le boss", pair: "un autre débutant du milieu", bruit: "les rumeurs de la rue", diff: "un complice instable", regle: "une règle du milieu", emp: "ton boss", conc: "une bande rivale" },
  pouvoir: { lieu: "dans les couloirs du pouvoir", g: ["tes alliés", "de tes alliés"], tache: "ton prochain dossier", chef: "ton mentor", pair: "un jeune collaborateur", bruit: "les rumeurs des couloirs", diff: "un allié encombrant", regle: "un usage de protocole", emp: "ton mentor", conc: "un autre camp" },
  spirituel: { lieu: "auprès des gens", g: ["ceux qui viennent te voir", "de ceux qui viennent te voir"], tache: "ta mission du moment", chef: "ton supérieur", pair: "un autre membre de la communauté", bruit: "les nouvelles de la communauté", diff: "une personne en colère", regle: "une règle de la maison", emp: "ta communauté", conc: "une autre communauté" },
  fantaisie: { lieu: "dans ton drôle de métier", g: ["tes clients", "de tes clients"], tache: "ta mission du jour", chef: "ton patron", pair: "un autre drôle de collègue", bruit: "les rumeurs du métier", diff: "un client impossible", regle: "une règle du métier", emp: "ton employeur", conc: "un concurrent encore plus bizarre" },
};
const WORLD_OF = {};
const put = (w, ids) => ids.split(" ").forEach((id) => { WORLD_OF[id] = w; });
put("cuisine", "resto patisserie boulanger boucher chocolatier fromager brasseur sommelier");
put("boutique", "commerce vendeur_douteux brocanteur fleuriste libraire bijoutier couturier");
put("atelier", "menuisier tatoueur coiffeur photo peintre archi mode gamedev romancier scenariste restaurateur_art sculpteur_beurre paysagiste faussaire_art edition");
put("chantier", "btp artisan plombier electricien installateur_solaire geometre mecano logisticien facteur");
put("terre", "agri maraicher apiculteur viticulteur marin pecheur");
put("soin", "sante aide_soin veto dentiste pharmacien prepa_pharma psy aide_domicile educateur coach_de_vie");
put("bureau", "droit finance tech comptable consultant ressources_humaines gestion_admin public admin_ca notaire clerc_droit actuaire assistant_direction support_it ingenierie assureur gestionnaire_fortune chasseur_tetes immo libre");
put("savoir", "enseignement science meteo labo interprete biblio urbaniste presse");
put("scene", "arts cirque humour cinema acteur chanteur dj danse chef_orchestre cabaret medium_tele crieur_public voyante producteur_musical dresseur_cine");
put("image", "media createur mannequin adulte createur_adulte paparazzi streamer_esport critique_gastro agent_artistes");
put("sport", "sportpro foot tennis rugby cyclisme boxe f1 ski natation esport coach golf_pro pilote_course cascadeur_pro testeur_toboggans");
put("ordre", "ordre militaire pompier agent_securite cadet_defense mercenaire_pro detective negociateur_crise");
put("voyage", "transport hotel hotesse_air vtc chauffeur_bus guide_tourisme controleur_aerien animateur organisateur_events");
put("expedition", "explorateur astronaute chasseur_epaves guide_montagne secouriste_montagne");
put("ombre", "crime hacker casino nuit braqueur_pro recouvrement chasseur_primes poker_pro");
put("pouvoir", "politique cabinet_pol lobbyiste diplomate_honneur mecene_pro");
put("spirituel", "clerge paroisse ong_humanitaire");
put("fantaisie", "testeur_matelas chasseur_fantomes dresseur_licornes traducteur_chats consultant_prince");

// ---------- petits outils de langue ----------
// première lettre en minuscule sauf pour un sigle
const lc = (t) => (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
// "de" ou "d'" selon la première lettre
const dj = (t) => (/^[aeiouyàâéèêëîïôûùhAEIOUYÉÈ]/.test(t) ? "d'" + t : "de " + t);
// "un autre club" devient "d'un autre club"
const de1 = (t) => t.replace(/^une /, "d'une ").replace(/^un /, "d'un ");
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

// ---------- les modèles de choix ----------
// Chaque modèle reçoit le décor c et rend les arguments de t(...) sans l'identifiant
// c.job  poste de l'échelon, c.next  poste suivant, c.top  poste du sommet, c.L  lieu, c.G  gens, c.tache  la tâche, c.stat  la qualité clé du métier
const ENTRY = {
  guide: (c) => ["🧭", "Te faire guider par un ancien", "Un ancien du métier te prend à part et propose de te montrer ce que personne n'écrit nulle part.", [c.stat ? 0.6 : 0.6, c.stat],
    ["Tu notes chaque geste et chaque astuce. En quelques semaines tu gagnes la confiance " + c.G[1] + " et ton poste " + c.dj(c.job) + " prend de l'épaisseur.", { P: [4, 3, 2, 0], bonheur: 3 }],
    ["L'ancien est bavard mais brouillon. Tu retiens la moitié de ses leçons, c'est déjà beaucoup.", { P: [2, 1, 0, 0] }],
    ["L'ancien te transmet surtout ses mauvaises habitudes. Tu mets des mois à les désapprendre.", { bonheur: -2, P: [0, 0, -1, 2] }]],
  erreur: (c) => ["🙈", "Avouer une erreur de débutant", "Tu viens de rater quelque chose " + c.L + ". Personne ne l'a encore remarqué.", [0.55, "honnete"],
    ["Tu préviens " + c.chef + " tout de suite. On te reprend sans méchanceté et on retient surtout que tu es fiable.", { honnete: 3, repute: 2, P: [2, 2, 3, 0] }],
    ["Tu te tais, l'erreur finit par se voir. " + cap(c.chef) + " s'en souvient longtemps.", { honnete: -3, repute: -3, bonheur: -3, P: [0, -1, -4, 4] }]],
  veille: (c) => ["🌙", "Rester tard pour te faire remarquer", "Tout le monde est parti. Il reste " + c.tache + " à terminer et personne pour te voir faire.", [0.55, "ambition"],
    ["Tu finis proprement. Le lendemain on te confie une tâche plus intéressante.", { $: "s0.03", bonheur: 1, sante: -1, P: [3, 2, 3, 0] }],
    ["Personne ne remarque ton effort, mais tu progresses quand même.", { sante: -1, P: [2, 0, 0, 1] }],
    ["Tu t'épuises pour rien et tu te trompes en toute fin de journée.", { sante: -3, bonheur: -3, P: [0, 0, -1, 3] }]],
  formation: (c) => ["🎓", "Demander une formation", "Tu veux devenir " + c.next + ". Une formation existe, il faut convaincre " + c.chef + " de la financer.", [0.5, "charme"],
    ["On accepte de payer. Tu reviens plus sûr de toi, avec de quoi prétendre à un poste " + c.dj(c.next) + ".", { intel: 2, bonheur: 3, P: [5, 2, 2, 0] }],
    ["On paie la moitié. Tu règles le reste sur ton temps libre et tu apprends quand même.", { $: "-s0.05", P: [3, 1, 0, 0] }],
    ["On te répond que ce n'est pas le moment. Tu rumines un peu.", { bonheur: -3, P: [0, 0, 0, 1] }]],
  extra: (c) => ["💶", "Prendre un travail d'appoint", "Un contact te propose de quoi arrondir tes fins de mois le week-end, en dehors de ton poste " + c.dj(c.job) + ".", [0.5, "prudent"],
    ["Ça tombe bien. Tu gagnes un petit complément et tu rencontres du monde.", { $: "s0.07", sante: -1, P: [1, 3, 0, 0] }],
    ["Le week-end saute, la fatigue s'installe et l'argent arrive à peine.", { $: "s0.01", sante: -3, bonheur: -3 }]],
  difficile: (c) => ["😤", "Garder ton calme face à " + c.diff, "Tu te retrouves face à " + c.diff + " " + c.L + ". Tout le monde regarde comment tu réagis.", [0.5, c.stat],
    ["Tu gardes ton calme et tu retournes la situation. Ce sang-froid est remarqué.", { repute: 2, bonheur: 2, P: [2, 3, 3, 0] }],
    ["Tu t'en sors à moitié. Ça passe, mais l'ambiance reste lourde.", { bonheur: -1, P: [1, 0, 0, 2] }],
    ["Tu perds ton sang-froid. " + cap(c.chef) + " te convoque et tu t'excuses du bout des lèvres.", { repute: -3, bonheur: -4, P: [0, -1, -3, 4] }]],
  offre: (c) => ["📨", "Brandir une offre venue d'ailleurs", "Une offre te parvient " + de1(c.conc) + ". Rien n'est garanti, mais elle te donne un argument face à " + c.emp + ".", [0.5, "ambition"],
    [cap(c.emp) + " réagit aussitôt et te propose une prime pour te garder.", { $: "s0.12", P: [1, 2, 1, 0] }],
    ["On te remercie de ta franchise et on ne change rien. Tu gardes l'offre en tête.", { P: [0, 1, 0, 0] }],
    ["Tu passes pour un volage et l'ambiance se refroidit autour de toi.", { repute: -2, bonheur: -2, P: [0, -1, -2, 2] }]],
  souffler: (c) => ["🛋️", "Prendre un vrai week-end de repos", "Tu enchaînes depuis des semaines. Un week-end entier pour oublier " + c.tache + " te tend les bras.", [0.7, "prudent"],
    ["Tu reviens en forme, avec de l'énergie à revendre.", { sante: 3, bonheur: 4, P: [1, 0, 0, -2] }],
    ["Tu culpabilises tout le week-end et tu n'en profites guère.", { bonheur: -1, P: [0, 0, 0, 1] }]],
  collegue: (c) => ["🤝", "Te lier avec " + c.pair, cap(c.pair) + " te propose de manger ensemble tous les jours. Un bon allié, ou un grand bavard.", [0.6, "sociable"],
    ["Vous devenez inséparables. Il te rapporte " + c.bruit + " et te fait gagner un temps précieux.", { bonheur: 3, rel: { ami: 5 }, P: [1, 4, 1, 0] }],
    ["Il parle beaucoup trop. Tes confidences finissent par faire le tour du lieu.", { repute: -2, bonheur: -2, P: [0, -1, -2, 2] }]],
  raccourci: (c) => ["✂️", "Contourner " + c.regle, cap(c.regle) + " te fait perdre un temps fou. Tu pourrais l'ignorer, personne ne regarde.", [0.5, "prudent"],
    ["Tu gagnes du temps et personne ne remarque. Ça devient presque une habitude.", { $: "s0.02", honnete: -2, P: [1, 0, 0, 2] }],
    ["On le découvre. " + cap(c.chef) + " te passe un savon et tous ceux qui te côtoient te regardent autrement.", { $: "-s0.03", honnete: -1, repute: -3, P: [0, 0, -3, 4] }]],
};
const TOP = {
  succession: (c) => ["🌱", "Former ta succession", "Tu as atteint le sommet de ton métier, au rang " + c.dj(c.job) + ". Quelqu'un de prometteur mérite que tu lui consacres du temps.", [0.55, "bonte"],
    ["Tu transmets l'essentiel. Ton élève devient très bon et te le rend en reconnaissance.", { bonte: 3, repute: 4, bonheur: 4, P: [2, 4, 6, 0] }],
    ["Ton protégé te déçoit et part avec une partie de ton savoir.", { bonheur: -3, P: [0, -2, -1, 2] }]],
  jeune: (c) => ["🐺", "Défendre ta place face à un jeune ambitieux", "Un jeune ambitieux vise ta place " + c.dj(c.job) + " et ne s'en cache pas.", [0.5, c.stat],
    ["Tu le laisses se casser les dents et tu gardes ta couronne. Ton nom en sort grandi.", { repute: 4, bonheur: 3, P: [3, 2, 5, 0] }],
    ["Match nul. Chacun campe sur ses positions et la rivalité s'installe.", { P: [1, 0, 1, 3] }],
    ["Il te prend des parts de marché et de l'estime. Tu encaisses mal.", { $: "-s0.05", repute: -4, bonheur: -4, P: [-1, -1, -3, 3] }]],
  memoires: (c) => ["📖", "Raconter ta carrière", "Un éditeur te propose d'écrire le récit de ta carrière, jusqu'au rang " + c.dj(c.job) + ".", [0.6, "creatif"],
    ["Le livre se vend bien et fait de toi une référence bien au-delà de ton milieu.", { $: "s0.2", repute: 5, bonheur: 4, P: [1, 3, 6, 0] }],
    ["Le livre passe presque inaperçu. Tu l'offres à tes amis, qui le lisent poliment.", { $: "s0.01", bonheur: 1 }]],
  hommage: (c) => ["🏅", "Accepter un grand hommage", "Ton milieu veut te rendre hommage. Cérémonie, discours et photographes.", [0.7, "charme"],
    ["Soirée magnifique, discours émouvants. Tu rentres le cœur léger et le carnet d'adresses plein.", { repute: 6, bonheur: 6, P: [0, 4, 7, 0] }],
    ["Tu bafouilles ton discours et les images font le tour des réseaux. On en rit gentiment.", { repute: -2, bonheur: -2, P: [0, 0, -2, 1] }]],
  coup: (c) => ["🎆", "Tenter un dernier coup d'éclat", "À ton niveau " + c.dj(c.job) + ", une dernière folie pourrait marquer tout ton milieu. Elle pourrait aussi tout abîmer.", [0.4, "courage"],
    ["L'audace paie. On en parlera pendant des années dans toute ta profession.", { $: "s0.4", repute: 6, bonheur: 5, P: [3, 3, 6, 3] }],
    ["L'échec est retentissant, mais tu retombes sur tes pieds avec un peu plus de sagesse.", { $: "-s0.25", repute: -5, bonheur: -5, P: [-1, -1, -5, 4] }]],
  recul: (c) => ["⛰️", "Prendre du recul", "À ce niveau, la pression ne descend jamais. Tu pourrais déléguer davantage et lever le pied.", [0.7, "prudent"],
    ["Tu lâches du lest. Ta santé et ton humeur remontent, ton équipe prend de l'assurance.", { sante: 4, bonheur: 5, P: [0, 1, 0, -4] }],
    ["Tu délègues trop vite et certains en profitent. Il faut reprendre la main.", { repute: -2, P: [-1, -1, -2, 2] }]],
};
const MIDS = {
  apprenti: (c) => ["🧑‍🏫", "Prendre un débutant sous ton aile", "Un nouveau arrive et personne n'a le temps de s'en occuper. Tu es " + c.job + ", tu pourrais le former.", [0.6, "bonte"],
    ["Il apprend vite et te le rend. Ton équipe te voit autrement.", { bonte: 2, repute: 3, bonheur: 3, P: [2, 4, 4, 0] }],
    ["Tu lui consacres du temps mais il ne retient rien. Tu t'agaces.", { bonheur: -2, P: [0, 0, 0, 2] }]],
  grade: (c) => ["📈", "Viser le grade suivant", "Le poste " + c.dj(c.next) + " se libère. Il faudra te battre pour l'obtenir.", [0.45, "ambition"],
    ["Ton dossier fait la différence. On te promet le prochain poste.", { $: "s0.06", repute: 3, bonheur: 4, P: [3, 3, 4, 1] }],
    ["On te dit d'attendre encore un peu. Tu gardes espoir.", { P: [1, 1, 0, 1] }],
    ["Un autre est choisi. Ça fait mal, mais on ne t'oublie pas.", { bonheur: -4, P: [0, 0, -1, 3] }]],
  reorga: (c) => ["🔀", "Traverser une réorganisation", "Une réorganisation chamboule tout. Les postes " + c.dj(c.job) + " sont redistribués.", [0.5, c.stat],
    ["Tu te places au bon endroit au bon moment. Tu sors de la réorganisation avec plus de poids.", { $: "s0.05", repute: 2, P: [2, 3, 3, 1] }],
    ["Tu t'en sors sans gain ni perte. Les mêmes problèmes avec de nouveaux noms.", { P: [0, 1, 0, 2] }],
    ["Tu perds un projet qui te tenait à cœur. Tu rumines des semaines.", { bonheur: -4, P: [-1, -1, -2, 3] }]],
  rival: (c) => ["⚔️", "Affronter un rival du même niveau", "Un autre " + c.job + " convoite les mêmes missions que toi. La compétition se tend.", [0.5, c.stat],
    ["Tu l'emportes proprement, et lui-même le reconnaît. Le respect s'installe.", { repute: 3, bonheur: 3, P: [3, 2, 4, 0] }],
    ["Match nul. Vous vous évitez soigneusement.", { P: [1, 0, 0, 2] }],
    ["Il te coiffe au poteau. Tu repars piqué au vif.", { bonheur: -3, P: [0, 0, -2, 2] }]],
};

function make(track, scope, keys, n, lv, tag) {
  const T = R.TRACKS[track];
  const titles = T.levels.map((l) => lc(l[0]));
  const w = WORLDS[WORLD_OF[track]];
  if (!w) throw new Error("métier sans univers " + track);
  const c = { job: titles[lv], next: titles[Math.min(lv + 1, titles.length - 1)], top: titles[titles.length - 1], L: w.lieu, G: w.g, tache: w.tache, chef: w.chef, pair: w.pair, bruit: w.bruit, diff: w.diff, regle: w.regle, emp: w.emp, conc: w.conc, stat: T.stat, dj };
  const t = M(track);
  const start = hash(track + tag) % keys.length;
  for (let i = 0; i < n && i < keys.length; i++) {
    const k = keys[(start + i) % keys.length];
    const a = scope[k](c);
    const lvl = tag === "e" ? [0, 0] : tag === "t" ? [T.levels.length - 1, T.levels.length - 1] : [lv, lv];
    t("ech_" + tag + lv + "_" + k, a[0], a[1], a[2], lvl, a[3], a[4], a[5], a[6], { cool: 6, w: 5 });
  }
}

Object.keys(R.TRACKS).forEach((track) => {
  const [freeEntry, freeTop] = FREE[track] || [6, 6];
  const N = R.TRACKS[track].levels.length;
  const eKeys = Object.keys(ENTRY), tKeys = Object.keys(TOP), mKeys = Object.keys(MIDS);
  make(track, ENTRY, eKeys, Math.max(2, Math.min(7, 7 - freeEntry)), 0, "e");
  make(track, TOP, tKeys, Math.max(2, Math.min(5, 6 - freeTop)), N - 1, "t");
  (MID[track] || []).forEach(([lv, free]) => make(track, MIDS, mKeys, Math.max(2, 4 - free), lv, "m"));
});
