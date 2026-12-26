import * as THREE from "three";
import { benchStage } from "./bench-stage";

type MotionBuild = Parameters<typeof benchStage>[5];
type MotionTools = Parameters<MotionBuild>[0];
type MotionScene = Parameters<MotionBuild>[2];
type MountNode = THREE.Object3D;
type Coat = THREE.Material;
type Rail = [name: string, min: number, max: number, home: number];
type Mechanism = [
  horizontal: Rail,
  vertical: Rail,
  switchName: string,
  initial: boolean,
];

function coachwork(t: MotionTools, s: MotionScene) {
  const {
    group,
    disc,
    face,
    ring,
    box,
    steel,
    brass,
    ivory,
    white,
    enamel,
    ink,
    chrome,
    rubber,
    dark,
  } = t;
  const { add, finish } = s;
  const windowGlass = finish(0x10344b, 0.51, 0.12);
  const hazard = finish(0xffa712, 0.39, 0.21);
  const red = finish(0xde2711, 0.22, 0.24);
  const light = finish(0xffe3a2, 0.21, 0.21);
  light.emissive.setHex(0xffb73d);
  light.emissiveIntensity = 0;
  function beam(
    p: MountNode,
    x: number,
    y: number,
    u: number,
    v: number,
    z: number,
    w: number,
    m: Coat,
    d = w,
  ) {
    const strut = box(
      p,
      Math.hypot(u - x, v - y),
      w,
      d,
      0,
      m,
      (x + u) / 2,
      (y + v) / 2,
      z,
    );
    strut.rotation.z = Math.atan2(v - y, u - x);
    return strut;
  }
  function tube(
    p: MountNode,
    top: number,
    bottom: number,
    h: number,
    m: Coat,
    x = 0,
    y = 0,
    z = 0,
  ) {
    return add(p, new THREE.CylinderGeometry(top, bottom, h, 48), m, x, y, z);
  }
  function tire(
    p: MountNode,
    x: number,
    y: number,
    z: number,
    r: number,
    tread = true,
  ) {
    const hub = group(p, x, y, z);
    const a = Math.sign(z) || 1;
    hub.scale.setScalar(r);
    face(hub, 0.94, 0.72, rubber);
    ring(hub, 0.84, 0.112, ink, 0, 0, 0.29 * a);
    face(hub, 0.68, 0.76, steel);
    face(hub, 0.56, 0.79, dark);
    face(hub, 0.445, 0.83, enamel);
    face(hub, 0.18, 0.91, chrome);
    for (let i = 0; i < 6; i++) {
      const k = (i * Math.PI) / 3;
      face(
        hub,
        0.05,
        0.06,
        brass,
        0.32 * Math.cos(k),
        0.32 * Math.sin(k),
        0.42 * a,
      );
    }
    if (tread)
      for (let i = 0; i < 18; i++) {
        const k = (i * Math.PI) / 9;
        const pad = box(
          hub,
          0.13,
          0.21,
          0.71,
          0,
          ink,
          0.93 * Math.cos(k),
          0.93 * Math.sin(k),
        );
        pad.rotation.set(0.22 * a, 0, k, "ZXY");
      }
    return hub;
  }
  function cab(
    p: MountNode,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const body = group(p, x, y, z);
    box(body, w, h, d, 0.11, enamel);
    box(body, w * 0.96, h * 0.58, d + 0.03, 0.06, windowGlass, 0, h * 0.13);
    box(body, w + 0.03, h * 0.57, d * 0.92, 0.07, windowGlass, 0, h * 0.13);
    box(body, 0.1, h * 0.67, d + 0.06, 0.02, enamel, -w * 0.12, h * 0.15);
    box(body, w + 0.18, 0.128, d + 0.16, 0.044, ivory, 0, h * 0.5);
    for (const sign of [-1, 1]) {
      box(
        body,
        0.21,
        0.045,
        0.052,
        0.018,
        steel,
        -w * 0.28,
        -h * 0.23,
        sign * (d * 0.5 + 0.024),
      );
      box(
        body,
        0.032,
        h * 0.39,
        0.038,
        0,
        ink,
        -w * 0.46,
        -h * 0.27,
        sign * d * 0.5,
      );
    }
    disc(body, 0.125, 0.08, dark, -w * 0.27, h * 0.5 + 0.107);
    disc(body, 0.1, 0.14, hazard, -w * 0.27, h * 0.5 + 0.205);
    return body;
  }
  function stripes(
    p: MountNode,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
  ) {
    box(p, w, h, 0.036, 0, hazard, x, y, z);
    const count = Math.max(1, Math.floor(w / (h * 1.19)));
    for (let i = 0; i < count; i++)
      box(
        p,
        h * 0.53,
        h * 0.88,
        0.041,
        0,
        ink,
        x + w * ((i + 0.5) / count - 0.5),
        y,
        z,
      ).rotation.z = -0.49;
  }
  function plinth(p: MountNode, w: number, d: number, y: number, m = dark) {
    box(p, w, 0.4, d, 0.17, m, 0, y);
    box(p, w - 0.2, 0.1, d - 0.2, 0.048, ink, 0, y - 0.22);
    box(p, w - 0.17, 0.06, d - 0.17, 0.025, steel, 0, y + 0.19);
  }
  function sea(p: MountNode, w: number, d: number, y: number) {
    const base = group(p, 0, y);
    const aqua = finish(0x137f94, 0.32, 0.21);
    const foam = finish(0x7bd9d4);
    box(base, w, 0.37, d, 0.18, aqua, 0, -0.17);
    box(base, w - 0.21, 0.14, d - 0.21, 0.064, windowGlass, 0, -0.38);
    const ripples = Array.from({ length: 17 }, (_, i) => {
      const x = w * (((i * 31) % 17) / 19 - 0.42);
      return box(
        base,
        0.17 + (i % 5) * 0.084,
        0.021,
        0.037,
        0,
        i % 3 ? foam : white,
        x,
        0.016,
        (((i * 17) % 11) / 12 - 0.4) * d,
      );
    });
    return (time: number) =>
      ripples.forEach(
        (m, i) => (m.scale.x = 0.77 + 0.22 * Math.cos(time * 3 + i * 0.7)),
      );
  }
  return {
    ...t,
    beam,
    tube,
    tire,
    cab,
    windowGlass,
    hazard,
    red,
    light,
    stripes,
    plinth,
    sea,
  };
}

