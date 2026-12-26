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

export type FlightPathProps = FolioProps<number> & { distance?: number };
export default function FlightPath(props: FlightPathProps) {
  const {
    label = "Atlantic",
    finish = "marine",
    disabled,
    distance = 5600,
  } = props;
  const [entry, update, field] = useFolio(props, 38);
  const n = clampTo(entry, 100, 0);
  const t = n / 100;
  return (
    <Folio
      kind="flight-path"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .globe {
          background:
            radial-gradient(ellipse at 28% 7%, #fff2, transparent 68%),
            var(--paint);
          overflow: hidden;
          padding-bottom: 6px;
        }
        & svg {
          display: block;
          width: 100%;
          height: 111px;
        }
        & input {
          accent-color: #ffbf5a;
        }
      `}
    >
      {field}
      <div className="globe f-matte">
        <div className="f-row f-mono">
          <span className="f-cut">{label}</span>
          <output>{Math.round((n * distance) / 100)} km</output>
        </div>
        <svg viewBox="0 0 250 108" aria-hidden="true">
          <g fill="#aedac9" opacity=".5">
            <path d="M0 5L68 1 86 10 53 34 53 51 25 68 24 89 0 66ZM245 4L214 2 185 31 208 51 183 62 191 81 211 82 221 108H250ZM102 0L138 5 117 29 101 20Z" />
          </g>
          <g stroke="#fff3">
            {ticks(7).map((i) => (
              <path
                key={i}
                fill="none"
                d={"M0 " + i * 18 + "H250 M" + i * 42 + " 0v108"}
              />
            ))}
          </g>
          <path
            d="M23 80 Q125 -30 227 80"
            stroke="white"
            strokeWidth="2"
            strokeDasharray="5 3"
            fill="none"
          />
          <path
            d="M23 80 Q125 -30 227 80"
            stroke="#ffcc54"
            strokeWidth="4"
            fill="none"
            pathLength="100"
            strokeDasharray={n + " 101"}
          />
          <g fill="white">
            <circle cx="23" cy="80" r="5" />
            <circle cx="227" cy="80" r="5" />
            <path
              transform={
                "translate(" +
                (23 + 204 * t) +
                " " +
                (80 - 220 * t * (1 - t)) +
                ") rotate(" +
                (Math.atan((440 * t - 220) / 204) * 180) / Math.PI +
                ")"
              }
              d="M15 0Q12 -3 4 -3L-5 -15H-8L-5 -3H-11L-14 -7H-16L-15 0L-16 7H-14L-11 3H-5L-8 15H-5L4 3Q13 3 15 0"
            />
          </g>
        </svg>
        <div className="f-row">
          <FolioRange label={label} value={n} change={update} />
          <b>{n}%</b>
        </div>
      </div>
    </Folio>
  );
}
