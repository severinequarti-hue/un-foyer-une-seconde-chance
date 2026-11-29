/**
 * Référentiel de critères « miroir », repris de Falinko Connect
 * (src/data/criteres-miroir.ts) pour ne pas recommencer ce travail.
 *
 * Un même identifiant décrit les deux côtés :
 *   - côté personne : ce que son quotidien permet (« capacité ») ;
 *   - côté animal : ce dont il a besoin (« besoin »), tel que l'association l'indique.
 *
 * critical: true  → un besoin critique non couvert exclut l'animal des résultats.
 * species absent  → valable pour chien et chat.
 *
 * Ajouts par rapport à Falinko (marqués « nouveau ») : experienced_home,
 * fiv_felv_ok, senior_care, chronic_condition — nécessaires pour proposer des
 * animaux souvent oubliés sans les présenter à des foyers qui ne conviennent pas.
 */

export const CRITERIA = [
  // ----- Logement -----
  { id: "fenced_garden", group: "logement", fa: "Jardin entièrement clôturé", animal: "Jardin clôturé indispensable", critical: true },
  { id: "secure_balcony", group: "logement", fa: "Balcon / fenêtres sécurisés (filet)", animal: "Balcon et fenêtres sécurisés souhaités" },
  { id: "secure_balcony_required", species: "chat", group: "logement", fa: "Je peux installer un filet avant l'arrivée", animal: "Filet anti-fugue obligatoire avant l'arrivée", critical: true },
  { id: "balcony_present", group: "logement", fa: "J'ai un balcon ou une terrasse", animal: "Un balcon ou une terrasse est demandé" },
  { id: "roomy_household", group: "logement", fa: "Espace suffisant par animal présent", animal: "Foyer peu chargé exigé (surface / nombre d'animaux)" },
  { id: "quarantine_room", group: "logement", fa: "Pièce de quarantaine dédiée", animal: "Pièce dédiée nécessaire" },
  { id: "no_other_animals", group: "logement", fa: "Logement sans autre animal", animal: "Doit être seul animal du foyer", critical: true },
  { id: "progressive_access", group: "logement", fa: "Transition progressive maison → jardin", animal: "Découverte de l'extérieur à faire en douceur" },
  { id: "housing_video", group: "logement", fa: "J'accepte de filmer mon lieu de vie", animal: "Vidéo du lieu de vie exigée avant accueil", critical: true },

  // ----- Soins -----
  { id: "bottle_feeding", group: "soins", fa: "Biberonnage (non sevré)", animal: "Biberonnage toutes les 2-3 h", critical: true },
  { id: "basic_care", group: "soins", fa: "Soins de base (collyre, crème œil, oreilles)", animal: "Traitement local quotidien (œil, oreilles, peau)", critical: true },
  { id: "medical_care", group: "soins", fa: "Soins médicaux / médicaments", animal: "Traitement médical en cours", critical: true },
  { id: "care_on_fearful", group: "soins", fa: "Soins sur un animal semi-craintif", animal: "Soins à donner à un animal qui se laisse difficilement manipuler", critical: true },
  { id: "sanitary_isolation", group: "soins", fa: "Isolement sanitaire (coryza, teigne…)", animal: "Isolement sanitaire nécessaire", critical: true },
  { id: "night_care", group: "soins", fa: "Me relever la nuit", animal: "Surveillance ou soins de nuit" },
  { id: "pregnant_mom", group: "soins", fa: "Maman avec sa portée", animal: "Femelle gestante / allaitante" },
  { id: "fiv_felv_ok", species: "chat", group: "soins", fa: "J'accepte un chat FIV+ ou FeLV+", animal: "Chat FIV+ ou FeLV+ (conditions de cohabitation à voir avec l'association)", critical: true }, // nouveau
  { id: "senior_care", group: "soins", fa: "J'accepte un animal âgé", animal: "Animal senior" }, // nouveau
  { id: "chronic_condition", group: "soins", fa: "Je peux gérer une maladie chronique stabilisée", animal: "Maladie chronique stabilisée (traitement au long cours)", critical: true }, // nouveau

  // ----- Comportement & compatibilité -----
  { id: "shy_cat", species: "chat", group: "comportement", fa: "Chat craintif ou peu sociable", animal: "Craintif : demande du temps" },
  { id: "positive_education", species: "chien", group: "comportement", fa: "Éducation positive", animal: "Chien réactif : éducation positive requise", critical: true },
  { id: "muzzle", species: "chien", group: "comportement", fa: "Port de la muselière accepté", animal: "Muselière nécessaire en sortie", critical: true },
  { id: "long_line", species: "chien", group: "comportement", fa: "Balade en longe", animal: "Sorties en longe uniquement" },
  { id: "big_dog", species: "chien", group: "comportement", fa: "Grand gabarit / molosse", animal: "Grand gabarit / molosse", critical: true },
  { id: "indoor_outdoor_gap", species: "chien", group: "comportement", fa: "Chien différent dedans / dehors", animal: "Comportement différent dedans et dehors" },
  { id: "ok_cats", group: "comportement", fa: "Compatible avec mes chats", animal: "OK chats" },
  { id: "ok_children", group: "comportement", fa: "Enfants au foyer", animal: "OK enfants" },
  { id: "ok_dogs_all", species: "chien", group: "comportement", fa: "Compatible tous congénères", animal: "OK tous congénères" },
  { id: "ok_dogs_same_size", species: "chien", group: "comportement", fa: "Congénères de même gabarit seulement", animal: "Congénères de même gabarit uniquement" },
  { id: "ok_dogs_females", species: "chien", group: "comportement", fa: "Congénères femelles uniquement", animal: "OK femelles uniquement" },
  { id: "ok_dogs_males", species: "chien", group: "comportement", fa: "Congénères mâles uniquement", animal: "OK mâles uniquement" },
  { id: "abuse_recovery", group: "comportement", fa: "Animal sortant de maltraitance", animal: "Sortie de maltraitance : reconstruction en cours", critical: true },
  { id: "no_pressure_home", group: "comportement", fa: "Foyer calme, sans passage ni bruit constant", animal: "A besoin d'un foyer très calme" },
  { id: "growing_dog", species: "chien", group: "comportement", fa: "Chiot ou croisé qui deviendra grand", animal: "Va grandir : gabarit adulte à anticiper", critical: true },
  { id: "experienced_home", group: "comportement", fa: "J'ai déjà eu un animal de cette espèce", animal: "Demande une personne déjà expérimentée", critical: true }, // nouveau

  // ----- Logistique -----
  { id: "crate_transport", group: "logistique", fa: "Mettre en caisse un animal craintif", animal: "Transport en caisse à prévoir", critical: true },
  { id: "car", group: "logistique", fa: "Véhicule disponible", animal: "Véhicule nécessaire" },
  { id: "meet_adopters", group: "logistique", fa: "Disponible pour rencontrer les futurs adoptants", animal: "Rencontres adoptants à organiser depuis la famille d'accueil", critical: true },
  { id: "first_vet_visit", group: "logistique", fa: "Première visite véto dès l'arrivée (urgence)", animal: "Passage véto à faire dès l'arrivée", critical: true },
  { id: "identification_pending", group: "logistique", fa: "Accompagner une identification à faire", animal: "Identification encore à réaliser" },

  // ----- Rythme de vie -----
  { id: "activity_high", species: "chien", group: "rythme", fa: "Je sors beaucoup (2 h et plus par jour)", animal: "Besoin d'activité élevé (2 h et plus par jour)", critical: true },
  { id: "activity_moderate", species: "chien", group: "rythme", fa: "Sorties régulières (1 h à 1 h 30 par jour)", animal: "Besoin d'activité modéré (environ 1 h par jour)" },
  { id: "activity_calm", species: "chien", group: "rythme", fa: "Rythme calme, sorties courtes", animal: "Rythme calme suffisant" },
  { id: "mental_work", species: "chien", group: "rythme", fa: "Je peux occuper la tête de l'animal", animal: "A besoin de travail mental, pas seulement de balades" },
  { id: "home_presence", group: "rythme", fa: "Présence à la maison la journée", animal: "Ne peut pas rester seul la journée", critical: true },
  { id: "fa_covers_costs", group: "rythme", fa: "Je peux prendre en charge nourriture et litière", animal: "Nourriture et litière à la charge de la famille d'accueil" },
];

export const CRITERIA_BY_ID = Object.fromEntries(CRITERIA.map((c) => [c.id, c]));

/** Statut sanitaire, utile pour les sorties de fourrière. */
export const HEALTH_STATUS = {
  identified: "Identifié (puce)",
  vaccinated: "Vacciné",
  sterilized: "Stérilisé / castré",
  tested: "Testé (FIV/FeLV ou leishmaniose)",
};
