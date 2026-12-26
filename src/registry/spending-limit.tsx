"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo } from "../lib/folio";

export type SpendingLimitProps = FolioProps<number> & { spent?: number };
export default function SpendingLimit(props: SpendingLimitProps) {
  const {
    label = "Daily limit",
    finish = "cobalt",
    disabled,
    spent = 157,
  } = props;
  const [entry, update, field] = useFolio(props, 240);
  const n = clampTo(entry, 500, 0);

  return (
    <Folio
      kind="spending-limit"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .wallet {
          color: white;
          border-radius: 17px;
          background:
            repeating-linear-gradient(74deg, #fff1 0 1px, transparent 1px 4px),
            var(--paint);
          box-shadow: var(--lift);
          padding: 18px 16px 8px;
          outline: 1px dashed #fff6;
          outline-offset: -6px;
        }
        & .chip {
          width: 32px;
          height: 26px;
          border-radius: 7px;
          background: linear-gradient(35deg, #b28545, #ffe398, #9b6d35);
          border: 3px double #8b6527;
        }
        & .progress {
          background: #0004;
          height: 13px;
          border-radius: 15px;
          overflow: hidden;
          box-shadow: inset 0 1px 3px #0004;
          margin: 14px 0;
        }
        & .progress span {
          display: block;
          height: 100%;
          transition: width 0.2s;
        }
        & input {
          accent-color: white;
        }
      `}
    >
      {field}
      <div className="wallet">
        <div className="f-row">
          <div className="f-mono f-cut">{label}</div>
          <span className="chip" />
        </div>
        <div className="f-large">${n}</div>
        <div className="progress">
          <span
            style={{
              background: spent > n ? "#ff967b" : "#b0ffbf",
              width: Math.min(100, (spent / Math.max(n, 1)) * 100) + "%",
            }}
          />
        </div>
        <div className="f-row f-mono">
          <span>${spent} spent</span>
          <output>
            ${Math.abs(n - spent)} {n >= spent ? "left" : "over"}
          </output>
        </div>
        <input
          type="range"
          value={n}
          min="0"
          max="500"
          step="5"
          aria-label={label}
          onChange={(e) => update(+e.target.value)}
        />
      </div>
    </Folio>
  );
}
