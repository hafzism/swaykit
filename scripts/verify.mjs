import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const catalogSource = await readFile("src/lib/catalog.ts", "utf8");
const compiled = ts.transpileModule(catalogSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { defaults, parseConfig, usageCode, presets } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);
assert.deepEqual(parseConfig(null), defaults);
const invalid = parseConfig({
  text: "a".repeat(300),
  size: -50,
  duration: Infinity,
  stagger: 99,
  distance: -1,
  font: "unknown",
  outline: "true",
});
assert.equal(invalid.text.length, 100);
assert.equal(invalid.size, 24);
assert.equal(invalid.duration, defaults.duration);
assert.equal(invalid.stagger, 0.2);
assert.equal(invalid.distance, 0);
assert.equal(invalid.font, "sans");
assert.equal(invalid.outline, false);
for (const config of [
  ...Object.values(presets),
  { ...defaults, text: 'Quotes " and backslashes \\ and\nnewlines <>&' },
]) {
  const parsed = parseConfig(JSON.parse(JSON.stringify(config)));
  assert.equal(parsed.text, config.text);
  const code = usageCode(parsed);
  assert.ok(code.includes(`text={${JSON.stringify(parsed.text)}}`));
  assert.ok(!code.includes("replayKey="));
  const ast = ts.createSourceFile(
    "example.tsx",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  assert.equal(
    ast.parseDiagnostics.length,
    0,
    "Exported JSX must remain valid for arbitrary text",
  );
}
const source = await readFile("src/registry/kinetic-type.tsx", "utf8");
const registry = JSON.parse(
  await readFile("public/r/kinetic-type.json", "utf8"),
);
assert.equal(
  registry.files[0].content,
  source,
  "Registry must deliver the exact preview source",
);
assert.equal(await readFile("public/source/KineticType.tsx", "utf8"), source);
assert.deepEqual(registry.dependencies, ["gsap", "@gsap/react"]);
console.log(
  "Verified configuration bounds, round trips, JSX escaping, and exact registry source.",
);

const fieldSource = await readFile("src/lib/form-dynamics.ts", "utf8");
const fieldCompiled = ts.transpileModule(fieldSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { PinField, surfaceHeight, fieldModes } = await import(
  `data:text/javascript;base64,${Buffer.from(fieldCompiled).toString("base64")}`
);
const idlePointer = { x: 0, z: 0, down: false, active: false };
const lattice = new PinField(15, 15, 0.208),
  centre = 7 * 15 + 7;
lattice.impulse(0, 0, 8, 0.05);
assert.equal(lattice.height[centre + 3], 0);
for (let i = 0; i < 30; i++) lattice.step(1 / 120, idlePointer);
assert.ok(
  Math.abs(lattice.height[centre + 3]) > 0.001,
  "Pressure must propagate to neighbouring actuators",
);
for (let i = 0; i < 120 * 5; i++) lattice.step(1 / 120, idlePointer);
assert.ok(
  Math.max(...lattice.height.map(Math.abs)) < 0.001,
  "Released lattice must dissipate energy",
);
for (let i = 0; i < 500; i++) {
  lattice.impulse(Math.sin(i) * 2, Math.cos(i) * 2, 100);
  lattice.step(i % 2 ? 1 : 1 / 240, { x: 0, z: 0, down: true, active: true });
}
assert.ok(
  [...lattice.height, ...lattice.velocity].every(Number.isFinite),
  "Rapid presses and delayed frames must remain finite",
);
assert.ok(
  lattice.height.every((h) => Math.abs(h) <= 1.10001),
  "Actuator travel must stay inside mechanical bounds",
);
lattice.reset();
assert.ok(
  [...lattice.height, ...lattice.velocity].every((value) => value === 0),
  "Reset removes stored energy",
);
for (const mode of fieldModes) {
  for (let x = -4; x <= 4; x += 0.2) {
    const height = surfaceHeight(mode, x, x / 2, 19.2, 1);
    assert.ok(
      height >= 0 && height <= 1.21,
      "Every mode fits the actuator stroke",
    );
  }
}
console.log(
  "Verified FORM wave propagation, energy decay, bounded pressure, and reset.",
);
