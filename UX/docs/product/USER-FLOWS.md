# Créer un événement NEJRI · Parcours métier

Les diagrammes représentent les décisions, les conditions de passage et les retours possibles. Ils peuvent servir à auditer l’UX à partir de différents points d’entrée. Une boîte `Hxx` renvoie à une hypothèse de [COVERAGE.md](COVERAGE.md). Une sortie « Fxx » indique le point de reprise dans un autre parcours. Les identifiants métier renvoient à [SCENARIOS.md](SCENARIOS.md).

## F00 · Entrer, préparer, revenir, engager

Le point de convergence est l’édition de travail. On peut commencer par un parcours, un guichet ou une date, puis revenir à une autre décision. Même lorsque l’édition est visible, le changement d’une course ou d’un SAS reste une action ciblée.

```mermaid
flowchart TD
    A["Je veux préparer une édition"] --> B["F01 · Identifier ou reprendre l’édition"]
    B --> C["Édition de travail et périmètre actuel"]
    C --> D{"Quelle est ma prochaine intention ?"}
    D -->|Construire le programme| E["F02 · Courses, départs et règles"]
    D -->|Décider de la participation| F["F03 · Canal et accès de la course"]
    D -->|Organiser le terrain| G["F05 · Retraits et staff"]
    D -->|Montrer l’annonce ou ouvrir| H["F04 · Contrôler cette action seulement"]
    D -->|Quitter pour reprendre| I["Enregistrer le travail"]
    D -->|Modifier des engagements| J["F06 · Réviser la version ou changer de canal"]
    D -->|Décaler ou annuler| K["F07 · Traiter le changement de calendrier"]
    D -->|Passer aux opérations| L["F08 · Check-in, départ et résultats"]
    E --> C
    F --> C
    G --> C
    H --> C
    J --> C
    I --> M{"Enregistrement confirmé ?"}
    M -->|Oui| N["Reprendre plus tard la même édition"]
    M -->|Erreur| O["Conserver la saisie et permettre de réessayer · H01"]
    O --> I
    N --> C
    K --> P{"Édition encore en préparation ou maintenue ?"}
    P -->|Oui| C
    P -->|Annulée| Q["Consulter l’édition et suivre le traitement"]
```

**États à suivre séparément.** L’enregistrement signale si le travail est conservé. La visibilité indique ce que le public voit. L’ouverture se lit par course, période et accès de SAS applicable. Remise du dossard, check-in, départ et résultat se suivent chacun dans leur périmètre. Une révision préparée peut coexister avec une version publiée.

## F01 · Partir de zéro, dupliquer ou revendiquer

Scénarios ORG-01, ORG-03, ORG-04, ORG-05. Reprendre la même édition conserve son identité. Dupliquer prépare une autre édition avec ses propres engagements.

```mermaid
flowchart TD
    A["Identifier l’organisation porteuse et l’édition"] --> B{"Même édition déjà référencée ?"}
    B -->|Non| C{"Partir d’une édition précédente ?"}
    B -->|Oui, déjà contrôlée| D["Reprendre la fiche existante"]
    B -->|Oui, non revendiquée| E["Déposer une demande avec identité et habilitation"]
    E --> F{"Décision de NEJRI"}
    F -->|En cours| G["Présence non revendiquée, suivre le dossier"]
    F -->|Refus ou demande de preuve| H["Voir le motif et compléter le dossier"]
    F -->|Acceptée| D
    G --> F
    H --> E
    C -->|Nouvelle édition| I["Créer à partir de l’identité connue · H01"]
    C -->|Réutiliser| J["Sélectionner l’édition source et la série"]
    J --> K["Revalider paramètres repris, dates, lieux, tarifs et postes · H03"]
    D --> L["Vérifier droits du responsable et statut de l’organisation"]
    I --> L
    K --> L
    L --> M{"L’action demandée est-elle permise ?"}
    M -->|Oui| N["Identifier les décisions restantes dans l’édition"]
    M -->|Droit ou validation manquante| O["Résoudre la demande et préciser le périmètre disponible · H04"]
    M -->|Limite d’offre| P["Identifier la limite et revoir les droits ou l’offre · H04"]
    O --> L
    P --> L
    N --> Q["F00 · Point de reprise"]
```

La limite d’agents se vérifie aussi lors d’une affectation ou d’une activation en F05. La revendication passe par une vérification explicite, avec maintien des informations publiques selon les règles établies et le traitement à confirmer en H03.

