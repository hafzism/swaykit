"use client";
import { useChartCursor } from "../lib/chart-series";

import { bound, sequence } from "../lib/kit-panel";
import {
  GraphDisplay,
  samples,
  graphNumber,
  type KitGraphProps,
} from "../lib/kit-graph";
export type HourMatrixProps = KitGraphProps;
export default function HourMatrix({
  label = "Hourly load",
  finish = "graphite",
  values = "14,8,5,3,6,14,27,48,67,84,91,72,54,68,90,98,72,64,76,91,80,56,37,26",
  onPointChange,
}: HourMatrixProps) {
  const data = samples(values, 24, 24);
  const names = sequence(24).map((i) => String(i).padStart(2, "0") + ":00");
  const cursor = useChartCursor(label, names, data, onPointChange, 9, 12);
  const f = cursor.focus;

  const top = Math.max(...data, 1);

  return (
    <GraphDisplay
      variant="hour-matrix"
      light="#96f3cf"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.floor(x / 25) + (y >= 65 ? 12 : 0)}
      description={names[f] + " · " + graphNumber(data[f])}
    >
      {data.map((v, i) => {
        const x = (i % 12) * 25;
        const y = Math.floor(i / 12) * 65;
        const intensity = bound(v / top, 0, 1);
        return (
          <g transform={"translate(" + x + "," + y + ")"} key={i}>
            <rect x={2} y={4} width={21} height={40} rx={4} fill="#000" />
            <rect
              x={2}
              y={2}
              width={21}
              height={40}
              rx={4}
              fill={
                "hsl(" +
                (180 - intensity * 42) +
                " 70% " +
                (16 + intensity * 60) +
                "%)"
              }
              stroke={f === i ? "white" : "#fff2"}
              strokeWidth={f === i ? 2.4 : 1}
            />
            <path d="M6 7h12" stroke="#fff4" strokeWidth={2} />
            <text
              x={12}
              y={57}
              fill={f === i ? "white" : "#ddd"}
              textAnchor="middle"
            >
              {String(i).padStart(2, "0")}
            </text>
          </g>
        );
      })}
    </GraphDisplay>
  );
}
