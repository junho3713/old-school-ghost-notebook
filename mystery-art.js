/* Portable meshes for the sheets players find, the medicine locker and its key. */
const sealTear=[.49,.56,.50,.54,.45,.48,.42,.53,.51,.55,.48];
// Paused solo investigations advance the deck on a local clock. A second
// player sees the same action using the timestamp in the shared snapshot.
function tapePose(tape,now,elapsed){
  const track=tape?.track??16,play=tape?.motion==='play';
  const age=elapsed??(tape?.at!=null?now-tape.at:Infinity);
  const travel=play?1470:440,active=age>=0&&age<travel;
  const phase=active?age/travel:1;
  const direction=tape?.motion==='back'?-1:tape?.motion==='next'?1:0;
  const fraction=phase*phase*(3-2*phase);
  const position=track-direction*(1-fraction);
  const press=active?Math.max(0,Math.min(1,age/47,(travel-age)/93)):0;
  const tick=play&&active?2*Math.PI*phase:0;
  const marking=track===13&&play&&age>=0;
  return {display:phase<.47?track-direction:track,
    cuts:!marking||age>=1940?2:age>=1510?1:0,
    left:position*4.39+tick*2,right:position*6.87+tick*3,
    press,button:play?1:direction===-1?0:direction===1?2:-1,
    lamp:play&&active&&Math.sin(age*.045)+Math.sin(age*.021)>-.88};
}
// Free space below both storeys of the contact map. Leave the handprints
// between x=1000 and x=1600 and the floor shadows above y=824 untouched.
const keyWarningTile={x:1840,y:864,w:200,h:120};
function registerTiles(world){
  const marks=[...new Set(world.nameTag.roster.map(name=>name[0])),'X','O'];
  return [{x:32,y:856,row:0},{x:504,y:856,row:144},
    ...marks.map((letter,i)=>({x:1620+i%4*53,y:864+Math.floor(i/4)*72,letter}))];
}
// Page coordinates are shared by the moving pencil and the stroke geometry.
// Only the visible index count changes during a stroke, never the GPU buffers.
function registerStrokes(){
  const ring=[],arrow=[];
  for(let i=0;i<=80;i++){
    const a=-1.2+i*Math.PI/20,r=23.2+i*.05;
    ring.push([49+r*Math.cos(a)+.9*Math.sin(3*a),151+r*Math.sin(a)+1.3*Math.sin(2*a)]);
  }
  function curve(ax,ay,bx,by,cx,cy){
    for(let i=arrow.length?1:0;i<=11;i++){
      const f=i/11,j=1-f;
      arrow.push([j*j*ax+2*f*j*bx+f*f*cx,j*j*ay+2*f*j*by+f*f*cy]);
    }
  }
  curve(212,151,224,120,253,122);curve(253,122,282,121,296,151);
  arrow.push([287,149],[280,146],[288,148],[296,151],[295,142],[294,135]);
  return [ring,arrow];
}
function registerPose(paths,ms){
  const [ring,arrow]=paths,end=ring.length-1,total=end+arrow.length-1;
  const rest={u:57,v:347,h:.002,angle:-.025,tilt:0,count:0};
  if(ms<150)return rest;
  const writing=(path,n,preceding)=>{
    const [u,v]=path[n];
    return {u,v,h:.001,angle:.87+.09*Math.cos(n*.29),tilt:.71+.042*Math.sin(n*.26),count:preceding+n};
  };
  function lift(a,b,f){
    const w=f*f*(3-2*f),arc=4*f*(1-f),blend=k=>a[k]+(b[k]-a[k])*w;
    return {u:blend('u'),v:blend('v'),h:blend('h')+.018*arc,
      angle:blend('angle'),tilt:blend('tilt')+.13*arc,count:a.count};
  }
  if(ms<600)return lift(rest,writing(ring,0,0),(ms-150)/450);
  if(ms<1620)return writing(ring,Math.floor((ms-600)*end/1020),0);
  if(ms<1940)return lift(writing(ring,end,0),writing(arrow,0,end),(ms-1620)/320);
  if(ms<2530)return writing(arrow,Math.floor((ms-1940)*(arrow.length-1)/590),end);
  rest.count=total;
  if(ms<2890)return lift(writing(arrow,arrow.length-1,end),rest,(ms-2530)/360);
  if(ms<3210){
    const j=(ms-2890)/320;
    rest.h+=.007*Math.abs(Math.sin(j*2*Math.PI))*(1-j)**2;
    rest.angle+=.035*Math.sin(j*Math.PI)*(1-j);
  }
  return rest;
}
const registerArt={
  paths:registerStrokes(),yaw:-.13,
  px:u=>.015+(u-216)*.198/432,pz:v=>(v-144)*.198/432
};
function registerFrame(spot,ms){
  const {paths,yaw,px,pz}=registerArt,p=registerPose(paths,ms);
  const c=Math.cos(yaw),s=Math.sin(yaw),u=px(p.u),v=pz(p.v);
  return {x:spot.targetX+u*c+v*s,y:.872+p.h,z:spot.targetZ+v*c-u*s,
    yaw:yaw+p.angle,tilt:p.tilt,count:p.count};
}
function makeRegister(world,build,paint){
  const {px,pz,paths}=registerArt;
  function print(m,tile,u,v,w,h,y){
    const {x,y:t}=tile;
    m.face([[px(u),y,pz(v)],[px(u+w),y,pz(v)],[px(u+w),y,pz(v+h)],[px(u),y,pz(v+h)]],
      [0,1,0],'#fffdf8',-9,.085,[[x,t],[x+w,t],[x+w,t+h],[x,t+h]].map(([a,b])=>[a/2048,b/1024]));
  }
  const tiles=registerTiles(world),marks=new Map();
  const pencil=build(m=>m.asset('redPencil'));
  const page=build(m=>{
    for(const tile of tiles)if(!tile.letter)print(m,tile,0,tile.row,432,144,.0401);
  });
  for(const tile of tiles)if(tile.letter){
    const u=['X','O'].includes(tile.letter)?254:112;
    marks.set(tile.letter,build(m=>print(m,tile,u-23,128,46,46,.04042)));
  }
  const lines=build(m=>{
    for(const path of paths)for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z;
      const r=(1.65+.42*Math.sin(i*.58))/Math.hypot(dx,dz);
      const point=(a,b,k)=>[px(a-dz*r*k),.04058,pz(b+dx*r*k)];
      m.face([point(x-dx*.18,z-dz*.18,1),point(u+dx*.18,v+dz*.18,1),
        point(u+dx*.18,v+dz*.18,-1),point(x-dx*.18,z-dz*.18,-1)],[0,1,0],i%5?'#ad2417':'#952315',paint,.06);
    }
  });
  return (item,game,now,bind,closeup)=>{
    const {x,z,yaw}=item,r=game.mystery.roll,read=Boolean(r.letters[0]);
    // Solo time stops while inspecting. Remote observers use the shared clock.
    const ms=!read?-Infinity:game.mode==='solo'||r.registerAt==null?Infinity:Math.max(0,now-r.registerAt);
    const p=closeup||registerFrame(world.spots.rollBook,ms);
    if(read){
      bind(page,x,.832,z,yaw);
      const glyph=game.mode==='solo'?r.letters[0]:r.registerGlyph;
      if(marks.has(glyph))bind(marks.get(glyph),x,.832,z,yaw);
      bind(marks.get(r.released?'O':'X'),x,.832,z,yaw);
      if(p.count){
        lines.count=6*p.count;
        bind(lines,x,.832,z,yaw);
      }
    }
    bind(pencil,p.x,p.y,p.z,p.yaw,p.tilt);
  };
}
// Fine cotton on the washroom floor. Control points use centimetres on the
// tile and, where a strand crosses another, millimetres of lift. Each curved
// cross-section has a shaded crown, two tapered edges and a contact shadow.
function makeWashroomFibers(spots,build,{paper,glass}){
  const ivory='#fff8e5',flax='#e8e2ce',damp='#dad6c4',ash='#656660';
  function fray(m,base,nx,nz,direction,seed,color){
    // Each loose filament leaves the bundle at a different length and
    // angle. Use a kink near the root and a single tapered tip.
    const reach=.008+.007*Math.sin(seed*2.15)**2;
    const split=.008*Math.cos(seed*1.73);
    const s=.00042;
    const p=(along,side,h)=>[base[0]+nz*along*direction+nx*side,base[1]+h,
      base[2]-nx*along*direction+nz*side];
    const root=p(0,-s,0),tip=p(reach,split,.00015);
    const bend=split*.75+.002*Math.sin(seed);
    const lo=p(.47*reach,bend-s,.0006),hi=p(.47*reach,bend+s,.0006);
    m.face([root,p(0,s,0),hi,lo],[0,1,0],color,paper);
    m.face([lo,hi,tip],[0,1,0],color,paper);
  }
  function strand(m,path,radius=2.4,color=ivory){
    const count=(path.length-1)*4,points=[];
    for(let i=0;i<=count;i++){
      const j=Math.min(path.length-2,Math.floor(i/4)),t=i/4-j;
      const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(j+2,path.length-1)];
      points.push([0,1,2].map(k=>{
        const u=b[k]||0,v=c[k]||0,m0=(v-(a[k]||0))*.5,m1=((d[k]||0)-u)*.5;
        return u+t*(m0+t*(3*(v-u)-2*m0-m1+t*(2*(u-v)+m0+m1)));
      }));
    }
    let prev;
    for(let i=0;i<=count;i++){
      const [px,pz,lift]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(count,i+1)];
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)||1;
      const nx=-dz/length,nz=dx/length;
      const seed=px+1.37*pz+i;
      const r=.00034*radius*Math.min(1,.21+.41*Math.min(i,count-i))*(1+.21*Math.sin(2.3*i));
      const y=.0016+.00055*Math.max(0,lift)+.00016*Math.sin(1.27*i);
      const x=px*.01+.00062*Math.sin(seed*3.7),z=pz*.01+.00057*Math.sin(seed*2.76);
      const p=(side,h)=>[x+nx*r*side,h,z+nz*r*side];
      const row=[p(-1.3,.0011),p(color===damp?2.9:1.63,.0011),p(-1,y),p(0,y+.83*r),p(1,y)];
      const normals=[[-nx*.87,.49,-nz*.87],[0,1,0],[nx*.87,.49,nz*.87]];
      if(i===1 || i===count-1){
        for(let k=0;k<(radius>1.7?4:2);k++)fray(m,row[3],nx,nz,i===1?-1:1,seed+k,color);
      }else if(i%5===3 && radius>1.7){
        fray(m,row[3],nx,nz,i%2?1:-1,seed,color);
      }
      if(prev){
        m.face([prev.row[0],prev.row[1],row[1],row[0]],[0,1,0],'#433f34',paper);
        for(let k=0;k<2;k++){
          const j=2+k;
          m.face([prev.row[j],prev.row[j+1],row[j+1],row[j]],
            [prev.normals[k],prev.normals[k+1],normals[k+1],normals[k]],color,paper);
        }
      }
      prev={row,normals};
    }
  }
  function water(m,x,z,r){
    // Leave the original grout and tile visible through each bead. Just
    // its irregular dark wetting edge and two tiny glints catch the light.
    const p=(u,v,h)=>[(x+u*r)*.01,h,(z+v*r*.84)*.01];
    function rim(i){
      const a=i*Math.PI/7,c=Math.cos(a),s=Math.sin(a);
      const k=1+.073*Math.cos(3*a+x),inner=k-.21-.13*s;
      return [p(c*k,s*k,.00055),p(c*inner,s*inner,.0011)];
    }
    let prev=rim(0);
    for(let i=1;i<=14;i++){
      const next=rim(i);
      m.face([prev[0],prev[1],next[1],next[0]],[0,1,0],i<8?'#464339':'#716b54',paper);
      prev=next;
    }
    m.face([p(-.72,-.24,.0012),p(-.36,-.66,.0015),p(-.02,-.58,.0019),p(-.39,-.22,.002)],
      [-.33,.87,-.36],'#fffeeb',glass);
    m.face([p(.4,.22,.0013),p(.66,.19,.0012),p(.49,.51,.0015)],[.27,.92,.27],'#ebe2cf',glass);
  }
  function cotton(m){
    strand(m,[[-8,.1],[-6.8,.5],[-4,1],[-1,0,3],[1.2,-2.5],[3.8,-2.8],[4,-1.8],[2.8,-1.2]]);
    strand(m,[[-4,1.1],[-1.7,1.3],[.3,-.8,3],[1.4,-2.4]],1.33,flax);
    strand(m,[[-11,1.8],[-10,1.1],[-9,1.2]],1.2);
    strand(m,[[1.1,1.9,3],[-.4,2.6,3],[-2.7,2.3],[-4,4]],2.2);
    strand(m,[[4.9,3.5],[6.5,2.3],[7.8,2.1]],1.85,flax);
    strand(m,[[9.3,2.4],[10.2,2],[10.4,1.4]],1.1);
  }
  const mop=build(m=>{
    strand(m,[[-7,-7],[-4,-4],[-1,-4.7],[1,-2.5],[-1,.6],[-.4,4.2],[3.1,6.2],[6.4,6]],3.4,ash);
    strand(m,[[-6.6,-7.7],[-4.4,-4.5],[-1,-5.3],[1.7,-3],[.1,.4],[.5,4,2],[4,6.3],[6,8]],2.2,'#858578');
    strand(m,[[-3.7,-3.5],[-1.1,-4.1],[.27,-3.1],[.1,-1.5],[-2,2.6],[-1,3.9]],1.95,'#504f48');
    strand(m,[[-5,-5.8],[-5.1,-7.2],[-6.6,-8.2]],1.2,'#565e5e');
    cotton(m);
    strand(m,[[2,3.6],[-.1,5,3],[-2.6,4.5],[-3.1,3.1]],1.6);
  });
  const lint=build(m=>{
    cotton(m);
    strand(m,[[-11,-3.7],[-8.6,-4.6],[-6,-3.2],[-4,-3.6]],1.9);
    strand(m,[[-10,6.6],[-8.3,4.9],[-7.2,5.4]],1.3,flax);
  });
  const wet=build(m=>{
    for(const [x,z,r] of [[-6,-2,.63],[-5,-3,.27],[5.8,3.3,.71],[7.2,4.1,.33],
      [1.8,4.7,.38],[3.4,-3.1,.44],[4.4,-3.7,.2]])water(m,x,z,r);
    strand(m,[[-8,.4],[-6,.6],[-2,2.3],[1,1.4],[.4,-1.3],[-2,-1.3],[-3,-2.5]],2.6,damp);
    strand(m,[[-4,.9],[-2,1.9],[.6,1.1],[.7,-.6]],1.5);
    strand(m,[[3.4,.5],[6,-.2],[7,.9],[9,.8]],2.1);
    strand(m,[[-6.2,4.5],[-4.1,5.2],[-3.2,4.4]],1.5,damp);
    strand(m,[[2.4,-.8],[2.1,-2],[1.2,-2.5]],1.4,damp);
  });
  const stray=build(m=>strand(m,[[-5,0],[-3.1,1.4],[-.9,.6],[2,1.6],[5.2,-.5]],2.1));
  const clump=build(m=>{
    strand(m,[[-7,3.5],[-5,2.1],[-3,2.3],[-1,1.4],[.4,3]],2.2);
    strand(m,[[1,-4.5],[3.3,-2.2],[6.5,-1.5]],1.9,flax);
    strand(m,[[-5.6,-4.9],[-4,-4.6],[-2.7,-3.1]],1.5);
  });
  const key=spots.stallKey;
  function site(mesh,x=key.targetX,z=key.targetZ,yaw=0){return {mesh,x,z,yaw};}
  function hem(id,mesh,dx,dz,yaw){
    const s=spots[id];
    return site(mesh,s.targetX+dx,s.targetZ+dz,yaw);
  }
  return {
    ragRack:[site(mop),site(stray,9.36,3.25,-.39),hem('ragRack',mop,-.41,-.14,1.1)],
    ragStall1:[site(lint),site(stray,6.28,3.45,.47),site(clump,4.69,2.91,-.85),
      hem('ragStall1',lint,-.24,.43,1.67)],
    ragStall2:[site(wet),site(wet,6.47,2.79,-.34),hem('ragStall2',stray,-.29,.39,1.3)]
  };
}