## F02 · Structurer l’édition et tester la règle effective

Scénarios FMT-01 à FMT-05. La boucle se joue par course puis, s’il existe plusieurs départs, par SAS.

```mermaid
flowchart TD
    A["Sélectionner ou créer une course"] --> B{"Quelle unité de participation ?"}
    B -->|Une course autonome| C["Poser identité, date, départ et check-in connus"]
    B -->|Une course à plusieurs étapes| D["Vérifier le format avancé et l’engagement unique · H15"]
    B -->|Plusieurs inscriptions pour la même personne| X["Combinaison exclue · X01"]
    D -->|Format retenu| C
    D -->|Format indisponible| A
    X --> A
    C --> E{"Combien de départs pour la course ?"}
    E -->|Un| F["Départ unique, aucun SAS à configurer"]
    E -->|Plusieurs| G["Définir les SAS, heures, accès et capacités"]
    G --> H{"Le niveau annoncé est-il une condition ?"}
    H -->|Indicatif| I["Donner un repère de niveau"]
    H -->|Obligatoire| J["Préciser preuves et personnes éligibles"]
    I --> K["Passer en revue les règles effectives par portée"]
    J --> K
    F --> K
    K --> L{"Exception à la règle commune ?"}
    L -->|Oui| M["Définir la règle locale et vérifier sa source"]
    L -->|Non| N["Conserver l’héritage"]
    M --> O["Éprouver un dossier, une catégorie et la filière de vérification · H07"]
    N --> O
    O --> P{"Quelles données de tracé sont disponibles ?"}
    P -->|Valeurs manuelles disponibles| Q["Saisir les valeurs connues"]
    P -->|GPX disponible| R["Importer et vérifier les écarts · H05"]
    P -->|Tracé à confirmer| S["Conserver les données confirmées et reprendre plus tard"]
    Q --> T{"Certification annoncée ?"}
    R --> T
    S --> T
    T -->|Oui, preuve disponible| U["Joindre la preuve"]
    T -->|Non ou preuve manquante| V["Poursuivre sans certification"]
    U --> W{"Une autre course à préparer ?"}
    V --> W
    W -->|Oui| A
    W -->|Plus tard| Z["F00 · Point de reprise"]
```

La catégorie concerne l’éligibilité, le tarif ou les dotations selon les règles. Le SAS concerne le départ. L’organisateur peut avoir besoin de revoir les interactions entre catégories, pièces, équipements fournis et retrait, ainsi que les capacités effectives des SAS privés.

## F03 · Définir l’accès et le canal par course

Scénarios INS-01 à INS-06. Les voies public, invitation et saisie manuelle peuvent coexister dans le périmètre intégré. Elles ont des effets distincts sur le dossier et le paiement.

```mermaid
flowchart TD
    A["Sélectionner une course et décider de son accès"] --> B{"Participation avec dossier d’inscription ?"}
    B -->|Non, accueil libre| C["Prévoir consignes, accueil et comptage éventuel · H09"]
    B -->|Oui| D{"Qui reçoit les inscriptions ?"}
    D -->|Organisateur externe| E["Définir URL, disponibilité et autorité sur le registre · H08"]
    D -->|NEJRI| F{"Accès public, privé ou places réservées ?"}
    F -->|Public possible| G{"Prix pour le coureur ?"}
    G -->|Gratuit| H["Confirmer 0 DZD et préciser les frais de service · H06"]
    G -->|Payant| I["Définir tarif, périodes et compte SATIM · H06 H07"]
    F -->|Accès nominatif ou places réservées| J{"Comment la place est-elle donnée ?"}
    J -->|Invitation| K["Choisir paiement SATIM par le coureur ou prise en charge"]
    K --> L["Le coureur suit le parcours normal et les vérifications"]
    J -->|Création manuelle| M["Responsable ou superadmin saisit le cas et son financement"]
    H --> N["Contrôler quota, réserves, conditions et pièces applicables"]
    I --> N
    L --> N
    M --> N
    E --> O["Préparer le lien public et ses consignes"]
    C --> P["Préparer l’information d’accès libre"]
    N --> Q["Conserver la configuration du registre intégré"]
    O --> R{"Autre course, éventuellement avec un autre canal ?"}
    P --> R
    Q --> R
    R -->|Oui| A
    R -->|Prêt à examiner| S["F04 · Vérifier l’action publique par course"]
```

