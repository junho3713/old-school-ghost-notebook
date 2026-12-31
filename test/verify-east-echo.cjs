'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../world.js'),M=require('../mystery.js'),R=require('../rules.js');
const {face,route}=require('./verify-school-ritual.cjs');

function aim(p,key){
  const t=W.spots[key];
  Object.assign(p,{floor:t.floor,x:t.x,z:t.z,lamp:true},face(t,t));
}
function setup(mode='solo'){
  const s=R.create(mode,1000);
  if(mode==='coop')R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  aim(s.players.p1,'rollTape');
  if(s.players.p2)aim(s.players.p2,'east1');
  return s;
}
function press(s,action='use',id='p1',target){
  return R.step(s,id,null,action,s.tickAt,target);
}
function rewind(s,n=13){
  assert.equal(press(s).examined,'rollTape');
  for(let i=16;i>n;i--)press(s,'tape:back');
  assert.equal(s.mystery.roll.tape.track,n);
  assert(!W.eastLatch.ready(s));
}
function walk(s,key){
  const p=s.players.p1,t=W.spots[key],steps=route(p,t,s.eastOpen);
  for(const q of steps){
    const result=R.step(s,p.id,{...p,...q},'',s.tickAt+110);
    assert(!result.teleport,'rejected waypoint '+JSON.stringify(q));
  }
  R.step(s,p.id,{...p,...face(p,t)},'',s.tickAt+30);
  return steps;
}

test('the two knocks alone do not open the barrier and the optional shortcut really leads from 1-C to 2-A',()=>{
  const s=setup(),p=s.players.p1;
  rewind(s,12);
  assert.match(press(s,'tape:play').notice,/두 번/);
  assert(!W.eastLatch.ready(s));
  assert.equal(s.mystery.roll.eastEchoAt,undefined);
  walk(s,'east1');
  assert.match(R.context(s,p.id).label,/당겨/);
  assert.match(press(s).notice,/두 줄/);
  assert(!s.eastOpen);
  assert(W.move(p.floor,p.x,p.z,0,-1,s.eastOpen).z>=W.spots.east1.targetZ);
  assert(W.eastLatch.pose(s,1,s.tickAt+36).drop>0);
  walk(s,'rollTape');
  press(s,'tape:next');
  assert(!W.eastLatch.ready(s));
  const response=press(s,'tape:play').notice;
  assert.match(response,/두 번.*아까 당긴 사슬.*같은 박자/);
  assert(W.eastLatch.ready(s));
  press(s,'tape:next');
  walk(s,'east1');
  const detour=route(p,W.spots.rollTag,false);
  assert.match(R.context(s,p.id).label,/느슨/);
  assert(!s.eastOpen);
  assert.match(press(s).notice,/사슬/);
  assert(s.eastOpen);
  assert.equal(R.context(s,p.id).target,null);
  const path=walk(s,'rollTag');
  assert(path.some(q=>W.stairAt(q.x,q.z)?.id==='east'));
  assert(path.length<detour.length/2);
  assert.equal(p.floor,2);
  assert.equal(R.context(s,p.id).target,'rollTag');
});

test('the second player sees the paired motion without learning the syllable or taking the book',()=>{
  const s=setup('coop'),p=s.players.p2;
  rewind(s);
  const first=press(s,'tape:play').notice;
  assert.match(first,/동쪽 벽 너머.*쇠고리/);
  assert.doesNotMatch(first,/비상계단|빗장/);
  const peer=M.view(s,p.id),at=peer.mystery.roll.eastEchoAt;
  assert.equal(at,s.tickAt);
  assert.equal(peer.mystery.roll.letters[2],'■');
  assert(W.eastLatch.ready(peer));
  const [a,b]=W.eastLatch.replyMs,drop=t=>W.eastLatch.pose(peer,1,at+t).drop;
  assert.equal(b-a,1940-1510);
  assert.equal(drop(a-1),0);
  assert(drop(a+36)>0 && drop(b+36)>drop(a+36));
  assert.equal(W.eastLatch.pose(peer,2,at+b+36).drop,0);
  assert(drop(60000)>drop(b-1));
  assert.equal(press(s,'use',p.id,'east2').notice,'');
  p.away=true;
  press(s,'use',p.id,'east1');
  assert(!s.eastOpen);
  p.away=false;
  R.tick(s,at+4000);
  const resting=W.eastLatch.pose(s,1).drop;
  press(s,'tape:play');
  assert.equal(s.mystery.roll.eastEchoAt,s.tickAt);
  assert.equal(W.eastLatch.pose(s,1).drop,resting,'replaying must not snap the chain back up');
  const replay=s.tickAt;
  R.tick(s,replay+4000);
  press(s,'use',p.id,'east1');
  assert(s.eastOpen && !W.eastLatch.ready(s));
  assert.deepEqual(s.eastLatch,{floor:1,at:s.tickAt});
  for(const floor of [1,2]){
    const fall=t=>W.eastLatch.pose(s,floor,s.tickAt+t).fall;
    assert.equal(fall(0),0);
    assert(fall(180)>0 && fall(180)<1);
    assert.equal(fall(1000),1);
  }
  assert.doesNotMatch(press(s,'tape:play').notice,/쇠고리|사슬|비상계단/);
  assert.equal(s.mystery.roll.eastEchoAt,replay);
});

test('the upstairs release still works before the notebook, and the practice room adds no shortcut puzzle',()=>{
  const s=R.create('solo',1000);
  aim(s.players.p1,'east2');
  assert.match(press(s).notice,/내려갈/);
  assert(s.eastOpen);
  assert.equal(s.eastLatch.floor,2);
  const practice=R.createMusicPractice(1000);
  practice.mystery.roll.letters[2]='■';
  aim(practice.players.p1,'east1');
  assert(!W.eastLatch.ready(practice));
  assert.notEqual(R.context(practice,'p1').target,'east1');
  press(practice,'use','p1','east1');
  assert(!practice.eastOpen);
});

test('checking the lower chain leaves a record after the upper latch opens',()=>{
  for(const seen of [true,false]){
    const s=setup(),p=s.players.p1;
    if(seen){aim(p,'east1');press(s);}
    aim(p,'rollTape');rewind(s);press(s,'tape:play');
    const found=()=>M.compareRecords(s,'p1').pages.some(page=>page.key==='latch');
    assert.equal(found(),seen);
    aim(p,'east2');press(s);
    assert(s.eastOpen);assert.equal(found(),seen);
  }
});

test('day two accepts a recorded syllable from older saves and restart clears the latch',()=>{
  const s=setup();
  s.day=2;
  delete s.eastLatch;
  delete s.mystery.roll.tape;
  s.mystery.roll.letters[2]=s.mystery.roll.pupil[2];
  const restored=JSON.parse(JSON.stringify(s));
  assert(W.eastLatch.ready(restored));
  assert(W.eastLatch.pose(restored,1).drop>0);
  aim(restored.players.p1,'east1');
  press(restored);
  assert(restored.eastOpen);
  restored.phase='won';
  press(restored,'restart');
  assert(!restored.eastOpen && !restored.eastLatch && !W.eastLatch.ready(restored));
});
