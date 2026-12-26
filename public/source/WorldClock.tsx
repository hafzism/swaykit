"use client";
import * as React from "react";

const cities = [
  "Europe/Paris",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "UTC",
];
export type WorldClockProps = {
  label?: string;
  finish?: "linen" | "navy" | "forest";
  /** One of the eight time zones on the crown. */
  zone?: string;
  defaultZone?: string;
  onZoneChange?: (zone: string) => void;
};
export default function WorldClock({
  label = "World time",
  finish = "linen",
  defaultZone = "Europe/Paris",
  zone,
  onZoneChange,
}: WorldClockProps) {
  const [local, setLocal] = React.useState(defaultZone);
  const index = Math.max(0, cities.indexOf(zone ?? local));
  const timeZone = cities[index];
  const city = (timeZone.split("/")[1] || timeZone).replace(/_/g, " ");
  const drag = React.useRef<{
    id: number;
    x: number;
    y: number;
    start: number;
  } | null>(null);
  const moved = React.useRef(false);
  const [now, setNow] = React.useState<Date | null>(null);
  React.useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const formatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }),
    [timeZone],
  );
  const clock = now ? formatter.format(now) : "10:08:42";
  const [hr, min, sec] = clock.split(":").map(Number);
  function change(n: number) {
    const next = cities[((n % cities.length) + cities.length) % cities.length];
    if (next === timeZone) return;
    if (zone === undefined) setLocal(next);
    onZoneChange?.(next);
  }
  return (
    <>
      <style>{`
 [data-sk-globe]{
 --case:#c5964e;--face:#f7f2e3;--ink:#262723;--accent:#d24122;--edge:#79532f;--glint:#ffebbd;
 width:308px;max-width:100%;min-width:0;display:flex;align-items:center;justify-content:space-around;gap:6px;
 position:relative;isolation:isolate;box-sizing:border-box;container-type:inline-size;user-select:none;-webkit-user-select:none;
 direction:ltr;color:var(--ink);font:700 12px/1.2 system-ui,sans-serif;-webkit-tap-highlight-color:transparent
 }
 [data-sk-globe=navy]{--case:#818ba0;--face:#232e48;--ink:#f8f7f5;--accent:#ff8946;--edge:#242a3c;--glint:#e8ebf5}
 [data-sk-globe=forest]{--case:#989379;--face:#24372f;--ink:#ece7d5;--accent:#f5ca56;--edge:#4a483c;--glint:#ede6bd}
 [data-sk-globe] *{box-sizing:border-box}
 [data-sk-globe]:before{
 content:"";position:absolute;inset:10% 0 10% 14%;border-radius:0 20px 20px 0;z-index:-1;
 background:linear-gradient(140deg,#fff2,#0001),var(--face);border:2px solid var(--case);
 box-shadow:inset 0 1px #fff6,0 3px var(--edge),0 5px 3px #3524186e,0 17px 22px -9px #281c125d
 }
 [data-sk-globe] .sk-globe-clock{
 position:relative;width:59%;flex:none;aspect-ratio:1;border-radius:50%;isolation:isolate;
 background:conic-gradient(var(--case),var(--glint),var(--edge),var(--glint),var(--case),var(--edge),var(--glint),var(--case));
 border:1px solid var(--edge);
 box-shadow:inset 0 1px white,0 2px var(--edge),0 4px 3px #21180d78,2px 13px 21px -5px #30241480
 }
 [data-sk-globe] .sk-globe-clock:before{
 position:absolute;content:"";inset:5%;border-radius:50%;
 background:radial-gradient(var(--face) 64%,transparent 65%),repeating-conic-gradient(var(--ink) 0 1deg,#fff0 1deg 6deg),var(--face);
 box-shadow:inset 0 1px 4px #22180788,0 0 0 2px var(--edge),0 0 0 3px var(--glint)
 }
 [data-sk-globe] .sk-globe-clock:after{
 position:absolute;content:"";inset:5%;border-radius:50%;
 background:linear-gradient(146deg,#fff4 12%,#fff0 49%);box-shadow:inset 1px 2px 5px #1814114d
 }
 [data-sk-globe] .sk-globe-clock i{
 position:absolute;top:50%;left:50%;width:4px;height:3.5cqw;transform-origin:top center;
 margin-left:-2px;background:var(--ink)
 }
 [data-sk-globe] .sk-globe-clock span{
 position:absolute;top:50%;left:50%;margin-left:-3px;width:6px;height:14cqw;transform-origin:50% 0;
 background:var(--ink);border-radius:3px;box-shadow:1px 2px 2px #0003
 }
 [data-sk-globe] .sk-globe-clock span:nth-of-type(2){width:4px;height:19cqw;margin-left:-2px}
 [data-sk-globe] .sk-globe-clock span:nth-of-type(3){width:2px;height:22cqw;margin-left:-1px;background:var(--accent)}
 [data-sk-globe] .sk-globe-clock span:nth-of-type(3):after{
 content:"";position:absolute;top:-5cqw;left:-1px;width:4px;height:5cqw;background:var(--accent)
 }
 [data-sk-globe] .sk-globe-clock b{
 position:absolute;inset:47%;border-radius:50%;background:radial-gradient(var(--glint),var(--case));
 box-shadow:0 0 0 1px var(--edge),0 2px 2px #27190c59
 }
 [data-sk-globe] .sk-globe-panel{
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(4px,2cqw,10px);
 flex:1;min-width:0;margin-right:4%;padding-top:4px
 }
 [data-sk-globe] .sk-globe-panel b{
 display:block;max-width:100%;font:650 clamp(10px,4.7cqw,15px)/1.2 system-ui,sans-serif;letter-spacing:-.05em;
 white-space:nowrap;overflow:hidden;text-overflow:ellipsis
 }
 [data-sk-globe] time{
 display:block;font:600 clamp(12px,6.5cqw,19px)/1.1 ui-monospace,monospace;letter-spacing:-.06em
 }
 [data-sk-globe] button{
 appearance:none;display:flex;align-items:center;justify-content:center;width:100%;height:44px;cursor:grab;
 margin:0;padding:0;touch-action:pinch-zoom;background:none;border:none;position:relative;border-radius:10px
 }
 [data-sk-globe] button:before{
 content:"";display:block;width:92%;height:32px;border-radius:6px;
 background:repeating-linear-gradient(90deg,#2b1b1055 0 1px,#fff5 1px 3px,#fff0 3px 4px),linear-gradient(var(--edge),var(--glint) 24%,var(--case) 53%,var(--edge) 80%,var(--glint));
 box-shadow:inset 1px 0 1px var(--glint),0 0 0 2px var(--edge),0 3px 3px 2px #15121166
 }
 [data-sk-globe] button:after{
 position:absolute;content:"";left:var(--pointer);height:34px;width:4px;border-radius:1px;
 background:linear-gradient(var(--accent),color-mix(in srgb,var(--accent),white),var(--accent) 65%,var(--edge));
 }
 [data-sk-globe] button:focus-visible{outline:3px solid #2275ef;outline-offset:2px}
 [data-sk-globe] button:active{cursor:grabbing;transform:translateY(1px)}
 @media(prefers-reduced-motion:no-preference){[data-sk-globe] button:after{transition:left .2s ease}}
 `}</style>
      <div
        data-sk-globe={finish}
        role="group"
        aria-label={label.trim() || "World time"}
      >
        <div className="sk-globe-clock" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              style={{
                transform: "rotate(" + i * 30 + "deg) translateY(20cqw)",
              }}
            />
          ))}
          {[hr * 30 + min * 0.5, min * 6 + sec * 0.1, sec * 6].map(
            (degrees, i) => (
              <span
                key={i}
                style={{ transform: "rotate(" + (degrees + 180) + "deg)" }}
              />
            ),
          )}
          <b />
        </div>
        <div className="sk-globe-panel">
          <b aria-live="polite">{city}</b>
          <time dateTime={now ? clock : undefined}>
            {now ? clock.slice(0, 5) : "--:--"}
          </time>
          <button
            type="button"
            aria-label="Next city"
            style={
              { "--pointer": 10 + index * 11 + "%" } as React.CSSProperties
            }
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              drag.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                start: index,
              };
              moved.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (d?.id !== e.pointerId) return;
              const dx = e.clientX - d.x,
                dy = d.y - e.clientY;
              const step = Math.round(
                (Math.abs(dx) >= Math.abs(dy) ? dx : dy) / 19,
              );
              if (step !== 0) moved.current = true;
              if (moved.current) change(d.start + step);
            }}
            onLostPointerCapture={(e) => {
              if (drag.current?.id === e.pointerId) drag.current = null;
            }}
            onClick={(e) => {
              if (!moved.current || e.detail === 0) change(index + 1);
              moved.current = false;
            }}
            onKeyDown={(e) => {
              if (e.altKey || e.ctrlKey || e.metaKey) return;
              if (
                ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp"].includes(
                  e.key,
                )
              ) {
                e.preventDefault();
                change(
                  index +
                    (e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 1),
                );
              }
            }}
          />
        </div>
      </div>
    </>
  );
}