En hybride, revoir chaque course avec sa propre autorité de données. Un lien externe défaillant appelle une décision sur le lien ou l’information affichée. Un incident SATIM appelle le suivi du paiement réel et l’examen de l’ouverture. Une preuve bancaire envoyée par le coureur en libre-service reste exclue.

## F04 · Publier une annonce et ouvrir les accès

Scénarios ORG-02, INS-01 à INS-06, INS-08. Point d’entrée direct depuis F00 pour une édition déjà publiée. Le contrôle porte sur l’action choisie et l’état de la course qui sera exposé.

```mermaid
flowchart TD
    A["Édition et courses, version de travail"] --> B{"Quelle action engager maintenant ?"}
    B -->|Sauvegarder| C["F00 · Brouillon et reprise"]
    B -->|Publier l’annonce ou sa révision| D{"Droits et minimum d’annonce atteints ? · H02 H04"}
    B -->|Activer un accès| H{"La visibilité nécessaire est-elle en place ? · H02"}
    D -->|Non| E["Indiquer la donnée ou le droit nécessaire à la publication"]
    E --> A
    D -->|Oui| F["Vérifier le degré de certitude de la date et les informations exposées"]
    F --> G["Publier l’annonce, accès selon état de chaque course"]
    G --> B
    H -->|Non| D
    H -->|Oui| I{"Canal et périmètre visés ?"}
    I -->|Externe| J{"Destination et consignes fiables ? · H08"}
    J -->|Oui| K["Activer le renvoi selon la disponibilité annoncée"]
    J -->|Non| L["Garder la course informative et corriger la destination"]
    I -->|Libre| M["Rendre l’accès compréhensible, selon H09"]
    I -->|Intégré| N{"Conditions, prix et quota cohérents ?"}
    N -->|Non| O["Reprendre F02 ou F03 avec le réglage en cause"]
    N -->|Oui| P{"Paiement public requis ?"}
    P -->|Oui| Q{"Compte et service SATIM utilisables ? · H06"}
    Q -->|Non| R["Différer l’ouverture payante et conserver l’annonce"]
    Q -->|Oui| S{"Fenêtre d’inscription et accès de ce public ?"}
    P -->|Non| S
    S -->|Future| T["Conserver la fenêtre prévue"]
    S -->|Active et places disponibles| U["Ouvrir l’accès public ou nominatif prévu"]
    S -->|Fermée| V["Revoir la fenêtre et les dossiers pendants avant de rouvrir · H10"]
    S -->|Complète| X["Vérifier occupation et places réservées avant tout ajustement · H10"]
    S -->|Public non admissible| Y["Relire l’accès privé ou les conditions sans détourner les réserves"]
    O --> A
    R --> A
    T -->|À la prochaine échéance| S
    K --> W["Relire ce que voit le coureur, puis examiner les autres courses"]
    L --> W
    M --> W
    U --> W
    V --> W
    X --> W
    Y --> W
    W --> B
```

Des places réservées réduisent les places publiques dès leur configuration. Une fenêtre peut viser une course ou un SAS selon la règle effective. Prévoir des contrôles distincts pour la période, le droit d’accès, le quota et le tarif en vigueur. Un événement annoncé peut donc rassembler des courses ouvertes et des courses encore en préparation. L’accès public, l’accès par invitation et la réouverture ne changent pas forcément ensemble.

## F05 · Préparer Dossards, Staff et les postes de Jour J

Scénarios OPS-01 à OPS-04, avec INS-04 pour le cas hybride. Les branches peuvent être traitées indépendamment. Elles convergent au moment de vérifier les postes à opérer.

```mermaid
flowchart TD
    A["Préparer un lieu ou un poste pour l’édition"] --> B{"Que faut-il organiser ?"}
    B -->|Dossards| C{"Session commune ou retraits répartis ?"}
    C -->|Commun| D["Fixer lieu, créneaux et matériel pour tous"]
    C -->|Répartis| E["Relier lieux et créneaux aux populations, courses ou SAS"]
    D --> F["Préciser l’adresse, les consignes et le repère de carte si fiable"]
    E --> F
    F --> G{"Chaque groupe concerné a-t-il accès à un retrait ?"}
    G -->|Absence ou chevauchement| H["Ajuster populations ou clarifier le choix de session · H11"]
    G -->|Couvert| I["Vérifier matériel, procuration et pièces selon la politique · H11"]
    H --> C
    B -->|Staff| J["Identifier missions et plages par poste"]
    J --> K{"Agent disponible et habilité dans le périmètre ?"}
    K -->|Oui| L["Affecter événement et portée fine proposée · H12"]
    K -->|Non| M["Inviter, remplacer ou garder le poste vacant · H04 H12"]
    M -->|Réessayer| K
    B -->|Jour J| N["Associer check-in, départ et suivi des résultats à la cible"]
    N --> O["Prévoir contacts et choix de rapprochement des résultats · H16"]
    I --> P["Revoir la couverture pour le poste ou la course sélectionnés"]
    L --> P
    M -->|À compléter ultérieurement| P
    O --> P
    P --> Q{"Manque-t-il une information pour l’action terrain envisagée ?"}
    Q -->|Oui| B
    Q -->|Non ou décision reportée| R["F00 · Reprendre la préparation ou F08 · Opérer"]
```

