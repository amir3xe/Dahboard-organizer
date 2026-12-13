# Créer un événement NEJRI · Couverture et arbitrages

Cette matrice relie le [catalogue de scénarios](SCENARIOS.md) aux [parcours Mermaid](USER-FLOWS.md). **C** signifie compatible avec les règles établies, **H** désigne une hypothèse à valider et **X** une incompatibilité dans le périmètre indiqué. Les cas mixtes détaillent la limite dans la matrice. La compatibilité qualifie la logique métier. Les priorités ci-dessous sont reprises des spécifications lorsqu’elles sont explicites.

## Sources et niveau de preuve

| Code | Source et usage |
| --- | --- |
| S1 | [Spécification produit v1.3](specs.md) · référence pour les concepts, rôles, états et règles structurantes. |
| S2 | [Spécification détaillée](detailed_specs.md) · règle opérationnelle et précisions. Les passages marqués « à confirmer » restent ouverts. |
| S3 | [User stories V1 historiques](user-stories.md), issues du commit indiqué dans le [guide UX](../../README.md) · témoin d’intention, notamment pour la redirection et les exclusions V1. En cas d’écart, S1 et S2 priment. |
| S4 | [Raffinement UX organisateur](raffinement-ux-organisateur.md) · décisions de périmètre de la discussion produit, dont Dossards, Jour J et Staff. Les comportements précis à concevoir restent des hypothèses. |
| S5 | [Registre Stitch](../../Nejri-UX-Registre-Stitch.md) et [contrôle de publication de la maquette](../../../apps/organizer/src/workspace/event-publication.ts) · repères sur les parcours explorés et le comportement actuel. |

Les parcours extrapolent à partir de ces sources pour tester la réalité métier. Le moyen de paiement des anciennes stories et les règles de modération qu’elles envisagent ne font pas foi pour la version actuelle. Le comportement de la maquette sur l’affiche, les distances ou la wilaya alimente H01 et H02.

## Règles de référence

