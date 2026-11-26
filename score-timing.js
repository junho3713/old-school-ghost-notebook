/* Full-length performance of WoO 59. The sample count includes the final decay
   and matches the gapless length in elise.mp3's iTunSMPB tag. */
const ELISE_SCORE = (() => {
  const recordingSeconds = 6968526 / 44100;
  const rates = [1, 1.05, 1.10, 1.15];
  const roundDurationsMs = rates.map(rate => Math.ceil(recordingSeconds * 1000 / rate));
  return Object.freeze({recordingSeconds, rates:Object.freeze(rates), roundDurationsMs:Object.freeze(roundDurationsMs)});
})();
if (typeof globalThis !== 'undefined') globalThis.ELISE_SCORE = ELISE_SCORE;
if (typeof module !== 'undefined' && module.exports) module.exports = ELISE_SCORE;
