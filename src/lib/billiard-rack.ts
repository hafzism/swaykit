export const railX = 4.98,
  railY = 2.52,
  ballR = 0.243,
  mouth = 0.39;
export const pockets = [-railX, 0, railX].flatMap((x) =>
  [-railY, railY].map((y) => ({ x, y })),
);

export class BilliardRack {
  balls = Array.from({ length: 11 }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    sink: 0,
    spin: 0,
  }));
  strikes = 0;
  scored = 0;
  moving = false;
  constructor() {
    this.restart();
  }
  restart() {
    this.scored = this.strikes = 0;
    this.moving = false;
    let i = 0;
    for (let row = 0; row <= 4; row++)
      for (let col = 0; col < Math.max(1, row); col++) {
        const x = row === 0 ? -2.525 : 1.874 + (row - 1) * ballR * 1.752;
        const y = row === 0 ? 0 : (2 * col - row + 1) * ballR * 1.011;
        Object.assign(this.balls[i++], {
          x,
          y,
          vx: 0,
          vy: 0,
          sink: 0,
          spin: 0,
        });
      }
  }
  shoot(angle: number, power: number) {
    if (this.scored === 10 || this.moving) return;
    const speed = power * 17 + 1.68;
    const cue = this.balls[0];
    cue.vx = Math.cos(angle) * speed;
    cue.vy = Math.sin(angle) * speed;
    this.strikes++;
    this.moving = true;
  }
  step(dt: number, friction: number) {
    const steps = Math.max(1, Math.ceil(dt * 245));
    const h = dt / steps;
    let impact = 0;
    const rolling = (0.86 + friction * 0.029) * h;
    for (let n = 0; n < steps; n++) {
      this.moving = false;
      for (const [i, b] of this.balls.entries()) {
        if (b.sink > 0) {
          if (b.sink < 1) {
            b.sink = Math.min(1, b.sink + h * 4.32);
            this.moving = true;
          }
          continue;
        }
        b.x += b.vx * h;
        b.y += b.vy * h;
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > 0) {
          this.moving = true;
          const k = Math.max(0, 1 - rolling / speed - h * 0.37);
          b.vx *= k;
          b.vy *= k;
          b.spin += (speed * h) / ballR;
        }
        const hole = pockets.find(
          (p) => Math.hypot(b.x - p.x, b.y - p.y) < mouth + 0.018,
        );
        if (hole) {
          b.sink = 0.02;
          b.vx = b.vy = 0;
          b.x = hole.x;
          b.y = hole.y;
          if (i > 0) this.scored++;
          continue;
        }
        if (Math.abs(b.x) > railX - ballR) {
          b.x = Math.sign(b.x) * (railX - ballR);
          if (b.vx * b.x > 0) {
            impact = Math.max(impact, Math.abs(b.vx));
            b.vx *= -0.858;
          }
        }
        if (Math.abs(b.y) > railY - ballR) {
          b.y = Math.sign(b.y) * (railY - ballR);
          if (b.vy * b.y > 0) {
            impact = Math.max(impact, Math.abs(b.vy));
            b.vy *= -0.858;
          }
        }
        for (let j = 0; j < i; j++) {
          const a = this.balls[j];
          if (a.sink) continue;
          const dx = b.x - a.x,
            dy = b.y - a.y;
          const distance = Math.hypot(dx, dy);
          if (distance >= ballR * 2 || !distance) continue;
          const nx = dx / distance,
            ny = dy / distance;
          const overlap = ballR - distance / 2;
          b.x += nx * overlap;
          b.y += ny * overlap;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          const relative = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (relative <= 0) continue;
          const force = relative * 0.981;
          impact = Math.max(impact, relative);
          a.vx -= nx * force;
          a.vy -= ny * force;
          b.vx += nx * force;
          b.vy += ny * force;
        }
      }
    }
    const cue = this.balls[0];
    if (!this.moving && cue.sink) {
      // Place a scratched cue on the closest free spot on the home half.
      for (let i = 0; i <= 10; i++) {
        cue.x = -2.525 + Math.ceil(i / 2) * (i % 2 ? -1 : 1) * 0.374;
        cue.y = 0;
        if (
          this.balls
            .slice(1)
            .every((b) => b.sink || Math.hypot(b.x - cue.x, b.y) > 0.496)
        )
          break;
      }
      cue.sink = 0;
    }
    return impact;
  }
}
