"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  ticks,
  FolioRange,
} from "../lib/folio";

export type SpiceScaleProps = FolioProps<number> & {};
export default function SpiceScale(props: SpiceScaleProps) {
  const { label = "Heat level", finish = "poppy", disabled } = props;
  const [entry, update, field] = useFolio(props, 3);
  const n = clampTo(entry, 5, 1);

  return (
    <Folio
      kind="spice-scale"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .chilli {
          border-radius: 19px;
          padding: 15px 15px 7px;
          background: linear-gradient(165deg, #38302c, #100f10);
          color: #fff4e4;
          box-shadow: var(--lift);
        }
        & .peppers {
          display: flex;
          justify-content: space-between;
          margin: 20px 0 8px;
        }
        & button {
          width: 20%;
          height: 70px;
          padding: 0;
          transition: transform 0.2s;
        }
        & button[aria-pressed="true"] {
          transform: translateY(-8px);
        }
        & svg {
          filter: drop-shadow(1px 4px 3px #0009);
          height: 70px;
          max-width: 100%;
        }
        & input {
          accent-color: var(--fl);
        }
      `}
    >
      {field}
      <div className="chilli">
        <div className="f-row">
          <div className="f-mono f-cut">{label}</div>
          <output>{["Mild", "Warm", "Hot", "Extra", "Fiery"][n - 1]}</output>
        </div>
        <div className="peppers">
          {ticks(5).map((i) => (
            <button
              type="button"
              key={i}
              aria-label={"Heat " + (i + 1)}
              aria-pressed={i + 1 === n}
              onClick={() => update(i + 1)}
            >
              <svg
                viewBox="0 0 50 90"
                style={{ opacity: i < n ? 1 : 0.32 }}
                aria-hidden="true"
              >
                <path
                  d="M4 78Q27 63 20 33C17 9 48 10 46 34Q36 75 4 78"
                  fill={
                    i < n
                      ? ["#8cb93d", "#ecb338", "#ef6a2d", "#ec3922", "#bd1c17"][
                          i
                        ]
                      : "gray"
                  }
                />
                <path
                  stroke="#fff9"
                  fill="none"
                  strokeWidth="3"
                  d="M27 29Q31 42 23 55"
                />
                <path
                  fill="#60864b"
                  d="M21 21L31 14 27 4L32 2L36 13 46 22 35 19 29 24 30 19Z"
                />
              </svg>
            </button>
          ))}
        </div>
        <FolioRange label={label} value={n} change={update} min={1} max={5} />
      </div>
    </Folio>
  );
}
