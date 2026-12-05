/** Count events on either `trigger` or `reset` changing (Modelica `when {trigger, reset}`). */
function onCounter({ y_start = 0 } = {}) {
  let y = y_start ?? 0;
  let prev_trigger = false;
  let prev_reset = false;
  let first = true;

  return ({ trigger = false, reset = false } = {}) => {
    trigger = !!trigger;
    reset = !!reset;
    if (!first && (trigger !== prev_trigger || reset !== prev_reset)) {
      y = reset ? y_start : y + 1;
    }
    first = false;
    prev_trigger = trigger;
    prev_reset = reset;
    return { y };
  };
}

module.exports = onCounter;