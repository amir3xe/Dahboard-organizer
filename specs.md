# NEJRI — Spécification produit

**Version :** 1.3  
**Statut :** Référence produit

> Cette spécification définit **ce qu'est NEJRI, pour qui, quels sont ses concepts métier, quelles
> fonctionnalités il propose, qui peut faire quoi et quelles sont les principales règles du
> produit**.
>
> Elle ne décrit ni le wireframe, ni les routes, ni la base de données, ni l'implémentation
> technique. Le wireframe Figma est un **support visuel indicatif** des parcours et de l'intention
> recherchée : il est imparfait et peut être modifié librement lorsqu'une meilleure solution
> améliore l'expérience ou la navigation.

---

# 1. NEJRI en une minute

NEJRI est une **plateforme SaaS dédiée au running en Algérie**.

Elle réunit trois besoins :

- **Coureur :** trouver une course, vérifier qu'il peut y participer, s'inscrire, payer, suivre son
  inscription, recevoir les informations utiles, utiliser son Pass de course et consulter ses
  résultats ;
- **Organisation :** créer et gérer ses événements et ses courses, définir leurs règles, gérer les
  inscriptions, les participants, les dossards, les agents, les retraits et les opérations terrain ;
- **NEJRI :** administrer, contrôler, facturer et maintenir la qualité de l'ensemble de la
  plateforme.

**Marché initial :** Algérie  
**Extension possible :** Tunisie / Afrique du Nord  
**Langues prévues :** français, arabe, anglais  
**Devise principale :** DZD

---

# 2. Concurrents et références

Ces plateformes servent de **références produit et UX**. Elles ne constituent pas une liste de
fonctionnalités à copier.

| Plateforme      | Positionnement                                        | Ce qu'on observe                                               |
| --------------- | ----------------------------------------------------- | -------------------------------------------------------------- |
| **DZ Moves**    | Concurrent national direct                            | découverte, inscriptions, événements, profil, résultats        |
| **Finishers**   | Découverte / calendrier en France                     | catalogue, recherche, filtres, présentation des courses        |
| **njuko**       | Inscription et gestion d'événements, France / Europe  | inscriptions, participants, opérations et gestion organisateur |
| **RunSignup**   | Plateforme tout-en-un, États-Unis                     | inscription, gestion d'événement, RaceDay, reporting           |
| **Race Roster** | Inscription et gestion d'événements, Amérique du Nord | participants, communication et opérations                      |

**Positionnement recherché :** une expérience extrêmement simple pour le coureur, combinée à une
plateforme très complète et configurable pour l'organisation, adaptée au contexte algérien.

**MYLAPS** est une référence d'intégration pour les résultats et le chronométrage, pas un concurrent
principal. **UTMB Index**, **ITRA** et d'autres sources reconnues servent notamment à vérifier
automatiquement certaines conditions de performance.

---

# 3. Objectifs du produit

## Objectifs principaux

- Devenir une référence pour **trouver et rejoindre les courses en Algérie**.
- Rendre l'inscription **simple, courte et autonome**, même lorsqu'une course possède de nombreuses
  conditions particulières.
- Ne demander au coureur que les informations réellement nécessaires à la course choisie.
- Donner au coureur un espace unique pour suivre ses participations, ses échéances et les actions
  qu'il doit accomplir.
- Donner à l'organisation **un maximum de possibilités utiles** pour configurer et gérer ses
  courses.
- Réduire le travail manuel autour des inscriptions, justificatifs, paiements, dossards, retraits et
  communications.
- Permettre à NEJRI de conserver un **contrôle administratif, financier et opérationnel fort**.
- Construire une base solide permettant d'ajouter progressivement des services autour du running.

## NEJRI doit éviter

- d'être uniquement un annuaire ;
- de devenir un ERP inutilement complexe ;
- de multiplier les règles ou écrans sans valeur métier ;
- de reproduire des modèles étrangers sans adaptation au marché local.

---

# 4. Fonctionnalités clés

Le cœur de NEJRI repose sur :

1. Découverte des événements et des courses
2. Pages publiques des événements, courses et organisations
3. Inscription adaptative selon les conditions de la course
4. Sauvegarde et reprise d'une inscription
5. Accueil personnalisé, actions prioritaires et rappels
6. Suivi des événements et des séries d'événements
7. Paiement des inscriptions par SATIM
8. Gestion des conditions, catégories et justificatifs
9. Vérification automatique de certaines conditions de performance
10. Pass de course avec QR code
11. Mes courses et résultats personnels
12. Création et gestion complète des événements et des courses
13. Gestion des inscriptions, participants et dossards
14. Invitations et inscriptions manuelles
15. Agents et opérations terrain
16. Gestion et publication des résultats
17. Notifications et communication
18. Documents légaux et gestion des consentements
19. Administration globale de NEJRI
20. Abonnements, commissions, facturation et suivi financier
21. Conseils et programmes de course

---

# 5. Priorités P0 → P3

- **P0 — indispensable :** nécessaire au lancement du cœur de NEJRI.
- **P1 — important :** forte valeur produit et à intégrer rapidement.
- **P2 — avancé :** utile, mais non indispensable au cœur initial.
- **P3 — futur :** extension, intégration ou fonctionnalité à développer après le cœur du produit.

La priorité indique la **valeur produit**, pas l'ordre des tâches techniques.

---

# 6. Rôles exacts

NEJRI distingue **quatre rôles d'accès**. L'Agent est une seule catégorie de personne à laquelle une
ou deux habilitations opérationnelles peuvent être attribuées.

| Rôle                           | Qui ?                                   | Responsabilité principale                                                                                           |
| ------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Coureur**                    | personne participant à une course       | découvrir, s'inscrire, payer, suivre sa participation, utiliser son Pass et consulter ses résultats                 |
| **Responsable d'organisation** | personne responsable d'une Organisation | gérer l'Organisation, ses événements, ses courses, ses inscriptions, ses participants, ses agents et ses opérations |
| **Agent**                      | personne mandatée par une Organisation  | exécuter les opérations qui lui sont confiées selon ses habilitations                                               |
| **Superadmin NEJRI**           | équipe NEJRI                            | administrer, contrôler, facturer et intervenir sur l'ensemble de la plateforme                                      |

## 6.1 Habilitations de l'Agent

Un Agent peut recevoir une ou deux habilitations :

- **Inscriptions & paiements :** traiter les dossiers d'inscription, contrôler les justificatifs et
  suivre les paiements et remboursements dans le périmètre autorisé ;
- **Terrain :** gérer les retraits, scanner les Pass, effectuer les contrôles, enregistrer les
  check-in et suivre la remise des équipements.

Un même Agent peut recevoir les deux habilitations. Il reste **un seul Agent** et peut être affecté
à plusieurs événements.

## 6.2 Règles d'accès

- Une Organisation possède **un seul Responsable d'organisation** sur NEJRI.
- Une Organisation peut avoir plusieurs Agents.
- Le Responsable dispose du périmètre complet de son Organisation.
- Un Agent agit uniquement dans son périmètre d'affectation et selon ses habilitations.
- Le Superadmin travaille au niveau de l'ensemble de la plateforme.
- Les accès Coureur, Responsable, Agent et Superadmin sont indépendants.
- Une même adresse e-mail peut être utilisée dans plusieurs accès indépendants sans mélange de
  permissions.

