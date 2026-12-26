import { MediaFields, useMedia } from "./Media";
import {
  parseConfig,
  maxSelection,
  hasTrimRange,
  selectionOptions,
  type Item,
  type Config,
  type Control,
} from "@/lib/catalog";
import { Pause, Play, RotateCcw, Waves } from "lucide-react";

export function Controls({
  item,
  config,
  change,
  reset,
  playing,
  command,
}: {
  item: Item;
  config: Config;
  change: (config: Config) => void;
  reset: () => void;
  playing: boolean;
  command: (action: string) => void;
}) {
  const { values: media } = useMedia(item);
  function update(key: string, value: Config[string]) {
    const next = { ...config, [key]: value };
    if (item.slug === "range-slider" && key === "defaultHigh")
      next.defaultLow = Math.min(Number(value), Number(config.defaultLow));
    if (item.slug === "latch-checkbox" && key === "defaultChecked")
      next.indeterminate = false;
    change(item.category === "UI" ? parseConfig(item, next) : next);
  }
  const flip = (key: string, i: number) => {
    const bits = String(config[key]);
    update(
      key,
      bits.slice(0, i) + (bits[i] === "1" ? "0" : "1") + bits.slice(i + 1),
    );
  };
  const fieldInput = (field: Control) => {
    const { key, label } = field;
    if (field.type === "toggle")
      return (
        <label key={key} className="control-row">
          {label}
          <span className="switch">
            <input
              type="checkbox"
              checked={Boolean(config[key])}
              onChange={(e) => update(key, e.target.checked)}
            />
            <span />
          </span>
        </label>
      );
    return (
      <label className="control-field" key={key}>
        <span className="control-label">
          {label}
          {field.type === "range" && (
            <output>
              {config[key]}
              {field.unit}
            </output>
          )}
        </span>
        {field.type === "date" || field.type === "time" ? (
          <input
            aria-label={label}
            type={field.type}
            value={String(config[key])}
            onChange={(e) => update(key, e.target.value)}
          />
        ) : field.type === "text" ? (
          <input
            aria-label={label}
            type="text"
            maxLength={field.length}
            value={String(config[key])}
            onChange={(e) => update(key, e.target.value)}
          />
        ) : field.type === "select" ? (
          <select
            aria-label={label}
            value={String(config[key])}
            onChange={(e) => update(key, e.target.value)}
          >
            {selectionOptions(field, config).map((value) => (
              <option key={value} value={value}>
                {field.options.length
                  ? value[0].toUpperCase() + value.slice(1)
                  : value}
              </option>
            ))}
          </select>
        ) : (
          <input
            aria-label={label}
            type="range"
            value={Number(config[key])}
            min={
              hasTrimRange(item.slug) && key === "to"
                ? Number(config.from) + 1
                : key === "size" &&
                    (item.slug === "turbine-spinner" ||
                      item.slug === "hourglass-loader") &&
                    config.interactive
                  ? 44
                  : field.min
            }
            max={
              hasTrimRange(item.slug) && key === "from"
                ? Number(config.to) - 1
                : key === "defaultValue"
                  ? item.slug === "film-strip"
                    ? (media.images?.length || 3) - 1
                    : (maxSelection(item.slug, config) ?? field.max)
                  : field.max
            }
            step={
              key === "defaultValue" && item.slug === "marquee-rating"
                ? Number(config.step)
                : field.step
            }
            onChange={(e) => update(key, Number(e.target.value))}
          />
        )}
      </label>
    );
  };
  return (
    <>
      <div className="controls-title">
        Controls
        <button aria-label="Reset settings" title="Reset" onClick={reset}>
          <RotateCcw size={15} />
        </button>
      </div>
      {item.category === "3D" && (
        <details className="scene-settings">
          <summary>
            Scene <span>Camera & lighting</span>
          </summary>
          {item.controls
            .filter((f) => f.key.startsWith("studio"))
            .map(fieldInput)}
        </details>
      )}
      <MediaFields
        item={item}
        change={(patch) => change({ ...config, ...patch })}
      />
      {item.controls.filter((f) => !f.key.startsWith("studio")).map(fieldInput)}
      {item.slug === "pulse-sequencer" && (
        <div className="steps">
          {["Kick", "Snare", "Hat"].map((voice, r) => (
            <div key={voice}>
              <span>{voice}</span>
              {Array.from({ length: 8 }, (_, i) => (
                <button
                  key={i}
                  aria-label={voice + " " + (i + 1)}
                  aria-pressed={String(config.pattern)[r * 8 + i] === "1"}
                  onClick={() => flip("pattern", r * 8 + i)}
                />
              ))}
            </div>
          ))}
        </div>
      )}
      {item.slug === "mix-console" && (
        <div className="mute-buttons">
          {["Bass", "Keys", "Pad", "Lead"].map((name, i) => (
            <button
              key={name}
              aria-label={"Mute " + name}
              aria-pressed={String(config.mutes)[i] === "1"}
              onClick={() => flip("mutes", i)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      {item.action && (
        <div className="transport-buttons">
          {item.action === "pulse" ? (
            <button onClick={() => command("pulse")}>
              <Waves size={15} />
              Pulse
            </button>
          ) : item.action === "play" ? (
            <button onClick={() => command("play")}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? "Pause" : "Play"}
            </button>
          ) : item.action === "advance" ? (
            <>
              <button onClick={() => command("zero")}>Clear</button>
              <button onClick={() => command("advance")}>Count +1</button>
            </>
          ) : item.action === "swing" ? (
            <button onClick={() => command("swing")}>Swing</button>
          ) : item.action === "restart" ? (
            <button onClick={() => command("restart")}>
              {item.slug === "tilt-maze" ? "Restart maze" : "Restart"}
            </button>
          ) : null}
          {item.slug === "loop-deck" && (
            <button onClick={() => command("cue")}>Cue</button>
          )}
        </div>
      )}
      <div className="presets">
        <span>Presets</span>
        <div className="preset-buttons">
          {Object.entries(item.presets).map(([name, patch]) => {
            const values = { ...item.defaults, ...patch };
            return (
              <button
                key={name}
                aria-pressed={Object.keys(values).every(
                  (k) => values[k] === config[k],
                )}
                onClick={() => change(values)}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
