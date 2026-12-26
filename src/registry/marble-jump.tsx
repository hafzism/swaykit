"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage } from "../lib/toy-shop";
import { toyGrid } from "../lib/toy-grid";
const createMarbleJump = toyStage(9.6, 9.1, 0.508, 0.119, -0.055, (s, kit) => {
  const { ink, values: v } = s;
  const {
    root,
    tint,
    cream,
    green,
    sun,
    brass,
    puck,
    rim,
    orb,
    panel,
    shade,
    hit,
  } = kit;
  puck(root, 4.28, 0.647, tint, 0, 0, -0.321, "base");
  rim(root, 4.087, 0.107, brass);
  rim(root, 3.97, 0.027, cream);
  shade(11, 6, -2.161);
  const grid = toyGrid(s, root, 7, 7, 1, select, 0.55);
  const show = panel(root, 2.726, 0.493, 0, -3.823, 0.133);
  let selected = -1,
    age = 1;
  const places = Array.from({ length: 49 }, (_, i) => {
    const [x, y] = grid.at(i),
      active = Math.min(Math.abs(x), Math.abs(y)) <= 1;
    if (active) {
      puck(root, 0.393, 0.042, ink, x, y);
      rim(root, 0.393, 0.027, brass, x, y, 0.025);
    }
    return {
      x,
      y,
      active,
      full: active && i !== 24,
      bead: orb(root, 0.349, i % 4 ? cream : sun, x, y, 0.208),
      spot: puck(root, 0.253, 0.025, green, x, y, 0.039),
    };
  });
  function legal(a: number, b: number) {
    if (a < 0 || !places[a].full || !places[b].active || places[b].full)
      return false;
    const { x, y } = places[a],
      to = places[b];
    return (
      ((x === to.x && Math.abs(y - to.y) === 2) ||
        (y === to.y && Math.abs(x - to.x) === 2)) &&
      places[(a + b) / 2].full
    );
  }
  function tally() {
    const count = places.filter((p) => p.full).length;
    show(
      count === 1
        ? "SOLVED"
        : places.some((_, a) => places.some((_, b) => legal(a, b)))
          ? count + " LEFT"
          : "END  " + count,
    );
  }
  function reset() {
    selected = -1;
    age = 1;
    places.forEach((p, i) => {
      p.full = p.active && i !== 24;
      p.bead.position.set(p.x, p.y, 0.21);
    });
    tally();
  }
  let from = 0,
    to = 0;
  function select(i: number) {
    if (age < 1) return;
    if (legal(selected, i)) {
      from = selected;
      to = i;
      age = 0;
      places[from].full = places[(from + to) / 2].full = false;
      places[to].full = true;
      selected = -1;
      hit(565);
      tally();
    } else if (places[i].full) {
      selected = selected === i ? -1 : i;
      hit(240);
    }
  }
  reset();
  return {
    ...grid,
    reset,
    draw(dt, e, reduced) {
      age = Math.min(1, age + dt * (reduced ? 100 : 3.5));
      places.forEach((p, i) => {
        const a = places[from],
          u = i === to ? 1 - age : 0;
        p.bead.visible = p.full;
        p.spot.visible = !!v.hints && legal(selected, i);
        p.bead.position.set(
          p.x + (a.x - p.x) * u,
          p.y + (a.y - p.y) * u,
          0.21 + (selected === i ? 0.36 : 0) + Math.sin(Math.PI * u) * 1.54,
        );
      });
      return age < 1;
    },
  };
});
export default function MarbleJump({
  finish = "pine",
  hints = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "pine" | "paprika" | "plum";
  hints?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createMarbleJump}
      settings={{ finish, hints, sound }}
      description="Marble Jump. Tap a marble and then a vacant hole two places away. Arrow keys focus, Space selects. Home resets."
    />
  );
}
