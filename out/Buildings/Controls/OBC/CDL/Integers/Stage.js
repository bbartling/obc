const TimeManager = require("../../../../../TimeManager");

/**
 * Stage block that outputs the total number of stages that should be enabled.
 */
function stage({ n = 0, holdDuration = 0, h = 0, pre_y_start = false }) {
  const staThr = Array.from({ length: n }, (_, i) => i / n);
  let upperThreshold = 0;
  let lowerThreshold = 0;
  let checkUpper = false;
  let checkLower = true;
  let tNext = TimeManager.time + holdDuration;
  let y = pre_y_start ?? 0;

  return ({ u = 0 }) => {
    u = u ?? 0;
    const currentTime = TimeManager.time;

    checkUpper = (!checkUpper && u > upperThreshold + h) || (checkUpper && u >= upperThreshold - h);
    checkLower = (!checkLower && u > lowerThreshold + h) || (checkLower && u >= lowerThreshold - h);

    if (currentTime >= tNext && (checkUpper || !checkLower)) {
      tNext = currentTime + holdDuration;
      y = u >= staThr[n] ? n : staThr.findIndex((thr, i) => u < thr && u >= staThr[i - 1]) - 1;
      upperThreshold = y === n ? staThr[n] : staThr[y + 1];
      lowerThreshold = y === 0 ? lowerThreshold : staThr[y];
    }

    return { y };
  };
}

module.exports = stage;