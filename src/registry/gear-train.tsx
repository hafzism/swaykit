"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU, type ToyGesture } from "../lib/toy-shop";
const createGearTrain = toyStage(12.42, 8.47, 0.526, 0.156, -0.16, (s, kit) => {
  const { group, box, ink, chrome, hidden, values: v } = s;
  const {
    root,
    point,
    tint,
    cream,
    red,
    green,
    brass,
    puck,
    rim,
    orb,
    plaque,
    panel,
    screw,
    board,
    hit,
  } = kit;
  board(10.861, 7.083, tint);
  const gears = [
    [-2.749, 0.826, 20],
    [0.498, 0.143, 12],
    [2.518, -1.244, 11],
  ];
  const wheels = gears.map(([x, y, n], i) => {
    const r = n * 0.103;
    const g = group(root, x, y, 0.427);
    const metal = [brass, chrome, cream][i];
    rim(root, r - 0.078, 0.079, ink, x, y, 0.096);
    rim(g, r - 0.205, 0.183, metal);
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n;
      box(
        g,
        0.278,
        0.389,
        0.325,
        0.051,
        metal,
        Math.sin(a) * r,
        Math.cos(a) * r,
        0,
        "g" + i,
      ).rotation.z = -a;
    }
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6;
      box(
        g,
        0.217,
        r - 0.116,
        0.217,
        0.054,
        metal,
        (Math.sin(a) * r) / 2,
        (Math.cos(a) * r) / 2,
        0,
      ).rotation.z = -a;
    }
    puck(g, 0.44, 0.292, metal);
    puck(g, r - 0.095, 0.233, hidden, 0, 0, 0.141, "g" + i);
    puck(g, 0.267, 0.285, ink, 0, 0, 0.151);
    screw(g, 0, 0, 0.287, 0.161);
    orb(g, 0.101, red, 0, r - 0.176, 0.163);
    return g;
  });
  const show = panel(root, 3.417, 0.699, -2.736, -2.5, 0.16);
  plaque(root, 2.68, 0.581, 2.96, 2.529, 0.057)("2 0  :  1 2  :  1 1");
  box(root, 2.722, 0.992, 0.146, 0.072, ink, 2.978, 1.443, 0.105, "clutch");
  const button = box(
    root,
    1.313,
    0.904,
    0.388,
    0.127,
    red,
    2.28,
    1.443,
    0.28,
    "clutch",
  );
  const flag = plaque(root, 1.034, 0.478, 2.28, 1.443, 0.491);
  const phase = (i: number) =>
    Math.atan2(gears[i + 1][1] - gears[i][1], gears[i + 1][0] - gears[i][0]) -
    TAU / 4;
  const second = phase(0) * (1 + 20 / 12) + Math.PI / 12;
  const third = phase(1) * (1 + 12 / 11) - (second * 12) / 11;
  let speed = 0,
    phi = 0,
    output = 0,
    last = 0,
    k = 0;
  function reset() {
    phi = output = speed = 0;
  }
  function angle(e: ToyGesture) {
    const p = point(e);
    return Math.atan2(p.y - gears[k][1], p.x - gears[k][0]);
  }
  function clutch() {
    s.set({ mesh: !v.mesh });
    hit(414);
  }
  return {
    reset,
    press(e) {
      if (e.part === "clutch") {
        clutch();
        return;
      }
      if (!e.part.startsWith("g")) return;
      k = Number(e.part.slice(1));
      last = angle(e);
      speed = 0;
    },
    drag(e) {
      if (!e.part.startsWith("g")) return;
      const a = angle(e),
        arc = Math.atan2(Math.sin(a - last), Math.cos(a - last));
      const delta = arc * [1, -0.6, 0.55][k];
      if (k === 0 && !v.mesh) output += delta;
      else {
        phi += delta;
        if (v.mesh) output += delta;
        speed = limit(delta * 24, -7, 7);
      }
      last = a;
    },
    release(e, c) {
      if (!c && !e.moved && e.part.startsWith("g")) {
        if (k === 0 && !v.mesh) output += 0.314;
        else speed = k === 1 ? -5.1 : 5.1;
        hit();
      }
    },
    key(k) {
      if (k === "Enter") clutch();
      else speed = k === " " ? 0 : k === "ArrowLeft" ? 5 : -5;
    },
    draw(dt, e) {
      if (!e) {
        const delta = speed * dt;
        phi += delta;
        if (v.mesh) output += delta;
        speed =
          Math.sign(speed) *
          Math.max(0, Math.abs(speed) - dt * limit(Number(v.friction), 0.4, 4));
      }
      if (v.mesh)
        output = phi + Math.round((output - phi) / (TAU / 20)) * (TAU / 20);
      wheels[0].rotation.z = output;
      wheels[1].rotation.z = second - (phi * 20) / 12;
      wheels[2].rotation.z = third + (phi * 20) / 11;
      wheels[0].position.x = v.mesh ? -2.749 : -3.125;
      flag.mesh.position.x = button.position.x = v.mesh ? 3.629 : 2.327;
      flag(v.mesh ? "LINK" : "FREE");
      button.material = v.mesh ? green : red;
      show(Math.round((Math.abs(speed) * 60) / TAU) + " RPM");
      return !!speed;
    },
  };
});
export default function GearTrain({
  finish = "graphite",
  friction = 1.4,
  mesh = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "graphite" | "pine" | "ocean";
  friction?: number;
  mesh?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createGearTrain}
      settings={{ finish, friction, mesh, sound }}
      description="Gear Train. Turn any cog. Tap the clutch to separate the output. Left and right turn, Enter changes clutch, Space brakes. Home resets."
    />
  );
}
