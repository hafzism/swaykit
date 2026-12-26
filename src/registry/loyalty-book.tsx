"use client";
import * as React from "react";
import { Housing, limitValue, useSetting } from "../lib/pocket-controls";

export type LoyaltyBookProps = {
  label?: string;
  defaultValue?: number;
  goal?: number;
  finish?:
    | "cherry"
    | "tangerine"
    | "lagoon"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
  onRedeem?: () => void;
};
export default function LoyaltyBook({
  label = "Corner café",
  defaultValue = 6,
  goal = 10,
  finish = "cherry",
  onValueChange,
  value,
  onRedeem,
}: LoyaltyBookProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange);
  const count = Math.round(limitValue(goal, 3, 12)),
    points = Math.round(limitValue(n, 0, count));
  return (
    <Housing
      finish={finish}
      name="loyalty-book"
      css={`
        [data-loyalty-book] .punch {
          border-radius: 10px;
          padding: 14px 14px 0;
          background:
            repeating-linear-gradient(
              45deg,
              #ffffff06 0 1px,
              transparent 1px 3px
            ),
            var(--shell);
          color: #fff;
          box-shadow: var(--edge);
        }
        [data-loyalty-book] strong {
          font: italic 700 21px Georgia;
          letter-spacing: -0.04em;
        }
        [data-loyalty-book] .slots {
          display: grid;
          width: 100%;
          background: #f9f1db;
          gap: 5px;
          padding: 11px 7px;
          border-radius: 5px;
          margin-top: 10px;
          box-shadow: inset 0 1px 5px #321d1077;
        }
        [data-loyalty-book] .slots span {
          display: grid;
          place-items: center;
          width: min(100%, 37px);
          aspect-ratio: 1;
          border: 1px dashed #88644688;
          color: #a58e79;
          font: 12px Georgia;
          border-radius: 50%;
        }
        [data-loyalty-book] .slots b {
          color: var(--base);
          border: 2px solid;
          display: grid;
          place-items: center;
          border-radius: 50%;
          width: 100%;
          height: 100%;
          font: 800 clamp(14px, 8cqw, 23px)/1 system-ui;
          transform: rotate(-18deg);
          animation: pocketStamp 0.28s;
        }
        [data-loyalty-book] .pt-row button {
          font-size: 12px;
          min-width: 44px;
        }
        @keyframes pocketStamp {
          from {
            transform: scale(1.8) rotate(45deg);
            opacity: 0;
          }
        }
      `}
    >
      <div className="punch">
        <div className="pt-row">
          <strong className="pt-clip">{label}</strong>
          <output className="pt-mono">
            {points}/{count}
          </output>
        </div>
        <button
          type="button"
          className="slots"
          style={{
            gridTemplateColumns:
              "repeat(" + (count <= 6 ? count : Math.ceil(count / 2)) + ",1fr)",
          }}
          aria-label={points >= count ? "Redeem reward" : "Add stamp"}
          onClick={() => {
            if (points >= count) onRedeem?.();
            set((points + 1) % (count + 1));
          }}
        >
          {Array.from({ length: count }, (_, i) => (
            <span key={i}>{i < points ? <b>✶</b> : i + 1}</span>
          ))}
        </button>
        <div className="pt-row">
          <span className="pt-mono">
            {points >= count ? "Tap to redeem" : "Tap to stamp"}
          </span>
          <button
            type="button"
            disabled={!points}
            onClick={() => set(points - 1)}
          >
            Undo
          </button>
        </div>
      </div>
    </Housing>
  );
}
