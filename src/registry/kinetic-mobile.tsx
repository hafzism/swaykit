"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const mobileStage = objectStage(13.66, 10.08, (s) => {
  const {
    group,
    scene,
    finish,
    add,
    disc,
    box,
    hidden,
    artwork,
    plane,
    values: v,
  } = s;
  const black = finish(0x161514, 0.74, 0.227),
    gold = finish(0xe5b858, 0.87, 0.193);
  const dark = finish(0x101011, 0.37, 0.42);
  const palette = Array.from({ length: 5 }, () =>
    finish(0xb22712, 0.42, 0.263),
  );
  const mount = group(scene, 0, 0);
  mount.rotation.x = 0.192;
  s.pool(scene, 10.89, 1.663, 0.14, -4.04, -3, "#100e0e", 0.32);
  const shadow = s.pool(mount, 7.77, 5.9, 0.1, -4.3, 0.04, "#13110f", 0.48);
  shadow.rotation.x = -Math.PI / 2;
  const stone = finish(0x2d2a2b, 0.36, 0.48);
  const foot = group(mount, -0.336, -4.023, -0.265);
  foot.scale.z = 0.82;
  disc(foot, 2.141, 0.206, dark, 0, -0.161);
  disc(foot, 2.196, 0.113, gold, 0, -0.055);
  disc(foot, 2.21, 0.411, stone, 0, 0.162, 0, "stem");
  disc(foot, 2.108, 0.044, black, 0, 0.376);
  disc(foot, 1.989, 0.018, stone, 0, 0.402);
  const plate = artwork(640, 96);
  plate.ctx.font = "bold 49px monospace";
  plate.ctx.textAlign = "center";
  plate.ctx.fillStyle = "#191815";
  plate.ctx.fillText("S W A Y K I T", 320, 65);
  box(foot, 1.79, 0.252, 0.175, 0.061, gold, 0, 0.171, 2.177);
  plane(foot, 1.68, 0.247, plate.mat, 0, 0.171, 2.269);
  const mountX = -1.582;
  disc(foot, 0.392, 0.216, black, mountX + 0.336, 0.49);
  disc(foot, 0.339, 0.072, gold, mountX + 0.336, 0.62);
  disc(foot, 0.212, 0.372, black, mountX + 0.336, 0.71);
  const support = [
    [mountX, -3.22, -0.29],
    [-1.98, -1.97, -1.22],
    [-2.32, 0.17, -1.83],
    [-2.11, 2.071, -1.64],
    [-1.18, 3.78, -1.06],
    [0.45, 4.41, -0.05],
    [0.93, 4.172, 0],
  ];
  s.line(mount, support, 0.071, black);
  s.line(
    mount,
    [
      [-1.57, -3.44, -0.27],
      [-1.7, -2.18, -0.95],
      [-1.71, -0.54, -1.73],
      [-1.4, 0.6, -1.8],
      [-0.69, 1.03, -1.81],
    ],
    0.036,
    gold,
  );
  add(mount, new THREE.SphereGeometry(0.159, 28, 18), gold, 0.921, 4.198);
  add(mount, new THREE.SphereGeometry(0.148, 22, 18), dark, -0.69, 1.03, -1.81);
  function bead(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    r = 0.085,
  ) {
    add(parent, new THREE.SphereGeometry(r, 20, 14), gold, x, y, z);
  }
  function strand(
    parent: THREE.Group,
    x: number,
    top: number,
    fall: number,
    thickness = 0.023,
  ) {
    const thread = add(
      parent,
      new THREE.CylinderGeometry(thickness, thickness, fall, 8),
      black,
      x,
      top - fall / 2,
      0,
    );
    thread.castShadow = false;
  }
  type Branch = {
    joint: THREE.Group;
    parent: Branch | null;
    yaw: number;
    twist: number;

    lean: number;
    velocity: number;
    side: number;
    length: number;
    mass: number;
  };
  const branches: Branch[] = [];
  const leaves: { branch: Branch; root: THREE.Group; radius: number }[] = [];
  function branch(
    parent: Branch | null,
    x: number,
    y: number,
    drop: number,
    left: number,
    right: number,
    rise: number,
    yaw: number,
  ) {
    const anchor = parent?.joint ?? mount;
    strand(anchor, x, y, drop);
    const root = group(anchor, x, y - drop);
    const index = branches.length;
    const b: Branch = {
      joint: root,
      parent,
      yaw,
      twist: 0,
      lean: 0,
      velocity: 0,
      side: 0,
      length: left + right,
      mass: Math.sqrt((left + right) / 4),
    };
    branches.push(b);
    const points = [
      [-left, rise, 0],
      [-left * 0.62, rise * 0.65 + 0.091, 0],
      [0, 0, 0],
      [right * 0.57, -rise * 0.57 - 0.072, 0],
      [right, -rise, 0],
    ];
    s.line(root, points, index ? 0.039 : 0.052, black);
    bead(root, -left, rise, 0);
    bead(root, right, -rise, 0);
    bead(root, 0, 0, 0, 0.119);
    add(
      root,
      new THREE.TorusGeometry(0.147, 0.03, 8, 24),
      black,
      0,
      0.061,
      0.015,
    );
    box(root, 0.68, 0.68, 0.68, 0, hidden, 0, 0.04, 0, "" + index);
    return b;
  }
  function leaf(
    b: Branch,
    x: number,
    start: number,
    h: number,
    r: number,
    w: number,
    angle: number,
    tint: number,
    shape: "oval" | "leaf" | "pearl" = "oval",
  ) {
    strand(b.joint, x, start, h, 0.02);
    bead(b.joint, x, start - h, 0, 0.077);
    const hook = group(b.joint, x, start - h);
    const root = group(hook, 0, -r + 0.087);
    root.rotation.set(
      0.064 + 0.115 * Math.sign(x),
      x > 0 ? -0.178 : 0.009,
      angle,
    );
    const part = String(branches.indexOf(b));
    if (shape === "pearl") {
      add(
        root,
        new THREE.SphereGeometry(r, 44, 24),
        palette[tint],
        0,
        0,
        0,
        part,
      );
    } else if (shape === "leaf") {
      const profile = new THREE.Shape();
      profile.moveTo(-w, 0);
      profile.bezierCurveTo(-w * 0.72, r * 1.265, w * 0.3, r * 1.117, w, 0);
      profile.bezierCurveTo(w * 0.46, -r * 1.13, -w * 0.912, -r * 0.877, -w, 0);
      add(
        root,
        new THREE.ExtrudeGeometry(profile, {
          depth: 0.079,
          curveSegments: 18,
          bevelSize: 0.033,
          bevelThickness: 0.035,
          bevelSegments: 3,
        }),
        palette[tint],
        0,
        0,
        -0.032,
        part,
      );
    } else {
      const face = add(
        root,
        new THREE.SphereGeometry(1, 56, 24),
        palette[tint],
        0,
        0,
        0,
        part,
      );
      face.scale.set(w, r, 0.112);
    }
    // Screw head and thin rim give even flat brass facets a changing glint.
    if (shape !== "pearl") {
      const bolt = disc(hook, 0.058, 0.291, gold, 0, -0.135);
      bolt.rotation.x = Math.PI / 2;
      const washer = disc(hook, 0.106, 0.196, black, 0, -0.135);
      washer.rotation.x = Math.PI / 2;
    }
    box(
      hook,
      Math.max(1.12, w * 1.77),
      Math.max(1.1, r * 1.89),
      0.29,
      0,
      hidden,
      0,
      -r + 0.087,
      0,
      part,
    );
    const spot = s.pool(
      scene,
      r * 3.22,
      0.264,
      x,
      -4.313,
      -3,
      "#1d1b1a",
      0.094,
    );
    spot.position.x += hook.getWorldPosition(new THREE.Vector3()).x - x;
    leaves.push({ branch: b, root: hook, radius: Math.max(w, r) });
  }
  const high = branch(null, 0.925, 4.172, 0.655, 3.934, 2.235, -0.513, -0.108);
  leaf(high, 2.235, 0.513, 0.402, 1.019, 1.465, 0.348, 0, "leaf");
  const middle = branch(
    high,
    -3.934,
    -0.513,
    0.878,
    1.503,
    3.423,
    0.722,
    -0.165,
  );
  leaf(middle, -1.503, 0.722, 0.396, 0.881, 0.963, -0.167, 1);
  const east = branch(middle, 3.423, -0.722, 0.618, 1.846, 2.814, 0.572, 0.342);
  leaf(east, -1.846, 0.572, 0.461, 0.731, 1.255, -0.27, 2, "leaf");
  const low = branch(east, 2.814, -0.572, 0.608, 1.555, 1.12, -0.479, 0.415);
  leaf(low, 1.12, 0.479, 0.307, 0.732, 0.806, 0.145, 3);
  leaf(low, -1.555, -0.479, 0.195, 0.674, 0.657, 0.008, 4, "pearl");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const at = new THREE.Vector3();
  const canvas = s.renderer.domElement;
  const host = canvas.parentElement!;
  let prevX = 0,
    prevY = 0,
    last = 0,
    elapsed = 0;
  let dragStart = 0,
    dragLean = 0;
  const clamp = THREE.MathUtils.clamp;
  function gust(x: number, y: number, push: number, weight: number) {
    for (const { root, radius, branch: b } of leaves) {
      root.getWorldPosition(at).project(s.camera);
      const near = Math.hypot(
        (x - at.x) * s.camera.right,
        (y - at.y) * s.camera.top,
      );
      const factor = clamp(1 - near / (radius + 2.64), 0, 1);
      if (factor <= 0) continue;
      b.velocity = clamp(
        b.velocity + factor * (push + 0.3 * weight),
        -4.8,
        4.8,
      );
      b.side = clamp(b.side + factor * (weight + 0.135 * push), -1.81, 1.81);
    }
  }
  function brush(e: PointerEvent) {
    if (e.buttons || e.pointerType !== "mouse" || reducedMotion.matches) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * 2) / rect.width - 1,
      y = 1 - ((e.clientY - rect.top) * 2) / rect.height;
    if (e.timeStamp - last < 170 && last) {
      gust(x, y, (x - prevX) * 9.5, (y - prevY) * 5.63);
      s.redraw();
    }
    last = e.timeStamp;
    prevX = x;
    prevY = y;
  }
  host.addEventListener("pointermove", brush);
  function paint() {
    const colors =
      v.finish === "clay"
        ? [0xac2708, 0x331209, 0xeab980, 0x567764, 0xe58716]
        : v.finish === "night"
          ? [0x1c3bb7, 0x181815, 0xc3c4c7, 0x252557, 0x4078d6]
          : [0xc70500, 0x0a0b0e, 0xff9003, 0x0022b2, 0xc81301];
    palette.forEach((m, i) => m.color.setHex(colors[i]));
  }
  paint();
  return {
    sync: paint,
    press(e) {
      const b = branches[Number(e.part)] ?? high;
      dragStart = b.twist;
      dragLean = b.lean;
      b.velocity = b.side = 0;
    },
    drag(e) {
      const b = branches[Number(e.part)] ?? high;
      b.twist = clamp(dragStart + e.dx * 0.425, -1.21, 1.21);
      b.lean = clamp(
        dragLean + e.dy * 0.14 * Math.sign(e.x || 1),
        -0.236,
        0.236,
      );
    },
    release(e, cancelled) {
      if (cancelled) return;
      const b = branches[Number(e.part)] ?? high;
      if (!e.moved) {
        b.velocity = e.x > 0 ? 2.84 : -2.84;
        b.side = 0.64;
      }
    },
    key(k) {
      if (k === "Home" || k === "restart") {
        elapsed = 0;
        for (const b of branches) b.twist = b.lean = b.velocity = b.side = 0;
      } else {
        for (const [i, b] of branches.entries()) {
          b.velocity = clamp(
            b.velocity + Math.cos(i * 2) * (k === "ArrowLeft" ? -2.41 : 2.41),
            -4,
            4,
          );
          b.side = k === "ArrowDown" ? -0.91 : 0.81;
        }
      }
    },
    draw(dt, press, reduced) {
      const wind = reduced ? 0 : clamp(Number(v.breeze) * 0.01, 0, 1);
      elapsed += dt;
      let moving = false;
      const fixed = press ? (branches[Number(press.part)] ?? high) : null;
      const drag = clamp(Number(v.damping), 10, 100) * 0.029 + 0.234;
      branches.forEach((b, i) => {
        if (fixed !== b) {
          const torque =
            wind *
            (Math.sin(elapsed * (1.1 + i * 0.2) + i * 1.86) * 2.5 +
              Math.cos(elapsed * 1.7) * 0.44);
          const parent = b.parent;
          const acceleration =
            torque - 6.15 * b.twist - (parent?.velocity ?? 0) * 1.155;
          b.velocity =
            (b.velocity + (dt * acceleration) / b.mass) * Math.exp(-dt * drag);
          b.twist = clamp(b.twist + b.velocity * dt, -1.21, 1.21);
          b.side =
            (b.side +
              dt *
                (torque * 0.13 - 14.88 * b.lean - (parent?.side ?? 0) * 0.48)) *
            Math.exp(-dt * drag * 1.24);
          b.lean = clamp(b.lean + b.side * dt, -0.236, 0.236);
        }
        b.joint.rotation.set(0, b.yaw + b.twist, b.lean, "YXZ");
        if (
          Math.abs(b.twist) +
            Math.abs(b.lean) +
            Math.abs(b.velocity) +
            Math.abs(b.side) >
          0.002
        )
          moving = true;
      });
      return wind > 0 || moving;
    },
    dispose() {
      host.removeEventListener("pointermove", brush);
    },
  };
});

export default function KineticMobile({
  finish = "primary",
  breeze = 26,
  damping = 44,
  ...events
}: InstrumentProps & {
  finish?: "primary" | "clay" | "night";
  breeze?: number;
  damping?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={mobileStage}
      settings={{ finish, breeze, damping }}
      description="Kinetic mobile. Brush the leaves, drag the counterweights or tap to set them swinging. Arrows apply wind and Home balances the sculpture."
    />
  );
}
