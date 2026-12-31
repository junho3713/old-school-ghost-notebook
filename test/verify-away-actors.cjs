'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js');
const {face}=require('./verify-school-ritual.cjs');

function pair(){
  const s=R.create('coop',1000);
  R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  return s;
}
function at(s,id,name){
  const t=W.spots[name],p=s.players[id];
  Object.assign(p,{x:t.x,z:t.z,floor:t.floor,lamp:false},face(t,t));
  return p;
}
function act(s,id='p1',action='use'){
  return R.step(s,id,null,action,s.tickAt+50);
}
function music(){
  const s=pair();
  s.day=2;s.science.sealed=true;
  s.music.pattern=['미','도','라'];
  s.mystery.chalkNotes=s.music.pattern.slice(0,2);
  s.mystery.mirrorNote=s.music.pattern[2];
  at(s,'p1','musicDoor');act(s);
  assert.equal(s.music.playerStarted,'p1');
  R.tick(s,s.music.hushUntil);
  return s;
}

test('a missing partner cannot start a fresh performance, even on the deadline tick',()=>{
  for(const absent of ['away','trapped','timeout']){
    const s=music(),p=s.players.p2;
    at(s,'p2','piano');
    if(absent!=='timeout'){
      R.tick(s,R.finalDeadline(s.music));
      p.trapped=false;p[absent]=true;
    }
    const result=R.step(s,'p1',null,'use',R.finalDeadline(s.music)||s.tickAt+50);
    assert.equal(s.music.startedAt,0);
    assert.match(result.notice,absent==='away'?/돌아와/:/2-B/);
    assert.doesNotMatch(R.context(s,'p1').label,/시작/);
    if(absent==='timeout')assert(p.trapped);
    p.away=p.trapped=false;
    act(s);assert(s.music.startedAt);
  }
});

test('only occupied corridors can arm the dismissal bell or leave a trail',()=>{
  const s=pair(),{p1,p2}=s.players;
  s.mystery.keyTaken=true;
  Object.assign(p2,{floor:2,x:16,z:9,away:true});
  R.tick(s,1200);
  assert.equal(s.bell,null);
  Object.assign(p1,{floor:1,x:16,z:9});
  R.tick(s,1300);
  assert.equal(s.bell.ringAt,4900);
  R.tick(s,4900);
  assert.deepEqual(Object.keys(s.bell.feet),['p1']);
  assert.equal(s.bell.paths[1].owner,'p1');
  assert.equal(s.bell.paths[2],undefined);
  p2.away=false;
  R.tick(s,5000);
  assert.equal(s.bell.paths[2].owner,'p2');
  assert.equal(s.bell.ringAt,4900);
});

test('a disconnected explorer cannot hold the cast or perform the final covering',()=>{
  const s=pair(),p=at(s,'p1','mannequin'),q=at(s,'p2','mannequin');
  s.items.cloth=true;s.science.installed=true;
  q.lamp=true;
  R.tick(s,1200);assert(s.science.watched);
  q.away=true;act(s);
  assert(!s.science.watched);
  assert.equal(s.science.pursuing,p.id);
  assert.equal(s.day,1);
  p.away=true;R.tick(s,26000);
  assert(!s.science.pursuing && !s.science.due);
  assert(!p.trapped && !q.trapped);
});

test('the cast can cross an absent player or return to its base without trapping their next pose',()=>{
  for(const reset of [false,true]){
    const s=pair(),{p1,p2}=s.players,m=s.science,base=W.spots.mannequin;
    Object.assign(p1,{floor:2,x:26.6,z:5.82,lamp:false});
    for(let t=1000;t<=16000;t+=100)R.tick(s,t);
    const next=structuredClone(s);
    R.tick(next,m.nextStep);
    const spot=reset?{x:base.targetX,z:base.targetZ}:{x:next.science.x,z:next.science.z};
    assert(W.canStand(2,spot.x,spot.z,.23,s.washroom,s.tickAt,m));
    Object.assign(p2,spot,{floor:2,lamp:false,away:true});
    const old={...p2};
    if(reset)for(let t=16100;t<=23000;t+=100)R.tick(s,t);
    else R.tick(s,m.nextStep);
    assert.equal(p1.trapped,reset);
    assert.equal(m.x,spot.x);assert.equal(m.z,spot.z);
    assert(!p2.trapped && p2.away);
    assert(W.canStand(2,p2.x,p2.z,.23,s.washroom,s.tickAt,m));
    assert.equal(W.roomAt(2,p2.x,p2.z).id,'science');
    p2.away=false;
    assert(R.step(s,'p2',old,'use',s.tickAt+40).teleport);
  }
});

test('the shadow waits outside an empty music room and seizes only a returning player',()=>{
  const s=music(),m=s.music,p=at(s,'p1','piano'),q=s.players.p2;
  const end=R.finalDeadline(m);
  p.away=true;
  m.shadow.progress=.9999;
  R.tick(s,s.tickAt+500);
  assert(!p.trapped && m.shadow && m.shadow.progress<.8);
  assert.equal(R.finalDeadline(m),end);
  at(s,'p2','piano');
  m.shadow.progress=.9999;
  R.tick(s,s.tickAt+500);
  assert(q.trapped && !p.trapped);
  assert.equal(s.lockup.id,'p2');
  assert.equal(s.phase,'active');
  assert.equal(s.book,'p1');
  assert(!m.startedAt);
});

