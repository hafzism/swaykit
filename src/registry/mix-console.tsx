"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { instrument } from "../lib/studio";

const setupMix = instrument((s) => {
  const { values: v, panel, ink, black, bright, silver, side, box, paint } = s;
  panel.label("MIX", 3.68, -2.44, 0.45);
  panel.label("4 CHANNEL", 3.68, -2.04, 0.135);
  const bank = ["bass", "keys", "pad", "lead"];
  const muted = (i: number) => String(v.mutes)[i] === "1";
  const level = (i: number) => Number(v[bank[i]]) / 100;
  const mute = (i: number) =>
    s.set({
      mutes: Array.from(String(v.mutes), (b, j) =>
        i === j ? (b === "1" ? "0" : "1") : b,
      ).join(""),
    });
  const fader = (i: number, n: number) =>
    s.set({ [bank[i]]: Math.round(Math.min(100, Math.max(0, n))) });
  let current = 0;
  const bars = bank.map((name, i) => {
    const x = -3.64 + 1.75 * i;
    panel.label(name.toUpperCase(), x, -2.54, 0.17);
    panel.label("0" + (i + 1), x, 2.83, 0.12);
    box(0.12, 0.08, 3.91, 0.05, black, x, 0.018, -0.36);
    for (let j = 0; j <= 20; j++)
      box(
        j % 5 ? 0.16 : 0.34,
        0.01,
        0.015,
        0,
        side,
        x - 0.43,
        0.018,
        -2 + j * 0.164,
      );
    s.target(1.43, 0.45, 3.91, x, 0.22, -0.36, "slider" + i);
    s.target(1.36, 0.32, 1.1, x, 0.16, 2.12, "mute" + i);
    const slider = box(1.04, 0.23, 0.58, 0.07, ink, x, 0.195, 0, "slider" + i);
    box(
      0.99,
      0.05,
      0.51,
      0.02,
      i === 3 ? side : silver,
      0,
      0.13,
      0,
      "",
      slider,
    );
    box(
      0.94,
      0.016,
      0.042,
      0,
      i === 3 ? bright : black,
      0,
      0.16,
      0,
      "",
      slider,
    );
    const meters = Array.from({ length: 17 }, (_, j) =>
      box(0.105, 0.021, 0.115, 0.01, side, x + 0.54, 0.014, 1.28 - 0.205 * j),
    );
    const button = s.keycap(x, 2.12, 0.94, 0.67, "mute" + i, bright);
    const face = paint(0.85, 0.49, 0, 0.108, 0, button);
    face.label("M", 0, 0, 0.23);
    const led = box(0.22, 0.02, 0.04, 0, black, 0, 0.109, 0.189, "", button);
    return { slider, meters, button, led };
  });
  const scale = paint(1.21, 2.62, 3.6, 0.062, -0.12);
  box(1.38, 0.08, 2.95, 0.08, ink, 3.6, 0.014, -0.12);
  scale.label("L     R", 0, -1.07, 0.14, "#ccc");
  const master = Array.from({ length: 2 }, (_, j) =>
    Array.from({ length: 14 }, (_, k) =>
      box(
        0.34,
        0.014,
        0.09,
        0.01,
        side,
        3.39 + 0.42 * j,
        0.076,
        0.88 - k * 0.139,
      ),
    ),
  );
  panel.label("MASTER", 3.61, 1.58, 0.145);
  const setPosition = (part: string, z: number) => {
    current = Number(part.slice(-1));
    fader(current, (1.28 - z) / 0.0328);
  };
  const peaks = bank.map(() => 0);
  return {
    draw(dt) {
      bars.forEach(({ slider, meters, button, led }, i) => {
        peaks[i] *= Math.exp(-dt * 3);
        const on = !muted(i),
          value = on ? level(i) * (s.running ? 0.35 + peaks[i] * 0.65 : 1) : 0;
        slider.position.z +=
          (1.28 - 3.28 * level(i) - slider.position.z) *
          (1 - Math.exp(-dt * 26));
        button.position.y +=
          ((on ? 0.16 : 0.08) - button.position.y) * (1 - Math.exp(-dt * 24));
        led.material = on ? side : s.light;
        meters.forEach((m, j) => (m.material = j < value * 17 ? ink : silver));
      });
      master.forEach((col, j) => {
        const sum = peaks.reduce(
          (sum, peak, i) =>
            sum + (muted(i) ? 0 : level(i) * peak * (i % 2 === j ? 1 : 0.46)),
          0,
        );
        col.forEach(
          (m, k) => (m.material = s.running && k < sum * 11 ? s.light : side),
        );
      });
    },
    down({ part, z }) {
      if (part.startsWith("slider")) setPosition(part, z);
      if (part.startsWith("mute")) mute(Number(part.slice(-1)));
    },
    move({ part, z }) {
      if (part.startsWith("slider")) setPosition(part, z);
    },
    key(k) {
      if (/^[1-4]$/.test(k)) {
        current = Number(k) - 1;
        mute(current);
      }
      if (k === "ArrowLeft" || k === "ArrowRight")
        current = (current + (k === "ArrowLeft" ? 3 : 1)) % 4;
      if (k === "ArrowUp" || k === "ArrowDown")
        fader(current, level(current) * 100 + (k === "ArrowUp" ? 4 : -4));
    },
    stepLength: () => 0.245,
    beat(step) {
      const fundamental = [110, 82.407, 130.81, 98][Math.floor(step / 8) % 4];
      const chord = [1, 1.1892, 1.4983, 2];
      const voice = (
        i: number,
        f: number,
        d: number,
        gain: number,
        wave: OscillatorType = "sine",
      ) => {
        if (muted(i) || !level(i)) return;
        peaks[i] = 1;
        s.note(f, d, gain * level(i), wave);
      };
      if (step % 2 === 0) voice(0, fundamental, 0.49, 0.27, "triangle");
      voice(1, fundamental * 2 * chord[step % 4], 0.32, 0.17);
      if (step % 4 === 0)
        for (const ratio of chord) voice(2, fundamental * ratio, 1.35, 0.075);
      if (step % 3 === 1)
        voice(
          3,
          fundamental * 4 * chord[(step * 3) % 4],
          0.48,
          0.11,
          "triangle",
        );
    },
  };
});
export default function MixConsole({
  bass = 74,
  keys = 42,
  pad = 85,
  lead = 56,
  mutes = "0000",
  sound = true,
  ...events
}: InstrumentProps & {
  bass?: number;
  keys?: number;
  pad?: number;
  lead?: number;
  mutes?: string;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupMix}
      settings={{ bass, keys, pad, lead, mutes, sound }}
      description="Mix. Drag faders and press M to mute. Space plays, 1–4 mute channels, left and right select, up and down change levels."
    />
  );
}
