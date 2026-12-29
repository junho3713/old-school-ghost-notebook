const assert=require('node:assert/strict');
const w=require('../world.js');
const rules=require('../rules.js');
const score=require('../score-timing.js');
const {face,finishSeal}=require('./verify-school-ritual.cjs');
const rounds=score.roundDurationsMs;
const epoch=100000;
assert.equal(rounds.length,4);
assert.deepEqual(rounds,score.rates.map(v=>Math.ceil(1000*score.recordingSeconds/v)));
const total=rounds.reduce((a,b)=>a+b,0);
function at(s,id,name){
  const spot=w.spots[name],p=s.players[id];
  assert(w.canStand(spot.floor,spot.x,spot.z));
  Object.assign(p,{floor:spot.floor,x:spot.x,z:spot.z,lamp:false},face(spot,spot));
}
function start(mode){
  const s=rules.create(mode,epoch-100);
  if(mode==='coop')rules.addPlayer(s,epoch-100);
  const practice=rules.createMusicPractice(epoch-100);
  s.day=2;s.science.sealed=true;s.music=practice.music;s.mystery=practice.mystery;
  s.book='p1';s.bookDrop=null;
  at(s,'p1','musicDoor');
  rules.step(s,'p1',null,'use',epoch);
  return s;
}
for(const mode of ['solo','coop']){
  const s=start(mode);
  assert.equal(s.music.hushUntil,epoch+900);
  let end=s.music.hushUntil;
  at(s,'p1','piano');
  let ghost=0;
  for(let i=0;i<4;i++){
    const begin=end;end+=rounds[i];
    assert.equal(s.music.round,i+1);assert.equal(s.music.due,end);
    // Frequent server ticks, including real shadow movement during a full unguarded first play.
    for(let t=begin;t<end-1;t+=500)rules.tick(s,t);
    rules.tick(s,end-1);
    assert.equal(s.music.round,i+1);assert.equal(s.music.due,end);
    assert(!s.players.p1.trapped);
    if(i===0){
      ghost=s.music.shadow.progress;
      assert(ghost>.70 && ghost<.75,'a full unattended first performance must fit before capture');
      const helper=mode==='solo'?'p1':'p2';
      at(s,helper,'metronome');rules.step(s,helper,null,'use',end-1);
      assert.equal(s.music.steadyBy,mode==='solo'?'stand':'p2');
      at(s,'p1','piano');
    }
    if(i<3)rules.tick(s,end);
  }
  assert.equal(end,epoch+900+total);
  // Let the operator finish the three notes and attach the charm 1ms before expiry.
  const saved=structuredClone(s);
  for(const note of saved.music.pattern)rules.step(saved,'p1',null,'note:'+note,end-1);
  assert.equal(saved.music.progress,3);
  rules.step(saved,'p1',null,'use',end-1);
  finishSeal(saved,action=>rules.step(saved,'p1',null,action,end-1));
  assert(saved.music.sealed);
  rules.tick(saved,end+1000);assert(!saved.players.p1.trapped);
  // The same valid last-moment input at the deadline is rejected by the shared authority.
  rules.step(s,'p1',{...s.players.p1,round:1,due:end+100000},'note:'+s.music.pattern[0],end);
  assert(s.players.p1.trapped);assert.equal(s.music.startedAt,0);assert.equal(s.music.round,0);
  assert.equal(s.book,null);
  const gap=start(mode);rules.tick(gap,end-1);
  assert.equal(gap.music.round,4);assert.equal(gap.music.due,end);
  rules.tick(gap,end);assert(gap.players.p1.trapped);
  console.log(mode,'4 complete plays, ms',rounds,'+ 900ms hush =',end-epoch,
    'ms; post-first-play shadow',ghost.toFixed(3),'hold, seal at -1ms, timeout at deadline, skipped-tick catchup passed');
}