| ID | Règle et conséquence | Source |
| --- | --- | --- |
| R01 | Une organisation a un responsable. Les droits du responsable, des agents et du superadmin sont distincts. Le superadmin peut référencer une présence non revendiquée. Le futur responsable la revendique après vérification. | S1 §§6.1–6.3 et §10, règles 13 et 22–23. S2 §§7.1–7.2. |
| R02 | Une édition peut être autonome ou rattachée à une série. Une nouvelle édition peut réutiliser des paramètres modifiables. Suivre une édition d’une série entraîne le suivi de ses prochaines éditions. | S1 §9.4 et §10, règles 27–28. S2 §8.1. |
| R03 | L’événement peut être en brouillon, publié ou annulé. Une modification importante se prépare avant diffusion pour préserver la version visible. La date de l’événement peut être officielle, prévue dans une plage ou exprimée en mois. Les inscriptions ont leurs propres périodes et conditions. | S1 §10 règle 24, §11. S2 §§8.2 et 8.7. |
| R04 | Une inscription associe un coureur et une course. Un coureur ne participe qu’à une course du même événement. Les quotas, catégories et conditions s’appliquent. Un dossard actif est unique dans son périmètre. | S1 §10, règles 1, 2, 11 et 12. S2 §16.7. |
| R05 | Le réglage le plus précis prime dans la pyramide événement → course → SAS pour les paramètres concernés. Le SAS privé est inaccessible en sélection directe. Le responsable peut réaffecter un coureur à un autre SAS. La portée tarifaire exacte reste à arbitrer. | S1 §9.3. S2 §§8.5–8.8, 8.12 et 9.3. |
| R06 | Les places réservées font partie du total et réduisent la capacité publique. Les numéros de dossard réservés sont un paramètre distinct. Le système détermine le besoin de vérification humaine à partir des conditions et des preuves. | S2 §§8.7, 8.10 et 9.4. |
| R07 | SATIM est le seul paiement public intégré du coureur. Le paiement va directement à l’organisation. Une invitation suit le parcours normal, avec paiement SATIM ou prise en charge. Un responsable ou superadmin peut créer une inscription manuelle pour un cas particulier. | S1 §§9.3, 9.7 et §10, règles 3–8. S2 §§7.4 et 9.6–9.8. |
| R08 | Le parcours peut être saisi manuellement, importé par GPX ou combiné. Déclarer une certification implique de fournir sa preuve. | S2 §8.4. S4 « Concevoir aussi pour les données partielles ». |
| R09 | Une session de retrait décrit une ou plusieurs périodes, un lieu et la population concernée. Le matériel fourni par l’organisateur se répercute sur les retraits. La remise se suit dans Dossards et le check-in au départ dans Jour J. | S1 §9.5. S2 §§8.11, 8.14 et 10.1–10.2. S4 « Où l’organisateur travaille ». |
| R10 | Le responsable affecte les agents aux événements. Un agent peut en couvrir plusieurs et compte comme une personne. Il agit selon ses habilitations dans ses affectations. L’offre détermine les limites d’événements, d’agents et de fonctionnalités. | S1 §§6.1–6.2, 9.8 et §10 règle 13. S2 §§7.6, 10.3 et 13.5. |
| R11 | Les résultats peuvent être saisis, importés par modèle Excel ou par MYLAPS (P1). Ils sont vérifiés avant publication. Jour J regroupe check-in au départ, actions de départ, résultats, export et accès aux contacts dans la direction UX. | S1 §9.6. S2 §§11.1–11.3. S4 « Où l’organisateur travaille ». |
| R12 | Le report modifie le calendrier en conservant l’historique, avec information des abonnés. L’annulation de l’événement a un motif visible. Les remboursements sont à la charge de l’organisation et suivent le résultat réel du traitement. Les exceptions manuelles relèvent de personnes autorisées. | S1 §§9.7, 9.9, 10 règles 20–25 et 11. S2 §§8.2 et 9.8. |
| R13 | Les actions sensibles sont traçables. La clôture d’une course est prévue, la publication des résultats suit son propre cycle et la réutilisation de paramètres vise une nouvelle édition. | S1 §§9.4 et 10 règle 14. S2 §§8.1, 8.3 et 11.1–11.3. |

## Troncs communs et divergences par famille

| Famille | Tronc commun | Variantes qui changent le parcours | Point de convergence |
| --- | --- | --- | --- |
| A · Prise en main | Identifier l’édition, l’organisation et le droit d’agir. Reprendre le travail enregistré. | Nouveau brouillon, série, duplication, revendication, validation ou limite commerciale. | Édition de travail avec les actions accessibles et les validations attendues. |
| B · Structure | Identifier la course et les règles qui s’appliquent. | Départ unique, SAS publics ou privés, critères et preuves, tracé provisoire, épreuve multi-étapes. | Configuration relue par course, avec les données et règles effectivement appliquées. |
| C · Participation | Choisir comment rejoindre une course et vérifier chaque action publique. | Intégré gratuit ou payant, externe, hybride, accès libre, invitations ou saisie manuelle. Périodes, quota et changement de canal. | Information exposée par course et identité du gestionnaire de chaque dossier. |
| D · Opérations | Relier personnes, postes, créneaux, lieu et périmètre. | Retrait commun ou ciblé, postes vacants, affectations multiples, choix de la source des résultats. | État des préparatifs pour la prochaine opération, avec action cible, lieu et personnes concernés. |
| E · Cycle de vie | Évaluer la portée du changement et les engagements déjà pris. | Correction, révision, report, annulation, réaffectation, clôture et nouvelle édition. | Situation publique et opérationnelle cohérente, traitement des engagements encore ouvert si nécessaire. |

## Matrice par scénario

