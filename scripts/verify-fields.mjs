import assert from "node:assert/strict";

export function verifyFields(renderField) {
  const ink = renderField("PigmentDeck", { value: "#EC963D" });
  assert.match(ink, /<input[^>]+type="color"[^>]+value="#ec963d"/);
  const axis = renderField("AxisPad", { x: -4, y: 130 });
  assert.match(axis, /name="field\.x"[^>]*value="0"/);
  assert.match(axis, /name="field\.y"[^>]*value="100"/);
  const memo = renderField("MemoPad", {
    defaultValue: "Rule <1>",
    maxLength: 140,
  });
  assert.match(
    memo,
    /<textarea[^>]+maxLength="140"[^>]*>Rule &lt;1&gt;<\/textarea>/i,
  );
  const drop = renderField("InboxDrop", { multiple: false });
  assert.match(drop, /<input[^>]*type="file"/);
  assert.doesNotMatch(drop, /multiple=/);
  const chips = renderField("TagRack", {
    initialTags: ["Lisbon, PT", "Oslo", "Oslo"],
  });
  assert.equal(chips.match(/name="field"/g)?.length, 2);
  assert.match(chips, /value="Lisbon, PT"/);
  const secret = renderField("IrisPassword", { required: true });
  assert.match(secret, /<input[^>]*type="password"[^>]*required=""/);
  assert.match(secret, /aria-pressed="false"/);
  const pin = renderField("RelayCode", { digits: 6, value: "07a4-8921" });
  assert.match(pin, /value="074892"/);
  assert.match(pin, /pattern="\[0-9\]\{6\}"/);
  const radio = renderField("TuningRadio", {
    options: ["Jazz", "Talk", "Talk"],
    value: "Talk",
  });
  assert.equal(radio.match(/type="radio"/g)?.length, 2);
  assert.equal(radio.match(/checked=""/g)?.length, 1);
  assert.match(radio, /<input[^>]*checked=""[^>]*value="Talk"/);
  const donut = renderField("OrbitDonut", {
    labels: ["First", "Second"],
    values: [3, 1],
  });
  assert.match(donut, /aria-valuetext="First, 3"/);
  assert.match(donut, /75%/);
  const pipe = renderField("PipeChart", {
    defaultValues: "-5,60,105",
    editable: false,
  });
  assert.equal(pipe.match(/aria-readonly="true"/g)?.length, 3);
  assert.match(pipe, /value="0"/);
  assert.match(pipe, /value="100"/);
  const grid = renderField("StreakGrid", {
    startDate: "2024-02-28",
    values: [0, 3, 1],
  });
  assert.match(grid, /aria-valuetext="2024-02-29, 3"/);
  for (const type of [
    "OrbitDonut",
    "PipeChart",
    "StreakGrid",
    "ChartRecorder",
    "SignalRadar",
  ]) {
    for (const values of [[], [0, 0, 0], [NaN, Infinity, -Infinity]]) {
      assert.doesNotMatch(renderField(type, { values }), /NaN|Infinity/, type);
    }
  }
  assert.match(renderField("LapTimer"), /role="timer"[^>]*>00:00.00</);
  const clock = renderField("WorldClock", { zone: "Asia/Tokyo" });
  assert.match(clock, />Tokyo</);
  assert.match(clock, /<time>--:--<\/time>/);
  const conversion = renderField("UnitConverter", {
    conversion: "temperature",
    digits: 1,
  });
  assert.match(conversion, /name="field\.metric"[^>]*value="24"/);
  assert.match(conversion, /name="field\.imperial"[^>]*value="75.2"/);
  for (const [component, min, max] of [
    ["TrailCompass", 0, 359],
    ["SpiritLevel", -15, 15],
    ["SlideCaliper", 0, 100],
  ]) {
    const slider = renderField(component, { value: max + 100 });
    assert.match(
      slider,
      new RegExp(
        'type="range"[^>]*min="' +
          min +
          '"[^>]*max="' +
          max +
          '"[^>]*value="' +
          max +
          '"',
      ),
    );
  }
  console.log(
    "Verified field submission names, chart bounds, date rollover, clocks and conversions.",
  );
}
