/**
 * Animaux FICTIFS, uniquement pour voir la page fonctionner tant que
 * data/animaux.csv est vide. Ils ne sont jamais mélangés à de vrais animaux :
 * dès qu'une vraie fiche existe, la page ne charge plus ce fichier.
 *
 * Les dates sont calculées à partir du jour où l'on ouvre la page, pour que
 * les règles de fraîcheur et de date limite puissent être essayées.
 */
const jour = (base, n) => new Date(base.getTime() + n * 86400000).toISOString().slice(0, 10);

export function animauxDemo(aujourdhui = new Date()) {
  const asso = "Association exemple (fictive)";
  const fiche = (id, champs) => ({
    id: `demo-${id}`,
    association: asso,
    annonce_url: `https://exemple.invalid/annonce/${id}`,
    statut: "disponible",
    date_verification: jour(aujourdhui, 0),
    verifie_par: "démo",
    urgence: "aucune",
    sante: [],
    demo: true,
    ...champs,
  });

  return [
    fiche("pruneau", {
      nom: "Pruneau", espece: "chien", sexe: "male", age_mois: 30, gabarit_adulte: "grand", departement: "92",
      mode: "les_deux", urgence: "fourriere", urgence_date_limite: jour(aujourdhui, 3),
      urgence_confirmee_par: "exemple : fourrière, appel téléphonique du jour",
      besoins: ["big_dog", "activity_moderate", "car"], sante: ["identified"],
      description_courte: "Grand croisé gentil, en laisse sans tirer. Sort de fourrière dans 3 jours sans solution.",
    }),
    fiche("ulysse", {
      nom: "Ulysse", espece: "chien", sexe: "male", age_mois: 168, gabarit_adulte: "petit", departement: "75",
      mode: "les_deux", urgence: "fourriere", urgence_date_limite: jour(aujourdhui, 6),
      urgence_confirmee_par: "exemple : association partenaire, message du jour",
      besoins: ["senior_care", "activity_calm"], sante: ["identified", "vaccinated"],
      description_courte: "Petit chien de 14 ans, calme et câlin. Abandonné en fourrière, il a juste besoin d'un canapé.",
    }),
    fiche("biscotte", {
      nom: "Biscotte", espece: "chat", sexe: "femelle", age_mois: 1, gabarit_adulte: "petit", departement: "93",
      mode: "accueil", urgence: "urgence_confirmee", urgence_confirmee_par: "exemple : association, message du jour",
      besoins: ["bottle_feeding", "night_care", "home_presence"],
      description_courte: "Chatonne trouvée seule, à nourrir au biberon toutes les 3 heures pendant 3 semaines.",
    }),
    fiche("mistigri", {
      nom: "Mistigri", espece: "chat", sexe: "male", age_mois: 108, gabarit_adulte: "moyen", departement: "94",
      mode: "adoption", urgence: "urgence_confirmee", urgence_confirmee_par: "exemple : refuge plein, message du jour",
      besoins: ["senior_care", "no_pressure_home"], sante: ["identified", "vaccinated", "sterilized"],
      description_courte: "Chat noir de 9 ans, discret et affectueux. Personne ne le regarde au refuge.",
    }),
    fiche("gaia", {
      nom: "Gaïa", espece: "chat", sexe: "femelle", age_mois: 60, gabarit_adulte: "moyen", departement: "77",
      mode: "adoption", besoins: ["fiv_felv_ok", "no_other_animals"], sante: ["identified", "sterilized", "tested"],
      description_courte: "Chatte FIV+ en pleine forme, doit vivre seule ou avec d'autres chats FIV+.",
    }),
    fiche("nala", {
      nom: "Nala", espece: "chat", sexe: "femelle", age_mois: 4, gabarit_adulte: "petit", departement: "91",
      mode: "accueil", besoins: ["ok_cats", "secure_balcony"],
      description_courte: "Chatonne joueuse qui adore les autres chats. Cherche une famille d'accueil jusqu'à l'adoption.",
    }),
    fiche("pixel", {
      nom: "Pixel", espece: "chat", sexe: "male", age_mois: 24, gabarit_adulte: "moyen", departement: "95",
      mode: "accueil", besoins: ["shy_cat", "quarantine_room", "crate_transport"],
      description_courte: "Chat craintif sorti d'un squat. Il a besoin d'une pièce à lui et de beaucoup de patience.",
    }),
    fiche("bella", {
      nom: "Bella", espece: "chien", sexe: "femelle", age_mois: 18, gabarit_adulte: "moyen", departement: "69",
      mode: "adoption", besoins: ["activity_high", "mental_work", "ok_children"], sante: ["identified", "vaccinated", "sterilized"],
      description_courte: "Jeune chienne sportive, adore les enfants. Il lui faut de longues balades et des jeux de réflexion.",
    }),
  ];
}
