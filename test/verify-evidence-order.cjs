'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');

function school(mode='solo'){
  const s=R.create(mode,1000),p=s.players.p1,c=s.mystery;
  if(mode==='coop')R.addPlayer(s,1000);
  function aim(key){
    const t=W.spots[key];
    Object.assign(p,{floor:t.floor,x:t.x,z:t.z},face(t,t));
  }
  function use(key,delay=550){
    aim(key);
    assert.equal(R.context(s,p.id).target,key);
    return R.step(s,p.id,null,'use',s.tickAt+delay).notice;
  }
  use('book');
  assert.equal(s.book,p.id);
  return {s,p,c,aim,use,
    ask:(more=false)=>R.reflection(M.view(s,p.id),p.id,more),
    pages:()=>R.journalPages(M.view(s,p.id),p.id)};
}
function atLatch(game){
  const {p,use}=game;
  use('tap:1');use('mirrorCode');
  p.lamp=false;
  use('washKnock');use('washKnock');
  return use('washKnock');
}
function getKey(game){
  const {s,p,c,use}=game;
  atLatch(game);
  R.tick(s,c.responseAt);
  p.lamp=true;use('stallKey');
  assert(c.keyTaken && !c.deskRead);
}
function secondNight(){
  const game=school(),{s,use}=game;
  s.science.installed=s.science.stand=s.items.cloth=true;
  use('mannequin');assert.equal(s.day,2);
  return game;
}

test('a mirror-first search has a local thread for every cloth location, with no trip back to 1-A',()=>{
  for(const [spot,trace] of [['ragStall1',/세면대/],['ragStall2',/양옆/],['ragRack',/대걸레/]]){
    const game=school(),{s,c,use,pages,ask}=game;
    c.ragSpot=spot;
    assert.doesNotMatch(pages().current,/실밥|대걸레|양옆/);
    getKey(game);
    const page=pages().current;
    assert.match(page,/열쇠가 떨어진 자리.*흰 실/);
    assert.doesNotMatch(page,/대걸레|양옆|세면대/);assert.match(ask(true),trace);
    assert.match(ask(),/실밥.*\?/);
    assert.doesNotMatch(ask()+page,/01번|02번|청소 일지|당번 쪽지|세 번/);
    const save=JSON.parse(JSON.stringify(s));
    assert.deepEqual(R.journalPages(save,'p1'),pages());
    use(spot);
    assert(s.items.cloth && !c.deskRead);
    assert.doesNotMatch(pages().current,/열쇠가 떨어진 자리/);
    assert.match(ask(),/약병/);
  }
});

test('each broken thread can be examined in place and compared without taking the cloth',()=>{
  for(const [ragSpot,word] of [['ragRack',/회색/],['ragStall1',/세면대/],['ragStall2',/양옆/]]){
    const g=school(),{s,p,c,aim,pages,use}=g;
    c.ragSpot=ragSpot;
    aim('looseThread');
    assert(!M.targets(s,p).includes('looseThread'));
    getKey(g);
    assert.equal(R.context(s,p.id).target,'looseThread');
    const pair=state=>M.compareRecords(state,p.id,['key','thread']);
    assert.equal(pair(s).thought,'');
    assert(!pages().current.includes('젖은 실밥'));
    p.lamp=false;
    assert(!M.targets(s,p).includes('looseThread'));
    assert.equal(R.step(s,p.id,null,'use',s.tickAt+200,'looseThread').examined,undefined);
    assert(!c.threadRead);
    s.lights.restroom=true;
    const got=R.step(s,p.id,null,'use',s.tickAt+200,'looseThread');
    assert.equal(got.examined,'looseThread');
    assert(got.notice && pages().current.includes(got.notice));
    assert.match(got.notice+M.fibers[ragSpot].margin,word);
    assert.doesNotMatch(got.notice+M.fibers[ragSpot].margin,/01번|02번|집어|가세요/);
    assert(!s.items.cloth && !c.deskRead);
    assert.equal(R.objective(s,p.id),M.fibers[ragSpot].memory);
    assert.match(pair(s).thought,/가죽표/);
    assert.deepEqual(pair(JSON.parse(JSON.stringify(s))),pair(s));
    use(ragSpot);aim('looseThread');
    assert(s.items.cloth);assert(!M.targets(s,p).includes('looseThread'));
    assert.notEqual(R.objective(s,p.id),M.fibers[ragSpot].memory);
    assert(!pages().current.includes('젖은 실밥'));
    assert(pages().archive.includes(got.notice));
  }
});
test('a partner can study the tile but a stale key pickup never examines it for them',()=>{
  const g=school('coop'),{s,c}=g;
  getKey(g);
  Object.assign(s.players.p2,{x:s.players.p1.x,z:s.players.p1.z,floor:1,lamp:true},
    face(W.spots.looseThread,W.spots.looseThread));
  assert.equal(R.context(s,'p2').target,'looseThread');
  R.step(s,'p2',null,'use',s.tickAt+80,'stallKey');
  assert(!c.threadRead);
  const actual=R.step(s,'p2',null,'use',s.tickAt+80,'looseThread');
  assert.equal(actual.examined,'looseThread');
  assert.equal(M.compareRecords(M.view(s,'p2'),'p2').pages.length,0);
  const holder=M.view(s,'p1');
  assert(R.notes(holder,'p1').includes(actual.notice));
  assert.equal(s.book,'p1');assert(!s.items.cloth);
  s.day=2;assert(!M.targets(s,s.players.p1).includes('looseThread'));
});

