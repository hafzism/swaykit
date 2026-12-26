import * as THREE from "three";

// Screen coordinates arrive in orthographic world units. Intersect the local
// play surface even when the viewer tilts or zooms the scene in the studio.
export function playSurface(
  camera: THREE.OrthographicCamera,
  parent: THREE.Object3D,
  height = 0,
) {
  const ray = new THREE.Raycaster(),
    screen = new THREE.Vector2();
  const inverse = new THREE.Matrix4(),
    local = new THREE.Vector3();
  const surface = new THREE.Plane(new THREE.Vector3(0, 0, 1), -height);
  return ({ x, y }: { x: number; y: number }) => {
    parent.updateWorldMatrix(true, false);
    ray.setFromCamera(
      screen.set(
        (x * camera.zoom) / camera.right,
        (y * camera.zoom) / camera.top,
      ),
      camera,
    );
    ray.ray.applyMatrix4(inverse.copy(parent.matrixWorld).invert());
    return ray.ray.intersectPlane(surface, local) ?? local.set(0, 0, height);
  };
}

export function gameStatus(el: HTMLCanvasElement) {
  const node = document.createElement("span");
  node.style.cssText =
    "position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden";
  node.setAttribute("role", "status");
  el.parentElement!.append(node);
  return {
    say(text: string) {
      node.textContent = text;
    },
    dispose() {
      node.remove();
    },
  };
}

// A die-cut seven segment display. Draw the unlit segments too, like a real LED.
export function arcadeDigits(
  ctx: CanvasRenderingContext2D,
  center: number,
  y: number,
  h: number,
  text: string,
  color: string,
) {
  const patterns: Record<string, string> = {
    0: "abcdef",
    1: "bc",
    2: "abged",
    3: "abgcd",
    4: "fgbc",
    5: "afgcd",
    6: "afgecd",
    7: "abc",
    8: "abcdefg",
    9: "abcdfg",
  };
  ctx.save();
  ctx.translate(center - (text.length - 1) * h * 0.39, y);
  ctx.scale(h / 100, h / 100);
  for (const digit of text) {
    function led(segment: string, x: number, y: number, vertical = false) {
      const live = patterns[digit]?.includes(segment);
      ctx.save();
      ctx.translate(x, y);
      if (vertical) ctx.rotate(Math.PI / 2);
      ctx.fillStyle = live ? color : "#2c2729";
      if (live) {
        ctx.shadowBlur = h * 0.08;
        ctx.shadowColor = color;
      }
      ctx.beginPath();
      ctx.moveTo(-23, 0);
      ctx.lineTo(-17, -6);
      ctx.lineTo(17, -6);
      ctx.lineTo(23, 0);
      ctx.lineTo(17, 6);
      ctx.lineTo(-17, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    led("a", 0, -48);
    led("b", 24, -24, true);
    led("c", 24, 24, true);
    led("d", 0, 48);
    led("e", -24, 24, true);
    led("f", -24, -24, true);
    led("g", 0, 0);
    ctx.translate(78, 0);
  }
  ctx.restore();
}
