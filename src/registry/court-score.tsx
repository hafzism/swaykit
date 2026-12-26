"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  gridDesk,
} from "../lib/desk-frame";

export type CourtScoreProps = DeskInput<number[]> & {
  home?: string;
  away?: string;
  target?: number;
};
export default function CourtScore(props: CourtScoreProps) {
  const {
    label = "Match point",
    finish = "marine",
    disabled = false,
    home = "West",
    away = "East",
    target = 11,
  } = props;

  const [value, change, field] = useDesk<number[]>(props, []);

  const teams = [home, away];
  const scores = [
    value.filter((i) => i === 0).length,
    value.filter((i) => i === 1).length,
  ];
  const winner =
    Math.max(...scores) >= target && Math.abs(scores[0] - scores[1]) >= 2
      ? scores[0] > scores[1]
        ? 0
        : 1
      : -1;

  return (
    <DeskFrame
      variant="court-score"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--anvil)",
        color: "white",
        borderRadius: 14,
        padding: "12px 14px 14px",
        width: 265,
      }}
    >
      {field}

      <div
        style={{ textAlign: "center", marginBottom: 9 }}
        className="dk-id dk-cut"
        role="status"
      >
        {winner >= 0 ? teams[winner] + " wins" : label + " · " + target}
      </div>
      <div style={gridDesk(2, 10)}>
        {teams.map((team, i) => (
          <button
            key={i}
            type="button"
            disabled={winner >= 0}
            aria-label={team + " " + scores[i] + " points"}
            onClick={() => change([...value, i])}
            style={{
              display: "block",
              boxShadow: "0 4px 0 #070809,0 5px 5px #1118",
              color: i ? "#1e2128" : "#fff",
              overflow: "hidden",
              padding: 0,
              borderColor: "#000",
              background: i ? "var(--paper)" : "var(--coat)",
              borderRadius: 7,
              opacity: winner >= 0 && winner !== i ? 0.68 : 1,
            }}
          >
            <span
              aria-hidden
              style={{
                display: "block",
                height: 12,
                position: "relative",
                marginTop: 4,
              }}
            >
              {[24, 76].map((x) => (
                <i
                  key={x}
                  style={{
                    position: "absolute",
                    left: x + "%",
                    width: 6,
                    height: 12,
                    background:
                      "linear-gradient(90deg,#6a6e72,#fcfcfa 45%,#778089)",
                    borderRadius: 5,
                    boxShadow: "0 2px 0 #0008",
                  }}
                />
              ))}
            </span>
            <span
              style={{
                position: "relative",
                display: "block",
                lineHeight: 1,
                font:
                  scores[i] >= 100
                    ? "bold 27px var(--mono)"
                    : "bold clamp(40px,21cqw,56px) var(--mono)",
                textShadow: "1px 2px 2px #0002",
                letterSpacing: "-.08em",
              }}
            >
              {String(scores[i]).padStart(2, "0")}
              <span
                style={{
                  position: "absolute",
                  inset: "50% 0 auto",
                  height: 1,
                  background: "#0004",
                  boxShadow: "0 1px #fff3",
                }}
              />
            </span>
            <span style={{ padding: "2px 6px 9px" }} className="dk-cut dk-id">
              {team}
            </span>
          </button>
        ))}
      </div>
      <div style={{ ...gridDesk(2), marginTop: 14 }}>
        <button
          type="button"
          aria-label="Undo point"
          disabled={!value.length}
          onClick={() => change(value.slice(0, -1))}
        >
          ↶ Undo
        </button>
        <button type="button" onClick={() => change([])}>
          Reset
        </button>
      </div>
    </DeskFrame>
  );
}
