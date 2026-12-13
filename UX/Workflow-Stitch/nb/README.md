# Planche noir & blanc — 68 écrans

Copie de travail en noir, blanc et gris des 68 écrans du parcours organisateur
(`../originaux/`). Les originaux n'ont pas été modifiés.

## Ouvrir

- entrée : <http://127.0.0.1:8080/nb/>
- un écran : <http://127.0.0.1:8080/nb/39.html>

Si le serveur statique n'est pas lancé :

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory "Workflow-Stitch"
```

## Ce qui a été fait, écran par écran

| Avant | Après |
| --- | --- |
| Indigo, violet, vert, ambre, rouge (tokens M3 et palettes Tailwind par défaut) | Encre `#181818`, gris `#505050`, papier `#f7f7f7`, filet `#d6d6d6` |
| Néomorphisme (ombres internes/externes) | Surfaces plates, bordure de 1 px |
| Ombres colorées, dégradés colorés | Ombres supprimées, dégradés réduits à des gris |
| Plus Jakarta Sans, Inter | Segoe UI, la police de l'application organisateur |
| Textes 9–11 px | 10–13 px, chiffres tabulaires |
| Coins 24–28 px | Rayons ramenés à 10 px (pilules conservées) |
| `animate-pulse` / `animate-ping` permanentes | Statuts statiques |
| Pages sombres : `on-surface` clair conservé | Encre inversée, cartes `#232323` |
| Cases à cocher bleues du navigateur | `accent-color` noir, sélection grise |

Chaque écran reçoit :

- un titre propre (`… — copie noir & blanc | Nejri`) ;
- un commentaire de provenance en tête de fichier ;
- un badge discret (bureau) vers l'original et la planche ;
- la même navigation que la planche, mais qui reste dans `nb/`.

## Vérifications

- **Couleur** : 0 valeur hexadécimale chromatique dans les 68 fichiers ;
  0 élément au style calculé coloré (seuil de saturation ≥ 10) sur les 68 pages à 1440 px.
- **Captures** (sans ClearType) : 0 pixel coloré sur 1 872 000 pour 01, 03, 08, 39, 43 et 56.
- **Débordement horizontal** : aucun à 1440 px sur les 68 pages.
- **Erreurs** : aucune erreur JS ni requête en échec.
- **Navigation** : testée depuis `nb/39.html` — pagination vers `nb/40.html`,
  « Mes événements » vers `nb/58.html`, tout reste dans `nb/`.
- **Originaux** : 68 fichiers, horodatage inchangé (05/12 13:37).

## Limites connues

- 14 écrans débordent horizontalement à 390 px. Le débordement existe déjà dans
  les originaux (souvent pire) : tableaux larges et blobs décoratifs. Il n'a pas
  été corrigé ici pour rester fidèle à la maquette.
- Les pages chargent toujours Tailwind via CDN (comme les originaux) ; le
  navigateur affiche un avertissement de production dans la console, sans erreur.
- `index.html` de ce dossier est la planche N&B générée (liste filtrable des 68 écrans).
