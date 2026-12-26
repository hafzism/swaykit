"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeDigits, gameStatus, playSurface } from "../lib/pocket-arcade";
import { arcadeSound } from "../lib/arcade-sound";

const ringStand = objectStage(11.73, 10.639, (s) => {
  const {
    scene,
    group,
    box,
    disc,
    add,
    artwork,
    plane,
    finish,
    ink,
    hidden,
    values: v,
  } = s;
  const base = group(scene, 0, -0.476);
  base.rotation.set(-0.794, 0.146, -0.043, "YXZ");
  const status = gameStatus(s.renderer.domElement);
  const sound = arcadeSound();
  const deck = finish(0xf6b04d, 0.15, 0.361),
    body = finish(0xb83505, 0.204, 0.299);
  const trim = finish(0x173b55, 0.211, 0.243),
    milk = finish(0xfff3ce, 0.121, 0.373);
  const orange = finish(0xdb2906, 0.166, 0.294),
    coral = finish(0xda1c19, 0.268, 0.272);
  const teal = finish(0x037567, 0.227, 0.232),
    gold = finish(0xf8b21d, 0.826, 0.133);
  const clamp = THREE.MathUtils.clamp;
  const aim = playSurface(s.camera, base, 0.1);
  const rack = [
    { x: 0, y: 3.42, score: 50, h: 1.987 },
    { x: -1.744, y: 1.791, score: 30, h: 1.58 },
    { x: 1.744, y: 1.791, score: 30, h: 1.58 },
    { x: 0, y: 0.086, score: 20, h: 1.42 },
    { x: -3.18, y: -0.125, score: 10, h: 1.206 },
    { x: 3.18, y: -0.125, score: 10, h: 1.206 },
    { x: -1.633, y: -1.903, score: 5, h: 1.249 },
    { x: 1.633, y: -1.903, score: 5, h: 1.249 },
  ];
  function upright(
    parent: THREE.Group,
    r: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const item = disc(parent, r, h, m, x, y, z);
    item.rotation.x = Math.PI / 2;
    return item;
  }
  s.pool(base, 13.74, 14.29, 0.052, -0.741, -1.183, "#431806", 0.412);
  box(base, 9.941, 9.46, 0.388, 0.186, trim, 0, 0.019, -0.725);
  box(base, 10.141, 9.698, 0.517, 0.249, body, 0, 0.01, -0.421);
  box(base, 10.16, 9.736, 0.139, 0.066, milk, 0, 0.017, -0.313);
  box(base, 10.219, 9.761, 0.298, 0.133, deck, 0, 0.02, -0.106);
  box(base, 10.2, 9.86, 0.267, 0, hidden, 0, 0, -0.032, "floor");
  const floor = artwork(1072, 1014);
  const wood = floor.ctx;
  wood.fillStyle = "#fff3ce35";
  for (let i = 0; i < 17; i++) wood.fillRect(i * 126, 0, 63, 1014);
  for (let i = 0; i < 128; i++) {
    wood.fillStyle = "#5b210c23";
    wood.fillRect(i * 9, Math.cos(i * 3) * 153, 1, 1110);
  }
  wood.strokeStyle = "#ffeed2c9";
  wood.lineWidth = 5;
  for (let i = 0; i < 2; i++) {
    wood.beginPath();
    wood.roundRect(45 + i * 14, 61 + i * 14, 982 - i * 28, 863 - i * 28, 28);
    wood.stroke();
  }
  wood.textAlign = "center";
  wood.font = "italic 900 39px Arial";
  wood.fillStyle = "#4a1c12a0";
  wood.fillText("RING", 293, 894);
  wood.fillText("TOSS", 775, 894);
  plane(base, 10.051, 9.554, floor.mat, 0, 0.015, 0.051);
  for (const k of [-1, 1]) {
    box(base, 0.396, 9.49, 0.417, 0.145, trim, k * 4.847, 0.015, 0.159);
    box(base, 0.134, 9.293, 0.049, 0.021, deck, k * 4.847, 0.016, 0.373);
    box(base, 9.836, 0.361, 0.433, 0.123, trim, 0, k * 4.629, 0.158);
    for (const u of [-1, 1]) {
      upright(base, 0.354, 0.392, body, k * 4.771, u * 4.564, 0.234);
      upright(base, 0.262, 0.093, gold, k * 4.771, u * 4.564, 0.458);
      box(
        base,
        0.276,
        0.057,
        0.022,
        0.01,
        ink,
        k * 4.771,
        u * 4.564,
        0.523,
      ).rotation.z = 0.643 * k * u;
      upright(base, 0.333, 0.427, ink, k * 4.286, u * 4.292, -0.964);
    }
    box(base, 0.29, 0.352, 1.254, 0.129, trim, k * 2.817, 4.609, 0.954);
    box(base, 0.41, 0.376, 0.138, 0.053, gold, k * 2.817, 4.607, 1.086);
  }
  const score = group(base, 0, 4.78, 1.66);
  score.rotation.x = 0.61;
  box(score, 7.27, 1.484, 0.609, 0.247, trim);
  box(score, 7.049, 1.354, 0.305, 0.144, milk, 0, 0, 0.196);
  box(score, 6.921, 1.207, 0.216, 0.096, body, 0, 0, 0.284);
  box(score, 7.404, 1.726, 0.84, 0, hidden, 0, 0, 0.156, "reset");
  const print = artwork(863, 148);
  plane(score, 6.72, 1.125, print.mat, 0, 0, 0.408);
  const pegs = rack.map(({ x, y, h, score }, i) => {
    const peg = group(base, x, y, 0.063);
    const color = score >= 30 ? orange : teal;
    const plate = upright(peg, 0.815, 0.083, color, 0, 0, 0.045);
    add(peg, new THREE.TorusGeometry(0.81, 0.034, 10, 32), milk, 0, 0, 0.092);
    upright(peg, 0.375, 0.159, deck, 0, 0, 0.125);
    upright(peg, 0.236, h, milk, 0, 0, h / 2);
    for (let j = 0; j < 3; j++)
      upright(peg, 0.245, h * 0.113, color, 0, 0, (0.289 + j * 0.241) * h);
    upright(peg, 0.254, 0.117, gold, 0, 0, h - 0.049);
    add(peg, new THREE.SphereGeometry(0.257, 26, 16), color, 0, 0, h + 0.015);
    const tag = artwork(196, 97);
    tag.ctx.textAlign = "center";
    tag.ctx.font = "900 83px Arial";
    tag.ctx.fillStyle = "#fff0d3";
    tag.ctx.fillText(String(score), 98, 79);
    plane(peg, 0.758, 0.384, tag.mat, 0, -0.541, 0.103);
    box(peg, 1.419, 1.232, h + 0.214, 0, hidden, 0, 0, h / 2, "peg" + i);
    return plate;
  });
  const count = () => clamp(Math.round(Number(v.rings)), 3, 8);
  const hoop = new THREE.TorusGeometry(0.727, 0.098, 14, 54);
  const rings = Array.from({ length: 8 }, (_, index) => {
    const model = group(base);
    add(model, hoop, index % 2 ? coral : trim);
    for (const k of [0, 1, 2]) {
      const piece = add(
        model,
        new THREE.TorusGeometry(0.727, 0.1, 8, 12, 0.437),
        milk,
      );
      piece.rotation.z = (k * Math.PI * 2) / 3 + 0.251;
      const edge = add(
        model,
        new THREE.TorusGeometry(0.727, 0.102, 8, 6, 0.066),
        gold,
      );
      edge.rotation.z = (k * Math.PI * 2) / 3 + 0.764;
    }
    const shade = s.pool(base, 2.487, 2.473, 0, 0, 0.128, "#451306", 0.416);
    return { model, shade };
  });
  const dots = Array.from({ length: 13 }, () =>
    add(base, new THREE.SphereGeometry(0.055, 9, 6), milk),
  );
  const sight = add(base, new THREE.TorusGeometry(0.814, 0.029, 8, 42), milk);
  const zone = new THREE.Vector2(0, 0.091);
  const from = new THREE.Vector2(),
    initial = new THREE.Vector2();
  let points = 0,
    left = count(),
    age = 0,
    flight = 0,
    target = -1,
    landed = false,
    previous = v.rings;
  const stacked = rack.map(() => 0);
  const start = -3.684;
  function refresh() {
    const c = print.ctx;
    c.fillStyle = "#112934";
    c.fillRect(0, 0, 863, 148);
    arcadeDigits(c, 168, 74, 94, String(points).padStart(3, "0"), "#ffd769");
    c.fillStyle = "#fff8e3";
    c.textAlign = "center";
    c.font = "italic 900 53px Arial";
    c.fillText(left ? "RING TOSS" : "PLAY AGAIN", 488, 76);
    c.font = "bold 26px monospace";
    c.fillText("POINTS    /    RINGS", 483, 118);
    arcadeDigits(c, 770, 74, 94, String(left), "#fff2c0");
    print.texture.needsUpdate = true;
  }
  function reset() {
    points = age = flight = 0;
    landed = false;
    target = -1;
    left = count();
    stacked.fill(0);
    zone.set(0, 0.091);
    rings.forEach(({ model, shade }) => {
      model.rotation.set(0, 0, 0);
      model.visible = shade.visible = false;
    });
    refresh();
  }
  function sync() {
    const pastel = v.finish === "lilac",
      blue = v.finish === "coast";
    body.color.setHex(pastel ? 0x902958 : blue ? 0x006875 : 0xae2702);
    trim.color.setHex(pastel ? 0x541578 : blue ? 0x03486a : 0x07283b);
    deck.color.setHex(pastel ? 0xba82cd : blue ? 0x52a6ae : 0xc3791f);
    if (v.rings !== previous) {
      previous = v.rings;
      reset();
    }
  }
  function launch() {
    if (flight) return;
    if (!left) {
      reset();
      return;
    }
    age = 0;
    flight = 0.674 + Math.hypot(zone.x, zone.y - start) * 0.047;
    target = rack.findIndex(
      ({ x, y }) => Math.hypot(zone.x - x, zone.y - y) < 0.419,
    );
    if (v.sound) sound.play([281], 0.034);
  }
  function position(o: THREE.Object3D, t: number) {
    const crest = 2.625 + (zone.y - start) * 0.26;
    o.position.set(
      zone.x * (1 - (1 - t) ** 1.4),
      start + (zone.y - start) * (1 - (1 - t) ** 1.4),
      0.212 + 4 * crest * t * (1 - t),
    );
  }
  sync();
  reset();
  return {
    sync,
    press(e) {
      sound.start(!!v.sound);
      if (flight || !left) return;
      const p = aim(e);
      from.set(p.x, p.y);
      if (e.part.startsWith("peg")) {
        const point = rack[Number(e.part.slice(3))];
        zone.set(point.x, point.y);
      } else if (e.part !== "reset" && p.y > -2.584)
        zone.set(clamp(p.x, -3.76, 3.76), clamp(p.y, -2.63, 3.65));
      initial.copy(zone);
    },
    drag(e) {
      if (flight || !left || e.part === "reset") return;
      const p = aim(e);
      zone.set(
        clamp(initial.x + (p.x - from.x) * 1.38, -3.76, 3.76),
        clamp(initial.y + (from.y - p.y) * 1.65, -2.634, 3.649),
      );
    },
    release(e, cancelled) {
      if (cancelled) return;
      if (e.part === "reset") reset();
      else launch();
    },
    key(k) {
      sound.start(!!v.sound);
      if (k === "Home" || k === "restart") {
        reset();
        return;
      }
      if (flight) return;
      if (k === "Enter" || k === " ") {
        launch();
        return;
      }
      zone.x = clamp(
        zone.x + (k === "ArrowRight" ? 0.212 : k === "ArrowLeft" ? -0.212 : 0),
        -3.76,
        3.76,
      );
      zone.y = clamp(
        zone.y + (k === "ArrowUp" ? 0.212 : k === "ArrowDown" ? -0.212 : 0),
        -2.63,
        3.65,
      );
    },
    draw(dt, _press, reduced) {
      if (!left) return false;
      const index = count() - left;
      const { model, shade } = rings[index];
      model.visible = shade.visible = true;
      shade.material.opacity = 0.432;
      if (flight) {
        age += dt;
        const t = Math.min(age / flight, 1);
        position(model, t);
        model.rotation.set(
          reduced ? 0 : 0.254 * Math.sin(t * 6.28),
          reduced ? 0 : 0.16 * Math.sin(t * 3.14),
          reduced ? 0 : 7.389 * t,
        );
        if (t >= 1) {
          const peg = rack[target];
          const after = age - flight;
          if (!landed) {
            landed = true;
            if (peg) {
              points += peg.score;
              stacked[target]++;
            }
            if (v.sound) sound.play([peg ? 673 : 229], 0.089);
            status.say(
              (peg ? peg.score + " points. " : "Miss. ") +
                points +
                " total. " +
                (left - 1) +
                " rings left.",
            );
          }
          const bounce = reduced
            ? 0
            : Math.abs(Math.sin(after * 19)) * Math.exp(-after * 6) * 0.328;
          if (peg) {
            const snap = Math.min(1, after * 5);
            model.position.set(
              zone.x + (peg.x - zone.x) * snap,
              zone.y + (peg.y - zone.y) * snap,
              0.077 + 0.194 * stacked[target] + bounce,
            );
          } else model.position.z = 0.192 + bounce;
          if (after > 0.452) {
            if (!peg) model.visible = shade.visible = false;
            landed = false;
            left--;
            flight = 0;
            target = -1;
            refresh();
          }
        }
      } else position(model, 0);
      shade.position.set(
        model.position.x + 0.047,
        model.position.y - 0.084,
        0.166,
      );
      shade.material.opacity = 0.472 / (1 + model.position.z);
      dots.forEach((o, i) => {
        o.visible = !!v.guide && !flight && !!left;
        if (o.visible) position(o, (i + 1) / (dots.length + 4));
      });
      sight.visible = !!v.guide && !flight && !!left;
      sight.position.set(zone.x, zone.y, 0.234);
      pegs.forEach(
        (m, i) =>
          (m.material =
            target === i && landed
              ? gold
              : rack[i].score >= 30
                ? orange
                : teal),
      );
      return !!flight || landed || (count() - left !== index && !!left);
    },
    dispose() {
      status.dispose();
      sound.close();
    },
  };
});
export default function RingToss({
  finish = "sunset",
  rings = 5,
  guide = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "sunset" | "lilac" | "coast";
  rings?: number;
  guide?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={ringStand}
      settings={{ finish, rings, guide, sound }}
      description="Ring toss. Tap a peg or drag to aim and release to toss. Arrows move the landing guide, Space throws and Home restarts."
    />
  );
}
