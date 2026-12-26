"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU } from "../lib/toy-shop";
const createRaceCircuit = toyStage(
  12.58,
  8.77,
  0.564,
  0.066,
  -0.382,
  (s, kit) => {
    const {
      group,
      box,
      disc,
      add,
      ink,
      chrome,
      white,
      rubber,
      finish,
      values: v,
    } = s;
    const {
      root,
      tint,
      cream,
      red,
      blue,
      sun,
      rim,
      plaque,
      panel,
      board,
      hit,
    } = kit;
    board(11.44, 8.69, tint);
    const ringGeo = new THREE.RingGeometry(0.67, 1.32, 100);
    const a = add(
      root,
      ringGeo,
      finish(0x191c23, 0.176, 0.532),
      0,
      0,
      0.043,
      "track",
    );
    a.scale.set(4.052, 2.939, 1);
    for (const r of [0.677, 1.312]) {
      const curb = rim(root, 1, 0.016, white, 0, 0, 0.055);
      curb.scale.set(4.052 * r, 2.939 * r, 1);
    }
    function loc(a: number, r: number) {
      return [r * 4.052 * Math.cos(a), r * 2.939 * Math.sin(a)] as const;
    }
    for (let i = 0; i < 40; i++) {
      const a = (TAU * i) / 40;
      box(root, 0.247, 0.061, 0.026, 0, cream, ...loc(a, 1), 0.047).rotation.z =
        Math.atan2(2.939 * Math.cos(a), -4.052 * Math.sin(a));
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++)
        box(
          root,
          0.134,
          0.232,
          0.032,
          0,
          (i + j) % 2 ? ink : white,
          (j - 0.5) * 0.134,
          -2.131 - 0.232 * i,
          0.09,
        );
    const show = panel(root, 4.073, 0.726, 0, 0.136, 0.191);
    plaque(root, 2.692, 0.496, 0, 1.029, 0.097)("S P R I N T    0 3");
    box(root, 3.566, 0.252, 0.098, 0.044, ink, 0, -0.735, 0.101);
    const meter = box(root, 3.49, 0.166, 0.04, 0.016, sun, 0, -0.735, 0.176);
    const cars = [red, blue].map((color, i) => {
      const g = group(root);
      box(g, 1.166, 0.508, 0.261, 0.129, color, 0, 0, 0.269);
      box(g, 0.532, 0.477, 0.23, 0.107, ink, -0.067, 0, 0.407);
      box(g, 0.272, 0.467, 0.09, 0.042, color, -0.092, 0, 0.5);
      box(g, 0.127, 0.658, 0.071, 0.031, ink, -0.517, 0, 0.412);
      box(g, 0.344, 0.119, 0.041, 0.019, white, 0.392, 0, 0.387);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          disc(g, 0.15, 0.138, rubber, a * 0.37, b * 0.228, 0.155);
          disc(g, 0.075, 0.147, chrome, a * 0.37, b * 0.228, 0.155);
        }
      return g;
    });
    let cursor = 0,
      rival = 0,
      speed = 0,
      done = false,
      locked = false,
      skid = 0;
    function reset() {
      cursor = rival = speed = skid = 0;
      done = locked = false;
      show("HOLD TO RACE");
    }
    function place(i: number, t: number) {
      const a = TAU * (t - 0.25);
      cars[i].position.set(...loc(a, i ? 0.848 : 1.154), 0.104);
      cars[i].rotation.z =
        Math.atan2(2.939 * Math.cos(a), -4.052 * Math.sin(a)) +
        (i ? 0 : Math.sin(skid * 7) * 0.76);
    }
    reset();
    return {
      reset,
      press() {
        if (done) reset();
        locked = false;
        hit(118);
      },
      deactivate() {
        locked = false;
      },
      key() {
        if (done) reset();
        locked = !locked;
      },
      draw(dt, e) {
        const throttle = (!!e || locked) && !done;
        if (!done && (throttle || cursor > 0)) {
          speed = limit(speed + dt * (throttle ? 0.42 : -0.452), 0, 0.499);
          const curve = Math.abs(Math.sin(cursor * TAU)) > 0.826;
          if (curve && speed > 0.413 && !skid) {
            skid = 0.675;
            speed = 0.107;
            hit(63, 0.185);
          }
          skid = Math.max(0, skid - dt);
          if (skid) speed = 0.092;
          cursor = Math.min(3, cursor + dt * speed);
          rival = Math.min(
            3,
            rival + dt * limit(Number(v.pace), 0.8, 1.3) * 0.261,
          );
          done = cursor === 3 || rival === 3;
          show(
            done
              ? cursor === 3
                ? "RED WINS"
                : "BLUE WINS"
              : skid
                ? "SKID!"
                : Math.floor(cursor) +
                  1 +
                  " / 3    " +
                  (cursor >= rival ? "P1" : "P2"),
          );
          if (done) {
            speed = skid = 0;
            locked = false;
            hit(642, 0.16);
          }
        }
        meter.scale.x = Math.max(speed * 2, 0.004);
        meter.position.x = (meter.scale.x - 1) * 1.745;
        meter.material = speed > 0.37 ? red : sun;
        place(0, cursor);
        place(1, rival);
        return !done && cursor > 0;
      },
    };
  },
);
export default function RaceCircuit({
  finish = "pine",
  pace = 1,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "pine" | "ocean" | "graphite";
  pace?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createRaceCircuit}
      settings={{ finish, pace, sound }}
      description="Race Circuit. Hold anywhere on the track for throttle. Release to coast. Space toggles throttle. Tap after the finish to restart. Home resets."
    />
  );
}