function makeInvestigationProps(world,meshBuilder,signTexture,mat,portals){
  const {paper,metal,wood,paint}=mat;
  function build(model){const m=meshBuilder();model(m);return m.finish();}
  const memo=build(m=>{
    m.asset('dutySlip');m.top('memo',0,.0083,0,.317,.226,'#f8f3e5');
  });
  const log=build(m=>{
    m.asset('nightLog');m.top('log',.018,.0297,0,.282,.233,'#f8f3e5');
  });
  // The slot in the cabinet and the close-up use the same 03 fob. When
  // rolled over the shank, local +Z becomes the top of the reverse label.
  function cabinetKey(m,dy=0){
    m.asset('cabinetKey',undefined,[0,dy,0]);
    m.top('infirmaryTag',-.139,.0119+dy,-.009,.074,.044);
    const {x,y,w,h}=keyWarningTile,a=dy+.0001;
    m.face([[-.176,a,.013],[-.102,a,.013],[-.102,a,-.031],[-.176,a,-.031]],[0,-1,0],
      '#fffafa',-9,0,[[x+1,y+1],[x+w-1,y+1],[x+w-1,y+h-1],[x+1,y+h-1]].map(([u,v])=>[u/2048,v/1024]));
  }
  const key=build(cabinetKey);
  const cobalt={'#34485d':'#2478c5'};
  const pin=build(m=>m.asset('specimenPin',undefined,undefined,cobalt));
  const driver=build(m=>m.asset('paintDriver',undefined,undefined,cobalt));
  // Both pieces sample one ink impression, split along an irregular common tear.
  const sealUV=signTexture('봉','tornSeal');
  const seam=sealTear;
  function sealHalf(side,reverse,detail=false){
    return build(m=>{
      function vertex(u,v){
        const lift=.003+.014*Math.pow(Math.abs(u-.5)*2,4)*Math.pow(v,4);
        return [(u-(side<0?.25:.75))*.32,lift,(v-.5)*.37];
      }
      const [left,top,right,bottom]=detail?[2/288,2/308,286/288,306/308]:reverse||sealUV;
      for(let i=1;i<seam.length;i++){
        const a=(i-1)/(seam.length-1),b=i/(seam.length-1),edge=side<0?0:1;
        const quad=[[edge,a],[seam[i-1],a],[seam[i],b],[edge,b]];
        if(side>0)quad.reverse();
        m.face(quad.map(([u,v])=>vertex(u,v)),[0,1,0],detail?'#fffbf2':'#f5e7c9',detail?-4:-1,.04,
          quad.map(([u,v])=>[left+u*(right-left),top+v*(bottom-top)]));
      }
    });
  }
  const finds=[
    {id:'chestPin',day:1,mesh:pin,y:.910,yaw:-.50},
    {id:'stubDriver',day:1,mesh:driver,y:.830,yaw:.44},
    {id:'sealLeft',day:2,mesh:sealHalf(-1),y:.830,yaw:-.30},
    {id:'sealRight',day:2,mesh:sealHalf(1),y:.830,yaw:.24}
  ];
  const cabinet=world.floors[1].props.find(p=>p.type==='cabinet'&&p.room==='infirmary');
  const cabinetBounds={x1:cabinet.x-1.16,x2:cabinet.x+.36,y1:0,y2:1.71,
    z1:cabinet.z-1.11,z2:cabinet.z+1.11};
  function ticket(m,points,normal){
    m.face(points,normal,'#fff9ed',-8,.048,[[.501,.002],[.999,.002],[.999,.648],[.501,.648]]);
  }
  const loanCard=build(m=>{
    m.box(0,.003,0,.45,.005,.293,'#b8aa83',paper);
    ticket(m,[[-.225,.006,-.146],[.225,.006,-.146],[.225,.006,.146],[-.225,.006,.146]],[0,1,0]);
  });
  const cab=build(m=>{
    const B=m.box,w=cabinet.w,d=cabinet.d;
    const f=d/2;
    B(0,.82,-f+.023,w,1.64,.046,'#374842',metal);
    for(const x of [-w/2+.024,w/2-.024])B(x,.82,0,.048,1.64,d,'#75847a',metal);
    for(const y of [.075,.55,.984,1.62])B(0,y,0,w,.045,d,'#788278',metal);
    B(0,1.655,.013,w+.033,.052,d+.087,'#52665c',metal);
    B(0,.046,.018,w+.022,.08,d+.061,'#475850',metal);
    // Signed diagram behind the heart. Both copies use the same ink.
    for(const x of [-.23,.23])B(x,1.318,-.224,.024,.346,.143,'#38453e',metal);
    B(0,1.318,-.144,.587,.420,.026,'#534737',wood);
    ticket(m,[[-.271,1.494,-.129],[.271,1.494,-.129],[.271,1.142,-.129],[-.271,1.142,-.129]],[0,0,1]);
    B(0,1.505,-.124,.158,.025,.019,'#b7ab82',metal);
    for(const s of [-1,1])B(s*.156,1.016,.025,.025,.021,.594,'#5b695e',metal);
    B(0,.958,.327,.276,.083,.018,'#373e34',metal);
    m.front('jar5',0,.958,.338,.244,.073);
    // Bundled teaching charts and wrapped supplies on the lower shelves.
    for(let i=0;i<3;i++){
      const x=(i-1)*.208,base=.571;
      const h=.214+.037*i;
      B(x,base+h*.5,-.052,.18,h,.34,['#826747','#586f64','#8d7857'][i],paper);
      B(x,base+h,-.052,.192,.028,.35,'#a08d6f',paper);
      B(x,base+h*.57,.122,.118,.043,.014,'#bfae88',paper);
      B(x,base+h*.31,.128,.066,.022,.025,'#4b473c',metal);
    }
    for(let i=0;i<4;i++){
      B(0,.162+i*.075,-.086,.412,.063,.30,i%2?'#928978':'#cdc4a6',paper);
      B(-.151,.162+i*.075,.067,.029,.069,.012,'#82513b',paint);
    }
    for(const s of [-1,1]){
      const x=s*.714;
      B(s*.365,.82,0,.032,1.63,d,'#788278',metal);
      B(x,.587,-.024,.679,.98,d-.004,'#52655e',metal);
      m.asset('rolledDoor',[1.36,.978,1.14],[x,.098,f-.028]);
      m.front('enamel'+(s>0?1:0),x,.582,f+.006,.656,.951,'#e5e8db',0,-3);
      for(let j=0;j<2;j++)m.shelf(x,1.086+j*.262,f+.006,.68,.263,'medical',j+(s>0?3:0));
      B(x,.63,f+.015,.22,.094,.012,'#334239',metal);
      m.front('jar'+(s<0?4:3),x,.63,f+.023,.204,.078);
      const hx=s*.474;
      m.asset('lockerPull',[1,1.17,1.04],[hx,.538,f+.005]);
      for(const yy of [.19,.954])B(s*1.032,yy,f+.026,.048,.078,.037,'#3f544e',metal);
    }
  });
  const lockerDoor=build(m=>{
    m.set(-.007,-.021);
    m.asset('dispensaryDoor',undefined,[0,.036,0]);
    m.front('enamel1',.348,.817,.020,.661,1.534,'#fffcf5',0,-3);
    m.front('caseTag',.347,1.07,.043,.38,.096,'#fff9e9',.015);
  });
  const tray=build(m=>{
    m.asset('specimenTray');
    // The pointed resin insert sits in an oval rubber ring.
    for(let i=0;i<18;i++){
      const at=(j,h,r)=>[.026+r*.072*Math.cos(j*Math.PI/9),h,r*.051*Math.sin(j*Math.PI/9)];
      m.face([at(i,.037,.99),at(i,.046,.83),at(i+1,.046,.83),at(i+1,.037,.99)],
        [0,1,0],'#32403b',paint);
      m.face([at(i,.046,.83),at(i,.046,.37),at(i+1,.046,.37),at(i+1,.046,.83)],
        [0,1,0],'#18211e',paint);
      m.face([at(i,.046,.37),at(i,.037,.30),at(i+1,.037,.30),at(i+1,.046,.37)],
        [0,1,0],'#141d19',paint);
    }
  });
  const turningKey=build(m=>{
    m.set(0,0,Math.PI/2);
    cabinetKey(m,-.011);
  });
  function drawCabinet(game,now,bind,heart){
    const {x,yaw,z,d}=cabinet;
    const m=game?.mystery;
    const age=!m?.cabinetOpen?0:Number.isFinite(m.cabinetAt)?Math.max(0,now-m.cabinetAt):Infinity;
    const ease=(start,end)=>{
      const v=Math.max(0,Math.min(1,(age-start)/(end-start)));
      return v*v*(3-2*v);
    };
    const hx=x-d/2-.043,hz=z-.343,a=yaw-1.61*ease(504,1220);
    bind(cab,x,0,z,yaw);
    bind(lockerDoor,hx,0,hz,a);
    if(!m?.cabinetOpen)return;
    if(age<503){
      const reach=.132+.136*(1-ease(0,150)+ease(378,503));
      const turn=(ease(144,291)-ease(314,399))*1.38;
      bind(turningKey,hx+.587*Math.cos(a)+reach*Math.sin(a),.794,
        hz-.587*Math.sin(a)+reach*Math.cos(a),a,turn);
    }
    if(age<=504)return;
    const tx=x-.121-.205*ease(1080,1400);
    bind(tray,tx,1.007,z,yaw);
    if(!game.items.heart){
      const beat=age<4800?(age-1400)%1680:-1;
      const pulse=beat<0?0:Math.exp(-Math.pow((beat-134)/60,2))+.61*Math.exp(-Math.pow((beat-354)/70,2));
      bind(heart,tx,1.044,z,yaw,.094*pulse);
    }
  }
  const S=world.spots;
  const musicBoard=makeMusicBoard(S.chalkCode,build,mat.chalk);
  const boardBounds={x1:.27,x2:.56,z1:S.chalkCode.targetZ-.36,z2:S.chalkCode.targetZ+.43,y1:1.13,y2:1.79};
  const shoeSpot=S.rollShoes;
  const shoes=build(m=>{
    m.asset('pupilShoes');
    m.top('shoeClass',-.062,.0786,.022,.034,.021);
    m.top('shoeNumber',.062,.0786,.022,.034,.021);
  });
  let soles;
  // Each part shares the school's material palette. Reuse the same Blender
  // rotor for the two hubs and the same three moulded keys in every frame.
  const hub=build(m=>m.asset('tapeReel'));
  const cuts=[0,1].map(n=>build(m=>{
    // Print vertically in the unused margin of the school sheet.
    const w=.092,d=.036;
    m.print('deskCut'+n,[[-w,0,d],[-w,0,-d],[w,0,-d],[w,0,d]],[0,1,0],'#fff0d6',.77);
  }));
  const pilot=build(m=>m.round(0,0,0,.0039,.0033,.0039,'#ff5025',10,3));
  const buttons=['rewind','play','advance'].map(id=>build(m=>{
    const bright=id==='play';
    m.asset('tapeKey',[1,1,1],[0,0,0],bright?{'#363c3d':'#e3cf9e'}:null);
    m.top('deck-'+id,0,.0167,-.0026,.028,.021,'#fff9ea',.06);
  }));
  const dials=Array.from({length:7},(_,n)=>build(m=>{
    for(let i=0;i<3;i++)m.top('counter'+[0,1,n][i],-.104+.022*i,.0793,-.041,.0202,.027,'#fff5de',.27);
  }));
  function drawRecorder(item,game,camera,now,bind){
    const roll=game.mystery.roll;
    // Resuming the frozen game clock after putting the deck down must not
    // rewind the animation to the instant the player first pressed play.
    const elapsed=camera.tapeElapsed??(game.mode==='solo'?Infinity:undefined);
    const pose=tapePose(roll.tape,now,elapsed);
    const {x,z,yaw}=item,c=Math.cos(yaw),s=Math.sin(yaw);
    function place(mesh,u,h,v,spin=0){
      bind(mesh,x+u*c+v*s,.832+h,z+v*c-u*s,yaw+spin);
    }
    place(dials[pose.display-10]||dials[6],0,0,0);
    place(hub,.032,.076,-.016,pose.left);
    place(hub,.082,.076,-.016,pose.right);
    for(let i=0;i<buttons.length;i++){
      const down=i===pose.button?pose.press*.0065:0;
      place(buttons[i],.015+i*.042,.064-down,.055);
    }
    if(pose.lamp)place(pilot,-.019,.065,.062);
    if(roll.letters[2] && pose.cuts)place(cuts[pose.cuts-1],-.013,.001,-.153,.07);
  }
  const shoeBounds={x1:shoeSpot.targetX-.16,x2:shoeSpot.targetX+.16,z1:16.26,z2:16.64,y1:.65,y2:.77};
  const tag=world.nameTag;
  const leaf=build(m=>{
    m.asset('tagLeaf');
    m.top('schoolTag',.0695,.0036,0,.119,.06,'#fff7e1',.06);
    // Turning about Z reverses local X, so print the verso right-to-left.
    m.print('tagMirror',[[.129,-.0036,-.030],[.010,-.0036,-.030],[.010,-.0036,.030],[.129,-.0036,.030]],
      [0,-1,0],'#fff9e9',.13);
  });
  const names=new Map(tag.roster.map(name=>[name[1],build(m=>{
    m.top('tag-'+name[1],0,.0801,.033,.049,.055,'#fff5dd',.1);
  })]));
  const lookingBack=build(m=>m.print('tagFace',[
    [.108,-.0041,-.011],[.0975,-.0041,-.011],[.0975,-.0041,.0005],[.108,-.0041,.0005]
  ],[0,-1,0],'#fff7e4',.29));
  function drawTag(item,game,camera,now,bind,rise){
    const r=game.mystery.roll,t=r.tag;
    const elapsed=camera.tagElapsed??(game.mode==='coop' && r.letters[1] && t?.at!=null?now-t.at:Infinity);
    const {x,z,yaw}=item,[u,h,v]=tag.hinge,c=Math.cos(yaw),s=Math.sin(yaw);
    const glyph=game.mode==='solo'?r.letters[1]:t?.glyph;
    if(glyph && names.has(glyph))bind(names.get(glyph),x,rise+.832,z,yaw);
    const angle=tag.angle(t?.open,elapsed);
    bind(leaf,x+u*c+v*s,rise+.832+h,z+v*c-u*s,yaw,angle);
    if(t?.open && glyph && tag.watching(elapsed))
      bind(lookingBack,x+u*c+v*s,rise+.832+h,z+v*c-u*s,yaw,angle);
  }
  const drawRegister=makeRegister(world,build,paint);
  // Printed details on the evaluated label pads of the three Blender models.
  const belongings=[
    ['rollBook',registerArt.yaw,build(m=>{
      m.asset('rollBook');m.top('attendance',.015,.0397,0,.198,.131,'#fff9ec',.04);
    })],
    ['rollTape',Math.PI+.09,build(m=>{
      m.asset('rollTape');m.top('tapePlate',-.084,.0653,.060,.08,.017,'#f7e5c2',.06);
      m.top('tapeClass',.057,.0741,-.046,.079,.014,'#ede6d2',.04);
    })],
    ['rollTag',tag.yaw,build(m=>{
      m.asset('rollTag');m.asset('tagSpine',[1,1,1],tag.hinge);
      for(const x of [-.041,.041])m.top('tagErased',x,.0801,.033,.033,.055,'#f9efda',.05);
    })]
  ];
  const documentModels=[['deskMemo',-.17,memo],['broadcastLog',.19,log],...belongings].map(([id,yaw,model])=>{
    const {floor,targetX:x,targetZ:z}=S[id];
    return {id,floor,x,z,yaw,model,bounds:{x1:x-.29,x2:x+.29,z1:z-.29,z2:z+.29,y1:.81,y2:id==='rollTag'||id==='rollBook'?1.08:.94}};
  });
  // Expand the key bounds along its slide path so it cannot vanish mid-answer.
  function findBounds({targetX:x,targetZ:z},y,slide=0){
    return {x1:x-.25,x2:x+.25,z1:z-.25-slide,z2:z+.25,y1:y-.01,y2:y+.1};
  }
  for(const find of finds)find.bounds=findBounds(S[find.id],find.y);
  const keyBounds=findBounds(S.stallKey,.002,.43);
  function interior(bounds,spot){
    bounds.indoor=true;
    bounds.portal=portals?.[spot.floor]?.get(spot.room);
    return bounds;
  }
  for(const item of [...documentModels,...finds])interior(item.bounds,S[item.id]);
  interior(boardBounds,S.chalkCode);
  interior(cabinetBounds,S.heartCabinet);
  interior(keyBounds,S.stallKey);
  interior(shoeBounds,S.rollShoes);
  const clothBounds={};
  const fibers=makeWashroomFibers(S,build,mat);
  for(const id of ['ragRack','ragStall1','ragStall2']){
    const s=S[id];
    clothBounds[id]=interior({x1:s.targetX-.4,x2:s.targetX+.4,z1:s.targetZ-.4,z2:s.targetZ+.4,y1:0,y2:.28},s);
    for(const patch of fibers[id]){
      const {x,z}=patch;
      patch.bounds=interior({x1:x-.16,x2:x+.16,z1:z-.16,z2:z+.16,y1:0,y2:.012},s);
    }
  }
  const joined=finds.filter(f=>f.day===2);
  function draw(camera,game,bind,now,heart,cloth,inView,register){
    const floor=camera.floor;
    const mystery=game?.mystery,rise=(floor-1)*world.floorHeight;
    if(game&&!game.practice)for(const item of documentModels){
      if(item.floor!==floor || (game.day===2&&!item.id.startsWith('roll')))continue;
      if(Math.abs(camera.x-item.x)<12 && (!inView||inView(item.bounds,rise))){
        bind(item.model,item.x,rise+.832,item.z,item.yaw);
        if(item.id==='rollBook')drawRegister(item,game,now,bind,register);
        if(item.id==='rollTape')drawRecorder(item,game,camera,now,bind);
        if(item.id==='rollTag')drawTag(item,game,camera,now,bind,rise);
      }
    }
    for(const find of finds){
      const spot=S[find.id];
      if(mystery && game.day===find.day && spot.floor===floor && !mystery[find.id] &&
          (!inView||inView(find.bounds,rise)))
        bind(find.mesh,spot.targetX,rise+find.y,spot.targetZ,find.yaw);
    }
    if(floor===1){
      if(!game?.mystery?.roll?.released && camera.x<14 && (!inView||inView(shoeBounds)))
        bind(shoes,shoeSpot.targetX,.656,16.45,Math.PI);
      if(!inView||inView(cabinetBounds))drawCabinet(game,now,bind,heart);
      if(mystery?.keyRevealed&&!mystery.keyTaken&&(!inView||inView(keyBounds))){
        const spot=S.stallKey,progress=Math.max(0,Math.min(1,(now-(mystery.answerAt||0))/620));
        bind(key,spot.targetX,.002,spot.targetZ-.43*(1-progress),-.32);
      }
      if(mystery&&!game.items.cloth && game.day===1){
        const spot=S[mystery.ragSpot];
        if(spot&&(!inView||inView(clothBounds[mystery.ragSpot])))bind(cloth,spot.targetX,.010,spot.targetZ,-.24);
        if(!game.practice && mystery.keyTaken)for(const patch of fibers[mystery.ragSpot]||[]){
          const dx=camera.x-patch.x,dz=camera.z-patch.z;
          if(dx*dx+dz*dz>25)continue;
          if(!inView||inView(patch.bounds))bind(patch.mesh,patch.x,0,patch.z,patch.yaw);
        }
      }
    }else if(camera.x<10 && (!inView||inView(boardBounds,rise))){
      musicBoard(game,camera,now,bind,rise);
    }
  }
  const desk=build(m=>m.top('maple1',0,-.003,0,1.42,.79,'#dcceb6',0,-2));
  // Keep the front, back, plate witness mark and pin in the same local frame.
  // The whole teaching model can turn, but only the pin spins in the socket.
  let faceUp,plateUp,enamel,indexedPin;
  function heartPreview(bind,angle,back,notch,pinTurn){
    bind(desk);
    if(!back){
      faceUp??=build(m=>m.asset('cardiacInsert',undefined,[0,.061,.10],null,Math.PI/2));
      bind(faceUp,0,0,0,angle);return;
    }
    plateUp??=build(m=>{
      m.set(0,0,Math.PI);
      m.asset('cardiacInsert',undefined,[0,.061,-.10],null,-Math.PI/2);
    });
    enamel??=build(m=>{
      // An irregular, pointed end keeps the mark readable without colour.
      const stroke=(pts,y,color)=>m.face(pts.map(([u,v])=>[u*.001,y,-v*.001]),[0,1,0],color,paint);
      stroke([[-3.1,18.5],[3.2,18.8],[2.5,34],[-2.7,33]],.1199,'#1775bf');
      stroke([[-2.3,19],[-1.1,19.2],[-.4,29],[-1.8,32]],.1202,'#519fd3');
      stroke([[-5,30],[4.8,30.4],[.2,38]],.1203,'#217dc5');
      stroke([[-2.9,31],[2.8,31],[.3,35.4]],.1206,'#d2f3ee');
      stroke([[2.8,24],[3.5,22],[3.2,29]],.1201,'#267ac8');
    });
    bind(plateUp,0,0,0,angle);
    bind(enamel,0,0,0,angle-notch*Math.PI/4);
    if(pinTurn==null)return;
    indexedPin??=build(m=>{
      const k=.48;
      m.set(0,0,Math.PI/2);
      m.asset('specimenPin',[k,k,k],[-.0362*k,.0814,0],cobalt,0,true);
      m.set();
      m.face([[-.003,.1273,-.003],[.0034,.1273,-.004],[.0031,.1273,-.0144],[-.003,.1273,-.0144]],
        [0,1,0],'#1775bf',paint);
      m.face([[-.0025,.1276,-.006],[-.001,.1276,-.0036],[-.0013,.1276,-.0147],[-.002,.1276,-.0143]],
        [0,1,0],'#519fd3',paint);
    });
    bind(indexedPin,0,0,0,angle-pinTurn*Math.PI/4);
  }
  // The same two pieces fit the notebook and the sloped Blender grand.
  // Only build the reverse for an order the player has actually seen.
  const backs=new Map(),lid=world.lid;
  let stamps,ring;
  function sealParts(back,code){
    if(!back)return joined;
    if(!lid.orders[code])code=0;
    if(!backs.has(code)){
      const uv=signTexture(code,'sealBack');
      backs.set(code,joined.map((part,i)=>({mesh:sealHalf(i?1:-1,uv),id:part.id})));
    }
    return backs.get(code);
  }
  function lidPuzzle(music,bind,clock,back){
    const place=(model,u,h,v)=>{
      const p=lid.at(u,h,v);
      bind(model,p.x,world.floorHeight+p.y,p.z,Math.PI/2,lid.angle);
    };
    const pieces=sealParts(back,music.sealCode);
    for(let i=0;i<2;i++)place(pieces[i].mesh,i?.08:-.08,0,0);
    if(back)return;
    if(!stamps){
      stamps=lid.models.map(id=>build(m=>m.asset(id)));
      ring=build(m=>{
        for(let i=0;i<32;i++){
          const point=(k,r)=>[Math.cos(k*Math.PI/16)*r,0,Math.sin(k*Math.PI/16)*r];
          m.face([point(i,.039),point(i+1,.039),point(i+1,.043),point(i,.043)],
            [0,1,0],'#b0220e',paper,.47);
        }
      });
    }
    const order=lid.orders[music.sealCode]||lid.orders[0];
    for(let i=0;i<3;i++){
      const marked=order.indexOf(i)<(music.imprints||0);
      const age=music.lastStamp?.index===i?clock-music.lastStamp.at:Infinity;
      const press=age>=0&&age<310?Math.sin(Math.PI*age/310):0;
      place(stamps[i],lid.marks[i],.008-(marked?.004:0)-press*.003,lid.row);
      if(marked)place(ring,lid.marks[i],.014,lid.row);
    }
  }
  let traceBoard,vermilion,faceParts;
  function preview(id,bind,angle,flip=false,notch=3,pinTurn=null,code=0,keyAngle=0,fit){
    if(id==='sealLeft'||id==='sealRight'||id==='sealPair'){
      bind(desk);
      if(!faceParts)faceParts=[sealHalf(-1,null,true),sealHalf(1,null,true)];
      if(id!=='sealPair'){bind(faceParts[id==='sealLeft'?0:1],0,0,0,angle);return;}
      if(!vermilion)vermilion=build(m=>m.asset('vermilionKit'));
      bind(vermilion,0,0,0,angle);
      const c=Math.cos(angle),s=Math.sin(angle),x=.08+(fit?.gap||0),z=fit?.z||0;
      bind(faceParts[0],-.08*c,0,.08*s,angle);
      bind(faceParts[1],x*c+z*s,fit?.lift||0,z*c-x*s,angle+(fit?.turn||0));
      return;
    }
    if(id==='wetTrace'){
      if(!traceBoard)traceBoard=build(m=>{
        m.asset('traceBoard');
        const y=.01255;
        m.face([[-.124,y,-.177],[.124,y,-.177],[.124,y,.177],[-.124,y,.177]],
          [0,1,0],'#fffdf6',-4,0,[[0,0],[1,0],[1,1],[0,1]]);
      });
      bind(desk);bind(traceBoard,0,0,0,angle);return;
    }
    if(id==='loanCard'){bind(desk);bind(loanCard,0,0,0,angle);return;}
    if(id==='heart'||id==='fitting'){
      heartPreview(bind,angle,flip,notch,pinTurn);return;
    }
    if(id==='rollShoes'){
      if(flip && !soles)soles=build(m=>m.asset('pupilShoes',[1,1,1],[0,.084,0],null,Math.PI));
      bind(desk);
      bind(flip?soles:shoes,0,0,0,angle);return;
    }
    if(id==='stallKey'){
      bind(desk);
      bind(key,0,.039*Math.sin(keyAngle),0,angle,keyAngle);
      return;
    }
    const model=finds.find(f=>f.id===id)?.mesh;
    if(!model)return;
    bind(desk);
    bind(model,0,0,0,angle);
  }
  return {draw,preview,lidPuzzle};
}

