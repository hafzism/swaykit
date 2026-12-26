"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupDrillPress = benchStage(
  7.8,
  7.5,
  -3,
  0.19,
  -0.36,
  (
    {
      box,
      group,
      base,
      chrome,
      steel,
      disc,
      face,
      ink,
      enamel,
      dark,
      stamp,
      hit,
      orange,
      ball,
      n,
      change,
      click,
      feedback,
    },
    r,
    s,
  ) => {
    base(r, 5, 0.46, 3.2, -2.55);
    stamp(r, 1.73, 0.23, 0, -2.55, 1.61, "P R E C I S I O N");
    for (const sign of [-1, 1])
      for (let i = 0; i < 4; i++)
        box(
          r,
          0.11,
          0.025,
          1.71,
          0.008,
          ink,
          sign * (1.77 + i * 0.151),
          -2.323,
          0.16,
        );
    disc(r, 0.28, 5.18, chrome, 0, 0.12, -1);
    disc(r, 0.6, 0.35, dark, 0, -2.24, -1);
    box(r, 2.47, 1.68, 3.54, 0.28, enamel, 0, 1.79, 0.1);
    box(r, 2.5, 0.11, 3.54, 0.048, ink, 0, 2.25, 0.1);
    for (let i = 0; i < 6; i++)
      box(r, 0.066, 0.43, 0.11, 0.03, dark, 1.23, 1.63, i * 0.21 - 0.61);
    stamp(r, 1.69, 0.34, 0, 1.65, 1.88, "D R ‒ 6", undefined, "#181a1c");
    const arm = group(r, 1.13, 1.53, 0.99);
    face(arm, 0.28, 0.32, steel);
    box(arm, 1.63, 0.11, 0.12, 0.04, chrome, 0.78);
    ball(arm, 0.25, orange, 1.62, 0, 0);
    hit(arm, 0.9, 0, 0, 2, 0.88, 0.64, "lever");
    hit(r, 0, 1.7, 0, 2.5, 1.8, 3.58, "lever");
    const bit = group(r, 0, 0.94, 0.92);
    disc(bit, 0.33, 1.48, chrome, 0, 0.27);
    disc(bit, 0.46, 0.5, dark, 0, -0.36);
    disc(bit, 0.38, 0.18, steel, 0, -0.68);
    disc(bit, 0.09, 1.01, dark, 0, -1.22);
    s.line(
      bit,
      Array.from({ length: 52 }, (_, i) => [
        0.082 * Math.sin(i * 0.43),
        -0.75 - i * 0.019,
        0.082 * Math.cos(i * 0.43),
      ]),
      0.03,
      chrome,
    );
    const wood = group(r, 0, -2, 0.85);
    box(wood, 3.3, 0.6, 1.12, 0.055, s.finish(0xcf8850));
    stamp(wood, 1.18, 0.24, 0, 0, 0.565, "ASH / 01", "#51250f");
    hit(wood, 0, 0, 0, 3.36, 1.2, 1.2, "piece");
    const holes = Array.from({ length: 9 }, (_, i) => {
      const h = disc(wood, 0.115, 0.025, ink, (i - 4) * 0.3, 0.3, 0.07);
      h.visible = false;
      return h;
    });
    let depth = 0,
      start = 0,
      pulse = 0;
    return {
      press() {
        start = n("offset");
      },
      drag(e) {
        if (e.part === "piece")
          change("offset", start + e.dx * 83, -100, 100, 25);
      },
      key(k) {
        if (k === "Home") holes.forEach((h) => (h.visible = false));
        else if (k === " " || k === "Enter") pulse = 0.62;
        else
          change(
            "offset",
            n("offset") + (k === "ArrowLeft" ? -25 : 25),
            -100,
            100,
            25,
          );
      },
      draw(dt, e) {
        const down = e?.part === "lever" || pulse > 0;
        pulse -= dt;
        depth = THREE.MathUtils.clamp(depth + (down ? 2.2 : -3.2) * dt, 0, 1);
        const index = Math.round(
          THREE.MathUtils.clamp(n("offset") / 25, -4, 4),
        );
        wood.position.x = index * 0.3;
        bit.position.y = 0.94 - depth * 1.1;
        arm.rotation.z = 0.32 - depth * 1.06;
        if (depth > 0) bit.rotation.y += dt * 25 * n("speed");
        if (depth > 0.86 && !holes[4 - index].visible) {
          holes[4 - index].visible = true;
          click("wood");
          feedback.say("Drilled " + (5 - index));
        }
        return depth > 0;
      },
    };
  },
);

export default function DrillPress({
  finish = "marine",
  speed = 1,
  offset = 0,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "saffron" | "juniper";
  speed?: number;
  offset?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupDrillPress}
      settings={{ finish, speed, offset, sound }}
      description="Drill Press. Hold the lever or press Space to drill. Drag the block or use the arrows to position it. Home clears the holes."
    />
  );
}
