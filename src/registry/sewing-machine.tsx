"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupSewingMachine = benchStage(
  9,
  6.6,
  -2.38,
  0.32,
  -0.28,
  (
    {
      v,
      n,
      box,
      hit,
      stamp,
      base,
      disc,
      steel,
      chrome,
      ink,
      ivory,
      group,
      click,
      enamel,
      face,
    },
    r,
    s,
  ) => {
    base(r, 6.45, 0.61, 2.71, -1.73, ivory);
    box(r, 1.82, 3.68, 2, 0.36, enamel, 1.93, 0.14);
    box(r, 5.7, 1.28, 2.04, 0.38, enamel, 0.03, 1.48);
    box(r, 1.4, 1.95, 2.06, 0.34, enamel, -2.14, 1.16);
    stamp(r, 2.5, 0.47, -0.47, 1.49, 1.03, "Atelier  12");
    for (let i = 0; i < 5; i++)
      box(r, 0.76, 0.046, 0.064, 0.022, ink, 1.92, -0.19 - 0.173 * i, 1);
    const spindle = group(r, 3, 1.54);
    disc(spindle, 0.79, 0.44, ivory, 0, 0, 0).rotation.z = 1.57;
    disc(spindle, 0.43, 0.45, chrome).rotation.z = 1.57;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      box(
        spindle,
        0.32,
        0.046,
        0.046,
        0.01,
        steel,
        0,
        Math.cos(a) * 0.786,
        Math.sin(a) * 0.786,
      );
    }
    hit(r, 3, 1.5, 0, 1.15, 2, 2.25, "wheel");
    const needle = group(r, -2.16, -0.68);
    disc(needle, 0.116, 1.6, chrome, 0, 0.46);
    disc(needle, 0.024, 0.54, steel, 0, -0.551);
    box(r, 0.46, 0.1, 0.32, 0.039, chrome, -2.16, -1.298, 0.17);
    const thread = s.finish(0xe72040);
    disc(r, 0.071, 0.89, chrome, 1.26, 2.49);
    disc(r, 0.344, 0.58, thread, 1.26, 2.44);
    for (const h of [2.184, 2.74]) disc(r, 0.408, 0.064, ivory, 1.26, h);
    hit(r, 1.26, 2.61, 0, 1, 0.95, 1, "reel");
    s.line(
      r,
      [
        [1.22, 2.53, 0.31],
        [-2.13, 2.34, 0.48],
        [-2.13, 2.12, 1],
        [-2.13, 0.31, 1.06],
        [-2.16, -0.12, 0.13],
      ],
      0.022,
      thread,
    );
    face(r, 0.44, 0.24, ivory, 1.94, 0.78, 1);
    const dial = group(r, 1.94, 0.78, 1.14);
    box(dial, 0.07, 0.22, 0.02, 0, thread, 0, 0.27);
    const cloth = group(r, -2.16, -1.39, 0.37);
    box(cloth, 1.77, 0.034, 3.9, 0.01, s.finish(0x172752));
    const stitches = Array.from({ length: 12 }, () =>
      box(cloth, 0.3, 0.02, 0.023, 0.005, thread),
    );
    hit(r, 0, 0.04, 0, 6, 4.3, 2.11, "sew");
    const colors = ["red", "blue", "yellow"];
    let a = 0,
      lever = 0,
      remaining = 0,
      stitch = 0;
    function next() {
      s.set({ thread: colors[(colors.indexOf(String(v.thread)) + 1) % 3] });
    }
    return {
      press() {
        lever = a;
      },
      drag(e) {
        if (e.part === "wheel") a = lever - e.dy * 4;
      },
      release(e, c) {
        if (!c && e.part === "reel") next();
        else if (!c && !e.moved && e.age < 0.15) remaining = 0.52;
      },
      key(k) {
        if (k === "Enter") next();
        else if (k === " ") remaining = 1;
        else a += k === "ArrowLeft" ? -1 : 1;
      },
      draw(dt, e) {
        if (e?.part === "sew" || remaining > 0) a += dt * 21;
        remaining -= dt;
        thread.color.setHex(
          v.thread === "red"
            ? 0xee2540
            : v.thread === "blue"
              ? 0x188aff
              : 0xfaba00,
        );
        needle.position.y = -0.53 - 0.25 * Math.sin(a);
        spindle.rotation.x = a;
        dial.rotation.z = -n("pitch") * 0.57;
        if (Math.floor(a / 6.28) !== stitch) {
          stitch = Math.floor(a / 6.28);
          click();
        }
        stitches.forEach((m, i) => {
          const w = n("pitch") * 0.09;
          m.position.z = i * 0.165 - 0.33 + ((a / 6.28) % 1) * 0.165;
          m.rotation.y = (i % 2 ? 1 : -1) * Math.atan2(0.165, w);
          m.scale.x = Math.hypot(w, 0.165) / 0.3;
          m.position.y = 0.024;
        });
        return remaining > 0;
      },
    };
  },
);

export default function SewingMachine({
  finish = "seafoam",
  thread = "red",
  pitch = 4,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "seafoam" | "rose" | "coal";
  thread?: "red" | "blue" | "yellow";
  pitch?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupSewingMachine}
      settings={{ finish, thread, pitch, sound }}
      description="Sewing Machine. Hold the machine or Space to sew. Tap the reel or Enter to change thread. Swipe the wheel or use the arrow keys to advance."
    />
  );
}
