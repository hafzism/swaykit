"use client";

import {
  KitPanel,
  useEntry,
  type KitProps,
  bound,
  sequence,
} from "../lib/kit-panel";

export type ScaleRulerProps = KitProps<number> & { ratio?: number };
export default function ScaleRuler(props: ScaleRulerProps) {
  const {
    label = "Drawing scale",
    finish = "honey",
    ratio = 100,
    defaultValue = 26,
  } = props;
  const [entry, update, field] = useEntry(props, defaultValue);

  const v = bound(entry, 0, 50);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="scale-ruler"
      accent="#fadd94"
    >
      {field}

      <style>{`[data-sk-kit=scale-ruler] div:has(>input:focus-visible){outline:3px solid #155fbe}`}</style>
      <div
        style={{
          position: "relative",
          height: 74,
          background:
            "repeating-linear-gradient(90deg,#28211b 0 1px,transparent 1px 10%) top / 100% 25px no-repeat,repeating-linear-gradient(90deg,#222 0 1px,transparent 1px 2%) top / 100% 14px no-repeat,#f5e3ba",
          color: "#302c26",
          borderRadius: 4,
          boxShadow: "0 3px 0 #886436,0 6px 6px #2225",
          paddingTop: 26,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            font: "bold 11px monospace",
          }}
        >
          {sequence(6).map((i) => (
            <span key={i}>{i * 10}</span>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: v * 2 + "%",
            width: 3,
            background: "#bf3026",
            boxShadow: "0 0 0 4px #bf302627",
          }}
        />
        <div style={{ textAlign: "center", paddingTop: 5 }}>1 ∶ {ratio}</div>
        <input
          type="range"
          min={0}
          max={50}
          step={0.5}
          value={v}
          aria-label="Plan millimetres"
          onChange={(e) => update(Number(e.target.value))}
          style={{ position: "absolute", opacity: 0, inset: 0, height: "100%" }}
        />
      </div>
      <output className="kt-screen" style={{ marginTop: 11 }}>
        {v} mm → {Number(((v * ratio) / 1000).toFixed(4))} m
      </output>
    </KitPanel>
  );
}
