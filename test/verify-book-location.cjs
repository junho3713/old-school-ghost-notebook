const assert=require('node:assert/strict');
const test=require('node:test');
const world=require('../world.js');
const rules=require('../rules.js');
const mystery=require('../mystery.js');
const {face}=require('./verify-school-ritual.cjs');

function at(floor,x,z){
  const s=rules.create('solo',1000);
  assert.ok(world.canStand(floor,x,z));
  s.bookDrop={floor,x,z};
  return rules.notes(s,'p1');
}

test('each corridor doorway identifies its own floor and the actual front or back door',()=>{
  for(const floor of [1,2]){
    const plan=world.floors[floor];
    const hall=plan.rooms.find(room=>room.id==='corridor'+floor);
    for(const door of plan.doors){
      const text=at(floor,door.x,door.z+door.normalZ);
      assert.ok(text.startsWith(hall.name+' 바닥에 수첩을 떨어뜨렸다.\n'));
      const part={only:'입구',front:'앞문',back:'뒷문'}[door.role];
      assert.ok(text.includes(door.name+' '+part+' 바로 앞'),text);
      assert.doesNotMatch(text,/\d+\.\d+|좌표/);
    }
  }
});

test('left and right are from the hall facing the door, including the opposite-facing entrance',()=>{
  assert.match(at(1,5,10.43),/현관.*입구를 마주 보면 오른쪽/);
  assert.match(at(1,7.96,10.3),/현관.*입구를 마주 보면 왼쪽/);
  assert.match(at(2,7.96,10.3),/음악실 뒷문을 마주 보면 왼쪽.*창가/);
  assert.match(at(2,9.4,10.3),/음악실 뒷문 맞은편 창가/);
  assert.match(at(2,10.84,10.4),/음악실 뒷문을 마주 보면 오른쪽.*창가/);
  assert.match(at(1,34,8.6),/1-A 교실 뒷문을 마주 보면 오른쪽.*복도 가운데/);
  assert.doesNotMatch(at(1,9.4,10.3),/창가/);
});

test('a bell drop is shared until recovery, without disclosing private notes',()=>{
  const s=rules.create('coop',1000);
  rules.addPlayer(s,1000);
  assert.equal(rules.notes(s,'p1'),'현관 벤치에 낡은 수첩이 놓여 있었다.');
  s.book='p1';s.bookDrop=null;
  Object.assign(s.mystery,{bookFound:true,keyTaken:true,deskRead:true});
  const p=s.players.p1;
  Object.assign(p,{floor:1,x:14,z:9.6});
  rules.tick(s,1100);
  rules.step(s,p.id,{...p,x:14.35},'',s.bell.ringAt+100);
  assert.ok(p.trapped);
  for(const id of ['p1','p2']){
    const text=rules.notes(mystery.view(s,id),id);
    assert.match(text,/1층 중앙 복도.*\n중앙 계단 입구/);
    assert.doesNotMatch(text,/당번|세 번|수도/);
  }
  const drop=s.bookDrop;
  Object.assign(s.players.p2,{floor:drop.floor,x:drop.x,z:drop.z},face(drop,drop));
  assert.equal(rules.context(s,'p2').target,'book');
  rules.step(s,'p2',null,'use',s.bell.endAt+100);
  assert.equal(s.book,'p2');
  assert.equal(s.bookDrop,null);
  assert.equal(rules.notes(s,'p1'),'수첩은 동료가 들고 있다. 곁에서 건네받을 수 있다.');
  assert.doesNotMatch(rules.notes(s,'p2'),/바닥에 수첩|중앙 계단 입구/);
});

test('a drop inside a room keeps the room name without hallway directions',()=>{
  assert.equal(at(2,3.99,4.62),'음악실 바닥에 수첩을 떨어뜨렸다.');
});
