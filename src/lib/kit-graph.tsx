import * as React from "react";
import { KitPanel, bound, sequence, type KitProps } from "./kit-panel";
import { readings, useChartCursor, type ChartSeries } from "./chart-series";

export type KitGraphProps = ChartSeries & Pick<KitProps<never>, "finish">;
export type PairGraphProps = KitGraphProps & {
  comparison?: string | readonly number[];
  onPairChange?: (
    index: number,
    left: number,
    right: number,
    label: string,
  ) => void;
};
export const samples = (
  values: string | readonly number[],
  max: number,
  min = 1,
) => readings(values, max, min).map((v) => bound(v, -1e9, 1e9));
export function graphNumber(n: number) {
  return Math.abs(n) > 99999 ? n.toExponential(2) : String(+n.toFixed(2));
}
type Cursor = ReturnType<typeof useChartCursor>;
export function GraphDisplay({
  cursor,
  variant,
  title,
  finish,
  light,
  children,
  locate,
  description,
}: {
  cursor: Cursor;
  variant: string;
  title: string;
  finish: KitGraphProps["finish"];
  light: string;
  children: React.ReactNode;
  locate: (x: number, y: number) => number;
  description: string;
}) {
  function move(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = bound(((e.clientX - box.left) * 300) / box.width, 0, 300),
      y = bound(((e.clientY - box.top) * 130) / box.height, 0, 130);
    cursor.inspect(locate(x, y));
  }
  const previous = () => cursor.inspect(cursor.focus - 1);
  const next = () => cursor.inspect(cursor.focus + 1);
  return (
    <KitPanel title={title} variant={variant} finish={finish} accent={light}>
      <div
        className="kt-screen"
        style={{
          padding: 5,
          overflow: "hidden",
          background: "radial-gradient(circle at 45% 5%,#282e37,#12151d)",
        }}
      >
        <svg
          viewBox="0 0 300 130"
          style={{
            display: "block",
            width: "100%",
            cursor: "crosshair",
            touchAction: "none",
            font: "bold 10px ui-monospace,monospace",
            color: light,
          }}
          {...cursor.slider}
          aria-valuetext={description}
          onPointerDown={(e) => {
            if (e.button || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={(e) => {
            if (
              e.currentTarget.hasPointerCapture(e.pointerId) ||
              e.pointerType === "mouse"
            )
              move(e);
          }}
        >
          {sequence(6).map((i) => (
            <path
              key={i}
              d={"M0 " + (i * 24 + 5) + "h300"}
              stroke="#fff1"
              strokeDasharray="2 3"
            />
          ))}
          {children}
        </svg>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px 1fr 44px",
          gap: 4,
          alignItems: "center",
          marginTop: 8,
        }}
      >
        <button
          type="button"
          aria-label="Previous reading"
          onClick={previous}
          disabled={cursor.focus === 0}
        >
          ◀
        </button>
        <output
          style={{
            font: "bold clamp(10px,4.6cqw,13px)/1.25 ui-monospace,monospace",
            textAlign: "center",
            overflowWrap: "anywhere",
          }}
        >
          {description}
        </output>
        <button
          type="button"
          aria-label="Next reading"
          onClick={next}
          disabled={cursor.focus === cursor.slider["aria-valuemax"] - 1}
        >
          ▶
        </button>
      </div>
    </KitPanel>
  );
}
