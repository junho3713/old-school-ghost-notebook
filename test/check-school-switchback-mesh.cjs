const assert=require('node:assert/strict');
const {W,vertexBuffers,triangles,cast}=require('./check-school-window-mesh.cjs');
const plans=[triangles(vertexBuffers[0]),triangles(vertexBuffers[2])];
const first=W.stairs[0].flights[0],firstX=(first.x1+first.x2)*.5;
const firstZ=first.bottomZ+(first.topZ-first.bottomZ)*.5/first.steps,firstY=first.base+first.rise/first.steps;
let mesh;
for(const buffer of vertexBuffers.slice(4)){
  const candidate=triangles(buffer);
  const hit=cast(candidate,[firstX,firstY+.05,firstZ],[firstX,firstY-.05,firstZ])[0];
  if(hit?.tri.mat===1){mesh=candidate;break;}
}
assert(mesh,'stair mesh contains the first concrete tread');
let treadTests=0,bodyTests=0,turns=0,thresholdTests=0;
function clearBody(x,y,z){
  const a=[x,y+.012,z],b=[x,y+1.93,z];
  assert.equal(cast(mesh,a,b).length,0,'stair furniture crosses player at '+a);
  for(let floor=0;floor<plans.length;floor++){
    const local=p=>[p[0],p[1]-W.floorHeight*floor,p[2]];
    assert.equal(cast(plans[floor],local(a),local(b)).length,0,'floor or light crosses player at '+a);
  }
  bodyTests++;
}
for(const s of W.stairs){
  const [low,high]=s.flights,l=s.landing;
  assert(low.topZ===high.bottomZ && low.bottomZ===high.topZ,'flights must reverse');
  for(const f of s.flights)for(let i=0;i<f.steps;i++)for(const u of [.23,.53,.77]){
    const x=f.x1+(f.x2-f.x1)*u;
    const z=f.bottomZ+(f.topZ-f.bottomZ)*(i+.55)/f.steps;
    const y=f.base+(i+1)*f.rise/f.steps;
    const hit=cast(mesh,[x,y+.08,z],[x,y-.06,z])[0];
    assert(hit && hit.tri.mat===1 && Math.abs(hit.tri.abc[0][1]-y)<.0001,'missing tread at '+[x,y,z]);
    clearBody(x,y,z);treadTests++;
  }
  for(const t of [.22,.50,.78]){
    const z=l.z1+(l.z2-l.z1)*t;
    const left=l.x1+.33,right=l.x2-.33;
    for(const u of [.05,.32,.60,.83,.95]){
      const x=left+(right-left)*u,y=l.y;
      const hits=cast(mesh,[x,y+.10,z],[x,y-.20,z]);
      assert(hits[0] && hits[0].tri.mat===1 && Math.abs(hits[0].tri.abc[0][1]-y)<1e-4);
      clearBody(x,y,z);
    }
    for(const h of [.22,.46,.91,1.60]){
      assert.equal(cast(mesh,[left,l.y+h,z],[right,l.y+h,z]).length,0,'midlanding obstructed '+s.id);
      turns++;
    }
  }
  for(const [index,f] of s.flights.entries()){
    const x=(f.x1+f.x2)/2,free=index*W.floorHeight,blocked=(1-index)*W.floorHeight;
    const approach=y=>cast(mesh,[x,y+.90,s.z2+.26],[x,y+.90,s.z2-.25]);
    assert.equal(approach(free).length,0,'rail across intended approach '+s.id);
    assert(approach(blocked).length>0,'unguarded drop at wrong lane '+s.id);
    thresholdTests+=2;
  }
}
console.log({treadTests,bodyTests,midLandingClearances:turns,thresholdTests});
