/* The exploration score is streamed by one looping media element for both days. */
function createSchoolTheme(context, recording, destination=context.destination) {
  const source = context.createMediaElementSource(recording);
  const output = context.createGain();
  const explorationLevel = .24;
  output.gain.value = 0;
  source.connect(output).connect(destination);
  recording.loop = true;

  let level = 0, unlocked = false, starting = false, pauseTimer = 0, retryAt = 0;

  function play(gesture = false) {
    if (starting || !recording.paused || (!gesture && (!unlocked || performance.now() < retryAt))) return;
    starting = true;
    recording.play().then(() => {
      unlocked = true;
      retryAt = 0;
      if (level === 0) recording.pause();
    }).catch(() => {
      retryAt = performance.now() + 1500;
    }).finally(() => { starting = false; });
  }

  function unlock() {
    // Start in the original input event even when the game enters a room asynchronously.
    if (!unlocked || level > 0) play(true);
  }

  function silence() {
    if (level === 0) return;
    level = 0;
    output.gain.setTargetAtTime(0, context.currentTime, .008);
    pauseTimer = setTimeout(() => { if (level === 0) recording.pause(); }, 55);
  }

  function update(day, music, distance, transmission, hasBook) {
    let desired = explorationLevel;
    if (day === 2 && !music.sealed && (hasBook || music.startedAt)) {
      const near = Math.max(0, Math.min(1, (26 - distance) / 14)) * transmission;
      // Keep the theme on the ground floor. At the piano, leave the door's
      // silence and the four performances entirely to the diegetic score.
      desired *= 1 - near * (music.startedAt ? 1 : .88);
    }
    if (desired <= .001) { silence(); return; }
    if (level === 0 || Math.abs(desired - level) >= .002) {
      clearTimeout(pauseTimer);
      level = desired;
      output.gain.setTargetAtTime(level, context.currentTime, .16);
    }
    if (context.state === 'running') play();
  }

  function reset() {
    clearTimeout(pauseTimer);
    level = 0;
    output.gain.cancelScheduledValues(context.currentTime);
    output.gain.setValueAtTime(0, context.currentTime);
    recording.pause();
    if (recording.readyState > 0) recording.currentTime = 0;
  }
  return {unlock, update, silence, reset};
}
