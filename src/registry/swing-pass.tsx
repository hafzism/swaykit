"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const setupPass = objectStage(7.4, 8.6, (s) => {
  const {
    values: v,
    scene,
    group,
    chrome,
    ink,
    white,
    box,
    add,
    artwork,
    plane,
  } = s;
  const badge = group(),
    pivot = group(badge, 0, -2.76, 0);
  const shell = box(pivot, 3.86, 5.43, 0.19, 0.094, ink, 0, 0, 0, "card");
  const shadow = s.pool(scene, 6.5, 1.03, 0, -3.87, -2, "#191914", 0.34);
  const slot = box(pivot, 1.12, 0.19, 0.215, 0.08, s.rubber, 0, 2.39, 0);
  const clip = group(badge);
  const clasp = add(
    clip,
    new THREE.TorusGeometry(0.34, 0.063, 12, 48),
    chrome,
    0,
    -0.05,
    0,
    "clip",
  );
  clasp.rotation.y = 1.28;
  box(clip, 0.78, 0.23, 0.35, 0.08, chrome, 0, 0.27, 0, "clip");
  box(clip, 0.92, 0.54, 0.26, 0.07, ink, 0, 0.61, 0, "clip");
  box(clip, 0.94, 0.06, 0.29, 0.026, chrome, 0, 0.41, 0);
  for (const z of [-1, 1]) {
    const stud = s.disc(clip, 0.108, 0.04, chrome, 0, 0.64, z * 0.142);
    stud.rotation.x = Math.PI / 2;
    s.disc(clip, 0.051, 0.045, ink, 0, 0.64, z * 0.144).rotation.x =
      Math.PI / 2;
  }
  const front = artwork(768, 1080),
    back = artwork(768, 1080);
  plane(pivot, 3.79, 5.32, front.mat, 0, 0, 0.098);
  plane(pivot, 3.79, 5.32, back.mat, 0, 0, -0.098).rotation.y = Math.PI;
  const strapArt = artwork(128, 512);
  const g = strapArt.ctx;
  g.fillStyle = "#18191a";
  g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 512; i += 4) {
    g.strokeStyle = "#333438";
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(128, i + 7);
    g.stroke();
  }
  for (const x of [8, 120]) {
    g.strokeStyle = "#777";
    g.setLineDash([9, 6]);
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 512);
    g.stroke();
  }
  g.translate(63, 256);
  g.rotate(-Math.PI / 2);
  g.fillStyle = "#f6f6ef";
  g.font = "bold 41px Arial";
  g.textAlign = "center";
  g.fillText("swaykit   ✳   swaykit", 0, 14);
  strapArt.texture.wrapT = THREE.RepeatWrapping;
  const weave = s.keep(
    new THREE.MeshStandardMaterial({
      map: strapArt.texture,
      roughness: 0.94,
      side: THREE.DoubleSide,
    }),
  );
  const ribbon = new THREE.PlaneGeometry(1, 1, 4, 36);
  const strap = add(scene, ribbon, weave, 0, 0, 0, "clip");
  strap.frustumCulled = false;
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    d = new THREE.Vector3();
  const curve = new THREE.CubicBezierCurve3(a, b, c, d);
  const at = new THREE.Vector3(),
    side = new THREE.Vector3(),
    tangent = new THREE.Vector3();
  function bend() {
    a.set(0, 7.9, -0.7);
    b.set(-0.65, 5.2, -0.4);
    d.set(0, 0.78, 0).applyQuaternion(badge.quaternion).add(badge.position);
    c.set(0, 1.85, 0).applyQuaternion(badge.quaternion).add(badge.position);
    strapArt.texture.repeat.y = curve.getLength() / 3.3;
    for (let row = 0; row <= 36; row++) {
      const t = row / 36;
      curve.getPoint(t, at);
      curve.getTangent(t, tangent);
      side.set(-tangent.y, tangent.x, 0).normalize();
      for (let j = 0; j <= 4; j++) {
        const u = (j - 2) * 0.2;
        ribbon.attributes.position.setXYZ(
          row * 5 + j,
          at.x + side.x * u,
          at.y + side.y * u,
          at.z + u * (1 - t) * Math.sin(6 * t) * 0.9 - u * u * 0.32,
        );
      }
    }
    ribbon.attributes.position.needsUpdate = true;
    ribbon.computeVertexNormals();
    ribbon.computeBoundingSphere();
  }
  let portrait: HTMLImageElement | undefined;
  let portraitSrc = "";
  function print() {
    if (portraitSrc !== v.imageSrc) {
      portraitSrc = String(v.imageSrc);
      if (portrait) portrait.onload = null;
      portrait = undefined;
      if (portraitSrc) {
        portrait = new Image();
        portrait.crossOrigin = "anonymous";
        portrait.onload = () => {
          print();
          s.redraw();
        };
        portrait.src = portraitSrc;
      }
    }
    const dark = v.finish === "carbon";
    const paper = dark ? "#161718" : "#efeee8",
      type = dark ? "#f8f8f4" : "#141518";
    shell.material = dark ? ink : white;
    slot.material = s.rubber;
    for (const sheet of [front, back]) {
      const face = sheet === front,
        ctx = sheet.ctx;
      const bg = face ? paper : type,
        fg = face ? type : paper;
      ctx.clearRect(0, 0, 768, 1080);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(0, 0, 768, 1080, 20);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = "left";
      ctx.font = "bold 34px Arial";
      ctx.fillText("swaykit", 46, 82);
      ctx.textAlign = "right";
      ctx.font = "21px monospace";
      ctx.fillText("SK—026", 722, 78);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(46, 132);
      ctx.lineTo(722, 132);
      ctx.stroke();
      if (face) {
        ctx.save();
        ctx.translate(384, 451);
        if (portrait?.complete && portrait.naturalWidth) {
          const side = Math.min(portrait.naturalWidth, portrait.naturalHeight);
          ctx.beginPath();
          ctx.roundRect(-269, -269, 538, 538, 22);
          ctx.clip();
          ctx.drawImage(
            portrait,
            (portrait.naturalWidth - side) / 2,
            (portrait.naturalHeight - side) / 2,
            side,
            side,
            -269,
            -269,
            538,
            538,
          );
        } else {
          ctx.rotate(-0.44);
          ctx.lineWidth = 4.3;
          for (let i = 0; i < 52; i++) {
            const t = (i * Math.PI) / 26;
            ctx.beginPath();
            ctx.ellipse(
              171 * Math.cos(t),
              126 * Math.sin(t),
              123,
              79,
              t + Math.sin(t * 2) * 0.75,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
          }
        }
        ctx.restore();
        ctx.textAlign = "left";
        ctx.font = "bold 92px Arial";
        ctx.fillText(String(v.name), 46, 866, 676);
        ctx.font = "28px monospace";
        ctx.fillText(String(v.role).toUpperCase(), 48, 925, 675);
        ctx.fillRect(46, 977, 676, 2);
        ctx.font = "bold 21px monospace";
        ctx.fillText("ALL ACCESS", 46, 1034);
        ctx.textAlign = "right";
        ctx.fillText("01 / 09", 722, 1034);
      } else {
        ctx.textAlign = "left";
        ctx.font = "bold 138px Arial";
        ctx.fillText("All", 44, 320);
        ctx.fillText("access.", 44, 450);
        ctx.font = "30px monospace";
        ctx.fillText(String(v.name), 46, 594, 676);
        for (let i = 0; i < 666;) {
          const w = 2 + ((i * i + 3 * i + 71) % 9);
          ctx.fillRect(48 + i, 736, w, 210);
          i += w + 3 + (i % 6);
        }
        ctx.font = "24px monospace";
        ctx.fillText("S K   0 2 6   0 1 0 9", 46, 1010);
      }
      const shine = ctx.createLinearGradient(15, 0, 760, 1050);
      shine.addColorStop(0, "#ffffff23");
      shine.addColorStop(0.48, "#ffffff01");
      shine.addColorStop(0.9, "#ffffff12");
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, 768, 1080);
      sheet.texture.needsUpdate = true;
    }
  }
  print();
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    roll = 0,
    spin = 0,
    flip = v.back ? Math.PI : 0,
    flipRate = 0,
    reach = 0;
  let originX = 0,
    originY = 0;
  const turn = () => s.set({ back: !v.back });
  const throwCard = (speed: number) => {
    vx = speed;
    spin = speed * 0.24;
  };
  return {
    press() {
      originX = x;
      originY = y;
    },
    release(e, cancelled) {
      if (!cancelled && !e.moved && e.age < 0.36) turn();
    },
    key(k) {
      if (k === " " || k === "Enter" || k === "flip") turn();
      if (k === "swing" || k === "ArrowRight" || k === "ArrowLeft")
        throwCard(k === "ArrowLeft" ? -10 : 10);
      if (k === "Home") {
        x = y = vx = vy = spin = roll = 0;
      }
    },
    sync: print,
    dispose() {
      if (portrait) portrait.onload = null;
    },
    draw(dt, press, reduced) {
      const tx = press
        ? THREE.MathUtils.clamp(originX + press.dx, -1.49, 1.49)
        : 0;
      const ty = press
        ? THREE.MathUtils.clamp(originY + press.dy, -0.29, 1.75)
        : 0;
      const target = v.back ? Math.PI : 0;
      const damping = reduced ? 18 : 3 + Number(v.damping) * 0.095;
      const n = Math.ceil(dt * 120) || 1;
      for (let j = 0; j < n; j++) {
        const h = dt / n;
        vx += ((tx - x) * (press ? 275 : 33) - vx * (press ? 26 : damping)) * h;
        vy += ((ty - y) * (press ? 280 : 97) - vy * (press ? 27 : 14)) * h;
        x = THREE.MathUtils.clamp(x + vx * h, -1.55, 1.55);
        y = THREE.MathUtils.clamp(y + vy * h, -0.31, 1.78);
        const angle = THREE.MathUtils.clamp(
          x * 0.085 - vx * 0.026,
          -0.31,
          0.31,
        );
        spin += ((angle - roll) * 73 - spin * (reduced ? 20 : 7)) * h;
        roll += spin * h;
        flipRate += ((target - flip) * 107 - flipRate * 15) * h;
        flip += flipRate * h;
      }
      if (reduced) {
        flip = target;
        flipRate = 0;
      }
      reach += ((press ? 1 : 0) - reach) * (1 - Math.exp(-dt * 15));
      badge.position.set(x, 2.29 + y, reach * 0.58);
      badge.rotation.z = -0.11 + roll;
      pivot.rotation.set(
        0.07 + reach * 0.18,
        flip - 0.22 + x * 0.3 + reach * 0.32,
        0,
      );
      pivot.scale.setScalar(1 + reach * 0.05);
      shadow.position.x = x * 0.8;
      shadow.scale.x = 1 - 0.26 * y;
      shadow.material.opacity = (0.33 - y * 0.13) * (1 - 0.42 * reach);
      bend();
      return (
        Math.abs(x) +
          Math.abs(y) +
          Math.abs(vx) +
          Math.abs(vy) +
          Math.abs(roll) +
          Math.abs(spin) +
          Math.abs(flip - target) +
          Math.abs(flipRate) +
          reach >
        0.004
      );
    },
  };
});

export default function SwingPass({
  name = "Alex Morgan",
  role = "Creative developer",
  finish = "carbon",
  damping = 36,
  back = false,
  imageSrc = "",
  ...events
}: InstrumentProps & {
  imageSrc?: string;
  name?: string;
  role?: string;
  finish?: "carbon" | "paper";
  damping?: number;
  back?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      settings={{ name, role, finish, damping, back, imageSrc }}
      setup={setupPass}
      description="Pass. Tap to flip. Hold to lift, drag and release to swing. Space flips and left or right swings."
    />
  );
}
