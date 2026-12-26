// All five pivots are spaced one diameter apart. An admissible arrangement
// has monotonically increasing angles. At a contact the two equal masses
// share a tangent, so the elastic collision simply exchanges velocities.
export class CradleMotion {
  angle = [0, 0, 0, 0, 0];
  velocity = [0, 0, 0, 0, 0];

  lift(angle: number, count: number) {
    this.velocity.fill(0);
    this.angle.fill(0);
    if (angle < 0) this.angle.fill(angle, 0, count);
    else this.angle.fill(angle, 5 - count);
  }

  step(dt: number, damping: number) {
    const parts = Math.max(1, Math.ceil(dt * 480));
    const h = dt / parts;
    const retention = Math.exp(-h * (0.022 + 0.012 * damping));
    const a = this.angle,
      w = this.velocity;
    let impulse = 0;
    for (let n = 0; n < parts; n++) {
      for (let i = 0; i < 5; i++) {
        w[i] -= h * 18 * Math.sin(a[i]);
        w[i] *= retention;
        a[i] += h * w[i];
      }
      // Insertion sort resolves simultaneous contacts and preserves energy.
      for (let i = 1; i < 5; i++) {
        for (let j = i; j > 0 && a[j - 1] > a[j]; j--) {
          impulse = Math.max(impulse, w[j - 1] - w[j]);
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          [w[j - 1], w[j]] = [w[j], w[j - 1]];
        }
      }
    }
    return impulse;
  }

  get moving() {
    return this.angle.some(
      (a, i) => Math.abs(a) + Math.abs(this.velocity[i]) / 4 > 0.004,
    );
  }
}
