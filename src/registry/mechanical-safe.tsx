"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const setupSafe = objectStage(8.48, 7.17, (s) => {
  const { group, box, disc, ink, chrome, white, add, rubber, values: v } = s;
  const steel = s.finish(0x34373a, 0.63, 0.39);
  const lining = s.finish(0x1f2326, 0.05, 0.865);
  const brass = s.finish(0xd3a864, 0.902, 0.255);
  const rig = group(s.scene);
  rig.rotation.set(0.177, 0.266, 0);
  const zero = group(rig, 0, -2.707);
  s.pool(zero, 10.6, 6.87, 0, 0, 0, "#161517", 0.59).rotation.x = -Math.PI / 2;
  for (const x of [-2.567, 2.567]) {
    for (const z of [-1.17, 1.17]) {
      disc(zero, 0.306, 0.28, rubber, x, 0.147, z);
      disc(zero, 0.326, 0.086, brass, x, 0.218, z);
    }
  }
  // A continuous rolled shell leaves the recess open on the front.
  function rim(width: number, height: number, r: number) {
    const x = width / 2,
      y = height / 2;
    const shape = new THREE.Shape();
    shape.moveTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    shape.closePath();
    return shape;
  }
  const outer = rim(5.865, 4.994, 0.37);
  outer.holes.push(rim(5.227, 4.365, 0.21));
  add(
    rig,
    new THREE.ExtrudeGeometry(outer, {
      depth: 3.256,
      bevelSegments: 4,
      bevelThickness: 0.062,
      bevelSize: 0.062,
    }),
    steel,
    0,
    0,
    -1.671,
  );
  box(rig, 5.668, 4.781, 0.249, 0.12, steel, 0, 0, -1.598);
  box(rig, 5.268, 4.424, 0.262, 0.13, lining, 0, 0, -1.332);
  box(rig, 5.19, 0.196, 2.597, 0.046, lining, 0, -2.016, 0.06);
  box(rig, 5.165, 0.055, 0.018, 0.009, brass, 0, -1.998, 1.364);
  box(rig, 4.685, 0.064, 0.221, 0.021, white, 0, 2.069, 0.927);
  const vaultLight = new THREE.PointLight(0xffdea7, 0, 4.4);
  vaultLight.position.set(0, 1.868, 0.899);
  rig.add(vaultLight);
  // Inside the safe a slightly tilted, cream-bordered instant print rests on the shelf.
  const print = group(rig, 0, 0, 0.68);
  print.rotation.set(-0.064, -0.114, -0.068);
  box(print, 3.069, 3.526, 0.078, 0.038, white);
  const note = s.artwork(600, 690);
  const image = new Image();
  image.crossOrigin = "anonymous";
  let source = "";
  function drawPrint() {
    const ctx = note.ctx;
    ctx.fillStyle = "#fff8e7";
    ctx.fillRect(0, 0, 600, 690);
    ctx.save();
    ctx.beginPath();
    ctx.rect(28, 28, 544, 544);
    ctx.clip();
    if (source && image.complete && image.naturalWidth) {
      const { naturalWidth: w, naturalHeight: h } = image;
      const side = Math.min(w, h);
      ctx.drawImage(
        image,
        (w - side) / 2,
        (h - side) / 2,
        side,
        side,
        28,
        28,
        544,
        544,
      );
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, 580);
      sky.addColorStop(0, "#10202f");
      sky.addColorStop(0.7, "#487791");
      sky.addColorStop(1, "#e3ad81");
      ctx.fillStyle = sky;
      ctx.fillRect(28, 28, 544, 544);
      for (let i = 0; i < 78; i++) {
        ctx.fillStyle = i % 4 === 0 ? "#fbedd8" : "#ffedd390";
        ctx.fillRect(
          30 + ((i * 51.9) % 548),
          30 + ((i * i * 13.2) % 332),
          (i % 3) + 1,
          (i % 3) + 1,
        );
      }
      ctx.fillStyle = "#fee8c6";
      ctx.beginPath();
      ctx.arc(350, 229, 114, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = ["#425666", "#2b3f51", "#1a3141", "#142033"][i];
        ctx.beginPath();
        for (let x = 0; x <= 600; x += 2)
          ctx.lineTo(
            x,
            314 +
              i * 66 +
              52 * Math.sin(x * 0.016 + i * 2.33) +
              7 * Math.sin(0.069 * x + 5 * i) +
              2 * Math.sin(0.47 * x),
          );
        ctx.lineTo(600, 600);
        ctx.lineTo(0, 600);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.fillStyle = "#302b27";
    ctx.textAlign = "center";
    ctx.font = "italic 54px serif";
    ctx.fillText(String(v.message), 300, 650, 534);
    note.texture.needsUpdate = true;
  }
  image.onload = image.onerror = () => {
    drawPrint();
    s.redraw();
  };
  s.plane(print, 3.067, 3.521, note.mat, 0, 0, 0.042, "inside");
  const gold = s.finish(0xe1ad48, 0.892, 0.218);
  for (let i = 0; i < 3; i++) {
    const pile = group(
      rig,
      i === 0 ? -1.954 : 1.88 + i * 0.109,
      -1.875,
      i === 2 ? -0.11 : 0.746,
    );
    for (let j = 0; j < 4 + i * 2; j++)
      disc(pile, 0.357, 0.097, gold, (j % 2) * 0.025, j * 0.103);
  }
  const hinge = group(rig, 2.584, 0, 1.886);
  for (const sign of [-1, 1]) {
    const y = sign * 1.399;
    box(rig, 0.331, 1.045, 0.384, 0.066, steel, 2.733, y, 1.732);
    disc(rig, 0.212, 1.064, chrome, 2.584, y, 1.886);
    disc(hinge, 0.234, 0.706, steel, 0, y, 0);
    for (const edge of [-1, 1])
      disc(hinge, 0.232, 0.047, brass, 0, y + edge * 0.367);
  }
  const door = group(hinge, -2.584, 0, -0.329);
  box(door, 4.837, 4.086, 0.421, 0.119, ink, 0, 0, -0.203, "door");
  box(door, 5.048, 4.179, 0.332, 0.134, steel, 0, 0, 0.102, "door");
  box(door, 4.143, 3.327, 0.073, 0.036, steel, 0, 0, -0.45, "door");
  for (const sign of [-1, 1]) {
    for (const x of [-1.894, 1.894]) {
      disc(door, 0.092, 0.061, chrome, x, sign * 1.5, -0.493).rotation.x =
        Math.PI / 2;
      box(door, 0.113, 0.019, 0.012, 0, ink, x, sign * 1.5, -0.524).rotation.z =
        0.681;
    }
  }
  const bolts = [-1.19, 0, 1.19].map((y) => {
    const pin = disc(door, 0.213, 0.62, chrome, -2.377, y, -0.166);
    pin.rotation.z = Math.PI / 2;
    return pin;
  });
  const dialMount = group(door, 0.686, -0.302, 0.271);
  function face(
    parent: THREE.Group,
    r: number,
    h: number,
    mat: THREE.Material,
    z: number,
    part = "",
  ) {
    const m = disc(parent, r, h, mat, 0, 0, z, part);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  face(dialMount, 1.37, 0.061, rubber, 0.023);
  face(dialMount, 1.315, 0.108, brass, 0.086);
  face(dialMount, 1.215, 0.081, ink, 0.139);
  const rotor = group(dialMount, 0, 0, 0.192);
  const scale = s.artwork(576, 576),
    ctx = scale.ctx;
  ctx.translate(288, 288);
  ctx.fillStyle = "#fff3d7";
  ctx.font = "bold 51px monospace";
  ctx.textAlign = "center";
  for (let i = 0; i < 50; i++) {
    ctx.fillRect(-2.5, -283, 5, i % 5 === 0 ? 28 : 12);
    if (i % 5 === 0) ctx.fillText(String(i / 5), 0, -207);
    ctx.rotate(Math.PI / 25);
  }
  s.plane(rotor, 2.39, 2.39, scale.mat);
  face(rotor, 0.772, 0.211, chrome, 0.073);
  face(rotor, 0.689, 0.209, ink, 0.162);
  face(rotor, 0.572, 0.114, brass, 0.238);
  face(rotor, 0.477, 0.148, ink, 0.262);
  face(rotor, 1.444, 0.47, s.hidden, 0.12, "dial");
  for (let i = 0; i < 36; i++) {
    const angle = (i * Math.PI) / 18;
    box(
      rotor,
      0.062,
      0.039,
      0.167,
      0.015,
      steel,
      0.691 * Math.sin(angle),
      0.691 * Math.cos(angle),
      0.162,
    ).rotation.z = -angle;
  }
  const digit = s.artwork(168, 168);
  s.plane(dialMount, 0.902, 0.902, digit.mat, 0, 0, 0.534);
  const marker = add(
    dialMount,
    new THREE.ConeGeometry(0.089, 0.166, 4),
    s.finish(0xe24c2b),
    0,
    1.256,
    0.21,
  );
  marker.rotation.set(0, Math.PI / 4, Math.PI);
  const handle = group(door, -1.454, -0.292, 0.289);
  face(handle, 0.511, 0.108, rubber, 0.049);
  face(handle, 0.44, 0.162, brass, 0.127);
  face(handle, 0.244, 0.388, chrome, 0.294);
  face(handle, 0.849, 0.832, s.hidden, 0.384, "handle");
  const grip = group(handle, 0, 0, 0.574);
  disc(grip, 0.139, 1.735, chrome);
  disc(grip, 0.168, 1.138, ink);
  for (const sign of [-1, 1]) {
    disc(grip, 0.176, 0.286, brass, 0, sign * 0.713);
    disc(grip, 0.136, 0.092, steel, 0, sign * 0.877);
  }
  face(grip, 0.276, 0.193, chrome, 0.044);
  face(grip, 0.19, 0.056, brass, 0.165);
  const nameplate = group(door, 0, 1.527, 0.279);
  box(nameplate, 3.583, 0.716, 0.088, 0.044, brass);
  box(nameplate, 3.448, 0.605, 0.066, 0.033, rubber, 0, 0, 0.036);
  const target = s.artwork(720, 128);
  s.plane(nameplate, 3.348, 0.568, target.mat, 0, 0, 0.072);
  let selected = 0,
    steps = 0,
    matched = 0,
    code = "",
    start = 0,
    hold = 0,
    failed = 0,
    shown = "";
  let opened = v.open ? 1 : 0,
    latch = opened,
    rotation = 0;
  function refresh() {
    const key = [selected, matched, code, failed > 0, v.open].join();
    if (shown === key) return;
    shown = key;
    const c = target.ctx;
    c.clearRect(0, 0, 720, 128);
    c.fillStyle = "#eace91";
    c.font = "bold 38px monospace";
    c.textAlign = "center";
    c.fillText("CODE", 107, 80);
    c.font = "bold 114px monospace";
    for (let i = 0; i < 3; i++) {
      c.fillStyle =
        i < matched || v.open
          ? "#84e8a6"
          : i === matched
            ? failed
              ? "#ff624b"
              : "#ffca64"
            : "#868784";
      c.fillText(code[i], 285 + i * 147, 103);
    }
    target.texture.needsUpdate = true;
    const d = digit.ctx;
    d.clearRect(0, 0, 168, 168);
    d.font = "bold 130px monospace";
    d.textAlign = "center";
    d.fillStyle = failed
      ? "#ff624b"
      : selected === Number(code[matched])
        ? "#84e8a6"
        : "#fff8e2";
    d.fillText(String(selected), 84, 129);
    digit.texture.needsUpdate = true;
    status.textContent = v.open
      ? "Safe open. Press Enter to close."
      : "Dial " +
        selected +
        ". Match " +
        code[matched] +
        ". " +
        matched +
        " of 3 correct.";
  }
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.style.cssText =
    "position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden";
  s.renderer.domElement.parentElement!.appendChild(status);
  function rotate(value: number) {
    steps = value;
    selected = THREE.MathUtils.euclideanModulo(value, 10);
    failed = 0;
    refresh();
  }
  function reset() {
    matched = 0;
    rotate(0);
  }
  let prevOpen = !!v.open,
    lastMessage: string | undefined;
  function sync() {
    steel.color.set(
      v.finish === "ivory"
        ? 0xe5ded0
        : v.finish === "navy"
          ? 0x1b3751
          : 0x34373a,
    );
    const digits = String(
      Math.round(THREE.MathUtils.clamp(Number(v.combination), 0, 999)),
    ).padStart(3, "0");
    if (code !== digits || prevOpen !== v.open) {
      code = digits;
      prevOpen = !!v.open;
      reset();
    }
    if (lastMessage !== v.message || source !== v.imageSrc) {
      lastMessage = String(v.message);
      if (source !== v.imageSrc) {
        source = String(v.imageSrc);
        if (source) image.src = source;
        else image.removeAttribute("src");
      }
      drawPrint();
    }
  }
  sync();
  function close() {
    s.set({ open: false });
    sync();
  }
  function confirmDigit() {
    if (v.open) {
      close();
      return;
    }
    if (selected === Number(code[matched])) {
      matched++;
      if (matched === 3) {
        s.set({ open: true });
        sync();
      }
    } else failed = 0.39;
    refresh();
  }
  return {
    sync,
    press() {
      start = steps;
      hold = 0;
    },
    drag(e) {
      if (e.part === "dial" && !v.open)
        rotate(start + Math.round((e.dx + e.dy) / 0.428));
    },
    release(e, cancelled) {
      if (cancelled || e.moved || hold) return;
      if (v.open) {
        close();
        return;
      }
      if (e.part === "dial") rotate(steps + 1);
      if (e.part === "handle" || e.part === "door") confirmDigit();
    },
    key(k) {
      if (k === "Home") {
        if (v.open) close();
        reset();
      }
      if (k === "Enter" || k === " ") confirmDigit();
      if (v.open) return;
      if (k === "ArrowRight" || k === "ArrowUp") rotate(steps + 1);
      if (k === "ArrowLeft" || k === "ArrowDown") rotate(steps - 1);
    },
    draw(dt, press, reduced) {
      if (
        !v.open &&
        press?.part === "dial" &&
        !press.moved &&
        press.age > 0.39
      ) {
        const repeat = 1 + Math.floor((press.age - 0.39) / 0.212);
        if (repeat !== hold) {
          hold = repeat;
          rotate(start + hold);
        }
      }
      failed = Math.max(0, failed - dt);
      refresh();
      const k = reduced ? 1 : 1 - Math.exp(-dt * 19);
      const end = v.open ? 1 : 0;
      // Retract the bolts before opening. Keep them retracted until the door seats.
      const goal = v.open || opened > 0.002 ? 1 : 0;
      latch += (goal - latch) * k;
      if (latch > 0.98 || !v.open)
        opened = reduced
          ? end
          : THREE.MathUtils.clamp(opened + dt * (v.open ? 1.38 : -1.79), 0, 1);
      const eased = THREE.MathUtils.smootherstep(opened, 0, 1);
      rotation += (steps - rotation) * k;
      rotor.rotation.z = (rotation * Math.PI) / 5;
      hinge.rotation.y = eased * 2.048;
      grip.rotation.z =
        latch * (-Math.PI / 2) +
        (reduced ? 0 : Math.sin(failed * 45) * failed * 0.46);
      const depression = press?.part === "handle" ? 0.467 : 0.574;
      grip.position.z += (depression - grip.position.z) * k;
      bolts.forEach((pin) => (pin.position.x = -2.377 + latch * 0.29));
      rig.scale.setScalar(1 - 0.218 * eased);
      rig.position.x = -1.38 * eased;
      rig.rotation.y = 0.266 - 0.186 * eased;
      vaultLight.intensity = eased * 3.2;
      return (
        failed > 0 ||
        opened !== end ||
        Math.abs(latch - goal) +
          Math.abs(steps - rotation) +
          Math.abs(grip.position.z - depression) >
          0.001
      );
    },
    dispose() {
      status.remove();
      image.onload = image.onerror = null;
      image.removeAttribute("src");
    },
  };
});

export default function MechanicalSafe({
  imageSrc = "",
  finish = "graphite",
  combination = 246,
  message = "For you",
  open = false,
  ...events
}: InstrumentProps & {
  imageSrc?: string;
  finish?: "graphite" | "ivory" | "navy";
  combination?: number;
  message?: string;
  open?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupSafe}
      settings={{ imageSrc, finish, combination, message, open }}
      description="Combination safe. Match each highlighted digit, then tap the handle or press Enter. Drag, tap or hold the dial to turn, or use the arrow keys. Tap the open door to close. Home resets."
    />
  );
}
