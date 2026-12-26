"use client";
import * as React from "react";
import {
  Housing,
  limitValue,
  useSetting,
  Glyph,
  listText,
} from "../lib/pocket-controls";

export type ParcelRouteProps = {
  label?: string;
  options?: string;
  current?: number;
  finish?:
    | "olive"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onStopChange?: (value: number) => void;
  value?: number;
};
export default function ParcelRoute({
  label = "Order 183",
  options = "Packed,In transit,Local hub,Delivered",
  current = 2,
  finish = "olive",
  onStopChange,
  value,
}: ParcelRouteProps) {
  const stops = listText(options).slice(0, 4);
  if (!stops.length) stops.push("Origin");
  const index = Math.round(limitValue(current - 1, 0, stops.length - 1));
  const [selected, change] = useSetting(value, index, onStopChange),
    active = Math.round(limitValue(selected, 0, stops.length - 1));
  return (
    <Housing
      finish={finish}
      name="parcel-route"
      css={`
        [data-parcel-route] .pt-hull {
          padding: 17px;
          background:
            repeating-linear-gradient(
              45deg,
              #28210007 0 1px,
              transparent 1px 4px
            ),
            linear-gradient(145deg, #f6deb1, #d1ac76);
          border-radius: 8px;
        }
        [data-parcel-route] .pt-mono {
          font-size: 10px;
          color: #563b1c;
        }
        [data-parcel-route] .route {
          margin: 37px 20px;
          position: relative;
          background: #937751;
          height: 7px;
          box-shadow:
            0 1px 2px #30241cc4 inset,
            0 1px 0 #fff9;
        }
        [data-parcel-route] .route > span {
          display: block;
          height: 100%;
          background: var(--base);
        }
        [data-parcel-route] button {
          position: absolute;
          top: -19px;
          margin-left: -22px;
          width: 44px;
        }
        [data-parcel-route] button b {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--paper);
          box-shadow: var(--shade);
          transition: translate 0.2s;
        }
        [data-parcel-route] b[data-done="true"] {
          color: white;
          background: var(--shell);
        }
        [data-parcel-route] [aria-pressed="true"] b {
          outline: 2px solid var(--deep);
          outline-offset: 4px;
          translate: 0 -3px;
        }
        [data-parcel-route] output {
          background: #fff9e8;
          border-radius: 4px;
          padding: 11px;
          border: 1px dashed #6e523a78;
        }
        [data-parcel-route] small {
          font-size: 11px;
        }
      `}
    >
      <section className="pt-hull">
        <div className="pt-row">
          <b className="pt-clip">{label}</b>
          <span className="pt-mono pt-clip">{stops[index]}</span>
        </div>
        <div className="route">
          <span
            style={{
              width: (index / Math.max(stops.length - 1, 1)) * 100 + "%",
            }}
          />
          {stops.map((s, i) => (
            <button
              type="button"
              key={i}
              aria-label={s}
              aria-current={i === index ? "step" : undefined}
              aria-pressed={i === active}
              onClick={() => change(i)}
              style={{ left: (i / Math.max(stops.length - 1, 1)) * 100 + "%" }}
            >
              <b data-done={i <= index}>
                {i < index ? <Glyph d="M4 13l5 5L20 6" size={14} /> : i + 1}
              </b>
            </button>
          ))}
        </div>
        <output className="pt-row">
          <strong className="pt-clip">{stops[active]}</strong>
          <small>
            {active === index
              ? "Current"
              : active > index
                ? "Expected"
                : "Complete"}
          </small>
        </output>
      </section>
    </Housing>
  );
}
