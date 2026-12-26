"use client";
import * as React from "react";
import { TravelPrint } from "../lib/print-art";

export type FilmStripProps = {
  images?: readonly string[];
  label?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  finish?: "amber" | "mint" | "white";
};
export default function FilmStrip({
  images = [],
  label = "Alpine",
  value,
  defaultValue = 1,
  onValueChange,
  finish = "amber",
}: FilmStripProps) {
  const [local, set] = React.useState(defaultValue);
  const count = images.length || 3;
  const n = value ?? local;
  const chosen = Number.isFinite(n)
    ? Math.min(count - 1, Math.max(0, Math.round(n)))
    : 0;
  const track = React.useRef<HTMLDivElement>(null);
  const press = React.useRef<{ id: number; x: number } | null>(null);
  function choose(i: number) {
    const next = (count + i) % count;
    if (next === chosen) return;
    if (value === undefined) set(next);
    onValueChange?.(next);
  }
  function end(e: React.PointerEvent<HTMLDivElement>) {
    if (press.current?.id !== e.pointerId) return;
    const dx = e.clientX - press.current.x;
    press.current = null;
    if (e.type === "pointerup") {
      if (Math.abs(dx) > 18) choose(chosen + (dx > 0 ? -1 : 1));
      else
        choose(
          chosen +
            (e.clientX - e.currentTarget.getBoundingClientRect().left <
            e.currentTarget.clientWidth / 2
              ? -1
              : 1),
        );
    }
    track.current?.style.removeProperty("--pull");
    delete e.currentTarget.dataset.pressed;
  }
  return (
    <div
      data-sk-film={finish}
      role="region"
      aria-label={label || "Film strip"}
      aria-roledescription="carousel"
    >
      <style>{`
 [data-sk-film]{--film:#ffb44c;direction:ltr;display:block;min-width:0;width:338px;max-width:100%;user-select:none;-webkit-user-select:none;container-type:inline-size;isolation:isolate;border-radius:4px;color:var(--film);font:600 11px/1.2 monospace}
 [data-sk-film=mint]{--film:#94f1cb}
 [data-sk-film=white]{--film:#f5f0eb}
 [data-sk-film] .sk-film-window{position:relative;width:100%;height:calc(39cqw + 42px);cursor:grab;touch-action:pan-y pinch-zoom;overflow:hidden;border-radius:3px;background:linear-gradient(110deg,#191919,#363331 25%,#111 75%,#363536);box-shadow:0 2px 1px #0008,0 9px 12px #0003}
 [data-sk-film] .sk-film-window:before,[data-sk-film] .sk-film-window:after{content:"";position:absolute;top:5px;inset-inline:2px;height:9px;background:repeating-linear-gradient(90deg,transparent 0 5px,#dcd9cd 5px 12px,transparent 12px 16px);opacity:.95}
 [data-sk-film] .sk-film-window:after{top:auto;bottom:5px}
 [data-sk-film] .sk-film-track{position:absolute;inset:20px 0;transform:translateX(var(--pull,0px));transition:transform .32s cubic-bezier(.2,.85,.35,1.08)}
 [data-sk-film] [data-pressed] .sk-film-track{transition:none;cursor:grabbing}
 [data-sk-film] .sk-film-image{display:block;position:absolute;inset:0 18%;overflow:hidden;border-radius:2px;box-shadow:0 0 0 1px #000;background:#191818;transition:transform .36s cubic-bezier(.22,.94,.22,1),opacity .32s}
 [data-sk-film] .sk-film-window:focus-visible{outline:3px solid #266ed2;outline-offset:4px}
 [data-sk-film] .sk-film-transport{width:84%;margin:auto;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(#111,#353635 14%,#191918 95%);box-shadow:0 4px 0 #070709,0 8px 12px #14141355;border-radius:0 0 12px 12px;padding:0 5px;gap:5px}
 [data-sk-film] .sk-film-transport span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.04em}
 [data-sk-film] button{display:grid;place-items:center;min-width:44px;min-height:44px;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation}
 [data-sk-film] button:active{transform:translateY(2px)}
 [data-sk-film] button:focus-visible{outline-offset:-4px}
 @media(prefers-reduced-motion:reduce){[data-sk-film] .sk-film-window *{transition:none}}
 `}</style>
      <div
        className="sk-film-window"
        tabIndex={count > 1 ? 0 : -1}
        role="group"
        aria-label="Swipe or use arrow keys"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            choose(chosen + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary || count < 2) return;
          press.current = { id: e.pointerId, x: e.clientX };
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.pressed = "";
        }}
        onPointerMove={(e) => {
          if (press.current?.id !== e.pointerId) return;
          const dx = e.clientX - press.current.x;
          const width = e.currentTarget.clientWidth * 0.43;
          track.current?.style.setProperty(
            "--pull",
            Math.max(-width, Math.min(width, dx)) + "px",
          );
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      >
        <div ref={track} className="sk-film-track">
          {(count === 1 ? [0] : [-1, 0, 1]).map((offset) => {
            const i = (chosen + offset + count) % count;
            return (
              <span
                key={count > 2 ? i : offset}
                className="sk-film-image"
                style={{
                  transform: "translateX(" + offset * 105 + "%)",
                  opacity: offset ? 0.57 : 1,
                }}
              >
                <TravelPrint
                  index={i}
                  src={images[i]}
                  alt={offset ? "" : "Frame " + (i + 1)}
                />
              </span>
            );
          })}
        </div>
      </div>
      <div className="sk-film-transport">
        {([-1, 1] as const).map((d) => (
          <React.Fragment key={d}>
            {d === 1 && (
              <span aria-live="polite" aria-atomic="true">
                {label} · {String(chosen + 1).padStart(2, "0")} /{" "}
                {String(count).padStart(2, "0")}
              </span>
            )}
            <button
              type="button"
              disabled={count < 2}
              aria-label={d === 1 ? "Next frame" : "Previous frame"}
              onClick={() => choose(chosen + d)}
            >
              <svg
                width="22"
                height="20"
                viewBox="0 0 22 20"
                aria-hidden="true"
                style={{ transform: d === -1 ? "scaleX(-1)" : undefined }}
              >
                <path fill="currentColor" d="M2 4l9 6-9 6ZM12 4l9 6-9 6Z" />
              </svg>
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
