"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU, type ToyGesture } from "../lib/toy-shop";
const createHoopShot = toyStage(8.34, 10.85, 0.929, 0.133, -1.68, (s, kit) => {
  const { group, box, add, line, ink, chrome, white, finish, values: v } = s;
  const {
    root,
    point,
    tint,
    cream,
    red,
    green,
    sun,
    puck,
    rim,
    orb,
    panel,
    board,
    hit,
  } = kit;
  board(6.94, 10, finish(0xca772d));
  for (let i = -7; i <= 7; i++)
    box(
      root,
      0.401,
      9.36,
      0.018,
      0,
      finish(i % 2 ? 0xe29241 : 0xe2a057),
      i * 0.417,
      0,
      0.022,
    );
  box(root, 2.49, 3.2, 0.023, 0, tint, 0, 3, 0.04);
  for (const a of [-1, 1]) {
    box(root, 0.087, 9.4, 0.02, 0, cream, a * 3.08, 0, 0.04);
    box(root, 6.2, 0.087, 0.02, 0, cream, 0, a * 4.6, 0.04);
    puck(root, 0.09, 4.38, chrome, a * 1.13, 4.48, 2.14);
  }
  rim(root, 1.31, 0.044, cream, 0, 1.39, 0.065);
  add(
    root,
    new THREE.TorusGeometry(3, 0.033, 8, 60, TAU / 2),
    white,
    0,
    2.8,
    0.07,
  ).rotation.z = Math.PI;
  const basket = group(root, 0, 3.02);
  const wall = group(basket, 0, 1.12, 0.85);
  wall.rotation.x = Math.PI / 2;
  box(wall, 4.41, 2.8, 0.23, 0.1, tint);
  box(wall, 4.12, 2.49, 0.07, 0.03, white, 0, 0, 0.122);
  box(wall, 1.78, 1.12, 0.049, 0, red, 0, -0.4, 0.16);
  box(wall, 1.55, 0.895, 0.04, 0, cream, 0, -0.4, 0.201);
  const show = panel(wall, 2.94, 0.72, 0, 0.694, 0.2);
  rim(basket, 0.846, 0.069, red);
  box(basket, 0.44, 0.3, 0.12, 0.048, red, 0, 0.88, 0);
  const net = group(basket);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    line(
      net,
      [
        [0.83 * Math.cos(a), 0.83 * Math.sin(a), 0],
        [0.544 * Math.cos(a + 0.2), 0.544 * Math.sin(a + 0.2), -0.99],
        [0.83 * Math.cos(a + 0.5236), 0.83 * Math.sin(a + 0.5236), 0],
      ],
      0.024,
      white,
    );
  }
  rim(net, 0.552, 0.023, white, 0, 0, -0.99);
  const ball = group(root);
  orb(ball, 0.426, finish(0xe44c07, 0.1));
  for (let i = 0; i < 3; i++)
    rim(ball, 0.424, 0.017, ink).rotation.set(
      i === 1 ? TAU / 4 : 0,
      i === 2 ? TAU / 4 : 0,
      0,
    );
  const dots = Array.from({ length: 9 }, () => orb(root, 0.06, white));
  box(root, 6, 0.34, 0.12, 0.055, ink, 0, -4.28, 0.12);
  box(root, 0.83, 0.3, 0.03, 0.01, green, 0.66, -4.28, 0.19);
  const dial = box(root, 0.108, 0.59, 0.09, 0.04, sun, 0, -4.28, 0.239);
  let aim = 0,
    power = 1,
    t = 0,
    flying = false,
    shots = 0,
    goals = 0,
    scored = false;
  function reset() {
    aim = 0;
    power = 1;
    shots = goals = t = 0;
    flying = scored = false;
    show("00 / 00");
  }
  function shoot() {
    if (!flying) {
      flying = true;
      shots++;
      scored = false;
      t = 0;
      hit(112);
    }
  }
  function steer(e: ToyGesture) {
    if (!flying) aim = limit(point(e).x, -2.68, 2.68);
  }
  function arc(o: THREE.Object3D, a: number) {
    o.position.set(
      aim,
      -3.18 + 6.2 * power * a,
      0.46 + (basket.position.z - 0.46) * a + 9.4 * a * (1 - a),
    );
  }
  reset();
  return {
    reset,
    press: steer,
    drag: steer,
    release(e, c) {
      if (!c) shoot();
    },
    key(k) {
      if (k.startsWith("Arrow") && !flying)
        aim = limit(aim + (k === "ArrowLeft" ? -0.15 : 0.15), -2.68, 2.68);
      else shoot();
    },
    draw(dt, e) {
      basket.position.z = limit(Number(v.height), 2.4, 3.6);
      if (!flying && e)
        power = e.age < 0.19 ? 1 : 0.633 + 0.6 * Math.abs(Math.sin(e.age * 2));
      dial.position.x = (power - 0.89) * 6.1;
      dots.forEach((o, i) => {
        o.visible = !flying && !!v.guide;
        arc(o, (i + 1) * 0.096);
      });
      if (flying) {
        t += dt * 0.894;
        if (t >= 1 && !scored) {
          scored = true;
          if (Math.hypot(aim, (power - 1) * 6.2) < 0.436) {
            goals++;
            hit(850, 0.143);
          } else hit(90);
          show(goals + " / " + shots);
        }
        if (t > 1.31) {
          t = 0;
          flying = false;
          power = 1;
        }
      }
      net.scale.z = 1 + (scored && t > 1 ? 0.153 * Math.sin(11 * (t - 1)) : 0);
      arc(ball, t);
      if (t > 1) {
        ball.position.y = Math.min(3.43, ball.position.y);
        ball.position.z = Math.max(0.5, ball.position.z);
      }
      ball.rotation.x = t * -8;
      return flying;
    },
  };
});
export default function HoopShot({
  finish = "ocean",
  height = 3,
  guide = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "ocean" | "paprika" | "pine";
  height?: number;
  guide?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createHoopShot}
      settings={{ finish, height, guide, sound }}
      description="Hoop Shot. Drag sideways to aim, hold to charge a shot. Green marks ideal power. Arrow keys aim, Space shoots. Home resets."
    />
  );
}
