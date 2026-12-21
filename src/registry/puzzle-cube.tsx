"use client";
import * as React from "react";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { scrambleTurns, undoTurns, type CubeTurn } from "../lib/cube-turns";

const cubePalettes = {
  classic: [0xff4b24, 0xff9929, 0xfff9e8, 0xffd213, 0x1d67ff, 0x21ae66],
  sherbet: [0xff8196, 0xa891ee, 0xffeda2, 0xffab68, 0x3fcba8, 0x70acff],
  mineral: [0xcd6b36, 0x87432e, 0xe1e1cd, 0xa48250, 0x486461, 0x292c33],
};
const setupCube = objectStage(8.65, 8.75, (s) => {
  const cube = s.group(s.scene, 0, 0.24, 0);
  const shadow = s.pool(s.scene, 7.7, 1.58, 0, -3.57, -4, "#15182a", 0.38);
  const axes = ["x", "y", "z"] as const;
  const pitch = 1.48,
    quarter = Math.PI / 2;
  const pieces: THREE.Group[] = [];
  const colors = cubePalettes.classic.map((c) => s.finish(c, 0.07, 0.235));
  const core = s.finish(0x111214, 0.15, 0.31);
  const faces: { node: THREE.Mesh; piece: THREE.Group }[] = [];
  const stamp = s.artwork(256, 256);
  const c = stamp.ctx;
  c.strokeStyle = "#17181b";
  c.lineWidth = 18;
  for (let i = 0; i < 3; i++) {
    const h = 103 + i * 32;
    c.beginPath();
    c.moveTo(44, h + 15);
    c.bezierCurveTo(99, h - 56, 133, h + 51, 212, h - 22);
    c.stroke();
  }
  const mark = s.plane(cube, 1.08, 1.08, stamp.mat);
  for (let x = -1; x < 2; x++)
    for (let y = -1; y < 2; y++)
      for (let z = -1; z < 2; z++) {
        if (!x && !y && !z) continue;
        const p = s.group(cube, x * pitch, y * pitch, z * pitch);
        pieces.push(p);
        s.box(p, 1.463, 1.463, 1.463, 0.17, core);
        for (const [i, axis] of axes.entries()) {
          const sign = Math.sign(p.position[axis]);
          if (!sign) continue;
          const normal = new THREE.Vector3();
          normal[axis] = sign;
          const plate = s.box(
            p,
            1.357,
            1.357,
            0.126,
            0.062,
            colors[2 * i + Number(sign < 0)],
            0,
            0,
            0,
            "face" + faces.length,
          );
          plate.position.copy(normal).multiplyScalar(0.695);
          plate.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 0, 1),
            normal,
          );
          if (x === 0 && y === 1 && z === 0) {
            plate.add(mark);
            mark.position.z = 0.065;
            mark.rotation.z = 0.04;
          }
          faces.push({ node: plate, piece: p });
        }
      }
  let rx = 0.54,
    ry = -0.62,
    yaw = ry,
    tilt = rx;
  const sync = () => {
    const palette =
      cubePalettes[s.values.palette as keyof typeof cubePalettes] ??
      cubePalettes.classic;
    colors.forEach((m, i) => m.color.setHex(palette[i]));
    core.color.setHex(s.values.body === "ivory" ? 0xf5f0de : 0x111214);
    mark.visible = !!s.values.mark;
  };
  sync();
  const spindle = s.group(cube);
  let history: CubeTurn[] = [],
    queue: CubeTurn[] = [],
    active: CubeTurn | undefined;
  let progress = 0,
    manual = false,
    settling = false,
    reverting = false,
    turnBack = false;
  const basis = (a: CubeTurn["axis"]) => {
    const v = new THREE.Vector3();
    v[a] = 1;
    return v;
  };
  function begin(t: CubeTurn) {
    active = t;
    progress = 0;
    turnBack = false;
    settling = false;
    for (const p of pieces) {
      if (Math.round(p.position[t.axis] / pitch) === t.slice) spindle.add(p);
    }
  }
  function finish() {
    if (!active) return;
    const t = active;
    spindle.rotation[t.axis] = turnBack ? 0 : t.direction * quarter;
    // Reparent in local cube space and snap to the integer lattice after each turn.
    for (const p of [...spindle.children]) {
      p.position
        .applyQuaternion(spindle.quaternion)
        .divideScalar(pitch)
        .round()
        .multiplyScalar(pitch);
      p.quaternion.premultiply(spindle.quaternion).normalize();
      cube.add(p);
    }
    spindle.rotation.set(0, 0, 0);
    if (!turnBack) {
      if (reverting) history.pop();
      else history.push(t);
    }
    active = undefined;
    if (!queue.length) reverting = false;
  }
  let picked: (typeof faces)[number] | undefined,
    normal = new THREE.Vector3(),
    along = new THREE.Vector2();
  let startYaw = 0,
    startTilt = 0,
    orbit = false;
  function key(k: string) {
    if (k === "ArrowLeft") yaw -= quarter;
    if (k === "ArrowRight") yaw += quarter;
    if (k === "ArrowUp") tilt = Math.min(1.4, tilt + 0.58);
    if (k === "ArrowDown") tilt = Math.max(-1.4, tilt - 0.58);
    if (active || picked || queue.length) return;
    if (k === "mix") queue = scrambleTurns(14);
    if (k === "Home" || k === "solve") {
      queue = undoTurns(history);
      reverting = queue.length > 0;
    }
    if (k === "undo" && history.length) {
      queue = undoTurns(history.slice(-1));
      reverting = true;
    }
    if (k === " " || k === "Enter")
      begin({ axis: "z", slice: 1, direction: -1 });
    if (k === "Home" || k === "reset-view") {
      yaw = -0.62;
      tilt = 0.54;
    }
  }
  return {
    key,
    sync,
    press(e) {
      if (active || queue.length) return;
      picked = faces[Number(e.part.slice(4))];
      orbit = !!s.values.orbit;
      startTilt = tilt = rx;
      startYaw = yaw = ry;
      normal
        .set(0, 0, 1)
        .applyQuaternion(picked.node.quaternion)
        .applyQuaternion(picked.piece.quaternion)
        .round();
    },
    drag(e) {
      if (!picked) return;
      if (orbit) {
        yaw = startYaw + e.dx * 0.55;
        tilt = THREE.MathUtils.clamp(startTilt - e.dy * 0.48, -1.49, 1.49);
        return;
      }
      const delta = new THREE.Vector2(e.dx, e.dy);
      if (!active) {
        if (delta.length() < 0.16) return;
        // Project the two possible tangents into the user's current camera view.
        let score = -1,
          selected: CubeTurn | undefined;
        for (const a of axes) {
          if (normal[a]) continue;
          const tangent = basis(a)
            .cross(normal)
            .applyQuaternion(cube.quaternion)
            .applyQuaternion(s.camera.quaternion.clone().invert());
          const line = new THREE.Vector2(tangent.x, tangent.y).normalize();
          const dot = delta.dot(line);
          if (Math.abs(dot) > score) {
            score = Math.abs(dot);
            selected = {
              axis: a,
              slice: Math.round(picked.piece.position[a] / pitch),
              direction: Math.sign(dot) || 1,
            };
            along.copy(line).multiplyScalar(selected.direction);
          }
        }
        if (selected) {
          begin(selected);
          manual = true;
        }
      }
      if (manual)
        progress = THREE.MathUtils.clamp(delta.dot(along) / 2.45, 0, 1);
    },
    release(e, cancelled) {
      if (!picked) return;
      if (manual) {
        turnBack = cancelled || progress < 0.16;
        manual = false;
        settling = true;
      } else if (!orbit && !cancelled && !e.moved) {
        const a = axes.find((a) => normal[a])!;
        begin({ axis: a, slice: normal[a], direction: -normal[a] });
      }
      picked = undefined;
    },
    draw(dt, _held, reduced) {
      const blend = reduced ? 1 : 1 - Math.exp(-dt * 17);
      rx += (tilt - rx) * blend;
      ry += (yaw - ry) * blend;
      cube.rotation.set(rx, ry, -0.046, "ZXY");
      shadow.scale.x = 1 - 0.13 * Math.sin(ry * 2) ** 2;
      if (!active && queue.length) begin(queue.shift()!);
      if (active) {
        const target = turnBack ? 0 : 1;
        if (!manual) {
          const stride = reduced
            ? 1
            : dt * Number(s.values.speed) * (queue.length ? 9 : 4.8);
          progress +=
            Math.sign(target - progress) *
            Math.min(stride, Math.abs(target - progress));
        }
        const amount =
          manual || settling
            ? progress
            : progress * progress * (3 - 2 * progress);
        spindle.rotation[active.axis] = amount * active.direction * quarter;
        if (!manual && Math.abs(progress - target) < 0.0001) finish();
      }
      return (
        !!active ||
        !!queue.length ||
        Math.abs(rx - tilt) + Math.abs(ry - yaw) > 0.001
      );
    },
  };
});

