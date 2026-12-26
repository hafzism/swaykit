"use client";
import { axisNames, useChartCursor } from "../lib/chart-series";

import { sequence } from "../lib/kit-panel";
import {
  GraphDisplay,
  samples,
  graphNumber,
  type PairGraphProps,
} from "../lib/kit-graph";
export type StackBarsProps = PairGraphProps;
export default function StackBars({
  label = "Channels",
  finish = "porcelain",
  values = "15,34,22,37,40,24,29",
  comparison = "32,18,14,35,50,28,23",
  labels = "M,T,W,T,F,S,S",
  onPointChange,
  onPairChange,
}: StackBarsProps) {
  const data = samples(values, 12, 2).map((v) => Math.max(0, v));
  const names = axisNames(labels, data.length);
  const secondary = samples(comparison, data.length, data.length).map((v) =>
    Math.max(0, v),
  );
  const cursor = useChartCursor(
    label,
    names,
    data,
    (i, v, name) => {
      onPointChange?.(i, v, name);
      onPairChange?.(i, v, secondary[i], name);
    },
    3,
  );
  const f = cursor.focus;

  const h = (i: number) => Math.max(0, data[i]) + Math.max(0, secondary[i]);
  const max = Math.max(...sequence(data.length).map(h), 1);
  const w = 290 / data.length;

  return (
    <GraphDisplay
      variant="stack-bars"
      light="#5adadc"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.floor((x - 5) / w)}
      description={
        names[f] +
        " · " +
        graphNumber(data[f]) +
        " + " +
        graphNumber(secondary[f]) +
        " = " +
        graphNumber(h(f))
      }
    >
      {data.map((v, i) => {
        const a = (Math.max(0, v) * 94) / max,
          b = (Math.max(0, secondary[i]) * 94) / max;
        return (
          <g
            key={i}
            transform={"translate(" + (5 + w * i) + ",0)"}
            opacity={i === f ? 1 : 0.76}
          >
            <rect
              x={1}
              width={w - 2}
              height={129}
              rx={5}
              fill={i === f ? "#fff2" : "transparent"}
            />
            <rect
              x={3}
              y={106 - a}
              rx={2}
              width={w - 6}
              height={a}
              fill="#43cccb"
            />
            <rect
              x={3}
              y={105 - a - b}
              rx={2}
              width={w - 6}
              height={b}
              fill="#ffb352"
            />
            <path
              d={"M4 " + (105 - a - b) + "h" + (w - 8)}
              stroke="#fff7"
              strokeWidth={1.8}
            />
            <text x={w / 2} y={122} fill="#fff" textAnchor="middle">
              {names[i].slice(0, w > 26 ? 3 : 1)}
            </text>
          </g>
        );
      })}
    </GraphDisplay>
  );
}
