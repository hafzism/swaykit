"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupQuarryHauler = motionStage(
  10.42,
  8.52,
  -3,
  0.189,
  -0.499,
  [["payload", 0, 100, 84], ["tilt", 0, 48, 12], "unload", false],
  (
    {
      box,
      group,
      face,
      hit,
      ink,
      chrome,
      rubber,
      steel,
      brass,
      dark,
      enamel,
      tire,
      cab,
      light,
      stripes,
    },
    root,
    s,
  ) => {
    const frame = group(root, 0.23, -1.622);
    box(frame, 7.211, 0.787, 2.477, 0.174, dark);
    box(frame, 7.435, 0.341, 2.647, 0.062, enamel, 0, 0.478);
    cab(frame, 2.631, 1.86, 0.336, 1.913, 2.357, 1.772);
    box(frame, 2.11, 1.009, 2.634, 0.111, enamel, 2.667, 1.037);
    box(frame, 0.216, 1.418, 1.984, 0.083, ink, 3.659, 0.864);
    for (let i = 0; i < 6; i++)
      box(frame, 0.11, 0.073, 1.787, 0.02, steel, 3.773, 0.402 + i * 0.176);
    for (const d of [-1, 1]) {
      tire(frame, -2.04, -0.372, d * 1.249, 1.101);
      tire(frame, 2.252, -0.372, d * 1.249, 1.101);
      box(frame, 0.353, 0.419, 0.558, 0.096, light, 3.699, 1.362, d * 0.999);
      box(frame, 2.959, 0.181, 0.698, 0.063, enamel, 2.256, 0.955, d * 1.212);
    }
    const bucket = group(frame, -3.387, 0.76);
    box(bucket, 4.772, 0.24, 2.858, 0.079, enamel, 2.153);
    for (const d of [-1, 1]) {
      box(bucket, 4.716, 1.411, 0.164, 0.066, enamel, 2.151, 0.68, d * 1.378);
      for (let i = 0; i < 6; i++)
        box(
          bucket,
          0.122,
          1.355,
          0.131,
          0.022,
          brass,
          i * 0.741 + 0.25,
          0.666,
          d * 1.497,
        ).rotation.z = -0.231;
      box(bucket, 5.394, 0.157, 0.262, 0.042, enamel, 2.158, 1.41, d * 1.409);
      face(bucket, 0.241, 0.293, dark, 0, 0.04, d * 1.479);
    }
    box(bucket, 0.191, 1.516, 2.882, 0.06, enamel, 4.533, 0.709);
    stripes(bucket, 3.017, 0.287, 1.877, 0.715, 1.603);
    const pieces = Array.from({ length: 24 }, (_, i) => {
      const stone = s.add(
        bucket,
        new THREE.DodecahedronGeometry(0.43),
        [dark, steel, rubber][i % 3],
      );
      stone.rotation.set(i * 1.47, i * 1.01, i * 1.532);
      return stone;
    });
    const piston = box(frame, 1, 0.201, 0.341, 0.04, chrome);
    hit(bucket, 2.232, 0.89, 0, 5.124, 1.991, 3.131, "xy");
    hit(frame, 0, 1, 0, 7.325, 3.781, 2.724, "xy");
    return ({ x, y, active }) => {
      const angle = (y + (48 - y) * active) * 0.01745;
      bucket.rotation.z = angle;
      const dx = 3.35 * Math.cos(angle) - 3.95,
        dy = 3.35 * Math.sin(angle) + 0.27;
      piston.scale.x = Math.hypot(dx, dy);
      piston.rotation.z = Math.atan2(dy, dx);
      piston.position.set(0.563 + dx * 0.5, 0.49 + dy * 0.5, 0.48);
      pieces.forEach((m, i) => {
        const row = i % 6,
          col = Math.floor(i / 6),
          slide = Math.max(0, active - 0.055 * row);
        m.visible = i < Math.round(x * 0.24) && slide < 0.713;
        m.position.set(
          0.344 + 0.682 * row - slide * (2 + row),
          0.687 + 0.892 * Math.sin((col + 1) * 0.627) - 4 * slide * slide,
          col * 0.572 - 0.83,
        );
        m.scale.setScalar(Math.max(0.1, 1 - slide * 0.92));
      });
    };
  },
);
export default function QuarryHauler({
  finish = "saffron",
  payload = 84,
  tilt = 12,
  unload = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "marine" | "vermilion";
  payload?: number;
  tilt?: number;
  unload?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupQuarryHauler}
      settings={{ finish, payload, tilt, unload, sound }}
      description="Quarry Hauler. Drag the bed up to tip it. Slide to change the load. Tap to dump or refill. Hold to preview the alternate state. Left and right adjust payload. Up and down adjust tilt. Space toggles unload. Home restores the starting position."
    />
  );
}
