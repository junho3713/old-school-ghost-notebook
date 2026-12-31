// Run the real static geometry builder, then intersect its WebGL vertex uploads.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const W = require('../world.js');
const stride=13, chunks=[], vertexBuffers=[];
let vertices;
const canvas2d = new Proxy({}, {get:(_,k) => k==='width'?256:()=>{}});
const no = ()=>{};
const gl = new Proxy({
  ARRAY_BUFFER:'array',ELEMENT_ARRAY_BUFFER:'elements',getExtension:()=>null,
  createBuffer:()=>({}),
  bufferData(kind,data){
    if(kind==='array'){
      assert.equal(vertices,undefined,'missing elements for previous mesh');
      assert.equal(data.constructor.name,'Float32Array');
      assert.equal(data.length%stride,0);
      vertices=data;return;
    }
    assert.equal(kind,'elements');
    assert.ok(vertices,'missing vertex buffer');
    assert.equal(data.constructor.name,'Uint16Array');
    assert.equal(data.length%3,0);
    assert.ok(data.every(index=>index<vertices.length/stride),'index outside the local vertex buffer');
    chunks.push({data:vertices,indices:data});vertices=undefined;
  },
  getShaderParameter(){return true;},getProgramParameter(){return true;},
}, {get:(t,k)=>k in t?t[k]:typeof k==='string' && k===k.toUpperCase()?1:no});
const context=vm.createContext({WORLD:W,atob,
  document:{createElement:()=>({getContext:()=>canvas2d})},gl});
vm.runInContext(fs.readFileSync(require.resolve('../school-props.js'),'utf8')+
  '\n'+fs.readFileSync(require.resolve('../chalk-paths.js'),'utf8')+
  '\n'+fs.readFileSync(require.resolve('../music-board.js'),'utf8')+
  '\n'+fs.readFileSync(require.resolve('../mystery-art.js'),'utf8')+
  '\n'+fs.readFileSync(require.resolve('../render.js'),'utf8')+
  '\ncreateSchoolRenderer({getContext:()=>gl});',context);