// All printed surfaces occupy the lower part of the existing signs atlas.
// The same texture is shared between two floors, close-ups and moving pickups.
// A dedicated sheet for weathered surfaces. It is generated once and shared
// by both floors. No external textures or changes to the clue atlas.
function makeFoyerPrints(c){
  const uv=new Map();
  let seed=90444;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  function line(x,y,u,v,color,size=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=size;c.strokeStyle=color;c.stroke();
  }
  function word(s,x,y,h,color,width){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    c.font='bold '+h+'px "Malgun Gothic",sans-serif';c.fillText(s,x,y,width);
  }
  function tile(id,x,y,w,h,base,draw){
    uv.set(id,[(x+2)/2048,(y+2)/1024,(x+w-2)/2048,(y+h-2)/1024]);
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    if(base)rect(0,0,w,h,base);
    draw();
    if(base)for(let i=0;i<w*h*.045;i++)rect(rnd()*w,rnd()*h,1+rnd()*2,2,rnd()<.5?'#0c110e32':'#fff7cd23');
    c.restore();
  }
  const ink='#302d25',red='#9e2e22',paper='#dfcfaa';
  tile('wireGlass',0,0,512,544,'#587877',()=>{
    // Irregular treetops behind milky wired glass.
    function twig(x,y,a,l,n){
      let u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;
      line(x,y,u,v,'#24383688',l*.09);
      if(n>0)for(let i=-1;i<=1;i++)twig(u,v,a+.6*i+rnd()*.16,l*(.48+rnd()*.31),n-1);
    }
    twig(505,565,-2,227,5);twig(65,501,-1.74,151,4);
    for(let i=0;i<470;i++)rect(rnd()*512,rnd()*280,2+rnd()*6,50+rnd()*360,'#cbe8df12');
    for(let i=-576;i<1100;i+=32){
      line(i,0,i+544,544,'#152a2c80',1.5);line(i,0,i-544,544,'#152a2c80',1.5);
    }
    for(let i=0;i<50;i++){
      c.strokeStyle='#0c171713';c.strokeRect(i,i,512-2*i,544-2*i);
    }
    for(let i=0;i<720;i++){
      const x=rnd()*512,y=rnd()*544;
      rect(x,y,2,rnd()**6*108+4,'#cfe6db42');rect(x+1,y,2,3,'#132f36a3');
    }
  });
  tile('oxide',512,0,512,544,'#55726b',()=>{
    for(let i=0;i<210;i++)rect(rnd()*512,0,1+rnd()*6,544,'#e7fbd20c');
    for(let i=0;i<90;i++){
      const x=rnd()*512,y=i%3?544-rnd()**3*146:rnd()**4*530;
      const r=2+rnd()**3*38;
      for(let j=0;j<55;j++){
        const a=rnd()*Math.PI*2,s=rnd()*r;
        rect(x+s*Math.cos(a),y+s*Math.sin(a),3+rnd()*6,2+rnd()*4,j%2?'#63270fa3':'#ba692d84');
      }
      rect(x,y,rnd()*6,rnd()*150,'#683d2760');
    }
    for(let i=0;i<120;i++){
      const x=rnd()*512,y=rnd()*544;
      line(x,y,x+rnd()*60,y-rnd()*18,'#c4c0a851',1.5);
    }
    for(let i=0;i<22;i++){c.strokeStyle='#2925191f';c.strokeRect(i,i,512-2*i,544-2*i);}
  });
  tile('charm',0,544,112,480,'#ecb959',()=>{
    for(let j=0;j<2;j++){c.strokeStyle=red;c.lineWidth=2;c.strokeRect(8+4*j,9+4*j,96-8*j,462-8*j);}
    word('封',56,61,71,red,72);
    for(let j=0;j<4;j++){
      const y=125+58*j;
      for(const s of [-1,1]){
        line(56+s*32,y,56-s*8,y+14,red,6);
        line(56-s*8,y+14,56+s*25,y+34,red,4);
        line(56+s*25,y+34,56+s*10,y+54,red,6);
      }
    }
    line(56,93,55,400,red,7);rect(26,397,60,54,red);word('禁',56,424,45,paper,51);
  });
  for(let j=0;j<2;j++)tile('poster'+j,112+280*j,544,280,396,j?'#d7c8a9':'#b7c1ad',()=>{
    const tone=j?red:'#234a43';
    rect(12,14,256,61,tone);
    word(j?'출 입 금 지':'합창부 정기 공연',140,43,32,paper,227);
    word(j?'구 교 사   폐 쇄   공 고':'제 13 회  가을 음악회',140,101,19,ink,247);
    if(j){
      for(let k=0;k<6;k++)rect(28,130+15*k,150+92*rnd(),5,ink);
      word('방과 후 출입을 금합니다',140,251,20,red,226);
      word('1998. 10. 13.',140,289,21,ink,212);
      rect(199,309,51,48,'#ab352699');word('교장',225,332,19,red,49);
    }else{
      for(let k=0;k<5;k++)line(0,176+14*k,280,149+14*k,ink,2);
      word('♫  ♪  ♫',140,174,83,tone,209);
      word('피아노 독주 · 합창',140,269,22,ink,228);
      word('10월 12일   대강당',140,300,16,ink,225);
    }
    word('서 령 고 등 학 교',137,350,21,ink,218);
    line(0,200,280,201,'#fffbe67d',3);
    line(142,0,140,395,'#39251440',4);
  });
  tile('id',112,940,560,84,paper,()=>word('1학년  A반    김  서  윤',280,42,46,ink,478));
  tile('telephone',672,544,352,100,'#165145',()=>word('☎  공 중 전 화',176,49,42,'#eee8c3',312));
  tile('lcd',672,644,352,90,'#85a480',()=>word('04 : 44',176,46,63,'#172d23',288));
  for(let i=0;i<12;i++)tile('key'+i,672+i%4*88,734+68*Math.floor(i/4),88,68,'#cbccb3',
    ()=>word('123456789*0#'[i],44,35,50,ink,70));
  tile('lost',672,938,352,86,paper,()=>word('분 실 실 내 화',176,43,36,ink,325));
  // Vary the grain along each individual board. The satchel is fixed to the
  // second seat position, so its underside can shade the slats permanently.
  for(let row=0;row<5;row++){
    tile('ash'+row,1024,64*row,1024,64,row%2?'#9e6237':'#b67c46',()=>{
      const knot=152+rnd()*700;
      for(let k=0;k<90;k++){
        const y=rnd()*68,amp=(y-32)*.44;
        c.beginPath();c.moveTo(0,y);
        for(let x=0;x<=1024;x+=8){
          const curl=amp*Math.exp(-(((x-knot)/62)**2));
          c.lineTo(x,y+curl+2*Math.sin(x*.012+row)+rnd()*.6);
        }
        c.strokeStyle=k%3?'#4d230f1e':'#ffdcac32';
        c.lineWidth=.4+rnd()*1.4;c.stroke();
      }
      for(let j=0;j<4;j++){
        c.beginPath();c.ellipse(knot,32,7+j*9,1+j*1.8,.012,0,Math.PI*2);
        c.strokeStyle='#4c27155c';c.stroke();
      }
      for(let i=0;i<100;i++){
        const x=1024*rnd(),y=i%2?rnd()**3*29:64-rnd()**3*31;
        line(x,y,x+28*rnd(),y+3*rnd()-1.5,i%3?'#f4d59863':'#4f2c1e75',rnd()*1.6+.4);
      }
      if(row>=1&&row<=3){
        for(let i=0;i<9;i++){
          const spread=3*i;
          rect(78-spread,32+(2-row)*77-54-spread,270+2*spread,108+2*spread,'#1c140c1d');
        }
      }
    });
  }
  tile('regulator',1024,320,512,512,'#e3d6b4',()=>{
    c.save();c.translate(256,256);
    for(let i=0;i<60;i++){
      const major=i%5===0;
      rect(major?-3:-1.2,-238,major?6:2.4,major?23:11,ink);
      c.rotate(Math.PI/30);
    }
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/6;
      c.font='bold 62px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=ink;c.fillText(String(i),174*Math.sin(a),-174*Math.cos(a)+3);
    }
    for(const r of [211,242,247]){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle='#6d4c31';c.lineWidth=2;c.stroke();
    }
    word('서 령',0,-91,23,'#624327',88);
    for(const side of [-1,1]){
      c.beginPath();c.arc(side*72,66,9,0,Math.PI*2);c.fillStyle='#573c24';c.fill();
      rect(side*72-4,62,8,8,'#b99358');
    }
    for(let i=0;i<28;i++){
      c.beginPath();c.arc(0,0,255-i,0,Math.PI*2);
      c.strokeStyle='#29170716';c.lineWidth=2;c.stroke();
    }
    c.restore();
  });
  // Small cutouts for the outer leaves only. Leave gaps between sprays so
  // the night sky stays visible through the edges of each crown.
  for(let k=0;k<4;k++)tile('leaves'+k,1536+k%2*256,320+Math.floor(k/2)*256,256,256,null,()=>{
    for(let i=0;i<16;i++){
      const a=i*2.4,d=(.38+.62*rnd())*(i%3?84:54);
      const x=128+Math.sin(a)*d,y=128+Math.cos(a)*d;
      line(128,132,x,y,'#263531',5);
      for(let j=0;j<28;j++){
        const theta=j*2.4,spread=28*rnd(),r=4+rnd()*9;
        const u=x+Math.cos(theta)*spread,v=y+Math.sin(theta)*spread;
        c.beginPath();c.ellipse(u,v,r,r*.61,theta,0,Math.PI*2);
        c.fillStyle=j%3?'#4e6966':'#334942';c.fill();
      }
    }
  });
  tile('atlas',1024,832,384,192,'#6b9da0',()=>{
    if(typeof Path2D==='undefined')return;
    // Hand-drawn coastlines in degrees east, north. Leave the two-pixel
    // sampling margin around the map and wrap across the Atlantic seam.
    c.save();c.translate(192,96);c.scale(380/360,-188/180);c.translate(-122,0);
    c.lineJoin=c.lineCap='round';
    const sea=c.createLinearGradient(0,-90,0,90);
    for(const [stop,col] of [[0,'#b7c9bb'],[.2,'#638e99'],[.5,'#77adab'],[.8,'#628e9b'],[1,'#b7c9bb']])sea.addColorStop(stop,col);
    rect(-61,-93,366,186,sea);
    function draw(d,fill,stroke='#375b57',width=.55,copies=[0,360]){
      const path=new Path2D(d);
      for(const wrap of copies){
        c.save();c.translate(wrap,0);
        if(fill){
          c.strokeStyle='#d6e5c754';c.lineWidth=2;c.stroke(path);
          c.fillStyle=fill;c.fill(path);
        }
        c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path);c.restore();
      }
    }
    const asia='#e2c47f',europe='#c6bc95',islands='#c4c781',ice='#e6e2c9';
    draw(`M60 69 69 73 74 69 83 73 102 77 114 74 125 73 132 71 142 72 151 70 161 69 171 70 189 66
      180 64 181 62 171 60 164 60 163 56 156 51 156 56 162 61 151 59 143 59 137 54 141 51 138 46
      131 43 130 41 127 40 129.5 37 129 35 126 34.4 126.5 37 124.5 38 124 40 121 39 122 41
      118 39 119 37 123 37 120 35 122 31 121 28 118 24 113 22 109 21 107 21 106 19 109 14
      109 11 105 9 104 11 101 13 100 8 104 2 103 1 100 5 98 9 99 16 95 16 92 21 89 22
      86 21 80 16 80 10 77 8 73 16 72 21 69 22 68 24 62 25 57 25 49 30 53 25 57 24
      60 22 58 18 52 16 44 13 40 20 35 28 33 31 36 36 30 36 26 39 29 41 36 42 41 42 51 47 58 53Z
      M49 71 57 75 68 77 61 74Z M97 79 106 81 105 78Z M137 75 145 76 143 74Z
      M142 54 145 50 143 46 142 49Z M141 45.5 146 43 144 42 141 41Z
      M141 41 142 38 140 35 136 34 134 34.5 131 34 133 35.5 137 37 140 39Z
      M130 34 132 33 131 31 130 32Z M132 33 135 34 134 32.8Z M120 22 121 25 122 24 121 22Z
      M109 20 111 19 109 18 108 19Z M80 10 82 7 80 6Z`,asia);
    draw('M124 40 126 41 128 41.5 129 43 130.6 42.5 129.5 40.6 127.5 39.7 129.7 37 129 35 126.2 34.4 126.5 37.5 124.5 38Z M126 33.4h1','#d78357','#783e2b',.48);
    draw(`M60 69 58 53 51 47 41 42 37 45 33 44 29 46 28 41 24 40 24 37 22 36 19 41 14 45 12 44
      18 40 16 38 10 44 8 44 4 43 3 41 -1 37 -6 36 -9 37 -9 43 -2 44 -1 47 -5 49 2 51
      9 54 9 57 11 57 12 54 20 55 24 57 29 60 22 60 24 65 20 65 18 60 14 56 11 59 6 58 5 62
      13 67 19 69 28 71 40 68 41 66 33 66 39 64 45 67Z
      M-6 50 1 51 1 53 -3 55 -2 58 -6 58 -5 55 -4 53Z M-10 52 -8 55 -6 54 -6 52Z
      M-24 66 -15 66 -13 64 -21 63Z M9 43 10 39 8 40Z M13 38 16 38 15 37Z`,europe);
    draw(`M-17 15 -16 22 -10 29 -6 35 2 36 10 37 12 33 20 31 24 32 31 31 35 23 40 16 43 12 51 12
      49 7 42 0 39 -5 40 -11 35 -18 36 -23 32 -26 28 -33 19 -35 16 -30 12 -18 13 -10 9 -2
      10 4 5 5 0 5 -8 4 -14 9Z M49 -12 50 -16 46 -25 44 -25 43 -21 45 -16Z`,'#e5ae72');
    draw(`M-168 66 -161 71 -149 70 -139 69 -131 71 -120 68 -108 69 -98 68 -94 71 -86 68 -82 63
      -91 63 -94 58 -82 55 -80 51 -77 55 -77 62 -70 60 -65 58 -61 55 -56 52 -66 49 -60 46
      -67 45 -71 42 -75 40 -76 36 -81 31 -80 26 -82 25 -84 30 -91 29 -96 28 -97 22 -94 18
      -90 19 -87 22 -86 17 -83 15 -83 10 -78 9 -78 7 -83 8 -89 14 -96 16 -103 18 -109 23
      -114 31 -110 23 -114 25 -117 32 -122 37 -125 44 -123 48 -129 52 -135 58 -148 61 -156 57
      -165 55 -161 60 -166 62 -160 64Z M-126 71 -115 73 -101 72 -111 69Z M-98 75 -88 75 -92 72Z
      M-90 72 -79 74 -72 72 -62 67 -68 63 -79 66 -74 69Z M-94 82 -66 83 -64 78 -86 76Z
      M-59 47 -56 52 -53 47Z M-85 22 -80 23 -74 20 -78 20Z M-74 19 -70 20 -68 18 -72 18Z`,'#bac181');
    draw(`M-78 8 -74 11 -71 12 -63 10 -60 8 -52 4 -50 0 -44 -2 -35 -6 -38 -14 -41 -21 -48 -25
      -53 -33 -58 -35 -62 -41 -66 -45 -69 -51 -65 -55 -73 -54 -76 -47 -73 -38 -71 -29 -70 -18
      -76 -13 -81 -5 -80 1Z`,'#d49776');
    draw(`M113 -22 116 -20 122 -17 126 -14 131 -12 137 -13 141 -17 143 -11 146 -17 153 -26
      150 -36 146 -39 140 -36 137 -34 133 -32 124 -33 117 -35 114 -30Z M145 -41 149 -41 147 -44Z
      M166 -46 173 -41 174 -42 170 -46Z M174 -41 175 -36 178 -38Z
      M131 -1 136 -3 141 -2 148 -6 151 -10 143 -8 138 -5 134 -5Z`,'#dfb884');
    draw(`M95 6 100 4 106 -4 105 -6 100 -2Z M106 -6 115 -8 113 -9 106 -8Z M116 -8 123 -8 119 -9Z
      M109 1 112 3 117 7 119 5 117 1 116 -4 111 -3Z M120 -5 119 0 124 2 121 0 123 -3 121 -2Z
      M120 18 122 18 123 13 121 14Z M123 12 125 11 124 9Z M123 8 127 9 126 6 124 6Z`,islands);
    draw('M-74 77 -58 82 -36 84 -12 81 -21 75 -23 70 -39 64 -44 60 -50 63 -56 72Z M11 79 25 80 17 77Z',ice);
    draw(`M-64 -71 -45 -79 -20 -72 14 -70 40 -67 67 -68 80 -66 96 -67 112 -66 135 -67 160 -70
      168 -79 190 -78 203 -77 220 -75 255 -73 280 -74 297 -64 302 -64 296 -71 315 -79 315 -94 -64 -94Z`,ice,'#375b57',.55,[0]);
    draw('M47 46 52 47 51 43 54 39 49 37 48 41Z M28 42 31 46 36 44 41 43 38 41 32 42Z M-92 48 -86 49 -80 46 -84 44 -86 42 -86 46Z M32 -1 34 -1 33 -3Z','#67979b');
    for(const [x,y] of [[128,26],[148,45],[152,47],[156,49],[168,54],[176,52],[185,52],[191,53],
      [201,22],[203,21],[205,19],[155,-6],[160,-9],[165,-21],[178,-18],[188,-14],[210,-17],[299,15],[-24,16]])
      rect(x-.65,y-.6,1.3,1.2,'#e6d5a2');
    // Mountain chains and rivers in the faded second ink of a classroom atlas.
    draw('M67 34L74 37 80 31 90 28 98 29 101 25M76 36L88 32 96 34M-126 57L-114 45 -110 34 -103 24M-76 4L-78 -8 -67 -19 -71 -39M4 45L10 47 16 47',null,'#95634473',1.8);
    draw('M92 33L101 28 104 29 108 31 115 30 121 31M96 35L104 37 106 41 111 41 111 35 119 37M31 30L33 23 31 15 32 1M-73 -5L-63 -4 -56 -2 -50 0M-94 46L-90 37 -91 30',null,'#427d86bc',.65);
    for(let a=-60;a<=305;a+=15)line(a,-92,a,92,'#25484b77',a%30?.42:.72);
    for(let b=-75;b<=75;b+=15)line(-61,b,305,b,b?'#25484b77':'#9c3c28cf',b%30?.42:b?.72:1.05);
    c.setLineDash([2,1.6]);
    for(const b of [-66.5,-23.5,23.5,66.5])line(-61,b,305,b,'#734733a8',.62);
    c.restore();
  });

  tile('hose',1408,832,92,192,null,()=>{
    for(const [i,letter] of ['소','화','전'].entries()){
      c.save();c.translate(46,34+62*i);c.scale(1.52,1);
      word(letter,0,0,49,'#a5291f',49);c.restore();
    }
  });
  tile('inspection',1500,832,184,56,paper,()=>word('화 재 발 신 기',92,29,23,'#502d22',170));
  tile('press',1500,888,132,64,null,()=>word('누 름',66,32,41,'#8b2e22',116));
  function pharmacyMark(x,y){
    c.save();c.translate(x,y);
    rect(-13,-31,26,14,ink);rect(-21,-18,42,46,ink);
    rect(-17,-14,34,38,paper);rect(-11,2,22,6,red);rect(-3,-6,6,22,red);
    c.restore();
  }
  tile('infirmaryTag',1684,832,184,112,paper,()=>{
    if(typeof drawKeyFace==='function'){drawKeyFace(c);return;}
    pharmacyMark(37,55);word('03',120,42,70,ink,95);word('숙직 일지 참조',121,90,17,red,109);
  });
  tile('caseTag',1684,944,312,80,paper,()=>{
    pharmacyMark(37,41);word('교 구 보 관',161,41,38,ink,158);
    rect(249,12,2,56,red);word('03',280,41,33,red,50);
  });
  // Mechanical number wheels and pad-printed controls use the two vacant
  // patches beside the medicine labels. There is no per-frame canvas upload.
  for(let i=0;i<7;i++)tile('counter'+i,1868+i%4*45,832+56*Math.floor(i/4),45,56,'#262523',()=>{
    rect(0,10,45,34,'#393732');word(String(i),22,28,40,'#fff1ca',36);
    for(let y=0;y<8;y++)rect(0,y,45,1,'#080c0a46');
    line(0,52,45,52,'#0b0d0c',4);line(0,49,45,49,'#766e55',1);
  });
  ['rewind','play','advance'].forEach((name,i)=>tile('deck-'+name,1500+60*i,952,60,72,i===1?'#e3cf9e':'#363c3d',()=>{
    c.fillStyle=i===1?'#353128':'#eedfbe';
    for(const x of i===1?[32]:[18,42]){
      const dx=i===0?-10:i===1?14:10;
      c.beginPath();c.moveTo(x-dx,17);c.lineTo(x+dx,36);c.lineTo(x-dx,55);c.closePath();c.fill();
    }
  }));


  return uv;
}

