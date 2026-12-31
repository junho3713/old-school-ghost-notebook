'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const save=s=>JSON.parse(JSON.stringify(s));

function room(mode='coop'){
  const s=R.create(mode,1000);
  if(mode==='coop')R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  for(const p of Object.values(s.players)){
    const {floor,x,z}=W.spots['tap:'+(p.id==='p1'?1:2)];
    Object.assign(p,{floor,x,z,yaw:-Math.PI/2,pitch:.06,lamp:true});
  }
  return s;
}
function act(s,id='p1'){
  return R.step(s,id,null,'use',s.tickAt+80);
}
function tap(s,id){
  const p=s.players[id];
  p.pitch=-.62;assert.match(R.context(s,id).target,/^tap:/);
  act(s,id);p.pitch=.06;
}
test('looking alone cannot trigger the glass and reading it requires the notebook, water and a torch',()=>{
  const s=room(),p=s.players.p2;
  assert.equal(M.mirrorBeat(null),null);
  assert.notEqual(R.context(s,'p2').target,'mirrorCode');
  tap(s,'p1');
  assert(M.mirrorVisible(s,p));
  R.tick(s,2000);
  assert.equal(s.mystery.mirrorKnockAt,null);
  s.lights.restroom=true;assert.match(act(s,'p2').notice,/형광등/);
  s.lights.restroom=false;p.lamp=false;assert.match(act(s,'p2').notice,/손전등/);
  p.lamp=true;s.mystery.bookFound=false;s.book=null;
  assert.match(act(s,'p2').notice,/수첩/);
  assert(!s.mystery.mirrorRead);assert.equal(s.mystery.mirrorKnockAt,null);
  s.mystery.bookFound=true;s.book='p1';
  const result=act(s,'p2');
  assert.equal(result.examined,'mirrorKnock');
  assert.match(result.notice,/03번 칸/);
  const start=s.tickAt;
  assert.match(R.notes(s,'p1'),/03번 칸 · 문 아래/);
  assert.equal(s.mystery.mirrorKnockAt,start);
  assert.equal(act(s).examined,undefined);assert.equal(s.mystery.mirrorKnockAt,start);
  R.tick(s,start+1650);
  assert.deepEqual(M.mirrorBeat(save(M.view(s,'p1'))),M.mirrorBeat(save(M.view(s,'p2'))));
  assert.equal(M.mirrorBeat(s).knocks,2);
});

test('leaving the glass early never supplies an impact count the room has not played',()=>{
  for(const cancel of [true,false]){
    const s=room('solo');
    tap(s,'p1');act(s);
    const start=s.tickAt;
    R.tick(s,start+200);
    assert.equal(M.mirrorBeat(s).knocks,0);
    const detail=()=>R.reflection(M.view(s,'p1'),'p1',true);
    assert.match(detail(),/문고리.*자국/);
    assert.doesNotMatch(detail(),/셋|세 번|3번 더/);
    if(cancel)tap(s,'p1');
    R.tick(s,start+7000);
    assert.equal(/세 번/.test(detail()),!cancel);
    assert.equal(s.mystery.knocks,0);
  }
});

test('three simulated impacts and two staggered answers survive a save without ever unlocking stall 03',()=>{
  const s=room('solo');
  s.mystery.deskRead=true;tap(s,'p1');act(s);
  const start=s.tickAt,at=ms=>M.mirrorBeat(s,start+ms);
  assert.equal(at(-1),null);assert.equal(at(0).hand,0);
  assert(at(350).hand>0 && at(350).hand<1);assert.equal(at(700).hand,1);
  for(const [i,t] of [950,1650,2350].entries()){
    assert.equal(at(t-1).knocks,i);
    assert.equal(at(t).knocks,i+1);
    assert.equal(at(t).strike,1);assert(at(t-50).strike>at(t-170).strike);
    assert(at(t+50).strike>at(t+200).strike);assert.equal(at(t+280).strike,0);
    assert.equal(at(t).replies,0);
  }
  const [a,b]=W.washroom.replyLead.map(n=>2350+W.washroom.replyDelay-n);
  assert.equal(at(a-1).replies,0);
  assert.equal(at(a+95).left,1);assert.equal(at(a+95).right,0);
  assert.equal(at(b-1).replies,1);assert.equal(at(b+95).replies,2);
  assert.equal(at(b+95).right,1);assert.equal(at(b+95).hand,1);
  R.tick(s,start+b-1);assert(!s.mystery.glassReplies);
  R.tick(s,start+b);assert(s.mystery.glassReplies);
  R.tick(s,start+b+95);assert.deepEqual(M.mirrorBeat(save(s)),at(b+95));
  assert.equal(at(5400).hand,0);assert(at(5400).left>0);
  assert(at(6000).right>0);assert.equal(at(6300),null);
  R.tick(s,start+7000);act(s);
  assert.match(R.notes(s,'p1'),/손이 멎자.*손자국.*박자/);
  assert.doesNotMatch(R.notes(s,'p1'),/세 번|두 번|손자국 두 개/);
  assert.equal(M.mirrorBeat(s),null);
  assert.equal(s.washKnockAt,null);assert.equal(s.mystery.knocks,0);
  assert(!s.mystery.responseAt && !s.mystery.keyRevealed);
  const legacy=save(s);delete legacy.mystery.mirrorKnockAt;act(legacy);
  assert.equal(M.mirrorBeat(legacy),null);
  assert.equal(M.mirrorBeat({...s,day:2},start+1000),null);
});

