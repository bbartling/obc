// Run a translated validation model and compare it with an LBNL Modelica Buildings reference result
// (Buildings/Resources/ReferenceResults/Dymola). Reference files store each variable on an evenly spaced time grid
// over the `time=[start, end]` interval, or as [first, last] when the variable is constant.
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "out");

function refKey(signal) {
  return signal.replace(/\s+/g, "");
}

function parseReference(file) {
  const vars = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_.[\], ]+)=\[(.*)\]\s*$/);
    if (m) vars[m[1].replace(/\s+/g, "")] = m[2].split(",").map(Number);
  }
  return vars;
}

/** Read `block.port` or Modelica 1-based `block.y[n]` / `block.y[r, c]` from a validation step result. */
function signalValue(res, signal) {
  const compact = signal.replace(/\s+/g, "");
  const matrix = /^([^.]+)\.([^.]+)\[(\d+),(\d+)\]$/.exec(compact);
  if (matrix) {
    const r = Number(matrix[3]) - 1;
    const c = Number(matrix[4]) - 1;
    const block = res[matrix[1]];
    if (!block) return NaN;
    const port = block[matrix[2]];
    if (!Array.isArray(port) || !Array.isArray(port[r])) return NaN;
    return Number(port[r][c]);
  }
  const bracket = /^([^.]+)\.([^.]+)\[(\d+)\]$/.exec(compact);
  if (bracket) {
    const idx = Number(bracket[3]) - 1;
    const block = res[bracket[1]];
    if (!block) return NaN;
    const port = block[bracket[2]];
    return Array.isArray(port) ? Number(port[idx]) : Number(port);
  }
  const dot = signal.indexOf(".");
  if (dot < 0) return NaN;
  const block = res[signal.slice(0, dot)];
  const port = signal.slice(dot + 1);
  return block && port in block ? Number(block[port]) : NaN;
}

function valueAt(series, t, t0, t1) {
  if (series.length === 2 && series[0] === series[1]) return series[0];
  const i = Math.round(((t - t0) / (t1 - t0)) * (series.length - 1));
  return series[i];
}

function near(a, b, tol) {
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
}

/**
 * Compare one model sample to a reference value. Previous-sample matching is
 * off by default. A test may explicitly permit a documented pre(u) lag, or
 * name exact reference-grid instants where the Dymola event-side convention
 * has been independently established.
 */
function sampleMatches({ current, previous, reference, tol = 1e-3, previousSample = "never", previousSampleAt = false }) {
  if (previousSample !== "never" && previousSample !== "always") {
    throw new TypeError(`Unsupported previousSample policy: ${previousSample}`);
  }
  if (near(current, reference, tol)) return true;
  if (previous == null || !near(previous, reference, tol)) return false;
  if (previousSample === "always") return true;
  if (previousSampleAt) return true;
  return false;
}

function isListedPreviousSample(previousSampleAt, signal, time) {
  const times = previousSampleAt[signal] || [];
  if (!Array.isArray(times) || times.some((eventTime) => !Number.isFinite(eventTime))) {
    throw new TypeError(`previousSampleAt[${signal}] must be an array of finite grid times`);
  }
  return times.some((eventTime) => Number.isFinite(eventTime) && Math.abs(time - eventTime) <= 1e-9);
}

function isCoincidentTime(a, b, tolerance = 1e-7) {
  return Math.abs(a - b) <= tolerance;
}

/**
 * Step the validation model `model` (path under out/, without .js) with step `dt` and collect the outputs named in
 * `signals` ("block.port") at the reference grid. `dt` remains the fixed
 * simulation step; it is never shortened to hit a reference timestamp. A
 * reference point is compared only when simulation time coincides with it.
 * Incomplete coverage is an error by default. Previous-value matching is off
 * unless a test explicitly documents a `pre(u)` comparison or names exact
 * event-side instants in `previousSampleAt`.
 */
