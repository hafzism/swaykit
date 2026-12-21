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

export type KeycapButtonProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "children"
> & {
  label?: string;
  shortcut?: string;
  icon?: "frame" | "layers" | "play";
  finish?: "tangerine" | "porcelain" | "graphite";
  sound?: boolean;
};

export default function KeycapButton({
  label = "Capture",
  shortcut = "K",
  icon = "frame",
  finish = "tangerine",
  sound = true,
  disabled,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...button
}: KeycapButtonProps) {
  const key = /^[a-z0-9]$/i.test(shortcut) ? shortcut.toUpperCase() : "";
  const audio = React.useRef<ReturnType<typeof keySounds> | null>(null);
  const held = React.useRef<string | number | null>(null);
  React.useEffect(
    () => () => {
      audio.current?.dispose();
      audio.current = null;
    },
    [],
  );
  function press(el: HTMLButtonElement, id: string | number, tilt = 0) {
    if (disabled || held.current !== null) return;
    held.current = id;
    el.style.setProperty("--sk-lean", tilt + "deg");
    el.dataset.pressed = "true";
    if (sound) (audio.current ??= keySounds()).play("thock", 76, 2, 0, false);
  }
  function release(el: HTMLButtonElement, id = held.current) {
    if (held.current === null || held.current !== id) return;
    held.current = null;
    delete el.dataset.pressed;
    if (sound && !disabled) audio.current?.play("thock", 66, 2, 0, true);
  }
  return (
    <>
      <style>{`
      [data-sk-keycap] {
        --sk-key:#fe632b;--sk-wing:#dc4319;--sk-under:#be300b;--sk-ink:#3b1508;
        --sk-depth:13px;position:relative;display:inline-block;appearance:none;
        box-sizing:border-box;border:none;padding:0;isolation:isolate;
        width:185px;max-width:100%;height:132px;border-radius:24px;
        background:linear-gradient(153deg,#fff,#cecfca 60%,#eeeee9);
        box-shadow:inset 0 1px 1px white,inset 0 -2px 1px #aaaaa6,0 1px 0 #989993,0 4px 0 #b1b1ad,0 6px 1px #91928d,0 8px 5px #1a171759,0 23px 28px -9px #191b1c50;
        color:var(--sk-ink);cursor:pointer;-webkit-tap-highlight-color:transparent;
        touch-action:manipulation;user-select:none;perspective:350px
      }
      [data-sk-keycap="porcelain"] {--sk-key:#f8f6ed;--sk-wing:#cfcdc2;--sk-under:#a8a69b;--sk-ink:#292929}
      [data-sk-keycap="graphite"] {--sk-key:#36383a;--sk-wing:#242529;--sk-under:#141517;--sk-ink:#f6f5ee}
      [data-sk-keycap]:disabled {opacity:.55;cursor:not-allowed}
      [data-sk-keycap]:focus-visible {outline:2px solid #838887;outline-offset:9px}
      [data-sk-keycap] .sk-keycap-well {
        position:absolute;inset:9px;background:#171819;border-radius:17px;
        box-shadow:inset 0 3px 5px #000,0 2px #fff,0 -1px 2px #969693;
      }
      [data-sk-keycap] .sk-keycap-shell {
        position:absolute;inset:15px 14px 18px;
        background:linear-gradient(128deg,#fff4,transparent 30%,#0001 90%),var(--sk-wing);
        border-radius:15px;transform:translateY(calc(-1 * var(--sk-depth)));
        box-shadow:inset 2px 1px 2px #fff6,inset -2px 0 2px #0002,0 var(--sk-depth) var(--sk-under),0 calc(var(--sk-depth) + 4px) 7px #0008;
        transition:transform .24s cubic-bezier(.3,1.6,.4,1),box-shadow .15s
      }
      [data-sk-keycap] .sk-keycap-face {
        position:absolute;inset:2px 6px 9px;box-sizing:border-box;
        border-radius:12px;padding:11px 13px 12px;
        display:grid;grid-template-columns:1fr auto;grid-template-rows:1fr auto;
        font:600 16px/1.1 system-ui,sans-serif;letter-spacing:-.04em;text-align:left;
        background:linear-gradient(90deg,#fff2,#00000005 27%,#00000004 75%,#fff1),linear-gradient(#00000004,transparent 45%,#fff2),var(--sk-key);
        box-shadow:inset 0 1px 1px #fff8,inset 0 -1px 1px #fff5,0 1px 1px #0002;
        text-shadow:0 1px 0 #fff2
      }
      [data-sk-keycap] .sk-keycap-face small {font:600 13px/1.2 system-ui,sans-serif;display:flex;align-items:center;align-self:start;gap:3px}
      [data-sk-keycap] .sk-keycap-face span {grid-column:1/-1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      [data-sk-keycap]:enabled:hover .sk-keycap-shell {transform:translateY(calc(-1 * var(--sk-depth) - 1px)) rotateX(2deg)}
      [data-sk-keycap]:enabled[data-pressed] .sk-keycap-shell,[data-sk-keycap]:enabled:active .sk-keycap-shell {
        transform:translateY(-2px) rotateY(var(--sk-lean,0deg));box-shadow:inset 1px 0 #fff3,0 2px var(--sk-under),0 3px 8px #0008;transition-duration:55ms
      }
      @media(prefers-reduced-motion:reduce){[data-sk-keycap] .sk-keycap-shell {transition:none}}
    `}</style>
      <button
        type="button"
        aria-keyshortcuts={key ? "Shift+" + key : undefined}
        disabled={disabled}
        data-sk-keycap={finish}
        {...button}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (disabled || e.defaultPrevented || !e.isPrimary || e.button !== 0)
            return;
          const b = e.currentTarget.getBoundingClientRect();
          press(
            e.currentTarget,
            e.pointerId,
            (0.5 - (e.clientX - b.left) / b.width) * 5,
          );
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          release(e.currentTarget, e.pointerId);
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          release(e.currentTarget, e.pointerId);
          onPointerCancel?.(e);
        }}
        onLostPointerCapture={(e) => {
          release(e.currentTarget, e.pointerId);
          onLostPointerCapture?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
          const match =
            key &&
            e.shiftKey &&
            (e.key.toUpperCase() === key || e.code === "Digit" + key);
          if (!match && e.key !== " " && e.key !== "Enter") return;
          if (e.repeat) {
            e.preventDefault();
            return;
          }
          press(e.currentTarget, e.code || e.key);
          if (match) {
            e.preventDefault();
            e.currentTarget.click();
          }
        }}
        onKeyUp={(e) => {
          release(e.currentTarget, e.code || e.key);
          onKeyUp?.(e);
        }}
        onBlur={(e) => {
          release(e.currentTarget);
          onBlur?.(e);
        }}
      >
        <span className="sk-keycap-well" />
        <span className="sk-keycap-shell">
          <span className="sk-keycap-face">
            <svg
              aria-hidden="true"
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            >
              {icon === "play" ? (
                <path d="M6 4L20 12L6 20Z" fill="currentColor" />
              ) : icon === "layers" ? (
                <path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />
              ) : (
                <>
                  <path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5" />
                  <circle cx="12" cy="12" r="4" />
                </>
              )}
            </svg>
            {key && (
              <small aria-hidden="true">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                >
                  <path d="M8 1l7 8h-4v5H5V9H1z" />
                </svg>
                {key}
              </small>
            )}
            <span>{label || "Capture"}</span>
          </span>
        </span>
      </button>
    </>
  );
}
