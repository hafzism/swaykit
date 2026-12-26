"use client";
import * as React from "react";
import { Housing, limitValue, useSetting } from "../lib/pocket-controls";

export type PricePlanProps = {
  label?: string;
  monthly?: number;
  saving?: number;
  annual?: boolean;
  finish?:
    | "ink"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "cobalt"
    | "plum"
    | "brass";
  onPeriodChange?: (annual: boolean) => void;
  yearly?: boolean;
};
export default function PricePlan({
  label = "Workbench",
  monthly = 16,
  saving = 25,
  annual = false,
  finish = "ink",
  onPeriodChange,
  yearly,
}: PricePlanProps) {
  const [year, set] = useSetting(yearly, annual, onPeriodChange);
  const cost = limitValue(monthly, 0, 100000),
    rebate = limitValue(saving);
  return (
    <Housing
      finish={finish}
      name="price-plan"
      css={`
        [data-price-plan] .pt-hull {
          padding: 19px 16px 15px;
          border: 1px solid white;
        }
        [data-price-plan] .pt-mono {
          background: var(--base);
          padding: 5px 7px;
          border-radius: 4px;
          color: white;
        }
        [data-price-plan] output {
          margin: 13px 0 17px;
          gap: 3px;
          align-items: baseline;
        }
        [data-price-plan] strong {
          font: 750 clamp(22px, 11cqw, 36px) system-ui;
          letter-spacing: -0.07em;
          animation: ptCount 0.28s;
        }
        [data-price-plan] small {
          color: #4d4b48;
          white-space: nowrap;
        }
        [data-price-plan] button {
          background: #242326;
          position: relative;
          border-radius: 11px;
          width: 100%;
          grid-template-columns: 1fr 1fr;
          height: 52px;
          color: #deddd8;
          box-shadow:
            0 3px 4px #000b inset,
            0 1px white;
        }
        [data-price-plan] button:before {
          content: "";
          position: absolute;
          left: 4px;
          inset-block: 4px;
          width: calc(50% - 4px);
          background: var(--shell);
          border-radius: 9px;
          box-shadow: var(--shade);
          transition: transform 0.32s cubic-bezier(0.24, 0.9, 0.34, 1.1);
        }
        [data-price-plan] button[aria-checked="true"]:before {
          transform: translateX(100%);
        }
        [data-price-plan] button span {
          position: relative;
          color: white;
          font-size: 13px;
        }
        @keyframes ptCount {
          from {
            transform: rotateX(70deg) translateY(-10px);
            opacity: 0.3;
          }
        }
      `}
    >
      <div className="pt-hull">
        <div className="pt-row">
          <b className="pt-clip">{label}</b>
          <span className="pt-mono">Save {rebate}%</span>
        </div>
        <output className="pt-row" aria-live="polite">
          <strong key={String(year)}>
            {"$"}
            {(year ? cost * 12 * (1 - rebate / 100) : cost).toFixed(2)}
          </strong>
          <small>per {year ? "year" : "month"}</small>
        </output>
        <button
          type="button"
          role="switch"
          aria-label="Annual billing"
          aria-checked={year}
          onClick={() => set(!year)}
        >
          <span>Monthly</span>
          <span>Annual</span>
        </button>
      </div>
    </Housing>
  );
}
