"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type MapPinProps = FolioProps<number> & { imageSrc?: string };
export default function MapPin(props: MapPinProps) {
  const { label = "Old town", finish = "poppy", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 5261);
  const n = clampTo(entry, 9999, 0);
  const x = n % 100,
    y = Math.floor(n / 100);
  function place(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    update(
      clampTo(((e.clientX - r.x) * 100) / r.width, 99) +
        100 * clampTo(((e.clientY - r.y) * 100) / r.height, 99),
    );
  }
  return (
    <Folio
      kind="map-pin"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .plan {
          display: block;
          width: 100%;
          border: 6px solid white;
          border-radius: 15px;
          overflow: hidden;
          position: relative;
          height: 170px;
          touch-action: none;
          box-shadow: var(--lift);
          cursor: crosshair;
          background: #e6dfca;
        }
        & .plan svg,
        & .plan img {
          width: 100%;
          height: 100%;
          position: absolute;
          inset: 0;
          object-fit: cover;
        }
        & .pin {
          position: absolute;
          width: 25px;
          height: 25px;
          background: radial-gradient(white 25%, var(--fl) 28%, var(--fd));
          border: 2px solid white;
          border-radius: 50% 50% 1px;
          transform: translate(-50%, -100%) rotate(45deg);
          box-shadow: 3px 4px 6px #0005;
        }
        & .f-row {
          padding: 12px 8px;
          color: #25242c;
        }
      `}
    >
      {field}
      <div
        className="plan"
        role="slider"
        aria-label={label}
        aria-valuenow={n}
        aria-valuemin={0}
        aria-valuemax={9999}
        aria-valuetext={x + ", " + y}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={(e) => {
          if (!disabled) {
            e.currentTarget.setPointerCapture(e.pointerId);
            place(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) place(e);
        }}
        onKeyDown={(e) => {
          if (!disabled && e.key.startsWith("Arrow")) {
            e.preventDefault();
            update(
              clampTo(
                x +
                  Number(e.key === "ArrowRight") -
                  Number(e.key === "ArrowLeft"),
                99,
              ) +
                100 *
                  clampTo(
                    y +
                      Number(e.key === "ArrowDown") -
                      Number(e.key === "ArrowUp"),
                    99,
                  ),
            );
          }
        }}
      >
        {imageSrc ? (
          <img src={imageSrc} alt="" />
        ) : (
          <svg
            viewBox="0 0 270 165"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 150L70 75 131 156 106 165H0ZM174 0L183 57 244 42 221 0"
              fill="#aec695"
            />
            <path
              d="M80 -5C180 33 61 104 243 170"
              stroke="#84c5e0"
              fill="none"
              strokeWidth="23"
            />
            <g stroke="#fffefa" strokeWidth="6">
              {ticks(10).map((i) => (
                <path
                  key={i}
                  d={"M" + i * 42 + " -5l-81 190 M0 " + i * 37 + "l280 -82"}
                />
              ))}
            </g>
            <path
              d="M-10 34L132 97 280 62"
              stroke="#d8ac53"
              fill="none"
              strokeWidth="10"
            />
            <path
              d="M-10 34L132 97 280 62"
              stroke="#fff3c5"
              fill="none"
              strokeWidth="6"
            />
          </svg>
        )}
        <span
          className="pin"
          style={{
            left: x + "%",
            top: y + "%",
            transform: "translate(-" + x + "%,-" + y + "%) rotate(45deg)",
          }}
        />
      </div>
      <div className="f-row f-mono">
        <span className="f-cut">{label}</span>
        <output>
          {x} · {y}
        </output>
      </div>
    </Folio>
  );
}
