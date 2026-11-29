'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{}, elements=new Map(),notes=[];
function element(id){
  if(!elements.has(id))elements.set(id,{textContent:'',focus:noop,addEventListener:noop,setAttribute:noop,
    classList:{toggle:noop},querySelector:()=>element('useLabel'),querySelectorAll:()=>[]});
  return elements.get(id);
}
const context=vm.createContext({console,document:{getElementById:element,querySelectorAll:()=>[],addEventListener:noop},
  window:{addEventListener:noop},location:{protocol:'file:',search:''},URLSearchParams,performance:{now:()=>0},matchMedia:()=>({matches:false}),
  innerWidth:800,innerHeight:600,devicePixelRatio:1,requestAnimationFrame:noop,createSchoolRenderer:()=>({}),
  clearTimeout:noop,setTimeout:noop});
function source(name){return fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');}
for(const name of ['wash-entry','world','score-timing','mystery','rules'])vm.runInContext(source(name),context);
const harness=`globalThis.ui={
  enter(s,here,audio){game=s;camera={...here};audioCtx=audio;seat='p1';panel='';heardWash=false;},
  hear(ms){soloClock=ms;washroomSound(ms);},hud,map:openMap,journal:()=>journal(false),refresh:journalText,
  inspectPiano(){panel='piano';pianoStatus();}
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
clues.deskRead=true;ui.refresh();assert.match(element('journalText').textContent,/세 번/);
clues.broadcastRead=true;ui.refresh();assert.match(element('journalText').textContent,/흰 커튼/);
game.book='p2';ui.refresh();assert.doesNotMatch(element('journalText').textContent,/세 번|흰 커튼/);
game.book='p1';game.day=2;game.music.pattern=['라','미','솔'];ui.refresh();
assert.match(element('journalText').textContent,/□　·　□　·　□/);
clues.chalkNotes=['라','미'];ui.refresh();assert.match(element('journalText').textContent,/라　·　미　·　□/);
clues.mirrorNote='솔';ui.refresh();assert.match(element('journalText').textContent,/라　·　미　·　솔/);
assert(element('sealRubbing').hidden);
clues.sealRight=true;ui.refresh();
assert(!element('sealRubbing').hidden && element('leftScrap').hidden && !element('rightScrap').hidden);
game.book='p2';ui.refresh();assert(element('sealRubbing').hidden);
game.book='p1';game.music.progress=3;ui.inspectPiano();
assert(element('affix').disabled && element('pianoInfo').textContent.includes('왼쪽'));
clues.sealLeft=true;ui.inspectPiano();assert(!element('affix').disabled);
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
console.log('Minimal campaign HUD/map, acquired fragments, notebook holder, three-score reveal, knock/answer/failure gating, duplicate and idle-drip suppression passed.');
