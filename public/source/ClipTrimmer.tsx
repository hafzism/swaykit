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

// A print of the same lake at three times of day. Generated outlines keep the
// sample self-contained and the horizon aligned when comparing two prints.
const treeLine = Array.from({ length: 40 }, (_, i) => {
  const x = i < 20 ? i * 8 : 500 - (i - 20) * 8;
  const d = i % 20;
  const h = Math.round((38 + ((i * 13) % 38)) * (1 - d / 23));
  const y = 195 + Math.round(d * 4.7);
  return (
    "M" + x + " " + (y - h) + "l" + h * 0.2 + " " + h + "h-" + h * 0.4 + "Z"
  );
}).join("");
export function TravelPrint({
  src,
  index = 0,
  alt = "",
}: {
  src?: string;
  index?: number;
  alt?: string;
}) {
  const id = React.useId();
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    userSelect: "none",
    pointerEvents: "none",
  };
  if (src) return <img src={src} alt={alt} style={style} draggable={false} />;
  const [top, haze, peak, ridge, water, pine, ink] = [
    [
      "#095d89",
      "#ffeeb9",
      "#a6ced5",
      "#337994",
      "#3dadbe",
      "#125365",
      "#092d3d",
    ],
    [
      "#612652",
      "#feaa5d",
      "#f07845",
      "#a33139",
      "#fb9144",
      "#581e37",
      "#281831",
    ],
    [
      "#151c3e",
      "#7494b7",
      "#7a87b3",
      "#293863",
      "#506e9a",
      "#162544",
      "#0a122e",
    ],
  ][index % 3];
  return (
    <svg
      viewBox="0 0 500 340"
      preserveAspectRatio="xMidYMid slice"
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt}
      style={style}
    >
      <defs>
        <linearGradient id={id + "s"} x2="0%" y2="100%">
          <stop stopColor={top} />
          <stop offset="0.66" stopColor={haze} />
        </linearGradient>
        <linearGradient id={id + "w"} x2="0%" y2="100%">
          <stop stopColor={haze} />
          <stop offset=".48" stopColor={water} />
          <stop offset="1" stopColor={ridge} />
        </linearGradient>
      </defs>
      <rect width="500" height="340" fill={"url(#" + id + "s)"} />
      {index % 3 === 2 &&
        Array.from({ length: 93 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 193) % 500}
            cy={(i * i * 7 + 5) % 131}
            r={0.5 + (i % 3) * 0.26}
            fill="white"
          />
        ))}
      <circle
        cx="335"
        cy={78 + (index % 3) * 16}
        r={index % 3 === 2 ? 30 : 49}
        fill="#fff5c8"
      />
      <path
        d="M0 144L76 86L142 150L245 105L319 154L418 96L500 131V226H0Z"
        fill={peak}
      />
      <path
        d="M-10 172L54 124L92 139L178 57L208 96L227 88L321 172L393 135L420 145L500 85V226H0Z"
        fill={ridge}
      />
      <path
        d="M92 139L178 57L208 96L227 88L279 135L223 108L202 123L177 94L142 144L158 106Z"
        fill="#fff3d6"
      />
      <path
        d="M178 57L208 96L227 88L321 172L271 197L219 144L204 147L181 100Z"
        fill={peak}
        opacity=".59"
      />
      <path
        d="M0 115L47 132L104 151L159 182L255 211L312 178L389 183L500 105V229H0Z"
        fill={pine}
      />
      <path
        d="M0 141L101 178L197 205L258 219L340 195L390 202L500 174V250H0Z"
        fill={ink}
      />
      <path d="M0 214H500V340H0Z" fill={"url(#" + id + "w)"} />
      {Array.from({ length: 53 }, (_, i) => (
        <path
          key={i}
          d={
            "M" +
            ((i * 183) % 488) +
            " " +
            (217 + ((i * 19) % 120)) +
            "h" +
            (12 + (i % 6) * 6)
          }
          stroke="#fff5da"
          strokeWidth={i % 4 === 0 ? 2 : 1}
          opacity=".51"
        />
      ))}
      <path d="M239 272h55l-8 7h-39Z" fill={ink} />
      <path d="M265 269v-49l-23 49ZM269 269v-34l20 34Z" fill="#fff4d4" />
      <path
        d="M0 180 Q71 233 183 294L145 296L216 315L68 311L0 330ZM500 176 Q432 236 312 292L412 299L346 307L500 334Z"
        fill={ink}
      />
      <path d={treeLine} fill={ink} />
    </svg>
  );
}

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
