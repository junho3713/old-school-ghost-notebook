'use strict';
const assert=require('node:assert/strict');
const W=require('../world.js');
const R=require('../rules.js');
const floor=1,{centres,frontZ,pitch}=W.washroom;
for(const x of centres.slice(0,2)){
  const entr=W.move(floor,x,frontZ+.75,0,-1.63);
  assert(entr.z<frontZ-.85);
  assert(Math.abs(W.move(floor,x,entr.z,0,1.63).z-(frontZ+.75))<.01);
  assert(W.move(floor,x,entr.z,pitch,0).x<x+pitch*.5,'partition blocks crossing');
}
const spot=W.spots.washKnock;
assert(W.move(floor,spot.x,spot.z,0,-1.5).z>frontZ);
for(const mode of ['solo','coop']){
  const s=R.create(mode,12000);
  if(mode==='coop')R.addPlayer(s,12000);
  const player=s.players.p1;
  Object.assign(player,{x:spot.x,z:spot.z,yaw:spot.yaw,pitch:-.25});
  for(const day of [1,2]){
    s.day=day;s.washKnockAt=null;
    const t=day*15000;
    assert.equal(R.context(s,'p1').target,'washKnock');
    assert.notEqual(R.context(s,'p1',{...player,yaw:spot.yaw+Math.PI}).target,'washKnock');
    R.step(s,'p1',player,'use',t);
    assert.equal(s.washKnockAt,t);
    R.step(s,'p1',player,'use',t+60);
    assert.equal(s.washKnockAt,t);
    R.step(s,'p1',player,'use',t+3000);
    assert.equal(s.washKnockAt,t+3000);
    assert.equal(s.day,day);assert.equal(s.phase,'active');
  }
}
console.log('Open cubicles admit entry and exit, solid partitions and locked door block crossing; targeted knocks and shared cooldown pass on both days.');

const {face,route}=require('./verify-school-ritual.cjs');
let time=9000;
const pair=R.create('coop',time);R.addPlayer(pair,time);
const st=pair.washroom;
function aim(p,at,target){
  assert(W.canStand(1,at.x,at.z,.23,st,time),'unreachable '+JSON.stringify(at));
  Object.assign(p,{floor:1,x:at.x,z:at.z},face(at,target));
}
function use(key,id='p1'){
  assert.equal(R.context(pair,id).target,key);
  return R.step(pair,id,null,'use',time+=50);
}
for(const n of [1,2]){
  const i=n-1,tap='tap:'+n,plug='plug:'+n,p=pair.players.p1;
  for(const k of [plug,tap]){const f=W.spots[k];aim(p,f,f);use(k);}
  assert(st.taps[i] && st.plugs[i]);const t0=st.waterAt[i];
  assert(Math.abs(W.basinVolume(st,i,t0+5000)-.325)<.001);
  assert.equal(W.basinVolume(st,i,t0+16000),1);
  time=t0+18000;aim(p,W.spots[tap],W.spots[tap]);use(tap);
  assert(!st.taps[i] && st.volumes[i]===1);
  time+=5000;assert.equal(W.basinVolume(st,i,time),1);
  aim(p,W.spots[plug],W.spots[plug]);use(plug);
  assert(!st.plugs[i] && W.basinVolume(st,i,time+1000)<.8);
  assert.equal(W.basinVolume(st,i,time+6000),0);
  time+=7000;aim(p,W.spots[tap],W.spots[tap]);use(tap);
  const steady=(.065/1.5)**2;
  assert(Math.abs(W.basinVolume(st,i,time+5000)-steady)<.00002);
  time+=5000;use(tap);
  const id='stall:'+n,person=pair.players.p2,x=centres[i],outside=W.spots[id];
  aim(p,outside,outside);
  Object.assign(person,{floor:1,x,z:frontZ-.5});
  assert.match(use(id).notice,/공간/);assert(st.stalls[i]);
  Object.assign(person,{floor:1,x:6,z:5});
  use(id);assert(!st.stalls[i]);
  assert(W.move(1,x,frontZ+.6,0,-1.2,false,st,time+400).z>frontZ);
  const inside={x:x+.52,z:frontZ-1.38};
  const handle=()=>{const pos=W.stallPose(i,st.stalls[i]?1:0);
    return {targetX:pos.x+.484*Math.cos(pos.yaw),targetZ:pos.z-.484*Math.sin(pos.yaw),targetY:1.14};};
  time+=450;aim(p,inside,handle());use(id);assert(st.stalls[i]);
  assert(!W.canStand(1,x,frontZ-.60,.23,st,time+100),'swing area reserved during animation');
  assert(W.canStand(1,x,frontZ-.60,.23,st,time+450));
  time+=450;aim(p,inside,handle());use(id);assert(!st.stalls[i],'shut from inside');
  time+=450;aim(p,outside,handle());use(id);assert(st.stalls[i],'open from outside');
}
console.log('Both taps, physically distinct plugs, deterministic fill/overflow/drain, two-sided doors, saved player clearance and swept movement collision passed.');

async function wire(){
  const {spawn}=require('node:child_process'),{once}=require('node:events'),path=require('node:path');
  const child=spawn(process.execPath,[path.join(__dirname,'../server.cjs')],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},windowsHide:true});
  try {
    const [banner]=await once(child.stdout,'data'),port=String(banner).match(/localhost:(\d+)/)[1];
    const call=async(endpoint,body)=>{
      const res=await fetch('http://127.0.0.1:'+port+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      assert.equal(res.status,200);return res.json();
    };
    const host=await call('create',{}),guest=await call('join',{code:host.code});
    const sync=async(who,body={})=>{
      const ret=await call('sync',{code:host.code,token:who.token,...body});
      assert(!ret.teleport);who.state=ret.state;return ret;
    };
    const walk=async(who,t)=>{
      const p=who.state.players[who.id];
      for(const step of route(p,t,false)){
        await new Promise(r=>setTimeout(r,65));
        await sync(who,{pose:{...step,warp:p.warp}});
      }
      await sync(who,{pose:{...who.state.players[who.id],...face(t,t)}});
    };
    await sync(host);
    await Promise.all([walk(host,W.spots['stall:1']),walk(guest,W.spots['plug:2'])]);
    const [door,plug]=await Promise.all([sync(host,{seq:1,action:'use'}),sync(guest,{seq:1,action:'use'})]);
    assert.equal(door.state.washroom.stalls[0],false);assert(plug.state.washroom.plugs[1]);
    const shared=await sync(host,{seq:1,action:'use'});
    assert(!shared.state.washroom.stalls[0] && shared.state.washroom.plugs[1]);
    const own=guest.state.players.p2;
    await sync(guest,{pose:{...own,...face(own,W.spots['tap:2'])},action:'use',seq:2});
    assert((await sync(host)).state.washroom.taps[1]);
    const old=host.state.players.p1;
    const fresh=await call('sync',{code:host.code,token:host.token,pose:{...old,z:frontZ-.55}});
    assert(fresh.teleport);assert(fresh.state.players.p1.z>frontZ);
    console.log('Two HTTP clients independently operated door, plug and tap; fresh snapshots match and a stale move cannot cross a closed door.');
  }finally{child.kill();}
}
wire().catch(e=>{console.error(e);process.exitCode=1;});
