"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupFlightHorizon = motionStage(
  6.98,
  7.24,
  -3.189,
  0.087,
  -0.185,
  [["roll", -55, 55, -12], ["pitch", -32, 32, 5], "level", false],
  (
    {
      box,
      group,
      face,
      ring,
      screw,
      stamp,
      knob,
      hit,
      ink,
      white,
      steel,
      dark,
      enamel,
      hazard,
    },
    root,
    s,
  ) => {
    box(root, 5.843, 5.842, 1.622, 0.43, enamel);
    box(root, 5.47, 5.468, 0.258, 0.21, dark, 0, 0, 0.804);
    for (const d of [-1, 1])
      for (const v of [-1, 1]) screw(root, 2.354 * d, 2.354 * v, 0.956, 0.177);
    face(root, 2.636, 0.422, ink, 0, 0, 1.01);
    ring(root, 2.542, 0.097, steel, 0, 0, 1.182);
    ring(root, 2.417, 0.059, ink, 0, 0, 1.246);
    const a = s.artwork(768, 768),
      c = a.ctx;
    s.plane(root, 4.33, 4.33, a.mat, 0, 0, 1.245, "xy");
    let last = "";
    for (let i = -6; i <= 6; i++) {
      const m = group(root, 0, 0, 1.247);
      m.rotation.z = i * 0.175;
      box(m, 0.045, i % 3 === 0 ? 0.287 : 0.155, 0.047, 0, white, 0, 2.295);
    }
    const index = group(root, 0, 0, 1.294);
    box(index, 0.139, 0.159, 0.061, 0.011, hazard, 0, 2.086);
    for (const d of [-1, 1]) {
      box(root, 1.022, 0.095, 0.078, 0.016, hazard, d * 0.976, 0, 1.339);
      box(root, 0.085, 0.252, 0.08, 0.018, hazard, d * 0.488, -0.076, 1.339);
    }
    face(root, 0.076, 0.117, hazard, 0, 0, 1.341);
    const trim = knob(root, 0.38, 2.213, -2.275, 0.969, "y");
    const status = stamp(root, 1.419, 0.243, 0, -2.647, 1.124, "");
    hit(root, 0, 0, 0, 5.766, 5.761, 1.72, "xy");
    return ({ x, y, active }) => {
      const roll = x * (1 - active),
        pitch = y * (1 - active);
      const key =
        roll.toFixed(2) + "/" + pitch.toFixed(2) + "/" + (active > 0.55);
      if (last === key) return;
      last = key;
      trim.rotation.z = -pitch * 0.052;
      index.rotation.z = roll * 0.01745;
      status.print(active > 0.55 ? "AUTO LEVEL" : "MANUAL");
      c.save();
      c.translate(384, 384);
      c.beginPath();
      c.arc(0, 0, 382, 0, Math.PI * 2);
      c.clip();
      c.rotate(-roll * 0.01745);
      c.translate(0, pitch * 8);
      c.fillStyle = "#198cca";
      c.fillRect(-768, -768, 1536, 768);
      c.fillStyle = "#9f5f33";
      c.fillRect(-768, 0, 1536, 768);
      c.fillStyle = "#fff";
      c.font = "bold 30px monospace";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillRect(-700, -3, 1400, 6);
      for (let i = -14; i <= 14; i++) {
        if (i === 0) continue;
        const w = i % 2 === 0 ? 83 : 43;
        c.fillRect(-w, 40 * i - 2, 2 * w, 4);
        if (i % 2 === 0)
          for (const d of [-1, 1])
            c.fillText(String(5 * Math.abs(i)), d * 124, i * 40);
      }
      c.restore();
      a.texture.needsUpdate = true;
    };
  },
);
export default function FlightHorizon({
  finish = "coal",
  roll = -12,
  pitch = 5,
  level = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "coal" | "juniper" | "marine";
  roll?: number;
  pitch?: number;
  level?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupFlightHorizon}
      settings={{ finish, roll, pitch, level, sound }}
      description="Flight Horizon. Drag the sky to bank and pitch. Tap the body to engage auto level. Hold to preview the alternate state. Left and right adjust roll. Up and down adjust pitch. Space toggles level. Home restores the starting position."
    />
  );
}
