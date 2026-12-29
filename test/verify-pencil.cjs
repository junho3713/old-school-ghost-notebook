'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),W=require('../world.js');
const {keyWarningTile,registerTiles,registerFrame,registerArt,registerPose,makeRegister}=vm.runInNewContext(
  fs.readFileSync(require.resolve('../mystery-art.js'),'utf8')+
  ';({keyWarningTile,registerTiles,registerFrame,registerArt,registerPose,makeRegister})'
);
const spot=W.spots.rollBook;
const {paths,px,pz,yaw}=registerArt;
const [ring,arrow]=paths,segments=ring.length+arrow.length-2;
test('attendance ink stays clear of the contact shadows and duty window masks',()=>{
  const {x,y,w,h}=keyWarningTile;
  assert(x>=1616&&x+w<=2048&&y>=830&&y+h<=1024);
  const occupied=[[0,0,2048,824],[990,838,1610,1024],[x,y,x+w,y+h]];
  for(const {x,y,row,letter} of registerTiles(W)){
    const rect=letter?[x,y,x+46,y+46]:[x,y-(row?8:0),x+432,y+(row?144:152)];
    const [l,t,r,b]=rect;
    assert(r<=2048&&b<=1024);
    for(const [x1,y1,x2,y2] of occupied)assert(l>=x2+6||t>=y2+6||r<=x1-6||b<=y1-6);
    occupied.push(rect);
  }
});
test('red lead draws both circles, lifts over the name and points at the cassette',()=>{
  const c=Math.cos(yaw),s=Math.sin(yaw);
  let progress=0;
  for(let t=0;t<=3500;t+=5){
    const frame=registerFrame(spot,t),p=registerPose(paths,t);
    assert(frame.count>=progress&&frame.count<=segments);
    assert(frame.y>=.8729 && frame.y<.9);
    progress=frame.count;
    if(t>=600&&t<=1620||t>=1940&&t<2530){
      const [u,v]=t<=1620?ring[progress]:arrow[progress-ring.length+1];
      const dx=frame.x-spot.targetX,dz=frame.z-spot.targetZ;
      assert(Math.abs(dx*c-dz*s-px(u))<1e-7);
      assert(Math.abs(dx*s+dz*c-pz(v))<1e-7);
      assert.equal(p.h,.001);
    }
  }
  assert.equal(progress,segments);
  assert.equal(registerFrame(spot,1780).count,ring.length-1);
  assert(registerFrame(spot,1780).y>.89);
  assert.deepEqual(registerFrame(spot,3400),registerFrame(spot,Infinity));
  assert.equal(registerFrame(spot,-Infinity).count,0);
});
test('one mesh grows with the tip for both players and retains the correct physical mark',()=>{
  let builds=0;
  const draw=makeRegister(W,fn=>{
    const mesh={faces:[],count:0};builds++;
    fn({face(...args){mesh.count+=6;mesh.faces.push(args);},asset:id=>mesh.id=id});
    return mesh;
  },0);
  const allocated=builds;
  const view=(age,mode,glyph,released=false)=>{
    const roll={registerAt:100,letters:[mode==='solo'?glyph:'■','',''],released};
    if(mode==='coop'&&glyph)roll.registerGlyph=glyph;
    const calls=[];
    draw({x:spot.targetX,z:spot.targetZ,yaw},{mode,mystery:{roll}},age+100,
      (mesh,...pose)=>calls.push({mesh,pose,n:mesh.count}),
      mode==='solo'?registerFrame(spot,age):null);
    return calls;
  };
  for(const name of W.nameTag.roster){
    for(const age of [200,720,1380,1810,2040,2500,3100,8500]){
      const solo=view(age,'solo',name[0]),remote=view(age,'coop',name[0]);
      assert.deepEqual(solo,remote);
      assert.equal(solo.at(-1).mesh.id,'redPencil');
      const p=registerFrame(spot,age);
      assert.deepEqual(solo.at(-1).pose,[p.x,p.y,p.z,p.yaw,p.tilt]);
      if(p.count)assert.equal(solo.at(-2).n,p.count*6);
      assert.equal(solo[1].mesh.faces.length,1);
    }
  }
  const seen=view(3100,'coop','한'),distant=view(3100,'coop',''),answer=view(3100,'coop','한',true);
  assert.equal(distant.length,seen.length-1);
  assert.equal(seen[1].mesh,answer[1].mesh);
  assert.notEqual(seen[2].mesh,answer[2].mesh);
  assert.equal(builds,allocated);
});
