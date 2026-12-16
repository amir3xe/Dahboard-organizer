# NEJRI · Audit UX du dashboard organisateur

16 décembre 2026 · [Scénarios](SCENARIOS.md) · [Parcours](USER-FLOWS.md) · [Règles et arbitrages](COVERAGE.md) · [Inventaire d’Organizer.pdf](INVENTAIRE-ORGANISATEUR.md) · [Revue du 15 décembre](ECARTS-ORGANISATEUR.md)

**Je garderais l’architecture événement → course → SAS.** Le point faible apparaît quand l’organisateur vient de prendre une décision et cherche sa conséquence ailleurs. Une condition ajoutée au SAS arrive bien dans le dossier. Un report validé laisse en revanche l’ancien calendrier affiché et le message introuvable. La prochaine passe devrait rendre ces suites visibles avec les écrans existants.

## Cadre de la revue

Maquette par défaut de `/organisateur`, côté responsable. Les essais dans le navigateur portent sur le brouillon « 10 km de la Corniche » et l’édition « Les Foulées de la Casbah ». La lecture des écrans, des formulaires et de leurs destinations complète ces essais pour les 28 scénarios et les 23 rubriques du PDF. La variante de gestion séparée et le poste de travail des agents sont hors périmètre.

Le critère de réussite est simple. L’organisateur doit pouvoir trouver le départ du parcours, savoir sur qui il agit, anticiper l’effet de son choix puis retrouver le résultat. Une simulation locale suffit. Le mot « Bouton », les données fictives et les opérations simulées font partie du parti pris. Les observations de navigation proviennent d’une revue experte, sans séance avec des organisateurs.

## Ce que les essais montrent

| Parcours rejoué | Résultat observé | Amélioration à tester |
|---|---|---|
| **Corniche · Page publique → Programme visible → Compléter** | La vérification détecte l’absence de course. Le formulaire demande de choisir des courses, avec pour seul choix visible à cette étape l’affichage des parcours et ravitaillements. | Si le programme est vide, ouvrir « Ajouter une course » puis revenir à la vérification. Réserver le sélecteur au cas où des courses existent déjà. |
| **Corniche · Programme → création d’une course → Page publique** | Après saisie du nom et de la distance, la publication simulée aboutit. « Dates des courses » indique « Prêt » alors que le départ est vide. Après rechargement, la course et la publication simulée disparaissent. | Distinguer « à préciser » et « vérifié ». Pour un test sur plusieurs séances, prévoir une reprise de scénario ou indiquer la durée de la simulation. |
| **Casbah · Courses et SAS → SAS B → Conditions → Voir les dossiers** | Une preuve demandée uniquement au SAS B apparaît « À fournir » sur le participant 02. Le registre est filtré sur le bon SAS. Au retour navigateur, « Programme » remplace « Conditions ». | Conserver le sous-onglet et le périmètre au retour. Réutiliser ce lien direct pour les dossiers touchés par une modification de règle. |
| **Casbah · Pilotage → Dossiers à vérifier → Dossier financier** | Dans le jeu initial, le participant 02 est à vérifier, sans pièce demandée. Son paiement est en attente, son journal financier vide et son dossard nº 192 déjà remis. | Préparer un dossier dont la cause est lisible. Montrer la pièce ou le motif du contrôle, l’opération financière associée et la raison d’une éventuelle dérogation au retrait. |
| **Casbah · Programme → Préparation → Report** | La date du 24 mars 2027 et le message apparaissent au récapitulatif. Après validation, le badge « Report » apparaît. Pilotage affiche toujours le 12 décembre 2026 et Communication ne contient aucun brouillon. | Montrer la date précédente, la date proposée ou « à confirmer », les départs et retraits concernés. Ouvrir le message préparé avec les bons destinataires. |
| **Casbah · Jour J → Course B → SAS C → Simuler le départ** | Une fois la fenêtre fermée, le SAS affiche encore « Check-in ouvert » et propose à nouveau le départ. | Afficher un état daté, les effectifs à cet instant et une possibilité de correction. Rendre ce scénario accessible à toute course créée. |
| **Casbah · Récompenses → Suivre les attributions** | Depuis « Toutes les courses », la destination montre les deux bénéficiaires de la course B. La course C donne bien accès à ses bénéficiaires et à ses deux résultats. Le rang et le temps du participant 05 figurent aussi dans son dossier. | Conserver une synthèse de tous les lots à l’échelle de l’événement ou proposer le choix de la course avant le détail. Afficher le stock restant et les lots cumulés. |
| **Casbah · Pilotage → retirer le filtre Course B / SAS C** | La croix de l’en-tête renvoie à Programme. En passant par les filtres de Pilotage, on peut conserver la vue. | Donner aux deux gestes le même effet. Retirer le filtre doit garder l’écran de travail ouvert. |

