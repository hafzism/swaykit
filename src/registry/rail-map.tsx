"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type RailMapProps = FolioProps<number> & {
  names?: string;
  interval?: number;
};
export default function RailMap(props: RailMapProps) {
  const {
    label = "North line",
    finish = "pine",
    disabled,
    names = "Park,Museum,Forum,Central,Port",
    interval = 4,
  } = props;
  const [entry, update, field] = useFolio(props, 3);
  const n = clampTo(entry, 4, 0);
  const stops = ticks(5).map(
    (i) => names.split(",")[i]?.trim() || "Stop " + (i + 1),
  );
  return (
    <Folio
      kind="rail-map"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .track {
          position: relative;
          background:
            repeating-linear-gradient(
              45deg,
              #07191106 0 2px,
              transparent 2px 10px
            ),
            #f7f4e7;
          height: 112px;
          margin: 10px -5px;
          border-radius: 9px;
          border: 1px solid #aaa;
        }
        & .track svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        & .track button {
          position: absolute;
          width: 19%;
          height: 46px;
          padding: 0;
          margin-top: -23px;
          margin-left: -9.5%;
        }
        & .station {
          display: grid;
          place-items: center;
          width: 23px;
          height: 23px;
          background: white;
          box-shadow: 0 1px 3px #0007;
          border-radius: 100%;
          border: 3px solid var(--fl);
          font: var(--mono-f);
        }
        & button[aria-pressed="true"] .station {
          background: var(--fd);
          color: white;
          transform: scale(1.24);
          outline: 3px solid white;
        }
      `}
    >
      {field}
      <div className="f-paper">
        <div className="f-mono f-cut">{label}</div>
        <div className="track">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 12 H48 L79 88 H100 M32 0 V100"
              stroke="#d5ba89"
              fill="none"
              strokeWidth="3"
            />
            <path
              d="M0 74H30L50 28H70L90 60H100"
              stroke="var(--fl)"
              fill="none"
              strokeWidth="4"
            />
          </svg>
          {stops.map((s, i) => (
            <button
              type="button"
              key={i}
              aria-label={s}
              aria-pressed={i === n}
              onClick={() => update(i)}
              style={{
                top: [74, 74, 28, 28, 60][i] + "%",
                left: 10 + i * 20 + "%",
              }}
            >
              <span className="station">{i + 1}</span>
            </button>
          ))}
        </div>
        <div className="f-row">
          <strong className="f-cut">{stops[n]}</strong>
          <output className="f-mono">{n * interval} min</output>
        </div>
      </div>
    </Folio>
  );
}
