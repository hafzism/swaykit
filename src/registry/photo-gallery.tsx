"use client";
import * as React from "react";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

// Four small, deterministic travel prints. Keep the demo offline and the component portable.
function landscape(ctx: CanvasRenderingContext2D, index: number) {
  const [sky, horizon, sun, far, mid, near] = [
    ["#275d77", "#fad19f", "#fffadb", "#748a84", "#455b56", "#123737"],
    ["#a94525", "#ffb876", "#ffeb9c", "#be502e", "#883a27", "#402627"],
    ["#9299bc", "#ffcbbc", "#fffddd", "#87718b", "#614861", "#241d3a"],
    ["#204863", "#7cd4d0", "#fff3ce", "#479097", "#335363", "#142c3c"],
  ][index % 4];
  let seed = index + 12;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const g = ctx.createLinearGradient(0, 0, 0, 396);
  g.addColorStop(0, sky);
  g.addColorStop(1, horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 640);
  const x = [418, 269, 475, 172][index % 4];
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(x, 239, index % 2 ? 137 : 84, 0, 2 * Math.PI);
  ctx.fill();
  for (let l = 0; l < 4; l++) {
    ctx.fillStyle = [far, mid, near, near][l];
    ctx.beginPath();
    ctx.moveTo(0, 640);
    let walk = 0;
    for (let j = 0; j <= 640; j += 2) {
      walk = walk * 0.968 + (noise() - 0.5) * 6;
      const t = j * 0.008 + index * 5 + l * 2;
      const y =
        319 +
        l * 55 +
        Math.sin(t) * 69 +
        Math.cos(2.16 * t) * 24 +
        Math.sin(t * 6) * 11 +
        walk;
      ctx.lineTo(j, y);
    }
    ctx.lineTo(640, 640);
    ctx.fill();
    if (l === 1 && index % 2 === 0) {
      ctx.fillStyle = horizon;
      ctx.fillRect(0, 410, 640, 230);
      for (let n = 0; n < 1800; n++) {
        ctx.fillStyle = noise() > 0.5 ? sky + "60" : sun + "97";
        ctx.fillRect(
          noise() * 640,
          410 + noise() * 230,
          noise() * 50,
          1 + noise() * 3,
        );
      }
    }
  }
  for (let i = 0; i < 55000; i++) {
    ctx.fillStyle = noise() > 0.5 ? "#0001" : "#fff1";
    ctx.fillRect(noise() * 640, noise() * 640, 2, 2);
  }
}

