"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupWaveScope = benchStage(
  10.5,
  6.97,
  -2.85,
  0.15,
  -0.29,
  (
    {
      v,
      n,
      box,
      group,
      stamp,
      knob,
      dark,
      enamel,
      orange,
      ivory,
      ink,
      screw,
      change,
    },
    r,
    s,
  ) => {
    box(r, 8.08, 4.98, 3.44, 0.39, enamel);
    for (const x of [-3.25, 3.25])
      for (const z of [-1.03, 1.03])
        box(r, 0.92, 0.37, 0.84, 0.12, ink, x, -2.5, z);
    for (let i = 0; i < 9; i++)
      box(r, 0.07, 0.087, 1.62, 0.03, ink, 4.022, 1.49 - i * 0.23, 0.07);
    const deck = group(r, 0, 0, 1.74);
    box(deck, 5.46, 4.23, 0.38, 0.18, dark, -0.989);
    box(deck, 5.22, 4.11, 0.19, 0.091, ink, -0.989, 0, 0.146);
    const art = s.artwork(576, 420),
      c = art.ctx;
    s.plane(deck, 4.92, 3.62, art.mat, -0.989, 0, 0.248, "display");
    const gain = knob(deck, 0.45, 2.81, 1.11, 0, "gain", ivory),
      freq = knob(deck, 0.45, 2.81, -0.34, 0, "rate", ivory);
    box(deck, 1.76, 4.24, 0.081, 0.039, ink, 2.81);
    stamp(deck, 1.2, 0.21, 2.81, 1.87, 0.056, "V O L T");
    stamp(deck, 1.23, 0.21, 2.81, 0.404, 0.056, "T I M E");
    box(deck, 1.26, 0.53, 0.32, 0.085, orange, 2.81, -1.44, 0.12, "shape");
    stamp(deck, 1.11, 0.235, 2.81, -1.44, 0.301, "MODE");
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        screw(deck, i ? 3.58 : 2.05, j ? -1.91 : 1.91, 0.04);
    let startX = 0,
      startY = 0,
      phase = 0.3;
    function shape() {
      const all = ["sine", "pulse", "triangle"];
      s.set({ shape: all[(all.indexOf(String(v.shape)) + 1) % 3] });
    }
    function toggle() {
      s.set({ freeze: !v.freeze });
    }
    return {
      press() {
        startX = n("cycles");
        startY = n("gain");
      },
      drag(e) {
        if (e.part === "display" || e.part === "rate")
          change(
            "cycles",
            startX + (e.part === "display" ? e.dx : e.dy) * 2.44,
            1,
            10,
          );
        if (e.part === "display" || e.part === "gain")
          change("gain", startY + e.dy * 36, 10, 100);
      },
      release(e, c) {
        if (c || e.moved) return;
        if (e.part === "shape") shape();
        else if (e.part === "rate")
          change("cycles", (n("cycles") % 10) + 1, 1, 10);
        else if (e.part === "gain")
          change("gain", (n("gain") % 100) + 10, 10, 100);
        else toggle();
      },
      key(k) {
        if (k === "Enter") shape();
        else if (k === " ") toggle();
        else if (k === "ArrowRight" || k === "ArrowLeft")
          change("cycles", n("cycles") + (k === "ArrowRight" ? 1 : -1), 1, 10);
        else change("gain", n("gain") + (k === "ArrowUp" ? 4 : -4), 10, 100);
      },
      draw(dt, _e, reduced) {
        const active = !v.freeze && !reduced;
        if (active) phase += dt * 1.62;
        gain.rotation.z = 2.6 - n("gain") * 0.051;
        freq.rotation.z = 2.6 - n("cycles") * 0.51;
        c.save();
        c.fillStyle = "#031c18";
        c.fillRect(0, 0, 576, 420);
        c.fillStyle = "#23443b";
        for (let i = 0; i < 13; i++) c.fillRect(i * 48, 0, 2, 420);
        for (let i = 0; i < 9; i++) c.fillRect(0, 18 + i * 48, 576, 2);
        c.strokeStyle = "#8afcd1";
        c.lineWidth = 4;
        c.shadowColor = "#00ff90";
        c.shadowBlur = 10;
        c.beginPath();
        for (let i = 0; i <= 576; i++) {
          const y = Math.sin(phase + (i / 576) * n("cycles") * Math.PI * 2);
          c.lineTo(
            i,
            210 -
              1.64 *
                n("gain") *
                (v.shape === "sine"
                  ? y
                  : v.shape === "triangle"
                    ? (Math.asin(y) * 2) / Math.PI
                    : Math.sign(y)),
          );
        }
        c.stroke();
        c.fillStyle = "#8afcd1";
        c.font = "bold 20px monospace";
        c.fillText(
          (v.freeze ? "HOLD" : "CH 1") +
            "    " +
            n("cycles") +
            " cyc    " +
            n("gain") +
            "%   " +
            String(v.shape).toUpperCase(),
          18,
          32,
        );
        c.restore();
        art.texture.needsUpdate = true;
        return active;
      },
    };
  },
);

export default function WaveScope({
  finish = "milk",
  gain = 64,
  cycles = 3,
  shape = "sine",
  freeze = false,
  ...events
}: InstrumentProps & {
  finish?: "milk" | "juniper" | "coal";
  gain?: number;
  cycles?: number;
  shape?: "sine" | "triangle" | "pulse";
  freeze?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupWaveScope}
      settings={{ finish, gain, cycles, shape, freeze }}
      description="Wave Scope. Drag on the screen to change amplitude and frequency. Left and right adjust frequency. Up and down adjust gain. Space freezes the trace and Enter switches waveforms."
    />
  );
}
