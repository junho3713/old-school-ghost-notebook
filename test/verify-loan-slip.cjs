'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
function ready(mode='coop'){
  const s=R.create(mode,1000);
  if(mode==='coop')R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;
  Object.assign(s.mystery,{bookFound:true,keyTaken:true,cabinetOpen:true});
  s.items.heart=true;
  return s;
}
test('the original loan card must be uncovered, but its slips do not need the notebook',()=>{
  const s=ready();
  const rows=M.loanSlip(s,'p2').rows;
  assert.deepEqual(rows.map(r=>r.key),['chestPin','stubDriver']);
  for(const r of rows){
    assert.equal(r.room,W.spots[r.key].room);
    assert.equal(W.spots[r.key].floor,2);
    assert(!M.loanCard(s).note.includes(r.place));
    assert(M.loanCard(s).note.includes(r.title));
    assert.equal(r.done,false);
  }
  assert.match(rows[0].hint,/해골.*유리 기구/);
  assert.match(rows[1].hint,/이젤.*파란 물감/);
  for(const row of rows)assert.doesNotMatch(row.hint,/복도 쪽|창가 작업대/);
  assert.deepEqual(M.evidence(s,'p2'),[]);
  for(const change of [
    s=>s.mystery.cabinetOpen=false,s=>s.items.heart=false,s=>s.practice=true,
    s=>s.players.p2.trapped=true,s=>s.science.installed=true,s=>s.phase='lost',s=>s.day=2
  ]){
    const locked=ready();
    change(locked);
    assert.equal(M.loanSlip(locked,'p2'),null);
    assert.equal(M.takeSlip(locked,'p2','slip:chestPin'),'');
    assert.equal(locked.players.p2.slip,undefined);
  }
  assert.equal(M.loanSlip(s,'p3'),null);
  assert.equal(M.takeSlip(s,'__proto__','slip:chestPin'),'');
});
test('one assignment per pupil, switching and dropping safely survive solo save data',()=>{
  const s=ready('solo');
  assert.match(M.takeSlip(s,'p1','slip:chestPin'),/과학실/);
  for(const action of ['slip:chestPin','slip:sealLeft','slip:constructor','slip:drop!','stubDriver']){
    assert.equal(M.takeSlip(s,'p1',action),'');
    assert.equal(M.loanSlip(s,'p1').mine,'chestPin');
  }
  assert.match(M.takeSlip(s,'p1','slip:stubDriver'),/미술실/);
  const restored=JSON.parse(JSON.stringify(s));
  assert.equal(M.loanSlip(restored,'p1').mine,'stubDriver');
  assert.equal(M.loanSlip(restored,'p1').peer,'');
  M.takeSlip(restored,'p1','slip:drop');
  assert.equal(M.takeSlip(restored,'p1','slip:drop'),'');
  assert.equal(M.loanSlip(restored,'p1').mine,'');
  assert(!restored.mystery.stubDriver&&!restored.mystery.chestPin);
});
test('teammates see claims without losing their own slip, and either can collect either tool',()=>{
  const s=ready();
  const card=id=>M.loanSlip(M.view(s,id),id);
  M.takeSlip(s,'p2','slip:stubDriver');
  M.takeSlip(s,'p1','slip:chestPin');
  assert.match(M.takeSlip(s,'p1','slip:stubDriver'),/동료/);
  assert.equal(card('p1').mine,card('p2').peer);
  assert.equal(card('p2').mine,card('p1').peer);
  assert.equal(card('p1').mine,'chestPin');
  assert.equal(card('p1').peer,'stubDriver');
  for(const [id,key] of [['p2','chestPin'],['p1','stubDriver']]){
    const {floor,x,z,yaw}=W.spots[key],p=s.players[id];
    Object.assign(p,{floor,x,z,yaw,pitch:-.65});
    assert.equal(R.context(s,id).target,key);
    M.use(s,p,key,1100);
    assert(s.mystery[key]);
    assert(card(id).rows.find(r=>r.key===key).done);
    assert.equal(card(id).peer,'');
    assert.match(M.takeSlip(s,id,'slip:'+key),/이미/);
    assert(Object.values(s.players).every(p=>p.slip!==key));
  }
  assert(card('p2').rows.every(r=>r.done));
  assert.equal(s.book,'p1');
  assert.deepEqual(M.evidence(s,'p2'),[]);
});
