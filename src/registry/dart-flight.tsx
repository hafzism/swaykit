"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU, type ToyGesture } from "../lib/toy-shop";
const createDartFlight = toyStage(
  10.62,
  10.1,
  0.094,
  -0.233,
  0.412,
  (s, kit) => {
    const { group, box, add, ink, chrome, rubber, values: v } = s;
    const {
      root,
      point,
      tint,
      cream,
      red,
      blue,
      green,
      sun,
      brass,
      puck,
      rim,
      plaque,
      panel,
      shade,
      hit,
    } = kit;
    puck(root, 4.32, 0.68, tint, 0, 0, -0.28, "target");
    puck(root, 4.07, 0.17, ink);
    rim(root, 4.136, 0.053, brass, 0, 0, 0.07);
    shade(11, 6, -3.56);
    const order = [
      20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
    ];
    const wedge = TAU / 20;
    for (const [i, n] of order.entries()) {
      const a = i * wedge;
      const label = plaque(
        root,
        0.74,
        0.546,
        3.78 * Math.sin(a),
        3.78 * Math.cos(a),
        0.102,
      );
      label(String(n));
      label.mesh.rotation.z = -a;
      [0.29, 1.88, 2.1, 3.22, 3.45].slice(1).forEach((end, k) => {
        const mat = (k % 2 ? [red, green] : [rubber, cream])[i % 2];
        add(
          root,
          new THREE.RingGeometry(
            [0.29, 1.88, 2.1, 3.22][k],
            end,
            12,
            1,
            Math.PI / 2 - a - wedge / 2 + 0.004,
            wedge - 0.008,
          ),
          mat,
          0,
          0,
          0.114,
        );
      });
    }
    for (const rad of [0.15, 0.31, 1.88, 2.1, 3.22, 3.45])
      rim(root, rad, 0.017, chrome, 0, 0, 0.128);
    puck(root, 0.31, 0.11, green, 0, 0, 0.07);
    puck(root, 0.15, 0.11, red, 0, 0, 0.079);
    const light = panel(root, 3.62, 0.693, 0, -4.52, 0.26);
    const darts = Array.from({ length: 3 }, (_, i) => {
      const g = group(root);
      puck(g, 0.059, 1.09, brass, 0, 0, 0.55);
      puck(g, 0.113, 0.65, chrome, 0, 0, 0.79);
      for (let j = 0; j < 3; j++)
        puck(g, 0.115, 0.046, ink, 0, 0, 0.64 + j * 0.12);
      for (const a of [0, TAU / 4])
        box(
          g,
          0.51,
          0.035,
          0.59,
          0.017,
          [red, sun, blue][i],
          0,
          0,
          1.313,
        ).rotation.z = a;
      g.rotation.x = -0.57;
      return g;
    });
    let aim = new THREE.Vector2(),
      round = 0,
      total = 0,
      t = 0;
    const sight = rim(root, 0.21, 0.033, sun, 0, 0, 0.17);
    function reset() {
      round = total = t = 0;
      aim.set(0, 0);
      light("THROW  1 / 3");
    }
    function cast() {
      if (t) return;
      const p = aim.clone();
      if (round === 3) reset();
      aim.copy(p);
      const a = Math.random() * TAU;
      p.addScaledVector(
        new THREE.Vector2(Math.cos(a), Math.sin(a)),
        limit(Number(v.drift), 0, 0.5),
      );
      darts[round].position.set(p.x, p.y, 0.151);
      const r = p.length();
      const n = order[(Math.round(Math.atan2(p.x, p.y) / wedge) + 20) % 20];
      total +=
        r < 0.15
          ? 50
          : r < 0.31
            ? 25
            : r > 3.45
              ? 0
              : n * (r > 3.22 ? 2 : r >= 1.88 && r <= 2.1 ? 3 : 1);
      round++;
      t = 0.224;
    }
    function focus(e: ToyGesture) {
      aim.copy(point(e)).clampLength(0, 3.9);
    }
    reset();
    return {
      reset,
      press: focus,
      drag: focus,
      release(e, c) {
        if (!c) cast();
      },
      key(k) {
        if (k.startsWith("Arrow"))
          aim
            .add(
              new THREE.Vector2(
                k === "ArrowLeft" ? -0.16 : k === "ArrowRight" ? 0.16 : 0,
                k === "ArrowDown" ? -0.16 : k === "ArrowUp" ? 0.16 : 0,
              ),
            )
            .clampLength(0, 3.9);
        else cast();
      },
      draw(dt, e) {
        sight.position.set(aim.x, aim.y, 0.18);
        sight.visible = !!e || round === 0 || aim.length() > 0;
        darts.forEach((d, i) => {
          if (i >= round) d.position.set(4.34, -1.35 + i * 1.12, 0.343);
        });
        if (!t) return false;
        t = Math.max(0, t - dt);
        darts[round - 1].position.z = 0.15 + t * t * 111;
        if (!t) {
          hit(120);
          light(round + " / 3  •  " + total);
        }
        return !!t;
      },
    };
  },
);
export default function DartFlight({
  finish = "graphite",
  drift = 0,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "graphite" | "paprika" | "pine";
  drift?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createDartFlight}
      settings={{ finish, drift, sound }}
      description="Dart Flight. Point at the target to throw. Arrows aim, Space throws three darts one at a time. Home resets."
    />
  );
}
