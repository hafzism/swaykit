"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupTypewriter = benchStage(
  9.8,
  8.8,
  -3.78,
  0.52,
  -0.16,
  (
    {
      v,
      chrome,
      ink,
      rubber,
      white,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      face,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    r.position.y = -0.47;
    base(r, 7.62, 1, 5.95, -1.32);
    box(r, 7.64, 1.39, 2.37, 0.32, enamel, 0, -0.16, -1.87);
    box(r, 6.98, 0.37, 3.64, 0.11, rubber, 0, -0.84, 1.04);
    for (const d of [-1, 1])
      box(r, 0.43, 0.96, 3.98, 0.14, enamel, d * 3.57, -0.47, 1.04);
    const carriage = group(r, 0, 0.81, -1.86);
    disc(carriage, 0.51, 7.52, dark).rotation.z = 1.57;
    for (const d of [-1, 1]) {
      disc(carriage, 0.41, 0.39, steel, d * 3.89).rotation.z = 1.57;
      disc(carriage, 0.53, 0.22, ink, d * 4.04).rotation.z = 1.57;
    }
    box(carriage, 0.19, 1.22, 0.21, 0.05, steel, -3.49, 0.56, 0.4);
    box(carriage, 0.93, 0.3, 0.35, 0.13, ink, -3.78, 1.16, 0.35);
    hit(carriage, -3.66, 0.68, 0.33, 1.55, 2.65, 1.35, "return");
    const paper = group(carriage, 0, 1.48, 0.47);
    paper.rotation.x = -0.44;
    box(paper, 5.59, 3.18, 0.065, 0.02, white, 0, 0, 0, "colour");
    const a = s.artwork(700, 400),
      c = a.ctx;
    s.plane(paper, 5.59, 3.18, a.mat, 0, 0, 0.04, "colour");
    box(r, 6.64, 0.11, 0.13, 0.049, chrome, 0, 0.73, -0.95);
    stamp(r, 1.96, 0.32, 0, 0.22, -0.67, "STUDIO  26");
    const keycaps = new Map<string, THREE.Group>();
    const bakelite = s.finish(0x1a1514, 0.08, 0.59);
    function makeKey(key: string, x: number, y: number, z: number) {
      const g = group(r, x, y, z);
      g.rotation.x = -0.89;
      keycaps.set(key, g);
      if (key === " ") {
        box(g, 3.53, 0.47, 0.31, 0.13, ivory, 0, 0, 0, key);
      } else {
        face(g, 0.303, 0.17, brass, 0, 0, 0, key);
        face(g, 0.268, 0.2, bakelite, 0, 0, 0.02, key);
        stamp(g, 0.39, 0.414, 0, 0, 0.131, key === "Backspace" ? "←" : key);
      }
      hit(g, 0, 0, 0, key === " " ? 3.54 : 0.65, 0.76, 0.4, key);
    }
    for (const [i, row] of ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].entries()) {
      for (const [j, key] of [...row].entries())
        makeKey(
          key,
          (j - (row.length - 1) * 0.5) * 0.66,
          -0.04 - i * 0.18,
          -0.19 + i * 0.83,
        );
    }
    makeKey("Backspace", 2.73, -0.4, 1.49);
    makeKey(" ", 0, -0.53, 2.4);
    let text = "HELLO\nFROM THE\nSTUDIO",
      prev = "",
      active = "",
      pulse = 0;
    function type(k: string) {
      if (k === "Home") text = "";
      else if (k === "Backspace") text = text.slice(0, -1);
      else {
        const row = text.slice(text.lastIndexOf("\n") + 1);
        if (k === "Enter" || k === "return" || row.length === 16) text += "\n";
        if (k.length === 1) text += k;
      }
      text = text.split("\n").slice(-4).join("\n");
      active = k;
      pulse = 0.13;
      click(k === "return" || k === "Enter" ? "bell" : "wood");
    }
    function colour() {
      s.set({
        ribbon:
          v.ribbon === "red" ? "blue" : v.ribbon === "blue" ? "black" : "red",
      });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (/^[a-z0-9.,!?]$/i.test(e.key) || e.key === "Backspace") {
        e.preventDefault();
        type(e.key === "Backspace" ? "Backspace" : e.key.toUpperCase());
        s.redraw();
      }
    };
    s.renderer.domElement.addEventListener("keydown", onKey);
    return {
      press(e) {
        if (e.part === "colour") colour();
        else type(e.part);
      },
      key(k) {
        if (k === "ArrowUp") colour();
        else if (k === "ArrowLeft") type("Backspace");
        else if (k === "ArrowRight" || k === "ArrowDown") type(" ");
        else type(k);
      },
      dispose() {
        s.renderer.domElement.removeEventListener("keydown", onKey);
      },
      draw(dt, held) {
        pulse = Math.max(0, pulse - dt);
        for (const [k, g] of keycaps)
          g.position.y =
            (k === " "
              ? -0.53
              : g.position.z > 0.9
                ? -0.4
                : g.position.z > 0.2
                  ? -0.22
                  : -0.04) -
            (k === held?.part ? 0.161 : k === active ? pulse * 1.42 : 0);
        if (prev !== text + v.ribbon + v.paper) {
          prev = text + v.ribbon + v.paper;
          c.fillStyle =
            v.paper === "rose"
              ? "#ffe2d5"
              : v.paper === "mist"
                ? "#dcecf0"
                : "#fff8e5";
          c.fillRect(0, 0, 700, 400);
          c.fillStyle =
            v.ribbon === "red"
              ? "#a91f37"
              : v.ribbon === "blue"
                ? "#234778"
                : "#1e252c";
          c.font = "bold 58px monospace";
          const lines = text.split("\n");
          lines.forEach((line, i) =>
            c.fillText(line, 58, 336 - (lines.length - i - 1) * 79),
          );
          carriage.position.x = 0.41 - lines[lines.length - 1].length * 0.057;
          a.texture.needsUpdate = true;
        }
        return pulse > 0;
      },
    };
  },
);

export default function Typewriter({
  finish = "seafoam",
  ribbon = "black",
  paper = "cream",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "seafoam" | "vermilion" | "coal";
  ribbon?: "black" | "red" | "blue";
  paper?: "cream" | "rose" | "mist";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTypewriter}
      settings={{ finish, ribbon, paper, sound }}
      description="Typewriter. Tap the keys or type on a keyboard · Tap the return lever for a new line. Letters type, Backspace erases, Enter feeds paper and Home clears."
    />
  );
}
