'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const W=require('../world.js'),rise=W.floorHeight;
const {throughStairwell,throughFoyer}=vm.runInNewContext(
  fs.readFileSync(require.resolve('../render.js'),'utf8')+';({throughStairwell,throughFoyer})'
);
const room=W.floors[1].rooms.find(r=>r.id==='entrance');
const door=W.floors[1].doors.find(d=>d.room===room.id);
const foyer=(eye,b)=>throughFoyer(eye,b,room,door);
const stairs=(eye,y,b,base)=>throughStairwell(eye,y,b,base,rise,W.stairs);

// Put the known visible point on the edge of a box extending away from
// the opening. The box centre alone can be completely out of sight.
function span(point,delta){
  return delta<0?[point+delta,point]:[point,point+delta];
}

test('rays grazing either face of both stairwell cuts survive from above and below',()=>{
  for(const hole of W.stairs)for(const up of [true,false]){
    const base=up?rise:0,eyeY=up?1.59:rise+1.59;
    const near=up?rise-.2:rise,far=up?rise:rise-.2;
    for(const face of [near,far])for(const sx of [-1,0,1])for(const sz of [-1,0,1]){
      // Construct a ray on a rim at one face and 15 cm inwards at
      // the opposite face. Its entire passage through the slab is clear.
      function at(y,lo,hi,side){
        const t=(y-face)/((face===near?far:near)-face);
        return (lo+hi)/2+side*((hi-lo)/2-.15*t);
      }
      const x=y=>at(y,hole.x1,hole.x2,sx),z=y=>at(y,hole.z1,hole.z2,sz);
      const eye={x:x(eyeY),z:z(eyeY)};
      for(const y of [.6,1.5,2.5]){
        const [x1,x2]=span(x(base+y),sx*.74);
        const [z1,z2]=span(z(base+y),sz*.82);
        const [y1,y2]=span(y,(up?1:-1)*(face===near?.4:-.4));
        assert(stairs(eye,eyeY,{x1,x2,y1,y2,z1,z2},base),
          [hole.id,up,face,sx,sz,y].join('/'));
      }
    }
  }
});

test('the slab hides the opposite corridor but retains crossing bounds and the return flight',()=>{
  const eye={x:54,z:8.05};
  const bank={x1:18,x2:21,y1:.05,y2:1.7,z1:8,z2:10.8};
  assert(!stairs(eye,1.59,bank,rise));
  assert(!stairs(eye,rise+1.59,bank,0));
  assert(stairs(eye,1.59,{...bank,y1:3.1,y2:3.6},0));
  assert(stairs(eye,rise+1.59,{...bank,y2:rise+.12},0));
  for(const y of [rise-.21,rise-.12,rise,rise+.02]){
    assert(stairs(eye,y,bank,0));
    assert(stairs(eye,y,bank,rise));
  }
  // The camera can already be upstairs while the player's feet are not.
  for(const h of W.stairs){
    const f=h.flights[1],x=(f.x1+f.x2)/2,z=(f.topZ+f.bottomZ)/2;
    const y=f.base+f.rise/2+1.59;
    assert(stairs({x,z},y,{x1:x-.2,x2:x+.2,y1:.4,y2:2,z1:z-.4,z2:z+.4},0));
    assert(stairs({x,z},y,bank,rise));
  }
});

test('the foyer doorway retains grazing sight lines in both directions',()=>{
  for(const side of [-1,1])for(const edge of [-1,0,1]){
    const gap=door.x+edge*door.width/2;
    for(const slope of [-1.2,-.32,0,.32,1.2])for(const depth of [.12,.65,2.2]){
      const eye={x:gap-slope*1.6,z:door.z-side*1.6};
      const [x1,x2]=span(gap+slope*depth,edge*.9);
      // Alternate the known hit between the near and far target faces.
      for(const dz of [side*.55,-side*depth*.36]){
        const [z1,z2]=span(door.z+side*depth,dz);
        assert(foyer(eye,{x1,x2,z1,z2}),[side,edge,slope,depth,dz].join('/'));
      }
    }
  }
});

test('foyer walls occlude distant lockers but keep the threshold and wing boundaries',()=>{
  const hall={x:35,z:9.4},inside={x:1,z:14};
  const locker={x1:.3,x2:1.1,z1:12.3,z2:15};
  const bench={x1:30,x2:32,z1:8.2,z2:9};
  assert(!foyer(hall,locker));
  assert(!foyer(inside,bench));
  assert(foyer(inside,locker));
  assert(foyer(hall,bench));
  for(const delta of [-.06,0,.06]){
    const eye={x:door.x,z:door.z+delta};
    assert(foyer(eye,locker));
    assert(foyer(eye,bench));
    assert(foyer(hall,{...locker,z1:door.z+delta}));
    assert(foyer(inside,{...bench,z2:door.z+delta}));
  }
  assert(foyer(hall,{...locker,x1:room.x1-.2}));
  assert(foyer(hall,{...locker,x2:room.x2+.2}));
});
