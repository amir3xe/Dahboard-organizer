# Tableau de bord organisateur — copie noir & blanc

Copie de travail du tableau de bord bleu de Stitch (`../originaux/39.html`).
L'original n'a pas été modifié : cette version vit dans son propre dossier.

## Ouvrir

Le site statique est servi à la racine du dépôt :

- copie : <http://127.0.0.1:8080/dashboard-nb/>
- original : <http://127.0.0.1:8080/originaux/39.html>

Si le serveur n'est pas lancé :

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory "Workflow-Stitch"
```

## Ce qui a été nettoyé

| Avant | Après |
| --- | --- |
| Indigo `#6366f1`, violet `#7c3aed`, fond bleuté `#e8eaf0` | Encre `#181818`, gris `#505050`, papier `#f7f7f7`, filet `#d6d6d6` |
| Néomorphisme (ombres doubles internes/externes) | Surfaces plates, cartes blanches bordées de 1 px |
| Ombres colorées et dégradé indigo → violet | Aucune ombre, dégradé remplacé par un aplat noir |
| Plus Jakarta Sans | Segoe UI, la police de l'application organisateur |
| Textes à 9–11 px | 10–13 px, chiffres tabulaires |
| Coins très arrondis (24–28 px) | Rayons ramenés à 8 px (pilules conservées) |
| Animations `pulse` / `ping` permanentes | Statuts statiques, lisibles sans mouvement |
| Colonne fixe de 288 px qui débordait en mobile | Barre latérale empilée et navigation en ligne sous 1024 px |

Les statuts ne reposent plus sur la couleur : le libellé porte le sens, et la forme
renforce la lecture (trait plein pour l'erreur, pointillé pour l'attente).

## Ce qui n'a pas changé

- Le contenu, la hiérarchie et les libellés du tableau de bord.
- Les liens de navigation, qui pointent toujours vers les écrans `../originaux/NN.html`.
- L'original `originaux/39.html`, intact.

## Vérifications

- Rendu 1440 × 1500 capturé sans ClearType : **0 pixel coloré sur 2 160 000**.
- Contrastes : `#505050` sur blanc **8,06:1**, sur `#f7f7f7` **7,53:1** ; `#181818` sur `#f7f7f7` **16,57:1**.
- Aucun débordement horizontal à 1440 px ni à 390 px.
- Navigation testée : « Créer une nouvelle épreuve » → `70.html`, « Mes événements » → `58.html`.
