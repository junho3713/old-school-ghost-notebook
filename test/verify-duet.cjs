'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../rules.js'),W=require('../world.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');

function at(s,id,name){
  const t=W.spots[name],p=s.players[id];
  Object.assign(p,{x:t.x,z:t.z,floor:t.floor},face(t,t));
  assert.equal(R.context(s,id).target,name);
}
function act(s,id,action,pose=null){
  return R.step(s,id,pose,action,s.tickAt+30);
}
function pair(reader='p2',lamp=false){
  const s=R.create('coop',1000);
  R.addPlayer(s,1000);
  s.book=reader;s.bookDrop=null;s.day=2;s.science.sealed=true;
  const player=reader==='p1'?'p2':'p1';
  s.music.pattern=['시','레','파'];
  Object.assign(s.mystery,{bookFound:true,chalkNotes:s.music.pattern.slice(0,2),mirrorNote:s.music.pattern[2]});
  at(s,player,'musicDoor');act(s,player,'use');
  at(s,player,'piano');
  if(lamp){
    at(s,reader,'musicDoor');
    const p=s.players[reader],t=s.music.shadow;
    p.yaw=Math.atan2(t.x-p.x,t.z-p.z);p.pitch=0;
    R.tick(s,s.music.hushUntil+30);
    assert.equal(s.music.guardBy,reader);
  }else{
    at(s,reader,'metronome');act(s,reader,'use');
    assert.equal(s.music.steadyBy,reader);
  }
  return s;
}
const view=(s,id)=>R.duet(JSON.parse(JSON.stringify(M.view(s,id))),id);
test('either holder may send one discovered mark during silence, but a cue never plays a note',()=>{
  for(const [reader,player] of [['p1','p2'],['p2','p1']]){
    const s=pair(reader),m=s.music;
    for(const [index,note] of m.pattern.entries()){
      const ready={index,sent:false,asked:false};
      assert.deepEqual(view(s,reader),{...ready,role:'reader',note});
      assert.deepEqual(view(s,player),{...ready,role:'player',note:''});
      assert.equal(R.scoreLine(s,player),'');
      assert.deepEqual(M.view(s,player).music.pattern,[]);
      act(s,player,'cue:ask:'+index);
      assert.equal(view(s,reader).asked,true);
      assert.equal(view(s,player).note,'');
      act(s,reader,'cue:send:'+index);
      assert.deepEqual(m.cue,{reader,index,asked:false,sent:true});
      for(const action of ['cue:send:'+index,'cue:ask:'+index]){
        act(s,action.includes('send')?reader:player,action);
        assert.deepEqual(view(s,player),{...ready,role:'player',note,sent:true});
      }
      if(!index){
        assert.match(act(s,player,'note:'+note).notice,/첫 연주/);
        R.tick(s,m.hushUntil+30);
      }
      assert.equal(m.progress,index);
      act(s,player,'note:'+note);
      assert.equal(m.progress,index+1);
      assert.equal(m.cue,null);
      act(s,reader,'cue:send:'+index);
      assert.equal(m.cue,null);
    }
    assert.equal(view(s,reader),null);assert.equal(view(s,player),null);
  }
});
test('only the two current roles and the actual recovered bar can be signaled',()=>{
  const s=pair();
  for(const [id,action] of [['p1','cue:send:0'],['p2','cue:ask:0'],['p2','cue:send:1'],
      ['p2','cue:send:시'],['p2','cue:send:0:시'],['p1','cue:ask:00'],['p1','cue:ask:2']]){
    act(s,id,action);assert.equal(s.music.cue,null);
  }
  for(const change of [t=>t.mystery.mirrorNote='',t=>t.mystery.chalkNotes=[],t=>t.book=null,
    t=>t.book='p1',t=>t.music.startedAt=0,t=>t.music.sealed=true,t=>t.day=1,
    t=>t.players.p1.trapped=true,t=>t.players.p2.away=true,t=>t.phase='won']){
    const t=structuredClone(s);change(t);
    assert.equal(R.duet(t,'p1'),null);
    act(t,'p2','cue:send:0');assert.equal(t.music.cue,null);
  }
  const solo=R.createMusicPractice(1000);
  assert.equal(R.duet(solo,'p1'),null);
});
test('releasing the weight, turning away, disconnection or a reset cannot leave an old cue',()=>{
  const s=pair();
  act(s,'p2','cue:send:0');
  assert.equal(view(s,'p1').sent,true);
  act(s,'p2','use');assert.equal(s.music.cue,null);
  act(s,'p2','use');assert.equal(view(s,'p1').note,'');
  act(s,'p1','cue:ask:0');
  const p=s.players.p1;
  act(s,'p1','',{...p,yaw:p.yaw+Math.PI});
  assert.equal(s.music.cue,null);assert.equal(R.duet(s,'p1'),null);
  at(s,'p1','piano');
  for(const id of ['p1','p2']){
    const t=structuredClone(s);
    act(t,'p2','cue:send:0');assert(t.music.cue);
    t.players[id].away=true;R.tick(t,t.tickAt+30);
    assert.equal(t.music.cue,null);
  }
  act(s,'p2','cue:send:0');assert(s.music.cue);
  const timeout=structuredClone(s);
  R.tick(timeout,R.finalDeadline(timeout.music)+1);
  assert.equal(timeout.music.cue,null);
  R.tick(s,s.music.hushUntil+10);
  act(s,'p1','note:도');
  assert(s.players.p1.trapped);assert.equal(s.music.cue,null);
  s.phase='lost';act(s,'p1','restart');
  assert.equal(s.day,1);assert.equal(s.music.cue,null);
});
test('a notebook holder guarding the silhouette can point to the score only while the beam holds',()=>{
  const s=pair('p2',true);
  act(s,'p2','cue:send:0');assert.equal(view(s,'p1').note,'시');
  act(s,'p2','',{...s.players.p2,lamp:false});
  assert.equal(s.music.cue,null);assert.equal(view(s,'p1'),null);
  act(s,'p2','',{...s.players.p2,lamp:true});
  assert.equal(view(s,'p1').note,'');
});
