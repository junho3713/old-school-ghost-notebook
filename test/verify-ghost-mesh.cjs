const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');

const assets=vm.runInNewContext(fs.readFileSync(require.resolve('../school-props.js'),'utf8')+';SCHOOL_PROPS');
const unpack=name=>assets.models[name].map(part=>Buffer.from(part,'base64'));

test('the accompanist exports separate neck, head and playing-finger joints',()=>{
  const [vertices,triangles,joints]=unpack('pianist');
  assert.equal(joints.length,triangles.length/7);
  assert.deepEqual([...new Set(joints)].sort(),[0,1,2,3]);
  for(const [i,joint] of joints.entries()){
    for(let corner=0;corner<3;corner++){
      const p=6*triangles.readUInt16LE(7*i+2*corner);
      const x=vertices.readInt16LE(p)/10000,y=vertices.readInt16LE(p+2)/10000;
      const z=vertices.readInt16LE(p+4)/10000;
      if(joint===1)assert.ok(y>1.38&&y<1.68,'neck pivots above the collar');
      if(joint===2)assert.ok(y>1.36,'head includes the fringe but leaves the uniform still');
      if(joint===3)assert.ok(x<-.25&&z>.27&&y>1.20&&y<1.40,'only the outstretched fingers press keys');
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
