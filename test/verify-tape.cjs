'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../world.js'),M=require('../mystery.js'),R=require('../rules.js');
const {face}=require('./verify-school-ritual.cjs');

function aim(p,name='rollTape'){
  const t=W.spots[name];
  Object.assign(p,{floor:t.floor,x:t.x,z:t.z,lamp:true},face(t,t));
}
function setup(mode='solo'){
  const s=R.create(mode,1000);
  if(mode==='coop')R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  for(const p of Object.values(s.players))aim(p);
  return s;
}
// Solo inspection pauses the clock. All controls must work in the same tick.
function press(s,action='use',id='p1'){
  return R.step(s,id,null,action,s.tickAt);
}

test('1-B leads to the recorder and only playing track 13 supplies the final syllable',()=>{
  const s=setup(),p=s.players.p1,r=s.mystery.roll;
  assert.deepEqual(r.tape,{track:16,motion:'',at:null});
  aim(p,'rollBook');
  for(const text of [press(s).notice,M.rollLead(r),R.journalPages(s,p.id).optional]){
    assert.match(text,/1-C/);assert.match(text,/번호 한 칸에 한 명/);
  }
  aim(p);
  assert.equal(press(s).examined,'rollTape');
  assert.deepEqual(r.tape,{track:16,motion:'',at:s.tickAt});
  assert.match(press(s,'tape:next').notice,/16번/);
  assert.equal(r.tape.motion,'');
  for(let n=16;n>=10;n--){
    if(n<16)press(s,'tape:back');
    assert.equal(r.tape.track,n);
    if(n!==13)assert(press(s,'tape:play').notice.includes(n+'번'));
    assert(!M.recorded(s,'rollTape'));assert.equal(r.letters[2],'');
  }
  assert.match(press(s,'tape:back').notice,/10번/);
  assert.equal(r.tape.track,10);
  for(let n=11;n<=13;n++){
    press(s,'tape:next');
    assert.deepEqual(r.tape,{track:n,motion:'next',at:s.tickAt});
  }
  assert.equal(r.letters[2],'');
  const result=press(s,'tape:play');
  assert(!result.examined);assert(result.notice.includes(r.pupil[2]));
  assert.deepEqual(r.letters,[r.pupil[0],'',r.pupil[2]]);
  assert(M.recorded(s,'rollTape'));
  assert.match(M.rollLead(r),/2-A/);
  assert.match(R.journalPages(s,p.id).optional,/두 번.*「2-A」/);
});

test('the shared deck wheels, cap travel and the two desk scratches follow the tape clock',()=>{
  const fs=require('node:fs'),vm=require('node:vm');
  const pose=vm.runInNewContext(fs.readFileSync(require.resolve('../mystery-art.js'),'utf8')+'\ntapePose');
  const tape={track:13,motion:'back',at:100};
  assert.equal(pose(tape,100).display,14);
  assert.equal(pose(tape,480).display,13);
  assert.equal(pose(tape,230).button,0);
  assert.equal(pose(tape,230).press,1);
  assert.equal(pose(tape,540).press,0);
  assert.equal(pose({...tape,motion:'next'},100).display,12);
  tape.motion='play';
  assert.equal(pose(tape,350).button,1);
  const a=pose(tape,300),b=pose(tape,600);
  assert.ok(b.right-a.right>b.left-a.left&&b.left>a.left);
  for(const [ms,count] of [[0,0],[1509,0],[1510,1],[1939,1],[1940,2],[5100,2]]){
    const solo=pose(tape,100,ms),peer=pose(tape,100+ms);
    assert.deepEqual(solo,peer);
    assert.equal(solo.cuts,count);
    if(ms>=1500)assert(!solo.lamp&&!solo.press);
  }
  assert.equal(pose(undefined,100).display,16);
});

