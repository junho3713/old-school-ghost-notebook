'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
const {roundDurationsMs}=require('../score-timing.js');
function start(day=1,coop=false){
  const s=R.create(coop?'coop':'solo',1000);
  if(coop)R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  if(day===2){
    s.day=2;s.science.sealed=true;s.music.pattern=['도','미','라'];
    s.mystery.deskRead=true;
  }
  return s;
}
function examine(s,key,id='p1',from=W.spots[key]){
  const p=s.players[id];
  Object.assign(p,{floor:from.floor,x:from.x,z:from.z},face(from,W.spots[key]));
  assert.equal(R.context(s,id).target,key);
  return R.step(s,id,null,'use',s.tickAt+100).notice;
}
test('the first page and optional question do not know future discoveries',()=>{
  const s=start(),n=()=>R.notes(s,'p1'),q=()=>R.reflection(s,'p1');
  assert.match(n(),/1-A 청소 당번/);
  assert.doesNotMatch(n()+q(),/03|세 번|흰 커튼|열쇠|약품장|거울|심장|공구|피아노|도장/);
  assert.match(q(),/복도.*\?/);
  examine(s,'broadcastLog');
  assert.match(n(),/흰 커튼/);
  assert.doesNotMatch(n(),/세 번|03번 칸/);
  assert.match(q(),/복도/);
  s.players.p1.lamp=false;s.lights.class1a=true;
  examine(s,'deskMemo');
  assert.match(n(),/김이 서리면/);
  assert.doesNotMatch(n(),/세 번|두 번|칼금은 셋|손전등|타일을 긁|심장 모형은/);
  assert.doesNotMatch(n(),/03번 칸/);
  assert.match(q(),/수도/);
  Object.assign(s.mystery,{keyTaken:true,keyRevealed:true});
  assert.match(q(),/약병/);
  assert.doesNotMatch(q(),/거울|수도/);
});
test('the folded paper is the same before and after the mirror, with the rhythm reserved for the second hint',()=>{
  for(const mirrorFirst of [true,false]){
    const s=start(),c=s.mystery;
    if(mirrorFirst)c.mirrorRead=true;
    const paper=examine(s,'deskMemo');
    assert.equal(paper,M.papers.deskMemo.text);
    const check=()=>{
      const page=R.journalPages(s,'p1').current;
      assert.ok(page.includes(paper)&&page.includes(M.papers.deskMemo.margin));
      assert.doesNotMatch(page,/손전등|두드|세 번|두 번|셋|불을 끄|꼼짝|발을 떼|고리|황동/);
      assert.equal(page.includes('03번 칸'),c.mirrorRead);
    };
    check();
    c.mirrorRead=true;c.glassReplies=true;
    assert.equal(examine(s,'deskMemo'),paper);
    check();
    s.players.p1.lamp=false;
    assert.doesNotMatch(R.reflection(s,'p1'),/세 번/);
    assert.match(R.reflection(s,'p1',true),/세 번/);
    assert.deepEqual(R.journalPages(s,'p1'),R.journalPages(JSON.parse(JSON.stringify(s)),'p1'));
  }
});
test('the duty log reads like a report even when found before the desk or after the key',()=>{
  const s=start(1,true),c=s.mystery;
  const read=()=>examine(s,'broadcastLog','p2');
  const paper=read();
  assert.equal(paper,M.papers.broadcastLog.text);
  const page=R.notes(s,'p1');
  assert.match(page,/흰 커튼.*유리문/);
  assert.match(page,/약병 도장/);
  assert.match(page,/황동 핀.*해골/);
  assert.match(page,/이젤.*지문/);
  assert.doesNotMatch(page,/복도 쪽 실험대|미술실|창가 작업대|약품장|빛을 거두지|흰 천을 덮|심장 모형/);
  assert.doesNotMatch(R.notes(s,'p2'),/흰 커튼|황동 핀/);
  Object.assign(c,{deskRead:true,keyRevealed:true,keyTaken:true});
  assert.equal(read(),paper);
  Object.assign(c,{cabinetOpen:true,chestPin:true,stubDriver:true});
  Object.assign(s.items,{heart:true,cloth:true});
  const full=R.notes(s,'p1');
  assert.doesNotMatch(full,/핀을 돌려|선을 이을 것|천을 덮|손전등을 고정/);
  assert.match(R.reflection(s,'p1',true),/손전등/);
});
test('asking twice stays private, follows the tap and both lights, and never grants a discovery',()=>{
  const s=start(1,true),c=s.mystery,p=s.players.p1;
  const read=(who='p1')=>[false,true].map(more=>R.reflection(M.view(s,who),who,more));
  const initial=structuredClone(s);
  assert.doesNotMatch(read().join(' '),/03|세 번|심장|피아노|오른쪽|맨 끝/);
  assert.deepEqual(read('p2'),['','']);
  assert.deepEqual(s,initial);
  c.deskRead=true;
  assert.match(read()[0],/수도/);
  s.washroom.taps[1]=true;s.lights.restroom=true;
  assert.match(read()[0],/형광등/);
  s.lights.restroom=false;p.lamp=false;
  assert.match(read()[0],/손전등/);
  p.lamp=true;assert.match(read()[1],/숫자/);
  assert.doesNotMatch(read().join(' '),/03번/);
  c.mirrorRead=true;p.lamp=false;
  assert.match(read()[0],/황동 고리/);
  assert.match(read()[1],/문고리.*자국/);
  assert.doesNotMatch(read().join(' '),/세 번|셋/);
  c.knocks=2;c.knockBy='p2';assert.match(read()[0],/동료/);
  c.knockBy='p1';assert.match(read()[1],/어두운 금/);
  assert.doesNotMatch(read()[1],/한 번 더|세 번|셋/);
  s.book='p2';assert.deepEqual(read(),['','']);
  assert.match(read('p2')[0],/동료/);
  s.phase='lost';assert.deepEqual(read('p2'),['','']);
  assert.equal(R.reflection(R.createMusicPractice(1000),'p1',true),'');
});
test('help tracks the actual cloth, support role and incomplete seal without disclosing the private sequence',()=>{
  const s=start(1,true),c=s.mystery,m=s.music;
  const more=()=>R.reflection(s,'p1',true);
  Object.assign(c,{deskRead:true,keyTaken:true,keyRevealed:true});
  s.items.heart=true;
  for(const [where,word] of [['ragStall1',/세면대/],['ragStall2',/물/],['ragRack',/대걸레/]]){
    c.ragSpot=where;assert.match(more(),word);
  }
  s.items.cloth=true;c.chestPin=c.stubDriver=true;
  assert.match(more(),/짝이.*손전등/);
  s.science.installed=true;assert.match(more(),/흰 천/);
  s.day=2;s.science.sealed=true;
  Object.assign(c,{sealLeft:true,sealRight:true,sealFit:{turned:true,dy:-1}});
  assert.match(more(),/반 바퀴/);
  c.sealFit.turned=false;assert.match(more(),/높낮이/);
  c.sealFit=null;c.chalkNotes=['도','레'];c.mirrorNote='미';
  Object.assign(m,{startedAt:1000,door:'musicRearDoor'});
  assert.match(more(),/뒷문/);
  m.guardBy='p1';assert.match(more(),/짝이 건반/);
  m.guardBy='p2';assert.match(more(),/악보/);
  m.progress=3;const text=more();
  assert.match(text,/인장/);
  for(const [i] of W.lid.orders.entries()){
    m.sealCode=i;assert.equal(more(),text);
  }
  m.sealed=true;assert.match(more(),/현관/);
});
test('each cleaning entry describes the spawned cloth and retires after pickup',()=>{
  for(const [spot,trace] of [['ragRack',/대걸레/],['ragStall1',/세면대 물소리/],['ragStall2',/양옆에서/]]){
    const s=start();
    Object.assign(s.mystery,{ragSpot:spot,deskRead:true});
    assert.match(R.notes(s,'p1'),trace);
    assert.doesNotMatch(R.notes(s,'p1'),/첫 칸|가운데 칸|자루 아래|안쪽 바닥|01번|02번/);
    s.players.p1.lamp=false;s.lights.restroom=true;
    examine(s,spot);
    assert.equal(s.items.cloth,true);
    assert.doesNotMatch(R.notes(s,'p1'),trace);
  }
});
test('filing the solved door keeps unfinished clues visible and the previous page private',()=>{
  const s=start(1,true),c=s.mystery;
  Object.assign(c,{deskRead:true,mirrorRead:true,keyTaken:true,keyRevealed:true,broadcastRead:true});
  const first=R.journalPages(s,'p1');
  assert.doesNotMatch(first.current,/세 번|03번 칸/);
  assert.match(first.current,/청소 일지/);
  assert.match(first.current,/흰 커튼/);
  assert.match(first.archive,/세 번/);
  assert.match(first.archive,/03번 칸/);
  s.items.heart=true;
  const next=R.journalPages(s,'p1');
  assert.match(next.current,/공구 대출/);
  assert.match(next.archive,/흰 커튼/);
  assert.equal(R.journalPages(s,'p2').archive,'');
});
test('a new discovery sends one private-content-free update and the book follows the drop',()=>{
  const s=start(1,true),event=s.lastEvent;
  examine(s,'deskMemo','p2');
  assert.equal(s.lastEvent,event+1);
  assert.match(s.log[0],/수첩/);
  assert.doesNotMatch(s.log[0],/세 번|거울|열쇠/);
  examine(s,'deskMemo','p2');
  assert.equal(s.lastEvent,event+1);
  assert.equal(R.reflection(s,'p2'),'');
  s.book=null;s.bookDrop={floor:2,x:3,z:3,room:'music'};
  assert.match(R.notes(s,'p1'),/음악실/);
  assert.doesNotMatch(R.notes(s,'p1'),/현관|당번/);
});
test('the final roll is suggested only while all three fragments await an answer',()=>{
  const s=start(2),roll=s.mystery.roll;
  s.music.sealed=true;
  roll.letters=['한','유',''];
  assert.match(R.objective(s,'p1'),/밖으로/);
  roll.letters[2]='진';
  assert.match(R.objective(s,'p1'),/현관.*거울/);
  assert.match(R.reflection(s,'p1',true),/13번.*거울/);
  assert.doesNotMatch(R.reflection(s,'p1',true),/한유진|진유한/);
  roll.released=true;
  assert.match(R.objective(s,'p1'),/밖으로/);
  assert.doesNotMatch(R.reflection(s,'p1',true),/13번/);
});
test('the score never exposes missing pitches, including when the mirror comes first',()=>{
  for(const first of ['chalk','mirror']){
    const s=start(2),c=s.mystery,score=()=>R.scoreLine(M.view(s,'p1'),'p1');
    assert.equal(score(),'찢긴 악보　□　·　□　·　□');
    assert.doesNotMatch(R.notes(s,'p1'),/2-B|부적 조각|조정대|세면대/);
    if(first==='chalk'){
      c.chalkNotes=s.music.pattern.slice(0,2);
      assert.equal(score(),'찢긴 악보　도　·　미　·　□');
      assert.match(R.reflection(s,'p1'),/물/);
    }else{
      c.mirrorNote=s.music.pattern[2];
      assert.equal(score(),'찢긴 악보　□　·　□　·　라');
      assert.match(R.notes(s,'p1'),/칠판/);
    }
    c.chalkNotes=s.music.pattern.slice(0,2);c.mirrorNote=s.music.pattern[2];
    assert.equal(score(),'찢긴 악보　도　·　미　·　라');
    assert.equal(R.scoreLine(M.view(s,'p2'),'p2'),'');
    assert.equal(R.reflection(s,'p2'),'');
  }
});
test('either half can come first, even after playing the final note',()=>{
  for(const part of ['sealLeft','sealRight']){
    const s=start(2),c=s.mystery;
    s.music.progress=3;s.music.startedAt=1000;
    c.chalkNotes=['도','미'];c.mirrorNote='라';c[part]=true;
    assert.match(R.notes(s,'p1'),/시계/);
    if(part==='sealRight'){
      assert.match(R.notes(s,'p1'),/2-B/);
      assert.match(R.reflection(s,'p1'),/판자/);
    }else{
      assert.doesNotMatch(R.notes(s,'p1'),/2-B/);
      assert.match(R.reflection(s,'p1'),/방송/);
    }
    c.sealLeft=c.sealRight=true;
    assert.match(R.reflection(s,'p1'),/두 조각/);
    s.music.sealed=true;
    assert.match(R.notes(s,'p1'),/현관/);
  }
});
test('the displayed final deadline stays fixed across all the rounds',()=>{
  const s=start(2),m=s.music;
  examine(s,'musicDoor');
  const end=m.hushUntil+roundDurationsMs.reduce((a,b)=>a+b);
  m.progress=3;
  for(let round=1;round<=4;round++){
    assert.equal(m.round,round);
    assert.equal(R.finalDeadline(m),end);
    R.tick(s,m.due);
  }
  assert.equal(R.finalDeadline(m),0);
});
test('the solo guard cannot support their own hands, and a valid partner grip holds across the table',()=>{
  const s=start(2),m=s.music;
  Object.assign(s.mystery,{chalkNotes:['도','미'],mirrorNote:'라',sealLeft:true,sealRight:true});
  Object.assign(m,{startedAt:1000,guardBy:'p1'});
  assert.equal(R.supportsPianist(m,'p1'),false);
  assert.match(R.reflection(s,'p1'),/추가/);
  m.steadyBy='stand';
  assert.equal(R.supportsPianist(m,'p1'),true);
  const pair=start(2,true);
  examine(pair,'musicDoor');
  examine(pair,'metronome','p2',{x:.50,z:.35,floor:2});
  R.tick(pair,pair.tickAt+120);
  assert.equal(pair.music.steadyBy,'p2');
  assert(R.supportsPianist(pair.music,'p1'));
  pair.players.p2.x=5;
  R.tick(pair,pair.tickAt+120);
  assert.equal(pair.music.steadyBy,null);
});
