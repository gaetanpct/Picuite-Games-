// Ce fichier réunit trois ensembles de scènes, les échos, les proches et les plans d'investissement lancés par un joueur.
// ============================================================
// RICHISSIME DESTINY — Les échos
// Des scènes qui reviennent quelques années après un choix, pour montrer que la vie se souvient.
// Elles sont plantées par engine._planEcho, avec la phrase « parce que tu as choisi ... » écrite par le moteur.
// Tous les textes évitent les deux-points.
// ============================================================
const kit = require("../kit");
const { ev, D } = kit;

const E = (id, grp, title, ic, t, c, extra) => ev(id, Object.assign({ chainOnly: true, once: false, echo: grp, title, tags: ["souvenir"], ic, t, c }, extra || {}));

// ---- sport
E("echo_sport_1", "sport", "Le corps se souvient", "💪", "Un matin, ton corps te rappelle l'effort fourni il y a quelques années. Les muscles sont encore là, la discipline aussi, et un vieil ami te propose de reprendre ensemble.",
  [D("Reprendre l'entraînement", "🏃", "Tu ressors les baskets. Les premières séances sont dures, les suivantes redonnent un vrai plaisir.", { sport: 3, sante: 2, bonheur: 3 }),
   D("Lui préférer un café", "☕", "Vous discutez de vos exploits d'autrefois en les embellissant un peu. C'est très agréable aussi.", { bonheur: 2, sociable: 1, rel: { ami: 6 } }),
   D("Te lancer dans le coaching", "📋", "Tu transmets ce que tu sais à un groupe de jeunes. Certains te remercient encore.", { repute: 3, bonte: 2, argent: 800 })]);
E("echo_sport_2", "sport", "Une vieille blessure", "🩹", "Une douleur que tu croyais oubliée revient, un souvenir de ton passé sportif. Le médecin hoche la tête avec cet air de ceux qui avaient prévenu.",
  [D("Faire une vraie rééducation", "🧘", "Quelques mois de patience et de kiné. Tu retrouves de la souplesse et de la sagesse.", { sante: 3, prudent: 2, argent: -600 }),
   D("Serrer les dents", "😤", "Tu fais comme si de rien n'était. Ça tient, mais pas pour toujours.", { courage: 2, sante: -3 }),
   D("En faire un sujet de conversation", "🗣️", "Chaque dîner devient une histoire de gloire et de genou. Tout le monde finit par t'aimer.", { bonheur: 2, sociable: 2 })]);
// ---- arts
E("echo_arts_1", "arts", "Une œuvre retrouvée", "🎨", "Dans un carton oublié, tu retrouves une création de ta période artistique. Elle est un peu maladroite, un peu touchante, et un visiteur s'y arrête longtemps.",
  [D("La faire encadrer", "🖼️", "Elle trône au salon. Les invités posent des questions, tu inventes de belles réponses.", { creatif: 2, bonheur: 3, repute: 1 }),
   D("La proposer à une galerie", "🏛️", "Le galeriste fait la moue, puis un sourire. Une petite expo naît de cette trouvaille.", { creatif: 3, repute: 3, argent: 500 }),
   D("La jeter sans regret", "🗑️", "Les cartons se vident, l'appartement respire. Tu garderas juste la photo.", { prudent: 1, bonheur: 1 })]);
E("echo_arts_2", "arts", "L'envie de créer revient", "🖌️", "Une exposition ou un concert te remet l'envie de créer, comme si les années d'avant n'avaient jamais cessé de travailler en toi.",
  [D("Reprendre tes outils", "✨", "Tu t'installes un coin d'atelier. Les premiers essais sont rouillés, les suivants prometteurs.", { creatif: 4, bonheur: 4 }),
   D("Inscrire un ami à un cours avec toi", "🧑‍🎨", "Vous partez à deux, ravis et un peu ridicules. Ça rapproche beaucoup.", { creatif: 2, sociable: 2, rel: { ami: 8 } }),
   D("Attendre une année plus calme", "⏳", "Tu repousses une fois de plus, sans trop de remords.", { prudent: 1 })]);
// ---- social
E("echo_social_1", "social", "Un visage dans la foule", "👋", "Quelqu'un te hèle dans la rue. C'est une personne rencontrée il y a des années, qui se souvient de toi mieux que tu ne te souviens d'elle.",
  [D("Prendre des nouvelles", "☕", "Une heure de rires et de souvenirs. Vous échangez vos numéros pour de bon cette fois.", { sociable: 2, bonheur: 3, rel: { ami: 8 } }),
   D("Faire semblant de la reconnaître", "😅", "Tu acquiesces à tout. Par chance, la conversation tourne bien.", { sociable: 1, bonheur: 1 }),
   D("Lui proposer un coup de main", "🤝", "Elle cherchait justement quelqu'un comme toi. Un petit service rendu devient une vraie amitié.", { bonte: 2, repute: 2, rel: { ami: 10 } })]);
E("echo_social_2", "social", "Le réseau se réveille", "📞", "Un contact de ta vie sociale d'avant t'appelle, avec une proposition inattendue. Il te doit une faveur et l'a gardée en mémoire.",
  [D("Accepter la faveur", "🎁", "Une petite porte s'ouvre. Rien d'énorme, mais ça compte.", { repute: 2, argent: 700, bonheur: 2 }),
   D("La refuser par fierté", "🙅", "Tu gardes ton indépendance et ton orgueil. Ils te le rendent bien.", { ambition: 1, courage: 1 }),
   D("La transmettre à un ami", "🔁", "Tu fais circuler la bonne nouvelle. Il t'en sera longtemps reconnaissant.", { bonte: 2, rel: { ami: 8 } })]);
// ---- loisir
E("echo_loisir_1", "loisir", "La passion qui ne meurt pas", "🎯", "Un loisir de ton passé revient te tenter, par hasard, au détour d'une boutique ou d'une conversation. Tu repenses à ces moments si légers.",
  [D("Y retourner", "🔁", "Tu retrouves tes marques plus vite que prévu. Le plaisir est intact.", { bonheur: 4, creatif: 1 }),
   D("Y initier quelqu'un", "🧒", "Un neveu ou un voisin se prend au jeu. Tu deviens un maître par accident.", { bonte: 2, bonheur: 3, repute: 1 }),
   D("Le laisser au passé", "📦", "Tu gardes le souvenir bien rangé. Certaines choses sont parfaites ainsi.", { prudent: 1 })]);
E("echo_loisir_2", "loisir", "Un rendez-vous d'anciens", "📅", "Un groupe qui partageait ton ancien loisir organise des retrouvailles. L'invitation arrive avec un vieux surnom que tu avais oublié.",
  [D("Y aller sans hésiter", "🥳", "Les années s'effacent en dix minutes. Tu repars avec trois amis de plus.", { sociable: 3, bonheur: 4, rel: { ami: 8 } }),
   D("Envoyer un message gentil", "💌", "Tu t'excuses de ne pas venir et promets la prochaine fois. Tu y penseras.", { bonheur: 1 }),
   D("Organiser la prochaine", "📣", "Tu prends tout en main. C'est un grand succès et un petit stress.", { ambition: 1, sociable: 2, repute: 2 })]);
// ---- argent
E("echo_argent_1", "argent", "Le placement du passé", "💶", "Une vieille décision d'argent donne de ses nouvelles. Un courrier de la banque ou d'un ancien partenaire revient sur ce que tu avais mis en place.",
  [D("Faire le point en détail", "🧮", "Tu t'assois avec un conseiller. Quelques réglages et tu y vois plus clair.", { prudent: 2, intel: 1, argent: 600 }),
   D("Laisser courir", "🌊", "Tu fais confiance au temps. Tantôt ça paie, tantôt ça tire.", { prudent: -1, bonheur: 1 }),
   D("Tout solder pour t'offrir un beau voyage", "✈️", "Tu transformes des chiffres en souvenirs. Les chiffres s'en remettront.", { bonheur: 5, argent: -1200, courage: 1 })]);
E("echo_argent_2", "argent", "Une dette de reconnaissance", "🤲", "Quelqu'un qui t'a aidé jadis a désormais besoin d'un coup de pouce financier. Il n'ose pas demander, et tu le vois à son regard.",
  [D("L'aider franchement", "💝", "Tu lui avances ce qu'il faut. Il pleure presque, et te le rendra bien des années après.", { bonte: 3, repute: 2, argent: -1500, rel: { ami: 10 } }),
   D("L'aider un peu", "🪙", "Tu fais un geste mesuré, sans bruit. Tout le monde sauve la face.", { bonte: 1, argent: -400 }),
   D("Dire que c'est impossible", "😶", "Tu expliques que tes moyens sont limités. La conversation reste froide un moment.", { honnete: 1, bonheur: -2, rel: { ami: -6 } })]);
