"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupPistonEngine = benchStage(
  9.4,
  7.5,
  -3,
  0.15,
  -0.33,
  (
    {
      box,
      group,
      base,
      chrome,
      steel,
      enamel,
      dark,
      disc,
      ink,
      brass,
      face,
      ring,
      stamp,
      n,
      change,
      hit,
      v,
    },
    r,
    s,
  ) => {
    base(r, 6.68, 0.47, 2.9, -2.56, dark);
    disc(r, 0.19, 5.76, chrome, 0, -1.29, 0).rotation.z = Math.PI / 2;
    box(r, 5.54, 0.28, 1.95, 0.09, enamel, 0, 2.34);
    stamp(r, 2.12, 0.25, 0, 2.34, 0.98, "INLINE   /   03");
    for (const x of [-2.53, 2.53]) {
      box(r, 0.36, 4.75, 1.22, 0.05, enamel, x, -0.05);
      box(r, 0.48, 1.27, 1.55, 0.1, dark, x, -1.56);
    }
    const wheel = group(r, 2.94, -1.29);
    wheel.rotation.y = Math.PI / 2;
    const rim = group(wheel);
    ring(rim, 1.23, 0.123, enamel);
    for (let k = 0; k < 3; k++)
      box(rim, 0.15, 2.44, 0.17, 0.03, enamel).rotation.z = (k * Math.PI) / 3;
    face(rim, 0.37, 0.32, brass);
    hit(r, 3.07, -1.29, 0, 1.03, 3, 3, "wheel");
    hit(r, 0, 0, 0, 5.36, 5.09, 2, "run");
    const parts = [-1, 0, 1].map((i) => {
      const bank = group(r, i * 1.48);
      box(bank, 1.24, 2, 0.61, 0.12, dark, 0, 1.22, -0.63);
      for (let j = 0; j < 7; j++)
        box(bank, 1.36, 0.096, 0.95, 0.025, steel, 0, 0.31 + 0.266 * j, -0.76);
      for (const x of [-0.575, 0.575]) disc(bank, 0.072, 2.3, chrome, x, 1.09);
      disc(bank, 0.22, 0.35, brass, 0, 2.61);
      const piston = group(bank);
      disc(piston, 0.526, 0.61, steel);
      for (const y of [-0.12, 0.09, 0.2]) disc(piston, 0.531, 0.044, ink, 0, y);
      face(piston, 0.114, 0.08, brass, 0, 0, 0.53);
      const rod = box(bank, 0.28, 2.4, 0.31, 0.06, brass);
      const pivot = group(bank, 0, -1.29);
      disc(pivot, 0.736, 0.22, enamel, -0.329, 0, 0).rotation.z = 1.57;
      disc(pivot, 0.2, 0.56, steel, 0, 0.65, 0).rotation.z = 1.57;
      return { piston, pivot, rod };
    });
    let a = 0.44,
      from = a,
      velocity = 0;
    function toggle() {
      s.set({ running: !v.running });
    }
    return {
      press() {
        from = a;
      },
      drag(e) {
        s.set({ running: false });
        a = from + e.dx - e.dy * 1.54;
        velocity = 0;
      },
      release(e, c) {
        if (!e.moved && !c) toggle();
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else
          change(
            "rpm",
            n("rpm") + (k === "ArrowDown" || k === "ArrowLeft" ? -4 : 4),
            12,
            150,
          );
      },
      draw(dt) {
        const speed = v.running ? (n("rpm") * Math.PI) / 30 : 0;
        velocity = THREE.MathUtils.damp(velocity, speed, 5, dt);
        a += dt * velocity;
        rim.rotation.z = a;
        parts.forEach(({ piston, pivot, rod }, i) => {
          const t = a + (i * Math.PI * 2) / 3;
          pivot.rotation.x = t;
          const y = 0.65 * Math.cos(t) - 1.29,
            z = 0.65 * Math.sin(t),
            rise = Math.sqrt(2.4 ** 2 - z * z);
          piston.position.y = y + rise;
          rod.position.set(0, y + rise / 2, z / 2);
          rod.rotation.x = Math.atan2(-z, rise);
        });
        return velocity > 0.001;
      },
    };
  },
);

export default function PistonEngine({
  finish = "vermilion",
  rpm = 62,
  running = false,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "juniper" | "marine";
  rpm?: number;
  running?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPistonEngine}
      settings={{ finish, rpm, running }}
      description="Piston Engine. Turn the wheel to move the crank and pistons. Space starts and stops the engine. Arrow keys change speed."
    />
  );
}
