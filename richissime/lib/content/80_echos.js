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

module.exports = {};
