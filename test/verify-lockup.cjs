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

test('only the first accepted knock starts the visit, including after a solo reload',()=>{
  for(const mode of ['solo','coop']){
    const s=caught(mode),at=s.tickAt+50;
    R.step(s,'p1',{...s.players.p1,warp:0},'knock',at-10);
    assert.equal(s.lockup.firstKnockAt,null);
    R.step(s,'p1',null,'knock',at);
    const saved=JSON.parse(JSON.stringify(s));
    R.step(saved,'p1',null,'knock',at+800);
    assert.equal(saved.lockup.firstKnockAt,at);
    assert.equal(saved.lockup.knockAt,at+800);
    assert.equal(saved.lockup.drivenAt,null);
    for(const old of [{id:'p1',knockAt:at},undefined]){
      const legacy={...s,players:structuredClone(s.players),lockup:old};
      R.step(legacy,'p1',null,'knock',at+900);
      assert.equal(legacy.players.p1.knocks,2);
      assert(legacy.lockup.firstKnockAt==null);
    }
  }
});

function beam(s,t,changes={}){
  const p=s.players.p2,cell=W.lockup;
  Object.assign(p,{x:cell.x,z:cell.z+3,floor:2,yaw:Math.PI,pitch:0,lamp:true,movedAt:t},changes);
  R.tick(s,t);
}
test('the helper can drive off the visitor during one window without unlocking the door',()=>{
  for(const age of [299,300,5399,5400]){
    const s=caught(),at=s.tickAt+100;
    R.step(s,'p1',null,'knock',at);
    beam(s,at+age);
    const when=age===300||age===5399?at+age:null;
    for(const id of ['p1','p2'])assert.equal(M.view(s,id).lockup.drivenAt,when);
    assert(s.players.p1.trapped);
    if(when!=null){
      beam(s,at+age+1);
      assert.equal(s.lockup.drivenAt,when);
    }
    R.step(s,'p1',null,'knock',at+5500);
    beam(s,at+6100);
    assert.equal(s.lockup.drivenAt,when,'later signals must not restart or extend the visit');
  }
});
test('a current, unobstructed flashlight must reach the vents from the classroom',()=>{
  const s=caught(),at=s.tickAt+100;
  R.step(s,'p1',null,'knock',at);
  s.lights.empty2=true;
  let now=at+1100;
  for(const bad of [{floor:1},{z:W.lockup.z-.1,yaw:0},{z:7.6},{lamp:false},{yaw:Math.PI+.37},
    {pitch:-.39},{away:true},{trapped:true},{fitting:true},{movedAt:at-1},{movedAt:now-501}]){
    const copy=structuredClone(s);
    beam(copy,now++,bad);
    assert.equal(copy.lockup.drivenAt,null,JSON.stringify(bad));
  }
  const q=s.players.p2;
  beam(s,now,{away:true,movedAt:at-1});
  q.away=false;
  R.step(s,q.id,null,'',++now);
  assert.equal(s.lockup.drivenAt,null);
  R.step(s,q.id,{...q,warp:q.warp+1},'',++now);
  assert.equal(s.lockup.drivenAt,null);
  R.step(s,q.id,{...q},'',++now);
  assert.equal(s.lockup.drivenAt,now);
});
test('only a captive with the torch off can record the optional vent inscription',()=>{
  for(const [age,lit,practice,released,expected] of [
    [2599,false,false,false,false],[2600,false,false,false,true],[5399,false,false,false,true],
    [5400,false,false,false,false],[2900,true,false,false,false],[2900,false,true,false,false],
    [2900,false,false,true,false]]){
    const s=caught('solo'),at=s.tickAt+50,p=s.players.p1;
    s.practice=practice;s.mystery.roll.released=released;
    R.step(s,p.id,null,'knock',at);
    R.step(s,p.id,{...p,lamp:lit},'',at+age);
    assert.equal(Boolean(s.mystery.roll.vent),expected,'age '+age);
    R.step(s,p.id,{...p,lamp:true},'',at+5800);
    assert.equal(Boolean(s.mystery.roll.vent),expected);
  }
});
test('a helper can clear the visitor before the hidden 1-B mark becomes readable',()=>{
  const s=caught(),at=s.tickAt+20,p=s.players.p1;
  R.step(s,'p1',null,'knock',at);
  beam(s,at+480);
  assert.equal(s.lockup.drivenAt,at+480);
  R.tick(s,at+3100);
  assert(!s.mystery.roll.vent);
  R.step(s,p.id,{...p,lamp:false},'',at+3250);
  assert.equal(M.view(s,'p2').mystery.roll.vent,true);
  assert(!s.mystery.roll.letters.some(Boolean));
});
test('an opened locker cancels the visitor even if the helper turns on the beam later',()=>{
  const s=caught(),at=s.tickAt+50,q=s.players.p2;
  R.step(s,'p1',null,'knock',at);
  Object.assign(q,{floor:2,x:W.lockup.x,z:W.spots.rescue.z,yaw:Math.PI,pitch:-.4,lamp:false});
  R.step(s,'p2',null,'use',at+650);
  assert.equal(s.lockup.freedAt,at+650);
  beam(s,at+950);
  assert.equal(s.lockup.drivenAt,null);
  s.players.p1.lamp=false;
  R.tick(s,at+3450);
  assert(!s.mystery.roll.vent);
});

