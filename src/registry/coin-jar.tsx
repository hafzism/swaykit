"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  ticks,
  FolioStep,
} from "../lib/folio";

export type CoinJarProps = FolioProps<number> & { denomination?: number };
export default function CoinJar(props: CoinJarProps) {
  const {
    label = "Trip fund",
    finish = "pine",
    disabled,
    denomination = 5,
  } = props;
  const [entry, update, field] = useFolio(props, 9);
  const n = clampTo(entry, 20, 0);

  return (
    <Folio
      kind="coin-jar"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .jar {
          position: relative;
          background: linear-gradient(90deg, #fff7, #fff2, #fff8);
          border: 3px solid #ffffffb0;
          border-radius: 32px 32px 21px 21px;
          width: 135px;
          height: 133px;
          margin: 25px auto 12px;
          box-shadow:
            0 2px 2px #26211377,
            inset 0 1px 3px #0003,
            0 13px 18px -8px #2225;
        }
        & .jar:before {
          content: "";
          position: absolute;
          width: 82%;
          left: 9%;
          height: 22px;
          background:
            repeating-linear-gradient(
              90deg,
              #0003 0 1px,
              #fff3 1px 2px,
              transparent 2px 4px
            ),
            var(--paint);
          border-radius: 6px;
          top: -18px;
        }
        & i {
          display: grid;
          place-items: center;
          position: absolute;
          border-radius: 50%;
          border: 3px double #a66916;
          background: linear-gradient(140deg, #fff0ae, #fcb739);
          color: #7d5013;
          font: bold 14px serif;
          box-shadow: 1px 3px 2px #5029078a;
          width: 27px;
          height: 27px;
          transition: transform 0.25s;
        }
        & .jar span {
          position: absolute;
          text-align: center;
          background: var(--paint);
          color: white;
          padding: 6px;
          max-width: 93%;
          box-shadow: 0 1px 3px #0004;
          left: 50%;
          top: 25px;
          transform: translateX(-50%) rotate(-5deg);
        }
      `}
    >
      {field}
      <div className="jar">
        {ticks(20).map((i) => (
          <i
            key={i}
            style={{
              bottom: 5 + Math.floor(i / 5) * 22,
              left: 3 + (i % 5) * 24,
              transform:
                i < n
                  ? "rotate(" + (((i * 37) % 90) - 45) + "deg)"
                  : "translateY(-55px) scale(0)",
            }}
          >
            $
          </i>
        ))}
        <span className="f-mono f-cut">{label}</span>
      </div>
      <FolioStep label="coins" max={20} value={n} change={update}>
        <b>
          ${n * denomination} / ${20 * denomination}
        </b>
      </FolioStep>
    </Folio>
  );
}
