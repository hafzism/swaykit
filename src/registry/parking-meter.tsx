"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioStep,
} from "../lib/folio";

export type ParkingMeterProps = FolioProps<number> & { rate?: number };
export default function ParkingMeter(props: ParkingMeterProps) {
  const { label = "Zone A", finish = "ink", disabled, rate = 3 } = props;
  const [entry, update, field] = useFolio(props, 4);
  const n = clampTo(entry, 16, 1);

  return (
    <Folio
      kind="parking-meter"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .meter {
          width: 224px;
          max-width: 100%;
          margin: auto;
          background: linear-gradient(
            100deg,
            #7d7e7c,
            #e6e4d9 23%,
            #bdbcaf 68%,
            #535454
          );
          padding: 10px;
          border-radius: 48% 48% 16px 16px;
          box-shadow: var(--lift);
        }
        & .dial {
          background: #191e21;
          color: white;
          text-align: center;
          border-radius: 48% 48% 12px 12px;
          padding: 12px;
          height: 130px;
          position: relative;
        }
        & .arc {
          width: 140px;
          max-width: 100%;
          height: 68px;
          margin: auto;
          border-radius: 140px 140px 0 0;
          background: repeating-conic-gradient(
            from -90deg at center bottom,
            #fcfcfc 0 1deg,
            transparent 1deg 11.25deg
          );
          overflow: hidden;
        }
        & .needle {
          height: 64px;
          width: 3px;
          background: var(--fl);
          margin: auto;
          transform-origin: bottom;
          transition: transform 0.28s;
        }
        & .dial span {
          display: block;
          background: #cfd7bc;
          color: #26352b;
          padding: 5px;
          margin: auto;
          border-radius: 4px;
          font: 700 17px monospace;
        }
        & .f-row {
          padding: 7px 0;
        }
      `}
    >
      {field}
      <div className="meter">
        <div className="dial">
          <div className="arc">
            <div
              className="needle"
              style={{ transform: "rotate(" + (n * 11.25 - 90) + "deg)" }}
            />
          </div>
          <span>{n * 15} min</span>
        </div>
        <FolioStep label="time" value={n} min={1} max={16} change={update}>
          <span className="f-mono f-cut">{label}</span>
          <b>${((n * rate) / 4).toFixed(2)}</b>
        </FolioStep>
      </div>
    </Folio>
  );
}
