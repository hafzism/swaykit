"use client";
import * as React from "react";
import { Housing, limitValue, Glyph } from "../lib/pocket-controls";
import { useTransport } from "../lib/media-deck";
import { TravelPrint } from "../lib/print-art";
export type ClipTrimmerProps = {
  label?: string;
  from?: number;
  to?: number;
  loop?: boolean;
  finish?:
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onRangeChange?: (from: number, to: number) => void;
  range?: readonly [number, number];
  videoSrc?: string;
};
export default function ClipTrimmer({
  label = "Scene 08",
  from = 15,
  to = 84,
  loop = true,
  finish = "tangerine",
  onRangeChange,
  range,
  videoSrc,
}: ClipTrimmerProps) {
  const [pair, edit] = React.useState<readonly [number, number]>([from, to]);
  const [start, end] = range ?? pair;
  const a = limitValue(start, 0, 99),
    b = limitValue(end, a + 1, 100);
  function set(left: number, right: number) {
    const pair = [left, right] as const;
    edit(pair);
    onRangeChange?.(left, right);
  }
  const deck = useTransport<HTMLVideoElement>(videoSrc, a, b, loop);
  return (
    <Housing
      finish={finish}
      name="clip-trimmer"
      css={`
        [data-clip-trimmer] .film {
          padding: 11px 12px 2px;
          background: linear-gradient(#47494c, #1b1c20);
          color: #faf8ef;
        }
        [data-clip-trimmer] .cut {
          position: relative;
          overflow: hidden;
          background: #161616;
          border-radius: 9px;
          height: 94px;
          margin-bottom: 10px;
        }
        [data-clip-trimmer] video {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        [data-clip-trimmer] .tracks {
          display: flex;
          width: 150%;
          height: 100%;
          gap: 2px;
        }
        [data-clip-trimmer] .tracks span {
          flex: 1;
          position: relative;
        }
        [data-clip-trimmer] .cut .pt-mono {
          position: absolute;
          top: 6px;
          left: 6px;
          max-width: 94%;
          padding: 4px 7px;
          border-radius: 4px;
          background: #111a;
          color: white;
        }
        [data-clip-trimmer] .timeline {
          position: relative;
          flex: 1;
          margin: 0 6px;
          height: 26px;
          border-radius: 3px;
          background:
            repeating-linear-gradient(90deg, #111a 0 2px, transparent 2px 7px),
            linear-gradient(#b2bcc9, #575d6a);
        }
        [data-clip-trimmer] .timeline i {
          position: absolute;
          inset-block: 0;
          border: 2px solid var(--light);
          border-inline-width: 5px;
          background: #fff2;
        }
        [data-clip-trimmer] .timeline b {
          position: absolute;
          inset-block: -4px;
          border-left: 2px solid #fff;
        }
        [data-clip-trimmer] .points {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          padding: 9px 0 0;
        }
        [data-clip-trimmer] label {
          display: block;
          text-align: center;
          font:
            600 11px ui-monospace,
            monospace;
        }
        [data-clip-trimmer] input {
          cursor: ew-resize;
          display: block;
          width: 100%;
          height: 44px;
          accent-color: var(--base);
        }
        [data-clip-trimmer] .timeline input {
          height: 44px;
          top: -9px;
        }
        [data-clip-trimmer] .points input {
          accent-color: var(--light);
        }
      `}
    >
      <div className="film pt-hull">
        <div className="cut">
          {videoSrc ? (
            <video {...deck.media} muted playsInline aria-label={label} />
          ) : (
            <div
              className="tracks"
              style={{ transform: "translateX(-" + deck.position / 3 + "%)" }}
            >
              {[0, 1, 2].map((i) => (
                <span key={i}>
                  <TravelPrint index={i} />
                </span>
              ))}
            </div>
          )}
          <span className="pt-mono pt-clip">
            {deck.error ? "Video unavailable" : label}
          </span>
        </div>
        <div className="pt-row">
          <button
            type="button"
            onClick={deck.toggle}
            className="pt-key pt-lit"
            aria-label={deck.running ? "Pause" : "Play"}
          >
            <Glyph d={deck.running ? "M8 5v14M16 5v14" : "M6 4l13 8-13 8Z"} />
          </button>
          <div className="timeline">
            <i style={{ left: a + "%", width: b - a + "%" }} />
            <b style={{ left: deck.position + "%" }} />
            <input
              className="pt-off"
              aria-label="Seek"
              type="range"
              min="0"
              max="100"
              value={deck.position}
              step=".1"
              onChange={(e) => deck.seek(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="points">
          <label>
            In · {deck.time(a)}
            <input
              type="range"
              aria-label="In point"
              min="0"
              max={b - 1}
              value={a}
              onChange={(e) => set(Number(e.target.value), b)}
            />
          </label>
          <label>
            Out · {deck.time(b)}
            <input
              type="range"
              aria-label="Out point"
              min={a + 1}
              max="100"
              value={b}
              onChange={(e) => set(a, Number(e.target.value))}
            />
          </label>
        </div>
      </div>
    </Housing>
  );
}
