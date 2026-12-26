"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { ArtPlane } from "../lib/kit-art";

export type HueFieldProps = KitProps<{ x: number; y: number; hue: number }> & {
  initialHue?: number;
};
export default function HueField(props: HueFieldProps) {
  const { label = "Colour lab", finish = "graphite", initialHue = 18 } = props;
  const [entry, update, field] = useEntry(props, {
    x: 80,
    y: 13,
    hue: initialHue,
  });
  const x = bound(entry.x, 0, 100),
    y = bound(entry.y, 0, 100);
  const change = (x: number, y: number) => update({ ...entry, x, y });

  const h = bound(entry.hue, 0, 359);
  const channels = [5, 3, 1].map((n) => {
    const k = (n + h / 60) % 6;
    return Math.round(
      255 *
        (1 - y / 100) *
        (1 - (x / 100) * Math.max(0, Math.min(1, k, 4 - k))),
    )
      .toString(16)
      .padStart(2, "0");
  });
  const hex = "#" + channels.join("");

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="hue-field"
      accent="#f0df96"
    >
      {field}

      <ArtPlane
        disabled={props.disabled}
        label={"Saturation and darkness " + hex}
        x={x}
        y={y}
        change={change}
        background={
          "linear-gradient(transparent, black),linear-gradient(90deg,white,hsl(" +
          h +
          " 100% 50%))"
        }
      />
      <div className="kt-row" style={{ marginTop: 6 }}>
        <input
          aria-label="Hue"
          type="range"
          min={0}
          max={359}
          value={h}
          style={{
            accentColor: hex,
            background:
              "linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red) center/100% 10px no-repeat",
          }}
          onChange={(e) => update({ ...entry, hue: Number(e.target.value) })}
        />
        <output
          style={{
            flex: "0 0 auto",
            padding: "8px",
            borderRadius: 6,
            font: "bold 13px monospace",
            background: hex,
            color: y > 45 ? "white" : "#171717",
            textShadow: "0 0 4px #fff8",
          }}
        >
          {hex.toUpperCase()}
        </output>
      </div>
    </KitPanel>
  );
}