| Scénario | Couverture et variation décisive | Parcours | Règles, questions et exclusions |
| --- | --- | --- | --- |
| ORG-01 | C · Préparation progressive. H · Ébauche avec nom seul, lieu inconnu, reprise après interruption. | F00, F01 | R03, H01 |
| ORG-02 | C · Date prévisionnelle et fenêtres propres aux inscriptions. H · Annonce sans affiche, course finalisée ou date ferme. | F04 | R03, H02 |
| ORG-03 | C · Nouvelle édition dans une série, à partir d’une précédente. H · Portée de la copie. X · Réutiliser les dossiers comme nouvelles inscriptions. | F01, F08 | R02, R13, H03, X08 |
| ORG-04 | C · Fiche antérieure, attente, refus et revendication validée. H · Continuité des liens et abonnés. X · Prise de contrôle sans validation. | F01 | R01, H03, X06 |
| ORG-05 | C · Validation et droits liés à l’offre. H · Brouillon avant validation, limite et expiration en cours de cycle. | F01, F04, F05 | R01, R10, H04 |
| FMT-01 | C · Plusieurs épreuves indépendantes, départ unique ou SAS. H · Détection des conflits de lieu, créneau ou poste commun. | F02, F05, F08 | R04, R05, R09, H11, H12 |
| FMT-02 | C · SAS privé, conditions de niveau, places et numéros réservés. X · Choix public direct du SAS privé. | F02, F03, F04 | R04–R06, X03 |
| FMT-03 | C · Manuel ou GPX et preuve de certification. H · Conflit des valeurs et rendu des données partielles. X · Certification affirmée sans preuve. | F02, F04 | R08, H02, H05, X05 |
| FMT-04 | C · Règles héritées, exceptions locales et preuve vérifiée par le bon canal. H · Catégories qui se recouvrent et tarif de SAS. X · Forcer le mode de traitement globalement. | F02, F04, F06 | R05, R06, H07, X07 |
| FMT-05 | C · Courses distinctes au choix. H · Une course à plusieurs étapes, P3. X · Une inscription commune à plusieurs courses indépendantes ou plusieurs participations à l’édition. | F02 | R04, H15, X01 |
| INS-01 | C · Participation gratuite avec quota et liste. H · Frais de service selon offre actuelle. | F03, F04 | R04, R06, R07, H06 |
| INS-02 | C · Prix daté et SATIM, compte par défaut ou dédié. H · Vérification du compte et incident à l’ouverture. X · Preuve de paiement publique. | F03, F04 | R03, R07, H06, H07, X02 |
| INS-03 | H · Redirection sans registre intégré, lien cassé ou fenêtre externe. X · Promettre les fonctions du registre intégré dans le mode historique de redirection pure. | F03, F04 | H08, X09 |
| INS-04 | H · Modes mixtes pour une même édition, personnes et sites parfois communs. L’autorité des données varie selon la course. | F03–F05, F07 | R04, R09, H08, H11, H14 |
| INS-05 | C · Places nominatives, invitations ou inscriptions manuelles, avec ou sans prise en charge. X · Invitation qui neutralise les vérifications. | F03, F04 | R04, R06, R07, X04 |
| INS-06 | H · Accueil libre, avec ou sans comptage et résultats. Distinction avec une inscription gratuite. | F03, F04 | S2 §8.3 et §17 point 4, H09 |
| INS-07 | C · Réviser le brouillon avant engagement. H · Bascule avec lien, dossiers ou paiements, import éventuel. X · Effacer l’historique des transactions. | F03, F04, F06 | R03, R07, R13, H08, H13, X08 |
| INS-08 | C · Ouvertures distinctes, fenêtres, réserves. H · Course ajoutée après l’annonce, réouverture et dossier en cours, liste d’attente. | F02, F04, F06 | R03, R04, R06, H10, H13 |
| OPS-01 | C · Retrait unique, y compris le jour même, et check-in distinct. | F05, F08 | R09, R10, S4 |
| OPS-02 | C · Plusieurs lieux, périodes, filtres et équipements. H · Sessions admissibles multiples, repère de carte et pièces. | F05, F08 | R08, R09, H11 |
| OPS-03 | C · Habilitations, remplacement et affectation à plusieurs événements. H · Portée course/SAS et contact contextualisé. X · Agir hors habilitation ou périmètre. | F01, F05, F08 | R01, R10, H04, H12, X06 |
| OPS-04 | C · Sources de résultats et vérification, cibles opérationnelles distinctes. H · Export, source tierce, réseau faible et contacts ou messages. | F02, F05, F08 | R04, R09, R11, H08, H16 |
| VIE-01 | C · Préparation d’une révision avec version visible. H · Effet sur dossiers, capacité, pièces et consentements. X · Réécrire les transactions passées. | F04, F06 | R03–R07, R13, H10, H13, X08 |
| VIE-02 | C · Report avec historique et notifications. H · Report sans date, accès, créneaux et dossiers engagés. | F04, F05, F07 | R03, R09, R12, H14 |
| VIE-03 | C · Édition annulée et suivi séparé par type de dossier. H · Relais d’un prestataire externe. X · Imputer le coût des remboursements à NEJRI. | F07 | R07, R12, H08, H14, X10 |
| VIE-04 | C · Une course annulée et réaffectation de SAS possible. H · Remboursement partiel, fermeture de vague et traitement des dossards. | F05–F08 | R04, R05, R09, R12, H13, H14 |
| VIE-05 | C · Réaffectation de SAS. H · Changement direct de course exclu de la V1 historique, à revalider pour la cible. X · Seconde participation. | F02, F06 | R04, R05, R07, H13, X01 |
| VIE-06 | C · Vérifier ou corriger des résultats et préparer une autre édition. H · Clôture opérationnelle de l’édition, accès des agents, édition des résultats publiés et données consultables après clôture. | F01, F08 | R02, R10, R11, R13, H03, H12, H16 |

