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

export type CoffeeDoseProps = FolioProps<number> & { ratio?: number };
export default function CoffeeDose(props: CoffeeDoseProps) {
  const { label = "Pour over", finish = "ink", disabled, ratio = 16 } = props;
  const [entry, update, field] = useFolio(props, 18);
  const n = clampTo(entry, 60, 5);

  return (
    <Folio
      kind="coffee-dose"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .coffee {
          padding: 14px;
          border-radius: 18px;
          background: var(--paint);
          box-shadow: var(--lift);
          color: white;
        }
        & .cup {
          flex: none;
          width: 105px;
          height: 105px;
          border-radius: 100%;
          box-shadow:
            0 2px 1px 7px #ded5c7,
            0 7px 8px 9px #0006,
            inset 0 0 1px 7px #fff9e9;
          background: radial-gradient(
            ellipse at 40% 60%,
            #e9c699,
            #b87737 55%,
            #4a1d08 59%,
            #301104 64%,
            #ede6d7 65%
          );
          position: relative;
        }
        & .cup:after {
          content: "";
          position: absolute;
          width: 23px;
          height: 15px;
          border-radius: 0 8px 8px 0;
          box-shadow: 1px 2px 3px #0005;
          background: #e9e4d5;
          top: 44px;
          right: -21px;
        }
        & .cup svg {
          width: 100%;
          height: 100%;
        }
        & .tray {
          display: flex;
          gap: 29px;
          align-items: center;
          padding: 7px 3px 22px;
        }
        & .dose {
          color: #ffcf8a;
          background: #171719;
          border-radius: 10px;
          padding: 4px 12px;
        }
        @container (max-width:250px) {
          & .cup {
            width: 72px;
            height: 72px;
          }
          & .cup:after {
            top: 30px;
          }
        }
      `}
    >
      {field}
      <div className="coffee">
        <div className="tray">
          <div className="cup">
            <svg
              style={{ transform: "rotate(" + n + "deg)" }}
              viewBox="0 0 100 100"
              aria-hidden="true"
              fill="#fff1ce"
            >
              {ticks(5).map((i) => (
                <path
                  key={i}
                  transform={
                    "translate(50 " +
                    (29 + i * 10) +
                    ") scale(" +
                    (1 - i * 0.14) +
                    ")"
                  }
                  d="M0 13C-56 -3 -25 -19 0 1C29 -19 52 -2 0 13"
                />
              ))}
            </svg>
          </div>
          <div>
            <div className="f-mono f-cut">{label}</div>
            <output className="f-large">{n * ratio}g</output>
            <div className="f-mono">water</div>
          </div>
        </div>
        <FolioStep label="coffee" value={n} min={5} max={60} change={update}>
          <span className="dose">{n} g</span>
        </FolioStep>
      </div>
    </Folio>
  );
}
