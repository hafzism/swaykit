"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioRange,
} from "../lib/folio";

export type BaggageScaleProps = FolioProps<number> & { limit?: number };
export default function BaggageScale(props: BaggageScaleProps) {
  const {
    label = "Cabin baggage",
    finish = "ink",
    disabled,
    limit = 10,
  } = props;
  const [entry, update, field] = useFolio(props, 8);
  const n = clampTo(entry, 40, 0);

  return (
    <Folio
      kind="baggage-scale"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .case {
          width: 74%;
          margin: 21px auto 0;
          position: relative;
          padding: 20px 12px;
          height: 96px;
          background:
            repeating-linear-gradient(
              90deg,
              #0002 0 4px,
              #fff3 5px 6px,
              transparent 7px 14px
            ),
            var(--paint);
          color: white;
          border-radius: 18px;
          box-shadow: var(--lift);
        }
        & .case:before {
          content: "";
          position: absolute;
          left: 33%;
          top: -19px;
          width: 34%;
          height: 18px;
          border: 5px solid #343136;
          border-radius: 9px 9px 0 0;
          z-index: -1;
        }
        & .tag {
          background: #fff2ca;
          color: #222;
          padding: 8px 12px;
          display: inline-block;
          max-width: 100%;
          box-shadow: 0 3px 4px #2226;
          transform: rotate(-7deg);
        }
        & .base {
          border-top: 6px solid #8f8f8b;
          position: relative;
          background: linear-gradient(#44474b, #1b1c25);
          border-radius: 10px;
          color: white;
          padding: 7px 14px 1px;
          box-shadow: var(--lift);
        }
        & output {
          background: #c1d3a8;
          color: #1c281b;
          padding: 3px 9px;
          border-radius: 5px;
          font: 700 18px monospace;
          white-space: nowrap;
        }
      `}
    >
      {field}
      <div
        className="case"
        style={{ transform: "translateY(" + n / 10 + "px)" }}
      >
        <div className="tag f-cut f-mono">{label}</div>
      </div>
      <div className="base">
        <div className="f-row">
          <output>{n} kg</output>
          <strong style={{ color: n > limit ? "#ff987b" : "#b0ffa2" }}>
            {n > limit ? "+" + (n - limit) + " kg" : "Limit " + limit + " kg"}
          </strong>
        </div>
        <FolioRange label={label} value={n} change={update} max={40} />
      </div>
    </Folio>
  );
}
