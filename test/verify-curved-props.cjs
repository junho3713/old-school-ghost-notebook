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
    'cabinetKey','specimenPin','paintDriver','pupilShoes','lockupDoor','rescuer','cardiacInsert','watchLamp',
    'dispensaryDoor','specimenTray','paneHand','feltEraser','chalkStub','traceBoard','vermilionKit','mirrorFingers',
    'testRack','bedRail','enamelTray','drawerPull','lockerPull','rolledDoor','paConsole','journal','gauze','musicRose','musicBail',
    'entryBench','hallClock','lockerCoat','wallFan','schoolCurtain','fireCabinet','deskGlobe','vigilLinen','foldedLinen']);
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
  let wideCalls=0,counts=[],bytes=0;
  const capture=(start,count,idx)=>{
    counts.push(count/3);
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
  let power,position,aim,wrist,depthUploads=0,spin,offset;
  let textureUnit,traceUploads=0,traceTime;
  let faceUploads=0,backUploads=0;
  const textures=[];
  const gl=new Proxy({
    TEXTURE0:0,createTexture:()=>({}),activeTexture(unit){textureUnit=unit;},
    bindTexture(target,t){textures[textureUnit]=t;},
    texImage2D(...args){
      const source=args.at(-1);
      if(source?.width===496 && source.height===708){assert.equal(textureUnit,7);traceUploads++;}
      if(source?.width===576 && source.height===616){assert.equal(textureUnit,7);faceUploads++;}
      if(source?.width===504 && source.height===684){assert.equal(textureUnit,7);backUploads++;}
    },
    getUniformLocation:(_,key)=>key,
    uniform4f(key,...v){if(key==='partnerPos')position=v;if(key==='spin')spin=v;},
    uniform3f(key,...v){if(key==='partnerAim')aim=v;if(key==='offset')offset=v;},
    uniform2f(key,...v){if(key==='wristTilt')wrist=v;if(key==='traceTime')traceTime=v;},
    texSubImage2D(target,level,x,y,w,h,format,type,data){
      if(x!==256 || y!==160)return;
      assert.equal(w,256);assert.equal(h,1);assert.equal(data.byteLength,1024);
      depthUploads++;
    },
    uniform4fv(key,values){if(key==='power[0]')power=Array.from(values);},
    ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',UNSIGNED_INT:4,UNSIGNED_SHORT:2,
    getExtension:name=>wide&&name==='OES_element_index_uint',
    getShaderParameter:()=>true,getProgramParameter:()=>true,createBuffer:()=>({}),
    bindBuffer(kind,b){buffers[kind]=b;},
    bufferData(kind,data){
      bytes+=data.byteLength;
      if(kind==='array'){
        assert.ok(data.every(Number.isFinite));
        if(!wide)assert.ok(data.length/13<=65535,'a local vertex must fit in a 16-bit index');
      }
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
  const renderer=vm.runInNewContext([props,load('chalk-paths.js'),load('music-board.js'),load('trace-print.js'),load('seal-print.js'),load('mystery-art.js'),load('render.js'),
    'createSchoolRenderer({width:960,height:540,getContext:()=>gl});'].join('\n'),
    {WORLD:require('../world.js'),MYSTERY:require('../mystery.js'),drawCondensationPrint:()=>{},atob,gl,performance:{now:()=>1500},
     document:{createElement:()=>({getContext:()=>ctx})}});
  const game=require('../rules.js').create('solo',1000);
  game.mystery.ragSpot='ragRack';
  // Previously the fallback expanded every triangle to three vertices
  // and uploaded 136.7 MB. Allow headroom for future school props.
  assert.ok(bytes<72*1024*1024,'initial geometry uploads: '+bytes+' bytes');
  const initialBytes=bytes;
  for(const [floor,x,z,yaw] of [[1,13,9.3,1.57],[1,2,9.4,1.57],[2,49,9.1,-1.57]]){
    counts=[];
    renderer.draw({floor,x,z,yaw,pitch:-.12,lamp:true},game,[],'normal',1500);
    const triangles=counts.reduce((a,b)=>a+b,0);
    assert.ok(triangles>20000 && triangles<245000,'unexpected hallway geometry: '+triangles);
    assert.ok(counts.length<60,'small cells should be batched into contiguous ranges');
  }
  assert.equal(bytes,initialBytes,'corridor frames reuse uploaded scenery');
  for(const [floor,x,z,yaw] of [[1,22.94,2.40,1.9],[2,24.08,4.52,-2.6],[1,32.30,5.97,1.99],[1,17.18,8.78,-3.12]]){
    renderer.draw({floor,x,z,yaw,pitch:-.18,lamp:true},game,[],'normal',1500);
  }
  assert.ok(power?.length && power.every(v=>v===0),'every building light starts off, even with the flashlight enabled');
  const {spots}=require('../world.js');
  game.mystery.keyRevealed=true;
  for(const [id,triangles] of [['stallKey',4076],['chestPin',2848],['stubDriver',2928]]){
    const {x,z,floor,yaw,targetY,targetX,targetZ}=spots[id];
    const pitch=Math.atan2(targetY-1.59,Math.hypot(targetX-x,targetZ-z));
    const look=angle=>{
      counts=[];
      renderer.draw({x,z,floor,yaw:angle,pitch,lamp:true},game,[],'normal',1500);
      return counts.includes(triangles);
    };
    assert.ok(look(yaw),id+' should be visible from the pickup position');
    assert.ok(!look(yaw+Math.PI),id+' should be culled behind the player');
    game.mystery[id==='stallKey'?'keyTaken':id]=true;
    assert.ok(!look(yaw),id+' should leave the scene after collection');
    counts=[];
    renderer.draw({x:0,z:.21,floor:1,yaw:Math.PI,pitch:-.62,eyeHeight:.17,study:id,turn:.3},game);
    assert.deepEqual(counts,[2,triangles],id+' must reuse only the desk and original model');
    if(id==='stallKey'){
      const before=bytes;
      for(const keyAngle of [Math.PI/2,Math.PI]){
        counts=[];
        renderer.draw({x:0,z:.21,floor:1,yaw:Math.PI,pitch:-.62,eyeHeight:.17,study:id,turn:0,keyAngle},game);
        assert.deepEqual(counts,[2,triangles]);
        assert.deepEqual(spin.slice(2),[Math.cos(keyAngle),Math.sin(keyAngle)]);
        assert(Math.abs(offset[1]-.039*Math.sin(keyAngle))<1e-6);
      }
      assert.equal(bytes,before,'flipping and lifting the key must not rebuild it');
    }
  }
  assert.equal(depthUploads,0,'solo rendering does not construct a remote depth map');
  const foyer=textures[7];
  assert(foyer);assert.equal(traceUploads,0);
  let traceBytes;
  for(const traceElapsed of [0,1000,2500,5000]){
    counts=[];
    renderer.draw({x:0,z:.05,floor:1,yaw:Math.PI,pitch:-1.39,eyeHeight:.39,study:'wetTrace',turn:.6,traceElapsed},game);
    assert.deepEqual(counts,[2,3882+2,2],'desk, clipboard with sheet, and one shared tread mesh');
    assert.equal(textures[7],foyer,'other printed clues must retain their original texture');
    assert.equal(traceUploads,1);
    assert.deepEqual(traceTime,[12+traceElapsed*.0002,1]);
    traceBytes??=bytes;assert.equal(bytes,traceBytes);
  }
  assert.equal(faceUploads+backUploads,0);
  const study={floor:1,x:0,z:.06,yaw:Math.PI,pitch:-1.44,eyeHeight:.41,turn:0,study:'sealRight'};
  counts=[];renderer.draw(study,game);
  assert.deepEqual(counts,[2,20]);assert.equal(faceUploads,1);
  assert.equal(textures[7],foyer);
  let joinBytes;
  study.study='sealPair';
  for(const [gap,z,turn,flip] of [[.056,.052,Math.PI,false],[.056,.026,0,false],[0,0,0,false],[0,0,0,true],[0,0,0,true]]){
    counts=[];renderer.draw({...study,flip,sealFit:{gap,z,turn}},game);
    assert.deepEqual(counts,[2,4368,20,20]);
    assert.equal(faceUploads,1);assert.equal(backUploads,Number(flip));
    assert.equal(textures[7],foyer);
    assert.equal(offset[0],.08+gap);assert.equal(offset[2],z);
    assert.equal(spin[0],Math.cos(turn));assert.equal(spin[1],Math.sin(turn));
    joinBytes??=bytes;assert.equal(bytes,joinBytes,'moving, joining and flipping reuse both halves');
  }
  const glass=require('../rules.js').create('solo',1000);
  glass.washroom.taps[0]=true;glass.book='p1';glass.bookDrop=null;
  Object.assign(glass.mystery,{bookFound:true,mirrorRead:true,mirrorKnockAt:2000});
  const glassView={floor:1,x:1.23,yaw:-Math.PI/2,pitch:.06,lamp:true};
  let handBytes;
  for(const [age,lamp,show] of [[0,true,false],[950,true,true],[1650,false,false],[2350,true,true],[4600,true,true],[5800,true,false],[7700,true,false]]){
    for(const z of [3.1,4.62]){
      counts=[];renderer.draw({...glassView,z,lamp},glass,[],'normal',2000+age);
      assert.equal(counts.filter(n=>n===7936).length,Number(show),'one mesh only in the lit glass during the taps');
      if(show)handBytes??=bytes;
      if(handBytes)assert.equal(bytes,handBytes,'each tap must reuse the hand buffer');
    }
  }
  const trapped=require('../rules.js').create('solo',1000);
  trapped.players.p1.trapped=true;
  trapped.lockup={id:'p1',firstKnockAt:1200,knockAt:1200};
  const cell=require('../world.js').lockup;
  const peek={locked:true,floor:2,x:cell.x,z:cell.z-cell.depth,eyeHeight:cell.eye,yaw:0,pitch:.035,lamp:true};
  const beforeVisit=bytes;
  for(const [age,seen] of [[200,false],[1400,true],[2400,true],[3800,true],[5400,false],[2900,true],[3300,false]]){
    if(age===2900)trapped.lockup.drivenAt=1200+2800;
    counts=[];renderer.draw(peek,trapped,[],'normal',1200+age);
    assert.equal(counts.filter(n=>n===42874).length,Number(seen),'the same pianist appears behind the louvres once');
    assert.equal(bytes,beforeVisit,'no geometry upload in the locker');
  }
  const camera={floor:2,x:20.7,z:5.3,yaw:-2.65,pitch:-.14,lamp:false};
  const peer={floor:2,x:18.44,z:4.2,yaw:2.61,pitch:.16,lamp:true};
  const team=require('../rules.js').create('coop',1000);
  const frame=()=>renderer.draw(camera,team,[peer],'normal',1500);
  const originalYaw=camera.yaw;
  camera.yaw+=Math.PI;
  const unseen=bytes;
  frame();
  assert.equal(bytes,unseen,'an unseen companion should not upload a character mesh');
  assert.ok(position[3]>0,'an off-screen flashlight must still reach the scene');
  camera.yaw=originalYaw;
  frame();
  assert.ok(bytes>unseen,'turning towards the investigator should reveal the model');
  assert.equal(depthUploads,1);
  assert.deepEqual(position,[peer.x,require('../world.js').floorHeight+1.368,peer.z,require('../world.js').floorHeight]);
  assert.equal(aim[1],Math.sin(peer.pitch));
  const loaded=bytes;
  peer.pitch=-.92;frame();
  assert.equal(wrist[1],Math.sin(peer.pitch));assert.equal(aim[1],wrist[1]);
  assert.equal(bytes,loaded,'pitch is a joint rotation, not a rebuilt mesh');
  assert.equal(depthUploads,1);
  peer.x+=.1;frame();
  assert.equal(depthUploads,2);
  peer.fitting=true;frame();assert.equal(position[3],-1);
  peer.fitting=false;frame();assert.ok(position[3]>0);
  renderer.draw(camera,team,[],'normal',1700);
  assert.equal(position[3],-1,'no leftover lamp on disconnect or close-up');
  assert.equal(wideCalls>0,wide);
  return hash.digest('hex');
}

test('indexed and fallback WebGL paths draw the same school props',()=>{
  assert.equal(frameDigest(true),frameDigest(false));
});
