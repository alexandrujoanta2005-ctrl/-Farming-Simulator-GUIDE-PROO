// Single registrar for the app service worker. Never registers in dev/preview/iframes.
function isPreview(host: string) {
  const first = host.split(".")[0] ?? "";
  if (/(\.lovable\.app|\.gpt-eng\.com|\.gptengineer\.run)$/.test(host) && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)) return true;
  if (/^project--.+-dev\./.test(host)) return true;
  return /(^|\.)lovableproject(-dev)?\.com$/.test(host) || /(^|\.)beta\.lovable\.dev$/.test(host);
}

async function unregisterAll() {
  if (!("serviceWorker" in navigator)) return;
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(regs.filter((r) => r.active?.scriptURL.endsWith("/sw.js")).map((r) => r.unregister()));
}

export async function registerSW() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const host = window.location.hostname.toLowerCase();
  let inIframe = false;
  try { inIframe = window.self !== window.top; } catch { inIframe = true; }
  const off = new URLSearchParams(window.location.search).get("sw") === "off";
  if (!import.meta.env.PROD || inIframe || isPreview(host) || off) {
    await unregisterAll();
    return;
  }
  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    reg.update();
  } catch (e) {
    console.warn("SW registration failed", e);
  }
}
