"use client";
import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { receiptArt } from "../lib/receipt-art";

function receiptMotor() {
  let context: AudioContext | undefined;
  function start() {
    if (!window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch {
      /* Audio is optional. */
    }
  }
  function play(kind: "feed" | "cut" | "key") {
    if (!context) return;
    const t = context.currentTime;
    const gain = context.createGain();
    const duration = kind === "cut" ? 0.156 : 0.043;
    gain.connect(context.destination);
    gain.gain.setValueAtTime(kind === "cut" ? 0.18 : 0.042, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    if (kind === "cut") {
      const b = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * duration),
        context.sampleRate,
      );
      const samples = b.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] =
          (Math.random() * 2 - 1) * (0.28 + 0.72 * Math.cos(i * 0.0027) ** 2);
      const noise = context.createBufferSource();
      noise.buffer = b;
      noise.connect(gain);
      noise.start();
    } else {
      const tone = context.createOscillator();
      tone.type = "sawtooth";
      tone.frequency.setValueAtTime(kind === "feed" ? 486 : 770, t);
      tone.frequency.exponentialRampToValueAtTime(
        kind === "feed" ? 193 : 60,
        t + duration,
      );
      tone.connect(gain);
      tone.start();
      tone.stop(t + duration);
    }
  }
  return {
    start,
    play,
    close() {
      void context?.close().catch(() => {});
    },
  };
}

