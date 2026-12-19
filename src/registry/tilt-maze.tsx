"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { SteelBall, goal, railsFor, radius } from "../lib/maze-physics";

const setupMaze = objectStage(11.95, 9.02, (s) => {
  const {
    scene,
    box,
    disc,
    group,
    ink,
    white,
    rubber,
    chrome,
    values: v,
    add,
    artwork,
    plane,
  } = s;
  const board = group(scene, 0, 0, 0);
  const alloy = s.finish(0x818484, 0.88, 0.24);
  const edge = s.finish(0x424445, 0.85, 0.33);
  const base = box(board, 9.98, 7.0, 0.65, 0.25, ink, 0, 0, -0.4, "board");
  const frame = box(board, 9.92, 6.94, 0.16, 0.077, alloy, 0, 0, -0.108);
  const bed = box(board, 9.47, 6.44, 0.1, 0.04, white, 0, 0, -0.046, "board");
  const pool = s.pool(scene, 13.7, 8, 0, -1.21, -4, "#101115", 0.45);
  const shadow = s.pool(board, 1.26, 1.21, 0, 0, 0.019, "#030406", 0.66);
  const ball = new SteelBall();
  const marble = add(
    board,
    new THREE.SphereGeometry(radius, 48, 32),
    s.finish(0xc7c9cc, 1, 0.074),
    ball.x,
    ball.y,
    radius,
    "board",
  );
  const hole = disc(board, 0.443, 0.024, rubber, goal.x, goal.y, 0.01);
  hole.rotation.x = Math.PI / 2;
  const ring = add(
    board,
    new THREE.TorusGeometry(0.446, 0.04, 12, 56),
    chrome,
    goal.x,
    goal.y,
    0.027,
  );
  const check = artwork(128, 128);
  check.ctx.fillStyle = "#fff";
  check.ctx.font = "bold 92px Arial";
  check.ctx.textAlign = "center";
  check.ctx.fillText("✓", 64, 97);
  const success = plane(board, 0.81, 0.81, check.mat, goal.x, goal.y, 0.042);
  const markings = artwork(1350, 900);
  plane(board, 9, 6, markings.mat, 0, 0, 0.01);
  for (const x of [-4.69, 4.69])
    for (const y of [-3.18, 3.18]) {
      disc(board, 0.114, 0.058, chrome, x, y, 0.003).rotation.x = Math.PI / 2;
      box(board, 0.15, 0.023, 0.009, 0, ink, x, y, 0.035).rotation.z = x * y;
    }
  const walls = Array.from({ length: 12 }, () =>
    box(board, 1, 1, 1, 0.072, white),
  );
  let rails = railsFor(String(v.layout)),
    layout = v.layout,
    finish = v.finish;
  function print() {
    const dark = v.finish === "carbon";
    base.material = dark ? ink : white;
    frame.material = dark ? edge : alloy;
    bed.material = dark ? ink : white;
    walls.forEach((m, i) => {
      m.visible = i < rails.length;
      if (!m.visible) return;
      const [x, y, w, h] = rails[i];
      m.position.set(x, y, 0.184);
      m.scale.set(w, h, 0.382);
      m.material = dark ? alloy : ink;
    });
    const ctx = markings.ctx;
    ctx.clearRect(0, 0, 1350, 900);
    ctx.fillStyle = dark ? "#66686e" : "#b0b2ad";
    for (let x = 25; x < 1350; x += 50)
      for (let y = 25; y < 900; y += 50) ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.strokeStyle = ctx.fillStyle = dark ? "#ededed" : "#222426";
    ctx.lineWidth = 3;
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "center";
    for (const [x, name] of [
      [171, "01"],
      [1179, "02"],
    ] as const) {
      ctx.beginPath();
      ctx.arc(x, 744, 85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillText(name, x, 624);
    }
    ctx.fillText("↑", 171, 560);
    ctx.fillText("SWAYKIT", 1179, 83);
    markings.texture.needsUpdate = true;
  }
  print();
  let x = 0,
    y = 0,
    kx = 0,
    ky = 0,
    remaining = 0,
    sink = 0,
    celebrate = 0;
  function reset() {
    ball.restart();
    sink = celebrate = remaining = kx = ky = x = y = 0;
  }
  return {
    press() {
      if (ball.sunk) reset();
    },
    sync() {
      if (layout !== v.layout || finish !== v.finish) {
        if (layout !== v.layout) reset();
        layout = v.layout;
        finish = v.finish;
        rails = railsFor(String(layout));
        print();
      }
    },
    key(k) {
      if (k === " " || k === "Enter" || k === "Home" || k === "restart") {
        reset();
        return;
      }
      kx = k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0;
      ky = k === "ArrowUp" ? 1 : k === "ArrowDown" ? -1 : 0;
      remaining = 0.24;
    },
    draw(dt, press, reduced) {
      remaining = Math.max(0, remaining - dt);
      // Hold off-centre for sustained tilt, then steer with a short drag.
      const drag = press?.moved;
      const tx = press
        ? THREE.MathUtils.clamp(drag ? press.dx / 1.7 : press.x / 3, -1, 1)
        : remaining
          ? kx
          : 0;
      const ty = press
        ? THREE.MathUtils.clamp(drag ? press.dy / 1.7 : press.y / 2.6, -1, 1)
        : remaining
          ? ky
          : 0;
      const k = 1 - Math.exp(-dt * 15);
      x += (tx - x) * k;
      y += (ty - y) * k;
      const lean = reduced ? 0.045 : 0.206;
      board.rotation.set(-0.49 - y * lean, 0.175 + x * lean, -0.135, "YXZ");
      pool.position.x = x * 0.28;
      const force = Number(v.gravity) * 0.36;
      ball.step(
        dt,
        force * (x - y * 0.13),
        force * (y + x * 0.13),
        rails,
        Number(v.friction) * 0.04 + 1.2,
      );
      if (ball.sunk) {
        sink = Math.min(1, sink + dt * 4.3);
        celebrate += dt;
      }
      marble.position.set(ball.x, ball.y, radius + 0.006 - 0.44 * sink);
      marble.scale.setScalar(1 - 0.92 * sink);
      marble.visible = sink < 1;
      shadow.position.set(ball.x + 0.071, ball.y - 0.084, 0.019);
      shadow.visible = !ball.sunk;
      ring.material = ball.sunk ? white : chrome;
      const bounce = reduced
        ? 0
        : Math.sin(celebrate * 10) * Math.exp(-celebrate * 4);
      ring.scale.setScalar(1 + bounce * 0.48);
      success.visible = sink > 0.75;
      return (
        remaining > 0 ||
        Math.abs(x) + Math.abs(y) + Math.abs(ball.vx) + Math.abs(ball.vy) >
          0.005 ||
        (ball.sunk && celebrate < 1.5)
      );
    },
  };
});

export default function TiltMaze({
  layout = "switchback",
  gravity = 72,
  friction = 48,
  finish = "porcelain",
  ...events
}: InstrumentProps & {
  layout?: "switchback" | "spiral" | "open";
  gravity?: number;
  friction?: number;
  finish?: "porcelain" | "carbon";
}) {
  return (
    <InstrumentFrame
      {...events}
      settings={{ layout, gravity, friction, finish }}
      setup={setupMaze}
      description="Maze. Hold or drag to tilt the board and guide the ball to the ring. Arrows tilt, Space restarts."
    />
  );
}
