'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs'),vm=require('node:vm');
const load=file=>fs.readFileSync(require.resolve('../'+file),'utf8');
const pack=vm.runInNewContext(load('school-props.js')+';SCHOOL_PROPS');
const drawShroudLabel=vm.runInNewContext(load('mystery-art.js')+';drawShroudLabel');

// Measure rendered triangles, ignoring unused vertices and palette entries.
function linen(name){
  assert.ok(pack.models[name],name+' missing from Blender export');
  const [points,faces]=pack.models[name].map(s=>Buffer.from(s,'base64'));
  const all=[],fabric=[],stripes=new Set();
  for(let f=0;f<faces.length;f+=7){
    const [color,material]=pack.palette[faces[f+6]];
    if(material===9)stripes.add(color);
    for(let i=0;i<6;i+=2){
      const offset=6*faces.readUInt16LE(f+i);
      const xyz=[0,2,4].map(d=>points.readInt16LE(offset+d)/10000);
      all.push(xyz);
      if(material===9)fabric.push(xyz);
    }
  }
  for(const stripe of ['#a5251c','#34485d'])assert.ok(stripes.has(stripe),name+' missing '+stripe+' cloth stripe');
  return {all,fabric};
}

function bounds(vertices,axis){
  let min=Infinity,max=-Infinity;
  for(const p of vertices){min=Math.min(min,p[axis]);max=Math.max(max,p[axis]);}
  return {min,max,size:max-min};
}

test('the standing shroud covers the figure above its plinth',()=>{
  const {all,fabric}=linen('vigilLinen');
  const base=all.filter(p=>p[1]<.15),cloth=bounds(fabric,1);
  assert.ok(bounds(base,0).size>.5&&bounds(base,2).size>.4,'missing plinth');
  assert.ok(Math.abs(cloth.min-.30)<.10,'hem height '+cloth.min);
  assert.ok(Math.abs(cloth.max-1.93)<.10,'crown height '+cloth.max);
});

test('the folded shroud stays a compact tabletop packet',()=>{
  const {all,fabric}=linen('foldedLinen');
  assert.equal(all.length,fabric.length,'non-fabric geometry in folded packet');
  // A raised corner can add a few centimetres to the height.
  for(const [axis,expected] of [.31,.07,.215].entries()){
    const {size}=bounds(all,axis);
    assert.ok(Math.abs(size-expected)<.03,'xyz'[axis]+' span '+size);
  }
  // Weld coincident vertices split by shading, then count connected surfaces.
  const parent=new Map();
  function root(p){
    while(parent.has(p))p=parent.get(p);
    return p;
  }
  const ids=all.map(p=>p.join(','));
  for(let i=0;i<ids.length;i+=3){
    const a=root(ids[i]);
    for(const p of [ids[i+1],ids[i+2]]){
      const b=root(p);
      if(a!==b)parent.set(b,a);
    }
  }
  assert.equal(new Set(ids.map(root)).size,1,'detached linen pieces');
});

function printLabel(){
  const ops=[],stack=[],fills=new Set();
  let clipped=false,background=false,nestedClip=false;
  const c=new Proxy({},{
    get(obj,k){return obj[k]??((...args)=>{
      assert.ok(args.every(Number.isFinite),'invalid '+k+' arguments');
      if(k==='save')stack.push({...obj});
      if(k==='restore'){
        assert.ok(stack.length,'unmatched restore');
        for(const key of Object.keys(obj))delete obj[key];
        Object.assign(obj,stack.pop());
      }
      if(k==='clip'){
        if(stack.length===1){
          assert.deepEqual(ops.at(-1),['rect',0,0,208,176]);
          clipped=true;
        }else if(stack.length>1)nestedClip=true;
      }
      if(k==='fillRect'||k==='fill'||k==='stroke'){
        assert.ok(clipped&&stack.length,'ink outside label clip');
        if(!background){
          assert.deepEqual([k,...args],['fillRect',0,0,208,176]);
          assert.match(obj.fillStyle,/^#[0-9a-f]{6}$/i);
          background=true;
        }
        if(k==='fill')fills.add(obj.fillStyle);
      }
      ops.push([k,...args]);
    });},
    set(obj,k,v){ops.push([k,v]);obj[k]=v;return true;}
  });
  drawShroudLabel(c);
  assert.equal(stack.length,0);
  assert.ok(background&&nestedClip,'missing linen background or clipped seal');
  assert.ok(fills.has('#1d2430')&&fills.has('#912719'),'missing piano or seal ink');
  return ops;
}

test('the embroidered warning prints consistently and restores the canvas',()=>{
  assert.deepEqual(printLabel(),printLabel());
});

test('the embroidery follows the cloth into the second night, including when the cut is skipped',()=>{
  const r=require('../rules.js'),s=r.create('solo',100);
  s.book='p1';s.mystery.bookFound=true;
  assert.doesNotMatch(r.notes(s,'p1'),/흰 천의 자수/);
  s.items.cloth=true;
  assert.match(r.notes(s,'p1'),/흰 천의 자수.*피아노/);
  s.day=2;s.science.sealed=true;
  assert.match(r.journalPages(s,'p1').current,/흰 천의 자수\n.*방송 원고/);
  assert.doesNotMatch(r.notes(s,'p2'),/흰 천의 자수/);
  s.mystery.sealLeft=s.mystery.sealRight=true;
  assert.match(r.journalPages(s,'p1').archive,/흰 천의 자수/);
  assert.doesNotMatch(r.notes(r.createMusicPractice(100),'p1'),/흰 천의 자수/);
});
