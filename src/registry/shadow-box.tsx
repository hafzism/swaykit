"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { ArtPlane } from "../lib/kit-art";
import { ArtKnob } from "../lib/kit-art";

export type ShadowBoxProps = KitProps<{
  x: number;
  y: number;
  blur: number;
}> & { sample?: string };
export default function ShadowBox(props: ShadowBoxProps) {
  const { label = "Light source", finish = "porcelain", sample = "Aa" } = props;
  const [entry, update, field] = useEntry(props, { x: 20, y: 14, blur: 8 });
  const x = bound(entry.x, 0, 100),
    y = bound(entry.y, 0, 100);
  const change = (x: number, y: number) => update({ ...entry, x, y });

  const dx = Math.round((50 - x) * 0.44),
    dy = Math.round((50 - y) * 0.47);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="shadow-box"
      accent="#5c6abb"
    >
      {field}

      <ArtPlane
        x={x}
        y={y}
        change={change}
        label={"Light at " + x + ", " + y}
        disabled={props.disabled}
        background={
          "radial-gradient(circle at " + x + "% " + y + "%,white,#b9bfc7)"
        }
      >
        <div
          style={{
            position: "absolute",
            inset: "25% 29%",
            borderRadius: 14,
            background: "linear-gradient(150deg,#fff,#d4d9de)",
            display: "grid",
            placeItems: "center",
            fontSize: 18,
            color: "#34373b",
            boxShadow:
              dx +
              "px " +
              dy +
              "px " +
              bound(entry.blur, 0, 40) +
              "px #17182e80",
          }}
        >
          {sample}
        </div>
      </ArtPlane>
      <div className="kt-row">
        <span style={{ flex: "0 0 auto" }}>Blur</span>
        <ArtKnob
          label="Blur"
          max={40}
          value={entry.blur}
          onChange={(blur) => update({ ...entry, blur })}
        />
      </div>
    </KitPanel>
  );
}
