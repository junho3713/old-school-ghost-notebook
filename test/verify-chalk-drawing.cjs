'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const W=require('../world.js'),R=require('../rules.js'),MYSTERY=require('../mystery.js');
const spot=W.spots.chalkCode;
const source=f=>fs.readFileSync(require.resolve('../'+f),'utf8');
const lib=source('chalk-paths.js')+'\n'+source('music-board.js');
const {boardClock,chalkTrail,makeMusicBoard}=vm.runInNewContext(lib+
  ';({boardClock,chalkTrail,makeMusicBoard})',{MYSTERY});

test('each chalk tip moves between strokes without writing in mid-air',()=>{
  const signatures=new Set();
  for(const name of [...R.pitches,'mirror']){
    const {sample,pieces}=chalkTrail(name);
    assert(pieces.length>25);
    assert.equal(sample(0).count,0);
    assert.equal(sample(1).count,pieces.length);
    signatures.add(JSON.stringify(pieces));
    let count=0,lifted=false;
    for(let j=0;j<=400;j++){
      const p=sample(j/400);
      assert(p.count>=count && p.count<=pieces.length);
      if(p.lift>.01)lifted=true;
      if(!p.lift && p.count>0){
        const {a,b}=pieces[p.count-1];
        const gap=Math.min(Math.hypot(b.x-p.x,b.y-p.y),Math.hypot(a.x-p.x,a.y-p.y));
        assert(gap<.002,'tip left the fresh mark on '+name);
      }
      count=p.count;
    }
    assert(lifted);
  }
  assert.equal(signatures.size,8);
});

function room(m){
  let buffers=0;
  function build(draw){
    const mesh={count:0,buffer:++buffers};
    draw({asset:name=>mesh.asset=name,set(){},face(points,n,paint){
      mesh.count+=6;
      mesh.color??=paint;
    }});
    mesh.max=mesh.count;
    return mesh;
  }
  const render=makeMusicBoard(spot,build,8);
  return now=>{
    const frame={};
    render({day:2,mystery:m},{},now,(mesh,x,y,z,yaw,roll)=>{
      assert(Number.isFinite(x+y+z));
      assert(mesh.count>=0 && mesh.count<=mesh.max && mesh.count%6===0);
      const id=mesh.asset||(mesh.color==='#91a595'?'guide':mesh.color==='#a24033'?'drips':
        z>2.2?'first':z>2?'second':'third');
      frame[id]={x,y,z,yaw,roll,mesh:mesh.buffer,color:mesh.color,n:mesh.count};
    },W.floorHeight);
    frame.buffers=buffers;
    return frame;
  };
}

test('the felt clears the sink before the red note and drips, without a single-frame flash on resume',()=>{
  const m={chalkAt:1000,chalkNotes:['라','파'],mirrorAt:null,mirrorNote:''};
  const frame=room(m);
  assert(!frame(1000).first);
  const writing=frame(1800);
  assert(writing.first && !writing.second && !writing.third);
  assert(writing.chalkStub.y>W.floorHeight+1.42);
  const before=frame(6500);
  assert(before.first.n>writing.first.n && before.second && before.third);
  assert.equal(before.third.color,'#b6dbd8');
  assert(!before.drips);
  m.mirrorAt=7000;m.mirrorNote='시';
  const half=frame(7600);
  assert(half.third.n<before.third.n && half.third.n>0);
  assert.equal(half.feltEraser.roll,-Math.PI/2);
  for(const t of [7850,7920,8050,8220,8630]){
    assert(!frame(t).third,'red note flashed before the chalk returned');
    assert(!room(JSON.parse(JSON.stringify(m)))(t).third);
  }
  const red=frame(9120),done=frame(13100);
  assert.equal(red.third.color,'#e07158');
  assert(red.third.n<done.third.n && !red.drips && done.drips);
  assert.equal(done.first.mesh,before.first.mesh);
  assert.equal(done.second.mesh,before.second.mesh);
  assert.deepEqual(done.chalkStub,before.chalkStub);
  assert.deepEqual(done.feltEraser,before.feltEraser);
  const steady=frame(72000);
  assert.deepEqual(steady,done,'idle frames must reuse the same buffers');
});

test('the mirror may precede or overlap the first two notes without moving two tools at once',()=>{
  const m={chalkAt:1000,chalkNotes:['시','레'],mirrorAt:500,mirrorNote:'파'};
  const early=room(m);
  assert.equal(early(6210).third.color,'#e07158');
  assert.equal(early(6210).feltEraser.roll,0);
  m.mirrorAt=1400;
  assert.equal(early(5410).third.color,'#b6dbd8');
  assert.equal(boardClock(m,2500).contact,'chalk');
  assert.equal(boardClock(m,6690).contact,'felt');
  assert.equal(boardClock(m,7000).contact,'');
  assert.equal(boardClock(m,8300).contact,'chalk');
  assert.equal(boardClock(m,14000).contact,'');
  assert.equal(early(12500).third.color,'#e07158');
  delete m.chalkAt;delete m.mirrorAt;
  assert.equal(early(1400).third.color,'#e07158');
});

test('quiet preview, off-floor players and paused inspections never create chalk sounds',()=>{
  const client=source('client.js');
  const src=client.slice(client.indexOf('let chalkNoise'),client.indexOf('function ambient('));
  let starts=0;
  const state={game:{day:2,mystery:{chalkAt:123,mirrorAt:null,mirrorNote:''}},camera:{...spot},WORLD:W,
    document:{hidden:false},panel:'',netFail:false,sound:false,boardClock,connectShot(){},
    audioCtx:{state:'running',sampleRate:8000,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
      createGain:()=>({gain:{}}),createBufferSource:()=>({playbackRate:{},start(){starts++;}})}};
  const sound=vm.runInNewContext(src+';boardSound',state);
  sound(812);assert.equal(starts,0);
  state.sound=true;
  state.camera.floor=1;sound(812);
  state.camera.floor=2;state.panel='journal';sound(812);
  state.panel='';state.document.hidden=true;sound(812);
  state.document.hidden=false;sound(6000);
  assert.equal(starts,0);
  sound(812);sound(814);
  assert.equal(starts,1);
});
