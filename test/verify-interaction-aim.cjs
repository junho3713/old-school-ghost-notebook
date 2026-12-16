const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const w=require('../world.js');
const rules=require('../rules.js');
const {face}=require('./verify-school-ritual.cjs');
let now=16000;
function pose(s,id,at,dest){
  assert(w.canStand(at.floor,at.x,at.z),'Fixture is not standable '+JSON.stringify(at));
  const p=s.players[id];
  Object.assign(p,{x:at.x,z:at.z,floor:at.floor},face(at,dest));
  return p;
}
const target=(s,id='p1',view)=>rules.context(s,id,view).target;
const run=(s,id='p1',action='use')=>rules.step(s,id,null,action,now+=50);
const practice=rules.createMusicPractice(now);
assert.equal(target(practice),'musicDoor');
for(const id of ['musicDoor','musicRearDoor']){
  const outside=w.spots[id],inside={...outside,z:outside.z-1.55,targetX:outside.insideX,targetZ:outside.insideZ};
  for(const at of [outside,inside]){
    const s=rules.createMusicPractice(now),p=pose(s,'p1',at,at);
    const before=JSON.stringify(s);
    assert.equal(target(s),id);
    assert.equal(target(s,'p1',{yaw:p.yaw+Math.PI}),null);
    assert.equal(target(s,'p1',{pitch:1.2}),null);
    assert.equal(JSON.stringify(s),before,'HUD query mutated state');
    const toward=p.yaw;
    rules.step(s,'p1',{...p,yaw:toward+Math.PI},'use',now+=50);
    assert.equal(s.music.startedAt,0);
    rules.step(s,'p1',{...p,yaw:toward},'use',now+=50);
    assert(s.music.startedAt>0);
  }
}
console.log('Practice spawn, both sides of both sliding handles, turn-away and pitch, immutable HUD and authoritative use passed.');
const s=rules.createMusicPractice(now);run(s);
const p=pose(s,'p1',w.spots.metronome,w.spots.metronome);
run(s);now+=1500;
pose(s,'p1',w.spots.piano,w.spots.piano);
assert.equal(target(s),'piano');
const toward=p.yaw;
rules.step(s,'p1',{...p,yaw:toward+Math.PI},'note:'+s.music.pattern[0],now+=50);
assert.notEqual(target(s),'piano');assert.equal(s.music.progress,0);
rules.step(s,'p1',{...p,yaw:toward},'note:'+s.music.pattern[0],now+=50);
assert.equal(s.music.progress,1);
const piano=w.floors[2].props.find(q=>q.type==='piano');
pose(s,'p1',{floor:2,x:piano.x-.40,z:piano.z+piano.hw+.50},w.spots.piano);
assert.notEqual(target(s),'piano','ray reached keys through raised piano lid');
const drop={x:21.9,z:8.75,floor:2};
s.book=null;s.bookDrop=drop;pose(s,'p1',drop,drop);
assert.equal(target(s),'book');assert.notEqual(target(s,'p1',{pitch:0}),'book');
run(s);assert.equal(s.book,'p1');
console.log('Keyboard sight, stale piano input, raised lid and picking up a dropped journal at the feet passed.');
const pair=rules.create('coop',now);
rules.addPlayer(pair,now);pair.book='p1';pair.bookDrop=null;
const pane=w.floors[2].windows.find(q=>q.kind==='classroom' && q.room==='science');
const left={floor:2,x:pane.x,z:pane.z+.58},right={floor:2,x:pane.x,z:pane.z-.58,targetY:1.30};
pose(pair,'p1',left,right);pose(pair,'p2',right,left);
assert.notEqual(target(pair),'give');run(pair,'p1','give');assert.equal(pair.book,'p1');
pair.book=null;pair.bookDrop={x:right.x,z:right.z,floor:2};
pose(pair,'p1',left,pair.bookDrop);assert.notEqual(target(pair),'book');run(pair);assert.equal(pair.book,null);
pair.book='p1';pair.bookDrop=null;
// The same pair should be able to pass the journal across an open doorway.
const opening=w.floors[2].doors.find(q=>q.room==='science' && q.role==='front');
left.x=right.x=opening.x;pose(pair,'p2',right,left);const holder=pose(pair,'p1',left,right);
const yaw=holder.yaw;holder.yaw+=Math.PI;
assert.notEqual(target(pair),'give');run(pair,'p1','give');assert.equal(pair.book,'p1');
holder.yaw=yaw;assert.equal(target(pair),'give');run(pair);
assert.equal(pair.book,'p2');
// A freestanding easel between two players blocks direct handoff just like its canvas.
const easel=w.floors[2].props.filter(q=>q.type==='easel' && q.room==='art').sort((a,b)=>b.z-a.z)[0];
const one={floor:2,x:easel.x-.74,z:easel.z,targetY:1.30},two={...one,x:easel.x+.74};
pose(pair,'p2',one,two);pose(pair,'p1',two,one);
assert.notEqual(target(pair,'p2'),'give');run(pair,'p2','give');assert.equal(pair.book,'p2');
console.log('Wall and glass deny pickup/transfer, doorway permits facing transfer, facing away and intervening canvas deny transfer.');
const start=performance.now(),samples=10000;
for(let i=0;i<samples;i++)rules.context(pair,'p2');
console.log('10,000 context calls, same pose near two players and an occluder:',Math.round(performance.now()-start),'ms');
