"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
  recess,
} from "../lib/desk-frame";

export type EasingCurveProps = DeskInput<number[]> & { duration?: number };
export default function EasingCurve(props: EasingCurveProps) {
  const {
    label = "Timing function",
    finish = "violet",
    disabled = false,
    duration = 480,
  } = props;

  const [value, change, field] = useDesk<number[]>(
    props,
    [0.16, 0.8, 0.54, 0.16],
  );

  const x = (n: number) => 10 + clampDesk(value[n], 0, 1) * 200;
  const y = (n: number) => 105 - clampDesk(value[n], 0, 1) * 95;
  const svg = React.useRef<SVGSVGElement>(null);
  const [play, replay] = React.useState(0);
  const timing = "cubic-bezier(" + value.slice(0, 4).join(",") + ")";
  function move(i: number, a: number, b: number) {
    const next = [...value];
    next[i] = +clampDesk(a, 0, 1).toFixed(2);
    next[i + 1] = +clampDesk(b, 0, 1).toFixed(2);
    change(next);
  }
  function drag(i: number, e: React.PointerEvent<HTMLButtonElement>) {
    const r = svg.current!.getBoundingClientRect();
    move(
      i,
      (((e.clientX - r.left) * 220) / r.width - 10) / 200,
      (105 - ((e.clientY - r.top) * 115) / r.height) / 95,
    );
  }

  return (
    <DeskFrame
      variant="easing-curve"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--metal)", borderRadius: 13 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <span className="dk-lit">{duration}ms</span>
      </div>
      <div
        style={{ ...recess, position: "relative", padding: 7, marginBlock: 7 }}
      >
        <div style={{ height: 110, position: "relative" }}>
          <svg
            viewBox="0 0 220 115"
            ref={svg}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            aria-hidden
          >
            {seq(6).map((i) => (
              <path
                key={i}
                d={"M" + (i * 40 + 10) + " 10v95 M10 " + (i * 19 + 10) + "h200"}
                stroke="#ffffff20"
              />
            ))}
            <path
              d={`M10 105 L${x(0)} ${y(1)} M210 10 L${x(2)} ${y(3)}`}
              fill="none"
              stroke="#b5bbce"
              strokeDasharray="4 3"
            />
            <path
              d={`M10 105 C${x(0)} ${y(1)} ${x(2)} ${y(3)} 210 10`}
              stroke="var(--beam)"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          {[0, 2].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={
                "Point " + (i / 2 + 1) + " at " + value[i] + ", " + value[i + 1]
              }
              onPointerDown={(e) => {
                if (!disabled && e.button === 0 && e.isPrimary)
                  e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(i, e);
              }}
              onKeyDown={(e) => {
                if (!e.key.startsWith("Arrow")) return;
                e.preventDefault();
                move(
                  i,
                  value[i] +
                    (e.key === "ArrowRight"
                      ? 0.05
                      : e.key === "ArrowLeft"
                        ? -0.05
                        : 0),
                  value[i + 1] +
                    (e.key === "ArrowUp"
                      ? 0.05
                      : e.key === "ArrowDown"
                        ? -0.05
                        : 0),
                );
              }}
              style={{
                position: "absolute",
                left: x(i) / 2.2 + "%",
                top: y(i) / 1.15 + "%",
                width: 40,
                height: 40,
                minHeight: 40,
                transform: "translate(-50%,-50%)",
                background: "none",
                border: 0,
                boxShadow: "none",
                cursor: "grab",
                touchAction: "none",
              }}
            >
              <span
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 20,
                  border: "2px solid white",
                  background: "var(--tint)",
                  boxShadow: "0 3px 5px #1119",
                }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="dk-line">
        <div style={{ flex: 1, minWidth: 0 }}>
          <output className="dk-cut" style={{ font: "bold 11px var(--mono)" }}>
            {value.join(" ")}
          </output>
          <div
            style={{
              marginTop: 8,
              height: 4,
              borderRadius: 4,
              background: "#0003",
              position: "relative",
            }}
          >
            <i
              style={{
                position: "absolute",
                height: 12,
                width: 12,
                borderRadius: 12,
                background: "var(--tint)",
                top: -4,
                boxShadow: "0 2px 2px #3337",
                left: play % 2 ? "calc(100% - 12px)" : 0,
                transition:
                  "left " + clampDesk(duration, 100, 5000) + "ms " + timing,
              }}
            />
          </div>
        </div>
        <button
          type="button"
          className="dk-on"
          onClick={() => replay((n) => n + 1)}
          style={{ width: 54 }}
        >
          Test
        </button>
      </div>
    </DeskFrame>
  );
}