## 6.3 Organisation référencée avant son arrivée

NEJRI peut référencer une Organisation et ses événements **avant que son Responsable ne rejoigne la
plateforme**.

Dans ce cas :

- la présence publique est clairement indiquée comme **non revendiquée** ;
- NEJRI ne laisse pas penser que l'Organisation gère officiellement sa présence sur la plateforme ;
- les événements associés suivent le même principe ;
- lorsque l'Organisation rejoint NEJRI, son Responsable peut **revendiquer et reprendre sa
  présence**.

Avant cette reprise, le futur Responsable fournit un dossier permettant à NEJRI de vérifier son
identité et son habilitation à représenter l'Organisation.

---

# 7. Concepts métier

Cette section utilise volontairement des **termes métier**. Les noms techniques seront définis
séparément pour le développement.

## 7.1 Cœur du produit

| Concept                        | Définition                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| **Coureur**                    | personne utilisant NEJRI pour participer à une course                                    |
| **Profil coureur**             | informations personnelles et sportives réutilisables                                     |
| **Organisation**               | structure qui porte et organise des événements                                           |
| **Agent**                      | personne mandatée par une Organisation pour réaliser des opérations précises             |
| **Série d'événements**         | ensemble d'éditions d'un même événement récurrent                                        |
| **Événement**                  | édition précise d'une manifestation sportive                                             |
| **Numéro d'édition**           | numéro permettant d'identifier la place d'un Événement dans sa Série                     |
| **Course**                     | épreuve précise d'un Événement à laquelle un Coureur s'inscrit                           |
| **Catégorie**                  | groupe défini par un ensemble de conditions d'éligibilité ou de participation            |
| **SAS de départ**              | groupe de départ pouvant avoir ses propres conditions et règles                          |
| **Condition de participation** | règle qu'un Coureur doit respecter pour pouvoir s'inscrire ou participer                 |
| **Inscription**                | participation d'un Coureur à une Course                                                  |
| **Dossard**                    | numéro attribué à une Inscription                                                        |
| **Pass de course**             | pass numérique associé à une Inscription et utilisé notamment pour les contrôles terrain |
| **Justificatif**               | document, résultat ou information permettant de vérifier une condition                   |
| **Preuve de performance**      | justificatif permettant de démontrer une performance exigée par une Course               |
| **Résultat**                   | performance publiée pour une Inscription                                                 |

## 7.2 Opérations, commerce et communication

| Concept                    | Définition                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Invitation**             | invitation envoyée à une personne afin qu'elle réalise une inscription selon le parcours normal de la Course |
| **Inscription manuelle**   | inscription créée directement par un Responsable ou un Superadmin en dehors du parcours normal du Coureur    |
| **Revente de dossard**     | revente anonyme d'un Dossard entre Coureurs selon les règles de NEJRI                                        |
| **Session de retrait**     | ensemble de périodes, lieu et population concernés par un retrait                                            |
| **Paiement d'inscription** | paiement d'une Inscription par le Coureur via SATIM                                                          |
| **Facture NEJRI**          | somme due par une Organisation à NEJRI au titre des services et opérations facturés                          |
| **Abonnement**             | offre donnant à une Organisation accès aux services NEJRI                                                    |
| **Solde de facturation**   | montant ou crédit restant à appliquer aux prochaines factures d'une Organisation                             |
| **Notification**           | message envoyé à propos d'une action, d'un statut, d'une échéance ou d'un événement                          |
| **Média**                  | image ou fichier utilisé dans le produit                                                                     |

## 7.3 Conseils et programmes

| Concept                      | Définition                                                                 |
| ---------------------------- | -------------------------------------------------------------------------- |
| **Conseil**                  | contenu éditorial court destiné à aider le Coureur dans sa pratique        |
| **Programme d'entraînement** | programme préparé à l'avance et proposé au Coureur comme contenu structuré |

## 7.4 Contenus légaux et éditoriaux

| Concept                       | Définition                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------- |
| **Document légal**            | document contractuel ou d'information applicable à un utilisateur ou à une Organisation   |
| **Version de document légal** | version publiée d'un document, conservée pour assurer l'historique et la traçabilité      |
| **Acceptation**               | preuve qu'un utilisateur a accepté une version donnée d'un document applicable            |
| **Contenu éditorial**         | contenu public géré par NEJRI, pouvant être partagé ou spécifique à un espace utilisateur |

## Relation centrale

```text
Organisation
    └── Série d'événements (facultative)
          └── Événement
                └── Course
                      └── Inscription
                            ├── Coureur
                            ├── Paiement d'inscription
                            ├── Justificatifs
                            ├── Dossard
                            ├── Pass de course
                            └── Résultat
```

> **Participant** n'est pas un type de compte supplémentaire : c'est un Coureur dans le contexte
> d'une Inscription.
>
> Une **Série d'événements** n'est pas obligatoire. Un Événement peut exister seul ou appartenir à
> une Série. Le numéro d'édition appartient à l'Événement.

---

# 8. Expérience et inscription du Coureur

## 8.1 Création du compte

Le compte reste **très léger**. Il peut être créé avec :

- nom ;
- prénom ;
- e-mail ;
- mot de passe, ou connexion Google.

Aucune autre information n'est imposée au moment de la création du compte.

## 8.2 Inscription sans compte préalable

Le Coureur peut commencer et réaliser le parcours d'inscription **sans créer de compte au
préalable**.

À la fin d'une inscription réalisée sans connexion, NEJRI doit fortement proposer de rattacher la
participation à un compte :

- connexion avec Google ; ou
- création d'un mot de passe et confirmation de l'e-mail.

Le Coureur peut refuser, mais la création du compte reste le parcours recommandé afin de conserver
sa participation, recevoir les informations et retrouver facilement ses prochaines actions.

## 8.3 Sauvegarde et reprise d'une inscription

Toute inscription commencée doit être **sauvegardée automatiquement**.

Le Coureur doit pouvoir reprendre **exactement là où il s'est arrêté**, sans recommencer les étapes
déjà réalisées.

Lorsqu'il est connecté, sa progression doit être retrouvable sur ses autres appareils avec le même
accès.

Une inscription en cours est une priorité de son expérience et doit être clairement proposée avec
une action telle que **« Continuer votre inscription »**.

## 8.4 Actions et rappels prioritaires

Lorsqu'une action attend le Coureur, NEJRI doit la rendre immédiatement visible et accessible.

Cela peut concerner notamment :

- une inscription à terminer ;
- un paiement à effectuer ;
- un justificatif à fournir ou à corriger ;
- une validation à effectuer ;
- une session de retrait proche ou en cours ;
- une course proche ;
- toute autre action nécessaire ou importante pour sa participation.

Le principe est : **le Coureur ne doit jamais avoir à chercher ce qu'il doit faire ensuite**.

## 8.5 Accueil personnalisé du Coureur

Lorsqu'il est connecté, l'accueil doit d'abord montrer ce qui est le plus utile à sa situation.

Ordre général de priorité :

