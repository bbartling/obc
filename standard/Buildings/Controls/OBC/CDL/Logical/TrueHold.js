const trueDelay = require("./TrueDelay");

/** Hold the output true for at least `duration` after each rising edge of `u`. */
function trueHold({ duration = 0 } = {}) {
  const holdTimer = trueDelay({ delayTime: duration });
  let y = false;
  let prev_u = false;
  let prev_y = false;

  return ({ u = false } = {}) => {
    u = !!u;
    if (u && !prev_u) {
      y = true;
    }
    if (y && !prev_y) {
      holdTimer({ u: false });
    }
    if (y) {
      if (holdTimer({ u: true }).y) {
        y = false;
        holdTimer({ u: false });
      }
    } else {
      holdTimer({ u: false });
    }
    prev_u = u;
    prev_y = y;
    return { y };
  };
}

module.exports = trueHold;