### D’où viennent les incohérences

- **Données de démonstration.** La Casbah est affichée « Terminé » dans le portefeuille, le 12 décembre 2026. Ses trois départs sont datés du 12 juin 2027 dans la page publique. Le contrôle des dates signale l’écart comme facultatif. Les dossiers portent des statuts de paiement alors que le journal commence vide. Prévoir une édition cohérente par situation, puis des anomalies intentionnelles dont la cause peut être examinée. [Données initiales](../../../apps/organizer/src/workspace/wireframe-data.ts) · [Contrôles de publication](../../../apps/organizer/src/workspace/wireframe-publication-data.ts)
- **États indépendants.** La décision sur une pièce et la confirmation du dossier se règlent séparément. La publication simulée et le statut du portefeuille ont aussi deux sources. Montrer la relation entre ces états, qui doit trancher et ce qui reste à faire. [Justificatifs](../../../apps/organizer/src/workspace/wireframe-enrollment.tsx) · [Registre](../../../apps/organizer/src/workspace/event-wireframe.tsx) · [Page publique](../../../apps/organizer/src/workspace/wireframe-publication.tsx) · [Portefeuille](../../../apps/organizer/src/workspace/event-portfolio.tsx)
- **Suites de formulaires.** Annonce, ouverture, report, annulation et clôture suivent le même formulaire et conservent uniquement le nom de l’étape. Le départ simulé ferme la fenêtre. L’organisateur a besoin d’un résultat différent pour chaque décision, même fictif. [Préparation](../../../apps/organizer/src/workspace/wireframe-preparation.tsx) · [Jour J](../../../apps/organizer/src/workspace/wireframe-operations.tsx)

## Disposition, navigation et boutons

| Observation | Proposition |
|---|---|
| La barre de dix onglets tient à 1 436 px de largeur utile testée. À 1 276 px, « Jour J » est hors de la zone visible initiale. À 1 020 px, « Récompenses », « Équipe » et « Jour J » le sont. À 387 px, les sept derniers onglets commencent hors champ. Le défilement horizontal permet de les atteindre. | Tester une rangée courte avec accès direct à Vue d’ensemble, Courses et SAS, Inscriptions, Dossards et Jour J. Regrouper les autres destinations dans un menu identifiable à largeur réduite. Afficher le nom de la destination active. Vérifier que Page publique et Récompenses restent faciles à trouver. |
| L’affiche et le tracé donnent une identité à Programme. Sur la Casbah, la préparation commence vers 1 500 px de hauteur sur grand écran et 2 095 px sur mobile. Le report, l’ouverture et la duplication y sont regroupés en fin de page. | Garder cet espace pour le parcours. Remonter un accès au calendrier et aux décisions d’édition près du titre. Dans Pilotage, réduire la hauteur de l’affiche et présenter les tâches urgentes avant les chiffres secondaires. |
| Sur le registre, le titre, les sous-onglets et les filtres occupent une grande partie du premier écran. Avec un seul dossier à traiter, la liste occupe environ deux tiers de la largeur, la preuve se trouve sous les coordonnées. | Garder la liste large en consultation. En mode « À vérifier », élargir le dossier, placer la pièce et la décision en premier, puis offrir l’accès au dossier suivant. |
| La ligne d’une course rend le couple crayon / corbeille compréhensible. Sur le dossier, trois « Bouton » voisins servent à changer de départ, transférer et annuler. La croix évoque aussi la fermeture d’une fenêtre. | Conserver « Bouton », « Suivant », « Précédent », les titres d’étape et les destinations. Regrouper les actions par objet, isoler les actions destructives, montrer la cible dans le formulaire et réserver la place d’un libellé final réaliste. |
| L’en-tête change de place entre Vue d’ensemble et les autres onglets. Le SAS actif est parfois répété dans l’en-tête, les filtres et le bloc. | Stabiliser le point de départ des onglets. Afficher une seule sélection modifiable et répéter la portée dans la fenêtre de confirmation quand une erreur aurait des conséquences. |

