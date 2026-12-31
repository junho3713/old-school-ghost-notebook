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
function atModel(mode='solo'){
  const s=RULES.create(mode,1000),q=WORLD.spots.mannequin;
  if(mode==='coop')RULES.addPlayer(s,s.tickAt);
  Object.assign(s.items,{heart:true,cloth:true});
  Object.assign(s.science,{installed:true,stand:mode==='solo'});
  for(const p of Object.values(s.players))
    Object.assign(p,{floor:q.floor,x:q.x,z:q.z,yaw:q.yaw,pitch:-.3});
  assert.equal(RULES.context(s,'p1').target,'mannequin');
  return s;
}
function browser({saved=atExit(),room,reduced=false,seat='p1',defer=false,pages=false}={}){
  const nodes=new Map(),events=new Map(),storage=new Map(),draws=[],requests=[];
  const tab=new Map();
  if(room)tab.set('old-school-session',JSON.stringify({seat,code:'AB235',token:'seat-only'}));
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
  if(pages)document.documentElement={dataset:{solo:''}};
  const env={WORLD,RULES,MYSTERY,document,window:{addEventListener:listen},
    location:{protocol:room?'https:':'file:',search:'?muted=1'},URLSearchParams,AbortSignal,
    performance:{now:()=>now},innerWidth:960,innerHeight:540,devicePixelRatio:1,
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    sessionStorage:{getItem:k=>tab.get(k)??null,setItem:(k,v)=>tab.set(k,v),removeItem:k=>tab.delete(k)},
    matchMedia:q=>({matches:reduced&&q.includes('prefers-reduced-motion')}),setTimeout:noop,clearTimeout:noop,
    async fetch(path,init){
      const packet=JSON.parse(init.body),request={path,packet};requests.push(request);
      if(defer && path==='/api/sync' && !packet.seq){
        const {promise,resolve,reject}=Promise.withResolvers();
        request.fail=reject;
        request.reply=(status=200,extra={})=>resolve({ok:status===200,status,
          json:async()=>status===200?{state:MYSTERY.view(room,seat),...extra}:{error:'room unavailable'}});
        return promise;
      }
      const reply=packet.action?RULES.step(room,seat,packet.pose,packet.action,room.tickAt+100):{};
      return {ok:true,json:async()=>({...reply,state:MYSTERY.view(room,seat)})};
    },
    requestAnimationFrame(fn){assert(!next);next=fn;},
    createSchoolRenderer:()=>({draw(view,game,peers,quality,clock){
      draws.push({ms:view.departureMs,shroud:view.shroudMs,phase:game?.phase,peers:peers.length,quality,clock});
    }})};
  const insert="  window.addEventListener('resize',sceneSize);";
  const hook='globalThis.qa={peek:()=>({panel,game}),ending,sync};';
  vm.runInNewContext(client.replace(insert,hook+insert),env);
  if(!room)el(saved?'continueSolo':'solo').onclick();
  return {...env.qa,el,document,emit,draws,requests,storage,tab,
    join(code){el('code').value=code;events.get('dialogsubmit')({target:{id:'joinForm'},preventDefault:noop});},
    frame(t){now=t;const f=next;next=null;f(t);},
    key(code,repeat=false){events.get('keydown')({code,key:code,repeat,target:{tagName:'BODY',dataset:{}},preventDefault:noop});},
    choose(action){events.get('dialogclick')({target:{closest:()=>({dataset:{do:action}})}});},
    hide(hidden){document.hidden=hidden;emit('visibilitychange');}};
}

