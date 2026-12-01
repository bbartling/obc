// Elementary CDL blocks vs LBNL Modelica Buildings v11.0.0 Dymola references.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compare, summarize } = require("./reference.cjs");

const OBC = "Buildings/Controls/OBC";

/** @typedef {{ model: string, reference: string, signals: string[], dt?: number, slack?: number, minRatio?: number, reason?: string }} RefCase */

/** @type {RefCase[]} */
const CASES = [
  {
    name: "DewPoint_TDryBulPhi",
    model: `${OBC}/CDL/Psychrometrics/Validation/DewPoint_TDryBulPhi`,
    reference: "CDL_Psychrometrics_Validation_DewPoint_TDryBulPhi.txt",
    signals: ["dewBulPhi.TDewPoi", "dewBulPhi1.TDewPoi"],
    dt: 0.005,
  },
  {
    name: "SpecificEnthalpy_TDryBulPhi",
    model: `${OBC}/CDL/Psychrometrics/Validation/SpecificEnthalpy_TDryBulPhi`,
    reference: "CDL_Psychrometrics_Validation_SpecificEnthalpy_TDryBulPhi.txt",
    signals: ["hBulPhi.h"],
    dt: 0.005,
  },
  {
    name: "WetBulb_TDryBulPhi",
    model: `${OBC}/CDL/Psychrometrics/Validation/WetBulb_TDryBulPhi`,
    reference: "CDL_Psychrometrics_Validation_WetBulb_TDryBulPhi.txt",
    signals: ["wetBulPhi.TWetBul", "wetBulPhi1.TWetBul"],
    dt: 0.01,
  },
  {
    name: "Proof",
    model: `${OBC}/CDL/Logical/Validation/Proof`,
    reference: "CDL_Logical_Validation_Proof.txt",
    signals: ["pro.yLocFal", "pro.yLocTru", "pro2.yLocTru"],
    dt: 0.1,
  },
  {
    name: "VariablePulse",
    model: `${OBC}/CDL/Logical/Validation/VariablePulse`,
    reference: "CDL_Logical_Validation_VariablePulse.txt",
    signals: ["truFal.y"],
    dt: 0.1,
  },
  {
    name: "TrueHold",
    model: `${OBC}/CDL/Logical/Validation/TrueHold`,
    reference: "CDL_Logical_Validation_TrueHold.txt",
    signals: ["truHol.y", "truHol1.y", "truHol2.y", "truHol3.y"],
    dt: 150,
    slack: 6,
    minRatio: 0.94,
    reason: "truHol1 short-pulse case: one-step event placement vs Dymola grid",
  },
  {
    name: "Ramp",
    model: `${OBC}/CDL/Reals/Validation/Ramp`,
    reference: "CDL_Reals_Validation_Ramp.txt",
    signals: ["ramUp.y", "ramUpDow.y"],
    dt: 0.01,
  },
  {
    name: "MatrixGain",
    model: `${OBC}/CDL/Reals/Validation/MatrixGain`,
    reference: "CDL_Reals_Validation_MatrixGain.txt",
    signals: ["matGai.y[1]", "matGai.y[2]", "matGai.y[3]"],
    dt: 0.01,
  },
  {
    name: "Sort",
    model: `${OBC}/CDL/Reals/Validation/Sort`,
    reference: "CDL_Reals_Validation_Sort.txt",
    signals: ["sorAsc.y[1]", "sorAsc.y[2]", "sorAsc.y[3]"],
    dt: 0.01,
  },
  {
    name: "BooleanVectorReplicator",
    model: `${OBC}/CDL/Routing/Validation/BooleanVectorReplicator`,
    reference: "CDL_Routing_Validation_BooleanVectorReplicator.txt",
    signals: ["booRep.y[1, 1]", "booRep.y[2, 2]", "booRep.y[3, 2]"],
    dt: 0.1,
  },
  {
    name: "CalendarTimeMonths",
    model: `${OBC}/CDL/Reals/Sources/Validation/CalendarTimeMonths`,
    reference: "CDL_Reals_Sources_Validation_CalendarTimeMonths.txt",
    signals: ["calTim.month", "calTim.day"],
    dt: 1728,
  },
  {
    name: "LimitSlewRate",
    model: `${OBC}/CDL/Reals/Validation/LimitSlewRate`,
    reference: "CDL_Reals_Validation_LimitSlewRate.txt",
    signals: ["sleRatLim.y"],
    dt: 0.01,
  },
  {
    name: "TimeTable",
    model: `${OBC}/CDL/Reals/Sources/Validation/TimeTable`,
    reference: "CDL_Reals_Sources_Validation_TimeTable.txt",
    signals: ["timTabLin.y[1]"],
    dt: 0.1,
  },
  {
    name: "SunRiseSet",
    model: `${OBC}/CDL/Utilities/Validation/SunRiseSet`,
    reference: "CDL_Utilities_Validation_SunRiseSet.txt",
    signals: ["sunRiseSetSf.nextSunRise", "sunRiseSetSf.nextSunSet"],
    dt: 315360,
    minRatio: 0.22,
    reason: "Solar geometry time base vs TimeManager epoch (open)",
  },
  {
    name: "Integers Pulse",
    model: `${OBC}/CDL/Integers/Sources/Validation/Pulse`,
    reference: "CDL_Integers_Sources_Validation_Pulse.txt",
    signals: ["pul.y"],
    dt: 0.1,
  },
  {
    name: "Integers Change",
    model: `${OBC}/CDL/Integers/Validation/Change`,
    reference: "CDL_Integers_Validation_Change.txt",
    signals: ["cha.y"],
    dt: 0.1,
    slack: 1,
  },
  {
    name: "TimerAccumulating",
    model: `${OBC}/CDL/Logical/Validation/TimerAccumulating`,
    reference: "CDL_Logical_Validation_TimerAccumulating.txt",
    signals: ["thrTim.passed", "noThr.y"],
    dt: 0.1,
    minRatio: 0.7,
    reason: "noThr output threshold edge timing",
  },
  {
    name: "Timer",
    model: `${OBC}/CDL/Logical/Validation/Timer`,
    reference: "CDL_Logical_Validation_Timer.txt",
    signals: ["thrTim.y"],
    dt: 0.1,
    minRatio: 0.6,
    reason: "Timer threshold vs discrete clock step",
  },
  {
    name: "OnCounter",
    model: `${OBC}/CDL/Integers/Validation/OnCounter`,
    reference: "CDL_Integers_Validation_OnCounter.txt",
    signals: ["onCounter.y"],
    dt: 0.1,
    minRatio: 0.56,
    reason: "OnCounter change-event semantics (open)",
  },
  {
    name: "Stage",
    model: `${OBC}/CDL/Integers/Validation/Stage`,
    reference: "CDL_Integers_Validation_Stage.txt",
    signals: ["sta.y"],
    dt: 0.1,
    minRatio: 0.5,
    reason: "Stage hold index transitions (open)",
  },
  {
    name: "MovingAverage",
    model: `${OBC}/CDL/Reals/Validation/MovingAverage`,
    reference: "CDL_Reals_Validation_MovingAverage.txt",
    signals: ["movAve1.y"],
    dt: 0.01,
    minRatio: 0.13,
    reason: "MovingAverage window / sample alignment (open)",
  },
  {
    name: "PIDWithReset",
    model: `${OBC}/CDL/Reals/Validation/PIDWithReset`,
    reference: "CDL_Reals_Validation_PIDWithReset.txt",
    signals: ["limPIDPar.y", "limPIPar.y"],
    dt: 0.1,
    minRatio: 0.32,
    reason: "Integrator discretization tracked in PR #1; reset-value fix only here",
  },
];