## Dépendances à relire à chaque changement

La préparation peut se faire par ordre libre. Le tableau indique ce dont l’action dépend à son point d’engagement.

| Action | Données ou décisions qui la conditionnent | Impact à suivre si elles bougent |
| --- | --- | --- |
| Enregistrer et reprendre | Édition identifiable, droits du responsable, minimum de brouillon et confirmation de sauvegarde. | Identifier les données conservées et les décisions encore provisoires. F00–F01, H01, H04. |
| Publier l’annonce | Version envisagée, organisation habilitée, précision de date, minimum d’informations publiques et règles de diffusion. | La page publique et les abonnés peuvent voir des informations avant l’ouverture des courses. F04, H02. |
| Ouvrir l’accès intégré | Course, conditions effectives, période, capacité, réserves, accès public ou privé. Tarif et compte SATIM pour le payant public. | Quota et accès peuvent différer par SAS. Une réduction, une panne ou une fermeture peut toucher des dossiers dont le traitement a déjà commencé. F03–F04, F06, H06, H10, H13. |
| Activer une redirection | Mode externe validé, destination publique, consignes à jour et gestionnaire identifié. | Lien inaccessible, changement d’autorité, événements hybrides et titularité des données. F03–F04, F06, H08. |
| Donner une place réservée | Accès nominatif, capacité totale, décision invitation ou saisie manuelle, financement et validation applicables. | Places publiques et liste terrain. Une réservation de place n’attribue pas automatiquement un numéro précis de dossard. F03–F04, R06–R07. |
| Effectuer un retrait | Population couverte, lieu et créneau utilisables, éléments à remettre, contrôle de participation et habilitation. | Une réaffectation ou un report peut modifier le guichet, les consignes, le matériel ou le staff. F05, F07–F08, H11–H14. |
| Tenir un poste ou donner un départ | Mission et droits effectifs, cible course/SAS ou départ unique, cohérence de l’horaire et disponibilité du poste. | Retrait, présence au check-in et départ restent consultables séparément. F05, F08, H12, H16. |
| Publier les résultats ou exporter | Identifiants cohérents, bonne cible, source et données vérifiées, périmètre d’export. | Une correction peut affecter résultats publics, classements, exports et preuves de performance réutilisées. F08, R11, H16. |
| Reporter, annuler ou changer une règle effective | Portée concernée, version publique, inventaire des engagements et décision sur les cas en cours, payés ou équipés. | Dates, accès, messages, paiements ou remboursements, affectations et guichets à revoir. F06–F08, H13–H14. |