// ---- famille
E("echo_famille_1", "famille", "Une question de famille", "👪", "Un repas de famille ramène sur la table un choix que tu avais fait. Chacun a un avis, et tous ne tiennent pas dans la même assiette.",
  [D("Défendre ton choix avec le sourire", "😄", "Tu racontes ce que tu en as tiré. À la fin, même l'oncle sceptique lève son verre.", { bonheur: 3, courage: 1, repute: 1 }),
   D("Écouter sans rien dire", "🙉", "Tu laisses passer l'orage en hochant la tête. Le dessert arrive vite.", { prudent: 1, bonheur: 1 }),
   D("Quitter la table", "🚪", "Tu prends l'air un quart d'heure. Un cousin te rejoint et dédramatise tout.", { courage: 1, rel: { ami: 6 } })]);
E("echo_famille_2", "famille", "Les photos du passé", "📷", "En triant des albums, tu retrouves des images de cette époque où tu as fait de la place à la famille. Le temps a passé plus vite que tu ne le pensais.",
  [D("Organiser une soirée diaporama", "🎞️", "Rires, larmes et commentaires. La soirée passe à la postérité.", { bonheur: 5, sociable: 2 }),
   D("Les numériser", "💾", "Tu sauves ces images pour de bon. Un travail discret, utile pour les suivants.", { prudent: 2, bonheur: 2 }),
   D("Les offrir à quelqu'un", "🎁", "Un cadeau qui vaut plus que son poids de papier. Il s'en souvient longtemps.", { bonte: 3, rel: { ami: 6 } })]);
// ---- voyage
E("echo_voyage_1", "voyage", "Un souvenir de voyage", "🧳", "Une odeur, un morceau de musique, une photo oubliée. Tout te ramène à ce voyage et à l'envie de repartir.",
  [D("Planifier un nouveau départ", "🗺️", "Tu ouvres un atlas et tu rêves à voix haute. Un billet est réservé dans la semaine.", { bonheur: 4, courage: 2, argent: -900 }),
   D("Cuisiner un plat du pays", "🍲", "La cuisine sent le soleil. Les invités demandent la recette trois fois.", { creatif: 2, bonheur: 3, sociable: 1 }),
   D("Raconter l'aventure à tes proches", "📖", "Chaque anecdote grandit avec les années. Le public adore.", { sociable: 2, bonheur: 2, repute: 1 })]);
E("echo_voyage_2", "voyage", "Une rencontre à l'autre bout du monde", "🌍", "Quelqu'un croisé en voyage te contacte pour te dire qu'il passe dans ta ville. Il a gardé un souvenir bien plus fort que le tien.",
  [D("L'héberger avec plaisir", "🛏️", "Quelques jours de discussions et de découvertes. Vous repartez en promettant de vous revoir.", { sociable: 2, bonheur: 4, rel: { ami: 10 } }),
   D("Lui faire visiter la ville", "🏙️", "Tu redécouvres tes quartiers avec des yeux neufs.", { bonheur: 3, repute: 1 }),
   D("Rater le rendez-vous par maladresse", "📵", "Un malentendu de téléphone, un après-midi perdu. Vous en rirez peut-être un jour.", { bonheur: -2 })]);
// ---- amour
E("echo_amour_1", "amour", "Un souvenir amoureux", "💌", "Un air de musique, un lieu, une phrase. Un souvenir de ta vie sentimentale refait surface avec une douceur étrange.",
  [D("Le savourer en silence", "🌙", "Tu laisses les images défiler. Un sourire discret s'installe.", { bonheur: 3 }),
   D("Écrire un petit mot", "✉️", "Tu envoies quelques lignes, sans attente. La réponse est chaleureuse.", { bonheur: 3, rel: { ami: 6 } }),
   D("Y puiser du courage pour aimer encore", "🔥", "Tu te dis que ça valait la peine. Ton cœur est prêt pour la suite.", { courage: 2, charme: 1, bonheur: 2 })]);
E("echo_amour_2", "amour", "La question des années passées", "💍", "Un ami te demande en riant comment tout a commencé. En racontant, tu réalises à quel point cette histoire t'a construit.",
  [D("Raconter les belles versions", "📚", "L'histoire se pare de détails dorés. Personne ne vérifie.", { bonheur: 3, sociable: 1 }),
   D("Raconter la vraie version", "😌", "Tu dis tout, y compris les maladresses. Tout le monde adore.", { honnete: 2, bonheur: 4 }),
   D("Éluder avec une blague", "🤡", "Tu changes de sujet avec élégance. La soirée continue.", { sociable: 1, bonheur: 1 })]);
// ---- santé
E("echo_sante_1", "sante", "Le bilan de santé", "🩺", "Ta bonne résolution d'il y a quelques années donne ses résultats. Le médecin ouvre ton dossier avec un petit sourire.",
  [D("Garder le cap", "🥗", "Tu poursuis tes bonnes habitudes. Les chiffres s'en réjouissent, toi aussi.", { sante: 3, prudent: 1, bonheur: 2 }),
   D("Te récompenser avec un grand repas", "🍰", "Une fois n'est pas coutume. La balance proteste à peine.", { bonheur: 3, sante: -1 }),
   D("Inspirer quelqu'un d'autre", "🌱", "Un proche te demande conseil. Tu deviens sa référence en matière d'hygiène de vie.", { bonte: 2, repute: 1, rel: { ami: 6 } })]);
E("echo_sante_2", "sante", "Le corps passe la facture", "🧾", "Une habitude que tu avais prise commence à se faire sentir. Le médecin évoque doucement une pause ou un changement.",
  [D("Prendre le conseil au sérieux", "🧘", "Tu ajustes ton quotidien. Le corps te remercie en silence.", { sante: 3, prudent: 2 }),
   D("Négocier un compromis", "⚖️", "Tu garderas l'essentiel en diminuant la dose. Un équilibre honorable.", { sante: 1, bonheur: 1 }),
   D("Ignorer l'avertissement", "🙈", "Tu repousses à plus tard. Le corps, lui, ne repousse rien.", { sante: -3, courage: 1 })]);
// ---- culture
E("echo_culture_1", "culture", "Un livre qui a compté", "📚", "Un vieil ami te rend un livre que tu lui avais prêté. Les annotations dans les marges t'apprennent autant sur lui que sur le livre.",
  [D("Le relire de bout en bout", "📖", "Tu redécouvres des passages oubliés. Une idée d'autrefois resurgit.", { intel: 2, creatif: 2, bonheur: 2 }),
   D("En parler avec lui toute la soirée", "🍷", "Un échange comme on n'en a plus assez. La nuit tombe sans que personne s'en aperçoive.", { sociable: 2, bonheur: 3, rel: { ami: 8 } }),
   D("L'offrir à quelqu'un d'autre", "🎁", "Tu passes le relais. Le livre continue sa vie.", { bonte: 2, repute: 1 })]);
// ---- lunaire
E("echo_lunaire_1", "lunaire", "L'excentricité revient", "🦄", "Le fameux projet farfelu d'autrefois a laissé des traces. Un voisin, un journaliste ou un enfant te demande si tu y crois encore.",
  [D("Répondre avec fierté", "🎩", "Tu assumes tout, avec panache. La conversation dure des heures.", { creatif: 3, repute: 2, bonheur: 3 }),
   D("Nier avoir jamais fait ça", "🙊", "Tu nies en bloc. Personne n'est dupe, mais tout le monde joue le jeu.", { honnete: -1, bonheur: 1 }),
   D("Relancer l'idée avec plus de sérieux", "🚀", "Tu la relances avec méthode. C'est toujours aussi absurde, mais c'est désormais organisé.", { creatif: 3, ambition: 2, argent: -400 })]);
E("echo_lunaire_2", "lunaire", "Un disciple inattendu", "🧙", "Quelqu'un te dit avoir été inspiré par une de tes folies d'avant. Il veut prolonger ce que tu as commencé, avec ou sans toi.",
  [D("Le conseiller de loin", "🧭", "Tu lui donnes tes meilleurs conseils. Il en fait n'importe quoi, joyeusement.", { bonte: 2, creatif: 2, repute: 1 }),
   D("Te joindre à lui", "🤝", "Vous formez un duo hors norme. Les gens vous regardent avec un mélange d'admiration et de crainte.", { sociable: 2, bonheur: 4, repute: 2 }),
   D("Lui conseiller de faire autre chose", "🙄", "Tu essaies de l'en dissuader. Il ne t'écoute pas, bien sûr.", { prudent: 1, bonheur: -1 })]);
