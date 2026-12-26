import * as THREE from "three";

const faceNormals = [
  [0, 0, 1],
  [0, -1, 0],
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, -1],
];
export const dieFace = (n: number) => new THREE.Vector3(...faceNormals[n - 1]);

export class TrayDie {
  x = 0;
  y = 0;
  z = 0;
  vx = 0;
  vy = 0;
  vz = 0;
  held = false;
  value = 1;
  age = 0;
  spin = new THREE.Vector3();
  orientation = new THREE.Quaternion();
  private target = new THREE.Quaternion();
  private turn = new THREE.Quaternion();

  arrange(index: number, count: number) {
    const spacing = count === 6 ? 2.38 : 2.54;
    const layouts = [
      [[0, 0]],
      [
        [-1.26, 0.38],
        [1.26, -0.38],
      ],
      [
        [-2.32, -0.46],
        [0, 0.63],
        [2.32, -0.46],
      ],
      [
        [-1.56, 0.98],
        [1.56, 1.04],
        [-1.54, -1.03],
        [1.46, -1],
      ],
      [
        [-spacing, 1.03],
        [spacing, 0.97],
        [0, -0.09],
        [-spacing, -1],
        [spacing, -1.05],
      ],
      [
        [-spacing, 1],
        [0, 1.07],
        [spacing, 0.97],
        [-spacing, -1.07],
        [0, -0.95],
        [spacing, -1],
      ],
    ];
    [this.x, this.y] = layouts[count - 1][index];
    this.held = false;
    this.age = 3;
    this.z = this.vx = this.vy = this.vz = 0;
    this.value = [5, 3, 6, 2, 4, 1][index];
    this.result(
      [-0.28, 0.26, -0.04, 0.13, -0.16, 0.15][index] + (index * Math.PI) / 2,
    );
    this.orientation.copy(this.target);
  }

  result(yaw: number) {
    this.target.setFromUnitVectors(
      dieFace(this.value),
      new THREE.Vector3(0, 0, 1),
    );
    this.target.premultiply(
      this.turn.setFromAxisAngle(new THREE.Vector3(0, 0, 1), yaw),
    );
  }

  toss(energy: number, dx: number, dy: number, random = Math.random) {
    if (this.held) return;
    const a = random() * Math.PI * 2;
    this.age = 0;
    this.vx = dx + Math.cos(a) * energy * 12;
    this.vy = dy + Math.sin(a) * energy * 12;
    this.vz = energy * (4.8 + random() * 4.8);
    this.spin.set(Math.cos(a), Math.sin(a), random() - 0.5).normalize();
    this.value = Math.floor(random() * 6) + 1;
    this.result(
      (random() - 0.5) * 0.69 + Math.floor(random() * 4) * Math.PI * 0.5,
    );
  }

  advance(h: number) {
    if (this.held || this.age >= 2.5) return 0;
    let hit = 0;
    this.age += h;
    this.x += h * this.vx;
    this.y += h * this.vy;
    this.vz -= h * 36;
    this.z += h * this.vz;
    if (this.z < 0) {
      hit = -this.vz;
      this.z = 0;
      this.vz = hit > 1 ? hit * 0.47 : 0;
    }
    const drag = Math.exp((this.z > 0 ? -1.61 : -6.91) * h);
    this.vx *= drag;
    this.vy *= drag;
    if (this.age < 0.48) {
      this.turn.setFromAxisAngle(
        this.spin,
        h * (12 + Math.hypot(this.vx, this.vy)),
      );
      this.orientation.premultiply(this.turn);
    } else this.orientation.slerp(this.target, 1 - Math.exp(-h * 12));
    if (this.age > 1.21 && Math.hypot(this.vx, this.vy) < 0.08) {
      this.orientation.copy(this.target);
      this.age = 2.5;
      this.vx = this.vy = 0;
    }
    return hit;
  }

  contain() {
    let impact = 0;
    if (Math.abs(this.x) > 3.694) {
      if (this.x * this.vx > 0) {
        impact = Math.abs(this.vx);
        this.vx *= -0.73;
      }
      this.x = Math.sign(this.x) * 3.694;
    }
    if (Math.abs(this.y) > 1.934) {
      if (this.y * this.vy > 0) {
        impact = Math.max(impact, Math.abs(this.vy));
        this.vy *= -0.73;
      }
      this.y = Math.sign(this.y) * 1.934;
    }
    return impact;
  }

  contact(other: TrayDie) {
    if (this.held && other.held) return 0;
    const dx = other.x - this.x,
      dy = other.y - this.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 1.795) return 0;
    const nx = distance ? dx / distance : 1,
      ny = distance ? dy / distance : 0;
    const f = this.held || other.held ? 1 : 0.5;
    const correction = (1.795 - distance) * f;
    const collision = Math.max(
      0,
      (this.vx - other.vx) * nx + (this.vy - other.vy) * ny,
    );
    const j = collision * 1.72 * f;
    if (!this.held) {
      this.x -= nx * correction;
      this.y -= ny * correction;
      this.vx -= nx * j;
      this.vy -= ny * j;
    }
    if (!other.held) {
      other.x += nx * correction;
      other.y += ny * correction;
      other.vx += nx * j;
      other.vy += ny * j;
    }
    return collision;
  }
}

export function trayStep(dice: TrayDie[], dt: number) {
  let impact = 0;
  const n = Math.max(1, Math.ceil(dt * 180));
  for (let i = 0; i < n; i++) {
    for (const d of dice) impact = Math.max(impact, d.advance(dt / n));
    for (let pass = 0; pass < 4; pass++) {
      for (let j = 0; j < dice.length; j++) {
        for (let k = j + 1; k < dice.length; k++)
          impact = Math.max(impact, dice[j].contact(dice[k]));
        impact = Math.max(impact, dice[j].contain());
      }
    }
  }
  return impact;
}
