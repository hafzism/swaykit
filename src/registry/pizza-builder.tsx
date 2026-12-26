"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type PizzaBuilderProps = FolioProps<number> & {};
export default function PizzaBuilder(props: PizzaBuilderProps) {
  const { label = "Margherita", finish = "poppy", disabled } = props;
  const [entry, update, field] = useFolio(props, 5);
  const n = clampTo(entry, 7, 0);

  return (
    <Folio
      kind="pizza-builder"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .pie {
          margin: auto;
          width: 138px;
          height: 138px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse at 50%,
            #ffd883 0 56%,
            #ed9b3a 60%,
            #b63415 62% 63%,
            #fabe67 65%,
            #9c470f 72%
          );
          position: relative;
          box-shadow:
            inset 0 -3px 5px #6b270a77,
            0 5px 9px #6a250970;
        }
        & i {
          position: absolute;
          display: block;
          box-shadow: 0 2px 3px #74270267;
          transition: transform 0.3s;
        }
        & .f-mono {
          margin: 6px auto 0;
          text-align: center;
        }
      `}
    >
      {field}
      <div className="pie" aria-hidden="true">
        {ticks(36).map((i) => {
          const k = i % 3,
            a = i * 2.4,
            r = Math.sqrt(i + 1) * 8.1;
          return (
            <i
              key={i}
              style={{
                left: 61 + Math.cos(a) * r,
                top: 61 + Math.sin(a) * r,
                transform:
                  "rotate(" +
                  i * 73 +
                  "deg) scale(" +
                  (n & (1 << k) ? 1 : 0) +
                  ")",
                width: [19, 15, 12][k],
                height: [19, 10, 12][k],
                background: [
                  "radial-gradient(#f4b067 0 1px,#b83811 2px) 0 0/6px 6px",
                  "linear-gradient(45deg,#38641d,#82aa29)",
                  "transparent",
                ][k],
                borderRadius: k === 1 ? "99px 0" : "50%",
                border: k === 2 ? "4px solid #413032" : "none",
              }}
            />
          );
        })}
      </div>
      <div className="f-mono f-cut">{label}</div>
      <div className="f-pick">
        {["Salami", "Basil", "Olives"].map((t, k) => (
          <button
            type="button"
            key={k}
            aria-pressed={!!(n & (1 << k))}
            className="f-key"
            onClick={() => update(n ^ (1 << k))}
          >
            {t}
          </button>
        ))}
      </div>
    </Folio>
  );
}
