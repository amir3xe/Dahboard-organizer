# Recette de la maquette organisateur · 16 décembre 2026

Cette passe reprend les scénarios de l’[audit du 16 décembre](AUDIT-ORGANISATEUR-2026-12-16.md). Pour les rejouer, ouvrir les Foulées de la Casbah et recharger entre les scénarios indépendants. Les libellés « Bouton » sont volontaires. Les icônes, infobulles et noms accessibles distinguent les actions.

## Navigation

| Parcours testé | Résultat observé |
| --- | --- |
| Course A → Inscriptions → SAS B → Course B | Le registre reste ouvert. La sélection du SAS de la course A disparaît. |
| Course A → SAS → Course C | La course C indique « Départ unique ». Le formulaire d’ajout de SAS reste accessible. |
| Mobile → sélecteur de course → Plus → Tarifs | Le menu donne accès aux sections secondaires. Jour J reste accessible directement. |

Le menu latéral porte les événements et les courses. La barre horizontale porte les sections de la sélection. Les SAS restent facultatifs. La barre a été mesurée à neuf largeurs entre 427 et 2 048 pixels CSS. Le sélecteur et le formulaire d’ajout de course ont aussi été ouverts à 380 pixels.

## Cycle de vie

| Parcours testé | Résultat observé |
| --- | --- |
| Programme → Préparation → Report au 24 mars 2027 | Historique avant/après, calendrier de Pilotage actualisé, départ de B conservé à 09 h et message retrouvé dans Communication. |
| Course B → Général → Report sans date → Report daté | L’aperçu indique des inscriptions suspendues, puis la course retrouve son heure. La date de A reste inchangée. |
| Ouverture globale → Annulation de B | Le brouillon cible deux dossiers. Le paiement du dossard 307 donne un remboursement en attente. A garde ses deux inscrits et son accès public. |
| Annulation de l’événement après B | Quatre dossiers supplémentaires sont ciblés. Les deux paiements confirmés donnent deux remboursements distincts, pour 4 600 DZD au total. |
| Course A → SAS → Réaffectation vers le SAS B | Le registre du SAS d’accueil regroupe les deux inscriptions. |

## Jour J, résultats et clôture

| Parcours testé | Résultat observé |
| --- | --- |
| Course B → SAS C → départ à 09 h 07 → correction à 09 h 08 | Le départ courant et la trace d’origine restent consultables. La correction demande un motif. |
| Nouvelle course à départ unique → ouverture du check-in → départ | Le parcours fonctionne sans SAS et sans participant de démonstration. |
| Incident sur le SAS C → Clôture → résolution | Un incident ouvert apparaît dans le bilan. Le compteur revient à zéro après résolution. |
| Course A → classement → diffusion → attribution du Podium Masters → correction | Le temps initial de 00:40:10 reste dans la version 1. La correction à 00:41:20 appelle une nouvelle validation et signale un lot à revoir. La version 2 se diffuse séparément. |
| Clôture avec des points ouverts → édition suivante sans les récompenses | La clôture demande une confirmation. La copie testée dans un navigateur isolé contient trois courses, zéro inscription et zéro récompense. |

## Du registre au retrait

Les essais ci-dessous utilisent la Casbah. Recharger la page entre deux lignes pour revenir aux données de départ.

