"use client";
import * as React from "react";

// React manages the displayed value. Follow a native form reset only after it
// has passed through any form-level preventDefault handler.
export function useFieldReset(
  ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  reset: () => void,
) {
  React.useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    function restore(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && ref.current?.form === form) reset();
      });
    }
    form.addEventListener("reset", restore);
    return () => form.removeEventListener("reset", restore);
  });
}

const dyes = {
  cobalt: ["#3255d4", "#182d84", "#dee6ff"],
  poppy: ["#e04b25", "#9b2711", "#ffe6d5"],
  pine: ["#087563", "#06483f", "#c7f3db"],
  plum: ["#884376", "#492349", "#ffdbec"],
  ink: ["#32384a", "#141825", "#e7e9fa"],
  marine: ["#077da8", "#004f75", "#ceeffa"],
};
export type FolioProps<T> = {
  label?: string;
  finish?: keyof typeof dyes;
  disabled?: boolean;
  name?: string;
  value?: T;
  defaultValue?: T;
  onValueChange?: (next: T) => void;
};
export const ticks = (count: number) =>
  Array.from({ length: count }, (_, i) => i);
export const clampTo = (n: number, max: number, min = 0) =>
  Math.round(Math.max(min, Math.min(max, Number.isFinite(n) ? n : min)));
