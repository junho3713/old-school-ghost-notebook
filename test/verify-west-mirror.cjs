'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const read=name=>fs.readFileSync(require.resolve('../'+name+'.js'),'utf8');
const reflect=vm.runInNewContext(read('render')+';rollReflection',{WORLD});
const print=vm.runInNewContext(read('mirror-print')+';drawRollInk');

test('the three clickable mirror marks project onto material 13 on phone and desktop',()=>{
  const glass=WORLD.rollGlass,spot=WORLD.spots.rollMirror;
  const plane=WORLD.floors[2].props.find(p=>p.kind==='mirror'||p.type==='mirror');
  assert(Math.abs(plane.x+plane.d/2+.019-spot.targetX)<.0001);
  for(const [w,h] of [[390,844],[320,568],[844,390],[568,320],[1080,650],[2560,1080]]){
    const {camera:v,buttons}=WORLD.rollView(w,h);
    assert.equal(v.yaw,-Math.PI/2);assert.equal(v.pitch,0);assert.equal(v.floor,2);
    assert(!v.lamp);assert.equal(buttons.length,3);
    const scale=.74*h/(v.x-spot.targetX);
    for(const [i,{x,y,size}] of buttons.entries()){
      assert(size>=44 && x>size/2 && x+size/2<w && y+size/2<h*.815);
      if(i)assert(x-size>buttons[i-1].x);
      const z=v.z-(x-w*.5)/scale,above=v.eyeHeight-(y-h*.5)/scale;
      assert(Math.abs(above-glass.choices)<1e-6);
      assert(Math.abs(z-(spot.targetZ+(1-i)*glass.span/3))<1e-6);
      assert(Math.abs(z-plane.z)+size/(2*scale)<(plane.w-.077)/2);
    }
  }
});

test('glass lettering is deterministic, writes the supplied order and does not infer the answer',()=>{
  function stamp(letters,order){
    const lines=[];
    const c=new Proxy({fillText:(text)=>lines.push(text)},{get:(o,k)=>o[k]??(()=>{})});
    print(c,letters,order);
    return lines.filter((_,i)=>i%2===0);
  }
  for(const name of WORLD.nameTag.roster){
    assert.deepEqual(stamp([...name],[]),[...name]);
    assert.deepEqual(stamp([...name],[2,0]),[name[2],name[0],name[0],name[1],name[2]]);
  }
});

function pair(){
  const s=R.create('coop',5000);R.addPlayer(s,5000);
  s.day=2;s.science.sealed=true;s.music.sealed=true;
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;
  const r=s.mystery.roll;
  r.letters=[...r.pupil];
  const t=WORLD.spots.rollMirror;
  for(const p of Object.values(s.players))
    Object.assign(p,{x:t.x,z:t.z,floor:2,yaw:-Math.PI/2,pitch:-.09,lamp:false});
  return s;
}

test('the witness sees an approach for each mark but cannot see or send the name',()=>{
  const s=pair();
  let distance=Infinity;
  for(let i=0;i<=3;i++){
    for(const id of ['p1','p2']){
      R.step(s,id,{...s.players[id],rollMarks:i},'',s.tickAt+120);
    }
    const a=M.view(s,'p1'),b=M.view(s,'p2');
    const reader=b.players.p1;
    assert.equal(reader.rollMarks,i);
    assert.equal(b.players.p2.rollMarks,undefined);
    assert.deepEqual(b.mystery.roll.letters,['■','■','■']);
    assert(!JSON.stringify(b).includes(s.mystery.roll.pupil));
    const witness=reflect(b.mystery.roll,reader,undefined,s.tickAt);
    const local=reflect(a.mystery.roll,reader,i,s.tickAt);
    assert.equal(witness.distance,local.distance);assert(local.distance<distance);
    assert.equal(witness.ink,0);assert.equal(local.ink,1);
    distance=local.distance;
  }
  const p=s.players.p1;
  for(const away of [{away:true},{trapped:true},{lamp:true},{floor:1}]){
    assert(reflect(s.mystery.roll,{...p,...away},undefined,s.tickAt).distance>distance);
  }
  for(const pose of [{},{rollMarks:'2'},{rollMarks:4},{rollMarks:-1},{rollMarks:1.5},
    {rollMarks:3,lamp:true},{rollMarks:2,lamp:false,yaw:Math.PI/2}]){
    const current={...p};delete current.rollMarks;
    R.step(s,'p1',{...current,...pose},'',s.tickAt+120);
    assert.equal(p.rollMarks,undefined);
  }
});

test('both views share the wrong-call palm and the final raised hand, even after reloading',()=>{
  const s=pair(),r=s.mystery.roll;
  const start=s.tickAt;
  R.step(s,'p1',null,'call:'+r.pupil,start);
  assert.equal(r.retryAt,start+3800);
  const pose=(at,n)=>reflect(structuredClone(r),null,n,at);
  assert.equal(pose(start,3).palm,0);
  for(const n of [3,undefined]){
    assert.equal(pose(start+700,n).palm,1);
    assert.equal(pose(start+700,n).ink,0);
    assert(pose(start+700,n).distance<.5);
    assert.equal(pose(start+3799,n).hand,0);
  }
  const end=r.retryAt;
  R.step(s,'p1',null,'call:'+r.letters.slice().reverse().join(''),end);
  assert(r.released);
  for(const n of [3,undefined]){
    assert.equal(pose(end,n).hand,0);
    assert.equal(pose(end+780,n).hand,1);
    assert.equal(pose(end+780,n).fade,1);
    assert.equal(pose(end+2450,n).fade,0);
    assert.equal(pose(end+2450,n).ink,0);
  }
});
