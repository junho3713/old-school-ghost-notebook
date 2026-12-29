'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../rules.js'),W=require('../world.js'),M=require('../mystery.js');
const {face,finishSeal}=require('./verify-school-ritual.cjs');

function at(s,id,name){
  const t=W.spots[name];
  Object.assign(s.players[id],{floor:t.floor,x:t.x,z:t.z,lamp:false},face(t,t));
  assert.equal(R.context(s,id).target,name);
}
function act(s,action,id='p1'){
  return R.step(s,id,null,action,s.tickAt+50);
}
function ready(coop=false){
  const s=R.createMusicPractice(1000);
  if(coop){
    s.mode='coop';s.phase='waiting';s.practice=false;
    assert(R.addPlayer(s,1000));
  }
  assert.equal(s.music.lastKey,null);
  at(s,'p1','musicDoor');act(s,'use');
  const helper=coop?'p2':'p1';
  at(s,helper,'metronome');act(s,'use',helper);
  at(s,'p1','piano');
  act(s,'note:'+s.music.pattern[0]);
  assert.equal(s.music.lastKey,null);
  R.tick(s,s.music.hushUntil);
  return s;
}
function press(s){
  const m=s.music,n=m.progress,note=m.pattern[n],at=s.tickAt+50;
  act(s,'note:'+note);
  assert.equal(m.progress,n+1);
  assert.deepEqual(m.lastKey,{index:R.pitches.indexOf(note),at});
  assert(m.lastKey.index>=0 && m.lastKey.index<7);
  return {...m.lastKey};
}

test('only accepted touches replace the shared key, even on the final input',()=>{
  const s=ready(true),m=s.music;
  for(let i=0;i<3;i++){
    const touch=press(s);
    act(s,'','p2');
    const peer=JSON.parse(JSON.stringify(M.view(s,'p2'))).music;
    assert.deepEqual(peer.pattern,[]);
    assert.deepEqual(peer.lastKey,touch);
    assert.deepEqual(M.view(s,'p1').music.lastKey,touch);
    act(s,'note:invalid');
    assert.deepEqual(m.lastKey,touch);
    assert.equal(m.progress,i+1);
  }
  const last={...m.lastKey};
  act(s,'note:'+m.pattern[0]);assert.deepEqual(m.lastKey,last);
  act(s,'use');finishSeal(s,action=>act(s,action));assert(m.sealed);
  act(s,'note:'+m.pattern[0]);assert.deepEqual(m.lastKey,last);
});

test('missing clues, wrong location, stale poses and lost support do not animate a key',()=>{
  const s=ready(true),m=s.music;
  const next='note:'+m.pattern[0],saved=s.mystery.mirrorNote;
  s.mystery.mirrorNote='';
  act(s,next);
  assert.equal(m.lastKey,null);
  assert.deepEqual(M.view(s,'p1').music.pattern,[]);
  assert.deepEqual(M.view(s,'p2').music.pattern,[]);
  s.mystery.mirrorNote=saved;
  act(s,next,'p2');assert.equal(m.lastKey,null);
  assert(R.step(s,'p1',{...s.players.p1,warp:-1},next,s.tickAt+50).teleport);
  assert.equal(m.lastKey,null);
  const first=press(s);
  s.players.p2.away=true;
  act(s,'note:'+m.pattern[1]);
  assert.equal(m.progress,1);assert.deepEqual(m.lastKey,first);
});

test('capture, timeout and a fresh round all clear the previous touch',()=>{
  const s=ready(),m=s.music;
  press(s);
  R.tick(s,m.due);
  assert.equal(m.round,2);assert.equal(m.progress,1);assert.equal(m.lastKey,null);
  press(s);
  const expired=structuredClone(s);
  R.tick(expired,R.finalDeadline(expired.music));
  assert(expired.players.p1.trapped);
  assert.equal(expired.music.lastKey,null);
  act(s,'note:'+R.pitches.find(n=>n!==m.pattern[m.progress]));
  assert(s.players.p1.trapped);
  assert.equal(m.progress,0);assert.equal(m.lastKey,null);
  for(let i=0;i<3;i++)act(s,'knock');
  const p=s.players.p1,drop=s.bookDrop;
  Object.assign(p,{x:drop.x,z:drop.z+.55,floor:drop.floor});
  Object.assign(p,face(p,drop));
  assert.equal(R.context(s,'p1').target,'book');
  act(s,'use');assert.equal(s.book,'p1');
  at(s,'p1','musicDoor');act(s,'use');
  assert.equal(m.round,1);assert.equal(m.lastKey,null);
});

test('an older solo save without a touch resumes in place and practice restart clears it',()=>{
  const s=ready();
  press(s);
  const resumed=JSON.parse(JSON.stringify(s));
  resumed.practice=false;
  delete resumed.music.lastKey;
  act(resumed,'');assert.equal(resumed.music.lastKey,undefined);
  press(resumed);press(resumed);
  act(resumed,'use');finishSeal(resumed,action=>act(resumed,action));assert(resumed.music.sealed);
  press(s);press(s);
  act(s,'use');finishSeal(s,action=>act(s,action));assert.equal(s.phase,'won');
  act(s,'restart');
  assert.equal(s.music.progress,0);
  assert.equal(s.music.lastKey,null);
});
