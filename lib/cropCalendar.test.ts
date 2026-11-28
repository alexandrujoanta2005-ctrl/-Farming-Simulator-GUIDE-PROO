import { describe, expect, it } from "vitest";
import { CROPS, MONTHS, inRange } from "./cropCalendar";

describe("calendar from supplied in-game screenshots", () => {
  it("keeps the September to August ordering", () => {
    expect([...MONTHS]).toEqual(["SEP", "OCT", "NOV", "DEC", "IAN", "FEB", "MAR", "APR", "MAI", "IUN", "IUL", "AUG"]);
  });
  const periods = [
    ["Cartofi", [0, 1], [5, 6]], ["Ceapă", [0, 1], [5, 6]],
    ["Cireșe de cafea", [0, 2], [8, 11]], ["Fasole verde", [1, 3], [5, 8]],
    ["Floarea soarelui", [0, 1], [7, 8]], ["Grâu", [6, 7], [4, 5]],
    ["Iarbă", [0, 8], [0, 11]], ["Mazăre", [0, 1], [4, 6]],
    ["Morcovi", [1, 4], [5, 8]], ["Măsline", [0, 3], [7, 7]],
    ["Orez", [1, 2], [5, 6]], ["Orez cu bob lung", [1, 1], [6, 6]],
    ["Orz", [6, 7], [3, 4]], ["Ovăz", [0, 1], [4, 5]],
    ["Plop", [0, 5], [0, 11]], ["Porumb", [1, 2], [7, 8]],
    ["Păstârnac", [1, 3], [5, 8]], ["Rapiță", [5, 6], [4, 5]],
    ["Ridichi", [0, 7], [0, 11]], ["Sfeclă", [1, 3], [5, 8]],
    ["Sfeclă de zahăr", [0, 1], [7, 8]], ["Sorg", [1, 2], [5, 6]],
    ["Spanac", [0, 2], [3, 8]], ["Struguri", [0, 2], [6, 7]],
    ["Trestie de zahăr", [0, 1], [7, 8]],
  ] as const;
  for (const [name, plant, harvest] of periods) {
    it(`${name}: planting and harvest months match the supplied calendar`, () => {
      const crop = CROPS.find((c) => c.name === name);
      expect(crop?.plant).toEqual(plant);
      expect(crop?.harvest).toEqual(harvest);
    });
  }
  it("includes range endpoints but excludes adjacent months", () => {
    expect([0, 1, 2, 3, 4].filter((m) => inRange([1, 3], m))).toEqual([1, 2, 3]);
  });
});