'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face,route}=require('./verify-school-ritual.cjs');

const save=s=>JSON.parse(JSON.stringify(s));
const act=(s,action='use',id='p1',target)=>R.step(s,id,null,action,s.tickAt+60,target);
function aim(s,key,id='p1',from=W.spots[key]){
  const p=s.players[id];
  Object.assign(p,{floor:from.floor,x:from.x,z:from.z},face(from,W.spots[key]));
  return p;
}
function use(s,key,id='p1'){
  aim(s,key,id);
  assert.equal(R.context(s,id).target,key);
  return act(s,'use',id,key);
}
function night(mode='solo'){
  const s=R.create(mode,1000);
  if(mode==='coop')assert(R.addPlayer(s,1000));
  s.day=2;s.science.sealed=true;
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  s.music.pattern=['미','도','라'];s.music.sealCode=1;
  return s;
}

// Calculate each circuit independently from its distance to the switch.
// Retrying a switch twice cancels it, so 16 subsets cover all possible boards.
function flip(mask,index){
  let next=mask;
  for(let i=0;i<4;i++)if(Math.abs(i-index)<=1)next^=1<<i;
  return next;
}
const subsets=Array.from({length:16},(_,n)=>[0,1,2,3].filter(i=>n&(1<<i)));
const solutions=new Map(subsets.map(seq=>[seq.reduce(flip,0),seq]));
function solve(s,id='p1'){
  if(!s.mystery.pa)assert.equal(use(s,'paMixer',id).examined,'paMixer');
  for(const index of solutions.get(s.mystery.pa.mask)){
    const before={...s.mystery.pa};
    const result=act(s,'pa:'+before.revision+':'+index,id);
    assert(result.notice);
    assert.deepEqual(s.mystery.pa,{mask:flip(before.mask,index),previous:before.mask,
      last:index,revision:before.revision+1,at:s.tickAt,usedAt:null});
  }
  assert.equal(s.mystery.pa.mask,0);
}
function start(s){
  const m=s.music;
  s.mystery.chalkNotes=m.pattern.slice(0,2);
  s.mystery.mirrorNote=m.pattern[2];
  use(s,'musicDoor');
  assert(m.startedAt);
  use(s,'metronome',s.mode==='coop'?'p2':'p1');
  aim(s,'piano');
  assert(R.supportsPianist(m,'p1'));
}
const wrong=s=>'note:'+R.pitches.find(n=>n!==s.music.pattern[s.music.progress]);
const correct=s=>act(s,'note:'+s.music.pattern[s.music.progress]);

test('the console is reachable past the chair, independent of the right scrap in either order',()=>{
  const mixer=W.spots.paMixer,sheet=W.spots.sealRight;
  assert.equal(mixer.room,'broadcast');
  const desk=W.floors[1].props.find(p=>p.type==='broadcast');
  assert(Math.abs(mixer.targetX-desk.x)<desk.w/2 && Math.abs(mixer.targetZ-desk.z)<desk.d/2);
  for(const order of [['paMixer','sealRight'],['sealRight','paMixer']]){
    const s=night(),p=s.players.p1;
    for(const key of order){
      const t=W.spots[key];
      assert(W.canStand(1,t.x,t.z,.23,s.washroom,s.tickAt));
      for(const q of route(p,t,s.eastOpen)){
        assert(!R.step(s,p.id,{...p,...q},'',s.tickAt+90).teleport);
      }
      assert(!R.step(s,p.id,{...p,...face(p,t)},'',s.tickAt+90).teleport);
      const other=key==='paMixer'?sheet.id:mixer.id;
      assert(!R.canInspect(s,p,other));
      assert.equal(R.context(s,p.id).target,key);
      assert.equal(act(s,'use',p.id,other).examined,undefined);
      if(key==='paMixer')assert.equal(s.mystery.pa,null);
      else assert(!s.mystery.sealRight);
      assert.equal(act(s,'use',p.id,key).examined,key);
    }
    assert(s.mystery.pa && s.mystery.sealRight);
    assert.equal(s.music.startedAt,0);
  }
});

