/* Floor plans use meters. North is decreasing Z. A door cuts the same opening
   for both of its adjoining rooms, so the minimap and collisions share a plan. */
const WORLD = (() => {
  const HALF_PI = Math.PI / 2;
  const floors = {};
  const spots = {};
  const lightSwitches = {};
  const width = 56;
  const depth = 17.25;
  const north = 7.2, south = 10.95, floorHeight=3.4;
  function switchback(id,x1,dividerX,x2,lowerOnLeft) {
    const turnZ=2.45, entryZ=5.85, backZ=.30, halfRise=floorHeight/2;
    const flights=[0,1].map((level)=>{
      const left=level===0?lowerOnLeft:!lowerOnLeft;
      return {x1:left?x1:dividerX,x2:left?dividerX:x2,z1:turnZ,z2:entryZ,
        bottomZ:level===0?entryZ:turnZ,topZ:level===0?turnZ:entryZ,
        base:level*halfRise,rise:halfRise,steps:10};
    });
    return {id,x1,x2,dividerX,z1:backZ,z2:entryZ,rise:floorHeight,flights,
      landing:{x1,x2,z1:backZ,z2:turnZ,y:halfRise}};
  }
  const stairs = [
    switchback('central',11.86,14.34,16.82,true),
    switchback('east',51.39,53.37,55.35,false)
  ];
  // Two desk taps on track 13, then the same interval through the party wall.
  // Use the recorded syllable, not the current reel position or a timer.
  // This also works with old saves and the redacted letters of a co-op peer.
  const eastLatch={
    replyMs:[2340,2770],
    ready(s){
      return s?.phase==='active' && !s.practice && !s.eastOpen &&
        Boolean(s.mystery?.bookFound && s.mystery.roll?.letters?.[2]);
    },
    pose(s,floor,now=s?.tickAt??0){
      const roll=s?.mystery?.roll,touch=s?.eastLatch;
      const loose=floor===1 && (this.ready(s) || (s?.eastOpen && roll?.letters?.[2]));
      const age=touch?.at==null?Infinity:Math.max(0,now-touch.at);
      // Distances in metres. The two impacts lower the shackle in stages.
      // The spring motion is cosmetic and never delays an interaction.
      const kick=t=>t>=0 && t<540 ? Math.sin(t*.043)*Math.exp(-t/150):0;
      let drop=0;
      if(loose){
        const elapsed=roll?.eastEchoAt==null?Infinity:now-roll.eastEchoAt;
        for(const delay of this.replyMs){
          const t=elapsed-delay;
          const lowered=roll.eastReplayed?1:Math.max(0,Math.min(1,t/82));
          drop+=.044*lowered+.037*kick(t);
        }
      }
      if(!s?.eastOpen && touch?.floor===floor)drop+=.065*kick(age);
      const fall=s?.eastOpen?Math.min(1,age/360)**2:0;
      return {drop,fall};
    }
  };
  const regions = [
    [
      ['restroom', '화장실', 0,0,11.25,north],
      ['stairs1', '중앙 계단', 11.25,0,17.45,north],
      ['infirmary', '보건실', 17.45,0,25.35,north],
      ['broadcast', '숙직실 · 방송실', 25.35,0,31.7,north],
      ['class1a', '1-A 교실', 31.7,0,38.3,north],
      ['class1b', '1-B 교실', 38.3,0,44.8,north],
      ['class1c', '1-C 교실', 44.8,0,51.3,north],
      ['east1', '동쪽 비상계단', 51.3,0,width,north],
      ['corridor1', '1층 중앙 복도', 0,north,width,south],
      ['entrance', '현관 · 신발장', 0,south,10.3,depth]
    ],
    [
      ['music', '음악실', 0,0,11.25,north],
      ['stairs2', '중앙 계단', 11.25,0,17.45,north],
      ['science', '과학실 · 준비실', 17.45,0,28.45,north],
      ['art', '미술실', 28.45,0,37.45,north],
      ['class2a', '2-A 교실', 37.45,0,44.35,north],
      ['empty2', '2-B 폐교실', 44.35,0,51.3,north],
      ['east2', '동쪽 비상계단', 51.3,0,width,north],
      ['corridor2', '2층 거울 복도', 0,north,width,south]
    ]
  ];

  for (let floor = 1; floor <= 2; floor++) {
    const rooms = regions[floor - 1].map(([id,name,x1,z1,x2,z2]) => ({id,name,x1,z1,x2,z2}));
    floors[floor] = {rooms, walls:[], doors:[], props:[], signs:[], windows:[], lights:[]};
  }
  function roomAt(floor,x,z) {
    return floors[floor]?.rooms.find(r => x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) || null;
  }
  const classroomDoorWidth=1.86;
  function door(floor,room,x,z=north,role='only',size=classroomDoorWidth,slide=-1) {
    const name = floors[floor].rooms.find(r => r.id === room).name;
    const nz=z===north?1:-1, yaw=nz===1?0:Math.PI;
    floors[floor].doors.push({room,name,x,z,axis:'x',width:size,role,yaw,slide,normalX:0,normalZ:nz});
    if(role!=='back') {
      const jamb=size/2+.15;
      const signX=x+jamb>width-1.6?x-jamb:x+jamb;
      floors[floor].signs.push({x:signX,z:z+.11*nz,y:2.62,yaw,text:name,type:'room',room});
    }
  }
  function pane(floor,room,x,z,width,kind,yaw=0){
    const yard=kind==='yard';
    const clerestory=room==='restroom';
    floors[floor].windows.push({axis:'x',room,x,z,width,kind,yaw,clerestory,sill:clerestory?2.15:yard?.68:1.00,head:clerestory||yard?2.82:2.50});
  }
  function classroom(floor,room,west,east,count,frontOnEast=false,width=classroomDoorWidth){
    door(floor,room,west,north,frontOnEast?'back':'front',width,-1);
    door(floor,room,east,north,frontOnEast?'front':'back',width,1);
    const jamb=width/2+.25;
    const lo=west+jamb, hi=east-jamb, gap=.26;
    const bay=(hi-lo-gap*(count-1))/count;
    for(let i=0;i<count;i++)pane(floor,room,lo+bay/2+i*(bay+gap),north,bay,'classroom');
  }
  door(1,'restroom',4.7);
  const buildEntry=typeof makeWashEntry==='function'?makeWashEntry:require('./wash-entry.js');
  const washEntry=buildEntry(floors[1].doors.find(d=>d.room==='restroom'));
  door(1,'stairs1',13.1,north,'only',2.05);door(2,'stairs2',15.58,north,'only',2.05);
  door(1,'east1',54.36,north,'only',1.94);door(2,'east2',52.38,north,'only',1.70);
  door(1,'entrance',6.45,south,'only',2.22);
  door(1,'infirmary',20.4);pane(1,'infirmary',23.5,north,2.25,'classroom');
  door(1,'broadcast',27.3);pane(1,'broadcast',30,north,1.60,'classroom');
  for(const floor of [1,2])for(const r of floors[floor].rooms){
    if(r.id.startsWith('class')||r.id==='empty2')
      classroom(floor,r.id,r.x1+1.54,r.x2-1.54,2,true,1.28);
  }
  classroom(2,'music',2.04,9.15,3);
  classroom(2,'science',19.65,26.32,3);
  classroom(2,'art',30.48,35.42,2,false,1.69);

  function buildWalls(f) {
    const lines = new Map();
    function side(axis,line,from,to) {
      const key = axis + '/' + line;
      if (!lines.has(key)) lines.set(key,{axis,line,spans:[]});
      lines.get(key).spans.push([from,to]);
    }
    for (const r of f.rooms) {
      side('x',r.z1,r.x1,r.x2); side('x',r.z2,r.x1,r.x2);
      side('z',r.x1,r.z1,r.z2); side('z',r.x2,r.z1,r.z2);
    }
    for (const {axis,line,spans} of lines.values()) {
      const horizontal = axis === 'x';
      const holes = f.doors.filter(d => d.axis === axis && (horizontal ? d.z : d.x) === line)
        .map(d => {const p = horizontal ? d.x : d.z;return [p-d.width/2,p+d.width/2];});
      const limits = [...new Set([...spans,...holes].flat())].sort((a,b) => a-b);
      let start = null;
      function end(pos) {
        if(start === null) return;
        f.walls.push(horizontal ? {x1:start,x2:pos,z1:line,z2:line} : {x1:line,x2:line,z1:start,z2:pos});
        start = null;
      }
      for(let i=0;i<limits.length-1;i++) {
        const midpoint = (limits[i] + limits[i+1]) / 2;
        const covers = ([a,b]) => midpoint>a && midpoint<b;
        const solid = spans.some(covers) && !holes.some(covers);
        if(solid && start === null) start = limits[i];
        if(!solid) end(limits[i]);
      }
      end(limits.at(-1));
    }
  }
  Object.values(floors).forEach(buildWalls);

  function prop(floor,type,x,z,w,d,yaw=0,solid=true,y=0) {
    const prop = {type,x,z,w,d,yaw,solid,y,room:roomAt(floor,x,z)?.id};
    const c=Math.abs(Math.cos(yaw)), s=Math.abs(Math.sin(yaw));
    prop.hw = (w*c+d*s)/2; prop.hd = (w*s+d*c)/2;
    floors[floor].props.push(prop);
    return prop;
  }
  function spot(id,name,floor,x,z,target) {
    const targetX=target.x, targetZ=target.z;
    spots[id] = {id,name,floor,x,z,targetX,targetZ,room:roomAt(floor,x,z).id,
      yaw:Math.atan2(targetX-x,targetZ-z)};
    if(target.targetY!==undefined)spots[id].targetY=target.targetY;
  }
  function wallBoard(floor,x,z,yaw,w=3.2) {prop(floor,'board',x,z,w,.13,yaw,false);}
  for(let floor=1;floor<=2;floor++) {
    const f=floors[floor];
    for(const r of f.rooms) {
      if(r.id.startsWith('corridor') || /^(east|stairs)/.test(r.id)) continue;
      const cx=(r.x1+r.x2)/2, cz=(r.z1+r.z2)/2;
      f.lights.push({x:cx,z:cz,room:r.id});
      if(r.x2-r.x1>11) f.lights.push({x:r.x2-2,z:cz,room:r.id});
      const front=f.doors.find(d=>d.room===r.id && d.role!=='back');
      // The clear jamb is between the opening and the first corridor window.
      // The panel on the opposite jamb parks toward the end of the room.
      const x=front.x-front.slide*(front.width/2+.14);
      const inward=-front.normalZ;
      const plate=prop(floor,'lightSwitch',x,front.z+inward*(r.id==='restroom'?.108:.085),
        .10,.032,inward>0?0:Math.PI,false,1.28);
      const key='lightSwitch:'+r.id;
      spot(key,r.name,floor,x,plate.z+inward*.88,{x,z:plate.z+inward*.022,targetY:plate.y});
      lightSwitches[r.id]=spots[key];
    }
    for(let x=2;x<width;x+=5.7)f.lights.push({x,z:8.98,room:'corridor'+floor});
    for(const stair of stairs){
      const flight=stair.flights[floor-1];
      const cx=(flight.x1+flight.x2)/2;
      const name=stair.id==='central'?'중앙 계단':'비상계단 빗장';
      const id=(stair.id==='central'?'stairs':'east')+floor;
      spot(id,name,floor,cx,stair.z2+.62,{x:cx,z:stair.z2,targetY:stair.id==='east'?.67:undefined});
      f.lights.push({x:cx,z:floor===1?6.60:2.0,room:id});
      f.signs.push({x:cx,z:north-.13,y:2.80,yaw:Math.PI,text:floor+'층',type:'landing',flight:stair.id});
    }
    // Reserve the full west end wall for this mirror; yard glazing runs on
    // the long south wall and stops short of the corner.
    prop(floor,'mirror',.21,(north+south)/2,.95,.10,HALF_PI);
    prop(floor,'locker',11.32,7.53,1.45,.48);
    prop(floor,'locker',50.89,7.52,1.18,.45);
    prop(floor,'speaker',19.0,7.32,.35,.17,0,false,2.34);
    f.signs.push({x:55.90,z:9.0,y:2.45,yaw:-HALF_PI,text:'비상구',type:'direction'});
    for(let x=floor===1?12.66:2.20;x<width-1.7;x+=4.12)
      pane(floor,'corridor'+floor,x,south,3.61,'yard',Math.PI);
    for(const r of f.rooms.filter(r=>r.z1===0 && !/^(stairs|east)/.test(r.id))){
      const count=r.id.startsWith('class')||r.id==='empty2'?2:Math.max(1,Math.floor((r.x2-r.x1)/3.7));
      const spacing=(r.x2-r.x1)/count;
      for(let j=0;j<count;j++)pane(floor,r.id,r.x1+spacing*(j+.5),0,Math.min(spacing-.8,2.55),'outside');
    }
  }
  // Doors one and two fold against their partitions. Only the last stall is locked.
  const washroom={centres:[4.70,6.48,8.26],pitch:1.78,frontZ:2.64,doorW:1.367,westFace:.11,basinZ:[3.0,4.52],
    replyDelay:2500,replyLead:[1130,520]};
  function stallPose(index,opening){
    const half=washroom.doorW/2,angle=opening*HALF_PI;
    return {x:washroom.centres[index]-half+half*Math.cos(angle),z:washroom.frontZ-half*Math.sin(angle),yaw:angle};
  }
  // The whole quarter-circle, expanded by the avatar and leaf thickness.
  function stallSweep(index,x,z,radius=.23){
    const dx=x-(washroom.centres[index]-washroom.doorW/2),dz=washroom.frontZ-z;
    const side=Math.max(0,dx),depth=Math.max(0,dz),len=Math.hypot(side,depth);
    const scale=len>washroom.doorW?washroom.doorW/len:1;
    return Math.hypot(dx-side*scale,dz-depth*scale)<radius+.044;
  }
  // Full-height obstructions are shared by server line-of-sight checks and
  // the remote flashlight. Desks and other low furniture let light pass.
  const eyeHeightProps=new Set(['cabinet','locker','hallCabinet','specimenCase','medical','janitor','rescue','stallSide','stallJamb','stallDoor','gate']);
  const blocksLamp=q=>q.solid && eyeHeightProps.has(q.type);
  function propBounds(p,state){
    if(p.type!=='stallDoor' || p.shut || state?.stalls?.[p.number-1]!==false)return p;
    return {...p,x:washroom.centres[p.number-1],z:washroom.frontZ,yaw:0,hw:p.w/2,hd:p.d/2};
  }
  function basinVolume(state,index,now){
    if(!state)return 0;
    const volume=state.volumes[index],supply=state.taps[index]?.065:0;
    let elapsed=Math.max(0,(now-state.waterAt[index])/1000);
    if(state.plugs[index])return Math.min(1,volume+supply*elapsed);
    // The original drain caps outflow at .22 bowl-volumes per second.
    // Below that threshold a running tap leaves a shallow standing puddle.
    const threshold=(.22/1.5)**2,standing=(supply/1.5)**2;
    let shallow=volume;
    if(volume>threshold){
      const timeToShallow=(volume-threshold)/(.22-supply);
      if(elapsed<=timeToShallow)return volume-(.22-supply)*elapsed;
      shallow=threshold;elapsed-=timeToShallow;
    }
    if(!supply)return Math.max(0,Math.sqrt(shallow)-.75*elapsed)**2;
    const timeScale=(Math.sqrt(shallow)+Math.sqrt(standing))/1.5;
    return standing+(shallow-standing)*Math.exp(-elapsed/timeScale);
  }
  for(const [i,x] of washroom.centres.entries()){
    const half=washroom.pitch/2,z=washroom.frontZ,doorW=washroom.doorW;
    if(i===0)prop(1,'stallSide',x-half,(z+.14)/2,.061,z-.14);
    prop(1,'stallSide',x+half,(z+.14)/2,.061,z-.14);
    for(const side of [-1,1])prop(1,'stallJamb',x+side*(doorW/2+(half-doorW/2)/2),z,half-doorW/2,.083);
    const shut=i===washroom.centres.length-1;
    const pose=stallPose(i,shut?0:1);
    const leaf=prop(1,'stallDoor',pose.x,pose.z,doorW,.073,pose.yaw);
    leaf.shut=shut;leaf.number=i+1;
    prop(1,'toilet',x,.51,.50,.72);
    prop(1,'rollHolder',x+half-.071,1.40,.17,.15,-HALF_PI,false);
    if(shut)spot('washKnock','마지막 칸',1,x,z+1.03,{x,z:z+.085,targetY:1.27});
    else spot('stall:'+(i+1),(i+1)+'번 칸 문',1,x,z+.53,{x:pose.x+.062,z:pose.z,targetY:1.14});
  }
  for(const [i,z] of washroom.basinZ.entries()){
    const basin=prop(1,'washbasin',washroom.westFace+.275,z,.76,.55,HALF_PI);
    basin.number=i+1;
    spot('tap:'+(i+1),(i+1)+'번 수도꼭지',1,1.23,z+.10,{x:.258,z:z+.1134,targetY:.896});
    spot('plug:'+(i+1),(i+1)+'번 물마개',1,1.19,z-.12,{x:.451,z,targetY:.664});
  }
  const glass=prop(1,'washMirror',.135,3.76,3.08,.07,HALF_PI,false);
  washroom.mirror={x:glass.x+glass.d/2+.012,z:glass.z,half:glass.w/2-.04,low:1.248,high:2.212};
  prop(1,'washDrain',2.02,3.75,.23,.23,0,false);
  prop(1,'janitorRack',10.81,3.77,1.5,.54,-HALF_PI);
  prop(1,'hallCabinet',15.535,7.51,2.32,.438);
  prop(1,'cleaning',18.17,7.517,.89,.435);
  prop(2,'cleaning',18.17,7.517,.89,.435);
  prop(1,'bed',18.0,2.45,1.35,2.65);
  prop(1,'bed',20.2,2.45,1.35,2.65);
  prop(1,'cabinet',24.75,1.85,2.15,.67,-HALF_PI);
  prop(1,'labtable',23.55,4.51,2.14,.97);
  const heart=prop(1,'heart',23.55,4.51,.28,.27,0,false,.912);
  spot('heart','심장 모형',1,23.55,5.52,heart);
  prop(1,'broadcast',29.48,2.68,3.05,1.03);
  prop(1,'chair',29.5,3.61,.6,.6);
  prop(1,'cabinet',30.86,1.05,1.1,.7);
  prop(1,'locker',.66,13.22,3.2,.91,HALF_PI);
  prop(1,'shelf',2.55,16.65,2.75,.76,Math.PI);
  prop(1,'bench',4.75,12.55,1.7,.58);
  prop(1,'payphone',10.024,12.09,.72,.423,-HALF_PI);
  const book=prop(1,'notebook',4.75,12.55,.37,.26,-.1,false,.531);
  spot('book','괴담 수첩',1,5.64,13.35,book);
  spot('hallClock','멈춘 괘종시계',1,3.45,12.28,{x:4.12,z:11.247,targetY:2.055});
  // Second shelf, sixth bay. Reach the open front of the cubby.
  const shoeBay=2.55-2*2.75/7;
  spot('rollShoes','젖은 실내화',1,shoeBay,15.22,{x:shoeBay,z:16.24,targetY:.835});
  const gate=prop(1,'gate',7.85,17.02,2.46,.21,Math.PI);
  spot('exit','봉인된 현관문',1,7.85,15.94,gate);
  // Three compact homerooms share the former 19.6 m bay. A 1 m perimeter aisle
  // keeps the door sweeps, switches and sightlines independent of desk layout.
  function pupil(floor,x,z,angle=0){
    const yaw=HALF_PI+angle;
    const desk=prop(floor,'desk',x,z,.792,.519,yaw);
    desk.pupil=true;
    prop(floor,'chair',x-.62*Math.sin(yaw),z-.62*Math.cos(yaw),.5,.52,yaw);
  }
  function homeroom(floor,id,rows,cols,skew=0){
    const bounds=floors[floor].rooms.find(r=>r.id===id);
    wallBoard(floor,bounds.x2-.19,3.57,-HALF_PI,3.82);
    prop(floor,'desk',bounds.x2-.96,3.55,1.41,.71,-HALF_PI);
    for(const [i,x] of rows.entries())for(const [j,z] of cols.entries())
      pupil(floor,x,z,skew*Math.sin(i*6.92+j*4.13));
  }
  homeroom(1,'class1a',[33.23,34.46,35.69],[1.61,2.75,4.07,5.28]);
  prop(1,'janitor',32.24,.63,.79,.69,.23);
  homeroom(1,'class1b',[39.84,41.29,42.61],[1.39,5.21],.19);
  prop(1,'fallen',40.34,3.28,.92,.84,.12);
  prop(1,'fallen',42.09,3.98,.93,.87,-.56);
  prop(1,'scraps',41.31,3.52,.2,.2,0,false);
  prop(1,'stack',43.83,.75,1.03,1.05,-.24);
  homeroom(1,'class1c',[46.38,47.69,49.01],[1.65,3.39,5.22],.105);
  prop(1,'janitor',45.39,.62,.85,.67,.31);
  prop(1,'dutyDesk',27.01,1.14,2.56,1.10,.03);
  prop(1,'dutyChair',27.28,2.17,.66,.73,2.86);
  prop(1,'medical',21.98,.46,1.13,.52);
  prop(1,'beamScale',23.03,.44,.51,.64);
  prop(1,'medStool',23.69,.54,.42,.42);
  pane(1,'entrance',2.1,depth,2.45,'outside',Math.PI);

  // Upstairs: objects that matter to the rituals have reachable stand points.
  wallBoard(2,.18,3.54,HALF_PI,3.85);
  const piano=prop(2,'piano',2.36,3.54,2.62,2.20,HALF_PI);
  // Match make_keybed.py. The middle C starts on white key 24 (zero-based 23).
  const keybed={step:2.255/52,first:23,height:.939,pivot:.643};
  // Match the incline of "Grand lid / raised" in make-school-props.py.
  // Coordinates are relative to the front edge of the lid, in metres.
  const lid={
    angle:Math.atan(.68/piano.w),x:.35,z:piano.d*.29-.192,
    marks:[-.112,0,.112],row:.132,top:.019,
    names:['해','달','매화'],models:['sealSun','sealMoon','sealFlower'],
    orders:[[1,2,0],[2,0,1],[1,0,2],[0,2,1],[2,1,0],[0,1,2]],
    at(u,h,v){
      const c=Math.cos(this.angle),s=Math.sin(this.angle);
      return {x:piano.x+this.z+v,y:1.24+(this.x/piano.w+.48)*.68+.006+u*s+h*c,
        z:piano.z-this.x-u*c+h*s};
    }
  };
  function lidView(width,height,back=false){
    const tilt=1.413,s=Math.sin(tilt),c=Math.cos(tilt);
    const f=.74*height,d=Math.max(.433,.346*height/width),centre=lid.at(0,.005,0);
    const camera={floor:2,x:centre.x+d*c,z:centre.z,eyeHeight:centre.y+d*s,
      yaw:-HALF_PI,pitch:-tilt,lamp:false,seal:true,back};
    const buttons=lid.marks.map(u=>{
      const point=lid.at(u,.008+lid.top,lid.row),dh=point.y-centre.y;
      const scale=f/(d-lid.row*c-dh*s);
      return {x:width/2+(centre.z-point.z)*scale,
        y:height/2+(lid.row*s-dh*c)*scale,size:Math.max(44,.084*scale)};
    });
    return {camera,buttons};
  }
  function keyView(width,height){
    const {step,first,height:top}=keybed;
    const mid=step*(first+3-25.5),centre=.936,tilt=1.283;
    const c=Math.cos(tilt),s=Math.sin(tilt),f=height*.74;
    const reach=f*step*7/Math.min(width*.925,height*.919)+(1.047-centre)*c;
    const camera={x:piano.x+centre+reach*c,z:piano.z-mid,eyeHeight:top+reach*s,
      yaw:-HALF_PI,pitch:-tilt,lamp:false,floor:2,keyboard:true};
    function at(x,z){
      const scale=f/(reach-(z-centre)*c);
      return [width/2+scale*x*step,height/2+scale*(z-centre)*s];
    }
    const buttons=Array.from({length:7},(_,i)=>{
      const x=i-3,l=x-.5,r=x+.5;
      const a=l+([0,3].includes(i)?0:.305),b=r-([2,6].includes(i)?0:.305);
      // The raised ebony caps obscure more of each outer key when seen
      // from the centre. Project their silhouettes onto the ivory plane.
      const scale=reach*s/(reach*s-.0425);
      const backL=l===a?a:Math.max(a,(l+.26)*scale);
      const backR=r===b?b:Math.min(b,(r-.26)*scale);
      const polygon=[at(backL,.684),at(backR,.684),at(backR,.875),at(b,.897),
        at(r,.897),at(r,1.047),at(l,1.047),at(l,.897),at(a,.897),at(backL,.875)];
      const [cx,cy]=at(x,.988);
      return {polygon,cx,cy,step:at(r,.988)[0]-at(l,.988)[0]};
    });
    return {camera,buttons};
  }
  // Approach the keys beside the stool so both musicians can pass behind it.
  spot('piano','그랜드 피아노',2,3.99,4.62,{x:piano.x+piano.d*.37,z:piano.z,targetY:.94});
  prop(2,'pianoBench',4.05,piano.z,1.15,.43,HALF_PI);
  prop(2,'desk',2.13,1.02,1.36,.73,HALF_PI);
  const metro=prop(2,'metronome',2.13,1.02,.26,.25,HALF_PI,false,.82);
  spot('metronome','메트로놈',2,3.06,metro.z,{x:metro.x,z:metro.z,targetY:1.05});
  // Three sightlines onto the keyboard, with an aisle beside both doors.
  for(const x of [6.64,8.83])for(const z of [1.76,3.54,5.31])
    prop(2,'chair',x,z,.51,.52,-HALF_PI);
  const model=prop(2,'mannequin',19.5,2.65,.70,.70);
  spot('mannequin','움직이는 인체모형',2,19.5,3.74,model);
  prop(2,'labtable',23.31,3.1,2.87,1.04);
  prop(2,'labtable',25.76,4.7,2.87,1.04);
  prop(2,'cabinet',27.94,2.95,3.31,.69,-HALF_PI);
  prop(2,'skeleton',20.61,1.52,.62,.67,-.05);
  prop(2,'specimenCase',22.16,.684,1.80,.656,-.19);
  wallBoard(2,17.64,3.78,HALF_PI,3.8);
  wallBoard(2,28.64,3.62,HALF_PI,3.65);
  prop(2,'plinth',30.48,3.59,.69,.64,1.31);
  prop(2,'plinth',31.89,1.28,.54,.53,.31);
  prop(2,'paintShelf',30.29,.65,1.955,.54,.035);
  prop(2,'easel',32.86,2.39,.94,.79,-.20);
  prop(2,'easel',34.09,1.42,1.03,.79,-.35);
  prop(2,'easel',33.55,3.61,.92,.69,-.12);
  prop(2,'desk',36.02,1.04,2.25,.88);
  prop(2,'desk',36.46,3.18,1.67,.9);
  const cloth=prop(2,'cloth',36.46,3.18,.64,.43,.15,false,.82);
  spot('cloth','하얀 천',2,36.46,4.17,cloth);
  homeroom(2,'class2a',[39.11,40.54,41.97],[1.45,2.77,4.08,5.23],.06);
  prop(2,'janitor',37.99,.65,.83,.69,.24);
  const rescue=prop(2,'rescue',46.7,.62,1.72,.71,0);
  spot('rescue','잠긴 사물함',2,46.7,1.78,rescue);
  // The captive's eye is behind the centre door, while the authoritative
  // movement anchor remains on a walkable tile for collisions and saves.
  const lockup={x:rescue.x,z:rescue.z+rescue.d/2,floor:spots.rescue.floor,eye:1.484,depth:.235,hinge:-.264};
  wallBoard(2,51.11,3.57,-HALF_PI,3.61);
  prop(2,'desk',49.4,2.3,1.13,.62,-HALF_PI);
  prop(2,'chair',50.04,2.3,.5,.52,-HALF_PI);
  for(const [x,z,a] of [[45.11,1.18,.14],[45.25,2.62,-.31],[45.59,4.48,.17],[49.92,4.73,.03],[48.28,4.88,-.13]])
    prop(2,'stack',x,z,.92,1.04,a);
  for(const [x,z] of [[48.55,.78],[49.32,.69],[50.35,1.26],[45.06,3.54]])
    prop(2,'cartons',x,z,.66,.66,.12);
  prop(2,'fallen',47.03,4.91,.88,.89,.91);
  prop(2,'scraps',47.68,3.95,.2,.2,0,false);
  // Investigation targets use an actual prop surface and a clear standing position.
  spot('deskMemo','접힌 쪽지',1,35.65,6.20,{x:35.69,z:5.36,targetY:.842});
  // The pane nearest the duty desk is the one beside the front door.
  const dutyPane=floors[1].windows.find(v=>v.kind==='classroom' && v.room==='class1a' &&
    Math.abs(v.x-spots.deskMemo.targetX)<v.width/2);
  spot('dutyPane','유리창의 손자국',1,35.65,6.20,{x:dutyPane.x,z:dutyPane.z-.091,targetY:1.56});
  spots.dutyPane.readAfter=3300;
  spot('broadcastLog','숙직 일지',1,28.02,3.58,{x:28.22,z:2.91,targetY:.857});
  // Aim over the chair at the four PA meters, clear of the sheet on the right.
  spot('paMixer','방송실 차단기',1,29.33,4.40,{x:29.33,z:2.615,targetY:1.175});
  spot('stallKey','녹슨 열쇠',1,8.26,3.77,{x:8.26,z:2.98,targetY:.05});
  spot('looseThread','젖은 실밥',1,8.26,3.77,{x:8.26,z:2.98,targetY:.006});
  spot('heartCabinet','잠긴 보관함',1,23.24,1.86,{x:24.38,z:1.85,targetY:1.12});
  spot('chalkCode','지워진 악보',2,1.14,1.87,{x:.278,z:2.10,targetY:1.56});
  spot('mirrorCode','김이 서린 거울',1,1.52,3.77,{x:washroom.mirror.x,z:glass.z,targetY:1.70});
  spot('ragRack','천 조각',1,9.78,4.36,{x:10.30,z:4.51,targetY:.066});
  spot('chestPin','황동 고정핀',2,26.60,5.82,{x:26.46,z:4.95,targetY:.927});
  spot('stubDriver','짧은 일자드라이버',2,35.78,2.05,{x:35.85,z:1.20,targetY:.854});
  spot('sealLeft','찢긴 부적 왼쪽',2,49.16,3.32,{x:49.40,z:2.46,targetY:.835});
  spot('sealRight','찢긴 부적 오른쪽',1,30.69,3.67,{x:30.76,z:2.82,targetY:.835});
  spot('rollBook','찢긴 출석부',1,41.30,2.46,{x:41.29,z:1.39,targetY:.87});
  spot('rollTape','방송반 녹음기',1,49,4.27,{x:49.01,z:5.22,targetY:.90});
  spot('rollTag','실내화 주머니',2,42.525,3.325,{x:41.97,z:2.77,targetY:.88});
  spot('rollMirror','서쪽 전신거울',2,1.35,9.075,{x:.279,z:9.075,targetY:1.49});
  // The 2F glass faces east. A viewer looking west sees decreasing Z on
  // the right. Keep the wet writing, the pointer and the camera in metres.
  const rollGlass={span:.72,cell:.24,row:.202,choices:1.108,answer:1.71,eye:1.38};
  function rollView(width,height){
    const t=spots.rollMirror,{cell,choices,eye}=rollGlass;
    const scale=Math.min(width/1.04,height/1.30);
    const camera={floor:2,x:t.targetX+.74*height/scale,z:t.targetZ,eyeHeight:eye,
      yaw:-HALF_PI,pitch:0,lamp:false};
    const buttons=[0,1,2].map(i=>({
      x:width*.5+scale*cell*(i-1),y:height*.5+(eye-choices)*scale,
      size:Math.max(44,scale*.196)
    }));
    return {camera,buttons};
  }
  for(let i=0;i<2;i++){
    const x=washroom.centres[i];
    spot('ragStall'+(i+1),'천 조각',1,x+.14,1.74,{x:x+.64,z:1.04,targetY:.066});
  }
  const musicPulls=[];
  for(const d of floors[2].doors.filter(d=>d.room==='music')){
    const id=d.role==='back'?'musicRearDoor':'musicDoor';
    // The handle sits on the jamb beside the parked sliding panel.
    spot(id,'음악실 문고리',2,d.x+d.slide*(d.width/2-.22),d.z+.72,
      {x:d.x+d.slide*(d.width/2+.13),z:d.z+d.normalZ*.235,targetY:.96});
    Object.assign(spots[id],{normalX:d.normalX,normalZ:d.normalZ,
      insideX:d.x+d.slide*(d.width/2-.08),insideZ:d.z-d.normalZ*.145});
    for(const face of [1,-1]){
      const s=spots[id],x=face===1?s.targetX:s.insideX,z=face===1?s.targetZ+.022:s.insideZ+.008;
      musicPulls.push({key:id,x,z,y:s.targetY+.055,face,side:d.slide*face,yaw:face===1?0:Math.PI,
        note:{x:x+d.slide*.282,y:s.targetY+.03,z:z+face*.011}});
    }
  }

  function touches(x,z,r,x1,z1,x2,z2) {
    const dx=x-Math.max(x1,Math.min(x,x2));
    const dz=z-Math.max(z1,Math.min(z,z2));
    return dx*dx+dz*dz < r*r;
  }
  function stairAt(x,z,margin=0) {
    return stairs.find(s=>x>=s.x1-margin && x<=s.x2+margin &&
      z>=s.z1-margin && z<=s.z2+margin);
  }
  function flightAtX(s,x) {
    const lower=s.flights[0];
    return x>=lower.x1 && x<=lower.x2?lower:s.flights[1];
  }
  function relativeHeight(floor,x,z){
    const s=stairAt(x,z);
    if(!s)return 0;
    const f=flightAtX(s,x);
    const absolute=z<=s.landing.z2?s.landing.y:f.base+f.rise*(z-f.bottomZ)/(f.topZ-f.bottomZ);
    return absolute-(floor-1)*floorHeight;
  }
  // Floor IDs on the stairs record the entrance, not the current height.
  // A dropped book rests on a solid tread, above the smooth walking ramp.
  function stairBookPosition({x,z}){
    const stair=stairAt(x,z);
    if(!stair)return null;
    const {landing}=stair;
    if(z<=landing.z2)return {x,y:landing.y,z:Math.min(z,landing.z2-.16)};
    const f=flightAtX(stair,x),going=(f.topZ-f.bottomZ)/f.steps;
    const i=Math.min(f.steps-1,Math.floor((z-f.bottomZ)/going));
    return {x,y:f.base+(i+1)*f.rise/f.steps,z:f.bottomZ+(i+.5)*going};
  }
  function canStand(floor,x,z,radius=.23,washState,now=Date.now(),cast) {
    const plan=floors[floor];
    if(!plan || !Number.isFinite(x) || !Number.isFinite(z) || !roomAt(floor,x,z)) return false;
    if(washEntry.blocksMove(floor,x,z,radius,washState,now))return false;
    for(const w of plan.walls)
      if(touches(x,z,radius+.075,w.x1,w.z1,w.x2,w.z2)) return false;
    for(const base of plan.props){
      if(!base.solid)continue;
      if(base.type==='mannequin' && cast){
        if(Math.hypot(x-cast.x,z-cast.z)<.29+radius)return false;
        continue;
      }
      if(base.type==='stallDoor' && washState?.stallUntil?.[base.number-1]>now &&
        stallSweep(base.number-1,x,z,radius))return false;
      const p=propBounds(base,washState);
      if(touches(x,z,radius,p.x-p.hw,p.z-p.hd,p.x+p.hw,p.z+p.hd))return false;
    }
    for(const s of stairs) {
      const rail=radius+.065;
      if(touches(x,z,rail,s.x1,s.z1,s.x1,s.z2) || touches(x,z,rail,s.x2,s.z1,s.x2,s.z2)) return false;
      if(touches(x,z,rail,s.x1,s.z1,s.x2,s.z1) ||
         touches(x,z,rail,s.dividerX,s.landing.z2,s.dividerX,s.z2)) return false;
      // At the south apron one flight opens onto the slab and the other is
      // a void (upstairs) or an elevated tread (downstairs).
      const closed=s.flights[floor===1?1:0];
      if(z>=s.z2 && touches(x,z,rail,closed.x1,s.z2,closed.x2,s.z2)) return false;
    }
    return true;
  }
  function move(floor,x,z,dx,dz,eastOpen=false,washState,now=Date.now(),cast) {
    if(!Number.isFinite(dx) || !Number.isFinite(dz)) return {x,z,floor};
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
    function advance(tx,tz) {
      const from=stairAt(x,z), to=stairAt(tx,tz);
      if(to?.id==='east' && !eastOpen)return;
      if(to && to!==from) {
        if(z<to.z2 || flightAtX(to,tx)!==to.flights[floor-1])return;
      }
      // Both floors open to the south. The lane the player exits determines
      // the arriving floor; crossing the flat turning landing never does.
      let next=floor;
      if(from && tz>=from.z2-1e-9){
        next=flightAtX(from,tx)===from.flights[0]?1:2;
        tz=Math.max(tz,from.z2);
      }
      if(canStand(next,tx,tz,.23,washState,now,cast)){x=tx;z=tz;floor=next;}
    }
    for(let i=0;i<steps;i++) {
      if(dx)advance(x+dx/steps,z);
      if(dz)advance(x,z+dz/steps);
    }
    return {x,z,floor};
  }
  const routes={
    1:[[[6.45,11.8],[6.45,9.1],[13.1,9.1],[13.1,6.18]],
      ...floors[1].rooms.filter(r=>r.id.startsWith('class')).map(r=>[
        [r.x1+1.54,9.1],[r.x1+1.54,6.32],[r.x2-1.54,6.32],[r.x2-1.54,9.1]])],
    2:[[[2.04,6.0],[2.04,9.1],[15.58,9.1],[15.58,6.18]],
      [[19.65,9.1],[19.65,6.0],[26.32,6.0],[26.32,9.1],[30.48,9.1],[30.48,6.0]]]
  };
  // Local coordinates on the 2-A desk. The leather leaf and the pointer
  // target both turn about the Blender hinge, not the centre of the sack.
  const nameTag={
    roster:['한유진','임수아','문지우','강서연','이현주','백채원'],
    hinge:[-.067,.0845,.033],yaw:-.24,duration:620,
    watching(age){return age>=1510 && age<2770;},
    angle(open,age){
      const t=Math.min(1,Math.max(0,age/this.duration)),ease=t*t*(3-2*t);
      return 3.02*(open?ease:1-ease);
    }
  };
  const spawn={floor:1,x:6.08,z:14.1,yaw:-2.43,pitch:-.17,lamp:true};
  const title={floor:2,x:4.36,z:8.78,yaw:1.46,pitch:.015,lamp:true};
  return {width,depth,floorHeight,stairs,eastLatch,routes,floors,spots,lightSwitches,spawn,title,washroom,washEntry,stallPose,stallSweep,propBounds,blocksLamp,basinVolume,canStand,move,roomAt,stairAt,relativeHeight,stairBookPosition,lockup,keybed,keyView,nameTag,rollGlass,rollView,lid,lidView,musicPulls};
})();
if(typeof globalThis!=='undefined') globalThis.WORLD=WORLD;
if(typeof module!=='undefined' && module.exports) module.exports=WORLD;
