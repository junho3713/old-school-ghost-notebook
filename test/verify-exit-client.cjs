'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js'),MYSTERY=require('../mystery.js');
const client=fs.readFileSync(require.resolve('../client.js'),'utf8');
const slot='old-school-solo-v1',noop=()=>{},flush=()=>new Promise(resolve=>setImmediate(resolve));
function atExit(released=false){
  const s=RULES.createMusicPractice(1000),q=WORLD.spots.exit;
  s.practice=false;s.music.sealed=true;
  if(released)Object.assign(s.mystery.roll,{released:true,letters:[...s.mystery.roll.pupil]});
  Object.assign(s.players.p1,{floor:1,x:q.x,z:q.z,yaw:q.yaw,pitch:-.21});
  return s;
}
function browser({saved=atExit(),room,reduced=false}={}){
  const nodes=new Map(),events=new Map(),storage=new Map(),draws=[],requests=[];
  if(saved)storage.set(slot,JSON.stringify(saved));
  let now=0,next;
  function el(id){
    if(!nodes.has(id))nodes.set(id,{textContent:'',focus:noop,pause:noop,setAttribute:noop,
      classList:{toggle:noop},querySelector:()=>el(id+'Child'),querySelectorAll:()=>[],
      addEventListener:(name,fn)=>events.set(id+name,fn)});
    return nodes.get(id);
  }
  const listen=(name,fn)=>events.set(name,fn),emit=name=>events.get(name)();
  const document={hidden:false,getElementById:el,querySelectorAll:()=>[],addEventListener:listen,
    exitPointerLock(){this.pointerLockElement=null;emit('pointerlockchange');}};
  const env={WORLD,RULES,MYSTERY,document,window:{addEventListener:listen},
    location:{protocol:room?'https:':'file:',search:'?muted=1'},URLSearchParams,AbortSignal,
    performance:{now:()=>now},innerWidth:960,innerHeight:540,devicePixelRatio:1,
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    sessionStorage:{getItem:()=>room?JSON.stringify({seat:'p1',code:'room',token:'test'}):null,removeItem:noop},
    matchMedia:q=>({matches:reduced&&q.includes('prefers-reduced-motion')}),setTimeout:noop,clearTimeout:noop,
    async fetch(path,init){
      const packet=JSON.parse(init.body);requests.push({path,packet});
      const reply=packet.action?RULES.step(room,'p1',packet.pose,packet.action,room.tickAt+100):{};
      return {ok:true,json:async()=>({...reply,state:MYSTERY.view(room,'p1')})};
    },
    requestAnimationFrame(fn){assert(!next);next=fn;},
    createSchoolRenderer:()=>({draw(view,game,peers,quality,clock){
      draws.push({ms:view.departureMs,phase:game?.phase,peers:peers.length,quality,clock});
    }})};
  const insert="  window.addEventListener('resize',sceneSize);";
  const hook='globalThis.qa={peek:()=>({panel,game}),ending,sync};';
  vm.runInNewContext(client.replace(insert,hook+insert),env);
  if(!room)el(saved?'continueSolo':'solo').onclick();
  return {...env.qa,el,document,emit,draws,requests,storage,
    frame(t){now=t;const f=next;next=null;f(t);},
    key(code,repeat=false){events.get('keydown')({code,key:code,repeat,target:{tagName:'BODY',dataset:{}},preventDefault:noop});},
    choose(action){events.get('dialogclick')({target:{closest:()=>({dataset:{do:action}})}});},
    hide(hidden){document.hidden=hidden;emit('visibilitychange');}};
}