// ---- louche
E("echo_louche_1", "louche", "Un ancien complice reparaît", "🕶️", "Quelqu'un lié à une de tes affaires douteuses sonne à ta porte. Il sourit, trop poli pour être honnête.",
  [D("Le faire entrer pour discuter", "🚪", "Une conversation tendue autour d'un café. Il repart avec ce qu'il voulait, et toi avec une migraine.", { prudent: -1, argent: -800, bonheur: -2 }),
   D("Lui fermer la porte", "🔒", "Tu refuses de le voir. Il s'en va en promettant de revenir. Il le fera peut-être.", { courage: 1, honnete: 1, bonheur: -1 }),
   D("Négocier une bonne fois pour toutes", "📜", "Tu règles les comptes et tu tournes la page. Ça coûte, mais tu respires mieux.", { prudent: 2, argent: -1500, bonheur: 3 })]);
E("echo_louche_2", "louche", "Les remords du passé", "😔", "Une nuit, tes anciennes combines te reviennent en mémoire. Tu repenses à ceux qui ont payé les pots cassés.",
  [D("Réparer ce qui peut l'être", "🛠️", "Tu rembourses discrètement ce que tu peux. Un poids disparaît.", { bonte: 3, honnete: 2, argent: -1000, bonheur: 3 }),
   D("Te trouver des excuses", "🧱", "Tu te racontes que tout le monde faisait pareil. La nuit passe, pas tout à fait.", { honnete: -1, bonheur: -1 }),
   D("En faire un récit instructif", "🎤", "Tu racontes ton parcours à de jeunes qui hésitent. Certains s'en souviendront utilement.", { bonte: 2, repute: 2, honnete: 1 })]);
// ---- casino
E("echo_casino_1", "casino", "La soirée de jeu dont on parle encore", "🎰", "Un habitué te reconnaît et évoque une soirée mémorable de ton passé. Le récit est probablement plus beau que la réalité.",
  [D("Confirmer l'exploit", "🎲", "Tu valides l'histoire avec modestie. Tout le bar t'offre un verre.", { repute: 2, bonheur: 3, sociable: 1 }),
   D("Rétablir la vérité", "📏", "Tu expliques que la chance a joué un grand rôle. On t'aime davantage encore.", { honnete: 2, bonheur: 2 }),
   D("Y retourner ce soir", "🌃", "Le charme opère de nouveau. Tu y laisses quelques billets et un beau souvenir.", { courage: 1, argent: -700, bonheur: 2 })]);
E("echo_casino_2", "casino", "Une vieille habitude", "🃏", "Tu repères une petite habitude de jeu qui s'est glissée dans ta vie. Rien de dramatique, mais le chiffre mensuel interpelle.",
  [D("Fixer une limite claire", "🛑", "Tu t'imposes une règle simple. Elle tient mieux que prévu.", { prudent: 3, sante: 1, bonheur: 1 }),
   D("En parler à un proche", "🗣️", "Un ami t'écoute sans juger. Une vraie conversation, et un vrai soulagement.", { bonte: 1, sociable: 1, bonheur: 3, rel: { ami: 6 } }),
   D("Continuer comme avant", "🎡", "Tu te dis que tu gères. Pour l'instant, c'est vrai.", { courage: 1, argent: -900 })]);
// ---- travail
E("echo_travail_1", "travail", "Un ancien collègue revient", "🧑‍💼", "Un ancien collègue de ta vie professionnelle t'écrit. Il a changé de poste et pense à toi pour une collaboration.",
  [D("Accepter de le rencontrer", "🤝", "Un déjeuner agréable et une porte entrouverte. Les contacts, ça se cultive.", { ambition: 2, repute: 2, argent: 500 }),
   D("Répondre poliment mais froidement", "📧", "Tu restes courtois sans t'engager. Le contact reste intact, à distance.", { prudent: 1 }),
   D("Lui proposer un projet commun", "💡", "Une idée toute simple, mais pleine de potentiel. Vous vous donnez rendez-vous le mois prochain.", { ambition: 3, creatif: 1, repute: 1 })]);
E("echo_travail_2", "travail", "Le bilan d'une carrière", "📊", "Une occasion te pousse à regarder ce que tes choix de carrière ont donné. Le tableau est plus nuancé que tu ne l'aurais cru.",
  [D("En tirer des leçons précieuses", "📝", "Tu notes ce qui a marché et ce que tu referais autrement. Un petit trésor pour la suite.", { intel: 2, prudent: 1, ambition: 1 }),
   D("Te féliciter un bon coup", "🥂", "Tu te laisses aller à un peu de fierté. Tu l'as bien mérité.", { bonheur: 4, repute: 1 }),
   D("Rêver d'un autre chemin", "🛤️", "Tu imagines la vie parallèle où tu aurais osé. Elle a l'air très agréable.", { creatif: 2, courage: 1, bonheur: 1 })]);
// ---- emploi
E("echo_emploi_1", "emploi", "Une candidature oubliée répond", "📬", "Une réponse arrive d'une candidature envoyée il y a longtemps. Le poste n'existe plus, mais on garde ton dossier et on aimerait te rencontrer.",
  [D("Prendre rendez-vous", "📅", "L'entretien est étonnamment chaleureux. Un contact de plus dans ton carnet.", { ambition: 2, repute: 2 }),
   D("Remercier et décliner", "🙏", "Tu fermes proprement cette porte. Un vrai soulagement.", { prudent: 1, bonheur: 1 }),
   D("Négocier une collaboration ponctuelle", "🧰", "Tu proposes une mission courte, bien payée, sans engagement.", { ambition: 1, argent: 1200 })]);
E("echo_emploi_2", "emploi", "Le conseil d'un ancien recruteur", "🎙️", "Un recruteur croisé jadis te recontacte pour te dire que ton profil l'a marqué. Il prend ta carrière plus à cœur que toi-même.",
  [D("Écouter ses conseils", "👂", "Une heure de franc-parler. Tu repars avec trois pistes concrètes.", { intel: 1, ambition: 2 }),
   D("Lui demander un coup de main", "🪜", "Il connaît quelqu'un qui connaît quelqu'un. Les choses bougent.", { repute: 1, argent: 600 }),
   D("Le remercier simplement", "🌼", "Tu gardes le lien chaud pour plus tard. Rien d'obligé.", { bonheur: 2 })]);
// ---- parcours
E("echo_parcours_1", "parcours", "Un tournant dont on parle", "🧭", "Ton parcours singulier intrigue quelqu'un qui veut t'interviewer. Il veut comprendre comment tu en es arrivé là.",
  [D("Accepter l'interview", "🎙️", "Tu racontes tes débuts et quelques ratés. L'article fait mouche.", { repute: 3, bonheur: 3 }),
   D("Rester discret", "🤫", "Tu déclines avec élégance. Le mystère te sert mieux que les mots.", { prudent: 1, repute: 1 }),
   D("Faire de ton histoire un livre", "📕", "Tu t'y mets sérieusement. Les premières pages sont les plus honnêtes.", { creatif: 3, ambition: 2, argent: -300 })]);
E("echo_parcours_2", "parcours", "Le jeune qui te ressemble", "🧑‍🎓", "Un jeune te dit vouloir suivre la voie que tu as prise. Il t'écoute avec un sérieux presque comique.",
  [D("Devenir son mentor", "🧭", "Tu lui évites quelques erreurs et lui en laisses quelques autres, pour le plaisir.", { bonte: 3, repute: 2, bonheur: 3 }),
   D("Lui dire les vraies difficultés", "⚠️", "Tu ne caches rien de la dureté du chemin. Il reste, c'est bon signe.", { honnete: 3, repute: 1 }),
   D("Lui conseiller de choisir autre chose", "🔀", "Tu lui parles d'autres horizons. Il hésite, puis te remercie.", { prudent: 1, bonheur: 1 })]);
// ---- études, école
E("echo_etudes_1", "etudes", "Un ancien professeur", "🎓", "Un de tes anciens professeurs te croise par hasard et te félicite pour ton parcours. Il se souvient d'un détail que tu avais oublié.",
  [D("Lui offrir un café", "☕", "Une heure de souvenirs d'école. Tu repars avec deux bons conseils de lecture.", { intel: 1, bonheur: 3, sociable: 1 }),
   D("Le remercier pour de bon", "💐", "Tu lui dis ce que ses cours ont changé pour toi. Il est ému.", { bonte: 2, bonheur: 4 }),
   D("T'éclipser par timidité", "🏃", "Tu salues de loin et tu files. Tu t'en voudras un peu.", { bonheur: -1 })]);