Les mesures viennent du tableau de bord dans des cadres de navigateur de largeur variable. Elles décrivent la visibilité initiale, sans défilement. Les hauteurs dépendent du contenu de l’édition.

## Les 28 scénarios en regard de la maquette

« Relié » indique que la suite principale est visible. « Partiel » indique une décision ou une conséquence encore difficile à représenter. « Absent » désigne un parcours sans entrée dédiée repérée. « À arbitrer » signale une option produit ouverte dans les sources. Les variantes avancées restent détaillées dans le catalogue.

| Scénario | État | Couverture et prochaine question à résoudre |
|---|---|---|
| ORG-01 · Brouillon | Partiel | Nom, lieu, affiche et dates différables. Quelle préparation retrouve-t-on à la reprise, y compris les courses ajoutées ? |
| ORG-02 · Annonce anticipée | Partiel | L’annonce existe dans Préparation. La publication exige date, lieu et programme avec distances. Comment afficher un mois prévisionnel ou un programme à venir ? |
| ORG-03 · Édition suivante | Partiel | La copie reprend courses, SAS, règles, tarifs, matériel et récompenses. Montrer la série, le numéro, les réglages repris et les éléments à reconfirmer. |
| ORG-04 · Revendication | Absent | Rechercher une fiche déjà référencée, prouver sa qualité de responsable et suivre la reprise. |
| ORG-05 · Validation ou limite d’offre | Partiel | Dossier d’entrée et simulateur disponibles. Il manque le motif d’une restriction et le retour à la préparation après résolution. |
| FMT-01 · Plusieurs formats | Relié | Courses indépendantes, départ unique ou SAS, horaires et check-in. Ajouter une lecture commune des conflits de dates et de lieux. |
| FMT-02 · SAS réservé | Partiel | Accès, places, numéros et invitations existent. Où lire les places publiques restantes, la plage de performance visée et les numéros disponibles ? |
| FMT-03 · Parcours incomplet | Partiel | Saisie manuelle, visuel, GPX, profil, ravitaillements libres et barrières. Lors d’un import, montrer les valeurs remplacées et les données encore provisoires. Certification et preuve restent à placer. |
| FMT-04 · Héritage | Relié | Règles, exceptions, dispenses et pièces attendues arrivent au bon niveau. Prévoir l’effet d’une révision sur les dossiers déjà validés. |
| FMT-05 · Plusieurs étapes | À arbitrer | Le profil altimétrique existe. Une participation unique avec plusieurs étapes et classement cumulé reste une piste avancée. |
| INS-01 · Gratuit intégré | Partiel | Gratuité, quota, dates et registre existent. Montrer ce que voit le coureur quand l’accès ouvre. |
| INS-02 · Payant intégré | Partiel | Tarifs, périodes, paiements et remboursements sont représentés. Manquent le compte destinataire, sa disponibilité à l’ouverture et le prix applicable à l’instant choisi. |
| INS-03 · Externe | À arbitrer | Le lien se saisit. L’aperçu affiche le canal, sans destination vers le prestataire. |
| INS-04 · Hybride | À arbitrer | Le canal est configurable par course. Préciser qui possède chaque registre et quels effectifs entrent dans les totaux. |
| INS-05 · Invitations | Partiel | Réserve, invitation, payeur et rattachement au dossier existent. Relier places utilisées, invitations en cours et contrôles restant dus. |
| INS-06 · Accueil libre | À arbitrer | Aucune entrée dédiée pour une activité sans inscription. Distinguer aussi le cas d’un inscrit dispensé de dossard. |
| INS-07 · Changement de canal | Partiel | Canal modifiable. Avant validation, présenter les dossiers et paiements engagés ainsi que le futur responsable du suivi. |
| INS-08 · Ouverture par période | Partiel | Plusieurs périodes, quotas et liste d’attente existent. Donner une lecture par départ des états à venir, ouvert, complet, fermé et des places libérées. |
| OPS-01 · Retrait et présence | Relié | Remise dans Dossards et présence dans Jour J, avec compteurs distincts. Garder ce découpage. |
| OPS-02 · Plusieurs guichets | Partiel | Créneaux datés, périmètre, catégorie, mandataire, packs et couverture. Distinguer les personnes admissibles à plusieurs créneaux des quantités réellement prévues par lieu et par taille. |
| OPS-03 · Affectations | Partiel | Membres, accès, postes et contacts sont visibles côté organisateur. Signaler les conflits d’horaires entre missions et faciliter le remplacement. |
| OPS-04 · Chronométrage | Partiel | Points, passages, saisie, import simulé CSV/Excel et export. Situer la source prévue par course, le rapprochement des dossards inconnus et la validation avant diffusion. |
| VIE-01 · Révision | Partiel | Brouillon et version publiée consultables. Il manque un comparatif ciblé des modifications et des engagements touchés. |
| VIE-02 · Report | Partiel | La décision a un formulaire. Enchaîner calendrier avant/après, reprise des créneaux, message et historique. |
| VIE-03 · Annulation globale | Partiel | L’étape existe. Relier motif, arrêt des inscriptions, avis public et file de remboursements par payeur. |
| VIE-04 · Annulation locale | Absent | La suppression et le changement individuel existent. Prévoir l’annulation d’une seule course et le déplacement collectif d’un SAS avec maintien des traces. |
| VIE-05 · Changement individuel | Partiel | Le formulaire affiche les impacts et conserve les transactions. Préciser la nouvelle capacité, le sort du dossard remis et l’écart financier. Le changement de course reste à arbitrer. |
| VIE-06 · Clôture | Partiel | Classements, corrections, attribution, export et duplication existent. Il manque la validation, la version des résultats diffusée et la revue des opérations encore ouvertes. |

