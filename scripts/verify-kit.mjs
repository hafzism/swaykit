import assert from "node:assert/strict";
import { loadModule } from "./source.mjs";

const { calendarSize, clockTime, offsetClock } = await loadModule(
  "src/lib/kit-date.ts",
);

export function verifyKit(renderField) {
  assert.equal(calendarSize(2000, 2), 29);
  assert.equal(calendarSize(2100, 2), 28);
  assert.equal(clockTime(1440), "00:00");
  assert.equal(clockTime(-15), "23:45");
  assert.deepEqual(offsetClock("23:45", 5.5), { time: "05:15", day: 1 });
  assert.deepEqual(offsetClock("01:15", -3.5), { time: "21:45", day: -1 });
  assert.deepEqual(offsetClock("bad", NaN), { time: "00:00", day: 0 });

  const fields = [
    "SignatureSlip",
    "PhoneLine",
    "DomainMail",
    "ChoiceStamps",
    "SeatMap",
    "ShortcutRecorder",
    "TokenMask",
    "PriorityStack",
    "HueField",
    "GradientCard",
    "InkMixer",
    "ContrastTest",
    "FocalPoint",
    "CornerRadius",
    "ShadowBox",
    "PixelTile",
    "DateSpan",
    "WeekdayStrip",
    "DurationDrum",
    "SlotPicker",
    "BirthdayCard",
    "MonthCarousel",
    "FocusClock",
    "TimeOffset",
    "FractionWheel",
    "ScaleRuler",
    "TipSplit",
    "ExchangeBoard",
    "ByteCounter",
    "AspectLock",
    "PercentFinder",
    "AngleSquare",
  ];
  for (const key of fields) {
    const markup = renderField(key, { disabled: true, label: "<test>" });
    assert.match(markup, /<fieldset[^>]*disabled=""/, key);
    assert.match(markup, /&lt;test&gt;/, key);
    assert.equal((markup.match(/name="field"/g) ?? []).length, 1, key);
    assert.doesNotMatch(markup, /NaN|Infinity/, key);
    assert.doesNotMatch(markup, /<button(?![^>]*type="button")/, key);
  }
  assert.match(
    renderField("PhoneLine", { value: "+441234" }),
    /type="tel"[^>]*value="1234"/,
  );
  assert.equal(
    renderField("ChoiceStamps", { options: "One,Two,Two" }).match(/<button/g)
      .length,
    2,
  );
  assert.match(renderField("TokenMask"), /type="password"/);
  assert.equal(
    renderField("SeatMap", { reserved: "A2,B2" }).match(/disabled=""/g).length,
    2,
  );
  assert.match(
    renderField("PriorityStack", { value: 9 }),
    /aria-pressed="true"[^>]*><span[^>]*>4</,
  );
  assert.match(
    renderField("HueField", { value: { x: 100, y: 0, hue: 120 } }),
    /#00FF00/,
  );
  assert.match(
    renderField("ContrastTest", {
      value: { ink: "#000000", paper: "#ffffff" },
    }),
    /21\.00/,
  );
  assert.equal(
    renderField("PixelTile", { value: "1" }).match(/aria-pressed="true"/g)
      ?.length,
    1,
  );
  assert.match(
    renderField("DateSpan", { start: "2024-02-28", end: "2024-03-01" }),
    /2 nights/,
  );
  assert.match(
    renderField("DateSpan", { start: "2025-02-29" }),
    /Choose dates/,
  );
  assert.match(renderField("SlotPicker", { hour: 23, interval: 111 }), /23:00/);
  assert.match(renderField("FocusClock", { minutes: 95 }), /90:00/);
  assert.match(
    renderField("TimeOffset", { value: { base: "20:00", offset: 6 } }),
    /Next day/,
  );
  assert.match(
    renderField("FractionWheel", { value: { parts: 12, whole: 3 } }),
    /100.0%/,
  );
  assert.match(
    renderField("ExchangeBoard", {
      value: { amount: 25, rate: 1.25, reverse: true },
    }),
    /20.00/,
  );
  assert.match(
    renderField("ByteCounter", { value: { amount: 2, unit: 2, binary: true } }),
    /2,097,152 B/,
  );
  assert.match(
    renderField("PercentFinder", {
      value: { base: 75, percent: 20, mode: "subtract" },
    }),
    />60<\//,
  );
  assert.match(
    renderField("AngleSquare", { value: 180, radians: true }),
    /3.142 rad/,
  );
  for (const key of [
    "HourMatrix",
    "PriceTrace",
    "StackBars",
    "WaterfallFlow",
    "SpeedBins",
    "ScatterPlane",
    "SlopeComparison",
    "AgePyramid",
  ]) {
    const markup = renderField(key, {
      values: [0, 0, NaN],
      comparison: [-4, Infinity],
    });
    assert.match(markup, /role="slider"/, key);
    assert.doesNotMatch(markup, /NaN|Infinity/, key);
    assert.match(markup, /aria-label="Next reading"/, key);
  }
  assert.match(
    renderField("SpeedBins", { values: [39, 40, 45, 49, 50] }),
    /3 samples/,
  );
  assert.match(renderField("WaterfallFlow", { values: [10, -5, 25] }), /→ 30/);
  console.log(
    "Verified 32 form fields, date arithmetic, calculator bounds and eight data displays.",
  );
}
