'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'), M=require('../mystery.js'), R=require('../rules.js');
const {route,mannequinRoute,face,collectEvidence,collectSecondNightEvidence,finishSeal}=require('./verify-school-ritual.cjs');

// Walk the same collision mesh used by the game, including both stair flights.
function go(s,id,key){
  const p=s.players[id],spot=W.spots[key];
  for(const waypoint of key==='mannequin'?mannequinRoute(s,id):route(p,spot,s.eastOpen)){
    if(s.bell && s.tickAt<s.bell.endAt)R.tick(s,s.bell.endAt);
    const input={...p,x:waypoint.x,z:waypoint.z,floor:waypoint.floor,yaw:spot.yaw};
    assert(!R.step(s,id,input,'',s.tickAt+80).teleport,'blocked on the way to '+key);
  }
  const target=key==='mannequin'?{...spot,targetX:s.science.x,targetZ:s.science.z}:spot;
  R.step(s,id,{...p,...face(p,target)},'',s.tickAt+20);
  assert.equal(R.context(s,id).target,key);
}
function act(s,id,action='use'){return R.step(s,id,null,action,s.tickAt+50);}
function use(s,id,key){go(s,id,key);return act(s,id);}
function aim(s,id,key){
  const spot=W.spots[key],p=s.players[id];
  Object.assign(p,{x:spot.x,z:spot.z,floor:spot.floor},face(spot,spot));
}
function hearThirteen(s,id){
  const r=s.mystery.roll;
  assert.equal(r.tape.track,16);assert.equal(r.letters[2],'');
  for(let i=0;i<3;i++)act(s,id,'tape:back');
  assert.equal(r.tape.track,13);assert.equal(r.letters[2],'');
  assert(act(s,id,'tape:play').notice.includes(r.pupil[2]));
  assert.equal(r.letters[2],r.pupil[2]);
}

test('13번 spans both nights, allows a normal exit, and only answers at the dark upstairs mirror',()=>{
  const s=R.create('solo',1000),p=s.players.p1,r=s.mystery.roll;
  const answer='call:'+Array.from(r.pupil).reverse().join('');
  use(s,p.id,'book');
  assert.equal(use(s,p.id,'rollBook').examined,'rollBook');
  assert.match(R.journalPages(s,p.id).optional,/1-C/);
  assert.doesNotMatch(R.journalPages(s,p.id).current,/13번/);
  assert.deepEqual(r.letters,[r.pupil[0],'','']);
  assert.match(R.notes(s,p.id),/1-C/);
  assert.equal(use(s,p.id,'rollTape').examined,'rollTape');
  hearThirteen(s,p.id);
  assert.deepEqual(r.letters,[r.pupil[0],'',r.pupil[2]]);
  assert.match(R.notes(s,p.id),/2-A/);
  collectEvidence(s,p.id,go,use,act,delta=>s.tickAt+=delta);
  use(s,p.id,'mannequin');
  assert.equal(R.context(s,p.id).kind,'fitting');
  act(s,p.id,'fit:'+R.pinMark(s));assert(s.science.installed);
  act(s,p.id);
  assert.equal(s.day,2);
  assert.equal(use(s,p.id,'rollTag').examined,'rollTag');
  assert.equal(r.letters[1],'');
  act(s,p.id,'tag:open');
  assert.equal(s.mystery.roll.letters.join(''),r.pupil);
  assert.match(R.notes(s,p.id),/거울/);
  go(s,p.id,'rollMirror');p.lamp=false;
  act(s,p.id,answer);
  assert(!r.released,'the piano has to fall silent first');
  p.lamp=true;
  collectSecondNightEvidence(s,p.id,use);
  use(s,p.id,'musicDoor');use(s,p.id,'metronome');go(s,p.id,'piano');
  for(const note of s.music.pattern)act(s,p.id,'note:'+note);
  act(s,p.id);finishSeal(s,action=>act(s,p.id,action));assert(s.music.sealed);
  const normal=structuredClone(s);
  use(normal,p.id,'exit');
  assert.equal(normal.phase,'won');assert(!normal.mystery.roll.released);

  p.lamp=false;
  act(s,p.id,answer);assert(!r.released,'the piano cannot accept the name');
  go(s,p.id,'rollMirror');
  p.lamp=true;act(s,p.id,answer);assert(!r.released);
  p.lamp=false;assert.equal(R.context(s,p.id).kind,'roll');
  act(s,p.id,'call:'+r.pupil);
  assert(!r.released && r.retryAt>s.tickAt);
  act(s,p.id,answer);assert(!r.released,'an immediate retry must wait');
  R.tick(s,r.retryAt);
  act(s,p.id,answer);
  assert(r.released);assert(R.journalPages(s,p.id).archive.includes(r.pupil));
  assert(!R.journalPages(s,p.id).optional);
  assert.notEqual(R.context(s,p.id).kind,'roll');
  use(s,p.id,'exit');assert.equal(s.phase,'won');
  act(s,p.id,'restart');assert.deepEqual(s.mystery.roll.letters,['','','']);
  assert(!s.mystery.roll.tag?.open && s.mystery.roll.tag?.at==null);
  assert(!s.mystery.roll.released);
});

