'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=['mystery-art','seal-print'].map(n=>fs.readFileSync(require.resolve('../'+n+'.js'),'utf8')).join('\n');
const {drawSealFace,sealTear}=vm.runInNewContext(source+';({drawSealFace,sealTear})');

function print(){
  const ops=[],labels=[];
  let position=[0,0,0],stack=[];
  const c=new Proxy({},{
    get(obj,k){return obj[k]??((...args)=>{
      if(k==='save')stack.push(position.slice());
      if(k==='restore'){assert(stack.length);position=stack.pop();}
      if(k==='translate'){position[0]+=args[0];position[1]+=args[1];}
      if(k==='rotate')position[2]+=args[0];
      if(k==='clip')assert.deepEqual(ops.at(-1),['rect',0,0,288,308]);
      if(k==='fillText'){
        const [s,u,v,width]=args,[x,y,a]=position;
        labels.push({s,x:x+u*Math.cos(a)-v*Math.sin(a),y:y+v*Math.cos(a)+u*Math.sin(a),width});
      }
      for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg));
      ops.push([k,...args]);
    });},
    set(obj,k,v){ops.push([k,v]);obj[k]=v;return true;}
  });
  drawSealFace(c);
  assert.equal(stack.length,0);
  return {ops,labels};
}

function edge(y){
  const j=(y-2)/304*(sealTear.length-1),i=Math.floor(j);
  return 2+284*(sealTear[i]+(sealTear[i+1]-sealTear[i])*(j-i));
}

test('each half of the seal points to the other room without cutting through its labels',()=>{
  const {labels}=print();
  assert(!labels.some(({s})=>/칠판 앞|책상/.test(s)));
  for(const [side,text] of [[-1,['마지막','교내 방송','숙직']],[1,['판자로','막은 창','1998. 10. 13.','2-B']]]){
    for(const s of text){
      const label=labels.find(l=>l.s===s);
      assert(label,s);
      const {x,y,width}=label;
      assert(x-width/2>2&&x+width/2<286);
      assert((x-edge(y))*side>width/2,s+' crosses the seam');
    }
  }
  const seal=labels.find(l=>l.s==='封');
  assert(Math.abs(seal.x-144)<2&&Math.abs(seal.y-154)<6);
  assert(seal.width>95&&Math.abs(seal.x-edge(seal.y))<seal.width/4);
});

test('the shared impression and torn fibres follow the actual mesh breaks in the inset atlas',()=>{
  const {ops}=print();
  assert.deepEqual(ops,print().ops);
  assert(ops.some(([k])=>k==='clip'));
  assert(ops.some(([k,x,y,r])=>k==='arc'&&x===144&&y===154&&r>70));
  for(let i=0;i<sealTear.length;i++){
    const x=2+284*sealTear[i],y=2+304*i/(sealTear.length-1);
    for(const side of [-1,1]){
      assert(ops.some(([k,u,v])=>(k==='lineTo'||k==='moveTo')&&
        Math.abs(y-v)<1e-5&&Math.abs(x-u)<2&&side*(u-x)>0),'missing fibre edge at '+i);
    }
  }
});
