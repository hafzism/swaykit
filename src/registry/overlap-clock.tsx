"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  clampDesk,
  seq,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type OverlapClockProps = DeskInput<number> & {
  cities?: string;
  west?: number;
  east?: number;
  start?: number;
};
export default function OverlapClock(props: OverlapClockProps) {
  const {
    label = "Meeting planner",
    finish = "ink",
    disabled = false,
    cities = "UTC,NYC,TYO",
    west = -5,
    east = 9,
    start = 15,
  } = props;

  const [value, change, field] = useDesk<number>(props, start);

  const hour = clampDesk(value, 0, 23);
  const local = (h: number, off: number) => (h + off + 24) % 24;
  const zones = entriesOf(cities, 3, "Local");
  const offsets = [0, west, east];

  return (
    <DeskFrame
      variant="overlap-clock"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--coat)", color: "white", paddingBottom: 4 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{String(hour).padStart(2, "0")}:00</output>
      </div>
      <div style={{ ...recess, marginTop: 9, padding: 9 }}>
        {zones.map((t, i) => {
          const offset = offsets[i];
          return (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "23% 1fr 37px",
                alignItems: "center",
                gap: 6,
                height: 34,
              }}
            >
              <span
                className="dk-cut"
                style={{ font: "bold 11px var(--mono)" }}
              >
                {t}
              </span>
              <span style={gridDesk(24, 1)}>
                {seq(24).map((h) => (
                  <i
                    key={h}
                    style={{
                      height: 19,
                      background:
                        hour === h
                          ? "white"
                          : local(h, offset) >= 9 && local(h, offset) < 18
                            ? "var(--beam)"
                            : "#424755",
                      borderRadius: 1,
                      boxShadow: hour === h ? "0 0 8px white" : "",
                      transform: hour === h ? "scale(1.3)" : "none",
                    }}
                  />
                ))}
              </span>
              <span style={{ font: "bold 13px var(--mono)", textAlign: "end" }}>
                {String(local(hour, offset)).padStart(2, "0")}
                <sup>
                  {hour + offset < 0 ? "−1" : hour + offset >= 24 ? "+1" : ""}
                </sup>
              </span>
            </div>
          );
        })}
      </div>
      <input
        type="range"
        min="0"
        max="23"
        value={hour}
        style={{ accentColor: "var(--beam)" }}
        aria-label="Meeting hour"
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </DeskFrame>
  );
}
