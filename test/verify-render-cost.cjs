'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const source=fs.readFileSync(require.resolve('../render.js'),'utf8');
const {outOfRoom,corridorOpenings,floorCellPortal,throughCorridor}=vm.runInNewContext(
  source+';({outOfRoom,corridorOpenings,floorCellPortal,throughCorridor})');

test('both edges of every opening remain visible from inside, including shared wall cells',()=>{
  for(const floor of [1,2]){
    const plan=WORLD.floors[floor],openings=corridorOpenings(plan);
    for(const aperture of [...plan.windows,...plan.doors]){
      const gate=openings.get(aperture.room);
      if(!gate || aperture.axis!=='x' || aperture.z!==gate.room.z2)continue;
      const {x1,x2,z2}=gate.room;
      for(const edge of [-1,1])for(const x of [x1+.25,(x1+x2)/2,x2-.25]){
        const eye={x,z:2},u=aperture.x+edge*aperture.width*.5;
        const target=x+(u-x)*(z2+1-eye.z)/(z2-eye.z);
        for(const dz of [-1,1]){
          const box={x1:target+Math.min(0,edge),x2:target+Math.max(0,edge),
            z1:z2+1+Math.min(0,dz),z2:z2+1+Math.max(0,dz)};
          assert(outOfRoom(eye,box,gate),[floor,gate.room.id,x,u,target].join('/'));
        }
      }
    }
    for(const {room} of openings.values()){
      const box={x1:room.x2-.3,x2:room.x2+.4,z1:1,z2:2};
      if(box.x2>WORLD.width)continue;
      const shared=floorCellPortal(box,openings,WORLD.width);
      for(const {room:r,gaps} of openings.values()){
        if(r.x1>box.x2 || r.x2<box.x1)continue;
        for(const [lo,hi] of gaps){
          const u=(lo+hi)/2;
          const eye={x:u+(u-room.x2)/(r.z2-box.z1),z:r.z2+1};
          assert(throughCorridor(eye,box,shared),[floor,room.id,r.id,u].join('/'));
        }
      }
    }
  }
});

// Track actual index/instance ranges. Frame time depends on the test host,
// so count bounds checks and submitted triangles instead of milliseconds.
for(const instanced of [true,false])test('static ranges refresh on camera changes, '+
  (instanced?'instanced':'16-bit fallback'),()=>{
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
  const names=['pos','norm','col','uv','surface','placement','finishAndHeight'];
  const metrics={checks:0},buffers={};
  let next=0,row,calls,triangles,cast;
  const ext={vertexAttribDivisorANGLE:noop,drawElementsInstancedANGLE(mode,n,size,start,instances){
    calls.push([buffers.e,n,row,instances]);triangles+=n*instances/3;
  }};
  const gl=new Proxy({ARRAY_BUFFER:'a',ELEMENT_ARRAY_BUFFER:'e',
    getExtension:k=>instanced&&(k==='ANGLE_instanced_arrays'?ext:k==='OES_element_index_uint'),
    createBuffer:()=>++next,getShaderParameter:()=>true,getProgramParameter:()=>true,
    getAttribLocation:(_,k)=>names.indexOf(k),getUniformLocation:(_,k)=>k,
    uniform4f(k,...values){if(k==='castPose')cast=values;},
    bindBuffer:(k,b)=>buffers[k]=b,
    vertexAttribPointer(i,n,type,normal,stride,start){if(i===5)row=start;},
    drawElements(mode,n,size,start){calls.push([buffers.e,n,start]);triangles+=n/3;},
    drawArrays(mode,start,n){calls.push([buffers.a,n,start]);triangles+=n/3;}
  },{get:(o,k)=>o[k]??noop});
  const canvas={width:1080,height:650,getContext:()=>gl};
  const models=['school-props','chalk-paths','music-board','mystery-art']
    .map(f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');
  const counted=source.replace(/function inView\([^)]*\)\s*\{/,'$&metrics.checks++;');
  const renderer=vm.runInNewContext(models+'\n'+counted+'\ncreateSchoolRenderer(canvas)',
    {canvas,WORLD,metrics,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  const game=RULES.create('solo',1000);
  game.mystery.ragSpot='ragRack';
  function frame(cam,state=game){
    calls=[];triangles=metrics.checks=0;
    renderer.draw(cam,state,[],instanced?'normal':'low',1500);
    return calls;
  }
  const eye={floor:1,x:35,z:3,yaw:1.4,pitch:-.11,lamp:true};
  const first=frame(eye),cold=metrics.checks;
  assert(cold>150);
  assert.deepEqual(frame({...eye,lamp:false}),first);
  const warm=metrics.checks;
  assert(warm<cold*.1);
  for(const change of [{yaw:-1.1},{pitch:-.8},{eyeHeight:1.2},{floor:2},{x:34},{z:8},{cropX:.5}]){
    frame({...eye,...change});
    assert(metrics.checks>150,JSON.stringify(change));
    assert.deepEqual(frame(eye),first);
  }
  const means=[];
  for(const floor of [1,2]){
    let sum=0,n=0;
    for(const r of WORLD.floors[floor].rooms){
      if(r.id.startsWith('corridor'))continue;
      for(let a=0;a<8;a++)for(const z of [r.z1+1,r.z2-1]){
        frame({...eye,floor,x:(r.x1+r.x2)/2,z,yaw:a*Math.PI/4});
        assert(triangles>0);
        sum+=triangles;n++;
      }
    }
    means.push(Math.round(sum/n));
  }
  const baseline=instanced?[56563,50227]:[65456,55815];
  assert(means.every((n,f)=>n<baseline[f]*.95),means.join('/'));
  console.log(instanced?'Instanced':'Fallback','room triangles by floor',means,
    'bounds checks (first / stationary)',cold,warm);

  // A bystander with their lamp off also sees the eye catch someone else's
  // beam. Room lights alone must not give the same signal.
  const lab={floor:2,x:game.science.x,z:game.science.z+1.35,yaw:Math.PI,pitch:0,lamp:false};
  const coop=RULES.create('coop',1000);
  RULES.addPlayer(coop,1000);
  Object.assign(coop.players.p1,lab);
  const partner=Object.assign(coop.players.p2,lab,{z:lab.z+.6});
  function castFrame(state,t,expected){
    RULES.tick(state,t);
    cast=null;
    const ranges=frame(lab,state);
    assert.equal(cast[3],expected);
    return ranges;
  }
  coop.lights.science=true;
  const unlit=castFrame(coop,1600,0);
  partner.lamp=true;
  assert.deepEqual(castFrame(coop,1700,1),unlit,'the glint adds no geometry or draws');
  partner.yaw=0;
  castFrame(coop,1800,0);
  Object.assign(game.players.p1,lab);
  game.science.stand=true;
  castFrame(game,1900,1);
  game.science.sealed=true;
  castFrame(game,2000,0);
});
