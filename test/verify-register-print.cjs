'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),W=require('../world.js');
const {drawRegisterPage,drawRegisterMark}=vm.runInNewContext(
  fs.readFileSync(require.resolve('../register-print.js'),'utf8')+
  ';({drawRegisterPage,drawRegisterMark})'
);

// Exercise the local atlas painters without a browser, fonts, or audio.
function paint(draw,letter){
  const calls=[];
  let stack=0;
  const c=new Proxy({},{
    get(obj,key){
      return obj[key]??((...args)=>{
        if(key==='save')stack++;
        if(key==='restore')assert(--stack>=0);
        for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg));
        calls.push([key,...args,obj.fillStyle,obj.strokeStyle]);
      });
    }
  });
  draw(c,letter);
  assert.equal(stack,0);
  return calls;
}

test('the printed register leaves both changing cells blank and the tape clue readable',()=>{
  const page=paint(drawRegisterPage);
  assert.deepEqual(page,paint(drawRegisterPage));
  const text=page.filter(([method])=>method==='fillText');
  for(const s of ['1-B','출 석 부','1998학년도','12','13','14','1-C','방송반','출석 녹음','번호 한 칸에 한 명']){
    assert(text.some(([,label])=>label===s),s);
  }
  assert(text.some(([,s,x,y])=>s==='13'&&x===49&&Math.abs(y-151)<=2));
  const patches=page.filter(([op,x,y,w,h])=>op==='fillRect'&&y===128&&w===46&&h===46);
  assert.deepEqual(patches.map(([,x])=>x+23),[112,254]);
  const stock=page.find(([op,x,y,w,h])=>op==='fillRect'&&w===432&&h===288)[5];
  for(const tile of patches)assert.equal(tile[5],stock);
  assert.equal(paint(drawRegisterMark,'X').find(([op])=>op==='fillRect')[5],stock);
  for(const name of W.nameTag.roster)assert(!text.some(([,s])=>s===name[0]||s===name));
});

test('every surname has a separate patch and the final red circle replaces the dark cross',()=>{
  const seen=new Set();
  for(const name of W.nameTag.roster){
    const tile=paint(drawRegisterMark,name[0]);
    const labels=tile.filter(([op])=>op==='fillText');
    assert.equal(labels.length,1);
    const [,glyph,x,y,w]=labels[0];
    assert.equal(glyph,name[0]);
    assert(x===23&&Math.abs(y-23)<=3&&w<=46);
    seen.add(glyph);
  }
  assert.equal(seen.size,W.nameTag.roster.length);
  const absent=paint(drawRegisterMark,'X'),present=paint(drawRegisterMark,'O');
  assert.equal(absent.filter(([op])=>op==='moveTo').length,2);
  assert(present.some(([op])=>op==='ellipse'));
  assert(!present.some(([op])=>op==='quadraticCurveTo'));
  assert.notEqual(absent.find(([op])=>op==='stroke').at(-1),present.find(([op])=>op==='stroke').at(-1));
});
