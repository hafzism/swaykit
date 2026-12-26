"use client";
import { axisNames, useChartCursor } from "../lib/chart-series";

import { sequence } from "../lib/kit-panel";
import {
  GraphDisplay,
  samples,
  graphNumber,
  type PairGraphProps,
} from "../lib/kit-graph";
export type ScatterPlaneProps = PairGraphProps;
export default function ScatterPlane({
  label = "Scatter",
  finish = "graphite",
  values = "15,23,26,34,41,45,59,61,63,75,81,85,98",
  comparison = "5,12,7,30,20,24,41,37,65,57,50,68,58",
  labels = "A,B,C,D,E,F,G,H,I,J,K,L,M",
  onPointChange,
  onPairChange,
}: ScatterPlaneProps) {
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
    6,
  );
  const f = cursor.focus;

  const project = (list: number[]) => {
    const lo = Math.min(...list),
      span = Math.max(...list) - lo;
    return list.map((v) => (span ? (v - lo) / span : 0.5));
  };
  const xs = project(data).map((v) => v * 268 + 16),
    ys = project(secondary).map((v) => 114 - v * 98);
  function nearest(x: number, y: number) {
    const d = xs.map((v, i) => Math.hypot(v - x, ys[i] - y));
    return d.indexOf(Math.min(...d));
  }

  return (
    <GraphDisplay
      variant="scatter-plane"
      light="#ffadd4"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => nearest(x, y)}
      description={
        names[f] +
        " · " +
        graphNumber(data[f]) +
        " × " +
        graphNumber(secondary[f])
      }
    >
      {sequence(8).map((i) => (
        <path key={i} d={"M" + (i * 40 + 10) + " 0v130"} stroke="#fff2" />
      ))}
      <path
        d={"M" + xs[f] + " 0v130 M0 " + ys[f] + "h300"}
        stroke="#ffc3ed"
        strokeDasharray="3 3"
      />
      {xs.map((v, i) => (
        <circle
          key={i}
          cx={v}
          cy={ys[i]}
          r={i === f ? 10 : 6}
          fill={i === f ? "#ff98da" : "#a1b1ffd2"}
          stroke="#fff9"
          strokeWidth={1.4}
        />
      ))}
    </GraphDisplay>
  );
}
