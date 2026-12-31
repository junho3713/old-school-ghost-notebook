'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const src=['chalk-paths','music-board','mystery-art'].map(f=>
  fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');
const make=vm.runInNewContext(src+';makeInvestigationProps',{MYSTERY:M});
const tile=W.spots.stallKey,cloth={},portal={};
const variants=['ragRack','ragStall1','ragStall2'];
const mesh=()=>{
  const faces=[],assets=[];
  return new Proxy({
    asset:id=>assets.push(id),
    face:(points,normals,tint,material,emit)=>faces.push({points,normals,tint,material,emit}),
    finish:()=>({faces,assets})
  },{get:(o,k)=>o[k]??(()=>{})});
};
const scene=make(W,mesh,()=>[0,0,1,1],{paper:7,glass:6},[null,new Map([['restroom',portal]])]);
function setup(ragSpot){
  const s=R.create('solo',1000);
  Object.assign(s.mystery,{ragSpot,keyTaken:true,keyRevealed:true});
  return s;
}
function frame(s,view=()=>true,camera=tile){
  const patches=[],draws=[];
  scene.draw(camera,s,(model,x,y,z,yaw)=>{
    draws.push(model);
    if(y===0 && model?.faces?.length && model.faces.every(f=>f.points.every(p=>p[1]<.012)))
      patches.push({model,x,z,yaw});
  },2000,null,cloth,view);
  return {patches,draws};
}

test('the key precedes the loose fibres and picking up the cloth removes every patch',()=>{
  for(const id of variants){
    const s=setup(id);
    s.mystery.keyTaken=false;
    const before=frame(s);
    assert(!before.patches.length);
    assert(before.draws.some(m=>m?.assets?.includes('cabinetKey')));
    s.mystery.keyTaken=true;
    const loose=frame(s);
    assert(!loose.draws.some(m=>m?.assets?.includes('cabinetKey')));
    assert(loose.draws.includes(cloth));
    assert(loose.patches.length>=3 && loose.patches.length<=4);
    assert.equal(frame(s).patches[0].model,loose.patches[0].model,'do not rebuild on each frame');
    s.items.cloth=true;
    assert(!frame(s).patches.length && !frame(s).draws.includes(cloth));
    s.items.cloth=false;s.day=2;
    assert(!frame(s).patches.length);
  }
});

test('each close-up fits the inspection tile and preserves the distinctive material of its clue',()=>{
  for(const id of variants){
    const s=setup(id);
    const {patches}=frame(s);
    const primary=patches.find(p=>p.x===tile.targetX && p.z===tile.targetZ);
    assert(primary);
    const target=W.spots[id];
    assert(patches.some(q=>Math.hypot(q.x-target.targetX,q.z-target.targetZ)<.55));
    for(const {model,x,z} of patches){
      assert.equal(W.roomAt(1,x,z)?.id,'restroom');
      for(const {points,normals,emit} of model.faces){
        assert(!emit,'fibres must respond to ordinary light');
        assert(normals.flat().every(Number.isFinite));
        for(const [u,y,v] of points){
          assert(Math.abs(u)<.15 && Math.abs(v)<.12 && y>0 && y<.012);
          assert(Math.hypot(u,v)<.16,'strand extends outside its culling radius');
        }
      }
    }
    const {faces}=primary.model;
    assert(faces.some(f=>f.tint==='#fff8e5'));
    assert.equal(faces.some(f=>f.material===6),id==='ragStall2');
    assert.equal(faces.some(f=>f.tint==='#656660'),id==='ragRack');
    if(id==='ragStall1'){
      const scattered=patches.filter(q=>q.x<tile.targetX).sort((a,b)=>b.x-a.x);
      assert(scattered.at(-1).model.faces.length>scattered[0].model.faces.length);
    }
  }
});

test('each group is culled at the washroom doorway, by view, and at distance',()=>{
  for(const id of variants){
    const s=setup(id);
    const local=frame(s,b=>b.indoor && b.portal===portal &&
      b.x1<tile.targetX && b.x2>tile.targetX && b.z1<tile.targetZ && b.z2>tile.targetZ);
    assert.equal(local.patches.length,1);
    assert.equal(local.patches[0].x,tile.targetX);
    assert(!frame(s,()=>false).patches.length);
    assert(!frame(s,()=>true,W.spots.broadcastLog).patches.length);
    assert(!frame(s,()=>true,W.spots.mannequin).patches.length);
    s.practice=true;
    assert(!frame(s).patches.length);
  }
});