test('the margin whispers one lead at a time, without seat numbers or the missing name',()=>{
  const s=R.create('coop',100);R.addPlayer(s,100);
  s.book='p1';s.mystery.bookFound=true;
  const r=s.mystery.roll;
  assert.equal(R.journalPages(s,'p1').optional,'');
  r.seen=true;
  function lead(pattern){
    const line=M.rollLead(r);
    assert.match(line,pattern);
    assert.doesNotMatch(line,/책상이 셋|가운데 책상|두 번째 자리|맨 앞줄|서쪽 끝|손전등을 끄/);
    assert(!line.includes(r.pupil));
    assert(R.journalPages(s,'p1').optional.endsWith('「'+line+'」'));
    assert(!R.journalPages(s,'p2').optional);
  }
  lead(/1-B.*창가.*출석부.*13번.*성/);
  r.letters[0]=r.pupil[0];
  lead(/1-C.*복도.*녹음기.*번호 한 칸에 한 명.*13번/);
  // The register detail already prints the track rule above its lead.
  assert.match(M.rollLead(r,false),/1-C.*녹음기.*13번/);
  assert.doesNotMatch(M.rollLead(r,false),/번호 한 칸/);
  r.letters[2]=r.pupil[2];
  lead(/2-A.*창가.*실내화 주머니.*붉은 끈.*명찰/);
  r.letters[1]=r.pupil[1];
  lead(/피아노.*수첩.*2층 음악실.*전신거울.*불빛.*명찰.*화살표.*이름/);
});

test('a missing piece leads to an actual desk in every discovery order',()=>{
  const ids=['rollBook','rollTag','rollTape'];
  for(const start of ids)for(const middle of ids.filter(k=>k!==start)){
    const s=R.create('solo',100);s.book='p1';s.mystery.bookFound=true;
    const r=s.mystery.roll,p=s.players.p1;
    for(const key of [start,middle]){
      aim(s,p.id,key);p.lamp=false;
      assert(!act(s,p.id).examined);
      p.lamp=true;
      assert.equal(act(s,p.id).examined,key);
      if(key==='rollTape')hearThirteen(s,p.id);
      if(key==='rollTag')act(s,p.id,'tag:open');
    }
    const last=ids.find(k=>k!==start && k!==middle);
    assert(M.rollLead(r).includes({rollTape:'1-C',rollTag:'2-A',rollBook:'1-B'}[last]));
    aim(s,p.id,last);act(s,p.id);
    if(last==='rollTape')hearThirteen(s,p.id);
    if(last==='rollTag')act(s,p.id,'tag:open');
    assert.match(M.rollLead(r),/전신거울/);
  }
});

test('out-of-order evidence requires the notebook and light, and only the holder receives collected letters',()=>{
  const s=R.create('coop',1);R.addPlayer(s,2);
  const partner=s.players.p2,roll=s.mystery.roll;
  aim(s,'p2','rollTag');act(s,'p2');assert(!roll.letters.some(Boolean));
  aim(s,'p1','book');act(s,'p1');
  partner.lamp=false;act(s,'p2');assert(!roll.letters.some(Boolean));
  s.lights.class2a=true;assert.equal(act(s,'p2').examined,'rollTag');
  assert(!roll.letters.some(Boolean));act(s,'p2','tag:open');
  assert.deepEqual(roll.letters,['',roll.pupil[1],'']);
  for(const id of ['p1','p2'])assert(!('pupil' in M.view(s,id).mystery.roll));
  assert.deepEqual(M.view(s,'p1').mystery.roll.letters,roll.letters);
  assert(!M.view(s,'p2').mystery.roll.letters.includes(roll.pupil[1]));
  s.day=2;s.science.sealed=true;s.music.sealed=true;
  aim(s,'p1','rollMirror');s.players.p1.lamp=false;
  act(s,'p1','call:'+Array.from(roll.pupil).reverse().join(''));
  assert(!roll.released,'guessing the name without all the evidence must fail');
  partner.lamp=true;aim(s,'p2','rollTape');act(s,'p2');hearThirteen(s,'p2');
  aim(s,'p2','rollBook');act(s,'p2');
  assert.equal(roll.letters.join(''),roll.pupil);
  aim(s,'p2','rollMirror');partner.lamp=false;
  const answer='call:'+roll.letters.slice().reverse().join('');
  act(s,'p2',answer);assert(!roll.released);
  // Pass the notebook in person so both snapshots must update at once.
  const reader=s.players.p1;
  Object.assign(reader,{x:partner.x+1,yaw:-Math.PI/2,pitch:0});
  act(s,'p1','give');assert.equal(s.book,'p2');
  assert.deepEqual(M.view(s,'p2').mystery.roll.letters,roll.letters);
  assert(!M.view(s,'p1').mystery.roll.letters.some(v=>v && roll.pupil.includes(v)));
  partner.yaw+=Math.PI;
  act(s,'p2',answer);assert(!roll.released,'must look at the glass when calling');
  partner.yaw-=Math.PI;
  act(s,'p2',answer);assert(roll.released);
});
