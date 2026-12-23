"use client";
import * as React from "react";

export type DialTimePickerProps = {
  label?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (time: string) => void;
  name?: string;
  finish?: "steel" | "midnight" | "sand";
  disabled?: boolean;
};

const wrap = (n: number, count: number) => ((n % count) + count) % count;
const padded = (n: number) => String(n).padStart(2, "0");

export default function DialTimePicker({
  label = "Time",
  defaultValue = "10:08",
  value,
  onValueChange,
  name,
  finish = "steel",
  disabled = false,
}: DialTimePickerProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const active = value ?? local;
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(active) ? active : "00:00";
  const hours = Number(time.slice(0, 2));
  const minutes = Number(time.slice(3));
  const [grip, setGrip] = React.useState<number | null>(null);
  const hidden = React.useRef<HTMLInputElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const button = React.useRef<HTMLButtonElement | null>(null);
  const repeated = React.useRef(false);
  const drag = React.useRef<{
    id: number;
    last: number;
    distance: number;
    unit: number;
    start: number;
  } | null>(null);
  const title = label.trim() || "Time";
  const total = hours * 60 + minutes;

  function change(next: number) {
    const bounded = wrap(next, 1440);
    const result =
      padded(Math.floor(bounded / 60)) + ":" + padded(bounded % 60);
    if (disabled || result === time) return;
    if (value === undefined) setLocal(result);
    onValueChange?.(result);
  }
  const advance = React.useRef((n: number) => change(total + n));
  React.useEffect(() => {
    advance.current = (n) => change(total + n);
  });

  function stop() {
    clearTimeout(timer.current);
    if (button.current) delete button.current.dataset.held;
    button.current = null;
    drag.current = null;
    setGrip(null);
  }
  const initial = value === undefined ? defaultValue : undefined;
  React.useEffect(() => {
    const form = hidden.current?.form;
    function reset(event: Event) {
      stop();
      queueMicrotask(() => {
        if (!event.defaultPrevented && initial !== undefined) setLocal(initial);
      });
    }
    form?.addEventListener("reset", reset);
    window.addEventListener("blur", stop);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("blur", stop);
      form?.removeEventListener("reset", reset);
    };
  }, [initial]);
  React.useEffect(() => {
    if (disabled) stop();
  }, [disabled]);

  function arrow(name: string, delta: number) {
    return (
      <button
        type="button"
        aria-label={(delta > 0 ? "Increase " : "Decrease ") + name}
        disabled={disabled}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          button.current = e.currentTarget;
          button.current.dataset.held = "true";
          repeated.current = false;
          function repeat() {
            if (!button.current) return;
            repeated.current = true;
            advance.current(delta);
            timer.current = setTimeout(repeat, 105);
          }
          timer.current = setTimeout(repeat, 400);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget !== button.current) return;
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left - 6 ||
            e.clientX > rect.right + 6 ||
            e.clientY < rect.top - 6 ||
            e.clientY > rect.bottom + 6
          ) {
            repeated.current = true;
            stop();
          }
        }}
        onPointerUp={stop}
        onLostPointerCapture={stop}
        onPointerCancel={stop}
        onClick={(e) => {
          if (!repeated.current || !e.detail) change(total + delta);
          repeated.current = false;
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 14 9" width="14" height="9">
          <path
            d={delta > 0 ? "M2 7L7 2L12 7" : "M2 2L7 7L12 2"}
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    );
  }
  function wheel(unit: number) {
    const hour = unit === 60;
    const reading = hour ? hours : minutes;
    const max = hour ? 23 : 59;
    const name = hour ? "hours" : "minutes";
    return (
      <div className="sk-clock-wheel">
        {arrow(name, unit)}
        <div
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          aria-label={hour ? "Hours" : "Minutes"}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={reading}
          data-turning={grip === unit || undefined}
          onKeyDown={(e) => {
            if (disabled || e.altKey || e.metaKey || e.ctrlKey) return;
            const n =
              e.key === "ArrowUp"
                ? 1
                : e.key === "ArrowDown"
                  ? -1
                  : e.key === "Home"
                    ? -reading
                    : e.key === "End"
                      ? max - reading
                      : e.key === "PageUp"
                        ? hour
                          ? 6
                          : 10
                        : e.key === "PageDown"
                          ? hour
                            ? -6
                            : -10
                          : null;
            if (n === null) return;
            e.preventDefault();
            change(total + n * unit);
          }}
        >
          <span key={reading}>{padded(reading)}</span>
        </div>
        {arrow(name, -unit)}
      </div>
    );
  }
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5,
      y = (e.clientY - box.top) / box.height - 0.5;
    return {
      angle: Math.atan2(x, -y) / (Math.PI * 2),
      radius: Math.hypot(x, y),
    };
  }
  const hourAngle = (hours % 12) * 30 + minutes / 2;
  const minuteAngle = minutes * 6;
  return (
    <>
      <style>{`
    [data-sk-clock]{
      --case:linear-gradient(135deg,#fdfdfb,#dfe0de 54%,#c6c8ca);--side:#96989c;--rim:#fff;
      --face:#15253c;--ink:#f7f3e6;--accent:#ff7439;
      display:flex;align-items:center;justify-content:space-evenly;gap:clamp(4px,4%,14px);
      width:312px;max-width:100%;box-sizing:border-box;position:relative;isolation:isolate;
      padding:11px clamp(7px,4%,13px);border-radius:27px;
      border:1px solid var(--side);background:repeating-linear-gradient(0deg,#fff2 0 1px,transparent 1px 2px),var(--case);
      box-shadow:inset 0 2px 2px var(--rim),inset 0 -2px 2px #0002,0 3px var(--side),0 5px var(--side),
        0 8px 5px #15202c47,0 20px 22px -10px #10121760;
      user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
      direction:ltr
    }
    [data-sk-clock=midnight]{--case:linear-gradient(145deg,#474a51,#202228);--side:#101115;--rim:#fff4;--face:#121518;--accent:#a6eca5}
    [data-sk-clock=sand]{--case:linear-gradient(145deg,#faf1d8,#ccc1a7);--side:#aa9d82;--face:#fffaed;--ink:#233034;--accent:#c93817}
    [data-sk-clock][aria-disabled=true]{opacity:.55}
    [data-sk-clock] .sk-clock-bezel{
      max-width:140px;flex:1;min-width:0;position:relative;padding:5px;border-radius:50%;box-sizing:border-box;
      background:conic-gradient(#c4c6c8,#fefefe 10%,#999b9c,#555 30%,#eeeeee 41%,#777b7c 52%,#c0c2c3,#f5f5f5 71%,#6e6e6e 85%,#c4c6c8);
      box-shadow:inset 0 0 1px 1px #555,0 0 0 1px #000a,0 3px 1px #65676b,0 6px 6px #0005;
    }
    [data-sk-clock] .sk-clock-bezel::after{
      content:"";position:absolute;inset:4px;pointer-events:none;border-radius:50%;
      background:linear-gradient(152deg,#fff4,transparent 34%,#fff1 35%,transparent 50%),radial-gradient(at 90% 95%,#fff2,transparent 40%);
      box-shadow:inset 0 0 0 1px #16191d,inset 0 3px 7px #000b
    }
    [data-sk-clock] .sk-clock-bezel svg{display:block;width:100%;border-radius:50%;background:var(--face);color:var(--ink);cursor:grab;touch-action:none}
    [data-sk-clock] .sk-clock-bezel svg:active{cursor:grabbing}
    [data-sk-clock] .sk-clock-controls{
      display:flex;align-items:center;gap:5px;border:1px solid #161919;background:linear-gradient(#27282c,#141517);
      padding:2px 4px;position:relative;border-radius:14px;
      box-shadow:inset 0 2px 4px #000,0 1px 1px var(--rim)
    }
    [data-sk-clock] .sk-clock-controls::after{
      content:"";position:absolute;width:3px;height:3px;border-radius:50%;background:var(--accent);
      top:calc(50% - 6px);left:calc(50% - 1.5px);box-shadow:0 9px var(--accent);pointer-events:none
    }
    [data-sk-clock] .sk-clock-wheel{display:flex;flex-direction:column;width:44px}
    [data-sk-clock] button{
      position:relative;appearance:none;border:0;background:none;box-shadow:none;padding:0;margin:0;
      cursor:pointer;display:grid;place-items:center;color:#212326;touch-action:manipulation;
      height:44px;width:100%;opacity:1;border-radius:8px
    }
    [data-sk-clock] button::before{
      position:absolute;content:"";inset:4px 0 7px;border-radius:8px;
      background:linear-gradient(#f6f7f6,#d0d0cf 34%,#fafbf9);
      box-shadow:inset 0 1px 1px #fff,0 3px #94979a,0 5px 3px #000a;
      transition:transform .16s cubic-bezier(.22,1.7,.32,1),box-shadow .1s
    }
    [data-sk-clock] button svg{position:relative;transform:translateY(-2px);transition:transform .16s cubic-bezier(.22,1.7,.32,1)}
    [data-sk-clock] button:enabled:is(:active,[data-held])::before{
      transform:translateY(3px);transition-duration:.05s;box-shadow:0 1px #94979a;
    }
    [data-sk-clock] button:enabled:is(:active,[data-held]) svg{transform:translateY(1px);transition-duration:.05s}
    [data-sk-clock] [role=spinbutton]{
      border-radius:4px;overflow:hidden;text-align:center;color:#f7f3e8;
      font:600 23px/42px ui-monospace,monospace;letter-spacing:-.04em;
      background:linear-gradient(#050607,#353739 40%,#08090a);
      box-shadow:0 1px 0 #fff2,inset 0 2px 2px #000;cursor:default
    }
    [data-sk-clock] [data-turning]{color:var(--accent)}
    [data-sk-clock] [role=spinbutton] span{display:block;animation:sk-clock-roll .16s ease-out}
    @keyframes sk-clock-roll{from{transform:translateY(-65%) rotateX(65deg);opacity:.45}}
    [data-sk-clock] :is(button,[role=spinbutton]):focus-visible{outline:2px solid #4a9bff;outline-offset:1px}
    @media(prefers-reduced-motion:reduce){
      [data-sk-clock] button::before,[data-sk-clock] button svg{transition:none}
      [data-sk-clock] [role=spinbutton] span{animation:none}
    }
    `}</style>
      <div
        data-sk-clock={finish}
        role="group"
        aria-label={title}
        aria-disabled={disabled}
      >
        <div className="sk-clock-bezel">
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            onPointerDown={(e) => {
              if (disabled || !e.isPrimary || e.button !== 0) return;
              const { angle, radius } = point(e);
              if (radius < 0.04) return;
              const difference = (a: number) =>
                Math.abs(wrap(angle * 360 - a + 180, 360) - 180);
              const unit =
                radius < 0.3 && difference(hourAngle) <= difference(minuteAngle)
                  ? 60
                  : 1;
              setGrip(unit);
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                id: e.pointerId,
                last: angle,
                distance: 0,
                unit,
                start: total,
              };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              const { angle, radius } = point(e);
              if (radius < 0.04) return;
              d.distance += wrap(angle - d.last + 0.5, 1) - 0.5;
              d.last = angle;
              change(
                d.start +
                  Math.round(d.distance * (d.unit === 60 ? 12 : 60)) * d.unit,
              );
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
          >
            {Array.from({ length: 60 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + i * 6 + " 60 60)"}
                d={i % 5 ? "M60 6v4" : "M60 6v8"}
                stroke="currentColor"
                strokeWidth={i % 5 ? 1 : 2.8}
                opacity={i % 5 ? 0.62 : 1}
              />
            ))}
            {[
              [12, 60, 27.5],
              [3, 97, 64.5],
              [6, 60, 101.5],
              [9, 23, 64.5],
            ].map(([n, x, y]) => (
              <text
                key={n}
                x={x}
                y={y}
                textAnchor="middle"
                fill="currentColor"
                fontFamily="system-ui,sans-serif"
                fontWeight={650}
                fontSize="13"
              >
                {n}
              </text>
            ))}
            <g strokeLinecap="round">
              <path
                transform={"rotate(" + hourAngle + " 60 60)"}
                stroke="currentColor"
                strokeWidth="6"
                d="M60 64V32"
              />
              <path
                transform={"rotate(" + minuteAngle + " 60 60)"}
                stroke="var(--accent)"
                strokeWidth="3.5"
                d="M60 70V18"
              />
            </g>
            <circle cx="60" cy="60" r="5" fill="currentColor" />
            <circle cx="60" cy="60" r="2.5" fill="var(--face)" />
          </svg>
        </div>
        <div className="sk-clock-controls">
          {wheel(60)}
          {wheel(1)}
        </div>
        <input
          ref={hidden}
          type="hidden"
          name={name}
          value={time}
          disabled={disabled}
        />
      </div>
    </>
  );
}
