# Créer un événement NEJRI · Scénarios métier

Ce catalogue part des décisions du responsable d’organisation, de la première intention jusqu’aux conséquences d’une configuration sur le terrain ou après l’événement. Les situations sont fictives et ancrées dans le métier. Les implications servent à la prochaine revue UX.

**C** indique une situation compatible avec les règles établies. **H** indique une hypothèse à valider. **X** indique une demande incompatible avec une règle actuelle. Un scénario peut contenir plusieurs branches de statuts différents. Les identifiants restent stables lorsque le récit est précisé. Voir les [parcours Mermaid](USER-FLOWS.md) et la [matrice des règles et variantes](COVERAGE.md).

**Vocabulaire.** Un SAS est une vague de départ au sein d’une course. Le SaaS désigne la plateforme ou l’offre de services NEJRI. Dans la création, séparer l’usage de NEJRI pour publier, le mode d’inscription de chaque course, le recours aux services terrain et la présence éventuelle de SAS. L’inscription externe et le mode hybride figurent dans les sources historiques ou exploratoires. Leur périmètre actuel est à confirmer.

## A · Prendre en main une édition

Le responsable identifie l’organisation et l’édition à préparer. Il peut partir de zéro, réutiliser une édition ou récupérer une présence existante. Les droits et les limites commerciales deviennent pertinents au moment de l’action concernée.

### ORG-01 · Commencer avec ce que j’ai · C/H

- **Situation.** « Notre club lance un 10 km à Oran. J’ai un nom et une distance envisagée. Je renseignerai la date et le lieu après la réunion de la mairie. »
- **But et contraintes.** Garder une trace exploitable, reprendre la semaine prochaine et conserver les choix qui restent provisoires. L’affiche verticale du sponsor arrivera plus tard.
- **Décisions.** Créer une édition, noter la course pressentie, laisser date, lieu, visuels, retrait et staff à renseigner, puis reprendre quand les confirmations arrivent.
- **Divergence et parcours.** Le premier résultat attendu est un brouillon identifiable. Il faut distinguer la conservation du travail, l’état public et les prérequis propres à une action future. Le minimum nécessaire à l’enregistrement reste à arbitrer.

### ORG-02 · Annoncer une édition au calendrier avant les inscriptions · C/H

- **Situation.** « Le semi reviendra en avril. Je dois annoncer le mois au club et aux coureurs. L’arrêté, le prix et les distances définitives sont encore en discussion. »
- **But et contraintes.** Rendre visible le degré de certitude réel et donner un repère aux personnes qui suivent l’événement.
- **Décisions.** Choisir mois, plage ou date officielle selon ce qui est confirmé. Décider quelles courses sont présentables, quand activer une action d’inscription et quand informer les abonnés.
- **Divergence et parcours.** La publication et l’ouverture peuvent avoir lieu à des moments différents. Les données minimales d’une annonce sans affiche, sans distance confirmée ou sans course finalisée sont à valider. La maquette actuelle exige une affiche et des distances valides pour cette action.

### ORG-03 · Créer l’édition suivante en réutilisant la précédente · C/H/X

- **Situation.** « Je prépare la quatrième édition. Le semi reste identique, le 10 km change de parcours et notre partenaire de retrait a changé. Je veux repartir des réglages de l’an dernier. »
- **But et contraintes.** Réduire la saisie et préserver l’historique. Les engagements et les personnes de l’ancienne édition ont leur propre contexte.
- **Décisions.** Associer la série et le numéro, vérifier les valeurs reprises et revalider date, parcours, prix, créneaux et affectations. Déterminer si la nouvelle édition part d’un brouillon complet ou de paramètres choisis.
- **Divergence et parcours.** L’organisateur a besoin de voir la provenance des paramètres et ce qui demande sa confirmation. Les dossiers, paiements, résultats et états opérationnels appartiennent à l’ancienne édition. La politique exacte de reprise des réglages et des postes reste ouverte.

### ORG-04 · Reprendre une édition déjà référencée · C/H/X

