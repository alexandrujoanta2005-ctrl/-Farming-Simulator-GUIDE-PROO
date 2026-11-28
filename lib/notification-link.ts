export function notificationDestination(link: string, origin: string) {
  const value = link.trim();
  if (!value) return null;
  try {
    // Protocol-relative links pasted into notifications are external web links.
    const url = new URL(value.startsWith("//") ? `https:${value}` : value, origin);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.origin === origin) return { external: false, href: url.pathname + url.search + url.hash };
    return { external: true, href: url.href };
  } catch { return null; }
}