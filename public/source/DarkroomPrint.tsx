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

export type DarkroomPrintProps = {
  imageSrc?: string;
  alt?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (exposure: number) => void;
  paper?: "pearl" | "sepia" | "mono";
  scene?: "lake" | "sunset" | "night";
};
export default function DarkroomPrint({
  imageSrc,
  alt = "Still water",
  value,
  defaultValue = 0,
  onValueChange,
  paper = "pearl",
  scene = "sunset",
}: DarkroomPrintProps) {
  const [local, set] = React.useState(defaultValue);
  const n = value ?? local;
  const ev = Number.isFinite(n)
    ? Math.min(2, Math.max(-2, Math.round(n * 10) / 10))
    : 0;
  const display = (ev > 0 ? "+" : "") + ev.toFixed(1) + " EV";
  const tone =
    paper === "mono"
      ? "grayscale(1) contrast(1.15)"
      : paper === "sepia"
        ? "sepia(.84)"
        : "saturate(1.17)";
  return (
    <div
      data-sk-darkroom=""
      style={{ "--rotation": ev * 64 + "deg" } as React.CSSProperties}
    >
      <style>{`
 [data-sk-darkroom]{isolation:isolate;position:relative;display:grid;grid-template-columns:1fr 74px;box-sizing:border-box;align-items:center;padding:12px;gap:12px;width:320px;max-width:100%;min-width:0;border-radius:16px;background:linear-gradient(#797b79,#464747 4%,#252625 55%,#333 98%,#545452);box-shadow:inset 0 0 0 1px #222,inset 0 1px 2px #fff,0 3px #111,0 7px 4px #0004,0 20px 18px -11px #14131266;color:#fff;font:11px monospace;container-type:inline-size;direction:ltr}
 [data-sk-darkroom] .sk-proof{padding:8px;min-width:0;background:linear-gradient(145deg,#fffdf7,#e0ddd6);border-radius:2px;box-shadow:0 2px 5px #000a;transform:rotate(-3deg)}
 [data-sk-darkroom] .sk-proof>span{display:block;position:relative;aspect-ratio:1.53;overflow:hidden;background:#444}
 [data-sk-darkroom] .sk-proof>small{display:block;color:#16191c;margin-top:6px;font:italic 14px Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 [data-sk-darkroom] .sk-ev{align-self:center;display:grid;place-items:center;gap:9px}
 [data-sk-darkroom] output{color:#ffaf53;display:block;line-height:24px;width:70px;background:#191610;border-radius:5px;text-align:center;box-shadow:inset 0 2px 2px #000,0 1px 1px #fff4;text-shadow:0 0 5px #ff860579}
 [data-sk-darkroom] label{display:block;position:relative;width:72px;aspect-ratio:1;border-radius:50%;background:repeating-conic-gradient(#eee 0deg 1.4deg,transparent 1.4deg 13deg)}
 [data-sk-darkroom] label span{position:absolute;inset:11%;border-radius:50%;background:repeating-conic-gradient(#2224 0 1.6deg,#fff3 2deg 4deg),conic-gradient(#fbf9f2,#4b4949,#eee,#515355,#eee);box-shadow:0 2px 0 2px #262626,0 5px 6px #000c}
 [data-sk-darkroom] label span:before{content:"";position:absolute;inset:7%;border-radius:50%;background:linear-gradient(140deg,#696968,#292929 58%);box-shadow:inset 1px 1px 1px #fff9}
 [data-sk-darkroom] label span:after{content:"";position:absolute;inset:10% 47%;border-radius:3px;transform:rotate(var(--rotation));background:linear-gradient(#ff8b30 31%,transparent 32%)}
 [data-sk-darkroom] input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}
 [data-sk-darkroom] label:focus-within{outline:2px solid white;outline-offset:3px}
 [data-sk-darkroom] button{background:none;color:#ddd;border:0;min-height:44px;cursor:pointer;margin-block:-7px;font:inherit;touch-action:manipulation}
 [data-sk-darkroom] button:active{color:#ffaf53}
 @container(width<222px){[data-sk-darkroom] .sk-proof{padding:5px}[data-sk-darkroom] .sk-proof>span{aspect-ratio:.77}}
 `}</style>
      <div className="sk-proof">
        <span
          style={{
            filter: tone + " brightness(" + Math.pow(2, ev * 0.7) + ")",
          }}
        >
          <TravelPrint
            src={imageSrc}
            index={scene === "lake" ? 0 : scene === "sunset" ? 1 : 2}
            alt={alt}
          />
        </span>
        <small>{alt}</small>
      </div>
      <div className="sk-ev">
        <output>{display}</output>
        <label>
          <span />
          <input
            type="range"
            min="-2"
            max="2"
            step=".1"
            aria-label="Exposure"
            aria-valuetext={display}
            value={ev}
            onChange={(e) => update(Number(e.currentTarget.value))}
          />
        </label>
        <button type="button" onClick={() => update(0)}>
          Reset
        </button>
      </div>
    </div>
  );
  function update(next: number) {
    if (value === undefined) set(next);
    onValueChange?.(next);
  }
}