1. inscription ou action en cours ;
2. échéance, retrait ou autre action proche ;
3. course à venir ;
4. inscriptions terminées et résultats récents ;
5. découverte de nouveaux événements lorsqu'aucune action prioritaire n'est nécessaire.

Lorsqu'il n'a aucune action personnelle en attente, NEJRI revient à une logique de **découverte et
de recommandation d'événements**.

Lorsqu'il n'est pas connecté, l'expérience est également orientée vers la découverte d'un événement
ou d'une Course pertinente.

## 8.6 Suivre un Événement et une Série

Un Coureur peut **suivre un Événement** afin de recevoir les informations importantes qui le
concernent, notamment l'ouverture des inscriptions.

Lorsqu'un Événement appartient à une **Série d'événements**, le suivi s'étend automatiquement aux
prochaines éditions.

Dès que la date d'ouverture des inscriptions est connue, NEJRI peut prévenir les personnes qui
suivent l'Événement ou la Série, notamment par e-mail et notification dans NEJRI.

L'objectif est que le Coureur puisse commencer son inscription dès l'ouverture, sans avoir à
surveiller lui-même la date.

## 8.7 Informations demandées au moment de l'inscription

Lorsqu'un Coureur s'inscrit à une Course, NEJRI demande uniquement les informations nécessaires à
cette Course.

Selon les règles de l'Organisation, cela peut inclure :

- date de naissance ;
- sexe ;
- numéro de téléphone ;
- pays / wilaya / commune de résidence ;
- taille de T-shirt ;
- groupe sanguin ;
- contact d'urgence ;
- information médicale particulière ;
- licence sportive ;
- certificat médical ;
- preuve de performance ;
- SAS ou choix de départ ;
- autorisation parentale pour un mineur ;
- document ou formulaire fourni par l'Organisation à accepter ou à signer.

Le principe est : **le profil reste léger, puis les informations nécessaires apparaissent
dynamiquement lorsqu'elles deviennent utiles**.

## 8.8 Justificatifs et vérifications

### Licence sportive

Peut contenir :

- image du document ;
- numéro de licence ;
- saison de validité.

### Certificat médical

Peut contenir :

- image du certificat ;
- date de réalisation ;
- date de rappel souhaitée pour le renouvellement.

Chaque Organisation détermine les conditions d'acceptation du certificat et sa durée maximale de
validité. NEJRI peut vérifier automatiquement les règles fondées sur des dates.

### Preuve de performance

Une Course peut demander une performance minimale ou un score minimal.

La performance peut provenir :

- d'un résultat déjà présent sur NEJRI ;
- d'une source externe reconnue ;
- d'une capture ou d'un justificatif lorsque la vérification automatique n'est pas possible.

Lorsque cela est possible, NEJRI cherche à identifier la performance à partir de données telles que
le nom, le prénom, la date de naissance et, si nécessaire, le sexe, puis vérifie le temps, le score
ou l'index demandé.

Sources prévues en priorité : **résultats NEJRI, MYLAPS, UTMB Index, ITRA**, puis d'autres sources
compatibles.

---

# 9. Fonctionnalités complètes

## 9.1 Découverte et contenu public

| Fonctionnalité                       | Priorité | Qui ?      | Finalité                                                              |
| ------------------------------------ | :------: | ---------- | --------------------------------------------------------------------- |
| Accueil public                       |    P0    | Public     | orienter rapidement vers les courses                                  |
| Catalogue des événements             |    P0    | Public     | parcourir les événements disponibles                                  |
| Recherche de courses et d'événements |    P0    | Public     | retrouver rapidement une course                                       |
| Filtres de recherche                 |    P0    | Public     | réduire le catalogue selon les besoins                                |
| Page Événement                       |    P0    | Public     | comprendre l'événement et ses courses                                 |
| Page Course                          |    P0    | Public     | comprendre l'épreuve, son prix et ses conditions                      |
| Page de l'Organisation               |    P0    | Public     | connaître l'Organisation et ses événements                            |
| Résultats publics                    |    P0    | Public     | consulter les performances                                            |
| Galerie publique                     |    P1    | Public     | valoriser les événements et leur historique                           |
| Suivre un Événement                  |    P1    | Coureur    | recevoir les informations importantes et l'ouverture des inscriptions |
| Suivi automatique d'une Série        |    P1    | Coureur    | suivre les prochaines éditions sans nouvelle action                   |
| Calendrier prévisionnel              |    P2    | Public     | anticiper les prochaines éditions                                     |
| Recherche de course avancée          |    P3    | Coureur    | trouver une course selon des critères plus poussés                    |
| FAQ et aide publique                 |    P0    | Public     | réduire les blocages avant inscription                                |
| Contenus publics éditoriaux          |    P1    | Superadmin | gérer les contenus informatifs de NEJRI                               |

## 9.2 Compte et expérience Coureur

| Fonctionnalité                          | Priorité | Qui ?                   | Finalité                                                              |
| --------------------------------------- | :------: | ----------------------- | --------------------------------------------------------------------- |
| Création de compte                      |    P0    | Coureur                 | créer un compte rapidement                                            |
| Connexion et récupération               |    P0    | Coureur                 | accéder au compte                                                     |
| Connexion Google                        |    P0    | Coureur                 | simplifier l'accès                                                    |
| Profil coureur                          |    P0    | Coureur                 | conserver les informations utiles                                     |
| Gestion des justificatifs               |    P0    | Coureur                 | réutiliser les éléments déjà fournis                                  |
| Inscription à une Course                |    P0    | Coureur                 | cœur du produit                                                       |
| Inscription sans compte préalable       |    P0    | Coureur                 | supprimer une étape inutile avant l'inscription                       |
| Sauvegarde et reprise d'une inscription |    P0    | Coureur                 | reprendre exactement une inscription interrompue                      |
| Accueil personnalisé                    |    P0    | Coureur                 | afficher d'abord ce qui est utile à sa situation                      |
| Actions et rappels prioritaires         |    P0    | Coureur                 | ne jamais laisser une action nécessaire cachée                        |
| Suivi d'un Événement                    |    P1    | Coureur                 | être informé des prochaines étapes et de l'ouverture des inscriptions |
| Suivi automatique d'une Série           |    P1    | Coureur                 | ne pas devoir suivre chaque édition manuellement                      |
| Pass de course                          |    P0    | Coureur / Agent Terrain | faciliter le contrôle et le retrait                                   |
| Mes courses                             |    P0    | Coureur                 | centraliser les participations                                        |
| Résultats personnels                    |    P0    | Coureur                 | retrouver ses performances                                            |
| Modification d'inscription autorisée    |    P1    | Responsable             | corriger les informations autorisées                                  |
| Revente de dossard                      |    P1    | Coureur / Responsable   | permettre une sortie de participation sans annulation libre           |
| Calendrier personnel                    |    P1    | Coureur                 | suivre les prochaines courses                                         |
| Partage du Pass                         |    P1    | Coureur                 | faciliter son utilisation sur le terrain                              |

## 9.3 Inscription, conditions et paiement

