import * as THREE from "three";
import { objectStage } from "./object-stage";
import { gameStatus, playSurface } from "./pocket-arcade";
import { arcadeSound } from "./arcade-sound";

type ToyStage = Parameters<Parameters<typeof objectStage>[2]>[0];
type ToyModel = ReturnType<Parameters<typeof objectStage>[2]>;
type ToyGesture = Parameters<NonNullable<ToyModel["press"]>>[0];
type ToyMaterial = THREE.Material;
type ToyMount = THREE.Object3D;
const TAU = Math.PI * 2;
const limit = THREE.MathUtils.clamp;

function parts(s: ToyStage, pitch: number, yaw: number, y: number) {
  const {
    group,
    box,
    disc,
    plane,
    artwork,
    add,
    ink,
    chrome,
    finish,
    values: v,
  } = s;
  const root = group(s.scene, 0, y);
  root.rotation.set(-pitch, yaw, -0.035, "YXZ");
  const point = playSurface(s.camera, root);
  const cream = finish(0xffedc1, 0.12),
    brass = finish(0xffb13a, 0.79, 0.21);
  const red = finish(0xe13218, 0.27, 0.24),
    green = finish(0x059479),
    blue = finish(0x106be1),
    sun = finish(0xffb119);
  const tint = finish(0x0d5256, 0.31, 0.249);
  const status = gameStatus(s.renderer.domElement),
    speaker = arcadeSound();
  function color() {
    tint.color.setHex(
      v.finish === "paprika"
        ? 0xce3611
        : v.finish === "pine"
          ? 0x08605d
          : v.finish === "plum"
            ? 0x693678
            : v.finish === "ocean"
              ? 0x063999
              : v.finish === "honey"
                ? 0xe7860b
                : 0x151c28,
    );
  }
  function hit(f = 254, d = 0.054) {
    if (v.sound) speaker.play([f], d);
  }
  function puck(
    p: ToyMount,
    r: number,
    h: number,
    m: ToyMaterial,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    const obj = disc(p, r, h, m, x, y, z, part);
    obj.rotation.x = Math.PI / 2;
    return obj;
  }
  function orb(
    p: ToyMount,
    r: number,
    m: ToyMaterial,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    return add(p, new THREE.SphereGeometry(r, 28, 18), m, x, y, z, part);
  }
  function rim(
    p: ToyMount,
    r: number,
    t: number,
    m: ToyMaterial,
    x = 0,
    y = 0,
    z = 0,
  ) {
    return add(p, new THREE.TorusGeometry(r, t, 10, 48), m, x, y, z);
  }
  function shade(w: number, h: number, y: number) {
    return s.pool(s.scene, w, h, 0, y, -5);
  }
  function plaque(
    p: ToyMount,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    color = "#fff4d7",
    font = "Arial",
  ) {
    const { ctx, mat, texture } = artwork(Math.round((128 * w) / h), 128);
    const mesh = plane(p, w, h, mat, x, y, z);
    let last = "";
    const print = (str: string) => {
      if (str === last) return;
      last = str;
      ctx.clearRect(0, 0, ctx.canvas.width, 128);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.font = "900 100px " + font;
      ctx.fillText(str, ctx.canvas.width / 2, 69, ctx.canvas.width * 0.96);
      texture.needsUpdate = true;
    };
    return Object.assign(print, { mesh });
  }
  function panel(
    p: ToyMount,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    color = "#ffd061",
  ) {
    box(p, w, h, 0.12, 0.06, ink, x, y, z);
    const print = plaque(
      p,
      w - 0.18,
      h * 0.82,
      x,
      y,
      z + 0.066,
      color,
      "monospace",
    );
    let previous = "";
    return (text: string) => {
      if (text === previous) return;
      print(text);
      previous = text;
      status.say(text);
    };
  }
  function screw(p: ToyMount, x: number, y: number, z: number, r = 0.084) {
    puck(p, r, 0.044, chrome, x, y, z);
    box(p, 1.35 * r, 0.022, 0.014, 0, ink, x, y, z + 0.022).rotation.z = 0.65;
  }
  function board(w: number, h: number, face: ToyMaterial, depth = 0.56) {
    box(root, w, h, depth, 0.196, tint, 0, 0, -depth / 2, "base");
    box(root, w - 0.14, h - 0.14, 0.125, 0.062, brass, 0, 0, -0.097);
    box(root, w - 0.23, h - 0.23, 0.12, 0.06, face, 0, 0, -0.045);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        screw(root, a * (w / 2 - 0.292), b * (h / 2 - 0.292), 0.015);
        puck(
          root,
          0.21,
          0.16,
          s.rubber,
          a * (w / 2 - 0.53),
          b * (h / 2 - 0.5),
          -depth,
        );
      }
    shade(w * 1.46, h * 1.17, -h * 0.23);
  }
  color();
  return {
    root,
    point,
    color,
    tint,
    cream,
    red,
    blue,
    green,
    sun,
    brass,
    puck,
    rim,
    orb,
    plaque,
    panel,
    screw,
    board,
    shade,
    hit,
    start: () => speaker.start(!!v.sound),
    say: status.say,
    stop() {
      speaker.close();
      status.dispose();
    },
  };
}

export function toyStage(
  width: number,
  height: number,
  pitch: number,
  yaw: number,
  y: number,
  assemble: (
    s: ToyStage,
    kit: ReturnType<typeof parts>,
  ) => ToyModel & { reset(): void },
) {
  return objectStage(width, height, (s) => {
    const kit = parts(s, pitch, yaw, y);
    const toy = assemble(s, kit);
    return {
      ...toy,
      key(key) {
        if (key === "restart" || key === "Home") {
          toy.reset();
          return;
        }
        kit.start();
        toy.key?.(key);
      },
      press(e) {
        kit.start();
        toy.press?.(e);
      },
      sync() {
        kit.color();
        toy.sync?.();
      },
      dispose() {
        kit.stop();
        toy.dispose?.();
      },
    };
  });
}
export type { ToyGesture };
export { TAU, limit };
