"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupTicketPunch = benchStage(
  10.7,
  6.3,
  -2.52,
  0.22,
  0.15,
  (
    {
      v,
      n,
      change,
      chrome,
      ink,
      brass,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    r.position.x = 0.02;
    base(r, 3.57, 0.5, 3.57, -1.62, dark);
    box(r, 1.93, 1.38, 1.33, 0.17, enamel, 0, -0.67, -1.17);
    box(r, 2.75, 0.21, 2.65, 0.096, enamel, 0, -1.21, 0.13);
    box(r, 1.19, 0.18, 1.02, 0.08, brass, 0, -0.99, 0.51);
    const press = group(r, 0, 0.23, -1.16);
    disc(press, 0.41, 2.17, chrome).rotation.z = Math.PI / 2;
    box(press, 1.76, 0.49, 3.53, 0.19, enamel, 0, 0, 1.37);
    box(press, 2.46, 0.48, 1.33, 0.18, ink, 0, 0.24, 2.42);
    stamp(press, 1.28, 0.28, 0, 0.04, 3.15, "PRESS");
    disc(press, 0.23, 0.69, brass, 0, -0.43, 1.94);
    hit(press, 0, 0.26, 1.72, 2.73, 0.86, 3.82, "punch");
    const track = group(r, 0, -0.628, 0.94);
    const strip = group(track, 0, 0, 0.04);
    strip.rotation.x = -1.11;
    const a = s.artwork(720, 257),
      c = a.ctx;
    s.plane(strip, 5.56, 1.99, a.mat, 0, 0, 0, "card");
    hit(strip, 0, 0, 0, 5.64, 2.31, 0.12, "card");
    const hitlist = new Set<number>();
    const serial = stamp(r, 1.77, 0.29, 0, -1.58, 1.85, "");
    let prev = "",
      pos = n("position"),
      start = 0,
      travel = 0,
      fired = false;
    function mark() {
      travel = 0.38;
      fired = false;
    }
    function drawTicket() {
      c.clearRect(0, 0, 720, 257);
      c.fillStyle =
        v.stock === "linen"
          ? "#fbdda3"
          : v.stock === "mint"
            ? "#b3e9bc"
            : "#ffa4b1";
      c.fillRect(0, 0, 720, 257);
      c.fillStyle = c.strokeStyle = "#312b2a";
      c.lineWidth = 4;
      c.strokeRect(13, 13, 694, 229);
      c.font = "bold 31px monospace";
      c.fillText("EXHIBIT   /   ENTRY", 34, 62);
      c.font = "bold 51px monospace";
      for (let i = 0; i < 8; i++) {
        const x = 63 + 85 * i;
        c.strokeRect(x - 39, 81, 78, 142);
        c.fillText(String(i + 1), x - 15, 201);
        c.beginPath();
        c.arc(x, 121, 21, 0, Math.PI * 2);
        c.stroke();
        if (hitlist.has(i + 1)) {
          c.fillStyle = "#372b22";
          c.fill();
        }
      }
      a.texture.needsUpdate = true;
    }
    return {
      press() {
        start = n("position");
      },
      drag(e) {
        if (e.part === "card") change("position", start - e.dx * 1.52, 1, 8);
      },
      release(e, cancel) {
        if (cancel || e.moved) return;
        if (e.part === "punch") mark();
        else {
          hitlist.clear();
          prev = "";
        }
      },
      key(k) {
        if (k === " " || k === "Enter") mark();
        else if (k === "Home") {
          hitlist.clear();
          prev = "";
        } else
          change(
            "position",
            n("position") + (k === "ArrowLeft" ? -1 : 1),
            1,
            8,
          );
      },
      draw(dt, held, reduced) {
        travel = Math.max(0, travel - dt);
        if (!fired && travel > 0 && travel < 0.23) {
          hitlist.add(n("position"));
          fired = true;
          click("wood");
        }
        pos = reduced
          ? n("position")
          : THREE.MathUtils.damp(pos, n("position"), 16, dt);
        track.position.x = (4.5 - pos) * 0.657;
        press.rotation.x =
          -0.53 +
          0.61 *
            (held?.part === "punch"
              ? 0.93
              : Math.sin((Math.PI * travel) / 0.38));
        const id = String(v.stock) + hitlist.size;
        if (id !== prev) {
          prev = id;
          drawTicket();
        }
        serial.print("0" + n("position") + " / 08");
        return Math.abs(pos - n("position")) > 0.002 || travel > 0;
      },
    };
  },
);

export default function TicketPunch({
  finish = "vermilion",
  position = 3,
  stock = "linen",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "sky" | "saffron";
  position?: number;
  stock?: "linen" | "mint" | "pink";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTicketPunch}
      settings={{ finish, position, stock, sound }}
      description="Ticket Punch. Slide the ticket to line up a number · Press the handle to punch it. Arrows line up a ticket, Space punches and Home replaces it."
    />
  );
}
