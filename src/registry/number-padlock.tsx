"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupNumberPadlock = benchStage(
  7.45,
  10.21,
  -3.29,
  0.147,
  -0.28,
  (
    {
      group,
      box,
      disc,
      hit,
      stamp,
      enamel,
      ink,
      dark,
      steel,
      chrome,
      brass,
      ivory,
      n,
      change,
      click,
      feedback,
    },
    r,
    s,
  ) => {
    const lock = group(r, 0, -1.49);
    box(lock, 5.15, 3.56, 2.09, 0.29, enamel);
    box(lock, 4.92, 0.29, 2.13, 0.13, dark, 0, -1.69);
    box(lock, 4.36, 1.81, 0.21, 0.1, ink, 0, 0, 1.12);
    for (const x of [-1.54, 1.54]) disc(lock, 0.53, 0.22, ink, x, 1.78);
    const shackle = group(lock);
    disc(shackle, 0.34, 2.95, chrome, -1.54, 2.02);
    disc(shackle, 0.34, 1.82, chrome, 1.54, 2.585);
    s.add(
      shackle,
      new THREE.TorusGeometry(1.54, 0.34, 20, 48, Math.PI),
      chrome,
      0,
      3.495,
    );
    disc(shackle, 0.35, 0.12, ink, 1.54, 1.795);
    hit(shackle, 0, 3.59, 0, 4.03, 3.11, 1.22, "pull");
    const plaque = stamp(
      lock,
      2.38,
      0.48,
      0,
      1.293,
      1.06,
      "",
      "#211910",
      "#dea44f",
      "pull",
    );
    stamp(
      lock,
      2.67,
      0.24,
      0,
      -1.246,
      1.058,
      "SERIES   /   03",
      "#ffffff",
      "",
      "pull",
    );
    const keys = ["first", "second", "third"],
      pitch = Math.PI / 5;
    const wheels = keys.map((key, i) => {
      const wheel = group(lock, (i - 1) * 1.26, 0, 0.79);
      disc(wheel, 0.87, 1.12, dark).rotation.z = Math.PI / 2;
      for (const dir of [-1, 1])
        disc(wheel, 0.895, 0.057, steel, dir * 0.535).rotation.z = 1.57;
      for (let j = 0; j < 10; j++) {
        const panel = group(wheel);
        panel.rotation.x = -j * pitch;
        box(panel, 0.97, 0.517, 0.12, 0.037, ivory, 0, 0, 0.904);
        stamp(panel, 0.92, 0.49, 0, 0, 0.971, String(j), "#181614");
      }
      hit(lock, (i - 1) * 1.26, 0, 1.18, 1.21, 1.87, 1.19, key);
      wheel.rotation.x = n(key) * pitch;
      return wheel;
    });
    const marker = box(lock, 0.62, 0.075, 0.083, 0.019, brass, 0, -0.94, 1.156);
    let active = 0,
      from = 0,
      open = false,
      shake = 0,
      pull = 0;
    function check() {
      let actual = keys.map(n).join("");
      if (open || actual === String(n("code")).padStart(3, "0")) {
        open = !open;
        click("wood");
        feedback.say(open ? "Unlocked" : "Locked");
      } else {
        shake = 0.24;
        feedback.say("Check the numbers");
        click();
      }
    }
    function turn(d: number) {
      if (open) return;
      const key = keys[active];
      const digit = ((Math.round(d) % 10) + 10) % 10;
      if (n(key) !== digit) {
        change(key, digit, 0, 9);
        click();
        feedback.say(key + " " + digit);
      }
    }
    return {
      press(e) {
        if (e.part !== "pull") {
          active = keys.indexOf(e.part);
          from = n(e.part);
        }
      },
      drag(e) {
        if (e.part === "pull") pull = THREE.MathUtils.clamp(e.dy, 0, 0.18);
        else turn(from - e.dy * 1.8);
      },
      release(e, c) {
        pull = 0;
        if (c) return;
        if (e.part === "pull") check();
        else if (!e.moved) turn(from + 1);
      },
      key(k) {
        if (k === " " || k === "Enter") check();
        else if (k === "Home") {
          open = false;
          s.set({ first: 0, second: 0, third: 0 });
        } else if (k === "ArrowLeft" || k === "ArrowRight")
          active = (active + (k === "ArrowLeft" ? 2 : 1)) % 3;
        else turn(n(keys[active]) + (k === "ArrowUp" ? 1 : -1));
      },
      draw(dt, _e, reduced) {
        shake = Math.max(0, shake - dt);
        lock.position.x = reduced ? 0 : Math.sin(shake * 88) * shake * 0.52;
        const target = open ? 0.83 : pull;
        shackle.position.y = reduced
          ? target
          : THREE.MathUtils.damp(shackle.position.y, target, 17, dt);
        marker.position.x = (active - 1) * 1.26;
        plaque.print(
          open ? "OPEN" : "N° " + String(n("code")).padStart(3, "0"),
        );
        let moving = false;
        wheels.forEach((w, i) => {
          const d = n(keys[i]) * pitch - w.rotation.x;
          const arc = Math.atan2(Math.sin(d), Math.cos(d));
          w.rotation.x += arc * (reduced ? 1 : 1 - Math.exp(-dt * 24));
          moving ||= Math.abs(arc) > 0.001;
        });
        return (
          moving || shake > 0 || Math.abs(target - shackle.position.y) > 0.001
        );
      },
    };
  },
);

export default function NumberPadlock({
  finish = "marine",
  code = 314,
  first = 2,
  second = 1,
  third = 5,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "mustard" | "oxblood";
  code?: number;
  first?: number;
  second?: number;
  third?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupNumberPadlock}
      settings={{ finish, code, first, second, third, sound }}
      description="Number Padlock. Swipe each wheel or tap to increment. Left and Right select a wheel. Up and Down change its digit. Space opens and closes. Home resets."
    />
  );
}