- **Situation.** « NEJRI affiche déjà mon club et notre prochaine course. J’arrive sur la plateforme pour gérer l’édition et des coureurs connaissent déjà sa fiche publique. »
- **But et contraintes.** Reprendre la bonne présence après vérification du droit de représentation. Garder une information publique fiable pendant l’instruction.
- **Décisions.** Identifier la fiche, demander la revendication, répondre à une demande de preuve ou à un refus, puis relire l’édition reprise avant de changer sa publication ou son inscription.
- **Divergence et parcours.** L’entrée est une reprise de contrôle. La fiche reste indiquée comme non revendiquée avant validation. La conservation exacte de l’URL, des abonnés et du lien externe pendant la reprise doit être confirmée.

### ORG-05 · Préparer malgré une validation ou une limite d’offre · C/H

- **Situation.** « Notre organisation attend encore sa validation, et je dois préparer l’édition d’automne. Plus tard, notre offre pourrait manquer d’un événement ou d’un agent actif pour la tenir. »
- **But et contraintes.** Identifier précisément si la prochaine action dépend d’une habilitation, d’une validation administrative ou des droits liés à l’offre.
- **Décisions.** Confirmer l’organisation qui porte l’événement, compléter le dossier ou gérer l’offre au point concerné. Si l’abonnement expire avant l’événement, clarifier la continuité des opérations déjà engagées.
- **Divergence et parcours.** Le responsable peut connaître la cause, l’action de résolution et le travail conservé. Le droit au brouillon pendant validation, le moment où une édition consomme une place et les droits après expiration sont des hypothèses.

## B · Définir les courses, règles et départs

L’organisateur décrit une ou plusieurs épreuves, puis les précise au rythme des décisions sportives. La portée événement, course ou SAS détermine les règles et opérations qui s’appliquent.

### FMT-01 · Programmer plusieurs courses avec des structures différentes · C/H

- **Situation.** « Le 10 km part samedi en une fois. Dimanche, le semi part en trois SAS. La petite course familiale peut encore changer de jour. »
- **But et contraintes.** Tenir un programme commun et configurer chaque départ sans répliquer les contraintes du semi aux autres courses. Des postes peuvent être partagés.
- **Décisions.** Créer les courses indépendamment, choisir les départs et les fenêtres de check-in, puis vérifier les chevauchements de postes et de lieux.
- **Divergence et parcours.** Le périmètre actif doit rester lisible quand on passe d’une course à l’autre. Un départ unique peut se gérer sans SAS visible. Les conflits de ressources sont à étudier séparément des départs simultanés autorisés.

### FMT-02 · Répartir les départs et réserver un SAS · C/X

- **Situation.** « Au semi, je veux deux SAS publics par niveau et un départ privé pour les élites. Certains temps cibles sont indicatifs, mais le SAS rapide demande une preuve. »
- **But et contraintes.** Respecter capacité et éligibilité, conserver des places pour les personnes invitées et prévenir l’aiguillage au mauvais départ.
- **Décisions.** Choisir les heures, capacités, places et numéros de dossard réservés. Définir un niveau conseillé ou un critère obligatoire, la visibilité du SAS et les conditions d’une réaffectation.
- **Divergence et parcours.** La feuille de route du coureur, la condition effectivement appliquée et le périmètre terrain dépendent du SAS. Il faut pouvoir vérifier un exemple de coureur et calculer ce qui reste accessible au public. Le SAS privé est exclu de la sélection directe.

### FMT-03 · Documenter un parcours à partir de données incomplètes · C/H/X

- **Situation.** « Je connais la distance et le départ du trail. Le GPX viendra après la reconnaissance, l’arrivée est en discussion et j’ai une affiche portrait. Un partenaire voudrait déjà écrire “parcours certifié”. »
- **But et contraintes.** Préparer une fiche honnête avec des informations manuelles et actualiser le tracé ensuite.
- **Décisions.** Saisir ce qui est connu, préciser départ et arrivée identiques si utile, importer plus tard ou conserver la saisie manuelle. N’activer la certification qu’avec sa preuve.
- **Divergence et parcours.** Il faut distinguer inconnue, estimation et valeur confirmée, préserver les corrections manuelles lors de l’import et respecter le format de l’affiche. Le traitement d’un conflit entre anciennes valeurs et GPX est à valider.

### FMT-04 · Réutiliser les règles communes avec des exceptions locales · C/H/X