assert.equal(vertices,undefined,'missing final element buffer');
// Preserve the opaque/glass pairs used by the stair tests. Each opaque floor
// can span several meshes, each with its own zero-based element indices.
const glassOnly=({data,indices})=>indices.length>0 && indices.every(i=>data[i*stride+11]===12);
let next=0;
for(const floor of [1,2]){
  const start=next;
  while(next<chunks.length && !glassOnly(chunks[next]))next++;
  assert.ok(next>start && next<chunks.length,'missing opaque or glass geometry for floor '+floor);
  vertexBuffers.push(chunks.slice(start,next),[chunks[next++]]);
}
for(;next<chunks.length;next++)vertexBuffers.push([chunks[next]]);
function triangles(meshes){
  const out=[];
  for(const {data,indices} of meshes)for(let i=0;i<indices.length;i+=3){
    const first=indices[i]*stride,second=indices[i+1]*stride;
    const abc=[0,1,2].map(n=>{
      const j=indices[i+n]*stride;
      return [data[j],data[j+1],data[j+2]];
    });
    const min=[0,1,2].map(axis=>Math.min(...abc.map(p=>p[axis])));
    const max=[0,1,2].map(axis=>Math.max(...abc.map(p=>p[axis])));
    out.push({abc,min,max,mat:data[first+11],emit:data[first+12],u0:data[first+9],u1:data[second+9]});
  }
  return out;
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function cast(scene,origin,end){
  const d=sub(end,origin),bounds=[0,1,2].map(i=>[Math.min(origin[i],end[i]),Math.max(origin[i],end[i])]);
  const hits=[];
  for(const tri of scene){
    if(bounds.some(([lo,hi],i)=>tri.max[i]<lo || tri.min[i]>hi))continue;
    const [a,b,c]=tri.abc, e1=sub(b,a),e2=sub(c,a),p=cross(d,e2), det=dot(e1,p);
    if(Math.abs(det)<1e-9)continue;
    const tvec=sub(origin,a), u=dot(tvec,p)/det;
    if(u<0 || u>1)continue;
    const q=cross(tvec,e1), v=dot(d,q)/det;
    if(v<0 || u+v>1)continue;
    const t=dot(e2,q)/det;
    if(t>1e-5 && t<1-.00001)hits.push({tri,t});
  }
  return hits.sort((a,b)=>a.t-b.t);
}
let paneRays=0,signRays=0,doorRays=0;
for(const floor of [1,2]){
  const plan=W.floors[floor],opaque=triangles(vertexBuffers[(floor-1)*2]),
    glass=triangles(vertexBuffers[(floor-1)*2+1]);
  const bayGlass=glass.filter(t=>t.mat===12);
  assert.equal(bayGlass.length,glass.length);
  // Nearby props may not obstruct the pickup or intersect the paper itself.
  // Each footprint is local to the item, including the two tilted half-seals.
  const footprints=[
    ['deskMemo',.246,.176,-.17,.834],['broadcastLog',.32,.24,.19,.832],
    ['stubDriver',.288,.075,.44,.836],['chestPin',.232,.079,-.50,.916],
    ['sealLeft',.152,.357,-.30,.834],['sealRight',.152,.357,.24,.834]
  ];
  // The removable notebook should clear the bag and rest on the new slats.
  const book=plan.props.find(p=>p.type==='notebook');
  if(book)footprints.push(['book',book.w,book.d,book.yaw,book.y]);
  for(const [id,width,depth,yaw,base] of footprints){
    const s=W.spots[id];
    if(s.floor!==floor)continue;
    const x=s.targetX,z=s.targetZ;
    const nearby=opaque.filter(t=>t.max[0]>x-.45 && t.min[0]<x+.45 && t.max[2]>z-.45 && t.min[2]<z+.45);
    assert.equal(cast(opaque,[s.x,1.59,s.z],[x,s.targetY??base,z]).length,0,id+' is hidden from its approach');
    for(const u of [-.49,0,.49])for(const v of [-.49,0,.49]){
      const a=x+u*width*Math.cos(yaw)+v*depth*Math.sin(yaw);
      const b=z+v*depth*Math.cos(yaw)-u*width*Math.sin(yaw);
      assert.equal(cast(nearby,[a,1.45,b],[a,base,b]).length,0,id+' overlaps fixed props');
      assert.ok(cast(nearby,[a,base,b],[a,base-.016,b]).length,id+' should rest on a worktop');
    }
  }
  for(const w of plan.windows.filter(w=>w.kind==='classroom')){
    for(const side of [-1,1])for(const position of [-.28,.26])for(const slope of [-.16,0,.19]){
      const x=w.x+w.width*position;
      const a=[x-slope,1.59,w.z+side*.86],b=[x+slope,1.59,w.z-side*.86];
      assert(W.canStand(floor,a[0],a[2]),w.room+' vantage blocked '+a);
      const solids=cast(opaque,a,b),panes=cast(bayGlass,a,b);
      assert.equal(solids.length,0,'opaque geometry behind '+w.room+' window at '+a);
      assert(panes.length>0,w.room+' window missing transparent surface');
      paneRays++;
    }
    if(w.width<=2.2){
      const a=[w.x,1.59,w.z-.9],b=[w.x,1.59,w.z+.9];
      assert.equal(cast(opaque,a,b).length,0,w.room+' center is opaque');paneRays++;
    }
    const a=[w.x,.58,w.z-.70],b=[w.x,.58,w.z+.70];
    assert(cast(opaque,a,b).length>0,'window lost its wall below sill');
  }
  const roomSigns=plan.signs.filter(s=>s.type==='room');
  const roomLabels=opaque.filter(t=>t.mat===-1 && Math.abs(t.emit-.12)<1e-5);
  assert.equal(roomLabels.length,4*roomSigns.length,'projecting sign should carry exactly two sides');
  assert.equal(new Set(roomSigns.map(s=>s.room)).size,roomSigns.length);
  for(const s of roomSigns){
    const cz=s.z+Math.cos(s.yaw)*.552;
    for(const side of [-1,1]){
      const a=[s.x+side*1.26,1.59,cz+.25],aim=[s.x+side*.0355,s.y,cz+.047];
      const b=a.map((n,i)=>n+(aim[i]-n)*1.05);
      assert(W.canStand(floor,a[0],a[2]),s.text+' sign vantage blocked at '+a);
      const [hit]=cast(opaque,a,b);
      assert(hit && hit.tri.mat===-1,s.text+' has unreadable approach from '+side);
      // Bitmap U grows to the reader's right (westbound: -Z, eastbound: +Z).
      const t=roomLabels.find(t=>Math.abs(t.min[0]-(s.x+side*.0355))<.0001
        && cz>t.min[2] && cz<t.max[2] && t.u0!==t.u1);
      assert(t && Math.sign(t.abc[1][2]-t.abc[0][2])===-side,s.text+' mirrored text');
      // At 1024 × 640 the next classroom should occupy at least 44 × 15
      // pixels even from ten metres down a straight corridor.
      const projection=.74*640/10;
      assert((t.max[2]-t.min[2])*projection>=44 && (t.max[1]-t.min[1])*projection>=15,
        s.text+' too small on approach');
      assert(t.min[1]>2.35 && t.max[1]<3.0,s.text+' intrudes into headroom or the ceiling');
      signRays++;
    }
  }
  for(const d of plan.doors){
    for(const frac of [-1,0,1])for(const y of [.38,.96,1.59,2.0]){
      const x=d.x+frac*(d.width/2-.145),a=[x,y,d.z-.32],b=[x,y,d.z+.32];
      assert.equal(cast(opaque,a,b).length,0,'doorway occupied: '+d.name+' at '+a);
      assert.equal(cast(glass,a,b).length,0,'door pane crosses threshold: '+d.name);
      doorRays++;
    }
  }
  const mirror=plan.props.find(p=>p.room==='corridor'+floor && p.type==='mirror');
  assert(mirror);
  for(const dz of [-.38,-.24,.15,.37]){
    const a=[1.2,1.58,mirror.z+dz], b=[-.4,1.58,mirror.z+dz];
    const physical=cast(opaque,a,b);
    assert(physical[0]?.tri.mat===13,'hall mirror face not foremost');
    assert(physical.some(h=>h.tri.mat===0),'west wall behind mirror missing');
    assert.equal(cast(glass,a,b).length,0,'window glazing clips west hall mirror');
  }
}
console.log({paneRays,signRays,doorRays,mirrors:2});
module.exports={W,vertexBuffers,triangles,cast};
