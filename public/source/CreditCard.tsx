"use client";
import * as React from "react";

export type CreditCardProps = {
  brand?: string;
  displayName?: string;
  imageSrc?: string;
  finish?: "titanium" | "onyx" | "cobalt";
  tilt?: number;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlip?: (flipped: boolean) => void;
};

const engraving = (
  <svg
    className="sk-credit-etch"
    aria-hidden="true"
    viewBox="0 0 400 252"
    fill="none"
    stroke="currentColor"
    strokeWidth=".95"
  >
    {Array.from({ length: 54 }, (_, i) => (
      <ellipse
        key={i}
        cx="305"
        cy="108"
        rx="129"
        ry={41 + i * 0.75}
        transform={"rotate(" + (i * 3.3 + 15) + " 286 115)"}
      />
    ))}
  </svg>
);

export default function CreditCard({
  brand = "Sway",
  displayName = "Alex Morgan",
  imageSrc,
  finish = "titanium",
  tilt = 16,
  flipped,
  defaultFlipped = false,
  onFlip,
}: CreditCardProps) {
  const [local, setLocal] = React.useState(defaultFlipped);
  const reverse = flipped ?? local;
  const contact = React.useRef<{ id: number; x: number; y: number } | null>(
    null,
  );
  const moved = React.useRef(false);

  function orient(e: React.PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary) return;
    const touch = contact.current;
    if (
      touch?.id === e.pointerId &&
      Math.hypot(e.clientX - touch.x, e.clientY - touch.y) > 6
    )
      moved.current = true;
    const el = e.currentTarget,
      b = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - b.x) / b.width)),
      y = Math.max(0, Math.min(1, (e.clientY - b.y) / b.height));
    const depth = Math.max(0, Math.min(24, tilt));
    el.style.setProperty("--sk-x", x * 100 + "%");
    el.style.setProperty("--sk-y", y * 100 + "%");
    el.style.setProperty("--sk-pitch", (0.5 - y) * depth * 1.5 + "deg");
    el.style.setProperty("--sk-yaw", (x - 0.5) * depth * 2 + "deg");
    el.dataset.tracking = "true";
  }
  function rest(e: React.PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary) return;
    const el = e.currentTarget;
    contact.current = null;
    for (const key of ["--sk-x", "--sk-y", "--sk-pitch", "--sk-yaw"])
      el.style.removeProperty(key);
    delete el.dataset.tracking;
  }
  return (
    <>
      <style>{`
      [data-sk-credit] {
        --sk-x:21%;--sk-y:14%;--sk-pitch:0deg;--sk-yaw:0deg;
        --sk-plastic:linear-gradient(118deg,#d5d5d6 0,#fafaf8 25%,#d0d0cf 55%,#a9aaac 80%,#e8e9ea);
        --sk-metal:linear-gradient(119deg,#aaa,#fff 30%,#888 54%,#ececeb 78%,#6e6d6d);
        width:min(368px,96%);position:relative;display:block;container-type:inline-size;
        aspect-ratio:1.586;cursor:pointer;border:0;padding:0;background:none;
        perspective:1050px;color:#18191e;user-select:none;touch-action:pan-y;
        -webkit-tap-highlight-color:transparent;border-radius:5%/8%;
      }
      [data-sk-credit=onyx] {--sk-plastic:linear-gradient(115deg,#46474b,#202127 57%,#111216);color:#fcf9f2}
      [data-sk-credit=cobalt] {--sk-plastic:linear-gradient(148deg,#344eec,#0e2397 71%,#00195c);color:#fff}
      [data-sk-credit]:focus-visible {outline:2px solid #888;outline-offset:8px}
      [data-sk-credit] .sk-credit-track,[data-sk-credit] .sk-credit-flip,[data-sk-credit] .sk-credit-face {
        position:absolute;inset:0;border-radius:inherit;transform-style:preserve-3d
      }
      [data-sk-credit] .sk-credit-track {
        transform:rotateX(var(--sk-pitch)) rotateY(var(--sk-yaw));
        transition:transform .57s cubic-bezier(.16,.94,.27,1.21)
      }
      [data-sk-credit][data-tracking] .sk-credit-track {transition:transform .12s ease-out}
      [data-sk-credit] .sk-credit-flip {transition:transform .67s cubic-bezier(.22,.8,.19,1)}
      [data-sk-credit][aria-pressed=true] .sk-credit-flip {transform:rotateY(180deg)}
      [data-sk-credit] .sk-credit-face {
        overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;
        background:var(--sk-plastic);box-shadow:0 1px 0 #888,0 2px 1px #36363a,0 3cqw 4cqw -1.6cqw #0004,0 8cqw 10cqw -5cqw #0004;
        font:500 4cqw/1 system-ui,sans-serif;text-align:left;isolation:isolate;transform:translateZ(1px);
      }
      [data-sk-credit] .sk-credit-back {transform:rotateY(180deg) translateZ(1px)}
      [data-sk-credit] .sk-credit-face::before,[data-sk-credit] .sk-credit-face::after {
        content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none
      }
      [data-sk-credit] .sk-credit-face::before {
        background:repeating-linear-gradient(93deg,#fff2 0 .3px,#0001 .5px .8px,transparent 1px 1.5px);
        opacity:.55;mix-blend-mode:soft-light
      }
      [data-sk-credit] .sk-credit-face::after {
        background:radial-gradient(ellipse 65% 105% at var(--sk-x) var(--sk-y),#fff6,transparent 68%),
          linear-gradient(118deg,transparent 31%,#5aeeff22 40%,#ffd5fa55 45%,#fff09955 49%,#ffffff30 53%,transparent 65%);
        background-size:100% 100%,215% 100%;background-position:0 0,var(--sk-x) 50%;
        box-shadow:inset 0 0 0 1px #08080822,inset 0 2px 1px #fffd,inset 0 -1px 1px #0002
      }
      [data-sk-credit] .sk-credit-etch,[data-sk-credit] img,[data-sk-credit] .sk-credit-scrim {
        position:absolute;inset:0;width:100%;height:100%;object-fit:cover
      }
      [data-sk-credit] .sk-credit-etch {opacity:.56}
      [data-sk-credit] .sk-credit-scrim {background:linear-gradient(120deg,#000b,transparent 60%),linear-gradient(transparent 40%,#000a)}
      [data-sk-credit] .sk-credit-front[data-art] {color:white}
      [data-sk-credit] .sk-credit-brand,[data-sk-credit] .sk-credit-name {
        position:absolute;left:6.5%;max-width:73%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden
      }
      [data-sk-credit] .sk-credit-brand {top:10%;font-size:8.6cqw;font-weight:640;letter-spacing:-.066em;padding-bottom:.14em}
      [data-sk-credit] .sk-credit-name {
        bottom:11%;font:600 3.85cqw/1.2 ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase
      }
      [data-sk-credit] .sk-credit-chip {
        position:absolute;left:6.5%;top:41%;width:14%;aspect-ratio:1.27;border-radius:15%;
        background:var(--sk-metal);box-shadow:0 -1px 1px #0007,0 1px 1px #fff8
      }
      [data-sk-credit] .sk-credit-chip svg {width:100%;height:100%;display:block}
      [data-sk-credit] .sk-credit-signal {position:absolute;left:22.8%;top:44.5%;width:6.6%}
      [data-sk-credit] .sk-credit-seal {
        position:absolute;bottom:10%;right:6%;width:10%;aspect-ratio:1;border-radius:50%;
        background:conic-gradient(from 45deg,#b6b7fa,#edf7fb,#a7cbe6,#b7ffd7,#ffe0bd,#f8cbff,#b6b7fa);
        background-size:170% 170%;background-position:var(--sk-x) var(--sk-y);
        box-shadow:inset 0 0 0 1px #1112,inset 0 1px 1px #fff8,0 0 0 1px #fff3
      }
      [data-sk-credit] .sk-credit-seal::before {
        content:"";position:absolute;inset:17%;border-radius:50%;background:repeating-radial-gradient(circle,#12131a88 0 .9px,transparent 1px 2.3px)
      }
      [data-sk-credit] .sk-credit-stripe {
        position:absolute;inset:12% 0 auto;height:24%;background:linear-gradient(#202023,#0e0f12);box-shadow:0 1px 0 #fff3
      }
      [data-sk-credit] .sk-credit-back .sk-credit-brand {top:48%;font-size:6cqw}
      [data-sk-credit] .sk-credit-back .sk-credit-name {font-size:3.25cqw}
      @media(prefers-reduced-motion:reduce){
        [data-sk-credit] .sk-credit-track,[data-sk-credit][data-tracking] .sk-credit-track {transform:none;transition:none}
        [data-sk-credit] .sk-credit-flip {transition:none}
      }
    `}</style>
      <button
        type="button"
        data-sk-credit={finish}
        aria-pressed={reverse}
        aria-label={
          "Flip " +
          (brand || "Sway") +
          " card" +
          (displayName ? " for " + displayName : "")
        }
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          moved.current = false;
          contact.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
          orient(e);
        }}
        onPointerMove={orient}
        onPointerLeave={rest}
        onPointerCancel={rest}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") rest(e);
          else contact.current = null;
        }}
        onClick={(e) => {
          if (e.detail && moved.current) {
            moved.current = false;
            return;
          }
          if (flipped === undefined) setLocal(!reverse);
          onFlip?.(!reverse);
        }}
      >
        <span className="sk-credit-track" aria-hidden="true">
          <span className="sk-credit-flip">
            <span
              className="sk-credit-face sk-credit-front"
              data-art={imageSrc ? "true" : undefined}
            >
              {imageSrc ? (
                <>
                  <img src={imageSrc} alt="" draggable={false} />
                  <span className="sk-credit-scrim" />
                </>
              ) : (
                engraving
              )}
              <span className="sk-credit-brand">{brand || "Sway"}</span>
              <span className="sk-credit-chip">
                <svg
                  viewBox="0 0 56 44"
                  fill="none"
                  stroke="#373734"
                  strokeWidth="1.15"
                >
                  <rect x="18" y="9" width="20" height="26" rx="5" />
                  <path d="M0 12h18M0 22h18M0 32h18m20 0h18M38 22h18M38 12h18M20 10L11 0m25 10 9-10M20 34l-9 10m25-10 9 10" />
                </svg>
              </span>
              <svg
                viewBox="0 0 24 28"
                className="sk-credit-signal"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M3 10q3 4 0 8M7 7q5 7 0 14M11 4q7 10 0 20M15 1q9 13 0 26" />
              </svg>
              <span className="sk-credit-name">{displayName}</span>
              <span className="sk-credit-seal" />
            </span>
            <span className="sk-credit-face sk-credit-back">
              <span className="sk-credit-stripe" />
              <span className="sk-credit-brand">{brand || "Sway"}</span>
              <span className="sk-credit-name">Design sample · Not valid</span>
              <span className="sk-credit-seal" />
            </span>
          </span>
        </span>
      </button>
    </>
  );
}
