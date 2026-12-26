"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupBrassMetronome = benchStage(
  6.8,
  7.8,
  -3.15,
  0.11,
  -0.28,
  (
    {
      group,
      box,
      face,
      ring,
      enamel,
      ink,
      steel,
      dark,
      base,
      brass,
      stamp,
      n,
      v,
      change,
      hit,
      click,
    },
    r,
    s,
  ) => {
    const profile = new THREE.Shape();
    profile.moveTo(-1.7, -2.44);
    profile.lineTo(1.7, -2.44);
    profile.lineTo(0.52, 2.88);
    profile.lineTo(-0.52, 2.88);
    profile.closePath();
    s.add(
      r,
      new THREE.ExtrudeGeometry(profile, {
        depth: 1.8,
        bevelThickness: 0.08,
        bevelSize: 0.08,
        bevelSegments: 5,
      }),
      enamel,
      0,
      0,
      -0.9,
    );
    base(r, 3.74, 0.38, 2.29, -2.69, ink);
    box(r, 3.52, 0.093, 2.07, 0.03, brass, 0, -2.43);
    box(r, 1.21, 0.11, 2.04, 0.035, brass, 0, 2.96);
    box(r, 0.94, 4.71, 0.09, 0.045, ink, 0, 0.39, 1);
    for (const i of [-1, 1]) {
      box(r, 0.045, 5.33, 0.044, 0.02, brass, i * 1.01, 0.24, 1).rotation.z =
        0.218 * i;
      for (let j = 0; j <= 28; j++)
        box(
          r,
          j % 4 ? 0.1 : 0.19,
          0.024,
          0.032,
          0.006,
          brass,
          0.34 * i,
          2.44 - j * 0.117,
          1.054,
        );
    }
    const pivot = group(r, 0, -1.55, 1.17);
    box(pivot, 0.09, 4.28, 0.08, 0.03, steel, 0, 2.08);
    const weight = group(pivot);
    box(weight, 0.88, 0.53, 0.26, 0.07, brass);
    box(weight, 0.72, 0.38, 0.04, 0.025, ink, 0, 0, 0.14);
    const label = stamp(weight, 0.69, 0.31, 0, 0, 0.17, "");
    for (const i of [-1, 1])
      box(weight, 0.82, 0.025, 0.03, 0.01, ink, 0, 0.207 * i, 0.13);
    face(pivot, 0.33, 0.24, brass);
    face(pivot, 0.245, 0.14, dark, 0, 0, 0.16);
    ring(pivot, 0.17, 0.025, brass, 0, 0, 0.235);
    face(pivot, 0.065, 0.08, brass, 0, 0, 0.23);
    stamp(r, 1.88, 0.22, 0, -2.15, 1.01, "MAELZEL   •   BPM");
    hit(r, 0, 0, 0, 3.58, 6.05, 2.72, "tempo");
    let from = 0,
      phase = 0,
      angle = -0.19;
    function toggle() {
      s.set({ running: !v.running });
      if (v.running) {
        phase = 0;
        click("wood");
      }
    }
    return {
      press() {
        from = n("tempo");
      },
      drag(e) {
        change("tempo", from - e.dy * 51, 40, 208);
      },
      release(e, c) {
        if (!c && !e.moved) toggle();
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else
          change(
            "tempo",
            k === "Home"
              ? 96
              : n("tempo") + (k === "ArrowLeft" || k === "ArrowDown" ? -2 : 2),
            40,
            208,
          );
      },
      draw(dt, _e, reduced) {
        const bpm = n("tempo");
        weight.position.y = 4 - (bpm - 40) / 51;
        label.print(String(bpm));
        if (v.running) {
          phase += (dt * bpm) / 60;
          if (phase >= 1) {
            phase -= 2;
            click("wood");
          }
        }
        const target = v.running
          ? (reduced ? 0.05 : 0.45) * Math.cos(phase * Math.PI)
          : -0.19;
        angle = THREE.MathUtils.damp(angle, target, v.running ? 32 : 9, dt);
        pivot.rotation.z = angle;
        return !!v.running || Math.abs(angle - target) > 0.001;
      },
    };
  },
);

export default function BrassMetronome({
  finish = "oxblood",
  tempo = 96,
  running = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "oxblood" | "marine" | "milk";
  tempo?: number;
  running?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupBrassMetronome}
      settings={{ finish, tempo, running, sound }}
      description="Brass Metronome. Tap the case or press Space to start and pause. Slide the weight or use arrows to set tempo."
    />
  );
}