type RigFrame = {
  x: number;
  y: number;
  on: boolean;
  active: number;
  dt: number;
  time: number;
  reduced: boolean;
};

export function motionStage(
  width: number,
  height: number,
  floor: number,
  pitch: number,
  yaw: number,
  [horizontal, vertical, switchName, initial]: Mechanism,
  assemble: (
    kit: ReturnType<typeof coachwork>,
    root: THREE.Group,
    s: MotionScene,
  ) => (frame: RigFrame) => boolean | void,
) {
  return benchStage(width, height, floor, pitch, yaw, (tools, root, s) => {
    const { v, click, feedback } = tools;
    const [h, hLo, hHi, hDefault] = horizontal,
      [k, vLo, vHi, vDefault] = vertical;
    const inRange = (n: number, a: number, b: number) =>
      THREE.MathUtils.clamp(Math.round(n), a, b);
    function value([key, min, max, home]: Rail) {
      const number = Number(v[key]);
      return inRange(Number.isFinite(number) ? number : home, min, max);
    }
    let startX = value(horizontal),
      startY = value(vertical);
    let x = startX,
      y = startY,
      active = Number(!!v[switchName]),
      time = 0;
    function adjust(nx?: number, ny?: number) {
      const change: Record<string, number> = {};
      if (nx !== undefined) change[h] = inRange(nx, hLo, hHi);
      if (ny !== undefined) change[k] = inRange(ny, vLo, vHi);
      s.set(change);
    }
    function mode(next: boolean) {
      s.set({ [switchName]: next });
      feedback.say(switchName + (next ? " on" : " off"));
      click("wood");
    }
    function readout() {
      feedback.say(
        h + " " + value(horizontal) + ", " + k + " " + value(vertical),
      );
    }
    const kit = coachwork(tools, s);
    const frame = assemble(kit, root, s);
    const holdDelay = 0.38;
    let previewing = false;
    // Map drag distances in model space, so touch and pointer travel match at any pixel density.
    return {
      press() {
        startX = value(horizontal);
        startY = value(vertical);
        click();
      },
      drag({ part, dx, dy }) {
        if (part === "switch") return;
        if (part === "x")
          adjust(startX + ((dx + 0.24 * dy) * (hHi - hLo)) / (width * 0.56));
        else if (part === "y")
          adjust(
            undefined,
            startY + ((dy + 0.21 * dx) * (vHi - vLo)) / (height * 0.56),
          );
        else
          adjust(
            startX + (dx * (hHi - hLo)) / (width * 0.6),
            startY + (dy * (vHi - vLo)) / (height * 0.6),
          );
      },
      release({ moved, part }, cancelled) {
        // A hold temporarily demonstrates the alternate state, without saving it.
        const peek = previewing;
        previewing = false;
        if (cancelled) return;
        if (peek) {
          feedback.say(switchName + (v[switchName] ? " on" : " off"));
          click("wood");
        } else if (!moved || part === "switch") mode(!v[switchName]);
        else readout();
      },
      key(code) {
        if (code === "Home") {
          adjust(hDefault, vDefault);
          mode(initial);
          return;
        }
        if (code === "ArrowLeft" || code === "ArrowRight")
          adjust(
            value(horizontal) +
              (code === "ArrowLeft" ? -1 : 1) *
                Math.max(1, Math.round((hHi - hLo) / 20)),
          );
        else if (code === "ArrowUp" || code === "ArrowDown")
          adjust(
            undefined,
            value(vertical) +
              (code === "ArrowDown" ? -1 : 1) *
                Math.max(1, Math.round((vHi - vLo) / 20)),
          );
        else {
          mode(!v[switchName]);
          return;
        }
        readout();
        click();
      },
      draw(dt, press, reduced) {
        time += dt;
        if (press && !press.moved && press.age >= holdDelay && !previewing) {
          previewing = true;
          click();
          feedback.say(
            "Preview " + switchName + (v[switchName] ? " off" : " on"),
          );
        }
        if (press?.moved) previewing = false;
        const on = previewing ? !v[switchName] : !!v[switchName];
        const ease = (from: number, to: number, rate: number) => {
          const moved = THREE.MathUtils.damp(from, to, rate, dt);
          return reduced || Math.abs(moved - to) < 0.0005 ? to : moved;
        };
        const tx = value(horizontal),
          ty = value(vertical);
        x = ease(x, tx, 14);
        y = ease(y, ty, 14);
        active = ease(active, Number(on), 5);
        kit.light.emissiveIntensity = active * 1.8;
        const playing = frame({
          x,
          y,
          dt,
          on,
          time,
          active,
          reduced,
        });
        return x !== tx || y !== ty || active !== Number(on) || !!playing;
      },
    };
  });
}
