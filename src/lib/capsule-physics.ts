import * as THREE from "three";

const radius = 0.504;
const boundary = 2.45 - radius;
const floor = -1.49 + radius;
const ceiling = 2.01 - radius;

// A fixed step keeps the collision response independent of the display refresh rate.
export function capsuleDrum() {
  let seed = 73;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const balls = Array.from({ length: 48 }, (_, i) => ({
    position: new THREE.Vector3(
      (random() - 0.5) * 3,
      (random() - 0.5) * 3,
      (random() - 0.5) * 3,
    ),
    rotation: new THREE.Quaternion().setFromEuler(
      new THREE.Euler(random() * 6, random() * 6, random() * 6),
    ),
    velocity: new THREE.Vector3(),
    spin: new THREE.Vector3(),
    color: i % 7,
  }));
  const delta = new THREE.Vector3(),
    twist = new THREE.Vector3(),
    turn = new THREE.Quaternion();
  const step = 1 / 90;
  function tick() {
    for (const b of balls) {
      b.velocity.y -= 21 * step;
      b.velocity.multiplyScalar(0.993);
      b.position.addScaledVector(b.velocity, step);
      b.spin.multiplyScalar(0.972);
      const a = b.spin.length();
      if (a > 0.01)
        b.rotation.premultiply(
          turn.setFromAxisAngle(twist.copy(b.spin).divideScalar(a), a * step),
        );
    }
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i],
          p = b.position,
          v = b.velocity;
        for (let j = 0; j < i; j++) {
          const other = balls[j];
          delta.subVectors(other.position, p);
          const d2 = delta.lengthSq();
          if (d2 >= 4 * radius * radius || d2 < 1e-9) continue;
          const d = Math.sqrt(d2);
          delta.divideScalar(d);
          const overlap = (radius * 2 - d) * 0.5;
          p.addScaledVector(delta, -overlap);
          other.position.addScaledVector(delta, overlap);
          const speed = v.dot(delta) - other.velocity.dot(delta);
          if (speed > 0) {
            const impulse = speed * (speed > 1.5 ? 0.73 : 0.5);
            v.addScaledVector(delta, -impulse);
            other.velocity.addScaledVector(delta, impulse);
            if (speed > 1) {
              twist.crossVectors(delta, v).multiplyScalar(0.18);
              b.spin.add(twist);
              other.spin.sub(twist);
            }
          }
        }
        if (p.lengthSq() > boundary ** 2) {
          delta.copy(p).normalize();
          p.copy(delta).multiplyScalar(boundary);
          const speed = v.dot(delta);
          if (speed > 0) v.addScaledVector(delta, -1.41 * speed);
        }
        if (p.y < floor || p.y > ceiling) {
          const side = p.y < floor ? -1 : 1;
          p.y = side === -1 ? floor : ceiling;
          if (v.y * side > 0) v.y *= -0.4;
          v.x *= 0.96;
          v.z *= 0.96;
        }
      }
  }
  for (let i = 0; i < 126; i++) tick();
  let left = 0,
    accumulator = 0;
  function shake(x: number, power: number) {
    for (const b of balls) {
      b.velocity.set(
        x + (random() - 0.5) * 8 * power,
        (3 + random() * 6) * power,
        (random() - 0.5) * 9 * power,
      );
      b.spin
        .set(random() - 0.5, random() - 0.5, random() - 0.5)
        .multiplyScalar(15 * power);
    }
    left = 2;
  }
  function vend() {
    // The hidden carousel samples one of the capsules touching its floor.
    const row = balls.filter((b) => b.position.y < floor + 0.2);
    const b = row.length
      ? row[Math.floor(Math.random() * row.length)]
      : balls.reduce((a, b) => (a.position.y < b.position.y ? a : b));
    const color = b.color;
    // Feed the replacement from the cap while the other capsules tumble.
    b.position.set(0, ceiling, 0);
    b.color = Math.floor(random() * 7);
    shake(0, 0.46);
    return color;
  }
  return {
    balls,
    shake,
    vend,
    advance(dt: number) {
      if (left <= 0) return false;
      accumulator += dt;
      while (accumulator >= step) {
        tick();
        accumulator -= step;
      }
      left -= dt;
      return true;
    },
  };
}
