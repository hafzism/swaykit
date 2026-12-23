"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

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

export type SegmentKeysProps = {
  label?: string;
  options?: string | readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (option: string) => void;
  name?: string;
  finish?: "porcelain" | "graphite" | "ocean";
  disabled?: boolean;
  sound?: boolean;
};

export default function SegmentKeys({
  label = "View",
  options = "Day, Week, Month",
  defaultValue = "Week",
  value,
  onValueChange,
  name,
  finish = "porcelain",
  disabled = false,
  sound = true,
}: SegmentKeysProps) {
  const choices = choiceLabels(options);
  const [local, setLocal] = React.useState(defaultValue);
  const selected = choices.includes(value ?? local)
    ? (value ?? local)
    : choices[0];
  const group = React.useRef<HTMLDivElement>(null);
  const [held, setHeld] = React.useState<string | null>(null);
  const audio = React.useRef<ReturnType<typeof keySounds> | null>(null);

  // Custom roving focus keeps unnamed groups out of a form's submission.
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);
  function choose(next: string) {
    if (disabled || next === selected) return;
    if (sound) (audio.current ??= keySounds()).play("thock", 56, 1, 0, false);
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  React.useEffect(
    () => () => {
      audio.current?.dispose();
      audio.current = null;
    },
    [],
  );
  React.useEffect(() => {
    const form = group.current?.closest("form");
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        const initial = refs.current.some(
          (el) => el?.value === (value ?? defaultValue),
        )
          ? (value ?? defaultValue)
          : refs.current[0]?.value;
        setLocal(defaultValue);
        // Native reset changes the DOM even when the controlled value is unchanged.
        for (const el of refs.current)
          if (el) el.checked = el.value === initial;
      });
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue, value, choices.length]);

  function press(e: React.PointerEvent<HTMLInputElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    setHeld(e.currentTarget.value);
  }
  function release() {
    setHeld(null);
  }
  const locked = disabled || choices.length === 0;
  return (
    <>
      <style>{`
      [data-sk-segments] {
        --key:#f8f4eb;--edge:#b7b4ac;--ink:#2c2e2f;
        display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,56px),1fr));
        gap:4px;padding:10px 8px 8px;box-sizing:border-box;
        width:min(100%,296px);min-width:0;border-radius:17px;position:relative;isolation:isolate;
        font:650 14px/1.2 system-ui,sans-serif;letter-spacing:-.03em;
        background:linear-gradient(145deg,#373839,#1b1c1d 75%);border:1px solid #111;
        box-shadow:inset 0 1px 1px #fff6,inset 0 0 0 5px #353638,0 3px #18191a,0 5px #0f1011,
          0 9px 6px -3px #11141970,0 18px 24px -10px #15161869;
        user-select:none;-webkit-user-select:none;touch-action:manipulation;
        -webkit-tap-highlight-color:transparent
      }
      [data-sk-segments=graphite] {--key:#424547;--edge:#242628;--ink:#fcfcf7}
      [data-sk-segments=ocean] {--key:#4665b2;--edge:#26396d;--ink:white}
      [data-sk-segments][aria-disabled=true] {opacity:.55;pointer-events:none}
      [data-sk-segments] label {position:relative;min-width:0;height:64px;border-radius:10px;
         cursor:pointer;perspective:200px;background:#0c0c0d;box-shadow:0 0 0 2px #111214}
      [data-sk-segments] input {position:absolute;inset:0;opacity:0;z-index:1;width:100%;height:100%;
        box-sizing:border-box;padding:0;margin:0;touch-action:manipulation;cursor:pointer}
      [data-sk-segments] input:focus-visible + span {outline:3px solid #639cff;outline-offset:2px;z-index:1}
      [data-sk-segments] input + span {
        --travel:7px;pointer-events:none;position:absolute;inset:1px 1px 2px;box-sizing:border-box;display:flex;
        flex-direction:column;align-items:center;justify-content:center;gap:9px;
        background:linear-gradient(105deg,#fff3,#00000008 40%,transparent 78%,#0001),
          linear-gradient(0deg,#0002,transparent 14%,#fff1 100%),var(--key);
        color:var(--ink);border-radius:8px;padding:6px 4px;
        box-shadow:inset 0 2px 1px #fff8,inset 0 -1px 2px #0004,
          0 var(--travel) var(--edge),0 calc(var(--travel) + 3px) 4px #000a;
        transform:translateY(calc(-1 * var(--travel))) rotateX(4deg);
        transition:transform .22s cubic-bezier(.2,1.45,.32,1),box-shadow .15s;
      }
      [data-sk-segments] input + span::before {
        content:"";width:18px;height:4px;flex:none;border-radius:3px;background:#2b2826;
        box-shadow:0 1px 1px #fff7,inset 0 1px 2px #0e0f0d;
      }
      [data-sk-segments] input:checked + span {
        --travel:1px;--key:#ff702c;--edge:#b53e0e;--ink:#341909;
        transform:translateY(-1px);transition-duration:.09s
      }
      [data-sk-segments] input:checked + span::before {
        background:#fff7d4;box-shadow:0 0 0 1px #b34709,inset 0 1px 2px #ef9125,0 0 8px #fff1aa;
      }
      [data-sk-segments] input:is(:active,[data-held]) + span {
        --travel:0px;transform:translateY(1px) rotateX(-4deg);transition-duration:50ms;
      }
      [data-sk-segments] b {
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
        max-width:100%;font:inherit;text-shadow:0 1px 1px #fff2
      }
      @media(prefers-reduced-motion:reduce){[data-sk-segments] input + span{transition:none}}
      `}</style>
      <div
        ref={group}
        data-sk-segments={finish}
        role="radiogroup"
        aria-disabled={locked}
        aria-label={label.trim() || "View"}
      >
        {(choices.length ? choices : ["—"]).map((choice, i) => (
          <label key={choice} title={choice}>
            <input
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="radio"
              name={name}
              value={choice}
              disabled={locked}
              tabIndex={selected === choice ? 0 : -1}
              checked={selected === choice}
              data-held={held === choice || undefined}
              onChange={() => choose(choice)}
              onPointerDown={press}
              onPointerCancel={release}
              onPointerLeave={release}
              onPointerUp={release}
              onBlur={release}
              onKeyDown={(e) => {
                if (e.altKey || e.metaKey || e.ctrlKey) return;
                let next = i;
                switch (e.key) {
                  case "Home":
                    next = 0;
                    break;
                  case "End":
                    next = choices.length - 1;
                    break;
                  case "ArrowRight":
                  case "ArrowDown":
                    next = (i + 1) % choices.length;
                    break;
                  case "ArrowLeft":
                  case "ArrowUp":
                    next = (i + choices.length - 1) % choices.length;
                    break;
                  default:
                    return;
                }
                e.preventDefault();
                refs.current[next]?.focus();
                choose(choices[next]);
              }}
            />
            <span>
              <b>{choice}</b>
            </span>
          </label>
        ))}
      </div>
    </>
  );
}