## Incompatibilités et limites explicites

| ID | Cas exclu et portée |
| --- | --- |
| X01 | Deux participations du même coureur au même événement, ou une inscription couvrant deux courses autonomes. R04. Une course unique à plusieurs étapes relève de H15. |
| X02 | Paiement public intégré hors SATIM ou téléversement d’une preuve bancaire par le coureur pour valider ce paiement. R07. Le dossier manuel autorisé est un cas distinct. |
| X03 | Sélection directe d’un SAS privé par le public ou réservation de places ajoutées par-dessus le total. R05–R06. |
| X04 | Invitation utilisée pour éviter les conditions ou le traitement du dossier. R07. |
| X05 | Certification déclarée sans justificatif. R08. |
| X06 | Responsable non vérifié présenté comme ayant repris une présence, ou agent qui opère hors droits effectifs. R01, R10. |
| X07 | Mode de vérification réglé globalement sur « automatique » ou « manuel » pour l’ensemble des dossiers. S2 §§8.7 et 9.4. |
| X08 | Effacer ou réécrire les paiements engagés lors d’une révision ou bascule, ou transposer les participations comme si elles avaient été contractées pour la nouvelle édition. R02, R04, R07, R13. |
| X09 | Dans la redirection pure décrite par S3, promettre quota intégré, encaissement NEJRI, dossard, Pass QR ou facturation de dossards du registre intégré. La disponibilité actuelle du mode et les services dissociés relèvent de H08. |
| X10 | Faire supporter à NEJRI le coût des remboursements d’une édition annulée. R12. |

L’offline avancé est P3 dans S1 et S2. La liste d’attente est P2 dans S1 et absente du périmètre V1 historique. L’intégration d’un chronomètre et le changement direct de course sont exclus des stories V1 historiques. Ces limites de livraison appellent les arbitrages H10, H13 et H16 lorsque la cible évolue.

## Hypothèses et questions à trancher

