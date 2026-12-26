"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU } from "../lib/toy-shop";
const createSpinTop = toyStage(9.36, 8.14, 0.923, 0.09, -0.68, (s, kit) => {
  const { group, box, add, ink, values: v } = s;
  const { root, tint, cream, blue, brass, puck, rim, orb, panel, shade, hit } =
    kit;
  puck(root, 4.15, 0.46, ink, 0, 0, -0.237, "pad");
  puck(root, 4.084, 0.156, tint, 0, 0, -0.034);
  for (const r of [2.04, 3.18, 3.984]) rim(root, r, 0.024, brass, 0, 0, 0.034);
  for (let i = 0; i < 60; i++) {
    const a = (i * TAU) / 60;
    box(
      root,
      0.037,
      i % 5 ? 0.147 : 0.384,
      0.027,
      0,
      cream,
      3.56 * Math.sin(a),
      3.56 * Math.cos(a),
      0.049,
    ).rotation.z = -a;
  }
  shade(11, 6, -2.58);
  const spin = group(root, 0, 0, 0.128),
    g = group(spin);
  const shape = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.102, 0.054],
      [0.157, 0.42],
      [0.64, 0.758],
      [1.62, 1.333],
      [1.93, 1.578],
      [1.95, 1.734],
      [1.849, 1.926],
      [1.039, 2.3],
      [0.4, 2.401],
      [0, 2.402],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    64,
  );
  add(g, shape, cream, 0, 0, 0, "top").rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    const band = new THREE.LatheGeometry(
      [
        [1.856, 1.928],
        [1.046, 2.306],
        [0.414, 2.409],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      16,
      a,
      0.494,
    );
    add(g, band, i % 2 ? blue : tint).rotation.x = Math.PI / 2;
  }
  rim(g, 1.934, 0.087, brass, 0, 0, 1.657);
  puck(g, 0.268, 1.08, tint, 0, 0, 2.83, "top");
  orb(g, 0.421, brass, 0, 0, 3.466);
  const show = panel(root, 2.888, 0.58, 0, -3.419, 0.146);
  let velocity = 0,
    phase = 0.78;
  function reset() {
    velocity = g.rotation.z = 0;
    phase = 0.78;
  }
  function push(v: number) {
    velocity = limit(velocity + v, -34, 34);
    hit(226);
  }
  return {
    reset,
    release(e, c) {
      if (c) return;
      if (e.moved) push(Math.abs(e.dx) > Math.abs(e.dy) ? e.dx * 9 : e.dy * 9);
      else if (e.age < 0.26) push(24);
    },
    key(k) {
      if (k === " ") velocity = 0;
      else push(k === "ArrowLeft" ? -13 : 13);
    },
    draw(dt, e, reduced) {
      const damping =
        e && !e.moved && e.age > 0.26 ? 56 : limit(Number(v.drag), 0.5, 3);
      velocity =
        Math.sign(velocity) * Math.max(0, Math.abs(velocity) - dt * damping);
      const speed = Math.abs(velocity),
        lean = 0.061 + 0.31 * Math.exp(-speed * 0.32);
      phase += dt * 2.3 * limit(speed * 0.72, 0, 1);
      spin.rotation.set(lean * Math.cos(phase), lean * Math.sin(phase), 0);
      g.rotation.z += velocity * dt * (reduced ? 0.2 : 1);
      show(Math.round((60 * speed) / TAU) + " RPM");
      return !!velocity;
    },
  };
});
export default function SpinTop({
  finish = "paprika",
  drag = 1.6,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "paprika" | "ocean" | "plum";
  drag?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createSpinTop}
      settings={{ finish, drag, sound }}
      description="Spin Top. Flick or tap to spin, hold to slow. Arrows wind left and right, Space brakes. Home resets."
    />
  );
}
