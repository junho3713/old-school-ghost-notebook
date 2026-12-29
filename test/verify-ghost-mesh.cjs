const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');

const assets=vm.runInNewContext(fs.readFileSync(require.resolve('../school-props.js'),'utf8')+';SCHOOL_PROPS');
const unpack=name=>assets.models[name].map(part=>Buffer.from(part,'base64'));

test('the anatomical cast has a neck pin and an independent three-part glass eye',()=>{
  const [v,f,joints]=unpack('mannequin');
  assert.equal(f.length,joints.length*7);
  assert.deepEqual([...new Set(joints)].sort(),[0,1,2]);
  const [cx,cy,cz,x,y,z]=assets.castPivots;
  assert(Math.hypot(cx,cz)<.025 && cy>1.52 && cy<1.57);
  assert(x<0 && y>1.66 && z>.075);
  const swatches=new Set();
  for(let i=0;i<joints.length;i++)if(joints[i]){
    for(let j=0;j<3;j++){
      const k=f.readUInt16LE(7*i+2*j)*6;
      const p=[0,2,4].map(a=>v.readInt16LE(k+a)/1e4);
      assert(p[1]>1.48,'the fixed pedestal and chest must not rotate on the neck pin');
      if(joints[i]===2){
        swatches.add(f[7*i+6]);
        assert(Math.hypot(p[0]-x,p[1]-y,p[2]-z)<.032);
      }
    }
  }
  assert.equal(swatches.size,3);
});

test('facial albedo and UVs stay attached to the articulated head',()=>{
  const [vertices,triangles,joints]=unpack('pianist');
  const uv=Buffer.from(assets.faceUV,'base64'),rgb=Buffer.from(assets.faceRGB,'base64');
  assert.equal(rgb.length,256*256*3);
  assert.ok(new Set(rgb).size>100,'the packed Blender texture has tonal variation');
  const head=new Set(),seen=new Set();
  for(let i=0;i<joints.length;i++)if(joints[i]===2){
    for(let j=0;j<3;j++)head.add(triangles.readUInt16LE(7*i+2*j));
  }
  assert.equal(uv.length%6,0);
  for(let k=0;k<uv.length;k+=6){
    const id=uv.readUInt16LE(k);
    assert.ok(id<vertices.length/6 && head.has(id));
    assert.ok(!seen.has(id),'one UV pair per split vertex');
    seen.add(id);
  }
  assert.ok(seen.size>1000,'face retains its UV projection');
});

test('bob and loose strands retain directional UVs on the moving head',()=>{
  const [vertices,triangles,joints]=unpack('pianist');
  const flow=Buffer.from(assets.hairUV,'base64');
  assert.equal(flow.length%7,0);
  const head=new Set(),seen=new Set(),rows=[new Set(),new Set()];
  for(let i=0;i<joints.length;i++)if(joints[i]===2){
    for(let j=0;j<3;j++)head.add(triangles.readUInt16LE(7*i+2*j));
  }
  for(let i=0;i<flow.length;i+=7){
    const id=flow.readUInt16LE(i),layer=flow[i+6];
    assert.ok(id<vertices.length/6 && head.has(id),'hair follows the head');
    assert.ok(!seen.has(id),'one flow coordinate per split vertex');
    seen.add(id);
    assert.ok(layer===0 || layer===1);
    rows[layer].add(flow.readUInt16LE(i+4));
  }
  for(const layer of rows)assert.ok(layer.size>=8,'hair has root-to-tip UV variation');
  assert.equal(Buffer.from(assets.knitRGB,'base64').length,256*512*3);
});

test('the accompanist exports separate neck, head, fingers and seated iris joints',()=>{
  const [vertices,triangles,joints]=unpack('pianist');
  assert.equal(joints.length,triangles.length/7);
  assert.deepEqual([...new Set(joints)].sort(),[0,1,2,3,4,5]);
  const pivots=assets.eyeCentres;
  assert.equal(pivots.length,6);
  assert.ok(pivots.every(Number.isFinite));
  assert.ok(Math.hypot(pivots[0]-pivots[3],pivots[1]-pivots[4],pivots[2]-pivots[5])>.04);
  for(const [i,joint] of joints.entries()){
    for(let corner=0;corner<3;corner++){
      const p=6*triangles.readUInt16LE(7*i+2*corner);
      const x=vertices.readInt16LE(p)/10000,y=vertices.readInt16LE(p+2)/10000;
      const z=vertices.readInt16LE(p+4)/10000;
      if(joint===1)assert.ok(y>1.38&&y<1.68,'neck pivots above the collar');
      if(joint===2)assert.ok(y>1.36,'head includes the fringe but leaves the uniform still');
      if(joint===3)assert.ok(x<-.25&&z>.27&&y>1.20&&y<1.40,'only the outstretched fingers press keys');
      if(joint===4||joint===5){
        const axis=(joint-4)*3;
        assert.equal(assets.palette[triangles[i*7+6]][1],22,'gaze moves only the glass iris and pupil');
        assert.ok(Math.hypot(x-pivots[axis],y-pivots[axis+1],z-pivots[axis+2])<.030,'disc sits on its own eye');
      }
    }
  }
});

test('glass highlights are confined to each figure’s eye area',()=>{
  for(const name of ['pianist','mannequin']){
    const [vertices,triangles]=unpack(name);
    let glassFaces=0;
    for(let i=0;i<triangles.length;i+=7){
      if(assets.palette[triangles[i+6]][1]!==22)continue;
      glassFaces++;
      for(let corner=0;corner<3;corner++){
        const p=6*triangles.readUInt16LE(i+2*corner);
        assert.ok(vertices.readInt16LE(p+2)>15500,'eye glass must be on the face');
      }
    }
    assert.ok(glassFaces>0,name+' includes a reflective eye');
  }
});

test('the game export retains sculpted corner normals, contact shade and WebGL 1 indices',()=>{
  for(const name of ['pianist','mannequin']){
    const [vertices,triangles,joints]=unpack(name);
    const detail=Buffer.from(assets.figureAttributes[name],'base64');
    assert.equal(detail.length/4,vertices.length/6);
    let open=0,recessed=0,smoothFaces=0;
    const keys=new Set();
    for(let n=0;n<detail.length;n+=4){
      const length=Math.hypot(detail.readInt8(n),detail.readInt8(n+1),detail.readInt8(n+2));
      assert.ok(Math.abs(length-127)<1, 'normalized direction in '+name);
      if(detail[n+3]>245)open++;
      if(detail[n+3]<205)recessed++;
    }
    for(let i=0;i<triangles.length;i+=7){
      const swatch=triangles[i+6],joint=joints?.[i/7]||0;
      assert.ok(assets.palette[swatch][1]>=22 && assets.palette[swatch][1]<=29);
      const cornerNormals=new Set();
      for(let j=0;j<3;j++){
        const index=triangles.readUInt16LE(i+2*j);
        assert.ok(index<detail.length/4);
        keys.add((index*256+swatch)*8+joint);
        cornerNormals.add(detail.readUIntLE(index*4,3));
      }
      if(cornerNormals.size>1)smoothFaces++;
    }
    assert.ok(open>0 && recessed>0,name+' has open and sheltered surfaces');
    assert.ok(smoothFaces>triangles.length/7*.30,name+' interpolates curved surfaces');
    assert.ok(keys.size<=65536,name+' fits one indexed WebGL 1 draw');
  }
});
