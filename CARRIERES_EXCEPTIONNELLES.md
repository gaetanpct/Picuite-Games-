# Carrières exceptionnelles actuellement dans le jeu

Récapitulatif tiré du code, mis à jour le 14 décembre 2026 avec les dix carrières exceptionnelles de la dernière mise à jour. Les probabilités sont celles du code (réussite, issue neutre, échec). Le jeu n'a pas de liste officielle de « carrières exceptionnelles », alors ce document regroupe tout ce qui sort de l'ordinaire, les voies très rares, les grandes ascensions, la célébrité, l'illégal et les métiers délirants.

## Les cinq voies très rares (lib/parcours.js)

Chaque étape est un choix de vie proposé seulement si l'étape précédente est réussie, hors prison et hors études. Un échec peut faire redescendre d'une marche.

| Voie | Étapes dans l'ordre | Première étape, âge et chance | Sommet |
|---|---|---|---|
| Secte | Fonder une petite secte (500 euros), recruter des centaines de fidèles, bâtir un grand temple (30 000 euros), se proclamer prophète, accomplir un miracle devant les caméras, réaliser l'ascension finale | 24 à 75 ans, 55 pour cent | Dieu, ne vieillit plus et bénit ou éprouve chaque année un autre joueur (22 pour cent de réussite à la dernière marche) |
| Politique | S'engager dans un parti, se présenter à la mairie, devenir député, entrer au gouvernement, briguer la présidence | 18 à 65 ans, 60 pour cent | Président de la République (16 pour cent à la dernière marche) |
| Espace | Candidater à l'agence spatiale, suivre l'entraînement, partir en orbite, poser le pied sur Mars | 22 à 42 ans, 40 pour cent | Premier pas sur Mars et 1,5 million d'euros (30 pour cent) |
| Recherche | Se lancer dans une recherche folle, publier une découverte, déposer un brevet, recevoir le Nobel | 22 à 70 ans, 55 pour cent | Prix Nobel et un million d'euros (15 pour cent) |
| Royauté | Rencontrer l'héritier d'une famille royale (célibataire seulement), l'épouser, monter sur le trône | 18 à 50 ans, 50 pour cent | Souverain, de 2 à 6 millions par an (25 pour cent) |

Les voies Secte, Espace et Royauté sont marquées loufoques et dépendent du réglage de loufoquerie, figé à 1,5 aujourd'hui.

## Les parcours de gloire en boule de neige (lib/choices/30_extremes_parcours.js)

| Parcours | Marches | Accès classique |
|---|---|---|
| Sport | Section sport-études, repéré par un centre de formation, contrat professionnel, vedette de son sport | Intérêt pour le sport et bonne forme dès l'adolescence |
| Cinéma | Courts métrages dans le garage, petit festival, un producteur te remarque, rôle principal, star mondiale | Intérêt pour l'écran et créativité |
| Musique | Groupe dans le garage, premiers concerts, signer chez un label, sortir un tube, remplir les stades | Intérêt pour la musique et créativité |

Autres accès. Les rêves de gloire proposés à tous (casting, mannequinat, tests de sport pro, concours de grande école, élection locale, stand-up) avec un verdict selon les vraies statistiques, les vocations tirées au hasard, et des raccourcis risqués et coûteux pour devenir star ou sportif d'élite plus vite. Les métiers de scène et de sport ne sont pas proposés avant 18 ans sans vocation ou parcours engagé (lib/jobs.js).

## L'empire d'entreprise (lib/choices/30_extremes_parcours.js)

Bâtir un empire (à partir de 22 ans, 25 000 euros disponibles et 40 000 de fortune, coût 20 000, 35 pour cent de décollage), puis passer à l'échelle nationale, rachats en série et entrée en bourse, conquête du marché mondial, et enfin devenir la première entreprise du monde (28 pour cent à la dernière marche). Chaque marche peut faire vaciller l'empire. Le choix voisin Pari à effet de levier peut rapporter jusqu'à 900 millions ou laisser jusqu'à 80 millions de dettes.

## L'illégal (lib/justice.js, lib/choices/30_extremes_parcours.js, lib/choices/40_options_professionnelles.js)

| Étape | Accès |
|---|---|
| Métier Milieu ou Piratage informatique | Thèmes adultes activés et casier judiciaire ou honnêteté sous 40 |
| Rejoindre une organisation criminelle | Choix de vie de 18 à 60 ans, favorisé chez les personnages peu honnêtes et modestes |
| Grades de recrue à bras droit | Montée par les choix de l'onglet Professionnel et de vie dans la mafia |
| Parrain | Au grade 4 ou plus, choix de prendre la place du vieux parrain |
| Parrain des ports, Chef de réseau international, Roi mondial de la drogue | Trois marches de cartel à partir de 28 ans, réservées au parrain. Réussite 48, 42 puis 36 pour cent. Gains énormes, et l'échec donne de 24 à 36 ans de prison et 85 pour cent de la fortune perdue |

Il existe aussi un choix pour quitter la mafia, avec un départ en paix ou une facture lourde.

## Les métiers de grande fortune (lib/tracks_more.js)

Réservés à une fortune minimale, conseils d'administration (300 000 euros, dès 30 ans), mécénat et fondations (600 000 euros, dès 35 ans), diplomatie et réceptions (900 000 euros, dès 35 ans), conseil auprès de personnalités (500 000 euros, métier délirant).