E("echo_ecole_1", "ecole", "Les retrouvailles de classe", "🏫", "Un ancien camarade organise des retrouvailles avec toute la classe. L'invitation promet une soirée mémorable et des surprises.",
  [D("Y aller avec enthousiasme", "🎉", "Tout le monde a changé, et personne n'a vraiment changé. C'est drôle et chaleureux.", { sociable: 3, bonheur: 4, rel: { ami: 8 } }),
   D("Y aller pour observer", "🕵️", "Tu regardes tout le monde en douce. Il y a de belles histoires à glaner.", { intel: 1, bonheur: 2 }),
   D("Dire non et garder tes souvenirs intacts", "📦", "Parfois, la mémoire vaut mieux que la réalité.", { prudent: 1, bonheur: 1 })]);

// ---- scènes supplémentaires, pour que les échos de tes choix de vie ne tournent pas en boucle
E("echo_sport_3", "sport", "Une compétition te fait de l'œil", "🏅", "Une course ou un tournoi amateur s'organise près de chez toi. Les inscrits sont nombreux, et tu sens que ton passé sportif te démange encore.",
  [D("T'inscrire pour gagner", "🥇", "Tu t'entraînes sérieusement trois semaines. Le jour J, tu termines dans les premiers et tu savoures chaque mètre.", { sport: 3, courage: 2, bonheur: 4, repute: 1 }),
   D("Y aller pour le plaisir", "😎", "Tu pars sans pression, un sourire collé au visage. Le podium n'est pas pour toi, l'ambiance oui.", { bonheur: 3, sociable: 2 }),
   D("Parrainer un jeune du club", "🧒", "Tu paies l'inscription d'un jeune prometteur. Il court pour deux, et ça se voit.", { bonte: 3, repute: 2, argent: -300 })]);
E("echo_arts_3", "arts", "Une commande inattendue", "🖼️", "Quelqu'un qui a vu ton travail il y a longtemps te passe une commande. Ce n'est pas ce que tu fais le mieux, mais c'est bien payé.",
  [D("Accepter et se donner à fond", "🎯", "Tu bûches des nuits entières. Le résultat étonne le client, et toi aussi.", { creatif: 3, repute: 3, argent: 1800 }),
   D("Refuser pour garder ta liberté", "🕊️", "Tu préfères créer ce que tu veux. La liberté a un prix, mais elle te va bien.", { creatif: 2, courage: 1, bonheur: 2 }),
   D("La confier à un ami du métier", "🤝", "Tu l'envoies vers quelqu'un de plus adapté. Il te doit une fière chandelle.", { bonte: 2, repute: 1, rel: { ami: 8 } })]);
E("echo_argent_3", "argent", "Un bon plan se présente", "💡", "Quelqu'un te parle d'une occasion qui ressemble à celles que tu as déjà saisies. Les chiffres sont séduisants, un peu trop peut-être.",
  [D("Vérifier chaque ligne", "🔍", "Tu passes une soirée sur les documents. Une clause cachée te met la puce à l'oreille, et tu évites un piège.", { intel: 2, prudent: 2, argent: 400 }),
   D("Y aller à petite dose", "🪙", "Tu mises une somme modeste. Ça rapporte un peu, sans te faire dormir moins.", { prudent: 1, argent: 900 }),
   D("Foncer sans réfléchir", "🚀", "Tu y crois dur comme fer. L'histoire est belle, l'addition un peu moins.", { courage: 2, ambition: 1, argent: -2200, bonheur: -1 })]);
E("echo_famille_3", "famille", "Un repas qui change tout", "🍽️", "À l'occasion d'une fête, toute la famille se retrouve. Le choix que tu as fait pour elle revient dans les conversations, avec de la reconnaissance et quelques piques.",
  [D("Porter un toast", "🥂", "Tu dis quelques mots simples. La salle se tait, puis applaudit.", { bonheur: 4, repute: 1, bonte: 1 }),
   D("Aider en cuisine", "👩‍🍳", "Tu t'activez avec les cousins. Les meilleures conversations se passent près du four.", { sociable: 2, bonheur: 3 }),
   D("Régler une vieille tension", "🕊️", "Tu prends un oncle à part. Une dispute vieille de dix ans se dénoue en dix minutes.", { courage: 2, bonte: 2, bonheur: 3, rel: { ami: 6 } })]);
E("echo_amour_3", "amour", "Une surprise pour les années passées", "🎁", "Une date qui compte dans ton histoire d'amour approche. Tu as l'occasion de marquer le coup, ou de laisser filer.",
  [D("Organiser un grand week-end", "🧳", "Tu réserves tout en secret. L'émotion est à la hauteur du pari.", { bonheur: 5, charme: 1, argent: -1200 }),
   D("Préparer un dîner à la maison", "🕯️", "Des bougies, un plat un peu raté et beaucoup de rires. C'est parfait comme ça.", { bonheur: 4, creatif: 1 }),
   D("Y penser trop tard", "😬", "Tu t'en rends compte la veille. Tu t'en sors avec une belle excuse et une promesse.", { bonheur: -1, honnete: 1 })]);
E("echo_voyage_3", "voyage", "Le grand projet de départ", "🌅", "En feuilletant tes photos de voyage, tu imagines un départ bien plus long. Quelques mois, peut-être plus, sans programme précis.",
  [D("Poser une date et s'y tenir", "📆", "Tu prépares tout méthodiquement. La date approche, et ton cœur bat plus fort.", { courage: 3, bonheur: 4, argent: -1500 }),
   D("Partir une semaine seulement", "🎒", "Tu t'offres une version courte. C'est déjà beaucoup, et tu reviens avec des idées neuves.", { bonheur: 3, creatif: 1, argent: -600 }),
   D("Remettre ça à plus tard", "⏳", "La vie reprend son cours. Le projet attend dans un tiroir, bien au chaud.", { prudent: 1 })]);
E("echo_travail_3", "travail", "Une proposition qui bouscule", "📈", "À force d'avoir bien travaillé, on te propose une responsabilité plus grande. Tu sens le poids de l'honneur et celui des horaires.",
  [D("Accepter sans hésiter", "💼", "Tu montes en puissance. Les semaines sont longues, mais le salaire et la reconnaissance suivent.", { ambition: 3, repute: 2, argent: 2400, bonheur: -1 }),
   D("Négocier avant de dire oui", "📝", "Tu poses tes conditions avec calme. On t'écoute, et on te les accorde en partie.", { intel: 1, ambition: 2, argent: 1500 }),
   D("Dire non pour garder ton équilibre", "🧘", "Tu refuses avec gratitude. Le temps libre est ta vraie promotion.", { sante: 2, bonheur: 3, prudent: 1 })]);
E("echo_emploi_3", "emploi", "On parle de toi dans le métier", "🗞️", "Ton nom revient dans une conversation entre professionnels de ton secteur. On loue ton sérieux, et quelqu'un te cherche pour une mission.",
  [D("Répondre vite et bien", "⚡", "Tu enchaînes sans trembler. La mission se passe bien, et les recommandations suivent.", { repute: 3, ambition: 1, argent: 1400 }),
   D("Proposer un collègue à ta place", "🔁", "Tu es trop occupé, mais tu connais le bon profil. Il t'en remerciera longtemps.", { bonte: 2, rel: { ami: 8 } }),
   D("Laisser passer", "😴", "Ce n'est pas le bon moment. Une autre occasion viendra, probablement.", { prudent: 1 })]);
E("echo_louche_3", "louche", "Quelqu'un en sait trop", "👀", "Une personne croisée dans le milieu fait allusion à tes anciennes affaires. Elle ne dit rien de précis, mais son sourire en dit long.",
  [D("Lui offrir un cadeau pour la calmer", "🎁", "Un petit geste, une vraie tension qui retombe. Elle y gagne, toi aussi.", { prudent: 1, argent: -1200 }),
   D("Montrer que tu n'as pas peur", "😠", "Tu la regardes dans les yeux. Elle recule en bredouillant des excuses.", { courage: 3, repute: 1, honnete: -1 }),
   D("Prendre les devants", "📣", "Tu racontes ta version avant qu'elle ne le fasse. Ça désamorce l'affaire et ça te rend plus libre.", { honnete: 2, bonheur: 2, repute: -1 })]);
E("echo_casino_3", "casino", "Le casino t'invite", "🎟️", "Une lettre de prestige t'invite à une soirée privée dans un grand casino. Le dress code est strict, la mise de départ aussi.",
  [D("Y aller sur ton trente et un", "🤵", "La soirée est somptueuse. Tu joues avec élégance et tu repars avec de beaux souvenirs.", { charme: 1, bonheur: 4, argent: -800 }),
   D("Tenter le jackpot", "🎰", "Tu pousses tes jetons au centre. La roue tourne, ton cœur aussi.", { courage: 3, argent: 1500, bonheur: 2 }),
   D("Décliner poliment", "✋", "Tu sais ce que tu risques. L'invitation attendra dans un tiroir.", { prudent: 3, bonheur: 1 })]);
