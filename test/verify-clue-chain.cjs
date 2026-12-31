'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js');
const M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
function investigation(day=1){
  const s=R.create('solo',1000),p=s.players.p1;
  s.day=day;s.book=p.id;s.bookDrop=null;s.mystery.bookFound=true;
  if(day===2){
    s.science.sealed=true;
    s.music.pattern=['라','파','시'];
    s.mystery.deskRead=true;
  }
  const aim=key=>{
    const t=W.spots[key];
    Object.assign(p,{x:t.x,z:t.z,floor:t.floor},face(t,t));
    assert.equal(R.context(s,p.id).target,key);
  };
  const use=key=>{aim(key);return R.step(s,p.id,null,'use',s.tickAt+550).notice;};
  return {s,p,aim,use,hint:()=>R.reflection(s,p.id),page:()=>R.journalPages(s,p.id).current};
}
test('the tap, both light sources and a failed fourth knock each leave a usable lead',()=>{
  const {s,p,use,hint,page}=investigation();
  use('deskMemo');use('broadcastLog');
  assert.match(page(),/화장실.*수도.*거울/);
  assert.match(page(),/형광등이 깜빡/);
  assert.doesNotMatch(page(),/세 번|두 번|두드|손전등|03번|약품장/);
  use('tap:1');s.lights.restroom=true;assert.match(hint(),/스위치/);
  s.lights.restroom=false;p.lamp=false;assert.match(hint(),/손전등/);
  p.lamp=true;use('mirrorCode');assert.match(hint(),/03번.*빛/);
  assert.match(R.reflection(s,'p1',true),/형광등.*손전등/);
  p.lamp=false;use('washKnock');assert.match(hint(),/1번/);
  use('washKnock');use('washKnock');assert.match(hint(),/가만히/);
  assert.match(use('washKnock'),/처음부터/);assert.equal(s.mystery.knocks,0);
  for(let i=0;i<3;i++)use('washKnock');
  R.tick(s,s.mystery.responseAt);assert.match(hint(),/아래/);
  assert.match(use('stallKey'),/약병/);
});
test('the mirror alone is a valid lead and no late desk visit is required to leave the stall',()=>{
  const {s,p,use,hint,page}=investigation();
  use('tap:1');use('mirrorCode');
  assert.equal(s.mystery.deskRead,false);
  p.lamp=false;
  assert.match(use('washKnock'),/^똑\./);
  use('washKnock');use('washKnock');
  R.tick(s,s.mystery.responseAt);
  assert(s.mystery.keyRevealed);
  p.lamp=true;use('stallKey');
  assert.doesNotMatch(page(),/내 자리엔|세 번/);
  assert.doesNotMatch(hint(),/앞줄|복도 창가/);
  assert.match(R.journalPages(s,p.id).archive,/세 번/);
});
test('reading the desk after the mirror never puts the reader at the stall',()=>{
  const {p,use,hint,aim}=investigation();
  use('tap:1');use('mirrorCode');use('deskMemo');
  for(const lamp of [true,false]){
    p.lamp=lamp;
    assert.match(hint(),/거울.*03번/);
    assert.doesNotMatch(hint(),/문 앞이다|문틈으로 빛이 샌다/);
  }
  aim('washKnock');assert.match(hint(),/03번 문 앞이다/);
});
test('the locked cabinet quotes its outer label and recalls only previously seen clues',()=>{
  const {s,p,use}=investigation(),c=s.mystery;
  const inspect=()=>use('heartCabinet');
  c.bookFound=false;s.book=null;
  assert.match(inspect(),/수첩/);
  c.bookFound=true;s.book=p.id;
  assert.match(inspect(),/「교구 보관　03」.*1-A 청소 당번/);
  c.broadcastRead=true;
  assert.match(inspect(),/숙직 일지.*인수란/);
  c.deskRead=true;
  assert.match(inspect(),/서윤이가 잃어버린/);
  c.mirrorRead=true;
  assert.match(inspect(),/거울.*번호/);
  assert(!c.cabinetOpen && !s.items.heart);
  assert(!M.compareRecords(s,p.id).pages.some(p=>p.key==='card'));
});
test('skipping the night log leaves a path back to the tool register',()=>{
  const {s,p,use,page}=investigation();
  Object.assign(s.mystery,{deskRead:true,keyTaken:true,keyRevealed:true});
  use('heartCabinet');
  const opened=s.tickAt;
  assert.equal(s.mystery.cabinetAt,opened);
  R.step(s,p.id,null,'use',opened+1399);
  assert(!s.items.heart);
  assert(!M.evidence(s,p.id).some(item=>item.key==='loanCard'));
  R.step(s,p.id,null,'use',opened+1400);
  assert(s.items.heart);
  assert(M.evidence(s,p.id).some(item=>item.key==='loanCard'));
  const tag=M.keyRecord(s);
  assert.equal(tag.reference,'「숙직 일지 참조」');
  assert(tag.note.includes(tag.reference));
  assert(page().includes('03번 열쇠 꼬리표　'+tag.reference));
  assert.doesNotMatch(page(),/대출표 하단|일지 뒷장|공구 대출 기록|파란 지문/);
  const keyPair=M.compareRecords(s,p.id,['card','key']);
  assert.match(keyPair.thought,/03.*공구/);
  assert(keyPair.selected.find(r=>r.key==='key').text.includes(tag.reference));
  assert.equal(M.compareRecords(s,p.id,['card','log']).thought,'');
  use('broadcastLog');
  assert.match(page(),/황동 핀.*해골/);assert.match(page(),/이젤.*파란 지문/);
  assert.doesNotMatch(page(),/복도 쪽 실험대|창가 작업대|드라이버로 핀을 돌려/);
  assert(!page().includes(tag.reference));
  assert.match(M.compareRecords(s,p.id,['card','log']).thought,/미반납.*지장/);
  s.mystery.chestPin=s.mystery.stubDriver=true;
  assert.doesNotMatch(page(),/교구 수리표|어제와 각도/);
  assert.match(page(),/황동 핀.*파란 금/);
});
test('an older save with the cabinet already open needs no second key turn',()=>{
  const {s,use}=investigation();
  Object.assign(s.mystery,{keyTaken:true,keyRevealed:true,cabinetOpen:true});
  delete s.mystery.cabinetAt;
  use('heartCabinet');
  assert(s.items.heart);
});
test('second-night questions follow local evidence when explored out of order',()=>{
  const {s,aim,use,hint,page}=investigation(2);
  aim('chalkCode');assert.match(hint(),/창가.*칠판/);use('chalkCode');
  assert.equal(s.music.startedAt,0);
  aim('sealRight');assert.match(hint(),/숙직실.*방송.*원고/);
  assert.doesNotMatch(hint()+page(),/기계 오른쪽|조정대 오른쪽/);use('sealRight');
  assert.match(page(),/2-B.*판자로 막은 창/);
  aim('sealLeft');assert.match(hint(),/판자.*책상/);
  assert.match(use('sealLeft'),/어긋났다/);
  assert.match(hint(),/찢긴 부적/);assert.match(page(),/글씨.*거꾸로/);
  assert.doesNotMatch(page(),/조각을 돌리고|위아래로 옮겨/);
  assert.match(R.step(s,'p1',null,'align:0:0:0',s.tickAt+50).notice,/맞물렸다/);
  assert.match(hint(),/수도/);assert.match(page(),/라　·　파　·　□/);
});
