"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupBeamBalance = benchStage(
  10.45,
  7.39,
  -3.25,
  0.16,
  -0.21,
  (
    {
      box,
      base,
      group,
      disc,
      ring,
      face,
      hit,
      stamp,
      enamel,
      dark,
      brass,
      ivory,
      n,
      change,
      feedback,
    },
    r,
    s,
  ) => {
    base(r, 4.35, 0.45, 2.05, -2.88);
    disc(r, 0.22, 4.58, enamel, 0, -0.53, -0.193);
    for (const y of [-2.54, -2.25, 1, 1.36])
      disc(r, 0.41, 0.16, brass, 0, y, -0.193);
    face(r, 0.94, 0.26, brass, 0, 1.57);
    face(r, 0.85, 0.21, ivory, 0, 1.57, 0.13);
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.19;
      box(
        r,
        0.035,
        0.121,
        0.035,
        0,
        dark,
        0.717 * Math.sin(a),
        1.57 + 0.717 * Math.cos(a),
        0.251,
      ).rotation.z = -a;
    }
    const lever = group(r, 0, 1.57, 0.28);
    box(lever, 6.74, 0.17, 0.22, 0.05, brass);
    box(lever, 0.06, 0.65, 0.07, 0.014, enamel, 0, 0.32);
    face(lever, 0.17, 0.17, dark);
    hit(r, 0, 1.55, 0, 2.2, 2.3, 1.4, "reset");
    const pans = [-1, 1].map((sign) => {
      const limb = group(lever, sign * 3.16);
      ring(limb, 0.14, 0.037, brass);
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3;
        s.line(
          limb,
          [
            [0, 0, 0],
            [1.36 * Math.sin(a), -3.14, 1.36 * Math.cos(a)],
          ],
          0.03,
          dark,
        );
      }
      disc(limb, 1.47, 0.123, enamel, 0, -3.22);
      ring(limb, 1.42, 0.068, brass, 0, -3.145).rotation.x = Math.PI / 2;
      const weights = Array.from({ length: 4 }, (_, i) =>
        disc(limb, 0.65 - i * 0.055, 0.29, brass, 0, -2.998 + i * 0.31),
      );
      hit(limb, 0, -2.38, 0, 3.2, 3.4, 3.11, sign === -1 ? "left" : "right");
      return { limb, weights };
    });
    const label = stamp(r, 2.29, 0.31, 0, -2.88, 1.04, "");
    let omega = 0;
    function load(k: string, d = 1) {
      if (k === "reset") s.set({ right: 0, left: 0 });
      else change(k, d > 0 && n(k) >= 4 ? 0 : n(k) + d, 0, 4);
      feedback.say("Left " + n("left") + ", right " + n("right"));
    }
    return {
      release(e, c) {
        if (!c) load(e.part, e.dy < -0.38 ? -1 : 1);
      },
      key(k) {
        if (k === "ArrowRight" || k === "ArrowDown")
          load("right", k === "ArrowDown" ? -1 : 1);
        else if (k === "ArrowLeft" || k === "ArrowUp")
          load("left", k === "ArrowUp" ? -1 : 1);
        else load("reset");
      },
      draw(dt, _e, reduced) {
        const diff = n("left") - n("right"),
          target = diff * 0.064;
        omega += (target - lever.rotation.z) * dt * 50;
        omega *= Math.exp(-4 * dt);
        lever.rotation.z = reduced ? target : lever.rotation.z + omega * dt;
        pans.forEach(({ limb, weights }, i) => {
          limb.rotation.z = -lever.rotation.z;
          weights.forEach((w, j) => (w.visible = j < n(i ? "right" : "left")));
        });
        label.print(n("left") + " g  /  " + n("right") + " g");
        return (
          !reduced &&
          (Math.abs(omega) > 0.001 ||
            Math.abs(target - lever.rotation.z) > 0.0005)
        );
      },
    };
  },
);

export default function BeamBalance({
  finish = "juniper",
  left = 2,
  right = 3,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "oxblood" | "marine";
  left?: number;
  right?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupBeamBalance}
      settings={{ finish, left, right }}
      description="Beam Balance. Tap the pans to add weights or swipe down to remove one. Left and right add a weight. Down removes from the right and up from the left. Space resets."
    />
  );
}
