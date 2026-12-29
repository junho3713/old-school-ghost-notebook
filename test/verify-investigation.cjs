const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js');
const M=require('../mystery.js');
const {face,finishSeal}=require('./verify-school-ritual.cjs');
let time=100000;
function at(s,key,id='p1',standing,target){
  const spot=W.spots[key],p=s.players[id],where=standing||spot;
  assert(W.canStand(where.floor,where.x,where.z,.23,s.washroom,time));
  Object.assign(p,{floor:where.floor,x:where.x,z:where.z},face(where,target||spot));
  return R.context(s,id).target;
}
function press(s,id='p1',action='use'){return R.step(s,id,null,action,time+=40);}
function useAt(s,key,id='p1'){assert.equal(at(s,key,id),key);return press(s,id);}
function collectPart(s,key,id,roomLighting){
  const spot=W.spots[key], p=s.players[id], room=spot.room;
  p.lamp=false;s.lights[room]=false;
  assert.notEqual(at(s,key,id),key);press(s,id);assert.equal(s.mystery[key],false);
  p.lamp=!roomLighting;s.lights[room]=roomLighting;
  at(s,key,id);p.yaw+=Math.PI;
  assert.notEqual(R.context(s,id).target,key);
  press(s,id);assert.equal(s.mystery[key],false);
  useAt(s,key,id);assert.equal(s.mystery[key],true);
  assert.notEqual(at(s,key,id),key);
  p.lamp=true;
}
function knocks(s){
  at(s,'washKnock');s.players.p1.lamp=false;
  for(let i=0;i<3;i++){time+=470;press(s);}
}
const pair=R.create('coop',time);R.addPlayer(pair,time);
const m=pair.mystery;
at(pair,'chestPin');press(pair);assert.equal(m.chestPin,false,'the notebook has not been found yet');
assert.notEqual(at(pair,'sealLeft'),'sealLeft','a second-night part is inactive on the first night');
useAt(pair,'deskMemo');assert(!m.deskRead);
knocks(pair);R.tick(pair,time+=3000);assert(!m.keyRevealed && m.scareAt>0);
useAt(pair,'book');
pair.players.p1.lamp=false;useAt(pair,'deskMemo');assert(!m.deskRead);
pair.players.p1.lamp=true;useAt(pair,'deskMemo');assert(m.deskRead);
pair.players.p1.lamp=false;useAt(pair,'broadcastLog');assert(!m.broadcastRead);
pair.lights.broadcast=true;useAt(pair,'broadcastLog');assert(m.broadcastRead);pair.players.p1.lamp=true;
useAt(pair,'heartCabinet');assert(!m.cabinetOpen);
useAt(pair,'washKnock');const scare=m.scareAt;assert(scare>0 && !m.knocks);
pair.players.p1.lamp=false;pair.lights.restroom=true;time+=500;press(pair);
assert(m.scareAt>scare && m.knocks===0);
pair.lights.restroom=false;knocks(pair);assert(m.responseAt>time);
pair.players.p1.x+=.18;R.tick(pair,time+=100);assert(!m.responseAt && !m.keyRevealed);
knocks(pair);R.tick(pair,time+=2490);assert(m.responseAt>time && !m.keyRevealed);
R.tick(pair,time+=15);assert(m.keyRevealed && !m.keyTaken);
useAt(pair,'stallKey','p2');assert(m.keyTaken);
useAt(pair,'heartCabinet','p2');assert(m.cabinetOpen && !pair.items.heart);
const opened=m.cabinetAt;
assert.equal(opened,time);
useAt(pair,'heartCabinet','p1');assert(!pair.items.heart,'a partner cannot skip the door opening');
assert.equal(m.cabinetAt,opened,'early inspection must not restart the key turn');
R.tick(pair,time=opened+1400);
useAt(pair,'heartCabinet','p1');assert(pair.items.heart);
assert(M.evidence(pair,'p1').some(item=>item.key==='loanCard'));
assert(!M.evidence(pair,'p2').some(item=>item.key==='loanCard'));
at(pair,'mannequin','p2');
useAt(pair,'mannequin');assert(!pair.science.installed && pair.items.heart);
collectPart(pair,'chestPin','p1',true);
useAt(pair,'mannequin');assert(!pair.science.installed && pair.items.heart);
collectPart(pair,'stubDriver','p2',false);
at(pair,'mannequin','p2');useAt(pair,'mannequin');
assert.equal(R.context(pair,'p1').kind,'fitting');
assert(!pair.science.installed,'use alone cannot fit the heart');
press(pair,'p1','fit:0');assert(!pair.science.installed,'an invalid notch cannot fit the heart');
press(pair,'p1','fit:'+R.pinMark(pair));assert(pair.science.installed);
for(const key of ['ragRack','ragStall1','ragStall2']){
  const s=R.create('solo',time);
  assert(['ragRack','ragStall1','ragStall2'].includes(s.mystery.ragSpot));
  s.mystery.ragSpot=key;
  useAt(s,'book');
  s.players.p1.lamp=false;assert.notEqual(at(s,key),key);
  s.players.p1.lamp=true;at(s,key);s.players.p1.yaw+=Math.PI;
  assert.notEqual(R.context(s,'p1').target,key);
  for(const other of ['ragRack','ragStall1','ragStall2'].filter(n=>n!==key))assert.notEqual(at(s,other),other);
  useAt(s,key);assert(s.items.cloth);assert.notEqual(at(s,key),key);
}
// Simulate the new night's mystery state without skipping a gate in the playable solution test.
const nightly=R.createMusicPractice(time);
nightly.practice=false;nightly.mystery=M.create();nightly.mystery.bookFound=true;
assert.notEqual(at(nightly,'stubDriver'),'stubDriver');
const secret=nightly.music.pattern;
const masked=()=>M.view(nightly,'p1');
assert.deepEqual(masked().music.pattern,[]);
assert.deepEqual(masked().mystery.visibleChalk,[]);
assert.equal(masked().mystery.visibleMirror,'');
useAt(nightly,'musicDoor');useAt(nightly,'metronome');time+=1000;
at(nightly,'piano');press(nightly,'p1','note:'+secret[0]);assert.equal(nightly.music.progress,0);
at(nightly,'chalkCode');nightly.players.p1.lamp=false;
assert(!M.chalkVisible(nightly,nightly.players.p1));assert.deepEqual(masked().mystery.visibleChalk,[]);
nightly.lights.music=true;assert(M.chalkVisible(nightly,nightly.players.p1));nightly.players.p1.lamp=true;
assert.deepEqual(masked().mystery.visibleChalk,secret.slice(0,2));
assert.deepEqual(masked().music.pattern,[]);useAt(nightly,'chalkCode');
at(nightly,'mirrorCode');assert(!M.mirrorVisible(nightly,nightly.players.p1));
useAt(nightly,'tap:2');at(nightly,'mirrorCode');nightly.players.p1.lamp=false;
assert(!M.mirrorVisible(nightly,nightly.players.p1));
nightly.players.p1.lamp=true;nightly.lights.restroom=true;
assert(!M.mirrorVisible(nightly,nightly.players.p1));nightly.lights.restroom=false;
assert(M.mirrorVisible(nightly,nightly.players.p1));
assert.equal(masked().mystery.visibleMirror,'');
useAt(nightly,'mirrorCode');
for(const zone of [2,0,1,4,3]){
  const view=masked();
  assert.equal(R.context(view,'p1').kind,'wipe');
  assert.equal(view.mystery.visibleMirror,'');
  assert.equal(view.mystery.mirrorNote,'');
  assert.deepEqual(view.music.pattern,[]);
  press(nightly,'p1','wipe:'+zone);
}
assert.equal(nightly.mystery.mirrorNote,secret[2]);
assert.equal(masked().mystery.visibleMirror,secret[2]);
assert.deepEqual(masked().music.pattern,secret);at(nightly,'piano');
for(const note of secret)press(nightly,'p1','note:'+note);
assert.equal(nightly.music.progress,3);press(nightly);assert(!nightly.music.sealed);
collectPart(nightly,'sealRight','p1',false);
useAt(nightly,'piano');assert(!nightly.music.sealed);
collectPart(nightly,'sealLeft','p1',true);
useAt(nightly,'piano');
assert.equal(R.context(nightly,'p1').kind,'use');
assert.match(M.missingSeal(nightly),/방향.*높이/);
press(nightly,'p1','align:0:0:1');
press(nightly,'p1','align:1:0:0');
assert.equal(R.context(nightly,'p1').kind,'seal');
finishSeal(nightly,action=>press(nightly,'p1',action));
assert(nightly.music.sealed);
console.log('Notebook and light requirements, physical key and cabinet, all cloth sites, sight and day gates for four finds, shared heart hardware, split melody privacy and talisman assembly passed.');
