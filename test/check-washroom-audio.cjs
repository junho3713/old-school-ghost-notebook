'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const world=require('../world.js');
const make=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../washroom-audio.js'),'utf8')+'\ncreateWashroomAudio');
const nodes=[], sources=[];
function param(){return {value:0,setValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;}};}
function node(extra={}){
  const n={connections:[],connect(to){this.connections.push(to);return to;},disconnect(){this.connections=[];},...extra};
  nodes.push(n);return n;
}
function source(){
  const s=node({frequency:param(),playbackRate:param(),start(){this.started=true;},stop(){this.stopped=true;}});
  sources.push(s);return s;
}
const ctx={sampleRate:24000,currentTime:0,state:'running',destination:node(),createGain:()=>node({gain:param()}),
  createStereoPanner:()=>node({pan:param()}),createBiquadFilter:()=>node({frequency:param(),Q:param()}),
  createBufferSource:source,createOscillator:source,createBuffer:(ch,len)=>({getChannelData:()=>new Float32Array(len)})};
const track=make(ctx,world);
const state={taps:[false,false],plugs:[false,false],stalls:[true,true],volumes:[0,0],waterAt:[0,0],entryOpen:true};
const ear={floor:1,x:1.4,z:3.65,yaw:Math.PI/2};
const update=(inside=true)=>{ctx.currentTime+=.07;track.update(state,ctx.currentTime*1000,ear,inside);};
const active=()=>sources.filter(s=>s.loop && !s.stopped);
update();assert.equal(sources.length,0);
state.taps[0]=true;update();assert.equal(active().length,1);
const first=active()[0],bus=first.connections[0].connections[0].connections[0];
const near=bus.gain.value,pan=bus.connections[0].pan.value;
ear.yaw+=Math.PI;update();assert(Math.abs(bus.connections[0].pan.value+pan)<1e-6);
ear.x=5.4;update();assert(bus.gain.value<near*.20);
state.taps[1]=true;update();assert.equal(active().length,2);
const count=sources.length;update();assert.equal(sources.length,count);
state.taps[0]=false;state.volumes[0]=.55;state.waterAt[0]=ctx.currentTime*1000;update();
assert.equal(active().length,2,'a full unstoppered bowl should drain after shutoff');
assert.equal(first.connections[0].connections[0].gain.value,0);assert(first.connections[2].connections[0].gain.value>0);
ctx.currentTime+=8;update();assert(first.stopped);
const from=sources.length;state.stalls[0]=false;update();assert(sources.length>from);
const once=sources.length;update();assert.equal(sources.length,once);
track.silence();assert.equal(active().length,0);assert.equal(nodes.filter(n=>n.connections.length).length,0);
update();assert.equal(sources.length,once+1,'resuming a faucet should only restore its flow');
Object.assign(ear,{x:4.7,z:7.9});update(false);assert.equal(active().length,0);
const outside=sources.length;state.taps[0]=true;state.stalls[1]=false;update(false);assert.equal(sources.length,outside);
state.entryOpen=false;update(false);assert(sources.length>outside,'entry slide should reach the threshold');
ear.floor=2;update(false);assert.equal(nodes.filter(n=>n.connections.length).length,0);
console.log('Two independent streams, stereo, distance, fill/drain tail, stall latch, threshold slide, snapshot deduplication, mute, resume and disposal passed.');
