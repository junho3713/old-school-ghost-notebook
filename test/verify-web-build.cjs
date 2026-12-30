'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),{createHash}=require('node:crypto');
const {buildWeb}=require('../web-build.cjs');
const {schoolBlocks,restoreSchool}=require('../model-codec.js');
const source=file=>fs.readFileSync(require.resolve('../'+file));
const files=buildWeb({solo:true});
const html=files.get('index.html').toString();
const plan=JSON.parse(html.match(/launchSchool\((\{.*\})\);\n<\/script>/)[1]);
const loader=(fetch,compressed=true)=>vm.runInNewContext(source('web-load.js')+'\n;loadSchoolBlock',{
  fetch,Blob,Response,DecompressionStream:compressed?DecompressionStream:undefined
});
test('Pages loads hashed game and models before audio, without bundling the offline page',()=>{
  assert(html.includes('data-solo')&&!html.includes('1인칭 협동 공포'));
  assert(html.includes('id="launchRetry"')&&!html.includes('base64,'));
  assert.equal(html.match(/preload="none"/g)?.length,2);
  new vm.Script(files.get(plan.game).toString());
  const initial=['index.html',plan.game,...plan.files.map(f=>f.packed)];
  const total=initial.reduce((n,key)=>n+files.get(key).length,0);
  assert(total<3_000_000,'Web startup exceeds 3 MB, excluding audio');
  for(const [url,bytes] of files){
    if(url==='index.html')continue;
    const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
    assert(url.includes('-'+hash+'.')&&html.includes(url),url);
    if(url.endsWith('.mp3'))assert(bytes.equals(source(url.includes('theme-')?'game-theme.mp3':'elise.mp3')));
  }
});
for(const packed of [true,false]){
  test('All exported Blender data survives the '+(packed?'compressed':'legacy')+' browser path',async()=>{
    const requests=[];
    const get=loader(async url=>{requests.push(url);return new Response(files.get(url))},packed);
    const buffers=await Promise.all(plan.files.map(file=>get(file)));
    assert.deepEqual(requests,plan.files.map(f=>packed?f.packed:f.url));
    const props=restoreSchool(structuredClone(plan.props),buffers);
    const original=JSON.parse(source('school-props.js').toString().match(/const SCHOOL_PROPS\s*=\s*(\{[\s\S]*\});\s*$/)[1]);
    schoolBlocks(props,view=>Buffer.from(view.buffer,view.byteOffset,view.byteLength).toString('base64'));
    assert(JSON.stringify(props)===JSON.stringify(original),'Geometry, material, shading or UV data changed');
  });
}
test('the optional investigator texture and sparse UVs travel with the player mesh',()=>{
  const {investigatorUV:uv,investigatorJPEG:jpeg,models}=plan.props;
  if(!uv&&!jpeg)return; // Earlier, untextured .blend exports.
  const [slot,,bytes]=models.rescuer[0];
  assert.equal(uv[0],slot);assert.equal(jpeg[0],slot);
  const model=files.get(plan.files[slot].url);
  assert.equal(model.readUInt16BE(jpeg[1]),0xffd8);
  assert.equal(model.readUInt16BE(jpeg[1]+jpeg[2]-2),0xffd9);
  const buffers=plan.files.map(f=>Uint8Array.from(files.get(f.url)).buffer);
  const map=restoreSchool(structuredClone(plan.props),buffers).investigatorUV;
  assert(map.byteLength>0&&map.byteLength<bytes&&map.byteLength%6===0);
  let previous=-1;
  for(let i=0;i<map.byteLength;i+=6){
    const vertex=map.getUint16(i,true);
    assert(vertex>previous&&vertex<bytes/6,'invalid investigator UV vertex');
    previous=vertex;
  }
});
test('Missing and partial blocks fail before constructing the WebGL scene',async()=>{
  const f=plan.files[0];
  await assert.rejects(loader(async()=>new Response(null,{status:404}))(f),/Missing model/);
  await assert.rejects(loader(async()=>new Response(files.get(f.url).subarray(1)),false)(f),/Truncated model/);
  await assert.rejects(loader(async()=>new Response(files.get(f.packed).subarray(10)))(f));
});
