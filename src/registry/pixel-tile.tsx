"use client";
import * as React from "react";
import {
  KitPanel,
  useEntry,
  type KitProps,
  bound,
  sequence,
} from "../lib/kit-panel";

export type PixelTileProps = KitProps<string> & { pattern?: string };
export default function PixelTile(props: PixelTileProps) {
  const {
    label = "Bitmap",
    finish = "cherry",
    pattern = "0110011011111111111111111111111101111110001111000001100000000000",
  } = props;
  const [entry, update, field] = useEntry(props, pattern);

  const bits = entry.replace(/[^01]/g, "").padEnd(64, "0").slice(0, 64);
  const active = React.useRef<{
    id: number;
    mode: string;
    bits: string;
  } | null>(null);
  const flip = (s: string, i: number, v: string) =>
    s.slice(0, i) + v + s.slice(i + 1);
  function draw(e: React.PointerEvent<HTMLDivElement>) {
    const drag = active.current;
    if (props.disabled || !drag || drag.id !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    const i =
      Math.floor(bound(((e.clientY - r.top) / r.height) * 8, 0, 7.99)) * 8 +
      Math.floor(bound(((e.clientX - r.left) / r.width) * 8, 0, 7.99));
    if (drag.mode === "") drag.mode = drag.bits[i] === "1" ? "0" : "1";
    if (drag.bits[i] !== drag.mode) {
      drag.bits = flip(drag.bits, i, drag.mode);
      update(drag.bits);
    }
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="pixel-tile"
      accent="#ffdd51"
    >
      {field}

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          role="group"
          aria-label="8 by 8 bitmap"
          style={{
            width: "min(68%,164px)",
            display: "grid",
            gridTemplateColumns: "repeat(8,1fr)",
            aspectRatio: 1,
            background: "#242323",
            touchAction: "none",
            borderRadius: 4,
            boxShadow: "0 0 0 3px #161616,0 3px 0 3px #fff6",
          }}
          onPointerDown={(e) => {
            if (props.disabled || !e.isPrimary || e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            active.current = { id: e.pointerId, bits, mode: "" };
            draw(e);
          }}
          onPointerMove={draw}
          onLostPointerCapture={() => (active.current = null)}
        >
          {sequence(64).map((i) => (
            <button
              key={i}
              type="button"
              aria-label={"Pixel " + (i + 1)}
              aria-pressed={bits[i] === "1"}
              style={{
                minHeight: 0,
                padding: 0,
                boxShadow: "inset 0 -2px 1px #0003",
                borderRadius: 4,
                touchAction: "none",
                transform: "none",
                background: bits[i] === "1" ? "#ffe580" : "#484749",
              }}
              onClick={(e) => {
                if (!e.detail)
                  update(flip(bits, i, bits[i] === "1" ? "0" : "1"));
              }}
            />
          ))}
        </div>
        <div style={{ display: "grid", flex: 1, gap: 8 }}>
          <button
            type="button"
            onClick={() =>
              update(bits.replace(/[01]/g, (x) => (x === "1" ? "0" : "1")))
            }
          >
            Invert
          </button>
          <button type="button" onClick={() => update("0".repeat(64))}>
            Clear
          </button>
        </div>
      </div>
    </KitPanel>
  );
}
