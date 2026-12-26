"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupCementMixer = motionStage(
  10.44,
  7.02,
  -2.327,
  0.267,
  -0.429,
  [["speed", 5, 100, 29], ["chute", -40, 40, 4], "mixing", false],
  (
    {
      box,
      group,
      disc,
      face,
      hit,
      ink,
      chrome,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      orange,
      beam,
      tube,
      tire,
      cab,
      light,
    },
    root,
  ) => {
    const chassis = group(root, 0.032, -1.192);
    box(chassis, 7.67, 0.816, 2.144, 0.164, dark);
    box(chassis, 7.55, 0.229, 2.32, 0.084, enamel, 0, 0.462);
    for (const d of [-1, 1]) {
      for (const px of [-2.69, -1.026, 2.797])
        tire(chassis, px, -0.37, 1.198 * d, 0.77);
      box(chassis, 3.51, 0.155, 0.66, 0.067, steel, -1.856, 0.558, d * 1.268);
    }
    cab(chassis, 2.72, 1.866, 0, 2.141, 2.683, 2.284);
    box(chassis, 0.224, 0.723, 1.699, 0.074, ink, 3.771, 0.921);
    box(chassis, 0.291, 0.244, 2.369, 0.049, chrome, 3.741, 0.404);
    for (const d of [-1, 1])
      box(chassis, 0.268, 0.313, 0.447, 0.061, light, 3.757, 0.824, d * 0.948);
    for (let i = 0; i < 3; i++)
      box(chassis, 0.173, 0.046, 1.337, 0, steel, 3.816, 0.725 + i * 0.182);
    const shaft = group(chassis, -1.166, 2.095);
    shaft.rotation.z = 1.823;
    const drum = group(shaft);
    tube(drum, 1.482, 0.788, 1.488, enamel, 0, -1.19);
    disc(drum, 1.476, 1.456, ivory, 0, 0.253);
    tube(drum, 0.589, 1.482, 1.359, enamel, 0, 1.661);
    for (const y of [-0.415, 0.231, 0.935])
      disc(drum, 1.497, 0.117, y === 0.231 ? orange : dark, 0, y);
    for (let i = 0; i < 6; i++) {
      const rib = group(drum);
      rib.rotation.y = i * 1.047;
      box(rib, 0.176, 1.221, 0.073, 0.029, enamel, 0, 0.234, 1.471).rotation.z =
        -0.139;
    }
    disc(drum, 0.667, 0.252, steel, 0, 2.297);
    disc(drum, 0.54, 0.067, dark, 0, 2.434);
    hit(drum, 0, 0, 0, 3.051, 4.383, 2.837, "x");
    for (const d of [-1, 1])
      beam(chassis, -2.826, 0.571, -3.416, 2.71, d * 0.761, 0.153, steel);
    const chute = group(chassis, -3.416, 2.196);
    box(chute, 1.765, 0.17, 1.052, 0.082, chrome, -0.799);
    for (const d of [-1, 1])
      box(chute, 1.761, 0.257, 0.109, 0.042, enamel, -0.798, 0.136, d * 0.486);
    face(chute, 0.22, 1.244, brass);
    hit(chute, -0.806, 0, 0, 2.067, 1.141, 1.365, "y");
    hit(chassis, 2.652, 1.127, 0, 2.341, 3.187, 2.523, "switch");
    return ({ x, y, active, dt, reduced }) => {
      if (!reduced) drum.rotation.y += active * x * dt * 0.097;
      chute.rotation.z = 0.59 - y * 0.012;
      return active > 0.001 && !reduced;
    };
  },
);
export default function CementMixer({
  finish = "sky",
  speed = 29,
  chute = 4,
  mixing = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "sky" | "vermilion" | "juniper";
  speed?: number;
  chute?: number;
  mixing?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupCementMixer}
      settings={{ finish, speed, chute, mixing, sound }}
      description="Cement Mixer. Tap the drum to mix. Drag it to set speed. Lift or lower the rear chute. Hold to preview the alternate state. Left and right adjust speed. Up and down adjust chute. Space toggles mixing. Home restores the starting position."
    />
  );
}
