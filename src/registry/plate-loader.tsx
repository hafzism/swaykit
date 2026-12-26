"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type PlateLoaderProps = DeskInput<number[]> & {
  bar?: number;
  units?: "kg" | "lb";
};
export default function PlateLoader(props: PlateLoaderProps) {
  const {
    label = "Barbell",
    finish = "ink",
    disabled = false,
    bar = 20,
    units = "kg",
  } = props;

  const [value, change, field] = useDesk<number[]>(
    props,
    units === "kg" ? [20, 10] : [45, 25],
  );

  const options = units === "kg" ? [20, 15, 10, 5] : [45, 35, 25, 10];
  const total = bar + value.reduce((sum, n) => sum + 2 * n, 0);
  const colors = ["#276fe1", "#dd373a", "#f5b124", "#308460"];
  const perSide = value.slice(-5);

  return (
    <DeskFrame
      variant="plate-loader"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--metal)",
        borderRadius: 17,
        padding: "10px 12px 2px",
      }}
    >
      {field}

      <div className="dk-line" style={{ paddingInline: 3 }}>
        <span className="dk-cut dk-id">{label}</span>
        <output
          style={{
            font: "bold 21px var(--mono)",
            letterSpacing: "-.08em",
            flex: "none",
          }}
        >
          {total} <span style={{ fontSize: 13 }}>{units}</span>
        </output>
      </div>
      <div
        style={{
          ...recess,
          height: 82,
          display: "grid",
          placeItems: "center",
          marginBlock: 9,
          position: "relative",
          background:
            "radial-gradient(ellipse at 45% -55%,#637080,#1b2027 77%)",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: "auto 5%",
            height: 9,
            background: "linear-gradient(#767e85,#fff,#898f95 48%,#353a3f)",
            borderRadius: 3,
            boxShadow: "0 6px 9px #101012",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "0 33%",
              background:
                "repeating-linear-gradient(45deg,#0002 0 1px,transparent 1px 3px)",
            }}
          />
          {["left", "right"].map((side, i) => (
            <div
              key={side}
              style={{
                position: "absolute",
                [side]: 0,
                width: "30%",
                top: -3,
                height: 15,
                background: "linear-gradient(#95989f,#fff,#9499a2 55%,#424552)",
                borderRadius: 3,
                display: "flex",
                alignItems: "center",
                paddingInline: "2px",
                gap: 1,
                flexDirection: i ? "row" : "row-reverse",
              }}
            >
              <span
                style={{
                  background: "linear-gradient(90deg,#777,#fcfcff,#64666a)",
                  borderRadius: 2,
                  height: 32,
                  width: 6,
                }}
              />
              {perSide.map((n, j) => {
                const k = Math.max(0, options.indexOf(n));
                return (
                  <i
                    key={j}
                    style={{
                      width: 10,
                      height: 66 - k * 10,
                      background:
                        "linear-gradient(90deg,#0006,#fff5 23%,transparent 40%,#0003),linear-gradient(#ffffff60,transparent 22%,#0003 80%,#0006)," +
                        colors[k],
                      borderRadius: 3,
                      boxShadow: "0 1px 1px #fff8 inset,0 3px 4px #0006",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...gridDesk(4), marginBottom: 5 }}>
        {options.map((n, i) => (
          <button
            type="button"
            key={n}
            aria-label={"Add two " + n + " " + units + " plates"}
            disabled={value.length >= 5}
            style={{
              color: i === 2 ? "#1f2328" : "#fff",
              background:
                "radial-gradient(ellipse at top,#fff4,transparent 45%,#0002 90%)," +
                colors[i],
              borderRadius: 22,
              boxShadow:
                "0 2px 1px #fff4 inset,0 -2px 1px #0002 inset,0 3px #21252a,0 4px 4px #0006",
              font: "bold 14px var(--mono)",
            }}
            onClick={() => change([...value, n])}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="dk-line">
        <span style={{ font: "bold 11px var(--mono)" }}>
          {value.length} / 5 PAIRS
        </span>
        <button
          type="button"
          disabled={!value.length}
          onClick={() => change(value.slice(0, -1))}
          style={{
            boxShadow: "none",
            border: 0,
            color: "var(--tint)",
            background: "none",
          }}
        >
          ↶ Undo
        </button>
      </div>
    </DeskFrame>
  );
}
