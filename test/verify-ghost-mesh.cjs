const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');

const assets=vm.runInNewContext(fs.readFileSync(require.resolve('../school-props.js'),'utf8')+';SCHOOL_PROPS');
const unpack=name=>assets.models[name].map(part=>Buffer.from(part,'base64'));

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
