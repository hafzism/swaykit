"use client";
import * as React from "react";
import { Housing, limitValue, Glyph } from "../lib/pocket-controls";

export type PostBoxProps = {
  label?: string;
  placeholder?: string;
  limit?: number;
  finish?:
    | "cobalt"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "plum"
    | "brass";
  onSend?: (text: string) => void;
};
export default function PostBox({
  label = "Postcard",
  placeholder = "Write a note…",
  limit = 140,
  finish = "cobalt",
  onSend,
}: PostBoxProps) {
  const [draft, edit] = React.useState(""),
    [sent, mark] = React.useState(false);
  const max = limitValue(limit, 1, 10000);
  function send() {
    if (!draft.trim() || draft.length > max) return;
    onSend?.(draft.trim());
    edit("");
    mark(true);
  }
  return (
    <Housing
      finish={finish}
      name="post-box"
      css={`
        [data-post-box] .pt-hull {
          background:
            var(--paper) padding-box,
            repeating-linear-gradient(
                -45deg,
                #b42923 0 12px,
                #fff 12px 24px,
                #40748e 24px 36px,
                #fff 36px 48px
              )
              border-box;
          border: 5px solid transparent;
          border-radius: 8px;
          padding: 12px 14px 15px;
        }
        [data-post-box] textarea {
          resize: vertical;
          display: block;
          max-height: 96px;
          min-height: 77px;
          background: repeating-linear-gradient(
            transparent 0 23px,
            #5a84a855 23px 24px
          );
          width: 100%;
          line-height: 24px;
          font: italic 17px/24px Georgia;
          padding: 4px 0;
          border: 0;
          margin: 7px 0;
        }
        [data-post-box] button {
          width: 62px;
        }
        [data-post-box] button:disabled {
          opacity: 0.72;
        }
        [data-post-box] output {
          font-size: 11px;
        }
        [data-post-box] .pt-mono {
          color: var(--deep);
        }
      `}
    >
      <div className="pt-hull">
        <div className="pt-row">
          <span className="pt-mono pt-clip">{label}</span>
          <Glyph d="M2 5h20v14H2zM2 5l10 8 10-8" />
        </div>
        <textarea
          rows={3}
          aria-label={label || "Message"}
          placeholder={placeholder}
          value={draft}
          maxLength={max}
          onChange={(e) => {
            mark(false);
            edit(e.target.value);
          }}
          onKeyDown={(e) => {
            if (
              !e.nativeEvent.isComposing &&
              e.key === "Enter" &&
              (e.metaKey || e.ctrlKey)
            ) {
              e.preventDefault();
              send();
            }
          }}
        />
        <div className="pt-row">
          <output className="pt-mono">
            {sent ? "Posted" : draft.length + " / " + max}
          </output>
          <button
            className="pt-key pt-lit"
            type="button"
            aria-label="Post message"
            disabled={!draft.trim() || draft.length > max}
            onClick={send}
          >
            <Glyph
              d={sent ? "M4 13l5 5L20 6" : "M3 3l18 9-18 9 3-9-3-9M6 12h15"}
            />
          </button>
        </div>
      </div>
    </Housing>
  );
}
