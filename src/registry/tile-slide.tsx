"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit } from "../lib/toy-shop";
import { toyGrid } from "../lib/toy-grid";
const createTileSlide = toyStage(8.3, 8.65, 0.438, -0.169, 0, (s, kit) => {
  const { group, box, ink, values: v } = s;
  const { root, tint, cream, plaque, panel, board, hit } = kit;
  board(7.14, 8, ink);
  const grid = toyGrid(s, root, 3, 3, 2.087, slide);
  const show = panel(root, 4.38, 0.59, 0, -3.59, 0.147);
  plaque(root, 3.53, 0.491, 0, 3.515, 0.048)("S L I D E   /   0 8");
  const tiles = Array.from({ length: 8 }, (_, i) => {
    const g = group(root);
    box(g, 1.99, 1.99, 0.481, 0.174, i % 2 ? tint : cream, 0, 0, 0.272);
    plaque(
      g,
      1.471,
      1.383,
      0,
      0,
      0.517,
      i % 2 ? "#fff9eb" : "#1f2624",
    )(String(i + 1));
    return g;
  });
  let cells: number[] = [],
    moves = 0,
    won = false,
    last = 0;
  function can(a: number, b: number) {
    return (
      Math.abs(a - b) === 3 ||
      (Math.floor(a / 3) === Math.floor(b / 3) && Math.abs(a - b) === 1)
    );
  }
  function reset() {
    cells = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    let prev = -1;
    last = Number(v.shuffle);
    for (let j = 0; j < limit(last, 6, 90); j++) {
      const blank = cells.indexOf(8);
      const available = cells
        .map((_, i) => i)
        .filter((i) => can(blank, i) && prev !== i);
      const to = available[Math.floor(Math.random() * available.length)];
      cells[blank] = cells[to];
      cells[to] = 8;
      prev = blank;
    }
    if (cells.every((n, i) => i === n)) {
      cells[7] = 8;
      cells[8] = 7;
    }
    moves = 0;
    won = false;
    show("MOVES  00");
    cells.forEach((n, i) => tiles[n]?.position.set(...grid.at(i), 0));
  }
  function slide(i: number) {
    if (won) {
      reset();
      return;
    }
    const b = cells.indexOf(8);
    if (!can(i, b)) return;
    cells[b] = cells[i];
    cells[i] = 8;
    moves++;
    won = cells.every((n, j) => n === j);
    hit(won ? 760 : 208);
    show((won ? "DONE " : "MOVES ") + moves);
  }
  reset();
  return {
    press: grid.press,
    reset,
    sync() {
      if (last !== Number(v.shuffle)) reset();
    },
    key(k) {
      const delta: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -3,
        ArrowDown: 3,
      };
      if (!delta[k]) reset();
      else {
        const i = cells.indexOf(8) + delta[k];
        if (i >= 0 && i < 9) slide(i);
      }
    },
    draw(dt, e, reduced) {
      let moving = false;
      tiles.forEach((o, i) => {
        const [x, y] = grid.at(cells.indexOf(i)),
          p = o.position;
        p.lerp(
          new THREE.Vector3(x, y, 0),
          reduced ? 1 : 1 - Math.exp(-20 * dt),
        );
        moving ||= Math.abs(x - p.x) + Math.abs(y - p.y) > 0.006;
      });
      return moving;
    },
  };
});
export default function TileSlide({
  finish = "paprika",
  shuffle = 26,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "paprika" | "pine" | "ocean";
  shuffle?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createTileSlide}
      settings={{ finish, shuffle, sound }}
      description="Tile Slide. Tap a neighbour of the blank to slide it. Use arrows to move the blank, Space reshuffles. Home resets."
    />
  );
}
