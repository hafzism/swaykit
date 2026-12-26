"use client";
import { axisNames, useChartCursor } from "../lib/chart-series";

import {
  GraphDisplay,
  samples,
  graphNumber,
  type PairGraphProps,
} from "../lib/kit-graph";
export type AgePyramidProps = PairGraphProps;
export default function AgePyramid({
  label = "Population",
  finish = "ocean",
  values = "4,8,12,16,17,19,21,13",
  comparison = "6,10,17,14,19,22,18,12",
  labels = "70+,60+,50+,40+,30+,20+,10+,0+",
  onPointChange,
  onPairChange,
}: AgePyramidProps) {
  const data = samples(values, 10, 2).map((v) => Math.max(0, v));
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
    5,
  );
  const f = cursor.focus;

  const h = 128 / data.length;
  const max = Math.max(...data, ...secondary, 1);

  return (
    <GraphDisplay
      variant="age-pyramid"
      light="#ffc48f"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.floor(y / h)}
      description={
        names[f] +
        " · " +
        graphNumber(data[f]) +
        " / " +
        graphNumber(secondary[f])
      }
    >
      {data.map((v, i) => {
        const a = (126 * v) / max,
          b = (126 * secondary[i]) / max;
        return (
          <g
            key={i}
            transform={"translate(0," + (h * i + 2) + ")"}
            opacity={i === f ? 1 : 0.68}
          >
            <rect x={130 - a} width={a} height={h - 2} rx={3} fill="#8da8ff" />
            <rect x={170} width={b} height={h - 2} rx={3} fill="#ffae68" />
            <text x={150} y={h * 0.5 + 3} textAnchor="middle" fill="#fff">
              {names[i].slice(0, 5)}
            </text>
          </g>
        );
      })}
    </GraphDisplay>
  );
}
