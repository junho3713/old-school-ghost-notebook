/* The game rules advance the four rounds on the server. The same recording is
   cued from that clock on each client, including after a pause or reconnect. */
function createMusicRoomPiano(context, recording, destination=context.destination) {
  const source = context.createMediaElementSource(recording);
  const filter = context.createBiquadFilter();
  const delay = context.createDelay(.04);
  const output = context.createGain();
  const flutter = context.createOscillator();
  const depth = context.createGain();
  const echoDelay = context.createDelay(.3);
  const echoFilter = context.createBiquadFilter();
  const echoLevel = context.createGain();
  const echoDrift = context.createGain();
  filter.type = 'lowpass';
  filter.Q.value = .55;
  delay.delayTime.value = .01;
  depth.gain.value = 0;
  output.gain.value = 0;
  flutter.frequency.value = .82;
  echoFilter.type = 'lowpass';
  echoFilter.frequency.value = 1650;
  echoFilter.Q.value = .5;
  echoDelay.delayTime.value = .157;
  echoDrift.gain.value = .0021;
  echoLevel.gain.value = 0;
  flutter.connect(depth).connect(delay.delayTime);
  flutter.connect(echoDrift).connect(echoDelay.delayTime);
  source.connect(filter).connect(delay).connect(output);
  const pan = context.createStereoPanner?.();
  if(pan) output.connect(pan).connect(destination);
  else output.connect(destination);
  filter.connect(echoDelay).connect(echoFilter).connect(echoLevel).connect(output);
  flutter.start();
  recording.preservesPitch = true;
  let wanted = false, unlocked = false, pending = false, stopTimer = 0;
  let lastRound = -1, lastStart = 0, lastLevel = -1, lastInside = null;
  let retryAt = 0, lastPan = 0, nextClockCheck = 0, lastClockSample = -1;

  function play(userGesture = false) {
    if (pending || !recording.paused || (!userGesture && performance.now() < retryAt)) return;
    pending = true;
    recording.play().then(() => {
      unlocked = true;
      if (!wanted) recording.pause();
    }).catch(() => {retryAt = performance.now() + 2500;})
      .finally(() => {pending = false;});
  }
  function unlock() {
    // A quiet user-initiated start unlocks media on mobile browsers. Streaming
    // and the audio graph are reused when the upstairs ritual begins.
    if (!unlocked || (wanted && recording.paused && !recording.ended)) play(true);
  }
  function silence() {
    if (!wanted) return;
    wanted = false;
    lastRound = -1;
    lastLevel = -1;
    output.gain.setTargetAtTime(0,context.currentTime,.009);
    stopTimer = setTimeout(() => {if (!wanted) recording.pause();},50);
  }
  function leave() {
    lastInside = null;
    silence();
  }
  function update(music, gameTime, time, inside, distance, direction=0, transitionGain=1) {
    const round = music.round;
    if (music.sealed || music.progress===3 || gameTime < music.hushUntil || (round && gameTime>=music.due)) {
      silence();return;
    }
    if (!wanted) {
      clearTimeout(stopTimer);
      wanted = true;
    }
    if (!Number.isFinite(recording.duration) || recording.duration <= 0) {play();return;}
    const duration = recording.duration;
    const changed = round !== lastRound || music.startedAt !== lastStart;
    // Match the browser's decoded MP3 length (some decoders expose encoder
    // padding) to the shared, full-performance deadline on the room server.
    const span = round ? ELISE_SCORE.roundDurationsMs[round-1] : 0;
    const position = round ? duration*Math.max(0,1-(music.due-gameTime)/span) : 0;
    if (changed) {
      recording.loop = round===0;
      recording.playbackRate = round ? duration*1000/span : 1;
      recording.currentTime = position;
      depth.gain.setTargetAtTime([0,0,.00025,.00065,.0015][round] || 0,context.currentTime,.16);
      echoLevel.gain.setTargetAtTime([.035,.02,.05,.10,.16][round] || 0,context.currentTime,.18);
      lastRound = round;
      lastStart = music.startedAt;
    }
    if (changed || (round && time>=nextClockCheck && gameTime!==lastClockSample)) {
      // Recover from an audio device stall or a delayed room snapshot. Small
      // network timing differences should never interrupt a phrase.
      if (!changed && !recording.seeking && Math.abs(recording.currentTime-position)>.85)
        recording.currentTime=position;
      lastClockSample=gameTime;
      nextClockCheck=time+1500;
    }
    // An ended element restarts at zero on play(). Only the server may begin
    // the next ritual performance. The distant lead-in can loop freely.
    if (!recording.ended || changed) play();
    // Smooth distance changes; skip stationary updates to keep the audio
    // automation queue bounded on slower devices.
    const level = .62 / (1+.15*distance) * (inside ? 1 : .66) *
      (music.steadyBy ? .55 : 1) * transitionGain;
    if(pan && Math.abs(lastPan-direction)>.025){
      pan.pan.setTargetAtTime(direction,context.currentTime,.10);
      lastPan=direction;
    }
    if (Math.abs(level-lastLevel) > .002 || lastInside!==inside) {
      output.gain.setTargetAtTime(level,context.currentTime,.085);
      filter.frequency.setTargetAtTime(inside ? 8200 : 1100 + 3400/(1+distance*.18),context.currentTime,.12);
      lastLevel = level;
      lastInside = inside;
    }
  }
  return {unlock,silence,leave,update};
}
