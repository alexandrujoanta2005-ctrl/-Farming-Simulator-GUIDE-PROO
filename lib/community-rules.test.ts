import { describe, expect, it } from "vitest";
import { accountActionSchema, canManageAccount, feedbackSchema, isMachineSlug } from "./community-rules";

describe("community permissions", () => {
  it("cannot change the primary administrator", () => expect(canManageAccount("a", "b", true)).toBe(false));
  it("cannot suspend or delete yourself", () => expect(canManageAccount("a", "a", false)).toBe(false));
  it("promotion never grants the primary admin role", () => expect(accountActionSchema.safeParse({ userId: "791d6782-fbff-4067-a612-78cd16a02e47", action: "admin" }).success).toBe(false));
  it.each(["dlc", "animale", "culturi", "harti", "moduri", "incepatori", "constructii", "generatoare-productie", "diverse"])("secondary admin cannot add %s", slug => expect(isMachineSlug(slug)).toBe(false));
  it("secondary admin can add tractors", () => expect(isMachineSlug("tractoare-mici")).toBe(true));
  it("feedback rejects blank messages", () => expect(feedbackSchema.safeParse({ kind: "sugestie", body: "  " }).success).toBe(false));
});