"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupThreadWinder = benchStage(
  9.1,
  6.3,
  -2.68,
  0.23,
  -0.24,
  (
    {
      v,
      n,
      change,
      chrome,
      ink,
      steel,
      brass,
      ivory,
      group,
      box,
      disc,
      hit,
      ring,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    base(r, 7.63, 0.57, 3.14, -1.97);
    const thread = s.finish(0xc42016, 0.04, 0.56),
      wood = s.finish(0xae6534, 0.05, 0.38);
    const spools = [-1, 1].map((sign) => {
      const x = sign * 1.91;
      disc(r, 0.93, 0.18, chrome, x, -1.61);
      disc(r, 0.13, 3.96, steel, x, 0.23);
      const spool = group(r, x, 0.07);
      for (const d of [-1, 1]) {
        disc(spool, 1.19, 0.24, wood, 0, d * 1.43);
        disc(spool, 1.08, 0.11, brass, 0, d * 1.56);
        disc(spool, 0.22, 0.13, ink, 0, d * 1.67);
        box(spool, 0.12, 0.055, 0.74, 0, ink, 0, d * 1.63, 0.64);
      }
      disc(spool, 0.37, 2.91, ivory);
      const yarn = group(spool);
      disc(yarn, 0.96, 2.54, thread);
      for (let i = 0; i < 37; i++)
        disc(yarn, 1, 0.063, thread, 0, (i - 18) * 0.069).rotation.z =
          i % 2 ? 0.027 : -0.027;
      hit(spool, 0, 0, 0, 2.8, 3.5, 2.59, sign < 0 ? "rewind" : "wind");
      return { spool, yarn };
    });

    const handle = group(r, 1.91, 2.11);
    box(handle, 1.21, 0.13, 0.33, 0.052, brass, 0.44);
    disc(handle, 0.18, 0.71, ink, 0.97, 0.26);
    hit(handle, 0.71, 0.22, 0, 1.53, 1.03, 1.12, "wind");
    const feed = box(r, 1, 0.058, 0.058, 0, thread);
    const guide = group(r);
    ring(guide, 0.11, 0.029, brass).rotation.y = 1.57;
    box(guide, 0.124, 0.16, 1.29, 0.04, brass, 0, 0, -0.75);
    disc(r, 0.074, 3.52, brass, 0, 0.06, -0.48);
    const counter = stamp(
      r,
      2.17,
      0.33,
      0,
      -1.92,
      1.595,
      "",
      "#f6edd9",
      "#26252b",
    );
    let amount = n("wound"),
      previous = amount,
      origin = 0,
      target = amount;
    function step(d: number) {
      change("wound", n("wound") + d, 0, 100);
    }
    return {
      press() {
        origin = amount;
        target = amount;
      },
      drag(e) {
        target = THREE.MathUtils.clamp(origin + e.dx * 22, 0, 100);
        change("wound", target, 0, 100);
      },
      release(e, cancel) {
        if (!cancel && !e.moved && e.age < 0.25)
          step(e.part === "wind" ? 10 : -10);
      },
      key(k) {
        if (k === "Home") s.set({ wound: 0 });
        else step(k === "ArrowLeft" ? -5 : k === " " ? 10 : 5);
      },
      draw(dt, held, reduced) {
        if (held && !held.moved && held.age > 0.22) {
          target = THREE.MathUtils.clamp(
            target + dt * (held.part === "wind" ? 28 : -28),
            0,
            100,
          );
          if (Math.round(target) !== n("wound"))
            change("wound", target, 0, 100);
        }
        amount = reduced
          ? n("wound")
          : THREE.MathUtils.damp(amount, n("wound"), 13, dt);
        const t = THREE.MathUtils.clamp(amount / 100, 0, 1),
          dy = 1.1 * Math.sin(t * 25);
        thread.color.setHex(
          v.yarn === "golden"
            ? 0xf4b42e
            : v.yarn === "cobalt"
              ? 0x174ecf
              : 0xe94b39,
        );
        const left = Math.sqrt(1.15 - t),
          right = Math.sqrt(0.15 + t);
        if (Math.floor(amount / 10) !== Math.floor(previous / 10)) click();
        previous = amount;
        spools.forEach(({ spool, yarn }, i) => {
          const radius = i ? right : left;
          yarn.scale.set(radius, 1, radius);
          spool.rotation.y = (i ? 1 : -1) * radius * 55;
        });
        handle.rotation.y = spools[1].spool.rotation.y;
        const yaw = Math.atan2(left - right, 3.82);
        feed.scale.x = Math.hypot(3.82, left - right);
        feed.rotation.y = yaw;
        feed.position.set(0, dy, (left + right) / 2);
        guide.position.copy(feed.position);
        counter.print(Math.round(amount) + " %");
        return Math.abs(amount - n("wound")) > 0.05;
      },
    };
  },
);

export default function ThreadWinder({
  finish = "seafoam",
  wound = 37,
  yarn = "coral",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "seafoam" | "oxblood" | "marine";
  wound?: number;
  yarn?: "coral" | "golden" | "cobalt";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupThreadWinder}
      settings={{ finish, wound, yarn, sound }}
      description="Thread Winder. Hold the handle to transfer yarn · Tap the left spool to rewind. Arrows transfer yarn, Space winds ten turns and Home rewinds."
    />
  );
}