export function useFolio<T>(props: FolioProps<T>, initial: T) {
  const {
    defaultValue = initial,
    value,
    name,
    disabled,
    onValueChange,
  } = props;
  const [local, change] = React.useState(defaultValue);
  const ref = React.useRef<HTMLInputElement>(null);
  useFieldReset(ref, () => change(defaultValue));
  const current = value ?? local;
  function update(next: T) {
    if (disabled) return;
    if (value === undefined) change(next);
    if (!Object.is(next, current)) onValueChange?.(next);
  }
  return [
    current,
    update,
    <input
      ref={ref}
      name={name}
      type="hidden"
      disabled={disabled}
      value={
        typeof current === "object" ? JSON.stringify(current) : String(current)
      }
    />,
  ] as const;
}
export function Folio({
  finish = "ink",
  title,
  disabled,
  kind,
  css,
  children,
}: {
  finish?: keyof typeof dyes;
  title: string;
  disabled?: boolean;
  kind: string;
  css: string;
  children: React.ReactNode;
}) {
  const [accent, deep, tint] = dyes[finish] ?? dyes.ink;
  return (
    <fieldset
      aria-label={title}
      data-folio={kind}
      disabled={disabled}
      style={
        { "--fl": accent, "--fd": deep, "--ft": tint } as React.CSSProperties
      }
    >
      <style>
        {`
 :where([data-folio]){display:block;box-sizing:border-box;position:relative;isolation:isolate;min-width:0;max-width:100%;width:300px;padding:0;margin:0;border:0;container-type:inline-size;letter-spacing:-.025em;color:#242329;text-align:left;font:550 14px/1.25 system-ui,sans-serif;direction:ltr;color-scheme:light;--mono-f:650 11px/1.3 ui-monospace,monospace;--lift:0 1px 0 #fff9 inset,0 0 0 1px #17181442,0 3px 0 #494642,0 5px 5px #21191050,0 15px 22px -7px #25191650;--card:linear-gradient(150deg,#fffffe,#e5e2d9);--paint:linear-gradient(155deg,var(--fl),var(--fd))}
 :where([data-folio]) *{box-sizing:border-box;min-width:0}
 :where([data-folio]) :is(button,input,select){margin:0;letter-spacing:inherit;font:inherit;color:inherit;accent-color:var(--fl);cursor:pointer}
 :where([data-folio]) button{position:relative;display:grid;place-items:center;min-height:42px;padding:4px 8px;border:0;background:none;touch-action:manipulation;border-radius:8px;line-height:1.15}
 :where([data-folio]) button:enabled:active{transform:translateY(2px)}
 :where([data-folio]) input[type=range]{display:block;height:40px;width:100%;padding:0}
 :where([data-folio]) :focus-visible{outline:2px solid #2175ff;outline-offset:2px}
 :where([data-folio]):disabled,:where([data-folio]) button:disabled{opacity:.55;cursor:default}
 :where([data-folio]) .f-row{display:flex;align-items:center;justify-content:space-between;gap:7px}
 :where([data-folio]) .f-mono{font:var(--mono-f);text-transform:uppercase;letter-spacing:.045em}
 :where([data-folio]) .f-cut{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 :where([data-folio]) .f-key{background:var(--card);box-shadow:inset 0 1px 0 #fff8,0 0 0 1px #18181d4d,0 3px 0 #353237,0 5px 7px #0004;color:#22232c;font-weight:650;min-width:42px;transition:transform .16s}
 :where([data-folio]) .f-key:is([aria-pressed=true],.f-hot){background:var(--paint);color:white}
 :where([data-folio]) .f-key[aria-pressed=true]{transform:translateY(2px);box-shadow:inset 0 2px 5px #0005,0 1px 1px #fff9}
 :where([data-folio]) .f-paper{padding:14px 16px;border-radius:14px;background:var(--card);box-shadow:var(--lift)}
 :where([data-folio]) .f-matte{padding:14px 16px;border-radius:16px;background:var(--paint);color:white;box-shadow:var(--lift)}
 :where([data-folio]) .f-pick{display:flex;gap:5px;padding-top:10px}
 :where([data-folio]) .f-pick button{flex:1;font-size:clamp(10px,4.4cqw,13px);padding:2px;overflow-wrap:anywhere}
 :where([data-folio]) .f-large{font-size:clamp(20px,10cqw,34px);letter-spacing:-.055em;font-weight:750;font-variant-numeric:tabular-nums}
 ` +
          css.split("&").join('[data-folio="' + kind + '"]') +
          `@media(prefers-reduced-motion:reduce){[data-folio] *,[data-folio] *:before,[data-folio] *:after{transition:none!important;animation:none!important}}`}
      </style>
      {children}
    </fieldset>
  );
}
export function FolioPick({
  items,
  selected,
  choose,
}: {
  items: string[];
  selected: number;
  choose: (index: number) => void;
}) {
  return (
    <div className="f-pick">
      {items.map((label, k) => (
        <button
          type="button"
          className="f-key"
          key={k}
          aria-pressed={selected === k}
          onClick={() => choose(k)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function FolioStep({
  value,
  min = 0,
  max,
  step = 1,
  change,
  children,
  label,
}: {
  value: number;
  min?: number;
  max: number;
  step?: number;
  change: (v: number) => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="f-row">
      <button
        type="button"
        className="f-key"
        aria-label={"Decrease " + label}
        disabled={value <= min}
        onClick={() => change(Math.max(min, value - step))}
      >
        −
      </button>
      <output>{children}</output>
      <button
        type="button"
        className="f-key"
        disabled={value >= max}
        aria-label={"Increase " + label}
        onClick={() => change(Math.min(max, value + step))}
      >
        +
      </button>
    </div>
  );
}
export function FolioRange({
  label,
  value,
  min = 0,
  max = 100,
  change,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  change: (n: number) => void;
}) {
  return (
    <input
      aria-label={label}
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => change(e.currentTarget.valueAsNumber)}
    />
  );
}

// Small, scalable studio prints keep the editing controls usable offline.
export function SamplePrint({
  src,
  plate = 0,
}: {
  src?: string;
  plate?: number;
}) {
  const id = React.useId();
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    pointerEvents: "none",
  };
  if (src) return <img alt="" src={src} draggable={false} style={style} />;
  const [sky, sun, haze, mid, dark, light] = [
    ["#355471", "#fff1a2", "#efb289", "#326988", "#142941", "#fff4dc"],
    ["#d85835", "#fff2bf", "#ffc14d", "#8d312d", "#301e36", "#ffe8b1"],
    ["#045456", "#edc791", "#6eafa6", "#20655e", "#143c45", "#e6e8cf"],
    ["#462456", "#f67e54", "#d77380", "#4e304c", "#1b2543", "#fff4ce"],
    ["#105798", "#fff7cd", "#b6e2db", "#116a88", "#203142", "#fffaf0"],
  ][plate % 5];
  const mark = (num: number) => Array.from({ length: num }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 300 180"
      preserveAspectRatio="xMidYMid slice"
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".68" stopColor={haze} />
        </linearGradient>
      </defs>
      <path fill={"url(#" + id + ")"} d="M0 0H300V180H0z" />
      <circle cx={plate % 2 === 1 ? 184 : 102} cy={70} r={48} fill={sun} />
      {plate % 5 === 0 ? (
        <>
          <path fill={mid} d="M0 122L100 116L170 98L216 83L300 72V180H0Z" />
          <path fill={dark} d="M0 126L100 122L125 129L212 96L300 73V180H0Z" />
          <path fill={light} d="M184 105L193 42H207L216 99L197 106Z" />
          <path fill={sky} d="M202 44L207 43L216 99L206 102Z" />
          <path
            fill="#b43021"
            d="M192 57H209L211 70H190ZM187 32L200 20L213 32Z"
          />
          <path fill={dark} d="M188 31H212V44H188ZM185 43H215V47H185Z" />
          <path fill={sun} d="M193 33H201V42H193Z" />
          <path fill={mid} d="M0 120L63 123L126 135L180 162L237 180H0Z" />
          {mark(20).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (((i * 83) % 173) - 26) +
                " " +
                (((i * 5) % 51) + 126) +
                "h" +
                (5 + (i % 4) * 8)
              }
              stroke={light}
            />
          ))}
        </>
      ) : plate % 5 === 1 ? (
        <>
          {mark(2).map((row) => (
            <g key={row} fill={row ? dark : mid}>
              {mark(16).map((i) => {
                const h = 17 + ((i * 63 + row * 17) % 67);
                return (
                  <g
                    key={i}
                    transform={
                      "translate(" +
                      (i * 21 - 10) +
                      " " +
                      (140 + 30 * row - h) +
                      ")"
                    }
                  >
                    <path d={"M0 0H20V" + h + "H0zM5 0V-6H16V0"} />
                    {mark(Math.floor(h / 11)).map((k) => (
                      <path
                        key={k}
                        d={"M3 " + (k * 10 + 6) + "h5m4 0h4"}
                        stroke={light}
                        opacity={k % 3 ? 0.72 : 0.25}
                        strokeWidth="3"
                      />
                    ))}
                  </g>
                );
              })}
            </g>
          ))}
          <path fill={dark} d="M0 155H300V180H0ZM67 126L73 42L79 125Z" />
          <circle cx={73} cy={57} r={10} fill={dark} />
        </>
      ) : plate % 5 === 2 ? (
        <>
          {mark(4).map((i) => (
            <path
              key={i}
              fill={[haze, mid, sky, dark][i]}
              transform={"translate(0 " + i * 22 + ")"}
              d={"M0 70Q65 " + (i % 2 ? 10 : 140) + " 137 78 T300 61V180H0Z"}
            />
          ))}
          {[34, 53, 206, 235, 260].map((x, i) => (
            <path
              key={i}
              fill={dark}
              d={
                "M" +
                x +
                " " +
                (i % 2 ? 71 : 31) +
                "l-15 49h7l-13 28h10l-16 30h56l-17 -30h9l-12 -29h7z"
              }
            />
          ))}
        </>
      ) : plate % 5 === 3 ? (
        <>
          <path d="M0 100H300V180H0Z" fill={mid} />
          {mark(31).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (((i * 73) % 235) + 10) +
                " " +
                (((i * 11) % 67) + 103) +
                "h" +
                ((i % 5) * 7 + 4)
              }
              stroke={i % 3 ? sun : dark}
              strokeWidth="2"
            />
          ))}
          <path fill={dark} d="M80 129H194L175 144H105ZM144 128V33H147V128Z" />
          <path fill={light} d="M140 37V122H74ZM151 66L190 122H151Z" />
        </>
      ) : (
        <>
          <path fill={mid} d="M0 100Q40 62 100 96T220 92T300 84V180H0Z" />
          <path
            fill={light}
            d="M0 104L98 88V94H172V100L231 105V118H300V180H0Z"
          />
          {mark(8).map((i) => (
            <path
              key={i}
              d={"M" + (i * 41 - 10) + " 166v-28a12 12 0 1 1 24 0v28Z"}
              fill={sky}
            />
          ))}
          <path fill={dark} d="M160 96V59H226V105Z" />
          <path fill={light} d="M161 101V54H214V110Z" />
          <path fill={sky} d="M161 54C161 16 214 16 214 54Z" />
          <path
            fill={dark}
            d="M184 27V16h5v11ZM178 98V73a10 10 0 1 1 20 0v25Z"
          />
        </>
      )}
      {mark(5).map((i) => (
        <path
          key={i}
          transform={
            "translate(" + (32 + i * 22) + " " + (29 + ((i * 13) % 24)) + ")"
          }
          d="M0 0q5 0 7 5q2 -6 7 -6"
          fill="none"
          stroke={dark}
          strokeWidth="1.7"
        />
      ))}
    </svg>
  );
}