E("echo_social_3", "social", "Tu deviens le pilier du groupe", "🏛️", "Avec le temps, c'est vers toi que se tournent les gens pour organiser les soirées, régler les conflits et partager les bonnes nouvelles.",
  [D("Assumer ce rôle avec joie", "🌟", "Tu t'y plonges avec plaisir. Les dîners chez toi deviennent légendaires.", { sociable: 3, bonheur: 3, repute: 2 }),
   D("Déléguer un peu", "🗂️", "Tu partages les rôles. Chacun trouve sa place et tu respires.", { prudent: 1, bonheur: 2, sociable: 1 }),
   D("Disparaître quelques semaines", "🏝️", "Tu coupes ton téléphone pour souffler. Tout le monde survit, et toi aussi.", { sante: 2, bonheur: 3 })]);
E("echo_sante_3", "sante", "Une belle forme à partager", "🌿", "Tes efforts de santé commencent à se voir. On te demande ce que tu fais, et plusieurs personnes voudraient s'y mettre avec toi.",
  [D("Monter un petit groupe", "🏃", "Tu réunis cinq personnes chaque dimanche. Vous vous encouragez, vous vous taquinez, et vous avancez.", { sante: 2, sociable: 2, bonheur: 3, repute: 1 }),
   D("Garder ta routine pour toi", "🔒", "Ta méthode est personnelle. Tu la peaufines à ton rythme.", { sante: 2, prudent: 1 }),
   D("Écrire tes conseils", "✍️", "Un petit guide naît de ton expérience. Quelques lecteurs te remercient chaleureusement.", { creatif: 2, repute: 2, bonte: 1 })]);
E("echo_culture_2", "culture", "Une exposition qui te parle", "🏛️", "Une exposition ou une conférence touche à ce qui t'avait passionné. Tu y vas par curiosité et tu en ressors changé.",
  [D("Y retourner avec quelqu'un", "👭", "Tu partages ta passion avec un proche. Les discussions durent jusqu'à la fermeture.", { sociable: 2, intel: 1, bonheur: 3, rel: { ami: 8 } }),
   D("Te lancer dans de nouvelles lectures", "📚", "Une pile de livres envahit ta table de nuit. Ton esprit s'élargit.", { intel: 3, creatif: 1 }),
   D("Écrire un petit article", "📝", "Tu poses tes impressions par écrit. Un blog en parle, et ton nom circule.", { creatif: 2, repute: 2 })]);
E("echo_etudes_2", "etudes", "Un cours que tu aurais aimé garder", "🧠", "Une formation te rappelle ce que tu aimais dans tes études. L'envie d'apprendre refait surface, et le calendrier aussi.",
  [D("T'inscrire à un nouveau cursus", "🎓", "Les premiers cours sont rudes, les suivants passionnants. Tu te surprends à travailler le soir avec plaisir.", { intel: 3, ambition: 2, bonheur: 2, argent: -600 }),
   D("Suivre quelques cours libres", "📖", "Tu picores ce qui t'intéresse. C'est léger, nourrissant, sans pression.", { intel: 1, bonheur: 3 }),
   D("Transmettre ce que tu sais", "🧑‍🏫", "Tu donnes un coup de main à un étudiant en difficulté. Tu y gagnes autant que lui.", { bonte: 2, repute: 1, intel: 1 })]);
E("echo_ecole_2", "ecole", "Le souvenir d'une bêtise", "🤭", "Un vieux camarade te rappelle une bêtise de l'école dont tu ne te souvenais plus. Il l'a racontée si souvent qu'elle est devenue légende.",
  [D("En rire de bon cœur", "😂", "Vous racontez chacun sa version. La vérité se perd, le plaisir reste.", { bonheur: 4, sociable: 1 }),
   D("Rétablir quelques détails", "📏", "Tu corriges les exagérations. La légende y perd un peu, tu y gagnes en honnêteté.", { honnete: 2, bonheur: 1 }),
   D("Organiser une vraie reconstitution", "🎭", "Un week-end entre anciens, costumes inclus. Des photos hilarantes circulent encore.", { creatif: 2, sociable: 2, bonheur: 4, rel: { ami: 8 } })]);
E("echo_parcours_3", "parcours", "Une rencontre décisive", "🚪", "Quelqu'un que tu as croisé grâce à ton parcours te présente à un cercle que tu n'osais pas approcher. Un bon moment pour oser.",
  [D("Te présenter avec assurance", "🗣️", "Tu parles de ce que tu as appris. On t'écoute avec un vrai intérêt.", { repute: 3, courage: 1, ambition: 1 }),
   D("Rester en retrait et observer", "👁️", "Tu prends des notes mentales. Les infos que tu glanes valent de l'or.", { intel: 2, prudent: 1 }),
   D("Repartir avant la fin", "🚶", "Tu trouves l'ambiance étouffante. Une autre occasion viendra, plus à ton goût.", { bonheur: 1 })]);

// ---------- 82_proches ----------
{
// ============================================================
// RICHISSIME DESTINY — Les suites des gestes envers les proches
// Chaque geste important envers un ami ou un amour plante une scène qui revient quelques années plus tard.
// Elles lisent ce que le geste a laissé sur la personne (n.mem). Tous les textes évitent les deux-points.
// ============================================================
const { ev, O, C, D } = require("../kit");
const CO = require("../core");

const PR = (x) => x.slots.proche;
const alive = (x) => !!(PR(x) && PR(x).alive);
const G = (n, m, f) => (n && n.gender === "f" ? f : m);
const mem = (n) => (n.mem = n.mem || {});
const clamp = CO.clamp;
// même échelle de prix que dans proche.js
function unit(p) {
  const inc = p.job ? (p.job.salary || 0) : 0;
  const base = Math.max(inc, 0.012 * Math.max(0, CO.netWorth(p)), 3000);
  return clamp(Math.round(base / 40 / 10) * 10, 30, 40000);
}
const price = (p, k) => (p.age < 16 ? clamp(Math.round(k * unit(p) * 0.2 / 5) * 5, 5, 60) : Math.max(10, Math.round(k * unit(p) / 10) * 10));
function pay(p, amt) { const have = Math.max(0, p.cash); if (have >= amt) p.cash -= amt; else { p.cash -= have; p.debt += amt - have; } }
const PS = (p) => require("../pro").state(p);

// ---------- un coup de main rendu, ou pas ----------
ev("proche_remboursement", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "💶🤝",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return "En triant de vieux papiers, tu retrouves la trace de ce que tu avais avancé à $proche. Il n'y a plus personne à qui le demander.";
    if (n.close >= 40) return "$proche te retrouve avec une enveloppe à la main. « Je ne t'ai pas oublié. Sans toi, je ne m'en serais pas sorti{$proche:|e}. »";
    return "Cela fait des années que $proche esquive le sujet de l'argent que tu lui as avancé. Vous vous croisez ce matin, et {$proche:il|elle} détourne les yeux.";
  },
  c: (p, x) => {
    const n = PR(x), amt = n && mem(n).pret ? mem(n).pret.amt : 0;
    if (!n || !n.alive) return [D("Passer l'éponge", "🕯️", "Tu ranges le papier. Certaines dettes se règlent autrement.", { bonte: 2, bonheur: -1 })];
    if (n.close >= 40) return [
      D("Reprendre ton argent", "💰", "Tu comptes les billets en souriant. Un vrai ami, c'est quelqu'un qui rend.", { rel: { proche: 5 }, run: (pp) => { pp.cash += amt; mem(n).pret = null; } }),
      D("Lui dire de tout garder", "🎁", "$proche proteste, puis finit par te serrer dans ses bras. Ça vaut plus que la somme.", { rel: { proche: 16 }, bonte: 3, repute: 1, run: () => { mem(n).pret = null; } }),
    ];
    return [
      C("Lui réclamer l'argent", "🧾", [
        O(0.6, "$proche a payé, sans un regard. Le compte est bon, l'ambiance beaucoup moins.", { rel: { proche: -8 }, run: (pp) => { pp.cash += amt; mem(n).pret = null; } }),
        O(0.4, "La discussion tourne à la dispute, devant tout le monde. Tu ne reverras pas un centime.", { rel: { proche: -22 }, repute: -1, run: () => { mem(n).pret = null; } }),
      ], { risk: 2 }),
      D("Laisser tomber", "🤷", "Tu décides que l'argent n'en vaut pas la peine. Tu gardes surtout un goût amer.", { rel: { proche: 2 }, bonte: 2, bonheur: -1, run: () => { mem(n).pret = null; } }),
    ];
  },
});

