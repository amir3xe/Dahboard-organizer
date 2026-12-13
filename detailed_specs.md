# NEJRI — Description détaillée des fonctionnalités

> ## ⚠️ Document généré par IA — non validé par Ali / Amir
>
> Ce document a été rédigé par une IA à partir de la spécification produit (v1.3), des notes UX
> d'Ali / Amir et du schéma de base de données v0.9. **Il n'a pas été relu ni validé par Ali /
> Amir.**
>
> **Il peut contenir des incohérences, des oublis ou des interprétations erronées.** En cas de doute
> ou de contradiction, la référence reste la spécification produit et la validation d'Ali / Amir,
> pas ce document.
>
> Les passages marqués **⚠️ À confirmer** sont des interprétations de l'IA qui demandent une
> validation avant d'être dessinées. La section 17 liste les zones d'ombre connues.
>
> Ce document décrit **ce que le produit doit permettre**. Il ne décrit ni le wireframe, ni les
> routes, ni l'implémentation technique.

---

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Rôles et accès](#2-rôles-et-accès)
3. [Concepts métier](#3-concepts-métier)
4. [Découverte et pages publiques](#4-découverte-et-pages-publiques)
5. [Espace Coureur](#5-espace-coureur)
6. [Tunnel d'inscription](#6-tunnel-dinscription)
7. [Espace Organisation : mise en place](#7-espace-organisation--mise-en-place)
8. [Espace Organisation : événements, courses et règles](#8-espace-organisation--événements-courses-et-règles)
9. [Espace Organisation : gérer les inscriptions](#9-espace-organisation--gérer-les-inscriptions)
10. [Agents et opérations terrain](#10-agents-et-opérations-terrain)
11. [Résultats et galerie](#11-résultats-et-galerie)
12. [Notifications et communication](#12-notifications-et-communication)
13. [Facturation, abonnements et stockage](#13-facturation-abonnements-et-stockage)
14. [Espace Superadmin](#14-espace-superadmin)
15. [Contenus, documents légaux et cookies](#15-contenus-documents-légaux-et-cookies)
16. [Transversal : langues, lieux, médias, sécurité, données personnelles](#16-transversal)
17. [Zones d'ombre et points à confirmer](#17-zones-dombre-et-points-à-confirmer)
18. [Annexe : priorités P0 → P3](#18-annexe--priorités-p0--p3)

---

## 1. Vue d'ensemble

NEJRI est une **plateforme SaaS dédiée au running en Algérie** (extension possible à la Tunisie /
Afrique du Nord). Langues prévues : **français, arabe, anglais**. Devise principale : **DZD**.

Elle sert trois besoins :

| Public                 | Besoin                                                                                                                                  |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Coureur**            | trouver une course, vérifier qu'il peut y participer, s'inscrire, payer, suivre son dossier, utiliser son Pass, consulter ses résultats |
| **Organisation**       | créer et gérer événements et courses, définir les règles, gérer inscriptions, dossards, agents, retraits, terrain, résultats            |
| **NEJRI (Superadmin)** | administrer, contrôler, facturer, maintenir la qualité de la plateforme                                                                 |

### Principes directeurs

- **Coureur : la vie la plus simple possible.** Mobile-first, une action principale par écran, le
  minimum d'informations demandées, la complexité des règles est absorbée par NEJRI.
- **Organisation : la puissance.** Configuration riche, contrôle précis des règles, quotas,
  catégories, SAS.
- **Agent : la simplicité opérationnelle.** Mobile-first, très rapide, utilisable dans un contexte
  stressant.
- **Superadmin : la clarté et la traçabilité**, pas la finition visuelle.
- Ordre de priorité UX : **Clarté → Utilisabilité → Cohérence → Complétude → Finition visuelle.**

### Ce que NEJRI doit éviter

Être un simple annuaire, devenir un ERP inutilement complexe, multiplier les règles ou écrans sans
valeur métier, copier des modèles étrangers sans adaptation au marché local.

### Références

DZ Moves (concurrent national direct), Finishers, njuko, RunSignup, Race Roster. MYLAPS est une
référence d'intégration pour les résultats ; UTMB Index et ITRA servent à vérifier les performances.

---

## 2. Rôles et accès

Quatre accès indépendants. Une même adresse e-mail peut exister dans plusieurs accès sans mélange de
permissions.

| Rôle                           | Qui                                    | Responsabilité                                                              |
| ------------------------------ | -------------------------------------- | --------------------------------------------------------------------------- |
| **Coureur**                    | personne qui participe à une course    | découvrir, s'inscrire, payer, suivre, utiliser son Pass, voir ses résultats |
| **Responsable d'organisation** | responsable d'une organisation         | gérer l'organisation, événements, courses, inscriptions, agents, opérations |
| **Agent**                      | personne mandatée par une organisation | exécuter les opérations confiées selon ses habilitations                    |
| **Superadmin**                 | équipe NEJRI                           | administrer toute la plateforme                                             |

> « Participant » n'est pas un type de compte : c'est un coureur dans le contexte d'une inscription.

### 2.1 Responsable d'organisation

- **Un seul responsable par organisation** sur NEJRI.
- Il dispose du **périmètre complet** de son organisation.
- Données demandées : e-mail + mot de passe, nom, prénom, date de naissance, sexe, téléphone,
  **NIN** (numéro d'identification nationale) et **image(s) de sa pièce d'identité**.
- Il peut être autorisé à se connecter sur **desktop et mobile** (un appareil de chaque type).

### 2.2 Agent

- Une organisation peut avoir **plusieurs agents**. Un agent est **une seule personne**, même s'il
  est affecté à plusieurs événements : il **compte pour un seul agent** dans les limites de
  l'abonnement.
- Il agit **uniquement** dans son périmètre d'affectation (événements) et selon ses habilitations.
- **Un seul appareil** autorisé par agent.
- **Habilitations (matrice dynamique)** : au départ deux, mais la liste doit pouvoir s'étendre sans
  refonte (nouvelles habilitations, valeurs plus fines que oui/non) :
  - **Inscriptions & paiements** : traiter les dossiers, contrôler les justificatifs, suivre
    paiements et remboursements dans son périmètre ;
  - **Terrain** : retraits, scan des Pass, contrôles, check-in, suivi de la remise des équipements.
- Un même agent peut avoir les deux habilitations.
- **Invitation d'un agent** : le responsable saisit l'e-mail et coche les habilitations ; l'invité
  reçoit un lien avec expiration, crée/rejoint son accès, accepte les documents légaux applicables.

### 2.3 Coureur

- Compte **très léger** : nom, prénom, e-mail, mot de passe **ou connexion Google**. Rien d'autre
  n'est imposé.
- **Aucun compte n'est nécessaire pour s'inscrire** (voir §6.2).

### 2.4 Superadmin

- Travaille au niveau de toute la plateforme. **Authentification forte (MFA) obligatoire.**
- Voir §14.

### 2.5 Appareils

Règle de gestion par type de compte (modifiable pour un compte précis) :

| Compte      | Limite d'appareils suggérée |
| ----------- | --------------------------- |
| Coureur     | illimité                    |
| Responsable | 1 desktop + 1 mobile        |
| Agent       | 1 appareil au total         |
| Superadmin  | desktop (⚠️ À confirmer)    |

Le superadmin peut révoquer un appareil. Si la limite est atteinte à la connexion, l'utilisateur
doit comprendre pourquoi il est bloqué et ce qu'il peut faire (⚠️ À confirmer : parcours exact).

---

## 3. Concepts métier

```text
Organisation
  └── Série d'événements (facultative)
        └── Événement
              └── Course
                    ├── SAS de départ
                    └── Inscription
                          ├── Coureur (ou invité sans compte)
                          ├── Paiement
                          ├── Justificatifs / vérifications
                          ├── Dossard
                          ├── Pass de course (QR)
                          └── Résultat
```

| Concept                        | Définition                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| **Série d'événements**         | ensemble d'éditions d'un même événement récurrent (facultative)                            |
| **Événement**                  | édition précise d'une manifestation ; porte le **numéro d'édition**                        |
| **Course**                     | épreuve précise à laquelle on s'inscrit ; un événement peut en avoir autant que nécessaire |
| **Catégorie**                  | groupe défini par des critères (âge, sexe, lieu, course)                                   |
| **SAS de départ**              | groupe de départ avec ses propres conditions et règles                                     |
| **Condition de participation** | règle à respecter pour s'inscrire ou participer                                            |
| **Inscription**                | participation d'un coureur à une course                                                    |
| **Dossard**                    | numéro attribué à une inscription                                                          |
| **Pass de course**             | pass numérique (QR code) lié à l'inscription, utilisé aux contrôles terrain                |
| **Justificatif**               | document, résultat ou information qui prouve une condition                                 |
| **Invitation**                 | invitation à réaliser une inscription par le parcours normal                               |
| **Inscription manuelle**       | inscription créée directement par le responsable/superadmin hors parcours normal           |
| **Revente de dossard (P2P)**   | revente anonyme d'un dossard entre coureurs                                                |
| **Session de retrait**         | périodes + lieu + population concernée par un retrait de dossards/équipements              |
| **Facture NEJRI**              | somme due par une organisation à NEJRI                                                     |

Règle structurante : **un coureur ne peut participer qu'à une seule course d'un même événement.**

---

## 4. Découverte et pages publiques

Toutes les pages publiques sont accessibles **sans compte**.

| Fonctionnalité           | Priorité | Description                                                                                                             |
| ------------------------ | :------: | ----------------------------------------------------------------------------------------------------------------------- |
| Accueil public           |    P0    | oriente rapidement vers les courses ; pour un visiteur non connecté, met en avant la découverte d'une course pertinente |
| Catalogue des événements |    P0    | liste des événements disponibles                                                                                        |
| Recherche et filtres     |    P0    | recherche de courses/événements ; filtres pour réduire le catalogue                                                     |
| Page Événement           |    P0    | comprendre l'événement et ses courses                                                                                   |
| Page Course              |    P0    | épreuve, prix, conditions, parcours                                                                                     |
| Page Organisation        |    P0    | présentation de l'organisation et de ses événements                                                                     |
| Résultats publics        |    P0    | consulter les performances (grande table efficace sur de gros volumes)                                                  |
| FAQ et aide publique     |    P0    | réduire les blocages avant inscription                                                                                  |
| Galerie publique         |    P1    | valoriser les événements et leur historique                                                                             |
| Calendrier prévisionnel  |    P2    | anticiper les prochaines éditions                                                                                       |
| Recherche avancée        |    P3    | critères plus poussés                                                                                                   |

### 4.1 Page Événement

Contenu à pouvoir afficher :

- nom, **numéro d'édition** et appartenance à une **série** ;
- **date** : officielle, **ou prévisionnelle** sous forme de plage de dates, **ou seulement un
  mois** ;
- **lieu** (adresse, commune, wilaya, pays, coordonnées GPS) ;
- description ;
- **hébergement** (infos pour dormir sur place) ;
- **où se garer** et **comment rejoindre le départ** ;
- **contacts** : ceux de l'organisation **ou** des contacts propres à l'événement ;
- **images** (propres à l'événement ou réutilisées depuis celles de l'organisation) ;
- **documents** (règlement, plans… voir §8.9) ;
- liste des **courses**.

Une organisation **non revendiquée** (référencée par NEJRI avant son arrivée) est clairement
indiquée comme telle : NEJRI ne laisse pas croire que l'organisation gère officiellement sa
présence. Il en va de même pour ses événements.

### 4.2 Page Course

- nom, date et heure, **horaire de check-in** ;
- **tags** (ex. national / international, et d'autres) ;
- description ;
- **parcours** : certifié ou non, distance (m), dénivelé positif et négatif (m), **difficulté 0 à
  100**, tags de parcours (technique, grosse montée, sable…), description du parcours, lieu de
  départ et d'arrivée (l'arrivée peut être au même endroit), **tracé GPX** ;
- **SAS** publics, avec temps cibles et équivalences ;
- **prix** (variables selon la catégorie) et ce qu'ils incluent (dotations) ;
- **conditions** de participation (affichées de façon compréhensible) ;
- bouton d'inscription, ouvert ou non selon les **périodes d'inscription**.

### 4.3 Page Organisation

- nom, **photo de profil** et **image de couverture** ;
- **contacts** : listes de sites web, d'e-mails et de téléphones ;
- description ;
- **localisation** (adresse, commune, wilaya, pays, GPS) ;
- images ;
- section **informations légales** libre (n° RC, NIF, raison sociale officielle, siège officiel… ce
  que l'organisation souhaite montrer) ;
- ses événements.

### 4.4 Suivre un événement ou une série (P1)

Un coureur **connecté** peut suivre un événement. Si l'événement appartient à une série, **le suivi
s'étend automatiquement aux prochaines éditions**. Dès que la date d'ouverture des inscriptions est
connue, NEJRI prévient les abonnés (e-mail + notification in-app) pour qu'ils puissent s'inscrire
dès l'ouverture.

---

## 5. Espace Coureur

### 5.1 Accueil personnalisé (P0)

Quand le coureur est connecté, l'accueil montre d'abord **ce qui est le plus utile à sa situation**
:

1. inscription ou action en cours (« **Continuer votre inscription** ») ;
2. échéance, retrait ou autre action proche ;
3. course à venir ;
4. inscriptions terminées et résultats récents ;
5. découverte et recommandation d'événements s'il n'y a aucune action en attente.

Principe : **le coureur ne doit jamais avoir à chercher ce qu'il doit faire ensuite.**

### 5.2 Actions et rappels prioritaires (P0)

Doivent être visibles et accessibles jusqu'à leur résolution ou expiration :

- inscription à terminer ;
- paiement à effectuer ;
- justificatif à fournir ou à corriger ;
- validation/acceptation à faire ;
- session de retrait proche ou en cours ;
- course proche ;
- ouverture prochaine des inscriptions d'un événement suivi.

### 5.3 Profil coureur (P0)

Léger et réutilisable. Obligatoire : **nom, prénom**. Tout le reste est **optionnel** et peut être
complété au fil des inscriptions :

- date de naissance, sexe, téléphone ;
- **résidence** : pays, wilaya, commune ;
- taille de T-shirt, groupe sanguin ;
- **contact d'urgence** : nom, lien de parenté, téléphone ;
- **note médicale particulière** (texte libre pour signaler un problème de santé).

> **Principe de synchronisation** : quand le coureur modifie une information pendant une
> inscription, c'est **son profil global** qui est mis à jour.

### 5.4 Mes justificatifs (P0)

Le coureur conserve des documents réutilisables d'une inscription à l'autre :

| Document               | Contenu                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| **Certificat médical** | image/document, **date de réalisation**, **rappel de renouvellement** (dans X mois / 1 an…) |
| **Licence sportive**   | image/document, **numéro**, **saison de validité**, rappel éventuel                         |

Chaque organisation fixe ses propres règles d'acceptation (ex. durée maximale de validité du
certificat). NEJRI vérifie automatiquement les règles fondées sur des dates.

### 5.5 Comptes externes (liens seulement)

Le coureur peut renseigner le **lien de son profil ITRA, UTMB, Strava** (ou autre grande
plateforme). Il s'agit **uniquement d'un lien** ; il n'y a pas de connexion technique avec ces
services pour l'instant.

### 5.6 Mes courses (P0)

Centralise toutes les participations : statut, paiement, justificatifs à fournir, Pass, session de
retrait, résultats. Inclut le calendrier personnel (P1).

### 5.7 Pass de course (P0)

- **QR code** unique lié à l'inscription, utilisé au retrait et aux contrôles terrain ;
- partageable (P1) pour faciliter l'usage sur place ;
- si le coureur n'a pas de compte, il le reçoit **par e-mail** et peut y accéder par un lien
  sécurisé.

### 5.8 Revente de dossard — P2P (P1)

- Existe **uniquement si l'organisation l'autorise**, pour l'événement/course/SAS concerné.
- Possible seulement pendant les **périodes autorisées** par l'organisation.
- **Anonyme** entre vendeur et acheteur.
- Le **prix P2P est défini par NEJRI** : calculé automatiquement (légèrement supérieur au prix
  initial pour couvrir les coûts), **modifiable par un superadmin**.
- Déroulé : le vendeur met son dossard en vente ; un acheteur le réserve puis paie ; à la
  finalisation, le **dossard est transféré** et le **vendeur est remboursé** ; l'inscription du
  vendeur passe à « Revendue ».
- Statuts d'une annonce : ouverte, réservée, vendue, annulée, expirée.
- Il n'y a **pas d'annulation libre** d'inscription : la revente est la voie de sortie.

### 5.9 Résultats personnels (P0)

Le coureur retrouve ses performances : classement général / catégorie / sexe, temps officiel et
temps puce, allure, temps intermédiaires, statut (arrivé, abandon, non-partant, disqualifié).

### 5.10 Suppression de compte

Le coureur peut demander la suppression définitive de son compte. NEJRI **anonymise** les données
personnelles (la ligne et ses liens sont conservés), sauf ce qui doit être gardé pour des raisons
légales ou financières (voir §16.5). Pas de parcours complet requis pour l'instant (⚠️ À confirmer :
niveau de détail).

---

## 6. Tunnel d'inscription

C'est **le cœur du produit**. Objectif : **l'inscription la plus facile possible.**

### 6.1 Principes

- **Mobile-first**, court, autonome.
- **Ne demander que les informations nécessaires à la course choisie** : le profil reste léger et
  les champs apparaissent dynamiquement quand ils deviennent utiles.
- Réutiliser automatiquement tout ce qui est déjà connu (profil, certificats, licences).
- À chaque étape, **une action principale claire**.
- Savoir immédiatement si l'inscription et le paiement ont réussi.
- Le coureur peut terminer le parcours **sans intervention externe**.

### 6.2 Inscription sans compte (P0) — **très important**

Le coureur peut **commencer et terminer** une inscription **sans avoir de compte**.

- Il saisit au minimum son **e-mail** ; toutes les informations demandées sont conservées pour cette
  inscription.
- À la fin, NEJRI **propose fortement** de rattacher la participation à un compte :
  - connexion avec **Google**, ou
  - création d'un **mot de passe** + confirmation de l'e-mail.
- Le coureur **peut refuser** : l'inscription, le Pass et le paiement continuent de fonctionner
  (lien reçu par e-mail). La création de compte reste le parcours recommandé.
- Si l'e-mail correspond déjà à un compte, NEJRI **ne fusionne pas automatiquement** : il propose de
  se connecter ou de vérifier l'e-mail avant de rattacher (⚠️ À confirmer : parcours exact).
- Quand le compte est créé : le profil est rempli à partir des informations de l'inscription, et
  certificats/licences déposés pendant l'inscription deviennent des documents du compte.

### 6.3 Sauvegarde et reprise (P0)

- **Sauvegarde automatique** à chaque étape.
- Reprise **exactement là où le coureur s'est arrêté**, sans refaire les étapes déjà faites.
- Connecté : la progression est retrouvée sur ses autres appareils.
- Non connecté : un lien de reprise est envoyé par e-mail (et la reprise est possible sur le même
  appareil).
- Une inscription « en cours » est proposée en priorité sur l'accueil.

### 6.4 Étapes type (le parcours s'adapte aux règles de la course)

1. **Choix de la course** (un seul choix par événement).
2. **Catégorie** : déterminée par les critères (âge, sexe, lieu, course) ; ⚠️ À confirmer :
   automatique ou choix quand plusieurs catégories correspondent.
3. **SAS de départ** : seuls les SAS **publics** sont proposables ; un SAS **privé** ne peut pas
   être choisi directement (accès par invitation ou décision de l'organisation).
4. **Informations personnelles nécessaires** (voir §6.5).
5. **Conditions et justificatifs** (voir §6.6).
6. **Acceptation** des règles : documents à lire/approuver, conditions générales, règlement.
7. **Paiement SATIM** (voir §6.8).
8. **Confirmation** : statut clair (confirmée / en attente de validation), Pass, prochaines actions,
   proposition de créer un compte (si invité).

### 6.5 Informations demandées

Selon les règles de l'organisation, parmi : date de naissance, sexe, téléphone, pays/wilaya/commune,
taille de T-shirt, groupe sanguin, contact d'urgence, information médicale, licence sportive,
certificat médical, preuve de performance, SAS, autorisation parentale (mineur), document à accepter
ou à remplir.

### 6.6 Conditions et justificatifs vus du coureur

Le coureur ne voit que **ce qui le concerne**. Pour chaque condition, il comprend en une phrase ce
qui est attendu et l'état :

| État d'une condition     | Sens                                                       |
| ------------------------ | ---------------------------------------------------------- |
| À fournir                | un justificatif ou une information est attendu             |
| Vérifiée                 | acceptée (automatiquement ou par un humain)                |
| En attente de validation | un humain doit contrôler                                   |
| À corriger               | refusée ; le coureur doit refaire/compléter                |
| Non remplie              | la condition n'est pas satisfaite (ex. hors tranche d'âge) |

**Vérification automatique ou manuelle : décidée par le système, en temps réel.** L'organisateur ne
configure pas ce mode. Exemple : une condition de performance est automatique si la preuve vient de
NEJRI ou d'un lien MYLAPS correct ; elle devient manuelle si le coureur fournit une image ou un lien
non vérifiable. La raison est visible côté organisation (§9.4).

Mineurs : selon la condition d'âge, un mineur peut participer avec une **autorisation parentale**
(document fourni par l'organisation, à compléter et signer).

### 6.7 Quotas, places réservées, périodes

Le tunnel respecte : **capacité** totale, **places réservées** (retirées du lot public, attribuées
par invitation ou inscription manuelle), **numéros de dossard réservés**, **périodes d'ouverture**
(plusieurs plages possibles). Quand la course est complète ou fermée, le coureur le comprend
immédiatement.

### 6.8 Paiement (P0)

- **SATIM e-payment est le seul moyen de paiement du coureur.** Pas de preuve de paiement manuelle
  côté coureur.
- Le paiement arrive **directement à l'organisation** ; NEJRI ne reverse rien (ses commissions sont
  facturées séparément à l'organisation).
- États du paiement : créé → en attente → réussi (→ remboursé) ou échoué.
- Le coureur doit **savoir immédiatement** si le paiement a réussi ; en cas d'échec, il peut
  réessayer sans perdre son inscription.

### 6.9 Statuts d'une inscription

```text
EN COURS → EN ATTENTE → CONFIRMÉE
                          ├→ REFUSÉE
                          ├→ REVENDUE (P2P)
                          └→ REMBOURSÉE
```

- **En cours** : commencée mais non finalisée (contenu et progression conservés).
- **En attente** : soumise, en attente de paiement et/ou de validation humaine.
- **Confirmée** : conditions remplies **et** paiement confirmé (avec validation humaine si
  nécessaire).
- Une inscription publique n'est confirmée que lorsque ces deux conditions sont réunies.

---

## 7. Espace Organisation : mise en place

### 7.1 Créer et faire valider une organisation (P0)

Le futur responsable crée son accès (voir §2.1), puis dépose un **dossier** :

| Élément                        | Détail                                                                                                                                                                              |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom officiel de l'organisation | texte                                                                                                                                                                               |
| **Type d'organisation**        | Association / Club · Entreprise / Société · Administration / Institution publique · Collectivité locale · Fédération / Union · Organisme sportif · Organisateur indépendant · Autre |
| Identifiant officiel           | si présent                                                                                                                                                                          |
| **Preuves d'existence**        | jusqu'à environ **10 images/documents** prouvant que l'organisation existe                                                                                                          |
| **Rôle dans l'organisation**   | texte                                                                                                                                                                               |
| **Preuves d'habilitation**     | un ou plusieurs documents prouvant qu'il peut représenter l'organisation                                                                                                            |
| Précisions                     | texte libre pour que le superadmin comprenne le dossier                                                                                                                             |

Le **superadmin** examine le dossier et **valide ou refuse** (avec une note). États de vérification
: non soumis → en attente → vérifié / refusé. L'organisation passe de brouillon à active après
validation ; elle peut être suspendue.

### 7.2 Organisation référencée avant son arrivée, puis revendication (P0)

- Le superadmin peut **référencer** une organisation et ses événements avant qu'elle rejoigne NEJRI.
  Elle est affichée comme **non revendiquée**.
- Quand son responsable arrive, il **revendique** sa présence en déposant un dossier (identité +
  habilitation), vérifié par NEJRI. États : non revendiquée → revendication en cours → revendiquée.
- Les événements créés par NEJRI avant la reprise suivent le même principe.

### 7.3 Page publique de l'organisation (P0)

Éditable par le responsable (et le superadmin) : nom, photo de profil, couverture, description
courte et longue, **contacts** (liste de téléphones, liste d'e-mails, liste de sites web, chacun
avec un libellé), localisation, images, **informations légales** (bloc libre : RC, NIF, raison
sociale, siège, autre). Les images peuvent être **dédiées** à l'organisation ou **réutilisées**
depuis celles des événements/courses.

### 7.4 Informations de paiement de l'organisation

- L'organisation enregistre ses **informations bancaires** nécessaires au mode de paiement. Pour
  **SATIM**, il s'agit d'un **RIP / RIB**. Plusieurs comptes sont possibles, un seul par défaut. Le
  contenu pourra évoluer selon les moyens de paiement futurs.
- Chaque **événement** utilise le compte par défaut **ou** un compte spécifique (section «
  informations légales/paiement » de l'événement).
- Un compte de paiement est lui aussi vérifié par NEJRI avant d'être utilisable (⚠️ À confirmer).

### 7.5 Contrats et accords

NEJRI peut déposer un **accord/contrat** à signer par l'organisation ; la date de signature et de
validation sont conservées. Les documents légaux versionnés et les acceptations sont décrits au §15.

### 7.6 Gérer ses agents (P0)

- **Inviter un agent** : e-mail + habilitations (matrice, voir §2.2) + durée de validité de
  l'invitation.
- Voir, modifier, suspendre ou révoquer un agent ; changer ses habilitations à tout moment.
- **Affecter des événements** à un agent. Les affectations sont globales par organisation : un agent
  affecté à 10 événements compte pour **un seul agent**.
- Le nombre d'agents actifs est limité par l'abonnement.

---

## 8. Espace Organisation : événements, courses et règles

### 8.1 Séries et éditions (P1)

- Une **série** regroupe les éditions d'un événement récurrent. Un événement peut exister seul.
- Un événement d'une série porte un **numéro d'édition** ; l'appartenance à une série le rend
  **récurrent**.
- **Créer une nouvelle édition à partir de la précédente** (P1) : préremplit tout ce qui est
  réutilisable (courses, SAS, règles, prix, équipements…), le responsable modifie ce qui change.

### 8.2 Créer et publier un événement (P0)

| Champ                                   | Détail                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| Nom                                     | multilingue                                                                  |
| Série + n° d'édition                    | facultatif                                                                   |
| **Date**                                | officielle, **ou** prévisionnelle (plage de dates), **ou** seulement un mois |
| **Lieu**                                | adresse, commune, wilaya, pays, GPS (sélecteur de carte conseillé)           |
| Description                             | multilingue                                                                  |
| Hébergement · Parking · Accès au départ | trois textes distincts                                                       |
| **Contacts**                            | ceux de l'organisation ou des contacts spécifiques                           |
| Images                                  | spécifiques ou réutilisées depuis l'organisation                             |
| Documents                               | voir §8.9                                                                    |
| Paiement                                | compte par défaut ou spécifique                                              |
| Agents                                  | affectation d'agents de l'organisation                                       |

États : **brouillon → publié → annulé**.

- **Modifier un événement publié** : les changements importants sont **préparés en brouillon** avant
  publication pour **préserver la version visible** jusqu'à validation.
- **Report** (P1) : c'est un **cas métier**, pas un statut. La date change et l'**historique des
  dates est conservé** ; les abonnés sont prévenus.
- **Annulation** (P0) : motif visible, déclenche le **remboursement des inscriptions**, **à la
  charge financière de l'organisation** ; NEJRI suit le traitement opérationnel (résultat réel de
  SATIM ; cas non automatisables clôturables manuellement par une personne autorisée).

### 8.3 Créer une course (P0)

| Champ                       | Détail                                                                                                                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom, description            | multilingue                                                                                                                                                                                          |
| **Date et heure de départ** |                                                                                                                                                                                                      |
| **Horaire de check-in**     | début et fin                                                                                                                                                                                         |
| **Tags**                    | choisis dans une liste définie par NEJRI (national / international, etc.). Certains tags sont **incompatibles** entre eux (ex. national et international) : l'interface doit empêcher de les cumuler |
| **Inscription obligatoire** | si **oui** : dossard obligatoire, hors inscription pas de participation. Si **non** : toute personne peut courir, mais **sans dotations ni statut de participant** (⚠️ À confirmer)                  |
| Statut                      | brouillon / publiée / clôturée / annulée                                                                                                                                                             |

### 8.4 Parcours (P1)

- Trois modes de saisie : **GPX seul**, **manuel**, ou **GPX + corrections manuelles**.
- **Parcours certifié** : oui/non ; si oui, **joindre le document** qui le prouve.
- **Départ et arrivée** : deux lieux (adresse, GPS…) ; case « l'arrivée est au même endroit ».
- **Distance** (m), **dénivelé positif D+** et **négatif D−** (m).
- **Difficulté** : score de **0 à 100**.
- **Tags de parcours** : technique, grosse montée, sable… (liste NEJRI).
- **Description** du parcours (multilingue).

### 8.5 SAS de départ (P0)

| Champ                                                | Détail                                                                                                                                                                        |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom, description                                     | multilingue                                                                                                                                                                   |
| **Public / privé**                                   | un SAS privé n'est pas sélectionnable directement par le coureur                                                                                                              |
| Heure de départ                                      |                                                                                                                                                                               |
| **Temps cible**                                      | une fourchette (début → fin)                                                                                                                                                  |
| **Équivalences**                                     | chaque équivalence = une **distance** + une **fourchette de temps cible** (ex. « un 1h30 au semi ≈ 3h10 au marathon ») avec libellé/description, pour que le coureur se situe |
| Limite de participation, conditions, prix, dotations | via les règles à portée « SAS » (§8.6)                                                                                                                                        |

L'organisateur peut **changer le SAS d'un coureur** s'il juge que son niveau ne correspond pas.

### 8.6 Règles « en pyramide » : événement → course → SAS

Beaucoup de paramètres existent à **trois niveaux** : global à l'**événement**, spécifique à une
**course**, spécifique à un **SAS**. **Le plus précis l'emporte.** Cela concerne : paramètres
d'inscription, conditions, équipements, prix, dotations. Le designer doit prévoir une UX claire du
type « hérité de l'événement / surchargé pour cette course / surchargé pour ce SAS ».

### 8.7 Paramètres d'inscription (par événement, course ou SAS)

| Paramètre                             | Détail                                                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Public / privé**                    | les inscriptions privées passent par invitation ou saisie manuelle                                                                                                                            |
| **Moyen de paiement**                 | SATIM (seul moyen aujourd'hui)                                                                                                                                                                |
| **Capacité**                          | nombre total de places                                                                                                                                                                        |
| **Places réservées**                  | prélevées sur le total ; données par invitation ou inscription manuelle ; elles réduisent les places publiques                                                                                |
| **Dossards réservés**                 | liste de **numéros précis** (pas forcément une plage) mis de côté                                                                                                                             |
| **Périodes d'inscription**            | une ou **plusieurs plages** de dates/heures                                                                                                                                                   |
| **Revente P2P**                       | autorisée ou non + **périodes** où elle est autorisée                                                                                                                                         |
| **Informations demandées au coureur** | liste des champs de profil nécessaires (date de naissance, sexe, téléphone, résidence, T-shirt, groupe sanguin, contact d'urgence, note médicale) — pour ne demander que le strict nécessaire |

> **Le mode de traitement (automatique ou manuel) n'est pas un réglage.** Il est calculé par le
> système pour chaque dossier (voir §6.6 et §9.4).

### 8.8 Catégories (P0)

- Il existe des **catégories globales** définies par la plateforme, **et** des catégories **ajoutées
  dynamiquement** par une organisation.
- Une catégorie se définit par **âge** (min/max), **sexe**, **course concernée**, **lieu** (mêmes
  règles que les conditions de lieu, §8.10).
- Elles servent à **différencier les prix** et les **dotations**.

### 8.9 Documents de l'événement

- Un document peut être **décoratif** (règlement, plan, brochure) ou **utilisé dans une condition**.
- Il est **global à l'événement** ou **propre à une course**.
- Tout document est stocké de manière centralisée avec traçabilité des accès (voir §16.3).

### 8.10 Conditions de participation (P0)

Une condition se place au niveau événement, course ou SAS (pyramidal). **Chaque condition a un titre
et une description** visibles par le coureur. Types :

| Type                  | Détail                                                                                                                                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Âge**               | min/max ; possibilité d'**autoriser les mineurs avec autorisation parentale** (document de l'organisation), en dessous d'un âge donné                                                                                 |
| **Sexe**              |                                                                                                                                                                                                                       |
| **Lieu de résidence** | pays / wilaya / commune ; mode **« correspond à l'un de… »** ou **« ne correspond à aucun de… »**, avec plusieurs valeurs. Sélectionner un pays rend éligible tous ses enfants (ex. « Algérie » = toutes les wilayas) |
| **Preuve médicale**   | **certificat médical** et/ou **licence sportive**. L'organisateur choisit « l'un des deux suffit » ou « les deux obligatoires » ; il peut fixer une durée de validité maximale du certificat                          |
| **Équipement**        | voir §8.11 ; si un équipement est **obligatoire**, la condition est **ajoutée automatiquement**                                                                                                                       |
| **Document**          | un document déjà ajouté à l'événement/course : soit **« à approuver »** (le coureur confirme l'avoir lu), soit **« à remplir »** (le coureur doit le compléter : ex. certificat médical spécial)                      |
| **Performance**       | voir ci-dessous                                                                                                                                                                                                       |
| **Personnalisée**     | condition libre, vérifiée humainement                                                                                                                                                                                 |

#### Condition de performance

- Chaque critère vise **une course précise** ou **une distance** (ex. un semi-marathon), avec un
  **comparateur** (**=**, **≤**, **≥**) et une **valeur** (temps, score ou index).
- Plusieurs critères se combinent par **ET / OU**, avec **regroupements imbriqués** et **ordre
  modifiable** (l'ordre et les regroupements changent le résultat). Exemples : « moins de 1h30 sur
  un semi **ET** avoir fini un 50 km » **OU** « moins de 4h sur la course X ».
- **Sources de preuve acceptées**, au choix de l'organisateur :
  - **preuves sur la plateforme** (résultats NEJRI) : validation automatique ;
  - **image** : validation humaine ;
  - **lien** : automatique si le lien est reconnu et vérifiable (ex. MYLAPS), sinon humain.
- **Vérification automatique** (P1) : NEJRI cherche la performance via **résultats NEJRI, MYLAPS,
  UTMB Index, ITRA** en recoupant nom, prénom, date de naissance et, si besoin, sexe.
- Le designer doit prévoir un **éditeur visuel de groupes ET/OU** clair pour un non-technicien (P1).

### 8.11 Équipements et matériel (P1)

- Le **catalogue** contient des équipements **globaux NEJRI** avec **icône** (ex. téléphone,
  gobelet, sifflet…) et des équipements **saisis librement** par l'organisation.
- **Types** : hydratation, alimentation, équipement, téléphone, autre.
- Au niveau événement / course / SAS, pour chaque équipement : nom, description, icône, et trois
  options :
  - **Obligatoire** : devient une condition automatique ;
  - **Fourni par l'organisation** : considéré comme satisfait, et **ajouté automatiquement aux
    sessions de retrait** ;
  - **Peut être une dotation** : peut être utilisé comme récompense (ex. un sifflet offert marqué
    comme dotation).

### 8.12 Prix (P0, tarification avancée P1)

- Les prix se définissent au niveau **événement** ou **course** (la course l'emporte),
  **globalement** ou **par catégorie**.
- Un prix peut avoir des **dates de validité** (variations dans le temps).
- Pour chaque prix, un **prix de revente P2P** est calculé automatiquement et peut être corrigé par
  un superadmin.

### 8.13 Dotations (P1)

Ce que reçoivent les coureurs, selon trois niveaux **cumulatifs (pyramide)** :

1. **Tout participant** (toute personne inscrite) ;
2. **Tout finisher** (qui a terminé la course) — reçoit aussi ce que reçoit un participant ;
3. **Par classement** (ex. 1er, du 3ᵉ au 6ᵉ… au général, par catégorie ou par sexe) — reçoit aussi
   les dotations finisher et participant.

Types de dotation : **dossard**, **médaille**, **T-shirt souvenir**, **prix en argent**, **réduction
chez une marque** (montant ou %, nom de la marque, date limite, site web), **équipement** (marqué «
peut être une dotation »), **autre** (texte libre).

### 8.14 Sessions de retrait et logistique (P0)

Une **session de retrait** définit :

- **créneaux** : une ou plusieurs périodes (plages de dates agrégées) ;
- **lieu** (adresse, commune, wilaya, pays, GPS) ;
- **qui est concerné** : tout le monde, ou un filtre par **âge, sexe, course, SAS, lieu de
  résidence** (inclure ou exclure) ;
- **équipements remis** (dossard, sifflet, gobelet…), pré-remplis avec ce qui est « fourni par
  l'organisation » ;
- **retrait par procuration** : autorisé ou non ;
- **pièces à présenter** : **pièce d'identité nationale du coureur**, **numéro de dossard** ou **QR
  du Pass** ; en cas de procuration, **la pièce d'identité du mandataire** en plus. Ces exigences
  sont **modifiables** car elles pilotent ce que l'agent doit photographier sur le terrain.

---

## 9. Espace Organisation : gérer les inscriptions

### 9.1 Liste et recherche (P0)

Vue centrale des inscriptions de l'organisation : recherche par nom, e-mail, **numéro de dossard**,
filtres (course, SAS, catégorie, statut, besoin de validation, paiement). Accessible au responsable,
aux agents « Inscriptions & paiements » (dans leur périmètre) et au superadmin.

### 9.2 Détail d'une inscription (P0)

Informations du coureur, conditions et justificatifs un par un, paiement et remboursements, dossard,
SAS, historique. Chaque rôle ne voit **que les informations utiles à ses habilitations**.

### 9.3 Valider les dossiers

- Pour chaque justificatif ou condition à contrôler : **accepter ou refuser**, avec une note.
- Possibilité de **marquer une inscription comme non validée**.
- Possibilité de **marquer une inscription comme payée par l'organisation** (inscription prise en
  charge).
- **Changer le SAS** d'un coureur.
- **Attribuer ou réattribuer le dossard**.

### 9.4 Vérification calculée par le système

Pour chaque condition d'un dossier, NEJRI décide seul si c'est **automatique** ou **manuel**. Si
c'est manuel, la **raison** est affichée à l'organisation, parmi :

- condition qui exige un humain (document à remplir, condition personnalisée) ;
- preuve fournie sous forme d'image ;
- lien non vérifiable ;
- source externe indisponible ou non reconnue ;
- performance introuvable ;
- vérification automatique échouée ;
- décision de l'organisateur.

Une inscription est signalée **« à valider manuellement »** dès qu'au moins une de ses conditions
l'exige.

### 9.5 File de travail et verrou (P0)

- Responsable et agents reçoivent **en continu des dossiers à traiter** (file d'affectation).
- **Verrou d'édition** : tant qu'une personne a un dossier ouvert, **personne d'autre ne peut le
  modifier**, pour éviter les doubles validations (jugé très important). Le verrou expire
  automatiquement si la personne part. L'interface doit afficher clairement « en cours de traitement
  par X ».

### 9.6 Invitations (P0)

- Créées par le responsable ou le superadmin : **e-mail** de l'invité, **course** (et éventuellement
  SAS), message.
- L'invité suit **le parcours normal d'inscription** et son dossier est traité comme les autres
  (l'invitation ne contourne pas la vérification).
- **Qui paie** : le coureur lui-même via SATIM, **ou** l'auteur de l'invitation (organisation ou
  NEJRI), le montant pris en charge étant alors facturé (§13).
- **Cas particulier — paiement dans une autre devise** : quand la personne a payé hors plateforme
  dans une autre devise, NEJRI enregistre la **conversion manuelle** (montant payé + devise, montant
  réellement facturé, taux, justificatif). La **facture** affiche **à la fois ce que le coureur a
  payé et ce que NEJRI facture**.

### 9.7 Inscriptions manuelles (P0)

- Créées par le responsable ou le superadmin quand le parcours normal ne convient pas.
- **Avec ou sans paiement** déjà fait, **avec ou sans justificatif de paiement**.
- Le coureur reçoit ses informations (dont le **Pass**) par e-mail ; si l'e-mail correspond à un
  compte, elle lui est rattachée directement.
- Ne doit pas créer de parcours public incohérent.

### 9.8 Remboursements

Suivi du résultat réel de SATIM pour chaque remboursement (en cours, réussi, échoué, manuel,
annulé). Les cas non automatisables peuvent être **clôturés manuellement** par une personne
autorisée. Motifs : annulation de l'événement, revente P2P, autre.

---

## 10. Agents et opérations terrain

Les **opérations terrain** : retraits de dossards, contrôle des participants, remise des
équipements, check-in. **Mobile-first, ultra rapide, lisible dans le stress.** Accessible au
responsable et aux agents « Terrain ».

### 10.1 Retrait / remise d'équipement (P0)

1. **Scanner le QR du Pass** (ou rechercher le coureur par nom / dossard s'il n'a pas son Pass —
   P0).
2. Choisir **« le coureur lui-même »** ou **« par mandataire »**.
3. **Photographier la pièce d'identité** ⚠️ À confirmer du coureur et, si procuration, celle du mandataire —
   **uniquement ce que la session exige** (l'écran montre exactement quelles photos prendre).
4. La liste des **équipements prévus pour cette session** est **présélectionnée** ; l'agent
   **décoche** ce qui n'a pas été remis.
5. Ajouter une **note** si besoin, valider.

- **Protection contre les doubles scans** (P0) : impossible de valider deux fois le même retrait.
- Le **détail de ce qui a été remis** est conservé (savoir précisément qui a eu quoi).
- Mode hors ligne avancé : **P3**, hors cœur actuel.

### 10.2 Check-in le jour de la course (P0)

1. **Scanner le QR**. La **photo de la pièce d'identité** prise au retrait s'affiche pour que
   l'agent compare visuellement le visage. _(Fonctionnalité susceptible d'être retirée si la loi
   l'interdit — ⚠️ À confirmer.)_
2. **Accepter** ou **refuser**. Motifs de refus :
   - **usurpation d'identité** ;
   - **équipement obligatoire manquant** (l'agent **sélectionne lequel**) ;
   - **autre raison** (commentaire).
3. Chaque tentative est **enregistrée avec la date et l'agent**. Si le coureur retente, l'agent
   suivant voit l'historique des tentatives précédentes.
4. **Check-out** possible, pour qu'un coureur sorte et puisse **ré-entrer sans difficulté**.

### 10.3 Ce que voit un agent

Seulement les événements qui lui sont affectés et les écrans correspondant à ses habilitations. Un
agent « Inscriptions & paiements » n'a pas accès au scan terrain, et inversement, sauf s'il a les
deux habilitations. Un seul appareil est autorisé.

---

## 11. Résultats et galerie

### 11.1 Trois façons de gérer les résultats (P0 / P1)

| Mode                | Priorité | Détail                                                                                     |
| ------------------- | :------: | ------------------------------------------------------------------------------------------ |
| **Saisie manuelle** |    P0    | saisir ou corriger dans NEJRI, ligne par ligne                                             |
| **Import Excel**    |    P0    | à partir d'un **modèle fourni par NEJRI** (format à respecter) ; fichier conservé          |
| **Import MYLAPS**   |    P1    | à partir de la référence ou du lien de la course ; reprend **exactement le format MYLAPS** |

Dans tous les cas, **tout résultat reste modifiable manuellement**.

### 11.2 Données d'un résultat

Classement **général**, **par catégorie**, **par sexe** ; dossard ; nom, prénom, sexe, catégorie ;
**temps officiel** et **temps puce** ; **allure** ; **temps intermédiaires** ; **statut de course**
(arrivé, abandon, non-partant, disqualifié) ; source ; **import d'origine** (pour savoir de quel
import vient chaque ligne).

### 11.3 Workflow

`brouillon → vérifié → publié`. L'organisation **contrôle avant publication**, corrige les erreurs,
puis publie. Un verrou empêche deux personnes de modifier le même import en même temps. Les
résultats publiés alimentent : la page publique (grande table performante), les résultats personnels
du coureur, et la vérification automatique des conditions de performance.

### 11.4 Photos de course (galerie)

Deux familles d'images, **par événement ou par course** :

- **Promotionnelles** (couverture, promotion, galerie) ;
- **Photos de course** : les vraies photos du jour, avec la possibilité d'**indiquer les numéros de
  dossard visibles sur chaque photo** (pour que les coureurs retrouvent leurs photos).

---

## 12. Notifications et communication

### 12.1 Canaux

| Canal                | Statut                                      |
| -------------------- | ------------------------------------------- |
| E-mail, in-app, push | **gratuits**, canaux de référence (P0 / P1) |
| SMS, WhatsApp        | **payants** pour l'organisation, P3         |

Les **e-mails transactionnels** et les **notifications in-app** sont P0 ; les **push** et
**campagnes** P1.

### 12.2 Principe de visibilité

Toute action nécessaire à la poursuite d'une participation reste **visible et accessible** jusqu'à
sa résolution ou son expiration. Cela inclut les rappels non bloquants (retrait proche, course
imminente, ouverture prochaine des inscriptions d'un événement suivi).

### 12.3 Notifications prévues

- inscription (cycle complet), **paiement** (résultat), **justificatif** (problème ou échéance — P1)
  ;
- **rappel de renouvellement** du certificat médical / de la licence ;
- rappels de participation : retrait, course proche (P1) ;
- **ouverture des inscriptions** pour les abonnés d'un événement/série (P1) ;
- report ou annulation d'un événement ;
- côté organisation : nouveaux dossiers à valider, factures, fin d'abonnement ou de stockage ;
- côté agent : affectations et rappels opérationnels.

Un **invité sans compte** reçoit ses notifications **par e-mail**. Chaque utilisateur peut régler
ses **préférences** par canal et type de notification.

### 12.4 Campagnes de communication (P1)

Une organisation peut envoyer un message (objet + contenu multilingue) à ses participants, pour un
événement, ciblé par course, SAS, statut… avec **planification** possible.

### 12.5 Facturation des canaux payants

Pour SMS/WhatsApp, chaque envoi a un état de livraison. **Une notification non délivrée n'est pas
facturée** : le crédit reste disponible ou est déduit de la prochaine facture.

---

## 13. Facturation, abonnements et stockage

La gestion financière doit rester **précise, traçable et cohérente**.

### 13.1 Qui paie quoi

- Le **paiement d'inscription** va **directement à l'organisation** (SATIM) ; NEJRI ne reverse rien.
- **NEJRI facture ensuite l'organisation** : commissions, abonnement, stockage, services.
- En cas d'**annulation d'événement**, le **coût des remboursements incombe à l'organisation**.

### 13.2 Commissions et règles tarifaires (P0 / P1)

Toutes les règles commerciales sont **des données administrables**, pas du code :

- commission d'inscription (selon prix du dossard, nombre de participants, usage de SATIM,
  opérations particulières) ;
- frais SATIM ;
- inscriptions prises en charge (invitations / manuelles sans paiement SATIM), **distinctes** des
  paiements publics ;
- **calcul du prix P2P** et frais de transaction P2P ;
- prix unitaire des notifications payantes.

Chaque règle peut être **globale, propre à une offre d'abonnement, ou propre à une organisation**
(exception commerciale), avec dates de validité et priorité.

### 13.3 Facture NEJRI (P0)

- Facture **détaillée** : chaque ligne explique ce qui est dû (commission d'inscription, inscription
  prise en charge, transaction P2P, abonnement, stockage, notifications, ajustement, avoir…).
- Statuts : brouillon, émise, en retard, partiellement payée, payée, annulée.
- Chaque ligne conserve la **trace de la règle appliquée**, des **remises** et, pour un paiement
  converti, du **montant payé par le coureur et de sa devise**.
- **Solde de facturation** exact et reportable : paiements, avoirs, crédits, frais, remboursements,
  consommations, ajustements — tous traçables.
- **Règlement** : paiement en ligne via SATIM (quand disponible, P0) **ou** règlement hors
  plateforme enregistré par un superadmin (avec justificatif).

### 13.4 Revente de dossard et facturation

La revente est un cas financier distinct : nouvelle opération de paiement, remboursement du
titulaire initial, frais de transaction supplémentaires. La facturation distingue chaque opération.

### 13.5 Abonnement annuel (P0)

- Durée : **12 mois**. Une offre définit : nombre d'**événements**, nombre d'**agents**,
  **fonctionnalités** incluses ; les offres sont gérées par NEJRI (tarifs, limites, textes
  marketing, ordre d'affichage).
- **Montée en gamme** en cours de période : montant complémentaire calculé selon l'offre actuelle,
  la nouvelle et la période restante.
- **Pas de descente en gamme** pendant la période en cours.
- **Annulation** : met fin au renouvellement automatique, mais l'organisation **garde ses services
  jusqu'à l'expiration**. À l'expiration, elle peut choisir n'importe quelle offre, y compris
  inférieure.
- NEJRI **avertit suffisamment à l'avance** avant la fin pour éviter une interruption involontaire.

### 13.6 Stockage (P1)

- **Service distinct de l'abonnement**. Un volume est **inclus ou offert** ; du volume
  supplémentaire s'achète séparément, par **12 mois**, selon un volume mensuel choisi.
- **Seules les images que l'organisation envoie pour son organisation, ses événements et ses courses
  sont comptées** dans son stockage. Les autres fichiers (justificatifs de coureurs, documents
  d'identité, GPX, imports de résultats, preuves…) sont **à la charge de la plateforme** et ne
  comptent pas.
- **Augmentation** en cours de période : montant complémentaire selon le volume ajouté et la période
  restante (l'historique des changements est conservé).
- **Réduction** possible **seulement si l'espace utilisé reste compatible** avec le nouveau volume ;
  sinon l'organisation doit d'abord libérer de l'espace en supprimant des fichiers/images.
- Annulation / renouvellement automatique comme pour l'abonnement ; avertissement avant expiration.

### 13.7 Offres de bienvenue et promotions (P1)

- NEJRI peut offrir à une organisation un **abonnement gratuit ou à prix réduit** (offre de
  bienvenue) sur **un seul cycle** : la **facture affiche le prix catalogue, la remise et le montant
  réellement payé**. Au **cycle suivant, l'organisation paie normalement**.
- Même mécanique pour le stockage.
- Autres promotions : remise en %, remise fixe, période offerte, suppression ou modification de
  commission, éventuellement avec **code**, limite d'utilisations, validité et cible (une
  organisation précise ou toutes).

---

## 14. Espace Superadmin

La finition visuelle n'est pas prioritaire ; **clarté, périmètre et traçabilité** le sont.

| Domaine                                   | Capacités                                                                                                                             | Priorité |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | :------: |
| **Tableau de bord global**                | surveiller la plateforme                                                                                                              |    P0    |
| **Recherche globale**                     | retrouver n'importe quel élément                                                                                                      |    P0    |
| **Organisations**                         | créer, référencer, valider, modifier, suspendre ; revendication et reprise ; examen des dossiers                                      |    P0    |
| **Événements / séries**                   | contrôler le catalogue ; intervenir sur le contenu public                                                                             | P0 / P1  |
| **Inscriptions**                          | vue globale, support, interventions                                                                                                   |    P0    |
| **Invitations et inscriptions manuelles** | inviter/inscrire des cas particuliers, enregistrer une conversion de devise                                                           |    P0    |
| **Coureurs**                              | support transversal (P1)                                                                                                              |    P1    |
| **Facturation**                           | factures, soldes, règlements hors plateforme, ajustements                                                                             |    P0    |
| **Offre commerciale**                     | abonnements, offres de stockage, règles de commission, **prix P2P (édition)**, promotions                                             |    P1    |
| **Contenus NEJRI (CMS)**                  | pages, FAQ, aide, contenus running                                                                                                    |    P0    |
| **Documents légaux**                      | versions, publication, règles de réacceptation                                                                                        |    P0    |
| **Paramétrage**                           | paiements, notifications, réglages de la plateforme (ex. contacts de NEJRI), tags de course, équipements globaux, catégories globales |    P1    |
| **Comptes et accès**                      | gestion des comptes, **règles d'appareils**, révocation d'appareils, sécurité                                                         |    P0    |
| **Journal d'activité**                    | savoir **qui a fait quoi**                                                                                                            |    P0    |
| **Rétention et suppression**              | prolonger la conservation d'un fichier (blocage légal), traiter les demandes de suppression de compte                                 |    P1    |

Actions **sensibles** (toujours tracées) : validation d'organisation, interventions sur
inscriptions, paiements, remboursements, factures, édition du prix P2P, blocage légal d'un fichier,
révocation d'appareil.

---

## 15. Contenus, documents légaux et cookies

### 15.1 Contenus d'aide, d'information et de présentation (P0 / P1)

Chaque espace utilisateur peut proposer les contenus utiles à son public :

- **FAQ**, **aide**, **présentation / histoire de NEJRI**, **contact**, informations propres à un
  rôle, présentation des services ;
- côté organisation : **offres disponibles**, présentation des fonctionnalités, informations sur les
  services, contenu d'accompagnement à l'utilisation de NEJRI.

**Structure (CMS dynamique, multilingue)** :

- une **page** = un conteneur identifié (ex. « FAQ coureur », « À propos », « Offres organisation »)
  avec titre, description, image de couverture, SEO ;
- une page contient des **sections** qui peuvent avoir des **sous-sections** et des **éléments** ;
  chaque bloc a un **type** (texte, catégorie de FAQ, question de FAQ, fonctionnalité, offre, étape,
  contact, liste de liens, média, appel à l'action), un titre, une description, un contenu, une
  icône, une image ;
- **audience** : un contenu peut être **partagé** entre plusieurs espaces ou **réservé** à un rôle
  (public, coureur, organisation, agent). Sans restriction, il est visible partout ;
- **brouillon / publication** : on prépare une version sans toucher à la version visible ;
  l'historique est conservé ;
- les **coordonnées de NEJRI** (téléphones, e-mails, réseaux sociaux, horaires) sont des réglages
  modifiables.

Objectif : le superadmin met à jour les informations publiques et commerciales **sans nouvelle
version du produit**.

### 15.2 Conseils et programmes d'entraînement (P2 / P3)

Section de contenu **gérée par NEJRI** : sections, sous-sections, conseils/articles, **quelques
programmes fixes** (programme → semaines → séances). Le builder de plans personnalisés et le
coaching IA sont **P3, hors cœur actuel**.

### 15.3 Documents légaux (P0)

- Types : CGU, CGV, politique de confidentialité, politique cookies, contrats avec les
  organisations, autres.
- Chaque document cible **une ou plusieurs audiences** (coureur, organisation, agent…).
- **Plusieurs versions** successives, historique conservé ; une version peut **exiger une nouvelle
  acceptation**.
- **Acceptations tracées** (qui, quelle version, quand, adresse IP). Un **invité sans compte**
  accepte aussi les documents applicables : l'acceptation est rattachée à son inscription.
- Un contrat peut être signé **au nom d'une organisation**.

### 15.4 Cookies (P0)

À la première visite, NEJRI demande les choix nécessaires et les respecte. Niveaux : cookies
nécessaires seulement, ou personnalisé (analytique, marketing, fonctionnel). Une page permet de
**consulter et modifier** ses choix. NEJRI limite les cookies au strict nécessaire.

---

## 16. Transversal

### 16.1 Langues (multilingue dès la base)

- **Français, arabe, anglais.** Tout texte public (noms, descriptions, contenus, conditions…) est
  stocké en plusieurs langues ; le **français est la langue de repli**. On peut démarrer avec une
  seule langue et en ajouter plus tard sans changer la structure.
- ⚠️ À confirmer : l'arabe implique une **interface de droite à gauche (RTL)** ; à prévoir dès la
  conception.

### 16.2 Lieux

**Partout** où un lieu est demandé, le même format est utilisé : **adresse, commune, wilaya, pays,
coordonnées GPS**, tous ensemble dans la plupart des cas (un sélecteur de carte avec recherche
d'adresse est recommandé). Pour la résidence d'un coureur, seuls pays / wilaya / commune suffisent.
Les règles de lieu (conditions, catégories, retraits) fonctionnent sur la hiérarchie pays → wilaya →
commune.

### 16.3 Médias : un système central, traçable

- **Toute image, document ou fichier GPX** passe par un **stockage central**. On sait **qui a accédé
  à quoi et quand**, ce qui est particulièrement important pour les pièces d'identité, certificats
  et justificatifs.
- Niveaux de sensibilité : **public**, **privé**, **sensible** (chaque accès est journalisé).
- Fichiers rattachés à leur usage : image d'organisation/événement/course, document d'événement,
  GPX, import de résultats, pièce d'identité, justificatif de vérification, certificat médical,
  licence, preuve de paiement, contenu CMS…
- **Stockage** : seules les images de l'organisation, de l'événement et de la course comptent dans
  le quota de l'organisation (voir §13.6).

### 16.4 Conservation et blocage légal

- Certains documents doivent rester disponibles **longtemps (ex. 10 ans)** ; la durée par défaut
  dépend du type de fichier.
- Un fichier **ne peut être supprimé qu'après** sa durée de conservation **et** l'éventuel **blocage
  légal** posé par un superadmin (qui peut le prolonger, avec motif).
- L'interface de suppression doit expliquer **pourquoi** un fichier ne peut pas encore être
  supprimé.

### 16.5 Anonymisation (version légère)

Quand une personne supprime définitivement son compte : ses données personnelles sont
**anonymisées** (la ligne et ses liens sont conservés pour la cohérence : résultats, factures…), les
fichiers concernés sont anonymisés ou conservés selon leur règle, et NEJRI garde la **trace de ce
qui a dû être conservé et pourquoi** (obligations légales/financières). Un parcours complet n'est
**pas requis maintenant**.

### 16.6 Sécurité et connexion

- Identité, mots de passe, connexion Google, réinitialisation par lien ou code, vérification
  d'e-mail et 2FA sont gérés par **Better Auth** ; le produit doit prévoir : connexion par mot de
  passe ou Google, **mot de passe oublié par lien ou code**, possibilité de **se connecter par code
  envoyé par e-mail** sans mot de passe, et **MFA obligatoire pour le superadmin**.
- **Appareils** : limites par type de compte (§2.5). La **révocation d'un jeton** (invitation, pass,
  lien de reprise…) doit être possible immédiatement.
- **Traçabilité** : les actions sensibles alimentent le journal d'activité.

### 16.7 Autres principes

- **Verrou d'édition** sur les dossiers et imports (voir §9.5).
- Les montants sont en **DZD** par défaut ; d'autres devises (TND, EUR, USD) existent pour les cas
  particuliers.
- Une **inscription = un seul coureur et une seule course**, un coureur = une seule course par
  événement.

---

## 17. Zones d'ombre et points à confirmer

Ces points ont été relevés par l'IA lors de la rédaction. **Ils ne sont pas tranchés** et peuvent
influencer le design.

1. **Catégorie du coureur** : attribuée automatiquement ou choisie quand plusieurs correspondent ?
2. **Formule du prix P2P** : seule la règle « légèrement supérieur au prix initial » est connue ; la
   formule exacte n'est pas définie (elle est administrable).
3. **Dotations et prix** : les dotations dépendent-elles du prix d'inscription (comme l'ont suggéré
   les notes) ou seulement de la catégorie/du classement ? La modélisation actuelle les rend
   indépendantes (⚠️).
4. **« Inscription obligatoire » = non** : la personne sans dossard apparaît-elle quelque part
   (liste, résultats) ?
5. **Photo de la pièce d'identité au check-in** : à confirmer légalement ; fonctionnalité retirable.
6. **Fusion invité ↔ compte existant** (même e-mail) : le parcours de vérification exact n'est pas
   défini.
7. **Appareils** : message et parcours quand la limite est atteinte ; appareil du superadmin.
8. **Comptes de paiement de l'organisation** : validation par NEJRI avant usage ? (suggéré, non
   confirmé)
9. **Règles de rappel** du certificat/licence (délais, fréquence) ; qui est notifié (coureur
   seulement ?).
10. **Suivi d'un événement par un invité** : le suivi nécessite un compte ; à confirmer.
11. **Hors ligne** (agents) : P3, mais le design terrain doit tolérer un réseau faible.
12. **Arabe / RTL** : à anticiper dans les maquettes.
13. **Suppression de compte** : niveau d'information et de confirmation à présenter au coureur.
14. **Priorités P0–P3** : reprises de la spécification v1.3 ; les fonctionnalités ajoutées ensuite
    (appareils, stockage par quota, rétention, offre de bienvenue, CMS structuré) n'ont **pas** de
    priorité officielle.

---

## 18. Annexe : priorités P0 → P3

- **P0 — indispensable** : cœur du lancement.
- **P1 — important** : forte valeur, à intégrer rapidement.
- **P2 — avancé** : utile, non indispensable au cœur initial.
- **P3 — futur** : extension à faire après le cœur.

| Domaine              | P0                                                                                                                                                        | P1                                                                                          | P2                           | P3                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------- |
| **Découverte**       | accueil, catalogue, recherche, filtres, pages événement/course/organisation, résultats publics, FAQ                                                       | galerie, suivi événement/série                                                              | calendrier prévisionnel      | recherche avancée                |
| **Coureur**          | compte, Google, profil, justificatifs, inscription (avec ou sans compte), sauvegarde/reprise, accueil, actions prioritaires, Pass, mes courses, résultats | suivi, calendrier, partage du Pass, revente P2P, modification autorisée                     | —                            | —                                |
| **Inscription**      | tunnel adaptatif, conditions, catégories, quotas, SAS, places réservées, SAS privés, paiement SATIM, invitations, inscription manuelle                    | preuve et vérification de performance, tarification avancée, remboursement après annulation | codes promo, liste d'attente | —                                |
| **Organisation**     | création et validation, référencement, revendication, page publique, événements, courses, prix/quotas, périodes, sessions de retrait                      | séries, édition, clonage, report, parcours GPX, équipements/dotations, duplication          | —                            | formats multi-étapes             |
| **Terrain**          | liste inscriptions, recherche, détail, validation, remboursement, dossards, agents, scan, retrait, équipements, anti-double-scan                          | procuration                                                                                 | —                            | hors ligne avancé                |
| **Résultats**        | saisie manuelle, import Excel, vérification, correction, publication, grande table                                                                        | import MYLAPS, vérification auto de performance                                             | —                            | résultats live                   |
| **Finance**          | abonnement, commissions, facture, solde, paiement facture, règlement hors plateforme, gestion globale                                                     | stockage, promotions et offres, règles tarifaires administrables                            | rapprochement financier      | crédits SMS/WhatsApp             |
| **Notifications**    | e-mails, in-app, inscription, paiement                                                                                                                    | justificatif, rappels, ouverture d'inscription, push, campagnes                             | —                            | SMS, WhatsApp                    |
| **Contenus / légal** | documents légaux, cookies, contenus NEJRI                                                                                                                 | contenus éditoriaux                                                                         | conseils, programmes fixes   | plans personnalisés, coaching IA |
| **Superadmin**       | dashboard, recherche, organisations, événements, inscriptions, invitations, facturation, contenus, légal, journal, comptes                                | séries, coureurs, offres, paramétrage                                                       | —                            | crédits de communication         |

---

_Fin du document. Rappel : document généré par IA, non validé par Ali / Amir. En cas d'écart avec la
spécification produit ou le wireframe validé, ces derniers prévalent._
