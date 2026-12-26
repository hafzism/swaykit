"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type PaymentFanProps = FolioProps<number> & { methods?: string };
export default function PaymentFan(props: PaymentFanProps) {
  const {
    label = "Pay with",
    finish = "ink",
    disabled,
    methods = "Personal,Studio,Travel",
  } = props;
  const [entry, update, field] = useFolio(props, 1);
  const n = clampTo(entry, 2, 0);

  return (
    <Folio
      kind="payment-fan"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .fan {
          position: relative;
          height: 197px;
          perspective: 650px;
        }
        & button {
          position: absolute;
          left: 9%;
          width: 82%;
          height: 46px;
          border-radius: 12px;
          box-shadow:
            0 1px 0 #fff8 inset,
            0 0 0 1px #2226,
            0 6px 12px #15141860;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          justify-content: space-between;
          padding: 10px 14px;
          color: white;
          transition: transform 0.3s;
          background:
            linear-gradient(145deg, #fff3, transparent 38%), var(--paint);
        }
        & button:last-child {
          height: 96px;
        }
        & button:not(:last-child) .f-mono {
          display: none;
        }
        & button:not(:last-child) .marks {
          display: none;
        }
        & button[aria-pressed="true"] {
          outline: 2px solid white;
        }
        & .marks {
          border: 1px solid #fff5;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          box-shadow:
            0 0 0 5px #fff2,
            0 0 0 12px #fff2;
          position: absolute;
          right: 18%;
          bottom: 10px;
          pointer-events: none;
        }
        & .f-mono {
          text-align: center;
          margin-bottom: 10px;
        }
      `}
    >
      {field}
      <div className="f-mono f-cut">{label}</div>
      <div className="fan">
        {ticks(3).map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === n}
            style={{
              top: i * 47,
              backgroundColor: ["#aa3718", "var(--fd)", "#2b6456"][i],
              backgroundImage: "linear-gradient(120deg,#ffffff28,transparent)",
              transform:
                "rotate(" +
                (i - 1) * 2 +
                "deg) translateX(" +
                (i === n ? 5 : -4) +
                "%)",
            }}
            onClick={() => update(i)}
          >
            <span className="f-row">
              <b className="f-cut">
                {methods.split(",")[i] || "Account " + (i + 1)}
              </b>
              {i === n ? "✓" : "○"}
            </span>
            <span className="marks" />
            <span className="f-mono">•••• {1003 + 2154 * i}</span>
          </button>
        ))}
      </div>
    </Folio>
  );
}
