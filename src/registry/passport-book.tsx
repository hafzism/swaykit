"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type PassportBookProps = FolioProps<number> & { cities?: string };
export default function PassportBook(props: PassportBookProps) {
  const {
    label = "Travel journal",
    finish = "plum",
    disabled,
    cities = "Osaka,Paris,Lima,Delhi",
  } = props;
  const [entry, update, field] = useFolio(props, 5);
  const n = clampTo(entry, 15, 0);

  return (
    <Folio
      kind="passport-book"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .cover {
          padding: 12px;
          background:
            repeating-linear-gradient(63deg, #0001 0 1px, transparent 1px 4px),
            var(--paint);
        }
        & .pages {
          margin-top: 10px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          box-shadow:
            0 4px #d5c39c,
            0 6px 9px #0009;
          background: linear-gradient(
            90deg,
            #fff4d8,
            #fff8ea 40%,
            #c7b693 50%,
            #eaddc0 53%,
            #fff4d8
          );
          border-radius: 8px;
        }
        & .pages button {
          height: 72px;
          padding: 5px;
          color: #756449;
        }
        & .pages span {
          padding: 8px 4px;
          max-width: 100%;
          border-radius: 6px;
          border: 1px dashed #827653;
          transition: transform 0.16s;
        }
        & .pages [aria-pressed="true"] span {
          border: 4px double currentColor;
          color: #ba3120;
          transform: rotate(-11deg);
          font-size: 13px;
        }
        & .pages button:nth-child(3n + 2)[aria-pressed="true"] span {
          color: #2547aa;
          border-radius: 50%;
          transform: rotate(9deg);
        }
      `}
    >
      {field}
      <div className="f-matte cover">
        <div className="f-mono f-row">
          <span className="f-cut">{label}</span>
          <span>{n.toString(2).split("1").length - 1}/4</span>
        </div>
        <div className="pages">
          {ticks(4).map((i) => (
            <button
              type="button"
              key={i}
              onClick={() => update(n ^ (1 << i))}
              aria-pressed={!!(n & (1 << i))}
            >
              <span className="f-mono f-cut">
                {cities.split(",")[i] || "City " + (i + 1)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Folio>
  );
}