test('both sides share a single approach, suppressed when the rescuer occupies the same space',()=>{
  const visit=vm.runInNewContext(fs.readFileSync(require.resolve('../render.js'),'utf8')+'\nlockerVisit');
  const s=caught(),at=s.tickAt+40,cell=W.lockup;
  R.step(s,'p1',null,'knock',at);
  const sample=(n,id='p1')=>visit(M.view(s,id),at+n,cell);
  assert.equal(sample(299),null);
  const a=sample(2400);
  assert(a.z<sample(930).z && a.bend>.45 && a.fade===1);
  assert.deepEqual(a,sample(2400,'p2'));
  assert.notEqual(a.tilt,sample(3600).tilt);
  assert.equal(sample(5400),null);
  Object.assign(s.players.p2,{floor:2,x:a.x,z:a.z});
  assert.equal(sample(2400),null);
  beam(s,at+2900);
  assert(sample(3120).recoil>0);
  assert.equal(sample(3350),null);
});
test('the paper records a roster clue, never a pupil name or a required stamp',()=>{
  const s=caught(),at=s.tickAt+10;
  R.step(s,'p1',{...s.players.p1,lamp:false},'knock',at);
  R.tick(s,at+2700);
  assert(!s.mystery.roll.vent,'a stale torch setting cannot read the paper');
  R.step(s,'p1',{...s.players.p1,lamp:false},'',at+2750);
  const copy=JSON.parse(JSON.stringify(s));
  const page=M.rollNotes(copy);
  assert.match(page,/2-B 사물함.+1-B.+13번/);
  assert.match(page,/창가.+출석부/);
  assert(!page.includes(copy.mystery.roll.pupil));
  assert(!copy.mystery.roll.letters.some(Boolean));
});
test('only missing the entire ink window permits a single second look, without another visitor',()=>{
  const {lockerVisit:visit,lockerNoteLift:lift}=vm.runInNewContext(
    fs.readFileSync(require.resolve('../render.js'),'utf8')+'\n({lockerVisit,lockerNoteLift})');
  for(const delay of [2799,2800]){
    const s=caught(),p=s.players.p1,first=s.tickAt+10,back=first+20000;
    R.step(s,p.id,{...p,lamp:false},'knock',first);
    R.step(s,p.id,{...p},'',first+2599);
    R.step(s,'p2',null,'',first+2970);
    R.step(s,p.id,{...p,warp:p.warp-1},'',first+3400);
    R.step(s,p.id,null,'',first+4150);
    R.step(s,p.id,{...p,lamp:true},'',back);
    assert(!s.mystery.roll.vent);
    assert.match(R.objective(s,p.id),/종이가 걸려/);
    assert.doesNotMatch(R.objective(s,'p2'),/종이가 걸려/);
    R.step(s,p.id,{...p,warp:p.warp-1},'knock',back+5);
    assert.equal(s.lockup.noteAt,undefined);
    const tap=back+100;
    R.step(s,p.id,{...p},'knock',tap);
    assert.match(R.lockerThought(s),/빛이 닿는/);
    assert.equal(s.lockup.noteAt,tap);
    assert(lift(s,tap)>lift(s,tap+200) && lift(s,tap+200)>0);
    assert.equal(lift(s,tap+400),0);
    R.step(s,p.id,{...p},'knock',tap+600);
    beam(s,tap+1300);
    assert.equal(s.lockup.firstKnockAt,first);
    assert.equal(s.lockup.drivenAt,null);
    assert.equal(visit(s,tap+1600,W.lockup),null);
    R.step(s,p.id,{...p,lamp:false},'',tap+delay);
    assert.equal(s.mystery.roll.vent,delay<2800);
    R.step(s,p.id,{...p},'knock',tap+6000);
    R.step(s,p.id,{...p},'',tap+6100);
    assert.equal(s.lockup.noteAt,tap);
    assert.equal(s.mystery.roll.vent,delay<2800);
    assert(p.trapped);
    const q=s.players.p2,front=W.spots.rescue;
    Object.assign(q,{x:front.x,z:front.z,yaw:Math.PI,pitch:-.35,floor:2});
    R.step(s,q.id,null,'use',tap+6200);
    assert(!p.trapped);
    assert.equal(lift(s,tap+6200),0);
  }
});
test('opening the door before the next knock cancels the loose paper',()=>{
  const s=caught(),p=s.players.p1,first=s.tickAt+10;
  R.step(s,p.id,{...p,lamp:false},'knock',first);
  const old={...p},front=W.spots.rescue;
  Object.assign(s.players.p2,{x:front.x,z:front.z,yaw:Math.PI,pitch:-.35,floor:2});
  R.step(s,'p2',null,'use',first+7000);
  assert(!p.trapped && !s.mystery.roll.vent);
  assert(R.step(s,p.id,old,'knock',first+7500).teleport);
  assert.equal(s.lockup.noteAt,undefined);
  assert(!s.mystery.roll.vent);
});
test('a live captive who kept the light on has only the original window',()=>{
  for(const age of [2600,5399]){
    const s=caught(),p=s.players.p1,first=s.tickAt+10;
    R.step(s,p.id,{...p},'knock',first);
    R.step(s,p.id,{...p,lamp:true},'',first+age);
    R.step(s,p.id,{...p,lamp:false},'knock',first+20000);
    R.step(s,p.id,{...p},'',first+20100);
    assert.equal(s.lockup.noteAt,first+2600);
    assert(!s.mystery.roll.vent);
    assert.doesNotMatch(R.lockerThought(s),/종이가 걸려|쪽지가 떨어/);
  }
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
