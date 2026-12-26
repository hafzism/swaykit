const halfRink = 4.82,
  rail = 2.53;
const paddleRadius = 0.615,
  puckRadius = 0.341;
const reach = paddleRadius + puckRadius;
const inside = (n: number, limit: number) =>
  Math.min(limit, Math.max(-limit, n));

function mallet(x: number, y: number) {
  return { x, y, toX: x, toY: y, vx: 0, vy: 0 };
}
type Mallet = ReturnType<typeof mallet>;

function steer(m: Mallet, speed: number, h: number) {
  const dx = m.toX - m.x,
    dy = m.toY - m.y;
  const step = Math.min(1, (speed * h) / (Math.hypot(dx, dy) || 1));
  m.vx = (dx * step) / h;
  m.vy = (dy * step) / h;
  m.x += m.vx * h;
  m.y += m.vy * h;
}

// All distances are local to the rink. A speed-limited mallet can never
// teleport through a puck, even on a dropped frame or a long pointer jump.
export class HockeyMatch {
  player = mallet(-3.45, -0.35);
  robot = mallet(3.45, 0.35);
  puck = { x: -0.7, y: 0, vx: 0, vy: 0, spin: 0, direction: 0 };
  goals = [0, 0];
  waiting = true;
  strikeTime = 0;
  lastGoal = -1;
  cooldown = 0;
  private age = 0;
  private stuck = 0;
  private aiTime = 0;
  private origin = { x: 0, y: 0 };
  private serveDirection = -1;

  get over() {
    return Math.max(...this.goals) >= 5;
  }

  private setup() {
    Object.assign(this.player, mallet(-3.45, -0.35));
    Object.assign(this.robot, mallet(3.45, 0.35));
    Object.assign(this.puck, {
      x: -0.7,
      y: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      direction: 0,
    });
    this.strikeTime = 0;
    this.age = this.stuck = this.aiTime = 0;
  }

  restart() {
    this.setup();
    this.goals = [0, 0];
    this.lastGoal = -1;
    this.waiting = true;
    this.cooldown = 0;
    this.serveDirection = -1;
  }

  target(x: number, y: number) {
    if (this.cooldown || this.over) return;
    this.player.toX = Math.min(
      -paddleRadius,
      Math.max(-halfRink + paddleRadius, x),
    );
    this.player.toY = inside(y, rail - paddleRadius);
    this.strikeTime = 0;
  }

  strike() {
    if (this.cooldown || this.over) return;
    const p = this.puck;
    if (!this.strikeTime)
      this.origin = { x: this.player.toX, y: this.player.toY };
    this.target(
      p.x + p.vx * 0.09 - 0.18,
      p.y + p.vy * 0.09 + (p.y > 0 ? 0.17 : -0.17),
    );
    this.strikeTime = 0.245;
  }

  private think(level: string) {
    const p = this.puck,
      m = this.robot;
    const attack = p.x > 0.35 && p.vx > -1;
    const error = level === "pro" ? 0.18 : level === "rookie" ? 1.18 : 0.58;
    const aim = Math.sin(this.age * 5.1) * error;
    m.toX = attack
      ? Math.min(halfRink - paddleRadius, Math.max(paddleRadius, p.x - 0.16))
      : 3.81;
    const y = attack
      ? p.y + Math.sin(this.age * 3) * 0.15 + aim * 0.32
      : p.x < -0.6
        ? Math.sin(this.age * 2.4) * 0.71
        : p.y + p.vy * 0.085 + aim;
    m.toY = inside(y, rail - paddleRadius);
    this.aiTime = level === "pro" ? 0.041 : level === "rookie" ? 0.18 : 0.095;
  }

  private hit(m: Mallet) {
    const p = this.puck,
      dx = p.x - m.x,
      dy = p.y - m.y;
    const dist = Math.hypot(dx, dy);
    if (dist >= reach) return 0;
    const nx = dist ? dx / dist : m === this.player ? 1 : -1;
    const ny = dist ? dy / dist : 0;
    p.x = m.x + nx * reach;
    p.y = m.y + ny * reach;
    const rel = (m.vx - p.vx) * nx + (m.vy - p.vy) * ny;
    if (rel <= 0) return 0;
    p.vx += 1.85 * rel * nx;
    p.vy += 1.85 * rel * ny;
    p.spin = inside((m.vx - p.vx) * ny - (m.vy - p.vy) * nx, 13);
    this.waiting = false;
    return rel;
  }

