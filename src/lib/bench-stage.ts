import * as THREE from "three";
import { objectStage } from "./object-stage";
import { deskFeedback } from "./desk-feedback";

type BenchStage = Parameters<Parameters<typeof objectStage>[2]>[0];
type BenchModel = ReturnType<Parameters<typeof objectStage>[2]>;
type Parent3D = THREE.Object3D;
const pigments: Record<string, number> = {
  vermilion: 0xcb260e,
  juniper: 0x086553,
  marine: 0x1845b8,
  milk: 0xe5dcc1,
  saffron: 0xf3970b,
  coal: 0x24282e,
  seafoam: 0x42aa97,
  violet: 0x7134bf,
  rose: 0xe78494,
  oxblood: 0x7d1525,
  sky: 0x1a80bc,
  mustard: 0xc3922d,
};
function fittings(s: BenchStage) {
  const {
    group,
    box,
    disc,
    finish,
    artwork,
    plane,
    add,
    chrome,
    ink,
    rubber,
    white,
    hidden,
    values: v,
  } = s;
  const enamel = finish(
      pigments[String(v.finish)] ?? pigments.marine,
      0.24,
      0.23,
    ),
    brass = finish(0xf3b456, 0.83, 0.24),
    steel = finish(0xadbac1, 0.77, 0.29),
    orange = finish(0xf3520f),
    ivory = finish(0xffedc9),
    dark = finish(0x272930, 0.45, 0.26);
  const hit = (
    p: Parent3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    part: string,
  ) => box(p, w, h, d, 0, hidden, x, y, z, part);
  function face(
    p: Parent3D,
    r: number,
    h: number,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    const item = disc(p, r, h, m, x, y, z, part);
    item.rotation.x = Math.PI / 2;
    return item;
  }
  function ring(
    p: Parent3D,
    r: number,
    wire: number,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    return add(p, new THREE.TorusGeometry(r, wire, 10, 64), m, x, y, z, part);
  }
  function ball(
    p: Parent3D,
    r: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    part = "",
  ) {
    return add(p, new THREE.SphereGeometry(r, 24, 16), m, x, y, z, part);
  }
  function screw(p: Parent3D, x: number, y: number, z: number, r = 0.072) {
    face(p, r, 0.035, chrome, x, y, z);
    box(p, r * 1.55, 0.022, 0.014, 0, rubber, x, y, z + 0.019).rotation.z =
      x + y;
  }
  function stamp(
    p: Parent3D,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    label: string,
    ink = "#fff7e4",
    bg = "",
    part = "",
  ) {
    const bw = 512,
      bh = Math.max(40, Math.min(512, Math.round((bw * h) / w)));
    const a = artwork(bw, bh),
      c = a.ctx;
    const item = plane(p, w, h, a.mat, x, y, z, part);
    let last: string | undefined;
    function print(str: string) {
      if (str === last) return;
      last = str;
      c.clearRect(0, 0, bw, bh);
      if (bg) {
        c.fillStyle = bg;
        c.fillRect(0, 0, bw, bh);
      }
      c.fillStyle = ink;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold " + Math.floor(bh * 0.84) + "px monospace";
      c.fillText(str, bw / 2, bh * 0.54, bw * 0.94);
      a.texture.needsUpdate = true;
    }
    print(label);
    return { item, print };
  }
  function knob(
    p: Parent3D,
    r: number,
    x: number,
    y: number,
    z: number,
    part: string,
    m: THREE.Material = ink,
  ) {
    face(p, r * 1.16, 0.08, rubber, x, y, z, part);
    const hub = group(p, x, y, z + 0.12);
    face(hub, r, 0.26, m, 0, 0, 0, part);
    ring(hub, r * 0.94, 0.022, steel, 0, 0, 0.13, part);
    face(hub, r * 0.82, 0.03, m, 0, 0, 0.14, part);
    box(hub, 0.055, r * 0.38, 0.03, 0.01, orange, 0, r * 0.64, 0.16, part);
    hit(hub, 0, 0, 0, Math.max(0.87, 2 * r), Math.max(0.87, 2 * r), 0.33, part);
    return hub;
  }
  function base(
    p: Parent3D,
    w: number,
    h: number,
    d: number,
    y: number,
    m: THREE.Material = enamel,
  ) {
    box(p, w, h, d, 0.14, m, 0, y, 0);
    box(p, w * 0.97, 0.13, d * 0.97, 0.05, dark, 0, y - h / 2, 0);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        disc(
          p,
          0.16,
          0.15,
          rubber,
          a * (w * 0.5 - 0.4),
          y - h / 2 - 0.1,
          b * (d * 0.5 - 0.36),
        );
    for (const sign of [-1, 1]) screw(p, sign * (w * 0.5 - 0.27), y, d * 0.5);
  }
  const n = (k: string) => Number(v[k]) || 0;
  function change(k: string, val: number, min: number, max: number, step = 1) {
    const next = THREE.MathUtils.clamp(Math.round(val / step) * step, min, max);
    s.set({ [k]: Number(next.toFixed(4)) });
  }
  const feedback = deskFeedback(s.renderer.domElement);
  function click(kind: "wood" | "tick" | "bell" = "tick") {
    if (v.sound) feedback.strike(kind);
  }
  return {
    v,
    n,
    change,
    chrome,
    ink,
    rubber,
    white,
    steel,
    orange,
    brass,
    ivory,
    dark,
    enamel,
    group,
    box,
    disc,
    hit,
    face,
    ring,
    ball,
    screw,
    stamp,
    knob,
    base,
    click,
    feedback,
  };
}
export function benchStage(
  width: number,
  height: number,
  ground: number,
  pitch: number,
  yaw: number,
  build: (
    tools: ReturnType<typeof fittings>,
    root: THREE.Group,
    s: BenchStage,
  ) => BenchModel,
) {
  return objectStage(width, height, (s) => {
    const tools = fittings(s);
    const root = s.group();
    root.rotation.set(pitch, yaw, 0, "YXZ");
    s.pool(s.scene, width * 1.1, height * 0.22, 0, ground, -5, "#271809", 0.32);
    const m = build(tools, root, s);
    function sync() {
      tools.enamel.color.setHex(
        pigments[String(s.values.finish)] ?? pigments.marine,
      );
      m.sync?.();
    }
    sync();
    return {
      ...m,
      sync,
      press(e) {
        if (s.values.sound) tools.feedback.unlock();
        m.press?.(e);
      },
      key(k) {
        if (s.values.sound) tools.feedback.unlock();
        m.key?.(k);
      },
      dispose() {
        m.dispose?.();
        tools.feedback.dispose();
      },
    };
  });
}
