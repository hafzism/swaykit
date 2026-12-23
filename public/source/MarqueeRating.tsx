"use client";
import * as React from "react";

export type MarqueeRatingProps = {
  label?: string;
  name?: string;
  defaultValue?: number;
  value?: number;
  onValueChange?: (value: number) => void;
  step?: 0.5 | 1;
  finish?: "midnight" | "porcelain" | "cranberry";
  readOnly?: boolean;
  disabled?: boolean;
};

const outline =
  "M29.4 6Q32 1 34.6 6L42 20 57.7 22.6Q64 23.5 59.3 28L48 39 50.4 54.6Q51.2 60.8 45.8 58L32 51 18.2 58Q12.8 60.8 13.6 54.6L16 39 4.7 28Q0 23.5 6.3 22.6L22 20Z";

// Share the die and its ten facets between all five keys.
function StarDie({ id }: { id: string }) {
  return (
    <svg
      width={0}
      height={0}
      aria-hidden="true"
      style={{ position: "absolute" }}
    >
      <defs>
        <linearGradient id={id + "-gold"} x2="25%" y2="100%">
          <stop stopColor="#fffec6" />
          <stop offset=".34" stopColor="#ffe268" />
          <stop offset=".75" stopColor="#ffb31f" />
          <stop offset="1" stopColor="#ff860e" />
        </linearGradient>
        <linearGradient id={id + "-black"} x2="18%" y2="100%">
          <stop stopColor="#777e8c" />
          <stop offset=".38" stopColor="#505969" />
          <stop offset="1" stopColor="#282933" />
        </linearGradient>
        <linearGradient id={id + "-bevel"} x2="30%" y2="100%">
          <stop stopColor="#fff" />
          <stop offset=".24" stopColor="#fff" stopOpacity=".8" />
          <stop offset=".58" stopColor="#452200" stopOpacity=".48" />
          <stop offset=".85" stopColor="#fff" stopOpacity=".7" />
          <stop offset="1" stopColor="#000" stopOpacity=".5" />
        </linearGradient>
        <clipPath id={id + "-face"}>
          <path d={outline} />
        </clipPath>
        <g id={id + "-cuts"} clipPath={"url(#" + id + "-face)"}>
          <path
            fill="#fff"
            opacity=".44"
            d="M32 2V33L22 20Z M64 23 32 33 42 20Z M51 60 32 33 48 39Z"
          />
          <path
            fill="#fff"
            opacity=".22"
            d="M2 23 32 33 16 39Z M12 61 32 33 32 51Z"
          />
          <path
            fill="#391106"
            opacity=".19"
            d="M32 2V33L42 20Z M64 23 32 33 48 39Z M12 61 32 33 16 39Z"
          />
          <path fill="#271218" opacity=".27" d="M51 60 32 33 32 51Z" />
          <path
            d={outline}
            fill="none"
            stroke={"url(#" + id + "-bevel)"}
            strokeWidth="4.5"
          />
          <path
            d="M8 25 23 22 31 7M33 7 41 22 56 25"
            fill="none"
            stroke="#fff"
            strokeLinecap="round"
            strokeWidth="1.5"
            opacity=".78"
          />
        </g>
        {["black", "gold"].map((tone) => (
          <g key={tone} id={id + "-" + tone + "-star"}>
            <path
              d={outline}
              transform="translate(0 3)"
              fill={tone === "gold" ? "#9c4608" : "#191921"}
              strokeWidth="3.8"
              stroke="#120f13"
            />
            <path
              d={outline}
              fill={"url(#" + id + "-" + tone + ")"}
              strokeWidth="2.2"
              stroke={tone === "gold" ? "#ffd66b" : "#343943"}
            />
            <use
              href={"#" + id + "-cuts"}
              opacity={tone === "gold" ? 1 : 0.58}
            />
          </g>
        ))}
      </defs>
    </svg>
  );
}

