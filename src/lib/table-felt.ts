import * as THREE from "three";

// Small alternating threads and a deterministic nap, shared by both tables.
export function tableFelt(
  texture: THREE.CanvasTexture,
  ctx: CanvasRenderingContext2D,
) {
  let seed = 1881;
  const { width, height } = ctx.canvas;
  const field = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      seed = (seed * 73 + 9274) % 65521;
      const edge = Math.min(x, width - x, y, height - y);
      const light =
        193 +
        (seed / 65521 - 0.5) * 52 +
        ((x + y) % 3 === 0 ? 13 : 0) -
        134 * Math.exp(-edge / 16);
      const k = 4 * (y * width + x);
      field.data[k] = field.data[k + 1] = field.data[k + 2] = light;
      field.data[k + 3] = 255;
    }
  ctx.putImageData(field, 0, 0);
  texture.needsUpdate = true;
}
