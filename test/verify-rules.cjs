const assert=require('node:assert/strict');
const w=require('../world.js');
const r=require('../rules.js');
const {route,mannequinRoute,face,collectEvidence,collectSecondNightEvidence,finishSeal}=require('./verify-school-ritual.cjs');
let t=100;
function act(s,id,action='use'){t+=50;return r.step(s,id,null,action,t);}
function go(s,id,spot) {
  const p=s.players[id], dest=w.spots[spot];
  for(const waypoint of spot==='mannequin'?mannequinRoute(s,id):route(p,dest,s.eastOpen)) {
    if(s.bell && t<s.bell.endAt)r.tick(s,t=s.bell.endAt);
    t+=90;
    const pose={...p,x:waypoint.x,z:waypoint.z,floor:waypoint.floor,yaw:dest.yaw,lamp:true};
    const result=r.step(s,id,pose,'',t);
    assert.equal(result.teleport,false,'Unexpected warp on route to '+spot+' from '+p.x+'/'+p.z+' at '+waypoint.x+'/'+waypoint.z);
  }
  const live=spot==='mannequin'?{...dest,targetX:s.science.x,targetZ:s.science.z}:dest;
  r.step(s,id,{...p,...face(p,live)},'',++t);
  assert.equal(r.context(s,id).target,spot);
}
function useAt(s,id,spot){go(s,id,spot);return act(s,id);}
for(const mode of ['solo','coop']) {
  const s=r.create(mode,t);
  if(mode==='coop') assert(r.addPlayer(s,t));
  useAt(s,'p1','book');
  assert.equal(s.book,'p1');
  if(mode==='coop') {
    const p=s.players.p1;
    r.step(s,'p1',{...p,...face(p,{...s.players.p2,targetY:1.3})},'',++t);
    act(s,'p1','give');assert.equal(s.book,'p2');
    assert(!r.notes(s,'p1').includes('움직이는 인체모형'));
    assert.match(r.notes(s,'p2'),/첫째 밤/);
  }
  collectEvidence(s,'p1',go,useAt,act,delta=>t+=delta);
  if(mode==='coop'){
    go(s,'p2','mannequin');
  }
  go(s,'p1','mannequin');
  if(mode==='solo') act(s,'p1');
  assert.equal(r.context(s,'p1').kind,'fitting');
  act(s,'p1','fit:'+r.pinMark(s));assert(s.science.installed);
  act(s,'p1');assert(s.science.sealed);
  assert.equal(s.book,mode==='coop'?'p2':'p1');
  collectSecondNightEvidence(s,'p1',useAt);
  for(const note of s.music.pattern)assert(r.notes(s,s.book).includes(note));
  useAt(s,'p1','musicDoor');
  if(mode==='coop') useAt(s,'p2','metronome');
  else useAt(s,'p1','metronome');
  go(s,'p1','piano');
  for(const note of s.music.pattern) act(s,'p1','note:'+note);
  act(s,'p1');finishSeal(s,action=>act(s,'p1',action));assert(s.music.sealed);
  if(mode==='coop'){
    go(s,'p2','exit');
  }
  useAt(s,'p1','exit');assert.equal(s.phase,'won');
  act(s,'p1','restart');assert.equal(s.phase,'active');
  console.log(mode+': pickup, traversal, two seals, exit and restart passed');
}
// A look from the old position would still reach at 2 m. Walk closer anyway.
const shifted=r.create('solo',t),stand=w.spots.mannequin;
go(shifted,'p1','mannequin');
const walker=shifted.players.p1;
Object.assign(shifted.science,{x:stand.x+2,z:stand.z});
assert.equal(Math.hypot(walker.x-shifted.science.x,walker.z-shifted.science.z),2);
go(shifted,'p1','mannequin');
assert(walker.x>stand.x+.5 && Math.hypot(walker.x-shifted.science.x,walker.z-shifted.science.z)<1.5);
assert(w.canStand(2,walker.x,walker.z,.23,shifted.washroom,t,shifted.science));
act(shifted,'p1');assert(shifted.science.stand);
const coop=r.create('coop',t);r.addPlayer(coop,t);
useAt(coop,'p1','book');go(coop,'p1','mannequin');
const p=coop.players.p1;
r.step(coop,'p1',{...p,yaw:0,lamp:false},'',++t);
r.step(coop,'p2',null,'',t+=23000);
assert(p.trapped && coop.book===null);
const stale={...p,warp:0};
assert(r.step(coop,'p1',stale,'knock',++t).teleport);
useAt(coop,'p2','rescue');assert(!p.trapped);
console.log('co-op capture, notebook drop, stale pose rejection and rescue passed');