- **Situation.** « Mon trail impose un règlement commun. Le 50 km exige du matériel et une preuve de performance. Pour le 12 km, l’âge et un autre document suffisent. Deux catégories se recouvrent. »
- **But et contraintes.** Demander le strict nécessaire, répartir les validations et maîtriser les effets d’un changement de règle générale.
- **Décisions.** Fixer la portée des conditions, des catégories, des équipements et des documents. Définir les preuves admises et les exceptions. Tester un dossier qui nécessite un contrôle humain si sa source est indisponible ou si la preuve est une image.
- **Divergence et parcours.** Montrer la règle effective, sa source et les dossiers qui en découlent. Le système détermine le mode de vérification par dossier. L’arbitrage entre catégories compatibles et la portée définitive des prix au SAS restent ouverts.

### FMT-05 · Associer plusieurs efforts à une seule participation · C/H/X

- **Situation.** « Mon challenge comporte trois étapes en deux jours. Je veux un engagement unique, un dossard et un classement cumulé. Un partenaire propose à la place trois inscriptions sous la même édition. »
- **But et contraintes.** Respecter le lien entre un coureur, une inscription et une seule course dans l’événement.
- **Décisions.** Déterminer si les efforts constituent des étapes d’une seule épreuve ou trois courses autonomes. Examiner le seul format multi-étapes cible avant de promettre l’inscription, les départs ou les résultats associés.
- **Divergence et parcours.** Trois inscriptions d’un même coureur à l’événement sont incompatibles. Une unique course composée d’étapes est une piste avancée P3. Une édition avec plusieurs courses au choix reste compatible et relève de FMT-01.

## C · Choisir comment les coureurs participent

Pour chaque course, l’organisateur décide qui reçoit les inscriptions, qui paie, quand les places deviennent disponibles et quels services suivent. La visibilité de la fiche, l’accès aux places et le prix sont des choix distincts.

### INS-01 · Ouvrir un 10 km gratuit et intégré · C/H

- **Situation.** « La commune finance notre 10 km. Je veux une liste de participants et des dossards, avec un départ unique et 250 places. Le coureur ne paie rien. »
- **But et contraintes.** Obtenir des inscriptions nominatives et un suivi terrain avec un paramétrage court.
- **Décisions.** Choisir l’inscription intégrée et gratuite pour le coureur, définir les informations nécessaires, le quota et la fenêtre. Vérifier les frais éventuels de plateforme séparément.
- **Divergence et parcours.** Le prix nul laisse subsister les règles d’éligibilité, la confirmation et les suites terrain. Le détail de la facturation d’une inscription publique gratuite est à confirmer avec l’offre actuelle.

### INS-02 · Ouvrir des inscriptions publiques payantes · C/H/X

- **Situation.** « Je vends des places pour le semi. Un tarif réduit se termine dans dix jours. Je veux que les règlements arrivent sur le compte de cette édition. Mon compte SATIM n’est pas encore prêt. »
- **But et contraintes.** Préparer prix et calendrier tout en conservant la possibilité d’annoncer l’édition.
- **Décisions.** Choisir le compte par défaut ou dédié, définir prix et dates applicables, vérifier l’état du paiement et décider quand ouvrir. Après un paiement incertain, vérifier son résultat réel avant de demander une nouvelle tentative.
- **Divergence et parcours.** Le compte, le tarif effectif et SATIM deviennent déterminants à l’ouverture payante. Le processus de validation du compte est ouvert. Une preuve de virement en libre-service pour une inscription publique est incompatible.

### INS-03 · Publier une course qui s’inscrit ailleurs · H/X

- **Situation.** « Ma fédération reçoit déjà les inscriptions et les paiements. Je veux rendre ma course visible sur NEJRI et envoyer les coureurs vers notre portail. »
- **But et contraintes.** Garder le canal contractuel en place et éviter deux registres pour la même course.
- **Décisions.** Choisir l’URL, l’autorité qui communique les places et les ouvertures, puis prévoir quoi faire d’un lien indisponible ou du changement de prestataire.
- **Divergence et parcours.** L’action publique mène au tiers. Le scénario historique de redirection exclut quotas opposables, paiements, dossards, Pass et frais de dossards intégrés pour ces inscriptions. Un usage dissocié de résultats ou de services terrain nécessiterait un autre périmètre à valider.

