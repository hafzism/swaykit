"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU, type ToyGesture } from "../lib/toy-shop";
const createMagnetFishing = toyStage(
  10.46,
  9.64,
  0.561,
  -0.064,
  -0.209,
  (s, kit) => {
    const {
      group,
      box,
      add,
      ink,
      chrome,
      white,
      hidden,
      finish,
      values: v,
    } = s;
    const {
      root,
      point,
      tint,
      cream,
      red,
      green,
      sun,
      brass,
      puck,
      rim,
      orb,
      panel,
      shade,
      hit,
    } = kit;
    puck(root, 4.728, 0.672, tint, 0, 0, -0.28, "pond");
    puck(root, 4.426, 0.073, finish(0x0475aa), 0, 0, 0.022);
    rim(root, 4.518, 0.174, tint, 0, 0, 0.027);
    rim(root, 4.246, 0.055, cream, 0, 0, 0.077);
    shade(12, 7, -2.76);
    for (let i = 0; i < 20; i++)
      rim(
        root,
        0.074 + 0.031 * (i % 3),
        0.024,
        finish(0x4fbecb),
        Math.cos(i) * ((i % 4) + 0.84),
        Math.sin(i) * ((i % 4) + 0.84),
        0.064,
      );
    const show = panel(root, 3.24, 0.78, 0, -4.34, 0.276);
    const fish = Array.from({ length: 8 }, (_, i) => {
      const body = group(root);
      const mat = [red, sun, green, cream][i % 4];
      orb(body, 0.52, mat).scale.set(1.244, 0.885, 0.653);
      for (const j of [-1, 1]) {
        orb(body, 0.185, white, 0.248, j * 0.188, 0.228);
        orb(body, 0.095, ink, 0.265, j * 0.188, 0.375);
        orb(body, 0.218, mat, -0.677, j * 0.115, 0.018).scale.set(
          1.36,
          0.824,
          0.526,
        );
      }
      rim(body, 0.126, 0.036, chrome, -0.132, 0, 0.346);
      box(body, 1.36, 0.99, 0.497, 0, hidden, 0, 0, 0.08, "fish" + i);
      return { body, caught: false };
    });
    const magnet = group(root);
    puck(magnet, 0.311, 0.287, red);
    puck(magnet, 0.323, 0.073, chrome, 0, 0, -0.165);
    puck(magnet, 0.037, 1.488, ink, 0, 0, 0.878);
    orb(magnet, 0.118, brass, 0, 0, 1.618);
    const cursor = new THREE.Vector2(0, 0);
    let count = 0,
      reel = 0,
      found = -1,
      t = 0;
    function reset() {
      t = count = reel = 0;
      found = -1;
      fish.forEach((o) => (o.caught = false));
      show("0 / 8");
      cursor.set(0, 0);
    }
    function steer(e: ToyGesture) {
      if (reel) return;
      if (!e.moved && e.part.startsWith("fish"))
        cursor.copy(fish[Number(e.part.slice(4))].body.position);
      else
        cursor
          .copy(point(e))
          .add(new THREE.Vector2(0, -0.276))
          .clampLength(0, 4);
    }
    function pull() {
      if (reel) return;
      if (count === 8) {
        reset();
        return;
      }
      reel = 1;
      found = fish.findIndex(
        ({ caught, body }) =>
          !caught &&
          Math.hypot(body.position.x - cursor.x, body.position.y - cursor.y) <
            0.796,
      );
      if (found >= 0) {
        fish[found].caught = true;
        count++;
        show(count === 8 ? "ALL IN!" : count + " / 8");
        hit(778, 0.166);
      } else hit(111);
    }
    reset();
    return {
      reset,
      press: steer,
      drag: steer,
      release(e, c) {
        if (!c) pull();
      },
      key(k) {
        if (k.startsWith("Arrow"))
          cursor
            .add(
              new THREE.Vector2(
                k === "ArrowLeft" ? -0.344 : k === "ArrowRight" ? 0.344 : 0,
                k === "ArrowDown" ? -0.344 : k === "ArrowUp" ? 0.344 : 0,
              ),
            )
            .clampLength(0, 4);
        else pull();
      },
      draw(dt, e, reduced) {
        if (!reduced) t += dt * limit(Number(v.speed), 0.5, 2);
        reel = Math.max(0, reel - dt * 1.378);
        const lift = Math.sin(reel * Math.PI) * 1.6;
        magnet.position.set(cursor.x, cursor.y, 1.002 + lift);
        fish.forEach(({ body, caught }, i) => {
          const inner = i % 4 === 0;
          const angle = inner
            ? t * 0.311 + (Math.PI * i) / 4
            : -t * 0.235 + (TAU * (i - Math.ceil(i / 4))) / 6;
          const r = inner ? 1.252 : 3.064;
          body.visible = !caught || (i === found && reel > 0);
          if (!caught) {
            body.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.395);
            body.rotation.z =
              angle +
              ((inner ? 1 : -1) * TAU) / 4 +
              Math.sin(t * 4 + i) * 0.165;
          } else if (i === found) {
            body.position.set(cursor.x, cursor.y, 0.395 + lift);
          }
        });
        return (!reduced && count !== 8) || !!reel;
      },
    };
  },
);
export default function MagnetFishing({
  finish = "honey",
  speed = 1,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "honey" | "paprika" | "pine";
  speed?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createMagnetFishing}
      settings={{ finish, speed, sound }}
      description="Magnet Fishing. Tap or drag to catch. Arrow keys move the magnet and Space reels in a fish. Home resets."
    />
  );
}
