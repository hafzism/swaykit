// Cup coordinates are in the plane of the banked target board.
export const alleyCups = [
  [0, 0.83, 0.63, 10],
  [0, 2.16, 0.58, 30],
  [0, 3.47, 0.54, 50],
  [-1.4, 2.58, 0.56, 20],
  [1.4, 2.58, 0.56, 20],
  [-1.88, 4.16, 0.44, 100],
  [1.88, 4.16, 0.44, 100],
] as const;
export const bank = 0.76,
  ballRadius = 0.256,
  lip = -1.08,
  startLine = -4.74;
const slope = 1.66,
  gravity = 30;
export function laneHeight(y: number) {
  return (Math.max(0, y - lip + 0.58) ** 2 * slope) / 1.16;
}
export function onBank(x: number, y: number, height: number) {
  const cos = Math.cos(bank),
    sin = Math.sin(bank);
  return [
    x,
    0.34 + y * cos - height * sin,
    0.56 + y * sin + height * cos,
  ] as const;
}

export function alleyShot(aim: number, power: number) {
  const depth = 0.44 + 4.08 * power;
  const index = alleyCups.findIndex(
    ([x, y, r]) => Math.hypot(aim - x, depth - y) < r - 0.065,
  );
  const cup = alleyCups[index];
  const z0 = laneHeight(lip) + ballRadius;
  const [x, y, z] = onBank(aim, depth, ballRadius);
  const travel = y - lip;
  // Take-off follows the tangent at the lip. Solve flight duration for the
  // selected range, then roll into that velocity before leaving the lane.
  const flight = Math.sqrt((2 * (travel * slope - (z - z0))) / gravity);
  const speed = travel / flight;
  const runway = (lip - startLine) / speed;
  const drift = x / (runway + flight);
  const duration = runway + flight;
  function position(t: number) {
    if (t < runway) {
      const v = startLine + speed * t;
      return [drift * t, v, laneHeight(v) + ballRadius] as const;
    }
    if (t < duration) {
      const air = t - runway;
      return [
        drift * t,
        lip + air * speed,
        z0 + air * (speed * slope - (gravity * air) / 2),
      ] as const;
    }
    const after = t - duration;
    if (cup) {
      const f = Math.min(1, after / 0.21);
      const bounce = Math.sin(f * Math.PI) * 0.19;
      return onBank(
        x + (cup[0] - x) * f,
        depth + (cup[1] - depth) * f,
        ballRadius + bounce - 0.51 * f * f,
      );
    }
    const drop = 9 * after ** 2;
    return onBank(
      x,
      Math.max(-0.22, depth - drop),
      ballRadius + Math.abs(Math.sin(after * 18)) * 0.27 * Math.exp(-4 * after),
    );
  }
  return { score: cup?.[3] ?? 0, index, duration, speed, position };
}
