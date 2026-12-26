"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupNixieClock = benchStage(
  10,
  5.6,
  -2.22,
  0.16,
  -0.21,
  (
    {
      v,
      n,
      chrome,
      ink,
      rubber,
      steel,
      brass,
      dark,
      group,
      box,
      disc,
      hit,
      face,
      ring,
      ball,
      stamp,
      knob,
      base,
      click,
    },
    r,
    s,
  ) => {
    base(r, 8.79, 1.14, 3, -1.39);
    box(r, 8.11, 0.094, 2.55, 0.041, brass, 0, -0.817);
    stamp(r, 1.91, 0.31, 0, -1.45, 1.523, "TUBE    /    04");
    hit(r, 0, -1.37, 0.12, 8.75, 1.38, 3.43, "clock");
    for (const d of [-1, 1]) {
      const knobGroup = knob(
        r,
        0.31,
        d * 3.41,
        -1.37,
        1.55,
        d < 0 ? "hours" : "minutes",
        brass,
      );
      knobGroup.rotation.z = d * 1.15;
    }
    const glow = s.finish(0xfe6f23, 0.14, 0.19);
    glow.emissive.setHex(0xff5411);
    const light = face(r, 0.113, 0.08, glow, 1.39, -1.45, 1.51);
    const colon = group(r, 0, 0.8, 0.26);
    for (const d of [-1, 1]) ball(colon, 0.116, glow, 0, 0.36 * d, 0);
    const glass = s.keep(
      new THREE.MeshStandardMaterial({
        color: 0xbae5ff,
        roughness: 0.18,
        metalness: 0.63,
        transparent: true,
        depthWrite: false,
        opacity: 0.18,
      }),
    );
    const tubes = [-3.04, -1.2, 1.2, 3.04].map((x) => {
      const tube = group(r, x, 0.71, 0);
      const tag = x < 0 ? "hours" : "minutes";
      disc(tube, 0.867, 0.34, ink, 0, -1.32);
      disc(tube, 0.815, 0.194, brass, 0, -1.09);
      disc(tube, 0.764, 0.146, rubber, 0, -0.945);
      for (const d of [-1, 1]) {
        disc(tube, 0.044, 2.38, brass, d * 0.556, 0.15, -0.044);
        disc(tube, 0.084, 0.24, chrome, d * 0.56, -0.789, -0.046);
      }
      disc(tube, 0.629, 0.097, dark, 0, 1.191);
      disc(tube, 0.215, 0.18, steel, 0, 1.314);
      s.add(
        tube,
        new THREE.CapsuleGeometry(0.783, 1.86, 10, 36),
        glass,
        0,
        0.12,
      );
      ring(tube, 0.761, 0.028, steel, 0, -0.941).rotation.x = 1.57;
      const a = s.artwork(268, 440),
        c = a.ctx;
      s.plane(tube, 1.401, 2.289, a.mat, 0, 0.12, 0.73);
      hit(tube, 0, 0.15, 0.12, 1.83, 3.11, 1.45, tag);
      let prev = "";
      function set(digit: string) {
        if (prev === digit) return;
        prev = digit;
        c.clearRect(0, 0, 268, 440);
        c.fillStyle = "#211813";
        c.beginPath();
        c.roundRect(2, 2, 264, 436, 50);
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = "#dc98572b";
        for (let i = -500; i < 800; i += 19) {
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i + 320, 441);
          c.stroke();
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i - 320, 441);
          c.stroke();
        }
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "bold 331px monospace";
        c.save();
        c.translate(132, 226);
        c.scale(1, 1.25);
        for (const [colour, size, blur] of [
          ["#af3409", 11, 33],
          ["#ff5813", 8, 14],
          ["#fff2ac", 3, 3],
        ] as const) {
          c.shadowBlur = blur;
          c.shadowColor = colour;
          c.strokeStyle = colour;
          c.lineWidth = size;
          c.strokeText(digit, 0, 0, 224);
        }
        c.restore();
        a.texture.needsUpdate = true;
      }
      return set;
    });
    const clock = () => n("hours") * 60 + n("minutes");
    let started = performance.now(),
      previous = clock(),
      running = v.running,
      begin = 0;
    function now() {
      return (
        (clock() +
          (v.running ? Math.floor((performance.now() - started) / 60000) : 0)) %
        1440
      );
    }
    function set(value: number, go = v.running) {
      const m = ((value % 1440) + 1440) % 1440;
      previous = m;
      started = performance.now();
      running = go;
      s.set({ hours: Math.floor(m / 60), minutes: m % 60, running: go });
    }
    function pause() {
      click();
      set(now(), !v.running);
    }
    let timer = 0;
    return {
      press() {
        begin = now();
      },
      drag(e) {
        if (e.part !== "clock")
          set(begin + Math.round(e.dy * 2) * (e.part === "minutes" ? 1 : 60));
      },
      release(e, cancel) {
        if (!cancel && !e.moved) {
          if (e.part === "clock") pause();
          else set(now() + (e.part === "hours" ? 60 : 1));
        }
      },
      key(k) {
        if (k === " " || k === "Enter") pause();
        else
          set(
            now() +
              (k === "ArrowLeft"
                ? -1
                : k === "ArrowRight"
                  ? 1
                  : k === "ArrowUp"
                    ? 60
                    : -60),
          );
      },
      draw(_, held, reduced) {
        if (previous !== clock() || running !== v.running) {
          previous = clock();
          running = v.running;
          started = performance.now();
        }
        const t = now();
        const str =
          String(Math.floor(t / 60)).padStart(2, "0") +
          String(t % 60).padStart(2, "0");
        tubes.forEach((paint, i) => paint(str[i]));
        const tick = performance.now() - started;
        colon.visible =
          reduced || !v.running || Math.floor(tick / 500) % 2 === 0;
        light.visible = Boolean(v.running);
        glow.emissiveIntensity = held ? 1.8 : 1;
        clearTimeout(timer);
        const interval = reduced ? 60000 : 500;
        if (v.running)
          timer = window.setTimeout(s.redraw, interval - (tick % interval) + 4);
        return false;
      },
      deactivate() {
        clearTimeout(timer);
      },
      dispose() {
        clearTimeout(timer);
      },
    };
  },
);

export default function NixieClock({
  finish = "coal",
  hours = 12,
  minutes = 38,
  running = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "coal" | "marine" | "oxblood";
  hours?: number;
  minutes?: number;
  running?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupNixieClock}
      settings={{ finish, hours, minutes, running, sound }}
      description="Nixie Clock. Swipe a pair of tubes to set the time · Tap the base to pause. Up and down set hours, left and right set minutes, Space pauses."
    />
  );
}
