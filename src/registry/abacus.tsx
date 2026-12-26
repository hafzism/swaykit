"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupAbacus = benchStage(
  9.3,
  6.8,
  -2.84,
  0.12,
  -0.17,
  (
    {
      v,
      n,
      brass,
      ivory,
      enamel,
      group,
      box,
      disc,
      hit,
      face,
      ring,
      ball,
      screw,
      stamp,
      click,
    },
    r,
    s,
  ) => {
    const frame = s.finish(0x693619, 0.12, 0.48);
    for (const d of [-1, 1]) {
      box(r, 0.62, 5.44, 1.04, 0.16, enamel, d * 3.77, 0);
      box(r, 7.49, 0.64, 0.86, 0.14, frame, 0, d * 2.39);
      for (const k of [-1, 1]) screw(r, d * 3.74, 2.41 * k, 0.52, 0.124);
    }
    const bead = s.finish(0xcf7231, 0.08, 0.23);
    const rows = Array.from({ length: 4 }, (_, i) => {
      const y = 1.49 - i * 0.97;
      disc(r, 0.056, 7.11, brass, 0, y).rotation.z = Math.PI / 2;
      stamp(r, 0.54, 0.28, -3.76, y, 0.538, String(10 ** (3 - i)));
      const selector = face(r, 0.122, 0.031, brass, 3.75, y, 0.54);
      hit(r, 0, y, 0, 7.33, 0.97, 0.39, "row" + i);
      const beads = Array.from({ length: 9 }, (_, j) => {
        const g = group(r, 0, y);
        const m = j >= 5 ? ivory : bead;
        const token = ball(g, 0.406, m, 0, 0, 0);
        token.scale.x = 0.707;
        ring(g, 0.388, 0.018, brass).rotation.y = 1.57;
        hit(g, 0, 0, 0.23, 0.592, 0.94, 0.63, "b" + i + j);
        return g;
      });
      return { beads, selector };
    });
    box(r, 2.81, 0.73, 0.24, 0.071, brass, 0, 2.4, 0.37);
    const score = stamp(r, 2.6, 0.56, 0, 2.4, 0.51, "", "#fff6dc", "#1a2333");
    hit(r, 0, 2.4, 0.46, 3.32, 0.92, 0.56, "reset");
    let row = 0,
      ready = false;
    function value(i: number) {
      return Math.floor(n("amount") / 10 ** (3 - i)) % 10;
    }
    function setDigit(i: number, d: number) {
      const diff = THREE.MathUtils.clamp(d, 0, 9) - value(i);
      if (diff !== 0) {
        s.set({ amount: n("amount") + diff * 10 ** (3 - i) });
        click("wood");
      }
    }
    function choose(part: string, dir: number) {
      if (!part.startsWith("b")) return;
      const j = Number(part[2]);
      setDigit(row, dir > 0 ? j : j + 1);
    }
    return {
      press(e) {
        if (e.part !== "reset")
          row = Number(e.part.startsWith("row") ? e.part.slice(3) : e.part[1]);
      },
      drag(e) {
        if (e.part.startsWith("b")) choose(e.part, e.dx);
        else if (e.part.startsWith("row"))
          setDigit(row, Math.round(((e.x + 3.5) * 9) / 7));
      },
      release(e, cancel) {
        if (cancel || e.moved) return;
        if (e.part === "reset") s.set({ amount: 0 });
        else if (e.part.startsWith("b"))
          choose(e.part, Number(e.part[2]) < value(row) ? 1 : -1);
        else setDigit(row, Math.round(((e.x + 3.5) * 9) / 7));
      },
      key(k) {
        if (k === "Home") s.set({ amount: 0 });
        else if (k === "ArrowUp" || k === "ArrowDown")
          row = (row + (k === "ArrowUp" ? 3 : 1)) % 4;
        else setDigit(row, value(row) + (k === "ArrowLeft" ? -1 : 1));
      },
      draw(dt, _, reduced) {
        bead.color.setHex(
          v.beads === "jade"
            ? 0x126e58
            : v.beads === "cherry"
              ? 0xc33421
              : 0xe48423,
        );
        score.print(String(n("amount")).padStart(4, "0").split("").join(" "));
        let active = false;
        rows.forEach(({ beads, selector }, i) => {
          selector.visible = row === i;
          const digit = value(i);
          beads.forEach((g, j) => {
            const target = j * 0.607 + (j < digit ? -3.09 : -1.79);
            g.position.x =
              reduced || !ready
                ? target
                : THREE.MathUtils.damp(g.position.x, target, 23, dt);
            active ||= Math.abs(g.position.x - target) > 0.008;
          });
        });
        ready = true;
        return active;
      },
    };
  },
);

export default function Abacus({
  finish = "oxblood",
  amount = 2843,
  beads = "honey",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "oxblood" | "juniper" | "coal";
  amount?: number;
  beads?: "honey" | "jade" | "cherry";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupAbacus}
      settings={{ finish, amount, beads, sound }}
      description="Abacus. Slide a bead to count · Tap the number window to clear. Up and down choose a row, left and right change a digit, Home clears."
    />
  );
}
