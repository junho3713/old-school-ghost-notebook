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
