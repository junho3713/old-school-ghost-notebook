'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');

function pair(day=2){
  const s=R.create('coop',1000);
  R.addPlayer(s,1000);
  s.day=day;s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  if(day===2){
    s.science.sealed=true;
    s.music.pattern=['라','파','시'];
    s.mystery.chalkNotes=s.music.pattern.slice(0,2);
  }
  for(const n of [1,2]){
    const {floor,x,z}=W.spots['tap:'+n];
    Object.assign(s.players['p'+n],{floor,x,z,yaw:-Math.PI/2,pitch:.06});
  }
  return s;
}
const act=(s,id,action,pose=null)=>R.step(s,id,pose,action,s.tickAt+100);
function tap(s,n){
  const id='p'+n,p=s.players[id];
  p.pitch=-.62;
  assert.equal(R.context(s,id).target,'tap:'+n);
  act(s,id,'use');
  p.pitch=.06;
}

test('opposite basins share one five-zone wipe and one notebook discovery',()=>{
  const s=pair();
  tap(s,1);tap(s,2);
  const before=s.lastEvent;
  for(const id of ['p1','p2']){
    assert.equal(R.context(s,id).kind,'wipe');
    assert.match(act(s,id,'use').notice,/닦/);
    assert.equal(s.washroom.cleared,0);
  }
  for(const [id,zone] of [['p1',4],['p2',0],['p1',3],['p2',1]]){
    act(s,id,'wipe:'+zone);
    for(const player of ['p1','p2']){
      const view=M.view(s,player);
      assert.equal(view.washroom.cleared,s.washroom.cleared);
      assert.equal(view.mystery.visibleMirror,'');
      assert.equal(view.mystery.mirrorNote,'');
      assert.deepEqual(view.music.pattern,[]);
      assert.match(M.mirrorText(view),/□/);
    }
  }
  assert.equal(s.washroom.cleared,0b11011);
  assert.equal(s.washroom.printAt,null);
  assert.equal(s.lastEvent,before);
  assert.match(act(s,'p2','wipe:2').notice,/시/);
  assert.equal(s.washroom.cleared,31);
  const printed=s.tickAt;
  for(const id of ['p1','p2'])assert.equal(M.view(s,id).mystery.visibleMirror,'시');
  assert.deepEqual(M.view(s,'p1').music.pattern,s.music.pattern);
  assert.deepEqual(M.view(s,'p2').music.pattern,[]);
  assert.match(R.scoreLine(s,'p1'),/시$/);
  assert.equal(R.scoreLine(s,'p2'),'');
  act(s,'p1','wipe:2');
  assert.equal(s.washroom.printAt,printed);
  assert.equal(s.lastEvent,before+1);
});

test('a stale, remote, dark or misdirected input cannot clear glass',()=>{
  const s=pair(),p=s.players.p1;
  tap(s,1);
  const original={...p};
  const attempt=pose=>act(s,p.id,'wipe:3',{...original,...pose});
  assert.ok(attempt({warp:p.warp+1}).teleport);
  attempt({yaw:Math.PI/2});
  attempt({pitch:-.62});
  attempt({lamp:false});
  s.lights.restroom=true;attempt({});
  s.lights.restroom=false;
  Object.assign(p,W.spawn);
  act(s,p.id,'wipe:3');
  Object.assign(p,original);
  s.mystery.bookFound=false;act(s,p.id,'wipe:3');
  assert.equal(s.washroom.cleared,0);
  s.mystery.bookFound=true;attempt({});
  assert.equal(s.washroom.cleared,8);
});

test('duplicate zones and malformed indexes do not advance the mask',()=>{
  const s=pair();tap(s,2);
  act(s,'p2','wipe:1');
  for(const value of ['1','','-1','5','02','2.0',' 4','0extra','3\n']){
    act(s,'p1','wipe:'+value);
    assert.equal(s.washroom.cleared,2);
  }
  assert.equal(s.mystery.mirrorNote,'');
});

test('only closing the last tap resets the glass, never the recorded note',()=>{
  const s=pair();tap(s,1);tap(s,2);
  act(s,'p1','wipe:0');tap(s,1);
  assert.equal(s.washroom.cleared,1);
  act(s,'p1','wipe:1');
  assert.equal(s.washroom.cleared,3);
  tap(s,2);act(s,'p2','wipe:2');
  assert.equal(s.washroom.cleared,0);
  tap(s,2);
  for(const zone of [2,3,4])act(s,'p2','wipe:'+zone);
  assert.equal(s.mystery.mirrorNote,'');
  for(const zone of [0,1])act(s,'p1','wipe:'+zone);
  assert.equal(s.washroom.printAt,s.tickAt);
  tap(s,2);
  assert.equal(s.washroom.cleared,0);
  assert.equal(s.washroom.printAt,null);
  assert.equal(M.view(s,'p1').mystery.visibleMirror,'');
  assert.match(R.scoreLine(s,'p1'),/시$/);
  tap(s,1);
  assert.equal(R.context(s,'p1').kind,'use');
  assert.equal(M.view(s,'p1').mystery.visibleMirror,'시');
});

test('on day one a normal inspection still reveals the third stall',()=>{
  const s=pair(1);tap(s,1);
  assert.equal(R.context(s,'p1').kind,'use');
  act(s,'p1','wipe:0');
  assert.equal(s.washroom.cleared,0);
  assert.equal(s.mystery.mirrorRead,false);
  assert.match(act(s,'p1','use').notice,/03번 칸/);
  assert.ok(s.mystery.mirrorRead);
  assert.equal(s.mystery.mirrorNote,'');
});