## Écarts restants avec les 23 rubriques du PDF

Le tableau regroupe les rubriques de l’[inventaire](INVENTAIRE-ORGANISATEUR.md). Les numéros renvoient à ses sections. Les variantes commerciales ou annotées du PDF restent des pistes à discuter.

| Rubriques | Déjà représenté | Blocs ou parcours encore absents de la maquette par défaut |
|---|---|---|
| 01–03 · Entrée et compte | Découverte, offres, simulateur, structure, justificatifs, profil privé | Annuaire public et assistance, suivi de vérification, pièces refusées, revendication, récupération du compte et préférences de langue. |
| 04–07 · Organisation | Coordonnées, choix initial d’offre, ajout de médias | Identité de facturation, banque et validation du compte, gestion de l’abonnement et du stockage, vitrine publique du club, galeries et audience. |
| 08–10 · Portefeuille, événement, calendrier | Agenda, alertes, statistiques, Pilotage, aperçu public, calendrier avec signal non bloquant à sept jours | Comparaison financière entre éditions, série, prévisions de dates, carte, bibliothèque de documents, prévisionnel par format et comparaison du calendrier en cas de report. |
| 11–12 · Courses et admissibilité | SAS, GPX, profil, ravitaillements, conditions héritées et pièces | Difficulté, certification, temps cibles, critères combinés, validité des justificatifs, modèles partagés et lecture de la pièce en grand. |
| 13–15 · Matériel, récompenses, accès | Articles et packs, arbre de ciblage, rangs et finishers, tarifs et réserves | Contrôle du matériel au check-in, stock par taille, critères d’âge et de sexe des catégories, lots cumulés, avantages partenaires, disponibilité des places et numéros. |
| 16–18 · Équipe, registre, dossier | Affectations, groupes, liste d’attente, recherche, preuves, paiements, mouvements individuels et résultats | Attribution des dossiers aux vérificateurs, conflit de traitement, validation en série avec bilan, suggestion de SAS, registre de numéros et historique daté des décisions. |
| 19–20 · Retraits et Jour J | Guichets, couverture, remises, présence, départs et chronométrage | Ciblage géographique, bénéficiaire réel du retrait, état des lieux et des postes en direct, refus et incidents horodatés. |
| 21 · Communication | Sélection depuis le registre, audiences par statut, aperçus e-mail, application, SMS, WhatsApp et simulations | Liaison au report et à l’annulation, coût par canal, échecs et relances. |
| 22 · Après-course | Classement, temps officiel et puce, dossier individuel, corrections et récompenses | Publication des résultats vérifiés, historique des versions et photos liées aux dossards. |
| 23 · Finances | Journal, réductions, remboursements et totaux par devise | Frais, commissions, solde, reversements, factures et relevés. Le « net » actuel correspond aux encaissements confirmés moins les remboursements confirmés. |

