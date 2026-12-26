import assert from "node:assert/strict";
import { loadModule } from "./source.mjs";

const { CradleMotion } = await loadModule("src/lib/cradle-motion.ts");
const { HockeyMatch } = await loadModule("src/lib/hockey-match.ts");
const { alleyCups, alleyShot, onBank, ballRadius, startLine, lip } =
  await loadModule("src/lib/alley-roll.ts");
const { BilliardRack, pockets, ballR } = await loadModule(
  "src/lib/billiard-rack.ts",
);
const { FallingMarble, lanes } = await loadModule("src/lib/peg-physics.ts");

for (const count of [1, 2, 3]) {
  const cradle = new CradleMotion();
  cradle.lift(-0.88, count);
  let maxImpulse = 0;
  for (let i = 0; i < 48; i++) {
    maxImpulse = Math.max(maxImpulse, cradle.step(1 / 60, 10));
    assert.ok(
      cradle.angle.every((a, j, list) => !j || a >= list[j - 1]),
      "Spheres cannot cross",
    );
  }
  assert.ok(maxImpulse > 2, "No momentum transferred");
  assert.equal(cradle.angle.filter((a) => a > 0.7).length, count);
  assert.ok(
    cradle.angle.every((a) => a < 0.88),
    "Damping must dissipate energy",
  );
  for (let i = 0; i < 300; i++) cradle.step(1 / 24, 100);
  assert.equal(cradle.moving, false);
}

for (const level of ["rookie", "club", "pro"]) {
  const game = new HockeyMatch();
  assert.equal(game.moving, false);
  game.strike();
  let impact = 0;
  for (let n = 0; n < 12; n++)
    impact = Math.max(impact, game.step(1 / 60, level));
  assert.ok(impact > 1);
  assert.equal(game.waiting, false);
  assert.ok(game.puck.vx > 0, "First strike sends the puck right");
  game.target(100, 100);
  assert.ok(game.player.toX < 0 && game.player.toY < 2);
  // Pin a puck in a corner under a mallet. It must return to play.
  Object.assign(game.puck, { x: 4.32, y: 2.02, vx: 0, vy: 0 });
  let released = false;
  for (let i = 0; i < 100; i++) {
    game.step(0.05, level);
    if (Math.abs(game.puck.x) < 1 || game.cooldown > 0) {
      released = true;
      break;
    }
  }
  assert.ok(released, "Puck stuck in corner");
  game.restart();
  game.waiting = false;
  for (let point = 1; point <= 5; point++) {
    Object.assign(game.puck, { x: 4.46, y: 0, vx: 4, vy: 0 });
    game.step(0.05, level);
    assert.deepEqual(game.goals, [point, 0]);
    game.strike();
    game.step(0.05, level);
    assert.deepEqual(
      game.goals,
      [point, 0],
      "No duplicate goals during cooldown",
    );
    if (point < 5) {
      for (let i = 0; i < 22; i++) game.step(0.05, level);
      assert.ok(game.puck.vx > 0);
    }
  }
  assert.ok(game.over && !game.moving);
  game.restart();
  assert.deepEqual(game.goals, [0, 0]);
  assert.ok(game.waiting);
}

for (const [i, [x, y, , score]] of alleyCups.entries()) {
  const shot = alleyShot(x, (y - 0.44) / 4.08);
  assert.equal(shot.index, i);
  assert.equal(shot.score, score);
  const takeoff = (lip - startLine) / shot.speed;
  assert.ok(takeoff > 0 && takeoff < shot.duration);
  for (const t of [takeoff, shot.duration]) {
    const before = shot.position(t - 1e-6);
    const after = shot.position(t + 1e-6);
    assert.ok(
      before.every((p, j) => Math.abs(after[j] - p) < 0.001),
      "Discontinuous trajectory",
    );
  }
  const end = onBank(x, y, ballRadius);
  assert.ok(
    shot.position(shot.duration).every((p, j) => Math.abs(p - end[j]) < 1e-8),
  );
}
assert.equal(alleyShot(2, 0).score, 0);

