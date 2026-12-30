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
