"use client";
import * as React from "react";
import { Housing, limitValue, Glyph } from "../lib/pocket-controls";
import { useTransport } from "../lib/media-deck";
export type VinylLoopProps = {
  label?: string;
  from?: number;
  to?: number;
  speed?: number;
  finish?:
    | "cherry"
    | "tangerine"
    | "lagoon"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onRangeChange?: (from: number, to: number) => void;
  range?: readonly [number, number];
  audioSrc?: string;
};
export default function VinylLoop({
  label = "Side A",
  from = 6,
  to = 66,
  speed = 1,
  finish = "cherry",
  onRangeChange,
  range,
  audioSrc,
}: VinylLoopProps) {
  const [pair, edit] = React.useState<readonly [number, number]>([from, to]);
  const [start, end] = range ?? pair;
  const a = limitValue(start, 0, 99),
    b = limitValue(end, a + 1, 100);
  function set(left: number, right: number) {
    const pair = [left, right] as const;
    edit(pair);
    onRangeChange?.(left, right);
  }
  const deck = useTransport<HTMLAudioElement>(
    audioSrc,
    a,
    b,
    true,
    limitValue(speed, 0.25, 3),
  );
  return (
    <Housing
      finish={finish}
      name="vinyl-loop"
      css={`
        [data-vinyl-loop] .pt-hull {
          background:
            repeating-linear-gradient(
              87deg,
              #603f1810 0 1px,
              transparent 2px 5px
            ),
            linear-gradient(90deg, #d9b989, #ffdfad, #c69b61);
          padding: 13px 14px 2px;
        }
        [data-vinyl-loop] .album {
          display: grid;
          gap: 7px;
          flex: 1;
          justify-items: center;
        }
        [data-vinyl-loop] strong {
          max-width: 100%;
          font: 700 italic 18px Georgia;
        }
        [data-vinyl-loop] .record {
          position: relative;
          width: 46%;
          aspect-ratio: 1;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background:
            conic-gradient(
              #fff0,
              #fff4 8%,
              transparent 19% 48%,
              #fff4 59%,
              transparent 74%
            ),
            repeating-radial-gradient(#222 0 1.2px, #141415 1.5px 2.7px);
          box-shadow:
            0 0 0 2px #14151a,
            0 3px 5px #0009;
          animation: ptDisc linear infinite;
        }
        [data-vinyl-loop] .record:after {
          position: absolute;
          content: "";
          inset: 29%;
          border-radius: 50%;
          background:
            radial-gradient(
              circle,
              #96969a 0 6%,
              #141415 7% 10%,
              transparent 12% 56%,
              #fff3 57% 58%,
              transparent 59%
            ),
            var(--shell);
        }
        [data-vinyl-loop] i {
          position: absolute;
          inset: 38% 43% 58%;
          background: white;
          z-index: 1;
        }
        @keyframes ptDisc {
          to {
            transform: rotate(360deg);
          }
        }
        [data-vinyl-loop] .points {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          padding: 9px 0 0;
        }
        [data-vinyl-loop] label {
          display: block;
          text-align: center;
          font:
            600 11px ui-monospace,
            monospace;
        }
        [data-vinyl-loop] input {
          cursor: ew-resize;
          display: block;
          width: 100%;
          height: 44px;
          accent-color: var(--base);
        }
      `}
    >
      <div className="pt-hull">
        <audio {...deck.media} />
        <div className="pt-row">
          <div
            className="record"
            style={{
              animationDuration: 3.3 / speed + "s",
              animationPlayState: deck.running ? "running" : "paused",
            }}
          >
            <i />
          </div>
          <div className="album">
            <strong className="pt-clip">
              {deck.error ? "Unavailable" : label}
            </strong>
            <span className="pt-mono">{deck.time(deck.position)}</span>
            <div className="pt-row">
              <button
                type="button"
                onClick={deck.toggle}
                className="pt-key pt-lit"
                aria-label={deck.running ? "Pause" : "Play"}
              >
                <Glyph
                  d={deck.running ? "M8 5v14M16 5v14" : "M6 4l13 8-13 8Z"}
                />
              </button>
              <button
                type="button"
                aria-label="Replay selection"
                className="pt-key"
                onClick={() => deck.seek(a)}
              >
                <Glyph d="M4 6v6h6M4 12a8 8 0 1 1 3 6" />
              </button>
            </div>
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
