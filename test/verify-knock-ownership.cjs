'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const W=require('../world.js');
const R=require('../rules.js');

function atDoor(){
  const s=R.create('coop',1000),spot=W.spots.washKnock;
  R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;
  Object.assign(s.mystery,{bookFound:true,deskRead:true});
  for(const p of Object.values(s.players)){
    Object.assign(p,{x:spot.x+(p.id==='p2' ? .35 : 0),z:spot.z,yaw:spot.yaw,pitch:-.25,lamp:false});
    assert(W.canStand(1,p.x,p.z));
  }
  return s;
}
function knock(s,id,now){
  assert.equal(R.context(s,id).target,'washKnock');
  return R.step(s,id,null,'use',now).notice;
}

test('a teammate cannot consume a beat or interrupt a pending reply',()=>{
  const s=atDoor(),m=s.mystery;
  s.players.p2.lamp=true;
  assert.equal(knock(s,'p1',2000),'똑.');
  assert.match(knock(s,'p1',2449),/너무 빨랐다/);
  assert.equal(m.knocks,1);
  knock(s,'p2',2450);
  assert.equal(s.washKnockAt,2000);
  assert.equal(knock(s,'p1',2450),'똑, 똑.');
  knock(s,'p1',2900);
  assert.equal(m.responseAt,5400);
  knock(s,'p2',3400);
  s.players.p2.lamp=false;
  knock(s,'p2',4100);
  assert.equal(s.washKnockAt,2900);
  assert.equal(m.scareAt,0);
  R.tick(s,5399);assert(!m.keyRevealed);
  R.tick(s,5400);assert(m.keyRevealed);
  assert.equal(m.knockBy,null);
});

for(const beats of [1,2]){
  test('a pause or departure after '+beats+' lets a teammate start on the first try',()=>{
    for(const leave of [true,false]){
      const s=atDoor(),m=s.mystery,p=s.players.p1;
      const last=2000+500*(beats-1);
      for(let t=2000;t<=last;t+=500)knock(s,'p1',t);
      if(leave){
        const result=R.step(s,'p1',{...p,z:p.z+1},'',last+300);
        assert(!result.teleport);
      }else{
        R.tick(s,last+4999);assert.equal(m.knocks,beats);
      }
      const start=last+(leave?500:5000);
      assert.equal(knock(s,'p2',start),'똑.');
      assert.equal(m.knockBy,'p2');assert.equal(m.knocks,1);
      assert.equal(m.scareAt,0);
      knock(s,'p2',start+500);knock(s,'p2',start+1000);
      R.tick(s,start+3500);assert(m.keyRevealed);
    }
  });
}

test('movement, light or an extra knock by the owner still spoils the reply',()=>{
  for(const cause of ['step','lamp','room','knock']){
    const s=atDoor(),p=s.players.p1,m=s.mystery;
    for(const t of [2000,2500,3000])knock(s,'p1',t);
    if(cause==='step')p.z+=.14;
    if(cause==='lamp')p.lamp=true;
    if(cause==='room')s.lights.restroom=true;
    if(cause==='knock')knock(s,'p1',3500);
    R.tick(s,3500);R.tick(s,5500);
    assert.equal(m.scareAt,3500,cause);
    assert(!m.keyRevealed && !m.responseAt && !m.knocks && !m.knockBy,cause);
  }
});