export default function PuzzleCube({
  palette = "classic",
  body = "graphite",
  mark = true,
  speed = 1,
  action,
  onSnapshot,
  ...events
}: InstrumentProps & {
  palette?: keyof typeof cubePalettes;
  body?: "ivory" | "graphite";
  mark?: boolean;
  speed?: number;
}) {
  const [orbit, setOrbit] = React.useState(false);
  const [request, send] = React.useState<{ name: string }>();
  React.useEffect(() => {
    if (action) send(action);
  }, [action]);
  return (
    <div
      data-sk-cube=""
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
        justifyContent: "center",
        minHeight: 222,
        aspectRatio: "1.42",
      }}
    >
      <style>{`
      [data-sk-cube] [data-instrument]{min-height:0!important;flex:1}
      [data-sk-cube] nav{display:flex;gap:2px;align-items:center;justify-content:center;height:52px;flex:none;max-width:100%;position:relative;}
      [data-sk-cube] button{background:none;border:0;font:550 12px system-ui;color:inherit;cursor:pointer;padding:0 clamp(5px,2vw,13px);min-height:44px;min-width:44px;border-radius:44px;touch-action:manipulation}
      [data-sk-cube] button:hover{background:#8882}
      [data-sk-cube] button[aria-pressed]{box-shadow:inset 0 0 0 1px #8885;padding-inline:15px}
      [data-sk-cube] button[aria-pressed=true]{background:#7776}
    `}</style>
      <InstrumentFrame
        {...events}
        setup={setupCube}
        settings={{ palette, body, mark, speed, orbit }}
        action={request}
        onSnapshot={onSnapshot}
        description="Puzzle cube. Drag a row or tap a face to twist. Arrow keys rotate the view. Space turns the front. Home solves."
      />
      {!onSnapshot && (
        <nav aria-label="Cube actions">
          <button
            type="button"
            aria-pressed={orbit}
            title={
              orbit ? "Switch to twisting rows" : "Switch to rotating the cube"
            }
            onClick={() => setOrbit(!orbit)}
          >
            {orbit ? "Rotate" : "Twist"}
          </button>
          <button type="button" onClick={() => send({ name: "mix" })}>
            Mix
          </button>
          <button type="button" onClick={() => send({ name: "undo" })}>
            Undo
          </button>
          <button type="button" onClick={() => send({ name: "solve" })}>
            Solve
          </button>
        </nav>
      )}
    </div>
  );
}
