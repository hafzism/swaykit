"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo } from "../lib/folio";

export type MeasuringJugProps = FolioProps<number> & {};
export default function MeasuringJug(props: MeasuringJugProps) {
  const { label = "Milk", finish = "marine", disabled } = props;
  const [entry, update, field] = useFolio(props, 350);
  const n = clampTo(entry, 1000, 0);

  return (
    <Folio
      kind="measuring-jug"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .jug {
          margin: 5px auto 14px;
          position: relative;
          width: 66%;
          height: 135px;
          border: 3px solid #c5e4ef;
          border-top: 2px solid #fff;
          background: #ffffff50;
          border-radius: 4px 4px 22px 22px;
          box-shadow:
            0 1px 0 #38444d70,
            0 15px 14px -10px #182b3960;
        }
        & .jug:before {
          content: "";
          position: absolute;
          left: 100%;
          top: 8%;
          width: 24%;
          height: 65%;
          border: 9px solid #effaff;
          border-left: 0;
          border-radius: 0 25px 25px 0;
          box-shadow: 2px 2px #0003;
        }
        & .fill {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          border-radius: 2px 2px 18px 18px;
          background: linear-gradient(
            90deg,
            var(--fd),
            var(--fl) 50%,
            var(--fd)
          );
          transition: height 0.28s;
        }
        & .measure {
          position: absolute;
          inset: 6px 15% 0 0;
          background: repeating-linear-gradient(
            0deg,
            #333 0 2px,
            transparent 2px 12px
          );
          mask-image: linear-gradient(90deg, black 28%, transparent 28%);
          filter: drop-shadow(0 1px 0 white);
        }
        & .glass {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            #fff5,
            transparent 22% 75%,
            #fff9 83% 88%,
            transparent
          );
          border-radius: inherit;
        }
        & output {
          position: absolute;
          top: 44%;
          left: 33%;
          background: #171a23;
          color: white;
          border-radius: 6px;
          padding: 6px;
        }
        & .name {
          color: #222329;
        }
      `}
    >
      {field}
      <div className="name f-mono f-row">
        <span className="f-cut">{label}</span>
        <span>{(n / 236.588).toFixed(2)} cups</span>
      </div>
      <div className="jug">
        <div className="fill" style={{ height: n / 10 + "%" }} />
        <div className="measure" />
        <div className="glass" />
        <output className="f-mono">{n} ml</output>
      </div>
      <input
        type="range"
        aria-label={label}
        min="0"
        max="1000"
        step="25"
        value={n}
        onChange={(e) => update(Number(e.target.value))}
      />
    </Folio>
  );
}
