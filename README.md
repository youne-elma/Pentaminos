# Pentaminos

Interface web pour trouver des solutions de pentaminos.

La page d'accueil `index.html` propose trois modes.

- `Pentaminos Extreme` : solveur 8x8 historique dans `normal.html`.
- `Pentaminos Easy pro` : variante 7x5 dans `new-pentomino.html`.
- `MidMar` utilise le plateau 8 × 8 pour poser automatiquement les pièces choisies dans `midmar.html`.

## Pentaminos Extreme

Le mode normal utilise un echiquier 8x8.

Le plateau contient 64 cases. Les 12 pentaminos couvrent 60 cases au total, donc l'application permet de choisir exactement 4 cases noires avant de lancer la recherche.

## Utilisation

Ouvrir `normal.html` dans un navigateur, puis :

1. Choisir 4 cases noires sur l'echiquier.
2. Cliquer sur `Calculer`.
3. Naviguer entre les solutions avec `Precedente` et `Suivante`.

Le bouton `Coins` selectionne automatiquement `A1`, `A8`, `H1` et `H8`.

## Pentaminos Easy pro

Le nouveau mode utilise un echiquier 7x5, de `A` a `G` et de `1` a `5`.

Il faut choisir exactement 4 cases bloquees, une seule case inconnue et exactement 6 pieces parmi les 12 pentominos avant de lancer la recherche.

## MidMar

Les quatre coins du plateau 8 × 8 sont bloqués. Clique sur les pièces une par une, dans l'ordre de ton choix.

- **Normal algorithme X de knuth** pose la première pièce à partir d'un pavage complet. Chaque pièce suivante doit partager un côté avec au moins une pièce déjà posée. Si aucune solution ne permet ce contact, choisis une autre pièce. Le compteur indique le nombre de pavages compatibles après chaque pose acceptée. Avant la première pose, **Voir la solution** génère jusqu'à 50 pavages.
- **solution youness** exige que chaque pièce, après la première, partage un côté avec la dernière pièce posée. Parmi les poses qui respectent cette règle, le mode choisit celle qui touche le plus de pièces distinctes. En cas d'égalité, il favorise les contacts avec les pièces déjà posées. Les pavages compatibles conservent les poses et les scores obtenus.

Dans les deux modes, **Voir la solution** affiche les douze pièces, leurs coordonnées et le nombre de pavages disponibles. **Précédente** et **Suivante** parcourent ces pavages. **Masquer** revient aux poses en cours.

Pour changer une pièce, reclique dessus dans la palette ou sur le plateau. Le jeu revient juste avant sa pose et annule les poses suivantes. Tu peux alors choisir une autre pièce. **Recommencer** ou le choix d'un autre mode démarre un nouveau plateau.

## Version console

Le fichier `pentomino_solver.py` contient aussi un solveur en ligne de commande :

```powershell
python .\pentomino_solver.py --limit 1 --coords
```

Pour compter toutes les solutions du cas avec les quatre coins vides :

```powershell
python .\pentomino_solver.py --limit 0
```

## GitHub Pages

Ce projet est compatible avec GitHub Pages tel quel : la page principale est `index.html` a la racine du depot.
