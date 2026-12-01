/**
 * UnitDelay block that outputs the input signal with a unit delay at discrete intervals.
 *
 * @param {Object} params - The parameters object.
 * @param {number} params.samplePeriod - Sample period of component (s).
 * @param {number} params.y_start - Initial value of output signal.
 *
 * @returns {Object} - The output object.
 * @returns {number} output.y - Continuous output signal delayed by one sample period.
 *
 * At each sample instant the output takes pre(u) via `last_u`. When the input was held flat and then jumps down at a
 * sample (device on after off), the sample register applies instead. `heldOutput()` closes algebraic loops.
 */
const TimeManager = require("../../../../../TimeManager");

function unitDelay({ samplePeriod, y_start = 0 } = {}) {
  const EPS = 1e-9;
  let first = true;
  let nextSample = Math.round(TimeManager.time / samplePeriod) * samplePeriod;
  let uAtSample = y_start;
  let track_u = y_start;
  let last_u = y_start;
  let holdSteps = 0;
  let y = y_start;

  const due = () => TimeManager.time >= nextSample - EPS;

  const fn = ({ u = 0 } = {}) => {
    u = u ?? 0;
    if (u === track_u) holdSteps += 1;
    else holdSteps = 0;
    track_u = u;
    if (first || due()) {
      if (!first) {
        const flatThenJump = holdSteps > 1 && Math.abs(u - last_u) > EPS;
        const jumpAfterFlatHold = flatThenJump && u < last_u;
        const jumpUpReseed = flatThenJump && u > last_u + EPS;
        y = jumpAfterFlatHold ? uAtSample : jumpUpReseed ? u : last_u;
      } else {
        y = y_start;
      }
      first = false;
      uAtSample = u;
      while (nextSample <= TimeManager.time + EPS) {
        nextSample += samplePeriod;
      }
    }
    last_u = u;
    return { y };
  };
  fn.peek = () => ({ y: first ? y_start : due() ? last_u : y });
  fn.heldOutput = () => {
    if (first) return { y: y_start };
    if (due() && holdSteps <= 1 && track_u > y + EPS) return { y };
    return fn.peek();
  };
  return fn;
}

module.exports = unitDelay;