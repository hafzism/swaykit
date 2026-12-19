"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { instrument } from "../lib/studio";

const setupLoop = instrument((s) => {
  const {
    values: v,
    box,
    disc,
    paint,
    panel,
    black,
    ink,
    silver,
    side,
    bright,
  } = s;
  const x = -1.33;
  panel.label("LOOP", 3.99, -2.66, 0.38, undefined, "right");
  panel.label("DIRECT DRIVE", 4, -2.23, 0.138, undefined, "right");
  disc(3.01, 0.11, ink, x, 0.055, 0);
  disc(2.91, 0.18, silver, x, 0.17, 0, "vinyl");
  const record = disc(2.83, 0.055, black, x, 0.295, 0, "vinyl");
  const grooves = paint(5.63, 5.63, 0, 0.031, 0, record);
  const g = grooves.ctx;
  for (let i = 0; i < 134; i++) {
    const r = 1.035 + i * 0.013;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.lineWidth = i % 27 === 0 ? 0.018 : 0.005;
    g.strokeStyle = i % 27 === 0 ? "#090a0c" : "rgba(156,157,156,.32)";
    g.stroke();
  }
  const gloss = paint(5.62, 5.62, x, 0.334, 0);
  const c = gloss.ctx;
  const shine = c.createConicGradient(0.65, 0, 0);
  for (let i = 0; i <= 8; i++)
    shine.addColorStop(i / 8, i % 4 === 1 ? "#ffffff38" : "#ffffff00");
  c.fillStyle = shine;
  c.beginPath();
  c.arc(0, 0, 2.79, 0, Math.PI * 2);
  c.fill();
  disc(0.963, 0.021, bright, 0, 0.058, 0, "vinyl", record);
  const label = paint(1.93, 1.93, 0, 0.074, 0, record);
  label.label("33 ⅓", 0, 0.44, 0.12);
  label.label("✳", 0, 0.68, 0.16);
  disc(0.083, 0.16, silver, x, 0.413, 0, "vinyl");
  const pivot = disc(0.5, 0.28, side, 1.97, 0.19, -2.12, "arm");
  disc(0.39, 0.3, silver, 0, 0.18, 0, "arm", pivot);
  box(0.2, 0.14, 3.58, 0.07, silver, 0, 0.43, 1.24, "arm", pivot);
  box(0.45, 0.37, 0.65, 0.08, ink, 0, 0.43, -0.34, "arm", pivot);
  box(0.36, 0.24, 0.65, 0.065, ink, 0, 0.385, 3.04, "arm", pivot);
  box(0.085, 0.22, 0.12, 0.025, black, 0, 0.18, 3.2, "arm", pivot);
  box(0.1, 0.1, 2.62, 0.04, black, 3.62, 0.033, 0.12);
  s.target(1.12, 0.32, 2.66, 3.62, 0.16, 0.12, "pitch");
  const slider = box(0.85, 0.26, 0.43, 0.06, side, 3.62, 0.16, 0, "pitch");
  box(0.79, 0.06, 0.33, 0.03, silver, 0, 0.144, 0, "", slider);
  box(0.71, 0.017, 0.031, 0, ink, 0, 0.181, 0, "", slider);
  for (let i = 0; i <= 20; i++)
    box(
      i % 5 ? 0.09 : 0.19,
      0.012,
      0.014,
      0,
      side,
      3.05,
      0.016,
      -1.04 + i * 0.116,
    );
  panel.label("PITCH", 3.62, -1.42, 0.13);
  const cue = s.keycap(2.28, 2.43, 0.74, 0.78, "cue", bright);
  paint(0.69, 0.55, 0, 0.11, 0, cue).label("CUE", 0, 0, 0.15);
  let angle = 0,
    lastAngle = 0,
    drag = false,
    velocity = 0,
    lastLabel = "",
    cueDown = false;
  const tau = Math.PI * 2;
  const position = () => Number(v.position) / 100;
  const pitch = (n: number) => {
    s.set({ speed: Math.min(150, Math.max(50, Math.round(n))) });
    syncAudio();
  };
  let track: HTMLAudioElement | undefined,
    url = "";
  function positionTrack() {
    if (track && Number.isFinite(track.duration))
      track.currentTime = track.duration * position();
  }
  function releaseTrack() {
    if (!track) return;
    track.pause();
    track.onloadedmetadata = null;
    track.onerror = null;
    track.removeAttribute("src");
    track.load();
    track = undefined;
  }
  function transport(run: boolean) {
    if (!track) return;
    const current = track;
    if (run)
      void current.play().catch(() => {
        if (track === current && s.running && current.paused) s.play(false);
      });
    else current.pause();
  }
  function syncAudio() {
    const src = String(v.audioSrc || "");
    if (src !== url) {
      releaseTrack();
      url = src;
      if (url) {
        track = new Audio();
        track.loop = true;
        track.preservesPitch = false;
        track.onloadedmetadata = positionTrack;
        track.onerror = () => s.play(false);
        track.src = src;
        transport(s.running);
      }
    }
    if (track) {
      track.playbackRate = Number(v.speed) / 100;
      track.muted = !v.sound;
    }
  }
  s.onTransport(transport);
  syncAudio();
  function seek(p: number) {
    velocity = 0;
    s.set({ position: Math.round(100 * ((p + 1) % 1)) });
    angle = -position() * tau;
    positionTrack();
  }
  angle = -position() * tau;
  let playhead = angle;
  return {
    draw(dt) {
      if (lastLabel !== v.label) {
        label.ctx.clearRect(-0.95, -0.86, 1.9, 0.75);
        lastLabel = String(v.label);
        label.label(
          lastLabel,
          0,
          -0.41,
          Math.min(0.24, 2.48 / Math.max(1, lastLabel.length)),
        );
      }
      if (!drag) {
        velocity +=
          ((s.running ? (-tau * Number(v.speed)) / 180 : 0) - velocity) *
          (1 - Math.exp(-dt * 8));
        angle += velocity * dt;
      }
      record.rotation.y = angle;
      slider.position.z = 1.28 - (Number(v.speed) - 50) * 0.0232;
      cue.position.y = cueDown ? 0.08 : 0.16;
      const target = s.running
        ? -0.32 - 0.42 * ((-angle / (tau * 8) + 1000) % 1)
        : -0.031;
      pivot.rotation.y += (target - pivot.rotation.y) * (1 - Math.exp(-dt * 6));
      pivot.position.y +=
        ((s.running ? 0.15 : 0.29) - pivot.position.y) *
        (1 - Math.exp(-dt * 8));
    },
    dispose: releaseTrack,
    sync() {
      syncAudio();
      const next = -position() * tau;
      if (next !== playhead && !drag) {
        positionTrack();
        angle = next;
        playhead = next;
      }
    },
    down({ part, x: mx, z }) {
      if (part === "arm") s.play();
      if (part === "pitch") pitch(50 + (1.28 - z) / 0.0232);
      if (part === "cue") {
        cueDown = true;
        seek(0);
      }
      if (part === "vinyl") {
        lastAngle = Math.atan2(z, mx - x);
        drag = true;
        velocity = 0;
      }
    },
    move({ part, x: mx, z }) {
      if (part === "pitch") pitch(50 + (1.28 - z) / 0.0232);
      if (drag) {
        const a = Math.atan2(z, mx - x),
          delta = Math.atan2(Math.sin(a - lastAngle), Math.cos(a - lastAngle));
        angle -= delta;
        lastAngle = a;
        if (Math.abs(delta) > 0.04)
          s.note(240 + Math.abs(delta) * 420, 0.065, 0.045, "triangle", 90);
      }
    },
    up() {
      if (drag) {
        seek((((-angle / tau) % 1) + 1) % 1);
        drag = false;
        playhead = angle;
      }
      cueDown = false;
    },
    key(k) {
      if (k === "ArrowUp" || k === "ArrowDown")
        pitch(Number(v.speed) + (k === "ArrowUp" ? 5 : -5));
      if (k === "ArrowLeft" || k === "ArrowRight")
        seek(position() + (k === "ArrowRight" ? 0.05 : -0.05));
      if (k === "cue") seek(0);
    },
    stepLength: () => (0.285 * 100) / Number(v.speed),
    beat() {
      if (drag || track) return;
      const notes = [220, 329.63, 415.3, 493.88, 293.66, 369.99, 440, 329.63];
      const i = Math.floor(((-angle / tau) * 8 + 8000) % 8);
      const hz = (notes[i] * Number(v.speed)) / 100;
      s.note(hz, 0.58, 0.17, "triangle");
      s.note(hz / 2, 0.72, 0.17);
    },
  };
});
export default function LoopDeck({
  label = "Side A",
  speed = 100,
  position = 0,
  sound = true,
  audioSrc = "",
  ...events
}: InstrumentProps & {
  audioSrc?: string;
  label?: string;
  speed?: number;
  position?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLoop}
      settings={{ label, speed, position, sound, audioSrc }}
      description="Loop. Spin the vinyl, drag the pitch fader or tap the arm. Space plays, up and down adjust speed, left and right cue the record."
    />
  );
}
