"use client";
import * as React from "react";

export type HourglassLoaderProps = {
  label?: string;
  running?: boolean;
  /** Milliseconds for a full chamber of sand to drain. */
  duration?: number;
  finish?: "bronze" | "graphite" | "silver";
  /** Overall height in pixels. */
  size?: number;
  interactive?: boolean;
  /** Fires on manual flips only. */
  onFlip?: () => void;
};

const finishes = {
  bronze: ["#351b11", "#79412b", "#ca8653", "#ffd9a2", "#fff5dc"],
  graphite: ["#09090d", "#262933", "#4b535d", "#878d92", "#e1e4e6"],
  silver: ["#282726", "#686660", "#a5a39c", "#e4e7e9", "#ffffff"],
};

const chamber =
  "M43 24Q32 29 32 47C32 74 69 80 69 95C69 110 32 116 32 143Q32 161 43 166H97Q108 161 108 143C108 116 71 110 71 95C71 80 108 74 108 47Q108 29 97 24Z";
const initial = 0.63;

// Sand stays below a horizontal surface as the frame turns. The upper
// surface funnels inward. The lower chamber forms a cone below the stream.
function profile(amount: number, upper: boolean, angle: number) {
  const vertical = Math.cos(angle);
  const facing = (vertical + 1) / 2;
  const high = upper ? facing : 1 - facing;
  const top = 95 - Math.cbrt(amount) * 54;
  const bottom = 169 - amount * 39;
  const center = upper ? 60 : 130;
  const mass = Math.min(1, amount * 9);
  const offset =
    ((top - 60) * high + (bottom - 130) * (1 - high)) * vertical ** 2 +
    (1 - amount * 1.6) * 30 * (1 - vertical ** 2);
  const cone = (1 - high) * 16 * mass;
  const rim = high * 5 * mass;
  const edge =
    "M-82 0L-28 0Q-8 " +
    (rim - cone * 0.66) +
    " 0 " +
    (rim - cone) +
    "Q8 " +
    (rim - cone * 0.66) +
    " 28 0L82 0";
  return {
    d: edge + "V122H-82Z",
    transform:
      "translate(70 " +
      center +
      ") rotate(" +
      (-angle * 180) / Math.PI +
      ") translate(0 " +
      offset.toFixed(3) +
      ")",
  };
}