| Fonctionnalité                                  | Priorité | Qui ?                                                  | Finalité                                                          |
| ----------------------------------------------- | :------: | ------------------------------------------------------ | ----------------------------------------------------------------- |
| Tunnel d'inscription adaptatif                  |    P0    | Coureur                                                | guider le Coureur selon les règles de la Course                   |
| Conditions de participation                     |    P0    | Responsable                                            | définir les règles que le Coureur doit respecter                  |
| Conditions d'éligibilité                        |    P0    | Responsable                                            | définir qui peut participer                                       |
| Catégories                                      |    P0    | Responsable                                            | définir les groupes et leurs conditions                           |
| Justificatifs requis                            |    P0    | Responsable                                            | définir les pièces et informations nécessaires                    |
| Vérification automatique des conditions simples |    P0    | Système                                                | contrôler les règles pouvant être déterminées automatiquement     |
| Preuve de performance                           |    P1    | Coureur / Responsable                                  | satisfaire une exigence de performance                            |
| Vérification automatique des performances       |    P1    | Coureur / Responsable / Système                        | vérifier une performance externe lorsque la source est compatible |
| Acceptation des conditions                      |    P0    | Coureur                                                | valider les règles de participation                               |
| Quotas et capacités                             |    P0    | Responsable                                            | limiter le nombre de places                                       |
| SAS de départ                                   |    P0    | Responsable                                            | gérer les groupes de départ et leurs conditions                   |
| Places réservées                                |    P0    | Responsable                                            | réserver certaines places                                         |
| SAS privés                                      |    P0    | Responsable                                            | empêcher leur sélection directe par le Coureur                    |
| Paiement de l'inscription par SATIM             |    P0    | Coureur / Système                                      | seul mode de paiement public pour le Coureur                      |
| Invitation                                      |    P0    | Responsable / Superadmin                               | inviter une personne à réaliser une inscription normale           |
| Inscription manuelle                            |    P0    | Responsable / Superadmin                               | créer directement une participation pour un cas particulier       |
| Suivi du paiement                               |    P0    | Coureur / Responsable / Agent Inscriptions & paiements | connaître l'état réel du paiement                                 |
| Revente de dossard                              |    P1    | Coureur / Responsable                                  | remettre automatiquement le dossard à un autre Coureur            |
| Tarification avancée                            |    P1    | Responsable                                            | gérer les variations de prix prévues                              |
| Codes promotionnels                             |    P2    | Responsable / Superadmin                               | appliquer des réductions définies par l'Organisation              |
| Liste d'attente                                 |    P2    | Coureur / Responsable                                  | exploiter les places libérées                                     |
| Remboursement après annulation d'un Événement   |    P1    | Responsable / Superadmin                               | traiter les remboursements selon le dispositif SATIM              |

### Règle de paiement du Coureur

Pour une inscription réalisée par un Coureur, **le seul moyen de paiement est SATIM e-payment**.

Il n'existe pas de parcours de preuve de paiement manuel pour le Coureur.

### Invitations

Une Invitation peut être créée par le Responsable ou par le Superadmin en indiquant notamment
l'adresse e-mail de la personne invitée et la Course concernée.

La personne invitée suit ensuite **le parcours normal d'inscription** et son dossier est traité
comme les autres inscriptions. Elle peut :

- payer elle-même via SATIM ;
- ou bénéficier d'une inscription prise en charge par l'auteur de l'Invitation.

Lorsque le paiement n'est pas demandé au Coureur, la participation est enregistrée comme prise en
charge par l'auteur de l'Invitation et les sommes concernées sont intégrées à la facturation
générale correspondante.

### Inscriptions manuelles

Le Responsable ou le Superadmin peut créer une Inscription manuelle lorsque le parcours normal ne
convient pas.

Cette inscription peut être créée :

- avec paiement déjà effectué ou non ;
- avec justificatif de paiement lorsqu'un document est nécessaire ;
- ou sans justificatif lorsqu'aucun paiement n'a lieu ou que le cas est traité autrement.

Le Coureur reçoit les informations utiles, notamment son Pass de course, par e-mail. Si une adresse
e-mail correspond déjà à un compte Coureur, l'Inscription lui est directement rattachée. Le système
doit ainsi rester suffisamment flexible pour gérer les cas particuliers sans créer de parcours
public incohérent.

### Paiement des inscriptions

Le paiement d'une inscription arrive directement à l'Organisation selon le dispositif SATIM. NEJRI
n'effectue pas de reversement de ces paiements.

Les commissions dues à NEJRI sont ensuite calculées et facturées séparément.

---

## 9.4 Organisations, séries et événements

| Fonctionnalité                                            | Priorité | Qui ?                    | Finalité                                                     |
| --------------------------------------------------------- | :------: | ------------------------ | ------------------------------------------------------------ |
| Création d'une Organisation                               |    P0    | Responsable / Superadmin | créer la structure qui porte les événements                  |
| Validation de l'Organisation                              |    P0    | Superadmin               | confirmer sa présence officielle sur NEJRI                   |
| Référencement d'une Organisation                          |    P0    | Superadmin               | enrichir le catalogue avant son arrivée                      |
| Revendication de l'Organisation                           |    P0    | Responsable / Superadmin | permettre au Responsable de reprendre sa présence            |
| Page publique de l'Organisation                           |    P0    | Responsable / Superadmin | présenter l'Organisation et ses événements                   |
| Création d'une Série d'événements                         |    P1    | Responsable / Superadmin | regrouper les éditions d'un même événement récurrent         |
| Gestion du numéro d'édition                               |    P1    | Responsable / Superadmin | identifier clairement chaque édition                         |
| Création d'un Événement à partir d'une édition précédente |    P1    | Responsable / Superadmin | préremplir les éléments réutilisables d'une nouvelle édition |
| Création d'un Événement                                   |    P0    | Responsable / Superadmin | créer une manifestation                                      |
| Édition et publication de l'Événement                     |    P0    | Responsable / Superadmin | maintenir et publier les informations                        |
| Annulation d'un Événement                                 |    P0    | Responsable / Superadmin | annuler un événement et déclencher le traitement prévu       |
| Report d'un Événement                                     |    P1    | Responsable / Superadmin | modifier la date tout en conservant l'historique             |
| Création d'une Course                                     |    P0    | Responsable / Superadmin | définir l'épreuve ouverte à l'inscription                    |
| Prix et quotas                                            |    P0    | Responsable / Superadmin | contrôler les prix et capacités                              |
| Période d'inscription                                     |    P0    | Responsable / Superadmin | piloter l'ouverture et la fermeture                          |
| Catégories et éligibilité                                 |    P0    | Responsable / Superadmin | définir qui peut participer                                  |
| Conditions et justificatifs                               |    P0    | Responsable / Superadmin | définir les informations et documents demandés               |
| SAS et conditions spécifiques                             |    P0    | Responsable / Superadmin | organiser les départs                                        |
| Places réservées et SAS privés                            |    P0    | Responsable / Superadmin | contrôler précisément les capacités                          |
| Parcours GPX                                              |    P1    | Responsable              | informer et préparer les participants                        |
| D+ et métriques de parcours                               |    P1    | Responsable / Système    | renseigner les caractéristiques du parcours                  |
| Dotations et équipements                                  |    P1    | Responsable              | préparer les retraits                                        |
| Sessions de retrait                                       |    P0    | Responsable              | définir quand, où et pour qui le retrait est possible        |
| Duplication d'une édition                                 |    P1    | Responsable              | accélérer les éditions récurrentes                           |
| Formats complexes multi-étapes                            |    P3    | Responsable              | couvrir les cas avancés                                      |

