'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {route,face}=require('./verify-school-ritual.cjs');
const world=require('../world.js');
let server,url;
before(async()=>{
  // Accelerate the test server's clock only. The room, routes and captures
  // all use the real HTTP handlers and the game's shared movement rules.
  server=spawn(process.execPath,['-e',"let now=Date.now();Date.now=()=>now+=500;require('./server.cjs')"],{
    cwd:require('node:path').resolve(__dirname,'..'),windowsHide:true,
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'}
  });
  const [line]=await once(server.stdout,'data');
  url='http://127.0.0.1:'+String(line).match(/localhost:(\d+)/)[1]+'/api/';
});
after(()=>server?.kill());
async function api(method,body={},status=200){
  const res=await fetch(url+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await res.json();
  assert.equal(res.status,status,method+' '+(result.error||''));
  return result;
}
async function join(){
  const host=await api('create'),guest=await api('join',{code:host.code});
  return [host,guest].map(({code,token})=>({code,token}));
}
async function walk(who,id,key,lamp=true){
  const p=(await api('sync',who)).state.players[id],target=world.spots[key];
  for(const {x,z,floor} of route(p,target,false)){
    const res=await api('sync',{...who,pose:{x,z,floor,lamp,warp:p.warp}});
    if(!lamp && res.state.players[id].trapped)return;
    assert(!res.teleport);
  }
  await api('sync',{...who,pose:{x:target.x,z:target.z,floor:target.floor,lamp,warp:p.warp,...face(target,target)}});
}
test('a retry recovers the lost investigation reply with a fresh team snapshot',async()=>{
  const [a,b]=await join();
  await walk(a,'p1','book');await api('sync',{...a,action:'use'});
  await walk(a,'p1','deskMemo');
  const request={...a,seq:8,action:'use'};
  const original=await api('sync',request);
  assert.equal(original.examined,'deskMemo');
  await api('sync',{...b,seq:1,pose:{...world.spawn,lamp:false}});
  const retry=await api('sync',request);
  assert.equal(retry.examined,original.examined);
  assert.equal(retry.notice,original.notice);
  assert.equal(retry.state.players.p2.lamp,false);
  assert.equal(retry.state.lastEvent,original.state.lastEvent);
  assert.equal((await api('sync',{...a,seq:7})).examined,undefined);
});
test('recorder retries recover only the last caption without double seeking or playing',async()=>{
  const [reader,operator]=await join();
  await walk(reader,'p1','book');await api('sync',{...reader,action:'use'});
  await walk(operator,'p2','rollTape');
  const open=await api('sync',{...operator,seq:1,action:'use'});
  assert.equal(open.examined,'rollTape');
  for(let seq=2;seq<=4;seq++){
    const rewind={...operator,seq,action:'tape:back'};
    await api('sync',rewind);
    assert.equal((await api('sync',rewind)).state.mystery.roll.tape.track,17-seq);
  }
  const play={...operator,seq:5,action:'tape:play'};
  const sent=await api('sync',play);
  const owner=(await api('sync',reader)).state.mystery.roll;
  assert.match(owner.letters[2],/^[가-힣]$/);
  assert.equal(sent.state.mystery.roll.letters[2],'■');
  const again=await api('sync',play);
  assert.equal(again.notice,sent.notice);
  assert(again.notice.includes(owner.letters[2]));
  assert.deepEqual(again.state.mystery.roll.tape,owner.tape);
  assert.equal(again.state.lastEvent,sent.state.lastEvent);
  await api('sync',{...operator,seq:6,action:'tape:next'});
  assert.equal((await api('sync',play)).notice,'');
  await api('leave',operator);
});
test('a retried tag flip shares the cover but keeps the lining local to the reader at the desk',async()=>{
  const [owner,guest]=await join();
  await walk(owner,'p1','book');await api('sync',{...owner,action:'use'});
  await walk(guest,'p2','rollTag');
  const examined=await api('sync',{...guest,seq:1,action:'use'});
  assert.equal(examined.examined,'rollTag');
  assert.equal(examined.state.mystery.roll.letters[1],'');
  const command={...guest,seq:2,action:'tag:open'};
  const opened=await api('sync',command),r=opened.state.mystery.roll;
  assert(r.tag.open && r.tag.glyph);assert.equal(r.letters[1],'■');
  const notebook=(await api('sync',owner)).state.mystery.roll;
  assert.equal(notebook.letters[1],r.tag.glyph);assert(!notebook.tag.glyph);
  assert.equal(notebook.tag.at,r.tag.at);
  const retry=await api('sync',command);
  assert.equal(retry.state.lastEvent,opened.state.lastEvent);
  assert.deepEqual(retry.state.mystery.roll.tag,r.tag);
  const closed=await api('sync',{...guest,seq:3,action:'tag:close'});
  assert(!closed.state.mystery.roll.tag.open);
  assert.deepEqual((await api('sync',command)).state.mystery.roll.tag,closed.state.mystery.roll.tag);
  await api('leave',guest);
});
test('a reconnect learns its own last accepted sequence and a retried correction stays authoritative',async()=>{
  const [a,b]=await join();
  const request={...a,seq:2007,pose:{...world.spawn,floor:2}};
  assert((await api('sync',request)).teleport);
  assert((await api('sync',request)).teleport);
  const resumed=await api('sync',a);
  assert.equal(resumed.lastSeq,request.seq);
  assert.equal((await api('sync',b)).lastSeq,0);
  const next=await api('sync',{...a,seq:resumed.lastSeq+1,pose:{...world.spawn,lamp:false}});
  assert.equal(next.state.players.p1.lamp,false);
  assert.equal((await api('sync',{...a,seq:request.seq,pose:world.spawn})).state.players.p1.lamp,false);
});
test('the last flashlight pose cannot guard the cast after a disconnect',async()=>{
  const [a,b]=await join();
  await walk(a,'p1','mannequin');
  const state=(await api('sync',a)).state;
  assert(Math.hypot(state.players.p1.x-state.science.x,state.players.p1.z-state.science.z)>.59,
    'the pursuing torso must stop short of the player, leaving a direction to aim at');
  const gaze=face(state.players.p1,{targetX:state.science.x,targetZ:state.science.z,targetY:1.59});
  const pose={...state.players.p1,...gaze,lamp:true};
  assert((await api('sync',{...a,pose})).state.science.watched);
  let view=await api('sync',b);
  for(let i=0;i<35 && !view.peerAway;i++)view=await api('sync',b);
  assert(view.peerAway && view.state.players.p1.away);
  assert(!view.state.science.watched);
  const returned=await api('sync',{...a,pose});
  assert(!returned.state.players.p1.away && returned.state.science.watched);
  await api('leave',a);
});
test('two HTTP clients hear one knock on retry, share the lamp and reunite at the 2-B door',async()=>{
  const [a,b]=await join();
  await walk(a,'p1','mannequin',false);
  let result=await api('sync',a);
  for(let i=0;i<50 && !result.state.players.p1.trapped;i++)result=await api('sync',a);
  const prisoner=result.state.players.p1;
  assert(prisoner.trapped && !prisoner.lamp);
  const signal={...a,seq:1,action:'knock',pose:{...prisoner,lamp:true}};
  const first=await api('sync',signal);
  await api('sync',signal);
  const seen=(await api('sync',b)).state;
  assert.equal(seen.lockup.knockAt,first.state.tickAt);
  assert.equal(seen.players.p1.knocks,1);assert(seen.players.p1.lamp);
  await walk(b,'p2','rescue');
  const saved=await api('sync',{...b,seq:1,action:'use'});
  assert.equal(saved.state.lockup.freedAt,saved.state.tickAt);
  const back=await api('sync',{...signal,seq:2});
  assert(back.teleport);assert(!back.state.players.p1.trapped);
  assert.equal(back.state.players.p1.knocks,0);
  const {p1,p2}=back.state.players;
  assert(Math.hypot(p1.x-p2.x,p1.z-p2.z)>.68);
  await api('leave',a);
});
test('an interrupted locker clue survives a reconnect without replaying the first knock',async()=>{
  const [a,b]=await join();
  await walk(a,'p1','mannequin',false);
  let view=await api('sync',a);
  for(let i=0;i<50 && !view.state.players.p1.trapped;i++)view=await api('sync',a);
  const prisoner=view.state.players.p1;
  assert(prisoner.trapped && !prisoner.lamp);
  const signal={...a,seq:1,action:'knock',pose:prisoner};
  const first=(await api('sync',signal)).state.lockup.firstKnockAt;
  view=await api('sync',b);
  for(let i=0;i<35 && !view.peerAway;i++)view=await api('sync',b);
  assert(view.peerAway && !view.state.mystery.roll.vent);
  assert(view.state.tickAt-first>=15000);
  const resumed=await api('sync',a);
  assert.equal(resumed.lastSeq,1);
  assert.equal((await api('sync',signal)).state.players.p1.knocks,1);
  const tap={...signal,seq:2,pose:{...prisoner,lamp:true}};
  const second=(await api('sync',tap)).state;
  assert.equal(second.lockup.noteAt,second.tickAt);
  const reading=(await api('sync',{...a,seq:3,pose:prisoner})).state;
  assert(reading.mystery.roll.vent);
  await api('sync',tap);
  const seen=(await api('sync',b)).state;
  assert.equal(seen.players.p1.knocks,2);
  assert.equal(seen.lockup.firstKnockAt,first);
  assert.equal(seen.lockup.noteAt,second.tickAt);
  assert(seen.mystery.roll.vent && !seen.mystery.roll.letters.some(Boolean));
  await api('leave',a);
});
test('the second player sees the ending even if the first one already went home',async()=>{
  const [a,b]=await join();
  for(const [who,id] of [[a,'p1'],[b,'p2']]){
    await walk(who,id,'mannequin',false);
    let result=await api('sync',who);
    for(let i=0;i<50 && !result.state.players[id].trapped;i++)result=await api('sync',who);
    assert(result.state.players[id].trapped);
  }
  assert.equal((await api('sync',b)).state.phase,'lost');
  await api('leave',b);
  assert.equal((await api('sync',a)).state.phase,'lost');
  assert.equal((await api('sync',{...a,action:'restart'})).state.phase,'lost','no orphaned one-player co-op restart');
  await api('sync',b,403);
  await api('leave',a);
  await api('sync',a,404);
});
test('an explicit exit before the ending still closes a waiting or active room',async()=>{
  const {code,token}=await api('create');
  await api('leave',{code,token});
  await api('join',{code},404);
  const [a,b]=await join();
  await api('leave',a);
  await api('sync',b,404);
});
