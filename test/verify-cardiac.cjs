'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const R=require('../rules.js'),M=require('../mystery.js'),W=require('../world.js');
const {face}=require('./verify-school-ritual.cjs');
function setup(mode='solo'){
  const s=R.create(mode,100);
  if(mode==='coop')R.addPlayer(s,100);
  const spot=W.spots.mannequin;
  for(const p of Object.values(s.players)){
    Object.assign(p,{x:spot.x,z:spot.z,floor:2},face(spot,spot));
  }
  Object.assign(s.mystery,{bookFound:true,chestPin:true,stubDriver:true,cabinetOpen:true,keyTaken:true});
  s.book='p1';s.bookDrop=null;s.items.heart=true;s.items.cloth=true;
  R.tick(s,120);
  return s;
}
function act(s,action,id='p1',pose=null){
  return R.step(s,id,pose,action,s.tickAt+100);
}

test('all seven lacquer positions are playable, cannot be bypassed, and do not replace the cloth',()=>{
  for(let stop=1;stop<=7;stop++){
    const s=setup();s.science.notch=stop;
    assert.equal(R.pinMark(JSON.parse(JSON.stringify(s))),stop);
    assert.equal(R.context(s,'p1').kind,'use');
    act(s,'fit:'+stop);assert(!s.science.stand && !s.science.installed);
    act(s,'use');assert(s.science.stand);
    assert.equal(R.context(s,'p1').kind,'fitting');
    for(let i=0;i<8;i++){
      if(i===stop)continue;
      assert.match(act(s,'fit:'+i).notice,/헛돈다/);assert(!s.science.installed);
    }
    for(const invalid of ['use','fit:','fit:0'+stop,'fit:8','fit:-1','fit:'+stop+'x']){
      act(s,invalid);assert(!s.science.installed);
    }
    assert(M.evidence(s,'p1').some(i=>i.key==='heart'));
    act(s,'fit:'+stop);
    assert(s.science.installed);assert(!s.science.sealed);
    assert(!M.evidence(s,'p1').some(i=>i.key==='heart'));
    act(s,'fit:'+stop);assert.equal(s.day,1);
    s.items.cloth=false;act(s,'use');assert.equal(s.day,1);
    s.items.cloth=true;act(s,'use');assert.equal(s.day,2);
  }
});

test('legacy saves keep a consistent mark and a missing tool or lost sightline prevents installation',()=>{
  for(const missing of ['heart','chestPin','stubDriver','distance','aim']){
    const s=setup(),p=s.players.p1;act(s,'use');
    delete s.science.notch;
    const mark=R.pinMark(s);assert(mark>=1 && mark<=7);
    assert.equal(mark,R.pinMark(structuredClone(s)));
    if(missing==='heart')s.items.heart=false;
    else if(missing==='distance')Object.assign(p,{x:14,z:9.6});
    else if(missing==='aim')p.yaw=0;
    else s.mystery[missing]=false;
    assert.notEqual(R.context(s,'p1').kind,'fitting');
    act(s,'fit:'+mark);assert(!s.science.installed);
  }
});

test('the player holding the pin needs a second active beam at the instant of fitting',()=>{
  const s=setup('coop'),{p1,p2}=s.players;
  const fit='fit:'+R.pinMark(s);
  act(s,'','p1',{...p1,fitting:true});
  assert.equal(M.view(s,'p2').players.p1.fitting,true);
  assert.equal(R.pinSupported(s,'p2'),false);
  const start={...p2};
  for(const condition of [{lamp:false},{yaw:0},{trapped:true},{away:true},{fitting:true},{floor:1}]){
    Object.assign(p2,start,{away:false,fitting:false},condition);
    assert(!R.pinSupported(M.view(s,'p1'),'p1'));
    assert.match(act(s,fit).notice,/동료/);
    assert(!s.science.installed);
  }
  Object.assign(p2,start,{away:false,fitting:false});
  assert(R.pinSupported(s,'p1'));
  act(s,fit);assert(s.science.installed);assert(!p1.fitting);
  assert.equal(M.evidence(s,'p2').length,0);
});
