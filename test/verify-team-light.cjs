'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),WORLD=require('../world.js');
const {makeTorchDepth,teamTorch}=vm.runInNewContext(
  fs.readFileSync(require.resolve('../render.js'),'utf8')+';({makeTorchDepth,teamTorch})',{WORLD}
);
// Bilinear lookup in the same single texel row as the WebGL 1 shader.
function depth(map,x,z){
  const a=x/(Math.abs(x)+Math.abs(z));
  const s=127.5+63.75*(z>=0?a:a<0?-2-a:2-a);
  const i=Math.floor(s);
  return .06*(map.pixels[4*i]*(1-s+i)+map.pixels[4*Math.ceil(s)]*(s-i));
}
test('the lamp uses open doorways, walls and full-height furnishings on both storeys',()=>{
  const d=makeTorchDepth(),p={floor:2,x:19.65,z:8.55};
  assert(d.update(p));
  assert(depth(d,0,-1)>7.8,'the front door of the lab is open');
  assert(depth(d,0,1)<2.5,'outer wall');
  assert(depth(d,-2,-1.35)<2.5,'wall left of doorway');
  assert(depth(d,2,-1.35)<2.5,'wall right of doorway');
  assert(!d.update({...p,pitch:.49,yaw:1.0}),'turning does not require an upload');
  assert(d.update({...p,x:22.16,z:3.9}));
  assert(depth(d,0,-1)<3.1,'specimen case');
  assert(d.update({...p,x:10.1,z:7.56}));
  assert(depth(d,1,0)<.65,'locker');
  assert(d.update({...p,x:12.55,z:7.56}));
  assert(depth(d,-1,0)<.65,'other side of the locker');
  assert(d.update({...p,x:12.55,z:7.56,floor:1}));
  assert.equal(d.pixels.byteLength,1024);
});
test('the entrance leaves slide across the cone and each stall has its own obstruction',()=>{
  const d=makeTorchDepth(),p={floor:1,x:4.7,z:8.5},s={entryOpen:false,stalls:[true,true]};
  assert(d.update(p,s,0));
  assert(depth(d,0,-1)<1.3);
  s.entryOpen=true;s.entryChangedAt=100;
  assert.equal(d.update(p,s,100),false);
  assert(d.update(p,s,200));
  assert(depth(d,0,-1)<1.3);
  assert(d.update(p,s,450));assert(depth(d,0,-1)>7.7);
  assert(!d.update(p,s,500));
  for(const [i,x] of WORLD.washroom.centres.entries()){
    const eye={...p,x,z:4.2};
    d.update(eye,s,510);
    if(i<2){
      assert(depth(d,0,-1)>3.85);
      s.stalls[i]=false;
      assert(d.update(eye,s,600));
    }
    assert(depth(d,0,-1)<1.65,'stall '+(i+1));
  }
});
test('only a free partner on the current storey lights the scene',()=>{
  const camera={floor:1},p={floor:1,lamp:true};
  assert.equal(teamTorch(camera,[p]),p);
  for(const hidden of [{floor:2},{away:true},{lamp:false},{trapped:true},{fitting:true}])
    assert.equal(teamTorch(camera,[{...p,...hidden}]),undefined);
  for(const view of [{locked:true},{study:'heart'}])
    assert.equal(teamTorch({...camera,...view},[p]),undefined);
  assert.equal(teamTorch(camera,[]),undefined);
});