### INS-04 · Combiner une course intégrée et une course externe · H

- **Situation.** « Le 10 km de mon club s’inscrit sur NEJRI. Pour le semi, la ligue impose son portail. On partage le même événement, un retrait sur le même site et un programme commun. »
- **But et contraintes.** Présenter une seule édition avec deux autorités d’inscription et éviter d’agréger des chiffres de nature différente.
- **Décisions.** Confirmer le canal par course, préparer des consignes de guichet adaptées et décider ce qui peut être partagé entre les deux listes. Identifier qui traite une demande reçue au mauvais endroit.
- **Divergence et parcours.** Préciser l’origine des dossiers et qui détient les données. L’ensemble hybride et l’application de la règle « une seule course par événement » à une liste externe non intégrée doivent être validés.

### INS-05 · Distribuer des places privées ou prises en charge · C/X

- **Situation.** « Je garde vingt places pour les invités du partenaire et j’organise une épreuve scolaire fermée. Les invités ordinaires remplissent leur dossier et je saisis quelques cas exceptionnels. »
- **But et contraintes.** Préserver les places publiques restantes et savoir à qui incombent les frais.
- **Décisions.** Définir le périmètre privé et les places réservées. Choisir invitation avec paiement par le coureur ou prise en charge, ou création manuelle autorisée selon le cas. Prévoir qui contrôle le dossier.
- **Divergence et parcours.** En plus de l’inscription publique éventuelle, deux entrées coexistent. L’invitation garde le parcours normal et l’inscription manuelle est une action explicite du responsable ou du superadmin.

### INS-06 · Accueillir des personnes sans inscription · H

- **Situation.** « À côté du 10 km, j’organise une marche de quartier ouverte. Je veux annoncer l’heure et le lieu. Certains habitants viennent avec leurs enfants spontanément. »
- **But et contraintes.** Garder une information claire sur l’accès et prévoir le comptage ou l’accueil dont le site a besoin.
- **Décisions.** Distinguer une marche sans inscription d’une course gratuite avec quota et dossier. Définir si la marche offre un accueil libre seul, un pointage ou des résultats.
- **Divergence et parcours.** Il faut pouvoir expliquer ce qui est accessible sans dossier, dossard ni Pass. Le statut des personnes, le traitement d’un classement et la coexistence éventuelle avec une inscription facultative restent à arbitrer.

### INS-07 · Changer de canal après l’avoir choisi · C/H/X

- **Situation.** « Le portail retenu par mon partenaire tombe à l’eau. Je veux reprendre les inscriptions sur NEJRI. Certaines personnes ont peut-être déjà payé. L’inverse peut aussi arriver si un contrat change. »
- **But et contraintes.** Conserver les engagements pris et éviter le double paiement ou la disparition d’un dossier.
- **Décisions.** Distinguer un brouillon intact, un lien déjà publié, des dossiers engagés ou des paiements confirmés. Déterminer l’autorité sur chaque dossier et la marche à suivre avant une nouvelle ouverture.
- **Divergence et parcours.** Avant exposition ou engagement, reconfigurer les choix est envisageable. Une bascule publiée requiert une révision et un traitement des dossiers. L’import, la coexistence et les transitions après engagement sont à valider. Effacer les transactions en changeant de canal est incompatible.

### INS-08 · Ouvrir par périodes et ajuster des places · C/H

- **Situation.** « J’ouvre d’abord le 10 km. Le semi ouvrira quand le départ est validé. Au semi, je prévois une fenêtre partenaires, puis le public et peut-être des places libérées. »
- **But et contraintes.** Faire correspondre dates, accès, tarifs, quotas réels et messages tout en restant libre d’avancer sur chaque course.
- **Décisions.** Choisir périodes et capacité par périmètre, réserver une part du total, fermer ou rouvrir une fenêtre et traiter les places qui se libèrent selon les règles retenues. Si une course est ajoutée après l’annonce, vérifier son effet sur la capacité et les postes communs avant de l’exposer.
- **Divergence et parcours.** Une édition visible peut réunir une course ouverte, une autre annoncée et un SAS réservé. Complet, fermé et à venir demandent des actions distinctes. Liste d’attente, libération automatique et réouverture en présence de dossiers en cours sont à cadrer.

