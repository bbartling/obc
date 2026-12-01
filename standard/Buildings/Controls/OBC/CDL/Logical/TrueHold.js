const trueDelay = require("./TrueDelay");

/** Hold the output true for at least `duration` after each rising edge of `u`. */
function trueHold({ duration = 0 } = {}) {
  const onDelay = trueDelay({ delayTime: duration });
  let outputTrue = false;

  return ({ u = false } = {}) => {
    u = !!u;
    if (!outputTrue && u) {
      outputTrue = true;
    }
    if (outputTrue && onDelay({ u: true }).y) {
      outputTrue = false;
      onDelay({ u: false });
    } else if (!outputTrue) {
      onDelay({ u: false });
    }
    return { y: outputTrue };
  };
}

module.exports = trueHold;