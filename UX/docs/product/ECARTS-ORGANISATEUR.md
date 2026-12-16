# NEJRI · Écarts entre la maquette organisateur et Organizer.pdf

Comparaison du 15 décembre 2026 · [Inventaire du PDF](INVENTAIRE-ORGANISATEUR.md) · [Scénarios NEJRI](SCENARIOS.md) · [Règles et arbitrages](COVERAGE.md)

**Le principal écart apparaît quand une décision prise dans un écran doit produire un effet visible dans un autre.** On peut créer un SAS, sélectionner des participants et organiser un retrait. On ne voit pas encore comment réserver ce SAS à certains coureurs, examiner leur preuve de niveau puis vérifier qu’ils ont tous un retrait prévu.

## Périmètre et méthode

Comparaison des écrans, formulaires, destinations des boutons et données affichées dans les sources locales de la maquette par défaut, avec le parcours « Devenir organisateur » examiné séparément. Les 23 rubriques correspondent à celles de l’inventaire. Les références courtes comme **CRS** renvoient aux identifiants du PDF. Les références de scénarios sont précédées du mot « scénario ».

- Une simulation ou un bouton générique suffit si sa destination et la suite de l’action sont représentées. Aucun paiement, envoi, calcul ou enregistrement réel n’est exigé.
- Un intitulé seul donne un point d’entrée. Par exemple, « Par période » existe dans la tarification, mais on ne peut pas montrer le prix applicable à chacune de deux périodes.
- Les éléments trouvés uniquement dans le [mode de gestion séparé](#gestion) sont signalés plus bas. L’interface de travail des agents est exclue.
- Les annotations du PDF sont des hypothèses. Les écarts ne constituent pas une liste d’obligations. Cette revue statique ne vérifie ni le rendu dans le navigateur ni la persistance.

## Où les parcours s’interrompent

| Scénario NEJRI | Jusqu’où va la maquette | Première question sans réponse visible |
|---|---|---|
| FMT-02 et INS-05 · Réserver 20 places élites | Courses et SAS → Ajouter un SAS → départ et capacité. Inscriptions → Ajouter un participant → SAS et dossard. | Comment garder 20 places hors de la vente publique, réserver les numéros 1 à 20 et suivre les invitations acceptées ? |
| FMT-04 · Exiger une performance uniquement pour ce SAS | Courses et SAS → Conditions et quotas → champ libre au niveau course. Inscriptions → Dossier → À vérifier ou Confirmé. | Où préciser l’exception du SAS, puis examiner et accepter la preuve correspondante ? |
| INS-02 et INS-08 · Ouvrir deux périodes payantes | La course possède des dates, un montant et le choix « Par période ». | Où relier prix, dates, quotas, mode d’encaissement et compte destinataire pour chacune des périodes ? |
| OPS-02 · Organiser deux lieux de remise | Dossards → Répartition des guichets → créneau lié à une course ou à un SAS. | Quels participants n’ont aucun retrait possible et combien de packs faut-il préparer dans chaque lieu ? |
| VIE-01 · Modifier un événement en ligne | Vue d’ensemble → modifier l’événement ou préparer une annonce. | Que lit encore le public pendant la modification et qu’est-ce qui changera après validation ? |
| VIE-02 et VIE-03 · Reporter ou annuler | Préparation → Report ou Annulation → date, destinataires, message et récapitulatif. | Quels départs et créneaux changent, qui sera prévenu et quels dossiers doivent être remboursés par qui ? |
| VIE-06 · Clore l’édition | Jour J → Résultats → saisie, import, correction et export. La duplication existe dans la vue d’ensemble. | Où vérifier la version publiée, retrouver les résultats individuels et solder l’édition avant la suivante ? |

## Comparaison des 23 rubriques

### Entrée dans le service et organisation

| Réf. | Déjà matérialisé | Écart avec la planche |
|---|---|---|
| 01 · PUB | Vitrine, présentation des fonctions, offres et accès au dossier. | Annuaire public filtrable et partage des fiches, aide, FAQ, contact structuré, choix de langue, textes et préférences de confidentialité. Le référencement est une mention sans traduction UX obligatoire. |
| 02 · SIM | Quatre formules fictives, scénarios, volumes, prix du dossard, part des paiements en ligne, frais et net. | Le PDF compare cinq offres et cumule plusieurs formats, paliers, canaux de paiement, messagerie et stockage dans une estimation. Les barèmes sont à arbitrer. |
| 03 · CPT | Dossier fictif avec responsable, structure, justificatifs et récapitulatif. Profil privé modifiable. | Identifiants, récupération et sécurité, vérification e-mail, revendication d’une structure existante, suivi des validations et reprise des pièces refusées. |
| 04 · BNQ | Identité et coordonnées de l’organisation. | Aucun parcours bancaire repéré pour le bénéficiaire, le RIB/RIP, les justificatifs, leur validation et le choix du compte de reversement. |
| 05 · ABO | Choix d’une formule avant l’entrée dans l’espace. | Aucun espace de gestion du plan actif, de ses limites, de l’achat, de l’échéance, du changement d’offre et de la résiliation. |
| 06 · STO | Ajout d’images depuis les formulaires. | Aucune gestion visible de la capacité, de la consommation par galerie, de l’espace supplémentaire ou de sa durée. |
| 07 · PRO | Mon profil regroupe l’avatar du responsable, ses coordonnées, le nom de l’organisation et son siège. | Il manque la page destinée au public avec identité visuelle, présentation, contacts synchronisés, événements, galerie, audience, aperçu et publication. |

### Préparer et publier un événement

| Réf. | Déjà matérialisé | Écart avec la planche |
|---|---|---|
| 08 · PIL | Prochain événement, agenda, alertes avec liens, recherche, filtres du portefeuille et statistiques de participation. | Manquent les actions de mise en route du compte, les limites du plan, le net et le remplissage par rapport aux quotas, la charge de validation et une synthèse en direct le jour J. |
| 09 · EVT | Brouillon, identité, lieu simplifié, calendrier, affiche, programme, suivi, étapes simulées et duplication. | Pas de comparaison public/brouillon. Série, numéro d’édition, type de pratique, carte, infos pratiques, contacts, galerie, documents communs et prévisionnel par format restent à matérialiser. |
| 10 · CAL | Mois navigables, dates différables, événement sur plusieurs jours, ouverture, check-in, horaires de course et alerte non bloquante par envergure. | Le PDF distingue événements personnels, officiels et prévisions. Le report y compare ancien et nouveau calendrier course par course. La fenêtre de sept jours de NEJRI diffère des trois semaines illustratives du PDF. |
| 11 · CRS | Plusieurs courses et SAS, médias, GPX, altimétrie, départ, arrivée, créneaux, capacité et horaires. | Terrain, difficulté, certification, ravitaillements et barrières horaires. Pour un SAS, accès privé, invitations, chronos cibles, conditions héritées ou spécifiques et tarif. Le PDF évoque les étapes sans détailler leur création. |
| 12 · ADM | Champ libre « Conditions » par course et statut du dossier. | Définition des règles communes et exceptions, âge et mineurs, sexe, résidence, documents à accepter ou à rendre, durée de validité, performances combinées, contrôle automatique ou manuel et participation sans dossard. |
| 13 · MAT | Stock d’une récompense et quantité de dossards prévue au guichet. | Aucun inventaire du matériel obligatoire, fourni ou à remettre. Pas de lien entre équipement, bénéficiaires, tailles à préparer et composition des packs. |
| 14 · REC | Arbre de ciblage, aperçu, visuel, stock, lot, prime, inscrits, finishers, rangs et classement par sexe. | La catégorie se définit par son nom. Il manque ses critères d’âge et de sexe, les variantes linguistiques, les réductions partenaires avec validité et la lecture consolidée des lots cumulés par rang. |
| 15 · ACC | Canaux intégré, externe et hybride, lien, tarif en DZD, quota, fenêtre d’inscription, options « Par période » et « Sur invitation », ajout manuel. | Plusieurs fenêtres tarifées, prix et réserves par niveau, numéros bloqués, attribution et suivi des invitations, devises, moyens et responsable de l’encaissement. Les transferts entre coureurs sont un sujet distinct à arbitrer. |

### Gérer les inscriptions et les opérations

| Réf. | Déjà matérialisé | Écart avec la planche |
|---|---|---|
| 16 · EQU | Côté organisateur, postes, demandes, missions, affectations, habilitations et état des accès par événement. | Invitations groupées, suspension puis réactivation d’un accès, contrôle du quota de l’offre et distinction entre personnes affectées et connectées. |
| 17 · INS | Registre par événement, filtres, files dossiers et paiements, ajout, import, export et sélection groupée. | Vue consolidée des encaissements et files de validation, recherche par téléphone ou e-mail, personne chargée du dossier, dossiers verrouillés et validation rapide en série. |
| 18 · DOS | Identité simplifiée, dossard saisi, course, SAS, catégorie, statuts et historique sommaire. | Coordonnées, urgence, taille, examen par pièce, proposition de SAS, disponibilité et verrouillage des numéros, détail du paiement, historique daté et résultat individuel. |
| 19 · RET | Matrice guichets × départs, sélection événement/course/SAS, adresse, heures, consigne, dossards prévus et liste des remises. | Le formulaire saisit des heures sans date. Il manque le ciblage combiné, les quantités par article, le décompte des personnes sans créneau et les règles de retrait par un tiers. Une case vide dans la matrice ne prouve pas qu’un inscrit soit sans solution. |
| 20 · JOU | États des départs, personnes présentes, retraits, contacts par départ et résultats. | Côté organisateur, il manque une synthèse par lieu et par SAS des attendus, passages, agents connectés et incidents horodatés. |
| 21 · COM | Notifications reçues par l’organisateur, option de contact groupé et message lié à une étape du calendrier. | Pas de parcours complet d’envoi autonome avec aperçus par canal, audience joignable, coûts et suivi. Le report et l’annulation partagent le même formulaire. Le PDF propose en marge le suivi des remboursements. |
| 22 · RES | Classement par course, rang, participant, catégorie, temps, correction, import et export simulés. | Temps officiel et temps puce distincts, classement détaillé, lien retour vers le dossier, publication et photos rattachées au dossard. |
| 23 · FAC | Simulateur avant inscription de l’organisation et statut du paiement par participant dans le dashboard. | Aucune chaîne reliant les encaissements réels de l’édition aux commissions, reversements, crédits, factures, remboursements et exports comptables. |

<a id="gestion"></a>
## Ce qui existe déjà dans le mode de gestion séparé

Le [routage du dashboard](../../../apps/organizer/src/workspace/dashboard.tsx) distingue la maquette ouverte par défaut de la variante accessible via `/organisateur?mode=gestion`. Ces éléments constituent des références internes utiles. Les données et les chemins d’accès des deux versions diffèrent.

| Parcours | Éléments déjà esquissés dans cette variante |
|---|---|
| [Création](../../../apps/organizer/src/workspace/create-event.tsx) et [publication](../../../apps/organizer/src/workspace/event-header.tsx) | Aperçu de l’annonce, enregistrement du brouillon et publication avant l’ouverture des inscriptions. |
| [Règles](../../../apps/organizer/src/workspace/rules.tsx) | Tarif, capacité et places réservées avec valeurs héritées et exceptions événement → course → SAS. Cela ne couvre pas la réservation nominative de dossards. |
| [Validation](../../../apps/organizer/src/workspace/registrations.tsx) | Justificatif fictif, contrôle manuel, motif de refus, historique et lecture seule lorsqu’un autre onglet traite le dossier. |
| [Retrait](../../../apps/organizer/src/workspace/pickups.tsx) | Localisation, autorisation d’un mandataire et contrôle des pièces d’identité. |
| [Statistiques](../../../apps/organizer/src/workspace/portfolio.tsx) | Ventilation par statut et remplissage par course. |

## Ce que la maquette apporte déjà au-delà du PDF

- Le [calendrier](../../../apps/organizer/src/workspace/wireframe-calendar.tsx) prend en compte l’envergure et laisse continuer malgré le signal. Le PDF ne fixe pas cette règle de comparaison.
- Les [récompenses](../../../apps/organizer/src/workspace/wireframe-rewards.tsx) associent un arbre de sélection, une prévisualisation immédiate et le stock. Ce principe de sélection pourrait aussi servir à répartir les packs.
- La [répartition des guichets](../../../apps/organizer/src/workspace/wireframe-operations.tsx) rend les liens entre points de retrait et départs directement manipulables.
- La [préparation](../../../apps/organizer/src/workspace/wireframe-preparation.tsx) prévoit la duplication d’une édition et un mode d’inscription hybride par course. La planche décrit surtout les options intégrée et externe.

## Ordre de travail proposé pour la maquette

1. **Relier Courses et SAS à Inscriptions.** Tester un SAS privé avec une condition héritée, une exception, des numéros réservés et un dossier en attente de preuve. Réutiliser les formulaires par étapes et le récapitulatif.
2. **Relier Inscriptions à Dossards.** Montrer le contenu d’un pack, son public, la quantité par lieu et les inscrits qui restent sans solution de retrait.
3. **Relier le brouillon à la page publique.** Distinguer profil du responsable et vitrine de l’organisation. Prévisualiser l’événement et les différences avec la version publiée.
4. **Distinguer le report de l’annulation.** Montrer les impacts par course, les messages et les dossiers financiers à traiter. L’automatisation des remboursements reste à arbitrer.
5. **Compléter le compte organisateur et les finances.** Rassembler vérification, offre, stockage et banque au niveau organisation. Relier le bilan de chaque édition au relevé global.

Ces priorités visent à tester les parcours dans la maquette. Les tarifs du PDF, les échanges de dossards entre coureurs et la dispense de vérification sur invitation demandent une décision produit distincte. Sur ce dernier point, le scénario INS-05 de NEJRI exclut qu’une invitation dispense automatiquement des contrôles.

## Autres écrans examinés

- [Découverte et dossier organisateur](../../../apps/organizer/src/app/devenir-organisateur/journey.tsx), [simulateur](../../../apps/organizer/src/app/devenir-organisateur/simulator.tsx) et [profil privé](../../../apps/organizer/src/workspace/organizer-profile.tsx).
- [Accueil et statistiques](../../../apps/organizer/src/workspace/dashboard-home.tsx), [portefeuille](../../../apps/organizer/src/workspace/event-portfolio.tsx) et [notifications](../../../apps/organizer/src/workspace/notifications.tsx).
- [Événement et registre](../../../apps/organizer/src/workspace/event-wireframe.tsx), [formulaires](../../../apps/organizer/src/workspace/wireframe-forms.tsx), [vue d’ensemble](../../../apps/organizer/src/workspace/wireframe-overview.tsx) et [affectations côté organisateur](../../../apps/organizer/src/workspace/wireframe-staff.tsx).
