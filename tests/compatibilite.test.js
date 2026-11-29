/**
 * Tests du moteur. Les fiches ci-dessous sont des cas de test internes,
 * jamais affichés ni publiés : elles servent uniquement à vérifier les règles.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rechercher, evaluer } from "../moteur/compatibilite.js";

const { centres } = JSON.parse(readFileSync(new URL("../data/departements.json", import.meta.url)));
const ctx = { centres, aujourdhui: new Date("2026-11-29T12:00:00Z") };

const base = {
  espece: "chat", sexe: "femelle", age_mois: 36, gabarit_adulte: "petit",
  departement: "77", association: "Association test", annonce_url: "https://exemple.invalid/annonce",
  mode: "les_deux", urgence: "aucune", date_verification: "2026-11-27", statut: "disponible",
  besoins: [], sante: [],
};
const fiche = (id, extra) => ({ ...base, id, nom: id, ...extra });

const personne = {
  departement: "77", distance_max_km: 60, mode: "adoption", especes: ["chat"],
  capacites: ["home_presence", "no_pressure_home", "senior_care", "basic_care", "ok_children"],
  preferences: { age: ["jeune", "adulte"] },
};

test("une sortie de fourrière compatible passe devant une fiche ordinaire mieux notée", () => {
  const r = rechercher([
    fiche("ordinaire", { besoins: ["home_presence"] }),
    fiche("fourriere", { urgence: "fourriere", urgence_date_limite: "2026-12-02", urgence_confirmee_par: "fourrière", besoins: ["home_presence", "no_pressure_home", "secure_balcony"] }),
  ], personne, ctx);
  assert.deepEqual(r.resultats.map((e) => e.animal.id), ["fourriere", "ordinaire"]);
});

test("une urgence qui convient mal (moins de 60 %) n'est pas mise en avant", () => {
  const r = rechercher([
    fiche("ordinaire", { besoins: ["home_presence"] }),
    fiche("fourriere", { urgence: "fourriere", urgence_date_limite: "2026-12-02", urgence_confirmee_par: "fourrière", besoins: ["home_presence", "secure_balcony"] }),
  ], personne, ctx);
  assert.deepEqual(r.resultats.map((e) => e.animal.id), ["ordinaire", "fourriere"]);
});

test("entre deux fourrières, la date limite la plus proche passe en premier", () => {
  const f = (id, d) => fiche(id, { urgence: "fourriere", urgence_date_limite: d, urgence_confirmee_par: "fourrière" });
  const r = rechercher([f("tard", "2026-12-10"), f("tot", "2026-12-01")], personne, ctx);
  assert.deepEqual(r.resultats.map((e) => e.animal.id), ["tot", "tard"]);
});

test("un besoin critique non couvert exclut l'animal, avec la raison", () => {
  const e = evaluer(fiche("biberon", { besoins: ["bottle_feeding"] }), personne, ctx);
  assert.equal(e.compatible, false);
  assert.match(e.exclusions.join(), /Biberonnage/);
});

test("un besoin non critique manquant devient un point d'attention", () => {
  const e = evaluer(fiche("balcon", { besoins: ["home_presence", "secure_balcony"] }), personne, ctx);
  assert.equal(e.compatible, true);
  assert.equal(e.score, 50);
  assert.equal(e.points_attention.length, 1);
});

test("un senior compatible est proposé en suggestion, pas écarté", () => {
  const r = rechercher([fiche("senior", { age_mois: 132, besoins: ["senior_care", "no_pressure_home"] })], personne, ctx);
  assert.equal(r.resultats.length, 0);
  assert.equal(r.suggestions[0].animal.id, "senior");
  assert.deepEqual(r.suggestions[0].ecarts, ["âge (senior)"]);
});

test("adoption seule : un animal qui cherche uniquement un accueil est exclu", () => {
  const e = evaluer(fiche("fa", { mode: "accueil" }), personne, ctx);
  assert.equal(e.compatible, false);
});

test("une urgence non revérifiée depuis plus de 7 jours est masquée", () => {
  const e = evaluer(fiche("vieille", { urgence: "urgence_confirmee", urgence_confirmee_par: "asso", date_verification: "2026-11-15" }), personne, ctx);
  assert.equal(e.compatible, false);
  assert.match(e.exclusions.join(), /revérifier/);
});

test("une urgence sans source de confirmation est refusée", () => {
  const e = evaluer(fiche("rumeur", { urgence: "urgence_confirmee" }), personne, ctx);
  assert.match(e.exclusions.join(), /source/);
});

test("fourrière dont la date limite est passée : à reconfirmer", () => {
  const e = evaluer(fiche("passee", { urgence: "fourriere", urgence_confirmee_par: "fourrière", urgence_date_limite: "2026-11-20" }), personne, ctx);
  assert.match(e.exclusions.join(), /dépassée/);
});

test("distance : un animal de La Réunion n'apparaît pas pour une personne en Seine-et-Marne", () => {
  const e = evaluer(fiche("loin", { departement: "974" }), personne, ctx);
  assert.match(e.exclusions.join(), /trop loin/);
});

test("une fiche sans lien vers l'annonce officielle n'est jamais montrée", () => {
  const e = evaluer(fiche("sanslien", { annonce_url: "" }), personne, ctx);
  assert.equal(e.compatible, false);
});
