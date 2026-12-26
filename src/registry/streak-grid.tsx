"use client";
import * as React from "react";
import { isCalendarDate, moveCalendarDate } from "../lib/calendar-date";
import {
  readings,
  useChartCursor,
  type ChartSeries,
} from "../lib/chart-series";

export type StreakGridProps = Omit<ChartSeries, "labels"> & {
  startDate?: string;
  finish?: "leaf" | "berry" | "ice";
};
export default function StreakGrid({
  label = "Practice",
  values = "0,1,2,1,3,5,0,2,4,1,0,1,4,2,0,1,5,3,2,0,1,1,0,2,4,1,3,5,0,1,3,5,3,4,0",
  startDate = "2026-06-01",
  finish = "leaf",
  onPointChange,
}: StreakGridProps) {
  const start = isCalendarDate(startDate) ? startDate : "2026-06-01";
  const data = readings(values, 42).map((n) => Math.max(0, n));
  const names = data.map((_, i) => moveCalendarDate(start, i));
  const { slider, inspect, focus } = useChartCursor(
    label,
    names,
    data,
    onPointChange,
    data.indexOf(Math.max(...data)),
    7,
  );
  const week = new Date(start).getUTCDay();
  const max = Math.max(1, ...data);
  const drag = React.useRef<number | null>(null);
  function selectDay(e: React.PointerEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    const col = Math.min(
      6,
      Math.max(0, Math.floor(((e.clientX - rect.left) * 7) / rect.width)),
    );
    const rows = Math.ceil(data.length / 7);
    const row = Math.min(
      rows - 1,
      Math.max(0, Math.floor(((e.clientY - rect.top) * rows) / rect.height)),
    );
    inspect(row * 7 + col);
  }
  return (
    <>
      <style>{`
 [data-sk-streak]{
 --tile:#23c27f;--deep:#136044;--shadow:#0c462e;--base:#d1dbcf;
 position:relative;display:block;box-sizing:border-box;max-width:100%;width:290px;min-width:0;border-radius:19px;
 font:700 12px/1 ui-monospace,monospace;letter-spacing:-.04em;
 padding:12px 13px 11px;color:#2d322f;background:linear-gradient(145deg,#fffef8,#dedcd4);border:1px solid #b6b4ac;
 box-shadow:inset 1px 2px 1px white,0 4px #a7a69e,0 7px 4px #24190855,1px 18px 22px -7px #2a211957;
 container-type:inline-size;direction:ltr;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
 }
 [data-sk-streak=berry]{--tile:#ef6584;--deep:#9f2448;--shadow:#650934;--base:#eadce1}
 [data-sk-streak=ice]{--tile:#53b9f6;--deep:#2b56aa;--shadow:#152574;--base:#d1dee4}
 [data-sk-streak] *{box-sizing:border-box}
 [data-sk-streak] .sk-streak-top{
 display:flex;align-items:center;justify-content:space-between;gap:6px;
 height:26px;font:inherit
 }
 [data-sk-streak] .sk-streak-top strong{font:750 clamp(12px,6cqw,15px)/1 system-ui,sans-serif;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;letter-spacing:-.05em}
 [data-sk-streak] .sk-streak-top span{
 border-radius:5px;background:#222622;box-shadow:inset 0 2px 2px #0009,0 1px white;color:#faf9e7;
 display:flex;gap:8px;align-items:center;padding:6px 7px;letter-spacing:0;max-width:68%;
 }
 [data-sk-streak] .sk-streak-top b{color:#fff;background:var(--deep);margin:-2px -3px -2px 0;padding:2px 4px;border-radius:3px;overflow:hidden;text-overflow:ellipsis}
 [data-sk-streak] .sk-streak-day,[data-sk-streak] .sk-streak-grid{
 display:grid;position:relative;grid-template-columns:repeat(7,1fr);justify-items:stretch;gap:4px;padding-inline:5px
 }
 [data-sk-streak] .sk-streak-day{height:23px;font-size:10px;place-items:center;color:#575951}
 [data-sk-streak] .sk-streak-grid{
 padding-block:4px 7px;grid-template-rows:repeat(var(--rows),minmax(0,1fr));height:min(145px,calc(var(--rows) * clamp(22px,11cqw,30px) + 9px));
 background:linear-gradient(#0004,#0002),var(--base);box-shadow:inset 0 2px 3px #0004,0 1px white;
 cursor:crosshair;border-radius:9px;gap:5px 4px;touch-action:pan-y pinch-zoom
 }
 [data-sk-streak] .sk-streak-grid:focus-visible{outline:3px solid #1768e6;outline-offset:3px}
 [data-sk-streak] .sk-streak-grid span{
 position:relative;display:block;border-radius:4px;
 background:linear-gradient(130deg,#fff2,#0000),var(--tile-color);
 box-shadow:inset 0 1px #fff7,inset 1px 0 1px #fff4,0 2px var(--tile-edge),0 3px 2px #0b222077;
 transition:transform .18s ease,box-shadow .18s ease
 }
 [data-sk-streak] .sk-streak-grid span[data-current]{
 transform:translateY(-3px);box-shadow:inset 0 1px #fffb,0 4px var(--tile-edge),0 6px 3px #0c191b88,0 0 0 1px #fff
 }
 [data-sk-streak] .sk-streak-grid span[data-current]:after{
 content:"";position:absolute;top:50%;left:50%;width:6px;height:6px;transform:translate(-50%,-50%);
 border-radius:50%;background:white;box-shadow:0 0 0 1px var(--deep),0 1px 1px #0008
 }
 @media(prefers-reduced-motion:reduce){[data-sk-streak] .sk-streak-grid span{transition:none}}
 `}</style>
      <div data-sk-streak={finish}>
        <div className="sk-streak-top" aria-hidden="true">
          <strong>{label}</strong>
          <span>
            {names[focus].slice(5).replace("-", "/")}
            <b>{data[focus]}</b>
          </span>
        </div>
        <div className="sk-streak-day" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <b key={i}>{"SMTWTFS"[(week + i) % 7]}</b>
          ))}
        </div>
        <div
          className="sk-streak-grid"
          {...slider}
          style={
            { "--rows": Math.ceil(data.length / 7) } as React.CSSProperties
          }
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            drag.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            selectDay(e);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || drag.current === e.pointerId)
              selectDay(e);
          }}
          onLostPointerCapture={(e) => {
            if (drag.current === e.pointerId) drag.current = null;
          }}
        >
          {data.map((n, i) => {
            const mix =
              "color-mix(in srgb, var(--tile) " +
              (n / max) * 100 +
              "%, var(--base))";
            return (
              <span
                key={i}
                data-current={focus === i || undefined}
                style={
                  {
                    "--tile-color": mix,
                    "--tile-edge":
                      "color-mix(in srgb, " + mix + " 53%, var(--shadow))",
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
