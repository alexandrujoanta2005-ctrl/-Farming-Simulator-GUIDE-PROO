import { describe, expect, it } from "vitest";
import type { User } from "@supabase/supabase-js";
import { accountIdentity, accountRole } from "./profile";

const userBase = { id: "account-id", app_metadata: {}, aud: "authenticated", created_at: "2026-11-07T00:00:00Z" };

describe("Account identity and roles", () => {
  it("never grants ADMIN from editable account metadata", () => {
    const user: User = { ...userBase, email: "normal@example.com", user_metadata: { role: "admin" } };
    expect(accountRole(false, accountIdentity(user).guest)).toBe("Utilizator");
  });
  it("uses the signed-in account photo and name", () => {
    const user: User = { ...userBase, email: "own@example.com", user_metadata: { full_name: "Alexandru Joantă", avatar_url: "https://example.com/photo.jpg" } };
    expect(accountIdentity(user)).toMatchObject({ name: "Alexandru Joantă", photo: "https://example.com/photo.jpg", email: "own@example.com", initials: "AJ" });
  });
  it("does not reveal another account's email for guests", () => {
    const user: User = { ...userBase, is_anonymous: true, email: "alexandrujoanta6@gmail.com", user_metadata: {} };
    expect(accountIdentity(user).email).toBe("");
    expect(accountRole(false, true)).toBe("Vizitator · doar citire");
  });
  it("shows ADMIN only for the verified role", () => {
    expect(accountRole(true, false)).toBe("ADMIN");
  });
});