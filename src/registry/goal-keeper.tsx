"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU, type ToyGesture } from "../lib/toy-shop";
const createGoalKeeper = toyStage(11.2, 9.28, 0.964, 0.045, -1.27, (s, kit) => {
  const { group, box, line, ink, white, finish, values: v } = s;
  const { root, point, tint, cream, sun, puck, orb, panel, board, hit } = kit;
  board(10.25, 9.57, finish(0x2c9d60));
  for (let i = -2; i < 3; i++)
    box(root, 9.72, 0.88, 0.016, 0, finish(0x298759), 0, i * 1.8, 0.023);
  for (const a of [-1, 1]) {
    box(root, 0.086, 4, 0.02, 0, white, 4.27 * a, 0.61, 0.036);
    puck(root, 0.102, 3.22, white, 3.64 * a, 2.54, 1.61);
  }
  box(root, 8.6, 0.085, 0.02, 0, white, 0, -1.38, 0.036);
  box(root, 9.6, 0.108, 0.02, 0, white, 0, 2.54, 0.036);
  box(root, 7.49, 0.212, 0.198, 0.095, white, 0, 2.54, 3.22);
  for (let i = -9; i <= 9; i++)
    line(
      root,
      [
        [i * 0.4, 2.54, 3.21],
        [i * 0.4, 3.5, 3.11],
        [i * 0.4, 4.24, 0.11],
      ],
      0.016,
      white,
    );
  for (let i = 0; i <= 6; i++)
    box(
      root,
      7.24,
      0.036,
      0.026,
      0,
      white,
      0,
      4.24 - i * 0.117,
      0.12 + i * 0.485,
    );
  const groupScore = group(root, 0, 3.46, 3.763);
  groupScore.rotation.x = 0.87;
  const tally = panel(groupScore, 4.9, 0.81, 0, 0, 0);
  const gloves = group(root, 0, 2.09, 0.74);
  for (const a of [-1, 1]) {
    const glove = group(gloves, a * 0.556);
    glove.rotation.x = 1.17;
    glove.rotation.z = a * 0.25;
    box(glove, 0.72, 1, 0.4, 0.17, sun);
    box(glove, 0.742, 0.223, 0.423, 0.065, tint, 0, -0.396);
    for (let j = -1.5; j < 2; j++)
      box(
        glove,
        0.172,
        0.597,
        0.304,
        0.08,
        cream,
        j * 0.173,
        0.462 - Math.abs(j) * 0.068,
      );
    box(glove, 0.21, 0.471, 0.267, 0.095, cream, -a * 0.37, 0.146).rotation.z =
      a * 0.41;
  }
  const ball = group(root);
  orb(ball, 0.429, white);
  for (const a of [-1, 1])
    for (let i = 0; i < 5; i++)
      orb(
        ball,
        0.134,
        ink,
        0.315 * Math.cos((TAU * i) / 5),
        0.315 * Math.sin((TAU * i) / 5),
        0.186 * a,
      );
  orb(ball, 0.167, ink, 0, 0, 0.326);
  let t = 0,
    goal = 0,
    target = 0,
    playing = false,
    n = 0,
    saves = 0,
    caught = false;
  function reset() {
    playing = false;
    t = n = goal = saves = 0;
    target = 0;
    tally("TAP TO START");
  }
  function kick() {
    if (playing) return;
    if (n === 5) reset();
    playing = true;
    t = 0;
    tally("SAVES " + saves + " / 5");
    target = 6.2 * (Math.random() - 0.5);
  }
  function aim(e: ToyGesture) {
    goal = limit(point(e).x, -2.75, 2.75);
  }
  reset();
  return {
    reset,
    press(e) {
      aim(e);
      kick();
    },
    drag: aim,
    key(k) {
      if (k.startsWith("Arrow"))
        goal = limit(goal + (k === "ArrowLeft" ? -0.5 : 0.5), -2.75, 2.75);
      else kick();
    },
    draw(dt) {
      gloves.position.x = THREE.MathUtils.damp(gloves.position.x, goal, 21, dt);
      if (playing) {
        const prev = t;
        t += dt * limit(Number(v.speed), 0.5, 1.65);
        if (prev < 1 && t >= 1) {
          caught = Math.abs(target - gloves.position.x) < 1.222;
          n++;
          if (caught) saves++;
          hit(caught ? 594 : 96);
          tally((caught ? "SAVE  " : "GOAL  ") + saves + " / 5");
        }
        if (t >= 1.783) {
          playing = false;
          t = 0;
          if (n < 5) kick();
          else tally("FINAL " + saves + " / 5");
        }
      }
      const a = t > 1 && caught ? 2 - t : Math.min(1.28, t);
      ball.position.set(
        target * a,
        -3.648 + 5.432 * a,
        0.496 + Math.max(0, 3.326 * a * (1 - a)),
      );
      ball.rotation.x = -a * 12;
      return playing || Math.abs(gloves.position.x - goal) > 0.009;
    },
  };
});
export default function GoalKeeper({
  finish = "pine",
  speed = 1,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "pine" | "ocean" | "plum";
  speed?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createGoalKeeper}
      settings={{ finish, speed, sound }}
      description="Goal Keeper. Tap to start five shots. Drag to catch. Arrow keys steer, Space starts. Home resets."
    />
  );
}
