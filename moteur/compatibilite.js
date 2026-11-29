/**
 * Moteur de compatibilité « Un nouveau départ ».
 *
 * Il tourne entièrement dans le navigateur : le profil de la personne n'est
 * jamais envoyé ni stocké (aucune inscription, aucune coordonnée).
 *
 * Étapes, dans l'ordre :
 *   1. Filtres stricts : animal disponible, fiche vérifiée récemment, espèce,
 *      mode (adoption / accueil), distance, besoins critiques couverts.
 *   2. Score : part des besoins de l'animal couverts par le quotidien de la personne.
 *   3. Priorité : sorties de fourrière (date limite la plus proche d'abord),
 *      puis urgences confirmées, puis les autres.
 *   4. Suggestions : animaux compatibles en tout point sauf les préférences
 *      « de cœur » (âge, sexe, gabarit). Ce sont les animaux auxquels la
 *      personne n'aurait pas pensé spontanément.
 */

import { CRITERIA_BY_ID } from "./criteres.js";

/** Délais au-delà desquels une fiche n'est plus montrée sans nouvelle vérification. */
export const FRAICHEUR_JOURS = { urgent: 7, normal: 30 };

/** Une urgence n'est mise en avant que si l'animal convient vraiment. */
export const SCORE_MIN_PRIORITE = 60;

const JOUR = 86400000;

export function trancheAge(animal) {
  const m = Number(animal.age_mois);
  if (!Number.isFinite(m)) return null;
  if (m < 12) return "jeune";
  if (m >= 96) return "senior"; // 8 ans et plus
  return "adulte";
}

export function distanceKm(a, b) {
  if (!a || !b) return null;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

const estUrgent = (a) => a.urgence === "fourriere" || a.urgence === "urgence_confirmee";

function modesCompatibles(personne, animal) {
  if (personne.mode === "les_deux" || animal.mode === "les_deux") return true;
  return personne.mode === animal.mode;
}

/**
 * @param {object} animal   fiche animal (voir data/README.md)
 * @param {object} personne profil saisi dans le navigateur
 * @param {object} ctx      { centres: {dep: [lat, lon]}, aujourdhui: Date }
 */
export function evaluer(animal, personne, ctx) {
  const exclusions = [];
  const today = ctx.aujourdhui ?? new Date();

  // --- Fiabilité de la fiche ---
  if (animal.statut !== "disponible") exclusions.push(`statut « ${animal.statut || "inconnu"} »`);
  const verif = animal.date_verification ? new Date(animal.date_verification) : null;
  const age = verif ? Math.floor((today - verif) / JOUR) : Infinity;
  const limite = estUrgent(animal) ? FRAICHEUR_JOURS.urgent : FRAICHEUR_JOURS.normal;
  if (age > limite) exclusions.push(`fiche à revérifier (dernière vérification il y a ${Number.isFinite(age) ? age + " j" : "?"})`);
  if (animal.urgence === "fourriere" && animal.urgence_date_limite) {
    if (new Date(animal.urgence_date_limite) < new Date(today.toISOString().slice(0, 10))) {
      exclusions.push("date limite de fourrière dépassée : situation à reconfirmer");
    }
  }
  if (estUrgent(animal) && !animal.urgence_confirmee_par) {
    exclusions.push("urgence sans source de confirmation");
  }
  if (!animal.annonce_url) exclusions.push("pas de lien vers l'annonce officielle de l'association");

  // --- Critères de la personne ---
  if (personne.especes?.length && !personne.especes.includes(animal.espece)) {
    exclusions.push(`espèce (${animal.espece}) non recherchée`);
  }
  if (!modesCompatibles(personne, animal)) {
    exclusions.push(animal.mode === "accueil" ? "cherche une famille d'accueil, pas un adoptant" : "cherche un adoptant, pas une famille d'accueil");
  }
  const dist = distanceKm(ctx.centres?.[personne.departement], ctx.centres?.[animal.departement]);
  if (personne.distance_max_km && dist !== null && dist > personne.distance_max_km) {
    exclusions.push(`trop loin (environ ${dist} km)`);
  }

  // --- Besoins de l'animal ---
  const besoins = animal.besoins ?? [];
  const capacites = new Set(personne.capacites ?? []);
  const couverts = besoins.filter((b) => capacites.has(b));
  const manquants = besoins.filter((b) => !capacites.has(b));
  const bloquants = manquants.filter((b) => CRITERIA_BY_ID[b]?.critical);
  for (const b of bloquants) exclusions.push(`besoin non couvert : ${CRITERIA_BY_ID[b].animal}`);

  const score = besoins.length ? Math.round((couverts.length / besoins.length) * 100) : 100;

  // --- Préférences « de cœur » (n'excluent pas : elles orientent vers les suggestions) ---
  const ecarts = [];
  const pref = personne.preferences ?? {};
  const tranche = trancheAge(animal);
  if (pref.age?.length && tranche && !pref.age.includes(tranche)) ecarts.push(`âge (${tranche})`);
  if (pref.sexe && animal.sexe && pref.sexe !== animal.sexe) ecarts.push(`sexe (${animal.sexe})`);
  if (pref.gabarit?.length && animal.gabarit_adulte && !pref.gabarit.includes(animal.gabarit_adulte)) {
    ecarts.push(`gabarit adulte (${animal.gabarit_adulte})`);
  }

  let priorite = 2;
  if (score >= SCORE_MIN_PRIORITE) {
    if (animal.urgence === "fourriere") priorite = 0;
    else if (animal.urgence === "urgence_confirmee") priorite = 1;
  }

  return {
    animal,
    compatible: exclusions.length === 0,
    exclusions,
    score,
    priorite,
    distance_km: dist,
    ecarts,
    raisons: couverts.map((b) => CRITERIA_BY_ID[b]?.animal ?? b),
    points_attention: manquants.filter((b) => !bloquants.includes(b)).map((b) => CRITERIA_BY_ID[b]?.animal ?? b),
  };
}

function trier(a, b) {
  if (a.priorite !== b.priorite) return a.priorite - b.priorite;
  if (a.priorite === 0) {
    const da = a.animal.urgence_date_limite || "9999";
    const db = b.animal.urgence_date_limite || "9999";
    if (da !== db) return da < db ? -1 : 1;
  }
  if (a.score !== b.score) return b.score - a.score;
  return (a.distance_km ?? 1e9) - (b.distance_km ?? 1e9);
}

/**
 * @returns {{ resultats: object[], suggestions: object[], exclus: object[] }}
 */
export function rechercher(animaux, personne, ctx, { maxSuggestions = 5 } = {}) {
  const evals = animaux.map((a) => evaluer(a, personne, ctx));
  const compatibles = evals.filter((e) => e.compatible);
  return {
    resultats: compatibles.filter((e) => e.ecarts.length === 0).sort(trier),
    suggestions: compatibles.filter((e) => e.ecarts.length > 0).sort(trier).slice(0, maxSuggestions),
    exclus: evals.filter((e) => !e.compatible),
  };
}

/** Transforme une ligne du CSV (data/animaux.csv) en fiche exploitable. */
export function ficheDepuisCsv(ligne) {
  const liste = (s) => (s ? String(s).split(";").map((x) => x.trim()).filter(Boolean) : []);
  return {
    ...ligne,
    age_mois: ligne.age_mois === "" ? null : Number(ligne.age_mois),
    besoins: liste(ligne.besoins),
    sante: liste(ligne.sante),
  };
}
