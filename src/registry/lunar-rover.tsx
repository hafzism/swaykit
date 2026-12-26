"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupLunarRover = motionStage(
  9.5,
  7.24,
  -2.066,
  0.26,
  -0.52,
  [["bearing", -70, 70, -16], ["reach", 0, 100, 51], "survey", false],
  (
    {
      box,
      group,
      disc,
      face,
      ring,
      ball,
      hit,
      ink,
      chrome,
      white,
      steel,
      brass,
      dark,
      enamel,
      beam,
      tube,
      tire,
      windowGlass,
      light,
    },
    root,
    s,
  ) => {
    const foil = s.finish(0xd49a35, 0.82, 0.22);
    const body = group(root, -0.65, -0.43);
    box(body, 4.459, 1.49, 2.417, 0.154, enamel);
    box(body, 4.62, 0.194, 2.571, 0.078, steel, 0, 0.734);
    box(body, 2.944, 0.537, 0.149, 0.046, foil, -0.32, 0.219, 1.24);
    for (let i = 0; i < 6; i++)
      box(
        body,
        0.072,
        0.531,
        0.114,
        0.01,
        dark,
        i * 0.424 - 1.357,
        0.236,
        1.279,
      );
    for (const d of [-1, 1]) {
      for (const i of [-1, 0, 1]) {
        const wheel = tire(body, i * 2.145, -1.046, d * 1.57, 0.733);
        for (let j = 0; j < 5; j++)
          box(wheel, 1.64, 0.06, 0.765, 0, steel).rotation.z = j * 0.63;
        beam(
          body,
          i * 1.52,
          -0.315,
          i * 2.145,
          -1.045,
          d * 1.827,
          0.193,
          brass,
        );
        face(body, 0.2, 0.27, steel, i * 2.145, -1.033, d * 1.854);
      }
      beam(body, -1.523, -0.315, 1.575, -0.315, d * 1.859, 0.153, dark);
    }
    disc(body, 0.153, 2.12, dark, 0.671, 1.891);
    for (const y of [1.14, 2.47, 2.846])
      disc(body, 0.23, 0.294, chrome, 0.671, y);
    const head = group(body, 0.671, 3.043);
    box(head, 1.826, 0.931, 1.001, 0.145, enamel);
    for (const d of [-1, 1]) {
      face(head, 0.357, 0.33, ink, d * 0.475, 0, 0.527);
      face(head, 0.242, 0.349, windowGlass, d * 0.475, 0, 0.537);
      face(head, 0.087, 0.021, light, d * 0.475, 0.023, 0.715);
      ring(head, 0.253, 0.028, chrome, d * 0.475, 0, 0.72);
    }
    hit(head, 0, 0, 0, 2.37, 1.55, 1.62, "x");
    const radio = group(body, -1.315, 1.012);
    disc(radio, 0.259, 0.479, steel);
    tube(radio, 0.958, 0.183, 0.395, white, 0, 0.425);
    ball(radio, 0.083, dark, 0, 0.967, 0);
    disc(radio, 0.048, 0.729, brass, 0, 0.614);
    radio.rotation.z = 0.374;
    const arm = group(body, 2.066, 0.378, 0.755);
    box(arm, 1.637, 0.228, 0.354, 0.073, dark, 0.746);
    face(arm, 0.341, 0.556, steel);
    face(arm, 0.229, 0.58, foil);
    const joint = group(arm, 1.44);
    face(joint, 0.254, 0.494, steel);
    box(joint, 1.291, 0.182, 0.238, 0.061, foil, 0.592);
    const sampler = group(joint, 1.195);
    disc(sampler, 0.218, 0.646, steel, 0, -0.139);
    disc(sampler, 0.165, 0.318, dark, 0, -0.583);
    tube(sampler, 0.116, 0, 0.278, brass, 0, -0.868);
    hit(joint, 0.56, 0, 0, 2.12, 1.167, 0.923, "y");
    hit(body, 0, 0, 0, 4.611, 2.341, 2.364, "xy");
    let t = 0;
    return ({ x, y, dt, reduced, active }) => {
      if (!reduced) t += dt * active;
      arm.rotation.z = -0.164 + 0.01265 * y;
      joint.rotation.z = -0.323 - arm.rotation.z * 0.876;
      sampler.rotation.z = -joint.rotation.z - arm.rotation.z;
      head.rotation.y = x * 0.01745 + active * Math.sin(t * 2) * 0.452;
      return active > 0.001 && !reduced;
    };
  },
);
export default function LunarRover({
  finish = "milk",
  bearing = -16,
  reach = 51,
  survey = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "milk" | "saffron" | "sky";
  bearing?: number;
  reach?: number;
  survey?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLunarRover}
      settings={{ finish, bearing, reach, survey, sound }}
      description="Lunar Rover. Drag sideways to turn the cameras. Lift the sample arm. Tap to scan. Hold to preview the alternate state. Left and right adjust bearing. Up and down adjust reach. Space toggles survey. Home restores the starting position."
    />
  );
}
