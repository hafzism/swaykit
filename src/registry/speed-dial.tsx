"use client";
import * as React from "react";
import { NavSurface, NavIcon, type NavList } from "../lib/nav-kit";
import { choiceLabels } from "../lib/choice-labels";
export type SpeedDialProps = NavList & {
  onAction?: (action: string) => void;
  defaultOpen?: boolean;
};
export default function SpeedDial({
  label = "Create",
  options = "Draft,Folder,Project",
  disabled = false,
  finish = "lacquer",
  defaultOpen = false,
  onAction,
}: SpeedDialProps) {
  const items = choiceLabels(options);
  const [open, toggle] = React.useState(defaultOpen);
  const [last, done] = React.useState("");
  const id = React.useId();
  const ref = React.useRef<HTMLButtonElement>(null);
  const show = open && !disabled;
  function close() {
    ref.current?.focus({ preventScroll: true });
    toggle(false);
  }
  return (
    <div
      data-sk-nav="dial"
      data-finish={finish}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          close();
        }
      }}
    >
      <NavSurface
        css={`
          [data-sk-nav="dial"] {
            width: 278px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 9px;
          }
          [data-sk-nav="dial"] > button {
            background: linear-gradient(
              156deg,
              var(--bright) 9%,
              var(--accent) 56%
            );
            width: 70px;
            height: 70px;
            border-radius: 50%;
            color: white;
            box-shadow:
              var(--shine),
              0 5px 0 var(--deep),
              0 8px 0 #232327,
              0 14px 18px #0004;
          }
          [data-sk-nav="dial"] > button svg {
            transition: transform 0.24s cubic-bezier(0.2, 1.5, 0.6, 1);
          }
          [data-sk-nav="dial"] > button[aria-expanded="true"] svg {
            transform: rotate(135deg);
          }
          [data-sk-nav="dial"] > button:enabled:active {
            transform: translateY(5px);
          }
          [data-sk-nav="dial"] [role="group"] {
            order: -1;
            width: 100%;
            display: flex;
            justify-content: center;
            padding: 10px 5px 14px;
            gap: 5px;
            flex-wrap: wrap;
            max-height: 122px;
            overflow: auto;
          }
          [data-sk-nav="dial"] [role="group"][hidden] {
            display: none;
          }
          [data-sk-nav="dial"] [role="group"] button {
            background: var(--paper);
            box-shadow: var(--lift);
            border-radius: 11px;
            flex: 1 1 52px;
            max-width: 110px;
            padding: 5px;
            font-size: 12px;
            animation: sk-nav-pop 0.26s cubic-bezier(0.2, 1.42, 0.6, 1) both;
          }
          [data-sk-nav="dial"] [role="group"] button:hover {
            background: #fff;
          }
          [data-sk-nav="dial"] [role="status"] {
            padding-top: 6px;
            max-width: 100%;
          }
          @keyframes sk-nav-pop {
            from {
              opacity: 0;
              translate: 0 13px;
              scale: 0.66;
            }
          }
        `}
      />
      <button
        type="button"
        ref={ref}
        aria-label={label || "Actions"}
        disabled={disabled || !items.length}
        aria-expanded={show}
        aria-controls={id}
        onClick={() => toggle(!open)}
      >
        <NavIcon name="plus" size={34} />
      </button>
      <div id={id} role="group" hidden={!show} aria-label={label || "Actions"}>
        {items.map((name, i) => (
          <button
            key={name}
            type="button"
            style={{ animationDelay: Math.min(i, 6) * 31 + "ms" }}
            onClick={() => {
              close();
              done(name);
              onAction?.(name);
            }}
          >
            <span className="sk-n-cut">{name}</span>
          </button>
        ))}
      </div>
      <span className="sk-n-cut sk-n-mono" role="status">
        {last || label}
      </span>
    </div>
  );
}
