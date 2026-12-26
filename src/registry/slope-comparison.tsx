"use client";
import { axisNames, useChartCursor } from "../lib/chart-series";

import { bound } from "../lib/kit-panel";
import {
  GraphDisplay,
  samples,
  graphNumber,
  type PairGraphProps,
} from "../lib/kit-graph";
export type SlopeComparisonProps = PairGraphProps;
export default function SlopeComparison({
  label = "Before / after",
  finish = "cherry",
  values = "21,48,36,73,86",
  comparison = "36,69,17,83,52",
  labels = "Atlas,Brook,Cove,Dawn,Echo",
  onPointChange,
  onPairChange,
}: SlopeComparisonProps) {
  const data = samples(values, 24, 2);
  const names = axisNames(labels, data.length);
  const secondary = samples(comparison, data.length, data.length);
  const cursor = useChartCursor(
    label,
    names,
    data,
    (i, v, name) => {
      onPointChange?.(i, v, name);
      onPairChange?.(i, v, secondary[i], name);
    },
    1,
  );
  const f = cursor.focus;

  const lo = Math.min(...data, ...secondary),
    span = Math.max(...data, ...secondary) - lo || 1;
  const yy = (v: number) => 114 - ((v - lo) * 98) / span;
  function nearest(x: number, y: number) {
    const a = bound((x - 32) / 236, 0, 1);
    const d = data.map((v, i) =>
      Math.abs(y - yy(v * (1 - a) + secondary[i] * a)),
    );
    return d.indexOf(Math.min(...d));
  }

  return (
    <GraphDisplay
      variant="slope-comparison"
      light="#fff0b7"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => nearest(x, y)}
      description={
        names[f] +
        " · " +
        graphNumber(data[f]) +
        " → " +
        graphNumber(secondary[f])
      }
    >
      {data.map((v, i) => {
        const a = yy(v),
          b = yy(secondary[i]),
          ink = b > a ? "#ec7766" : "#81e2d1";
        return (
          <g key={i} opacity={i === f ? 1 : 0.45}>
            <path
              d={"M32 " + a + "L268 " + b}
              stroke={ink}
              strokeWidth={f === i ? 5 : 2}
            />
            {[a, b].map((y, k) => (
              <circle
                key={k}
                cx={32 + k * 236}
                cy={y}
                r={i === f ? 7 : 4}
                fill={ink}
                stroke="white"
              />
            ))}
          </g>
        );
      })}
      <text x={3} y={yy(data[f]) + 4} fill="white">
        {graphNumber(data[f]).slice(0, 3)}
      </text>
      <text x={297} textAnchor="end" y={yy(secondary[f]) + 4} fill="white">
        {graphNumber(secondary[f]).slice(0, 3)}
      </text>
    </GraphDisplay>
  );
}
