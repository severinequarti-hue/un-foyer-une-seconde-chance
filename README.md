# Un nouveau départ

Trouver l'animal qui correspond vraiment à son quotidien, à adopter ou à accueillir, puis être redirigé vers l'association qui en a la charge.

## Principes

- Recherche personnalisée selon le quotidien et les critères de chaque personne.
- Adoption définitive ou accueil temporaire.
- Priorité aux sorties de fourrière et aux urgences confirmées.
- Suggestions d'animaux compatibles auxquels la personne n'aurait pas pensé spontanément.
- Redirection vers les associations responsables.
- Aucune inscription, aucune collecte de coordonnées personnelles : le profil reste dans le navigateur.
- Aucune photographie copiée, aucune annonce fictive.

## Contenu du dépôt

| Chemin | Rôle |
|---|---|
| `moteur/criteres.js` | Référentiel de critères « miroir » repris de Falinko (même identifiant côté personne et côté animal) |
| `moteur/compatibilite.js` | Moteur de recherche : filtres stricts, score, priorité aux urgences, suggestions |
| `data/associations.csv` | 544 associations avec site web, reprises de l'annuaire Falinko |
| `data/departements.json` | Centres des départements, pour estimer les distances |
| `data/animaux.csv` | Échantillon d'animaux réels (à constituer, voir `data/README.md`) |
| `outils/valider-echantillon.js` | Contrôle de l'échantillon avant test |
| `tests/` | Tests des règles du moteur |
| `index.html` | Première carte des associations (version précédente) |

## Commandes

```
npm test          # règles du moteur
npm run valider   # contrôle de data/animaux.csv
```

Aucune dépendance à installer : Node 18 ou plus suffit.
