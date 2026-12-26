"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupRailCrossing = motionStage(
  11.87,
  8.44,
  -2.566,
  0.298,
  -0.324,
  [["train", 0, 100, 63], ["barrier", 0, 82, 24], "warning", true],
  (
    {
      box,
      group,
      disc,
      face,
      ring,
      hit,
      ink,
      chrome,
      white,
      steel,
      ivory,
      dark,
      enamel,
      windowGlass,
      red,
      plinth,
    },
    root,
    s,
  ) => {
    root.position.set(-0.195, 0, 0);
    plinth(root, 9.839, 5.132, -2.367);
    box(root, 3.286, 0.099, 5.056, 0.031, dark, 0.313, -2.114, 0);
    for (let i = 0; i < 6; i++)
      box(root, 0.068, 0.03, 0.457, 0, white, 0.333, -2.053, i * 0.872 - 2.121);
    for (let i = 0; i < 15; i++)
      box(
        root,
        0.254,
        0.122,
        2.24,
        0.02,
        s.finish(0x78431e),
        -4.486 + i * 0.641,
        -2.014,
        -0.854,
      );
    for (const d of [-1, 1])
      box(
        root,
        9.669,
        0.126,
        0.119,
        0.013,
        steel,
        0,
        -1.909,
        -0.855 + d * 0.762,
      );
    const train = group(root, 0.131, -1.002, -0.855);
    box(train, 4.51, 1.144, 1.477, 0.187, enamel);
    box(train, 4.432, 0.532, 1.53, 0.177, windowGlass, 0, 0.207);
    box(train, 4.478, 0.167, 1.624, 0.076, ivory, 0, 0.566);
    for (let i = 0; i < 6; i++)
      box(train, 0.116, 0.621, 1.537, 0.037, enamel, -1.68 + i * 0.685, 0.228);
    for (const d of [-1, 1]) {
      face(train, 0.274, 1.626, ink, d * 1.508, -0.568);
      face(train, 0.167, 1.658, steel, d * 1.508, -0.568);
      box(train, 0.123, 0.436, 1.1, 0.055, windowGlass, d * 2.213, 0.228);
    }
    hit(train, 0, 0, 0, 4.69, 1.875, 1.873, "x");
    const mast = group(root, -2.64, -2.064, 1.721);
    box(mast, 0.981, 1.554, 0.751, 0.163, enamel, 0, 0.795);
    box(mast, 1.121, 0.178, 0.89, 0.045, ink, 0, 0.117);
    disc(mast, 0.123, 2.701, steel, 0, 2.829);
    box(mast, 1.714, 0.526, 0.278, 0.103, ink, 0, 3.296);
    const lamps = [-1, 1].map((d) => {
      face(mast, 0.449, 0.283, dark, d * 0.512, 3.292, 0.168);
      ring(mast, 0.348, 0.053, chrome, d * 0.512, 3.291, 0.32);
      const bulb = red.clone();
      bulb.emissive.setHex(0xff2400);
      face(mast, 0.312, 0.139, bulb, d * 0.512, 3.292, 0.364);
      box(
        mast,
        2.36,
        0.311,
        0.092,
        0.045,
        ivory,
        0,
        4.316,
        d * 0.063,
      ).rotation.z = d * 0.417;
      box(
        mast,
        1.62,
        0.33,
        0.117,
        0.043,
        enamel,
        0,
        4.316,
        d * 0.063,
      ).rotation.z = d * 0.417;
      return bulb;
    });
    const arm = group(mast, 0, 1.177, 0.54);
    box(arm, 5.549, 0.298, 0.222, 0.045, white, 2.382);
    for (let i = 0; i < 7; i++)
      box(arm, 0.361, 0.309, 0.233, 0.021, red, 0.494 + i * 0.69);
    face(arm, 0.354, 0.419, ink);
    face(arm, 0.195, 0.47, chrome);
    hit(arm, 2.351, 0, 0, 5.692, 1.103, 0.511, "y");
    hit(mast, 0, 3.252, 0, 2.192, 2.775, 1.086, "switch");
    hit(root, 0, -0.381, 0, 5.621, 3.189, 2.214, "xy");
    return ({ x, y, active, time, reduced }) => {
      arm.rotation.z = y * 0.01745;
      train.position.x = (x - 50) * 0.05;
      lamps.forEach(
        (m, i) =>
          (m.emissiveIntensity =
            active *
            (reduced ? 0.843 : 1 + (i ? -1 : 1) * Math.sin(time * 5.217))),
      );
      return active > 0.001 && !reduced;
    };
  },
);
export default function RailCrossing({
  finish = "vermilion",
  train = 63,
  barrier = 24,
  warning = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "marine" | "saffron";
  train?: number;
  barrier?: number;
  warning?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupRailCrossing}
      settings={{ finish, train, barrier, warning, sound }}
      description="Rail Crossing. Drag the train left or right. Lift the striped arm. Tap to flash both signals. Hold to preview the alternate state. Left and right adjust train. Up and down adjust barrier. Space toggles warning. Home restores the starting position."
    />
  );
}
