"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { televisionScreen } from "../lib/television-screen";

const setupTelevision = objectStage(9.35, 8.4, (s) => {
  const { group, box, disc, add, chrome, ink, rubber, values: v } = s;
  const rig = group(s.scene, 0, -0.57);
  rig.rotation.set(0.15, -0.31, 0);
  const shell = s.finish(0xda4b16, 0.21, 0.245),
    charcoal = s.finish(0x262627, 0.28, 0.44),
    trim = s.finish(0xc4bdb0, 0.76, 0.29),
    red = s.finish(0xc8220c, 0.26, 0.26);
  s.pool(rig, 11, 6.5, 0, -2.65, 0, "#180e07", 0.54).rotation.x = -Math.PI / 2;
  box(rig, 6.87, 4.56, 3.01, 0.46, ink, 0, 0, -0.28, "case");
  box(rig, 7.12, 4.77, 2.94, 0.53, shell, 0, 0, 0.19, "case");
  box(rig, 6.74, 4.35, 0.26, 0.13, chrome, 0, 0, 1.595);
  box(rig, 6.63, 4.25, 0.22, 0.11, rubber, 0, 0, 1.64);
  box(rig, 4.95, 4.15, 0.18, 0.09, charcoal, -0.794, 0, 1.701);
  for (const x of [-2.65, 2.65]) {
    for (const z of [-1.03, 1.03]) {
      disc(rig, 0.3, 0.33, rubber, x, -2.47, z);
      disc(rig, 0.31, 0.07, trim, x, -2.43, z);
    }
  }
  for (let i = 0; i < 16; i++)
    box(rig, 0.025, 2.75, 0.05, 0.01, ink, 3.556, 0.17, -0.73 + i * 0.12);
  for (let i = 0; i < 21; i++)
    box(rig, 0.064, 0.018, 0.84, 0.008, ink, 0.61 + i * 0.11, 2.385, -0.05);
  const antenna = group(rig, -0.75, 2.38, -0.51);
  disc(antenna, 0.44, 0.12, rubber);
  disc(antenna, 0.37, 0.11, chrome, 0, 0.09);
  const ears = [-1, 1].map((sign) => {
    const arm = group(antenna, sign * 0.13, 0.13, 0);
    add(arm, new THREE.SphereGeometry(0.132), ink);
    disc(arm, 0.055, 1.3, chrome, 0, 0.65);
    disc(arm, 0.037, 1.38, trim, 0, 1.95);
    disc(arm, 0.069, 0.09, ink, 0, 1.28);
    disc(arm, 0.08, 0.17, ink, 0, 2.64);
    disc(arm, 0.22, 2.75, s.hidden, 0, 1.36, 0, "antenna");
    return arm;
  });
  const panel = group(rig, 2.477, 0, 1.755);
  box(panel, 1.505, 4.11, 0.096, 0.04, charcoal);
  const labels = s.artwork(360, 960);
  const c = labels.ctx;
  c.textAlign = "center";
  c.fillStyle = "#e7e2cf";
  c.font = "bold italic 36px sans-serif";
  c.fillText("Swaykit", 180, 67);
  const knobs = [1.045, -0.237].map((y, i) => {
    const dial = group(panel, 0, y, 0.062);
    const knob = group(dial);
    const cy = 480 - y * 240;
    for (let j = 0; j <= 24; j++) {
      const a = (j * Math.PI) / 16 - Math.PI * 0.75;
      const r = j % 4 === 0 ? 14 : 6;
      c.fillRect(179 + Math.sin(a) * 133, cy - Math.cos(a) * 133 - r / 2, 4, r);
    }
    c.font = "bold 22px monospace";
    c.fillText(i === 0 ? "CHANNEL" : "BRIGHT", 180, cy + 137);
    disc(dial, 0.467, 0.05, rubber).rotation.x = Math.PI / 2;
    disc(knob, 0.422, 0.21, trim, 0, 0, 0.11).rotation.x = Math.PI / 2;
    disc(knob, 0.364, 0.065, ink, 0, 0, 0.231).rotation.x = Math.PI / 2;
    box(knob, 0.165, 0.754, 0.197, 0.048, chrome, 0, 0, 0.289);
    box(knob, 0.046, 0.205, 0.022, 0.007, red, 0, 0.24, 0.385);
    disc(
      dial,
      0.641,
      0.5,
      s.hidden,
      0,
      0,
      0.156,
      i === 0 ? "channel" : "brightness",
    ).rotation.x = Math.PI / 2;
    return knob;
  });
  for (let i = 0; i < 6; i++) {
    box(panel, 1.07, 0.051, 0.028, 0.014, rubber, 0, -0.904 - i * 0.096, 0.05);
  }
  c.font = "bold 20px monospace";
  c.fillText("POWER", 77, 906);
  s.plane(panel, 1.5, 4, labels.mat, 0, 0, 0.055);
  const indicator = s.keep(new THREE.MeshBasicMaterial({ toneMapped: false }));
  disc(panel, 0.068, 0.034, indicator, -0.42, -1.63, 0.061).rotation.x =
    Math.PI / 2;
  box(panel, 0.73, 0.388, 0.11, 0.048, rubber, 0.205, -1.74, 0.085);
  const powerButton = box(
    panel,
    0.64,
    0.298,
    0.207,
    0.039,
    red,
    0.205,
    -1.74,
    0.181,
  );
  box(panel, 1.35, 0.754, 0.38, 0, s.hidden, 0, -1.754, 0.09, "power");

  // Bend both the tube and its inset gasket to the same rounded aperture.
  const tube = s.artwork(480, 360);
  tube.mat.transparent = false;
  tube.mat.depthWrite = true;
  tube.texture.anisotropy = 1;
  tube.texture.generateMipmaps = false;
  tube.texture.minFilter = THREE.LinearFilter;
  for (const bezel of [true, false]) {
    const geo = new THREE.PlaneGeometry(2, 2, 48, 36);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      p.setXYZ(
        i,
        x * (1 - 0.02 * y * y - 0.061 * y ** 8),
        y * (1 - 0.033 * x * x - 0.081 * x ** 8),
        0.235 * (1 - x * x) * (1 - y * y),
      );
    }
    geo.computeVertexNormals();
    const surface = add(
      rig,
      geo,
      bezel ? rubber : tube.mat,
      -0.794,
      0,
      bezel ? 1.809 : 1.851,
      "screen",
    );
    surface.scale.set(bezel ? 2.414 : 2.324, bezel ? 1.934 : 1.835, 1);
    surface.castShadow = surface.receiveShadow = false;
  }
  const screen = televisionScreen(tube.ctx, v, () => {
    repaint = true;
    s.redraw();
  });
  let yaw = -0.31,
    pitch = 0.15,
    spread = 0.76,
    startSpread = 0,
    startChannel = 1,
    startBright = 90,
    startYaw = 0,
    startPitch = 0;
  let channel = Number(v.channel),
    brightness = Number(v.brightness),
    power = v.on ? 1 : 0,
    tuning = 0,
    held = false,
    elapsed = 0,
    repaint = true,
    lastChannel = channel;
  ears[0].rotation.z = spread + 0.068;
  function sync() {
    shell.color.set(
      v.finish === "graphite"
        ? 0x26272c
        : v.finish === "cream"
          ? 0xe1d8bc
          : 0xda4b16,
    );
    screen.sync();
    repaint = true;
  }
  sync();
  function tune(n: number) {
    s.set({ channel: THREE.MathUtils.euclideanModulo(n - 1, 4) + 1, on: true });
  }
  function brighten(n: number) {
    s.set({
      brightness: THREE.MathUtils.clamp(Math.round(n), 10, 100),
      on: true,
    });
    repaint = true;
  }
  function toggle() {
    s.set({ on: !v.on });
  }
  function unfreeze() {
    held = false;
    screen.freeze(false);
    repaint = true;
  }
  return {
    sync,
    press() {
      screen.retry();
      startChannel = Number(v.channel);
      startBright = Number(v.brightness);
      startYaw = yaw;
      startPitch = pitch;
      startSpread = spread;
    },
    drag(e) {
      if (e.part === "case") {
        yaw = THREE.MathUtils.clamp(startYaw + 0.23 * e.dx, -0.91, 0.91);
        pitch = THREE.MathUtils.clamp(startPitch - 0.15 * e.dy, -0.09, 0.29);
      }
      if (e.part === "antenna")
        spread = THREE.MathUtils.clamp(startSpread - e.dy * 0.3, 0.48, 1.24);
      if (e.part === "brightness") brighten(startBright + 40 * (e.dy + e.dx));
      if (e.part === "channel" || e.part === "screen")
        tune(startChannel + Math.round((e.dy + e.dx) / 0.69));
    },
    release(e, cancelled) {
      if (!cancelled && !e.moved && !held) {
        if (e.part === "power") toggle();
        if (e.part === "brightness")
          brighten(startBright >= 100 ? 30 : startBright + 10);
        if (e.part === "channel" || e.part === "screen")
          tune(v.on ? startChannel + 1 : startChannel);
        if (e.part === "antenna") spread = spread > 0.8 ? 0.55 : 1.11;
      }
      unfreeze();
    },
    key(k) {
      screen.retry();
      if (k === " ") toggle();
      if (k === "ArrowLeft" || k === "ArrowRight" || k === "Enter")
        tune(Number(v.channel) + (k === "ArrowLeft" ? -1 : 1));
      if (k === "ArrowUp" || k === "ArrowDown")
        brighten(Number(v.brightness) + (k === "ArrowUp" ? 5 : -5));
      if (k === "Home") {
        yaw = -0.31;
        pitch = 0.15;
        spread = 0.76;
        tune(1);
      }
    },
    draw(dt, press, reduced) {
      if (
        press?.part === "screen" &&
        !held &&
        !press.moved &&
        press.age > 0.36
      ) {
        held = true;
        screen.freeze(true);
        repaint = true;
      }
      if (lastChannel !== v.channel) {
        lastChannel = Number(v.channel);
        tuning = reduced ? 0 : 0.16;
        repaint = true;
      }
      const k = reduced ? 1 : 1 - Math.exp(-dt * 16);
      channel += (Number(v.channel) - channel) * k;
      brightness += (Number(v.brightness) - brightness) * k;
      rig.rotation.x += (pitch - rig.rotation.x) * k;
      rig.rotation.y += (yaw - rig.rotation.y) * k;
      knobs[0].rotation.z = ((2.5 - channel) * Math.PI) / 2;
      knobs[1].rotation.z = ((55 - brightness) * Math.PI) / 60;
      indicator.color.set(v.on ? 0xff7438 : 0x4e1a15);
      const button = press?.part === "power" ? 0.092 : v.on ? 0.154 : 0.193;
      powerButton.position.z += (button - powerButton.position.z) * k;
      const arm = spread + 0.068;
      ears[0].rotation.z += (arm - ears[0].rotation.z) * k;
      ears[1].rotation.z = -ears[0].rotation.z + 0.136;
      // Retract the aerials a little as they swing upright or the cabinet tilts.
      for (const ear of ears) {
        const vertical = Math.cos(ear.rotation.z);
        const clearance =
          2.12 - Math.abs(rig.rotation.y * rig.rotation.x) * 1.5;
        ear.scale.y = Math.min(1, clearance / (2.725 * vertical));
      }
      const target = v.on ? 1 : 0;
      const transition = Math.abs(target - power) > 0.002;
      power = transition ? power + (target - power) * k : target;
      elapsed += dt;
      if (tuning > 0) {
        tuning = Math.max(0, tuning - dt);
        repaint = true;
      }
      if (repaint || transition || (!held && v.on && elapsed >= 1 / 24)) {
        screen.paint(elapsed, tuning > 0, power, reduced);
        tube.texture.needsUpdate = true;
        elapsed = 0;
        repaint = false;
      }
      return (
        Boolean(
          v.on && !held && (!reduced || (v.channel === 2 && v.videoSrc)),
        ) ||
        tuning > 0 ||
        transition ||
        Math.abs(arm - ears[0].rotation.z) +
          Math.abs(button - powerButton.position.z) +
          Math.abs(yaw - rig.rotation.y) +
          Math.abs(pitch - rig.rotation.x) >
          0.001
      );
    },
    deactivate: screen.pause,
    dispose: screen.dispose,
  };
});
export default function CrtTelevision({
  imageSrc = "",
  videoSrc = "",
  finish = "tangerine",
  channel = videoSrc && !imageSrc ? 2 : 1,
  brightness = 90,
  scanlines = 36,
  mono = false,
  on = true,
  ...events
}: InstrumentProps & {
  imageSrc?: string;
  videoSrc?: string;
  finish?: "tangerine" | "cream" | "graphite";
  channel?: number;
  brightness?: number;
  scanlines?: number;
  mono?: boolean;
  on?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTelevision}
      settings={{
        imageSrc,
        videoSrc,
        finish,
        channel,
        brightness,
        scanlines,
        mono,
        on,
      }}
      description="Television. Tap the screen to change channels, hold to freeze, or drag the cabinet to rotate. Left and right tune, up and down adjust brightness, Space toggles power. Channel 1 shows photos, channel 2 plays silent video."
    />
  );
}
