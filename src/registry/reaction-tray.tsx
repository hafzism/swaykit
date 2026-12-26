"use client";
import * as React from "react";
import { Housing, limitValue, useSetting } from "../lib/pocket-controls";

export type ReactionTrayProps = {
  label?: string;
  defaultValue?: number;
  count?: number;
  finish?:
    | "plum"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
};
export default function ReactionTray({
  label = "Reactions",
  defaultValue = 0,
  count = 24,
  finish = "plum",
  onValueChange,
  value,
}: ReactionTrayProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange);
  const i = Math.round(limitValue(n, 0, 4));
  const icons = [
    ["Love", "#eb493b", "M12 21L3 11C-1 4 8 0 12 6C16 0 25 4 21 11Z"],
    [
      "Star",
      "#ec9e18",
      "M12 1l3.6 7 7.4 1.1-5.5 5.4 1.3 7.5-6.8-3.5L5.2 22l1.3-7.5L1 9l7.5-1Z",
    ],
    [
      "Spark",
      "#2472f4",
      "M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z",
    ],
    ["Bolt", "#37a880", "M14 1 3 14h7L8 23l13-14h-8Z"],
  ];
  return (
    <Housing
      finish={finish}
      name="reaction-tray"
      css={`
        [data-reaction-tray] {
          width: 285px;
        }
        [data-reaction-tray] [role="group"] {
          background: var(--shell);
          padding: 12px 13px 18px;
          box-shadow: var(--edge);
          border-radius: 21px;
          color: white;
        }
        [data-reaction-tray] .pt-row {
          padding: 0 3px 12px;
        }
        [data-reaction-tray] output {
          padding: 6px 12px;
          font-size: 14px;
        }
        [data-reaction-tray] .shelf {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 7px;
        }
        [data-reaction-tray] button {
          border-radius: 14px;
          background: var(--paper);
          box-shadow: var(--shade);
          height: clamp(44px, 19cqw, 58px);
        }
        [data-reaction-tray] button[aria-pressed="true"] {
          background: #fff4ca;
          box-shadow: 0 3px 7px #452c1688 inset;
          transform: translateY(3px);
        }
        [data-reaction-tray] button[aria-pressed="true"] svg {
          animation: ptPick 0.5s cubic-bezier(0.23, 0.89, 0.42, 1.4);
        }
        @keyframes ptPick {
          40% {
            transform: translateY(-20px) scale(1.35) rotate(-13deg);
          }
        }
      `}
    >
      <div role="group" aria-label={label}>
        <div className="pt-row">
          <b className="pt-clip">{label}</b>
          <output className="pt-screen">
            {Math.round(limitValue(count, 0, 999999)) + (i ? 1 : 0)}
          </output>
        </div>
        <div className="shelf">
          {icons.map(([title, color, path], k) => (
            <button
              type="button"
              aria-label={title}
              key={title}
              aria-pressed={i === k + 1}
              onClick={() => set(i === k + 1 ? 0 : k + 1)}
            >
              <svg
                aria-hidden="true"
                width="100%"
                height="35"
                viewBox="0 0 30 30"
              >
                <path d={path} transform="translate(3 5)" fill="#34343a99" />
                <path
                  d={path}
                  transform="translate(3 3)"
                  fill={color}
                  stroke="#fff8"
                  strokeWidth="1.4"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </Housing>
  );
}