// ---------- l'argent qu'on doit à un ami ----------
ev("proche_dette", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "🧾😬",
  t: (p, x) => (alive(x) ? "$proche te demande, avec beaucoup de délicatesse, où en est l'argent que tu lui dois. Rien ne presse, dit {$proche:il|elle}, mais le sujet est sur la table." : "En rangeant tes affaires, tu retrouves le mot qui accompagnait l'argent prêté par $proche. Il n'y a plus personne pour te le réclamer."),
  c: (p, x) => {
    const n = PR(x), amt = n && mem(n).dette ? mem(n).dette.amt : 0;
    if (!n || !n.alive) return [
      D("Faire un don en son nom", "🕊️", "Tu verses la somme à une association que {$proche:il|elle} aimait.", { bonte: 3, bonheur: 1, run: (pp) => { pay(pp, amt); mem(n).dette = null; } }),
      D("Garder le silence", "🤐", "Personne ne saura jamais. Toi, si.", { honnete: -2, run: () => { mem(n).dette = null; } }),
    ];
    return [
      D("Tout rembourser", "✅", "Tu rends chaque centime. $proche te dit que ce n'était pas la peine, et que ça fait plaisir quand même.", { rel: { proche: 12 }, honnete: 2, run: (pp) => { pay(pp, amt); mem(n).dette = null; } }),
      D("Rembourser la moitié et demander du temps", "⏳", "$proche accepte sans broncher. Le reste attendra encore un peu.", { rel: { proche: 3 }, run: (pp) => { pay(pp, Math.round(amt / 2)); mem(n).dette = { amt: Math.round(amt / 2), age: pp.age }; }, later: { id: "proche_dette", in: [2, 4], keep: true, because: "de ne rembourser que la moitié de ta dette envers $proche" } }),
      D("Laisser traîner", "🙈", "Tu changes de sujet. $proche n'insiste pas, mais s'en souvient.", { rel: { proche: -16 }, repute: -2, honnete: -2, later: { id: "proche_dette", in: [2, 4], keep: true, because: "de laisser traîner ta dette envers $proche" } }),
    ];
  },
});

// ---------- le projet d'un proche ----------
ev("proche_projet_suite", {
  chainOnly: true, once: false, tags: ["travail"], ic: "🚀",
  t: (p, x) => {
    const n = PR(x), pj = n && mem(n).proj;
    if (!n || !n.alive || !pj) return "Un vieux dossier te rappelle le projet que tu avais soutenu autrefois. Il n'a pas eu de suite.";
    if (pj.ok) return "Le projet de $proche a décollé. L'affaire tourne bien, la presse locale en parle, et {$proche:il|elle} te cite dans chaque interview.";
    return "Le projet de $proche n'a pas survécu. Les clients se sont faits rares, les portes se sont fermées une à une, et {$proche:il|elle} vient te l'annoncer, abattu{$proche:|e}.";
  },
  c: (p, x) => {
    const n = PR(x), pj = n && mem(n).proj;
    if (!n || !n.alive || !pj) return [D("Tourner la page", "📕", "Certaines idées restent des idées.", { bonheur: 0 })];
    const gain = Math.round(pj.mise * pj.mult);
    if (pj.ok && pj.mise > 0) return [
      D("Encaisser ta part", "💰", "Ta mise rapporte bien plus qu'un placement sage. $proche tient à ce que tu aies ta part.", { rel: { proche: 6 }, repute: 1, run: (pp) => { pp.cash += gain; mem(n).proj = null; } }),
      D("Tout réinvestir", "🔁", "Tu laisses ta part dans l'aventure. Le pari continue, plus gros qu'avant.", { rel: { proche: 12 }, run: (pp) => { mem(n).proj = { mise: gain, ok: Math.random() < 0.5, mult: 1.8, age: pp.age }; }, later: { id: "proche_projet_suite", in: [3, 6], keep: true, because: "de tout réinvestir dans le projet de $proche" } }),
      D("Lui laisser tout", "🎁", "$proche n'en revient pas. Une amitié comme ça ne s'achète pas.", { rel: { proche: 18 }, bonte: 3, repute: 2, run: () => { mem(n).proj = null; } }),
    ];
    if (pj.ok) return [
      D("Te réjouir avec " + "{$proche:lui|elle}", "🥂", "Vous trinquez. Ce que tu as donné en temps vous a rapprochés.", { rel: { proche: 10 }, bonheur: 4, run: () => { mem(n).proj = null; } }),
      D("Profiter de son carnet d'adresses", "📇", "{$proche:Il|Elle} t'ouvre quelques portes. Tu n'as pas à le demander deux fois.", { rel: { proche: 3 }, repute: 2, run: (pp) => { PS(pp).net = Math.min(100, PS(pp).net + 6); mem(n).proj = null; } }),
    ];
    if (pj.mise > 0) return [
      D("Passer l'éponge", "🤝", "Tu perds ta mise, tu gardes l'ami. Pas la pire des affaires.", { rel: { proche: 12 }, bonte: 3, run: () => { mem(n).proj = null; } }),
      D("Réclamer ce qu'il reste", "🧾", "Tu récupères quelques miettes, et une amitié sérieusement abîmée.", { rel: { proche: -18 }, repute: -1, run: (pp) => { pp.cash += Math.round(pj.mise * 0.3); mem(n).proj = null; } }),
      D("L'aider à rebondir", "🪜", "Tu l'aides à retrouver un emploi. Il s'en souviendra.", { rel: { proche: 15 }, bonte: 2, run: () => { mem(n).proj = null; } }),
    ];
    return [
      D("Le consoler", "🫂", "Ça n'a pas marché, mais vous avez essayé ensemble. C'est déjà beaucoup.", { rel: { proche: 9 }, bonte: 1, run: () => { mem(n).proj = null; } }),
      D("Lui proposer de recommencer autrement", "💡", "Quelques semaines plus tard, une nouvelle idée est sur la table.", { rel: { proche: 6 }, creatif: 2, run: () => { mem(n).proj = null; } }),
    ];
  },
});

// ---------- un emploi recommandé ----------
ev("proche_emploi_suite", {
  chainOnly: true, once: false, tags: ["travail"], ic: "💼",
  t: (p, x) => {
    const n = PR(x), r = n && mem(n).reco;
    if (!n || !n.alive || !r) return "Un ancien collègue te parle d'un candidat que tu avais soutenu. Tu ne sais plus très bien ce qu'il est devenu.";
    if (r.ok) return "$proche s'épanouit dans son nouveau travail, et ne manque pas de dire à qui veut l'entendre que c'est grâce à toi.";
    return "Le passage de $proche dans son nouveau poste s'est mal terminé, et ton nom revient dans les conversations. On te demande si tu savais à qui tu avais affaire.";
  },
  c: (p, x) => {
    const n = PR(x), r = n && mem(n).reco;
    if (!n || !n.alive || !r) return [D("Passer à autre chose", "🚶", "Tu avais d'autres soucis.", { bonheur: 0 })];
    if (r.ok) return [
      D("Accepter ses remerciements", "😊", "Un dîner, un bouquet, des mots sincères. Ça fait chaud au cœur.", { rel: { proche: 8 }, repute: 2, bonheur: 3, run: () => { mem(n).reco = null; } }),
      D("Lui demander un service en retour", "🤝", "Il n'y a pas de honte à demander. Une porte s'ouvre de son côté.", { rel: { proche: 2 }, run: (pp) => { PS(pp).net = Math.min(100, PS(pp).net + 6); pp.cash += price(pp, 0.5); mem(n).reco = null; } }),
    ];
    return [
      D("Assumer ta part", "🙋", "Tu dis que tu l'avais recommandé et que tu en portes une part. On t'en sait gré.", { rel: { proche: 10 }, honnete: 2, repute: -1, run: () => { mem(n).reco = null; } }),
      D("Te désolidariser", "🙅", "Tu expliques que tu ne le connaissais pas si bien. Le message est reçu, par tout le monde.", { rel: { proche: -16 }, honnete: -2, run: () => { mem(n).reco = null; } }),
    ];
  },
});