| Point d’entrée et parcours | Résultat vérifié dans le navigateur |
| --- | --- |
| [Course A · Registre](http://localhost:3003/organisateur#event=casbah&vue=inscriptions&course=a) → sélectionner les deux dossiers → actions groupées → changer de course | La course puis le SAS sont requis. Vers B / SAS C, le 02 change de départ. Le 01 reste sur A avec le motif du contrôle individuel. Le bilan ouvre le registre d’arrivée. |
| [Course C · Registre](http://localhost:3003/organisateur#event=casbah&vue=inscriptions&course=c) → importer les lignes proposées | Deux dossiers sont ajoutés. Le doublon et la ligne sans nom restent dans le bilan. Rejouer le même import propose zéro ajout. L’export et la confirmation groupée sont accessibles depuis le registre. |
| [Course A · Numéros](http://localhost:3003/organisateur#event=casbah&vue=retraits&course=a&cible=Num%C3%A9ros) → attribution au 02 | Le 104 est occupé et le 350 réservé. Le 155 remplace le 192. Un numéro réservé renvoie à la réserve correspondante. |
| Course C → importer → Numéros → sélectionner les deux nouveaux inscrits → démarrer à 349 | Les propositions 349 et 360 contournent la plage partenaire 350–359. Le bilan ouvre chaque dossier. |
| [Course A · À vérifier](http://localhost:3003/organisateur#event=casbah&vue=inscriptions&course=a&filtre=dossiers) → participant 02 | L’extrait de classement agrandi indique 00:42:18. La suggestion ouvre le formulaire prérempli sur le SAS A. Quitter sans enregistrer garde le SAS B. |
| Même dossier → vérification rapide → refuser → reprendre → valider | Le refus exige un motif. La confirmation retire le dossier de la file et verrouille le nº 192. Les deux décisions restent dans l’historique. |
| Course C → importer deux inscrits → À vérifier → vérification rapide | Confirmer le premier et garder le second à revoir donne un bilan de 1 et 1. Le second reste dans la file. |
| [SAS B · Guichet 02](http://localhost:3003/organisateur#event=casbah&vue=retraits&course=a&sas=a2) → dossard 192 → retrait par un mandataire | Le dossier et le paiement en attente imposent une dérogation motivée. Le nom du tiers, les pièces, l’opérateur, l’heure et le pack figurent dans la trace du retrait. Le stock M passe de 30 à 29. L’annulation motivée rétablit 30 et conserve la trace. |
| Guichet 02 → Matériel et packs → répartition | Une quantité supérieure au stock est signalée. Avec zéro M au guichet, la remise permet de choisir L et de poursuivre. |
| Parcours continu à 390 px → Course C → charger un CSV de deux lignes identiques → dossier → numéro → confirmation → remise personnelle | Un seul inscrit est créé. Son nº 101 se verrouille après validation. Le dossier affiche le retrait au guichet commun et le contrôle du pass QR. |

Les vues Registre, Vérification rapide, Numéros, Matériel et packs et Remise ont été contrôlées à 360, 390, 768, 1 024, 1 440 et 1 920 px. Les tableaux larges gardent leur propre défilement. Sur mobile, la commande d’agrandissement précède la décision.

### Hypothèses de maquette

- La plage de dossards est commune à l’événement. Les réservations de places restent distinctes. Le verrouillage suit la confirmation ou la remise. Les mouvements collectifs écartent les dossiers avec une remise, un pointage ou un résultat enregistré.
- Les suggestions comparent le chrono saisi aux bornes du SAS. Le changement reste soumis à une confirmation de l’organisateur.
- Un créneau peut autoriser le mandataire. La démonstration l’autorise au guichet 02. Les stocks sont répartis par créneau et par variante. Pour la préparation, un pack accessible à plusieurs créneaux est compté au premier créneau compatible.
- L’import accepte un CSV simple avec la colonne Nom et, en option, E-mail et Taille. Une feuille Excel ouvre des lignes fictives modifiables. L’export compatible Excel est un CSV séparé par des points-virgules. Les rapprochements de noms ou d’adresses servent à illustrer les doublons possibles.

## Limites à garder en tête

- Le catalogue local conserve les fiches d’événement. Les décisions, les données de course simulées, les choix de reprise et les versions du classement vivent dans la session de la page.
- Les messages restent en brouillon. L’avis public est proposé dans l’aperçu à republier. La diffusion des résultats est consultable dans Jour J. Aucun service d’envoi, de paiement ou de chronométrage externe n’est sollicité.
- Le rang général saisi reste prioritaire. Une correction de temps signale les attributions à vérifier et laisse la décision de classement à l’organisateur.
- La clôture avec des opérations ouvertes est une hypothèse UX. La maquette exige un accord explicite et garde ces opérations consultables.
