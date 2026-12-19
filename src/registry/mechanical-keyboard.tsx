"use client";
import * as React from "react";
import {
  InstrumentFrame,
  type Setup,
  type Settings,
  type InstrumentProps,
} from "../lib/instrument-frame";
import { connectKeyboard } from "../lib/keyboard-input";
import { capColors } from "../lib/keyboard-layout";

export type MechanicalKeyboardProps = InstrumentProps & {
  layout?: "auto" | "full" | "compact";
  keycaps?: "midnight" | "porcelain" | "carbon" | "sand" | "ice";
  accent?: "lavender" | "graphite" | "orange" | "blue" | "sage";
  caseFinish?: "silver" | "black";
  legends?: "sans" | "mono" | "blank";
  spaceLabel?: string;
  switchType?: "thock" | "clicky" | "silent";
  angle?: number;
  turn?: number;
  travel?: number;
  sound?: boolean;
  volume?: number;
  backlight?: boolean;
  paint?: string;
  onTextChange?: (text: string) => void;
};
export default function MechanicalKeyboard({
  layout = "auto",
  keycaps = "midnight",
  caseFinish = "black",
  accent = "lavender",
  legends = "sans",
  spaceLabel = "",
  switchType = "thock",
  angle = 42,
  turn = -35,
  travel = 4,
  volume = 58,
  sound = true,
  backlight = true,
  paint = "",
  onChange,
  onTextChange,
  onSnapshot,
  ...events
}: MechanicalKeyboardProps) {
  const field = React.useRef<HTMLTextAreaElement>(null);
  const [brush, select] = React.useState(-1);
  const tools = React.useRef({ brush, output: onTextChange });
  React.useEffect(() => {
    tools.current.brush = brush;
    tools.current.output = onTextChange;
  }, [brush, onTextChange]);
  // The text buffer belongs to this instance. Only appearance and sound are shared.
  const [local, setLocal] = React.useState<Settings>({});
  const settings: Settings = {
    layout,
    keycaps,
    accent,
    caseFinish,
    legends,
    spaceLabel,
    switchType,
    angle,
    turn,
    travel,
    sound,
    volume,
    backlight,
    paint,
    ...local,
  };
  const change = (next: Settings) => {
    if (!onChange)
      setLocal({
        sound: next.sound,
        volume: next.volume,
        backlight: next.backlight,
        paint: next.paint,
      });
    onChange?.(next);
  };
  const setup = React.useCallback<Setup>(
    (canvas, initial, update) =>
      connectKeyboard(canvas, initial, update, field.current!, tools.current),
    [],
  );
  const labels = [
    "Porcelain",
    "Stone",
    "Graphite",
    "Orange",
    "Blue",
    "Sage",
    "Honey",
    "Lavender",
  ];
  const editing = brush >= 0;
  const muted = !settings.sound || !settings.volume;
  const mode = React.useRef(brush);
  React.useEffect(() => {
    if (mode.current !== brush) field.current?.focus({ preventScroll: true });
    mode.current = brush;
  }, [brush]);
  return (
    <div data-sk-keys={settings.keycaps} data-render={!!onSnapshot}>
      <style>{`
      [data-sk-keys] {display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;isolation:isolate;width:100%;height:100%;min-height:220px;aspect-ratio:1.72;container-type:size;box-sizing:border-box}
      [data-sk-keys] [data-instrument] {min-height:0!important;aspect-ratio:auto!important;flex:0 1 min(54cqw,calc(100cqh - 50px));width:100%}
      [data-sk-keys="midnight"] [data-instrument] {flex-basis:min(78cqw,calc(100cqh - 48px))}
      [data-sk-keys] .sk-key-bar {display:flex;align-items:center;box-sizing:border-box;gap:1px;margin:0 auto;width:min(88%,570px);max-width:100%;flex:0 0 46px;border-bottom:1px solid #8a8a884d;position:relative;z-index:2}
      [data-sk-keys] textarea {font:500 18px/28px system-ui,sans-serif;letter-spacing:-.025em;padding:0 5px;background:none;resize:none;border:0;min-width:0;flex:1;height:28px;color:inherit;outline:none;scrollbar-width:none;white-space:pre;overflow:auto;box-shadow:none}
      [data-sk-keys] textarea::placeholder {color:currentColor;opacity:.52}
      [data-sk-keys] .sk-key-bar:focus-within {border-color:currentColor}
      [data-sk-keys] button {display:grid;place-items:center;cursor:pointer;flex:none;position:relative;width:42px;height:42px;padding:0;background:none;border:0;opacity:.76;color:inherit;border-radius:50%;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
      [data-sk-keys] button:hover, [data-sk-keys] button:focus-visible {opacity:1;background:#8a8a881c}
      [data-sk-keys] button:focus-visible {outline:2px solid currentColor;outline-offset:-3px}
      [data-sk-keys] button:active {transform:scale(.92)}
      [data-sk-keys] .sk-paints {display:flex;align-items:center;flex:1;min-width:0;justify-content:space-between}
      [data-sk-keys] .sk-paints button {opacity:1;flex:1 1 0;width:auto;min-width:0;max-width:44px}
      [data-sk-keys] .sk-paints span {box-sizing:border-box;display:block;border-radius:50%;border:1px solid #7775;width:21px;height:21px}
      [data-sk-keys] .sk-paints [aria-pressed=true] span {outline:1.5px solid currentColor;outline-offset:3px}
      [data-sk-keys] [data-hidden=true]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
      [data-sk-keys][data-render=true] .sk-key-bar {display:none}
      [data-sk-keys][data-render=true] [data-instrument] {flex:1}
      @container (width<590px) {
        [data-sk-keys] [data-instrument] {flex-basis:min(60cqw,calc(100cqh - 46px))}
        [data-sk-keys] .sk-key-bar {width:96%;gap:0}
        [data-sk-keys] textarea {font-size:16px}
        [data-sk-keys] button {width:36px}
        [data-sk-keys] .sk-paints span {width:17px;height:17px}
      }
    `}</style>
      <div className="sk-key-bar">
        <textarea
          ref={field}
          aria-label="Keyboard typing area"
          placeholder="Type something…"
          rows={1}
          wrap="off"
          maxLength={500}
          inputMode="none"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          data-hidden={editing}
          tabIndex={editing ? -1 : 0}
        />
        {editing ? (
          <>
            <div
              className="sk-paints"
              role="group"
              aria-label="Choose a colour, then press keys to paint"
            >
              {capColors.map((color, i) => (
                <button
                  key={color}
                  type="button"
                  title={labels[i]}
                  aria-label={"Paint " + labels[i]}
                  aria-pressed={brush === i + 1}
                  onClick={() => select(i + 1)}
                >
                  <span style={{ background: color }} />
                </button>
              ))}
              <button
                type="button"
                aria-label="Erase key colour"
                title="Erase key colour"
                aria-pressed={brush === 0}
                onClick={() => select(0)}
              >
                <span
                  style={{
                    background:
                      "linear-gradient(135deg,transparent 45%,currentColor 46% 54%,transparent 55%)",
                  }}
                />
              </button>
            </div>
            <button
              type="button"
              aria-label="Reset painted keys"
              title="Reset painted keys"
              onClick={() => change({ ...settings, paint: "" })}
            >
              <Glyph path="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              aria-label="Clear typing"
              title="Clear typing"
              onClick={() => {
                field.current!.value = "";
                onTextChange?.("");
                field.current!.focus({ preventScroll: true });
              }}
            >
              <Glyph path="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
            </button>
            <button
              type="button"
              aria-label={muted ? "Enable key sound" : "Mute key sound"}
              title={muted ? "Enable key sound" : "Mute key sound"}
              onClick={() =>
                change({
                  ...settings,
                  sound: !!muted,
                  volume: settings.volume || 58,
                })
              }
            >
              <Glyph
                path={
                  "M3 9h4l5-5v16l-5-5H3Z " +
                  (muted ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6m3-9q6 6 0 12")
                }
              />
            </button>
          </>
        )}
        <button
          type="button"
          aria-label={editing ? "Finish painting" : "Paint keycaps"}
          title={editing ? "Finish painting" : "Paint keycaps"}
          onClick={() => select(editing ? -1 : 4)}
        >
          <Glyph
            path={
              editing
                ? "M4 12l5 5L20 6"
                : "M9 13 18 3q3-2 3 1l-9 12M9 13q-4 0-4 4l-3 3q10 2 10-4Z"
            }
          />
        </button>
      </div>
      <InstrumentFrame
        {...events}
        settings={settings}
        setup={setup}
        onChange={change}
        onSnapshot={onSnapshot}
        focusable={false}
        description="Mechanical keyboard. Tap the keys or focus the typing area to type. Hold to repeat, slide across keys, or tap Shift before a letter. Drag the dial to change volume."
      />
    </div>
  );
}
function Glyph({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={path} />
    </svg>
  );
}
