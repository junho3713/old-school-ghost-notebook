'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),RULES=require('../rules.js');
const source=['school-props','chalk-paths','music-board','mystery-art','render']
  .map(f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');
const gate=WORLD.floors[1].props.find(p=>p.type==='gate');
const close=(x,y)=>Math.abs(x-y)<1e-5;

// Capture just the submitted ranges. A retained (but never drawn) closed
// door mesh must not be mistaken for a wall across the open passage.
function capture(wide){
  const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
  const buffers={},u={};
  let vertices,frame,uploads=0;
  const gl=new Proxy({
    ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',UNSIGNED_INT:4,UNSIGNED_SHORT:2,
    getExtension:key=>key==='OES_element_index_uint'&&wide,
    createBuffer:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
    getAttribLocation:(_,k)=>['pos','norm','col','uv','surface'].indexOf(k),
    getUniformLocation:(_,k)=>k,
    bindBuffer:(k,b)=>buffers[k]=b,
    bufferData(k,data){buffers[k].data=data;uploads++;},
    bufferSubData(){uploads++;},
    vertexAttribPointer(i){if(i===0)vertices=buffers.array.data;},
    uniform2f:(k,...v)=>u[k]=v,uniform3f:(k,...v)=>u[k]=v,uniform4f:(k,...v)=>u[k]=v,
    drawElements(mode,count,size,byte){
      const indices=buffers.elements.data,start=byte/size;
      assert.equal(size,indices.BYTES_PER_ELEMENT);
      assert(Number.isInteger(start)&&start+count<=indices.length);
      frame.push({vertices,indices,start,count,offset:u.offset,spin:u.spin,trace:u.traceTime});
    }
  },{get:(o,k)=>o[k]??noop});
  const renderer=vm.runInNewContext(source+'\ncreateSchoolRenderer({width:1080,height:650,getContext:()=>gl})',
    {gl,WORLD,RULES,atob,performance,document:{createElement:()=>({getContext:()=>ctx})}});
  const game=RULES.create('solo',1000);
  game.day=2;
  game.music.sealed=game.science.sealed=true;
  game.mystery.ragSpot='ragRack';
  let initial;
  return (ms,released=false,phase='won',practice=false)=>{
    game.phase=phase;game.practice=practice;
    game.mystery.roll.released=released;
    frame=[];
    renderer.draw({...WORLD.title,departureMs:ms},game,[],'normal',game.tickAt);
    initial??=uploads;
    assert.equal(uploads,initial,'animation re-uploaded geometry at '+ms);
    return {draws:frame,eye:u.eye,direction:u.direction};
  };
}

// Ray along +Z. Interpolate depth in the XY projection of each submitted
// triangle after applying the same local roll and yaw as the vertex shader.
function blocked(draws,x,y){
  for(const {vertices:v,indices,start,count,offset:[ox,oy,oz],spin:[c,s,r,t]} of draws){
    const X=[],Y=[],Z=[];
    for(let i=start;i<start+count;i+=3){
      for(let j=0;j<3;j++){
        const k=indices[i+j]*13,a=v[k]*r-v[k+1]*t;
        X[j]=ox+a*c+v[k+2]*s-x;
        Y[j]=oy+v[k]*t+v[k+1]*r-y;
        Z[j]=oz-a*s+v[k+2]*c;
      }
      const a=X[1]*Y[2]-Y[1]*X[2],b=X[2]*Y[0]-Y[2]*X[0],d=X[0]*Y[1]-Y[0]*X[1];
      const area=a+b+d;
      if(Math.abs(area)<1e-9||a/area< -1e-6||b/area< -1e-6||d/area< -1e-6)continue;
      const z=(a*Z[0]+b*Z[1]+d*Z[2])/area;
      if(z>15.7&&z<20)return true;
    }
  }
  return false;
}

function leaf(frame,side){
  const parts=frame.draws.filter(({offset:[x,y,z]})=>
    close(x,gate.x+side*1.19)&&close(y,0)&&close(z,gate.z));
  assert.equal(parts.length,1,'missing or displaced gate hinge '+side);
  return parts[0];
}

function tracks(frame){
  return frame.draws.filter(({vertices,indices,start,count})=>
    count===13*6&&vertices[indices[start]*13+11]===-6);
}

for(const wide of [false,true])test('the departure opens a real passage with '+(wide?32:16)+'-bit indices',()=>{
  const view=capture(wide);
  const shut=view(0),waiting=view(500),swing=view(1600),open=view(3050);
  assert(shut.eye[2]<gate.z&&shut.direction[2]>.7);
  for(const side of [-1,1]){
    const base=leaf(shut,side),[c,s]=base.spin;
    assert(close(c,-1)&&close(s,0));
    function turn(frame){
      const p=leaf(frame,side);
      assert.equal(p.vertices,base.vertices);
      const [a,b]=p.spin;
      return Math.atan2(side*(b*c-a*s),a*c+b*s);
    }
    assert(close(turn(waiting),0));
    assert(turn(swing)>0&&turn(swing)<turn(open),'both leaves must swing out into the yard');
    assert(close(turn(open),1.5));
  }
  for(const dx of [-.38,0,.38]){
    assert(blocked(shut.draws,gate.x+dx,1.35),'closed gate has a gap');
    assert(!blocked(open.draws,gate.x+dx,1.35),'wall left across the open doorway');
  }
  assert.equal(tracks(shut).length,0);
  const early=tracks(open)[0].trace[0];
  assert(early>=0&&early<12,'footfalls must progress during the walk');
  const outside=view(5600),last=view(6150),end=view(6600);
  assert(outside.eye[2]>gate.z&&end.eye[2]>=outside.eye[2]);
  assert(end.direction[1]<0);
  const released=view(6150,true);
  for(const [frame,cos] of [[last,-1],[released,1]]){
    const prints=tracks(frame);
    assert.equal(prints.length,1,'expected one set of thirteen steps');
    const {vertices,indices,start,spin,offset,trace}=prints[0];
    assert(close(spin[0],cos)&&close(spin[1],0)&&close(offset[1],0));
    assert(close(trace[0],12.75)&&close(trace[1],1),'last heel must land before the ending');
    const depths=new Map();
    for(let i=start;i<start+78;i++){
      const k=indices[i]*13;
      assert.equal(vertices[k+11],-6);
      const beat=vertices[k+12],z=offset[2]+vertices[k+2]*cos;
      assert(z>gate.z,'footprint inside foyer');
      depths.set(beat,(depths.get(beat)||0)+z/6);
    }
    assert.equal(depths.size,13);
    for(let i=1;i<13;i++)assert((depths.get(i)-depths.get(i-1))*cos>0,'wrong walking direction');
  }
  assert.equal(tracks(last)[0].vertices,tracks(released)[0].vertices);
  for(const frame of [view(6150,false,'active'),view(6150,false,'won',true)]){
    assert.equal(tracks(frame).length,0);
    assert(close(frame.eye[2],WORLD.title.z),'departure camera activated outside a real win');
  }
});