| ID | Question ouverte et décision attendue | Ancrage et impact |
| --- | --- | --- |
| H01 | Quel minimum permet d’enregistrer une première ébauche, et que retrouve-t-on après sortie, interruption ou échec d’enregistrement ? | ORG-01, F00–F01. S5 exige actuellement nom et wilaya pour sauvegarder. Arbitrer l’utilité d’un brouillon avec territoire encore inconnu. |
| H02 | Que faut-il pour annoncer une édition avec mois ou plage, sans affiche, avant les parcours ou sans course finalisée ? Quelle visibilité est nécessaire pour activer un accès privé ? | ORG-02, FMT-03, F04. S2 §8.2 autorise différents niveaux de date. S5 contrôle affiche, wilaya et distances. Décider aussi si une vérification de contenu ou une annonce programmée s’applique. |
| H03 | Quels paramètres dupliquer et lesquels faire revalider ? Lors d’une revendication, quels liens, abonnements et éléments exposés sont conservés ? | ORG-03, ORG-04, VIE-06, F01. S1 §9.4 et S2 §§7.2, 8.1 reconnaissent les deux entrées. Édition source et fiche revendiquée ont des continuités différentes. |
| H04 | Peut-on préparer un brouillon avant validation ? Quand une édition ou un agent consomme-t-il une limite et que peut-on faire sur les éditions engagées après expiration ou suspension ? | ORG-05, OPS-03, F01, F04–F05. Les limites et la montée en gamme sont spécifiées. Le point précis de blocage et les droits de continuité conditionnent le parcours. |
| H05 | En cas de GPX tardif ou corrigé, quelle valeur reste effective si la distance ou le D+ calculé diffère du descriptif saisi ? | FMT-03, F02. S2 §8.4 permet les trois modes. Décider si l’effet reste local au brouillon ou appelle F06 pour une course publique. |
| H06 | Quels frais s’appliquent à une inscription publique gratuite ? Qui confirme qu’un compte SATIM est utilisable et comment l’ouverture se comporte-t-elle si SATIM devient indisponible ? | INS-01, INS-02, F03–F04. S3 distingue les inscriptions gratuites réussies. S2 §§7.4, 17 évoque une validation du compte à confirmer. |
| H07 | En cas de catégories compatibles, qui arbitre ? Les prix de SAS sont-ils permis et, si oui, comment priment-ils sur catégorie et période ? | FMT-02, FMT-04, INS-02, F02–F04. S2 §17 point 1 laisse la catégorie ouverte. S2 §§8.5–8.6 évoque le prix au SAS et §8.12 définit les niveaux événement et course. |
| H08 | Redirection et hybride sont-ils retenus, avec quels services et quelle autorité sur les données ? Peut-on opérer retraits, résultats ou imports sur des dossiers externes et appliquer l’unicité intercanal ? | INS-03, INS-04, INS-07, OPS-04, VIE-03, F03–F08. S3 J18 et AC4 décrivent une redirection pure, S5 explore l’hybride. Les contrats de données, opérations, frais et rapports sont à définir avant de les promettre. |
| H09 | Pour une épreuve sans inscription obligatoire, quels participants peut-on compter, identifier ou classer ? Autorise-t-on une inscription facultative à la même épreuve ? | INS-06, F03–F04. S2 §§8.3 et 17 point 4 signalent l’incertitude sur le statut et les résultats. |
| H10 | Comment fermer ou rouvrir une fenêtre avec des dossiers en cours, réduire un quota sous l’occupation, traiter les réserves inutilisées ou ajouter une course après publication ? | INS-08, VIE-01, F04 et F06. Définir qui garde sa place, le rôle éventuel de la liste d’attente et l’état exposé aux autres courses. |
| H11 | Quel lieu suffit à annoncer ou opérer un retrait ? Qui choisit entre plusieurs sessions compatibles et quelles pièces le personnel peut-il consulter ou capturer ? | FMT-01, OPS-02, INS-04, F05–F08. S2 §§8.14, 10.1 et 17 point 5 distinguent paramètres de session et question ouverte sur la capture. Faire valider cette dernière avant de la rendre obligatoire. |
| H12 | Comment combiner portées course/SAS, missions, créneaux et habilitations ? Que devient un poste après révocation et quelles coordonnées sont visibles depuis ce poste ? | FMT-01, OPS-03, OPS-04, VIE-06, F05 et F08. S2 §7.6 couvre l’événement. S4 envisage Staff et le contexte plus fin. |
| H13 | À partir de quel engagement encadrer ou interdire une bascule de canal ou de course ? Quels dossiers conservent la règle ou le tarif d’origine, et lesquels nécessitent une nouvelle acceptation ? | INS-07, INS-08, VIE-01, VIE-04 et VIE-05, F06. L’éligibilité, le dossard, le paiement et la place doivent tous être traités. La cible du changement de course peut être indisponible. |
| H14 | Comment publier un report sans date ferme ? Quelle politique après annulation d’une seule course, fermeture d’un SAS, retrait déjà effectué ou paiement externe ? | VIE-02 à VIE-04, INS-04, F07. S2 §8.2 couvre le report et l’annulation de l’événement. Les règles de compensation et de communication par sous-périmètre restent ouvertes. |
| H15 | Une seule course à étapes peut-elle partager un engagement, un dossard et des classements par étape et cumulés ? | FMT-05, F02. S1 §9.4 classe les formats complexes en P3. La structure et les opérations d’une course composée restent à valider. |
| H16 | Comment enregistrer un départ et rapprocher résultats, export et contacts par course ou SAS ? Pendant une coupure, que montrent les postes et que peut-on reprendre ? Après clôture, qui peut corriger et republier un résultat ou consulter un export ? | OPS-04, VIE-06, F05 et F08. S2 §11 fournit les filières résultats, S4 précise l’intention Jour J. La synchronisation offline avancée reste P3. |

## Passes de couverture et croisements à rejouer

