'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../rules.js'),W=require('../world.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
const act=(s,action)=>R.step(s,'p1',null,action,s.tickAt+30);
function aim(s,key){
  const t=W.spots[key];
  Object.assign(s.players.p1,{x:t.x,z:t.z,floor:t.floor},face(t,t));
}
function ready(code=0){
  const s=R.createMusicPractice(1000);
  s.music.sealCode=code;
  aim(s,'musicDoor');act(s,'use');
  aim(s,'metronome');act(s,'use');
  R.tick(s,s.music.hushUntil);
  aim(s,'piano');
  act(s,'seal:0:'+R.sealOrder(s)[0]);assert.equal(s.music.imprints,0);
  for(const n of s.music.pattern)act(s,'note:'+n);
  assert.equal(s.music.progress,3);
  return s;
}
test('six different diagrams require all three marks in order',()=>{
  const seen=new Set();
  for(let code=0;code<6;code++){
    const s=ready(code),order=R.sealOrder(s);
    assert.deepEqual([...order].sort(),[0,1,2]);seen.add(order.join(''));
    act(s,'use');assert(!s.music.sealed);
    for(const [i,mark] of order.entries()){
      act(s,'seal:'+i+':'+mark);
      assert.equal(s.music.imprints,i+1);assert.equal(s.music.sealed,i===2);
    }
    assert.equal(s.phase,'won');assert.equal(s.music.due,0);
  }
  assert.equal(seen.size,6);
});
test('smudges reset just the impressions, retries and stale presses leave the clock running',()=>{
  const s=ready(4),m=s.music,[a,b,c]=R.sealOrder(s),end=R.finalDeadline(m);
  const first='seal:0:'+a,second='seal:1:'+b;
  aim(s,'metronome');act(s,first);assert.equal(m.imprints,0);
  aim(s,'piano');act(s,first);
  const pressed={...m.lastStamp};
  for(const invalid of [first,'seal:1:9','seal:1:'+b+'x','seal:2:'+c])act(s,invalid);
  assert.deepEqual(m.lastStamp,pressed);assert.equal(m.imprints,1);
  act(s,'seal:1:'+c);assert.equal(m.imprints,0);assert.equal(m.lastStamp.ok,false);
  act(s,second);assert.equal(m.imprints,0);
  assert.equal(m.progress,3);assert.equal(R.finalDeadline(m),end);
  act(s,first);act(s,second);
  const expired=structuredClone(s);
  R.step(expired,'p1',null,'seal:2:'+c,end);
  assert(!expired.music.sealed);assert.equal(expired.music.imprints,0);
  assert.equal(expired.music.lastStamp,null);assert.equal(expired.music.sealCode,4);
  act(s,'seal:2:'+c);assert(m.sealed);
});
test('the printed symbols name each mark in actual play order without conflicting shortcut numbers',()=>{
  const source=require('node:fs').readFileSync(require.resolve('../seal-print.js'),'utf8');
  const draw=require('node:vm').runInNewContext(source+'\ndrawSealBack',{WORLD:W});
  for(const order of W.lid.orders){
    const labels=[];
    const ctx=new Proxy({fillText:s=>labels.push(s)},{get:(obj,k)=>obj[k]??(()=>{})});
    draw(ctx,order);
    assert.deepEqual(labels.filter(s=>W.lid.names.includes(s)),order.map(i=>W.lid.names[i]));
    assert(labels.includes('뚜껑에 남은 세 자국'));
    assert(!labels.some(s=>/봉인 순서|눌러라/.test(s)));
    assert(!labels.some(s=>/^[1-3]$/.test(s)));
  }
});
test('the diagram stays private and unusable until the two halves meet',()=>{
  const s=ready(5);
  s.practice=false;s.mode='coop';s.phase='waiting';R.addPlayer(s,s.tickAt);
  for(const [left,right] of [[false,false],[true,false],[false,true]]){
    Object.assign(s.mystery,{sealLeft:left,sealRight:right});
    for(const id of ['p1','p2'])assert.equal(M.view(s,id).music.sealCode,undefined);
    act(s,'seal:0:0');assert.equal(s.music.imprints,0);assert.equal(s.music.lastStamp,null);
  }
  s.mystery.sealLeft=true;
  const peer=M.view(s,'p2');
  assert.deepEqual(peer.music.pattern,[]);
  assert.deepEqual(R.sealOrder(peer),[0,1,2]);
});
test('older saves can finish with the first diagram and no previous stamp fields',()=>{
  const s=ready(5);
  delete s.music.sealCode;delete s.music.imprints;delete s.music.lastStamp;
  assert.deepEqual(R.sealOrder(s),W.lid.orders[0]);
  for(const [i,mark] of W.lid.orders[0].entries())act(s,'seal:'+i+':'+mark);
  assert(s.music.sealed);
});
test('each physical scrap opens for its finder, but only a joined seal reveals the reverse',()=>{
  for(const [first,last,dy] of [['sealLeft','sealRight',-2],['sealRight','sealLeft',2]]){
    const s=ready(3),deadline=R.finalDeadline(s.music);
    assert.equal(M.sealRecord(s),null);
    s.practice=false;
    assert.equal(M.sealRecord({...s,day:1}),null);
    Object.assign(s.mystery,{sealLeft:false,sealRight:false});
    assert.equal(M.sealRecord(s),null);
    aim(s,first);s.players.p1.lamp=false;
    assert(!act(s,'use').examined);assert.equal(M.sealRecord(s),null);
    s.players.p1.lamp=true;
    assert.equal(act(s,'use').examined,first);
    assert.equal(M.sealRecord(s).key,first);assert.deepEqual(M.evidence(s,'p1'),[M.sealRecord(s)]);
    assert(!act(s,'use').examined);
    act(s,'align:0:0:0');assert(M.missingSeal(s));
    aim(s,last);
    const pickup=act(s,'use');
    assert.equal(pickup.examined,'sealPair');assert.doesNotMatch(pickup.notice,/맞물렸다/);
    assert.deepEqual(s.mystery.sealFit,{dy,turned:true,revision:0});
    assert.equal(M.sealRecord(s).title,'찢긴 부적');
    assert.doesNotMatch(R.notes(s,'p1'),/인장이 이어졌다/);
    aim(s,'piano');
    assert.equal(R.context(s,'p1').kind,'use');
    act(s,'seal:0:'+R.sealOrder(s)[0]);assert.equal(s.music.imprints,0);
    assert.equal(M.view(s,'p1').music.sealCode,undefined);
    act(s,'align:0:0:1');
    const saved=JSON.parse(JSON.stringify(s));
    assert.deepEqual(saved.mystery.sealFit,{dy:0,turned:true,revision:1});
    assert.match(act(saved,'align:1:0:0').notice,/맞물렸다/);
    assert.equal(R.finalDeadline(saved.music),deadline);
    assert.equal(R.context(saved,'p1').kind,'seal');
    assert.equal(M.view(saved,'p1').music.sealCode,3);
    const record=M.sealRecord(saved);
    assert.equal(record.title,'맞댄 부적');assert.deepEqual(M.evidence(saved,'p1'),[record]);
    delete saved.mystery.sealFit;
    assert.deepEqual(M.sealRecord(saved),record);
    assert.equal(M.missingSeal(saved),'');
    for(const [i,mark] of R.sealOrder(saved).entries())act(saved,'seal:'+i+':'+mark);
    assert(saved.music.sealed);
  }
});
test('both partners can adjust the same sheet without stale moves, duplicate solves or a notebook leak',()=>{
  const s=ready(2);
  s.practice=false;s.mode='coop';s.phase='waiting';R.addPlayer(s,s.tickAt);
  const c=s.mystery,guest=s.players.p2;
  c.sealLeft=c.sealRight=false;
  const partner=action=>R.step(s,'p2',null,action,s.tickAt+30);
  for(const key of ['sealRight','sealLeft']){
    const q=W.spots[key];
    Object.assign(guest,{x:q.x,z:q.z,floor:q.floor},face(q,q));
    assert.equal(partner('use').examined,key==='sealRight'?key:'sealPair');
    assert.deepEqual(M.evidence(s,'p2'),[]);
    assert.deepEqual(M.sealRecord(M.view(s,'p2')),M.sealRecord(s));
  }
  const initial={...c.sealFit},before=s.lastEvent;
  for(const bad of ['1:0:0','0:4:0','0:-4:0','00:0:0','0:-0:0','0:1.5:0','0:0:2','0:0:0x','0:2:1']){
    partner('align:'+bad);assert.deepEqual(c.sealFit,initial);
  }
  for(const flag of ['trapped','away']){
    guest[flag]=true;partner('align:0:0:0');assert.deepEqual(c.sealFit,initial);guest[flag]=false;
  }
  partner('align:0:-3:0');act(s,'align:0:0:0');
  assert.deepEqual(c.sealFit,{dy:-3,turned:false,revision:1});
  assert.equal(s.lastEvent,before);
  for(const id of ['p1','p2'])assert.equal(M.view(s,id).music.sealCode,undefined);
  act(s,'align:1:3:0');partner('align:2:0:0');partner('align:2:0:0');act(s,'align:3:2:1');
  assert(!c.sealFit);assert.equal(s.lastEvent,before+1);
  assert.equal(M.view(s,'p2').music.sealCode,2);
  assert.deepEqual(M.evidence(s,'p2'),[]);
});
test('lid targets project onto the raised stamps and stay separate on small screens',()=>{
  for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1080,650],[2560,1080]]){
    const {camera:v,buttons}=W.lidView(w,h);
    assert(v.seal && !v.back && W.lidView(w,h,true).camera.back);
    assert.equal(buttons.length,3);
    const c=Math.cos(v.pitch),s=Math.sin(v.pitch);
    for(const [i,{x,y,size}] of buttons.entries()){
      const p=W.lid.at(W.lid.marks[i],.008+W.lid.top,W.lid.row);
      const ahead=v.x-p.x,dy=p.y-v.eyeHeight,scale=.74*h/(ahead*c+dy*s);
      assert(Math.abs(x-(w/2+(v.z-p.z)*scale))<1e-6);
      assert(Math.abs(y-(h/2-(dy*c-ahead*s)*scale))<1e-6);
      assert(size>=44 && Math.min(x,w-x,y,h-y)>size/2);
      if(i)assert(x-size/2>buttons[i-1].x+buttons[i-1].size/2);
    }
  }
});
