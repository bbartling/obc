const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compare, sampleMatches, isListedPreviousSample, isCoincidentTime } = require("./reference.cjs");

test("previous-sample matching is disabled by default, including at a reference event", () => {
  assert.equal(sampleMatches({ current: 0, previous: 1, reference: 1 }), false);
});

test("a one-step-shifted steep continuous ramp is not accepted as a timing match", () => {
  const steepRamp = [0, 10, 20, 30];
  const reference = steepRamp[2];
  const previous = steepRamp[2];
  const current = steepRamp[3];
  assert.equal(sampleMatches({ current, previous, reference }), false);
  assert.equal(sampleMatches({ current, previous, reference, previousSampleAt: true }), true);
});

test("event-side exceptions apply only to the named signal at the exact listed instant", () => {
  const allowed = { "step.y": [10] };
  assert.equal(isListedPreviousSample(allowed, "step.y", 10), true);
  assert.equal(isListedPreviousSample(allowed, "step.y", 10.1), false);
  assert.equal(isListedPreviousSample(allowed, "ramp.y", 10), false);
});

test("fixed controller cadence is not shortened to fake reference-grid coverage", () => {
  assert.equal(isCoincidentTime(0, 0), true);
  assert.equal(isCoincidentTime(0.1, 0.01), false);
  assert.equal(isCoincidentTime(0.2, 0.02), false);
  assert.equal(isCoincidentTime(0.02, 0.02), true);
});

test("compare reports skipped reference points and fails when fixed cadence cannot cover them", () => {
  const options = {
    model: "Buildings/Controls/OBC/CDL/Logical/Validation/Proof",
    reference: "CDL_Logical_Validation_Proof.txt",
    signals: ["pro.yLocFal"],
    dt: 0.15,
  };
  const report = compare({ ...options, requireFullCoverage: false })["pro.yLocFal"];
  assert.equal(report.points, 101);
  assert.equal(report.compared, 34);
  assert.equal(report.skipped, 67);
  assert.ok(Math.abs(report.observedStepMin - 0.15) < 1e-12);
  assert.ok(Math.abs(report.observedStepMax - 0.15) < 1e-12);
  assert.throws(() => compare(options), /Insufficient reference coverage.*34\/101 compared, 67 skipped/);
});

test("direct matches pass and documented continuous pre(u) lag requires explicit opt-in", () => {
  assert.equal(sampleMatches({ current: 1, previous: 0, reference: 1 }), true);
  assert.equal(sampleMatches({ current: 0.1, previous: 0.002, reference: 0.002, previousSample: "always" }), true);
  assert.throws(
    () => sampleMatches({ current: 0.1, previous: 0.002, reference: 0.002, previousSample: "typo" }),
    /Unsupported previousSample policy/
  );
});