1. **Entrées et intentions.** Première édition, calendrier, édition récurrente, présence revendiquée, organisation en attente. La reprise d’une fiche existante et la création à partir d’une autre édition ont reçu des scénarios distincts car elles portent sur des identités différentes.
2. **Données et configuration.** Départ unique et SAS, éligibilité, options de preuve, prix et modes d’accès, lieux et matériel. Un média portrait, une distance provisoire ou l’absence d’un GPX restent des variantes de disponibilité qui changent la préparation ou les prérequis. Les simples changements de distance, de ville, de discipline ou de type d’organisation restent dans le même scénario tant qu’aucune décision ne change.
3. **Changements et engagements.** Vérification du même geste au stade brouillon, annoncé, avec inscriptions commencées ou confirmées, avec paiement ou remise déjà effectués et après clôture. Les branches s’ajoutent quand l’autorité, la notification, le paiement, les droits ou l’état conservé changent.
4. **Combinaisons et limites.** Croisement des portées, registres, opérations simultanées et données inconnues. Les cas ci-dessous testent les interactions entre familles sans dupliquer les récits.

| Combinaison | Point à éprouver | Scénarios et parcours |
| --- | --- | --- |
| Annonce au mois + affiche portrait seule + aucun GPX + inscriptions non ouvertes | Séparer les faits connus et les décisions encore impossibles. Vérifier l’origine de tout blocage à la publication. | ORG-01, ORG-02, FMT-03 · F00, F02, F04 |
| Édition dupliquée + affiche réutilisée + date changée + ancien lieu de retrait | Conserver la nouvelle identité et faire revalider les dépendances qui datent de l’ancienne édition. | ORG-03, OPS-02 · F01, F05 |
| Fiche non revendiquée + lien externe déjà diffusé + passage à l’intégré demandé | Traiter la revendication, puis l’autorité du lien et l’existence possible de paiements avant de modifier la page. | ORG-04, INS-03, INS-07 · F01, F04, F06 |
| Organisation validée + course payante annoncée + compte SATIM en attente alors qu’une course gratuite est prête | Localiser le blocage à l’ouverture payante et conserver les décisions valides dans les autres périmètres. | ORG-05, INS-01, INS-02, INS-08 · F01, F03–F04 |
| Événement hybride + retrait co-localisé + même nom dans deux listes | Préserver source et périmètre de chaque dossier. Vérifier l’autorité pour les doublons et la possibilité d’un contrôle partagé. | INS-04, FMT-01, OPS-01 · F03, F05, F08 |
| SAS privé + places prises en charge + preuve de performance non vérifiable automatiquement | Retrouver places publiques et réservées, maintenir la vérification et diriger le dossier vers la bonne personne. | FMT-02, FMT-04, INS-05 · F02–F04 |
| Nouvelle course + départ simultané + guichet commun + agent à cheval sur deux événements | Distinguer concurrence des départs et conflit de ressource. Vérifier les droits du remplaçant et le fil des consignes. | FMT-01, INS-08, OPS-03 · F02, F04–F05, F08 |
| Report sans date + dossards remis + créneaux déjà envoyés | Suivre les changements des données publiques, de l’accès et du staff tout en conservant l’historique de remise. | OPS-01, VIE-02 · F05, F07–F08 |
| Annulation d’une course avec paiements + autre course ouverte + demandes de transfert | Limiter l’impact, préserver l’unicité et suivre séparément nouveaux accès, dossards et dossiers financiers. | INS-02, VIE-03, VIE-04, VIE-05 · F04, F06–F07 |
| Un poste remet les dossards le matin + un autre départ est lancé + premiers résultats reçus | Distinguer remise, présence, départ et résultat par cible, puis vérifier accès, rapprochement et export. | FMT-01, OPS-01, OPS-03, OPS-04 · F05, F08 |
| Fin opérationnelle + résultat corrigé + agents révoqués + édition suivante lancée | Vérifier qui peut corriger, où l’historique reste consultable et quels paramètres sont réutilisables. | ORG-03, OPS-03, VIE-06 · F01, F05, F08 |
