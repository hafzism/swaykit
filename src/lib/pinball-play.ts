// Coordinates in table space. The rails, bumpers and flippers are also the visible model's blueprint.
export const pinRadius = 0.156;
export const bumperRadius = 0.381;
export const pinBumpers = [
  [-1.48, 1.102],
  [0.689, 1.102],
  [-0.395, 2.032],
];
export const guideRails = [
  [-2.783, -3.527, -2.783, 2.547],
  [-2.783, 2.547, -2.492, 3.189],
  [-2.492, 3.189, -1.926, 3.512],
  [-1.926, 3.512, 1.835, 3.512],
  [1.835, 3.512, 2.792, 2.625],
  [2.792, 2.625, 2.792, -3.617],
  [2.075, -3.617, 2.075, 2.295],
  [2.075, 2.295, 1.707, 2.647],
  [-2.783, -1.929, -1.905, -2.348],
  [2.075, -1.929, 1.205, -2.348],
  [-2.229, -0.51, -2.229, -1.402],
  [-2.229, -1.402, -1.663, -1.791],
  [-1.663, -1.791, -2.229, -0.51],
  [1.525, -0.51, 1.525, -1.402],
  [1.525, -1.402, 0.957, -1.791],
  [0.957, -1.791, 1.525, -0.51],
  [-1.329, 2.485, -1.329, 2.811],
  [0.572, 2.485, 0.572, 2.811],
];
export const flipperMounts = [
  [-1.905, -2.46, 1],
  [1.205, -2.46, -1],
];
export const bladeLength = 1.295;
const limit = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(n, max));
const stepSize = 1 / 300;
export function pinballPlay(hit: (i: number) => void) {
  const ball = { x: 2.434, y: -2.926, vx: 0, vy: 0 };
  const paddles = flipperMounts.map(([x, y, sign]) => ({
    x,
    y,
    sign,
    angle: -0.39,
    held: false,
    time: 0,
  }));
  const stats = { balls: 3, score: 0, active: false, over: false };
  const cooldown = pinBumpers.map(() => 0);
  let pending = 0;
  function rest() {
    ball.x = 2.434;
    ball.y = -2.926;
    ball.vx = ball.vy = 0;
    stats.active = false;
    cooldown.fill(0);
  }
  function reset() {
    rest();
    stats.over = false;
    stats.balls = 3;
    stats.score = 0;
    for (const flap of paddles) {
      flap.held = false;
      flap.time = 0;
      flap.angle = -0.39;
    }
  }
  function launch(power: number) {
    if (stats.active) return;
    if (stats.over) reset();
    stats.active = true;
    ball.vy = 15.2 + limit(power, 0, 1) * 3;
  }
  function flip(i: number, held: boolean) {
    const flap = paddles[i];
    flap.held = held;
    if (held) flap.time = 0.095;
  }
  function collide(
    cx: number,
    cy: number,
    r: number,
    bounce: number,
    sx = 0,
    sy = 0,
  ) {
    const dx = ball.x - cx,
      dy = ball.y - cy;
    const distance = Math.hypot(dx, dy);
    const penetration = r + pinRadius - distance;
    if (penetration <= 0 || distance < 1e-6) return false;
    const nx = dx / distance,
      ny = dy / distance;
    ball.x += nx * penetration;
    ball.y += ny * penetration;
    const approach = (ball.vx - sx) * nx + (ball.vy - sy) * ny;
    if (approach >= 0) return false;
    ball.vx -= (1 + bounce) * approach * nx;
    ball.vy -= (1 + bounce) * approach * ny;
    return true;
  }
  function rail(
    x: number,
    y: number,
    u: number,
    v: number,
    blade = false,
    rotation = 0,
  ) {
    const t = limit(
      ((ball.x - x) * u + (ball.y - y) * v) / (u * u + v * v),
      0,
      1,
    );
    collide(
      x + t * u,
      y + t * v,
      blade ? 0.15 : 0.059,
      blade ? 0.67 : 0.759,
      -rotation * t * v,
      rotation * t * u,
    );
  }
  function update(dt: number, gravity = 1, power = 1) {
    pending += Math.min(0.08, dt);
    while (pending >= stepSize) {
      pending -= stepSize;
      if (stats.active) {
        ball.vy -= 12.41 * stepSize * gravity;
        ball.x += stepSize * ball.vx;
        ball.y += stepSize * ball.vy;
        for (const [x, y, a, b] of guideRails) rail(x, y, a - x, b - y);
        for (let i = 0; i < pinBumpers.length; i++) {
          const [x, y] = pinBumpers[i];
          cooldown[i] -= stepSize;
          if (collide(x, y, bumperRadius, 0.91) && cooldown[i] <= 0) {
            cooldown[i] = 0.122;
            const force = (6.12 * power) / (pinRadius + bumperRadius);
            ball.vx += (ball.x - x) * force;
            ball.vy += (ball.y - y) * force;
            stats.score += 100;
            hit(i);
          }
        }
      }
      for (const flap of paddles) {
        flap.time = Math.max(0, flap.time - stepSize);
        const target = flap.held || flap.time > 0 ? 0.613 : -0.39;
        const prev = flap.angle;
        flap.angle += limit(target - prev, -stepSize * 9, stepSize * 16);
        if (stats.active)
          rail(
            flap.x,
            flap.y,
            flap.sign * bladeLength * Math.cos(flap.angle),
            bladeLength * Math.sin(flap.angle),
            true,
            (flap.sign * (flap.angle - prev)) / stepSize,
          );
      }
      if (!stats.active) continue;
      const speed = Math.hypot(ball.vx, ball.vy);
      const damping = Math.min(1, 18.5 / speed) * 0.99982;
      ball.vx *= damping;
      ball.vy *= damping;
      if (ball.y < -3.45) {
        if (ball.x > 2.075) {
          ball.y = -2.926;
          ball.vy = 17;
          ball.vx = 0;
        } else {
          rest();
          stats.balls--;
          stats.over = stats.balls === 0;
        }
      }
    }
    return (
      stats.active ||
      paddles.some(
        (f) =>
          f.time > 0 || Math.abs(f.angle - (f.held ? 0.613 : -0.39)) > 0.001,
      )
    );
  }
  return { ball, paddles, stats, reset, launch, flip, update };
}
