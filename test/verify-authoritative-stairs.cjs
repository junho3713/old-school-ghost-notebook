const assert=require('node:assert/strict');
const w=require('../world.js');
const rules=require('../rules.js');
for(const stair of w.stairs)for(const up of [true,false]){
  let now=20000;
  const from=up?1:2,to=3-from;
  const first=stair.flights[from-1],second=stair.flights[to-1];
  const a=(first.x1+first.x2)/2,b=(second.x1+second.x2)/2;
  const south=first.z2,north=first.z1;
  const midZ=(stair.landing.z1+stair.landing.z2)/2;
  const s=rules.create('coop',now);
  rules.addPlayer(s,now);s.eastOpen=true;
  const p=s.players.p1;
  Object.assign(p,{x:a,z:south+.42,floor:from});
  Object.assign(s.players.p2,{x:a,z:south+.42,floor:to});
  // Both avatars can stand on stacked floor slabs at these identical map coordinates.
  assert(w.canStand(from,p.x,p.z) && w.canStand(to,p.x,p.z));
  assert.equal(w.relativeHeight(from,p.x,p.z),0);assert.equal(w.relativeHeight(to,p.x,p.z),0);
  function send(x,z,floor,rejected=false){
    now+=500; // Let even the full width of a two-lane stair fit the movement speed limit.
    const last={...p};
    const attempted={...p,x,z,floor};
    if(rejected){attempted.lamp=!p.lamp;attempted.yaw=p.yaw+1;}
    const result=rules.step(s,'p1',attempted,'',now);
    assert.equal(result.teleport,rejected,
      'Unexpected server reply in '+stair.id+' at '+JSON.stringify({x,z,floor,from:last}));
    if(rejected)assert.deepEqual(p,last,'rejected stair poses must not change facing, lamp or clock');
    else {assert.equal(p.floor,floor);assert(Math.hypot(p.x-x,p.z-z)<1e-7);}
  }
  function walk(x,z){
    const start={x:p.x,z:p.z},steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.19);
    for(let i=1;i<=steps;i++)send(start.x+(x-start.x)*i/steps,start.z+(z-start.z)*i/steps,from);
  }
  send(a,south+.42,to,true);
  // Walk over to the wrong mouth on the same flat slab. It is fenced off on this floor.
  walk(b,south+.42);send(b,south-.3,from,true);send(b,south-.3,to,true);walk(a,south+.42);
  const middle=(south+north)/2;
  walk(a,middle);
  send(a,middle,to,true);send(a,middle-.08,to,true);
  send(b,middle,from,true);send(b,middle,to,true);
  walk(a,middle+.20);walk(a,middle);
  walk(a,midZ);
  function physicalHeight(){return (p.floor-1)*w.floorHeight+w.relativeHeight(p.floor,p.x,p.z);}
  assert(Math.abs(physicalHeight()-w.floorHeight/2)<1e-7);
  send(a,midZ,to,true);walk(b,midZ);
  assert(Math.abs(physicalHeight()-w.floorHeight/2)<1e-7);
  walk(b,middle);send(a,middle,from,true);send(b,middle,to,true);
  walk(b,middle-.20);walk(b,middle);
  walk(b,south-.000004);send(b,south,to);send(b,south+.42,to);
  send(b,south+.42,from,true);
  console.log(stair.id,up?'up':'down','stayed on departure floor through both flights and half-landing, rejected rail cut/stacked-floor/wrong mouth, switched at final tread.');
}
