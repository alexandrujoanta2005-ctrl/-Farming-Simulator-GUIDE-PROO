import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import backdrop from "@/assets/farm-backdrop.jpg";
import { youtubeId } from "@/lib/upload";

export type HeroVideo = { url: string; youtube: string; autoplay: boolean; loop: boolean; muted: boolean };

const FarmScene = lazy(() => import("./FarmScene"));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// 3D hero background with 2D fallback, loading screen and offscreen pause.
export function Hero3D({ children, heroColor, overlay, video }: { children: ReactNode; heroColor?: string | undefined; overlay?: ReactNode; video?: HeroVideo | undefined }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(hasWebGL() && !reduce ? "3d" : "2d");
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    const vis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const yt = video?.youtube ? youtubeId(video.youtube) : null;
  const hasVideo = !!(video?.url || yt);
  return (
    <section ref={wrap} data-scene-ready={ready || mode === "2d" ? "" : undefined}
      className="relative -mx-4 -mt-6 overflow-hidden md:mx-0 md:rounded-3xl md:border md:border-border/60" style={{ minHeight: "min(78vh, 720px)" }}>
      <img src={backdrop} alt="" aria-hidden width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
      {video && hasVideo && <HeroVideoPlayer video={video} yt={yt} />}
      {mode === "3d" && !hasVideo && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Suspense fallback={null}>
            <FarmScene active={visible} heroColor={heroColor} onReady={() => setReady(true)} />
          </Suspense>
        </div>
      )}
      {mode === "3d" && !ready && !hasVideo && (
        <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center">
          <div className="glass flex items-center gap-3 rounded-full px-4 py-2 text-sm">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            Se încarcă scena 3D…
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      {overlay}
      <div className="relative z-10 flex min-h-[inherit] flex-col items-center justify-end px-4 pb-14 pt-24 text-center md:items-start md:pl-12 md:text-left">{children}</div>
    </section>
  );
}

// Video always plays with sound by default. Phones block sound until the first touch,
// so we start muted if needed and switch the sound on at the first tap anywhere in the app.
// The button only mutes / unmutes.
function HeroVideoPlayer({ video, yt }: { video: HeroVideo; yt: string | null }) {
  const ref = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(false);
  const userMuted = useRef(false);

  const ytCmd = (func: string, args: unknown[] = []) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

  const applySound = (on: boolean) => {
    const el = ref.current;
    if (el) { el.muted = !on; el.play().catch(() => undefined); }
    if (yt) { ytCmd("playVideo"); if (on) { ytCmd("unMute"); ytCmd("setVolume", [100]); } else ytCmd("mute"); }
    setMuted(!on);
  };

  useEffect(() => {
    const el = ref.current;
    if (el) {
      el.muted = false;
      el.play().then(() => setMuted(false)).catch(() => {
        el.muted = true; setMuted(true);
        el.play().catch(() => undefined);
      });
    } else if (yt) setMuted(true);
    // First touch anywhere turns the sound on (allowed by the browser because it is a user gesture).
    const onFirst = () => { if (!userMuted.current) applySound(true); };
    window.addEventListener("pointerdown", onFirst, { once: true, capture: true });
    window.addEventListener("keydown", onFirst, { once: true, capture: true });
    return () => { window.removeEventListener("pointerdown", onFirst, true); window.removeEventListener("keydown", onFirst, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.url, yt]);

  const toggle = (e: MouseEvent) => {
    e.stopPropagation();
    userMuted.current = !muted;
    applySound(muted);
  };
  return (
    <>
      {video.url ? (
        <video ref={ref} key={video.url} src={video.url} className="absolute inset-0 h-full w-full object-cover" playsInline preload="auto" autoPlay
          muted={muted} loop={video.loop} />
      ) : yt ? (
        <iframe ref={frame} title="Video fundal" className="pointer-events-none absolute inset-0 h-full w-full scale-[1.35]" allow="autoplay; encrypted-media"
          src={`https://www.youtube.com/embed/${yt}?enablejsapi=1&autoplay=1&mute=1&loop=${video.loop ? 1 : 0}&playlist=${yt}&controls=0&playsinline=1&rel=0`} />
      ) : null}
      <button type="button" onClick={toggle} aria-label={muted ? "Pornește sunetul" : "Pune pe mut"} aria-pressed={muted}
        className="btn-3d absolute right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-xl text-primary-foreground">
        {muted ? "🔇" : "🔊"}
      </button>
    </>
  );
}