### Série d'événements

Une **Série d'événements** regroupe plusieurs éditions d'un même événement récurrent.

- un Événement peut appartenir à une Série ou exister seul ;
- chaque Événement peut porter un numéro d'édition ;
- une nouvelle édition peut être créée à partir de la précédente afin de préremplir la majorité des
  informations réutilisables ;
- le Responsable conserve la possibilité de modifier les informations propres à la nouvelle édition
  ;
- suivre une édition entraîne automatiquement le suivi des prochaines éditions de la Série.

---

## 9.5 Inscriptions, dossards et opérations terrain

Le terme **Opérations terrain** couvre les opérations réalisées sur place, notamment les retraits de
dossards, le contrôle des participants et la remise des équipements.

| Fonctionnalité                       | Priorité | Qui ?                                                     | Finalité                                                       |
| ------------------------------------ | :------: | --------------------------------------------------------- | -------------------------------------------------------------- |
| Liste des inscriptions               |    P0    | Responsable / Superadmin / Agent habilité                 | vue centrale des participations                                |
| Recherche et filtres                 |    P0    | Responsable / Agent / Superadmin                          | retrouver rapidement un Coureur                                |
| Détail d'une inscription             |    P0    | selon habilitation                                        | voir uniquement les informations utiles                        |
| Validation des justificatifs         |    P0    | Responsable / Agent Inscriptions & paiements / Superadmin | finaliser les dossiers                                         |
| Suivi des remboursements             |    P0    | Responsable / Agent Inscriptions & paiements / Superadmin | vérifier le résultat réel d'un remboursement                   |
| Attribution du dossard               |    P0    | Responsable / Superadmin                                  | identifier la participation                                    |
| Recherche par dossard                |    P0    | Responsable / Agent / Superadmin                          | faciliter les opérations                                       |
| Inscription rapide                   |    P0    | Responsable / Superadmin                                  | créer rapidement une participation                             |
| Gestion des Agents                   |    P0    | Responsable                                               | déléguer les opérations                                        |
| Sessions de retrait                  |    P0    | Responsable                                               | organiser les retraits                                         |
| Scan du Pass                         |    P0    | Responsable / Agent Terrain                               | identifier instantanément une participation                    |
| Recherche d'un Coureur sans Pass     |    P0    | Responsable / Agent Terrain                               | traiter un Pass indisponible                                   |
| Contrôle et retrait                  |    P0    | Responsable / Agent Terrain                               | enregistrer le passage et le retrait                           |
| Suivi détaillé des équipements remis |    P0    | Responsable / Agent Terrain                               | savoir précisément ce qui a été remis                          |
| Retrait par procuration              |    P1    | Responsable / Agent Terrain                               | permettre le retrait par une autre personne                    |
| Protection contre les doubles scans  |    P0    | Système                                                   | empêcher les validations multiples                             |
| Fonctionnement hors ligne avancé     |    P3    | Agent Terrain                                             | continuer à opérer avec un réseau indisponible ou très dégradé |

### Session de retrait

Une Session de retrait comprend :

- une ou plusieurs périodes ;
- un lieu ;
- une population concernée.

La population peut être définie par âge, sexe, résidence, Course, SAS ou toute autre condition
utile.

Lors d'un retrait, le Responsable ou l'Agent Terrain peut :

1. scanner le Pass ;
2. vérifier la personne ;
3. enregistrer les éléments remis ;
4. en cas de procuration, enregistrer les justificatifs d'identité nécessaires ;
5. ajouter un commentaire si besoin.

---

## 9.6 Résultats et vérification des performances

| Fonctionnalité                                         | Priorité | Qui ?                           | Finalité                                                                     |
| ------------------------------------------------------ | :------: | ------------------------------- | ---------------------------------------------------------------------------- |
| Saisie manuelle des résultats                          |    P0    | Responsable / Superadmin        | saisir ou corriger des résultats depuis NEJRI                                |
| Import via modèle Excel                                |    P0    | Responsable / Superadmin        | importer un volume important de résultats                                    |
| Vérification des résultats                             |    P0    | Responsable / Superadmin        | contrôler avant publication                                                  |
| Correction des résultats                               |    P0    | Responsable / Superadmin        | corriger les erreurs                                                         |
| Publication des résultats                              |    P0    | Responsable / Superadmin        | rendre les résultats publics                                                 |
| Résultats par Coureur                                  |    P0    | Public / Coureur                | retrouver une performance                                                    |
| Grande table de résultats                              |    P0    | Public                          | consulter de gros volumes efficacement                                       |
| Import des résultats depuis MYLAPS                     |    P1    | Responsable / Superadmin        | récupérer les résultats d'une course MYLAPS                                  |
| Vérification automatique des conditions de performance |    P1    | Coureur / Responsable / Système | vérifier une performance requise automatiquement lorsque possible            |
| Résultats live                                         |    P3    | Public / Responsable            | afficher des résultats pendant la course lorsqu'une source compatible existe |

### Trois façons de gérer les résultats

1. **Saisie manuelle** depuis NEJRI ;
2. **Import Excel** à l'aide du modèle fourni par NEJRI ;
3. **Import depuis MYLAPS** à partir de la référence ou du lien de la course lorsque l'intégration
   est disponible.

### Vérification automatique des conditions de performance

Une Course peut exiger une performance minimale, un score ou un index.

Lorsque la source le permet, NEJRI cherche à associer la performance au bon Coureur à partir de
données telles que :

- nom ;
- prénom ;
- date de naissance ;
- sexe, lorsque nécessaire.

NEJRI vérifie ensuite la valeur demandée : temps, score, index ou autre métrique prévue par la
Course.

Sources prioritaires : **résultats NEJRI, MYLAPS, UTMB Index, ITRA**, puis d'autres sources
reconnues compatibles.

Cette capacité constitue une **fonctionnalité P1**.

---

## 9.7 Facturation, abonnements et suivi financier

La gestion financière doit rester **précise, traçable et cohérente**, notamment lorsque plusieurs
types d'opérations se combinent sur une même Organisation.

| Fonctionnalité                                | Priorité | Qui ?                    | Finalité                                                             |
| --------------------------------------------- | :------: | ------------------------ | -------------------------------------------------------------------- |
| Abonnement annuel de l'Organisation           |    P0    | Responsable / Superadmin | accéder aux services prévus par l'offre                              |
| Gestion du stockage                           |    P1    | Responsable / Superadmin | acheter, utiliser et renouveler un volume de stockage                |
| Calcul automatique des commissions            |    P0    | Système / Superadmin     | déterminer ce qui est dû à NEJRI                                     |
| Facture détaillée                             |    P0    | Responsable / Superadmin | expliquer précisément les sommes dues                                |
| Suivi du solde de facturation                 |    P0    | Responsable / Superadmin | conserver un solde exact et reportable                               |
| Paiement de la facture via SATIM              |    P0    | Responsable              | régler en ligne lorsque disponible                                   |
| Enregistrement d'un règlement hors plateforme |    P0    | Superadmin               | enregistrer un règlement effectué autrement                          |
| Gestion globale des factures                  |    P0    | Superadmin               | contrôler toute la facturation                                       |
| Promotions et offres                          |    P1    | Superadmin               | gérer les exceptions commerciales                                    |
| Règles tarifaires administrables              |    P1    | Superadmin               | faire évoluer les règles commerciales sans dépendre du développement |
| Rapprochement financier                       |    P2    | Superadmin               | renforcer le contrôle financier avec la croissance                   |
| Crédits SMS / WhatsApp                        |    P3    | Responsable / Superadmin | gérer les canaux payants                                             |

