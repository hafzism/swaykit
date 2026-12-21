"use client";
import * as React from "react";

export type AnalogGaugeProps = {
  label?: string;
  unit?: string;
  finish?: "ivory" | "graphite" | "amber";
  threshold?: number;
  defaultValue?: number;
  value?: number;
  onValueChange?: (value: number) => void;
  disabled?: boolean;
};

function clamp(n: number) {
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 0;
}

const angle = (v: number) => 1.2 * v - 60;

const Scale = React.memo(function Scale({ threshold }: { threshold: number }) {
  return (
    <svg
      viewBox="0 0 360 224"
      className="sk-meter-print"
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M77.81 121A118 118 0 0 1 282.19 121"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {Array.from({ length: 51 }, (_, i) => {
        const major = i % 5 === 0,
          red = i * 2 >= threshold;
        const degrees = angle(i * 2);
        return (
          <g
            key={i}
            transform={"rotate(" + degrees + " 180 180)"}
            color={red ? "var(--sk-meter-red)" : "inherit"}
          >
            <path
              stroke="currentColor"
              strokeWidth={major ? 2.75 : 1.1}
              d={"M180 62V" + (major ? 45 : 53)}
            />
            {major && (
              <text
                fill="currentColor"
                textAnchor="middle"
                x="180"
                y="37"
                fontSize="14"
                fontWeight="bold"
              >
                {i * 2}
              </text>
            )}
            {red && (
              <path stroke="currentColor" d="M177.5 66h5" strokeWidth="5" />
            )}
          </g>
        );
      })}
      <path
        d="M93.39 130A100 100 0 0 1 266.61 130"
        stroke="currentColor"
        strokeWidth=".7"
        opacity=".55"
      />
    </svg>
  );
});

