/**
 * Sampler block that ideal-samples a continuous signal at a fixed period.
 * It outputs the input value at each sample instant and holds it between samples.
 *
 * @param {Object} params - The parameters object.
 * @param {number} params.samplePeriod - Sample period of the component (s).
 *
 * @returns {Object} - The output object.
 * @returns {boolean} output.sampleTrigger - True at each sample instant.
 * @returns {boolean} output.firstTrigger - True only at the very first sample instant.
 * @returns {number}  output.y            - Sampled value of the input.
 */
function sampler({ samplePeriod } = {}) {
  const TimeManager = require("../../../../../TimeManager");
  const Initial = require("../../../../../Initial");
  const isInitial = Initial();
  const EPS = 1e-9;
  let nextSample = Math.round(TimeManager.time / samplePeriod) * samplePeriod;
  let y = 0;
  let first = true;

  return ({ u = 0 } = {}) => {
    u = u ?? 0;
    const now = TimeManager.time;

    if (isInitial() || first) {
      y = u;
      first = false;
      if (!isInitial()) {
        while (nextSample <= now + EPS) nextSample += samplePeriod;
      } else {
        nextSample += samplePeriod;
      }
    } else if (now >= nextSample - EPS) {
      y = u;
      while (nextSample <= now + EPS) nextSample += samplePeriod;
    }

    return { y };
  };
}

module.exports = sampler;