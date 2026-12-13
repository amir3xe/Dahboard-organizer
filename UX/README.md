# Nejri · Dossier UX

État du dépôt au 5 décembre 2026. Pour parcourir les écrans, ouvrir la [galerie organisateur et terrain](Workflow-Stitch/index.html) ou le [prototype coureur V3.1](docs/product/ux/runner/v3/prototype/dist/index.html) dans un navigateur. Les 68 aperçus de la galerie sont fournis en JPEG. Certains écrans Stitch chargent leurs styles, polices ou images depuis Internet.

## Espace organisateur et opérations terrain

| Pour… | Ouvrir |
| --- | --- |
| Suivre la création d’une édition, l’inscription, la remise d’un dossard ou un refus au départ | [Galerie des 16 parcours](Workflow-Stitch/index.html) · [68 aperçus](Workflow-Stitch/apercus/) |
| Comparer les variantes | [Planche des 68 écrans en noir et blanc](Workflow-Stitch/nb/index.html) · [Tableau de bord interactif](Workflow-Stitch/dashboard/index.html) · [Variante du tableau de bord en noir et blanc](Workflow-Stitch/dashboard-nb/index.html) |
| Comprendre les décisions de navigation | [Analyse initiale du board Figma et benchmark](Workflow-Stitch/originaux/34.md) · [Architecture et parcours proposés](Nejri-UX-Architecture.md) · [Registre des 64 objets du canvas Stitch](Nejri-UX-Registre-Stitch.md) |
| Examiner une course en détail | [Maquette du 10 km populaire des Zianides](docs/product/fiche-course-reference.png) · [Références et scénarios à éprouver](Nejri-UX-References.md) · [Règles de design et d’accessibilité](DESIGN.md) |
| Retrouver les décisions de l’application organisateur | [Navigation et décisions de conception](apps/organizer/UX_BLUEPRINT.md) · [Carte des fonctions](apps/organizer/FUNCTIONAL_MAP.md) · [Captures de l’application](Captures/application/) · [Captures de navigation](Captures/navigation/) |

## Espace coureur et identité de marque

Le travail coureur a été retiré de la branche le 5 novembre 2026. Cette archive reprend la dernière version avant ce retrait, au commit `10a38e0`. Le prototype utilise des données fictives.

| Pour… | Ouvrir |
| --- | --- |
| Essayer le choix d’une épreuve, la reprise d’une inscription et la préparation au départ | [Prototype V3.1](docs/product/ux/runner/v3/prototype/dist/index.html) · [Scénarios et captures](docs/product/ux/runner/v3/prototype/README.md) |
| Relire les décisions et les points à valider | [Sommaire coureur](docs/product/ux/runner/README.md) · [Conception UX](docs/product/ux/runner/v3/03-ux-design.md) · [Revue critique](docs/product/ux/runner/v3/04-revue-critique.md) |
| Consulter la proposition V2 | [Cahier PDF](docs/product/ux/runner/runner-ux-design.pdf) · [Vue d’ensemble](docs/product/ux/runner/previews/runner-overview.png) · [18 wireframes SVG](docs/product/ux/runner/wireframes/) |
| Retrouver les éléments de marque fournis avec la conception | [Guide de marque complet](docs/product/wetransfer_nejri-kit_2026-11-03_2318/nejri-kit/nejri-brand-guidelines.pdf) · [Logos, déclinaisons et maquettes](docs/product/wetransfer_nejri-kit_2026-11-03_2318/nejri-kit/) |

## Spécifications et sources

- Les [spécifications produit](docs/product/specs.md) et les [spécifications détaillées](docs/product/detailed_specs.md) couvrent les parcours publics, coureur, organisateur, agent et superadmin. Les [user stories V1](docs/product/user-stories.md) proviennent du commit historique `84a5752`.
- L’[extraction texte du board Organizer](Sources/Organizer-extraction.txt) permet de chercher un libellé du board. Les PDF Figma organisateur cités dans l’analyse de phase 1 sont absents du dépôt de travail.
- Les [exports Stitch bruts](Sources/exports-stitch-bruts.zip) contiennent les 68 HTML et les deux documents Markdown avant l’ajout de la navigation locale.
- Les [sources des interfaces et des vérifications](Sources/interfaces-et-verifications.zip) reprennent les fichiers du dépôt à leurs chemins d’origine dans l’archive. On y trouve l’interface organisateur, la page de désabonnement, les modèles de courriels, les pages d’erreur et les scripts de vérification de l’interface. Leur exécution s’appuie sur le monorepo Nejri.