export default function AnalogGauge({
  label = "Output",
  unit = "%",
  finish = "ivory",
  threshold = 80,
  defaultValue = 72,
  value,
  onValueChange,
  disabled = false,
}: AnalogGaugeProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const reading = clamp(value ?? internal);
  const redline = clamp(threshold);
  const drag = React.useRef<{ id: number; rect: DOMRect } | null>(null);

  function change(n: number) {
    const next = clamp(n);
    if (disabled || next === reading) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }
  function point(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    const x = (e.clientX - d.rect.left) / d.rect.width - 0.5;
    const y = 180 / 224 - (e.clientY - d.rect.top) / d.rect.height;
    if (y < 0.13) return;
    change(50 + (Math.atan2(x * 360, y * 224) * 150) / Math.PI);
  }
  function rest(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== drag.current?.id) return;
    drag.current = null;
    delete e.currentTarget.dataset.active;
  }
  return (
    <>
      <style>{`
      [data-sk-meter] {
        --sk-meter-red:#c9331a;--sk-meter-face:radial-gradient(ellipse 70% 90% at 52% 75%,#fffdf1,#edead9 72%,#d6cdb5);
        width:min(366px,100%);aspect-ratio:360/224;container-type:inline-size;position:relative;display:block;
        background:linear-gradient(171deg,#48494a,#19191a 60%);color:#26241f;
        font-family:Arial,Helvetica,sans-serif;border-radius:5.4%/8.68%;
        box-shadow:inset 0 1px 2px #fff7,inset 0 0 0 1px #252523,0 2px 0 #111,0 5px 1px #262627,0 8px 5px -1px #0007,0 20px 26px -15px #0005;
        cursor:crosshair;touch-action:none;user-select:none;-webkit-tap-highlight-color:transparent;
      }
      [data-sk-meter=graphite] {
        --sk-meter-red:#ff765c;--sk-meter-face:radial-gradient(ellipse at 50% 90%,#383a3d,#191a1b);color:#f2eee2;
      }
      [data-sk-meter=amber] {
        --sk-meter-red:#a9220c;--sk-meter-face:radial-gradient(ellipse at 55% 75%,#ffedbb,#fcc56d 67%,#ce893c);
      }
      [data-sk-meter][aria-disabled=true] {opacity:.55;cursor:not-allowed}
      [data-sk-meter]:focus-visible {outline:2px solid #888;outline-offset:7px}
      [data-sk-meter] .sk-meter-face {
        position:absolute;inset:5.25%;background:var(--sk-meter-face);border-radius:3.4%/5.5%;overflow:hidden;
        box-shadow:0 1px 1px #fff5,0 -1px 2px #000,inset 0 0 0 2px #0d0d0d;
      }
      [data-sk-meter] .sk-meter-face::after {
        content:"";position:absolute;inset:0;border-radius:inherit;
        background:linear-gradient(132deg,#fff2 12%,#fff0 34%,#fff2 34.3%,#fff0 52%),linear-gradient(175deg,#fff2,transparent 38%);
        box-shadow:inset 0 1.2cqw 3cqw #17120966,inset 0 0 0 2px #111;
      }
      [data-sk-meter] .sk-meter-print {position:absolute;inset:0;width:100%;height:100%;font-family:Arial,Helvetica,sans-serif}
      [data-sk-meter] .sk-meter-label,[data-sk-meter] .sk-meter-reading {
        position:absolute;bottom:12%;white-space:nowrap;text-transform:uppercase;font-size:3.45cqw;line-height:1.3;
        font-weight:700;letter-spacing:.1em;overflow:hidden;text-overflow:ellipsis;max-width:34%
      }
      [data-sk-meter] .sk-meter-label {left:7%}
      [data-sk-meter] .sk-meter-reading {
        right:7%;bottom:10.5%;padding:.6cqw 1.6cqw;font:600 4.3cqw/1.14 ui-monospace,monospace;letter-spacing:.03em;
        color:#fff8e5;background:#232322;border-radius:1cqw;text-transform:none;box-shadow:0 1px 1px #fff9,inset 0 1px 3px #000
      }
      [data-sk-meter] .sk-meter-reading[data-high=true] {color:#ff8d72}
      [data-sk-meter] .sk-meter-needle {
        position:absolute;bottom:19.65%;height:60%;left:49.35%;width:1.3%;
        transform-origin:50% 100%;transition:transform .54s cubic-bezier(.15,1.4,.47,.97);
        filter:drop-shadow(1.6px 2px 1.2px #0004)
      }
      [data-sk-meter][data-active] .sk-meter-needle {transition:transform .08s ease-out}
      [data-sk-meter] .sk-meter-needle::before {
        content:"";position:absolute;inset:0;background:linear-gradient(90deg,#ba2509,#fb461f 45%,#fa7651);
        clip-path:polygon(31% 0,69% 0,100% 100%,0 100%);
      }
      [data-sk-meter] .sk-meter-hub {
        position:absolute;bottom:12.6%;width:9.2%;aspect-ratio:1;left:45.4%;border-radius:50%;
        background:linear-gradient(#575858,#101010);box-shadow:inset 0 1px 1px #fff8,0 2px 3px #0008,0 0 0 1px #101010
      }
      [data-sk-meter] .sk-meter-hub::before {
        content:"";position:absolute;inset:23%;border-radius:50%;background:conic-gradient(#999,#fff,#929292,#fff,#999);box-shadow:0 1px 2px #000
      }
      [data-sk-meter] .sk-meter-hub::after {
        content:"";position:absolute;inset:46% 33%;border-radius:2px;transform:rotate(-30deg);background:#252628;box-shadow:0 1px 1px #fff
      }
      @media(prefers-reduced-motion:reduce){[data-sk-meter] .sk-meter-needle,[data-sk-meter][data-active] .sk-meter-needle{transition:none}}
    `}</style>
      <div
        role="slider"
        data-sk-meter={finish}
        aria-label={label || "Output"}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={reading}
        aria-valuetext={
          reading + " " + unit + (reading >= redline ? ", high" : "")
        }
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          const el = e.currentTarget;
          drag.current = {
            id: e.pointerId,
            rect: el.firstElementChild!.getBoundingClientRect(),
          };
          el.focus({ preventScroll: true });
          el.dataset.active = "true";
          el.setPointerCapture(e.pointerId);
          point(e);
        }}
        onPointerMove={point}
        onLostPointerCapture={rest}
        onPointerCancel={rest}
        onPointerUp={rest}
        onKeyDown={(e) => {
          if (disabled) return;
          const step = e.shiftKey ? 10 : 1;
          const actions: Record<string, number> = {
            ArrowUp: reading + step,
            ArrowDown: reading - step,
            ArrowRight: reading + step,
            ArrowLeft: reading - step,
            PageUp: reading + 10,
            PageDown: reading - 10,
            Home: 0,
            End: 100,
          };
          if (!Object.prototype.hasOwnProperty.call(actions, e.key)) return;
          e.preventDefault();
          change(actions[e.key]);
        }}
      >
        <div className="sk-meter-face" aria-hidden="true">
          <Scale threshold={redline} />
          <span className="sk-meter-label">{label || "Output"}</span>
          <span className="sk-meter-reading" data-high={reading >= redline}>
            {reading}
            {unit.slice(0, 3)}
          </span>
          <span
            className="sk-meter-needle"
            style={{ transform: "rotate(" + angle(reading) + "deg)" }}
          />
          <span className="sk-meter-hub" />
        </div>
      </div>
    </>
  );
}
