"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  seq,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type PaceSplitProps = DeskInput<{ km: number; seconds: number }> & {
  pace?: number;
  distance?: number;
};
export default function PaceSplit(props: PaceSplitProps) {
  const {
    label = "Split times",
    finish = "marine",
    disabled = false,
    pace = 330,
    distance = 10,
  } = props;

  const [value, change, field] = useDesk<{ km: number; seconds: number }>(
    props,
    { km: distance, seconds: pace },
  );

  const time = (s: number) => {
    const n = Math.round(s);
    return (
      (n >= 3600 ? Math.floor(n / 3600) + ":" : "") +
      String(Math.floor(n / 60) % 60).padStart(2, "0") +
      ":" +
      String(n % 60).padStart(2, "0")
    );
  };
  const rays = [0, 0.25, 0.5, 0.75, 1];

  return (
    <DeskFrame
      variant="pace-split"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        borderRadius: "19px 6px 19px 6px",
        color: "white",
        padding: "9px 12px 13px",
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <span className="dk-lit">{time(value.seconds)} /km</span>
      </div>
      <div style={{ ...recess, marginTop: 8 }}>
        <div className="dk-line">
          <span className="dk-id">Finish</span>
          <output
            style={{
              font: "bold 24px var(--mono)",
              color: "white",
              letterSpacing: "-.07em",
            }}
          >
            {time(value.km * value.seconds)}
          </output>
        </div>
        <svg viewBox="0 0 220 34" width="100%" height="38" aria-hidden>
          {seq(4).map((i) => (
            <path
              d={"M5 " + (i * 4 + 14) + " H215"}
              key={i}
              stroke="#bfc3cf"
              strokeWidth="1"
            />
          ))}
          {rays.map((r, i) => (
            <g key={r} transform={"translate(" + (5 + r * 210) + ",0)"}>
              <circle cy="19" r="4.5" fill="var(--beam)" stroke="#151a1c" />
              <text
                y="8"
                fontSize="8.2"
                fontFamily="monospace"
                fill="var(--beam)"
                textAnchor={i === 0 ? "start" : i === 4 ? "end" : "middle"}
              >
                {i === 0 ? "START" : time(value.km * value.seconds * r)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <input
        aria-label="Seconds per kilometre"
        min="150"
        max="900"
        step="5"
        type="range"
        value={value.seconds}
        style={{ accentColor: "var(--beam)" }}
        onChange={(e) => change({ ...value, seconds: e.target.valueAsNumber })}
      />
      <div style={gridDesk(4)}>
        {[5, 10, 21.0975, 42.195].map((km, i) => (
          <button
            type="button"
            key={km}
            aria-pressed={km === value.km}
            onClick={() => change({ ...value, km })}
            style={{ font: "bold 12px var(--mono)", borderRadius: 5 }}
          >
            {["5K", "10K", "Half", "Full"][i]}
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