test('only the final answer records the exact glass rhythm, even after turning off the tap and taking the key',()=>{
  const s=room('solo');
  tap(s,'p1');assert.equal(act(s).examined,'mirrorKnock');
  const start=s.tickAt;
  R.tick(s,start+4329);
  assert.equal(M.mirrorMemory(s,'p1',5000),null);
  R.tick(s,start+4330);
  assert.equal(s.mystery.glassReplies,true);
  const ages=[0,700,949,950,1649,1650,2349,2350,3719,3720,3810,4329,4330,4420,5000];
  const frames=ages.map(age=>M.mirrorBeat(s,start+age));
  assert.deepEqual(M.mirrorMemory(s,'p1'),frames[0]);
  tap(s,'p1');R.tick(s,s.tickAt+100);
  assert.equal(s.mystery.mirrorKnockAt,null);
  Object.assign(s.mystery,{keyRevealed:true,keyTaken:true});
  const restored=save(s),before=structuredClone(restored);
  for(const [i,age] of ages.entries()){
    const frame=M.mirrorMemory(restored,'p1',age);
    assert.deepEqual(frame,frames[i]);
    assert.equal(frame.knocks,[950,1650,2350].filter(t=>age>=t).length);
    assert.equal(frame.replies,[3720,4330].filter(t=>age>=t).length);
  }
  assert.deepEqual(restored,before);
});

test('the recorded hand follows the notebook and stays private in ineligible or older saves',()=>{
  const s=room(),{p1,p2}=s.players;
  tap(s,'p1');assert.equal(act(s,'p2').examined,'mirrorKnock');
  R.tick(s,s.tickAt+7000);
  const replay=id=>M.mirrorMemory(save(M.view(s,id)),id,4420);
  const frame=replay('p1');
  assert.equal(frame.replies,2);assert.equal(replay('p2'),null);
  p1.yaw=Math.atan2(p2.x-p1.x,p2.z-p1.z);p1.pitch=-.27;
  R.step(s,'p1',null,'give',s.tickAt+80);
  assert.equal(s.book,'p2');
  assert.equal(replay('p1'),null);assert.deepEqual(replay('p2'),frame);
  for(const change of [
    v=>v.day=2,v=>v.practice=true,v=>v.phase='won',v=>v.book=null,
    v=>v.players.p2.away=true,v=>v.players.p2.trapped=true,v=>delete v.players.p2,
    v=>v.mystery.bookFound=false,v=>v.mystery.mirrorRead=false,
    v=>delete v.mystery.glassReplies,v=>v.mystery.glassReplies=1
  ]){
    const v=save(M.view(s,'p2'));change(v);
    assert.equal(M.mirrorMemory(v,'p2',4420),null,String(change));
  }
});

test('the last tap and room switch cancel the shared encounter but leave the recorded clue',()=>{
  for(const light of [false,true]){
    const s=room();tap(s,'p1');tap(s,'p2');act(s);
    tap(s,'p2');assert(M.mirrorBeat(s));
    function toggle(){
      if(!light)return tap(s,'p1');
      const p=s.players.p2,spot=W.lightSwitches.restroom;
      Object.assign(p,{x:spot.x,z:spot.z,yaw:spot.yaw,pitch:-.34});
      assert.equal(R.context(s,'p2').target,spot.id);act(s,'p2');
    }
    toggle();assert.equal(M.mirrorBeat(s),null);
    toggle();assert.equal(M.mirrorBeat(s),null);
    assert(M.mirrorVisible(s,s.players.p1));
    assert.match(act(s).notice,/03번 칸/);assert.equal(M.mirrorBeat(s),null);
    assert(s.mystery.mirrorRead);
  }
});
