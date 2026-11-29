/** Lecteur CSV minimal (guillemets, virgules et retours à la ligne dans les champs). */
export function lireCsv(texte) {
  const lignes = [];
  let champ = "", ligne = [], guillemets = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c === '"' && texte[i + 1] === '"') { champ += '"'; i++; }
      else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === ",") { ligne.push(champ); champ = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texte[i + 1] === "\n") i++;
      ligne.push(champ); champ = "";
      if (ligne.some((x) => x !== "")) lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  ligne.push(champ);
  if (ligne.some((x) => x !== "")) lignes.push(ligne);
  const [entete, ...corps] = lignes;
  return corps.map((l) => Object.fromEntries(entete.map((k, i) => [k.replace(/^﻿/, ""), (l[i] ?? "").trim()])));
}
