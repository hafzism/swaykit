"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, type ToyGesture } from "../lib/toy-shop";
const createPuttCourse = toyStage(8.9, 10, 0.627, -0.143, -0.4, (s, kit) => {
  const { group, box, ink, chrome, white, finish, values: v } = s;
  const {
    root,
    point,
    tint,
    cream,
    red,
    sun,
    puck,
    rim,
    orb,
    panel,
    board,
    hit,
  } = kit;
  board(7.15, 9.95, finish(0x198144, 0.05, 0.86));
  const turf = finish(0x329950, 0.05, 0.95);
  for (let i = -4; i <= 4; i += 2)
    box(root, 6.3, 0.995, 0.02, 0, turf, 0, i, 0.017);
  const walls = [
    [0, 4.6, 6.7, 0.26],
    [0, -4.6, 6.7, 0.26],
    [-3.22, 0, 0.26, 9.28],
    [3.22, 0, 0.26, 9.28],
    [1.88, -1.2, 2.53, 0.37],
    [-1.78, 1.15, 2.68, 0.37],
  ];
  for (const [x, y, w, h] of walls) {
    box(root, w, h, 0.355, 0.102, tint, x, y, 0.19);
    box(root, w - 0.09, h - 0.09, 0.04, 0.019, cream, x, y, 0.367);
  }
  const flag = group(root, -1.89, 3.193);
  puck(flag, 0.42, 0.042, ink);
  rim(flag, 0.41, 0.047, white, 0, 0, 0.034);
  puck(flag, 0.033, 2.3, chrome, 0, 0, 1.15);
  for (let i = 0; i < 3; i++) {
    const tab = box(
      flag,
      0.41,
      0.056,
      0.69 - i * 0.162,
      0.025,
      red,
      0.199 + i * 0.374,
      0.037 * (i % 2),
      1.946,
    );
    tab.rotation.z = i % 2 ? -0.22 : 0.25;
  }
  const show = panel(root, 2.5, 0.61, 1.39, 4.53, 0.39);
  const ball = orb(root, 0.198, white, 1.78, -3.2, 0.22);
  const dots = Array.from({ length: 8 }, () =>
    puck(root, 0.062, 0.018, sun, 0, 0, 0.041),
  );
  const vel = new THREE.Vector2(),
    dir = new THREE.Vector2(-2, 3);
  let strokes = 0,
    won = false,
    pull = false;
  function reset() {
    vel.set(0, 0);
    ball.position.set(1.78, -3.2, 0.22);
    ball.visible = true;
    won = false;
    strokes = 0;
    dir.set(-2, 3);
    show("PAR  3");
  }
  function aim(e: ToyGesture) {
    const p = point(e);
    dir
      .set(p.x - ball.position.x, p.y - ball.position.y)
      .multiplyScalar(pull ? -2 : 1)
      .clampLength(0, 6);
  }
  function shoot() {
    if (won) {
      reset();
      return;
    }
    if (vel.lengthSq() || dir.length() < 0.1) return;
    vel.copy(dir).multiplyScalar(2.143);
    hit(612);
    show("PUTTS  " + ++strokes);
  }
  reset();
  return {
    reset,
    press(e) {
      const p = point(e);
      pull = Math.hypot(p.x - ball.position.x, p.y - ball.position.y) < 0.52;
      if (!pull) aim(e);
    },
    drag: aim,
    release(e, c) {
      if (!c && (won || !pull || e.moved)) shoot();
    },
    key(k) {
      if (k.startsWith("Arrow")) {
        if (k === "ArrowLeft" || k === "ArrowRight")
          dir.rotateAround(
            new THREE.Vector2(),
            k === "ArrowLeft" ? 0.097 : -0.097,
          );
        else {
          if (!dir.length()) dir.y = 0.5;
          dir.setLength(
            limit(dir.length() + (k === "ArrowUp" ? 0.5 : -0.5), 0.4, 6),
          );
        }
      } else shoot();
    },
    draw(dt) {
      const p = ball.position;
      dots.forEach((d, i) => {
        d.position.set(
          p.x + (dir.x * (i + 1)) / 13,
          p.y + (dir.y * (i + 1)) / 13,
          0.045,
        );
        d.visible =
          !!v.guide &&
          !won &&
          !vel.lengthSq() &&
          Math.abs(d.position.x) < 3.1 &&
          Math.abs(d.position.y) < 4.4;
      });
      if (!vel.lengthSq()) return false;
      for (let n = 0; n < 6; n++) {
        const t = dt / 6;
        p.x += vel.x * t;
        p.y += vel.y * t;
        for (const [x, y, w, h] of walls) {
          const normal = new THREE.Vector2(
            p.x - limit(p.x, x - w / 2, x + w / 2),
            p.y - limit(p.y, y - h / 2, y + h / 2),
          );
          if (normal.length() < 0.198) {
            const push = 0.199 - normal.length();
            normal.normalize();
            p.x += push * normal.x;
            p.y += push * normal.y;
            if (vel.dot(normal) < 0) {
              vel
                .addScaledVector(normal, -2 * vel.dot(normal))
                .multiplyScalar(0.827);
              hit(177);
            }
          }
        }
        if (Math.hypot(p.x + 1.89, p.y - 3.193) < 0.34 && vel.length() < 7.8) {
          won = true;
          ball.visible = false;
          vel.set(0, 0);
          show("CUP  /  " + strokes);
          hit(864, 0.185);
          break;
        }
        vel.setLength(
          Math.max(
            0,
            vel.length() - limit(Number(v.friction), 16, 42) * 0.278 * t,
          ),
        );
      }
      return true;
    },
  };
});
export default function PuttCourse({
  finish = "pine",
  friction = 28,
  guide = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "pine" | "paprika" | "graphite";
  friction?: number;
  guide?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createPuttCourse}
      settings={{ finish, friction, guide, sound }}
      description="Putt Course. Tap a spot to putt or pull the ball backwards. Arrow keys set direction and power. Space strikes. Home resets."
    />
  );
}
