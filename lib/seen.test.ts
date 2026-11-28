import { describe, expect, it } from "vitest";
import { countUnseen } from "./seen";

describe("badge count", () => {
  it("counts only items not yet seen on this device", () => {
    expect(countUnseen(["a", "b", "c"], ["b"])).toBe(2);
    expect(countUnseen(["a"], ["a"])).toBe(0);
  });
});
