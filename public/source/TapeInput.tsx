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

export type TapeInputProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "type" | "size" | "value" | "defaultValue" | "children"
> & {
  label?: string;
  type?: "text" | "email" | "url" | "tel";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  finish?: "ivory" | "cobalt" | "charcoal";
  sound?: boolean;
};

const TapeInput = React.forwardRef<HTMLInputElement, TapeInputProps>(
  function TapeInput(
    {
      label = "Project name",
      placeholder = "Untitled",
      type = "text",
      finish = "ivory",
      sound = false,
      value,
      defaultValue = "",
      disabled,
      readOnly,
      maxLength,
      onValueChange,
      onChange,
      form,
      ...inputProps
    },
    ref,
  ) {
    const field = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => field.current!, []);
    const audio = React.useRef<ReturnType<typeof keySounds> | null>(null);
    const [draft, setDraft] = React.useState(defaultValue);
    const text = value ?? draft;
    const caption = label.trim() || "Text";
    const limit =
      maxLength === undefined ? undefined : Math.max(0, Math.trunc(maxLength));
    const clearable = !readOnly && !disabled && text.length > 0;

    React.useEffect(() => {
      const owner = field.current?.form;
      function reset(event: Event) {
        queueMicrotask(() => {
          if (!event.defaultPrevented && value === undefined)
            setDraft(defaultValue);
        });
      }
      owner?.addEventListener("reset", reset);
      return () => owner?.removeEventListener("reset", reset);
    }, [defaultValue, form, value === undefined]);
    React.useEffect(
      () => () => {
        audio.current?.dispose();
        audio.current = null;
      },
      [],
    );

    function clear() {
      const input = field.current;
      if (!input || !clearable) return;
      input.focus({ preventScroll: true });
      // Use the native setter so React and form libraries see the same edit.
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!;
      setter.call(input, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return (
      <>
        <style>{`
          [data-sk-tape]{
            --shell:#e8e5da;--edge:#a09d93;--type:#42443d;--rim:#fff9;
            box-sizing:border-box;display:block;width:316px;max-width:100%;min-width:0;
            border-radius:19px;border:1px solid var(--edge);padding:11px 11px 13px;
            background:linear-gradient(165deg,#fff4,#fff0 40%,#0001),var(--shell);
            box-shadow:inset 0 2px 1px var(--rim),inset 0 -2px 3px #25221d1f,
              0 2px var(--edge),0 4px var(--edge),0 6px 4px #20201942,0 17px 23px -10px #20201966;
            font:600 11px/1.1 ui-monospace,monospace;letter-spacing:.06em;
            color:var(--type);-webkit-tap-highlight-color:transparent
          }
          [data-sk-tape=cobalt]{--shell:#304eb1;--edge:#14265a;--type:#fcfcff;--rim:#ffffff70}
          [data-sk-tape=charcoal]{--shell:#323637;--edge:#151718;--type:#f6f4ec;--rim:#fff4}
          [data-sk-tape]:has(input:disabled){opacity:.58}
          [data-sk-tape] .sk-tape-label{
            display:flex;gap:7px;align-items:center;justify-content:space-between;margin:0 4px 10px;
            text-transform:uppercase;cursor:text;min-width:0
          }
          [data-sk-tape] .sk-tape-label b{font:inherit;letter-spacing:inherit;white-space:nowrap;
            text-overflow:ellipsis;overflow:hidden;margin-right:auto}
          [data-sk-tape] .sk-tape-label small{font:inherit;letter-spacing:0;flex:none;font-variant-numeric:tabular-nums}
          [data-sk-tape] .sk-tape-label::before{
            content:"";width:6px;height:6px;border:1px solid #1b1c1e;flex:none;
            border-radius:100%;background:radial-gradient(at 36% 20%,#868485,#393c39 55%);box-shadow:0 1px 1px var(--rim)
          }
          [data-sk-tape]:has(input:focus) .sk-tape-label::before{
            background:radial-gradient(at 35% 20%,#fff,#6bffbd 33%,#04c372 60%);box-shadow:0 0 7px #27dc8b,inset 0 0 2px #235a36
          }
          [data-sk-tape]:has(input:user-invalid,input[aria-invalid=true]) .sk-tape-label::before{
            background:#fc4521;box-shadow:0 0 7px #ff5427
          }
          [data-sk-tape] .sk-tape-bed{display:flex;position:relative;align-items:stretch;padding:4px;
            border-radius:10px;gap:4px;background:linear-gradient(#131517,#323536);
            box-shadow:inset 0 3px 4px #070906,0 1px 1px var(--rim)}
          [data-sk-tape] .sk-tape-strip{
            position:relative;display:flex;flex:1;align-items:center;min-width:0;
            border-radius:6px 2px 2px 6px;overflow:hidden;
            background:linear-gradient(#d3cdbb,#fffdf2 22%,#f6f3e6 68%,#e9e4d7);
            box-shadow:inset 0 1px 4px #14110a99,0 1px #0008;cursor:text
          }
          [data-sk-tape] .sk-tape-strip::after{
            content:"";height:4px;bottom:3px;position:absolute;left:2px;right:0;pointer-events:none;
            opacity:.62;background:repeating-linear-gradient(90deg,#63635b 0 1px,transparent 1px 5px);
            background-position-x:var(--feed);transition:background-position .18s cubic-bezier(.28,1,.45,1)
          }
          [data-sk-tape] input{
            font:500 17px/1.25 ui-monospace,"Courier New",monospace;letter-spacing:-.045em;min-width:0;
            width:100%;height:46px;appearance:none;box-sizing:border-box;border:0;padding:0 10px 3px;
            background:none;outline:none;color:#191916;caret-color:#db3f04;border-radius:0;box-shadow:none
          }
          [data-sk-tape] input::placeholder{color:#69695f;opacity:1}
          [data-sk-tape] .sk-tape-strip:has(input:focus-visible){outline:2px solid #ff733d;outline-offset:-2px}
          [data-sk-tape] .sk-tape-roller{
            width:10px;flex:none;height:100%;border-inline:1px solid #171818;box-sizing:border-box;
            background:linear-gradient(90deg,#343535,#f0eee6 42%,#b0afa7 72%,#363633);
            box-shadow:0 0 5px 1px #0008
          }
          [data-sk-tape] button{
            width:44px;padding:0;cursor:pointer;border:0;background:none;appearance:none;
            display:grid;flex:none;touch-action:manipulation;perspective:180px;border-radius:6px
          }
          [data-sk-tape] button:disabled{opacity:1;cursor:default}
          [data-sk-tape] button span{
            height:42px;display:grid;place-items:center;transform:translateY(-1px) rotateX(3deg);
            background:linear-gradient(155deg,#ff965e,#ff6220 62%,#f5621d);color:#401b0c;
            box-shadow:inset 0 1px 2px #fff9,0 4px #af3c0f,0 6px 3px #060608be;
            transition:transform .2s cubic-bezier(.23,1.5,.41,1),box-shadow .14s;
            border-radius:4px 7px 7px 4px
          }
          [data-sk-tape] button:disabled svg{opacity:.58}
          [data-sk-tape] button:enabled:is([data-held],:active) span{
            transform:translateY(3px) rotateX(-3deg);box-shadow:inset 0 1px 3px #a8330f66,0 1px #af3c0f;transition-duration:40ms
          }
          [data-sk-tape] button:focus-visible{outline:2px solid #fff;outline-offset:1px}
          @media(prefers-reduced-motion:reduce){[data-sk-tape] button span,[data-sk-tape] .sk-tape-strip::after{transition:none}}
        `}</style>
        <div data-sk-tape={finish}>
          <div
            className="sk-tape-label"
            aria-hidden="true"
            onClick={() => field.current?.focus()}
          >
            <b>{caption}</b>
            <small>
              {String(text.length).padStart(2, "0")}
              {limit !== undefined && " / " + limit}
            </small>
          </div>
          <div className="sk-tape-bed">
            <label
              className="sk-tape-strip"
              style={
                { "--feed": -text.length * 7 + "px" } as React.CSSProperties
              }
            >
              <input
                {...inputProps}
                ref={field}
                aria-label={inputProps["aria-label"] || caption}
                form={form}
                type={type}
                disabled={disabled}
                readOnly={readOnly}
                placeholder={placeholder}
                maxLength={limit}
                value={text}
                onChange={(e) => {
                  const next = e.currentTarget.value;
                  if (value === undefined) setDraft(next);
                  if (sound && !(e.nativeEvent as InputEvent).isComposing)
                    (audio.current ??= keySounds()).play(
                      "thock",
                      38,
                      1,
                      0,
                      false,
                    );
                  onChange?.(e);
                  onValueChange?.(next);
                }}
              />
              <span className="sk-tape-roller" aria-hidden="true" />
            </label>
            <button
              aria-label={"Clear " + caption}
              disabled={!clearable}
              type="button"
              onPointerDown={(e) => {
                if (e.isPrimary && !e.button) {
                  e.preventDefault();
                  e.currentTarget.dataset.held = "true";
                }
              }}
              onPointerUp={(e) => delete e.currentTarget.dataset.held}
              onPointerCancel={(e) => delete e.currentTarget.dataset.held}
              onPointerLeave={(e) => delete e.currentTarget.dataset.held}
              onClick={clear}
            >
              <span>
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M9 5h12v14H9l-7-7zM12 9l6 6m-6 0 6-6" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </>
    );
  },
);

export default TapeInput;
