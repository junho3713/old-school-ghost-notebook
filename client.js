(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('scene'), dlg = $('dialog'), keys = new Set(), padPointers = new Map();
  let renderer, game = null, seat = 'p1', camera = {...WORLD.title};
  let panel = 'home', session = null, generation = 0, syncing = false, pending = [], retryPacket=null, seq=0, peerAway=false;
  const departureDuration=6600,shroudDuration=3800;
  let departure=null,shroud=null;
  let soloClock = Date.now(), hudAt = 0, frameAt = 0, stepAt = 0, lastTime = 0, lastFoot = 0;
  const previewMuted=new URLSearchParams(location.search).get('muted')==='1';
  const soundKey='old-school-sound';
  const recordings=[$('schoolPiano'),$('schoolTheme')],oneShots=new Set();
  let quality = 'normal', sound = !previewMuted && readSound(), audioCtx, masterGain, suspendRequested=false;
  let pianoTrack, themeTrack, toastTimer, dayTimer, mapFloor = 2, selectedRoom = 'music';
  let lastPage='';
  let showSounds = true, routes=false, drag = null, pendingLookup = false, reconnecting=null;
  let modelCell='', nextDrip=0, washroomTrack;
  let wiping=null;
  let instrument=null;
  let mixer=null;
  let calling=null;
  let heardWash=false, lastKnock=0, lastScare=0, lastAnswer=0, waitingFor=0, replyBeat=0;
  const switchClips=new Map();
  const noteHz = {도:261.63,레:293.66,미:329.63,파:349.23,솔:392,라:440,시:493.88};
  const setText = (node,value) => {if (node.textContent !== value) node.textContent = value;};
  const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const own = () => game?.players[seat];
  const readingSolo=(view=panel)=>!session && (view==='journal'||view==='inspect'||view==='map');
  const isPlaying = () => game?.phase === 'active' && !panel;
  function toast(message) {
    if (!message) return;
    $('toast').textContent = message;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').textContent = '', Math.max(3200,Math.min(7100,message.length*108)));
  }
  function readSound(){
    // A file URL or a private window may allow only a tab-local setting.
    try{if(typeof history.state?.schoolSoundFallback==='boolean')return history.state.schoolSoundFallback;}catch{}
    for(const storage of ['sessionStorage','localStorage']){
      try{
        const saved=window[storage].getItem(soundKey);
        if(saved==='on' || saved==='off')return saved==='on';
      }catch{}
    }
    return true;
  }
  function saveSound(){
    if(previewMuted)return;
    const choice=sound?'on':'off';
    let stored=false;
    try{localStorage.setItem(soundKey,choice);stored=true;}catch{}
    try{
      if(stored)sessionStorage.removeItem(soundKey);
      else {sessionStorage.setItem(soundKey,choice);stored=true;}
    }catch{}
    try{
      const state={...history.state};
      if(!stored)state.schoolSoundFallback=sound;
      else if('schoolSoundFallback' in state)delete state.schoolSoundFallback;
      else return;
      history.replaceState(state,'');
    }catch{}
  }
  function showSound(){
    const button=$('audio');
    button.textContent='음향 '+(sound?'켬':'끔');
    button.setAttribute('aria-pressed',String(sound));
    button.disabled=false;
  }
  function enableOutput(){
    if(!sound || document.hidden || !audioCtx)return;
    for(const media of recordings)media.muted=false;
    masterGain.gain.value=1;
    // A quick off/on can precede the browser's suspend state notification.
    if(suspendRequested || audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
    suspendRequested=false;
  }
  function silenceOutput(){
    if(masterGain)masterGain.gain.value=0;
    for(const cancel of oneShots)cancel();
    for(const media of recordings){media.muted=true;media.pause();}
    pianoTrack?.silence();themeTrack?.silence();washroomTrack?.silence();
    if(audioCtx){suspendRequested=true;audioCtx.suspend().catch(()=>{});}
  }
  function connectShot(source,gain,pan=null){
    const stereo=pan!=null && audioCtx.createStereoPanner?.();
    if(stereo){
      stereo.pan.value=Math.min(1,Math.max(-1,pan));
      source.connect(stereo);stereo.connect(gain);
    }else source.connect(gain);
    gain.connect(masterGain);
    function done(){source.disconnect();if(stereo)stereo.disconnect();gain.disconnect();oneShots.delete(cancel);}
    function cancel(){source.onended=null;source.stop();done();}
    oneShots.add(cancel);source.onended=done;
    return ()=>{if(oneShots.has(cancel))cancel();};
  }
  function wakeAudio() {
    if (!sound || document.hidden) return;
    try {
      if(!audioCtx){
        audioCtx=new (window.AudioContext || window.webkitAudioContext)();
        masterGain=audioCtx.createGain();masterGain.gain.value=0;masterGain.connect(audioCtx.destination);
      }
      enableOutput();
      pianoTrack ??= createMusicRoomPiano(audioCtx,$('schoolPiano'),masterGain);
      themeTrack ??= createSchoolTheme(audioCtx,$('schoolTheme'),masterGain);
      themeTrack.unlock();
      pianoTrack.unlock();
      washroomTrack ??= createWashroomAudio(audioCtx,WORLD,masterGain);
    } catch {}
  }
  function tone(hz,volume=.06,duration=.22,offset=0,type='sine',pan=null) {
    if (!sound || document.hidden || audioCtx?.state !== 'running') return;
    const now=audioCtx.currentTime+offset, oscillator=audioCtx.createOscillator(), gain=audioCtx.createGain();
    oscillator.type=type; oscillator.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(volume,now+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    const stop=connectShot(oscillator,gain,pan);oscillator.start(now);oscillator.stop(now+duration+.02);
    return stop;
  }
  function chainImpact(delay,level,pan,fall=false){
    // A dull strike, a short link rattle, then the smaller shackle bouncing.
    const parts=[tone(176,.058*level,.12,delay,'triangle',pan),
      tone(1433,.028*level,.14,delay+.013,'sine',pan),
      tone(2332,.011*level,.18,delay+.026,'sine',pan),
      tone(925,.024*level,.26,delay+.048,'triangle',pan)];
    if(fall)parts.push(tone(97,.092*level,.25,delay+.32,'triangle',pan),
      tone(782,.041*level,.22,delay+.329,'sine',pan),tone(1109,.018*level,.17,delay+.431,'sine',pan));
    return parts;
  }
  const remoteChain=[];
  function cancelChain(){
    for(const stop of remoteChain)stop?.();
    remoteChain.length=0;
  }
  function hearLatch(previous,oldEcho){
    const latch=game.eastLatch,echo=game.mystery.roll?.eastEchoAt;
    if(remoteChain.length && (oldEcho!==echo || game.eastOpen || deck || camera.floor!==1))cancelChain();
    if(!sound || document.hidden || panel==='pause' || game.phase!=='active')return;
    const spot=WORLD.spots['east'+camera.floor];
    if(!spot)return;
    const dx=spot.targetX-camera.x,dz=spot.targetZ-camera.z;
    const distance=Math.hypot(dx,dz),level=Math.max(0,1-distance/11);
    if(!level)return;
    const pan=.78*(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,distance);
    if(latch && latch!==previous && (latch.at!==previous?.at || latch.floor!==previous?.floor) &&
       game.tickAt-latch.at<420 && (latch.floor===camera.floor || game.eastOpen)){
      chainImpact(0,level,pan,game.eastOpen);
    }
    // The player at the recorder hears the response on the tape's own clock.
    // The player waiting by the stairs hears the impacts in world space.
    if(session && !deck && camera.floor===1 && echo!=null && oldEcho!==echo && WORLD.eastLatch.ready(game)){
      const age=game.tickAt-echo;
      for(const ms of WORLD.eastLatch.replyMs)if(ms>=age)remoteChain.push(...chainImpact((ms-age)/1000,level,pan));
    }
  }
  function switchClip(on) {
    if(switchClips.has(on))return switchClips.get(on);
    const rate=audioCtx.sampleRate;
    const clip=audioCtx.createBuffer(1,Math.ceil((on?.40:.055)*rate),rate);
    const samples=clip.getChannelData(0);
    let lastNoise=0;
    for(let i=0;i<samples.length;i++){
      const t=i/rate,noise=Math.random()*2-1;
      const contact=Math.exp(-t*370)+(t>=.007?.48*Math.exp(-370*(t-.007)):0);
      samples[i]=((noise-lastNoise)*.43+Math.sin(t*4260)*.24)*contact;
      lastNoise=noise;
      // The starter catches twice at mains harmonics, then falls quiet.
      if(on && t>.083){
        const strike=t<.19?t-.083:t-.19;
        const buzz=(1-Math.exp(-strike*170))*Math.exp(-strike*(t<.19?65:37));
        samples[i]+=buzz*(.33*Math.sin(t*2*Math.PI*120)+.14*Math.sin(t*2*Math.PI*360)+.11*noise);
      }
    }
    switchClips.set(on,clip);
    return clip;
  }
  function roomSwitchChange(room,previous) {
    const on=game.lights?.[room?.id];
    if(typeof previous!=='boolean' || typeof on!=='boolean' || previous===on || document.hidden || panel==='pause')return '';
    if(sound && audioCtx?.state==='running'){
      const spot=WORLD.lightSwitches[room.id];
      const range=Math.hypot(camera.x-spot.targetX,camera.z-spot.targetZ);
      const source=audioCtx.createBufferSource(), gain=audioCtx.createGain();
      source.buffer=switchClip(on);gain.gain.value=.24/(1+range*.24);
      connectShot(source,gain);source.start();
    }
    return room.name+(on?'에 불이 들어왔다.':'의 불이 꺼졌다.');
  }
  let glassBeatKey='';
  function washroomSound(t) {
    const inside=camera.floor===1 && WORLD.roomAt(1,camera.x,camera.z)?.id==='restroom';
    if(sound)washroomTrack?.update(game.washroom,session?game.tickAt:soloClock,camera,inside);
    if(!inside){nextDrip=0;heardWash=false;return;}
    if(game.washroom?.taps.some(Boolean))nextDrip=0;
    else if(!nextDrip)nextDrip=t+1700;
    else if(t>nextDrip){
      const distance=Math.hypot(camera.x-.5,camera.z-3.76);
      const level=.014/(1+distance*.31);
      tone(1040,level,.065);tone(770,level*.45,.12,.055);
      nextDrip=t+3900+Math.random()*2600;
    }
    const mystery=game.mystery||{},clock=gameTime(t);
    const beat=MYSTERY.mirrorBeat(game,clock);
    const stamp=beat?mystery.mirrorKnockAt+':'+beat.knocks+':'+beat.replies:'';
    if(heardWash && beat && glassBeatKey && stamp!==glassBeatKey && sound && !netFail){
      const range=Math.hypot(camera.x-.18,camera.z-3.76);
      const gain=.105/(1+range*.62);
      const hit=beat.replies?2350+WORLD.washroom.replyDelay-WORLD.washroom.replyLead[beat.replies-1]:
        beat.knocks?950+(beat.knocks-1)*700:-1000;
      if(beat.age-hit>=0 && beat.age-hit<220){
        if(beat.replies)tone(beat.replies===1?109:93,gain*1.5,.14,0,'triangle');
        else{tone(217,gain,.082,0,'triangle');tone(1172,gain*.35,.095,.005);}
      }
    }
    glassBeatKey=stamp;
    const knock=game.washKnockAt||0,scare=mystery.scareAt||0,answer=mystery.answerAt||0,due=mystery.responseAt||0;
    const spot=WORLD.spots.washKnock,range=Math.hypot(camera.x-spot.targetX,camera.z-spot.targetZ);
    const level=.14/(1+range*.28),fresh=at=>at>0 && clock-at>=0 && clock-at<650;
    if(heardWash){
      if(knock!==lastKnock && fresh(knock)){tone(146,level,.095,0,'triangle');tone(234,level*.45,.13,.015);}
      if(scare!==lastScare && fresh(scare)){
        tone(81,level*1.8,.25,0,'sawtooth');tone(399,level*.60,.16,.025,'triangle');
        // A failed knock already returned a clue. Keep it on screen over the impact sound.
        if(scare!==knock || !$('toast').textContent)toast('문짝이 세게 흔들렸다. 안쪽의 대답이 뚝 끊겼다.');
      }
      if(answer!==lastAnswer && fresh(answer)){
        tone(1140,level*.50,.11);tone(735,level*.35,.14,.07);
        toast('두 번째 대답 뒤, 문 아래로 쇠붙이가 미끄러져 나왔다.');
      }
    }
    if(due!==waitingFor){waitingFor=due;replyBeat=0;}
    while(due && replyBeat<2){
      const at=due-WORLD.washroom.replyLead[replyBeat];
      if(clock<at)break;
      replyBeat++;
      if(heardWash && clock-at<360){
        tone(replyBeat===1?112:96,level*.83,.15,0,'triangle');
        toast(replyBeat===1?'똑. 문 안쪽에서 작은 손이 눌렸다.':'똑. 아직 쇠붙이 소리가 안 났다.');
      }
    }
    lastKnock=knock;lastScare=scare;lastAnswer=answer;heardWash=true;
  }
  let lastBellCue='',lastTread='',rubberStep;
  function wetFootstep(clock){
    if(!audioCtx?.createBufferSource || audioCtx.state!=='running')return;
    const late=game.day===2;
    const pace=late && RULES.followingPace(game,seat,clock);
    if(pace){
      const cue='pace:'+pace.floor+':'+pace.step;
      if(lastTread!==cue){
        lastTread=cue;
        soundTread(pace.dx,pace.dz,pace.step,.6);
      }
      return;
    }
    const trail=late?RULES.followingSteps(game,camera.floor,clock):RULES.dismissalTrail(game,camera.floor,clock);
    if(!trail || trail.stoppedAt!=null)return;
    const cue=(late?trail.at:game.bell.ringAt)+':'+camera.floor+':'+trail.count;
    if(lastTread===cue)return;
    lastTread=cue;
    const dx=trail.x+trail.side*(13-trail.count)*.53-camera.x;
    const dz=trail.z+trail.side*(trail.count%2?.096:-.096)-camera.z;
    if(trail.beat-(trail.count-1)>(late?.52:.32))return;
    soundTread(dx,dz,trail.count);
  }
  function soundTread(dx,dz,count,level=1){
    const range=Math.hypot(dx,dz);
    if(range>10)return;
    if(!rubberStep){
      const rate=audioCtx.sampleRate;
      rubberStep=audioCtx.createBuffer(1,Math.ceil(.24*rate),rate);
      const samples=rubberStep.getChannelData(0);
      let soft=0,grain=0;
      for(let i=0;i<samples.length;i++){
        const t=i/rate,noise=Math.random()*2-1;
        soft+=.034*(noise-soft);grain+=.34*(noise-grain);
        const heel=Math.min(1,t*200)*Math.exp(-36*t);
        const toe=Math.max(0,Math.min(1,(t-.081)*230))*Math.exp(-25*(t-.081));
        samples[i]=soft*(heel*3.6+toe*1.9)+grain*toe*.38;
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=rubberStep;source.playbackRate.value=count%2?.94:1.06;
    gain.gain.value=level*.49/(1+range*.62);
    const pan=(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,range);
    connectShot(source,gain,.87*pan);source.start();
  }
  let lastLockerCue='', latchClip;
  let ventBreath,breathAt=null,stopBreath;
  function breathSound(clock){
    const e=game?.lockup;
    if(!sound || document.hidden || !game || game.phase!=='active' || panel==='pause' || readingSolo() ||
       !e || e.id!==seat || !own()?.trapped || e.drivenAt!=null || !Number.isFinite(e.firstKnockAt)){
      stopBreath?.();stopBreath=null;return;
    }
    // A single filtered exhale as the face reaches the vent. A late
    // reconnect must not play it over the closing latch.
    const age=clock-e.firstKnockAt;
    if(breathAt===e.firstKnockAt || age<2010 || age>2350 || audioCtx?.state!=='running' ||
       !audioCtx.createBufferSource)return;
    breathAt=e.firstKnockAt;
    if(!ventBreath){
      const rate=audioCtx.sampleRate;
      ventBreath=audioCtx.createBuffer(1,Math.ceil(.98*rate),rate);
      const out=ventBreath.getChannelData(0);
      let rumble=0,hiss=0,wind=0;
      for(let i=0;i<out.length;i++){
        const t=i/rate,air=Math.random()*2-1;
        rumble+=.036*(air-rumble);hiss+=(.24-.16*t)*(air-hiss);
        wind+=.0019*(air-wind);
        const attack=Math.min(1,t*15),end=Math.min(1,(out.length-i)/(.32*rate));
        const pressure=.69+.25*Math.sin(t*12)+Math.min(.22,Math.abs(wind)*6);
        out[i]=(hiss-.7*rumble)*attack*end*end*pressure;
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=ventBreath;gain.gain.value=.26;
    stopBreath=connectShot(source,gain,-.1);source.start();
  }
  function lockerSound(clock){
    const event=game.lockup;
    if(!event){lastLockerCue='';return;}
    const opening=event.freedAt!=null,knock=!opening && event.knockAt!=null;
    const at=event.freedAt??event.knockAt??event.caughtAt;
    if(at==null || !audioCtx?.createBufferSource || audioCtx.state!=='running')return;
    const cue=event.id+':'+at+':'+(opening?'open':knock?'knock':'close');
    if(lastLockerCue===cue || clock<at)return;
    lastLockerCue=cue;
    const dx=WORLD.lockup.x-camera.x,dz=WORLD.lockup.z-camera.z;
    const range=Math.hypot(dx,dz),inside=own().trapped;
    if(clock-at>450 || camera.floor!==WORLD.lockup.floor || range>17)return;
    if(!latchClip){
      const rate=audioCtx.sampleRate;
      latchClip=audioCtx.createBuffer(1,Math.ceil(.38*rate),rate);
      const samples=latchClip.getChannelData(0);
      let soft=0;
      for(let i=0;i<samples.length;i++){
        const t=i/rate,noise=Math.random()*2-1;
        soft+=.15*(noise-soft);
        const thump=soft*2.6*Math.exp(-49*t);
        const tin=(Math.sin(947*t)+.32*Math.sin(2439*t)+.21*Math.sin(3905*t))*Math.exp(-17*t);
        const bolt=t>.052?noise*.42*Math.exp(-79*(t-.052)):0;
        samples[i]=(thump+.38*tin+bolt)*Math.min(1,t*1200);
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=latchClip;source.playbackRate.value=opening?1.57:knock?1:.72;
    gain.gain.value=(knock?.53:.63)/(1+range*.24);
    const pan=(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,range);
    connectShot(source,gain,inside?0:.89*pan);source.start();
  }
  function bellSound(phase,clock){
    const b=game.bell;
    const strike=Math.floor((clock-b.ringAt)/2500);
    const cue=b.ringAt+':'+(phase==='warning'?'warning':strike);
    if(lastBellCue===cue)return;
    lastBellCue=cue;
    if(phase==='warning'){
      tone(81,.036,.09,0,'sawtooth');tone(73,.022,.17,.16,'sawtooth');
      tone(119,.016,1.34,.2,'triangle');
      return;
    }
    // Four strikes of one metal bell. Skip stale attacks after reconnecting.
    if((clock-b.ringAt)%2500>600)return;
    tone(162,.028,.08,0,'triangle');
    tone(428,.039,2.27);tone(433,.024,2.04);tone(1001,.017,1.48);tone(1708,.009,.71);
  }
  let cabinetTime=null,cabinetBeat=-1;
  function cabinetSound(now){
    const at=game.mystery?.cabinetAt;
    if(!Number.isFinite(at)||game.day!==1||game.items.heart)return;
    const age=now-at;
    if(age<0||age>4800)return;
    if(cabinetTime!==at){cabinetTime=at;cabinetBeat=-1;}
    // Cross each event just once. Do not replay older beats on reconnect.
    const due=[154,490,1370,1534,1754,3214,3434];
    while(cabinetBeat+1<due.length && age>=due[cabinetBeat+1]){
      const i=++cabinetBeat;
      if(age-due[i]>170 || WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='infirmary')continue;
      const spot=WORLD.spots.heartCabinet;
      const level=.075/Math.max(1,Math.hypot(camera.x-spot.targetX,camera.z-spot.targetZ)*.68);
      if(i<3){
        tone(i===2?172:385,level*.57,.08,0,'triangle');tone(i===2?724:1250,level*.23,.05,.008);
      }else{
        const amp=i%2?level:level*.65;
        tone(74,amp,.19);tone(106,amp*.42,.105,0,'triangle');
      }
    }
  }
  let shellClip,lastModelFrame=0;
  function modelStep(t){
    const m=game.science,at=m.stepAt??null,prev=modelCell,gap=t-lastModelFrame;
    // Consume the event even outside the room or while muted. On resume
    // the first snapshot is a baseline, never a backlog of footsteps.
    modelCell=at;lastModelFrame=t;
    if(!at || at===prev || prev==='' || gap>1300 || game.day!==1 || !m.due || m.sealed ||
       !sound || document.hidden || panel==='pause' || readingSolo() || netFail ||
       audioCtx?.state!=='running' || !audioCtx.createBufferSource ||
       WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='science')return;
    const clock=gameTime(t);
    if(clock<at || clock-at>300)return;
    if(!shellClip){
      const rate=audioCtx.sampleRate;
      shellClip=audioCtx.createBuffer(1,Math.ceil(.18*rate),rate);
      const samples=shellClip.getChannelData(0);
      // One hollow plastic impact, followed by a lighter joint rattle.
      for(const [delay,level,pitch] of [[0,1,1],[.034,.46,1.27],[.059,.2,.92]]){
        for(let i=Math.ceil(delay*rate);i<samples.length;i++){
          const u=i/rate-delay,w=u*pitch*2*Math.PI;
          samples[i]+=level*((Math.random()-.5)*Math.exp(-370*u)+
            .28*Math.sin(w*327)*Math.exp(-49*u)+.21*Math.sin(w*874)*Math.exp(-83*u)+
            .12*Math.sin(w*1832)*Math.exp(-121*u));
        }
      }
    }
    const dx=m.x-camera.x,dz=m.z-camera.z,d=Math.hypot(dx,dz);
    const threat=Math.min(1,Math.max(0,1-(m.due-clock)/4000))*Math.max(0,1-d/4);
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=shellClip;source.playbackRate.value=1-.19*threat;
    gain.gain.value=(.31+.28*threat)/(1+.54*d);
    connectShot(source,gain,.9*(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(.5,d));
    source.start();
  }
  const windowKnock='톡, 톡. 등 뒤에서 복도 쪽 유리창을 두드린다.';
  let heardPane=null;
  function paneSound(t){
    const at=game.mystery.paneAt;
    if(at==null || game.day!==1){heardPane=null;return;}
    if(heardPane===at)return;
    if($('toast').textContent===windowKnock){clearTimeout(toastTimer);$('toast').textContent='';}
    const age=gameTime(t)-at;
    if(age<940)return;
    heardPane=at;
    if(age>1160 || panel || WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='class1a')return;
    tone(113,.076,.23,0,'triangle');tone(474,.041,.078);tone(917,.021,.096,.009);
  }
  let chalkNoise,eraserNoise,lastRub=-Infinity;
  function boardSound(now){
    if(!sound || document.hidden || game.day!==2 || camera.floor!==2 || game.mystery.chalkAt==null || panel || netFail ||
       audioCtx?.state!=='running' || !audioCtx.createBufferSource ||
       WORLD.roomAt(2,camera.x,camera.z)?.id!=='music')return;
    const {age,contact}=boardClock(game.mystery,now),felt=contact==='felt';
    if(!contact || (now>=lastRub && now-lastRub<(felt?154:102)))return;
    lastRub=now;
    // Short, high-passed grains of chalk. The eraser uses the softer
    // low-frequency component of the same rubbing noise.
    if(!chalkNoise){
      const rate=audioCtx.sampleRate;
      chalkNoise=audioCtx.createBuffer(1,Math.ceil(.094*rate),rate);
      eraserNoise=audioCtx.createBuffer(1,Math.ceil(.17*rate),rate);
      const dry=chalkNoise.getChannelData(0),soft=eraserNoise.getChannelData(0);
      let low=0,fast=0;
      for(let i=0;i<soft.length;i++){
        const n=Math.random()-.5;
        low+=.089*(n-low);fast+=.55*(n-fast);
        soft[i]=low*Math.sin(Math.PI*i/soft.length);
        if(i<dry.length)dry[i]=(fast-low)*Math.sin(Math.PI*i/dry.length);
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=felt?eraserNoise:chalkNoise;
    source.playbackRate.value=.91+.17*Math.sin(age*.025);
    const dx=WORLD.spots.chalkCode.targetX-camera.x,dz=WORLD.spots.chalkCode.targetZ-camera.z;
    gain.gain.value=(felt?.41:.138)*(.83+.17*Math.sin(age*.019))/(1+.44*Math.hypot(dx,dz));
    connectShot(source,gain,(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))*.49);
    source.start();
  }
  function ambient(t) {
    if(stopBreath || game?.lockup?.firstKnockAt!=null)breathSound(game?gameTime(t):0);
    if(shroud)return;
    if (!game || game.phase!=='active') {themeTrack?.silence();pianoTrack?.leave();return;}
    modelStep(t);paneSound(t);
    if(panel!=='pause' && !readingSolo() && !document.hidden)washroomSound(t);
    if (!sound || panel==='pause' || readingSolo() || document.hidden) {themeTrack?.silence();pianoTrack?.silence();return;}
    boardSound(gameTime(t));
    const height=(camera.floor-1)*WORLD.floorHeight+WORLD.relativeHeight(camera.floor,camera.x,camera.z);
    const transmission=Math.min(1,Math.max(0,height/WORLD.floorHeight));
    const dx=WORLD.spots.piano.targetX-camera.x,dz=WORLD.spots.piano.targetZ-camera.z;
    const distance=Math.hypot(dx,dz);
    const clock=session?game.tickAt:soloClock,phase=RULES.bellPhase(game,clock);
    lockerSound(clock);
    if(game.day===2 && game.afterSteps && !own().trapped)wetFootstep(clock);
    if(game.mystery?.cabinetAt!=null)cabinetSound(gameTime(t));
    if(phase==='warning'||phase==='ring'){
      themeTrack?.silence();bellSound(phase,clock);
      if(phase==='ring')wetFootstep(clock);
    }else themeTrack?.update(game.day,game.music,distance,transmission,Boolean(game.book));
    if(game.day!==2 || transmission<=0 || (!game.book && !game.music.startedAt) || game.music.sealed){pianoTrack?.leave();return;}
    if (!pianoTrack || audioCtx.state!=='running') return;
    const inside=WORLD.roomAt(2,camera.x,camera.z)?.id==='music';
    const direction=(-dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/Math.max(1,distance);
    pianoTrack.update(game.music,session ? game.tickAt : soloClock,t,inside,distance,.68*direction,transmission);
  }
  function setPanel(name) {
    // An automatic lookup may finish inside the lobby. Closing it, choosing
    // solo or looking at the map must never pull the player into a late room.
    if(name!=='party')reconnecting=null;
    if(panel==='journal')clearGlassPage();
    invalidateScene();
    if(threadCues.length)stopThreadSound();
    if(remoteChain.length && ['home','pause','end','shroud','departure'].includes(name))cancelChain();
    if(name!=='shroud')shroud=null;
    if(panel==='pause' || name==='pause' || readingSolo() || readingSolo(name))lastTime=0;
    keys.clear();resetPad();drag=null; panel=name;
    if(name!=='inspect')study=null;
    if(mixer){
      pending=pending.filter(a=>!a.startsWith('pa:'));
      mixer=null;
    }
    if(deck){stopTape();deck=null;}
    if(tagStudy){
      pending=pending.filter(a=>!a.startsWith('tag:'));
      tagStudy=null;
    }
    if(name!=='piano')instrument=null;
    if(name!=='roll')calling=null;
    if(wiping && name!=='glass'){
      pending=pending.filter(a=>!a.startsWith('wipe:'));
      wiping=null;
    }
    const cinematic=!!departure||!!shroud;
    if(name==='pause'||name==='home'||name==='end'||cinematic||readingSolo()){pianoTrack?.silence();themeTrack?.silence();washroomTrack?.silence();heardWash=false;}
    if(name && document.pointerLockElement === canvas) document.exitPointerLock();
    $('home').hidden = name!=='home'; $('hud').hidden = !game || name==='home' || cinematic;
    $('pause').hidden = !game || cinematic; $('overlay').hidden = !name || name==='home';
    $('hud').inert=!$('overlay').hidden;
    $('readingBell').hidden=true;
    if(!$('overlay').hidden){dlg.className='';dlg.focus({preventScroll:true});}
  }
  function modal(name,title,body,cls='',actions='') {
    setPanel(name);dlg.className=cls;
    dlg.innerHTML='<div class="dialogHead"><h2 id="modalTitle">'+escapeHtml(title)+'</h2>'+actions+'<button class="close" aria-label="닫기" data-do="close">×</button></div><div class="dialogBody">'+body+'</div>';
    dlg.setAttribute('aria-labelledby','modalTitle');
  }
  function lockMouse() {
    if (!matchMedia('(pointer:fine)').matches || !isPlaying()) return;
    try {const req=canvas.requestPointerLock?.();req?.catch(()=>{});} catch {}
  }
  function closePanel(lock=true) {
    if(panel==='end'){home();return;}
    if(panel==='party' && game?.phase==='waiting'){home();return;}
    if(!game){setPanel('home');return;}
    if(game.phase==='won'||game.phase==='lost'){ending();return;}
    const tapBack=panel==='inspect' && inspected==='deskMemo' && game.day===1 &&
      game.mystery.deskRead && game.mystery.paneAt==null;
    setPanel('');canvas.focus({preventScroll:true});if(lock)lockMouse();
    if(tapBack){
      toast(windowKnock);
      for(const delay of [0,.295]){
        tone(273,.043,.115,delay,'triangle');tone(841,.016,.066,delay+.005);
      }
    }
    hud(true);
  }
  // Use game time as the save epoch. A piano or bell never advances offline.
  const slot='old-school-solo-v1';
  let previousSave=null,lastSaveAt=0,saveStatus='',replaceTarget=null;
  function readSlot(){
    try{
      const raw=localStorage.getItem(slot);
      if(!raw)return null;
      const s=JSON.parse(raw),p=s.players.p1,m=s.music,w=s.washroom;
      if(s.mode!=='solo'||s.phase!=='active'||s.practice||![1,2].includes(s.day)
        ||s.players.p2||p.id!=='p1'||![1,2].includes(p.floor)
        ||![s.tickAt,p.x,p.z,p.pitch,p.yaw,p.warp,p.movedAt,s.science.x,s.science.z].every(Number.isFinite)
        ||!s.items||!s.lights||!Array.isArray(s.log)||!Array.isArray(s.mystery.chalkNotes)
        ||!['taps','plugs','waterAt','volumes','stalls','stallUntil'].every(key=>Array.isArray(w[key])&&w[key].length===2)
        ||!WORLD.canStand(p.floor,p.x,p.z,.23,w,s.tickAt,s.science)
        ||!(s.book==='p1'||s.book===null&&s.bookDrop&&WORLD.roomAt(s.bookDrop.floor,s.bookDrop.x,s.bookDrop.z))
        ||!WORLD.spots[s.mystery.ragSpot])return null;
      // Never resume inside a partial encounter that cannot be advanced.
      if(s.bell&&(!s.bell.feet||!Number.isFinite(s.bell.endAt)||!Number.isFinite(s.bell.ringAt)))return null;
      const fit=s.mystery.sealFit;
      if(fit!=null && (s.day!==2 || !s.mystery.sealLeft || !s.mystery.sealRight || m.sealed ||
        !Number.isInteger(fit.dy) || Math.abs(fit.dy)>3 || typeof fit.turned!=='boolean' ||
        (!fit.turned && !fit.dy) || !Number.isSafeInteger(fit.revision) || fit.revision<0))return null;
      if(m.pattern.length!==(s.day===1?0:3)||!m.pattern.every(n=>RULES.pitches.includes(n))
        ||!Number.isInteger(m.round)||m.round<0||m.round>4
        ||m.startedAt&&!m.sealed&&(!m.round||!Number.isFinite(m.due)||!m.due
          ||!['musicDoor','musicRearDoor'].includes(m.door)||m.progress<3&&!m.shadow))return null;
      if(!s.mystery.roll)s.mystery.roll=MYSTERY.newRoll();
      const r=s.mystery.roll;
      if(!/^[가-힣]{3}$/.test(r.pupil)||!Array.isArray(r.letters)||r.letters.length!==3||
        !r.letters.every((v,i)=>v===''||v===r.pupil[i]))return null;
      RULES.context(s,p.id);RULES.journalPages(s,p.id);
      return {raw,s};
    }catch{return null;}
  }
  function showSlot(){
    const saved=readSlot()?.s;
    $('continueSolo').hidden=!saved;
    setText($('solo'),saved?'새로 시작':'혼자 탐사');
    if(saved){
      const p=saved.players.p1;
      setText($('savePlace'),saved.day+'일차 · '+WORLD.roomAt(p.floor,p.x,p.z).name);
    }
  }
  function checkpoint(force=false){
    if(session||!game||game.mode!=='solo'||game.practice)return;
    if(!force && soloClock-lastSaveAt<6000)return;
    lastSaveAt=soloClock;
    try{
      if(localStorage.getItem(slot)!==previousSave){
        saveStatus='다른 탭에서 저장한 기록을 보호하려고 자동 저장을 멈췄습니다.';return;
      }
      if(game.phase==='won'){
        localStorage.removeItem(slot);previousSave=null;return;
      }
      if(game.phase!=='active')return;
      const raw=JSON.stringify(game);
      if(previousSave!==raw)localStorage.setItem(slot,raw);
      previousSave=raw;saveStatus='이 브라우저에 진행 상황을 저장했습니다.';
    }catch{saveStatus='브라우저에서 저장할 수 없습니다. 창을 닫으면 진행 상황이 사라집니다.';}
  }
  function flushSolo(){
    if(session||game?.mode!=='solo'||game.practice||game.phase!=='active')return;
    // A light toggle, turn or step can fall between 100 ms simulation updates.
    command();
    checkpoint(true);
  }
  function continueSolo(){
    const record=readSlot();
    if(!record){showSlot();toast('저장된 탐사를 열 수 없습니다.');return;}
    home();wakeAudio();previousSave=record.raw;game=record.s;
    soloClock=lastSaveAt=game.tickAt;lastTime=0;
    copyPose(own());setPanel('');lockMouse();hud(true);
    toast(own().trapped?captureHint():game.day+'일차 · 수첩을 덮었던 자리로 돌아왔다.');
  }
  function home() {
    departure=null;
    if(session){
      post('leave',{...session}).catch(()=>{});
      forgetRoom();
    }
    generation++;session=null;syncing=false;pending=[];retryPacket=null;seq=0;peerAway=false;netFail=0;game=null;seat='p1';camera={...WORLD.title};pianoTrack?.leave();
    clearTimeout(dayTimer);$('dayNotice').hidden=true;themeTrack?.reset();modelCell='';nextDrip=0;
    setPanel('home');$('toast').textContent='';sceneSize();showSlot();
  }
  function copyPose(p) {
    for(const k of ['x','z','yaw','pitch','floor','lamp','warp']) if(p[k]!==undefined) camera[k]=p[k];
    camera.pitch ??= 0;camera.lamp ??= true;camera.eyeHeight=1.59;
    if(p.trapped){camera.yaw=0;camera.pitch=.035;}
  }
  function lockupCamera(){
    // Only the view enters the cabinet. The authoritative pose stays on walkable ground.
    const cell=WORLD.lockup;
    // Let a slight upward glance clear a louvre instead of permanently hiding the other face.
    const peek=Math.max(-.028,Math.min(.036,(camera.pitch-.035)*.34));
    const portrait=Math.max(0,Math.min(1,(innerHeight/innerWidth-1.35)*1.32));
    const lean=portrait*Math.min(1,Math.max(0,(-camera.pitch-.23)*3.7));
    return {...camera,locked:true,x:cell.x,z:cell.z-cell.depth-.081*lean,floor:cell.floor,eyeHeight:cell.eye+peek};
  }
  function showDay(){
    clearTimeout(dayTimer);
    const notice=$('dayNotice');
    $('dayLead').textContent=game.day===1?'구교사 야간 탐사':'첫 번째 봉인 완료';
    $('dayTitle').textContent=game.day+'일차';
    notice.hidden=false;
    dayTimer=setTimeout(()=>{notice.hidden=true;},3600);
  }
  function enterSecondDay(liveSeal){
    pending=[];modelCell='';lastPeers={};heardWash=false;
    washroomTrack?.silence();
    copyPose(own());
    clearTimeout(toastTimer);$('toast').textContent='';
    if(game.phase!=='active'){ending();return;}
    // The new day is already saved. Keep syncing the entrance pose while the
    // renderer briefly looks back at the covered model in the science room.
    if(liveSeal && game.day===2 && game.science.sealed && !game.practice && panel!=='pause' &&
        !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      shroud={elapsed:0,last:null};
      clearTimeout(dayTimer);$('dayNotice').hidden=true;
      setPanel('shroud');dlg.className='departure shroud';
      dlg.innerHTML='<span id="modalTitle">과학실 봉인</span><p id="shroudCaption" role="status">흰 천 아래에서 심장이 마지막으로 뛰었다.</p><button data-do="skipShroud" aria-keyshortcuts="Space E Escape">건너뛰기 <span aria-hidden="true">›</span></button>';
      dlg.setAttribute('aria-labelledby','modalTitle');
      return;
    }
    showSecondDay();
  }
  function showSecondDay(){
    if(panel==='pause')pause();else setPanel('');
    showDay();
    hud(true);
  }
  function startSolo(practice=false) {
    home();wakeAudio();soloClock=Date.now();
    game=practice?RULES.createMusicPractice(soloClock):RULES.create('solo',soloClock);
    lastTime=0;lastSaveAt=soloClock;
    if(!practice){
      try{previousSave=localStorage.getItem(slot);}catch{previousSave=null;}
      checkpoint(true);
    }
    copyPose(own());setPanel('');lockMouse();hud(true);
    if(!practice)showDay();
    const touch=matchMedia('(pointer:coarse)').matches;
    toast(practice?(touch?'수첩을 읽고 문고리에 시선을 맞춰 조사하세요.':'N으로 수첩을 읽으세요. 문고리를 바라보고 E를 누르면 의식이 시작됩니다.'):
      touch?'왼손으로 방향키를 밀고 오른손으로 화면을 돌려 보세요.':'WASD 이동 · 마우스로 둘러보기 · 시선을 맞추고 E로 조사');
  }
  function ending() {
    if(panel==='end'||departure)return;
    // Victory is already authoritative and the solo slot is cleared. Only
    // the local camera is on a separate clock, including on a late co-op join.
    if(game.phase==='won' && !game.practice){
      departure={elapsed:0,last:null};
      clearTimeout(toastTimer);$('toast').textContent='';
      clearTimeout(dayTimer);$('dayNotice').hidden=true;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        setPanel('departure');dlg.className='departure';
        dlg.innerHTML='<span id="modalTitle">구교사를 나서는 길</span><button data-do="skipDeparture" aria-keyshortcuts="Space E Escape">건너뛰기 <span aria-hidden="true">›</span></button>';
        dlg.setAttribute('aria-labelledby','modalTitle');
        return;
      }
    }
    showConclusion();
  }
  function showConclusion(){
    if(departure){departure.elapsed=departureDuration;departure.last=null;}
    const won=game.phase==='won';
    const returned=game.mystery.roll?.released;
    const title=won?(game.practice?'음악실 봉인 연습 완료':returned?'마지막 출석 · 13번':'둘째 밤, 현관문이 열렸다'):'복도에 발소리가 멎었다';
    const outcome=game.practice?'피아노 뚜껑에 부적이 붙고 마지막 울림이 멎었습니다.':returned?
      '젖은 실내화 자국이 한발 먼저 운동장으로 향했다. 교문 앞에서 아이가 인사를 했다. 「내일 또 봐.」 다음 날, 13번의 결석 표시가 지워져 있었다.':
      '운동장 쪽에서 다가오던 발자국이 딱 열세 걸음 만에 발끝에서 멎었다. 수첩 맨 뒷장에 작은 글씨가 번졌다. 「1-B 창가, 내 출석은 누가 불러 줘?」';
    modal('end',title,'<p>'+(won?outcome:'구조할 동료가 남아 있지 않습니다. 새 탐사를 시작할 수 있습니다.')+'</p><div class="row"><button class="primary" data-do="home">제목 화면으로</button></div>',departure?'departureEnd':'');
    tone(won?392:98,.07,.8);
  }
  const roomSlot='old-school-session';
  function savedRoom(){
    if(location.protocol==='file:' || document.documentElement?.dataset?.solo!==undefined)return null;
    try{
      const seat=JSON.parse(sessionStorage.getItem(roomSlot));
      if(seat && ['p1','p2'].includes(seat.seat) && typeof seat.token==='string' && seat.token &&
         typeof seat.code==='string' && seat.code)return seat;
    }catch{}
    return null;
  }
  function forgetRoom(){
    try{sessionStorage.removeItem(roomSlot);}catch{}
  }
  const closedRoom=e=>[403,404,410].includes(e.status);
  function party(error='',retry=false) {
    clearTimeout(toastTimer);$('toast').textContent='';
    const localFile=location.protocol==='file:';
    if(session && game?.phase==='waiting') {
      modal('party','동료 기다리는 중','<p>같은 서버에 접속한 친구에게 이 방 코드를 알려주세요.</p><strong class="roomCode">'+escapeHtml(session.code)+'</strong><div class="row"><button data-do="copy">코드 복사</button><button data-do="home">나가기</button></div>');return;
    }
    const errorText=error?'<p class="errorText" role="alert">'+escapeHtml(error)+'</p>':'';
    const saved=reconnecting||savedRoom();
    const previous=saved?'<section class="previousRoom"><div>이전 방 <b>'+escapeHtml(saved.code)+'</b></div>'+
      '<button type="button" class="primary" data-do="reconnect"'+(reconnecting?' disabled>연결 중…':'>다시 연결')+'</button>'+
      (retry?errorText:'')+'</section>':'';
    const body=localFile?'<p>2인 협동은 서버 주소에서 열 수 있어요. 제공된 서버 ZIP을 풀고 <code>node server.cjs</code>를 실행한 뒤 표시된 주소로 접속하세요.</p><button class="primary" data-do="solo">혼자 탐사</button>':
      '<p>한 사람이 방을 만들고 친구가 같은 주소에서 코드로 참가합니다.</p>'+
      '<button data-do="create" class="'+(saved?'secondary':'primary')+'">방 만들기</button><hr class="divider">'+
      '<label for="code">친구의 방 코드</label><form id="joinForm" class="row"><input id="code" required maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>참가</button></form>';
    modal('party','2인 협동',previous+body+(retry&&saved?'':errorText));
    if(reconnecting)dlg.querySelectorAll('form button,input,[data-do="create"]').forEach(b=>b.disabled=true);
  }
  async function post(path,body) {
    const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(9000)});
    const data=await response.json().catch(()=>({error:'게임 서버 주소에서 다시 열어주세요.'}));
    if(!response.ok || data.error){const error=new Error(data.error||'서버 연결에 실패했습니다.');error.status=response.status;throw error;}return data;
  }
  async function enterRoom(join) {
    if(pendingLookup||reconnecting)return;
    const epoch=generation,code=($('code')?.value||'').trim().toUpperCase();
    // The seat is already occupied. Joining it again would give a full-room error.
    if(join && code && savedRoom()?.code.toUpperCase()===code)return resumeRoom();
    pendingLookup=true;
    dlg.querySelectorAll('form button,[data-do="create"],[data-do="reconnect"]').forEach(b=>b.disabled=true);
    try{
      wakeAudio();const result=await post(join?'join':'create',join?{code}:{});
      if(epoch!==generation||panel!=='party')return;
      session={code:result.code,token:result.token};seat=result.id;game=result.state;peerAway=Boolean(result.peerAway);copyPose(own());
      try{sessionStorage.setItem(roomSlot,JSON.stringify({...session,seat}));}catch{}
      if(game.phase==='waiting')party();else{setPanel('');hud(true);showDay();toast('동료와 연결되었습니다. 화면을 클릭해 탐사를 시작하세요.');}
    }catch(e){if(epoch===generation&&panel==='party')party(e.message);}
    finally{pendingLookup=false;}
  }
  let netFail=0;
  let clockTick=null,clockSample=0;
  function gameTime(t){
    if(!session)return soloClock;
    if(clockTick!==game.tickAt){clockTick=game.tickAt;clockSample=t;}
    return clockTick+Math.max(0,Math.min(t-clockSample,250));
  }
  function inputPacket(){
    const packet={...session,pose:pose(),action:'',seq:++seq};
    // E may have been pressed while the previous poll was in flight. Keep
    // sending the live pose, but never redirect the press to a new object.
    while(pending.length){
      const input=pending.shift();
      if(!input.startsWith('use:')){packet.action=input;break;}
      const target=input.slice(4);
      if(RULES.context(game,seat,packet.pose).target!==target)continue;
      packet.action='use';packet.target=target;break;
    }
    if(calling && !calling.outcome)packet.pose.rollMarks=calling.spoken.length;
    return packet;
  }
  async function sync() {
    if(!session||syncing)return;
    const epoch=generation;syncing=true;
    const packet=retryPacket||inputPacket();
    retryPacket=packet;
    try{
      const result=await post('sync',packet);if(epoch!==generation)return;
      retryPacket=null;peerAway=Boolean(result.peerAway);
      const previous=game,wasTrapped=own().trapped,wasConnected=netFail===0;
      game=result.state;netFail=0;
      const teleported=result.teleport||own().warp!==camera.warp;
      const continuous=wasConnected && game.tickAt-previous.tickAt<2000;
      if(teleported){copyPose(own());pending=[];}
      if(teleported || !continuous){washroomTrack?.silence();heardWash=false;cancelChain();}
      if(previous.day!==game.day){
        enterSecondDay(previous.day===1 && previous.phase==='active' && continuous);
        return;
      }
      let lightNotice='';
      if(previous.phase==='active' && game.phase==='active' && !teleported && continuous){
        const room=WORLD.roomAt(camera.floor,camera.x,camera.z);
        lightNotice=roomSwitchChange(room,previous.lights?.[room?.id]);
        hearLatch(previous.eastLatch,previous.mystery.roll?.eastEchoAt);
      }
      if(previous.phase==='waiting' && game.phase==='active'){setPanel('');showDay();toast('동료가 도착했습니다. 화면을 클릭해 탐사를 시작하세요.');}
      if(wasTrapped!==own().trapped){setPanel('');toast(own().trapped?captureHint():releaseHint());}
      else if(wiping)refreshGlass(packet.action);
      else if(calling)refreshCall(packet.action,teleported);
      else if(mixer)refreshMixer(packet.action,teleported);
      else if(panel==='piano' && previous.mystery.pa?.usedAt==null && game.mystery.pa?.usedAt!=null)fuseClick();
      else if(result.examined && !panel)inspect(result);
      else if(panel==='inspect' && inspected==='looseThread' && (teleported || !MYSTERY.threadVisible(game,own())))closePanel(false);
      else if((deck||tagStudy||panel==='inspect' && ['rollBook','hallClock'].includes(inspected)) && teleported)closePanel(false);
      else if(panel==='inspect' && inspected==='hallClock' && !camera.lamp && !game.lights.entrance)closePanel(false);
      else if(deck && packet.action.startsWith('tape:'))refreshTape(result.notice);
      else if(result.notice && !(packet.action.startsWith('slip:') && panel && result.notice.startsWith('배치도')) &&
        !packet.action.startsWith('align:') && !(study?.fitting && packet.action.startsWith('fit:')) &&
        !(panel==='sealing' && packet.action.startsWith('seal:') && !game.music.sealed))toast(result.notice);
      else if(game.lastEvent!==previous.lastEvent && game.log[0])toast(game.log[0]);
      else if(lightNotice)toast(lightNotice);
      if((panel==='piano'||panel==='sealing') && (game.music.sealed || !game.music.startedAt || teleported))closePanel(false);
      if(panel==='piano')pianoStatus();
      if(deck)refreshTape();
      if(tagStudy)refreshTag();
      if(panel==='inspect' && study?.fitting){
        if(teleported && !game.science.installed)closePanel(false);
        else updateFit(packet.action.startsWith('fit:')?result:null);
      }else if(panel==='inspect' && study && inspected.startsWith('seal')){
        refreshScraps(packet.action.startsWith('align:'));
      }else if(panel==='inspect' && study){
        const item=inspected==='stallKey'?MYSTERY.keyRecord(game):
          inspected==='wetTrace'?MYSTERY.traceRecord(game):
          inspected==='loanCard' && game.mystery.cabinetOpen && game.items.heart?MYSTERY.loanCard(game):
          inspected==='rollShoes' && !game.mystery.roll.released?MYSTERY.shoeRecord(game):
          MYSTERY.evidence(game,seat).find(f=>f.key===inspected);
        if(!item)journal();
        else if(inspected==='rollShoes')updateSoles();
        else if(inspected==='stallKey')keyText(item);
        else if(inspected==='wetTrace')traceText(item);
        else if(inspected==='heart')heartText();
        else {
          if(inspected==='loanCard')setText($('itemNote'),item.note);
          setText($('itemLead'),item.lead);
        }
      }
      if(panel==='journal')journalText();
      if(panel==='map' || panel==='inspect' && inspected==='loanCard')refreshSlips();
      if(panel==='map')refreshPlanLatch();
      if(!panel && !teleported && previous.day===1 && !previous.items.heart && game.items.heart && !result.examined)
        toast('동료가 심장을 찾았다. 배치도(M)에 공구 쪽지 두 장이 끼워졌다.');
      if(game.phase==='won'||game.phase==='lost')ending();hud(true);
    }catch(e){if(epoch===generation && closedRoom(e)){home();party('방이 닫혔습니다. 새 방에서 다시 만날 수 있습니다.');}
      else if(epoch===generation && (!netFail++||packet.action))toast(e.message||'서버 응답을 기다리고 있습니다.');}
    finally{
      if(epoch===generation){
        syncing=false;
        // Send a queued press promptly. Failed packets retain their exact
        // sequence, pose and target for the next ordinary retry.
        if(!retryPacket && game?.phase==='active' && pending[0]?.startsWith('use:'))sync();
      }
    }
  }
  function pose(){return {x:camera.x,z:camera.z,floor:camera.floor,yaw:camera.yaw,pitch:camera.pitch,lamp:camera.lamp,warp:camera.warp||0,fitting:Boolean(study?.fitting)};}
  function reflectedPose(view){
    const p=own();
    if(game?.phase!=='active'||!p||p.trapped||p.away||instrument||panel==='inspect')return null;
    const body={...pose(),id:seat};
    if(wiping||calling){
      // The inspection camera moves, the player's feet do not. Face its
      // virtual image behind the pane without changing puzzle or network aim.
      const paneX=wiping?WORLD.washroom.mirror.x:WORLD.spots.rollMirror.targetX;
      const dx=2*paneX-view.x-body.x,dz=view.z-body.z;
      body.yaw=Math.atan2(dx,dz);
      body.pitch=Math.atan2(view.eyeHeight-1.59,Math.hypot(dx,dz));
    }
    return body;
  }
  function captureHint(){
    return (own().caughtByBell?'발소리를 들켰다. ':'')+'2-B 폐교실 분실물 사물함에 갇혔다. '+RULES.lockerThought(game);
  }
  function releaseHint(){
    return (session?'동료가 문을 열었다.':'잠금쇠가 열렸다.')+
      (!game.book && game.bookDrop && !game.bookDrop.id?' 수첩을 떨어뜨렸다. N으로 위치를 확인하자.':'');
  }
  function command(action='',target) {
    if(!game || game.phase!=='active')return;
    if(session){
      if(action && pending.length<10)pending.push(action==='use'?'use:'+target:action);
      sync();return;
    }
    const switchRoom=action==='use'?WORLD.roomAt(camera.floor,camera.x,camera.z):null;
    const previousLight=game.lights?.[switchRoom?.id],previousDay=game.day,before=own().trapped;
    const hadSurname=game.mystery?.roll?.letters[0];
    const oldLatch=game.eastLatch,oldFuse=game.mystery.pa?.usedAt;
    const result=RULES.step(game,seat,pose(),action,soloClock);
    if(game.eastLatch!==oldLatch)hearLatch(oldLatch);
    checkpoint(Boolean(action||result.teleport));
    if(previousDay!==game.day){enterSecondDay(previousDay===1 && action==='use');return;}
    if(switchRoom && !result?.teleport && game.phase==='active')roomSwitchChange(switchRoom,previousLight);
    if(result?.teleport||own().floor!==camera.floor||own().warp!==camera.warp)copyPose(own());
    if(before!==own().trapped && own().trapped){setPanel('');toast([result.notice,captureHint()].filter(Boolean).join(' '));}
    else if(before && !own().trapped)toast(releaseHint());
    else if(wiping)refreshGlass(action);
    else if(calling)refreshCall(action,result.teleport);
    else if(mixer && action.startsWith('pa:'))refreshMixer(action,result.teleport);
    else if(panel==='piano' && oldFuse==null && game.mystery.pa?.usedAt!=null)fuseClick();
    else if(study?.fitting && action.startsWith('fit:'))updateFit(result);
    else if(study?.scraps && action.startsWith('align:'))refreshScraps(true);
    else if(deck && action.startsWith('tape:'))refreshTape(result.notice);
    else if(tagStudy && action.startsWith('tag:'))refreshTag();
    else if(result.examined && !panel)inspect(result,!hadSurname);
    else if(result?.notice && !action.startsWith('slip:') && !(panel==='sealing' && action.startsWith('seal:') && !game.music.sealed))toast(result.notice);
    if(game.phase==='won'||game.phase==='lost')ending();hud(true);
  }
  function interact(){
    if(!isPlaying())return;
    wakeAudio();const c=RULES.context(game,seat,pose());
    if(!c.target)return;
    if(c.kind==='fitting'){openFit();return;}
    if(c.kind==='wipe'){openGlass();return;}
    if(c.kind==='roll'){rollDialog();return;}
    if(c.target==='piano' && game.music.progress===3 && game.mystery.sealFit){
      showStudy(MYSTERY.sealRecord(game),'piano');return;
    }
    if(c.kind==='seal'){openLid();return;}
    if(c.kind==='piano' && !game.music.sealed){
      command('use',c.target);
      if(isPlaying()&&!own().trapped&&game.music.startedAt)piano();
      return;
    }
    command(own().trapped?'knock':'use',c.target);
  }
  function openGlass(demo=false){
    const pane=WORLD.washroom.mirror;
    const hit=camera.z+(pane.x-camera.x)/Math.tan(camera.yaw);
    wiping={z:pane.z+(hit>pane.z?.5:-.5)*pane.half,pending:0,start:null,demo};
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('glass','김 서린 거울',
      '<span id="glassLine" aria-live="polite"></span><button id="sweepGlass" data-do="sweepGlass"></button>',demo?'glassVisit glassKnock':'glassVisit');
    refreshGlass();
  }
  function refreshGlass(action=''){
    if(action.startsWith('wipe:'))wiping.pending&=~(1<<Number(action[5]));
    if(!MYSTERY.mirrorVisible(game,pose())){
      closePanel(false);
      toast(!game.washroom.taps.some(Boolean)?'물소리가 끊기고 김이 걷혔다.':'불빛에 글씨가 묻혔다. 손전등만 남겨 보자.');
      return;
    }
    const m=game.mystery,found=m.mirrorNote;
    if(wiping.demo){
      const beat=MYSTERY.mirrorBeat(game,session?game.tickAt:soloClock);
      const line=!beat?(m.deskRead?'손이 사라졌다. 거울 속 문틈에만 빛이 닿지 않는다.':'김이 걷힌 자리에 「1-A 청소 당번」이라고 적혀 있다.'):
        beat.replies===2?'두 번째 손자국. 대답이 끝나도 손은 움직이지 않는다.':
        beat.replies===1?'똑. 유리 안쪽에서 작은 손자국이 답했다.':
        ['거울 틈을 잡은 손. 내 손은 아직 아래에 있다.','똑.','똑, 똑.','똑, 똑, 똑. 손가락이 멎었다.'][beat.knocks];
      setText($('modalTitle'),'03번 칸 · 문 아래');
      setText($('glassLine'),line);
      setText($('sweepGlass'),'물러서기　E');
      return;
    }
    const line=found?(m.chalkNotes.length?'세 음이 모였다. 피아노 앞에서 수첩을 펼치자.':'글씨 옆에 작은 칠판이 그려져 있다. 앞의 두 음은 거기에 있을까?'):
      game.washroom.cleared?'아직 흐린 곳이 있다. 남은 자국도 닦아 보자.':'붉은 자국을 따라 유리를 좌우로 문지르세요.';
    setText($('modalTitle'),found?'셋째 음 「'+found+'」을 기록했다':'김 서린 거울');
    setText($('glassLine'),line);
    setText($('sweepGlass'),found?'조사 마치기　E':'소매로 닦기　E');
  }
  // Use the same perspective for pointer contact and the close-up. The player
  // remains at the basin, including the pose sent to the co-op server.
  function glassCamera(){
    const pane=WORLD.washroom.mirror,d=Math.max(.84,.81*pane.half*innerHeight/innerWidth);
    return {...camera,glassPose:pose(),x:pane.x+d,z:wiping.z,yaw:-Math.PI/2,pitch:0,
      eyeHeight:(pane.high+pane.low)/2-.085,swipeX:wiping.u,swipeY:wiping.v};
  }
  function wipeAt(u,v){
    if(!wiping||wiping.demo||game.mystery.mirrorNote)return;
    wiping.u=u;wiping.v=v;
    if(u<.045||u>.955||v<.26||v>.74){wiping.last=null;return;}
    const next=Math.max(0,Math.min(4,Math.floor((u-.10)/.16)));
    const first=wiping.last??next,dir=next<first?-1:1;
    wiping.last=next;
    // Fill gaps between successive hits, including a fast swipe on a slow GPU.
    for(let i=first;wiping && i!==next+dir;i+=dir){
      if((game.washroom.cleared|wiping.pending)&(1<<i))continue;
      if(session && pending.length>=10)break;
      wiping.pending|=1<<i;
      command('wipe:'+i);
    }
  }
  function touchGlass(e){
    const pane=WORLD.washroom.mirror,c=glassCamera(),ppm=.74*innerHeight/(c.x-pane.x);
    wipeAt(.5+(e.clientX-innerWidth/2)/(ppm*pane.half),
      (pane.high-c.eyeHeight+(e.clientY-innerHeight/2)/ppm)/(pane.high-pane.low));
  }
  function endStroke(){
    if(wiping){wiping.last=null;wiping.u=wiping.v=undefined;wiping.start=null;}
  }
  function sweepGlass(){
    if(!wiping)return;
    if(wiping.demo || game.mystery.mirrorNote){closePanel();return;}
    if(wiping.start!=null)return;
    drag=null;endStroke();wiping.start=performance.now();wipeAt(.16,.5);
  }
  function advanceSweep(t){
    if(wiping?.start==null)return;
    const q=Math.max(0,Math.min(1,(t-wiping.start)/1400));
    wipeAt(.16+q*.68,.5+.055*Math.sin(7*q));
    if(q===1||game.mystery.mirrorNote)endStroke();
  }
  let inspected='',tapeHiss,study=null,deck=null,tagStudy=null,inspectedPull;
  let registerStart=-Infinity;
  let clockStart=null;
  const clockSmudge='초침 끝에 묻은 검은 얼룩. 빛을 기울이면 가장자리가 갈라진다.';
  function readClock(notice){
    clockStart=null;
    modal('inspect','멈춘 괘종시계','<div class="evidenceLine">현관　/　유리 안쪽의 글씨</div>'+
      '<p>'+escapeHtml(notice)+'</p><p id="clockLine" class="evidenceBack" role="status">'+clockSmudge+'</p>'+
      '<div class="row"><button data-do="tiltClock" id="tiltClock">비스듬히 비추기</button>'+
      '<button data-do="close">물러서기　E</button></div>','evidence clockStudy');
  }
  function tiltClock(){
    if(panel!=='inspect'||inspected!=='hallClock')return;
    if(clockStart!==null){clockStart=null;return;}
    clockStart=matchMedia('(prefers-reduced-motion: reduce)').matches?-Infinity:performance.now();
  }
  function clockCamera(spot,cropX,cropY){
    // Ten marks on a motionless dial. This observation is independent of
    // the real bell and keeps running while the solo simulation is paused.
    const active=clockStart!==null;
    const age=active?Math.max(0,performance.now()-clockStart):0;
    const progress=(t,d)=>{const k=Math.max(0,Math.min(1,(age-t)/d));return k*k*(3-2*k);};
    const focus=progress(0,540),ticks=Math.min(10,Math.floor(age/1000));
    const shadow=ticks+(ticks<10?progress(ticks*1000+842,158):0);
    const marks=age>=3200?2:age>=2000?1:0;
    setText($('tiltClock'),active?'빛 거두기':'비스듬히 비추기');
    setText($('clockLine'),!active?clockSmudge:
      ticks===10?'그림자가 열 칸 만에 멎었다. 작은 발자국은 뒤축에 한 줄이 비었다.':
      marks===2?'한 걸음 뒤에 또 하나. 내 신발과는 크기가 다르다.':
      marks===1?'유리 안에 젖은 발자국이 찍혔다.':'붉은 초침은 그대론데 그림자만 움직인다.');
    const ratio=innerHeight*cropY/(innerWidth*cropX);
    const d=Math.max(.884-.424*focus,(.54-.12*focus)*ratio);
    const side=.115*focus;
    return {floor:1,x:spot.targetX-side,z:spot.targetZ+d,eyeHeight:spot.targetY-.195*(1-focus),
      yaw:Math.PI-Math.atan2(side,d),pitch:0,lamp:camera.lamp,cropX,cropY,
      regulator:{shift:shadow,marks}};
  }
  function resetStudy(){
    const sheet=inspected.startsWith('seal')||inspected==='loanCard';
    study={sheet,flip:false,compare:0,turn:inspected==='chestPin'?.83:sheet?.04:inspected==='heart'?0:-.19,
      tilt:sheet?1.32:inspected==='chestPin'?.53:.82};
    if(inspected==='stallKey'){study.tilt=1.24;study.turn=-.10;study.zoom=false;}
    if(inspected==='wetTrace'){study.sheet=true;study.tilt=1.39;study.turn=-.062;study.zoom=false;}
    if(inspected==='heart')study.tilt=1.28;
    if(inspected==='sealPair'){study.tilt=1.44;study.turn=0;}
    if(inspected==='loanCard'){study.tilt=1.49;study.turn=-.02;}
  }
  function heartText(){
    setText($('flipHeart'),study.flip?'앞면 보기':'뒤집기');
    setText($('itemLead'),!study.flip?'뒷면의 금속판을 살펴보자.':!game.mystery.chestPin?
      '테두리에서 끊긴 파란 선. 실험대에 남겨 둔 황동 핀에도 같은 물감이 묻어 있을까?':
      game.mystery.stubDriver?'황동 핀 머리에 묻은 물감과 금속판의 선이 꼭 같은 굵기다.':
      '핀의 일자 홈을 돌릴 공구가 필요하다. 이젤을 고칠 때 쓴 건 어디에 뒀지?');
  }
  function openFit(){
    inspected='fitting';
    study={fitting:true,turn:0,tilt:1.48,flip:true,clicks:0,shown:0,movedAt:0,busy:false,error:''};
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('inspect','심장 고정','<div class="evidenceLine">과학실　/　표본 조립</div>'+
      '<p>핀 머리와 바깥 테에 파란 물감이 묻어 있다. 끊긴 선이 이어지도록 핀을 돌리자.</p>'+
      '<p class="evidenceBack" role="status" id="fitLight"></p>'+
      '<div class="turnHint">좌우로 드래그하거나 ← → 키로 한 칸씩 돌립니다.</div>'+
      '<div class="row"><button data-do="pinLeft" aria-label="왼쪽으로 한 칸">↶ 왼쪽</button>'+
      '<button data-do="pinRight" aria-label="오른쪽으로 한 칸">오른쪽 ↷</button>'+
      '<button id="lockPin" data-do="lockPin">고정하기　E</button></div>'+
      '<span class="pinReading" id="pinReading" aria-live="polite"></span>','evidence specimen pinStudy');
    dlg.scrollTop=0;updateFit();
  }
  function pinPosition(){
    const t=Math.min(1,Math.max(0,(performance.now()-study.movedAt)/135));
    return study.shown+(study.clicks-study.shown)*t*t*(3-2*t);
  }
  function updateFit(reply=null){
    if(!study?.fitting)return;
    if(game.science.installed){
      closePanel(!session);toast(reply?.notice||'딸깍. 모형 어깨의 흰 실밥이 떨린다.');return;
    }
    if(RULES.context(game,seat,pose()).kind!=='fitting'){
      closePanel(false);toast('모형의 가슴이 손에서 멀어졌다.');return;
    }
    if(reply){
      study.busy=false;
      study.error=reply.notice||'핀이 튕겨 나왔다. 자국을 다시 맞춰 보자.';
      study.shockAt=performance.now();
    }
    const ready=RULES.pinSupported(game,seat);
    $('lockPin').disabled=!ready || study.busy;
    const turn=(study.clicks%8+8)%8;
    const bearings=['위','오른쪽 위','오른쪽','오른쪽 아래','아래','왼쪽 아래','왼쪽','왼쪽 위'];
    const reading='핀 머리　'+bearings[turn]+'　·　바깥 테　'+bearings[RULES.pinMark(game)];
    $('pinReading').setAttribute('aria-label',reading);
    setText($('pinReading'),study.error?reading:'핀 머리　'+bearings[turn]);
    const threat=game.science;
    const retreat=threat.pursuing===seat && threat.due && game.tickAt>=threat.due-4000;
    setText($('fitLight'),retreat?'모형이 손을 덮친다. 핀을 놓고 얼굴을 비춰!':
      !ready?(peerAway?'동료와 연결이 끊겼다.':'불빛이 사라졌다. 동료가 모형의 얼굴을 비춰야 한다.'):
      study.busy?'핀을 누르고 있다.':study.error||(session?'동료가 얼굴을 비추고 있다.':'받침대에 고정한 불빛 아래서 눈동자가 멎었다.'));
  }
  function rotatePin(delta){
    if(!study?.fitting || study.busy || !delta)return;
    study.shown=pinPosition();study.movedAt=performance.now();study.clicks+=delta;
    study.error='';tone(158,.026,.046,0,'triangle');updateFit();
  }
  function lockPin(){
    if(!study?.fitting || study.busy || !RULES.pinSupported(game,seat))return;
    study.busy=true;updateFit();
    command('fit:'+((study.clicks%8+8)%8));
  }
  function turnItem(dx,dy){
    if(!study || panel!=='inspect')return;
    if(study.fitting || study.scraps)return;
    study.turn+=dx;
    study.tilt=Math.max(study.sheet?.64:.23,Math.min(1.54,study.tilt+dy));
  }
  function inspectItem(key){
    if(panel!=='journal')return;
    if(key==='wetTrace' && game.book===seat){
      const item=MYSTERY.traceRecord(game);
      if(item)showStudy(item);
      return;
    }
    if(key==='rollShoes' && game.book===seat && game.mystery.roll.shoes && !game.mystery.roll.released){
      showStudy(MYSTERY.shoeRecord(game));return;
    }
    const item=MYSTERY.evidence(game,seat).find(f=>f.key===key);
    if(!item)return;
    showStudy(item);
  }
  function updateSoles(){
    const t=study.compare;
    setText($('flipShoe'),study.flip?'윗면 보기':'밑창 보기');
    $('traceCompare').hidden=!study.flip || !game.mystery.roll.trace;
    $('seeTrace').hidden=game.book!==seat || !MYSTERY.traceRecord(game);
    setText($('soleHint'),study.flip && game.mystery.roll.trace?'밑창을 눌러 자국을 대거나 떼세요. 드래그로 돌릴 수 있습니다.':'드래그하거나 방향키로 돌려 보세요.');
    setText($('traceCompare'),t<0?'오른쪽에 대기':t>0?'발자국 떼기':'왼쪽에 대기');
    setText($('itemLead'),t<0?'한 줄이 남는다. 복도에 찍힌 자국에는 이쪽 뒤축의 두 번째 줄이 없었다.':
      t>0?(game.mystery.roll.traceNight===2?
        '뜯겨 나간 자리까지 딱 맞는다. 내가 멈추고도 한 걸음 더 걸은 건 1-B의 13번이었다.':
        '뜯겨 나간 자리까지 딱 맞는다. 종이 울릴 때 내 앞에 멈춰 선 건 1-B의 13번이었다.'):
      study.flip && game.mystery.roll.trace?'수첩에 옮긴 마지막 발자국을 한 짝씩 대 보자. 어느 쪽에서 한 줄이 비었지?':
      MYSTERY.shoeRecord(game).lead);
  }
  function traceText(item=MYSTERY.traceRecord(game)){
    setText($('itemLead'),item.lead);
    setText($('focusHeel'),study.zoom?'종이 전체':'뒤축 확대');
    $('checkSoles').hidden=game.book!==seat || !game.mystery.roll.shoes;
  }
  // Unproject a tap onto the tread plane. The paper stays registered to
  // the chosen shoe even after turning the pair around on a narrow screen.
  function tapSole(x,y){
    if(!study?.flip || inspected!=='rollShoes' || !game.mystery.roll.trace)return;
    const v=closeUp(),h=innerHeight*v.cropY,w=innerWidth*v.cropX;
    const nx=(x-w*.5)/(.74*h),ny=(h*.5-y)/(.74*h);
    const ct=Math.cos(-v.pitch),st=Math.sin(-v.pitch),c=Math.cos(v.turn),s=Math.sin(v.turn);
    if(st-ny*ct<=0)return;
    const d=(v.eyeHeight-.085)/(st-ny*ct);
    const a=v.x+nx*d,b=v.z-(ct+ny*st)*d;
    const u=a*c-b*s,z=b*c+a*s;
    if(Math.abs(Math.abs(u)-.062)>.058 || Math.abs(z)>.138)return;
    const side=Math.sign(u);
    study.compare=study.compare===side?0:side;
    updateSoles();
  }
  function sealBackText(id,back,frontText){
    const el=$(id);
    if(!back){el.setAttribute('aria-label',frontText);setText(el,frontText);return;}
    const marks=RULES.sealOrder(game).map(i=>WORLD.lid.names[i]);
    // The illustration is the clue. Describe it for readers without a view of the lid.
    el.setAttribute('aria-label','피아노 그림 아래, 왼쪽부터 '+marks.join(', '));
    setText(el,game.practice?'앞면에 찍을 순서　'+marks.join(' → '):'피아노 그림 아래, 세 무늬가 나란히 찍혀 있다.');
  }
  function sealText(item=MYSTERY.sealRecord(game)){
    setText($('flipSeal'),study.flip?'앞면 보기':'뒷면 보기');
    sealBackText('itemLead',study.flip,item.lead);
  }
  // The notebook, both finders and the piano all refer to one torn sheet.
  // A drag stays local until release. Only the seven notches are sent.
  const paperStep=.026;
  function showScraps(item,pickup){
    const fit=game.mystery.sealFit;
    study.scraps={...fit};study.turn=0;study.tilt=1.44;
    clearTimeout(toastTimer);$('toast').textContent='';
    const back=pickup || game.book!==seat?'<button data-do="close">내려놓기</button>':'<button data-do="openNotes">수첩으로</button>';
    modal('inspect',item.title,'<div class="evidenceLine">'+escapeHtml(item.from)+'</div>'+
      '<p>'+escapeHtml(item.note)+'</p><p class="evidenceBack" id="itemLead" aria-live="polite">'+escapeHtml(item.lead)+'</p>'+
      '<div class="turnHint">오른쪽 조각을 눌러 돌리고 위아래로 끌어 보세요.<span> 키보드는 스페이스바와 ↑ ↓를 사용하세요.</span></div>'+
      '<div class="row"><button data-do="rotatePaper" id="rotatePaper">반 바퀴 돌리기</button>'+
      '<button data-do="raisePaper" id="raisePaper">↑ 올리기</button><button data-do="lowerPaper" id="lowerPaper">↓ 내리기</button>'+
      back+'</div><div id="paperStatus" role="status"></div>','evidence specimen mending');
    dlg.scrollTop=0;paperControls();
  }
  function paperControls(){
    const f=study.scraps;
    $('raisePaper').disabled=f.dy<=-3;
    $('lowerPaper').disabled=f.dy>=3;
    // The running clock is above the paper so it stays in view when scrolling.
    setText($('paperStatus'),session?'두 사람이 같은 조각을 움직입니다.':'');
  }
  function paperPose(){
    if(study.heldPaper)return study.heldPaper;
    const f=study.scraps,move=study.sliding;
    const dy=drag?.paper?drag.offset:(f?.dy||0);
    const z=dy*paperStep,gap=f ? .056 : 0,turn=f?.turned?Math.PI:0;
    if(!move)return {z,gap,turn,lift:drag?.paper ? .008 : 0};
    const t=Math.min(1,Math.max(0,(performance.now()-move.at)/move.ms)),ease=t*t*(3-2*t);
    if(t===1)study.sliding=null;
    const tween=(a,b)=>a+(b-a)*ease;
    return {z:tween(move.from.z,z),gap:tween(move.from.gap,gap),turn:tween(move.from.turn,turn),
      lift:tween(move.from.lift,0)+Math.sin(Math.PI*t)*.016};
  }
  function slidePaper(from,ms){
    study.sliding=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{from,at:performance.now(),ms};
  }
  function refreshScraps(reply=false){
    const item=MYSTERY.sealRecord(game),f=game.mystery.sealFit,old=study.scraps;
    if(!item){closePanel(false);return;}
    if(inspected!==item.key){showStudy(item,study.pickup);return;}
    if(!old){if(inspected==='sealPair')sealText(item);return;}
    if(!f || old.revision!==f.revision || reply){
      const from=paperPose();
      study.heldPaper=null;
      if(drag?.paper)drag=null;
      if(!f){
        showStudy(item,study.pickup);
        slidePaper(from,520);
        return;
      }
      study.scraps={...f};
      slidePaper(from,old.turned!==f.turned?400:160);
      setText($('itemLead'),item.lead);
    }
    paperControls();
  }
  function movePaper(n,rotate=false,held=null){
    const f=study?.scraps;
    if(!f || f.waiting || drag?.paper)return;
    const dy=Math.max(-3,Math.min(3,f.dy+n)),turned=rotate?!f.turned:f.turned;
    if(dy===f.dy && f.turned===turned){
      if(held)slidePaper(held,135);
      return;
    }
    if(session){
      if(pending.length>=10)return;
      f.waiting=true;
    }
    study.heldPaper=held;
    command('align:'+f.revision+':'+dy+':'+Number(turned));
  }
  function grabPaper(e){
    if(study.scraps.waiting)return;
    const v=closeUp(),h=innerHeight*v.cropY;
    // Leave the fixed left piece alone. Account for perspective at the top
    // and bottom of the desk before measuring the point in paper space.
    const nx=(e.clientX-innerWidth*v.cropX*.5)/(.74*h),ny=(h*.5-e.clientY)/(.74*h);
    const c=Math.cos(-v.pitch),s=Math.sin(-v.pitch),d=(v.eyeHeight-.003)/(s-ny*c);
    const x=v.x+nx*d,z=v.z-(c+ny*s)*d;
    if(x<.023 || x>.246 || Math.abs(z-v.sealFit.z)>.205)return;
    study.sliding=null;
    drag={paper:true,id:e.pointerId,x:e.clientX,y:e.clientY,offset:study.scraps.dy,scale:h*.74*paperStep*s/d};
  }
  function keyText(item=MYSTERY.keyRecord(game)){
    setText($('itemNote'),study.flip?item.backNote:item.note);
    setText($('itemLead'),study.flip?item.backLead:item.lead);
    setText($('flipKey'),study.flip?'앞면 보기':'꼬리표 뒤집기');
    setText($('focusKey'),study.zoom?'열쇠 전체':'꼬리표 확대');
  }
  function keyViewProgress(){
    const m=study.keyMotion;
    if(!m)return {face:+study.flip,zoom:+study.zoom};
    const t=Math.min(1,Math.max(0,(performance.now()-m.start)/m.duration));
    const a=t*t*(3-2*t);
    if(t===1)study.keyMotion=null;
    return {face:m.face+(+study.flip-m.face)*a,zoom:m.zoom+(+study.zoom-m.zoom)*a};
  }
  function moveKey(flip){
    if(!study||inspected!=='stallKey')return;
    const from=keyViewProgress();
    study.keyMotion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:
      {...from,start:performance.now(),duration:flip?680:390};
    if(flip){study.flip=!study.flip;study.zoom=true;}
    else study.zoom=!study.zoom;
    study.turn=0;study.tilt=1.38;
    keyText();
  }
  function loanTray(){
    return '<section id="loanTray" hidden aria-label="약품장에 남은 절취 쪽지"><div id="loanTip" role="status"></div>'+
      '<div class="loanSlips" id="loanSlips"></div></section>';
  }
  function refreshSlips(){
    const tray=$('loanTray');
    if(!tray)return;
    const slips=MYSTERY.loanSlip(game,seat);
    tray.hidden=!slips;
    const compact=panel==='inspect';
    if(compact)$('compareCard').hidden=game.book!==seat || game.day!==1;
    const digest=slips&&[compact,slips.mine,slips.peer,...slips.rows.map(r=>r.done)].join(':');
    // Follow a newly accepted personal slip once. Reviewing floor 1 or a
    // partner claiming their own tool must not yank the plan back to floor 2.
    const picked=slips?.mine && tray.slipState && tray.mine!==slips.mine;
    tray.mine=slips?.mine;
    if(picked && panel==='map' && mapFloor===1){
      mapFloor=2;openMap(false);dlg.scrollTop=0;return;
    }
    if(tray.slipState===digest)return;
    tray.slipState=digest;
    const list=$('loanSlips');
    if(!slips){list.innerHTML='';if(panel==='map' && $('slipMarks'))$('slipMarks').innerHTML='';return;}
    const {mine,peer,rows}=slips;
    const current=rows.find(row=>row.key===mine),mate=rows.find(row=>row.key===peer);
    const complete=rows.every(row=>row.done);
    const tip=complete?'두 공구에 묻은 물감이 심장 뒷면과 같은 파란색이다.':
      current?'내 쪽지　2층 '+current.place+' · '+current.title:
      compact?'한 장을 떼어 배치도(M)에 끼우세요.':'교구 대출표　·　2층에서 찾을 공구를 고르세요.';
    setText($('loanTip'),tip+(mate?'　/　동료　'+mate.place+' · '+mate.title:''));
    const focused=document.activeElement;
    const index=focused && list.contains?.(focused)?Array.from(list.children).indexOf(focused):-1;
    list.innerHTML=rows.map(row=>loanStub(row,row.done?'done':row.key===mine?'mine':row.key===peer?'peer':'open',
      {compact,coop:game.mode==='coop'})).join('');
    if(index>=0)(list.children[index].disabled?dlg:list.children[index]).focus({preventScroll:true});
    if(panel==='map'){
      const ink=$('slipMarks');
      if(ink)ink.innerHTML=mapFloor!==2?'':rows.map(row=>{
        const own=row.key===mine;
        if(!own && row.key!==peer)return '';
        const r=WORLD.floors[2].rooms.find(room=>room.id===row.room);
        const x=(r.x1+r.x2)*9+6,y=(r.z1+r.z2)*9+16;
        const scroll=dlg.querySelector('.mapScroll');
        if(own && scroll && scroll.scrollWidth>scroll.clientWidth){
          scroll.scrollLeft=x/(WORLD.width*18+12)*scroll.scrollWidth-scroll.clientWidth/2;
        }
        return '<path d="M'+(x-25)+' '+y+'q19 -3 51 -1m-44 4l38 -2" fill="none" stroke="'+
          (own?'#efd28d':'#91cfe5')+'" stroke-width="2.2" stroke-linecap="round"/>';
      }).join('');
    }
  }
  function chooseSlip(key){
    if(panel!=='map' && !(panel==='inspect' && inspected==='loanCard'))return;
    command('slip:'+key);
    if(!session)refreshSlips();
  }
  function showStudy(item,pickup=false){
    inspected=item.key;resetStudy();
    study.pickup=pickup;
    if(inspected==='sealPair' && game.mystery.sealFit){showScraps(item,pickup);return;}
    const key=inspected==='stallKey',trace=inspected==='wetTrace',shoe=inspected==='rollShoes',card=inspected==='loanCard';
    if(trace && pickup && !matchMedia('(prefers-reduced-motion: reduce)').matches)study.printAt=performance.now();
    const flip=inspected==='heart'?'<button data-do="flipHeart" id="flipHeart">뒤집기</button>':
      inspected==='sealPair'?'<button data-do="flipSeal" id="flipSeal">뒷면 보기</button>'+
        (pickup==='piano'?'<button data-do="affix">뚜껑에 부적 펼치기</button>':''):
      shoe?'<button data-do="flipShoe" id="flipShoe">밑창 보기</button><button id="traceCompare" data-do="traceCompare" hidden>왼쪽에 대기</button><button id="seeTrace" data-do="seeTrace" hidden>기록지 보기</button>':'';
    const back=!pickup && game.book===seat?'<button data-do="openNotes">수첩으로</button>':'<button data-do="close">'+(key?'닫기':'내려놓기')+'</button>';
    const tag=key?'<button data-do="flipKey" id="flipKey">꼬리표 뒤집기</button><button data-do="focusKey" id="focusKey">꼬리표 확대</button>':
      trace?'<button id="focusHeel" data-do="focusHeel">뒤축 확대</button><button id="checkSoles" data-do="checkSoles" hidden>밑창과 대조</button>':'';
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('inspect',item.title,'<div class="evidenceLine">'+escapeHtml(item.from)+'</div>'+
      '<p id="itemNote">'+escapeHtml(item.note)+'</p><p class="evidenceBack" id="itemLead">'+escapeHtml(item.lead)+'</p>'+
      (card?loanTray():'<div class="turnHint"'+(shoe?' id="soleHint"':'')+'>'+(key?'스페이스바로 뒤집고 드래그로 돌려 보세요.':'물건을 드래그하거나 방향키로 돌려 보세요.')+'</div>')+
      '<div class="row">'+tag+'<button data-do="turnLeft" aria-label="왼쪽으로 돌리기">↶</button>'+
      '<button data-do="turnRight" aria-label="오른쪽으로 돌리기">↷</button>'+
      '<button data-do="resetItem">원위치</button>'+flip+back+'</div>',
      'evidence specimen'+(card?' cardStudy':key?' keyStudy':trace||shoe?' traceStudy':inspected==='sealPair'?' matchedSeal':''),
      card?'<button data-do="compareCard" id="compareCard" hidden>수첩과 대조</button>':'');
    if(trace)traceText(item);
    if(shoe)updateSoles();
    if(card)refreshSlips();
    dlg.scrollTop=0;
  }
  function stopTape(){
    for(const stop of deck.stops)stop?.();
    deck.stops=[];
  }
  function playTape(number){
    if(!sound||document.hidden||audioCtx?.state!=='running'||!audioCtx.createBufferSource)return;
    if(!tapeHiss){
      const rate=audioCtx.sampleRate;
      tapeHiss=audioCtx.createBuffer(1,Math.floor(rate*1.5),rate);
      const data=tapeHiss.getChannelData(0);
      let filtered=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate;
        filtered=.93*filtered+.07*(Math.random()*2-1);
        const dropout=t>.61&&t<.78?.08:1;
        data[i]=(filtered+.04*Math.sin(t*367))*Math.min(1,t*36,(1.5-t)*43)*dropout;
      }
    }
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=tapeHiss;gain.gain.value=.14;deck.stops.push(connectShot(source,gain));source.start();
    deck.stops.push(tone(82,.048,.09,0,'sawtooth'));
    if(number===13||number===12)for(const dt of [1.51,1.94])
      deck.stops.push(tone(117,.07,.18,dt,'triangle'),tone(261,.033,.09,dt+.014));
    if(number===13 && WORLD.eastLatch.ready(game)){
      const dx=WORLD.spots.east1.x-camera.x,dz=WORLD.spots.east1.z-camera.z;
      const pan=.72*(dz*Math.sin(camera.yaw)-dx*Math.cos(camera.yaw))/Math.max(1,Math.hypot(dx,dz));
      for(const ms of WORLD.eastLatch.replyMs)deck.stops.push(...chainImpact(ms/1000,.63,pan));
    }
  }
  function recorder(result){
    const controls=['back','play','next'].map((id,i)=>'<button data-tape="'+id+'"><small>'+
      ['◀◀','▶','▶▶'][i]+'</small>'+['되감기','재생','앞으로'][i]+'</button>').join('');
    const touch=['back','play','next'].map(id=>'<button class="deckHit" aria-hidden="true" tabindex="-1" data-tape="'+id+'"></button>').join('');
    modal('inspect','마지막 호명','<div class="evidenceLine">1-C 방송반　/　출석 녹음</div>'+
      '<div class="deckFace"><span>1학년 B반</span><output id="deckTrack"></output></div>'+
      '<div class="deckControls">'+controls+'</div>'+touch+
      '<div class="deckShortcuts">← 되감기　·　Space 재생　·　→ 앞으로</div>'+
      '<p id="deckCaption" aria-live="polite">'+escapeHtml(result.notice)+'</p>'+
      '<p class="evidenceBack" id="deckHint"></p><div class="row"><button data-do="close">내려놓기</button>'+
      '<button id="deckNotes" data-do="openNotes">수첩 보기</button></div>','evidence deck');
    const tape=game.mystery.roll.tape;
    const age=session&&tape?.motion?game.tickAt-tape.at:Infinity;
    deck={stamp:null,started:performance.now()-age,stops:[]};
    refreshTape();fitTape();
  }
  function refreshTape(notice){
    const r=game.mystery.roll,tape=r.tape||{track:16,motion:'',at:null};
    const stamp=[tape.at,tape.motion,tape.track].join('/');
    // Repeating play can have exactly the same game timestamp in paused solo.
    const change=deck.stamp!==null && (deck.stamp!==stamp||(!session&&deck.tape!==tape));
    if(change){
      stopTape();
      const age=session?Math.max(0,game.tickAt-tape.at):0;
      deck.started=performance.now()-age;
      if(tape.motion==='play' && age<300)playTape(tape.track);
      if(!notice)notice='친구가 '+tape.track+'번'+(tape.motion==='play'?'을 재생했다.':'에 맞췄다.');
    }
    deck.stamp=stamp;deck.tape=tape;
    if(notice)setText($('deckCaption'),notice);
    setText($('deckTrack'),String(tape.track).padStart(3,'0'));
    const found=Boolean(r.letters[2]);
    const hint=found?(game.book===seat?'끝 글자 「'+r.letters[2]+'」. ':'수첩에 끝 글자가 남았다. ')+MYSTERY.rollLead(r):
      '릴이 한 칸 돌 때마다 한 사람씩 불렀지. 출석부에서 지워진 건 몇 번이었더라.';
    deck.hint=hint.replace(/([12])-([ABC])/g,'$1‑$2');
    tapeHint(performance.now()-deck.started);
    $('deckNotes').hidden=game.book!==seat;
  }
  function tapeHint(ms){
    const last=deck.tape.track===13 && deck.tape.motion==='play';
    const answer=last && WORLD.eastLatch.ready(game) && ms>=WORLD.eastLatch.replyMs[0] && ms<4200;
    setText($('deckHint'),answer?(ms<WORLD.eastLatch.replyMs[1]?'철컥.':'철컥. 철컥. 벽 너머에서 같은 간격으로.'):
      last && ms<1940?'녹음기 뒤에서 나무 긁는 소리가 난다.':deck.hint);
  }
  function operateDeck(motion){
    if(!deck||!['back','play','next'].includes(motion))return;
    wakeAudio();command('tape:'+motion);
  }
  function fitTape(){
    const cam=closeUp(),f=.74*innerHeight*cam.cropY;
    const c=Math.cos(cam.pitch),s=-Math.sin(cam.pitch);
    const dy=.832+.0805-WORLD.spots.rollTape.targetY;
    function locate(x,z){
      const scale=f/(cam.deckRange-z*c-dy*s);
      return [innerWidth*cam.cropX/2+x*scale,innerHeight*cam.cropY/2+(z*s-dy*c)*scale];
    }
    dlg.querySelectorAll('.deckHit').forEach((b,i)=>{
      const x=.015+.042*i,[l,t]=locate(x-.019,.038),[r,d]=locate(x+.019,.072);
      Object.assign(b.style,{left:l+'px',top:t+'px',width:r-l+'px',height:d-t+'px'});
    });
  }
  function inspectTag(result){
    modal('inspect','실내화 주머니','<div class="evidenceLine">2-A　/　분실물 13번</div>'+
      '<p id="tagCaption" aria-live="polite">'+escapeHtml(result.notice)+'</p>'+
      '<button id="tagTurn" data-do="turnTag"></button>'+
      '<button class="tagHit" aria-hidden="true" tabindex="-1" data-do="turnTag"></button>'+
      '<p id="tagHint" class="evidenceBack"></p><div class="row"><button data-do="close">내려놓기</button>'+
      '<button id="tagNotes" data-do="openNotes">수첩 보기</button></div>','evidence tagStudy');
    tagStudy={started:-Infinity,open:null,caption:result.notice};
    refreshTag();
  }
  function refreshTag(){
    const r=game.mystery.roll,open=Boolean(r.tag?.open);
    if(tagStudy.open!==open){
      // In solo the inspection freezes simulation time. In co-op use the age
      // of the shared event once, without restarting on every snapshot.
      let age=tagStudy.open===null?Infinity:0;
      if(session && r.letters[1] && r.tag?.at!=null)age=Math.max(0,game.tickAt-r.tag.at);
      tagStudy.started=performance.now()-age;
      if(!open && tagStudy.open!==null)tagStudy.caption='명찰을 덮었다. 붉은 끈에서 물이 한 방울 떨어진다.';
      tagStudy.open=open;tagStudy.drawn=null;
    }
    tagStudy.lit=Boolean(own().lamp||game.lights.class2a);
    tagStudy.glyph=open && tagStudy.lit?(session?r.tag.glyph:r.letters[1]):'';
    $('tagNotes').hidden=game.book!==seat;
    tagCamera();
  }
  function turnTag(){
    if(!tagStudy || !tagStudy.lit || performance.now()-tagStudy.started<WORLD.nameTag.duration ||
       retryPacket?.action?.startsWith('tag:') || pending.some(a=>a.startsWith('tag:')))return;
    command(tagStudy.open?'tag:close':'tag:open');
  }
  function tagCamera(){
    const spot=WORLD.spots.rollTag,t=WORLD.nameTag,{yaw,hinge:[u,h,v]}=t;
    const ms=performance.now()-tagStudy.started,{open,glyph,lit}=tagStudy;
    const small=innerWidth<=680,cropX=small?1:.61,cropY=small?.54:1;
    const width=innerWidth*cropX,height=innerHeight*cropY;
    const tilt=1.35,d=Math.max(.243,.282*height/width),reach=d*Math.cos(tilt);
    const a=Math.cos(yaw),b=Math.sin(yaw),busy=ms<t.duration;
    const watching=open && glyph && t.watching(ms);
    const state=[busy,lit,open,glyph,width,height,watching,game.mystery.roll.letters.join('')].join('/');
    if(tagStudy.drawn!==state){
      tagStudy.drawn=state;
      const button=$('tagTurn');
      button.disabled=busy||!lit;
      setText(button,busy?'명찰이 돌아간다…':open?'명찰 덮기':'붉은 끈 당기기');
      setText($('tagCaption'),!lit?'불이 꺼졌다. 손전등을 켜거나 동료에게 불을 부탁하자.':
        busy?'젖은 천이 손끝에 달라붙는다.':!open?tagStudy.caption:watching?'…방금 그림 속 아이가 이쪽을 봤다.':
        glyph?'양옆은 칼로 긁혔다. 가운데 「'+glyph+'」만 붉게 번져 있다.':'젖은 글자가 잘 보이지 않는다. 주머니를 가까이서 비춰 보자.');
      setText($('tagHint'),!lit?'주머니를 내려놓고 F를 누르면 손전등을 켤 수 있다.':
        busy?'…':open && glyph?MYSTERY.rollLead(game.mystery.roll):
        '명찰을 누르거나 스페이스바로 뒤집을 수 있다.');
      // Project the free edge on the same camera used to draw the leaf.
      const angle=t.angle(open,ms),x=.077*Math.cos(angle),y=.077*Math.sin(angle);
      const scale=.74*height/(d-y*Math.sin(tilt));
      dlg.querySelectorAll('.tagHit').forEach(hit=>{
        hit.disabled=button.disabled;
        Object.assign(hit.style,{left:width/2+(x-.079)*scale+'px',
          top:height/2-(.039+y*Math.cos(tilt))*scale+'px',width:.158*scale+'px',height:.078*scale+'px'});
      });
    }
    return {floor:spot.floor,x:spot.targetX+u*a+(v+reach)*b,z:spot.targetZ+(v+reach)*a-u*b,
      eyeHeight:.832+h+d*Math.sin(tilt),yaw:yaw+Math.PI,pitch:-tilt,lamp:camera.lamp,
      cropX,cropY,tagElapsed:ms};
  }
  // The room's analogue meters and the four hit areas share a projection.
  // The inspection clock drives the needle movement even in paused solo play.
  function fitMixer(){
    const width=Math.max(1,innerWidth),height=Math.max(1,innerHeight);
    const top=$('paStatus').getBoundingClientRect().bottom+8;
    const end=$('paLog').getBoundingClientRect().top-10;
    const area=Math.max(80,end-top);
    const w=Math.min(width*.94,area*2.15,1060),h=w/2.15;
    const bounds={x:(width-w)/2,y:top+(area-h)/2,w,h};
    for(const [name,value] of Object.entries(bounds))dlg.style.setProperty('--pa-'+name,value+'px');
    const view=paMixerView(bounds);
    mixer.view={...view,paMixer:{bounds,width,height,phase:1}};
    for(const b of dlg.querySelectorAll('[data-line]')){
      const {x,y,size}=view.buttons[Number(b.dataset.line)];
      const edge=Math.max(44,Math.min(size,w*.223));
      Object.assign(b.style,{left:x+'px',top:y+'px',width:edge+'px',height:edge+'px'});
    }
  }
  function openMixer(){
    study=null;inspected='paMixer';
    clearTimeout(toastTimer);$('toast').textContent='';
    const switches=[0,1,2,3].map(i=>'<button type="button" data-line="'+i+
      '" aria-keyshortcuts="'+(i+1)+'"></button>').join('');
    modal('inspect','방송실 차단기','<div id="paStatus" role="status"></div>'+
      '<div class="paLines" role="group" aria-label="스피커 회선">'+switches+'</div>'+
      '<div id="paLog"><p id="paMessage"></p><p id="paKeys"></p></div>','keyboardDialog paDialog');
    mixer={revision:game.mystery.pa.revision,started:-Infinity,pending:false,view:null};
    refreshMixer('');
  }
  function refreshMixer(action,teleported=false){
    const state=game.mystery.pa;
    if(teleported || !state || !MYSTERY.canMix(game,own())){
      closePanel(false);
      if(game.music.startedAt)toast('스피커에서 피아노 소리가 난다. 스위치가 굳었다.');
      return;
    }
    if(action.startsWith('pa:'))mixer.pending=false;
    if(mixer.revision===state.revision && mixer.view)return;
    if(mixer.revision!==state.revision){
      mixer.revision=state.revision;mixer.started=performance.now();
      if(sound && !document.hidden && audioCtx?.state==='running' && audioCtx.createBufferSource){
        const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
        source.buffer=switchClip(false);gain.gain.value=.27;
        connectShot(source,gain,.34*(state.last-1.5));source.start();
        if(!state.mask)tone(91,.05,.23,.1,'triangle');
      }
    }
    const off=!state.mask,spent=state.usedAt!=null;
    const on=[];
    for(const button of dlg.querySelectorAll('[data-line]')){
      const i=Number(button.dataset.line),active=Boolean(state.mask&(1<<i));
      if(active)on.push(i+1);
      button.setAttribute('aria-label',(i+1)+'번 회선, '+(active?'켜짐':'꺼짐'));
      button.setAttribute('aria-pressed',String(active));
      button.disabled=off;
    }
    setText($('paStatus'),off?(spent?'퓨즈가 끊어졌다':'스피커 차단됨'):'켜진 회선　'+on.join(' · ')+'번');
    setText($('paMessage'),spent?'퓨즈가 검게 탔다. 이제는 옆방의 발소리까지 선명하다.':
      off?'잡음이 끊겼다. 한 음쯤 틀려도 문밖의 아이는 듣지 못할 거야.':
      state.revision?'옆 회선도 같이 움직인다. 바늘이 전부 왼쪽에 누우면 이 잡음도 멎을까?':
      '「바늘이 다 잠든 날, 건반을 한 번 잘못 눌렀는데도 그 애는 문밖을 지나갔다.」');
    const touch=matchMedia('(pointer:coarse)').matches;
    setText($('paKeys'),off?(touch?'닫기 버튼으로 돌아가기':'E 또는 Esc로 돌아가기'):
      touch?'스위치를 눌러 보세요.':'스위치 클릭　·　숫자 1 – 4');
    if(off && document.activeElement?.disabled)dlg.querySelector('.close')?.focus();
    if(!mixer.view)fitMixer();
  }
  function flipLine(index){
    if(!mixer || mixer.pending || !game.mystery.pa?.mask)return;
    wakeAudio();mixer.pending=true;
    command('pa:'+mixer.revision+':'+index);
  }
  // The close-up looks straight at the stall doors. The basin is on the
  // left and the mop rack on the right. Each sound is also described in ink.
  const threadCues=[];
  function stopThreadSound(){
    for(const stop of threadCues)stop?.();
    threadCues.length=0;
  }
  function threadSound(spot){
    if(!sound || document.hidden || audioCtx?.state!=='running')return;
    if(spot==='ragRack'){
      threadCues.push(tone(136,.056,.16,0,'triangle',.78),tone(453,.018,.09,.011,'sine',.78));
    }else if(spot==='ragStall1'){
      for(const [delay,pan] of [[0,-.9],[.28,-.57]]){
        threadCues.push(tone(1040,.026,.065,delay,'sine',pan),tone(770,.013,.12,delay+.055,'sine',pan));
      }
    }else if(spot==='ragStall2'){
      threadCues.push(...chainImpact(0,.62,-.72),...chainImpact(.24,.85,0));
    }
  }
  function inspect(result,newSurname=false){
    if(result.examined==='paMixer'){openMixer();return;}
    if(result.examined==='mirrorKnock'){
      if(MYSTERY.mirrorBeat(game) && MYSTERY.mirrorVisible(game,pose()))openGlass(true);
      else toast(result.notice);
      return;
    }
    if(['sealLeft','sealRight','sealPair'].includes(result.examined)){
      const item=MYSTERY.sealRecord(game);
      if(item)showStudy(item,true);
      return;
    }
    if(result.examined==='wetTrace'){
      const item=MYSTERY.traceRecord(game);
      if(item)showStudy(item,true);
      return;
    }
    if(result.examined==='stallKey'){
      const item=MYSTERY.keyRecord(game);
      if(item)showStudy(item,true);
      return;
    }
    if(result.examined==='loanCard'){showStudy(MYSTERY.loanCard(game),true);return;}
    if(result.examined==='rollShoes'){showStudy(MYSTERY.shoeRecord(game));return;}
    study=null;
    inspected=result.examined;
    if(inspected==='hallClock'){readClock(result.notice);return;}
    if(inspected==='pullNote')inspectedPull=WORLD.musicPulls[result.mount];
    clearTimeout(toastTimer);$('toast').textContent='';
    if(inspected==='rollTape'){recorder(result);return;}
    if(inspected==='rollTag'){inspectTag(result);return;}
    const roll=game.mystery.roll;
    registerStart=inspected==='rollBook' && newSurname && roll.letters[0]?performance.now():-Infinity;
    const [line,title,note]={
      pullNote:['음악실　/　합주 연습','창가의 추',MYSTERY.pullLead(game)],
      deskMemo:['1-A　/　김서윤','접힌 당번 쪽지',MYSTERY.papers.deskMemo.margin],
      broadcastLog:['숙직실　/　야간 순찰','숙직 일지',MYSTERY.papers.broadcastLog.margin],
      looseThread:['화장실　/　열쇠가 떨어진 자리','젖은 실밥',MYSTERY.fibers[game.mystery.ragSpot]?.margin],
      rollBook:roll.released?['1-B　/　출석 13번','돌아온 이름']:['1-B　/　결석 13번','출석부의 빈칸']
    }[inspected];
    const register=inspected==='rollBook';
    const slip=!register?'':'<div class="registerSlip"><span>13번</span>'+roll.letters.map((v,i)=>{
      const shown=v==='■'?(i===0 && roll.registerGlyph || '·'):v;
      return '<b'+(i===0?' class="fresh"':'')+'>'+escapeHtml(shown||'　')+'</b>';
    }).join('')+'</div>';
    const message='<p>'+escapeHtml(result.notice)+'</p><p class="evidenceBack">'+escapeHtml(note||MYSTERY.rollLead(roll,false))+'</p>';
    const content=register?'<div class="registerNote">'+message+'</div>':message;
    modal('inspect',title,'<div class="evidenceLine">'+line+'</div>'+slip+content+
      '<div class="row"><button data-do="close">'+(inspected==='looseThread'?'일어서기':'내려놓기')+'</button>'+(game.book===seat?'<button data-do="openNotes">수첩 보기</button>':'')+'</div>',
      register && registerAge()<2530?'evidence followingPencil':'evidence');
    if(inspected==='looseThread')threadSound(game.mystery.ragSpot);
  }
  function registerAge(){
    const at=game.mystery.roll.registerAt;
    if(!session)return performance.now()-registerStart;
    return at==null?Infinity:Math.max(0,gameTime(performance.now())-at);
  }
  function closeUp(){
    if(tagStudy)return tagCamera();
    const spot=WORLD.spots[inspected],small=innerWidth<=680;
    const cropX=small?1:.61,cropY=small?(inspected==='loanCard'?.46:deck&&innerHeight<=700?.44:.54):1;
    if(inspected==='hallClock')return clockCamera(spot,cropX,cropY);
    if(inspected==='looseThread'){
      const d=Math.max(.425,.34*innerHeight*cropY/(innerWidth*cropX)),tilt=1.31;
      return {floor:1,x:spot.targetX,z:spot.targetZ+d*Math.cos(tilt),eyeHeight:spot.targetY+d*Math.sin(tilt),
        yaw:Math.PI,pitch:-tilt,lamp:camera.lamp,cropX,cropY};
    }
    if(inspected==='pullNote' && inspectedPull){
      const {x,z,y,face,side}=inspectedPull;
      const d=Math.max(.36,.477*innerHeight*cropY/(innerWidth*cropX));
      return {floor:2,x:x+side*face*.185,z:z+face*d,eyeHeight:y+.018,
        yaw:face===1?Math.PI:0,pitch:-.117,lamp:camera.lamp,cropX,cropY,pullNote:true};
    }
    if(study){
      const {tilt,turn,sheet}=study;
      if(inspected==='sealPair'){
        const fit=paperPose(),spread=fit.gap/.056;
        const aspect=innerHeight*cropY/(innerWidth*cropX);
        const d=(.40+.091*spread)*Math.max(1,1.04*aspect);
        const u=-.05+.019*spread;
        return {floor:1,x:u*Math.cos(turn),z:d*Math.cos(tilt)-u*Math.sin(turn),eyeHeight:.008+d*Math.sin(tilt),
          yaw:Math.PI,pitch:-tilt,lamp:false,cropX,cropY,study:inspected,turn,flip:study.flip,sealFit:fit};
      }
      if(inspected==='wetTrace'){
        const age=performance.now()-(study.printAt??-Infinity);
        if(age>=5000)study.printAt=null;
        const d=(study.zoom?.164:.39)*Math.max(1,innerHeight*cropY/(innerWidth*cropX));
        const u=study.zoom?0:.013,v=study.zoom?.109:0,c=Math.cos(turn),s=Math.sin(turn);
        return {floor:1,x:u*c+v*s,z:v*c-u*s+d*Math.cos(tilt),eyeHeight:.013+d*Math.sin(tilt),
          yaw:Math.PI,pitch:-tilt,lamp:false,cropX,cropY,study:inspected,turn,traceElapsed:Math.min(age,5000)};
      }
      if(inspected==='stallKey'){
        // Track the offset leather label around the key shaft, on either side.
        const {face,zoom}=keyViewProgress(),angle=face*Math.PI;
        const ca=Math.cos(angle),sa=Math.sin(angle),c=Math.cos(turn),s=Math.sin(turn);
        const u=-.027-.112*zoom,v=zoom*(-.009*ca-.005*sa);
        const h=.011+.039*sa+zoom*(.001+.009*sa-.005*ca);
        const d=(.282-.185*zoom)*Math.max(1,innerHeight*cropY/(innerWidth*cropX));
        const t=Math.max(tilt,.87*zoom);
        return {floor:1,x:u*c+v*s,z:v*c-u*s+d*Math.cos(t),eyeHeight:h+d*Math.sin(t),
          yaw:Math.PI,pitch:-t,lamp:false,cropX,cropY,study:inspected,turn,flip:study.flip,keyAngle:angle};
      }
      const cardiac=inspected==='heart'||study.fitting;
      const size=sheet?.426:inspected==='chestPin'?.227:inspected==='rollShoes'?.40:study.fitting?.181:cardiac?.225:.32;
      const dt=performance.now()-(study.shockAt??-Infinity);
      const shudder=dt>=0 && dt<450?.006*Math.sin(dt*.06)*Math.exp(-dt/135):0;
      const d=(size+shudder)*Math.max(1,innerHeight*cropY/(innerWidth*cropX));
      const h=sheet?.006:cardiac?.072:.036;
      return {floor:1,x:0,z:d*Math.cos(tilt),eyeHeight:h+d*Math.sin(tilt),
        yaw:Math.PI,pitch:-tilt,lamp:false,cropX,cropY,study:inspected,turn,flip:study.flip,compare:study.compare,
        notch:cardiac?RULES.pinMark(game):undefined,pinTurn:study.fitting?pinPosition():null};
    }
    if(deck){
      const r=game.mystery.roll.tape,ms=performance.now()-deck.started;
      tapeHint(ms);
      const knocking=r?.motion==='play' && [12,13].includes(r.track);
      const beat=knocking && ((ms>=1510 && ms<1670)||(ms>=1940 && ms<2100));
      const impulse=beat?.0027*Math.cos(ms*.089):0;
      const tilt=1.215,angle=Math.PI+.09,d=Math.max(.287,.31*innerHeight*cropY/(innerWidth*cropX));
      const reach=d*Math.cos(tilt);
      dlg.classList.toggle('deskKnock',Boolean(beat));
      return {floor:1,x:spot.targetX+reach*Math.sin(angle),z:spot.targetZ+reach*Math.cos(angle),
        eyeHeight:spot.targetY+d*Math.sin(tilt)+impulse,yaw:angle+Math.PI,pitch:-tilt,lamp:camera.lamp,
        cropX,cropY,deckRange:d,tapeElapsed:ms};
    }
    if(inspected==='rollBook'){
      const registerElapsed=registerAge();
      dlg.classList.toggle('followingPencil',registerElapsed<2530);
      const angle=-.13,tilt=1.36,d=Math.max(.211,.233*innerHeight*cropY/(innerWidth*cropX));
      const reach=d*Math.cos(tilt),u=.015,c=Math.cos(angle),s=Math.sin(angle);
      return {floor:1,x:spot.targetX+reach*s+u*c,z:spot.targetZ+reach*c-u*s,
        eyeHeight:.872+d*Math.sin(tilt),yaw:angle+Math.PI,pitch:-tilt,lamp:camera.lamp,cropX,cropY,
        registerElapsed};
    }
    const angle=-.12;
    const d=Math.max(.335,.365*innerHeight*cropY/(innerWidth*cropX));
    const tilt=inspected==='deskMemo'||inspected==='broadcastLog'?1.31:1.075;
    const reach=d*Math.cos(tilt);
    return {floor:spot.floor,x:spot.targetX+reach*Math.sin(angle),z:spot.targetZ+reach*Math.cos(angle),
      eyeHeight:spot.targetY+d*Math.sin(tilt),yaw:angle+Math.PI,pitch:-tilt,lamp:camera.lamp,cropX,cropY};
  }
  function rollDialog(){
    const letters=game.mystery.roll.letters;
    const choices=letters.map((letter,i)=>'<button data-syllable="'+i+'" aria-label="'+(i+1)+'번　'+
      escapeHtml(letter)+'"><span>'+(i+1)+'</span></button>').join('');
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('roll','마지막 출석','<div class="rollNo">제 13 번</div>'+
      '<output id="spoken" aria-live="polite"></output><div class="rollKeys">'+choices+'</div>'+
      '<div class="rollFoot"><p id="rollLine" aria-live="polite"></p><div class="rollActions" id="rollActions">'+
      '<button id="undoName" data-do="undoName">지우기</button>'+
      '<button id="callName" data-do="callName">이름 부르기</button></div></div>','rollDialog');
    calling={spoken:[],pending:false,outcome:'',view:null};
    fitRoll();paintCall();
  }
  function fitRoll(){
    const {camera:glass,buttons}=WORLD.rollView(innerWidth,innerHeight);
    calling.view=glass;
    dlg.querySelectorAll('[data-syllable]').forEach((b,i)=>{
      const {x,y,size}=buttons[i];
      Object.assign(b.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});
    });
  }
  function paintCall(){
    const {spoken,pending:sent,outcome}=calling,r=game.mystery.roll;
    const answer=spoken.map(i=>r.letters[i]).join('');
    setText($('spoken'),answer.padEnd(3,'□').split('').join('　'));
    setText($('rollLine'),outcome==='released'?'「네.」　13번 '+r.letters.join('')+', 출석.':
      outcome==='retry'?MYSTERY.rollRetry:sent?'대답을 기다린다…':
      spoken.length===3?'세 글자가 거울에 번졌다. 이대로 부를까?':'명찰에 번진 화살표… 거울 위 글자도 그쪽부터 짚어 볼까?');
    dlg.classList.toggle('answering',Boolean(outcome));
    dlg.classList.toggle('rejected',outcome==='retry');
    $('rollActions').hidden=Boolean(outcome);
    for(const b of dlg.querySelectorAll('[data-syllable]'))b.disabled=sent||Boolean(outcome)||spoken.includes(+b.dataset.syllable);
    $('undoName').disabled=sent||!spoken.length;
    $('callName').disabled=sent||spoken.length!==3;
    calling.view.rollInk={letters:r.letters,order:spoken};
  }
  function typeName(index){
    if(!calling||calling.pending||calling.outcome)return;
    const {spoken}=calling;
    if(index===-1)spoken.pop();
    else if(!spoken.includes(index) && Number.isInteger(index) && index>=0 && index<3)spoken.push(index);
    paintCall();
  }
  function callName(){
    if(!calling||calling.pending||calling.outcome||calling.spoken.length!==3||pending.length>=10)return;
    calling.pending=true;paintCall();
    command('call:'+calling.spoken.map(i=>game.mystery.roll.letters[i]).join(''));
  }
  // The clock keeps running while the mirror answers. Derive the result
  // from shared state so a lost response cannot skip the hand or the scare.
  function refreshCall(action,teleported){
    const r=game.mystery.roll;
    if(teleported || game.book!==seat || !RULES.canInspect(game,own(),'rollMirror')){
      closePanel(false);return;
    }
    if(calling.outcome){
      if(game.tickAt>=calling.until){
        const done=calling.outcome==='released';
        closePanel(false);
        if(done)toast('현관에서 실내화 한 켤레가 사라졌다.');
      }
      return;
    }
    if(r.released||r.retryAt>game.tickAt){
      calling.outcome=r.released?'released':'retry';
      calling.until=r.released?r.releasedAt+2850:r.retryAt;
      paintCall();
    }else if(action.startsWith('call:') || !MYSTERY.rollReady(game,own())){
      closePanel(false);toast('거울이 흐려졌다. 불빛을 끄고 유리를 바라보자.');
    }
  }
  function timeLeft(until,now=session?game.tickAt:soloClock){
    const seconds=Math.max(0,Math.ceil((until-now)/1000));
    return Math.floor(seconds/60)+'분 '+String(seconds%60).padStart(2,'0')+'초';
  }
  // The camera moves only for the close-up. Keep the player's real pose for
  // proximity, co-op, and the return to the room. Exclude the ebony caps.
  function fitKeyboard(){
    instrument=WORLD.keyView(Math.max(1,innerWidth),Math.max(1,innerHeight));
    dlg.querySelectorAll('[data-note]').forEach((button,i)=>{
      const {polygon,cx,cy,step}=instrument.buttons[i];
      const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
      const l=Math.min(...xs),t=Math.min(...ys);
      Object.assign(button.style,{left:l+'px',top:t+'px',width:Math.max(...xs)-l+'px',height:Math.max(...ys)-t+'px',
        clipPath:'polygon('+polygon.map(([x,y])=>(x-l)+'px '+(y-t)+'px').join(',')+')'});
      Object.assign(button.firstElementChild.style,{left:cx-l+'px',top:cy-t+'px',fontSize:Math.min(26,Math.max(13,step*.35))+'px'});
      button.onpointerenter=button.onfocus=()=>{if(instrument)instrument.camera.hover=i;};
      button.onpointerleave=button.onblur=()=>{if(instrument?.camera.hover===i)delete instrument.camera.hover;};
    });
  }
  // Passing a single mark never plays a key or opens the reader's full score.
  function duetCue(){
    if(!game || game.mode!=='coop' || game.day!==2 || peerAway || netFail)return null;
    return RULES.duet(game,seat);
  }
  function showCue(id,role){
    const button=$(id);
    if(!button)return;
    const d=duetCue();
    button.hidden=!d || d.role!==role || id==='handCue' && Boolean(panel);
    if(button.hidden){
      if(button.cueKey){button.textContent='';button.cueKey='';}
      return;
    }
    const reader=role==='reader',locked=d.sent || !reader && d.asked;
    const stamp=[d.index,d.note,d.sent,d.asked,role].join(':');
    if(button.cueKey===stamp)return;
    button.cueKey=stamp;
    button.disabled=locked;
    button.setAttribute('data-state',d.sent?'sent':d.asked?'asked':'ready');
    const label=['첫째','둘째','셋째'][d.index]+' 음';
    const call=d.sent?(reader?'전했다':'동료의 답장'):reader?(d.asked?'동료가 묻는다':'수첩에 적힌 음'):
      d.asked?'답을 기다리는 중':'수첩을 든 동료에게';
    const verb=locked?'':reader?'전하기':'묻기';
    button.setAttribute('aria-label',call+' · '+label+' '+d.note+' '+verb);
    button.innerHTML='<span class="duetLetter">'+escapeHtml(d.note||'？')+'</span><span><small>'+call+
      '</small><strong>'+label+(verb?' '+verb:'')+'</strong></span>'+(locked?'':'<kbd>Q</kbd>');
  }
  function passNote(){
    const d=duetCue();
    if(!d || d.sent || (d.role==='reader' ? panel && panel!=='journal' : panel!=='piano' || d.asked))return;
    const action='cue:'+(d.role==='reader'?'send':'ask')+':'+d.index;
    if(!pending.includes(action) && retryPacket?.action!==action)command(action);
  }
  function piano(){
    clearTimeout(toastTimer);$('toast').textContent='';
    const keyboard=Object.keys(noteHz).map((n,i)=>'<button data-note="'+n+'" aria-label="'+n+', 숫자 '+(i+1)+'"><span>'+n+'<small>'+(i+1)+'</small></span></button>').join('');
    const score='<div id="fold" hidden><button id="consult" data-do="score" aria-controls="foundNotes" aria-expanded="false">악보 펼치기</button><span id="foundNotes" hidden></span></div>';
    const keys='<div class="playingKeys" role="group" aria-label="흰건반 일곱 개">'+keyboard+'</div>';
    const foot='<div class="keyFooter"><p id="pianoInfo" aria-live="polite"></p><button class="primary" id="affix" data-do="affix">뚜껑에 부적 펼치기</button></div>';
    const call='<button type="button" id="keyCue" class="duetMark" data-do="cue" aria-live="polite" hidden></button>';
    modal('piano','음악실 피아노','<div id="keyTimer"></div>'+call+keys+foot,'keyboardDialog',score);
    fitKeyboard();
    pianoStatus();
  }
  function fuseClick(){
    // The keyboard footer already announces the fuse. Leave the score clear.
    clearTimeout(toastTimer);$('toast').textContent='';
    if(!sound || document.hidden || audioCtx?.state!=='running' || !audioCtx.createBufferSource)return;
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=switchClip(false);gain.gain.value=.28;
    connectShot(source,gain);source.start();
  }
  function pianoHint(m,c){
    if(RULES.shadowInside(m))return '그림자가 문턱을 넘었다. 건반 옆까지 발소리가 들린다.';
    if(c.chalkNotes.length<2)return '앞의 두 칸에 하얀 분필 가루가 묻었다. 창가 쪽 칠판에도 이런 자국이 있었던가.';
    if(!c.mirrorNote)return c.mirrorRead?'마지막 한 칸은 물기에 번졌다. 어제 수도를 틀자 김이 서리던 화장실 거울이 떠오른다.':
      c.deskRead?'마지막 한 칸은 물기에 번졌다. 서윤이가 쪽지에 적은 화장실 거울이 떠오른다.':
      '마지막 한 칸만 물기에 번졌다. 칠판에 그려진 수도꼭지 아래 뭐가 있었더라.';
    if((session?game.tickAt:soloClock)<m.hushUntil)return '문고리를 돌린 순간, 소리가 뚝 끊겼다. 첫 음이 다시 울릴까.';
    if(RULES.supportsPianist(m,seat)){
      if(!game.book)return '건반은 잠잠한데 악보가 없다. 수첩을 찾아야 다시 읽을 수 있을 텐데.';
      if(game.book!==seat){
        const cue=duetCue();
        if(cue?.sent)return '답장이 왔다. 이 음은 어느 건반이었지?';
        if(cue?.asked)return '답을 적고 있을까. 아직 종이가 비어 있다.';
        return '건반이 잠잠하다. 수첩을 든 친구에게 한 음씩 물어볼까.';
      }
      return '건반의 떨림이 멎었다. 수첩에 이어 둔 세 음을 차례로 짚어 볼까.';
    }
    if(game.practice)return '메트로놈의 추를 멈춰 두면 건반의 떨림이 가라앉습니다.';
    if(game.mode!=='coop')return '창가의 추가 흔들릴 때마다 건반이 떨린다.';
    if(peerAway)return '동료의 기척이 끊겼다. 건반이 다시 떨린다.';
    return '짝이 창가의 추를 붙잡거나 '+(m.door==='musicRearDoor'?'뒷문':'앞문')+' 너머의 얼굴을 비춰 주면 떨림이 멎을까.';
  }
  function openLid(){
    const m=game.music;
    if(m.progress===3 && !m.sealed && m.startedAt && game.mystery.sealFit){
      showStudy(MYSTERY.sealRecord(game),'piano');return;
    }
    if(m.progress!==3 || m.sealed || !m.startedAt || MYSTERY.missingSeal(game))return;
    const buttons=WORLD.lid.names.map((name,i)=>'<button data-stamp="'+i+'" aria-label="'+name+' 인장, 숫자 '+(i+1)+'"><span>'+(i+1)+'　'+name+'</span></button>').join('');
    clearTimeout(toastTimer);$('toast').textContent='';
    modal('sealing','피아노 봉인','<div id="keyTimer"></div><div class="stampHits" role="group" aria-label="황동 인장">'+buttons+
      '</div><div class="keyFooter"><p id="sealHint" aria-live="polite"></p></div>','keyboardDialog sealDialog',
      '<button id="flipLid" data-do="flipLid"></button>');
    fitLid();
  }
  function fitLid(back=false){
    instrument=WORLD.lidView(Math.max(1,innerWidth),Math.max(1,innerHeight),back);
    for(const b of dlg.querySelectorAll('[data-stamp]')){
      const {x,y,size}=instrument.buttons[+b.dataset.stamp];
      b.hidden=back;
      Object.assign(b.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});
    }
    setText($('flipLid'),(back?'앞면 보기':'뒷면 보기')+'　N');
    stampStatus();
  }
  function stampStatus(){
    const m=game.music;
    if(m.sealed || !m.startedAt || m.progress!==3){closePanel(false);return;}
    setText($('keyTimer'),'인장 '+(m.imprints||0)+'/3　·　4회차 끝까지 '+timeLeft(RULES.finalDeadline(m)));
    sealBackText('sealHint',instrument.camera.back,
      m.lastStamp?.ok===false?'먹물이 번져 버렸다. 부적 뒷면의 첫 그림부터 다시 짚어 봐야겠다.':
      m.imprints?WORLD.lid.names[m.lastStamp.index]+' 무늬가 찍혔다. 다음 무늬는 뭐였지?':'부적 뒷면에 나란히 그려진 무늬들. 인장을 찍는 차례일까?');
  }
  function pressStamp(index){
    if(panel!=='sealing' || instrument.camera.back)return;
    command('seal:'+(game.music.imprints||0)+':'+index);
  }
  function pianoStatus(){
    if(panel==='sealing'){stampStatus();return;}
    if(panel!=='piano'||!$('pianoInfo'))return;
    const m=game.music;
    const missing=MYSTERY.missingSeal(game);
    const status=m.progress===3?'시계는 아직 간다. '+(missing||'두 조각의 먹선이 이어졌다.'):pianoHint(m,game.mystery);
    const score=RULES.scoreLine(game,seat);
    showCue('keyCue','player');
    $('fold').hidden=!score || m.progress===3;
    if($('fold').hidden)$('foundNotes').hidden=true;
    const open=!$('foundNotes').hidden;
    setText($('foundNotes'),open?score:'');
    setText($('consult'),open?'악보 접기':'악보 펼치기');
    $('consult').setAttribute('aria-expanded',String(open));
    const limit=m.due?'　·　4회차 끝까지 '+timeLeft(RULES.finalDeadline(m)):'';
    setText($('keyTimer'),'연주 '+m.round+'/4　·　건반 '+m.progress+'/3'+limit);
    const pa=game.mystery.pa;
    const quiet=pa?.mask===0 && m.progress<3;
    const used=quiet && pa.usedAt!=null && (session?game.tickAt:soloClock)-pa.usedAt<3150;
    setText($('pianoInfo'),used?'딸깍. 틀린 음이 스피커 앞에서 끊겼다. 다음엔 숨길 수 없다.':
      quiet && pa.usedAt==null?'[방송 차단 중] '+status:status);
    setText($('affix'),game.mystery.sealFit?'부적 두 조각 맞추기':'뚜껑에 부적 펼치기');
    $('affix').hidden=$('affix').disabled=m.progress!==3 || (Boolean(missing) && !game.mystery.sealFit);
    for(const b of dlg.querySelectorAll('[data-note]'))b.disabled=m.progress===3;
  }
  function keyNote(n){
    if(game.music.progress>=3)return;
    wakeAudio();tone(noteHz[n],.10,.72,0,'triangle');tone(noteHz[n]*2.006,.018,.32);
    command('note:'+n);pianoStatus();
  }
  function showReflection(open,more=false){
    // This is a local disclosure, never an entry in the save or a peer event.
    const thought=open?RULES.reflection(game,seat):'';
    const detail=thought && more?RULES.reflection(game,seat,true):'';
    $('thoughtSheet').hidden=$('question').hidden=!thought;
    setText($('question'),thought);
    $('reflect').setAttribute('aria-expanded',String(!!thought));
    setText($('reflect'),thought?'생각 접기':'생각 정리');
    $('reflectMore').hidden=!thought;
    $('reflectMore').setAttribute('aria-expanded',String(!!detail));
    setText($('reflectMore'),detail?'덧붙인 생각 접기':'조금 더 떠올려 보기');
    $('thoughtDetail').hidden=!detail;
    setText($('thoughtDetail'),detail);
  }
  // Keep pencil marks local. Never repair a missing entry from another
  // player's client or reveal the contents of an unread page.
  let pencil=[];
  function drawComparison(previous){
    const fold=$('comparison'),list=$('recordChoices'),quotes=$('recordPair');
    const {pages,selected,thought}=MYSTERY.compareRecords(game,seat,pencil);
    pencil=pencil.filter(key=>selected.some(entry=>entry.key===key));
    // Keep an active drag intact across HUD updates. Never build artwork
    // for a pair the current reader can no longer see.
    const sheet=$('rubSheet');
    const pair=selected.length===2?selected.map(p=>p.key).sort().join('-'):'';
    if(sheet.pair!==pair){
      sheet.pair=pair;
      sheet.innerHTML='';
      sheet.hidden=!pair || !RUBBING.has(pair);
      sheet.marks=null;
      if(!sheet.hidden){
        sheet.marks=previous?.pair===pair?previous.marks:new Set();
        RUBBING.sheet(pair,sheet,sheet.marks);
      }
    }
    fold.hidden=pages.length<2;
    if(fold.hidden){
      fold.open=false;list.innerHTML='';quotes.innerHTML='';list.keysRead='';
      setText($('pencilThought'),'');pencil=[];return;
    }
    const order=pages.map(p=>p.key).join('.');
    if(list.keysRead!==order){
      list.keysRead=order;
      list.innerHTML=pages.map(p=>'<button type="button" data-clue="'+p.key+'">'+escapeHtml(p.title)+'</button>').join('');
    }
    const linked=pages.filter(row=>row.linked).map(row=>row.key);
    for(const button of list.querySelectorAll('[data-clue]')){
      const match=linked.includes(button.dataset.clue);
      button.classList.toggle('pencilLink',match);
      button.setAttribute('aria-label',button.textContent+(match?' · 연필 자국':''));
      button.setAttribute('aria-pressed',String(pencil.includes(button.dataset.clue)));
    }
    const lines=selected.map(p=>'<p><b>'+escapeHtml(p.title)+'</b> '+escapeHtml(p.text)+'</p>').join('');
    if(quotes.pairText!==lines){quotes.innerHTML=lines;quotes.pairText=lines;}
    setText($('pencilThought'),thought||(linked.length?'같은 자국이 남은 제목에 연필로 밑줄을 그었다.':
      selected.length?'아직 맞닿는 흔적을 찾지 못했다.':'기록 두 개를 골라 같은 흔적을 찾아보세요.'));
    $('erasePair').hidden=!selected.length;
  }
  function pickRecord(key){
    if(panel!=='journal')return;
    if(!key)pencil=[];
    else if(pencil.includes(key))pencil=pencil.filter(k=>k!==key);
    else pencil=[...pencil.slice(-1),key];
    drawComparison();
  }
  // This page has its own clock. It cannot restart the basin scene or send
  // input to the stall, and inspecting it does not advance a solo save.
  let glassPage=null;
  const tracingEnd=5000;
  function clearGlassPage(){
    if(!glassPage)return;
    const paper=glassPage.paper;
    glassPage=null;paper.ontoggle=null;paper.open=false;paper.hidden=true;paper.innerHTML='';
  }
  function paintGlassPage(){
    const state=glassPage;
    if(!state)return;
    const {paper,ms}=state;
    const frame=MYSTERY.mirrorMemory(game,seat,ms);
    if(!frame){clearGlassPage();return;}
    const {knocks,replies,strike}=frame;
    paper.setAttribute('data-taps',knocks);
    paper.setAttribute('data-pairs',replies);
    paper.style.setProperty('--hit',state.reduced?'0':strike.toFixed(2));
    const line=['김이 찬 거울. 이쪽에서 손 하나가 올라온다.','똑.','똑, 똑.','똑, 똑, 똑. 손이 멎었다.'][knocks];
    const call=!replies?line:replies===1?'…톡. 반대편에 작은 손이 찍혔다.':'…톡, 톡. 손을 뗀 뒤에야 대답이 왔다.';
    setText($('glassCaption'),call);
    const seek=$('glassSeek');
    seek.value=String(ms);
    seek.setAttribute('aria-valuetext',replies?line+' '+call:line);
    setText($('playGlass'),state.playing?'잠시 멈춤':ms>=tracingEnd?'다시 보기':'이어 보기');
  }
  function flipGlassPage(){
    if(!glassPage?.paper.open || panel!=='journal')return;
    const state=glassPage;
    if(state.ms>=tracingEnd)state.ms=0;
    state.playing=!state.playing;
    state.last=performance.now();
    paintGlassPage();
  }
  function advanceGlassPage(t){
    const state=glassPage;
    if(!state?.playing || !state.paper.open)return;
    if(state.archived && !$('past').open){state.playing=false;paintGlassPage();return;}
    if(state.last==null){state.last=t;return;}
    const delta=t-state.last;
    if(delta<40)return;
    state.ms=Math.min(tracingEnd,state.ms+delta);
    state.last=t;
    if(state.ms===tracingEnd)state.playing=false;
    paintGlassPage();
  }
  function glassRecord(){
    if(!MYSTERY.mirrorMemory(game,seat)){clearGlassPage();return;}
    const paper=$('glassMemo');
    if(!glassPage){
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const state=glassPage={paper,reduced,ms:reduced?tracingEnd:0,playing:false,last:null,archived:false};
      paper.innerHTML=RUBBING.glass();
      paper.hidden=false;
      paper.ontoggle=()=>{
        if(glassPage!==state)return;
        state.playing=paper.open && state.ms===0 && !reduced;
        state.last=performance.now();
        paintGlassPage();
      };
      $('glassSeek').oninput=event=>{
        if(glassPage!==state)return;
        state.playing=false;
        state.ms=Number(event.target.value);
        paintGlassPage();
      };
      paintGlassPage();
    }
    if(!glassPage.archived && game.mystery.keyTaken){
      glassPage.archived=true;
      $('past').appendChild(paper);
    }
  }
  function journalText(previous){
    const {current:notes,optional,archive}=RULES.journalPages(game,seat);
    drawComparison(previous);
    showCue('pageCue','reader');
    $('extraCase').hidden=!optional;
    $('shoeStudy').hidden=!optional || !game.mystery.roll.shoes || game.mystery.roll.released;
    $('traceStudy').hidden=!optional || game.book!==seat || !MYSTERY.traceRecord(game);
    if(!optional)$('extraCase').open=false;
    setText($('extraText'),optional||'');
    if(optional)setText($('extraTitle'),'별지　13번의 이름　'+game.mystery.roll.letters.filter(Boolean).length+' / 3');
    const question=RULES.reflection(game,seat);
    if(!$('question').hidden){
      if($('journalText').textContent!==notes || $('question').textContent!==question)showReflection(false);
      else if(!$('thoughtDetail').hidden && $('thoughtDetail').textContent!==RULES.reflection(game,seat,true))
        showReflection(true);
    }
    lastPage=game.book===seat?RULES.notes(game,seat):'';
    $('past').hidden=!archive;
    if(!archive)$('past').open=false;
    setText($('oldEntries'),archive);
    glassRecord();
    $('bookBtn').classList.toggle('newPage',false);
    $('reflect').hidden=!question;
    setText($('journalText'),notes);
    const collected=$('collected'),items=MYSTERY.evidence(game,seat);
    collected.hidden=!items.length;
    const buttons=items.map(i=>'<button data-item="'+i.key+'">'+escapeHtml(i.title)+'</button>').join('');
    if(collected.innerHTML!==buttons)collected.innerHTML=buttons;
    const {sealLeft,sealRight}=game.mystery;
    const rubbing=$('sealRubbing');
    rubbing.hidden=game.day!==2 || game.book!==seat || !(sealLeft || sealRight);
    if(!rubbing.hidden){
      $('leftScrap').hidden=!sealLeft;
      $('rightScrap').hidden=!sealRight;
      rubbing.classList.toggle('apart',Boolean(game.mystery.sealFit));
      rubbing.setAttribute('aria-label',game.mystery.sealFit?'붉은 인장이 어긋난 부적':sealLeft && sealRight?'양쪽 조각의 붉은 인장이 이어진 부적':sealLeft?'부적의 왼쪽 절반':'부적의 오른쪽 절반');
    }
    $('giveBook').hidden=game.mode==='solo' || game.book!==seat;
  }
  let readingPlace=null;
  function fieldTab(map){
    return '<button class="fieldTab" data-do="'+(map?'fieldMap':'fieldNotes')+'" aria-keyshortcuts="'+(map?'M':'N')+'">'+
      '<kbd>'+(map?'M':'N')+'</kbd> '+(map?'배치도':'수첩')+'</button>';
  }
  function journal(){
    if(!game)return;
    const back=panel==='map' && readingPlace;
    readingPlace=null;
    pencil=back && back.book===game.book && back.day===game.day?back.pencil:[];
    clearTimeout(toastTimer);$('toast').textContent='';
    const reflect='<button id="reflect" data-do="reflect" aria-expanded="false" aria-controls="thoughtSheet" hidden>생각 정리</button>';
    const question='<button type="button" id="pageCue" class="duetMark" data-do="cue" aria-live="polite" hidden></button>'+
      '<section id="thoughtSheet" aria-label="생각 정리" hidden><div id="question" role="status" hidden></div>'+
      '<button type="button" id="reflectMore" data-do="reflectMore" aria-expanded="false" aria-controls="thoughtDetail" hidden></button>'+
      '<div id="thoughtDetail" role="status" hidden></div></section>';
    const past='<details id="past" hidden><summary>접어 둔 기록</summary><div id="oldEntries" class="noteBody"></div></details>';
    const scraps='<div id="sealRubbing" class="sealRubbing" role="img" hidden><i id="leftScrap" aria-hidden="true"></i><i id="rightScrap" aria-hidden="true"></i></div>';
    const extra='<details id="extraCase" hidden><summary id="extraTitle"></summary><div id="extraText" class="noteBody"></div><button id="traceStudy" data-item="wetTrace" hidden>발자국 다시 보기</button><button id="shoeStudy" data-item="rollShoes" hidden>실내화 다시 보기</button></details>';
    const tray='<div id="collected" role="group" aria-label="수집한 물건 자세히 보기" hidden></div>';
    const compare='<details id="comparison" hidden><summary>단서 대조</summary>'+
      '<div id="recordChoices" role="group" aria-label="대조할 기록 두 개"></div>'+
      '<div id="recordPair"></div><p id="pencilThought" role="status"></p><div id="rubSheet" hidden></div>'+
      '<button id="erasePair" data-do="erasePair" hidden>선택 지우기</button></details>'+
      '<details id="glassMemo" hidden></details>';
    modal('journal','괴담 수첩',question+tray+compare+scraps+'<div class="noteBody" id="journalText" aria-live="polite"></div>'+extra+past+'<div class="row"><button id="giveBook" data-do="give">곁의 동료에게 건네기</button></div>','notebook',(game.practice?'':fieldTab(true))+reflect);
    dlg.scrollTop=0;
    showReflection(false);
    journalText(back && back.book===game.book && back.day===game.day?back.rubbing:null);
    if(back && back.book===game.book && back.day===game.day){
      if(back.question && back.question===RULES.reflection(game,seat) && back.notes===$('journalText').textContent){
        showReflection(true,Boolean(back.detail && back.detail===RULES.reflection(game,seat,true)));
      }
      $('past').open=back.past;
      $('extraCase').open=back.extra;
      $('comparison').open=back.compare && !$('comparison').hidden;
      if(glassPage && back.glass){
        glassPage.ms=back.glass.ms;
        glassPage.paper.open=back.glass.open;
        paintGlassPage();
      }
      dlg.scrollTop=back.y;
    }
  }
  function pause(){
    if(!game||game.phase!=='active'||shroud)return;
    flushSolo();
    const status=session?'방 코드 <strong>'+escapeHtml(session.code)+'</strong> · 동료의 탐사는 계속됩니다.':
      game.practice?'음악실 연습은 탐사 기록에 저장되지 않습니다.':saveStatus;
    const looking=matchMedia('(pointer:coarse)').matches?
      '앞으로 걷다가 손가락을 더 위로 밀면 달립니다. 왼손으로 방향키를 밀고 오른손으로 화면을 돌려 보세요.':
      'WASD 이동 · Shift 달리기 · 마우스 또는 화면 드래그로 시점 조절<br>← → 좌우 보기 · I 위 보기 · K 아래 보기 · Home 정면 보기<br>E 조사 · F 손전등 · N 수첩 · M 배치도';
    modal('pause','탐사 메뉴','<p>'+status+'</p><p>'+looking+'</p><p>방 안에서 문 옆 스위치를 보고 조사하면 형광등을 켜거나 끌 수 있습니다.</p><div class="row"><button class="primary" data-do="close">계속 탐사</button><button data-do="home">제목 화면으로</button></div>');
  }
  function castHud(clock){
    const cue=$('castCue'),m=game.science;
    const still=m.watched && m.stoppedAt!=null && clock-m.stoppedAt<1300;
    const urgent=m.due && clock>=m.due-4000;
    const contact=m.strikeAt!=null && clock>=m.strikeAt-2200;
    const step=m.stepAt!=null && clock>=m.stepAt && clock-m.stepAt<730;
    const moving=m.due && (step||urgent||m.strikeAt!=null && clock>=m.due-10000);
    cue.hidden=Boolean(panel||own().trapped||game.day!==1||m.sealed||(!still&&!moving)||
      WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='science');
    if(cue.hidden)return;
    const angle=Math.atan2(m.x-camera.x,m.z-camera.z)-camera.yaw;
    const side=Math.cos(angle)<-.72?'back':Math.sin(angle)>.54?'left':Math.sin(angle)<-.54?'right':'front';
    const where={left:'왼쪽에서',right:'오른쪽에서',front:'앞쪽에서',back:'등 뒤에서'}[side];
    const partner=m.pursuing && m.pursuing!==seat;
    cue.setAttribute('data-side',side);
    cue.setAttribute('data-state',still?'still':urgent?'danger':'moving');
    setText($('castSound'),still?'빛이 닿자 유리눈이 멎었다.':
      partner && urgent?'동료를 노리고 있다. 모형의 얼굴을 비춰!':
      contact?(side==='back'?'등 뒤다. 돌아서서 손전등을 비춰!':'닿을 것 같다. 손전등으로 얼굴을 비춰!'):
      urgent?where+' 긁는 소리가 커진다. 얼굴을 비춰!':
      m.strikeAt?where+' 플라스틱이 삐걱거린다.':'달각. '+where+' 무언가 끌린다.');
  }
  function passingHud(clock){
    if(panel || own().trapped || !game.afterSteps || WORLD.roomAt(camera.floor,camera.x,camera.z)?.id!=='corridor'+camera.floor)return;
    const pace=RULES.followingPace(game,seat,clock);
    const trail=RULES.followingSteps(game,camera.floor,clock);
    if(!pace && (!trail || clock-trail.at>5900 || game.mystery.roll.traceAt>=trail.at))return;
    const dx=pace?pace.dx:trail.x+trail.side*(13-trail.count)*.53-camera.x;
    const dz=pace?pace.dz:trail.z+trail.side*(trail.count%2?.096:-.096)-camera.z;
    if(Math.hypot(dx,dz)>7)return;
    const angle=Math.atan2(dx,dz)-camera.yaw;
    const side=Math.cos(angle)<-.72?'back':Math.sin(angle)>.54?'left':Math.sin(angle)<-.54?'right':'front';
    const cue=$('castCue');
    cue.hidden=false;
    cue.setAttribute('data-state','passing');
    cue.setAttribute('data-side',side);
    const owner=trail?.owner===seat;
    const note=pace?'한 걸음마다 젖은 소리가 한 번 더 난다.':
      trail.count<10 && owner?'난 멈췄는데.':!trail.settled?'찰박, 찰박. 누가 옆을 지나간다.':
      game.mystery.roll.trace?'종이 울리던 날과 똑같은 자국이다.':'마지막 한 발만 마르지 않는다.';
    setText($('castSound'),note);
  }
  // Consult the player's position, never the close-up camera. A reader in
  // a safe room can hear the bell while someone else is already being chased.
  function readingWarning(clock,phase){
    const strip=$('readingBell');
    const reader=own();
    if(game.phase!=='active' || reader.trapped || !panel ||
       !(panel==='glass' || session && ['inspect','map','journal','pause'].includes(panel))){
      strip.hidden=true;return;
    }
    function show(state,detail,call){
      strip.hidden=false;
      strip.setAttribute('data-phase',state);
      // Only the call is an alert. Updating the clock must not speak every second.
      setText($('readingTime'),detail);
      setText($('readingCall'),call);
    }
    if(session && netFail)return show('danger','연결 지연','서버 응답을 기다리고 있다.');
    const room=WORLD.roomAt(reader.floor,reader.x,reader.z)?.id;
    const g=game.science,m=game.music;
    if(game.day===1 && room==='science' && !g.sealed && !g.watched && g.due && g.pursuing &&
       (clock>=g.due-4000 || g.strikeAt!=null && clock>=g.strikeAt-4000)){
      return show('danger','과학실',g.pursuing===seat?'모형이 내 쪽으로 온다.':'모형이 동료를 노린다.');
    }
    if(phase && phase!=='clear'){
      return show(phase,$('bellDetail').textContent,room==='corridor'+reader.floor?'발을 움직이지 마.':'복도로 나가지 마.');
    }
    const partner=Object.values(game.players).find(p=>p.id!==seat);
    if(partner?.trapped){
      const e=game.lockup,age=clock-(e?.knockAt??-Infinity);
      const knock=e?.id===partner.id && e.freedAt==null && !partner.away && age>=0 && age<1450;
      return show('danger','2-B 사물함',knock?'똑, 똑. 동료의 신호다.':'동료가 갇혀 있다.');
    }
    if(phase==='clear')return show(phase,'방송 종료','종이 멎었다.');
    if(game.day===2 && m.due && !m.sealed){
      const end=RULES.finalDeadline(m),inside=RULES.shadowInside(m);
      const call=m.progress===3?'인장 '+(m.imprints||0)+'/3':clock<m.hushUntil?'문고리 너머의 정적':
        m.guardBy?'문틈을 비추고 있다.':m.steadyBy?'추를 잡고 있다.':
        inside?'그림자가 문턱을 넘었다.':'그림자가 다가온다.';
      return show(inside || end-clock<=15000?'danger':'music','4회 종료까지 '+timeLeft(end,clock),call);
    }
    strip.hidden=true;
  }
  function bellHud(clock){
    const phase=RULES.bellPhase(game,clock),cue=$('bellCue');
    cue.hidden=!phase||own().trapped;
    if(cue.hidden){readingWarning(clock,phase);return;}
    cue.setAttribute('data-phase',phase);
    const warning=phase==='warning',clear=phase==='clear';
    const seconds=Math.ceil(((warning?game.bell.ringAt:game.bell.endAt)-clock)/1000);
    const hall=WORLD.roomAt(camera.floor,camera.x,camera.z)?.id==='corridor'+camera.floor;
    setText($('bellDetail'),clear?'방송 종료':warning?'하교 종까지 '+seconds+'초':'하교 종　'+seconds+'초');
    const trail=hall && RULES.dismissalTrail(game,camera.floor,clock);
    const marked=trail && trail.stoppedAt==null;
    let call='종이 멎을 때까지 복도로 나가지 마.';
    if(clear)call=marked && !game.mystery.roll.trace?'종이 멎었다. 마지막 발자국이 남았다.':'종이 멎었다. 이제 걸어도 돼.';
    else if(hall && warning)call='지금 멈춰. 발소리를 듣고 있어.';
    else if(marked && trail.count>4){
      const dx=trail.targetX-camera.x,dz=trail.targetZ-camera.z;
      const angle=Math.atan2(dx,dz)-camera.yaw;
      const where=Math.cos(angle)<-.72?'뒤쪽':Math.sin(angle)>.48?'왼쪽':Math.sin(angle)<-.48?'오른쪽':'눈앞';
      call='발은 그대로. '+where+' 바닥에 물소리가 난다.';
    }else if(hall)call='종이 멎을 때까지 움직이지 마.';
    setText($('bellCall'),call);
    readingWarning(clock,phase);
  }
  function lockerHint(clock){
    const e=game.lockup;
    if(!Number.isFinite(e?.firstKnockAt) || e.freedAt!=null)return '';
    const age=clock-e.firstKnockAt,driven=e.drivenAt!=null,roll=game.mystery.roll;
    if(age<300 || !game.players[e.id]?.trapped)return '';
    if(e.id!==seat){
      if(driven && clock-e.drivenAt<2250)return '형체가 물러난다. 가운데 철문을 열자.';
      if(!driven && age<5400 && WORLD.roomAt(camera.floor,camera.x,camera.z)?.id==='empty2')
        return '누가 철문 앞에 서 있다. 통풍구를 손전등으로 비춰 보자.';
      return '';
    }
    if(!game.practice && !roll.released){
      if(roll.vent && !camera.lamp)return camera.pitch<-.37?'빨간 동그라미가 수첩에 옮겨졌다.':'통풍구 아래 쪽지가 바뀌었다. 내려다보자.';
      if(!roll.vent && age<5400){
        if(!camera.lamp)return '철문 아래서 종이 긁는 소리가 난다.';
        return driven?'얼굴이 사라졌다. 손전등을 끄고 쪽지를 보자.':'「눈이 마주치면 손전등을 꺼.」';
      }
    }
    if(driven && clock-e.drivenAt<2000)return '바깥에서 비친 불빛에 얼굴이 물러났다.';
    return '';
  }
  function hud(force=false) {
    if(!game||!own()||departure||shroud)return;
    const t=performance.now();if(!force && t<hudAt)return;hudAt=t+140;
    setText($('chapter'),game.practice?'음악실 봉인 연습':game.day+'일차');
    setText($('motionLabel'),own().trapped?'시선':'이동');
    $('aim').hidden=own().trapped;
    $('use').classList.toggle('inLocker',own().trapped);
    if(game.book!==seat)lastPage='';
    $('bookBtn').classList.toggle('newPage',game.book===seat && lastPage!==RULES.notes(game,seat));
    const a=game.science.sealed,b=game.music.sealed;
    $('seal1').classList.toggle('on',a);$('seal2').classList.toggle('on',b);
    setText($('sealed'),'봉인 '+(+a + +b)+' / 2');setText($('objective'),RULES.objective(game,seat));
    const clock=session?game.tickAt:soloClock,m=game.music;
    bellHud(clock);castHud(clock);showCue('handCue','reader');
    if(game.day===2)passingHud(clock);
    $('musicCue').hidden=!m.due || m.sealed || game.phase!=='active';
    if (!$('musicCue').hidden) {
      const cue=clock<m.hushUntil?'문고리 너머의 정적':m.steadyBy?'메트로놈 고정':m.guardBy?'문틈 주시 중':'피아노 연주';
      setText($('musicCue'),m.progress===3?'봉인까지 남은 시간　'+timeLeft(RULES.finalDeadline(m)):
        cue+'　'+m.round+' / 4 · 이번 곡 '+timeLeft(m.due));
    }
    pianoStatus();
    const other=Object.entries(game.players).find(([key])=>key!==seat)?.[1];
    const knockAge=clock-(game.lockup?.knockAt??-Infinity);
    const helper=own().trapped && other && !other.trapped && other.floor===WORLD.lockup.floor &&
      Math.hypot(other.x-WORLD.lockup.x,other.z-WORLD.lockup.z)<2.2;
    const warning=lockerHint(clock);
    setText($('partner'),other&&peerAway?'동료 연결이 끊겼다. 괴담은 계속된다.':warning?warning:
      other?.fitting && !game.science.installed?(RULES.pinSupported(game,other.id)?
        '동료가 핀을 맞추고 있다. 불빛을 유지하자.':'동료가 핀을 맞추고 있다. 모형의 얼굴을 비추자.'):
      other?.trapped && knockAge>=0 && knockAge<1450?'똑, 똑. 2-B 분실물 사물함이 울린다.':
      helper?'철문 바로 앞에 동료가 있다.':'');
    updateAim(clock);
    setText($('lightBtn'),'손전등 '+(camera.lamp?'켬':'끔'));
  }
  // Reading the context is cheap. Keep the prompt on the same camera sample
  // as E instead of waiting for a whole HUD refresh after a fast turn.
  let aimChanged=true;
  function updateAim(clock){
    aimChanged=false;
    const ctx=RULES.context(game,seat,pose());
    const door=ctx?.target==='washKnock' && game.day===1 && game.mystery.knockBy===seat;
    const opening=ctx?.target==='heartCabinet' && MYSTERY.cabinetMoving(game,clock);
    $('use').classList.toggle('belowPrint',ctx?.target==='dutyPane'||ctx?.target==='chalkCode');
    $('use').hidden=!ctx?.label || game.phase!=='active'||opening||Boolean(door&&game.mystery.responseAt);
    if(ctx?.label)setText($('use').querySelector('span'),door?ctx.label+' · '+game.mystery.knocks+'번 울림':ctx.label);
    $('aim').classList.toggle('inReach',!$('use').hidden);
  }
  const roomLore={restroom:'서쪽 벽을 따라 세면대가 놓여 있다.',stairs1:'중간 계단참에서 돌아서면 2층으로 이어진다.',stairs2:'중간 계단참에서 돌아서면 1층으로 이어진다.',infirmary:'창가에 침대가 늘어서 있다.',broadcast:'숙직일지를 쓰던 방. 낡은 방송 마이크가 남아 있다.',entrance:'신발장과 벤치가 놓인 출입구.',class1a:'창가에 청소도구가 남아 있다.',class1b:'책걸상이 쓰러지고 종이가 흩어져 있다.',class1c:'칠판에 빗금이 끝없이 그어져 있다.',class2a:'교탁을 향해 줄 맞춘 책상들이 놓여 있다.',east1:'교사 동쪽 끝의 계단.',east2:'교사 동쪽 끝의 계단.',music:'문 너머로 피아노 연주가 들린다.',science:'표본장 너머에 준비실이 딸려 있다.',art:'창가에 이젤과 작업대가 남아 있다.',empty2:'창문이 판자로 막혀 있다.',corridor1:'남쪽 창으로 운동장이 보인다.',corridor2:'음악실에서 동쪽 계단까지 이어진다.'};
  function refreshPlanLatch(){
    const note=$('planLatch');
    if(!note || !game || game.practice)return;
    // Record only the party's own interactions, never an unseen solution.
    const known=game.eastOpen || !!game.eastLatch;
    note.hidden=!known;
    if(known)setText(note,game.eastOpen?'비상계단 · 사슬 풀림':'비상계단 · 사슬이 걸려 있다');
  }
  function sizePlan(){
    const scroll=dlg.querySelector('.mapScroll'),note=$('panNote');
    if(!scroll || !note)return;
    const wide=scroll.scrollWidth>scroll.clientWidth+1;
    note.hidden=!wide;
    scroll.tabIndex=wide?0:-1;
    if(wide){
      setText(note,matchMedia('(pointer:coarse)').matches?'좌우로 밀어 보기':'배치도를 선택하고 ← → 키로 이동');
      return scroll;
    }
  }
  function openMap(initial=true) {
    const campaign=Boolean(game && !game.practice);
    const pan=!initial && campaign?dlg.querySelector('.mapScroll')?.scrollLeft:undefined;
    if(initial){
      readingPlace=panel==='journal'?{y:dlg.scrollTop,past:$('past').open,extra:$('extraCase').open,
        question:$('question').textContent,detail:$('thoughtDetail').textContent,notes:$('journalText').textContent,
        compare:$('comparison').open,pencil,book:game.book,day:game.day,
        glass:glassPage?{ms:glassPage.ms,open:glassPage.paper.open}:null,
        rubbing:{pair:$('rubSheet').pair,marks:$('rubSheet').marks}}:null;
      const loan=campaign && MYSTERY.loanSlip(game,seat);
      mapFloor=loan?.mine?2:game?camera.floor:2;
      selectedRoom=game?WORLD.roomAt(camera.floor,camera.x,camera.z)?.id:'music';
    }
    const f=WORLD.floors[mapFloor],sx=18,p=6;
    const room=f.rooms.find(r=>r.id===selectedRoom)||f.rooms[0];
    const fixtures=campaign?[]:f.props.filter(o=>o.solid && o.w>=.7).map(o=>WORLD.propBounds(o,game?.washroom));
    const solids=fixtures.map(o=>'<rect x="'+((o.x-o.hw)*sx+p)+'" y="'+((o.z-o.hd)*sx+p)+'" width="'+o.hw*2*sx+'" height="'+o.hd*2*sx+'" fill="#98ae96" opacity=".16" stroke="#b2c6a7" stroke-width="1"/>').join('');
    const paths=WORLD.routes[mapFloor];
    const legs=!campaign&&routes?paths.map(path=>'<polyline points="'+path.map(([x,z])=>(x*sx+p)+','+(z*sx+p)).join(' ')+'" stroke="#a1c899" opacity=".8" stroke-dasharray="4 4" stroke-width="1.5" fill="none"/>').join(''):'';
    const stairPlans=WORLD.stairs.map(stair=>{
      const landing=stair.landing;
      const [first,second]=mapFloor===1?stair.flights:[stair.flights[1],stair.flights[0]];
      const startX=(first.x1+first.x2)/2,endX=(second.x1+second.x2)/2;
      const turnZ=(landing.z1+landing.z2)/2,endZ=second.z2-.18;
      let treads='';
      for(const flight of stair.flights){
        for(let step=0;step<=flight.steps;step++){
          const z=flight.z1+(flight.z2-flight.z1)*step/flight.steps;
          treads+='M'+flight.x1+' '+z+'H'+flight.x2;
        }
      }
      return '<g transform="translate('+p+' '+p+') scale('+sx+')" fill="none"><rect x="'+landing.x1+'" y="'+landing.z1+'" width="'+(landing.x2-landing.x1)+'" height="'+(landing.z2-landing.z1)+'" fill="#96aa97" fill-opacity=".15"/><path d="'+treads+'" stroke="#96aa97" opacity=".48" stroke-width=".05"/><path d="M'+startX+' '+endZ+'V'+turnZ+'H'+endX+'V'+endZ+'m-.26,-.46l.26,.46 .26,-.46" stroke="#c8d5aa" stroke-width=".10" stroke-linejoin="round"/></g>';
    }).join('');
    const rooms=f.rooms.map(r=>{
      const x=r.x1*sx+p,z=r.z1*sx+p,w=(r.x2-r.x1)*sx,h=(r.z2-r.z1)*sx;
      const fill=!campaign && r.id===room.id?'#485746':'#1d2b24';
      const text=r.name.replace('동쪽 비상계단','비상계단').replace('과학실 · 준비실','과학실');
      const labelY=/^(stairs|east)/.test(r.id)?z+h-7:z+h/2+4;
      const group=campaign?'<g>':'<g tabindex="0" role="button" aria-label="'+r.name+'" data-room="'+r.id+'" style="cursor:pointer">';
      const size=campaign?Math.min(16,(w-7)/text.length):11;
      return group+'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/><text x="'+(x+w/2)+'" y="'+labelY+'" text-anchor="middle" style="font-size:'+size+'px;paint-order:stroke;stroke:#243027;stroke-width:3px">'+text+'</text></g>';
    }).join('');
    const walls=f.walls.map(w=>'<line x1="'+(w.x1*sx+p)+'" y1="'+(w.z1*sx+p)+'" x2="'+(w.x2*sx+p)+'" y2="'+(w.z2*sx+p)+'" stroke="#aeb9a5" stroke-width="2.4"/>').join('');
    const soundSpot=WORLD.spots.piano;
    const rings=!campaign&&mapFloor===2&&showSounds&&(!game||!game.music.sealed)?[24,42].map(r=>'<circle cx="'+(soundSpot.targetX*sx+p)+'" cy="'+(soundSpot.targetZ*sx+p)+'" r="'+r+'" fill="none" stroke="#d09d86" opacity=".56" stroke-dasharray="3 4"/>').join(''):'';
    const pos=(point,color)=>'<circle cx="'+(point.x*sx+p)+'" cy="'+(point.z*sx+p)+'" r="4.5" fill="'+color+'" stroke="#111" stroke-width="1.5"/>';
    const dots=!campaign && game && camera.floor===mapFloor?pos(camera,'#e0eea4'):'';
    const tab=n=>'<button data-floor="'+n+'" aria-pressed="'+(n===mapFloor)+'" class="'+(mapFloor===n?'activeTab':'')+'">'+n+'층</button>';
    const depth=campaign?Math.max(...f.rooms.map(r=>r.z2)):WORLD.depth;
    const viewBox='0 0 '+(WORLD.width*sx+2*p)+' '+(depth*sx+2*p);
    const practice=!game&&room.id==='music'?'<button class="primary" data-do="musicPractice">음악실 봉인 연습</button>':'';
    const panes=f.windows.map(w=>'<line x1="'+((w.x-w.width/2)*sx+p)+'" x2="'+((w.x+w.width/2)*sx+p)+'" y1="'+(w.z*sx+p)+'" y2="'+(w.z*sx+p)+'" stroke="'+(w.kind==='yard'?'#81cdd7':'#71978f')+'" stroke-width="4"/>').join('');
    const previewTools=campaign?'':'<button data-do="rings" aria-pressed="'+showSounds+'">소리 반경 '+(showSounds?'켬':'끔')+'</button><button data-do="routes" aria-pressed="'+routes+'">동선 '+(routes?'켬':'끔')+'</button>';
    const controls='<div class="tabbar">'+tab(1)+tab(2)+previewTools+(campaign?'<span id="planLatch" hidden></span>':'')+'</div>';
    const scrollable=campaign?' tabindex="0" role="region" aria-label="층별 배치도, 좌우로 이동"':'';
    const drawing='<div class="mapScroll"'+scrollable+'><svg viewBox="'+viewBox+'" aria-label="'+mapFloor+'층 배치도">'+rooms+'<g pointer-events="none">'+solids+stairPlans+legs+rings+walls+panes+dots+'<g id="slipMarks"></g></g></svg></div>';
    if(campaign){
      modal('map','교사 배치도',controls+'<div class="maplayout floorPlan">'+drawing+'</div>'+
        '<p id="panNote" hidden>좌우로 밀어 보기</p>'+loanTray(),'mapDialog',fieldTab(false));
      const scroll=sizePlan();
      if(scroll)scroll.scrollLeft=pan??((camera.x*sx+p)/(WORLD.width*sx+2*p)*scroll.scrollWidth-scroll.clientWidth/2);
      refreshPlanLatch();refreshSlips();return;
    }
    let description=roomLore[room.id]||'중앙 복도로 이어지는 공간입니다.';
    if(game?.day===1 && (room.id==='music'||room.id==='corridor2'))description=room.id==='music'?'피아노 뚜껑 위에 먼지가 앉아 있다.':'복도 건너 과학실에서 플라스틱이 부딪히는 소리가 난다.';
    if(game?.day===2 && room.id==='science')description='어젯밤 덮은 흰 천 아래, 인체모형이 고요히 서 있다.';
    const inspector='<aside><small>선택한 공간</small><h3>'+room.name+'</h3><p>'+description+'</p>'+practice+'</aside>';
    const body=controls+'<div class="maplayout">'+drawing+inspector+'</div><p class="maplegend">'+(game?'연두색 점은 내 위치 · ':'')+'밝은 파란 선은 운동장 창문입니다.</p>';
    modal('map','교사 배치도',body,'mapDialog');
  }
  function lamp(){if(!game)return;camera.lamp=!camera.lamp;tone(camera.lamp?200:140,.025,.06);hud(true);}
  function newSolo(){
    replaceTarget=readSlot()?.raw;
    if(!replaceTarget){startSolo();return;}
    modal('newGame','새로 시작할까요?','<p>이 브라우저의 혼자 탐사 기록이 새 기록으로 바뀝니다.</p><div class="row"><button class="primary" data-do="close">취소</button><button data-do="replaceSolo">새로 시작</button></div>');
  }
  $('solo').onclick=newSolo;$('continueSolo').onclick=continueSolo;$('party').onclick=()=>party();$('previewMap').onclick=()=>openMap();
  $('mapBtn').onclick=()=>openMap();$('bookBtn').onclick=()=>journal();$('lightBtn').onclick=lamp;
  $('use').onclick=interact;$('pause').onclick=pause;
  $('handCue').onclick=passNote;
  showSound();
  $('audio').onclick=()=>{
    sound=!sound;saveSound();showSound();
    if(sound){wakeAudio();tone(330,.025,.11);}else silenceOutput();
  };
  $('quality').onclick=()=>{quality=quality==='normal'?'low':'normal';$('quality').textContent='화질 '+(quality==='normal'?'기본':'저사양');sceneSize();};
  dlg.addEventListener('submit',e=>{if(e.target.id==='joinForm'){e.preventDefault();enterRoom(true);}});
  dlg.addEventListener('click',e=>{
    if(shroud){showSecondDay();lockMouse();return;}
    const b=e.target.closest('button,[data-room]');if(!b)return;
    if(b.dataset.item){inspectItem(b.dataset.item);return;}
    if(b.dataset.clue){pickRecord(b.dataset.clue);return;}
    if(b.dataset.line!==undefined){flipLine(Number(b.dataset.line));return;}
    if(b.dataset.slip){chooseSlip(b.dataset.slip);return;}
    if(b.dataset.note){keyNote(b.dataset.note);return;}
    if(b.dataset.stamp!==undefined){pressStamp(+b.dataset.stamp);return;}
    if(b.dataset.tape){operateDeck(b.dataset.tape);return;}
    if(b.dataset.syllable!==undefined){typeName(+b.dataset.syllable);return;}
    if(b.dataset.floor){mapFloor=Number(b.dataset.floor);selectedRoom=WORLD.floors[mapFloor].rooms[0].id;openMap(false);return;}
    if(b.dataset.room){selectedRoom=b.dataset.room;openMap(false);return;}
    switch(b.dataset.do){
      case 'reconnect':resumeRoom();break;
      case 'fieldMap':openMap();break;
      case 'fieldNotes':journal();break;
      case 'compareCard':
        if(panel==='inspect' && inspected==='loanCard' && game.book===seat && game.day===1){
          journal();
          pickRecord('card');
          $('comparison').open=true;
          $('recordChoices').querySelector('[data-clue="card"]')?.focus();
        }
        break;
      case 'erasePair':pickRecord();break;
      case 'playGlass':flipGlassPage();break;
      case 'tiltClock':tiltClock();break;
      case 'cue':passNote();break;
      case 'skipDeparture':if(panel==='departure')showConclusion();break;
      case 'turnTag':turnTag();break;
      case 'pinLeft':rotatePin(-1);break;
      case 'pinRight':rotatePin(1);break;
      case 'lockPin':lockPin();break;
      case 'sweepGlass':sweepGlass();break;
      case 'flipHeart':
        if(study && inspected==='heart'){
          study.flip=!study.flip;study.tilt=study.flip?1.42:1.28;study.turn=0;heartText();
        }
        break;
      case 'rotatePaper':movePaper(0,true);break;
      case 'raisePaper':movePaper(-1);break;
      case 'lowerPaper':movePaper(1);break;
      case 'flipSeal':
        if(study && inspected==='sealPair' && !game.mystery.sealFit){
          study.flip=!study.flip;study.tilt=1.49;study.turn=0;sealText();
        }
        break;
      case 'turnLeft':turnItem(-.52,0);break;
      case 'turnRight':turnItem(.52,0);break;
      case 'focusHeel':
        if(study && inspected==='wetTrace'){
          study.zoom=!study.zoom;study.turn=0;study.tilt=study.zoom?1.49:1.39;traceText();
        }
        break;
      case 'checkSoles':
        if(study && inspected==='wetTrace' && game.book===seat && game.mystery.roll.shoes && MYSTERY.traceRecord(game)){
          showStudy(MYSTERY.shoeRecord(game));study.flip=true;study.tilt=1.38;study.turn=0;updateSoles();
        }
        break;
      case 'seeTrace':
        if(study && inspected==='rollShoes' && game.book===seat && MYSTERY.traceRecord(game))showStudy(MYSTERY.traceRecord(game));
        break;
      case 'flipShoe':
        if(study && inspected==='rollShoes'){
          study.flip=!study.flip;study.tilt=study.flip?1.28:.82;
          study.compare=0;updateSoles();
        }
        break;
      case 'traceCompare':
        if(study?.flip && inspected==='rollShoes' && game.mystery.roll.trace){
          study.compare=study.compare===0?-1:study.compare<0?1:0;
          updateSoles();
        }
        break;
      case 'flipKey':moveKey(true);break;
      case 'focusKey':moveKey(false);break;
      case 'resetItem':
        if(study?.scraps)break;
        if(study){resetStudy();if(inspected==='rollShoes')updateSoles();if(inspected==='heart')heartText();if(inspected==='sealPair')sealText();}
        if(study && inspected==='stallKey')keyText();
        if(study && inspected==='wetTrace')traceText();
        break;
      case 'close':closePanel();break;case 'home':home();break;case 'create':enterRoom(false);break;case 'solo':newSolo();break;
      case 'openNotes':
        journal();
        if((inspected.startsWith('roll')||inspected==='wetTrace')&&!$('extraCase').hidden){
          $('extraCase').open=true;$('extraCase').scrollIntoView({block:'nearest'});
        }
        break;
      case 'replaceSolo':
        if(readSlot()?.raw!==replaceTarget){
          home();toast('다른 탭에서 탐사 기록이 바뀌었습니다. 다시 확인하세요.');
        }else startSolo();
        break;
      case 'undoName':typeName(-1);break;
      case 'callName':callName();break;
      case 'musicPractice':startSolo(true);break;
      case 'copy':navigator.clipboard?.writeText(session.code).then(()=>toast('방 코드를 복사했습니다.')).catch(()=>toast('친구에게 화면의 방 코드를 알려주세요.'));break;
      case 'score':$('foundNotes').hidden=!$('foundNotes').hidden;pianoStatus();break;
      case 'reflect':
        showReflection($('question').hidden);
        // The sticky header can open the thought from the end of a long page.
        if(!$('question').hidden)dlg.scrollTop=0;
        break;
      case 'reflectMore':showReflection(!$('question').hidden,$('thoughtDetail').hidden);break;
      case 'give':command('give');break;
      case 'affix':openLid();break;
      case 'flipLid':fitLid(!instrument.camera.back);break;
      case 'rings':showSounds=!showSounds;openMap(false);break;
      case 'routes':routes=!routes;openMap(false);break;
    }
  });
  function look(dx,dy,scale){
    if(dx||dy)aimChanged=true;
    camera.yaw-=dx*scale;camera.pitch=Math.max(-1.25,Math.min(1.25,camera.pitch-dy*scale));
    if(own()?.trapped){
      camera.yaw=Math.max(-.78,Math.min(.78,camera.yaw));
      camera.pitch=Math.max(-1.1,Math.min(.59,camera.pitch));
    }
  }
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&isPlaying())look(e.movementX,e.movementY,.0023);});
  $('overlay').onpointerdown=e=>{
    if(wiping && !wiping.demo && !drag && e.target===$('overlay') && e.button===0){
      e.preventDefault();endStroke();drag={id:e.pointerId};touchGlass(e);return;
    }
    if(!study||panel!=='inspect'||drag||e.target!==$('overlay')||e.button!==0)return;
    if(study.scraps){e.preventDefault();grabPaper(e);return;}
    e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(inspected==='rollShoes' && study.flip && game.mystery.roll.trace)drag.sole=true;
  };
  canvas.onpointerdown=e=>{
    if(!isPlaying() || e.button!==0 || drag || document.pointerLockElement===canvas)return;
    wakeAudio();canvas.focus({preventScroll:true});
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(e.pointerType==='mouse')lockMouse();
  };
  // Drag events bubble to the window even after the pointer leaves the canvas.
  // A pointer lock supplies its own relative mouse events when granted.
  window.addEventListener('pointermove',e=>{
    if(padPointers.has(e.pointerId)){
      if(!e.buttons || !isPlaying()){releasePointer(e);return;}
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
      // Keep tracking a finger crossing the gaps. Leaving the pad stops
      // walking but the same finger can steer again without a fresh press.
      const next=hit?.dataset.key||'';
      if(next!==padPointers.get(e.pointerId)){
        padPointers.set(e.pointerId,next);
        paintPad();
      }
      return;
    }
    if(wiping && e.pointerId===drag?.id){
      if(e.buttons)touchGlass(e);else releasePointer(e);
      return;
    }
    if(study && panel==='inspect' && e.pointerId===drag?.id){
      if(!e.buttons){drag=null;return;}
      if(drag.paper){
        const delta=e.clientY-drag.y;
        if(Math.hypot(e.clientX-drag.x,delta)>=6)drag.moved=true;
        if(drag.moved)drag.offset=Math.max(-3,Math.min(3,study.scraps.dy+delta/drag.scale));
        return;
      }
      if(drag.sole){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
        drag.sole=false;
      }
      if(study.fitting){
        const steps=Math.trunc((e.clientX-drag.x)/36);
        drag.x+=steps*36;rotatePin(steps);return;
      }
      turnItem((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.008);
      drag.x=e.clientX;drag.y=e.clientY;return;
    }
    if(!isPlaying()||document.pointerLockElement===canvas||e.pointerId!==drag?.id)return;
    if(!e.buttons){drag=null;return;}
    look(e.clientX-drag.x,e.clientY-drag.y,.004);drag.x=e.clientX;drag.y=e.clientY;
  });
  function releasePointer(e){
    if(drag?.id===e.pointerId){
      if(drag.paper && study?.scraps && e.type==='pointerup'){
        const change=Math.round(drag.offset)-study.scraps.dy;
        const rotate=!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
        const held=paperPose();
        drag=null;movePaper(change,rotate,held);
      }
      if(drag?.sole && e.type==='pointerup' && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)tapSole(e.clientX,e.clientY);
      drag=null;endStroke();
    }
    if(padPointers.delete(e.pointerId))paintPad();
  }
  for(const eventName of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(eventName,releasePointer);
  document.addEventListener('pointerlockchange',()=>{drag=null;if(!document.pointerLockElement && isPlaying())pause();});
  const padKeys=document.querySelectorAll('[data-key]');
  function paintPad(){
    // Lifting the thumb ends the gesture. Missing a key only stops movement,
    // so the thumb can still slide back onto Sprint without a second tap.
    $('hud').classList.toggle('padHeld',padPointers.size>0 && !own()?.trapped);
    padKeys.forEach(b=>b.classList.toggle('pressed',held(b.dataset.key)));
  }
  function resetPad(){
    if(!padPointers.size)return;
    padPointers.clear();paintPad();
  }
  padKeys.forEach(b=>{
    b.onpointerdown=e=>{
      if(!isPlaying() || e.button!==0)return;
      e.preventDefault();
      // Window listeners still handle steering if capture is unavailable.
      try{b.setPointerCapture?.(e.pointerId);}catch{}
      padPointers.set(e.pointerId,b.dataset.key);paintPad();
    };
  });
  window.addEventListener('blur',()=>{keys.clear();resetPad();drag=null;if(game?.mode==='solo' && isPlaying())pause();});
  document.addEventListener('visibilitychange',()=>{
    if(glassPage)glassPage.last=null;
    lastTime=0;invalidateScene();
    if(departure)departure.last=null;
    if(shroud)shroud.last=null;
    if(document.hidden){
      keys.clear();resetPad();drag=null;silenceOutput();heardWash=false;
      if(game?.mode==='solo' && isPlaying())pause();
    }else enableOutput();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && e.repeat)return;
    if(shroud && e.key!=='Tab'){
      if(e.code==='Space'||e.code==='KeyE'||e.key==='Escape'){
        e.preventDefault();
        if(!e.repeat){showSecondDay();if(e.key!=='Escape')lockMouse();}
      }
      return;
    }
    if(departure && (panel==='departure'||e.repeat) && (e.code==='Space'||e.code==='KeyE'||e.key==='Escape')){
      e.preventDefault();
      if(!e.repeat)showConclusion();
      return;
    }
    if(panel && e.key==='Tab' && panel!=='home'){
      const items=[...dlg.querySelectorAll('button:not(:disabled),input,summary,[tabindex="0"]')].filter(el=>el.getClientRects().length);
      if(items.length && ((e.shiftKey&&[items[0],dlg].includes(document.activeElement))||(!e.shiftKey&&document.activeElement===items.at(-1)))){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}
      return;
    }
    if(e.key==='Escape'){if(!game&&panel==='home')return;e.preventDefault();if(panel)closePanel(false);else pause();return;}
    if(e.target.tagName==='INPUT' && !(e.target.id==='glassSeek' && ['KeyN','KeyM'].includes(e.code)))return;
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==='KeyQ' && !e.repeat){passNote();return;}
    if((e.key==='Enter'||e.key===' ') && e.target.dataset.room){e.preventDefault();selectedRoom=e.target.dataset.room;openMap(false);return;}
    if(panel==='sealing' && !e.repeat){
      if(e.code==='KeyN'){$('flipLid').click();return;}
      if(/^[1-3]$/.test(e.key)){pressStamp(Number(e.key)-1);return;}
    }
    if(panel==='piano' && /^[1-7]$/.test(e.key) && !e.repeat){keyNote(Object.keys(noteHz)[Number(e.key)-1]);return;}
    if(panel==='piano' && e.code==='KeyN' && !e.repeat && !$('fold').hidden){$('consult').click();return;}
    if(!game||game.phase!=='active')return;
    if(panel){
      if(calling && (/^(Digit|Numpad)[123]$/.test(e.code)||['Backspace','Enter','NumpadEnter'].includes(e.code))){
        // Let native activation work when a button has keyboard focus.
        if(e.code==='Enter' && e.target.tagName==='BUTTON' && e.target.matches?.(':focus-visible'))return;
        e.preventDefault();
        if(!e.repeat){
          if(e.code.endsWith('Enter'))callName();
          else typeName(e.code==='Backspace'?-1:Number(e.code.slice(-1))-1);
        }
        return;
      }
      if(mixer && /^(Digit|Numpad)[1-4]$/.test(e.code)){
        e.preventDefault();
        if(!e.repeat)flipLine(Number(e.code.slice(-1))-1);
        return;
      }
      if(study?.scraps && ['ArrowUp','ArrowDown','Space'].includes(e.code)){
        if(e.code==='Space' && e.target.tagName==='BUTTON' && e.target.matches?.(':focus-visible'))return;
        e.preventDefault();
        if(!e.repeat)movePaper(e.code==='ArrowUp'?-1:e.code==='ArrowDown'?1:0,e.code==='Space');
        return;
      }
      if(panel==='inspect' && study && inspected==='stallKey' && e.code==='Space'){
        if(e.target.tagName==='BUTTON' && e.target.matches?.(':focus-visible'))return;
        e.preventDefault();if(!e.repeat)moveKey(true);return;
      }
      if(tagStudy && e.code==='Space'){
        e.preventDefault();if(!e.repeat)turnTag();return;
      }
      if(deck && ['ArrowLeft','Space','ArrowRight'].includes(e.code)){
        e.preventDefault();
        if(!e.repeat)operateDeck(({ArrowLeft:'back',Space:'play',ArrowRight:'next'})[e.code]);
        return;
      }
      if(wiping && e.code==='KeyE'){e.preventDefault();if(!e.repeat)sweepGlass();return;}
      if(panel==='inspect' && study?.fitting && ['ArrowLeft','ArrowRight','KeyE'].includes(e.code)){
        e.preventDefault();
        if(!e.repeat){
          if(e.code==='KeyE')lockPin();else rotatePin(e.code==='ArrowLeft'?-1:1);
        }
        return;
      }
      if(panel==='inspect' && study && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();
        turnItem(e.code==='ArrowLeft'?-.13:e.code==='ArrowRight'?.13:0,
          e.code==='ArrowUp'?.075:e.code==='ArrowDown'?-.075:0);
        return;
      }
      if(!e.repeat && (panel==='journal'||(panel==='inspect' && inspected==='loanCard')) && e.code==='KeyM'){e.preventDefault();openMap();return;}
      if(!e.repeat && (panel==='inspect'||panel==='map') && e.code==='KeyN'){e.preventDefault();journal();}
      else if(!e.repeat && ((e.code==='KeyN'&&panel==='journal')||(e.code==='KeyM'&&panel==='map')||(e.code==='KeyE'&&panel==='inspect'))){e.preventDefault();closePanel();}
      return;
    }
    if(e.code==='Home'){e.preventDefault();camera.pitch=0;aimChanged=true;return;}
    if(['KeyW','KeyA','KeyS','KeyD','KeyI','KeyK','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();keys.add(e.code);return;}
    if(e.repeat)return;
    if(e.code==='KeyE')interact();if(e.code==='KeyF')lamp();if(e.code==='KeyM')openMap();if(e.code==='KeyN')journal();if(e.code==='KeyP')pause();
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  function held(code) {
    if(keys.has(code))return true;
    for(const padKey of padPointers.values())if(padKey===code)return true;
    return false;
  }
  function walk(dt,t) {
    if(!isPlaying())return;
    const vertical=Number(held('KeyK'))-Number(held('KeyI'));
    if(vertical)look(0,vertical,dt*1.24);
    if(own().trapped){
      look(Number(held('KeyD')||keys.has('ArrowRight'))-Number(held('KeyA')||keys.has('ArrowLeft')),
        Number(held('KeyS')||keys.has('ArrowDown'))-Number(held('KeyW')||keys.has('ArrowUp')),dt*1.5);
      return;
    }
    const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    if(turn)look(turn,0,dt*1.85);
    const running=held('Sprint');
    const f=Number(running||held('KeyW')||keys.has('ArrowUp'))-Number(held('KeyS')||keys.has('ArrowDown'));
    const side=Number(held('KeyD'))-Number(held('KeyA'));
    if(!f&&!side){camera.eyeHeight=1.59;return;}
    const speed=running||keys.has('ShiftLeft')||keys.has('ShiftRight')?4.3:2.75;
    const scale=dt*speed/Math.max(1,Math.hypot(f,side)),sy=Math.sin(camera.yaw),cy=Math.cos(camera.yaw);
    const next=WORLD.move(camera.floor,camera.x,camera.z,(sy*f-cy*side)*scale,(cy*f+sy*side)*scale,game.eastOpen,game.washroom,gameTime(t),game.science);
    if(Math.hypot(next.x-camera.x,next.z-camera.z)>.002){
      aimChanged=true;
      camera.eyeHeight=1.59+Math.sin(t*.011)*.025;
      if(t-lastFoot>Math.max(300,1320/speed)){lastFoot=t;tone(67,.04,.095,0,'triangle');}
    }
    Object.assign(camera,next);
  }
  // Isolated item previews have no world animation. Compare the sampled
  // pose, including the moving half of the paper, after advancing closeUp.
  function samePreview(next,previous){
    if(!previous)return false;
    for(const key in next){
      if(next[key]===previous[key])continue;
      if(key!=='sealFit' || !samePreview(next[key],previous[key]))return false;
    }
    return true;
  }
  let lastPreview=null;
  // A zero deadline forces the first frame after a view or surface change.
  function invalidateScene(){frameAt=0;lastPreview=null;}
  function sceneSize(){
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
    const scale=Math.min(devicePixelRatio||1,quality==='normal'?1.25:.75,(quality==='normal'?1450:820)/Math.max(w,h));
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));invalidateScene();
    if(panel==='piano')fitKeyboard();
    if(panel==='sealing')fitLid(instrument.camera.back);
    if(deck)fitTape();
    if(mixer)fitMixer();
    if(panel==='map' && game && !game.practice)sizePlan();
    if(calling){fitRoll();paintCall();}
  }
  let lastPeers={};
  function peers(dt){
    if(!game||!session||peerAway){lastPeers={};return [];}
    const arr=[];
    for(const [id,p] of Object.entries(game.players)){
      if(id===seat)continue;
      if(p.trapped || p.away){delete lastPeers[id];continue;}
      let v=lastPeers[id];
      if(!v||v.warp!==p.warp||v.floor!==p.floor || v.lamp!==p.lamp || v.fitting!==p.fitting)
        v=lastPeers[id]={...p};
      const k=1-Math.exp(-dt*13);
      v.x+=(p.x-v.x)*k;v.z+=(p.z-v.z)*k;
      v.yaw+=Math.atan2(Math.sin(p.yaw-v.yaw),Math.cos(p.yaw-v.yaw))*k;
      v.pitch+=(p.pitch-v.pitch)*k;
      arr.push(v);
    }return arr;
  }
  function drawFrame(t) {
    requestAnimationFrame(drawFrame);if(document.hidden){lastTime=t;return;}
    const elapsed=Math.max(0,t-(lastTime||t));lastTime=t;
    if(shroud){
      const before=shroud.elapsed;
      shroud.elapsed+=Math.max(0,t-(shroud.last??t));shroud.last=t;
      if(shroud.elapsed>=shroudDuration)showSecondDay();
      else if(before<1600 && shroud.elapsed>=1600)
        $('shroudCaption').textContent='천 끝에 피아노와 두 조각으로 찢긴 부적이 수놓여 있다.';
    }
    if(departure){
      if(panel==='end' && frameAt)return;
      if(panel==='departure'){
        departure.elapsed+=Math.max(0,t-(departure.last??t));departure.last=t;
        if(departure.elapsed>=departureDuration)showConclusion();
      }
    }
    // Keep the last composited scene behind stationary solo overlays.
    if(panel==='journal' && glassPage?.playing)advanceGlassPage(t);
    // Inspections can still rotate and animate while the solo clock is stopped.
    if(frameAt && !session && game?.mode==='solo' && (panel==='pause'||panel==='journal'||panel==='map'))return;
    // WORLD.move subdivides the path at 16 cm. Keep normal walking speed down
    // to 10 fps without letting a long stall skip an entire doorway.
    let dt=Math.min(.1,elapsed/1000);
    if(!session && game?.phase==='active' && panel!=='pause' && !readingSolo()){
      const finish=soloClock+elapsed;
      // Client movement is per-frame, but rules normally sample it every
      // 100 ms. Settle each side of the bell boundary on its own clock, so
      // the last stride of the warning cannot be charged to the ring.
      if(game.bell && isPlaying() && soloClock<game.bell.endAt){
        for(const edge of [game.bell.ringAt,game.bell.endAt]){
          if(soloClock>=edge || finish<edge)continue;
          const portion=dt*(edge-soloClock)/(finish-soloClock);
          soloClock=Math.max(soloClock,edge-1);
          walk(portion,t-(finish-edge));
          command('');
          soloClock=edge;dt-=portion;
        }
      }
      soloClock=finish;
    }
    walk(dt,t);
    advanceSweep(t);
    if(game && t>stepAt){stepAt=t+(game.phase==='waiting'?650:session?125:100);if(session && ['active','waiting'].includes(game.phase))sync();else if(!session && game.phase==='active'&&panel!=='pause'&&!readingSolo())command('');hud();}
    ambient(t);
    const handling=panel==='inspect' && (inspected==='rollBook'||study?.keyMotion||study?.printAt!=null||study?.sliding||drag?.paper);
    const frameRate=departure||shroud||wiping||instrument||deck||mixer||calling||handling?30:game&&!panel?(quality==='low'?30:60):(game?20:12);
    if(t+.5<frameAt)return;
    if(aimChanged && isPlaying())updateAim(gameTime(t));
    // Carry the fraction of a refresh forward on e.g. 75 and 144 Hz panels.
    // After a stall, start a new interval instead of submitting catch-up frames.
    const interval=1000/frameRate;
    if(!frameAt || t-frameAt>=interval)frameAt=t;
    frameAt+=interval;
    if(shroud){
      renderer.draw({...camera,shroudMs:shroud.elapsed},game,[],quality,gameTime(t));
      return;
    }
    if(departure){
      renderer.draw({...camera,departureMs:departure.elapsed},game,[],quality,gameTime(t));
      return;
    }
    if(!game){camera.yaw=WORLD.title.yaw+Math.sin(t*.00014)*.028;camera.pitch=WORLD.title.pitch+Math.sin(t*.0002)*.004;}
    if(mixer)mixer.view.paMixer.phase=Math.min(1,Math.max(0,(t-mixer.started)/380));
    const view=mixer?mixer.view:calling?calling.view:instrument?instrument.camera:wiping?glassCamera():panel==='inspect'?closeUp():own()?.trapped?lockupCamera():camera;
    if(view.study && !session && game?.mode==='solo'){
      const seal=game.music.sealCode;
      if(lastPreview && lastPreview.seal===seal && samePreview(view,lastPreview.view))return;
      lastPreview={view,seal};
    }else lastPreview=null;
    renderer.draw({...view,playerPose:reflectedPose(view)},game,
      instrument||wiping||calling||panel==='inspect'?[]:peers(1/frameRate),quality,game?gameTime(t):undefined);
  }
  function graphicError(message){$('hardError').hidden=false;$('hardError').textContent=message;$('solo').disabled=true;$('party').disabled=true;}
  async function resumeRoom(){
    if(game || reconnecting || pendingLookup || (panel!=='home' && panel!=='party'))return;
    const saved=savedRoom();
    if(!saved)return;
    reconnecting=saved;
    if(panel==='party')party();
    let result;
    try{
      result=await post('sync',{code:saved.code,token:saved.token});
      if(!result.state?.players?.[saved.seat])throw new Error('Missing room seat');
    }catch(e){
      if(reconnecting!==saved)return;
      reconnecting=null;
      const closed=closedRoom(e);
      if(closed)forgetRoom();
      const message=closed?'이전 방이 닫혔거나 참가 정보가 만료되었습니다.':
        panel==='party'?'서버에 연결하지 못했습니다. 잠시 후 다시 시도하세요.':
        '협동 방에 연결하지 못했습니다. 2인 협동에서 다시 연결할 수 있습니다.';
      if(panel==='party')party(message,!closed);else toast(message);
      return;
    }
    if(reconnecting!==saved)return;
    reconnecting=null;
    session={code:saved.code,token:saved.token};seq=result.lastSeq??Date.now()*10;
    seat=saved.seat;game=result.state;peerAway=Boolean(result.peerAway);copyPose(own());
    if(game.phase==='waiting')party();
    else if(game.phase==='active'){
      setPanel('');hud(true);toast(own().trapped?captureHint():'협동 방에 다시 연결했습니다.');
    }else ending();
  }
  window.addEventListener('resize',sceneSize);
  window.addEventListener('focus',invalidateScene);
  window.addEventListener('pageshow',invalidateScene);
  window.addEventListener('pagehide',flushSolo);
  window.addEventListener('storage',e=>{if(!game&&e.key===slot)showSlot();});
  showSlot();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();graphicError('3D 화면 연결이 끊어졌습니다. 브라우저를 새로 고쳐 다시 입장하세요.');});
  try{sceneSize();renderer=createSchoolRenderer(canvas);$('titleLoc').textContent='2층 · 거울 복도';requestAnimationFrame(drawFrame);resumeRoom();}
  catch(error){console.error(error);graphicError('3D 화면을 열 수 없습니다. Chrome 또는 Edge에서 그래픽 가속을 켜고 다시 열어주세요.');}
})();