### Décisions produit à conserver ouvertes

Les règles R04 à R07 de la [matrice](COVERAGE.md) encadrent l’unicité d’une participation, les places réservées et le paiement public intégré. Le formulaire propose « Sur justificatif » parmi les modes d’encaissement. Il faut préciser à quel circuit cette option appartient avant de l’exposer à une inscription publique intégrée. Le statut des canaux externes et hybrides, le transfert entre personnes, la revente et le changement direct de course demandent également un arbitrage. La présence d’un contrôle dans la maquette ne valide aucune de ces options.

## Ordre de reprise proposé

| Priorité | Travail UX | Test de sortie |
|---|---|---|
| 1 · Rendre les parcours testables | Préparer des situations cohérentes, corriger les destinations vides, conserver le filtre et le sous-onglet, rendre Jour J trouvable à petite largeur. | Depuis un événement vide, créer une course et revenir à la publication. Depuis une alerte, examiner la cause, agir et revenir à la même liste avec son compteur à jour. |
| 2 · Relier l’ouverture aux engagements | Rassembler dans l’aperçu d’une course la fenêtre, le tarif, les places publiques et réservées, l’action accessible au coureur. Relier le dossier aux pièces, au règlement et au retrait. | Pour un SAS privé et un SAS public, expliquer qui peut s’inscrire, ce qu’il doit fournir et ce qu’il doit recevoir. |
| 3 · Traiter les changements | Réutiliser l’étape « Impacts » du changement individuel pour le report, l’annulation et la réaffectation. Reprendre les aperçus de Communication et les files de Finances. | Annuler une seule course, retrouver les destinataires et les remboursements, puis vérifier que l’autre course reste ouverte. |
| 4 · Finir le parcours | Montrer le départ enregistré, les incidents, la validation des résultats, les lots à revoir et la clôture. | Corriger un temps après attribution, retrouver le classement diffusé et préparer l’édition suivante avec les réglages choisis. |

Les sujets d’offre, de banque, de galerie et de facturation globale peuvent attendre cette revue du cœur organisateur. Le statut du compte nécessaire à une ouverture payante mérite déjà un emplacement dans le parcours.