  step(dt: number, level: string) {
    if (this.over || dt <= 0) return 0;
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
      if (!this.cooldown) {
        this.setup();
        this.puck.x = 0;
        this.puck.vx = this.serveDirection * 6.3;
        this.puck.vy = (this.goals[0] + this.goals[1]) % 2 === 0 ? 2.2 : -2.2;
      }
      return 0;
    }
    const parts = Math.ceil(dt * 280);
    const h = dt / parts;
    const p = this.puck;
    let impact = 0;
    for (let i = 0; i < parts; i++) {
      this.age += h;
      if (this.strikeTime > 0) {
        this.strikeTime = Math.max(0, this.strikeTime - h);
        if (!this.strikeTime) this.target(this.origin.x, this.origin.y);
      }
      steer(this.player, 18, h);
      if (!this.waiting) {
        this.aiTime -= h;
        if (this.aiTime <= 0) this.think(level);
        steer(
          this.robot,
          level === "pro" ? 9.2 : level === "rookie" ? 3.3 : 5.1,
          h,
        );
      }
      p.x += h * p.vx;
      p.y += h * p.vy;
      p.direction += h * p.spin;
      p.spin *= Math.exp(-h * 1.7);
      impact = Math.max(impact, this.hit(this.player), this.hit(this.robot));
      if (this.waiting) continue;

      const cornerX = Math.abs(p.x) - 3.96,
        cornerY = Math.abs(p.y) - 1.66;
      const cornerLength = Math.hypot(cornerX, cornerY);
      if (cornerX > 0 && cornerY > 0 && cornerLength > 0.52) {
        const nx = (cornerX * Math.sign(p.x)) / cornerLength,
          ny = (cornerY * Math.sign(p.y)) / cornerLength;
        const speed = p.vx * nx + p.vy * ny;
        p.x -= nx * (cornerLength - 0.52);
        p.y -= ny * (cornerLength - 0.52);
        if (speed > 0) {
          impact = Math.max(impact, speed);
          p.vx -= 1.95 * nx * speed;
          p.vy -= 1.95 * ny * speed;
        }
      }
      if (Math.abs(p.y) > rail - puckRadius) {
        p.y = inside(p.y, rail - puckRadius);
        if (p.vy * p.y > 0) {
          impact = Math.max(impact, Math.abs(p.vy));
          p.vy *= -0.945;
        }
      }
      if (Math.abs(p.x) > halfRink - puckRadius) {
        if (Math.abs(p.y) < 0.92) {
          this.lastGoal = p.x > 0 ? 0 : 1;
          this.serveDirection = p.x > 0 ? 1 : -1;
          this.goals[this.lastGoal]++;
          this.cooldown = 1.12;
          p.vx = p.vy = p.spin = 0;
          break;
        }
        p.x = inside(p.x, halfRink - puckRadius);
        if (p.vx * p.x > 0) {
          impact = Math.max(impact, Math.abs(p.vx));
          p.vx *= -0.94;
        }
      }

      const speed = Math.hypot(p.vx, p.vy);
      const drag = Math.min(Math.exp(-0.32 * h), 14 / (speed || 1));
      p.vx *= drag;
      p.vy *= drag;
      // Automatic face-off if the puck stalls or gets pinned in a corner.
      if (
        speed < 1.45 ||
        Math.abs(p.vx) < 0.3 ||
        Math.abs(p.x) > 4.12 ||
        Math.abs(p.y) > 1.97
      )
        this.stuck += h;
      else this.stuck = 0;
      if (this.stuck > 0.91) {
        const side = p.x > 0 ? -1 : 1;
        const aim = Math.sin(this.age * 2.2);
        this.setup();
        p.x = 0;
        p.vx = side * 6.6;
        p.vy = aim * 2.3;
      }
    }
    return impact;
  }

  get moving() {
    const m = this.player;
    return (
      !this.over &&
      (!this.waiting ||
        this.strikeTime > 0 ||
        Math.hypot(m.toX - m.x, m.toY - m.y) > 0.001)
    );
  }
}
