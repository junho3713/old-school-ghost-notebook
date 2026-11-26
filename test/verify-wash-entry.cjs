'use strict';
const assert=require('node:assert/strict');
const world=require('../world.js');
const rules=require('../rules.js');
const entry=world.washEntry, door=world.floors[1].doors.find(d=>d.room==='restroom');
const game=rules.create('coop',12000);
rules.addPlayer(game,12000);
const state=game.washroom, player=game.players.p1, peer=game.players.p2;

function face(from,at){
  const dx=(at.targetX??at.x)-from.x,dz=(at.targetZ??at.z)-from.z;
  from.yaw=Math.atan2(dx,dz);from.pitch=Math.atan2(at.targetY-1.59,Math.hypot(dx,dz));
}
function handleAt(side){
  Object.assign(player,{floor:1,x:door.x,z:door.z+side*.94});
  assert(world.canStand(1,player.x,player.z,.23,state,game.tickAt));
  face(player,entry.target(player,state));
  assert.equal(rules.context(game,'p1').target,'washEntry');
  assert.notEqual(rules.context(game,'p1',{...player,yaw:player.yaw+Math.PI}).target,'washEntry');
}
function use(t){return rules.step(game,'p1',null,'use',t).notice;}
function crosses(t,side,x){
  const from=door.z+side*.76, to=door.z-side*.76;
  const moved=world.move(1,x,from,0,to-from,false,state,t);
  return Math.abs(moved.z-to)<.01;
}
function seesBook(t,side,x){
  rules.tick(game,t);
  // A dropped notebook provides a normal investigation target on the far side.
  Object.assign(player,{floor:1,x,z:door.z+side*.79});
  game.bookDrop={floor:1,x,z:door.z-side*.70,targetY:1.0};
  face(player,game.bookDrop);
  return rules.context(game,'p1').target==='book';
}
let clock=14000;
const xNear=door.x-.1,xFar=door.x+.45;
for(const actorSide of [1,-1]){
  assert(state.entryOpen);
  for(const side of [1,-1])for(const x of [xNear,xFar]){
    assert(crosses(clock,side,x));
    assert(seesBook(clock,side,x));
  }
  game.bookDrop=null;
  handleAt(actorSide);
  assert.match(use(clock),/닫았다/);assert.equal(state.entryOpen,false);
  // The track is reserved while the physical leaves still expose part of the opening.
  for(const [delta,seeNear,seeFar] of [[5,true,true],[175,false,true],[340,false,false],[360,false,false]]){
    for(const side of [1,-1]){
      for(const x of [xNear,xFar])assert(!crosses(clock+delta,side,x));
      assert.equal(seesBook(clock+delta,side,xNear),seeNear);
      assert.equal(seesBook(clock+delta,side,xFar),seeFar);
    }
  }
  clock+=550;game.bookDrop=null;
  handleAt(actorSide);
  assert.match(use(clock),/열었다/);assert(state.entryOpen);
  for(const [delta,seeNear,seeFar] of [[5,false,false],[175,false,true],[340,true,true],[360,true,true]]){
    for(const side of [1,-1]){
      for(const x of [xNear,xFar])assert.equal(crosses(clock+delta,side,x),delta>=350);
      assert.equal(seesBook(clock+delta,side,xNear),seeNear);
      assert.equal(seesBook(clock+delta,side,xFar),seeFar);
    }
  }
  clock+=550;game.bookDrop=null;
}

handleAt(1);
Object.assign(peer,{floor:1,x:door.x,z:entry.panels[1].z});
assert(world.canStand(1,peer.x,peer.z,.23,state,clock));
assert.match(use(clock),/자리/);assert(state.entryOpen);
Object.assign(peer,{floor:1,x:6.4,z:5.5});
Object.assign(player,{x:door.x,z:entry.panels[1].z});
face(player,entry.target(player,state));
assert.match(use(clock+50),/자리/);assert(state.entryOpen);
// A player at the same map coordinates on another storey does not occupy this track.
Object.assign(peer,{floor:2,x:door.x,z:entry.panels[1].z});
handleAt(-1);assert.match(use(clock+100),/닫았다/);assert(!state.entryOpen);
handleAt(-1);assert.equal(use(clock+150),'');assert(!state.entryOpen);
assert.equal(state.entryChangedAt,clock+100);
console.log('Restroom entrance verified from both sides: handle aim, closed and swept collision, sight through the moving gap, occupied track protection and consecutive presses.');