export default function MarqueeRating({
  label = "Rating",
  name,
  defaultValue = 3.5,
  value,
  onValueChange,
  step = 0.5,
  finish = "midnight",
  readOnly = false,
  disabled = false,
}: MarqueeRatingProps) {
  const id = React.useId();
  const stride = step === 1 ? 1 : 0.5;
  const limit = (n: number) =>
    Number.isFinite(n)
      ? Math.min(5, Math.max(0, Math.round(n / stride) * stride))
      : 0;
  const [local, setLocal] = React.useState(defaultValue);
  const [preview, setPreview] = React.useState<number | null>(null);
  const [pressed, setPressed] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const pointer = React.useRef<number | null>(null);
  const score = limit(value ?? local);
  const locked = readOnly || disabled;
  const display = locked || preview === null ? score : preview;

  function clear() {
    pointer.current = null;
    setPressed(false);
    setPreview(null);
  }

  React.useEffect(() => {
    if (locked) clear();
  }, [locked]);

  React.useEffect(() => {
    const form = input.current?.form;
    function reset(e: Event) {
      queueMicrotask(() => {
        if (e.defaultPrevented) return;
        clear();
        setLocal(defaultValue);
      });
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  function commit(next: number) {
    clear();
    const n = limit(next);
    if (locked || input.current?.matches(":disabled") || score === n) return;
    if (value === undefined) setLocal(n);
    onValueChange?.(n);
  }

  function hit(e: React.PointerEvent<HTMLDivElement>) {
    const rail = e.currentTarget;
    const box = rail.getBoundingClientRect();
    const x =
      getComputedStyle(rail).direction === "rtl"
        ? box.right - e.clientX
        : e.clientX - box.left;
    if (x < 0) return 0;
    const position = (5 * x) / box.width;
    // A press on a star's centre selects the whole star.
    return Math.min(
      5,
      Math.floor(position) + (stride === 0.5 && position % 1 < 0.47 ? 0.5 : 1),
    );
  }

  return (
    <>
      <style>{`
      [data-sk-marquee]{
        --top:#51596b;--body:#252a36;--edge:#13151e;--rim:#9097a2;--lip:#6e7281;
        box-sizing:border-box;display:block;position:relative;isolation:isolate;
        width:314px;max-width:100%;min-width:0;padding:0 10px;
        background:linear-gradient(#fff2,transparent 15% 82%,#05040d38),
          repeating-linear-gradient(0deg,#10111c12 0 1px,transparent 1px 3px),
          linear-gradient(130deg,var(--top),var(--body) 68%);
        border:1px solid var(--edge);border-radius:23px;
        box-shadow:inset 0 2px 1px var(--rim),inset 1px 0 2px #fffb, inset 0 -2px 4px #0003,
          0 1px var(--edge),0 2px var(--lip),0 5px var(--edge),0 8px 5px -3px #14131794,0 17px 25px -9px #18132266;
        user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
        container-type:inline-size
      }
      [data-sk-marquee=porcelain]{--top:#faf7eb;--body:#dfdacc;--edge:#8a8477;--rim:white;--lip:#e3ded2}
      [data-sk-marquee=cranberry]{--top:#c94d43;--body:#882121;--edge:#4c1616;--rim:#f18778;--lip:#c65941}
      [data-sk-marquee]:has(input:disabled){opacity:.55}
      [data-sk-marquee] .sk-marquee-lights {
        height:20px;display:flex;align-items:center;justify-content:space-evenly;gap:5px;margin:0 4px
      }
      [data-sk-marquee] .sk-marquee-lights i{
        display:block;width:clamp(4px,2cqw,6px);aspect-ratio:1;border-radius:50%;
        background:radial-gradient(circle at 44% 38%,#fff 0 18%,#fff4bb 40%,#ffbb43 71%,#954208 96%);
        box-shadow:0 -1px 1px 1px #1a161b,0 1px 1px 1px #fff3,0 0 5px 1px #fdac2488;
      }
      [data-sk-marquee] .sk-marquee-lights:last-child{height:27px}
      [data-sk-marquee] .sk-marquee-lights b{
        display:block;border-radius:5px;width:60px;
        text-align:center;font:700 12px/17px ui-monospace,"Courier New",monospace;
        letter-spacing:.02em;text-shadow:0 0 5px #ffb530c9;
        color:#ffd46e;background:linear-gradient(#191a1d,#27272c);
        box-shadow:inset 0 1px 3px #000,0 1px var(--lip),0 -1px var(--edge)
      }
      [data-sk-marquee] .sk-marquee-rail{
        box-sizing:border-box;display:flex;align-items:stretch;position:relative;
        cursor:pointer;touch-action:pan-y pinch-zoom;min-height:52px;
        border-radius:12px;padding:2px 0;
        background:radial-gradient(#0008 1px,transparent 1px) 0 0/3px 3px,#15161a;
        box-shadow:inset 0 4px 5px #000,0 0 0 2px var(--edge),0 2px 0 2px var(--lip)
      }
      [data-sk-marquee] .sk-marquee-rail:has(input:focus-visible){outline:3px solid #4f95ef;outline-offset:3px}
      [data-sk-marquee] .sk-marquee-rail:has(input:is(:disabled,[aria-readonly=true])){cursor:default}
      [data-sk-marquee] .sk-marquee-rail input{
        position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;opacity:0;pointer-events:none
      }
      [data-sk-marquee] .sk-marquee-key{
        position:relative;display:grid;align-items:center;flex:1;min-width:0;
        transition:transform .25s cubic-bezier(.2,1.8,.4,1);
      }
      [data-sk-marquee] .sk-marquee-key svg{width:100%;display:block;overflow:visible;filter:drop-shadow(0 3px 1px #000b)}
      [data-sk-marquee] .sk-marquee-key[data-lift=true]{transform:translateY(-3px) rotateX(6deg)}
      [data-sk-marquee] .sk-marquee-key[data-down=true]{transform:translateY(3px) scale(.94);transition-duration:70ms}
      [data-sk-marquee] .sk-marquee-key[data-down=true] svg{filter:drop-shadow(0 0 1px #0008)}
      [data-sk-marquee] .sk-marquee-gold {
        opacity:0;transition:opacity .13s;
        filter:drop-shadow(0 0 4px #ffaa1077)
      }
      [data-sk-marquee] .sk-marquee-key[data-fill]:not([data-fill="0"]) .sk-marquee-gold{opacity:1}
      [data-sk-marquee] .sk-marquee-key[data-fill="0.5"] .sk-marquee-gold{clip-path:inset(-20% 50% -20% -20%)}
      [data-sk-marquee] .sk-marquee-key[data-fill="0.5"]:dir(rtl) .sk-marquee-gold{clip-path:inset(-20% -20% -20% 50%)}
      @media(prefers-reduced-motion:reduce){
        [data-sk-marquee] .sk-marquee-key,[data-sk-marquee] .sk-marquee-gold{transition:none}
      }
    `}</style>
      <div data-sk-marquee={finish}>
        <StarDie id={id} />
        <span aria-hidden="true" className="sk-marquee-lights">
          {Array.from({ length: 13 }, (_, n) => (
            <i key={n} />
          ))}
        </span>
        <div
          className="sk-marquee-rail"
          onPointerDown={(e) => {
            if (
              locked ||
              !e.isPrimary ||
              e.button !== 0 ||
              input.current?.matches(":disabled")
            )
              return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pointer.current = e.pointerId;
            input.current?.focus({ preventScroll: true });
            setPressed(true);
            setPreview(hit(e));
          }}
          onPointerMove={(e) => {
            if (locked || !e.isPrimary || input.current?.matches(":disabled"))
              return;
            if (
              e.pointerId === pointer.current ||
              (pointer.current === null && e.pointerType === "mouse")
            )
              setPreview(hit(e));
          }}
          onPointerUp={(e) => {
            if (e.pointerId === pointer.current) commit(hit(e));
          }}
          onPointerCancel={clear}
          onLostPointerCapture={clear}
          onPointerLeave={() => {
            if (pointer.current === null) setPreview(null);
          }}
        >
          <input
            type="range"
            ref={input}
            min={0}
            max={5}
            step={stride}
            value={score}
            name={name}
            aria-label={label.trim() || "Rating"}
            aria-valuetext={score + " out of 5 stars"}
            disabled={disabled}
            aria-readonly={readOnly}
            onKeyDown={(e) => {
              clear();
              if (
                readOnly &&
                [
                  "Home",
                  "End",
                  "PageUp",
                  "PageDown",
                  "ArrowLeft",
                  "ArrowRight",
                  "ArrowUp",
                  "ArrowDown",
                ].includes(e.key)
              )
                e.preventDefault();
            }}
            onChange={(e) => commit(e.currentTarget.valueAsNumber)}
          />
          {[1, 2, 3, 4, 5].map((n) => {
            const key = preview !== null && !locked && n === Math.ceil(display);
            return (
              <span
                key={n}
                className="sk-marquee-key"
                aria-hidden="true"
                data-fill={Math.max(0, Math.min(1, display - n + 1))}
                data-lift={key && !pressed}
                data-down={key && pressed}
              >
                <svg viewBox="0 0 64 66">
                  <use href={"#" + id + "-black-star"} />
                  <use
                    href={"#" + id + "-gold-star"}
                    className="sk-marquee-gold"
                  />
                </svg>
              </span>
            );
          })}
        </div>
        <span className="sk-marquee-lights" dir="ltr" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} />
          ))}
          <b>{display.toFixed(1)} / 5</b>
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} />
          ))}
        </span>
      </div>
    </>
  );
}
