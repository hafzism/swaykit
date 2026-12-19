"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const setupLamp = objectStage(10.9, 9.4, (s) => {
  const { scene, group, box, disc, add, chrome, rubber, white, values: v } = s;
  const rig = group(scene);
  rig.rotation.x = 0.256;
  const enamel = s.finish(0x151617, 0.28, 0.23),
    brushed = s.finish(0x75787a, 0.9, 0.22);
  const painted: THREE.Mesh[] = [];
  const base = group(rig, -1.41, -3.78, 0);
  const point = new THREE.PointLight(0xffebbc, 0, 5.3, 1.6);
  rig.add(point);
  const ground = s.pool(rig, 6.9, 6.6, -1.3, -3.81, 0, "#141415", 0.58);
  ground.rotation.x = -Math.PI / 2;
  const pool = s.pool(rig, 6.8, 6.3, 1.64, -3.79, 0.3, "#ffe3a1", 0.88);
  pool.rotation.x = -Math.PI / 2;
  disc(base, 1.76, 0.13, rubber, 0, 0.065, 0);
  disc(base, 1.82, 0.07, chrome, 0, 0.136, 0);
  painted.push(disc(base, 1.84, 0.23, enamel, 0, 0.265, 0, "base"));
  painted.push(
    add(
      base,
      new THREE.CylinderGeometry(1.35, 1.84, 0.21, 80),
      enamel,
      0,
      0.484,
      0,
      "base",
    ),
  );
  disc(base, 0.52, 0.08, rubber, 0, 0.607, 0);
  disc(base, 0.36, 0.32, chrome, 0, 0.79, 0);
  disc(base, 0.27, 0.41, brushed, 0, 1.06, 0);
  const button = group(base, 0.8, 0.65, 0.66);
  disc(button, 0.31, 0.1, rubber);
  const knob = disc(button, 0.246, 0.14, chrome, 0, 0.083, 0);
  disc(button, 0.54, 0.59, s.hidden, 0, 0.08, 0, "base");
  const indicator = s.keep(
    new THREE.MeshBasicMaterial({ color: 0xffedc4, toneMapped: false }),
  );
  disc(knob, 0.079, 0.023, indicator, 0, 0.077, 0);
  s.line(
    base,
    [
      [-1.7, 0.17, -0.3],
      [-2.15, 0.14, -0.31],
      [-2.62, 0.09, -0.52],
      [-2.93, 0.068, -1.72],
      [-2.21, 0.06, -2.39],
      [-1.04, 0.061, -2.24],
      [0.4, 0.063, -2.51],
      [1.82, 0.064, -3.67],
    ],
    0.063,
    rubber,
  );
  const pins = Array.from({ length: 3 }, () => {
    const joint = group(rig);
    disc(joint, 0.329, 0.73, brushed).rotation.x = Math.PI / 2;
    for (const sign of [-1, 1]) {
      painted.push(disc(joint, 0.278, 0.09, enamel, 0, 0, 0.401 * sign));
      painted[painted.length - 1].rotation.x = Math.PI / 2;
      disc(joint, 0.154, 0.083, chrome, 0, 0, 0.473 * sign).rotation.x =
        Math.PI / 2;
      box(
        joint,
        0.137,
        0.04,
        0.016,
        0.007,
        rubber,
        0,
        0,
        0.519 * sign,
      ).rotation.z = 0.7;
    }
    disc(joint, 0.57, 1, s.hidden, 0, 0, 0, "arm").rotation.x = Math.PI / 2;
    return joint;
  });
  const lower = 3.73,
    upper = 4.24;
  function arm(length: number) {
    const link = group(rig);
    for (const z of [-0.233, 0.233]) {
      for (const x of [-0.156, 0.156])
        painted.push(
          box(link, 0.119, length, 0.153, 0.036, enamel, x, length / 2, z),
        );
      box(link, 0.48, 0.133, 0.182, 0.021, brushed, 0, length * 0.36, z);
      const spring = Array.from({ length: 130 }, (_, i) => {
        const t = i / 129,
          a = t * Math.PI * 28;
        return [
          0.32 + Math.cos(a) * 0.083,
          0.32 + t * (length * 0.36 - 0.32),
          z + Math.sin(a) * 0.083,
        ];
      });
      s.line(link, spring, 0.022, chrome);
      for (const at of [0.31, length * 0.36])
        box(link, 0.24, 0.07, 0.085, 0.01, chrome, 0.262, at, z);
    }
    box(link, 0.9, length, 0.7, 0, s.hidden, 0, length / 2, 0, "arm");
    return link;
  }
  const fore = arm(lower),
    aft = arm(upper);
  const origin = new THREE.Vector2(-1.41, -2.58);
  const head = group(rig);
  head.rotation.order = "ZXY";
  head.rotation.z = 0.52;
  head.rotation.x = -0.61;
  const profile = [
    [0.01, 0.35],
    [0.41, 0.35],
    [0.47, 0.28],
    [0.47, -0.36],
    [0.51, -0.44],
    [0.7, -0.51],
    [0.76, -0.56],
    [1.35, -1.84],
    [1.36, -1.93],
  ];
  const shade = add(
    head,
    new THREE.LatheGeometry(
      profile.map(([r, h]) => new THREE.Vector2(r, h)).reverse(),
      80,
    ),
    enamel,
    0,
    0,
    0,
    "shade",
  );
  painted.push(shade);
  const inner = add(
    head,
    new THREE.LatheGeometry(
      profile
        .slice(4)
        .map(([r, h]) => new THREE.Vector2(r - 0.035, h))
        .reverse(),
      80,
    ),
    new THREE.MeshStandardMaterial({
      color: 0xf6f5e9,
      side: THREE.BackSide,
      emissive: 0xffe5b0,
    }),
  );
  const lip = add(
    head,
    new THREE.TorusGeometry(1.342, 0.038, 12, 96),
    chrome,
    0,
    -1.924,
    0,
  );
  lip.rotation.x = Math.PI / 2;
  disc(head, 0.27, 0.12, chrome, 0, 0.391, 0);
  disc(head, 0.159, 0.23, rubber, 0, 0.55, 0);
  disc(head, 0.488, 0.051, chrome, 0, -0.267, 0);
  disc(head, 1.345, 0.035, s.hidden, 0, -1.92, 0, "shade");
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    box(
      head,
      0.061,
      0.31,
      0.022,
      0.01,
      rubber,
      0.471 * Math.sin(a),
      -0.001,
      0.471 * Math.cos(a),
    ).rotation.y = a;
  }
  const bulb = add(
    head,
    new THREE.SphereGeometry(0.478, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0xf5f4e8, emissive: 0xffeed1 }),
    0,
    -1.57,
    0,
    "shade",
  );
  const warm = s.pool(scene, 4.36, 4.36, 0, 0, 0, "#ffe1aa", 0.5);
  warm.renderOrder = 4;
  warm.material.depthTest = false;
  const world = new THREE.Vector3();
  const target = new THREE.Vector2();
  let startX = 0,
    startY = 0,
    startLight = 0,
    dimmed = false,
    power = 0,
    pressed = 0;
  function destination() {
    return target.set(
      -0.45 + Number(v.reach) * 0.027,
      0.63 + Number(v.height) * 0.027,
    );
  }
  const tip = destination().clone();
  function toggle() {
    s.set({ on: !v.on });
  }
  function tweak(values: Record<string, number>) {
    for (const key in values)
      values[key] = Math.round(Math.min(100, Math.max(0, values[key])));
    s.set(values);
  }
  function finish() {
    const m =
      v.finish === "porcelain"
        ? white
        : v.finish === "steel"
          ? brushed
          : enamel;
    for (const mesh of painted) mesh.material = m;
  }
  finish();
  power = v.on ? Number(v.brightness) / 100 : 0;
  return {
    sync: finish,
    press() {
      startX = Number(v.reach);
      startY = Number(v.height);
      startLight = Number(v.brightness);
      dimmed = false;
    },
    drag(e) {
      if (e.part === "base") tweak({ brightness: startLight + e.dy * 31 });
      else
        tweak({ reach: startX + e.dx / 0.027, height: startY + e.dy / 0.027 });
    },
    release(e, cancelled) {
      if (!cancelled && !e.moved && !dimmed) toggle();
    },
    key(k) {
      if (k === " " || k === "Enter" || k === "switch") toggle();
      if (k === "ArrowUp" || k === "ArrowDown")
        tweak({ height: Number(v.height) + (k === "ArrowUp" ? 6 : -6) });
      if (k === "ArrowLeft" || k === "ArrowRight")
        tweak({ reach: Number(v.reach) + (k === "ArrowRight" ? 6 : -6) });
    },
    draw(dt, press, reduced) {
      if (press && !press.moved && press.age > 0.42) {
        dimmed = true;
        const t = (press.age - 0.42) * 48;
        s.set({
          on: true,
          brightness: Math.round(
            5 + Math.abs(((startLight + 90 - (t % 190) + 190) % 190) - 95),
          ),
        });
      }
      const k = reduced ? 1 : 1 - Math.exp(-dt * 19);
      tip.lerp(destination(), k);
      const light = v.on ? Number(v.brightness) / 100 : 0;
      power += (light - power) * k;
      pressed += ((press?.part === "base" ? 1 : 0) - pressed) * k;
      knob.position.y = 0.083 - 0.067 * pressed;
      indicator.color.set(v.on ? 0xfff9dd : 0x292929);
      // Two-link inverse kinematics. The upper joint stays on the left of the reach vector.
      const dx = tip.x - origin.x,
        dy = tip.y - origin.y,
        d = Math.hypot(dx, dy);
      const angle =
        Math.atan2(dy, dx) +
        Math.acos(
          Math.min(
            1,
            (d * d + lower * lower - upper * upper) / (2 * d * lower),
          ),
        );
      const ex = origin.x + Math.cos(angle) * lower,
        ey = origin.y + Math.sin(angle) * lower;
      fore.position.set(origin.x, origin.y, 0);
      fore.rotation.z = angle - Math.PI / 2;
      aft.position.set(ex, ey, 0);
      aft.rotation.z = Math.atan2(tip.y - ey, tip.x - ex) - Math.PI / 2;
      pins[0].position.copy(fore.position);
      pins[1].position.copy(aft.position);
      pins[2].position.set(tip.x, tip.y, 0);
      head.position.set(tip.x + 0.14, tip.y, 0.41);
      head.rotation.z = 0.29 + (2.25 - tip.x) * 0.185;
      head.rotation.x = -0.64 + (tip.y - 2.45) * 0.11;
      bulb.getWorldPosition(world);
      warm.position.copy(world);
      warm.material.opacity = power * 0.38;
      point.position.copy(rig.worldToLocal(world));
      point.intensity = power * 3.2;
      pool.position.x = tip.x + 1.4;
      pool.material.opacity = power * 0.91;
      const shadeMat = inner.material as THREE.MeshStandardMaterial;
      shadeMat.emissiveIntensity = power * 1.68;
      (bulb.material as THREE.MeshStandardMaterial).emissiveIntensity =
        power * 6.5;
      return tip.distanceTo(target) + Math.abs(power - light) + pressed > 0.001;
    },
  };
});

export default function DeskLamp({
  finish = "graphite",
  height = 69,
  reach = 63,
  brightness = 82,
  on = true,
  ...events
}: InstrumentProps & {
  finish?: "graphite" | "porcelain" | "steel";
  height?: number;
  reach?: number;
  brightness?: number;
  on?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLamp}
      settings={{ finish, height, reach, brightness, on }}
      description="Lamp. Tap for power, hold to dim, drag the shade to pose or slide the base to dim. Arrows position the shade. Space toggles power."
    />
  );
}
