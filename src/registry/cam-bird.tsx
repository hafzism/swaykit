"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupCamBird = benchStage(
  9.2,
  7.4,
  -3.13,
  0.18,
  -0.31,
  (
    {
      v,
      n,
      chrome,
      ink,
      white,
      steel,
      orange,
      brass,
      ivory,
      enamel,
      group,
      box,
      disc,
      hit,
      ball,
      screw,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    r.position.y = 0.19;
    const wood = s.finish(0xb57847, 0.09, 0.41);
    base(r, 5.66, 0.41, 2.49, -2.66, wood);
    for (const d of [-1, 1]) {
      box(r, 0.48, 1.85, 1.13, 0.071, wood, d * 2.24, -1.67);
      screw(r, d * 2.24, -2.16, 0.57, 0.12);
    }
    box(r, 5.18, 0.29, 1.87, 0.12, wood, 0, -0.82);
    disc(r, 0.146, 5.88, chrome, 0, -1.83).rotation.z = Math.PI / 2;
    const shaft = group(r, 0, -1.83);
    box(shaft, 0.15, 1.36, 0.36, 0.058, brass, 2.91, 0.63);
    disc(shaft, 0.23, 1.09, enamel, 3.41, 1.2).rotation.z = Math.PI / 2;
    hit(r, 3.05, -1.58, 0, 2.06, 2.73, 2.13, "wind");
    disc(r, 0.154, 2.9, brass, 0, 0.47);
    const pins = [-1, 1].map((d) => {
      disc(shaft, 0.56, 0.39, enamel, d * 1.24, 0.195).rotation.z = Math.PI / 2;
      const rod = group(r, d * 1.24, -1.15);
      disc(rod, 0.068, 2.01, steel, 0, 1.02);
      disc(rod, 0.213, 0.18, brass);
      return rod;
    });
    const bird = group(r, 0, 1.29);
    ball(bird, 0.93, enamel, 0, 0.01, 0).scale.set(1.1, 0.85, 1.34);
    ball(bird, 0.89, ivory, 0, -0.2, 0.42).scale.set(0.99, 0.71, 1.09);
    ball(bird, 0.81, enamel, 0, 0.65, 0.79);
    for (const d of [-1, 1]) {
      ball(bird, 0.205, ivory, d * 0.388, 0.78, 1.445);
      ball(bird, 0.139, ink, d * 0.408, 0.78, 1.56);
      ball(bird, 0.041, white, d * 0.408 - 0.05, 0.83, 1.67);
    }
    const beak = s.add(
      bird,
      new THREE.ConeGeometry(0.25, 0.86, 5),
      orange,
      0,
      0.48,
      1.87,
    );
    beak.rotation.x = 1.57;
    for (let i = 0; i < 3; i++)
      ball(
        bird,
        0.23,
        brass,
        0.17 * (i - 1),
        1.45 + (i === 1 ? 0.18 : 0),
        0.37,
      ).scale.set(0.48, 1.72, 0.59);
    const wings = [-1, 1].map((d) => {
      const hinge = group(bird, d * 0.72, 0.03, 0.04);
      for (let i = 0; i < 6; i++) {
        const feather = group(hinge);
        feather.rotation.y = d * (i - 2) * 0.175;
        const length = 3.27 - i * 0.24;
        ball(
          feather,
          0.27,
          i === 2 ? ivory : i === 3 ? orange : enamel,
          d * length * 0.48,
          0,
          0,
        ).scale.set(length * 2, 0.6, 1.27);
      }
      ball(hinge, 0.5, enamel, d * 0.42, 0, 0).scale.set(1.7, 0.5, 1.72);
      return hinge;
    });
    hit(r, 0, 1.21, 0.36, 7.44, 3.48, 3.57, "bird");
    const plate = stamp(r, 2.31, 0.31, 0, -2.61, 1.26, "");
    let angle = (n("lift") * Math.PI) / 50,
      origin = 0;
    const next = () => {
      click("wood");
      s.set({
        running: !v.running,
        lift: Math.round((angle * 50) / Math.PI) % 100,
      });
    };
    return {
      press(e) {
        if (e.part === "wind")
          s.set({
            running: false,
            lift: Math.round((angle * 50) / Math.PI) % 100,
          });
        origin = n("lift");
      },
      drag(e) {
        s.set({
          running: false,
          lift:
            ((Math.round(origin - e.dy * 30 + e.dx * 13) % 100) + 100) % 100,
        });
      },
      release(e, cancel) {
        if (!cancel && !e.moved) next();
      },
      key(k) {
        if (k === " " || k === "Enter") next();
        else
          s.set({
            running: false,
            lift: (n("lift") + (k === "ArrowLeft" ? 95 : 5)) % 100,
          });
      },
      draw(dt, _, reduced) {
        if (v.running)
          angle = (angle + dt * (reduced ? 1 : 3.7)) % (2 * Math.PI);
        else angle = (n("lift") * Math.PI) / 50;
        const t = Math.cos(angle);
        shaft.rotation.x = angle;
        for (let i = 0; i < 2; i++) {
          // The follower reaches from the rotating cam to the underside of the wing.
          const low = -1.245 + t * 0.195;
          const high = 1.15 + Math.tan(0.11 + t * 0.46) * 0.52;
          pins[i].position.y = low;
          pins[i].scale.y = (high - low) / 2.03;
          wings[i].rotation.z = (i === 0 ? -1 : 1) * (0.11 + t * 0.46);
        }
        bird.rotation.x = Math.sin(angle) * 0.085;
        plate.print(v.running ? "FLIGHT  •  ON" : "BIRD  /  01");
        return Boolean(v.running);
      },
    };
  },
);

export default function CamBird({
  finish = "sky",
  lift = 63,
  running = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "sky" | "vermilion" | "mustard";
  lift?: number;
  running?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupCamBird}
      settings={{ finish, lift, running, sound }}
      description="Cam Bird. Turn the crank to flap the wings · Tap the bird to engage the motor. Arrows turn the mechanism and Space switches the motor."
    />
  );
}