function makeSchoolPrints(c,cast){
  const tiles=new Map();
  let state=19980214;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
  const frame=(x,y,w,h,t,n=1)=>{c.strokeStyle=t;c.lineWidth=n;c.strokeRect(x,y,w,h);};
  const line=(a,b,x,y,t,n=1)=>{
    c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=t;c.lineWidth=n;c.stroke();
  };
  function circle(x,y,r,t,lw=0){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(lw){c.lineWidth=lw;c.strokeStyle=t;c.stroke();}else{c.fillStyle=t;c.fill();}
  }
  function text(str,x,y,h,t,w=800,family='Malgun Gothic, sans-serif'){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=t;c.font='bold '+h+'px '+family;
    c.fillText(str,x,y,w);
  }
  function tile(name,x,y,w,h,bg,art){
    tiles.set(name,[(x+2)/2048,(y+2)/2048,(x+w-2)/2048,(y+h-2)/2048]);
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    rect(0,0,w,h,bg);art(w,h);
    for(let k=0;k<w*h*.016;k++)rect(rand()*w,rand()*h,rand()*2+.3,rand()*1.7+.4,k%3?'#0d100e21':'#fff6de36');
    c.restore();
  }
  const ink='#443b31',brown='#844738',cream='#dfd4af',faint='#21170d40',nickel='#b7b8a4';
  // Bake shadows under fixed equipment into the benchtop. Coordinates are
  // local metres, so the impressions line up with each set of feet.
  const benches=[
    ['science',2.87,1.04,'#3e4c48',[[-.936,.04,.36,.315],[-.225,.18,.52,.15],[.38,-.075,.33,.19],[.265,.091,.094,.26],[.495,.091,.094,.26],[1.051,-.046,.33,.21]]],
    ['infirmary',2.14,.97,'#8a9f91',[[-.712,.072,.447,.30],[-.134,.065,.38,.28],[.37,.079,.56,.326],[.793,.02,.12,.12],[.897,.197,.105,.11]]],
    ['music',1.36,.73,'#815833',[[0,0,.213,.177],[-.382,.018,.343,.299],[.382,.018,.343,.299]]],
    ['broadcast',3.05,1.03,'#855c3c',[[0,-.014,2.1,.74],[-1.26,.23,.324,.245]]]
  ];
  benches.forEach(([room,width,depth,base,items],k)=>tile('bench-'+room,k*512,480,512,160,base,(w,h)=>{
    for(let i=0;i<237;i++){
      const x=rand()*w,y=rand()*h,dx=k>1?rand()*415:rand()*39;
      line(x,y,x+dx,y+(rand()-.5)*(k>1?3:19),i%2?'#14110e1e':'#fff4dc17',rand()*1.6);
    }
    if(k<2){
      items.push([0,-depth*.32,width*.82,.178]);
      for(let i=0;i<8;i++)circle(11+rand()*490,23+rand()*110,8+rand()*6,'#18160c28',rand()*2);
    }
    for(const [x,z,a,b] of items){
      for(let i=11;i>=0;i--){
        const pen=i*i*.0017;
        rect(2+(w-4)*(.5+(x-a/2-pen)/width),2+(h-4)*(.5+(z-b/2-pen)/depth),
          (w-4)*(a+pen*2)/width,(h-4)*(b+pen*2)/depth,i>8?'#0c140e0b':i>4?'#0b100c12':'#0b0e0b30');
      }
    }
    for(let i=1;i<5;i++)frame(i,i,w-i*2,h-i*2,'#2c190f51',1);
  }));
  for(let j=0;j<2;j++)tile('maple'+j,0,640+j*256,512,256,j?'#986c49':'#a27b55',(w,h)=>{
    for(let k=0;k<290;k++){
      const y=rand()*h;
      c.beginPath();c.moveTo(-2,y);
      c.bezierCurveTo(126,y-7*rand(),235,y+13*rand(),514,y+.5);
      c.strokeStyle=k%3?'#57352410':'#eacba61c';c.lineWidth=.4+rand()*2.4;c.stroke();
    }
    for(let k=0;k<22;k++)frame(k,k,w-k*2,h-k*2,'#301c0b'+(33-k).toString(16).padStart(2,'0'),1);
    // Short chips along the rolled edge where hands and sleeves rub the varnish.
    for(let n=1;n<=130;n++){
      const x=(n*271.8+j*84)%w,y=n%2?2+n%8:h-3-n%6;
      line(x,y,x+3+6*Math.sin(n*451),y+.7,n%3?'#e7c18a72':'#41200e77',.6+n%3*.35);
    }
    for(const x of [19,493])for(const y of [20,236]){
      circle(x,y,5,'#593322');circle(x,y-1,3.9,'#b8a485');line(x-2,y-3,x+2,y+1,ink,1.6);
    }
    for(let k=0;k<148;k++){
      const x=rand()*w,y=rand()*h,l=rand()**3*42,a=rand()*6;
      line(x,y,x+l*Math.cos(a),y+l*Math.sin(a),k%2?'#4b201943':'#ffdda558',rand()*1.8);
    }
    for(let k=0;k<4;k++)circle(104+2*j+rand()*2,90+rand()*2,29+rand()*2,'#532d1723',1.3);
    for(let k=0;k<27;k++){
      const x=rand()*380;line(x,253,x+rand()*31,254-rand()*4,'#e4b77eaa',1.9);
    }
    if(!j){
      c.save();c.translate(390,48);c.rotate(-.23);
      text('여기 있었어',0,0,13,'#3c30288f',82,'Gungsuh, serif');
      for(let k=0;k<8;k++)line(-38,rand()*13-6,37,rand()*15-8,'#372b2364');
      c.restore();
    }
  });

  // Make three charcoal studies from the actual 3D cast. Painter's order
  // and an oblique key light give the paper its own pose and value range.
  const [vertices,indices]=cast;
  for(let j=0;j<3;j++)tile('charcoal'+j,512+336*j,640,336,500,['#c8bba0','#dccfac','#c6bdac'][j],(w,h)=>{
    const theta=[-.88,.40,1.14][j],co=Math.cos(theta),si=Math.sin(theta),points=[],faces=[];
    for(let k=0;k<vertices.byteLength;k+=6){
      const a=vertices.getInt16(k,true)*.0001,b=vertices.getInt16(k+2,true)*.0001,d=vertices.getInt16(k+4,true)*.0001;
      const z=d*co-a*si;
      points.push([165+(a*co+d*si)*427,425-b*427+z*45,z+b*.105]);
    }
    for(let k=0;k<indices.byteLength;k+=7){
      const [a,b,d]=[0,2,4].map(i=>points[indices.getUint16(k+i,true)]);
      const u=b[0]-a[0],v=a[1]-b[1],t=(b[2]-a[2])*427;
      const x=d[0]-a[0],y=a[1]-d[1],z=(d[2]-a[2])*427;
      const nx=v*z-t*y,ny=t*x-u*z,nz=u*y-v*x;
      if(nz<.001)continue;
      const value=(-.83*nx+.52*ny+.32*nz)/Math.hypot(nx,ny,nz);
      faces.push({a,b,d,depth:a[2]+b[2]+d[2],value});
    }
    for(const y of [86,167,218,293,429])line(28,y,303,y+2, faint,.7);
    line(171,38,168,449,faint,.7);
    for(let i=0;i<60;i++)line(50+rand()*163,411+rand()*26,247+rand()*65,423+rand()*20,'#3c302221',1.3);
    for(const {a,b,d,value} of faces.sort((q,p)=>q.depth-p.depth)){
      const v=Math.round(127+Math.max(-.89,value)*91+rand()*14);
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();
      c.fillStyle=c.strokeStyle='rgb('+(v+8)+','+v+','+(v*.91|0)+')';
      c.lineWidth=1.05;c.stroke();c.fill();
    }
    // Two abandoned studies beside the finished cast. Lift the graphite
    // with rubbed paper, then lay in directional strokes by hand.
    if(j){
      rect(0,0,w,h,j===1?'#cfc8adbc':'#cbc2a8df');
      for(let i=0;i<1040;i++){
        const a=rand()*Math.PI*2,r=Math.sqrt(rand());
        const x=162+r*79*Math.cos(a),y=201+r*111*Math.sin(a);
        const length=9+rand()*57;
        if(j===1 || x<132 || y>290)
          line(x,y,x+.67*length,y-length,j===1?'#29231f16':'#372f2511',.5+rand()*2.5);
      }
      if(j===2){
        const profile=[[73,357],[124,309],[136,267],[119,211],[117,160],[145,109],
          [198,99],[236,125],[244,166],[239,192],[254,218],[241,224],[230,260],
          [200,265],[193,304],[245,320],[264,357]];
        for(let i=1;i<profile.length;i++)for(let j=0;j<9;j++){
          const [x,y]=profile[i-1],[u,v]=profile[i];
          const drift=rand()*12-6;
          line(x+drift,y+rand()*12-6,u+drift,v+rand()*10-5,'#332a1e24',.5+rand()*1.6);
        }
      }
    }
    for(let k=0;k<1230;k++){
      const x=40+rand()*254,y=64+rand()*362,l=3+rand()*22;
      line(x,y,x+l*.65,y-l,k%5?'#38291d17':'#fff5d94a',rand()*1.65);
    }
    text('소묘   /   '+['Ⅰ','Ⅱ','Ⅲ'][j],74,461,13,'#514736');
    text('미  술  부',257,461,13,'#8b483c');
    frame(218,448,78,25,'#914337',1.6);
  });
  for(let j=0;j<2;j++)tile('enamel'+j,1520+264*j,640,264,512,j?'#75827a':'#657c77',(w,h)=>{
    for(let i=0;i<280;i++){
      const x=rand()*w,y=rand()*h;
      line(x,y,x+rand()*2,y+rand()*87,i%4?'#2b353217':'#e6ede223',rand()*2);
    }
    for(let k=0;k<14;k++)frame(k,k,w-2*k,h-2*k,'#1729251a',1);
    frame(8,9,248,493,'#c7d1bb62',2);
    for(let k=0;k<184;k++){
      const x=k%3?(k%2?1:260)+rand()*7-3:rand()*w,y=k%4?rand()*h:481+rand()*30;
      rect(x,y,rand()*5,rand()*6,'#cdb69293');rect(x,y+1,rand()*7,rand()*4,'#633d2988');
    }
    if(j)for(let i=0;i<7;i++)line(180,280+rand()*30,244,260+rand()*54,'#d9c6a15b',1.1);
    for(const y of [64,422])for(let k=0;k<3;k++){
      rect(59,y+13*k,146,6,'#23332f');rect(56,y+13*k-2,152,3,'#8e9d8f');
      rect(61,y+13*k+5,142,2,'#50655a');
    }
  });
  tile('score',0,1152,768,336,'#d6c7a3',()=>{
    for(const p of [0,384]){
      text(p?'II':'Für Elise',p+192,28,p?15:24,ink,260,'Georgia,serif');
      if(!p)text('L. van Beethoven',p+309,46,10,ink,119,'Georgia,serif');
      for(let j=0;j<4;j++){
        const y=66+65*j;
        for(let k=0;k<2;k++){
          const h=y+k*25;
          for(let n=0;n<5;n++)line(p+23,h+n*3,p+358,h+n*3,ink,.92);
          for(let n=0;n<5;n++)line(p+23+n*83.75,y,p+23+n*83.75,y+37,ink,1);
          for(let n=0;n<24;n++){
            if(k&&n%6>2)continue;
            const x=p+31+n*13.93,t=h+(((n*7+3*j+k*5)%13)-2)*1.5;
            circle(x,t,2.4,ink);line(x+2,t,x+2,t-12,ink,1.25);
            if(n%3===0)line(x+2,t-12,x+29,t-14,ink,2.3);
          }
        }
      }
      for(let i=0;i<19;i++)rect(p+(p?i:383-i),0,1,336,'rgba(53,29,16,'+(.56-i*.025)+')');
    }
  });
  tile('scale',768,1152,160,336,'#261f19',()=>{
    frame(6,5,148,325,'#bf9353',3);
    const tempi=[208,184,168,152,138,126,116,108,100,92,84,76,69,63,56,50,44,40];
    tempi.forEach((n,j)=>{
      const y=19+j*17;
      line(59,y,101,y,cream,2);line(68,y+8,93,y+8,nickel,1);
      text(n,j%2?127:32,y,14,cream,43);
    });
  });
  tile('meter',928,1152,288,180,'#dfc389',()=>{
    // The printed arc and the moving needle pivot both sit 174 pixels
    // below the upper edge of this 288 by 180 insert.
    const dark='#342b1f',hot='#ac2616';
    for(let j=0;j<=32;j++){
      const a=(j-16)*.05,s=Math.sin(a),v=Math.cos(a);
      const long=j%4===0,r=long?115:124,col=j>=20?hot:dark;
      line(144+s*135,174-v*135,144+s*r,174-v*r,col,long?3.6:1.5);
      if(long)text(['−20','10','7','5','3','0','1','2','+3'][j/4],144+154*s,174-154*v,16,col,29);
    }
    c.beginPath();c.arc(144,174,134,-Math.PI/2-.805,-Math.PI/2+.2);c.strokeStyle=dark;c.lineWidth=3;c.stroke();
    c.beginPath();c.arc(144,174,134,-Math.PI/2+.2,-Math.PI/2+.815);c.strokeStyle=hot;c.lineWidth=12;c.stroke();
    text('VU',144,101,30,dark);text('LEVEL',144,126,12,dark);
    // Soft shadow from the bezel, with a narrow reflection in the glass.
    for(let j=0;j<17;j++)frame(j,j,288-2*j,180-2*j,j<6?'#4a33199c':'#67462324',2);
    line(12,42,40,13,'#fffbe447',7);line(13,59,58,13,'#fffbe426',3);
  });
  tile('seal',928,1332,288,156,'#e6cf97',()=>{
    if(typeof drawSealFace==='function'){
      c.save();c.translate(0,1);c.scale(1,.5);drawSealFace(c);c.restore();return;
    }
    const vermilion='#932918';
    c.save();c.scale(2,1);
    for(let i=0;i<180;i++){
      const x=rand()*144,y=rand()*156;
      line(x,y,x+rand()*6,y-.7,'#824c2326',.55);
    }
    for(const [x,y] of [[2,140],[137,50],[122,149],[20,4]]){
      for(let j=0;j<9;j++)circle(x,y,rand()*20,'#72371109');
    }
    frame(7,7,130,142,brown,1.7);frame(10,10,124,136,'#8847299e',.6);
    text('교내 방송',39,20,11,ink,49);
    text('숙직',28,135,11,ink,25);
    c.save();c.translate(50,133);c.rotate(-.28);
    frame(-8,-8,16,16,vermilion,.85);
    c.beginPath();c.moveTo(-14,5);c.bezierCurveTo(-2,-16,12,0,-1,-1);
    c.lineTo(-9,10);c.lineTo(5,-5);c.lineTo(1,5);c.lineTo(12,1);
    c.strokeStyle='#2b2a24';c.lineWidth=1.15;c.stroke();c.restore();
    text('2-B',108,134,18,'#3b271e',36,'Georgia,serif');
    c.translate(72,77);c.rotate(-.072);
    circle(0,0,42,vermilion,2.6);circle(0,0,39,vermilion,.7);
    text('封',0,2,57,vermilion,62,'Batang,serif');
    for(let k=0;k<600;k++)rect(rand()*90-45,rand()*90-45,rand()*1.1,rand()*1.4,'#eddaa28f');
    c.restore();
    // Crease follows the seam where the two pieces join in the notebook.
    const edge=sealTear;
    for(let j=1;j<edge.length;j++){
      const x=2+284*edge[j-1],y=2+(j-1)*15.2,z=2+284*edge[j];
      line(x-1,y,z-1,y+15.2,'#4c270d64',1.7);
      line(x+1,y,z+1,y+15.2,'#ffeab580',1.4);
    }
  });
  // Share the existing mixer print area with its breaker. Nothing spills
  // into the sign cells, sheet fragments or scratched recorder desk.
  tile('mix',1216,1152,768,284,'#404945',()=>{
    c.scale(1,284/336);
    for(let i=0;i<11;i++){
      const x=(i+.5)*768/11;
      line(x-34,8,x-34,313,'#b7b9a272',1.5);
      text(i<8?'CH 0'+(i+1):['TAPE','AUX','MAIN'][i-8],x,19,13,cream,58);
      for(let j=0;j<21;j++){
        const y=130+7.5*j;
        line(x-20,y,x-8,y,nickel,j%5?1:2.5);
        if(!(j%5))text(['+6','0','10','20','∞'][j/5],x+17,y,10,cream);
      }
      rect(x-25,292,50,23,i===10?'#b06349':'#c1b892');text(i+1,x,304,16,ink);
      for(let j=0;j<2;j++)circle(x,49+j*57,21,'#161b1a',6);
    }
  });
  tile('paPlate',1216,1436,370,52,'#d4bb80',()=>{
    frame(5,5,360,42,'#564126',2);
    rect(11,10,93,32,'#853523');
    text('방 송',58,26,23,'#ffedbd',82);
    text('회 선 차 단 기',232,27,29,'#30281b',230);
  });
  for(let i=0;i<4;i++)tile('paLine'+i,1586+i*80,1436,80,52,'#c5bda3',()=>{
    frame(4,4,72,44,'#67543b',1.8);
    c.translate(40,27);c.scale(1.28,1);
    text(String(i+1),0,0,43,'#241d17',51,'Arial, sans-serif');
  });
  tile('paRocker',1906,1436,78,52,'#262b29',()=>{
    for(let j=0;j<4;j++)line(5,3+j,73,3+j,'#ffffff18',1);
    line(39,9,39,22,'#f4e5c3',4);
    circle(39,37,6,'#e1dac1',2.3);
    line(8,48,70,48,'#0c110e',2);
  });
  tile('clock',0,1488,304,304,'#ecdfbd',()=>{
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30,r=i%5?136:131;
      line(152+144*Math.sin(a),152-144*Math.cos(a),152+r*Math.sin(a),152-r*Math.cos(a),ink,i%5?1.8:4.6);
      if(!(i%5))text(i/5||12,152+105*Math.sin(a),153-105*Math.cos(a),32,ink);
    }
    text('QUARTZ',152,209,11,ink);
    circle(152,152,148,ink,3);
  });
  tile('case',304,1488,288,148,'#dbdcca',()=>{
    frame(7,7,274,134,brown,4);
    rect(29,61,65,23,brown);rect(50,40,23,65,brown);
    text('구 급 함',183,60,34,brown);text('보  건  실',183,102,19,ink);
  });
  tile('radio',304,1636,288,80,'#b3a587',()=>{
    text('교 내 방 송   PA–80',144,41,26,'#2e3837',255);frame(5,5,278,70,ink,2);
  });
  tile('speaker',304,1716,288,100,'#282e2c',()=>{
    for(let y=1;y<100;y+=6)for(let x=y%4;x<288;x+=6)circle(x,y,1.7,'#888579');
  });
  for(let k=0;k<2;k++)tile(k?'log':'memo',592+k*384,1488,384,300,'#d7c9a6',()=>{
    frame(17,15,350,268,'#876640',2);
    text(k?'숙 직 일 지':'1-A  당번',190,49,42,'#221711',243);
    line(33,77,350,77,ink,2);
    for(let y=128;y<270;y+=48)line(34,y,350,y,'#8f7e5d',1.5);
    if(k){
      line(111,77,111,272,'#8f7e5d',1.5);
      for(const [i,pair] of [['21:40','소음 신고'],['22:10','임시 보관'],['기타','공구 대출']].entries()){
        text(pair[0],72,104+i*48,24,ink,70);text(pair[1],231,104+i*48,30,'#3c4654');
      }
      frame(279,221,60,48,'#933e2b',3);text('확인',309,246,22,'#933e2b');
    }else{
      c.save();c.translate(190,105);c.rotate(-.042);
      text('거울에 쓴 번호가',0,0,37,'#0e202e',296);
      text('또 지워졌다.',-32,47,37,'#0e202e',238);
      text('김서윤',74,133,43,'#391911');c.restore();
      for(let j=0;j<12;j++)circle(73+rand()*83,214+rand()*21,4+rand()*25,'#63674511');
      line(8,149,376,149,'#774e312f',4);line(8,153,376,153,'#f6eacb66',2);
    }
  });
  tile('file',1360,1488,304,232,'#c5b898',()=>{
    frame(8,8,288,216,'#664d3a',3);text('출   석   부',152,80,35,ink);
    line(40,120,264,120,ink,2);text('제 1 학년   A 반',152,163,22,ink);
  });
  tile('exercise',1664,1488,384,148,'#b5b396',()=>{
    c.scale(1,148/272);
    for(let i=0;i<18;i++)line(0,i*16,384,i*16,'#44564e55',2);
    rect(33,0,6,272,'#763934');rect(121,31,196,88,'#e6dabb');frame(125,35,188,80,ink,2);
    text('연 습 장',218,67,25,ink);text('이름   __________',218,96,13,ink);
  });
  for(const [i,title] of ['증류수','과학실','소독용','거  즈','약  솜','심장 모형','방송부','미술부'].entries()){
    tile('jar'+i,256*i,1816,256,116,cream,()=>{
      rect(4,4,248,16,[brown,'#31514c'][i%2]);rect(4,99,248,11,ink);
      text(title,128,55,42,ink,218);text('학 교 비 품',128,86,14,ink);
    });
  }
  for(let i=0;i<8;i++)tile('number'+i,256*i,1932,256,116,'#d6cead',()=>{
    text('0'+(i+1),128,58,77,'#303d39',168,'Georgia, serif');frame(7,7,242,102,'#5a6152',4);
  });
  // Reserved gaps in the existing school print sheet.
  for(let i=8;i<21;i++)tile('number'+i,592+(i-8)*58,1788,58,28,i===12?'#ad492f':'#d6cead',()=>{
    text(String(i+1).padStart(2,'0'),29,14,21,i===12?'#ffebcf':ink,40,'Georgia, serif');
  });
  for(let i=0;i<2;i++)tile(i?'shoeNumber':'shoeClass',1904+72*i,1760,72,56,'#d9c89e',()=>{
    frame(4,4,64,48,'#6b5040',1.5);
    text(i?'13':'1-B',36,29,i?39:32,i?'#8e301b':'#283745',59,'Georgia, serif');
  });
  tile('attendance',1360,1720,165,96,'#e2d4b0',()=>{
    frame(6,5,153,86,brown,2);text('출 석 부',83,30,28,ink);
    line(14,50,151,50,ink,1);text('1학년 B반',60,69,16,ink);
    circle(130,68,17,'#963f2c',2);text('13',130,68,19,'#983829');
  });
  tile('schoolTag',1525,1720,139,96,'#e6d6b5',()=>{
    frame(4,5,131,86,'#36585d',2);text('분 실 물',69,30,21,'#294c50');
    line(9,50,130,50,ink,1);text('2-A　13번',69,69,19,ink);
    for(let x=9;x<128;x+=8)for(const y of [10,86])line(x,y,x+4,y,'#916948',1);
    for(let y=12;y<84;y+=3)line(6,y,134,y,'#6c472513',1);
    for(const [x,y,r] of [[124,75,8],[121,72,5],[19,15,13],[25,29,5],[124,16,5]])circle(x,y,r,'#8751342c');
  });
  tile('tapePlate',1664,1760,118,56,'#393d37',()=>{
    frame(4,4,110,48,cream,2);text('1-C 방송반',59,28,25,cream,96);
  });
  tile('tapeClass',1782,1760,122,56,'#e5d4af',()=>{
    text('1-B',28,26,30,ink,42);text('13',86,22,34,'#822c23',46);
    line(59,39,113,37,'#9a3222',3);line(62,46,111,42,'#9a3222',3);
  });
  // One scratch appears per knock. Both prints fit the strip to the right
  // of the PA controls and use alpha cutout just like the torn seal.
  for(let part=0;part<2;part++)tile('deskCut'+part,1984,1152+168*part,64,168,'transparent',()=>{
    c.clearRect(0,0,64,168);c.translate(64,0);c.rotate(Math.PI/2);
    function gouge(points){
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.lineJoin='bevel';c.lineWidth=6;c.strokeStyle='#2a1513';c.stroke();
      c.save();c.translate(-.6,1.5);c.lineWidth=3.1;c.strokeStyle='#edd2a1';c.stroke();
      c.translate(.65,.55);c.lineWidth=1;c.strokeStyle='#cc6744';c.stroke();c.restore();
    }
    gouge([[24,20],[32,11],[43,8],[51,11],[52,19],[41,33],[23,47],[56,41]]);
    if(part){
      gouge([[67,28],[77,27],[91,24]]);
      gouge([[96,45],[116,10],[119,7],[129,35],[135,44]]);
      gouge([[99,34],[118,29],[132,29]]);
      gouge([[18,57],[83,53],[145,50]]);
    }
    for(let k=0;k<160;k++)c.clearRect(rand()*168,rand()*64,rand()*2.3,.85);
  });
  // Reuse the lower part of the exercise-book patch. Six dye stamps and
  // one crossed-out cell share two rows of the existing 2048 sheet.
  tile('tagMirror',1664,1636,216,124,'#d1bc94',()=>{
    const red='#8c291c',black='#362e27';
    frame(5,6,206,112,'#987455',2);
    for(let i=0;i<2;i++){
      const d=4*i;
      frame(14+d,13+d,67-2*d,97-2*d,black,2);
    }
    rect(20,19,55,85,'#938c75');
    line(24,60,55,24,'#e6dcb0',3);line(55,51,70,33,'#e6dcb0',1.7);
    // A child whose reflection faces away. Ink runs below her hair.
    circle(49,50,13,black);rect(36,49,26,22,black);
    for(let j=0;j<13;j++)line(37+j*2,65,36+j*2,72+(j*7)%9,black,2);
    for(const x of [36,62]){
      line(x,69,x+(x<50?-6:6),93,black,5);
      line(x,91,x,103,black,4);
    }
    rect(38,77,22,17,black);line(39,82,59,81,'#d0bf98',2);
    text('내 이 름',144,30,21,red,96);
    for(const x of [108,145,182])frame(x-13,50,26,27,black,2);
    circle(182,63,6,red);
    line(194,91,99,96,red,4);line(99,96,114,85,red,4);line(99,96,116,103,red,4);
    line(114,98,190,94,red,1);
  });
  // The eighth cell slips over the silhouette for a moment after opening.
  tile('tagFace',2006,1698,42,62,'#362e27',()=>{
    circle(21,24,16,'#d3c096');circle(21,33,13,'#d3c096');
    for(const x of [14,28]){
      circle(x,24,5.8,'#30221a');circle(x,24,1.3,'#eee2b6');
      line(x,27,x+1,35,'#663220',1.6);
    }
    line(20,39,24,38,'#451812',2);
    for(const x of [6,9,16,32,37])line(x,3,x-3,15+(x%4)*8,'#362e27',2);
  });
  for(const [i,name] of [...WORLD.nameTag.roster,''].entries()){
    tile(name?'tag-'+name[1]:'tagErased',1880+i%4*42,1636+Math.floor(i/4)*62,42,62,'#e3d4b0',()=>{
      c.scale(.75,1);
      frame(3,4,50,54,'#907456',1.4);
      if(name)text(name[1],28,32,43,'#741f10',45,'Malgun Gothic, sans-serif');
      else for(let j=0;j<13;j++)line(8+j*2,51,27+j*2,12+j%4,'#443229d6',2+j%3);
    });
  }
  return name=>{
    if(!tiles.has(name))throw Error('Unknown school print '+name);
    return tiles.get(name);
  };
}