function compare({ model, reference, signals, dt = 1, tol = 1e-3, until = Infinity, previousSample = "never", previousSampleAt = {}, requireFullCoverage = true }) {
  if (previousSample !== "never" && previousSample !== "always") {
    throw new TypeError(`Unsupported previousSample policy: ${previousSample}`);
  }
  if (!previousSampleAt || typeof previousSampleAt !== "object" || Array.isArray(previousSampleAt)) {
    throw new TypeError("previousSampleAt must map signal names to explicit grid times");
  }
  for (const [signal, times] of Object.entries(previousSampleAt)) {
    if (!Array.isArray(times) || times.some((eventTime) => !Number.isFinite(eventTime))) {
      throw new TypeError(`previousSampleAt[${signal}] must be an array of finite grid times`);
    }
  }
  // Fresh module instances so block state and the shared clock start clean.
  for (const k of Object.keys(require.cache)) if (k.startsWith(OUT)) delete require.cache[k];
  const TimeManager = require(path.join(OUT, "TimeManager.js"));
  const ref = parseReference(path.join(__dirname, "reference", reference));
  const [t0, t1] = ref.time;
  TimeManager.reset(t0);
  const instance = require(path.join(OUT, model + ".js"))();
  const n = Math.max(...signals.map((s) => ref[refKey(s)].length));
  const grid = Array.from({ length: n }, (_, i) => t0 + ((t1 - t0) * i) / (n - 1));
  const expectedPoints = grid.filter((time) => time <= until).length;
  const report = Object.fromEntries(signals.map((s) => [s, {
    points: expectedPoints, compared: 0, skipped: 0, matched: 0, directMatched: 0, previousOnly: 0,
    firstMismatch: null, firstPreviousOnly: null, firstSkippedAt: null,
    stepCount: 0, observedStepMin: Infinity, observedStepMax: 0,
  }]));
  let prev = null;
  let g = 0;
  const end = Math.min(t1, until);
  let t = t0;
  while (t <= end + 1e-9 && g < grid.length) {
    const res = instance({});
    const now = Object.fromEntries(signals.map((s) => [s, signalValue(res, s)]));
    while (g < grid.length && grid[g] <= t + 1e-9) {
      if (grid[g] > until) break;
      for (const s of signals) {
        if (!isCoincidentTime(grid[g], t)) {
          report[s].skipped += 1;
          if (report[s].firstSkippedAt == null) report[s].firstSkippedAt = grid[g];
          continue;
        }
        const r = valueAt(ref[refKey(s)], grid[g], t0, t1);
        const direct = near(now[s], r, tol);
        const listedEvent = isListedPreviousSample(previousSampleAt, s, grid[g]);
        const previousAllowed = previousSample === "always" || listedEvent;
        const previousOnly = !direct && previousAllowed && prev && sampleMatches({
          current: now[s], previous: prev[s], reference: r, tol,
          previousSample: previousSample === "always" ? "always" : "never",
          previousSampleAt: listedEvent,
        });
        const ok = direct || Boolean(previousOnly);
        report[s].compared += 1;
        if (direct) report[s].directMatched += 1;
        if (previousOnly) {
          report[s].previousOnly += 1;
          if (!report[s].firstPreviousOnly) {
            report[s].firstPreviousOnly = { t: grid[g], reference: r, previous: prev[s], model: now[s], explicitlyAllowed: previousAllowed };
          }
        }
        if (ok) report[s].matched += 1;
        else if (!report[s].firstMismatch) report[s].firstMismatch = { t: grid[g], reference: r, model: now[s] };
      }
      g += 1;
    }
    prev = now;
    if (t >= end - 1e-9) break;
    const previousTime = t;
    TimeManager.advance(dt);
    t = TimeManager.time;
    const observedStep = t - previousTime;
    for (const r of Object.values(report)) {
      r.stepCount += 1;
      r.observedStepMin = Math.min(r.observedStepMin, observedStep);
      r.observedStepMax = Math.max(r.observedStepMax, observedStep);
    }
  }
  while (g < expectedPoints) {
    for (const s of signals) {
      report[s].skipped += 1;
      if (report[s].firstSkippedAt == null) report[s].firstSkippedAt = grid[g];
    }
    g += 1;
  }
  if (requireFullCoverage) {
    const incomplete = Object.entries(report).filter(([, r]) => r.skipped > 0);
    if (incomplete.length) {
      const details = incomplete.map(([s, r]) => `${s}: ${r.compared}/${r.points} compared, ${r.skipped} skipped (first ${r.firstSkippedAt})`).join("; ");
      throw new Error(`Insufficient reference coverage at fixed dt=${dt}: ${details}`);
    }
  }
  return report;
}

function summarize(report) {
  const parts = [];
  let minRatio = 1;
  for (const [signal, r] of Object.entries(report)) {
    const ratio = r.points ? r.matched / r.points : 0;
    minRatio = Math.min(minRatio, ratio);
    parts.push(`${signal}:${r.matched}/${r.points} (${r.compared} compared, ${r.skipped} skipped)`);
  }
  return { minRatio, summary: parts.join(" ") };
}

module.exports = { parseReference, compare, summarize, signalValue, refKey, sampleMatches, isListedPreviousSample, isCoincidentTime };

