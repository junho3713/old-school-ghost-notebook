const assert = require('node:assert/strict');
const world = require('../world.js');
const cell=.25, width=Math.ceil(world.width/cell), height=Math.ceil(world.depth/cell);
const ix=x=>Math.floor(x/cell), center=n=>(n+.5)*cell;
const index=(f,i,j)=>(f*height+j)*width+i;
function reachable(unlocked){
  const seen=new Uint8Array(3*height*width), queue=[];
  function add(f,i,j){
    const n=index(f,i,j);
    if(!seen[n]){seen[n]=1;queue.push([f,i,j]);}
  }
  add(1,ix(world.spawn.x),ix(world.spawn.z));
  for(let n=0;n<queue.length;n++){
    const [f,i,j]=queue[n],x=center(i),z=center(j);
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const p=world.move(f,x,z,cell*di,cell*dj,unlocked);
      if(Math.abs(p.x-(x+cell*di))<1e-6 && Math.abs(p.z-(z+cell*dj))<1e-6)
        add(p.floor,i+di,j+dj);
    }
  }
  for(const s of Object.values(world.spots)){
    assert(seen[index(s.floor,ix(s.x),ix(s.z))],s.id+' not reachable');
  }
  console.log('reachable cells',unlocked?'open':'locked',queue.length);
}
reachable(false);reachable(true);
for(const [floor,plan] of Object.entries(world.floors)){
  for(const room of plan.rooms.filter(r=>plan.doors.some(d=>d.room===r.id&&d.role==='front'))){
    const ds=plan.doors.filter(d=>d.room===room.id);
    assert.equal(ds.length,2);
    const ws=plan.windows.filter(w=>w.room===room.id&&w.kind==='classroom');
    assert(ws.length>=2&&ws.length<=3);
    assert(ws.every(w=>w.x-w.width/2>ds[0].x+ds[0].width/2&&w.x+w.width/2<ds[1].x-ds[1].width/2));
    assert.equal(plan.signs.filter(s=>s.room===room.id).length,1);
  }
  for(const w of plan.windows.filter(w=>w.kind==='yard')){
    const p=world.move(Number(floor),w.x,w.z-.5,0,1);
    assert(p.z<w.z,'window breached');
    assert(!world.roomAt(floor,w.x,w.z+.25));
  }
}
const absoluteHeight=p=>(p.floor-1)*world.floorHeight+world.relativeHeight(p.floor,p.x,p.z);
const laneCenter=flight=>(flight.x1+flight.x2)/2;
function walk(p,x,z,check=()=>{}){
  const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.045);
  const start=p;
  for(let i=1;i<=steps;i++){
    const nextX=start.x+(x-start.x)*i/steps, nextZ=start.z+(z-start.z)*i/steps;
    const q=world.move(p.floor,p.x,p.z,nextX-p.x,nextZ-p.z,true);
    assert(Math.hypot(q.x-nextX,q.z-nextZ)<1e-7,'blocked waypoint');
    assert(Math.abs(absoluteHeight(q)-absoluteHeight(p))<.03,'height jump');
    check(q,p);
    p=q;
  }
  return p;
}
for(const s of world.stairs){
  const deck=s.landing, turnZ=(deck.z1+deck.z2)/2;
  assert(deck.z2-deck.z1-2*(.23+.065)>=1.4,'turning clearance');
  assert.equal(s.flights.length,2);
  assert(s.flights.every(f=>f.rise/f.steps<.25 && f.rise===s.rise/2));
  assert(s.flights[0].topZ===s.flights[1].bottomZ && s.flights[0].bottomZ===s.flights[1].topZ);
  const midpointPlayers=[];
  for(const floor of [1,2]){
    const exitFloor=3-floor;
    const a=s.flights[floor-1], b=s.flights[exitFloor-1];
    const ax=laneCenter(a), bx=laneCenter(b), startZ=s.z2+.62;
    const marker=world.floors[exitFloor].signs.find(sign=>sign.flight===s.id);
    assert(marker.text===exitFloor+'층' && Math.abs(marker.x-bx)<.3);
    assert(marker.z>s.z2 && Math.cos(marker.yaw)<-.99,'landing sign must face returning flight');
    let p={floor,x:ax,z:startZ};
    const original=q=>assert.equal(q.floor,floor);
    const arrival=(q,old)=>{
      if(q.floor!==old.floor)assert(q.z>=s.z2 && old.z<s.z2 && Math.abs(q.x-bx)<.01);
    };
    p=walk(p,ax,(s.z2+deck.z2)/2,original);
    const blocked=world.move(floor,p.x,p.z,bx-ax,0,true);
    assert(Math.sign(blocked.x-s.dividerX)===Math.sign(ax-s.dividerX),'cut through parallel flight');
    p=walk(p,ax,turnZ,original);
    const backStop=world.move(floor,p.x,p.z,0,-2,true);
    assert(backStop.floor===floor && backStop.z>deck.z1,'walked through stairwell rear');
    p=walk(p,s.dividerX,turnZ,q=>{original(q);assert.equal(absoluteHeight(q),deck.y);});
    midpointPlayers.push(p);
    p=walk(p,bx,turnZ,q=>{original(q);assert.equal(absoluteHeight(q),deck.y);});
    p=walk(p,bx,s.z2-.00004,original);
    // Reverse on the last tread, recross the landing, and return to the same floor.
    const retrace=walk(walk(walk(p,bx,turnZ,original),ax,turnZ,original),ax,startZ,original);
    assert.equal(retrace.floor,floor);
    p=walk(p,bx,s.z2,arrival);
    assert.equal(p.floor,exitFloor);
    p=walk(p,bx,startZ,arrival);
    assert.equal(absoluteHeight(p),(exitFloor-1)*world.floorHeight);
    const wrong=world.move(floor,bx,startZ,0,-1.3,true);
    assert.equal(wrong.floor,floor);assert(wrong.z>s.z2,'entered wrong lane from slab');
    if(s.id==='east'){
      const lock=world.move(floor,ax,startZ,0,-1.3,false);
      assert(lock.floor===floor && lock.z>s.z2,'passed locked emergency barrier');
    }
  }
  assert(midpointPlayers[0].floor===1 && midpointPlayers[1].floor===2);
  assert(midpointPlayers.every(p=>world.stairAt(p.x,p.z)===s && absoluteHeight(p)===deck.y));
}
console.log('All landmarks, facade bays, switchbacks, middle landing turns, exact floor crossings, wrong-lane barriers and locks passed.');
