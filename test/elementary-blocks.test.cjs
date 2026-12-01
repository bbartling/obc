// Elementary CDL blocks vs LBNL Modelica Buildings v11.0.0 Dymola references (compiler-translated validation where noted).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compare } = require("./reference.cjs");

const OBC = "Buildings/Controls/OBC";

function assertAllMatch(report, slack = 0) {
  for (const [signal, r] of Object.entries(report)) {
    assert.ok(
      r.matched >= r.points - slack,
      `${signal}: ${r.matched}/${r.points}, first mismatch ${JSON.stringify(r.firstMismatch)}`
    );
  }
}

test("Psychrometrics DewPoint_TDryBulPhi", () => {
  assertAllMatch(
    compare({
      model: `${OBC}/CDL/Psychrometrics/Validation/DewPoint_TDryBulPhi`,
      reference: "CDL_Psychrometrics_Validation_DewPoint_TDryBulPhi.txt",
      signals: ["dewBulPhi.TDewPoi", "dewBulPhi1.TDewPoi"],
      dt: 0.005,
    })
  );
});

test("Psychrometrics SpecificEnthalpy_TDryBulPhi", () => {
  assertAllMatch(
    compare({
      model: `${OBC}/CDL/Psychrometrics/Validation/SpecificEnthalpy_TDryBulPhi`,
      reference: "CDL_Psychrometrics_Validation_SpecificEnthalpy_TDryBulPhi.txt",
      signals: ["hBulPhi.h"],
      dt: 0.005,
    })
  );
});

test("TimerAccumulating loads (TimeManager import)", () => {
  assert.doesNotThrow(() =>
    require("../out/Buildings/Controls/OBC/CDL/Logical/Validation/TimerAccumulating.js")()({})
  );
});

test("Missing blocks Proof and BooleanVectorReplicator are present under out/", () => {
  const fs = require("fs");
  const path = require("path");
  const root = path.join(__dirname, "../out/Buildings/Controls/OBC/CDL");
  assert.ok(fs.existsSync(path.join(root, "Logical/Proof.js")));
  assert.ok(fs.existsSync(path.join(root, "Routing/BooleanVectorReplicator.js")));
});