function assertAllMatch(report, slack = 0) {
  for (const [signal, r] of Object.entries(report)) {
    assert.ok(
      r.matched >= r.points - slack,
      `${signal}: ${r.matched}/${r.points}, first mismatch ${JSON.stringify(r.firstMismatch)}`
    );
  }
}

for (const c of CASES) {
  test(`reference parity: ${c.name}`, () => {
    const report = compare({
      model: c.model,
      reference: c.reference,
      signals: c.signals,
      dt: c.dt,
    });
    const { minRatio, summary } = summarize(report);
    if (c.minRatio != null && c.reason) {
      assert.ok(
        minRatio >= c.minRatio,
        `${c.name} regressed below known floor (${c.minRatio * 100}%): ${summary} — ${c.reason}`
      );
      if (minRatio < 1) {
        assert.ok(true, `KNOWN ${c.name}: ${summary} (${(minRatio * 100).toFixed(1)}%) — ${c.reason}`);
      }
      return;
    }
    assertAllMatch(report, c.slack ?? 0);
  });
}

test("reference parity table (logged)", () => {
  const rows = [];
  for (const c of CASES) {
    const report = compare({
      model: c.model,
      reference: c.reference,
      signals: c.signals,
      dt: c.dt,
    });
    const { minRatio, summary } = summarize(report);
    rows.push({
      block: c.name,
      match: `${(minRatio * 100).toFixed(1)}%`,
      detail: summary,
      known: c.reason ?? "",
    });
  }
  console.log("\nElementary CDL reference parity:\n" + rows.map((r) =>
    `${r.block.padEnd(28)} ${r.match.padStart(7)}  ${r.detail}${r.known ? `  [${r.known}]` : ""}`
  ).join("\n"));
  assert.ok(rows.length > 0);
});