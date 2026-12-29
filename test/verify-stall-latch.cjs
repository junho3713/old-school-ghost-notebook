'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const WORLD=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
const src=f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8');
const pose=vm.runInNewContext(src('render')+';thirdStallMotion',{WORLD});

function door(mode='coop'){
  const s=R.create(mode,1000),p=s.players.p1,t=WORLD.spots.washKnock;
  if(mode==='coop')R.addPlayer(s,1000);
  Object.assign(p,{x:t.x,z:t.z,floor:t.floor,yaw:t.yaw,pitch:-.31,lamp:false});
  s.book='p1';s.bookDrop=null;Object.assign(s.mystery,{bookFound:true,deskRead:true,mirrorRead:true});
  return s;
}
function strike(s,ms){
  assert.equal(R.context(s,'p1').target,'washKnock');
  return R.step(s,'p1',null,'use',ms);
}
test('three actual taps, two answers and a separate key drop remain in sync after a resume',()=>{
  for(const mode of ['solo','coop']){
    const s=door(mode);
    for(const t of [2000,2650,3300]){
      strike(s,t);
      const tap=pose(s,t+86);
      assert.equal(tap.marks,1+(t-2000)/650);
      assert(tap.ring>.47);
      assert.equal(tap.left+tap.right+tap.slap+tap.glint,0);
    }
    const due=s.mystery.responseAt;
    assert.equal(due,5800);
    const [one,two]=WORLD.washroom.replyLead.map(delay=>due-delay);
    assert.equal(pose(s,one-1).left,0);
    const first=pose(s,one+90);
    assert(first.left>.94 && first.right===0 && first.ring>0);
    assert.equal(pose(s,two-1).right,0);
    const both=pose(s,two+95);
    assert(both.left>.94 && both.right>.94 && both.glint===0);
    const save=JSON.parse(JSON.stringify(s));
    assert.deepEqual(pose(save,two+95),both);
    if(mode==='coop')assert.deepEqual(pose(M.view(s,'p2'),two+95),both);
    R.tick(s,due-1);assert.equal(pose(s,due-1).glint,0);
    R.tick(s,due);
    const drop=pose(s,due);
    assert(drop.glint>.95 && drop.left>0 && drop.right>0);
    assert.equal(drop.marks,0);
    s.mystery.keyTaken=true;
    const rest=pose(s,due+3000);
    assert.equal(rest.ring+rest.glint+rest.slap+rest.left+rest.right,0);
    assert.equal(rest.yaw,0);
    assert.match(R.journalPages(s,'p1').archive,/황동 고리.*세 번.*두 번.*타일/);
  }
});
test('a fourth knock or lighting up after the last answer cancels both friendly impressions',()=>{
  for(const lit of [true,false]){
    const s=door();
    for(const t of [2000,2650,3300])strike(s,t);
    if(lit){s.players.p1.lamp=true;R.tick(s,5500);}else strike(s,5500);
    const bad=pose(s,5580);
    assert(bad.slap>.90 && bad.ring>1 && bad.yaw<0);
    assert.equal(bad.marks+bad.left+bad.right+bad.glint,0);
    for(let i=0;i<1700;i+=10){
      const v=pose(s,5500+i);
      assert(Math.abs(v.yaw)<.058);
      assert(Math.abs(v.x-Math.cos(v.yaw)*WORLD.washroom.doorW/2-(8.26-WORLD.washroom.doorW/2))<1e-6);
      assert(!WORLD.canStand(1,8.26,2.64),'the physical door is still locked');
      assert.equal(v.glint,0);
    }
    s.day=2;
    assert.equal(pose(s,5580).slap,0);
  }
});
test('the two exported Blender parts meet at the hinge and preserve the striker clearance',()=>{
  const assets=vm.runInNewContext(src('school-props')+';SCHOOL_PROPS');
  let total=0;
  function limits(id){
    const [pts,idx]=assets.models[id].map(s=>Buffer.from(s,'base64'));
    total+=idx.length/7;
    const ranges=[[],[],[]];
    for(let i=0;i<pts.length;i+=2)ranges[(i/2)%3].push(pts.readInt16LE(i)/10);
    return ranges.map(row=>[Math.min(...row),Math.max(...row)]);
  }
  const plate=limits('stallEscutcheon'),loop=limits('stallBail');
  assert.equal(plate[0][1]-plate[0][0],228);
  assert(plate[2][0]<0 && plate[2][1]>39);
  assert(loop[0][0]<-61 && loop[0][1]>61);
  assert(loop[1][0]<-131 && Math.abs(39+loop[2][0]-28)<1);
  assert(total>3000 && total<4000);
});
test('the wet mask stays transparent at every border and identical on each client',()=>{
  const paint=vm.runInNewContext(src('stall-print')+';drawStallPrint');
  const render=()=>{
    const ink=new Uint8Array(168*168);
    paint({save(){},restore(){},fillRect(x,y,w,h){
      assert(x>=0 && y>=0 && x+w<=168 && y+h<=168);
      ink.fill(Math.round(this.globalAlpha*255),168*y+x,168*y+x+w);
    }});
    return ink;
  };
  const ink=render();assert.deepEqual(ink,render());
  assert(ink.filter(v=>v>78).length>2400);
  for(let i=0;i<168;i++)assert.equal(ink[i]+ink[167*168+i]+ink[i*168]+ink[i*168+167],0);
});
