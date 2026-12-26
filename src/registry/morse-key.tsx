"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupMorseKey = benchStage(
  9.61,
  7.21,
  -2.53,
  0.46,
  -0.42,
  (
    {
      group,
      box,
      disc,
      face,
      ball,
      hit,
      stamp,
      base,
      enamel,
      ink,
      dark,
      steel,
      brass,
      n,
      feedback,
      click,
    },
    r,
    s,
  ) => {
    base(r, 7.02, 0.71, 4.38, -1.21);
    box(r, 6.78, 0.12, 4.12, 0.06, dark, 0, -0.86);
    const screen = group(r, 0, 0.45, -1.46);
    screen.rotation.x = -0.17;
    box(screen, 6.49, 2.57, 0.91, 0.19, enamel);
    box(screen, 5.98, 1.99, 0.15, 0.07, brass, 0, 0.05, 0.45);
    box(screen, 5.78, 1.81, 0.14, 0.06, ink, 0, 0.05, 0.54);
    const output = stamp(screen, 5.25, 0.83, 0, 0.35, 0.62, "READY", "#e4fce0");
    const signal = stamp(screen, 4.77, 0.55, 0, -0.42, 0.62, "· —", "#ffbf46");
    hit(screen, 0, 0, 0, 6.55, 2.51, 1.4, "clear");
    for (const z of [0.29, 1.18]) {
      box(r, 0.52, 1.27, 0.42, 0.07, brass, -0.57, -0.24, z);
      face(r, 0.212, 0.123, steel, -0.57, 0.16, z + 0.27);
    }
    const pivot = group(r, -0.57, 0.16, 0.72);
    box(pivot, 4.31, 0.18, 0.43, 0.073, brass, 0.31);
    disc(pivot, 0.27, 0.38, ink, 2.28, 0.21);
    disc(pivot, 0.76, 0.37, ink, 2.28, 0.54);
    disc(pivot, 0.61, 0.034, brass, 2.28, 0.738);
    disc(pivot, 0.54, 0.036, dark, 2.28, 0.76);
    disc(pivot, 0.16, 0.44, steel, 1.93, -0.21);
    disc(r, 0.29, 0.34, brass, 1.36, -0.63, 0.72);
    disc(r, 0.234, 0.19, steel, 1.36, -0.4, 0.72);
    disc(r, 0.172, 0.64, steel, -1.93, -0.49, 0.72);
    for (let i = 0; i < 7; i++)
      disc(r, 0.272, 0.041, brass, -1.93, -0.71 + 0.085 * i, 0.72);
    const lamp = s.finish(0xe7991e, 0.1, 0.2);
    disc(r, 0.45, 0.27, brass, -2.81, -0.62, 1.17);
    ball(r, 0.34, lamp, -2.81, -0.39, 1.17);
    hit(r, 0, 0, 0.95, 6.97, 2.29, 2.47, "key");
    stamp(r, 2.55, 0.293, 0, -1.23, 2.21, "WIRE    /    08");
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const codes =
      ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.".split(
        " ",
      );
    let word = "",
      code = "",
      idle = 0,
      impulse = 0;
    function clear() {
      word = "";
      code = "";
      feedback.say("Cleared");
    }
    function send(dash: boolean) {
      code += dash ? "-" : ".";
      idle = 0;
      click();
      if (code.length >= 5) resolve();
    }
    function resolve() {
      word = (word + (alphabet[codes.indexOf(code)] ?? "?")).slice(-10);
      feedback.say(word);
      code = "";
    }
    return {
      press(e) {
        if (e.part === "key") click("wood");
      },
      release(e, c) {
        if (c) return;
        if (e.part === "clear") clear();
        else send(e.age * 1000 >= n("threshold"));
      },
      key(k) {
        if (k === "Home") clear();
        else {
          impulse = 0.108;
          send(k === "Enter" || k === "ArrowRight");
        }
      },
      draw(dt, e, reduced) {
        impulse -= dt;
        const down = e?.part === "key",
          active = down || impulse > 0;
        const goal = active ? -0.208 : 0.045;
        pivot.rotation.z = reduced
          ? goal
          : THREE.MathUtils.damp(pivot.rotation.z, goal, 42, dt);
        lamp.emissive.setHex(active ? 0xff9d0a : 0);
        if (!down && code) {
          idle += dt;
          if (idle * 1000 >= n("pause")) resolve();
        }
        signal.print(
          (code + (down ? (e.age * 1000 >= n("threshold") ? "-" : ".") : ""))
            .replace(/\./g, "·")
            .replace(/-/g, "—") || "· —",
        );
        output.print(word || "READY");
        return !!code || active || Math.abs(goal - pivot.rotation.z) > 0.001;
      },
    };
  },
);

export default function MorseKey({
  finish = "juniper",
  threshold = 260,
  pause = 750,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "coal" | "oxblood";
  threshold?: number;
  pause?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupMorseKey}
      settings={{ finish, threshold, pause, sound }}
      description="Morse Key. Tap for dot, hold for dash. Pause to add each letter. Space or Left for dot, Enter or Right for dash. Home clears the strip."
    />
  );
}
