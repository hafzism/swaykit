import * as THREE from "three";
import { objectStage } from "./object-stage";
import { type ToyGesture } from "./toy-shop";
type GridStage = Parameters<Parameters<typeof objectStage>[2]>[0];
export function toyGrid(
  s: GridStage,
  p: THREE.Object3D,
  n: number,
  m: number,
  d: number,
  choose: (index: number) => void,
  z = 0.45,
) {
  const at = (i: number) =>
    [
      ((i % n) - (n - 1) / 2) * d,
      ((m - 1) / 2 - Math.floor(i / n)) * d,
    ] as const;
  const ring = s.add(
    p,
    new THREE.TorusGeometry(0.48 * d, 0.037, 8, 40),
    s.finish(0xffc536),
    0,
    0,
    z,
  );
  ring.visible = false;
  let i = 0;
  for (let k = 0; k < m * n; k++)
    s.box(p, d * 0.986, d * 0.986, 0.22, 0, s.hidden, ...at(k), 0.272, "#" + k);
  return {
    at,
    press(e: ToyGesture) {
      ring.visible = false;
      if (e.part.startsWith("#")) {
        i = Number(e.part.slice(1));
        choose(i);
      }
    },
    key(k: string) {
      if (k === "ArrowRight") i = (i + 1) % (m * n);
      else if (k === "ArrowLeft") i = (i + m * n - 1) % (m * n);
      else if (k === "ArrowUp") i = (i + m * n - n) % (m * n);
      else if (k === "ArrowDown") i = (i + n) % (m * n);
      else choose(i);
      ring.visible = true;
      ring.position.set(...at(i), z);
    },
  };
}
