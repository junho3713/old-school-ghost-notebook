'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const draw=vm.runInNewContext(fs.readFileSync(require.resolve('../trace-print.js'),'utf8')+';drawTraceSheet');

function record(){
  const calls=[];
  let depth=0;
  const ctx=new Proxy({},{
    get(obj,k){return obj[k]??((...args)=>{
      if(k==='save')depth++;
      if(k==='restore')assert(--depth>=0);
      if(k==='clip')assert.deepEqual(calls.at(-1),['rect',0,0,496,708]);
      for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg));
      calls.push([k,...args]);
    });},
    set(obj,k,value){calls.push([k,value]);obj[k]=value;return true;}
  });
  draw(ctx);
  assert.equal(depth,0);
  return calls;
}

test('the blotter is repeatable, atlas-clipped and only hints at the lost shoes',()=>{
  const ops=record();
  assert.deepEqual(ops,record());
  assert(ops.findIndex(([op])=>op==='clip')>0);
  assert.deepEqual(ops.filter(([op])=>op==='fillText').map(o=>o[1]),
    ['4:44','한 줄이','없다','분실물']);
});

test('the red pencil surrounds the missing heel row, not either adjacent tread',()=>{
  const ops=record(),centre=368+2*6*17;
  const marks=ops.filter(([op])=>op==='ellipse');
  assert(marks.length>0);
  for(const [,x,y,rx,ry,a] of marks){
    assert(x-rx<=177&&x+rx>=319);
    assert(Math.abs(y-centre)<=1);
    // Sole grooves are spaced 17 mm apart at two pixels per millimetre.
    const extent=Math.hypot(rx*Math.sin(a),ry*Math.cos(a));
    assert(extent>12&&extent+Math.abs(y-centre)<2*(17-7));
  }
});
