'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const rules=require('../rules.js'),world=require('../world.js'),clues=require('../mystery.js');
function second(mode='solo'){
  const s=rules.create(mode,0);
  if(mode==='coop')rules.addPlayer(s,0);
  s.day=2;s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;s.science.sealed=true;
  s.music.pattern=rules.pitches.slice(0,3);
  Object.assign(s.players.p1,{x:18,z:9,floor:1,yaw:Math.PI/2});
  return s;
}
function walk(s,p=s.players.p1,dir=1,n=19){
  rules.tick(s,s.tickAt+100);
  for(let step=0;step<n;step++){
    const result=rules.step(s,p.id,{...p,x:p.x+dir*.275},'',s.tickAt+100);
    assert(!result.teleport);
  }
}
function stop(s,p=s.players.p1){
  rules.tick(s,s.tickAt+380);
  const mark=rules.followingSteps(s,p.floor);
  assert(mark);
  return mark;
}
function aim(p,m){
  const dx=m.targetX-p.x,dz=m.targetZ-p.z;
  return {...p,yaw:Math.atan2(dx,dz),pitch:Math.atan2(m.targetY-1.59,Math.hypot(dx,dz))};
}
test('a walk arms the delayed steps, silence lets them pass, and light is needed to recover the trace',()=>{
  const s=second(),p=s.players.p1;
  delete s.afterSteps; // older saved campaign
  walk(s);
  assert(rules.followingPace(s,p.id));
  assert.equal(rules.followingSteps(s,1),null);
  const trail=stop(s);
  assert.equal(trail.count,7);assert(!trail.settled);
  assert.equal(rules.followingPace(s,p.id),null);
  assert.equal(rules.followingSteps(s,2),null);
  const pose=aim(p,trail);
  assert.notEqual(rules.context(s,p.id,pose).target,'wetTrace');
  const saved=JSON.parse(JSON.stringify(s));
  for(let beat=0;beat<7;beat++){
    const m=rules.followingSteps(saved,1,trail.at+410*beat);
    assert.equal(m.count,7+beat);
    assert.equal(m.x,trail.x);
    assert.equal(m.z,trail.z);
  }
  const now=trail.at+2700;
  const dark=rules.step(s,p.id,{...pose,lamp:false},'use',now);
  assert.match(dark.notice,/손전등/);
  assert(!s.mystery.roll.trace);
  const lit=rules.step(s,p.id,pose,'use',now+100);
  assert.equal(lit.examined,'wetTrace');
  assert.equal(s.mystery.roll.traceNight,2);
  assert.match(clues.traceRecord(s).from,/둘째 밤/);
  assert.match(rules.journalPages(s,'p1').optional,/멈춰도/);
  assert.equal(rules.followingSteps(s,1,now+1050),null);
  assert.equal(s.bell,null);
  assert(!s.mystery.roll.letters.some(Boolean));
  assert(!p.trapped && !s.music.startedAt);
});
test('a fixed trail is visible to both explorers and the non-holder can inspect it',()=>{
  const s=second('coop'),p=s.players.p1,q=s.players.p2;
  walk(s);const m=stop(s);
  Object.assign(q,{x:p.x,z:p.z});
  const target=aim(q,m);
  const stateAt=JSON.stringify(s.afterSteps.paths);
  walk(s,p,-1);
  rules.tick(s,s.tickAt+1200);
  assert.equal(JSON.stringify(s.afterSteps.paths),stateAt);
  const result=rules.step(s,q.id,target,'use',s.tickAt+100);
  assert.equal(result.examined,'wetTrace');
  assert.equal(s.book,'p1');
  assert.equal(rules.journalPages(s,q.id).optional,undefined);
  assert.match(rules.journalPages(s,p.id).optional,/발소리/);
  assert.notEqual(rules.context(s,p.id,aim(p,m)).target,'wetTrace');
});
test('turning around, short walks, stepping away, and leaving the floor do not plant false tracks',()=>{
  const s=second(),p=s.players.p1;
  for(let i=0;i<4;i++)walk(s,p,i%2?-1:1,11);
  rules.tick(s,s.tickAt+490);
  assert(!rules.followingPace(s,p.id));assert(!rules.followingSteps(s,1));
  walk(s);assert(rules.followingPace(s,p.id));
  p.away=true;rules.tick(s,s.tickAt+500);
  assert(!rules.followingSteps(s,1));
  p.away=false;walk(s);p.floor=2;rules.tick(s,s.tickAt+420);
  assert(!rules.followingSteps(s,1));assert(!rules.followingSteps(s,2));
  walk(s,p,-1);p.trapped=true;rules.tick(s,s.tickAt+450);
  assert(!rules.followingSteps(s,2));
});
test('no new encounter during the dismissal, practice, an active performance, or after roll call',()=>{
  for(const skip of [s=>s.day=1,s=>s.practice=true,s=>Object.assign(s.music,{startedAt:1,hushUntil:5000,due:25000,round:1}),
    s=>s.mystery.roll.released=true,s=>s.mystery.bookFound=false]){
    const s=second();
    skip(s);walk(s);rules.tick(s,s.tickAt+410);
    assert(!rules.followingPace(s,'p1'));assert(!rules.followingSteps(s,1));
  }
});
test('both directions leave seven physically reachable prints clear of walls, lockers and windows',()=>{
  for(const floor of [1,2])for(const dir of [-1,1])for(const z of [8.13,9,10.56]){
    for(const end of [.9,2.1,5.5,10.7,18,39,50.9,54,55.1]){
      const start=end-dir*.275*19;
      if(start<.9 || start>55.1)continue;
      const s=second(),p=s.players.p1;
      Object.assign(p,{floor,z,x:start});walk(s,p,dir);
      const m=stop(s);
      for(let k=0;k<7;k++){
        const x=m.x+m.side*k*.53,y=m.z+m.side*(k%2?-.096:.096);
        assert(world.canStand(floor,x,y,.24));
      }
    }
  }
});
test('a first-night tracing is never overwritten and never creates another pickup',()=>{
  const s=second(),p=s.players.p1;
  Object.assign(s.mystery.roll,{trace:true,traceAt:0});
  walk(s);const trail=stop(s);
  rules.tick(s,s.tickAt+3200);
  assert.notEqual(rules.context(s,p.id,aim(p,trail)).target,'wetTrace');
  assert.match(clues.traceRecord(s).from,/4:44/);
  assert(!rules.followingSteps(s,1,trail.at+7100));
});