### Facturation des inscriptions

NEJRI calcule les commissions liées aux inscriptions selon les règles commerciales applicables,
notamment en fonction :

- du prix du Dossard ;
- du nombre de participants ;
- de l'utilisation de SATIM ;
- des éventuelles opérations particulières associées à l'inscription.

Le détail de chaque élément doit être identifiable dans la facturation afin de permettre un suivi
exact.

### Revente de dossard et facturation

La Revente de dossard constitue un cas financier distinct : elle implique une nouvelle opération de
paiement, le remboursement du titulaire initial et des frais de transaction supplémentaires.

Le prix P2P est défini par NEJRI et peut être légèrement supérieur au prix initial afin de couvrir
les coûts associés. La facturation doit distinguer ces opérations afin que les frais et
remboursements soient correctement pris en compte.

### Annulation d'un Événement

En cas d'annulation d'un Événement, le remboursement des inscriptions est **à la charge financière
de l'Organisation**. NEJRI peut gérer et suivre le traitement opérationnel du remboursement, mais
n'en supporte pas le coût.

### Inscriptions prises en charge

Les Invitations et Inscriptions manuelles peuvent être créées sans paiement SATIM lorsque la
participation est offerte ou déjà réglée autrement.

Ces opérations doivent rester distinctes des paiements publics afin que la facturation et les
commissions puissent prendre en compte correctement les cas sans transaction SATIM. Les règles
financières détaillées de ces cas seront traitées dans la spécification financière dédiée.

### Solde et consommation des services

La facturation doit conserver un **solde exact** pour chaque Organisation : paiements, avoirs,
crédits, frais, remboursements, consommations et ajustements doivent être traçables.

Pour les services prépayés, notamment les notifications payantes, une consommation non délivrée ne
doit pas être facturée. Le crédit correspondant reste disponible ou est déduit de la prochaine
facture selon le service concerné.

---

## 9.8 Abonnement et stockage

### Abonnement

L'abonnement de l'Organisation est un service annuel, payé pour une période de douze mois.

Une offre d'abonnement définit notamment :

- le nombre d'Événements pouvant être gérés pendant la période ;
- le nombre d'Agents pouvant être actifs ou affectés selon l'offre ;
- les fonctionnalités incluses dans l'offre.

Une Organisation peut passer à une offre supérieure en cours de période. Le montant complémentaire
est calculé en fonction de l'offre actuelle, de la nouvelle offre et de la période restante.

Une Organisation ne peut pas passer à une offre inférieure pendant la période en cours.

Elle peut cependant **annuler son abonnement**. L'annulation met fin au renouvellement automatique,
mais l'Organisation conserve les services déjà achetés jusqu'à leur date d'expiration.

À l'expiration de la période, l'Organisation peut choisir une nouvelle offre, y compris une offre
inférieure.

NEJRI avertit l'Organisation suffisamment avant la fin de son abonnement afin d'éviter une
interruption involontaire.

Les tarifs, limites et fonctionnalités des offres font partie du catalogue commercial administré par
NEJRI.

### Stockage

Le stockage est un **service distinct de l'abonnement**.

Une Organisation dispose d'un volume de stockage inclus ou offert selon les conditions commerciales
de NEJRI, puis peut acheter du stockage supplémentaire séparément.

Le stockage supplémentaire est vendu pour une période annuelle de douze mois, selon un volume
mensuel de stockage choisi.

Le stockage peut être augmenté ou renouvelé indépendamment de l'abonnement.

Une Organisation peut augmenter son volume de stockage en cours de période. Le montant
complémentaire est calculé en fonction du volume ajouté et de la période restante.

Une Organisation peut réduire son volume de stockage uniquement si l'espace actuellement utilisé
reste compatible avec le nouveau volume.

Si l'espace utilisé dépasse le nouveau volume souhaité, la réduction n'est pas possible tant que
l'Organisation n'a pas libéré suffisamment d'espace, notamment en supprimant manuellement des
fichiers ou des images.

NEJRI avertit l'Organisation suffisamment avant l'expiration du stockage afin d'éviter une
interruption ou une limitation involontaire du service.

Les tarifs et volumes de stockage disponibles font partie du catalogue commercial administré par
NEJRI.

## 9.9 Notifications, rappels et communication

Les notifications sont un **élément important du produit**, à la fois pour les opérations, les
rappels et la communication.

| Fonctionnalité                            | Priorité | Qui ?                          | Finalité                                                          |
| ----------------------------------------- | :------: | ------------------------------ | ----------------------------------------------------------------- |
| E-mails transactionnels                   |    P0    | Système                        | confirmer les actions et changements importants                   |
| Notifications in-app                      |    P0    | Système                        | rendre visibles les actions, rappels et informations importantes  |
| Notifications d'inscription               |    P0    | Coureur / Organisation         | suivre le cycle d'inscription                                     |
| Notifications de paiement                 |    P0    | Coureur / Organisation         | confirmer le résultat d'un paiement                               |
| Notifications de justificatif             |    P1    | Coureur / Organisation         | signaler un problème ou une échéance                              |
| Rappels de participation                  |    P1    | Coureur / Organisation         | rappeler une échéance, un retrait ou une course proche            |
| Notification d'ouverture des inscriptions |    P1    | Coureur                        | prévenir les personnes qui suivent un Événement ou une Série      |
| Notifications push                        |    P1    | Coureur / Organisation / Agent | rendre les rappels et événements importants encore plus immédiats |
| Campagnes de communication                |    P1    | Organisation                   | communiquer avec les participants                                 |
| SMS                                       |    P3    | Coureur / Organisation         | canal supplémentaire payant                                       |
| WhatsApp                                  |    P3    | Coureur / Organisation         | canal supplémentaire payant                                       |

### Principe de visibilité

Toute action nécessaire à la poursuite ou à la réussite d'une participation doit rester **visible et
accessible** au Coureur jusqu'à sa résolution ou son expiration.

Cela inclut également les rappels importants qui ne sont pas strictement bloquants, comme une remise
de dotation proche, une course imminente ou l'ouverture prochaine des inscriptions d'un événement
suivi.

Les canaux gratuits de référence sont **e-mail, in-app et push**. Les canaux SMS et WhatsApp
constituent des services supplémentaires facturables.

---

## 9.10 Documents légaux, consentements et cookies

NEJRI doit disposer d'une gestion des documents légaux adaptée à ses différents publics et au
**cadre légal algérien applicable**.

Les documents peuvent notamment comprendre :

- Conditions générales d'utilisation (CGU) ;
- Conditions générales de vente (CGV) ;
- Politique de confidentialité ;
- Politique relative aux cookies ;
- contrats ou accords spécifiques avec les Organisations ;
- autres documents nécessaires selon le service ou le contexte.

