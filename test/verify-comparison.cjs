'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const R=require('../rules.js'),M=require('../mystery.js');
function campaign(){
  const s=R.create('coop',1000);
  R.addPlayer(s,1000);s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  return s;
}
test('only a page already seen by the party can take part in a comparison',()=>{
  const s=campaign(),c=s.mystery;
  assert.deepEqual(M.compareRecords(s,'p1',['log','desk']).pages,[]);
  c.deskRead=true;
  const one=M.compareRecords(s,'p1',['desk','log']);
  assert.equal(one.selected.length,1);assert.equal(one.thought,'');
  c.broadcastRead=true;
  const before=JSON.stringify(s);
  const a=M.compareRecords(s,'p1',['desk','log']),b=M.compareRecords(s,'p1',['log','desk']);
  assert.deepEqual(a,b);assert.match(a.thought,/이름/);
  assert.equal(JSON.stringify(s),before);
  assert.deepEqual(M.compareRecords(s,'p2',['desk','log']).pages,[]);
  s.book='p2';
  assert.deepEqual(M.compareRecords(s,'p1',['desk','log']).selected,[]);
  assert.deepEqual(M.compareRecords(s,'p2',['log','desk']),a);
  s.practice=true;
  assert.equal(M.compareRecords(s,'p2').pages.length,0);
});
test('the original loan card follows the book, independent of the tool checklist',()=>{
  const s=campaign(),c=s.mystery;
  c.keyTaken=c.cabinetOpen=c.broadcastRead=true;
  const card=()=>M.compareRecords(s,s.book,['card']);
  assert.deepEqual(card().selected,[]);
  s.items.heart=true;
  const original=card().selected[0].text;
  assert.match(original,/황동 핀.*분실.*일자드라이버.*미반납/);
  assert.doesNotMatch(original,/과학실|미술실|실험대|작업대/);
  assert.deepEqual(card().pages.filter(p=>p.linked).map(p=>p.key).sort(),['heart','key','log']);
  s.book='p2';
  assert.deepEqual(M.compareRecords(s,'p1',['card','log']).pages,[]);
  s.items.cloth=c.chestPin=c.stubDriver=true;
  assert.doesNotMatch(M.loanCard(s).note,/분실|미반납/);
  assert.equal(card().selected[0].text,original);
  for(const other of ['heart','key','log','pin','driver','linen']){
    const pair=M.compareRecords(s,'p2',['card',other]);
    assert.equal(pair.selected.length,2);
    assert.doesNotMatch(pair.thought,/겹치는 자국이 없다/);
  }
  s.day=2;
  assert.deepEqual(card().selected,[]);
});
test('reconstructing a comparison never consults unearned answers or overwrites progression',()=>{
  const s=campaign(),c=s.mystery,r=c.roll;
  Object.assign(c,{keyTaken:true,clockRead:true,mirrorRead:true});
  assert.match(M.compareRecords(s,'p1',['key','clock']).thought,/발소리/);
  assert.equal(M.compareRecords(s,'p1',['heart','pin']).thought,'');
  s.items.heart=c.chestPin=true;
  assert.match(M.compareRecords(s,'p1',['heart','pin']).thought,/파란/);
  s.day=2;s.items.cloth=true;c.sealLeft=true;
  assert.equal(M.compareRecords(s,'p1',['desk','log']).thought,'');
  assert.match(M.compareRecords(s,'p1',['left','cloth']).thought,/자수/);
  c.sealRight=true;c.sealFit={turned:true,dy:1,revision:0};
  const notes=M.compareRecords(s,'p1',['right','left']);
  assert.match(notes.thought,/찢긴/);
  c.sealFit=null;
  assert.match(M.compareRecords(s,'p1',['left','right']).thought,/이어졌다/);
  s.music.sealed=true;r.shoes=r.trace=true;
  const before=JSON.stringify(s);
  assert.match(M.compareRecords(s,'p1',['shoe','trace']).thought,/뒤꿈치/);
  const known=M.compareRecords(s,'p1',['register','tape']);
  assert.deepEqual(known.selected,[]);
  assert.equal(JSON.stringify(s),before);
  assert(!JSON.stringify(known).includes(r.pupil));
  r.released=true;
  assert.equal(M.compareRecords(s,'p1').pages.length,0);
});