test('inspection and each control require the notebook discovery, light and a reachable focused desk',()=>{
  const s=setup(),r=s.mystery.roll,p=s.players.p1;
  for(const action of ['tape:play','tape:back','tape:next'])press(s,action);
  assert.deepEqual(r.tape,{track:16,motion:'',at:null});
  s.mystery.bookFound=false;assert(!press(s).examined);
  s.mystery.bookFound=true;p.lamp=false;assert(!press(s).examined);
  assert.equal(r.tape.at,null);
  s.lights.class1c=true;assert.equal(press(s).examined,'rollTape');
  assert.match(R.journalPages(s,'p1').optional,/번호 한 칸에 한 명/);
  for(let i=0;i<3;i++)press(s,'tape:back');
  const initial={...r.tape};
  R.tick(s,s.tickAt+500);
  for(const action of ['tape:','tape:play:13','tape:13','tape:rewind','tape:next '])press(s,action);
  assert.deepEqual(r.tape,initial);assert.equal(r.letters[2],'');
  for(const block of [
    g=>g.mystery.bookFound=false,g=>g.lights.class1c=false,g=>g.players.p1.trapped=true,
    g=>g.players.p1.yaw+=Math.PI,g=>g.players.p1.x-=3,g=>g.players.p1.floor=2,
    g=>aim(g.players.p1,'rollBook')
  ]){
    const g=structuredClone(s);block(g);
    assert.notEqual(press(g).examined,'rollTape');
    for(const action of ['tape:play','tape:back','tape:next'])press(g,action);
    assert.deepEqual(g.mystery.roll.tape,initial);assert.equal(g.mystery.roll.letters[2],'');
  }
  assert(R.step(s,'p1',{...p,warp:-1},'tape:play',s.tickAt).teleport);
  assert.equal(r.letters[2],'');
});

test('two players share one transport and only the reader gets the unmasked letter in snapshots',()=>{
  const s=setup('coop'),r=s.mystery.roll,before=s.lastEvent;
  assert.equal(press(s,'use','p2').examined,'rollTape');
  for(const id of ['p1','p2','p1']){
    R.tick(s,s.tickAt+150);press(s,'tape:back',id);
  }
  assert.equal(r.tape.track,13);
  assert.equal(s.lastEvent,before);
  R.tick(s,s.tickAt+200);
  assert(press(s,'tape:play','p2').notice.includes(r.pupil[2]));
  const answer={track:13,motion:'play',at:s.tickAt};
  for(const id of ['p1','p2']){
    const view=M.view(s,id).mystery.roll;
    assert.deepEqual(view.tape,answer);
    assert(!('pupil' in view));
    assert.equal(view.letters[2],id==='p1'?r.pupil[2]:'■');
  }
  assert.equal(s.lastEvent,before+1);
  R.tick(s,s.tickAt+300);
  assert.equal(press(s).examined,'rollTape');
  assert.deepEqual(r.tape,answer);
  press(s,'tape:play');assert.equal(s.lastEvent,before+1);
  press(s,'tape:next');press(s,'tape:play');
  assert.equal(r.letters[2],r.pupil[2]);
});

test('older saves keep recorded letters and a partially rewound tape survives a reload',()=>{
  for(const found of [false,true]){
    const s=setup(),r=s.mystery.roll;
    delete r.tape;
    if(found)r.letters[2]=r.pupil[2];
    assert.equal(M.recorded(s,'rollTape'),found);
    assert.equal(press(s).examined,'rollTape');
    assert.equal(r.letters[2],found?r.pupil[2]:'');
    press(s,'tape:back');
    const g=JSON.parse(JSON.stringify(s));
    assert.equal(press(g).examined,'rollTape');
    assert.deepEqual(g.mystery.roll.tape,{track:15,motion:'back',at:s.tickAt});
    press(g,'tape:back');press(g,'tape:back');press(g,'tape:play');
    assert.equal(g.mystery.roll.letters[2],r.pupil[2]);
  }
});
