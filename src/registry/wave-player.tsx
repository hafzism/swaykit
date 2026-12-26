"use client";
import * as React from "react";
import { Housing, limitValue, Glyph } from "../lib/pocket-controls";
import { useTransport } from "../lib/media-deck";
export type WavePlayerProps = {
  label?: string;
  rate?: number;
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
  onSeek?: (percent: number) => void;
  audioSrc?: string;
};
export default function WavePlayer({
  label = "Voice memo",
  rate = 1,
  loop = false,
  finish = "tangerine",
  onSeek,
  audioSrc,
}: WavePlayerProps) {
  const deck = useTransport<HTMLAudioElement>(
    audioSrc,
    0,
    100,
    loop,
    limitValue(rate, 0.25, 4),
    onSeek,
  );
  const [peaks, plot] = React.useState<number[]>([]);
  React.useEffect(() => {
    plot([]);
    if (!audioSrc || !window.AudioContext) return;
    let dead = false;
    const abort = new AbortController();
    async function draw(url: string) {
      const response = await fetch(url, { signal: abort.signal });
      const file = await response.blob();
      if (dead || file.size > 12 * 1024 * 1024) return;
      const decoder = new OfflineAudioContext(1, 1, 12000);
      const data = await decoder.decodeAudioData(await file.arrayBuffer());
      const samples = data.getChannelData(0),
        block = Math.ceil(samples.length / 46);
      const heights = Array.from({ length: 46 }, (_, i) => {
        let high = 0;
        for (let j = i * block; j < (i + 1) * block && j < samples.length; j++)
          high = Math.max(high, Math.abs(samples[j]));
        return high;
      });
      const max = Math.max(0.01, ...heights);
      if (!dead) plot(heights.map((y) => y / max));
    }
    void draw(audioSrc).catch(() => {});
    return () => {
      dead = true;
      abort.abort();
    };
  }, [audioSrc]);
  const lines = peaks.length
    ? peaks
    : Array.from({ length: 46 }, (_, i) =>
        audioSrc
          ? 0.12
          : Math.abs(Math.cos(i / 6)) * (((i * 19) % 11) / 18 + 0.38),
      );
  return (
    <Housing
      finish={finish}
      name="wave-player"
      css={`
        [data-wave-player] .pt-hull {
          background:
            repeating-linear-gradient(0deg, #fff1 0 1px, #2221 1px 2px),
            linear-gradient(135deg, #a5a7ae, #fafaf7, #b4b3b6);
          padding: 17px;
          border-radius: 21px;
        }
        [data-wave-player] .pt-screen {
          height: 73px;
          padding: 4px 8px;
          display: flex;
          align-items: center;
          position: relative;
          gap: 2px;
          margin: 13px 0;
        }
        [data-wave-player] .pt-screen:focus-within {
          outline: 3px solid #1276dc;
        }
        [data-wave-player] i {
          flex: 1;
          background: var(--lamp);
          box-shadow: 0 0 3px currentColor;
          border-radius: 3px;
        }
        [data-wave-player] button {
          min-width: 44px;
        }
        [data-wave-player] output {
          font: 600 clamp(11px, 4.6cqw, 15px) monospace;
          letter-spacing: -0.03em;
        }
        [data-wave-player] .pt-mono {
          padding: 5px 8px;
          color: #fff;
          background: var(--base);
          border-radius: 5px;
        }
      `}
    >
      <div className="pt-hull">
        <audio {...deck.media} />
        <div className="pt-row">
          <strong className="pt-clip">
            {deck.error ? "Audio unavailable" : label}
          </strong>
          <span className="pt-mono">{rate}×</span>
        </div>
        <div className="pt-screen">
          {lines.map((y, i) => (
            <i
              key={i}
              style={{
                height: 8 + y * 84 + "%",
                opacity: (i * 100) / 46 <= deck.position ? 1 : 0.36,
              }}
            />
          ))}
          <input
            className="pt-off"
            type="range"
            aria-label="Seek"
            value={deck.position}
            min="0"
            max="100"
            step=".1"
            onChange={(e) => deck.seek(Number(e.target.value))}
          />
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
          <button
            type="button"
            onClick={() => deck.seek(0)}
            aria-label="Return to start"
          >
            <Glyph d="M5 5v14M19 5 8 12l11 7Z" />
          </button>
          <output>
            {deck.time(deck.position)} / {deck.time(100)}
          </output>
        </div>
      </div>
    </Housing>
  );
}