## D · Préparer les opérations que la création rend possibles

Ces situations partent de décisions prises durant la préparation. Elles vérifient les conséquences sur Dossards, Staff et Jour J lorsque les mêmes personnes, lieux ou courses se croisent.

### OPS-01 · Prévoir un retrait commun, parfois le matin même · C

- **Situation.** « Un guichet remet tous les dossards dimanche matin. Une deuxième équipe contrôle l’entrée au départ un peu plus loin. »
- **But et contraintes.** Organiser une remise simple avec un lieu, un créneau et les éléments à remettre. Savoir ensuite qui s’est présenté au départ.
- **Décisions.** Fixer le lieu et les consignes, configurer une session commune, puis préparer le poste de check-in distinct et les habilitations.
- **Divergence et parcours.** Un même jour et un même site déclenchent deux gestes distincts. La remise reste dans Dossards. Jour J enregistre la présence au départ, y compris lorsqu’un coureur équipé la veille ne se présente pas.

### OPS-02 · Répartir les retraits entre plusieurs lieux et populations · C/H

- **Situation.** « Les locaux retirent vendredi au club, les coureurs de loin samedi près du départ, et le SAS élite reçoit une puce spécifique. Je n’ai qu’une adresse textuelle pour le deuxième site. »
- **But et contraintes.** Éviter un aller-retour et prévoir le matériel requis en respectant les populations concernées.
- **Décisions.** Définir horaires, filtres, matériels, possibilités de procuration et consignes géographiques. Déterminer si un coureur peut choisir parmi plusieurs sessions admissibles.
- **Divergence et parcours.** Repérer les groupes sans accueil ou ceux qui disposent de plusieurs options. Une destination précise rend la carte utile. Les règles de priorité entre sessions et la capture de pièces sont à valider.

### OPS-03 · Affecter le staff au moment où il devient disponible · C/H/X

- **Situation.** « Lina tient le retrait général vendredi, puis le check-in du SAS B dimanche. Elle aide aussi sur un autre événement. Une personne annule au dernier moment. »
- **But et contraintes.** Garder chaque poste identifiable, anticiper les conflits et donner uniquement les accès nécessaires.
- **Décisions.** Prévoir les missions, inviter des agents, choisir leurs habilitations et périmètres, remplacer un agent et retrouver son contact depuis sa course ou son poste.
- **Divergence et parcours.** Une personne peut avoir plusieurs affectations. La portée événement est établie et les portées course/SAS relèvent du raffinement à valider. Un agent sans habilitation terrain ou hors de son périmètre ne peut opérer le poste.

### OPS-04 · Choisir dès la préparation comment identifier les résultats · C/H

- **Situation.** « Le semi a un chronométreur, le petit trail sera saisi par le club. Je veux donner les départs et vérifier les listes même si le réseau est médiocre. »
- **But et contraintes.** Retrouver la bonne course au check-in, au départ puis au rapprochement des résultats. Les courses évoluent en parallèle et peuvent finir dans un autre ordre que prévu.
- **Décisions.** Choisir la source des résultats par course, le périmètre des dossards et le responsable de validation. Préparer un fonctionnement dégradé et les besoins d’export ou de contact.
- **Divergence et parcours.** La preuve de départ, le temps chronométré et la publication du résultat sont des informations différentes. Les modes saisie, import Excel et import MYLAPS sont spécifiés. L’origine des résultats de dossiers externes, la portée de l’export et l’offline avancé nécessitent un cadrage.

## E · Réviser une édition qui a déjà des engagements

La portée, la version visible, le moment et les personnes déjà engagées déterminent les conséquences d’un changement. L’impact peut toucher des inscriptions en cours, confirmées, payées ou déjà équipées.

### VIE-01 · Réviser les règles après la publication · C/H/X

- **Situation.** « Après l’ouverture, la mairie réduit la capacité. Le sponsor change aussi le tarif futur et je dois remplacer une consigne. Des coureurs ont commencé, payé ou déjà reçu leur dossard. »
- **But et contraintes.** Corriger les informations et connaître l’impact avant diffusion. Une autre course de l’édition continue normalement.
- **Décisions.** Identifier le périmètre, vérifier la règle héritée, la capacité déjà engagée, la date d’effet et les personnes à informer. Préparer une révision avant diffusion d’un changement important.
- **Divergence et parcours.** La version publique reste consultable pendant le travail. Les règles pour dossiers en cours, réductions de capacité sous l’occupation et nouvelles acceptations doivent être arbitrées. Réécrire des paiements déjà réalisés ou masquer leur historique est incompatible.

