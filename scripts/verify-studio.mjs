import assert from "node:assert/strict";
import { loadModule } from "./source.mjs";

const { calculatorState, calculatorKeys } = await loadModule(
  "src/lib/calculator-engine.ts",
);
const keys = calculatorKeys.flat();
for (const [sequence, expected] of [
  ["1 2 . 5 + 2 . 5 =", "15"],
  ["0 . 1 + 0 . 2 =", "0.3"],
  ["2 0 0 + 1 0 % =", "220"],
  ["2 0 0 × 1 0 % =", "20"],
  ["1 ÷ 0 =", "Error"],
  ["1 ÷ 0 = 3 + 1 =", "4"],
  ["1 0 M+ 2 M− MR", "8"],
  ["5 M+ AC MR × 2 =", "10"],
  ["5 M+ MC MR", "0"],
  ["5 × 3 = =", "45"],
  ["5 × 4 ± =", "-20"],
  ["5 − 6 × 1 2 =", "-12"],
  ["4 + ÷ 2 =", "2"],
  ["2 . 3 . 4 ← 6", "2.36"],
  ["9 9 9 9 9 9 9 9 9 9 + 1 =", "Error"],
  ["0 . 0 0 0 0 0 0 0 0 1 × 3 =", "0.000000003"],
]) {
  const machine = calculatorState();
  for (const key of sequence.split(" ")) {
    assert.ok(keys.includes(key), key);
    machine.input(key);
  }
  assert.equal(machine.screen.entry, expected, sequence);
}
console.log(
  "Verified calculator keypad, precision, percentages, memory and error recovery.",
);

const { pinballPlay, pinBumpers } = await loadModule("src/lib/pinball-play.ts");
const hits = [];
const table = pinballPlay((index) => hits.push(index));
const { ball, stats, paddles } = table;
assert.equal(stats.balls, 3);
table.launch(0.5);
table.update(0.05);
const y = ball.y;
table.launch(0.5);
assert.equal(ball.y, y);
table.flip(0, true);
table.update(0.08);
assert.ok(paddles[0].angle > 0);
assert.ok(paddles[1].angle < 0);
table.flip(0, false);
for (let i = 0; i < 30; i++) table.update(1 / 60);
assert.ok(paddles[0].angle < 0);
table.reset();
table.launch(0.5);
Object.assign(ball, {
  x: pinBumpers[0][0],
  y: pinBumpers[0][1] + 0.53,
  vx: 0,
  vy: -1,
});
hits.length = 0;
table.update(0.01);
assert.equal(ball.vy > 0, true);
assert.equal(stats.score, 100);
assert.deepEqual(hits, [0]);
for (let i = 2; i >= 0; i--) {
  table.launch(0.5);
  Object.assign(ball, { x: -0.4, y: -3.442, vx: 0, vy: -4 });
  table.update(0.01);
  assert.equal(stats.balls, i);
  assert.equal(stats.over, i === 0);
  assert.equal(stats.active, false);
}
table.launch(0.5);
assert.deepEqual(stats, { balls: 3, score: 0, active: true, over: false });
// Run the full table, including rails and bumpers, without any user assistance.
for (const gravity of [0.65, 1, 1.5]) {
  for (const power of [0, 0.25, 0.5, 0.75, 1]) {
    table.reset();
    table.launch(power);
    let apex = ball.y;
    for (let i = 0; i < 1800 && stats.active; i++) {
      table.update(1 / 60, gravity);
      assert.ok(
        Math.abs(ball.x) < 2.98 && ball.y < 3.91,
        "ball left the table",
      );
      apex = Math.max(apex, ball.y);
    }
    assert.ok(apex > 2.8, "plunger failed to clear launch rail");
    assert.equal(stats.active, false, "ball stuck on table");
    assert.equal(stats.balls, 2);
  }
}
console.log(
  "Verified pinball launches, collision scoring, flipper release, ball drains and restart.",
);
