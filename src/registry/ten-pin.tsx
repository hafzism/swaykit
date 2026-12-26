"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, type ToyGesture } from "../lib/toy-shop";
const createTenPin = toyStage(7.3, 11.36, 0.69, 0.13, -0.44, (s, kit) => {
  const { group, box, add, ink, white, rubber, finish, values: v } = s;
  const {
    root,
    point,
    tint,
    cream,
    red,
    puck,
    orb,
    plaque,
    panel,
    board,
    hit,
  } = kit;
  board(5.7, 11.3, finish(0xe8aa5e));
  const maple = finish(0xca8740),
    burgundy = finish(0x951627),
    violet = finish(0x47198c, 0.43, 0.16);
  for (let i = -4; i <= 4; i++)
    box(root, 0.48, 10.2, 0.016, 0, i % 2 ? maple : cream, i * 0.484, 0, 0.019);
  for (const a of [-1, 1]) {
    box(root, 0.49, 10.7, 0.1, 0.05, ink, 2.42 * a, 0, 0.05);
    box(root, 0.21, 11, 0.46, 0.096, tint, 2.67 * a, 0, 0.249);
  }
  for (let i = -3; i <= 3; i++)
    puck(
      root,
      0.057,
      0.017,
      burgundy,
      i * 0.48,
      -1.25 - Math.abs(i) * 0.18,
      0.035,
    );
  const wall = group(root, 0, 5.24, 0.98);
  wall.rotation.x = 0.99;
  box(wall, 5.46, 1.94, 0.45, 0.2, tint);
  plaque(wall, 4.1, 0.61, 0, 0.53, 0.23)("★ TEN PIN ★");
  const show = panel(wall, 4.1, 0.8, 0, -0.27, 0.24);
  const ball = group(root);
  orb(ball, 0.46, violet);
  for (const [x, y] of [
    [-0.105, -0.16],
    [0.105, -0.16],
    [0, 0.04],
  ])
    orb(ball, 0.062, rubber, x, y, 0.411);
  const track = Array.from({ length: 12 }, (_, i) =>
    puck(root, 0.033, 0.012, tint, 0, i * 0.42 - 3.78, 0.043),
  );
  const shape = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.144, 0],
      [0.2, 0.154],
      [0.215, 0.29],
      [0.185, 0.44],
      [0.112, 0.612],
      [0.113, 0.8],
      [0.159, 0.97],
      [0.14, 1.055],
      [0.098, 1.114],
      [0, 1.139],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    24,
  );
  const pins = Array.from({ length: 10 }, (_, i) => {
    const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2);
    const x = (i - (row * (row + 2)) / 2) * 0.65,
      y = 1.71 + row * 0.66;
    const p = group(root, x, y, 0.042);
    add(p, shape, white).rotation.x = Math.PI / 2;
    for (const z of [0.64, 0.763]) puck(p, 0.124, 0.069, red, 0, 0, z);
    return { x, y, p, vx: 0, vy: 0, a: 0, fallen: false };
  });
  let aim = 0,
    roll = 0,
    active = false,
    wait = 0;
  const result = () => pins.filter((p) => p.fallen).length;
  function rack() {
    roll = 0;
    for (const o of pins) {
      o.p.position.set(o.x, o.y, 0.042);
      o.p.rotation.set(0, 0, 0);
      o.p.visible = true;
      o.a = o.vx = o.vy = 0;
      o.fallen = false;
    }
  }
  function reset() {
    rack();
    ball.visible = true;
    active = false;
    aim = wait = 0;
    show("ROLL 1  /  00");
  }
  function fire() {
    if (active) return;
    if (roll === 2 || result() === 10) rack();
    else for (const o of pins) if (o.fallen) o.p.visible = false;
    ball.position.set(aim, -4.29, 0.5);
    active = true;
    roll++;
    wait = 0;
    hit(100);
  }
  function choose(e: ToyGesture) {
    if (!active) aim = limit(point(e).x, -1.64, 1.64);
  }
  reset();
  return {
    reset,
    press: choose,
    drag: choose,
    release(e, cancel) {
      if (!cancel) fire();
    },
    key(k) {
      if (k === " " || k === "Enter") fire();
      else if (!active)
        aim = limit(aim + (k === "ArrowLeft" ? -0.13 : 0.13), -1.64, 1.64);
    },
    draw(dt) {
      if (!active) ball.position.set(aim, -4.29, 0.5);
      for (const p of track) {
        p.visible = !!v.guide && !active;
        p.position.x = aim;
      }
      if (!active) return false;
      const speed = limit(Number(v.speed), 7, 18);
      for (let i = 0; i < 4; i++) {
        const t = dt / 4;
        ball.position.y += speed * t;
        ball.rotation.x -= (speed * t) / 0.46;
        for (const o of pins) {
          if (!o.p.visible) continue;
          if (!o.fallen) {
            for (const p of [
              ball,
              ...pins
                .filter((u) => u.fallen && u.p.visible && u.a < 1.5)
                .map((u) => u.p),
            ]) {
              const x = o.x - p.position.x,
                y = o.y - p.position.y;
              if (Math.hypot(x, y) < (p === ball ? 0.665 : 0.529)) {
                o.fallen = true;
                o.vx = x * 5;
                o.vy = Math.max(0.8, y * 5.4);
                hit(160 + o.x * 17);
                break;
              }
            }
          }
          if (o.fallen) {
            o.a = Math.min(1.5, o.a + t * 8);
            const pos = o.p.position;
            pos.x = limit(pos.x + t * o.vx, -2.24, 2.24);
            pos.y = limit(pos.y + t * o.vy, 1, 4.67);
            pos.z = 0.04 + 0.196 * Math.sin(o.a);
            o.vx *= Math.exp(-t * 4);
            o.vy *= Math.exp(-t * 4);
            o.p.rotation.set(-o.a, 0, -Math.atan2(o.vx, o.vy), "ZXY");
          }
        }
        if (ball.position.y > 4.57) wait += t;
      }
      ball.visible = !wait;
      if (wait > 0.38) {
        active = false;
        ball.visible = true;
        ball.position.set(aim, -4.29, 0.5);
        show(
          result() === 10
            ? roll === 1
              ? "STRIKE!"
              : "SPARE!"
            : roll === 1
              ? "ROLL 2  /  " + result()
              : "TOTAL  " + result(),
        );
      }
      return true;
    },
  };
});
export default function TenPin({
  finish = "paprika",
  speed = 12,
  guide = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "paprika" | "ocean" | "graphite";
  speed?: number;
  guide?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createTenPin}
      settings={{ finish, speed, guide, sound }}
      description="Ten Pin. Slide to aim, release to roll. Left and right aim, Space bowls. Home resets."
    />
  );
}
