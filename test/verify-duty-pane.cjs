'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=file=>fs.readFileSync(require.resolve('../'+file),'utf8');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');
const pane=W.spots.dutyPane,wait=pane.readAfter,heading=/1-A 복도 창에 남은 그림/;
const tick=(s,ms=40)=>R.tick(s,s.tickAt+ms);
const use=(s,id='p1',ms=40)=>R.step(s,id,null,'use',s.tickAt+ms);
function aim(s,key='dutyPane',id='p1',pose={}){
  const q=W.spots[key],{x,z,floor}={...q,...pose};
  assert(W.canStand(floor,x,z,.23,s.washroom,s.tickAt));
  Object.assign(s.players[id],{x,z,floor},face({x,z},q),pose);
  return R.context(s,id).target;
}
function memo(mode='solo'){
  const s=R.create(mode,1000);
  if(mode==='coop')R.addPlayer(s,s.tickAt);
  assert.equal(aim(s,'book'),'book');use(s);
  aim(s);tick(s,wait+100);assert.equal(s.mystery.paneAt,null);
  assert.equal(aim(s,'deskMemo'),'deskMemo');assert.equal(use(s).examined,'deskMemo');
  assert(s.mystery.deskRead);tick(s,wait+100);assert.equal(s.mystery.paneAt,null);
  return s;
}

test('the three fingertip streaks start on the exported glass contact patches',()=>{
  const mesh=vm.runInNewContext(source('school-props.js')+';SCHOOL_PROPS.models.paneHand');
  const positions=Buffer.from(mesh[0],'base64'),pads=[];
  for(let i=0;i<positions.length;i+=6){
    const [x,y,z]=[0,2,4].map(k=>positions.readInt16LE(i+k)/10000);
    assert(z<=0,'hand crosses the glass');
    if(z===0 && y>.08)pads.push([x,y+.02]);
  }
  const shader=source('render.js');
  const read=match=>match[1].split(',').map(Number);
  const xs=read(shader.match(/vec3 dx=vec3\(p\.x-.*?-vec3\(([^)]+)\)/));
  const ys=read(shader.match(/vec3 top=vec3\(([^)]+)\)/));
  assert.equal(xs.length,3);
  xs.forEach((x,i)=>assert(pads.some(([u,v])=>Math.hypot(x-u,ys[i]-v)<.001)));
});

test('the apparition recedes before the clue becomes readable, with a unique print for every location',()=>{
  const code=source('render.js');
  const motion=vm.runInNewContext(code.slice(code.indexOf('const paneSymbols='),code.indexOf('function pressedKey('))+
    ';paneMotion',{WORLD:W});
  const draw=vm.runInNewContext(source('pane-print.js')+';drawPaneHint');
  const prints=new Set();
  for(const [slot,ragSpot] of ['ragRack','ragStall1','ragStall2'].entries()){
    const pose=ms=>motion({paneAt:5000,ragSpot},5000+ms);
    assert(!pose(0).hand && pose(0).face);
    assert(pose(940).press===1 && pose(940).hand && !pose(940).ink);
    assert(pose(2400).slide>0 && pose(2400).slide<1);
    assert(!pose(wait).face && !pose(wait).hand && pose(wait).ink===1);
    assert.equal(pose(wait).symbol,slot);
    const paths=[];
    draw(new Proxy({},{get:(_,method)=>(...args)=>paths.push([method,...args])}),ragSpot);
    assert(paths.some(([k])=>k==='stroke'));
    prints.add(JSON.stringify(paths));
  }
  assert.equal(prints.size,3);
});

test('only a live first-night witness looking back from inside 1-A starts the encounter',()=>{
  const original=memo();
  assert.match(R.reflection(original,'p1'),/복도 창/);
  for(const pose of [{z:8},{floor:2},{x:38.75},{x:35.5,z:3.4},{yaw:pane.yaw+Math.PI},
    {yaw:pane.yaw+.36},{pitch:1.3},{away:true},{trapped:true}]){
    const s=structuredClone(original);
    aim(s,'dutyPane','p1',pose);tick(s);
    assert.equal(s.mystery.paneAt,null,JSON.stringify(pose));
  }
  for(const flags of [{phase:'lost'},{practice:true},{day:2}]){
    const s=Object.assign(structuredClone(original),flags);
    aim(s);tick(s);assert.equal(s.mystery.paneAt,null);
  }
});

