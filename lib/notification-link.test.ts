import { describe, expect, it } from "vitest";
import { notificationDestination } from "./notification-link";

describe("Notification destinations", () => {
  const origin = "https://farmingsimulatorguidepro.lovable.app";
  it("opens the reported YouTube link externally instead of as an app page", () => {
    expect(notificationDestination("//youtu.be/Y44MqgSGYsM?is=pndl-rB210oAXCpi", origin)).toEqual({ external: true, href: "https://youtu.be/Y44MqgSGYsM?is=pndl-rB210oAXCpi" });
  });
  it("keeps internal catalog links in the app", () => {
    expect(notificationDestination("/fs25?sort=name", origin)).toEqual({ external: false, href: "/fs25?sort=name" });
  });
  it("keeps absolute same-origin links in the app", () => {
    expect(notificationDestination(`${origin}/mesaje`, origin)).toEqual({ external: false, href: "/mesaje" });
  });
  it("rejects executable and malformed links", () => {
    expect(notificationDestination("javascript:alert(1)", origin)).toBeNull();
    expect(notificationDestination("https://", origin)).toBeNull();
  });
});