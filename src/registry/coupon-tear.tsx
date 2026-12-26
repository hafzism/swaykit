"use client";
import * as React from "react";
import { Housing, limitValue } from "../lib/pocket-controls";

export type CouponTearProps = {
  label?: string;
  offer?: string;
  code?: string;
  finish?:
    | "cobalt"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "plum"
    | "brass";
  onReveal?: (code: string) => void;
};
export default function CouponTear({
  label = "Studio pass",
  offer = "20% off",
  code = "STUDIO20",
  finish = "cobalt",
  onReveal,
}: CouponTearProps) {
  const [used, tear] = React.useState(false),
    [lift, set] = React.useState(0);
  const dragged = React.useRef(false);
  const start = React.useRef<number | null>(null);
  function reveal() {
    if (!used) onReveal?.(code);
    tear(!used);
    set(0);
  }
  return (
    <Housing
      finish={finish}
      name="coupon-tear"
      css={`
        [data-coupon-tear] .coupon {
          display: grid;
          grid-template-columns: 1fr 23%;
          filter: drop-shadow(0 2px 1px #201e1570)
            drop-shadow(0 10px 8px #15121b40);
          transform: rotate(-3deg);
        }
        [data-coupon-tear] .paper {
          padding: 18px 14px;
          border-radius: 10px;
          background:
            repeating-linear-gradient(
              0deg,
              #88480006 0 1px,
              transparent 1px 3px
            ),
            #fff9e9;
          border-right: 2px dashed #d3cbb3;
        }
        [data-coupon-tear] strong {
          display: block;
          color: var(--base);
          font: 800 clamp(21px, 10cqw, 32px)/1.1 Georgia;
          letter-spacing: -0.04em;
          margin: 10px auto;
        }
        [data-coupon-tear] output {
          display: block;
          font: 700 14px monospace;
          letter-spacing: 0.09em;
          border-top: 1px solid #0002;
          padding-top: 10px;
        }
        [data-coupon-tear] button {
          background: var(--shell);
          border-radius: 10px;
          touch-action: none;
          transform-origin: top left;
          color: white;
        }
        [data-coupon-tear] button[aria-pressed="true"] {
          animation: ptTear 0.5s ease;
        }
        [data-coupon-tear] button span {
          writing-mode: vertical-rl;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font: var(--type);
        }
        @keyframes ptTear {
          45% {
            transform: translate(14%, -20%) rotate(20deg);
            opacity: 0;
          }
          55% {
            opacity: 0;
            transform: translateX(-10%);
          }
        }
      `}
    >
      <section className="coupon">
        <div className="paper">
          <div className="pt-mono pt-clip">{label}</div>
          <strong>{offer}</strong>
          <output aria-live="polite">{used ? code : "•••• ••••"}</output>
        </div>
        <button
          type="button"
          aria-label={used ? "Reset coupon" : "Tear coupon"}
          aria-pressed={used}
          style={{
            transform: used
              ? "rotateY(0deg)"
              : "translateX(" + lift / 3 + "px) rotate(" + lift / 4 + "deg)",
          }}
          onPointerDown={(e) => {
            if (e.button === 0) {
              dragged.current = false;
              start.current = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (start.current !== null)
              set(limitValue(e.clientY - start.current, -85, 85));
          }}
          onPointerUp={e => {
            if(start.current !== null && Math.abs(e.clientY - start.current) >= 18) {
              dragged.current = true;
              reveal();
            }
          }}
          onLostPointerCapture={() => {
            start.current = null;
            set(0);
          }}
          onClick={e => {if (!dragged.current || e.detail === 0) reveal()}}
        >
          <span>{used ? "Reset" : "Tear here"}</span>
        </button>
      </section>
    </Housing>
  );
}
