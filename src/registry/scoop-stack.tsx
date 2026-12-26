"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioStep,
} from "../lib/folio";

export type ScoopStackProps = FolioProps<number> & {};
export default function ScoopStack(props: ScoopStackProps) {
  const { label = "Gelato", finish = "plum", disabled } = props;
  const [entry, update, field] = useFolio(props, 2);
  const n = clampTo(entry, 3, 0);

  return (
    <Folio
      kind="scoop-stack"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .plate {
          display: flex;
          gap: 16px;
          align-items: center;
          padding: 14px;
          border: 6px solid white;
          background:
            repeating-linear-gradient(
              90deg,
              #fff5 0 15px,
              transparent 15px 30px
            ),
            var(--ft);
          box-shadow: var(--lift);
          border-radius: 10px;
        }
        & .tower {
          width: 45%;
          height: 179px;
          position: relative;
          filter: drop-shadow(0 4px 3px #4223);
        }
        & .cone {
          position: absolute;
          width: 74px;
          height: 87px;
          bottom: 0;
          left: 50%;
          margin-left: -37px;
          background:
            repeating-linear-gradient(
              38deg,
              transparent 0 8px,
              #9f591666 8px 10px
            ),
            repeating-linear-gradient(
              -38deg,
              transparent 0 8px,
              #f5bd6d 8px 10px
            ),
            #dd923b;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
        }
        & i {
          position: absolute;
          left: 50%;
          margin-left: -41px;
          border-radius: 50% 50% 32% 32%;
          box-shadow:
            inset 0 -12px 17px #5c231850,
            inset 0 6px 7px #fff8,
            0 5px 4px #46231780;
          width: 82px;
          height: 53px;
          transition: transform 0.27s;
        }
        & .counter {
          flex: 1;
          text-align: center;
        }
        & .title {
          font:
            italic 24px Georgia,
            serif;
          color: var(--fd);
          margin: 10px 0;
        }
        & .f-row {
          margin-top: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }
        & .f-key {
          flex: 1;
        }
      `}
    >
      {field}
      <div className="plate">
        <div className="tower">
          <span className="cone" />
          {["#edc792", "#fd99b7", "#b8db8b"].map((c, i) => (
            <i
              key={i}
              style={{
                bottom: 74 + i * 26,
                background: c,
                transform: n > i ? "scale(1)" : "translateY(-14px) scale(0)",
              }}
            />
          ))}
        </div>
        <div className="counter">
          <div className="title f-cut">{label}</div>
          <span className="f-mono">{n} / 3</span>
          <FolioStep label="scoops" value={n} max={3} change={update}>
            <span />
          </FolioStep>
        </div>
      </div>
    </Folio>
  );
}
