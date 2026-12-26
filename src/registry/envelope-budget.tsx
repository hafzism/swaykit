"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioRange,
} from "../lib/folio";

export type EnvelopeBudgetProps = FolioProps<number> & {
  other?: string;
  total?: number;
};
export default function EnvelopeBudget(props: EnvelopeBudgetProps) {
  const {
    label = "Essentials",
    finish = "pine",
    disabled,
    other = "Savings",
    total = 800,
  } = props;
  const [entry, update, field] = useFolio(props, 65);
  const n = clampTo(entry, 100, 0);
  const first = Math.round((total * n) / 100);
  return (
    <Folio
      kind="envelope-budget"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .pair {
          display: flex;
          gap: 9px;
        }
        & button {
          flex: 1;
          display: block;
          width: 49%;
          height: 142px;
          overflow: hidden;
          padding: 0;
          text-align: center;
          border-radius: 9px;
        }
        & .envelope {
          position: absolute;
          bottom: 0;
          left: 1px;
          right: 1px;
          background: linear-gradient(32deg, #e6b870 50%, #fff1ba 51%);
          box-shadow: inset 0 1px 2px #0005;
          padding: 27px 5px 9px;
          clip-path: polygon(0 0, 50% 23%, 100% 0, 100% 100%, 0 100%);
          color: #442e15;
        }
        & .bill {
          position: absolute;
          left: 9%;
          width: 82%;
          height: 106px;
          background: var(--paint);
          color: white;
          border: 5px double var(--ft);
          border-radius: 5px;
          transition: transform 0.3s;
          box-shadow: 0 0 0 1px #0004;
          padding-top: 7px;
        }
        & .f-large {
          font-size: clamp(16px, 8cqw, 24px);
        }
      `}
    >
      {field}
      <div className="pair">
        {[n, 100 - n].map((v, i) => (
          <button
            key={i}
            type="button"
            aria-label={"Add to " + (i ? other : label)}
            onClick={() => update(clampTo(n + (i ? -5 : 5), 100))}
          >
            <span
              className="bill"
              style={{
                top: 4,
                transform: "translateY(" + (100 - v) * 0.51 + "px)",
              }}
            >
              {v}%
            </span>
            <span className="envelope">
              <span className="f-cut f-mono">{i ? other : label}</span>
              <b className="f-large">${i ? total - first : first}</b>
            </span>
          </button>
        ))}
      </div>
      <FolioRange label={label} value={n} change={update} />
    </Folio>
  );
}
