"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupLiftGate = benchStage(
  7.4,
  8,
  -3.43,
  0.14,
  -0.22,
  (
    {
      v,
      n,
      change,
      chrome,
      ink,
      rubber,
      steel,
      brass,
      dark,
      enamel,
      group,
      box,
      hit,
      face,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    r.position.x = -0.13;
    base(r, 6.16, 0.49, 2.55, -3.07, dark);
    box(r, 5.46, 5.94, 1.19, 0.15, enamel, 0, 0.16, -0.48);
    box(r, 3.54, 5.47, 0.22, 0.068, rubber, -0.71, 0.17, 0.11);
    for (const side of [-1, 1]) {
      box(r, 0.15, 5.6, 0.22, 0.043, brass, -0.71 + 1.67 * side, 0.19, 0.31);
      box(r, 0.37, 5.45, 0.09, 0.02, steel, -0.71 + 1.31 * side, 0.13, 0.28);
      for (let j = 0; j < 12; j++)
        box(
          r,
          0.21,
          0.076,
          0.12,
          0,
          dark,
          -0.71 + 1.31 * side,
          j * 0.45 - 2.38,
          0.311,
        );
    }
    const label = stamp(
      r,
      2.96,
      0.24,
      -0.69,
      2.989,
      0.153,
      "L I F T    /    04",
    );
    box(r, 1.18, 5.52, 0.73, 0.19, ink, 1.91, 0.12, 0.18);
    const levels = Array.from({ length: 4 }, (_, i) => {
      const y = i * 1.32 - 1.87;
      box(r, 3.41, 0.076, 0.16, 0, steel, -0.71, y - 0.639, 0.27);
      const lamp = s.finish(0x765025, 0.4, 0.26);
      const button = group(r, 1.913, y, 0.67);
      face(button, 0.45, 0.18, brass);
      face(button, 0.375, 0.091, lamp, 0, 0, 0.113);
      stamp(button, 0.53, 0.51, 0, 0, 0.17, String(i + 1));
      hit(button, 0, 0, 0.1, 1.51, 1.29, 0.67, String(i + 1));
      return { lamp, button };
    });
    const cabin = group(r, -0.71, 0.18, 0.6);
    box(cabin, 2.38, 1.19, 0.53, 0.071, brass);
    box(cabin, 2.08, 1.02, 0.22, 0.046, ink, 0, 0, 0.24);
    const glow = s.finish(0xe1973c);
    glow.emissive.setHex(0x874014);
    box(cabin, 1.93, 0.93, 0.08, 0.029, glow, 0, 0, 0.36);
    for (let i = -5; i <= 5; i++)
      box(cabin, 0.036, 0.89, 0.04, 0.012, brass, i * 0.15, 0, 0.401);
    const doors = [-1, 1].map((d) => {
      const door = group(cabin, d * 0.479, 0, 0.49);
      box(door, 0.966, 0.98, 0.11, 0.048, enamel);
      for (let i = -1; i <= 1; i++)
        box(door, 0.066, 0.59, 0.043, 0.016, brass, i * 0.19, 0, 0.061);
      return door;
    });
    hit(cabin, 0, 0, 0.34, 3.19, 1.32, 0.94, "gate");
    const cable = box(r, 0.076, 1, 0.075, 0.012, chrome, -0.71, 2, 0.43);
    hit(r, -0.65, 0.18, 0.16, 3.46, 5.69, 0.52, "track");
    const toggle = () => s.set({ doors: !v.doors });
    let floor = n("floor"),
      doorsOpen = v.doors ? 1 : 0,
      begin = floor;
    return {
      press() {
        begin = n("floor");
      },
      drag(e) {
        change("floor", begin + e.dy / 1.32, 1, 4);
      },
      release(e, cancel) {
        if (cancel || e.moved) return;
        if (e.part === "gate") toggle();
        else if (e.part === "track")
          change("floor", 1 + (e.y + 1.87) / 1.32, 1, 4);
        else {
          click();
          s.set({ floor: Number(e.part), doors: true });
        }
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else
          change(
            "floor",
            n("floor") + (k === "ArrowLeft" || k === "ArrowDown" ? -1 : 1),
            1,
            4,
          );
      },
      draw(dt, _, reduced) {
        const goal = n("floor");
        const rest = goal === floor;
        const gap = rest && v.doors ? 1 : 0;
        doorsOpen = reduced
          ? gap
          : THREE.MathUtils.damp(doorsOpen, gap, 13, dt);
        if (!rest && doorsOpen < 0.04) {
          const move = THREE.MathUtils.clamp((goal - floor) * 8, -2.1, 2.1);
          floor =
            reduced || Math.abs(floor - goal) < 0.017
              ? goal
              : floor + dt * move;
          if (floor === goal) click("bell");
        }
        doors[0].position.x = -0.479 - doorsOpen * 0.52;
        doors[1].position.x = 0.479 + doorsOpen * 0.52;
        cabin.position.y = (floor - 1) * 1.32 - 1.87;
        cable.scale.y = 2.78 - cabin.position.y;
        cable.position.y = 2.78 - cable.scale.y * 0.5;
        label.print("L I F T    /    0" + Math.round(floor));
        levels.forEach(({ lamp, button }, i) => {
          lamp.emissive.setHex(i + 1 === goal ? 0xfc6a19 : 0);
          button.position.z = i + 1 === goal ? 0.585 : 0.67;
        });
        return !rest || Math.abs(doorsOpen - gap) > 0.002;
      },
    };
  },
);

export default function LiftGate({
  finish = "juniper",
  floor = 2,
  doors = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "oxblood" | "marine";
  floor?: number;
  doors?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLiftGate}
      settings={{ finish, floor, doors, sound }}
      description="Lift Gate. Select a floor to send the lift · Tap the cabin to operate the doors. Arrows choose a floor, Space toggles the doors."
    />
  );
}
