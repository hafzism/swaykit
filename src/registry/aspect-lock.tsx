"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { DecimalField } from "../lib/kit-number";

export type AspectLockProps = KitProps<{
  width: number;
  height: number;
  locked: boolean;
}> & { widthPx?: number; heightPx?: number };
export default function AspectLock(props: AspectLockProps) {
  const {
    label = "Canvas size",
    finish = "graphite",
    widthPx = 1920,
    heightPx = 1080,
  } = props;
  const [entry, update, field] = useEntry(props, {
    width: widthPx,
    height: heightPx,
    locked: true,
  });

  const ratio = entry.width / Math.max(1, entry.height);
  function resize(n: number, h: boolean) {
    const r = h ? 1 / ratio : ratio;
    const a = entry.locked ? Math.min(n, Math.floor(32768 * r)) : n;
    const b = entry.locked
      ? bound(Math.round(a / r), 1, 32768)
      : h
        ? entry.width
        : entry.height;
    update({ ...entry, width: h ? b : a, height: h ? a : b });
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="aspect-lock"
      accent="#ffd986"
    >
      {field}

      <div
        style={{
          height: 72,
          background:
            "repeating-linear-gradient(45deg,#151a20,#151a20 6px,#272932 6px,#272932 12px)",
          display: "grid",
          placeItems: "center",
          borderRadius: 5,
          padding: 5,
        }}
      >
        <div
          style={{
            width: Math.min(160, ratio * 60),
            minWidth: 2,
            height: Math.min(60, 160 / ratio),
            minHeight: 2,
            border: "1px solid #a7d0f9",
            boxShadow: "1px 2px 7px #0007",
            background: "#5697ef",
          }}
        />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 44px 1fr",
          alignItems: "end",
          gap: 6,
          marginBlock: 6,
        }}
      >
        <label>
          W
          <DecimalField
            title="Width"
            min={1}
            max={32768}
            step={1}
            value={entry.width}
            set={(v) => resize(v, false)}
          />
        </label>
        <button
          type="button"
          aria-label="Lock ratio"
          aria-pressed={entry.locked}
          onClick={() => update({ ...entry, locked: !entry.locked })}
        >
          {entry.locked ? "Link" : "Free"}
        </button>
        <label>
          H
          <DecimalField
            title="Height"
            min={1}
            max={32768}
            step={1}
            value={entry.height}
            set={(v) => resize(v, true)}
          />
        </label>
      </div>
      <button
        style={{ width: "100%" }}
        type="button"
        onClick={() =>
          update({ ...entry, width: entry.height, height: entry.width })
        }
      >
        ↻ Rotate
      </button>
    </KitPanel>
  );
}
