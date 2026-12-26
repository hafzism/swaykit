"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit } from "../lib/toy-shop";
import { toyGrid } from "../lib/toy-grid";
const createPairMatch = toyStage(9.71, 8.87, 0.536, -0.138, -0.13, (s, kit) => {
  const { group, box, finish, values: v } = s;
  const { root, tint, cream, brass, rim, plaque, panel, board, hit } = kit;
  board(8.25, 9.04, finish(0x17131f));
  const grid = toyGrid(s, root, 4, 4, 1.858, choose, 0.78);
  const palette = [
    "#e04129",
    "#1378d2",
    "#138369",
    "#f75495",
    "#693cbe",
    "#3c3452",
    "#e47914",
    "#96204b",
  ];
  const symbols = ["◆", "●", "☀", "♥", "✿", "★", "▲", "♣"];
  const show = panel(root, 4.618, 0.545, 0, 4.053, 0.138);
  const tiles = Array.from({ length: 16 }, (_, i) => {
    const g = group(root, ...grid.at(i), 0.272);
    box(g, 1.72, 1.72, 0.296, 0.128, tint);
    const front = group(g);
    front.rotation.y = Math.PI;
    box(front, 1.63, 1.63, 0.08, 0.04, cream, 0, 0, 0.132);
    const mark = plaque(front, 1.331, 1.461, 0, 0, 0.186);
    const back = plaque(g, 1.24, 1.275, 0, 0, 0.157, "#f4d484");
    back("✧");
    rim(g, 0.651, 0.021, brass, 0, 0, 0.158);
    return { g, mark, open: false, id: i % 8 };
  });
  let a = -1,
    b = -1,
    t = 0,
    turns = 0,
    pairs = 0;
  function reset() {
    const ids = tiles.map((_, i) => i % 8);
    for (let i = 15; i; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    tiles.forEach((o, i) => {
      o.open = false;
      o.id = ids[i];
      o.mark(symbols[o.id]);
      (o.mark.mesh.material as THREE.MeshBasicMaterial).color.set(
        palette[o.id],
      );
    });
    a = b = -1;
    t = turns = pairs = 0;
    show("0 / 8    00");
  }
  function choose(i: number) {
    if (pairs === 8) {
      reset();
      return;
    }
    if (t || tiles[i].open) return;
    tiles[i].open = true;
    hit(193);
    if (a < 0) {
      a = i;
      return;
    }
    b = i;
    turns++;
    if (tiles[a].id === tiles[b].id) {
      pairs++;
      a = b = -1;
      hit(699);
    } else t = limit(Number(v.peek), 0.3, 2) + 0.275;
    show((pairs === 8 ? "DONE" : pairs + " / 8") + "    " + turns);
  }
  reset();
  return {
    ...grid,
    reset,
    draw(dt, e, reduced) {
      if (t > 0) {
        t = Math.max(0, t - dt);
        if (!t) {
          tiles[a].open = tiles[b].open = false;
          a = b = -1;
        }
      }
      let moving = false;
      for (const o of tiles) {
        const goal = o.open ? Math.PI : 0;
        o.g.rotation.y += limit(goal - o.g.rotation.y, -dt * 14, dt * 14);
        if (reduced) o.g.rotation.y = goal;
        o.g.position.z = 0.263 + Math.sin(o.g.rotation.y) * 0.769;
        moving ||= Math.abs(goal - o.g.rotation.y) > 0.001;
      }
      return !!t || moving;
    },
  };
});
export default function PairMatch({
  finish = "plum",
  peek = 0.8,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "plum" | "pine" | "ocean";
  peek?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createPairMatch}
      settings={{ finish, peek, sound }}
      description="Pair Match. Match all pairs in as few turns as possible. Arrow keys move the ring. Space flips a tile. Home resets."
    />
  );
}
