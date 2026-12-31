'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js'),MYSTERY=require('../mystery.js');
const client=fs.readFileSync(require.resolve('../client.js'),'utf8');
const noop=()=>{},flush=()=>new Promise(resolve=>setImmediate(resolve));

// Run the unmodified client with a controllable display and count actual draw calls.
function browser({save,room}={}){
  const nodes=new Map(),events=new Map(),draws=[],requests=[];
  let next,now=0;
  function el(id){
    if(!nodes.has(id))nodes.set(id,{textContent:'',focus:noop,pause:noop,setAttribute:noop,
      classList:{toggle:noop},querySelector:()=>el(id+'Child'),querySelectorAll:()=>[],
      addEventListener:(name,fn)=>events.set(id+name,fn)});
    return nodes.get(id);
  }
  const listen=(name,fn)=>events.set(name,fn);
  const document={hidden:false,getElementById:el,querySelectorAll:()=>[],addEventListener:listen};
  const storage=new Map();
  if(save)storage.set('old-school-solo-v1',JSON.stringify(save));
  const env={WORLD,RULES,MYSTERY,document,window:{addEventListener:listen},
    location:{protocol:room?'https:':'file:',search:'?muted=1'},URLSearchParams,AbortSignal,
    performance:{now:()=>now},innerWidth:960,innerHeight:540,devicePixelRatio:1,
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    sessionStorage:{getItem:()=>room?JSON.stringify({seat:'p1',code:'room',token:'test'}):null,removeItem:noop},
    matchMedia:()=>({matches:false}),setTimeout:noop,clearTimeout:noop,
    async fetch(path){
      assert(room);assert.equal(path,'/api/sync');requests.push(now);
      return {ok:true,json:async()=>({state:{...room,tickAt:room.tickAt+now}})};
    },
    requestAnimationFrame(fn){assert(!next,'only one frame must be queued');next=fn;},
    createSchoolRenderer:()=>({draw(view,game,peers,quality,clock){
      draws.push({now,clock,quality,yaw:view.yaw,turn:view.turn,study:view.study,peers:peers.length,
        keyAngle:view.keyAngle,sealFit:view.sealFit,traceElapsed:view.traceElapsed});
    }})};
  vm.runInNewContext(client,env);
  return {env,draws,requests,el,click:id=>el(id).onclick(),emit:name=>events.get(name)(),
    choose:dataset=>events.get('dialogclick')({target:{closest:()=>({dataset})}}),
    key:code=>events.get('keydown')({code,key:code,target:{tagName:'BODY',dataset:{}},preventDefault:noop}),
    frame(t){now=t;const fn=next;next=null;fn(t);assert(next);}};
}

test('normal and low quality keep their budgets on non-divisible refresh rates',()=>{
  for(const hz of [60,75,90,120,144]){
    const b=browser();
    for(let i=0;i<hz;i++)b.frame(1000+i*1000/hz);
    assert.equal(b.draws.length,12,'title at '+hz+' Hz');
    b.click('solo');
    for(const fps of [60,30]){
      if(fps===30)b.click('quality');
      b.draws.length=0;
      const start=fps===60?2000:4000;
      for(let i=0;i<2*hz;i++)b.frame(start+i*1000/hz);
      assert.equal(b.draws.length,2*fps,hz+' Hz at '+fps+' fps');
      b.draws.forEach(({now},i)=>assert(Math.abs(now-start-i*1000/fps)<1000/hz+.01));
    }
  }
});

test('input and solo time advance on skipped refreshes without a burst after a stall',()=>{
  const b=browser();b.click('solo');b.frame(1000);b.key('ArrowLeft');
  for(const t of [1005,1010,1015,1020])b.frame(t);
  assert.equal(b.draws.length,2);
  const [a,c]=b.draws;assert.equal(c.clock-a.clock,20);
  assert(Math.abs(c.yaw-a.yaw-.02*1.85)<1e-6);
  for(const t of [4400,4401,4412,4417])b.frame(t);
  assert.deepEqual(b.draws.slice(2).map(d=>d.now),[4400,4417]);
});

test('stationary solo overlays repaint once on entry, resize, app return and exit',()=>{
  for(const panel of ['pause','bookBtn','mapBtn']){
    const b=browser();b.click('solo');b.frame(1000);b.click(panel);b.frame(1001);
    for(let t=1010;t<4000;t+=10)b.frame(t);
    assert.equal(b.draws.length,2);
    b.env.innerWidth=740;b.emit('resize');b.frame(4000);b.frame(4210);
    assert.equal(b.el('scene').width,740);
    b.env.document.hidden=true;b.emit('visibilitychange');b.frame(4400);
    b.env.document.hidden=false;b.emit('visibilitychange');b.frame(9000);b.frame(9300);
    b.emit('focus');b.frame(9400);b.frame(9500);
    b.emit('pageshow');b.frame(9600);b.frame(9700);
    b.key('Escape');b.frame(9701);
    assert.deepEqual(b.draws.map(d=>d.now),[1000,1001,4000,9000,9400,9600,9701]);
    assert(b.draws.every(d=>d.clock===b.draws[0].clock));
    b.frame(9721);assert.equal(b.draws.at(-1).clock-b.draws[0].clock,20);
  }
});