// Rubbed pencil on the back of a piece of exercise paper. The four letters
// are ink strokes so even a machine without a Korean font prints the slip.
function drawMusicDoorSlip(c){
  c.save();
  c.beginPath();c.rect(0,0,208,236);c.clip();
  c.lineCap='round';c.lineJoin='round';
  let seed=444;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const carbon='#302821',ochre='#875337',red='#ae1c10',paper='#f1dfb8';
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function mark(color,width,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    else{c.fillStyle=color;c.fill();}
  }
  function loop(x,y,w,h,color,size){
    const path=[];
    for(let i=0;i<=28;i++){
      const a=.67+i*.233;
      path.push(x+w*Math.cos(a),y+h*Math.sin(a)-.12*w*Math.cos(a)+Math.sin(a*3)*.6);
    }
    mark(color,size,...path);
  }
  rect(0,0,208,236,paper);
  for(let j=0;j<9;j++)rect(0,54+j*21,208,1,'#77817256');
  for(let j=0;j<16;j++){
    c.strokeStyle='#874f2e08';c.lineWidth=2;c.strokeRect(j,j,208-2*j,236-2*j);
  }
  for(let j=0;j<1300;j++)rect(random()*208,random()*236,1+3*random(),1,random()<.5?'#68401a16':'#fff8d844');
  // 창가의 추
  const ink=(...p)=>mark(carbon,4.4,...p);
  ink(23,14,29,15);ink(15,21,37,19);ink(28,21,24,27,15,33);ink(26,26,36,30);
  ink(43,13,43,33);ink(44,23,51,22);loop(34,41,10,6,carbon,4.1);
  ink(60,20,78,17,75,28,69,36,60,42);ink(87,13,86,47);ink(88,29,95,28);
  loop(116,25,9,8,carbon,4.3);ink(103,41,119,39,131,36);ink(136,13,135,46);
  ink(169,13,176,14);ink(158,19,186,18);ink(173,19,169,24,158,30);
  ink(172,23,185,28);ink(154,36,192,33);ink(174,36,173,48);
  // The window frame and sill fade out behind the dark wooden body.
  rect(23,66,162,107,'#b1b4a1');
  for(let j=0;j<32;j++){
    const x=24+random()*160;
    mark('#fffae33b',1+random()*4,x,68,x-6,85+random()*83);
  }
  for(const x of [23,65,143,185])mark('#676456',4,x,65,x-1,171);
  for(const y of [65,93,171])mark('#706b58',4,21,y+1,186,y-1);
  mark('#514634',2,14,178,194,176);
  for(let j=0;j<24;j++)mark('#49332848',1.6,42+random()*68,218+random()*6,128+random()*37,218+random()*6);
  // The same stepped base, ribs, key and three slider ridges as the prop.
  rect(69,209,10,10,carbon);rect(129,209,10,10,carbon);
  rect(133,181,21,5,carbon);rect(151,175,5,17,carbon);
  mark(carbon,0,60,197,88,75,120,75,147,197);
  mark(ochre,0,65,195,91,78,117,78,142,195);
  mark(carbon,0,73,196,95,78,113,78,135,196);
  for(const side of [-1,1]){
    mark('#edc583',1.6,104+side*14,81,104+side*38,192);
    for(let i=0;i<13;i++){
      const x=104+side*(8+i*1.44);
      mark('#cfb998',1.4,x,89+i*8,x-side*(i%3?3:6),89+i*8);
    }
  }
  rect(85,71,38,8,carbon);rect(100,63,8,9,carbon);
  rect(58,194,92,19,carbon);rect(62,197,84,8,ochre);rect(61,201,86,2,'#e4b768');
  mark('#f6eacf',4,104,87,104,187);
  loop(104,184,7,7,'#e4b768',4);
  rect(91,123,26,21,'#edbf66');
  for(let j=0;j<3;j++)rect(94,127+5*j,20,2,'#855428');
  loop(104,133,24,20,red,5);loop(104,133,26,22,red,1.6);
  for(const side of [-1,1]){
    const x=104+side*37;
    mark(red,6,x+side*37,121,x+side*18,129,x,132);
    mark(red,6,x+side*11,118,x,132,x+side*15,141);
  }
  c.beginPath();c.restore();
}