test('the fourth deadline cannot use a disconnected starter or pianist as a decoy',()=>{
  for(const where of ['musicDoor','piano']){
    const s=music(),p=at(s,'p1',where),q=s.players.p2;
    p.away=true;
    R.tick(s,R.finalDeadline(s.music));
    assert(!p.trapped && q.trapped);
    assert.equal(s.phase,'active');
    assert.equal(s.book,'p1');
    assert(!s.music.startedAt);
    p.away=false;
    at(s,'p1','rescue');act(s);
    assert(!q.trapped);
  }
  const s=music();
  s.players.p1.away=true;s.players.p2.trapped=true;
  R.tick(s,R.finalDeadline(s.music));
  assert.equal(s.phase,'active');
  assert(!s.players.p1.trapped && !s.music.startedAt);
});

test('the active rescuer can still unlock a disconnected captive before they return',()=>{
  const s=music(),q=at(s,'p2','piano');
  R.tick(s,R.finalDeadline(s.music));
  assert(q.trapped);
  q.away=true;
  const stale={...q};
  at(s,'p1','rescue');act(s);
  assert(!q.trapped && q.away);
  assert.equal(s.lockup.freedAt,s.tickAt);
  q.away=false;
  assert(R.step(s,'p2',stale,'knock',s.tickAt+50).teleport);
  assert.equal(q.knocks,0);
});

test('a missing metronome holder cannot support a key or grab again before reconnecting',()=>{
  const s=music(),q=at(s,'p2','metronome'),m=s.music;
  at(s,'p1','piano');act(s,'p2');
  assert.equal(m.steadyBy,'p2');
  q.away=true;
  act(s,'p1','note:'+m.pattern[0]);
  assert.equal(m.steadyBy,null);
  assert.equal(m.progress,0);
  assert.equal(R.context(s,'p2').target,null);
  act(s,'p2');assert.equal(m.steadyBy,null);
  q.away=false;
  act(s,'p2');assert.equal(m.steadyBy,'p2');
  act(s,'p1','note:'+m.pattern[0]);assert.equal(m.progress,1);
});

test('the last position cannot receive the notebook or count as a partner at the exit',()=>{
  const s=pair(),{p1,p2}=s.players;
  Object.assign(p1,face(p1,{...p2,targetY:1.3}));
  assert.equal(R.context(s,'p1').target,'give');
  p2.away=true;
  assert.notEqual(R.context(s,'p1').target,'give');
  act(s,'p1','give');assert.equal(s.book,'p1');
  p2.away=false;
  act(s,'p1','give');assert.equal(s.book,'p2');
  s.day=2;s.science.sealed=s.music.sealed=true;
  at(s,'p1','exit');
  p2.away=true;
  act(s);assert.equal(s.phase,'active');
  p2.away=false;
  act(s);assert.equal(s.phase,'won');
});

test('the stall cannot hand a key to an absent listener',()=>{
  const s=pair(),q=at(s,'p2','washKnock');
  Object.assign(s.mystery,{deskRead:true,mirrorRead:true});
  for(const t of [2000,2650,3300])R.step(s,'p2',null,'use',t);
  assert(s.mystery.responseAt);
  q.away=true;
  R.tick(s,s.mystery.responseAt);
  assert(!s.mystery.knockBy && !s.mystery.responseAt);
  assert.equal(s.mystery.keyRevealed,false);
});

function rejoin(s,old){
  const p=s.players.p2;
  assert(p.away && p.warp===old.warp+1);
  for(const t of [s.tickAt,s.tickAt+500])
    assert(W.canStand(1,p.x,p.z,.23,s.washroom,t),'clear of both the moving and resting door');
  p.away=false;
  assert(R.step(s,p.id,old,'use',s.tickAt+40).teleport);
  assert(!R.step(s,p.id,{...p,z:p.z+.025},'',s.tickAt+500).teleport);
}
test('both sides of the restroom entrance respect live players and keep a safe spot for rejoining',()=>{
  const door=W.floors[1].doors.find(d=>d.room==='restroom');
  for(const dz of [-.06,.19]){
    const s=pair(),{p1,p2}=s.players;
    s.book='p2';
    Object.assign(p1,{x:door.x,z:door.z+.94});
    Object.assign(p1,face(p1,W.washEntry.target(p1,s.washroom)));
    Object.assign(p2,{x:door.x,z:door.z+dz});
    const old={...p2},side=W.roomAt(1,p2.x,p2.z);
    assert.equal(R.context(s,'p1').target,'washEntry');
    act(s);assert(s.washroom.entryOpen);
    p2.away=true;
    act(s);assert(!s.washroom.entryOpen);
    assert.equal(W.roomAt(1,p2.x,p2.z),side);
    rejoin(s,old);
  }
});

test('a disconnected player cannot block a stall or reconnect inside its moving leaf',()=>{
  for(const i of [0,1])for(const dz of [-.5,.08]){
    const s=pair(),q=s.players.p2;
    s.book='p2';
    const p=at(s,'p1','stall:'+(i+1));
    Object.assign(q,{x:p.x,z:W.washroom.frontZ+dz});
    const old={...q};
    act(s);assert(s.washroom.stalls[i]);
    q.away=true;
    act(s);assert(!s.washroom.stalls[i]);
    assert((q.z-W.washroom.frontZ)*dz>0);
    rejoin(s,old);
  }
});
