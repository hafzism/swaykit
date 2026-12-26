"use client";
import { axisNames, useChartCursor } from "../lib/chart-series";

import {
  GraphDisplay,
  samples,
  graphNumber,
  type KitGraphProps,
} from "../lib/kit-graph";
export type WaterfallFlowProps = KitGraphProps;
export default function WaterfallFlow({
  label = "Net flow",
  finish = "ocean",
  values = "54,-22,13,-5,24,22,-15,7",
  labels = "Open,Ops,Sales,Fees,New,Other,Loss,End",
  onPointChange,
}: WaterfallFlowProps) {
  const data = samples(values, 24, 2);
  const names = axisNames(labels, data.length);
  const cursor = useChartCursor(label, names, data, onPointChange, 4);
  const f = cursor.focus;

  let net = 0;
  const totals = [0, ...data.map((v) => (net += v))];
  const min = Math.min(...totals),
    max = Math.max(...totals);
  const w = 288 / data.length;
  const yy = (n: number) => 115 - ((n - min) * 100) / (max - min || 1);

  return (
    <GraphDisplay
      variant="waterfall-flow"
      light="#ffdd86"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.floor((x - 6) / w)}
      description={
        names[f] +
        " · " +
        (data[f] > 0 ? "+" : "") +
        graphNumber(data[f]) +
        " → " +
        graphNumber(totals[f + 1])
      }
    >
      <path d={"M0 " + yy(0) + "h300"} stroke="#eeec" />
      {data.map((v, i) => {
        const from = yy(totals[i]),
          to = yy(totals[i + 1]);
        return (
          <g key={i} transform={"translate(" + (6 + i * w) + ",0)"}>
            <rect
              width={w * 0.72}
              y={Math.min(from, to)}
              height={Math.max(1, Math.abs(to - from))}
              stroke={i === f ? "white" : "transparent"}
              strokeWidth={2}
              fill={v < 0 ? "#ff7d5f" : "#86f7c1"}
              rx={3}
            />
            <path
              d={"M" + w * 0.72 + " " + to + "h" + w * 0.28}
              stroke="#fffb"
              strokeDasharray="2 2"
            />
            {i === f && <circle cx={w * 0.36} cy={to} r={4} fill="white" />}
          </g>
        );
      })}
    </GraphDisplay>
  );
}
