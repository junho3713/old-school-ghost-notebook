'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),vm=require('node:vm');
const pack=vm.runInNewContext(fs.readFileSync(require.resolve('../school-props.js'),'utf8')+';SCHOOL_PROPS');
const [points,triangles]=pack.models.rescuer.map(b=>Buffer.from(b,'base64'));
const used=new Set();
for(let i=0;i<triangles.length;i+=7)
  for(const j of [0,2,4])used.add(triangles.readUInt16LE(i+j));
const position=id=>[0,2,4].map(k=>points.readInt16LE(id*6+k)/10000);

test('the investigator stands on both feet with the torch lens on its animated axis',()=>{
  let height=0;
  const soles=new Set(),shoulders=new Set(),rim=new Set();
  for(const id of used){
    const [x,y,z]=position(id);
    height=Math.max(height,y);
    assert.ok(y>=0,'no geometry below the floor');
    if(y===0 && Math.abs(x)>.05)soles.add(Math.sign(x));
    if(y>1.30 && y<1.40 && Math.abs(z)<.09 && Math.abs(x)>.22)shoulders.add(Math.sign(x));
    // The illuminated disc is drawn separately. Check the unlit lens
    // surrounds it at the exact same depth and centre on the Blender mesh.
    if(z===.376 && Math.abs(Math.hypot(x-.158,y-1.368)-.034)<.0002)
      rim.add((x>.158?2:0)+(y>1.368?1:0));
  }
  assert.ok(height>=1.70 && height<=1.78,'head height relative to the 1.59 m eye');
  assert.equal(soles.size,2);
  assert.equal(shoulders.size,2);
  assert.equal(rim.size,4,'all quadrants of the unlit lens must match the beam');
});

test('the investigator portrait is a complete, full-size JPEG for all four views',()=>{
  const jpg=Buffer.from(pack.investigatorJPEG,'base64');
  assert.equal(jpg.readUInt16BE(0),0xffd8);
  assert.equal(jpg.readUInt16BE(jpg.length-2),0xffd9);
  // Skip metadata and quantization tables to the first JPEG frame.
  for(let i=2;i+9<jpg.length;){
    assert.equal(jpg[i],0xff);
    const marker=jpg[i+1],length=jpg.readUInt16BE(i+2);
    assert.ok(length>=2 && i+2+length<=jpg.length);
    if([0xc0,0xc1,0xc2].includes(marker)){
      assert.equal(jpg.readUInt16BE(i+7),2022);
      assert.equal(jpg.readUInt16BE(i+5),778);
      return;
    }
    i+=2+length;
  }
  assert.fail('missing JPEG frame');
});

test('portrait UVs map live head vertices to the front, sides and back of the plate',()=>{
  const uv=Buffer.from(pack.investigatorUV,'base64');
  assert.ok(uv.length>0 && uv.length%6===0);
  const seen=new Set(),views=new Set();
  let upper=0;
  for(let i=0;i<uv.length;i+=6){
    const id=uv.readUInt16LE(i),u=uv.readUInt16LE(i+2),v=uv.readUInt16LE(i+4);
    assert.ok(id<points.length/6 && used.has(id),'a mapped vertex must belong to the drawn mesh');
    assert.ok(!seen.has(id),'one coordinate pair per split vertex');
    assert.ok(position(id)[1]>1.38,'face texture must stay above the jacket');
    seen.add(id);
    views.add(Math.floor(u*4/65536));
    if(v>=65535/3)upper++;
  }
  assert.equal(views.size,4,'all four horizontal portrait regions must be sampled');
  assert.ok(upper>seen.size*.5,'the head occupies the top two thirds, with v measured from the bottom');
});

test('the jaw, nape and collar share a continuous skin when the player nods',()=>{
  // The exporter splits vertices along UV seams. Weld by rest position
  // so a real hole in the neck is distinguishable from a texture seam.
  const uv=Buffer.from(pack.investigatorUV,'base64'),skin=new Map(),edges=new Map();
  for(let i=0;i<uv.length;i+=6){
    const id=uv.readUInt16LE(i),key=position(id).join(',');
    skin.set(id,key);
    edges.set(key,new Set());
  }
  for(let i=0;i<triangles.length;i+=7){
    const face=[0,2,4].map(j=>skin.get(triangles.readUInt16LE(i+j)));
    if(face.includes(undefined))continue;
    for(const a of face)for(const b of face)if(a!==b)edges.get(a).add(b);
  }
  const nose=[...skin.keys()].filter(id=>Math.abs(position(id)[1]-1.544)<.01);
  const tip=nose.reduce((a,b)=>position(a)[2]>position(b)[2]?a:b);
  const reached=new Set([skin.get(tip)]);
  for(const p of reached)for(const q of edges.get(p))reached.add(q);
  const shell=[...reached].map(s=>s.split(',').map(Number));
  assert.ok(shell.some(([,y,z])=>y<1.40 && z>.07),'skin reaches the open shirt');
  assert.ok(shell.some(([,y,z])=>y<1.46 && z<-.045),'nape reaches behind the collar');
  assert.ok(shell.some(([,y,z])=>y>1.465 && y<1.48 && z>.10),'chin projects beyond the throat');
});

