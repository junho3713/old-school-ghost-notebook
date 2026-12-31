// The figures have their own surfaces. All material grain uses rest-pose metres.
const FIGURE_SURFACE_GLSL = `
  float figureHash(vec3 cell){
    vec3 a=fract(cell*vec3(.173,.137,.197)+vec3(.21,.49,.14));
    a+=dot(a,a.yzx+.53);
    return fract((a.x+a.y)*a.z*3.17);
  }
  float figureMottle(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f*=f*(3.-2.*f);
    vec4 lower=vec4(figureHash(i),figureHash(i+vec3(1.,0.,0.)),
                    figureHash(i+vec3(0.,1.,0.)),figureHash(i+vec3(1.,1.,0.)));
    i.z+=1.;
    vec4 upper=vec4(figureHash(i),figureHash(i+vec3(1.,0.,0.)),
                    figureHash(i+vec3(0.,1.,0.)),figureHash(i+vec3(1.,1.,0.)));
    vec4 slice=mix(lower,upper,f.z);
    return mix(mix(slice.x,slice.y,f.x),mix(slice.z,slice.w,f.x),f.y);
  }
  // Scale the highlight with the light's incidence; deep painted creases stay dark.
  vec3 figureLight(float m,vec3 dye,vec3 n,vec3 view,vec3 l,
                   float exponent,vec3 reflection,float ao){
    float nl=max(0.,dot(n,l));
    vec3 sum=view+l;
    vec3 h=sum*inversesqrt(max(.001,dot(sum,sum)));
    float nh=max(0.,dot(n,h));
    float diffuse=.055+.945*nl;
    float lobe=pow(nh,exponent);
    if(m>22.5&&m<23.5){
      // Soft tissue catches a little light just beyond a convex cheek or knuckle.
      diffuse=.92*diffuse+.08*max(0.,(dot(n,l)+.38)/1.38);
    }else if(m>23.5&&m<24.5){
      vec3 guide=abs(n.y)<.95?vec3(0.,1.,0.):vec3(0.,0.,1.);
      vec3 tangent=normalize(guide-n*dot(guide,n));
      float along=dot(tangent,h)+.17-.26*nh;
      lobe=pow(max(0.,1.-along*along),13.)*nh*nh*nh;
    }else if(m>24.5&&m<25.5){
      // Small grazing reflection from the nap, strongest at a turned sleeve edge.
      lobe=pow(1.-max(0.,dot(n,view)),3.)*(.36+.64*nh);
    }
    float highlightMask=smoothstep(-.025,.28,dot(n,l))*(.28+.72*nl);
    return dye*diffuse*mix(.59,1.,ao)+reflection*lobe*highlightMask*mix(.42,1.,ao);
  }
  vec3 shadeFigure(float m,vec3 dye,vec3 p,vec3 n,vec3 view,vec4 fixture,
                   vec3 position,float beam,float d2,float ao){
    float distanceToEye=sqrt(d2);
    float fine=1.-smoothstep(1.1,3.4,distanceToEye);
    float middle=1.-smoothstep(3.5,8.,distanceToEye);
    float broad=figureMottle(p*8.4+vec3(2.7,.6,5.1))-.5;
    float exponent=13.;
    vec3 reflection=vec3(.045);
    if(m<22.5){
      // Clouded glass retains a small pale catchlight over a dark painted iris.
      exponent=78.;
      reflection=vec3(.76,.83,.86);
    }else if(m<23.5){
      float skin=smoothstep(.12,.42,dot(dye,vec3(.28,.57,.15)));
      float stain=smoothstep(.02,.37,broad)*middle*skin;
      dye*=mix(vec3(1.),vec3(.94,.955,1.008),stain);
      dye*=1.+broad*.035;
      exponent=23.;
      reflection=vec3(.044,.049,.054)*skin;
    }else if(m<24.5){
      float clumps=figureMottle(vec3(p.x*28.+p.z*8.,p.y*5.,p.z*23.))-.5;
      float fibres=sin(p.x*564.+p.z*219.+p.y*27.+9.*clumps);
      dye*=1.+middle*.24*clumps+.027*fibres*fine;
      reflection=vec3(.12,.132,.145)*(.89+.55*clumps);
    }else if(m<25.5){
      float across=p.x+.67*p.z;
      float twill=sin(across*388.+p.y*352.)*sin(p.y*225.-across*154.);
      float sleeve=smoothstep(.158,.22,abs(p.x));
      float acrossKnit=mix(1014.*p.x+264.*p.z,851.*p.z+367.*p.x,sleeve);
      float rib=sin(acrossKnit+3.7*sin(p.y*25.)+broad*5.);
      float yarn=sin(acrossKnit*1.52+p.y*733.)*sin(p.y*826.+rib*1.7);
      dye*=1.+.11*broad*middle+.03*twill*fine+(.068*rib+.044*yarn)*fine;
      if(dye.r>.5){
        float age=.34*(1.-smoothstep(1.07,1.29,p.y))+.23*smoothstep(.18,.29,abs(p.x));
        dye*=mix(vec3(1.),vec3(.73,.68,.62),age*(.49+.66*broad));
      }
      reflection=mix(vec3(.079,.085,.09),dye,.19);
    }else if(m<26.5){
      float pits=smoothstep(.72,.93,figureMottle(p*72.))*fine;
      dye*=1.+middle*.15*broad-.12*pits;
      reflection=vec3(.021,.023,.023);
    }else if(m<27.5){
      float scuff=smoothstep(.06,.41,broad)*middle;
      dye*=1.+.064*broad*middle;
      exponent=mix(29.,12.,scuff);
      reflection=mix(vec3(.12,.128,.123),vec3(.045,.05,.048),scuff);
    }else if(m<28.5){
      dye*=1.+.11*broad*middle;
      exponent=22.;
      reflection=vec3(.091,.087,.082)*(.83+.37*broad);
    }else{
      float patina=smoothstep(.02,.39,broad);
      dye*=1.-patina*.105*middle;
      exponent=mix(46.,18.,patina);
      reflection=mix(.16+.24*dye,.076+.08*dye,patina);
    }
    float upward=clamp(n.y*.5+.5,0.,1.);
    vec3 result=dye*mix(vec3(.079,.107,.133),vec3(.161,.213,.248),upward)*ao;
    if(beam>.001){
      // The torch sits just below the eye and to one side of the lens.
      vec3 l=normalize(view*distanceToEye+vec3(-direction.z*.15,-.12,direction.x*.15));
      result+=figureLight(m,dye,n,view,l,exponent,reflection,ao)
             *vec3(1.,.93,.82)*beam*1.73/(1.+d2*.075);
    }
    if(fixture.w>.5){
      vec3 delta=fixture.xyz-position;
      float d=max(.01,dot(delta,delta));
      result+=dye*vec3(.185,.207,.178)*ao;
      result+=figureLight(m,dye,n,view,delta*inversesqrt(d),exponent,reflection,ao)
             *vec3(.95,1.,.88)*1.38/(1.+d*.115);
    }
    return result;
  }
`;

/* A single static mesh per floor, with separate reusable meshes for moving actors. */
// Rays to an interior prop must pass a door or window on the corridor wall.
// Retain a safety margin around the frame. A doorway is treated as fully
// open, including the sliding leaf's travel.
function corridorOpenings(plan){
  const result=new Map();
  for(const room of plan.rooms){
    if(room.z1!==0)continue;
    const gaps=[...plan.doors,...plan.windows].filter(a=>a.room===room.id && a.axis==='x' && a.z===room.z2)
      .map(a=>[a.x-a.width/2-.095,a.x+a.width/2+.095,(a.sill??0)-.09,(a.head??Infinity)+.09]);
    if(gaps.length)result.set(room.id,{room,gaps,index:result.size});
  }
  return result;
}
function throughCorridor(camera,b,portal,eyeY){
  const {room,gaps}=portal,front=room.z2;
  if(camera.z<=front+.04 || b.z2>=front-.04 || b.z1<0 || b.x1<room.x1 || b.x2>room.x2)return true;
  const far=(camera.z-front)/(camera.z-b.z1),near=(camera.z-front)/(camera.z-b.z2);
  const left=b.x1-camera.x,right=b.x2-camera.x;
  const x1=camera.x+left*(left<0?near:far);
  const x2=camera.x+right*(right>0?near:far);
  let y1=-Infinity,y2=Infinity;
  if(eyeY!==undefined&&b.y1!==undefined&&b.y2!==undefined){
    const bottom=b.y1-eyeY,top=b.y2-eyeY;
    y1=eyeY+bottom*(bottom<0?near:far);
    y2=eyeY+top*(top>0?near:far);
  }
  for(const gap of gaps){
    if(x1<=gap[1]&&x2>=gap[0]&&y2>=gap[2]&&y1<=gap[3])return true;
  }
  return false;
}
// A floor cell can straddle two classrooms (e.g. trim or a cupboard
// mounted in a partition). Keep every opening of *either* room. Assign
// once at build time, without narrowing the bounds at the cut.
function floorCellPortal(box,openings,width){
  if(box.z1<0 || box.x1<0 || box.x2>width)return;
  let found;
  for(const gate of openings.values()){
    const r=gate.room;
    if(box.z2>=r.z2-.04)return;
    if(box.x2<r.x1 || box.x1>r.x2)continue;
    if(!found)found=gate;
    else found={room:{x1:Math.min(found.room.x1,r.x1),x2:Math.max(found.room.x2,r.x2),z2:r.z2},
      gaps:found.gaps.concat(gate.gaps)};
  }
  return found;
}
// Reverse the sight line when the eye is inside a classroom. A box
// crossing the corridor edge can still be seen from inside the room
// unless the entire box is beyond one of the two side partitions.
function outOfRoom(eye,b,gate){
  const {room,gaps}=gate,depth=room.z2-eye.z;
  if(depth<.06 || b.z2<=room.z2)return true;
  if(b.z1<=room.z2+.06 && b.x2>=room.x1-.06 && b.x1<=room.x2+.06)return true;
  const near=depth/Math.max(depth,b.z1-eye.z),far=depth/(b.z2-eye.z);
  const a=b.x1-eye.x,d=b.x2-eye.x;
  const left=eye.x+a*(a<0?near:far),right=eye.x+d*(d>0?near:far);
  for(const gap of gaps)if(left<=gap[1] && right>=gap[0])return true;
  return false;
}
// At the opaque slab between floors, project the entire target box onto
// the slab. If that rectangle misses both stairwells no sight line survives.
// Test the eye height, not the player's floor: they disagree on the return run.
function throughStairwell(eye,height,b,base,rise,holes){
  if(height==null || b.y1==null || b.y2==null)return true;
  const up=height<rise-.23;
  const plane=up?rise-.2:rise;
  if(!up && height<=rise+.03)return true;
  const first=base+(up?b.y1:b.y2),last=base+(up?b.y2:b.y1);
  if(up?first<plane:first>plane)return true;
  const near=(plane-height)/(first-height),far=(plane-height)/(last-height);
  const x1=eye.x+(b.x1-eye.x)*(b.x1<eye.x?near:far);
  const x2=eye.x+(b.x2-eye.x)*(b.x2>eye.x?near:far);
  const z1=eye.z+(b.z1-eye.z)*(b.z1<eye.z?near:far);
  const z2=eye.z+(b.z2-eye.z)*(b.z2>eye.z?near:far);
  for(const hole of holes){
    if(z1<=hole.z2+.09 && z2>=hole.z1-.09 && x1<=hole.x2+.09 && x2>=hole.x1-.09)return true;
  }
  return false;
}
// The foyer is on the opposite side of the hall from the classrooms.
// A ray going either way must cross its single opening. Keep any box
// touching the threshold or the outside edge of the wing.
function throughFoyer(eye,b,room,door){
  const front=door.z;
  if(eye.z<front-.08){
    if(b.z1<=front+.08 || b.x1<room.x1-.01 || b.x2>room.x2+.01)return true;
  }else if(eye.z>front+.08){
    if(b.z2>=front-.08 || eye.x<room.x1 || eye.x>room.x2)return true;
  }else return true;
  const side=eye.z<front;
  const near=(front-eye.z)/((side?b.z1:b.z2)-eye.z);
  const far=(front-eye.z)/((side?b.z2:b.z1)-eye.z);
  const left=eye.x+(b.x1-eye.x)*(b.x1<eye.x?near:far);
  const right=eye.x+(b.x2-eye.x)*(b.x2>eye.x?near:far);
  return left<=door.x+door.width/2+.10 && right>=door.x-door.width/2-.10;
}
// The partner can turn without a second scene pass. A circle of 256 horizontal
// rays covers the whole floor around the player, even when aiming straight down.
// The first and last texels meet behind them. R stores distance in 6 cm steps.
function makeTorchDepth(){
  const pixels=new Uint8Array(256*4),ix=new Float32Array(256),iz=new Float32Array(256);
  for(let i=0;i<256;i++){
    const t=4*i/255-2,x=t<-1?-2-t:t>1?2-t:t,z=1-Math.abs(t);
    const d=Math.hypot(x,z);
    ix[i]=d/(x||1e-8);iz[i]=d/z;
  }
  const blockers={};
  let floor=0,x=0,z=0,entry=-1,stalls=-1;
  function clip(x1,z1,x2,z2){
    x1-=x;x2-=x;z1-=z;z2-=z;
    if(x1>15 || x2< -15 || z1>15 || z2< -15)return;
    for(let i=0;i<256;i++){
      const a=x1*ix[i],b=x2*ix[i],c=z1*iz[i],d=z2*iz[i];
      const near=Math.max(Math.min(a,b),Math.min(c,d));
      if(near>=0 && near<=Math.min(Math.max(a,b),Math.max(c,d)) && near<pixels[4*i]*.06)
        pixels[4*i]=Math.round(near/.06);
    }
  }
  function update(p,wash,clock){
    const door=WORLD.washEntry,first=p.floor===1;
    const slide=first?door.openness(wash,clock):0;
    const leaves=first?Number(wash?.stalls?.[0]===false)+2*Number(wash?.stalls?.[1]===false):0;
    if(floor===p.floor && entry===slide && stalls===leaves && Math.abs(x-p.x)<.015 && Math.abs(z-p.z)<.015)return false;
    floor=p.floor;x=p.x;z=p.z;entry=slide;stalls=leaves;
    pixels.fill(255);
    const plan=WORLD.floors[floor];
    for(const wall of plan.walls)clip(wall.x1-.075,wall.z1-.075,wall.x2+.075,wall.z2+.075);
    for(const prop of blockers[floor]??=plan.props.filter(WORLD.blocksLamp)){
      const q=WORLD.propBounds(prop,wash);
      clip(q.x-q.hw,q.z-q.hd,q.x+q.hw,q.z+q.hd);
    }
    if(first)for(const [i,panel] of door.panels.entries()){
      const cx=door.panelX(i,entry);
      clip(cx-door.width/2,panel.z-.03,cx+door.width/2,panel.z+.03);
    }
    return true;
  }
  return {pixels,update};
}
function teamTorch(camera,peers){
  if(camera.locked || camera.study || !peers?.length)return;
  return peers.find(p=>p?.lamp && !p.trapped && !p.away && !p.fitting && p.floor===camera.floor);
}
// The shared washroom clock drives the sounds, door, pull and wet prints.
// No local timeouts: a late joiner sees the same beat, and a solo pause freezes it.
function thirdStallMotion(s,clock){
  const m=s?.mystery;
  const elapsed=t=>t>0 && clock>=t?clock-t:Infinity;
  const knock=elapsed(s?.washKnockAt);
  const playing=s?.day===1 && m;
  const scare=playing?elapsed(m.scareAt):Infinity;
  const after=playing?elapsed(m.answerAt):Infinity;
  const due=playing&&(m.responseAt||m.answerAt);
  const [first,last]=WORLD.washroom.replyLead;
  const a=elapsed(due?due-first:0),b=elapsed(due?due-last:0);
  const fade=(t,ms)=>Math.max(0,1-t/ms);
  const strike=(t,power)=>t<540?power*Math.sin(.034*t)*Math.exp(-t/128):0;
  const swing=(t,scale)=>t<900?scale*Math.abs(Math.sin(.016*t))*Math.exp(-t/247):0;
  const hit=scare<=knock && scare<760;
  const ring=hit?swing(scare,1.62):swing(knock,1.02)+swing(a,.51)+swing(b,.83);
  const flex=hit?-strike(scare,.057):strike(knock,.017)-strike(a,.023)-strike(b,.034);
  const latch=WORLD.stallPose(2,flex*2/Math.PI);
  // Both impressions stay until the key reaches the tile. A failed attempt
  // leaves a larger mark for one breath, with no phantom second reply.
  const print=t=>t<2510?Math.min(1,t/79)*Math.min(1,fade(Math.max(0,t-1240),1270)):0;
  return {...latch,ring,marks:playing?m.knocks:0,
    left:print(a),right:print(b),slap:Math.min(1,scare/42)*fade(scare,1470),
    glint:playing&&m.keyRevealed&&!m.keyTaken?.28+.72*fade(after,1850):0};
}
// The desk, its first window and the moving figure share game time. No
// local animation restarts when a partner joins or the player looks back.
const paneSymbols=['ragRack','ragStall1','ragStall2'];
function paneMotion(m,clock){
  const age=clock-m.paneAt;
  const ease=(a,b)=>{
    const k=Math.min(1,Math.max(0,(age-a)/(b-a)));
    return k*k*(3-2*k);
  };
  const fall=ease(2090,2630),slide=ease(2110,2890);
  return {face:age>=0 && age<2630,hand:age>=670 && age<2890,
    lean:ease(70,690),press:ease(670,940),turn:ease(1070,1510),
    mist:ease(750,1280),fall,slide,ink:ease(2640,WORLD.spots.dutyPane.readAfter),
    symbol:paneSymbols.indexOf(m.ragSpot)};
}
function pressedKey(m,clock){
  const key=m?.lastKey;
  if(!key||!Number.isInteger(key.index)||key.index<0||key.index>=7||!Number.isFinite(key.at))return null;
  const t=clock-key.at;
  if(t<0 || t>=480)return null;
  const u=Math.min(1,t/65,(480-t)/266);
  return {index:key.index,angle:.031*u*u*(3-2*u)};
}
// Share the apparition with witnesses without copying the book's letters.
// On a wrong call the child reaches the glass before the handprint lands.
function rollReflection(r,reader,localCount,clock){
  const remaining=r.retryAt-clock;
  const lift=r.released?Math.max(0,clock-(r.releasedAt??clock)):0;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const fade=clamp((2450-lift)/1100);
  const remote=reader && !reader.away && !reader.trapped && !reader.lamp && reader.floor===2?reader.rollMarks:null;
  const count=localCount??remote;
  const listening=count!=null && r.letters.every(Boolean);
  let distance=listening?2.24-.425*count:r.letters.every(Boolean)?3.45:6.5;
  let fright=0,palm=0;
  if(remaining>0){
    const age=3800-remaining;
    fright=clamp(age/345)*clamp(remaining/1050);
    palm=clamp((age-338)/110)*clamp(remaining/1370);
    distance=.965-(fright*.575)+2.48*clamp(1-remaining/1000);
  }else if(r.released)distance=.965+1.65*clamp((lift-640)/1480)**2;
  return {distance,fade,hand:clamp(lift/680),fright,palm,
    ink:localCount==null?0:r.released?clamp(1-lift/1400):remaining>0?clamp(1-(3800-remaining)/415):1};
}
// The server has already put both players at the entrance. Use a local
// insert at the original stand so a wandering cast cannot put us in a wall.
function shroudPose(ms,spot,aspect){
  function ease(a,b){
    const t=Math.max(0,Math.min(1,(ms-a)/(b-a)));
    return t*t*(3-2*t);
  }
  const settle=ease(310,1560),read=ease(1140,3030);
  const azimuth=.32-.25*settle-.09*read;
  const radius=.99+.63*settle-1.02*read+Math.max(0,.64-aspect)*.88*read;
  const pulse=Math.exp(-(((ms-1540)/84)**2))+.45*Math.exp(-(((ms-1770)/96)**2));
  return {floor:2,x:spot.targetX+radius*Math.sin(azimuth),z:spot.targetZ+radius*Math.cos(azimuth),
    yaw:Math.PI+azimuth,pitch:-.072-.122*settle+.104*read,eyeHeight:1.584-.204*settle-.224*read,
    lamp:true,lift:1-settle,pulse};
}
// Local presentation clock only. Winning, saving and both players' last
// positions remain authoritative even when a player skips the walk.
function departurePose(ms,gate,returned){
  const t=Math.max(0,Math.min(6600,ms));
  function ease(from,to){
    const u=Math.max(0,Math.min(1,(t-from)/(to-from)));
    return u*u*(3-2*u);
  }
  const walk=ease(1700,5740),stride=Math.sin(walk*7*Math.PI)*Math.sin(Math.PI*walk);
  const bend=ease(3170,5520);
  return {floor:1,x:gate.x+.032*stride,z:gate.z-2.025+2.853*walk,
    yaw:.007*stride+.061*Math.sin(Math.PI*ease(1930,4680)),
    pitch:-.107+.075*ease(420,2310)-(returned?.495:.649)*bend,
    eyeHeight:1.53+.028*Math.cos(walk*14*Math.PI)*Math.sin(Math.PI*walk)-.082*bend,
    swing:[1.5*ease(550,2450),1.5*ease(873,2800)],
    beat:(t-2325)/300,ms:t,returned:!!returned,lamp:false};
}
// The two faces of the chosen pull share one spindle. Outside the timed
// ritual both doors twitch, then only the haunted door follows the rod.
function musicPullAngle(game,door,clock,sweep){
  const m=game?.music;
  if(game?.day!==2 || !m || m.sealed || m.progress===3)return 0;
  if(!m.startedAt){
    const t=(clock+(door==='musicRearDoor'?240:0))%2400;
    return .135*Math.sin(t*Math.PI/300)+.116*Math.sin(t*Math.PI/60)*Math.exp(-t/330);
  }
  if(m.door!==door || m.steadyBy || m.guardBy)return 0;
  if(clock<m.hushUntil){
    const t=Math.max(0,clock-m.startedAt);
    return t<510?.85*Math.sin(t*Math.PI/510)**2:0;
  }
  return sweep;
}
// Keep the loose edge just below the lowest louvre. A second knock
// releases the paper without restarting the figure outside the locker.
function lockerNoteLift(game,clock){
  const door=game.lockup,roll=game.mystery?.roll;
  if(game.mode!=='coop' || game.phase!=='active' || game.practice || roll?.released ||
     !Number.isFinite(door?.firstKnockAt) || door.freedAt!=null || clock<door.firstKnockAt+5400)return 0;
  if(door.noteAt==null)return roll?.vent?0:.034;
  const seconds=Math.max(0,(clock-door.noteAt)*.001);
  return Math.max(0,.034-.30*seconds*seconds);
}
// Both pupils see the same visit from opposite sides of the steel. Only
// the first knock in a capture can start it, even across a solo reload.
function lockerVisit(game,clock,cell){
  const e=game?.lockup;
  if(!Number.isFinite(e?.firstKnockAt) || e.freedAt!=null || game.phase!=='active')return null;
  const t=clock-e.firstKnockAt,held=game.players[e.id];
  if(t<300 || t>=5400 || !held?.trapped || held.away)return null;
  const ease=(lo,hi,v=t)=>{
    const u=Math.min(1,Math.max(0,(v-lo)/(hi-lo)));
    return u*u*(3-2*u);
  };
  const recoil=e.drivenAt==null?0:ease(0,450,clock-e.drivenAt);
  const leave=Math.max(recoil,ease(4330,5400));
  if(leave>=1)return null;
  const advance=ease(330,1540),snap=ease(1790,2140),near=snap*(1-leave);
  const nod=ease(970,1570),gaze=ease(1370,1450),tip=ease(2700,3510);
  const breath=Math.sin(t*.0053),sway=.006*Math.sin(t*.007);
  const x=cell.x-.048+.49*(1-advance)+.114*(1-snap)+sway-.16*leave;
  const z=cell.z+.552+.87*(1-advance)+.39*(1-snap)+.52*leave;
  const helper=game.players[e.id==='p1'?'p2':'p1'];
  const clearance=!helper || helper.floor!==cell.floor || helper.away || helper.trapped?
    1:ease(.52,.98,Math.hypot(x-helper.x,z-helper.z));
  const fade=ease(300,810)*(1-leave)*clearance;
  if(fade<=0)return null;
  return {x,z,fade,near,recoil,
    bend:(.16*nod+.32*snap+.006*breath)*(1-leave),
    tilt:.48*(1-nod)+.27*nod-.17*snap-.39*tip+.40*recoil,
    look:-.61*(1-nod)+.13-.12*tip+.45*recoil,
    nod:.077-.42*near+.013*breath-.20*recoil,
    iris:.19*(1-gaze)-.12*gaze+.15*ease(2370,2440)-.08*tip};
}
// A short lid closure with a longer release, at unequal intervals. Game time
// keeps both views of one student in phase even when only the glass is visible.
function investigatorLife(clock,id){
  const millis=(clock+(id==='p2'?1120:0))%18100;
  const t=millis<4200?millis-1970:millis<8500?millis-6010:
          millis<12300?millis-10250:millis-15090;
  const u=Math.max(0,Math.min(1,t<80?t/80:(210-t)/110));
  const phase=clock*.001+(id==='p2'?3.08:0);
  const breath=Math.sin(phase*1.54+.21*Math.sin(phase*.51));
  return [u*u*(3-2*u),breath,Math.sin(phase*1.54-.36),Math.sin(phase*2.2)];
}

// Corridor enamel is painted once into the same 256 × 80 atlas cells as
// the ordinary labels. The map keeps the full room names from the plan.
function paintHallSign(c,text,type){
  const classroom=/^([12]-[A-C]) (교실|폐교실)$/.exec(text);
  const turn=type==='direction',stair=turn || text.endsWith('계단');
  const green=stair || type==='landing' || text==='비상구';
  const paper=green?'#204d42':'#dcd2b4',ink=green?'#f5ebca':'#17241f';
  c.fillStyle=paper;c.fillRect(0,0,256,80);
  c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(5,5,246,70);
  c.textAlign='center';c.textBaseline='middle';
  function write(value,x,y,size,width,color=ink){
    c.fillStyle=color;
    c.font='bold '+size+'px Arial, Malgun Gothic, sans-serif';
    c.fillText(value,x,y,width);
  }
  if(classroom){
    write(classroom[1],85,43,71,130);
    if(classroom[2]==='폐교실'){
      // An old reassignment stamp leaves the original class number intact.
      c.save();c.translate(195,40);c.rotate(-.044);
      c.fillStyle='#773e30';c.fillRect(-41,-29,82,58);
      write('폐교실',0,-11,26,76,paper);
      write('분실물',0,14,23,72,paper);
      c.restore();
    }else{
      c.fillStyle='#746e59';c.fillRect(156,16,2,48);
      write('교실',197,43,35,70);
    }
  }else if(stair){
    c.fillStyle=ink;
    if(turn){
      // Facing the east end wall, the stair door lies to the viewer's left.
      c.beginPath();c.moveTo(19,40);c.lineTo(48,13);c.lineTo(48,32);
      c.lineTo(72,32);c.lineTo(72,48);c.lineTo(48,48);c.lineTo(48,67);
      c.closePath();c.fill();
    }else{
      for(let i=0;i<4;i++)c.fillRect(20+i*13,53-i*12,14,12+i*12);
      c.lineWidth=5;c.beginPath();c.moveTo(20,42);c.lineTo(49,15);c.stroke();
    }
    write(text==='중앙 계단'?'중앙계단':'비상계단',157,43,46,157);
  }else{
    const name=text.replace(' · ','·');
    write(name,128,43,name.length>4?39:58,216);
  }
  c.fillStyle=ink;
  for(const x of [12,244]){c.beginPath();c.arc(x,40,2.4,0,Math.PI*2);c.fill();}
}

// Locations on the front of the original PA desk, in metres relative to its
// Blender origin. The close-up and the normal walkable room share this rack.
const paRack={
  centre:-.1515,step:.243,meterY:1.197,needleY:1.137,needleZ:-.016,
  switchY:1.075,switchZ:-.011,capZ:.018,aimY:1.176,aimZ:-.030,lens:1.78,
  lane(i){return this.centre+(i-1.5)*this.step;}
};
function paMixerView(bounds){
  const desk=WORLD.floors[1].props.find(p=>p.type==='broadcast');
  const {x,y,w,h}=bounds,tilt=.18,c=Math.cos(tilt),s=Math.sin(tilt);
  // A longer lens keeps the near rocker from hiding the outermost number
  // plates. Share the projection with the shader, including the cap depth.
  const f=paRack.lens*h,range=Math.max(f*1.16/w,.52);
  const dy=paRack.switchY-paRack.aimY,dz=paRack.switchZ+paRack.capZ-paRack.aimZ;
  const scale=f/(range-dy*s-dz*c);
  const buttons=Array.from({length:4},(_,i)=>({
    x:x+w/2+(i-1.5)*paRack.step*scale,
    y:y+h/2+(dz*s-dy*c)*scale,
    size:Math.max(44,.14*scale)
  }));
  return {floor:1,x:desk.x+paRack.centre,z:desk.z+paRack.aimZ+range*c,
    eyeHeight:paRack.aimY+range*s,yaw:Math.PI,pitch:-tilt,lamp:true,buttons};
}
function paControlPose(pa,i,phase=1){
  const bit=1<<i,mask=pa?.mask??0;
  const on=(mask&bit)?1:0,from=((pa?.previous??mask)&bit)?1:0;
  const pressed=pa?.last===i,delay=pressed?0:.085;
  const t=(pa?.last??-1)<0?1:Math.max(0,Math.min(1,(phase-delay)/(1-delay)));
  // A rocker snaps over its detent. The moving coil follows with a slower
  // damped overshoot and comes to rest exactly on its painted sector.
  const u=Math.min(1,t*3.1),snap=u*u*(3-2*u);
  const coil=t===1?1:1-Math.exp(-6.8*t)*(Math.cos(7.8*t)+6.8/7.8*Math.sin(7.8*t));
  const travel=from+(on-from)*snap,reading=from+(on-from)*coil;
  return {needle:Math.max(-.825,-.76+1.35*reading),rocker:(travel*2-1)*.34,
    press:pressed && u<1 ? .005*Math.sin(Math.PI*u) : 0,lit:travel>.5};
}

function createSchoolRenderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:true, powerPreference:'low-power'});
  if (!gl) throw new Error('WebGL을 시작할 수 없습니다. 브라우저의 그래픽 가속 설정을 확인해 주세요.');
  const hall=WORLD.floors[2].rooms.find(r=>r.id==='corridor2');
  const piano=WORLD.floors[2].props.find(p=>p.type==='piano');
  const zones=[...WORLD.floors[1].rooms,...WORLD.floors[2].rooms];
  const powerSlots=Math.ceil(zones.length/4);
  // The Blender rod leans left and follows the 1:7 slope of the printed scale.
  // Its bearing, like the rest of the furniture, is baked into floor coordinates.
  const metro=WORLD.floors[2].props.find(p=>p.type==='metronome'),metroBase=.83;
  const mx=Math.sin(metro.yaw),mz=Math.cos(metro.yaw),bearingDepth=.088-.005/7;
  const bearing=[metro.x+mx*bearingDepth,metroBase+.088,metro.z+mz*bearingDepth];
  const axis=[7*mx,1,7*mz],centreArm=-Math.atan2(.034,Math.hypot(.287,.041));
  const vec3Text=values=>values.map(v=>v.toFixed(8)).join(',');
  function pendulumAngle(m,time){
    if(!m?.startedAt || m.sealed || m.progress===3 || m.steadyBy || time<m.hushUntil)return centreArm;
    const i=m.round-1,score=ELISE_SCORE;
    const elapsed=(time-m.due+score.roundDurationsMs[i])*.001*score.rates[i];
    // Each half swing spans two of the pianist's 300 ms presses.
    return centreArm+.49*Math.sin((i*score.recordingSeconds+elapsed)*Math.PI/.60);
  }
  // Emit the fixed floor plan once. Each fragment samples the lamps in its
  // own room, including rooms seen through a doorway from farther away.
  function lightingLayout(plan,floor){
    const rows=new Map();
    for(const room of plan.rooms){
      if(!rows.has(room.z1))rows.set(room.z1,[]);
      rows.get(room.z1).push(room);
    }
    const f=n=>n.toFixed(4);
    let code='';
    for(const [z,rooms] of rows){
      code+='if(p.z>='+f(z)+' && p.z<='+f(rooms[0].z2)+'){\n';
      for(const room of rooms){
        const index=zones.indexOf(room);
        const sources=plan.lights.filter(l=>(l.room||WORLD.roomAt(floor,l.x,l.z)?.id)===room.id).sort((a,b)=>a.x-b.x);
        if(!sources.length)continue;
        const state='power['+Math.floor(index/4)+'].'+'xyzw'[index%4];
        const first=sources[0],last=sources[sources.length-1];
        // On each corridor the original fluorescent fixtures are spaced evenly.
        let x=f(first.x);
        if(sources.length>1){
          const step=(last.x-first.x)/(sources.length-1);
          x+='+'+f(step)+'*clamp(floor((p.x-'+f(first.x)+')/'+f(step)+'+.5),0.,'+f(sources.length-1)+')';
        }
        code+='if(p.x>='+f(room.x1)+' && p.x<='+f(room.x2)+')return vec4('+x+','+
          f(2.99+(floor-1)*WORLD.floorHeight)+','+f(first.z)+','+state+');\n';
      }
      code+='}\n';
    }
    return code;
  }
  // The five standard vertex attributes plus two instance attributes fit
  // within WebGL 1's minimum of eight. Leave the original path intact on
  // devices without instancing, independently of 32-bit index support.
  const ext=gl.getExtension('ANGLE_instanced_arrays');
  const batches=typeof ext?.drawElementsInstancedANGLE==='function' &&
    typeof ext.vertexAttribDivisorANGLE==='function'?ext:null;
  // The same movement is evaluated for the partner and for each virtual eye.
  // Keep the feet, torch hand, lens axis and the actual camera fixed.
  const studentPose=`
    uniform mediump vec4 studentLife;
    void animateStudent(inout vec3 p,vec2 uv,bool head){
      float chest=smoothstep(1.,1.365,p.y)*(1.-smoothstep(.13,.24,abs(p.x)));
      float breath=studentLife.y*chest;
      p.y+=.0018*breath;
      p.z+=.0016*breath*(1.-smoothstep(1.35,1.57,p.y));
      if(head){
        p.z+=.0009*studentLife.z*smoothstep(1.44,1.59,p.y);
        float x=abs(p.x)/.000511,y=521.+(1.468-p.y+.0018*breath)/.000484;
        if(uv.x>3.5){
          float tip=smoothstep(161.,290.,y)*smoothstep(.071,.108,p.z);
          p.x+=.0013*studentLife.w*tip;
          p.z+=.0011*studentLife.z*tip;
        }else if(uv.x<1.1 && p.z>.068 && x>27. && x<103.){
          // The lid follows the curve of the globe. The skin above it follows
          // the descending crease, while the canthi remain stationary.
          float r=(x-65.)/35.;
          float arc=max(0.,1.-r*r);
          float travel=studentLife.x*arc*(1.-smoothstep(0.,17.,abs(y-279.-7.*r*r)));
          p.y-=.0017*travel;
          p.z+=.0008*travel;
        }
      }
    }`;
  const vert = `
    ${studentPose}
    attribute vec3 pos, norm, col;
    attribute vec2 uv, surface;
    ${batches?'attribute vec4 placement, finishAndHeight;':''}
    uniform mediump vec3 eye;
    uniform vec3 offset;
    uniform vec4 basis;
    uniform vec2 scale;
    uniform vec4 spin;
    uniform mediump vec3 study;
    uniform vec2 pendulumTurn;
    uniform vec2 wristTilt;
    uniform mediump vec4 glassBeat;
    uniform mediump vec4 keyAction;
    uniform mediump vec4 basinShape, washMotion;
    uniform vec4 pianistPose,castPose;
    uniform mediump vec2 drape;
    uniform mediump vec4 ventPose;
    uniform lowp float spareTorch;
    uniform vec3 pianistLook, eyeCentres[2];
    varying mediump vec4 figurePoint;
    varying vec3 world, normal, tint;
    varying vec2 coords, style;
    varying float depth;
    mat2 turnY(float a){
      float c=cos(a),s=sin(a);
      return mat2(c,-s,s,c);
    }
    vec3 swingArm(vec3 v){
      vec3 axis=normalize(vec3(${vec3Text(axis)}));
      return v+pendulumTurn.x*cross(axis,v)+pendulumTurn.y*(axis*dot(axis,v)-v);
    }
    void main(){
      vec3 localPos=pos;
      figurePoint=vec4(pos,uv.x);
      vec3 localNormal=norm;
      vec2 material=surface;
      // On the face both UV channels belong to the baked skin. Recover the
      // vertex occlusion from the spare material range before interpolation.
      if(surface.x>=33.){
        figurePoint.w=surface.x-33.;
        material.x=24.;
      }else if(surface.x>=31.){
        figurePoint.w=surface.x-31.;
        material.x=23.;
      }
      // This mesh uses the otherwise unused emission slot for its Blender joint tags.
      if(surface.y < -16.5 && surface.y> -18.5){
        if(surface.y> -17.5){
          // The crown comes to rest first. The hem is still billowing
          // when the linen takes the impression of the nose and sockets.
          float slack=clamp((1.926-pos.y)*.64,0.,1.);
          float lift=drape.x;
          float drop=lift*(1.14+slack*.88);
          localPos.y+=drop;
          localPos.xz*=1.+lift*(.42+.13*sin(18.*pos.y+7.*lift));
          localPos.x+=lift*slack*.062*sin(pos.y*5.+lift*8.);
          vec2 chest=(pos.xy-vec2(.046,1.25))*vec2(7.,8.);
          float breath=.052*drape.y*exp(-dot(chest,chest))*smoothstep(.0,.2,pos.z);
          localPos.z+=breath;
          localNormal.xy+=breath*chest*vec2(14.,16.);
        }
      }else if(surface.y < -95.5){
        // Flex at the metacarpals. The middle finger hits first and the
        // two outer fingers remain crooked. Keep the cuff under the silver.
        float fingers=smoothstep(.118,.165,-pos.x);
        float reach=1.-smoothstep(.016,.090,abs(pos.y+.018));
        float raise=(1.-glassBeat.y)*(.18+.46*reach)+.075*(1.-reach);
        mat2 curl=turnY(fingers*raise);
        vec2 hinge=vec2(-.133,.046);
        localPos.xz=hinge+curl*(pos.xz-hinge);
        localNormal.xz=curl*norm.xz;
        material.y=-96.;
      }else if(surface.y < -19.5){
        float key=-surface.y-20.-${WORLD.keybed.first.toFixed(1)};
        bool ivory=surface.y> -89.;
        figurePoint.w=key;
        material.y=keyAction.z>.5?(ivory?-2.:-3.):0.;
        if(ivory && abs(key-keyAction.x)<.25){
          // The grand is baked into the floor facing +X. Rotate its key
          // around the rear rail. The top and its normals travel together.
          mat2 press=turnY(keyAction.y);
          vec2 pin=vec2(${(piano.x+WORLD.keybed.pivot).toFixed(5)},${WORLD.keybed.height.toFixed(5)});
          localPos.xy=pin+press*(pos.xy-pin);
          localNormal.xy=press*norm.xy;
          figurePoint.xyz=localPos;
        }
      }else if(surface.y < -18.5){
        // The co-op player uses the same neck pivot as the reflected head.
        float nod=clamp(asin(clamp(wristTilt.y,-1.,1.)),-.49,.54);
        mat2 tilt=turnY(nod*smoothstep(1.42,1.472,pos.y));
        vec2 neck=vec2(1.49,.012);
        animateStudent(localPos,uv,true);
        localPos.yz=neck+tilt*(localPos.yz-neck);
        localNormal.yz=tilt*norm.yz;
        vec2 toEye=normalize(eye.xz-offset.xz);
        figurePoint.w=dot(toEye,vec2(spin.x,-spin.y));
        figurePoint.y=521.+(1.468-pos.y)/.000484;
        material.y=0.;
      }else if(surface.y < -12.5){
        // The eye assembly rotates inside the skull. Both pieces then turn
        // on the neck pin, independently of the torso and the cardiac socket.
        if(surface.y < -13.5){
          vec3 centre=vec3(${vec3Text(SCHOOL_PROPS.castPivots.slice(3))});
          mat2 glance=turnY(castPose.z),tilt=turnY(-.4*castPose.y);
          localPos-=centre;
          localPos.yz=tilt*localPos.yz;
          localPos.xz=glance*localPos.xz;
          localPos+=centre;
          localNormal.yz=tilt*localNormal.yz;
          localNormal.xz=glance*localNormal.xz;
        }
        vec3 pivot=vec3(${vec3Text(SCHOOL_PROPS.castPivots.slice(0,3))});
        mat2 nod=turnY(-castPose.y),twist=turnY(castPose.x);
        localPos-=pivot;
        localPos.yz=nod*localPos.yz;
        localPos.xz=twist*localPos.xz;
        localPos+=pivot;
        localNormal.yz=nod*localNormal.yz;
        localNormal.xz=twist*localNormal.xz;
        // Only the glass eye keeps its joint tag when a beam holds the cast.
        material.y=surface.y < -13.5 ? -14.*castPose.w : 0.;
      }else if(surface.y < -10.5){
        // Glove, barrel and glass pivot together on the rescuer's right wrist.
        mat2 tilt=mat2(wristTilt.x,-wristTilt.y,wristTilt.y,wristTilt.x);
        vec2 joint=vec2(1.327,.249);
        localPos.yz=joint+tilt*(pos.yz-joint);
        localNormal.yz=tilt*norm.yz;
        material.y=surface.y< -11.5?3.:0.;
      }else if(surface.y < -4.5){
        float joint=-surface.y-4.;
        material.y=0.;
        if(joint>5.5){
          vec3 bearing=vec3(${vec3Text(bearing)});
          localPos=bearing+swingArm(pos-bearing);
          localNormal=swingArm(norm);
        }else if(joint<2.5 || joint>3.5){
          if(joint>3.5){
            vec3 centre=joint<4.5?eyeCentres[0]:eyeCentres[1];
            mat2 glance=turnY(pianistLook.x), lift=turnY(-pianistLook.y);
            localPos-=centre;
            localPos.yz=lift*localPos.yz;
            localPos.xz=glance*localPos.xz;
            localPos+=centre;
            localNormal.yz=lift*localNormal.yz;
            localNormal.xz=glance*localNormal.xz;
          }
          float w=joint>1.5?1.:smoothstep(1.44,1.565,pos.y);
          vec3 pivot=vec3(-.023,1.550,.064);
          mat2 pitch=turnY(-pianistPose.w*w), yaw=turnY(pianistPose.x*w);
          mat2 cant=turnY(-pianistLook.z*w);
          localPos-=pivot;
          localPos.xy=cant*localPos.xy;
          localPos.yz=pitch*localPos.yz;
          localPos.xz=yaw*localPos.xz;
          localPos+=pivot;
          localNormal.xy=cant*localNormal.xy;
          localNormal.yz=pitch*localNormal.yz;
          localNormal.xz=yaw*localNormal.xz;
        }else{
          vec2 knuckle=vec2(1.285,.347);
          float group=smoothstep(-.399,-.369,pos.x);
          float curl=mix(pianistPose.y,pianistPose.z,group)*smoothstep(.343,.386,pos.z);
          mat2 bend=turnY(-curl);
          localPos.yz=knuckle+bend*(pos.yz-knuckle);
          localNormal.yz=bend*localNormal.yz;
        }
      }
      // Lower the free forearm away from the glass around the existing
      // elbow. The other sleeve meets the new hand just above the sill.
      if(spareTorch<-.5 && pos.x<-.214 && pos.y<1.34){
        float weight=smoothstep(.214,.318,-pos.x)*(1.-smoothstep(1.29,1.34,pos.y));
        mat2 down=turnY(-1.55*weight);
        vec2 pin=vec2(1.193,.063);
        localPos.yz=pin+down*(localPos.yz-pin);
        localNormal.yz=down*localNormal.yz;
      }
      if(ventPose.y>0.){
        // Hinge from the waist. The hem and feet stay on the boards when
        // the face tips down to the middle opening of the Blender door.
        mat2 stoop=turnY(-ventPose.x*smoothstep(.81,1.08,pos.y));
        vec2 waist=vec2(.96,0.);
        localPos.yz=waist+stoop*(localPos.yz-waist);
        localNormal.yz=stoop*localNormal.yz;
      }
      if(surface.x>18.5&&surface.x<21.5){
        if(surface.x<19.5){
          localPos=vec3(pos.x*basinShape.x,basinShape.z,pos.z*basinShape.y);
        }else if(surface.x<20.5){
          float wave=sin(washMotion.x*15.-pos.y*16.)*.0018*(1.-pos.y);
          localPos=vec3((pos.x+wave)*basinShape.w,mix(basinShape.z,.9983,pos.y),-.0174+pos.z*basinShape.w);
        }else{
          float t=fract(washMotion.x*2.9+uv.x*.163),angle=uv.x*2.40;
          vec3 flight=vec3(.037*t*cos(angle),.046*4.*t*(1.-t),.037*t*sin(angle));
          localPos=vec3(0.,basinShape.z,-.0174)+basinShape.w*(pos+flight);
        }
      }
      if(surface.x< -4.4 && surface.x> -4.9 && surface.y==0.)animateStudent(localPos,uv,false);
      vec2 mapping=uv;
      vec3 colour=col;
      ${batches?`
      if(spin.z< -1.5){
        // Apply the placement before the storey offset. Project the grain
        // in the same world axes as the static mesh builder.
        mat2 turn=mat2(placement.x,-placement.y,placement.y,placement.x);
        localPos.xz=turn*pos.xz+placement.zw;
        localPos.y+=finishAndHeight.w;
        localNormal.xz=turn*norm.xz;
        bool topFace=abs(localNormal.y)>.7;
        mapping=uv.y*vec2(topFace||abs(localNormal.z)>abs(localNormal.x)?localPos.x:localPos.z,
                          topFace?localPos.z:localPos.y);
        if(uv.x>.5)colour*=finishAndHeight.rgb;
      }`:''}
      if(study.z==1. && (spin.w!=0. || spin.z<0.)){
        // Turn the actual key around its long axis without rolling the desk.
        mat2 turn=mat2(spin.z,spin.w,-spin.w,spin.z);
        vec2 axis=vec2(.011,0.);
        localPos.yz=axis+turn*(localPos.yz-axis);
        localNormal.yz=turn*localNormal.yz;
      }else if(spin.w!=0.){
        mat2 roll=mat2(spin.z,spin.w,-spin.w,spin.z);
        localPos.xy=roll*localPos.xy;
        localNormal.xy=roll*localNormal.xy;
      }
      vec3 p=vec3(localPos.x*spin.x+localPos.z*spin.y,localPos.y,-localPos.x*spin.y+localPos.z*spin.x)+offset;
      vec3 n=vec3(localNormal.x*spin.x+localNormal.z*spin.y,localNormal.y,-localNormal.x*spin.y+localNormal.z*spin.x);
      vec3 delta=p-eye;
      float ahead=dot(delta.xz,basis.xy);
      depth=ahead*basis.z+delta.y*basis.w;
      gl_Position=vec4((delta.z*basis.x-delta.x*basis.y)*scale.x,
        (delta.y*basis.z-ahead*basis.w)*scale.y,1.0004*depth-.085,depth);
      world=p; normal=n; tint=colour; coords=mapping; style=material;
      if(surface.y< -19.5 && surface.y> -90.5 && abs(figurePoint.w-keyAction.x)<.25 && keyAction.z<.5)
        tint*=vec3(1.,1.-keyAction.y*9.,1.-keyAction.y*17.);
    }`;
  // Sample in rest space so a nod never moves a landmark on the skin.
  // The last coordinate is the eye's signed lateral direction in head space.
  // In profile, the near eyelid and lip must remain visible all the way
  // to the silhouette, where the frontal projection has almost no area.
  const portraitSample=`
    uniform mediump vec4 studentLife;
    // A narrow travelling fold covers the iris. Read upper-lid skin from
    // directly above each eye on the same plate, retaining its skin tone.
    vec3 eyelid(sampler2D plate,vec3 openEye,vec2 pixel,float r){
      float blink=studentLife.x;
      if(abs(r)>1.24 || pixel.y<264. || pixel.y>310.)return openEye;
      float tip=clamp(r,-1.,1.);
      float edge=291.-3.*tip;
      float arc=max(0.,1.-tip*tip);
      float upper=edge-13.*arc,lower=edge+7.5*arc;
      float crease=mix(upper,lower-2.8*arc,blink);
      float glint=1.-smoothstep(.45,2.2,length(vec2(31.*r+2.,pixel.y-285.)));
      openEye+=vec3(.19,.21,.22)*glint*(1.-blink);
      if(blink<.001)return openEye;
      float y=pixel.y;
      float mask=(1.-smoothstep(.93,1.19,abs(r)))*smoothstep(upper-7.,upper-.6,y);
      mask*=1.-smoothstep(crease,crease+1.8,y);
      float sourceY=upper-5.+clamp((y-crease)*.23,-5.,0.);
      vec3 lid=texture2D(plate,vec2(pixel.x,sourceY)/vec2(2022.,778.)).rgb;
      float lash=(1.-smoothstep(.26,2.38,abs(y-crease)))*(.52+.48*arc);
      float fold=1.-smoothstep(.8,4.3,abs(y-crease+11.*arc));
      lid=lid*(.97+.065*arc)*(1.-.61*lash-.1*fold);
      float lowerFold=(1.-smoothstep(lower,lower+4.,y))*smoothstep(crease,crease+1.,y);
      vec3 bottom=mix(openEye,lid*.77,lowerFold*smoothstep(.79,1.,blink)*(1.-smoothstep(.92,1.11,abs(r))));
      return mix(bottom,lid,mask*smoothstep(0.,.21,blink));
    }
    // Rest-space cloth detail follows the jacket even when the wearer moves.
    vec3 studentCloth(sampler2D plate,vec2 p,float m){
      vec2 grain=p*vec2(1.11,1.);
      vec2 weave=vec2(grain.x+.28*grain.y,grain.y-.33*grain.x);
      vec2 chart=vec2(1276.,707.)+vec2(106.,53.)*sin(weave*27.);
      vec3 serge=texture2D(plate,chart/vec2(2022.,778.)).rgb;
      float fiber=clamp(dot(serge,vec3(.33))-.17,-.08,.08);
      if(m< -4.76)return vec3(1.03,.96,.94)*(1.+1.3*fiber);
      if(m< -4.66)return vec3(.91,.95,1.)*(1.+1.8*fiber);
      if(m< -4.55)return vec3(1.04,1.06,1.1)*(1.+.88*fiber);
      return vec3(.91,.94,.99)*(1.+2.25*fiber);
    }
    vec3 portraitSkin(sampler2D plate,vec2 uv,vec4 point){
      float x=point.x/.000511,y=point.y,z=point.z/.000484;
      float yaw=point.w;
      // The ear and each raised lock carry an unbroken Blender chart.
      bool lock=uv.x>3.5;
      if(!lock && uv.x>1.5)return texture2D(plate,uv-vec2(2.,0.)).rgb;
      float neck=smoothstep(500.,586.,y);
      float ty=y+37.*pow(max(0.,1.-y/125.),2.);
      float inset=clamp((185.-y)/95.,0.,1.)*max(0.,abs(x)-94.)*.32;
      vec2 front=vec2(261.+x*(1.-.57*neck)-sign(x)*inset,ty-.52*max(0.,ty-576.));
      // The mouth sits slightly higher in both profile exposures.
      float lips=smoothstep(381.,420.,y)*(1.-smoothstep(444.,480.,y));
      float sy=ty-(7.*lips+3.*smoothstep(440.,506.,y))*smoothstep(130.,212.,z);
      float eye=smoothstep(226.,270.,y)*(1.-smoothstep(301.,338.,y));
      float sx=z*.978 + eye*smoothstep(123.,171.,z)*13.;
      // Match the iris on both plates before the camera crosses the cheek.
      // Depth alone traces the same side-eye colour twice on the curved lid.
      float socket=eye*smoothstep(126.,166.,z)*smoothstep(8.,31.,abs(x));
      // At grazing angles the bridge occludes the inner corner. Carry the
      // foreshortened iris out onto the visible slope of the globe.
      float iris=64.+21.*smoothstep(.89,.999,abs(yaw));
      sx=mix(sx,205.+(iris-abs(x))*.68,socket);
      sx+=lips*8.*smoothstep(127.,201.,z);
      if(sy>394.)sx=min(sx,247.-11.*smoothstep(417.,428.,sy));
      sx-=smoothstep(177.,260.,z)*(1.-smoothstep(182.,246.,y))*18.;
      // Continue a little way down the neck on each profile. A clamped
      // row here would stretch skin grain into long lines under the ear.
      float jaw=smoothstep(86.,164.,z);
      float maxY=mix(536.,495.,jaw);
      sy-=.45*(1.-jaw)*max(0.,sy-474.);
      sx+=smoothstep(463.,502.,y)*max(0.,-sx-58.)*.9;
      vec2 side=vec2(x>0.?819.-sx:1712.+sx,min(sy,maxY));
      vec2 back=vec2(1274.-x*.92,min(ty+3.,509.));
      float split=129.+19.*(1.-smoothstep(184.,258.,y))+42.*smoothstep(439.,510.,y);
      float frontal=smoothstep(split-38.,split+38.,z);
      float turn=smoothstep(.765,.985,abs(yaw));
      frontal*=1.-turn*(1.-smoothstep(483.,523.,y));
      frontal=mix(frontal,1.,neck);
      frontal*=1.-.77*smoothstep(478.,516.,y)*(1.-smoothstep(516.,555.,y))*(1.-smoothstep(121.,199.,z));
      float rear=(1.-smoothstep(-109.,-48.,z))*(1.-smoothstep(508.,557.,y));
      vec2 size=vec2(2022.,778.);
      // Sample each chart with its own continuous derivatives. Switching
      // UVs in one lookup would draw a blurred vertical seam on the throat.
      vec3 profile=mix(texture2D(plate,vec2(1712.+sx,side.y)/size).rgb,
                       texture2D(plate,vec2(819.-sx,side.y)/size).rgb,
                       smoothstep(-12.,12.,x));
      // Remove the photographed ear on the underlying temple. Its rim is
      // a separate surface, and the crease must stay shaded during turns.
      if(y>243. && y<400. && abs(z)<65.){
        float d=length(vec2((z-.26*(y-321.))/39.,(y-321.)/64.));
        float shadow=(1.-smoothstep(.82,1.16,d))*(1.-smoothstep(20.,44.,z));
        float dir=x>0.?-1.:1., centre=x>0.?819.:1712.;
        vec2 hair=vec2(centre+dir*(.45*z-62.),y);
        vec2 skin=vec2(centre+dir*(.45*z-15.),402.+.55*(y-350.));
        vec3 base=mix(texture2D(plate,hair/size).rgb,texture2D(plate,skin/size).rgb,
                      smoothstep(319.,345.,y+.53*z));
        profile=mix(profile,base*.87,shadow);
      }
      vec3 top=mix(profile,texture2D(plate,back/size).rgb,rear);
      vec3 straight=texture2D(plate,front/size).rgb;
      if(y>263. && y<311. && z>135.){
        straight=eyelid(plate,straight,front,(abs(x)-64.)/31.);
        top=eyelid(plate,top,side,(205.-sx)/23.);
      }
      vec3 surface=mix(top,straight,frontal);
      if(lock){
        vec3 strand=texture2D(plate,uv-vec2(4.,0.)).rgb;
        // Let adjacent tufts pick up the local flow of dark scalp hair.
        float ink=1.-smoothstep(.16,.35,surface.r);
        return mix(strand,surface,.54*ink);
      }
      float underChin=smoothstep(475.,522.,y)*(1.-smoothstep(522.,597.,y))*smoothstep(40.,115.,z);
      return surface*(1.-.16*underChin);
    }`;
  const frag = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 world,normal,tint;
    varying mediump vec4 figurePoint;
    varying vec2 coords,style;
    varying float depth;
    uniform sampler2D tex, labels, mirrorInk, contactMap, complexionTexture, knitTexture, hairTexture, foyerInk;
    ${portraitSample}
    uniform mediump vec3 eye, direction;
    uniform mediump vec3 study; // cosine, sine, object type (0 during play, -1 for the desk tag)
    uniform mediump vec2 keyRoll;
    uniform mediump vec4 sealSlip; // moving sheet's centre, cosine and sine in desk space
    uniform mediump vec2 traceTime;
    uniform mediump vec4 lockerLight; // inside, captive beam, knock, outside beam
    uniform mediump vec4 ventPose; // waist, visibility, distance blend, recoil
    uniform mediump vec4 stallInk; // left and right prints, failed rhythm, tally
    uniform mediump vec2 bailTurn;
    uniform mediump vec4 keyAction;
    uniform lowp float keyGlint;
    uniform vec4 partnerPos; // optical axis at grip height, storey base (-1 when off)
    uniform vec3 partnerAim;
    uniform vec2 castCentre,castAxes;
    uniform lowp float spareTorch;
    uniform float lamp;
    uniform vec4 power[${powerSlots}];
    uniform mediump vec4 basinShape,washMotion,stallPlanes[3];
    uniform vec2 mirrorState;
    uniform lowp float portrait;
    uniform vec4 reflectedLens; // lens position and intensity towards virtual eye
    uniform vec4 mirrorTouch; // shared five-bit mask, print age, local fingertip UV
    uniform mediump vec4 glassBeat; // emerging wrist, tap and two answering palms
    uniform vec3 attendance;
    uniform vec3 departure; // beam strength, time in seconds, direction of the footsteps
    uniform vec4 registerCast;
    uniform mediump vec3 rollInk; // entered writing, wrong-answer approach, wet hand
    uniform mediump vec4 dutyGlass;
    vec4 roomLamp(vec3 p){
      if(p.y<${WORLD.floorHeight.toFixed(3)}){${lightingLayout(WORLD.floors[1],1)}}
      else{${lightingLayout(WORLD.floors[2],2)}}
      return vec4(0.);
    }
    // Unit seven holds the investigators only while drawing the silver.
    // The colour target clears to transparent black (premultiplied edges).
    vec3 withInvestigators(vec3 silver,vec2 uv){
      if(portrait<=0.)return silver;
      vec4 body=texture2D(foyerInk,uv);
      return silver*(1.-body.a*portrait)+body.rgb*portrait;
    }
    vec3 lensGlow(vec3 ray){
      if(portrait<=0. || reflectedLens.w<=0.)return vec3(0.);
      vec3 delta=reflectedLens.xyz-world;
      float along=dot(ray,delta);
      vec3 off=delta-ray*along;
      float d=dot(off,off);
      float halo=.42/(1.+d*330.)+.35*(1.-smoothstep(.00045,.00145,d));
      return vec3(.74,.91,1.)*halo*portrait*reflectedLens.w*step(0.,along);
    }
    float sleeveDistance(vec2 p,vec2 a,vec2 b){
      vec2 span=b-a;
      return length(p-a-span*clamp(dot(p-a,span)/dot(span,span),0.,1.));
    }
    bool rollPalm(vec2 palm){
      float finger=clamp(floor(palm.x/.016)+.5,-1.5,1.5);
      return length((palm-vec2(0.,.037))*vec2(1.2,1.))<.047 ||
        sleeveDistance(palm,vec2(.016*finger,.063),vec2(.023*finger,.136-.014*abs(finger+.25)))<.007 ||
        sleeveDistance(palm,vec2(.024,.035),vec2(.061,.078))<.010;
    }
    float torchOnGlass(){
      vec3 ray=world-eye;
      float d2=max(.01,dot(ray,ray));
      return lamp*smoothstep(.90,.992,dot(ray*inversesqrt(d2),direction))/(1.+d2*.06);
    }
    // Project the moving torso onto the lab behind it. This small profile
    // follows the real cast and stands still only while somebody watches it.
    float castVisibility(vec3 source){
      if(castCentre.x<0. || world.y<3.38 || world.x<17.4 || world.x>28.5 || world.z>7.25)return 1.;
      vec3 v=world-source;
      float d2=max(.001,dot(v.xz,v.xz));
      float k=dot(castCentre-source.xz,v.xz)/d2;
      if(k<=0. || k>=1.)return 1.;
      vec3 p=source+k*v;
      float width=distance(p.xz,castCentre);
      if(width>.44)return 1.;
      float h=p.y-${WORLD.floorHeight.toFixed(3)};
      float behind=(1.-k)*sqrt(d2);
      float soft=.02+min(.15,.031*behind);
      float head=length(vec2(width,(h-1.57)*.74))-.123;
      float chest=length(vec2(width,(h-1.073)*.48))-.194;
      float shoulders=length(vec2(width,(h-1.304)*1.87))-.243;
      float spindle=max(width-.03,h-1.5);
      float contour=min(min(head,chest),min(shoulders,spindle));
      return 1.-.89*smoothstep(.19,.36,behind)*(1.-smoothstep(-soft,soft,contour));
    }
    vec3 partnerLight(vec3 n){
      if(partnerPos.w<0. || world.y<partnerPos.w-.01 || world.y>partnerPos.w+3.32)return vec3(0.);
      vec3 v=world-partnerPos.xyz;
      float d2=dot(v,v);
      if(d2<.135 || d2>210.)return vec3(0.);
      vec3 ray=v*inversesqrt(d2);
      float aim=dot(ray,partnerAim);
      if(aim<.838)return vec3(0.);
      // Unfold a diamond instead of evaluating atan on every fragment. This
      // spare strip borders neither a mirror print nor the pharmacy card.
      float a=v.x/max(.001,abs(v.x)+abs(v.z));
      if(v.z<0.)a=a<0.?-2.-a:2.-a;
      float reach=texture2D(mirrorInk,vec2((384.+63.75*a)/1024.,160.5/512.)).r*15.3;
      float pass=1.-smoothstep(.047,.138,length(v.xz)-reach);
      pass*=castVisibility(partnerPos.xyz);
      float cone=.18*smoothstep(.838,.937,aim)+.38*smoothstep(.932,.986,aim)+.44*smoothstep(.974,.996,aim);
      float side=.32+.68*max(0.,dot(n,-ray));
      return vec3(.78,.93,1.)*cone*pass*side*2.52/(1.+.065*d2);
    }
    ${FIGURE_SURFACE_GLSL}
    // Inspection lighting for the real keybed. The black caps cast tapered
    // shadows across their immediate neighbours, anchored to the felt strip.
    vec3 keySurface(){
      vec3 p=figurePoint.xyz;
      vec3 n=vec3(-normal.z,normal.y,normal.x);
      float x=${piano.z.toFixed(4)}-p.z,z=p.x-${piano.x.toFixed(4)};
      float u=x/${WORLD.keybed.step.toFixed(8)}-.5;
      float lampSide=.92-.26*smoothstep(.06,.29,abs(x-.032));
      float pool=1.-smoothstep(.04,.36,length(vec2(x*.81,(z-.946)*.67)));
      float lit=.27+.73*max(0.,dot(n,vec3(-.43,.853,.293)));
      // Mirror the atlas repeat. A hard wrap leaves a line across the ivory.
      vec2 surface=vec2(x,z-.643);
      vec2 mottling=abs(fract(surface*vec2(3.3,2.1)+.17)*2.-1.);
      vec2 streaks=abs(fract(surface*vec2(8.4,.88)+.04)*2.-1.);
      vec3 dust=texture2D(tex,(vec2(1.013,3.013)+mottling*.974)/4.).rgb;
      vec3 grain=texture2D(tex,(vec2(2.013,.013)+streaks*.974)/4.).rgb;
      float flash=.32+.68*pool;
      vec3 warm=vec3(1.,.897,.747),cold=vec3(.58,.74,.81);
      if(style.y>-.5){
        vec3 wood=tint*vec3(.73,.59,.47)*(.3+.7*lit)*(.33+.67*grain.x);
        return wood*flash+.03*cold*lit;
      }
      // Perspective interpolation can move an integral key id by one ulp.
      float k=floor(figurePoint.w+.5);
      bool white=style.y> -2.5;
      float edge=abs(fract(u+.5)-.5);
      float scratch=smoothstep(.56,.84,dust.r);
      float along=sin(2750.*x+2.*sin(17.*z)+9.*grain.r+21.*dust.g);
      float glint=pow(max(0.,dot(n,vec3(-.426,.665,.613))),12.);
      float reflected=1.-smoothstep(.003,.058,abs(z-.876+x*.184));
      if(!white){
        float wear=smoothstep(.957,.982,p.y)*smoothstep(.826,.883,z);
        vec3 ebony=mix(vec3(.025,.028,.027),vec3(.16,.146,.12),wear*(.34+.5*grain.x));
        float rim=smoothstep(.19,.232,abs(fract(u)-.5))*smoothstep(.973,.981,p.y);
        float lip=1.-smoothstep(.0006,.004,abs(z-.874+.0008*along));
        float pane=1.-smoothstep(.004,.023,abs(z-.817+.29*x+.004*grain.x));
        ebony+=cold*(.094*reflected+.037*scratch+.17*glint+.112*rim+.173*lip+.106*pane);
        return ebony*(.37+.63*lit)*(.61+.39*flash);
      }
      float accidental=mod(k+7.,7.);
      float left=(accidental==0. || accidental==3.)?0.:1.;
      float right=(accidental==2. || accidental==6.)?0.:1.;
      float across=fract(u+.5);
      float occlusion=max(left*(1.-smoothstep(.22,.716,across)),right*smoothstep(.53,.88,across));
      occlusion*=1.-smoothstep(.886,.915,z+.004*grain.r);
      float rolloff=smoothstep(.372,.492,edge);
      float ivoryAge=fract(sin(k*9.372+1.891)*318.);
      float shine=(.013*along+.093*grain.x+.19*dust.g);
      vec3 bone=mix(warm,cold,.265+.134*ivoryAge);
      bone*=.816+shine-.11*ivoryAge;
      bone-=vec3(.095,.173,.213)*(scratch*.8+rolloff*.53);
      float lip=1.-smoothstep(.0004,.0028,abs(z-1.045));
      bone+=warm*.148*lip;
      float activeKey=step(-.5,k)*step(k,6.5);
      float pressure=abs(keyAction.x-k)<.25?keyAction.y*31.:0.;
      float hover=abs(keyAction.w-k)<.25?1.:0.;
      vec3 lacquer=bone*(.38+.62*activeKey)*lit*lampSide*flash;
      lacquer*=1.-.62*occlusion-.12*rolloff;
      lacquer+=cold*reflected*(.03+.075*pool)+warm*(.24*glint+.025*scratch);
      lacquer*=.955+.045*hover;
      lacquer=mix(lacquer,vec3(.92,.686,.337),.13*hover+.41*pressure);
      return lacquer*(1.-.132*pressure);
    }
    // Bloom against both the sky and distant scenery. The near-side door
    // occludes it until the actual light has cleared the hinge.
    vec3 gateGlow(vec3 ray,float distanceToSurface){
      vec3 bulb=vec3(9.02,2.81,21.45)-eye;
      float along=dot(ray,bulb),r=length(ray*along-bulb);
      return vec3(1.,.715,.387)*departure.x*smoothstep(along-.31,along+.02,distanceToSurface)*
        (.28*exp(-r*2.35)+.67*exp(-r*8.));
    }
    vec3 toneAndFog(vec3 color){
      float peak=max(max(color.r,color.g),color.b);
      float excess=max(0.,peak-.62);
      color*=1.-excess*excess/((.42+excess)*max(peak,.001));
      float fog=1.-exp(-max(0.,depth-3.)*.032);
      return mix(color,vec3(.034,.064,.085),min(.87,fog));
    }
    void main(){
      float m=style.x;
      if(keyAction.z>.5){
        gl_FragColor=vec4(toneAndFog(keySurface()),1.);return;
      }
      bool linen=style.y< -16.5 && style.y> -18.5;
      if(style.y< -95.5){
        // Cold light from the silver returns through the thin fingers. Keep
        // the sleeve dark, without lighting any other part of the restroom.
        vec3 n=normalize(normal),v=normalize(eye-world);
        vec3 l=normalize(vec3(.52,.69,-.34));
        float wrap=.35+.65*max(0.,dot(n,l));
        float rim=pow(max(0.,1.-abs(dot(n,v))),2.);
        float nail=1.-step(4.,m);
        float glint=pow(max(0.,dot(n,normalize(l+v))),24.+24.*nail);
        float grain=texture2D(tex,(vec2(.018)+fract(figurePoint.xy*19.)*.96)/4.).r;
        float damp=.09+.18*nail+.08*grain;
        float reach=smoothstep(-.040,.11,-figurePoint.x);
        vec3 cold=mix(vec3(.42,.55,.57),vec3(.73,.81,.79),reach);
        vec3 silver=tint*cold*(wrap*(.67+.19*grain)+.27*rim);
        silver+=vec3(.78,.93,.95)*glint*damp*(.26+.74*reach);
        silver*=smoothstep(.177,.206,world.x)*.42+.58;
        gl_FragColor=vec4(toneAndFog(silver),1.);return;
      }
      if(m< -5.5 && m> -7.5){
        // A single transparent strip of 13 sole impressions. The heel lands
        // before the toes. Missing rubber leaves an untouched strip of tile.
        float age=traceTime.x-style.y;
        if(age<0. || (departure.z==0. && style.y<11.5 && age>6.))discard;
        vec2 mm=coords;
        float right=1.-mod(floor(style.y+.5),2.);
        float t=mm.y/137.;
        if(abs(t)>1.)discard;
        float waist=exp(-pow(abs((t+.16)/.31),2.));
        float center=(right*2.-1.)*(4.*waist-6.*max(0.,t)*max(0.,t));
        float span=pow(max(0.,1.-t*t),.36)*(49.+8.*t+9.*t*t-5.*waist);
        float row=floor(mm.y/17.+.5);
        float groove=abs(mm.y-17.*row);
        float edge=abs(mm.x-center)-span;
        // Keep the texture of a tracing fixed to the tread when the reader
        // rotates the clipboard or lays the tracing over either shoe.
        vec2 grainAt=m< -6.5?mm*.0038:world.xz*3.8;
        vec3 pore=texture2D(tex,(vec2(1.018,3.018)+fract(grainAt)*.964)/4.).rgb;
        float grit=(pore.g-.5)*6.;
        float wet=(1.-smoothstep(-5.,0.,edge+grit))*(1.-smoothstep(5.,7.8,groove+.2*grit));
        if(abs(row)>7. || (right>.5 && abs(row+6.)<.5))wet=0.;
        float lip=(1.-smoothstep(.2,2.3,abs(edge+2.+grit)))*.62;
        float bead=max(0.,1.-length(mm-vec2(-55.,59.))/5.);
        bead+=max(0.,1.-length(mm-vec2(53.,-67.))/4.);
        if(m< -6.5){
          // The tracing includes only the contact surface, not stray droplets.
          lip=0.;bead=0.;wet*=1.-smoothstep(-6.,-4.,edge);
        }
        float arrive=smoothstep(0.,.13,age-(t+1.)*.09);
        float fade=departure.z!=0.?1.-.26*smoothstep(3.,10.,age):style.y>11.5?1.:1.-smoothstep(3.,6.,age);
        float alpha=clamp(wet*.95+lip+bead,0.,1.)*arrive*fade*traceTime.y;
        if(m< -6.5 && study.z<6.5 && abs(mm.y+102.)<14.){
          // Carry the pencil oval across to the test shoe. Leave its centre
          // transparent so the extra rubber row on the wrong heel stays visible.
          vec2 radii=vec2(44.5,8.25);
          vec2 p=vec2(mm.x,mm.y+102.-.026*mm.x)/radii;
          float dist=abs(dot(p,p)-1.)/max(.001,2.*length(p/radii));
          if(dist<1.65){
            gl_FragColor=vec4(.98,.36,.18,.96*(1.-smoothstep(.64,1.65,dist)));
            return;
          }
        }
        if(alpha<.012)discard;
        float glint=.44*lip+.14*bead+.15*(1.-smoothstep(.0,.7,age));
        float cone=lamp*smoothstep(.91,.98,dot(normalize(world-eye),direction));
        vec3 water=mix(vec3(.16,.32,.36),vec3(.030,.066,.061),cone);
        if(departure.z!=0.){
          // In the warm pool outside the gate the wet rubber reads dark.
          // The rim catches the lamp for an instant, heel before toe.
          water=vec3(.027,.042,.047)+vec3(.20,.15,.09)*(1.-smoothstep(.12,.77,age));
          glint=.28*lip+.19*bead+.19*(1.-smoothstep(.0,.43,age));
          alpha=min(1.,1.36*alpha);
        }
        if(m< -6.5){
          water=vec3(.29,.78,.72);
          if(study.z>7.5){
            // A damp graphite print wicks across the absorbent sheet.
            water=vec3(.043,.085,.09)+.085*pore.g;
            glint=.07*(1.-smoothstep(.02,.21,age-(t+1.)*.09));
            alpha*=.79+.2*pore.g;
          }
        }
        gl_FragColor=vec4(water+vec3(.58,.88,.92)*(glint+.13*pore.r),alpha);return;
      }
      vec4 fixture=roomLamp(world+.025*normal);
      if(m>21.5 && m<29.5){
        vec3 ray=world-eye;
        float d2=max(.008,dot(ray,ray));
        vec3 view=-ray*inversesqrt(d2);
        float angle=dot(-view,direction);
        float cone=smoothstep(.88,.972,angle)*(.32+.68*smoothstep(.955,.994,angle));
        vec3 dye=tint;
        if(m>22.5 && m<23.5 && coords.y>.001){
          vec2 uv=(coords*vec2(1024.,1536.)-vec2(334.,1280.))/256.;
          vec3 patina=texture2D(complexionTexture,clamp(uv,.004,.996)).rgb;
          float front=smoothstep(.095,.136,figurePoint.z);
          float bruise=length((uv-vec2(.406,.341))*vec2(8.,10.));
          patina*=mix(vec3(.76,.61,.64),vec3(1.),smoothstep(.14,.94,bruise));
          vec2 lips=uv-vec2(.617,.179);
          float mouth=length(vec2(dot(lips,vec2(.91,.415))*11.,dot(lips,vec2(-.415,.91))*23.));
          patina*=mix(vec3(.63,.46,.52),vec3(1.),smoothstep(.48,1.08,mouth));
          dye=mix(dye,patina*vec3(.66,.641,.688),front);
        }
        if(m>23.5 && m<24.5 && coords.x>1.1){
          // The cap and the separated locks share Blender's comb direction.
          // Alpha testing preserves the depth order of the eyes and fringe.
          bool cut=coords.x>2.5;
          vec2 flow=vec2(coords.x-(cut?3.25:1.25),coords.y);
          vec4 strand=texture2D(hairTexture,flow,-.46);
          float bundle=flow.x*8.;
          bool fineEnd=cut && bundle>=4. && bundle<6.;
          float centre=abs(fract(bundle)-.5+.101*sin(flow.y*8.));
          if(cut && strand.a<.29 && !(fineEnd && centre<.11*(1.-flow.y*.62)))discard;
          float t=flow.y;
          float part=1.-smoothstep(.001,.021+.009*sin(flow.x*217.),t);
          float glint=(.54+.46*sin(t*16.+flow.x*8.))*(.67+.33*cos(t*23.-flow.x*5.));
          float sheen=clamp(strand.r+.02,.07,.92);
          dye=vec3(.036,.036,.045)+vec3(.21,.207,.241)*sheen*(.57+glint);
          if(!cut){
            vec2 photo=(figurePoint.xy*852.+vec2(166.,-1263.))/256.;
            vec3 lock=texture2D(complexionTexture,clamp(photo,.002,.998)).rgb;
            float valid=smoothstep(.02,.16,figurePoint.z)*(1.-smoothstep(.14,.32,lock.r));
            dye=mix(dye,lock*.82,.48*valid);
            dye+=vec3(.211,.157,.151)*part*(1.-smoothstep(.34,.52,flow.x));
          }
        }
        // Surface detail is evaluated in bind coordinates; it remains
        // anchored to the knitted panels when the character turns.
        vec3 q=figurePoint.xyz;
        if(m>22.5 && m<23.5 && coords.y<.001 && q.y>1.325 && abs(q.x)<.16){
          float hollow=length((q.xy-vec2(-.034,1.516))*vec2(6.8,9.2));
          vec2 bib=vec2((128.+q.x*816.)/256.,(q.y*852.-739.)/512.);
          vec3 skin=texture2D(knitTexture,clamp(bib,vec2(.135,.871),vec2(.846,.994))).rgb;
          float f=smoothstep(.05,.101,q.z)*(1.-smoothstep(.082,.119,abs(q.x)));
          dye=mix(dye,skin*.786,f*.86);
          float clavicle=abs(q.y-1.428-abs(q.x-.003)*.186);
          dye*=mix(vec3(.49,.417,.412),vec3(.973,.948,.93),smoothstep(.24,1.13,hollow));
          dye*=1.-.13*(1.-smoothstep(.001,.011,clavicle));
          dye+=vec3(.093,.081,.075)*(1.-smoothstep(.001,.011,abs(q.y-1.438-abs(q.x-.003)*.186)));
        }
        if(m>24.5 && m<25.5 && q.z>.04 && q.y>.855 && abs(q.x)<.165){
          float contour=smoothstep(.053,.104,q.z)*(1.-smoothstep(.118,.174,abs(q.x)));
          vec2 uv=vec2((128.+q.x*816.)/256.,(q.y*852.-739.)/512.);
          if(q.y>1.085 && dye.r>.47){
            uv.x=clamp(uv.x,.035,.965);
            if(abs(q.x-.007)<.016)uv.x=.43;
            uv.y=clamp(uv.y,.394,.967);
            vec3 patch=texture2D(knitTexture,uv).rgb;
            dye=mix(dye,patch*.732,contour*.92);
            float edge=abs(q.y-1.386-.006*q.x);
            if(abs(q.x)<.102 && edge<.006)dye*=mix(1.18,.94,smoothstep(0.,.006,edge));
          }else if(q.y<1.042 && dye.r<.38){
            vec3 twill=texture2D(knitTexture,clamp(uv,vec2(.012,.012),vec2(.988,.273))).rgb;
            dye=mix(dye,twill*.61,contour*.79);
          }
        }
        vec3 paint=shadeFigure(m,dye,figurePoint.xyz,normalize(normal),view,fixture,world,lamp*cone,d2,figurePoint.w);
        paint+=partnerLight(normalize(normal))*(dye*(.31+.69*figurePoint.w)+.018);
        if(ventPose.y>0.){
          // Project the actual five slots onto her skin. The eyes catch
          // light from the yard even with both torches switched off.
          if(ventPose.y<1.){
            // The shadow frays from the feet up, following the body rather
            // than the pixel grid. Eyes are the last part to leave.
            float ragged=texture2D(tex,(vec2(1.018,3.018)+.96*fract(q.xy*vec2(2.4,.26)))/4.).r;
            float edge=q.y*.408+.16*ragged+.066*sin(q.x*131.+q.y*7.)+.032*sin(q.x*306.);
            if(edge+.025<1.-ventPose.y)discard;
            paint*=.32+.68*smoothstep(.0,.09,edge+ventPose.y-1.);
          }
          float along=${WORLD.lockup.depth.toFixed(3)}/max(${WORLD.lockup.depth.toFixed(3)},world.z-${(WORLD.lockup.z-WORLD.lockup.depth).toFixed(3)});
          float atDoor=mix(${WORLD.lockup.eye.toFixed(3)},world.y-${WORLD.floorHeight.toFixed(3)},along);
          float band=1.-smoothstep(.010,.024,abs(mod(atDoor-1.494+.025,.050)-.025));
          float grille=band*(1.-smoothstep(.107,.135,abs(atDoor-1.494)));
          float key=smoothstep(1.28,1.58,q.y);
          paint*=vec3(.53,.64,.68)*(.25+.75*key);
          paint+=dye*key*(vec3(.086,.143,.157)+vec3(.48,.41,.32)*grille*lockerLight.y);
          paint+=vec3(.016,.030,.044)*ventPose.z*key;
          if(m<22.5 && q.z>.13)paint+=vec3(.38,.44,.48)*smoothstep(.09,.44,dye.r);
          paint+=ventPose.w*dye*vec3(.14,.24,.32);
        }else if(spareTorch<-.5){
          // This is the same figure seen at the piano. Only her shoulders
          // and face reach the window, never the posed fingers at the keys.
          if(world.z<7.202 || world.y<1.05 || (q.x>.182 && q.y<1.15))discard;
          paint=paint*vec3(.68,.84,.89)+dye*vec3(.052,.084,.116);
          paint*=.28+.72*smoothstep(1.11,1.535,q.y);
          if(m<22.5)paint+=vec3(.23,.265,.251)*smoothstep(.125,.158,q.z);
        }
        if(spareTorch>.5){
          // The clamp and the cast travel together. Light in model space is
          // independent of the camera and never switches the classroom on.
          vec3 beamRay=figurePoint.xyz-vec3(-.308,1.176,.320);
          float reach=max(.03,length(beamRay));
          vec3 axis=vec3(.408406,.847851,-.338160);
          float aim=dot(beamRay/reach,axis);
          float beam=(.29*smoothstep(.775,.93,aim)+.79*smoothstep(.935,.99,aim));
          float side=.19+.81*max(0.,dot(normalize(normal),-beamRay/reach));
          paint+=vec3(1.,.87,.63)*beam*(dye*side+.019)*1.51/(1.+reach*reach);
        }
        // Bounce from the pale laboratory walls when the room switch is on.
        if(m<22.5 && fixture.w>.9)
          paint+=dye*vec3(.51,.45,.35)*(.42+.58*max(0.,dot(normalize(normal),vec3(-.54,.4,.74))));
        if(m>23.5 && m<24.5 && coords.x>1.1){
          // Attenuate specular light between locks close to the scalp.
          float roots=smoothstep(.04,.27,coords.y);
          paint*=(.89+.18*smoothstep(.045,.24,dye.r))*(.89+.11*roots);
          paint=mix(paint,min(paint,vec3(.104,.100,.116)+dye*.72),1.-roots);
        }
        if(abs(style.y+14.)<.5){
          // Millimetres from the glass pivot, before the eye and neck turn.
          // The clamp below the face reflects lower than a handheld beam.
          vec3 glass=(q-vec3(${vec3Text(SCHOOL_PROPS.castPivots.slice(3))}))*1000.;
          vec2 lens=glass.xy-vec2(-6.7,.8);
          lens.x-=(glass.z-22.)*.29;
          float front=smoothstep(13.,20.,glass.z)*smoothstep(.05,.6,dot(normalize(normal),view));
          float clampLight=step(.5,spareTorch);
          float spot=length(lens-vec2(-1.8,mix(2.3,-1.7,clampLight)))/(2.5+min(3.,sqrt(d2)*1.5));
          float core=1.-smoothstep(.48,1.,spot);
          float bloom=1.-smoothstep(0.,2.5,spot);
          paint*=1.-.52*front*(1.-smoothstep(3.,4.5,length(lens)));
          paint+=mix(vec3(1.,.964,.84),vec3(1.,.78,.43),clampLight)*front*(2.4*core+.26*bloom);
        }else if(m<22.5 && q.z>.13){
          // The upper lid darkens the exposed cornea, even as the iris rotates.
          vec2 eyeOffset=q.xy-vec2(-.07117,1.60392);
          vec2 underLid=vec2(dot(eyeOffset,vec2(.923,.386)),dot(eyeOffset,vec2(-.386,.923)));
          float margin=length(underLid*vec2(64.,152.));
          if(margin<1.45){
            float shade=1.-.47*smoothstep(.52,1.07,margin)-.21*smoothstep(.0005,.005,underLid.y);
            float iris=length(underLid-vec2(.001,.00065));
            float ring=1.-smoothstep(.0001,.0022,abs(iris-.0048));
            paint*=vec3(.87,.929,1.03)*shade*(1.+.07*ring*sin(1492.*iris+28.*atan(underLid.y,underLid.x+.00001)));
          }
        }
        gl_FragColor=vec4(toneAndFog(paint),1.);return;
      }
      if(m>18.5&&m<21.5){
        float lit=.19+.54*fixture.w+.64*torchOnGlass();
        if(m<19.5){
          vec2 meters=coords*basinShape.xy;
          float impact=length(meters+vec2(0.,.0174));
          float waves=cos(impact*169.-washMotion.x*14.)*exp(-9.*impact)*washMotion.y;
          float spin=sin(length(meters)*144.+atan(meters.y,meters.x+.00001)*2.+washMotion.x*6.)*washMotion.z;
          float edge=pow(min(1.,length(coords)),8.);
          vec3 water=vec3(.25,.39,.40)+vec3(.16,.17,.15)*(edge+.42*waves+.13*spin);
          water+=vec3(.32,.37,.32)*max(0.,waves-.56);
          gl_FragColor=vec4(water*lit,mix(.36,.73,edge)+.08*abs(waves));return;
        }
        float striation=.5+.5*sin(world.y*190.-washMotion.x*31.);
        float rim=1.-abs(dot(normalize(normal),normalize(eye-world)));
        vec3 jet=mix(vec3(.31,.50,.52),vec3(.81,.90,.86),.34*striation+.53*rim);
        gl_FragColor=vec4(jet*lit,m>20.5?.69:.63+.17*striation);return;
      }
      if(m>17.5&&m<18.5){
        vec3 view=normalize(eye-world);
        float grazing=pow(1.-abs(view.y),2.);
        float stripe=smoothstep(.92,.99,cos(world.z*108.+sin(world.x*36.)))*.018;
        vec3 sheen=mix(vec3(.17,.235,.22),vec3(.40,.48,.45),grazing)+stripe;
        gl_FragColor=vec4(sheen*(.38+.57*fixture.w+.25*torchOnGlass()),1.);return;
      }
      if(m>16.5&&m<17.5){
        vec2 cell=vec2((world.x-.65)/.30625,(world.y-2.196)/.29);
        vec2 d=abs(fract(cell)-.5);
        float rim=max(d.x,d.y);
        float cloud=texture2D(tex,(vec2(2.,1.)+.018+fract(coords*.74)*.96)/4.).r;
        float light=(.93-.29*smoothstep(.15,.48,rim)+.04*sin(rim*23.))*(.65+cloud*.38);
        light*=1.-.72*smoothstep(.395,.50,rim);
        gl_FragColor=vec4(vec3(.78,.94,1.)*light*(.24+.71*fixture.w),1.);return;
      }
      if(m>13.5&&m<14.5){
        // Reflect against the room shell and the partition planes, without a second scene pass.
        vec3 r=reflect(normalize(world-eye),normalize(normal));
        float dx=max(r.x,.001),dz=max(abs(r.z),.001),dy=max(abs(r.y),.001);
        float tx=(11.15-world.x)/dx;
        float tz=abs(mix(.10,7.10,step(0.,r.z))-world.z)/dz;
        float ty=abs(mix(.0,3.2,step(0.,r.y))-world.y)/dy;
        float t=min(tx,min(tz,ty));
        vec3 hit=world+r*t;
        vec2 tile=t==ty?hit.xz:(t==tx?hit.zy:hit.xy);
        vec3 silver=hit.y<1.18?vec3(.235,.325,.287):vec3(.40,.42,.35);
        if(t==ty)silver=r.y>0.?vec3(.26,.29,.28):vec3(.28,.30,.26);
        vec2 edgeUV=abs(fract(tile/.155)-.5);
        silver*=1.-.28*smoothstep(.42,.5,max(edgeUV.x,edgeUV.y));
        if(abs(hit.y-1.19)<.035)silver*=.52;
        if(t==tz && hit.z<.2 && hit.y>2.15 && hit.y<2.82 && abs(mod(hit.x,3.75)-1.875)<1.26){
          vec2 block=abs(fract(vec2((hit.x-.65)/.30625,(hit.y-2.196)/.29))-.5);
          silver=vec3(.63,.79,.83)*(1.-.47*smoothstep(.26,.5,max(block.x,block.y)));
        }
        const float front=${WORLD.washroom.frontZ.toFixed(3)},pitch=${WORLD.washroom.pitch.toFixed(3)},halfPitch=pitch*.5;
        const float first=${WORLD.washroom.centres[0].toFixed(3)};
        for(int i=0;i<4;i++){
          float side=first-halfPitch+float(i)*pitch;
          float sideT=(side-world.x)/dx;
          vec3 a=world+sideT*r;
          if(sideT>0.&&sideT<t&&a.z>.14&&a.z<front&&a.y>.21&&a.y<2.14){
            t=sideT;silver=mix(vec3(.23,.33,.29),vec3(.34,.43,.37),a.y/2.14);
            if(a.y>2.09||a.z>front-.04)silver+=.075;
          }
        }
        float faceT=(front-world.z)/(r.z<0.?-dz:dz);
        vec3 a=world+faceT*r;
        float bay=(a.x-first+halfPitch)/pitch;
        if(faceT>0.&&faceT<t&&bay>=0.&&bay<3.&&a.y>.20&&a.y<2.08 &&
            ((bay>=2.&&mirrorState.x<.5)||abs(fract(bay)-.5)>.38)){
          t=faceT;silver=vec3(.22,.32,.28);
          if(abs(fract(bay)-.91)<.015)silver+=.11;
        }
        for(int i=0;i<3;i++){
          if(i==2&&mirrorState.x<.5)continue;
          vec4 leaf=stallPlanes[i];
          vec2 across=vec2(leaf.z,-leaf.w),perpendicular=vec2(leaf.w,leaf.z);
          float incidence=dot(r.xz,perpendicular);
          if(abs(incidence)>.001){
            float ht=dot(leaf.xy-world.xz,perpendicular)/incidence;
            vec3 point=world+ht*r;
            float localX=dot(point.xz-leaf.xy,across);
            if(ht>0.&&ht<t&&abs(localX)<.684&&point.y>.205&&point.y<2.065){
              t=ht;silver=mix(vec3(.215,.295,.254),vec3(.30,.37,.312),point.y*.48);
              if(abs(localX)>.652)silver+=.035;
              if(abs(localX-.484)<.018&&abs(point.y-1.16)<.088)silver=vec3(.42,.45,.40);
              if(abs(localX)<.105&&abs(point.y-1.72)<.050)silver=vec3(.54,.55,.44);
            }
          }
        }
        if(mirrorState.x>.5){
          // A pupil stands at the lip of the reflected last cubicle.
          float st=(first+2.*pitch-.07-world.x)/dx;
          vec3 ghost=world+st*r;
          float side=ghost.z-front-.085;
          if(st>0.&&st<t&&abs(side)<.32&&ghost.y>.09&&ghost.y<1.89){
            // The shoulders stay inside the door; the head leans into the gap.
            float lean=smoothstep(1.31,1.76,ghost.y);
            vec2 head=vec2((side+.12*lean+.037)/.114,(ghost.y-1.68)/.171);
            float shoulder=mix(.115,.192,smoothstep(.94,1.43,ghost.y));
            shoulder=mix(shoulder,.048,smoothstep(1.43,1.57,ghost.y));
            bool coat=ghost.y>.67&&ghost.y<1.58&&abs(side+.035*lean)<shoulder;
            bool legs=ghost.y<.71&&abs(abs(side)-.067)<.038;
            bool lock=ghost.y>1.39&&ghost.y<1.72&&abs(side+.21+(ghost.y-1.45)*.19)<.035;
            if(dot(head,head)<1.||coat||legs||lock){
              silver=vec3(.041,.055,.057);
              if(dot(head,head)<.92 && head.y<.26-head.x*.84 && head.x>-.58){
                silver=vec3(.39,.40,.34)*(.85+.15*head.x);
                if(abs(head.x-.21)<.26&&abs(head.y+.06)<.11)silver=vec3(.075,.083,.073);
              }
              t=st;
            }
          }
        }
        float grain=texture2D(tex,(vec2(.018)+fract(coords*vec2(5.,2.))*.96)/4.).r;
        float edge=min(min(coords.x,1.-coords.x)*2.8,min(coords.y,1.-coords.y));
        // The far wall is hazier than a face held up to the glass.
        vec3 haze=vec3(.32,.35,.31);
        silver=mix(silver,haze,(.08+min(.24,t*.016))/.9);
        silver=mix(withInvestigators(silver,coords),haze,.10);
        silver=mix(vec3(.26,.24,.17)*grain,silver,smoothstep(.004,.012+(1.-grain)*.085,edge));
        vec3 reflected=silver*(.90+.10*grain)*(.23+.75*fixture.w+.27*torchOnGlass())+lensGlow(r);
        // Keep a complete inscription above each basin, clear of the centre rail.
        vec2 at=vec2(fract(coords.x*2.),1.-coords.y);
        float mist=1.-smoothstep(.17,.58,length((at-vec2(.50,.52))*vec2(1.27,1.0))+.08*(grain-.5));
        reflected=mix(reflected,vec3(.34,.405,.38),mist*mirrorState.y*(.10+.32*torchOnGlass())*(1.-.36*glassBeat.x));
        bool inkPane=abs(mirrorState.x-(1.+step(.5,coords.x)))<.5;
        float exposed=1.;
        vec2 wet=vec2(.5);
        if(inkPane){
          wet=texture2D(mirrorInk,vec2(.0015,.314)+at*vec2(.247,.62)).gb;
          reflected+=vec3(.7,.9,.86)*(wet.x-.485)*(.12+.23*mist);
        }
        if(inkPane && mirrorTouch.x>=0.){
          float rough=(wet.y-.5)*.11+(grain-.5)*.027;
          float path=at.y-.5-.027*cos(8.*at.x)+.019*sin(15.*at.x);
          exposed=0.;
          for(int j=0;j<5;j++){
            float i=float(j);
            float bit=mod(floor(mirrorTouch.x/exp2(i)),2.);
            float x=max(0.,abs(at.x-.18-.16*i+path*.17)-.052);
            float r=length(vec2(1.58*x,path))+rough;
            exposed=max(exposed,bit*(1.-smoothstep(.108,.201,r)));
          }
          vec2 tip=(at-mirrorTouch.zw)*vec2(1.56,1.);
          exposed=max(exposed,1.-smoothstep(.045,.11,length(tip)+rough));
          float haze=(1.-exposed)*(.33+.24*grain+.45*wet.x);
          reflected=mix(reflected,vec3(.46,.56,.54),mist*haze);
          reflected+=vec3(.075,.10,.09)*exposed*(1.-exposed)*2.5;
        }
        if(inkPane && at.x>.09 && at.x<.91 && at.y>.32 && at.y<.68){
          vec2 uv=(at-vec2(.09,.32))/vec2(.82,1.44);
          uv.y+=.008*(wet.y-.5);
          float stroke=texture2D(mirrorInk,uv*vec2(.5,1.)).a;
          vec3 rust=vec3(.81,.161,.105)*(.76+.29*torchOnGlass());
          reflected=mix(reflected,rust,stroke*(.17+.83*exposed)*clamp(1.29-.72*wet.x,.37,1.));
        }
        if(inkPane && (glassBeat.x>0. || glassBeat.z>0. || glassBeat.w>0.)){
          // Coordinates run from the central metal strip outwards, above the
          // inscription. Contact rings disappear with each lifted fingertip.
          vec2 q=vec2(mirrorState.x<1.5?1.-at.x:at.x,at.y);
          vec2 d=(q-vec2(.113,.207))*vec2(1.5,1.);
          float shadow=1.-smoothstep(.02,.165,length(d*vec2(.68,1.)));
          reflected*=1.-shadow*glassBeat.x*.64;
          float h=mirrorState.x<1.5?.249:.17;
          float ripple=length(vec2(1.56,1.)*(q-vec2(.200,h)));
          float ring=1.-smoothstep(.002,.008,abs(ripple-.009-.052*(1.-glassBeat.y)));
          reflected+=vec3(.12,.18,.16)*ring*glassBeat.y;
          bool second=q.x>.53;
          vec2 printUV=(q-vec2(second?.555:.328,second?.071:.053))/vec2(.174,.307);
          if(second)printUV.x=1.-printUV.x;
          printUV.x+=.13*(.5-printUV.y);
          if(min(printUV.x,printUV.y)>0. && max(printUV.x,printUV.y)<1.){
            float trace=texture2D(mirrorInk,vec2(.25,.625)*printUV+vec2(0.,.3125)).r;
            reflected=mix(reflected,vec3(.678,.76,.715),min(1.,1.2*trace)*(second?glassBeat.w:glassBeat.z));
          }
        }
        if(inkPane && mirrorTouch.y>=0.){
          float age=mirrorTouch.y;
          vec2 mark=(at-vec2(.586,.053+.042*smoothstep(.4,4.,age)))/vec2(.174,.339);
          mark.x+=.18*(.5-mark.y);
          if(mark.x>0.&&mark.x<1.&&mark.y>0.&&mark.y<1.){
            float touch=texture2D(mirrorInk,vec2(.25,.625)*mark+vec2(0.,.3125)).r;
            float fade=smoothstep(.04,.19,age)*(1.-smoothstep(3.,6.,age));
            reflected=mix(reflected,vec3(.652,.74,.674),min(1.,touch*1.13)*fade);
          }
        }
        gl_FragColor=vec4(reflected,1.);return;
      }
      if(m>14.5 && m<15.5){
        vec3 view=normalize(world-eye);
        float elev=max(view.y,0.);
        vec3 night=mix(vec3(.116,.191,.265),vec3(.038,.083,.143),smoothstep(0.,.65,elev));
        vec3 moon=normalize(vec3(.79,.155,.52));
        float radius=length(view-moon);
        float disk=1.-smoothstep(.011,.013,radius);
        float haze=exp(-radius*21.);
        night+=vec3(.20,.25,.26)*haze;
        night=mix(night,vec3(.86,.91,.86),disk);
        if(departure.z!=0.){
          night+=vec3(.107,.135,.127)*exp(-elev*6.)+gateGlow(view,100.);
          vec2 drift=vec2(.5,.06)+vec2(.41*view.x+.003*departure.y,.91*view.y);
          float cloud=texture2D(tex,(vec2(1.018,3.018)+clamp(drift,.01,.99)*.964)/4.).r;
          night+=vec3(.066,.083,.085)*(cloud-.5);
        }
        gl_FragColor=vec4(night,1.);return;
      }
      if(m>11.5 && m<12.5){
        float facing=abs(dot(normalize(normal),normalize(eye-world)));
        float streak=texture2D(tex,(vec2(2.,1.)+.01+fract(coords)*.98)/4.).r;
        if(dutyGlass.x>.001 && world.y<2.5 && abs(world.z-7.2)<.02 &&
           abs(world.x-${WORLD.spots.dutyPane.targetX.toFixed(3)})<.36){
          vec2 p=vec2(${WORLD.spots.dutyPane.targetX.toFixed(3)}-world.x,world.y-1.56);
          vec2 grain=texture2D(tex,(vec2(2.,1.)+.012+fract(p*2.1)*.976)/4.).rg;
          float wet=dutyGlass.x*(1.-smoothstep(.42,1.12,length(p*vec2(2.8,2.18))+.16*grain.y));
          float beam=torchOnGlass();
          // Contact coordinates are measured at the three pads of paneHand.
          // Keep each streak attached to its own finger until it lifts.
          vec3 top=vec3(.128,.141,.1311);
          vec3 dx=vec3(p.x-.164+(grain.x-.5)*.009)-vec3(-.0492,-.0142,.0228);
          vec3 dy=clamp(top-p.y,vec3(0.),vec3(.286*dutyGlass.y))-(top-p.y);
          float weave=sin(1093.*p.x+3.*sin(p.y*30.))*.13;
          vec3 trail=1.-smoothstep(vec3(.000013),vec3(.000095),dx*dx+dy*dy);
          vec3 drip=abs(dx+vec3(.002,-.003,.001)+.001*sin(87.*p.y));
          drip=(1.-smoothstep(vec3(.0004),vec3(.0022),drip))*
            smoothstep(vec3(-.29,-.23,-.24),vec3(-.24,-.18,-.17),vec3(p.y))*(1.-step(-.142,p.y));
          trail=trail*(.39+.49*grain.x+weave)+drip*dutyGlass.y*.82;
          float prints=clamp(max(trail.x,max(trail.y,trail.z))*wet,0.,1.);
          float letter=0.;
          vec2 v=(p-vec2(-.078,.014))/vec2(.341,-.261)+.5;
          if(dutyGlass.z>.001 && max(abs(v.x-.5),abs(v.y-.5))<.498){
            vec2 at=vec2(1000.+200.*dutyGlass.w,860.)+v*vec2(192.,147.);
            letter=texture2D(contactMap,at/vec2(2048.,1024.),-.4).a*dutyGlass.z*smoothstep(.02,.80,beam);
          }
          float frost=wet*(.19+.48*dutyGlass.z+.25*grain.x);
          vec3 base=mix(vec3(.24,.35,.38),vec3(.083,.151,.152),dutyGlass.z);
          base*=.69+.38*beam+.42*grain.y;
          vec3 mark=mix(vec3(.21,.06,.042),vec3(.68,.186,.093),beam);
          vec3 pane=mix(base,mark,prints*.95);
          pane=mix(pane,vec3(1.,.90,.71),letter);
          gl_FragColor=vec4(pane,min(.99,.042+frost+.48*prints+letter));return;
        }
        float caseGlass=world.x>20.95 && world.x<23.3 && world.z<1.6?.035+.145*fixture.w:0.;
        if(fixture.w>.5 && world.x>44.8 && world.x<51.3 && abs(world.z)<.15 && world.y<3.2){
          gl_FragColor=vec4(.29+.12*(1.-facing),.036,.028,.65);return;
        }
        gl_FragColor=vec4(tint*(.76+.16*streak),.018+caseGlass+.067*pow(1.-facing,2.));return;
      }
      if(m>12.5 && m<13.5){
        // Trace the hallway planes analytically. Only the investigators
        // need geometry in the reflection pass.
        vec3 r=reflect(normalize(world-eye),normalize(normal));
        float fy=world.y<${WORLD.floorHeight.toFixed(3)}?0.:${WORLD.floorHeight.toFixed(3)};
        float tz=abs((mix(${hall.z1.toFixed(3)},${hall.z2.toFixed(3)},step(0.,r.z))-world.z)/max(abs(r.z),.008));
        float ty=abs((fy+3.2*step(0.,r.y)-world.y)/max(abs(r.y),.008));
        float t=min(min(tz,ty),${WORLD.width.toFixed(1)});
        vec3 hit=world+t*r;
        vec3 silver=vec3(.21,.245,.238);
        if(ty<tz){
          if(r.y>0.){
            float tileLight=1.-smoothstep(.33,.71,abs(mod(hit.x-2.+2.85,5.7)-2.85));
            tileLight*=1.-smoothstep(.05,.26,abs(hit.z-8.98));
            silver+=vec3(.29,.31,.29)*tileLight*fixture.w;
          }else{
            silver=vec3(.13,.15,.146)+.023*smoothstep(.5,3.5,hit.x);
            vec2 seam=abs(fract(hit.xz/.53)-.5);
            silver*=.8+.2*smoothstep(.002,.028,min(seam.x,seam.y));
          }
        }else{
          silver=mix(vec3(.16,.20,.18),vec3(.29,.31,.28),smoothstep(.94,1.16,hit.y-fy));
          if(r.z>0.){
            float first=fy>1.?2.20:12.66;
            float pane=1.-smoothstep(1.68,1.82,abs(mod(hit.x-first+2.06,4.12)-2.06));
            pane*=smoothstep(.68,.77,hit.y-fy)*(1.-smoothstep(2.72,2.82,hit.y-fy))*step(first-1.8,hit.x);
            float rail=abs(hit.y-fy-2.17);
            float sash=abs(mod(hit.x-first+.566,1.133)-.566);
            silver+=vec3(.115,.172,.207)*pane*smoothstep(.009,.047,min(rail,sash));
            silver-=.054*pane*(1.-smoothstep(.007,.044,min(rail,sash)));
          }else{
            float bay=abs(mod(hit.x-2.37+4.3,8.6)-4.3);
            float above=hit.y-fy;
            if(bay<.83 && above<2.55){
              silver*=.50+.19*smoothstep(.03,.11,.83-bay);
              if(bay>.12 && bay<.69 && above>1.25 && above<2.11)silver*=.41;
            }else if(above>1.13 && above<2.42 && bay>1.08){
              silver*=.37+.42*smoothstep(.016,.067,abs(fract(bay-.16)-.5));
            }
          }
        }
        silver=mix(silver,vec3(.16,.185,.18),smoothstep(13.,49.,t)*.82);
        if(portrait>0. && ty<tz && r.y<0.){
          vec2 feet=hit.xz-eye.xz;
          silver*=1.-.68*portrait*exp(-dot(feet,feet)*16.);
        }
        vec2 glassPoint=vec2(${WORLD.spots.rollMirror.targetZ.toFixed(3)}-world.z,world.y-fy);
        if(fy>1. && (rollInk.x>0. || rollInk.y>0.)){
          vec2 spot=(glassPoint-vec2(0.,1.47))*vec2(2.54,2.14);
          float halo=max(0.,1.-dot(spot,spot));
          silver+=vec3(.15,.19,.185)*halo;
          silver=mix(silver,silver*vec3(1.5,.55,.46),rollInk.y);
        }
        // A presence behind the viewer, visible only in upstairs silver.
        // Project into the same reflected space as the floor and windows.
        if(fy>1. && attendance.y>.001 && r.x>.01){
          float ts=(attendance.x-world.x)/r.x;
          // Keep the pupil over one shoulder until it replaces the reflection.
          vec2 q=(world+r*ts).zy-vec2(9.075+.43*portrait,fy);
          float x=q.x, h=q.y, hand=attendance.z;
          x+=.027*sin(h*3.7)*rollInk.y;
          if(ts>0. && ts<t && abs(x)<.49 && h>0. && h<1.98){
            float tilt=.073+.46*rollInk.y-.145*hand;
            vec2 head=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*vec2(x+.031,h-1.538)/vec2(.13,.175);
            float lock=x+.03+.008*sin(h*21.)-.041*rollInk.y;
            float wave=lock*295.+2.7*sin(h*21.+lock*40.);
            float braid=.044*sin(lock*112.)+.015*sin(wave*1.7);
            bool hair=dot(head,head)<1. || (h>1.071+braid && h<1.556 &&
              abs(lock)<.128+.067*(1.55-h) && abs(lock)>.062*(1.-smoothstep(1.32,1.46,h)));
            float hem=.151+.041*smoothstep(.78,1.24,h)-.111*smoothstep(1.31,1.42,h);
            bool coat=h>.62 && h<1.45 && abs(x)<hem;
            bool legs=h<.65 && abs(abs(x)-.076)<.044;
            // Pivot upper arm and forearm separately so the elbow stays bent
            // and neither bone shortens when the pupil raises a hand.
            vec2 shoulder=vec2(.145,1.285);
            float a=.282+2.03*hand,b=.038+3.078*smoothstep(0.,.85,hand);
            vec2 elbow=shoulder+.235*vec2(sin(a),-cos(a)),dir=vec2(sin(b),-cos(b));
            vec2 wrist=elbow+dir*.196;
            float sleeve=min(sleeveDistance(q,shoulder,elbow)-.054,sleeveDistance(q,elbow,wrist)-.043);
            // The other wrist reaches towards the viewer, as the wet print
            // appears on the silver. This arm stays down on a correct call.
            float reach=rollInk.y;
            vec2 joint=mix(vec2(-.195,1.059),vec2(-.272,1.13),reach);
            vec2 forward=vec2(-sin(3.33*reach),-cos(3.33*reach));
            vec2 contact=joint+forward*mix(.205,.259,reach);
            float other=min(sleeveDistance(q,vec2(-.153,1.29),joint)-.049,
              sleeveDistance(q,joint,contact)-.044-.019*reach);
            vec2 palm=vec2(dot(q-wrist,vec2(-dir.y,dir.x)),dot(q-wrist,dir));
            vec2 reaching=vec2(dot(q-contact,vec2(forward.y,-forward.x)),dot(q-contact,forward));
            bool skin=rollPalm(palm)||rollPalm(reaching/(1.+.74*reach));
            vec3 shade=vec3(.031,.04,.05);
            if(coat){
              shade+=vec3(.075,.09,.099)*(.65+.35*sin(x*92.+h*5.))*(.35+.65*abs(x)/hem);
              float collar=abs(abs(x)-.63*(h-1.23));
              if(h>1.235 && abs(x)<.63*(h-1.23))shade=vec3(.41,.42,.395);
              if(h>1.195 && collar<.008)shade=vec3(.61,.62,.55);
              if(length(vec2(x,mod(h,.066)-.033))<.008 && h<1.20)shade=vec3(.47,.39,.28);
            }
            if(sleeve<0. || other<0.)shade=vec3(.046,.064,.076)*(.7+.3*sin(h*171.+x*39.));
            if(skin)shade=vec3(.56,.536,.489)*(.68+.29*min(1.,abs(palm.x)*27.));
            if(hair){
              float sheen=.58+.28*sin(wave)+.14*sin(wave*2.9);
              shade=vec3(.078,.087,.083)*sheen*(.46+.54*smoothstep(.06,.126,abs(lock)));
              vec2 mask=(head+vec2(-.058,.15))*vec2(1.52,1.33);
              mask.x*=1.+.42*smoothstep(.38,.93,-mask.y);
              if(dot(mask,mask)<1. && head.y<.13+.24*sin(head.x*4.)+.083*sin(head.x*19.)){
                float mouth=length(vec2(mask.x*4.6,(mask.y+.49)*(15.-11.7*rollInk.y)));
                vec2 socket=vec2((abs(mask.x)-.405)*4.3,mask.y*7.);
                shade=vec3(.71,.72,.63)*(.98-.34*mask.x-.52*dot(mask,mask));
                shade*=.25+.75*smoothstep(.8,1.97,length(socket));
                shade*=.36+.64*smoothstep(.8,1.49,mouth);
                if(abs(socket.x)<.21 && socket.y<0.)shade*=.48;
                if(mouth<1. || length(socket)<1.)shade*=.04;
                if(length(socket)<.21)shade+=vec3(.89,.87,.77)*(.61+.39*rollInk.y);
                float strand=sin(mask.x*32.+sin(mask.y*5.)*.63-4.*mask.y*abs(mask.x));
                if(strand>.88 && mask.y>-.87+sin(mask.x*37.)*.45)shade*=.13;
              }
            }
            if(coat||hair||legs||skin||other<0.||sleeve<0.)
              silver=mix(silver,shade,attendance.y*(1.-.95*torchOnGlass())*smoothstep(0.,.13,h));
          }
        }
        silver=withInvestigators(silver,coords.yx);
        float patina=texture2D(tex,(vec2(0.,0.)+.015+fract(coords*3.7)*.965)/4.).r;
        float edge=min(min(coords.x,1.-coords.x),min(coords.y,1.-coords.y)*2.);
        silver=mix(vec3(.22,.203,.163)*patina,silver,smoothstep(.003,.029+(1.-patina)*.028,edge));
        vec3 reflection=silver*(.93+.07*patina)*(.50+.49*fixture.w+.25*torchOnGlass())+lensGlow(r);
        if(fy>1. && (rollInk.x>0. || rollInk.y>0.)){
          vec2 moisture=texture2D(mirrorInk,vec2(.002,.316)+fract(coords*vec2(1.,1.75))*vec2(.244,.608)).gb;
          float veil=max(rollInk.x,rollInk.y)*(.31+.69*smoothstep(.12,.43,abs(glassPoint.x)));
          reflection+=vec3(.23,.26,.239)*(moisture.x+.42*moisture.y-.57)*veil;
        }
        if(fy>1. && rollInk.z>0.){
          vec2 uv=(glassPoint-vec2(.044,1.70))/vec2(.267,-.364);
          uv.x+=.22*(.5-uv.y);
          if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
            float stain=texture2D(mirrorInk,vec2(.25,.625)*uv+vec2(0.,.3125)).r;
            reflection=mix(reflection,vec3(.68,.59,.49),stain*rollInk.z*.83);
          }
        }
        if(fy>1. && rollInk.x>0.){
          float lower=1.-step(1.38,glassPoint.y);
          float middle=mix(${WORLD.rollGlass.answer.toFixed(3)},${WORLD.rollGlass.choices.toFixed(3)},lower);
          vec2 uv=vec2(glassPoint.x,middle-glassPoint.y)/vec2(${WORLD.rollGlass.span.toFixed(3)},${WORLD.rollGlass.row.toFixed(3)})+.5;
          if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
            vec2 px=vec2(264.5,364.5+lower*72.)+uv*vec2(239.,71.);
            vec3 strokes=texture2D(mirrorInk,px/vec2(1024.,512.)).rgb;
            vec3 tint=vec3(.95,.94,.79)*strokes.r+vec3(1.,.37,.23)*strokes.g;
            tint+=vec3(.49,.66,.62)*strokes.b;
            reflection+=tint*rollInk.x*(.86+.14*patina);
          }
        }
        gl_FragColor=vec4(reflection,1.);return;
      }
      vec3 base=tint;
      bool face=abs(m+4.25)<.05;
      bool uniformCloth=m< -4.4 && m> -4.9;
      if(face){
        base*=portraitSkin(foyerInk,coords,figurePoint);
      }else if(uniformCloth){
        base*=studentCloth(foyerInk,coords,m);
      }else if(m<-.5) {
        vec4 ink=m<-8.5?texture2D(contactMap,coords):m<-7.5?texture2D(mirrorInk,coords):
                 m<-3.5?texture2D(foyerInk,coords):texture2D(labels,coords);
        if(ink.a<.31)discard;
        base*=ink.rgb;
      }
      else {
        float atlasIndex=m>29.5?15.:m>15.5?14.:m;
        vec2 cell=vec2(mod(atlasIndex,4.),floor(atlasIndex/4.));
        base*=texture2D(tex,(cell+.008+fract(coords)*.984)/4.,m>29.5?-1.:0.).rgb;
      }
      if(linen){
        // Sample the same stitches in rest space on both versions of the
        // cloth. No decal geometry to intersect the pleats during the drop.
        vec3 p=figurePoint.xyz;
        bool folded=style.y< -17.5;
        vec2 patchUV=vec2(.5)+(folded?p.xz/vec2(.193,.161):vec2(p.x,1.11-p.y)/vec2(.245,.208));
        if((folded?p.y>.05:p.z>.14) && max(abs(patchUV.x-.5),abs(patchUV.y-.5))<.5){
          vec3 thread=texture2D(labels,(vec2(854.5,302.5)+vec2(207.,175.)*patchUV)/2048.).rgb;
          base=thread*(.78+.27*base);
        }
      }
      if(study.z< -1.5){
        // Raking light along the brass rims on the raised lid. The room
        // switches and the player's actual torch remain untouched.
        vec3 N=normalize(normal),V=normalize(eye-world),L=normalize(vec3(-.52,.78,.44));
        float light=.35+.82*max(0.,dot(N,L));
        float gloss=pow(max(0.,dot(normalize(V+L),N)),26.);
        float metal=step(2.5,m)*(1.-step(3.5,m));
        vec3 shade=base*(vec3(1.,.962,.86)*light+vec3(.14,.21,.25)*max(0.,dot(N,vec3(.4,.2,-.8))));
        shade+=vec3(.85,.73,.52)*gloss*(.08+.57*metal);
        shade+=base*max(0.,style.y);
        if(study.z< -2.5){
          // A warm bench lamp catches the vertical VU glass. The reel deck,
          // tabletop and room fall off naturally beyond the raised panel.
          vec2 d=abs(vec2(world.x-eye.x,world.y-1.18));
          float edge=max(smoothstep(.45,.62,d.x),smoothstep(.145,.22,d.y));
          shade+=base*vec3(.21,.17,.12)*max(0.,N.z);
          shade*=1.-.69*edge;
        }
        gl_FragColor=vec4(toneAndFog(shade),1.);return;
      }
      if(study.z>.5){
        // The notebook has its own grazing desk light and contact shading.
        vec3 N=normalize(normal), V=normalize(eye-world);
        vec3 L=normalize(vec3(-.56,.81,.36));
        float diffuse=max(dot(N,L),0.);
        float polish=m>2.5 && m<3.5 ? 1. : .15;
        float gloss=pow(max(dot(N,normalize(V+L)),0.),mix(13.,38.,polish));
        float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
        vec3 shade=base*(vec3(.44,.47,.51)+vec3(.83,.76,.65)*diffuse);
        shade+=vec3(.99,.87,.68)*polish*gloss+vec3(.41,.59,.66)*edge*polish;
        if(study.z<1.5 && world.y>=-.001 && m>0.){
          // Anchor the scuffs to the brass and leather as the tag rolls over.
          vec2 p=vec2(dot(world.xz,vec2(study.x,-study.y)),dot(world.xz,study.yx));
          vec2 yz=mat2(keyRoll.x,-keyRoll.y,keyRoll.y,keyRoll.x)*vec2(world.y-.011-.039*keyRoll.y,p.y);
          vec2 uv=vec2(p.x,yz.y)+yz.x*vec2(.25,.75);
          vec3 grain=texture2D(tex,(vec2(1.018,3.018)+fract(uv*10.)*.964)/4.).rgb;
          float wear=smoothstep(.52,.75,grain.g);
          shade*=.72+.36*grain.r;
          shade=mix(shade,shade*vec3(.41,.52,.47),wear*polish*.72);
        }
        if(study.z>7.5 && study.z<8.5 && m< -3.5){
          // Four damp fingertips briefly clutch the far side of the sheet.
          // The marks slide down the paper, then dry with the camera at rest.
          vec2 mm=(coords-.5)*vec2(248.,354.);
          float age=(traceTime.x-12.)*5.;
          float reach=smoothstep(1.21,1.72,age)*(1.-smoothstep(3.15,4.68,age));
          if(reach>0. && mm.x>52.){
            float finger=clamp(floor((mm.y+89.)/22.),0.,3.);
            float localAge=age-.083*abs(finger-1.);
            float slip=smoothstep(1.7,3.18,localAge);
            float tip=75.+(finger-1.1)*(finger-1.1)*4.;
            vec2 p=mm-vec2(tip+4.*slip,-78.+finger*22.+slip*14.);
            p.y+=p.x*(finger-1.25)*.067;
            float pad=length(p*vec2(.80,1.));
            float streak=length(vec2(max(0.,-p.x),p.y))*1.27;
            float d=min(pad,streak)+.55*sin(mm.y*2.+mm.x*.3);
            float ridges=.7+.3*sin(pad*2.5+p.y*.35);
            float damp=(1.-smoothstep(5.4,10.,d))*reach*smoothstep(1.1,1.5,localAge);
            shade=mix(shade,vec3(.10,.16,.15),damp*(.24+.58*ridges*(1.-smoothstep(8.,19.,pad))));
          }
          vec2 clip=abs(mm-vec2(3.,-161.));
          shade*=.69+.31*smoothstep(0.,12.,length(max(clip-vec2(52.,10.),0.)));
        }
        if(study.z>7.5 && m>0. && world.y>=-.001){
          vec2 p=vec2(dot(world.xz,vec2(study.x,-study.y)),dot(world.xz,study.yx));
          vec3 grain=texture2D(tex,(vec2(1.018,3.018)+fract((p+world.y*.63)*6.)*.964)/4.).rgb;
          shade*=.77+.32*grain.r;
          shade*=1.-.25*polish*smoothstep(.54,.82,grain.g);
        }
        if(study.z>6.5 && study.z<7.5 && m>0.){
          vec2 p=vec2(dot(world.xz,vec2(study.x,-study.y)),dot(world.xz,study.yx));
          vec3 speck=texture2D(tex,(vec2(1.018,3.018)+fract((p+world.y*vec2(.12,.45))*6.)*.964)/4.).rgb;
          float wear=smoothstep(.58,.83,dot(speck,vec3(.28,.47,.25)));
          shade*=.86+.19*speck.r;
          shade=mix(shade,shade*vec3(.66,.52,.44),wear*.63);
          if(polish>.5)shade+=vec3(.15,.096,.044)*pow(.5+.5*cos(length(p)*3800.),8.)*speck.g;
        }
        if(study.z>5.5 && study.z<6.5 && m>0.){
          vec3 local=vec3(dot(world.xz,vec2(study.x,-study.y)),world.y,dot(world.xz,study.yx));
          vec2 wetUV=vec2(local.x+.25*local.y,local.z+.9*local.y);
          float dirt=texture2D(tex,(vec2(1.018,3.018)+fract(wetUV*7.)*.964)/4.).b;
          float damp=smoothstep(.39,.73,dirt);
          shade*=.965-.24*damp;
          float catchlight=pow(max(0.,dot(N,normalize(V+vec3(.51,.8,-.12)))),22.);
          shade+=vec3(.24,.42,.47)*catchlight*damp;
        }
        if(world.y<-.001){
          vec2 q=world.xz-vec2(.009,-.007);
          q=vec2(dot(q,vec2(study.x,-study.y)),dot(q,study.yx));
          vec2 span=study.z>3.5?vec2(study.z>4.5?.157:.077,.181):vec2(.121,.014);
          if(study.z>8.5){
            span=vec2(.076,.181);
          }else if(study.z>7.5){
            span=vec2(.14,.207);
          }else if(study.z>6.5){
            q.x+=.005;
            span=vec2(.055*(1.-smoothstep(.012,.096,q.y)*.71),.079);
          }else if(study.z>5.5){q.x=abs(q.x)-.062;span=vec2(.044,.129);}
          if(study.z>2.5 && study.z<3.5)span.y+=.015*(1.-smoothstep(-.01,.035,q.x));
          vec2 gap=max(abs(q)-span,0.);
          float ao=1.-smoothstep(0.,.045,length(gap));
          if(study.z>8.5){
            vec2 p=q-sealSlip.xy;
            vec2 r=vec2(dot(p,vec2(sealSlip.z,-sealSlip.w)),dot(p,sealSlip.wz));
            float left=length(max(abs(q+vec2(.08,0.))-span,0.));
            float right=length(max(abs(r)-span,0.));
            float tins=min(length(q+vec2(.25,.098)),length(q+vec2(.262,-.017)))-.051;
            float handle=length(max(abs(q-vec2(-.254,.126))-vec2(.031,.012),0.));
            ao=1.-smoothstep(0.,.024,min(min(left,right),min(tins,handle)));
          }else if(study.z>7.5){
            float pencil=length(vec2(q.x-.176+.10*q.y,max(0.,abs(q.y-.022)-.088)));
            ao=max(1.-smoothstep(.003,.011,pencil),1.-smoothstep(.001,.02,length(gap)));
          }
          if(study.z<1.5){
            // Let light pass through the bow. Lift and soften the separate
            // shank, bit and leather silhouettes during the turn.
            float lift=keyRoll.y,c=keyRoll.x;
            vec2 k=world.xz-vec2(.006,-.004)*(1.+3.*lift);
            k=vec2(dot(k,vec2(study.x,-study.y)),dot(k,study.yx));
            float bow=abs(length((k+vec2(.036,0.))*vec2(.91,1.+2.*lift))-.03)-.005;
            float shaft=length(vec2(max(abs(k.x-.058)-.061,0.),k.y))-.006;
            float bit=length(max(abs(k-vec2(.105,.016*c))-vec2(.018,.014*abs(c)),0.));
            float fob=length(max(abs(k+vec2(.134,.009*c+.005*lift))-vec2(.04,.021*abs(c)),0.))-.003;
            float dist=min(min(bow,shaft),min(bit,fob));
            ao=(1.-smoothstep(0.,.014+lift*.028,dist))*(1.-.59*lift);
          }
          shade*=.76-.43*ao;
        }
        float fade=study.z>8.5?smoothstep(.30,.49,length(world.xz)):smoothstep(.14,.36,length(world.xz));
        gl_FragColor=vec4(mix(shade,vec3(.055,.092,.113),fade),1.);return;
      }
      if(m>15.5 && m<16.5){
        // The floor darkens where water settles beneath the porcelain and at the drain.
        float sinkZ=min(abs(world.z-3.),abs(world.z-4.52));
        vec2 under=vec2((world.x-.40)*1.6,sinkZ*2.1);
        vec2 grate=(world.xz-vec2(2.02,3.75))*vec2(2.8,2.1);
        float damp=max(1.-smoothstep(.04,1.,dot(under,under)),1.-smoothstep(.02,1.,dot(grate,grate)));
        base*=mix(vec3(1.),vec3(.65,.73,.68),damp);
      }
      if(m>10.5 && m<11.5 && world.x<.11 && world.y<.87){
        float nearTap=min(abs(world.z-3.),abs(world.z-4.52));
        float drip=(1.-smoothstep(.04,.29,nearTap))*(.45+.55*cos(nearTap*114.));
        base*=mix(vec3(1.),vec3(.73,.72,.61),drip*smoothstep(.06,.38,world.y));
      }
      vec3 n=normalize(normal);
      float storey=step(3.33,world.y);
      float h=world.y-storey*${WORLD.floorHeight.toFixed(3)};
      vec3 ray=world-eye;
      float dist2=max(.008,dot(ray,ray));
      vec3 toSurface=ray*inversesqrt(dist2);
      float angle=dot(toSurface,direction);
      float cone=smoothstep(.88,.972,angle)*(.32+.68*smoothstep(.955,.994,angle));
      if(linen && style.y> -17.5){
        cone=max(cone,.78*smoothstep(.68,.968,angle));
      }
      // Spread the hand-held beam across the two close-up paper clues.
      // This still multiplies by the actual torch state below.
      if(study.z<-.5)cone=smoothstep(.69,.89,angle)*(.43+.26*smoothstep(.88,1.,angle));
      if(lamp*cone>0. && castCentre.x>0.)
        cone*=castVisibility(eye+vec3(-direction.z*.172,-.218,direction.x*.172));
      // The switches control every powered source. Only exterior skylight
      // and a hand-held beam remain when the school is without power.
      bool hall=world.z>7.2 && world.z<10.96;
      float blue=hall?max(0.,world.z-7.24)*.27:clamp(1.-world.z*.18,0.,1.57);
      float rimLight=max(0.,dot(n,vec3(-.21,.45,hall?.86:-.86)));
      vec3 illumination=vec3(.078,.112,.15)*(.76+.14*n.y+.08*n.z);
      illumination+=vec3(.072,.117,.17)*blue*(.24+.76*rimLight);
      if(world.z>10.90 && world.x<10.4 && world.y<3.28){
        vec3 gate=vec3(7.85,1.87,16.79)-world;
        vec3 phone=vec3(9.74,1.89,12.09)-world;
        // Sky spill from the wide pane above the shoe rack. Keep the
        // locker edges readable without introducing another powered lamp.
        vec3 pane=vec3(2.10,2.16,17.25)-world;
        float range2=dot(pane,pane);
        float wrap=.55+.45*dot(n,pane*inversesqrt(max(range2,.01)));
        illumination+=vec3(.145,.245,.36)*wrap/(1.+range2*.066);
        illumination+=vec3(.097,.184,.222)*(.67+.33*n.z)/(1.+dot(gate,gate)*.64);
        illumination+=fixture.w*vec3(.98,.68,.31)*(.68+.30*n.y-.23*n.x)/(1.+dot(phone,phone)*4.);
      }
      if(fixture.w>.5){
        // Broad tube, warm bounce from timber, cooler sidelight from windows.
        vec3 v=fixture.xyz-world;
        v.x-=clamp(v.x,-.53,.53);
        float d2=dot(v,v),diffuse=max(0.,dot(n,v*inversesqrt(max(d2,.025))));
        float wrap=.137+.863*diffuse;
        float envelope=1./(1.+d2*.164);
        illumination+=vec3(.307,.304,.27)+vec3(.96,.994,.88)*(1.83*wrap*envelope);
        illumination+=vec3(.17,.114,.075)*(.68-.46*n.y);
        illumination+=vec3(.22,.293,.345)*rimLight*(.67+.68*blue);
        if(world.z>0. && world.z<7.2 && world.y<3.28){
          if(world.x>25.35 && world.x<31.7){
            vec3 deskLamp=vec3(27.45,1.117,1.148)-world;
            illumination=illumination*.76+vec3(1.,.63,.29)*2.25/(1.+dot(deskLamp,deskLamp)*6.);
          }
          if(world.x>38.3 && world.x<44.8)illumination*=vec3(.59,.711,.95);
          if(world.x>44.8 && world.x<51.3)
            illumination=illumination*vec3(.92,.74,.69)+vec3(.37,.045,.011)*max(0.,1.-world.z*.16);
        }
      }
      illumination+=vec3(1.,.925,.776)*lamp*cone*(.39+.61*max(0.,dot(n,-toSurface)))*2.18/(1.+dist2*.075);
      illumination+=partnerLight(n);
      // Worn reflective enamel returns more light towards the torch. Only
      // raised wayfinding plates use this finish; desk notes stay unlit.
      if(abs(m+1.)<.01 && style.y>.10 && h>2.25){
        float enamel=lamp*smoothstep(.77,.965,angle)/(1.+dist2*.005);
        illumination+=vec3(.97,.96,.87)*(.034+.32*enamel);
      }
      if(face){
        // A broad diffuse lobe keeps direct flashlight highlights below
        // clipping, with a softer falloff along cheekbones and under the jaw.
        float light=dot(illumination,vec3(.26,.62,.12));
        float edge=1.-max(0.,dot(n,-toSurface));
        vec3 wrap=mix(illumination,vec3(light),.13);
        illumination=wrap*(1.-.21*smoothstep(1.30,2.85,light));
        illumination+=vec3(.092,.109,.126)*edge*edge*min(1.,light);
      }
      if(linen && style.y> -17.5){
        illumination+=vec3(.21,.32,.44)*lamp*max(0.,dot(n,vec3(.81,.54,.18)));
      }
      float emission=linen?0.:(m>9.5 && m<10.5 && style.y>2.5)?1.75:abs(style.y)*fixture.w;
      vec3 color=base*(illumination+vec3(emission));
      if(departure.z!=0. && world.z>14.){
        vec3 bulb=vec3(9.02,2.76,21.45);
        vec3 toward=bulb-world;
        float d2=max(.1,dot(toward,toward));
        float facing=.27+.73*max(0.,dot(n,toward*inversesqrt(d2)));
        float pool=smoothstep(.04,.79,toward.y*inversesqrt(d2));
        vec3 amber=vec3(1.,.729,.401)*departure.x;
        vec3 cool=vec3(.19,.295,.391)*(.63+.37*n.y);
        float outside=smoothstep(16.65,17.83,world.z);
        color+=base*(cool*outside+amber*facing*(.26+.74*pool)*13./(5.+d2));
        if(world.y<.018 && world.z>17.29 && world.z<23.13 && abs(world.x-7.85)<2.28 && n.y>.85){
          vec2 q=world.xz;
          vec3 pore=texture2D(tex,(vec2(1.018,3.018)+fract(q*.58)*.964)/4.).rgb;
          vec3 oxide=texture2D(tex,(vec2(2.018,1.018)+fract(q*.21)*.964)/4.).rgb;
          float wet=smoothstep(.42,.58,pore.r*.42+oxide.r*.58);
          vec3 ray=reflect(toSurface,n);
          ray.xz+=(pore.rg-.5)*.27;
          float spec=max(0.,dot(normalize(ray),toward*inversesqrt(d2)));
          float edge=abs(q.x-7.85);
          color*=.68+.36*oxide.r-.29*wet;
          color+=amber*(.19*pow(spec,12.)+.98*pow(spec,116.))*(.09+.91*wet);
          color+=vec3(.093,.16,.188)*(.62+wet)*smoothstep(.4,.98,ray.z);
          // Drainage under the handrails and soft post shadows.
          color*=1.-.50*smoothstep(1.55,2.24,edge);
          vec2 stud=vec2(edge-1.573,mod(q.y-17.87+.666,1.332)-.666);
          color*=.6+.4*smoothstep(.02,.23,length(stud));
          color*=.42+.58*smoothstep(.1,.65,length(q-vec2(9.74,21.45)));
          float railShade=abs(abs(q.x-8.24)-2.08);
          color*=.86+.14*smoothstep(.015,.055,railShade);
          vec2 ripple=q*2.8;
          vec2 offset=texture2D(tex,(vec2(1.018,3.018)+fract(floor(ripple)*.16)*.964)/4.).rg;
          float beat=fract(.77*departure.y+12.*offset.y);
          float ring=length(fract(ripple)-.5-(offset-.5)*.47);
          color+=wet*vec3(.21,.23,.20)*(1.-beat)*smoothstep(.52,.66,offset.x)*
            (1.-smoothstep(.003,.034,abs(ring-beat*.32)));
        }
      }
      if(storey>.5 && abs(world.x-46.7)<.31 && world.z<1.20 && h<1.84){
        // Soft slatted light on the back wall can be seen through the real
        // openings by a rescuer. Both the torch and the rattle travel over
        // the network. No second camera or additional screen pass is needed.
        float u=world.x-46.7;
        float reach=smoothstep(.18,.29,world.z)*(1.-smoothstep(.56,.94,world.z));
        float glow=max(0.,1.-abs(h-1.49)*2.2-abs(u)*1.38);
        if(lockerLight.x<.5){
          color+=vec3(.92,.72,.43)*reach*glow*(1.24*lockerLight.y+.96*lockerLight.z);
        }else{
          float edge=1.-smoothstep(.006,.025,abs(mod(h-1.494+.025,.05)-.025));
          float vents=1.-smoothstep(.11,.16,abs(h-1.494));
          float spill=lockerLight.w*(.35+.65*edge*vents);
          color+=base*(vec3(.088,.16,.19)*(.7+.45*vents+lockerLight.z)+vec3(.94,.84,.60)*spill);
          if(m<-.5 && h<1.34 && h>1.22)color+=base*vec3(.31,.28,.23);
          if(lockerLight.x>1. && vents>0.){
            vec2 uv=vec2(u,h-1.468);
            float mist=texture2D(tex,(vec2(1.015,3.015)+fract(uv*5.5)*.96)/4.).g;
            float cover=1.-smoothstep(.035,.143,length(uv*vec2(.76,1.26))+.052*(mist-.5));
            color+=vec3(.16,.22,.24)*(lockerLight.x-1.)*cover*mist;
          }
        }
        if(m>2.5 && m<3.5 && world.z>.91){
          vec2 uv=vec2(u+.07*world.z,h);
          vec3 fleck=texture2D(tex,(vec2(1.018,3.018)+fract(uv*3.7)*.964)/4.).rgb;
          float rust=smoothstep(.62,.81,fleck.g*.58+fleck.b*.42);
          color*=.78+.42*fleck.r;
          color=mix(color,color*vec3(1.45,.72,.39),rust*.81);
        }
      }
      // Slightly cool the ceiling, keep the room perimeter in penumbra.
      if(h>=0. && h<3.26 && world.z>0. && world.z<7.19){
        float edge=clamp(min(world.z,7.2-world.z)*1.35,0.,1.);
        float ceiling=smoothstep(2.71,3.21,h);
        color*=mix(1.,.69+.21*edge,ceiling);
        if(h>.035 && h<1.4)
          color*=.69+.31*smoothstep(.035,.98,h);
      }
      // Differentiate polished timber, painted metal and glass under a moving torch.
      bool metal=abs(m-3.)<.25||abs(m+3.)<.25;
      bool wood=abs(m-2.)<.25||abs(m+2.)<.25||abs(m+5.)<.25;
      bool glass=abs(m-6.)<.25;
      if((metal||wood||glass)&&dist2<72.){
        vec3 reflected=reflect(toSurface,n);
        float rim=1.-clamp(abs(dot(toSurface,n)),0.,1.);
        float gloss=glass?93.:metal?34.:19.;
        float strength=glass?.53:metal?.28:.124;
        vec3 beamDir=normalize(-ray+vec3(-direction.z*.19,-.205,direction.x*.19));
        float spec=pow(max(0.,dot(reflected,beamDir)),gloss)*lamp*cone;
        vec3 toward=fixture.xyz-world;
        float bulb=pow(max(0.,dot(reflected,toward*inversesqrt(max(.01,dot(toward,toward))))),gloss);
        float edge=rim*rim*rim*(glass?.77:.36);
        float falloff=(1.-smoothstep(25.,72.,dist2))/(1.+dist2*.095);
        // The same narrow, split window reflection follows a cylindrical
        // surface around the room, even when the torch is behind the eye.
        float vertical=smoothstep(-.29,-.04,reflected.y)*(1.-smoothstep(.61,.85,reflected.y));
        float strip=abs(reflected.x-.38);
        float pane=(1.-smoothstep(.052,.175,strip))*(.53+.47*smoothstep(.005,.042,strip))*vertical;
        float sky=max(reflected.y,0.)*.18+pane*(glass?.63:.25);
        float light=.27+.73*fixture.w+.57*lamp*cone;
        color*=1.-falloff*(glass?.29:metal?.15:.08)*(1.-max(0.,n.y));
        color+=strength*falloff*(vec3(1.,.94,.83)*spec+vec3(.87,.99,.94)*fixture.w*bulb+
               vec3(.70,.89,1.)*(edge+sky)*light);
      }
      // Static contact shadows share a single lookup across both stories.
      if(n.y>.96 && abs(h)<.019 && world.z<=17.25){
        vec2 floorUV=vec2(world.x/56.,(world.z+storey*18.)/36.);
        vec3 visibility=texture2D(contactMap,floorUV).rgb;
        float ao=visibility.r;
        // The moving cast was deliberately excluded from the baked floor.
        // Keep the enamel plinth grounded as it turns and advances.
        if(storey>.5 && castCentre.x>0.){
          vec2 d=world.xz-castCentre;
          vec2 local=mat2(castAxes.x,castAxes.y,-castAxes.y,castAxes.x)*d;
          vec2 edge=max(vec2(0.),abs(local)-vec2(.302,.248));
          float gap=dot(edge,edge);
          ao*=.34+.39*smoothstep(0.,.012,gap)+.27*smoothstep(0.,.175,gap);
          vec2 lampDelta=fixture.xz-castCentre;
          vec2 soft=d+lampDelta*.13;
          ao*=1.-.29*fixture.w*(1.-smoothstep(.01,.34,dot(soft,soft)));
        }
        float windowLight=blue*step(0.,world.z);
        float castShade=mix(1.,visibility.g,fixture.w*.72)*mix(1.,visibility.b,.64*windowLight);
        color*=mix(castShade,1.,.83*lamp*cone);
        vec3 bounced=reflect(toSurface,n);
        vec3 toBulb=normalize(fixture.xyz-world);
        float sheen=pow(max(0.,dot(bounced,toBulb)),37.)*fixture.w*visibility.g;
        if(world.z>0. && world.z<7.2){
          float window=pow(max(0.,-bounced.z),4.)*visibility.b;
          float lip=abs(fract((world.x+world.z*bounced.x)*.61)-.5);
          float glint=(1.-smoothstep(.28,.49,lip))*window;
          color+=vec3(.108,.164,.201)*glint*(.28+.68*fixture.w);
        }
        float sky=pow(max(0.,bounced.z),6.)*smoothstep(7.2,10.6,world.z);
        vec3 stains=texture2D(tex,(vec2(1.018,3.018)+fract(world.xz*.207)*.964)/4.).rgb;
        float speckle=stains.x*.78+stains.y*.22;
        float pool=smoothstep(.615,.68,speckle);
        bool wet=storey<.5 && world.x<11.3 && world.z<7.2;
        if(wet){
          vec2 delta=vec2((world.x-.82)*.79,min(abs(world.z-3.),abs(world.z-4.52)));
          pool=max(pool,smoothstep(.45,.52,.81-dot(delta,delta)+speckle-.49));
          sky+=pool*.39*pow(max(0.,-bounced.z),4.);
        }
        float grime=smoothstep(.36,.8,speckle);
        color*=1.06-.16*grime-(wet?.19:.05)*pool;
        color=(color+vec3(.20,.23,.215)*(sheen*(.49+pool)+.34*sky+.17*pool*fixture.w*lamp*cone))*ao;
      }else if(abs(n.y)<.12 && h>0. && h<3.23 && m>-.5 && m<11.5){
        bool stall=storey<.5 && world.z<2.77 && world.x>3.72 && world.x<9.26 && h<2.15;
        bool bank=world.z>7.29 && world.z<8.3 && world.x>14.29 && world.x<17.55 && h<1.95;
        if(abs(m)<.5 || abs(m-4.)<.5 || abs(m-11.)<.5 || stall || bank || wood){
          float across=abs(n.x)>.6?world.z:world.x;
          vec2 uv=vec2(across*1.39,h)*(wood?.56:.287);
          vec3 p=texture2D(tex,(vec2(1.018,3.018)+fract(uv)*.964)/4.).rgb;
          float runoff=.58*p.b+.32*p.r+.10*p.g;
          float top=1.-smoothstep(2.39,3.14,h);
          float aged=smoothstep(.53,.72,runoff+.14*(1.-top));
          color*=(.83+.085*top+.14*smoothstep(.0,.53,h))*(1.-.205*aged+.17*(p.g-.5));
          if(stall||bank){
            float edges=1.-smoothstep(.02,.38,min(abs(h-.22),abs(h-2.1)));
            float rust=smoothstep(.737,.851,.48*p.g+.52*p.b+.119*edges);
            color=mix(color,vec3(.29,.187,.096)*illumination,rust*.70);
          }
        }
      }
      if(world.y<2.15 && abs(world.x-8.26)<.69 && abs(world.z-2.76)<.46){
        // Grazing light from frosted glass. The enamel and the worn brass
        // catch it even with the switch off, so the reply works without audio.
        if(h>.20 && world.z>2.57 && world.z<2.94 && n.z>-.2){
          vec2 q=figurePoint.xy;
          float edge=.58+.42*max(0.,dot(n,vec3(-.51,.81,.29)));
          float spill=1.-smoothstep(.0,.94,distance(world.xy,vec2(8.26,1.39)));
          color+=base*vec3(.173,.235,.281)*edge*(.44+.56*spill);
          if(m>2.5 && m<3.5)color+=base*vec3(.162,.166,.15)*edge;
          vec2 plate=q-vec2(0.,1.37);
          if(abs(plate.x)<.20 && abs(plate.y)<.24){
            vec2 rim=abs(plate-vec2(.003,-.027))-vec2(.089,.130);
            float edgeDist=length(max(rim,vec2(0.)))-.024;
            if(figurePoint.z<.032)color*=.36+.64*smoothstep(-.003,.019,edgeDist);
            // The ring's shadow shortens and leaves the striker when it swings.
            if(figurePoint.z>.031 && figurePoint.z<.048 && plate.y<.019){
              vec2 stroke=vec2(plate.x-.009-.014*bailTurn.y,
                (plate.y+.013+.029*bailTurn.y)/max(.29,bailTurn.x)+.071);
              float shade=1.-smoothstep(.006,.022+.019*bailTurn.y,abs(length(stroke)-.061));
              color*=1.-shade*(.67-.32*bailTurn.y);
            }
            if(m>2.5 && m<3.5){
              vec2 patinaUV=fract(plate*vec2(4.3,1.87));
              float oxide=texture2D(tex,(vec2(1.014,3.014)+.97*patinaUV)/4.).g;
              color*=.44+.31*oxide;
              color=mix(color,color*vec3(.38,.79,.76),.74*smoothstep(.58,.83,oxide));
            }
          }
          if(q.y<.02 && abs(q.x)<.04 && h>1.18){
            float rim=max(0.,dot(n,vec3(-.44,.77,.46)));
            float glint=pow(max(0.,dot(n,vec3(-.36,.67,.65))),14.);
            color=color*(.41+.54*rim)+vec3(.39,.28,.134)*(.27+.73*lamp*cone)*glint;
          }
          // Wet impressions are part of the moving door surface. Only the
          // person making the rhythm can break it, but both players see it.
          bool left=q.x<0.;
          float wet=left?stallInk.x:stallInk.y;
          if(wet+stallInk.z>.001 && q.y>.68 && q.y<1.92){
            float scare=stallInk.z;
            vec2 centre=left?vec2(-.248,1.435):vec2(.251,1.258);
            centre.y-=.058*(1.-wet);
            if(scare>.001){
              centre=vec2(-.333,1.162+.258*scare);
              wet=scare;
            }
            vec2 d=q-centre;
            mat2 twist=left?mat2(.958,-.285,.285,.958):mat2(-.97,-.24,-.24,.97);
            vec2 uv=vec2(.50)+(twist*d)*vec2(1.,-1.)/(scare>.001?.46:.294);
            if(min(uv.x,uv.y)>0. && max(uv.x,uv.y)<1.){
              float stain=texture2D(mirrorInk,(vec2(853.5,343.5)+uv*167.)/vec2(1024.,512.)).a;
              vec3 cold=vec3(.49,.65,.65)*(.41+.18*uv.y);
              vec3 smear=scare>.001?vec3(.37,.112,.057):cold;
              color=mix(color,smear*(1.-.68*lamp*cone),min(1.,1.36*stain*wet));
            }
          }
          // Each strike lights one cut. Catch a little of its light in the
          // other grooves so the rhythm can still be read with the torch off.
          if(stallInk.w>.5 && abs(q.x)<.045 && abs(q.y-1.309)<.045){
            float x=q.x-.20*(q.y-1.309);
            float i=clamp(floor(x/.016+1.5),0.,2.);
            float dx=abs(x-(i-1.)*.016),dy=abs(q.y-1.309);
            float line=(1.-smoothstep(.0015,.005,dx))*(1.-smoothstep(.015,.022,dy));
            float lit=step(i+.5,stallInk.w);
            color+=mix(vec3(.27,.24,.17),vec3(.97,.72,.33),lit)*line;
            float glow=1.-smoothstep(.002,.024,length(vec2(dx,max(0.,dy-.012))));
            color+=vec3(.18,.094,.021)*glow*lit;
          }
        }else if(h<.08 && keyGlint>.0 && world.z>2.47){
          vec2 v=(world.xz-vec2(8.26,2.95))*vec2(2.9,2.35);
          float pool=1.-smoothstep(.1,1.,length(v));
          color+=keyGlint*vec3(.24,.209,.143)*(base+.04)*pool;
          if(h>.001)color+=keyGlint*base*vec3(.85,.74,.55);
        }
      }
      // The pencil casts a sharper shadow at the tip. Its shaft softens
      // and drifts across the paper as an unseen hand raises the ferrule.
      if(study.z< -1.1 && world.y>.83 && world.y<.873){
        vec2 axis=registerCast.zw;
        vec2 rel=world.xz-registerCast.xy;
        float t=clamp(dot(rel,axis)/dot(axis,axis),0.,1.);
        float gap=study.x+study.y*t+.872-world.y;
        float penumbra=.0058+gap*.19;
        float shade=1.-smoothstep(.001,penumbra,length(rel-axis*t));
        color*=1.-.61*shade/(1.+gap*28.);
      }
      // A little cold light between the ridge, treeline and school wall.
      // Fade to the same horizon on both storeys, independently of room power.
      if(spareTorch< -1.5){
        // The hand has its own moving origin at the wrist. Match it to the
        // window light on the face even when the classroom lamps are off.
        vec3 q=figurePoint.xyz;
        float value=dot(color,vec3(.24,.65,.11));
        float skin=smoothstep(-.078,-.067,q.y);
        float crease=abs(q.y-.012+q.x*.17+q.x*q.x*5.);
        float palm=1.-.22*(1.-smoothstep(.0003,.0027,crease));
        float rib=.90+.07*sin(2180.*q.x+179.*q.y);
        float shade=.37+.63*smoothstep(-.46,-.084,q.y);
        vec3 wool=vec3(.47,.614,.676)*rib*shade;
        color=mix(wool,vec3(.368,.436,.502)*palm,skin)*(.062+min(1.14,value));
      }
      vec3 shaded=toneAndFog(color);
      if(departure.z!=0.){
        float haze=smoothstep(18.2,46.,world.z);
        shaded=mix(shaded,vec3(.176,.264,.308),haze*(.55+.31*exp(-abs(world.y)*.29)));
        shaded+=gateGlow(toSurface,sqrt(dist2));
      }
      if(world.z<-.5){
        float mist=smoothstep(.5,44.,-world.z);
        shaded=mix(shaded,vec3(.094,.162,.227),.69*mist);
      }
      gl_FragColor=vec4(shaded,1.);
    }`;
  function shader(type,source) {
    const s=gl.createShader(type); gl.shaderSource(s,source); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vert)); gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniforms={};
  uniforms.studentLife=gl.getUniformLocation(program,'studentLife');
  uniforms.pendulumTurn=gl.getUniformLocation(program,'pendulumTurn');
  for(const name of ['wristTilt','partnerPos','partnerAim','castCentre','castAxes','castPose'])uniforms[name]=gl.getUniformLocation(program,name);
  uniforms.study=gl.getUniformLocation(program,'study');
  uniforms.keyRoll=gl.getUniformLocation(program,'keyRoll');
  uniforms.sealSlip=gl.getUniformLocation(program,'sealSlip');
  uniforms.departure=gl.getUniformLocation(program,'departure');
  uniforms.registerCast=gl.getUniformLocation(program,'registerCast');
  uniforms.traceTime=gl.getUniformLocation(program,'traceTime');
  uniforms.lockerLight=gl.getUniformLocation(program,'lockerLight');
  uniforms.stallInk=gl.getUniformLocation(program,'stallInk');
  uniforms.bailTurn=gl.getUniformLocation(program,'bailTurn');
  uniforms.keyAction=gl.getUniformLocation(program,'keyAction');
  uniforms.keyGlint=gl.getUniformLocation(program,'keyGlint');
  uniforms.mirrorTouch=gl.getUniformLocation(program,'mirrorTouch');
  uniforms.portrait=gl.getUniformLocation(program,'portrait');
  uniforms.reflectedLens=gl.getUniformLocation(program,'reflectedLens');
  uniforms.glassBeat=gl.getUniformLocation(program,'glassBeat');
  uniforms.drape=gl.getUniformLocation(program,'drape');
  uniforms.rollInk=gl.getUniformLocation(program,'rollInk');
  uniforms.dutyGlass=gl.getUniformLocation(program,'dutyGlass');
  uniforms.spareTorch=gl.getUniformLocation(program,'spareTorch');
  uniforms.ventPose=gl.getUniformLocation(program,'ventPose');
  for(const key of ['eye','offset','basis','scale','spin','tex','labels','lamp','direction','power[0]','basinShape','washMotion','stallPlanes[0]','mirrorInk','mirrorState','attendance','pianistPose','pianistLook','eyeCentres[0]']) uniforms[key]=gl.getUniformLocation(program,key);
  if(SCHOOL_PROPS.eyeCentres?.length===6)gl.uniform3fv(uniforms['eyeCentres[0]'],SCHOOL_PROPS.eyeCentres);
  const attributes=['pos','norm','col','uv','surface'].map(name=>gl.getAttribLocation(program,name));
  const placementAttrs=batches?['placement','finishAndHeight'].map(name=>gl.getAttribLocation(program,name)):[];
  attributes.forEach(index=>gl.enableVertexAttribArray(index));
  function artboard(w,h){const c=document.createElement('canvas'); c.width=w;c.height=h;return c;}
  function upload(canvas,unit,mips) {
    gl.activeTexture(gl.TEXTURE0+unit);
    const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(mips) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  let seed=24937;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const atlas=artboard(512,512), ctx=atlas.getContext('2d');
  const PLASTER=0,TILE=1,WOOD=2,STEEL=3,PAINT=4,CEILING=5,GLASS=6,PAPER=7,CHALK=8,FABRIC=9,PLAIN=10;
  const GLAZED_TILE=11,OCTAGON_TILE=16,BOARDS=30;
  for(let m=0;m<16;m++){
    const c=artboard(128,128), k=c.getContext('2d');
    k.fillStyle=['#cbd1c9','#c4c7bd','#c4b6a2','#c5cac6','#c8c9bf','#b4bdb5','#c5dfdf','#e1dece','#c9d1bf','#c6c3b7'][m]||'#ecece7';
    k.fillRect(0,0,128,128);
    for(let i=0;i<(m===TILE?1650:800);i++){
      k.fillStyle=rnd()>.47?'rgba(255,255,250,.21)':'rgba(27,32,30,.15)';
      const s=m===TILE?1+rnd()*2:1;
      k.fillRect(rnd()*128,rnd()*128,s,s);
    }
    if(m===TILE||m===CEILING){
      k.fillStyle='rgba(24,31,26,.36)';
      const grout=m===TILE?3:2;
      k.fillRect(0,0,grout,128);k.fillRect(0,0,128,grout);
      if(m===CEILING){k.fillStyle='rgba(48,52,45,.28)';for(let x=4;x<128;x+=8)for(let y=4;y<128;y+=8)k.fillRect(x,y,1,2);}
    }
    if(m===WOOD||m===GLASS||m===PAINT||m===PLASTER){
      const lines=m===WOOD?80:m===GLASS?48:15;
      for(let i=0;i<lines;i++){
        k.fillStyle=m===GLASS?'rgba(242,250,246,.14)':'rgba(36,34,25,.055)';
        const h=7+rnd()*120;k.fillRect(rnd()*128,rnd()*128,1+rnd()*3,h);
      }
    }
    if(m===PLASTER||m===PAINT){
      for(let i=0;i<17;i++){
        const x=128*rnd(),y=128*rnd(),len=3+rnd()*19;
        k.fillStyle='rgba(61,46,32,.081)';k.fillRect(x,y,1+rnd()*3,len);
        for(let j=0;j<9;j++){
          k.fillStyle=j%3?'rgba(33,30,18,.18)':'rgba(239,226,194,.47)';
          k.fillRect(x+5*rnd()-1,y+len*rnd(),.52+rnd(),.51+rnd()*2.2);
        }
      }
    }
    if(m===CHALK){
      // Broad, overlapping passes of a felt eraser under the fine chalk dust.
      for(let j=0;j<8;j++){
        const x=15+(j*71)%90,y=16+(j*29)%88;
        for(let i=-8;i<=8;i++){
          k.lineWidth=1.5;k.strokeStyle='rgba(249,244,216,'+(.021+.021*Math.cos(i*.2))+')';
          k.beginPath();k.moveTo(x-27,y+i+7);k.quadraticCurveTo(x-6,y+i-9,x+24,y+i-4);k.stroke();
        }
      }
      k.lineWidth=2.8;k.strokeStyle='rgba(230,230,202,.065)';
      for(let i=0;i<43;i++){
        const x=rnd()*128,y=rnd()*128;
        k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+17,y+4,x+32,y-1);k.stroke();
      }
    }
    ctx.drawImage(c,(m%4)*128,Math.floor(m/4)*128);
  }
  // The Seoryeong washroom used glazed square wall tiles and octagonal floor
  // mosaics. Bake their bevels, grout and worn glaze into existing atlas slots.
  function washroomTiles(cell,octagons){
    const c=artboard(128,128),k=c.getContext('2d');
    let state=octagons?5939:7831;
    function noise(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
    k.fillStyle=octagons?'#70766d':'#aaaca3';k.fillRect(0,0,128,128);
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
      const x=col*32+1,y=row*32+1,size=30,cut=octagons?5:0;
      const shade=Math.round(228+noise()*18);
      k.fillStyle='rgb('+shade+','+shade+','+(shade-4)+')';
      k.beginPath();k.moveTo(x+cut,y);k.lineTo(x+size-cut,y);k.lineTo(x+size,y+cut);
      k.lineTo(x+size,y+size-cut);k.lineTo(x+size-cut,y+size);k.lineTo(x+cut,y+size);
      k.lineTo(x,y+size-cut);k.lineTo(x,y+cut);k.closePath();k.fill();
      k.fillStyle='#ffffef70';k.fillRect(x+cut+1,y,size-2*cut-2,1);
      k.fillStyle='#29342639';k.fillRect(x+cut,y+size-1,size-2*cut,1);
      for(let fleck=0;fleck<14;fleck++){
        k.fillStyle=fleck%2?'#fffffa24':'#343b3020';
        k.fillRect(x+4+noise()*21,y+4+noise()*21,1+noise()*1.5,1);
      }
      if(noise()<.14){
        k.strokeStyle='#66645260';k.lineWidth=.55;k.beginPath();k.moveTo(x+3,y+2);
        k.lineTo(x+6,y+7);k.lineTo(x+5,y+10);k.lineTo(x+9,y+15);k.stroke();
      }
    }
    ctx.drawImage(c,(cell%4)*128,Math.floor(cell/4)*128);
  }
  washroomTiles(GLAZED_TILE,false);washroomTiles(14,true);
  // Waxed school flooring. Offset the boards, but keep the end joints
  // periodic at the atlas boundary. Grain follows the long side.
  for(let row=0;row<8;row++){
    const y=384+row*16, joint=384+Math.floor(9+rnd()*107);
    ctx.fillStyle=['#d4c6af','#cdbda7','#c7b394','#b4a389','#d1baa0'][Math.floor(rnd()*5)];
    ctx.fillRect(384,y,128,16);
    for(let i=0;i<68;i++){
      const x=384+rnd()*128;
      ctx.fillStyle=i%2?'rgba(49,30,17,.09)':'rgba(255,246,205,.11)';
      ctx.fillRect(x,y+1+rnd()*14,Math.min(512-x,rnd()*47),.65);
    }
    ctx.fillStyle='rgba(55,39,32,.58)';
    ctx.fillRect(384,y,128,1);ctx.fillRect(joint,y,1,16);
    for(const x of [joint-3,joint+3])for(const a of [3,12])ctx.fillRect(x,y+a,1.2,1.2);
    ctx.fillStyle='rgba(255,244,220,.32)';ctx.fillRect(384,y+1,128,.8);
  }
  // Store seamless fBm in the unused paint slot behind the procedural mirror.
  // One lookup supplies broad damp, mineral crust and vertical runoff.
  function weatherMap(){
    if(!ctx.createImageData)return;
    const pixels=ctx.createImageData(128,128);
    if(!pixels?.data)return;
    const field=new Float32Array(128*128);
    let state=97291;
    for(let n=4;n<=128;n*=2){
      const grid=Float32Array.from({length:n*n},()=>((state=Math.imul(48271,state)>>>0)/4294967296)-.5);
      const at=(x,y)=>grid[(y%n)*n+x%n],fade=t=>t*t*(3-2*t);
      for(let y=0;y<128;y++)for(let x=0;x<128;x++){
        const u=x*n/128,v=y*n/128,i=u|0,j=v|0,f=fade(u-i),g=fade(v-j);
        field[y*128+x]+=Math.pow(4/n,.63)*((1-g)*((1-f)*at(i,j)+f*at(i+1,j))+g*((1-f)*at(i,j+1)+f*at(i+1,j+1)));
      }
    }
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
      const i=y*128+x,p=4*i;
      pixels.data[p]=126+field[i]*147;
      pixels.data[p+1]=125+field[i]*76+field[(x*397+y*83)%16384]*139;
      pixels.data[p+2]=126+field[(y>>2)*128+x]*177;
      pixels.data[p+3]=255;
    }
    ctx.putImageData(pixels,128,384);
  }
  weatherMap();
  upload(atlas,0,true);gl.uniform1i(uniforms.tex,0);gl.uniform1i(uniforms.labels,1);

  function bakeContacts(){
    const c=artboard(2048,1024),k=c.getContext('2d');
    k.fillStyle='#fff';k.fillRect(0,0,c.width,c.height);k.scale(c.width/56,c.height/36);
    k.globalCompositeOperation='multiply';
    // Red stores contact, green the local fluorescent shadow and blue the
    // window shadow. The three passes composite once at scene construction.
    function project(plan,room){
      const lights=plan.lights.filter(l=>l.room===room.id);
      if(!lights.length || (room.z1!==0 && room.id!=='entrance'))return;
      k.save();k.beginPath();k.rect(room.x1,room.z1,room.x2-room.x1,room.z2-room.z1);k.clip();
      for(const p of plan.props){
        if(!p.solid||p.room!==room.id||p.y||p.type==='stallDoor'||p.type==='mannequin')continue;
        const chair=p.type==='chair',bench=p.type==='bench',low=chair||bench||p.type==='medStool';
        const table=p.type==='desk'||p.type==='labtable'||p.type==='broadcast'||p.type==='dutyDesk'||p.type==='stack';
        const height=bench?.53:low?.462:table?.82:p.type==='bed'?.68:p.type==='fallen'?.33:1.32;
        const bulb=lights.reduce((a,b)=>Math.abs(b.x-p.x)<Math.abs(a.x-p.x)?b:a);
        const w=p.w*.5,d=p.d*.5,cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
        function quad(points){
          k.beginPath();
          for(let j=0;j<points.length;j++){if(j)k.lineTo(...points[j]);else k.moveTo(...points[j]);}
          k.closePath();k.fill();
        }
        for(let type=0;type<2;type++){
          if(type&&p.z>4.6)continue;
          // Four offset projections soften the ends of shadows away from contact.
          k.fillStyle=type?'rgba(255,255,0,.165)':'rgba(255,0,255,.142)';
          for(let i=0;i<4;i++){
            const du=(i-1.5)*.236,dv=i%2?.12:-.12;
            function point(u,v,y){
              const x=p.x+cs*u+sn*v,z=p.z+cs*v-sn*u;
              if(type)return [x+(.42+du*.6)*y,z+(1.22+dv)*y];
              const scale=y/(3.09-y);
              return [x+(x-bulb.x+du)*scale,z+(z-bulb.z+dv)*scale];
            }
            quad([point(-w,-d,height),point(w,-d,height),point(w,d,height),point(-w,d,height)]);
            if(table||low){
              k.strokeStyle=k.fillStyle;k.lineWidth=.035;
              for(const s of [-1,1])for(const r of [-1,1]){
                const u=s*w*(bench?.76:chair?.75:.84),v=r*d*(bench?.81:chair?.79:.838);
                k.beginPath();k.moveTo(...point(u,v,0));k.lineTo(...point(u,v,height));k.stroke();
              }
            }else{
              for(const s of [-1,1]){
                quad([point(-w,s*d,0),point(w,s*d,0),point(w,s*d,height),point(-w,s*d,height)]);
                quad([point(s*w,-d,0),point(s*w,d,0),point(s*w,d,height),point(s*w,-d,height)]);
              }
            }
          }
        }
      }
      k.restore();
    }
    // Nested penumbras are baked at load time. Only stationary objects cast one.
    function shade(x,z,w,d,blur,opacity){
      k.fillStyle='rgba(0,255,255,'+opacity+')';
      for(let i=0;i<7;i++){
        const a=(i/6)**2*blur;
        k.fillRect(x-w/2-a,z-d/2-a,w+2*a,d+2*a);
      }
    }
    for(const floor of [1,2]){
      const plan=WORLD.floors[floor];
      k.save();k.translate(0,18*(floor-1));
      for(const r of plan.rooms)project(plan,r);
      for(const s of plan.walls){
        shade((s.x1+s.x2)/2,(s.z1+s.z2)/2,Math.abs(s.x2-s.x1)+.16,Math.abs(s.z2-s.z1)+.16,.43,.127);
      }
      for(const p of plan.props){
        if(!p.solid || p.y || ['mannequin','stallDoor','toilet','washbasin','washDrain'].includes(p.type))continue;
        const {w,d}=p;
        k.save();k.translate(p.x,p.z);k.rotate(-p.yaw);
        const raised=['desk','dutyDesk','medStool','stack','fallen','skeleton','labtable','chair','bed','broadcast','pianoBench','piano','easel','bench'].includes(p.type);
        shade(0,0,w*.86,d*.84,raised?.41:.25,p.type==='bench'?.075:raised?.049:.169);
        if(raised && p.type!=='easel' && p.type!=='piano'){
          const [a,b]=p.type==='bed'?[.468,.488]:p.type==='chair'?[.378,.4]:p.type==='bench'?[.38,.405]:p.pupil?[.42,.42]:[.42,.39];
          for(const i of [-1,1])for(const j of [-1,1])shade(i*w*a,j*d*b,.064,.062,p.type==='bench'?.075:.104,.208);
        }
        k.restore();
      }
      k.restore();
    }
    // The last upstairs floor sample ends at row 824. Store the three marks
    // below that, leaving a mip gutter and no extra WebGL sampler.
    if(typeof drawPaneHint==='function')paneSymbols.forEach((spot,i)=>{
      k.save();k.setTransform(.75,0,0,.75,1000+i*200,860);
      k.globalCompositeOperation='source-over';drawPaneHint(k,spot);k.restore();
    });
    // Two halves of the attendance card flank the window prints. Preserve
    // adjoining scanlines as mip gutters so the middle of row 13 has no seam.
    if(typeof drawRegisterPage==='function'){
      const card=artboard(432,288);
      drawRegisterPage(card.getContext('2d'));
      k.save();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';
      for(const area of registerTiles(WORLD)){
        const {x,y,letter}=area;
        if(letter){
          k.save();k.translate(x,y);drawRegisterMark(k,letter);k.restore();
        }else{
          const start=area.row?136:0;
          k.drawImage(card,0,start,432,152,x,y+start-area.row,432,152);
        }
      }
      k.restore();
    }
    if(typeof drawKeyWarning==='function'){
      const {x,y,w,h}=keyWarningTile;
      k.save();k.setTransform(1,0,0,1,x,y);k.globalCompositeOperation='source-over';
      k.beginPath();k.rect(0,0,w,h);k.clip();drawKeyWarning(k);k.restore();
    }
    upload(c,3,true);gl.uniform1i(gl.getUniformLocation(program,'contactMap'),3);
  }
  bakeContacts();
  const labelCanvas=artboard(2048,2048), lc=labelCanvas.getContext('2d'), labelIndex=new Map();
  function sealRect(code){
    return [1280+(code%3)*256,Math.floor(code/3)*236];
  }
  // Six possible reverse prints use the top-right end of the school sign
  // sheet. Their order is independent of the private musical notes.
  if(typeof drawSealBack==='function')WORLD.lid.orders.forEach((order,code)=>{
    const [x,y]=sealRect(code);
    lc.save();lc.translate(x,y);lc.scale(.75,.5);drawSealBack(lc,order);lc.restore();
  });
  // Last column of the lower four label rows, before the six seal backs.
  const slipX=1067,slipY=242;
  lc.save();lc.translate(slipX,slipY);drawMusicDoorSlip(lc);lc.restore();
  lc.save();lc.translate(854,302);drawShroudLabel(lc);lc.restore();
  function signTexture(text,type='room'){
    if(type==='sealBack'){
      const [x,y]=sealRect(text);
      return [(x+2)/2048,(y+2)/2048,(x+250)/2048,(y+226)/2048];
    }
    if(type==='tornSeal')return printUV('seal');
    const key=type+text;if(labelIndex.has(key))return labelIndex.get(key);
    // The lower four rows leave two columns for the linen and music slip.
    const n=labelIndex.size,i=n<24?n:n+Math.floor((n-24)/4)*2;
    const x=(i%6)*256,y=Math.floor(i/6)*80;
    const sx=213/256;
    if(y>=640)throw Error('School sign rows overlap the prop atlas');
    lc.save();lc.scale(sx,.75);
    lc.textAlign='center';lc.textBaseline='middle';
    if(type==='room'||type==='direction'||type==='landing'||text==='비상구'){
      lc.translate(x,y);
      paintHallSign(lc,text,type);
    }else{
      const palette=type==='exit'?['#286153','#e3f2d8']:type==='red'?['#773933','#f2ddbe']:type==='paper'?['#cec5a6','#383f37']:['#c9c3ac','#252e29'];
      lc.fillStyle=palette[0];lc.fillRect(x,y,256,80);lc.strokeStyle=palette[1];lc.lineWidth=2;
      lc.strokeRect(x+5,y+5,246,70);lc.fillStyle=palette[1];
      lc.font='bold '+(text.length>9?24:text.length>6?29:38)+'px Malgun Gothic, sans-serif';
      lc.fillText(text,x+128,y+42,224);
      for(const side of [12,244]){lc.beginPath();lc.arc(x+side,y+40,2.2,0,Math.PI*2);lc.fill();}
    }
    if(type==='lockerInk'){
      lc.fillStyle='#d4c098';lc.fillRect(x,y,256,80);
      lc.save();lc.translate(x+128,y+40);lc.rotate(-.04);
      for(const v of [-25,-6,13,32]){
        lc.fillStyle='#73665066';lc.fillRect(-128,v,256,1.4);
      }
      for(let j=0;j<680;j++){
        lc.fillStyle=j%2?'#382d1526':'#eed2a633';
        lc.fillRect(j*83.72%256-128,j*j*4.79%78-39,1+j%5,.6+j%2);
      }
      lc.lineJoin=lc.lineCap='round';
      const ink=(color,w,...pts)=>{
        lc.strokeStyle=color;lc.lineWidth=w;lc.beginPath();lc.moveTo(pts[0],pts[1]);
        for(let j=2;j<pts.length;j+=2)lc.lineTo(pts[j],pts[j+1]);
        lc.stroke();
      };
      const dark='#281d16',red='#82190b';
      ink(dark,6,-95,-6,-80,-18,-84,19);
      ink(dark,5,-66,-1,-47,-3);
      ink(dark,5,-29,-17,-33,19);
      ink(dark,5,-32,-17,-20,-19,-9,-17,-6,-11,-13,-5,-27,0,-12,0,-5,4,-8,12,-21,18,-34,19);
      ink(dark,6,32,-8,47,-18,41,19);
      ink(dark,6,65,-16,89,-18,71,0,85,1,89,10,80,18,66,20,61,18);
      const loop=[];
      for(let k=0;k<66;k++){
        const a=k*.19;
        loop.push(60+(48+.064*k)*Math.cos(a),-2+(26+.069*k)*Math.sin(a)-6*Math.cos(a));
      }
      ink(red,3,...loop,109,6,115,19);
      ink(red,2,103,21,105,34);
      lc.restore();
    }
    if(type==='scratched'){
      lc.fillStyle='#c3b291';lc.fillRect(x,y,256,80);
      lc.save();lc.translate(x+126,y+40);lc.rotate(-.028);
      lc.font='bold 32px Batang, serif';lc.fillStyle='#462017';lc.fillText(text,0,0,210);
      lc.strokeStyle='#743327';lc.lineWidth=1.4;
      lc.beginPath();lc.moveTo(-91,22);lc.lineTo(94,20);lc.stroke();
      lc.restore();
      for(let i=0;i<263;i++){
        lc.fillStyle=i%2?'#3e311421':'#fff8d13b';
        lc.fillRect(x+(i*47.23)%253,y+(i*i*16.2)%78,1+(i%3),1.5);
      }
    }
    if(type==='chalkMark'){
      lc.clearRect(x,y,256,80);
      lc.save();lc.translate(x+128,y+43);lc.scale(text.length===1?1.76:1,1);lc.rotate(-.035);
      lc.fillStyle='#d4d2b4';lc.font='bold 49px Batang, serif';lc.textAlign='center';
      lc.fillText(text,0,0,228);lc.restore();
    }
    lc.restore();
    const result=[(x*sx+1)/2048,(y*.75+1)/2048,(x*sx+212)/2048,(y*.75+59)/2048];labelIndex.set(key,result);return result;
  }
  const colorCache=new Map();
  function rgb(h){
    if(colorCache.has(h))return colorCache.get(h);
    const n=parseInt(h.slice(1),16), c=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];colorCache.set(h,c);return c;
  }
  const assetBuffers=new Map();
  function decodeBlock(encoded){
    if(ArrayBuffer.isView(encoded))return encoded;
    return new DataView(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
  }
  // Synchronous upload keeps offline play and the first manifestation identical.
  const faceUV=new Map(),hairUV=new Map();
  if(SCHOOL_PROPS.faceRGB){
    const uv=decodeBlock(SCHOOL_PROPS.faceUV);
    for(let i=0;i<uv.byteLength;i+=6)
      faceUV.set(uv.getUint16(i,true),[uv.getUint16(i+2,true)/65535,uv.getUint16(i+4,true)/65535]);
    function fabricMap(unit,name,height,block){
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      const data=decodeBlock(block);
      const pixels=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,256,height,0,gl.RGB,gl.UNSIGNED_BYTE,pixels);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program,name),unit);
    }
    fabricMap(4,'complexionTexture',256,SCHOOL_PROPS.faceRGB);
    fabricMap(5,'knitTexture',512,SCHOOL_PROPS.knitRGB);
    const flow=decodeBlock(SCHOOL_PROPS.hairUV);
    for(let i=0;i<flow.byteLength;i+=7){
      const card=flow.getUint8(i+6);
      hairUV.set(flow.getUint16(i,true),[(card?3.25:1.25)+flow.getUint16(i+2,true)/65535,flow.getUint16(i+4,true)/65535]);
    }
    // Four dense and four wispy bundles. Generate once, never in the draw loop.
    const hair=artboard(1024,512),brush=hair.getContext('2d');
    let state=68271;
    const sample=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
    for(let k=0;k<8;k++){
      const dense=k<4,center=k*128+64;
      const curve=sample()*19-9.5;
      for(let i=0;i<(dense?144:28);i++){
        const x=center+(sample()+sample()-1)*(dense?53:58);
        const shade=Math.round(23+sample()**2*205);
        const angle=curve+(sample()-.5)*13;
        const end=sample()<.28?514:236+sample()*274;
        brush.strokeStyle='rgb('+shade+','+shade+','+shade+')';
        brush.lineWidth=.64+sample()*(dense?1.75:1.19);
        brush.beginPath();brush.moveTo(center+.74*(x-center),-2);
        brush.bezierCurveTo(x+angle,128,x-angle*1.19,301,center+(x-center)*.85+(sample()-.5)*22,end);
        brush.stroke();
      }
    }
    upload(hair,6,true);gl.uniform1i(gl.getUniformLocation(program,'hairTexture'),6);
  }
  function assetBuffersFor(name){
    if(!assetBuffers.has(name)){
      const blocks=SCHOOL_PROPS.models[name].map(decodeBlock);
      const surface=SCHOOL_PROPS.propAttributes?.[name];
      if(surface)blocks.push(decodeBlock(surface));
      assetBuffers.set(name,blocks);
    }
    return assetBuffers.get(name);
  }
  // Preserve the sculpt's corner normals and AO with one indexed draw per figure.
  function figureMesh(name){
    const [position,triangles,joints]=assetBuffersFor(name);
    const shading=decodeBlock(SCHOOL_PROPS.figureAttributes[name]);
    const vertices=[],indices=new Uint16Array(triangles.byteLength/7*3);
    const known=new Map();
    // Interpolate the painted shadows under her eyes. The lip line and hair keep their own edges.
    const pigment=new Set(name==='pianist'?SCHOOL_PROPS.complexion:[]);
    const skin=pigment.size?new Float32Array(position.byteLength/6*4):null;
    if(skin){
      for(let i=0;i<triangles.byteLength;i+=7){
        const swatch=triangles.getUint8(i+6);
        if(joints.getUint8(i/7)!==2 || !pigment.has(swatch))continue;
        const color=rgb(SCHOOL_PROPS.palette[swatch][0]);
        for(let corner=0;corner<3;corner++){
          const row=triangles.getUint16(i+corner*2,true)*4;
          for(let axis=0;axis<3;axis++)skin[row+axis]+=color[axis];
          skin[row+3]++;
        }
      }
    }
    let next=0;
    for(let i=0;i<triangles.byteLength;i+=7){
      const swatch=triangles.getUint8(i+6),joint=joints?.getUint8(i/7)||0;
      const [hex,surface]=SCHOOL_PROPS.palette[swatch],color=rgb(hex);
      const painted=joint===2 && pigment.has(swatch);
      for(let corner=0;corner<3;corner++){
        const id=triangles.getUint16(i+2*corner,true),key=(id*257+(painted?256:swatch))*8+joint;
        if(!known.has(key)){
          const index=vertices.length/13;
          if(index>65535)throw new Error('Figure exceeds the WebGL vertex limit: '+name);
          known.set(key,index);
          const p=id*6,n=id*4;
          const strand=joint===2 && surface===24 && hairUV.get(id);
          const coords=strand||painted && faceUV.get(id);
          let ao=shading.getUint8(n+3)/255;
          const x=position.getInt16(p,true)*.0001,y=position.getInt16(p+2,true)*.0001,z=position.getInt16(p+4,true)*.0001;
          let nx=shading.getInt8(n)/127,ny=shading.getInt8(n+1)/127,nz=shading.getInt8(n+2)/127;
          // Blend the normals across the independently posed neck and shoulders.
          if(name==='pianist' && surface===23 && joint<2 && Math.abs(y-1.484)<.037){
            const dx=x-.004,dz=z-.036,r=Math.hypot(dx,dz);
            const blend=Math.min(1,1.56-Math.abs(y-1.484)*42)*Math.max(0,Math.min(1,(.091-r)*34));
            const slope=.44+Math.max(-.4,(1.484-y)*21);
            if(r>.001){
              const scale=blend/Math.hypot(dx,r*slope,dz);
              nx=nx*(1-blend)+dx*scale;
              ny=ny*(1-blend)+r*slope*scale;
              nz=nz*(1-blend)+dz*scale;
              ao+=(.76-ao)*blend;
            }
          }
          vertices.push(x,y,z,nx,ny,nz,
            painted?skin[n]/skin[n+3]:color[0],painted?skin[n+1]/skin[n+3]:color[1],painted?skin[n+2]/skin[n+3]:color[2],
            coords?coords[0]:ao,coords?coords[1]:0,strand?33+ao:coords?31+ao:surface,
            joint?(name==='mannequin'?-12:-4)-joint:0);
        }
        indices[next++]=known.get(key);
      }
    }
    const buffer=gl.createBuffer(),elements=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {buffer,elements,count:indices.length};
  }
  const printUV=makeSchoolPrints(lc,assetBuffersFor('plasterStudy'));
  const foyerSheet=artboard(2048,1024),foyerMarks=makeFoyerPrints(foyerSheet.getContext('2d'));
  const foyerTexture=upload(foyerSheet,7,true);
  // Lend the foyer sampler to the investigator only during their draw.
  // The plate is embedded in both builds. Upload a mip chain once so the
  // reflected eyes and fringe hold together even on a narrow mirror.
  const investigatorUV=new Map();
  let investigatorTexture,portraitPending=false;
  if(SCHOOL_PROPS.investigatorUV && SCHOOL_PROPS.investigatorJPEG && typeof Image!=='undefined'){
    portraitPending=true;
    const map=decodeBlock(SCHOOL_PROPS.investigatorUV);
    const parts=SCHOOL_PROPS.investigatorParts||[];
    let part=0;
    for(let i=0;i<map.byteLength;i+=6){
      const id=map.getUint16(i,true);
      while(part<parts.length && parts[part][1]<=id)part++;
      const layer=part<parts.length && parts[part][0]<=id?parts[part][2]:0;
      investigatorUV.set(id,[layer*2+map.getUint16(i+2,true)/65535,1-map.getUint16(i+4,true)/65535]);
    }
    const photo=new Image(),block=SCHOOL_PROPS.investigatorJPEG;
    const url=typeof block==='string'?null:URL.createObjectURL(new Blob([block],{type:'image/jpeg'}));
    photo.onload=()=>{
      if(url)URL.revokeObjectURL(url);
      const sheet=artboard(2048,1024);
      sheet.getContext('2d').drawImage(photo,0,0,2048,1024);
      investigatorTexture=upload(sheet,7,true);
      gl.bindTexture(gl.TEXTURE_2D,foyerTexture);
      portraitPending=false;
    };
    photo.onerror=()=>{if(url)URL.revokeObjectURL(url);portraitPending=false;};
    photo.src=url||'data:image/jpeg;base64,'+block;
  }
  let traceTexture,sealTexture,diagramTexture,diagramOrder;
  gl.uniform1i(gl.getUniformLocation(program,'foyerInk'),7);
  // Even without the uint extension a desk only needs one copy of each
  // vertex. Rebase large floors into small, locally indexed draws.
  const wideIndices=!!gl.getExtension('OES_element_index_uint');
  // The seam between two materials may split one Blender vertex. Resolve
  // those pairs once per model, not once per chair, bottle or locker.
  const layouts=new Map();
  function layoutFor(name,tri){
    const previous=layouts.get(name);
    if(previous)return previous;
    const ids=new Map(),sources=[],corners=new Uint32Array(tri.byteLength/7*3);
    for(let i=0,j=0;i<tri.byteLength;i+=7){
      const swatch=tri.getUint8(i+6);
      if(name==='deskGlobe' && SCHOOL_PROPS.palette[swatch][0]==='#729fa8'){
        corners[j]=0xffffffff;j+=3;continue;
      }
      for(let n=0;n<6;n+=2){
        const key=tri.getUint16(i+n,true)*256+swatch;
        let id=ids.get(key);
        if(id===undefined){id=sources.length;ids.set(key,id);sources.push(key);}
        corners[j++]=id;
      }
    }
    const result={sources:Uint32Array.from(sources),corners};
    layouts.set(name,result);return result;
  }
  function geometry(packed,indices,sections){
    const buffer=gl.createBuffer(),elements=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {buffer,elements,count:indices.length,sections,bytes:indices.BYTES_PER_ELEMENT};
  }
  function shortGeometry(vertices,total,indices,sections){
    const limit=65535,parts=[];
    const local=new Int32Array(total);
    const split=sections.length?sections:[{start:0,count:indices.length}];
    let packed,short,used=0,cursor=0,bounds;
    function begin(){
      local.fill(-1);used=0;
      packed=new Float32Array(limit*13);
      short=new Uint16Array(Math.min(indices.length-cursor,limit*6));bounds=[];
    }
    function end(){
      parts.push(geometry(packed.subarray(0,used*13),short.subarray(0,written),bounds));
      written=0;
    }
    let written=0;
    begin();
    for(const box of split){
      const stop=box.start+box.count;
      while(cursor<stop){
        if(used+3>limit || written+3>short.length){end();begin();}
        const start=written;
        // Flush only between triangles. A section cut in two keeps its
        // original bounds in each part, so both paths cull identically.
        while(cursor<stop && used+3<=limit && written+3<=short.length){
          for(let k=0;k<3;k++){
            const src=indices[cursor++];
            let dst=local[src];
            if(dst<0){
              dst=local[src]=used++;
              for(let n=0;n<13;n++)packed[dst*13+n]=vertices[src*13+n];
            }
            short[written++]=dst;
          }
        }
        if(sections.length)bounds.push({...box,start,count:written-start});
      }
    }
    if(written)end();
    return {parts};
  }
  const reusable=new Set(['pupilDesk','chair','schoolCurtain','heaterFin','wallFan']);
  const templates=new Map();
  function addPlacement(groups,name,scale,angle,dye,co,si,x,y,z,portal){
    const key=[name,...scale,angle].join('/');
    let model=templates.get(key);
    if(!model){
      const builder=meshBuilder(false,1,null,true);
      builder.asset(name,scale,[0,0,0],{'#a07349':'#ffffff'},angle);
      model=builder.finish();
      templates.set(key,model);
    }
    let group=groups.get(model);
    if(!group){group={model,boxes:[],rows:[]};groups.set(model,group);}
    group.rows.push(co,si,x,z,...rgb(dye||'#a07349'),y);
    // Keep per-object bounds. Rotating one shared local AABB gives a
    // conservative box, including overturned and stacked classroom sets.
    const b=model.sections[0],cx=(b.x1+b.x2)*.5,cz=(b.z1+b.z2)*.5;
    const dx=(b.x2-b.x1)*.5,dz=(b.z2-b.z1)*.5;
    const mx=x+co*cx+si*cz,mz=z-si*cx+co*cz;
    const rx=Math.abs(co)*dx+Math.abs(si)*dz,rz=Math.abs(si)*dx+Math.abs(co)*dz;
    const previous=group.boxes[group.boxes.length-1];
    // Adjacent fins belong to one radiator. Check a single conservative
    // bound for the bank while retaining all of its instance transforms.
    if(name==='heaterFin'&&previous&&mx>=previous.x1-.16&&mx<=previous.x2+.16&&
       mz>=previous.z1-.16&&mz<=previous.z2+.16&&previous.y1===y+b.y1){
      previous.x1=Math.min(previous.x1,mx-rx);previous.x2=Math.max(previous.x2,mx+rx);
      previous.z1=Math.min(previous.z1,mz-rz);previous.z2=Math.max(previous.z2,mz+rz);
      previous.count++;return;
    }
    group.boxes.push({x1:mx-rx,x2:mx+rx,y1:y+b.y1,y2:y+b.y2,z1:mz-rz,z2:mz+rz,portal,count:1,indoor:true});
  }
  function uploadPlacements(groups){
    if(!groups)return null;
    const list=[...groups.values()];
    const data=new Float32Array(list.reduce((n,g)=>n+g.rows.length,0));
    let base=0;
    for(const group of list){
      group.start=base;data.set(group.rows,base);base+=group.rows.length;group.rows=null;
    }
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    return {buffer,list};
  }
  function meshBuilder(sectioned=false,cellScale=1,groups=null,template=false){
    const cells=new Map(),data=[];
    let portal;
    function interior(openings){portal=openings;}
    let vertices=new Float32Array((sectioned?16384:128)*13),used=0;
    let originX=0,originZ=0,co=1,si=0;
    function set(x=0,z=0,yaw=0){originX=x;originZ=z;co=Math.cos(yaw);si=Math.sin(yaw);}
    function corner(p,normal,tint,mat,emit,uv,shade=1,wood=false){
      const nx=normal[0]*co+normal[2]*si,nz=-normal[0]*si+normal[2]*co,ny=normal[1];
      const px=p[0]*co+p[2]*si+originX,py=p[1],pz=-p[0]*si+p[2]*co+originZ;
      const horizontal=Math.abs(ny)>.7;
      const density=mat===BOARDS?.52:mat===TILE?2.06:mat===GLAZED_TILE?1/.79:mat===OCTAGON_TILE?1/.56:.75;
      const u=template?(wood?1:0):uv?uv[0]:(horizontal||Math.abs(nz)>Math.abs(nx)?px:pz)*density;
      const v=template?density:uv?uv[1]:(horizontal?pz:py)*density;
      const id=used++,i=id*13;
      if(i===vertices.length){
        const grown=new Float32Array(vertices.length*2);
        grown.set(vertices);vertices=grown;
      }
      vertices[i]=px;vertices[i+1]=py;vertices[i+2]=pz;
      vertices[i+3]=nx;vertices[i+4]=ny;vertices[i+5]=nz;
      vertices[i+6]=tint[0]*shade;vertices[i+7]=tint[1]*shade;vertices[i+8]=tint[2]*shade;
      vertices[i+9]=u;vertices[i+10]=v;vertices[i+11]=mat;vertices[i+12]=emit;
      return id;
    }
    function submit(a,b,c,d){
      let out=data;
      if(sectioned){
        const x=vertices[13*a]+vertices[13*c],z=vertices[13*a+2]+vertices[13*c+2];
        // Keep the entire door frame in draw order. The cabinets behind it
        // get a separate bound so the wall cannot keep them on screen.
        const inside=sectioned==='floor' && z>foyerCut*2 && x<foyer.x2*2 &&
          vertices[13*a+2]>foyerCut && vertices[13*b+2]>foyerCut &&
          vertices[13*c+2]>foyerCut && (d===undefined||vertices[13*d+2]>foyerCut);
        const id=portal&&!portal.stair?4096+portal.index*512+Math.floor(x/6)*16+Math.floor(z/2.5):
          Math.floor(x/(12*cellScale))*32+Math.floor(z/(7.2*cellScale))+(inside?.5:0);
        out=cells.get(id);
        if(!out){out=[];out.portal=portal;cells.set(id,out);}
      }
      out.push(a,b,c);
      if(d!==undefined)out.push(a,c,d);
    }
    function face(points,normal,color,mat=PLAIN,emit=0,customUV=null){
      const tint=rgb(color),smooth=Array.isArray(normal[0]),base=used;
      for(let i=0;i<points.length;i++)corner(points[i],smooth?normal[i]:normal,tint,mat,emit,customUV?.[i]);
      submit(base,base+1,base+2,points.length===4?base+3:undefined);
    }
    function asset(name,scale=[1,1,1],offset=[0,0,0],overrides=null,pitch=0,shaftDown=false){
      if(groups && reusable.has(name) && !shaftDown && (!overrides||Object.keys(overrides).every(k=>k==='#a07349'))){
        addPlacement(groups,name,scale,pitch,overrides?.['#a07349'],co,si,
          originX+co*offset[0]+si*offset[2],offset[1],originZ-si*offset[0]+co*offset[2],portal);
        return;
      }
      const sp=Math.sin(pitch),cp=Math.cos(pitch);
      const [pos,tri,detail]=assetBuffersFor(name);
      const {sources,corners}=layoutFor(name,tri),tints=[],base=used;
      function vertex(id,swatch){
        const [hex,mat]=SCHOOL_PROPS.palette[swatch];
        const tint=tints[swatch]??=rgb(overrides?.[hex]||hex);
        const i=6*id,j=4*id;
        const p=[pos.getInt16(i,true)*.0001*scale[0]+offset[0],pos.getInt16(i+2,true)*.0001*scale[1]+offset[1],
                 pos.getInt16(i+4,true)*.0001*scale[2]+offset[2]];
        // Split vertices keep discontinuities at rims. Nonuniformly sized
        // bottles and chairs require inverse scale on the shading normal.
        const ax=detail.getInt8(j)/scale[0],ay=detail.getInt8(j+1)/scale[1],az=detail.getInt8(j+2)/scale[2];
        const length=Math.hypot(ax,ay,az)||1,ao=detail.getUint8(j+3)/255;
        const normal=[ax/length,ay/length,az/length];
        if(pitch){
          const y=p[1]-offset[1],z=p[2]-offset[2];
          p[1]=offset[1]+y*cp+z*sp;p[2]=offset[2]+z*cp-y*sp;
          normal[1]=(ay*cp+az*sp)/length;normal[2]=(az*cp-ay*sp)/length;
        }
        if(shaftDown){
          // Rotate the horizontal classroom pin into its socket on the desk.
          const x=p[0]-offset[0];
          p[0]=offset[0]+p[1]-offset[1];p[1]=offset[1]-x;
          [normal[0],normal[1]]=[normal[1],-normal[0]];
        }
        const pilot=name==='fireCabinet' && mat===6;
        // Joint 6 is the nickel arm and the ribbed brass slider only. The
        // bearing, winding key and brass case trim must stay on the table.
        const arm=name==='pendulum' && (hex==='#b7bcaf' ||
          mat===STEEL && p[0]>-.044 && p[0]<.01 && p[1]-offset[1]>.215 && p[1]-offset[1]<.262 && p[2]>.05);
        const portraitUV=name==='rescuer' && investigatorTexture && investigatorUV.get(id);
        if(portraitUV){
          corner(p,normal,[1,1,1],-4.25,-19,portraitUV,.76+.24*ao);
          return;
        }
        const grip=name==='rescuer' && p[0]>.09 && p[1]>1.282 && p[1]<1.43 && p[2]>.125 &&
          (hex==='#39756b'||hex==='#1e2325'||hex==='#b5c2c0'||hex==='#272929');
        let joint=name==='mirrorFingers'?-96:grip?-11:arm?-10:pilot?.78:0;
        if(mat===FABRIC && name==='vigilLinen')joint=-17;
        if(mat===FABRIC && name==='foldedLinen')joint=-18;
        if(name==='yardLamp' && hex==='#eae2bf')joint=3;
        if(name==='grand'){
          if(hex==='#e6ddc5')joint=-20-Math.round(p[0]/WORLD.keybed.step+25.5);
          if(hex==='#2d2c2a')joint=-90;
        }
        if(name==='rescuer' && investigatorTexture && mat===FABRIC && !joint &&
           p[1]>.84 && hex!=='#c7b78d'){
          const fabric=hex==='#e1dcc8'||hex==='#dfd7bb'?-4.6:
            hex==='#482d29'||hex==='#916744'?-4.7:hex==='#592637'?-4.8:-4.5;
          corner(p,normal,tint,fabric,0,[p[0]+.52*p[2],p[1]-.29*p[2]],.22+.78*ao);
          return;
        }
        corner(p,normal,tint,mat,joint,null,.17+.83*ao,hex==='#a07349');
      }
      // Split the atlas seam per triangle and share the longitude at each pole.
      // The engraved brass ring and stand keep their ordinary Blender materials.
      function globeFace(i){
        const angle=23.5*Math.PI/180,cs=Math.cos(angle),sn=Math.sin(angle);
        const [l,t,r,b]=foyerMarks.get('atlas');
        const corners=[0,2,4].map(step=>{
          const j=6*tri.getUint16(i+step,true);
          const x=pos.getInt16(j,true)*.0001,y=pos.getInt16(j+2,true)*.0001-.264,z=pos.getInt16(j+4,true)*.0001;
          const h=x*cs-y*sn,up=x*sn+y*cs,ring=Math.hypot(h,z);
          return {p:[offset[0]+x,offset[1]+y+.264,offset[2]+z],n:[x/.145,y/.145,z/.145],
            u:ring<.001?null:Math.round((.5+Math.atan2(h,z)/(2*Math.PI))*32)%32/32,
            v:.5-Math.atan2(up,ring)/Math.PI};
        });
        if(corners.some(q=>q.u>.75))for(const q of corners)if(q.u===0)q.u=1;
        const pole=corners.find(q=>q.u===null);
        if(pole)pole.u=corners.reduce((u,q)=>u+q.u,0)/2;
        face(corners.map(q=>q.p),corners.map(q=>q.n),'#ffffff',-4,0,
          corners.map(q=>[l+(r-l)*q.u,t+(b-t)*q.v]));
      }
      for(let i=0;i<sources.length;i++)vertex(sources[i]>>>8,sources[i]&255);
      for(let j=0;j<corners.length;j+=3){
        if(corners[j]===0xffffffff){globeFace(j/3*7);continue;}
        submit(base+corners[j],base+corners[j+1],base+corners[j+2]);
      }
    }
    function box(x,y,z,w,h,d,c,m=PLAIN,e=0){
      const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,l=y-h/2,u=y+h/2;
      face([[a,l,g],[b,l,g],[b,u,g],[a,u,g]],[0,0,1],c,m,e);
      face([[b,l,f],[a,l,f],[a,u,f],[b,u,f]],[0,0,-1],c,m,e);
      face([[b,l,g],[b,l,f],[b,u,f],[b,u,g]],[1,0,0],c,m,e);
      face([[a,l,f],[a,l,g],[a,u,g],[a,u,f]],[-1,0,0],c,m,e);
      face([[a,u,g],[b,u,g],[b,u,f],[a,u,f]],[0,1,0],c,m,e);
      face([[a,l,f],[b,l,f],[b,l,g],[a,l,g]],[0,-1,0],c,m,e);
    }
    function beam(a,b,r,color,material=STEEL,sides=4) {
      const v=b.map((n,i)=>n-a[i]),len=Math.hypot(...v);
      if(len<.001)return;
      const d=v.map(n=>n/len);
      const cross=(u,w)=>[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      const u0=cross(d,Math.abs(d[1])>.92?[1,0,0]:[0,1,0]);
      const u=u0.map(n=>n/Math.hypot(...u0)),w=cross(d,u);
      const edge=i=>u.map((t,j)=>t*Math.cos(i*2*Math.PI/sides)+w[j]*Math.sin(i*2*Math.PI/sides));
      const offset=(p,vec)=>p.map((x,j)=>x+vec[j]*r);
      if(sides>4){
        // Share the tube wall between adjacent segments. End caps are
        // deliberately split from the wall to preserve their hard edge.
        const tint=rgb(color),back=d.map(t=>-t);
        const add=(p,n)=>corner(p,n,tint,material,0);
        const start=add(a,back),end=add(b,d),ring=[];
        for(let i=0;i<sides;i++){
          const normal=edge(i),lo=offset(a,normal),hi=offset(b,normal);
          ring.push([add(lo,normal),add(hi,normal),add(lo,back),add(hi,d)]);
        }
        for(let i=0;i<sides;i++){
          const next=ring[(i+1)%sides],curr=ring[i];
          submit(curr[0],curr[1],next[1],next[0]);
          submit(start,curr[2],next[2]);submit(end,curr[3],next[3]);
        }
        return;
      }
      let e=u;
      for(let i=0;i<sides;i++){
        const f=edge(i+1);
        face([offset(a,e),offset(b,e),offset(b,f),offset(a,f)],edge(i+.5),color,material);
        e=f;
      }
    }
    function round(x,y,z,rx,ry,rz,c,m=PLAIN,emit=0){
      const rings=9,slices=16,tint=rgb(c);
      const point=(i,j)=>{
        const a=2*Math.PI*i/slices,b=Math.PI*(j/rings-.5),h=Math.cos(b);
        const sx=h*Math.sin(a),sy=Math.sin(b),sz=h*Math.cos(a);
        const length=Math.hypot(sx/rx,sy/ry,sz/rz);
        return corner([x+rx*sx,y+ry*sy,z+rz*sz],[sx/rx/length,sy/ry/length,sz/rz/length],tint,m,emit);
      };
      let lower=Array(slices).fill(point(0,0));
      for(let j=1;j<=rings;j++){
        const upper=j===rings?Array(slices).fill(point(0,j)):Array.from({length:slices},(_,i)=>point(i,j));
        for(let i=0;i<slices;i++){
          const k=(i+1)%slices;
          if(j===1)submit(lower[i],upper[k],upper[i]);
          else if(j===rings)submit(lower[i],lower[k],upper[k]);
          else submit(lower[i],lower[k],upper[k],upper[i]);
        }
        lower=upper;
      }
    }
    // Points start at the upper left and follow the ink around the surface.
    function print(name,points,normal,tone='#ffffff',emit=0,material=-1){
      const [l,t,r,b]=foyerMarks.get(name)||printUV(name);
      if(foyerMarks.has(name))material=material===-2?-5:-4;
      face(points,normal,tone,material,emit,[[l,t],[r,t],[r,b],[l,b]]);
    }
    function front(name,x,y,z,w,h,tone,emit,material){
      print(name,[[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z]],
        [0,0,1],tone,emit,material);
    }
    function top(name,x,y,z,w,d,tone,emit,material){
      print(name,[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],
        [0,1,0],tone,emit,material);
    }
    function label(x,y,z,w,h,text,type='room',emit=.07){
      const [u,v,r,b]=signTexture(text,type);
      // On the front (+Z) side of the plaque, the reader's right is local +X.
      face([[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z]],[0,0,1],'#ffffff',-1,emit,[[u,v],[r,v],[r,b],[u,b]]);
    }
    function finish(openings){
      const blocks=sectioned?[...cells.keys()].sort((a,b)=>a-b).map(k=>cells.get(k)):[data];
      const count=blocks.reduce((n,b)=>n+b.length,0);
      const sections=[];
      const indices=used<=65535?new Uint16Array(count):new Uint32Array(count);
      let start=0;
      for(const block of blocks){
        indices.set(block,start);
        let x1=Infinity,y1=Infinity,z1=Infinity,x2=-Infinity,y2=-Infinity,z2=-Infinity;
        if(sectioned||template)for(let i=0;i<block.length;i++){
          const j=block[i]*13;
          const x=vertices[j],y=vertices[j+1],z=vertices[j+2];
          if(x<x1)x1=x;if(x>x2)x2=x;
          if(y<y1)y1=y;if(y>y2)y2=y;
          if(z<z1)z1=z;if(z>z2)z2=z;
        }
        if(sectioned||template)sections.push({start,count:block.length,x1,x2,y1,y2,z1,z2,portal:block.portal,indoor:sectioned==='floor'});
        start+=block.length;
      }
      // Decide before splitting for 16-bit indices. Both halves of a cell
      // must keep the same visibility, even when one is a very short run.
      if(openings)for(const box of sections){
        if(box.count>=1200 && (!box.portal || box.x1<box.portal.room.x1 || box.x2>box.portal.room.x2))
          box.portal=floorCellPortal(box,openings,WORLD.width);
      }
      const mesh=!wideIndices && used>65535?shortGeometry(vertices,used,indices,sections):
        geometry(vertices.subarray(0,used*13),indices,sections);
      cells.clear();data.length=0;vertices=null;
      return mesh;
    }
    // Labels follow the very same angular steps as the glass, so their
    // edges remain attached when seen from above or from the side.
    function bottle(x,y,z,r,h,design,glass,cap,stock=false){
      asset(stock?'stockBottle':'apothecary',[r/.057,h/.2,r/.057],[x,y,z],{'#769da0':glass,'#d3cdb6':cap});
      const lo=y+h*.18,hi=y+h*.55,steps=stock?6:8,arc=2*Math.PI/(stock?16:20);
      const [u,v,t,b]=printUV('jar'+design);
      const rim=(a,h)=>[x+(r+.001)*Math.sin(a),h,z+(r+.001)*Math.cos(a)];
      const normal=a=>[Math.sin(a),0,Math.cos(a)];
      for(let i=0;i<steps;i++){
        const angle=(i-steps*.5)*arc,theta=angle+arc,side=u+(t-u)*i/steps,next=side+(t-u)/steps;
        face([rim(angle,hi),rim(theta,hi),rim(theta,lo),rim(angle,lo)],
          [normal(angle),normal(theta),normal(theta),normal(angle)],stock?'#e7dcbf':'#fff5d6',-1,0,
          [[side,v],[next,v],[next,b],[side,b]]);
      }
    }
    // A real shelf return and distinct front edges give the stored objects
    // parallax even when the player is almost parallel to the doors.
    function shelf(x,y,z,width,height,contents,variant){
      const rim=.02;
      box(x,y+height*.5,z-.236,width,height,.019,'#273936',STEEL);
      for(const s of [-1,1]){
        box(x+s*(width-rim)*.5,y+height*.5,z-.104,rim,height,.238,'#6b7c70',STEEL);
        box(x,y+height*(s+1)/2,z-.108,width,.025,.235,'#77867c',STEEL);
      }
      box(x,y,z+.01,width,.024,.015,'#a4ac96',STEEL);
      if(contents==='archive'){
        const colors=['#72634c','#436065','#773e2c','#6f6952','#958366'];
        for(let j=0;j<6;j++){
          const px=x+(j-2.5)*width*.143,h=height*(.70+((variant+j*5)%7)*.022);
          box(px,y+.014+h*.5,z-.126,width*.13,h,.167,colors[(variant+j)%5],FABRIC);
          box(px,y+.73*h,z-.041,width*.095,.045,.006,'#c8ba93',PAPER);
          box(px,y+.19*h,z-.041,width*.13,.009,.006,'#a59168',STEEL);
        }
      }else{
        for(let j=0;j<3;j++){
          const px=x+(j-1)*width*.277,py=y+.015,pz=z-.116+.014*Math.cos(variant*4+j);
          const v=(variant+2*j)%5,h=height*(.52+v*.064),r=width*(.096+.007*(v%3));
          bottle(px,py,pz,r,h,contents==='medical'?2+v%3:v%2,
            ['#743918','#688883','#326564','#804723','#97a397'][v],v%2?'#302e26':'#b8ab89',true);
        }
      }
    }
    return {set,face,asset,box,beam,round,label,print,top,front,shelf,bottle,interior,finish};
  }
  const enamel='#4c7368',trim='#3c514c', wall='#b6b7a3',iron='#394449',oak='#795e43',dark='#242d30',cream='#d2c8a5';
  // Turned profiles are built once, along local Y (or Z for dials).
  function turned(m,x,y,z,profile,color,material=STEEL,front=false,sides=10){
    const map=(a,b,c)=>front?[a,c,b]:[a,b,c];
    const point=([height,r],a)=>map(r*Math.cos(a),height,r*Math.sin(a)).map((v,i)=>v+[x,y,z][i]);
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j],dh=b[0]-a[0],dr=a[1]-b[1],l=Math.hypot(dh,dr);
      for(let i=0;i<sides;i++){
        const u=i*2*Math.PI/sides,v=(i+1)*2*Math.PI/sides;
        const pts=[point(a,u),point(a,v),point(b,v),point(b,u)];
        const radial=t=>map(Math.cos(t)*dh/l,dr/l,Math.sin(t)*dh/l);
        const normals=[radial(u),radial(v),radial(v),radial(u)];
        if(!b[1]){pts.pop();normals.pop();}
        if(!a[1]){pts.shift();normals.shift();}
        m.face(pts,normals,color,material);
      }
    }
  }
  function clockDial(m,name,y,z,radius){
    const point=a=>[radius*Math.sin(a),y+radius*Math.cos(a),z];
    const [l,t,r,b]=foyerMarks.get(name)||printUV(name);
    const uv=a=>[(l+r+(r-l)*Math.sin(a))/2,(t+b-(b-t)*Math.cos(a))/2];
    const material=foyerMarks.has(name)?-4:-1;
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,q=(i+1)*Math.PI/24;
      m.face([[0,y,z],point(a),point(q)],[0,0,1],'#ece7d9',material,0,[[(l+r)/2,(t+b)/2],uv(a),uv(q)]);
    }
  }
  function facultyClock(m,z){
    const y=2.64;
    turned(m,0,y,z,[[0,.206],[.072,.226],[.087,.216],[.087,.188]],'#484037',WOOD,true,24);
    clockDial(m,'clock',y,z+.081,.19);
    for(const [v,l] of [[44/60,.155],[(4+44/60)/12,.097]]){
      m.beam([0,y,z+.096],[l*Math.sin(v*2*Math.PI),y+l*Math.cos(v*2*Math.PI),z+.096],.008,dark);
    }
    m.beam([-.02,y-.029,z+.104],[.081,y+.112,z+.104],.003,'#992d1d');
  }
  // Keep the three glass faces separate so the school's texture atlas can
  // lend its sampler to the reflection pass, even on eight-unit WebGL 1.
  const mirrors=[];
  function mirrorFace(p,z,half,low,high,material){
    const pane=meshBuilder(),x=p.x+z;
    pane.set(p.x,p.z,p.yaw);
    pane.face([[-half,low,z],[half,low,z],[half,high,z],[-half,high,z]],
      [0,0,1],material===14?'#b2c2bb':'#c3c8bb',material,0,[[0,0],[1,0],[1,1],[0,1]]);
    const floor=p.room==='corridor2'?2:1;
    mirrors.push({mesh:pane.finish(),floor,room:p.room,wash:material===14,x,z:p.z,half,low,high,
      bounds:{x1:x,x2:x,z1:p.z-half,z2:p.z+half,y1:low,y2:high,indoor:true,portal:portals[floor].get(p.room)}});
  }
  function paFaceplate(m){
    const {centre:cx,meterY:vy,switchY:sy}=paRack,B=m.box;
    const frame='#25312f',nickel='#9c9983',brass='#ad8956';
    // A second, hand-fitted panel lies over the original four meter wells.
    // Keep its edge below the wood cheeks and the two tape reels free.
    B(cx,1.182,-.07,1.006,.322,.054,frame,STEEL);
    B(cx,1.183,-.041,.998,.303,.008,'#4b5750',STEEL);
    for(const side of [-1,1]){
      B(cx,1.182+side*.154,-.036,1.001,.008,.018,nickel,STEEL);
      B(cx+side*.494,1.182,-.035,.011,.301,.017,'#78735f',STEEL);
      if(side===-1)for(let j=0;j<3;j++){
        B(cx+side*.325,1.295+j*.009,-.036,.197,.005,.003,'#1b2422',PLAIN);
        B(cx+side*.325,1.292+j*.009,-.035,.197,.001,.002,'#838473',STEEL);
      }
      for(const y of [1.305,1.050]){
        const x=cx+side*.475;
        turned(m,x,y,-.036,[[0,.008],[.003,.007],[.004,0]],nickel,STEEL,true,8);
        m.beam([x-.004,y-.003,-.031],[x+.004,y+.003,-.031],.0014,frame);
      }
    }
    B(cx,1.304,-.035,.355,.052,.007,'#443a2f',STEEL);
    m.front('paPlate',cx,1.304,-.030,.341,.046,'#fff6dd',.18);
    const fuse=cx+.325;
    B(fuse,1.304,-.034,.194,.045,.008,'#242824',STEEL);
    B(fuse,1.304,-.029,.129,.022,.005,'#4c5750',GLASS);
    for(const side of [-1,1]){
      B(fuse+side*.078,1.304,-.023,.012,.033,.017,'#786348',STEEL);
      m.beam([fuse+side*.055,1.304,-.022],[fuse+side*.077,1.304,-.022],.013,'#c1bda0',STEEL,12);
      B(fuse,1.304+side*.01,-.021,.110,.0018,.003,side>0?'#ccc9af':'#817456',STEEL);
    }
    B(cx,1.12,-.033,.98,.004,.008,'#a08b69',STEEL);
    for(let i=0;i<4;i++){
      const x=paRack.lane(i);
      B(x,vy,-.033,.227,.148,.014,'#222b28',STEEL);
      B(x,vy,-.027,.216,.138,.007,brass,STEEL);
      m.front('meter',x,vy,-.022,.205,.128,'#fff6dc',.19);
      for(const side of [-1,1])
        B(x,vy+side*.066,-.022,.217,.004,.006,side===1?'#cac0a0':'#665946',STEEL);
      B(x,paRack.needleY-.004,-.015,.044,.014,.015,frame,STEEL);
      turned(m,x,paRack.needleY,-.012,[[0,.009],[.003,.008],[.004,0]],brass,STEEL,true,12);
      B(x,sy,-.030,.125,.084,.017,nickel,STEEL);
      B(x,sy,-.020,.118,.078,.015,'#111614',PLAIN);
      for(const side of [-1,1])
        B(x+side*.055,sy,-.011,.006,.076,.009,'#454944',STEEL);
      B(x-.089,sy,-.030,.046,.041,.016,'#57472c',STEEL);
      m.front('paLine'+i,x-.089,sy,-.021,.044,.039,'#ffffef',.09);
      turned(m,x+.086,sy,-.036,[[0,.017],[.005,.017],[.009,.015],[.009,0]],nickel,STEEL,true,16);
      turned(m,x+.086,sy,-.026,[[0,.0135],[.005,.012],[.008,.009],[.009,0]],'#55271e',STEEL,true,16);
      // A pencilled bridge, one strip of old masking tape per adjacent pair.
      if(i<3){
        const link=x+paRack.step/2,yy=1.115;
        B(link,yy,-.031,.115,.017,.003,'#bbaa7b',PAPER);
        const path=[[-.049,-.005],[-.046,.003],[.002,.002+i*.0007],[.045,.003],[.048,-.005]];
        for(let k=1;k<path.length;k++){
          const p=path[k-1],q=path[k];
          m.beam([link+p[0],yy+p[1],-.028],[link+q[0],yy+q[1],-.028],.0012,'#392e24',PLAIN);
        }
      }
    }
  }

  function furniture(m,p){
    const {box:B,round:R,label:L}=m;
    const w=p.w||1,d=p.d||.65,y=p.y||0;
    const half=w/2;
    const tube=(a,b,r=.022,c='#495b55')=>m.beam(a,b,r,c,STEEL,r>=.013?10:6);
    const pot=(x,y,z,profile,c,mat=STEEL,n=10)=>turned(m,x,y,z,profile,c,mat,false,n);
    function jar(x,y,z,h,index,design){
      const r=.045+h*.064,glass=['#8d4b21','#396c68','#84512a','#4c7676'][index%4];
      const cap=index%2?'#cdbfa4':'#3e3328';
      m.bottle(x,y,z,r,h,design,glass,cap);
    }
    function schoolFrame(h){
      for(const s of [-1,1]){
        const x=w*.405*s,dz=d*.345;
        for(const t of [-1,1]){
          tube([x,h-.025,dz*t],[x*1.04,.025,d*.39*t],.024);
          B(x*1.04,.028,d*.39*t,.054,.056,.054,'#2d3431');
        }
        tube([x,h-.044,-dz-.023],[x,h-.044,dz+.023],.029);
        tube([x,.34,-dz],[x,.34,dz],.019);
        tube([x,.65,.06],[x*1.12,.605,.06],.012);
        tube([x*1.12,.605,.06],[x*1.15,.646,.06],.011);
      }
    }
    // Quarter-circle fillets in plan, with a rolled transition from the top
    // to the end grain. The printed veneer stops exactly at the tangent.
    function slab(cx,cy,cz,width,depth,thickness,color,material,print,tone){
      const r=Math.min(.062,depth*.174),bevel=Math.min(.012,thickness*.31,r*.68);
      const arc=[];
      const n=depth<.15?2:5;
      for(let i=0;i<4;i++){
        const x=(i===1||i===2?-1:1)*(width/2-r);
        const z=(i<2?1:-1)*(depth/2-r);
        for(let j=0;j<=n;j++){
          const angle=(i+j/n)*Math.PI/2;
          arc.push([cx+x,cz+z,Math.cos(angle),Math.sin(angle)]);
        }
      }
      function rim(h,inset,slope){
        return arc.map(([x,z,dx,dz])=>[[x+(r-inset)*dx,cy+h,z+(r-inset)*dz],
          [dx*Math.cos(slope),Math.sin(slope),dz*Math.cos(slope)]]);
      }
      const top=rim(0,bevel,Math.PI/2);
      const rows=[top,rim(-bevel*.293,bevel*.293,Math.PI/4),rim(-bevel,0,0),
                  rim(-thickness+.004,0,0),rim(-thickness,.004,-Math.PI/2)];
      const [l,t,right,bottom]=print?printUV(print):[0,0,1,1];
      const uv=([x,_,z])=>[l+(right-l)*(.5+(x-cx)/(width-2*bevel)),t+(bottom-t)*(.5+(z-cz)/(depth-2*bevel))];
      for(let i=0;i<arc.length;i++){
        const j=(i+1)%arc.length;
        for(let k=1;k<rows.length;k++){
          const quad=[rows[k-1][i],rows[k-1][j],rows[k][j],rows[k][i]];
          const shade=k>2?color:material===WOOD?'#b88959':color;
          m.face(quad.map(a=>a[0]),quad.map(a=>a[1]),shade,material);
        }
        const pts=[[cx,cy,cz],top[i][0],top[j][0]],low=rows[4];
        m.face(pts,[0,1,0],print?tone:color,print?(material===WOOD?-2:-3):material,0,print?pts.map(uv):null);
        m.face([[cx,cy-thickness,cz],low[j][0],low[i][0]],[0,-1,0],color,material);
      }
    }
    // Wrapped fabric around a rounded footprint. The rolled edge, cord
    // and crown share a contour. Use a single static mesh per floor.
    function cushion(x,y,z,width,height,depth,materialColor,cord,stuffing){
      const rows=[],n=40;
      for(const [span,lift] of [[.85,0],[.984,.135],[1,.51],[.968,.82],[.78,.964],[.36,.995]]){
        rows.push(Array.from({length:n},(_,i)=>{
          const a=2*Math.PI*i/n;
          const sq=v=>Math.sign(v)*Math.pow(Math.abs(v),stuffing?.46:.274);
          const crease=stuffing?.008*Math.cos(7*a+.09*lift)*Math.sin(lift*Math.PI):0;
          return [x+width*.5*span*sq(Math.cos(a)),y+lift*height+crease,z+depth*.5*span*sq(Math.sin(a))];
        }));
      }
      function softNormal(i,k){
        const a=rows[k][(i+n-1)%n],b=rows[k][(i+1)%n];
        const nx=b[2]-a[2],nz=a[0]-b[0],up=[-.83,-.37,0,.69,.982,1][k];
        const s=Math.sqrt(1-up*up)/Math.hypot(nx,nz);
        return [nx*s,up,nz*s];
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        for(let k=0;k<rows.length-1;k++){
          const a=rows[k][i],b=rows[k][j],d=rows[k+1][i],e=rows[k+1][j];
          m.face([a,b,e,d],[softNormal(i,k),softNormal(j,k),softNormal(j,k+1),softNormal(i,k+1)],materialColor,FABRIC);
          if(k===2)m.beam(a,b,stuffing?.0023:.004,cord,FABRIC);
        }
        m.face([rows[5][i],rows[5][j],[x,y+height,z]],[0,1,0],materialColor,FABRIC);
      }
    }
    function pencil(x,z,angle,c){
      const a=Math.cos(angle),b=Math.sin(angle);
      const pt=r=>[x+r*a,.841,z+r*b];
      m.beam(pt(-.127),pt(.092),.010,c,WOOD);
      m.beam(pt(.092),pt(.117),.006,'#d6b488',WOOD);
      m.beam(pt(.115),pt(.124),.0035,dark);
      m.beam(pt(-.13),pt(-.105),.011,'#afa98c');
      m.beam(pt(-.144),pt(-.128),.009,'#b96058');
    }
    function journal(x,z,color,print,width=.305,depth=.242){
      m.asset('journal',[width/.302,1,depth/.24],[x,.83,z],{'#6d433b':color});
      m.top(print,x,.873,z,width-.022,depth-.012,'#ede3c9');
      B(x-.05,.848,z+depth/2+.013,.015,.002,.038,'#84332e');
    }
    const table=(height,topColor)=>{
      const lab=p.type==='labtable',edge=lab?'#373f3e':'#594638',mat=lab?STEEL:WOOD;
      const student=w<1.25,n=Math.round(p.x*17+p.z*11);
      const holds=spot=>p.room===spot.room&&Math.abs(p.x-spot.targetX)<d*.5&&Math.abs(p.z-spot.targetZ)<w*.5;
      const sheet=student?(holds(WORLD.spots.deskMemo)?'maple0':'maple1'):
        (lab||p.room==='music'||p.type==='broadcast')?'bench-'+p.room:'maple1';
      slab(0,height+.0495,0,w,d,.044,topColor,mat,sheet,
        student?['#dfd9cd','#fae7d6','#cec6b9','#e4e4d9'][n%4]:'#fffaf3');
      B(0,height-.002,0,w-.049,.021,d-.049,edge,mat);
      schoolFrame(height);
      if(lab||w>1.25){
        const count=Math.floor(w/.56);
        B(0,height-.12,0,w*.81,.185,d*.72,edge,WOOD);
        for(let j=0;j<count;j++){
          const x=w*.786*((j+.5)/count-.5);
          if(lab)m.asset('rolledDoor',[(w*.786/count-.011)/.5,.153,1.21],[x,height-.1975,d*.368-.0175]);
          else B(x,height-.121,d*.368,w*.786/count-.011,.153,.035,oak,mat);
          B(x,height-.11,d*.393,.158,.048,.009,'#38423d',STEEL);
          m.asset('drawerPull',[1,1,.84],[x,height-.126,d*.393+.003]);
        }
        tube([-w*.40,.27,-d*.353],[w*.40,.27,-d*.353],.032);
      }else{
        // Open cubby faces the student (-Z).
        B(0,.61,0,w*.76,.026,d*.78,'#565d4f',STEEL);
        B(0,.694,d*.36,w*.76,.158,.026,'#444e46',STEEL);
        for(const s of [-1,1])B(s*w*.37,.694,0,.023,.155,d*.75,'#60695c',STEEL);
        B(.05,.831,.208,.59,.003,.019,'#513f31',WOOD);
        B(.05,.833,.221,.587,.003,.005,'#bd9666',WOOD);
        const frontNote=holds(WORLD.spots.deskMemo),reserved=holds(WORLD.spots.sealLeft);
        if(frontNote||!reserved&&n%4===1){
          const side=frontNote?1:-1;
          journal(.296*side,-.035,n%2?'#31524a':'#673936','exercise');
          pencil(.006,-.059,1.29,'#b3732a');
          slab(.025,.862,.115,.083,.044,.032,'#c9c2ad',PAPER);
          slab(.015,.863,.115,.046,.046,.034,'#3e526b',PAPER);
        }else if(!reserved&&n%3===0){
          pencil(.061,.206,0,'#854131');
          pencil(.245,-.083,-.56,'#455b60');
        }
        const id=Math.floor(p.x*3+p.z);
        if(id%3){
          B(-.13,.649,-.04,.33,.05,.245,id%2?'#6d4234':'#364b50',PAPER);
          B(-.13,.649,-.164,.31,.032,.006,'#c6b997',PAPER);
        }
      }
    };
    function coatBay(x,step,front){
      // A missing door reveals the depth of a single bay. The half-shelves
      // and hanger stay behind the front lip, clear of the walking route.
      const inside=step-.04;
      B(x,.922,-d/2+.02,inside,1.77,.036,'#253834',STEEL);
      for(const s of [-1,1]){
        B(x+s*(step/2-.01),.92,0,.02,1.808,d,'#3f5c52',STEEL);
        B(x+s*(step/2-.016),.921,front-.015,.03,1.73,.032,'#73847b',STEEL);
        B(x+s*(step/2-.026),1.591,.254,.016,.069,.059,'#9b8c74',STEEL);
      }
      const pin=x-step/2+.022;
      for(const y of [.304,1.52])tube([pin,y,front+.009],[pin,y+.041,front+.009],.009,iron);
      for(const y of [.098,.409,1.768]){
        B(x,y,0,inside,.022,d,'#64796d',STEEL);
        B(x,y-.006,front-.018,inside,.042,.033,'#849184',STEEL);
      }
      tube([x-inside/2,1.591,.254],[x+inside/2,1.591,.254],.014,'#c1b49f');
      m.asset('lockerCoat',[1,1,1],[x,1.617,.254]);
      m.asset('indoorShoes',[1.24,1.2,1.23],[x-.028,.109,.235],{'#34485d':'#883a35'});
      for(let i=0;i<3;i++){
        const dx=x+.043-.012*i;
        m.asset('journal',[1,1,1],[dx,.42+i*.042,.296-.01*i],
          {'#6d433b':['#704331','#49544f','#8d6f45'][i]});
      }
      m.top('exercise',x+.019,.547,.276,.277,.22);
    }
    const cabinet=(height,c,lockers=false)=>{
      const count=Math.max(1,Math.round(w/(lockers?.50:.69))),step=w/count;
      const f=d/2+.029,panelH=lockers?height-.112:.902;
      const openBay=p.type==='rescue'?1:p.type==='locker' && p.room==='entrance'?3:-1;
      if(openBay>=0){
        const left=openBay*step,right=w-left-step;
        B(-half+left/2,height/2,0,left,height,d,c,STEEL);
        B(half-right/2,height/2,0,right,height,d,c,STEEL);
        if(p.type==='rescue'){
          // Hollow centre bay. The moving panel and its folded vents are
          // separate from the two fixed side doors and from the back wall.
          B(0,.915,-d/2+.015,step,1.83,.03,'#30413c',STEEL);
          B(0,.115,0,step,.03,d,'#354945',STEEL);
          B(0,1.788,0,step,.02,d,'#465758',STEEL);
          for(const side of [-1,1]){
            B(side*(step/2-.007),.917,d/2-.01,.013,1.78,.034,'#798879',STEEL);
            B(side*(step/2-.01),.93,-d/2+.046,.019,1.70,.034,'#414c45',STEEL);
          }
        }else coatBay(-half+left+step/2,step,f);
      }else if(lockers)B(0,height*.5,0,w,height,d,c,STEEL);
      else{
        B(0,.52,0,w,1.04,d,c,STEEL);
        B(0,1.318,-.135,w,.602,d-.27,'#374a42',STEEL);
        for(const side of [-1,1])B(side*(half-.014),1.314,.193,.028,.594,.305,trim,STEEL);
      }
      B(0,height-.014,0,w+.023,.043,d+.051,'#41534b',STEEL);
      for(let i=0;i<count;i++){
        if(i===openBay)continue;
        const x=-half+step*(i+.5);
        const variant=(i+Math.floor(p.x))%2,y=panelH/2+.075;
        m.asset('rolledDoor',[(step-.021)/.5,panelH,1],[x,.075,d/2]);
        m.front('enamel'+variant,x,y,f+.0007,step-.043,panelH*.979,
          lockers?(i%3?'#e3e8dd':'#cdd4c1'):'#eee5d6',0,-3);
        if(lockers){
          // Match the printed slot centres on the 264 by 512 enamel atlas.
          for(const row of [80,438]){
            const mid=y+(.5-(row-2)/508)*panelH*.979;
            m.asset('lockerVents',[(step-.043)/.49,1,1],[x,mid,f+.0008]);
          }
        }
        const hx=x+step*.31,hy=y-.028;
        B(hx,hy,f+.011,.075,.19,.021,'#293833',STEEL);
        m.asset('lockerPull',[1,.74,.74],[hx,hy-.041,f+.02]);
        for(const s of [-1,1]){
          const dx=x-step*.46,dy=y+panelH*.345*s;
          B(dx,dy,f+.002,.032,.096,.019,'#3b5049',STEEL);
          tube([dx-.01,dy-.053,f+.011],[dx-.01,dy+.053,f+.011],.012,'#727c6e');
        }
        turned(m,hx,hy-.059,f+.02,[[0,.018],[.009,.02],[.013,.017],[.013,0]],'#b29458',STEEL,true,16);
        B(hx,hy-.059,f+.035,.005,.017,.003,dark);
        B(x,y+.089,f+.008,step*.358,.101,.016,'#414b42',STEEL);
        m.front('number'+i,x,y+.09,f+.018,step*.318,.081,'#e9dfc6');
        if(!lockers){
          for(let j=0;j<2;j++)m.shelf(x,1.026+j*.29,f-.021,step-.017,.29,p.room==='broadcast'?'archive':'lab',i+j);
        }
      }
      B(0,.05,.014,w+.026,.09,d+.045,trim,STEEL);
    };
    switch(p.type){
      case 'skeleton':
        m.asset('skeleton');
        break;
      case 'dutyDesk':{
        slab(0,.79,0,w,d,.074,'#805533',WOOD,'maple1','#d6c3a2');
        B(0,.485,-.43,w-.12,.55,.082,'#68432b',WOOD);
        for(const s of [-1,1]){
          const x=s*.942;
          B(x,.38,-.034,.531,.754,.898,'#4c3528',WOOD);
          for(let j=0;j<3;j++){
            const h=.197+j*.222;
            B(x,h,.417,.505,.213,.038,'#8e6141',WOOD);
            m.asset('drawerPull',[1,1,.85],[x,h+.04,.435]);
          }
        }
        m.asset('dutyPC',[1.19,1.19,1.19],[-.055,.791,-.039]);
        m.asset('phoneLamp',[1,1,1],[.638,.791,.022]);
        R(.438,1.101,.022,.052,.039,.054,'#f5bf78',PLAIN,-.76);
        for(const s of [-1,1])for(let j=0;j<(s<0?10:17);j++){
          const x=s*(.984+.019*Math.sin(j*14)),z=-.148+.017*Math.cos(j*7);
          B(x,.798+j*.014,z,.33+.021*Math.sin(j),.013,.302,j%5?'#ddcfb5':'#846545',PAPER);
        }
        m.top('file',.63,.794,.33,.30,.254,'#e3d8bf');
        m.asset('brushPot',[.71,.64,.71],[.338,.793,-.217]);
        break;
      }
      case 'dutyChair':m.asset('dutyChair');break;
      case 'medical':{
        m.asset('medChest');
        for(const [j,h] of [.667,1.055,1.446].entries()){
          for(let i=0;i<6;i++){
            const x=(i-2.5)*.151;
            if(j===0||i>3&&j===1)m.asset('gauze',[.93,1.03,.93],[x,h,.045]);
            else jar(x,h,.012,.218+.055*Math.cos(i*2+j),i,i%3);
          }
        }
        break;
      }
      case 'beamScale':m.asset('beamScale');break;
      case 'medStool':
        pot(0,.413,0,[[0,.159],[.009,.181],[.046,.182],[.058,.169],[.058,0]],'#855733',WOOD,20);
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2+.78,b=a+Math.PI/2;
          m.beam([.207*Math.cos(a),.014,.207*Math.sin(a)],[.12*Math.cos(a),.433,.12*Math.sin(a)],.023,oak,WOOD,8);
          m.beam([.174*Math.cos(a),.158,.174*Math.sin(a)],[.174*Math.cos(b),.158,.174*Math.sin(b)],.012,oak,WOOD,7);
        }
        break;
      case 'janitor':{
        m.asset('janitor');
        const a=p.yaw-.77;
        m.set(p.x-.343*Math.cos(p.yaw)+.247*Math.sin(p.yaw),p.z+.247*Math.cos(p.yaw)+.343*Math.sin(p.yaw),a);
        B(.341,.981,0,.679,1.78,.038,'#527062',PAINT);
        m.front('enamel1',.338,.982,.021,.667,1.76,'#96ac94',0,-3);
        for(const y of [.23,1.55])for(let j=0;j<4;j++){
          B(.341,y+.046*j,.027,.251,.021,.015,'#213832',STEEL);
          B(.341,y+.046*j+.013,.038,.254,.012,.024,'#678576',STEEL);
        }
        m.asset('lockerPull',[1,1.19,1],[.584,.866,.027]);
        m.set(p.x+.86,p.z+.08,.03);
        m.asset('cleaning',[.88,.89,.88]);
        break;
      }
      case 'stack':{
        m.asset('pupilDesk');
        const doubleRow=p.room==='empty2'&&(p.x<45.45||p.x>49.7);
        if(doubleRow)m.asset('pupilDesk',[1,1,1],[.016,.83,-.014]);
        m.asset('chair',[1,1,1],[0,1.295+(doubleRow?.83:0),.138],null,Math.PI);
        break;
      }
      case 'fallen':
        m.asset('pupilDesk',[1,1,1],[0,.26,.416],null,Math.PI/2);
        m.asset('chair',[1,1,1],[.504,.264,.293],null,Math.PI/2);
        break;
      case 'scraps':
        for(let i=0;i<16;i++){
          m.set(p.x+1.54*Math.cos(7*i),p.z+.96*Math.sin(i*3.6),i*1.727);
          B(0,.006+i*.0004,0,.197,.003,.284,i%2?'#c5bca5':'#dfd8c6',PAPER);
          for(let k=0;k<5;k++)B(-.009,.008+i*.0004,-.076+k*.014,.131,.001,.003,'#837c6b',PAPER);
        }
        break;
      case 'cartons':
        for(let j=0;j<1+Math.round(p.x*7)%3;j++){
          const h=.214+j*.427;
          B(0,h,0,.623,.422,.56,'#97734a',PAPER);
          B(0,h,.281,.083,.42,.004,'#795335',WOOD);
          B(0,h+.212,0,.083,.003,.557,'#755137',WOOD);
          B(.159,h-.053,.282,.156,.086,.006,'#cbbd9e',PAPER);
          for(let i=0;i<6;i++)B(.101+i*.014,h-.05,.286,.007,.048,.002,dark);
        }
        break;
      case 'cleaning':
        m.asset('cleaning');
        break;
      case 'hallCabinet':{
        const frame='#47574f',bay=w/5;
        B(0,.944,-d*.47,w,1.87,.027,'#212e29',STEEL);
        for(let row=0;row<=2;row++)B(0,.099+.89*row,0,w,.052,d,frame,STEEL);
        B(0,.05,0,w-.034,.1,d-.05,trim,STEEL);
        for(let i=0;i<=5;i++)B(-half+i*bay,.949,0,.029,1.85,d,'#657565',STEEL);
        for(let row=0;row<2;row++)for(let i=0;i<5;i++){
          const y=.127+.89*row,hinge=-half+i*bay+.016;
          const ajar=row===1&&i===4;
          if(ajar){
            m.set(p.x,p.z);
            B(hinge+.211,y+.135,.03,.321,.258,.288,'#514637',PAPER);
            B(hinge+.211,y+.135,.177,.149,.067,.004,cream,PAPER);
          }
          const angle=ajar?.77:0;
          m.set(p.x+hinge+.428*(1-Math.cos(angle)),p.z+d*.5+.428*Math.sin(angle),angle);
          m.asset('rolledDoor',[.853,.837,1],[.214,y,0]);
          for(const h of [.08,.109,.138,.679,.708,.737]){
            B(.214,y+h,.035,.161,.013,.012,'#27322f',STEEL);
            B(.214,y+h+.008,.039,.164,.006,.012,'#80917f',STEEL);
          }
          m.front('enamel'+(i%2),.214,y+.418,.03,.412,.822,i%3?'#b3bbae':'#a19e8e',0,-3);
          B(.344,y+.406,.045,.045,.129,.014,dark,STEEL);
          tube([.342,y+.409,.068],[.342,y+.468,.068],.009,'#adab89');
          for(const yy of [.41,.466])tube([.342,y+yy,.043],[.342,y+yy,.068],.009,'#978d72');
          B(.175,y+.43,.039,.143,.056,.013,'#484939',STEEL);
          m.front('number'+i,.175,y+.43,.047,.123,.042,'#c4bb9e');
        }
        m.set(p.x,p.z);
        break;
      }
      case 'specimenCase':{
        const walnut='#69422c',edge='#865b38';
        B(0,1.114,-.298,w,2.204,.055,'#423a2c',WOOD);
        for(const s of [-1,1])B(.867*s,1.148,0,.073,2.236,d,walnut,WOOD);
        for(const y of [.086,.626,2.196])slab(0,y,0,w+.046,d+.018,.076,walnut,WOOD);
        slab(0,2.271,0,w+.108,d+.09,.079,edge,WOOD);
        slab(0,2.307,0,w+.047,d+.034,.04,walnut,WOOD);
        for(const y of [.63,1.13,1.64]){
          m.set(p.x,p.z,p.yaw);
          B(0,y,0,w-.109,.04,.582,edge,WOOD);
          for(let i=0;i<6;i++){
            const x=(i-2.5)*.264;
            const k=Math.floor(y*8)+i*3,tall=1.10+.23*Math.sin(k*1.76);
            const tint=['#9b753c','#bb8658','#92815d','#baaa77'][k%4];
            const z=.04+.06*Math.sin(k);
            m.set(p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),p.z+z*Math.cos(p.yaw)-x*Math.sin(p.yaw),p.yaw+.93*Math.sin(k*4));
            m.asset('specimen',[k%2?1.16:1.04,tall,1.06],[0,y+.021,0],
              {'#ad8b5d':tint,'#526556':k%2?'#47645a':'#6b6949'});
          }
        }
        m.set(p.x,p.z,p.yaw);
        for(const s of [-1,1]){
          const x=s*.42;
          B(x,.337,.26,.823,.522,.085,walnut,WOOD);
          B(x,.337,.31,.735,.436,.023,edge,WOOD);
          for(const j of [-1,1]){
            B(x+j*.383,1.399,.298,.064,1.528,.069,edge,WOOD);
            B(x+j*.342,1.399,.321,.014,1.50,.021,'#a57b53',WOOD);
          }
          for(const y of [.671,2.128])B(x,y,.298,.82,.071,.068,edge,WOOD);
          for(const y of [.363,1.362])m.asset('lockerPull',[1.17,1.24,.84],[s*.063,y-.103,.328]);
          for(const y of [.201,.941,1.87])tube([.827*s,y,.337],[.827*s,y+.115,.337],.012,'#988054');
        }
        break;
      }
      case 'paintShelf':{
        const walnut='#705239';
        B(0,.435,-.236,w,.819,.049,'#453528',WOOD);
        for(const s of [-1,1])B(s*(half-.024),.411,0,.048,.812,d,walnut,WOOD);
        for(const y of [.077,.448,.838])slab(0,y,0,w+.015,d,.049,walnut,WOOD);
        const colors=['#984b31','#486467','#bda26b','#444a42','#a18545','#6b3928'];
        for(let j=0;j<8;j++){
          const x=-.793+.136*j,c=colors[j%6];
          pot(x,.449,.028,[[0,.052],[.115,.054],[.136,.046],[.157,.047],[.157,0]],c,STEEL,14);
          pot(x,.449,.028,[[.139,.048],[.167,.049],[.167,0]],'#939183',STEEL,14);
          B(x,.517,.083,.076,.049,.003,cream,PAPER);
          B(-.812+j*.069,.199,-.02,.057,.245-.055*Math.cos(j),.338,c,PAPER);
          B(-.812+j*.069,.241,.151,.054,.012,.004,cream,PAPER);
        }
        for(const x of [-.559,.703])m.asset('brushPot',[1,1,1],[x,.838,.067]);
        for(let i=0;i<3;i++)pot(-.199+i*.152,.838,-.096,[[0,.065],[.124,.065],[.138,.058],[.14,0]],colors[i],STEEL,14);
        for(const y of [.11,.872]){
          R(.337,y,.065,.26,.023,.15,'#b38c52',WOOD);
          for(let j=0;j<6;j++)R(.33+.18*Math.cos(j),y+.023,.059+.095*Math.sin(j),.032,.012,.026,colors[j]);
        }
        break;
      }
      case 'piano':{
        m.asset('grand',[w/2.62,1,d/2.20]);
        // Printed score follows the fold of the two editable Blender leaves.
        const [u,v,r,b]=printUV('score'),middle=(u+r)/2;
        for(const s of [-1,1]){
          const edge=s*w*.193,spine=s*w*.007;
          const corners=[[spine,1.461,.454],[edge,1.440,.425],[edge,1.079,.571],[spine,1.094,.599]];
          const border=s<0?u:r;
          m.face(corners,[0,.36,.93],'#d7cdb1',-1,.045,[[middle,v],[border,v],[border,b],[middle,b]]);
        }
        break;
      }
      case 'metronome':{
        const base=metroBase;
        m.asset('pendulum',[1,1,1],[0,base,0]);
        m.print('scale',[[-.018,base+.383,.023],[.018,base+.383,.023],
          [.069,base+.069,.068],[-.069,base+.069,.068]],[0,.146,.989]);
        for(const v of [-1,1]){
          const x=v*.382;
          // Spare instrumental parts and a dark red string binding.
          m.asset('journal',[1.14,.86,1.24],[x,.83,.018],{'#6d433b':v<0?'#5b3330':'#465550'});
          m.top('score',x,.867,.018,.324,.285,'#fff1d7');
          B(x-.115,.87,.015,.008,.004,.302,'#784039');
        }
        break;
      }
      case 'labtable':{
        const lab=p.room==='science';
        table(.86,lab?'#424e4a':'#9caf9e');
        B(0,.96,-d*.32,w*.82,.10,.178,'#52635d',STEEL);
        // Some of the table is kept bare for the physical clue on each day.
        for(let j=0;j<4;j++){
          const x=w*.329-j*.156,z=-d*.312,h=.158+(j%3)*.039;
          jar(x,1.011,z,h,j,lab?j%2:2+j%3);
        }
        if(lab){
          const x=-w*.326;
          B(x,.933,.04,.36,.045,.315,iron,STEEL);
          tube([x-.122,.94,.04],[x-.122,1.61,.04],.016,'#929a8c');
          tube([x-.15,1.36,.04],[x+.07,1.36,.04],.016);
          m.asset('flask',[1,1,1],[x+.044,1.019,.04],{'#a0976c':p.x<26?'#a9592e':'#2e7872'});
          pot(x+.044,1.335,.04,[[0,.041],[.008,.047],[.026,.047],[.031,.041]],iron,STEEL,18);
          m.asset('testRack',[1,1,1],[-.225,.911,.18]);
          m.asset('microscope',[1,1,1],[.38,.911,-.015]);
          // A closed slide box is offset from the chest pin on the right.
          slab(1.051,.981,-.046,.325,.207,.072,'#644533',WOOD);
          slab(1.051,1.002,-.046,.333,.216,.023,'#80583f',WOOD);
          B(1.051,.975,.067,.054,.031,.012,'#ad986d',STEEL);
          m.top('jar1',1.051,1.003,-.044,.18,.079);
        }else{
          m.asset('firstAid',[1,1,1],[-.712,.911,.072]);
          m.front('case',-.712,1.001,.223,.24,.112);
          m.top('case',-.712,1.127,.146,.21,.093);
          m.asset('enamelTray',[1,1,1],[.37,.911,.079]);
          for(let i=0;i<3;i++){
            const x=.225+i*.11,z=.049+i*.015;
            pot(x,.924,z,[[0,.046],[.004,.05],[.102-i*.011,.051],[.106-i*.011,.047],[.106-i*.011,.015],[.095-i*.011,.015]],'#e0dbbc',FABRIC,20);
            pot(x,.924,z,[[.095-i*.011,.016],[.095-i*.011,0]],'#726552',PAPER,16);
          }
          jar(.793,.912,.02,.213,1,2);
          jar(.897,.912,.197,.157,2,4);
          m.asset('gauze',[1,1,1],[-.149,.911,.066]);
          m.top('jar3',-.149,1.008,.066,.183,.081);
        }
        break;
      }
      case 'desk':case 'broadcast':
        if(p.pupil){
          const k=Math.round(p.x*19+p.z*21);
          m.asset('pupilDesk',[1,1,1],[0,0,0],{'#a07349':['#a78158','#93704c','#aa8155','#8e6848'][k%4]});
          m.top(k%2?'maple0':'maple1',0,.831,0,.756,.483,k%3?'#d9d3c4':'#eadcc9',0,-2);
          if(!['deskMemo','rollBook','rollTape','rollTag'].some(key=>{
            const spot=WORLD.spots[key];
            return Math.abs(spot.targetX-p.x)<.28 && Math.abs(spot.targetZ-p.z)<.4;
          })){
            if(k%5===0)journal(.019,.007,'#514335','exercise',.302,.24);
            if(k%3===0)pencil(-.235,.014,1.26,'#b97534');
          }
          break;
        }
        table(.78,oak);
        if(p.type==='broadcast'){
          m.asset('paConsole',[1,1,1],[0,.83,0]);
          m.front('speaker',-.817,1.15,-.093,.314,.24);
          m.front('radio',-.794,.905,.357,.338,.076);
          paFaceplate(m);
          for(const x of [.512,.802]){
            for(let j=0;j<3;j++){
              const a=2*Math.PI*j/3+x*3;
              turned(m,x+.064*Math.sin(a),1.172+.064*Math.cos(a),-.017,[[0,.032],[.002,.027],[.002,0]],'#382719',PLAIN,true,24);
            }
          }
          m.top('mix',.227,.987,.082,1.33,.485,'#ffffff',.02,-3);
          for(let i=0;i<11;i++){
            const x=.227+(i-5)*1.33/11,z=.138+.078*Math.sin(4*i);
            B(x,.989,.139,.016,.006,.228,'#1a201e');
            const c=i===10||i===0?'#bc4939':'#ded1aa';
            m.asset('fader',[1,1,1],[x,.991,z],{'#c9cbb8':c});
            for(let j=0;j<2;j++){
              if(!j && x<.36)continue; // behind the new breaker housing
              const d=-.091+.081*j;
              pot(x,.987,d,[[0,.034],[.012,.031],[.043,.026],[.046,.023],[.046,0]],j?'#83978b':'#232b2b',STEEL,16);
              m.beam([x,1.034,d],[x+.019*Math.sin(i+j),1.034,d+.019*Math.cos(i+j)],.0026,cream);
            }
          }
          for(let i=0;i<5;i++){
            slab(-.542,1.019,.262-i*.073,.075,.047,.033,i?'#323c39':'#a5382d',STEEL);
            B(-.542,1.023,.262-i*.073,.041,.007,.014,i?'#adba9e':'#e6793b',PLAIN,i?.03:.19);
          }
          for(let j=0;j<5;j++)B(.098+j*.059,.898,.356,.034,.026,.006,j===3?'#d37b43':'#252e2e',PLAIN,j===3?.25:0);
        }else if(p.room.startsWith('class')&&w>1.25){
          journal(.393,-.034,'#60322a','file',.46,.334);
          pencil(.039,.07,-1.34,'#755139');
          if(p.room==='class1a')m.asset('deskGlobe',[1,1,1],[-.354,.83,-.025]);
          else{
            B(-.315,.836,-.03,.264,.012,.154,'#433c31',WOOD);
            for(let j=0;j<5;j++)B(-.397+j*.038,.852,-.032,.023,.023,.126,j===2?'#b07066':cream,CHALK);
          }
        }else if(p.room==='art'){
          pot(-half+.212,.831,-.23,[[0,.091],[.208,.113],[.208,.102]],'#815740',PAINT);
          for(let j=-3;j<=3;j++){
            const tip=[-half+.21+j*.047,1.242+.052*Math.cos(j*3),-.23+.024*j];
            m.beam([-half+.21,.847,-.23],tip,.009,oak,WOOD);
            R(...tip,.016,.046,.013,j%2?dark:'#9e5734');
          }
          if(w>2)for(let j=0;j<5;j++)R(.71+.125*Math.cos(j),.842,.112+.113*Math.sin(j),.053,.019,.04,['#833928','#417267','#c69442','#505d6c',cream][j]);
        }break;
      case 'bench':
        m.asset('entryBench');
        for(let i=0;i<5;i++)m.top('ash'+i,0,.5303,(i-2)*.116,1.664,.089,'#fff6e8',0,-2);
        m.asset('schoolBag',[1,1,1],[-.488,.531,-.007]);
        m.front('id',-.488,.77,.106,.119,.038,'#eee0bd');
        m.asset('indoorShoes',[1.18,1.16,1.2],[-.385,.173,.025],{'#34485d':'#344f48'});
        break;
      case 'pianoBench':{
        m.asset('pianoSeat',[w/1.15,1,d/.43],[0,.437,0]);
        slab(0,.445,0,w+.008,d+.01,.038,'#755a43',WOOD);
        B(0,.381,0,w-.058,.072,d-.036,'#493426',WOOD);
        B(0,.381,d*.46,w-.085,.009,.005,'#ba995d',STEEL);
        for(const x of [-w*.41,w*.41])for(const z of [-d*.33,d*.33]){
          pot(x,0,z,[[.026,.036],[.055,.032],[.29,.047],[.304,.061],[.332,.056],[.372,.056]],'#463329',WOOD,16);
          pot(x,0,z,[[0,.04],[.009,.041],[.044,.034]],'#9a8051',STEEL,16);
        }
        for(const side of [-1,1]){
          B(side*w*.478,.38,0,.131,.021,.021,iron,STEEL);
          const x=side*(w*.5+.033);
          R(x,.38,0,.037,.058,.058,'#4e3929',WOOD);
          R(x+side*.029,.38,0,.012,.026,.026,'#ae935e',STEEL);
        }
        break;
      }
      case 'chair':
        m.asset('chair',[w/.50,1,d/.52]);
        break;
      case 'cabinet':if(p.room!=='infirmary')cabinet(1.64,'#677465');break;
      case 'locker':case 'rescue':cabinet(1.83,'#455e58',true);break;
      case 'shelf':
        for(const x of [-half,half])B(x,.87,0,.09,1.74,d,'#6d634a',WOOD);
        for(const h of [.10,.62,1.14,1.68])B(0,h,0,w,.07,d,'#75694e',WOOD);
        B(0,.875,-d*.46,w,1.60,.045,'#493d30',WOOD);
        for(let j=1;j<7;j++)B(w*(j/7-.5),.89,0,.029,1.55,d-.018,'#675139',WOOD);
        for(let row=0;row<3;row++)for(let j=0;j<7;j++){
          const x=w*((j+.5)/7-.5),y=.135+row*.52,idx=j+7*row;
          if([0,3,6,8,9,11,14,17,19].includes(idx)){
            m.asset('indoorShoes',[1.22,1.18,1.26],[x,y,.152+.032*Math.sin(idx)],
              {'#34485d':idx%3?'#33475a':'#8f3d35','#dfd7bb':idx%2?'#d4ceb7':'#bbb692'});
          }
          B(x,y-.034,d*.5+.006,.099,.051,.014,'#a89260',STEEL);
          m.front('number'+idx,x,y-.034,d*.5+.015,.085,.039);
        }
        B(0,1.737,.35,.839,.184,.039,'#4a3827',WOOD);
        m.front('lost',0,1.737,.373,.797,.152);
        break;
      case 'bed':{
        const c='#adb4a5';
        B(0,.397,0,w,.085,d,iron,STEEL);
        cushion(0,.434,0,w-.021,.155,d-.083,'#dbd7c3','#968973',false);
        cushion(.018,.574,-d*.329,w*.756,.177,d*.221,'#e5debf','#b9b39b',true);
        // The blanket falls over the two sides in soft uneven folds.
        const fold=(k,t)=>{
          const x=[-1.037,-1.035,-1.02,-.991,-.91,-.55,0,.55,.91,.991,1.02,1.035,1.037][k];
          const y=[.359,.48,.566,.613,.634,.641,.645,.639,.626,.61,.565,.48,.359][k];
          const wave=Math.sin(t*46+k*.16)+.64*Math.cos(t*26-k*.24);
          return [w*.5*x+.013*wave*Math.pow(Math.abs(x),9),y+.008*wave+.007*Math.sin(x*13+t*5),
            d*(-.14+t*.581)+.018*Math.cos(x*8+3*t)];
        };
        const bands=[0,.014,.082,.106,.12,.19,.28,.37,.46,.55,.64,.73,.82,.91,.971,1];
        const cloth=bands.map(t=>Array.from({length:13},(_,k)=>fold(k,t)));
        const normals=cloth.map((row,i)=>row.map((p,k)=>{
          const tangent=(a,b)=>b.map((v,j)=>v-a[j]);
          const [a,b,c]=tangent(row[Math.max(0,k-1)],row[Math.min(12,k+1)]);
          const [u,v,w]=tangent(cloth[Math.max(0,i-1)][k],cloth[Math.min(i+1,bands.length-1)][k]);
          const vec=[v*c-w*b,w*a-u*c,u*b-v*a],len=Math.hypot(...vec);
          return vec.map(x=>x/len);
        }));
        for(let i=0;i<bands.length-1;i++)for(let k=0;k<12;k++){
          const a=cloth[i][k],b=cloth[i][k+1],q=cloth[i+1][k+1],r=cloth[i+1][k];
          const color=i<2?'#d1d5bf':i===2||i===14?'#456d68':i===3?'#9bb5a8':'#75998e';
          m.face([a,b,q,r],[normals[i][k],normals[i][k+1],normals[i+1][k+1],normals[i+1][k]],color,FABRIC);
          if(k===0||k===11)m.beam(k?b:a,k?q:r,.005,'#9cb5a6',FABRIC);
          if(i===0||i===14)m.beam(i?r:a,i?q:b,.007,'#d6d0b2',FABRIC);
        }
        for(const s of [-1,1]){
          const z=d*.488*s,h=s<0?1.06:.818;
          m.asset('bedRail',[w/1.35,(h-.076)/.66,1],[0,.076,z]);
          for(const side of [-1,1]){
            const x=side*w*.468;
            R(x,.072,z,.055,.067,.037,iron);
          }
          for(let i=-3;i<=3;i++)tube([w*.109*i,.438,z],[w*.109*i,h,z],.015,c);
          B(-.29,h-.123,z+s*.021,.27,.151,.018,'#62796e',STEEL);
          if(s>0){
            m.front(p.x>19?'number1':'number0',-.29,h-.121,z+.032,.206,.096);
            B(-.29,h-.076,z+.041,.083,.017,.017,'#adad9d',STEEL);
          }
        }
        // Pleated privacy curtains, drawn to the head end of each bed.
        const x=w/2-.026;
        tube([x,2.63,-d*.5],[x,2.63,d*.5],.024,c);
        for(const s of [-1,1])tube([x,2.63,d*.46*s],[x,3.19,d*.46*s],.013,c);
        const drape=(k,y)=>[x+.042*Math.cos(k*Math.PI/4),y,-d*.495+k*.01525+.022*Math.sin(y*2+k*.0425)];
        const foldNormal=k=>{
          const dz=2.16*Math.sin(k*Math.PI/4),len=Math.hypot(1,dz);
          return [1/len,0,dz/len];
        };
        for(let i=0;i<72;i++){
          const na=foldNormal(i),nb=foldNormal(i+1);
          for(const [lo,hi,tone] of [[.205,2.13,'#9faf9e'],[2.13,2.186,'#577975'],[2.186,2.535,'#bac3ad']]){
            m.face([drape(i,lo),drape(i+1,lo),drape(i+1,hi),drape(i,hi)],[na,nb,nb,na],tone,FABRIC);
          }
          if(i%8===2)tube(drape(i,2.52),[x,2.65,drape(i,2.52)[2]],.009);
        }
        if(p.x>19){
          tube([.523,.08,-.042],[.523,2.24,-.042],.018,c);
          tube([.368,2.21,-.042],[.59,2.21,-.042],.014,c);
          pot(.399,1.794,-.042,[[0,.017],[.037,.017],[.051,.023],[.071,.052],[.081,.061],[.097,.063],
            [.291,.063],[.307,.061],[.318,.056],[.352,.024],[.41,.01]],'#a5b7ac',GLASS,20);
          B(.399,1.984,.022,.088,.108,.003,'#dcdcc7',PAPER);
          for(let j=0;j<5;j++)B(.399,1.952+.013*j,.025,j===4?.063:.033,.004,.002,'#4a675f');
          tube([.4,1.8,-.042],[.332,.664,.273],.005,c);
          pot(.523,.037,-.042,[[0,.092],[.041,.067],[.114,.028]],iron);
          for(const s of [-1,1])tube([.523,.093,-.042],[.523+s*.116,.043,.067],.019,c);
        }
        break;
      }
      case 'washbasin':
        m.asset('washbasin',[1,1,1],[0,0,-d/2]);break;
      case 'toilet':{
        m.asset(p.type,[1,1,1],[0,0,-d/2]);
        // Use the Seoryeong castings' inner rings so the water meets the ceramic.
        const y=.2515,rx=.092,rz=.100,z=.429-d/2;
        for(let i=0;i<20;i++){
          const p1=i*Math.PI/10,p2=(i+1)*Math.PI/10;
          m.face([[0,y,z],[rx*Math.cos(p2),y,z+rz*Math.sin(p2)],[rx*Math.cos(p1),y,z+rz*Math.sin(p1)]],[0,1,0],'#97a99d',18);
        }break;
      }
      case 'stallDoor':
        m.asset('stallDoor');
        if(p.number===3){
          B(0,1.72,.032,.205,.125,.011,'#a0a690',STEEL);
          m.face([[-.10,1.78,.038],[.10,1.78,.038],[.10,1.66,.038],[-.10,1.66,.038]],
            [0,0,1],'#ffffff',-8,0,[[273,225],[495,225],[495,358],[273,358]].map(([x,y])=>[x/1024,y/512]));
        }else L(0,1.72,.053,.135,.094,String(p.number).padStart(2,'0'),'exit',.035);
        break;
      case 'stallSide':
        B(0,1.164,0,w,1.90,d,'#719186',PAINT);
        B(0,2.122,0,w+.024,.035,d+.008,'#a5afa1',STEEL);
        B(0,.216,0,w+.015,.024,d,'#667875',STEEL);
        for(const z of [d*.36,-d*.36]){
          B(0,.11,z,.038,.22,.044,'#939b8e',STEEL);
          B(0,.026,z,.091,.052,.09,iron,STEEL);
        }break;
      case 'stallJamb':
        // Continuous cap channel above the swinging leaves.
        if(p.x<4){
          const wash=WORLD.washroom;
          B(wash.centres[1]-p.x,2.179,0,wash.pitch*3+.084,.069,.081,'#aeb6a8',STEEL);
        }
        for(const x of [-1,1])B(x*(w/2-.01),1.177,.045,.019,1.928,.012,'#485950',STEEL);
        B(0,.037,0,.094,.043,.092,'#4b5148',STEEL);
        B(0,1.16,0,w,1.91,d,'#829689',PAINT);
        B(0,2.127,0,w,.03,d+.013,'#a8afa4',STEEL);
        B(0,.108,0,.045,.216,.042,'#8f9a8c',STEEL);break;
      case 'rollHolder':
        B(0,.77,-.032,.20,.14,.08,'#777f79',STEEL);
        B(0,.79,.013,.205,.045,.115,'#a9aba0',STEEL);
        B(0,.738,.046,.15,.085,.055,'#d4d0b6',PAPER);
        B(0,.67,.078,.136,.083,.008,'#c9c5aa',PAPER);break;
      case 'washDrain':
        B(0,.011,0,w,.018,d,'#676f67',STEEL);
        for(let i=-3;i<=3;i++)B(0,.022,i*.024,w*.72,.006,.009,dark,STEEL);break;
      case 'lightSwitch':{
        const z=d*.5;
        B(0,y,0,w+.009,.161,d,'#6b6b5b',STEEL);
        B(0,y,z,w,.15,.015,'#c5bea6',PAINT);
        B(0,y,z+.009,.055,.093,.009,'#565b51',PLAIN);
        B(0,y-.003,z+.018,.048,.078,.013,'#e1d6b8',PAINT);
        B(0,y-.024,z+.027,.024,.006,.003,'#cfa06b',PLAIN,.47);
        B(0,y+.053,z+.011,.019,.008,.004,'#97b59a',PLAIN,-1);
        for(const yy of [-.063,.065])B(0,y+yy,z+.012,.008,.005,.003,'#777a70',STEEL);
        break;
      }
      case 'washMirror':{
        const z=d/2+.012,mid=1.73,low=1.22,high=2.24;
        B(0,mid,0,w,high-low,d,'#4f615d',STEEL);
        mirrorFace(p,z,half-.04,low+.028,high-.028,14);
        B(0,mid,z+.004,.012,high-low-.045,.008,'#868e83',STEEL);
        B(0,low-.015,.065,w+.07,.035,.16,'#8d988d',STEEL);
        B(0,high+.116,.009,1.12,.104,.095,'#43524f',STEEL);
        B(0,high+.104,.064,1.00,.042,.033,'#f0dcad',PLAIN,-.85);
        for(const x of [-1.353,1.353]){
          m.asset('dispense',[1,1,1],[x,1.283,.104]);
        }break;
      }
      case 'janitorRack':{
        B(0,1.265,-.31,.082,.554,.238,'#6c7569',STEEL);
        for(const x of [-.308,.315]){
          B(x,1.256,-.174,.463,.613,.077,'#918f79',STEEL);
          for(let j=0;j<6;j++)B(x,1.07+j*.069,-.129,.32,.031,.018,'#474e45',STEEL);
        }
        for(const x of [-.212,.15])tube([x,.046,.094],[x,.673,.094],.029);
        B(0,.35,-.085,.97,.70,.28,'#7f8879',STEEL);
        B(0,.705,-.06,1.02,.046,.34,'#a1a597',STEEL);
        B(0,.731,-.046,.81,.012,.22,'#58645b',STEEL);
        for(const x of [-.39,.39])B(x,.764,-.041,.074,.076,.32,'#a7ab9d',STEEL);
        B(.38,1.34,-.19,.036,1.16,.04,'#6f7d72',STEEL);
        m.beam([.38,.88,-.19],[.38,.88,.025],.025,'#8e9a8e',STEEL);
        m.beam([-.52,.08,.12],[-.69,1.52,-.17],.019,'#927856',WOOD);
        B(-.52,.079,.12,.29,.09,.12,'#767562',FABRIC);
        break;
      }
      case 'mirror':{
        if(!p.room?.startsWith('corridor')){
          B(0,1.43,0,w,1.60,Math.max(d,.1),trim,STEEL);B(0,1.43,d/2+.018,w-.10,1.51,.025,'#8ba6aa',GLASS,.17);break;
        }
        const low=.22,high=2.33,mid=(low+high)/2,z=d/2+.019;
        B(0,mid,0,w,high-low,d,'#615346',WOOD);
        B(0,mid,z-.011,w-.048,high-low-.050,.018,'#3c403c',STEEL);
        const h=(w-.077)/2;
        mirrorFace(p,z,h,low+.04,high-.04,13);
        for(const side of [-1,1])for(const y of [low+.18,high-.19])
          B(side*(w/2-.029),y,z+.006,.057,.046,.013,'#a89f86',STEEL);
        break;
      }
      case 'board':
        facultyClock(m,d*.5);
        if(p.room==='class1c'){
          let prev=[1.47,1.586,.103];
          for(let j=1;j<68;j++){
            const r=j*.0033;
            const next=[1.47+r*Math.cos(j*.48),1.586+r*Math.sin(j*.48),.103];
            m.beam(prev,next,.005,'#d4c8ab',CHALK,4);prev=next;
          }
          for(let i=0;i<39;i++){
            const x=-1.69+(i%10)*.301+.037*Math.sin(i*13),h=1.349+Math.floor(i/10)*.191+.036*Math.cos(i*4);
            for(let k=0;k<4;k++)m.beam([x+k*.042,h,.101],[x+k*.044+.029,h+.121,.101],.004,'#c4c6aa',CHALK,4);
            m.beam([x-.02,h+.112,.104],[x+.181,h+.012,.104],.005,'#dcddc8',CHALK,4);
          }
        }
        B(0,2.275,0,w+.14,.084,.193,'#665039',WOOD);
        B(0,1.07,.042,w+.16,.041,.231,'#5b4737',WOOD);
        for(const s of [-1,1]){
          B(s*half,1.665,.026,.046,1.19,.145,'#987454',WOOD);
          B(s*(half-.117),2.111,.104,.039,.039,.022,s<0?'#ad704f':'#b2b191');
        }
        if(p.room!=='music'){
          const x=w*.315;
          B(x,1.67,.097,.008,.913,.006,'#879481',PAPER);
          for(let i=0;i<5;i++)B(x+w*.084,2.024-i*.111,.099,w*.139,.008,.004,'#798e7d',PAPER);
          const classTitle={class1a:'자 율 학 습',science:'실 험 일 지',art:'석 고 소 묘'};
          if(classTitle[p.room]){
            L(-.11*w,1.922,.099,w*.359,.209,classTitle[p.room],'chalkMark',.015);
            L(x+w*.076,2.086,.10,.423,.086,'당 번','chalkMark',.015);
            if(p.room==='class1a')L(x+w*.082,1.97,.107,.45,.099,'김 서 윤','chalkMark',.015);
            for(let i=0;i<3;i++)B(-.11*w,1.798-i*.008,.098,w*(.330-i*.053),.005,.003,'#889785',CHALK);
          }
        }
        B(0,1.67,0,w,1.1,d,oak,WOOD);B(0,1.67,d/2+.015,w-.09,1.0,.02,'#35584c',CHALK);
        B(0,1.10,d/2+.045,w+.07,.07,.15,oak,WOOD);
        for(let i=0;i<4;i++)m.beam([-w*.22+.159*i,1.148,d/2+.068],[-w*.22+.159*i+.112,1.148,d/2+.065],.014,
          ['#e7daba','#bc7463','#e7daba','#d6b177'][i],CHALK);
        if(p.room!=='music'){
          B(w*.31,1.148,d/2+.066,.192,.028,.080,'#948771',FABRIC);
          B(w*.31,1.181,d/2+.066,.184,.039,.078,'#724639',WOOD);
        }
        if(p.room==='music'){
          const z=d/2+.029,staff='#9ba899';
          for(let i=0;i<5;i++)B(0,1.68+i*.064,z,w*.81,.008,.004,staff);
          for(const [i,step] of [4,3,4,3,4,0,2,1,-1].entries()){
            const x=w*(-.32+i*.066),y=1.696+step*.032;
            B(x,y,z+.005,.052,.028,.005,'#c2c6b1');B(x+.024,y+.06,z+.005,.009,.12,.005,'#bdc2ac');
          }
        }
        break;
      case 'speaker':
        B(0,(y||2.58)+.021,-.029,w+.046,.476,d*.98,'#514333',WOOD);
        B(0,(y||2.58)-.163,.095,.071,.024,.024,'#b59f72',STEEL);
        B(0,y||2.58,0,w,.4,d,'#6e7263',STEEL);
        for(let j=0;j<6;j++)B(0,(y||2.58)-.12+j*.05,d/2+.01,w*.78,.015,.013,dark);break;
      case 'stairs':{
        const n=9;for(let i=0;i<n;i++){
          const h=.11*(i+1),z=-d/2+d*(i+.5)/n;
          B(0,h/2,z,w,h,d/n+.002,'#8e978a',TILE);B(0,h+.006,z-d/n*.43,w,.012,.048,'#c3bb86',STEEL);
        }break;
      }
      case 'payphone':
        m.asset('schoolPhone',[1,1,1],[0,.846,0]);
        m.front('telephone',0,1.797,-.123,.491,.133,'#ffebc1',.27);
        m.front('lcd',.072,1.496,.172,.178,.048,'#dcffbf',.56);
        for(let j=0;j<12;j++)m.front('key'+j,.072+(j%3-1)*.059,1.414-.051*Math.floor(j/3),.1835,.037,.031);
        B(0,1.898,.084,.487,.028,.109,'#ffe4a1',PLAIN,1.2);
        for(const side of [-1,1])tube([side*.175,.06,-.124],[side*.175,.974,-.124],.012,trim);
        break;
      case 'gate':
        for(const side of [-1,1]){
          // The fixed jamb has a return all the way through the outer wall.
          B(side*1.261,1.25,-.161,.139,2.5,.36,'#344641',STEEL);
          B(side*1.264,1.26,.053,.104,2.52,.26,'#2f3933',STEEL);
        }
        B(0,2.503,-.08,2.63,.109,.53,'#303f38',STEEL);
        B(0,.007,-.033,2.4,.014,.584,'#716e5f',STEEL);
        for(const z of [-.15,-.111,.119,.161])B(0,.016,z,2.38,.005,.011,'#484b44',STEEL);
        B(0,2.64,-.045,1.102,.308,.122,'#273c33',STEEL);
        L(0,2.64,.02,1.02,.24,'비상구','exit',.45);break;
      case 'plinth':{
        B(0,.417,0,w*.875,.814,d*.875,'#6b4933',WOOD);
        for(const s of [-1,1])for(const k of [-1,1])B(s*w*.414,.437,k*d*.414,.053,.794,.053,'#98704e',WOOD);
        slab(0,.079,0,w,d,.078,'#533b2a',WOOD);
        slab(0,.114,0,w-.028,d-.028,.039,'#8a674a',WOOD);
        slab(0,.821,0,w-.044,d-.044,.055,'#543d2c',WOOD);
        slab(0,.876,0,w,d,.062,'#90694a',WOOD);
        const scale=p.z<3?.81:1.10;
        m.asset('plasterStudy',[scale,scale,scale],[0,.876,0]);
        break;
      }
      case 'easel':{
        for(const s of [-1,1])m.beam([s*w*.42,.018,d*.43],[s*w*.12,1.89,-d*.11],.039,oak,WOOD);
        m.beam([0,.018,-d*.47],[0,1.72,-d*.09],.043,oak,WOOD);
        m.beam([-w*.34,.59,d*.25],[w*.34,.59,d*.25],.037,'#745d42',WOOD);
        slab(0,.803,d*.30,w*.86,d*.25,.067,'#82694b',WOOD);
        const hw=w*.35,lo=.80,hi=1.72,zLow=d*.28,zHigh=d*.045;
        const sheet=[[-hw,hi,zHigh],[hw,hi,zHigh],[hw,lo,zLow],[-hw,lo,zLow]];
        m.print('charcoal'+(p.z<2?0:p.z>3?2:1),sheet,[0,.2,.98],'#f2e8d0',.035);
        B(0,1.65,-.098,.073,.753,.065,'#775537',WOOD);
        m.beam([-w*.30,.282,d*.36],[w*.30,.282,d*.36],.022,oak,WOOD);
        m.face(sheet.map(([x,y,z])=>[x,y,z-.018]),[0,-.20,-1],'#9f906f',WOOD);
        for(const s of [-1,1])m.beam([s*hw,lo,zLow],[s*hw,hi,zHigh],.014,'#806c53',WOOD);
        B(0,hi+.014,zHigh,.14,.046,.084,trim,STEEL);
        B(0,hi-.034,zHigh+.018,.14,.057,.019,'#544d40',STEEL);
        for(const x of [-.046,.046])B(x,hi-.029,zHigh+.03,.018,.018,.005,'#c6b89a',STEEL);
        m.beam([-.128,.813,zLow+.051],[.196,.813,zLow+.051],.01,'#3b312c',CHALK,10);
        for(let i=0;i<3;i++)B(-.255+i*.042,.811,zLow+.065,.034,.017,.022,['#964637','#363634',cream][i],CHALK);
        break;
      }
      case 'cloth':
        m.asset('foldedLinen',[1,1,1],[0,y,0]);break;
      case 'heart':
        m.asset('cardiacInsert',[1.55,1.55,1.55],[0,y,0]);break;
      case 'notebook':
        m.asset('notebook',[w/.37,1,d/.26],[0,y,0]);break;
    }
  }
  const rise=WORLD.floorHeight;
  function floorSurface(m,r,y,up,color,material,cutStairs){
    const cuts=cutStairs?WORLD.stairs.filter(h=>h.x1<r.x2 && h.x2>r.x1 && h.z1<r.z2 && h.z2>r.z1):[];
    const xs=[r.x1,r.x2,...cuts.flatMap(h=>[Math.max(r.x1,h.x1),Math.min(r.x2,h.x2)])].sort((a,b)=>a-b);
    const zs=[r.z1,r.z2,...cuts.flatMap(h=>[Math.max(r.z1,h.z1),Math.min(r.z2,h.z2)])].sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x1=xs[i-1],x2=xs[i],z1=zs[j-1],z2=zs[j],x=(x1+x2)/2,z=(z1+z2)/2;
      if(x2-x1<.001||z2-z1<.001||cuts.some(h=>x>h.x1 && x<h.x2 && z>h.z1 && z<h.z2))continue;
      m.face([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],[0,up?1:-1,0],color,material);
    }
  }
  // Pinned timetable, faded club notices and a small class photo. Everything
  // sits against an unbroken section of wall clear of the investigation spots.
  function noticeCase(m,text){
    const {box:B,label:L}=m;
    B(0,1.754,.125,2.312,1.22,.098,'#674e39',WOOD);
    B(0,1.754,.18,2.195,1.116,.017,'#3e5950',FABRIC);
    B(0,1.151,.178,2.346,.057,.128,'#987553',WOOD);
    L(0,2.146,.193,.886,.177,text,'paper',.022);
    for(let i=0;i<5;i++){
      if((i===1||i===3)&&(text==='학 교 소 식'||text==='교 내 행 사')){
        const x=(i-2)*.413;
        m.front('poster'+(i===3?1:0),x,1.662,.214,.386,.575);
        B(x,1.926,.22,.023,.021,.016,'#883920',STEEL);
        continue;
      }
      const x=(i-2)*.413,y=1.654+.046*Math.sin(i*5);
      B(x,y,.196,.349,.563,.009,[cream,'#b3b79c','#b8a487','#d7c4ad','#a9b5a3'][i],PAPER);
      B(x,y+.198,.205,.243,.025,.006,i%2?'#7f4734':'#5a6255');
      if(i===2){
        B(x,y+.021,.205,.303,.194,.009,'#4e544c',PAPER);
        for(let j=0;j<6;j++)B(x+(j-2.5)*.045,y+.024,.211,.023,.039,.004,'#ada490',PAPER);
      }
      for(let j=i===2?5:0;j<8;j++)B(x-.009,y+.123-.048*j,.204,j%3?.246:.198,.008,.006,'#756e59',PAPER);
      if(i===0||i===4)for(let j=-2;j<=2;j++)B(x+.062*j,y-.046,.207,.005,.346,.005,'#777962');
      B(x,y+.251,.209,.025,.023,.017,i%2?'#a3422a':'#36534a',STEEL);
    }
  }
  const portals=[null,corridorOpenings(WORLD.floors[1]),corridorOpenings(WORLD.floors[2])];
  const foyer=WORLD.floors[1].rooms.find(r=>r.id==='entrance');
  const foyerCut=foyer.z1+.29;
  const foyerDoor=WORLD.floors[1].doors.find(d=>d.room===foyer.id);
  const gate=WORLD.floors[1].props.find(p=>p.type==='gate');
  function buildFloor(plan,floor){
    // Smaller floor cells let the existing frustum tests skip the furniture
    // behind a wall without splitting every prop into its own draw call.
    const groups=batches?new Map():null;
    const m=meshBuilder('floor',.5,groups),g=meshBuilder(),{box:B,set:S,label:L,face:F}=m;
    const washroom=plan.rooms.find(r=>r.id==='restroom');
    function glazing(x,y,z,w,h,color){
      g.face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],[0,0,1],color,12);
    }
    for(const r of plan.rooms){
      const cx=(r.x1+r.x2)/2,w=r.x2-r.x1;
      const hall=r.id.startsWith('corridor');
      const boards=['music','art','class1a','class1b','class1c','class2a','empty2','broadcast'].includes(r.id);
      const c=hall?'#b4ad98':boards?'#987957':'#a7aa99';
      S();floorSurface(m,r,0,true,r===washroom?'#9d9c89':c,boards?BOARDS:TILE,floor===2);
      floorSurface(m,r,3.2,false,'#b9beaf',CEILING,floor===1);
      if(!hall && !/^(stairs|east)/.test(r.id)){
        const depth=r.z2-r.z1,cz=(r.z1+r.z2)/2;
        for(const s of [-1,1]){
          const z=cz+s*(depth/2-.165);
          B(cx,3.039,z,w-.15,.301,.195,'#a2a89b',PLASTER);
          B(cx,2.889,z,w-.15,.034,.207,'#777f73',PAINT);
        }
        for(const x of [r.x1+.154,r.x2-.154]){
          B(x,3.068,cz,.19,.256,depth-.26,'#919886',PLASTER);
          for(const z of [r.z1+.161,r.z2-.161]){
            B(x,1.984,z,.196,1.79,.196,'#9ea694',PLASTER);
            B(x,.595,z,.205,1.035,.204,enamel,PAINT);
            B(x,1.11,z,.217,.054,.221,'#7e8069',WOOD);
          }
        }
      }
      if(hall){
        for(const z of [r.z1+.23,r.z2-.23])B(cx,.0025,z,w-.15,.005,.12,'#61796c',TILE);
        for(const z of [r.z1+.24,r.z1+.32])B(cx,3.15,z,w-.22,.043,.044,'#898d7c',STEEL);
        for(let x=r.x1+1;x<r.x2;x+=3.5)B(x,3.13,r.z1+.28,.082,.068,.18,'#727c74',STEEL);
      }
    }
    for(const r of plan.rooms){
      if(!['class1a','class1b','class2a'].includes(r.id))continue;
      S(r.x2-.071,5.95,-Math.PI/2);
      if(groups)m.interior(portals[floor].get(r.id));
      m.asset('wallFan',[1,1,1],[0,2.55,0]);
      if(groups)m.interior(null);
    }
    // Subtract each actual window aperture from every overlapping wall band.
    // Terminate inside the slab. A first-floor wall cap at exactly 3.4 m
    // otherwise fights the science room floor when both stories are drawn.
    const bands=[[0,.104,.18,trim,STEEL],[.104,1.07,.15,enamel,PAINT],[1.07,1.13,.178,'#79867a',WOOD],[1.13,3.04,.14,wall,PLASTER],[3.04,rise-.024,.16,'#93998b',PLASTER]];
    const washFinish=[[0,.085,'#374a41',STEEL],[.085,3.2,'#a1ab99',GLAZED_TILE]];
    for(const s of plan.walls){
      const alongX=s.z1===s.z2, line=alongX?s.z1:s.x1;
      const washSide=!washroom?0:line===(alongX?washroom.z1:washroom.x1)?1:
        line===(alongX?washroom.z2:washroom.x2)?-1:0;
      const from=alongX?Math.min(s.x1,s.x2):Math.min(s.z1,s.z2), end=alongX?Math.max(s.x1,s.x2):Math.max(s.z1,s.z2);
      const holes=plan.windows.filter(o=>(o.axis==='x')===alongX && Math.abs((alongX?o.z:o.x)-line)<.02).map(o=>{
        const center=alongX?o.x:o.z;
        return {from:Math.max(from,center-o.width/2),to:Math.min(end,center+o.width/2),bottom:o.sill,top:o.head};
      }).filter(o=>o.from<o.to);
      // Only the render mesh opens. The simulation ends at the handles.
      if(floor===1 && alongX && line===foyer.z2 && from<gate.x && end>gate.x)
        holes.push({from:gate.x-1.22,to:gate.x+1.22,bottom:0,top:2.48});
      const parts=[...new Set([from,end,...holes.flatMap(o=>[o.from,o.to])])].sort((a,b)=>a-b);
      for(let i=1;i<parts.length;i++){
        const center=(parts[i-1]+parts[i])/2,length=parts[i]-parts[i-1];
        const hole=holes.find(o=>center>o.from && center<o.to);
        S(alongX?center:line,alongX?line:center,alongX?0:Math.PI/2);
        for(const [low,hi,depth,c,mat] of bands){
          const chunks=hole?[[low,Math.min(hi,hole.bottom)],[Math.max(low,hole.top),hi]]:[[low,hi]];
          for(const [bot,top] of chunks)if(top>bot+.0001)B(0,(top+bot)/2,0,length,top-bot,depth,c,mat);
        }
        if(!washSide)continue;
        const a=Math.max(parts[i-1],alongX?washroom.x1:washroom.z1);
        const b=Math.min(parts[i],alongX?washroom.x2:washroom.z2);
        if(b<=a)continue;
        // Face only the washroom, across the same door/window cuts as the structure.
        const surface=line+washSide*.095,normal=alongX?[0,0,washSide]:[washSide,0,0];
        const point=(u,y)=>alongX?[u,y,surface]:[surface,y,u];
        S();
        for(const [low,high,tone,material] of washFinish){
          const strips=hole?[[low,Math.min(high,hole.bottom)],[Math.max(low,hole.top),high]]:[[low,high]];
          for(const [bot,top] of strips)if(top>bot+.0001){
            F([point(a,bot),point(b,bot),point(b,top),point(a,top)],normal,tone,material);
          }
        }
      }
    }
    if(floor===1){
      S(2.28,10.95);noticeCase(m,'학 교 소 식');
      S(4.12,11.021);
      m.asset('hallClock',[1,1,1],[0,2.055,0]);
      clockDial(m,'regulator',2.055,.226,.219);
      S(1.918,7.2);noticeCase(m,'당 번 표');
      S(17.45,5.51,Math.PI/2);noticeCase(m,'보 건 소 식');
      // A tumbling-E chart just past the medicine cupboard.
      S(25.35,3.743,-Math.PI/2);
      B(0,1.749,.101,.594,.908,.032,'#796549',WOOD);
      B(0,1.749,.122,.556,.866,.018,'#decfa8',PAPER);
      for(let i=0;i<7;i++)for(let j=0;j<3+i;j++){
        const r=.122/(1+i*.49),x=(j-1-i*.5)*r*1.32,h=2.026-1.23*Math.log(1+.45*i)*.43;
        const dir=(j*7+i*5+j*i)%4,turn=dir*Math.PI/2;
        function mark(a,b,u,v){
          B(x+r*(a*Math.cos(turn)-b*Math.sin(turn)),h+r*(a*Math.sin(turn)+b*Math.cos(turn)),.133,
            r*(dir%2?v:u),r*(dir%2?u:v),.003,dark,PLAIN);
        }
        mark(-.368,0,.166,1);
        for(const y of [-.414,0,.414])mark(.072,y,.734,.172);
      }
      S(31.7,3.62,Math.PI/2);noticeCase(m,'학 급 소 식');
      S(31.7,4.967,-Math.PI/2);noticeCase(m,'방 송 순 서');
      S(10.3,14.09,-Math.PI/2);noticeCase(m,'교 내 행 사');
      S(2.014,7.2,Math.PI);
      B(0,1.462,.134,.682,.839,.092,'#76867c',STEEL);
      B(0,1.466,.184,.629,.775,.034,'#a5ac97',STEEL);
      B(0,1.173,.208,.405,.083,.026,dark);
      L(0,1.622,.206,.439,.129,'손 을 씻 자','exit',.018);
      for(let j=0;j<3;j++)B(0,1.091,.219+j*.012,.282,.166-j*.018,.012,'#ded7bf',PAPER);
      S(0,3.77,Math.PI/2);
      for(const y of [.208,.323]){
        B(0,y,.147,4.494,.029,.028,'#7e8d86',STEEL);
        for(const x of [-1.99,-.41,.41,1.99])B(x,y,.134,.043,.057,.091,iron,STEEL);
      }
    }else{
      S(11.25,3.622,-Math.PI/2);noticeCase(m,'합 창 부');
      S(28.45,5.693,-Math.PI/2);noticeCase(m,'실 험 수 칙');
      S(37.45,3.644,Math.PI/2);noticeCase(m,'학 급 소 식');
    }
    // Leave the full width of the parked sliding leaves clear. Upstairs
    // two leaves meet between art and science, so use the end wall there.
    for(const [x,z,yaw] of [[17.14,7.2,0],floor===1?[31.58,7.2,0]:[WORLD.width,8.095,-Math.PI/2]]){
      S(x,z,yaw);
      m.asset('fireCabinet',[1,1,1],[0,.28,.096]);
      m.front('hose',0,1.02,.138,.18,.69);
      m.front('inspection',0,1.625,.143,.13,.038);
      m.front('press',.202,1.721,.165,.056,.026);
      B(0,2.481,.13,.03,1.063,.029,'#727c71',STEEL);
      turned(m,0,2.52,.133,[[0,.126],[.052,.137],[.089,.125],[.108,.08],[.111,0]],'#8a4737',STEEL,true,16);
    }
    for(const win of plan.windows){
      const {width:w,sill,head}=win, y=(sill+head)/2,h=head-sill;
      const yard=win.kind==='yard',inside=win.kind==='classroom',tone=inside?'#675640':'#526e6b';
      const yaw=win.yaw??(win.axis==='x'?0:Math.PI/2);
      S(win.x,win.z,yaw);g.set(win.x,win.z,yaw);
      const frameMaterial=inside?WOOD:STEEL;
      if(yard){
        // Window-bay pilasters carry the cross beams and old heating pipes.
        const x=w/2+.247;
        if(!plan.lights.some(l=>l.room===win.room && Math.abs(l.x-(win.x-x))<.85))
          B(x,3.051,1.877,.265,.273,3.6,'#818d81',PLASTER);
        B(x,1.984,.131,.259,1.892,.176,'#9ba393',PLASTER);
        B(x,.547,.131,.264,1.094,.178,enamel,PAINT);
        B(x,1.114,.137,.275,.067,.191,'#777967',WOOD);
        for(const y of [.211,.338])B(0,y,.166,4.12,.034,.036,'#63726b',STEEL);
        if(plan.windows.filter(q=>q.kind==='yard').indexOf(win)%2===0){
          for(const y of [.225,.644])B(.28,y,.191,1.68,.076,.084,'#566660',STEEL);
          for(let j=-6;j<=6;j++)m.asset('heaterFin',[1,1,1],[.28+j*.114,.18,.231]);
          B(.28,.677,.22,1.476,.027,.17,'#a3a28b',STEEL);
          B(1.152,.469,.191,.038,.344,.037,'#857058',STEEL);
          B(1.152,.59,.23,.118,.026,.092,'#864438',STEEL);
        }
      }
      for(const s of [-1,1])B(0,sill+.079,.081*s,w-.12,.016,.022,'#8d8e7c',STEEL);
      if(win.kind==='outside' && win.room==='class1c'){
        B(0,2.527,.166,w+.06,.081,.079,'#51483a',STEEL);
        for(let i=0;i<13;i++)B(0,2.452-.058*i,.196,w-.01,.032,.076,'#716755',STEEL);
        for(const s of [-1,1])B(.34*w*s,2.101,.24,.009,.761,.009,'#655e51',FABRIC);
      }else if(win.kind==='outside' && win.room==='empty2'){
        for(const [i,h] of [1.12,1.55,1.925,2.26].entries()){
          const delta=.09*Math.cos(i*4);
          B(0,h,.221,w+.36,.19,.066,i%2?'#6d5138':'#906440',WOOD);
          for(const s of [-1,1])B(s*(w/2+.066),h+delta*.55,.262,.026,.026,.018,dark,STEEL);
        }
      }else if(win.kind==='outside' && ['class1a','class1b','class2a','music'].includes(win.room)){
        const rail=w/2+.16,metal='#7c806e';
        m.beam([-rail,2.77,.253],[rail,2.77,.253],.017,metal,STEEL,8);
        for(const s of [-1,1]){
          const x=s*(rail-.025);
          B(x,2.77,.09,.059,.104,.038,metal,STEEL);
          m.beam([x,2.77,.09],[x,2.77,.253],.015,metal,STEEL,6);
          B(s*rail,2.77,.253,.024,.045,.045,'#918b6c',STEEL);
          if(groups)m.interior(portals[floor].get(win.room));
          m.asset('schoolCurtain',[-s,1,1],[s*(w/2+.08),2.77,.253]);
          if(groups)m.interior(null);
        }
      }else if(!inside && !win.clerestory && !yard){
        B(0,head+.091,.225,w+.445,.038,.045,'#5e635a',STEEL);
        for(const s of [-1,1]){
          B(s*w*.481,head+.091,.15,.043,.069,.192,'#656d67',STEEL);
          // Uneven folds at the two ends of the curtain rail.
          const bottom=sill-.11+(s>0?.027:0);
          for(let j=0;j<9;j++){
            const u=side=>s*(w/2+.136-(j+side)*.056);
            const t=j%2?.066:-.066;
            F([[u(0),bottom,.243+t],[u(1),bottom,.243-t],[u(1),head+.076,.243-t],[u(0),head+.076,.243+t]],
              [s*(j%2?.87:-.87),0,.493],j%2?'#717965':floor===1?'#aaa68b':'#94a198',FABRIC);
          }
        }
      }
      for(const side of [-1,1])B(side*(w/2-.032),y,0,.064,h,.20,tone,frameMaterial);
      B(0,head-.031,0,w,.062,.20,tone,frameMaterial);
      // The reveal runs through the single wall. Separate casing and sill lips
      // sit on each room face so the window retains depth from either approach.
      B(0,sill+.017,0,w+.07,.078,.30,inside?'#8b7559':'#8c9b91',frameMaterial);
      if(inside)for(const zFace of [-.112,.112]){
        for(const side of [-1,1])B(side*w/2,y,zFace,.067,h+.046,.029,'#927d60',WOOD);
        B(0,head,zFace,w+.07,.055,.029,'#927d60',WOOD);
      }
      B(0,sill+.068,0,w-.09,.023,.066,'#3f4842',STEEL);
      const divs=inside?(w>2.2?2:1):Math.max(2,Math.round(w/1.18));
      for(let j=1;j<divs;j++)B(w*(j/divs-.5),y,.018,.029,h-.08,.051,tone,frameMaterial);
      if(inside){
        B(w/2-.068,sill+.30,-.026,.054,.143,.051,'#887b5d',STEEL);
      }else B(0,head-h*.23,.024,w-.08,.029,.05,'#607b78',STEEL);
      if(win.clerestory){
        F([[-w/2+.05,sill+.046,0],[w/2-.05,sill+.046,0],[w/2-.05,head-.046,0],[-w/2+.05,head-.046,0]],[0,0,1],'#9faea1',17,.06);
      }else glazing(0,y,0,w-.10,h-.1,yard?'#779196':'#8e9f97');
    }
    for(const d of plan.doors){
      const dir=Math.atan2(d.normalX,d.normalZ),w=d.width;
      S(d.x,d.z,dir);g.set(d.x,d.z,dir);
      const localSign=(d.axis==='x'?Math.cos(dir):-Math.sin(dir));
      const side=(d.slide||-1)*Math.sign(localSign||1);
      B(0,2.978,0,w,.796,.16,wall,PLASTER);
      B(0,2.57,0,w+.12,.09,.22,oak,WOOD);B(0,2.25,0,w+.14,.12,.29,'#634e39',WOOD);
      for(const v of [-1,1]){
        B(v*(w/2-.023),1.275,0,.112,2.55,.255,'#715b43',WOOD);
        B(v*(w/2+.014),1.14,.144,.087,2.28,.074,'#937b59',WOOD);
      }
      glazing(0,2.41,0,w-.10,.23,'#788b88');
      B(0,2.42,0,.038,.24,.06,oak,WOOD);
      B(0,.012,0,w,.024,.26,'#897e68',STEEL);
      for(const z of [-.05,.038])B(0,.026,z,w,.013,.017,'#44483f',STEEL);
      const leaf=w*.52, xx=side*(w/2+leaf/2+.04);
      B(side*(leaf+.13)*.5,2.25,.158,w+leaf+.23,.067,.095,'#857961',STEEL);
      if(d.room==='restroom')continue;
      for(let k=0;k<2;k++){
        const off=xx+side*(1-k)*.105,z=.119+k*.066, low=1.04,top=2.11;
        B(off,.55,z,leaf,1.03,.055,'#86704f',WOOD);
        B(off,.51,z+.034,leaf-.13,.73,.018,'#6b5c44',WOOD);
        for(const h of [.148,.877,1.028])B(off,h,z+.053,leaf-.084,.034,.033,'#957b56',WOOD);
        for(const a of [-1,1])B(off+a*(leaf*.5-.065),.508,z+.053,.024,.747,.029,'#937553',WOOD);
        B(off,.112,z+.063,leaf-.024,.035,.018,'#534e40',STEEL);
        for(const v of [-1,1])B(off+v*(leaf/2-.033),1.58,z,.066,1.11,.055,oak,WOOD);
        B(off,top+.018,z,leaf,.07,.055,oak,WOOD);
        glazing(off,(low+top)/2,z,leaf-.11,top-low,'#91a197');
        B(off,1.83,z,leaf-.10,.032,.042,oak,WOOD);
        if(k===1 && d.room!=='music'){
          B(off-side*(leaf/2-.090),.96,z+.033,.074,.222,.019,'#342f29',STEEL);
          B(off-side*(leaf/2-.090),.96,z+.048,.041,.169,.017,'#b8a477',STEEL);
        }
      }
    }
    for(const s of plan.signs){
      S(s.x,s.z,s.yaw);
      if(s.type==='room'){
        // One enamel blade. The same lettering faces visitors from either end of the hall.
        B(0,s.y+.095,0,.13,.28,.065,'#545b52',STEEL);
        B(0,s.y+.212,.52,.059,.052,1.092,'#64685b',STEEL);
        B(0,s.y,.552,.068,.386,1.05,'#655f4f',STEEL);
        const cx=s.x+Math.sin(s.yaw)*.552,cz=s.z+Math.cos(s.yaw)*.552;
        for(const side of [-1,1]){
          S(cx,cz,s.yaw+side*Math.PI/2);
          L(0,s.y,.0355,1.018,.352,s.text,'room',.12);
        }
      }else if(s.type==='direction'){
        B(0,s.y,.028,1.05,.386,.068,'#515a50',STEEL);
        L(0,s.y,.065,1.018,.352,s.text,s.type,.26);
      }else{
        B(0,s.y,.028,.81,.302,.068,'#515a50',STEEL);
        L(0,s.y,.065,.78,.268,s.text,'landing',.26);
      }
    }
    for(const [i,light] of plan.lights.entries()){
      S(light.x,light.z);const warm=(i%4===1||i%7===2);
      const len=1.22;
      B(0,3.135,0,len+.13,.11,.32,'#657169',STEEL);
      B(0,3.074,0,len+.08,.035,.27,'#b9c6b1',STEEL);
      for(const s of [-1,1]){
        B(s*.617,3.048,0,.069,.081,.228,'#918e78',STEEL);
        B(0,3.062,s*.154,1.322,.063,.019,'#818975',STEEL);
      }
      for(const z of [-.063,.063])B(0,3.045,z,len,.047,.044,warm?'#efddba':'#d3e5d9',PLAIN,-1.23);
    }
    const movable=new Set(['mannequin','notebook','heart','cloth']);
    for(const p of plan.props){
      if(movable.has(p.type)||p.type==='stallDoor')continue;
      m.interior(portals[floor].get(p.room));
      S(p.x,p.z,p.yaw);furniture(m,p);
      if(p.type==='medical'){
        g.set(p.x,p.z,p.yaw);
        for(const x of [-.247,.247])glazing(x,1.278,.202,.412,1.112,'#b1c7bb');
      }
      if(p.type==='specimenCase'){
        g.set(p.x,p.z,p.yaw);
        for(const x of [-.409,.409])glazing(x,1.409,.318,.726,1.445,'#98ad9e');
      }
    }
    return {opaque:m.finish(portals[floor]),glass:g.finish(),placements:uploadPlacements(groups)};
  }
  function buildStairs(){
    const m=meshBuilder(true),{box:B,beam,face:F}=m;
    const railWood='#795f45',railMetal='#68796d',concrete='#7e877e';
    // Posts end at the handrail. Horizontal runs also serve the two sides
    // of the turn, but never cross a walking lane on the half landing.
    function railing(x1,z1,y1,x2,z2,y2){
      const span=Math.hypot(x2-x1,z2-z1),count=Math.max(1,Math.ceil(span/.27));
      beam([x1,y1+.83,z1],[x2,y2+.83,z2],.023,'#343e3c',STEEL);
      for(const [height,thickness,color,material] of [[.90,.050,railWood,WOOD],[.45,.023,railMetal,STEEL]])
        beam([x1,y1+height,z1],[x2,y2+height,z2],thickness,color,material);
      for(let i=0;i<=count;i++){
        const t=i/count,level=y1+(y2-y1)*t;
        B(x1+(x2-x1)*t,level+.43,z1+(z2-z1)*t,.033,.86,.033,railMetal,STEEL);
        if(i===0||i===count)B(x1+(x2-x1)*t,level+.079,z1+(z2-z1)*t,.086,.144,.086,'#4e605b',STEEL);
      }
    }
    for(const stair of WORLD.stairs){
      const {x1,x2,z1,z2,landing,flights}=stair,[lower,upper]=flights;
      // Both sets of rails share one mesh. Their doors are on opposite
      // sides of the landing, so retain the union of the two openings.
      const id=stair.id==='central'?'stairs':'east';
      const a=portals[1].get(id+'1'),b=portals[2].get(id+'2');
      m.interior({...a,stair:true,gaps:[...a.gaps,...b.gaps]});
      const centerX=(x1+x2)/2,midY=landing.y,slab=.16;
      B(centerX,midY-slab/2,(landing.z1+landing.z2)/2,x2-x1,slab,landing.z2-landing.z1,'#a8a79a',TILE);
      for(const run of flights){
        const w=run.x2-run.x1,x=(run.x1+run.x2)/2;
        const going=(run.topZ-run.bottomZ)/run.steps,lift=run.rise/run.steps,sign=Math.sign(going);
        for(let i=0;i<run.steps;i++){
          const front=run.bottomZ+i*going,back=front+going,y=run.base+(i+1)*lift;
          F([[run.x1,y,front],[run.x2,y,front],[run.x2,y,back],[run.x1,y,back]],[0,1,0],'#a4a394',TILE);
          F([[run.x1,y-lift,front],[run.x2,y-lift,front],[run.x2,y,front],[run.x1,y,front]],[0,0,-sign],concrete,PLASTER);
          B(x,y+.004,front+sign*.036,w-.025,.008,.047,'#bcb48a',STEEL);
          B(x,y+.004,front+sign*.084,w-.025,.008,.023,'#444d45',STEEL);
          for(const side of [-1,1]){
            const edge=side<0?run.x1:run.x2;
            F([[edge,y,front],[edge,y,back],[edge,y-slab,back],[edge,y-lift-slab,front]],
              [side,0,0],concrete,PLASTER);
          }
        }
        const bottom=run.base-slab,top=run.base+run.rise-slab;
        F([[run.x1,bottom,run.bottomZ],[run.x2,bottom,run.bottomZ],[run.x2,top,run.topZ],[run.x1,top,run.topZ]],
          [0,-1,run.rise/(run.topZ-run.bottomZ)],'#7d8981',PLASTER);
        for(const edge of [run.x1+.048,run.x2-.048])
          railing(edge,run.bottomZ,run.base,edge,run.topZ,run.base+run.rise);
      }
      for(const edge of [x1+.048,x2-.048]){
        railing(edge,z1+.05,midY,edge,landing.z2,midY);
        railing(edge,z1+.05,rise,edge,z2,rise);
      }
      railing(x1+.048,z1+.05,midY,x2-.048,z1+.05,midY);
      railing(x1+.048,z1+.05,rise,x2-.048,z1+.05,rise);
      // The two entrances share a threshold in plan and are on separate stories.
      // Guard only the adjacent drop at each level.
      railing(upper.x1+.048,z2,0,upper.x2-.048,z2,0);
      railing(lower.x1+.048,z2,rise,lower.x2-.048,z2,rise);
      for(const edge of [x1,x2])B(edge,rise-.10,(z1+z2)/2,.032,.20,z2-z1,concrete,PLASTER);
      for(const edge of [z1,z2])B(centerX,rise-.10,edge,x2-x1,.20,.032,concrete,PLASTER);
      // From either incoming flight this marker points to the two real runs.
      const text=lower.x1<upper.x1?'1층 ←   → 2층':'2층 ←   → 1층';
      m.set(centerX,0);
      B(0,midY+.58,.086,x2-x1,1.173,.022,'#596f62',PAINT);
      B(0,midY+1.16,.104,x2-x1,.059,.04,'#8b836f',WOOD);
      for(const s of [-1,1]){
        B(s*(x2-x1)*.389,midY+1.12,.116,.042,2.91,.052,'#64746c',STEEL);
        B(s*(x2-x1)*.389,midY+1.844,.132,.237,.268,.106,'#778377',STEEL);
      }
      B(0,midY+1.43,.101,1.05,.27,.044,'#545e52',STEEL);
      m.label(0,midY+1.43,.125,1.02,.24,text,'exit',.21);
      B(0,midY+1.87,.113,.64,.13,.085,'#566057',STEEL);
      B(0,midY+1.86,.165,.54,.078,.052,'#d1d8bd',PLAIN,.50);
      m.set();
    }
    return m.finish();
  }
  function buildYard(){
    // Cull distant buildings and trees in broad groups, keeping the wide
    // corridor views batched while looking away skips most of the yard.
    const m=meshBuilder(true,6),{box:B,face:F,beam}=m;
    const yardWindows=WORLD.floors[2].windows.filter(w=>w.kind==='yard');
    const edge=yardWindows[0]?.z??10.95;
    const yardZ=edge+26, mid=WORLD.width*.53, length=46, width=24, ground=-.43;
    const stripe='#bac1ac',ironwork='#81938c';
    for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
      m.set(mid,yardZ,a);F([[-121,-20,-121],[121,-20,-121],[121,100,-121],[-121,100,-121]],[0,0,1],'#ffffff',15);
    }
    m.set();F([[mid-130,ground,-110],[mid+130,ground,-110],[mid+130,ground,145],[mid-130,ground,145]],[0,1,0],'#62736d',PLASTER,.15);
    B(mid,ground+.011,yardZ,length+5,.02,width+5,'#8c8674',PLASTER,.17);
    const stripeY=ground+.032;
    for(const v of [-1,1])B(mid,stripeY,yardZ+v*width/2,length,.014,.095,stripe,PLAIN,.28);
    for(const x of [mid-length/2,mid,mid+length/2])B(x,stripeY,yardZ,.095,.014,width,stripe,PLAIN,.28);
    for(let i=0;i<28;i++){
      const t=i*2*Math.PI/28,t2=(i+1)*2*Math.PI/28;
      const a1=3.06,a2=3.16;
      F([[mid+Math.cos(t)*a1,stripeY+.01,yardZ+Math.sin(t)*a1],[mid+Math.cos(t2)*a1,stripeY+.01,yardZ+Math.sin(t2)*a1],[mid+Math.cos(t2)*a2,stripeY+.01,yardZ+Math.sin(t2)*a2],[mid+Math.cos(t)*a2,stripeY+.01,yardZ+Math.sin(t)*a2]],[0,1,0],stripe,PLAIN,.26);
    }
    for(const side of [-1,1]){
      const x=mid+side*length/2,back=x+side*1.42, goal='#c3c5b8', gw=4.1;
      for(const z of [yardZ-gw/2,yardZ+gw/2]){
        B(x,ground+1.02,z,.085,2.04,.085,goal,STEEL,.27);
        beam([x,ground+2.04,z],[back,ground+.06,z],.041,ironwork);
        B(x-side*2.55,stripeY,z+(z>yardZ?1.7:-1.7),5.1,.014,.087,stripe,PLAIN,.26);
      }
      B(x,ground+2.04,yardZ,.085,.085,gw+.085,goal,STEEL,.31);
      B(x-side*5.1,stripeY,yardZ,.087,.014,gw+3.4,stripe,PLAIN,.26);
      for(let j=0;j<=8;j++){
        const z=yardZ-gw/2+gw*j/8;beam([x,ground+2.02,z],[back,ground+.04,z],.012,'#83938a');
      }
      for(let j=0;j<=5;j++)B(x+(back-x)*j/5,ground+2.02-j*.39,yardZ,.023,.019,gw,'#83938a');
    }
    // The chain fence and trees belong to the outdoor scene at ground level on both floors.
    for(const fenceZ of [yardZ+width*.5+5.8]){
      for(let x=mid-58;x<mid+61;x+=3.5)B(x,ground+.88,fenceZ,.06,1.78,.06,ironwork,STEEL);
      for(const y of [.55,1.1,1.74])B(mid,ground+y,fenceZ,120,.034,.044,ironwork,STEEL);
    }
    // The other wing faces the playing field at an angle. Its four-storey
    // clock bay stands clear of the tree line in the upstairs gallery.
    m.set(mid+27,yardZ+29,-2.50);
    const concrete='#9baaaa',coping='#59686a';
    B(0,ground+5,-4,45,10,8,concrete,PLASTER);
    B(0,ground+10,-4,45.8,.42,8.9,coping,STEEL);
    for(const side of [-1,1]){
      for(let bay=1;bay<=5;bay++){
        const x=side*(.8+bay*3.9);
        B(x+side*1.78,4.8,.12,.25,9.8,.34,coping,PLASTER);
        for(let storey=0;storey<3;storey++){
          const y=1.38+3.26*storey;
          // Opaque pass of the glass material gives a dim sky reflection.
          const lit=(side===1&&bay===2&&storey===2)||(side===-1&&bay===4&&storey===1);
          B(x,y,.046,3.06,1.81,.12,lit?'#817155':'#192a37',12);
          B(x,y,.14,.12,1.88,.13,trim,STEEL);
          B(x,y+.47,.14,3.1,.10,.13,trim,STEEL);
        }
      }
      for(let j=0;j<3;j++)B(side*12.55,.38+3.26*j,.16,19.9,.22,.52,coping,PLASTER);
    }
    B(0,6.66,-1.77,5.4,14.18,6.71,concrete,PLASTER);
    B(0,13.76,-1.77,6.06,.46,7.45,coping,STEEL);
    B(0,14.24,-1.77,4.83,.58,6.24,coping,STEEL);
    B(0,10.08,1.71,5.86,.32,.79,coping,PLASTER);
    for(const s of [-1,1])B(s*2.35,6.61,1.68,.23,13.79,.35,coping,PLASTER);
    B(0,15.98,-1.77,.09,3.01,.09,iron,STEEL);
    for(const y of [16.38,17.08])B(0,y,-1.77,1.34,.075,.075,iron,STEEL);
    const dialY=11.93;
    turned(m,0,dialY,1.58,[[0,1.53],[.21,1.51],[.29,1.33]],trim,STEEL,true,24);
    turned(m,0,dialY,1.77,[[0,1.35],[.02,0]],'#a5aa8b',12,true,24);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,dx=Math.sin(a),dy=Math.cos(a);
      const p=(r,w)=>[r*dx+w*dy,dialY+r*dy-w*dx,1.84];
      const inner=i%3?1.12:1.01,w=i%3?.039:.057;
      F([p(inner,-w),p(1.26,-w),p(1.26,w),p(inner,w)],[0,0,1],dark);
    }
    // Match the stopped classroom clocks at 4:44.
    for(const [turn,radius] of [[44/60,1.13],[(4+44/60)/12,.81]]){
      const a=turn*Math.PI*2;
      beam([0,dialY,1.91],[radius*Math.sin(a),dialY+radius*Math.cos(a),1.91],.098,dark);
    }
    m.set();
    for(let i=0;i<4;i++){
      const x=mid-50+i*17,z=yardZ+width/2+27+i%3*6,h=4+i%4*1.1;
      B(x,ground+h/2,z,10+i%3*2,h,5,'#53666a',PLASTER);
    }
    // Each branch tip has a solid core, surrounded by three angled sprays.
    // The cutouts share the existing print atlas and the opaque depth pass.
    function foliage([x,y,z],radius){
      const points=[],top=[x+.14*radius,y+.41*radius,z],bottom=[x,y-.37*radius,z];
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,r=radius*(.34+.22*rnd());
        points.push([x+r*Math.cos(a),y+radius*(rnd()-.5)*.3,z+r*Math.sin(a)]);
      }
      for(let i=0;i<8;i++){
        const edge=[points[i],points[(i+1)%8]],a=(i+.5)*Math.PI/4;
        F([...edge,top],[Math.cos(a),1,Math.sin(a)],'#4e6966');
        F([...edge,bottom],[Math.cos(a),-1,Math.sin(a)],'#2e403d');
      }
      for(let i=0;i<3;i++){
        const a=x+z+i*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a),lean=(i-1)*.37;
        const p=(u,v)=>[x+radius*(dx*u+dz*v*lean),y+radius*.91*v,z+radius*(dx*v*lean-dz*u)];
        m.print('leaves'+((Math.floor(7*y)+i)&3),[p(-1,1),p(1,1),p(1,-1),p(-1,-1)],[dz,-lean,dx]);
      }
    }
    function tree(x,z,h,bare=false){
      const bark='#544d44',lean=rnd()-.5;
      const root=[x,ground,z],fork=[x+lean,ground+h*.32,z+.15],crotch=[x-.16,ground+h*.56,z-.24];
      beam(root,fork,.22,bark,WOOD);
      beam(fork,crotch,.151,bark,WOOD);
      const phase=rnd()*Math.PI*2;
      for(let i=0;i<7;i++){
        const start=i<3?fork:crotch;
        const angle=phase+i*2.4,dx=Math.cos(angle),dz=Math.sin(angle);
        const reach=(.37-i*.045)*h;
        const tip=[x+dx*reach,ground+h*(.52+i*.064+.12*rnd()),z+dz*reach];
        const elbow=[start[0]+dx*reach*.63,tip[1]-h*.19,start[2]+dz*reach*.47];
        beam(start,elbow,.101,bark,WOOD);
        beam(elbow,tip,.063,bark,WOOD);
        if(!bare){
          foliage(tip,h*(.16+.099*rnd()));
          continue;
        }
        for(const side of [-1,1]){
          const a=angle+side*.89;
          const end=[tip[0]+Math.cos(a)*.83,tip[1]+.39+rnd()*.92,tip[2]+Math.sin(a)*.83];
          beam(tip,end,.036,bark,WOOD);
          beam(end,[end[0]+dx*.33,end[1]+.34+rnd()*.53,end[2]+dz*.53],.019,bark,WOOD);
          beam(end,[end[0]-.44*dz,end[1]+.38,end[2]+.43*dx],.014,bark,WOOD);
        }
      }
    }
    for(let i=0;i<10;i++)tree(mid-57+i*7.55+rnd()*2.9,yardZ+width/2+8+rnd()*3,4.65+rnd()*3.95);
    for(let i=0;i<7;i++)tree(mid+length*.62+4+rnd()*3,edge-.5+i*5.6,4.12+rnd()*3.36);
    tree(mid-7.2,edge+6.22,7.34,true);
    tree(mid+13.6,edge+7.64,6.12,true);
    // Beyond the classroom windows, the back lane is much narrower than the yard.
    // Two distant ridgelines keep the ground/sky join below the treetops upstairs.
    for(let j=0;j<2;j++){
      const z=-36-j*24;
      let previous;
      for(let i=-48;i<=48;i++){
        const x=mid+i*2.2, height=5+j*4.2+1.3*Math.sin(x*.15+j*4)+1.1*Math.cos(x*.29)+rnd()*.52;
        const peak=[x,height,z+rnd()*.8];
        if(previous)F([previous,peak,[x,ground,z],[previous[0],ground,z]],[0,0,1],j?'#73939c':'#334c53');
        previous=peak;
      }
    }
    const fenceZ=-10.6;
    B(mid,.38,fenceZ,98,1.62,.22,'#676960',PLASTER);
    B(mid,1.21,fenceZ,98,.094,.34,'#505954',STEEL);
    for(let x=-16;x<77;x+=4){
      B(x,.52,fenceZ,.31,1.89,.35,'#7e8175',PLASTER);
      B(x,1.49,fenceZ,.42,.095,.44,'#5e6964',STEEL);
    }
    for(let i=0;i<14;i++)tree(-16+6.9*i+rnd()*2,-14-rnd()*6,4.5+4.8*rnd());
    for(const x of [7.3,22.7,33.25,47.95])tree(x,-6.4-rnd()*2,5.85+rnd()*2.16,true);
    tree(4.76,25.24,5.51,true);
    tree(12.79,23.86,5.22,true);
    tree(2.15,28.72,5.12);
    const pole='#575e57',wire='#202f32',span=22;
    for(let i=0;i<5;i++){
      const x=-11+i*span,z=-12.2;
      beam([x,ground,z],[x,7.65,z],.14,pole,PLASTER,8);
      B(x,7.18,z,.124,.124,2.7,pole,STEEL);
      for(const dz of [-1.18,-.47,1.18]){
        B(x,7.34,z+dz,.12,.22,.12,'#b7b797',STEEL);
        if(!i)continue;
        const cable=t=>[x+(t-1)*span,7.42-(2.44+.18*dz)*t*(1-t),z+dz];
        for(let k=0;k<10;k++)beam(cable(k/10),cable((k+1)/10),.016,wire,STEEL,3);
      }
    }
    return m.finish();
  }
  function actor(kind){
    if(kind==='model')return figureMesh('mannequin');
    if(kind==='shadow')return figureMesh('pianist');
    const m=meshBuilder();
    if(kind==='heart'){
      m.asset('cardiacInsert',[1,1,1],[.022,1.145,.159]);
      return m.finish();
    }
    if(kind==='watch'){
      m.asset('watchLamp');
      m.round(-.307,1.178,.319,.012,.012,.012,'#ffe6ad',PLAIN,3);
      return m.finish();
    }
    if(kind==='snag'){
      // A torn strand of the cleaning cloth catches on the raised shoulder seam.
      const path=[[.222,1.445,.008],[.228,1.456,.043],[.226,1.436,.083],
        [.232,1.397,.109],[.227,1.371,.116]];
      for(let i=1;i<path.length;i++){
        const edge=(j,k)=>{
          const [x,y,z]=path[j];return [x+k*.013,y,z+(k===0?.005:0)];
        };
        for(const k of [-1,0])m.face([edge(i-1,k),edge(i-1,k+1),edge(i,k+1),edge(i,k)],
          [k?-.27:.31,i<2?.96:.3,i<2?.22:.91],k?'#e5dfc6':'#babda8',FABRIC);
      }
      return m.finish();
    }
    if(kind==='fray'){
      for(let i=-2;i<=2;i++){
        const x=i*.005,join=[x+.003, -.035, .013];
        m.beam([x,.002,.002],join,.0023,'#ede5c7',FABRIC,5);
        m.beam(join,[x+.018*Math.sin(i),-.083+.017*i,.030],.0015,'#dddac5',FABRIC,5);
      }
      return m.finish();
    }
    if(kind==='sheet'){
      m.asset('vigilLinen');
      return m.finish();
    }
    if(kind==='lens'){
      m.round(.158,1.368,.376,.033,.033,.003,'#c7eaff',PLAIN,-12);
    }else{
      m.asset('rescuer',[1,1,1],[0,0,0],{'#c7b78d':'#b69080','#916744':'#956954'});
    }
    return m.finish();
  }
  const plans={1:buildFloor(WORLD.floors[1],1),2:buildFloor(WORLD.floors[2],2)};
  const paDesk=WORLD.floors[1].props.find(p=>p.type==='broadcast');
  const paBounds={x1:paDesk.x+paRack.centre-.51,x2:paDesk.x+paRack.centre+.51,
    y1:1.018,y2:1.35,z1:paDesk.z-.105,z2:paDesk.z+.038,portal:portals[1].get('broadcast')};
  const paParts=(()=>{
    const needle=meshBuilder(),key=meshBuilder(),lamp=meshBuilder();
    needle.face([[0,0,-.004],[.004,.098,-.004],[.007,.098,-.004],[.006,0,-.004]],
      [0,0,1],'#a38151',PLAIN);
    needle.beam([0,0,0],[0,.099,0],.00175,'#21190f',STEEL,6);
    needle.box(0,.008,0,.006,.014,.005,'#31231a',STEEL);
    // Bake the rocker sideways. The instance roll then acts about its
    // horizontal axle, while the actual needle turns in the XY plane.
    key.set(0,0,Math.PI/2);
    key.box(0,0,0,.100,.065,.026,'#202522',STEEL);
    key.box(0,0,.013,.094,.061,.009,'#444844',STEEL);
    key.front('paRocker',0,0,paRack.capZ,.091,.058,'#fff8ea',.10);
    for(const side of [-1,1])
      key.box(0,side*.03,.016,.094,.003,.005,side>0?'#66664e':'#191d1b',STEEL);
    lamp.round(0,0,0,.012,.012,.008,'#ef411a',PLAIN,3);
    lamp.round(-.002,.003,.007,.004,.0035,.002,'#ffbd65',PLAIN,3);
    const fuses=[false,true].map(blown=>{
      const wire=meshBuilder(),tint=blown?'#483b2b':'#e4c37e';
      for(const side of [-1,1]){
        const end=blown?side*.017:0;
        wire.beam([side*.056,0,0],[side*.024,.002,0],.0017,tint,STEEL);
        wire.beam([side*.024,.002,0],[end,blown?-.005:.0005,0],.0017,tint,STEEL);
        if(blown)wire.round(end,-.004,0,.005,.003,.002,'#241b11',PLAIN);
      }
      return wire.finish();
    });
    return {needle:needle.finish(),key:key.finish(),lamp:lamp.finish(),fuses};
  })();
  function drawPaControls(game,clock,phase){
    const state=game?.mystery?.pa;
    bind(paParts.fuses[state?.usedAt!=null?1:0],paDesk.x+paRack.centre+.325,1.304,paDesk.z-.019);
    // The close-up runs on its own clock in paused solo play. On return
    // to the desk, show the settled state instead of replaying the click.
    const t=phase??(game?.mode==='coop' && state?.at!=null?(clock-state.at)/380:1);
    for(let i=0;i<4;i++){
      const a=paControlPose(state,i,t),x=paDesk.x+paRack.lane(i),z=paDesk.z;
      bind(paParts.needle,x,paRack.needleY,z+paRack.needleZ,0,-a.needle);
      bind(paParts.key,x,paRack.switchY,z+paRack.switchZ-a.press,-Math.PI/2,a.rocker);
      if(a.lit)bind(paParts.lamp,x+.086,paRack.switchY,z-.021);
    }
  }
  templates.clear();
  const entry=WORLD.washEntry;
  const entryLeaves=entry.panels.map((_,index)=>{
    const m=meshBuilder(),B=m.box,w=entry.width;
    B(0,.56,0,w,1.05,.058,'#677e73',PAINT);
    for(const side of [-1,1]){
      B(side*(w/2-.027),1.57,0,.054,1.09,.066,trim,STEEL);
      B(0,.54,side*.032,w-.11,.88,.015,'#72887d',PAINT);
      if(index===1){
        const x=entry.handleX,z=side*.047;
        B(x,1.04,z,.080,.218,.016,'#444d47',STEEL);
        B(x,1.04,z+side*.016,.031,.142,.026,'#a39f88',STEEL);
      }
    }
    B(0,2.113,0,w,.058,.066,trim,STEEL);
    B(0,1.075,0,w,.062,.065,trim,STEEL);
    B(0,1.60,0,w-.09,1.00,.014,'#83958c',GLASS,.025);
    B(0,1.78,0,w-.035,.026,.035,trim,STEEL);
    return m.finish();
  });
  const stairsMesh=buildStairs(), yardMesh=buildYard();
  const cell=WORLD.lockup;
  const doorBuilder=meshBuilder();
  doorBuilder.asset('lockupDoor');
  doorBuilder.label(0,1.21,.0366,.28,.084,'분 실 물','paper',0);
  const cellDoor=doorBuilder.finish();
  const cellNotes=['똑　똑　똑','불빛이 샌다','1-B　13번'].map((text,i)=>{
    const m=meshBuilder();m.set(0,0,Math.PI);
    m.label(0,1.285,.0086,.22,.085,text,i===2?'lockerInk':'scratched',0);
    return m.finish();
  });
  const cellBounds={x1:cell.x-.31,x2:cell.x+.31,z1:cell.z-.06,z2:cell.z+.58,y1:.07,y2:1.8};
  function prepareLockup(camera,game,clock){
    const event=game?.lockup;
    const captive=game?.players && (game.players.p1?.trapped ? game.players.p1 :
      game.players.p2?.trapped ? game.players.p2 : null);
    const dt=event?.knockAt!=null?clock-event.knockAt:Infinity;
    const hit=dt>=0 && dt<550 ? Math.exp(-dt/136) : 0;
    let beam=0;
    if(camera.locked && game.players){
      for(const id of ['p1','p2']){
        const a=game.players[id];if(!a || a.away || a.trapped || !a.lamp || a.floor!==cell.floor)continue;
        const dx=cell.x-a.x,dz=cell.z-a.z,d=Math.hypot(dx,dz);
        if(d>6.3 || dz>=0 || WORLD.roomAt(a.floor,a.x,a.z)?.id!=='empty2')continue;
        const dot=(Math.sin(a.yaw)*dx+Math.cos(a.yaw)*dz)*Math.cos(a.pitch)/Math.max(.1,d);
        beam=Math.max(0,Math.min(1,(dot-.65)*3.5))/(1+d*d*.085);
      }
    }
    const visitor=game && (camera.locked || viewRoom?.id==='empty2')?lockerVisit(game,clock,cell):null;
    const mist=visitor?visitor.near*visitor.fade:0;
    gl.uniform4f(uniforms.lockerLight,camera.locked?1+mist:0,captive?.lamp&&!captive.away?1:0,hit,beam);
    if(camera.floor!==cell.floor || Math.abs(camera.x-cell.x)>16 || !inView(cellBounds,rise))return visitor;
    let yaw=hit ? -.078*hit*Math.sin(dt*.046) : 0;
    if(event?.freedAt!=null){
      const t=Math.max(0,(clock-event.freedAt)/2200);
      if(t<1){
        const clearance=Math.max(0,Math.min(1,(camera.z-cell.z-.14)/.52));
        const lift=Math.min(1,t/.15,(1-t)/.4);
        yaw=-1.12*clearance*lift*lift*(3-2*lift);
      }
    }
    const x=cell.x+cell.hinge*(1-Math.cos(yaw))-.034*Math.sin(yaw);
    const z=cell.z+cell.hinge*Math.sin(yaw)+.034*(1-Math.cos(yaw));
    bind(cellDoor,x,rise,z,yaw);
    if(camera.locked){
      const r=game.mystery?.roll,ink=r?.vent && !r.released && !camera.lamp;
      bind(cellNotes[ink?2:game.mode==='solo'?0:1],x,rise+lockerNoteLift(game,clock),z,yaw);
    }
    return visitor;
  }
  function drawVisitor(a){
    gl.uniform4f(uniforms.ventPose,a.bend,a.fade,a.near,a.recoil);
    gl.uniform4f(uniforms.pianistPose,a.look,.31,.2,a.nod);
    gl.uniform3f(uniforms.pianistLook,a.iris,.045,a.tilt);
    gl.uniform1f(uniforms.spareTorch,-1);
    bind(actors.shadow,a.x,rise,a.z,Math.PI);
    gl.uniform1f(uniforms.spareTorch,0);
    gl.uniform4f(uniforms.ventPose,0,0,0,0);
  }
  const actors={model:actor('model'),sheet:actor('sheet'),shadow:actor('shadow'),heart:actor('heart')}, pickups={};
  const gateLeaves=[-1,1].map(side=>{
    const m=meshBuilder(),{box:B,round:R}=m,w=gate.w,d=gate.d;
    const tube=(a,b,r,c)=>m.beam(a,b,r,c,STEEL,10);
    m.set(-side*1.19,0);
    B(.595*side,1.235,0,1.19,2.43,d,trim,STEEL);
      const x=side*w*.245;
      B(x,1.23,d/2+.016,w*.475,2.36,.035,'#4c635b',STEEL);
      B(x,1.757,.148,1.015,1.193,.028,'#232d2a',STEEL);
      m.front('wireGlass',x,1.757,.164,.964,1.133,side<0?'#adc9d0':'#dce9df',.29);
      B(x,.675,.146,1.022,.828,.028,'#2b3832',STEEL);
      m.front('oxide',x,.675,.162,.994,.803);
      for(const j of [-1,0,1])B(x+.241*j,1.76,.179,.016,1.15,.024,trim,STEEL);
      for(const h of [1.161,1.937,2.34])B(x,h,.184,1.021,.032,.032,trim,STEEL);
      for(const h of [.317,1.25,2.12])tube([side*1.19,h,.145],[side*1.19,h+.153,.145],.032,iron);
      B(x,.147,.167,1.125,.182,.036,'#837255',STEEL);
      for(let j=-2;j<=2;j++)R(x+.247*j,.15,.189,.013,.013,.008,iron,STEEL);
      m.asset('gatePull',[1,1,1],[side*.146,.99,.195]);
    // The recessed back and hinge line become visible from the landing.
    B(x,1.246,-.111,1.085,2.265,.022,'#51645b',STEEL);
    for(const at of [-.51,.51])B(x+at,1.22,-.13,.036,2.25,.043,'#283732',STEEL);
    B(x,1.71,-.126,.94,1.10,.021,'#273f42',GLASS);
    B(side*.026,1.21,.11,.032,2.39,.048,'#283733',STEEL);
    return m.finish();
  });
  // A raised stone landing leads down to the existing sports ground. Keep
  // the rail returns, bolts, slot drains and paving in a single static draw.
  function buildLanding(){
    const m=meshBuilder(),{box:B,beam}=m;
    const steel='#506461',cap='#9ca99d',soot='#1d2a2d';
    m.set(gate.x,0);
    B(0,-.259,20.15,4.5,.411,5.9,'#515855',PLASTER);
    for(let j=0;j<10;j++)for(let i=0;i<7;i++){
      const tone=['#89897f','#7e837d','#87867d','#87897e','#908f85'][(i*i+7*j+i*j)%5];
      B((i-3)*.626,-.031,17.555+.58*j,.622,.062,.575,tone,PLASTER);
    }
    for(let i=0;i<2;i++){
      B(0,-.295-.071*i,23.213+.334*i,3.38,.301-.142*i,.334,'#777b70',PLASTER);
      B(0,-.14-.142*i,23.343+.334*i,3.38,.012,.049,cap,STEEL);
    }
    for(const side of [-1,1]){
      const x=side*1.573;
      B(2.216*side,-.003,20.15,.088,.128,5.89,steel,PLASTER);
      B(1.878*side,.004,20.18,.125,.008,5.70,soot,STEEL);
      for(let i=0;i<65;i++)B(1.878*side,.01,17.412+i*.086,.129,.009,.024,steel,STEEL);
      for(let j=0;j<=4;j++){
        const z=17.87+1.332*j;
        beam([x,.012,z],[x,.925,z],.032,steel,STEEL,10);
        beam([x,.002,z],[x,.048,z],.084,steel,STEEL,12);
        beam([x,.045,z],[x,.077,z],.051,cap,STEEL,10);
        for(const d of [-1,1])B(x+.061*d,.049,z,.017,.013,.016,cap,STEEL);
      }
      for(const [h,r,col] of [[.382,.018,steel],[.897,.036,cap]]){
        beam([x,h,17.36],[x,h,23.15],r,col,STEEL,10);
        beam([x,h,23.15],[x,h-.421,24.097],r,col,STEEL,10);
      }
      beam([x,-.43,24.06],[x,.491,24.06],.031,steel,STEEL,10);
    }
    // Scattered leaves collect beside the drains. A folded ridge catches
    // the yard lamp and the darker footprint keeps them on the wet stone.
    for(let i=0;i<37;i++){
      const side=i%2?1:-1;
      const x=gate.x+side*(.65+1.17*Math.pow(Math.abs(Math.sin(i*17.3)),.67));
      const z=17.51+5.38*Math.abs(Math.cos(i*2.331));
      m.set(x,z,Math.sin(13.08*i)*3);
      const size=.036+.039*Math.abs(Math.sin(4.2*i));
      const outline=[[0,-1],[.44,-.34],[.39,.52],[0,.92],[-.47,.32],[-.37,-.5]];
      for(const [j,[u,v]] of outline.entries()){
        const [a,b]=outline[(j+1)%6];
        const leaf=(s,t)=>[s*size,.003+.01*t*t,t*size];
        m.face([[0,.011,0],leaf(u,v),leaf(a,b)],[j<3?.17:-.15,.98,.08],
          ['#9b6936','#5d4831','#987d36','#826544'][i%4],PAPER);
        m.face([[0,.001,0],[u*size,.001,v*size],[a*size,.001,b*size]],[0,1,0],'#343532',PLAIN);
      }
    }
    m.set(9.74,21.45,Math.PI);
    m.asset('yardLamp');
    // The far west wing runs behind the nearest goal. A single classroom
    // stays lit when the rest of the yard has disappeared into the mist.
    m.set(-6.43,34.12,2.68);
    B(0,4.34,-3.21,24.62,9.52,6.42,'#708283',PLASTER);
    B(0,9.22,-3.21,25.17,.31,6.94,'#39484d',STEEL);
    B(5.17,9.85,-4.38,4.2,1.45,3.14,'#546366',PLASTER);
    for(let level=0;level<3;level++){
      const y=1.29+3.08*level;
      B(0,y-1.37,.095,24.82,.14,.31,'#9aa9a4',PLASTER);
      for(let i=-3;i<=3;i++){
        const x=3.51*i,lit=i===-2&&level===1;
        B(x,y,.061,2.87,1.69,.12,lit?'#b28c5c':'#17232d',PLAIN,lit?3:0);
        B(x,y,.162,.063,1.71,.106,steel,STEEL);
        B(x,y+.382,.162,2.88,.073,.106,steel,STEEL);
        B(x-1.66,y,.093,.156,3.08,.25,'#506269',PLASTER);
      }
    }
    return m.finish();
  }
  const landing=buildLanding(),exitBinding=meshBuilder();
  exitBinding.asset('gateLock',[1,1,1],[0,.981,.341]);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const points=[[-1.184,1.214+s*.616+j*.017,.214],[-.557,1.148+s*.292+j*.02,.283],
        [0,1.194+j*.014,.333],[.576,1.174-s*.334+j*.023,.269],[1.19,1.21-s*.613+j*.014,.231]];
      for(let i=1;i<points.length;i++)exitBinding.beam(points[i-1],points[i],.0085,j===1?'#d14c28':'#862416',FABRIC,6);
    }
    const x=.382*s;
    exitBinding.print('charm',[[x-.061,1.706,.317],[x+.062,1.693,.317],[x+.095,1.152,.36],[x-.036,1.16,.36]],[0,0,1]);
  }
  const lockMesh=exitBinding.finish();
  // Both hands and the red second hand belong to the Blender model.
  // Its extra shadow lives between the printed dial and the brass spindle.
  // Allocate the three small meshes only on first inspection.
  let dialInk;
  function clockInk(){
    const shade=meshBuilder();
    shade.face([[-.002,-.039,0],[.002,-.039,0],[.0018,.187,0],[-.0018,.187,0]],[0,0,1],'#442924');
    shade.face([[0,.194,0],[-.005,.17,0],[.005,.17,0]],[0,0,1],'#442924');
    function shoe(right){
      const m=meshBuilder(),side=right?-1:1,scale=right?.00087:.00107;
      const xy=(a,b)=>[(right?-.046:-.093)+side*(a-.094*b)*scale,
        (right?.042:-.06)+(b+.094*a)*scale,0];
      // Rubber ribs are separated by bare enamel, including the missing
      // second heel bar on the smaller shoe from the lost property shelf.
      const widths=[7,11,13,14,14,13,12,11,10,9,8,8,9,10,10,10,9,7];
      for(let i=0;i<widths.length-1;i++){
        if(i===11 || (right && i===13))continue;
        const y=36-i*4.2,top=widths[i],base=widths[i+1];
        const l=i<8?-1.3:i<13?2:0;
        const mark=[xy(l-base,y-3.25),xy(l+base,y-3.25),xy(l+top,y),xy(l-top,y)];
        m.face(right?mark.reverse():mark,[0,0,1],right?'#713a2c':'#473930');
      }
      return m.finish();
    }
    return {shadow:shade.finish(),first:shoe(false),echo:shoe(true)};
  }
  function drawClockInk({shift,marks}){
    const {targetX:x,targetY:y,targetZ:z}=WORLD.spots.hallClock;
    const ink=dialInk??=clockInk();
    const angle=Math.atan2(.108,.151)+shift*Math.PI/30;
    bind(ink.shadow,x,y,z+.002,0,-angle);
    if(marks)bind(ink.first,x,y,z+.001);
    if(marks>1)bind(ink.echo,x,y,z+.001);
  }
  const seal=meshBuilder();
  const stripY=x=>1.24+(x/piano.w+.48)*.68+.006;
  function paperMark(x,z,w,d,color,level=0){
    const a=x-w/2,b=x+w/2,f=z-d/2,t=z+d/2;
    seal.face([[a,stripY(a)+level,f],[b,stripY(b)+level,f],[b,stripY(b)+level,t],[a,stripY(a)+level,t]],[-.25,.97,0],color,PAPER,.12);
  }
  // The upper half sticks to the lid; the inscribed end folds over the rim
  // so the seal is still legible at a standing player's near-horizontal angle.
  const edgeZ=piano.d*.29+.007;
  paperMark(.35,edgeZ-.09,.22,.18,'#d7bf7e');
  paperMark(.35,edgeZ-.10,.016,.13,'#96372e',.002);
  function foldedPaper(x,y,w,h,color,z){
    const a=x-w/2,b=x+w/2;
    seal.face([[a,stripY(a)+y,z],[b,stripY(b)+y,z],[b,stripY(b)+y-h,z],[a,stripY(a)+y-h,z]],[0,0,1],color,PAPER,.15);
  }
  foldedPaper(.35,0,.22,.25,'#d7bf7e',edgeZ);
  for(const [dx,y,w,h] of [[0,-.012,.017,.205],[0,-.047,.115,.016],[-.043,-.075,.017,.064],[.033,-.132,.075,.018],[0,-.2,.105,.016]])
    foldedPaper(.35+dx,y,w,h,'#96372e',edgeZ+.003);
  const sealMesh=seal.finish(),secondary=WORLD.stairs.find(s=>s.id==='east');
  // Bake the padlock sideways so roll can tip it onto the landing. The two
  // cuts in its brass face echo those scratched into the recorder desk.
  const latch=meshBuilder(),chain=meshBuilder();
  latch.set(0,0,Math.PI/2);
  latch.asset('linkLock',[1,1,1],[0,0,-.035]);
  for(const x of [.022,.038]){
    latch.beam([x,.032,.046],[x+.01,.091,.046],.0045,'#513122',STEEL);
    latch.beam([x+.003,.033,.046],[x+.013,.091,.046],.002,'#f0d496',STEEL);
  }
  // Both flights have matching posts. Each run of links swings about its own
  // stud and remains hanging there after either player clears the passage.
  const studOffset=(secondary.flights[0].x2-secondary.flights[0].x1)/2-.048;
  const chainLength=Math.hypot(studOffset-.277,.05),linkCount=Math.ceil(chainLength/.052);
  chain.box(0,0,0,.079,.082,.073,'#5b5445',STEEL);
  for(let i=0;i<=linkCount;i++){
    const t=i/linkCount,x=chainLength*t,y=-.012*Math.sin(t*Math.PI);
    const ring=a=>[x+.037*Math.cos(a),y+(i%2?.019:.008)*Math.sin(a),(i%2?.004:.017)*Math.sin(a)];
    for(let j=0;j<10;j++)chain.beam(ring(j*Math.PI/5),ring((j+1)*Math.PI/5),.0075,i%2?'#786753':'#584a3d',STEEL);
  }
  const latchMesh=latch.finish(),chainMesh=chain.finish();
  const barrierBounds=secondary.flights.map((f,i)=>({
    x1:f.x1-.16,x2:f.x2+.16,y1:i*rise,y2:i*rise+1.35,z1:secondary.z2-.3,z2:secondary.z2+.48,
    portal:portals[i+1].get('east'+(i+1))
  }));
  function drawEastLatch(game,clock){
    for(let i=0;i<barrierBounds.length;i++){
      const bounds=barrierBounds[i];
      if(!inView(bounds))continue;
      const {drop,fall}=WORLD.eastLatch.pose(game,i+1,clock);
      const x=(bounds.x1+bounds.x2)/2,level=bounds.y1,z=secondary.z2;
      const angle=Math.asin((.05-drop)/chainLength)*(1-fall)-1.52*fall;
      bind(chainMesh,x-studOffset,level+.847,z,0,angle);
      bind(chainMesh,x+studOffset,level+.847,z,Math.PI,angle);
      bind(latchMesh,x,level+(.582-drop)*(1-fall)+.052*fall,z+.08*fall,-Math.PI/2,-Math.PI/2*fall);
    }
  }
  const washBounds={x1:.01,x2:7.5,y1:0,y2:2.48,z1:.85,z2:5.4,portal:portals[1].get('restroom')};
  const leafBounds={x1:2.5,x2:5.9,y1:0,y2:2.35,z1:7.08,z2:7.62};
  const exitBounds={x1:gate.x-1.6,x2:gate.x+1.6,y1:0,y2:2.62,z1:gate.z-.7,z2:gate.z+.34,indoor:true};
  for(const plan of Object.values(WORLD.floors))for(const p of plan.props){
    if(!['notebook','heart','cloth'].includes(p.type))continue;
    const m=meshBuilder();furniture(m,{...p,y:0});pickups[p.type]={mesh:m.finish(),...p};
  }
  function hardwareAsset(name){
    const m=meshBuilder();m.asset(name);return m.finish();
  }
  // Register each pull on the visible face used by the interaction ray.
  // The timber pads clear the projecting rails on the parked sliding leaf.
  const musicPulls=WORLD.musicPulls.map(a=>({...a,
    bounds:{x1:a.x-.54,x2:a.x+.54,z1:a.z-.07,z2:a.z+.07,y1:.81,y2:1.33,indoor:true}}));
  function musicPlate(side){
    const m=meshBuilder();
    m.box(0,-.054,-.028,.158,.277,.047,'#553e2a',WOOD);
    m.box(0,-.054,-.003,.146,.264,.006,'#816041',WOOD);
    m.asset('musicRose');
    // The exercise page is tacked along the same rail. A fold lifts the
    // loose corner away from the wood, with continuous ink over the bend.
    const point=(u,v,d=0)=>[side*.282+.276*(u-.5)+.017*(v-.5),
      .131-.312*v+.016*(u-.5),.003+.009*Math.abs(u-.46)+.019*v*v+d];
    const uv=(u,v)=>[(slipX+4+u*200)/2048,(slipY+4+v*228)/2048];
    for(const [a,b] of [[0,.46],[.46,1]])for(const [t,f] of [[0,.58],[.58,1]]){
      const band=[[a,t],[b,t],[b,f],[a,f]];
      m.face(band.map(([u,v])=>point(u,v)),[a?-.033:.033,f>.6?.085:.031,1],
        '#fff9ec',-1,.045,band.map(([u,v])=>uv(u,v)));
    }
    m.box(side*.28,.012,-.025,.168,.026,.057,'#59412d',WOOD);
    const [px,py,pz]=point(.48,.378);
    m.box(px,py,pz+.001,.018,.015,.009,'#6a221a',STEEL);
    m.box(px-.002,py+.003,pz+.006,.008,.004,.002,'#e68557',STEEL);
    return m.finish();
  }
  // Compile both handed plates with the floor. Turning toward a door during
  // the timed ritual must not upload new buffers.
  const pullSheets=[musicPlate(-1),musicPlate(1)],musicBailMesh=hardwareAsset('musicBail');
  function drawMusicPulls(game,clock,sweep){
    for(const a of musicPulls){
      if((viewEye.z-a.z)*a.face<-.065 || Math.abs(viewEye.x-a.x)>15 || !inView(a.bounds,rise))continue;
      const roll=a.face*musicPullAngle(game,a.key,clock,sweep);
      bind(pullSheets[a.side>0?1:0],a.x,rise+a.y,a.z,a.yaw);
      bind(musicBailMesh,a.x,rise+a.y,a.z,a.yaw,roll);
    }
  }
  const handleMesh=hardwareAsset('tapHandle'),plugMesh=hardwareAsset('basinPlug');
  const pivotY=1.37,plateZ=.029;
  const stallMeshes=WORLD.floors[1].props.filter(p=>p.type==='stallDoor').map(p=>{
    const m=meshBuilder();furniture(m,p);
    if(p.number===3){
      m.asset('stallEscutcheon',[1,1,1],[0,pivotY,plateZ]);
      const y=pivotY+.069,z=plateZ+.017;
      m.face([[-.082,y+.031,z],[.082,y+.031,z],[.082,y-.031,z],[-.082,y-.031,z]],
        [0,0,1],'#ffffff',-8,0,[[515,347],[847,347],[847,474],[515,474]].map(([x,y])=>[x/1024,y/512]));
    }
    return m.finish();
  });
  // Bake a quarter turn into the local mesh so the existing roll axis
  // becomes the horizontal spindle. Undo it before rotating about the jamb.
  const bailBuilder=meshBuilder();bailBuilder.set(0,0,Math.PI/2);bailBuilder.asset('stallBail');
  const bailMesh=bailBuilder.finish();
  function drawThirdStall(game,clock){
    const t=thirdStallMotion(game,clock);
    gl.uniform4f(uniforms.stallInk,t.left,t.right,t.slap,t.marks);
    gl.uniform2f(uniforms.bailTurn,Math.cos(t.ring),Math.sin(t.ring));
    gl.uniform1f(uniforms.keyGlint,t.glint);
    bind(stallMeshes[2],t.x,0,t.z,t.yaw);
    const axle=plateZ+.039;
    bind(bailMesh,t.x+axle*Math.sin(t.yaw),pivotY,t.z+axle*Math.cos(t.yaw),t.yaw-Math.PI/2,t.ring);
  }
  const fluids=meshBuilder(),waterTone='#a8c7bd';
  const circle=(i,n)=>[Math.cos(i*Math.PI*2/n),Math.sin(i*Math.PI*2/n)];
  for(let i=0;i<22;i++){
    const a=circle(i,22),b=circle(i+1,22);
    fluids.face([[0,0,0],[b[0],0,b[1]],[a[0],0,a[1]]],[0,1,0],waterTone,19,0,[[0,0],b,a]);
  }
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const a=circle(i,7),b=circle(i+1,7);
    const point=(k,h)=>[k[0]*(.0064+.0033*h),h,k[1]*(.0064+.0033*h)];
    fluids.face([point(a,j/4),point(a,(j+1)/4),point(b,(j+1)/4),point(b,j/4)],
      [a[0],0,a[1]],waterTone,20);
  }
  for(let i=0;i<7;i++){
    const s=.0026,uv=Array(3).fill([i,0]);
    fluids.face([[-s,0,0],[0,.006,s],[s,0,0]],[0,.4,.9],waterTone,21,0,uv);
    fluids.face([[0,0,-s],[s,.005,0],[0,0,s]],[.8,.5,0],waterTone,21,0,uv);
  }
  const fluidMesh=fluids.finish();
  // Original elliptical inner casting, from the drain flange to the overflow.
  // Invert the volume of each tapered ring to keep the waterline on the glaze.
  const bowl=[[.657,.0324,.0261],[.6795,.1836,.09135],[.738,.270,.14355],
    [.801,.3186,.174],[.8253,.3310,.18105]];
  function ringVolume(a,b,t){
    const dx=b[1]-a[1],dz=b[2]-a[2];
    return (b[0]-a[0])*t*(a[1]*a[2]+t*((a[1]*dz+a[2]*dx)*.5+t*dx*dz/3));
  }
  const capacities=[0];
  for(let i=1;i<bowl.length;i++)capacities.push(capacities[i-1]+ringVolume(bowl[i-1],bowl[i],1));
  function waterline(volume){
    const v=Math.min(1,Math.max(0,volume))*capacities[capacities.length-1];
    let i=1;
    while(i<bowl.length-1&&v>capacities[i])i++;
    const a=bowl[i-1],b=bowl[i],slice=v-capacities[i-1];
    let low=0,high=1;
    for(let n=0;n<8;n++){
      const mid=(low+high)*.5;
      if(ringVolume(a,b,mid)<slice)low=mid;else high=mid;
    }
    const t=(low+high)*.5;
    return a.map((x,k)=>x+(b[k]-x)*t);
  }
  const stallPlanes=new Float32Array(12);
  // Only the mirror shader sees this alternate pose of the locked third door.
  const phantom=WORLD.stallPose(2,.74);
  stallPlanes.set([phantom.x,phantom.z,Math.cos(phantom.yaw),Math.sin(phantom.yaw)],8);
  const basinActors=[0,1].map(()=>({opened:1,handle:0,plug:0,ripple:0,volume:0,pose:null}));
  let lastFixtureTime=null,lastTick=null,snapshotTime=0;
  function updateWashroom(game,now,gameNow){
    const state=game?.washroom;
    if(game?.tickAt!==lastTick){lastTick=game?.tickAt;snapshotTime=now;}
    const gameTime=Number.isFinite(gameNow)?gameNow:(game?.tickAt??0)+(now-snapshotTime)*1000;
    const elapsed=lastFixtureTime==null?10:Math.max(0,now-lastFixtureTime);
    lastFixtureTime=now;
    const ease=1-Math.exp(-elapsed*10);
    for(let i=0;i<2;i++){
      const actor=basinActors[i],on=Boolean(state?.taps?.[i]),closed=Boolean(state?.plugs?.[i]);
      actor.opened+=((state?.stalls?.[i]===false?0:1)-actor.opened)*ease;
      actor.pose=WORLD.stallPose(i,actor.opened);
      const {x,z,yaw}=actor.pose;
      stallPlanes.set([x,z,Math.cos(yaw),Math.sin(yaw)],i*4);
      actor.handle+=(Number(on)-actor.handle)*ease;
      actor.plug+=(Number(closed)-actor.plug)*ease;
      actor.ripple+=(Number(on)-actor.ripple)*(1-Math.exp(-elapsed*(on?11:2.8)));
      actor.volume=state?WORLD.basinVolume(state,i,gameTime):0;
    }
    gl.uniform4fv(uniforms['stallPlanes[0]'],stallPlanes);
  }
  function drawBasinParts(){
    for(let i=0;i<2;i++){
      const a=basinActors[i],{x,z,yaw}=a.pose,basinZ=WORLD.washroom.basinZ[i];
      bind(stallMeshes[i],x,0,z,yaw);
      bind(handleMesh,WORLD.washroom.westFace+.1479,.8946,basinZ+.1134,Math.PI/2-a.handle*1.25);
      const lift=1-a.plug;
      bind(plugMesh,WORLD.washroom.westFace+.341-.241*lift,.6588+.182*lift+.055*Math.sin(lift*Math.PI),
        basinZ-.18*lift,Math.PI/2);
    }
  }
  function drawBasinWater(game,time){
    for(let i=0;i<2;i++){
      const actor=basinActors[i],on=game?.washroom?.taps?.[i];
      if(!on&&actor.volume<.00001)continue;
      const [y,rx,rz]=waterline(actor.volume);
      gl.uniform4f(uniforms.basinShape,rx*.994,rz*.994,y+.0015,on?Math.max(.14,actor.handle):0);
      gl.uniform4f(uniforms.washMotion,(time+i*.423)%120,actor.ripple,
        game.washroom.plugs?.[i]?0:Math.min(1,actor.volume*45),0);
      bind(fluidMesh,WORLD.washroom.westFace+.341,0,WORLD.washroom.basinZ[i],Math.PI/2);
    }
  }
  const investigation=makeInvestigationProps(WORLD,meshBuilder,signTexture,{paper:PAPER,metal:STEEL,paint:PAINT,wood:WOOD,glass:GLASS,chalk:CHALK},portals);
  function wetTrail(first){
    const tracks=meshBuilder(),uv=[[-80,-160],[80,-160],[80,160],[-80,160]];
    for(let step=first;step<13;step++){
      const side=step%2?-1:1;
      tracks.set(side*.096,(step-12)*.53,.065*side);
      tracks.face(uv.map(([x,z])=>[x*.001,.004,z*.001]),[0,1,0],'#ffffff',-6,step,uv);
    }
    return tracks.finish();
  }
  const wetPrints=wetTrail(0),passingPrints=wetTrail(6);
  // Reuse the exact outsole with the broken tread from the dismissal bell.
  // A rigid half turn reverses both stride and toe direction on the landing.
  const yardTracks=meshBuilder();
  for(let step=0;step<13;step++){
    const side=step%2?-1:1;
    yardTracks.set(.083*side+.024*Math.sin(step*.8),.347*(step-6),side*.088);
    const uv=[[-80,-160],[80,-160],[80,160],[-80,160]];
    yardTracks.face(uv.map(([x,z])=>[x*.001,.005,z*.001]),[0,1,0],'#ffffff',-6,step,uv);
  }
  const yardSoles=yardTracks.finish();
  const rubbing=meshBuilder();
  const soleUV=[[-80,160],[80,160],[80,-160],[-80,-160]];
  rubbing.face(soleUV.map(([x,z])=>[x*.001,.085,-z*.001]),[0,1,0],'#ffffff',-7,12,soleUV);
  const rubbingMesh=rubbing.finish();
  upload(labelCanvas,1,true);
  const inkCanvas=artboard(512,128),ink=inkCanvas.getContext('2d');
  // The two mirror subimages stay on the left. The paper on the right
  // shares their sampler so eight texture units still suffice on WebGL 1.
  const inkSheet=artboard(1024,512);
  layouts.clear(); // All repeated furnishings are uploaded. Later pickups are built on demand.
  if(typeof drawCabinetCard==='function'){
    const c=inkSheet.getContext('2d');
    c.save();c.translate(512,0);c.scale(512/600,512/600);drawCabinetCard(c);c.restore();
  }
  // Below the loan card, outside both mirror regions and the 1 KB light strip.
  if(typeof drawStallPrint==='function'){
    const c=inkSheet.getContext('2d');
    c.save();c.translate(272,224);drawStallNumber(c);c.restore();
    c.save();c.translate(515,347);drawStallTag(c);c.restore();
    c.save();c.translate(853,343);drawStallPrint(c);c.restore();
  }
  const inkTexture=upload(inkSheet,2,false);
  gl.uniform1i(uniforms.mirrorInk,2);
  // Below stall 03's plate and beside the wet hand. Reuse sampler two.
  let rollCanvas,rollStamp='';
  function updateRollInk({letters,order}){
    const stamp=letters.join('')+'-'+order.join('');
    if(rollStamp===stamp)return;
    rollCanvas??=artboard(240,144);
    drawRollInk(rollCanvas.getContext('2d'),letters,order);
    gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,inkTexture);
    gl.texSubImage2D(gl.TEXTURE_2D,0,264,364,gl.RGBA,gl.UNSIGNED_BYTE,rollCanvas);
    rollStamp=stamp;
  }
  let torchDepth,beamOn=false;
  function projectTorch(peer,wash,clock){
    if(!peer){
      if(beamOn)gl.uniform4f(uniforms.partnerPos,0,0,0,-1);
      beamOn=false;
      return;
    }
    beamOn=true;
    torchDepth??=makeTorchDepth();
    if(torchDepth.update(peer,wash,clock)){
      gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,inkTexture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,256,160,256,1,gl.RGBA,gl.UNSIGNED_BYTE,torchDepth.pixels);
    }
    const {floor,x,z,yaw,pitch=0}=peer,base=(floor-1)*rise,cp=Math.cos(pitch);
    gl.uniform4f(uniforms.partnerPos,x,base+WORLD.relativeHeight(floor,x,z)+1.368,z,base);
    gl.uniform3f(uniforms.partnerAim,Math.sin(yaw)*cp,Math.sin(pitch),Math.cos(yaw)*cp);
  }
  gl.uniform4f(uniforms.partnerPos,0,0,0,-1);
  let lastInscription='',printed=false;
  function prepareMirror(game,camera,clock){
    const taps=game?.washroom?.taps;
    const wet=Boolean(taps?.[0]||taps?.[1]);
    const visible=wet&&typeof MYSTERY!=='undefined'&&MYSTERY.mirrorVisible(game,camera.glassPose||camera);
    const writing=visible?MYSTERY.mirrorText(game):'';
    if(writing&&writing!==lastInscription){
      ink.clearRect(0,0,512,128);
      ink.font='bold 67px Gungsuh, Batang, serif';
      ink.textAlign='center';ink.textBaseline='middle';
      ink.save();ink.translate(256,66);ink.rotate(-.037);ink.transform(1,0,-.11,1,0,0);
      ink.fillStyle='#fff';
      if(game.day===2){
        ink.fillText(writing,-64,0,320);
        // A blackboard, chalk tray and eraser drawn in the condensation.
        ink.strokeStyle='#fff';ink.lineWidth=6;ink.lineJoin=ink.lineCap='round';
        ink.strokeRect(112,-34,113,65);ink.fillRect(105,33,129,6);ink.fillRect(180,20,28,11);
        ink.beginPath();ink.moveTo(130,-13);ink.lineTo(173,-15);
        ink.moveTo(130,2);ink.lineTo(156,1);ink.stroke();
      }else ink.fillText(writing,0,0,490);
      ink.restore();
      gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,inkTexture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,inkCanvas);
      lastInscription=writing;
    }
    let pane=0;
    if(writing){
      const glass=WORLD.washroom.mirror;
      const hitZ=camera.z+(glass.x-camera.x)/Math.tan(camera.yaw);
      pane=hitZ>glass.z?1:2;
    }
    gl.uniform2f(uniforms.mirrorState,pane,wet?1:0);
    const mask=visible&&game.day===2&&!game.mystery.mirrorNote?(game.washroom.cleared||0):-1;
    const age=visible&&game.washroom.printAt!=null?(clock-game.washroom.printAt)*.001:-1;
    if(visible)prepareCondensation();
    gl.uniform4f(uniforms.mirrorTouch,mask,age<6?age:-1,camera.swipeX??-2,camera.swipeY??-2);
    const beat=visible && MYSTERY.mirrorBeat(game,clock);
    if(!beat){gl.uniform4f(uniforms.glassBeat,0,0,0,0);return;}
    gl.uniform4f(uniforms.glassBeat,beat.hand,beat.strike,beat.left,beat.right);
    if(beat.hand<=0)return beat;
    if(!actors.mirrorFingers){
      const hand=meshBuilder();hand.asset('mirrorFingers',[1.27,1.25,1.17]);
      actors.mirrorFingers=hand.finish();
    }
    // This is a solid mesh. Sink the wrist behind the pane and let the glass
    // depth-test the retreat. Rotate, rather than reversing triangle winding.
    const side=pane===1?1:-1,glass=WORLD.washroom.mirror;
    const rise=1-beat.hand;
    const roll=(side===1?0:Math.PI)+.054*beat.strike+.245*rise-.029*Math.sin(beat.age*.004)*(1-beat.strike);
    bind(actors.mirrorFingers,glass.x-.003-.148*rise,2.010-.083*rise,
      glass.z+side*.004,Math.PI/2,roll);
    return beat;
  }
  function prepareCondensation(){
    if(!printed){
      const print=artboard(256,320);
      drawCondensationPrint(print.getContext('2d'));
      gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,inkTexture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,160,gl.RGBA,gl.UNSIGNED_BYTE,print);
      printed=true;
    }
  }
  const roomPower=new Float32Array(powerSlots*4);
  let lastBuffer=null,lightsUploaded=false;
  let performanceStart=null,lastPoseTime=0,bodyYaw=0,lookYaw=0,playingHand=0;
  let irisYaw=0,irisPitch=0,neckRoll=0,headPitch=0;
  function drawAccompanist(game,camera,time,visible){
    const music=game.music,ghost=music.shadow;
    const watcher=game.players?.[music.guardBy] || game.players?.[music.playerStarted] || camera;
    const facing=Math.atan2(watcher.x-ghost.x,watcher.z-ghost.z);
    const shoulder=(music.door==='musicRearDoor'?-1:1)*.62*(1-ghost.progress);
    const playing=!(ghost.held || time<music.hushUntil || music.progress===3);
    const watching=Boolean(music.guardBy);
    // Eyes find the lamp first. Her face stays over the invisible keyboard for a beat.
    const beamAge=watching?Math.max(0,time-(music.guardSince||game.tickAt||time)):0;
    const t=Math.min(1,Math.max(0,(beamAge-170)/250)),turn=t*t*(3-2*t);
    const headTarget=facing-.125*(1-turn);
    const dt=Math.min(.25,Math.max(0,(time-lastPoseTime)/1000));
    const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
    const fresh=performanceStart!==music.startedAt || time<lastPoseTime || time-lastPoseTime>1500;
    if(fresh){
      bodyYaw=facing+shoulder;lookYaw=headTarget;playingHand=Number(playing);
      performanceStart=music.startedAt;
    }else{
      if(!watching || beamAge>=420)bodyYaw+=angleDelta(facing+shoulder,bodyYaw)*(1-Math.exp(-1.45*dt));
      lookYaw+=angleDelta(headTarget,lookYaw)*(1-Math.exp(-(watching?15:4)*dt));
      playingHand+=(Number(playing)-playingHand)*(1-Math.exp(-8*dt));
    }
    lastPoseTime=time;
    const round=Math.max(0,music.round-1);
    const duration=ELISE_SCORE.roundDurationsMs[round];
    const seconds=Math.max(0,(time-music.due+duration)/1000)*ELISE_SCORE.rates[round];
    // Two alternating keys followed by a rest. The fingers settle when the beam holds her.
    const beat=seconds/.30,phrase=beat%8;
    const press=phase=>Math.pow(Math.max(0,Math.sin(Math.PI*phase)),2);
    const release=Math.min(1,Math.max(0,5.5-phrase));
    const left=.12+.71*press(beat)*release,right=.04+.64*press(beat-1)*release;
    const neck=Math.max(-.84,Math.min(.84,angleDelta(lookYaw,bodyYaw)));
    const bow=.16+.02*Math.sin(seconds*1.8);
    const desiredPitch=watching?bow+(-.12-bow)*turn:bow*playingHand;
    const desiredRoll=.045+.25*turn;
    const neckBlend=fresh?1:1-Math.exp(-14*dt);
    headPitch+=(desiredPitch-headPitch)*neckBlend;
    neckRoll+=(desiredRoll-neckRoll)*neckBlend;
    const eyeBlend=fresh?1:1-Math.exp(-(watching?32:6)*dt);
    const desiredYaw=watching?Math.max(-.20,Math.min(.20,angleDelta(facing,bodyYaw+neck))):-.17;
    const separation=Math.hypot(watcher.x-ghost.x,watcher.z-ghost.z);
    const vertical=Math.atan2(1.616-(watcher.eyeHeight||1.59),Math.max(.01,separation))-headPitch;
    irisYaw+=(desiredYaw-irisYaw)*eyeBlend;
    irisPitch+=((watching?Math.max(-.12,Math.min(.12,vertical)):.10)-irisPitch)*eyeBlend;
    gl.uniform4f(uniforms.pianistPose,neck,.31+(left-.31)*playingHand,.20+(right-.20)*playingHand,headPitch);
    gl.uniform3f(uniforms.pianistLook,irisYaw,irisPitch,neckRoll);
    if(visible)bind(actors.shadow,ghost.x,rise,ghost.z,bodyYaw);
  }
  const paneX=WORLD.spots.dutyPane.targetX;
  const paneBounds={x1:paneX-.38,x2:paneX+.38,y1:1,y2:2.5,z1:7.18,z2:7.25};
  function drawDutyPane(m,clock){
    const a=paneMotion(m,clock);
    gl.uniform4f(uniforms.dutyGlass,a.mist,Math.min(1,a.slide/.38),a.ink,a.symbol);
    if(a.face){
      gl.uniform4f(uniforms.pianistPose,-.17+.19*a.lean,.3,.3,-.029+.112*a.turn);
      gl.uniform3f(uniforms.pianistLook,.085-.14*a.turn,.012,.06+.19*a.turn);
      gl.uniform1f(uniforms.spareTorch,-1);
      bind(actors.shadow,paneX+.031,.022-.862*a.fall,7.433+.48*(1-a.lean),Math.PI);
      gl.uniform1f(uniforms.spareTorch,0);
    }
    if(a.hand){
      if(!actors.paneHand){
        const m=meshBuilder();m.asset('paneHand');actors.paneHand=m.finish();
      }
      gl.uniform1f(uniforms.spareTorch,-1.875);
      bind(actors.paneHand,paneX-.164,.91+.67*a.press-.754*a.slide,
        7.201+.131*(1-a.press)+.13*Math.max(0,a.slide-.38),Math.PI);
      gl.uniform1f(uniforms.spareTorch,0);
    }
  }
  let viewPlanes=[],viewRoom=null,viewEye,viewHeight=0,viewGate,viewRevision=0;
  let previousView;
  // Solid partitions run from the outside wall to the corridor.
  // Keep every box straddling a wall or reaching a corridor opening.
  function behindPartition(x1,x2,z2){
    return viewRoom && z2>0 && z2<viewRoom.z2-.06 && (x2<viewRoom.x1-.06||x1>viewRoom.x2+.06);
  }
  function inView(b,floorY=0,indoor=b.indoor){
    if(behindPartition(b.x1,b.x2,b.z2))return false;
    for(let p=0;p<viewPlanes.length;p++){
      const plane=viewPlanes[p],i=plane[0],j=plane[1],k=plane[2];
      if(i*(i>0?b.x2:b.x1)+j*(floorY+(j>0?b.y2:b.y1))+k*(k>0?b.z2:b.z1)<plane[3]-.04)return false;
    }
    if(b.portal && !throughCorridor(viewEye,b,b.portal,viewHeight-floorY))return false;
    if(indoor){
      if(viewGate && floorY===(previousView.floor-1)*rise && !outOfRoom(viewEye,b,viewGate))return false;
      if(!throughFoyer(viewEye,b,foyer,foyerDoor))return false;
      if((floorY===0?viewHeight>rise:viewHeight<rise) &&
        !throughStairwell(viewEye,viewHeight,b,floorY,rise,WORLD.stairs))return false;
    }
    return true;
  }
  // Static floor sections and repeated furniture both use contiguous
  // ranges. Keep just the most recent list (in indices or instances).
  // Moving objects, illumination and reflections still update each frame.
  function visibleRanges(group,boxes,floorY){
    const cache=group.visible??={runs:new Uint32Array(2*boxes.length)};
    if(cache.frame===viewRevision && cache.room===viewRoom && cache.gate===viewGate && cache.base===floorY)return cache;
    let end=0,used=0,open=false;
    for(const b of boxes){
      if(inView(b,floorY)){
        if(!open)cache.runs[used++]=end;
        open=true;
      }else if(open){cache.runs[used++]=end;open=false;}
      end+=b.count;
    }
    if(open)cache.runs[used++]=end;
    cache.frame=viewRevision;cache.room=viewRoom;cache.gate=viewGate;cache.base=floorY;cache.used=used;
    return cache;
  }
  function drawSections(mesh,floorY){
    const {runs,used}=visibleRanges(mesh,mesh.sections,floorY);
    if(!used)return;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.elements);
    for(let i=0;i<used;i+=2){
      gl.drawElements(gl.TRIANGLES,runs[i+1]-runs[i],mesh.bytes===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,runs[i]*mesh.bytes);
    }
  }
  function useVertices(mesh){
    if(mesh.buffer!==lastBuffer){
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);lastBuffer=mesh.buffer;
      let offset=0;
      for(let i=0;i<attributes.length;i++){
        const n=i<3?3:2;
        gl.vertexAttribPointer(attributes[i],n,gl.FLOAT,false,52,offset*4);offset+=n;
      }
    }
  }
  function drawPlacements(floor){
    const placements=plans[floor].placements;
    if(!placements)return;
    const y=(floor-1)*rise;
    gl.uniform3f(uniforms.offset,0,y,0);
    gl.uniform4f(uniforms.spin,1,0,-2,0);
    for(const attr of placementAttrs){
      gl.enableVertexAttribArray(attr);
      batches.vertexAttribDivisorANGLE(attr,1);
    }
    for(const group of placements.list){
      const {boxes,model,start}=group;
      const {runs,used}=visibleRanges(group,boxes,y);
      if(!used)continue;
      useVertices(model);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.elements);
      gl.bindBuffer(gl.ARRAY_BUFFER,placements.buffer);
      for(let i=0;i<used;i+=2){
        const first=runs[i],end=runs[i+1];
        // Point at a contiguous visible run. No buffer updates when walking.
        const byte=(start+8*first)*4;
        gl.vertexAttribPointer(placementAttrs[0],4,gl.FLOAT,false,32,byte);
        gl.vertexAttribPointer(placementAttrs[1],4,gl.FLOAT,false,32,byte+16);
        batches.drawElementsInstancedANGLE(gl.TRIANGLES,model.count,model.bytes===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0,end-first);
      }
    }
    for(const attr of placementAttrs){
      batches.vertexAttribDivisorANGLE(attr,0);gl.disableVertexAttribArray(attr);
    }
  }
  function bind(mesh,x=0,y=0,z=0,yaw=0,roll=0){
    if(mesh.parts){
      for(const part of mesh.parts)bind(part,x,y,z,yaw,roll);
      return;
    }
    gl.uniform3f(uniforms.offset,x,y,z);
    gl.uniform4f(uniforms.spin,Math.cos(yaw),Math.sin(yaw),roll?Math.cos(roll):1,roll?Math.sin(roll):0);
    drawGeometry(mesh,y);
  }
  function drawGeometry(mesh,y=0){
    useVertices(mesh);
    if(mesh.sections?.length)drawSections(mesh,y);
    else if(mesh.elements){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.elements);
      gl.drawElements(gl.TRIANGLES,mesh.count,mesh.bytes===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
    }
    else gl.drawArrays(gl.TRIANGLES,0,mesh.count);
  }
  // Project just the rescuer mesh from a virtual eye behind the glass.
  // Unlike a flipped screen image this still works when the viewer is off
  // axis, the inspection camera moves, or the torch is below the real view.
  function makePortrait(){
    const vs=`
      ${studentPose}
      attribute vec3 pos,norm,col;
      attribute vec2 surface,uv;
      varying mediump vec3 portraitUV;
      varying mediump vec4 headPoint;
      uniform vec3 eye,offset;
      uniform vec4 pane; // distance to glass, centre Z/Y, swap axes
      uniform vec2 extent;
      uniform vec4 pose; // yaw, pitch, involuntary head turn, step
      varying mediump vec3 colour;
      mat2 turn(float a){
        float c=cos(a),s=sin(a);
        return mat2(c,-s,s,c);
      }
      void main(){
        vec3 v=pos,n=norm;
        bool head=surface.y< -18.5;
        bool suit=surface.x< -4.4 && surface.x> -4.9;
        portraitUV=vec3(uv,head?1.:suit?surface.x:0.);
        if(head||suit)animateStudent(v,uv,head);
        vec2 across=turn(pose.x+pose.z)*vec2(1.,0.);
        headPoint=vec4(pos.x,521.+(1.468-pos.y)/.000484,pos.z,
                       dot(normalize(eye.xz-offset.xz),across));
        if(!head && surface.y< -10.5){
          mat2 grip=turn(pose.y);
          vec2 wrist=vec2(1.327,.249);
          v.yz=wrist+grip*(v.yz-wrist);
          n.yz=grip*n.yz;
        }else if(head){
          // The head rotates rigidly above the collar while the neck flexes.
          float weight=smoothstep(1.42,1.472,pos.y);
          mat2 nod=turn(clamp(pose.y,-.49,.54)*weight);
          mat2 twist=turn(pose.z*weight);
          vec3 pin=vec3(0.,1.49,.012);
          v-=pin;
          v.yz=nod*v.yz; n.yz=nod*n.yz;
          v.xz=twist*v.xz; n.xz=twist*n.xz;
          v+=pin;
        }
        float leg=sign(pos.x)*pose.w*(1.-smoothstep(.02,.90,pos.y));
        v.z+=.23*leg;
        v.y+=.052*max(0.,leg);
        mat2 body=turn(pose.x);
        v.xz=body*v.xz; n.xz=body*n.xz;
        vec3 ray=v+offset-eye;
        // Intersect the virtual eye ray with the silver in homogeneous
        // coordinates. Larger world Z is the left edge of either glass.
        vec2 hit=vec2(pane.y-eye.z,eye.y-pane.z)*ray.x+vec2(-ray.z,ray.y)*pane.x;
        vec2 clip=hit/extent;
        gl_Position=vec4(pane.w>.5?clip.yx:clip,ray.x-.12,ray.x);
        float key=max(0.,dot(n,normalize(vec3(-.61,.73,-.32))));
        float fill=max(0.,dot(n,normalize(vec3(-.64,-.26,.55))));
        float rim=pow(1.-clamp(dot(n,-normalize(ray)),0.,1.),3.);
        float light=head?.68+.38*key+.18*fill:.41+.68*key+.30*fill;
        colour=col*light*vec3(.94,1.,1.01);
        colour+=vec3(.10,.14,.15)*rim*(.25+.75*key);
        if(!head && surface.y< -11.5)colour=vec3(.85,.98,1.);
      }`;
    const fs=`
      precision mediump float;
      varying mediump vec3 colour,portraitUV;
      varying mediump vec4 headPoint;
      uniform sampler2D facePlate;
      ${portraitSample}
      void main(){
        vec3 c=colour;
        if(portraitUV.z>.5)c*=portraitSkin(facePlate,portraitUV.xy,headPoint);
        if(portraitUV.z< -4.4)c*=studentCloth(facePlate,portraitUV.xy,portraitUV.z);
        gl_FragColor=vec4(c,1.);
      }`;
    const pass=gl.createProgram();
    gl.attachShader(pass,shader(gl.VERTEX_SHADER,vs));
    gl.attachShader(pass,shader(gl.FRAGMENT_SHADER,fs));
    // Share the existing indexed mesh, vertex pointers and attribute slots.
    for(const [i,name] of ['pos','norm','col','uv','surface'].entries())
      gl.bindAttribLocation(pass,attributes[i],name);
    gl.linkProgram(pass);
    if(!gl.getProgramParameter(pass,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pass));
    const loc={};
    for(const name of ['eye','offset','pose','pane','extent','studentLife'])loc[name]=gl.getUniformLocation(pass,name);
    // Use the long axis for the width of the basins or the height of the
    // corridor glass. Both rooms share one colour and depth allocation.
    const limit=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const scale=canvas.width>=1152 && limit>=2048?2:canvas.width>=700 && limit>=1536?1.5:1;
    const w=1024*scale,h=448*scale,texture=gl.createTexture(),depth=gl.createRenderbuffer(),target=gl.createFramebuffer();
    gl.useProgram(pass);gl.uniform1i(gl.getUniformLocation(pass,'facePlate'),7);gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0+7);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D,foyerTexture);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    if(!ok){
      gl.deleteTexture(texture);gl.deleteRenderbuffer(depth);gl.deleteFramebuffer(target);
      gl.deleteProgram(pass);
      return false;
    }
    function drawActor(p,turn,step,clock){
      gl.uniform4f(loc.studentLife,...investigatorLife(clock,p.id));
      gl.uniform3f(loc.offset,p.x,WORLD.relativeHeight(p.floor,p.x,p.z),p.z);
      gl.uniform4f(loc.pose,p.yaw||0,p.fitting?-.72:p.pitch||0,turn,step);
      actors.peer??=actor('peer');
      drawGeometry(actors.peer);
      if(p.lamp&&!p.fitting){
        actors.lens??=actor('lens');
        drawGeometry(actors.lens);
      }
    }
    return function(pane,camera,peers,turn,width,height,clock){
      const gap=camera.x-pane.x;
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,w,h);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pass);
      if(investigatorTexture){
        gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,investigatorTexture);
      }
      gl.uniform3f(loc.eye,pane.x-gap,viewHeight-(pane.floor-1)*rise,camera.z);
      gl.uniform4f(loc.pane,gap,pane.z,(pane.low+pane.high)*.5,pane.wash?0:1);
      gl.uniform2f(loc.extent,pane.half,(pane.high-pane.low)*.5);
      const step=camera.glassPose||camera.rollInk?0:Math.max(-1,Math.min(1,((camera.eyeHeight||1.59)-1.59)*40));
      drawActor(camera.playerPose,turn,step,clock);
      for(const p of peers||[])if(p&&!p.away&&!p.trapped&&nearPane(p,pane))drawActor(p,0,0,clock);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.clearColor(.055,.092,.113,1);gl.viewport(0,canvas.height-height,width,height);
      gl.useProgram(program);
      return texture;
    };
  }
  function nearPane(p,pane){
    return p?.floor===pane.floor && p.x>pane.x && p.x<18 &&
      WORLD.roomAt(p.floor,p.x,p.z)?.id===pane.room;
  }
  // Same wrist and lens centre as the lit mesh. Suppress bloom when the
  // beam swings out of the viewer's eyes, even if the lens is still visible.
  function aimReflectedLens(p,pane,camera,base){
    if(!p.lamp||p.fitting){gl.uniform4f(uniforms.reflectedLens,0,0,0,0);return;}
    const {yaw=0,pitch=0}=p,c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const forward=.249+.127*cp-.041*sp;
    const x=p.x+.158*c+forward*s,z=p.z-.158*s+forward*c,y=base+1.327+.041*cp+.127*sp;
    const dx=2*pane.x-camera.x-x,dz=camera.z-z,dy=viewHeight-y;
    const cosine=((dx*s+dz*c)*cp+dy*sp)/Math.max(.001,Math.hypot(dx,dy,dz));
    gl.uniform4f(uniforms.reflectedLens,x,y,z,Math.max(0,Math.min(1,(cosine-.90)*11)));
  }
  let portraitPass;
  function drawMirrors(camera,peers,nearStairs,beat,rollPose,width,height,clock){
    for(const pane of mirrors){
      const base=(pane.floor-1)*rise;
      if((pane.floor!==camera.floor&&!nearStairs)||camera.x<=pane.x||!inView(pane.bounds,base))continue;
      const self=camera.playerPose;
      let image;
      if(!portraitPending && nearPane(self,pane)&&nearPane(camera,pane)){
        // During the taps the image looks towards the centre rail on its own.
        // This is visual only. Never rotate the real player or puzzle camera.
        const turn=pane.wash && beat?Math.sign(pane.z-self.z)*(.91*beat.hand+.11*beat.strike):0;
        portraitPass??=makePortrait();
        if(portraitPass)image=portraitPass(pane,camera,peers,turn,width,height,clock);
      }
      if(image){
        let opacity=.97*Math.min(1,(18-camera.x)/4);
        if(!pane.wash && rollPose){
          // Yield the glass to the approaching child, including the farewell.
          const approach=Math.min(1,Math.max(0,(2.24-rollPose.distance)/1.65));
          opacity*=1-rollPose.fade*Math.max(approach,rollPose.fright,rollPose.hand);
        }
        gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,image);
        aimReflectedLens(self,pane,camera,base);
        gl.uniform1f(uniforms.portrait,opacity);
      }
      bind(pane.mesh,0,base);
      if(image){
        gl.uniform1f(uniforms.portrait,0);
        gl.bindTexture(gl.TEXTURE_2D,foyerTexture);
      }
    }
  }
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.055,.092,.113,1);
  function draw(camera,game,peers=[],quality,gameNow){
    const leaving=Number.isFinite(camera.departureMs) && game?.phase==='won' && !game.practice;
    const escape=leaving?departurePose(camera.departureMs,gate,game.mystery.roll?.released):null;
    const ritual=Number.isFinite(camera.shroudMs) && game?.day===2 && game.science.sealed && game.phase==='active'
      ?shroudPose(camera.shroudMs,WORLD.spots.mannequin,canvas.width/Math.max(1,canvas.height)):null;
    if(ritual)camera=ritual;
    if(escape)camera=escape;
    viewEye=camera;
    const {x,z,yaw,pitch=0,floor=1}=camera;
    const floorBase=(floor-1)*rise, feet=floorBase+WORLD.relativeHeight(floor,x,z),y=feet+(camera.eyeHeight||1.59);
    viewHeight=y;
    const cp=Math.cos(pitch),sp=Math.sin(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
    const pa=camera.paMixer,rect=pa?.bounds;
    const scaleX=rect?canvas.width/(pa.width||canvas.width):1,scaleY=rect?canvas.height/(pa.height||canvas.height):1;
    const width=Math.round(rect?rect.w*scaleX:canvas.width*(camera.cropX||1));
    const height=Math.round(rect?rect.h*scaleY:canvas.height*(camera.cropY||1));
    if(!width||!height||!plans[floor])return;
    const syScale=rect?2*paRack.lens:1.48,sx=syScale*height/width;
    viewGate=null;
    const prev=previousView;
    if(!prev || prev.x!==x || prev.y!==y || prev.z!==z || prev.floor!==floor || prev.pitch!==pitch ||
       prev.yaw!==yaw || prev.sx!==sx || prev.syScale!==syScale){
      previousView={x,y,z,floor,pitch,yaw,sx,syScale};
      viewRevision++;
      viewPlanes=[[-cy*sx,0,sy*sx],[cy*sx,0,-sy*sx],[-sy*sp*syScale,cp*syScale,-cy*sp*syScale],
        [sy*sp*syScale,-cp*syScale,cy*sp*syScale]].map(([i,j,k])=>{
          i+=sy*cp;j+=sp;k+=cy*cp;return [i,j,k,i*x+j*y+k*z];
        });
    }
    gl.viewport(rect?Math.round(rect.x*scaleX):0,canvas.height-height-(rect?Math.round(rect.y*scaleY):0),width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uniforms.scale,sx,syScale);
    gl.uniform3f(uniforms.eye,x,y,z);gl.uniform4f(uniforms.basis,sy,cy,cp,sp);
    gl.uniform3f(uniforms.direction,sy*cp,sp,cy*cp);
    gl.uniform1f(uniforms.lamp,ritual?.49:camera.lamp?(camera.locked?.26:1):0);
    if(escape){
      const flicker=escape.ms>1120 && escape.ms<1270 || escape.ms>1470 && escape.ms<1530;
      gl.uniform3f(uniforms.departure,flicker?.24:1,escape.ms*.001,escape.returned?1:-1);
    }else gl.uniform3f(uniforms.departure,0,0,0);
    const key=floor===2?pressedKey(game?.music,gameNow??game?.tickAt):null;
    gl.uniform4f(uniforms.keyAction,key?.index??-32,key?.angle??0,camera.keyboard?1:0,camera.hover??-32);
    if(camera.keyboard){
      viewRoom=hall;
      bind(plans[floor].opaque,0,floorBase);
      return;
    }
    projectTorch(teamTorch(camera,peers),game?.washroom,gameNow??game?.tickAt);
    const cast=floor===2&&!game?.science?.sealed?game?.science:null;
    gl.uniform2f(uniforms.castCentre,cast?.x??-1,cast?.z??0);
    if(cast)gl.uniform2f(uniforms.castAxes,Math.cos(cast.yaw||0),Math.sin(cast.yaw||0));
    if(rect){
      gl.uniform3f(uniforms.study,0,0,-3);
      viewRoom=WORLD.floors[1].rooms.find(r=>r.id==='broadcast');
      bind(plans[1].opaque);
      drawPaControls(game,gameNow??game?.tickAt,pa.phase);
      return;
    }
    if(camera.study){
      const kind=({stallKey:1,chestPin:2,stubDriver:3,sealPair:9,loanCard:5,rollShoes:6,heart:7,fitting:7,wetTrace:8})[camera.study]||4;
      gl.uniform3f(uniforms.study,Math.cos(camera.turn),Math.sin(camera.turn),kind);
      if(kind===1)gl.uniform2f(uniforms.keyRoll,Math.cos(camera.keyAngle||0),Math.sin(camera.keyAngle||0));
      if(kind===9 || camera.study==='sealLeft'||camera.study==='sealRight'){
        const fit=camera.sealFit;
        gl.uniform4f(uniforms.sealSlip,.08+(fit?.gap||0),fit?.z||0,Math.cos(fit?.turn||0),Math.sin(fit?.turn||0));
        if(camera.flip){
          const order=WORLD.lid.orders[game?.music?.sealCode]||WORLD.lid.orders[0];
          if(order!==diagramOrder){
            // Reuse the front geometry and only retain the current order.
            const sheet=artboard(504,684),ink=sheet.getContext('2d');
            ink.scale(1.5,1.5);drawSealBack(ink,order);
            if(diagramTexture)gl.deleteTexture(diagramTexture);
            diagramTexture=upload(sheet,7,false);diagramOrder=order;
          }else{
            gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,diagramTexture);
          }
        }else{
          if(!sealTexture){
            const sheet=artboard(576,616),ink=sheet.getContext('2d');
            ink.scale(2,2);drawSealFace(ink);
            sealTexture=upload(sheet,7,false);
          }else{
            gl.activeTexture(gl.TEXTURE0+7);
            gl.bindTexture(gl.TEXTURE_2D,sealTexture);
          }
        }
        investigation.preview(camera.study,bind,camera.turn,camera.flip,3,null,game?.music?.sealCode,0,fit);
        gl.bindTexture(gl.TEXTURE_2D,foyerTexture);
        return;
      }
      if(kind===8){
        // The sheet temporarily borrows the foyer sampler. Allocate it once
        // on discovery, leaving the WebGL 1 eight-sampler budget unchanged.
        if(!traceTexture){
          const sheet=artboard(496,708);
          drawTraceSheet(sheet.getContext('2d'));
          traceTexture=upload(sheet,7,false);
        }else{
          gl.activeTexture(gl.TEXTURE0+7);
          gl.bindTexture(gl.TEXTURE_2D,traceTexture);
        }
        const elapsed=Math.min(5000,Math.max(0,camera.traceElapsed??5000));
        gl.uniform2f(uniforms.traceTime,12+elapsed*.0002,1);
        investigation.preview(camera.study,bind,camera.turn);
        gl.bindTexture(gl.TEXTURE_2D,foyerTexture);
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
        // The same mesh used for the soles. Origin on the sheet is (248,368).
        bind(rubbingMesh,.007*Math.sin(camera.turn),.013-.085,.007*Math.cos(camera.turn),camera.turn);
        gl.depthMask(true);gl.disable(gl.BLEND);
        return;
      }
      investigation.preview(camera.study,bind,camera.turn,camera.flip,camera.notch,camera.pinTurn,game?.music?.sealCode,camera.keyAngle);
      if(camera.flip && camera.compare && camera.study==='rollShoes'){
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
        const x=.062*camera.compare;
        gl.uniform2f(uniforms.traceTime,15,.81);
        bind(rubbingMesh,x*Math.cos(camera.turn),0,-x*Math.sin(camera.turn),camera.turn);
        gl.depthMask(true);gl.disable(gl.BLEND);
      }
      return;
    }
    if(camera.seal){
      gl.uniform3f(uniforms.study,0,0,-2);
      viewRoom=hall;
      bind(plans[floor].opaque,0,floorBase);
      investigation.lidPuzzle(game.music,bind,gameNow??game.tickAt,camera.back);
      return;
    }
    const register=camera.registerElapsed!=null?registerFrame(WORLD.spots.rollBook,camera.registerElapsed):null;
    if(register){
      const {x,y,z,yaw,tilt}=register,len=.15*Math.cos(tilt),h=.15*Math.sin(tilt);
      gl.uniform3f(uniforms.study,y-.872,h,-1.25);
      gl.uniform4f(uniforms.registerCast,x,z+.0026,len*Math.cos(yaw)+.21*h,-len*Math.sin(yaw)+.33*h);
    }else gl.uniform3f(uniforms.study,0,0,camera.tagElapsed!=null || camera.pullNote?-1:0);
    let changed=!lightsUploaded;
    for(let i=0;i<zones.length;i++){
      const on=game?.lights?.[zones[i].id]===true?1:0;
      if(roomPower[i]!==on){roomPower[i]=on;changed=true;}
    }
    if(changed){
      gl.uniform4fv(uniforms['power[0]'],roomPower);
      lightsUploaded=true;
    }
    viewRoom=WORLD.floors[floor].rooms.find(r=>r.z1===0 && x>r.x1 && x<r.x2 && z<r.z2-.06);
    if(viewRoom && z>=0 && !/^(stairs|east)/.test(viewRoom.id))viewGate=portals[floor].get(viewRoom.id);
    const visitor=prepareLockup(camera,game,gameNow??game?.tickAt??0);
    const nearby=WORLD.stairAt(x,z,4.0),other=floor===1?2:1;
    // The only opening between stories is the stairwell. Stay conservative
    // while the eye crosses the floor slab on the upper run.
    let nearStairs=!!nearby && (!!WORLD.stairAt(x,z) || inView({...nearby,y1:rise-.22,y2:rise+.03}));
    if(nearStairs && !viewRoom){
      const door=WORLD.floors[floor].doors.find(d=>d.room===(nearby.id==='central'?'stairs':'east')+floor);
      if(door && z>door.z+.15){
        nearStairs=inView({x1:door.x-door.width/2,x2:door.x+door.width/2,
          y1:0,y2:2.56,z1:door.z-.12,z2:door.z+.12},floorBase);
      }
    }
    const viewWashroom=(floor===1||nearStairs)&&inView(washBounds);
    const roll=game?.mystery?.roll,clock=gameNow??game?.tickAt??0;
    let rollPose,beat;
    if(floor===2 && roll && !game.practice && x<15){
      const a=rollReflection(roll,game.players?.[game.book],camera.rollInk?.order.length,clock);
      rollPose=a;
      if(a.ink || a.fright)prepareCondensation();
      if(a.ink)updateRollInk(camera.rollInk);
      gl.uniform3f(uniforms.attendance,a.distance,a.fade,a.hand);
      gl.uniform3f(uniforms.rollInk,a.ink,a.fright,a.palm);
    }else{
      gl.uniform3f(uniforms.attendance,0,0,0);
      gl.uniform3f(uniforms.rollInk,0,0,0);
    }
    const now=performance.now()*.001;
    if(viewWashroom){updateWashroom(game,now,gameNow);beat=prepareMirror(game,camera,clock);}
    if(floor===2 || nearStairs){
      const angle=pendulumAngle(game?.music,clock);
      gl.uniform2f(uniforms.pendulumTurn,Math.sin(angle),1-Math.cos(angle));
      drawMusicPulls(game,clock,angle-centreArm);
    }
    if(viewWashroom)drawThirdStall(game,clock);
    if(nearStairs){bind(plans[other].opaque,0,(other-1)*rise);drawPlacements(other);}
    bind(plans[floor].opaque,0,floorBase);drawPlacements(floor);bind(stairsMesh);
    drawMirrors(camera,peers,nearStairs,beat,rollPose,width,height,clock);
    if(game?.day===1 && !game.practice && game.mystery?.paneAt!=null &&
       floor===1 && viewRoom?.id==='class1a' && inView(paneBounds))
      drawDutyPane(game.mystery,clock);
    else gl.uniform4f(uniforms.dutyGlass,0,0,0,0);
    if(floor===1||nearStairs){
      if(camera.regulator)drawClockInk(camera.regulator);
      if(escape || inView(exitBounds)){
        for(const [index,leaf] of gateLeaves.entries()){
          const side=1-2*index;
          bind(leaf,gate.x+side*1.19,0,gate.z,Math.PI+side*(escape?.swing[index]||0));
        }
      }
      if(!(game?.science?.sealed&&game?.music?.sealed)&&inView(exitBounds))
        bind(lockMesh,gate.x,0,gate.z,gate.yaw);
      if(inView(leafBounds)){
        const opening=entry.openness(game?.washroom,gameNow??game?.tickAt);
        for(let i=0;i<entryLeaves.length;i++)bind(entryLeaves[i],entry.panelX(i,opening),0,entry.panels[i].z);
      }
    }
    drawEastLatch(game,clock);
    if(floor===1 && inView(paBounds))drawPaControls(game,clock);
    if(viewWashroom)drawBasinParts();
    if(floor===2||nearStairs){
      // Both figures fit inside a 1.15 m sphere centred a metre above their base.
      // Test all four view planes, including the pitched camera on the stair landing.
      const halfX=width/(1.48*height),halfY=1/1.48,radius=1.15;
      const marginX=radius*Math.hypot(1,halfX),marginY=radius*Math.hypot(1,halfY);
      const figureVisible=(px,pz,room)=>{
        if(behindPartition(px-radius,px+radius,pz+radius))return false;
        const dx=px-x,dz=pz-z,dy=rise+1-y;
        const forward=dx*sy+dz*cy,depth=forward*cp+dy*sp;
        if(depth<=-radius || Math.abs(dz*sy-dx*cy)>depth*halfX+marginX ||
          Math.abs(dy*cp-forward*sp)>depth*halfY+marginY)return false;
        const b={x1:px-radius,x2:px+radius,z1:pz-radius,z2:pz+radius,y1:1-radius,y2:1+radius};
        return throughCorridor(camera,b,portals[2].get(room),y-rise) &&
          throughStairwell(camera,y,b,rise,rise,WORLD.stairs);
      };
      const model=WORLD.spots.mannequin;
      const modelX=ritual?model.targetX:game?.science?.x??model.targetX;
      const modelZ=ritual?model.targetZ:game?.science?.z??model.targetZ;
      if(figureVisible(modelX,modelZ,'science')){
        const unit=game?.science,fixed=unit?.stand && !unit.sealed;
        const yaw=ritual?0:unit?.yaw||0;
        const bare=ritual?ritual.lift>.26:!unit?.sealed;
        if(ritual)gl.uniform4f(uniforms.castPose,0,0,0,0);
        else gl.uniform4f(uniforms.castPose,unit?.neck||0,unit?.bow||0,unit?.gaze||0,
          game?.day===1 && !unit?.sealed && (fixed || unit?.watched)?1:0);
        if(fixed)gl.uniform1f(uniforms.spareTorch,1);
        if(bare)bind(actors.model,modelX,rise,modelZ,yaw);
        if(unit?.sealed){
          if(ritual)gl.uniform2f(uniforms.drape,ritual.lift,ritual.pulse);
          bind(actors.sheet,modelX,rise,modelZ,yaw);
          if(ritual)gl.uniform2f(uniforms.drape,0,0);
        }
        if(fixed){
          gl.uniform1f(uniforms.spareTorch,0);
          actors.watch??=actor('watch');
          bind(actors.watch,modelX,rise,modelZ,yaw);
        }
        if(unit?.installed && bare){
          bind(actors.heart,modelX,rise,modelZ,yaw);
        }
        if(unit?.installed && !unit.sealed){
          actors.snag??=actor('snag');actors.fray??=actor('fray');
          bind(actors.snag,modelX,rise,modelZ,yaw);
          const time=(gameNow??game.tickAt)*.001;
          const ca=Math.cos(yaw),sa=Math.sin(yaw);
          bind(actors.fray,modelX+.227*ca+.116*sa,rise+1.371,modelZ+.116*ca-.227*sa,
            yaw+.24*Math.sin(time*6)+.13*Math.sin(time*13));
        }
      }
      const ghost=game?.music?.shadow;
      if(visitor && figureVisible(visitor.x,visitor.z,'empty2'))drawVisitor(visitor);
      if(ghost)drawAccompanist(game,camera,gameNow??game.tickAt,figureVisible(ghost.x,ghost.z,'music'));
      if(game?.music?.sealed)bind(sealMesh,piano.x,rise,piano.z,piano.yaw);
      else if(game?.music?.progress===3 && game.mystery?.sealLeft && game.mystery?.sealRight && x<9)
        investigation.lidPuzzle(game.music,bind,clock,false);
    }
    investigation.draw(camera,game,bind,gameNow??game?.tickAt??0,pickups.heart.mesh,pickups.cloth.mesh,inView,register);
    if(!game?.book){
        const p=pickups.notebook;
        const drop=game?.bookDrop;
        if(!drop||drop.id==='book'){
          if(floor===WORLD.spots.book.floor && inView({x1:p.x-.31,x2:p.x+.31,z1:p.z-.31,z2:p.z+.31,
            y1:p.y-.06,y2:p.y+.13},floorBase,true))bind(p.mesh,p.x,floorBase+p.y,p.z,p.yaw);
        }else{
          const tread=WORLD.stairBookPosition(drop);
          if(tread || drop.floor===floor)bind(p.mesh,drop.x,(tread?.y??floorBase)+.03,tread?.z??drop.z,p.yaw);
        }
    }
    for(const peer of peers||[])if(peer&&!peer.away&&!peer.trapped&&(peer.floor===floor||nearStairs)){
      if(portraitPending)continue;
      const ground=(peer.floor-1)*rise+WORLD.relativeHeight(peer.floor,peer.x,peer.z);
      // Their projected beam is independent of whether the body is on screen.
      // A partner can still illuminate an object from behind the camera.
      const roomId=WORLD.roomAt(peer.floor,peer.x,peer.z)?.id;
      if(!inView({x1:peer.x-.96,x2:peer.x+.96,z1:peer.z-.96,z2:peer.z+.96,
        y1:-.14,y2:2.08,portal:portals[peer.floor].get(roomId)},ground,true))continue;
      const tilt=peer.fitting?-.72:(peer.pitch||0);
      gl.uniform4f(uniforms.studentLife,...investigatorLife(clock,peer.id));
      gl.uniform2f(uniforms.wristTilt,Math.cos(tilt),Math.sin(tilt));
      actors.peer??=actor('peer');
      if(investigatorTexture){
        gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,investigatorTexture);
      }
      bind(actors.peer,peer.x,ground,peer.z,peer.yaw||0);
      if(investigatorTexture)gl.bindTexture(gl.TEXTURE_2D,foyerTexture);
      if(peer.lamp&&!peer.fitting){
        actors.lens??=actor('lens');
        bind(actors.lens,peer.x,ground,peer.z,peer.yaw||0);
      }
    }
    // Let opaque indoor geometry reject distant trees and sky before shading.
    if(escape)bind(landing);
    bind(yardMesh);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    if(escape && escape.beat>=0){
      gl.uniform2f(uniforms.traceTime,escape.beat,1);
      bind(yardSoles,gate.x,0,20.72,escape.returned?0:Math.PI);
    }else if(!escape && (game?.bell?.paths?.[floor] || game?.afterSteps?.paths?.[floor]) && !viewRoom){
      const mark=(game.day===2?RULES.followingSteps:RULES.dismissalTrail)(game,floor,gameNow??game.tickAt);
      if(mark && Math.abs(mark.x-x)<17){
        gl.uniform2f(uniforms.traceTime,Math.min(20,mark.beat),mark.fade);
        bind(game.day===2?passingPrints:wetPrints,mark.x,floorBase,mark.z,-mark.side*Math.PI/2);
      }
    }
    if(viewWashroom)drawBasinWater(game,now);
    if(nearStairs)bind(plans[other].glass,0,(other-1)*rise);
    bind(plans[floor].glass,0,floorBase);
    gl.depthMask(true);gl.disable(gl.BLEND);
  }
  return {draw};
}