test('opening the lobby during refresh accepts one guest reconnect and the server sequence',async()=>{
  const room=atModel('coop'),b=browser({room,seat:'p2',defer:true});
  const solo=b.storage.get(slot);
  b.el('party').onclick();
  assert.match(b.el('dialog').innerHTML,/AB235.*disabled>연결 중/);
  assert(!b.el('dialog').innerHTML.includes('seat-only'));
  b.choose('reconnect');b.choose('create');b.join('AB235');
  assert.equal(b.requests.length,1);
  b.requests[0].reply(200,{lastSeq:431,peerAway:true});await flush();
  assert.equal(b.peek().panel,'');assert.equal(b.peek().game.mode,'coop');
  assert.match(b.el('partner').textContent,/동료 연결/);
  await b.sync();
  assert.equal(b.requests[1].packet.seq,432);
  assert.equal(b.requests[1].packet.pose.x,room.players.p2.x);
  assert.equal(b.storage.get(slot),solo);
  b.choose('home');assert.equal(b.requests.at(-1).path,'/api/leave');
  assert(!b.tab.has('old-school-session'));
});
test('a returning guest learns about the missed paper without needing the notebook',async()=>{
  const room=RULES.create('coop',1000);
  RULES.addPlayer(room,1000);
  room.day=2;room.science.sealed=true;room.book='p1';room.bookDrop=null;
  room.mystery.bookFound=true;
  const p=room.players.p2,spot=WORLD.spots.rescue;
  Object.assign(p,{floor:2,x:spot.x,z:spot.z,trapped:true,knocks:1,warp:1});
  room.lockup={id:p.id,caughtAt:1100,firstKnockAt:1200,knockAt:1200,freedAt:null};
  RULES.tick(room,18000);
  const b=browser({room,seat:p.id,defer:true});
  b.requests[0].reply(200,{lastSeq:98,peerAway:true});await flush();
  assert.match(b.el('objective').textContent,/통풍구.*한 번 더/);
  assert.match(b.el('partner').textContent,/동료 연결/);
  assert.doesNotMatch(b.el('toast').textContent,/1-B|13번/);
  b.key('KeyE');await flush();
  assert.equal(b.requests[1].packet.action,'knock');
  assert.equal(b.requests[1].packet.seq,99);
  assert.equal(room.lockup.noteAt,room.tickAt);
  assert.equal(room.lockup.firstKnockAt,1200);
  assert(p.trapped && !room.mystery.roll.vent);
});
test('a returning host sees the existing code until the other player arrives',async()=>{
  const room=RULES.create('coop',1000),b=browser({room,defer:true});
  b.el('party').onclick();b.requests[0].reply();await flush();
  assert.match(b.el('dialog').innerHTML,/동료 기다리는 중.*AB235/);
  assert.doesNotMatch(b.el('dialog').innerHTML,/joinForm|data-do="reconnect"/);
  RULES.addPlayer(room,1200);await b.sync();
  assert.equal(b.peek().game.phase,'active');assert.equal(b.peek().panel,'');
  assert.deepEqual(b.requests.map(r=>r.path),['/api/sync','/api/sync']);
});
test('a transient failure keeps the original seat available by button or matching code, even in a locker',async()=>{
  const room=atModel('coop'),b=browser({room,defer:true});
  b.requests[0].fail(new Error('offline'));await flush();
  assert.match(b.el('toast').textContent,/2인 협동/);
  b.el('party').onclick();b.choose('reconnect');
  b.requests[1].reply(503);await flush();
  assert.match(b.el('dialog').innerHTML,/다시 시도.*<\/section>/);
  assert(b.tab.has('old-school-session'));
  b.join(' ab235 ');room.players.p1.trapped=true;
  b.requests[2].reply();await flush();
  assert.equal(b.peek().panel,'');assert.match(b.el('toast').textContent,/사물함/);
  assert(b.requests.every(r=>r.path==='/api/sync' && r.packet.token==='seat-only' && !r.packet.action));
});
test('a closed lobby ignores late replies and expired seats cannot hide the normal join form',async()=>{
  for(const code of [403,404,410]){
    const b=browser({room:atModel('coop'),defer:true});
    b.el('party').onclick();b.choose('close');b.el('party').onclick();b.choose('reconnect');
    b.requests[0].reply();await flush();
    assert.equal(b.peek().panel,'party');assert.equal(b.peek().game,null);
    b.requests[1].reply(code);await flush();
    assert(!b.tab.has('old-school-session'));assert.match(b.el('dialog').innerHTML,/joinForm.*만료/);
    assert.doesNotMatch(b.el('dialog').innerHTML,/data-do="reconnect"/);
    b.join('AB235');assert.equal(b.requests.at(-1).path,'/api/join');await flush();
  }
});
test('solo play cannot be interrupted by a late room, and the public solo build never attempts a lookup',async()=>{
  const room=atModel('coop'),b=browser({room,defer:true});
  b.el('continueSolo').onclick();b.requests[0].reply();await flush();
  assert.equal(b.peek().game.mode,'solo');assert(b.tab.has('old-school-session'));
  assert.equal(browser({room,defer:true,pages:true}).requests.length,0);
});

