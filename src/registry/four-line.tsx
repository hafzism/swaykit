"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage } from "../lib/toy-shop";
import { toyGrid } from "../lib/toy-grid";
const createFourLine = toyStage(10.5, 9.3, 0.305, 0.167, -0.191, (s, kit) => {
  const { box, ink, values: v } = s;
  const { root, tint, cream, red, sun, puck, rim, panel, board, hit } = kit;
  board(8.721, 8.279, tint);
  const grid = toyGrid(s, root, 7, 6, 1.11, drop, 0.42);
  for (const k of [-1, 1])
    box(root, 1.146, 0.596, 2.183, 0.175, tint, 3.62 * k, -4.121);
  for (const k of [-1, 1])
    for (let i = 0; i < 7; i++)
      puck(
        root,
        0.212,
        0.107,
        k === 1 ? sun : red,
        k * (2.23 + i * 0.229),
        3.653,
        0.104 + i * 0.057,
      );
  const show = panel(root, 3.77, 0.661, 0, 3.648, 0.09);
  const slots = Array.from({ length: 42 }, (_, i) => {
    const [x, y] = grid.at(i);
    puck(root, 0.526, 0.056, ink, x, y, 0.049);
    const chip = puck(root, 0.457, 0.238, red, x, y, 0.133);
    const lamp = rim(root, 0.389, 0.043, cream, x, y, 0.263);
    return { y, chip, lamp, team: 0 };
  });
  let active = -1,
    team = 1,
    end = false,
    vy = 0;
  function reset() {
    active = -1;
    end = false;
    team = 1;
    show("RED FIRST");
    for (const o of slots) {
      o.team = 0;
      o.chip.visible = o.lamp.visible = false;
    }
  }
  function drop(i: number) {
    if (active >= 0) return;
    if (end) {
      reset();
      return;
    }
    let pos = (i % 7) + 35;
    while (pos >= 0 && slots[pos].team) pos -= 7;
    if (pos < 0) return;
    active = pos;
    vy = 0;
    const o = slots[pos];
    o.chip.material = team === 1 ? red : sun;
    o.team = team;
    o.chip.visible = true;
    o.chip.position.y = 4.016;
  }
  function landed() {
    active = -1;
    hit(181);
    for (let i = 0; i < 42; i++)
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [-1, 1],
      ]) {
        const x = (i % 7) + dx * 3;
        const run = [0, 1, 2, 3].map((j) => slots[i + j * (dx + dy * 7)]);
        if (x >= 0 && x < 7 && run.every((o) => o?.team === team)) {
          end = true;
          show(team === 1 ? "RED WINS" : "GOLD WINS");
          run.forEach((o) => (o.lamp.visible = !!v.markers));
          hit(682, 0.14);
          return;
        }
      }
    end = slots.every((o) => o.team);
    team = 3 - team;
    show(end ? "DRAW" : team === 1 ? "RED TURN" : "GOLD TURN");
  }
  reset();
  return {
    ...grid,
    reset,
    draw(dt, e, reduced) {
      if (active < 0) return false;
      const o = slots[active];
      vy += dt * 48;
      o.chip.position.y -= vy * dt;
      if (reduced || o.chip.position.y <= o.y) {
        o.chip.position.y = o.y;
        landed();
      }
      return active >= 0;
    },
  };
});
export default function FourLine({
  finish = "ocean",
  markers = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "ocean" | "pine" | "graphite";
  markers?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createFourLine}
      settings={{ finish, markers, sound }}
      description="Four Line. Two players alternate. Tap any column to drop a disc. Arrow keys focus, Space drops. Tap to play again after a win. Home resets."
    />
  );
}
