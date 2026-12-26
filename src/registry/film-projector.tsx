"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupFilmProjector = benchStage(
  10,
  8.7,
  -3.21,
  0.129,
  -0.36,
  (
    {
      group,
      box,
      face,
      ring,
      knob,
      v,
      n,
      change,
      hit,
      stamp,
      base,
      enamel,
      steel,
      ink,
      dark,
      brass,
      chrome,
      ivory,
      click,
    },
    r,
    s,
  ) => {
    r.position.x = -0.62;
    base(r, 5.63, 0.48, 2.8, -2.86, dark);
    box(r, 5.54, 3.3, 2.22, 0.27, enamel, 0, -0.99);
    const lens = group(r, 2.67, -0.62, 0.0);
    lens.rotation.y = 1.57;
    face(lens, 0.86, 0.55, steel);
    face(lens, 0.7, 1.73, ink, 0, 0, 0.79);
    for (let i = 0; i < 11; i++)
      ring(lens, 0.69, 0.027, i === 8 ? brass : dark, 0, 0, 0.62 + 0.084 * i);
    ring(lens, 0.64, 0.08, chrome, 0, 0, 1.66);
    face(lens, 0.55, 0.05, ink, 0, 0, 1.68);
    const bulb = s.finish(0xbfe7f5, 0.66, 0.075);
    face(lens, 0.45, 0.08, bulb, 0, 0, 1.72);
    hit(lens, 0, 0, 1, 1.78, 1.74, 2.05, "roll");
    const spools = [-1, 1].map((sign) => {
      const mount = group(r, sign * 1.72, 2.01);
      box(mount, 0.44, 2.34, 0.51, 0.09, ink, 0, -1.03);
      const hub = group(mount, 0, 0, 0.75);
      face(hub, 1.49, 0.09, steel, 0, 0, -0.39);
      const strip = face(hub, 1.32, 0.53, ink);
      for (let i = 0; i < 6; i++) {
        const spoke = group(hub, 0, 0, 0.39);
        spoke.rotation.z = (i * Math.PI) / 3;
        box(spoke, 0.31, 1.18, 0.1, 0.042, steel, 0, 0.835);
      }
      ring(hub, 1.46, 0.082, steel, 0, 0, 0.39);
      face(hub, 0.47, 0.11, steel, 0, 0, 0.38);
      face(hub, 0.35, 0.1, ink, 0, 0, 0.46);
      face(hub, 0.18, 0.11, brass, 0, 0, 0.55);
      hit(hub, 0, 0, 0, 3.1, 3.1, 1.3, "reel");
      return { hub, strip };
    });
    box(r, 3.56, 2.5, 0.19, 0.089, ink, -0.64, -1, 1.16);
    const { ctx: c, texture, mat } = s.artwork(384, 256);
    s.plane(r, 3.29, 2.19, mat, -0.64, -1, 1.26);
    for (let i = 0; i < 6; i++)
      box(r, 0.99, 0.076, 0.055, 0.021, dark, 1.65, 0.14 - i * 0.136, 1.11);
    const dial = knob(r, 0.52, 1.67, -1.37, 1.1, "roll", ivory);
    stamp(r, 1.32, 0.22, 1.67, -2.12, 1.12, "CINE / 16", "#151821");
    hit(r, 0, -1, 0, 5.62, 3.37, 2.57, "roll");
    let from = 0,
      last = -1,
      position = 0;
    function preview(frame: number) {
      if (last === frame) return;
      last = frame;
      const a = (Math.PI * 2 * frame) / 180;
      c.fillStyle = "#f5cf8b";
      c.fillRect(0, 0, 384, 256);
      c.fillStyle = "#f95428";
      c.beginPath();
      c.arc(192 + 78 * Math.cos(a), 105 + 65 * Math.sin(a), 59, 0, 2 * Math.PI);
      c.fill();
      ["#ae6460", "#743b52", "#221b36"].forEach((color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, 256);
        for (let x = 0; x <= 384; x++)
          c.lineTo(
            x,
            143 +
              37 * i +
              22 * Math.sin(x / 55 + (i + 1) * a) +
              15 * Math.cos(x / 28 + i * 3 + a),
          );
        c.lineTo(384, 256);
        c.fill();
      });
      c.fillStyle = "#fbdfad";
      c.font = "bold 16px monospace";
      c.fillText(String(frame + 1).padStart(3, "0") + " / 180", 14, 243);
      texture.needsUpdate = true;
    }
    function toggle() {
      s.set({ playing: !v.playing, frame: Math.floor(position) });
      click("wood");
    }
    function seek(next: number) {
      position = ((Math.round(next) % 180) + 180) % 180;
      s.set({ frame: position, playing: false });
    }
    return {
      sync() {
        if (!v.playing || Math.floor(position) !== n("frame"))
          position = n("frame");
      },
      press() {
        from = position;
      },
      drag(e) {
        seek(from + (e.dx + e.dy) * 32);
      },
      release(e, c) {
        if (!e.moved && !c) toggle();
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else if (k === "ArrowUp" || k === "ArrowDown")
          change("rate", n("rate") + (k === "ArrowUp" ? 1 : -1), 8, 30);
        else seek(k === "Home" ? 0 : position + (k === "ArrowLeft" ? -1 : 1));
      },
      draw(dt) {
        if (v.playing) position = (position + dt * n("rate")) % 180;
        const i = Math.floor(position);

        preview(i);
        bulb.emissive.setHex(v.playing ? 0xffba61 : 0);
        dial.rotation.z = v.playing ? -1.5 : 0.72;
        spools.forEach(({ hub, strip }, i) => {
          hub.rotation.z = (-Math.PI * position) / 45;
          const radius =
            0.29 + 0.7 * Math.sqrt(i ? position / 180 : 1 - position / 180);
          strip.scale.set(radius, 1, radius);
        });
        return !!v.playing;
      },
    };
  },
);

export default function FilmProjector({
  finish = "seafoam",
  frame = 30,
  rate = 18,
  playing = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "seafoam" | "vermilion" | "coal";
  frame?: number;
  rate?: number;
  playing?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupFilmProjector}
      settings={{ finish, frame, rate, playing, sound }}
      description="Film Projector. Drag a reel to scrub frames. Tap to start or stop. Space toggles playback. Left and Right step one frame. Up and Down change speed."
    />
  );
}
