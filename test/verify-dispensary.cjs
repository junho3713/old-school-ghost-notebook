'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const W=require('../world.js'),R=require('../rules.js'),M=require('../mystery.js');
function state(){
  const s=R.create('coop',1000);
  R.addPlayer(s,1000);
  s.book='p1';s.bookDrop=null;s.mystery.bookFound=true;s.mystery.keyTaken=true;
  for(const p of Object.values(s.players))Object.assign(p,{floor:1,x:23.24,z:1.86,yaw:Math.PI/2,pitch:-.38});
  return s;
}
test('two readers cannot collect the same heart and can still share directions from the original card',()=>{
  const s=state(),act=(id,t)=>R.step(s,id,null,'use',t);
  assert.match(R.context(s,'p2').label,/03번 열쇠/);
  act('p2',1100);act('p1',1100);
  assert(M.cabinetMoving(s));assert(!s.items.heart);
  assert.equal(s.mystery.cabinetAt,1100);
  const t=1100+M.cabinetDelay;
  assert.match(act('p1',t).notice,/심장/);
  assert.equal(act('p2',t).examined,'loanCard');
  assert(!M.cabinetMoving(s));
  assert(M.evidence(s,'p1').some(r=>r.key==='loanCard'));
  assert.equal(M.evidence(s,'p2').length,0);
  assert.match(M.loanCard(s).note,/황동 핀.*해골.*일자드라이버.*이젤/);
  assert.doesNotMatch(M.loanCard(s).note,/과학실|미술실|복도 쪽|실험대 끝|창가|작업대/);
  s.mystery.chestPin=true;
  assert.doesNotMatch(M.loanCard(s).note,/해골 표본/);
  s.mystery.stubDriver=true;
  assert.match(M.loanCard(s).lead,/뒤집/);
  s.science.installed=true;assert.match(M.loanCard(s).lead,/실밥/);
  s.day=2;assert(!M.evidence(s,'p1').some(r=>r.key==='loanCard'));
  assert.notEqual(act('p1',t+100).examined,'loanCard');
});
test('the printed loan card records tool wear without giving assembly or sealing instructions',()=>{
  const source=fs.readFileSync(require.resolve('../cabinet-card.js'),'utf8');
  const draw=vm.runInNewContext(source+';drawCabinetCard');
  const labels=[];
  draw(new Proxy({
    createLinearGradient:()=>({addColorStop(){}}),
    fillText:text=>labels.push(text)
  },{get:(ctx,key)=>ctx[key]??(()=>{})}));
  const ink=labels.join(' ');
  assert.match(ink,/황동 핀.*해골 표본/);
  assert.match(ink,/일자드라이버.*이젤/);
  assert.match(ink,/파란 선.*실밥/);
  assert.doesNotMatch(ink,/과학실|미술실|이어지게|돌린 뒤|덮을 것|창가 작업대|복도 쪽 실험대/);
});
test('03 key rotates, leaves, and the door swings around its fixed hinge before the tray slides out',()=>{
  const src=['chalk-paths','music-board','mystery-art'].map(f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')).join('\n');
  const make=vm.runInNewContext(src+';makeInvestigationProps',{MYSTERY:M});
  const mesh=()=>{
    const assets=[];
    return new Proxy({asset:id=>assets.push(id),finish:()=>assets},{get:(o,k)=>o[k]||(()=>{})});
  };
  const scene=make(W,mesh,()=>[0,0,1,1],{}),s=state();
  const frame=(age,visible=true)=>{
    const calls={};
    scene.draw({floor:1,x:23.24,z:1.86},s,(ids,x,y,z,yaw,roll)=>{
      for(const id of ids)calls[id]={x,y,z,yaw,roll};
    },1100+age,['heart'],[],()=>visible);
    return calls;
  };
  const before=frame(0);
  assert(!before.specimenTray&&!before.cabinetKey);
  assert(before.dispensaryDoor);
  R.step(s,'p1',null,'use',1100);
  const key=frame(293),swing=frame(905),late=frame(1400);
  assert(key.cabinetKey.roll>1);
  assert(!key.heart&&!swing.cabinetKey&&!late.cabinetKey);
  assert(swing.dispensaryDoor.yaw<before.dispensaryDoor.yaw);
  assert(swing.dispensaryDoor.yaw>late.dispensaryDoor.yaw);
  for(const axis of ['x','y','z'])assert.equal(before.dispensaryDoor[axis],late.dispensaryDoor[axis]);
  assert(swing.specimenTray.x-late.specimenTray.x>.2);
  assert.equal(late.specimenTray.x,late.heart.x);
  assert(frame(1534).heart.roll>.08);
  assert(!frame(1534,false).heart);
  R.step(s,'p1',null,'use',2600);
  assert(!frame(1700).heart);assert(frame(1700).specimenTray);
});