export type GradientMapProps = FolioProps<number> & { imageSrc?: string };
export default function GradientMap(props: GradientMapProps) {
  const { label = "Duotone", finish = "cobalt", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 2);
  const n = clampTo(entry, 4, 0);
  const palettes = [
    ["#0d295e", "#ff8f81", "Coral"],
    ["#331524", "#ffad48", "Saffron"],
    ["#17105a", "#86dfcb", "Cyan"],
    ["#013638", "#eeff79", "Lime"],
    ["#421467", "#faa3ff", "Lilac"],
  ];
  return (
    <Folio
      kind="gradient-map"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .cover {
          box-shadow: var(--lift);
          background: #fffef8;
          padding: 10px 10px 2px;
          transform: rotate(1deg);
          border-radius: 4px;
        }
        & .image {
          position: relative;
          height: 128px;
          isolation: isolate;
        }
        & .image span {
          position: absolute;
          inset: 0;
          filter: grayscale(1);
          mix-blend-mode: multiply;
        }
        & .ink {
          position: absolute;
          inset: 0;
          mix-blend-mode: screen;
        }
        & .f-row {
          gap: 0;
        }
        & button {
          flex: 1;
          padding: 2px;
        }
        & button span {
          width: 29px;
          height: 29px;
          border-radius: 50%;
          box-shadow: 0 2px 2px #0004;
        }
        & button[aria-pressed="true"] span {
          outline: 2px solid var(--fd);
          outline-offset: 2px;
        }
        & .f-mono {
          margin: 8px 2px 2px;
        }
      `}
    >
      {field}
      <div className="cover">
        <div className="image" style={{ background: palettes[n][1] }}>
          <span>
            <SamplePrint src={imageSrc} plate={1} />
          </span>
          <div className="ink" style={{ background: palettes[n][0] }} />
        </div>
        <div className="f-mono f-cut">{label}</div>
        <div className="f-row">
          {palettes.map(([a, b, name], i) => (
            <button
              type="button"
              key={i}
              onClick={() => update(i)}
              aria-pressed={i === n}
              aria-label={name}
            >
              <span
                style={{
                  background:
                    "linear-gradient(135deg," + a + " 50%," + b + " 51%)",
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </Folio>
  );
}