La gestion doit permettre :

- de créer et modifier les documents depuis le Superadmin ;
- de publier plusieurs versions successives ;
- de conserver l'historique des versions ;
- d'enregistrer les acceptations de chaque version applicable ;
- de demander une nouvelle acceptation lorsqu'une nouvelle version l'exige ;
- de conserver la traçabilité des acceptations.

Cette logique s'applique aux différents accès concernés, notamment **Coureur, Responsable et
Agent**. Chaque accès peut avoir des documents ou obligations spécifiques.

### Cookies

Lors de la première visite, NEJRI doit demander les choix nécessaires concernant les cookies et
respecter le choix de l'utilisateur.

NEJRI doit limiter les cookies aux besoins réellement nécessaires au fonctionnement et aux services
utilisés, tout en appliquant correctement les règles de consentement lorsqu'un consentement est
requis.

La page de gestion des cookies doit permettre à l'utilisateur de consulter et de modifier ses choix.

---

## 9.11 Contenus d'aide, d'information et de présentation

Chaque espace utilisateur doit pouvoir proposer les contenus utiles à son public :

- FAQ ;
- aide ;
- présentation / histoire de NEJRI ;
- contact ;
- informations spécifiques au rôle ;
- contenus de présentation des services.

Ces contenus peuvent être **partagés entre plusieurs espaces ou spécifiques à un rôle** selon le
besoin.

Le Superadmin doit pouvoir les gérer dynamiquement afin de mettre à jour facilement les informations
sans dépendre d'une nouvelle version du produit.

Cela concerne également certains contenus commerciaux et de présentation côté Organisation, par
exemple :

- offres disponibles ;
- présentation des fonctionnalités ;
- informations sur les services ;
- contenu d'accompagnement à l'utilisation de NEJRI.

L'objectif est de pouvoir maintenir les informations publiques et commerciales à jour depuis la
plateforme d'administration.

---

## 9.12 Conseils et programmes de course

Le coaching initial de NEJRI reste volontairement simple. Il s'agit d'abord d'une **section de
contenu gérée par NEJRI**.

| Fonctionnalité                  | Priorité | Qui ?                | Finalité                                                     |
| ------------------------------- | :------: | -------------------- | ------------------------------------------------------------ |
| Sections de conseils            |    P2    | Superadmin / Coureur | organiser les contenus par thème                             |
| Sous-sections                   |    P2    | Superadmin / Coureur | structurer les contenus                                      |
| Conseils / articles             |    P2    | Superadmin / Coureur | proposer des contenus pratiques                              |
| Programmes d'entraînement fixes |    P2    | Superadmin / Coureur | proposer quelques programmes prêts à l'emploi                |
| Création de plans personnalisés |    P3    | Coureur              | faire évoluer ensuite NEJRI vers un builder de plans         |
| Coaching IA                     |    P3    | Coureur              | évolution lointaine vers un coaching réellement personnalisé |

Les contenus initiaux peuvent être structurés simplement autour de :

- section ;
- sous-section ;
- titre ;
- description ;
- contenu.

Les premiers programmes d'entraînement sont des programmes préparés à l'avance, en nombre limité,
destinés à apporter immédiatement une valeur simple sans construire dès maintenant un moteur de
coaching complet.

---

## 9.13 Administration NEJRI

| Fonctionnalité                       | Priorité | Qui ?      | Finalité                                                |
| ------------------------------------ | :------: | ---------- | ------------------------------------------------------- |
| Tableau de bord global               |    P0    | Superadmin | surveiller la plateforme                                |
| Recherche globale                    |    P0    | Superadmin | retrouver rapidement un élément                         |
| Gestion des Organisations            |    P0    | Superadmin | créer, valider, modifier et suspendre                   |
| Référencement d'une Organisation     |    P0    | Superadmin | enrichir le catalogue avant son arrivée                 |
| Revendication et reprise             |    P0    | Superadmin | gérer la reprise d'une Organisation                     |
| Gestion des Événements               |    P0    | Superadmin | contrôler le catalogue                                  |
| Gestion des Séries                   |    P1    | Superadmin | maintenir la cohérence des éditions                     |
| Intervention sur le contenu public   |    P0    | Superadmin | corriger ou maintenir la qualité publique               |
| Gestion globale des inscriptions     |    P0    | Superadmin | assurer le support et intervenir                        |
| Invitations                          |    P0    | Superadmin | inviter ou inscrire certaines personnes                 |
| Inscriptions manuelles               |    P0    | Superadmin | gérer les cas particuliers                              |
| Gestion des Coureurs                 |    P1    | Superadmin | support transversal                                     |
| Facturation globale                  |    P0    | Superadmin | contrôler les factures, soldes et règlements            |
| Abonnements et offres                |    P1    | Superadmin | administrer le modèle commercial                        |
| Gestion des contenus NEJRI           |    P0    | Superadmin | gérer contenus publics, aide et contenus running        |
| Gestion des documents légaux         |    P0    | Superadmin | publier les documents, versions et règles d'acceptation |
| Paramétrage des paiements            |    P1    | Superadmin | administrer les paramètres nécessaires                  |
| Paramétrage des notifications        |    P1    | Superadmin | administrer les canaux et règles                        |
| Gestion des crédits de communication |    P3    | Superadmin | gérer les services de notification payants              |
| Journal d'activité                   |    P0    | Superadmin | savoir qui a fait quoi                                  |
| Gestion des comptes et accès         |    P0    | Superadmin | sécuriser et administrer les accès                      |

---

# 10. Règles métier structurantes

1. Une **Inscription** correspond à un seul Coureur et une seule Course.
2. Un Coureur ne peut participer qu'à **une seule Course d'un même Événement**.
3. Une inscription publique n'est confirmée que lorsque les conditions nécessaires sont remplies et
   que le paiement est confirmé, avec validation humaine lorsque la Course l'exige.
4. Le paiement public d'une inscription Coureur est **SATIM uniquement**.
5. Le paiement d'inscription arrive directement à l'Organisation ; NEJRI n'effectue pas de
   reversement.
6. Une Invitation ne contourne pas le traitement normal du dossier : sauf création manuelle, le
   Coureur invité suit le même parcours d'inscription et de vérification que les autres.
7. Une Invitation peut permettre au Coureur de payer lui-même ou faire prendre en charge le coût par
   l'auteur de l'Invitation.
8. Une Inscription manuelle peut être créée avec ou sans paiement SATIM et avec ou sans
   justificatif, selon le cas traité.
9. Une Inscription commencée est sauvegardée afin de pouvoir être reprise sans recommencer les
   étapes déjà réalisées.
10. Toute action nécessaire au Coureur doit rester visible jusqu'à sa résolution ou son expiration.
11. Les quotas, catégories, SAS et autres conditions définis pour une Course doivent être respectés.
12. Un Dossard actif est unique dans le périmètre défini pour la Course ou l'Événement.
13. Un Agent agit uniquement dans son périmètre et selon ses habilitations.
14. Les actions sensibles sont traçables.
15. Le Coureur ne dispose pas d'une annulation libre de son inscription.
16. La **Revente de dossard** n'existe que si l'Organisation l'autorise.
17. Une Revente de dossard est anonyme entre les deux Coureurs et son prix est défini par NEJRI.
18. Lorsqu'un acheteur finalise une Revente de dossard, le Dossard est transféré et le titulaire
    initial est remboursé selon le fonctionnement prévu.
