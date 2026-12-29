'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../world.js'),M=require('../mystery.js'),R=require('../rules.js');
const {face}=require('./verify-school-ritual.cjs');

function aim(p,key='rollTag'){
  const t=W.spots[key];
  Object.assign(p,{floor:t.floor,x:t.x,z:t.z,lamp:true},face(t,t));
}
function setup(mode='solo'){
  const s=R.create(mode,1000);
  if(mode==='coop')R.addPlayer(s,s.tickAt);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  for(const p of Object.values(s.players))aim(p);
  return s;
}
const press=(s,action='use',id='p1')=>R.step(s,id,null,action,s.tickAt);
const view=(s,id='p1')=>M.view(s,id).mystery.roll;

test('the moving leather stays in the 2-A culling volume and the reflection waits for the turn',()=>{
  const t=W.nameTag;
  assert.equal(t.angle(true,0),0);assert.equal(t.angle(false,Infinity),0);
  assert(t.angle(true,Infinity)>2.9 && t.angle(true,Infinity)<Math.PI);
  for(let ms=0;ms<=t.duration;ms+=10){
    const angle=t.angle(true,ms);
    assert(Math.abs(angle-t.angle(false,t.duration-ms))<1e-6);
    assert(t.hinge[1]+.832+.155*Math.sin(angle)<1.08);
    assert(!t.watching(ms));
  }
  assert(t.watching(1700));assert(!t.watching(3000));assert(!t.watching(Infinity));
  assert(t.roster.length<=6,'reserve cells seven and eight for a crossed-out stamp and the reflection');
});

test('2-A inspection alone never answers the clue, even if the notebook and lamp are present',()=>{
  const s=setup(),r=s.mystery.roll,p=s.players.p1;
  press(s,'tag:open');
  s.mystery.bookFound=false;assert(!press(s).examined);
  s.mystery.bookFound=true;p.lamp=false;assert(!press(s).examined);
  assert(r.tag?.at==null);
  assert(!r.letters.some(Boolean));
  s.lights.class2a=true;
  assert.equal(press(s).examined,'rollTag');
  assert.equal(r.tag.at,s.tickAt);assert(!r.tag.open);
  assert(!M.recorded(s,'rollTag'));assert(!view(s).tag.glyph);
  for(const action of ['tag:','tag:flip','tag:OPEN','tag:open ','tag:open:13','tape:play'])press(s,action);
  assert(!r.tag.open);assert.equal(r.letters[1],'');
  assert(R.step(s,'p1',{...p,warp:-1},'tag:open',s.tickAt).teleport);
  assert(!r.tag.open);

  // Examining an item freezes solo time. No cooldown may block the first flip or a return flip.
  press(s,'tag:open');
  assert.deepEqual(r.tag,{open:true,at:s.tickAt});
  assert.deepEqual(r.letters,['',r.pupil[1],'']);
  assert.equal(view(s).tag.glyph,r.pupil[1]);
  press(s,'tag:close');
  assert.deepEqual(r.tag,{open:false,at:s.tickAt});
  assert(!view(s).tag.glyph);
  assert(M.recorded(s,'rollTag'));assert.equal(r.letters[1],r.pupil[1]);
});

test('both tag directions recheck reach, light, aim and play state at the time of input',()=>{
  const s=setup();
  press(s);
  for(const open of [false,true]){
    if(open)press(s,'tag:open');
    for(const block of [
      g=>g.mystery.bookFound=false,g=>g.practice=true,g=>g.players.p1.trapped=true,
      g=>g.players.p1.lamp=false,g=>g.players.p1.yaw+=Math.PI,g=>g.players.p1.floor=1,
      g=>{const p=g.players.p1;p.x-=3;Object.assign(p,face(p,W.spots.rollTag));},
      g=>aim(g.players.p1,'rollTape')
    ]){
      const g=structuredClone(s);block(g);
      R.tick(g,g.tickAt+150);
      press(g,open?'tag:close':'tag:open');
      assert.deepEqual(g.mystery.roll.tag,s.mystery.roll.tag);
      assert.deepEqual(g.mystery.roll.letters,s.mystery.roll.letters);
      assert(!view(g).tag?.glyph,'hidden glyph under '+block);
    }
  }
});

test('one shared tag responds once to simultaneous requests and the visible glyph stays local',()=>{
  const s=setup('coop'),r=s.mystery.roll,events=s.lastEvent;
  assert.equal(press(s,'use','p2').examined,'rollTag');
  R.tick(s,s.tickAt+100);
  press(s,'tag:open','p2');
  const opened={open:true,at:s.tickAt};
  R.tick(s,s.tickAt+125);
  press(s,'tag:open','p1');
  assert.deepEqual(r.tag,opened);
  for(const id of ['p1','p2']){
    const v=view(s,id);
    assert(!('pupil' in v));assert(v.tag.open);assert.equal(v.tag.at,opened.at);
    assert.equal(v.tag.glyph,r.pupil[1]);
    assert.equal(v.letters[1],id==='p1'?r.pupil[1]:'■');
  }
  assert(!('glyph' in r.tag));
  s.players.p2.lamp=false;
  assert(!view(s,'p2').tag.glyph);assert.equal(view(s).tag.glyph,r.pupil[1]);
  s.lights.class2a=true;assert.equal(view(s,'p2').tag.glyph,r.pupil[1]);
  aim(s.players.p2,'rollBook');
  assert(!view(s,'p2').tag.glyph);assert.equal(view(s,'p2').letters[1],'■');
  assert.equal(press(s).examined,'rollTag');assert.deepEqual(r.tag,opened);
  press(s,'tag:close');
  const closed={open:false,at:s.tickAt};
  R.tick(s,s.tickAt+100);press(s,'tag:close');
  assert.deepEqual(r.tag,closed);assert(!view(s).tag.glyph);
  press(s,'tag:open');
  assert.equal(s.lastEvent,events+1,'record the clue only once');
});

test('old saves retain earlier discoveries and the flap survives a save and the second-night warp',()=>{
  for(const found of [false,true]){
    const s=setup(),r=s.mystery.roll;
    delete r.tag;
    if(found)r.letters[1]=r.pupil[1];
    assert.equal(press(s).examined,'rollTag');
    assert.equal(r.letters[1],found?r.pupil[1]:'');
    press(s,'tag:open');
    const g=JSON.parse(JSON.stringify(s));
    assert.equal(view(g).tag.glyph,r.pupil[1]);
    aim(g.players.p1,'mannequin');
    g.science.stand=true;g.science.installed=true;g.items.cloth=true;
    press(g);
    assert.equal(g.day,2);assert(!view(g).tag.glyph);
    assert.deepEqual(g.mystery.roll.tag,r.tag);
    assert.equal(g.mystery.roll.letters[1],r.pupil[1]);
    aim(g.players.p1);
    assert.equal(view(g).tag.glyph,r.pupil[1]);
  }
});
