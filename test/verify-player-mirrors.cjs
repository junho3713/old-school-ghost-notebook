'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js'),MYSTERY=require('../mystery.js');
const source=['school-props','chalk-paths','music-board','mystery-art','render']
  .map(f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');

// The inspection camera and the body pose diverge while reading the glass.
// Exercise the client path so a guest cannot silently inherit the host's blink.
const client=fs.readFileSync(require.resolve('../client.js'),'utf8');
const poses=client.slice(client.indexOf('function pose()'),client.indexOf('function captureHint('));
function reflection(camera,seat,inspection={}){
  const player={...camera,id:seat};
  return vm.runInNewContext(poses+'\nreflectedPose(view)',{
    WORLD,seat,camera,own:()=>player,game:{phase:'active',players:{[seat]:player}},
    study:null,instrument:null,panel:null,wiping:false,calling:false,
    view:{...camera,eyeHeight:1.6},...inspection
  });
}
test('local reflections keep the seat when inspecting either mirror',()=>{
  for(const seat of ['p1','p2']){
    for(const inspection of [{},{wiping:true},{calling:true}]){
      const p=reflection({x:1.5,z:3.1,floor:1},seat,inspection);
      assert.equal(p.id,seat);
    }
  }
});

// Follow the offscreen target all the way back to the six indices of the
// silver. Counting a character in the ordinary scene would miss a blank mirror.
test('the two halls and washroom share one cleared reflection target and restore the school atlas',async t=>{
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop}),textures=[],mirror={};
  const life=new Map();
  let program,reflected,direct;
  let target=null,colour,unit=0,targets=0,clears,meshes,panes,viewport,portrait=0;
  const gl=new Proxy({
    TEXTURE0:0,FRAMEBUFFER_COMPLETE:1,COLOR_BUFFER_BIT:2,DEPTH_BUFFER_BIT:4,
    getExtension:key=>key==='OES_element_index_uint',
    getShaderParameter:()=>true,getProgramParameter:()=>true,createProgram:()=>({}),
    getAttribLocation:(_,k)=>['pos','norm','col','uv','surface'].indexOf(k),
    useProgram:p=>program=p,
    getUniformLocation:(p,k)=>k==='studentLife'?{program:p}:k,
    uniform1f(k,v){if(k==='portrait')portrait=v;},
    uniform3f(k,...v){if(target)mirror[k]=v;},
    uniform4f(k,...v){
      if(k.program){
        assert.equal(k.program,program,'studentLife must target the active shader');
        life.set(program,v);
      }else if(target||k==='reflectedLens')mirror[k]=v;
    },
    createBuffer:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),
    activeTexture:i=>unit=i,bindTexture:(_,t)=>textures[unit]=t,
    createFramebuffer(){targets++;return {};},checkFramebufferStatus:()=>1,
    bindFramebuffer:(_,f)=>target=f,framebufferTexture2D:(_,attachment,type,t)=>colour=t,
    viewport:(...v)=>viewport=v,
    clear(bits){if(target)clears.push(bits);},
    drawElements(mode,count){
      // Capture state at the actual student draw, excluding the torch lens.
      if(count===body)(target?reflected:direct).push(life.get(program));
      if(target)meshes.push(count);
      else if(textures[7]===colour){
        assert.equal(count,6,'the reflection texture leaked onto scenery');
        assert.ok(portrait>=0 && portrait<=1);
        mirror.opacity=portrait;
        panes++;
      }
    }
  },{get:(o,k)=>o[k]??noop});
  const {renderer,body}=vm.runInNewContext(source+
    '\n({renderer:createSchoolRenderer({width:960,height:540,getContext:()=>gl}),'+
    'body:atob(SCHOOL_PROPS.models.rescuer[1]).length/7*3})',
    {gl,WORLD,RULES,MYSTERY,atob,performance,drawCondensationPrint:noop,
      document:{createElement:()=>({getContext:()=>ctx})}});
  const atlas=textures[7],game=RULES.create('solo',1000);
  const wash={floor:1,x:1.52,z:3.1,yaw:-Math.PI/2,pitch:.06,lamp:false};
  const hall={...wash,x:1.6,z:WORLD.spots.rollMirror.z,pitch:-.14};
  function frame(camera,playerPose=camera,peers=[],clock=1500){
    clears=[];meshes=[];panes=0;
    life.clear();reflected=[];direct=[];
    renderer.draw({...camera,playerPose},game,peers,'normal',clock);
    assert.equal(target,null);
    assert.deepEqual(viewport,[0,0,960,540]);
    assert.equal(textures[7],atlas);
    assert.equal(portrait,0,'do not shade the next glass with a stale image');
    assert.equal(panes,meshes.length?1:0,'each reflection must appear on its own pane');
    assert.deepEqual(clears,meshes.length?[gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT]:[]);
    return meshes;
  }
  assert.deepEqual(frame(wash,null),[]);
  assert.deepEqual(frame({...wash,yaw:Math.PI/2}),[]);
  assert.equal(targets,0,'do not allocate a target before the first visible reflection');
  assert.deepEqual(frame(wash),[body]);
  assert.ok(mirror.opacity>.5);
  const lit=frame({...wash,lamp:true});
  assert.ok(mirror.reflectedLens[3]>.8,'a beam aimed at the virtual eye catches the glass');
  frame({...wash,lamp:true,yaw:wash.yaw+.55});
  assert.equal(mirror.reflectedLens[3],0,'looking aside leaves the lens without glare');
  assert.equal(lit.length,2);
  assert.ok(lit.includes(body)&&lit.some(n=>n>0&&n<body),'light adds a lens to the investigator');
  assert.deepEqual(frame({...wash,pitch:-.1}),[body]);
  assert.deepEqual(mirror.reflectedLens,[0,0,0,0]);
  assert.deepEqual(mirror.pose,[wash.yaw,-.1,0,0]);
  const peer={...wash,id:'p2',z:WORLD.spots['tap:2'].z};
  assert.deepEqual(frame(wash,wash,[peer]),[body,body]);
  for(const hidden of [{away:true},{trapped:true},{floor:2},{z:hall.z}]){
    assert.deepEqual(frame(wash,wash,[{...peer,...hidden}]),[body]);
  }
  await t.test('the partner and both reflections blink and breathe on the same game clock',()=>{
    const view={...wash,x:2.34},other={...wash,x:1.4,yaw:Math.PI/2,lamp:true};
    function sample(clock,seat='p1'){
      const peerId=seat==='p1'?'p2':'p1';
      frame(view,reflection(view,seat),[{...other,id:peerId}],clock);
      assert.equal(reflected.length,2);
      assert.equal(direct.length,1);
      assert.deepEqual(direct[0],reflected[1],'the visible partner matches their own reflection');
      for(const state of reflected){
        assert.equal(state.length,4);
        assert.ok(state[0]>=0 && state[0]<=1);
        assert.ok(state.slice(1).every(v=>Math.abs(v)<=1));
      }
      return reflected;
    }
    // 80 ms to close, 20 ms shut, 110 ms to reopen.
    const times=[6010,6050,6090,6110,6165,6220];
    const frames=times.map(clock=>sample(clock));
    assert.deepEqual(frames.map(([host])=>host[0]),[0,.5,1,1,.5,0]);
    assert.ok(frames.every(([,guest])=>guest[0]===0));
    const [host,guest]=frames[2];
    assert.notEqual(host[1],guest[1],'students breathe independently');
    assert.notEqual(host[1],frames[0][0][1],'breathing changes over game time');
    assert.deepEqual(sample(6090,'p2'),[guest,host],'swapping seats preserves both phases');
    assert.deepEqual(sample(4970).map(p=>p[0]),[0,1],'guest blinks 1120 ms earlier');
    assert.deepEqual(sample(6090),frames[2],'revisiting a game tick reproduces the whole pose');
  });
  for(const floor of [1,2]){
    const here={...hall,floor};
    assert.deepEqual(frame(here),[body]);
    assert.deepEqual(frame({...here,yaw:Math.PI/2}),[]);
    assert.deepEqual(frame(here,null),[]);
    assert.deepEqual(frame(here,wash),[]);
  }
  // The tap animates the head towards the centre seam on either side.
  game.book='p1';game.bookDrop=null;game.washroom.taps[0]=true;
  Object.assign(game.mystery,{bookFound:true,mirrorRead:true,mirrorKnockAt:550});
  for(const z of [wash.z,peer.z]){
    const p={...wash,z,lamp:true};
    frame({...p,x:1.02,glassPose:p},p);
    assert.deepEqual(mirror.offset,[p.x,0,p.z],'the player stays at the basin during inspection');
    assert.equal(mirror.pose[0],p.yaw);
    assert.equal(Math.sign(mirror.pose[2]),Math.sign(WORLD.washroom.mirror.z-z));
  }
  game.washroom.taps[0]=false;
  frame(wash);
  assert.equal(mirror.pose[2],0);
  // A wrong name briefly displaces the player. Their image must return.
  const west={...hall,floor:2},inspect=WORLD.rollView(960,540).camera;
  game.day=2;game.mystery.roll.retryAt=1500+3800-540;
  frame(inspect,west);
  assert.ok(mirror.opacity<.1);
  game.mystery.roll.retryAt=0;
  frame(inspect,west);
  assert.ok(mirror.opacity>.5);
  assert.deepEqual(mirror.offset,[west.x,0,west.z]);
  assert.ok(Math.abs(mirror.eye[0]-(2*WORLD.spots.rollMirror.targetX-inspect.x))<1e-6);
  assert.ok(Math.abs(mirror.eye[1]-inspect.eyeHeight)<1e-6);
  assert.equal(targets,1,'reuse the target across rooms and floors');
});
