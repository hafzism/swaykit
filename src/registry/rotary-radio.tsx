"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupRotaryRadio = benchStage(
  9.6,
  7.73,
  -2.6,
  0.16,
  -0.3,
  (
    {
      group,
      box,
      disc,
      face,
      ball,
      knob,
      v,
      n,
      change,
      hit,
      stamp,
      base,
      brass,
      enamel,
      steel,
      ink,
      dark,
      chrome,
      ivory,
      orange,
      click,
    },
    r,
    s,
  ) => {
    base(r, 7.46, 4.13, 2.04, -0.28);
    box(r, 7.12, 3.79, 0.29, 0.145, ink, 0, -0.28, 1);
    for (const i of [-1, 1]) {
      face(r, 0.16, 0.14, steel, 3.73 * i, 0.86, 0).rotation.y = Math.PI / 2;
      box(r, 0.13, 1.29, 0.24, 0.05, steel, 3.77 * i, 1.49, 0);
    }
    box(r, 7.69, 0.32, 0.39, 0.14, dark, 0, 2.11);
    const mast = group(r, -2.69, 1.76, -0.5);
    mast.rotation.z = 0.66;
    disc(mast, 0.143, 0.26, brass);
    disc(mast, 0.056, 0.95, chrome, 0, 0.51);
    const tip = group(mast);
    disc(tip, 0.039, 1.24, steel, 0, 0.62);
    ball(tip, 0.109, ink, 0, 1.25, 0);
    hit(mast, 0, 1.12, 0, 0.91, 2.38, 1.0, "mast");
    const grill = group(r, -1.65, -0.28, 1.18);
    face(grill, 1.58, 0.1, ink);
    face(grill, 1.49, 0.1, dark, 0, 0, 0.03);
    face(grill, 0.71, 0.1, ink, 0, 0, 0.06);
    for (let i = -9; i <= 9; i++)
      box(
        grill,
        Math.sqrt(1.64 ** 2 - (0.17 * i) ** 2) * 2,
        0.072,
        0.16,
        0.03,
        enamel,
        0,
        0.17 * i,
        0.14,
      );
    hit(grill, 0, 0, 0, 3.38, 3.41, 0.52, "power");
    const panel = group(r, 1.61, -0.28, 1.16);
    box(panel, 3.25, 1.39, 0.11, 0.05, brass, 0, 0.96);
    box(panel, 3.13, 1.29, 0.12, 0.05, ink, 0, 0.96, 0.034);
    const lcd = group(panel, 0, 0.96, 0.106);
    for (let i = 0; i <= 40; i++)
      box(
        lcd,
        0.019,
        i % 5 ? 0.11 : 0.24,
        0.021,
        0,
        ivory,
        -1.42 + i * 0.071,
        -0.37,
      );
    const cursor = box(lcd, 0.038, 0.52, 0.02, 0, orange, 0, -0.3, 0.021);
    const label = stamp(lcd, 2.49, 0.45, 0, 0.26, 0.014, "", "#f9c883");
    hit(panel, 0, 0.97, 0.08, 3.33, 1.33, 0.28, "tune");
    const channels = [92.4, 98.6, 104.2];
    const keys = channels.map((f, i) => {
      const k = group(panel, (i - 1) * 1.06, -0.11);
      box(k, 0.96, 0.48, 0.28, 0.06, ivory, 0, 0, 0, "key" + i);
      stamp(k, 0.85, 0.25, 0, 0, 0.143, String(f), "#181613");
      return k;
    });
    const dial = knob(panel, 0.576, 0.87, -1.05, 0.07, "tune", enamel);
    const toggle = knob(panel, 0.382, -0.99, -0.98, 0.07, "power", steel);
    stamp(panel, 1.05, 0.17, -0.99, -1.54, 0.047, "ON / OFF");
    const level = Array.from({ length: 5 }, (_, i) =>
      box(
        panel,
        0.063,
        0.093 + 0.066 * i,
        0.07,
        0.01,
        orange,
        -0.34 + 0.091 * i,
        -1.14 + 0.033 * i,
        0.04,
      ),
    );
    let from = 0;
    function seek(d: number) {
      const sorted = d > 0 ? channels : [...channels].reverse();
      s.set({
        frequency:
          sorted.find((f) => d * (f - n("frequency")) > 0) ?? sorted[0],
      });
      click();
    }
    function power() {
      s.set({ power: !v.power });
      click("wood");
    }
    return {
      press() {
        from = n("frequency");
      },
      drag(e) {
        if (e.part === "tune")
          change("frequency", from + 6.7 * (e.dx + e.dy), 88, 108, 0.1);
      },
      release(e, c) {
        if (c || e.moved) return;
        if (e.part === "mast") {
          s.set({ aerial: !v.aerial });
          click();
        } else if (e.part === "power") power();
        else if (e.part === "tune") seek(1);
        else {
          s.set({ frequency: channels[Number(e.part.slice(3))], power: true });
          click();
        }
      },
      key(k) {
        if (k === " " || k === "Enter") power();
        else if (k === "Home") s.set({ aerial: !v.aerial });
        else if (k === "ArrowLeft" || k === "ArrowRight")
          seek(k === "ArrowLeft" ? -1 : 1);
        else
          change(
            "frequency",
            n("frequency") + (k === "ArrowDown" ? -0.1 : 0.1),
            88,
            108,
            0.1,
          );
      },
      draw(dt, e, reduced) {
        const f = n("frequency"),
          on = !!v.power;
        lcd.visible = on;
        cursor.position.x = (f - 98) * 0.142;
        label.print("FM  " + f.toFixed(1) + " MHz");
        dial.rotation.z = (98 - f) * 0.32;
        toggle.rotation.z = on ? -1.05 : 1.05;
        const dist = Math.min(...channels.map((x) => Math.abs(f - x)));
        level.forEach(
          (bar, i) => (bar.visible = on && i < (v.aerial ? 5 : 2) - dist * 4),
        );
        keys.forEach(
          (k, i) =>
            (k.position.z =
              e?.part === "key" + i ? 0.01 : channels[i] === f ? 0.088 : 0.16),
        );
        const target = v.aerial ? 0.97 : -0.19;
        tip.position.y = reduced
          ? target
          : THREE.MathUtils.damp(tip.position.y, target, 14, dt);
        return Math.abs(tip.position.y - target) > 0.001;
      },
    };
  },
);

export default function RotaryRadio({
  finish = "saffron",
  frequency = 98.6,
  power = true,
  aerial = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "juniper" | "rose";
  frequency?: number;
  power?: boolean;
  aerial?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupRotaryRadio}
      settings={{ finish, frequency, power, aerial, sound }}
      description="Rotary Radio. Drag to tune or use Up and Down. Left and Right seek presets. Space switches power. Tap the antenna to change reception."
    />
  );
}
