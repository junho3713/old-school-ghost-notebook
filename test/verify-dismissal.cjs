'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const w=require('../world.js'),r=require('../rules.js');
const {face}=require('./verify-school-ritual.cjs');
const hall={floor:1,x:14,z:9.6};
test('thirteen prints use the game clock, the last can be read after the bell and linked to the shoes',()=>{
  const s=ready(),p=s.players.p1;
  Object.assign(p,hall,{yaw:Math.PI/2});
  s.mystery.keyTaken=true;r.tick(s,100);
  const {ringAt,endAt}=s.bell;
  assert.equal(r.dismissalTrail(s,1),null);
  r.tick(s,ringAt);
  const anchor=r.dismissalTrail(s,1);
  assert.equal(anchor.count,1);assert.equal(r.dismissalTrail(s,2),null);
  for(let i=1;i<=13;i++)assert.equal(r.dismissalTrail(s,1,ringAt+(i-1)*740).count,i);
  r.step(s,p.id,{...p,yaw:Math.PI},'',ringAt+7500);
  assert.equal(r.dismissalTrail(s,1).targetX,anchor.targetX);
  Object.assign(p,face(p,anchor));
  r.tick(s,endAt-1);assert.notEqual(r.context(s,p.id).target,'wetTrace');
  r.tick(s,endAt);assert.equal(r.context(s,p.id).target,'wetTrace');
  const restored=JSON.parse(JSON.stringify(s));
  assert.deepEqual(r.dismissalTrail(restored,1),r.dismissalTrail(s,1));
  p.lamp=false;assert.match(r.step(s,p.id,null,'use',endAt+50).notice,/손전등/);
  assert(!s.mystery.roll.trace);
  p.lamp=true;assert.match(r.step(s,p.id,null,'use',endAt+100).notice,/실내화/);
  assert.match(r.journalPages(s,p.id).optional,/뒤축.*한 줄/);
  assert.equal(r.dismissalTrail(s,1,endAt+1001),null);
  const shelf=w.spots.rollShoes;
  Object.assign(p,{x:shelf.x,z:shelf.z},face(shelf,shelf));
  assert.equal(r.context(s,p.id).target,'rollShoes');
  assert.equal(r.step(s,p.id,null,'use',endAt+1500).examined,'rollShoes');
  assert.match(r.journalPages(s,p.id).optional,/본뜬 발자국.*밑창/);
  assert.deepEqual(s.mystery.roll.letters,['','','']);
  s.mystery.roll.released=true;
  assert.notEqual(r.context(s,p.id).target,'rollShoes');
});
test('the approach stays on clear tiles on both floors and outlives no capture',()=>{
  for(const floor of [1,2])for(const x of [.65,7.99,8.2,11.32,25.2,48,55.3])for(const z of [8.16,9.8,10.4]){
    const s=ready('coop'),p=s.players.p1,q=s.players.p2;
    Object.assign(p,{floor,x,z,yaw:x<28?-Math.PI/2:Math.PI/2});
    Object.assign(q,hall,{floor:3-floor});
    s.mystery.keyTaken=true;r.tick(s,10);r.tick(s,s.bell.ringAt);
    for(const f of [floor,3-floor]){
      const t=r.dismissalTrail(s,f);
      for(let i=0;i<13;i++){
        const a=t.x+i*t.side*.53,b=t.z+(i%2?-1:1)*.096*t.side;
        assert(w.canStand(f,a,b,.24));assert.equal(w.relativeHeight(f,a,b),0);
      }
    }
    const now=s.tickAt+200;
    r.step(s,p.id,{...p,x:x+(x<28?.25:-.25)},'',now);
    assert(p.trapped);
    assert.equal(r.dismissalTrail(s,floor,now+600),null);
    assert(r.dismissalTrail(s,3-floor,now+600));
  }
});
test('the shoes can be rediscovered in any order but never give a missing syllable',()=>{
  const s=ready('coop'),p=s.players.p2,spot=w.spots.rollShoes;
  Object.assign(p,{x:spot.x,z:spot.z,lamp:false},face(spot,spot));
  assert.equal(r.step(s,p.id,null,'use',100).examined,undefined);
  assert(!s.mystery.roll.shoes);
  p.lamp=true;
  assert.equal(r.step(s,p.id,null,'use',200).examined,'rollShoes');
  assert.equal(r.journalPages(s,p.id).optional,undefined);
  assert.match(r.journalPages(s,'p1').optional,/현관 13번 칸/);
  assert(!r.notes(s,'p1').includes(s.mystery.roll.pupil));
  s.day=2;s.bell=null;
  assert.equal(r.step(s,p.id,null,'use',300).examined,'rollShoes');
});
function ready(mode='solo'){
  const s=r.create(mode,0);
  if(mode==='coop')r.addPlayer(s,0);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  return s;
}
test('the entrance clock foreshadows one dismissal, then its warning is filed',()=>{
  const s=ready(),p=s.players.p1,clock=w.spots.hallClock;
  assert(w.canStand(1,clock.x,clock.z,.23));
  Object.assign(p,{x:clock.x,z:clock.z},face(clock,clock));
  assert.equal(r.context(s,p.id).target,'hallClock');
  assert.match(r.step(s,p.id,null,'use',100).notice,/4시 44분/);
  assert.match(r.journalPages(s,p.id).current,/하교 방송/);
  const entrance={...p};
  Object.assign(p,hall);r.tick(s,200);assert.equal(s.bell,null);
  Object.assign(p,entrance);s.mystery.keyTaken=true;r.tick(s,300);assert.equal(s.bell,null);
  Object.assign(p,hall);r.tick(s,400);
  const {ringAt,endAt}=s.bell;
  assert.equal(ringAt,4000);assert.equal(endAt,14000);
  assert.equal(r.bellPhase(s,3999),'warning');
  assert.equal(r.bellPhase(s,4000),'ring');
  assert.equal(r.bellPhase(s,13999),'ring');
  r.step(s,p.id,{...p,yaw:1.3,lamp:false},'',9999);
  assert(!p.trapped && !p.lamp);
  r.step(s,p.id,{...p,x:p.x+.4},'',endAt);
  assert.equal(r.bellPhase(s),'clear');assert(!p.trapped);
  assert.match(r.journalPages(s,p.id).archive,/하교 방송/);
  assert.doesNotMatch(r.journalPages(s,p.id).current,/하교 방송/);
  r.tick(s,25000);assert.equal(r.bellPhase(s),'');assert.equal(s.bell.endAt,endAt);
});
test('small steps accumulate, capture drops the book and solo can knock free',()=>{
  const s=ready(),p=s.players.p1;
  s.mystery.keyTaken=true;Object.assign(p,hall);r.tick(s,100);
  r.step(s,p.id,{...p,x:14.3},'',3500);
  r.step(s,p.id,{...p,x:14.38},'',3750);
  assert(!p.trapped);
  const stale={...p,x:14.48};
  assert(r.step(s,p.id,stale,'use',3900).teleport);
  assert(p.trapped && p.caughtByBell);assert.equal(p.knocks,0);
  assert.equal(s.book,null);assert.equal(s.bookDrop.room,'corridor1');
  assert(r.step(s,p.id,stale,'use',4000).teleport);
  for(let i=0;i<3;i++)r.step(s,p.id,null,'use',4200+i*400);
  assert(!p.trapped && !p.caughtByBell);assert.equal(p.floor,2);
});
test('a shared bell reaches upstairs but a partner can walk indoors',()=>{
  const s=ready('coop'),a=s.players.p1,b=s.players.p2;
  s.mystery.keyTaken=true;Object.assign(b,hall,{floor:2});r.tick(s,100);
  assert.equal(r.bellPhase(s),'warning');
  const x=a.x;
  r.step(s,a.id,{...a,x:x+.36},'',4000);
  assert(a.x>x+.3 && !a.trapped);
  r.step(s,b.id,{...b,x:b.x+.36},'',4200);
  assert(b.trapped && !a.trapped);assert.equal(s.phase,'active');assert.equal(s.book,a.id);
  const second=r.createMusicPractice(0);
  Object.assign(second.players.p1,hall);second.mystery.keyTaken=true;
  r.tick(second,1000);assert.equal(second.bell,null);
});
