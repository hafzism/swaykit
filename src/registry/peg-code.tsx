"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit } from "../lib/toy-shop";
const createPegCode = toyStage(7.92, 10.48, 0.403, 0.17, -0.077, (s, kit) => {
  const { ink, chrome, white, finish, values: v } = s;
  const {
    root,
    point,
    tint,
    cream,
    red,
    blue,
    green,
    sun,
    brass,
    puck,
    rim,
    orb,
    plaque,
    panel,
    board,
    hit,
  } = kit;
  board(6.62, 10.241, finish(0x25292d));
  const colors = [red, green, sun, blue, finish(0xcd4aab), cream];
  const show = panel(root, 5.31, 0.654, 0, 4.462, 0.114);
  const choices = colors.map((mat, i) => {
    const x = (i - 2.5) * 0.969;
    puck(root, 0.45, 0.137, chrome, x, -4.168, 0.143);
    return orb(root, 0.395, mat, x, -4.168, 0.262, "c" + i);
  });
  const marker = rim(root, 0.458, 0.043, sun, -2.42, -4.168, 0.343);
  const rows = Array.from({ length: 7 }, (_, i) => {
    const y = 3.47 - i * 1.01;
    plaque(root, 0.43, 0.478, -2.78, y, 0.051)(String(i + 1));
    return Array.from({ length: 4 }, (_, j) => {
      const x = j * 0.961 - 2;
      puck(root, 0.381, 0.047, ink, x, y, 0.057);
      rim(root, 0.385, 0.025, tint, x, y, 0.071);
      puck(
        root,
        0.128,
        0.045,
        ink,
        2.021 + (j % 2) * 0.382,
        y + 0.184 - 0.353 * Math.floor(j / 2),
        0.077,
      );
      return {
        peg: orb(root, 0.354, cream, x, y, 0.221),
        light: orb(
          root,
          0.116,
          brass,
          2.021 + (j % 2) * 0.382,
          y + 0.184 - 0.353 * Math.floor(j / 2),
          0.114,
        ),
      };
    });
  });
  const answer = Array.from({ length: 4 }, (_, i) =>
    puck(root, 0.209, 0.122, ink, (i - 1.5) * 0.582, -3.345, 0.118),
  );
  const secret: number[] = [],
    guess: number[] = [];
  let turn = 0,
    done = false,
    focus = 0,
    pulse = 0,
    old = false;
  function reset() {
    old = !!v.repeats;
    secret.length = guess.length = turn = 0;
    done = false;
    while (secret.length < 4) {
      const n = Math.floor(Math.random() * 6);
      if (old || !secret.includes(n)) secret.push(n);
    }
    for (const row of rows)
      for (const o of row) o.light.visible = o.peg.visible = false;
    for (const p of answer) p.material = ink;
    show("PICK FOUR");
  }
  function choose(i: number) {
    if (done) {
      reset();
      return;
    }
    focus = i;
    pulse = 0.193;
    hit(366);
    const p = rows[turn][guess.length].peg;
    p.visible = true;
    p.material = colors[i];
    guess.push(i);
    if (guess.length !== 4) return;
    const exact = guess.filter((n, i) => n === secret[i]).length;
    const total = colors.reduce(
      (n, _, i) =>
        n +
        Math.min(
          guess.filter((k) => k === i).length,
          secret.filter((k) => k === i).length,
        ),
      0,
    );
    rows[turn].forEach(({ light }, i) => {
      light.visible = i < total;
      light.material = i < exact ? sun : white;
    });
    turn++;
    done = exact === 4 || turn === 7;
    if (done) {
      show(exact === 4 ? "FOUND  /  " + turn : "CODE BELOW");
      answer.forEach((p, j) => (p.material = colors[secret[j]]));
    } else show(exact + " EXACT   " + (total - exact) + " NEAR");
    guess.length = 0;
  }
  function undo() {
    if (guess.length && !done) {
      guess.pop();
      rows[turn][guess.length].peg.visible = false;
    }
  }
  reset();
  return {
    reset,
    sync() {
      if (old !== !!v.repeats) reset();
    },
    press(e) {
      if (e.part.startsWith("c")) choose(Number(e.part.slice(1)));
      else if (point(e).y < -3.549)
        choose(limit(Math.round(point(e).x / 0.969 + 2.5), 0, 5));
      else undo();
    },
    key(k) {
      if (k === "ArrowDown") undo();
      else if (k === "ArrowRight" || k === "ArrowLeft")
        focus = (focus + (k === "ArrowRight" ? 1 : 5)) % 6;
      else choose(focus);
    },
    draw(dt) {
      pulse = Math.max(0, pulse - dt);
      marker.position.x = choices[focus].position.x;
      choices.forEach(
        (o, i) =>
          (o.position.z =
            0.276 -
            (i === focus ? 0.22 * Math.sin((pulse / 0.193) * Math.PI) : 0)),
      );
      return pulse > 0;
    },
  };
});
export default function PegCode({
  finish = "pine",
  repeats = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "pine" | "graphite" | "plum";
  repeats?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createPegCode}
      settings={{ finish, repeats, sound }}
      description="Peg Code. Pick four colours from the six buttons. Gold is exact, white is misplaced. Left and right select. Space inserts, down deletes. Home resets."
    />
  );
}
