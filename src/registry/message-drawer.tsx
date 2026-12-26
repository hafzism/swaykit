"use client";
import * as React from "react";
import { Housing, useSetting, Glyph } from "../lib/pocket-controls";

export type MessageDrawerProps = {
  label?: string;
  subject?: string;
  sender?: string;
  finish?:
    | "lagoon"
    | "tangerine"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onArchiveChange?: (archived: boolean) => void;
  value?: boolean;
};
export default function MessageDrawer({
  label = "Dispatch 04",
  subject = "The new collection",
  sender = "Studio Notes",
  finish = "lagoon",
  onArchiveChange,
  value,
}: MessageDrawerProps) {
  const [archived, save] = useSetting(value, false, onArchiveChange),
    [open, set] = React.useState(false);
  const start = React.useRef<number | null>(null);
  function archive(next: boolean) {
    save(next);
    set(false);
  }
  return (
    <Housing
      finish={finish}
      name="message-drawer"
      css={`
        [data-message-drawer] .drawer {
          background: var(--shell);
          padding: 14px;
          border-radius: 14px;
          box-shadow: var(--edge);
          color: white;
        }
        [data-message-drawer] .pt-row {
          padding: 1px 2px 12px;
        }
        [data-message-drawer] .sleeve {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          background: #181b20;
          box-shadow:
            0 3px 7px #000 inset,
            0 1px #fff7;
        }
        [data-message-drawer] .action {
          position: absolute;
          inset: 0 0 0 auto;
          width: 76px;
          color: var(--lamp);
          font-size: 13px;
        }
        [data-message-drawer] [data-archived="true"] .action {
          width: 100%;
        }
        [data-message-drawer] .letter {
          position: relative;
          background: linear-gradient(165deg, #fffdf3, #dcdad1);
          color: #202020;
          box-shadow: 2px 1px 10px black;
          border-bottom: 3px solid #b6b1a7;
          padding: 16px 4px 16px 16px;
          display: grid;
          grid-template-columns: 1fr 44px;
          align-items: center;
          gap: 4px;
          transition: transform 0.33s cubic-bezier(0.22, 0.86, 0.3, 1);
          border-radius: 8px;
          touch-action: pan-y;
          user-select: none;
          cursor: grab;
        }
        [data-message-drawer] .letter strong {
          display: block;
          margin-bottom: 5px;
          color: var(--deep);
        }
        [data-message-drawer] .letter button {
          border-left: 1px solid #0002;
        }
        [data-message-drawer] [data-open="true"] .letter {
          transform: translateX(-76px);
        }
        [data-message-drawer] [data-archived="true"] .letter {
          transform: translateX(-102%);
        }
      `}
    >
      <div className="drawer" data-open={open} data-archived={archived}>
        <div className="pt-row">
          <span className="pt-mono pt-clip">{label}</span>
          <output className="pt-mono">{archived ? "Archived" : "Inbox"}</output>
        </div>
        <div className="sleeve">
          <button
            type="button"
            className="action"
            disabled={!open && !archived}
            onClick={() => archive(!archived)}
          >
            {archived ? "Undo" : "Archive"}
          </button>
          <div
            className="letter"
            onPointerDown={(e) => {
              if (e.button === 0 && !(e.target as Element).closest("button")) {
                start.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (
                start.current !== null &&
                Math.abs(start.current - e.clientX) > 24
              )
                set(start.current > e.clientX);
            }}
            onLostPointerCapture={() => {
              start.current = null;
            }}
          >
            <div>
              <strong className="pt-clip">{sender}</strong>
              <div className="pt-clip">{subject}</div>
            </div>
            <button
              type="button"
              aria-label={open ? "Close actions" : "Show actions"}
              aria-expanded={open}
              tabIndex={archived ? -1 : 0}
              onClick={() => set(!open)}
            >
              <Glyph d={open ? "M8 4l8 8-8 8" : "M16 4l-8 8 8 8"} />
            </button>
          </div>
        </div>
      </div>
    </Housing>
  );
}
