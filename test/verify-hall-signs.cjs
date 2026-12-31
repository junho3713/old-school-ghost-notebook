'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const W=require('../world.js');
const paint=vm.runInNewContext(fs.readFileSync(require.resolve('../render.js'),'utf8')+'\npaintHallSign');

function readPlate({text,type}){
  const words=[],boxes=[],shapes=[];
  let path;
  const ctx=new Proxy({
    fillText(value,x,y,width){
      words.push({value,width,size:+this.font.match(/(\d+)px/)[1]});
    },
    fillRect(x,y,w,h){boxes.push({x,y,w,h,colour:this.fillStyle});},
    beginPath(){path=[];},
    moveTo(x,y){path.push([x,y]);},
    lineTo(x,y){path.push([x,y]);},
    fill(){if(path.length)shapes.push(path);}
  },{get:(o,k)=>o[k]??(()=>{})});
  paint(ctx,text,type);
  return {words,boxes,shapes};
}

test('class numbers take priority and the boarded classroom keeps both inscriptions',()=>{
  const classes=Object.values(W.floors).flatMap(f=>f.signs).filter(s=>/^\d-/.test(s.text));
  assert.equal(classes.length,5);
  for(const sign of classes){
    const {words}=readPlate(sign);
    const [number,kind]=sign.text.split(' ');
    assert.deepEqual(words.map(w=>w.value),sign.room==='empty2'?[number,kind,'분실물']:[number,kind]);
    assert(words[0].size>=1.8*words[1].size && words[0].width>=128,number);
  }
});

test('the stairs have a stepped pictogram and both end-wall arrows point to the real doorway',()=>{
  for(const [floor,plan] of Object.entries(W.floors)){
    const background=readPlate(plan.signs.find(s=>/^\d-/.test(s.text))).boxes[0].colour;
    for(const name of ['stairs','east']){
      const {boxes,words}=readPlate(plan.signs.find(s=>s.room===name+floor));
      assert.equal(words[0].value,name==='stairs'?'중앙계단':'비상계단');
      assert.notEqual(boxes[0].colour,background);
      const steps=boxes.slice(1);
      assert(steps.length>=3);
      assert(steps.slice(1).every((step,i)=>step.x>steps[i].x && step.y<steps[i].y));
    }
    const end=plan.signs.find(s=>s.type==='direction');
    const door=plan.doors.find(d=>d.room==='east'+floor);
    const {words,shapes}=readPlate(end);
    assert.equal(words[0].value,'비상계단');
    assert.equal(readPlate({text:'비상구',type:'exit'}).words[0].value,'비상구');
    // Relative to the viewer facing the end wall, lower Z is screen left.
    assert(Math.sin(end.yaw)<-.99 && door.z<end.z);
    const [tip,...shaft]=shapes[0];
    assert(shaft.every(([x])=>x>tip[0]));
  }
});
