"use client";
import * as React from "react";

export type ServiceBellProps = {
  label?: string;
  finish?: "brass" | "rose" | "steel";
  sound?: boolean;
  onRing?: () => void;
  disabled?: boolean;
};
export default function ServiceBell({
  label = "Ring for service",
  finish = "brass",
  sound = true,
  onRing,
  disabled = false,
}: ServiceBellProps) {
  const audio = React.useRef<AudioContext | null>(null);
  const [rings, set] = React.useState(0);
  React.useEffect(
    () => () => {
      void audio.current?.close().catch(() => {});
      audio.current = null;
    },
    [],
  );
  function ring() {
    onRing?.();
    set((r) => r + 1);
    if (!sound || !window.AudioContext) return;
    try {
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      // Damped, inharmonic modes of a small metal dome.
      for (const [hz, amplitude, decay] of [
        [1062, 0.087, 1.06],
        [1636, 0.045, 0.63],
        [2813, 0.027, 0.33],
        [4516, 0.009, 0.13],
      ]) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain(),
          t = ctx.currentTime;
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(amplitude, t + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.00005, t + decay);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + decay + 0.01);
      }
    } catch {
      /* Keep the action available when audio output is unavailable. */
    }
  }
  return (
    <>
      <style>{`
 [data-sk-bell]{--finish:#cc8a25;display:block;position:relative;width:176px;max-width:100%;aspect-ratio:1.2;padding:0;border:none;cursor:pointer;container-type:inline-size;background:transparent;isolation:isolate;touch-action:manipulation;user-select:none}
 [data-sk-bell=rose]{--finish:#d17a5e}
 [data-sk-bell=steel]{--finish:#91989c}
 [data-sk-bell]:focus-visible{outline:2px solid #1474dd;outline-offset:5px}
 [data-sk-bell]:disabled{cursor:default;opacity:.6}
 [data-sk-bell] span{position:absolute;display:block}
 [data-sk-bell] .sk-bell-base{inset:auto 0 3%;height:32%;border-radius:50%;background:radial-gradient(ellipse at center,#383332,#131312 61%,#414143 67%,#161616 70%);box-shadow:0 2px #fff6,0 8px #161211,0 10px #494642,0 13px #151312,1px 20px 15px #26242269}
 [data-sk-bell] .sk-bell-dome{inset:18% 5% 10%;border-radius:50% 50% 50% 50% / 80% 80% 21% 21%;background:
 radial-gradient(ellipse at 29% 21%,#fff 1%,#fff6 7%,transparent 25%),
 radial-gradient(ellipse at 55% 7%,transparent 26%,#fff4 46%,#3a1700aa 63%,#fff5 84%,#180d0061 92%),
 linear-gradient(90deg,#251b10 0%,transparent 7%,#fff8 11%,#fff2 15%,#200600aa 18%,#fff2 43%,#fffb 70%,#130902bb 82%,#fff6 92%,#361f0699),var(--finish);box-shadow:inset -1px 2px 2px #fff8,inset 0 -5px 1px #170a0188,inset 0 -7px 1px #fff9,0 2px #351c0b,0 7px 5px #0008}
 [data-sk-bell] .sk-bell-dome:before{content:"";position:absolute;inset:0 36% auto;height:11%;border-radius:50%;background:linear-gradient(90deg,#522a04,#fff,transparent,#241202),var(--finish);box-shadow:0 2px 2px #0009}
 [data-sk-bell] .sk-bell-pin{width:9%;left:45.5%;top:6%;height:19%;background:linear-gradient(90deg,#130b00,#fff 31%,transparent 62%,#241b12),var(--finish);border-radius:0 0 50% 50% / 0 0 11% 11%;transition:transform .09s;cursor:pointer}
 [data-sk-bell] .sk-bell-pin:after{content:"";position:absolute;width:318%;left:-109%;top:-7%;height:43%;border-radius:50%;background:linear-gradient(#fff9,transparent),var(--finish);box-shadow:0 2px #fff9,0 5px var(--finish),0 6px 1px #281c16,0 9px 6px #0003}
 [data-sk-bell]:enabled:active .sk-bell-pin{transform:translateY(7px)}
 [data-sk-bell] .sk-bell-dome[data-rang=true]{animation:sk-ring .55s ease-out}
 @keyframes sk-ring{0%{transform:rotate(4deg)}14%{transform:rotate(-4deg)}29%{transform:rotate(3deg)}45%{transform:rotate(-2deg)}62%{transform:rotate(1deg)}84%{transform:rotate(-.5deg)}}
 @media(prefers-reduced-motion:reduce){[data-sk-bell] .sk-bell-dome[data-rang=true]{animation:none}}
 `}</style>
      <button
        type="button"
        data-sk-bell={finish}
        onClick={ring}
        aria-label={label || "Ring"}
        title={label}
        disabled={disabled}
      >
        <span className="sk-bell-base" />
        <span key={rings} className="sk-bell-dome" data-rang={rings > 0} />
        <span className="sk-bell-pin" />
      </button>
    </>
  );
}
