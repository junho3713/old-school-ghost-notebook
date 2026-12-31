'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const client=fs.readFileSync(require.resolve('../client.js'),'utf8');
const section=(a,b)=>client.slice(client.indexOf(a),client.indexOf(b,client.indexOf(a)+a.length));
function listen(){
  const game=RULES.create('solo',0);
  game.book='p1';game.bookDrop=null;game.mystery.bookFound=true;
  const shots=[];
  const ctx={
    game,seat:'p1',camera:{floor:1,x:54,z:6.5,yaw:Math.PI},WORLD,RULES,
    sound:true,session:null,deck:{stops:[]},tapeHiss:null,panel:'',document:{hidden:false},
    audioCtx:{state:'running',sampleRate:12000,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
      createBufferSource:()=>({playbackRate:{},start(){}}),createGain:()=>({gain:{}})},
    connectShot(source,gain,pan){
      const shot={buffer:source.buffer,level:gain.gain.value,pan};shots.push(shot);
      return ()=>shot.stopped=true;
    },
    tone(hz,level,duration,delay,type,pan){
      const shot={hz,level,duration,delay,type,pan};shots.push(shot);
      return ()=>shot.stopped=true;
    }
  };
  const methods=vm.runInNewContext(section('function chainImpact','function switchClip')+
    section('let lastBellCue','let lastLockerCue')+section('function stopTape','function recorder')+
    section('const threadCues','function inspect(result')+
    '\n({hearLatch,wetFootstep,playTape,stopTape,threadSound,stopThreadSound})',ctx);
  return {ctx,game,shots,...methods};
}
test('close inspection matches the washroom layout, and its echoes stop with the page',()=>{
  for(const spot of ['ragRack','ragStall1','ragStall2']){
    const {ctx,shots,threadSound,stopThreadSound}=listen();
    ctx.sound=false;threadSound(spot);
    ctx.sound=true;ctx.document.hidden=true;threadSound(spot);
    assert.equal(shots.length,0);
    ctx.document.hidden=false;threadSound(spot);
    assert(shots.length>0);
    if(spot==='ragRack')assert(shots.every(s=>s.pan>0));
    if(spot==='ragStall1')assert(shots.every(s=>s.pan<0) && shots.some(s=>s.delay>.2));
    if(spot==='ragStall2')assert.deepEqual(shots.filter(s=>s.hz===176).map(s=>s.pan),[-.72,0]);
    stopThreadSound();assert(shots.every(s=>s.stopped));
  }
});

test('the two metallic replies use the exact latch animation times, and closing the recorder cancels both',()=>{
  const {ctx,game,shots,playTape,stopTape}=listen();
  game.mystery.roll.letters[2]='■';
  ctx.sound=false;playTape(13);assert.equal(shots.length,0);
  ctx.sound=true;playTape(12);
  assert(!shots.some(s=>s.delay>=2));stopTape();
  shots.length=0;playTape(13);
  assert.deepEqual(shots.filter(s=>s.hz===176).map(s=>s.delay*1000),WORLD.eastLatch.replyMs);
  stopTape();assert(shots.every(s=>s.stopped));
  game.eastOpen=true;shots.length=0;playTape(13);
  assert(!shots.some(s=>s.delay>=2));
});
test('a listener near the stair hears a single reply, with time in flight deducted, until the latch drops',()=>{
  const {ctx,game,shots,hearLatch}=listen(),roll=game.mystery.roll;
  ctx.session={};ctx.deck=null;roll.letters[2]='■';game.tickAt=1450;roll.eastEchoAt=1000;
  hearLatch(null,null);
  assert.deepEqual(shots.filter(s=>s.hz===176).map(s=>s.delay*1000),WORLD.eastLatch.replyMs.map(ms=>ms-450));
  const before=shots.slice();hearLatch(null,1000);assert.equal(shots.length,before.length);
  game.eastOpen=true;game.eastLatch={at:1450,floor:1};hearLatch(null,1000);
  assert(before.every(s=>s.stopped));assert(shots.length>before.length);
});
test('the passing walker pans across the listener and cannot replay the last footstep after a long absence',()=>{
  const {ctx,game,shots,wetFootstep}=listen();
  ctx.camera={floor:1,x:15,z:9,yaw:0};
  game.day=2;
  game.afterSteps={walk:{},paths:{1:{x:16.36,z:9.48,side:-1,owner:'p1',at:100}}};
  for(let i=0;i<7;i++){wetFootstep(100+410*i);wetFootstep(100+410*i+100);}
  assert.equal(shots.length,7);assert(shots[0].pan*shots.at(-1).pan<0);
  assert(shots.every(s=>s.level>0 && s.buffer===shots[0].buffer));
  ctx.camera.floor=2;wetFootstep(3000);assert.equal(shots.length,7);
  const old=listen();old.game.day=2;old.game.afterSteps=game.afterSteps;old.ctx.camera=ctx.camera;ctx.camera.floor=1;
  old.wetFootstep(9000);assert.equal(old.shots.length,0);
});
