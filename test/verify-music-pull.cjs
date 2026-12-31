'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const angle=vm.runInNewContext(fs.readFileSync(require.resolve('../render.js'),'utf8')+'\nmusicPullAngle');
function aim(p,n){
  p.yaw=Math.atan2(n.x-p.x,n.z-p.z);
  p.pitch=Math.atan2(n.y-1.59,Math.hypot(n.x-p.x,n.z-p.z));
}
for(const [i,a] of W.musicPulls.entries())test(a.key+' side '+a.face+' keeps the sheet and the timed grip separate',()=>{
  const s=R.createMusicPractice(1000),p=s.players.p1,h=W.spots[a.key];
  Object.assign(p,{x:h.x,z:h.z-(a.face===1?0:1.55),lamp:false});
  aim(p,a.note);
  const press=t=>R.step(s,'p1',null,'use',t);
  assert.equal(R.context(s,'p1').target,'pullNote');
  assert.match(press(1100).notice,/손전등/);
  assert(!M.recorded(s,'pullNote'));
  p.lamp=true;
  assert.equal(press(1200).mount,i);
  assert.equal(press(1300).examined,'pullNote');
  assert.equal(s.music.startedAt,0);
  assert.match(R.notes(s,'p1'),/연습 쪽지/);
  aim(p,{x:a.x,y:h.targetY,z:a.z});
  assert.equal(R.context(s,'p1').target,a.key);
  press(1400);
  assert.equal(s.music.door,a.key);
  assert.equal(s.music.startedAt,1400);
  const due=s.music.due;
  aim(p,a.note);assert.equal(press(1700).mount,i);assert.equal(s.music.due,due);
});
test('a partner can copy the warning before finding any pitch without disclosing the pattern',()=>{
  const s=R.create('coop',1000);R.addPlayer(s,1000);
  s.day=2;s.book='p1';s.mystery.bookFound=true;s.bookDrop=null;
  const p=s.players.p2,h=W.spots.musicDoor;
  Object.assign(p,{floor:2,x:h.x,z:h.z,lamp:true});aim(p,W.musicPulls[0].note);
  assert.equal(R.step(s,'p2',null,'use',1100).examined,'pullNote');
  assert.match(R.notes(s,'p1'),/그 애 눈에/);
  assert.deepEqual(M.view(s,'p2').music.pattern,[]);
  assert.equal(s.music.startedAt,0);
});
test('music door scraps warn of the fourth ending without reciting the handoff',()=>{
  for(const mode of ['coop','solo']){
    const s=R.create(mode,1000);
    if(mode==='coop')R.addPlayer(s,1000);
    s.book='p1';s.mystery.bookFound=true;s.day=2;s.mystery.pullRead=true;
    const before=R.notes(s,'p1');
    assert.match(before,/네 번째 곡/);
    assert.ok(before.includes(M.pullLead(s)));
    assert.doesNotMatch(before,/고정해|붙잡아|잡아 줘|먼저 악보|맞춰 둬|불을 비춰|순서대로/);
    if(mode==='coop'){
      s.music.startedAt=1100;s.music.door='musicRearDoor';
      assert.match(R.notes(s,'p1'),/뒷문.*창가의 추/);
      assert.doesNotMatch(R.notes(s,'p2'),/문고리 옆 연습 쪽지/);
    }else assert.match(before,/창가의 추/);
  }
  assert.match(R.notes(R.createMusicPractice(1000),'p1'),/연습용 덧글\n.*메트로놈/);
});
test('shining on the handle alone quiets the shadow but cannot replace the solo stand',()=>{
  const s=R.createMusicPractice(1000),p=s.players.p1;
  const press=t=>R.step(s,'p1',null,'use',t).notice;
  press(1100);
  assert.match(press(1300),/고요하다/);
  Object.assign(p,{x:.6,z:5.4,yaw:0,pitch:0});
  assert.equal(R.context(s,'p1').target,'musicDoor');
  assert.match(press(2300),/불빛.*추는 아직 흔들린다/);
  assert.equal(s.music.guardBy,'p1');
  assert(!R.supportsPianist(s.music,'p1'));
  assert.match(R.notes(s,'p1'),/내 불빛.*추는 계속/);
  s.music.steadyBy='stand';
  assert.match(press(2400),/건반이 떨리던 소리도 그쳤다/);
  assert(R.supportsPianist(s.music,'p1'));
});
test('the grip and the keys describe the same missing measures, then distinguish the guard from the player',()=>{
  const s=R.create('coop',1000);R.addPlayer(s,1000);
  s.day=2;s.science.sealed=true;s.book='p2';s.bookDrop=null;s.mystery.bookFound=true;
  const p=s.players.p1,other=s.players.p2;
  Object.assign(p,{floor:2,x:.6,z:5.4,yaw:0,pitch:0});
  const use=(id,t)=>R.step(s,id,null,'use',t).notice;
  use('p1',1100);
  s.music.pattern=['라','레','파'];
  const deadline=s.music.due;
  for(const [t,trace] of [[2200,/분필 가루/],[2400,/물에 번진/]]){
    assert.match(use('p1',t),trace);
    const k=W.spots.piano;
    Object.assign(other,{x:k.x,z:k.z,floor:2,yaw:k.yaw,pitch:0});
    aim(other,{x:k.targetX,y:k.targetY,z:k.targetZ});
    assert.match(R.step(s,'p2',null,'note:라',t+50).notice,trace);
    s.mystery.chalkNotes=s.music.pattern.slice(0,2);
  }
  s.mystery.mirrorNote=s.music.pattern[2];
  assert.match(use('p1',2600),/내 불빛.*짝의 건반/);
  assert.equal(s.music.guardBy,'p1');
  assert(!R.supportsPianist(s.music,'p1'));assert(R.supportsPianist(s.music,'p2'));
  assert.equal(s.music.progress,0);
  R.step(s,'p2',null,'note:라',2700);
  assert.equal(s.music.progress,1);
  assert.equal(s.music.due,deadline);
});
test('only the cursed spindle follows the beat, stopping for light, weight, silence and seal',()=>{
  const s=R.createMusicPractice(1000),k='musicDoor';
  assert.notEqual(angle(s,k,150,0),0);
  R.step(s,'p1',null,'use',2000);
  assert(angle(s,k,2255,0)>.8);
  assert.equal(angle(s,k,2810,0),0);
  assert.equal(angle(s,'musicRearDoor',3200,.49),0);
  assert.equal(angle(s,k,3200,.49),.49);
  for(const hold of [{guardBy:'p2'},{steadyBy:'stand'},{progress:3},{sealed:true}]){
    assert.equal(angle({...s,music:{...s.music,...hold}},k,3200,.49),0);
  }
  assert.equal(angle({...s,day:1},k,3200,.49),0);
});
