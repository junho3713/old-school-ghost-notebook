const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const load = name => fs.readFileSync(require.resolve('../'+name),'utf8');
const props = load('school-props.js');

test('Blender prop exports keep smooth shading, occlusion and deliberate hard edges',()=>{
  const pack=vm.runInNewContext(props+';SCHOOL_PROPS');
  const curved=new Set(['pupilDesk','dutyPC','dutyChair','phoneLamp','beamScale','janitor','linkLock','medChest',
    'chair','stockBottle','apothecary','flask','microscope','firstAid','pianoSeat',
    'testRack','bedRail','enamelTray','drawerPull','lockerPull','rolledDoor','paConsole','journal','gauze',
    'entryBench','hallClock','lockerCoat','wallFan','schoolCurtain','fireCabinet','deskGlobe']);
  for(const [name,blocks] of Object.entries(pack.models)){
    if(name in pack.figureAttributes)continue;
    const [points,faces]=blocks.map(s=>Buffer.from(s,'base64'));
    const surface=Buffer.from(pack.propAttributes[name],'base64');
    const count=points.length/6;
    assert.equal(count*4,surface.length,name);
    const directions=new Set();
    let dark=255,light=0;
    for(let i=0;i<surface.length;i+=4){
      const n=Math.hypot(surface.readInt8(i),surface.readInt8(i+1),surface.readInt8(i+2));
      assert.ok(Math.abs(n-127)<1,name+' invalid normal '+n);
      directions.add(surface.readUIntLE(i,3));
      dark=Math.min(dark,surface[i+3]); light=Math.max(light,surface[i+3]);
    }
    let smooth=0;
    for(let j=0;j<faces.length;j+=7){
      const a=faces.readUInt16LE(j),b=faces.readUInt16LE(j+2),c=faces.readUInt16LE(j+4);
      assert.ok(Math.max(a,b,c)<count&&faces[j+6]<pack.palette.length,name+' triangle range');
      const material=pack.palette[faces[j+6]][1];
      assert.ok(material<22||material>29,name+' must not use self-lit figure materials');
      if(surface.readUIntLE(a*4,3)!==surface.readUIntLE(b*4,3))smooth++;
    }
    if(curved.delete(name)){
      assert.ok(directions.size>20&&smooth>20,name+' lost its curved surface');
      // The convex door skin has no surrounding hardware in its collection.
      // A fully exposed surface should be bright, without baked-in dirt.
      if(name==='rolledDoor')assert.equal(dark,255);
      else assert.ok(light>dark,name+' lost local occlusion');
    }
    if(name==='stockBottle'){
      const positions=new Set();
      for(let i=0;i<points.length;i+=6)positions.add(points.readUIntLE(i,6));
      assert.ok(positions.size<count,'cap should have a separate normal at its rim');
    }
  }
  assert.equal(curved.size,0,'missing models '+[...curved].join(', '));
});

// Compare the actual drawn vertex sequence, including offsets into partially
// visible floors, for WebGL 1 with and without 32-bit element buffers.
function frameDigest(wide){
  const buffers={},hash=createHash('sha256');
  let wideCalls=0;
  const capture=(start,count,idx)=>{
    const src=buffers.array.data;
    assert.equal(count%3,0);
    const vertices=new Float32Array(count*13);
    if(idx){
      assert.ok(start+count<=idx.length);
      for(let j=0;j<count;j++){
        const i=13*idx[start+j];
        assert.ok(i+13<=src.length);
        vertices.set(src.subarray(i,i+13),13*j);
      }
    }else vertices.set(src.subarray(start*13,(start+count)*13));
    hash.update(vertices);
  };
  let power;
  const gl=new Proxy({
    getUniformLocation:(_,key)=>key,
    uniform4fv(key,values){if(key==='power[0]')power=Array.from(values);},
    ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',UNSIGNED_INT:4,UNSIGNED_SHORT:2,
    getExtension:name=>wide&&name==='OES_element_index_uint',
    getShaderParameter:()=>true,getProgramParameter:()=>true,createBuffer:()=>({}),
    bindBuffer(kind,b){buffers[kind]=b;},
    bufferData(kind,data){
      if(kind==='array')assert.ok(data.every(Number.isFinite));
      buffers[kind].data=data;
    },
    drawElements(mode,count,size,bytes){
      const idx=buffers.elements.data;
      assert.equal(idx.BYTES_PER_ELEMENT,size);
      if(size===4)wideCalls++;
      capture(bytes/size,count,idx);
    },
    drawArrays(mode,start,count){capture(start,count);}
  },{get:(obj,k)=>k in obj?obj[k]:()=>{}});
  const ctx=new Proxy({},{get:()=>()=>{}});
  const renderer=vm.runInNewContext([props,load('mystery-art.js'),load('render.js'),
    'createSchoolRenderer({width:960,height:540,getContext:()=>gl});'].join('\n'),
    {WORLD:require('../world.js'),atob,gl,performance:{now:()=>1500},
     document:{createElement:()=>({getContext:()=>ctx})}});
  const game=require('../rules.js').create('solo',1000);
  for(const [floor,x,z,yaw] of [[1,22.94,2.40,1.9],[2,24.08,4.52,-2.6],[1,32.30,5.97,1.99],[1,17.18,8.78,-3.12]]){
    renderer.draw({floor,x,z,yaw,pitch:-.18,lamp:true},game,[],'normal',1500);
  }
  assert.ok(power?.length && power.every(v=>v===0),'every building light starts off, even with the flashlight enabled');
  assert.equal(wideCalls>0,wide);
  return hash.digest('hex');
}

test('indexed and fallback WebGL paths draw the same school props',()=>{
  assert.equal(frameDigest(true),frameDigest(false));
});
