'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
function aim(s,id='p1',key='rollBook',pose={}){
  const spot=W.spots[key],{x,z,floor}={...spot,...pose};
  assert(W.canStand(floor,x,z,.23,s.washroom,s.tickAt,s.science));
  Object.assign(s.players[id],{x,z,floor},face({x,z},spot),pose);
}
const press=(s,id='p1',action='use')=>R.step(s,id,null,action,s.tickAt+50);
const view=(s,id='p1')=>M.view(s,id).mystery.roll;
function book(s){
  aim(s,'p1','book');press(s);assert.equal(s.book,'p1');
}
function secondNight(s){
  s.items.cloth=true;s.science.installed=true;s.science.stand=true;
  aim(s,'p1','mannequin');assert(press(s).teleport);assert.equal(s.day,2);
}

test('one lit inspection after finding the notebook records the surname and starts the pencil',()=>{
  const s=R.create('solo',1000),r=s.mystery.roll;
  aim(s);assert(!press(s).examined);assert.equal(r.registerAt,null);
  book(s);aim(s);R.tick(s,5000);
  assert.equal(r.registerAt,null);assert.equal(r.letters[0],'');
  s.players.p1.lamp=false;assert(!press(s).examined);
  assert.equal(r.registerAt,null);assert(!view(s).registerGlyph);
  s.lights.class1b=true;
  const result=press(s);
  assert.equal(result.examined,'rollBook');assert.equal(r.registerAt,s.tickAt);
  assert.deepEqual(r.letters,[r.pupil[0],'','']);
  assert.match(result.notice,/13번.*1-C.*번호 한 칸에 한 명/);
  const notes=R.journalPages(s,'p1');
  assert.match(notes.optional,/1-B 출석부.*빨간 연필.*두 번.*1-C/);
  assert.doesNotMatch(notes.current,/13번/);
  const practice=R.createMusicPractice(100);
  aim(practice);assert(!press(practice).examined);assert.equal(practice.mystery.roll.registerAt,null);
});

test('one team timestamp, but the physical surname is visible only at the lit register',()=>{
  const s=R.create('coop',1000);R.addPlayer(s,1000);book(s);
  const r=s.mystery.roll;
  aim(s,'p2');assert(!view(s,'p2').registerGlyph);
  assert.equal(press(s,'p2').examined,'rollBook');
  const at=s.tickAt,seq=s.lastEvent;
  assert.equal(view(s).registerAt,at);assert.equal(view(s,'p2').registerAt,at);
  assert.equal(view(s,'p2').registerGlyph,r.pupil[0]);
  assert(!view(s).registerGlyph);assert.equal(view(s).letters[0],r.pupil[0]);
  assert(!('registerGlyph' in r));
  aim(s);assert.equal(press(s).examined,'rollBook');
  assert.equal(r.registerAt,at);assert.equal(s.lastEvent,seq);
  // The partner may look at the register after the other two clues were found.
  aim(s,'p1','rollTag');press(s);press(s,'p1','tag:open');
  aim(s,'p1','rollTape');press(s);
  for(let i=0;i<3;i++)press(s,'p1','tape:back');
  press(s,'p1','tape:play');
  assert.deepEqual(view(s).letters,[...r.pupil]);
  const reader=view(s,'p2');
  assert.deepEqual(reader.letters,['■','■','■']);assert(!('pupil' in reader));
  assert.equal(reader.registerGlyph,r.pupil[0]);assert(!reader.tag.glyph);
  for(const pose of [{lamp:false},{trapped:true},{away:true},{yaw:0},{z:6.2},{z:8},{floor:2,z:6.2}]){
    const copy=structuredClone(s);aim(copy,'p2','rollBook',pose);
    const hidden=view(copy,'p2');
    assert(!('registerGlyph' in hidden),JSON.stringify(pose));
    assert.deepEqual(hidden.letters,['■','■','■']);
  }
  s.players.p2.lamp=false;s.lights.class1b=true;
  assert.equal(view(s,'p2').registerGlyph,r.pupil[0]);
});

test('reload and a new night preserve the original clock, even if the roll is read again',()=>{
  const s=R.create('solo',1000);book(s);aim(s);press(s);
  const at=s.tickAt;R.tick(s,at+750);
  const loaded=JSON.parse(JSON.stringify(s));
  assert.equal(loaded.tickAt-loaded.mystery.roll.registerAt,750);
  press(loaded);secondNight(loaded);aim(loaded);
  assert.equal(press(loaded).examined,'rollBook');assert.equal(loaded.mystery.roll.registerAt,at);
  for(const known of [true,false]){
    const old=structuredClone(loaded),r=old.mystery.roll;
    delete r.registerAt;if(!known)r.letters[0]='';
    assert.equal(press(old).examined,'rollBook');
    assert.equal(view(old).registerGlyph,r.pupil[0]);
    if(known)assert(r.registerAt==null);else assert.equal(r.registerAt,old.tickAt);
  }
});

test('the optional mirror answer changes the attendance mark without a second registration',()=>{
  const s=R.create('solo',1000);book(s);aim(s);press(s);
  const at=s.tickAt,r=s.mystery.roll;
  secondNight(s);s.music.sealed=true;r.letters=[...r.pupil];
  aim(s,'p1','rollMirror',{lamp:false});
  press(s,'p1','call:'+r.letters.slice().reverse().join(''));
  assert(r.released);const notes=R.journalPages(s,'p1');
  assert.equal(notes.optional,'');assert.match(notes.archive,/1-B 출석부.*×.*○/);
  aim(s,'p1','rollBook',{lamp:true});
  assert.match(press(s).notice,/출석/);assert.equal(r.registerAt,at);
  aim(s,'p1','exit');press(s);assert.equal(s.phase,'won');
  press(s,'p1','restart');assert.equal(s.mystery.roll.registerAt,null);
});
