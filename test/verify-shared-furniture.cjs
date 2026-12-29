'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const source=['school-props','chalk-paths','music-board','mystery-art','render']
  .map(f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');
const names=['pos','norm','col','uv','surface','placement','finishAndHeight'];

// Track WebGL attribute pointers, including the owning buffer. An ELEMENT
// buffer rebind must not change the source of either per-instance attribute.
function sample(wide){
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
  const enabled=new Set(),divisors=[],pointers=[],buffers={},visible=[],frames=[];
  let uploads=0,bytes=0,spin,offset,draws=0,triangles=0,largest=0;
  function normalDraw(kind,count){
    assert.notEqual(spin[2],-2);
    assert.equal(enabled.size,5);
    for(const i of [5,6])assert(!divisors[i]);
    draws++;triangles+=count/3;
  }
  const ext={
    vertexAttribDivisorANGLE(a,n){divisors[a]=n;},
    drawElementsInstancedANGLE(kind,count,size,start,instances){
      assert.equal(spin[2],-2);
      assert.equal(enabled.size,7);
      assert.equal(start,0);
      assert.equal(buffers.elements.data.length,count);
      assert.equal(size,buffers.elements.data.BYTES_PER_ELEMENT);
      const row=pointers[5],paint=pointers[6],model=pointers[0].data;
      assert.equal(row.data,paint.data);
      assert.equal(row.start+4,paint.start);
      assert.notEqual(model,row.data);
      for(const i of [5,6]){
        assert.equal(divisors[i],1);
        assert.equal(pointers[i].stride,32);
        assert.equal(pointers[i].n,4);
      }
      for(let n=0;n<instances;n++){
        const p=row.start+n*8;
        const [c,s,x,z,r,g,b,y]=row.data.subarray(p,p+8);
        assert.ok(Math.abs(c*c+s*s-1)<.00001);
        assert.ok([r,g,b].every(v=>v>0&&v<=1));
        assert(Number.isFinite(x+z+y));
        visible.push([x,z,c,s,y,offset[1],count/3,r,g,b]);
      }
      draws++;triangles+=count*instances/3;
      largest=Math.max(largest,instances);
    }
  };
  const gl=new Proxy({ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',UNSIGNED_INT:4,UNSIGNED_SHORT:2,
    getExtension:name=>name==='ANGLE_instanced_arrays'?ext:name==='OES_element_index_uint'&&wide,
    createBuffer:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
    getAttribLocation:(_,name)=>names.indexOf(name),getUniformLocation:(_,name)=>name,
    bindBuffer:(target,b)=>buffers[target]=b,
    bufferData(target,data){buffers[target].data=data;uploads++;bytes+=data.byteLength;},
    enableVertexAttribArray:a=>enabled.add(a),disableVertexAttribArray:a=>enabled.delete(a),
    vertexAttribPointer(i,n,type,normal,stride,byte){pointers[i]={data:buffers.array.data,n,stride,start:byte/4};},
    uniform4f(k,...v){if(k==='spin')spin=v;},uniform3f(k,...v){if(k==='offset')offset=v;},
    drawElements:normalDraw,drawArrays:(mode,start,n)=>normalDraw(mode,n)
  },{get:(obj,k)=>obj[k]??noop});
  const renderer=vm.runInNewContext(source+'\ncreateSchoolRenderer({width:1080,height:650,getContext:()=>gl})',
    {gl,WORLD,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  const initial=uploads;
  // The previous 32-bit baked path uploaded 54,229,412 bytes on this map.
  assert.ok(bytes<45*1024*1024,'static geometry bytes '+bytes);
  const game=RULES.create('solo',1000);
  game.mystery.ragSpot='ragRack';
  function view(floor,x,z,yaw,pitch=-.11){
    draws=triangles=visible.length=0;
    renderer.draw({floor,x,z,yaw,pitch,lamp:true},game,[],'normal',1500);
    assert.equal(enabled.size,5);
    assert.equal(uploads,initial);
    frames.push([triangles,visible.slice()]);
  }
  for(const [floor,x,z,yaw] of [[1,13,9.3,1.57],[1,2,9.4,1.57],[2,49,9.1,-1.57],[1,32.3,5.97,1.99],[2,4.36,8.78,1.46]]){
    view(floor,x,z,yaw);
    assert.ok(draws<60,'excess draw calls '+draws);
    assert.ok(triangles>20000&&triangles<183000);
  }
  let inspected=0;
  for(const floor of [1,2])for(const p of WORLD.floors[floor].props){
    if(!(p.pupil||p.type==='chair'))continue;
    const room=WORLD.floors[floor].rooms.find(r=>r.id===p.room);
    const side=p.x-room.x1<1.4?1:-1;
    view(floor,p.x+side*1.25,p.z,-side*Math.PI/2,-.6);
    const n=visible.filter(([x,z,c,s,y,base])=>Math.hypot(x-p.x,z-p.z)<.00001&&
      Math.abs(c-Math.cos(p.yaw))<1e-6&&Math.abs(s-Math.sin(p.yaw))<1e-6&&y===0&&base===(floor-1)*WORLD.floorHeight);
    assert.equal(n.length,1,'lost or duplicated '+JSON.stringify(p));
    if(p.pupil){
      const tone=[0xa78158,0x93704c,0xaa8155,0x8e6848][Math.round(p.x*19+p.z*21)%4];
      assert.deepEqual(n[0].slice(-3).map(v=>Math.round(v*255)),[tone>>16,(tone>>8)&255,tone&255]);
    }
    inspected++;
  }
  assert.ok(inspected>80&&largest>=13);
  // Keep both staircases and both sides of the foyer in the performance
  // sample. Count what the game submits, independent of GPU speed.
  const sweep=[];
  for(const f of [1,2]){
    let total=0,peak=0,n=0;
    for(const x of [2,5,9,13,16,19,23,27,32,37,42,46,50,54]){
      for(const a of [.5,-.5,1,.72,-.72])for(const z of [8.05,9.95]){
        view(f,x,z,Math.PI*a);
        total+=triangles;peak=Math.max(peak,triangles);n++;
        assert(draws<60 && triangles>0,'empty or fragmented corridor at '+[f,x,z,a]);
      }
    }
    const mean=Math.round(total/n);
    // Before occlusion at the floor slabs, means were 97,664 and 92,480.
    assert(mean<80000 && peak<185000,'corridor load '+[f,mean,peak]);
    sweep.push([mean,peak]);
  }
  if(wide)console.log('Corridor triangles [mean, peak], 140 views per floor',sweep);
  draws=triangles=visible.length=0;
  renderer.draw(WORLD.title,null,[],'normal',1500);
  assert(triangles>30000 && triangles<80000,'title scene triangles '+triangles);
  if(wide)console.log('Title triangles',triangles);
  return {bytes,frames};
}

test('shared furniture keeps every seat, projected finish, storey and draw state with both index widths',()=>{
  const wide=sample(true),short=sample(false);
  assert.deepEqual(wide.frames,short.frames);
  console.log('Static scene uploads (32-bit / 16-bit)',wide.bytes,short.bytes);
});
