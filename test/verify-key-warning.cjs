'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {drawKeyFace,drawKeyWarning}=vm.runInNewContext(
  fs.readFileSync(require.resolve('../key-warning.js'),'utf8')+';({drawKeyFace,drawKeyWarning})'
);

// Both tiles share an atlas with unrelated artwork. Check the clip and
// balanced transforms without depending on an installed Korean font.
function paint(draw,w,h){
  const ops=[],labels=[],fills=[];
  let depth=0,clipped=false;
  const c=new Proxy({},{
    get(o,k){return o[k]??((...args)=>{
      if(k==='save')depth++;
      if(k==='restore')assert(--depth>=0);
      if(k==='clip'){
        assert.deepEqual(ops.at(-1),['rect',0,0,w,h]);
        clipped=true;
      }
      if(['stroke','fill','fillText','fillRect','strokeRect'].includes(k))assert(clipped&&depth>0);
      if(k==='fillText'){
        const [s,x,y,width]=args;
        assert(x-width/2>=2&&x+width/2<=w-2&&y>2&&y<h-2);
        labels.push(s);
      }
      if(k==='fillRect')fills.push([...args,o.fillStyle]);
      for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg));
      ops.push([k,...args]);
    });},
    set(o,k,v){ops.push([k,v]);o[k]=v;return true;}
  });
  draw(c);
  assert.equal(depth,0);
  assert.deepEqual(fills[0].slice(0,4),[0,0,w,h]);
  return {ops,labels,fills};
}

test('03 retains the red bottle cross and the night-log reference',()=>{
  const front=paint(drawKeyFace,184,112);
  assert.deepEqual(front,paint(drawKeyFace,184,112));
  assert.deepEqual(front.labels,['03','숙직 일지 참조']);
  // The matching medicine cabinet label has centred 22 x 6 cross arms.
  const arm=front.fills.find(([, ,w,h])=>w===22&&h===6);
  const stem=front.fills.find(([, ,w,h])=>w===6&&h===22);
  assert.equal(arm[0]+11,stem[0]+3);
  assert.equal(arm[1]+3,stem[1]+11);
  assert.equal(arm[4],stem[4]);
  assert.notEqual(arm[4],front.fills[0][4]);
});

test('the other face identifies the bell, where to stop, and when to move again',()=>{
  const back=paint(drawKeyWarning,200,120);
  assert.deepEqual(back,paint(drawKeyWarning,200,120));
  assert.deepEqual(back.labels,['4:44','종이 멎을 때까지','복도에선 멈춰']);
});
