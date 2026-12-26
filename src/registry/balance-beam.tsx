"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU, type ToyGesture } from "../lib/toy-shop";
const createBalanceBeam = toyStage(
  11.59,
  7.38,
  0.259,
  0.174,
  -0.017,
  (s, kit) => {
    const { group, box, ink, chrome, hidden, values: v } = s;
    const {
      root,
      point,
      tint,
      cream,
      red,
      brass,
      puck,
      rim,
      orb,
      panel,
      screw,
      shade,
      hit,
    } = kit;
    box(root, 9.59, 0.797, 2.23, 0.311, tint, 0, -1.923, 0, "base");
    box(root, 9.18, 0.188, 2.14, 0.073, brass, 0, -1.545);
    for (const a of [-1, 1]) {
      box(
        root,
        0.503,
        2.376,
        0.385,
        0.095,
        tint,
        -0.52 * a,
        -0.69,
        0,
      ).rotation.z = a * 0.465;
      box(root, 1.343, 0.235, 1.48, 0.096, ink, 3.45 * a, -2.307);
    }
    shade(12, 2, -2.426);
    const arm = group(root);
    box(arm, 10.39, 0.421, 1.117, 0.127, cream, 0, 0, 0, "beam");
    box(arm, 10.08, 2, 0.88, 0, hidden, 0, 0.431, 0.051, "beam");
    for (let i = -20; i <= 20; i++)
      box(
        arm,
        0.025,
        i % 4 ? 0.088 : 0.237,
        0.034,
        0,
        ink,
        i * 0.242,
        0.056,
        0.56,
      );
    for (const a of [-1, 1])
      box(arm, 0.264, 0.876, 1.27, 0.091, red, a * 5.01, 0.205);
    puck(root, 0.521, 1.551, tint);
    puck(root, 0.313, 0.104, chrome, 0, 0, 0.816);
    screw(root, 0, 0, 0.882, 0.143);
    const ball = group(arm);
    orb(ball, 0.54, brass);
    rim(ball, 0.53, 0.022, tint).rotation.y = TAU / 4;
    const show = panel(root, 2.921, 0.494, 0, -1.936, 1.125);
    let x = 1.94,
      vel = 0,
      angle = 0,
      w = 0,
      target = 0,
      held = false,
      started = false;
    function reset() {
      angle = w = target = vel = 0;
      x = 1.94;
      held = started = false;
    }
    function steer(e: ToyGesture) {
      target = limit(0.163 * e.dy * (point(e).x > 0 ? 1 : -1), -0.271, 0.271);
    }
    return {
      reset,
      press(e) {
        started = held = true;
        target = point(e).x > 0 ? -0.162 : 0.162;
      },
      drag: steer,
      release(e, c) {
        if (!e.moved && !c) w += target * 3;
        held = false;
        target = 0;
      },
      key(k) {
        started = true;
        target =
          k === " "
            ? 0
            : limit(target + (k === "ArrowLeft" ? 0.066 : -0.066), -0.27, 0.27);
      },
      draw(dt) {
        for (let j = 0; started && j < 4; j++) {
          const t = dt / 4;
          w +=
            ((target - angle) * (held ? 78 : 51) -
              w * 9 -
              x * 0.387 * limit(Number(v.weight), 1, 5)) *
            t;
          angle = limit(angle + w * t, -0.279, 0.279);
          if (Math.abs(angle) === 0.279) w = 0;
          vel +=
            (-31 * Math.sin(angle) - vel * 0.665 - (v.assist ? x * 5 : 0)) * t;
          x += vel * t;
          if (Math.abs(x) > 4.332) {
            x = Math.sign(x) * 4.332;
            if (Math.abs(vel) > 0.41) hit(159);
            vel *= -0.629;
          }
        }
        ball.position.set(x, 0.746, 0);
        ball.rotation.z = -x / 0.54;
        arm.rotation.z = angle;
        show(
          Math.abs(x) < 0.526
            ? "CENTRE"
            : (x > 0 ? "R  " : "L  ") + Math.abs(x).toFixed(1),
        );
        return (
          started &&
          (Math.abs(vel) + Math.abs(w) > 0.005 ||
            (Math.abs(x) < 4.3 &&
              Math.abs(Math.sin(angle) * 31 + (v.assist ? x * 5 : 0)) >
                0.012)) &&
          !(
            Math.abs(x) >= 4.332 &&
            Math.abs(w) < 0.003 &&
            Math.abs(vel) < 0.091
          )
        );
      },
    };
  },
);
export default function BalanceBeam({
  finish = "ocean",
  weight = 2,
  assist = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "ocean" | "paprika" | "graphite";
  weight?: number;
  assist?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createBalanceBeam}
      settings={{ finish, weight, assist, sound }}
      description="Balance Beam. Drag to tilt the bar. Tap left or right to tip. Arrow keys adjust, Space centres the bar. Home resets."
    />
  );
}