test('a real science seal saves the entrance first, then shows both captions over 3.8 seconds',()=>{
  const b=browser({saved:atModel()});
  b.document.pointerLockElement=b.el('scene');b.key('KeyE');
  const saved=JSON.parse(b.storage.get(slot));
  assert.equal(saved.day,2);assert.equal(saved.players.p1.floor,1);assert(saved.science.sealed);
  assert.equal(b.document.pointerLockElement,null);
  assert(b.el('hud').hidden && b.el('pause').hidden && b.el('dayNotice').hidden);
  assert.match(b.el('dialog').innerHTML,/흰 천 아래/);
  b.key('KeyE',true);b.key('KeyM');b.key('KeyW');b.el('pause').onclick();b.emit('pointerlockchange');
  for(let i=0;i<456;i++)b.frame(1000+i*1000/120);
  assert.equal(b.peek().panel,'shroud');assert.equal(b.draws.length,114);
  assert.equal(b.draws[0].shroud,0);assert(b.draws.every(d=>d.shroud<3800 && !d.peers));
  assert.match(b.el('shroudCaption').textContent,/피아노와 두 조각으로 찢긴 부적/);
  assert.equal(b.peek().game.players.p1.z,saved.players.p1.z);
  b.frame(4800);
  assert.equal(b.draws.at(-1).shroud,undefined);assert.equal(b.peek().panel,'');
  assert(!b.el('hud').hidden && !b.el('pause').hidden && !b.el('dayNotice').hidden);
  assert.equal(b.el('dayTitle').textContent,'2일차');
  const resumed=browser({saved});resumed.frame(1000);
  assert.equal(resumed.peek().panel,'');assert.equal(resumed.draws[0].shroud,undefined);
});

test('shroud hides with the page, supports all skips and respects reduced motion',()=>{
  for(const action of ['Space','KeyE','Escape','skipShroud']){
    const b=browser({saved:atModel()});b.key('KeyE');b.frame(100);b.frame(700);
    b.hide(true);b.frame(9000);b.hide(false);b.frame(10000);
    assert.deepEqual(b.draws.map(d=>d.shroud),[0,600,600]);
    if(action==='skipShroud')b.choose(action);else b.key(action);
    b.key('Escape',true);b.frame(10001);
    assert.equal(b.peek().panel,'');assert.equal(b.draws.at(-1).shroud,undefined);
    assert.equal(b.el('dayTitle').textContent,'2일차');
  }
  const b=browser({saved:atModel(),reduced:true});b.key('KeyE');b.frame(100);
  assert.equal(b.peek().panel,'');assert.equal(b.draws[0].shroud,undefined);
  assert.equal(b.el('dayTitle').textContent,'2일차');
});

test('no cloth, music practice and a fresh exploration never trigger a seal shot',()=>{
  const saved=atModel();saved.items.cloth=false;
  const b=browser({saved});b.key('KeyE');b.frame(100);
  assert.equal(b.peek().game.day,1);assert.equal(b.peek().panel,'');
  b.choose('musicPractice');b.frame(500);
  assert(b.peek().game.practice && b.peek().game.day===2);
  const fresh=browser({saved:null});fresh.frame(500);
  assert(b.draws.concat(fresh.draws).every(d=>d.shroud===undefined));
});

test('a peer seal keeps syncing entrance poses and never replays on reconnect or while paused',async()=>{
  for(const state of ['active','paused','stale']){
    const room=atModel('coop'),b=browser({room});await flush();
    if(state==='paused')b.key('Escape');
    RULES.step(room,'p2',null,'use',room.tickAt+(state==='stale'?2300:100));
    assert.equal(room.day,2);
    await b.sync();b.frame(100);await flush();b.frame(1000);await flush();
    if(state==='active'){
      assert.deepEqual(b.draws.map(d=>d.shroud),[0,900]);
      assert.equal(b.requests.at(-1).packet.pose.floor,1);
      assert(b.requests.every(r=>!r.packet.pose || !('shroudMs' in r.packet.pose)));
      b.frame(3900);await flush();
    }else assert(b.draws.every(d=>d.shroud===undefined));
    assert.equal(b.peek().panel,state==='paused'?'pause':'');
    assert.equal(b.el('dayTitle').textContent,'2일차');
    const rejoined=browser({room});await flush();rejoined.frame(100);await flush();
    assert.equal(rejoined.draws[0].shroud,undefined);
  }
});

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
