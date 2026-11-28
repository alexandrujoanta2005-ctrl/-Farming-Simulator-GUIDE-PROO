// Category-specific spec fields stored in guides.attributes (jsonb). Keys are stable; labels are Romanian.
export type SpecField = { key: string; label: string; multiline?: boolean };

const TRACTOR: SpecField[] = [
  { key: "viteza", label: "Viteză maximă" },
  { key: "consum", label: "Consum (l/h)" },
  { key: "greutate", label: "Greutate" },
  { key: "motor", label: "Motor" },
  { key: "transmisie", label: "Transmisie" },
  { key: "rezervor", label: "Rezervor combustibil" },
  { key: "dlc", label: "Joc de bază / DLC" },
];
const COMBINA: SpecField[] = [
  { key: "putere", label: "Putere (CP)" },
  { key: "rezervor", label: "Capacitate rezervor (l)" },
  { key: "latime", label: "Lățime de lucru (m)" },
  { key: "culturi", label: "Tipuri de culturi" },
  { key: "dlc", label: "Joc de bază / DLC" },
];
const UTILAJ: SpecField[] = [
  { key: "latime", label: "Lățime de lucru (m)" },
  { key: "putere_necesara", label: "Putere necesară (CP)" },
  { key: "viteza_lucru", label: "Viteză de lucru (km/h)" },
  { key: "greutate", label: "Greutate (kg)" },
];
const REMORCA: SpecField[] = [
  { key: "capacitate", label: "Capacitate (l / m³)" },
  { key: "sarcina", label: "Sarcină maximă (t)" },
  { key: "viteza", label: "Viteză maximă" },
  { key: "tip_marfa", label: "Tip marfă" },
];
const CULTURA: SpecField[] = [
  { key: "semanat", label: "Perioadă semănat" },
  { key: "recoltare", label: "Perioadă recoltare" },
  { key: "randament", label: "Randament (l/ha)" },
  { key: "pret_vanzare", label: "Preț vânzare (€/1000 l)" },
  { key: "utilaje", label: "Utilaje necesare" },
];
const ANIMAL: SpecField[] = [
  { key: "tip_animal", label: "Tip animal" },
  { key: "rase", label: "Rase disponibile" },
  { key: "pret_animal", label: "Preț de cumpărare" },
  { key: "varsta", label: "Vârstă / etape de creștere" },
  { key: "hrana", label: "Hrană necesară" },
  { key: "cantitate_hrana", label: "Cantitate de hrană" },
  { key: "produse", label: "Produse generate" },
  { key: "productie", label: "Producție lunară" },
  { key: "intretinere", label: "Costuri de întreținere" },
  { key: "reproducere", label: "Reproducere" },
  { key: "conditii", label: "Condiții de creștere" },
  { key: "profit", label: "Profit estimat" },
  { key: "spatiu", label: "Adăpost / spațiu necesar" },
  { key: "sursa", label: "Sursă / stare verificare" },
];
const HARTA: SpecField[] = [
  { key: "dimensiune", label: "Dimensiune" },
  { key: "campuri", label: "Număr câmpuri" },
  { key: "regiune", label: "Regiune / stil" },
  { key: "puncte_vanzare", label: "Puncte de vânzare" },
];
const DLC: SpecField[] = [
  { key: "tip", label: "Tip (DLC plătit / Expansion / Pachet gratuit / Season Pass / Bonus precomandă)" },
  { key: "data_lansare", label: "Data lansării" },
  { key: "data_iso", label: "Data pentru ordonare (AAAA-LL-ZZ)" },
  { key: "pret_dlc", label: "Preț DLC" },
  { key: "continut", label: "Conținut inclus (un rând pe element)", multiline: true },
  { key: "utilaje_incluse", label: "Utilaje incluse (un rând: Nume — tip)", multiline: true },
  { key: "harti_incluse", label: "Hărți incluse" },
  { key: "trailer", label: "Trailer video (link YouTube)" },
  { key: "link_oficial", label: "Link oficial DLC" },
];
const MOD: SpecField[] = [
  { key: "autor", label: "Autor" },
  { key: "versiune", label: "Versiune" },
  { key: "platforma", label: "Platformă (PC / consolă)" },
  { key: "dimensiune", label: "Dimensiune fișier" },
];

export function specFieldsFor(slug: string | undefined): SpecField[] {
  if (!slug) return [];
  if (slug.startsWith("tractoare")) return TRACTOR;
  if (slug === "combine") return COMBINA;
  if (slug === "remorci") return REMORCA;
  if (["utilaje", "cultivatoare", "semanatori", "pluguri", "incarcatoare"].includes(slug)) return UTILAJ;
  if (slug === "culturi") return CULTURA;
  if (slug === "animale") return ANIMAL;
  if (slug === "harti") return HARTA;
  if (slug === "moduri") return MOD;
  if (slug === "dlc") return DLC;
  return [];
}

export const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