Un retrait au même lieu et le même jour qu’un départ demeure une opération Dossards. Pour un retrait commun entre registres externe et intégré, voir H08 avant d’utiliser un Pass ou de promettre l’accès aux données du tiers. L’organisation peut reporter une affectation, puis revoir le poste avant son ouverture.

## F06 · Réviser, changer de canal, traiter une demande de transfert

Scénarios INS-07, VIE-01, VIE-05. L’inventaire des engagements part du périmètre touché et inclut les effets indirects d’une règle héritée.

```mermaid
flowchart TD
    A["Choisir le changement et sa portée"] --> B{"Quel changement ?"}
    B -->|Règle, prix, capacité ou consigne| C["Calculer les effets sur chaque course ou SAS concerné"]
    B -->|Canal d’inscription| D["Identifier les autorités, dossiers, paiements et éventuels Pass"]
    B -->|Demande d’une personne| E{"Nouveau SAS ou autre course ?"}
    E -->|SAS de la même course| F["Vérifier accès, capacité, dossard et conséquences terrain"]
    E -->|Autre course| G["Appliquer la politique autorisée, avec unicité et contrôle financier · H13 X01"]
    C --> H{"Version visible ou engagements existants ?"}
    D --> H
    F --> H
    G --> H
    H -->|Brouillon seul| I["Reconfigurer, sauvegarder et recalculer les prérequis"]
    H -->|Visible, aucun engagement identifié| J["Préparer la révision et relire les informations déjà exposées"]
    H -->|Engagements présents ou inconnus| K["Inventorier les dossiers commencés, confirmés, payés et déjà équipés"]
    K --> L{"Traitement et date d’effet définis pour chaque groupe ? · H13"}
    L -->|Non| M["Conserver les engagements et escalader la décision"]
    L -->|Oui| N["Préserver la version visible et préparer la suite par dossier"]
    N --> O{"Le changement modifie-t-il le contenu public ?"}
    O -->|Oui| J
    O -->|Dossier ou opération individuelle| P["Appliquer l’action autorisée et mettre à jour le périmètre touché"]
    J --> Q{"Contrôles de diffusion et de réouverture satisfaits ?"}
    Q -->|Non| M
    Q -->|Oui| R["Diffuser la révision et informer les populations concernées"]
    M -->|Après arbitrage| A
    R --> S["F04 · Revoir les accès et F05 · Réaligner les postes"]
    I --> S
    P --> S
```

Un passage de l’externe à l’intégré ou l’inverse peut nécessiter des traitements distincts pour les dossiers de l’ancien canal. Sans preuve de leur situation, la branche « engagements présents ou inconnus » s’applique. La réaffectation de SAS relève du dossier et des postes concernés. Un changement d’épreuve ne crée jamais une deuxième participation à l’événement.

## F07 · Reporter, annuler ou réduire le périmètre

Scénarios VIE-02, VIE-03, VIE-04. Ce parcours couvre les impacts d’une décision prise après l’annonce, y compris après remise de matériel.

