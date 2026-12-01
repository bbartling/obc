const TimeManager = require("../../../../../TimeManager");

/**
 * IntegratorWithReset block that outputs the integral of the input signal.
 *
 * @param {Object} params - The parameters object.
 * @param {number} params.k - Integrator gain.
 * @param {number} params.y_start - Initial or guess value of output (= state).
 *
 * @returns {Function} - A function that calculates the integral with reset capability given the inputs.
 */

function integratorWithReset({ k = 1, y_start = 0 } = {}) {
  let y = y_start ?? 0;
  let prevU = 0;
  let armed = false;

  // "when trigger then reinit(y, y_reset_in)": a when-clause does not fire at initialization, so a trigger that is
  // already true at the first call is not a rising edge.
  let prevTrigger;
  const eps = Number.EPSILON;

  return ({ u = 0, y_reset_in = 0, trigger = false } = {}) => {
    u = u ?? 0;
    y_reset_in = y_reset_in ?? 0;
    trigger = !!trigger;
    if (prevTrigger !== undefined && trigger && !prevTrigger) {
      y = y_reset_in;
      armed = false;
    }
    prevTrigger = trigger;
    const dt = Math.max(TimeManager.dt, eps);
    if (armed) y += k * prevU * dt;
    armed = true;
    prevU = u;
    return { y };
  };
}

module.exports = integratorWithReset;