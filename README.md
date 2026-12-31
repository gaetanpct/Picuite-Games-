# Picuite Games

Le site qui réunit tous les jeux, avec une page d'accueil pour choisir.

Jeux inclus pour l'instant, Gaeboub-up (jeu de plateau), Goliathicus (stratégie et bluff), Richissime Destiny (simulation de vie entre amis), Zoomalou (courses de voitures sur des circuits générés) Mauvaises Langues (jeu de soirée de classements déplacés, pour adultes) Pagaille Party (party game de mini-jeux), Bouskaille (bagarre de bumpers en arène, 3D) et Vertigogo (ascension verticale en 3D).

## Lancer en local

    npm install
    npm start

Puis ouvrir localhost, port 3000, dans le navigateur.

## Déployer sur Render

1. Pousser ce dossier sur un dépôt GitHub.
2. Sur Render, créer un Web Service relié au dépôt.
3. Build Command, npm install.
4. Start Command, npm start.
5. Render fournit la variable PORT tout seul.

Une seule adresse sert tout le site. Les jeux sont sur /gaeboub-up, /goliathicus, /richissime, /zoomalou, /mauvaises-langues et /pagaille. La route /health répond quand le serveur est vivant.

## Organisation

- server.js, le serveur du site, il découvre et monte automatiquement chaque jeu.
- public/, la page d'accueil (index.html, style.css, app.js), les logos dans public/logos et le petit bouton de retour pg-back.js.
- gaeboub-up/, goliathicus/, richissime/, zoomalou/, mauvaises-langues/, pagaille/, bouskaille/ et vertigogo/, un dossier par jeu directement à la racine, sans dossier games. Chaque dossier contient son server.js, son dossier public, ses éventuels dossiers lib, et un fichier game.json qui sert à la présentation sur l'accueil. Tout dossier de la racine qui contient un server.js et un game.json est reconnu comme un jeu (sauf public et node_modules).

Pour envoyer le projet sur GitHub, il suffit de déposer chaque dossier séparément (gaeboub-up, goliathicus, richissime, public), puis les fichiers de la racine. Chaque envoi reste sous la limite de 100 fichiers.

## Une seule base de code

Ce dépôt est la seule source de vérité. Une modification faite dans gaeboub-up, goliathicus ou richissime s'applique directement au site Picuite Games, il n'y a pas de deuxième script à tenir à jour. Les anciens dépôts séparés de chaque jeu ne servent plus.

## Ajouter un nouveau jeu plus tard

1. Créer un dossier à la racine au nom du jeu, par exemple mon-jeu.
2. Y mettre un server.js qui exporte une fonction mount(server, prefix) renvoyant un routeur Express. Le serveur Socket.io du jeu doit utiliser le chemin prefix + "/socket.io", et le client doit se connecter avec ce même chemin.
3. Ajouter un game.json (nom, accroche, présentation, étapes, couleurs, ordre) en copiant celui d'un autre jeu.
4. Déposer son logo en SVG dans public/logos/ sous le nom de son dossier, par exemple mon-jeu.svg.
5. Ajouter dans la page index.html du jeu le script /pg-back.js pour avoir le bouton de retour vers l'accueil.

La carte du jeu apparaît toute seule sur l'accueil, à la place réservée.

## Richissime Destiny, mise à jour

Troisième mise à jour de Richissime Destiny, pour des parties moins moyennes.

- Des destins extrêmes. Chacun place son argent de son côté. Seuls de rares krachs touchent tout le monde d'un coup, dont un grand krach très rare qui frappe aussi l'immobilier et les entreprises. Le livret ne rapporte parfois rien, les cryptos font perdre le plus souvent mais peuvent être multipliées par plus de dix, et il existe des jackpots de start-ups et d'entreprises. Deux voies mènent à des fortunes indécentes, de plusieurs centaines de millions à des milliards. La voie légale est une chaîne d'étapes (scale-up, groupe national, bourse, marché mondial, première entreprise du monde). La voie illégale passe par la mafia, le poste de parrain puis un cartel. Chaque étape ouvre la suivante, et à tout moment un empire peut s'effondrer d'un coup ou un réseau tomber avec des peines de prison très lourdes. Des choix comme le pari fou et l'emprunt démesuré donnent aussi des fins en dettes énormes.
- Des réactions. Quand on a été volé, calomnié, trompé ou arnaqué, on peut porter plainte l'année suivante, et démentir une rumeur. Après une partie perdue, on peut demander une revanche, double ou rien. Ces réactions ne sont pas proposées à chaque fois.
- Du blackjack pour de vrai. Quand un défi de blackjack est accepté, une table s'ouvre avec de vraies cartes tirées dans un paquet. Chacun tire ou reste, et le plus proche de 21 gagne. La main de l'adversaire n'est jamais envoyée avant la fin. Les robots et les absents jouent à ta place avec une stratégie simple. Il n'y a plus de poker et plus de réglage à ce sujet. On mise toujours de l'argent, la somme est choisie par celui qui lance le défi, et un robot ne peut pas refuser.
- Des scènes collectives irrégulières. Le tirage est aléatoire, avec parfois deux années de suite puis plusieurs années sans rien, mais jamais plus de sept années sans scène. Cinq années sans scène arrivent rarement au réglage normal. Le réglage propose Fréquentes, Normales, Peu fréquentes et Rares. Les enjeux suivent la fortune des joueurs présents, avec parfois un coup exceptionnel.
- Des habitudes qui comptent. Répéter la salle de sport, une formation, la lecture, une langue ou le théâtre installe des qualités, avec des paliers à trois, six et dix ans et des déclics aléatoires. La salle de sport fait grimper le charme, une formation fait grimper l'intelligence, et les stats influencent les salaires proposés.

Quatrième mise à jour, pensée pour plus de cohérence et de rapidité.

- Moins de réglages. La partie commence toujours à 8 ans, et le réglage de l'âge de départ a disparu. Par défaut, il n'y a pas de limite de temps pour noter une vie, on peut se noter soi-même, les thèmes adultes et les coups bas sont autorisés, et l'héritage entre joueurs est désactivé.
- Une nouvelle bande de prénoms. Les personnages secondaires portent plus souvent les prénoms de la bande (environ quatre sur cinq au réglage par défaut), avec la nouvelle liste.
- Des centres d'intérêt qui se construisent. Chaque année passée sur un domaine (sport, arts, musique, vidéo, études, affaires, vie sociale, nature, cuisine...) renforce l'intérêt pour ce domaine. Une passion est presque toujours proposée sous une forme ou une autre, et elle ouvre les métiers qui vont avec. Les métiers de passion (sport de haut niveau, ski, chant, cinéma, création de contenu...) ne sont plus proposés à quelqu'un qui ne s'y est jamais intéressé.
- Des parcours en boule de neige. Un parcours sportif (section sport-études, centre de formation, contrat professionnel, vedette), un parcours cinéma (courts métrages dans le garage, festival, producteur, rôle principal, star mondiale) et un parcours musique (groupe de garage, premiers concerts, label, tube, stades du monde entier). Chaque marche réussie ouvre la suivante, chaque marche peut échouer (blessure grave, fiasco, scandale) et faire retomber, et le nombre d'essais par marche est limité.

Cinquième mise à jour, centrée sur les relations et sur la liberté de choix.

- Un bouton Quitter mon emploi est toujours visible dans l'année quand on travaille, même en apprentissage. Partir fait perdre le salaire de l'année, et la recherche d'emploi est proposée tout de suite.
- Les choix risqués ne tournent pas pareil deux fois. Les chances dépendent de l'intelligence, de l'ambition et de la prudence, mais aussi de ce qu'on a déjà vécu avec ce choix. Après un échec on retient parfois la leçon, après une série de succès la chance finit par tourner. Les choix sans hasard réservent maintenant de bonnes et de moins bonnes années.
- Chaque autre joueur a un rôle bien lisible dans l'onglet Proches et dans la liste des joueurs. On y trouve meilleur ami, ami, camarade, allié, ex, conjoint, rival, ennemi juré, ainsi que les dettes entre joueurs, les sociétés communes et les derniers événements entre vous deux.
- Les rivalités ont de vraies conséquences. Quand la rivalité monte, des incidents arrivent même sans action, avec des clients perdus, des procès, des rapports qui nuisent à un poste, des biens saccagés et, tout en haut, des violences. Les coups bas ont changé d'échelle avec ruiner ses affaires, faire perdre son emploi, déterrer son passé, tendre un piège, saccager ses biens et, pour les parties très sombres, mettre un contrat sur une tête. La réussite dépend du rapport de force entre les deux joueurs. La vengeance, qu'elle réussisse ou non, coûte maintenant de l'argent à l'un ou à l'autre.
- Les liens positifs comptent aussi. On peut sceller une alliance, éponger les dettes d'un proche, ouvrir son carnet d'adresses, financer un projet ou partager un secret. Un allié prend ta défense, vient à ton secours quand les dettes s'accumulent, et sa trahison est brutale. Un secret partagé peut se retourner contre toi si vous vous fâchez.

Sixième mise à jour, centrée sur la vie entière, les statuts et la carrière.

- Beaucoup plus de causes de mort. La liste compte désormais plus de cent trente causes, des accidents de la route aux situations rarissimes. Elles tombent à des fréquences très différentes, et environ une vie sur dix s'arrête par un coup du sort entre 8 et 85 ans. Les improbables sont vraiment improbables.
- Un vote final qui regarde la vie. Les joueurs automatiques notent d'abord ce que la vie a raconté, avec ses moments les plus lourds, et seulement ensuite la fortune. Les moments clés de la fiche de vie reprennent les faits qui comptent vraiment, comme de longues années de prison, un mariage, un deuil, une ruine ou une ascension. Un registre suit ces faits pendant toute la partie.
- Plus de cagnotte commune vide. Les scènes collectives sont passées à plus de cent cinquante événements, répartis sur seize mécaniques différentes, comme les expéditions, les paris, les tribunaux, les fêtes, les épreuves, les négociations et les crises. Chaque joueur y a un vrai choix et les résultats changent d'une scène à l'autre.
- Des statuts qui comptent. Un rival juré, un ennemi, un conjoint ou un détenu reçoit des actions bien à lui, dont des vendettas, des contrats sur une tête, des demandes en mariage, des voyages de noces, des scènes de jalousie, des colis et des avocats pour un détenu, et des évasions. Les autres joueurs réagissent aussi à ton statut. Après des années de prison, le conjoint peut partir, les amis s'éloignent, les ennemis en profitent, et une scène marque la libération.
- Les clics ne sont plus perdus. Quand le chrono s'arrête avant de valider l'année, le choix de vie, l'option professionnelle et l'action envers un autre joueur déjà cliqués sont retenus. Une année vide n'arrive plus qu'en l'absence de tout clic.
- Des études qui comptent vraiment. Après le lycée, l'apprentissage ou le bac, on choisit une spécialisation parmi soixante-treize filières, par exemple arts du spectacle en lycée professionnel ou en apprentissage pour devenir acteur, cuisine, mécanique, soins, informatique, sport études, droit des affaires ou chirurgie. Chaque année dans la filière fait progresser les qualités du domaine. À la sortie, les métiers du domaine sont proposés bien plus souvent, avec un meilleur salaire et un niveau de départ plus élevé, et la fiche professionnelle démarre avec de la compétence et un carnet d'adresses. L'apprentissage mène à un diplôme.
- Un onglet Professionnel. Tout ce qui fait avancer une carrière ou rapporte de l'argent quitte la liste des choix de vie et passe dans un onglet à part. On peut y faire un choix en plus de son choix de vie. Les options dépendent de l'activité du moment, avec des menus propres aux métiers sérieux, aux métiers manuels, à la scène, au sport, aux indépendants, aux chefs d'entreprise, au milieu, à la mafia, aux études, à l'apprentissage, à la recherche d'emploi, à la retraite et à la détention.
- Une fiche de carrière qui change l'avenir. Chaque joueur a quatre jauges. La compétence ouvre les promotions et les augmentations. Le réseau améliore les offres d'emploi. La réputation compte pour les promotions et pour le respect dans la mafia. La pression policière augmente le risque d'arrestation et de chute, et retombe quand on se fait discret, qu'on blanchit ou qu'on arrose les bonnes personnes. Chaque option indique ce qu'elle construit, son risque, son coût et si elle est illégale.
- Un nouveau réglage, le nombre d'options professionnelles par année, de trois à sept, avec son explication dans le salon.
- Le bouton Quitter mon emploi est maintenant dans l'onglet Professionnel.

Septième mise à jour de Richissime Destiny, centrée sur le rythme, la prison, la mafia et la cohérence des carrières.

- Un mode cinq ans par cinq ans. Dans le salon, le réglage Rythme de la partie propose Année par année ou Cinq ans par cinq ans. Dans ce second mode, tu choisis un cap pour l'année, puis quatre années passent toutes seules en suivant ce cap, et tu ne réponds qu'aux décisions clés qui changent vraiment une vie, comme un départ à l'étranger, créer une entreprise, un enfant ou une promotion, une crise de couple, un burn-out, un héritage, une proposition louche, un parent âgé, la retraite et les derniers vœux. Les petites scènes sans enjeu sont jouées automatiquement. Les décisions clés en attente (embauche, rencontre, choix d'études) sont gardées pour ta prochaine année de choix. Le bilan affiche Les années en bref, avec le patrimoine année par année et les faits marquants. Un réglage donne le nombre de décisions clés par étape, de deux à six. Quand il y a trop peu de décisions clés à ton âge, tu en reçois moins plutôt que des choix sans intérêt.
- Un bouton d'accélération qui s'arrête vraiment. L'accélération est un seul interrupteur, l'arrêt est immédiat, et un joueur humain ne passe plus en pilote automatique à cause de l'accélération, ce qui réglait les votes mal comptés.
- Les joueurs automatiques portent les noms des cinquante plus grandes stars du monde, de façon permanente. Ces noms sont inventés, dans le style des stars (acteurs, chanteurs, sportifs, créateurs). Je n'ai pas mis de vrais noms parce que ces personnages se retrouvent en prison, dans la mafia ou morts de façon absurde, ce qui ne se fait pas avec de vraies personnes. Pour les remplacer, il suffit de modifier le fichier lib/stars.js.
- Une prison et une mafia beaucoup plus profondes. Argent propre et argent sale (le sale se dépense d'abord pour les options illégales, se blanchit avec des frais, et peut être saisi), clans de prison, alliances, balance, évasion, gardiens corrompus, libération conditionnelle, organisation à la sortie et vie après la peine. Les choix pèsent sur la suite. Le couple peut partir, les amis s'éloignent, et une partie de l'argent est saisie.
- Des carrières cohérentes. Les stars vivent à Los Angeles, Las Vegas ou dans les grandes villes qui conviennent, les sportifs jouent dans de vrais clubs, et des raccourcis risqués et coûteux permettent de devenir star ou sportif d'élite plus vite, avec de vraies chances d'échouer.
- Le logo rond de Picuite Games, sans texte, est posé au milieu à gauche de l'écran dans tous les jeux.

## Goliathicus, mise à jour

- Le mode Conquête n'a plus d'œuf. Seules les reliques comptent, et on est éliminé quand plus aucune pièce ne peut bouger. Un réglage permet de remettre l'œuf si on le souhaite.
- Beaucoup plus de points possibles. L'objectif de reliques monte jusqu'à 100 points, avec des paliers à 40 et 60, pour de longues guerres de position.
- Cinq nouvelles pièces spéciales, avec le Fantôme déjà présent. Le Cavalier Fougueux avance d'une ou deux cases. L'Assassin est très fragile en défense mais élimine tout jusqu'au Dragon quand il attaque, sauf le Roi. Le Reflet renvoie le coup, et les deux pièces disparaissent. La Chauve-souris Géante vole sur trois cases par-dessus les lacs et les ruines. Le Golem de Pierre est presque aussi fort qu'un Sorcier, mais se repose après chaque déplacement.
- Un nouveau mode de composition, la Légion des merveilles. Tout le monde a le même noyau d'armée classique, et chacun choisit en secret ses pièces spéciales pour les places libres. Les places non remplies deviennent des Gardes.
- Les pièces spéciales sont aussi disponibles dans la composition sur mesure, avec le budget. Le réglage Pièces spéciales les autorise ou les interdit partout.

## Huitième mise à jour de Richissime Destiny

Cette version rend la vie plus cohérente, plus piquante et un peu moins facile.

- Les proches comptent enfin. Un nouveau panneau de l'agenda permet d'agir sur ton conjoint, un ex que tu veux reconquérir, tes amis, tes rivaux ou ta famille. Les idées apparaissent surtout quand le lien est très fort ou très faible. On peut organiser une soirée, un voyage, demander un service, proposer une affaire, présenter des excuses, tourner la page, lancer un défi ou jouer un mauvais tour. Les robots s'en servent aussi.
- La mafia a maintenant une vraie échelle à six grades, de recrue jusqu'à parrain. Chaque grade rapporte davantage. Un parrain gagne des millions par an, et les trois niveaux de cartel poussent les gains jusqu'à plusieurs dizaines de millions par an, pour un des plus gros réseaux du monde. La chute reste possible et coûte très cher.
- La justice est moins sévère. Les petites peines donnent souvent du sursis avec une amende, et les longues peines sont un peu réduites. Les évasions et les coups de filet gardent leur poids.
- L'argent est moins facile au début de la vie. Les dépenses de base et les petits gains ponctuels ont été revus. Les stars, les grands sportifs et les très grosses sommes ne sont pas touchés.
- Un réglage Caractère des joueurs automatiques permet de choisir des robots sages, piquants ou sans pitié. Les piquants prennent des risques de vie, entrent dans la mafia, vont en prison, nouent des alliances et déclenchent des rivalités.
- Le mode accéléré joue maintenant comme toi. Il retient tes habitudes, tes types de projets, ton goût du risque et tes placements, puis il choisit des vrais projets de vie, investit, retire de l'argent en cas de besoin et rembourse tes dettes.
- Le train de vie compte. Le luxe et la démesure donnent du bonheur, de la réputation, du charme et un réseau qui grandit, avec des rencontres utiles, mais aussi des dépenses qui dérapent et des scandales. La vie sobre fait économiser et rend prudent. Chaque option est expliquée en détail dans le panneau Mon argent.
- La réputation pèse davantage sur les promotions, les salaires proposés et les collaborations. Elle remonte plus vite quand elle est basse, et deux nouvelles idées permettent de la soigner, l'engagement dans une association et la remise en état de ton image.
- Les noms des vedettes viennent de ta liste, avec le bon genre. Les clubs de football et de rugby sont rangés par division, de la quatrième division jusqu'à l'élite.
- Les réglages ont été simplifiés. Les options qui étaient toujours réglées de la même façon ont disparu de l'écran.

## Neuvième mise à jour de Richissime Destiny

- Les morts imprévues sont un peu moins fréquentes.
- Si ton personnage meurt avant 55 ans, tu reprends en main la vie d'une IA tirée au hasard, dans l'état où elle se trouve, riche ou endettée. Ta partie d'origine reste celle qui compte pour le classement. Un bandeau le rappelle à gauche.
- Les actions simples, celles qu'on choisit rarement comme l'année tranquille, bosser dur, le théâtre ou un trek, rapportent davantage. Elles gagnent des bonus et, de temps en temps, un vrai coup de chance. Bosser dur peut maintenant rapporter une prime ou faire monter ta performance.
- Les actions envers les proches ne sont plus dans les idées de l'année. Dans l'onglet Proches à gauche, clique sur le prénom d'un proche pour ouvrir ses actions possibles.
- Le mode accéléré crée maintenant des liens avec les autres joueurs, dans le ton de ta personnalité, et continue à jouer dans tes habitudes.
- Cinq parcours très rares, avec une suite de choix à réussir un par un. La voie divine passe par la secte, les fidèles, le temple, le prophète, le miracle puis l'ascension. Un dieu ne vieillit plus et bénit ou éprouve chaque année l'un des autres joueurs. Il y a aussi la politique jusqu'à la présidence, la conquête spatiale jusqu'à Mars, la recherche jusqu'au prix Nobel et la famille royale jusqu'au trône.

## Dixième mise à jour de Richissime Destiny

- Un seul conjoint à la fois. Si tu es en couple avec un autre joueur, l'ancien conjoint personnage devient un ex. Il n'y a plus de doublon.
- Les actions envers les proches ne concernent plus les parents. Elles couvrent les frères et sœurs, le rival, le meilleur ami ou la meilleure amie, les amis, puis ceux qui arrivent en cours de route comme les ex, les béguins, les enfants et les stars.
- Chaque type de proche a ses propres actions. On peut proposer à un ami ou à un béguin de se mettre en couple si on est seul. On peut tenter de contacter une star, ce qui peut marcher, et si elle recale on perd le contact. Si le contact existe, on peut lui proposer une collaboration.
- Quand les dépenses de l'année dépassent l'argent disponible, les placements vendus pour couvrir le manque sont maintenant annoncés dans le bilan, avec le montant et le type de placement. Les impôts et charges d'une grande fortune sont eux aussi affichés.

## Onzième mise à jour de Richissime Destiny

- Un parcours professionnel réussi se voit enfin sur le personnage. Plus le poste est haut, plus les compétences, le réseau et la réputation ont un niveau minimum élevé. Chaque promotion les fait monter d'un coup. Pour les métiers de la célébrité comme le cinéma, la musique ou le sport pro, la réputation et le charme suivent encore plus vite. Une légende du cinéma n'a donc plus une réputation à 40.

## Douzième mise à jour

- Correction d'un blocage de Richissime Destiny. Après une coupure de connexion très brève, la page ne se rattachait pas à la partie. Les clics ne partaient plus, l'écran ne bougeait plus et le serveur finissait par te croire absent. La page se rattache maintenant à chaque reconnexion, et elle redemande l'état de la partie toutes les douze secondes.
- Un ancien lien de connexion qui se ferme en retard ne peut plus écraser la nouvelle connexion du joueur. Cela vaut pour Richissime Destiny et pour Goliathicus.

## Treizième mise à jour (Goliathicus)

- Nouvelle taille de plateau, la Grande. Chaque camp compte 40 pièces au lieu de 24. Le duel se joue sur 15 lignes et 10 colonnes, et la croix à 3 ou 4 joueurs sur 18 par 18. Les lacs sont adaptés, il reste toujours des passages. Le réglage se trouve dans la taille du plateau, avec une durée indiquée d'environ une heure.
- Sur la Grande, toutes les armées toutes prêtes, la Légion des merveilles et les préréglages existent aussi, avec les mêmes proportions que la taille normale. Le budget de l'armée sur mesure grandit avec le nombre de pièces, pour que le réglage reste cohérent.
- Les IA ont maintenant une mémoire de leurs trajets. Une pièce évite de revenir sur les cases qu'elle vient de quitter, ce qui supprime la plupart des allers-retours.
- Les IA suivent un plan. Une pièce et une cible sont choisies, puis gardées tant que c'est intéressant, au lieu de changer de pièce à chaque tour. Le plan est abandonné si la cible disparaît ou si le coup devient trop risqué.
- Les IA ripostent. Quand une pièce ennemie dangereuse est connue, par exemple un Roi qui ravage le camp ou un gros bras près de l'œuf, la pièce la moins précieuse qui la bat à coup sûr part à sa rencontre. Un Rat avance vers un Roi connu en contournant les lacs, même au prix d'un risque. Les autres pièces ne le gênent plus.
- Les IA voient mieux le danger. Elles regardent aussi les lignes de tir des éclaireurs, comparent la case d'arrivée à la case de départ, mettent à l'abri une pièce menacée et pensent à ne pas se faire reprendre juste après une capture.
- Sur des parties entre anciennes et nouvelles IA, le niveau Dragon gagne environ deux parties sur trois, le niveau Chevalier un peu plus d'une sur deux, et le Roi Stratège reste à égalité, ce qui est attendu car il était déjà le plus fort.

## Quatorzième mise à jour, deux nouveaux jeux

Deux jeux arrivent sur l'accueil, Golfouille et Zoomalou. Ils partagent un petit socle commun dans le dossier common (salon, réglages expliqués, bots, chat, 3D avec three.js), ce qui garde le même esprit que les autres jeux. Chaque réglage est modifiable dans le salon et expliqué juste dessous.

### Golfouille

- Golf en 3D avec des terrains générés à l'infini. Un bouton Générer un autre terrain dans le salon montre un aperçu, et Jouer ce parcours fixe la graine pour que tout le monde joue exactement le même trou.
- Huit biomes (prairie, désert, neige, jungle, volcan, plage, bonbons, cosmos), chacun avec son décor et ses obstacles.
- Course au trou. Le premier arrivé marque le plus de points, et l'on joue en tour par tour ou tous en même temps selon le réglage.
- Cinq clubs (driver, fer, cale, ricochet, putter) qui ont chacun leur caractère, une jauge de puissance à maintenir, une aide de visée réglable (aucune, points ou trajectoire).
- De petits pouvoirs ramassés sur le terrain pour gêner les autres, avec un choix de cible. Leur fréquence et leur apparition se règlent.
- Bots à quatre niveaux, reconnexion, mode solo.
- Le serveur calcule chaque coup avec la même physique que le client, donc personne ne peut tricher sur la distance.

### Zoomalou

- Courses de voitures sur des circuits générés à l'infini, avec des graphismes volontairement simples.
- Sept biomes (côte, désert, neige, forêt, volcan, bonbons, néon), des sols différents (bitume, terre, glace, sol collant), des tapis turbo, des bosses à sauter et des points de contrôle.
- Plusieurs voitures, chacune avec ses forces. Le premier joueur, l'hôte, choisit la voiture de tout le monde au garage avant chaque course, pour que la course reste équitable.
- Mode essence. Chaque pilote pose d'abord un temps. Ensuite le dernier du classement joue avec toute son essence pour battre l'avant-dernier. Tant qu'il reste dernier c'est encore à lui, et sans essence il est éliminé. Dès qu'il passe devant, le nouveau dernier joue à son tour. La manche s'arrête quand il ne reste que le meilleur temps, qui gagne, ou quand un pilote abandonne si le réglage le demande.
- Réservoir. Il se règle de deux façons, en multiple du meilleur temps posé ou en secondes fixes. Chaque pilote a son propre réservoir pour toute la manche et il ne se remplit pas. Un essai abandonné coûte l'essence déjà brûlée.
- Deux modes chrono. Dans le chrono fantôme tout le monde part en même temps depuis la même ligne, les voitures des autres sont transparentes, et le meilleur temps de chacun compte. Dans le chrono contact les voitures sont solides et se gênent.
- Fantôme du record avec écart en direct, retour au dernier point de contrôle, caméras multiples, commandes clavier, tactiles et manette.
- Les temps sont rejoués par le serveur à partir des touches envoyées, sauf si l'on choisit de faire confiance aux joueurs dans les réglages.

## Quinzième mise à jour, version finale de Golfouille et de Zoomalou

### Golfouille

- Nouvelle visée. Un simple toucher sur le terrain, ou sur la carte en haut à gauche, vise ce point. Le jeu choisit le club et règle la force pour que la balle s'y arrête, et tu peux ensuite tout changer à la main.
- Prévision complète du coup. Le trait blanc montre le vol, le jaune le roulé, un cercle montre où la balle retombe et un autre l'erreur possible du coup. Des pastilles signalent les obstacles touchés, l'eau, la lave et les moulins ou barrières en mouvement. Le texte au-dessus des clubs donne la distance de vol, la distance d'arrêt, ce qui restera jusqu'au trou et la nature du sol sous la balle. Le réglage Aide à la visée permet de garder la trajectoire complète, la direction seule ou rien du tout.
- Vue du dessus (bouton carte ou touche V) pour voir toute la trajectoire et toucher la cible. Bouton caddie (touche C) pour que le jeu vise vers le trou et choisisse le club conseillé.
- Clubs expliqués. Chaque bouton de club affiche sa portée réelle en mètres depuis l'endroit où se trouve la balle, un club conseillé est signalé, et changer de club garde le même point visé. La jauge de force affiche le pourcentage et la distance, avec des boutons plus et moins.
- Repère du trou toujours visible, avec la distance, même hors de l'écran. Petit tutoriel au premier coup, qu'on peut revoir dans le menu.
- Nouveau barème de points, identique partout et expliqué à l'écran. Le premier dans le trou gagne 10 points, puis 7, 5, 3, 2 et 1. Un trou en un ajoute 5 points. Dans le décompte Arrivée et coups, chaque coup sous le par ajoute 2 points. Dans le décompte aux coups il n'y a pas de points et le moins de coups gagne. Le détail de chaque trou s'affiche à la fin du trou, avec la place, les coups, le bonus et le total.
- Correction. L'ordre d'arrivée se calcule maintenant à l'instant exact où la balle tombe dans le trou, et non plus à la prochaine seconde du serveur.
- Messages clairs après chaque coup (birdie, par, plouf, hors limites), compte à rebours visible quand le trou va se terminer, et trophées de fin de partie (plus long coup, roi du chaos, cible favorite, plongeur de l'année, collectionneur d'orbes, trou en un).

### Zoomalou

- Commandes aux quatre flèches. Haut pour accélérer, bas pour freiner puis reculer, gauche et droite pour tourner. Entrée recommence l'essai depuis le départ et Maj ramène au dernier point de contrôle. Les touches sont rappelées dans le garage et en course.
- Voiture choisie par l'hôte pour tout le monde, sans réglage. Elle se choisit au garage avant chaque course.
- Correction du bug d'essence avec les pilotes automatiques. Ils jouaient tous leurs essais d'un coup en cachette, ce qui vidait la jauge dès le début de leur tour. Ils roulent maintenant en direct, essai après essai, avec une jauge qui baisse vraiment. Ils abandonnent un essai quand ils sont en retard sur le record, ou insistent jusqu'à l'arrivée selon leur niveau.
- Nouveau réglage Vitesse des tours des pilotes automatiques (normale, deux fois ou quatre fois plus vite) pour ne pas attendre quand ils ont un grand réservoir.
- Le tableau de fin de course indique le nombre d'essais de chaque pilote.

## Seizième mise à jour, Zoomalou, les pilotes automatiques et les circuits géants

- Roues. Chaque roue tournait autour du centre de la voiture au lieu de tourner sur elle-même, ce qui les faisait partir dans tous les sens dès que la course se lançait. Elles tournent maintenant sur place, avec un petit moyeu blanc, et les roues avant se braquent quand on tourne.
- Essence. Quand la jauge est vide, l'essai en cours va toujours jusqu'au bout et peut encore battre le record. Seul le prochain essai est refusé. Si le record ne peut plus être battu, l'essai s'arrête de lui-même. Les pilotes automatiques suivent la même règle.
- Pilotes automatiques refaits. Un pilote étudie le circuit sans le connaître d'avance. Il calcule la trajectoire qui coupe les virages au plus court, déduit la vitesse possible en chaque point d'après sa voiture et le sol, puis se règle en se faisant rouler des centaines d'essais sur le vrai moteur. Il peut aussi s'inspirer de la trajectoire d'un meilleur temps existant, humain ou non, et teste si ça va plus vite. À chaque essai raté en mode essence il prend un peu plus de risques. Sur 200 circuits de test le niveau Prodige est environ 17 pour cent plus rapide qu'avant, et les trois autres niveaux ont gagné autant ou plus, tout en gardant des écarts nets entre eux. Les pilotes étudient le circuit pendant le garage.
- Deux modes chrono. Le chrono fantôme garde des voitures transparentes qui ne se touchent pas. Le chrono contact rend les voitures solides, on se pousse et on se bloque. Dans les deux, le départ est commun et se fait côte à côte sur une ligne très large, avec le même compte à rebours pour tous.
- Chocs vérifiés. En chrono contact chaque navigateur note les chocs reçus, et le serveur les rejoue avec les commandes pour confirmer le temps. Les pilotes automatiques roulent sur leur trajectoire et ne se laissent pas pousser.
- Les pilotes automatiques roulent en continu en chrono, essai après essai, et leurs voitures sont visibles sur la grille dès le départ.
- Circuits plus longs. Deux nouvelles longueurs, Très long et Géant, qui montent jusqu'à environ 4 kilomètres. Le générateur sait maintenant reculer quand un circuit se coince, ce qui évite les circuits trop courts.
- Décor retravaillé. Ciel avec soleil et nuages, montagnes à l'horizon, lignes peintes de départ et d'arrivée, feux avant et arrière, bandes de course, particules d'ambiance selon le biome (neige, braises, lucioles, poussière, confettis) et effet de vitesse sur les bords de l'écran.

## Dix-septième mise à jour, Golfouille, gros rework des clubs et de la visée

- Clubs triés du plus puissant au moins puissant. La colonne va de la Fusée au Putter, chaque bouton affiche sa portée réelle depuis la balle et une petite barre de puissance. Les touches 1 à 7 suivent le même ordre.
- Chaque club a une fiche claire. Elle donne son rôle, trois notes en pastilles (puissance, hauteur, précision) et une phrase sur son vol. Le driver est dit tendu et bas, donc il cogne facilement un arbre. La cale et le lob sont dits hauts et passent au dessus des obstacles.
- Hauteur du tir réglable. Chaque club se joue de très bas à très haut, avec les flèches à côté des clubs, les touches R et F, ou Alt avec la molette. Un tir bas file droit et roule mais cogne les obstacles, un tir haut les passe. La force est recalculée pour garder le même point visé. Le serveur contrôle la hauteur reçue. Le ricochet et le putter ont une hauteur fixe.
- Nouveau réglage Hauteur du tir réglable. Décoché, chaque club garde son angle habituel pour tout le monde.
- Interface dégagée. Les clubs ne sont plus au milieu de l'écran mais dans une colonne sur le côté, la fiche du club est en haut à gauche, la carte passe à droite sur grand écran, et le centre reste libre pour voir où l'on tire. Sur téléphone la colonne devient compacte avec icônes et portées.
- Aide à la visée repensée. Le nouveau mode par défaut, Zone d'arrivée, montre l'arc de la balle jusqu'à son atterrissage et un grand cercle où elle devrait finir, avec une distance arrondie. Il ne montre ni rebonds ni obstacles touchés, et prévient seulement quand quelque chose se trouve sur la route ou qu'un danger est proche. L'ancien mode complet devient Trajectoire exacte, pour apprendre. Direction seule et Aucune restent disponibles. Le réglage s'applique à tous les joueurs.
- Les bots Gaillard, Champion et Prodige essaient eux aussi des tirs plus hauts ou plus bas selon les obstacles.
- Aide, tutoriel et menu réécrits pour expliquer les clubs, la hauteur et la nouvelle aide.
- Limites connues. Le bot Mou du genou ne règle pas la hauteur. Les tirs de la zone d'arrivée dépendent des moulins et barrières qui bougent, donc l'aide reste approximative par construction.

## Dix-huitième mise à jour, nouveau jeu, Mauvaises Langues

- Un jeu de soirée pour adultes, de 3 à 8 joueurs, sans bots puisqu'ils ne joueraient pas. À chaque manche, un joueur reçoit une question secrète du genre qui est le plus susceptible de finir riche, et classe tout le monde, lui compris. Les autres voient le classement et votent pour la vraie question parmi quatre.
- Une base de 745 questions écrites pour le jeu, sur 13 thèmes, sexualité, bêtises et honte, hygiène de vie, amour et drague, soirées et alcool, mensonges et secrets, physique et ego, argent, téléphone et réseaux, boulot et études, personnalité, futur et chaos. Chaque question a un niveau de piment, taquin, épicé ou déplacé. Les questions vivent dans mauvaises-langues/questions, un fichier par thème, pour en ajouter facilement plus tard.
- Réglages expliqués dans le salon. Niveau de piment (doux, équilibré, épicé, infernal), thèmes autorisés, changements de question par manche, type de questions leurres (mélangées, même thème, au hasard), temps pour classer, voter et lire le dévoilement, points pour une bonne réponse, points du classeur, affichage des votes nominatifs et réactions en emojis.
- Dévoilement. On voit le classement, la vraie question, qui a voté pour quoi, les points gagnés et quelques phrases piquantes sur le premier et le dernier. Les joueurs peuvent envoyer des emojis qui montent à l'écran.
- Fin de partie avec podium, tableau, titres (le chouchou, le bouc émissaire, le meilleur détective, l'énigme, le livre ouvert), champion et dernier de chaque thème, et résumé de toutes les manches.
- Si un joueur ne classe pas à temps ou quitte la partie, la manche est annulée sans points. Le jeu s'arrête s'il reste moins de trois joueurs.
- Le socle commun accepte maintenant les jeux sans bots, avec le réglage noBots.
- Limites connues. La base ne bouge pas toute seule, il faudra demander de nouvelles questions pour la compléter. Le jeu n'a pas été testé avec de vrais joueurs sur plusieurs téléphones, seulement avec des navigateurs de test.

## Dix-neuvième mise à jour, Zoomalou, nouvelle règle d'essence et circuits beaucoup plus variés

### Règle de l'essence corrigée

- Chaque pilote pose d'abord un temps, avec autant d'essais que le réglage le permet et sans limite d'essence. Ensuite le pilote au plus mauvais temps reçoit toute son essence pour battre au moins l'avant-dernier. Tant qu'il reste dernier c'est encore à lui. S'il n'a plus d'essence il est éliminé. Quand quelqu'un le dépasse, c'est le nouveau dernier qui joue.
- Exemple avec trois pilotes à 35, 34 et 38 secondes. Le troisième joue d'abord et fait 33 secondes. Le premier devient dernier et rejoue jusqu'à battre le deuxième, puis le deuxième rejoue à son tour.
- La manche se termine quand il ne reste que le meilleur temps, qui gagne 3 points, ou quand un pilote abandonne et que le réglage La manche s'arrête a été choisi. Le dernier éliminé gagne 1 point.
- Nouveau bouton Abandonner pendant son tour, avec une confirmation. Nouveau réglage Quand un pilote abandonne, avec les choix Il est éliminé ou La manche s'arrête.
- Le classement à droite montre pour chacun son meilleur temps et son essence restante, les éliminés sont barrés.
- Le réservoir de chacun vaut un multiple du meilleur temps posé, ou une durée fixe, au choix. Il ne se remplit pas entre deux tours de jeu.

### Nouveaux éléments de circuit

- Trous à sauter. Un trou dans la route à franchir en l'air. Le tremplin est calculé pour que le saut soit toujours possible, même avec la voiture la plus lente, avec un point de contrôle juste avant l'élan et une longue réception derrière. Un portique jaune et noir prévient avant le trou et un tapis vert marque la réception.
- Côtes et descentes raides, avec des pentes allant jusqu'à 50 pour cent.
- Obstacles posés sur la route (plots, tonneaux, caisses, piliers) en série, avec un passage toujours laissé libre.
- Route large ou étroite. La largeur change beaucoup, avec des goulots et de grandes arènes.
- Ponts sans rebord, surélevés, où une sortie de route fait tomber la voiture au dernier point de contrôle.
- Zones sans gravité. Looping, vrille, mur à grimper et plafond. La voiture reste collée à la route même la tête en bas, et la caméra tourne avec elle. La route n'est jamais à l'envers ailleurs que dans ces zones, que des anneaux violets marquent à l'entrée et le long du parcours.
- Chaque élément se coche ou se décoche dans les réglages du circuit, dans Animations du circuit. L'aperçu du salon liste ce que contient le circuit.
- Les automates savent franchir tous ces éléments. Sur 1500 courses de test, une seule n'a pas fini dans le temps de calcul prévu, sur un circuit géant avec la voiture la plus lente. Ce temps de calcul est maintenant allongé pour les grands circuits.

### Limites connues

- Les zones sans gravité sont testées par des automates et par des captures d'écran du rendu, pas par de vrais joueurs. Les sensations de conduite dans un looping ou une vrille restent à juger à la manette ou au clavier.
- Les pilotes automatiques ne tentent pas d'abandonner volontairement, ils jouent jusqu'à la panne d'essence.
- Les temps de calcul des automates sur les circuits géants peuvent se sentir au début d'un tour.


## Richissime Destiny, douzième mise à jour, des métiers pour tous

Les vies de Richissime partaient trop souvent vers la scène ou le stade. Sur 150 vies simulées, 63 pour cent commençaient par un métier de scène ou de sport. Cette mise à jour rend les parcours plus variés et les choix plus cohérents.

### Trente-cinq nouveaux métiers

- Métiers manuels et de service, plombier, électricien, menuisier, boulanger, boucher, fleuriste, mécanicien, facteur, conducteur de bus et de train, maraîcher, pêcheur, bijoutier, couturier, fromager, apiculteur, brasseur, brocanteur, libraire, guide touristique, personnel navigant, animateur, aide à domicile et énergies vertes.
- Métiers de bureau et de gestion, comptable, assistant de direction, assurance et banque, ressources humaines, urbaniste, géomètre, interprète, logisticien, contrôleur aérien, actuaire, événementiel et éducation spécialisée.
- Chacun a ses échelons de salaire, ses centres d'intérêt, ses filières d'études qui le favorisent et une occasion de vocation qui peut le lancer.

### Un début de carrière moins prévisible

- Les métiers de vedette (scène et sport) ne sont plus proposés avant 18 ans, sauf vocation ou parcours engagé. Ensuite ils restent possibles, avec une probabilité plus proche de celle des autres métiers.
- Les vocations de chanteur, d'esport, de créateur et de DJ demandent de vraies qualités et tombent moins souvent.
- Résultat sur 180 vies simulées, 21 pour cent de débuts en scène ou en sport au lieu de 63 pour cent. Le nombre de premiers métiers différents passe d'une trentaine à plus de soixante-dix.

### Un onglet professionnel qui parle de ton métier

- Les marches professionnelles des parcours (label, tube, contrat pro, saison de rêve) ne sont plus proposées à quelqu'un dont le métier n'a aucun rapport.
- Les coups de poker de la scène et du sport sont réservés aux bons métiers. Un peintre ne reçoit plus d'offre pour lancer un morceau, ni un comptable de camp d'entraînement.
- Titres, descriptions et issues changent selon le métier. Un musicien part en tournée et signe chez un label, un peintre fait circuler ses œuvres et vise une galerie, un joueur d'esport vise le grand tournoi mondial, un footballeur vise la grande finale avec son équipe, un explorateur tente l'expédition de sa vie.
- Chez les métiers manuels, viser un label de qualité, accepter le chantier le plus dangereux, passer un examen interne ou ouvrir son atelier ne sont proposés qu'aux métiers concernés.

### Limites connues

- Les textes adaptés couvrent les options les plus décalées. D'autres options de bureau et de métiers manuels gardent un texte général.
- Les chances de rencontrer un métier précis dépendent encore beaucoup des goûts et des qualités du personnage.

## Treizième mise à jour, écran noir sur Mac et parties qui survivent aux pannes

### Écran vide sur Mac pour Golfouille et Zoomalou

- Cause la plus probable, l'écran du jeu était placé avec un réglage de style que les anciens Safari ne comprennent pas. La zone 3D n'avait alors aucune taille et restait vide, alors que les menus s'affichaient. Ce réglage est remplacé partout, dans tous les jeux, par des positions classiques.
- Le rendu 3D essaie maintenant plusieurs réglages de plus en plus prudents avant d'abandonner, et une erreur sur une image ne casse plus tout l'affichage.
- Si le terrain reste vide ou si la 3D est impossible, un message s'affiche en haut de l'écran avec la cause et un bouton pour réessayer en mode compatibilité.

### Richissime Destiny, parties protégées contre les coupures

- Le serveur sauvegarde les parties toutes les vingt secondes, et à chaque arrêt demandé par l'hébergeur. Au redémarrage il les remonte tout seul, les joueurs reviennent sans rien perdre.
- Chaque joueur garde aussi dans son navigateur une copie compressée de la partie. Si le serveur a tout oublié, la page remonte la partie à l'identique avec le même code, et les autres joueurs se rattachent seuls.
- Pendant la reprise, un écran explique ce qui se passe au lieu de renvoyer à l'accueil.
- Un message dans le salon annonce que la partie a été remontée.

### Serveur du site

- Une erreur dans un jeu est maintenant enregistrée sans arrêter le site, les autres parties continuent.
- Golfouille et Zoomalou affichent un message clair quand un salon a disparu après un redémarrage.

### Limites connues

- Je n'ai pas de Mac sous la main. Le correctif vise la cause la plus probable et l'écran de secours dira la vraie cause si ce n'est pas la bonne.
- Sur l'hébergement gratuit, les fichiers du serveur sont effacés à chaque redémarrage complet. C'est pour cela que la copie dans le navigateur existe. La copie ne couvre que Richissime.
- Les parties de Golfouille et de Zoomalou en cours ne sont pas sauvegardées, seul le message est amélioré.

## Quatorzième mise à jour, écran blanc sur Mac, essai unique et chocs entre voitures

### Mode compatibilité pour Golfouille et Zoomalou

- Un nouveau mode d'affichage 3D ultra simple, sans ombres, sans reflets, sans lissage, sur le rendu graphique le plus ancien et le plus répandu. Le ciel devient une image dans la scène au lieu d'un dégradé derrière un canevas transparent.
- Il s'active tout seul sur Safari. Il s'active aussi tout seul, une seule fois, si une erreur de compilation graphique ou un écran resté d'une seule couleur est détecté.
- Il se règle à la main dans le menu des jeux, ligne Mode compatibilité, ou avec ?safe=1 à la fin de l'adresse du jeu.
- Toute erreur de script s'affiche maintenant en bas de l'écran avec le nom du fichier et la ligne, pour savoir ce qui bloque.
- Une page de diagnostic existe à l'adresse du jeu suivie de /common/diag.html. Elle teste chaque type d'affichage et liste ce qui marche. Une capture d'écran de cette page dira exactement ce qui pose problème sur le Mac.

### Zoomalou, un seul essai et chocs plus vrais

- En mode fantôme et en mode contact, chaque pilote n'a droit qu'à un seul essai par course. Plus de remise à zéro du chrono, abandonner demande une confirmation. La course se termine dès que tout le monde a fini.
- En mode contact, un choc est maintenant élastique. La voiture percutée est déviée et se met à tourner selon l'endroit touché, la vitesse des deux voitures est prise en compte et les voitures ne se collent plus.
- Le serveur rejoue chaque choc pour vérifier les temps, la vérification a été testée.

### Limites connues

- Je n'ai toujours pas de Mac. Les tests ont été faits sur un navigateur de bureau avec écran Retina, avec le rendu ancien forcé, avec un faux Safari et avec un affichage volontairement cassé pour vérifier que le mode compatibilité se déclenche seul.

## Vingt-et-unième mise à jour, nouveaux pions pour Goliathicus

### Goliathicus

- Le signe zzz au dessus du Golem n'apparaît plus quand il se repose après un déplacement. Les adversaires ne peuvent plus le deviner. Le signe reste visible pour les pièces endormies par le marais ou par le pouvoir Sommeil, puisque cela se voit de toute façon.
- Cinq nouvelles pièces spéciales, disponibles en Légion des merveilles et en armée sur mesure, avec deux nouveaux modèles de Légion, Mystique et Chaos.
  - Gobelin Bombardier 💣, force 2. Quand il attaque, il explose et emporte sa cible. Selon le réglage, le souffle emporte aussi les pièces voisines, amies comme ennemies. Le Roi et l'Œuf de Dragon résistent.
  - Porte-Étendard 🚩, force 3. Les alliés voisins gagnent de la force dans les combats, sans cumul.
  - Sentinelle 🦉, force 4. Les ennemis proches sont démasqués pour toujours, mais seulement pour ton camp.
  - Phénix 🐦‍🔥, force 7. Il renaît face cachée dans ton camp après son élimination, endormi un tour.
  - Messagère 🕊️, force 2. Un déplacement sans combat te donne un second déplacement, une fois par tour.
- Nouveaux réglages dans le salon, chacun avec son explication. Souffle du Bombardier, force de l'étendard, portée de la Sentinelle, renaissances du Phénix, bonus de la Messagère.
- L'IA sait jouer et composer avec les nouvelles pièces.

### Limites connues

- L'IA de Goliathicus ne calcule pas le bonus de l'étendard quand elle évalue un combat, elle joue donc un peu en dessous de son niveau contre cette pièce.
- Le Phénix 🐦‍🔥 est un emoji récent, sur un appareil ancien il peut s'afficher en deux symboles.

## Vingt-deuxième mise à jour, décor à la main, reliques équitables, Zone interdite et correctif Richissime

### Goliathicus

- Nouveau relief À la main. L'hôte choisit un décor (lac, forêt, marais) ou la gomme, puis clique sur les cases du centre de l'aperçu du plateau. Chaque case posée est copiée par symétrie sur les autres côtés pour que le plateau reste équitable. Un lac qui couperait le plateau en deux est refusé.
- Les reliques ne sont plus jamais posées sur un obstacle, une forêt ou un marais, que le relief soit classique, aléatoire, sauvage ou posé à la main.
- Nouveau réglage Reflet interdit sur les reliques, activé par défaut. Un Reflet ne peut plus se poser sur une relique, ni en marchant, ni par l'échange de la maison du Lion, ni par le mélange du chaos. Il ne peut donc plus bloquer une relique pour toujours.
- Les points de reliques tombent maintenant pour tout le monde en même temps, à la fin de chaque tour de table. Celui qui joue en premier n'est plus avantagé. Si deux camps atteignent l'objectif avec le même score, la partie continue jusqu'à ce que l'un prenne l'avantage.

### Mauvaises Langues

- Nouvelle catégorie à part, la Zone interdite, réservée aux plus de 18 ans. Environ soixante questions très gênantes sur la vie privée et la vie intime du groupe, drôles mais jamais explicites.
- Elle est désactivée par défaut. Deux réglages dans le salon, l'activation et la fréquence (de temps en temps, souvent, presque que ça). Un message prévient tout le monde au lancement, et chaque joueur peut toujours changer sa question.

### Richissime Destiny

- Correction d'une erreur qui pouvait faire planter une année. Les choix reprendre contact avec un ex et proposer un rendez-vous lisaient un personnage qui avait pu disparaître entre-temps. Les textes sont maintenant sûrs.
- Une règle de choix qui plante ne peut plus faire tomber la partie. Le choix devient simplement indisponible et l'erreur est notée dans le journal du serveur.
- Environ 340 parties complètes ont été jouées en test avec 2 à 6 joueurs, des robots et des joueurs simulés, sans autre blocage ni erreur.

### Limites connues

- Les plantages de Richissime que tu vois ne sont pas tous reproduits. Si ça recommence, note l'année de la partie et ce qui était affiché, avec une capture si possible.
- Sur l'hébergement gratuit, tous les jeux partagent le même petit serveur. Quand il s'endort ou redémarre, les parties en cours peuvent être perdues.

## Vingt-troisième mise à jour, Goliathicus plus simple et IA plus stratège

### Légion des merveilles

- La fenêtre de composition fonctionne. Les longues descriptions des pièces poussaient les boutons plus et moins hors de l'écran, ce qui empêchait de choisir quoi que ce soit. Chaque pièce affiche maintenant son nom, sa force, ses boutons et sa description sur une ligne en dessous.
- Un bouton Tout vider enlève toutes les pièces spéciales pour choisir une par une. Le compteur reste bloqué au nombre de places libres et les places non remplies deviennent des Gardes, donc tout le monde a bien le même nombre de pions.

### Réglages simplifiés

- Retirés de l'écran. Le camp éliminé disparaît toujours, plus de ruines qui remplissent le plateau. Le brouillard comme réglage permanent, il reste dans les événements du mode Chaos. Le temps pour placer l'armée, toujours illimité.
- Les réglages des nouvelles pièces et des reliques sont retirés et gardent leur valeur de départ, souffle du Bombardier sur les cases voisines, étendard à plus 1, Sentinelle à 1 case, une seule renaissance du Phénix, bonus de la Messagère actif et Reflet interdit sur les reliques.
- Nouveau réglage Œuf croqué, une pièce revient. Quand tu croques l'Œuf de Dragon d'un adversaire, ta dernière pièce éliminée revient dans ton camp face cachée. Désactivé par défaut.

### Intelligence artificielle

- En mode Conquête, l'IA joue le double jeu. Elle suit les points de reliques de chaque adversaire, s'inquiète quand l'un s'approche de l'objectif ou la dépasse, va déloger les pièces qui tiennent une relique et vise en priorité le meneur, tout en continuant de protéger son Œuf et de viser celui des autres.
- L'IA connaît les nouvelles pièces. Elle compte le bonus de l'étendard dans ses combats, calcule les dégâts du souffle du Bombardier chez l'ennemi et chez ses alliés, place la Sentinelle près des pièces inconnues, joue la Messagère pour gagner un second déplacement, protège moins le Phénix qui renaît et compose ses armées avec ces pièces.
- Sur des parties de test entre deux IA, la nouvelle version bat l'ancienne en Conquête aux niveaux Sorcier et Dragon. Au niveau Roi Stratège, les deux versions sont à égalité.

### Limites connues

- Le niveau Roi Stratège n'a pas gagné en force en Conquête, il était déjà bon pour les reliques.
- Tout cela a été testé par des parties entre IA et dans un navigateur de bureau, pas avec des humains.

## Vingt-quatrième mise à jour, Zoomalou plus juste

### Circuits

- Les ralentisseurs ne sont plus des pièces entières. Ce sont de petites plaques de trois ou quatre points posées de temps en temps sur l'asphalte, avec un espacement minimum et un plafond par circuit. Il y en a environ vingt fois moins, et le tirage donne plus de pentes, de sauts, de ponts, d'obstacles et de boosts.

### Un seul essai par course

- Le réglage Temps pour se lancer propose maintenant Adapté au circuit, choisi par défaut. La fenêtre se calcule d'après le temps du pilote de référence, donc une course de trente secondes ne laisse plus traîner.
- Un pilote déjà parti garde toujours le temps de finir, compté depuis son propre départ. Son essai ne peut plus être gâché par la fin du chrono.
- Une fois la fenêtre écoulée, on ne peut plus partir. Dans les deux modes chrono et contact, il n'y a qu'un essai, l'abandon compte comme l'essai.

### Temps perdus

- Le serveur compare toujours la course rejouée au temps annoncé, mais il accepte maintenant le temps annoncé quand l'écart est petit ou que le rejeu diverge, tant que ce temps reste plausible. Les écarts sont écrits dans le journal du serveur.
- Si le serveur refuse tout de même un passage, l'essai n'est pas consommé et le joueur peut repartir.

### Niveaux des IA

- Les écarts entre niveaux sont nettement plus grands. Mesure sur le même circuit, par rapport au Prodige. Débutant environ deux fois plus lent, Moyen environ un tiers plus lent, Champion environ neuf pour cent plus lent.

### Contacts

- Les chocs sont plus forts, avec un rebond plus vif, un décalage plus net et une rotation plus marquée. Les limites de contrôle du serveur restent les mêmes.

### Limites connues

- Les contacts ont été testés par rejeu serveur, pas à plusieurs humains en même temps. Leur dosage se juge à la main.
- Si un joueur ne démarre pas du tout, il perd simplement son essai, personne ne le lance à sa place.

## Vingt-cinquième mise à jour, contacts réels et sortie de piste

### Pilotes automatiques en mode contact

- Avant, les pilotes automatiques rejouaient un trajet déjà calculé, donc rien ne les bougeait. C'est la raison pour laquelle ils te poussaient sans jamais rien subir.
- Maintenant, en mode contact, chaque pilote automatique roule en direct sur le serveur avec la vraie physique. Quand tu le percutes, il est poussé, dévié et peut partir en tête à queue. Il se rattrape ensuite tout seul et reprend la route.
- Les chocs entre deux automates fonctionnent aussi.
- Dans mes essais, des chocs très violents avec rotation à plein régime n'ont fait échouer aucun automate sur quarante huit courses, ils perdent seulement quelques secondes.

### Chocs plus justes

- Humains et automates utilisent maintenant la même formule de choc, avec la même force des deux côtés. Taper quelqu'un par derrière ne se résume plus à s'arrêter net.

### Nouveau réglage, sortie de piste

- Murs infranchissables est le mode assisté et reste le réglage par défaut.
- Sortie permise, retour au point de contrôle. Un saut assez haut et assez long peut passer par dessus la barrière. La voiture retombe hors du circuit puis repart du dernier point de contrôle.
- Sortie permise, retour au départ. Même chose, mais on repart de la ligne de départ. Le chrono continue de tourner.
- Les pilotes automatiques restent toujours dans les murs.

### Limites connues

- Les chocs avec un humain sont calculés d'après sa position envoyée environ vingt fois par seconde. Avec une mauvaise connexion, le choc peut paraître un peu en retard.
- Je n'ai pas pu tester à plusieurs humains en même temps, seulement avec des joueurs simulés. Le dosage de la force des chocs se juge à la main.

## Vingt-sixième mise à jour, Pagaille Party en vraie 3D

Pagaille Party est un party game en ligne de deux à huit joueurs, pour les soirées entre amis. Il vit dans le dossier pagaille et se branche sur le site comme les autres jeux, avec le même système de salons, de code, de couleurs, de tchat et de reconnexion. Cette mise à jour le transforme en vrai jeu en trois dimensions, avec treize mini-jeux complets.

### Comment se déroule une partie

- L'hôte règle le nombre de manches (5, 10, 15, 20, 30 ou un nombre personnalisé jusqu'à 40) et lance la partie.
- À chaque manche, trois mini-jeux compatibles avec le nombre de joueurs sont proposés. Tout le monde vote, le vote s'arrête dès que tous ont voté, et les égalités sont tranchées au hasard.
- Les règles et les commandes s'affichent avant chaque jeu, avec un bouton prêt pour passer plus vite, puis un compte à rebours de trois secondes.
- Après le jeu, un écran de résultat montre le classement de la manche, les bonus, les multiplicateurs et le classement général.
- La dernière manche peut compter double, réglable.
- Il n'y a plus de limite d'une minute. Chaque jeu dure le temps que demande son idée, entre une demi minute et environ trois minutes, et le réglage de durée l'allonge ou le raccourcit.

### Les réglages, tous expliqués dans le salon

- Nombre de manches et nombre personnalisé, ambiance compétitive ou chaotique, niveau de chaos, dernière manche double.
- Temps pour voter, temps pour lire les règles et durée des mini-jeux (courts, normaux, longs).
- Éviter deux fois de suite le même jeu, et activer ou désactiver chaque mini-jeu un par un.
- Réglages propres à un jeu. Longueur de la mèche de la bombe, difficulté de la course, météores du sumo, météores et plots du choc au sommet. Chacun change vraiment le déroulement du jeu.
- Un bot remplace un joueur déconnecté, réglable.
- Mode démo, où des bots jouent à la place de l'hôte, pour regarder le jeu tourner.
- Jeu imposé pour tester, qui force un mini-jeu précis à chaque manche. Utile pour essayer un seul jeu, seul, avec des bots.

### Les points

- Un classement est établi à chaque manche. Dix points pour le premier, puis des points décroissants selon le nombre de joueurs, et les égalités se partagent les points.
- Des bonus récompensent les beaux coups, comme démasquer le meurtrier, éjecter le plus d'adversaires, monter le plus haut ou n'être jamais tombé. Les surprises du mode chaos peuvent doubler les points.

### Les dix-huit mini-jeux

| Jeu | Joueurs | Principe |
|---|---|---|
| Bombe en voiture | 2 à 8 | Des voitures en 3D, une bombe qui passe au contact, des trous dans le sol. Mèche réglable. |
| Course des fous | 2 à 8 | Une vraie course d'obstacles avec plateformes mobiles, balanciers, pistons, escaliers, poutre étroite et drapeaux de reprise. Trois difficultés. |
| Sumo glissant | 2 à 8 | Visée secrète, lancer simultané sur la glace, plateforme qui rétrécit, météores en option. |
| Choc au sommet | 2 à 8 | Deux boutons, frapper en fonçant et parer. Un pourcentage de dégâts fait voler de plus en plus loin, un disque doré au centre soigne, l'arène rétrécit par paliers. |
| Couleur cible | 2 à 8 | Une couleur est annoncée, les autres dalles tombent. Après quelques tours les couleurs s'éteignent avant la chute. |
| Sol en miettes | 2 à 8 | Deux étages de dalles qui s'abîment sous les pas et se fissurent avec le temps. |
| Dalles de mémoire | 2 à 8 | Des dalles s'allument, le sol s'éteint, il faut courir sur une dalle qui était allumée. |
| Lasers invisibles | 2 à 8 | Une plateforme ronde où l'on marche librement. Ton laser pointe toujours devant toi. Pendant le placement personne ne voit rien, à la révélation ceux qui se tiennent sur un laser tombent, puis la plateforme rétrécit. |
| Pont de verre | 2 à 8 | Des dalles espacées, deux ou trois par rangée, une seule sûre. Il faut sauter d'une dalle à l'autre, tester, se pousser. Un mur laser avance derrière tout le monde. |
| Ruée vers l'or | 2 à 8 | Répartir en secret des mineurs entre des gisements, avec une banque sûre et des conflits. |
| Cagnotte qui grimpe | 2 à 8 | Cinq coups où l'on encaisse avant une explosion au moment inconnu, en interface plate. |
| Tir à la corde | 2 à 8 | Deux équipes tirées au hasard, on tire en appuyant au rythme d'un battement. Premier à deux manches. |
| Chrono aveugle | 2 à 8 | Un temps cible, un chronomètre qui s'éteint de plus en plus tôt. Le plus petit écart gagne. |
| Le bon compte | 2 à 8 | Un tableau de dessins disparaît, puis une question d'observation avec des points de rapidité. |
| Course des cases | 2 à 8 | Un plateau en serpent, une carte de 1 à 6 jouée en secret, les cartes identiques se percutent. |
| Territoires | 2 à 8 | On repeint le sol en marchant, par équipes tirées au hasard à partir de quatre joueurs, avec éclaboussures et seaux dorés. |
| Suite logique | 2 à 8 | Suites de nombres, de lettres et de dessins avec un trou, à trouver le plus vite possible. |
| La Bouée | 2 à 8 | Une bouée par équipe sur un lac, huit portes en zigzag à passer dans l'ordre. On pousse ensemble et deux pétards lâchés en même temps comptent double. |

Le meurtre mystère et Faux semblants ont été retirés. Les nouveautés de la version précédente sont la Course des fous, le Choc au sommet, les Dalles de mémoire et la Ruée vers l'or. Les autres jeux ont été refaits en 3D avec des bots. Un jeu qui ne convient pas au nombre de joueurs présents n'est jamais proposé.

### Les bots

- Tous les jeux sont jouables seul ou avec des bots. Les bots ont trois niveaux, facile, normal et expert, et se trompent, hésitent et réagissent avec un petit retard, pour rester crédibles.
- Un joueur déconnecté peut être remplacé par un bot, puis reprendre sa place en revenant.

### Zoomalou en mode compétition

- Les routes sont plus étroites et les murs, les obstacles et les atterrissages ratés font perdre beaucoup plus de vitesse. Un réglage « Dégâts des chocs » permet de choisir doux, normaux ou brutaux.
- Chacun choisit désormais sa voiture au garage. Un réglage « Choix des voitures » permet aussi de laisser l'hôte choisir pour tous, ou de tirer la voiture au sort à chaque course.
- Les cinq voitures ont de vrais compromis. Le Pétard est le plus rapide mais freine mal, tourne mal et un mur lui coûte très cher. La Toupie dérape tout le temps et gagne un gros turbo en sortie de dérapage. Le Rallye-Pote colle sur la terre et la glace. Le Bouboule encaisse les chocs mais manque de vitesse de pointe. Le Bolide est équilibré.
- Un dérapage commence plus tôt et un long dérapage donne un turbo plus long à la sortie.
- Nouvelles pièces de circuit, virage qui se resserre au sommet, enchaînement rapide de petits virages, double épingle, corniche surélevée sans rebord et turbos posés en sortie de virage.
- Une médaille s'affiche à l'arrivée selon le temps de l'auteur du circuit, bronze, argent, or ou auteur.
- Les voitures des autres joueurs et le fantôme restent collés à la route dans les loopings.

### Dernières retouches

- Lasers invisibles et Pont de verre ont été entièrement repensés en plateformes où l'on marche librement.
- Couleur cible mélangeait mal les couleurs, elles sont maintenant bien réparties et la couleur change à chaque tour.
- Maj ou E permet de se pousser un peu dans les jeux de dalles et sur le pont, sans éjecter quelqu'un d'un seul coup.
- Les plateformes qui tombent dans la course des fous réapparaissent après quelques secondes.
- La ruée vers l'or se joue avec quatre mineurs par tour au lieu de six.
- Choc au sommet affiche le pourcentage de dégâts au dessus de chaque joueur et explique mieux la charge.
- Graphismes, relief sur les blocs, poussières lumineuses et vignette.
- Nouvelle option d'aide au saut dans la course des fous, le personnage saute tout seul au bord d'un trou. Espace peut aussi se remplacer par X, et Maj ou E par C.
- Le message d'avertissement 3D est devenu une petite pastille en bas à gauche, fermable, qui disparaît seule, et il se déclenche beaucoup moins facilement.
- Zoomalou, les voitures des autres joueurs et le fantôme restent maintenant collés à la route dans les loopings, les vrilles et les virages muraux.

### Technique

- Le serveur décide de tout, les votes, les déplacements, les collisions, les éliminations et les scores. Le client envoie ses touches, ses clics et ses choix, et affiche la scène reçue.
- La scène 3D est décrite par de simples formes, boîtes, cylindres, sphères, personnages et voitures. Le client la dessine avec three.js, déjà partagé par tout le site. Aucune bibliothèque n'a été ajoutée.
- Si la 3D n'est pas disponible, un affichage à plat prend le relais. Le bouton 3D en haut à droite permet de basculer.
- Les ressources de chaque scène sont libérées entre deux jeux.
- Le dossier pagaille reste sous cent fichiers.

### Ajouter un mini-jeu

- Ajouter une fiche dans pagaille/public/game/catalog.js avec le nombre de joueurs, les règles et les commandes.
- Créer pagaille/games/<identifiant>.js qui exporte create(ctx) et renvoie un objet avec update, frame, scene, priv, onAct, done et ranking.
- Le moteur se charge du reste, vote, règles, compte à rebours, classement, points, déconnexions et affichage.

### Limites connues

- Les tests ont été faits avec des bots et avec un navigateur sans carte graphique réelle. La fluidité sur un vrai téléphone ou un vieil ordinateur n'est pas mesurée.
- Les touches à l'écran pour téléphone n'ont pas été testées sur un vrai téléphone.
- Aucun test avec plusieurs humains réels. L'équilibrage fin, la difficulté de la course ou la force des chocs, se juge à la main avec les réglages.

## Vingt-septième mise à jour, Zoomalou, routes étroites par moments et réglages allégés

### Circuits
- Les routes étroites ne sont plus permanentes. Le circuit alterne des passages larges et des passages serrés, placés au hasard. Plus la difficulté monte, plus les passages serrés sont fréquents. En facile la route reste presque toujours large, en moyen elle mélange les deux, en très très dur elle est serrée la plupart du temps.
- Chaque course a sa propre ambiance, tirée au hasard. Une course peut être très sinueuse, une autre très rapide, une autre pleine de bosses, une autre pleine de sauts ou de murs. Deux courses ne se ressemblent plus.
- De nouvelles pentes. Une grande montée suivie d'une longue descente, et un toboggan qui commence par descendre avant de remonter.
- De nouveaux obstacles. Des îlots au milieu de la route qu'il faut contourner, un à gauche, le suivant à droite.
- Un nouveau réglage, la quantité d'éléments sur le circuit, avec auto, peu, moyen ou beaucoup. En auto, elle suit la difficulté, peu d'éléments et routes larges en facile, beaucoup d'éléments en très dur.

### Essence
- La durée de l'essence est calculée toute seule d'après la longueur du circuit. Sur un long circuit d'environ une minute et demie, il y a de quoi faire plusieurs essais. Sur un court circuit, le réservoir est plus petit. Il n'y a plus de réglage à choisir.
- L'essence se consomme dès le premier essai de chaque pilote, y compris le tout premier essai du premier pilote et celui du deuxième.

### Voitures
- Le réglage des voitures propose maintenant que le vainqueur de la dernière course choisisse la voiture de tout le monde. À la première course c'est l'hôte. C'est le réglage par défaut. Les autres choix restent, chacun la sienne ou voiture tirée au sort.

### Réglages supprimés
- Les essais pour poser un temps, toujours un seul.
- Ce qui se passe quand un pilote abandonne, il est toujours éliminé.
- Le temps au garage, toujours dix secondes.
- Le choix du biome, toujours tiré au hasard à chaque course.
- Le fantôme du record et la vue des autres pilotes, toujours actifs.
- Le contrôle des temps, qui reste réglé comme avant, par rejeu des touches sur le serveur, sans réglage.

### Fluidité
- Quand on regarde un autre pilote, sa voiture est maintenant affichée très légèrement en retard et interpolée entre deux mesures, avec l'horloge de celui qui joue. Les positions sont envoyées deux fois plus souvent. Les à-coups et les téléportations disparaissent presque, même avec un réseau irrégulier.

### Correction
- Un bug de physique sur les murs verticaux. Une voiture qui touchait le bord gauche pouvait être projetée très loin et rester bloquée. C'est corrigé.

### Limites connues
- La fluidité en direct a été testée avec des bots et un réseau local, pas avec un vrai réseau distant. Le retard d'affichage est voulu, il dépasse un peu le dixième de seconde.
- L'équilibre des passages étroits et des nouvelles pentes se juge à la main. Les pilotes automatiques terminent tous les circuits testés.

## Vingt-huitième mise à jour, Zoomalou, grande mise à jour

### Jouer à huit
- Les salons de Zoomalou accueillent maintenant jusqu'à huit joueurs, humains et pilotes automatiques confondus. La ligne de départ est plus large pour que huit voitures partent côte à côte.

### Synchronisation
- Les positions sont envoyées vingt fois par seconde, et affichées avec un très léger retard en interpolant entre deux mesures, ce qui garde les voitures des autres fluides même quand le réseau saute. En mode contact le retard d'affichage est encore plus court.
- Une voiture ne peut pas être vue exactement au même instant par tout le monde, puisque chacun la conduit chez lui. Ce que fait le jeu est de rendre le décalage le plus petit possible et de ne plus le faire sentir.

### Physique
- Les chocs entre voitures tiennent compte de la masse, de la vitesse et de l'angle. Un contact de côté dévie légèrement, un choc par l'arrière pousse la voiture de devant, un gros choc coupe le turbo et fait tourner la voiture. Plus de rebond disproportionné qui envoie une voiture en l'air.
- La voiture reste collée au sol sur les cassures de pente légères au lieu de décoller à chaque descente, et son nez suit la pente. En l'air, il suit sa trajectoire.

### Deux nouvelles voitures
- Mastodonte, un poids lourd qui démarre lentement, se moque des montées et des murs, et repousse les autres voitures.
- Libellule, légère, vive et fragile, reine du mini turbo de dérapage.

### Chaque carte a son identité
- Côte, la route de référence. Désert, des vents de sable qui poussent de côté. Neige, une adhérence réduite partout. Forêt, un sol humide. Volcan, des turbos beaucoup plus puissants. Bonbons, un sol collant et des réceptions qui rebondissent. Néon, gravité faible et voiture plus nerveuse. L'identité de la carte s'affiche au garage.

### Pilotes automatiques
- Chaque pilote automatique a maintenant un caractère tiré au hasard à chaque course, régulier, prudent, kamikaze, collé au bord droit ou gauche, perfectionniste, fantasque ou offensif. Quatre champions ne roulent plus sur la même ligne et ne font plus le même temps. Le niveau règle l'efficacité, le caractère règle la manière.

### Limites connues
- Les caractères des pilotes ont été vérifiés sur la ligne suivie, les temps et les erreurs, pas encore en regardant des dépassements en vrai.
- Les vents, l'adhérence et les turbos de chaque carte sont réglés à l'oreille et se jugent en jouant.
- La synchronisation en direct n'a pas été testée sur un vrai réseau distant.

## Vingt-neuvième mise à jour, la grosse mise à jour finale

Cette mise à jour touche cinq jeux. Les noms de fichiers, les réglages et les parties en cours restent compatibles avec la version précédente.

### Pagaille Party
- Choc au sommet est entièrement refait. Deux boutons seulement, frapper en fonçant et parer. Chaque coup encaissé monte un pourcentage de dégâts et fait voler plus loin, une parade réussie fait vaciller l'attaquant, le sommet au centre soigne, l'arène rétrécit par paliers annoncés, le dernier debout gagne.
- Lave montante et Faites des groupes sont retirés. Course des fous et Pont de verre ont été corrigés.
- Six nouveaux mini-jeux, Tir à la corde en rythme, Chrono aveugle, Le bon compte, Course des cases, Territoires et Suite logique. Le catalogue compte maintenant dix-sept jeux.
- Les trois jeux proposés au vote sont tirés en mélangeant les familles (mouvement, stratégie, timing, tête), en favorisant les jeux les moins joués et en évitant de reproposer la famille du jeu précédent.

### Golfouille
- Le sac est réduit à cinq clubs, Driver, Fer, Cale, Ricochet et Putter. Chacun a un rôle clair et une fiche en étoiles pour la puissance, la précision et la hauteur.
- Les lancers, les pentes, les rebonds, le sable, le rough et la boue suivent les mêmes règles pour tout le monde. L'aperçu du joueur et les pilotes automatiques utilisent exactement la même physique que le serveur.
- Les parcours sont plus équitables, les pilotes automatiques jouent autour du par au lieu de dominer ou de s'effondrer.

### Goliathicus
- Les pilotes automatiques jouent sur plusieurs tours. Ils simulent les réponses de l'adversaire, repèrent les fourchettes, tendent des appâts, bluffent et s'adaptent à la façon de jouer des humains. Ils ont six caractères, équilibré, assaut, forteresse, piégeur, rôdeur et bluffeur.
- Trois nouvelles pièces, le Gladiateur qui grandit à chaque victoire, l'Escargot qui laisse une trace de marais et le Bouffon qui endort la pièce qui l'attaque ou qui l'élimine.
- Cases portails posées par paires symétriques, Phalange (deux pièces identiques côte à côte gagnent un point de force), un nouveau mode Trophées où chaque pièce éliminée rapporte des points, et un nouveau préréglage d'armée Arène.
- Trois événements du chaos, la sieste, la fuite des escargots et l'oubli de la case de départ.
- Une pièce ne peut plus se retrouver sur une ruine après l'élimination d'un joueur dans une partie à quatre, ce défaut était dû aux portails.

### Richissime Destiny
- Un vrai circuit casino. Blackjack, poker entre amis, tournoi de poker, roulette, machines à sous, salle privée, paris sportifs et poker en ligne. La mise suit la fortune du joueur, les propositions apparaissent selon l'âge, l'argent, le caractère et le métier, environ une année sur quatre pour un adulte avec un peu d'argent.
- Les habitudes de jeu laissent des traces sur plusieurs années. Compter les cartes peut valoir un bannissement de huit ans, trop jouer mène à une addiction, un créancier peut se présenter, et on peut décider de lever le pied.
- Onze objectifs de vie, richissime, célèbre, carrière exceptionnelle, grande famille, influence, vie d'expériences, vie chaotique, réussir malgré un départ difficile, tout perdre puis tout regagner, honnêteté et bonheur. Le réglage Objectifs de vie propose aucun objectif, un objectif secret tiré au sort, ou un choix dans le salon. Le pourcentage de réussite se suit dans la fiche du joueur et tout est dévoilé à la fin.
- Une nouvelle fin de partie, à l'objectif de vie, où le gagnant est celui qui a le mieux réussi sa vie, riche ou pas. Dans la fin par vote, le résultat de l'objectif apparaît dans la fiche de chaque vie.
- Onze nouveaux métiers (notaire, lobbyiste, agent d'artistes, chef d'orchestre, scénariste, guide de haute montagne, vigneron, humanitaire, producteur musical, romancier, gestionnaire de fortune) et des métiers savants mieux payés en haut de l'échelle, avec des primes pour la finance et la technologie.
- Des grands tournants sur plusieurs années, scandale de fortune, rivalité ou alliance d'affaires qui se règle quelques années plus tard, testament et fondation, cercle d'influence, et six événements très rares comme le mécène anonyme, la vidéo virale ou l'invitation sur l'île d'un milliardaire.
- Rien n'a été retiré. Tous les choix de vie, scènes, métiers, placements et styles de vie de la version précédente existent encore.

### Limites connues
- Les nouveaux équilibres de Richissime Destiny (taux de réussite des objectifs, gains au casino, salaires revalorisés) ont été mesurés sur des parties de pilotes automatiques, pas à la main, et se jugent en jouant.
- Les nouveaux mini-jeux de Pagaille Party et l'équilibre des parcours de Golfouille se jugent en jouant.
- Les pilotes automatiques de Goliathicus battent nettement l'ancienne version sur une partie classique, mais leur niveau face à de vrais joueurs expérimentés n'a pas été mesuré.

## Trentième mise à jour, Zoomalou, circuits aléatoires, points et cumul des temps

Cette mise à jour ne touche que Zoomalou. Les réglages, les salons et les parties restent compatibles avec la version précédente.

### Circuits différents à chaque course
- Un nouveau réglage, Circuits différents à chaque course, permet de cocher ce qui change au hasard d'une course à l'autre, quel que soit le mode de jeu. Longueur (courte, moyenne ou longue), difficulté (facile, intermédiaire ou difficile), quantité d'éléments (peu, moyenne ou beaucoup) et relief (plat, doux, vallonné ou montagneux). Les quatre points se cochent séparément ou ensemble. Un point coché remplace le réglage du même nom.
- Deux courses de suite ne reprennent jamais la même valeur pour un même point, donc le circuit change vraiment. Avec la même graine, les tirages sont identiques pour tout le monde.
- Ce qui a été tiré au sort s'affiche dans le garage, au départ de la course, dans l'aperçu du salon et dans le tableau de fin de course.
- Les dégâts des chocs ont leur propre option, Dégâts des chocs aléatoires, indépendante des circuits. Quand elle est activée, doux, normaux ou brutaux sont tirés à chaque course sans répéter la valeur précédente, et le réglage fixe disparaît du salon.
- La sortie de piste reste un réglage fixe et n'est jamais tirée au sort.

### Les pilotes automatiques changent de voiture
- Quand un pilote automatique a gagné la dernière course et doit choisir la voiture de tout le monde, il la choisit lui même. Avant, il gardait toujours la même. Son choix tient compte de ses goûts personnels, du style de conduite qu'il a sur cette course (prudent, kamikaze, attaquant...), de la longueur du circuit, des passages techniques, des côtes, du décor et des dégâts des chocs. Il explique son choix dans le salon.
- En mode Chacun la sienne, les pilotes automatiques choisissent eux aussi d'après le prochain circuit et évitent de reprendre la voiture de la course précédente.

### Gagner par le cumul des temps
- Un nouveau réglage, Qui gagne la compétition, pour les modes chrono fantôme et chrono contact. Trois règles. Classement et points, comme avant. Cumul des temps, on additionne le meilleur temps de chaque pilote sur toutes les courses et le plus petit total gagne. Mixte, on additionne la place au classement des points et la place au classement des temps cumulés, le plus petit total gagne et le meilleur temps cumulé départage.
- Un pilote qui n'a pas de temps sur une course reçoit le temps du dernier de cette course plus cinq secondes. Si personne n'a de temps, la course ne compte pas.
- Les temps cumulés sont calculés par le serveur à partir des temps validés, et envoyés à tout le monde. Ils apparaissent en direct dans le tableau, à la fin de chaque course et dans le classement final, avec la place de chacun.

### Un barème de points plus juste
- Chaque place d'une course rapporte un nombre de points différent, de la première à la dernière. Le dernier marque un point, chaque place gagnée en rapporte un de plus, et le haut du classement reçoit un petit bonus. Le barème s'adapte au nombre de pilotes. À sept pilotes, 9, 7, 5, 4, 3, 2 et 1. À huit pilotes, 11, 9, 7, 5, 4, 3, 2 et 1. À deux pilotes, 3 et 1.
- Un pilote sans temps ne marque rien. Deux temps identiques au centième de seconde partagent la place du dessus.
- Le mode essence utilise le même barème, d'après l'ordre final de la course (le dernier debout, puis les éliminés du plus tardif au plus précoce).

### Jouer à huit
- Les salons, le garage, la ligne de départ, la synchronisation des voitures, les tableaux et le podium ont été vérifiés à sept et huit pilotes, humains et automates mélangés, avec toutes les options aléatoires activées et plusieurs courses d'affilée.

### Limites connues
- Le choix de voiture des pilotes automatiques se juge en jouant, ses pondérations ont été vérifiées par simulation et pas avec de vraies parties.
- La synchronisation à huit n'a pas été testée sur un vrai réseau distant, seulement en local.

## Trente et unième mise à jour, quatre nouveaux jeux

Quatre jeux complets arrivent d'un coup, avec leurs salons privés à code de quatre lettres, leurs réglages d'hôte expliqués, leurs robots à plusieurs niveaux, la reconnexion et le son désactivable. Ils portent les numéros 8 à 11 sur l'accueil. Les sept jeux précédents ne sont pas modifiés.

### Cristal Tordu, jeu télé de déduction
- Un Extralucide connaît un mot caché dans une grille et répond à des dilemmes absurdes. Les autres éliminent les mots qui ne collent pas, sans jamais retirer le bon.
- 243 mots en 8 catégories et 175 dilemmes, chacun relié aux mots par des mots clés. Le serveur n'envoie le mot secret qu'à l'Extralucide, puis à la révélation.
- Modes classique, express, expert, chaos, équipes, tournoi et personnalisé. Quatre événements qui brouillent les pistes, dilemme inversé, bonus, sablier et mot qui revient.
- Les robots Naïf, Futé et Génie raisonnent vraiment, ils comparent les mots avec les dilemmes déjà vus.

### Mine de Rien, déduction avec des lasers
- Un Directeur cache des pierres dans une mine et les explorateurs tirent des rayons colorés depuis les bords. Filtres, miroirs, obsidienne, prismes, séparateurs et opales dévient, colorent ou absorbent la lumière.
- Chaque mine est vérifiée par le générateur. Toutes les pierres comptent et aucune variante plus simple ne donne les mêmes résultats.
- Modes classique, course, mines croisées, coopération, équipes, énigmes et campagne de douze mines. Trois niveaux d'affichage des trajets, mystère, partiel et complet.
- La grotte 3D est une vue pour le plaisir des yeux, le jeu se joue sur un carnet 2D.
- Le robot Novice, Futé ou Génie formule des hypothèses et choisit ses tirs selon ce qu'ils peuvent lui apprendre.

### Fart Together, la bouée qui avance au vent
- Tout l'équipage est assis autour d'une bouée. Chacun vise et pousse, la bouée avance, tourne, penche et chavire selon les forces de tout le monde. Pour la redresser, la moitié de l'équipage doit pousser ensemble.
- Dix parcours générés avec courants, rapides, chutes, rampes, trampolines, glace, fromage fondu, vent et canards géants.
- Modes aventure, contre-la-montre, course, survie, parcours infini, huit défis, arène et défi du jour. Option chaos avec rafales, pets géants, hoquets, vagues et commandes inversées.
- Quatre styles de pet équilibrés. Les chapeaux et les visages sont décoratifs et se débloquent avec la progression.
- Le serveur simule la physique, le client interpole et dessine en 3D.

### Hands Over, jeu télé d'épouvante
- Un plateau sombre, un présentateur au grand sourire et des épreuves courtes. Chaque épreuve perdue coûte une main et sans main on devient fantôme.
- Dix épreuves. Le crocodile dentiste avec cinq variantes, le Simon des ténèbres, réflexes et chaises, stop pile, le coffre à code, la bombe, calcul éclair, collision, l'imposteur et les doigts.
- Cinq cartes d'influence, des pactes secrets fidèles ou traîtres, et des fantômes qui continuent de jouer et de se venger.
- Modes classique, survie, équipes, tournoi, express, chaos et personnalisé.

### Limites connues
- Les parties ont été jouées en simulation avec des robots et dans un navigateur de test. Aucun essai n'a été fait avec de vrais joueurs sur plusieurs appareils.
- Dans Fart Together, les déblocages, les records et le défi du jour sont gardés sur l'appareil. Ils ne sont pas vérifiés par le serveur, donc un joueur peut les modifier.
- Dans Fart Together, la visée et la physique sont réglées par simulation. Le ressenti en vrai jeu reste à ajuster.
- Dans Hands Over, les épreuves de réflexe et de précision comptent le temps de réception sur le serveur. Une mauvaise connexion peut donc fausser quelques centièmes.
- Cristal Tordu compte 175 dilemmes et pas des centaines. Mine de Rien joue en 2D, sa vue 3D ne sert pas à interagir.
- Les images 3D n'ont pas été vérifiées sur Safari ni sur de vieux téléphones. Le mode compatibilité existant s'applique.


## Trente-deuxième mise à jour, la grosse mise à jour finale des quatre derniers jeux

Les quatre derniers jeux changent de nom, d'allure et de règles. Seuls les noms visibles changent. Les identifiants techniques, les adresses, les dossiers, les salons privés et les codes restent les mêmes, donc rien ne casse pour les joueurs qui ont déjà des liens.


### Cristal Tordu
- Un décor de boule de cristal et de post-it, avec les noms des joueurs affichés dans la grille.
- 268 dilemmes au lieu de 175, tirés vraiment au hasard d'une partie à l'autre, dont des dilemmes très personnels quand un prénom est caché dans la grille.
- Victoire anticipée quand il ne reste qu'un mot possible.

### Mine de Rien
- Règles fidèles au jeu de société, interface entièrement 2D, carnet de tirs et journal lisibles sur téléphone comme sur ordinateur.
- La grotte 3D a disparu, le fichier cave.js est à supprimer.
- Modes classique, course, mines croisées, coopération, équipes, énigmes et campagne.

### Pétard Mouillé
- Chaque joueur a sa zone sur la bouée. La zone est dessinée sur l'eau, rappelée par un petit radar dans l'écran et la visée est limitée à cette zone, côté joueur comme côté serveur et pour les robots.
- Quatre rôles selon la place, moteur à l'arrière, rame gauche, rame droite et gouvernail à l'avant. Un joueur seul garde une visée libre à 360 degrés.
- La physique est cohérente, un siège qui pousse vers l'avant fait tourner la bouée de l'autre côté. Il faut se coordonner pour avancer droit.
- Nouveaux obstacles, chicanes, épingles et goulots, avec des parcours retravaillés. Les goulots sont assez larges pour une bouée de huit joueurs.
- Refonte graphique en 3D avec secteurs colorés par joueur, bannières, arches de passage, ligne d'arrivée à damier, écume sur les rives et nuages.
- Les robots choisissent leur direction dans leur zone et se dégagent seuls quand la bouée est coincée.

### Main Morte
- Une phase de lecture avant chaque épreuve, avec le but, les commandes et la règle de perte. Chacun valide quand il a lu et la durée minimale dépend de la longueur du texte.
- Des parties plus longues, avec un format court, normal ou long pour la plupart des modes.
- Neuf cartes d'influence, qui se choisissent dans une phase de préparation, avec l'effet et le risque affichés.
- Des pactes fidèles ou traîtres, des rancunes qui se retiennent d'un tour à l'autre, des fantômes qui peuvent revenir.
- Deux nouvelles épreuves, le duel des mains et la main chaude.

### Fichiers à déposer sur GitHub
- Les dossiers sucre-ou-sale, orapa-mine, fart-together et hands-over en entier.
- Dans public/logos, les quatre logos sucre-ou-sale.svg, orapa-mine.svg, fart-together.svg et hands-over.svg.
- Le fichier README.md.
- À supprimer dans le dépôt, orapa-mine/public/js/cave.js.

### Limites connues
- Tout a été testé en simulation avec des robots et dans un navigateur de test, pas avec de vrais joueurs sur plusieurs appareils.
- Dans Pétard Mouillé, les déblocages et records restent gardés sur l'appareil et le ressenti de la visée en vrai jeu reste à ajuster.
- Dans Main Morte, les épreuves de réflexe comptent le temps de réception sur le serveur.
- Les images 3D n'ont pas été vérifiées sur Safari ni sur de vieux téléphones.

## Trente-troisième mise à jour, Main Morte, Mine de Rien et Zoomalou

### Main Morte
- Les écrans de lecture des règles et de choix des cartes sont refaits. Les règles des pactes et des trahisons sont toujours visibles, il n'y a plus de grand menu déroulant qui les cache. Sur téléphone, les sections se choisissent par onglets, sur ordinateur tout est affiché côte à côte.
- Quand tous les joueurs humains cliquent sur prêt, la phase suivante démarre tout de suite. Cela marche pour la présentation, la lecture des règles, le choix des cartes et le résumé de l'épreuve. Les robots se déclarent prêts tout seuls.
- Chaque phase dure plus longtemps, la lecture des règles deux minutes, le choix des cartes environ quatre-vingts secondes, le résumé de l'épreuve entre seize et quarante-cinq secondes selon le nombre d'événements à lire. Un compte à rebours reste visible.

### Mine de Rien
- Nouveau mode de base, Au plus juste. Tout le monde fouille la même mine, sans limite de temps, et la manche se termine quand chacun a trouvé ou renoncé. Celui qui a tiré le moins de fois gagne. Une fausse accusation compte pour trois tirs. Les robots n'imposent plus de rythme, puisque personne n'est pressé.
- Le mode est aussi proposé dans le mode personnalisé, avec la mine, le nombre de pierres et la visibilité des rayons réglables.
- Réponse à la question sur les pierres. Le côté plein ou vide d'une pierre est purement visuel. Les deux faces de la diagonale réfléchissent les rayons de la même façon, seuls comptent le sens de la diagonale et la rotation de la pierre.

### Zoomalou
- Nouveaux types de virages, spirales, épingles en fer à cheval, serpentins, ronds-points, entonnoirs et lacets. Les routes alternent maintenant des largeurs très différentes, larges, étroites ou en goulot.
- Nouvelles pentes, escaliers, houles et crêtes, qui s'ajoutent aux montées et aux descentes.
- Nouveaux obstacles et nouvelles façons de les disposer, pneus, rochers, bottes de paille, glace et cristaux, en entonnoir ou en balayage.
- Treize nouveaux éléments de décor, phare, bouée, pyramide, arche, igloo, tronc, cabane, geyser, obélisque, cupcake, donut, anneau et tour. Aucun nouveau décor de fond, aucune nouvelle option.
- Sur cent soixante-huit circuits générés, aucun n'est trop court, et quatre-vingt-quatre courses de robots se sont terminées sans blocage.

### Pétard Mouillé
- Les robots qui restaient coincés contre un rocher ou une rive reculent maintenant tous ensemble en biais pour se dégager. Le goulot de la rivière est un peu plus large.

### Fichiers à déposer pour cette archive
- Les dossiers hands-over, orapa-mine, zoomalou et fart-together en entier.
- Le fichier README.md.
- À supprimer dans le dépôt, orapa-mine/public/js/cave.js si ce n'est pas déjà fait.

## Trente-quatrième mise à jour, audit de design du site et des jeux

Principe de la refonte, garder l'esprit coloré et joueur de Picuite Games et retirer ce qui ressemble à un modèle générique. Chaque décoration qui n'avait pas de rôle a été retirée, celles qui donnent une personnalité ont été gardées. Chaque jeu garde ses couleurs, ses polices et son ambiance.

### Un système commun
- Une seule échelle de rayons, d'ombres, d'espaces et de tailles de texte, définie au début de common/public/kit.css pour les jeux et de public/style.css pour l'accueil.
- Les boutons sont des aplats avec un bord bas, plus de dégradés brillants. Cinq variantes, principal, vert, danger, secondaire et discret, plus un bouton rond pour les icônes. Tous les états existent, survol, appui, désactivé, chargement et focus au clavier.
- Les cartes n'ont plus de contour épais, la séparation se fait par l'espace et par une seule ombre. Les notifications, les fenêtres et le tchat partagent la même famille de surfaces.
- Le classement, le tableau des scores et le podium sont désormais définis une seule fois dans le noyau commun. Les copies qui existaient dans Golfouille, Zoomalou et Mauvaises Langues sont supprimées. Cristal Tordu, Mine de Rien, Fart Together et Hands Over n'avaient aucun style pour leur podium et leur tableau final, ils en ont maintenant un.
- Accessibilité, contour visible au clavier partout, mouvement réduit respecté pour les animations, des notifications annoncées aux lecteurs d'écran, la touche Échap ferme les fenêtres.

### Accueil du site
- La page d'accueil est recomposée. Le menu est un simple texte, les trois étapes sont une ligne numérotée au lieu de trois cartes, la liste Quel jeu pour ce soir est une liste de lignes au lieu d'une seconde grille de cartes.
- Les cartes de jeux sont plus compactes. Le nom et l'accroche se lisent d'un coup d'œil, les règles se déplient sous un bouton Comment on joue, et le texte du compteur s'adapte au nombre de jeux.
- Les confettis restent, uniquement autour de l'en-tête, pour ne plus passer derrière le texte.
- Les textes sont plus courts et plus précis, par exemple Voir les jeux et Comment ça marche.

### Accueil et salon des jeux
- Sur ordinateur, l'accueil de chaque jeu est en deux colonnes, le titre à gauche et le formulaire à droite. Sur téléphone, tout passe en une colonne alignée à gauche.
- Le code du salon est grand, au centre de l'en-tête du salon, avec deux boutons, Copier le code et Copier le lien d'invitation. Le lien d'invitation ajoute le code dans l'adresse, et le code arrive déjà rempli chez ceux qui l'ouvrent.
- Chaque joueur a une pastille avec son initiale, donc la couleur n'est plus le seul repère. Les places libres sont visibles, et l'état d'un joueur se lit en un mot, prêt ou en attente.
- Les boutons Créer, Jouer contre un robot et Rejoindre montrent un indicateur de chargement et se bloquent le temps de la réponse du serveur.

### Fichiers à déposer pour cette archive
- Tout ce qui est listé pour la trente-troisième mise à jour.
- Le dossier public en entier et le dossier common en entier.
- Les dossiers golfouille, mauvaises-langues, pagaille, gaeboub-up et goliathicus en entier, seul leur fichier public/style.css change mais déposer le dossier évite de se tromper.

### Limites connues
- Tout a été testé en simulation avec des robots et dans un navigateur de test, pas avec de vrais joueurs sur plusieurs appareils.
- L'audit a refait l'accueil du site, le noyau commun des salons et les écrans de fin. Les écrans de jeu eux-mêmes, par exemple le plateau de Gaeboub-up, la ville de Richissime Destiny ou la carte de Goliathicus, n'ont pas été redessinés, ils reçoivent seulement le contour au clavier et le mouvement réduit.
- Les polices viennent de Google Fonts. Sans connexion à ce service, le navigateur utilise une police de remplacement et les titres sont moins expressifs.
- Les images 3D n'ont pas été vérifiées sur Safari ni sur de vieux téléphones.

## Trente-cinquième mise à jour, la grande mise à jour de Zoomalou

### Conduite
- Le turbo de dérapage a maintenant trois paliers bien visibles. Des étincelles bleues, puis orange, puis violettes sortent des roues, trois pastilles s'allument sur le tableau de bord et un petit son marque chaque palier. Plus le dérapage dure, plus le turbo de sortie est long.
- Chaque voiture a son propre moteur, avec des rapports qui passent. Le Mastodonte gronde, la Libellule bourdonne, la Toupie ondule, le Volt siffle.
- L'aspiration arrive en chrono contact. Rouler juste derrière une autre voiture donne un peu plus de vitesse, de quoi la rattraper et la dépasser sans que ce soit abusé. Des traînées de vent et le mot Aspiration l'indiquent. Le serveur rejoue l'aspiration pour valider les temps, comme les chocs.

### Voitures
- Les sept voitures ont des différences plus marquées. La Rallye-Pote est maintenant reine des bas-côtés, le Pétard encore plus rapide et plus fragile, la Toupie glisse encore plus, la Bouboule rebondit mieux sur les murs, le Mastodonte est plus lourd.
- Trois nouvelles voitures à mécanique unique.
- Volt, électrique. Il garde toute sa poussée jusqu'à sa vitesse de pointe et chaque coup de frein recharge une batterie rendue en poussée à la relance. Une jauge bleue montre la batterie.
- Sauterelle, reine des airs. Elle se pilote en plein saut, plane un peu plus loin et se pose sans perdre de vitesse.
- Comète, ses turbos s'additionnent au lieu de se remplacer, mais elle braque beaucoup moins pendant un turbo.
- Chaque carte du garage affiche le trait principal de la voiture et une barre de poids.

### Circuits
- Embranchements. La route se sépare en deux voies séparées par un terre-plein puis se rejoint plus loin. Un butoir jaune et noir marque la séparation. La voie intérieure est plus courte mais piégée, terre, saut, obstacles, voie étroite ou tunnel. L'autre est plus longue et plus sûre, parfois avec des tapis turbo.
- Croisements sur deux niveaux. La route fait un grand tour en montant et repasse au-dessus d'elle-même sur un pont porté par des piliers.
- Tunnels, sur toute la route ou sur une seule voie d'embranchement, avec une voûte éclairée.
- Ponts plus variés. En plus du pont droit et de la corniche, des viaducs en une seule grande courbe, des passerelles très étroites avec une bosse et des ponts ondulés, tous sans rebord.
- Bas-côtés sans barrière. De longues portions bordées de sable, d'herbe, de neige ou de gravier. Sortir de la route y freine fort et fait glisser, une clôture basse arrête la voiture plus loin.
- Routes qui bougent. Des portions qui ondulent en vagues ou basculent comme un plateau pendant la course. La physique et l'image suivent le même temps, prises au bon moment elles font sauter la voiture.
- Nouveaux sauts. Le double saut, deux trous à la suite. Le plongeon, avec une réception bien plus bas et un trou plus long. Le saut montant, avec une réception plus haute.
- Nouveaux éléments de vitesse. Les anneaux turbo dorés à traverser, au sommet des sauts, après une bosse ou en portique sur la route. Les super turbos violets, plus courts et bien plus forts.
- Tubes où la voiture reste la tête en bas longtemps avant de se remettre à l'endroit.
- Chaque nouvel élément se coche ou se décoche dans les animations du circuit du salon.

### Biomes
- Côte, Neige et Néon restent, avec en plus des congères au bord des routes de Neige et beaucoup d'anneaux en Néon.
- Désert, Forêt, Volcan et Bonbons sont remplacés par cinq biomes qui changent vraiment la façon de piloter.
- Mégapole, des tubes où l'on roule la tête à l'envers, des voies rapides surélevées et des tunnels, avec des tours en décor. Sur certains circuits plus d'un tiers du parcours se fait la tête en bas.
- Jungle, des pistes de terre et des embranchements partout, des tunnels de verdure, des temples et des bambous.
- Usine, la route bouge, vagues et plateaux qui basculent, avec cheminées, grues et conteneurs.
- Fête foraine, montagnes russes, routes qui se croisent sur deux niveaux et grands plongeons, sous les grandes roues et les chapiteaux.
- Dunes, presque aucun mur, de longs bas-côtés de sable, des crêtes et du vent.
- Mégapole, Jungle, Usine et Fête foraine ont chacun un élément signature placé à coup sûr sur leurs circuits, tube, embranchement, route qui bouge et croisement.

### Robots
- Les robots choisissent leur voie à chaque embranchement. Les meilleurs essaient les deux pendant leur réglage et gardent la plus rapide, les débutants choisissent un peu au hasard.
- Les robots de haut niveau ont des jours sans. Un Prodige sur six environ roule moins vite, fait plus d'erreurs et commet une vraie faute de pilotage. Ils ont aussi parfois des jours de grâce.
- Le temps de l'auteur n'est jamais calculé un jour sans.

### Salon
- On peut maintenant jouer à huit, donc avec sept robots. Le salon s'arrêtait à six.
- Le salon retient le dernier niveau de robot choisi, il n'y a plus à le resélectionner pour chaque robot. Ce réglage vaut pour tous les jeux.

### Interface
- Pendant le garage la caméra survole tout le circuit.
- Au départ, cinq feux rouges s'allument un à un puis passent au vert, et la caméra descend en douceur derrière la voiture.
- Nouveau tableau de bord, position en course et point de contrôle en haut, vitesse, paliers de dérapage, jauge de turbo, aspiration et batterie du Volt en bas.
- La barre d'espace fait regarder derrière soi tant qu'elle est enfoncée, comme un rétroviseur. Un bouton fait la même chose sur téléphone, et le bouton L1 à la manette.
- En chrono, une fois sa course finie ou abandonnée, on suit la caméra des pilotes encore en piste. Les flèches gauche et droite changent de pilote.
- À la fin de la partie, chaque course peut être revue en replay avec le meilleur passage de chaque pilote, en caméra poursuite ou en caméra télé posée au bord du circuit, en vitesse normale, double ou ralentie.

### Fichiers à déposer pour cette archive
- Le dossier zoomalou en entier.
- Le dossier common en entier, pour la mémoire du niveau des robots dans le salon.
- Le fichier README.md.

### Limites connues
- Tout a été testé avec des robots, des clients simulés et un navigateur de test, pas avec de vrais joueurs sur plusieurs appareils.
- Les dégâts visibles et le mode survie n'ont pas été faits, comme convenu, tant que les graphismes ne sont pas plus beaux.
- Les sons des moteurs sont synthétisés par le navigateur, ils n'ont pas pu être écoutés pendant les tests.
- Les replays gardent le meilleur passage de chaque pilote, pas toute la course de chacun.

## Trente-sixième mise à jour, Zoomalou, éditeur de circuit, survie et course à étapes

### Éditeur de circuit à la souris
- Dans le salon, l'hôte a un bouton Dessiner mon circuit. On trace la route d'un seul trait sur une carte, du départ à l'arrivée, à la souris ou au doigt. On peut reprendre le trait depuis son bout, annuler le dernier trait ou tout effacer.
- Trois tailles de carte, 500 m, 900 m ou 1,4 km de côté. La longueur et la durée de conduite s'affichent pendant qu'on dessine.
- Le jeu lisse le dessin, arrondit les virages trop secs pour qu'ils restent prenables, ajoute le relief, puis pose tout seul les éléments là où ils ont leur place, sauts et ponts sur les lignes droites, côtes, tunnels, obstacles, embranchements, routes qui bougent, et des virages relevés dans les longues courbes.
- Quand le trait se recoupe, le croisement devient au choix un pont qui passe au-dessus ou un carrefour à niveau. Si deux croisements tombent au même endroit, le second devient un carrefour.
- Les endroits impossibles sont entourés en rouge avec une explication, deux routes qui se frôlent sans se croiser, un croisement trop rasant, trop près du départ, ou un circuit trop long ou trop court. Le bouton Jouer ce circuit ne s'active que quand tout est bon.
- On peut donner un nom au circuit. Il sert pour toutes les courses de la partie, seul le biome peut changer. Un bouton permet de revenir aux circuits au hasard.

### Nouveaux éléments de circuit
- Virages relevés. De grandes courbes inclinées vers l'intérieur, comme sur un anneau de vitesse. La voiture y tourne plus fort et glisse moins, on les prend bien plus vite qu'un virage plat. La voiture penche avec la route.
- Carrefours à niveau. La route fait un grand tour et recoupe son propre passage à la même hauteur, sans mur au milieu et avec des hachures jaunes au sol. En chrono contact, les voitures qui arrivent sur le côté peuvent se percuter.
- Raccourcis par les airs. La route fait un grand détour en forme d'Ω et un tremplin jaune et noir, d'un seul côté de la route et annoncé par un panneau, permet de couper tout droit par-dessus. Il faut arriver vite et bien droit. Trop lent ou de travers, la voiture tombe dans le détour et revient au point de contrôle. Le saut est calculé pour que la voiture la plus lente puisse passer avec un bon élan. Sur la mini carte, une ligne pointillée jaune le montre.
- Les trois se cochent ou se décochent dans les animations du circuit. Mégapole a beaucoup de virages relevés, Usine et Mégapole des carrefours, Dunes, Néon et Jungle des raccourcis.
- Les robots savent prendre les virages relevés plus vite, choisissent de sauter ou non, s'alignent sur l'axe du tremplin, et ne retentent pas un raccourci qu'ils viennent de rater.

### Mode survie
- Nouvelle option Survie en chrono fantôme et en chrono contact. À chaque point de contrôle, le dernier à le franchir est éliminé.
- Quand il reste peu de points de contrôle pour beaucoup de pilotes, plusieurs sortent d'un coup, pour qu'il ne reste qu'un vainqueur à l'arrivée.
- Les circuits sont au moins longs en survie, pour laisser le temps de remonter.
- Le tableau de bord indique combien de pilotes sont encore en course et où aura lieu la prochaine élimination. Un pilote éliminé suit les autres avec la caméra.
- Le classement suit l'ordre d'élimination et les points suivent ce classement.

### Course à étapes
- Nouveau format Course à étapes en chrono fantôme et en chrono contact, de trois à cinq étapes.
- Chaque étape a son profil, plaine plate et rapide, montagne pleine de relief, étape folle bourrée d'éléments, et une étape reine plus longue et plus dure pour finir.
- Une étape sur deux, la voiture est imposée à tout le monde, tirée au sort. Les autres, chacun choisit la sienne.
- Le classement général additionne les temps de toutes les étapes. Son premier porte le maillot jaune 🟡, visible dans le tableau des pilotes et à la fin de chaque étape.

### Fichiers à déposer pour cette archive
- Le dossier zoomalou en entier.
- Le fichier README.md.

### Limites connues
- Tout a été testé avec des robots, des clients simulés et un navigateur de test, pas avec de vrais joueurs sur plusieurs appareils.
- En survie, la position des joueurs humains vient de leur navigateur, comme l'affichage des autres voitures.
- Un circuit dessiné garde ses croisements à plat autour du point de croisement, le relief n'y revient qu'un peu plus loin.


## Trente-septième mise à jour, le design de Zoomalou

Cette archive contient tout le gameplay de la trente-sixième mise à jour plus un gros passage sur le design. Les modèles 3D viennent de Kenney, en licence libre, et sont recolorés pour s'accorder à chaque biome.

### Voitures et décor
- Les voitures sont maintenant de vrais modèles 3D, berline, sportive, SUV, monospace, camion, bolide futuriste. Chacune prend la couleur choisie par le joueur.
- Le bord de piste est décoré de tribunes, bannières, panneaux, lampadaires, drapeaux à damier, arbres, palmiers, cactus et rochers selon le biome.
- Si un modèle ne se charge pas, le jeu retombe sur les anciennes formes simples, rien ne casse.

### Retours visuels
- Les traces de pneus restent sur la route quand on dérape ou freine fort.
- Des étincelles jaillissent aux chocs et aux atterrissages.
- Le nuage de poussière sur la terre et le sable a été gardé petit, léger et transparent, pour ne jamais cacher la route.
- La caméra penche légèrement dans les virages, et un flou de vitesse léger apparaît en pleine accélération.
- Une lueur douce (bloom) donne du relief aux néons et aux phares. Elle se coupe seule en qualité basse ou en mode compatibilité.

### Garage et podium
- Le garage présente la voiture sur un plateau qui tourne, en 3D.
- À la fin d'une course, le podium est en 3D avec les trois premiers. Un bouton permet de le revoir depuis les résultats.
- Les temps intermédiaires s'affichent en course.

### Sons
- Vrais sons de moteur dont la hauteur suit la vitesse, dérapage et impact, à la place des sons synthétiques.

### Corrections après essais
- Tunnels, la grosse tache pâle à l'entrée venait de la butte de terre posée au dessus. Elle est remplacée par une enveloppe fine qui épouse la voûte et s'amincit aux deux bouts. La voûte ne projette plus d'ombre sur la route avant l'entrée.
- Virages relevés, la voiture ne décolle plus quand elle glisse vers l'intérieur à grande vitesse, ce qui lui faisait perdre sa direction. La route penchée aide aussi un peu à garder le cap.
- Plus aucun décor n'est posé le long des virages relevés, pour ne pas passer à travers le bord relevé de la route.
- Manette, la zone morte du joystick est plus large, pour qu'un joystick usé ne fasse plus partir la voiture tout seul sur le côté.
- Garage, la liste des voitures garde sa position quand on la fait défiler puis qu'on choisit une voiture, au lieu de revenir à gauche.
- Pilote bloqué, si un pilote ou un robot rate cinq fois de suite le même point de contrôle, ou reste cinquante secondes sans gagner de terrain, il est considéré comme ayant abandonné. On n'attend plus la fin du temps de course. Il reçoit une pénalité de quinze secondes ajoutée au temps du dernier pour le classement cumulé, au lieu de cinq avant. Un message dans le chat prévient les autres. Cela vaut en chrono fantôme et en chrono contact.

### Fichiers à déposer pour cette archive
- Le dossier zoomalou en entier, avec son sous-dossier public/assets.
- Le fichier README.md.

### Limites connues
- Les sons n'ont pas été écoutés, seulement vérifiés techniquement. Leur volume est peut-être à régler.
- La fluidité a été testée dans un navigateur de test, pas sur un vrai téléphone. Sur un appareil modeste, choisir la qualité basse coupe la lueur et le flou.
- Certains changements sont discrets et difficiles à voir sur une capture, il faut jouer pour les juger.
- Le dossier public/assets contient une cinquantaine de fichiers, vérifie qu'ils passent bien dans le dépôt.


## Trente-huitième mise à jour, plus de minuteurs et Cristal Tordu simplifié

### Cristal Tordu
- L'Extralucide reçoit un seul dilemme par tour. Qu'il ait un rapport avec son mot ou non, il doit se débrouiller.
- Il a un joker par manche. Une fois, il peut se défausser de son dilemme et en recevoir un nouveau tiré au hasard. Tous les modes en donnent un, sauf Expert.
- Les anciens choix « les deux » et « aucun », la main de plusieurs dilemmes et le relancer sont supprimés. Les événements dilemme bonus et sablier le sont aussi.
- Les enquêteurs éliminent autant de mots qu'ils veulent à chaque dilemme, il n'y a plus de limite par tour. Les robots gardent leur mesure habituelle.
- Plus aucun minuteur, ni pour choisir le côté du dilemme, ni pour marquer les mots, ni pour le vote final. Le réglage du temps de discussion a disparu. Après chaque dilemme et chaque manche, chacun appuie sur un bouton pour continuer, et l'hôte peut forcer la suite si quelqu'un est parti.

### Main Morte
- Plus aucune limite de temps pour lire les règles, choisir ses cartes et ses pactes, ni lire les résultats. Il n'y a plus de lecture obligatoire minimale. On passe quand tout le monde a appuyé sur prêt, et l'hôte garde son bouton pour passer.
- Les épreuves elles-mêmes gardent leur chronomètre, puisque c'est leur principe.
- Le pied de page avec le bouton prêt est plus fin, la bulle de chat ne le cache plus sur téléphone, et en paysage les cartes et les pactes s'affichent côte à côte pour que les règles gardent presque tout l'écran.

### Zoomalou
- Quand la longueur des circuits est tirée au sort, tous les formats sortent maintenant, y compris très long et géant. Avant, seuls court, moyen et long pouvaient sortir.
- Un pilote ou un robot bloqué est déclaré abandon, avec quinze secondes de pénalité, au lieu d'être attendu jusqu'à la fin.

### Fichiers à déposer pour cette archive
- Les dossiers zoomalou, sucre-ou-sale et hands-over en entier.
- Le fichier README.md.

### Limites connues
- Je n'ai pas pu tester avec de vrais joueurs humains à plusieurs. Les essais ont été faits avec des robots et des clients simulés.
- Si un joueur humain s'absente sans se déconnecter, les autres attendent, l'hôte doit alors forcer la suite.


## Trente-neuvième mise à jour, Zoomalou affiné, Cristal Tordu et grande refonte de Richissime Destiny

Pour installer cette version, glisse les dossiers zoomalou, sucre-ou-sale, richissime, gaeboub-up, goliathicus, pagaille, le fichier README.md et rien d'autre. Aucun fichier n'est à supprimer dans le dépôt.

### Zoomalou
- La course à étapes et la survie sont retirées de l'écran des réglages. Le réglage du temps pour se lancer est supprimé lui aussi, le temps s'adapte toujours au circuit.
- Les voitures Rallye-Pote et Bouboule sont retirées. Il reste huit voitures.
- À chaque course, les pilotes partent d'une place différente de la grille, tirée au hasard. Le premier arrivé dans le salon n'est plus toujours à gauche.
- Nouveau réglage, départ au feu vert, pour les modes chrono et contact. Il faut appuyer sur l'accélérateur juste après le vert et pas avant. Dans les dix premiers centièmes de seconde, on gagne un gros turbo. Un peu plus tard, un petit turbo. Si on tient la touche avant le vert, le moteur cale un instant. Les pilotes automatiques ont un départ plus ou moins bon selon leur niveau, et le serveur vérifie ce départ comme le reste de la course.
- Les bas-côtés de sable, d'herbe et de neige freinent moins fort. On perd encore de la vitesse en y entrant, mais on en ressort beaucoup plus vite.
- Les pilotes automatiques en mode contact réagissent maintenant à la course. Ils bloquent la trajectoire d'un adversaire qui les suit de près, évitent de percuter celui qui les précède, et quand ils sont touchés ils perdent le contrôle un instant, se décalent et reprennent moins bien leur trajectoire. Un choc coûte donc aussi du temps au pilote automatique. En test avec six pilotes automatiques, les chocs ont baissé d'environ un sixième et les temps ont augmenté d'environ cinq pour cent.

### Cristal Tordu
- Les dilemmes trop proches ont été retirés, par exemple deux boissons presque identiques ou deux objets quasi interchangeables. Une quarantaine de nouveaux dilemmes ont été ajoutés, avec de vraies oppositions, comme être riche et seul contre être pauvre et entouré, ou une vie courte et intense contre une vie longue et tranquille.
- Les cases barrées sont bien plus visibles. Fond sombre, bordure rouge, grande croix rouge et texte barré. Les cases barrées au dilemme précédent clignotent en rouge.

### Sur tout le site
- Les mentions de jeux existants ont été retirées des textes, des descriptions et du README. Les noms de dossiers techniques restent identiques pour ne pas casser les adresses.

### Richissime Destiny
- Bug des impôts et du train de vie corrigé. Le niveau de vie suivait le dernier salaire touché pour toute la vie, même sans travail. Il redescend maintenant quand on ne travaille plus, quand on étudie ou quand on est en prison. Les charges sur la fortune sont aussi un peu allégées.
- Le mode cinq ans par cinq ans devient trois ans par trois ans. Une année de choix, deux années qui se jouent seules avec plus de scènes, un bilan plus détaillé, et toujours les décisions clés demandées au joueur.
- Les dons de naissance ont chacun leurs propres choix de vie, par exemple déposer un brevet pour le petit génie, une couverture de magazine pour le beau gosse, un ultra-trail pour la santé de fer, se trouver au bon endroit au bon moment pour l'ange gardien, réunir la famille pour le fonds fiduciaire et négocier un contrat pour la grande gueule.
- Les rêves de gloire dépendent de tes vraies statistiques. Casting de star, mannequinat, tests de sport pro, concours de grande école, élection locale et stand-up sont proposés à tous, mais le jeu te dit clairement quand tu n'as pas le physique, le niveau ou le talent, et récompense vraiment ceux qui l'ont.
- Les métiers proposés sont plus cohérents. Un métier sans aucun lien avec ta formation, tes centres d'intérêt ou ton passé est proposé beaucoup moins souvent, sauf besoin d'argent. Six nouveaux métiers apparaissent, chasseur de têtes, négociateur de crise, restaurateur d'œuvres d'art, secours en montagne, coach de vie et dresseur d'animaux de cinéma.
- Les échos du passé. Des années plus tard, ton ancien métier, un ami d'enfance, un vieux rival, ton casier, une fortune perdue, une ruine surmontée ou un enfant devenu adulte reviennent dans ta vie, avec une vraie conséquence. Ils n'arrivent que tous les sept ans environ, pour rester des surprises.
- L'argent se gère aussi de façon active. Acheter, rénover et revendre un logement, devenir investisseur chez un jeune entrepreneur, tenir une boutique en ligne, ou apprendre vraiment à lire les marchés, ce qui réduit un peu les secousses de tes placements. Le résultat dépend de ton intelligence, de ta prudence et de ton expérience plus que de la chance.
- Nouvelles interactions entre joueurs. Partie de blackjack proposée bien plus souvent, partie de poker, investissement à deux, débat public, soirée cuisine et service rendu. Le blackjack apparaît dans environ une année sur trois dans les propositions.
- Les joueurs automatiques acceptent la paix plus volontiers. La rancune s'use et chaque refus rend l'acceptation suivante plus probable, un caractère bon ou honnête pardonne plus vite. La rivalité retombe aussi un peu plus vite d'une année à l'autre.

### Limites connues
- Le mode trois ans par trois ans a été testé en simulation avec des joueurs automatiques uniquement, pas en partie à plusieurs humains.
- Les nouvelles interactions entre joueurs ont été testées par simulation, la partie de blackjack avec de vrais humains n'a pas été rejouée à l'écran.
- L'équilibre de la fortune a changé avec la correction du train de vie. Si les parties te semblent trop faciles, dis-le moi et j'ajusterai.

## Quarantième mise à jour, deux nouveaux jeux 3D, Bouskaille et Vertigogo

Deux nouveaux dossiers à la racine, bouskaille et vertigogo, chacun avec son game.json, son server.js et son dossier public. Ils sont indépendants l'un de l'autre et des autres jeux, et ils utilisent le salon commun (codes de salon, bots, réglages, reconnexion, revanche). Aucun fichier commun n'a été modifié. Seuls deux logos s'ajoutent dans public/logos.

### Bouskaille, 2 à 8 joueurs
- Un jeu de bousculade en arène. ZQSD ou WASD pour bouger, Espace pour une impulsion (un appui bref) ou une charge (appui prolongé). Les collisions et les éliminations sont calculées par le serveur, donc tout le monde voit la même chose.
- Sept arènes avec des pièges annoncés avant d'agir. Plateau, Usine (tapis roulants), Manège, Sections, Île, Nuages et Flottante. Chaque arène peut être générée à partir d'une graine, et un vérificateur refuse toute arène injouable (testé sur 2100 générations).
- Modes chacun pour soi, équipes, points et autres variantes, en plusieurs manches avec un classement général et un podium animé à la fin.
- Personnages animés, accessoires et traînées au choix, sans aucun effet sur le jeu. Aperçu directement dans le salon.
- Réglages de qualité, volume et sensibilité. Sons et ambiances générés dans le navigateur.

### Vertigogo, 2 à 8 joueurs
- Une tour à escalader faite de mondes empilés. Voir la quarante et unième mise à jour pour les huit mondes actuels. Court, moyen ou long, soit quatre, six ou huit mondes.
- Saut à hauteur variable (plus on reste appuyé, plus on saute haut), contrôle en l'air, accroche aux rebords, hissage, glissade latérale en restant accroché. Personne ne peut pousser personne.
- Plateformes mobiles, dalles qui s'effritent, ressorts, glace et barres balayeuses. Un anneau au sol montre où l'on va atterrir.
- Les parcours viennent d'une graine. Le serveur vérifie qu'un pilote automatique, qui joue avec la vraie physique, peut les finir, sinon il en génère un autre. Les chutes sont donc toujours justes.
- Modes classique (pas de drapeaux, seuls des filets au début de chaque zone), points de passage, contre la montre (cinq secondes de pénalité par chute) et parcours du jour, identique pour tous les joueurs du même jour.
- Classement en direct par hauteur, jauge d'altitude avec la position de chaque joueur, caméra à la troisième personne qui évite les murs, fin de course avec tableau, revanche.
- Les bots ont quatre niveaux. Ils utilisent le même pilote automatique que la vérification des parcours.

### Ressources et licences
- Personnages animés de KayKit Adventurers, licence CC0, pour les deux jeux. Décor de Kenney, licence CC0, pour Bouskaille seulement. Les décors de Vertigogo, les textures, les effets et les sons sont créés par le code. Les détails sont dans bouskaille/public/assets/CREDITS.txt et vertigogo/public/assets/CREDITS.txt.

### Ce qu'il faut déposer sur GitHub
- Les dossiers bouskaille et vertigogo (chacun sous les 100 fichiers par dossier), les deux logos bouskaille.svg et vertigogo.svg dans public/logos, et le README.md. Il n'y a rien à supprimer.

### Limites connues
- Les tests ont été faits avec des bots, des échanges réseau simulés et un Chromium sans carte graphique, pas sur de vrais appareils ni avec des humains. La fluidité réelle sur ton ordinateur et ton téléphone reste à confirmer.
- Seules les bibliothèques d'objets accessibles depuis le serveur de travail ont pu être utilisées (KayKit et Kenney). Les autres sites de modèles 3D étaient inaccessibles, d'où des décors de Vertigogo dessinés par le code.
- Bouskaille utilise une prédiction douce côté joueur, un léger décalage est possible avec une mauvaise connexion. Le choix du vainqueur en chacun pour soi peut être serré.
- Dans Vertigogo, les dalles qui s'effritent sont calculées chez chaque joueur. Il n'y a pas d'échelles. Le classement du jour est gardé en mémoire et repart à zéro quand le serveur redémarre. L'animation d'accroche est une pose simple.

## Quarante et unième mise à jour, Vertigogo refait, Pétard Mouillé en 3D, Bouskaille en vue subjective

### Vertigogo
- Le parcours ne tourne plus autour de blocs. On grimpe sur des objets du quotidien devenus immenses, avec une forme de collision propre à chacun. Un arbre a un tronc très fin et des branches plus larges, une voiture a un capot, un toit et un coffre, un canapé a un dossier et des accoudoirs, une casserole a un rebord. Il faut viser la bonne partie, donc les zones d'atterrissage et la taille des sauts changent tout le temps.
- Huit mondes. Le jardin (pins, arbres, rochers, champignons, bûches), la rue (taxis, voitures de police, bancs, bornes, poteaux, bennes), le chantier (palettes, caisses, tonneaux, poutres), la maison géante (chaises, tables, canapés, lit, commode, armoire), la cuisine géante (fourneau, frigo, casserole, bocaux, assiettes, tapis roulant), les toits (immeubles de hauteurs croissantes, château d'eau), le cimetière (arbres morts, citrouilles, tombes, cercueil, sanctuaire) et les nuages. Une partie courte, moyenne ou longue en utilise quatre, six ou huit.
- Plus de mécaniques. Des trampolines qui projettent sur un plateau en hauteur, un lit dont une moitié rebondit, des champignons rouges et des nuages rebondissants, des tapis roulants dans la cuisine, des perches très fines à viser avec précision, en plus des plateformes mobiles, des dalles qui s'effritent, de la glace et des barres balayeuses. Le même type de passage ne revient jamais deux fois de suite.
- Textures entièrement refaites, dessinées par le code. Herbe fleurie, bitume avec marquages, contreplaqué, parquet, carrelage, tuiles, pierre moussue et nuages, avec un bord plus clair pour bien voir le rebord. Chaque monde a son ciel, sa lumière et des îlots flottants en décor avec de vrais objets 3D.
- Caméra. Les touches G et H la font tourner à gauche et à droite, R la monte et F la descend. D reste le déplacement vers la droite, c'est pour cela que la rotation à gauche et à droite est sur G et H. Ces touches sont rappelées en bas à gauche au début de la partie. Le retour au dernier drapeau passe de R à T.
- Les parcours restent générés à partir d'une graine et vérifiés par le pilote automatique, qui essaie jusqu'à douze variantes avant d'en accepter une.

### Pétard Mouillé
- Les décors étaient trop pauvres pour que le jeu soit agréable. Chaque biome a maintenant de vrais modèles 3D (arbres, rochers, maisons, tentes, ponts, citrouilles, lanternes, bâtiments de ville) répartis le long des rives, de la verdure sur les berges, une eau plus lisible et des couleurs plus riches. L'équipage des bateaux est composé de vrais personnages animés qui pagaient et réagissent aux chocs.
- La caméra ne passe plus sous l'eau dans les descentes de cascade.
- Si les modèles ne chargent pas, le jeu retombe sur les formes simples d'avant.

### Bouskaille
- Un saut avec la touche Maj ou E. Une vue à la première personne avec la touche V, ou avec la case dans le salon.
- Les flèches de choix du personnage dans le salon sont plus grandes et plus visibles, dans Bouskaille comme dans Vertigogo.
- Les accessoires comme le haut-de-forme se posent maintenant correctement sur les personnages qui ont une capuche.

### Ce qu'il faut déposer sur GitHub
- Les dossiers bouskaille, vertigogo et fart-together, et le fichier README.md. Chaque dossier reste sous les 100 fichiers (31, 23 et 22). Il n'y a rien à supprimer, mais si GitHub te propose de remplacer des fichiers, accepte.

### Limites connues
- Tout a été testé avec un Chromium sans carte graphique, des bots et des échanges réseau simulés, pas sur de vrais appareils. La fluidité réelle de Vertigogo, qui affiche maintenant plusieurs centaines d'objets, reste à confirmer sur ton ordinateur et surtout sur téléphone. Si c'est lent, passe la qualité sur moyenne ou basse dans les réglages.
- Les objets viennent des bibliothèques gratuites KayKit et Kenney accessibles depuis le serveur de travail. Les formes de collision sont des boîtes ajustées à la main, elles suivent les objets de près mais pas au millimètre, surtout sur les objets ronds comme les citrouilles et les nuages.
- Environ un parcours sur quatre est refusé par le pilote automatique à la première tentative, le serveur en génère alors un autre sans que tu le voies. Le pilote ne saute pas aussi bien qu'un humain, un passage jugé trop dur pour lui peut rester faisable à la main.
- La vue à la première personne de Bouskaille n'a pas de vue arrière.

## Quarante-deuxième mise à jour, audit visuel de tous les jeux

### La méthode
Chaque jeu a été regardé seul, accueil, salon et partie. Le but n'était pas de mettre de la 3D partout. Là où le jeu est déjà bien dessiné en 2D ou en 3D, rien n'a été touché dans la partie. Là où l'identité manquait, un travail ciblé a été fait.

### Un visuel d'accueil pour douze jeux
- Chaque jeu a maintenant une image d'accueil rendue en 3D, avec un décor propre à son univers. Une arène de bagarre pour Bouskaille, une pile d'objets géants avec un grimpeur pour Vertigogo, une voiture de course sur sa grille pour Zoomalou, un green avec drapeau pour Golfouille, des gemmes et une lanterne pour Mine de Rien, une boule de cristal pour Cristal Tordu, un gant et des cartes pour Main Morte, un podium et des bulles pour Mauvaises Langues, une bouée sur l'eau pour Pétard Mouillé, des pions à chapeaux et des confettis pour Pagaille Party, un petit quartier avec dés et pièces pour Gaeboub-up, un haut-de-forme et des pièces pour Richissime Destiny.
- Ce sont des images fixes légères, de 13 à 40 Ko chacune, rendues à partir des modèles libres déjà présents dans le projet. Elles ne coûtent rien en performance pendant la partie. Elles flottent doucement, sauf si l'appareil demande de réduire les animations.
- Sur ordinateur l'image est grande à côté du formulaire. Sur téléphone elle devient une bande compacte, le formulaire reste visible sans faire défiler.
- Pour les jeux du kit commun, l'image se déclare avec une seule ligne dans la configuration du jeu. Si le fichier manque, l'accueil retombe sur l'ancien emblème.

### Mine de Rien
- Plateau refait en 2D, sans 3D, pour garder une lecture parfaite. Cadre en pierre avec un grain de roche, cases en ardoise avec un léger relief, lanternes aux deux coins du haut, grappes de cristaux aux deux coins du bas, stalactites en haut de l'écran et lueur chaude en bas.
- Les pierres ont une facette plus claire pour mieux briller. La diagonale blanche, qui sert de miroir, reste exactement aussi visible qu'avant.

### Gaeboub-up
- Les noms de cases ne se coupent plus au milieu des mots (Latina Chargée, Voltaire, Aéroport, Haussmann). Les cases du haut et du bas ont une écriture un peu plus petite et la césure se fait proprement.
- Les pions ont un reflet pour paraître en relief. Le centre du plateau reste volontairement sobre.
- L'accueil, qui était nu, reçoit son image de quartier.

### Richissime Destiny
- L'image remplace la rangée d'emojis de l'accueil. Elle est intégrée directement dans la feuille de style, sans fichier à part, pour que le dossier richissime reste à 99 fichiers. Elle est rendue à partir de formes modélisées par le code, rien d'emprunté. Le titre ne se superpose plus sur téléphone, son ombre est réduite sur les petits écrans.

### Ce qui n'a pas été touché, et pourquoi
- Dans la partie de Golfouille, Zoomalou, Cristal Tordu, Main Morte et Mauvaises Langues. Leur direction artistique tient déjà, elle est cohérente avec le jeu et lisible. Ajouter des éléments les aurait alourdis.
- Goliathicus. Son accueil est déjà une vraie scène illustrée avec un château, et son plateau fonctionne. Seul son visuel n'a pas été ajouté, il aurait fait doublon.
- Les mini-jeux de Pagaille Party gardent leurs personnages ronds avec chapeaux, c'est leur identité.

### Vertigogo, caméra qui suit ta direction
- La caméra ne reste plus figée vers le nord. Elle tourne doucement vers la direction où tu veux aller. Si tu pars un tout petit peu vers la gauche, la caméra glisse un peu vers la gauche, et plus tu t'écartes de l'axe, plus elle tourne vite. Avancer tout droit ne la bouge pas, et reculer ne la retourne pas.
- Dès que tu touches toi-même à la caméra, avec la souris, le doigt ou les touches G et H, elle te laisse la main pendant une courte seconde avant de reprendre son suivi.
- C'est activé par défaut. Une case dans le menu, La caméra suit ma direction, permet de la couper et de retrouver la caméra libre d'avant.

### Pagaille Party
- Les arbres, les pins et les rochers des mini-jeux (Course des fous, Bombe en voiture, La ruée) sont maintenant de vrais petits modèles 3D du Nature Kit de Kenney, en licence CC0. Leurs couleurs sont celles de la palette de Pagaille Party, donc ils s'accordent aux formes rondes du reste. Six fichiers légers de 5 à 14 Ko, dans le dossier assets/deco.
- Si les modèles ne chargent pas, ou en mode compatibilité, les anciennes formes simples restent affichées.

### Bouskaille, première personne en réglage du salon
- La vue à la première personne n'est plus un choix de chaque joueur. C'est un réglage du salon, Vue à la première personne pour tous, que l'hôte active dans la rubrique La partie. S'il est activé, tout le monde joue à hauteur de yeux. La touche V et les cases du menu et du salon ont disparu.
- La caméra suit la direction où tu vas, comme dans Vertigogo. Avancer tout droit ne la bouge pas, aller sur le côté la fait tourner vers ce côté, reculer ne la retourne pas. Dès que tu tournes toi-même avec la souris, le doigt ou les flèches, elle te laisse la main une courte seconde.
- Le bloc de personnalisation du salon (personnage, accessoire, effet) ne déborde plus de sa carte quand l'écran est étroit.

### Ce qu'il faut déposer sur GitHub
- Les dossiers bouskaille, fart-together, vertigogo, zoomalou, golfouille, orapa-mine, sucre-ou-sale, hands-over, mauvaises-langues, pagaille, gaeboub-up, richissime et common, et le fichier README.md. Rien à supprimer. Si GitHub propose de remplacer des fichiers, accepte.

### Limites connues
- Tout a été testé avec un Chromium sans carte graphique, pas sur de vrais appareils.
- Les visuels d'accueil sont des images fixes, pas des scènes 3D vivantes. C'est un choix pour ne rien coûter en fluidité.

## Quarante-troisième mise à jour, Vertigogo débloqué et nouvelles touches

### Vertigogo ne bougeait plus après la présentation du terrain
- La cause venait de la caméra automatique ajoutée juste avant. Son réglage portait le même nom qu'un outil interne de test du pilote automatique, donc à chaque image le jeu essayait de lancer ce pilote, échouait, et ne déplaçait plus le personnage. L'image restait figée sur le départ.
- Le réglage a maintenant son propre nom. Testé en partie, le personnage avance dès la fin du compte à rebours et la caméra suit toujours la direction.
- Pour les prochaines fois, la première erreur d'affichage 3D est aussi écrite dans la console du navigateur, ce qui permet de la retrouver tout de suite.

### Les touches, dans Vertigogo et dans Bouskaille
- Les flèches du clavier servent uniquement à se déplacer, jamais à tourner la caméra. ZQSD et WASD marchent toujours aussi.
- La caméra se tourne avec F pour regarder à gauche, H pour regarder à droite, T pour regarder vers le haut et G pour regarder vers le bas. La souris marche toujours.
- Dans Vertigogo, le retour au dernier drapeau passe de T à R, puisque T sert maintenant à la caméra. C remet la caméra derrière le personnage.
- Dans Bouskaille, ces touches de caméra servent en vue à la première personne. En vue normale, la caméra de l'arène reste fixe comme avant.

### Ce qu'il faut déposer sur GitHub
- Les dossiers vertigogo, bouskaille et common, et le fichier README.md. Rien à supprimer.

## Quarante-quatrième mise à jour, lot 1 de la grande refonte

### Pétard Mouillé retiré
- Le jeu est supprimé du site. Son idée de bouée partagée reviendra plus tard sous forme de mini-jeu court dans Pagaille Party.

### Zoomalou, sensations de pilotage
- La caméra recule et s'abaisse un peu quand la vitesse monte, et prend un petit recul au déclenchement d'un turbo.
- La carrosserie se cabre à l'accélération et plonge au freinage. À l'atterrissage d'un saut, la voiture s'écrase un instant sur ses suspensions avec un nuage de poussière et une petite secousse.
- Au turbo et à très haute vitesse, de fines lignes blanches filent autour de l'écran.
- Le flou de vitesse, les traces de pneus, la fumée, les étincelles et les sons de moteur, de dérapage et de choc existaient déjà, ils sont gardés.

### Zoomalou, pilotes Prodige plus forts
- Le Prodige cherche beaucoup plus longtemps son réglage avant chaque course, il sait maintenant tenir des dérapages pour gagner des turbos, il prend un peu plus de risques en virage et il ne commet plus de grosse faute de pilotage. Ses jours sans existent encore mais sont rares et légers.
- Sur trente-deux circuits de test avec quatre voitures, il est en moyenne environ 5 % plus rapide qu'avant. Les autres niveaux ne changent pas.

### Vertigogo, commandes
- Flèche haut pour avancer et flèche bas pour reculer, toujours dans la direction de la caméra. Les flèches gauche et droite font tourner la caméra et le personnage ensemble.
- Q et D (ou A et D) font un pas de côté. F, H, T et G regardent autour sans tourner le personnage, la souris aussi.
- La caméra automatique est retirée, elle n'a plus de sens avec ce schéma.

### Vertigogo, collisions, caméra et saut
- Les sapins sont refaits en étages de feuillage à dessus plat, chacun exactement à la taille de sa zone d'atterrissage. Plus de pied qui disparaît dans le feuillage ni de blocage contre une branche invisible.
- Les grands arbres ne laissent plus pendre de feuillage dans la tête du joueur posé sur une branche plus basse, et leur couronne est remontée.
- Tout objet qui passe entre la caméra et le personnage devient transparent, le personnage reste toujours visible.
- Une ombre ronde est toujours posée sous le personnage pour juger l'atterrissage, et le marqueur de chute est plus net.
- Un peu plus de contrôle en l'air. Le personnage s'écrase brièvement à l'atterrissage. La marge de saut au bord d'un rebord et le saut mémorisé existaient déjà.

### Ce qu'il faut faire sur GitHub
- Supprimer le dossier fart-together.
- Déposer les dossiers vertigogo et zoomalou, et le fichier README.md.

## Quarante-cinquième mise à jour, lot 2 de la grande refonte

### Golfouille, tir au lance-pierre
- On clique sur sa balle (ou on pose le doigt dessus), on tire vers l'arrière et on lâche. Plus on tire loin, plus on tape fort, et le côté vers lequel on tire envoie la balle de l'autre côté. Un élastique coloré relie la balle au doigt, du vert pour un petit coup au rouge pour un coup plein, avec le pourcentage affiché.
- Pendant le tirage, l'arc et le cercle d'arrivée suivent en direct, et la caméra reste immobile pour viser tranquillement. Clic droit ou Échap annule le tir.
- Le choix du club reste à côté. Il règle la hauteur et la portée maximale.
- L'ancienne façon de viser reste possible, toucher le terrain puis appuyer sur Taper ou sur espace. Le tutoriel est réécrit et s'affiche une fois de plus pour tout le monde.

### Goliathicus, grand duel au centre
- À chaque combat, les deux pièces quittent le plateau, grossissent face à face au centre de l'écran, se retournent pour montrer leur force et s'entrechoquent dans un éclair, avec le verdict écrit en dessous.
- Le perdant disparaît à sa façon. La tarte s'écrase, le dragon et le phénix flambent, le golem et le troll s'effritent, le fantôme et le reflet s'évaporent, l'escargot fond, le bouffon tourbillonne, l'œuf se fêle, et une explosion souffle tout. Les autres pièces se font croquer.
- Ensuite la case du combat clignote pour que tout le monde la repère. Le tout dure moins de deux secondes et suit le mode lent.
- Une petite bulle au survol de chaque pièce donne sa force, son propriétaire et son pouvoir, sans quitter le plateau des yeux. Sur téléphone, la fiche habituelle reste à sa place.
- Les pièces adverses déjà révélées restaient déjà visibles sur le plateau. Je n'ai pas ajouté de mémoire en plus, elle aurait annulé l'effet de la Cloche de l'oubli et des échanges de pièces.

### Bouskaille, gabarits
- Quatre gabarits avec leur propre physique. Poids plume (rapide, charge vite, tourne sec, mais vole loin), poids moyen, poids lourd (presque inamovible, poussée terrible, mais lent et charge longue) et caoutchouc (renvoie une partie de chaque charge à celui qui la lance, mais pousse moins fort).
- Un choc tient compte des deux masses. Un plume qui charge un lourd rebondit dessus.
- La taille du personnage montre son gabarit, du plus petit pour le plume au plus grand pour le lourd.
- Un nouveau réglage de salon, Gabarits des personnages. Chacun choisit (dans le salon, sous l'aperçu du personnage), Au hasard à chaque manche, Échange (celui qui éjecte un adversaire lui vole son gabarit et l'autre récupère le sien), ou Tous pareils comme avant.
- L'équilibre a été réglé en faisant s'affronter les bots en duel. Il demandera sans doute quelques retouches après de vraies parties.

### Ce qu'il faut déposer sur GitHub
- Les dossiers golfouille, goliathicus et bouskaille, et le fichier README.md.

## Quarante-sixième mise à jour, lot 3 de la grande refonte, Main Morte

### La table à la première personne
- Pendant une épreuve, la caméra quitte le plan large et s'assoit à ta place. Une table ronde trône au centre, les autres joueurs sont assis en face derrière leur pupitre, avec leur chapeau à leur couleur et leurs mains posées devant eux. Le présentateur se tient au fond.
- Chaque épreuve pose ses accessoires sur la table, et presque tout se clique directement sur la table. Le panneau du bas garde les mêmes commandes, plus petites, pour ceux qui préfèrent les boutons ou qui n'ont pas la 3D.
- Quand un joueur agit, sa main part de son pupitre et va toucher l'objet sur la table.

### Les épreuves retravaillées
- Crocodile dentiste. Une vraie mâchoire en 3D tournée vers toi, douze dents numérotées. La mâchoire tremble de plus en plus fort à mesure que les dents tombent, et claque pour de bon sur la dent piégée.
- Collision. Chacun pose sa main sur une case numérotée de la table. À la fin, toutes les mains arrivent en même temps, et la main géante du présentateur écrase les cases où plusieurs mains se sont posées.
- Le Simon des ténèbres. La lumière s'éteint, quatre clochettes s'allument dans le noir avec chacune sa note. On les touche sur la table, dans le panneau ou avec les touches 1 à 4.
- Réflexes. La main géante du présentateur plane au-dessus de la table, fait des feintes, puis frappe. Il faut retirer sa main à temps, avec la barre d'espace, le bouton ou en cliquant sur sa main. La retirer avant la frappe coûte une main.
- La main chaude. La grille est posée sur la table et la main géante écrase chaque case qui refroidit.
- Le coffre. Un vrai coffre avec son écran, et chacun voit en direct le code que les autres sont en train de composer, au-dessus de leur pupitre et dans le panneau.
- L'imposteur. Pendant le vote, tout le monde voit sur qui chacun hésite, de petits yeux colorés apparaissent à côté des noms survolés.
- La bombe. Une vraie mèche brûle sur la table. Elle disparaît ensuite dans la bombe, si bien que personne ne sait combien de temps il reste. Le grésillement accélère jusqu'à l'explosion.
- Les doigts et le duel des mains. Les mains des joueurs se dressent sur la table, poings fermés, et se révèlent toutes ensemble à la fin.
- Calcul éclair disparaît. À sa place, Coup d'œil. Des mains surgissent sur la table une fraction de seconde et il faut compter les doigts levés. Trois manches, de plus en plus rapides.

### Cinq nouvelles épreuves
- Le couteau entre les doigts. Ta main à plat, quatre espaces entre les doigts. L'espace qui s'allume est la cible, un cercle se referme dessus au rythme et un petit métronome bat la mesure. On frappe avec les touches 1 à 4, les boutons ou directement sur la table. Le rythme accélère, une faute et le doigt saute. Le premier qui se trompe perd une main.
- L'étau. Tout le monde maintient le bouton ou la barre d'espace pour garder sa main dans l'étau. Il se resserre cran par cran, et chaque main qui sort le fait aller plus vite. Le premier qui lâche perd une main, mais tous ceux qui restent quand il se ferme sont écrasés.
- Les gants. Six gants de couleurs, de matières et de mains différentes, un seul cache un piège. Chacun à son tour en enfile un. Un indice tombe au début et après chaque gant sans danger, et chacun peut passer son tour une seule fois.
- La boîte noire. Chacun sent en secret ce que contient une boîte, mou, gluant, poilu, lisse ou dur et pointu, parfois avec quelque chose qui bouge. Puis chacun annonce sans danger, méfiance ou ça mord, vrai ou faux. Enfin chacun à son tour plonge la main dans une autre boîte que la sienne. L'une d'elles mord. Le contenu de toutes les boîtes est révélé à la fin.
- Le bistouri. Un patient en carton avec trois objets à retirer. On attrape un objet et on le fait glisser le long de son passage jusqu'au plateau, sans toucher les bords. Un contact fait hurler le patient, son nez s'allume, l'objet retombe et compte comme une faute. Trois fautes et on est exclu.
- Les robots savent jouer à toutes les nouvelles épreuves, avec trois niveaux. Le vétéran de la bombe et de l'étau attend qu'un autre cède avant de partir.

### Le son et la mise en scène
- Un fond sonore de plateau télé, ronflement de néon, public lointain et nappe grave, dès qu'on est sur le plateau.
- Un cœur bat quand ta main est en jeu, et accélère avec la tension, ton tour au crocodile, la mèche qui raccourcit, l'étau qui serre, le couteau qui accélère.
- Juste avant le verdict, silence total une seconde, puis le verdict tombe.
- La perte d'une main est mise en scène. La caméra se tourne vers le pupitre, une lumière rouge tombe dessus, coupure noire, et la main est désormais cachée sous un drap taché.
- Le présentateur parle enfin. Ses répliques s'écrivent pour chaque épreuve et chaque situation, et il les prononce avec un charabia grave et déformé. Dans le menu ⚙️, on peut choisir à la place une voix de synthèse grave, ou le faire taire.
- Les fantômes sont assis à leur place, en drap translucide qui flotte, et s'avancent vers la table quand ils agissent. Leurs mains sur la table sont translucides elles aussi.

### Ce qu'il faut déposer sur GitHub
- Le dossier hands-over, et le fichier README.md.

## Quarante-septième mise à jour, lot 4, la Course des fous façon Fall Guys

### Ton coureur répond tout de suite
- Avant, chaque saut partait du serveur, avec un petit retard entre la touche et le saut. Maintenant ton navigateur fait courir ton propre personnage immédiatement, avec exactement la même physique que le serveur, et lui envoie sa position vingt fois par seconde.
- Le serveur vérifie que la position est plausible, gère les drapeaux, les chutes, les portes, l'arrivée et les bousculades. S'il voit quelque chose d'impossible, il te recale au bon endroit.
- Les plateformes mobiles, les barres et les marteaux sont prolongés entre deux images du serveur, si bien que tu sautes sur une plateforme à l'endroit où tu la vois.

### Une caméra de dos qui suit les virages
- La caméra se place derrière toi et suit la direction du parcours dans les virages. Les flèches avancent toujours dans le sens de la caméra.
- F et H tournent la caméra autour de toi, T et G la montent ou la baissent, comme dans Bouskaille et Vertigogo. Sur téléphone, deux petits boutons tournent la caméra.

### Un parcours qui tourne, monte et se divise
- Le parcours prend des virages à gauche et à droite, monte par des escaliers et redescend.
- À partir de la difficulté normale, il se divise une fois en deux chemins qui se rejoignent plus loin. À gauche des pierres rapprochées, plus sûres. À droite une poutre directe, plus rapide mais étroite, avec un marteau en difficulté costaude.

### Six nouveaux obstacles
- Un mur de portes à deviner. Quelques portes cèdent quand on fonce dedans, les autres sont fausses et renvoient en arrière.
- Des rouleaux géants qui roulent vers les coureurs, il faut sauter par-dessus.
- Un tapis roulant qui recule, avec des poteaux à éviter.
- Des ventilateurs sur les côtés qui soufflent par moments et poussent vers le vide.
- Des marteaux qui balancent en série au-dessus d'un pont.
- Un sol de dalles bleues et rouges. Une couleur clignote, puis disparaît un instant, à tour de rôle.

### Bousculades, plongeons et chutes molles
- Les coureurs se poussent entre eux, humains comme bots, et on peut se faire coincer dans un passage étroit.
- C pour s'agripper au coureur juste devant, il est ralenti tant qu'on le tient. Les bots experts le font aussi parfois. Sur téléphone, un bouton ✊ apparaît.
- Maj ou E pour plonger, un rappel des touches s'affiche en bas au début de la course.
- Un coup de barre, de marteau ou de rouleau fait vaciller le personnage un instant avec un petit cri. Après une grande chute, il rebondit mollement en atterrissant. Tomber dans l'eau arrache un long cri.

### Places limitées
- À partir de trois joueurs, seules environ six places sur dix sont qualificatives, comme une manche de qualification. La course s'arrête dès qu'elles sont prises, et les derniers sont éliminés. Les places restantes s'affichent en haut.

### Les bots
- Les bots savent passer tous les nouveaux obstacles. Ils devinent les portes, sautent les rouleaux, attendent les marteaux, luttent contre le vent et sautent quand leur dalle va disparaître. Leur façon de prendre les plateformes mobiles a été revue, ils tombent beaucoup moins.

### Ce qu'il faut déposer sur GitHub
- Le dossier pagaille, et le fichier README.md.

## Quarante-huitième mise à jour, lot 5, Pagaille Party entre les manches

### Le plateau surprise
- Après chaque manche, sauf la dernière, un petit plateau de seize cases apparaît. Chacun avance selon son rang à la manche, quatre cases pour le premier et une case pour le dernier.
- Les cases surprise sont jouées dans l'ordre inverse du classement, les derniers d'abord.
- 🎁 Cadeau, trois points offerts. 🍌 Peau de banane, trois points perdus.
- 🔄 Échange, ton score est échangé avec celui du joueur juste devant toi au classement. C'est la case qui renverse le plus de parties.
- 🦝 Raton voleur, tu voles trois points au premier, ou au deuxième si c'est toi le premier.
- ⚡ Foudre, le premier du classement perd quatre points, même si c'est lui qui tombe sur la case.
- 🚀 Tremplin, deux cases de plus et la case d'arrivée compte aussi.
- 🏁 Chaque tour complet du plateau rapporte cinq points. Le score ne descend jamais sous zéro.
- Le classement se met à jour case par case sous les yeux des joueurs. Il n'y a pas de compte à rebours affiché, le bouton Passer le plateau permet d'aller plus vite quand tout le monde a cliqué.
- Le plateau se coupe dans le salon, réglage Plateau surprise entre les manches, dans la partie La partie.

### La Bouée
- Le mini-jeu repris de Pétard Mouillé, en version courte. Une bouée par équipe, seul jusqu'à trois joueurs, par deux au-delà, avec une équipe de trois si le nombre est impair.
- Chacun pousse avec les flèches et la bouée suit la moyenne de l'équipe. Si vous tirez dans des sens opposés, elle tangue et n'avance plus.
- Espace lâche un pétard qui propulse la bouée. Deux pétards lâchés presque en même temps dans le même sens par deux équipiers donnent un double pétard bien plus fort.
- Huit portes en zigzag autour d'une île, des rochers à éviter, et la porte suivante entourée de la couleur de ton équipe avec une flèche. Après la première arrivée, il reste douze secondes aux autres.
- Les bots pilotent les bouées et finissent la course, ils savent aussi tenter le double pétard.

### Le tri des mini-jeux
- À la fin de chaque manche, sur l'écran des résultats et sur le plateau, deux boutons 👍 et 👎 demandent si le mini-jeu a plu. Un seul avis par joueur et par jeu dans une partie, que l'on peut changer.
- Les avis s'additionnent d'une partie à l'autre. L'écran de fin de partie affiche les jeux de la soirée, du moins aimé au plus aimé.
- Ces avis sont gardés dans un petit fichier sur le serveur, notes-joueurs.json, créé tout seul. Sur Render, il repart de zéro quand le serveur s'endort ou est redéployé, pense donc à noter les résultats après une soirée.
- Les dix-huit jeux ont été relancés plusieurs fois avec des bots, de deux à huit joueurs, sans aucune erreur. Ce test vérifie que tout fonctionne, pas que c'est amusant. Le vrai tri se fera avec vos avis après quelques soirées. Un jeu mal aimé peut ensuite être décoché dans Mini-jeux autorisés, ou retravaillé.

### Corrections
- Les couleurs des joueurs ne s'affichaient pas dans plusieurs écrans, les pastilles du haut, les classements, les avatars et les noms dans le chat. La boîte à outils commune ne posait pas les variables de couleur. C'est réparé pour tous les jeux qui l'utilisent, Pagaille Party et Mauvaises Langues surtout.

### Ce qu'il faut déposer sur GitHub
- Les dossiers pagaille et common, et le fichier README.md.
- Ne dépose pas de fichier notes-joueurs.json, il se crée tout seul sur le serveur.

## Quarante-neuvième mise à jour, lot 6, Zoomalou première partie

### Des pilotes Prodige bien plus forts
- Le Prodige roulait parfois avec un caractère qui le gênait, collé à un bord de la route ou trop prudent en virage. Il garde maintenant son caractère pour doubler et bloquer, mais roule toujours sur sa meilleure trajectoire.
- Il étudie chaque circuit beaucoup plus longtemps avant la course, environ mille essais au lieu de deux cent quatre-vingts, avec une phase de finition où il affine chaque réglage.
- Il n'a plus de jour sans. Il a toujours ses jours de grâce, un peu plus fréquents.
- Il prend plus de risques à chaque nouvel essai en mode essence, pour battre un temps qui lui résiste.
- Il sait viser les anneaux turbo.
- Sur seize circuits variés, toutes voitures confondues, il est en moyenne environ 6 % plus rapide que dans la version précédente, et environ 11 % plus rapide qu'avant le lot 1. Il finit toutes les courses de test. Le Champion et les niveaux plus faciles ne changent pas.

### Un commentateur sportif
- Le serveur repère les moments forts de la course. Départ, prise de tête, dépassement, duel roue contre roue de plus de trois secondes, aspiration en mode contact, chute dans le vide, sortie de route, grand envol, remontée d'un dernier, dernière ligne droite, photo-finish, premier à l'arrivée, meilleur temps et victoire.
- En mode essence, il annonce qui doit battre qui, l'avance ou le retard sur le temps à battre au tiers et aux deux tiers du circuit, la réserve d'essence presque vide, le sauvetage ou l'élimination.
- Chaque navigateur tire une réplique dans une banque d'environ deux cents phrases avec le nom des pilotes, sans répéter les dernières. La phrase s'affiche en sous-titre en haut de l'écran et elle est dite par la voix du navigateur.
- Le bouton 🎙️ en course et le menu ⚙️ permettent de choisir voix et sous-titres, sous-titres seuls, ou coupé.
- Les phrases écrites par une IA demanderaient une clé payante, elles ne sont pas incluses. La voix du navigateur est gratuite mais un peu robotique selon l'ordinateur.

### Quatre nouveaux biomes
- 🌋 Volcan. Des bas-côtés de lave sans barrière qui freinent très fort, beaucoup de ponts de pierre, et une mer de lave qui monte et descend lentement sous la route sans jamais l'atteindre. Rien ne s'effondre après un passage.
- 🐠 Fonds marins. Gravité molle et grands sauts, des courants qui poussent la voiture sur le côté, signalés par des chevrons bleus au sol, et des tunnels de verre. Brume bleue et bulles qui montent.
- 🧸 Chambre d'enfant. Une piste orange en plastique qui accroche fort, posée sur un parquet géant, des loopings orange et des tremplins partout, avec piles de livres, cubes, crayons, toupies et oursons.
- ⛈️ Orage. De nuit, route mouillée qui glisse quand on braque fort, flaques traîtres à la place de la glace, pluie, éclairs qui illuminent le circuit et tonnerre.
- Les nouveaux biomes sont cochés par défaut dans Biomes possibles. Les pilotes automatiques des quatre niveaux finissent toutes les courses de test sur ces biomes.

### Ce qu'il faut déposer sur GitHub
- Le dossier zoomalou, et le fichier README.md.

## Cinquantième mise à jour, lot 7, Zoomalou deuxième partie, nouvelles routes

### Nouvelles routes
- Embranchement à deux niveaux. Une voie monte en viaduc, avec un tapis turbo dans la descente, pendant que l'autre plonge dans une tranchée entre deux parois de roche, puis elles se rejoignent.
- Corniche, un raccourci risqué. Dans certains embranchements, la voie la plus courte est une corniche étroite et surélevée, sans aucune barrière. On gagne du temps, mais une roue de trop et c'est la chute, retour au point de contrôle.
- Passage sous une colline. La route s'enfonce de quelques mètres sous un grand dôme de terre, traverse un tunnel, puis remonte de l'autre côté.
- Col de montagne. Une longue montée en quatre ou cinq lacets puis la descente, qui fait travailler le freinage.
- Spirale. La route monte en tire-bouchon autour d'une grande tour rayée, presque deux tours complets, puis redescend en ligne droite. Les deux étages de la spirale laissent toujours la place de passer dessous.

### Rubans sans gravité
- Une nouvelle zone sans gravité, le ruban. Une longue route qui ondule à gauche et à droite, monte, redescend et fait parfois une vrille complète, en gardant la voiture collée comme dans les loopings.

### Ce qui n'est pas inclus
- Les demi-tubes où l'on choisit sa hauteur sur la paroi et les sauts d'un ruban à l'autre demandent une nouvelle physique de vol collé, ils ne sont pas faits.
- Le tunnel ne passe pas vraiment sous le sol de la carte, il passe sous une colline posée sur la route, ce qui donne le même effet sans casser le décor.

### Tests
- Sur cent soixante circuits générés dans tous les biomes, aucune erreur de génération.
- Les pilotes automatiques des quatre niveaux finissent tous les circuits de test qui contiennent ces nouvelles routes.

### Ce qu'il faut déposer sur GitHub
- Le dossier zoomalou, et le fichier README.md.

## Cinquante et unième mise à jour, lot 8, Vertigogo

### Cinq nouveaux mondes
- La tour peut maintenant empiler treize mondes. De bas en haut, le jardin, la plage, la rue, le chantier, l'automne, la maison, la cuisine, l'usine à jouets, les toits, l'hiver, le cimetière, les nuages et l'espace. Le jardin reste toujours en bas et l'espace toujours au sommet. Une partie en prend quatre, six ou huit parmi ceux qui sont cochés dans le salon.
- 🏖️ La plage. Des bouées qui flottent, montent et descendent doucement et font rebondir, des parasols où l'on se pose sur la toile, des châteaux de sable, des transats et des glacières.
- 🍂 L'automne. Des tas de feuilles mortes qui glissent un peu, moins que la glace, des souches, des arbres roux et des citrouilles.
- ❄️ L'hiver. Des plaques de glace, des bonshommes de neige, des igloos, et des stalactites qui tremblent puis tombent sur certaines plaques. Une ombre bleue au sol prévient de la chute. Une stalactite bouscule le joueur, qui peut tomber s'il se tient au bord.
- 🧸 L'usine à jouets. Des engrenages géants qui tournent et emportent le joueur, des tapis roulants, des pistons, des cubes empilés et des toupies.
- 🚀 L'espace. Une gravité plus faible pour de très grands sauts, des débris qui dérivent lentement, des astéroïdes, des satellites aux panneaux solaires et des fusées. Le ciel devient nuit étoilée.
- Chaque monde a ses couleurs, son ciel, ses textures de dessus de plateforme et ses îlots de décor.

### Objets qui tournent et qui flottent
- Les engrenages et plaques tournantes emportent le joueur en tournant, et le font pivoter avec eux. Une flèche blanche sur le dessus montre le sens de rotation.
- Les débris de l'espace et les bouées de la plage flottent et dérivent lentement.
- Les objets inclinés de dix à trente-cinq degrés demandent une nouvelle physique de pentes, ils sont prévus pour le dernier lot avec la corde.

### Nouveau mode, le sol est de la lave
- La lave attend vingt secondes, puis monte depuis le bas à vitesse constante. Réglage lente, normale ou rapide, la lave met environ dix, sept ou cinq minutes à atteindre le sommet.
- Une chute ne coûte rien tant que le point de reprise de la zone reste au-dessus de la lave. Sinon, ou si l'on touche la lave, on est englouti et on regarde la fin de la course.
- Le premier au sommet gagne. S'il ne reste qu'un seul survivant, la partie s'arrête et il gagne. La hauteur au-dessus de la lave s'affiche sous l'altitude.

### Ralenti des grandes chutes
- Quand on tombe de plus de quatorze mètres, le temps s'étire une seconde et la caméra recule pour voir toute la chute. Cela ne change rien pour les autres joueurs.

### Pas encore fait
- Les raccourcis secrets, la corde à deux et les objets inclinés viendront dans le lot final, comme prévu dans le doc.
- Le printemps du doc est couvert par le jardin, avec ses champignons et trampolines.

### Tests
- Vingt-quatre parcours générés avec tous les mondes, en facile, normal et difficile, sont tous vérifiés par le pilote automatique, chaque monde nouveau apparaît plusieurs fois.
- Engrenage, stalactite, feuilles et gravité testés un par un avec la vraie physique.
- Partie en mode lave simulée sur le serveur, le joueur resté au départ est bien englouti et le classement est juste. Mode lave et nouveaux mondes vérifiés dans le navigateur.

### Ce qu'il faut déposer sur GitHub
- Le dossier vertigogo, et le fichier README.md.


## Cinquante-deuxième mise à jour, lot 9, Bouskaille et correction des temps de Zoomalou

### Zoomalou, les temps des bots
- Correction d'un gros bug. Parfois un bot franchissait la ligne après toi mais affichait un temps meilleur que le tien.
- La cause. Le chrono d'un bot partait de l'heure prévue de son départ, alors que sa voiture ne démarrait vraiment qu'une fois sa trajectoire calculée. Quand le serveur était chargé, ce calcul prenait une à cinq secondes, et ce retard disparaissait du temps affiché.
- Désormais le chrono d'un bot démarre au moment exact où sa voiture s'élance, en mode chrono comme en mode contact. Avec un serveur volontairement ralenti, l'écart entre l'arrivée vue à l'écran et le temps affiché passe de près de cinq secondes à cinq centièmes au plus.

### Six nouvelles arènes
- 🛶 Le Radeau. Il penche du côté où se tiennent les joueurs, en tenant compte de leur poids. Tout le monde du même côté, et ça glisse. Quelques tonneaux servent d'appui.
- ⛸️ La Patinoire en pente. De la glace inclinée, on charge vers le haut avec peine et on dévale vers le bord rouge. Des flèches au sol montrent la pente, deux plaques de neige freinent.
- 🥊 Le Ring en spirale. Une grille de dalles qui tremblent puis tombent une par une en spirale depuis le bord, à partir d'une vingtaine de secondes. Les neuf dalles du centre ne tombent jamais.
- ⛈️ Le Toit sous l'orage. Un cercle lumineux annonce chaque éclair une seconde et demie avant. L'éclair éjecte tout ce qui s'y trouve. Après une minute, ils tombent par deux.
- 🎱 La Table de billard. Les joueurs sont les boules, le tapis glisse, les bandes renvoient tout le monde et les six poches grandissent avec le temps. Pas de rebord pour se rattraper ici.
- 🌋 Le Volcan. Un disque central entouré de six îlots qui s'écartent lentement au-dessus de la lave. Il faut sauter de l'un à l'autre.
- Chaque arène a sa lumière, son décor, sa petite musique et sa règle propre. Toutes passent par le générateur de variantes, chaque manche donne une version différente, toujours vérifiée.

### Nouvelles mécaniques
- Rebord d'agrippement. Si tu tombes du bord sans avoir été projeté trop fort, tu restes accroché presque une seconde. Un appui sur saut, ou sur pousser, te fait remonter. Un coup reçu pendant que tu es accroché te fait lâcher. Après une remontée, il faut trois secondes avant de pouvoir s'accrocher de nouveau. Les bots savent remonter, plus ou moins vite selon leur niveau.
- Événements de mi-manche, annoncés par une alarme et un bandeau trois secondes avant. Le sol bascule d'un côté, un bumper géant sort au centre, la gravité baisse, ou tout gèle. Un ou deux par manche, chacun dure quelques secondes. Nouveau réglage dans le salon pour les couper.

### Sensations
- Un gros choc fige l'image un très court instant, avec un son grave et des étoiles.
- La secousse de caméra suit la force du choc.
- L'éjection qui termine la manche passe au ralenti, la caméra se rapproche de celui qui tombe, puis l'écran de fin arrive.

### Tests
- Cent quatre-vingts variantes de chacune des treize arènes vérifiées, toutes jouables.
- Matchs complets entre bots sur chaque arène, en chacun pour soi et en points, sans erreur. Les bots s'accrochent et remontent, fuient les cercles de foudre et rebondissent sur les bandes.
- Nouvelles arènes ouvertes dans le navigateur, et copie propre décompressée testée.

### Ce qu'il faut déposer sur GitHub
- Le dossier bouskaille, le dossier zoomalou et le fichier README.md.

## Cinquante-troisième mise à jour, lot 10, tous les lots restants

### Bouskaille
- L'arène de l'usine à jouets est retirée. Il reste douze arènes. Un salon qui l'avait cochée l'oublie tout seul.

### Golfouille
- Effet sur la balle. Tirer le lance-pierre en arc de cercle donne de l'effet, la balle s'incurve du côté de l'arc, en l'air surtout et un peu en roulant. Deux boutons sous le tableau, ou Q et E au clavier, le règlent aussi par quart. L'aide à la visée dessine la courbe. Réglage pour le couper.
- Collisions entre balles. Une balle qui en touche une autre la pousse, on peut chasser un adversaire du green. Une balle poussée dans l'eau, dans la lave ou hors du terrain revient sans pénalité, et une balle poussée dans le trou compte pour son propriétaire. L'aide à la visée en tient compte. Réglage pour les couper.
- Trous signés, mélangés aux trous générés, jamais sur le premier trou. Cinq astuces posées à la main, chacune annoncée dans le chat au début du trou.
  - Le Moulin Secret, un passage sous le moulin qui mène tout près du trou si l'on passe entre deux pales.
  - La Rivière à Sauter, une rivière barre le trou, un tapis et un trampoline la font franchir d'un bond.
  - Le Portail Caché, dans l'herbe haute près du départ, derrière un obstacle, il ramène presque au green.
  - La Couronne de Bumpers, une seule porte dans l'axe d'un tapis laisse entrer la balle.
  - L'Entonnoir Turbo, entre deux bumpers un tapis file droit vers le trou.
  - Réglage Trous signés, aucun, quelques-uns ou souvent. Les passages secrets ne marchent que dans un sens.
- Mode Trou en un. Un seul coup par joueur sur des trous courts et piégés avec moulins, bumpers et tapis. Dans le trou rapporte 10 points, sinon les plus proches marquent 6, 4, 3, 2 et 1. Le tableau de fin de trou donne la distance de chacun.
- Mode Équipe à deux. Les joueurs vont par paires dans l'ordre du salon et partagent une balle, chacun joue un coup sur deux, le premier coup de chaque trou change de main. Le nom des deux équipiers s'affiche sur la balle, un bandeau prévient quand c'est à toi, et le bouton Taper attend ton tour. Les pouvoirs restent personnels et agissent sur la balle de l'équipe. Les deux équipiers reçoivent le même résultat.
- Sons. Chaque club a son bruit de frappe, du gros claquement du driver au petit tic du putter. Un bruit de roulement suit la balle au sol selon sa vitesse. La balle qui tombe dans le trou fait un plop et un petit cliquetis avant la fanfare.
- Caméra. Pendant le vol, elle prend du recul selon la hauteur de la balle puis revient en douceur.
- Quatre décors de mini-golf avec des obstacles en carton et en bois peint. Fête foraine avec clowns en carton, tonneaux et ballons qui rebondissent. Château avec tours, chevaliers en bois et douves. Chambre d'enfant avec moquette, parquet, cubes, peluches et toupies. Bateau pirate avec pont en bois, canons, coffres, tonneaux et mât. Il y a désormais douze décors.

### Goliathicus
- Collines. Une colline au centre, deux en terrain sauvage, posées symétriquement. La pièce qui s'y défend gagne un rang. Les IA en tiennent compte.
- Ponts étroits. Un pont traverse un lac entre deux passages. Une seule pièce y passe, on ne le prend que par ses deux bouts, et une pièce qui avance de plusieurs cases doit s'y arrêter.
- Nouveau réglage Collines et ponts, activé par défaut pour les terrains classique, aléatoire et sauvage. La colline s'ajoute aussi à l'éditeur de terrain.
- Traces de pas. Une pièce qui bouge laisse sur la case quittée l'empreinte de sa famille, visible par tous jusqu'au prochain tour de son propriétaire. Petits pas pour les rangs 1 à 3, bottes pour les rangs 4 à 6, pas lourds pour les géants, griffes pour le Dragon et le Phénix, sabots pour le Cavalier. Le Fantôme et la Chauve-souris ne laissent rien. Une infobulle explique chaque empreinte. Réglage pour les couper.

### Mauvaises Langues
- Classement au doigt. On attrape une pastille ou une ligne et on la lâche à sa place dans la liste, à la souris comme au doigt. Toucher un nom l'ajoute toujours à la suite, et les flèches restent là.
- Dévoilement mis en scène. Les rangs du classement se retournent un par un du dernier au premier, avec un petit son à chaque rang et une fanfare pour le premier. Le temps de vote est allongé d'autant.
- Variante Qui a classé. Tout le monde reçoit la même question et classe en secret. On montre un des classements avec la question, il faut deviner qui l'a fait. L'auteur vote aussi pour brouiller les pistes et marque pour chaque joueur trompé. Chaque joueur voit son classement montré autant de fois.
- Trois ambiances prêtes à lancer, Soirée tranquille, Entre potes et Sans filtre. Elles règlent le piment, les leurres, les changements de question, les temps et les points d'un coup. Sur mesure rouvre tous les réglages détaillés. La Zone interdite reste un réglage à part, visible et désactivé par défaut.

### Vertigogo
- Planches inclinées de 10 à 35 degrés, avec une vraie collision par plan penché. Les pentes douces se montent en courant et certaines se balancent doucement. Les toits pentus et les toboggans, marqués de flèches blanches, font glisser vers la plateforme suivante. Leur couleur suit le monde, tuiles sur les toits, métal dans la cuisine, rose dans l'usine à jouets.
- Raccourcis secrets. Une colonne de plots discrets saute une bonne partie d'un étage. Le seul indice est un petit cristal violet qui scintille au bord de la plateforme de départ. Le serveur vérifie chaque raccourci avec le pilote automatique et retire ceux qui ne sont pas faisables ou qui gênent la route normale.
- Mode Cordée à deux. Les joueurs grimpent par paires dans l'ordre du salon, reliés par une corde élastique de six mètres et demi. Si l'un tombe il tire l'autre, celui qui reste sur une plateforme le retient et il fait le pendule en dessous. Trop d'écart et la corde lâche, un message le dit, il faut se rejoindre pour la reformer. Une cordée a fini quand ses deux grimpeurs sont au sommet, son temps est celui du second. Les bots attendent leur partenaire avant de prendre de l'avance.

### Tests
- Golfouille, parties complètes entre bots dans les quatre modes, trous signés vérifiés par un bot champion dans cinq décors, collisions, effet et équipes testés dans le navigateur.
- Goliathicus, dix-huit parties complètes entre IA sur les terrains classique, aléatoire et sauvage, à deux et à quatre, sans erreur. Règle du pont vérifiée.
- Mauvaises Langues, parties à trois navigateurs dans les deux façons de jouer, avec un classement fait entièrement au glisser.
- Vertigogo, parcours vérifiés par le pilote sans échec dû aux planches, raccourcis gardés tous faisables, cordées de bots qui montent aussi vite que des grimpeurs seuls.
- Bouskaille, matchs complets après le retrait de l'usine.
- Copie propre décompressée testée sur tous les jeux modifiés.

### Ce qu'il faut déposer sur GitHub
- Les dossiers bouskaille, golfouille, goliathicus, mauvaises-langues et vertigogo, et le fichier README.md.

## Cinquante-quatrième mise à jour, lot 11, Main Morte, Golfouille et Goliathicus

### Main Morte
- Le règlement de comptes. Quand deux joueurs ou plus finissent à égalité, pour la victoire comme pour la dernière place, un duel de western les départage. Toujours la même épreuve, trois tirages, il faut toucher le gros bouton dès qu'il passe au vert et pas avant. Un tir trop tôt compte comme une seconde, un tir manqué comme deux secondes. Le plus petit total des trois passe devant, puis le meilleur tir en cas de nouvelle égalité. Le tout dure moins d'une minute, les autres joueurs regardent en direct, et le résultat apparaît sur l'écran de fin.
- Cartes d'influence et pactes au choix. Deux nouveaux réglages permettent de couper les cartes ou les pactes et trahisons, dans le mode classique comme dans les modes survie, équipes, tournoi et chaos.
- Plus de défilement pendant les épreuves. Les cartes, gants, boutons et grilles à toucher se réduisent tout seuls jusqu'à tenir dans le panneau sans le faire défiler, sur ordinateur comme sur téléphone. Le panneau ne grandit pas, la scène reste visible. Sur un téléphone tenu en largeur, les épreuves les plus chargées réduisent un peu la scène.

### Golfouille
- La fiche du club qui pouvait cacher la balle a disparu. Le détail de chaque club reste dans l'infobulle du bouton et dans l'aide.
- L'avertissement de tir risqué ne prend plus qu'une petite ligne en haut de l'écran.
- L'effet ne vient plus tout seul quand on tire la fronde un peu de travers. Pendant qu'on tire la fronde, on garde Espace enfoncée, la visée et la force se bloquent, et on glisse la souris vers la droite ou la gauche pour régler l'effet. On lâche le clic pour taper. Les boutons d'effet restent là.

### Goliathicus
- Le combat dure environ une seconde et demie de plus. Les pièces restent face à face avant de se retourner, puis le résultat reste affiché plus longtemps.
- Chaque pièce du combat porte un halo et une étiquette aux couleurs de sa maison, avec le nom du joueur, Toi pour sa propre pièce, et qui attaque ou défend. Le résumé du combat reprend aussi les couleurs.
- Correction d'un vieux souci qui empêchait les couleurs des maisons de s'afficher sur les pièces. Chaque pièce, cachée ou dévoilée, est maintenant à la couleur de son propriétaire, ainsi que les fiches des joueurs.
- Les bots et le chrono attendent la fin de l'animation avant de jouer le coup suivant, et l'écran de fin laisse le dernier combat se terminer.

### Tests
- Main Morte, toutes les épreuves mesurées à huit joueurs sur ordinateur, téléphone en hauteur et téléphone en largeur. Aucun défilement sauf deux épreuves en largeur sur téléphone, avec un reste de quelques lignes. Duel vérifié dans le navigateur, et seize parties complètes entre bots en classique et en tournoi, toutes classées sans égalité.
- Golfouille, fronde testée dans le navigateur, un tirage de travers ne donne plus d'effet, Espace bloque la visée et règle l'effet de 100 pour cent à gauche à 100 pour cent à droite.
- Goliathicus, combats observés dans le navigateur, vingt-quatre parties complètes entre IA sans erreur.
- Copie propre décompressée testée sur tous les jeux modifiés.

### Ce qu'il faut déposer sur GitHub
- Les dossiers hands-over, golfouille et goliathicus, et le fichier README.md.

## Cinquante-cinquième mise à jour, petite retouche de Vertigogo
- Les îlots flottants, grues, immeubles, engrenages, ballons et autres éléments du décor ne viennent plus se placer au milieu du parcours. Le jeu mesure la taille réelle de chaque parcours et retire tout ce qui s'approche de la spirale ou de la caméra. Les îlots restent visibles au loin, autour de la tour.
- Les plateformes, obstacles et objets du parcours ne changent pas.

### Ce qu'il faut déposer sur GitHub
- Le dossier vertigogo et le fichier README.md.

## Cinquante-sixième mise à jour, version 58 complète

### Mine de rien
- Au plus juste, on ne voit plus combien de tirs ont faits les autres tant qu'on cherche. Une fois sa mine trouvée, ou après avoir renoncé, on suit en direct la grille de chaque autre joueur, avec ses tirs, à côté de sa propre grille résolue pour comparer.
- Mines croisées, un nouveau réglage permet de jouer à la vitesse, le premier qui trouve gagne, ou au nombre de coups, chacun prend son temps et le moins de tirs gagne.
- Les modes Coopération, Équipes, Énigme et Campagne sont supprimés.
- Nouveau niveau Maître au-dessus d'Expert. Mine 10 sur 10, neuf pierres dont deux émeraudes, une nouvelle couleur verte qui se mélange aux autres, 20 tirs et une seule accusation.

### Bouskaille, Golfouille et Zoomalou
- Les anciens décors sans mécanique à eux sont retirés. Bouskaille garde ses six arènes récentes, le radeau, la patinoire, le ring en spirale, le toit sous l'orage, le billard et le volcan. Golfouille retire la prairie, le désert, la jungle et la plage. Zoomalou retire la côte.
- Bouskaille, la vue à la première personne devient une vue à la troisième personne, derrière son personnage, plus éloignée. Elle suit toujours la direction où l'on va.

### Pagaille Party
- Vote de vingt secondes, sans réglage. Les bots ne votent plus.
- Lecture des règles de vingt secondes, sans réglage.
- Plus d'aide au saut dans la Course des fous.
- Bombe en voiture avec la mèche longue, Course des fous en difficulté tirée entre normal et costaud à chaque manche, météores toujours présents au Sumo glissant et au Choc au sommet. Les réglages correspondants sont retirés.
- Dalles de mémoire, Ruée vers l'or, Tir à la corde et La Bouée sont supprimés.
- Sol en miettes, la caméra suit son personnage de près, et l'étage du dessus disparaît quand on tombe en bas.
- La Course des fous, le Pont de verre et le Sol en miettes utilisent la caméra de Vertigogo. Haut et bas avancent et reculent, gauche et droite tournent la caméra, Q et D font un pas de côté, F et H tournent, T et G montent ou baissent.
- Les vitres du Pont de verre se brisent instantanément.
- Le bon compte propose quatre nouvelles questions, lequel était là deux fois, lequel n'y était pas, combien en tout et quelle ligne était la plus remplie. Le tableau reste affiché plus longtemps, il y a moins de dessins et plus de temps pour répondre.
- Territoires n'est jamais proposé quand des bots jouent.
- Deux nouveaux mini-jeux en 3D. 🌀 Le Tourniquet, deux barres tournent au ras du sol de plus en plus vite, on saute par-dessus et on ramasse des pièces. 👑 Vole la couronne, on touche le porteur pour lui prendre la couronne, chaque seconde avec elle rapporte un point.

### Vertigogo
- Le gros bloc central est supprimé, le parcours flotte dans le vide.
- Six grandes structures à traverser, façon Only Up. Un avion dont on longe la carlingue avant de monter sur la dérive, une maison où l'on entre par la porte pour ressortir par l'étage, une grue avec ses paliers et sa flèche, un échafaudage en zigzag, un pont de planches et un tuyau géant.
- Nouvelles façons de grimper. Des planches penchées sur le côté à traverser en travers de la pente, parfois qui roulent doucement, de grands sauts vers une plateforme plus basse et lointaine, et des suites de petits poteaux où il faut viser juste.
- Les objets ont maintenant des tailles bien plus variées.
- Chaque parcours reste vérifié par le pilote automatique avant la partie.

### Main Morte
- Le coffre se joue en solo. Tout le monde a le même code, chacun cherche seul avec huit essais et ne voit que ses propres essais, plus le nombre d'essais des autres.
- Le règlement de comptes se joue désormais à la fin d'une épreuve. Quand plusieurs joueurs perdent ensemble, ils passent au Goulag, une petite arène en 3D vue de haut avec des caisses pour se cacher. On bouge avec les flèches ou ZQSD, on vise à la souris et on lance des tomates au clic ou avec Espace. Sur téléphone, on glisse à gauche pour bouger et on touche à droite pour lancer. Trois tomates reçues et c'est perdu, après 40 secondes celui qui a touché le plus gagne, sinon mort subite. Le perdant reste dans l'arène et affronte le suivant, et seul le dernier perdant perd sa main. Les autres regardent le combat en direct. Un réglage permet de couper le Goulag.
- L'ancien duel au signal de fin de partie est retiré.
- Les cartes d'influence et les pactes sont décochés au départ.

### Golfouille
- Les orbes et pouvoirs sont décochés au départ.
- Le club Ricochet est supprimé. Le Driver va un peu moins loin. La Cale va un peu moins loin et devient un vrai lob, la balle monte très haut et retombe presque à la verticale.
- Réglages fixés et retirés du salon. Aide à la visée en direction seule, trou normal, précision normale, vent léger, toutes les animations du terrain, aucun trou signé, biome au hasard, collisions entre balles.

### Tests
- Mine de rien, partie Au plus juste en niveau Maître et Mines croisées au nombre de coups jouées dans le navigateur, grilles des autres affichées après abandon.
- Main Morte, Goulag joué dans le navigateur sur ordinateur, téléphone en hauteur et téléphone en largeur, et seize parties complètes entre bots en classique et en tournoi, avec 75 combats au Goulag, sans erreur.
- Pagaille Party, les seize mini-jeux simulés six fois chacun sans erreur, et les nouveaux jeux et caméras vérifiés dans le navigateur.
- Vertigogo, des dizaines de parcours générés et validés par le pilote automatique, en normal, difficile et facile.
- Bouskaille, les six arènes générées et vérifiées, vue à la troisième personne testée. Golfouille, fronde et clubs testés dans le navigateur.
- Copie propre décompressée testée sur tous les jeux.

### Ce qu'il faut déposer sur GitHub
- Le zip contient le site complet. Les dossiers modifiés sont bouskaille, golfouille, hands-over, orapa-mine, pagaille, vertigogo et zoomalou, ainsi que README.md.
- Dans pagaille/games, il faut supprimer memo.js, ruee.js, corde.js et bouee.js si on remplace fichier par fichier. En remplaçant tout le dossier pagaille, ils disparaissent d'eux-mêmes.

## Cinquante-septième mise à jour, émotes de Vertigogo et suivi dans Mine de rien

### Vertigogo
- Touche P, ou le bouton 😏 sur téléphone, pour lancer une émote au hasard parmi cinq, jamais deux fois la même d'affilée. 😴 Réveillez-moi au sommet, allongé pour la sieste. 🤣 HA HA HA, trop nuls, en riant et en se dandinant. 😏 Viens me chercher, avec un coup de pied dans le vide. 🐌 Plus vite les escargots, en tournoyant. 😘 Bisous d'en haut, les bras levés.
- L'émote reste tant qu'on ne bouge pas. Avancer, reculer, faire un pas de côté, sauter ou tomber l'arrête. Tourner la caméra ne l'arrête pas.
- Tout le monde voit l'animation et la bulle au-dessus de la tête.

### Mine de rien
- Au plus juste, une fois sa mine trouvée ou après avoir renoncé, on voit le carnet de chaque autre joueur en direct, ses pierres posées, tournées ou retirées et ses croix, en plus de ses tirs. Pour un bot, on voit sa meilleure hypothèse du moment.
- Dans le journal, les croix et les coches vertes s'affichent tout le temps. Elles comparent chaque tir aux pierres déjà posées, même si le carnet n'est pas complet.

### Ce qu'il faut déposer sur GitHub
- Les dossiers orapa-mine et vertigogo, et le fichier README.md.

## Cinquante-huitième mise à jour, refonte complète de Vertigogo façon Only Up

### Le grand assemblage
- Le parcours n'est plus une suite de blocs. C'est un immense tas d'objets réels empilés dans le vide, qui tourne librement autour de l'axe de la tour, sans spirale carrée ni ligne droite prévisible.
- Plus de 130 modèles 3D différents. Voitures, taxis, camions de pompiers, bennes à ordures, ambulances, camionnettes, maisons, immeubles, arbres, palmiers, troncs morts, rochers, pitons, structures métalliques, foreuses, palettes, poutres, piliers, échafaudages, canapés, lits, frigos, fours, tables, étagères, cuves, conteneurs, tuyaux, éoliennes, panneaux solaires, modules lunaires, donuts, burgers, pizzas, gâteaux, cupcakes, sucettes, canettes, tasses, poêles, bateaux, épaves, îles flottantes, nuages.
- Chaque objet peut être debout, retourné, couché sur le flanc, dressé à la verticale, posé à plat, penché comme une rampe ou suspendu à des câbles. Les poses sont choisies selon la situation de jeu voulue, une voiture retournée donne un dessous plat, un camion couché devient une poutre, une pizza penchée une rampe, un frigo dressé un pilier à escalader.
- Les collisions viennent de la vraie géométrie de chaque modèle, calculée hors ligne en petites boîtes, et suivent exactement la pose de l'objet. Le dessus où l'on se pose est le plus grand rectangle réellement couvert par l'objet, sans rien juste au-dessus, et il doit être dégagé tout autour pour qu'on puisse y arriver.
- Sous la route, des objets d'appui sont glissés sous les autres pour l'impression d'une construction continue. Ils restent hors des trajectoires de saut.

### Neuf univers
- La rue en vrac, la forêt renversée, le chantier géant, la maison en l'air, la zone industrielle, le pays des bonbons, la montagne, les îles du ciel et l'espace, toujours dans cet ordre de bas en haut.
- Chaque univers a ses objets, son ciel, sa brume, sa lumière et ses particules d'ambiance, poussière dans la rue et au chantier, feuilles qui tombent dans la forêt, étincelles dans l'usine, vermicelles colorés au pays des bonbons, neige en montagne, voiles de nuages dans le ciel, poussière d'étoiles dans l'espace.
- Au loin, de grandes silhouettes d'objets géants, couchés, retournés ou penchés, donnent la profondeur de chaque univers.

### Des situations de jeu variées
- Sauter de toit de voiture en toit de voiture, monter sur un objet posé en travers sur un autre, empiler une petite tour d'objets, longer un tronc, un tuyau ou un camion couché, grimper une rampe penchée, glisser sur une pente raide vers l'objet suivant, enchaîner des poteaux étroits, rebondir sur un lit, un cupcake ou un nuage, attraper une charge qui se balance au bout de ses câbles, monter sur un plateau qui monte et descend, traverser des îles qui dérivent, des palettes et des gaufres qui cèdent, des plaques rondes qui tournent, des barres qui balaient, des stalactites qui tombent sur les côtés.
- Les structures du code restent présentes là où elles ont du sens, la grue et l'échafaudage du chantier, le tapis roulant et le tuyau de l'usine, l'avion du ciel, le pont de planches de la montagne, les champignons de la forêt, la fusée et le satellite de l'espace.
- Chaque univers a ses propres poids de situations, la rue joue sur les véhicules empilés, la forêt sur les troncs et les rampes, le chantier sur les poutres, les charges et les palettes, la maison sur les meubles empilés et les lits, l'usine sur les tuyaux, les plaques tournantes et les barres, les bonbons sur les rebonds et les poteaux, la montagne sur l'escalade, les pentes et les stalactites, le ciel sur ce qui dérive et se balance.
- Virages secs, le prochain objet n'est pas toujours devant, il faut parfois tourner la caméra pour le trouver.

### Plusieurs chemins
- Par endroits la route se sépare. Un détour facile passe sur le côté, et tout droit un objet plus étroit, plus loin, demande un saut long et précis mais fait gagner du temps. Chaque parcours en compte en général entre trois et dix.
- Les raccourcis secrets marqués d'un petit cristal violet restent, un ou deux par parcours.

### Tout est vérifié
- Le pilote automatique essaie chaque saut de la route avec la vraie physique, puis chaque chemin de traverse et chaque raccourci. Une étape dont un saut échoue est remplacée par un passage sûr dans le même univers, puis tout est revérifié. Un chemin de traverse ou un raccourci qui ne passe pas est retiré.
- Cette vérification tourne dans un fil à part sur le serveur, elle ne bloque jamais les autres salons. Elle prend en général entre cinq et vingt secondes, pendant l'écran Construction du parcours. Un parcours déjà construit est gardé en mémoire et sert tout de suite.
- Le pilote est plus malin. Il saute en diagonale, vise le point de la cible le plus proche de lui, court jusqu'au bout des objets penchés, essaie d'autres points d'appel quand il bloque, et se hisse sur n'importe quel rebord. Les bots coincés trop longtemps se laissent tomber pour repartir de leur point de reprise.

### Rendu et performances
- Chaque modèle est cuit au chargement en une seule géométrie par matériau, ce qui divise par quatre le nombre d'appels de dessin.
- Matériaux mats pour tous les modèles, sans les reflets métalliques qui noircissaient certains objets.
- Les collisions, le marqueur d'atterrissage, l'ombre sous le personnage et la caméra interrogent une grille au lieu de parcourir toutes les boîtes. La caméra ne recule que derrière les gros objets, les petits détails deviennent transparents.

### Commandes
- Inchangées, flèche haut pour avancer, flèche bas pour reculer, flèches gauche et droite pour orienter la caméra, le déplacement suit la caméra.

### Ce qu'il faut déposer sur GitHub
- Le dossier vertigogo en entier, et le fichier README.md. Le dossier vertigogo contient deux nouveaux fichiers de modèles et de données, public/assets/parts.glb, public/game/vgpieces.js, public/game/vgshapes.js, et le nouveau fichier vg-build.js à la racine du dossier.

## Cinquante-neuvième mise à jour, Vertigogo plus solide, plus rapide à lancer, sans limite de temps

### Plus jamais à travers les objets
- Les boîtes de collision des modèles ne gardaient que les dessus et les dessous des objets. Les murs verticaux étaient ignorés, si bien que l'intérieur des voitures, des maisons et de beaucoup d'objets restait creux, et qu'on pouvait entrer dedans par le côté. Elles sont maintenant pleines, du plus bas au plus haut de chaque colonne de l'objet, murs compris.
- Une erreur d'arrondi plaçait parfois une boîte à côté de l'objet, ou l'étirait très loin. Elle est corrigée.
- Le contrôleur vérifie à chaque image que le corps du personnage n'est dans aucune boîte, après les déplacements, les pentes et la fin d'une escalade, et le fait ressortir par le chemin le plus court vers une place libre.
- On ne s'accroche plus à un rebord si le corps suspendu ou la place d'arrivée en haut traversent un autre morceau de l'objet.
- Test sur plus de 8000 essais où l'on court et saute contre des centaines d'objets de tous les univers, aucun personnage ne finit dans un objet.

### Vérification du parcours beaucoup plus rapide, sans rien changer à sa qualité
- Le parcours se prépare pendant que les joueurs sont dans le salon, dès sa création puis à chaque changement de réglage. Après une dizaine de secondes dans le salon, la course part presque tout de suite après le clic.
- La vérification elle-même est environ trois fois plus rapide. La recherche des boîtes proches est filtrée, un saut sans rien de mobile autour n'est essayé qu'une fois puisque le résultat serait identique, les poses déjà calculées sont gardées, et la vérification s'arrête au premier saut raté pour remplacer l'étape puis reprend là où elle en était.
- Le fil de construction reste ouvert sur le serveur et sert pour toutes les parties.
- Chaque saut de la route, chaque chemin de traverse et chaque raccourci reste essayé avec la vraie physique, exactement comme avant.

### Limite de temps au choix
- Nouveau réglage Limite de temps, Sans limite par défaut, ou 10, 15, 30, 45 minutes, 1 h, 1 h 30.
- Sans limite, la partie dure jusqu'à ce que tout le monde soit au sommet. Avec une limite, quand le temps est écoulé, ceux qui ne sont pas arrivés sont classés selon la plus grande hauteur atteinte pendant la partie.

### Ce qu'il faut déposer sur GitHub
- Le dossier vertigogo en entier, et le fichier README.md.

## Soixantième mise à jour, même parcours pour tous dans Vertigogo

### Le problème
- Chaque joueur reconstruit le parcours sur son propre appareil à partir de la graine. Les fonctions de trigonométrie des navigateurs, et le petit calcul de saut fait au chargement, pouvaient différer d'un moteur à l'autre au tout dernier chiffre. Sur un parcours fait de milliers d'objets, cette poussière suffisait à faire bifurquer la construction, et deux joueurs du même salon pouvaient avoir des parcours différents.

### La correction
- La portée des sauts est écrite en dur, et les résultats de trigonométrie sont arrondis, la construction donne exactement le même parcours sur tous les navigateurs.
- Le serveur envoie l'empreinte de son parcours. Chaque joueur compare avec la sienne, et si elles diffèrent pour une raison quelconque, par exemple un vieux fichier resté dans le cache du navigateur, il reçoit directement le parcours du serveur, en plusieurs morceaux. Tout le monde joue donc toujours sur le même parcours.

### Ce qu'il faut déposer sur GitHub
- Le dossier vertigogo en entier, et le fichier README.md.

## Soixante et unième mise à jour, Richissime Destiny, Zoomalou et Vertigogo

### Richissime Destiny, miser sur quelqu'un
- Nouvelle façon de placer son argent dans le menu Mon argent, Miser sur quelqu'un. Au lieu des marchés, on mise sur une personne, un autre joueur ou un de ses proches. La personne reçoit l'argent tout de suite, et pendant douze ans on touche une part de ce que sa vie rapporte.
- Sur un joueur, sa vie vaut dix ans de ses revenus, au moins trente mille euros. Miser une année de ses revenus donne donc dix pour cent de ce qu'il gagnera chaque année. Personne ne peut céder plus de la moitié de ses revenus. Le joueur visé est prévenu, il voit dans son menu qui possède une part de lui, et il peut racheter ces parts à cent vingt pour cent de leur valeur.
- Sur un proche, il lance un projet avec ton argent, une boulangerie, un groupe de musique, une appli, un garage, un food truck et d'autres. Rien ne rentre les deux premières années, puis une part des bénéfices revient chaque année, plus généreuse quand le lien reste fort. Un projet peut faire faillite, surtout au début, ou exploser et multiplier la mise.
- Ces parts ne suivent pas les krachs. Elles suivent la vie des gens. Un joueur en prison ne rapporte rien, un joueur qui meurt éteint les parts mais verse une part de sa succession, un proche qui coupe les ponts ne paie plus, un proche qu'on sort de sa vie rend la moitié de la valeur.
- Tout le reste en tient compte. Les parts comptent dans la fortune, le classement et l'héritage, elles peuvent être saisies par la justice, les robots et le pilote automatique misent aussi, et un nouvel objectif de vie, Faire fortune en misant sur les autres, récompense ceux qui jouent ce jeu.
- On peut revendre ses parts avant la fin, à soixante-quinze pour cent de leur valeur.

### Richissime Destiny, des choix bien plus forts avec les proches
- Sortir de ta vie, pour la famille, les parents compris, les amis, les ex et les rivaux. La personne disparaît de tes proches et des événements, jusqu'au jour où elle revient peut-être frapper à ta porte.
- Rompre du jour au lendemain avec ta moitié. Si vous êtes mariés, le divorce coûte trente pour cent de l'argent disponible.
- Tout tenter pour l'amour avec un ami ou un coup de cœur, un grand geste romantique qui a bien plus de chances qu'un simple aveu, mais un refus peut tout briser.
- Entamer une liaison secrète quand on est déjà en couple, avec ses suites, avouer et partir, rompre, ou continuer en risquant que tout explose.
- Tout quitter pour reconquérir son ex, transformer une rivalité en passion, tenter de séduire une star, ou écraser un rival pour de bon.

### Richissime Destiny, les choix à tiroirs
- Quand une suite arrive des années après un choix, la scène s'ouvre maintenant sur un rappel, par exemple « Parce que tu as choisi de sortir Apolline de ta vie, il y a 7 ans, voici la suite. » Ce rappel apparaît aussi sur toutes les suites qui existaient déjà.
- Nouvelles histoires à plusieurs étages qui reviennent d'année en année. Le retour de ceux qu'on a sortis de sa vie et leur dernier appel, la liaison secrète et son bilan, l'après conquête avec la demande en mariage, la revanche du rival écrasé, le projet du proche sur lequel on a misé, la lettre à soi-même ouverte dix ans puis quinze ans plus tard, l'inconnu de la gare, la maison du grand-père, le témoin d'un accident, et le pari de jeunesse qui se règle à cinquante ans.

### Zoomalou
- Quand les voitures sont tirées au sort, un nouveau réglage Voitures possibles au tirage permet de décocher celles qu'on ne veut pas voir. Avec trois voitures cochées, le tirage se fait seulement entre ces trois-là.
- Un circuit dessiné sert maintenant pour la première course seulement. Les courses suivantes reprennent des circuits générés selon les réglages.

### Vertigogo
- Même parcours pour tous, cette fois de façon certaine. Le serveur construit le parcours et l'envoie toujours à chaque joueur, compressé et en petits morceaux, avec une empreinte vérifiée à l'arrivée. Plus aucun joueur ne construit sa propre version.
- Plus de passage à travers les objets. Les poses qui inclinaient les voitures, les maisons et les arbres et laissaient des morceaux comme le coffre sans collision sont retirées, et les bords des pentes repoussent correctement le personnage.
- Nouveau réglage Objets du parcours, avec Grand bazar. Plus de quatre cents objets différents mélangés dans tous les univers, presque jamais deux fois le même, et de nouvelles mécaniques partout, les objets qui clignotent et disparaissent par moments, et les nacelles de grande roue qui tournent.
- Nouveau mode Sans filet. Aucun filet et aucun drapeau, si rien ne te rattrape tu reprends depuis le départ. En échange la chute est ralentie et on se dirige beaucoup mieux en l'air pour tenter de se poser sur un objet plus bas.

### Ce qu'il faut déposer sur GitHub
- Les dossiers richissime, zoomalou et vertigogo en entier, et le fichier README.md.

## Soixante-deuxième mise à jour, nouveau jeu Grand Largue

### Le jeu
- Grand Largue est une course de voiliers en 3D pour un à huit marins, avec des skippers automatiques de quatre niveaux, Moussaillon, Matelot, Skipper et Amiral.
- Le vent décide de tout. Face au vent un voilier s'arrête, il faut donc remonter vers la porte au vent en louvoyant, en zigzag à environ quarante-cinq degrés du vent, et virer de bord au bon moment. Au portant, on hisse un grand spi aux couleurs du joueur, qui fait gagner presque un tiers de vitesse, mais qui part au lof si on remonte trop près du vent.
- Les risées assombrissent l'eau et poussent plus fort, les molles la rendent lisse et ralentissent. Le vent tourne doucement pendant la manche. Derrière une île ou un autre bateau, sous le vent, l'air est déventé, on peut donc voler le vent des autres.
- Départ lancé derrière une vraie ligne entre une bouée et un bateau comité, avec une procédure de départ et un rappel individuel pour qui coupe trop tôt.
- Deux parcours, la régate classique avec une porte au vent et une porte sous le vent, et le tour des îles, une boucle de portes autour d'un archipel. Un mode en alternance enchaîne les deux.
- Plusieurs manches, avec les points des vraies régates. Le premier marque un point, le deuxième deux points, et le plus petit total gagne.
- Quatre ambiances tirées au sort, lagon, côte sauvage avec son phare, couchant et nuit de lune avec un sillage qui brille.

### Commandes
- Flèches gauche et droite pour barrer, Espace pour virer de bord ou empanner tout seul, flèche haut pour hisser ou affaler le spi, flèche bas pour choquer les voiles et ralentir.
- C change de caméra, F H T G servent à regarder autour, la souris aussi.
- Sur téléphone, de gros boutons en bas de l'écran.

### Aides à l'écran
- Une rose des vents montre le secteur interdit face au vent, les meilleurs angles et la direction de la prochaine porte. Une carte montre le plan d'eau orienté vent du haut, les risées et les autres bateaux.
- La prochaine porte est marquée par des colonnes de lumière et une flèche, et des lignes pointillées montrent jusqu'où aller avant de virer.

### Vérifications
- Chaque plan d'eau est d'abord parcouru par un skipper automatique sur le serveur, et il est changé si la manche ne peut pas se terminer.
- Le serveur arbitre les passages de lignes et de portes pour tout le monde. Chaque joueur barre son propre bateau dans son navigateur.
- Tout le décor, les bateaux, la mer, les îles et les sons sont fabriqués par le code, sans fichier de modèle ni de son.

### Ce qu'il faut déposer sur GitHub
- Le dossier grand-largue en entier, le fichier public/logos/grand-largue.svg dans le dossier public/logos du site, et le fichier README.md.

## Soixante-troisième mise à jour, grande mise à jour de Richissime Destiny

### Jeux retirés
- Golfouille et Grand Largue sont retirés du site, avec leurs logos. Leurs anciennes sections plus haut restent comme archives. Le site compte maintenant onze jeux.

### Base et sécurité
- Un blocage de blackjack est corrigé. Quand deux blackjacks étaient distribués d'emblée, la partie restait ouverte pour toujours. Elle se conclut maintenant tout de suite. Le test outils/test-blackjack.js échoue sur l'ancien code et réussit sur le nouveau.
- Les fichiers de contenu sont regroupés, le dossier du jeu passe de plus de cent fichiers à soixante-treize, sous la limite de cent. Les effectifs sont identiques à l'avant (scènes, choix de vie, actions sociales, événements de groupe).
- Les anciennes sauvegardes se réparent à la reprise. Les anciens dons deviennent leurs équivalents, les parts de destin sont remboursées, les objectifs disparaissent et le rythme quinquennal devient biennal. Une partie ancienne reprise à 38 ans a été jouée jusqu'au bout sans erreur.

### Ce qui disparaît
- Les objectifs de vie et la mécanique Destin (miser sur un autre joueur) sont retirés, avec leurs réglages et leurs écrans. Un nouveau joueur est un homme par défaut.

### Rythme biennal
- Le rythme quinquennal est remplacé par un rythme biennal, deux ans par tour. Chaque joueur choisit un cap pour l'année accélérée (carrière, argent, amour, aventure ou calme), les joueurs automatiques agissent entre eux pendant cette année, et les offres adressées à un humain lui arrivent au tour suivant. Le nombre de scènes par tour va de un à quatre, deux par défaut.

### Argent et dépenses
- Les dépenses ne sont plus fixes. Elles suivent le salaire net et le train de vie. Pour un salaire net de vingt mille euros, le train de vie sobre dépense 58 pour cent, normal 73, luxueux 83 et démesuré 94. À cent mille euros, 35, 53, 75 et 104 pour cent. À un million, 15, 25, 37 et 54 pour cent. Les trains de vie luxueux ajoutent une charge sur la fortune propre au delà de deux cent mille euros.
- Deux années de suite à puiser dans ses réserves font descendre d'un cran un train de vie luxueux ou démesuré.
- L'argent sale se dépense en achats normaux jusqu'à quinze mille euros par an, et peut passer par quatre circuits de blanchiment (restaurant, immobilier, casino, façade d'entreprise) avec des frais différents. Il compte à cent pour cent dans la fortune finale. Le blanchiment automatique des découverts passe en tout dernier recours et peut être coupé.

### Dons de naissance
- Douze dons remplacent les six anciens. Chacun a un effet de départ, des effets durables et un défaut. Petit génie, Gueule d'ange, Corps d'athlète, Né sous une bonne étoile, Héritier, Bagou d'or, Flair des affaires, Mains d'or, Oreille absolue, Âme de chef, Sixième sens et Âme de baron. Vingt choix de vie sont liés à ces dons.
- Une pastille avec le don s'affiche pour tout le monde pendant les trois premières années. Elle disparaît ensuite.
- Âme de baron ouvre le milieu plus tôt, réduit la chaleur policière de quarante pour cent et le coût du blanchiment de trente-cinq pour cent. Son défaut est lourd et une vie honnête reste possible. Cinq sommets s'ouvrent après le troisième cartel, empire mondial, prison de luxe (peines réduites de moitié), rachat de la dette d'un petit pays, police d'une ville achetée (moins d'arrestations) et barils de billets enterrés qui perdent deux pour cent par an.

### Joueurs automatiques
- Douze personnalités (Requin, Comptable, Bagarreur, Séducteur, Parrain, Rêveur, Loyal, Flambeur, Vengeur, Opportuniste, Sage, Électron libre) pèsent sur leurs projets, leurs actions sociales, leurs réponses, leur train de vie et leur pardon. Le type et un adjectif s'affichent trois ans, comme le don.

### Nouvelles carrières
- Dix carrières exceptionnelles, acteur, créateur de contenu adulte (plateforme OnlyFanz), braqueur, pilote de course, joueur de poker, streamer et e-sport, faussaire d'art, mercenaire, cascadeur et archéologue sous-marin, avec six scènes chacune. Le détail est dans CARRIERES_EXCEPTIONNELLES.md.

### Placements concrets
- Un nouveau bloc du menu Mon argent propose chaque année des offres. Vingt-quatre commerces et franchises en quatre paliers, des forêts et des vignobles, des collections, de vrais clubs de football et de rugby, des mines et du pétrole (forage financé à crédit), et des prêts au noir. Chaque bien a sa fiche repliable, un gérant au choix (toi, honnête, brillant ou bon marché) et ses aléas, incendie, gel, grève, scandale, expertise douteuse, promotion ou relégation.
- Les dettes trop lourdes mènent à la faillite personnelle de quatre à sept ans, avec prélèvement de trente pour cent du salaire et interdiction d'acheter ou d'emprunter. D'anciens créanciers peuvent revenir quand on redevient riche. Un prêt au noir grossit de trente-cinq pour cent par an et finit mal si on ne le rembourse pas.
- Un mégaprojet et une cryptomonnaie personnelle sont proposés aux grandes fortunes, sans seuil fixe. Chaque joueur a son propre seuil et sa propre fenêtre d'invitation.
- Les joueurs automatiques utilisent ces placements.

### Noms réels
- Les employeurs, franchises, clubs, vignobles et marques sont de vrais noms. Les scènes sensibles utilisent des jeux de mots à la manière de GTA, par exemple La Cosa Nostrilla, Lemon Brothers ou Enrone Energy. Les célébrités des scènes sont de vrais noms légèrement parodiés, comme Taylor Swiftie, et les villes inventées laissent place à trente vraies villes. La liste de lib/stars.js n'a pas changé.

### Vie sociale
- Quatre gestes permanents avec les proches (prendre des nouvelles, passer du temps, demander conseil, faire un présent). Les proches perdus de vue n'apparaissent plus dans la liste.
- Les petits objectifs sous le nom du joueur, ajoutés puis retirés à la demande du créateur. Il n'y en a plus.
- Quatorze actions qui n'avaient presque aucun effet reçoivent des issues variées.

### Bilan de l'année
- Le bilan est regroupé par thèmes (justice, santé, proches, jeux, travail, argent, vie). Les quatre lignes les plus importantes de chaque thème restent visibles et le reste se déplie. Les doublons disparaissent et le blackjack tient en une ligne.

### Vérifications faites
- Cent cinquante parties automatiques en rythme annuel et cent en rythme biennal sans aucune erreur. Fortune finale médiane autour de trois millions, proche de l'ancienne version (2,7 millions), avec 1 à 2 pour cent de joueurs en négatif.
- Le serveur démarre, la page se charge dans un navigateur, la création d'un salon, le départ et l'écran du menu Mon argent s'affichent sans erreur.
- Non vérifié, une vraie partie à plusieurs humains, l'équilibre ressenti en jouant, et le déploiement sur Render.
- Interface Ma vie fusionnée. Les quatre onglets Vie, Proches, Biens et Carrière deviennent une seule page avec quatre sections repliables. Le journal et les proches sont ouverts par défaut, les biens et la carrière se déplient d'un clic.
- Variantes des événements récurrents. Un événement peut maintenant porter plusieurs textes d'introduction, le moteur tire au hasard entre l'original et les variantes, sans toucher aux choix ni aux effets. Trente-quatre événements récurrents reçoivent quatre variantes chacun, soit cent trente-six textes, dans lib/content/70_variantes_evenements.js.
- Trois jauges par proche, confiance, complicité et respect. Elles partent du lien général, bougent avec les quatre gestes permanents (nouvelles, temps ensemble, conseil, présent) et s'affichent sous chaque proche.
- Ce qui n'a pas pu être vérifié, une vraie partie à plusieurs humains, le ressenti de l'équilibre sur le long terme et le déploiement sur Render. Les contrôles faits, cent vingt parties simulées sans échec, test du blackjack, ancienne sauvegarde migrée, départ du serveur depuis un dossier propre et page chargée dans un vrai navigateur sans erreur.

### Ce qu'il faut déposer sur GitHub
- Les dossiers richissime et common en entier, les fichiers package.json et README.md, et supprimer les dossiers golfouille et grand-largue ainsi que les fichiers public/logos/golfouille.svg et public/logos/grand-largue.svg.


## Soixante-quatrième mise à jour, nouveau jeu 3D Deadlight

Un nouveau dossier à la racine, deadlight, avec son game.json, son server.js et son dossier public. Il est monté tout seul, comme les autres jeux, sur /deadlight. Il utilise le même socle de salons (common/room-kit.js) et le three.js déjà fourni par le site, aucune dépendance de plus.

### Le jeu, 2 à 8 pilotes
- Course-poursuite néon en 3D à la troisième personne. La moto avance toute seule, sans jamais s'arrêter ni descendre sous une vitesse minimale, et laisse derrière elle une traînée lumineuse mortelle. Le dernier pilote en vie gagne la manche. Les points vont aux derniers à tomber, avec points doubles à la dernière manche si le réglage est coché.
- Commandes, flèches gauche et droite pour tourner, Espace pour sauter, Maj pour le boost. Sur téléphone, la moitié gauche ou droite de l'écran tourne et deux boutons font sauter et accélérer.
- La direction est progressive. Le guidon s'engage et revient avec de l'inertie, et la moto tourne moins vite quand elle va plus vite. En l'air, le contrôle tombe à trente pour cent.
- Le saut a une vraie trajectoire, montée, vol, réception, avec un long délai de presque trois secondes entre deux sauts. Une rampe lance la moto selon sa pente.
- La traînée suit le saut. Là où la moto est en l'air, le ruban reste en hauteur, donc on passe dessous, et on peut survoler une traînée posée au sol si on saute au bon moment. Sa propre traînée devient mortelle après six dixièmes de seconde. Une traînée adverse est mortelle presque tout de suite.
- Les traînées disparaissent de la plus ancienne à la plus récente. La durée est un réglage, neuf, quatorze ou vingt-deux secondes.
- Rester bloqué plus de cinq secondes contre un mur ou un obstacle fait exploser la moto. Un avertissement compte les secondes à l'écran.
- Le boost est un réglage, activé par défaut. Une courte accélération, puis neuf secondes de recharge.
- Six arènes avec des rampes, des ponts qu'on traverse dessus ou dessous, des plateformes, des obstacles, des passages étroits et des zones d'élan, le port, les toits, le désert néon, l'usine, l'autoroute et le parc. Chacune a ses couleurs et son décor lointain. Le départ se fait en tourbillon pour éviter les chocs de face dès les premières secondes.
- Quatre niveaux de pilotes automatiques, Apprenti, Habitué, Champion et Prodige. Ils simulent leurs options avec la vraie physique, évitent les traînées, cherchent les grands espaces, sautent par-dessus les pièges et tentent de couper les trajectoires. Un joueur déconnecté est remplacé par un pilote automatique, et reprend la main en revenant.

### La synchronisation
- Le serveur est le seul juge. Il fait tourner la physique à soixante pas par seconde, décide seul des collisions et des éliminations et envoie l'état vingt fois par seconde. Aucun navigateur ne peut tuer une moto ni se dire vivant. Tout le monde voit donc les mêmes éliminations, au même pas de simulation.
- Un seul fichier de physique, public/game/dlsim.js, est utilisé par le serveur et par les navigateurs. Les bots et la prédiction utilisent aussi ce fichier.
- Chaque navigateur cale son horloge sur celle du serveur par des échanges de ping. Il joue sa propre moto légèrement en avance, selon sa latence, et envoie chaque entrée étiquetée par le numéro de pas pour lequel elle est faite. Le serveur l'applique à ce pas exact. Si une entrée arrive en retard, le serveur garde la direction tenue, sans jamais inventer de saut ni de boost, et le navigateur augmente sa marge. Quand le serveur répond un état différent, le navigateur rejoue ses entrées depuis cet état et lisse la correction.
- Les autres motos sont reconstruites à partir des états reçus, interpolées entre deux messages et prolongées avec la même physique quand un message tarde. Les traînées viennent uniquement du serveur, donc tout le monde voit les mêmes traînées aux mêmes endroits.
- Le départ de manche est calé sur l'horloge du serveur. Le compte à rebours et le premier pas de simulation sont les mêmes pour tous.
- Un joueur qui recharge la page retrouve la manche en cours, ses traînées et sa moto.

### Vérifications faites
- Simulation réseau avec un vrai serveur de jeu et quatre joueurs à latence variable, quatre manches chacun. Avec 15 ou 40 millisecondes de latence, aucune correction n'a été nécessaire et l'écart maximal entre la moto prédite et celle du serveur est de 0,004 unité. Avec 80 millisecondes, jusqu'à 5 petites corrections de 0,17 unité au plus. Avec 150 millisecondes de latence et des pics de retard, jusqu'à 16 corrections de 0,32 unité au plus. L'écart entre l'endroit où un joueur voit une autre moto et sa vraie position serveur est de 0,05 à 0,4 unité en médiane, et de 0,5 unité à 4,8 unités au pire des cas à 95 pour cent selon la qualité du réseau.
- Quatre vrais navigateurs en parallèle, avec un retard artificiel de 10 à 160 millisecondes dans les deux sens, deux manches complètes avec quatre bots. Les éliminations reçues sont identiques sur les quatre pages et les classements finaux aussi.
- Trente parties automatiques de deux à huit pilotes, de tous niveaux, sans erreur. Une manche dure en médiane onze secondes, vingt et une secondes pour neuf manches sur dix, et quarante et une secondes au maximum. Ce sont des manches courtes et nerveuses, un peu plus longues avec peu de joueurs.
- Un pilote automatique Champion seul dans l'arène survit souvent deux minutes. Un pilote Habitué tombe en vingt à trente secondes.
- Le serveur démarre depuis un dossier propre, le site liste douze jeux, la page se charge, un salon se crée, la partie démarre, un rechargement de page en pleine manche retrouve la manche, sans erreur dans le navigateur.
- Non vérifié, une vraie partie à plusieurs joueurs humains sur Internet, la sensation de conduite et le réglage fin de la maniabilité, et le déploiement sur Render. Les couleurs et les effets ont été vus sur capture d'écran avec un rendu logiciel, donc la fluidité réelle sur un ordinateur ou un téléphone n'est pas mesurée.
- Le dossier deadlight contient treize fichiers, sous la limite des cent.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier, le fichier public/logos/deadlight.svg et le fichier README.md. Il n'y a rien à supprimer.


## Soixante-cinquième mise à jour, Deadlight refait en grand

Le dossier deadlight est entièrement repris, avec des arènes beaucoup plus grandes et un rendu graphique refait de zéro. Le serveur, le réseau et la synchronisation ne changent pas.

### Les arènes
- Les six arènes sont redessinées et plusieurs fois plus vastes. Le port fait 300 sur 216, les toits 264 sur 264, le désert 352 sur 236, l'usine 284 sur 204, l'autoroute 384 sur 160 et le parc 296 sur 236.
- Chacune a ses grandes zones ouvertes, ses couloirs étroits, ses rampes, ses ponts qu'on passe dessus ou dessous et ses plateformes. Les ponts des toits forment une boucle dans les airs, l'autoroute a une chaussée surélevée et un échangeur, le désert a une mesa, des dunes et deux canyons, l'usine a deux rangées de murs décalées et un réacteur central, le parc a un plateau et une passerelle haute.
- La physique est réglée pour ces tailles. La moto va plus vite (vitesse de base 32, boost 50), tourne un peu plus large et saute un peu plus haut.
- La durée de vie des traînées passe à huit, douze ou vingt secondes, pour que les manches ne s'éternisent pas dans de grands espaces.
- Les pilotes automatiques voient plus loin et anticipent plus tôt pour s'adapter aux grandes cartes.

### Le rendu
- Nouveau moteur de rendu sur mesure. Sol en grille lumineuse avec ombres de contact, ciel propre à chaque arène, skyline lointaine (ville, grues du port, cheminées d'usine, dômes du parc, crêtes du désert), blocs sombres aux arêtes néon, rampes à chevrons animés, murs d'énergie sur les bords.
- Halo lumineux, vignettage, flou de vitesse au boost, fondu au gris à l'élimination. Si la carte graphique ne sait pas faire ce halo, le jeu s'affiche sans lui.
- Moto entièrement redessinée avec pilote, roues qui tournent, phare, flamme de boost. Traînée en ruban lumineux avec impulsions. Explosions avec onde de choc, éclats et étincelles.
- Mini-carte en bas à gauche avec les traînées et les motos, compteur de vitesse, jauges de saut et de boost avec leur touche, caméra d'introduction qui tourne autour de l'arène avant le départ.
- Trois niveaux de qualité dans les réglages. Sur téléphone, les boutons et jauges sont déplacés pour libérer les pouces.

### Vérifications faites
- Toutes les arènes ont été contrôlées par un programme, un seul sol connecté, huit départs sur du sol libre, aucun recouvrement involontaire.
- Parties automatiques entre pilotes de tous niveaux, sans erreur. Avec huit pilotes, une manche dure en médiane entre quinze et quarante-six secondes selon la durée des traînées.
- Simulation réseau, avec 40 millisecondes de latence aucune correction n'est nécessaire, avec 120 millisecondes et des pics de retard quelques petites corrections d'au plus 0,32 unité sur la moto du joueur.
- Quatre vrais navigateurs en parallèle avec retard artificiel, les éliminations et les classements finaux sont identiques sur les quatre pages. Un rechargement en pleine manche retrouve la manche.
- Parties jouées en navigateur sur ordinateur et en émulation de téléphone, aux qualités moyenne et basse, sans erreur.
- Non vérifié, une vraie partie à plusieurs joueurs humains sur Internet, la sensation de conduite et l'équilibre réel, la fluidité sur une vraie carte graphique ou un vrai téléphone (les essais ont été faits avec un rendu logiciel), et le déploiement sur Render.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier et le fichier README.md. Il n'y a rien à supprimer.


## Soixante-sixième mise à jour, commandes et vitesse de Deadlight

Seul le dossier deadlight change.

### Les commandes
- La flèche haut ne fait plus sauter et la flèche bas ne lance plus le boost. C'étaient les deux touches qu'on frôle sans le vouloir en tournant, et la cause la plus probable des sauts et des boosts qui semblaient partir tout seuls. Le saut est maintenant sur Espace uniquement, le boost sur Maj ou B uniquement.
- Les touches sont enregistrées avec leur heure exacte, et chaque pas de la simulation relit l'état des touches à l'instant pour lequel il est joué. Avant, l'état n'était lu qu'une fois par image, donc un affichage qui ralentit un instant pouvait prolonger un virage après le relâchement, ou faire perdre un appui plus court qu'une image. Un appui reste pris en compte au minimum cinquante millisecondes.
- Les touches sont aussi relâchées quand la fenêtre perd le focus ou que l'onglet passe en arrière-plan.
- Le guidon revient plus vite quand on relâche, pour que la moto ne continue pas de tourner après le virage. Il s'engage un peu plus doucement pour des virages plus fluides.
- Ma moto est affichée entre deux pas de simulation, donc le mouvement est fluide sur les écrans à cent vingt ou cent quarante-quatre images par seconde. Quand le serveur corrige la position ou le cap, la correction est lissée au lieu d'être instantanée.
- La marge d'avance sur le serveur est un peu plus large, ce qui réduit les entrées arrivées en retard sur un réseau irrégulier.
- Quand la manche est finie, la moto du gagnant ne continue plus d'avancer côté navigateur pendant que le serveur l'a arrêtée.

### La vitesse
- La vitesse automatique est plus lente, 110 km/h affichés. La moto ne descend jamais en dessous.
- La flèche haut, ou Z et W, accélère jusqu'à un palier de 150 km/h, le même pour tout le monde. Quand on relâche, la moto revient en douceur à 110. Sur téléphone, un bouton jaune VITESSE s'ajoute à côté de Saut et Boost.
- Le boost, s'il est activé, monte à 190 km/h.
- Plus on va vite, plus la moto tourne large.
- Les traînées durent un peu plus longtemps pour garder la même longueur malgré la vitesse réduite, onze, dix-sept ou vingt-huit secondes.
- Les pilotes automatiques utilisent aussi l'accélération et voient un peu plus loin.
- Tous ces réglages sont en tête du fichier public/game/dlsim.js (V0, VA, VB, UP, DOWN) si tu veux ajuster la vitesse.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier et le fichier README.md. Il n'y a rien à supprimer.



## Soixante-septième mise à jour, sauts limités par manche dans Deadlight

- Nouveau réglage du salon, Sauts par manche, avec quatre choix, aucun, un seul, deux ou illimités. Le choix par défaut reste illimité, comme avant.
- Le compte est tenu par la physique partagée, donc le serveur et chaque navigateur comptent exactement pareil et un saut refusé est refusé partout. Le compte repart de zéro à chaque manche.
- Une rampe lance toujours la moto en l'air, même quand il n'y a plus de saut, car ce n'est pas un saut du pilote.
- À l'écran, la jauge de saut affiche le nombre de sauts restants. Avec aucun saut, la jauge et le bouton de saut sur téléphone disparaissent. Les pilotes automatiques respectent la limite.
- Vérifié, la physique refuse bien les sauts au-delà de la limite pour chacun des quatre choix, des parties de pilotes automatiques tournent sans erreur avec un et zéro saut, la simulation réseau reste propre, et dans un navigateur la jauge passe de un à zéro après un saut. Non vérifié, une partie réelle à plusieurs humains.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier et le fichier README.md. Il n'y a rien à supprimer.


## Soixante-huitième mise à jour, explosion immédiate dans Deadlight

- Quand ta moto touche une traînée déjà connue, l'explosion part à l'instant de l'impact sur ton écran. Avant, elle attendait la confirmation du serveur, soit entre un dixième et un quart de seconde selon la connexion, pendant lesquels la moto traversait la ligne. Le serveur reste le seul juge. S'il ne confirme pas l'élimination, l'explosion annoncée est annulée et la moto réapparaît, ce qui n'est jamais arrivé dans les essais. Une traînée adverse toute fraîche, qui vient d'apparaître devant toi, est toujours confirmée par le serveur comme avant.
- L'explosion est refaite. La moto se disloque, plaques de carénage, deux roues et casque du pilote projetés, flash, boule de lumière, onde de choc au sol, pilier de lumière, deux petites explosions en cascade, braises qui montent et trace de brûlure qui s'estompe. Les couleurs sont celles du pilote.
- Pour ta propre élimination, l'image passe au ralenti environ une seconde avec un coup de caméra, la caméra tourne autour de l'explosion puis te fait suivre un autre pilote encore en vie.
- Vérifié, dans une simulation avec quatre joueurs et des bots, 24 éliminations sur 24 ont été annoncées par le navigateur avant la confirmation du serveur, sans aucune fausse annonce ni annulation, avec 60 ou 120 millisecondes de latence. Les explosions ont été vues sur captures d'écran. Non vérifié, la sensation en vraie partie et le rendu sur une vraie carte graphique.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier et le fichier README.md. Il n'y a rien à supprimer.


## Soixante-neuvième mise à jour, pilotes automatiques refaits dans Deadlight

- Les pilotes automatiques sont entièrement réécrits. Mesures faites avant la refonte, même au niveau prodige, les motos passaient entre 17 et 35 pour cent de leur temps collées aux bords, jusqu'à 24 pour cent bloquées contre un obstacle, et mouraient sans rien attaquer. Maintenant elles ne frottent plus les murs, le temps passé contre un bord tombe à environ 1 à 5 pour cent et le temps bloqué à presque zéro.
- Comment ils réfléchissent. À chaque décision, le pilote joue plusieurs trajectoires avec la vraie physique du jeu, virages, sauts, accélération et boost. Il pénalise tout contact avec un mur, tout passage près d'un bord, et surtout les trajectoires qui finissent dans une poche fermée. Il prolonge aussi chaque adversaire en ligne droite avec sa vraie vitesse, et refuse un passage derrière lui car il y mourrait.
- Le territoire. Chaque pilote compte les zones qu'il peut atteindre avant les autres, et cherche à en garder beaucoup plutôt qu'à se faire enfermer.
- L'attaque. Le pilote cherche à couper la route d'un adversaire juste devant lui, dans une fenêtre d'un dixième à trois quarts de seconde. Au niveau champion et prodige, il vérifie avant d'attaquer en simulant les neuf esquives possibles de l'adversaire, tourner à gauche ou à droite plus ou moins tôt, ou sauter, avec un temps de réaction humain. Si aucune ne passe, l'attaque a un énorme bonus. Prodige utilise aussi l'accélération et le boost comme coup de poignard pour arriver au croisement avant l'adversaire, ce qui donne les petits coups difficiles à esquiver.
- L'esquive. Les pilotes sautent par dessus une traînée quand rien d'autre ne passe, dans la limite des sauts autorisés par le salon.
- Les quatre niveaux. Débutant réfléchit rarement et se trompe souvent, sans attaquer. Moyen survit correctement et attaque peu. Champion attaque et vérifie une attaque à la fois. Prodige a la plus longue vue, ne se trompe jamais volontairement, vérifie deux attaques à la fois et enchaîne les coups.
- Les départs sont corrigés. Sur certaines cartes, plusieurs motos naissaient face à un bâtiment sans la place de tourner et mouraient dans les deux premières secondes. Le cap de départ est maintenant choisi pour laisser au moins 75 unités libres devant chaque moto, en gardant le tourbillon autant que possible.
- Un régulateur protège le serveur. Si les pilotes prennent trop de temps de calcul, ils réfléchissent moins souvent au lieu de ralentir le jeu. Leurs décisions sont aussi réparties dans le temps pour éviter une pointe.

### Vérifié
- Huit pilotes prodige sur six cartes, plus aucun blocage contre les murs, temps passé contre un bord entre 0,5 et 2,5 pour cent contre 17 à 35 pour cent avant, temps bloqué à presque zéro. 55 éliminations par un adversaire sur 59 morts, seulement 4 morts dans sa propre traînée, avant la refonte 31 sur 84.
- Des duels à deux pilotes sur toutes les cartes confirment l'échelle de difficulté. Prodige bat moyen 18 à 5, prodige bat champion 10 à 8 avec 6 manches nulles, champion bat moyen 14 à 6, moyen bat débutant 19 à 4. Dans un match à huit avec les quatre niveaux mélangés, débutant survit en moyenne 20 secondes, moyen 44 et champion et prodige 72.
- Un décalage d'un pas entre la trajectoire prévue et celle jouée a été trouvé et corrigé pendant les essais, c'est ce qui faisait rater les virages près des murs.
- Coût serveur, environ 2 millisecondes par pas de 60e de seconde en moyenne avec huit pilotes, avec de rares pointes plus longues, le régulateur espace alors les décisions.
- La simulation réseau reste propre, un rechargement de page en pleine manche fonctionne dans un navigateur sans erreur, l'archive décompressée démarre le serveur, tous les fichiers passent le contrôle de syntaxe, aucun deux-points dans les textes.

### Limite connue
- Entre pilotes très prudents, les manches peuvent durer. Avec huit prodige seulement, la durée médiane est d'environ 100 secondes et 2 manches sur 9 vont jusqu'à la limite de 150 secondes, qui donne alors une manche nulle. Face à des humains, qui meurent plus vite, les manches sont plus courtes. Le jeu pousse les pilotes à attaquer davantage quand la manche s'allonge ou qu'il ne reste qu'un adversaire.

### Non vérifié
- Le ressenti réel face à des humains, il faut jouer pour juger si prodige est assez difficile ou trop dur, les réglages de chaque niveau sont en tête du fichier public/game/dlbot.js (horizon, err, atk, ver).
- Une vraie partie à plusieurs humains par internet.
- Le coût sur le serveur Render réel et plusieurs salons en même temps.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier et le fichier README.md. Il n'y a rien à supprimer.


## Soixante-dixième mise à jour, Deadlight plus rapide, plus épuré, plus nerveux

- Les motos vont beaucoup plus vite. Vitesse automatique de 180 km/h affichés, 230 km/h en accélérant et 300 km/h en boost. Le guidon tourne plus vite et revient plus vite pour que la moto reste maniable.
- Les traînées durent beaucoup moins, trois secondes en court, cinq en normal, huit en long. Le réglage par défaut reste normal. Une ligne est un danger immédiat, plus un mur à mémoriser.
- La minimap est supprimée, il ne reste que ce qu'on voit à l'écran.
- Les six cartes sont refaites épurées, sept ou huit éléments chacune, un sol net et des arènes plus compactes. Le port a un quai central et quatre conteneurs, les toits une terrasse et quatre tourelles, le désert une mesa avec deux dunes et trois monolithes, l'usine deux murs décalés et un réacteur, l'autoroute une route haute et quatre panneaux, le parc un plateau et quatre monolithes.
- Les pilotes automatiques sont repris pour cette vitesse. Ils attaquent plus vite quand la manche s'allonge.

### Vérifié
- Huit pilotes prodige sur les six cartes, 59 éliminations par un adversaire sur 60 morts, une seule mort dans sa propre traînée, temps contre un bord entre 0,3 et 3 pour cent, plus de blocage. En duel prodige bat moyen 15 à 8. Dans un match mélangé, débutant est le plus faible, les trois autres niveaux bien au dessus.
- La simulation réseau reste propre, un rechargement en pleine manche fonctionne sans erreur, la carte des toits a été vue en capture d'écran.

### Limites
- Avec huit prodige seuls, la durée médiane d'une manche est d'environ 80 secondes et deux manches sur neuf vont à la limite de 150 secondes. Face à des humains, les manches seront plus courtes.
- Non vérifié, la sensation réelle de la vitesse et des traînées courtes, qui se règlent en tête de public/game/dlsim.js (V0, VA, VB, W0) et de dlrules.js (LIFE), l'équilibre des cartes, et une partie réelle à plusieurs sur internet.

### Ce qu'il faut déposer sur GitHub
- Le dossier deadlight en entier et le fichier README.md.
- À supprimer, le fichier deadlight/public/js/minimap.js.


## Soixante et onzième mise à jour, le site entier plus rapide

- Les pages, scripts, styles et modèles 3D sont maintenant compressés avant d'être envoyés. Les trois gros modèles de Vertigogo passent de 9,6 Mo à environ 3,5 Mo sur le réseau, la bibliothèque 3D de 608 Ko à 153 Ko, et un personnage de 590 Ko à 262 Ko.
- Un cache est ajouté. Les images et modèles sont gardés une semaine chez le joueur, la bibliothèque 3D et les personnages un mois. Le reste est revalidé à chaque visite et ne se retélécharge que s'il a changé.
- Les éléments partagés sont rangés une seule fois dans le dossier common, la bibliothèque 3D et son complément, et les cinq personnages qui étaient copiés à l'identique dans Bouskaille et Vertigogo. Le navigateur les garde d'un jeu à l'autre, ce qui économise 2,9 Mo de doublon et plusieurs téléchargements quand on enchaîne les jeux.
- Une résolution automatique est ajoutée à tous les jeux 3D qui n'en avaient pas, Deadlight, Zoomalou, Pagaille Party et Main Morte. Si l'écran passe sous 40 images par seconde, la résolution baisse par petits paliers jusqu'à 62 pour cent, puis remonte doucement quand tout redevient fluide. Elle ne s'active pas sur un écran limité à 30 images par seconde, et Bouskaille et Vertigogo gardent leur réglage maison.
- Gaeboub-up, le lien et les deux fichiers de test de développement sont retirés du site en ligne.
- Constaté en vérifiant l'audit, la résolution automatique de Bouskaille et Vertigogo et le respect du mode mouvement réduit existaient déjà, ils n'ont pas été refaits.

### Vérifié
- Les douze jeux s'ouvrent sans aucune erreur, tous les fichiers partagés se chargent, la compression est bien active, et une partie de Deadlight dans un navigateur se déroule sans erreur. La résolution automatique a été testée avec un faux chronomètre, elle baisse à 22 images par seconde, ne bouge pas à 30 stables, et remonte à 60.
- Non vérifié, le gain réel sur un téléphone et sur Render.

### Ce qu'il faut déposer sur GitHub
- Les fichiers de ce ZIP, en gardant leurs dossiers. Le fichier package.json et package-lock.json sont modifiés, Render installera tout seul le nouveau module de compression.
- À supprimer, le dossier bouskaille/public/assets/chars, les trois fichiers three-extras.js de bouskaille, pagaille, vertigogo et zoomalou dans leur dossier public/js, et le dossier vertigogo/public/assets/chars, ainsi que gaeboub-up/public/test-phase2.html et test-phase2.js.


## Soixante-douzième mise à jour, Deadlight plus vivant

- Un bruit de vent s'ajoute quand la moto approche de sa vitesse maximale. Il monte avec la vitesse et reste discret.
- De fines lignes de vitesse apparaissent sur les bords de l'écran à haute vitesse. Elles sont coupées en qualité basse et avec le mode mouvement réduit.
- Les shaders de l'arène sont précompilés à la construction de la carte, ce qui évite un petit accroc à la première image de la manche.
- Constaté en vérifiant l'audit, le pool de particules, les étincelles au contact des murs et la qualité moyenne par défaut sur mobile existaient déjà. Mauvaises Langues est déjà soigné en jeu, rien n'y a été changé.
- Non fait, les reflets au sol, la lueur des murs de bordure, le sifflement de frôlement et les skins, pour ne pas surcharger le jeu.

### Vérifié
- Les lignes de vitesse s'affichent bien pendant l'accélération, sans aucune erreur dans la console.
- Non vérifié, le rendu sur téléphone et le ressenti réel du vent.

### Ce qu'il faut déposer sur GitHub
- Les fichiers de ce ZIP, en gardant leurs dossiers. Rien à supprimer.


## Soixante-treizième mise à jour, confort sur téléphone et petits défauts

- Gaeboub-up sur téléphone, les noms des cases sur les côtés du plateau ne se cassent plus lettre par lettre. Ces cases passent en colonne comme celles du haut et du bas, et l'argent des joueurs n'est plus recouvert. Le titre de l'accueil tient sur une seule ligne.
- Le petit bouton de retour vers Picuite Games, quand il est posé au milieu du bord gauche, devient plus petit, collé au bord et plus discret sur écran étroit. Il ne passe plus sur les textes.
- Cristal Tordu et Main Morte, le bouton des réglages en haut à droite était un rectangle blanc brut. Il est maintenant rond et translucide comme dans les autres jeux, grâce à un style de bouton rond rangé une seule fois dans le kit commun.
- Vertigogo, une petite pastille « Chargement du parcours » s'affiche pendant l'attente des modèles ou du parcours, puis disparaît au départ de la partie.
- Constaté en vérifiant l'audit, le grand bazar de Vertigogo n'était déjà chargé que quand une partie en a besoin. Mine de Rien, Cristal Tordu, Main Morte et Mauvaises Langues sont déjà soignés en jeu, rien d'autre n'y a été changé.

### Vérifié
- Les douze jeux s'ouvrent sans erreur. Gaeboub-up a été vu en partie réelle à deux joueurs et une IA dans un écran de téléphone de 390 pixels, avant et après la correction. Les écrans de Cristal Tordu et de Main Morte ont été revus après le changement du bouton.
- Non vérifié, le rendu sur un vrai téléphone, et la pastille de Vertigogo sur une connexion lente, où elle reste visible plus longtemps.

### Ce qu'il faut déposer sur GitHub
- Les fichiers de ce ZIP, en gardant leurs dossiers. Rien à supprimer.


## Soixante-quatorzième mise à jour, Richissime Destiny

- La sauvegarde automatique des parties, toutes les vingt secondes, s'écrit maintenant hors de la boucle principale du jeu, donc elle ne peut plus provoquer le moindre à-coup pendant une partie. La sauvegarde de sécurité à l'arrêt du serveur reste immédiate. Le fichier n'est toujours réécrit que si l'état a changé.
- Sur téléphone et tablette, le titre Richissime Destiny était en partie caché par le bouton de retour vers Picuite Games, il est décalé.
- Constaté en vérifiant l'audit, la mise en page téléphone de Richissime Destiny est déjà bonne, avec trois onglets en bas, Jeu, Moi et Autres. Bouskaille, Zoomalou, Pagaille Party et l'accueil du site sont déjà soignés, rien n'y a été changé.
- Non fait, volontairement, les illustrations par âge de la vie, l'avatar qui vieillit et la frise animée. Ils demandent des images que je ne peux pas créer, ou ajouteraient beaucoup d'éléments à un jeu qui est déjà dense. Ils restent possibles plus tard avec des images venues de ChatGPT gratuit.

### Vérifié
- Une vie solo jouée sur un écran de téléphone, sans erreur, et la sauvegarde asynchrone a bien écrit le fichier sans laisser de fichier temporaire.
- Non vérifié, une longue partie à plusieurs sur Render.

### Ce qu'il faut déposer sur GitHub
- Les fichiers de ce ZIP, en gardant leurs dossiers. Rien à supprimer.


## Soixante-quinzième mise à jour, Richissime Destiny, le moteur et l'équilibre

Première des trois parties de la grande refonte de Richissime Destiny. Celle-ci touche le moteur du jeu, pas l'écran.

- Les trains de vie, les prêts au noir et le choix du gérant des placements sont supprimés. Chaque placement concret est géré par un gérant honnête, sans choix à faire.
- Le blanchiment est automatique. Chaque année, l'argent sale passe par un circuit propre, avec des frais, sans ajouter de pression policière. Il ne t'envoie plus en prison pour rien.
- Les proches se limitent aux amis et aux amours. La famille, les voisins, les rivaux et les ennemis ne sont plus proposés dans les listes ni dans les actions.
- Les noms d'entreprises et les domaines sont cohérents. Les métiers ont maintenant un vrai employeur adapté au secteur, et les titres de sport ressemblent à « vedette nationale du club de Toulouse ». Un nouveau fichier lib/employeurs.js s'en occupe.
- Les dépenses restent raisonnables par rapport au salaire. Sur douze parties simulées, les années où les dépenses dépassent 3 pour cent du patrimoine sont passées de 13 à 3 pour cent des années adultes. Les frais sur la fortune sont aussi plus doux.
- Placements, les offres excluent les noms déjà possédés, adaptent leur prix à ta fortune et n'affichent plus de petites offres quand tu es riche. Le forage a changé. Une campagne tous les trois ans au plus, environ une chance sur cinq de réussir, et le message annonce le coût, l'apport et la part empruntée.
- Le relais ne s'arrête plus à 55 ans. Quel que soit l'âge de ta mort, tu reprends un joueur automatique encore en vie.
- La paix dure. Après une réconciliation, aucune hostilité ne repart pendant plusieurs années, ni de la part des robots, ni par les querelles automatiques.
- Les actions entre joueurs tournent davantage. Chaque joueur a ses goûts, les actions déjà vues reviennent moins, et deux jeux interactifs s'ajoutent aux défis, pierre feuille ciseaux et le chiffre mystère, en plus du blackjack et du poker. Les duels entre robots utilisent aussi ces jeux.
- Les choix de vie sont plus variés d'une partie à l'autre. Le jeu s'adapte à la vie en cours, avec de temps en temps un choix hors du commun,.
- Cohérence des choix. Un sportif de haut niveau ou un artiste ne reçoit plus des propositions de bureau, de stage ou de fête d'entreprise. Les études et les métiers scientifiques demandent le bon parcours.
- Nouvelles suites de choix, 33 scènes « parce que tu as choisi... » rangées dans lib/content/80_echos.js. Elles reviennent après un projet, entre 2 et 9 ans plus tard, environ une fois sur trois et au plus deux en attente.
- Bug des cases impossibles à cliquer, qui laissait une année vide. L'écran ne se redessine plus quand rien n'a changé, et il attend la fin d'un appui en cours avant de se redessiner.

### Vérifié
- Huit parties complètes en rythme annuel et six en rythme deux ans par deux ans, sans erreur.
- Le relais testé sur dix parties avec un joueur humain piloté par le moteur, il s'est déclenché à 53, 59, 64, 66, 67, 70 ans et plus.
- Les deux nouveaux jeux interactifs jouent leurs manches et rendent un résultat.
- Les douze jeux du site s'ouvrent sans erreur.
- Non vérifié, une vraie partie à plusieurs sur Render, et la qualité de lecture des 33 nouvelles scènes sur de longues parties.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v75, en gardant leurs dossiers. Rien à supprimer.


## Soixante-seizième mise à jour, Richissime Destiny, la nouvelle interface

Deuxième partie, tout l'écran est refait. Aucune fonction du jeu n'est retirée en dehors de celles que tu as demandées.

- Le salon propose trois ambiances en un clic, Classique, Express et Chaos. Tous les anciens réglages restent là, repliés dans « Réglages avancés ». Les explications longues passent dans une petite bulle « i ».
- L'écran de jeu est aéré. Le haut montre l'âge, l'argent et le patrimoine. À gauche, des jauges sans texte. À droite, les joueurs en barres de fortune.
- L'année se prépare avec quatre grands onglets, Ma vie, Mon métier, Relations et Argent. Chaque idée est une tuile avec une icône et un titre, le détail est dans la bulle « i » qui ouvre un tiroir sur le côté.
- L'onglet Argent est plus clair. Les placements sont des tuiles avec leur niveau de risque, les offres à saisir sont rangées par famille et les biens possédés restent visibles avec les boutons Vendre et Forage.
- Le bilan de l'année tient sur une seule carte, la variation du patrimoine, les jauges et les trois faits marquants. Le détail complet est replié.
- Le graphique de fortune est linéaire par défaut, donc 10 millions et 500 millions ne se ressemblent plus. Un bouton passe à l'échelle compressée.
- Le style garde le bleu nuit et l'or, avec des cartes plus douces. Un nouveau fichier public/js/agenda.js porte le nouvel écran d'agenda.

### Vérifié
- Une vie complète à deux joueurs, du salon jusqu'au vote final, sans erreur dans la console, sur ordinateur.
- Le salon, l'agenda, les scènes, le bilan et les joueurs sur un écran de 390 pixels de large, sans défilement latéral.
- Un placement d'argent, une action avec un proche et une action envers un autre joueur envoyés et pris en compte.
- Non vérifié, un vrai téléphone, un mode sombre, et le comportement du tiroir sur de très petits écrans.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v76, en gardant leurs dossiers. Rien à supprimer.


## Soixante-dix-septième mise à jour, Richissime Destiny, explications

Troisième partie, elle ne contient que ce fichier d'explications, avec le détail des trois étapes et ce qui a été vérifié ou non. Les finitions de dernière minute (suites de choix un peu moins fréquentes, texte du réglage de rythme sans les quêtes, cartes du vote final au style doux) sont déjà dans les ZIP v75 et v76.

### Vérifié
- Une vie complète jusqu'au vote et à l'écran de fin, avec le graphique et son bouton d'échelle.
- Aucun deux-points dans les textes du jeu et de ce fichier.

### Ce qu'il faut déposer sur GitHub
- Dépose dans l'ordre les ZIP v75, v76 puis v77, en gardant les dossiers. Les derniers écrasent les premiers.
- Rien à supprimer. Trois nouveaux fichiers apparaissent, richissime/lib/employeurs.js, richissime/lib/content/80_echos.js et richissime/public/js/agenda.js.


## Soixante-dix-huitième mise à jour, Richissime Destiny, proches, métiers et salon

### Ce qui change
- Le métier des autres joueurs est de retour dans le panneau des joueurs, sous le nom, sur deux lignes au plus. Le lien avec toi (ami, rival, couple, ex) apparaît en petite pastille.
- Au départ, tu n'as plus qu'un meilleur ami et un ami. Les autres liens viennent de la vie.
- Dans l'onglet Relations, une seule rangée de personnes. Elle réunit tes proches et les joueurs avec qui un lien s'est créé, ami, rival, ennemi, ex ou couple. Le bouton « Un autre joueur » reste pour les autres. Choisir un joueur ouvre ses actions envers un joueur, qui comptent toujours pour une seule action par année.
- Quand tu touches un proche, une ligne dit sa situation de l'année, par exemple une rupture, un projet, un problème d'argent, une maladie, une fête ou un conflit.
- Les actions envers les proches sont refaites. Il y en a moins, de 3 à 6 par personne, et chacune a des suites. Aider un ami après une rupture, prêter de l'argent, investir dans son projet, le recommander pour un emploi, être là pendant une maladie, soutenir ou freiner la carrière de ton conjoint, demander en mariage. Les conséquences reviennent plus tard sous forme de scènes, remboursement ou non, projet qui marche ou échoue, ami qui s'éloigne ou qui se souvient. Dix nouvelles scènes de suite dans richissime/lib/content/82_proches.js.
- Les prix des actions suivent tes moyens, ils ne sont plus fixes à 60 ou 100 euros.
- Chaque béguin, ex ou ami peut être retiré de ta liste avec une action, « Passer à autre chose », « Tourner la page » ou « Mettre fin à l'amitié ».
- Le salon a une ambiance « Personnalisé », choisie au départ. Les réglages avancés sont toujours visibles sous les ambiances. Cliquer Classique, Express ou Chaos change ces réglages à l'écran pour montrer ce que l'ambiance a choisi. Modifier un réglage repasse en Personnalisé.

### Vérifié
- Six parties de bots complètes en année par année et en deux ans par deux ans, sans erreur.
- Les dix nouvelles scènes jouées plus de 300 fois dans des parties simulées, sans erreur.
- L'onglet Relations, le panneau des joueurs et le salon sur ordinateur, et le salon sur un écran de 390 pixels sans défilement latéral.
- Aucun deux-points dans les textes.
- Non vérifié, un vrai téléphone, Render, et une longue partie entre plusieurs personnes. L'équilibre des prix des actions sur de très grosses fortunes n'est vu que par simulation.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v78, en gardant leurs dossiers. Rien à supprimer. Un nouveau fichier apparaît, richissime/lib/content/82_proches.js.


## Soixante-dix-neuvième mise à jour, Richissime Destiny, enchères en direct, procès, sociétés et jeux à deux

### Ce qui change
- Toutes les enchères sont en direct, avec des mises ouvertes. Chacun voit le prix monter, qui est en tête et les dernières mises. Le chrono repart à chaque mise. Une fourchette de valeur est toujours affichée, parfois très précise, parfois très large, jamais centrée sur la vraie valeur.
- Trois sources d'enchères. L'héritage d'un joueur mort, un quart de sa fortune finale, et l'argent misé ne va à personne. Les lots surprise de la table, de temps en temps. Un bien ou une part de société que tu mets toi-même en vente avec le bouton « Aux enchères » de l'onglet Argent, avec 5 % de frais pour le vendeur.
- Les robots ne connaissent jamais la vraie valeur. Ils misent d'après la fourchette, leurs moyens et leur caractère.
- Les sociétés à deux ont un bouton « Actions » à côté du nom. Chaque année, cinq actions tournent, dont une sortie (vendre ou racheter ses parts, mettre les parts aux enchères, dissoudre) et quatre actions de gestion (capital, dividende, produit, recrutement, restructuration, contrat, second site). Une seule par année. L'associé est prévenu, ou doit accepter quand c'est une décision commune.
- Le procès ne se déclenche que lorsqu'un joueur porte plainte. Un résumé des faits est montré, puis les autres joueurs votent parmi plusieurs sentences. Les robots votent selon leurs liens et l'honnêteté.
- Le coup de bourse est une action « Lancer un plan d'investissement ». Les autres joueurs reçoivent le plan sans savoir qui le lance, avec des textes variés et crédibles. Il réussit parfois, le lanceur touche alors une commission. Il échoue parfois, le lanceur rembourse une partie de la mise. Le texte de l'ancienne scène « bon plan » est devenu neutre.
- Toutes les mises d'argent entre joueurs se choisissent librement. Trois façons, un montant, le bouton « 100 % de mon liquide », ou un petit champ « X % de mon patrimoine ». Si la mise dépasse le liquide, des placements faciles à vendre sont vendus. La maison et les sociétés ne sont jamais touchées. Cela vaut aussi pour « Proposer une partie de blackjack ».
- Nouvelles actions à deux, quitte ou double, poker à deux avec relances, dés du menteur, duel de portefeuille, débauchage d'un associé et quête secondaire à deux. Elles ne sortent pas à chaque fois, mais assez souvent. Dans les parties simulées, environ six années de joueur adulte sur dix proposent au moins un jeu à deux. Quitte ou double et le débauchage sont plus rares car ils demandent une situation précise.

### Vérifié
- Douze parties de bots complètes, six en année par année et six en deux ans par deux ans, sans erreur.
- Des parties simulées avec toutes les nouveautés, cinq jeux à deux joués plus de vingt fois chacun, les quatre types d'enchères, une cinquantaine de procès avec tous les verdicts, les onze actions de société, zéro erreur. Le prix final des enchères est en moyenne proche de la vraie valeur, sans surpayer.
- À l'écran sur ordinateur, une enchère jouée par un humain, un procès, les quatre jeux à deux, le panneau d'actions de société et le champ de mise. Le champ de mise aussi sur un écran de 390 pixels, sans défilement latéral.
- Aucun deux-points dans les textes.
- Non vérifié, un vrai téléphone pour les enchères et les jeux à deux, Render, et une longue partie entre plusieurs vrais joueurs avec plusieurs mises en même temps.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v79, en gardant leurs dossiers. Rien à supprimer.
- Nouveaux fichiers, richissime/lib/stake.js, richissime/lib/minigames2.js, richissime/lib/societes.js, richissime/lib/live.js, richissime/lib/social_actions/40_mises_et_defis.js, richissime/lib/content/84_plans.js, richissime/public/js/live.js.


## Quatre-vingtième mise à jour, Richissime Destiny, cohérence, relations, biens, enchères et mises

### Ce qui change
- Prénoms et sexe. Chaque proche et chaque joueur automatique garde toujours le même sexe, celui de son prénom. Quand une scène écrite au masculin ou au féminin tombe sur quelqu'un de l'autre sexe, le jeu choisit une personne du bon sexe ou accorde les pronoms. Nouveau fichier richissime/lib/genre.js.
- Don de naissance. Le jeu te tire doucement vers ton don, un peu plus de projets, de scènes et d'actions qui lui correspondent, sans jamais forcer. Le don et le caractère des joueurs automatiques sont de nouveau affichés pendant les trois premières années, dans le panneau des joueurs, et un projet qui colle à ton don porte la pastille « Ton don ».
- Flirts. Une personne proposée par le jeu n'entre plus dans les proches si tu refuses, remets à plus tard, annules le rendez-vous ou fuis. Elle disparaît.
- Relations. Tes proches et tous les autres joueurs sont affichés ensemble. Tu touches une personne et tu vois toutes les actions possibles avec elle, rangées par thème, même avec un meilleur ami ou ton amour. Les actions tirées pour toi cette année portent une étoile. Seules quelques actions restent propres à une situation. Les liens positifs démarrent plus vite.
- Argent et biens. Plus de commerces, de fermes ni de vignobles. Restent les forêts, les collections, les clubs de sport et les concessions. Chaque bien a un bouton « Gérer » avec quatre idées par an, qui marchent une fois sur deux ou sur trois, et que tu gères toi-même. Elles peuvent faire décoller ou flopper le bien. Nouveau fichier richissime/lib/gestion.js.
- Rendements. Le gain moyen monte maintenant avec le risque, du livret à 2 % jusqu'aux produits à effet de levier. Chaque placement affiche aussi le nombre d'années perdantes sur dix, et le pire et le meilleur cas d'une année sur dix. Les gros lots des cryptos et des produits à effet de levier sont plus rares.
- Enchères. Seulement à partir de 50 000 €. Fourchettes beaucoup plus larges, jamais centrées, avec un nom qui suit la largeur réelle. Les robots misent au fil du temps, chacun à son rythme, avec un plafond secret, et se couchent quand le prix le dépasse. Bouton « Me coucher ». Chrono plus court, 25 secondes puis 8 secondes après chaque mise. Beaucoup moins de lots surprise.
- Mises. Un seul champ de montant. Tu peux miser plus que ton argent disponible, jusqu'à ton patrimoine. Si tu perds, la banque te prête la différence. Les robots proposent bien plus de parties de blackjack, poker, dés, portefeuille et quête, acceptent de gros paris selon leur caractère et certains s'endettent pour jouer.
- Récap de l'année. Revenus, dépenses, impôts déjà retirés, placements et patrimoine sont en haut, en chiffres.
- Rappels « parce que tu as choisi ». Les suites liées à des proches secondaires sont devenues rares. Elles ne concernent que les liens forts, jamais deux en même temps, et reviennent de moins en moins. Les échos de tes vrais choix de vie sont plus variés, dix-sept nouvelles scènes, et une scène déjà vue ne revient presque plus dans la même vie.

### Vérifié
- Dix parties de bots complètes, six en année par année et quatre en deux ans par deux ans, sans erreur.
- Une simulation de 14 parties sans faute de genre. Une enchère simulée en temps réel avec un humain qui mise, qui se couche et qui ne fait rien. Une simulation de gestion de biens. Les rendements calculés par tirage au sort.
- À l'écran sur ordinateur et sur un écran de 390 pixels sans défilement latéral, une enchère avec le bouton Me coucher, l'onglet Relations avec tous les joueurs, le panneau Gérer, les rendements, le champ de mise et le récap.
- Aucun deux-points dans les textes.
- Non vérifié, un vrai téléphone, Render, et une longue partie entre plusieurs vrais joueurs. Les actions propres à une situation, comme le témoin de mariage, n'ont pas été revues une par une.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v80, en gardant leurs dossiers. Rien à supprimer.
- Nouveaux fichiers, richissime/lib/genre.js et richissime/lib/gestion.js.


## Quatre-vingt-unième mise à jour, Richissime Destiny, tirage de voie, carrières qui changent le monde, gestion refaite et rééquilibrage

### Ce qui change
- Tirage de voie. À la fin du collège, à 15 ans (et non 16, c'est l'âge où le lycée se choisit dans le jeu), le destin tire au sort trois voies parmi quinze. Le texte dit clairement que c'est un tirage et que la partie suivante en proposera trois autres. Chaque voie a un petit contexte différent à chaque tirage, par exemple un grand-père, une tante ou un cousin qui faisait ce métier. Aucune voie n'annonce de gain supérieur. Les voies sont sport, scène, création, numérique, affaires, pouvoir, armée, soin, science, métiers du concret, terre, table, savoir, foi et ombre (cette dernière seulement si le contenu mature est activé).
- Tout tourne autour de la voie. Les scènes de vocation, les projets, les spécialisations, les offres d'emploi et les options professionnelles sont filtrés ou pondérés selon la voie. Plus aucun petit boulot commun, un joueur de la voie science ne se voit plus proposer plongeur ni vendeur chez Décathlon. Seuls les métiers de sa voie et ceux qu'il exerce déjà sont proposés. Une voie donne aussi un petit élan de départ sur quelques qualités et des intérêts.
- Moins de carrières. Les métiers les plus fantaisistes (testeur de matelas, chasseur de fantômes, dresseur de licornes, sculpteur de beurre, traducteur de chats, crieur public, testeur de toboggans, consultant du prince, médium de télévision) et le mécène professionnel ne sont plus atteignables. Ils ne sont pas effacés du code, seulement rattachés à aucune voie.
- Carrières avec impact sur tout le jeu. Nouveaux échelons de carrière, armée (jusqu'à chef d'état-major), banque (jusqu'à gouverneur), médias, technologie et sport de très haut niveau, plus des pouvoirs en haut de la politique, de la science et du président. Un général peut déclencher une guerre, qui touche toute la table pendant plusieurs années (marchés, bonheur, impôt de guerre, soldats mobilisés, prix des ressources). Une guerre se termine par une victoire ou un échec pour celui qui l'a lancée. Autres effets rares et mondiaux, cessez-le-feu, coup d'État, loi sur les grandes fortunes, plan de relance, impôt exceptionnel, grâce, taux à zéro, krach, renflouement, grandes enquêtes et campagnes de presse, intelligence artificielle mondiale, fuite de données, Jeux olympiques, découverte scientifique mondiale. Les grands événements sont rares, les petits plus fréquents.
- Gérer refait. Plus de forêts. Restent les clubs, les collections, les forages et les mines (lithium en Bolivie, pétrole, gaz, or, cuivre) et les concessions, qui sont les concessions de mines et de pétrole. Environ quarante-six actions différentes, propres au type de bien (une cave n'a pas les mêmes idées qu'un club, un puits en exploration n'a pas les mêmes idées qu'un puits en production). Chaque bien propose chaque année une sélection qui tourne, avec des profils de rendement et de risque différents, sans jamais écrire le mot risque ni de pourcentage. Certaines actions ont un temps de repos, certaines ont des effets qui arrivent plus tard.
- Rééquilibrage. Impôt de 30 % sur les plus-values (le livret en est exempt, les pertes se reportent sur les gains suivants). Impôt sur la fortune progressif par tranches, avec un plafond. Rendements des placements recalés pour que le gain moyen après impôt monte avec le risque, du livret à environ 2 % jusqu'aux produits à levier à environ 6 %. Licorne d'entreprise deux fois plus rare et moins spectaculaire pour les grosses entreprises. Mises et gains des concours de groupe divisés par deux à trois. Pari fou, emprunt démesuré, prise de la tête de la famille et cartels beaucoup moins rentables. Revenus des échelons de carrière baissés.
- Récap de l'année. La ligne des impôts déjà retirés contient maintenant aussi l'impôt sur les plus-values.
- Chiffres un peu gonflés. Salaires multipliés par 1,4, impôt sur la fortune allégé au dessus de 4 millions, licornes d'entreprise un peu plus fréquentes, gros paris et cartels un peu plus payants, mises de groupe jusqu'à 25 millions. Avec le même système, un milliardaire reste extrêmement rare, autour de un joueur sur deux cents à trois cents dans mes simulations, avec parfois un très gros, jusqu'à 15 milliards sur un lot de 160. La médiane tourne autour de 9 à 14 millions.
- Cohérence voie, métiers et entreprises. Pour que chaque voie ait de quoi offrir dès 16 ans sans retomber sur des jobs d'un autre monde, douze métiers d'entrée ont été ajoutés dans le nouveau fichier lib/tracks_voies.js, aide de laboratoire, opérateur d'observatoire météo, stagiaire de cabinet de droit, stagiaire parlementaire, brancardier, rayonniste en pharmacie, cadet de la défense, agent de sécurité, assistant administratif, sacristain, stagiaire d'édition et technicien de support. Chacun a ses propres employeurs (CNRS, Institut Pasteur, CEA, Météo-France, AP-HP, Armée de terre, Gallimard, Orange...) dans lib/employeurs.js, ses liens avec les filières dans lib/filieres.js et ses centres d'intérêt dans lib/interests.js. Les moins de 18 ans peuvent maintenant prendre les métiers de leur voie sans scène de vocation. Test sur chaque voie à 16, 18, 22 et 30 ans, toutes les offres viennent de la voie, avec des entreprises du même domaine. Sur 28 parties de bots, aucun métier hors voie, et 84 à 98 % des années entre 22 et 58 ans sont occupées par un emploi.
- Plus aucune sortie de voie. Un métier hors voie est maintenant refusé à l'embauche, quelle que soit la scène qui l'offre. La richesse et l'historique ne donnent plus d'exception. Sur 160 joueurs simulés, aucun métier hors voie après le tirage.
- Cerveau des joueurs automatiques, nouveau fichier lib/cerveau.js. Chaque personnalité a ses envies (argent, réputation, bonheur, santé, amour, honnêteté, goût du danger, soif de pouvoir) et juge chaque choix d'après ce qu'il rapporte vraiment, scènes de vie, choix de voie, projets de vie, options professionnelles, placements, biens à gérer, sociétés, gestes envers les proches, procès et paris. Une personnalité marque aussi ses qualités de départ, ce qui influence enchères, jeux de groupe et votes. Les actes qui changent le monde (guerre, paix, coup d'État, krach, impôt, grâce, fuite de données...) ont un goût propre à chaque personnalité, le sage ne déclare jamais la guerre, le parrain, le requin ou le vengeur en ont envie.
- Réglage Sans pitié. Les IA sont beaucoup plus nettes, elles tirent presque toujours le meilleur choix pour leur personnalité, osent les choix les plus risqués, frappent presque chaque année, refusent la paix, et parient et s'endettent plus. Les sages restent calmes, les piquants entre les deux.
- Actions entre joueurs. Plus de rubriques ni de liste complète. Il n'y a que la sélection de l'année, dont le nombre vient des réglages, la même pour tout le monde, avec des idées qui valent pour tous les joueurs. Seules quelques actions très particulières ne concernent qu'une relation précise (couple, ennemi, prisonnier, ex).
- Coup bas envers un proche. Tes amis et tes meilleurs amis (personnages) peuvent recevoir un coup bas. Le lien baisse, il peut être découvert, et une amitié peut se transformer en rivalité.

### Résultats des simulations d'équilibrage
- Patrimoine final de joueurs automatiques, médiane autour de 5 à 7 millions, 90 % sous 30 à 45 millions, 99 % sous 90 à 200 millions, maximum de 180 à 490 millions sur trois lots de 120 joueurs. Avant, la médiane était de 11,7 millions et le maximum de 62 milliards.
- Aucune voie ne domine nettement, les écarts entre voies restent mais les échantillons sont petits. Les chiffres de départ de l'économie sont des estimations, pas une vérité.

### Vérifié
- Six parties de bots en année par année et quatre en deux ans par deux ans, sans erreur.
- Contrôle de syntaxe de tous les fichiers du jeu.
- La scène du tirage de voie à l'écran sur ordinateur et sur un écran de 390 pixels, avec trois voies et leur contexte, sans défilement latéral ni erreur.
- Aucun deux-points dans les textes.
- La liste des actions entre joueurs, plate et sans rubriques, et le coup bas sur un meilleur ami, à l'écran sur ordinateur et sur 390 pixels.
- Des parties de bots dans chaque réglage de caractère, sage, piquant et sans pitié, avec des différences nettes de prison, de mafia, d'honnêteté et d'actes hostiles selon la personnalité.
- Le panneau Gérer simulé en jeu, avec des actions variées sur une collection, une cave et un club.

### Non vérifié
- Un vrai téléphone, Render, et une longue partie entre plusieurs vrais joueurs.
- Le bandeau de guerre et l'écran de récap avec impôts n'ont pas été revus à l'écran, seulement par la simulation (guerre lancée rarement, dans quelques parties sur quarante).
- Un métier exercé avant le tirage de voie (avant 15 ans, par exemple un enfant prodige) reste dans l'historique. C'est la seule façon de voir un métier hors voie.
- Les anciennes sauvegardes de parties en cours ne connaissent pas la voie. Elles continuent sans voie, donc sans filtre.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v81, en gardant leurs dossiers. Rien à supprimer.
- Nouveaux fichiers, richissime/lib/voies.js et richissime/lib/monde.js (ils sont nouveaux, ne les cherche pas dans l'ancienne version).
- Nouveaux fichiers aussi, richissime/lib/cerveau.js et richissime/lib/tracks_voies.js.
- Fichiers modifiés, README.md, richissime/lib/choices/30_extremes_parcours.js, richissime/lib/content/20_jeunesse_ecole.js, richissime/lib/content/30_adulte_senior_metiers.js, richissime/lib/engine.js, richissime/lib/fx.js, richissime/lib/gestion.js, richissime/lib/jobs.js, richissime/lib/life.js, richissime/lib/parcours.js, richissime/lib/placements.js, richissime/lib/rules.js, richissime/lib/social.js, richissime/lib/view.js, richissime/public/js/agenda.js, richissime/lib/live.js, richissime/lib/proche.js, richissime/lib/societes.js, richissime/lib/stake.js, richissime/public/js/game.js, richissime/lib/employeurs.js, richissime/lib/filieres.js, richissime/lib/interests.js.

## Quatre-vingt-deuxième mise à jour, Deadlight, refonte graphique néon premium

Cette mise à jour ne touche que l'image. La simulation, le réseau, les règles, les bots et le serveur sont strictement inchangés, fichier par fichier identique à la version précédente. La synchronisation entre joueurs ne peut donc pas avoir changé.

### Direction artistique
- Univers synthwave sombre poussé très loin, sans pack 3D ni image téléchargée. Tout reste fabriqué par le code, donc aucun droit d'auteur à gérer et aucun fichier lourd en plus.
- Les sites de packs gratuits (Kenney, Quaternius, Poly Haven, ambientCG, OpenGameArt, Freesound) étaient encore bloqués depuis l'espace de travail pendant cette session. Un pack cartoon de motos a été testé et écarté, il ne collait pas au style sombre.

### Ce qui change dans le jeu
- Sol mouillé réfléchissant. Les blocs, les tours et les motos se reflètent vraiment dans le sol, avec un flou qui grandit avec la distance et un reflet plus fort quand on regarde à ras du sol. Coupé sur la qualité basse et coupé tout seul si la machine peine.
- Ciels refaits avec de vrais nuages, des enseignes néon sur les immeubles, de la brume au pied des tours lointaines, des projecteurs qui tournent, et de la circulation lumineuse au loin dans les arènes de ville. Les fenêtres des tours ne scintillent plus de loin.
- Moto en métal sombre avec reflets de l'arène, combinaison et roues plus réalistes, traînée atténuée quand la caméra est tout près pour ne plus éblouir.
- Effet final plus cinéma, étirement horizontal des lumières très vives, teinte froide dans les ombres et chaude dans les lumières, halo réduit sur les pixels déjà très clairs, et halo plus sage dans l'arène désert qui éblouissait face au soleil.
- Explosion refaite, un cœur lumineux court, un anneau de choc fin, des étincelles en traits qui rebondissent sur le sol, des débris, et beaucoup moins de grosses taches roses. Les particules proches de la caméra s'estompent.
- Accueil et salon en verre sombre néon, avec un logo en lettres néon à la place de l'émoji, des boutons lumineux, des champs sombres et des fenêtres assorties.
- Derrière l'accueil et le salon, une vraie arène tourne en direct avec des motos qui roulent, des traînées, des changements de caméra et une explosion de temps en temps. Elle s'arrête dès que la partie commence et revient au retour au salon.
- Un oubli ancien est corrigé, les rampes n'activaient pas l'extension de dérivées dans le mode de compatibilité.

### Réglages automatiques
- Qualité basse ou mode de compatibilité, pas de reflet et pas de décor animé derrière l'accueil.
- Mouvement réduit demandé dans le système, pas de décor animé non plus.
- L'onglet caché met le décor en pause.

### Vérifié
- Les six arènes jouées en vrai contre des bots, sur ordinateur, sans erreur dans la console.
- Qualité moyenne sur écran de 390 pixels de large, qualité basse, et mode de compatibilité forcé, sans erreur.
- Accueil et salon sur ordinateur et sur 390 pixels de large.
- Huit allers-retours accueil, partie, salon de suite, sans contexte graphique qui fuit et sans alerte.
- Les fichiers de simulation, de réseau, de règles, de bots, le serveur et game.json sont identiques à ceux de la version précédente.
- Contrôle de syntaxe de tous les fichiers JavaScript de Deadlight.

### Non vérifié
- Une vraie carte graphique, un vrai téléphone et Render. Tous les tests ont tourné sur un rendu logiciel, donc la vitesse réelle n'est pas mesurée. Le reflet du sol double une partie du travail de dessin, surtout sur le PC portable à petit processeur, à surveiller. Si c'est lent, passer la qualité sur moyen ou bas dans les réglages de la partie.
- Les sons n'ont pas été touchés. Je ne peux pas les écouter et aucun bruit de moteur libre de droits n'était accessible.
- L'icône de Deadlight sur le portail Picuite Games n'a pas été refaite.
- La police des titres de l'accueil vient d'internet. Sans connexion, une police de secours s'affiche.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v82, en gardant leurs dossiers. Rien à supprimer.
- Nouveau fichier, deadlight/public/js/attract.js.
- Fichiers modifiés, README.md, deadlight/public/index.html, deadlight/public/style.css, deadlight/public/js/bike.js, deadlight/public/js/fx.js, deadlight/public/js/game.js, deadlight/public/js/gl.js, deadlight/public/js/scene.js.

## Quatre-vingt-troisième mise à jour, Deadlight, jouabilité, traînées honnêtes, arène qui se resserre, bots plus fluides

Cette mise à jour touche la simulation, le serveur et les bots de Deadlight. Les graphismes sont inchangés, sauf les murs de l'arène qui avancent.

### Ce qui n'allait pas, mesuré sur le vrai code
- Les bots traversaient ta traînée sans exploser. Ta moto est jouée en avance sur ton écran, d'environ 7 pas, pour compenser le réseau. Le serveur ne connaissait pas encore cette partie de ta traînée. Un délai de grâce de 4 pas et un trou entre le dernier point et la moto s'y ajoutaient. Un bot qui coupait derrière toi à moins de 5 mètres de la moto passait au travers. Un test où un bot coupe la traînée à des distances connues le montre. Avant la correction il passait sur les 5 premiers mètres de traînée derrière la moto affichée, maintenant il meurt dès le premier contact avec la traînée visible.
- Les manches s'éternisaient. À 6 motos, 66 s en Apprenti, 78 s en Habitué, 130 s en Champion, souvent jusqu'à la limite de 150 s. Les traînées de 5 s dans une grande arène laissent trop de place, on esquive sans jamais piéger.
- Le serveur avait des pics de calcul. Les bots Champion et Prodige faisaient monter un pas jusqu'à 14 ms au 99e centile et 50 ms au maximum, pour un budget de 16 ms. Sur un hébergement lent le serveur prenait du retard et les joueurs voyaient des sauts.

### Ce qui change
- Plus de zone invulnérable. La traînée est mortelle sans délai de grâce, et sa tête, du dernier point posé jusqu'à la moto, l'est en continu. Deux motos qui se rentrent dedans de face explosent maintenant toutes les deux.
- Pour les bots, le serveur prolonge la traînée de chaque humain jusqu'à l'endroit où sa moto est affichée sur son écran, grâce aux touches qu'il a déjà envoyées. Entre humains, le jugement reste celui du serveur, sans avantage pour un joueur lent.
- L'arène se resserre. Après 40 s de jeu les quatre murs avancent pendant 30 s jusqu'à 28 pour cent de la taille de départ. Une alerte L'ARÈNE SE RESSERRE s'affiche, les murs et la lumière du bord virent au rouge et avancent à l'écran. Une manche finit forcément.
- Les bots sautent beaucoup moins. Ils ne sautent plus que si aucune manœuvre au sol ne survit ou n'évite le danger, et un saut leur coûte plus cher dans leur calcul. Sur 6 manches de Champion, les traversées par saut passent de 219 à 63.
- Les bots deviennent plus offensifs plus tôt, et défendent moins leur territoire quand la manche avance.
- Les bots réfléchissent chacun leur tour, au plus trois par pas et avec un plafond de temps, les autres gardent leur manœuvre un pas de plus. Le pas du serveur au 95e centile passe de 10,8 ms à 4,6 ms et au 99e de 14,5 ms à 6,2 ms.
- Le serveur rattrape mieux un retard, jusqu'à 400 ms au lieu de 100, pour que son horloge reste calée sur le temps réel.

### Résultats des tournois de bots, 6 motos
- Durée moyenne d'une manche. Habitué 78 s devient 54 s, Champion 130 s devient 55 s. Un duel de 2 bots dure de 33 à 43 s selon le niveau.
- Les morts viennent de plus en plus des traînées des autres, et les bots qui se tuent seuls restent rares, 2 à 5 morts sur 45.

### Vérifié
- Test de croisement à distances connues, avant et après.
- Parties de bots seuls sur le vrai code du serveur, niveaux Apprenti, Habitué, Champion et Prodige, à 2, 6 et 8 motos.
- Prédiction de ta moto par le navigateur avec latence de 40, 90 et 150 ms et pertes de paquets simulées, aucune correction à 40 ms, quelques corrections minimes à 150 ms.
- Les six arènes jouées en vrai dans le navigateur, avec la zone qui se resserre vue à l'écran, sans erreur dans la console.
- Contrôle de syntaxe de tous les fichiers de Deadlight.

### Non vérifié
- Le ressenti réel entre plusieurs humains sur Internet, et la vitesse du serveur sur Render. Le calcul des bots est plus régulier, mais je n'ai pas pu le mesurer là-bas.
- Les bots ne tendent pas encore de pièges très élaborés à un adversaire qui saute. La zone qui se resserre garantit la fin de manche, mais les derniers survivants peuvent encore s'esquiver longtemps avant d'être coincés.
- Une partie de plus de 40 s avec des humains réels, pour juger si 40 s avant le début du resserrement est bien réglé. Les valeurs sont en haut du fichier deadlight/public/game/dlsim.js.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v83, en gardant leurs dossiers. Rien à supprimer, aucun nouveau fichier.
- Fichiers modifiés, README.md, deadlight/dl-game.js, deadlight/public/game/dlsim.js, deadlight/public/game/dlbot.js, deadlight/public/game/dlnet.js, deadlight/public/js/game.js, deadlight/public/js/scene.js.

## Quatre-vingt-quatrième mise à jour, Zoomalou devient un jeu de glisse technique

Zoomalou était trop arcade, tout le monde arrivait à fond dans les virages et faisait les mêmes erreurs. Il s'inspire maintenant de Trackmania Turbo, surtout de la voiture Drift du Canyon. Routes larges, virages à doser, glissades. Tous les éléments déjà faits restent là, boucles, tubes, embranchements, ponts, trous, croisements, routes qui bougent, raccourcis, anneaux, les 12 biomes et les 8 voitures. Le style arcade est remplacé, il n'y a pas de réglage pour le retrouver.

### Ce qui change
- Pilotage. Les pneus ont maintenant une limite d'adhérence propre à chaque voiture, calculée à partir de leur braquage d'origine, donc les 8 voitures gardent leur caractère. Au delà, la voiture sous-vire vers l'extérieur et perd un peu de vitesse. Le sol, la pluie, la glace et l'inclinaison des virages relevés font varier cette limite.
- Les murs coûtent cher. Un vrai choc fait perdre jusqu'aux trois quarts de la vitesse, un frôlement presque rien, et frotter le mur freine fort mais jamais sous 6 m/s, pour qu'on puisse toujours repartir. Le mur ne redresse presque plus la voiture. Les réglages de choc doux, normal et brutal agissent toujours sur ces coûts.
- Glissade. En touchant le frein pendant qu'on braque à grande vitesse, la voiture pivote et garde sa vitesse, avec plus d'adhérence maximale et moins de freinage. Les trois paliers de turbo de dérapage sont conservés. Ça ne marche ni sur la glace ni sur les bas-côtés. Le bruit de dérapage se déclenche aussi en sous-virage.
- Routes. Largeur moyenne autour de 18 m en difficulté moyenne, contre 12 à 13 m avant. La difficulté ne rétrécit plus la route partout, elle durcit les enchaînements. Les goulots, ponts et corniches restent étroits là où ils sont placés. La part de route de moins de 12 m passe de 31 pour cent à 11 pour cent en difficulté moyenne.
- Virages. Épingles précédées d'une longue ligne droite, chicanes, doubles cordes, grands virages relevés qui se prennent presque à fond en glissade, et un turbo à la sortie des virages lents. Un virage au moins tous les 110 m, et un virage après la plupart des éléments spéciaux. Environ 4 virages marqués au kilomètre, dont 2 lents, 1 moyen et 1 rapide.
- Obstacles. Moins au milieu de la route, davantage sur les bords, avec un nouveau motif de bordure.
- Repères. Panneaux rouges de freinage à 100 m et 50 m avant un virage lent et à 50 m avant un virage moyen, flèches jaunes à l'extérieur, vibreur rouge et blanc à la corde.
- Robots. Ils recalculent leur vitesse en virage avec la nouvelle limite d'adhérence, freinent aux bons endroits et gardent leurs quatre niveaux d'écart.
- Un bug trouvé en cours de route, une voiture collée à un mur pouvait perdre toute sa vitesse à chaque pas et rester bloquée. C'est corrigé par le plancher de vitesse du frottement.
- Une graine donne maintenant un autre circuit qu'avant. Aucun chrono n'est conservé entre les parties, donc rien n'est perdu.
- Textes de l'aide et du réglage de difficulté mis à jour, avec une nouvelle fiche sur la vitesse en virage.

### Mesuré
- Courses de robots sur le vrai code, 8 voitures, 12 biomes, 5 difficultés, circuits courts, une combinaison sur deux. Débutant 220 sur 220, Moyen 220 sur 220, Champion 220 sur 220, Prodige 220 sur 220. Même chose sur circuits longs, 30 courses par niveau, toutes finies.
- Rejeu des touches par le code partagé avec le serveur, même temps au dix-millième de seconde près, sur toutes les courses finies.
- Pour un Prodige avec la Bolide en difficulté moyenne, moins d'un choc par course en moyenne, contre 17 à 38 pour un pilote qui ne freine jamais et dont la trajectoire est optimisée comme celle du Prodige. Ce pilote qui fonce est plus lent de 4 pour cent en moyenne pour la Bolide, 4 pour cent pour la Libellule et la Toupie, 5 pour cent pour la Volt, et ne perd presque rien avec la Mastodonte, qui encaisse les murs, ni avec le Pétard.
- Deux parties jouées dans le navigateur avec un pilote automatique simple, flèches, vibreurs et traces de dérapage vus à l'écran, sans erreur dans la console.

### Non vérifié
- Le ressenti au clavier et à la manette. Je ne peux pas le tester, et tout se règle en haut de zoomalou/public/game/car.js dans la constante TECH. Adhérence avec lat, perte de vitesse en sous-virage avec scrub, coût des murs avec wallBase, wallRef, wallScrape et wallFloor, glissade avec gCap, gBrake et gGrip. Les largeurs de route sont dans les tableaux hw et maxR de zoomalou/public/game/track.js.
- L'objectif d'un pilote qui fonce au moins 10 pour cent plus lent que le Prodige n'est pas atteint. Un robot qui ne freine jamais mais qui trouve la trajectoire parfaite ne perd que 4 pour cent. Un humain qui fonce sans réfléchir devrait perdre bien plus, mais je ne l'ai pas mesuré. Les circuits ont aussi seulement 3 à 5 virages vraiment lents par course.
- Les robots de niveau Champion sont en moyenne plus lents qu'un pilote qui fonce, ils freinent trop prudemment.
- Les panneaux de freinage, posés comme les flèches, n'ont pas été repérés à l'écran de près.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v84, en gardant leurs dossiers. Rien à supprimer, aucun nouveau fichier.
- Fichiers modifiés, README.md, zoomalou/zoom-bot.js, zoomalou/public/game/car.js, zoomalou/public/game/track.js, zoomalou/public/game/rules.js, zoomalou/public/js/render.js, zoomalou/public/js/game.js.

## Quatre-vingt-cinquième mise à jour, Zoomalou glisse pour de vrai

Retour sur la v84, c'était presque le même jeu. Les voitures restaient collées à la route, leur trajectoire suivait le cap en une fraction de seconde. Je n'avais fait que limiter combien elles tournaient, donc elles tournaient moins sans jamais glisser, et la Toupie ne dérapait plus.

### Ce qui change
- Vraie glisse. Les pneus ont une force latérale limitée. Si on braque plus fort que ce qu'ils tiennent, la voiture continue sa route pendant que son nez tourne, on la voit de travers, on contre-braque pour la tenir, et elle perd de la vitesse. Le nez ne peut pas dépasser environ 24 degrés d'écart avec la route en conduite normale, environ 52 degrés pendant une glissade.
- Glissade. Toucher le frein en braquant à grande vitesse garde la vitesse presque entière, accepte un très grand angle et charge le turbo de dérapage. Les trois paliers de turbo sont conservés.
- Les voitures tournent mieux, environ 23 pour cent de force latérale en plus par rapport à la v84. La Toupie glisse le plus, la Libellule ensuite, la Mastodonte et la Bolide restent les plus tenues.
- Circuits. Une famille de grandes courbes de glisse, 110 à 190 degrés, rayon 46 à 72 m, souvent relevées, que la voiture peut prendre presque à fond en glissade. Elles sont plus fréquentes qu'avant.
- Texte d'aide de la vitesse en virage réécrit pour ce moteur.

### Mesuré
- Robots, 8 voitures, 12 biomes, 5 difficultés, circuits courts, une combinaison sur deux. Débutant 220 sur 220, Moyen 220 sur 220, Champion 220 sur 220, Prodige 220 sur 220. Circuits longs, 30 courses par niveau, toutes finies.
- Rejeu des touches par le code partagé avec le serveur, même temps au dix-millième de seconde sur toutes les courses finies.
- Prodige passe 25 pour cent de son temps avec plus de 10 degrés de glisse avec la Bolide, 36 pour cent avec la Libellule et 46 pour cent avec la Toupie. Avant, c'était presque rien.
- Un pilote qui ne freine jamais et suit une trajectoire simple met 35 s au lieu de 28 s pour Prodige sur les mêmes circuits avec la Bolide, soit 26 pour cent de plus, et tape 24 fois les murs contre 3.
- Conduite au clavier simulée, braquage tout ou rien, Prodige et Moyen finissent toutes leurs courses avec la Bolide et la Toupie.
- Une partie jouée dans le navigateur avec un pilote automatique simple. On voit la voiture de travers dans les virages, les panneaux rouges de freinage, les flèches et les vibreurs. Aucune erreur dans la console.

### Non vérifié
- Le ressenti réel, au clavier et à la manette, pour savoir si la glisse est agréable, trop forte ou pas assez. Tout se règle dans la constante TECH en haut de zoomalou/public/game/car.js. lat pour l'adhérence de toutes les voitures, bMax et bGl pour l'angle de glisse, slipDrag et gSlip pour la vitesse perdue en glissant, gCap, gBrake et gGrip pour la glissade.
- Un pilote qui ne freine jamais mais qui trouve la trajectoire parfaite ne perd presque rien sur ces circuits. Les temps de robots ne mesurent pas le plaisir de jeu.
- Les robots ne se servent pas de la glissade au frein. Ils glissent comme tout le monde mais ne cherchent pas le turbo de dérapage de façon volontaire.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v85, en gardant leurs dossiers. Rien à supprimer, aucun nouveau fichier.
- Fichiers modifiés, README.md, zoomalou/public/game/car.js, zoomalou/public/game/track.js, zoomalou/public/js/game.js.

## Quatre-vingt-sixième mise à jour, Richissime Destiny, la vie en prison

Un joueur en prison n'est plus spectateur. Il ne peut toujours pas parler aux autres joueurs, mais sa partie continue avec des actions propres à la détention. Elle apporte aussi 80 situations exceptionnelles, rares et visibles par toute la table, avec des occasions à saisir dans les menus.

### Ce qui change
- Un panneau « Depuis ma cellule » apparaît dans l'onglet Argent dès que le joueur est en prison. On y choisit une action par rubrique et par année, en plus du projet de vie, de l'option de métier et de l'action avec un proche.
- Le parloir d'affaires. Un gérant de confiance, pris parmi les proches adultes les plus attachés au joueur, exécute un ordre par an. Faire gérer l'empire (un peu de liquide et de la valeur en plus sur deux biens), placer un quart du liquide dans un fonds indiciel, faire acheter une affaire dehors, rembourser des dettes. Si le lien est tiède, le gérant peut se servir dans la caisse.
- Le portable caché. L'option « Faire entrer un téléphone caché » ouvre les placements concrets et la gestion des biens comme dehors, et le gérant devient sûr. Chaque année, une fouille peut le confisquer, avec un dossier abîmé et parfois une année de plus. Les sociétés à deux restent fermées, elles engagent un autre joueur.
- Les affaires de la prison. L'option « Prendre la main sur les petits commerces de l'aile » (ou le fait d'appartenir à un clan) ouvre cinq affaires à trois niveaux, la cantine, les téléphones, les paris, les prêts aux détenus et la buanderie, qui lave l'argent sale. Elles rapportent du liquide chaque année, le statut monte de nouveau venu à roi de l'établissement, un clan rival peut prendre une affaire, des gardes du corps protègent pour l'année. À la sortie, un homme de confiance verse un solde.
- L'atelier pénitentiaire. L'option « Proposer un atelier à l'administration » ouvre trois ateliers (sous-traitance, imprimerie, centre d'appels), à agrandir et à faire profiter de formations. Il rapporte de l'argent propre, améliore le dossier et la réputation, et devient une vraie entreprise à la sortie.
- Diriger son organisation. Un membre de rang 2 ou plus peut étendre le territoire, faire remonter les cotisations ou faire passer un message. Sans ordre, le lieutenant s'éloigne et peut finir par trahir, ce qui coûte de l'argent caché ou un grade.
- La vie de l'établissement. Six prisons réelles aux traits différents (Fleury-Mérogis, La Santé, Les Baumettes, Fresnes, Rikers Island, Sing Sing). Chaque année, une émeute, une fouille générale, un transfert, un isolement ou une rencontre de cellule peut tomber. Sept profils de codétenus (escroc financier, hacker, braqueur à la retraite, ancien ministre, médecin radié, évadé repris, vieux caïd) donnent chacun un avantage durable. Les noms sont inventés. L'option « Faire connaissance avec un codétenu hors du commun » en provoque un. Un quartier aménagé, très cher (40 000 € puis 25 000 € par an), réduit la violence et les fouilles pour les grosses fortunes.
- Les robots utilisent le panneau de cellule, selon leur goût du risque.
- Onze nouvelles options de détention dans « Mon métier » (portable, commerces de l'aile, atelier, quartier aménagé, codétenu hors du commun, formation de gestion, médiation, bibliothèque, radio, dette d'un caïd, cuisine clandestine).

### Les situations exceptionnelles
- 80 situations, dont 45 occasions à saisir dans un menu (sept dans Relations, vingt-cinq dans Mon métier, huit dans Argent, cinq dans Ma vie) et 35 qui tombent du ciel sans que le joueur y puisse rien (dix-huit heureuses, dix-sept malheurs). Les six situations entre joueurs (sauvetage historique, pacte du siècle, rivalité légendaire, parrain d'un jeune, réconciliation historique, casse à plusieurs) sont des occasions dans l'onglet Relations.
- Les occasions. Au début de l'année, un joueur peut recevoir au plus deux offres rares, affichées dans une carte dorée « Occasion exceptionnelle » en haut de l'onglet qui leur correspond. La carte donne le prix et le niveau de réussite (plutôt sûre, incertaine, très risquée). Si le joueur ne la choisit pas, il n'y a pas accès. Si elle est choisie, le prix est payé et la chance est tirée en fin d'année. En cas d'échec, une phrase le dit, la situation reste disponible pour plus tard et ne compte pas comme l'exceptionnelle du joueur. Les occasions entre joueurs demandent de choisir la personne visée.
- Les malheurs, tous sans option. Pyramide de Ponzi qui s'effondre, incendie, divorce du siècle, scandale, deepfake, accident grave, maladie rare, redressement judiciaire, faillite de la banque, associé disparu, kidnapping, cambriolage, burn out, procès monstre, escroc romantique, catastrophe naturelle, spirale du jeu. Chacun ruine d'un coup un aspect de la vie du joueur. Leur bannière est rouge sombre au lieu de dorée.
- Dix situations sans grand effet ont été retirées (mentor de vie, mariage du siècle, retrouvailles, enfant surdoué, retour de blessé, traversée, record du monde, tournoi, naufrage, élu surprise) et remplacées par vingt situations heureuses plus marquantes.
- Au réglage de départ, chaque joueur en vit au plus une par partie (voir la jauge de fréquence plus bas pour les autres crans), et chaque situation n'arrive qu'une fois par partie. Chaque situation demande un profil (âge, métier, fortune, relations, prison, caractère), quelques unes n'ont presque aucune condition (héritage d'un inconnu, jumeau retrouvé, tableau du grenier, guérison miraculeuse, centenaire).
- Les vrais joueurs ont 1,6 fois plus de chances que les robots. Les robots saisissent une occasion offerte une fois sur deux environ et ne paient que s'ils ont deux fois le prix.
- Quand une situation arrive, une bannière apparaît en haut de l'écran de tous les joueurs pendant un an, en plus de la gazette. Le joueur concerné la voit aussi dans son bilan de l'année et dans son journal.
- Les effets sont réels, de l'argent, des biens qui rapportent, des diplômes, de la santé, de la réputation, des liens, une libération ou une évasion, ou au contraire des pertes lourdes. Les montants suivent la fortune du joueur, avec un plancher et un plafond.
- Les fichiers sont lib/exceptionnels.js (déclenchement, offres, bannière, situations entre joueurs), lib/exceptionnels_liste.js (les 74 autres, avec le menu de chaque occasion dans le tableau OPT) et lib/exceptionnels_suites.js (les suites). Les chances de base sont cfg.Q (tombées du ciel) et cfg.O (offres) en haut de lib/exceptionnels.js, les poids sont dans chaque situation.

- Ce que la situation change est dit à toute la table. Dans la bannière et dans la gazette, une ligne « Bilan de » donne pour chaque joueur touché le gain ou la perte de fortune, les variations de santé, de moral et de réputation de trois points ou plus, et les grandes conséquences (perd son emploi, décroche un emploi, part en prison, sort de prison, perd son conjoint, trouve l'amour, meurt). Pour les situations entre joueurs, les deux joueurs (ou toute l'équipe) apparaissent. Le joueur concerné retrouve aussi son bilan dans son propre récit. Le coût payé pour une occasion n'est pas compté dans le bilan, seulement ce que la situation a changé.

### Les voies de vie
- Le tirage de fin de collège donne maintenant deux voies au lieu de trois. Les textes de la scène ont été mis à jour (lib/voies.js, lib/content/20_jeunesse_ecole.js).

### Les suites
- Une situation exceptionnelle ne s'arrête plus à l'année où elle tombe. 73 des 80 laissent des suites sur 2 à 6 années, visibles dans le bilan de l'année (ligne qui commence par une flèche) et dans le journal. Seules les six situations entre joueurs n'en ont pas, ni l'invention du lycéen qui rapporte déjà des royalties.
- Malheurs. Le Ponzi ouvre une action collective qui peut rendre une partie de l'argent. L'incendie traîne avec l'assurance. Le divorce coûte une pension et un moral plafonné pendant deux ans. Le scandale plafonne la réputation puis peut offrir un retour en grâce. Le deepfake peut finir par une condamnation de son auteur. L'accident grave demande de la rééducation payante, la santé remonte par paliers. La maladie rare coûte des soins pendant six ans, avec une chance chaque année d'un essai clinique qui guérit. Le redressement grignote l'argent caché, avec un risque de prison. La banque rembourse en partie avec retard. L'associé peut être retrouvé, l'entreprise se reconstruit. Le kidnapping coûte de la sécurité, les ravisseurs peuvent être arrêtés. Le burn out plafonne le moral et la santé puis la reprise est lente. Le procès se joue en appel. L'escroc peut être arrêté. La catastrophe est en partie remboursée et les biens se reconstruisent. La spirale du jeu provoque des rechutes, avec une chance de s'en sortir.
- Heureuses. Des revenus qui durent et déclinent (tube, contrat, gisement, brevet, droits), la réputation maintenue, la santé qui tient (la greffe peut être rejetée, un cas sur huit par an), le couple légendaire protégé de la rupture, mais aussi des ennuis, un gagnant du loto assailli de demandes ou victime de la malédiction des gagnants, un mariage éclair qui peut être annulé, un conseiller d'État éclaboussé par un scandale, un parrain des parrains menacé par une guerre de succession ou la police, un fugitif rattrapé à l'aéroport.
- Les suites s'arrêtent à la mort du joueur. Elles passent aussi par le gain ou la perte mesurés le jour de la situation, donc elles suivent la fortune réelle.

### La jauge de fréquence
- Nouveau réglage « Fréquence des situations exceptionnelles » dans la catégorie L'ambiance, sous forme de curseur à neuf crans, 0,2 · 0,25 · 0,35 · 0,5 · 0,75 · 1 · 1,5 · 2 · 3. La valeur est le nombre visé par joueur robot et par partie. Le réglage de départ est 0,25, soit environ une situation par partie pour une table de quatre joueurs, comme convenu.
- L'écart entre vrais joueurs et robots ne change jamais, un vrai joueur a toujours 1,6 fois plus de chances, quel que soit le cran (constante HUMAN dans lib/exceptionnels.js).
- Nombre maximal par joueur et par partie. Un jusqu'à 0,35, deux de 0,5 à 1, trois à 1,5, quatre à 2, cinq à 3. Chaque situation reste unique dans une partie.
- Sous le curseur, une phrase donne le nombre approximatif pour la table du salon, en comptant les vrais joueurs.
- Chaque cran a son propre coefficient (tableau MULT dans lib/exceptionnels.js), mesuré par simulation.
- Les réglages d'ambiance Classique, Express et Chaos ne touchent pas ce curseur.

### Les noms de robots
- Ajoutés dans lib/stars.js, avec leur genre. Penélope Cruz, Lana Rhoades (femmes), Antoine Dupont, Kylian Mbappé, Vladimir Poutine, Donald Trump, Pablo Escobar, Al Capone, Stephen Hawking, Manuel Ferreira, Gollum, Saddam Hussein, Kim Jong-un (hommes).
- Déjà présents, donc pas ajoutés en double. Monica Bellucci, Adriana Lima et Cristiano Ronaldo. Ronaldo est marqué « supprimé » dans ta liste, je l'ai laissé tel quel dans la liste existante. Dis-moi si tu veux le retirer.
- Non ajoutés. Adolf Hitler et Charlie Kirk, je ne veux pas de ces deux noms comme personnages de la partie. Le reste de ta liste est en place.

### Mesuré
- Fréquence mesurée sur des parties de robots, 2 à 6 joueurs, par joueur et par partie, 40 à 60 parties par cran. 0,2 donne 0,19 à 0,22. 0,25 donne 0,24 à 0,25. 0,35 donne 0,35. 0,5 donne 0,47 à 0,59 (le bruit est fort à cet endroit). 0,75 donne 0,71. 1 donne 1,00. 1,5 donne 1,56. 2 donne 1,97. 3 donne 2,86 (le plafond de cinq par joueur et les profils demandés freinent un peu). Le rythme deux ans par deux ans donne 0,31 au réglage de départ, un peu plus qu'en rythme annuel (0,25). Les chances n'ont pas été mesurées avec de vrais joueurs, elles sont seulement multipliées par 1,6.
- Suites. Les 73 suites ont été jouées 15 fois chacune dans un test direct avec plusieurs milliers d'années simulées, sans erreur ni texte cassé, et vues dans une partie complète au réglage 3 (18 lignes de suite pour 14 situations). Les montants des suites n'ont pas été réglés sur de vraies parties.
- Les 80 situations ont chacune été exécutées une à une sur un joueur de test, 76 sans erreur, 4 impossibles à exécuter par mon test faute de conditions réunies dans l'état de la partie de test (cela change d'un tirage à l'autre), et leurs conditions évaluées sur tous les joueurs sans erreur.
- Bilan visible de tous. Parties de robots au réglage 3, bilans relus dans la bannière et la gazette (aucun deux-points, montants cohérents avec les situations), bannière dorée et rouge avec les lignes de bilan affichées dans un vrai navigateur sans erreur. Tirage de voie, 30 parties, 90 joueurs, 89 tirages de deux voies, le dernier joueur étant mort avant 15 ans.
- Chemin d'un joueur humain, 40 occasions offertes de force à un joueur test dans des parties complètes. À chaque fois la carte est bien dans la vue de l'état, le choix est accepté et gardé dans le brouillon, un identifiant inconnu est refusé, l'occasion s'exécute en fin d'année, 23 réussites et 17 échecs, aucune erreur.
- Bannière dorée, bannière rouge des malheurs et carte d'occasion (choix de la cible, bouton Renoncer, résumé en bas de l'écran) affichées dans un vrai navigateur, aucune erreur dans la console. Curseur de fréquence créé dans un vrai salon, déplacé au clavier, la valeur et la phrase pour la table se mettent à jour.
- Simulations complètes avec des robots, 8 parties au rythme annuel et 4 au rythme de cinq ans après les dernières modifications, aucune erreur (14 et 8 avant). Simulations dédiées avec des joueurs jetés en prison pour 8 ans, 14 à 16 parties par cas, aucune erreur. Variation de fortune pendant la peine, environ 58 000 € sans rien débloquer, 54 000 € avec l'atelier seul au tout début des réglages (les montants de l'atelier ont ensuite été relevés, non remesuré), environ 223 000 € avec tout débloqué et une organisation de rang 3.
- Les événements de l'établissement tombent tous en simulation, émeutes, fouilles, transferts, isolements, rencontres, attaques de clans rivaux, portable confisqué.
- Un choix de cellule envoyé comme le ferait le navigateur est bien validé (une action par rubrique, les identifiants inconnus ignorés), conservé dans le brouillon et exécuté en fin d'année.
- Écran de la cellule affiché dans un vrai navigateur à partir d'un état réel du jeu, aucune erreur dans la console, un clic sélectionne bien l'action.

### Non vérifié
- Les occasions entre joueurs s'appliquent à l'autre joueur sans qu'il ait à accepter (le pacte, le casse, le sauvetage et la rivalité touchent son argent ou sa prison). Seul le joueur qui tente l'occasion choisit.
- Les montants des malheurs, des suites et des nouvelles situations n'ont pas été réglés sur de vraies parties. Les chances de réussite des occasions sont des estimations.
- Au curseur 3, la phrase affichée sous le curseur est un objectif, la mesure donne 2,9 environ. Je n'ai pas vérifié le curseur avec plusieurs vrais joueurs en même temps dans le salon.
- Les situations entre joueurs et plusieurs situations rares (cavale dorée, nouvelle identité, micronation, parrain des parrains) ont été exécutées en test forcé, jamais vues en partie complète.
- Je n'ai pas vérifié avec des vrais joueurs si la fréquence d'environ une situation par partie convient.
- Les chances de réussite des options de détention et les montants des affaires n'ont pas été réglés sur un grand nombre de parties humaines. Tout est dans le haut de lib/prison.js (tableaux AFF, ATL, PRISONS).
- La trahison d'un lieutenant n'est pas apparue pendant les simulations, elle existe dans le code mais n'a pas été vue en action.
- Une partie jouée de bout en bout par un humain en prison n'a pas été faite. Le gérant parmi les proches a été testé avec un proche créé pour le test.
- Le gain annuel d'un atelier à la sortie, une fois devenu entreprise, n'a pas été comparé aux autres entreprises du jeu.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v86, en gardant leurs dossiers. Rien à supprimer.
- Nouveaux fichiers, richissime/lib/prison.js, richissime/lib/exceptionnels.js, richissime/lib/exceptionnels_liste.js et richissime/lib/exceptionnels_suites.js. Le dossier richissime passe à 94 fichiers sur 100.
- Si tu as déjà déposé la première version de la v86, remplace simplement les fichiers par ceux de ce ZIP.
- Fichiers modifiés, README.md, richissime/lib/engine.js, richissime/lib/fx.js, richissime/lib/gestion.js, richissime/lib/justice.js, richissime/lib/placements.js, richissime/lib/social.js, richissime/lib/stars.js, richissime/lib/settings.js, richissime/lib/voies.js, richissime/lib/content/20_jeunesse_ecole.js, richissime/lib/view.js, richissime/lib/choices/40_options_professionnelles.js, richissime/public/js/agenda.js, richissime/public/js/game.js, richissime/public/js/lobby.js, richissime/public/style.css.

## Quatre-vingt-septième mise à jour, Richissime Destiny, code de reprise et jauge plus claire

Cette mise à jour contient tout ce qu'il y avait dans la v86, tu peux donc déposer uniquement le ZIP v87 même si la v86 n'a pas été déposée. Le README a aussi été remis en ordre, la v86 s'y trouvait en double.

### Ce qui change
- Code de reprise. Chaque partie commencée reçoit un code de cinq caractères (lettres et chiffres sans ambiguïté, par exemple K7M2Q). Il s'affiche dans le bouton 🔑 de la barre du haut, avec un bouton pour le copier. Sur l'écran d'accueil, une nouvelle carte « Partie déjà commencée » demande ce code.
- Si la personne était déjà dans la partie (elle a quitté, elle a été exclue du salon mais garde son navigateur), elle retrouve sa propre vie tout de suite.
- Sinon, une liste de vies à reprendre s'affiche, avec l'âge et le patrimoine. Seules les vies encore vivantes et libres sont proposées, celles d'un joueur parti (qui tournaient au pilote automatique) ou celles jouées par un robot. Le personnage garde son histoire, son argent et ses relations, et la partie continue pour lui à l'année en cours. Un robot repris devient un vrai joueur, donc il a aussi les chances d'un vrai joueur pour les situations exceptionnelles. Un message dans le chat prévient les autres.
- S'il n'y a aucune place libre, un message l'explique. Un mauvais code dit qu'aucune partie ne correspond. Le code est sauvegardé avec la partie, donc il survit à un redémarrage du serveur.
- Jauge des exceptionnels, maintenant exprimée pour les vrais joueurs. Neuf crans, 0,2 · 0,3 · 0,4 (réglage de départ) · 0,6 · 0,8 · 1,2 · 1,6 · 2,4 · 3. Chaque cran porte un mot (Très rares, Rares, Un peu plus souvent, Assez fréquentes, Fréquentes, Très fréquentes, Presque à chaque vie, Plusieurs par partie). Trois phrases claires sous le curseur, le nombre moyen pour un vrai joueur, le nombre pour un robot (toujours 1,6 fois moins) et le total pour le salon. L'aide du réglage dit que celui qui ne saisit pas les occasions des menus en vit moins.
- Le réglage de départ ne change pas pour le jeu, il s'écrit 0,4 pour un vrai joueur au lieu de 0,25 pour un robot. L'écart de 1,6 entre vrais joueurs et robots est toujours le même quel que soit le cran. Le plafond par joueur est de un jusqu'à 0,6, deux de 0,8 à 1,2, trois à 1,6, quatre à 2,4, cinq à 3. Une partie enregistrée avec l'ancien réglage garde un résultat proche, le curseur se recale sur le cran le plus proche.
- Pourquoi un joueur peut n'en avoir aucun alors que l'autre en a cinq. Au maximum de l'ancien curseur, un vrai joueur visait environ 4,8 situations, avec un plafond de cinq. Les 35 situations qui tombent du ciel ne demandent rien, les 45 occasions demandent de les saisir dans les menus. Un joueur qui ne choisit jamais les occasions en vit nettement moins. Mesuré sur des parties de robots, un joueur qui ne prend jamais les occasions avait 10 pour cent de chances d'en vivre zéro à l'ancien maximum, et 6 pour cent s'il les prend. C'est donc surtout le hasard et le fait de saisir ou non les occasions, pas un bug.

### Mesuré
- Code de reprise testé avec de vrais clients sur le serveur lancé. Un mauvais code est refusé. Un nouveau joueur reçoit les deux robots libres, en prend un, voit sa partie et peut jouer son année. La même place n'est plus proposée à un troisième joueur. Le joueur qui a quitté revient avec son jeton et retrouve sa vie. Une fois reparti, un nouveau joueur reprend sa place.
- Reprise d'une vie en milieu de partie, 12 parties de robots reprises à des âges de 18 à 58 ans, puis jouées jusqu'à la fin, aucune erreur.
- Écrans vus dans un vrai navigateur, la carte de l'accueil, le bouton 🔑 avec son code, la liste des vies à reprendre, la partie qui s'ouvre pour le nouveau joueur, le curseur avec ses trois phrases, aucune erreur dans la console.
- Fréquence par vrai joueur, simulée en donnant à des robots les chances d'un vrai joueur qui prend toutes les occasions, 50 parties. Au cran 0,4, environ 0,4 à 0,5 (mesures de 0,32 à 0,47 selon le tirage, le bruit est fort), environ la moitié des joueurs en vivent au moins un. Au cran 3, 2,85 en moyenne, 12 pour cent des joueurs n'en vivent aucun. Pour les robots, les crans 0,2 à 2,4 donnent entre 0,12 et 1,46 par partie, proches de la valeur affichée divisée par 1,6.
- Simulations complètes de robots, 8 parties au rythme annuel et 4 au rythme de cinq ans, aucune erreur.

### Non vérifié
- Le code de reprise n'a pas été essayé avec de vrais joueurs sur plusieurs appareils. Je l'ai testé avec plusieurs clients automatiques et un navigateur.
- Un joueur qui reprend une vie pendant une scène, un vote ou une mini-partie en cours peut devoir attendre l'étape suivante pour voir ses choix. Je ne l'ai pas vu tomber en panne en simulation.
- Les chiffres de fréquence par vrai joueur sont des moyennes de simulation. Le plafond par joueur et les profils demandés freinent les crans très hauts.
- Le texte « Pour ce salon » compte les vrais joueurs actuellement dans le salon, il change quand quelqu'un arrive ou part.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v87, en gardant leurs dossiers. Rien à supprimer. Il contient aussi tout ce qui était dans la v86.
- Nouveaux fichiers depuis la v85, richissime/lib/prison.js, richissime/lib/exceptionnels.js, richissime/lib/exceptionnels_liste.js et richissime/lib/exceptionnels_suites.js. Le dossier richissime passe à 94 fichiers sur 100.
- Fichiers modifiés depuis la v85, voir la liste du ZIP. Nouveau dans la v87, richissime/server.js, richissime/lib/engine.js, richissime/lib/exceptionnels.js, richissime/lib/settings.js, richissime/public/js/app.js, richissime/public/js/game.js, richissime/public/js/lobby.js, richissime/public/style.css.


## Quatre-vingt-huitième mise à jour, Richissime Destiny calé sur la table, Zoomalou plus doux

Cette mise à jour contient tout ce qu'il y avait dans la v86 et la v87, tu peux donc déposer uniquement le ZIP v88 même si les deux précédentes n'ont pas été déposées.

### Richissime Destiny
- Le code de reprise reste visible en permanence. Une petite étiquette 🔑 avec le code est collée en bas à gauche de l'écran de jeu, discrète mais toujours là. Un appui l'agrandit pour le lire ou le copier. Sur téléphone elle se place au dessus de la barre du bas. Le bouton 🔑 de la barre du haut existe toujours.
- Les situations exceptionnelles sont calées sur la partie en cours. Les gains et les pertes sont proportionnels au patrimoine moyen des joueurs encore en vie autour de la table, recalculé à chaque situation, et non à la fortune du joueur concerné. Une consécration rapporte quelques millions autour d'une table riche.
- Plancher absolu pour les gains. Il ne dépend pas de la table, il ne bouge jamais, pour que la situation reste exceptionnelle à tout moment de la partie. La consécration (le ballon d'or) rapporte au moins 500 000 même quand la table vaut 100 000 en moyenne. Le plancher de chaque situation est la borne basse écrite dans sa fiche, relevée à 150 000 au moins pour les grosses situations (celles dont le plafond atteint un million). Le plafond des gains grandit avec la table.
- Minimum absolu pour les pertes. Un malheur retire au moins 200 000, quel que soit le moment de la partie, sauf si le joueur possède moins que cela sur le poste touché, il perd alors la plus grande part possible de ce poste, jamais plus que ce qu'il a. Un joueur pauvre ne peut donc pas perdre plus que ce qu'il possède. À l'autre bout, le plafond d'une perte est le plus grand des deux montants, 120 pour cent du patrimoine moyen de la table ou 800 000. Si une situation prévoyait pire, l'excédent est rendu au joueur.
- Ce qui passe par ce calage. Les 74 situations d'un seul joueur, leurs suites sur plusieurs années, les 6 situations entre joueurs (duel, pacte, sauvetage, parrainage, casse), les coûts demandés dans les menus (fondation, micronation, maladie rare).
- Les bornes hautes écrites dans les situations (par exemple 3 000 000 pour une consécration) sont celles d'une partie moyenne, fixée à 5 millions de patrimoine moyen. Elles sont mises à l'échelle de la table quand elle est plus riche.
- Nouveau fichier, richissime/lib/exceptionnels_ref.js. Le dossier richissime passe à 95 fichiers.

### Zoomalou
- Les murs se rapprochent de l'ancien comportement. Dans la v84 un choc coûtait jusqu'aux trois quarts de la vitesse et un frottement 10 pour cent par pas, d'où des chocs violents même en doux. Un choc coûte maintenant à peu près ce qu'il coûtait avant la v84 (jusqu'à 60 pour cent pour un très gros choc, un petit frôlement presque rien) et le frottement redevient léger (1,2 pour cent par pas). Le mur redresse un peu la voiture comme avant. Le plancher de 6 mètres par seconde qui évite de rester collé est gardé. Les trois réglages de dégâts agissent toujours, et le doux est vraiment doux. Pour un choc à 10 mètres par seconde, la vitesse perdue passe de 46 à 18 pour cent en doux, et de 75 à 36 pour cent en normal.
- Les robots Prodige n'ont pas été modifiés. Comme les murs coûtent moins cher, ils en touchent un peu plus qu'avant, mais ils finissent toujours toutes leurs courses.
- Les voitures Pétard, Mastodonte et Sauterelle sont supprimées, avec leur modèle, leur moteur et leur son. Il reste cinq voitures, Bolide, Toupie, Libellule, Volt et Comète. Les robots ne choisissent plus que parmi ces cinq. Le texte de la Libellule ne parle plus du Mastodonte.

### Mesuré
- Montants des situations, chaque situation d'un seul joueur lancée pour un joueur pauvre, moyen et riche autour de tables à 100 000, 500 000, 2,4 millions, 11 millions et 49 millions de patrimoine moyen. La consécration rapporte 500 000 aux deux tables les plus pauvres, 1,4 million à 11 millions et 6,4 millions à 49 millions. Les malheurs d'un joueur riche vont de quelques centaines de milliers autour d'une table pauvre à une dizaine de millions autour de la table la plus riche, et un joueur pauvre ne perd que ce qu'il a.
- Parties de robots à la fréquence maximale, 10 parties annuelles et 6 de cinq ans, aucune erreur. Les 73 suites tournent sans erreur ni texte cassé.
- Le code de reprise a été vérifié dans un navigateur, sur écran de téléphone et d'ordinateur. L'étiquette s'affiche, ne cache pas la barre du bas et ouvre le code agrandi.
- Zoomalou, courses de robots sur tous les circuits et toutes les voitures avec les nouveaux murs. Toutes les courses sont finies et le serveur rejoue les temps à l'identique. Débutant 55 sur 55, Habitué 55 sur 55, Champion 55 sur 55. Prodige est resté inchangé.
- Zoomalou, un salon avec deux robots lance une course sans erreur dans le navigateur, et aucune voiture supprimée n'apparaît.

### Non vérifié
- Le ressenti réel des murs au clavier ou à la manette. Je l'ai réglé par les chiffres de l'ancienne version, pas à la main. Tout se règle dans la constante TECH en haut de zoomalou/public/game/car.js, avec wallBase, wallScrape et wallGuide.
- Les robots Champion et en dessous, je n'ai pas trouvé de défaut grave en simulation. Un Champion avec la Comète ou la Libellule sur un grand circuit difficile tape environ quatre murs par course, comme avant. Si tu en vois d'autres en jeu, donne moi le circuit et la voiture.
- Les montants des malheurs n'ont pas été vus sur de vraies parties longues avec plusieurs joueurs. Ils ont été mesurés avec des situations lancées de force et des parties de robots.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v88, en gardant leurs dossiers. Il contient aussi tout ce qui était dans la v86 et la v87.
- Nouveau fichier depuis la v85, richissime/lib/exceptionnels_ref.js, avec prison.js, exceptionnels.js, exceptionnels_liste.js et exceptionnels_suites.js déjà ajoutés par la v86.
- À supprimer dans GitHub, zoomalou/public/assets/cars/race-future.glb, zoomalou/public/assets/cars/truck.glb et zoomalou/public/assets/trucks/vehicle-truck-yellow.glb. Ces trois modèles ne servent plus. Les laisser ne casse rien.

## Quatre-vingt-neuvième mise à jour, Goliathicus en 3D, la grande refonte

Le plateau de Goliathicus n'est plus une grille plate avec des pastilles émoji. C'est maintenant un vrai diorama en 3D, dans le même esprit que Deadlight, fabriqué entièrement par le code avec la bibliothèque Three.js déjà présente dans le projet. Aucun fichier d'image ou de modèle n'est ajouté. Le moteur de règles, les robots et le serveur ne changent pas du tout.

### Ce qui change pour le joueur
- Le plateau est une île flottante de pierre et de bois, éclairée par un crépuscule chaud, avec un ciel dégradé, des nuages, un château au loin et des lucioles.
- Les 26 pièces sont des figurines 3D aux couleurs des quatre maisons, posées sur un socle de leur couleur. Les pièces ennemies cachées sont des jetons scellés avec l'emblème de la maison.
- Chaque pièce porte une petite pastille de force. Les états (endormie, secrète, déjà bougée) sont des pastilles flottantes au dessus de la figurine.
- Les terrains sont en volume. Les lacs ont une eau animée, les forêts ont des arbres, les marais ont de la brume qui bouge, les collines sont des monticules, les ponts sont en planches avec des rambardes, les ruines, reliques et portails ont leur propre décor.
- Les camps sont teintés à la couleur de la maison avec son emblème au sol, qui pulse quand c'est son tour.
- La caméra est inclinée par défaut. Glisser pour tourner, molette ou pincement pour zoomer, double clic pour recentrer. Quatre boutons en bas à droite du plateau, recentrer, vue de dessus, quart de tour, qualité des graphismes.
- Les déplacements sont animés avec un petit saut. Les téléportations par portail font un éclair violet.
- Les duels se jouent en 3D. La caméra zoome, les deux figurines se rejoignent, se dévoilent, s'affrontent, puis le perdant disparaît à sa façon, éclaboussure pour la tarte, flammes pour le dragon et le phénix, éboulement pour le golem et le troll, fumée pour les fantômes, fonte pour l'escargot, tourbillon pour le bouffon, éclosion pour l'œuf, grosse explosion pour les bombes. Les bandeaux de résultat existants restent affichés.
- Les pouvoirs et les événements du chaos ont leurs effets de lumière et de particules.
- Le brouillard de guerre est un banc de nuages posé sur les cases non visibles.
- L'accueil a maintenant une île 3D qui tourne doucement avec les figurines des quatre maisons.
- Les émojis des pièces sont remplacés par de petites vignettes 3D dans l'échelle des forces, la composition de l'armée, le cimetière, les bulles de survol, les combats récents et les règles.

### Prudence pour les petits ordinateurs
- Les graphismes sont réglés automatiquement. Si l'ordinateur peine pendant les premières secondes, le jeu passe tout seul en qualité simple, sans ombres. Le bouton étoile permet de choisir Automatique, Élevée, Moyenne ou Simple, et le choix est gardé.
- Si le navigateur ne sait pas faire de 3D, ou si la 3D plante au démarrage, l'ancien plateau en 2D prend le relais sans rien casser. On peut aussi forcer l'ancien plateau en ajoutant classic=1 à la fin de l'adresse.

### Fichiers nouveaux ou modifiés, tous dans goliathicus/public
- Nouveaux, js/figs.js (figurines), js/fx3.js (particules et étiquettes), js/world.js (décor, terrains, eau, brume, ciel), js/board3d.js (plateau 3D, caméra, duels), js/home3d.js (accueil), js/icons3d.js (vignettes), style3d.css.
- Modifiés, index.html, js/app.js, js/game.js, js/rules-modal.js. L'ancien js/board.js n'est pas touché, il sert de repli.

### Ce que j'ai testé
- Une partie contre un robot dans un navigateur de test, avec placement, plus de soixante dix tours de déplacements et plusieurs combats, sans erreur dans la console.
- Les plateaux à 2, 3 et 4 joueurs, le grand plateau, les portails, le brouillard et le terrain sauvage, en vérifiant l'image à l'écran.
- Le repli vers l'ancien plateau quand la 3D est coupée, et l'accueil sur grand et petit écran.

### Non vérifié
- L'écran de fin de partie avec le plateau 3D derrière, je n'ai pas mené une partie jusqu'au bout.
- La fluidité sur ton PC. Mes tests tournent en rendu logiciel sans carte graphique, donc je ne peux pas mesurer la vitesse réelle. Si le jeu saccade, change la qualité avec le bouton étoile.
- Le rendu sur téléphone en vrai et le pincement à deux doigts. Le code est écrit mais je n'ai pas pu le tester sur un écran tactile.
- Les figurines sont fabriquées à la main par le code avec des formes simples. Elles sont mignonnes et lisibles mais pas aussi détaillées que des modèles sculptés. Dis moi lesquelles tu veux retravailler.
- La partie du texte de règles et des panneaux latéraux garde son style parchemin d'avant, je n'ai changé que les icônes.

### Ce qu'il faut déposer sur GitHub
- Les fichiers du ZIP picuite-games-v89, en gardant leurs dossiers. Il ne contient que Goliathicus, la v88 est déjà déposée.
- Rien à supprimer.

## Quatre-vingt-dixième mise à jour, Goliathicus avec les nouvelles figurines

### Ce qui change
- Les 26 figurines de Goliathicus sont remplacées par des modèles dessinés avec ChatGPT, plus ronds, plus colorés et plus faciles à reconnaître.
- Le fichier js/figs-gpt.js contient ces modèles. Il se charge juste après js/figs.js et prend sa place pour les dessins des pièces.
- Une petite couche de correction à la fin de ce fichier range des erreurs d'usage du constructeur. Les anneaux sont couchés à plat, et les lames, drapeaux et ailes sont recollés à leur pièce.
- La plaque rouge plate sur la poitrine est retirée sur presque toutes les pièces. La couleur de la maison se voit sur le socle, et sur un foulard ou une écharpe pour le Cavalier, la Messagère, le Gladiateur et le Nain.
- js/figs.js reçoit quatre nouvelles formes de base, capsule, révolution, extrusion plate et tube, et laisse les modèles accessibles aux autres fichiers.

### Pour revenir aux anciennes figurines
- Retirer la ligne js/figs-gpt.js dans index.html. Les anciennes figurines sont toujours dans figs.js.

### Ce que j'ai testé
- Les 26 pièces affichées une par une, puis une partie contre un robot avec placement et combats, sans erreur dans la console.
- Les vignettes de l'échelle des forces et de la composition de l'armée avec les nouveaux modèles.

### Non vérifié
- La fluidité sur ton PC, mes tests tournent sans carte graphique.
- Le rendu de toutes les pièces dans toutes les maisons. J'ai regardé surtout la maison rouge.
- Certaines pièces restent un peu raides, le Garde et le Chevalier. La pioche du Nain traverse sa barbe.

### Ce qu'il faut déposer sur GitHub
- goliathicus/public/js/figs-gpt.js, nouveau.
- goliathicus/public/js/figs.js, modifié.
- goliathicus/public/index.html, modifié.
- README.md, modifié.
- Rien à supprimer.

## Quatre-vingt-onzième mise à jour, Zoomalou avec des circuits plus doux, quatre voitures bien distinctes et moins de décors

### Ce qui change
- La Comète est supprimée. Il reste quatre voitures, chacune avec un rôle net. Le Bolide est la précise, il tient le mieux la route en virage mais sa pointe est plus basse. La Libellule est la fusée, la plus rapide en ligne droite mais elle tourne large, freine moins bien et casse plus vite. La Toupie est la drifteuse, elle pivote, glisse et gagne le plus gros turbo de dérapage. Le Volt est la relance, une poussée électrique immédiate, un freinage qui recharge et une pointe plus basse.
- Les cartes du garage affichent le rôle de chaque voiture et une nouvelle barre, la vitesse en virage, à côté de la vitesse de pointe.
- Le Volt reprend le modèle de voiture futuriste bleue. Le Bolide, la Libellule et la Toupie gardent leur modèle.
- Les circuits sont plus larges et plus doux. Les virages ont un rayon minimal plus grand selon la difficulté, la route s'élargit au sommet des virages, et les goulots sont bien plus larges. Le but est que la meilleure trajectoire fasse gagner du temps, et non le fait de toucher moins de murs.
- Les obstacles qui piégeaient tout le monde sont assouplis. Les barrières ne bloquent plus qu'un quart de la route, avec deux barrières au plus jusqu'à la difficulté 3. Les entonnoirs et les portails laissent un passage plus large. Le couloir libre est plus large pour tous les motifs.
- Les décors gardés pour les circuits sont Néon, Mégapole, Usine, Fête foraine, Volcan et Fonds marins. La Chambre d'enfant est supprimée. Neige, Dunes, Jungle et Orage ne sont plus proposés, leur code est gardé pour le mode rallye de la prochaine mise à jour.
- La gravité du Néon passe de 4,6 à 7,5, plus réaliste. Les Fonds marins gardent leur gravité molle.
- Le Néon est aussi adouci. Moins d'anneaux, de trous, de plongeons, de loopings et de raccourcis, un peu de bas-côtés, moins de glace, et une adhérence normale.
- Les textes d'aide et d'info des décors sont mis à jour.

### Mesuré
- Anciens circuits de la v90 avec des robots de niveau Habitué qui font leurs erreurs prévues. 6,5 chocs par course, dont 79 pour cent dans les trois pires zones. Nouveaux circuits, 3,1 chocs par course, dont 58 pour cent dans les trois pires zones, et plus aucun choc dans les passages de moins de 10 m.
- Valeur de la meilleure trajectoire, avec un modèle de temps sans bruit. Sur la difficulté 3, la meilleure ligne gagne 6,8 pour cent sur le milieu de route avec le Bolide et 4,5 pour cent avec la Toupie. C'était 7,8 pour cent avec le Bolide avant. Le gain ne monte pas, il reste du même ordre. Ce qui change, c'est que la route est plus large et que les murs piègent moins.
- Robots champions sans erreur prévue, 72 courses sur les six décors. 0,94 événement de choc par course, et environ les deux tiers viennent des virages. Avec des robots de niveau Moyen, 0,04 par course sur 108 courses.
- Équilibre des voitures, robots champions sur 12 circuits, écart moyen au meilleur temps. Bolide 4,9 pour cent, Toupie 4,3, Libellule 3,2, Volt 7,2. Victoires 2, 3, 6 et 1. Avec le modèle de temps sans bruit sur 36 circuits, les quatre voitures sont entre 0 et 2,5 pour cent du meilleur. Les deux outils ne disent pas la même chose sur le Volt, la vérité est sûrement entre les deux.
- Campagne de robots, 6 décors, 3 difficultés, 3 longueurs, 4 voitures, 3 niveaux de robot, 4 graines, soit 216 courses. 216 sur 216 terminées. Le serveur rejoue chaque trajet et retrouve exactement le même temps pour les 216.
- Une vraie partie dans le navigateur contre des robots, avec le garage, les quatre cartes de voiture et la conduite au clavier, sans aucune erreur dans la console.

### Non vérifié
- Le ressenti réel au clavier ou à la manette. Les robots ne remplacent pas un humain.
- Les robots exploitent mal la trajectoire idéale et ne recherchent pas le turbo de recharge du Volt. Mes mesures de temps sous-estiment donc la voiture qui récompense l'habileté.
- La Libellule casse souvent avec les robots, environ 8 chocs par course contre moins de 1 pour la Bolide et la Toupie. Un humain freinera plus tôt, mais elle est peut-être trop fragile.
- Le Néon avec sa nouvelle gravité n'a pas été regardé en mouvement, seulement mesuré. La longueur des sauts s'ajuste toute seule à la gravité.
- Le Volt est vu de dos sur mes images, je n'ai pas contrôlé son profil. La Toupie et la Libellule se ressemblent un peu, deux berlines.
- Les anciens salons qui avaient coché Neige, Dunes, Jungle ou Orage retombent sur les six décors restants.

### Libertés prises
- La fortune finale du joueur mort est affichée en euros exacts dans l'enchère, même si le réglage d'affichage des fortunes cache les montants.
- Si la part tirée est sous 50 000 €, elle est remontée à la plus petite part qui atteint ce seuil, 99 pour cent au maximum. Sans cela, beaucoup d'héritages n'auraient plus été mis en vente.
- Les hausses plus fortes des robots restent dans leur plafond habituel. Elles ne les font jamais payer plus que ce qu'ils étaient prêts à mettre.
- J'ai réduit les éléments du Néon et assoupli les obstacles sans que tu le demandes décor par décor, pour rester dans l'esprit de la demande.
- J'ai recalé les statistiques des quatre voitures, pas seulement celles que tu avais citées, pour qu'aucune ne gagne partout.

### À faire ensuite
- Le mode rallye, avec ses voitures semi tout terrain, ses surfaces, ses routes et ses décors, en v92, après ton retour sur la conduite de cette version.

### Ce qu'il faut déposer sur GitHub
- zoomalou/public/assets/cars/race-future.glb, nouveau.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/game/track.js, modifié.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/models.js, modifié.
- zoomalou/public/js/render.js, modifié.
- zoomalou/zoom-bot.js, modifié.
- README.md, modifié.
- Rien à supprimer. Les modèles sedan.glb, suv-luxury.glb et van.glb restent, ils serviront au rallye.

## Quatre-vingt-douzième mise à jour, Zoomalou avec un rendu réaliste et le mode Rallye

### Ce qui change
- Nouveau choix Discipline en haut des réglages du salon, Circuit ou Rallye. Le rallye garde les mêmes modes de jeu, les mêmes points et les mêmes réglages de longueur, de difficulté et de relief. Seuls changent les routes, les sols, les décors et les voitures.
- Quatre décors de rallye, Forêt, Désert, Neige et Nuit de pluie. Ce sont les anciens décors Jungle, Dunes, Neige et Orage, renommés à l'affichage. Un réglage Décors de rallye permet de cocher ceux que l'on veut, comme pour les circuits.
- Quatre voitures tout terrain, avec les modèles Kenney du SUV, du pick-up, de la sportive compacte et du SUV de luxe. Le Terrier est le 4x4 qui perd peu sur tous les sols. Le Mammouth est le pick-up lourd, il repart fort et pousse les autres. La Puce est la petite sportive légère qui dérape volontiers. La Panthère est la plus rapide mais elle déteste la boue, le sable et la neige. Le garage, le tirage au sort, le choix du dernier vainqueur et les robots utilisent la liste de la discipline choisie.
- Routes de rallye. Plus étroites que sur circuit, de 14 à 18 m, avec des virages enchaînés et sinueux, sans looping, sans tube, sans anneau, sans tapis turbo, sans route qui bouge ni croisement. Elles gardent les bosses, les trous à sauter, les côtes, les ponts, les embranchements, les raccourcis par les airs et les bas-côtés. Une nouvelle pièce, la crête, pose une ou deux bosses franches sur une ligne droite.
- Sols de rallye. La piste tassée est un peu moins adhérente que le bitume, la terre meuble l'est nettement moins, et chaque voiture la supporte plus ou moins bien. Les gués sont de courtes traversées d'eau sur toute la largeur de la route, sur du plat, qui ralentissent et font glisser. Il y en a en Forêt, en Nuit de pluie et un peu en Désert, aucun en Neige.
- Habillage du rallye. Piste de terre avec deux ornières, sans ligne peinte. Ponts de bois. Panneaux jaunes d'annonce de virage posés 60 m avant les virages marqués, avec une flèche et un chiffre, 1 pour le plus serré et 5 pour le plus ouvert. Bottes de paille sur le bord extérieur des virages. Barrières de bois le long des bas-côtés ouverts. Public avec parapluies sous la pluie. Nappes d'eau animées dans les gués avec des gerbes quand on les traverse. Arbres, rochers et cactus repeints en teintes réalistes.
- Réalisme du rendu, sur tous les décors. Bruit procédural, cartes de relief et cartes de rugosité sur les routes, les murs, le sol et les décors, avec des matières différentes selon le décor, asphalte, gravier, terre, boue, sable, roche, neige, herbe, béton, métal et lave. Peinture vernie sur les voitures, avec reflets du ciel et métal sur les jantes. Matières fines des drapeaux et des bannières traversées par la lumière à contre-jour, avec un léger balancement. Chaîne de couleurs corrigée, avec une exposition propre à chaque décor, des ombres adoucies et des reflets du ciel calculés pour chaque décor.
- La qualité Basse coupe tout ce rendu réaliste et retire aussi le public du rallye, pour rester léger. Le mode Compatibilité coupe le rendu réaliste, d'après le code, mais je ne l'ai pas essayé.
- La ligne d'arrivée ne brille plus de façon excessive. Les arbres et les rochers Kenney ne virent plus au pastel avec la nouvelle chaîne de couleurs.
- Les statistiques des voitures de circuit ne changent pas, et les circuits sont strictement identiques à ceux de la v91 pour une même graine.

### Mesuré
- Circuits identiques à la v91. 108 circuits générés avec les deux versions du générateur, mêmes points, mêmes largeurs, mêmes sols, mêmes obstacles. 108 sur 108 identiques.
- Campagne de robots en circuit, 6 décors, 3 difficultés, 3 longueurs, 4 voitures, 3 niveaux, 216 courses. 216 sur 216 terminées, le serveur rejoue chaque trajet et retrouve exactement le même temps pour les 216.
- Campagne de robots en rallye, 4 décors, 3 difficultés, 3 longueurs, 4 voitures de rallye, 3 niveaux, 144 courses. 144 sur 144 terminées, rejeu identique pour les 144, environ 0,9 choc par course. Cette campagne a été refaite après le rééquilibrage des voitures.
- Équilibre des quatre voitures de rallye, robots champions sur 16 routes, écart moyen au meilleur temps. Terrier 5,8 pour cent, Mammouth 5,8, Puce 4,6, Panthère 5,9. Victoires 6, 3, 5 et 2. Au premier réglage la Puce gagnait presque tout et le Mammouth perdait 18 pour cent, je les ai recalés.
- Quantité d'éléments sur une route de rallye longue, d'environ 1800 m, moyenne de 8 routes par décor. Bosses franches, 1,5 en Neige, 2,1 en Forêt, 3,4 en Désert et 3,1 en Nuit de pluie. Embranchements, 2,3 en Forêt et moins de 0,5 ailleurs. Séries d'obstacles, de 0,6 en Désert à 5,5 en Forêt. Bas-côtés ouverts, de 3 à 6.
- Une vraie partie solo dans le navigateur en rallye, avec le salon et son choix de discipline, le garage des quatre voitures de rallye, la conduite, en modes Essence, Contact et Chrono fantôme, sans aucune erreur dans la console.
- Captures du rendu sur les quatre décors de rallye et sur les six décors de circuit, et en qualité Basse sur un décor de rallye, sans erreur dans la console.
- Création d'un circuit géant de rallye, 0,16 seconde pour le générer et 0,7 seconde pour le construire à l'écran, sur le serveur de test sans carte graphique.

### Non vérifié
- Le ressenti réel de conduite en rallye, au clavier comme à la manette. L'adhérence des sols est réglée par le calcul et par des robots, pas par un humain. Si les glissades te semblent trop fortes ou trop faibles, dis-le moi sol par sol.
- La vitesse d'affichage sur ton PC, un HP 14s avec un i3. Toutes mes images viennent d'un serveur sans carte graphique, donc je ne connais pas ton nombre d'images par seconde. Si le jeu est lent, passe la Qualité graphique sur Basse dans le menu, ce qui coupe tout le rendu réaliste.
- Le public est immobile, ce sont des silhouettes fixes. Les drapeaux se balancent, mais pas les spectateurs.
- Les ponts de bois, les tunnels et les embranchements du rallye n'ont pas été regardés à l'écran, seulement générés et parcourus par les robots.
- Une partie de rallye à plusieurs joueurs humains, et une partie complète de plusieurs manches. Seul le début d'une partie en solo contre des robots a été joué dans le navigateur, en Essence, en Contact et en Chrono fantôme.
- La diffusion de la lumière sous la surface est une approximation de la lumière qui traverse un tissu fin, pas une vraie simulation. Les matières sont fabriquées par le code et ne viennent pas de photos. Elles donnent du relief et de la variation, mais pas le rendu d'une photographie de gravier ou de roche.
- La couleur exacte de la carrosserie des voitures de rallye selon le joueur. Elle suit la couleur choisie, mais une grande partie du SUV est de la vitre et du plastique gris.
- Les anciens salons qui avaient coché des décors de circuit restent en circuit. Un ancien salon n'a pas de choix de discipline enregistré et démarre en Circuit.

### Libertés prises
- J'ai fait le réalisme et le rallye dans le même lot, comme tu l'as demandé, sans la livraison en deux temps prévue.
- J'ai renommé Jungle, Dunes et Orage en Forêt, Désert et Nuit de pluie à l'affichage, et ajusté leur adhérence, leurs couleurs de sol et leurs obstacles pour le rallye.
- J'ai repeint les arbres, les rochers et les cactus du rallye avec une palette réaliste, et rendu aux arbres et aux rochers des circuits leurs couleurs d'avant la correction de la chaîne de couleurs.
- J'ai assombri la ligne d'arrivée, qui éblouissait avec la nouvelle chaîne.
- J'ai fait de la Panthère un SUV de luxe et non une berline, plus cohérent avec le tout terrain.
- J'ai ajouté un mini panneau d'annonce de virage par virage marqué, avec un chiffre, pour que le rallye ait son identité. Tu ne l'avais pas décrit tel quel.
- Dans le réglage Discipline, j'ai écrit que les tapis turbo, les anneaux, les looping, les routes qui bougent et les croisements ne sont jamais posés en rallye. Les cases correspondantes des Animations du circuit n'ont aucun effet en rallye.

### À faire ensuite
- Des modèles de voiture plus beaux et plus réalistes, qui ne viendront pas de ce code. Le prompt à donner à une IA gratuite est dans le message de livraison.
- De vraies photos de matières libres de droits pour la route, la roche, le sable et la neige, si tu veux dépasser les matières fabriquées par le code.
- Ton retour de conduite en rallye, sol par sol, voiture par voiture.

### Ce qu'il faut déposer sur GitHub
- zoomalou/public/js/pbr.js, nouveau.
- zoomalou/public/js/rally.js, nouveau.
- zoomalou/public/assets/cars/suv.glb, nouveau.
- zoomalou/public/assets/cars/truck.glb, nouveau.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/game/track.js, modifié.
- zoomalou/public/index.html, modifié.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/models.js, modifié.
- zoomalou/public/js/render.js, modifié.
- zoomalou/zoom-bot.js, modifié.
- zoomalou/zoom-game.js, modifié.
- README.md, modifié.
- Rien à supprimer.

## Quatre-vingt-treizième mise à jour, voitures et pions modélisés en 3D

### Ce qui change
- Zoomalou. Les huit voitures utilisent maintenant les modèles faits avec Meshy et fournis par toi. Circuit, Bolide rouge, Toupie violette, Libellule rose et Volt bleue. Rallye, Terrier, Mammouth, Puce et Panthère. Les modèles Kenney restent dans le dossier et servent de secours si un fichier manque ou si le chargement échoue.
- Chaque voiture d'origine pesait de 11 à 23 Mo, avec 200 000 à 330 000 triangles et les roues soudées à la carrosserie. J'ai découpé les quatre roues pour qu'elles tournent et braquent, retrouvé leur centre et leur rayon, puis allégé chaque voiture à environ 17 000 triangles et 1 Mo. Les textures sont réduites à 1024 pixels pour la couleur et 512 pour la rugosité.
- La peinture de chaque voiture est repérée à part, et elle prend la couleur du joueur, parmi les huit couleurs de joueur. Les vitres, les pneus, les jantes, les phares et les chromes gardent leur teinte d'origine. Une Volt bleue devient donc rouge pour un joueur rouge.
- Les voitures de circuit gardent leur place dans le garage, leurs statistiques et leurs noms. Les quatre voitures de rallye aussi. Seul l'aspect change.
- Goliathicus. Quatorze pions sont remplacés par les modèles des deux planches, œuf, tarte, rat, lutin, nain, garde, archère, chevalier, troll, sorcier, dragon, roi, fantôme et cavalier. Les douze autres pions ne changent pas, assassin, reflet, chauve-souris, golem, bombardier, étendard, sentinelle, phénix, messagère, gladiateur, escargot et bouffon.
- Le socle aux couleurs de la maison est toujours fabriqué par le code, le pion posé dessus garde les couleurs de sa texture. On reconnaît donc la maison à son socle, pas aux vêtements du pion.
- Chaque pion est allégé à 4 500 triangles, contre 22 000 à 44 000 à l'origine. Les deux planches pèsent environ 1,4 Mo chacune. La hauteur de chaque pion est réglée sur celle de l'ancien pion qu'il remplace, et il est centré sur son socle, tourné vers l'avant.
- Les modèles de Goliathicus se chargent en arrière-plan quand la page s'ouvre. Pendant ce temps, et si le chargement échoue, les anciens pions restent affichés. Dès que les modèles arrivent, l'île de l'accueil, les pièces déjà posées sur le plateau et les petites vignettes se mettent à jour toutes seules.
- Rien ne change dans les règles, la physique, les robots, les circuits ou les serveurs.

### Mesuré
- Le début d'une partie de Goliathicus contre un robot, placement puis quatorze tours dont un combat, avec les pions modélisés sur le plateau, sur l'île de l'accueil, dans les vignettes de l'échelle des forces et dans la fiche du dernier combat. Aucune erreur dans la console.
- Goliathicus avec les deux fichiers de modèles bloqués. Le jeu démarre, les quarante-huit pièces sont posées avec les anciens pions, un simple avertissement dans la console.
- Zoomalou, le début d'une vraie partie solo en circuit puis en rallye contre des robots, la Bolide et le Terrier à l'écran, sans aucune erreur.
- Zoomalou, captures des huit voitures dans le jeu. Les quatre voitures de circuit avec sept couleurs de joueur, les quatre voitures de rallye avec une couleur chacune. La peinture suit bien la couleur.
- Les huit voitures vues sous plusieurs angles, roues en rotation et en braquage, pneus complets, sans trou visible.
- Les quatorze pions vus de face, de trois quarts et en gros plan, dans le bon ordre et tournés vers l'avant.

### Non vérifié
- La vitesse d'affichage sur ton PC, un HP 14s avec un i3. Toutes mes images viennent d'un serveur sans carte graphique. Le navigateur télécharge environ 10,7 Mo de plus, 7,9 Mo pour les huit voitures de Zoomalou et 2,8 Mo pour les planches de Goliathicus. Si le jeu est lent, passe la Qualité graphique sur Basse dans le menu.
- Les voitures en Qualité Basse ou en mode Compatibilité. Le code utilise alors un matériau plus simple pour les voitures, mais je n'ai pas regardé le résultat à l'écran.
- Le grand plateau de Goliathicus avec quarante pièces par camp, une partie en ligne à plusieurs joueurs humains, et les pions vus depuis le camp adverse.
- Le nom des voitures de rallye. Tu ne m'as pas dit quel modèle va avec quel nom. J'ai supposé 4x4 orange pour le Terrier, SUV vert citron pour la Panthère, sportive rouge à aileron pour la Puce et pick-up bleu pour le Mammouth. Dis-moi si un nom doit changer de modèle.
- Les défauts de modèles. Taches sombres dans la texture de la Toupie, roues de la Libellule un peu bosselées, roues de la Volt un peu floues. Ils viennent des fichiers d'origine et de l'allègement.
- La licence Meshy. Les modèles faits avec le plan gratuit sont sous licence CC BY 4.0, ce qui demande de citer Meshy si le site est public. Je ne sais pas quel plan tu as utilisé.

### Libertés prises
- J'ai allégé fortement chaque modèle, sans quoi une partie à plusieurs voitures et à quarante pions par camp aurait été trop lourde pour ton PC.
- J'ai recoloré la peinture de chaque voiture à la couleur du joueur, comme avec les anciens modèles, au lieu de garder la couleur du modèle.
- J'ai calé la taille de chaque pion sur celle de l'ancien pion, pour que les forces se lisent comme avant.
- J'ai ajouté à la page de Goliathicus le petit fichier de chargement de modèles three-extras.js, 58 Ko, déjà utilisé par Zoomalou.
- Je n'ai ajouté aucune fonctionnalité que tu n'avais pas demandée.

### À faire ensuite
- Les douze autres pions de Goliathicus, si tu peux générer les planches suivantes avec les prompts déjà fournis. Ils resteront comme avant en attendant.
- Ton retour sur le rendu des voitures et des pions, et sur la vitesse sur ton PC.
- Un rendu plus propre de la Toupie, si les taches sombres te gênent.

### Ce qu'il faut déposer sur GitHub
- zoomalou/public/assets/cars/bolide.glb, nouveau.
- zoomalou/public/assets/cars/toupie.glb, nouveau.
- zoomalou/public/assets/cars/libellule.glb, nouveau.
- zoomalou/public/assets/cars/volt.glb, nouveau.
- zoomalou/public/assets/cars/terrier.glb, nouveau.
- zoomalou/public/assets/cars/mammouth.glb, nouveau.
- zoomalou/public/assets/cars/puce.glb, nouveau.
- zoomalou/public/assets/cars/panthere.glb, nouveau.
- zoomalou/public/js/models.js, modifié.
- zoomalou/public/js/render.js, modifié.
- goliathicus/public/assets/figs/figs1.glb, nouveau.
- goliathicus/public/assets/figs/figs2.glb, nouveau.
- goliathicus/public/js/figs-ai.js, nouveau.
- goliathicus/public/js/figs.js, modifié.
- goliathicus/public/js/board3d.js, modifié.
- goliathicus/public/js/home3d.js, modifié.
- goliathicus/public/js/icons3d.js, modifié.
- goliathicus/public/index.html, modifié.
- README.md, modifié.
- Par prudence, le ZIP reprend aussi les fichiers de la v92, zoomalou/public/js/pbr.js, rally.js, game.js, zoomalou/public/game/car.js, rules.js, track.js, zoomalou/public/index.html, zoomalou/zoom-bot.js, zoom-game.js et les deux modèles suv.glb et truck.glb. Les déposer une seconde fois ne change rien si la v92 est déjà en ligne.
- Rien à supprimer.

## Quatre-vingt-quatorzième mise à jour, le rallye devient une seule longue route sans barrière

### Ce qui change
- Zoomalou. Le rallye n'est plus un circuit avec des réglages en plus. C'est maintenant une seule longue route, sans aucune barrière, qui traverse plusieurs zones. Les circuits normaux ne changent pas.
- Trois zones pour cette étape. La forêt, la campagne et la montagne. Elles se suivent dans un ordre tiré au hasard, mais seulement entre zones qui vont ensemble. La forêt va avec la campagne et la montagne, et la campagne va avec la montagne. Il n'y a pas de zone de sable, comme tu l'as demandé.
- Le nombre de zones dépend de la taille du parcours. Deux zones pour les tailles 1 et 2, trois pour la 3, quatre pour la 4, cinq pour la 5. La longueur va de 1 km à 5,2 km.
- La forêt est un chemin de terre étroit avec de petites bosses, des troncs énormes en travers sur près de la moitié de la route, des flaques d'eau ou de boue à traverser ou à éviter, et des gués. L'eau est dessinée avec les reflets de l'eau, la boue est sombre et luisante.
- La campagne est une route de bitume large et rapide, avec une ligne au milieu, des haies, des poteaux, des granges et des meules.
- La montagne est un chemin de gravier avec des montées, des lacets plus ouverts, des rochers, des sapins, un talus d'un côté et une pente de l'autre. On ne tombe pas, il n'y a pas de vide.
- Sans barrière, le bord de la route ralentit un peu et fait glisser plus. Plus on s'éloigne, plus on ralentit, jusqu'à presque s'arrêter vers 25 mètres du bord. À 38 mètres du bord, une limite invisible empêche d'aller plus loin. On revient au dernier point de contrôle avec la touche Maj, comme avant.
- Le terrain autour de la route a un vrai relief, et la voiture le suit. Les arbres, les rochers, les haies et les poteaux proches de la route arrêtent la voiture, avec des cercles de choc invisibles.
- L'éclairage, la brume et les couleurs changent en douceur d'une zone à l'autre.
- Les trois modes sont gardés, essence, chrono et tous ensemble. Le retour au dernier point de contrôle aussi. Il y a un point de contrôle environ tous les 300 à 450 mètres, et un à chaque changement de zone.
- Dans le salon, l'option des biomes du rallye s'appelle maintenant Zones du chemin, avec un texte d'aide refait. Par défaut, les trois zones sont cochées.
- Les robots roulent sur ces routes. Ils savent contourner les troncs, ralentir sur le gravier et la boue, et ils finissent toutes les courses.
- Le serveur envoyait le parcours au navigateur avec des tableaux que le navigateur ne retrouvait pas comme des tableaux. Je l'ai vu dans une vraie partie, la lumière de zone plantait et une partie du terrain était cassée. Le serveur envoie maintenant des tableaux simples pour le rallye, avec exactement les mêmes valeurs. Les circuits ne sont pas touchés.
- Pour alléger l'affichage, le décor du rallye est découpé en carrés de 128 mètres, et les carrés au-delà de la brume ne sont plus dessinés. L'image demande environ 160 000 triangles, contre 740 000 sans ce découpage et 557 000 pour un circuit normal de la même taille.

### Tests faits
- Circuits. 150 circuits de toutes tailles, générés avec le code de la v93 et avec le nouveau code, sont identiques. 12 courses de robots sur circuit donnent exactement les mêmes temps.
- Robots sur le nouveau rallye. 126 courses avec les quatre voitures, les quatre niveaux, les zones seules, par deux et à trois, trois difficultés et trois tailles. Les 126 sont finies. Pour chaque course, je rejoue les commandes sur le parcours tel que le navigateur le reçoit, le temps est identique au millième près.
- Courses des quatre voitures sur les tailles 3, 4 et 5. Toutes finies, sans retour forcé, au plus un choc.
- Vitesses moyennes des robots. Environ 105 km par heure en forêt, 120 en montagne, 180 en campagne avec les voitures les plus rapides. Les robots ont fini une forêt seule 8 fois sur 8.
- Vraie partie solo dans le navigateur, avec deux robots, dans les trois modes. Aucune erreur dans la console.
- Une course du joueur conduite avec les commandes d'un robot a été acceptée par le serveur. Temps du joueur 32,26 s, premier du classement.
- Captures de la forêt, de la campagne, de la montagne, d'un passage de zone, d'un tronc, d'une flaque d'eau, d'une flaque de boue et d'un gué.

### Ce que je n'ai pas pu vérifier
- La vitesse d'affichage sur ton PC. J'ai mesuré le nombre de triangles, pas le nombre d'images par seconde sur ta machine.
- Une partie en ligne avec plusieurs vrais joueurs. Je n'ai testé qu'un joueur seul avec des robots.
- La difficulté ressentie à la main. Je n'ai conduit qu'avec des robots et des commandes enregistrées.
- Le réglage des robots sur ces nouvelles routes. Les niveaux se suivent bien, mais je n'ai pas refait toute la mesure d'équilibre.
- Les panneaux et les spectateurs du départ et de l'arrivée ne bloquent pas la voiture.

### Libertés prises
- La montagne est la troisième zone, c'est mon choix. Tu en avais cité plusieurs, j'ai gardé celle qui va bien avec la forêt et la campagne.
- J'ai retiré du rallye les barrières en bois, les bottes de paille et les foules dans les virages, qui n'ont plus de sens sans circuit.
- Les arbres, rochers, haies et poteaux proches de la route arrêtent la voiture. Tu ne l'avais pas dit, mais sans barrière il fallait bien qu'ils comptent.
- La forêt est plus lente que la campagne, environ 105 km par heure contre 180. Les troncs, les bosses et la terre l'imposent. Dis-moi si tu veux plus vite.
- Les anciens biomes du rallye, jungle, dunes, neige et orage, ne sont plus utilisés par le rallye. Ils restent dans le code, sans effet.
- Les robots frottent parfois un tronc, jusqu'à une soixantaine de chocs dans un cas, sans jamais être bloqués.

### À faire ensuite
- Étape 3, la falaise avec un vrai vide, des chutes et un retour à la porte, puis la neige.
- Ton avis sur la vitesse, le relief et la taille des troncs.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v93 est déjà déposée. Sinon, dépose d'abord le ZIP de la v93.
- zoomalou/public/game/chemin.js, nouveau.
- zoomalou/public/js/chemin3d.js, nouveau.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/game/track.js, modifié.
- zoomalou/public/js/rally.js, modifié.
- zoomalou/public/js/render.js, modifié.
- zoomalou/public/index.html, modifié.
- zoomalou/zoom-bot.js, modifié.
- zoomalou/zoom-game.js, modifié.
- README.md, modifié.
- Rien à supprimer.

## Quatre-vingt-quinzième mise à jour, la falaise et la neige arrivent dans le rallye

### Ce qui change
- Zoomalou, rallye. Deux nouvelles zones s'ajoutent à la forêt, la campagne et la montagne. La falaise et la neige. Les circuits normaux ne changent pas.
- La falaise est une route de bitume qui longe un vrai vide. D'un côté il y a une paroi qui monte, de l'autre il n'y a plus rien. Le côté du vide est tiré au hasard à chaque falaise. Le bord de la route reste plat sur une trentaine de centimètres, puis le sol disparaît et on voit la vallée au loin dans la brume.
- Si la voiture passe dans le vide, elle tombe. Quand elle est environ 16 mètres sous la route, elle revient à la dernière porte. Dans mes tests, cela prend moins de 2 secondes. Le chrono continue de tourner pendant ce temps. Le message Retour au point de contrôle s'affiche.
- En falaise, il y a une porte environ tous les 210 mètres, en plus des portes habituelles, pour que la chute ne coûte pas trop cher.
- Du côté de la paroi, il n'y a pas de chute. La pente monte et la voiture finit par s'y arrêter. On revient à la dernière porte avec la touche Maj, comme partout dans le rallye.
- La neige est un chemin de neige tassée avec deux ornières sombres, des bords clairs et des sapins chargés de neige. La voiture accroche moins et va un peu moins vite, environ 4 pour cent de moins. Le bord de la route ralentit et fait glisser, comme dans les autres zones.
- La neige cache des plaques de glace, environ une par kilomètre, longues de 14 à 28 mètres, bleutées. Sur la glace la voiture glisse beaucoup plus.
- Les zones se suivent toujours dans un ordre tiré au hasard, mais seulement entre zones qui vont ensemble. La falaise va avec la campagne et la montagne. La neige va seulement avec la montagne. Si tu coches des zones qui ne vont pas ensemble, le générateur les enchaîne quand même, par exemple forêt puis neige. Si tu coches la neige avec d'autres zones et sans la montagne, la neige peut ne pas apparaître.
- Le texte d'aide de l'option Zones du chemin parle maintenant de la falaise et de la neige. Par défaut, les cinq zones sont cochées. Les parcours tirés avec une même graine ne sont donc plus les mêmes que ceux de la v94.
- Les robots roulent sur la falaise et la neige. Sur la falaise, ils gardent plus de marge du côté du vide et ne tombent pas.
- Correction d'un défaut de la v94. Les arbres, rochers et haies prenaient la palette de la première zone du parcours, même plus loin sur une autre zone. Chaque élément du décor suit maintenant la couleur de sa zone.
- Le serveur envoie toujours des tableaux simples pour le rallye. Les nouvelles données de vide sont converties de la même façon, avec exactement les mêmes valeurs.
- Affichage. Pour un parcours de taille 3, l'image demande environ 130 000 triangles en falaise et 184 000 en neige, avec 94 et 68 appels de dessin. La v94 annonçait environ 160 000 triangles pour les trois premières zones.

### Tests faits
- Circuits. 150 circuits de toutes tailles sont identiques à la v93, et un second jeu de 48 contrôles sur circuit aussi.
- Robots sur la falaise seule et sur la neige seule, trois parcours et deux voitures chacun. Les 12 courses sont finies, sans chute et sans choc. Vitesse moyenne environ 160 km par heure en falaise et 115 en neige.
- Robots de bas niveau en falaise, 24 courses avec deux niveaux, trois voitures et quatre parcours. Les 24 sont finies, sans chute et sans choc.
- Campagne de 63 courses sur sept jeux de zones avec falaise et neige, trois difficultés, trois tailles, quatre voitures et quatre niveaux. Les 63 sont finies. Pour chaque course, je rejoue les commandes sur le parcours tel que le navigateur le reçoit, le temps est identique.
- Même campagne de 63 courses sur les trois anciennes zones, pour vérifier qu'il n'y a pas de régression. Les 63 sont finies, aucun écart de rejeu. Un cas isole encore une soixantaine de chocs, la forêt seule en taille 1 avec le terrier niveau moyen, comme dans la v94, sans blocage.
- Chute dans le vide. Une voiture lancée vers le vide reste 1,3 seconde en l'air, tombe de 15,8 mètres, puis revient à la porte. Lancée vers la paroi, elle ne tombe pas et s'arrête en montant la pente. Je l'ai refait dans une vraie partie du navigateur sur une falaise. La voiture est revenue à la porte après 1,4 seconde, le message s'est affiché et la console n'avait aucune erreur.
- Vraie partie solo dans le navigateur avec les cinq zones cochées, en chrono, avec deux robots, sans erreur dans la console. Une autre en mode essence sur une falaise seule, sans erreur.
- Accord du navigateur et du serveur. Je prends les commandes réellement jouées par le navigateur sur une course neige puis montagne, et sur une course entièrement en falaise, puis je les rejoue avec le code du serveur. Les 250 premières images sont identiques, sauf la toute dernière de la falaise, à cause d'un pas de décalage dans mon script de test.
- Captures de la falaise avec le vide, du passage campagne vers falaise, de la neige, du passage montagne vers neige.

### Ce que je n'ai pas pu vérifier
- La vitesse d'affichage sur ton PC. J'ai mesuré le nombre de triangles, pas le nombre d'images par seconde.
- Une partie en ligne avec plusieurs vrais joueurs. Je n'ai testé qu'un joueur seul avec des robots.
- Une course entière sur falaise ou neige validée par le serveur avec les commandes d'un robot. Sur les anciennes zones cela marche, sur la falaise la voiture du test s'est écartée du trajet du robot et n'a pas fini. Je n'ai donc comparé que les images, comme décrit plus haut.
- Le mode tous ensemble n'a pas été relancé dans une vraie partie pour cette étape.
- La difficulté ressentie à la main, en particulier le bord du vide, la glace et la glisse de la neige. Je n'ai conduit qu'avec des robots et des commandes enregistrées.
- Le réglage des robots sur ces deux zones. Ils finissent tout, mais je n'ai pas refait la mesure d'équilibre entre les niveaux.
- Le détail de la paroi vue de près. Je n'ai regardé que la route, le vide et la vallée.

### Défauts connus
- Au loin, de grosses montagnes de fond semblent flotter au dessus de la brume, surtout autour de la falaise. C'est un défaut de décor, sans effet sur le jeu.
- Au passage montagne vers neige, une pente brune très raide apparaît d'un côté. Je l'ai jugée acceptable.
- Du côté de la paroi en falaise, la voiture peut se retrouver coincée sur la pente. Il faut alors utiliser la touche Maj.

### Libertés prises
- J'ai ajouté les plaques de glace dans la neige. Tu ne les avais pas demandées, mais une neige qui glisse seulement un peu aurait été fade.
- J'ai autorisé la falaise à côté de la montagne, en plus de la campagne. Je n'ai pas autorisé la neige à côté de la forêt ni de la campagne, pour que les passages restent logiques.
- J'ai réutilisé l'ancien décor de neige du rallye comme zone, et le code des anciennes zones jungle, dunes et orage reste sans effet.
- J'ai fixé la limite de chute à 16 mètres sous la route, et le retour à la porte se fait tout seul, sans touche.
- J'ai ajouté une porte tous les 210 mètres en falaise. Les autres zones gardent leur rythme.
- Les arbres, les rochers et les poteaux ne sont pas posés du côté du vide.

### À faire ensuite
- Ton avis sur la falaise, la glisse de la neige, la taille de la limite de chute et la fréquence de la glace.
- Réglage des robots et équilibre des niveaux sur les cinq zones.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v94 est déjà déposée. Sinon, dépose d'abord le ZIP de la v94.
- zoomalou/public/game/chemin.js, modifié.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/game/track.js, modifié.
- zoomalou/public/js/chemin3d.js, modifié.
- zoomalou/public/js/render.js, modifié.
- zoomalou/zoom-bot.js, modifié.
- README.md, modifié.
- Rien à supprimer.

## Quatre-vingt-seizième mise à jour, Goliathicus se dézoome

### Ce qui change
- Goliathicus. Tu peux maintenant dézoomer beaucoup plus. La limite de la molette et du pincement passe de 1,9 fois à 3,2 fois le cadrage de base.
- Un nouveau bouton en forme de télescope s'ajoute à droite du plateau, juste au dessus du bouton des graphismes. Il change le cadrage de départ entre Serré, Normal et Large. Serré est l'ancien cadrage. Normal est un peu plus large, c'est le choix par défaut, il évite que les bords de la croix touchent l'écran à quatre joueurs. Large laisse de la marge tout autour. Le choix est gardé d'une partie à l'autre.
- Le cadrage choisi sert aussi pour le bouton qui recentre la vue et pour le double clic sur le plateau.
- Le brouillard violet s'éclaircit quand on dézoome, pour que le plateau reste net et ne se noie pas dans la brume.
- Le petit texte d'indice posé sur le plateau, par exemple Clique sur une pièce de ton camp, bloquait la molette et le glisser quand la souris passait dessus. Il laisse maintenant passer la souris.
- Rien d'autre ne change. Les règles, les robots, les figurines et le zoom des duels sont les mêmes.

### Tests faits
- Partie à quatre joueurs dans un navigateur de test, avec les trois cadrages, le clic sur le bouton qui les fait tourner, le choix gardé après un rechargement de la page, et la molette au maximum du dézoom, y compris avec la souris sur le texte d'indice. Aucune erreur dans la console.
- Partie à deux joueurs avec le cadrage Normal, image vérifiée.

### Ce que je n'ai pas pu vérifier
- Le pincement à deux doigts et le rendu sur un vrai téléphone.
- Le duel animé avec les nouveaux cadrages, je n'ai pas joué de combat dans ce test.
- Le rendu sur ton PC, mes tests tournent sans carte graphique.

### Libertés prises
- J'ai mis le cadrage dans un bouton à part plutôt que dans le bouton des graphismes, qui change déjà la qualité à chaque clic. Dis moi si tu préfères autre chose.
- J'ai changé le cadrage par défaut. Il est un peu plus large qu'avant. Pour retrouver l'ancien, choisis Serré avec le bouton.
- J'ai rendu le texte d'indice insensible à la souris, tu ne l'avais pas demandé, mais c'est ce qui bloquait la molette au milieu du plateau.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v95 est déjà déposée.
- goliathicus/public/js/board3d.js, modifié.
- goliathicus/public/style3d.css, modifié.
- README.md, modifié.
- Rien à supprimer.

## Quatre-vingt-dix-septième mise à jour, la Pagaille en profondeur

### Ce qui change
La Pagaille Party (les 16 mini-jeux). Zoomalou et Goliathicus ne bougent pas dans cette mise à jour. Il n'y a aucune nouvelle arène, tout est fait sur les jeux qui existent déjà.

Équité et rythme
- Dans les jeux où l'on tombe (Pont de verre, Choc au sommet, Vole la couronne, Couleur cible, Territoires, Sol en miettes, Le Tourniquet), la place de départ de chacun est tirée au hasard à chaque manche. L'ordre de traitement des joueurs l'est aussi, pour que les égalités ne favorisent pas toujours la même personne. Bombe en voiture et Sumo glissant tirent aussi leurs places au hasard.
- Territoires peut de nouveau tomber quand des robots jouent. Avant, il était exclu dès qu'un robot était dans le groupe.
- Sumo glissant. La plateforme est un peu plus grande, elle rétrécit moins vite, et les chocs entre joueurs sont un peu moins violents. Les manches durent un peu plus longtemps, sans arriver à la durée prévue.
- Sol en miettes. Les dalles commencent à craquer un peu plus tard et un peu moins vite.
- Quand on est éliminé dans le Pont de verre ou le Sol en miettes, la caméra suit un joueur encore en jeu au lieu de rester figée. Espace passe au joueur suivant.

Graphismes 3D, tous les jeux en 3D
- Les dalles qui vont tomber se fissurent, rougeoient et s'inclinent. Les dalles de verre se fissurent avant de casser.
- Des décors vivants pour chaque jeu. Torches, volcans et rochers pour les jeux de lave, icebergs et bouées pour les jeux de glace et d'eau, poteaux néon pour les jeux de nuit, piliers et bannières à Territoires.
- Des particules dans l'air. Braises, neige, lucioles, étincelles ou étoiles selon le jeu. L'eau fait des rides et la lave fait des bulles.
- Nouveaux effets. Poussière et débris quand le sol s'effondre, éclats de verre et de glace, météore visible qui tombe du ciel dans Sumo glissant et Choc au sommet.
- Un gros plan avec ralenti des particules sur les chutes et les explosions. Ce n'est pas un vrai ralenti du jeu, c'est un zoom de caméra avec des particules ralenties, et il ne se déclenche pas plus d'une fois toutes les trois secondes.
- Les figurines ont un visage qui bouge. Yeux qui clignent, sourcils, bouche qui change selon l'humeur, content, triste, surpris, en colère ou qui a mal.
- Bombe en voiture. La bombe est plus grosse, avec une mèche qui brûle et rétrécit, une lueur rouge et des étincelles.
- Vole la couronne. La couronne est maintenant une vraie couronne en 3D avec un faisceau de lumière quand elle est libre. Les points du porteur s'affichent au dessus de lui.
- Lasers invisibles. Les lasers révélés ont un halo, un cœur blanc et un émetteur.
- Pont de verre. Le mur laser est fait de cinq faisceaux entre deux poteaux néon.
- Le Tourniquet. Les barres actives brillent, et un halo annonce la deuxième barre avant son départ.
- Territoires. Les cases ont une lueur à la couleur de l'équipe et des éclaboussures de peinture quand on les repeint.

Cinq jeux à plat refaits
- Cagnotte qui grimpe, Chrono aveugle, Le bon compte, Suite logique et Course des cases ont un nouveau dessin. Panneaux arrondis, cartes qui se retournent, pions qui sautent, barres de temps lisses, confettis et sons.
- Course des cases. Le tour se révèle en plusieurs temps. Les cartes se retournent, les joueurs qui visent la même case se percutent, puis les pions avancent case par case, avec un plateau en serpent et des cases spéciales qui ont chacune leur animation. Les règles ne changent pas. Un tour dure environ une seconde de plus qu'avant.
- Suite logique. Le dessin est un peu plus haut pour que les panneaux des joueurs ne soient plus coupés en bas.
- Cagnotte qui grimpe. Le BOUM était posé sur les colonnes des joueurs, il est remonté.

Course des fous
- Quatre nouveaux tronçons, un toboggan qui glisse, des ressorts qui font bondir, un mur avec des trous, et des hélices tournantes.
- Quatre décors tirés au hasard à chaque course, le classique, les nuages, le volcan et les bonbons.
- Nouveaux sols, la glace qui fait glisser et les ressorts. La prédiction du jeu côté joueur les connaît.
- Une arrivée en fête, avec confettis et son.
- Nouveaux sons, ressort, glissade, hourra, pop, caisse, tambour, tada, buzzer, ding et swipe.
- Correction d'un bug en mode démo. La prédiction restait bloquée dans la Course des fous quand on regardait une démo.

### Tests faits
- Simulation avec des robots sur les 16 jeux, à 3 joueurs et à 6 joueurs, 40 parties chacun. Aucune partie bloquée, aucune erreur, toutes les parties se terminent dans la durée maximale du jeu.
- Équité de Bombe en voiture sur 300 parties de robots. À 3 joueurs, 97, 107 et 96 victoires. À 6 joueurs, entre 36 et 57 victoires par place, contre entre 35 et 76 avant la mise à jour. La première place reste un peu en dessous, je n'ai pas cherché plus loin.
- Les 16 jeux lancés dans un navigateur de test (partie de démonstration, plusieurs images prises à des moments différents). Aucune erreur dans la console. J'ai regardé les images des 16 jeux.
- Suite logique. 2800 suites générées, aucune ambiguë, toutes avec un trou lisible. L'ancienne version passait aussi ce contrôle, donc je n'ai pas mesuré de gain là dessus.

### Ce que je n'ai pas pu vérifier
- La fluidité sur ton PC. Mes tests tournent sans carte graphique et les nouveaux effets 3D (particules, lueurs, fissures) ajoutent du travail. Si ça rame, dis le moi, je peux alléger.
- La sensation à la manette ou au clavier, et le pincement sur téléphone.
- Les nouveaux visages sur les huit chapeaux, je les ai vus sur quelques uns seulement.
- Le réglage du gros plan, des fissures et des lueurs, c'est à juger à l'œil sur ton écran.
- Sumo glissant et Bombe en voiture finissent toujours bien avant la durée prévue (environ 25 à 40 secondes en simulation, contre 90 à 100 prévues). C'était déjà le cas avant, je n'ai pas allongé ces deux jeux.

### Libertés prises
- Territoires peut tomber avec des robots, ce que tu n'avais pas demandé explicitement.
- J'ai tiré au hasard les places de départ et l'ordre des joueurs, pour l'équité.
- J'ai réglé Sumo glissant et Sol en miettes, plateforme, vitesse de rétrécissement, chocs et rythme des fissures, à l'œil et par simulation.
- J'ai ajouté la caméra spectateur quand on est éliminé.
- Le décor classique de la Course des fous reste, c'est le quatrième décor possible, tiré au hasard avec les trois nouveaux.
- Deux variables de test (PG_SECT et PG_THEME) permettent de forcer un tronçon ou un décor dans la Course des fous. Elles ne servent à rien en jeu normal.
- La Course des cases dure un peu plus longtemps qu'avant à cause de la révélation en plusieurs temps.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v96 est déjà déposée.
- pagaille/pg-engine.js, modifié.
- pagaille/pg-surv.js, modifié.
- pagaille/games/bridge.js, modifié.
- pagaille/games/bumper.js, modifié.
- pagaille/games/cagnotte.js, modifié.
- pagaille/games/cases.js, modifié.
- pagaille/games/chrono.js, modifié.
- pagaille/games/compte.js, modifié.
- pagaille/games/couronne.js, modifié.
- pagaille/games/lasers.js, modifié.
- pagaille/games/parcours.js, modifié.
- pagaille/games/suite.js, modifié.
- pagaille/games/sumo.js, modifié.
- pagaille/games/switch.js, modifié.
- pagaille/games/territoires.js, modifié.
- pagaille/games/tiles.js, modifié.
- pagaille/games/tnt.js, modifié.
- pagaille/games/tourniquet.js, modifié.
- pagaille/public/game/plat.js, modifié.
- pagaille/public/js/client.js, modifié.
- pagaille/public/js/pred.js, modifié.
- pagaille/public/js/render.js, modifié.
- pagaille/public/js/render3d.js, modifié.
- pagaille/public/js/sound.js, modifié.
- README.md, modifié.
- Rien à supprimer.

## Quatre-vingt-dix-huitième mise à jour, Richissime Destiny, des exceptionnels qui pètent, des élections qui comptent, des choix de vie qui tournent

Cette mise à jour suppose que la v97 est déjà déposée. Elle ne touche que Richissime Destiny.

### Ce qui change
Les situations exceptionnelles
- La start-up rachetée vend maintenant vraiment l'entreprise. Avant, le texte disait « vend son entreprise à un géant » mais l'entreprise restait dans le patrimoine et le prix n'avait aucun rapport avec elle (12 pour cent de la fortune moyenne de la table, plancher 400 000, c'est ce qui t'a donné environ 400 000 pour une entreprise de 10 millions). Le prix est maintenant la valeur de l'entreprise multipliée par 2 à 4,5 (un peu plus si la réputation est haute), avec un plancher d'un million. Si tu n'as qu'une part de start-up dans tes placements, c'est elle qui est vendue. L'entreprise ou la part disparaît du patrimoine et l'argent arrive en liquide.
- Les situations dont le titre promet un gros coup rapportent beaucoup plus. Le gros lot, le trésor retrouvé, le brevet miracle, l'héritage d'un inconnu, le tableau du grenier, le contrat du siècle, la marque de légende, le tube planétaire, le casse de la cellule 12, le parrain des parrains, le hacker du siècle et le casting de la vie passent d'une fraction de la fortune moyenne de la table à une ou plusieurs fois cette fortune, avec un plafond qui suit la richesse de la table.
- Les situations de niveau moyen montent un peu (Cercle de Davos, chasseur de têtes du siècle, conseiller de l'ombre, sponsor providentiel, spectacle à guichets fermés, table étoilée, prix Nobel, découverte du siècle, financement record, idée géniale et quelques autres). Les petites gardent leurs réglages (talent repéré, mécène de l'école, héros du direct, mariage éclair, jumeau retrouvé, sélection nationale, tour du monde, Everest), mais comme tous les gains suivent maintenant aussi la fortune du joueur, elles montent un peu pour un joueur déjà riche.
- Le gisement sous tes pieds multiplie la valeur de la concession par 3,5 à 7 au lieu de 2,5 au plus. Le contrat du siècle fait grimper la valeur de ton entreprise de 60 pour cent au lieu de 25.
- Appelé au gouvernement donne maintenant un vrai poste de ministre, avec le titre affiché et le revenu annuel de la voie politique. Avant, il ne posait qu'un drapeau sans effet visible.
- La référence des montants est la moyenne de la table, mais un joueur déjà très riche voit les gains grandir avec sa propre fortune (30 pour cent de son patrimoine). À l'inverse, un joueur pauvre ne touche jamais plus de douze fois son patrimoine ou un million, même quand un milliardaire fait monter la moyenne de la table.
- Les malheurs ne changent pas.
- Ordres de grandeur mesurés avec un joueur de test, une table à 5 millions et une entreprise de 10 millions. Start-up rachetée 24 millions. Gros lot 18 millions. Héritage 9,6 millions. Brevet miracle 9,3 millions. Trésor 8 millions. Tube planétaire 7,5 millions. Marque de légende 6 millions. Hacker 5,6 millions. Contrat du siècle 4,4 millions. À table de 300 000, le gros lot donne 5 millions. À table de 30 millions, le gros lot donne 92 millions.

Les élections
- Te présenter à une élection nationale ne donnait aucun poste. La gazette disait « élu au niveau national » et il ne se passait rien d'autre. C'était la cause de ce que tu as vu.
- Les élections législatives (le même choix de vie qu'avant, renommé). Il faut avoir au moins 30 ans, 400 000 euros de patrimoine et 90 000 en liquide, la campagne coûte 80 000. La chance va de 10 à 60 pour cent selon la réputation, le charme, l'intelligence, la sociabilité et les mandats déjà tenus. Une victoire fait de toi député(e), avec le titre affiché, le revenu annuel de la voie politique et la ligne « est élu(e) député(e) » dans la gazette. Le choix n'est plus proposé à un député, un ministre ou un président.
- L'élection présidentielle est un nouveau choix de vie. Il est ouvert aux députés et aux ministres, d'au moins 38 ans, avec 300 000 euros en liquide, la campagne coûte 250 000. Chance autour de 12 pour cent pour un député et 22 pour cent pour un ministre avec un bon profil, réduite d'un tiers face à un président sortant. Une victoire te fait président(e) de la République, avec le titre, le revenu et les décisions de président dans le menu Monde (plan de relance, impôt exceptionnel, grâce). Il n'y a qu'un président à la fois, le sortant perd la fonction et son journal l'annonce. Une défaite donne la ligne « échoue au second tour » dans la gazette.
- L'étape « Briguer la présidence de la République » de la voie politique remplace elle aussi le président sortant, et la gazette dit maintenant « président(e) de la République ».
- L'élection locale donne le poste de maire, avec le titre, le revenu et la ligne « est élu(e) maire de » suivie de la ville. Elle n'est plus proposée à qui est déjà maire ou plus. Un candidat solide n'est plus sûr de gagner (environ 70 pour cent), un candidat faible a une petite chance.
- La saga de la mairie donnait un métier de maire que les voies de vie pouvaient refuser en silence. Si le métier est refusé, le poste est maintenant donné par le titre et le revenu de la voie politique.

Les choix de vie
- 31 nouveaux choix, ouverts à tout le monde quel que soit le don de naissance (nouveau fichier lib/choices/60_forme_et_equilibre.js). Pour la forme, course à pied, salle de sport, coach, natation, marche, randonnée, équipe amateur, dojo, escalade, tennis, vélo, danse, pilates, rééducation. Pour la santé et le moral, alimentation, sommeil, méditation, semaine sans écran, psychologue, thalasso, club de marche pour seniors. Pour la vie de tous les jours, cours de cuisine, club de lecture, théâtre amateur, photo, atelier de poterie, soirée jeux, grand tri de la maison, bricolage, fête des voisins, week-end au vert.
- Quand la forme (moins de 38), la santé (moins de 55) ou le moral (moins de 40) sont bas, une proposition qui aide à les remonter est presque toujours dans la liste, entre 50 et 92 pour cent des années selon la gravité, que le joueur ait fait du sport ou non. Les choix de rééducation et de psychologue apparaissent surtout quand la santé ou le moral sont vraiment bas.
- Le don de naissance oriente moins. Son poids est réduit de 40 pour cent, les goûts personnels tirés au hasard sont moins extrêmes, et il y a au plus deux propositions par année qui collent au don (hors passion).
- La passion du moment est proposée moins souvent (au plus 60 pour cent des années au lieu de 95) et ce n'est plus toujours le même projet.
- Les choix qui reviennent d'une année sur l'autre s'usent plus vite.
- Les occasions de casino sont moins fréquentes, et presque jamais deux années de suite.

Les gazettes et les effets
- Un audit automatique a cherché dans tous les choix de vie et toutes les scènes les textes qui annoncent un résultat (élu, vend son entreprise, condamné, licencié, promu, divorce, mariage, libéré, héritage) sans l'effet correspondant. Les cas réels trouvés sont ceux corrigés ci-dessus (élection nationale, élection locale, saga de la mairie, Appelé au gouvernement). Les autres résultats de l'audit étaient des faux positifs que j'ai relus à la main.

### Mesuré
- Les 74 situations exceptionnelles exécutées une à une sur un joueur de test à plusieurs niveaux de richesse de la table. Aucune erreur sauf quand une condition manquait au joueur de test (parrain sans organisation, gisement sans concession, divorce sans conjoint, casse à plusieurs sans complice), ce qui est normal.
- Dans 24 parties complètes de robots au réglage de fréquence le plus haut, 180 situations jouées, dont 14 gains au dessus de 5 millions, 24 entre 1 et 5 millions, 49 en dessous d'un million et 53 pertes. Les gains vont de quelques dizaines de milliers à 30 millions selon la richesse de la table, qui monte parfois à plusieurs dizaines de millions en fin de partie.
- Les 1 082 issues de tous les choix de vie appliquées une à une à des joueurs de test, aucune erreur.
- Simulations complètes de robots, 8 parties au rythme annuel et 6 au rythme de cinq ans, relancées après les dernières modifications, aucune erreur.
- Les élections jouées 3 000 fois dans le moteur réel, avec l'historique d'expérience remis à zéro à chaque essai. Législatives 56 pour cent de victoire pour un profil solide, présidentielle 12 pour cent pour un député et 22 pour cent pour un ministre, 14 pour cent contre un sortant, locale 71 pour cent. Sur 4 000 essais face à un sortant, chaque fois que le challenger gagne (563 fois), le sortant perd bien la fonction, il n'y a jamais deux présidents.
- Tirage des choix de vie sur 8 parties de six joueurs avec des dons différents (athlète, génie, baron, étoile, oreille, mains), environ 2 000 années d'adultes. Le choix le plus proposé, « Écrire un livre », passe de 324 à 161 apparitions. 74 pour cent des adultes à la forme basse reçoivent une proposition pour la remonter, y compris ceux qui n'ont pas le don d'athlète. Les propositions qui collent au don valent de 0,03 à 0,63 par année selon le don. 30 des 31 nouveaux choix sont apparus.
- Le site démarre avec Richissime.

### Non vérifié
- Je n'ai pas joué une partie à la main. Les élections, la revente de start-up et les nouveaux choix ont été testés par le moteur et par des joueurs de test, pas dans l'interface.
- Le texte exact affiché pour les nouveaux choix et les deux lignes de gazette n'a pas été vu à l'écran.
- Les chiffres des élections varient d'un test à l'autre de quelques points, car chaque test tire une nouvelle partie.
- Les montants des situations exceptionnelles sont réglés d'après des parties de robots. Les vraies parties de ta table peuvent être plus riches ou plus pauvres. Si un montant te paraît encore trop petit ou trop grand pour son titre, dis moi lequel.
- Le choix « Consulter un psychologue » n'est jamais apparu dans mes simulations, parce que le moral des robots descend rarement assez bas. Il existe et passe l'essai d'exécution, mais je ne l'ai pas vu proposé.
- Je n'ai pas mesuré la fréquence du casino avant ma modification, je ne peux donc pas donner l'écart. Après, elle est d'environ une année sur cinq dans mes simulations, avec des joueurs qui ont tous les dons, y compris les plus joueurs.
- La chance de victoire d'un candidat solide à l'élection locale reste proche de 70 pour cent. À toi de dire si c'est trop.
- Les situations exceptionnelles entre joueurs, les malheurs et les suites n'ont pas été retouchés. Leurs montants n'ont pas été relus avec la même grille.

### Libertés prises
- J'ai fait dépendre le gain des exceptionnels de la fortune du joueur autant que de la table, ce que tu n'avais pas demandé en ces termes. C'est la seule façon d'avoir un gain cohérent avec une entreprise de 10 millions dans une table qui en pèse trois.
- J'ai ajouté l'élection présidentielle comme choix de vie à part, et j'ai gardé les législatives sous l'ancien identifiant.
- J'ai fait de l'élection locale une vraie élection de maire, avec un risque de perdre pour tous.
- Appelé au gouvernement donne un poste de ministre, ce qui n'était pas dit dans ta remarque mais découle de la même incohérence.
- J'ai ajouté 31 choix de vie plutôt que seulement quelques uns, pour que la rotation se voie vraiment.
- J'ai ajouté la clé d'effet « run » (une fonction exécutée à la fin du choix) dans lib/fx.js, utilisée seulement par les élections et la saga de la mairie.
- Le dossier richissime passe à 96 fichiers sur 100.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v97 est déjà déposée.
- Nouveau fichier, richissime/lib/choices/60_forme_et_equilibre.js.
- Fichiers modifiés, README.md, richissime/lib/cerveau.js, richissime/lib/fx.js, richissime/lib/life.js, richissime/lib/parcours.js, richissime/lib/exceptionnels_liste.js, richissime/lib/exceptionnels_ref.js, richissime/lib/choices/index.js, richissime/lib/choices/20_lunaire_senior_richesse.js, richissime/lib/choices/40_options_professionnelles.js, richissime/lib/content/50_amour_sante_monde_sagas.js.
- Rien à supprimer.

## Quatre-vingt-dix-neuvième mise à jour, Richissime Destiny, un bilan de fin d'année en ticket de caisse, des mandats qui durent, des carrières exceptionnelles qui ont leur propre vie

Cette mise à jour suppose que la v97 est déjà déposée. Les fichiers de la v98 sont dans le ZIP de la v99, il suffit donc de déposer la v99. Elle ne touche que Richissime Destiny.

### Ce qui change
Le bilan de fin d'année
- Un grand chiffre en haut, le gain ou la perte de l'année (+x ou moins x), puis un ticket de caisse dessous. Chaque ligne a son nom précis. Si tu gagnes sur ta crypto et perds sur ton club, tu vois deux lignes, une par placement, pas un total de placements. Le ticket est rangé en cinq blocs, Revenus, Placements et biens, Décisions et événements, Dépenses de vie, Autres mouvements.
- Sous le ticket, le détail est rangé par cause, ton choix de vie, ton métier, tes relations, les autres joueurs, le monde, les situations exceptionnelles. Chaque décision a sa fiche, avec ce que tu as choisi, le texte du résultat et les puces d'effet (salaire, réseau, compétence, réputation, argent). Une demande d'augmentation acceptée montre donc la phrase, le salaire en plus et les jauges qui bougent, au même endroit.
- Ce qui se joue entre joueurs (duels, enchères, procès, scènes collectives, échanges) a ses propres lignes sur le ticket. Avant, ces mouvements tombaient dans « Autres mouvements ». Les parts de sociétés, les ventes et les achats faits en cours d'année, les coûts des choix de vie et chaque grande étape du bilan ont aussi leur ligne.
- Dans une partie de robots sans ces lignes, le reste inexpliqué atteignait 19 pour cent du total des variations. Après, il est de 0,2 à 0,8 pour cent dans mes deux dernières mesures.

Les mandats et la politique
- Le maire puis le député peuvent maintenant être proposés à n'importe quel joueur, en activité secondaire. Ministre et président deviennent l'activité principale, avec le revenu de la voie politique.
- Un mandat a une durée. Maire six ans, député cinq ans, ministre deux à cinq ans, président cinq ans. À la fin, soit le mandat s'achève, soit tu es battu(e) dans les urnes, soit tu es renvoyé(e) pour un ministre. Le texte dit laquelle des trois.
- Un choix de réélection est proposé. Il y a une cote de popularité qui monte et qui baisse selon tes actes, un héritage, une odeur de scandale, un rapport aux médias, des affaires et des procès. Il n'y a qu'un président à la fois, le précédent devient « Ancien président de la République ».
- 43 choix de politique (nouveau fichier lib/choices/70_pouvoir_et_politique.js). Pour le président, de vraies réformes (retraites, hôpital, école, climat, fiscalité, travail, sécurité, traité européen, grand chantier), la dissolution, la cohabitation, le référendum, le sommet international, le remaniement, le discours à la nation, la moralisation de la vie publique. Et la voie sombre, détournement de fonds, marché truqué, népotisme, caisse noire, mainmise sur les médias, écoutes, révision de la constitution, grâce à un ami. Quand une affaire éclate, quatre réponses (étouffer, assumer, contre-attaquer, démissionner). Pour les ministres six actions, pour les élus huit.
- Les choix sombres laissent une trace qui grandit si tu recommences et qui s'efface de 18 pour cent par an sinon. Le risque de chute dépend de la trace, de l'intelligence et du réseau. La chute a son texte et son effet.

Les carrières exceptionnelles
- Environ 80 choix de vie à eux (nouveau fichier lib/choices/71_carrieres_exception.js). Acteur (casting, film d'auteur, blockbuster, festival, théâtre, produire, publicité, soirée). Musique (album, tournée, featuring, label, plagiat, festival, excès). Sport en commun (préparation, blessure et retour, sponsor, équipe nationale, polémique, dopage, match arrangé, reconversion), puis par discipline (foot, tennis, F1, boxe, cyclisme, olympiques, rugby, golf). Streamers (marathon, sponsor, collaboration, caritatif, achat d'abonnés, clash). Les sommets (armée, finance, médias, tech, fédération, espace, science, couronne, culte), trois à quatre actions chacun, dont des actions illégales.
- Les choix illégaux (dopage, scandale de star, délit d'initié, fausses informations, données vendues, corruption, match truqué, armement illégal, données truquées, scandale royal, fraude de culte) laissent la même sorte de trace que la politique, avec une chute possible dans les années qui suivent.
- Ces choix apparaissent seulement pour les gens qui sont dans la bonne carrière.

Les âges et les réactions
- 65 nouveaux choix de vie (nouveau fichier lib/choices/72_ages_et_reactions.js). Une partie par tranche d'âge (ado, jeunesse, adulte, milieu de vie, senior, retraite) pour que les âges ne se ressemblent pas. Une partie qui réagit à ce qui vient d'arriver, un licenciement, une rupture, un deuil, une ruine, une naissance, une promotion, une maladie, un gros gain, un scandale, une sortie de prison.
- Le moteur garde la trace des événements récents. Une place est réservée pour une réaction dans les deux années qui suivent (78 pour cent pour la première, 30 pour cent pour une deuxième).

Les jauges de carrière
- Compétence, réseau et réputation pèsent plus. Les gains sont multipliés par 1,35 et les pertes par 1,6, donc elles montent plus vite et retombent plus vite quand tes actions ne marchent pas. La chance de promotion monte jusqu'à 34 pour cent (20 avant) et dépend de ces trois jauges.
- Les actions de métier qui réussissent donnent plus de compétence, de réseau et de réputation.

Les malheurs
- Un malheur qui coûte un montant fixe grandit avec ta fortune, au lieu de rester ridicule pour un riche. Une perte de 2 000 devient 3 800 à 100 000 de patrimoine, 19 040 à un million, 95 410 à dix millions et 120 000 à cent millions. Le plafond est le montant de départ ou 12 pour cent du patrimoine, le plus grand des deux. Les scènes de casino, de jeu et de pari ne sont pas touchées.
- La chance de réussir une occasion (start-up rachetée, contrat du siècle, société sauvée) dépend de la valeur de ton entreprise et de ton réseau.

Les relations et les robots
- Audit des choix de relations. Quatre défauts réels corrigés, dont « Faire tes valises » qui annonçait un départ sans retirer le conjoint, « Mener ta propre enquête » qui annonçait une rupture sans l'effet, un choix de copains dont l'effet de relation ne correspondait pas au texte, et un effet d'animal sans raison dans la saga de la licorne.
- Audit des robots. Les effets « run » (mandats, affaires) et « pro » (jauges de carrière) sont maintenant notés par le cerveau des robots selon leur personnalité. Un requin, un parrain ou un flambeur préfère les actions sombres (détournement, marché truqué, délit d'initié, dopage). Un sage, une loyale, un rêveur ou un comptable les note négatives et préfère l'hôpital, la moralisation ou la publication scientifique.

### Mesuré
- Choix de politique, 43 choix et 99 issues exécutés un à un, aucune erreur. Prise de poste, fin de poste, un seul président à la fois, président qui devient ancien président, défaite contre fin de mandat, tout se comporte comme prévu. Procès sur 200 essais à trace 6 et niveau 3, 119 condamnations.
- Choix d'étoiles et de sommets, 80 choix et 220 issues, aucune erreur. Les 11 chutes ont un texte. Avec une trace de 3, une chute arrive dans les six ans dans 19 à 27 cas sur 30.
- Choix d'âge et de réaction, 65 choix et 154 issues, aucune erreur. Dans 6 parties simulées, 17 réactions différentes ont été choisies.
- Les 1 533 issues de tous les choix de vie appliquées une à une à des joueurs de test, aucune erreur.
- Simulations de robots. 3 séries de 2 parties à 4 joueurs jusqu'à 75 ans, aucune erreur, 22 mandats de maire, 17 de député, 8 de ministre et 4 de président au total. La dernière série, 9 mandats de maire et 4 de député.
- Simulations complètes après toutes les modifications, 8 parties au rythme annuel, 8 réussies, 0 échec, âge moyen de fin 85, et 6 parties au rythme de cinq ans, 6 réussies, 0 échec, âge moyen de fin 81.
- Le bilan a été affiché dans un vrai navigateur (Chrome sans écran) sur un état de partie simulé, version ordinateur, avec le ticket, les sections par cause et les fiches de décision.
- Contrôle automatique des deux-points sur tous les textes du jeu, aucun.
- Nombre de fichiers du dossier richissime après dépôt, 100 sur 100.

### Non vérifié
- Je n'ai pas joué une partie à la main. Rien n'a été testé par le vrai site avec de vrais joueurs sur le réseau.
- La version téléphone du bilan a été photographiée mais je ne l'ai pas regardée.
- Le président reste rare chez les robots (4 en trois séries) et je n'ai jamais vu de cohabitation dans mes simulations, alors que le choix existe et passe l'essai d'exécution.
- Le choix des nouvelles actions par les robots n'est mesuré que sur quelques parties.
- Le reste inexpliqué du bilan n'est pas à zéro. Il est de 0,2 à 0,8 pour cent dans mes deux dernières mesures, mais une partie plus riche peut en avoir plus. Il apparaît alors sur la ligne « Autres mouvements de l'année ».
- L'augmentation des malheurs ne touche que les scènes dont l'effet est un montant fixe négatif. Les coûts des choix de vie et des occasions ne sont pas augmentés.
- Il n'y a pas de scène de suite programmée pour les choix sombres. La conséquence passe par la trace et la chute annuelle, pas par une scène écrite.
- Les montants des gains politiques et des carrières exceptionnelles ont été réglés sur des robots, pas sur une vraie table.

### Libertés prises
- J'ai ajouté une propriété « hint » aux choix de politique et de carrière pour que les robots les jugent. Elle ne change rien pour un joueur humain.
- J'ai fusionné deux fichiers pour tenir les 100 fichiers. tracks_voies.js est maintenant dans tracks_exceptionnelles.js (à supprimer sur GitHub), et les voies sombres sont dans pouvoir.js.
- J'ai créé de nouveaux groupes de choix (ado, jeunesse, rebond) pour la rotation par âge.
- J'ai ajouté une propriété « react » aux choix de vie pour qu'ils sachent à quel événement ils répondent.
- J'ai réglé les jauges de carrière avec les multiplicateurs 1,35 et 1,6 et le plafond de promotion de 34 pour cent. Ce sont mes chiffres, à toi de dire s'ils sont trop forts.
- J'ai plafonné les malheurs augmentés à 12 pour cent du patrimoine.
- J'ai ajouté des voies sombres que tu n'avais pas citées (match truqué, armement illégal, données truquées, scandale royal, fraude de culte).
- J'ai rangé les mouvements d'argent sans ligne dans des lignes de section nommées (par exemple « Justice et affaires », « Situations exceptionnelles de l'année »), pour que le ticket ne soit jamais un trou.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v97 est déjà déposée. Les fichiers de la v98 sont dans ce ZIP, déposer seulement la v99.
- Nouveaux fichiers, richissime/lib/recu.js, richissime/lib/pouvoir.js, richissime/lib/choices/60_forme_et_equilibre.js (venu de la v98), richissime/lib/choices/70_pouvoir_et_politique.js, richissime/lib/choices/71_carrieres_exception.js, richissime/lib/choices/72_ages_et_reactions.js.
- Fichiers modifiés, tous les autres fichiers du ZIP, en les glissant au même endroit que dans le dépôt.
- À SUPPRIMER sur GitHub, richissime/lib/tracks_voies.js. Il est déjà fusionné dans tracks_exceptionnelles.js. Si tu le gardes, rien ne casse, mais le dossier passe à 101 fichiers.

## Centième mise à jour, Richissime Destiny, douze fichiers de moins pour retrouver de la place

Cette mise à jour suppose que la v99 est déjà déposée. Elle ne touche que Richissime Destiny. Elle ne change rien au jeu, elle regroupe des petits fichiers pour que le dossier repasse de 100 à 88 fichiers sur 100.

### Ce qui change
- Aucune règle, aucun texte, aucun écran ne change. Les fichiers listés plus bas ont été collés dans un fichier voisin, un à la suite de l'autre, dans le même ordre de chargement qu'avant.
- Scènes, dossier lib/content. Les proches (82) et les plans d'investissement (84) sont dans 80_echos.js. Les variantes d'événements (70) sont dans 60_carrieres_exceptionnelles.js. La liste du fichier index.js est mise à jour.
- Actions entre joueurs, dossier lib/social_actions. Mises et défis (40) est dans 30_vendetta_couple_prison.js, et son index.js ne le charge plus.
- Scènes collectives, dossier lib/group_events. Affaires et épreuves (10) et destins et vie sociale (20) sont dans index.js.
- Métiers, dossier lib. tracks_extra.js et tracks_more.js sont dans tracks_exceptionnelles.js, avec le même ordre de priorité qu'avant, et rules.js ne charge plus qu'un seul fichier.
- Choix de vie, dossier lib/choices. Forme et équilibre (60) est dans 50_variantes_et_projets.js, et son index.js ne le charge plus.
- Écran du navigateur, dossier public/js. charts.js est dans util.js, review.js dans lobby.js, live.js dans mini.js. Les trois lignes script correspondantes sont retirées de index.html, l'ordre d'exécution est le même qu'avant.

### Mesuré
- Un inventaire du contenu chargé a été pris avant et après les regroupements. Il est identique, 1 002 scènes, 189 flashs, 725 choix de vie, 134 actions entre joueurs, 152 scènes collectives, 165 métiers et 679 échelons de métier, avec les mêmes listes d'identifiants.
- Tous les fichiers passent le contrôle de syntaxe, et le contrôle des deux-points ne trouve rien.
- Le serveur démarre et la vraie page se charge dans Chrome sans aucune erreur. Les fonctions qui viennent des trois scripts regroupés (courbe de fortune, écran de fin de vie, parties à deux, enchères en direct) existent bien dans la page.
- Une partie solo lancée dans le vrai navigateur, par le vrai site. Elle passe de 8 à 9 ans, le bilan de fin d'année s'affiche avec le ticket de caisse, la fiche de décision et les puces, sans aucune erreur dans la console.
- Simulations complètes de robots, 8 parties au rythme annuel (8 réussies, 0 échec, âge moyen de fin 85) et 6 au rythme de cinq ans (6 réussies, 0 échec, 87). Les 1 533 issues de tous les choix de vie, aucune erreur. Une série de robots de politique et de carrières exceptionnelles, aucune erreur.
- Nombre de fichiers du dossier richissime, 88 sur 100.

### Non vérifié
- Je n'ai joué qu'une année dans le vrai navigateur. Les écrans de parties à deux, d'enchères en direct, de procès et de fin de vie (la notation) n'ont pas été affichés dans le navigateur. Ils sont dans des fichiers regroupés, leurs fonctions existent, mais je ne les ai pas vues à l'écran.
- Le navigateur garde parfois d'anciens fichiers en mémoire. Si un écran ne s'affiche pas juste après le dépôt, rechargement forcé de la page (Ctrl et F5 sur ordinateur).
- Je n'ai pas testé le site sur téléphone.

### Libertés prises
- Je n'ai pas touché au code des fichiers regroupés, seulement ajouté des accolades autour de chacun pour que leurs variables ne se mélangent pas, comme dans les regroupements précédents. J'ai retiré les lignes d'export de fin de fichier qui ne servaient à personne (scènes de variantes et d'échos).
- Des noms de fichiers ne disent plus tout leur contenu (par exemple 80_echos.js contient aussi les proches et les plans, tracks_exceptionnelles.js contient tous les métiers). J'ai mis une phrase d'explication en tête de chaque fichier regroupé.
- J'ai choisi de regrouper ces fichiers parce qu'ils étaient petits, voisins et sans export utile. Si tu préfères d'autres regroupements, dis le moi avant le prochain ajout.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v99 est déjà déposée.
- Fichiers à déposer, README.md, richissime/lib/rules.js, richissime/lib/tracks_exceptionnelles.js, richissime/lib/content/index.js, richissime/lib/content/60_carrieres_exceptionnelles.js, richissime/lib/content/80_echos.js, richissime/lib/social_actions/index.js, richissime/lib/social_actions/30_vendetta_couple_prison.js, richissime/lib/group_events/index.js, richissime/lib/choices/index.js, richissime/lib/choices/50_variantes_et_projets.js, richissime/public/index.html, richissime/public/js/util.js, richissime/public/js/lobby.js, richissime/public/js/mini.js. Aucun fichier nouveau.
- À SUPPRIMER sur GitHub, 12 fichiers. richissime/lib/content/70_variantes_evenements.js, richissime/lib/content/82_proches.js, richissime/lib/content/84_plans.js, richissime/lib/social_actions/40_mises_et_defis.js, richissime/lib/group_events/10_affaires_epreuves.js, richissime/lib/group_events/20_destins_vie_sociale.js, richissime/lib/tracks_extra.js, richissime/lib/tracks_more.js, richissime/lib/choices/60_forme_et_equilibre.js, richissime/public/js/charts.js, richissime/public/js/review.js, richissime/public/js/live.js.
- Dépose d'abord les fichiers du ZIP, supprime ensuite les 12 fichiers. Si tu supprimes avant de déposer, le site casse le temps que Render redéploie.
- Les scènes, choix et actions sont chargés par une liste, donc un ancien fichier oublié dans le dépôt ne casse rien, mais il compte dans les 100 fichiers. Pour les trois scripts de public/js et pour tracks_extra et tracks_more, un fichier oublié est simplement ignoré.

## Cent unième mise à jour, Richissime Destiny, un audit chiffré des relations et des robots, et huit défauts corrigés

Cette mise à jour suppose que la v100 est déjà déposée. Elle ne touche que Richissime Destiny, et elle n'ajoute aucun fichier.

### Ce qui a été audité
- Un contrôle automatique des relations et de l'état des joueurs, année par année, sur 40 parties de robots complètes (160 vies). Il vérifie par exemple que la personne aimée est vivante, que le conjoint existe, que l'écart d'âge est crédible, que les jauges restent entre 0 et 100, que personne n'est en prison avec un métier, que l'argent est un vrai nombre.
- Une mesure du comportement de chaque personnalité de robot sur 60 parties (240 vies). Elle compare ce que le robot fait vraiment à ce que sa personnalité promet, fréquence des actions envers les autres joueurs, part d'actions hostiles, taux d'accord aux propositions, années de prison et de dette.

### Ce qui change (défauts réels trouvés et corrigés)
- Honnêteté. Deux effets du fichier proche.js écrivaient l'honnêteté dans les jauges au lieu des traits. Résultat, une jauge « honnête » qui valait NaN apparaissait pour les joueurs concernés. 560 relevés dans l'audit.
- La personne aimée qui meurt. Seul le conjoint marié mettait fin au couple. Un partenaire non marié qui mourait de vieillesse restait « en couple » pour toujours (18 relevés). Le moteur met maintenant fin au couple, quelle que soit la façon dont la personne aimée disparaît.
- Les deuils. Le moteur programmait une scène « deuil_proche » à la mort d'une mère, d'un père, d'un grand parent ou du conjoint, mais cette scène n'existait pas. Le décès ne donnait donc aucune scène, aucun choix. La scène existe maintenant, avec trois façons de vivre la cérémonie. Dans 6 parties de test, 48 scènes jouées pour 60 proches morts.
- Les amoureux créés à la volée. Quand une scène demandait un conjoint que le joueur n'avait pas, il était créé avec un âge tiré entre 18 et 60 ans, même pour un joueur de 82 ans (écart de 57 ans). L'âge est maintenant celui du joueur, à six ans près.
- Un ministre ou un président pouvait prendre sa retraite en plein mandat par les scènes de départ à la retraite, ou être licencié, et se retrouvait sans métier (155 relevés). Ces trois scènes lui sont fermées, et un licenciement ne retire plus son poste.
- À la fin d'un mandat de ministre ou de président, à 62 ans ou plus, la retraite s'ouvre avec la pension du dernier poste, au lieu de laisser un chômeur de 70 ans.
- Un élu condamné qui part en prison perd son mandat. Un ministre pouvait rester ministre en prison (6 relevés).
- Un compte vidé par une situation exceptionnelle pouvait rester négatif sans dette (jusqu'à moins 193 000). Ce qui manque devient une dette.
- Les animaux morts de vieillesse n'avaient pas d'âge de décès.

### Mesuré
- Après les corrections, 12 parties d'audit sans aucun des défauts ci-dessus. Une série de 24 parties lancée juste avant le dernier correctif montrait encore 10 cas de président sans métier, que le dernier correctif traite. Il reste seulement des enfants prodiges du tennis qui ont un métier à 14 ou 15 ans, ce que la définition du métier de tennis permet (âge minimum de 14 ans).
- Comportement des personnalités, 60 parties. La fréquence des actions envers les autres joueurs suit la personnalité. Vengeur 61 pour cent des années, bagarreur 54, requin 45, séducteur 41, chaos 39, loyal 39, comptable 26, sage 28, rêveur 28. La part d'actions hostiles suit aussi, vengeur 34 pour cent, bagarreur 23, chaos 13, parrain 12, sage 2, rêveur 2, loyal 3. Les robots qui doivent dire oui acceptent plus souvent, loyal 80 pour cent, séducteur 76, rêveur 75, contre parrain 60 et vengeur 62. La prison suit les personnalités louches, parrain 6 pour cent des années, flambeur 4, opportuniste 3, comptable, loyal, rêveur et sage 0.
- Les groupes de choix préférés se voient aussi. Le flambeur joue au casino, le séducteur choisit l'amour, le rêveur le lunaire, le sage la culture.
- Simulations complètes, 8 parties au rythme annuel et 6 au rythme de cinq ans, aucun échec. Les 1 533 issues de choix de vie, aucune erreur. Simulations de politique, aucune erreur. Le reste inexpliqué du bilan est de 0,1 pour cent du total dans la dernière mesure. Contrôle des deux-points, aucun.

### Non vérifié
- Les années de dette sont plus fréquentes chez le sage (6 pour cent des années) et le comptable (5) que chez le flambeur (4) et le rêveur (1). Je n'ai pas trouvé si ce sont des emprunts immobiliers normaux ou un défaut, je n'y ai pas touché.
- Le couple dont l'amoureux est encore dans la liste des proches mais plus dans le couple est apparu 2 fois sur 40 parties. Le moteur le répare à l'année suivante, je n'ai pas trouvé la cause exacte.
- L'audit regarde des chiffres, pas des textes. Un texte qui sonne faux dans une scène précise ne serait pas vu.
- La cohabitation n'est jamais apparue dans mes simulations.
- Les tailles d'échantillon par personnalité sont de 10 à 29 robots, les pourcentages bougent de quelques points d'un lancement à l'autre.
- Rien n'a été joué à la main dans l'interface pour cette mise à jour.

### Libertés prises
- J'ai créé la scène de deuil moi même, ce que tu n'avais pas demandé en ces termes, parce que le moteur la réclamait déjà. Elle n'a aucun effet d'argent.
- Un ministre ou un président licencié par un autre effet retrouve son poste automatiquement, au lieu de perdre son mandat.
- J'ai fermé les scènes de retraite aux ministres et présidents en poste. Un président de 70 ans ne part donc plus à la retraite en plein mandat.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v100 est déjà déposée.
- Fichiers modifiés, README.md, richissime/lib/core.js, richissime/lib/engine.js, richissime/lib/pouvoir.js, richissime/lib/proche.js, richissime/lib/content/10_vie_et_chocs.js, richissime/lib/content/30_adulte_senior_metiers.js, richissime/lib/content/40_crime_justice_casino.js.
- Aucun fichier nouveau, rien à supprimer. Le dossier richissime reste à 88 fichiers sur 100.

## Cent deuxième mise à jour, Richissime Destiny, des choix de vie propres à chacun des 165 métiers, et des enchères d'héritage revues

### Ce qui change
- Chacun des 165 métiers a maintenant ses propres choix de vie, écrits pour lui. Il y en a 1 626 au total, soit 8 à 11 par métier, 9,9 en moyenne. Un fromager affine des meules, une apicultrice affronte le varroa, un agent de sécurité surprend un intrus, un cascadeur traverse un mur de feu.
- Je n'ai pas écrit 80 choix par métier comme le président en a 43 de politique. Ça aurait fait environ 13 200 textes, et je préfère te dire franchement que ce lot en contient 1 626. Le reste peut venir par lots suivants.
- Chaque métier suit le même plan. Un geste du quotidien, un coup d'éclat risqué à trois issues, une rencontre, un dilemme moral qui laisse une trace, un coup d'argent, une crise ou un accident, une promotion ou un tournant, un moment de gloire, et une ou deux suites qui n'apparaissent que si un choix précédent du même métier a laissé sa trace.
- Les suites utilisent des drapeaux qui durent de 4 à 10 ans. Exemple, le libraire qui a défendu un roman peut voir ce roman gagner un prix, mais seulement si le choix de conseil a été fait avant.
- Les nouveaux choix s'ajoutent aux anciens choix génériques de métier, qui restent tous en place. Ils entrent dans le même tirage, avec le même bonus de 1,5 que les choix de la famille du métier.
- Les 165 métiers sont rangés dans cinq nouveaux fichiers, scène (32 métiers), sport (18), bureau (47), terrain (59) et ombre avec indépendant (9).
- Le métier de politique n'a que 8 choix et pas de promotion, parce que les mandats de maire, député, ministre et président passent déjà par leurs propres règles.
- Enchère de l'héritage d'un joueur mort. La part mise en vente est tirée au hasard entre 1 et 99 pour cent de sa fortune finale, au lieu de 25 pour cent fixes. La description du lot donne la fortune finale et la part en euros, par exemple fortune finale de 4 000 000 €, lot de 37 %, soit 1 480 000 €.
- Comme la fortune et la part sont affichées, la valeur du lot est connue de tous. Pour ces lots, la fourchette d'estimation est remplacée par la mention valeur connue et le montant exact. Les autres enchères gardent leur fourchette.
- Les trois boutons de surenchère passent à plus 10, plus 25 et plus 40 pour cent. Ils étaient à 5, 10 et 25. Ça vaut pour toutes les enchères.
- Les robots surenchérissent parfois plus fort que d'habitude. En général ils montent de 4 à 15 pour cent à chaque mise. De temps en temps, ils montent de 18 à 40 pour cent d'un coup, toujours dans leur plafond. Rien n'est écrit ni signalé à l'écran, les ventes vont juste un peu plus vite et rapportent un peu plus. La chance dépend de la personnalité et du courage, de l'ambition et de la prudence du robot. Électron libre, flambeur, requin, parrain et bagarreur le font le plus, comptable et sage presque jamais.

- Forage sur les mines et autres concessions. Si ton argent disponible couvre le coût de la campagne (25 pour cent de la valeur), elle est maintenant payée directement dessus, sans créer aucune dette. Si tu n'as pas assez de liquide, le forage à crédit existe toujours, comme avant. 30 pour cent du coût sont payés tout de suite, le reste est emprunté, et il faut avoir au moins cet apport. Le texte du bouton, la fenêtre de confirmation et le message de fin d'année disent si la campagne a été payée comptant ou à crédit.
- Bouton rembourser des dettes. Le champ du montant affichait déjà une valeur par défaut (le plus petit entre ton argent disponible et ta dette), mais le bouton lisait le champ comme vide tant qu'on n'y avait pas touché, donc il envoyait un remboursement de zéro. C'est pour ça qu'il fallait bouger un peu le curseur. Le bouton envoie maintenant le montant affiché, même sans toucher au champ. Le serveur n'a pas changé.

### Mesuré
- Les 6 310 issues de tous les choix de vie, anciens et nouveaux, s'appliquent sans aucune erreur.
- Contrôle automatique des 1 626 choix, 0 problème. Aucun niveau hors de la carrière du métier, aucun identifiant en double, aucune suite qui demande un drapeau que personne ne pose, les 165 métiers sont couverts.
- Contrôle des deux-points dans les textes du jeu, aucun.
- Simulations de vies complètes, 8 parties au rythme annuel et 6 au rythme de cinq ans, aucun échec.
- Audit de 12 parties, un seul défaut relevé, un ministre ou président sans métier (2 relevés), qui existait déjà avant ce lot. Un premier audit, lancé avant la correction décrite plus bas, montrait ce défaut en plus d'un métier avant 16 ans, les deux déjà présents avant ce lot. Aucun défaut nouveau.
- Fréquence réelle, 12 parties de 4 robots, soit 48 vies. Une vie compte en moyenne 13,8 choix propres à son métier (médiane 15, maximum 33), avec 8 choix différents au milieu de la série. Ils font 29,2 pour cent des choix de métier. 57 métiers différents sont apparus dans ces 48 vies. Au moins une vie n'en a vu aucun, je n'ai pas cherché pourquoi.
- Le serveur démarre et répond 200 sur l'accueil et sur Richissime. La page se charge dans un vrai Chrome sans aucune erreur ni fichier manquant.
- Le dossier richissime passe de 88 à 93 fichiers sur 100.
- Héritages aux enchères, 510 héritages simulés. La part tirée va de 1 à 99 pour cent, médiane 51, moyenne 52,3, répartie à peu près à égalité par tranche de 20 points (72, 107, 137, 97 et 97). 90 morts n'ont donné aucun lot parce que la fortune est trop petite pour atteindre 50 000 € de part, comme avant.
- Hausses plus fortes des robots, 800 héritages simulés avec et sans cette règle, sur les mêmes situations. Avec la règle, une vente compte 7,3 mises en moyenne contre 8,6 sans elle, donc elle va environ 15 pour cent plus vite. Le prix payé monte de 94,0 à 96,6 pour cent de la vraie valeur du lot. 10,5 pour cent des hausses font 18 pour cent ou plus. L'électron libre le fait 21 pour cent du temps, le comptable 4 et le sage 2. Aucune erreur, et le prix payé est toujours celui de la dernière mise.
- Six parties complètes de 4 robots, 15 héritages mis aux enchères avec le nouveau texte. Les simulations de vies complètes, 8 au rythme annuel et 6 au rythme de cinq ans, ont été relancées après cette modification.
- L'écran de vente a été chargé dans un vrai Chrome avec une vente fictive. Les boutons plus 10, plus 25 et plus 40 pour cent et la mention valeur connue s'affichent, sans erreur.

- Forage, essai sur un joueur de test avec une concession de 4 000 000 €. Avec 5 000 000 € disponibles, il paie 1 000 000 € comptant, il lui reste 4 000 000 € et sa dette est de 0. Avec exactement 1 000 000 €, il lui reste 0 et la dette est de 0. Avec 500 000 €, il paie 300 000 € d'apport, il lui reste 200 000 € et la dette est de 700 000 €. Avec 200 000 €, le forage est refusé avec le message de l'apport minimum. Une deuxième campagne tout de suite est toujours refusée (une campagne tous les trois ans au plus).
- Bouton rembourser, essayé dans un vrai Chrome sur l'onglet argent, sans toucher au champ. Avec 5 000 000 € disponibles et 300 000 € de dettes, le champ affiche 300000 et le clic envoie un remboursement de 300000. Avec 120 000 € disponibles et 900 000 € de dettes, le champ affiche 120000 et le clic envoie 120000. Aucune erreur dans la page.
- Après ces deux corrections, relance des simulations de vies complètes, 8 parties au rythme annuel et 6 au rythme de cinq ans, aucun échec. Contrôle des deux-points, aucun. Le serveur répond 200 sur l'accueil et sur Richissime. Nouvel audit de 12 parties, un seul défaut, un personnage amoureux sans partenaire, qui existait déjà avant cette mise à jour.

### Non vérifié
- Je n'ai pas relu un par un les 1 626 textes. Des contrôles automatiques ont trouvé et corrigé une quinzaine de fautes de conjugaison, mais des accords, des tournures lourdes ou un mot de travers ont pu m'échapper.
- L'équilibre des montants et des jauges n'est pas réglé métier par métier. Je n'ai fait aucune comparaison chiffrée des fortunes avant et après. Un choix peut rapporter un peu trop ou pas assez pour un métier précis.
- Les suites par drapeau sont contrôlées par un script, pas jouées. Je n'ai pas vérifié en simulation que chacune des suites apparaît dans une vie.
- Sur 48 vies, 57 métiers sur 165 sont sortis. Les 108 autres métiers n'ont pas été vus en action dans mes simulations, ils sont seulement contrôlés par script.
- Rien n'a été joué à la main dans l'interface pour cette mise à jour, seulement le chargement de la page.
- Les mesures de fréquence bougent de quelques points d'un lancement à l'autre.
- Les enchères n'ont pas été jouées à la main avec un humain en direct. Je n'ai pas non plus étudié l'équilibre. Dans les exemples vus, les robots gagnent souvent un héritage bien en dessous de sa vraie valeur, parce que leur budget est limité, ce qui rend l'affaire facile pour un joueur qui a de l'argent.
- La fréquence des hausses plus fortes, environ une hausse sur dix, est un réglage de ma part. Dis moi si c'est trop ou pas assez.

- Le forage payé comptant et le bouton rembourser n'ont pas été joués à la main dans une vraie partie. Le forage est essayé par script sur un joueur de test, et le bouton sur l'onglet argent avec des données factices, pas sur une vraie partie en ligne.
- Quand tu paies un forage comptant, tout ton argent disponible peut y passer, et il n'y a pas de seuil de sécurité. Je n'ai rien ajouté de plus, tu ne l'avais pas demandé.
- Les robots qui forent utilisent la même règle, ils paient comptant quand ils ont l'argent. Je n'ai pas mesuré ce que ça change sur leurs fortunes.

### Libertés prises
- J'ai ajouté un contexte propre au métier dans lib/pro.js, pour qu'un choix puisse viser un métier précis. J'ai ajouté dans lib/prokit.js un outil qui fabrique ces choix, et lib/choices/index.js charge les cinq nouveaux fichiers. Les identifiants des nouveaux choix commencent par m_.
- Mon premier montage de ce contexte avait un défaut, il changeait le métier principal du joueur et bloquait tous les choix réservés aux salariés, comme demander une augmentation. Je l'ai vu dans mes propres tests et je l'ai corrigé dans lib/pro.js et lib/life.js. Le métier principal reste la famille du métier comme avant, et seul le bonus de 1,5 tient compte du métier précis. Un test montre que ces choix de salarié sont de nouveau proposés, je n'ai pas comparé leur fréquence exacte avec avant le lot.
- Les métiers sensibles (nuit, casino, créateur de contenu adulte, milieu, piratage, braquage, faux d'art, mercenariat, recouvrement, chasse de primes) sont écrits comme des récits de destin, sans scène explicite et sans aucun détail pratique pour faire quoi que ce soit. Si tu veux plus sombre ou plus doux, dis le moi.
- Certains résultats peuvent faire perdre le poste (pot de vin d'un agent de sécurité) ou envoyer en prison (fuite de données, coup raté). C'est dans l'esprit des anciens choix, mais tu ne l'avais pas demandé en ces termes.
- Tous les textes sont à la deuxième personne, sans deux-points, y compris pour les citations et les listes.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v101 est déjà déposée.
- Fichiers nouveaux, richissime/lib/choices/80_metiers_scene.js, richissime/lib/choices/81_metiers_sport.js, richissime/lib/choices/82_metiers_bureau.js, richissime/lib/choices/83_metiers_terrain.js, richissime/lib/choices/84_metiers_ombre.js.
- Fichiers modifiés, README.md, richissime/lib/choices/index.js, richissime/lib/life.js, richissime/lib/live.js, richissime/lib/pro.js, richissime/lib/prokit.js, richissime/lib/placements.js, richissime/public/js/mini.js, richissime/public/js/agenda.js.
- Rien à supprimer. Le dossier richissime passe à 93 fichiers sur 100.

## Cent troisième mise à jour, Goliathicus, tout le plateau à l'écran et des puissances bien plus lisibles

### Ce qui change
- Cadrage du plateau. Avant, la distance de la caméra était estimée avec une formule approximative qui laissait beaucoup de vide autour du plateau. Maintenant le jeu projette les vrais coins de toutes les cases dans la vue, avec la hauteur des figurines, et prend la distance la plus courte qui garde tout le plateau à l'écran avec une petite marge. Ça marche pour 2, 3 ou 4 joueurs, pour les trois tailles de plateau, pour la vue de dessus et pour toute taille de fenêtre. Le plateau est aussi recentré en hauteur, parce que la perspective le pousse vers le bas.
- Résultat sur une fenêtre de 1366 sur 650. Le plateau normal à quatre joueurs passe d'environ 635 à environ 830 pixels de large sur mes captures, donc environ 30 pour cent plus gros, et il reste entier. En duel à deux, la caméra est 28 pour cent plus proche qu'avant, ce qui donne un plateau environ 40 pour cent plus gros.
- Les trois cadrages du bouton télescope gardent leur rôle. Serré colle au plateau. Normal laisse un peu d'air, c'est le choix par défaut. Large laisse de la marge tout autour. Ton choix déjà gardé dans le navigateur est conservé.
- Pastilles de puissance. Nouveau dessin, fond violet très sombre, gros chiffre blanc cerclé de noir, anneau à la couleur de la maison, donc on voit toujours à qui est la pièce. Avant, c'était un rond pâle de la couleur de la maison avec un petit chiffre blanc. Le rendu du jeu éclaircissait et grisait ces ronds, ce qui les rendait très peu lisibles. Ils ne sont plus délavés.
- Taille des pastilles à l'écran. Elle vaut un peu moins que la moitié d'une case, mais jamais moins de 26 pixels ni plus de 46. Quand tu vois tout le plateau, les chiffres ne rétrécissent donc plus avec la distance. Sur un petit écran comme un téléphone, la pastille ne dépasse jamais la taille d'une case, pour ne pas se chevaucher. La pastille se place dans le coin avant droit de sa case.
- Le zoom des duels, la limite de dézoom à la molette et la brume sont calculés comme avant, avec l'ancien calcul de cadrage que j'ai gardé pour ça.
- Rien d'autre ne change. Les règles, les robots, les figurines et les boutons sont les mêmes.

### Mesuré
- Parties lancées dans un vrai Chrome sans carte graphique, avec des robots. Quatre joueurs en 1366 sur 650, 1366 sur 768, 1920 sur 940 et 1000 sur 900, quatre joueurs sur un écran de téléphone en 390 sur 780, trois joueurs, deux joueurs, plateaux Express et Grand à quatre joueurs. Dans tous les cas le plateau est entier à l'écran et les chiffres se lisent, vérifié sur les captures.
- Vue de dessus, trois cadrages du bouton télescope, rotation d'un quart de tour, bouton de recentrage et changement de taille de la fenêtre en cours de partie, le plateau reste entier dans la vue. Mon premier montage décalait la cible de la caméra, ce qui faisait sortir le plateau de l'écran après une rotation. Je l'ai vu sur une capture et je l'ai remplacé par un décalage de l'image.
- Le clic sur une pièce la sélectionne bien, la molette dézoome et zoome à fond sans problème.
- Un combat fabriqué à la main pour tester le zoom de duel. La caméra se rapproche à 0,70 fois l'ancien cadrage, comme avant, puis revient à sa place. Aucune erreur.
- Une partie de 150 secondes à trois joueurs avec des clics sur les pièces, aucune erreur dans la console.

### Non vérifié
- Rien n'a tourné sur ton PC ni avec une carte graphique. Mon navigateur de test n'en a pas, le jeu y a même baissé tout seul la qualité des graphismes. Les couleurs des pastilles peuvent varier un peu chez toi.
- Je n'ai pas joué de vrai combat entre deux joueurs, seulement un combat fabriqué.
- Le pincement à deux doigts et le rendu sur un vrai téléphone ne sont pas testés.
- Je ne connais pas la taille exacte de ta fenêtre. J'ai essayé les tailles les plus courantes, mais pas la tienne.
- Il reste une marge d'environ 5 pour cent à droite et à gauche pour ne pas passer sous les boutons de la vue. Dis moi si tu veux le plateau encore plus gros.
- Les pièces adverses encore cachées n'ont toujours pas de chiffre, ça n'a pas changé.
- L'ancien plateau à plat, qui sert de secours quand la 3D ne marche pas, n'est pas touché.

### Libertés prises
- Le cadrage par défaut est plus serré qu'avant. Pour retrouver plus d'air, choisis Large avec le bouton télescope.
- Les rochers sous les cases les plus proches sont un peu plus coupés en bas de l'écran qu'avant, pour gagner de la place sur le plateau.
- J'ai changé les couleurs de la pastille de puissance, fond sombre au lieu de la couleur de la maison, la maison est rappelée par l'anneau.
- Je n'ai ajouté aucun bouton ni aucune option.
- Zoomalou n'est pas touché.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour ne dépend d'aucune autre pour fonctionner. Elle suit la v102 pour les notes du README.
- goliathicus/public/js/board3d.js, modifié.
- goliathicus/public/js/fx3.js, modifié.
- README.md, modifié.
- Rien à supprimer.

## Cent quatrième mise à jour, Deadlight sur mesure avec bonus et arènes en plus, et des options aléatoires dans cinq jeux

### Ce qui change
- Deadlight, taille de l'arène. Nouveau réglage Petite, Moyenne ou Grande, plus Aléatoire. Moyenne est la taille d'avant. Petite fait environ les trois quarts de la largeur, Grande environ une fois et demie. Les décors posés autour de l'arène suivent la taille.
- Deadlight, le resserrement. Il va maintenant jusqu'à une arène très petite, environ 40 mètres sur 28 à vitesse normale, quelle que soit la taille de départ. Avant, il s'arrêtait à 28 pour cent de la taille de départ. Le resserrement commence plus tôt et dure moins longtemps quand l'arène est grande, pour que les parties restent courtes.
- Deadlight, la vitesse du resserrement. Nouveau réglage Lent, Normal, Rapide, Éclair, plus Aléatoire. Les chiffres sont écrits dans le salon pour les trois tailles. Exemples à taille Moyenne, Normal commence à 35 secondes et dure 30 secondes, Lent commence à 42 secondes et dure 48 secondes, Éclair commence à 25 secondes et dure 12 secondes. À taille Petite, Normal commence à 25 secondes et dure 40 secondes. À taille Grande, Normal commence à 30 secondes et dure 28 secondes.
- Deadlight, la vitesse de base. Nouveau réglage Tranquille 150 km/h, Normale 180 km/h, Rapide 220 km/h, Folle 260 km/h, plus Aléatoire. Le virage s'adapte un peu pour rester pilotable. Les robots, la caméra, les lignes de vitesse et le son suivent.
- Deadlight, les bonus. Trois bonus à ramasser. Le turbo donne une poussée de 1,3 seconde. Le fantôme rend la moto traversable par les traînées pendant 3 secondes. Le bouclier absorbe une seule collision, puis laisse une seconde de fantôme. Réglage Aucun, Très rares, Rares, Plus fréquents, plus Aléatoire. Très rares veut un bonus au plus toutes les 42 secondes environ et un seul à la fois. Rares veut un toutes les 26 secondes et deux au plus. Plus fréquents veut un toutes les 15 secondes et trois au plus. Les bonus s'affichent avec un faisceau de couleur et un nom, les robots vont les chercher, et un indicateur apparaît à l'écran pour le fantôme et le bouclier.
- Deadlight, traînées plus basses. La hauteur qui tue passe de 1,5 à 0,9. Un saut un tout petit peu trop tard ne tue plus à tous les coups. Les traînées sont aussi dessinées plus basses.
- Deadlight, cinq nouvelles arènes, onze au total. Le grand vide, la forêt de pylônes, le carrefour avec deux ponts qui se croisent, le grand huit avec deux couloirs de tremplins, la pyramide à deux étages. Réglage du style des arènes, Toutes, Calmes, Arcade, Aléatoire. Les six anciennes arènes sont rangées en calmes ou mixtes, aucune n'est classée arcade. Une arène mixte sort avec les deux styles.
- Deadlight, aléatoire partout. Chaque réglage de rythme et de règle propose Aléatoire, la durée des traînées, les sauts, le boost, le style d'arène aussi. Le tirage se fait à chaque manche. Les réglages tirés au sort sont rappelés en étiquettes en début de manche avec un dé.
- Deadlight, correction d'un défaut de décor. Les taches de lumière et d'ombre au sol de certaines arènes étaient dessinées à l'envers dans le sens de la longueur. Elles sont maintenant à la bonne place, ça se voit dans le désert et l'usine.
- Goliathicus, composition Aléatoire. Les armées sont tirées au sort au lancement. Trois choix. La même pour tous, équitable. Une différente pour chacun et secrète. Une différente pour chacun et dévoilée à tous. Avec une armée différente, une armée peut être nettement plus riche qu'une autre, la partie peut être déséquilibrée, c'est annoncé dans le salon. Le Roi est toujours présent, l'Œuf suit le mode, et le tirage respecte le maximum de chaque pièce et le réglage des pièces spéciales.
- Goliathicus, mode de jeu Aléatoire. Le mode est tiré au sort entre les quatre au lancement et annoncé dans le salon.
- Hands Over, Rythme Aléatoire. Chaque épreuve tire tranquille, normal ou rapide, et l'annonce dans le salon. Vertigogo, vitesse de la lave Aléatoire, tirée au départ et annoncée. Bouskaille, pièges de l'arène Aléatoire, tirés à chaque manche. Pagaille, niveau de chaos Aléatoire, tiré à chaque manche.

### Mesuré
- Deadlight, parties de robots seuls avec le vrai code du serveur. Réglages par défaut, manches de 47 à 55 secondes. Toutes les combinaisons de taille, de vitesse et de resserrement essayées sur plusieurs parties, manches de 14 à 79 secondes, aucune erreur. Seize manches avec tout en Aléatoire, durée moyenne 40 secondes, aucune erreur.
- Deadlight, synchronisation d'un joueur humain simulé avec 40 à 120 millisecondes de délai. Avec bonus, tout en Aléatoire et les bonus posés sur la moto, aucune fausse mort, aucune resynchronisation, écart au maximum de 6 centièmes de mètre. Des petits recalages se font au ramassage d'un bonus, c'est normal.
- Deadlight, rendu dans un vrai Chrome sans carte graphique. Salon avec tous les nouveaux réglages, bannière de manche, étiquettes des réglages, bonus au sol, indicateur du fantôme et du bouclier, moto translucide, bulle du bouclier, vues de dessus des cinq nouvelles arènes et de plusieurs anciennes en taille Petite et Grande. Aucune erreur de page.
- Deadlight, déplacement de la moto sur les ponts, les tremplins et le sommet de la pyramide, essayé par un script de conduite. Les sauts du grand huit atterrissent à 35, 27 et 92 mètres, sans rester coincé.
- Goliathicus, des armées tirées 400 fois par taille de plateau et par choix des pièces spéciales. Toutes ont la bonne taille, le Roi, l'Œuf selon le mode, et respectent les maximums. Coût médian proche de l'armée équilibrée. Avec une armée différente pour chacun, le coût va d'environ 113 à 165 points sur le plateau normal.
- Goliathicus, quatorze parties complètes de robots contre robots, de deux à quatre joueurs, avec tous les modes et les trois tirages, parties finies sans erreur. Le salon affiche bien les nouvelles cartes et choix.
- Hands Over, Vertigogo, Bouskaille et Pagaille, une partie lancée dans le navigateur avec le réglage Aléatoire. Pas d'erreur. Pour Hands Over, j'ai lu le message d'annonce dans le salon. Pour Vertigogo, un message est bien arrivé dans le salon, mais je n'ai pas lu son texte.

### Non vérifié
- Rien n'a tourné sur ton PC ni avec une carte graphique. Les couleurs des bonus peuvent varier un peu chez toi.
- Je n'ai pas fait de vraie partie à plusieurs humains sur Deadlight. Le test de synchronisation utilise un joueur simulé.
- Deadlight sur téléphone. Je n'ai fait qu'une capture en 390 de large, l'en-tête y paraît serré, mais je n'ai pas comparé avec l'ancienne version. Les boutons tactiles ne sont pas testés.
- Deadlight, le retour dans une partie en cours après une coupure de connexion, avec des bonus au sol, n'est pas testé.
- Un seul grand écart de position apparaît par partie dans mon test de synchronisation à 120 millisecondes de délai, avec une valeur de 50 à 190 sur l'échelle de mon test. Je l'ai aussi obtenu avec le code d'avant ma mise à jour, donc il n'est pas dû à ces changements, mais je n'ai pas cherché la cause.
- Le comportement des robots face aux bonus placés sur les ponts et les plateformes est peu testé.
- Hands Over, les durées réelles des épreuves en rythme Aléatoire n'ont pas été mesurées. Bouskaille et Pagaille, je n'ai pas vérifié visuellement l'effet du tirage, seulement que la partie démarre sans erreur.

### Libertés prises
- Tu m'as laissé carte blanche, voici tout ce que j'ai décidé seul, pour que tu puisses me demander de l'enlever.
- Les valeurs par défaut changent le jeu. Les bonus sont réglés sur Rares par défaut, donc une partie normale a maintenant des bonus. Le boost, qui était un interrupteur, devient trois cartes Oui, Non, Aléatoire. Les onze arènes sont toutes cochées par défaut.
- Les chiffres sont de mon choix. Vitesses 150, 180, 220, 260 km/h. Tailles 0,72, 1 et 1,55. Arène finale environ 40 mètres sur 28 à vitesse normale, un peu plus petite quand la vitesse monte. Durées des trois bonus.
- Les traînées plus basses changent aussi leur dessin, pas seulement la mort.
- La capacité de virage est multipliée par la racine de la vitesse relative, pour que Rapide et Folle restent jouables.
- Les robots cherchent les bonus. Les trois bonus ont chacun un son et une phrase dans le fil de la partie.
- Il y a un petit bandeau de réglages en début de manche et un bandeau Fantôme et Bouclier à l'écran.
- La correction du décor change un peu l'aspect du désert et de l'usine.
- J'ai changé le texte de présentation de Deadlight dans game.json, onze arènes et les nouveaux réglages.
- Dans Goliathicus, j'ai corrigé l'affichage des réglages conditionnels du salon, qui ne savait pas gérer une liste de valeurs. Résultat, le réglage Collines et ponts, qui existait mais était caché, est maintenant visible, avec Activé par défaut comme avant. Je n'ai pas changé sa valeur.
- Goliathicus, l'armée aléatoire utilise un budget de points par place un peu au hasard. Les chiffres sont de mon choix.
- J'ai ajouté Aléatoire à quatre autres jeux, ce que tu avais demandé de façon générale, mais le choix des réglages est le mien. Je n'ai pas touché Gaeboub-up, Orapa Mine, Sucre ou Sale, Mauvaises Langues, car je n'ai pas trouvé de réglage de vitesse ou de mécanique où ça avait du sens.
- Zoomalou n'est pas touché, comme tu l'avais demandé.
- Je n'ai pas fait les points Richissime que tu avais gardés, courbe de fortune, dernier audit, choix par métier, conséquences retardées, moments partagés. Tu avais dit de ne rien coder avant ton accord.
- Je n'ai pas fait de vraie boucle ni de looping dans Deadlight. Le moteur ne gère que le sol, les boîtes et les rampes dans quatre directions, donc le carrefour, le grand huit et la pyramide sont les arènes arcade les plus proches.
- Je n'ai pas fait les idées que tu n'avais pas retenues, préréglages, équipes, points par élimination, traînées qui grandissent, modificateur surprise.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v103 est déjà déposée.
- bouskaille/bousk-match.js, modifié.
- bouskaille/public/game/rules.js, modifié.
- deadlight/dl-game.js, modifié.
- deadlight/game.json, modifié.
- deadlight/public/game/dlarenas.js, modifié.
- deadlight/public/game/dlbot.js, modifié.
- deadlight/public/game/dlnet.js, modifié.
- deadlight/public/game/dlrules.js, modifié.
- deadlight/public/game/dlsim.js, modifié.
- deadlight/public/js/bike.js, modifié.
- deadlight/public/js/game.js, modifié.
- deadlight/public/js/scene.js, modifié.
- deadlight/public/style.css, modifié.
- goliathicus/public/game/engine.js, modifié.
- goliathicus/public/game/pieces.js, modifié.
- goliathicus/public/game/rules-schema.js, modifié.
- goliathicus/public/js/lobby.js, modifié.
- goliathicus/server.js, modifié.
- hands-over/ho-game.js, modifié.
- hands-over/public/game/rules.js, modifié.
- pagaille/pg-engine.js, modifié.
- pagaille/public/game/rules.js, modifié.
- vertigogo/vg-game.js, modifié.
- vertigogo/public/game/vgrules.js, modifié.
- README.md, modifié.
- Rien à supprimer.

## Cent cinquième mise à jour, Richissime Destiny, la courbe de fortune, des choix à chaque échelon, des décisions à retardement et des scènes selon la relation, plus le 2 contre 2 dans Deadlight

### Ce qui change
- Richissime, la courbe de fortune. L'écran de fin de vie raconte maintenant la vie par une courbe de la fortune, avec une phrase de résumé, trois chiffres clés, des repères numérotés sur la courbe et une légende qui dit ce qui s'est passé à chaque repère. Les seuils de 100 mille euros, 1 million, 10 millions, 100 millions et 1 milliard sont tracés en or. Les chutes sont en rouge et les bonds en vert. Un bouton passe de l'échelle lisible à l'échelle normale. Sur téléphone la courbe prend une forme plus haute pour rester lisible. C'est cette courbe qu'on regarde pour voter la vie la plus belle.
- Richissime, le petit graphique du bas et les trois tuiles du haut sont retirés de la fiche de vie, la courbe les remplace. Les fins de partie sans vote ont maintenant un bloc Revoir les vies, avec la même fiche pour chaque joueur.
- Richissime, des choix propres à chaque métier à tous les échelons. J'ai mesuré les choix libres de chaque échelon des 165 parcours, puis ajouté 1176 choix là où il y en avait trop peu, surtout à l'entrée et tout en haut de chaque parcours. Chaque échelon propose maintenant au moins 4 choix libres, 6,5 ou plus en moyenne. Les textes citent le vrai titre du poste occupé.
- Richissime, treize décisions à retardement. Tu prends une décision une année et la suite arrive plus tard, avec la phrase Parce que tu as choisi tel choix il y a tant d'années, voici la suite. Les treize sont la forêt, le terrain, la vigne, le secret, le mentor, la lettre, l'assurance, la faveur, le procès, les études d'un enfant, la maison, le livre et le surmenage. La suite a deux ou trois choix et un résultat qui dépend de ta situation et du hasard. Si tu es en prison le jour dit, la scène est repoussée d'un an, dix fois au plus.
- Richissime, des moments partagés selon la relation. Une scène de groupe peut maintenant viser une relation précise et ne s'adresse alors qu'aux joueurs concernés. Huit relations existent, ennemis, ex, créancier et débiteur, alliés, amis, couple, guerre et État. Quinze scènes nouvelles, dont une négociation entre ennemis, un partage entre ex, une échéance de dette, un coup d'alliés, un voyage entre amis, des vacances de couple, l'effort de guerre et la pénurie, et trois ventes d'État (autoroutes, énergie, aéroports). Deux mécaniques nouvelles, la guerre où celui qui l'a déclarée choisit de tenir ou de négocier la paix pendant que les autres financent, profitent ou s'écartent, et la vente d'État où le ministre ou le président choisit entre enchère, ami ou garder, pendant que les autres enchérissent ou dénoncent.
- Richissime, dernières incohérences corrigées. Un ministre ou un président ne peut plus se retrouver sans métier, ni être licencié, ni démissionner de son poste, ni voir sa carrière s'arrêter à un âge limite. La retraite le fait quitter son mandat. Un président ne peut plus être rétrogradé. Plus personne n'est embauché avant 16 ans, la recherche d'emploi attend l'âge. Un condamné qui détient un mandat le perd et un détenu n'a plus son ancien poste. Après une rupture, les proches de cœur des deux anciens partenaires deviennent des ex au lieu de rester amoureux sans partenaire.
- Deadlight, le 2 contre 2. Dans les réglages, Mode de jeu propose Chacun pour soi, comme avant, ou 2 contre 2. Il faut exactement quatre pilotes, bots compris. Les équipes sont la bleue et l'orange, chaque pilote porte une teinte de son équipe pour qu'on la reconnaisse de loin. Une manche est gagnée quand l'autre équipe n'a plus aucune moto en vie, 3 points, et 4 si les deux pilotes de l'équipe gagnante sont encore en vie. Si les deux équipes tombent en même temps, 1 point chacune. La dernière manche reste à points doubles si le réglage est coché.
- Deadlight, la formation des équipes. Un second réglage, Choisies ou Tirage au sort. Avec Choisies, un panneau du salon montre les deux équipes, chaque joueur change la sienne avec le bouton d'échange et l'hôte place aussi les bots et les autres joueurs. Une équipe ne dépasse jamais deux pilotes. Avec Tirage au sort, les équipes sont tirées au lancement et gardées toute la partie. Si le nombre de pilotes n'est pas 4, le lancement est refusé avec une phrase qui explique quoi faire.
- Deadlight, dans la partie. Le tableau de gauche regroupe les pilotes par équipe avec le total de l'équipe. Le haut de l'écran montre combien de motos restent de chaque côté. L'annonce de la manche dit avec qui tu joues. Quand tu tombes, la caméra suit ton allié. Les écrans de fin de manche et de fin de partie sont par équipe. Le journal dit quand on touche la traînée de son allié, et ça ne compte pas comme une élimination.
- Deadlight, les bots. Un bot n'attaque jamais son allié et ne compte que les adversaires pour savoir s'il reste peu de monde.
- Deadlight, la fiche du jeu. Une étiquette sur le 2 contre 2 dans game.json, et une rubrique Le 2 contre 2 dans l'aide du salon.
- L'accueil du site. Tous les textes sont raccourcis, sur la page et sur les fiches des 12 jeux, environ 2400 caractères au lieu de 10800 pour les fiches. Les avertissements pour adultes de Mauvaises Langues et de Richissime restent.

### Mesuré
- L'accueil du site s'affiche avec ses 12 jeux sans erreur, sur ordinateur et à 390 pixels de large.
- Richissime, parties de contrôle de quatre joueurs entièrement jouées par des robots, avec toutes les nouveautés. 152 parties, soit 608 vies. Un défaut rare trouvé, un président sans métier une fois, corrigé comme décrit plus haut. Après cette correction, 48 parties sans aucun défaut, puis 32 autres après le dernier correctif sur les décisions repoussées, sans aucun défaut non plus.
- Richissime, les échelons. Les 165 parcours, 2855 choix de métier au total, aucun échelon sous 4 choix libres, aucun poids de tirage invalide, aucun deux-points dans les textes.
- Richissime, les décisions à retardement. Chacune des treize est forcée dans une vie, sa suite est mise en file, et on vérifie que la scène arrive, que la phrase Parce que apparaît et que le drapeau d'attente disparaît. Plusieurs passages à 13 sur 13. Quelques passages ont échoué pour une cause du test lui-même, un joueur mort avant le test ou un robot qui avait déjà pris la décision. Une fois, une suite ne s'est jamais jouée. Je n'ai pas pu rejouer ce cas exact, mais le code laissait tomber une scène différée quand le joueur était en prison ou hors condition le jour dit. C'est corrigé, la scène est repoussée d'un an, et je l'ai vérifié sur quelques vies où la prison tombe pile sur l'échéance.
- Richissime, les scènes selon la relation. Quatre joueurs avec des relations forcées, 400 groupes planifiés sans erreur, les quinze scènes toutes tirées. Chacune est ensuite jouée 60 fois jusqu'au bout, avec le choix des robots puis le résultat, soit 2868 textes lus par le script, aucune erreur, aucun deux-points, aucun texte douteux. Le bilan de guerre a été corrigé au pluriel et au singulier.
- Richissime, la courbe. Parties de robots avec vote à deux et trois joueurs, la courbe et ses repères se construisent bien. Rendu vérifié dans la vraie page du jeu, avec les vrais fichiers du navigateur et les données d'une vie jouée, à 1100 et à 390 pixels de large, sans erreur de console.
- Deadlight 2 contre 2, parties de bots avec le vrai code du serveur. 20 manches sur 5 parties, dont 2 avec tous les réglages en Aléatoire. Aucune erreur, les points de chaque manche sont ceux de la règle, aucune manche ne finit avec une équipe adverse encore en vie. En 2 contre 2, les bots se touchent parfois entre alliés par accident, 6 fois sur 32 éliminations par traînée dans mes essais.
- Deadlight 2 contre 2, dans un vrai Chrome. Lancement refusé à 3 pilotes avec la bonne phrase. Panneau des équipes, déplacement d'un bot par l'hôte, refus d'une équipe déjà pleine, un invité qui ne peut pas déplacer les autres. Tirage au sort. Partie de deux manches jusqu'au bout avec bandeau, tableau par équipe, compteur de motos, caméra qui suit l'allié, écran de fin de manche et écran de fin de partie. Aucune erreur de console.
- Deadlight, le mode Chacun pour soi, une partie de robots sans changement ni erreur. Zoomalou, Hands Over et Deadlight ouvrent leur salon comme avant avec le fichier commun modifié.

### Non vérifié
- Rien n'a tourné sur ton PC ni avec une vraie carte graphique.
- Deadlight 2 contre 2, aucune partie avec deux humains dans deux navigateurs. Mes essais ont un seul humain et des bots. Le test de synchronisation avec délai n'a pas été relancé en 2 contre 2, le code réseau n'a pas changé mais je ne l'ai pas rejoué. Le panneau des équipes sur téléphone n'est pas regardé, seule une règle d'affichage pour petits écrans est écrite.
- Deadlight 2 contre 2, l'équilibre. Je ne sais pas si 3 et 4 points sont bien dosés, ni si laisser les traînées alliées mortelles est agréable à plusieurs.
- Richissime, la courbe n'a pas été vue dans une vraie partie de bout en bout avec vote dans le navigateur. J'ai affiché la vraie fiche dans la vraie page avec les données d'une vie jouée par des robots.
- Richissime, les choix de métier sont écrits par modèle, un modèle par univers, dix-huit univers, avec le vrai titre du poste. Ils ne sont pas écrits à la main métier par métier, et deux métiers voisins peuvent donc se ressembler. Je n'ai relu que des échantillons.
- Richissime, les montants et l'équilibre des treize décisions à retardement et des quinze scènes de relation ne sont pas réglés finement. Les montants suivent la fortune du joueur. Je n'ai pas regardé ces scènes à l'écran, seulement leurs textes et leurs effets par script.
- Richissime, le correctif sur les décisions repoussées en prison n'a été joué à la main que sur quelques vies. Les parties de contrôle ne montrent aucun défaut, mais une prison qui tombe pile sur une échéance reste rare dans ces parties.

### Libertés prises
- Richissime, la courbe remplace le petit graphique et les trois tuiles de la fiche. C'était mon choix, je peux les remettre.
- Richissime, les choix de métier sont un modèle par univers, 18 univers, avec les vrais titres de poste. Les nombres de choix par échelon sont de mon choix, entre 2 et 7 par échelon d'entrée et 2 à 5 en haut, selon ce qui manquait.
- Richissime, les treize décisions à retardement sont de mon invention, leurs noms, leurs textes, leurs délais et leurs montants aussi. La suite se joue quelques années plus tard, le délai dépend de la décision.
- Richissime, les scènes de relation arrivent environ 4 fois sur 10 quand une relation concernée existe, sinon une scène de groupe habituelle est tirée. Les deux mécaniques nouvelles, guerre et vente d'État, sont de mon invention. Une paix négociée raccourcit la guerre d'un an. Une vente d'État à un proche qui éclate au grand jour donne une amende, une réputation en chute et des rancunes.
- Richissime, garde-fous ajoutés dans le moteur. Un ministre ou un président garde toujours un poste politique et ne peut pas être licencié ni démissionner. Un détenu perd son poste normal. Ça change un peu la vie des élus, c'est volontaire.
- Deadlight, le mode 2 contre 2 est de mon choix sur tous les points. Exactement quatre pilotes. Les couleurs de chaque pilote sont remplacées par les teintes de son équipe pendant la partie, bleue et orange, la couleur choisie dans le salon n'est donc pas utilisée. 3 points la victoire, 4 si les deux survivent, 1 point en cas d'égalité. La traînée d'un allié reste mortelle. Les équipes restent les mêmes toute la partie. Pas de position de départ réservée aux équipes, elle reste tirée au hasard. Pas d'option Aléatoire sur le mode. Le mode par défaut reste Chacun pour soi.
- J'ai modifié un fichier commun à tous les jeux de salon, common/room-kit.js. J'y ai ajouté deux points d'accroche facultatifs, l'un pour qu'un jeu ajoute une information à chaque joueur du salon, l'autre pour qu'un jeu refuse un lancement avec une phrase. Seul Deadlight s'en sert. Zoomalou n'est pas touché lui-même, comme tu l'avais demandé, mais il utilise ce fichier commun, et son salon s'ouvre comme avant dans mon essai.
- Dans l'aide de Deadlight, le texte de la rubrique Les arènes parle encore de six arènes alors qu'il y en a onze. Je ne l'ai pas changé car tu ne l'avais pas demandé.
- L'accueil, les petites notes sur les façons de jouer (solo, équipes) sont retirées des fiches, et le détail des commandes de Vertigogo aussi. La fiche d'accueil de Zoomalou est raccourcie comme les autres, le jeu lui-même n'est pas touché.

### Ce qu'il faut déposer sur GitHub
- Cette mise à jour suppose que la v104 est déjà déposée.
- README.md, modifié.
- bouskaille/game.json, modifié.
- common/room-kit.js, modifié.
- deadlight/dl-game.js, modifié.
- deadlight/game.json, modifié.
- deadlight/public/game/dlbot.js, modifié.
- deadlight/public/game/dlrules.js, modifié.
- deadlight/public/js/game.js, modifié.
- deadlight/public/style.css, modifié.
- deadlight/server.js, modifié.
- gaeboub-up/game.json, modifié.
- goliathicus/game.json, modifié.
- hands-over/game.json, modifié.
- mauvaises-langues/game.json, modifié.
- orapa-mine/game.json, modifié.
- pagaille/game.json, modifié.
- public/app.js, modifié.
- public/index.html, modifié.
- richissime/game.json, modifié.
- richissime/lib/choices/85_echelons.js, nouveau.
- richissime/lib/choices/86_retard.js, nouveau.
- richissime/lib/choices/index.js, modifié.
- richissime/lib/content/30_adulte_senior_metiers.js, modifié.
- richissime/lib/engine.js, modifié.
- richissime/lib/fx.js, modifié.
- richissime/lib/group_events/index.js, modifié.
- richissime/lib/groupkit.js, modifié.
- richissime/lib/histoire.js, nouveau.
- richissime/lib/parcours.js, modifié.
- richissime/lib/pouvoir.js, modifié.
- richissime/lib/social.js, modifié.
- richissime/lib/view.js, modifié.
- richissime/public/index.html, modifié.
- richissime/public/js/curve.js, nouveau.
- richissime/public/js/game.js, modifié.
- richissime/public/js/lobby.js, modifié.
- richissime/public/style.css, modifié.
- sucre-ou-sale/game.json, modifié.
- vertigogo/game.json, modifié.
- zoomalou/game.json, modifié.
- Rien à supprimer.

## Cent sixième mise à jour, Deadlight en équipes de deux et robots plus humains, 3D allégée et embellie, Richissime avec un milieu de naissance, des dons et des caractères qui comptent

### Ce qui change

Deadlight
- Les coéquipiers ont exactement la même couleur et ne meurent plus sur les traînées de leur couleur, la leur comprise.
- Nouveau mode 2 contre 2 contre 2, avec une troisième équipe verte. Barème avec trois équipes, 3 points au vainqueur, 4 si les deux sont vivants, 1 point au deuxième.
- Traînées de 1,5, 3 ou 5 secondes. Celle de 8 secondes n'existe plus.
- Sauts par manche, 1, 2, 3 ou au hasard. Vitesse folle, vitesse de rétrécissement et réglage du boost retirés.
- Le boost vient d'un bonus ramassé, gardé en réserve et déclenché avec E. Un message le rappelle à l'écran, et un bouton existe sur téléphone.
- Robots réécrits, avec un temps de réaction, des moments d'inattention, une main imprécise, de la panique et un caractère propre à chacun.

Zoomalou et Deadlight en 3D
- Zoomalou, décor regroupé par secteur, objets éclairés sans reflet coûteux, fumée et étincelles dans un seul objet, nuages en images planes, lissage moins cher.
- Zoomalou, asphalte neuf avec usure au passage des roues, immeubles avec de vraies fenêtres, ombre de contact sous la voiture, traces à bandes de roulement pour les quatre roues.
- Deadlight, sol mouillé avec flaques et reflets, liseré sur les motos, filaments dans les traînées, traces de pneus brûlantes qui refroidissent.
- Vertigogo et Bouskaille, objets proches dessinés en premier, sans changement visible.

Richissime Destiny
- Réglages « Temps pour voter » et « Comment se termine la partie » retirés. Le vote est toujours là et sans limite de temps.
- « Décisions clés par étape » n'apparaît qu'avec le rythme deux ans par deux ans, et les intitulés suivent le rythme choisi.
- Chaque robot a son caractère, gentil, intermédiaire ou piquant. Le réglage du salon donne seulement la tendance.
- La Gazette annonce quand quelqu'un atteint le sommet de sa profession.
- Milieu de naissance avec somme variable, phrase d'histoire et petits effets jusqu'à l'âge adulte.
- Dons renforcés toute la vie, expliqués une fois en petit la première année.
- Prénom Gattouz ajouté.

Accueil
- Les douze présentations font trois lignes.

### Mesuré

- Deadlight, queue de poisson mortelle dans 75 % des cas pour Apprenti, 50 % Habitué, 17 % Champion, 10 % Prodige. Avant, 5 % puis 0 %.
- Zoomalou, une image de Mégapole passe de 346 à 259 millisecondes et une image de rallye de 300 à 228, sur une machine sans carte graphique.
- Deadlight, données envoyées à la carte graphique par image, de 944 à 230 kilo-octets.
- Richissime, 216 vies de robots. Très grande carrière pour 19 % des gentils, 45 % des intermédiaires et 55 % des piquants. Prison pour 10, 25 et 57 %.
- Richissime, 40 parties d'audit sans défaut relevé.
- Départ modeste de 5 à 130 €, moyen de 90 à 380 €, aisé de 320 à 1300 €, avec environ 4 % de départs aisés entre 4300 et 6000 €.

### Non vérifié

- Aucun essai sur une vraie carte graphique ni avec plusieurs vrais joueurs.
- L'effet de chaque don est mesuré sur une vingtaine de vies seulement, ce qui donne une tendance et pas un chiffre sûr.

### Libertés prises

- Quatre niveaux de robots conservés dans Deadlight.
- Un seul bonus en réserve, le nouveau remplace l'ancien. Bouclier actif 6 secondes.
- Deux sauts par manche au départ.
- Les caractères des robots de Richissime s'appellent « Gentils », « Un mélange » et « Piquants ».

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- bouskaille/game.json, modifié.
- bouskaille/public/js/game.js, modifié.
- common/public/kit.js, modifié.
- deadlight/dl-game.js, modifié.
- deadlight/game.json, modifié.
- deadlight/public/game/dlbot.js, modifié.
- deadlight/public/game/dlnet.js, modifié.
- deadlight/public/game/dlrules.js, modifié.
- deadlight/public/game/dlsim.js, modifié.
- deadlight/public/js/bike.js, modifié.
- deadlight/public/js/fx.js, modifié.
- deadlight/public/js/game.js, modifié.
- deadlight/public/js/gl.js, modifié.
- deadlight/public/js/scene.js, modifié.
- deadlight/public/style.css, modifié.
- deadlight/server.js, modifié.
- gaeboub-up/game.json, modifié.
- goliathicus/game.json, modifié.
- hands-over/game.json, modifié.
- mauvaises-langues/game.json, modifié.
- orapa-mine/game.json, modifié.
- pagaille/game.json, modifié.
- richissime/game.json, modifié.
- richissime/lib/cerveau.js, modifié.
- richissime/lib/engine.js, modifié.
- richissime/lib/fx.js, modifié.
- richissime/lib/gifts.js, modifié.
- richissime/lib/jobs.js, modifié.
- richissime/lib/naissance.js, nouveau.
- richissime/lib/placements.js, modifié.
- richissime/lib/pro.js, modifié.
- richissime/lib/proche.js, modifié.
- richissime/lib/settings.js, modifié.
- richissime/lib/social.js, modifié.
- richissime/lib/stars.js, modifié.
- richissime/lib/sys.js, modifié.
- richissime/lib/view.js, modifié.
- richissime/public/js/agenda.js, modifié.
- richissime/public/js/lobby.js, modifié.
- richissime/public/style.css, modifié.
- sucre-ou-sale/game.json, modifié.
- vertigogo/game.json, modifié.
- vertigogo/public/js/game.js, modifié.
- zoomalou/game.json, modifié.
- zoomalou/public/js/pbr.js, modifié.
- zoomalou/public/js/render.js, modifié.
- Rien à supprimer.

## Cent septième mise à jour, le rallye de Zoomalou refait depuis zéro et un pilote couché sur la moto de Deadlight

### Ce qui change

Zoomalou, le rallye
- Le paysage est fabriqué d'abord, avec ses collines et ses creux. La piste vient ensuite se poser dessus et suit le terrain. Une montée existe parce qu'il y a une colline.
- Plus de route surélevée, plus de bitume, plus de barrières. Il reste seulement une vieille clôture en bois par endroits dans la campagne, et elle casse quand on la touche.
- Cinq paysages, forêt, campagne, montagne, bord de falaise et neige, dans un ordre tiré au sort. On ne peut tomber qu'au bord de la falaise.
- Sol texturé, terre, herbe, gravier, roche, boue, neige et glace, avec des ornières creusées au passage des roues.
- Sur la piste, bosses, sommets qui font décoller, creux, racines, bourbiers, flaques, gués, souches, rochers, troncs couchés et arbres plantés au milieu à contourner d'un côté ou de l'autre.
- Suspension calculée roue par roue. La voiture penche, plonge, rebondit et perd de l'adhérence quand elle s'allège.
- Quatre voitures aux réglages différents. La fiche du garage montre leur suspension.
- Boue projetée par les pneus, eau dans les gués, poussière, neige soulevée, fumée d'échappement, traces au sol qui suivent le relief, boue emportée sur le sec pendant une quarantaine de mètres, carrosserie qui se salit et que l'eau rince.
- Sons de sol, de choc de suspension et d'éclaboussure. Le crissement de pneus du bitume a disparu en rallye.
- Portes marquées par des fanions dans l'herbe, banderoles de départ et d'arrivée, petits panneaux en bois avant les gros virages.
- Un circuit dessiné à la main et joué en rallye passe lui aussi par le nouveau terrain.

Deadlight
- Pilote refait, couché sur la moto, casque à visière lumineuse, combinaison à liserés de la couleur du joueur. Il penche dans les virages et se plaque quand il accélère.

### Mesuré

- Huit parcours et quatre voitures, tous terminés par les robots, sans aucun retour à la porte précédente. Temps moyens des champions entre 47,7 et 48,8 secondes selon la voiture.
- Parties complètes dans un vrai navigateur, avec contact à deux et à six voitures, au chrono, podium compris, sans erreur.
- Dix-huit circuits normaux et douze courses de robots comparés à la version précédente, strictement identiques.
- Temps d'image du rallye sur une machine sans carte graphique, en qualité moyenne, 292 millisecondes en forêt et 229 en montagne, contre 217 pour l'ancien rallye en forêt. Le circuit Mégapole ne bouge pas, 223 contre 224.
- Les douze jeux s'ouvrent sans erreur.

### Non vérifié

- La fluidité sur une vraie carte graphique et sur téléphone.
- Les sensations de conduite avec une vraie personne aux commandes.
- Une partie à plusieurs personnes réelles sur Render.

### Libertés prises

- Gravité un peu plus forte en rallye, pour des sauts courts et nerveux.
- Vitesse, accélération et adhérence des quatre voitures de rallye revues, pour qu'aucune ne domine.
- Étincelles, flamme et lignes de vitesse du mode course masquées en rallye.
- Tribunes et spectateurs retirés du rallye.
- Textures libres de droits ajoutées, sources notées dans zoomalou/public/assets/CREDITS.txt.
- En qualité basse, le sol est en couleurs simples, sans texture.

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- deadlight/public/js/bike.js, modifié.
- zoomalou/public/assets/CREDITS.txt, modifié.
- zoomalou/public/assets/nature/ecorces.webp, nouveau.
- zoomalou/public/assets/nature/feuilles.webp, nouveau.
- zoomalou/public/assets/nature/reliefs.webp, nouveau.
- zoomalou/public/assets/nature/sols.webp, nouveau.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/chemin.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/game/track.js, modifié.
- zoomalou/public/js/chemin3d.js, modifié.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/models.js, modifié.
- zoomalou/public/js/render.js, modifié.
- zoomalou/zoom-game.js, modifié.
- Rien à supprimer.

## Cent douzième mise à jour, Zoomalou, un rallye plus léger, des bords de route visibles et le mode Contact par défaut

### Ce qui change

- Mode course, les bas-côtés de sable, de gravier, d'herbe et de lave sont enfin visibles. Ils existaient pour la voiture, qui roulait dessus et freinait, mais rien n'était dessiné. Leurs faces étaient tournées vers le bas depuis la refonte des circuits. Ils sont maintenant bien dessinés et un peu plus clairs que la route.
- Mode course, deux autres sols invisibles trouvés en cherchant le premier. Le sol des routes qui bougent, et les demi-tremplins posés sur une moitié de la route, qui portent maintenant des bandes jaunes et noires.
- Rallye, le terrain existe en trois finesses. Le détail complet reste près de la voiture et baisse au loin.
- Rallye, le sol caché sous la piste n'est plus calculé.
- Rallye, chaque arbre est découpé au plus près de sa silhouette, au lieu d'un grand rectangle presque vide. Les arbres et les rochers hors de l'image ne sont plus envoyés à la carte graphique, et les arbres proches sont dessinés du plus près au plus loin.
- Rallye, le feuillage et les rochers utilisent un filtrage d'image plus léger. En qualité Haute, les rochers gardent l'ancien.
- Le mode Contact est choisi d'office dans les réglages du salon. Essence et Fantôme restent disponibles.

### Mesuré

- Temps de dessin d'une image en rallye, qualité moyenne, sur un ordinateur de test sans carte graphique. Forêt 453 à 361 millisecondes, campagne 317 à 268, montagne 350 à 289, neige 429 à 334. Ces chiffres servent à comparer deux versions, pas à deviner les images par seconde.
- À huit voitures, forêt 495 à 388, campagne 368 à 308, falaise 364 à 324, neige 464 à 366.
- Quantité de volumes à dessiner dans le pire moment, neige 394 000 à 198 000 triangles, campagne 327 000 à 152 000.
- 120 circuits comparés point par point entre le sol de la voiture et le sol dessiné. Plus aucun bas-côté, sol mobile ou demi-tremplin invisible. Il reste parfois un point isolé, caché derrière le butoir jaune d'une fourche.
- Une course entière en contact sur circuit et une en rallye contre quatre robots, sans erreur.
- Les fichiers de conduite des voitures et des circuits sont identiques à la version précédente.

### Non vérifié

- La fluidité sur un vrai ordinateur avec une vraie carte graphique.
- Une partie à plusieurs joueurs humains.

### Libertés prises

- Les deux autres sols invisibles n'étaient pas demandés. Je les ai corrigés car c'était le même défaut.
- Le chargement d'un rallye peut prendre jusqu'à une demi-seconde de plus sur l'ordinateur de test, le temps de préparer les trois finesses et les silhouettes.

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- zoomalou/fichiers.json, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/js/chemin3d.js, modifié.
- zoomalou/public/js/mondes.js, modifié.
- zoomalou/public/js/piste3d.js, modifié.
- Rien à supprimer.

## Cent onzième mise à jour, l'affichage normal revient tout seul et Zoomalou demande beaucoup moins d'efforts

### Ce qui change

**L'affichage de secours**

- Un navigateur pouvait rester coincé pour toujours dans le mode compatibilité. Les voitures devenaient des cubes, et les murs, les obstacles et les boosts étaient invisibles depuis la refonte du mode course.
- L'affichage normal revient tout seul à l'ouverture du site, une seule fois, sans rien cliquer.
- Le mode de secours dessine maintenant tout, avec les vraies voitures et les motos. S'il s'active tout seul, c'est seulement le temps de la visite.
- Si la carte graphique redémarre en pleine course, le circuit revient tout seul avec une image un peu plus légère.
- Recharger la page pendant une course chrono ou contact ne bloque plus la voiture, elle repart de la ligne, trois fois au plus par course. Une simple coupure de réseau ne remet plus la course à zéro.
- Les réglages d'affichage sont accessibles depuis le salon.

**L'allègement, dans l'ordre de la liste demandée**

- Frustum Culling, déjà en place, il est gardé.
- Occlusion Culling, nouveau en rallye. Ce qui est caché derrière une colline n'est plus dessiné. En course, le ciel est dessiné en dernier pour ne pas calculer ce que le décor recouvre.
- Draw Call Batching, déjà en place, les sols en relief sont regroupés en morceaux plus grands.
- Level of Detail, nouveau. Les voitures et motos lointaines ont une version simple, qui sert aussi à leur ombre. En course, les détails du décor plus petits qu'un pixel ne sont plus dessinés.
- Billboard Impostors, déjà en place pour les arbres lointains du rallye.
- Light Baking, déjà en place pour les ombres des circuits au sol.
- Object Pooling, déjà en place pour les arbres et l'herbe. La mini carte ne redessine plus le circuit dix fois par seconde.
- Mesh Quantization, étendue aux huit voitures, dont les fichiers perdent environ un cinquième de leur poids.
- Trim Sheets, déjà en place, une seule planche d'images pour toutes les constructions.
- Tree Shaking, remplacé par un chargement à la demande. Seules les quatre voitures de la discipline choisie sont téléchargées, dès le salon.
- Audio Synthesis et Procedural Generation, déjà en place.

**En plus de la liste**

- Le halo, le flou de vitesse, le lissage et les couleurs sont calculés en une seule passe.
- Le nombre de pixels calculés est plafonné puis l'image est affinée.
- Le flou derrière les panneaux du jeu est retiré.
- Les matières et les volumes sont préparés à l'arrivée sur le circuit et presque plus en pleine course.
- Si l'ordinateur peine quand même, l'image s'allège par petits paliers, du moins visible au plus visible. Les voitures, les murs, les obstacles et les boosts ne sont jamais touchés. Rien ne s'allège en qualité haute.

### Mesuré

- Temps de dessin d'une image à huit véhicules sur un écran de 1920 par 860, avant et après, sans carte graphique. Fête foraine 453 et 299 millisecondes, volcan à moto 565 et 385, rallye en montagne 544 et 421, rallye en campagne à moto 539 et 427. Soit 21 à 34 pour cent de travail en moins.
- Triangles à huit voitures en fête foraine, 590 000 avant et 277 000 après.
- Rallye, 130 images comparées avec et sans les morceaux cachés, aucun pixel différent.
- Volumes envoyés à la carte graphique en pleine course, de 44 à 2 138 kilo-octets avant selon le décor, 1 au plus après.
- Mode de secours essayé dans les six décors de course et quatre pays du rallye, aucune matière refusée.
- La conduite et les circuits n'ont pas changé, leurs fichiers sont ceux de la version 110.

### Non vérifié

- Le nombre d'images par seconde sur un vrai ordinateur portable. Les mesures viennent d'une machine sans carte graphique, elles comparent deux versions entre elles.
- La raison pour laquelle le mode de secours s'est retrouvé activé chez le joueur.
- Safari et les Mac, qui gardent le mode de secours par défaut.

### Libertés prises

- Un bouton Réglages d'affichage dans le salon.
- Le départ depuis la ligne après un rechargement, avec un message dans le tchat.

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- common/public/kit.js, modifié.
- zoomalou/fichiers.json, modifié.
- zoomalou/public/assets/cars/bolide.glb, modifié.
- zoomalou/public/assets/cars/libellule.glb, modifié.
- zoomalou/public/assets/cars/mammouth.glb, modifié.
- zoomalou/public/assets/cars/panthere.glb, modifié.
- zoomalou/public/assets/cars/puce.glb, modifié.
- zoomalou/public/assets/cars/terrier.glb, modifié.
- zoomalou/public/assets/cars/toupie.glb, modifié.
- zoomalou/public/assets/cars/volt.glb, modifié.
- zoomalou/public/index.html, modifié.
- zoomalou/public/js/chemin3d.js, modifié.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/image.js, nouveau.
- zoomalou/public/js/models.js, modifié.
- zoomalou/public/js/mondes.js, modifié.
- zoomalou/public/js/motos.js, modifié.
- zoomalou/public/js/piste3d.js, modifié.
- zoomalou/public/js/render.js, modifié.
- zoomalou/public/style.css, modifié.
- zoomalou/zoom-game.js, modifié.
- Rien à supprimer.

## Cent dixième mise à jour, deux motos avec leurs pilotes et un rallye plein de surprises

### Ce qui change

**Zoomalou, le Frelon, moto sportive du mode course**

- Une sportive basse et agressive, avec un pilote en combinaison qui se couche sur le réservoir en ligne droite, se penche et pose le genou en virage.
- Elle tourne en s'inclinant, avec un petit temps pour basculer. Freiner la redresse. Genou au sol, un turbo se charge et part quand on la relève. Lâcher la direction la remet dans l'axe.
- Forte accélération, roue avant qui se lève, roue arrière qui s'allège au gros freinage. Un mur pris trop fort jette le pilote à terre, il repart au bout d'une seconde.

**Zoomalou, la Sauterelle, moto tout-terrain du rallye**

- Une motocross haute sur pattes, avec de longues suspensions et un pilote debout sur les cale-pieds.
- En l'air, les gaz lèvent l'avant, le frein le baisse et la direction couche la moto. Une réception dans la pente donne un petit élan, une réception de travers coûte de la vitesse, une très mauvaise fait tomber.
- Elle est fine et passe entre les arbres. Freiner juste avant une bosse puis remettre les gaz fait sauter plus haut.

**Zoomalou, le rallye**

- La piste se sépare parfois en deux, avec une coupe plus courte mais abîmée ou un simple tour d'obstacle.
- Des pontons de planches passent au dessus du vide. Beaucoup ont un trou au milieu et un bout relevé pour le sauter. Un panneau jaune les annonce. Chaque trajet a au moins un ponton.
- Des ravins, des fossés, des marches et des virages relevés s'ajoutent. Le tracé a moins de lignes droites.
- Sortir de la piste ralentit beaucoup moins. Couper un virage dans l'herbe est possible, sans être rentable.
- La mini carte montre les embranchements et les pontons.

### Mesuré

- Les quatre voitures de course de la version 109 roulent exactement pareil, 40 courses rejouées sur 40 donnent le même temps. Les quatre voitures de rallye aussi, au millimètre près, tant qu'une roue ne touche pas l'herbe.
- Pontons, 165 essais pris depuis le point de contrôle d'avant, à fond, sans un seul raté. En roulant à moins de 40 à l'heure, on peut tomber dans le trou.
- Robots en rallye, toutes les courses finies aux trois niveaux.
- 160 courses rejouées par le serveur, aucun écart.
- Couper tous les virages de 4 mètres dans l'herbe coûte encore 0,3 à 0,4 seconde sur un trajet, contre 3,5 avant dans la campagne.
- Au niveau Champion, le Frelon gagne 20 courses sur 80 à cinq véhicules.
- Un joueur simulé maladroit tombe avec la Sauterelle environ 0,6 fois par trajet en facile, 2 fois en moyen et 3 fois en très difficile.
- En course, ce même joueur est aussi rapide avec le Frelon qu'avec le Bolide aux difficultés 1 à 3, et 4 secondes plus lent aux difficultés 4 et 5, surtout à cause des chutes.

### Non vérifié

- Le bruit des moteurs des deux motos, réglé sans pouvoir l'écouter.
- La sensation en main, avec un vrai clavier et un vrai écran à 60 images par seconde. Les réglages viennent de joueurs simulés.
- Une partie à plusieurs vrais joueurs sur Render.

### Libertés prises

- Les noms Frelon et Sauterelle, et des marques inventées sur les motos. Le style s'inspire des sportives et des motocross du commerce, sans logo réel.
- Les chutes, avec une seconde d'arrêt. Les voitures n'en ont pas.
- Le turbo du genou au sol et le petit élan des bonnes réceptions.
- Les ravins, fossés, marches et virages relevés, en plus des pontons et des routes qui se séparent.
- Les robots prennent un peu moins souvent la moto que les voitures.

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- zoomalou/fichiers.json, modifié.
- zoomalou/zoom-bot.js, modifié.
- zoomalou/zoom-game.js, modifié.
- zoomalou/public/index.html, modifié.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/chemin.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/js/chemin3d.js, modifié.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/motos.js, nouveau.
- zoomalou/public/js/render.js, modifié.
- Rien à supprimer.

## Cent neuvième mise à jour, le mode course plus agréable à tenir, de vraies glisses, et Deadlight plus lisible

### Ce qui change

**Zoomalou, la tenue de route**

- Les quatre voitures de circuit tiennent nettement mieux la route et raclent moins vers l'extérieur.
- Le Bolide est la voiture qui colle à la route. La Libellule va le plus vite en ligne droite. Le Volt garde sa relance.
- Les chocs contre les murs sont doux dans toutes les courses. Les deux réglages des dégâts ont disparu du salon.

**Zoomalou, les glisses**

- Toucher le frein en braquant lance une vraie glisse sur les quatre voitures, sans casser l'élan. Avant, le frein ralentissait surtout la voiture.
- Pendant la glisse, braquer vers l'intérieur ouvre l'angle et resserre la courbe. Relâcher la direction remet la voiture droite et donne le turbo. Garder le frein appuyé finit par freiner pour de bon.
- Chaque voiture a son angle, environ 20 degrés pour le Bolide, 27 pour le Volt, 35 pour la Libellule et 45 pour la Toupie.
- La Toupie part aussi en glisse toute seule quand on garde le volant à fond, sauf dans l'élan d'un saut ou d'une figure. En braquant longtemps à l'opposé, elle bascule de l'autre côté sans perdre sa charge.
- Les roues avant contrebraquent à l'image pendant une glisse. Les robots de niveau moyen et au dessus savent glisser avec la Toupie.

**Zoomalou, la difficulté**

- En facile, route très large, longues courbes coulées, aucune épingle et très peu d'enchaînements.
- En moyen, des virages moitié plus larges qu'en version 108.
- En difficile, route plus fine, épingles et esses serrés qui s'enchaînent.

**Zoomalou, l'aspiration**

- Elle agit jusqu'à 42 mètres derrière une voiture, contre 17 avant. La pointe gagne jusqu'à 15 pour cent, contre 7 avant, et la reprise est bien plus forte.

**Zoomalou, l'affichage**

- Au dessus des sauts, la limite de la piste retenait la voiture sans être dessinée. C'est maintenant une paroi de lumière.
- Taper cette limite en l'air ailleurs sur le circuit fait apparaître une paroi de lumière un court instant.
- Le fond noir à la sortie des tubes venait du dessous de la route, dessiné en travers du trou. Il suit maintenant la courbe du tube.
- Aux embranchements, un mur était dessiné au milieu de la route avant le vrai début de la séparation. Il commence maintenant là où il arrête la voiture, avec un butoir jaune et noir.
- Les bouts de barrières et de route sont fermés, on ne voit plus au travers.

**Deadlight**

- Les sols sont bien plus sombres et leur grille colorée ou blanche devient discrète. Les blocs sont un peu assombris.
- Les motos et leurs pilotes sont plus lumineux. Un halo de leur couleur grandit avec la distance pour les repérer de loin.
- Les traînées sont plus denses, plus vives, et la brume les efface moins.

### Mesuré

- Un joueur simulé au clavier, avec du retard et sans finesse, touchait 7 à 12 murs par course en facile dans la version 108. Il en touche 2 à 3. En moyen il passe de 11 à 16 murs à 5 à 8. En très difficile il en touche encore 10 à 17, contre 13 à 17.
- Les quatre voitures se tiennent en une seconde environ sur un circuit moyen au niveau Champion.
- 32 courses de robots rejouées avec leurs commandes donnent le même temps. 108 courses de robots avec leur caractère, toutes terminées.
- Barrières vues et barrières touchées comparées tous les deux mètres sur 18 circuits. Les longues portions invisibles ont disparu, il reste un écart de deux mètres au tout début de certains embranchements.
- Parties complètes au navigateur en chrono et en contact avec 7 voitures. Huit des onze arènes de Deadlight regardées en jeu, dont quatre avant et après. Le rallye a été relancé et roule.

### Non vérifié

- Le ressenti au volant reste à juger en jouant, surtout l'angle de la Toupie et la force de l'aspiration.
- Trois arènes de Deadlight, les toits, l'usine et l'autoroute, utilisent le même sol mais n'ont pas été regardées.

### Libertés prises

- Les tracés changent, une même graine ne redonne pas le circuit de la version 108.
- Le réglage des chocs aléatoires a été retiré avec l'autre, il n'avait plus de sens.
- L'aspiration plus forte et les chocs doux valent aussi en rallye.
- Les textes d'aide, la description du Bolide et de la Toupie et celle de la difficulté ont été réécrits.

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- deadlight/public/js/bike.js, modifié.
- deadlight/public/js/scene.js, modifié.
- zoomalou/fichiers.json, modifié.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/piste.js, modifié.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/piste3d.js, modifié.
- zoomalou/public/js/rally.js, le fichier déjà envoyé à part, remis par sécurité.
- zoomalou/public/js/render.js, modifié.
- zoomalou/zoom-bot.js, modifié.
- Rien à supprimer.

## Cent huitième mise à jour, le mode course de Zoomalou refait en 3D avec du poids, et le rallye débloqué

### Ce qui change

**Le rallye qui ne démarrait pas**

- L'écran bloqué (pas de sol, pas de voiture, chrono vide, robots qui avancent sur le plan) a été reproduit à l'identique en laissant d'anciens zoomalou/public/js/render.js et zoomalou/public/game/car.js avec le reste de la version 107. Le site tournait donc avec un mélange d'anciens et de nouveaux fichiers. La version 107 complète fonctionne.
- Cette livraison reprend tous les fichiers de la version 107 en plus des nouveaux, pour remettre tout le monde d'accord.
- Le serveur compare maintenant les fichiers de Zoomalou à la liste zoomalou/fichiers.json. S'il en manque un ou s'il est resté ancien, un bandeau rouge en haut du jeu donne son nom.
- La page demande chaque script avec l'empreinte de la version, le navigateur ne peut plus en garder un ancien.
- Un circuit dessiné à la souris marche vraiment en rallye. La version 107 l'annonçait, mais le jeu passait encore par l'ancien générateur.

**Les circuits du mode course**

- Nouveau générateur en 3D, zoomalou/public/game/piste.js. La route est un ruban posé dans l'espace, assemblé bloc par bloc, toujours au hasard.
- Grands blocs. Looping, double looping, vrille, mur à la verticale, demi-tour la tête en bas, tremplin géant, virage très relevé, descente géante, tube et spirale. Chaque circuit a au moins une figure la tête en bas quand l'option est cochée et qu'il y a la place.
- Une ligne d'élan et une porte précèdent les blocs qui demandent de la vitesse.
- Virages plus serrés, pneus moins collants, chocs contre les murs plus coûteux.
- Le circuit dessiné reste possible en course, sans grands blocs.

**Le poids**

- La pesanteur tire toujours vers le bas. Au creux la voiture s'écrase et accroche plus, sur une crête elle s'allège et décolle.
- Dans un looping c'est l'élan qui tient la voiture. Trop lente, elle décroche, tombe et repart de la dernière porte.
- Dans les figures la route guide la voiture, il suffit de se placer et de garder le pied dedans.
- La caisse bouge sur ses suspensions, avec bruit, secousse, poussière et étincelles aux réceptions.

**L'image**

- Nouveau moteur d'image pour le mode course, zoomalou/public/js/piste3d.js et zoomalou/public/js/mondes.js. Route, structures, ciel, lumière et ombres refaits pour Mégapole, Volcan, Fonds marins, Néon, Usine et Fête foraine.
- Si l'ordinateur peine, la définition baisse par paliers pour rester fluide, sauf en qualité haute.

**Les robots**

- Nouvelle conduite pour les circuits. Trajectoire calculée sur toute la largeur, vitesse de virage selon le poids, élan gardé avant les figures, choix des voies, évitement des obstacles.
- Niveaux recalés. Sur un circuit moyen, environ 58 secondes pour le Pilote du dimanche, 44 pour l'Habitué, 38 pour le Champion, et une à deux secondes de moins pour le Prodige.
- Les quatre voitures sont rééquilibrées sur les nouveaux blocs, en circuit seulement.

### Mesuré

- Dernier passage, 432 courses de robots sur les trois premiers niveaux et les cinq longueurs, toutes terminées, et le même temps au centième quand on rejoue leurs commandes.
- Les quatre voitures se tiennent en environ une seconde sur un circuit moyen au niveau Champion.
- Les figures essayées sans toucher au volant, de 40 à 70 mètres par seconde, passent toutes. Un looping abordé à 22 mètres par seconde fait tomber la voiture.
- Rallye comparé à la version 107 sur 8 parcours, routes et temps identiques.
- Parties complètes dans le navigateur en chrono et en contact, jusqu'à 8 voitures, plus le replay et la caméra télé. Le rallye a été lancé et conduit dans les trois modes.
- Coût d'une image de Mégapole comparable à la version 107 sur la machine de test, sans carte graphique.

### Non vérifié

- La cause exacte du mélange de fichiers sur le site, dépôt incomplet ou autre.
- La fluidité sur un vrai ordinateur portable.
- Les sensations de conduite d'un humain au clavier.
- Une partie d'essence en circuit menée jusqu'au bout dans le navigateur.
- Une partie à plusieurs personnes réelles sur Render.

### Libertés prises

- Les circuits sont environ 40 pour cent plus longs qu'avant à réglage égal, pour laisser la place aux grands blocs.
- Les grands blocs ont chacun leur couleur, sur la route et sur le plan du circuit.
- Marques inventées sur les panneaux publicitaires.
- La route aide au placement dans les figures.
- L'option Zones sans gravité s'appelle maintenant Loopings et vrilles, puisque la pesanteur agit partout.
- Contrôle de mise à jour incomplète ajouté, avec son bandeau.

### Pour la prochaine livraison

- Lancer node zoomalou/empreintes.js avec le numéro de version juste avant de préparer le ZIP, dès qu'un fichier de Zoomalou change. Sinon le bandeau s'afficherait à tort.

### Ce qu'il faut déposer sur GitHub

- README.md, modifié.
- deadlight/public/js/bike.js, repris de la version 107, sans changement.
- zoomalou/empreintes.js, nouveau.
- zoomalou/fichiers.json, nouveau.
- zoomalou/public/assets/CREDITS.txt, repris de la version 107, sans changement.
- zoomalou/public/assets/nature/ecorces.webp, repris de la version 107, sans changement.
- zoomalou/public/assets/nature/feuilles.webp, repris de la version 107, sans changement.
- zoomalou/public/assets/nature/reliefs.webp, repris de la version 107, sans changement.
- zoomalou/public/assets/nature/sols.webp, repris de la version 107, sans changement.
- zoomalou/public/game/car.js, modifié.
- zoomalou/public/game/chemin.js, repris de la version 107, sans changement.
- zoomalou/public/game/piste.js, nouveau.
- zoomalou/public/game/rules.js, modifié.
- zoomalou/public/game/track.js, repris de la version 107, sans changement.
- zoomalou/public/index.html, modifié.
- zoomalou/public/js/chemin3d.js, repris de la version 107, sans changement.
- zoomalou/public/js/game.js, modifié.
- zoomalou/public/js/models.js, repris de la version 107, sans changement.
- zoomalou/public/js/mondes.js, nouveau.
- zoomalou/public/js/piste3d.js, nouveau.
- zoomalou/public/js/render.js, modifié.
- zoomalou/server.js, modifié.
- zoomalou/zoom-bot.js, modifié.
- zoomalou/zoom-game.js, modifié.
- Rien à supprimer.
