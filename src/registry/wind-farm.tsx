"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupWindFarm = motionStage(
  10.95,
  8.55,
  -2.967,
  0.19,
  -0.44,
  [["yaw", -44, 44, 12], ["wind", 0, 100, 43], "brake", false],
  (
    {
      box,
      group,
      disc,
      face,
      ball,
      stamp,
      hit,
      white,
      steel,
      dark,
      enamel,
      tube,
      plinth,
    },
    root,
    s,
  ) => {
    root.position.x = -0.22;
    const composite = s.finish(0x9bb0cd, 0.41, 0.22);
    const grass = s.finish(0x739757, 0.062, 0.73);
    plinth(root, 8.961, 3.721, -2.995, enamel);
    box(root, 8.623, 0.232, 3.474, 0.111, grass, 0, -2.689);
    const road = box(
      root,
      8.567,
      0.041,
      0.347,
      0.017,
      s.finish(0xdecd9a),
      0,
      -2.562,
      0.621,
    );
    road.rotation.y = 0.106;
    const plants = [-1, 0, 1].map((d, i) => {
      const m = group(root, d * 3.199, -2.592, d === 0 ? 0.336 : -0.465);
      m.scale.setScalar(d === 0 ? 1 : 0.686);
      disc(m, 0.471, 0.225, steel, 0, 0.095);
      tube(m, 0.121, 0.257, 4.272, white, 0, 2.143);
      tube(m, 0.216, 0.272, 1.204, enamel, 0, 0.619);
      const head = group(m, 0, 4.272);
      box(head, 0.56, 0.553, 1.161, 0.156, enamel, 0, 0, -0.143);
      const rotor = group(head, 0, 0, 0.514);
      const blade = new THREE.Shape();
      blade.moveTo(-0.086, 0.031);
      blade.lineTo(-0.211, 0.58);
      blade.quadraticCurveTo(-0.102, 1.65, 0.159, 2.091);
      blade.lineTo(0.231, 2.09);
      blade.lineTo(0.109, 0.583);
      blade.lineTo(0.075, 0.133);
      const geo = new THREE.ExtrudeGeometry(blade, {
        depth: 0.088,
        bevelThickness: 0.024,
        bevelSize: 0.028,
        bevelSegments: 2,
      });
      for (let k = 0; k < 3; k++) {
        const axis = group(rotor);
        axis.rotation.z = k * 2.094;
        s.add(axis, geo, composite);
        box(axis, 0.131, 0.187, 0.131, 0.04, enamel, 0.166, 1.966, 0.038);
      }
      ball(rotor, 0.238, steel, 0, 0, 0.161);
      face(rotor, 0.129, 0.117, enamel, 0, 0, 0.346);
      rotor.rotation.z = i * 0.519;
      hit(m, 0, 3.753, 0, 3.327, 4.316, 1.494, "xy");
      hit(m, 0, 1.572, 0, 1.326, 2.547, 1.017, "y");
      return { rotor, head, i };
    });
    const meter = group(root, 0, -2.41, 1.561);
    box(meter, 2.671, 0.676, 0.486, 0.131, dark);
    const status = stamp(meter, 2.384, 0.407, 0, 0, 0.246, "", "#a0ff98");
    hit(meter, 0, 0, 0, 3.087, 1.045, 0.696, "switch");
    hit(root, 0, -0.343, 0, 6.662, 4.791, 1.042, "xy");
    return ({ x, y, dt, active, reduced }) => {
      const sweep = x * 0.01745;
      const v = y * 0.01 * Math.cos(sweep) * (1 - active);
      plants.forEach(({ rotor, head, i }) => {
        head.rotation.y = sweep;
        if (!reduced) rotor.rotation.z -= v * (3 + i * 0.363) * dt;
      });
      status.print(
        active > 0.912 ? "BRAKE" : Math.round(8600 * v ** 3) + " kW",
      );
      return v > 0.001 && !reduced;
    };
  },
);
export default function WindFarm({
  finish = "sky",
  yaw = 12,
  wind = 43,
  brake = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "sky" | "juniper" | "saffron";
  yaw?: number;
  wind?: number;
  brake?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupWindFarm}
      settings={{ finish, yaw, wind, brake, sound }}
      description="Wind Farm. Drag sideways to turn the nacelles. Slide up to increase wind. Tap the brake. Hold to preview the alternate state. Left and right adjust yaw. Up and down adjust wind. Space toggles brake. Home restores the starting position."
    />
  );
}
