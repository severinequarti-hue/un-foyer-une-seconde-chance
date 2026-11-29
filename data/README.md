# Données — Un nouveau départ

## `associations.csv` — annuaire repris de Falinko

Exporté le 29/11/2026 en lecture seule depuis la base de Falinko Connect (table `associations_annuaire`, 1 536 structures).
Seules les **544 structures qui ont un site web** sont reprises ici, puisque le principe est de renvoyer vers l'association.
**Aucune adresse e-mail ni aucun numéro de téléphone n'a été exporté.**

| Colonne | Contenu |
|---|---|
| `siren`, `rna` | Identifiants officiels, quand ils sont connus |
| `nom`, `ville`, `code_postal`, `departement` | Identification et localisation (commune, jamais d'adresse privée) |
| `latitude`, `longitude` | Arrondies au millième |
| `site_url` | Site de l'association : c'est vers là qu'on redirige |
| `verifie` | `1` = fiche vérifiée à la main dans Falinko (61 sur 544) |
| `source` | Répertoire d'origine |

L'export complet (1 536 lignes, dont 416 avec e-mail) reste dans Falinko. On n'en a pas besoin tant que le site ne contacte pas les associations à leur place.

## `departements.json`

Centre approximatif de chaque département, calculé à partir des coordonnées des associations. Il sert à estimer les distances sans jamais demander l'adresse de la personne. Le Gers (32) a été corrigé à la main car la moyenne brute était aberrante.

## `animaux.csv` — l'échantillon de 50 animaux réels

Le fichier ne contient pour l'instant que l'en-tête. **Une ligne = un animal réel, publié par une association identifiable.**

| Colonne | Obligatoire | Valeurs |
|---|---|---|
| `id` | oui | Identifiant libre, unique (ex. `2026-11-001`) |
| `nom` | oui | Nom donné par l'association |
| `espece` | oui | `chat`, `chien` |
| `sexe` | | `femelle`, `male` |
| `age_mois` | | Âge en mois (estimation de l'association) |
| `gabarit_adulte` | | `petit`, `moyen`, `grand` (taille **adulte** estimée) |
| `departement`, `ville` | oui / | Où se trouve l'animal |
| `association` | oui | Nom exact |
| `association_ref` | | SIREN ou RNA, pour la relier à l'annuaire |
| `annonce_url` | oui | Lien **https** vers l'annonce publiée par l'association elle-même |
| `mode` | oui | `adoption`, `accueil`, `les_deux` |
| `urgence` | oui | `fourriere`, `urgence_confirmee`, `aucune` |
| `urgence_date_limite` | si fourrière | AAAA-MM-JJ |
| `urgence_confirmee_par` | si urgence | Qui l'a confirmée, et comment (ex. « asso, message du 28/11 ») |
| `date_verification` | oui | AAAA-MM-JJ : dernière fois qu'on a vérifié que l'annonce est toujours en ligne |
| `verifie_par` | oui | Initiales de la personne qui a vérifié |
| `statut` | oui | `disponible`, `reserve`, `adopte`, `place_en_accueil`, `inconnu` |
| `besoins` | | Identifiants de `moteur/criteres.js` séparés par `;` |
| `sante` | | `identified;vaccinated;sterilized;tested` |
| `description_courte` | | 280 caractères au plus, **reformulée**, sans coordonnées |
| `photo` | | Fichier dans `data/photos/` (ex. `photos/2026-11-30-ganja.jpg`) |
| `photo_autorisation` | si photo | Qui a autorisé l'affichage, et quand (ex. « relais bénévole, formulaire du 30/11 ») |

### Règles de collecte

1. **Une photo seulement avec autorisation.** Elle est fournie par la personne qui signale l'animal (association, fourrière ou bénévole), qui coche « j'autorise l'affichage ». Jamais de photo récupérée seule sur Facebook ou un autre site. Le fichier est rangé dans `data/photos/`, réduit à 900 px de large.
2. **Pas de copier-coller du texte de l'annonce.** On en tire des faits (âge, besoins, ententes) et on reformule en une phrase.
3. **Une urgence a toujours une source.** « Urgent » écrit sur une annonce ne suffit pas : on note qui l'a confirmé et quand. Sans source, la fiche est rangée en `aucune`.
4. **Fraîcheur.** Une urgence non revérifiée depuis 7 jours, ou une fiche ordinaire non revérifiée depuis 30 jours, est masquée automatiquement.
5. **Aucune donnée sur des particuliers.** Si une annonce est publiée par une personne privée et non par une association, on ne la reprend pas.

### Composition visée pour le premier test

Ces proportions servent à éprouver chaque règle du moteur, pas à refléter la réalité :

- environ 15 sorties de fourrière ou urgences confirmées ;
- au moins 10 animaux « souvent oubliés » (seniors, chats noirs adultes, FIV+, chiens de grand gabarit, animaux craintifs) pour tester les suggestions ;
- un mélange d'animaux à adopter et d'animaux en recherche de famille d'accueil ;
- deux ou trois régions, pour tester le filtre de distance.

Avant chaque test : `npm run valider` (aucune erreur tolérée).
