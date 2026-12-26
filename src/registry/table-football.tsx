"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, type ToyGesture } from "../lib/toy-shop";
const createTableFootball = toyStage(
  13.1,
  9.37,
  0.568,
  0.1,
  -0.185,
  (s, kit) => {
    const { group, box, disc, ink, chrome, white, finish, values: v } = s;
    const {
      root,
      point,
      tint,
      cream,
      red,
      blue,
      green,
      sun,
      rim,
      orb,
      panel,
      board,
      hit,
    } = kit;
    board(10.63, 6.9, finish(0x16593c));
    for (let i = -2; i <= 2; i++)
      box(root, 1, 6.1, 0.013, 0, green, i * 2, 0, 0.02);
    for (const a of [-1, 1]) {
      box(root, 10.46, 0.23, 0.86, 0.065, tint, 0, 3.18 * a, 0.42);
      box(root, 0.23, 6.5, 0.86, 0.076, tint, 5.11 * a, 0, 0.42);
      box(root, 0.27, 2, 0.55, 0.068, ink, 5.08 * a, 0, 0.31);
      box(root, 0.053, 3, 0.02, 0, cream, 3.94 * a, 0, 0.038);
      for (const b of [-1, 1])
        box(root, 1.04, 0.052, 0.02, 0, cream, 4.46 * a, 1.47 * b, 0.038);
    }
    box(root, 0.055, 6.04, 0.022, 0, cream, 0, 0, 0.038);
    rim(root, 1.064, 0.029, white, 0, 0, 0.053);
    const scoreBox = group(root, 0, 3.27, 1.538);
    scoreBox.rotation.x = 0.452;
    box(scoreBox, 2.967, 0.966, 0.269, 0.126, tint);
    const score = panel(scoreBox, 2.67, 0.735, 0, 0, 0.167);
    const rows = [-4, -2.36, -0.784, 0.784, 2.36, 4].map((x, i) => {
      const cpu = i % 2 === 1,
        a = cpu ? 1 : -1;
      const row = group(root, x, 0, 0.87);
      disc(row, 0.064, 9.12, chrome);
      for (const k of [-1, 1]) disc(root, 0.143, 0.33, ink, x, k * 3.18, 0.87);
      disc(row, 0.173, 0.936, ink, 0, a * 4.14, 0, "row");
      disc(row, 0.181, 0.192, cpu ? blue : red, 0, a * 4.38);
      const roster = i === 0 || i === 5 ? [0] : [-1.76, 0, 1.76];
      for (const j of roster) {
        box(row, 0.39, 0.53, 0.64, 0.095, cpu ? blue : red, 0, j, 0.083);
        box(row, 0.258, 0.422, 0.533, 0.069, cream, 0, j, -0.41);
        box(row, 0.332, 0.466, 0.224, 0.046, ink, 0, j, -0.681);
        orb(row, 0.211, cream, 0, j, 0.56);
        orb(row, 0.183, ink, 0, j, 0.694);
      }
      return { x, cpu, row, roster };
    });
    let offset = 0,
      kick = 0,
      you = 0,
      rival = 0,
      dx = 0,
      dy = 0;
    const ball = orb(root, 0.186, sun);
    function serve() {
      score(you + "  :  " + rival);
      ball.position.set(0, 0, 0.229);
      dx = dy = 0;
    }
    function reset() {
      you = rival = offset = kick = 0;
      serve();
    }
    function steer(e: ToyGesture) {
      offset = limit(point(e).y, -0.98, 0.98);
    }
    function fire() {
      kick = 0.24;
      hit(183);
      if (!dx) {
        dx = 1;
        dy = -offset * 0.56 + 0.209;
      }
    }
    reset();
    return {
      reset,
      press: steer,
      drag: steer,
      release(e, c) {
        if (!c) fire();
      },
      key(k) {
        if (k.startsWith("Arrow"))
          offset = limit(
            offset + (k === "ArrowUp" ? 0.23 : -0.23),
            -0.98,
            0.98,
          );
        else fire();
      },
      draw(dt) {
        const p = ball.position;
        kick = Math.max(0, kick - dt);
        let moving = kick > 0 || !!dx;
        for (const r of rows) {
          const { row, cpu } = r;
          const goal = cpu ? limit(p.y * 0.366, -0.913, 0.913) : offset;
          row.position.y = THREE.MathUtils.damp(
            row.position.y,
            goal,
            cpu ? 1.85 : 20,
            dt,
          );
          moving ||= Math.abs(row.position.y - goal) > 0.009;
          row.rotation.y = cpu
            ? Math.abs(p.x - r.x) < 0.47
              ? 0.38
              : 0
            : -Math.sin((kick / 0.24) * Math.PI) * 0.99;
        }
        for (let n = 0; n < 5 && dx; n++) {
          const t = (dt * limit(Number(v.speed), 3, 8)) / 5;
          p.x += t * dx;
          p.y += t * dy;
          if (Math.abs(p.y) > 2.85) {
            dy = -Math.sign(p.y) * Math.abs(dy);
            p.y = limit(p.y, -2.85, 2.85);
          }
          for (const r of rows)
            for (const j of r.roster) {
              const off = p.y - j - r.row.position.y;
              if (
                Math.abs(off) < 0.39 &&
                Math.abs(p.x - r.x) < 0.347 &&
                (p.x - r.x) * dx < 0
              ) {
                dx = -Math.sign(dx) * (!r.cpu && kick ? 1.65 : 0.97);
                dy = limit(2.37 * off - 0.312 * dy, -0.97, 0.97);
                hit(r.cpu ? 293 : 432);
              }
            }
          if (Math.abs(p.x) > 4.829) {
            if (Math.abs(p.y) < 0.958) {
              if (p.x > 0) you++;
              else rival++;
              hit(759, 0.15);
              serve();
            } else {
              dx = -Math.sign(p.x);
              p.x = limit(p.x, -4.82, 4.82);
            }
          }
        }
        return moving;
      },
    };
  },
);
export default function TableFootball({
  finish = "paprika",
  speed = 5,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "paprika" | "ocean" | "graphite";
  speed?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createTableFootball}
      settings={{ finish, speed, sound }}
      description="Table Football. Drag red players and release to kick. Up and down move the team. Space kicks. Home resets."
    />
  );
}
