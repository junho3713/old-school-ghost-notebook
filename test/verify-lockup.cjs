'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
function caught(mode='coop'){
  const s=R.create(mode,100);
  if(mode==='coop')R.addPlayer(s,100);
  s.mystery.keyTaken=true;s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  const p=s.players.p1;
  Object.assign(p,{floor:1,x:14,z:9.6});R.tick(s,200);R.tick(s,s.bell.ringAt);
  R.step(s,'p1',{...p,x:14.3},'',s.tickAt+100);
  assert(p.trapped);assert.equal(s.lockup.id,p.id);assert.equal(s.lockup.caughtAt,s.tickAt);
  assert.equal(s.bookDrop.x,14);assert.equal(s.bookDrop.floor,1);
  return s;
}

test('captive can signal both ways without moving or skipping the door via an outdated packet',()=>{
  const s=caught(),p=s.players.p1,t=s.tickAt;
  const move={...p,x:13,z:10,floor:1,lamp:false};
  R.step(s,'p1',{...move,warp:p.warp-1},'knock',t+10);
  assert(p.lamp);assert.equal(p.knocks,0);
  R.step(s,'p1',move,'knock',t+20);
  assert.equal(p.floor,2);assert.equal(p.x,W.lockup.x);assert.equal(p.z,W.spots.rescue.z);
  assert(!p.lamp);assert.equal(p.knocks,1);
  const remote=M.view(s,'p2');
  assert.equal(remote.lockup.knockAt,t+20);assert(!remote.players.p1.lamp);
  R.step(s,'p1',null,'knock',t+200);assert.equal(p.knocks,1);assert.equal(s.lockup.knockAt,t+20);
  for(let i=1;i<=3;i++)R.step(s,'p1',{...move,lamp:true},'knock',t+20+500*i);
  assert(p.trapped);assert.equal(p.knocks,4);assert(p.lamp);
});

test('the centre locker must be approached from the front, then frees a clear spot beside the helper',()=>{
  for(const shift of [0,.2,-.25]){
    const s=caught(),{p1,p2}=s.players,front=W.spots.rescue;
    Object.assign(p2,{x:front.x+shift,z:front.z,yaw:0,pitch:-.35,floor:2});
    assert.notEqual(R.context(s,'p2').target,'rescue');
    p2.yaw=Math.atan2(-shift,front.targetZ-front.z);
    p2.floor=1;assert.notEqual(R.context(s,'p2').target,'rescue');
    p2.floor=2;p2.z=front.z+4;assert.notEqual(R.context(s,'p2').target,'rescue');
    p2.z=front.z;assert.equal(R.context(s,'p2').target,'rescue');
    const previous={...p1},time=s.tickAt+150;
    R.step(s,'p2',null,'use',time);
    assert.equal(s.lockup.freedAt,time);assert(!p1.trapped);
    assert(W.canStand(2,p1.x,p1.z,.31));assert(Math.hypot(p1.x-p2.x,p1.z-p2.z)>.68);
    assert.equal(R.step(s,'p1',previous,'knock',time+80).teleport,true);
    assert.equal(p1.knocks,0);assert.equal(s.lockup.freedAt,time);
    assert.match(R.notes(s,'p1'),/1층 중앙 복도.*\n중앙 계단 입구/);
  }
});

test('solo opens after three taps even with identical timestamps',()=>{
  const s=caught('solo'),p=s.players.p1;
  for(let i=0;i<3;i++){
    assert.match(R.context(s,p.id).label,new RegExp(i+'/3'));
    R.step(s,p.id,null,'knock',s.tickAt);
  }
  assert(!p.trapped);assert.equal(p.warp,2);assert.equal(s.lockup.freedAt,s.tickAt);
});

test('five windows in the exported steel pass sight lines through the door, with metal between them',()=>{
  const src=fs.readFileSync(require.resolve('../school-props.js'),'utf8');
  const [points,faces]=vm.runInNewContext(src+';SCHOOL_PROPS.models.lockupDoor').map(s=>Buffer.from(s,'base64'));
  assert(faces.length/7<7000);
  function opaque(x,y){
    const xy=i=>[points.readInt16LE(6*i)/1e4,points.readInt16LE(6*i+2)/1e4];
    const side=([ax,ay],[bx,by])=>(bx-ax)*(y-ay)-(by-ay)*(x-ax);
    for(let i=0;i<faces.length;i+=7){
      const [a,b,c]=[0,2,4].map(k=>xy(faces.readUInt16LE(i+k)));
      const p=side(a,b),q=side(b,c),r=side(c,a);
      if(Math.abs(p+q+r)>1e-9 && (Math.min(p,q,r)>=-1e-9||Math.max(p,q,r)<=1e-9))return true;
    }
    return false;
  }
  for(const x of [-.14,0,.14]){
    for(let i=-2;i<=2;i++){
      assert(!opaque(x,W.lockup.eye+.05*i),'blocked slit '+i);
      if(i<2)assert(opaque(x,1.519+.05*i),'missing divider '+i);
    }
    assert(opaque(x,1.20));
  }
});
