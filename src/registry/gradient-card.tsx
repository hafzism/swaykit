"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { ArtKnob } from "../lib/kit-art";
const safeInk = (x: string, fallback: string) =>
  /^#[a-f0-9]{6}$/i.test(x) ? x : fallback;
export type GradientCardProps = KitProps<{
  from: string;
  to: string;
  angle: number;
}> & { first?: string; last?: string };
export default function GradientCard(props: GradientCardProps) {
  const {
    label = "Blend",
    finish = "porcelain",
    first = "#ffe070",
    last = "#f62c56",
  } = props;
  const [entry, update, field] = useEntry(props, {
    from: first,
    to: last,
    angle: 120,
  });

  const a = bound(entry.angle, 0, 360);
  const from = safeInk(entry.from, "#ff6b32"),
    to = safeInk(entry.to, "#914bde");

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="gradient-card"
      accent="#6670ed"
    >
      {field}

      <div
        style={{
          height: 110,
          borderRadius: 9,
          display: "grid",
          placeItems: "center",
          boxShadow: "inset 0 1px 4px #0004",
          background: "linear-gradient(" + a + "deg," + from + "," + to + ")",
        }}
      >
        <span
          style={{
            transform: "rotate(" + a + "deg)",
            width: 65,
            height: 65,
            display: "grid",
            placeItems: "center",
            font: "42px Georgia",
            borderRadius: 60,
            border: "2px solid #fff8",
            color: "white",
            background: "#161b2940",
          }}
        >
          ↑
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px 1fr 44px",
          gap: 12,
          marginTop: 8,
        }}
      >
        <input
          type="color"
          aria-label="Start colour"
          value={from}
          onChange={(e) => update({ ...entry, from: e.target.value })}
        />
        <ArtKnob
          label="Angle"
          value={a}
          max={360}
          onChange={(angle) => update({ ...entry, angle })}
        />
        <input
          type="color"
          aria-label="End colour"
          value={to}
          onChange={(e) => update({ ...entry, to: e.target.value })}
        />
      </div>
    </KitPanel>
  );
}