test('solo wins immediately, draws 6.6 seconds at 30 fps and holds the last frame',()=>{
  const b=browser();
  b.document.pointerLockElement=b.el('scene');b.key('KeyE');
  assert.equal(b.peek().game.phase,'won');assert(!b.storage.has(slot));
  assert.equal(b.document.pointerLockElement,null);assert.equal(b.peek().panel,'departure');
  assert(b.el('hud').hidden&&b.el('pause').hidden&&b.el('dayNotice').hidden);
  assert.match(b.el('dialog').innerHTML,/skipDeparture/);assert.equal(b.el('toast').textContent,'');
  b.key('KeyE',true);b.key('Escape',true);b.emit('pointerlockchange');b.el('pause').onclick();
  for(let i=0;i<792;i++)b.frame(1000+i*1000/120);
  assert.equal(b.peek().panel,'departure');assert.equal(b.draws.length,198);
  b.frame(7600);b.frame(9000);
  assert.equal(b.draws.length,199);assert.equal(b.draws[0].ms,0);assert.equal(b.draws.at(-1).ms,6600);
  assert(b.draws.every(d=>d.phase==='won' && d.peers===0 && d.clock===1000));
  assert.equal(b.peek().panel,'end');assert.match(b.el('dialog').innerHTML,/1-B 창가/);
  b.emit('resize');b.frame(9100);assert.equal(b.draws.at(-1).ms,6600);
  b.choose('home');b.frame(9200);assert.equal(b.peek().panel,'home');assert.equal(b.draws.at(-1).ms,undefined);
  b.el('solo').onclick();b.frame(9300);
  assert.equal(b.peek().game.day,1);assert(!b.el('hud').hidden&&!b.el('pause').hidden);
  assert.equal(b.draws.at(-1).ms,undefined);
});

test('time spent hidden is excluded and each skip goes to the 13th pupil conclusion exactly once',()=>{
  for(const action of ['Space','KeyE','Escape','skipDeparture']){
    const b=browser({saved:atExit(true)});
    b.el('use').onclick();b.frame(500);b.frame(1500);
    b.hide(true);b.frame(40000);b.hide(false);b.frame(50000);
    assert.deepEqual(b.draws.map(d=>d.ms),[0,1000,1000]);
    if(action==='skipDeparture')b.choose(action);else b.key(action);
    b.key('Escape',true);b.ending();b.frame(50001);
    assert.equal(b.peek().panel,'end');assert.equal(b.draws.at(-1).ms,6600);
    assert.match(b.el('dialog').innerHTML,/마지막 출석 · 13번/);
    assert.match(b.el('dialog').innerHTML,/내일 또 봐/);
  }
});

test('reduced motion displays the ending still, while practice and loss keep their direct dialogs',()=>{
  const b=browser({reduced:true});b.key('KeyE');b.frame(1);
  assert.equal(b.peek().panel,'end');assert.equal(b.draws[0].ms,6600);
  for(const practice of [true,false]){
    const c=browser(),s=c.peek().game;s.practice=practice;s.phase=practice?'won':'lost';
    c.ending();c.frame(500);
    assert.equal(c.peek().panel,'end');assert.equal(c.draws[0].ms,undefined);
    assert.match(c.el('dialog').innerHTML,practice?/봉인 연습 완료/:/구조할 동료/);
  }
});

test('the co-op winner sees one local camera timeline even across a duplicate snapshot',async()=>{
  const room=atExit();room.mode='coop';room.phase='waiting';RULES.addPlayer(room,room.tickAt);
  const b=browser({room});await flush();b.key('KeyE');await flush();
  assert.equal(room.phase,'won');b.frame(100);b.frame(1100);
  await b.sync();b.frame(2100);b.frame(6700);
  assert.deepEqual(b.draws.map(d=>d.ms),[0,1000,2000,6600]);
  assert(b.draws.every(d=>d.peers===0));assert.equal(b.peek().panel,'end');
  assert.equal(b.requests.length,3);
  assert.equal(b.requests.filter(r=>r.packet.action==='use').length,1);
  assert(b.requests.every(r=>!r.packet.pose || !('departureMs' in r.packet.pose)));
  assert(b.storage.has(slot),'the solo save must survive a co-op escape');
  b.choose('home');assert.equal(b.requests.at(-1).path,'/api/leave');
});
