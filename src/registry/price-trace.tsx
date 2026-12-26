"use client";
import { axisNames, useChartCursor } from "../lib/chart-series";
import * as React from "react";

import {
  GraphDisplay,
  samples,
  graphNumber,
  type KitGraphProps,
} from "../lib/kit-graph";
export type PriceTraceProps = KitGraphProps;
export default function PriceTrace({
  label = "Index",
  finish = "fern",
  values = "34,41,38,46,49,47,64,55,59,63,52,66,71,69,78",
  labels = "01,02,03,04,05,06,07,08,09,10,11,12,13,14,15",
  onPointChange,
}: PriceTraceProps) {
  const data = samples(values, 24, 2);
  const names = axisNames(labels, data.length);
  const cursor = useChartCursor(label, names, data, onPointChange, 8);
  const f = cursor.focus;

  const gid = React.useId();
  const lo = Math.min(...data),
    scale = Math.max(...data) - lo || 1;
  const xx = (i: number) => 8 + (i * 284) / (data.length - 1);
  const yy = (v: number) => 117 - ((v - lo) * 103) / scale;
  const path = data
    .map((v, i) => (i ? "L" : "M") + xx(i) + " " + yy(v))
    .join("");

  return (
    <GraphDisplay
      variant="price-trace"
      light="#82ffbd"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.round(((x - 8) / 284) * (data.length - 1))}
      description={names[f] + " · Δ " + graphNumber(data[f] - data[0])}
    >
      <defs>
        <linearGradient id={gid} x2="0" y2="1">
          <stop stopColor="#65ffae" stopOpacity={0.65} />
          <stop offset="1" stopColor="#65ffae" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={path + " L292 128 L8 128Z"} fill={"url(#" + gid + ")"} />
      <path
        d={path}
        fill="none"
        stroke="#6af5b0"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d={"M" + xx(f) + " 4v120 M0 " + yy(data[f]) + "h300"}
        stroke="#e0ffcb99"
        strokeDasharray="4 4"
      />
      <circle
        cx={xx(f)}
        cy={yy(data[f])}
        r={7}
        fill="#d4ff90"
        stroke="#133834"
        strokeWidth={2}
      />
      <text
        x={xx(f) > 152 ? 8 : 292}
        textAnchor={xx(f) > 152 ? "start" : "end"}
        y={19}
        fontSize={17}
        fill="#eee"
      >
        {graphNumber(data[f])}
      </text>
    </GraphDisplay>
  );
}