## Les métiers délirants (marqueur lunar)

Testeur de matelas, chasseur de fantômes, dresseur de licornes, sculpteur de beurre (métier de passion), communication avec les animaux, crieur public, testeur de toboggans, médium de télévision, conseil auprès de personnalités. Ils ne sont proposés que si la loufoquerie n'est pas à zéro, et deviennent plus fréquents quand elle est haute.

## Les métiers adultes (marqueur mature, thèmes adultes activés)

Cabaret et strip-tease, contenu pour adultes en ligne (jusqu'à « reine ou roi de la plateforme »), jeux et casinos, vie nocturne, photographe de people, vente peu scrupuleuse, recouvrement de dettes, chasseur de primes (courage 55 au moins).

## Les sommets des métiers classiques

Certaines carrières sérieuses ont un sommet spectaculaire, accessible avec le bon diplôme à chaque échelon (champ gate). Professeur de médecine, star du barreau, licorne de la tech, golden boy, prix Nobel de la tarte (recherche), inventeur célèbre, patron de presse, préfet, commandant de mission lunaire (astronaute, master puis doctorat), bâtisseur de monuments (architecte), légende vivante (sport professionnel, forme 60 au moins).

## Les dix carrières exceptionnelles de la grande mise à jour (lib/tracks_exceptionnelles.js)

Chacune compte cinq échelons et six scènes à deux choix qui reviennent de temps en temps tant qu'on exerce le métier (lib/content/60_carrieres_exceptionnelles.js). Les scènes de métiers marqués thèmes adultes ne sortent que si ce réglage est actif. La plateforme d'abonnements s'appelle OnlyFanz dans le jeu, un jeu de mots qui rappelle le vrai nom.

| Carrière | Âge minimum | Échelons et salaire annuel net | Particularités |
|---|---|---|---|
| 🎬 Cinéma et théâtre | 16 | Figurant (9 000 €), Second rôle (26 000 €), Acteur confirmé (80 000 €), Tête d'affiche (300 000 €), Légende du cinéma (900 000 €) | revenus variables, métier de passion |
| 📲 Créateur de contenu adulte | 18 | Créateur débutant sur OnlyFanz (8 000 €), Créateur régulier (30 000 €), Créateur à succès (110 000 €), Star de la plateforme (400 000 €), Empire numérique (1 200 000 €) | thèmes adultes, fin de carrière à 52 ans, revenus variables |
| 💰 Braquages | 18 | Guetteur (12 000 €), Perceur de coffres (45 000 €), Cerveau de braquages (140 000 €), Maître des fourgons blindés (400 000 €), Légende des casses (1 200 000 €) | illégal, thèmes adultes, danger 2, fin de carrière à 60 ans, revenus variables |
| 🏎️ Sport automobile | 16 | Pilote de karting (7 000 €), Pilote de promotion (30 000 €), Pilote de grand tourisme (110 000 €), Pilote de Formule 1 (500 000 €), Champion du monde (2 500 000 €) | danger 2, fin de carrière à 46 ans, sport au moins 50, revenus variables, métier de passion |
| ♠️ Poker professionnel | 18 | Joueur de club (6 000 €), Régulier des tournois (25 000 €), Pro de la table (90 000 €), Finaliste du grand tournoi (350 000 €), Légende du feutre (1 500 000 €) | revenus variables |
| 🎮 Streaming et e-sport | 15 | Streamer de chambre (5 000 €), Streamer établi (28 000 €), Vedette de la plateforme (120 000 €), Star de l'e-sport (450 000 €), Icône du jeu vidéo (1 500 000 €) | fin de carrière à 48 ans, revenus variables, métier de passion |
| 🖼️ Faux et contrefaçons d'art | 20 | Copiste (14 000 €), Faussaire d'atelier (38 000 €), Maître faussaire (110 000 €), Faussaire des musées (320 000 €), Légende du faux (900 000 €) | illégal, thèmes adultes, revenus variables |
| 🪖 Mercenariat | 21 | Recrue d'une compagnie privée (24 000 €), Soldat de fortune (55 000 €), Chef de section (120 000 €), Commandant de compagnie (300 000 €), Légende des terrains chauds (700 000 €) | illégal, thèmes adultes, danger 2, fin de carrière à 52 ans, courage au moins 50, revenus variables |
| 🤸 Cascades et effets spéciaux | 18 | Doublure (14 000 €), Cascadeur (35 000 €), Coordinateur de cascades (90 000 €), Chef cascadeur de superproductions (220 000 €), Légende du risque (500 000 €) | danger 2, fin de carrière à 56 ans, sport au moins 45, revenus variables |
| 🤿 Archéologie sous-marine | 20 | Plongeur de fouilles (18 000 €), Archéologue sous-marin (40 000 €), Chasseur d'épaves (95 000 €), Découvreur de trésors (300 000 €), Légende des abysses (1 000 000 €) | danger 1, revenus variables, métier de passion |

Les salaires viennent du code. Les scènes ont chacune une issue brillante, une issue moyenne et parfois un échec lourd (prison, blessure, ruine). Un test de simulation a vérifié que chaque carrière se déroule sans erreur et que ses scènes sortent bien.
