'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{}, elements=new Map(),notes=[];
function element(id){
  if(!elements.has(id))elements.set(id,{textContent:'',focus:noop,addEventListener(type,fn){this[type]=fn;},setAttribute(k,v){this[k]=v;},
    classList:{toggle:noop},querySelector:()=>element('useLabel'),querySelectorAll:()=>[]});
  return elements.get(id);
}
const context=vm.createContext({console,document:{getElementById:element,querySelectorAll:()=>[],addEventListener:noop},
  window:{addEventListener:noop},location:{protocol:'file:',search:''},URLSearchParams,performance:{now:()=>0},matchMedia:()=>({matches:false}),
  innerWidth:800,innerHeight:600,devicePixelRatio:1,requestAnimationFrame:noop,createSchoolRenderer:()=>({draw:noop}),
  clearTimeout:noop,setTimeout:noop});
function source(name){return fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');}
for(const name of ['wash-entry','world','score-timing','mystery','rules'])vm.runInContext(source(name),context);
const harness=`globalThis.ui={
  enter(s,here,audio){game=s;camera={...here};audioCtx=audio;seat='p1';panel='';heardWash=false;},
  hear(ms){soloClock=ms;washroomSound(ms);},hud,map:openMap,journal:()=>journal(false),refresh:journalText,
  inspectPiano(){panel='piano';pianoStatus();},
  inspectLid(back=false){panel='sealing';fitLid(back);},
  showReflection,pose,readingSolo,
  inspect,closeUp,
  bell(ms,enabled){soloClock=ms;sound=enabled;ambient(ms);hud(true);},
  turn(ms){const before=soloClock;drawFrame(ms);return soloClock-before;}
};`;
vm.runInContext(source('client').replace("  window.addEventListener('resize',sceneSize);",harness+"\n  window.addEventListener('resize',sceneSize);"),context);
const ui=context.ui,rules=context.RULES,world=context.WORLD,game=rules.create('solo',1000),clues=game.mystery;
ui.enter(game,game.players.p1);ui.hud(true);
assert.match(element('objective').textContent,/단서를 찾아/);assert.equal(element('chapter').textContent,'1일차');
assert(!elements.has('where'));assert.doesNotMatch(element('objective').textContent,/보건실|피아노|열쇠|청소대|과학실/);
ui.map();const plan=element('dialog').innerHTML;
assert(!/data-do="routes"|data-do="rings"|data-room=|<circle|<aside>|음악실 봉인 연습|심장|열쇠/.test(plan));
assert.match(plan,/2층/);assert.match(plan,/화장실/);
game.book='p1';clues.bookFound=true;ui.journal();
assert.match(element('journalText').textContent,/1-A 청소 당번/);assert.doesNotMatch(element('journalText').textContent,/세 번|열쇠|흰 커튼/);
const click=action=>element('dialog').click({target:{closest:()=>({dataset:{do:action}})}});
assert(element('question').hidden && !element('reflect').hidden);
assert(element('thoughtSheet').hidden && element('reflectMore').hidden);
element('dialog').scrollTop=410;
click('reflect');
assert.equal(element('dialog').scrollTop,0,'the question is visible from the bottom of the page');
assert.match(element('question').textContent,/복도.*\?/);
assert.equal(element('reflect')['aria-expanded'],'true');
assert(!element('reflectMore').hidden && element('thoughtDetail').hidden);
assert.equal(element('thoughtDetail').textContent,'');
click('reflectMore');
assert.equal(element('reflectMore')['aria-expanded'],'true');
assert.match(element('thoughtDetail').textContent,/칠판.*종이/);
ui.refresh();assert(!element('thoughtDetail').hidden,'refresh alone keeps the second reading');
click('reflectMore');assert(!element('question').hidden && element('thoughtDetail').hidden);
click('reflectMore');click('reflect');
assert(element('thoughtSheet').hidden && !element('thoughtDetail').textContent);
click('reflect');click('reflectMore');
assert.equal(ui.pose().lamp,game.players.p1.lamp,'reading must preserve the actual flashlight state');
assert(ui.readingSolo());
assert.equal(ui.turn(500),0);
assert.equal(ui.turn(24000),0,'reading a journal in solo does not consume the science or music deadline');
clues.deskRead=true;ui.refresh();assert.match(element('journalText').textContent,/화장실.*수도.*거울/);
assert.doesNotMatch(element('journalText').textContent,/세 번|두 번|손전등|두드리|03번/);
assert(element('question').hidden && !element('question').textContent,'new evidence closes the previous question');
assert(element('thoughtDetail').hidden && !element('thoughtDetail').textContent);
assert.equal(element('reflectMore')['aria-expanded'],'false');
clues.broadcastRead=true;ui.refresh();assert.match(element('journalText').textContent,/흰 커튼/);
click('reflect');click('reflectMore');assert(!element('thoughtDetail').hidden);
game.book='p2';ui.refresh();assert.doesNotMatch(element('journalText').textContent,/세 번|흰 커튼/);
assert(element('thoughtSheet').hidden && !element('thoughtDetail').textContent,'passing the book clears both readings');
ui.showReflection(true);
assert(element('reflect').hidden && element('question').hidden && !element('question').textContent);
game.book='p1';game.day=2;game.music.pattern=['라','미','솔'];ui.refresh();
assert.match(element('journalText').textContent,/□　·　□　·　□/);
clues.chalkNotes=['라','미'];ui.refresh();assert.match(element('journalText').textContent,/라　·　미　·　□/);
clues.mirrorNote='솔';ui.refresh();assert.match(element('journalText').textContent,/라　·　미　·　솔/);
element('foundNotes').hidden=true;
ui.inspectPiano();assert.equal(element('foundNotes').textContent,'');
element('foundNotes').hidden=false;
ui.inspectPiano();assert.match(element('foundNotes').textContent,/라　·　미　·　솔/);
clues.chalkNotes=[];ui.inspectPiano();
assert.match(element('foundNotes').textContent,/□　·　□　·　솔/);
assert.match(element('pianoInfo').textContent,/두 칸.*분필.*창가 쪽 칠판/);
clues.chalkNotes=['라','미'];clues.mirrorNote='';ui.inspectPiano();
assert.match(element('foundNotes').textContent,/라　·　미　·　□/);
assert.match(element('pianoInfo').textContent,/서윤이.*쪽지.*화장실 거울/);
assert.doesNotMatch(element('pianoInfo').textContent,/어제/);
clues.mirrorRead=true;ui.inspectPiano();
assert.match(element('pianoInfo').textContent,/마지막.*수도.*김.*화장실 거울/);
clues.mirrorNote='솔';game.music.steadyBy='p2';
ui.inspectPiano();assert.match(element('pianoInfo').textContent,/떨림이 멎었다.*수첩.*세 음/);
game.book='p2';ui.inspectPiano();
assert(element('fold').hidden && element('foundNotes').hidden && !element('foundNotes').textContent);
assert.match(element('pianoInfo').textContent,/수첩을 든 친구/);
game.book=null;ui.inspectPiano();assert.match(element('pianoInfo').textContent,/수첩을 찾아/);
game.music.steadyBy=null;
game.book='p1';ui.journal();
assert(element('sealRubbing').hidden);
clues.sealRight=true;ui.refresh();
assert(!element('sealRubbing').hidden && element('leftScrap').hidden && !element('rightScrap').hidden);
game.book='p2';ui.refresh();assert(element('sealRubbing').hidden);
game.book='p1';game.music.progress=3;ui.inspectPiano();
assert(element('affix').disabled && element('pianoInfo').textContent.includes('왼쪽'));
clues.sealLeft=true;ui.inspectPiano();assert(!element('affix').disabled);
clues.sealFit={turned:true,dy:2,revision:0};ui.inspectPiano();
assert.equal(element('affix').textContent,'부적 두 조각 맞추기');assert(!element('affix').disabled);
assert.match(element('pianoInfo').textContent,/어긋/);
clues.sealFit=null;ui.inspectPiano();assert.match(element('affix').textContent,/뚜껑/);
game.music.startedAt=200;
ui.inspectLid(true);
assert.doesNotMatch(element('sealHint').textContent,/→|찍을 순서/);
assert.match(element('sealHint').textContent,/세 무늬/);
assert.match(element('sealHint')['aria-label'],/왼쪽부터/);
ui.inspectLid(false);assert.doesNotMatch(element('sealHint')['aria-label'],/왼쪽부터/);
game.music.startedAt=0;
const practice=rules.createMusicPractice(100),music=practice.music;
ui.enter(practice,practice.players.p1);music.startedAt=200;ui.inspectPiano();
assert.match(element('pianoInfo').textContent,/메트로놈의 추.*건반의 떨림/);
music.progress=3;ui.inspectLid();
assert.match(element('sealHint').textContent,/부적 뒷면.*인장.*차례/);
assert.doesNotMatch(element('sealHint').textContent,/→/);
music.lastStamp={ok:false,index:0};ui.inspectLid();
assert.match(element('sealHint').textContent,/먹물.*뒷면.*첫 그림.*다시/);
ui.inspectLid(true);
assert.ok(element('sealHint').textContent.includes(rules.sealOrder(practice).map(i=>world.lid.names[i]).join(' → ')));
ui.enter(game,game.players.p1);
ui.journal();assert(!element('leftScrap').hidden && !element('rightScrap').hidden);
const pos=world.spots.washKnock;
const audio={state:'running',currentTime:0,destination:{},createOscillator:()=>({
  frequency:{},connect:noop,disconnect:noop,stop:noop,start(){notes.push(this.frequency.value);}
}),createGain:()=>({gain:{setValueAtTime:noop,exponentialRampToValueAtTime:noop},connect:noop,disconnect:noop})};
game.day=1;ui.enter(game,{x:pos.x,z:pos.z,floor:1},audio);game.washroom.taps[0]=true;ui.hear(100);
game.washKnockAt=200;ui.hear(200);ui.hear(1300);assert.deepEqual(notes,[146,234]);
game.washKnockAt=1600;clues.responseAt=4100;ui.hear(1600);ui.hear(3000);ui.hear(3590);
assert.deepEqual(notes,[146,234,146,234,112,96]);
clues.responseAt=0;clues.answerAt=4100;ui.hear(4100);assert.deepEqual(notes.slice(-2),[1140,735]);
clues.scareAt=4700;ui.hear(4700);assert.deepEqual(notes.slice(-2),[81,399]);
const count=notes.length;ui.hear(4710);assert.equal(notes.length,count);
ui.enter(game,{x:pos.x,z:pos.z,floor:1},audio);ui.hear(4780);assert.equal(notes.length,count,'reentry replayed old sounds');
assert(!notes.includes(1040),'idle drip should be suppressed while water runs');
const school=rules.create('solo',0),walker=school.players.p1;
Object.assign(walker,{x:14,z:9.6});school.mystery.keyTaken=true;rules.tick(school,100);
ui.enter(school,walker,audio);ui.bell(100,false);
assert(!element('bellCue').hidden);assert.match(element('bellCall').textContent,/멈춰/);
ui.bell(3700,false);assert.match(element('bellDetail').textContent,/10초/);assert.equal(notes.length,count);
for(let i=0;i<4;i++){
  ui.bell(3720+i*2500,true);ui.bell(3830+i*2500,true);
}
assert.equal(notes.filter(n=>n===428).length,4);
ui.bell(13700,false);assert.match(element('bellCall').textContent,/멎었다/);
ui.bell(16000,false);assert(element('bellCue').hidden);
// Facing +Z puts an approach from the east at the listener's left. A
// listener who turns around hears the same approaching steps on the right.
const steps=[],stereo={...audio,sampleRate:8000,
  createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
  createStereoPanner:()=>({pan:{},connect:noop,disconnect:noop}),
  createBufferSource:()=>({playbackRate:{},disconnect:noop,stop:noop,connect(node){this.out=node;},
    start(){steps.push(this.out.pan.value);}})};
const damp=rules.create('solo',0),still=damp.players.p1;
Object.assign(still,{x:14,z:9.4,yaw:0});damp.mystery.keyTaken=true;rules.tick(damp,500);
const start=damp.bell.ringAt;
rules.tick(damp,start);ui.enter(damp,still,stereo);
ui.bell(start,false);assert.equal(steps.length,0);
ui.bell(start+5,true);ui.bell(start+26,true);
assert.equal(steps.length,1);assert(steps[0]<-.7);
ui.bell(start+740*6,true);assert.match(element('bellCall').textContent,/왼쪽/);
ui.enter(damp,{...still,yaw:Math.PI},stereo);
ui.bell(start+740*7,true);assert.match(element('bellCall').textContent,/오른쪽/);
assert.equal(steps.length,3);assert(steps.at(-1)>.7);
ui.bell(start+740*8+500,true);assert.equal(steps.length,3,'stale footstep replayed');
ui.bell(start+740*9,false);assert.equal(steps.length,3);
ui.bell(damp.bell.endAt,false);assert.match(element('bellCall').textContent,/마지막 발자국/);
// Inspect the locker source -> panner -> gain chain without opening an audio device.
const shots=[],lockerAudio={...stereo,
  createStereoPanner:()=>({pan:{},disconnect:noop,connect(node){this.out=node;}}),
  createBufferSource:()=>({playbackRate:{},disconnect:noop,stop:noop,connect(node){this.out=node;},
    start(){
      shots.push({rate:this.playbackRate.value,pan:this.out.pan.value,gain:this.out.out.gain.value});
      this.onended();
    }})};
const pair=rules.create('coop',0);rules.addPlayer(pair,0);
const near={floor:2,x:world.lockup.x-2,z:world.lockup.z+1,yaw:0};
const latch=pair.lockup={id:'p2',caughtAt:100,knockAt:null,freedAt:null};
pair.players.p2.trapped=true;
ui.enter(pair,{...near,floor:1},lockerAudio);ui.bell(100,true);
ui.enter(pair,near,lockerAudio);ui.bell(150,true);
assert.equal(shots.length,0,'a floor-blocked cue must not replay upstairs');
latch.caughtAt=300;ui.bell(300,true);ui.bell(350,true);
latch.knockAt=900;ui.bell(900,true);ui.bell(950,true);
assert.equal(shots.length,2,'one close and one knock');
ui.enter(pair,{...near,x:world.lockup.x-9,yaw:Math.PI},lockerAudio);
latch.knockAt=1500;ui.bell(1500,true);
assert.ok(shots[1].pan<-.7 && shots[2].pan>.7);
assert.ok(shots[1].gain>shots[2].gain && shots[2].gain>0);
pair.players.p2.trapped=false;latch.freedAt=1700;ui.bell(1700,true);ui.bell(1740,true);
assert.deepEqual(shots.map(s=>s.rate),[.72,1,1,1.57],'opening takes precedence over the last knock');
ui.enter(pair,{...near,x:world.lockup.x-19},lockerAudio);
pair.lockup={id:'p1',caughtAt:2000};ui.bell(2000,true);
assert.equal(shots.length,4,'out of earshot');
pair.players.p1.trapped=true;
ui.enter(pair,{...world.spots.rescue,yaw:Math.PI/2},lockerAudio);
pair.lockup.knockAt=2600;ui.bell(2600,true);
assert.equal(shots[4].pan,0,'the captive hears the latch in the centre');
pair.lockup.knockAt=3200;ui.bell(3700,true);
pair.lockup.knockAt=3900;ui.bell(3900,false);ui.bell(4600,true);
assert.equal(shots.length,5,'old and muted events must stay silent');
const read=rules.create('solo',10);read.book='p1';read.mystery.bookFound=true;
ui.enter(read,read.players.p1);
for(const [id,paper] of Object.entries(context.MYSTERY.papers)){
  ui.inspect({examined:id,notice:paper.text});
  const html=element('dialog').innerHTML;
  assert(html.includes(paper.text)&&html.includes(paper.margin));
  assert.doesNotMatch(html,/세 번|두 번|손전등|형광등을 끄|약품장|작업대|실험대 끝/);
}
for(const id of ['deskMemo','broadcastLog','rollBook','rollTag','rollTape']){
  const original=ui.pose();
  ui.inspect({examined:id,notice:'<test>'});
  assert(ui.readingSolo());assert.deepEqual(ui.pose(),original);
  const view=ui.closeUp(),s=world.spots[id];
  assert.equal(view.floor,s.floor);assert(view.eyeHeight>s.targetY);
  assert(view.cropX<1 && view.cropY===1);
  assert.match(element('dialog').innerHTML,/&lt;test&gt;/);
}
context.innerWidth=420;context.innerHeight=860;
assert(ui.closeUp().cropX===1 && ui.closeUp().cropY<1);
const entry={examined:'rollBook',notice:'13번'};
read.mystery.roll.letters[0]=read.mystery.roll.pupil[0];
ui.inspect(entry,true);
assert.equal(ui.closeUp().registerElapsed,0);
assert.match(element('dialog').className,/followingPencil/);
const paused=read.tickAt;
context.performance.now=()=>2135;
assert.equal(ui.closeUp().registerElapsed,2135);assert.equal(read.tickAt,paused);
ui.inspect(entry);
assert.equal(ui.closeUp().registerElapsed,Infinity);
assert.doesNotMatch(element('dialog').className,/followingPencil/);
// Approaching with only the folded note is legal. The HUD keeps count
// of impacts already made without printing the answer next to the button.
const door=rules.create('solo',1000);
door.book='p1';door.bookDrop=null;
Object.assign(door.mystery,{deskRead:true,bookFound:true});
Object.assign(door.players.p1,{x:pos.x,z:pos.z,floor:pos.floor,yaw:pos.yaw,pitch:-.31,lamp:false});
for(const count of [1,2,3]){
  rules.step(door,'p1',null,'use',door.tickAt+650);
  assert.equal(door.mystery.knocks,count);
  ui.enter(door,door.players.p1);ui.hud(true);
  assert.equal(element('use').hidden,count===3);
  if(count<3){
    assert.equal(element('useLabel').textContent,'문 두드리기 · '+count+'번 울림');
    assert.doesNotMatch(rules.reflection(door,'p1',true),/세 번|셋|한 번 더|두 번 더/);
  }
}
console.log('Minimal campaign HUD/map, acquired fragments, notebook holder, three-score reveal, knock/answer/failure gating, duplicate and idle-drip suppression passed.');
