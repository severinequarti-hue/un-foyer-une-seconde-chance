#!/usr/bin/env node
/**
 * Vérifie l'échantillon d'animaux avant tout test ou publication.
 * Usage : node outils/valider-echantillon.js data/animaux.csv
 *
 * Bloquant (erreur)  : champ obligatoire absent, critère inconnu, urgence sans
 *                      source, lien non officiel, coordonnées personnelles,
 *                      photo sans autorisation ou hébergée ailleurs que dans data/photos/.
 * Avertissement      : association absente de l'annuaire, fiche à revérifier.
 */
import { readFileSync, existsSync } from "node:fs";
import { lireCsv } from "./csv.js";
import { CRITERIA_BY_ID, HEALTH_STATUS } from "../moteur/criteres.js";
import { FRAICHEUR_JOURS } from "../moteur/compatibilite.js";

const fichier = process.argv[2] ?? "data/animaux.csv";
const texte = readFileSync(fichier, "utf8");
const lignes = lireCsv(texte);
const annuaire = lireCsv(readFileSync(new URL("../data/associations.csv", import.meta.url), "utf8"));
const refs = new Set(annuaire.flatMap((a) => [a.siren, a.rna].filter(Boolean)));
const noms = new Set(annuaire.map((a) => a.nom.toLowerCase()));

const ENUMS = {
  espece: ["chat", "chien"],
  sexe: ["femelle", "male", ""],
  gabarit_adulte: ["petit", "moyen", "grand", ""],
  mode: ["adoption", "accueil", "les_deux"],
  urgence: ["fourriere", "urgence_confirmee", "aucune"],
  statut: ["disponible", "reserve", "adopte", "place_en_accueil", "inconnu"],
};
const OBLIGATOIRES = ["id", "nom", "espece", "departement", "association", "annonce_url", "mode", "urgence", "date_verification", "verifie_par", "statut"];
// « photo » et « photo_autorisation » sont permises : une photo n'est affichée qu'avec l'accord écrit de qui la fournit.
const AUTORISEES = new Set(["photo", "photo_autorisation"]);
const INTERDITS = /photo|image|img|email|telephone|tel_|portable/i;
const PERSO = /[\w.+-]+@[\w-]+\.[\w.]+|(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}/;

const erreurs = [], avertissements = [];
const today = new Date();

for (const col of Object.keys(lignes[0] ?? {})) {
  if (!AUTORISEES.has(col) && INTERDITS.test(col)) erreurs.push(`colonne interdite « ${col} » : aucune coordonnée, et les photos passent par la colonne « photo »`);
}

const ids = new Set();
lignes.forEach((a, i) => {
  const ou = `ligne ${i + 2} (${a.nom || a.id || "?"})`;
  for (const k of OBLIGATOIRES) if (!a[k]) erreurs.push(`${ou} : « ${k} » manquant`);
  for (const [k, vals] of Object.entries(ENUMS)) {
    if (a[k] !== undefined && !vals.includes(a[k])) erreurs.push(`${ou} : ${k} « ${a[k]} » invalide (${vals.filter(Boolean).join(", ")})`);
  }
  if (ids.has(a.id)) erreurs.push(`${ou} : id « ${a.id} » en double`);
  ids.add(a.id);
  if (a.annonce_url && !/^https:\/\//.test(a.annonce_url)) erreurs.push(`${ou} : le lien doit être une adresse https de l'annonce officielle`);
  for (const b of (a.besoins || "").split(";").map((x) => x.trim()).filter(Boolean)) {
    if (!CRITERIA_BY_ID[b]) erreurs.push(`${ou} : besoin inconnu « ${b} »`);
  }
  for (const s of (a.sante || "").split(";").map((x) => x.trim()).filter(Boolean)) {
    if (!HEALTH_STATUS[s]) erreurs.push(`${ou} : statut sanitaire inconnu « ${s} »`);
  }
  const urgent = a.urgence === "fourriere" || a.urgence === "urgence_confirmee";
  if (urgent && !a.urgence_confirmee_par) erreurs.push(`${ou} : urgence sans source de confirmation`);
  if (a.urgence === "fourriere" && !a.urgence_date_limite) avertissements.push(`${ou} : sortie de fourrière sans date limite connue`);
  if (a.photo) {
    if (!a.photo_autorisation) erreurs.push(`${ou} : photo sans autorisation (indiquer qui l'a autorisée et quand)`);
    if (!/^photos\/[\w.-]+\.(jpe?g|png|webp)$/i.test(a.photo)) erreurs.push(`${ou} : la photo doit être un fichier de data/photos/ (jamais un lien vers Facebook ou un autre site)`);
    else if (!existsSync(new URL(`../data/${a.photo}`, import.meta.url))) erreurs.push(`${ou} : fichier data/${a.photo} introuvable`);
  }
  if (PERSO.test(a.description_courte || "")) erreurs.push(`${ou} : la description contient une adresse e-mail ou un numéro de téléphone`);
  if ((a.description_courte || "").length > 280) avertissements.push(`${ou} : description de plus de 280 caractères (à reformuler, ne pas recopier l'annonce)`);
  if (a.date_verification) {
    const jours = Math.floor((today - new Date(a.date_verification)) / 86400000);
    const lim = urgent ? FRAICHEUR_JOURS.urgent : FRAICHEUR_JOURS.normal;
    if (jours > lim) avertissements.push(`${ou} : vérifiée il y a ${jours} j, sera masquée tant qu'elle n'est pas revérifiée`);
  }
  if (!(a.association_ref && refs.has(a.association_ref)) && !noms.has((a.association || "").toLowerCase())) {
    avertissements.push(`${ou} : association « ${a.association} » absente de l'annuaire (à ajouter après vérification)`);
  }
});

const urg = lignes.filter((a) => a.urgence !== "aucune").length;
console.log(`${lignes.length} fiche(s), dont ${urg} urgence(s) — ${erreurs.length} erreur(s), ${avertissements.length} avertissement(s)`);
erreurs.forEach((e) => console.log("ERREUR  " + e));
avertissements.forEach((e) => console.log("ATTENTION  " + e));
process.exit(erreurs.length ? 1 : 0);
