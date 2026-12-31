'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
const board=W.spots.chalkCode;
function aim(s,id='p1',spot=board,pose={}){
  const {x,z,floor}={...spot,...pose};
  assert(W.canStand(floor,x,z,.23,s.washroom,s.tickAt,s.science));
  Object.assign(s.players[id],{x,z,floor},face({x,z},spot),pose);
}
function step(s,id='p1',action='',ms=50){
  return R.step(s,id,{...s.players[id]},action,s.tickAt+ms);
}
function night(mode='solo'){
  const s=R.create(mode,1000);
  if(mode==='coop')assert(R.addPlayer(s,s.tickAt));
  aim(s,'p1',W.spots.book);step(s,'p1','use');assert.equal(s.book,'p1');
  // Start with the heart installed and finish the first seal through the real transition.
  s.science.installed=true;s.science.stand=mode==='solo';s.items.cloth=true;
  for(const id of Object.keys(s.players))aim(s,id,W.spots.mannequin);
  assert(step(s,'p1','use').teleport);
  assert.equal(s.day,2);assert(s.mystery.chalkAt==null);
  return s;
}
function partialScore(s,id){
  const v=M.view(s,id);
  assert.deepEqual(v.mystery.chalkNotes,s.music.pattern.slice(0,2));
  assert.equal(v.mystery.mirrorNote,'');assert.equal(v.mystery.visibleMirror,'');
  assert.deepEqual(v.music.pattern,[]);
  if(s.book===id)assert(R.scoreLine(v,id).replace(/\s/g,'').endsWith([...v.mystery.chalkNotes,'□'].join('·')));
  else assert.equal(R.scoreLine(v,id),'');
}

test('the second night records paper traces without replaying the mirror solution from the duty note',()=>{
  const s=night(),c=s.mystery;
  c.deskRead=c.broadcastRead=true;
  const before=R.journalPages(s,'p1');
  assert.match(before.current,/분필.*음악실 칠판/);
  assert.match(before.current,/물에 번졌다.*화장실 거울/);
  assert.match(before.archive,/당번 쪽지/);
  assert.doesNotMatch(before.current+before.archive,/형광등|손전등|물을 틀|김을 닦|소매로|2-B|판자/);
  c.sealRight=true;
  assert.match(R.notes(s,'p1'),/2-B.*판자로 막은 창/);
  assert.doesNotMatch(M.sealRecord(s).note+M.missingSeal(s)+R.notes(s,'p1'),/칠판 앞 책상/);
  c.sealLeft=true;c.sealFit={turned:true,dy:2,revision:0};
  assert.match(R.notes(s,'p1'),/글씨.*거꾸로/);
  assert.doesNotMatch(R.notes(s,'p1'),/조각을 돌|맞춰 보|순서대로/);
  assert.match(R.reflection(s,'p1',true),/반 바퀴/);
  c.sealFit=null;
  const text=R.notes(s,'p1');
  assert.match(text,/뒷면.*피아노/);
  assert.doesNotMatch(text,/무늬가 셋|인장을 찍|순서대로/);
});

test('the board waits for a present, lit witness in the active second night',()=>{
  const base=night();
  for(const pose of [{floor:1},{z:8.25},{yaw:board.yaw+Math.PI},{pitch:1.25},
    {away:true},{trapped:true},{lamp:false}]){
    const s=structuredClone(base);
    aim(s,'p1',board,pose);step(s);
    assert(s.mystery.chalkAt==null,JSON.stringify(pose));
  }
  const first=R.create('solo',1000),over=structuredClone(base);
  first.mystery.bookFound=true;over.phase='won';
  for(const s of [first,R.createMusicPractice(1000),over]){
    aim(s);step(s);assert(s.mystery.chalkAt==null);
  }
  const s=night();
  s.mystery.bookFound=false;s.book=null;s.bookDrop={...W.spots.book};
  aim(s);step(s,'p1','use');assert(s.mystery.chalkAt==null);
  assert.deepEqual(s.mystery.chalkNotes,[]);
});

