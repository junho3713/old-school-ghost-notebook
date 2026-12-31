'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),R=require('../rules.js');

function dropped(from,floor,x,z){
  const s=R.create('solo',1000);
  s.eastOpen=true;s.mystery.bookFound=true;
  s.bookDrop={floor:from,x,z,room:WORLD.roomAt(from,x,z).id};
  Object.assign(s.players.p1,{floor,x,z,pitch:-1.25});
  return s;
}
function aim(s,x,z,y){
  const p=s.players.p1,dx=x-p.x,dz=z-p.z;
  const eye=(p.floor-1)*WORLD.floorHeight+WORLD.relativeHeight(p.floor,p.x,p.z)+1.59;
  p.yaw=Math.atan2(dx,dz);
  p.pitch=Math.max(-1.25,Math.atan2(y-eye,Math.hypot(dx,dz)));
}
const target=s=>R.context(s,'p1').target;
const use=s=>R.step(s,'p1',null,'use',s.tickAt+40,'book');

test('the same physical tread and landing are reachable from either arrival floor',()=>{
  for(const stair of WORLD.stairs)for(const from of [1,2]){
    for(const f of stair.flights){
      const x=(f.x1+f.x2)/2,step=(f.topZ-f.bottomZ)/f.steps;
      for(let i=0;i<f.steps;i++)for(const fraction of [.03,.97]){
        const z=f.bottomZ+(i+fraction)*step,s=dropped(from,3-from,x,z);
        assert(WORLD.canStand(from,x,z) && WORLD.canStand(3-from,x,z));
        assert.equal(target(s),'book',stair.id+' tread '+i);
        use(s);assert.equal(s.book,'p1');
      }
    }
    const s=dropped(from,3-from,stair.dividerX,1.3);
    assert.equal(target(s),'book');use(s);assert.equal(s.book,'p1');
  }
});

test('stacked slabs, the central railing, and the closed side of a stair mouth still block pickup',()=>{
  for(const stair of WORLD.stairs)for(const from of [1,2]){
    const f=stair.flights[from-1],x=(f.x1+f.x2)/2;
    const slab=dropped(from,3-from,x,stair.z2+.45);
    assert.notEqual(target(slab),'book');use(slab);assert.equal(slab.book,null);
    const z=stair.landing.z2+.35;
    for(const floor of [from,3-from]){
      const rail=dropped(from,floor,stair.dividerX-.44,z);
      rail.players.p1.x=stair.dividerX+.44;
      aim(rail,rail.bookDrop.x,z,WORLD.floorHeight/2+.1);
      assert.notEqual(target(rail),'book');use(rail);assert.equal(rail.book,null);
    }
    const edge=dropped(from,3-from,x,stair.z2-.14);
    edge.players.p1.z=stair.z2+.43;
    aim(edge,x,edge.bookDrop.z,(from-1)*WORLD.floorHeight+.1);
    assert.notEqual(target(edge),'book');use(edge);assert.equal(edge.book,null);
  }
});

test('the renderer and interaction ray use the top of the same step when descending from 2-B',()=>{
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop}),offsets=[];
  const gl=new Proxy({getExtension:()=>null,createBuffer:()=>({}),
    getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_,id)=>id,
    uniform3f(id,...v){if(id==='offset')offsets.push(v);}
  },{get:(o,k)=>o[k]??noop});
  const src=['school-props','chalk-paths','music-board','mystery-art','render']
    .map(f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');
  const renderer=vm.runInNewContext(src+'\ncreateSchoolRenderer({width:800,height:450,getContext:()=>gl})',
    {WORLD,gl,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  const s=dropped(1,2,15.575,5.075),p=s.players.p1;
  p.z=5.78;
  const flight=WORLD.stairs[0].flights[1],step=(flight.topZ-flight.bottomZ)/flight.steps;
  const z=flight.bottomZ+7.5*step,y=flight.base+8*flight.rise/flight.steps;
  aim(s,p.x,z,y+.10);
  renderer.draw(p,s,[],'normal',s.tickAt);
  assert(offsets.some(([a,b,c])=>a===p.x && Math.abs(b-y-.03)<1e-6 && Math.abs(c-z)<1e-6));
  assert.equal(target(s),'book');
  p.yaw+=Math.PI;assert.notEqual(target(s),'book');
  p.yaw-=Math.PI;use(s);assert.equal(s.book,'p1');
});
