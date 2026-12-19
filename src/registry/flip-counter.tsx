"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const setupFlip = objectStage(12, 6.8, (s) => {
  const {
    scene,
    group,
    box,
    disc,
    plane,
    artwork,
    rubber,
    ink,
    white,
    chrome,
    values: v,
  } = s;
  const body = group(scene, 0, -0.02, 0);
  body.rotation.order = "YXZ";
  body.rotation.set(0.22, -0.235, -0.035);
  const satin = s.finish(0x999b9b, 0.92, 0.245);
  const bodyShell = box(body, 9.7, 4.2, 2.9, 0.33, white, 0, 0, 0, "case");
  const bezel = box(body, 9.45, 3.96, 0.47, 0.195, ink, 0, 0, 1.31, "case");
  box(body, 9.19, 3.65, 0.22, 0.1, rubber, 0, 0, 1.49);
  for (const x of [-3.66, 3.66]) {
    for (const z of [-0.87, 0.87]) disc(body, 0.39, 0.24, rubber, x, -2.14, z);
  }
  s.pool(scene, 12.5, 2, 0, -2.32, -4, "#111111", 0.39);
  s.pool(scene, 9.78, 0.88, 0, -2.33, -4, "#111111", 0.37);
  // A sprung plunger steps the entire counter. The wheel advances it in either direction.
  const plunger = group(body, 3.13, 2.23, 0.05);
  disc(body, 0.63, 0.066, rubber, 3.13, 2.103, 0.05);
  disc(plunger, 0.5, 0.22, satin);
  disc(plunger, 0.53, 0.1, ink, 0, 0.13, 0);
  disc(plunger, 0.79, 0.68, s.hidden, 0, 0.1, 0, "advance");
  const wheel = group(body, 5.06, 0, 0);
  wheel.rotation.z = -Math.PI / 2;
  disc(wheel, 1.03, 0.57, chrome);
  disc(wheel, 0.87, 0.58, ink);
  disc(wheel, 0.5, 0.59, satin);
  disc(wheel, 1.22, 0.95, s.hidden, 0, 0, 0, "advance");
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    box(
      wheel,
      0.045,
      0.51,
      0.05,
      0,
      satin,
      Math.sin(a) * 1.03,
      0,
      Math.cos(a) * 1.03,
    ).rotation.y = a;
  }
  const top = artwork(1024, 192);
  plane(body, 4.5, 0.86, top.mat, -1.59, 2.103, -0.08).rotation.x =
    -Math.PI / 2;
  // One reusable digit atlas per finish. Each falling leaf has a separate reverse face.
  const sheets = Array.from({ length: 10 }, () => artwork(384, 590));
  let lastLabel: string | number | boolean | undefined,
    lastFinish: string | number | boolean | undefined;
  function print() {
    if (lastLabel === v.label && lastFinish === v.finish) return;
    lastLabel = v.label;
    lastFinish = v.finish;
    const light = v.finish === "ivory";
    bodyShell.material = light ? ink : white;
    bezel.material = light ? satin : ink;
    const g = top.ctx;
    g.clearRect(0, 0, 1024, 192);
    g.fillStyle = light ? "#e8e9e0" : "#191a1b";
    g.font = "bold 96px monospace";
    g.fillText(String(v.label).toUpperCase(), 0, 130, 990);
    top.texture.needsUpdate = true;
    sheets.forEach(({ ctx, texture }, i) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, 590);
      gradient.addColorStop(0, light ? "#e7e6df" : "#303136");
      gradient.addColorStop(0.5, light ? "#fffef7" : "#18191a");
      gradient.addColorStop(0.501, light ? "#d6d6cf" : "#232428");
      gradient.addColorStop(1, light ? "#f8f8f3" : "#101113");
      ctx.clearRect(0, 0, 384, 590);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(0, 0, 384, 590, 21);
      ctx.fill();
      ctx.fillStyle = light ? "#191a1c" : "#f1f1ea";
      ctx.textAlign = "center";
      ctx.font = "bold 627px Arial";
      const metrics = ctx.measureText(String(i));
      ctx.fillText(
        String(i),
        192,
        295 +
          (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) /
            2,
        331,
      );
      ctx.fillStyle = "#070708";
      ctx.fillRect(0, 291, 384, 9);
      texture.needsUpdate = true;
    });
  }
  print();
  const digit = (i: number) =>
    Math.floor(Number(v.count) / Math.pow(10, 3 - i)) % 10;
  let active = 3,
    origin = 0,
    step = 1,
    lastRepeat = 0,
    plunge = 0,
    twist = 0,
    turn = 0,
    focus = false;
  const cells = Array.from({ length: 4 }, (_, i) => {
    const cell = group(body, (i - 1.5) * 2.245, 0, 1.633);
    box(cell, 2.23, 3.47, 0.025, 0, s.hidden, 0, 0, 0, "digit" + i);
    const drum = group(cell);
    const hinge = group(drum, 0, 0, 0.024);
    function leaf(parent: THREE.Group, upper: boolean) {
      const m = plane(
        parent,
        2.126,
        1.655,
        sheets[digit(i)].mat,
        0,
        upper ? 0.83 : -0.83,
        0,
      );
      const uv = m.geometry.attributes.uv;
      for (let k = 0; k < uv.count; k++)
        uv.setY(k, uv.getY(k) / 2 + (upper ? 0.5 : 0));
      return m;
    }
    const above = leaf(drum, true),
      below = leaf(drum, false),
      front = leaf(hinge, true),
      rear = leaf(hinge, false);
    rear.rotation.x = Math.PI;
    rear.position.y = 0.83;
    for (const x of [-1.019, 1.019]) {
      box(cell, 0.095, 0.335, 0.14, 0.027, rubber, x, 0, 0.042);
      box(cell, 0.083, 0.195, 0.053, 0.022, satin, x, 0, 0.106);
    }
    const mark = box(cell, 0.47, 0.023, 0.03, 0.01, white, 0, -1.728, 0);
    let shown = digit(i),
      next = shown,
      progress = 1;
    return (dt: number, reduced: boolean) => {
      mark.visible = focus && active === i;
      if (reduced) shown = next = digit(i);
      if (progress >= 1 && digit(i) !== shown) {
        next = digit(i);
        progress = 0;
      }
      progress = reduced
        ? 1
        : Math.min(1, progress + (dt * 1000) / Number(v.duration));
      if (progress >= 1) shown = next;
      above.material = rear.material = sheets[next].mat;
      below.material = front.material = sheets[shown].mat;
      hinge.visible = progress < 1;
      // Travel towards the viewer and settle on the stops.
      hinge.rotation.x =
        Math.PI *
        (progress < 0.84
          ? Math.pow(progress / 0.84, 1.56)
          : 1 - 0.033 * Math.sin(((progress - 0.84) * Math.PI) / 0.16));
      return progress < 1 || shown !== digit(i);
    };
  });
  function setCount(n: number) {
    const count = ((n % 10000) + 10000) % 10000;
    if (count !== v.count) {
      turn += Math.sign(n - Number(v.count)) * 0.38;
      plunge = 1;
    }
    s.set({ count });
  }
  function change(dir: number) {
    if (step === 1) {
      setCount(Number(v.count) + dir);
      return;
    }
    const old = digit(active);
    setCount(Number(v.count) + step * (((old + dir + 10) % 10) - old));
  }
  return {
    press(e) {
      focus = false;
      active = e.part.startsWith("digit") ? Number(e.part.slice(5)) : 3;
      step = 10 ** (3 - active);
      origin = Number(v.count);
      lastRepeat = 0;
      plunge = 1;
    },
    drag(e) {
      const n = Math.round(-e.dy / 0.45);
      if (step === 1) setCount(origin + n);
      else {
        const old = Math.floor(origin / step) % 10;
        setCount(origin + step * (((old + (n % 10) + 10) % 10) - old));
      }
    },
    release(e, cancelled) {
      if (!cancelled && !e.moved && !lastRepeat) change(1);
    },
    sync: print,
    key(k) {
      focus = true;
      if (k === "ArrowLeft" || k === "ArrowRight")
        active = (active + (k === "ArrowLeft" ? 3 : 1)) % 4;
      step = 10 ** (3 - active);
      if (k === "Home" || k === "zero") setCount(0);
      if (k === "ArrowUp") change(1);
      if (k === "ArrowDown") change(-1);
      if (k === " " || k === "Enter" || k === "advance")
        setCount(Number(v.count) + 1);
    },
    draw(dt, press, reduced) {
      if (
        press &&
        !press.moved &&
        press.age > 0.38 &&
        press.age - lastRepeat > 0.15
      ) {
        change(1);
        lastRepeat = press.age;
      }
      let moving = false;
      for (const tick of cells) if (tick(dt, reduced)) moving = true;
      plunge *= Math.exp(-dt * 11);
      plunger.position.y = 2.23 - 0.16 * (press ? 1 : plunge);
      twist += (turn - twist) * (1 - Math.exp(-dt * 13));
      wheel.rotation.order = "ZYX";
      wheel.rotation.y = twist;
      return moving || Math.abs(turn - twist) + plunge > 0.003;
    },
  };
});

export default function FlipCounter({
  count = 2468,
  finish = "graphite",
  label = "Swaykit / No. 04",
  duration = 330,
  ...events
}: InstrumentProps & {
  count?: number;
  finish?: "graphite" | "ivory";
  label?: string;
  duration?: number;
}) {
  const safeCount = Number.isFinite(count)
    ? Math.min(9999, Math.max(0, Math.round(count)))
    : 0;
  return (
    <InstrumentFrame
      {...events}
      settings={{ count: safeCount, finish, label, duration }}
      setup={setupFlip}
      description="Flip. Tap or hold a digit to advance, drag vertically to scrub. Left and right choose a digit, up and down change it. Space counts, Home clears."
    />
  );
}
