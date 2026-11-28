import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/** Square crop with zoom + pan; outputs a 256×256 PNG blob. */
export function IconCropper({ file, onDone, onCancel }: { file: File; onDone: (b: Blob) => void; onCancel: () => void }) {
  const [src] = useState(() => URL.createObjectURL(file));
  const img = useRef<HTMLImageElement>(null);
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  useEffect(() => () => URL.revokeObjectURL(src), [src]);

  const crop = () => {
    const el = img.current;
    if (!el) return;
    const size = Math.min(el.naturalWidth, el.naturalHeight) / zoom;
    const sx = (el.naturalWidth - size) * (x / 100);
    const sy = (el.naturalHeight - size) * (y / 100);
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    c.getContext("2d")!.drawImage(el, sx, sy, size, size, 0, 0, 256, 256);
    c.toBlob((b) => b && onDone(b), "image/png");
  };

  const pct = (v: number) => `${v}%`;
  return (
    <div className="space-y-3 rounded-lg border border-primary/50 p-3">
      <p className="text-sm font-semibold">Decupează iconița</p>
      <div className="mx-auto h-40 w-40 overflow-hidden rounded-2xl border border-border bg-secondary">
        <img ref={img} src={src} alt="Previzualizare" className="h-full w-full object-cover"
          style={{ objectPosition: `${pct(x)} ${pct(y)}`, transform: `scale(${zoom})`, transformOrigin: `${pct(x)} ${pct(y)}` }} />
      </div>
      {[["Zoom", zoom, setZoom, 1, 4, 0.05], ["Orizontal", x, setX, 0, 100, 1], ["Vertical", y, setY, 0, 100, 1]].map(([l, v, set, min, max, step]) => (
        <label key={l as string} className="flex items-center gap-2 text-xs">
          <span className="w-20">{l as string}</span>
          <input type="range" className="flex-1 accent-primary" min={min as number} max={max as number} step={step as number}
            value={v as number} onChange={(e) => (set as (n: number) => void)(Number(e.target.value))} />
        </label>
      ))}
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={crop}>Folosește</Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>Anulează</Button>
      </div>
    </div>
  );
}
