"use client";
import * as React from "react";

const enamels = {
  tangerine: ["#ff8941", "#d3440a", "#762406", "#ffe6bb"],
  lagoon: ["#17a6a6", "#06626b", "#06393c", "#95f9e3"],
  cherry: ["#ff6050", "#b11625", "#650c17", "#ffe6ac"],
  olive: ["#799560", "#3b593c", "#243522", "#c4fa7a"],
  ink: ["#545a63", "#252834", "#0f1118", "#ffe68b"],
  cobalt: ["#538afd", "#204db6", "#0a226e", "#bae8ff"],
  plum: ["#a872b3", "#613876", "#341937", "#ffe2fc"],
  brass: ["#ba8340", "#825125", "#462a18", "#f8daa2"],
};
export const limitValue = (v: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Number.isFinite(v) ? v : min));
export function listText(s: string) {
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}
export function useSetting<T>(
  value: T | undefined,
  initial: T,
  change?: (x: T) => void,
) {
  const [local, set] = React.useState(initial);
  const current = value ?? local;
  const update = (x: T) => {
    if (value === undefined) set(x);
    if (x !== current) change?.(x);
  };
  return [current, update] as const;
}
export function Housing({
  finish,
  name,
  css,
  children,
}: {
  finish: keyof typeof enamels;
  name: string;
  css: string;
  children: React.ReactNode;
}) {
  const [light, base, deep, lamp] = enamels[finish] ?? enamels.ink;
  return (
    <div
      data-pocket-ui=""
      {...{ ["data-" + name]: "" }}
      style={
        {
          "--light": light,
          "--base": base,
          "--deep": deep,
          "--lamp": lamp,
        } as React.CSSProperties
      }
    >
      <style>
        {`
:where([data-pocket-ui]){position:relative;isolation:isolate;display:block;min-width:0;width:315px;max-width:100%;box-sizing:border-box;container-type:inline-size;color:#282932;font:550 14px/1.3 system-ui,sans-serif;letter-spacing:-.02em;direction:ltr;text-align:left;overflow-wrap:anywhere;color-scheme:light;--shade:0 1px 0 #fff9 inset,0 -2px 0 #0003 inset,0 3px 1px #17151f,0 5px 7px #0006;--paper:linear-gradient(165deg,#fefdf9 5%,#e5e1d9 95%);--shell:linear-gradient(165deg,var(--light),var(--base) 50%,var(--deep));--edge:0 0 0 1px #0006,0 2px 1px #fffa inset,0 -2px 1px #0002 inset,0 4px var(--deep),0 6px 5px #0003,0 14px 20px -5px #20191360;--type:600 11px/1.3 ui-monospace,monospace}
:where([data-pocket-ui]) *,:where([data-pocket-ui]) *::before,:where([data-pocket-ui]) *::after{box-sizing:border-box;min-width:0}
:where([data-pocket-ui]) button,:where([data-pocket-ui]) input,:where([data-pocket-ui]) textarea,:where([data-pocket-ui]) select{font:inherit;color:inherit;margin:0;letter-spacing:inherit}
:where([data-pocket-ui]) button{border:0;background:transparent;padding:0;min-height:44px;display:inline-grid;place-items:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .15s,background .2s,box-shadow .15s,filter .2s}
:where([data-pocket-ui]) button:disabled{cursor:default;opacity:.55}
:where([data-pocket-ui]) button:enabled:hover{filter:brightness(1.055)}
:where([data-pocket-ui]) button:enabled:active{transform:translateY(2px) scale(.98)}
:where([data-pocket-ui]) :focus-visible{outline:2px solid white;box-shadow:0 0 0 5px #0b55fb;outline-offset:1px;z-index:2}
:where([data-pocket-ui]) .pt-key{padding:5px 11px;min-width:44px;background:linear-gradient(#fff,#cfccc9);color:#25232b;font-size:13px;font-weight:690;box-shadow:var(--shade);border-radius:10px}
:where([data-pocket-ui]) .pt-lit{color:white;text-shadow:0 1px 2px #0005;background:var(--shell)}
:where([data-pocket-ui]) .pt-hull{padding:14px;border-radius:19px;background:var(--paper);box-shadow:var(--edge)}
:where([data-pocket-ui]) .pt-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
:where([data-pocket-ui]) .pt-mono{font:var(--type);letter-spacing:.06em;text-transform:uppercase}
:where([data-pocket-ui]) .pt-screen{background:linear-gradient(152deg,#414542,#151816 84%);box-shadow:0 2px 4px #000c inset,0 1px 1px #fff9;color:var(--lamp);border:1px solid #161716;border-radius:7px;font:var(--type);text-shadow:0 0 8px currentColor}
:where([data-pocket-ui]) .pt-off{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
:where([data-pocket-ui]) .pt-clip{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
@media(prefers-reduced-motion:reduce){:where([data-pocket-ui]) *,:where([data-pocket-ui]) *::before,:where([data-pocket-ui]) *::after{transition:none!important;animation:none!important}}
` + css}
      </style>
      {children}
    </div>
  );
}
export function Glyph({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

// Timeline gestures still work in silent preview mode before a file is supplied.
export function useTransport<E extends HTMLMediaElement>(
  src: string | undefined,
  start = 0,
  end = 100,
  loop = false,
  rate = 1,
  onSeek?: (percent: number) => void,
) {
  const ref = React.useRef<E>(null);
  const [position, move] = React.useState(start);
  const [running, run] = React.useState(false);
  const [seconds, duration] = React.useState(30);
  const [error, warn] = React.useState(false);
  const span = Number.isFinite(seconds) && seconds > 0 ? seconds : 30;
  const bound = (n: number) => Math.min(end, Math.max(start, n));
  const seek = (n: number) => {
    const percent = bound(n);
    if (src && ref.current?.readyState)
      ref.current.currentTime = (percent * span) / 100;
    move(percent);
    onSeek?.(percent);
  };
  const pending = React.useRef(0);
  React.useEffect(() => {
    const el = ref.current;
    run(false);
    move(start);
    warn(false);
    duration(30);
    return () => {
      pending.current++;
      el?.pause();
    };
    // Range changes below reposition the playhead without unloading a track.
  }, [src]);
  React.useEffect(() => {
    if (ref.current) ref.current.playbackRate = rate;
    if (position < start || position > end) {
      const p = bound(position);
      move(p);
      if (src && ref.current?.readyState)
        ref.current.currentTime = (span * p) / 100;
    }
  }, [rate, start, end]);
  React.useEffect(() => {
    if (!running || src) return;
    const t = window.setInterval(
      () =>
        move((n) =>
          n >= end ? (loop ? start : end) : Math.min(n + rate / 6, end),
        ),
      50,
    );
    return () => window.clearInterval(t);
  }, [running, src, rate, start, end, loop]);
  React.useEffect(() => {
    if (!src && !loop && position >= end) run(false);
  }, [position, end, loop, src]);
  async function toggle() {
    if (running) {
      pending.current++;
      ref.current?.pause();
      run(false);
      return;
    }
    if (position >= end - 0.01) seek(start);
    if (!src) {
      run(true);
      return;
    }
    const id = ++pending.current;
    try {
      if (!ref.current) return;
      warn(false);
      await ref.current.play();
      if (id === pending.current) run(true);
    } catch {
      if (id === pending.current) {
        warn(true);
        run(false);
      }
    }
  }
  const media = {
    src,
    ref,
    preload: "metadata",
    onError: () => {
      if (src) {
        warn(true);
        run(false);
      }
    },
    onLoadedMetadata: (e: React.SyntheticEvent<E>) => {
      const el = e.currentTarget;
      if (!Number.isFinite(el.duration) || !el.duration) return;
      duration(el.duration);
      el.playbackRate = rate;
      el.currentTime = (start * el.duration) / 100;
      move(start);
    },
    onTimeUpdate: (e: React.SyntheticEvent<E>) => {
      const el = e.currentTarget;
      const p = (el.currentTime / el.duration) * 100;
      if (!Number.isFinite(p)) return;
      if (p >= end && !el.paused) {
        if (loop) {
          el.currentTime = (start * el.duration) / 100;
          move(start);
        } else {
          el.pause();
          el.currentTime = (end * el.duration) / 100;
          move(end);
          run(false);
        }
      } else move(bound(p));
    },
    onPause: () => run(false),
    onEnded: () => {
      if (loop && ref.current) {
        ref.current.currentTime = (span * start) / 100;
        void ref.current
          .play()
          .then(() => run(true))
          .catch(() => warn(true));
      } else run(false);
    },
  };
  function time(percent: number) {
    const s = Math.floor((span * percent) / 100);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  return {
    position: bound(position),
    running,
    error,
    toggle,
    seek,
    media,
    time,
  };
}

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