test('the latch gives audible feedback and distinguishes waiting from a reply already heard',()=>{
  const game=school(),{s,c,use,ask}=game;
  const third=atLatch(game);
  assert.doesNotMatch(third,/쇠붙이|불을 켜지|듣자/);
  assert.match(ask(),/가만히/);
  assert.doesNotMatch(ask(true),/두 번의 대답|두 번 답/);
  const fourth=use('washKnock');
  assert.match(fourth,/처음부터/);
  assert.doesNotMatch(fourth,/세 번만|해야겠다/);
  assert.equal(c.knocks,0);
  use('washKnock');use('washKnock');use('washKnock');
  R.tick(s,c.responseAt-W.washroom.replyLead[1]);
  assert.match(ask(),/두 번/);
  R.tick(s,c.responseAt);
  assert.match(ask(),/아래/);
});

test('a loan slip guides its holder to the missing tool even if the cloth is still missing',()=>{
  const game=school('coop'),{s,c,use,ask}=game;
  getKey(game);
  use('heartCabinet');
  assert.match(ask(),/받침/);
  use('heartCabinet',1400);
  assert(s.items.heart && !s.items.cloth);
  M.takeSlip(s,'p1','slip:chestPin');
  M.takeSlip(s,'p2','slip:stubDriver');
  assert.match(ask(),/해골/);assert.match(ask(true),/실험대/);
  assert.doesNotMatch(ask(),/미술실|흰 천/);
  assert.equal(R.reflection(M.view(s,'p2'),'p2'),'');
  use('chestPin');
  assert(c.chestPin && !s.players.p1.slip);
  assert.match(ask(),/실밥/);
  s.items.cloth=true;
  assert.match(ask(),/동료/);
  M.takeSlip(s,'p2','slip:drop');
  M.takeSlip(s,'p1','slip:stubDriver');
  assert.match(ask(),/이젤/);assert.match(ask(true),/작업대/);
  assert(!c.stubDriver);
});

test('a dark washroom hides the cloth and a dark workshop hides tools, even with a valid lead',()=>{
  const game=school(),{s,c,p,aim,use,ask}=game;
  c.ragSpot='ragRack';
  getKey(game);
  p.lamp=false;aim(c.ragSpot);
  assert(!M.targets(s,p).includes(c.ragSpot));
  assert.match(ask(true),/손전등/);
  s.lights.restroom=true;
  assert.match(ask(true),/대걸레/);
  use(c.ragSpot);
  use('heartCabinet');use('heartCabinet',1400);
  for(const key of ['stubDriver','chestPin']){
    aim(key);p.lamp=false;
    assert(!M.targets(s,p).includes(key));
    assert.match(ask(true),/손전등/);
    p.lamp=true;
    assert(M.targets(s,p).includes(key));
    assert.doesNotMatch(ask(true),/어둡다/);
    use(key);
  }
});

test('either paper can be found before seeing the score, including in a room initially left dark',()=>{
  for(const order of [['sealRight','sealLeft'],['sealLeft','sealRight']]){
    const {s,c,p,aim,use,ask}=secondNight();
    for(const key of order){
      aim(key);p.lamp=false;
      assert(!M.targets(s,p).includes(key));
      assert.match(ask(true),/손전등/);
      s.lights[W.spots[key].room]=true;
      assert(M.targets(s,p).includes(key));
      use(key);
    }
    assert(c.sealFit?.turned);
    assert.match(ask(),/찢긴 부적/);
    assert.match(ask(true),/반 바퀴/);
    R.step(s,p.id,null,'align:0:0:0',s.tickAt+120);
    assert.equal(c.sealFit,null);
    aim('chalkCode');
    assert.match(ask(true),/손전등/);
    assert(!c.chalkNotes.length && !c.mirrorNote);
  }
});

test('a first visit to the second-night mirror leads back to the two missing notes, not an unrelated paper',()=>{
  const {s,c,p,use,aim,ask,pages}=secondNight();
  assert.doesNotMatch(pages().current,/방송 원고에 찍힌 반쪽 도장과 꽃잎 모양이 같다/);
  use('tap:1');aim('mirrorCode');
  s.lights.restroom=true;
  assert.doesNotMatch(ask(true),/서윤이가 글씨를 읽은|어제 번호/);
  s.lights.restroom=false;
  for(let i=0;i<5;i++)R.step(s,p.id,null,'wipe:'+i,s.tickAt+120);
  assert.equal(c.mirrorNote,s.music.pattern[2]);
  assert.deepEqual(c.chalkNotes,[]);
  const saved=structuredClone(s);
  assert.match(ask(),/분필.*칠판|칠판.*분필/);
  assert.doesNotMatch(ask()+ask(true),/숙직실|방송대|2-B/);
  assert.deepEqual(s,saved);
  use('chalkCode');
  assert.match(ask(),/방송/);
  assert.equal(s.music.startedAt,0);
});

test('once the piano is sealed, the practice note and completed score move out of the current investigation',()=>{
  const {s,c,pages,ask}=secondNight();
  Object.assign(c,{pullRead:true,sealRight:true,sealLeft:true,sealFit:null,
    chalkNotes:s.music.pattern.slice(0,2),mirrorNote:s.music.pattern[2]});
  assert.match(pages().current,/문고리 옆 연습 쪽지/);
  Object.assign(s.music,{progress:3,startedAt:s.tickAt});
  assert.match(ask(true),/인장/);
  assert.doesNotMatch(ask(true),/해와 달|매화/);
  s.music.sealed=true;
  const {current,archive}=pages();
  assert.match(current,/현관/);
  assert.doesNotMatch(current,/문고리 옆 연습 쪽지|악보에 남은 흔적|네 번째 곡|도장 자국/);
  assert.match(archive,/문고리 옆 연습 쪽지/);
  assert.match(archive,/악보에 남은 흔적/);
});