// ---------- celui qui était là revient quand il le faut ----------
ev("proche_soutien_suite", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "🫂",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return "Tu repenses à tout ce que {$proche:il|elle} avait fait pour toi, et tu regrettes de ne pas lui avoir dit à quel point ça comptait.";
    if (p.stats.bonheur < 50) return "Tu traverses une mauvaise passe, et c'est $proche qui sonne à ta porte sans prévenir. « Tu as été là pour moi, c'est mon tour. »";
    return "Au milieu d'une belle année, $proche t'appelle. « Je pensais à toi. Tu as été là quand j'en avais besoin, et je ne l'ai pas oublié. »";
  },
  c: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return [D("Lui écrire une lettre qui ne partira pas", "✉️", "Tu y mets tout ce que tu n'as jamais dit.", { bonte: 2, bonheur: 1 })];
    if (p.stats.bonheur < 50) return [
      D("Te laisser porter", "🤲", "Tu parles longtemps. Quelque chose se desserre en toi.", { rel: { proche: 9 }, bonheur: 9, sante: 1, run: () => { mem(n).soutien = null; } }),
      D("Faire comme si tout allait bien", "🙂", "Tu as trop de fierté pour tout dire. $proche voit clair, et reste quand même.", { rel: { proche: 4 }, courage: 1, bonheur: 2, run: () => { mem(n).soutien = null; } }),
    ];
    return [
      D("Le fêter ensemble", "🥂", "Un restaurant, un bon vin, des souvenirs. La soirée dure longtemps.", { rel: { proche: 9 }, bonheur: 5, run: () => { mem(n).soutien = null; } }),
      D("Lui rendre la pareille", "🎁", "Tu lui prépares une belle surprise. Vous êtes quittes, ce qui n'a jamais fait de mal à personne.", { rel: { proche: 6 }, bonte: 2, repute: 1, run: () => { mem(n).soutien = null; } }),
    ];
  },
});

// ---------- un secret confié ----------
ev("proche_confidence_suite", {
  chainOnly: true, once: false, tags: ["amitie"], ic: "🤫",
  t: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return "Il y a longtemps, tu t'étais confié à $proche. Tu te demandes parfois ce qu'il est advenu de ce secret, maintenant que {$proche:il|elle} n'est plus là.";
    if (n.close >= 55) return "Un soir, $proche fait allusion, très discrètement, à ce que tu lui avais confié autrefois. Personne d'autre ne l'a jamais su, et {$proche:il|elle} tient à ce que tu le saches.";
    return "Dans un dîner, quelqu'un fait une remarque qui ne peut venir que d'un endroit. Le secret que tu avais confié à $proche circule maintenant autour de toi.";
  },
  c: (p, x) => {
    const n = PR(x);
    if (!n || !n.alive) return [D("Laisser ce secret reposer", "🕯️", "Certaines choses ne se disent qu'une fois.", { bonheur: 0 })];
    if (n.close >= 55) return [
      D("Le remercier", "🙏", "Un simple merci, qui en dit long. Vous vous comprenez sans parler.", { rel: { proche: 8 }, honnete: 1, bonheur: 2, run: () => { mem(n).confidence = null; } }),
      D("Lui confier autre chose", "🗝️", "Tu lui en dis davantage, et ça te soulage plus que prévu.", { rel: { proche: 11 }, bonheur: 3, later: { id: "proche_confidence_suite", in: [4, 10], keep: true, because: "de confier encore un secret à $proche" }, run: () => { mem(n).confidence = 1; } }),
    ];
    return [
      D("Lui demander des comptes", "😠", "$proche jure que ce n'est pas lui. Tu n'es pas sûr{|e} de le croire, et l'ambiance s'en ressent.", { rel: { proche: -18 }, repute: -2, run: () => { mem(n).confidence = null; } }),
      D("Assumer publiquement", "🎤", "Tu prends les devants et tu dis les choses toi-même. Ça fait moins mal que prévu, et on respecte ta franchise.", { courage: 3, honnete: 3, repute: 2, bonheur: -1, rel: { proche: -6 }, run: () => { mem(n).confidence = null; } }),
      D("Couper les ponts", "✂️", "Ce n'était pas la première fois. Tu fermes la porte, pour de bon.", { drop: "proche", bonheur: -3, courage: 1, run: () => { mem(n).confidence = null; } }),
    ];
  },
});

// ---------- un souvenir de voyage ----------
ev("proche_souvenir", {
  chainOnly: true, once: false, tags: ["souvenir"], ic: "📸",
  t: (p, x) => (alive(x) ? "Une photo de votre voyage avec $proche te retombe entre les mains. Vous aviez l'air heureux{$proche:|ses}, ce jour-là. Ça fait longtemps." : "Une photo de ton voyage avec $proche te retombe entre les mains. Tu souris, puis tu restes un long moment immobile."),
  c: (p, x) => (alive(x) ? [
    C("Organiser de nouveaux voyages ensemble", "🧳", [
      O(0.8, "Vous retrouvez le même plaisir qu'avant, avec le recul en plus. Un grand moment.", { rel: { proche: 12 }, bonheur: 7, sante: 1 }),
      O(0.2, "Rien ne se passe comme dans le souvenir. Vous vous reprochez de vouloir rejouer le passé.", { rel: { proche: -3 }, bonheur: -1 }),
    ], { cost: (p2) => price(p2, 3) }),
    D("Lui envoyer la photo", "📲", "La réponse arrive en quelques secondes. Elle est pleine d'émojis, et ça te suffit.", { rel: { proche: 5 }, bonheur: 2 }),
  ] : [
    D("L'encadrer", "🖼️", "Elle trouve une place dans le salon.", { bonheur: 2, bonte: 1 }),
    D("La ranger avec les autres", "📦", "Il y a des jours pour se souvenir, et des jours pour avancer.", { prudent: 1 }),
  ]),
});

// ---------- après une conversation sur l'avenir du couple ----------
ev("proche_avenir_suite", {
  chainOnly: true, once: false, tags: ["amour"], ic: "🏡",
  t: (p, x) => {
    const n = PR(x), a = n && mem(n).avenir;
    if (!n || !n.alive || !p.partner || p.partner.npc !== n.id) return "Tu repenses à vos conversations sur l'avenir avec $proche. Certaines se sont réalisées, d'autres pas.";
    if (a === "projet") return "Le projet dont vous parliez avec $proche est devenu concret. Il manque seulement une décision, et peut-être un peu de courage.";
    return "Le désaccord dont vous parliez avec $proche n'a jamais disparu. Il revient un soir, au dîner, sans prévenir.";
  },
  c: (p, x) => {
    const n = PR(x), a = n && mem(n).avenir;
    if (!n || !n.alive || !p.partner || p.partner.npc !== n.id) return [D("Passer à autre chose", "🚶", "Ce n'est plus tout à fait d'actualité.", { bonheur: 0 })];
    if (a === "projet") return [
      C("Foncer ensemble", "🚀", [
        O(0.8, "Vous y êtes. L'aventure demande beaucoup d'énergie, et elle vous rapproche encore.", { rel: { proche: 12 }, bonheur: 9, run: () => { mem(n).avenir = null; } }),
        O(0.2, "L'élan se heurte à la réalité, aux factures et aux imprévus. Vous tenez bon, mais l'ambiance est tendue.", { rel: { proche: -2 }, bonheur: 1, run: () => { mem(n).avenir = null; } }),
      ], { cost: (pp) => price(pp, 4) }),
      D("Repousser encore", "⏳", "Vous vous dites que ce n'est pas le moment. $proche opine, un peu trop vite.", { rel: { proche: -6 }, prudent: 1, run: () => { mem(n).avenir = null; } }),
    ];
    return [
      D("Chercher un compromis", "🤝", "Chacun cède sur quelque chose. Ça n'enchante personne, mais ça tient.", { rel: { proche: 8 }, bonheur: 2, run: () => { mem(n).avenir = null; } }),
      D("Camper sur tes positions", "🧱", "Tu ne bouges pas, et $proche non plus. Le silence dure plusieurs jours.", { rel: { proche: -14 }, bonheur: -3, run: () => { mem(n).avenir = null; } }),
      D("Partir pour de bon", "🚪", "Vous aviez tout essayé. Tu fais ta valise, calmement.", { drop: "proche", bonheur: -5, courage: 2, later: { id: "proche_retour", in: [3, 9], keep: true, because: "de quitter $proche après un désaccord de fond" }, run: () => { mem(n).avenir = null; } }),
    ];
  },
});

// ---------- les années de mariage ----------
ev("proche_mariage_suite", {
  chainOnly: true, once: false, tags: ["amour"], ic: "💍",
  t: (p, x) => (alive(x) && p.partner && p.partner.npc === PR(x).id ? "Votre anniversaire de mariage approche. Avec $proche, vous avez traversé beaucoup de choses, et vous en êtes arrivés à la question du comment fêter ça." : "Un anniversaire de mariage passe, sans personne à tes côtés. Tu te souviens du jour où tu as dit oui."),
  c: (p, x) => (alive(x) && p.partner && p.partner.npc === PR(x).id ? [
    D("Renouveler vos vœux", "💒", "Une petite cérémonie, quelques amis, beaucoup d'émotion. Vous vous redites oui.", { rel: { proche: 14 }, bonheur: 9, repute: 1 }, { cost: (pp) => price(pp, 3) }),
    D("Offrir un voyage surprise", "✈️", "Valises faites en cachette, destination secrète. $proche pleure de rire dans l'avion.", { rel: { proche: 12 }, bonheur: 8, sante: 1 }, { cost: (pp) => price(pp, 4) }),
    D("Un dîner, simplement", "🕯️", "Vous n'avez pas besoin de grand chose. Vous êtes bien.", { rel: { proche: 5 }, bonheur: 3 }, { cost: (pp) => price(pp, 0.5) }),
  ] : [
    D("Lever ton verre en silence", "🥂", "À ce qui a été, et à ce qui reste.", { bonheur: 1, bonte: 1 }),
    D("Appeler un ami", "📞", "Tu n'as pas envie d'être seul{|e} ce soir. Il suffit d'un appel.", { bonheur: 3, sociable: 1 }),
  ]),
});

