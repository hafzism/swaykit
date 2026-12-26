"use client";
import * as THREE from "three";
import * as React from "react";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";

const turn = Math.PI * 2;
const limitMinutes = (n: number) =>
  Math.max(0.25, Math.min(60, Math.round((n || 0.25) * 4) / 4));
const formatRemaining = (n: number) =>
  [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, "0")).join(":");

function timerStage(done: () => void) {
  return objectStage(8.64, 8.42, (s) => {
    const { group, box, artwork, plane, disc, add, values: v } = s;
    const feedback = deskFeedback(s.renderer.domElement);
    const enamel = s.keep(
      new THREE.MeshPhysicalMaterial({
        color: 0xd61710,
        metalness: 0.14,
        roughness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.14,
      }),
    );
    const satin = s.finish(0xbdbbb0, 0.81, 0.25),
      ivory = s.finish(0xf8edd0, 0.24, 0.31);
    const rig = group();
    const stand = group(rig, 0, -2.26, 0);
    for (const x of [-1.85, 1.85]) {
      for (const z of [-0.82, 0.82]) {
        disc(stand, 0.41, 0.28, s.rubber, x, -1.34, z);
        disc(stand, 0.44, 0.12, satin, x, -1.25, z);
      }
      const shade = s.pool(
        s.scene,
        2.7,
        0.59,
        x,
        -3.64,
        -0.95,
        "#3e1c0b",
        0.42,
      );
      shade.rotation.z = 0.042;
    }
    s.pool(s.scene, 8.8, 1.15, 0, -3.53, -1.25, "#2e1911", 0.34);
    box(stand, 5.64, 0.97, 2.9, 0.37, enamel, 0, -0.67, 0, "case");
    box(stand, 5.43, 0.158, 2.6, 0.079, satin, 0, -1.13, 0);
    box(stand, 5.23, 0.085, 2.39, 0.04, s.ink, 0, -1.22, 0);
    box(stand, 4.1, 1.38, 2.12, 0.66, enamel, 0, 0.29, 0);
    const housing = group(rig, 0, -0.04, 0);
    function turned(
      parent: THREE.Group,
      points: number[][],
      material: THREE.Material,
      z: number,
      part: string,
    ) {
      const profile = points.map(([r, y]) => new THREE.Vector2(r, y));
      const object = add(
        parent,
        new THREE.LatheGeometry(profile, 96),
        material,
        0,
        0,
        z,
        part,
      );
      object.rotation.x = Math.PI / 2;
      return object;
    }
    function button(
      parent: THREE.Group,
      r: number,
      d: number,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
      part = "",
    ) {
      const m = disc(parent, r, d, material, x, y, z, part);
      m.rotation.x = Math.PI / 2;
      return m;
    }
    const bell = group(housing, 0, 2.965, -0.02);
    disc(bell, 0.813, 0.27, s.ink);
    disc(bell, 0.771, 0.146, satin, 0, 0.162);
    disc(bell, 0.291, 0.228, s.chrome, 0, 0.317);
    const resetCap = group(bell, 0, 0.5);
    const cap = turned(
      resetCap,
      [
        [0, -0.149],
        [0.583, -0.149],
        [0.68, -0.123],
        [0.704, -0.042],
        [0.704, 0.067],
        [0.69, 0.123],
        [0.62, 0.162],
        [0.32, 0.203],
        [0, 0.21],
      ],
      s.chrome,
      0,
      "reset",
    );
    cap.rotation.x = 0;
    box(resetCap, 1.92, 0.66, 1.59, 0, s.hidden, 0, 0, 0, "reset");
    turned(
      housing,
      [
        [0, -1.47],
        [1.84, -1.47],
        [2.29, -1.45],
        [2.51, -1.39],
        [2.73, -1.26],
        [2.9, -1.06],
        [3.01, -0.84],
        [3.07, -0.53],
        [3.075, 0.42],
        [3.041, 0.65],
        [2.945, 0.84],
        [2.796, 0.989],
        [2.619, 1.06],
        [0, 1.06],
      ],
      enamel,
      0,
      "case",
    );
    button(housing, 3.077, 0.054, s.ink, 0, 0, -0.36);
    button(housing, 3.078, 0.036, satin, 0, 0, -0.417);
    button(housing, 2.787, 0.106, s.ink, 0, 0, 1.011);
    turned(
      housing,
      [
        [2.54, -0.06],
        [2.737, -0.06],
        [2.77, 0.003],
        [2.77, 0.083],
        [2.723, 0.146],
        [2.668, 0.176],
        [2.579, 0.177],
        [2.517, 0.153],
        [2.496, 0.095],
        [2.496, 0.001],
      ],
      s.chrome,
      1.064,
      "dial",
    );
    const dial = group(housing, 0, 0, 1.143);
    button(dial, 2.526, 0.032, ivory, 0, 0, 0, "dial");
    button(dial, 2.52, 0.05, s.hidden, 0, 0, 0.1, "dial");
    const face = artwork(1024, 1024);
    plane(dial, 5.03, 5.03, face.mat, 0, 0, 0.023);
    const arc = artwork(768, 768);
    plane(dial, 5.03, 5.03, arc.mat, 0, 0, 0.031);
    const c = face.ctx;
    c.translate(512, 512);
    const glass = c.createRadialGradient(0, -40, 271, 0, 0, 512);
    glass.addColorStop(0, "#f2ecdc");
    glass.addColorStop(0.85, "#f8f1e0");
    glass.addColorStop(0.96, "#ede3d1");
    glass.addColorStop(1, "#b4a890");
    c.fillStyle = glass;
    c.beginPath();
    c.arc(0, 0, 512, 0, turn);
    c.fill();
    c.fillStyle = "#231e1a";
    c.font = "bold 69px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 120; i++) {
      const a = (i * turn) / 120;
      c.save();
      c.rotate(a);
      const major = i % 10 === 0,
        minute = i % 2 === 0;
      const wide = major ? 9 : minute ? 5 : 3;
      c.fillStyle = i === 0 ? "#db210d" : "#241d18";
      c.fillRect(-wide / 2, -487, wide, major ? 53 : minute ? 37 : 18);
      if (major) {
        c.translate(0, -380);
        c.rotate(-a);
        c.fillText(String(i / 2), 0, 3);
      }
      c.restore();
    }
    c.strokeStyle = "#231e1a";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 324, 0, turn);
    c.stroke();
    c.font = "bold 29px Arial, sans-serif";
    c.fillText("S W A Y K I T", 0, -242);
    c.font = "bold 24px Arial, sans-serif";
    c.fillText("MINUTES", 0, 245);
    c.beginPath();
    c.arc(0, 0, 189, 0, turn);
    c.stroke();
    // A polished pointer sweeps the printed minute track. The control cap stays upright.
    const hand = group(dial, 0, 0, 0.081);
    const pointerShape = new THREE.Shape();
    pointerShape.moveTo(-0.112, 0.62);
    pointerShape.lineTo(0.112, 0.62);
    pointerShape.lineTo(0.031, 1.42);
    pointerShape.lineTo(0, 1.58);
    pointerShape.lineTo(-0.031, 1.42);
    pointerShape.closePath();
    const vermilion = s.finish(0xcc1307, 0.09, 0.23);
    add(
      hand,
      new THREE.ExtrudeGeometry(pointerShape, {
        depth: 0.041,
        bevelThickness: 0.008,
        bevelSize: 0.009,
        bevelSegments: 2,
      }),
      vermilion,
      0,
      0,
      0,
      "dial",
    );
    button(dial, 0.845, 0.13, s.ink, 0, 0, 0.105);
    button(dial, 0.811, 0.19, satin, 0, 0, 0.213);
    const grip = group(dial, 0, 0, 0.308);
    turned(
      grip,
      [
        [0, -0.097],
        [0.72, -0.097],
        [0.74, 0.07],
        [0.736, 0.127],
        [0.709, 0.179],
        [0.63, 0.227],
        [0, 0.227],
      ],
      s.ink,
      0,
      "start",
    );
    const teeth = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.031, 0.033, 0.161),
      satin,
      72,
    );
    for (let i = 0; i < teeth.count; i++) {
      const a = (i * turn) / teeth.count;
      teeth.setMatrixAt(
        i,
        new THREE.Matrix4()
          .makeRotationZ(-a)
          .setPosition(0.739 * Math.sin(a), 0.739 * Math.cos(a), 0.021),
      );
    }
    grip.add(teeth);
    button(grip, 0.622, 0.055, s.chrome, 0, 0, 0.221);
    button(grip, 0.568, 0.06, enamel, 0, 0, 0.242);
    button(grip, 0.895, 0.17, s.hidden, 0, 0, 0.382, "start");
    const icon = artwork(132, 132);
    plane(grip, 0.69, 0.69, icon.mat, 0, 0, 0.277);
    const display = artwork(352, 94);
    box(stand, 1.825, 0.59, 0.201, 0.092, satin, 0, -0.691, 1.455);
    box(stand, 1.763, 0.517, 0.119, 0.056, s.ink, 0, -0.691, 1.533);
    plane(stand, 1.644, 0.439, display.mat, 0, -0.691, 1.597, "start");
    box(stand, 2.2, 0.96, 0.28, 0, s.hidden, 0, -0.69, 1.593, "start");
    for (const side of [-1, 1]) {
      const x = side * 2.197;
      button(stand, 0.087, 0.047, s.chrome, x, -0.682, 1.46);
      box(stand, 0.12, 0.021, 0.018, 0, s.ink, x, -0.682, 1.49).rotation.z =
        side * 0.48;
    }

    let minutes = limitMinutes(Number(v.minutes));
    let remaining = minutes * 60000;
    let deadline = 0,
      timer: ReturnType<typeof setTimeout> | undefined;
    let ringing = 0,
      pressed = 0,
      orient = -0.31,
      startYaw = 0;
    let priorTime = -1,
      priorRun = false;
    let winding = false,
      candidate = minutes,
      wound = 0,
      previousAngle = 0;
    function recolour() {
      enamel.color.set(
        v.finish === "cream"
          ? 0xf2dcb1
          : v.finish === "mint"
            ? 0x5cada1
            : 0xda1a0b,
      );
    }
    function count() {
      return deadline ? Math.max(0, deadline - performance.now()) : remaining;
    }
    function stop() {
      clearTimeout(timer);
      remaining = count();
      deadline = 0;
    }
    // One wakeup per displayed second. The deadline still advances in background tabs.
    function tick() {
      const time = count();
      if (!time) {
        stop();
        s.set({ running: false });
        if (v.sound) feedback.strike("bell");
        ringing = 1.12;
        feedback.say("Time is up");
        s.redraw();
        done();
        return;
      }
      timer = setTimeout(tick, (time % 1000) + 3);
      s.redraw();
    }
    function begin() {
      deadline = performance.now() + (remaining || minutes * 60000);
      tick();
    }
    function toggleRun() {
      if (deadline) stop();
      else begin();
      s.set({ running: !!deadline });
      feedback.say(
        (deadline ? "Started " : "Paused ") +
          formatRemaining(Math.ceil(count() / 1000)),
      );
    }
    function wind(n: number) {
      stop();
      minutes = limitMinutes(n);
      remaining = minutes * 60000;
      s.set({ minutes, running: false });
      if (v.sound) feedback.strike("tick");
      feedback.say("Set to " + formatRemaining(Math.ceil(remaining / 1000)));
    }
    function drawTime(time: number) {
      const seconds = Math.ceil(time / 1000),
        running = !!deadline;
      if (seconds === priorTime && running === priorRun) return;
      priorTime = seconds;
      priorRun = running;
      const angle = (turn * seconds) / 3600;
      hand.rotation.z = -angle;
      const a = arc.ctx;
      a.clearRect(0, 0, 768, 768);
      a.beginPath();
      a.arc(384, 384, 224, -Math.PI / 2, angle - Math.PI / 2);
      a.strokeStyle = "#e33c1c";
      a.lineWidth = 21;
      a.stroke();
      arc.texture.needsUpdate = true;
      const d = display.ctx;
      d.clearRect(0, 0, 352, 94);
      d.font = "bold 90px monospace";
      d.fillStyle = seconds === 0 ? "#ff764f" : "#ffd98d";
      d.textAlign = "center";
      d.fillText(formatRemaining(seconds), 176, 78);
      display.texture.needsUpdate = true;
      const i = icon.ctx;
      i.clearRect(0, 0, 132, 132);
      i.fillStyle = "#fff5d6";
      if (running) {
        i.fillRect(25, 21, 30, 90);
        i.fillRect(77, 21, 30, 90);
      } else {
        i.beginPath();
        i.moveTo(32, 16);
        i.lineTo(112, 66);
        i.lineTo(32, 116);
        i.fill();
      }
      icon.texture.needsUpdate = true;
    }
    // Map a touch through the current orthographic camera back to the dial.
    const point = new THREE.Vector3(),
      direction = new THREE.Vector3();
    function angleAt(x: number, y: number) {
      point.set(x, y, 0).applyQuaternion(s.camera.quaternion);
      direction
        .copy(point)
        .add(s.camera.getWorldDirection(new THREE.Vector3()));
      dial.worldToLocal(point);
      dial.worldToLocal(direction);
      direction.sub(point);
      if (Math.abs(direction.z) > 1e-5)
        point.addScaledVector(direction, -point.z / direction.z);
      return Math.atan2(point.x, point.y);
    }
    recolour();
    if (v.running) begin();
    let soundEnabled = !!v.sound;
    return {
      sync() {
        recolour();
        if (minutes !== limitMinutes(Number(v.minutes))) {
          stop();
          minutes = limitMinutes(Number(v.minutes));
          remaining = minutes * 60000;
        }
        // A same-origin parent can start the timer or enable sound from its own controls.
        if (
          v.running &&
          v.sound &&
          (!deadline || !soundEnabled) &&
          navigator.userActivation?.isActive !== false
        )
          feedback.unlock();
        soundEnabled = !!v.sound;
        if (v.running && !deadline) begin();
        else if (!v.running && deadline) stop();
      },
      press(e) {
        if (v.sound) feedback.unlock();
        startYaw = orient;
        if (e.part === "dial") {
          winding = true;
          previousAngle = angleAt(e.x, e.y);
          wound = (previousAngle + turn) % turn;
          candidate = limitMinutes((wound * 60) / turn);
        }
      },
      drag(e) {
        if (e.part === "case")
          orient = THREE.MathUtils.clamp(startYaw + e.dx * 0.22, -0.84, 0.84);
        if (!winding) return;
        const next = angleAt(e.x, e.y);
        const change = next - previousAngle;
        wound = THREE.MathUtils.clamp(
          wound + Math.atan2(Math.sin(change), Math.cos(change)),
          0,
          turn,
        );
        previousAngle = next;
        const tickMark = limitMinutes((wound * 60) / turn);
        if (Math.floor(tickMark) !== Math.floor(candidate) && v.sound)
          feedback.strike("tick");
        candidate = tickMark;
      },
      release(e, cancelled) {
        winding = false;
        if (cancelled) return;
        if (e.part === "dial") wind(candidate);
        else if (!e.moved) {
          if (e.part === "reset") wind(minutes);
          else if (e.part === "start" || e.part === "case") toggleRun();
        }
      },
      key(k) {
        if (v.sound) feedback.unlock();
        if (k === "Enter" || k === " ") toggleRun();
        else if (k === "Home") {
          wind(minutes);
          orient = -0.31;
        } else if (k === "ArrowLeft" || k === "ArrowRight")
          wind(minutes + (k === "ArrowLeft" ? -0.25 : 0.25));
        else if (k === "ArrowUp" || k === "ArrowDown")
          wind(minutes + (k === "ArrowUp" ? 1 : -1));
      },
      draw(dt, press, reduced) {
        drawTime(winding ? candidate * 60000 : count());
        ringing = Math.max(0, ringing - dt);
        if (reduced) ringing = 0;
        const shake = ringing ** 2 * Math.sin(ringing * 56);
        rig.rotation.set(0.095, orient, shake * 0.015);
        resetCap.position.y = 0.5 - (press?.part === "reset" ? 0.167 : 0);
        resetCap.rotation.z = shake * 0.112;
        const target = press?.part === "start" ? 1 : 0;
        pressed = reduced
          ? target
          : THREE.MathUtils.damp(pressed, target, 23, dt);
        grip.position.z = 0.308 - 0.12 * pressed;
        return ringing > 0 || Math.abs(pressed - target) > 0.001;
      },
      dispose() {
        teeth.dispose();
        stop();
        feedback.dispose();
      },
    };
  });
}

export default function KitchenTimer({
  minutes = 25,
  running = false,
  sound = true,
  finish = "cherry",
  onFinish,
  ...events
}: InstrumentProps & {
  minutes?: number;
  running?: boolean;
  sound?: boolean;
  finish?: "cherry" | "mint" | "cream";
  onFinish?: () => void;
}) {
  const callback = React.useRef(onFinish);
  React.useEffect(() => {
    callback.current = onFinish;
  }, [onFinish]);
  const setup = React.useMemo(() => timerStage(() => callback.current?.()), []);
  return (
    <InstrumentFrame
      {...events}
      setup={setup}
      settings={{ finish, minutes, running, sound }}
      description="Kitchen timer. Wind the dial or use left and right for 15 seconds, up and down for minutes. Press the centre or Space to start and pause. Tap the top or Home to reset."
    />
  );
}
