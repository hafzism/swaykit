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

export type SplitPrintProps = {
  images?: readonly string[];
  before?: string;
  after?: string;
  label?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (split: number) => void;
  finish?: "black" | "silver" | "brass";
  vertical?: boolean;
};
export default function SplitPrint({
  images = [],
  before = "Day",
  after = "Dusk",
  label = "Image comparison",
  value,
  defaultValue = 48,
  onValueChange,
  finish = "black",
  vertical = false,
}: SplitPrintProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const n = value ?? local;
  const level = Number.isFinite(n)
    ? Math.min(100, Math.max(0, Math.round(n)))
    : 50;
  const clip = vertical
    ? "inset(" + level + "% 0 0 0)"
    : "inset(0 0 0 " + level + "%)";
  return (
    <div
      data-sk-split={finish}
      data-vertical={vertical}
      style={{ "--cut": level + "%" } as React.CSSProperties}
    >
      <style>{`
 [data-sk-split]{--case:linear-gradient(145deg,#575657,#151616 42%,#393936);box-sizing:border-box;position:relative;direction:ltr;display:block;width:344px;max-width:100%;min-width:0;padding:8px;background:var(--case);border-radius:17px;box-shadow:inset 0 1px 1px #fff9,0 0 0 1px #171915,0 3px #252424,0 7px 8px #16181844,0 23px 21px -14px #16181865}
 [data-sk-split=silver]{--case:linear-gradient(135deg,#fff,#989a9b 40%,#e6e4de 76%,#a4a3a0)}
 [data-sk-split=brass]{--case:linear-gradient(135deg,#f5daad,#a2692c,#eac280)}
 [data-sk-split] .sk-compare{position:relative;aspect-ratio:1.65;min-height:121px;border-radius:10px;box-shadow:0 1px 2px #fff7,0 -2px 2px #0009;overflow:hidden;background:#252828}
 [data-sk-split] .sk-compare>div{position:absolute;inset:0}
 [data-sk-split] small{position:absolute;left:9px;bottom:8px;font:600 10px/1.4 system-ui;color:white;background:#101020aa;border-radius:5px;padding:3px 7px;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 [data-sk-split] .sk-compare>div+div small{left:auto;right:9px}
 [data-sk-split][data-vertical=true] div:first-child>small{top:8px;bottom:auto}
 [data-sk-split] .sk-split-rule{position:absolute;top:0;bottom:0;left:var(--cut);width:2px;display:grid;place-items:center;align-content:center;justify-content:center;transform:translateX(-50%);background:white;box-shadow:0 0 4px #0006}
 [data-sk-split][data-vertical=true] .sk-split-rule{width:100%;height:2px;top:var(--cut);left:0;transform:translateY(-50%)}
 [data-sk-split] .sk-split-rule svg{width:37px;height:37px;border-radius:50%;background:linear-gradient(#fff,#ddd 56%,#a09f9f);box-shadow:0 2px 0 #888,0 3px 5px #0009,inset 0 0 0 2px #fff9}
 [data-sk-split][data-vertical=true] .sk-split-rule svg{transform:rotate(90deg)}
 [data-sk-split] input{position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;touch-action:pan-y;opacity:0}
 [data-sk-split][data-vertical=true] input{writing-mode:vertical-lr;cursor:ns-resize;touch-action:pan-x}
 [data-sk-split]:has(:focus-visible){outline:3px solid #1577ff;outline-offset:6px}
 `}</style>
      <div className="sk-compare">
        <div>
          <TravelPrint src={images[0]} alt={before} />
          <small>{before}</small>
        </div>
        <div style={{ clipPath: clip }}>
          <TravelPrint src={images[1]} index={1} alt={after} />
          <small>{after}</small>
        </div>
        <span className="sk-split-rule">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path
              d="M16 15l-5 5 5 5m8-10 5 5-5 5"
              stroke="#333"
              strokeWidth="2.4"
              fill="none"
            />
          </svg>
        </span>
        <input
          aria-label={label || "Image comparison"}
          type="range"
          min={0}
          max={100}
          value={level}
          aria-orientation={vertical ? "vertical" : "horizontal"}
          aria-valuetext={level + "% " + before}
          onChange={(e) => {
            const x = Number(e.currentTarget.value);
            if (value === undefined) setLocal(x);
            onValueChange?.(x);
          }}
        />
      </div>
    </div>
  );
}
