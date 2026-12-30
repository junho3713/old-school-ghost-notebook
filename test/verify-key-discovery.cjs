'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {route,face}=require('./verify-school-ritual.cjs');

function ready(){
  const s=R.create('solo',1000),q=W.spots.stallKey;
  s.book='p1';s.bookDrop=null;
  Object.assign(s.mystery,{bookFound:true,deskRead:true,keyRevealed:true});
  Object.assign(s.players.p1,{floor:q.floor,x:q.x,z:q.z,lamp:false},face(q,q));
  return s;
}
function checkJournal(s,past){
  const pages=R.journalPages(s,'p1'),entry=past?pages.archive:pages.current;
  assert.equal((R.notes(s,'p1').match(/하교 방송/g)||[]).length,1);
  assert.match(entry,/열쇠 꼬리표 뒷면/);
  assert(entry.includes(M.keyRecord(s).backNote));
}

test('only a successful pickup opens the key, and its reverse follows the existing bell',()=>{
  for(const clockRead of [false,true]){
    const s=ready(),p=s.players.p1;
    s.mystery.clockRead=clockRead;
    assert.equal(M.keyRecord(s),null);
    assert.doesNotMatch(R.notes(s,'p1'),/꼬리표 뒷면/);
    assert(!R.step(s,'p1',null,'',1050).examined);assert(!s.mystery.keyTaken);
    const got=R.step(s,'p1',null,'use',1100);
    assert.equal(got.examined,'stallKey');assert.match(got.notice,/03번.*숙직 일지/);
    assert.equal(s.bell,null);assert(s.mystery.keyTaken);
    assert(!R.step(s,'p1',null,'use',1150).examined);
    const item=M.keyRecord(s);
    assert.deepEqual(M.evidence(s,'p1').find(i=>i.key==='stallKey'),item);
    assert.match(item.backNote,/4:44.*10초.*복도.*방 안/);
    assert.match(item.backLead,/종이 멎은 뒤.*발자국.*손전등/);
    assert.doesNotMatch(item.backNote+item.backLead,/E를|눌러|떼지 마/);
    checkJournal(s,false);
    Object.assign(p,{x:14,z:9.6,yaw:Math.PI/2});R.tick(s,1200);
    const {ringAt,endAt}=s.bell;
    assert.equal(ringAt,4800);assert.equal(endAt-ringAt,10000);
    assert.match(M.keyRecord(s).backLead,/곧 종/);
    R.tick(s,ringAt);assert.match(M.keyRecord(s).backLead,/시선만/);
    R.tick(s,endAt-1);checkJournal(s,false);
    R.tick(s,endAt);checkJournal(s,true);
    const saved=JSON.parse(JSON.stringify(s));
    assert.match(M.keyRecord(saved).backLead,/종이 멎었다.*발자국.*손전등/);
    Object.assign(p,face(p,R.dismissalTrail(s,1)),{lamp:true});
    R.step(s,'p1',null,'use',endAt+50);
    assert(s.mystery.roll.trace);assert.match(M.keyRecord(s).backLead,/실내화/);
    assert.equal(M.keyRecord({...s,day:2}),null);
    assert.equal(M.keyRecord({...s,practice:true}),null);
  }
});

test('a partner can recover the pickup reply over HTTP without gaining the notebook or taking the key twice',async t=>{
  // Advance server time between requests to walk and knock without real sleeps.
  const child=spawn(process.execPath,['-e',"let now=Date.now();Date.now=()=>now+=500;require('./server.cjs')"],{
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
  async function walk(who,key,lamp){
    const p=(await sync(who)).state.players[who.id],q=W.spots[key];
    for(const {x,z,floor} of route(p,q,false)){
      const reply=await sync(who,{pose:{x,z,floor,lamp,...face({x,z},q)}});
      assert(!reply.teleport);
    }
  }
  for(const key of ['book','deskMemo']){
    await walk(host,key,true);await sync(host,{action:'use'});
  }
  await walk(guest,'washKnock',false);
  for(let i=0;i<3;i++)await sync(guest,{action:'use'});
  for(let i=0;i<5;i++)await sync(guest);
  await walk(guest,'stallKey',false);
  const request={action:'use',seq:1},got=await sync(guest,request);
  assert.equal(got.examined,'stallKey');assert.match(got.notice,/03번/);
  const pose=(await sync(host)).state.players.p1;
  const other=await sync(host,{pose:{...pose,lamp:false}});
  assert(!other.teleport&&!other.examined);
  const retry=await sync(guest,request);
  assert.equal(retry.examined,got.examined);assert.equal(retry.notice,got.notice);
  assert.equal(retry.state.lastEvent,got.state.lastEvent);
  assert.equal(retry.state.players.p1.lamp,false);
  assert.equal(retry.state.book,'p1');assert.deepEqual(M.evidence(retry.state,'p2'),[]);
  assert.deepEqual(M.keyRecord(retry.state),M.evidence(other.state,'p1').find(i=>i.key==='stallKey'));
  assert(!(await sync(guest,{action:'use',seq:2})).examined);
  assert(!(await sync(guest,request)).examined);
});
