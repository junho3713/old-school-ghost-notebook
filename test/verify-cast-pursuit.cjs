'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js');
const start=1000;
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function setup(x,z,mode='solo'){
  const s=R.create(mode,start);
  if(mode==='coop')R.addPlayer(s,start);
  Object.assign(s.players.p1,{floor:2,x,z,lamp:false});
  R.tick(s,start);
  return s;
}
function aim(p,g){
  p.lamp=true;p.pitch=0;p.yaw=Math.atan2(g.x-p.x,g.z-p.z);
}
test('the eye leads the neck and pedestal, a partner freezes all three, and a disconnected player cannot lure it',()=>{
  const s=setup(26.6,5.82,'coop'),m=s.science,{p1,p2}=s.players;
  R.tick(s,start+100);assert(m.gaze>0);assert(!m.neck&&!m.yaw);
  R.tick(s,start+500);assert(m.neck>0);assert(!m.yaw);
  R.tick(s,start+1000);assert(m.yaw>0);
  Object.assign(p2,{floor:2,x:19.5,z:4});aim(p2,m);
  R.tick(s,start+1500);assert(m.watched&&!m.due);
  const stopped=structuredClone(m);
  R.tick(s,start+25000);assert.deepEqual(m,stopped);
  p2.away=true;R.tick(s,start+25100);
  assert(!m.watched);assert.equal(m.pursuing,p1.id);
  p1.away=true;R.tick(s,start+51000);assert(!m.due && !p1.trapped && !p2.trapped);
});
test('returning to the starting mark must not hide the notebook dropped by a captive',()=>{
  const s=setup(19.5,5.4),p=s.players.p1,m=s.science,home={x:m.x,z:m.z};
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  for(let t=start+100;t<=start+9000;t+=100)R.tick(s,t);
  assert(range(home,m)>1.5);
  Object.assign(p,home);
  for(let t=start+9100;t<=start+30000 && !p.trapped;t+=100)R.tick(s,t);
  assert(p.trapped && s.bookDrop);assert(range(s.bookDrop,m)>.65);
  assert(W.canStand(2,home.x,home.z,.01,s.washroom,s.tickAt,m));
});
test('the moving plinth replaces the original player collision and cannot cross furniture',()=>{
  for(const [x,z] of [[26.6,5.82],[27.4,5.44],[25.48,2.56],[20.36,.32],[24.3,3.89],[26.8,1.12],[18.2,6.7]]){
    const s=setup(x,z),m=s.science,p=s.players.p1;
    const origin={x:m.x,z:m.z};
    assert(W.canStand(2,x,z));
    for(let t=start+100;t<start+22000;t+=100){
      const last={x:m.x,z:m.z};
      R.tick(s,t);
      assert(!p.trapped);
      if(m.stepAt!==t)continue;
      assert(range(last,m)<=.71001);
      assert(range(m,p)>.66);
      for(let j=1;j<=10;j++)assert(W.canStand(2,last.x+(m.x-last.x)*j/10,last.z+(m.z-last.z)*j/10,
        .31,s.washroom,t,{x:0,z:0}),'swept plinth avoids tables and tall cabinets');
    }
    assert(range(m,p)<=1.12);
    assert(!W.canStand(2,m.x,m.z,.23,s.washroom,s.tickAt,m));
    if(range(origin,m)>1)assert(W.canStand(2,origin.x,origin.z,.23,s.washroom,s.tickAt,m));
    R.tick(s,start+22000);assert(p.trapped);
  }
});
test('the deadline never grabs across the lab and a last moment beam stops an overdue attack',()=>{
  const s=setup(26.6,5.82),m=s.science,p=s.players.p1;
  R.tick(s,start+23000);assert(!p.trapped && !m.strikeAt);
  for(let i=0;i<45 && !m.strikeAt;i++)R.tick(s,s.tickAt+750);
  assert(m.strikeAt && m.strikeAt>s.tickAt && !p.trapped);
  const deadline=m.strikeAt;
  aim(p,m);R.tick(s,deadline-1);R.tick(s,deadline+2000);
  assert(!p.trapped && !m.due && m.watched && !m.strikeAt);
  p.lamp=false;R.tick(s,s.tickAt+100);
  Object.assign(p,{x:26.32,z:8});R.tick(s,s.tickAt+23000);
  assert(!m.due && !p.trapped);
});
test('a frozen cast stays fixed under the spare light and after sealing',()=>{
  const s=setup(19.5,3.74),m=s.science,p=s.players.p1;
  R.tick(s,start+1900);aim(p,m);
  R.step(s,p.id,null,'use',start+2000);assert(m.stand);
  p.lamp=false;
  const x=m.x,z=m.z;
  R.tick(s,start+31000);assert(m.watched && !m.due && !p.trapped);
  Object.assign(m,{installed:true});s.items.cloth=true;
  R.step(s,p.id,null,'use',s.tickAt+100);
  assert.equal(s.day,2);
  Object.assign(p,{floor:2,x:20.2,z:3.8,lamp:false});
  R.tick(s,s.tickAt+40000);
  assert(m.sealed && !m.watched && !m.due && !p.trapped);
  assert.equal(m.x,x);assert.equal(m.z,z);
});
