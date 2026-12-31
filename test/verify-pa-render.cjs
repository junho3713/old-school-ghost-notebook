'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const load=name=>fs.readFileSync(require.resolve('../'+name+'.js'),'utf8');
const source=load('render');
const {paControlPose,paMixerView,paRack}=vm.runInNewContext(source+'\n({paControlPose,paMixerView,paRack})',{WORLD});
const desk=WORLD.floors[1].props.find(p=>p.type==='broadcast');
const close=(x,y)=>Math.abs(x-y)<1e-5;

test('the selected rocker moves first and every affected needle settles inside the correct printed sector',()=>{
  for(let previous=1;previous<=15;previous++)for(let last=0;last<4;last++){
    const mask=previous^[3,7,14,12][last],pa={mask,previous,last};
    for(let i=0;i<4;i++){
      const pose=t=>paControlPose(pa,i,t),a=pose(0),b=pose(1),on=Boolean(mask&(1<<i));
      assert.equal(a.lit,Boolean(previous&(1<<i)));
      assert.equal(b.lit,on);
      assert.equal(b.rocker>0,on);
      assert(on?b.needle>.2 && b.needle<.8:b.needle<-.72 && b.needle>=-.82);
      assert.equal(pose(.05).press>0,i===last);
      if(i!==last)assert.deepEqual(pose(.05),a);
      if(Math.abs(i-last)>1)assert.deepEqual(pose(.33),a);
      else{
        assert.notEqual(a.rocker,b.rocker);
        assert.equal(pose(.5).rocker,b.rocker);
        assert(Math.abs(pose(.5).needle-b.needle)>.01);
        assert(Math.abs(pose(.9).needle-b.needle)<.015);
      }
    }
  }
  assert(!paControlPose(undefined,0).lit);
});

// Capture submitted vertices after the real mesh builder and GL state changes.
// Use the shader projection to test button hits independently of the UI math.
function scene(wide){
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
  const buffers={},u={};
  let vertices,draws,uploads=0;
  const gl=new Proxy({
    ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',UNSIGNED_INT:4,UNSIGNED_SHORT:2,
    getExtension:name=>name==='OES_element_index_uint'&&wide,
    createBuffer:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
    getAttribLocation:(_,k)=>['pos','norm','col','uv','surface'].indexOf(k),
    getUniformLocation:(_,k)=>k,
    bindBuffer:(k,b)=>buffers[k]=b,
    bufferData(k,data){buffers[k].data=data;uploads++;},
    bufferSubData(){uploads++;},
    vertexAttribPointer(i){if(i===0)vertices=buffers.array.data;},
    uniform2f:(k,...v)=>u[k]=v,uniform3f:(k,...v)=>u[k]=v,uniform4f:(k,...v)=>u[k]=v,
    viewport(...v){u.viewport=v;},
    drawElements(mode,count,size,byte){
      if(Math.abs(u.offset[0]-desk.x)>.75)return;
      const indices=buffers.elements.data;
      assert.equal(size,indices.BYTES_PER_ELEMENT);
      draws.push({vertices,indices:indices.subarray(byte/size,byte/size+count),...u});
    }
  },{get:(o,k)=>o[k]??noop});
  const canvas={width:1024,height:640,getContext:()=>gl};
  const renderer=vm.runInNewContext(['school-props','chalk-paths','music-board','mystery-art'].map(load).join('\n')+
    '\n'+source+'\ncreateSchoolRenderer(canvas)',
    {canvas,WORLD,RULES,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  const initial=uploads,game=RULES.create('solo',1000);
  game.day=2;game.science.sealed=true;
  return (camera,state,width,height)=>{
    draws=[];canvas.width=width;canvas.height=height;
    game.mystery.pa=state;
    renderer.draw(camera,game,[],'normal',1000);
    assert.equal(uploads,initial,'per-frame upload');
    return draws;
  };
}
function capPixels(draw,dpr,cssHeight){
  const {vertices:v,indices,offset:[ox,oy,oz],spin:[c,s,r,t],eye,scale,basis:[sy,cy,cp,sp],viewport:[x,y,w,h]}=draw;
  const points=[];
  for(const id of new Set(indices)){
    const k=id*13;
    if(v[k+11]!==-1)continue;
    const a=v[k]*r-v[k+1]*t;
    const dx=ox+a*c+v[k+2]*s-eye[0],dy=oy+v[k]*t+v[k+1]*r-eye[1],dz=oz-a*s+v[k+2]*c-eye[2];
    const forward=dx*sy+dz*cy,depth=forward*cp+dy*sp;
    points.push([(x+w*.5*(1+(dz*sy-dx*cy)*scale[0]/depth))/dpr,
      cssHeight-(y+h*.5*(1+(dy*cp-forward*sp)*scale[1]/depth))/dpr]);
  }
  assert.equal(points.length,4,'one printed rocker face');
  return points;
}
for(const wide of [false,true])test('PA hardware and touch targets stay aligned in the room and inspection, '+(wide?32:16)+'-bit',()=>{
  const render=scene(wide),active={previous:9,mask:14,last:1,at:1000,usedAt:null};
  const part=(draws,i,y)=>draws.find(d=>close(d.offset[0],desk.x+paRack.lane(i)) && close(d.offset[1],y));
  for(const [width,height,w,dpr] of [[320,670,300,2],[844,390,454,1],[1280,800,1060,1]]){
    const bounds={x:(width-w)/2,y:height*.44-w/4.3,w,h:w/2.15};
    const camera=paMixerView(bounds);
    for(const phase of [0,.18,.52,1]){
      const draws=render({...camera,paMixer:{phase,bounds,width,height}},active,width*dpr,height*dpr);
      for(let i=0;i<4;i++){
        const b=camera.buttons[i],pose=paControlPose(active,i,phase);
        assert(b.size>=44 && b.x-b.size/2>0 && b.x+b.size/2<width);
        if(i>0)assert(b.x-camera.buttons[i-1].x>b.size);
        const key=part(draws,i,paRack.switchY),needle=part(draws,i,paRack.needleY);
        assert(key && needle);
        assert(close(needle.spin[3],-Math.sin(pose.needle)));
        assert(close(key.spin[3],Math.sin(pose.rocker)));
        for(const [x,y] of capPixels(key,dpr,height))
          assert(Math.max(Math.abs(x-b.x),Math.abs(y-b.y))<b.size/2,'rocker missed its own hit area');
      }
      const lit=[0,1,2,3].filter(i=>paControlPose(active,i,phase).lit);
      assert.equal(draws.filter(d=>close(d.offset[2],desk.z-.021)).length,lit.length);
    }
  }
  const t=WORLD.spots.paMixer,camera={floor:t.floor,x:t.x,z:t.z,lamp:true,yaw:t.yaw,pitch:-.22};
  const before=render(camera,active,1024,640);
  const spent=render(camera,{...active,mask:0,usedAt:1000},1024,640);
  for(let i=0;i<4;i++)assert(part(spent,i,paRack.needleY).spin[3]>.6);
  const fuse=draws=>draws.find(d=>close(d.offset[1],1.304));
  assert.notEqual(fuse(before).vertices,fuse(spent).vertices);
});