test('only the first lit inspection chooses a board, after the original music and stamp draws',t=>{
  const s=R.create('solo',1000);
  use(s,'book');
  s.items.cloth=s.science.installed=s.science.stand=true;
  let value=.4;
  const rng=t.mock.method(Math,'random',()=>value);
  use(s,'mannequin');
  assert.equal(s.day,2);
  assert.equal(rng.mock.callCount(),2);
  const score=save(s.music),seen=new Set();
  assert.equal(solutions.size,16);
  for(let i=0;i<10;i++){
    const trial=save(s);
    delete trial.mystery.pa;
    const p=aim(trial,'paMixer'),calls=rng.mock.callCount();
    value=(i+.5)/10;
    assert(M.canMix(trial,p));
    assert.equal(R.context(trial,p.id).target,'paMixer');
    M.view(trial,p.id);
    assert(!trial.mystery.pa);
    act(trial,'pa:0:1');
    p.lamp=false;
    const dark=act(trial);
    assert.match(dark.notice,/어두/);
    assert.equal(dark.examined,undefined);
    assert(!M.canMix(trial,p) && !trial.mystery.pa);
    assert.equal(rng.mock.callCount(),calls);
    trial.lights.broadcast=true;
    assert.equal(act(trial).examined,'paMixer');
    const before={...trial.mystery.pa},mask=before.mask;
    assert.deepEqual(before,{mask,previous:mask,revision:0,last:-1,at:trial.tickAt,usedAt:null});
    seen.add(mask);
    assert.equal(act(trial).examined,'paMixer');
    assert.deepEqual(trial.mystery.pa,before);
    assert.deepEqual(trial.music,score);
    assert.equal(rng.mock.callCount(),calls+1);
    for(const index of [0,1,2,3]){
      const branch=save(trial);
      act(branch,'pa:0:'+index);
      assert.equal(branch.mystery.pa.mask,flip(mask,index));
    }
    solve(trial);
    const solved=save(trial.mystery.pa);
    assert.equal(act(trial).examined,'paMixer');
    act(trial,'pa:'+solved.revision+':0');
    assert.deepEqual(trial.mystery.pa,solved);
    assert.equal(rng.mock.callCount(),calls+1);
  }
  assert.deepEqual(seen,new Set([...solutions].filter(([,seq])=>[2,3].includes(seq.length)).map(([mask])=>mask)));
});

test('inputs require a current board, a valid switch, and an active, lit, close view of the console',()=>{
  const s=night();
  use(s,'paMixer');
  const board=save(s.mystery.pa);
  for(const action of ['pa:0:4','pa:-1:0','pa:00:1','pa:0:-1','pa:0:2:3','pa:0:1\n','pa:12:0','pa:0:x']){
    act(s,action);
    assert.deepEqual(s.mystery.pa,board,action);
  }
  for(const change of [
    (s,p)=>p.lamp=false,(s,p)=>p.away=true,(s,p)=>p.trapped=true,
    (s,p)=>p.yaw=0,(s,p)=>p.floor=2,(s,p)=>p.z+=.8,
    s=>aim(s,'paMixer','p1',{...W.spots.paMixer,z:1.5}),
    s=>s.day=1,s=>s.phase='lost',s=>s.practice=true,s=>s.music.sealed=true,
    s=>aim(s,'sealRight'),s=>{start(s);aim(s,'paMixer');}
  ]){
    const bad=save(s),p=bad.players.p1;
    change(bad,p);
    assert(!M.canMix(bad,p),String(change));
    act(bad,'pa:0:3');
    assert.deepEqual(bad.mystery.pa,board,String(change));
    assert.notEqual(act(bad,'use',p.id,'paMixer').examined,'paMixer');
  }
  const first=night();first.day=1;
  aim(first,'paMixer');assert.deepEqual(M.targets(first,first.players.p1),['broadcastLog']);
  assert.equal(use(first,'broadcastLog').examined,'broadcastLog');
  assert(!first.mystery.pa);
});

test('two hands share one revision, including a non-reader, and one fuse after notebook handoff',()=>{
  let s=night('coop');
  const pos=W.spots.paMixer;
  const p=aim(s,'paMixer','p1',{...pos,x:pos.x-.34});
  const q=aim(s,'paMixer','p2',{...pos,x:pos.x+.34});
  assert.equal(s.book,'p1');
  assert.equal(act(s,'use','p2').examined,'paMixer');
  assert.deepEqual(M.view(s,'p2').mystery.pa,s.mystery.pa);
  act(s,'pa:0:0','p2');
  const after=save(s.mystery.pa);
  assert.equal(after.revision,1);
  act(s,'pa:0:3','p1');act(s,'pa:0:0','p2');
  assert.deepEqual(s.mystery.pa,after);
  solve(s,'p1');
  Object.assign(p,face(p,{x:q.x,z:q.z,targetY:1.3}));
  act(s,'give');assert.equal(s.book,'p2');
  s=save(s);start(s);
  R.tick(s,s.music.hushUntil);
  act(s,wrong(s));
  const used=s.mystery.pa.usedAt;
  assert.equal(used,s.tickAt);assert(!s.players.p1.trapped);
  act(s,wrong(s));
  assert(s.players.p1.trapped && !s.players.p2.trapped);
  assert.equal(s.mystery.pa.usedAt,used);
});