// ---------- la carrière d'un conjoint ----------
ev("proche_carriere_suite", {
  chainOnly: true, once: false, tags: ["amour"], ic: "📈",
  t: (p, x) => {
    const n = PR(x), pm = n && mem(n).promo;
    if (!n || !n.alive || !pm) return "Tu repenses à ce que ton couple a traversé côté carrière. Rien n'est jamais simple.";
    if (pm.rancune) return "$proche te ressort la fameuse opportunité refusée. « Je ne te l'ai jamais vraiment pardonné. » Le ton est calme, ce qui est pire.";
    if (pm.ok) return "La réussite professionnelle de $proche change la vie du foyer. De nouveaux horizons, de nouveaux revenus, et un emploi du temps qui ne ressemble plus au vôtre.";
    return "L'opportunité que $proche avait saisie n'a pas tenu ses promesses. {$proche:Il|Elle} s'en veut, et te regarde d'un air gêné.";
  },
  c: (p, x) => {
    const n = PR(x), pm = n && mem(n).promo;
    if (!n || !n.alive || !pm) return [D("Passer à autre chose", "🚶", "Chacun sa route.", { bonheur: 0 })];
    if (pm.rancune) return [
      D("T'excuser vraiment", "🙏", "Tu reconnais ton erreur, sans te chercher d'excuses. Ça fait du bien aux deux.", { rel: { proche: 12 }, honnete: 3, run: () => { mem(n).promo = null; } }),
      D("Te défendre", "🛡️", "Tu fais valoir tes raisons. Elles étaient valables, mais ça ne change rien à ce que {$proche:il|elle} ressent.", { rel: { proche: -10 }, run: () => { mem(n).promo = null; } }),
    ];
    if (pm.ok) return [
      D("Savourer cette réussite", "🥂", "Vous profitez de ce que vous avez construit. Les vacances sont plus belles.", { rel: { proche: 8 }, bonheur: 5, run: (pp) => { pp.cash += price(pp, 4); mem(n).promo = null; } }),
      D("Réclamer ta part de temps", "⏰", "Tu poses des limites, calmement. Il faut parfois se rappeler pourquoi on s'est mis ensemble.", { rel: { proche: 5 }, prudent: 1, bonheur: 1, run: () => { mem(n).promo = null; } }),
    ];
    return [
      D("Le soutenir sans reproche", "🫶", "Tu ne dis rien de mal. Cette année-là, tu étais son roc.", { rel: { proche: 14 }, bonte: 3, run: () => { mem(n).promo = null; } }),
      D("Lui rappeler que tu l'avais prévenu", "🙄", "Tu n'aurais pas dû. La soirée est longue.", { rel: { proche: -9 }, run: () => { mem(n).promo = null; } }),
    ];
  },
});
}

// ---------- 84_plans ----------
{
// ============================================================
// RICHISSIME DESTINY — Les plans d'investissement lancés par un joueur
// Un joueur lance un plan, les autres le reçoivent sans savoir d'où il vient. Quand le plan marche, celui qui l'a lancé s'enrichit.
// Quand il échoue, il rembourse une partie de ce que les autres ont perdu. Tous les textes évitent les deux-points.
// ============================================================
const { ev, O, C: Ch, D } = require("../kit");
const CO = require("../core");
const STK = require("../stake");

const PLAN = (g, x) => (g.plans || {})[x.vals.plan];
const GOOD = (p, x, g) => { const pl = PLAN(g, x); return pl && pl.success ? 1 : 0; };
const BAD = (p, x, g) => { const pl = PLAN(g, x); return pl && pl.success ? 0 : 1; };

const OPENERS = [
  "Un ancien camarade de promo, aujourd'hui dans la finance, t'envoie un message sobre. Il a monté un petit tour de table pour une société qu'il suit depuis deux ans. Les chiffres sont joints, détaillés. Ticket d'entrée de $mise.",
  "Un conseiller en gestion de patrimoine te rappelle. Un dossier est resté ouvert et il pense à toi. Une opération a une fenêtre de quelques jours, avec un ticket de $mise.",
  "Une collègue te glisse à la machine à café qu'un fonds discret recherche quelques investisseurs de confiance. Elle y est déjà, elle te montre son relevé. Il faut $mise pour entrer.",
  "Tu reçois un dossier d'une page, bien écrit, sur une entreprise qui ouvre un nouveau marché. Deux anciens clients se portent garants. Ticket de $mise.",
  "Un voisin à l'air tranquille te propose un projet immobilier à plusieurs, des travaux, une revente dans l'année. Il demande $mise.",
  "Un ami d'ami, que tu as croisé à un mariage, te reparle d'un projet dont il t'avait touché un mot. Cette fois il a des chiffres, un notaire et un calendrier. Il faut $mise.",
  "Une opération rare t'est proposée avant tout le monde, sans publicité. Le texte est franc sur les risques, et sur ce qu'on peut gagner. Ticket de $mise.",
  "Un client satisfait te recommande un jeune fondateur qui lève de l'argent. Le produit existe, il tourne déjà un peu. Il cherche des petits tickets, comme $mise.",
];
ev("plan_invest", {
  chainOnly: true, once: false, tags: ["argent"], ic: "📈💬", roll: { mise: (p) => Math.max(200, Math.min(Math.floor(p.cash * 0.3), Math.round(p.cash * 0.2 / 100) * 100)) },
  t: (p, x) => OPENERS[(x.vals.v || 0) % OPENERS.length],
  c: (p, x) => {
    const full = x.vals.mise, half = Math.max(100, Math.round(full / 2 / 50) * 50);
    const mk = (amount) => [
      O(GOOD, "Le plan tient ses promesses. Ton argent travaille bien, tu récupères plus que ta mise.", { run: (pp, xx, g) => settle(pp, xx, g, amount, true), bonheur: 4 }),
      O(BAD, "Le plan tourne court, la société cale et l'argent s'évapore en frais. Tu perds une grande part de ta mise.", { run: (pp, xx, g) => settle(pp, xx, g, amount, false), bonheur: -4 }),
    ];
    return [
      Ch("Entrer avec la mise complète", "💶", mk(full), { cost: full, risk: 3 }),
      Ch("Entrer avec la moitié", "🪙", mk(half), { cost: half, risk: 2 }),
      D("Passer", "🙅", "Tu remercies poliment. Tu ne sauras jamais ce que ça aurait donné, mais tu dors tranquille.", { prudent: 1 }),
    ];
  },
});

function settle(p, x, g, amount, win) {
  const pl = PLAN(g, x); if (!pl) return;
  const L = g.players[pl.from];
  const SK = require("../socialkit");
  pl.invested += amount; pl.investors = (pl.investors || 0) + 1;
  if (win) {
    const back = Math.round(amount * pl.mult);
    p.cash += back;
    const gain = Math.max(0, back - amount); const com = Math.round(gain * 0.25);
    if (L && L.alive) { L.cash += com; L.yearLog.push("📈 Ton plan rapporte " + CO.fmt(back - amount) + " à " + p.name + ", et ta commission est de " + CO.fmt(com) + "."); SK.touch(g, L.seat, p.seat, { aff: 3 }); }
    p.yearLog.push("📈 Le plan reçu cette année rapporte " + CO.fmt(back - amount) + " net.");
  } else {
    const refund = Math.round(amount * 0.6);
    if (L && L.alive) {
      const paid = STK.settle(L, p, refund);
      L.yearLog.push("📉 Ton plan échoue. Tu rembourses " + CO.fmt(paid) + " à " + p.name + ", qui avait investi " + CO.fmt(amount) + ".");
      p.yearLog.push("📉 Le plan reçu cette année a échoué, " + L.name + " te rembourse " + CO.fmt(paid) + ".");
      p.stats.repute = CO.clamp(p.stats.repute, 0, 100);
      SK.touch(g, L.seat, p.seat, { riv: 6, aff: -5 });
      L.stats.repute = CO.clamp(L.stats.repute - 3, 0, 100);
    } else p.cash += 0;
  }
}
}