test('the room light starts writing on game time and looking away or resuming cannot replay it',()=>{
  const s=night();delete s.mystery.chalkAt;
  aim(s,'p1',board,{lamp:false});step(s,'p1','use');
  assert(s.mystery.chalkAt==null);assert.deepEqual(s.mystery.chalkNotes,[]);
  s.lights.music=true;R.tick(s,s.tickAt+50);
  const start=s.tickAt;assert.equal(s.mystery.chalkAt,start);
  assert.deepEqual(M.view(s,'p1').mystery.visibleChalk,s.music.pattern.slice(0,2));
  s.players.p1.yaw+=Math.PI;step(s,'p1','',650);
  assert.deepEqual(M.view(s,'p1').mystery.visibleChalk,[]);
  const restored=JSON.parse(JSON.stringify(s));
  assert.equal(restored.tickAt-restored.mystery.chalkAt,650);
  aim(restored);step(restored,'p1','',8500);
  assert.equal(restored.mystery.chalkAt,start);assert.equal(restored.music.startedAt,0);
  assert.deepEqual(restored.mystery.chalkNotes,[]);
  step(restored,'p1','use');partialScore(restored,'p1');
  // Older saves may already have both notes but no animation timestamp.
  const legacy=structuredClone(restored);delete legacy.mystery.chalkAt;
  step(legacy,'p1','use');assert(legacy.mystery.chalkAt==null);partialScore(legacy,'p1');
  restored.phase='won';step(restored,'p1','restart');
  assert.equal(restored.day,1);assert(restored.mystery.chalkAt==null);
  assert.deepEqual(restored.mystery.chalkNotes,[]);
});

test('a first-frame E by the partner records only two notes and leaves the chalk readable',()=>{
  const s=night('coop');
  aim(s,'p2');assert.equal(R.context(s,'p2').target,'chalkCode');
  step(s,'p2','use');
  const start=s.tickAt,seq=s.lastEvent;
  assert.equal(s.mystery.chalkAt,start);
  partialScore(s,'p1');partialScore(s,'p2');
  assert.deepEqual(M.view(s,'p1').mystery.visibleChalk,[]);
  assert.equal(M.view(s,'p1').mystery.chalkAt,start);
  s.players.p2.yaw+=Math.PI;step(s,'p2');
  aim(s);step(s,'p1','',6000);
  assert.equal(R.context(s,'p1').target,'chalkCode');
  assert.deepEqual(M.view(s,'p1').mystery.visibleChalk,s.music.pattern.slice(0,2));
  assert(step(s,'p1','use').notice);
  assert.equal(s.mystery.chalkAt,start);assert.equal(s.lastEvent,seq);
  partialScore(s,'p1');partialScore(s,'p2');
});

for(const first of ['chalk','mirror'])test(first+' first: shutting the tap preserves the final note and its timestamp',()=>{
  const s=night('coop'),m=s.mystery,score=s.music.pattern;
  const compare=()=>M.compareRecords(M.view(s,'p1'),'p1',['last','chalk']);
  function readBoard(){
    aim(s);step(s,'p1','use');
    assert.equal(m.chalkAt,s.tickAt);assert.deepEqual(m.chalkNotes,score.slice(0,2));
  }
  function toggleTap(){
    aim(s,'p2',W.spots['tap:2']);assert.equal(R.context(s,'p2').target,'tap:2');
    step(s,'p2','use');
  }
  if(first==='chalk'){
    readBoard();partialScore(s,'p1');
    assert.match(compare().selected[0].text,/수도꼭지와 거울/);
    assert.equal(compare().thought,'');
  }
  toggleTap();aim(s,'p2',W.spots.mirrorCode);
  for(let zone=0;zone<5;zone++){
    assert.equal(R.context(s,'p2').kind,'wipe');
    assert(m.mirrorAt==null);assert.equal(m.mirrorNote,'');
    assert.deepEqual(M.view(s,'p1').music.pattern,[]);
    step(s,'p2','wipe:'+zone);
  }
  const at=s.tickAt;
  assert.equal(m.mirrorAt,at);assert.equal(m.mirrorNote,score[2]);
  assert.equal(M.view(s,'p2').mystery.visibleMirror,score[2]);
  toggleTap();assert(!s.washroom.taps.some(Boolean));assert.equal(s.washroom.printAt,null);
  if(first==='mirror'){
    assert(m.chalkAt==null);assert.deepEqual(M.view(s,'p1').music.pattern,[]);
    assert.match(compare().selected[0].text,/작은 칠판/);
    assert.equal(compare().thought,'');
    readBoard();
  }
  R.tick(s,s.tickAt+3000);
  assert.equal(m.mirrorAt,at);assert.equal(m.mirrorNote,score[2]);
  assert.deepEqual(M.view(s,'p1').music.pattern,score);
  assert.deepEqual(M.view(s,'p2').music.pattern,[]);
  const record=compare();
  assert.match(record.selected.find(item=>item.key==='chalk').text,/붉게/);
  assert.match(record.thought,/붉은 글씨/);
  assert.ok(R.journalPages(s,'p1').current.split('\n').includes(score.join('　·　')));
  assert(!R.journalPages(s,'p2').current.includes(score.join('　·　')));
  assert.doesNotMatch(JSON.stringify(record.selected),/수도꼭지|거울 그림/);
  assert.deepEqual(M.compareRecords(M.view(s,'p2'),'p2',['chalk','last']).pages,[]);
});
