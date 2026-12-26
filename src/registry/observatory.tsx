"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupObservatory = benchStage(
  10.2,
  7.85,
  -3.23,
  0.16,
  -0.106,
  (
    {
      n,
      group,
      disc,
      hit,
      enamel,
      chrome,
      ink,
      steel,
      brass,
      dark,
      stamp,
      face,
      ring,
      change,
    },
    r,
    s,
  ) => {
    const stand = group(r, -1.89);
    for (let i = 0; i < 3; i++) {
      const leg = group(stand, 0, 0.83);
      leg.rotation.order = "YXZ";
      leg.rotation.y = (i * 2 * Math.PI) / 3;
      leg.rotation.x = -0.469;
      disc(leg, 0.14, 2.53, enamel, 0, -1.23);
      disc(leg, 0.1, 1.92, steel, 0, -3.44);
      disc(leg, 0.194, 0.31, dark, 0, -4.36);
      disc(leg, 0.19, 0.29, dark, 0, -2.5);
    }
    disc(stand, 0.58, 0.42, dark, 0, 0.68);
    disc(stand, 0.45, 0.63, chrome, 0, 0.92);
    const scope = group(stand, 0, 1.22);
    const barrel = group(scope);
    barrel.rotation.z = -Math.PI / 2;
    disc(barrel, 0.57, 3.38, enamel);
    for (const [z, d, h, m] of [
      [1.32, 0.683, 1.37, dark],
      [2.03, 0.72, 0.131, brass],
      [-1.49, 0.62, 0.422, dark],
      [-1.92, 0.26, 0.66, steel],
      [-2.3, 0.36, 0.29, ink],
    ] as const)
      disc(barrel, d, h, m, 0, z);
    disc(barrel, 0.68, 0.04, s.finish(0x104573, 0.45, 0.07), 0, 2.11);
    face(stand, 0.36, 0.17, brass, 0, 1.22, 0.6);
    hit(scope, 0, 0, 0, 5.06, 1.62, 1.47, "tilt");
    const view = group(r, 2.74, -0.29);
    face(view, 1.87, 0.37, dark, 0, 0, 0, "zoom");
    ring(view, 1.77, 0.096, brass, 0, 0, 0.19);
    const art = s.artwork(480, 480),
      c = art.ctx;
    s.plane(view, 3.37, 3.37, art.mat, 0, 0, 0.205);
    const info = stamp(view, 2.16, 0.36, 0, -2.24, 0, "", "#292e39");
    function repaint() {
      const zoom = n("zoom");
      scope.rotation.z = n("elevation") * 0.01745;
      c.clearRect(0, 0, 480, 480);
      c.save();
      c.beginPath();
      c.arc(240, 240, 240, 0, 2 * Math.PI);
      c.clip();
      c.fillStyle = "#0d1130";
      c.fillRect(0, 0, 480, 480);
      c.translate(240, 240);
      c.scale(zoom, zoom);
      c.translate(0, (n("elevation") - 24) * 5);
      for (let i = 0; i < 260; i++) {
        c.fillStyle = i % 3 ? "#99aadc" : "#ffe6c4";
        c.fillRect(
          ((i * 311) % 503) - 242,
          ((i * 97) % 919) - 430,
          (i % 3) + 1,
          (i % 3) + 1,
        );
      }
      c.rotate(-0.39);
      function orbit(a: number) {
        c.beginPath();
        c.ellipse(0, 0, 158, 37, 0, a, a + Math.PI);
        c.strokeStyle = "#dbad82";
        c.lineWidth = 22;
        c.stroke();
        c.lineWidth = 3;
        c.strokeStyle = "#564577";
        c.stroke();
      }
      orbit(Math.PI);
      const g = c.createRadialGradient(-47, -57, 0, 0, 0, 108);
      g.addColorStop(0, "#fff7b8");
      g.addColorStop(0.63, "#fc9357");
      g.addColorStop(1, "#241759");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 88, 0, Math.PI * 2);
      c.fill();
      orbit(0);
      c.restore();
      art.texture.needsUpdate = true;
      info.print(n("elevation") + "°   /   ×" + zoom);
    }
    let start = 0;
    function zoom() {
      s.set({ zoom: (n("zoom") % 3) + 1 });
      repaint();
    }
    return {
      sync: repaint,
      press() {
        start = n("elevation");
      },
      drag(e) {
        change("elevation", start + e.dy * 17, -10, 50);
        repaint();
      },
      release(e, c) {
        if (!e.moved && !c) zoom();
      },
      key(k) {
        if (k === " " || k === "Enter") zoom();
        else
          change(
            "elevation",
            k === "Home"
              ? 0
              : n("elevation") +
                  (k === "ArrowDown" || k === "ArrowLeft" ? -2 : 2),
            -10,
            50,
          );
        repaint();
      },
      draw() {
        return false;
      },
    };
  },
);

export default function Observatory({
  finish = "marine",
  elevation = 24,
  zoom = 1,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "saffron" | "rose";
  elevation?: number;
  zoom?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupObservatory}
      settings={{ finish, elevation, zoom }}
      description="Observatory. Drag vertically or use arrows to tilt. Tap or press Space to magnify. Home returns to the horizon."
    />
  );
}
