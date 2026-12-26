"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupWindTunnel = benchStage(
  10.4,
  6.12,
  -2.5,
  0.21,
  -0.18,
  (
    {
      v,
      n,
      disc,
      ring,
      base,
      hit,
      enamel,
      ink,
      chrome,
      steel,
      face,
      stamp,
      box,
      group,
      change,
    },
    r,
    s,
  ) => {
    base(r, 8.49, 0.47, 2.97, -2.03, ink);
    const fan = group(r, -3.55, 0.27);
    fan.rotation.y = Math.PI / 2;
    for (const z of [-0.326, 0.33]) ring(fan, 1.96, 0.104, enamel, 0, 0, z);
    const rotor = group(fan);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        blade = group(rotor);
      blade.rotation.z = a;
      box(blade, 0.53, 1.61, 0.162, 0.078, steel, 0, 1.04).rotation.y = 0.55;
      box(
        fan,
        0.072,
        1.96,
        0.071,
        0.02,
        ink,
        -0.98 * Math.sin(a),
        0.98 * Math.cos(a),
        -0.32,
      ).rotation.z = a;
    }
    face(fan, 0.53, 0.78, ink);
    hit(fan, 0, 0, 0, 4, 4, 1.85, "fan");
    for (const x of [-4, 4])
      for (const y of [-1.55, 2.45])
        box(r, 0.113, 0.1, 2.83, 0.03, chrome, x, y);
    for (const z of [-1.41, 1.41]) {
      box(r, 8.1, 0.1, 0.1, 0.03, chrome, 0, 2.45, z);
      box(r, 0.124, 4.39, 0.124, 0.044, enamel, 3.99, 0.276, z);
    }
    disc(r, 0.09, 2.13, steel, 0, -0.74, 0);
    const wing = group(r, 0, 0.28);
    const path = new THREE.Shape();
    path.moveTo(-1.68, 0);
    path.bezierCurveTo(-1.69, 0.78, 0.79, 0.34, 1.78, -0.067);
    path.bezierCurveTo(0.13, -0.12, -1.68, -0.51, -1.68, 0);
    s.add(
      wing,
      new THREE.ExtrudeGeometry(path, {
        depth: 1.47,
        bevelSize: 0.035,
        bevelThickness: 0.05,
      }),
      enamel,
      0,
      0,
      -0.74,
    );
    face(wing, 0.13, 0.045, chrome, 0, 0, 0.824);
    hit(r, 0.61, 0.19, 0, 5.18, 3.92, 2.5, "wing");
    const dots = Array.from({ length: 10 }, (_, i) =>
      Array.from({ length: 9 }, () =>
        box(r, 0.29, 0.037, 0.046, 0.012, i % 2 ? steel : ink),
      ),
    );
    const info = stamp(r, 3.42, 0.285, 0, -2.03, 1.495, "");
    let phase = 0,
      start = 0;
    function toggle() {
      s.set({ power: !v.power });
    }
    return {
      press(e) {
        start = n(e.part === "fan" ? "speed" : "attack");
      },
      drag(e) {
        if (e.part === "fan") change("speed", start + e.dy * 37, 10, 100);
        else change("attack", start - e.dy * 13, -24, 24);
      },
      release(e, c) {
        if (!c && !e.moved) {
          if (e.part === "fan") toggle();
          else change("attack", -n("attack") || 12, -24, 24);
        }
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else if (k === "ArrowLeft" || k === "ArrowRight")
          change("speed", n("speed") + (k === "ArrowLeft" ? -5 : 5), 10, 100);
        else
          change("attack", n("attack") + (k === "ArrowUp" ? 2 : -2), -24, 24);
      },
      draw(dt, _e, reduced) {
        const active = !!v.power && !reduced;
        const a = (n("attack") * Math.PI) / 180;
        wing.rotation.z = -a;
        if (active) {
          phase += dt * n("speed") * 0.066;
          rotor.rotation.z += dt * n("speed") * 0.19;
        }
        info.print(
          "α " + n("attack") + "°    FLOW " + (v.power ? n("speed") : 0) + "%",
        );
        dots.forEach((row, i) =>
          row.forEach((dot, j) => {
            const x = (((j + 0.13 * i) * 0.755 + phase) % 6.79) - 2.93,
              b = (i - 4.5) * 0.279;
            const k = Math.exp(-x * x * 0.52);
            const y = 0.33 + b + k * Math.sign(b) * 0.41 - a * x * k;
            dot.position.set(x, y, 0.93);
            dot.rotation.z = Math.atan(
              -k * x * 0.41 * Math.sign(b) - a * k * (1 - x * x),
            );
            dot.visible = !!v.power;
          }),
        );
        return active;
      },
    };
  },
);

export default function WindTunnel({
  finish = "sky",
  attack = 13,
  speed = 58,
  power = true,
  ...events
}: InstrumentProps & {
  finish?: "sky" | "saffron" | "marine";
  attack?: number;
  speed?: number;
  power?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupWindTunnel}
      settings={{ finish, attack, speed, power }}
      description="Wind Tunnel. Slide the wing vertically or use up and down to change its angle. Drag the fan or use left and right to adjust airflow. Space stops and starts the fan."
    />
  );
}
