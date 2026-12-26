"use client";
import { useChartCursor } from "../lib/chart-series";

import { sequence } from "../lib/kit-panel";
import { GraphDisplay, samples, type KitGraphProps } from "../lib/kit-graph";
export type SpeedBinsProps = KitGraphProps;
export default function SpeedBins({
  label = "Distribution",
  finish = "honey",
  values = "3,4,7,11,12,19,21,22,23,26,26,29,30,33,35,37,42,43,44,45,46,47,48,50,51,57,59,62,63,65,71,80,83,91",
  onPointChange,
}: SpeedBinsProps) {
  // Fixed bins are [0,10), [10,20), … [90,100]. Ignore missing samples.
  const raw = (
    typeof values === "string"
      ? values
          .split(",")
          .filter((s) => s.trim())
          .map(Number)
      : values
  )
    .slice(0, 96)
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 100);
  const data = sequence(10).map(
    (i) => raw.filter((v) => Math.min(9, Math.floor(v / 10)) === i).length,
  );
  const names = sequence(10).map((i) =>
    i === 9 ? "90–100" : i * 10 + "–<" + (i * 10 + 10),
  );
  const cursor = useChartCursor(label, names, data, onPointChange, 4);
  const f = cursor.focus;

  const max = Math.max(...data, 1);

  return (
    <GraphDisplay
      variant="speed-bins"
      light="#ffe598"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.floor(x / 30)}
      description={names[f] + " · " + data[f] + " samples"}
    >
      {data.map((v, i) => {
        const h = Math.round((v * 12) / max);
        return (
          <g key={i} transform={"translate(" + i * 30 + ",0)"}>
            {sequence(12).map((j) => (
              <rect
                key={j}
                x={2}
                y={98 - j * 8}
                rx={1.6}
                height={6}
                width={26}
                fill={
                  j >= h
                    ? "#fff1"
                    : i === f
                      ? "#ffeeae"
                      : j > 8
                        ? "#ef6448"
                        : "#f3a33c"
                }
              />
            ))}
            <text x={15} y={122} textAnchor="middle" fill="#eee">
              {i * 10}
            </text>
          </g>
        );
      })}
    </GraphDisplay>
  );
}