test('the fuse ignores silence, invalid inputs, missing notes and unsupported hands',()=>{
  const s=night();solve(s);start(s);
  act(s,wrong(s));
  assert(s.tickAt<s.music.hushUntil && s.mystery.pa.usedAt===null);
  R.tick(s,s.music.hushUntil);
  for(const change of [
    s=>s.mystery.chalkNotes=[],s=>s.mystery.mirrorNote='',s=>s.music.steadyBy=null,
    s=>aim(s,'metronome'),s=>s.music.progress=3
  ]){
    const b=save(s);
    change(b);act(b,wrong(b));
    assert.equal(b.mystery.pa.usedAt,null,String(change));
    assert(!b.players.p1.trapped);
  }
  act(s,'note:');act(s,'note:없는음');correct(s);
  assert.equal(s.music.progress,1);assert.equal(s.mystery.pa.usedAt,null);
  const perfect=save(s);
  correct(perfect);correct(perfect);
  perfect.mystery.sealLeft=perfect.mystery.sealRight=true;
  act(perfect,'seal:0:'+((R.sealOrder(perfect)[0]+1)%3));
  assert.equal(perfect.music.imprints,0);
  assert.equal(perfect.mystery.pa.usedAt,null);
  R.tick(s,R.finalDeadline(s.music));
  assert(s.players.p1.trapped && !s.music.startedAt);
  assert.equal(s.mystery.pa.usedAt,null);
});

test('one valid mistake at any position keeps the exact beat, progress and clock, even after saving',()=>{
  for(const i of [0,1,2]){
    let s=night();solve(s);
    s=save(s);start(s);R.tick(s,s.music.hushUntil);
    for(let j=0;j<i;j++)correct(s);
    const before=save(s.music),deadline=R.finalDeadline(s.music);
    const response=act(s,wrong(s));
    assert.match(response.notice,/퓨즈/);
    assert(!response.teleport && !s.players.p1.trapped);
    assert.equal(s.book,'p1');
    assert.equal(s.music.progress,i);
    for(const k of ['round','due','startedAt','hushUntil','lastKey','pattern','steadyBy'])
      assert.deepEqual(s.music[k],before[k],k);
    assert.equal(R.finalDeadline(s.music),deadline);
    assert.equal(s.mystery.pa.usedAt,s.tickAt);
    const resume=save(s),spent=save(s.mystery.pa);
    act(resume,wrong(resume));
    assert(resume.players.p1.trapped && !resume.music.startedAt);
    assert.deepEqual(resume.mystery.pa,spent);
    for(let n=0;n<3;n++)act(resume,'knock');
    assert(!resume.players.p1.trapped);
    use(resume,'paMixer');
    act(resume,'pa:'+spent.revision+':1');
    assert.deepEqual(resume.mystery.pa,spent);
    for(let j=i;j<3;j++)correct(s);
    assert.equal(s.music.progress,3);
    s.mystery.sealLeft=s.mystery.sealRight=true;
    R.sealOrder(s).forEach((mark,index)=>act(s,'seal:'+index+':'+mark));
    assert(s.music.sealed);
    use(s,'exit');assert.equal(s.phase,'won');
    act(s,'restart');
    assert.equal(s.day,1);assert(!s.mystery.pa);
  }
});

test('a missing, unsolved or practice board offers no protection and the main route never needs the PA',()=>{
  for(const init of [s=>delete s.mystery.pa,s=>use(s,'paMixer'),s=>{solve(s);s.practice=true;}]){
    const s=night();init(s);start(s);R.tick(s,s.music.hushUntil);
    act(s,wrong(s));
    assert(s.players.p1.trapped && !s.music.startedAt);
  }
  const s=night();delete s.mystery.pa;
  start(s);R.tick(s,s.music.hushUntil);
  correct(s);correct(s);correct(s);
  s.mystery.sealLeft=s.mystery.sealRight=true;
  R.sealOrder(s).forEach((mark,index)=>act(s,'seal:'+index+':'+mark));
  use(s,'exit');assert.equal(s.phase,'won');
  assert(!s.mystery.pa);
});