test('portrait parts are sorted half-open spans of textured vertices with no mixed triangles',()=>{
  // The renderer walks the spans once, advancing as the sparse UV ids increase.
  const uv=Buffer.from(pack.investigatorUV,'base64'),charts=new Map(),layers=new Map();
  let previous=-1;
  for(let i=0;i<uv.length;i+=6){
    const id=uv.readUInt16LE(i);
    assert.ok(id>previous,'UVs must be in vertex order');
    charts.set(id,Math.floor(uv.readUInt16LE(i+2)*4/65536));
    previous=id;
  }
  let end=0;
  for(const [start,stop,layer] of pack.investigatorParts){
    assert.ok(Number.isInteger(start)&&Number.isInteger(stop)&&end<=start&&start<stop&&stop<=points.length/6);
    assert.ok(layer===1||layer===2,'only ears and hair bypass the facial projection');
    for(let id=start;id<stop;id++){
      assert.ok(charts.has(id),'untextured geometry inside a portrait span');
      layers.set(id,layer);
    }
    end=stop;
  }
  assert.deepEqual(new Set(layers.values()),new Set([1,2]));
  const edges=new Map();
  for(let i=0;i<triangles.length;i+=7){
    const face=[0,2,4].map(j=>triangles.readUInt16LE(i+j));
    if(!face.some(id=>layers.has(id)))continue;
    const layer=layers.get(face[0]);
    assert.ok(face.every(id=>layers.get(id)===layer),'a triangle crosses a part boundary');
    assert.ok(face.every(id=>charts.get(id)===charts.get(face[0])),'UVs straddle two portrait views');
    const keys=face.map(id=>position(id).join(','));
    assert.equal(new Set(keys).size,3,'collapsed ear or hair triangle');
    if(layer!==1)continue;
    // UV seams split the rim from the back. Weld by position before
    // checking that both sides of every ear edge are present.
    for(let j=0;j<3;j++){
      const edge=[keys[j],keys[(j+1)%3]].sort().join('|');
      edges.set(edge,(edges.get(edge)||0)+1);
    }
  }
  assert.ok(edges.size>0&&[...edges.values()].every(n=>n===2),'open or nonmanifold ear');
});

test('both ears use the matching profile and rear of the plate, and hair stays above the collar',()=>{
  const uv=Buffer.from(pack.investigatorUV,'base64'),earViews=new Set(),hair=new Set();
  for(let i=0;i<uv.length;i+=6){
    const id=uv.readUInt16LE(i),part=pack.investigatorParts.find(([a,b])=>a<=id&&id<b);
    if(!part)continue;
    const [x,y,z]=position(id),u=uv.readUInt16LE(i+2)/65535,v=1-uv.readUInt16LE(i+4)/65535;
    if(part[2]===1){
      assert.ok(Math.abs(x)>.04&&Math.abs(x)<.12&&Math.abs(z)<.05&&y>1.49&&y<1.65,'ear outside temple');
      // The four-view sheet places the profiles either side of the rear view.
      const rear=u>.5&&u<.75;
      const centre=rear?(x>0?1100:1440):(x>0?819:1712);
      assert.ok(Math.abs(u*2022-centre)<60&&v*778>240&&v*778<405,'wrong ear patch');
      earViews.add(Math.sign(x)+(rear?' rear':' profile'));
    }else{
      assert.ok(v<.45&&u>0&&u<1,'hair UV falls outside the upper portrait');
      assert.ok(y>1.45&&Math.abs(x)<.15&&Math.abs(z)<.18,'hair outside head');
      if(z>.10)hair.add('fringe');
      if(z<-.05)hair.add('back');
    }
  }
  assert.equal(earViews.size,4);
  assert.deepEqual(hair,new Set(['fringe','back']));
});
