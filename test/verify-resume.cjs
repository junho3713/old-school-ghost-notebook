'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js'),MYSTERY=require('../mystery.js');
const slot='old-school-solo-v1';
const client=fs.readFileSync(path.join(__dirname,'../client.js'),'utf8');
const paMixerView=vm.runInNewContext(fs.readFileSync(require.resolve('../render.js'),'utf8')+'\npaMixerView',{WORLD});
function storage(state){
  const data=new Map();
  if(state)data.set(slot,JSON.stringify(state));
  return {getItem:key=>data.get(key)??null,setItem:(key,val)=>data.set(key,val),removeItem:key=>data.delete(key),
    read:()=>JSON.parse(data.get(slot)??'null')};
}
// Each VM represents a fresh browser tab with the same persistent storage.
function tab(localStorage,clock=performance,reduced=false){
  const nodes=new Map(),listeners=new Map(),noop=()=>{};
  let lastView;
  function el(id){
    if(!nodes.has(id))nodes.set(id,{textContent:'',focus:noop,setAttribute:noop,classList:{toggle:noop},
      style:{setProperty:noop},appendChild(node){node.parentNode=this;},getBoundingClientRect:()=>({top:500,bottom:68}),
      addEventListener:(k,f)=>listeners.set(id+'-'+k,f),querySelector:()=>el(id+'Child'),
      querySelectorAll:q=>q==='[data-line]'?[0,1,2,3].map(line=>Object.assign(el('circuit'+line),{dataset:{line}})):[]});
    return nodes.get(id);
  }
  const pads=['KeyW','KeyS','KeyA','KeyD','Sprint'].map(key=>({dataset:{key},classList:{toggle:noop}}));
  const document={getElementById:el,hidden:false,addEventListener:(k,f)=>listeners.set('doc-'+k,f),
    elementFromPoint:x=>({closest:()=>pads[x]}),querySelectorAll:q=>q==='[data-key]'?pads:[]};
  const sandbox=vm.createContext({WORLD,RULES,MYSTERY,localStorage,sessionStorage:storage(),document,
    location:{protocol:'file:',search:'?muted=1'},URLSearchParams,performance:clock,devicePixelRatio:1,innerWidth:960,innerHeight:600,
    window:{addEventListener:(k,f)=>listeners.set(k,f)},matchMedia:q=>({matches:reduced && q.includes('prefers-reduced-motion')}),
    createSchoolRenderer:()=>({draw(view){lastView=view;}}),requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop});
  const harness='globalThis.peek=()=>({game,soloClock,panel});globalThis.coop=()=>{game=RULES.create("coop");session={};};globalThis.studyView=closeUp;globalThis.captiveView=lockupCamera;globalThis.turn=look;';
  const glass='globalThis.glassView=glassCamera;globalThis.finishSweep=()=>advanceSweep(performance.now()+1500);'+
    'globalThis.hazard=(s,t,failed=0)=>{game=s;seat="p1";session=s.mode==="coop"?{}:null;netFail=failed;copyPose(own());bellHud(t);};';
  const team='globalThis.drawPeers=peers;globalThis.frame=drawFrame;globalThis.playPose=pose;globalThis.castAt=(id,t)=>{seat=id;copyPose(own());setPanel("");castHud(t);};';
  const duet='globalThis.visit=(s,id)=>{seat=id;game=s;soloClock=s.tickAt;copyPose(own());setPanel("");if(id==="p2")piano();hud(true);};';
  sandbox.paMixerView=paMixerView;
  vm.runInContext(fs.readFileSync(require.resolve('../slip-ink.js'),'utf8'),sandbox);
  vm.runInContext(fs.readFileSync(require.resolve('../rubbing.js'),'utf8'),sandbox);
  vm.runInContext(client.replace("  window.addEventListener('resize',sceneSize);",harness+glass+team+duet+"  window.addEventListener('resize',sceneSize);"),sandbox);
  return {el,click:id=>el(id).onclick(),hide:()=>listeners.get('pagehide')(),peek:sandbox.peek,coop:sandbox.coop,
    render(t){lastView=null;sandbox.frame(t);return lastView;},
    view:sandbox.studyView,captiveView:sandbox.captiveView,turn:sandbox.turn,peers:sandbox.drawPeers,
    frame:sandbox.frame,pose:sandbox.playPose,castAt:sandbox.castAt,visit:sandbox.visit,
    key:code=>listeners.get('doc-keydown')({code,key:code,target:{tagName:'BODY',dataset:{}},preventDefault:noop}),
    release:code=>listeners.get('doc-keyup')({code}),
    pads,pad:(action,key,pointerId=12)=>{
      const clientX=pads.findIndex(p=>p.dataset.key===key);
      const e={pointerId,button:0,buttons:1,clientX,clientY:0,preventDefault:noop};
      if(action==='pointerdown')pads[clientX].onpointerdown(e);
      else listeners.get(action)(e);
    },
    glass:sandbox.glassView,finishSweep:sandbox.finishSweep,hazard:sandbox.hazard,
    tap:(x,y,type='pointerup')=>{
      const e={pointerId:2,button:0,buttons:1,target:el('overlay'),clientX:x,clientY:y,preventDefault:noop};
      el('overlay').onpointerdown(e);listeners.get(type)({...e,type,buttons:0});
    },
    slide:(x,y,dy,type='pointerup')=>{
      const e={pointerId:7,button:0,buttons:1,target:el('overlay'),clientX:x,clientY:y,preventDefault:noop};
      el('overlay').onpointerdown(e);
      listeners.get('pointermove')({...e,clientY:y+dy});
      const view=sandbox.studyView();
      listeners.get(type)({...e,type,clientY:y+dy,buttons:0});
      return view;
    },
    drag:(dx,x=30,y=31)=>{
      const down={pointerId:1,button:0,buttons:1,target:el('overlay'),clientX:x,clientY:y,preventDefault:noop};
      el('overlay').onpointerdown(down);listeners.get('pointermove')({...down,clientX:x+dx});listeners.get('pointerup')(down);
    },
    claim:slip=>listeners.get('dialog-click')({target:{closest:()=>({dataset:{slip}})}}),
    examine:item=>listeners.get('dialog-click')({target:{closest:()=>({dataset:{item}})}}),
    choose:action=>listeners.get('dialog-click')({target:{closest:()=>({dataset:{do:action}})}})};
}
test('tilting the clock light uses local presentation time and never starts or records the real bell',()=>{
  const {face}=require('./verify-school-ritual.cjs'),spot=WORLD.spots.hallClock;
  const s=RULES.create('solo',1000);
  Object.assign(s.players.p1,{floor:1,x:spot.x,z:spot.z,lamp:true},face(spot,spot));
  for(const found of [false,true]){
    if(found){s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;}
    let now=2000;
    const b=tab(storage(s),{now:()=>now});
    b.click('continueSolo');b.click('use');
    const {game,panel,soloClock}=b.peek();
    assert.equal(panel,'inspect');assert.equal(game.mystery.clockRead,found);
    assert.equal(b.view().regulator.shift,0);
    const before=JSON.stringify(game);
    b.choose('tiltClock');
    for(const [elapsed,shift,marks] of [[1000,1,0],[2000,2,1],[3100,3,1],[3200,3,2],[10000,10,2],[30000,10,2]]){
      now=2000+elapsed;
      const view=b.view();
      assert.equal(view.regulator.shift,shift);assert.equal(view.regulator.marks,marks);
    }
    assert.match(b.el('clockLine').textContent,/열 칸/);
    assert.equal(b.peek().soloClock,soloClock);
    assert.equal(JSON.stringify(game),before);assert(!game.bell && !game.mystery.roll.trace);
    b.choose('tiltClock');assert.equal(b.view().regulator.marks,0);
    b.key('KeyE');assert.equal(b.peek().panel,'');
  }
});
test('the real cooperative bell remains legible while a partner is reading in a safe room',()=>{
  const b=tab(storage()),s=RULES.create('coop',1000);
  RULES.addPlayer(s,1000);s.mystery.keyTaken=true;
  Object.assign(s.players.p2,{floor:1,x:14,z:9.6});
  RULES.tick(s,1100);
  b.visit(s,'p1');b.click('bookBtn');assert.equal(b.peek().panel,'journal');
  b.hazard(s,1100);assert(!b.el('readingBell').hidden);
  assert.match(b.el('readingTime').textContent,/하교 종까지/);
  assert.match(b.el('readingCall').textContent,/복도로/);
  b.hazard(s,s.bell.ringAt);assert.match(b.el('readingTime').textContent,/10초/);
  b.hazard(s,s.bell.endAt);assert.match(b.el('readingCall').textContent,/멎었다/);
  b.hazard(s,s.bell.endAt+3000);assert(b.el('readingBell').hidden);
});
test('a frozen solo notebook never displays a live room alert',()=>{
  const b=tab(storage()),s=RULES.create('solo',1000);
  s.mystery.keyTaken=true;Object.assign(s.players.p1,{floor:1,x:14,z:9.6});
  RULES.tick(s,1100);
  b.visit(s,'p1');b.click('bookBtn');b.hazard(s,s.bell.ringAt);
  assert.equal(b.peek().panel,'journal');assert(b.el('readingBell').hidden);
});
test('a reader at risk in science sees the cast before the distant bell or a rescue request',()=>{
  const b=tab(storage()),s=RULES.create('coop',1000);
  RULES.addPlayer(s,1000);s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  Object.assign(s.players.p1,{floor:2,x:19.5,z:3.74,lamp:false});
  RULES.tick(s,1000);
  Object.assign(s.players.p2,{floor:1,x:14,z:9.6});
  s.mystery.keyTaken=true;
  RULES.tick(s,16300);RULES.tick(s,19900);
  assert.equal(s.science.pursuing,'p1');assert.equal(RULES.bellPhase(s),'ring');
  b.visit(s,'p1');b.click('bookBtn');b.hazard(s,19900);
  assert(!b.el('readingBell').hidden);assert.match(b.el('readingCall').textContent,/모형이 내 쪽/);
  assert.doesNotMatch(b.el('readingTime').textContent,/초/,'a pursuit can stall behind a table');
  const p=s.players.p2;
  RULES.step(s,p.id,{...p,x:p.x+.40},'',20020);
  assert(p.trapped);b.hazard(s,20020);assert.match(b.el('readingCall').textContent,/모형/);
  Object.assign(s.players.p1,{floor:1,x:14,z:9.6});RULES.tick(s,20150);b.hazard(s,20150);
  assert.match(b.el('readingCall').textContent,/움직이지/);
  RULES.tick(s,s.bell.endAt);b.hazard(s,s.tickAt);
  assert.match(b.el('readingTime').textContent,/사물함/);
  RULES.step(s,'p2',null,'knock',s.tickAt+400);b.hazard(s,s.tickAt);
  assert.match(b.el('readingCall').textContent,/신호/);
  p.away=true;b.hazard(s,s.tickAt+2000);assert.match(b.el('readingCall').textContent,/갇혀/);
  p.trapped=false;b.hazard(s,s.tickAt+4000);assert(b.el('readingBell').hidden);
});
test('mending during a duet tracks the actual final deadline and warns when the shadow crosses the threshold',()=>{
  const {face}=require('./verify-school-ritual.cjs');
  const b=tab(storage()),s=RULES.create('coop',1000),door=WORLD.spots.musicDoor;
  RULES.addPlayer(s,1000);s.day=2;s.book='p1';s.bookDrop=null;s.science.sealed=true;
  Object.assign(s.mystery,{bookFound:true,sealLeft:true,sealRight:true,sealFit:{turned:true,dy:1,revision:0}});
  Object.assign(s.players.p1,{floor:2,x:door.x,z:door.z},face(door,door));
  RULES.step(s,'p1',null,'use',1200);
  const m=s.music,end=RULES.finalDeadline(m);
  assert(end>m.due);b.visit(s,'p1');b.click('bookBtn');b.hazard(s,s.tickAt);
  b.examine('sealPair');assert(b.view().sealFit);b.hazard(s,s.tickAt);
  const time=b.el('readingTime'),call=b.el('readingCall');
  assert(!b.el('readingBell').hidden);assert.match(time.textContent,/4회 종료까지/);
  assert(!time.textContent.endsWith(' 0분 00초'));
  assert(!b.el('paperStatus').textContent.includes('0분 00초'));
  b.hazard(s,s.tickAt,1);assert.match(time.textContent,/연결 지연/);
  b.hazard(s,s.tickAt);assert.match(time.textContent,/4회 종료까지/);
  RULES.tick(s,m.due+40);assert.equal(m.round,2);assert.equal(RULES.finalDeadline(m),end);
  m.shadow.progress=.85;b.hazard(s,s.tickAt);assert.match(call.textContent,/문턱/);
  m.guardBy='p2';b.hazard(s,s.tickAt);assert.match(call.textContent,/비추고/);
  m.guardBy=null;m.steadyBy='p2';b.hazard(s,s.tickAt);assert.match(call.textContent,/추를/);
  m.steadyBy=null;m.progress=3;m.imprints=1;
  RULES.tick(s,end-12500);b.hazard(s,s.tickAt);
  assert.match(time.textContent,/0분 13초/);assert.match(call.textContent,/인장 1\/3/);
  m.sealed=true;b.hazard(s,s.tickAt);assert(b.el('readingBell').hidden);
});
test('two muted screens exchange just the current mark by button, keyboard and open journal',()=>{
  const {face}=require('./verify-school-ritual.cjs');
  const reader=tab(storage()),pianist=tab(storage());
  const s=RULES.create('coop',1000);RULES.addPlayer(s,1000);
  s.day=2;s.book='p1';s.bookDrop=null;s.science.sealed=true;
  s.music.pattern=['레','파','시'];
  Object.assign(s.mystery,{bookFound:true,chalkNotes:['레','파'],mirrorNote:'시'});
  function stand(id,spot){
    const q=WORLD.spots[spot];Object.assign(s.players[id],{x:q.x,z:q.z,floor:2},face(q,q));
  }
  stand('p2','musicDoor');RULES.step(s,'p2',null,'use',1200);
  stand('p1','metronome');stand('p2','piano');RULES.step(s,'p1',null,'use',1400);
  RULES.tick(s,s.music.hushUntil+30);
  pianist.visit(s,'p2');assert(pianist.el('fold').hidden);
  assert.match(pianist.el('keyCue').innerHTML,/묻기/);
  pianist.key('KeyQ');assert(s.music.cue.asked);
  reader.visit(s,'p1');assert.match(reader.el('handCue').innerHTML,/동료가 묻는다/);
  reader.click('handCue');assert(s.music.cue.sent);
  pianist.visit(s,'p2');assert.match(pianist.el('keyCue').innerHTML,/>레</);
  assert.doesNotMatch(pianist.el('keyCue').innerHTML,/>파<|>시</);
  RULES.step(s,'p2',null,'note:레',s.tickAt+100);
  pianist.visit(s,'p2');pianist.choose('cue');
  reader.visit(s,'p1');reader.click('bookBtn');assert.match(reader.el('pageCue').innerHTML,/>파</);
  reader.key('KeyQ');pianist.visit(s,'p2');
  assert.match(pianist.el('keyCue').innerHTML,/>파</);assert.equal(s.music.progress,1);
  RULES.step(s,'p1',null,'use',s.tickAt+100);
  pianist.visit(s,'p2');assert(pianist.el('keyCue').hidden);
  assert.equal(s.music.cue,null);
});
test('look up or down from the keyboard, level the view and switch field notes without advancing solo time',()=>{
  const s=RULES.create('solo',1000);s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  const b=tab(storage(s));b.click('continueSolo');b.frame(1000);
  b.key('Home');b.key('KeyK');b.frame(1100);b.release('KeyK');assert(b.pose().pitch<-.1);
  b.key('Home');assert.equal(b.pose().pitch,0);
  b.key('KeyI');b.frame(1200);b.release('KeyI');assert(b.pose().pitch>.1);
  const clock=b.peek().soloClock;
  b.key('KeyN');b.choose('reflect');b.choose('reflectMore');
  const question=b.el('question').textContent,detail=b.el('thoughtDetail').textContent;
  assert(question && detail);b.el('dialog').scrollTop=189;b.el('extraCase').open=true;
  b.key('KeyM');b.frame(1360);
  assert.equal(b.peek().panel,'map');b.frame(4450);
  b.choose('fieldNotes');b.frame(4550);
  assert.equal(b.peek().panel,'journal');
  assert.equal(b.el('dialog').scrollTop,189);assert.equal(b.el('extraCase').open,true);
  assert.equal(b.el('question').textContent,question);assert.equal(b.el('thoughtDetail').textContent,detail);
  b.choose('fieldMap');b.frame(4560);
  b.peek().game.mystery.deskRead=true;
  b.key('KeyN');b.frame(4700);
  assert(b.el('question').hidden && b.el('thoughtDetail').hidden);
  b.key('KeyN');b.frame(4800);
  assert.equal(b.peek().panel,'');assert.equal(b.peek().soloClock,clock);
  b.frame(4850);assert.equal(b.peek().soloClock,clock+50);
});
test('a final step before the bell is safe at 10, 30, 60 and 144 fps, a step during the ring is not',()=>{
  for(const fps of [10,30,60,144])for(const stop of [3555,3860]){
    const s=RULES.create('solo',1000);
    s.book='p1';s.bookDrop=null;Object.assign(s.mystery,{bookFound:true,keyTaken:true});
    Object.assign(s.players.p1,{x:16,z:9.1,yaw:Math.PI/2});
    const b=tab(storage(s));b.click('continueSolo');b.frame(1000);b.key('KeyW');
    const dt=1000/fps;
    for(let i=1;i*dt<4200;i++){
      if(i*dt>=stop)b.release('KeyW');
      b.frame(1000+i*dt);
    }
    const {game}=b.peek();
    assert.equal(game.players.p1.trapped,stop>3600,'at '+fps+' fps with release after '+stop+' ms');
  }
});
test('a continuous touch can walk, run and strafe, then stop on leaving the controls or cancelling',()=>{
  const s=RULES.create('solo',1000);
  Object.assign(s.players.p1,{x:15,z:9.1,yaw:Math.PI/2});
  const b=tab(storage(s));b.click('continueSolo');b.frame(1000);
  b.pad('pointerdown','KeyW');b.frame(1100);assert(Math.abs(b.pose().x-15.275)<.001);
  b.pad('pointermove','Sprint');b.frame(1200);assert(Math.abs(b.pose().x-15.705)<.001);
  b.pad('pointermove','KeyD');b.frame(1300);assert(Math.abs(b.pose().z-9.375)<.001);
  b.pad('pointermove',null);b.frame(1400);assert(Math.abs(b.pose().z-9.375)<.001);
  b.pad('pointermove','KeyA');b.frame(1500);assert(Math.abs(b.pose().z-9.1)<.001);
  b.pad('pointercancel');b.frame(1600);assert(Math.abs(b.pose().z-9.1)<.001);
});
test('a thumb can slide off the pad, stop and return directly to sprint even if capture fails',()=>{
  const s=RULES.create('solo',1000);
  Object.assign(s.players.p1,{x:15,z:9.1,yaw:Math.PI/2});
  const b=tab(storage(s));b.click('continueSolo');b.frame(1000);
  let visible=false;
  b.el('hud').classList.toggle=(name,on)=>{if(name==='padHeld')visible=on;};
  b.pads.find(p=>p.dataset.key==='KeyW').setPointerCapture=()=>{throw Error('inactive pointer');};
  b.pad('pointerdown','KeyW');b.pad('pointermove',null);b.frame(1100);
  assert.equal(b.pose().x,15);
  assert.equal(visible,true);
  b.pad('pointermove','Sprint');b.frame(1200);
  assert(Math.abs(b.pose().x-15.43)<.001);
  b.pad('pointerdown','KeyA',42);b.pad('pointercancel',null,42);
  assert.equal(visible,true,'another finger releasing must not cancel the runner');
  b.pad('lostpointercapture');b.pad('pointermove','Sprint');b.frame(1300);
  assert(Math.abs(b.pose().x-15.43)<.001);assert.equal(visible,false);
  b.pad('pointerdown','KeyW');b.pad('pointermove',null);b.click('mapBtn');
  assert.equal(visible,false,'opening a panel ends a gesture even outside the keys');
});
test('a trapped player can look around on the pad without revealing sprint',()=>{
  const s=RULES.create('solo',1000);
  s.players.p1.trapped=true;
  const b=tab(storage());b.visit(s,'p1');b.frame(1000);
  const before=b.pose();
  let visible;
  b.el('hud').classList.toggle=(name,on)=>{if(name==='padHeld')visible=on;};
  b.pad('pointerdown','KeyW');b.frame(1050);assert.equal(visible,false);b.pad('pointerup');
  const after=b.pose();
  assert(after.pitch>before.pitch);
  assert.deepEqual([after.x,after.z],[before.x,before.z]);
});
test('the physical PA view resumes with the same switches and keeps the protection after closing the panel',()=>{
  const s=RULES.create('solo',1000),p=s.players.p1,t=WORLD.spots.paMixer;
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;s.day=2;s.science.sealed=true;
  s.music.pattern=RULES.pitches.slice(0,3);
  s.mystery.pa={mask:9,previous:9,at:800,last:-1,revision:0,usedAt:null};
  Object.assign(p,{floor:t.floor,x:t.x,z:t.z,yaw:t.yaw,pitch:Math.atan2(t.targetY-1.59,Math.hypot(t.targetX-t.x,t.targetZ-t.z))});
  const disk=storage(s),b=tab(disk);
  b.click('continueSolo');b.click('use');assert.equal(b.peek().panel,'inspect');
  assert.match(b.el('paStatus').textContent,/1 · 4/);
  b.key('Digit2');b.frame(1400);b.hide();
  assert.equal(disk.read().mystery.pa.mask,14);
  const resumed=tab(disk);resumed.click('continueSolo');resumed.click('use');resumed.key('Numpad3');
  assert.match(resumed.el('paStatus').textContent,/차단됨/);
  resumed.key('Digit1');resumed.key('KeyE');
  assert.equal(resumed.peek().panel,'');assert.equal(resumed.peek().game.mystery.pa.revision,2);
  assert.equal(disk.read().mystery.pa.mask,0);
});
test('a second of walking at 10 fps covers normal distance and one long stall cannot skip the hall',()=>{
  const s=RULES.create('solo',1000);
  Object.assign(s.players.p1,{x:15,z:9.1,yaw:Math.PI/2});
  const b=tab(storage(s));
  b.click('continueSolo');b.frame(1000);b.key('KeyW');
  for(let t=1100;t<=2000;t+=100)b.frame(t);
  assert(Math.abs(b.pose().x-17.75)<.001);
  b.frame(4000);assert(Math.abs(b.pose().x-18.025)<.001);
});
test('muted solo play restores the moving cast and warns before the last chance to aim',()=>{
  const s=RULES.create('solo',1000),p=s.players.p1,m=s.science;
  Object.assign(p,{floor:2,x:26.6,z:5.82,lamp:false,pitch:0});
  for(let t=1000;t<=21500;t+=100)RULES.tick(s,t);
  p.yaw=Math.atan2(m.x-p.x,m.z-p.z);
  const file=storage(s),b=tab(file);
  b.click('continueSolo');
  assert.equal(b.el('castCue').hidden,false);
  assert.match(b.el('castSound').textContent,/손전등/);
  b.key('KeyF');b.frame(1000);b.frame(1200);
  assert(b.peek().game.science.watched);
  assert.match(b.el('castSound').textContent,/멎었다/);
  b.hide();
  const saved=file.read();
  assert.equal(saved.science.yaw,m.yaw);assert.equal(saved.science.gaze,m.gaze);
  // The original position is clear now; it is also a valid save point.
  const spot=WORLD.spots.mannequin;
  Object.assign(saved.players.p1,{x:spot.targetX,z:spot.targetZ});
  const reloaded=tab(storage(saved));
  reloaded.click('continueSolo');
  assert.equal(reloaded.peek().game.players.p1.x,spot.targetX);
  assert.equal(reloaded.peek().game.science.x,m.x);
});
test('the same attack warns its target and asks the nearby partner to cover them',()=>{
  const b=tab(storage());b.coop();
  const s=b.peek().game;RULES.addPlayer(s,1000);
  for(const p of Object.values(s.players))Object.assign(p,{floor:2,x:19.5,z:p.id==='p1'?3.74:5.85,lamp:false,yaw:0});
  RULES.tick(s,1000);RULES.tick(s,21900);
  b.castAt('p1',21900);assert.match(b.el('castSound').textContent,/등 뒤/);
  b.castAt('p2',21900);assert.match(b.el('castSound').textContent,/동료/);
  Object.assign(s.players.p2,{x:19.65,z:9});
  b.castAt('p2',21900);assert(b.el('castCue').hidden);
});
test('a partner can angle the torch, put it away and return without trailing their old pose',()=>{
  const b=tab(storage());b.coop();
  const s=b.peek().game;RULES.addPlayer(s,300);
  const p=s.players.p2;
  p.pitch=.12;p.yaw=Math.PI-.03;
  assert.equal(b.peers(.016)[0].pitch,.12);
  p.pitch=-1.16;p.yaw=-Math.PI+.03;
  const v=b.peers(.02)[0];
  assert(v.pitch<.12 && v.pitch> -1.16);
  assert(Math.abs(v.yaw-Math.PI)<.03);
  for(let i=0;i<35;i++)b.peers(.02);
  assert(Math.abs(v.pitch-p.pitch)<.001);
  p.fitting=true;assert(b.peers(.016)[0].fitting);
  p.fitting=false;p.lamp=false;assert(!b.peers(.016)[0].lamp);
  p.lamp=true;p.pitch=.5;assert.equal(b.peers(.016)[0].pitch,.5);
  for(const flag of ['away','trapped']){
    p[flag]=true;assert.equal(b.peers(.016).length,0);
    p[flag]=false;p.x+=1;assert.equal(b.peers(.016)[0].x,p.x);
  }
  p.floor=2;p.x=18;assert.equal(b.peers(.016)[0].x,18);
  p.warp++;p.z=.6;assert.equal(b.peers(.016)[0].z,.6);
});
function firstGlass(basin=1){
  const s=RULES.create('solo',1000),{floor,x,z}=WORLD.spots['tap:'+basin];
  Object.assign(s.players.p1,{floor,x,z,yaw:-Math.PI/2,pitch:.06,lamp:true});
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;s.washroom.taps[basin-1]=true;
  return s;
}
test('the first reading at either basin frames its own mirror and can be dismissed immediately without wiping',()=>{
  for(const basin of [1,2]){
    const b=tab(storage(firstGlass(basin)));b.click('continueSolo');
    const pose=b.pose(),mid=WORLD.washroom.mirror.z;
    b.key('KeyE');
    const {game,panel}=b.peek(),m=game.mystery;
    assert.equal(panel,'glass');assert(m.mirrorRead);
    assert.equal(m.mirrorKnockAt,game.tickAt);
    assert.match(b.el('modalTitle').textContent,/03번 칸/);
    assert.equal(b.glass().z>mid,pose.z>mid);
    assert.deepEqual(b.glass().glassPose,pose);
    b.drag(690,135,260);
    assert.equal(b.peek().panel,'glass');
    assert.equal(game.washroom.cleared,0);assert.equal(game.washroom.printAt,null);
    assert.equal(m.mirrorNote,'');assert.equal(m.knocks,0);assert(!m.keyRevealed);
    if(basin===1)b.key('KeyE');else b.choose('sweepGlass');
    assert.equal(b.peek().panel,'');assert.deepEqual(b.pose(),pose);
    b.key('KeyE');assert.equal(b.peek().panel,'');assert.match(b.el('toast').textContent,/03번 칸/);
  }
});
test('the muted first-night mirror changes its caption on the game clock and reading a save does not restart the cue',()=>{
  const disk=storage(firstGlass()),b=tab(disk);
  b.click('continueSolo');b.click('use');
  const start=b.peek().game.mystery.mirrorKnockAt;
  const line=()=>b.el('glassLine').textContent;
  b.frame(1000);const before=line();assert(before);
  b.frame(2070);const first=line();assert(first);assert.notEqual(first,before);
  b.frame(5480);assert(line());assert.notEqual(line(),first);
  b.hide();const saved=disk.read();
  assert.equal(saved.mystery.mirrorKnockAt,start);assert(saved.mystery.mirrorRead);
  assert.equal(MYSTERY.mirrorBeat(saved).replies,2);
  const a=tab(disk);a.click('continueSolo');a.click('use');
  assert.equal(a.peek().panel,'');assert.match(a.el('toast').textContent,/03번 칸/);
  assert.equal(a.peek().game.mystery.mirrorKnockAt,start);
});
test('the pencil copy can be paused, scrubbed and recalled across the map without touching the actual stall',()=>{
  const s=firstGlass();
  Object.assign(s.mystery,{mirrorRead:true,glassReplies:true});
  let t=1000;
  const b=tab(storage(s),{now:()=>t});
  b.click('continueSolo');b.key('KeyN');
  const before=JSON.stringify(b.peek().game),start=b.peek().soloClock;
  const paper=b.el('glassMemo'),seek=b.el('glassSeek'),line=b.el('glassCaption');
  assert(!paper.hidden);assert.match(paper.innerHTML,/거울에 남은 손자국/);
  paper.open=true;paper.ontoggle();
  b.frame(t+=950);assert.equal(line.textContent,'똑.');
  b.frame(t+=700);assert.equal(line.textContent,'똑, 똑.');
  b.choose('playGlass');b.frame(t+=5500);assert.equal(line.textContent,'똑, 똑.');
  seek.oninput({target:{value:'3800'}});assert.match(line.textContent,/작은 손/);
  b.key('KeyM');assert.equal(b.peek().panel,'map');assert.equal(paper.innerHTML,'');
  b.key('KeyN');assert.equal(paper.open,true);assert.equal(seek.value,'3800');
  b.choose('playGlass');b.frame(t+=1400);
  assert.match(line.textContent,/대답이 왔다/);assert.equal(seek.value,'5000');
  assert.equal(b.el('playGlass').textContent,'다시 보기');
  b.choose('playGlass');assert.equal(seek.value,'0');
  assert.equal(b.peek().soloClock,start);assert.equal(JSON.stringify(b.peek().game),before);
  b.peek().game.book='p2';b.frame(t+=50);assert(paper.hidden);assert.equal(paper.innerHTML,'');
});
test('an archived drawing opens at its final still with reduced motion and does not resume on its own',()=>{
  const s=firstGlass();
  Object.assign(s.mystery,{mirrorRead:true,glassReplies:true,keyRevealed:true,keyTaken:true});
  const b=tab(storage(s),{now:()=>1000},true);b.click('continueSolo');b.key('KeyN');
  const paper=b.el('glassMemo'),past=b.el('past');
  assert.equal(paper.parentNode,past);assert(!past.hidden);
  past.open=paper.open=true;paper.ontoggle();
  assert.equal(b.el('glassSeek').value,'5000');assert.match(b.el('glassCaption').textContent,/대답이 왔다/);
  b.choose('playGlass');b.frame(2000);
  assert.equal(b.el('glassCaption').textContent,'똑.');
  past.open=false;b.frame(3000);assert.equal(b.el('playGlass').textContent,'이어 보기');
  past.open=true;b.frame(6000);assert.equal(b.el('glassSeek').value,'1000');
});
test('the first-night mirror stays at the basin without running water, torch, notebook or darkness',()=>{
  for(const change of [
    s=>s.washroom.taps[0]=false,s=>s.players.p1.lamp=false,s=>s.lights.restroom=true,
    s=>{s.mystery.bookFound=false;s.book=null;s.bookDrop={...WORLD.spots.book};}
  ]){
    const s=firstGlass();change(s);
    const b=tab(storage(s));b.click('continueSolo');assert(b.peek().game);b.click('use');
    assert.equal(b.peek().panel,'');assert(!b.peek().game.mystery.mirrorRead);
    assert.equal(b.peek().game.mystery.mirrorKnockAt,null);
  }
});
test('fast swipes and the keyboard sleeve finish the same mirror without moving the player',()=>{
  for(const input of ['key','drag','button']){
    const s=RULES.create('solo',1000);
    const z=input==='key'?4.62:3.1;
    Object.assign(s.players.p1,{floor:1,x:1.23,z,yaw:-Math.PI/2,pitch:.06,lamp:true});
    s.day=2;s.science.sealed=true;s.music.pattern=['도','미','라'];s.book='p1';s.bookDrop=null;
    s.mystery.bookFound=true;s.washroom.taps[0]=true;
    const disk=storage(s),b=tab(disk);
    b.click('continueSolo');b.click('use');assert.equal(b.peek().panel,'glass');
    assert.equal(b.glass().z>3.76,z>3.76);assert.equal(b.glass().glassPose.z,z);
    b.drag(690);assert.equal(b.peek().game.washroom.cleared,0);
    b.drag(345,135,260);assert.equal(b.peek().game.washroom.cleared,7);
    assert.equal(b.peek().game.mystery.mirrorNote,'');
    b.key('Escape');b.hide();
    const a=tab(disk);a.click('continueSolo');a.click('use');
    assert.equal(a.peek().game.washroom.cleared,7);
    if(input==='drag')a.drag(-690,825,260);
    else {
      if(input==='key')a.key('KeyE');else a.choose('sweepGlass');
      assert.equal(a.peek().game.mystery.mirrorNote,'');a.finishSweep();
    }
    assert.equal(a.peek().game.mystery.mirrorNote,'라');
    assert.match(a.el('modalTitle').textContent,/라/);
    a.key('KeyE');assert.equal(a.peek().panel,'');
    assert.equal(a.peek().game.players.p1.z,z);
    a.click('use');assert.equal(a.peek().panel,'');assert.match(a.el('toast').textContent,/라/);
  }
});
function atWestMirror(){
  const s=RULES.createMusicPractice(5000),t=WORLD.spots.rollMirror,p=s.players.p1;
  s.practice=false;s.music.sealed=true;
  s.mystery.roll.letters=[...s.mystery.roll.pupil];
  // Enter a little off-centre so a fixed inspection camera cannot silently
  // substitute its own coordinates for the player's position in the save.
  Object.assign(p,{x:t.x+.085,z:t.z-.115,lamp:false});
  const dx=t.targetX-p.x,dz=t.targetZ-p.z;
  p.yaw=Math.atan2(dx,dz);p.pitch=Math.atan2(t.targetY-1.59,Math.hypot(dx,dz));
  assert.equal(RULES.context(s,p.id).kind,'roll');
  return s;
}
test('the mirror sees current movement, gaze and torch between solo simulation updates',()=>{
  const b=tab(storage(firstGlass()));
  assert.equal(b.render(0).playerPose,null);
  b.click('continueSolo');
  const start=b.render(1000).playerPose;
  b.turn(9,14,.01);b.click('lightBtn');b.key('KeyD');
  const moved=b.render(1020).playerPose;
  assert.deepEqual({...moved},{...b.pose(),id:'p1'});
  assert.notEqual(moved.z,start.z);assert.notEqual(moved.yaw,start.yaw);
  assert.notEqual(moved.pitch,start.pitch);assert(!moved.lamp);assert(start.lamp);
  assert.equal(b.peek().game.players.p1.z,start.z);
});
test('both basin close-ups and the west mirror re-aim only the reflected figure, keeping its feet planted',()=>{
  for(const s of [firstGlass(1),firstGlass(2),atWestMirror()]){
    const b=tab(storage(s));b.click('continueSolo');
    const original=b.pose();
    b.click('use');
    const view=b.render(1000),body=view.playerPose;
    assert(view.glassPose||view.rollInk);
    if(view.glassPose)assert.deepEqual(view.glassPose,original);
    for(const k of ['floor','x','z','lamp'])assert.equal(body[k],original[k]);
    assert.notEqual(view.x,body.x);
    const pane=body.floor===1?WORLD.washroom.mirror.x:WORLD.spots.rollMirror.targetX;
    const depth=body.x+view.x-2*pane;
    assert(Math.abs(body.z-depth/Math.tan(body.yaw)-view.z)<1e-6);
    assert(Math.abs(1.59+Math.hypot(depth,view.z-body.z)*Math.tan(body.pitch)-view.eyeHeight)<1e-6);
    b.key('Escape');
    assert.deepEqual({...b.render(1050).playerPose},{...original,id:'p1'});
  }
});
test('the co-op reflection belongs to the local seat and disappears during capture or absence',()=>{
  for(const state of ['present','trapped','away']){
    const b=tab(storage());b.coop();
    const s=b.peek().game;RULES.addPlayer(s,1000);
    const {floor,x,z,yaw}=WORLD.spots['tap:2'];
    Object.assign(s.players.p2,{floor,x,z,yaw,trapped:state==='trapped',away:state==='away'});
    b.castAt('p2',1000);
    const body=b.render(0).playerPose;
    if(state==='present'){
      assert.deepEqual({...body},{...b.pose(),id:'p2'});
      assert(!Object.hasOwn(b.pose(),'id'),'the client must not add a seat to a network pose');
    }
    else assert.equal(body,null);
  }
});
test('the west mirror accepts three distinct notebook positions and keeps the real pose after release',()=>{
  const s=atWestMirror(),[first,middle,last]=s.mystery.roll.letters;
  const disk=storage(s),b=tab(disk);
  b.click('continueSolo');
  const standing={...b.pose()};
  b.click('use');assert.equal(b.peek().panel,'roll');
  const read=()=>b.el('spoken').textContent.replace(/[^가-힣]/g,'');
  b.key('Digit1');b.key('Digit1');assert.equal(read(),first);
  b.key('Backspace');assert.equal(read(),'');
  b.key('Digit3');b.key('Digit2');assert.equal(read(),last+middle);
  b.key('Enter');assert.equal(b.peek().panel,'roll');
  assert(!b.peek().game.mystery.roll.retryAt);assert(!b.peek().game.mystery.roll.released);
  b.key('Digit1');assert.equal(read(),last+middle+first);
  b.key('Enter');assert.equal(b.peek().panel,'roll');
  const r=b.peek().game.mystery.roll;
  assert(r.released);assert.equal(r.releasedAt,b.peek().soloClock);
  const after=b.el('spoken').textContent;
  b.key('Backspace');b.key('Digit1');b.key('Enter');
  assert.equal(b.el('spoken').textContent,after);
  assert.deepEqual({...b.pose()},standing);
  b.key('Escape');assert(!b.peek().panel);b.hide();
  const saved=disk.read();
  assert.equal(saved.mystery.roll.releasedAt,r.releasedAt);
  assert.equal(saved.tickAt,b.peek().soloClock);
  for(const k of ['x','z','floor','yaw','pitch','lamp'])assert.equal(saved.players.p1[k],standing[k]);
  const resumed=tab(disk);resumed.click('continueSolo');resumed.click('use');
  assert(resumed.peek().game.mystery.roll.released);assert(!resumed.peek().panel);
});
test('a wrong mirror call keeps its response on screen and resumes the remaining wait after a reload',()=>{
  const disk=storage(atWestMirror()),b=tab(disk);
  b.click('continueSolo');b.click('use');
  for(const code of ['Digit1','Digit2','Digit3','Enter'])b.key(code);
  const r=b.peek().game.mystery.roll,deadline=r.retryAt,after=b.el('spoken').textContent;
  assert.equal(b.el('rollLine').textContent,MYSTERY.rollRetry);
  assert.doesNotMatch(b.el('rollLine').textContent,/끝부터|거꾸로|역순/);
  assert(!r.released);assert(deadline>b.peek().soloClock);assert.equal(b.peek().panel,'roll');
  for(const code of ['Backspace','Digit2','Enter'])b.key(code);
  assert.equal(b.el('spoken').textContent,after);
  assert.equal(r.retryAt,deadline);
  // Reading a notebook freezes solo time. The approaching reflection must
  // continue advancing while the player watches the glass.
  const clock=b.peek().soloClock;
  b.frame(100);b.frame(300);
  assert(b.peek().soloClock>clock);assert.equal(b.peek().panel,'roll');
  b.key('Escape');assert(!b.peek().panel);b.hide();
  const resumed=tab(disk);resumed.click('continueSolo');
  assert.equal(resumed.peek().soloClock,b.peek().soloClock);
  assert.equal(resumed.peek().game.mystery.roll.retryAt,deadline);
  resumed.click('use');assert(!resumed.peek().panel);
  resumed.frame(100);resumed.frame(100+deadline-resumed.peek().soloClock+1);
  resumed.click('use');assert.equal(resumed.peek().panel,'roll');
  assert(!resumed.peek().game.mystery.roll.released);
});
test('an old 2-A save opens on the front, accepts mouse or space and reloads the settled back',()=>{
  for(const key of [true,false]){
    const s=RULES.create('solo',8000),p=s.players.p1,t=WORLD.spots.rollTag;
    Object.assign(p,{x:t.x,z:t.z,floor:2,lamp:true,yaw:Math.atan2(t.targetX-t.x,t.targetZ-t.z),
      pitch:Math.atan2(t.targetY-1.59,Math.hypot(t.targetX-t.x,t.targetZ-t.z))});
    delete s.mystery.roll.tag;
    s.book=p.id;s.bookDrop=null;s.mystery.bookFound=true;
    const disk=storage(s),b=tab(disk);
    b.click('continueSolo');b.click('use');
    assert.equal(b.peek().panel,'inspect');assert.equal(b.view().floor,2);
    assert.equal(b.peek().game.mystery.roll.letters[1],'');
    assert.match(b.el('tagTurn').textContent,/붉은 끈/);
    if(key)b.key('Space');else b.choose('turnTag');
    assert(b.view().tagElapsed<WORLD.nameTag.duration);
    assert.equal(b.peek().soloClock,8000);
    assert(disk.read().mystery.roll.tag.open);
    const a=tab(disk);a.click('continueSolo');a.click('use');
    assert.equal(a.view().tagElapsed,Infinity);
    assert(a.el('tagCaption').textContent.includes(s.mystery.roll.pupil[1]));
    a.choose('turnTag');a.key('KeyE');
    assert(!a.peek().panel);assert(!disk.read().mystery.roll.tag.open);
    assert.equal(disk.read().mystery.roll.letters[1],s.mystery.roll.pupil[1]);
  }
});
test('the 03 drawer saves its opening time and the supply diagram remains on the shelf and in the notebook',()=>{
  const s=RULES.create('solo',8000),p=s.players.p1;
  Object.assign(p,{floor:1,x:23.24,z:1.86,yaw:Math.PI/2,pitch:-.38});
  Object.assign(s.mystery,{bookFound:true,keyTaken:true,keyRevealed:true,deskRead:true});
  s.book='p1';s.bookDrop=null;
  const disk=storage(s),b=tab(disk);
  b.click('continueSolo');b.click('use');b.hide();
  const opened=disk.read();assert.equal(opened.mystery.cabinetAt,8000);
  const a=tab(disk);a.click('continueSolo');a.click('use');
  assert(!a.peek().game.items.heart);
  RULES.tick(opened,9400);
  const saved=storage(opened),c=tab(saved);c.click('continueSolo');c.click('use');
  assert(c.peek().game.items.heart);assert.equal(c.view().study,'loanCard');
  assert.match(c.el('loanSlips').innerHTML,/data-slip="stubDriver"/);
  assert.doesNotMatch(c.el('loanSlips').innerHTML,/과학실|미술실/);
  c.claim('stubDriver');assert.match(c.el('loanTip').textContent,/미술실/);
  c.choose('close');c.hide();
  const back=tab(saved);back.click('continueSolo');back.click('mapBtn');
  assert.match(back.el('loanTip').textContent,/미술실/);
  assert.match(back.el('loanSlips').innerHTML,/stub-mine/);
  back.claim('drop');assert.doesNotMatch(back.el('loanSlips').innerHTML,/stub-mine/);
  assert.doesNotMatch(back.el('loanSlips').innerHTML,/과학실|미술실/);
  c.click('use');
  assert.equal(c.view().study,'loanCard');c.choose('close');
  c.click('bookBtn');assert.match(c.el('collected').innerHTML,/loanCard/);
  c.examine('loanCard');assert.equal(c.view().study,'loanCard');
  assert.match(c.el('dialog').innerHTML,/황동 핀.*해골.*일자드라이버.*이젤/);
  assert.doesNotMatch(c.el('dialog').innerHTML,/과학실|미술실|복도 쪽 실험대|창가 작업대/);
  assert.equal(c.el('compareCard').hidden,false);
  c.choose('compareCard');
  assert.equal(c.peek().panel,'journal');assert(c.el('comparison').open);
  assert.match(c.el('recordPair').innerHTML,/교구 대출표.*미반납/);
  assert.match(c.el('recordChoices').innerHTML,/03번 열쇠/);
  assert.doesNotMatch(c.el('recordChoices').innerHTML,/숙직 일지/);
  assert.match(c.el('journalText').textContent,/열쇠 꼬리표.*숙직 일지 참조/);
});
test('the notebook heart and the interactive pin share a mark, including after a save and reload',()=>{
  const s=RULES.create('solo',1000);
  Object.assign(s.players.p1,{floor:2,x:19.5,z:3.74,yaw:Math.PI,pitch:-.28});
  Object.assign(s.science,{notch:3,stand:true});
  s.book='p1';s.bookDrop=null;s.items.heart=true;
  Object.assign(s.mystery,{chestPin:true,stubDriver:true,bookFound:true});
  const disk=storage(s),b=tab(disk);
  b.click('continueSolo');b.click('bookBtn');b.examine('heart');
  assert(!b.view().flip);b.choose('flipHeart');
  assert(b.view().flip);assert.equal(b.view().notch,3);assert.equal(b.view().pinTurn,null);
  b.choose('resetItem');assert(!b.view().flip);
  b.choose('close');b.click('use');
  assert.equal(b.view().study,'fitting');assert.equal(b.view().notch,3);
  b.choose('lockPin');assert.match(b.el('fitLight').textContent,/헛돈다/);
  assert(!b.peek().game.science.installed);
  b.choose('pinLeft');b.key('ArrowRight');b.drag(73);b.choose('pinRight');
  assert.match(b.el('pinReading').textContent,/오른쪽 아래/);
  b.key('KeyE');assert.equal(b.peek().panel,'');assert(b.peek().game.science.installed);
  b.hide();const a=tab(disk);a.click('continueSolo');
  assert(a.peek().game.science.installed);assert.equal(a.peek().game.day,1);
  a.click('bookBtn');assert.doesNotMatch(a.el('collected').innerHTML,/data-item="heart"/);
});
test('muted play remembers the first knock and the dark note across a reload without replaying the visit',()=>{
  const s=RULES.create('solo',100),p=s.players.p1;
  Object.assign(p,{x:14,z:9.6});s.mystery.keyTaken=true;
  s.book=p.id;s.bookDrop=null;s.mystery.bookFound=true;
  RULES.tick(s,200);RULES.tick(s,s.bell.ringAt);
  RULES.step(s,p.id,{...p,x:14.3},'',s.tickAt+100);
  const disk=storage(s),b=tab(disk,{now:()=>0});
  b.click('continueSolo');b.click('use');b.frame(1000);b.frame(3000);
  const start=b.peek().game.lockup.firstKnockAt;
  assert.equal(b.el('aim').hidden,true);
  b.click('lightBtn');b.frame(3800);b.hide();
  assert.equal(disk.read().mystery.roll.vent,true);
  const a=tab(disk);a.click('continueSolo');a.click('use');
  assert.equal(a.peek().game.lockup.firstKnockAt,start);
  assert.match(a.el('partner').textContent,/쪽지/);
  a.click('use');assert(!a.peek().game.players.p1.trapped);assert(!a.el('aim').hidden);
  assert.match(MYSTERY.rollNotes(a.peek().game),/2-B 사물함/);
});
test('a legacy lockup resumes inside, remembers signals and never saves a pose inside solid geometry',()=>{
  const s=RULES.create('solo',100),p=s.players.p1;
  Object.assign(p,{x:14,z:9.6});s.mystery.keyTaken=true;
  s.book=p.id;s.bookDrop=null;s.mystery.bookFound=true;
  RULES.tick(s,200);RULES.tick(s,s.bell.ringAt);
  RULES.step(s,p.id,{...p,x:14.3},'',s.tickAt+100);
  assert(p.trapped);delete s.lockup;
  const disk=storage(s),b=tab(disk);b.click('continueSolo');
  const v=b.captiveView();
  assert.equal(v.eyeHeight,WORLD.lockup.eye);assert.equal(v.yaw,0);assert(v.z<WORLD.lockup.z);
  b.turn(0,-.09,1);assert(b.captiveView().eyeHeight>v.eyeHeight);
  b.turn(93,500,1);assert(Math.abs(b.captiveView().yaw)<1 && b.captiveView().pitch>=-1.1);
  assert(b.captiveView().eyeHeight<v.eyeHeight);
  b.click('lightBtn');b.click('use');b.hide();
  const saved=disk.read().players.p1;
  assert(!saved.lamp);assert.equal(saved.knocks,1);assert(WORLD.canStand(saved.floor,saved.x,saved.z));
  const a=tab(disk);a.click('continueSolo');a.click('use');a.click('use');
  assert(!a.peek().game.players.p1.trapped);assert.match(a.el('toast').textContent,/수첩/);
});
test('the 03 tag turns at pickup and can be read again after saving',()=>{
  const s=RULES.create('solo',1000),q=WORLD.spots.stallKey;
  s.book='p1';s.bookDrop=null;
  Object.assign(s.mystery,{bookFound:true,deskRead:true,keyRevealed:true});
  const pitch=Math.atan2(q.targetY-1.59,Math.hypot(q.targetX-q.x,q.targetZ-q.z));
  Object.assign(s.players.p1,{floor:q.floor,x:q.x,z:q.z,lamp:false,yaw:q.yaw,pitch});
  let now=1300;
  const disk=storage(s),b=tab(disk,{now:()=>now});
  b.click('continueSolo');b.click('use');
  assert.equal(b.peek().panel,'inspect');assert.equal(b.view().study,'stallKey');
  assert.match(b.el('dialog').innerHTML,/꼬리표 뒤집기/);
  const clock=b.peek().soloClock;
  b.key('Space');now+=340;
  assert.equal(b.view().keyAngle,Math.PI/2);
  assert.match(b.el('itemNote').textContent,/4:44.*10초/);
  b.choose('flipKey');
  assert.equal(b.view().keyAngle,Math.PI/2,'no jump on a second flip');
  now+=700;assert.equal(b.view().keyAngle,0);
  assert.match(b.el('itemNote').textContent,/숙직 일지/);
  b.choose('flipKey');now+=700;
  const back=b.view();assert.equal(back.keyAngle,Math.PI);
  assert.match(b.el('itemLead').textContent,/손전등/);
  b.choose('focusKey');now+=400;
  assert(b.view().eyeHeight>back.eyeHeight);assert.equal(b.view().keyAngle,Math.PI);
  b.choose('resetItem');assert.equal(b.view().keyAngle,0);
  assert.match(b.el('itemNote').textContent,/약병/);
  assert.equal(b.peek().soloClock,clock);assert(!b.peek().game.bell);
  b.key('KeyE');assert.equal(b.peek().panel,'');b.hide();
  const a=tab(disk);a.click('continueSolo');a.click('bookBtn');a.examine('stallKey');
  assert.equal(a.view().keyAngle,0);a.choose('flipKey');
  assert.match(a.el('itemNote').textContent,/4:44/);
});
test('only collected tools can be turned, reset and read without moving the player',()=>{
  const s=RULES.create('solo',500);
  s.book='p1';s.mystery.bookFound=true;s.mystery.keyTaken=true;
  const b=tab(storage(s));b.click('continueSolo');b.click('bookBtn');
  const pose=JSON.stringify(b.peek().game.players.p1);
  assert.match(b.el('collected').innerHTML,/stallKey/);
  assert.doesNotMatch(b.el('collected').innerHTML,/chestPin/);
  b.examine('chestPin');assert.equal(b.peek().panel,'journal');
  b.examine('stallKey');assert.equal(b.peek().panel,'inspect');
  const v=b.view();assert.equal(v.study,'stallKey');
  b.choose('turnRight');assert.notEqual(b.view().turn,v.turn);
  b.choose('resetItem');assert.equal(b.view().turn,v.turn);
  b.choose('openNotes');assert.equal(b.peek().panel,'journal');
  assert.equal(JSON.stringify(b.peek().game.players.p1),pose);
});
test('the print dries once, stays in the annex, and a tap registers only on a turned sole',()=>{
  const s=RULES.create('solo',100),p=s.players.p1;
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;s.mystery.keyTaken=true;
  Object.assign(p,{x:14,z:9.6,lamp:true,yaw:Math.PI/2});
  RULES.tick(s,200);RULES.tick(s,s.bell.ringAt);
  const q=RULES.dismissalTrail(s,1);
  p.yaw=Math.atan2(q.targetX-p.x,q.targetZ-p.z);
  p.pitch=Math.atan2(q.targetY-1.59,Math.hypot(q.targetX-p.x,q.targetZ-p.z));
  RULES.tick(s,s.bell.endAt+50);
  let now=500;
  const disk=storage(s),b=tab(disk,{now:()=>now});
  b.click('continueSolo');b.click('bookBtn');
  assert(b.el('traceStudy').hidden);b.examine('wetTrace');assert.equal(b.peek().panel,'journal');
  b.key('KeyN');b.click('use');
  assert.equal(b.view().study,'wetTrace');assert.equal(b.view().traceElapsed,0);
  assert(b.el('checkSoles').hidden);b.choose('checkSoles');assert.equal(b.view().study,'wetTrace');
  const start=b.view().eyeHeight;
  now+=2420;b.choose('focusHeel');
  assert(b.view().eyeHeight<start);assert.equal(b.view().traceElapsed,2420);
  now+=3500;assert.equal(b.view().traceElapsed,5000);
  b.key('KeyE');b.hide();
  const saved=disk.read();assert(saved.mystery.roll.trace);
  saved.mystery.roll.shoes=true;
  const a=tab(storage(saved));a.click('continueSolo');a.click('bookBtn');
  assert.equal(a.el('traceStudy').hidden,false);a.examine('wetTrace');
  assert.equal(a.view().traceElapsed,5000);assert.equal(a.el('checkSoles').hidden,false);
  a.choose('checkSoles');assert.equal(a.view().study,'rollShoes');assert(a.view().flip);
  a.tap(360,300,'pointercancel');assert.equal(a.view().compare,0);
  a.tap(114,300);assert.equal(a.view().compare,0);
  a.tap(360,300);assert.equal(a.view().compare,1);
  a.tap(360,300);assert.equal(a.view().compare,0);
  a.tap(222,300);assert.equal(a.view().compare,-1);
  for(let i=0;i<6;i++)a.choose('turnRight');
  a.tap(222,300);assert.equal(a.view().compare,1,'a half turn swaps the left and right in screen space');
  a.drag(50,222,300);assert.equal(a.view().compare,1,'turning the shoes does not choose another heel');
  a.choose('seeTrace');assert.equal(a.view().study,'wetTrace');
  assert.deepEqual([...a.peek().game.mystery.roll.letters],['','','']);
});
test('shoe turning and comparing require the two discoveries in the notebook',()=>{
  const s=RULES.create('solo',500);
  s.book='p1';s.mystery.bookFound=true;s.mystery.roll.shoes=true;
  const b=tab(storage(s));b.click('continueSolo');b.click('bookBtn');b.examine('rollShoes');
  assert.equal(b.view().study,'rollShoes');
  b.choose('flipShoe');b.choose('traceCompare');
  assert.equal(b.view().flip,true);assert.equal(b.view().compare,0);
  b.peek().game.mystery.roll.trace=true;
  b.choose('traceCompare');assert.equal(b.view().compare,-1);
  b.choose('traceCompare');assert.equal(b.view().compare,1);
  assert.match(b.el('itemLead').textContent,/1-B의 13번/);
  assert.match(b.el('itemLead').textContent,/종이 울릴/);
  b.peek().game.mystery.roll.traceNight=2;
  for(let i=0;i<3;i++)b.choose('traceCompare');
  assert.match(b.el('itemLead').textContent,/한 걸음 더/);
  assert.doesNotMatch(b.el('itemLead').textContent,/종이 울릴/);
  b.choose('resetItem');assert.equal(b.view().compare,0);assert.equal(b.view().flip,false);
  assert.deepEqual([...b.peek().game.mystery.roll.letters],['','','']);
});
test('second-night scraps can be turned, moved, saved and matched with either input method',()=>{
  const s=RULES.createMusicPractice(300);
  s.practice=false;s.mystery.sealLeft=false;
  const p=s.players.p1,q=WORLD.spots.sealLeft;
  Object.assign(p,{floor:q.floor,x:q.x,z:q.z,lamp:true,yaw:Math.atan2(q.targetX-q.x,q.targetZ-q.z),
    pitch:Math.atan2(q.targetY-1.59,Math.hypot(q.targetX-q.x,q.targetZ-q.z))});
  const disk=storage(s);
  let now=1000;
  const b=tab(disk,{now:()=>now});b.click('continueSolo');b.click('use');
  assert.equal(b.view().study,'sealPair');
  assert.equal(b.view().sealFit.turn,Math.PI);assert.equal(b.view().sealFit.z,.052);
  assert(!b.el('dialog').innerHTML.includes('flipSeal'));
  b.choose('flipSeal');assert(!b.view().flip);
  b.tap(232,300);assert.equal(b.peek().game.mystery.sealFit.revision,0);
  b.tap(436,350);now+=500;
  assert.equal(b.view().sealFit.turn,0);
  b.slide(436,350,-48,'pointercancel');assert.equal(b.peek().game.mystery.sealFit.dy,2);
  const during=b.slide(436,350,-24);
  assert(Math.abs(during.sealFit.z-.026)<.005);
  assert(Math.abs(during.sealFit.z-b.view().sealFit.z)<1e-6,'dropping never jumps back');
  assert.equal(b.peek().game.mystery.sealFit.dy,1);
  b.key('KeyE');b.hide();
  const a=tab(disk,{now:()=>now});a.click('continueSolo');a.click('bookBtn');a.examine('sealPair');
  assert.equal(a.view().sealFit.turn,0);assert.equal(a.view().sealFit.z,.026);
  a.key('Space');a.key('ArrowUp');
  assert(a.peek().game.mystery.sealFit.turned);assert.equal(a.peek().game.mystery.sealFit.dy,0);
  a.choose('rotatePaper');now+=600;
  assert.equal(a.peek().game.mystery.sealFit,null);
  assert.equal(a.view().sealFit.gap,0);
  a.choose('flipSeal');assert(a.view().flip);
  assert.match(a.el('itemLead').textContent,/세 무늬/);
  assert.doesNotMatch(a.el('itemLead').textContent,/→|찍을 순서/);
  assert.equal(a.peek().soloClock,s.tickAt);
  const invalid=storage({...s,mystery:{...s.mystery,sealLeft:true,sealFit:{dy:4,turned:true,revision:0}}});
  assert(tab(invalid).el('continueSolo').hidden);
});
test('the notebook joins either first fragment and retires day-one records',()=>{
  for(const first of ['sealLeft','sealRight']){
    const s=RULES.create('coop',1000);
    s.phase='active';s.book='p1';s.mystery.keyTaken=true;s.day=2;
    const read=id=>MYSTERY.evidence(s,id).map(x=>x.key);
    assert.deepEqual(read('p1'),[]);
    s.mystery[first]=true;
    assert.deepEqual(read('p1'),[first]);assert.deepEqual(read('p2'),[]);
    s.mystery.sealLeft=s.mystery.sealRight=true;
    assert.deepEqual(read('p1'),['sealPair']);
    s.book='p2';assert.deepEqual(read('p1'),[]);assert.deepEqual(read('p2'),['sealPair']);
  }
});
test('pause and unloading flush the lamp and preserve the saved clock after reloading',()=>{
  const disk=storage(),a=tab(disk);
  assert(a.el('continueSolo').hidden);
  a.click('solo');a.click('lightBtn');a.click('pause');
  const saved=disk.read();
  assert.equal(saved.players.p1.lamp,false);
  const b=tab(disk);
  assert.match(b.el('savePlace').textContent,/1일차.*현관/);
  b.click('continueSolo');assert.equal(b.peek().soloClock,saved.tickAt);
  assert.equal(b.peek().game.players.p1.lamp,false);
  b.click('lightBtn');b.hide();assert.equal(disk.read().players.p1.lamp,true);
});
test('a saved bell and a piano performance keep their exact game deadlines offline',()=>{
  const hall=RULES.create('solo',100),p=hall.players.p1;
  Object.assign(p,{x:14,z:9.6});hall.mystery.keyTaken=true;
  RULES.tick(hall,500);RULES.tick(hall,4500);
  const a=tab(storage(hall));a.click('continueSolo');
  assert.equal(RULES.bellPhase(a.peek().game,a.peek().soloClock),'ring');
  assert.equal(a.peek().soloClock,4500);
  const music=RULES.createMusicPractice(100);
  music.practice=false;RULES.step(music,'p1',null,'use',800);RULES.tick(music,15500);
  const b=tab(storage(music));b.click('continueSolo');
  assert.equal(b.peek().soloClock,15500);assert.deepEqual([...b.peek().game.music.pattern],music.music.pattern);
  assert.equal(b.peek().game.music.due,music.music.due);assert(music.music.due>15500);
});
test('stale tabs cannot overwrite a newer saved game, even after opening the replacement dialog',()=>{
  const disk=storage(RULES.create('solo',250)),a=tab(disk),b=tab(disk),c=tab(disk);
  a.click('continueSolo');b.click('continueSolo');c.click('solo');
  assert.equal(c.peek().panel,'newGame');
  a.click('lightBtn');a.hide();const expected=disk.getItem(slot);
  b.click('pause');assert.match(b.el('dialog').innerHTML,/다른 탭/);
  c.choose('replaceSolo');assert.equal(c.peek().panel,'home');
  assert.equal(disk.getItem(slot),expected);
  c.click('solo');c.choose('replaceSolo');assert(disk.read().players.p1.lamp);
});
test('practice and co-op never touch the solo slot, escaping clears it',()=>{
  const s=RULES.createMusicPractice(100),q=WORLD.spots.exit;
  s.practice=false;s.music.sealed=true;
  Object.assign(s.players.p1,{x:q.x,z:q.z,yaw:q.yaw,pitch:-.21,floor:1});
  const disk=storage(s),saved=disk.getItem(slot),a=tab(disk),b=tab(disk);
  a.choose('musicPractice');a.click('pause');a.hide();
  b.coop();b.hide();assert.equal(disk.getItem(slot),saved);
  const resumed=tab(disk);resumed.click('continueSolo');resumed.click('use');
  assert.equal(resumed.peek().game.phase,'won');assert.equal(disk.read(),null);
});
test('closed storage and incomplete snapshots do not break a fresh session',()=>{
  const blocked=tab(new Proxy({},{get(){throw Error('disabled');}}));
  blocked.click('solo');blocked.click('pause');assert.match(blocked.el('dialog').innerHTML,/저장할 수 없습니다/);
  const disk=storage();
  for(const data of ['{', '{}','null']){
    disk.setItem(slot,data);assert(tab(disk).el('continueSolo').hidden);
  }
  for(const invalidate of [s=>delete s.science,s=>delete s.washroom.volumes,s=>s.players.p1.x=0,
    s=>s.bell={},s=>s.music.startedAt=1,s=>s.mystery.roll.letters=['?','',''],s=>s.mode='coop']){
    const s=RULES.create('solo',100);invalidate(s);
    assert(tab(storage(s)).el('continueSolo').hidden,String(invalidate));
  }
});
