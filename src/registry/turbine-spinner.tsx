"use client";
import * as React from "react";

export type TurbineSpinnerProps = {
  label?: string;
  running?: boolean;
  defaultRunning?: boolean;
  onRunningChange?: (running: boolean) => void;
  /** Shaft speed in revolutions per minute. */
  speed?: number;
  /** Diameter in pixels. The case also fits smaller containers. */
  size?: number;
  finish?: "titanium" | "copper" | "carbon";
  /** Set to false for an inline loading indicator with no controls. */
  interactive?: boolean;
};

const limit = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function TurbineSpinner({
  label = "Loading",
  running,
  defaultRunning = true,
  onRunningChange,
  speed = 48,
  size = 166,
  finish = "titanium",
  interactive = true,
}: TurbineSpinnerProps) {
  const serial = React.useId();
  const bladeId = "vane" + serial;
  const [local, setLocal] = React.useState(defaultRunning);
  const active = running ?? local;
  const rotor = React.useRef<HTMLSpanElement>(null);
  const angle = React.useRef(0);
  const velocity = React.useRef(0);
  const wake = React.useRef(() => {});
  const reduced = React.useRef(false);
  const dragged = React.useRef(false);
  const grip = React.useRef<{
    id: number;
    started: number;
    cx: number;
    cy: number;
    x: number;
    y: number;
    hub: boolean;
    previous: number;
    time: number;
    scale: number;
  } | null>(null);
  const rpm = limit(Number.isFinite(speed) ? speed : 48, 10, 120);
  const diameter = limit(
    Number.isFinite(size) ? size : 166,
    interactive ? 44 : 24,
    220,
  );
  const caption = label.trim() || "Loading";

  function rotate(delta: number) {
    angle.current = (angle.current + delta) % 360;
    if (rotor.current)
      rotor.current.style.transform = "rotate(" + angle.current + "deg)";
  }

  React.useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true,
      frame = 0,
      last = 0;
    const target = active ? rpm * 6 : 0;
    // Exponential spin-up and drag keep the freewheel independent of refresh rate.
    function tick(now: number) {
      frame = 0;
      if (!visible || reduced.current || grip.current || document.hidden)
        return;
      const dt = last ? limit((now - last) / 1000, 0, 0.06) : 0;
      last = now;
      const decay = active || Math.abs(velocity.current) > 80 ? 3.3 : 6;
      velocity.current +=
        (target - velocity.current) * (1 - Math.exp(-dt * decay));
      rotate(velocity.current * dt);
      if (active || Math.abs(velocity.current) > 1)
        frame = requestAnimationFrame(tick);
      else velocity.current = 0;
    }
    function sync() {
      cancelAnimationFrame(frame);
      reduced.current = motion.matches;
      if (reduced.current) velocity.current = 0;
      last = 0;
      if (
        visible &&
        !document.hidden &&
        !grip.current &&
        !motion.matches &&
        (active || velocity.current)
      )
        frame = requestAnimationFrame(tick);
    }
    if (!interactive) grip.current = null;
    wake.current = sync;
    sync();
    // Observe the fixed casing. A rotating square's bounds change every frame.
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
          });
    observer?.observe(rotor.current!.parentElement!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer?.disconnect();
      visible = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [active, rpm, interactive]);

  function start(event: React.PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const cx = box.left + box.width / 2,
      cy = box.top + box.height / 2;
    const x = event.clientX - cx,
      y = event.clientY - cy;
    const hub = Math.hypot(x, y) < box.width * 0.15;
    el.setPointerCapture(event.pointerId);
    dragged.current = false;
    grip.current = {
      id: event.pointerId,
      started: event.timeStamp,
      cx,
      cy,
      x,
      y,
      hub,
      scale: 270 / box.width,
      previous: hub ? x : Math.atan2(y, x),
      time: event.timeStamp,
    };
    velocity.current = 0;
  }
  function turn(event: React.PointerEvent<HTMLButtonElement>) {
    const d = grip.current;
    if (!d || d.id !== event.pointerId) return;
    const x = event.clientX - d.cx,
      y = event.clientY - d.cy;
    if (!dragged.current && Math.hypot(x - d.x, y - d.y) < 4) return;
    dragged.current = true;
    if (!d.hub && Math.hypot(x, y) < 7) return;
    const next = d.hub ? x : Math.atan2(y, x);
    const step = next - d.previous;
    // Unwrap the crossing between +π and -π before differentiating.
    const delta = d.hub
      ? step * d.scale
      : (Math.atan2(Math.sin(step), Math.cos(step)) * 180) / Math.PI;
    const elapsed = Math.max(6, event.timeStamp - d.time);
    velocity.current = limit(
      0.4 * velocity.current + (0.6 * delta * 1000) / elapsed,
      -1100,
      1100,
    );
    rotate(delta);
    d.previous = next;
    d.time = event.timeStamp;
  }
  function drop(event: React.PointerEvent<HTMLButtonElement>) {
    const d = grip.current;
    if (!d || d.id !== event.pointerId) return;
    // A hold brakes only while the finger is down. A quick tap latches.
    if (event.timeStamp - d.started >= 400) dragged.current = true;
    if (event.type !== "pointerup" || event.timeStamp - d.time > 110)
      velocity.current = 0;
    grip.current = null;
    wake.current();
  }
  const props = {
    "data-sk-turbine": finish,
    "data-spinning": active,
    "aria-label": caption,
    style: {
      width: diameter,
      "--unit": diameter / 166 + "px",
    } as React.CSSProperties,
  };
  const fan = (
    <span aria-hidden="true" className="sk-turbine-case">
      <span className="sk-turbine-steel" />
      <span className="sk-turbine-rotor" ref={rotor}>
        <svg viewBox="-100 -100 200 200" fill="none">
          <defs>
            <linearGradient
              id={bladeId}
              gradientUnits="userSpaceOnUse"
              x1="-7"
              y1="-43"
              x2="22"
              y2="-56"
            >
              <stop stopColor="var(--fin-dim)" />
              <stop offset=".3" stopColor="var(--fin-mid)" />
              <stop offset=".66" stopColor="var(--fin-lit)" />
              <stop offset=".96" stopColor="var(--fin-mid)" />
            </linearGradient>
            <g id={bladeId + "-blade"}>
              <path
                d="M-6 -24Q15 -57 23 -94Q8 -99 -6 -97Q-1 -49 -16 -24Z"
                fill="#0c0d10"
              />
              <path
                d="M-5 -30Q10 -56 20 -94Q7 -98 -6 -97Q-1 -49 -15 -25Z"
                fill={"url(#" + bladeId + ")"}
              />
              <path
                d="M-6 -96Q-1 -49 -15 -25"
                stroke="var(--fin-rim)"
                strokeWidth="1.4"
              />
              <path
                d="M-6 -30Q10 -56 20 -94"
                stroke="#15151a"
                strokeWidth="2"
              />
            </g>
          </defs>
          {Array.from({ length: 18 }, (_, i) => (
            <use
              key={i}
              href={"#" + bladeId + "-blade"}
              transform={"rotate(" + i * 20 + ")"}
            />
          ))}
        </svg>
        <span className="sk-turbine-cone">
          <svg viewBox="0 0 64 64">
            <path
              fill="var(--stripe)"
              d="M62 32C62 52 42 64 24 58C7 53 1 32 11 18C19 6 39 6 46 18C53 30 45 42 34 42C26 42 22 35 25 30C26 27 30 26 32 28C37 27 38 33 34 36C41 36 44 29 40 23C35 15 21 17 18 26C13 38 24 51 38 49C47 48 52 40 51 32Z"
            />
          </svg>
        </span>
      </span>
      <span className="sk-turbine-inlet" />
      <span className="sk-turbine-cap" />
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          className="sk-turbine-bolt"
          style={{ transform: "rotate(" + (30 + i * 60) + "deg)" }}
        />
      ))}
      <span className="sk-turbine-mark" />
    </span>
  );
  return (
    <>
      <style>{`
    [data-sk-turbine]{
      --ring:conic-gradient(from 17deg,#787c82,#f5f8f8 9%,#969a9d 18%,#eee 22%,#646667 31%,#b3b6ba 42%,#eceff2 49%,#888a8d 61%,#b3b5ba 67%,#f8fafb 75%,#a9abad 85%,#f7f7f7 91%,#787c82);
      --stripe:#ff792b;--edge:#737579;--fin-lit:#e6e7e5;--fin-mid:#868b91;--fin-dim:#252931;--fin-rim:#f3f3ec;
      display:inline-block;position:relative;vertical-align:middle;align-self:center;max-width:100%;aspect-ratio:1;box-sizing:border-box;
      appearance:none;padding:0;margin:0;border:0;border-radius:50%;background:transparent;isolation:isolate;
    }
    [data-sk-turbine=copper]{
      --ring:conic-gradient(from 20deg,#93432a,#ffd3a5 12%,#cf7c50 22%,#823923 33%,#ffcca4 46%,#b05629 58%,#f8a063 68%,#ffe3c0 76%,#c35f36 87%,#93432a);
      --stripe:#ffda9f;--edge:#7e3d26;--fin-lit:#f9d1ac;--fin-mid:#a4623e;--fin-dim:#432522;--fin-rim:#ffd8b1
    }
    [data-sk-turbine=carbon]{
      --ring:conic-gradient(from 20deg,#101318,#55595e 10%,#27292c 20%,#121317 31%,#414449 42%,#242528 50%,#14151b 62%,#68696d 76%,#292929 85%,#101318);
      --stripe:#baff57;--edge:#111315;--fin-lit:#9fa9ae;--fin-mid:#525860;--fin-dim:#1a1d21;--fin-rim:#a4aaad
    }
    button[data-sk-turbine]{cursor:grab;touch-action:pinch-zoom;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
    button[data-sk-turbine]:focus-visible{outline:3px solid #3875cb;outline-offset:5px}
    button[data-sk-turbine]:active{cursor:grabbing}
    [data-sk-turbine] .sk-turbine-case{
      position:absolute;inset:0;display:block;pointer-events:none;border-radius:50%;container-type:inline-size;
      background:var(--ring);box-shadow:inset 0 1px 1px #fffd,inset 0 -1px 1px #0007,0 calc(2 * var(--unit)) var(--edge),
        0 calc(4 * var(--unit)) 0 #222,0 calc(6 * var(--unit)) calc(5 * var(--unit)) #1b1a1a77,
        0 calc(17 * var(--unit)) calc(20 * var(--unit)) calc(-7 * var(--unit)) #14151766
    }
    [data-sk-turbine] .sk-turbine-case span{display:block;position:absolute;border-radius:50%;inset:0}
    [data-sk-turbine] .sk-turbine-case .sk-turbine-steel{
      inset:2%;background:repeating-conic-gradient(#28201215 0 .45deg,transparent .65deg 1.45deg),var(--ring);
      box-shadow:0 0 0 1px #0005,inset 0 0 0 1px #ffffff60
    }
    [data-sk-turbine] .sk-turbine-case .sk-turbine-rotor{inset:9.5%;background:#0e1013;will-change:transform}
    [data-sk-turbine] svg{display:block;width:100%;height:100%;overflow:visible}
    [data-sk-turbine] .sk-turbine-case .sk-turbine-cone{inset:33%;background:#17181c;box-shadow:0 0 0 .5cqw #131316,0 0 0 .95cqw #9c9c9c,0 0 0 1.5cqw #171819}
    [data-sk-turbine] .sk-turbine-case .sk-turbine-cap{inset:36.25%;background:radial-gradient(circle at 31% 21%,#ffffff6b,transparent 41%),radial-gradient(circle at 45% 39%,transparent 29%,#1011143b 52%,#070709cc 74%);box-shadow:inset 0 0 3px #0a0a0a}
    [data-sk-turbine] .sk-turbine-case .sk-turbine-inlet{
      inset:9.5%;background:radial-gradient(closest-side,transparent 35%,#05060977 39%,transparent 56%,transparent 79%,#07080890 96%,#080911 99%),
        conic-gradient(from 24deg,#14161a55,transparent 19%,#16161655 37%,#19142011 57%,#12162277 62%,#ffffff15 74%,#10121a66 91%,#14161a55);
      box-shadow:0 0 0 .6cqw #111,0 0 0 1cqw #ffffffbb,0 0 0 2.3cqw #202128,0 0 0 2.8cqw #111,inset 0 1cqw 1.5cqw #000b
    }
    [data-sk-turbine] .sk-turbine-case .sk-turbine-bolt{inset:3.1%}
    [data-sk-turbine] .sk-turbine-bolt::after{
      content:"";position:absolute;left:48.7%;top:0;width:2.6%;height:2.6%;border-radius:50%;background:linear-gradient(140deg,#aaa 36%,#171719 39% 60%,#ddd 63%,#767679);
      box-shadow:0 0 0 .45cqw #1119,0 1px 1px #ffffff70
    }
    [data-sk-turbine] .sk-turbine-case .sk-turbine-mark{
      inset:3.4% 46.5% auto;height:2%;background:#19191b;box-shadow:0 0 0 1px #17171b80,0 1px 0 1px #ffffff6b;
    }
    [data-sk-turbine][data-spinning=true]:not(:active) .sk-turbine-case .sk-turbine-mark{
      background:var(--stripe);box-shadow:0 0 0 1px #000b,0 0 5px var(--stripe),0 0 1px white
    }
    @container(max-width:72px){
      [data-sk-turbine] .sk-turbine-bolt,[data-sk-turbine] .sk-turbine-mark{visibility:hidden}
      [data-sk-turbine] .sk-turbine-case .sk-turbine-cap{box-shadow:none}
    }
  `}</style>
      {interactive ? (
        <button
          type="button"
          {...props}
          aria-pressed={active}
          onPointerDown={start}
          onPointerMove={turn}
          onPointerUp={drop}
          onPointerCancel={drop}
          onLostPointerCapture={drop}
          onClick={(event) => {
            if (event.detail && dragged.current) return;
            if (running === undefined) setLocal(!active);
            onRunningChange?.(!active);
          }}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            const sign = event.key === "ArrowRight" ? 1 : -1;
            if (reduced.current) rotate(sign * 30);
            else {
              velocity.current = sign * Math.max(600, rpm * 6 + 240);
              wake.current();
            }
          }}
        >
          {fan}
        </button>
      ) : (
        <span {...props} role="status">
          {fan}
        </span>
      )}
    </>
  );
}
