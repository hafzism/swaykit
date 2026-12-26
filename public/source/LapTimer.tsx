"use client";
import * as React from "react";

export type LapTimerProps = {
  label?: string;
  finish?: "orange" | "graphite" | "blue";
  hundredths?: boolean;
  /** Total elapsed time and duration of this lap, in milliseconds. */
  onLap?: (elapsed: number, split: number) => void;
};
function stopwatch(ms: number, precise: boolean) {
  const left = (n: number) => String(n).padStart(2, "0");
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  return (
    (minutes > 59 ? left(Math.floor(minutes / 60)) + ":" : "") +
    left(minutes % 60) +
    ":" +
    left(total % 60) +
    (precise ? "." + left(Math.floor(ms / 10) % 100) : "")
  );
}
export default function LapTimer({
  label = "Sprint",
  finish = "orange",
  hundredths = true,
  onLap,
}: LapTimerProps) {
  const [running, setRunning] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const [lap, setLap] = React.useState({ n: 0, time: 0, split: 0 });
  const start = React.useRef(0);
  React.useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setElapsed(performance.now() - start.current),
      hundredths ? 32 : 200,
    );
    return () => window.clearInterval(timer);
  }, [running, hundredths]);
  function toggle() {
    const now = performance.now();
    if (running) setElapsed(now - start.current);
    else start.current = now - elapsed;
    setRunning(!running);
  }
  function split() {
    if (!running) {
      setLap({ n: 0, time: 0, split: 0 });
      setElapsed(0);
      return;
    }
    const now = performance.now() - start.current,
      duration = now - lap.time;
    setLap({ n: lap.n + 1, time: now, split: duration });
    onLap?.(now, duration);
  }
  return (
    <>
      <style>{`
 [data-sk-lap]{
 --tone:#fc6423;--shade:#9e3311;--light:#ffb476;--ink:#2d170f;
 position:relative;box-sizing:border-box;display:block;max-width:100%;width:294px;min-width:0;container-type:inline-size;
 direction:ltr;isolation:isolate;user-select:none;-webkit-user-select:none;
 font:600 12px/1.2 ui-monospace,monospace;color:var(--ink);-webkit-tap-highlight-color:transparent;
 background:linear-gradient(144deg,#fff4,#fff0 56%,#0001),var(--tone);padding:11px 14px 13px;
 border:1px solid var(--shade);border-radius:18px 18px 36px 36px;
 box-shadow:inset 0 2px 1px #fff6,inset 0 -1px 1px #0001,0 4px var(--shade),0 6px #2c211c,0 8px 5px #2519146b,0 22px 26px -13px #23120c77
 }
 [data-sk-lap=blue]{--tone:#317dce;--shade:#134082;--light:#87b7ec;--ink:#f8f6eb}
 [data-sk-lap=graphite]{--tone:#393b40;--shade:#141417;--light:#727478;--ink:#f2f1e8}
 [data-sk-lap] *{box-sizing:border-box}
 [data-sk-lap] .sk-lap-head{display:flex;align-items:center;justify-content:space-between;gap:11px;margin-bottom:10px}
 [data-sk-lap] .sk-lap-head b{
 font:900 italic 13px/1.1 system-ui,sans-serif;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:uppercase
 }
 [data-sk-lap] .sk-lap-head:before,[data-sk-lap] .sk-lap-head:after{
 content:"";flex:none;width:19%;height:11px;border-radius:2px;box-shadow:0 1px var(--light);
 background:repeating-linear-gradient(117deg,var(--shade) 0 3px,#fff0 3px 6px)
 }
 [data-sk-lap] .sk-lap-lcd{
 border-radius:10px;background:linear-gradient(145deg,#b4bda1 0 43%,#a0ad91 44%);color:#1b251b;
 padding:10px 9px 8px;text-shadow:1px 1px 2px #1c200d38;
 box-shadow:inset 0 3px 6px #27301c8a,0 0 0 4px #191a1a,0 2px 0 4px #fff7
 }
 [data-sk-lap] .sk-lap-split{display:flex;justify-content:space-between;text-transform:uppercase;align-items:center;gap:5px}
 [data-sk-lap] .sk-lap-split i{
 display:block;flex:none;width:8px;height:8px;border-radius:50%;background:#4150343d
 }
 [data-sk-lap] .sk-lap-split i[data-running]{background:#273320}
 [data-sk-lap] .sk-lap-split b{flex:1}
 [data-sk-lap] .sk-lap-time{
 display:block;text-align:center;font:600 clamp(21px,17cqw,46px)/1.17 ui-monospace,monospace;
 font-variant-numeric:tabular-nums;letter-spacing:-.075em
 }
 [data-sk-lap] .sk-lap-time[data-long]{font-size:min(13cqw,33px)}
 [data-sk-lap] .sk-lap-scale{
 display:block;height:7px;background:repeating-linear-gradient(90deg,#283023 0 .55%,transparent .55% 1.6667%);
 opacity:.65
 }
 [data-sk-lap] .sk-lap-actions{display:flex;gap:10px;margin:15px 2px 0}
 [data-sk-lap] button{
 font:750 13px/1 system-ui,sans-serif;letter-spacing:-.01em;flex:1;appearance:none;display:flex;align-items:center;justify-content:center;
 border:1px solid #161514;border-radius:10px 10px 10px 22px;gap:5px;background:linear-gradient(#fdf9ea,#e3decf);color:#181916;
 box-shadow:inset 0 2px 1px #fff,0 3px #8d8476,0 4px 2px 1px #1d1511,1px 5px 4px 1px #21161344;
 height:44px;cursor:pointer;touch-action:manipulation;margin:0;padding:0;transition:transform .14s,box-shadow .14s;
 }
 [data-sk-lap] button:last-child{
 border-radius:10px 10px 22px 10px;background:linear-gradient(#454649,#212323);color:#fbf6eb;
 box-shadow:inset 0 2px 1px #686968,0 3px #151616,0 4px 2px 1px #1d1511,1px 5px 4px 1px #21161344
 }
 [data-sk-lap] button:active{transform:translateY(3px);box-shadow:0 1px 1px 1px #191718}
 [data-sk-lap] button:focus-visible{outline:3px solid #fff;outline-offset:3px}
 @media(prefers-reduced-motion:reduce){[data-sk-lap] button{transition:none}}
 `}</style>
      <div
        data-sk-lap={finish}
        role="group"
        aria-label={label.trim() || "Stopwatch"}
      >
        <div className="sk-lap-head" aria-hidden="true">
          <b>{label}</b>
        </div>
        <div className="sk-lap-lcd">
          <div className="sk-lap-split" role="status">
            <i aria-hidden="true" data-running={running || undefined} />
            <b>Lap {String(lap.n).padStart(2, "0")}</b>
            <span>{stopwatch(lap.split, hundredths)}</span>
          </div>
          <div
            role="timer"
            className="sk-lap-time"
            data-long={elapsed >= 3600000 || undefined}
          >
            {stopwatch(elapsed, hundredths)}
          </div>
          <span className="sk-lap-scale" aria-hidden="true" />
        </div>
        <div className="sk-lap-actions">
          <button type="button" onClick={split}>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d={
                  running
                    ? "M4 18V3l12 2v8l-12-2"
                    : "M4 2v6h6M4 8a7 7 0 1 1 0 5"
                }
              />
            </svg>
            {running ? "Lap" : "Reset"}
          </button>
          <button type="button" onClick={toggle}>
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d={running ? "M2 2h12v12H2z" : "M3 2v12l11-6z"} />
            </svg>
            {running ? "Stop" : elapsed ? "Resume" : "Start"}
          </button>
        </div>
      </div>
    </>
  );
}