export default function HourglassLoader({
  label = "Loading",
  running = true,
  duration = 6000,
  finish = "bronze",
  size = 172,
  interactive = true,
  onFlip,
}: HourglassLoaderProps) {
  const id = "sk-hour-" + React.useId().replace(/:/g, "");
  const paint = (part: string) => "url(#" + id + part + ")";
  const glass = React.useRef<SVGSVGElement>(null);
  const manual = React.useRef<() => boolean>(() => false);
  const hold = React.useRef<(pressed: boolean) => void>(() => {});
  const amount = React.useRef(initial);
  const pressed = React.useRef<number | null>(null);
  const side = Math.min(240, Math.max(24, size));
  const tone = finishes[finish];
  const [dark, low, mid, bright, white] = tone;

  React.useEffect(() => {
    const svg = glass.current!;
    const frame = svg.querySelector<SVGGElement>("[data-frame]")!;
    const sand = svg.querySelectorAll<SVGPathElement>("[data-fill]");
    const shade = svg.querySelector<SVGGElement>("[data-shadow]")!;
    const stream = svg.querySelector<SVGPathElement>("[data-stream]")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true,
      paused = false,
      turning = false,
      time = 0,
      last = 0,
      raf = 0,
      elapsed = 0;
    const speed = Math.max(1500, Math.min(30000, duration));

    function render() {
      const v = amount.current;
      const theta = Math.PI * (0.5 - 0.5 * Math.cos(time * Math.PI));
      // Lift the frame clear of the table during an end-over-end turn.
      if (turning || frame.hasAttribute("transform")) {
        const lift = Math.sin(theta);
        if (turning) {
          frame.setAttribute(
            "transform",
            "translate(70 95) rotate(" +
              (theta * 180) / Math.PI +
              ") scale(" +
              (1 - 0.15 * lift) +
              ") translate(-70 -95)",
          );
        } else frame.removeAttribute("transform");
        shade.setAttribute("opacity", String(1 - 0.57 * lift));
      }
      sand.forEach((path, index) => {
        const part = index === 0 ? v : 1 - v;
        const { d, transform } = profile(part, index === 0, theta);
        if (path.getAttribute("d") !== d) path.setAttribute("d", d);
        path.setAttribute("transform", transform);
        const opacity = String(Math.min(1, part * 80));
        if (path.getAttribute("opacity") !== opacity)
          path.setAttribute("opacity", opacity);
      });
      stream.style.opacity = String(turning ? 0 : Math.min(1, v * 55));
      stream.setAttribute(
        "stroke-dashoffset",
        String(-(elapsed * 0.085) % 14.7),
      );
    }
    function tick(now: number) {
      const dt = last ? Math.min(54, now - last) : 0;
      last = now;
      elapsed += dt;
      if (turning) {
        time = Math.min(1, time + dt / 670);
        if (time >= 1) {
          amount.current = 1 - amount.current;
          time = 0;
          turning = false;
        }
      } else {
        amount.current = Math.max(0, amount.current - dt / speed);
        if (!amount.current) turning = true;
      }
      render();
      schedule();
    }
    function schedule() {
      cancelAnimationFrame(raf);
      if (
        visible &&
        !document.hidden &&
        !paused &&
        !reduced.matches &&
        (running || turning)
      ) {
        raf = requestAnimationFrame(tick);
      } else last = 0;
    }
    function updateMotion() {
      if (reduced.matches && turning) {
        amount.current = 1 - amount.current;
        time = 0;
        turning = false;
        render();
      }
      schedule();
    }
    manual.current = () => {
      if (turning) return false;
      turning = true;
      updateMotion();
      return true;
    };
    hold.current = (active) => {
      paused = active;
      schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(svg);
    reduced.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", schedule);
    render();
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      reduced.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", schedule);
      observer.disconnect();
      pressed.current = null;
    };
  }, [duration, running, interactive]);

  const svg = (
    <svg
      aria-hidden="true"
      ref={glass}
      viewBox="0 0 140 190"
      width="100%"
      height="100%"
      style={{
        display: "block",
        overflow: "visible",
        maxHeight: side,
        maxWidth: (side * 14) / 19,
      }}
    >
      <defs>
        <linearGradient id={id + "metal"}>
          {[
            dark,
            low,
            bright,
            mid,
            low,
            mid,
            white,
            bright,
            mid,
            low,
            dark,
            mid,
            bright,
            low,
            dark,
          ].map((c, i) => (
            <stop
              key={i}
              offset={
                [
                  "0%",
                  "3%",
                  "8%",
                  "12%",
                  "20%",
                  "31%",
                  "36%",
                  "41%",
                  "52%",
                  "62%",
                  "78%",
                  "85%",
                  "91%",
                  "97%",
                  "100%",
                ][i]
              }
              stopColor={c}
            />
          ))}
        </linearGradient>
        <linearGradient id={id + "rod"}>
          {[dark, mid, white, bright, mid, low, dark, mid].map((c, i) => (
            <stop key={i} offset={i / 7} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + "edge"} x2="0%" y2="100%">
          {[white, mid, low, dark, low, mid, dark].map((c, i) => (
            <stop key={i} offset={i / 6} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + "rim"} x1=".2" x2=".8" y1=".1" y2="1">
          <stop stopColor={low} />
          <stop offset=".36" stopColor={bright} />
          <stop offset=".51" stopColor={white} />
          <stop offset=".7" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={id + "glass"}>
          {[
            "#35302a",
            "#675347",
            "#e9e5db",
            "#fff",
            "#9e9484",
            "#fdfffe",
            "#958273",
            "#452d21",
            "#fff",
            "#4f4e50",
          ].map((c, i) => (
            <stop
              key={i}
              offset={
                [0, 0.035, 0.072, 0.16, 0.28, 0.41, 0.73, 0.91, 0.956, 1][i]
              }
              stopColor={c}
              stopOpacity={
                [0.88, 0.46, 0.3, 0.58, 0.24, 0.22, 0.15, 0.42, 0.7, 0.68][i]
              }
            />
          ))}
        </linearGradient>
        <linearGradient id={id + "sand"} x1="26%" x2="74%">
          {[
            "#84401a",
            "#c06a22",
            "#ffa82d",
            "#ffd276",
            "#f59d20",
            "#c26511",
            "#783911",
          ].map((c, i) => (
            <stop key={i} offset={i / 6} stopColor={c} />
          ))}
        </linearGradient>
        <pattern
          id={id + "grains"}
          width="13"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <rect width="13" height="11" fill="#e98924" opacity=".05" />
          {Array.from({ length: 52 }, (_, i) => (
            <circle
              key={i}
              cx={((i * i * 39 + 13 * i) % 127) / 10}
              cy={((i * 47) % 109) / 10}
              r={i % 3 === 0 ? 0.51 : 0.34}
              fill={i % 2 ? "#661900" : "#fffedb"}
              opacity=".32"
            />
          ))}
        </pattern>
        <radialGradient id={id + "shadow"}>
          <stop stopColor="#261810" stopOpacity=".58" />
          <stop offset="1" stopColor="#251711" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + "inner"}>
          <path d={chamber} />
        </clipPath>
        <clipPath id={id + "top"}>
          <rect x="30" y="22" width="80" height="73" />
        </clipPath>
        <clipPath id={id + "bottom"}>
          <rect x="30" y="95" width="80" height="73" />
        </clipPath>
        {[true, false].map((top, i) => (
          <path
            id={id + "fill" + i}
            key={i}
            data-fill=""
            {...profile(top ? initial : 1 - initial, top, 0)}
          />
        ))}
      </defs>
      <g data-shadow="">
        <ellipse cx="73" cy="183" rx="74" ry="11" fill={paint("shadow")} />
        <ellipse cx="70" cy="181" rx="55" ry="6" fill={paint("shadow")} />
      </g>
      <g data-frame="">
        <path
          d={chamber}
          fill={paint("glass")}
          stroke="#4b4948"
          strokeWidth="5"
          opacity=".5"
        />
        <path
          d={chamber}
          fill={paint("glass")}
          stroke="#fffc"
          strokeWidth="2"
        />
        <g clipPath={paint("inner")}>
          <path
            data-stream=""
            d="M70 90V165"
            stroke="#f5a51d"
            strokeWidth="1.9"
            strokeDasharray="2.4 .8 1 .6 1 .8 2 .4 3 .7 1 .4"
          />
          {["top", "bottom"].map((half, i) => (
            <g key={half} clipPath={paint(half)}>
              <use
                href={"#" + id + "fill" + i}
                fill={paint("sand")}
                stroke="#ffdd81"
                strokeWidth="3"
              />
              <use href={"#" + id + "fill" + i} fill={paint("grains")} />
            </g>
          ))}
          <path d={chamber} fill={paint("glass")} opacity=".55" />
          <ellipse cx="70" cy="26" rx="60" ry="20" fill={paint("shadow")} />
          <ellipse cx="70" cy="165" rx="62" ry="11" fill={paint("shadow")} />
        </g>
        {[false, true].map((lower, i) => (
          <g
            key={i}
            transform={lower ? "translate(140 190) rotate(180)" : undefined}
          >
            <path
              d="M42 27C24 61 58 72 64 82C53 69 31 61 45 28Z"
              fill="#fff"
              opacity=".74"
            />
            <path
              d="M49 27Q40 43 50 60L56 58Q48 45 59 26Z"
              fill="#fff"
              opacity=".29"
            />
            <path
              d="M102 31Q112 58 84 76Q110 61 104 33Z"
              fill="#fff"
              opacity=".93"
            />
            <path
              d="M99 31Q105 54 84 68Q98 52 96 29Z"
              fill="#412514"
              opacity=".23"
            />
            <path d="M44 66Q65 80 67 91Q66 80 44 66" fill="#fff" />
            <ellipse
              cx="42"
              cy="41"
              rx="2.6"
              ry="6.7"
              fill="#fff"
              transform="rotate(9 42 41)"
              opacity=".84"
            />
            <path
              d="M35 54L38 54M38 60L41 60M43 66L46 66"
              stroke="#fff"
              strokeWidth="1"
              opacity=".86"
            />
          </g>
        ))}
        {[18, 122].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <rect
              x="-3"
              y="20"
              width="6"
              height="150"
              fill={paint("rod")}
              stroke={dark}
              strokeWidth=".8"
            />
            {[0, 1].map((i) => (
              <g
                key={i}
                transform={i ? "translate(0 190) scale(1 -1)" : undefined}
              >
                <rect
                  x="-5.5"
                  y="21"
                  width="11"
                  height="16"
                  rx="2"
                  fill={paint("rod")}
                  stroke={low}
                  strokeWidth=".7"
                />
                <rect
                  x="-6"
                  y="28"
                  width="12"
                  height="2.5"
                  rx="1"
                  fill={paint("edge")}
                />
                <rect
                  x="-6.5"
                  y="35"
                  width="13"
                  height="4"
                  rx="1"
                  fill={paint("rod")}
                  stroke={dark}
                  strokeWidth="1"
                />
                <rect
                  x="-4"
                  y="39"
                  width="8"
                  height="4"
                  fill={paint("rod")}
                  stroke={low}
                  strokeWidth=".8"
                />
              </g>
            ))}
          </g>
        ))}
        {[0, 1].map((i) => (
          <g
            key={i}
            transform={i ? "translate(140 190) rotate(180)" : undefined}
          >
            <rect
              x="28"
              y="17"
              width="84"
              height="12"
              rx="6"
              fill={paint("metal")}
              stroke={dark}
            />
            <rect
              x="10"
              y="15"
              width="120"
              height="10"
              rx="4"
              fill={paint("rod")}
              stroke={dark}
            />
            <rect
              x="9"
              y="14"
              width="122"
              height="8"
              rx="3"
              fill={paint("metal")}
              stroke={low}
            />
            <rect
              x="7"
              y="11"
              width="126"
              height="8"
              rx="4"
              fill={paint("edge")}
              stroke={dark}
              strokeWidth=".6"
            />
            <rect
              x="8"
              y="6"
              width="124"
              height="10"
              rx="5"
              fill={paint("metal")}
              stroke={low}
              strokeWidth=".9"
            />
            <rect
              x="12"
              y="5"
              width="116"
              height="4"
              rx="2"
              fill={paint("rim")}
              stroke={low}
              strokeWidth=".6"
            />
            <path
              d="M12 8H126M12 18H127"
              stroke={white}
              strokeOpacity=".54"
              strokeWidth=".75"
            />
            <path
              d="M14 14H125"
              stroke={dark}
              strokeOpacity=".36"
              strokeWidth="3"
              strokeDasharray=".8 1.4"
            />
          </g>
        ))}
      </g>
    </svg>
  );

  function release() {
    hold.current(false);
  }

  return (
    <>
      <style>{`
      [data-sk-hourglass] {display:inline-grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);place-items:center;vertical-align:middle;max-width:100%;position:relative}
      [data-sk-hourglass] svg {pointer-events:none}
      [data-sk-hourglass] button {display:grid;place-items:center;border:0;background:none;padding:0;margin:0;
        min-width:44px;min-height:44px;width:100%;height:100%;cursor:pointer;touch-action:manipulation;
        user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;
        border-radius:12px}
      [data-sk-hourglass] button:focus-visible {outline:2px solid #3978d8;outline-offset:3px}
      [data-sk-hourglass] button:active svg {scale:.97}
      @media(prefers-reduced-motion:no-preference){[data-sk-hourglass] svg{transition:scale .15s}}
    `}</style>
      <span
        data-sk-hourglass={finish}
        style={{
          width: Math.max(interactive ? 44 : 0, (side * 14) / 19),
          height: Math.max(interactive ? 44 : 0, side),
        }}
      >
        <span
          role="status"
          aria-label={label.trim() || "Loading"}
          style={{
            position: "absolute",
            clipPath: "inset(50%)",
            height: 1,
            width: 1,
            overflow: "hidden",
          }}
        >
          {label.trim() || "Loading"}
        </span>
        {interactive ? (
          <button
            type="button"
            aria-label="Flip hourglass"
            onPointerDown={(e) => {
              if (e.isPrimary && e.button === 0) {
                pressed.current = performance.now();
                e.currentTarget.setPointerCapture(e.pointerId);
                hold.current(true);
              }
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
            onBlur={release}
            onClick={(e) => {
              if (
                e.detail &&
                pressed.current !== null &&
                performance.now() - pressed.current >= 300
              )
                return;
              if (manual.current()) onFlip?.();
            }}
          >
            {svg}
          </button>
        ) : (
          svg
        )}
      </span>
    </>
  );
}