### VIE-02 · Reporter et garder l’historique · C/H

- **Situation.** « Une alerte météo nous oblige à décaler l’événement. Certains coureurs ont retiré leur dossard. Je n’ai pas encore de nouvelle date ferme. »
- **But et contraintes.** Arrêter de communiquer l’ancien horaire comme valable, préserver l’identité de l’édition et préparer les conséquences.
- **Décisions.** Identifier les courses et créneaux touchés, préserver date et communications précédentes, définir quand communiquer une nouvelle date et traiter les dossiers ou frais selon la politique retenue.
- **Divergence et parcours.** Le report est un changement de date qui conserve l’historique. Le cas sans nouvelle date, le sort des créneaux déjà proposés et les options offertes aux coureurs restent à préciser.

### VIE-03 · Annuler toute l’édition · C/H/X

- **Situation.** « Le site n’est plus disponible. J’annule l’édition qui comprend des participants gratuits, des invités et des paiements SATIM. Une course pouvait être suivie par un prestataire distinct. »
- **But et contraintes.** Informer chacun, éviter de nouveaux engagements et suivre les remboursements selon leur source.
- **Décisions.** Confirmer portée et motif, recenser paiements et dossiers, déclencher le traitement prévu et suivre les cas en attente, échoués ou à clôturer manuellement.
- **Divergence et parcours.** L’état d’annulation de l’édition est distinct du résultat des remboursements. L’organisation porte leur coût. Le remboursement des inscriptions externes, si ce canal est retenu, doit rester sous l’autorité compétente.

### VIE-04 · Annuler une seule course ou réorganiser un SAS · C/H

- **Situation.** « La partie montagne est impraticable. Je dois annuler le trail 35 km et je peux garder le 12 km. Une autre fois, c’est un guichet de départ qui ferme et je dois regrouper deux SAS. »
- **But et contraintes.** Maintenir les courses et opérations viables et informer les seules populations touchées.
- **Décisions.** Choisir entre annulation de course et réaffectation de SAS, identifier les dossards et tâches touchés, puis vérifier les capacités de destination et les consignes.
- **Divergence et parcours.** Le périmètre de changement est la course ou le SAS. La course a un état annulé prévu. Les modalités de remboursement partiel et la disponibilité d’une commande de fermeture ou fusion de SAS restent à définir.

### VIE-05 · Recevoir une demande de changement de course · C/H/X

- **Situation.** « Une participante inscrite au semi me demande le 10 km. Elle a payé plus cher et son dossard semi est déjà attribué. »
- **But et contraintes.** Traiter la demande en préservant le paiement, le quota et la traçabilité, avec une seule participation active à l’édition.
- **Décisions.** Identifier si la demande concerne un SAS de la même course ou une autre course. Dans ce dernier cas, vérifier les chemins autorisés, l’éligibilité et les conséquences financières avant de s’engager.
- **Divergence et parcours.** La réaffectation de SAS est prévue. Le changement direct de course est exclu de la V1 historique et nécessite une décision produit actuelle. Une deuxième participation à l’édition est incompatible.

### VIE-06 · Terminer l’édition et capitaliser pour la suivante · C/H

- **Situation.** « L’édition est terminée sur le terrain. Je dois encore corriger un temps, transmettre les résultats au club et préparer l’année prochaine. Je souhaite libérer les agents qui n’ont plus de mission. »
- **But et contraintes.** Garder les résultats et l’historique consultables pendant que les dernières opérations se terminent. Une autre édition peut déjà être en préparation.
- **Décisions.** Vérifier quels résultats et exports sont prêts, quels accès retirer et quels réglages reprendre. Définir ce que la clôture opérationnelle permet encore de corriger.
- **Divergence et parcours.** La fin des départs, la clôture d’une course, la publication des résultats et le lancement de la prochaine édition peuvent se produire à des moments distincts. La conservation des accès après la dernière opération, la visibilité après clôture et les conditions de correction sont à préciser.
