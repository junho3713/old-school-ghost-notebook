const assert = require('node:assert/strict');
const world = require('../world.js');

function roomProps(floor, room, type) {
  return world.floors[floor].props.filter(p => p.room === room && p.type === type);
}

function forward(subject, target) {
  return Math.sin(subject.yaw) * (target.x - subject.x) +
    Math.cos(subject.yaw) * (target.z - subject.z);
}

assert.equal(world.width,56);
for (const [floor, room] of [[1,'class1a'],[1,'class1b'],[1,'class1c'],[2,'class2a'],[2,'empty2'],[2,'music'],[2,'art']]) {
  const plan = world.floors[floor];
  const bounds = plan.rooms.find(r => r.id === room);
  const board = roomProps(floor, room, 'board')[0];
  const front = plan.doors.find(d => d.room === room && d.role === 'front');
  const rear = plan.doors.find(d => d.room === room && d.role === 'back');
  assert(Math.min(board.x-bounds.x1, bounds.x2-board.x)<.22, room+' board is on an end wall');
  assert(Math.abs(board.z-(bounds.z2+bounds.z1)/2)<.25, room+' board is centered on its wall');
  assert(Math.abs(front.x-board.x)<Math.abs(rear.x-board.x), room+' front door is at the front');
  for (const w of plan.windows.filter(w => w.room === room)) {
    assert(w.axis === 'x' && (w.z === bounds.z1 || w.z === bounds.z2), room+' glazing is lateral');
  }
}

const board = roomProps(1,'class1a','board')[0];
const desks = roomProps(1,'class1a','desk');
const chairs = roomProps(1,'class1a','chair');
for (const chair of chairs) {
  const desk = desks.find(d => Math.abs(d.z-chair.z)<.01 && Math.abs(d.x-chair.x)<.67 && forward(chair,d)>0);
  assert(desk && forward(chair,desk)>.60 && forward(chair,board)>0);
  assert(forward(board,chair)>0);
}

const grand = roomProps(2,'music','piano')[0];
const seat = roomProps(2,'music','pianoBench')[0];
const keyboard = world.spots.piano;
assert(forward(grand,seat) > 0);
assert.equal(grand.z,seat.z);
assert(Math.abs(keyboard.targetX - grand.x - Math.sin(grand.yaw)*grand.d*.37) < .001);
assert(Math.abs(keyboard.targetZ - grand.z - Math.cos(grand.yaw)*grand.d*.37) < .001);
for (const chair of roomProps(2,'music','chair')) {
  assert(forward(chair,grand)>0 && Math.cos(chair.yaw-grand.yaw)<-.99);
}
assert(roomProps(2,'art','easel').length>=2 && roomProps(2,'art','plinth').length>=2);
const cloth = world.spots.cloth;
assert(world.canStand(2,cloth.x,cloth.z));

let passages = 0;
for (const [level,plan] of Object.entries(world.floors)) {
  const floor=Number(level);
  for (const door of plan.doors) {
    const lateral = door.width/2-.34;
    for (const offset of [-lateral,0,lateral]) for (const dir of [-1,1]) {
      const x=door.x+offset, z=door.z-.68*dir;
      assert(world.canStand(floor,x,z));
      const end=world.move(floor,x,z,0,1.36*dir);
      assert(Math.abs(end.z-(door.z+.68*dir))<.001, door.room+' blocked at '+offset);
      passages++;
    }
  }
  for (const mirror of plan.props.filter(p => p.type === 'mirror')) {
    for (const w of plan.windows) {
      const along=w.axis==='x';
      const separationX=Math.abs(mirror.x-w.x)-mirror.hw-(along?w.width/2:.12);
      const separationZ=Math.abs(mirror.z-w.z)-mirror.hd-(along?.12:w.width/2);
      assert(Math.max(separationX,separationZ)>.09, mirror.room+' mirror touches a window frame');
    }
  }
  const gallery = roomProps(floor,'corridor'+floor,'mirror')[0];
  assert(gallery.x<.25 && gallery.w<=1 && Math.sin(gallery.yaw)>.999);
}

const practiceDoor = world.floors[2].doors.find(d => d.room==='music' && d.role==='front');
const rules = require('../rules.js');
const practice = rules.createMusicPractice();
const view = practice.players.p1;
const t = (practiceDoor.z-view.z)/(keyboard.targetZ-view.z);
const crossingX = view.x+t*(keyboard.targetX-view.x);
assert(t>0 && t<1 && Math.abs(crossingX-practiceDoor.x)<practiceDoor.width/2-.12);
assert.equal(rules.context(practice,'p1').target,'musicDoor');
console.log(chairs.length+' classroom seats, teaching walls, keyboard and bench, art models, mirrors, practice sightline and '+passages+' threshold crossings passed.');
