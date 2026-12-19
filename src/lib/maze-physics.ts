export type Rail = [number, number, number, number];
export const radius = 0.32;
export const goal = { x: 3.36, y: -1.96 };
export function railsFor(layout: string): Rail[] {
  // Centre and dimensions. The same rectangles drive the meshes and collisions.
  const rails: Rail[] = [
    [-4.6, 0, 0.2, 6.4],
    [4.6, 0, 0.2, 6.4],
    [0, 3.1, 9, 0.2],
    [0, -3.1, 9, 0.2],
  ];
  if (layout === "switchback")
    return rails.concat([
      [-2.28, -0.79, 0.17, 4.42],
      [0, 0.79, 0.17, 4.42],
      [2.28, -0.79, 0.17, 4.42],
      [-3.98, 0.03, 1.04, 0.17],
      [-0.53, -0.01, 1.06, 0.17],
      [1.78, 0.01, 1.06, 0.17],
      [4, 0.05, 1, 0.17],
    ]);
  if (layout === "spiral")
    return rails.concat([
      [-2.42, -0.89, 0.17, 4.22],
      [0, 1.14, 4.84, 0.17],
      [2.33, -0.36, 0.17, 3.14],
      [-0.85, -1.3, 3.3, 0.17],
      [0.66, -0.02, 2.04, 0.17],
    ]);
  return rails.concat([
    [-1.65, -1, 0.17, 4],
    [1.65, 1, 0.17, 4],
  ]);
}

export class SteelBall {
  x = -3.36;
  y = -1.96;
  vx = 0;
  vy = 0;
  sunk = false;
  restart() {
    this.x = -3.36;
    this.y = -1.96;
    this.vx = 0;
    this.vy = 0;
    this.sunk = false;
  }
  step(dt: number, ax: number, ay: number, rails: Rail[], friction: number) {
    const steps = Math.ceil(dt * 160);
    const h = dt / steps;
    for (let i = 0; i < steps && !this.sunk; i++) {
      const damping = Math.exp(-h * friction);
      this.vx = (this.vx + ax * h) * damping;
      this.vy = (this.vy + ay * h) * damping;
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > 12) {
        this.vx *= 12 / speed;
        this.vy *= 12 / speed;
      }
      this.x += this.vx * h;
      this.y += this.vy * h;
      // Contact with a rounded rail end can push the ball into a second wall.
      for (let pass = 0; pass < 4; pass++) {
        let collision = false;
        for (const [x, y, w, d] of rails) {
          const dx = this.x - Math.max(x - w / 2, Math.min(x + w / 2, this.x));
          const dy = this.y - Math.max(y - d / 2, Math.min(y + d / 2, this.y));
          const dist = Math.hypot(dx, dy);
          if (dist >= radius || dist === 0) continue;
          collision = true;
          const nx = dx / dist,
            ny = dy / dist;
          this.x += (radius - dist) * nx;
          this.y += (radius - dist) * ny;
          const impact = Math.min(0, this.vx * nx + this.vy * ny);
          this.vx -= 1.33 * impact * nx;
          this.vy -= 1.33 * impact * ny;
        }
        if (!collision) break;
      }
      if (Math.hypot(this.x - goal.x, this.y - goal.y) < 0.4) {
        this.x = goal.x;
        this.y = goal.y;
        this.vx = this.vy = 0;
        this.sunk = true;
      }
    }
  }
}
