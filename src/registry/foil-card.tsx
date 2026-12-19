"use client";
import * as React from "react";

export type FoilCardProps = {
  imageSrc?: string;
  title?: string;
  serial?: string;
  detail?: string;
  finish?: "obsidian" | "platinum";
  tilt?: number;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlip?: (back: boolean) => void;
};

export default function FoilCard({
  imageSrc,
  title = "Swaykit",
  serial = "0001  /  2026",
  detail = "Studio access",
  finish = "obsidian",
  tilt = 16,
  flipped,
  defaultFlipped = false,
  onFlip,
}: FoilCardProps) {
  const [internal, setInternal] = React.useState(defaultFlipped);
  const back = flipped ?? internal;
  const origin = React.useRef<{ x: number; y: number; id: number } | null>(
    null,
  );
  const moved = React.useRef(false);
  function light(event: React.PointerEvent<HTMLButtonElement>) {
    const card = event.currentTarget,
      rect = card.getBoundingClientRect();
    const x = Math.min(
        1,
        Math.max(0, (event.clientX - rect.left) / rect.width),
      ),
      y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    card.style.setProperty("--foil-rx", (0.5 - y) * tilt * 1.6 + "deg");
    card.style.setProperty("--foil-ry", (x - 0.5) * tilt * 2 + "deg");
    card.style.setProperty("--foil-light", x * 125 - 15 + "%");
    card.style.setProperty("--foil-y", y * 100 + "%");
    card.dataset.tracking = "true";
  }
  function reset(card: HTMLButtonElement) {
    for (const key of ["rx", "ry", "light", "y"])
      card.style.removeProperty("--foil-" + key);
    delete card.dataset.tracking;
    origin.current = null;
  }
  return (
    <>
      <style>{`
        [data-sk-foil] {
          --foil-rx:0deg; --foil-ry:0deg; --foil-light:24%; --foil-y:10%;
          --foil-ink:#fafaf7; --foil-metal:#151515;
          position:relative; display:block; width:min(100%,340px); padding:0;
          aspect-ratio:1.61; border:0; background:transparent; border-radius:5% / 8%;
          text-align:left; perspective:850px; container-type:inline-size; cursor:pointer;
          color:var(--foil-ink); font-family:Arial,sans-serif; line-height:1;
          user-select:none; touch-action:pan-y; -webkit-tap-highlight-color:transparent;
          -webkit-touch-callout:none
        }
        [data-sk-foil="platinum"] {--foil-ink:#252626;--foil-metal:#c5c6c4}
        [data-sk-foil]:focus-visible {outline:2px solid #888;outline-offset:6px}
        [data-sk-foil] .sk-tilt,[data-sk-foil] .sk-turn,[data-sk-foil] .sk-face {
          position:absolute; inset:0; border-radius:inherit; transform-style:preserve-3d
        }
        [data-sk-foil] .sk-tilt {
          transform:rotateX(var(--foil-rx)) rotateY(var(--foil-ry));
          transition:transform .62s cubic-bezier(.17,.88,.27,1.22)
        }
        [data-sk-foil][data-tracking] .sk-tilt {transition:transform .11s ease-out}
        [data-sk-foil] .sk-turn {transition:transform .68s cubic-bezier(.22,.86,.24,1)}
        [data-sk-foil][aria-pressed=true] .sk-turn {transform:rotateY(180deg)}
        [data-sk-foil] .sk-face {
          transform:translateZ(1px); backface-visibility:hidden; overflow:hidden;
          box-shadow:inset 0 1px 1px #fff7,inset 0 -1px 1px #0008,0 1px 0 #333,0 2px 3px #0004,0 13px 18px -8px #14140d57,0 26px 40px -20px #15130b40;
          background:repeating-linear-gradient(2deg,transparent 0 1px,#ffffff07 1px 2px),
          linear-gradient(125deg,#fff3,transparent 36%,#0001 64%,#fff1),var(--foil-metal)
        }
        [data-sk-foil] .sk-face::after {
          content:"";position:absolute;inset:0;
          background:radial-gradient(ellipse 87% 130% at var(--foil-light) var(--foil-y),#fffcf745,transparent 75%),
          linear-gradient(113deg,transparent calc(var(--foil-light) - 15%),#fff2 var(--foil-light),transparent calc(var(--foil-light) + 14%));
          opacity:.24; transition:opacity .3s;
        }
        [data-sk-foil][data-tracking] .sk-face::after {opacity:.94}
        [data-sk-foil] .sk-face.sk-back {transform:rotateY(180deg) translateZ(1px)}
        [data-sk-foil] .sk-image {position:absolute;inset:0;object-fit:cover;width:100%;height:100%;opacity:.76;mask-image:linear-gradient(to right,#0001,#0009 52%,black);pointer-events:none}
        [data-sk-foil] .sk-etch {position:absolute; width:86%; top:-7%; right:-19%; transform:rotate(-28deg)}
        [data-sk-foil] .sk-brand {position:absolute;top:11%;left:7%;font-size:7.6cqi;letter-spacing:-.065em;font-weight:600;max-width:86%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        [data-sk-foil] .sk-serial {position:absolute;bottom:12%;left:7%;font:500 3.3cqi/1 monospace;letter-spacing:.1em}
        [data-sk-foil] .sk-chip {
          width:12%; height:15%; position:absolute; left:7%; top:40%; border-radius:1.8cqi;
          background:linear-gradient(119deg,#aaa,#fafafa,#aeaeae 62%,#eee);
          box-shadow:inset 0 1px 1px #333b,0 1px #fff4; color:#666
        }
        [data-sk-foil] .sk-back::before {
          content:"";position:absolute;inset:14% 0 auto;height:21%;
          background:repeating-linear-gradient(#171717,#313131 1px,#151515 2px)
        }
        [data-sk-foil] .sk-back .sk-brand {font-size:6cqi;top:52%;font-weight:500;letter-spacing:-.045em}
        @media(prefers-reduced-motion:reduce){
          [data-sk-foil] .sk-tilt {transform:none}
          [data-sk-foil] .sk-turn {transition:none}
        }
      `}</style>
      <button
        type="button"
        data-sk-foil={finish}
        aria-pressed={back}
        aria-label={`Flip ${title} card, ${back ? detail : serial}`}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          origin.current = {
            x: event.clientX,
            y: event.clientY,
            id: event.pointerId,
          };
          moved.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
          light(event);
        }}
        onPointerMove={(event) => {
          if (!event.isPrimary) return;
          const start = origin.current;
          if (
            start &&
            Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6
          )
            moved.current = true;
          light(event);
        }}
        onPointerUp={(e) => {
          if (origin.current?.id === e.pointerId) reset(e.currentTarget);
        }}
        onPointerLeave={(e) => {
          if (!origin.current) reset(e.currentTarget);
        }}
        onPointerCancel={(e) => reset(e.currentTarget)}
        onLostPointerCapture={(e) => reset(e.currentTarget)}
        onClick={(event) => {
          if (!moved.current || event.detail === 0) {
            setInternal(!back);
            onFlip?.(!back);
          }
          moved.current = false;
        }}
      >
        <span className="sk-tilt" aria-hidden="true">
          <span className="sk-turn">
            <span className="sk-face">
              {imageSrc ? (
                <img
                  className="sk-image"
                  alt=""
                  src={imageSrc}
                  draggable={false}
                />
              ) : (
                <svg
                  className="sk-etch"
                  viewBox="-100 -100 200 200"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth=".55"
                >
                  {Array.from({ length: 90 }, (_, i) => (
                    <ellipse
                      key={i}
                      cx="28"
                      rx="64"
                      ry="33"
                      transform={`rotate(${i * 4})`}
                      opacity={0.65 + 0.31 * Math.sin(i * 0.18)}
                    />
                  ))}
                </svg>
              )}
              <span className="sk-brand">{title}</span>
              <svg
                className="sk-chip"
                viewBox="0 0 40 30"
                fill="none"
                stroke="currentColor"
                strokeWidth=".7"
              >
                <path d="M0 9h12l5-9m6 0 5 9h12M0 15h12v6H0m40-6H28v6h12M12 9v6m16 0V9M12 21l5 9m11-9-5 9" />
              </svg>
              <span className="sk-serial">{serial}</span>
            </span>
            <span className="sk-face sk-back">
              <span className="sk-brand">{detail}</span>
              <span className="sk-serial">{serial}</span>
            </span>
          </span>
        </span>
      </button>
    </>
  );
}
