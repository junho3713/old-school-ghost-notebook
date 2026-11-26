function createWashroomAudio(context, world, destination=context.destination) {
  const entry=world.floors[1].doors.find(door=>door.room==='restroom');
  const basins=[0,1].map(i=>({
    tap:world.spots['tap:'+(i+1)], stall:world.spots['stall:'+(i+1)],
    running:false, plugged:false, open:true, flow:null
  }));
  const voices=new Set();
  let noiseBuffer, primed=false, previouslyInside=false, doorOpen=true, nextMix=0;
  function noise() {
    if(!noiseBuffer){
      const rate=context.sampleRate;
      noiseBuffer=context.createBuffer(1,2*rate,rate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    return noiseBuffer;
  }
  function voice() {
    const gain=context.createGain(), pan=context.createStereoPanner?.();
    if(pan)gain.connect(pan).connect(destination);else gain.connect(destination);
    const v={gain,pan,nodes:pan?[gain,pan]:[gain],sources:[]};
    voices.add(v);
    return v;
  }
  function remove(v) {
    if(!voices.delete(v))return;
    for(const source of v.sources){source.onended=null;source.stop();source.disconnect();}
    for(const node of v.nodes)node.disconnect();
  }
  function locate(v,spot,camera,level) {
    const dx=(spot.targetX??spot.x)-camera.x,dz=(spot.targetZ??spot.z)-camera.z;
    const d=Math.hypot(dx,dz),now=context.currentTime;
    v.gain.gain.setTargetAtTime(level/(1+.30*d*d),now,.035);
    const right=(-dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/Math.max(.65,d);
    v.pan?.pan.setTargetAtTime(.82*right,now,.035);
  }
  function filter(type,hz,q) {
    const node=context.createBiquadFilter();
    node.type=type;node.frequency.value=hz;node.Q.value=q;
    return node;
  }
  function startFlow(index) {
    const v=voice(), stream=context.createBufferSource();
    v.gain.gain.value=0;
    stream.buffer=noise();stream.loop=true;stream.playbackRate.value=1+index*.013;
    function band(hz,q){
      const f=filter('bandpass',hz,q),g=context.createGain();
      g.gain.value=0;stream.connect(f).connect(g).connect(v.gain);v.nodes.push(f,g);
      return {volume:g.gain,frequency:f.frequency};
    }
    // A thin jet strikes bare china; the impact grows rounder as the bowl fills.
    v.jet=band(3400,.72);v.splash=band(1900,.95);v.drain=band(320,2.3);
    v.sources.push(stream);stream.start(0,index*.73);
    return v;
  }
  function water(b,index,state,clock,camera) {
    const depth=Math.sqrt(world.basinVolume(state,index,clock));
    const draining=!b.plugged && depth>.009;
    if(!b.running && !draining){
      if(b.flow){remove(b.flow);b.flow=null;}
      return;
    }
    const v=b.flow??=startFlow(index),now=context.currentTime;
    locate(v,b.tap,camera,1);
    v.jet.volume.setTargetAtTime(b.running?.075:0,now,.065);
    v.splash.volume.setTargetAtTime(b.running?.15*(1+.10*Math.sin(now*15.7+index)):0,now,.065);
    v.splash.frequency.setTargetAtTime(2100-1300*depth,now,.065);
    const drainLevel=draining?Math.min(1,8.3*depth):b.plugged&&depth>.995&&b.running?.22:0;
    v.drain.volume.setTargetAtTime(.13*drainLevel*(1+.18*Math.sin(now*11.9)*Math.sin(now*3.7)),now,.065);
    v.drain.frequency.setTargetAtTime(270+100*depth+60*Math.sin(now*9.3+index),now,.065);
  }
  function effect(kind,on,spot,camera) {
    const v=voice(), now=context.currentTime;
    v.gain.gain.value=0;locate(v,spot,camera,1);
    let lastEnd=0;
    function burst(hz,to,duration,level,delay=0) {
      const t=now+delay,n=to?context.createOscillator():context.createBufferSource();
      const envelope=context.createGain();v.sources.push(n);v.nodes.push(envelope);
      if(to){
        n.type='triangle';n.frequency.setValueAtTime(hz,t);n.frequency.exponentialRampToValueAtTime(to,t+duration);
        n.connect(envelope);
      }else{
        n.buffer=noise();const band=filter('bandpass',hz,.85);v.nodes.push(band);n.connect(band).connect(envelope);
      }
      envelope.gain.setValueAtTime(.0001,t);
      envelope.gain.linearRampToValueAtTime(level,t+Math.min(.012,duration*.18));
      envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
      envelope.connect(v.gain);n.start(t);n.stop(t+duration);
      if(delay+duration>=lastEnd){
        lastEnd=delay+duration;v.last=n;
      }
    }
    if(kind==='stall'){
      burst(1050,0,.29,.22);burst(on?540:420,on?386:490,.24,.065);
      burst(1560,0,.065,.31,on?0:.25);burst(225,95,.075,.13,on?0:.25);
    }else if(kind==='entry'){
      burst(820,0,.43,.30);burst(164,76,.12,.18,on?.02:.32);
    }else if(kind==='tap'){
      burst(1760,0,.075,.21);burst(on?840:690,on?1080:490,.083,.064);
    }else{
      burst(1150,0,.08,.15);burst(720,430,.076,.064);
    }
    v.last.onended=()=>remove(v);
  }
  function silence() {
    if(!primed && !voices.size)return;
    for(const v of voices)remove(v);
    for(const b of basins)b.flow=null;
    primed=false;previouslyInside=false;nextMix=0;
  }
  function update(state,clock,camera,inside) {
    const atEntrance=camera.floor===1 && Math.hypot(camera.x-entry.x,camera.z-entry.z)<=2.6;
    if(!state || context.state!=='running' || (!inside && !atEntrance)){silence();return;}
    const mix=context.currentTime>=nextMix || inside!==previouslyInside;
    if(mix)nextMix=context.currentTime+.055;
    if(primed && state.entryOpen!==doorOpen)effect('entry',state.entryOpen,entry,camera);
    doorOpen=state.entryOpen;
    for(let i=0;i<basins.length;i++){
      const b=basins[i],running=state.taps[i],plugged=state.plugs[i],open=state.stalls[i];
      if(primed && inside && previouslyInside){
        if(b.running!==running)effect('tap',running,b.tap,camera);
        if(b.plugged!==plugged)effect('plug',plugged,b.tap,camera);
        if(b.open!==open)effect('stall',open,b.stall,camera);
      }
      const flowChanged=running!==b.running || plugged!==b.plugged;
      b.running=running;b.plugged=plugged;b.open=open;
      if(inside && (mix || flowChanged || !primed))water(b,i,state,clock,camera);
      if(!inside && b.flow){remove(b.flow);b.flow=null;}
    }
    primed=true;previouslyInside=inside;
  }
  return {update,silence};
}