test('the notebook still opens a live, rotatable close-up with its game clock paused',()=>{
  const save=RULES.create('solo',1000);
  save.book='p1';save.mystery.bookFound=true;save.mystery.keyTaken=true;
  const b=browser({save});b.click('continueSolo');b.click('bookBtn');b.frame(1000);
  b.choose({item:'stallKey'});b.frame(1001);b.choose({do:'turnRight'});b.frame(1051);b.frame(1101);
  assert.deepEqual(b.draws.map(d=>d.now),[1000,1001,1051]);assert.equal(b.draws[1].study,'stallKey');
  assert.notEqual(b.draws[1].turn,b.draws[2].turn);assert(b.draws.every(d=>d.clock===1000));
});

test('an idle key stays composited across refreshes and wakes for motion, resize and focus',()=>{
  for(const low of [true,false]){
    const save=RULES.create('solo',1000);
    save.book='p1';save.bookDrop=null;Object.assign(save.mystery,{bookFound:true,keyTaken:true});
    const b=browser({save});
    if(low)b.click('quality');
    b.click('continueSolo');b.click('bookBtn');b.choose({item:'stallKey'});
    for(let i=0;i<600;i++)b.frame(1000+i*1000/60);
    assert.equal(b.draws.length,1);
    assert.equal(b.draws[0].quality,low?'low':'normal');
    b.choose({do:'flipKey'});
    for(let i=0;i<61;i++)b.frame(11000+i*1000/60);
    assert(b.draws.some(d=>d.keyAngle>0 && d.keyAngle<Math.PI));
    assert.equal(b.draws.at(-1).keyAngle,Math.PI);
    const count=b.draws.length;
    b.frame(12100);assert.equal(b.draws.length,count);
    for(const [i,event] of ['resize','visibilitychange','focus','pageshow'].entries()){
      b.emit(event);b.frame(12200+i*200);b.frame(12300+i*200);
    }
    assert.equal(b.draws.length,count+4);
    assert(b.draws.every(d=>d.clock===b.draws[0].clock));
  }
});

test('mending stops repainting at rest but a rotation or shift of one scrap is visible',()=>{
  const save=RULES.createMusicPractice(1000);save.practice=false;
  save.mystery.sealFit={dy:2,turned:true,revision:0};
  const b=browser({save});b.click('continueSolo');b.click('bookBtn');b.choose({item:'sealPair'});
  b.frame(1000);b.frame(1200);assert.equal(b.draws.length,1);
  assert.equal(b.draws[0].sealFit.turn,Math.PI);
  b.choose({do:'rotatePaper'});b.frame(1400);b.frame(1650);
  assert(Math.abs(b.draws[1].sealFit.turn-Math.PI/2)<1e-6);
  assert.equal(b.draws.at(-1).sealFit.turn,0);
  b.choose({do:'raisePaper'});b.frame(1730);b.frame(1950);b.frame(2100);
  assert(b.draws.some(d=>d.sealFit.z>.026 && d.sealFit.z<.052));
  assert.equal(b.draws.at(-1).sealFit.z,.026);
  const count=b.draws.length;b.frame(3000);assert.equal(b.draws.length,count);
});

test('a footprint keeps developing for five seconds although the sheet itself does not turn',()=>{
  const save=RULES.create('solo',100),p=save.players.p1;
  save.book='p1';save.bookDrop=null;Object.assign(save.mystery,{bookFound:true,keyTaken:true});
  Object.assign(p,{x:14,z:9.6,lamp:true,yaw:Math.PI/2});
  RULES.tick(save,200);RULES.tick(save,save.bell.ringAt);
  const mark=RULES.dismissalTrail(save,1);
  p.yaw=Math.atan2(mark.targetX-p.x,mark.targetZ-p.z);
  p.pitch=Math.atan2(mark.targetY-1.59,Math.hypot(mark.targetX-p.x,mark.targetZ-p.z));
  RULES.tick(save,save.bell.endAt+50);
  const b=browser({save});b.click('continueSolo');b.click('use');
  for(const t of [0,1000,4000,5000,6000,7000])b.frame(t);
  assert.deepEqual(b.draws.map(d=>d.traceElapsed),[0,1000,4000,5000]);
});

test('the solo item cache never suppresses an online inspection or its sync',async()=>{
  const room=RULES.create('coop',1000);RULES.addPlayer(room,1000);
  room.book='p1';room.bookDrop=null;Object.assign(room.mystery,{bookFound:true,keyTaken:true});
  const b=browser({room});await flush();
  b.click('bookBtn');b.choose({item:'stallKey'});
  const before=b.requests.length;
  for(const t of [1000,1200,1400]){b.frame(t);await flush();}
  assert.deepEqual(b.draws.map(d=>d.study),['stallKey','stallKey','stallKey']);
  assert.equal(b.requests.length,before+3);
});

test('co-op pause, map and notebook continue drawing and syncing the other investigator',async()=>{
  const room=RULES.create('coop',1000);RULES.addPlayer(room,1000);
  const b=browser({room});await flush();
  for(const [i,panel] of ['pause','bookBtn','mapBtn'].entries()){
    const start=1000+i*1000;
    b.frame(start);await flush();b.click(panel);b.draws.length=0;
    const count=b.requests.length;
    for(const t of [1,51,101,151])b.frame(start+t);
    await flush();
    assert.equal(b.draws.length,4);assert(b.draws.every(d=>d.peers===1));
    assert(b.draws.at(-1).clock>b.draws[0].clock);assert(b.requests.length>count);
    b.key('Escape');
  }
});