```mermaid
flowchart TD
    A["Identifier le motif, la date et les courses concernées"] --> B{"Quelle action engageante ?"}
    B -->|Report de l’édition| C["Consigner l’ancienne date et rechercher le nouveau repère"]
    C --> D{"Nouvelle date établie ?"}
    D -->|Oui| E["Préparer les dates mises à jour et les notifications"]
    D -->|Non| F["Définir le message provisoire et les accès applicables · H14"]
    B -->|Annulation totale| G["Confirmer état annulé et motif visible, arrêter les nouveaux accès"]
    B -->|Annulation d’une course| H["Isoler la course annulée et garder les autres courses actives · H14"]
    B -->|SAS indisponible| I["Vérifier les options de réaffectation avant tout regroupement · H14"]
    G --> J["Identifier invitations, gratuités, paiements et source de chaque dossier"]
    H --> J
    J --> K{"Qui traite les dossiers ou transactions affectés ?"}
    K -->|Flux SATIM applicable| L["Suivre l’issue réelle et les exceptions autorisées"]
    K -->|Prestataire externe| M["Coordonner les consignes et l’autorité de remboursement · H08 H14"]
    K -->|Pas de transaction coureur| N["Informer et traiter le statut ou la prise en charge applicable"]
    E --> O["Revoir inscriptions, retraits, dossards et horaires staff"]
    F --> O
    I --> O
    L --> P["Suivre les cas ouverts ou clôturés et conserver l’historique"]
    M --> P
    N --> P
    O --> Q["F04 et F05 · Revoir accès, avis aux personnes affectées et postes"]
    H --> Q
    G --> R["Prévenir les participants, abonnés et équipes concernés"]
    Q --> R
```

Les messages d’annulation ou de report peuvent partir avant la résolution des dossiers financiers. L’état du remboursement évolue séparément. Pour un report, l’événement conserve son historique de dates et les abonnés sont informés. Les choix offerts aux participants et le traitement d’une date encore inconnue dépendent de H14.

## F08 · Contrôler ce que la création rend opérable

Scénarios OPS-01 à OPS-04, FMT-01 et VIE-06. On rejoue les actions nécessaires sur une course ou un SAS précis. L’épreuve du 10 km peut avoir commencé pendant que le semi est en check-in et pendant que le trail prépare ses résultats.

```mermaid
flowchart TD
    A["Sélectionner événement, course ou SAS et poste"] --> B{"Quelle opération ?"}
    B -->|Remettre dossard ou matériel| C["Dossards · Identifier la personne ou le mandataire et la session"]
    C --> D{"Remise admissible et disponible ?"}
    D -->|Oui| E["Enregistrer les éléments effectivement remis"]
    D -->|Non, par exemple double scan| F["Afficher le retrait déjà enregistré ou la raison de l’exception"]
    B -->|Check-in au départ| G["Jour J · Vérifier habilitation, identité et départ ciblé"]
    G --> H{"Contrôle accepté ?"}
    H -->|Oui| I["Enregistrer le passage au départ"]
    H -->|Non ou mauvais poste| J["Conserver le motif et orienter vers le poste, staff ou contact concerné"]
    H -->|Connexion incertaine| X["Vérifier si le passage a été enregistré avant de réessayer · H16"]
    B -->|Donner le départ| K["Vérifier la course ou le SAS cible et son état opérationnel"]
    K --> L{"Quel est l’état du départ pour cette cible ?"}
    L -->|Prêt, départ confirmé| M["Enregistrer l’heure réelle de départ"]
    L -->|Pas encore donné ou reporté| N["Maintenir le statut et traiter l’obstacle éventuel"]
    L -->|Déjà parti| Y["Consulter l’heure enregistrée de ce départ"]
    B -->|Résultats| O["Saisir ou importer depuis la source préparée"]
    O --> P{"Résultats vérifiés dans le bon périmètre ?"}
    P -->|Non| Q["Corriger les identifiants, données ou statuts"]
    Q --> P
    P -->|Oui| R["Publier selon le flux et exporter selon le périmètre retenu · H16"]
    B -->|Coordonner| S["Contacter la personne ou le poste dans le périmètre actif · H12 H16"]
    E --> T["Revenir à la vue de la cible"]
    F --> T
    I --> T
    J --> T
    X --> T
    M --> T
    N --> T
    Y --> T
    R --> T
    S --> T
    T --> U{"Édition terminée sur le terrain ?"}
    U -->|Oui, suivi restant| V["Vérifier résultats, accès staff et corrections encore permises · H16"]
    V -->|Correction à traiter| O
    V -->|Préparer la prochaine| W["F01 · Repartir de l’édition précédente"]
    U -->|Opérations en cours| A
```

Le départ enregistré et les temps provenant d’un chronométreur sont deux données différentes. Le passage au check-in, la présence effective au départ et le classement s’établissent chacun à partir de leur propre opération ou source. La synchronisation hors ligne avancée est P3. Un scénario de connexion dégradée sert à vérifier la reprise et la continuité du poste dans les limites du périmètre retenu.
