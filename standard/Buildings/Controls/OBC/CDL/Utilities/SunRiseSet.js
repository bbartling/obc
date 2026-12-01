const TimeManager = require("../../../../../TimeManager");

/**
 * SunRiseSet block that calculates the next sunrise and sunset time (simulation clock).
 */
function sunRiseSet({ lat, lon, timZon }) {
  const k1 = Math.sin((23.45 * 2 * Math.PI) / 360);
  const k2 = (2 * Math.PI) / 365.25;

  function nextHourAngle(t, timDifLocCiv) {
    let iDay = 1;
    let tNext;
    let Bt;
    let eqnTim;
    let timCor;
    let decAng;
    let cosHou;
    do {
      tNext = t + iDay * 86400;
      Bt = (Math.PI * ((tNext + 86400) / 86400 - 81)) / 182;
      eqnTim = 60 * (9.87 * Math.sin(2 * Bt) - 7.53 * Math.cos(Bt) - 1.5 * Math.sin(Bt));
      timCor = eqnTim + timDifLocCiv;
      decAng = Math.asin(-k1 * Math.cos(((tNext / 86400 + 10) * k2)));
      cosHou = -Math.tan(lat) * Math.tan(decAng);
      iDay += 1;
    } while (Math.abs(cosHou) > 1);
    const houAng = Math.acos(cosHou);
    return { houAng, tNext, timCor };
  }

  function computeSunRise(t, staTim, timDifLocCiv) {
    const { houAng, tNext, timCor } = nextHourAngle(t, timDifLocCiv);
    let sunRis = (12 - (houAng * 24) / (2 * Math.PI) - timCor / 3600) * 3600 + Math.floor(tNext / 86400) * 86400;
    if (staTim > sunRis) sunRis += 86400;
    return sunRis;
  }

  function computeSunSet(t, staTim, timDifLocCiv) {
    const { houAng, tNext, timCor } = nextHourAngle(t, timDifLocCiv);
    let sunSet = (12 + (houAng * 24) / (2 * Math.PI) - timCor / 3600) * 3600 + Math.floor(tNext / 86400) * 86400;
    if (staTim > sunSet) sunSet += 86400;
    return sunSet;
  }

  let initialized = false;
  let staTim;
  let timDifLocCiv;
  let nextSunRise;
  let nextSunSet;

  return () => {
    const currentTime = TimeManager.time;
    if (!initialized) {
      initialized = true;
      staTim = currentTime;
      timDifLocCiv = (lon * 43200) / Math.PI - timZon;
      nextSunRise = computeSunRise(staTim - 86400, staTim, timDifLocCiv);
      nextSunSet = computeSunSet(staTim - 86400, staTim, timDifLocCiv);
      if (Math.cos(lat) * Math.cos(lat) + k1 * k1 >= 1) {
        nextSunSet -= 86400;
      }
    }

    if (currentTime >= nextSunRise) {
      nextSunRise = computeSunRise(currentTime, staTim, timDifLocCiv);
    }
    if (currentTime >= nextSunSet) {
      nextSunSet = computeSunSet(currentTime, staTim, timDifLocCiv);
    }

    const sunUp = nextSunSet < nextSunRise;
    return { nextSunRise, nextSunSet, sunUp };
  };
}

module.exports = sunRiseSet;