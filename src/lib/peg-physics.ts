export const pinRadius = 0.106,
  marbleRadius = 0.22;
export const lanes = [50, 20, 10, 5, 10, 20, 50];
export const boardPins = Array.from({ length: 8 }, (_, row) => {
  const count = row % 2 === 0 ? 6 : 7;
  return Array.from({ length: count }, (_, i) => ({
    x: (i - (count - 1) / 2) * 0.966,
    y: 2.46 - row * 0.74,
  }));
}).flat();

export class FallingMarble {
  x = 0;
  y = 3.36;
  vx = 0;
  vy = 0;
  age = 0;
  slot = -1;
  lastPin = -1;
  constructor(x: number) {
    this.x = x;
  }
  step(dt: number, bounce: number) {
    const substeps = Math.max(1, Math.ceil(dt * 280));
    const h = dt / substeps;
    let impact = 0;
    for (let i = 0; i < substeps; i++) {
      if (this.slot >= 0) break;
      this.age += h;
      this.vy -= h * 25;
      const rebound = bounce * Math.min(1, 3.4 / this.age);
      this.y += this.vy * h;
      this.x += this.vx * h;
      if (Math.abs(this.x) > 3.5 - marbleRadius) {
        this.x = Math.sign(this.x) * (3.5 - marbleRadius);
        if (this.vx * this.x > 0) this.vx *= -rebound;
      }
      for (let k = 0; k < boardPins.length; k++) {
        const pin = boardPins[k];
        if (Math.abs(this.y - pin.y) > pinRadius + marbleRadius) continue;
        const dx = this.x - pin.x,
          dy = this.y - pin.y;
        const dist = Math.hypot(dx, dy);
        const radius = marbleRadius + pinRadius;
        if (dist >= radius || !dist) continue;
        const nx = dx / dist,
          ny = dy / dist;
        this.x = pin.x + nx * radius;
        this.y = pin.y + ny * radius;
        const dot = this.vx * nx + this.vy * ny;
        if (dot >= 0) continue;
        this.vx -= (1 + rebound) * dot * nx;
        this.vy -= (1 + rebound) * dot * ny;
        this.lastPin = k;
        impact = Math.max(impact, -dot);
        // Break an exact balance on a pin without affecting off-centre hits.
        if (Math.abs(nx) < 0.04)
          this.vx += Math.sin(k * 5 + this.age * 4) > 0 ? 0.54 : -0.54;
      }
      if (this.y < -3.08) {
        this.slot = Math.round(this.x) + 3;
        this.x = this.slot - 3;
        this.y = -3.385;
      }
    }
    return impact;
  }
}
