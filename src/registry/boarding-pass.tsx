"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo } from "../lib/folio";

export type BoardingPassProps = FolioProps<number> & {
  origin?: string;
  destination?: string;
  gate?: string;
  boarding?: string;
};
export default function BoardingPass(props: BoardingPassProps) {
  const {
    label = "Coastal Air",
    finish = "cobalt",
    disabled,
    origin = "LHR",
    destination = "HND",
    gate = "B8",
    boarding = "18:40",
  } = props;
  const [entry, update, field] = useFolio(props, 0);
  const n = clampTo(entry, 1, 0);

  return (
    <Folio
      kind="boarding-pass"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & {
          perspective: 750px;
        }
        & .ticket {
          padding: 0;
          text-align: left;
          display: block;
          width: 100%;
          background: #fffefa;
          box-shadow: var(--lift);
          border-radius: 15px;
          transition: transform 0.5s;
          transform-style: preserve-3d;
        }
        & .ticket[aria-pressed="true"] {
          transform: rotateY(180deg);
        }
        & .side {
          width: 100%;
          display: block;
          backface-visibility: hidden;
          border-radius: inherit;
          overflow: hidden;
        }
        & .back {
          position: absolute;
          inset: 0;
          background: var(--paint);
          color: white;
          transform: rotateY(180deg);
          padding: 17px;
        }
        & .top {
          background: var(--paint);
          padding: 12px 16px;
          color: white;
        }
        & .route {
          font-size: clamp(22px, 11cqw, 35px);
          padding: 20px 16px;
          letter-spacing: -0.065em;
          font-weight: 750;
        }
        & .route i {
          border-top: 1px dashed;
          flex: 1;
          text-align: center;
          line-height: 0;
          font-style: normal;
          font-size: 23px;
          color: var(--fl);
        }
        & .gate {
          padding: 14px;
          border-top: 1px dashed #999;
          background:
            radial-gradient(circle at left top, #a7a8a3 6px, transparent 7px),
            radial-gradient(circle at right top, #a7a8a3 6px, transparent 7px);
        }
        & .stripes {
          display: block;
          min-height: 32px;
          flex: 1;
          background: repeating-linear-gradient(
            90deg,
            #151522 0 2px,
            transparent 2px 6px,
            #151522 6px 7px,
            transparent 7px 9px,
            #151522 9px 13px,
            transparent 13px 15px
          );
        }
        & .back strong {
          display: block;
          font-size: clamp(24px, 12cqw, 36px);
          margin-block: 19px;
        }
      `}
    >
      {field}
      <button
        type="button"
        className="ticket"
        aria-label={label + " · Flip pass"}
        aria-pressed={!!n}
        onClick={() => update(1 - n)}
      >
        <span aria-hidden={!!n} className="side">
          <span className="top f-row f-mono">
            <span className="f-cut">{label}</span>↻
          </span>
          <span className="route f-row">
            <span className="f-cut">{origin}</span>
            <i>✈</i>
            <span className="f-cut">{destination}</span>
          </span>
          <span className="f-row gate f-mono">
            <span className="stripes" />
            <span className="f-cut">Gate {gate}</span>
          </span>
        </span>
        <span className="side back" aria-hidden={!n}>
          <span className="f-mono">Boarding · {gate}</span>
          <strong className="f-cut">{boarding}</strong>
          <span className="f-mono">
            {origin} → {destination}
          </span>
        </span>
      </button>
    </Folio>
  );
}
