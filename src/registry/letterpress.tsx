"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";
import { posterArt } from "../lib/atelier-graphics";

const setupLetterpress = benchStage(
  9.2,
  7.5,
  -3.18,
  0.35,
  0.31,
  (
    {
      v,
      chrome,
      ink,
      rubber,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      ball,
      screw,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    base(r, 5.63, 0.55, 4.97, -2.24, dark);
    for (const sign of [-1, 1]) {
      disc(r, 0.181, 4.41, chrome, 2.11 * sign, 0.23, -0.42);
      disc(r, 0.33, 0.54, brass, 2.11 * sign, -1.6, -0.42);
      disc(r, 0.28, 0.4, brass, 2.11 * sign, 2.64, -0.42);
    }
    box(r, 5.11, 0.77, 1.62, 0.26, enamel, 0, 2.12, -0.42);
    stamp(r, 2.72, 0.34, 0, 2.16, 0.402, "ATELIER  04");
    const handle = group(r, 2.62, 2.17, -0.4);
    disc(handle, 0.4, 0.94, steel).rotation.z = Math.PI / 2;
    disc(handle, 0.08, 2.2, brass, 0.36, -0.99);
    ball(handle, 0.32, ink, 0.36, -2.19, 0);
    hit(handle, 0.38, -1.24, 0, 1.34, 3.19, 1.39, "pull");
    const block = group(r);
    disc(block, 0.36, 2.29, chrome, 0, 1.2, -0.4);
    box(block, 4.72, 0.51, 1.37, 0.15, enamel, 0, 0.21, -0.42);
    box(block, 2.72, 0.61, 3.42, 0.13, brass, 0, -0.19, 0.24);
    box(block, 2.54, 0.11, 3.33, 0.04, rubber, 0, -0.54, 0.24);
    for (const sign of [-1, 1]) screw(block, 1.93 * sign, 0.23, 0.27, 0.12);
    hit(block, 0, 0, 0, 5.01, 1.78, 3.94, "pull");
    const paper = group(r, 0, -1.88, 0.24);
    paper.rotation.x = -Math.PI / 2;
    box(paper, 2.61, 3.34, 0.09, 0.045, ivory, 0, 0, 0, "paper");
    const a = s.artwork(400, 500),
      photo = s.plane(paper, 2.49, 3.12, a.mat, 0, 0, 0.056, "paper");
    let start = 0,
      pressure = 0,
      target = 0,
      auto = false,
      printed = true,
      prior = "";
    const changePlate = () => {
      s.set({
        plate:
          v.plate === "solar" ? "peak" : v.plate === "peak" ? "leaf" : "solar",
      });
      printed = false;
    };
    const pull = () => {
      auto = true;
      target = 1;
    };
    return {
      press() {
        start = pressure;
        auto = false;
      },
      drag(e) {
        if (e.part === "pull")
          target = THREE.MathUtils.clamp(start - e.dy * 0.55, 0, 1);
      },
      release(e, cancel) {
        if (!cancel && !e.moved) {
          if (e.part === "pull") pull();
          else changePlate();
        } else {
          auto = target > 0.8;
          target = auto ? 1 : 0;
        }
      },
      key(k) {
        if (k === " ") pull();
        else if (k === "Enter")
          s.set({
            inkTone:
              v.inkTone === "navy"
                ? "red"
                : v.inkTone === "red"
                  ? "olive"
                  : "navy",
          });
        else changePlate();
      },
      draw(dt) {
        pressure = THREE.MathUtils.damp(pressure, target, 15, dt);
        if (pressure > 0.95) {
          if (!printed) click("wood");
          printed = true;
          if (auto) {
            target = 0;
            auto = false;
          }
        }
        if (target > 0.5 && pressure < 0.5) printed = false;
        const id = String(v.plate) + v.inkTone;
        if (id !== prior) {
          prior = id;
          posterArt(
            a.ctx,
            String(v.plate),
            v.inkTone === "red"
              ? "#bd3021"
              : v.inkTone === "olive"
                ? "#486733"
                : "#233956",
          );
          a.texture.needsUpdate = true;
        }
        photo.visible = printed;
        handle.rotation.x = -1.06 + pressure * 1.44;
        block.position.y = 0.58 - pressure * 1.76;
        paper.position.z =
          0.24 + (printed ? 1.68 : 0) * Math.max(0, 1 - pressure * 2);
        return Math.abs(pressure - target) > 0.002;
      },
    };
  },
);

export default function Letterpress({
  finish = "marine",
  plate = "solar",
  inkTone = "navy",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "oxblood" | "juniper";
  plate?: "solar" | "peak" | "leaf";
  inkTone?: "navy" | "red" | "olive";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLetterpress}
      settings={{ finish, plate, inkTone, sound }}
      description="Letterpress. Pull the handle to print · Tap the card to change the plate. Space prints, arrows switch plates and Enter changes ink."
    />
  );
}