// Woven warning on the shroud hem, 208 x 176. The torn flower is one seal
// split across two scraps, independent of the order of the three stamps.
function drawShroudLabel(c){
  const ink='#1d2430',blue='#414957',brass='#c5965a',red='#912719',silk='#ffe7b8';
  let seed=194404;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function line(color,width,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    else{c.fillStyle=color;c.fill();}
  }
  function disc(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  c.save();c.beginPath();c.rect(0,0,208,176);c.clip();
  c.fillStyle='#e7d5af';c.fillRect(0,0,208,176);
  c.lineJoin=c.lineCap='round';
  for(const [x,y,r] of [[11,51,33],[55,163,17],[197,119,37],[128,9,25]]){
    for(let i=0;i<36;i++)disc(x+(rand()-.5)*r,y+(rand()-.5)*r,rand()*r*.65,'#6b32100d');
  }
  // Open lid, prop stick, bent rim, three legs and the pedal lyre.
  line(ink,0,22,80,20,41,24,34,36,29,86,24,98,29,116,48,113,55,87,77,82,77);
  line(blue,0,26,68,25,40,35,33,83,28,101,42,90,46,82,42,61,49);
  line(brass,2,24,75,86,66,112,51);
  line(ink,4,104,57,94,85);
  for(const [x,y,h] of [[28,111,29],[88,115,30],[110,91,35]]){
    line(ink,0,x-6,y,x+5,y,x+2,y+h,x-3,y+h);
    line(brass,1.8,x-4,y+6,x+3,y+6);
    disc(x,y+h+1,3.6,ink);disc(x-1,y+h,1.6,brass);
  }
  line(ink,4,54,112,59,133,68,133,71,113);
  line(brass,2.5,60,134,57,137,65,136);
  line(ink,0,21,77,79,74,92,79,110,81,117,85,117,98,95,117,18,112,18,103,22,94);
  line('#755034',0,26,81,80,79,109,86,96,94,27,90);
  for(let i=0;i<7;i++)line(brass,1,34+i*7,82,42+i*8,90);
  line(ink,0,38,91,40,71,74,73,77,93);
  line(brass,1.7,42,76,70,78);
  line(blue,3,98,101,113,89);
  line(brass,1.4,21,109,92,114);
  // Oversized ivory fronts keep the alternating groups legible at a distance.
  line('#fff1cb',0,27,92,91,96,90,110,22,106);
  for(let i=1;i<11;i++){
    const x=27+64*i/11,y=92+4*i/11;
    line(ink,1.15,x,y,x-4+3*i/11,y+14);
    if(![3,7,10].includes(i))line(ink,3.6,x,y,x-2,y+7);
  }
  // The two embroidered pieces have matching edges and a clear strip
  // of unstitched flax between them. The seal continues across the gap.
  const seam=[0,-6,4,-4,5,-5,4,-5,4,-3,0];
  for(const side of [-1,1]){
    c.save();c.translate(158+side*6,86+side*3);c.rotate(side*.063);
    const cut=seam.flatMap((x,i)=>[x,-52+i*10.4]);
    line(red,0,side*27,-52,...cut,side*27,52);c.clip();
    line(silk,1.8,0,-46,side*22,-46,side*22,46,0,46);
    line('#ffc984',1,...cut);
    disc(0,0,20,silk);disc(0,0,17,red);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      disc(8*Math.sin(a),-8*Math.cos(a),5.4,silk);
    }
    disc(0,0,4,'#652416');
    for(const end of [-1,1]){
      line(silk,2.4,0,end*25,side*13,end*33,0,end*40);
      disc(side*16,end*40,1.7,silk);
    }
    c.restore();
  }
  for(let i=0;i<6;i++){
    const x=139+rand()*44;
    line('#762919a6',rand()*1.8+.5,x,137,x+.7,140+rand()*11);
  }
  for(let x=1;x<208;x+=2)line('#fff5c917',.8,x,0,x+1,176);
  for(let y=0;y<176;y+=2)line('#45291715',.9,0,y,208,y+1);
  for(let i=0;i<900;i++){
    const x=208*rand(),y=176*rand();
    line(i%3?'#fff4cc35':'#331c1b29',.75,x,y,x+1+rand()*3,y+.8);
  }
  for(const [x,y,w,h] of [[10,10,188,0],[10,166,188,0],[10,10,0,156],[198,10,0,156]]){
    for(let k=0;k<w+h-4;k+=7){
      const u=x+(w?k:0),v=y+(h?k:0);
      line('#775533',1.7,u,v,u+(w?4:1),v+(h?4:1));
      if(rand()<.09)line('#967757',.8,u,v,u+rand()*8-4,v+rand()*7);
    }
  }
  c.beginPath();c.restore();
}
