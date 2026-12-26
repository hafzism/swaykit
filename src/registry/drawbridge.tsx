"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupDrawbridge = motionStage(
  11.95,
  7.9,
  -2.415,
  0.346,
  -0.376,
  [["traffic", 0, 100, 42], ["opening", 0, 70, 29], "warning", true],
  (
    {
      box,
      group,
      disc,
      face,
      ball,
      hit,
      chrome,
      steel,
      ivory,
      dark,
      enamel,
      beam,
      windowGlass,
      red,
      light,
      sea,
    },
    root,
    s,
  ) => {
    root.position.set(-0.29, 0, 0);
    const waves = sea(root, 9.52, 5.283, -2.246);
    const green = s.finish(0x27ed71);
    const decks = [-1, 1].map((d) => {
      const pier = group(root, d * 3.546, -1.145);
      box(pier, 1.683, 2.153, 2.977, 0.13, steel);
      box(pier, 1.858, 0.286, 3.143, 0.066, dark, 0, -0.847);
      box(pier, 2.086, 0.388, 3.222, 0.107, enamel, 0, 0.945);
      for (const z of [-1, 1]) {
        box(
          pier,
          0.84,
          1.286,
          0.391,
          0.094,
          enamel,
          -d * 0.144,
          1.337,
          1.314 * z,
        );
        face(pier, 0.311, 0.542, chrome, -d * 0.144, 1.066, 1.369 * z);
        box(
          pier,
          0.688,
          0.114,
          0.499,
          0.048,
          ivory,
          -d * 0.155,
          2.014,
          1.314 * z,
        );
        const lamp = ball(pier, 0.142, light, -d * 0.155, 2.192, 1.314 * z);
        lamp.material = light;
      }
      const deck = group(pier, -d * 0.17, 1.116);
      box(deck, 3.338, 0.241, 2.411, 0.067, dark, -d * 1.68);
      for (let i = 0; i < 5; i++)
        box(
          deck,
          0.366,
          0.026,
          0.064,
          0,
          ivory,
          -d * (0.346 + i * 0.651),
          0.123,
        );
      for (const z of [-1, 1]) {
        box(deck, 3.359, 0.114, 0.134, 0, enamel, -d * 1.673, 0.569, 1.173 * z);
        box(deck, 3.359, 0.115, 0.14, 0, enamel, -d * 1.673, 0.126, 1.173 * z);
        for (let i = 0; i < 7; i++)
          beam(
            deck,
            -d * i * 0.474,
            i % 2 ? 0.569 : 0.126,
            -d * (i + 1) * 0.474,
            i % 2 ? 0.126 : 0.569,
            1.173 * z,
            0.095,
            enamel,
          );
      }
      hit(deck, -d * 1.694, 0.29, 0, 3.575, 1.408, 2.456, "y");
      hit(pier, 0, 0.454, 0, 1.96, 3.41, 3.205, "switch");
      return { deck, d };
    });
    const boat = group(root, 0, -1.959);
    box(boat, 1.31, 0.484, 2.42, 0.225, red);
    box(boat, 1.391, 0.099, 2.362, 0.046, dark, 0, 0.2);
    box(boat, 1.062, 0.793, 1.372, 0.163, ivory, 0, 0.594, -0.262);
    box(boat, 1.087, 0.315, 1.385, 0.111, windowGlass, 0, 0.766, -0.254);
    disc(boat, 0.108, 0.349, chrome, 0, 1.161);
    hit(boat, 0, 0.414, 0, 1.741, 1.724, 2.587, "xy");
    hit(root, 0, -0.51, 0, 7.38, 3.458, 2.795, "xy");
    // The surface is foreshortened, so horizontal drag controls travel through the channel.
    return ({ x, y, active, time, reduced }) => {
      decks.forEach(({ deck, d }) => (deck.rotation.z = -d * y * 0.01745));
      boat.position.z = 1.384 - x * 0.02768;
      light.color.copy(active > 0.5 ? red.color : green.color);
      light.emissive.copy(light.color);
      light.emissiveIntensity = reduced ? 0.8 : 1 + active * Math.sin(time * 6);
      waves(reduced ? 0 : time);
      return active > 0.001 && !reduced;
    };
  },
);
export default function Drawbridge({
  finish = "marine",
  traffic = 42,
  opening = 29,
  warning = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "vermilion" | "juniper";
  traffic?: number;
  opening?: number;
  warning?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupDrawbridge}
      settings={{ finish, traffic, opening, warning, sound }}
      description="Drawbridge. Slide the boat between the piers. Lift both spans. Tap to change the signal lights. Hold to preview the alternate state. Left and right adjust traffic. Up and down adjust opening. Space toggles warning. Home restores the starting position."
    />
  );
}
