"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit } from "../lib/toy-shop";
const createDominoRun = toyStage(12.8, 8.84, 0.79, 0.106, -0.226, (s, kit) => {
  const { group, box, ink, values: v } = s;
  const { root, tint, cream, red, blue, sun, puck, rim, panel, board, hit } =
    kit;
  board(11.4, 8.36, tint);
  const show = panel(root, 3.74, 0.622, 0, -3.497, 0.145);
  const path = new THREE.CatmullRomCurve3(
    [
      [-4.7, 2.25],
      [2.9, 2.25],
      [4.53, 1.35],
      [4.32, 0.45],
      [2.85, 0],
      [-3.11, 0],
      [-4.42, -0.66],
      [-4.3, -1.794],
      [-2.9, -2.35],
      [4.68, -2.35],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0.046)),
  );
  const blocks = Array.from({ length: 47 }, (_, i) => {
    const p = path.getPointAt(i / 46),
      a = path.getTangentAt(i / 46);
    const slot = group(root, p.x, p.y, p.z);
    slot.rotation.z = Math.atan2(a.y, a.x);
    const g = group(slot);
    const mat = [cream, red, cream, red, sun, blue][Math.floor(i / 8)];
    box(g, 0.24, 0.786, 1.391, 0.073, mat, 0, 0, 0.695, String(i));
    const side = group(g, -0.124, 0, 0.695);
    side.rotation.set(Math.PI / 2, -Math.PI / 2, 0, "YXZ");
    box(side, 0.674, 0.027, 0.024, 0, ink);
    for (let n = 0; n < 2; n++)
      for (let j = 0; j < 1 + ((i + n) % 3); j++) {
        const a = j === 0 ? 0 : j === 1 ? -1 : 1;
        puck(
          side,
          0.058,
          0.025,
          ink,
          a * 0.195,
          (n === 1 ? 0.33 : -0.33) + a * 0.144,
          0,
        );
      }
    return g;
  });
  const focus = rim(root, 0.464, 0.033, sun);
  let at = 0,
    t = -1,
    index = 0,
    reverse = false;
  function reset() {
    reverse = !!v.reverse;
    at = reverse ? 46 : 0;
    t = -1;
    index = -1;
    show("READY  /  47");
  }
  function play(i: number) {
    if (t >= 0) {
      reset();
      return;
    }
    at = i;
    t = 0;
    hit(162);
  }
  reset();
  return {
    reset,
    sync() {
      if (reverse !== !!v.reverse) reset();
    },
    press(e) {
      if (e.part === "base") reset();
      else play(Number(e.part));
    },
    key(k) {
      if (k.startsWith("Arrow")) {
        if (t >= 0) reset();
        at = limit(at + (k === "ArrowLeft" ? -1 : 1), 0, 46);
      } else play(at);
    },
    draw(dt, e, reduced) {
      const sign = reverse ? -1 : 1,
        length = reverse ? at + 1 : 47 - at;
      if (t >= 0)
        t = reduced
          ? length + 2
          : Math.min(length + 2, t + dt * limit(Number(v.speed), 4, 18));
      focus.position.copy(blocks[at].parent!.position);
      focus.visible = t < 0;
      blocks.forEach((o, i) => {
        const n = (i - at) * sign;
        o.rotation.y =
          n < 0 ? 0 : sign * 1.31 * Math.pow(limit((t - n) * 0.52, 0, 1), 1.44);
      });
      if (t >= 0 && index !== Math.floor(t) && index + 1 < length) {
        index = Math.floor(t);
        hit(160 + (index % 3) * 59, 0.023);
        show("FALLEN  " + Math.min(index + 1, length));
      }
      return t >= 0 && t < length + 2;
    },
  };
});
export default function DominoRun({
  finish = "graphite",
  speed = 9,
  reverse = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "graphite" | "ocean" | "pine";
  speed?: number;
  reverse?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createDominoRun}
      settings={{ finish, speed, reverse, sound }}
      description="Domino Run. Tap a domino to start. Left and right choose a piece. Space triggers a run. Home resets."
    />
  );
}