test('offline time does not finish the print, and an older save can still discover it',()=>{
  const old=memo();
  delete old.mystery.paneRead;delete old.mystery.paneAt;
  assert.doesNotMatch(R.notes(old,'p1'),heading);
  aim(old);tick(old);assert.equal(old.mystery.paneAt,old.tickAt);
  tick(old,1200);
  const s=JSON.parse(JSON.stringify(old)),m=s.mystery;
  assert.equal(s.tickAt-m.paneAt,1200);
  use(s,'p1',wait-1201);
  assert.notEqual(R.context(s,'p1').target,'dutyPane');assert(!m.paneRead);
  tick(s,1);assert(M.targets(s,s.players.p1).includes('dutyPane'));
  assert.equal(R.context(s,'p1').target,'dutyPane');assert(!m.paneRead);
  assert.doesNotMatch(R.notes(s,'p1'),heading);
  for(const pose of [{x:35.1,z:4.7},{yaw:pane.yaw+Math.PI},{z:8}]){
    assert.notEqual(aim(s,'dutyPane','p1',pose),'dutyPane');use(s);assert(!m.paneRead);
  }
  aim(s,'dutyPane','p1',{lamp:false});s.lights.class1a=true;
  assert.match(use(s).notice,/손전등/);assert(!m.paneRead);
  s.players.p1.lamp=true;use(s);assert(m.paneRead);
  s.day=2;tick(s);assert.notEqual(R.context(s,'p1').target,'dutyPane');
  assert.doesNotMatch(R.notes(s,'p1'),heading);
});

test('the three drawings lead to their actual cloth pickups, then move into the archive',()=>{
  for(const [key,location] of [['ragStall1',/01/],['ragStall2',/02/],['ragRack',/대걸레/]]){
    const s=memo();s.mystery.ragSpot=key;
    aim(s);tick(s);tick(s,wait);
    assert.equal(R.context(s,'p1').target,'dutyPane');
    const text=use(s).notice;
    assert.match(R.context(s,'p1').label,/다시 읽기/);
    assert.match(text,location);assert.match(text,/흰 천/);
    assert(R.journalPages(s,'p1').current.includes(text));
    assert.equal(aim(s,key),key);use(s);assert(s.items.cloth);
    const pages=R.journalPages(s,'p1');
    assert.doesNotMatch(pages.current,heading);assert.match(pages.archive,heading);
  }
});

test('either investigator can read the glass once for the team, only the holder sees the entry',()=>{
  const s=memo('coop'),m=s.mystery;
  // A distant witness starts the scene without being close enough to read it.
  aim(s,'dutyPane','p2',{x:35.1,z:4.7,lamp:false});tick(s);
  const start=s.tickAt;assert.equal(m.paneAt,start);
  aim(s);tick(s,wait);assert.equal(m.paneAt,start);
  assert.notEqual(R.context(s,'p2').target,'dutyPane');
  aim(s,'dutyPane','p2');
  assert.match(use(s,'p2').notice,/손전등/);assert(!m.paneRead);
  s.players.p2.lamp=true;
  const seq=s.lastEvent,text=use(s,'p2').notice;
  assert(m.paneRead);assert.equal(s.lastEvent,seq+1);
  assert.equal(use(s,'p2').notice,text);assert.equal(s.lastEvent,seq+1);
  for(const id of ['p1','p2']){
    const view=M.view(s,id);
    assert.equal(view.mystery.paneAt,start);assert(view.mystery.paneRead);
    assert.equal(R.notes(view,id).includes(text),id==='p1');
    assert(!view.log.join(' ').includes(text));
  }
});
