"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { ArtPlane } from "../lib/kit-art";
import { TravelPrint } from "../lib/print-art";

export type FocalPointProps = KitProps<{ x: number; y: number }> & {
  scene?: "day" | "sunset" | "night";
  imageSrc?: string;
};
export default function FocalPoint(props: FocalPointProps) {
  const {
    label = "Focal point",
    finish = "graphite",
    scene = "day",
    imageSrc,
  } = props;
  const [entry, update, field] = useEntry(props, { x: 60, y: 56 });
  const x = bound(entry.x, 0, 100),
    y = bound(entry.y, 0, 100);
  const change = (x: number, y: number) => update({ ...entry, x, y });

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="focal-point"
      accent="#9bead3"
    >
      {field}

      <style>{`[data-sk-kit=focal-point] :is(img,svg){display:block;object-fit:cover;width:100%;height:100%;pointer-events:none}`}</style>
      <ArtPlane
        disabled={props.disabled}
        label={"Focus " + x + "%, " + y + "%"}
        x={x}
        y={y}
        change={change}
        background="#292929"
      >
        <TravelPrint
          index={scene === "night" ? 2 : scene === "sunset" ? 1 : 0}
          src={imageSrc}
          alt="Select subject"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "linear-gradient(90deg,transparent 33%,#fff6 33% 33.5%,transparent 33.5% 66%,#fff6 66% 66.5%,transparent 66.5%),linear-gradient(transparent 33%,#fff6 33% 34%,transparent 34% 66%,#fff6 66% 67%,transparent 67%)",
          }}
        />
      </ArtPlane>
      <div className="kt-row" style={{ marginTop: 8 }}>
        <output className="kt-screen">
          {x}% {y}%
        </output>
        <button type="button" onClick={() => change(50, 50)}>
          Centre
        </button>
      </div>
    </KitPanel>
  );
}
