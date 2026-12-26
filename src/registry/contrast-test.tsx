"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";

const valid = (v: string) => (/^#[a-f0-9]{6}$/i.test(v) ? v : "#ffffff");
function lum(v: string) {
  return [0.2126, 0.7152, 0.0722].reduce((sum, w, i) => {
    const c = parseInt(v.slice(i * 2 + 1, i * 2 + 3), 16) / 255;
    return sum + w * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
}
export type ContrastTestProps = KitProps<{ ink: string; paper: string }> & {
  sample?: string;
};
export default function ContrastTest(props: ContrastTestProps) {
  const { label = "Contrast", finish = "honey", sample = "Aa" } = props;
  const [entry, update, field] = useEntry(props, {
    ink: "#171b42",
    paper: "#fffaf0",
  });

  const ink = valid(entry.ink),
    paper = valid(entry.paper);
  const [a, b] = [lum(ink), lum(paper)].sort((a, b) => a - b);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="contrast-test"
      accent="#b8ffab"
    >
      {field}

      <div
        style={{
          display: "grid",
          placeItems: "center",
          height: 104,
          background: paper,
          color: ink,
          borderRadius: 8,
          boxShadow: "inset 0 1px 4px #0004",
          font: "bold 48px Georgia",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            overflowWrap: "anywhere",
            fontSize: "clamp(25px,14cqw,56px)",
          }}
        >
          {sample}
        </span>
        <output style={{ font: "bold 14px monospace" }}>
          {((b + 0.05) / (a + 0.05)).toFixed(2)} ∶ 1
        </output>
      </div>
      <div className="kt-row" style={{ marginTop: 9 }}>
        <input
          type="color"
          aria-label="Text colour"
          value={ink}
          onChange={(e) => update({ ink: e.target.value, paper })}
        />
        <button
          type="button"
          onClick={() => update({ ink: paper, paper: ink })}
        >
          Swap
        </button>
        <input
          type="color"
          aria-label="Paper colour"
          value={paper}
          onChange={(e) => update({ ink, paper: e.target.value })}
        />
      </div>
    </KitPanel>
  );
}