function waitForRest(rack) {
  for (let i = 0; rack.moving && i < 350; i++) rack.step(1 / 60, 45);
  assert.ok(!rack.moving, "Billiards shot did not settle");
}
const rack = new BilliardRack();
rack.shoot(0, 0.9);
rack.shoot(1, 0.9);
assert.equal(rack.strikes, 1, "Ignore a second shot until all balls stop");
waitForRest(rack);
assert.ok(
  rack.balls.slice(1).some((b) => b.spin > 1 || b.sink),
  "Break moved no balls",
);
rack.restart();
const [cue, ...targets] = rack.balls;
Object.assign(cue, pockets[0]);
Object.assign(targets[0], pockets[1]);
Object.assign(targets[1], { x: -2.525, y: 0 });
rack.moving = true;
waitForRest(rack);
assert.equal(rack.scored, 1, "A scratch never awards a point");
assert.equal(cue.sink, 0);
assert.ok(
  targets.every(
    (b) => b.sink || Math.hypot(cue.x - b.x, cue.y - b.y) >= ballR * 2,
  ),
);
for (const [i, b] of targets.entries())
  Object.assign(b, pockets[i % pockets.length]);
rack.moving = true;
waitForRest(rack);
assert.equal(rack.scored, 10);
rack.shoot(0, 0.65);
assert.equal(rack.strikes, 0, "Rack remains cleared until restart");
rack.restart();
assert.equal(rack.scored, 0);
assert.ok(rack.balls.every((b) => !b.sink && !b.vx && !b.vy));

const landed = new Set();
for (const bounce of [0.3, 0.57, 0.9]) {
  for (let i = -18; i <= 18; i++) {
    const marble = new FallingMarble(i * 0.166);
    const dt = 1 / (i % 2 ? 60 : 24);
    for (let n = 0; marble.slot < 0 && n < 10 / dt; n++)
      marble.step(dt, bounce);
    assert.ok(
      marble.slot >= 0 && marble.slot < lanes.length,
      "Marble lost outside the bins",
    );
    const bin = marble.slot;
    assert.equal(marble.x, bin - 3);
    assert.equal(marble.step(dt, bounce), 0);
    assert.equal(marble.slot, bin);
    landed.add(bin);
  }
}
assert.equal(
  landed.size,
  lanes.length,
  "All seven prize bins must be reachable",
);
console.log(
  "Verified pendulum impacts, hockey scoring, alley trajectories, billiards and marble bins.",
);

// Use the compiled module from the test installation to exercise its external
// Three.js import and check that reported scores match the upper faces.
export function verifyTray({ TrayDie, trayStep, dieFace }) {
  const dice = Array.from({ length: 6 }, (_, i) => {
    const d = new TrayDie();
    d.arrange(i, 6);
    return d;
  });
  const held = dice[2];
  held.held = true;
  const initial = [held.x, held.y, held.value];
  // A fixed sequence makes throws reproducible across machines.
  let seed = 349;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let n = 0; n < 8; n++) {
    for (const die of dice) die.toss(0.94, 4, -6, next);
    for (let i = 0; i < 160; i++) trayStep(dice, 1 / 60);
    assert.deepEqual([held.x, held.y, held.value], initial);
    for (const d of dice) {
      assert.ok(Math.abs(d.x) <= 3.694 && Math.abs(d.y) <= 1.934 && d.z === 0);
      assert.ok(d.age >= 2.5);
      assert.ok(dieFace(d.value).applyQuaternion(d.orientation).z > 0.9999);
      assert.ok(
        dieFace(7 - d.value).applyQuaternion(d.orientation).z < -0.9999,
      );
    }
  }
  console.log("Verified held dice, tray bounds and settled face values.");
}
