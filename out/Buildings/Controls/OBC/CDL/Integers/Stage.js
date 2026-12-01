const TimeManager = require("../../../../../TimeManager");
const Initial = require("../../../../../Initial");

function stage({ n = 1, holdDuration = 0, h = 0, pre_y_start = 0 } = {}) {
  const staThr = Array.from({ length: n + 1 }, (_, i) => (i < n ? i / n : 1));
  const isInitial = Initial();
  let upperThreshold = 0;
  let lowerThreshold = 0;
  let checkUpper = false;
  let checkLower = true;
  let tNext = TimeManager.time + holdDuration;
  let y = pre_y_start ?? 0;
  let prev_u;

  return ({ u = 0 } = {}) => {
    u = u ?? 0;
    const time = TimeManager.time;

    if (isInitial()) {
      prev_u = u;
    }

  checkUpper = (!checkUpper && u > upperThreshold + h) || (checkUpper && u >= upperThreshold - h);
  checkLower = (!checkLower && u > lowerThreshold + h) || (checkLower && u >= lowerThreshold - h);

    if (time >= tNext && (checkUpper || !checkLower)) {
      tNext = time + holdDuration;
      if (u >= staThr[n]) {
        y = n;
      } else {
        let next = 0;
        for (let i = 2; i <= n; i++) {
          if (u < staThr[i] && u >= staThr[i - 1]) next += i - 1;
        }
        y = next;
      }
      upperThreshold = y === n ? staThr[n] : staThr[y + 1];
      lowerThreshold = y === 0 ? lowerThreshold : staThr[y];
    }

    prev_u = u;
    return { y };
  };
}

module.exports = stage;