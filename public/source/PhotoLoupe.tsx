"use client";
import * as React from "react";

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

export type PhotoLoupeProps = {
  imageSrc?: string;
  alt?: string;
  zoom?: number;
  finish?: "nickel" | "gold" | "graphite";
  scene?: "lake" | "sunset" | "night";
  onPositionChange?: (x: number, y: number) => void;
};
export default function PhotoLoupe({
  imageSrc,
  alt = "Lake study",
  zoom = 2.4,
  finish = "nickel",
  scene = "lake",
  onPositionChange,
}: PhotoLoupeProps) {
  const [pos, set] = React.useState([54, 74]);
  const active = React.useRef<number | null>(null);
  const scale = Number.isFinite(zoom) ? Math.min(6, Math.max(1, zoom)) : 2;
  const index = scene === "night" ? 2 : scene === "sunset" ? 1 : 0;
  function move(x: number, y: number) {
    const clamp = (n: number) => Math.round(Math.max(0, Math.min(100, n)));
    set([clamp(x), clamp(y)]);
    onPositionChange?.(clamp(x), clamp(y));
  }
  function follow(e: React.PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    move(
      ((e.clientX - r.left) / r.width) * 100,
      ((e.clientY - r.top) / r.height) * 100,
    );
  }
  const [x, y] = pos;
  const photo = <TravelPrint index={index} src={imageSrc} />;
  return (
    <div data-sk-loupe={finish}>
      <style>{`
 [data-sk-loupe]{width:306px;max-width:100%;min-width:0;background:linear-gradient(140deg,#fffdf8,#f5f1e8);padding:9px;box-sizing:border-box;border-radius:4px;border:1px solid #0002;box-shadow:0 2px #d3d2ca,0 3px 5px #0003,0 18px 22px -10px #20170e4d;--ring:#828487}
 [data-sk-loupe=gold]{--ring:#bb802a}
 [data-sk-loupe=graphite]{--ring:#24272a}
 [data-sk-loupe] button{display:block;position:relative;aspect-ratio:1.63;width:100%;border:0;padding:0;cursor:crosshair;container-type:size;touch-action:none;user-select:none;background:#213944}
 [data-sk-loupe] button:focus-visible{outline:3px solid #1772dd;outline-offset:4px}
 [data-sk-loupe] .sk-glass{display:block;position:absolute;width:39%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--ring);box-shadow:0 6px 2px #191b1dc9,2px 14px 14px #111a,inset 0 2px 1px #ffffff9c;pointer-events:none}
 [data-sk-loupe] .sk-glass:before{content:"";position:absolute;inset:1%;border-radius:50%;background:repeating-conic-gradient(#0005 0deg,transparent .9deg 2deg),conic-gradient(from 135deg,#1116,#fff8,#0004,#fff,transparent,#0005)}
 [data-sk-loupe] .sk-glass>span{display:block;position:absolute;inset:9%;border-radius:50%;overflow:hidden;background:#162630;box-shadow:0 0 0 1.5px #181819,0 1px 0 2px #fff8}
 [data-sk-loupe] .sk-glass i{display:block;position:absolute}
 [data-sk-loupe] .sk-glass>span:after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 7px 3px #0a173884,inset 2px 3px 2px #fff9;background:linear-gradient(135deg,#fff9,#fff1 39%,transparent 40% 79%,#fff7)}
 [data-sk-loupe] .sk-glass b{position:absolute;bottom:-5px;left:50%;translate:-50%;background:#252527;color:white;border-radius:6px;padding:2px 5px;font:10px/1.2 monospace}
 `}</style>
      <button
        type="button"
        aria-label={
          alt + ". Move the loupe with the arrow keys or press to centre."
        }
        onKeyDown={(e) => {
          const delta: Record<string, number[]> = {
            ArrowRight: [5, 0],
            ArrowLeft: [-5, 0],
            ArrowUp: [0, -5],
            ArrowDown: [0, 5],
          };
          const step = delta[e.key];
          if (Array.isArray(step)) {
            e.preventDefault();
            move(x + step[0], y + step[1]);
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) move(50, 50);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          active.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          follow(e);
        }}
        onLostPointerCapture={() => (active.current = null)}
        onPointerMove={(e) => {
          if (active.current === e.pointerId || e.pointerType === "mouse")
            follow(e);
        }}
      >
        {photo}
        <span
          className="sk-glass"
          style={{
            left: "clamp(16%, " + x + "%, 84%)",
            top: "clamp(21%, " + y + "%, 79%)",
          }}
          aria-hidden="true"
        >
          <span>
            <i
              style={{
                width: scale * 100 + "cqw",
                height: scale * 100 + "cqh",
                left: "50%",
                top: "50%",
                transform: "translate(-" + x + "%, -" + y + "%)",
              }}
            >
              {photo}
            </i>
          </span>
          <b>{scale}×</b>
        </span>
      </button>
    </div>
  );
}