const setupGallery = objectStage(12.6, 8.35, (s) => {
  const { values: v } = s;
  const stock = s.finish(0xeee9df, 0.018, 0.84);
  const sheets = Array.from({ length: 6 }, (_, i) => {
    const root = s.group();
    s.box(root, 3.93, 4.64, 0.058, 0.027, stock, 0, 0, 0, "card" + i);
    const art = s.artwork(704, 832);
    art.mat.transparent = false;
    art.mat.depthWrite = true;
    const front = s.plane(root, 3.89, 4.6, art.mat, 0, 0, 0.031);
    front.castShadow = false;
    const shade = s.pool(s.scene, 6.65, 7.15, 0, 0, -0.22, "#101117", 0.42);
    return {
      i,
      root,
      shade,
      art,
      image: new Image(),
      src: "",
      x: 0,
      y: 0,
      a: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      lift: 0,
    };
  });
  let count = 0,
    selection = 0,
    stack = false,
    focus = false,
    grabbing = false,
    ready = false;
  let order: number[] = [];
  const layout = [
    [-3.42, 0.61, 0.19],
    [3.27, -0.41, -0.21],
    [0.14, -0.35, -0.052],
    [-2.22, -1.35, -0.14],
    [2.58, 1.35, 0.15],
    [-0.84, 1.34, 0.08],
  ];
  function decorate(i: number) {
    const { art, image } = sheets[i],
      ctx = art.ctx;
    ctx.fillStyle =
      v.paper === "ink"
        ? "#1a1919"
        : v.paper === "cream"
          ? "#f4e9d4"
          : "#faf9f6";
    ctx.fillRect(0, 0, 704, 832);
    ctx.save();
    ctx.translate(32, 33);
    ctx.beginPath();
    ctx.rect(0, 0, 640, 640);
    ctx.clip();
    ctx.filter =
      v.film === "mono"
        ? "grayscale(1)"
        : v.film === "warm"
          ? "sepia(.47)"
          : "none";
    if (image.complete && image.naturalWidth) {
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      ctx.drawImage(
        image,
        (image.naturalWidth - side) / 2,
        (image.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        640,
        640,
      );
    } else landscape(ctx, i);
    ctx.restore();
    ctx.fillStyle = v.paper === "ink" ? "#f3eee6" : "#242422";
    ctx.font = "italic 51px Georgia,serif";
    ctx.fillText(String(v.caption), 38, 768, 514);
    ctx.textAlign = "right";
    ctx.font = "23px monospace";
    ctx.fillText(
      String(i + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0"),
      664,
      761,
    );
    ctx.textAlign = "left";
    art.texture.needsUpdate = true;
  }
  function arrange() {
    order = Array.from({ length: count }, (_, i) => i);
    selection = count - 1;
    focus = false;
    for (const card of sheets) {
      const { i } = card;
      card.root.visible = i < count;
      card.shade.material.visible = i < count;
      const [x, y, a] = layout[i];
      card.x = stack
        ? (i - count / 2) * 0.22
        : count === 1
          ? 0
          : count === 2
            ? i
              ? 2
              : -2
            : x;
      card.y = stack ? i * 0.08 : count === 1 ? 0 : y;
      card.a = stack ? -0.18 + i * 0.12 : a;
      card.vx = card.vy = card.spin = 0;
      if (!ready) card.root.position.set(card.x, card.y, i * 0.115);
      if (!ready) card.root.rotation.z = card.a;
    }
    ready = true;
  }
  let last = "";
  function sync() {
    const list = JSON.parse(String(v.images)) as string[];
    const key = JSON.stringify([list, v.caption, v.paper, v.film]);
    if (key === last) return;
    last = key;
    const next = list.length || 3;
    if (next !== count) {
      grabbing = false;
      count = next;
      arrange();
    }
    stock.color.setHex(v.paper === "ink" ? 0x181819 : 0xeeeae3);
    for (const card of sheets) {
      const { i } = card;
      const url = list[i] || "";
      if (url !== card.src) {
        card.src = url;
        card.image.onload = null;
        card.image = new Image();
        if (url) {
          card.image.crossOrigin = "anonymous";
          card.image.onload = () => {
            decorate(i);
            s.redraw();
          };
          card.image.src = url;
        }
      }
      if (i < count) decorate(i);
    }
  }
  sync();
  function raise(i: number) {
    selection = i;
    order = order.filter((n) => n !== i);
    order.push(i);
  }
  function key(name: string) {
    if (grabbing) return;
    if (name === "Home" || name === "spread") {
      stack = false;
      arrange();
    }
    if (name === "stack") {
      stack = true;
      arrange();
    }
    if (name === "ArrowLeft" || name === "ArrowRight") {
      raise((selection + (name === "ArrowLeft" ? count - 1 : 1)) % count);
    }
    if (name === "Enter" || name === " " || name === "focus") focus = !focus;
  }
  let x0 = 0,
    y0 = 0,
    a0 = 0,
    time = 0;
  return {
    sync,
    key,
    dispose() {
      for (const sheet of sheets) sheet.image.onload = null;
    },
    press(e) {
      const i = Number(e.part.slice(4));
      if (focus && i !== selection) focus = false;
      raise(i);
      grabbing = true;
      const card = sheets[i];
      x0 = card.x;
      y0 = card.y;
      a0 = card.a;
      card.vx = card.vy = card.spin = time = 0;
    },
    drag(e) {
      if (!grabbing) return;
      const card = sheets[selection];
      if (focus) {
        focus = false;
        x0 = 0;
        y0 = 0;
      }
      const dt = Math.max(0.016, e.age - time);
      time = e.age;
      const x = THREE.MathUtils.clamp(x0 + e.dx, -4.22, 4.22);
      const y = THREE.MathUtils.clamp(y0 + e.dy, -1.84, 1.84);
      card.vx = THREE.MathUtils.clamp((x - card.x) / dt, -15, 15);
      card.vy = THREE.MathUtils.clamp((y - card.y) / dt, -12, 12);
      card.a = a0 - 0.085 * e.dx;
      card.spin = -card.vx * 0.11;
      card.x = x;
      card.y = y;
    },
    release(e, cancelled) {
      if (!grabbing) return;
      grabbing = false;
      if (!cancelled && !e.moved) focus = !focus;
      if (cancelled || e.age - time > 0.11) {
        const card = sheets[selection];
        card.vx = card.vy = card.spin = 0;
      }
    },
    draw(dt, _, reduced) {
      let moving = false;
      const blend = reduced ? 1 : 1 - Math.exp(-dt * (grabbing ? 32 : 17));
      const friction = Math.exp(-dt * (3 + Number(v.friction) * 0.11));
      for (let rank = 0; rank < count; rank++) {
        const card = sheets[order[rank]];
        const { root, shade } = card;
        const active = card.i === selection,
          up = active && grabbing,
          open = active && focus;
        if (!up) {
          card.vx *= reduced ? 0 : friction;
          card.vy *= reduced ? 0 : friction;
          card.spin *= reduced ? 0 : friction;
          card.x += card.vx * dt;
          card.y += card.vy * dt;
          card.a += card.spin * dt;
          if (Math.abs(card.x) > 4.22) {
            card.x = Math.sign(card.x) * 4.22;
            card.vx *= -0.5;
          }
          if (Math.abs(card.y) > 1.84) {
            card.y = Math.sign(card.y) * 1.84;
            card.vy *= -0.5;
          }
          if (
            Math.abs(card.vx) + Math.abs(card.vy) + Math.abs(card.spin) >
            0.02
          )
            moving = true;
        }
        const approach = (n: number, t: number) => {
          if (Math.abs(n - t) < 0.0007) return t;
          moving = true;
          return n + (t - n) * blend;
        };
        root.position.x = approach(root.position.x, open ? 0 : card.x);
        root.position.y = approach(root.position.y, open ? 0 : card.y);
        // Changing the draw order is discrete, so two prints never intersect as they trade places.
        card.lift = approach(card.lift, open ? 0.84 : up ? 0.46 : 0);
        root.position.z = rank * 0.112 + (active ? card.lift : 0);
        root.rotation.z = approach(root.rotation.z, open ? 0.012 : card.a);
        root.rotation.y = approach(root.rotation.y, up ? -0.07 : 0);
        root.rotation.x = approach(root.rotation.x, up ? 0.06 : 0);
        root.scale.setScalar(
          approach(root.scale.x, open ? 1.58 : up ? 1.05 : 1),
        );
        shade.position.set(
          root.position.x + 0.09,
          root.position.y - 0.13 - card.lift * 0.32,
          root.position.z - 0.089,
        );
        shade.rotation.z = root.rotation.z;
        shade.scale.setScalar(root.scale.x + 0.035);
        shade.material.opacity = up ? 0.22 : 0.46;
      }
      return moving;
    },
  };
});

export default function PhotoGallery({
  images = [],
  caption = "Field notes",
  film = "color",
  paper = "white",
  friction = 42,
  action,
  onSnapshot,
  ...events
}: InstrumentProps & {
  images?: string[];
  caption?: string;
  film?: "color" | "warm" | "mono";
  paper?: "white" | "cream" | "ink";
  friction?: number;
}) {
  const [command, send] = React.useState<{ name: string }>();
  React.useEffect(() => {
    if (action) send(action);
  }, [action]);
  return (
    <div
      data-sk-gallery=""
      style={{
        width: "100%",
        height: "100%",
        aspectRatio: "1.42",
        display: "flex",
        flexDirection: "column",
        minHeight: 214,
        position: "relative",
        alignItems: "center",
      }}
    >
      <style>{`
      [data-sk-gallery] [data-instrument]{min-height:0!important;flex:1;}
      [data-sk-gallery] nav{display:flex;gap:3px;align-items:center;height:52px}
      [data-sk-gallery] button{display:grid;place-items:center;min-height:44px;min-width:44px;background:none;color:inherit;border:0;border-radius:30px;cursor:pointer;font:550 12px system-ui;padding:0 10px;touch-action:manipulation}
      [data-sk-gallery] button:hover,[data-sk-gallery] button:focus-visible{background:#8882}
    `}</style>
      <InstrumentFrame
        {...events}
        setup={setupGallery}
        settings={{
          images: JSON.stringify(images.slice(0, 6)),
          caption,
          film,
          paper,
          friction,
        }}
        action={command}
        onSnapshot={onSnapshot}
        description="Photo gallery. Drag and flick prints or tap to enlarge. Left and right choose a photo, Space enlarges and Home spreads the prints."
      />
      {!onSnapshot && (
        <nav aria-label="Photo actions">
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => send({ name: "ArrowLeft" })}
          >
            ←
          </button>
          <button type="button" onClick={() => send({ name: "stack" })}>
            Stack
          </button>
          <button type="button" onClick={() => send({ name: "spread" })}>
            Spread
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => send({ name: "ArrowRight" })}
          >
            →
          </button>
        </nav>
      )}
    </div>
  );
}
