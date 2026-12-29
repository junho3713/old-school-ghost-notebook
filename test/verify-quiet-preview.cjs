// Exercise the actual client and audio factories without opening a browser or an audio device.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const src=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function storage(){
  const values=new Map();
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
}
const denied=new Proxy({},{get(){throw Error('Storage disabled');}});
const historyState=()=>({state:null,replaceState(s){this.state=s;}});
function load({search='',local=storage(),session=storage(),history=historyState(),hidden=false}={}){
  const elements=new Map(),listeners=new Map(),contexts=[];
  const el=id=>{
    if(!elements.has(id))elements.set(id,{id,muted:true,paused:true,plays:0,textContent:'',attrs:{},
      classList:{toggle(){}},focus(){},addEventListener(){},querySelector:()=>el(id+'Child'),querySelectorAll:()=>[],
      setAttribute(name,value){this.attrs[name]=value;},
      play(){this.plays++;this.paused=false;return Promise.resolve();},pause(){this.paused=true;}});
    return elements.get(id);
  };
  const document={getElementById:el,hidden,querySelectorAll:()=>[],addEventListener:(key,fn)=>listeners.set(key,fn)};
  function param(){return {value:0,setValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;},
    exponentialRampToValueAtTime(){},cancelScheduledValues(){}};}
  function node(){return {input:[],connect(q){q.input.push(this);return q;},disconnect(){this.detached=true;}};}
  class FakeContext {
    constructor(){contexts.push(this);this.destination=node();this.currentTime=1;this.state='running';this.voices=[];this.resumes=0;}
    // Leave state running to exercise an off/on while suspend is still queued.
    suspend(){return Promise.resolve();}
    resume(){this.resumes++;return Promise.resolve();}
    createGain(){return {...node(),gain:param()};}
    createDelay(){return {...node(),delayTime:{...param(),input:[]}};}
    createBiquadFilter(){return {...node(),frequency:param(),Q:param()};}
    createStereoPanner(){return {...node(),pan:param()};}
    createMediaElementSource(){return node();}
    createOscillator(){
      const voice={...node(),frequency:param(),stops:[],start(){},stop(t){this.stops.push(t);}};
      this.voices.push(voice);return voice;
    }
  }
  const sandbox={WORLD,RULES,document,location:{search,protocol:'file:'},localStorage:local,sessionStorage:session,history,
    URLSearchParams,performance,innerWidth:800,innerHeight:600,devicePixelRatio:1,console,
    matchMedia:()=>({matches:false}),setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},addEventListener(){},
    createSchoolRenderer:()=>({draw(){}}),AudioContext:FakeContext};
  sandbox.window=sandbox;
  const context=vm.createContext(sandbox);
  for(const file of ['theme.js','music.js','washroom-audio.js','client.js'])vm.runInContext(src(file),context,{filename:file});
  return {el,contexts,sound:()=>el('audio').attrs['aria-pressed']==='true',toggle:()=>el('audio').onclick(),
    visible(on){document.hidden=!on;listeners.get('visibilitychange')();}};
}
const markup=src('page.html');
// Exercise the encounter against a silent, in-memory buffer. There is no
// audio device in this test and a muted preview must not allocate a clip.
{
  let made=0,played=0,stopped=0;
  const game={phase:'active',lockup:{id:'p1',firstKnockAt:1000}};
  const ctx={game,sound:false,document:{hidden:false},panel:'',seat:'p1',
    readingSolo:()=>false,own:()=>({trapped:true}),connectShot:()=>()=>stopped++,
    audioCtx:{state:'running',sampleRate:24000,createBuffer(_,n){
      made++;const data=new Float32Array(n);return {getChannelData:()=>data};
    },createGain:()=>({gain:{}}),createBufferSource:()=>({start(){played++;}})}};
  const js=src('client.js');
  const exhale=vm.runInNewContext(js.slice(js.indexOf('let ventBreath'),js.indexOf('function lockerSound'))+'\nbreathSound',ctx);
  exhale(3120);assert.equal(made,0);
  ctx.sound=true;exhale(3010);exhale(3200);
  assert.equal(made,1);assert.equal(played,1);
  game.lockup.drivenAt=3230;exhale(3240);assert.equal(stopped,1);
  game.lockup={id:'p1',firstKnockAt:5000};exhale(7900);assert.equal(played,1);
  game.lockup={id:'p1',firstKnockAt:9000};exhale(11060);assert.equal(played,2);
  ctx.sound=false;exhale(11120);assert.equal(stopped,2);assert.equal(made,1);
}
for(const id of ['schoolTheme','schoolPiano']){
  const tag=markup.match(new RegExp('<audio id="'+id+'"[^>]*>'))[0];
  assert(tag.includes(' muted ') && !tag.includes('autoplay'));
}
const local=storage(),session=storage(),history=historyState();
const normal=load({local,session,history});
assert(normal.sound());assert.equal(normal.el('audio').textContent,'음향 켬');
normal.el('solo').onclick();assert.equal(normal.contexts.length,1);
const audio=normal.contexts[0];
assert.equal(audio.destination.input.length,1,'only the output gate may reach the device');
const master=audio.destination.input[0];assert.equal(master.input.length,2);
assert(normal.el('schoolTheme').plays>0 && normal.el('schoolPiano').plays>0);
normal.el('lightBtn').onclick();
const short=audio.voices.at(-1);assert(short.stops[0]>audio.currentTime);
normal.toggle();assert.equal(master.gain.value,0);assert(short.detached);
assert(normal.el('schoolTheme').paused && normal.el('schoolTheme').muted);
assert(normal.el('schoolPiano').paused && normal.el('schoolPiano').muted);
assert.equal(local.getItem('old-school-sound'),'off');
const reloaded=load({local,session,history});assert(!reloaded.sound());reloaded.el('solo').onclick();
assert.equal(reloaded.contexts.length,0);
normal.toggle();assert(normal.sound() && audio.resumes>0 && master.gain.value===1);
normal.visible(false);assert.equal(master.gain.value,0);assert(normal.el('schoolTheme').muted);
const prev=audio.voices.length;
normal.el('lightBtn').onclick();assert.equal(audio.voices.length,prev);
normal.visible(true);assert.equal(master.gain.value,1);
const preview=load({local,session,history,search:'?view=1&muted=1'});
assert(!preview.sound());assert.equal(preview.el('audio').textContent,'음향 끔');
preview.el('solo').onclick();preview.el('lightBtn').onclick();preview.el('use').onclick();
assert.equal(preview.contexts.length,0);assert.equal(preview.el('schoolTheme').plays+preview.el('schoolPiano').plays,0);
preview.toggle();assert(preview.sound() && preview.contexts.length===1);
preview.toggle();assert.equal(preview.contexts[0].destination.input[0].gain.value,0);
assert.equal(local.getItem('old-school-sound'),'on');assert(load({local}).sound());
assert(!load({local,search:'?muted=1'}).sound());
const fallbacks=storage(),h=historyState();
load({local:denied,session:fallbacks,history:h}).toggle();
assert(!load({local:denied,session:fallbacks,history:h}).sound());
const filePage=load({local:denied,session:denied,history:h});assert(filePage.sound());filePage.toggle();
assert(!load({local:denied,session:denied,history:h}).sound());
console.log('Silent mock verified default-on, persistent mute, blocked file storage, ?muted=1 isolation, zero preview playback, rapid toggles, hidden-tab mute and one shared output.');