function makePrinter(onPrint: (image: string) => void) {
  return objectStage(8.75, 9.82, (s) => {
    const {
      group,
      scene,
      box,
      disc,
      ink,
      rubber,
      chrome,
      artwork,
      plane,
      hidden,
      values: v,
    } = s;
    const { clamp, damp } = THREE.MathUtils;
    const shell = s.finish(0xe5dcca, 0.06, 0.38);
    const trim = s.finish(0x34353a, 0.35, 0.34);
    const amber = s.finish(0xff5111, 0.12, 0.25);
    const light = s.keep(
      new THREE.MeshBasicMaterial({ color: 0x8aff63, toneMapped: false }),
    );
    const rig = group(scene, 0, -1.98);
    rig.rotation.set(0.42, -0.35, 0);
    const audio = receiptMotor();
    const sounds = (key: "feed" | "cut" | "key") => {
      if (v.sound) audio.play(key);
    };
    const start = () => {
      if (v.sound) audio.start();
    };
    s.pool(rig, 10, 7.8, 0, -1.55, 0, "#1d1610", 0.54).rotation.x =
      -Math.PI / 2;
    for (const x of [-2.37, 2.37])
      for (const z of [-1.45, 1.45])
        disc(rig, 0.31, 0.25, rubber, x, -1.412, z);
    box(rig, 6.04, 0.32, 4, 0.14, ink, 0, -1.24, 0);
    box(rig, 6.22, 1.73, 4.14, 0.22, shell, 0, -0.349, 0, "case");
    box(rig, 6.154, 0.28, 4.078, 0.107, trim, 0, 0.474, 0);
    box(rig, 6.235, 0.715, 4.15, 0.185, shell, 0, 0.887, 0, "case");
    // The lid, rubber drive roller and serrated cutter.
    box(rig, 5.6, 0.287, 3.5, 0.14, trim, 0, 1.144, 0.01);
    box(rig, 5.514, 0.342, 1.558, 0.15, shell, 0, 1.233, -0.93, "case");
    box(rig, 5.545, 0.231, 1.529, 0.113, shell, 0, 1.296, 0.95, "case");
    box(rig, 4.812, 0.224, 0.516, 0.094, rubber, 0, 1.296, -0.025);
    const roller = disc(rig, 0.125, 4.53, trim, 0, 1.358, -0.158);
    roller.rotation.z = Math.PI / 2;
    for (let i = 0; i < 2; i++) {
      disc(
        rig,
        0.127,
        0.267,
        chrome,
        (i ? 1 : -1) * 2.224,
        1.344,
        -0.158,
      ).rotation.z = Math.PI / 2;
    }
    const teeth = new THREE.Shape();
    teeth.moveTo(-2.19, 0);
    for (let i = 0; i < 96; i++)
      teeth.lineTo(-2.19 + (4.38 * i) / 95, i % 2 ? 0.049 : 0);
    teeth.lineTo(2.19, -0.098);
    teeth.lineTo(-2.19, -0.098);
    teeth.closePath();
    s.add(
      rig,
      new THREE.ExtrudeGeometry(teeth, { depth: 0.037, bevelEnabled: false }),
      chrome,
      0,
      1.421,
      0.163,
    );
    // Fins, recessed fasteners and a slotted release tab on the casing.
    for (const k of [-1, 1]) {
      for (let i = 0; i < 13; i++)
        box(
          rig,
          0.036,
          0.782,
          0.071,
          0.015,
          trim,
          k * 3.106,
          -0.492,
          -1.449 + i * 0.16,
        );
      for (const z of [-1.61, 1.61]) {
        disc(rig, 0.08, 0.026, chrome, 3.118 * k, 0.18, z).rotation.z =
          Math.PI * 0.5;
        box(rig, 0.016, 0.02, 0.104, 0, ink, 3.134 * k, 0.18, z).rotation.x =
          0.72;
      }
      box(rig, 0.097, 0.433, 0.96, 0.048, ink, 3.103 * k, 0.875, 0.575);
      box(rig, 0.143, 0.342, 0.821, 0.042, trim, 3.135 * k, 0.851, 0.575);
      for (let i = 0; i < 3; i++)
        box(
          rig,
          0.022,
          0.044,
          0.68,
          0.008,
          ink,
          k * 3.204,
          0.77 + i * 0.084,
          0.575,
        );
    }
    // Front panel recessed into the textured enclosure.
    box(rig, 5.462, 1.076, 0.097, 0.048, trim, 0, -0.313, 2.044);
    box(rig, 5.39, 1.009, 0.078, 0.039, ink, 0, -0.313, 2.067);
    const badge = artwork(952, 194);
    const print = badge.ctx;
    print.fillStyle = "#ff6428";
    for (let i = 0; i < 3; i++)
      print.fillRect(12, 48 + 36 * i, 77 - i * 15, 26);
    print.fillStyle = "#efece3";
    print.font = "900 83px sans-serif";
    print.fillText("P–80", 115, 115);
    print.font = "bold 27px monospace";
    print.fillText("THERMAL  /  80 MM", 122, 157);
    print.fillStyle = "#acaea9";
    print.fillText("READY", 536, 85);
    print.fillText("PAPER", 536, 150);
    plane(rig, 4.99, 1.016, badge.mat, 0, -0.313, 2.116);
    for (let i = 0; i < 2; i++) {
      const y = -0.174 - i * 0.335;
      disc(rig, 0.085, 0.037, trim, 0.145, y, 2.125).rotation.x = Math.PI * 0.5;
      disc(
        rig,
        0.059,
        0.044,
        i ? light : s.keep(new THREE.MeshBasicMaterial({ color: 0x9dff9b })),
        0.145,
        y,
        2.139,
      ).rotation.x = Math.PI * 0.5;
    }
    box(rig, 1.406, 0.837, 0.22, 0.086, rubber, 1.829, -0.313, 2.122);
    const key = group(rig, 1.829, -0.313, 2.269);
    box(key, 1.27, 0.69, 0.271, 0.097, amber);
    box(key, 1.684, 1.222, 0.44, 0, hidden, 0, 0, 0, "feed");
    const glyph = artwork(412, 185);
    glyph.ctx.fillStyle = "#231c14";
    glyph.ctx.font = "bold 92px sans-serif";
    glyph.ctx.textAlign = "center";
    glyph.ctx.fillText("FEED", 206, 125);
    plane(key, 1.09, 0.49, glyph.mat, 0, 0, 0.137);
    const decal = artwork(1024, 220);
    decal.ctx.fillStyle = "#ffffff";
    decal.ctx.font = "bold 84px monospace";
    decal.ctx.fillText("SWAYKIT", 26, 142);
    for (let i = 0; i < 22; i++) {
      const x = 464 + i * 25;
      decal.ctx.fillRect(x, 60, 6, i % 5 === 0 ? 94 : 51);
    }
    plane(rig, 4.875, 1.047, decal.mat, 0, 1.414, 0.934).rotation.x =
      -Math.PI / 2;
    // Internal stock. The top edge moves out first. Only the visible fraction
    // of its UV coordinates passes through the slot during a feed.
    const roll = artwork(800, 1000);
    const paper = s.finish(0xebe9df, 0, 0.84);
    paper.map = roll.texture;
    paper.side = THREE.DoubleSide;
    const sheet = new THREE.PlaneGeometry(4, 5, 80, 32);
    const receipt = s.add(rig, sheet, paper, 0, 1.388, 0.045, "paper");
    receipt.frustumCulled = false;
    let serial = 1,
      date = new Date(),
      photo: HTMLImageElement | undefined,
      source = "",
      last = "";
    function paint() {
      const color =
        v.ink === "indigo"
          ? "#142883"
          : v.ink === "cranberry"
            ? "#871126"
            : "#141417";
      receiptArt(
        roll.ctx,
        String(v.heading),
        String(v.message),
        color,
        serial,
        date,
        photo,
      );
      roll.texture.needsUpdate = true;
    }
    function sync() {
      const dark = v.finish === "graphite";
      shell.color.setHex(
        dark
          ? 0x555659
          : v.finish === "sage"
            ? 0x87a39a
            : v.finish === "tangerine"
              ? 0xe96a2b
              : 0xe3dbca,
      );
      decal.mat.color.setHex(dark ? 0xffffff : 0x292a27);
      amber.color.setHex(v.finish === "tangerine" ? 0xffc453 : 0xff5910);
      if (source !== v.imageSrc) {
        if (photo) photo.onload = photo.onerror = null;
        source = String(v.imageSrc);
        photo = undefined;
        if (source) {
          photo = new Image();
          photo.crossOrigin = "anonymous";
          photo.onload = photo.onerror = () => {
            paint();
            s.redraw();
          };
          photo.src = source;
        }
      }
      const text = JSON.stringify([v.heading, v.message, v.ink, source]);
      if (text !== last) {
        last = text;
        paint();
      }
    }
    sync();
    let feed = 1,
      cut = false,
      display = 0,
      pullX = 0,
      pullY = 0,
      rip = 0,
      yaw = -0.35,
      initialYaw = yaw,
      keyTime = 0,
      clock = 0,
      tick = 0;
    function begin() {
      if (feed < 1) return;
      cut = false;
      display = 0;
      feed = 0.009;
      keyTime = 0.17;
      date = new Date();
      serial++;
      paint();
      sounds("key");
    }
    function tear() {
      if (feed < 1 || cut) return;
      cut = true;
      rip = 0.15;
      sounds("cut");
    }
    function save() {
      if (feed < 1) return;
      const link = document.createElement("a");
      link.download = "receipt-" + String(serial).padStart(4, "0") + ".png";
      link.href = roll.ctx.canvas.toDataURL("image/png");
      link.click();
      sounds("key");
    }
    const take = new THREE.Vector3();
    const face = new THREE.Quaternion();
    const flat = new THREE.Quaternion();
    const slant = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      -0.065,
    );
    function bend() {
      const p = sheet.attributes.position,
        uv = sheet.attributes.uv;
      const flex = feed < 1 ? Math.sin(18 * clock) * 0.075 : 0;
      for (let row = 0; row <= 32; row++) {
        const q = 1 - row / 32,
          t = q * feed;
        const curl = (0.59 + flex) * t * t - 0.28 * Math.sin(t * Math.PI);
        for (let col = 0; col <= 80; col++) {
          const index = row * 81 + col;
          const u = col / 80 - 0.5;
          const y =
            5 * t +
            q * (pullY * 0.6 - pullX * u * 0.5) +
            (row === 0 || row === 32 ? (col % 2) * 0.051 : 0);
          const z =
            (1 - display) *
              (-curl + (u * u * 2 - 0.2) * t * 0.195 + pullY * q * 0.1) +
            rip * q * Math.sin(t * 10);
          p.setXYZ(index, 4 * u + q * pullX * 0.73, y, z);
          uv.setY(index, 1 - feed * (1 - q));
        }
      }
      p.needsUpdate = uv.needsUpdate = true;
      sheet.computeVertexNormals();
      sheet.computeBoundingSphere();
      // Separate the slip in camera space so it faces the reader at any orbit.
      const zoom = s.camera.zoom;
      take
        .set(-0.38 / zoom, -2.13 / zoom, -17)
        .applyMatrix4(s.camera.matrixWorld);
      rig.worldToLocal(take);
      face
        .copy(rig.quaternion)
        .invert()
        .multiply(s.camera.quaternion)
        .multiply(slant);
      receipt.position.set(0, 1.388, 0.045).lerp(take, display);
      receipt.quaternion.slerpQuaternions(flat, face, display);
      receipt.scale.setScalar(1 + (1.23 / zoom - 1) * display);
    }
    return {
      sync,
      press(e) {
        start();
        initialYaw = yaw;
        if (e.part === "feed") begin();
      },
      drag(e) {
        if (e.part === "case")
          yaw = clamp(initialYaw + e.dx * 0.31, -0.96, 0.96);
        if (e.part === "paper" && !cut && feed === 1) {
          pullX = clamp(e.dx, -1.1, 1.1);
          pullY = clamp(e.dy, -0.75, 0.95);
          if (Math.hypot(e.dx, e.dy) > 0.8) tear();
        }
      },
      release(e, cancelled) {
        if (cancelled || e.moved || e.part !== "paper") return;
        if (cut) save();
        else tear();
      },
      key(k) {
        start();
        if (k === " ") begin();
        if (k === "ArrowUp") tear();
        if (k === "Enter") save();
        if (k === "ArrowDown") cut = false;
        if (k === "ArrowLeft" || k === "ArrowRight")
          yaw = clamp(yaw + (k === "ArrowLeft" ? -0.13 : 0.13), -0.96, 0.96);
        if (k === "Home") {
          yaw = -0.35;
          cut = false;
        }
      },
      draw(dt, press, reduced) {
        clock += dt;
        const hold = press?.part === "feed";
        const speed = clamp(Number(v.speed), 0.5, 2);
        const target = cut ? 1 : 0;
        if (feed < 1) {
          const fast = hold && press.age > 0.24;
          feed = reduced
            ? 1
            : Math.min(1, feed + dt * (fast ? 1.76 : 0.69) * speed);
          tick -= dt;
          if (tick <= 0 && !reduced) {
            sounds("feed");
            tick = fast ? 0.042 : 0.078;
          }
          if (feed === 1) {
            sounds("key");
            onPrint(roll.ctx.canvas.toDataURL("image/png"));
          }
        }
        keyTime = Math.max(0, keyTime - dt);
        const keyZ = hold || keyTime ? 2.145 : 2.269;
        key.position.z = reduced ? keyZ : damp(key.position.z, keyZ, 32, dt);
        light.color.setHex(
          feed < 1
            ? Math.floor(clock * 14) % 2
              ? 0xff9419
              : 0x974416
            : 0x78ffa2,
        );
        const spring = (a: number, b: number, rate: number) =>
          reduced ? b : damp(a, b, rate, dt);
        rig.rotation.y = spring(rig.rotation.y, yaw, 14);
        if (press?.part !== "paper" || cut) {
          pullX = spring(pullX, 0, 20);
          pullY = spring(pullY, 0, 20);
        }
        rip = spring(rip, 0, 7);
        display = spring(display, target, 11);
        bend();
        return (
          feed < 1 ||
          keyTime > 0 ||
          Math.abs(display - target) +
            Math.abs(key.position.z - keyZ) +
            Math.abs(yaw - rig.rotation.y) +
            Math.abs(rip) +
            Math.abs(pullX) +
            Math.abs(pullY) >
            0.001
        );
      },
      dispose() {
        if (photo) photo.onload = photo.onerror = null;
        audio.close();
      },
    };
  });
}

export default function ReceiptPrinter({
  heading = "SWAYKIT",
  message = "Good things take time.",
  finish = "ivory",
  ink = "black",
  speed = 1,
  sound = true,
  imageSrc = "",
  onPrint,
  ...events
}: InstrumentProps & {
  heading?: string;
  message?: string;
  finish?: "ivory" | "graphite" | "sage" | "tangerine";
  ink?: "black" | "indigo" | "cranberry";
  speed?: number;
  sound?: boolean;
  imageSrc?: string;
  onPrint?: (png: string) => void;
}) {
  const printed = useRef(onPrint);
  useEffect(() => {
    printed.current = onPrint;
  }, [onPrint]);
  const [setup] = useState(() => makePrinter((png) => printed.current?.(png)));
  return (
    <InstrumentFrame
      {...events}
      settings={{ heading, message, finish, ink, speed, sound, imageSrc }}
      setup={setup}
      description="Receipt printer. Tap Feed or Space to print. Hold Feed for faster printing. Pull or tap the paper, or press Up to tear. Tap the torn receipt or press Enter to save the PNG. Drag the case or use Left and Right to rotate. Home resets the view."
    />
  );
}
