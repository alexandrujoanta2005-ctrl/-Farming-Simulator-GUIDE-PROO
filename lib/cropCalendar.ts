// Copied from the in-game "Calendarul recoltelor" screen (user screenshots). Months: 0 = SEP … 11 = AUG, ranges inclusive.
export const MONTHS = ["SEP", "OCT", "NOV", "DEC", "IAN", "FEB", "MAR", "APR", "MAI", "IUN", "IUL", "AUG"] as const;
export type Crop = { name: string; emoji: string; plant: [number, number]; harvest: [number, number] };
export const CROPS: Crop[] = [
  { name: "Cartofi", emoji: "🥔", plant: [0, 1], harvest: [5, 6] },
  { name: "Ceapă", emoji: "🧅", plant: [0, 1], harvest: [5, 6] },
  { name: "Cireșe de cafea", emoji: "🍒", plant: [0, 2], harvest: [8, 11] },
  { name: "Fasole verde", emoji: "🫛", plant: [1, 3], harvest: [5, 8] },
  { name: "Floarea soarelui", emoji: "🌻", plant: [0, 1], harvest: [7, 8] },
  { name: "Grâu", emoji: "🌾", plant: [6, 7], harvest: [4, 5] },
  { name: "Iarbă", emoji: "🌿", plant: [0, 8], harvest: [0, 11] },
  { name: "Mazăre", emoji: "🟢", plant: [0, 1], harvest: [4, 6] },
  { name: "Morcovi", emoji: "🥕", plant: [1, 4], harvest: [5, 8] },
  { name: "Măsline", emoji: "🫒", plant: [0, 3], harvest: [7, 7] },
  { name: "Orez", emoji: "🍚", plant: [1, 2], harvest: [5, 6] },
  { name: "Orez cu bob lung", emoji: "🍚", plant: [1, 1], harvest: [6, 6] },
  { name: "Orz", emoji: "🌾", plant: [6, 7], harvest: [3, 4] },
  { name: "Ovăz", emoji: "🌾", plant: [0, 1], harvest: [4, 5] },
  { name: "Plop", emoji: "🌳", plant: [0, 5], harvest: [0, 11] },
  { name: "Porumb", emoji: "🌽", plant: [1, 2], harvest: [7, 8] },
  { name: "Păstârnac", emoji: "🥕", plant: [1, 3], harvest: [5, 8] },
  { name: "Rapiță", emoji: "🌼", plant: [5, 6], harvest: [4, 5] },
  { name: "Ridichi", emoji: "🥬", plant: [0, 7], harvest: [0, 11] },
  { name: "Sfeclă", emoji: "🫜", plant: [1, 3], harvest: [5, 8] },
  { name: "Sfeclă de zahăr", emoji: "🫜", plant: [0, 1], harvest: [7, 8] },
  { name: "Sorg", emoji: "🌾", plant: [1, 2], harvest: [5, 6] },
  { name: "Spanac", emoji: "🥬", plant: [0, 2], harvest: [3, 8] },
  { name: "Struguri", emoji: "🍇", plant: [0, 2], harvest: [6, 7] },
  { name: "Trestie de zahăr", emoji: "🎋", plant: [0, 1], harvest: [7, 8] },
];
export const inRange = ([a, b]: [number, number], m: number) => m >= a && m <= b;
