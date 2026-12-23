"use client";
import * as React from "react";

// Short independent impacts for the downstroke and the return spring.
// Cache the waveforms so chords and rapid typing never need network requests.
export function keyImpact(
  rate: number,
  profile: string,
  wide: boolean,
  up: boolean,
) {
  const length = Math.ceil(rate * 0.115),
    samples = new Float32Array(length);
  const click = profile === "clicky",
    soft = profile === "silent";
  const pitch =
    (wide ? 0.77 : 1) * (up ? 1.52 : 1) * (click ? 1.25 : soft ? 0.78 : 1);
  let previous = 0,
    low = 0;
  for (let i = 0; i < length; i++) {
    const time = i / rate;
    const noise = Math.random() * 2 - 1;
    low += 0.19 * (noise - low);
    const high = noise - previous;
    previous = noise;
    const t = time * pitch;
    const shell =
      0.34 * Math.sin(t * 2 * Math.PI * 338) * Math.exp(-time * 78) +
      0.27 * Math.sin(t * 2 * Math.PI * 586) * Math.exp(-time * 125) +
      0.19 * Math.sin(t * 2 * Math.PI * 1260) * Math.exp(-time * 230);
    const contact =
      (0.33 * noise + 0.22 * high) * Math.exp(-time * 670) +
      0.43 * low * Math.exp(-time * 106);
    const snap =
      click && time > 0.0045
        ? high * 0.44 * Math.exp(-(time - 0.0045) * 420)
        : 0;
    const rattle =
      wide && time > 0.003 ? noise * 0.19 * Math.exp(-(time - 0.003) * 152) : 0;
    samples[i] =
      (shell + (soft ? 0.19 : 1) * (contact + rattle + snap)) *
      (up ? 0.46 : 0.84) *
      (soft ? 0.58 : 1);
  }
  return samples;
}

export function keySounds() {
  let ctx: AudioContext | undefined;
  const buffers = new Map<string, AudioBuffer>();
  const voices = new Set<AudioBufferSourceNode>();
  const silence = () => {
    for (const voice of voices) voice.stop();
    voices.clear();
  };
  return {
    play(
      profile: string,
      volume: number,
      width: number,
      x: number,
      up: boolean,
    ) {
      if (!volume || !window.AudioContext) return;
      try {
        // Called synchronously on a user gesture to unlock audio on mobile.
        ctx ??= new AudioContext();
        if (ctx.state === "suspended") void ctx.resume().catch(() => {});
        const wide = width >= 1.9,
          key = [profile, wide, up].join("-");
        let buffer = buffers.get(key);
        if (!buffer) {
          const samples = keyImpact(ctx.sampleRate, profile, wide, up);
          buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
          buffer.getChannelData(0).set(samples);
          buffers.set(key, buffer);
        }
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = buffer;
        source.playbackRate.value =
          1 + x * 0.01 + (Math.random() - 0.5) * 0.085;
        gain.gain.value = Math.min(volume, 100) * 0.005;
        source.connect(gain);
        if (ctx.createStereoPanner) {
          const pan = ctx.createStereoPanner();
          pan.pan.value = x * 0.055;
          gain.connect(pan).connect(ctx.destination);
        } else gain.connect(ctx.destination);
        if (voices.size >= 16) {
          const oldest = voices.values().next().value!;
          oldest.stop();
          voices.delete(oldest);
        }
        source.onended = () => voices.delete(source);
        voices.add(source);
        source.start();
      } catch {
        /* Typing still works when the browser blocks audio. */
      }
    },
    silence,
    dispose() {
      silence();
      buffers.clear();
      if (ctx) void ctx.close().catch(() => {});
    },
  };
}

export type LatchCheckboxProps = {
  label?: string;
  finish?: "emerald" | "amber" | "ice";
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  name?: string;
  value?: string;
  form?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  sound?: boolean;
};

