'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const W=require('../world.js');
const {corridorOpenings,throughCorridor}=vm.runInNewContext(
  fs.readFileSync(require.resolve('../render.js'),'utf8')+';({corridorOpenings,throughCorridor})'
);
test('every sight line through an actual classroom pane or open door keeps the target visible',()=>{
  let windows=0,doors=0,hidden=0;
  for(const plan of Object.values(W.floors)){
    const portals=corridorOpenings(plan);
    for(const a of [...plan.windows,...plan.doors]){
      const room=plan.rooms.find(r=>r.id===a.room);
      if(room.z1!==0 || a.z!==room.z2 || a.axis!=='x')continue;
      const p=portals.get(room.id);
      assert.ok(p,room.id);
      for(const u of [-.5,0,.5]){
        const gap=a.x+a.width*u;
        for(const inset of [.15,.52,.87])for(const depth of [.28,1.55,5.8]){
          const x=room.x1+inset*(room.x2-room.x1),z=a.z-depth;
          const box={x1:x-.15,x2:x+.35,z1:z-.17,z2:z+.05};
          for(const side of [-.15,0,.35]){
            const target=x+side;
            const camera={x:gap+(gap-target)*1.7/depth,z:a.z+1.7};
            if(camera.x<.25||camera.x>W.width-.25)continue;
            assert(throughCorridor(camera,box,p),room.id+' missed a ray through x='+gap);
            if(a.kind)windows++;else doors++;
          }
          // Independently sample actual rays for any rejected group.
          for(let eye=.5;eye<W.width;eye+=3.5){
            const camera={x:eye,z:a.z+2.3};
            if(throughCorridor(camera,box,p))continue;
            hidden++;
            for(const tx of [box.x1,x,box.x2])for(const tz of [box.z1,z,box.z2]){
              const hit=eye+(tx-eye)*(camera.z-a.z)/(camera.z-tz);
              assert(Math.abs(hit-a.x)>a.width/2);
            }
          }
        }
      }
    }
  }
  assert(windows>300 && doors>300 && hidden>1000);
});
test('a player in a room or on a threshold keeps nearby furnishings, including groups crossing the wall',()=>{
  const portal=corridorOpenings(W.floors[1]).get('restroom');
  const box={x1:.2,x2:.9,z1:2,z2:3.5};
  assert(!throughCorridor({x:40,z:9},box,portal));
  assert(throughCorridor({x:6,z:1},box,portal));
  assert(throughCorridor({x:4.7,z:7.2},box,portal));
  assert(throughCorridor({x:6,z:10},{...box,z2:7.24},portal));
  assert(throughCorridor({x:6,z:10},{...box,x1:-.1},portal));
});

test('sills hide low objects, while grazing rays through every real aperture stay visible',()=>{
  const portal=corridorOpenings(W.floors[1]).get('class1a');
  const camera={x:34.5,z:9};
  const short={x1:34.41,x2:34.59,z1:6.55,z2:6.71,y1:.05,y2:.52};
  assert(!throughCorridor(camera,short,portal,1.59));
  assert(throughCorridor(camera,{...short,y2:.99},portal,1.59));
  assert(throughCorridor(camera,{...short,z1:1,z2:1.6},portal,1.59));
  for(const plan of Object.values(W.floors)){
    const openings=corridorOpenings(plan);
    for(const panel of [...plan.windows,...plan.doors]){
      const gate=openings.get(panel.room);
      if(!gate||panel.axis!=='x'||panel.z!==gate.room.z2)continue;
      for(const height of [panel.sill??0,1.53,panel.head??2.15]){
        if(height<(panel.sill??0)||height>(panel.head??2.15))continue;
        for(const eye of [.82,1.59,2.18])for(const z of [.25,.72,2.1]){
          const y=height+(height-eye)*z/1.8;
          if(y<0||y>W.floorHeight)continue;
          const target={x1:panel.x-.02,x2:panel.x+.02,z1:panel.z-z-.02,z2:panel.z-z+.02,y1:y-.02,y2:y+.02};
          assert(throughCorridor({x:panel.x,z:panel.z+1.8},target,gate,eye),panel.room);
        }
      }
    }
  }
});
