"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { instrument } from "../lib/studio";

const setupPulse = instrument((s) => {
  const {
    values: v,
    panel,
    bright,
    silver,
    ink,
    side,
    black,
    light,
    box,
    disc,
    paint,
  } = s;
  const idle = s.metal(0x53565a, 0.35, 0.4);
  panel.label("PULSE", -4.04, -2.43, 0.36, undefined, "left");
  panel.label("RHYTHM   /   08", -4.02, -1.99, 0.13, undefined, "left");
  box(2.24, 0.11, 0.85, 0.09, black, 0.95, 0.05, -2.23);
  const lcd = paint(2, 0.64, 0.95, 0.11, -2.23);
  const dial = disc(0.55, 0.42, silver, 3.56, 0.25, -2.18, "tempo");
  disc(0.6, 0.08, black, 3.56, 0.04, -2.18);
  box(0.04, 0.015, 0.22, 0, ink, 0, 0.215, -0.35, "", dial);
  for (let i = 0; i < 42; i++) {
    const a = (i * Math.PI) / 21;
    box(
      0.025,
      0.29,
      0.032,
      0,
      side,
      0.546 * Math.sin(a),
      0,
      0.546 * Math.cos(a),
      "",
      dial,
    ).rotation.y = a;
  }
  for (let i = 0; i < 25; i++) {
    const a = i * 0.2 - 2.4;
    panel.label(
      "·",
      3.56 + 0.72 * Math.sin(a),
      -2.18 - 0.72 * Math.cos(a),
      i % 6 ? 0.14 : 0.26,
    );
  }
  panel.label("TEMPO", 2.53, -2.19, 0.12);
  const lights = Array.from({ length: 8 }, (_, i) =>
    box(0.22, 0.03, 0.055, 0.02, side, -3.43 + i * 0.98, 0.034, -1.35),
  );
  const pads = Array.from({ length: 24 }, (_, i) => {
    const x = -3.43 + (i % 8) * 0.98,
      z = -0.77 + Math.floor(i / 8) * 0.98;
    const cap = s.keycap(x, z, 0.8, 0.78, "pad" + i, idle);
    const strip = box(0.28, 0.015, 0.037, 0.01, black, 0, 0.108, 0.22, "", cap);
    return { cap, strip };
  });
  const clear = s.keycap(-3.54, 2.44, 1, 0.54, "clear", side);
  paint(0.9, 0.43, 0, 0.108, 0, clear).label("CLEAR", 0, 0, 0.14);
  panel.label("01  KICK     02  SNARE     03  HAT", -0.28, 2.48, 0.143);
  const selected = box(0.07, 0.038, 0.5, 0.02, light, -4.17, 0.02, -0.77);
  let row = 0,
    head = -1,
    touch = -1,
    paintBit = "1",
    lastTempo = -1;
  function pad(i: number, first: boolean) {
    const pattern = String(v.pattern);
    if (first) paintBit = pattern[i] === "1" ? "0" : "1";
    if (!pads[i] || touch === i) return;
    touch = i;
    row = Math.floor(i / 8);
    s.set({ pattern: pattern.slice(0, i) + paintBit + pattern.slice(i + 1) });
  }
  const tempo = (n: number) =>
    s.set({ tempo: Math.max(60, Math.min(180, Math.round(n))) });
  return {
    draw(dt) {
      if (!s.running) head = -1;
      const bpm = Number(v.tempo);
      if (lastTempo !== bpm) {
        lcd.ctx.clearRect(-1, -0.32, 2, 0.64);
        lcd.label(String(bpm), -0.3, 0, 0.4, "#f1fff9");
        lcd.label("BPM", 0.5, 0.06, 0.15, "#abbab2");
        lastTempo = bpm;
      }
      dial.rotation.y = 2.4 - (bpm - 60) * 0.04;
      selected.position.z = -0.77 + row * 0.98;
      clear.position.y = touch === 24 ? 0.075 : 0.16;
      lights.forEach((led, i) => (led.material = i === head ? light : side));
      pads.forEach(({ cap, strip }, i) => {
        const on = String(v.pattern)[i] === "1",
          strike = i % 8 === head && on;
        cap.material = strike ? light : on ? bright : idle;
        strip.material = on ? black : side;
        const target = touch === i ? 0.077 : strike ? 0.105 : on ? 0.155 : 0.19;
        const k = 1 - Math.exp(-dt * 30);
        cap.position.y += (target - cap.position.y) * k;
      });
    },
    down({ part }) {
      if (part === "clear") {
        touch = 24;
        s.set({ pattern: "0".repeat(24) });
      }
      if (part.startsWith("pad")) pad(Number(part.slice(3)), true);
    },
    move({ part, x, z, dx, dy }) {
      if (part === "tempo") tempo(Number(v.tempo) + dx - dy);
      if (!part.startsWith("pad")) return;
      const col = Math.round((x + 3.43) / 0.98),
        r = Math.round((z + 0.77) / 0.98);
      if (col >= 0 && col < 8 && r >= 0 && r < 3) pad(r * 8 + col, false);
    },
    up() {
      touch = -1;
    },
    key(k) {
      if (k === "ArrowUp" || k === "ArrowDown")
        row = (row + (k === "ArrowUp" ? 2 : 1)) % 3;
      if (k === "ArrowLeft" || k === "ArrowRight")
        tempo(Number(v.tempo) + (k === "ArrowLeft" ? -1 : 1));
      if (/^[1-8]$/.test(k)) {
        pad(row * 8 + Number(k) - 1, true);
        touch = -1;
      }
    },
    stepLength: () => 30 / Number(v.tempo),
    beat(n) {
      head = n % 8;
      const bits = String(v.pattern);
      if (bits[head] === "1") s.note(164, 0.29, 0.43, "sine", 40);
      if (bits[head + 8] === "1") {
        s.note(235, 0.15, 0.18, "triangle", 98);
        s.note(873, 0.08, 0.056, "sawtooth", 334);
      }
      if (bits[head + 16] === "1") s.note(5700, 0.055, 0.045, "square", 2930);
    },
  };
}, true);

export default function PulseSequencer({
  tempo = 108,
  pattern = "100010100010001010101010",
  sound = true,
  ...events
}: InstrumentProps & { tempo?: number; pattern?: string; sound?: boolean }) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPulse}
      settings={{ tempo, pattern, sound }}
      description="Pulse. Tap or paint pads, drag the tempo dial, or press play. Space to play, up and down select a row, 1–8 toggle steps, left and right change tempo."
    />
  );
}