export default function LatchCheckbox({
  label = "Auto save",
  finish = "emerald",
  checked,
  indeterminate = false,
  defaultChecked = !indeterminate,
  onCheckedChange,
  name,
  value = "on",
  form,
  id,
  required,
  disabled = false,
  sound = true,
}: LatchCheckboxProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const audio = React.useRef<ReturnType<typeof keySounds> | null>(null);
  function release(event: React.PointerEvent<HTMLInputElement>) {
    if (event.isPrimary) delete event.currentTarget.dataset.held;
  }
  React.useEffect(
    () => () => {
      audio.current?.dispose();
      audio.current = null;
    },
    [],
  );
  // Mixed is a DOM property. Native clicks clear it, and a form reset
  // restores checked but leaves the mixed indicator untouched.
  React.useEffect(() => {
    const el = input.current!;
    el.indeterminate = indeterminate;
    const owner = el.form;
    if (!owner) return;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || input.current !== el) return;
        if (checked !== undefined) el.checked = checked;
        el.indeterminate = indeterminate;
      });
    }
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [indeterminate, checked, form]);

  return (
    <>
      <style>{`
        [data-sk-latch] {
          --sk-hue:158;
          position:relative;display:inline-flex;align-items:center;gap:13px;
          max-width:100%;min-height:52px;vertical-align:middle;
          font:600 16px/1.3 system-ui,sans-serif;letter-spacing:-.035em;text-align:start;
          user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
          touch-action:manipulation;cursor:pointer;
        }
        [data-sk-latch=ice]{--sk-hue:202}
        [data-sk-latch=amber]{--sk-hue:29}
        [data-sk-latch]>input {
          box-sizing:border-box;position:absolute;inset:0;z-index:1;opacity:0;
          width:100%;height:100%;margin:0;padding:0;cursor:inherit;touch-action:manipulation;
        }
        [data-sk-latch]:has(input:disabled){opacity:.52;cursor:not-allowed}
        [data-sk-latch] .sk-latch-text{overflow-wrap:anywhere}
        [data-sk-latch] .sk-latch-base {
          --depth:4px;--h:var(--sk-hue);
          position:relative;flex:none;width:46px;height:46px;border-radius:12px;
          background:linear-gradient(155deg,#606368,#343839 59%,#262829);
          box-shadow:inset 0 1px 1px #fffa,inset 0 -1px 1px #18191a,0 0 0 1px #171919,0 3px #141516,0 5px 4px #0e12134d,0 9px 14px -5px #11171866;
          perspective:120px;
        }
        [data-sk-latch] input:focus-visible+.sk-latch-base {
          outline:2px solid currentColor;outline-offset:6px;
        }
        [data-sk-latch] .sk-latch-base::before {
          content:"";position:absolute;inset:4px;border-radius:9px;
          background:#0b0d0e;box-shadow:0 -1px 1px #000,0 1px 1px #fff5,inset 0 2px 3px #000;
        }
        [data-sk-latch] .sk-latch-key {
          position:absolute;inset:6px 6px 7px;border-radius:8px;
          transform:translateY(calc(-1 * var(--depth))) rotateX(var(--lean,0deg));
          background:linear-gradient(145deg,#888e8d,#454949 50%,#2c3031);
          box-shadow:inset 0 1px 1px #fffb,inset 0 -1px 1px #1118,0 var(--depth) #24292a,0 calc(var(--depth) + 1px) 3px #000c;
          transition:transform .22s cubic-bezier(.22,1.7,.33,1),box-shadow .14s;
        }
        [data-sk-latch] .sk-latch-glass {
          position:absolute;display:grid;place-items:center;inset:2px;border-radius:6px;
          background:radial-gradient(ellipse at 50% 90%,#545858,#222525);
          box-shadow:0 1px 1px #fff4,inset 0 1px 2px #111a;
          overflow:hidden;
        }
        [data-sk-latch] .sk-latch-glass::before,
        [data-sk-latch] .sk-latch-glass::after {
          content:"";position:absolute;inset:0;border-radius:inherit;
        }
        [data-sk-latch] .sk-latch-glass::before {
          background:radial-gradient(ellipse 75% 90% at 50% 105%,hsl(var(--h) 100% 71%),hsl(var(--h) 93% 42%) 56%,hsl(var(--h) 89% 26%));
          opacity:0;transition:opacity .13s;
        }
        [data-sk-latch] .sk-latch-glass::after {
          background:linear-gradient(165deg,#fffa 0%,#fff1 15%,#fff0 47%,#0002 49%,#0000 80%,#fff4),
            repeating-linear-gradient(90deg,#fff1 0 1px,transparent 1px 2px),
            repeating-linear-gradient(#0001 0 1px,transparent 1px 2px);
          box-shadow:inset 0 1px 1px #fffb,inset 0 -1px 1px #fff5,inset 0 0 3px #0006;
        }
        [data-sk-latch] .sk-latch-glass svg {
          position:relative;z-index:1;width:23px;height:23px;fill:none;
          stroke:white;stroke-linecap:round;stroke-linejoin:round;stroke-width:3.2px;
          filter:drop-shadow(0 1px 1px #0007) drop-shadow(0 0 3px #fffa);
        }
        [data-sk-latch] .sk-latch-glass path {
          stroke-dasharray:1;stroke-dashoffset:1;opacity:0;
          transition:stroke-dashoffset .21s ease-out,opacity .1s;
        }
        [data-sk-latch] input:is(:checked,:indeterminate)+span .sk-latch-key {
          --depth:2px;
          background:linear-gradient(145deg,hsl(var(--h) 85% 74%),hsl(var(--h) 89% 38%) 62%,hsl(var(--h) 90% 27%));
          box-shadow:inset 0 1px 1px #fffd,inset 0 -1px 2px #1519,0 var(--depth) hsl(var(--h) 90% 15%),0 0 11px hsl(var(--h) 92% 52% / .44);
        }
        [data-sk-latch] input:is(:checked,:indeterminate)+span .sk-latch-glass::before {opacity:1}
        [data-sk-latch] input:checked:not(:indeterminate)+span path:first-child,
        [data-sk-latch] input:indeterminate+span path:last-child {stroke-dashoffset:0;opacity:1}
        [data-sk-latch] input:enabled:is(:active,[data-held])+span .sk-latch-key {
          --depth:0px;--lean:-5deg;transition-duration:55ms;transition-timing-function:ease-out;
        }
        @media(prefers-reduced-motion:reduce){
          [data-sk-latch] .sk-latch-key,[data-sk-latch] .sk-latch-glass::before,
          [data-sk-latch] .sk-latch-glass path{transition:none}
        }
        @media(forced-colors:active){
          [data-sk-latch]>input{position:static;opacity:1;width:24px;height:24px}
          [data-sk-latch] .sk-latch-base{display:none}
        }
      `}</style>
      <label data-sk-latch={finish}>
        <input
          ref={input}
          type="checkbox"
          id={id}
          form={form}
          name={name}
          value={value}
          checked={checked}
          defaultChecked={checked === undefined ? defaultChecked : undefined}
          disabled={disabled}
          required={required}
          onPointerDown={(event) => {
            // Some touch browsers defer :active until after a tap.
            if (event.isPrimary && event.button === 0)
              event.currentTarget.dataset.held = "true";
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          onLostPointerCapture={release}
          onChange={(event) => {
            const next = event.currentTarget.checked;
            if (checked !== undefined)
              event.currentTarget.indeterminate = indeterminate;
            if (sound)
              (audio.current ??= keySounds()).play(
                "clicky",
                62,
                next ? 1 : 2,
                0,
                false,
              );
            onCheckedChange?.(next);
          }}
        />
        <span aria-hidden="true" className="sk-latch-base">
          <span className="sk-latch-key">
            <span className="sk-latch-glass">
              <svg viewBox="0 0 24 24">
                <path d="m4 12 5 5 11-11" pathLength="1" />
                <path d="M5 12h14" pathLength="1" />
              </svg>
            </span>
          </span>
        </span>
        <span className="sk-latch-text">{label || "Auto save"}</span>
      </label>
    </>
  );
}
