'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face,route}=require('./verify-school-ritual.cjs');
const hall={floor:1,x:14,z:9.6,yaw:Math.PI/2};
function dismissal(mode='solo'){
  const s=R.create(mode,100);
  if(mode==='coop')R.addPlayer(s,100);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;s.mystery.keyTaken=true;
  Object.assign(s.players.p1,hall);
  if(s.players.p2)Object.assign(s.players.p2,hall,{floor:2});
  R.tick(s,200);R.tick(s,s.bell.ringAt);
  for(const p of Object.values(s.players))Object.assign(p,face(p,R.dismissalTrail(s,p.floor)));
  return s;
}

test('a focused, illuminated print opens only on the first successful E after the bell',()=>{
  const s=dismissal(),p=s.players.p1,t=s.bell.endAt;
  assert(!R.step(s,p.id,null,'use',t-1).examined);
  assert(!R.step(s,p.id,{...p,yaw:p.yaw+Math.PI},'use',t).examined);
  const dark=R.step(s,p.id,{...p,...face(p,R.dismissalTrail(s,1)),lamp:false},'use',t+50);
  assert(!dark.examined);assert.match(dark.notice,/손전등/);assert.equal(M.traceRecord(s),null);
  R.step(s,p.id,{...p,lamp:true},'',t+100);
  assert(!s.mystery.roll.trace);
  const got=R.step(s,p.id,null,'use',t+150);
  assert.equal(got.examined,'wetTrace');assert.match(got.notice,/뒤축.*현관/);
  const record=M.traceRecord(s);
  assert.equal(record.key,'wetTrace');assert.equal(record.title,'젖은 발자국');
  assert.match(record.from,/4:44/);assert.match(record.note,/뒤축.*두 번째 줄/);
  assert.match(record.lead,/현관.*분실 실내화/);
  assert(!M.evidence(s,p.id).some(item=>item.key==='wetTrace'));
  assert(!R.step(s,p.id,null,'use',t+200).examined);
  assert.equal(s.mystery.roll.traceAt,t+150);
  R.tick(s,t+1100);assert.equal(R.dismissalTrail(s,1),null);
  assert.deepEqual(M.traceRecord(s),record);
});

test('the optional sheet survives the second night and changes its lead when the shoes are found',()=>{
  const s=dismissal(),p=s.players.p1;
  R.step(s,p.id,null,'use',s.bell.endAt);
  const stand=W.spots.mannequin;
  Object.assign(p,{floor:2,x:stand.x,z:stand.z},face(stand,stand));
  s.science.installed=true;s.science.stand=true;s.items.cloth=true;
  R.step(s,p.id,null,'use',s.tickAt+50);assert.equal(s.day,2);assert.equal(s.bell,null);
  const loaded=JSON.parse(JSON.stringify(s)),q=W.spots.rollShoes;
  assert.match(M.traceRecord(loaded).lead,/현관/);
  Object.assign(loaded.players.p1,{x:q.x,z:q.z},face(q,q));
  assert.equal(R.step(loaded,p.id,null,'use',loaded.tickAt+50).examined,'rollShoes');
  assert.match(M.traceRecord(loaded).lead,/뒤집.*밑창/);
  assert.equal(M.traceRecord({...loaded,practice:true}),null);
  loaded.mystery.roll.released=true;assert.equal(M.traceRecord(loaded),null);
});

test('two trails yield one shared rubbing even when the partner without the notebook gets there first',()=>{
  const s=dismissal('coop'),t=s.bell.endAt;
  s.mystery.roll.shoes=true;R.tick(s,t);
  for(const id of ['p1','p2'])assert.equal(R.context(s,id).target,'wetTrace');
  assert(R.step(s,'p2',{...s.players.p2,warp:-1},'use',t).teleport);
  assert.equal(M.traceRecord(s),null);
  const got=R.step(s,'p2',null,'use',t+1),seq=s.lastEvent;
  assert.equal(got.examined,'wetTrace');assert.match(got.notice,/밑창/);
  assert(!R.step(s,'p1',null,'use',t+2).examined);
  assert.equal(s.mystery.roll.traceAt,t+1);assert.equal(s.lastEvent,seq);
  const partner=M.view(s,'p2');
  assert.equal(partner.book,'p1');assert.deepEqual(M.evidence(partner,'p2'),[]);
  assert.deepEqual(M.traceRecord(partner),M.traceRecord(M.view(s,'p1')));
  assert.match(M.traceRecord(partner).lead,/밑창/);
  assert.deepEqual(partner.mystery.roll.letters,['','','']);
  assert(!('pupil' in partner.mystery.roll));
});

test('a lost HTTP reply recovers the paper after the floor has dried, without replaying pickup',async t=>{
  const child=spawn(process.execPath,['-e',"let n=Date.now();Date.now=()=>n+=500;require('./server.cjs')"],{
    cwd:require('node:path').resolve(__dirname,'..'),windowsHide:true,
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'}
  });
  t.after(()=>child.kill());
  const [line]=await once(child.stdout,'data');
  const base='http://127.0.0.1:'+String(line).match(/localhost:(\d+)/)[1]+'/api/';
  async function api(method,body={}){
    const res=await fetch(base+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    assert.equal(res.status,200);return res.json();
  }
  const host=await api('create'),guest=await api('join',{code:host.code});
  const sync=({code,token},data)=>api('sync',{code,token,...data});
  async function walk(who,q,lamp){
    const p=(await sync(who)).state.players[who.id];
    for(const {floor,x,z} of route(p,q,false)){
      const aim=q===hall?{yaw:q.yaw,pitch:0}:face({x,z},q);
      assert(!(await sync(who,{pose:{floor,x,z,lamp,...aim}})).teleport);
    }
  }
  for(const key of ['book','deskMemo']){
    await walk(host,W.spots[key],true);await sync(host,{action:'use'});
  }
  await walk(guest,hall,true);await walk(host,W.spots.washKnock,false);
  for(let i=0;i<3;i++)await sync(host,{action:'use'});
  for(let i=0;i<5;i++)await sync(host);
  await walk(host,W.spots.stallKey,false);await sync(host,{action:'use'});
  let {state}=await sync(guest);
  for(let i=0;i<30 && state.tickAt<state.bell.endAt;i++)state=(await sync(guest)).state;
  const p=state.players.p2,mark=R.dismissalTrail(state,1);
  const packet={seq:7,pose:{...p,...face(p,mark)},action:'use'};
  const first=await sync(guest,packet);assert.equal(first.examined,'wetTrace');
  await sync(host);await sync(host);
  const retry=await sync(guest,packet);
  assert.equal(R.dismissalTrail(retry.state,1),null);
  assert.equal(retry.examined,'wetTrace');assert.equal(retry.notice,first.notice);
  assert.equal(retry.state.lastEvent,first.state.lastEvent);
  assert.equal(retry.state.mystery.roll.traceAt,first.state.tickAt);
  assert.match(M.traceRecord(retry.state).lead,/분실 실내화/);
  assert(!(await sync(guest,{...packet,seq:8})).examined);
  assert(!(await sync(guest,packet)).examined);
});
