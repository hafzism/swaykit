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
