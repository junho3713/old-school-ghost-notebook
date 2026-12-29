const assert=require('node:assert/strict');
const w=require('../world.js');
const r=require('../rules.js');
let now=1000;
const cell=.35,nx=Math.ceil(w.width/cell),nz=Math.ceil(w.depth/cell),layer=nx*nz;
function key(q){return (q.floor-1)*layer+Math.floor(q.z/cell)*nx+Math.floor(q.x/cell);}
function point(k){return {floor:1+Math.floor(k/layer),x:(k%nx+.5)*cell,z:(Math.floor((k%layer)/nx)+.5)*cell};}
const edges=[new Map(),new Map()];
function neighbours(k,unlocked,model){
  const cur=point(k),out=[];
  // Both the vacated stand and the cast's current footprint change the lab graph.
  const dynamic=model && cur.floor===2 && w.roomAt(2,cur.x,cur.z)?.id==='science';
  const cache=edges[Number(unlocked)];
  if(!dynamic && cache.has(k))return cache.get(k);
  for(const [dx,dz] of [[cell,0],[-cell,0],[0,cell],[0,-cell]]){
    const end=w.move(cur.floor,cur.x,cur.z,dx,dz,unlocked,undefined,undefined,dynamic?model:undefined);
    if(Math.hypot(end.x-cur.x-dx,end.z-cur.z-dz)<.001)out.push(key(end));
  }
  if(!dynamic)cache.set(k,out);
  return out;
}
function route(p,dest,unlocked,model){
  const start=key(p),goal=key(dest),seen=new Map([[start,null]]),open=[start];
  for(let i=0;i<open.length;i++){
    const k=open[i];
    if(k===goal){
      const result=[];
      for(let a=k;a!==start;a=seen.get(a))result.unshift(point(a));
      if(result.length)result.unshift(point(start));
      result.push(dest);return result;
    }
    for(const n of neighbours(k,unlocked,model))if(!seen.has(n)){seen.set(n,k);open.push(n);}
  }
  throw Error('No walkable route from '+JSON.stringify(p)+' to '+JSON.stringify(dest));
}
function mannequinSpot(s,id){
  const p=s.players[id],m=s.science,spot=w.spots.mannequin;
  const gap=q=>Math.hypot(q.x-m.x,q.z-m.z);
  const clear=q=>w.canStand(2,q.x,q.z,.23,s.washroom,s.tickAt,m);
  if(gap(spot)>.8 && gap(spot)<1.8 && clear(spot) && clear(point(key(spot))))
    return spot;
  // Approach on the player's side, keeping a clear patch of floor to aim from.
  const center=key({...m,floor:2}),choices=[];
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    const q=point(center+i*nx+j);
    if(gap(q)>.9 && gap(q)<1.4 && w.roomAt(2,q.x,q.z)?.id===spot.room && clear(q))
      choices.push(q);
  }
  const distance=q=>Math.hypot(q.x-p.x,q.z-p.z);
  assert(choices.length,'no clear floor near the moving cast');
  choices.sort((a,b)=>distance(a)-distance(b));
  return choices[0];
}
function* mannequinRoute(s,id){
  const p=s.players[id],m=s.science;
  for(let attempt=0;attempt<12;attempt++){
    const {x,z}=m;
    for(const q of route(p,mannequinSpot(s,id),s.eastOpen,m)){
      if(Math.hypot(x-m.x,z-m.z)>.3)break;
      yield q;
    }
    if(Math.hypot(x-m.x,z-m.z)<=.3)return;
  }
  assert.fail('could not catch up to the moving cast');
}
function go(s,id,destination){
  const p=s.players[id],dest=typeof destination==='string'?w.spots[destination]:destination;
  for(const waypoint of destination==='mannequin'?mannequinRoute(s,id):route(p,dest,s.eastOpen)){
    if(s.bell && now<s.bell.endAt)r.tick(s,now=s.bell.endAt);
    now+=76;
    const result=r.step(s,id,{...p,...waypoint,yaw:dest.yaw??p.yaw},'',now);
    assert(!result.teleport,'Rejected waypoint '+JSON.stringify(waypoint)+' at '+JSON.stringify(p)+' for '+destination);
  }
  if(dest.targetX!==undefined || dest===s.bookDrop){
    const target=destination==='mannequin'?{...dest,targetX:s.science.x,targetZ:s.science.z}:dest;
    r.step(s,id,{...p,...face(p,target)},'',now+=20);
  }
}
const heights={book:.56,piano:.94,metronome:1.05,mannequin:1.25,heart:.99,cloth:.91,exit:1.2,rescue:1.10,east2:.67,musicDoor:.96,musicRearDoor:.96};
function face(p,dest){
  const dx=(dest.targetX ?? dest.x)-p.x,dz=(dest.targetZ ?? dest.z)-p.z;
  const y=dest.targetY ?? heights[dest.id] ?? .10;
  return {yaw:Math.atan2(dx,dz),pitch:Math.max(-1.25,Math.atan2(y-1.59,Math.hypot(dx,dz)))};
}
function act(s,id,action='use'){return r.step(s,id,null,action,now+=45);}
function use(s,id,landmark){go(s,id,landmark);assert.equal(r.context(s,id).target,landmark);return act(s,id);}
function sealActions(s){
  const order=r.sealOrder(s);
  assert.deepEqual([...order].sort(),[0,1,2]);
  return order.map((mark,i)=>'seal:'+i+':'+mark);
}
function finishSeal(s,press){
  assert(!s.music.sealed,'inspecting the lid must not bypass the impressions');
  assert.equal(s.music.imprints,0);
  for(const [i,action] of sealActions(s).entries()){
    press(action);
    assert.equal(s.music.imprints,i+1);
    assert.equal(s.music.sealed,i===2);
  }
}
function perform(s,id){
  for(const n of s.music.pattern)act(s,id,'note:'+n);
  assert.equal(s.music.progress,3);
  act(s,id);
  finishSeal(s,action=>act(s,id,action));
  assert(s.music.sealed);
}
function collectEvidence(s,id,goTo,useAt,press,advance){
  const p=s.players[id];
  p.lamp=true;
  useAt(s,id,'deskMemo');assert(s.mystery.deskRead);
  useAt(s,id,'broadcastLog');assert(s.mystery.broadcastRead);
  goTo(s,id,'washKnock');p.lamp=false;
  for(let i=0;i<3;i++){advance(480);press(s,id);}
  assert(s.mystery.responseAt>0);
  r.tick(s,advance(2600));assert(s.mystery.keyRevealed);
  p.lamp=true;
  useAt(s,id,'stallKey');useAt(s,id,'heartCabinet');
  assert(s.mystery.cabinetOpen && !s.items.heart);
  press(s,id);assert(!s.items.heart);
  r.tick(s,advance(1400));
  press(s,id);assert(s.items.heart);
  useAt(s,id,s.mystery.ragSpot);
  useAt(s,id,'stubDriver');useAt(s,id,'chestPin');
  assert(s.mystery.stubDriver && s.mystery.chestPin);
}
function collectSecondNightEvidence(s,id,useAt){
  useAt(s,id,'chalkCode');useAt(s,id,'tap:1');useAt(s,id,'mirrorCode');
  assert.equal(r.context(s,id).kind,'wipe');
  for(let zone=0;zone<5;zone++){
    assert.equal(s.mystery.mirrorNote,'');
    r.step(s,id,null,'wipe:'+zone,s.tickAt+1);
  }
  assert.deepEqual([...s.mystery.chalkNotes,s.mystery.mirrorNote],s.music.pattern);
  assert.ok(r.scoreLine(s,s.book).endsWith(s.music.pattern[2]));
  useAt(s,id,'sealLeft');useAt(s,id,'sealRight');
  assert(s.mystery.sealLeft && s.mystery.sealRight);
  assert.deepEqual(s.mystery.sealFit,{dy:-2,turned:true,revision:0});
  r.step(s,id,null,'align:0:-2:0',s.tickAt+1);
  r.step(s,id,null,'align:1:0:0',s.tickAt+1);
  assert(!s.mystery.sealFit);
}
function sealFirstDay(s){
  assert.equal(s.day,1);assert.equal(s.music.pattern.length,0);
  collectEvidence(s,'p1',go,use,act,delta=>now+=delta);
  if(s.mode==='coop')go(s,'p2','mannequin');
  go(s,'p1','mannequin');
  if(s.mode==='solo')act(s,'p1');
  assert.equal(r.context(s,'p1').kind,'fitting');
  act(s,'p1','fit:'+r.pinMark(s));assert.equal(s.science.installed,true);
  const before=structuredClone(s.players);
  const result=act(s,'p1');
  assert(result.teleport);
  assert.equal(s.day,2);
  assert(s.science.sealed && !s.music.startedAt && !s.music.sealed && s.music.pattern.length===3);
  for(const [id,old] of Object.entries(before)){
    const p=s.players[id];
    assert.equal(p.floor,1);assert.equal(w.roomAt(1,p.x,p.z).id,'entrance');
    assert(!p.trapped);assert.equal(p.warp,old.warp+1);
    const entrance=structuredClone(p);
    assert(r.step(s,id,old,'use',now+=45).teleport);
    assert.deepEqual(p,entrance);
  }
  assert.equal(s.phase,'active');
}
module.exports={route,mannequinRoute,face,collectEvidence,collectSecondNightEvidence,sealActions,finishSeal};
if(require.main===module){
for(const mode of ['solo','coop']){
  const s=r.create(mode,now);
  if(mode==='coop') r.addPlayer(s,now);
  use(s,'p1','book');
  assert.equal(s.practice,false);assert.match(r.notes(s,'p1'),/첫째 밤/);assert.doesNotMatch(r.notes(s,'p1'),/피아노|엘리제/);
  const p=s.players.p1;
  assert(r.step(s,'p1',{...p,floor:2},'',now+=50).teleport,'flat-ground floor jump');
  go(s,'p1','musicDoor');assert.equal(p.floor,2);assert.equal(p.warp,0);assert.equal(s.music.startedAt,0);
  assert.equal(r.context(s,'p1').target,null);act(s,'p1');assert(!s.music.startedAt);
  use(s,'p1','exit');assert.equal(s.phase,'active');
  sealFirstDay(s);assert.equal(s.book,'p1');assert.match(r.notes(s,'p1'),/둘째 밤/);
  assert.match(r.notes(s,'p1'),/첫째 밤의 기록/);assert.match(r.notes(s,'p1'),/□.*□.*□/);
  go(s,'p1','heart');assert.equal(r.context(s,'p1').target,null);collectSecondNightEvidence(s,'p1',use);use(s,'p1','musicDoor');
  assert(s.music.hushUntil>s.music.startedAt && s.music.round===1);
  if(mode==='coop'){
    // P2 guards the doorway from the gallery, away from the instrument.
    go(s,'p2','musicDoor');
    const guard=s.players.p2, shade=s.music.shadow;
    // Look up from the handle to the figure in the doorway.
    r.step(s,'p2',{...guard,pitch:0,yaw:Math.atan2(shade.x-guard.x,shade.z-guard.z)},'',now+=1000);
    assert.equal(s.music.guardBy,'p2');
    const heldAt=s.music.guardSince;
    assert.ok(heldAt>0&&heldAt<=now);
    r.tick(s,now+=80);assert.equal(s.music.guardSince,heldAt);
    r.step(s,'p2',{...guard,yaw:guard.yaw+Math.PI},'',now+=100);
    assert.equal(s.music.guardSince,0);
    r.step(s,'p2',{...guard,yaw:Math.atan2(shade.x-guard.x,shade.z-guard.z)},'',now+=100);
    assert.equal(s.music.guardSince,now);
  }else use(s,'p1','metronome');
  go(s,'p1','piano');perform(s,'p1');
  if(mode==='coop'){use(s,'p1','exit');assert.equal(s.phase,'active');go(s,'p2','exit');}
  use(s,'p1','exit');assert.equal(s.phase,'won');
  const retry=r.step(s,'p1',null,'restart',now+=50);
  assert(retry.teleport);assert.equal(s.day,1);assert.equal(s.music.pattern.length,0);
  for(const key of ['stubDriver','chestPin','sealLeft','sealRight'])assert.equal(s.mystery[key],false);
  console.log(mode,'day-scoped E targets and notebook, science, party warp to entrance, stale inputs, music, return, regroup and restart passed');
}
const practice=r.createMusicPractice(now);
assert.equal(r.context(practice,'p1').target,'musicDoor');
act(practice,'p1');use(practice,'p1','metronome');go(practice,'p1','piano');
const wrong=r.pitches.find(n=>n!==practice.music.pattern[0]);
act(practice,'p1','note:'+wrong);assert(practice.players.p1.trapped);assert(!practice.book);
for(let i=0;i<3;i++)act(practice,'p1','knock');
assert(!practice.players.p1.trapped);console.log('wrong note, dropped notebook and escape passed');
const rehearsal=r.createMusicPractice(now);
assert(rehearsal.mystery.sealLeft && rehearsal.mystery.sealRight);
act(rehearsal,'p1');use(rehearsal,'p1','metronome');go(rehearsal,'p1','piano');perform(rehearsal,'p1');
assert.equal(rehearsal.phase,'won');act(rehearsal,'p1','restart');
assert(rehearsal.practice && rehearsal.day===2 && !rehearsal.music.sealed && rehearsal.phase==='active');
const dropped=r.create('solo',now);
use(dropped,'p1','book');go(dropped,'p1','mannequin');
const captive=dropped.players.p1;
r.step(dropped,'p1',{...captive,lamp:false,yaw:captive.yaw+Math.PI},'',now+=100);r.tick(dropped,now+=23000);
assert(captive.trapped && !dropped.book && dropped.bookDrop.floor===2);
for(let i=0;i<3;i++)act(dropped,'p1','knock');
sealFirstDay(dropped);assert.equal(dropped.book,null);assert.deepEqual(dropped.bookDrop,w.spots.book);
use(dropped,'p1','book');assert.match(r.notes(dropped,'p1'),/분필/);
console.log('Practice win and practice restart; dropped book returns to entrance on the second day and opens the new page.');
const clock=r.createMusicPractice(now);
act(clock,'p1');
for(let round=1;round<=4;round++){
  assert.equal(clock.music.round,round);now=clock.music.due;r.tick(clock,now);
}
assert(clock.players.p1.trapped);assert(!clock.music.startedAt);console.log('fourth deadline passed');
const pair=r.create('coop',now);r.addPlayer(pair,now);
use(pair,'p1','book');sealFirstDay(pair);collectSecondNightEvidence(pair,'p1',use);go(pair,'p1','musicRearDoor');go(pair,'p2','metronome');
act(pair,'p1');act(pair,'p2');assert.equal(pair.music.steadyBy,'p2');
go(pair,'p1','piano');
act(pair,'p1','note:'+r.pitches.find(n=>n!==pair.music.pattern[0]));
assert(pair.players.p1.trapped);assert.equal(pair.bookDrop.floor,2);
go(pair,'p2','rescue');act(pair,'p2');assert(!pair.players.p1.trapped);assert.equal(pair.players.p1.warp,3);
go(pair,'p1',pair.bookDrop);act(pair,'p1');assert.equal(pair.book,'p1');
use(pair,'p1','musicDoor');use(pair,'p2','metronome');go(pair,'p1','piano');perform(pair,'p1');
console.log('co-op rear handle, metronome, capture, partner rescue, recover notebook, retry passed');
use(pair,'p1','east2');assert(pair.eastOpen);
const east=w.stairs.find(s=>s.id==='east'),[lower,upper]=east.flights;
const lowerX=(lower.x1+lower.x2)/2,upperX=(upper.x1+upper.x2)/2;
const halfZ=(east.landing.z1+east.landing.z2)/2;
go(pair,'p1',{floor:2,x:upperX,z:upper.z2+.42});
let previous=Infinity,changes=0;
for(const [x,z] of [[upperX,halfZ],[lowerX,halfZ],[lowerX,lower.z2+.42]]){
  for(let i=0;i<100;i++){
    const p=pair.players.p1,oldFloor=p.floor,dx=x-p.x,dz=z-p.z;
    const length=Math.hypot(dx,dz);
    if(length<.00001)break;
    const scale=Math.min(1,.095/length),v=w.move(p.floor,p.x,p.z,dx*scale,dz*scale,true);
    assert(Math.hypot(v.x-p.x,v.z-p.z)>.000001,'Shortcut blocked');
    assert(!r.step(pair,'p1',{...p,...v},'',now+=30).teleport);
    if(oldFloor!==p.floor)changes++;
    const height=(p.floor-1)*w.floorHeight+w.relativeHeight(p.floor,p.x,p.z);
    assert(height<=previous+.00001);previous=height;
  }
  assert(Math.hypot(pair.players.p1.x-x,pair.players.p1.z-z)<.00001);
}
assert.equal(pair.players.p1.floor,1);assert.equal(changes,1);
console.log('walkable east shortcut, both flights and half-landing, continuously descending, one floor transition passed');
}
