export const DIENSTEN = [
  "Woningontruiming", "Kleine verhuizing en verhuishulp", "Opslag", "Meubeltransport",
  "Opruimservice", "Afvoer en recycling", "Spoedopdracht", "Anders",
];

const regel = (v, max) => {
  if (typeof v !== "string") return "";
  const s = v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim();
  return s.length > max ? null : s;
};

const alinea = (v, max) => {
  if (typeof v !== "string") return "";
  const s = v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim();
  return s.length > max ? null : s;
};

/** Controleert de invoer. Geeft { fouten } of { aanvraag } terug. */
export function controleer(b) {
  const a = {
    naam: regel(b.naam, 100),
    telefoon: regel(b.telefoon, 30),
    email: regel(b.email, 200),
    plaats: regel(b.plaats, 100),
    dienst: regel(b.dienst, 60),
    omschrijving: alinea(b.omschrijving, 3000),
  };
  const fouten = {};
  if (!a.naam) fouten.naam = "Vul je naam in.";
  if (!a.telefoon || !/^[+()\d\s.-]+$/.test(a.telefoon) || a.telefoon.replace(/\D/g, "").length < 8)
    fouten.telefoon = "Vul een geldig telefoonnummer in.";
  if (!a.email || !/^[^\s@<>(),;:"\\[\]]+@[^\s@<>(),;:"\\[\]]+\.[a-z]{2,}$/i.test(a.email))
    fouten.email = "Vul een geldig e-mailadres in.";
  if (a.plaats === null) fouten.plaats = "Deze plaatsnaam is te lang.";
  if (!DIENSTEN.includes(a.dienst)) fouten.dienst = "Kies een soort opdracht.";
  if (a.omschrijving === null) fouten.omschrijving = "Houd je omschrijving onder de 3000 tekens.";
  else if (a.omschrijving.length < 5) fouten.omschrijving = "Omschrijf kort wat er moet gebeuren.";
  if (b.akkoord !== true) fouten.akkoord = "Geef toestemming, anders mogen we geen contact opnemen.";
  return Object.keys(fouten).length ? { fouten } : { aanvraag: a };
}
