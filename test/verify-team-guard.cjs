'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../rules.js'),W=require('../world.js');
const {face}=require('./verify-school-ritual.cjs');

function pair(){
  const s=R.create('coop',1000);
  R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  return s;
}
function at(s,id,name){
  const t=W.spots[name],p=s.players[id];
  Object.assign(p,{x:t.x,z:t.z,floor:t.floor},face(t,t));
  assert.equal(R.context(s,id).target,name);
  return p;
}
function act(s,id,action,pose=null){
  return R.step(s,id,pose,action,s.tickAt+50);
}
function musicRoom(door='musicDoor'){
  const s=pair();
  s.day=2;s.science.sealed=true;
  s.music.pattern=['미','도','라'];
  s.mystery.chalkNotes=s.music.pattern.slice(0,2);
  s.mystery.mirrorNote=s.music.pattern[2];
  at(s,'p1',door);act(s,'p1','use');
  at(s,'p1','piano').lamp=false;
  R.tick(s,s.music.hushUntil-1);
  return s;
}
function aim(s,yawOffset=0,pitch=0){
  const p=s.players.p2,t=s.music.shadow;
  const yaw=Math.atan2(t.x-p.x,t.z-p.z)+yawOffset;
  act(s,'p2','',{...p,yaw,pitch});
}
function play(s,allowed){
  const m=s.music,before=m.progress;
  const result=act(s,'p1','note:'+m.pattern[before]);
  assert.equal(m.progress,before+Number(allowed));
  if(!allowed){
    assert.match(result.notice,/혼자서는/);
    assert.equal(R.supportsPianist(m,'p1'),false);
    assert.equal(m.guardBy,null);
    assert.equal(m.guardSince,0);
    assert.equal(m.shadow.held,false);
  }
}

test('the notebook follows the actual handle and changes for the person holding the beam',()=>{
  for(const [door,label] of [['musicDoor','앞문'],['musicRearDoor','뒷문']]){
    const s=musicRoom(door);
    const passage=R.notes(s,'p1');
    assert(passage.includes(label+' 틈에서 그 애가 눈을 깜박인다'));
    assert.doesNotMatch(passage,/손전등|추를 잡|비추면/);
    at(s,'p2',door);aim(s);
    assert.match(R.notes(s,'p1'),/떨림이 잦아들었다/);
    s.book='p2';
    assert(R.notes(s,'p2').includes(label+' 너머의 얼굴'));
    s.mode='solo';
    assert.doesNotMatch(R.notes(s,'p2'),/지금 짝이/);
  }
});

test('the unguarded shadow waits at the empty doorway without extending the four-play deadline',()=>{
  for(const door of ['musicDoor','musicRearDoor']){
    const s=musicRoom(door),m=s.music,end=R.finalDeadline(m);
    s.players.p1.lamp=true;
    at(s,'p1','sealLeft').lamp=false;
    for(let i=0;i<480;i++)R.tick(s,s.tickAt+500);
    assert(m.shadow.progress>.65 && m.shadow.progress<.8);
    assert.equal(R.finalDeadline(m),end);
    const loaded=JSON.parse(JSON.stringify(s));
    at(loaded,'p1','piano').lamp=false;
    R.tick(loaded,loaded.tickAt+500);
    assert.equal(loaded.players.p1.trapped,false);
    assert(loaded.music.shadow.progress>m.shadow.progress);
    for(let i=0;i<200&&!loaded.players.p1.trapped;i++)R.tick(loaded,loaded.tickAt+500);
    assert(loaded.players.p1.trapped);
    R.tick(s,end);assert(s.players.p1.trapped);
  }
});
test('the pianist loses lamp support immediately on disconnection or capture',()=>{
  const s=musicRoom(),m=s.music,p=at(s,'p2','musicDoor');
  aim(s);
  const start=m.guardSince;
  assert.equal(m.guardBy,'p2');assert(start>0 && m.shadow.held);
  play(s,true);
  p.away=true;
  play(s,false);
  p.away=false;
  aim(s,0,-.72);
  play(s,false);
  aim(s);
  assert(m.guardSince>start);
  play(s,true);
  p.trapped=true;
  play(s,false);
  at(s,'p1','rescue');act(s,'p1','use');
  assert(!p.trapped);
  at(s,'p1','piano');play(s,false);
  at(s,'p2','musicDoor');aim(s);play(s,true);
  assert.equal(m.shadow,null);
});

test('losing contact with the metronome requires a fresh grab after returning',()=>{
  for(const lost of ['away','trapped','distance']){
    const s=musicRoom(),p=at(s,'p2','metronome');
    p.lamp=false;
    act(s,'p2','use');
    assert.equal(s.music.steadyBy,'p2');
    play(s,true);
    if(lost==='distance')at(s,'p2','musicDoor');
    else p[lost]=true;
    play(s,false);
    assert.equal(s.music.steadyBy,null);
    p.away=false;p.trapped=false;
    at(s,'p2','metronome');
    play(s,false);
    act(s,'p2','use');play(s,true);
  }
});

test('the doorway beam has an eight-metre reach and a single 3D cone',()=>{
  const s=musicRoom(),p=s.players.p2,m=s.music;
  Object.assign(p,{floor:2,x:m.shadow.x+8,z:m.shadow.z});
  aim(s,.3);assert.equal(m.guardBy,'p2');
  aim(s,0,.3);assert.equal(m.guardBy,'p2');
  aim(s,.3,.3);play(s,false);
  aim(s,.37);play(s,false);
  p.x=m.shadow.x+8.05;aim(s);play(s,false);
  p.x=m.shadow.x+4;aim(s);assert.equal(m.guardBy,'p2');
  p.lamp=false;play(s,false);
  p.lamp=true;p.floor=1;play(s,false);
});

test('science guard can cover chest or face at close range, but not through the wall',()=>{
  const s=pair(),p=at(s,'p2','mannequin'),t=s.science;
  const supported=()=>R.pinSupported(s,'p1');
  assert(supported());
  p.z=t.z+.65;
  for(const pitch of [-.54,.56]){
    p.pitch=pitch;assert(supported());
  }
  p.z=t.z+2.85;
  p.pitch=.45;assert(supported());
  p.yaw=Math.PI+.4;assert(!supported());
  p.pitch=0;assert(supported());
  p.yaw=Math.PI+.52;assert(!supported());
  Object.assign(p,{x:22.8,z:9.4});
  p.yaw=Math.atan2(t.x-p.x,t.z-p.z);
  assert(W.canStand(2,p.x,p.z));
  assert(!supported());
});