19. Les coûts spécifiques liés à la Revente de dossard doivent être pris en compte dans la
    facturation et le remboursement.
20. En cas d'annulation d'un Événement, le coût des remboursements incombe à l'Organisation.
21. Les remboursements automatisés suivent le résultat réel de SATIM ; les cas non automatisables
    peuvent être clôturés manuellement par les personnes autorisées.
22. Une Organisation pré-référencée reste clairement identifiée comme **non revendiquée** tant
    qu'elle n'a pas été reprise par son Responsable.
23. Les événements créés par NEJRI avant la reprise d'une Organisation suivent le même principe de
    présence non officielle.
24. Une modification importante d'un contenu public doit pouvoir être préparée avant publication
    afin de préserver la version actuellement visible.
25. Un report d'Événement est un **cas métier** et non un état supplémentaire.
26. Une condition de performance peut être vérifiée automatiquement lorsqu'une source compatible
    fournit les informations nécessaires pour identifier la performance du Coureur.
27. Lorsqu'un Événement appartient à une Série, le suivi de cet Événement entraîne automatiquement
    le suivi des prochaines éditions de la Série.
28. Lorsqu'une nouvelle édition est créée à partir d'une précédente, les informations réutilisables
    peuvent être préremplies sans empêcher leur modification.
29. Les consommations et ajustements financiers doivent rester traçables et reflétés correctement
    dans le solde de facturation de l'Organisation.
30. Les services prépayés dont la consommation n'est pas réellement facturable, notamment lorsqu'une
    notification payante n'a pas été délivrée, ne doivent pas être indûment facturés.
31. Les documents légaux doivent être versionnés et leurs acceptations conservées afin de permettre
    la traçabilité des obligations applicables.

---

# 11. États métier essentiels

Les états représentent l'état réel du métier, pas seulement l'état d'une interface.

## Événement

```text
BROUILLON → PUBLIÉ → ANNULÉ
```

Un Événement publié peut connaître des modifications successives via des versions préparées avant
publication.

Un report n'est pas un statut autonome.

## Inscription

```text
EN COURS → EN ATTENTE → CONFIRMÉE
                          ├→ REFUSÉE
                          ├→ REVENDUE P2P
                          └→ REMBOURSÉE
```

Une inscription **EN COURS** correspond au parcours commencé par le Coureur mais non finalisé. Son
contenu et sa progression doivent être conservés.

## Paiement d'inscription

```text
CRÉÉ → EN ATTENTE → RÉUSSI → REMBOURSÉ
                       └→ ÉCHOUÉ
```

Le paiement d'une Facture NEJRI est traité séparément, notamment lorsqu'il est réglé hors
plateforme.

---

# 12. Objectifs UX

## Coureur — priorité maximale

Le Coureur doit avoir **la vie la plus simple possible** :

- mobile-first ;
- comprendre immédiatement où il se trouve et ce qu'il doit faire ;
- voir l'essentiel avant les détails ;
- avoir une action principale claire à chaque étape ;
- remplir le minimum nécessaire ;
- réutiliser automatiquement les informations connues ;
- ne voir que les questions réellement nécessaires à la Course ;
- pouvoir reprendre un parcours interrompu sans recommencer ;
- être informé des actions, échéances et événements importants sans devoir les chercher ;
- savoir immédiatement si l'inscription et le paiement ont réussi ;
- pouvoir terminer le parcours normal sans intervention externe.

La complexité des règles d'une Course doit être **absorbée par NEJRI**, pas reportée sur le Coureur.

## Responsable d'organisation — priorité à la puissance

L'interface doit offrir **un maximum de possibilités utiles** :

- configuration riche ;
- contrôle précis des règles, quotas, catégories et SAS ;
- recherche rapide ;
- gestion complète des inscriptions ;
- possibilité de corriger les situations métier ;
- visibilité suffisante sur les données de son Organisation.

La priorité est la puissance et l'efficacité, pas la simplicité artificielle.

## Agent — priorité à la simplicité

L'interface doit être :

- mobile-first pour les opérations terrain ;
- limitée aux informations réellement nécessaires ;
- très rapide pour scanner, rechercher et valider ;
- immédiatement compréhensible dans un contexte opérationnel stressant.

## Superadmin

La qualité visuelle de l'espace Superadmin n'est pas une priorité à ce stade.

La spécification doit surtout rendre clairs :

- ses capacités ;
- son périmètre ;
- les éléments qu'il peut consulter ou modifier ;
- les actions sensibles ;
- la traçabilité.

**Ordre de priorité UX :**

```text
Clarté → Utilisabilité → Cohérence → Complétude → Finition visuelle
```

Shadcn et des bibliothèques de composants existantes peuvent être utilisés. Le design peut modifier
le wireframe dès lors que le résultat respecte les objectifs produit et améliore le parcours.

---

# 13. Hors cœur actuel

Les fonctionnalités suivantes ne font pas partie du cœur initial de NEJRI :

- création avancée de plans d'entraînement personnalisés ;
- coaching IA ;
- intégration Garmin / synchronisation de plans ;
- extension à la Tunisie ;
- marketplace / communauté avancée ;
- fonctionnalités sportives sans lien direct avec la participation ou la gestion d'une course ;
- fonctionnement hors ligne avancé du Staff.

**Priorité cible : P3.**

Les **Conseils** et quelques **Programmes d'entraînement fixes** restent en revanche prévus plus tôt
comme contenu utile et simple à produire.

---

# 14. Rapport avec le wireframe

Le wireframe Figma est **un support visuel des parcours et de l'intention recherchée, pas une
spécification figée**.

Il est imparfait et peut être modifié librement lorsque cela permet :

- de simplifier la navigation ;
- de rendre une action plus évidente ;
- de réduire une étape inutile ;
- d'améliorer la compréhension ;
- de mieux adapter l'interface au rôle concerné.

Cette spécification répond à une autre question :

> **« Qu'est-ce que NEJRI doit permettre, qui peut le faire, sur quels concepts et selon quelles
> grandes règles ? »**

Le designer utilise cette spec pour comprendre le produit et le wireframe comme point de départ
visuel. Il reste **libre d'améliorer le parcours** tant que l'intention produit, les responsabilités
et les règles métier sont respectées.

Le développeur utilise cette spec pour comprendre le métier avant de dériver les permissions, les
états, les données et les contrats techniques.

Il n'est volontairement pas nécessaire de recopier chaque écran du wireframe dans cette
spécification.

---

# 15. Références

- [DZ Moves](https://dzmoves.com/)
- [Finishers](https://www.finishers.com/)
- [njuko](https://www.njuko.com/)
- [RunSignup](https://runsignup.com/)
- [Race Roster](https://raceroster.com/)
- [MYLAPS Developer Portal](https://dev.mylaps.com/)
- [UTMB Index](https://utmb.world/utmb-index)
- [ITRA](https://itra.run/)
